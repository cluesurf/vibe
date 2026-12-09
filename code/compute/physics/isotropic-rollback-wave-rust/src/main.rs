use std::env;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

const D4_ROOTS_24: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

const Z4_ROOTS_8: [[i32; 4]; 8] = [
    [1, 0, 0, 0], [-1, 0, 0, 0],
    [0, 1, 0, 0], [0, -1, 0, 0],
    [0, 0, 1, 0], [0, 0, -1, 0],
    [0, 0, 0, 1], [0, 0, 0, -1],
];

const D4_SLICE_3D_WEIGHTED: [[i32; 4]; 18] = [
    [2, 1, 0, 0], [2, -1, 0, 0],
    [2, 0, 1, 0], [2, 0, -1, 0],
    [2, 0, 0, 1], [2, 0, 0, -1],
    [1, 1, 1, 0], [1, 1, -1, 0], [1, -1, 1, 0], [1, -1, -1, 0],
    [1, 1, 0, 1], [1, 1, 0, -1], [1, -1, 0, 1], [1, -1, 0, -1],
    [1, 0, 1, 1], [1, 0, 1, -1], [1, 0, -1, 1], [1, 0, -1, -1],
];

const D4_SLICE_2D_WEIGHTED: [[i32; 3]; 8] = [
    [4, 1, 0], [4, -1, 0],
    [4, 0, 1], [4, 0, -1],
    [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
];

const DEFAULT_AMPLITUDE: i64 = 1_000_000;
const FNV_OFFSET_BASIS_64: u64 = 0xcbf29ce484222325;
const FNV_PRIME_64: u64 = 0x100000001b3;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum LatticeKind {
    D4_4D,
    Z4_4D,
    D4_3D,
    Z3_3D,
    D4_2D,
    Z2_2D,
}

impl LatticeKind {
    fn as_str(self) -> &'static str {
        match self {
            LatticeKind::D4_4D => "d4_4d",
            LatticeKind::Z4_4D => "z4_4d",
            LatticeKind::D4_3D => "d4_3d",
            LatticeKind::Z3_3D => "z3_3d",
            LatticeKind::D4_2D => "d4_2d",
            LatticeKind::Z2_2D => "z2_2d",
        }
    }
}

fn wrap_mod(v: i32, side: usize) -> usize {
    let s = side as i32;
    let r = v % s;
    (if r < 0 { r + s } else { r }) as usize
}

fn wrapped_delta(coord: usize, center: usize, side: usize) -> i64 {
    let mut d = coord as i64 - center as i64;
    let half = (side / 2) as i64;
    let s = side as i64;
    if d > half {
        d -= s;
    }
    if d <= -half {
        d += s;
    }
    d
}

fn fnv1a64_wave_state(q: &[i64], p: &[i64]) -> String {
    let mut h = FNV_OFFSET_BASIS_64;
    for &val in q.iter().chain(p.iter()) {
        let bytes = (val as u64).to_le_bytes();
        for &b in &bytes {
            h ^= b as u64;
            h = h.wrapping_mul(FNV_PRIME_64);
        }
    }
    format!("{:016x}", h)
}

struct ExactWaveEngine {
    kind: LatticeKind,
    side: usize,
    site_count: usize,
    degree: usize,
    center_weight: i64,
    force_num: i64,
    force_den: i64,
    uniform_weights: bool,
    neighbor_offsets: Vec<usize>,
    neighbor_weights: Vec<i64>,
    coord_to_site: Vec<i32>,
    q: Vec<i64>,
    p: Vec<i64>,
    force_scratch: Vec<i64>,
    tick: i64,
}

impl ExactWaveEngine {
    fn new(kind: LatticeKind, side: usize) -> Self {
        assert!(side >= 4);
        if kind == LatticeKind::D4_4D {
            assert!(side % 2 == 0);
        }
        let l = side;
        let (site_count, degree, center_weight, force_num, force_den, uniform_weights, neighbor_offsets, neighbor_weights, coord_to_site) =
            match kind {
                LatticeKind::D4_4D => {
                    let total = l * l * l * l;
                    let mut c2s = vec![-1i32; total];
                    let mut coords = Vec::with_capacity(total * 2);
                    let mut idx = 0i32;
                    for x0 in 0..l {
                        for x1 in 0..l {
                            for x2 in 0..l {
                                for x3 in 0..l {
                                    if ((x0 + x1 + x2 + x3) & 1) == 0 {
                                        let flat = ((x0 * l + x1) * l + x2) * l + x3;
                                        c2s[flat] = idx;
                                        coords.push([x0 as i32, x1 as i32, x2 as i32, x3 as i32]);
                                        idx += 1;
                                    }
                                }
                            }
                        }
                    }
                    let n = idx as usize;
                    let mut nbrs = vec![0usize; n * 24];
                    for (s, c) in coords.iter().enumerate() {
                        for (k, r) in D4_ROOTS_24.iter().enumerate() {
                            let n0 = wrap_mod(c[0] + r[0], l);
                            let n1 = wrap_mod(c[1] + r[1], l);
                            let n2 = wrap_mod(c[2] + r[2], l);
                            let n3 = wrap_mod(c[3] + r[3], l);
                            let flat = ((n0 * l + n1) * l + n2) * l + n3;
                            let target = c2s[flat];
                            assert!(target >= 0);
                            nbrs[s * 24 + k] = target as usize;
                        }
                    }
                    (n, 24, 24, 1, 32, true, nbrs, vec![1; 24], c2s)
                }
                LatticeKind::Z4_4D => {
                    let n = l * l * l * l;
                    let mut nbrs = vec![0usize; n * 8];
                    let mut s = 0usize;
                    for x0 in 0..l {
                        for x1 in 0..l {
                            for x2 in 0..l {
                                for x3 in 0..l {
                                    for (k, r) in Z4_ROOTS_8.iter().enumerate() {
                                        let n0 = wrap_mod(x0 as i32 + r[0], l);
                                        let n1 = wrap_mod(x1 as i32 + r[1], l);
                                        let n2 = wrap_mod(x2 as i32 + r[2], l);
                                        let n3 = wrap_mod(x3 as i32 + r[3], l);
                                        nbrs[s * 8 + k] = ((n0 * l + n1) * l + n2) * l + n3;
                                    }
                                    s += 1;
                                }
                            }
                        }
                    }
                    (n, 8, 8, 3, 16, true, nbrs, vec![1; 8], Vec::new())
                }
                LatticeKind::D4_3D => {
                    let n = l * l * l;
                    let mut nbrs = vec![0usize; n * 18];
                    let wts: Vec<i64> = D4_SLICE_3D_WEIGHTED.iter().map(|v| v[0] as i64).collect();
                    let mut s = 0usize;
                    for x in 0..l {
                        for y in 0..l {
                            for z in 0..l {
                                for (k, v) in D4_SLICE_3D_WEIGHTED.iter().enumerate() {
                                    let nx = wrap_mod(x as i32 + v[1], l);
                                    let ny = wrap_mod(y as i32 + v[2], l);
                                    let nz = wrap_mod(z as i32 + v[3], l);
                                    nbrs[s * 18 + k] = (nx * l + ny) * l + nz;
                                }
                                s += 1;
                            }
                        }
                    }
                    (n, 18, 24, 1, 32, false, nbrs, wts, Vec::new())
                }
                LatticeKind::Z3_3D => {
                    let n = l * l * l;
                    let mut nbrs = vec![0usize; n * 6];
                    let dirs = [
                        [1i32, 0, 0], [-1, 0, 0],
                        [0, 1, 0], [0, -1, 0],
                        [0, 0, 1], [0, 0, -1],
                    ];
                    let mut s = 0usize;
                    for x in 0..l {
                        for y in 0..l {
                            for z in 0..l {
                                for (k, d) in dirs.iter().enumerate() {
                                    let nx = wrap_mod(x as i32 + d[0], l);
                                    let ny = wrap_mod(y as i32 + d[1], l);
                                    let nz = wrap_mod(z as i32 + d[2], l);
                                    nbrs[s * 6 + k] = (nx * l + ny) * l + nz;
                                }
                                s += 1;
                            }
                        }
                    }
                    (n, 6, 6, 3, 16, true, nbrs, vec![1; 6], Vec::new())
                }
                LatticeKind::D4_2D => {
                    let n = l * l;
                    let mut nbrs = vec![0usize; n * 8];
                    let wts: Vec<i64> = D4_SLICE_2D_WEIGHTED.iter().map(|v| v[0] as i64).collect();
                    let mut s = 0usize;
                    for x in 0..l {
                        for y in 0..l {
                            for (k, v) in D4_SLICE_2D_WEIGHTED.iter().enumerate() {
                                let nx = wrap_mod(x as i32 + v[1], l);
                                let ny = wrap_mod(y as i32 + v[2], l);
                                nbrs[s * 8 + k] = nx * l + ny;
                            }
                            s += 1;
                        }
                    }
                    (n, 8, 20, 1, 32, false, nbrs, wts, Vec::new())
                }
                LatticeKind::Z2_2D => {
                    let n = l * l;
                    let mut nbrs = vec![0usize; n * 4];
                    let dirs = [[1i32, 0], [-1, 0], [0, 1], [0, -1]];
                    let mut s = 0usize;
                    for x in 0..l {
                        for y in 0..l {
                            for (k, d) in dirs.iter().enumerate() {
                                let nx = wrap_mod(x as i32 + d[0], l);
                                let ny = wrap_mod(y as i32 + d[1], l);
                                nbrs[s * 4 + k] = nx * l + ny;
                            }
                            s += 1;
                        }
                    }
                    (n, 4, 4, 3, 16, true, nbrs, vec![1; 4], Vec::new())
                }
            };

        Self {
            kind,
            side,
            site_count,
            degree,
            center_weight,
            force_num,
            force_den,
            uniform_weights,
            neighbor_offsets,
            neighbor_weights,
            coord_to_site,
            q: vec![0i64; site_count],
            p: vec![0i64; site_count],
            force_scratch: vec![0i64; site_count],
            tick: 0,
        }
    }

    fn site_index_4d(&self, x0: i32, x1: i32, x2: i32, x3: i32) -> usize {
        let l = self.side;
        let w0 = wrap_mod(x0, l);
        let w1 = wrap_mod(x1, l);
        let w2 = wrap_mod(x2, l);
        let w3 = wrap_mod(x3, l);
        let flat = ((w0 * l + w1) * l + w2) * l + w3;
        if self.kind == LatticeKind::D4_4D {
            let idx = self.coord_to_site[flat];
            assert!(idx >= 0, "D_4 parity violation");
            idx as usize
        } else {
            flat
        }
    }

    fn site_index_3d(&self, x: i32, y: i32, z: i32) -> usize {
        let l = self.side;
        (wrap_mod(x, l) * l + wrap_mod(y, l)) * l + wrap_mod(z, l)
    }

    fn site_index_2d(&self, x: i32, y: i32) -> usize {
        let l = self.side;
        wrap_mod(x, l) * l + wrap_mod(y, l)
    }

    fn seed_radial_bump(&mut self, amplitude: i64, r_sq_opt: Option<i64>) {
        self.q.fill(0);
        self.p.fill(0);
        self.tick = 0;
        let l = self.side;
        let c = l / 2;
        let rad_sq = r_sq_opt.unwrap_or(match self.kind {
            LatticeKind::D4_4D | LatticeKind::Z4_4D => 12,
            LatticeKind::D4_3D | LatticeKind::Z3_3D => 16,
            LatticeKind::D4_2D | LatticeKind::Z2_2D => 20,
        });
        let denom = rad_sq * rad_sq * rad_sq;
        match self.kind {
            LatticeKind::D4_4D | LatticeKind::Z4_4D => {
                for x0 in 0..l {
                    let d0 = wrapped_delta(x0, c, l);
                    for x1 in 0..l {
                        let d1 = wrapped_delta(x1, c, l);
                        for x2 in 0..l {
                            let d2 = wrapped_delta(x2, c, l);
                            for x3 in 0..l {
                                if self.kind == LatticeKind::D4_4D && ((x0 + x1 + x2 + x3) & 1) != 0 {
                                    continue;
                                }
                                let d3 = wrapped_delta(x3, c, l);
                                let r_sq = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3;
                                if r_sq < rad_sq {
                                    let rem = rad_sq - r_sq;
                                    let val = (amplitude * rem * rem * rem) / denom;
                                    let idx = self.site_index_4d(x0 as i32, x1 as i32, x2 as i32, x3 as i32);
                                    self.q[idx] = val;
                                }
                            }
                        }
                    }
                }
            }
            LatticeKind::D4_3D | LatticeKind::Z3_3D => {
                for x in 0..l {
                    let dx = wrapped_delta(x, c, l);
                    for y in 0..l {
                        let dy = wrapped_delta(y, c, l);
                        for z in 0..l {
                            let dz = wrapped_delta(z, c, l);
                            let r_sq = dx * dx + dy * dy + dz * dz;
                            if r_sq < rad_sq {
                                let rem = rad_sq - r_sq;
                                self.q[(x * l + y) * l + z] = (amplitude * rem * rem * rem) / denom;
                            }
                        }
                    }
                }
            }
            LatticeKind::D4_2D | LatticeKind::Z2_2D => {
                for x in 0..l {
                    let dx = wrapped_delta(x, c, l);
                    for y in 0..l {
                        let dy = wrapped_delta(y, c, l);
                        let r_sq = dx * dx + dy * dy;
                        if r_sq < rad_sq {
                            let rem = rad_sq - r_sq;
                            self.q[x * l + y] = (amplitude * rem * rem * rem) / denom;
                        }
                    }
                }
            }
        }
    }

    fn compute_forces(&mut self) {
        let deg = self.degree;
        let cw = self.center_weight;
        let f_num = self.force_num;
        let f_den = self.force_den;
        if self.uniform_weights {
            for i in 0..self.site_count {
                let base = i * deg;
                let mut acc = 0i64;
                for k in 0..deg {
                    acc += self.q[self.neighbor_offsets[base + k]];
                }
                let lap = acc - cw * self.q[i];
                self.force_scratch[i] = (f_num * lap) / f_den;
            }
        } else {
            for i in 0..self.site_count {
                let base = i * deg;
                let mut acc = 0i64;
                for k in 0..deg {
                    acc += self.neighbor_weights[k] * self.q[self.neighbor_offsets[base + k]];
                }
                let lap = acc - cw * self.q[i];
                self.force_scratch[i] = (f_num * lap) / f_den;
            }
        }
    }

    fn step_one(&mut self) {
        self.compute_forces();
        for i in 0..self.site_count {
            let pi = self.p[i] + self.force_scratch[i];
            self.p[i] = pi;
            self.q[i] += pi;
        }
        self.tick += 1;
    }

    fn rewind_one(&mut self) {
        for i in 0..self.site_count {
            self.q[i] -= self.p[i];
        }
        self.compute_forces();
        for i in 0..self.site_count {
            self.p[i] -= self.force_scratch[i];
        }
        self.tick -= 1;
    }

    fn step_n(&mut self, ticks: usize) {
        for _ in 0..ticks {
            self.step_one();
        }
    }

    fn rewind_n(&mut self, ticks: usize) {
        for _ in 0..ticks {
            self.rewind_one();
        }
    }

    fn digest_hex(&self) -> String {
        fnv1a64_wave_state(&self.q, &self.p)
    }

    fn max_abs_q(&self) -> i64 {
        self.q.iter().map(|&v| v.abs()).max().unwrap_or(0)
    }

    fn max_abs_p(&self) -> i64 {
        self.p.iter().map(|&v| v.abs()).max().unwrap_or(0)
    }
}

fn count_mismatches(a_q: &[i64], a_p: &[i64], b_q: &[i64], b_p: &[i64]) -> (usize, usize) {
    let q_m = a_q.iter().zip(b_q.iter()).filter(|(x, y)| x != y).count();
    let p_m = a_p.iter().zip(b_p.iter()).filter(|(x, y)| x != y).count();
    (q_m, p_m)
}

struct RollbackRow {
    kind: &'static str,
    side: usize,
    site_count: usize,
    forward_ticks: usize,
    snapshots_stored: usize,
    snapshot_bytes_saved_60f: usize,
    initial_digest_hex: String,
    forward_digest_hex: String,
    rewound_digest_hex: String,
    q_mismatches: usize,
    p_mismatches: usize,
    exact_bit_match: bool,
    max_abs_q_forward: i64,
    max_abs_p_forward: i64,
    wall_ms: f64,
    site_steps_per_sec: f64,
}

fn run_rollback_bench(kind: LatticeKind, side: usize, ticks: usize) -> RollbackRow {
    let t0 = Instant::now();
    let mut eng = ExactWaveEngine::new(kind, side);
    eng.seed_radial_bump(DEFAULT_AMPLITUDE, None);
    let q0 = eng.q.clone();
    let p0 = eng.p.clone();
    let initial_digest_hex = eng.digest_hex();

    eng.step_n(ticks);
    let forward_digest_hex = eng.digest_hex();
    let max_abs_q_forward = eng.max_abs_q();
    let max_abs_p_forward = eng.max_abs_p();

    eng.rewind_n(ticks);
    let rewound_digest_hex = eng.digest_hex();
    let (q_mismatches, p_mismatches) = count_mismatches(&eng.q, &eng.p, &q0, &p0);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let total_site_steps = (eng.site_count as f64) * (2.0 * ticks as f64);
    let site_steps_per_sec = if wall_ms > 0.0 {
        total_site_steps / (wall_ms / 1000.0)
    } else {
        0.0
    };

    RollbackRow {
        kind: kind.as_str(),
        side,
        site_count: eng.site_count,
        forward_ticks: ticks,
        snapshots_stored: 0,
        snapshot_bytes_saved_60f: 60 * 2 * eng.site_count * 8,
        initial_digest_hex: initial_digest_hex.clone(),
        forward_digest_hex,
        rewound_digest_hex: rewound_digest_hex.clone(),
        q_mismatches,
        p_mismatches,
        exact_bit_match: q_mismatches == 0 && p_mismatches == 0 && rewound_digest_hex == initial_digest_hex,
        max_abs_q_forward,
        max_abs_p_forward,
        wall_ms,
        site_steps_per_sec,
    }
}

struct NetcodeRow {
    kind: &'static str,
    side: usize,
    site_count: usize,
    t_inject: usize,
    lag_ticks: usize,
    t_final: usize,
    snapshots_stored: usize,
    snapshot_bytes_saved: usize,
    authoritative_digest_hex: String,
    rolled_back_digest_hex: String,
    unpatched_predicted_digest_hex: String,
    q_mismatches: usize,
    p_mismatches: usize,
    exact_match_with_authoritative: bool,
    diverged_from_unpatched: bool,
    wall_ms: f64,
}

fn run_netcode_bench(kind: LatticeKind, side: usize, t_inject: usize, lag_ticks: usize) -> NetcodeRow {
    let t0 = Instant::now();
    let c = (side / 2) as i32;
    let kick_delta = 500_000i64;
    let pick_idx = |eng: &ExactWaveEngine| -> usize {
        match kind {
            LatticeKind::D4_4D | LatticeKind::Z4_4D => eng.site_index_4d(c + 2, c, c, c),
            LatticeKind::D4_3D | LatticeKind::Z3_3D => eng.site_index_3d(c + 2, c + 1, c),
            LatticeKind::D4_2D | LatticeKind::Z2_2D => eng.site_index_2d(c + 4, c + 3),
        }
    };

    let mut auth = ExactWaveEngine::new(kind, side);
    auth.seed_radial_bump(DEFAULT_AMPLITUDE, None);
    auth.step_n(t_inject);
    let idx_a = pick_idx(&auth);
    auth.p[idx_a] += kick_delta;
    auth.step_n(lag_ticks);
    let authoritative_digest_hex = auth.digest_hex();

    let mut client = ExactWaveEngine::new(kind, side);
    client.seed_radial_bump(DEFAULT_AMPLITUDE, None);
    client.step_n(t_inject + lag_ticks);
    let unpatched_predicted_digest_hex = client.digest_hex();
    client.rewind_n(lag_ticks);
    let idx_c = pick_idx(&client);
    client.p[idx_c] += kick_delta;
    client.step_n(lag_ticks);
    let rolled_back_digest_hex = client.digest_hex();

    let (q_mismatches, p_mismatches) = count_mismatches(&client.q, &client.p, &auth.q, &auth.p);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    NetcodeRow {
        kind: kind.as_str(),
        side,
        site_count: client.site_count,
        t_inject,
        lag_ticks,
        t_final: t_inject + lag_ticks,
        snapshots_stored: 0,
        snapshot_bytes_saved: lag_ticks * 2 * client.site_count * 8,
        authoritative_digest_hex: authoritative_digest_hex.clone(),
        rolled_back_digest_hex: rolled_back_digest_hex.clone(),
        unpatched_predicted_digest_hex: unpatched_predicted_digest_hex.clone(),
        q_mismatches,
        p_mismatches,
        exact_match_with_authoritative:
            q_mismatches == 0 && p_mismatches == 0 && rolled_back_digest_hex == authoritative_digest_hex,
        diverged_from_unpatched: rolled_back_digest_hex != unpatched_predicted_digest_hex,
        wall_ms,
    }
}

fn phase_speed_4d(is_d4: bool, k: [f64; 4]) -> f64 {
    let kmag = (k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3]).sqrt();
    if kmag == 0.0 {
        return (3.0f64 / 16.0).sqrt();
    }
    let neg_alpha_lambda = if is_d4 {
        let mut s = 0.0;
        for r in &D4_ROOTS_24 {
            let dot = k[0] * (r[0] as f64) + k[1] * (r[1] as f64) + k[2] * (r[2] as f64) + k[3] * (r[3] as f64);
            s += 1.0 - dot.cos();
        }
        s / 32.0
    } else {
        let mut s = 0.0;
        for r in &Z4_ROOTS_8 {
            let dot = k[0] * (r[0] as f64) + k[1] * (r[1] as f64) + k[2] * (r[2] as f64) + k[3] * (r[3] as f64);
            s += 1.0 - dot.cos();
        }
        (3.0 * s) / 16.0
    };
    let arg = (neg_alpha_lambda.max(0.0).sqrt() * 0.5).min(1.0);
    (2.0 * arg.asin()) / kmag
}

fn spread_ratio(vals: &[f64]) -> f64 {
    let mut mn = f64::INFINITY;
    let mut mx = f64::NEG_INFINITY;
    let mut sum = 0.0;
    for &v in vals {
        if v < mn { mn = v; }
        if v > mx { mx = v; }
        sum += v;
    }
    let mean = sum / (vals.len() as f64);
    if mean > 0.0 { (mx - mn) / mean } else { 0.0 }
}

fn run_float32_lossy_control(side: usize, ticks: usize) -> (f64, usize) {
    let n = side * side;
    let mut q0 = vec![0.0f32; n];
    let mut q = vec![0.0f32; n];
    let mut p = vec![0.0f32; n];
    let mut f = vec![0.0f32; n];
    let c = side / 2;
    for x in 0..side {
        let dx = wrapped_delta(x, c, side);
        for y in 0..side {
            let dy = wrapped_delta(y, c, side);
            let r_sq = dx * dx + dy * dy;
            if r_sq < 20 {
                let rem = (20 - r_sq) as f32;
                let v = (1_000_000.0f32 * rem * rem * rem) / 8000.0f32;
                q0[x * side + y] = v;
                q[x * side + y] = v;
            }
        }
    }
    let calc_force = |q_in: &[f32], f_out: &mut [f32]| {
        for x in 0..side {
            let xp = (x + 1) % side;
            let xm = (x + side - 1) % side;
            for y in 0..side {
                let yp = (y + 1) % side;
                let ym = (y + side - 1) % side;
                let i = x * side + y;
                let axial = q_in[xp * side + y] + q_in[xm * side + y] + q_in[x * side + yp] + q_in[x * side + ym];
                let diag = q_in[xp * side + yp] + q_in[xp * side + ym] + q_in[xm * side + yp] + q_in[xm * side + ym];
                f_out[i] = (4.0 * axial + diag - 20.0 * q_in[i]) / 32.0;
            }
        }
    };
    for _ in 0..ticks {
        calc_force(&q, &mut f);
        for i in 0..n {
            p[i] += f[i];
            q[i] += p[i];
        }
    }
    for _ in 0..ticks {
        for i in 0..n {
            q[i] -= p[i];
        }
        calc_force(&q, &mut f);
        for i in 0..n {
            p[i] -= f[i];
        }
    }
    let mut max_err = 0.0f64;
    let mut drifted = 0usize;
    for i in 0..n {
        let err = ((q[i] - q0[i]).abs()) as f64;
        if err > 0.0 {
            drifted += 1;
        }
        if err > max_err {
            max_err = err;
        }
    }
    (max_err, drifted)
}

fn run_live_isotropy(side4: usize, ticks4: usize, side3: usize, ticks3: usize, side2: usize, ticks2: usize) -> String {
    let rel = |a: i64, b: i64, scale: i64| -> f64 {
        let d = (a - b).abs() as f64;
        d / (scale.max(1) as f64)
    };
    let c4 = (side4 / 2) as i32;
    let mut d4 = ExactWaveEngine::new(LatticeKind::D4_4D, side4);
    let mut z4 = ExactWaveEngine::new(LatticeKind::Z4_4D, side4);
    d4.seed_radial_bump(DEFAULT_AMPLITUDE, Some(10));
    z4.seed_radial_bump(DEFAULT_AMPLITUDE, Some(10));
    d4.step_n(ticks4);
    z4.step_n(ticks4);

    let d4_orb = rel(
        d4.q[d4.site_index_4d(c4 + 4, c4, c4, c4)],
        d4.q[d4.site_index_4d(c4 + 2, c4 + 2, c4 + 2, c4 + 2)],
        d4.max_abs_q(),
    );
    let z4_orb = rel(
        z4.q[z4.site_index_4d(c4 + 4, c4, c4, c4)],
        z4.q[z4.site_index_4d(c4 + 2, c4 + 2, c4 + 2, c4 + 2)],
        z4.max_abs_q(),
    );
    let d4_non = rel(
        d4.q[d4.site_index_4d(c4 + 4, c4 + 2, c4, c4)],
        d4.q[d4.site_index_4d(c4 + 3, c4 + 3, c4 + 1, c4 + 1)],
        d4.max_abs_q(),
    );
    let z4_non = rel(
        z4.q[z4.site_index_4d(c4 + 4, c4 + 2, c4, c4)],
        z4.q[z4.site_index_4d(c4 + 3, c4 + 3, c4 + 1, c4 + 1)],
        z4.max_abs_q(),
    );

    let c3 = (side3 / 2) as i32;
    let mut d3 = ExactWaveEngine::new(LatticeKind::D4_3D, side3);
    let mut z3 = ExactWaveEngine::new(LatticeKind::Z3_3D, side3);
    d3.seed_radial_bump(DEFAULT_AMPLITUDE, Some(12));
    z3.seed_radial_bump(DEFAULT_AMPLITUDE, Some(12));
    d3.step_n(ticks3);
    z3.step_n(ticks3);
    let d3_rel = rel(
        d3.q[d3.site_index_3d(c3 + 6, c3, c3)],
        d3.q[d3.site_index_3d(c3 + 4, c3 + 4, c3 + 2)],
        d3.max_abs_q(),
    );
    let z3_rel = rel(
        z3.q[z3.site_index_3d(c3 + 6, c3, c3)],
        z3.q[z3.site_index_3d(c3 + 4, c3 + 4, c3 + 2)],
        z3.max_abs_q(),
    );

    let c2 = (side2 / 2) as i32;
    let mut d2 = ExactWaveEngine::new(LatticeKind::D4_2D, side2);
    let mut z2 = ExactWaveEngine::new(LatticeKind::Z2_2D, side2);
    d2.seed_radial_bump(DEFAULT_AMPLITUDE, Some(16));
    z2.seed_radial_bump(DEFAULT_AMPLITUDE, Some(16));
    d2.step_n(ticks2);
    z2.step_n(ticks2);
    let d2_rel = rel(
        d2.q[d2.site_index_2d(c2 + 10, c2)],
        d2.q[d2.site_index_2d(c2 + 8, c2 + 6)],
        d2.max_abs_q(),
    );
    let z2_rel = rel(
        z2.q[z2.site_index_2d(c2 + 10, c2)],
        z2.q[z2.site_index_2d(c2 + 8, c2 + 6)],
        z2.max_abs_q(),
    );

    format!(
        concat!(
            "  \"live_wavefront_isotropy\": {{\n",
            "    \"side_4d\": {},\n",
            "    \"ticks_4d\": {},\n",
            "    \"d4_orbit_pair_rel_diff\": {:.9},\n",
            "    \"z4_orbit_pair_rel_diff\": {:.9},\n",
            "    \"d4_non_orbit_pair_rel_diff\": {:.9},\n",
            "    \"z4_non_orbit_pair_rel_diff\": {:.9},\n",
            "    \"side_3d\": {},\n",
            "    \"ticks_3d\": {},\n",
            "    \"d4_slice_3d_rel_diff\": {:.9},\n",
            "    \"z3_rel_diff\": {:.9},\n",
            "    \"side_2d\": {},\n",
            "    \"ticks_2d\": {},\n",
            "    \"d4_slice_2d_rel_diff\": {:.9},\n",
            "    \"z2_rel_diff\": {:.9}\n",
            "  }}"
        ),
        side4, ticks4, d4_orb, z4_orb, d4_non, z4_non,
        side3, ticks3, d3_rel, z3_rel,
        side2, ticks2, d2_rel, z2_rel
    )
}

fn format_rollback_json(r: &RollbackRow) -> String {
    format!(
        concat!(
            "    {{\n",
            "      \"kind\": \"{}\",\n",
            "      \"side\": {},\n",
            "      \"site_count\": {},\n",
            "      \"forward_ticks\": {},\n",
            "      \"snapshots_stored\": {},\n",
            "      \"snapshot_bytes_saved_60f\": {},\n",
            "      \"initial_digest_hex\": \"{}\",\n",
            "      \"forward_digest_hex\": \"{}\",\n",
            "      \"rewound_digest_hex\": \"{}\",\n",
            "      \"q_mismatches\": {},\n",
            "      \"p_mismatches\": {},\n",
            "      \"exact_bit_match\": {},\n",
            "      \"max_abs_q_forward\": {},\n",
            "      \"max_abs_p_forward\": {},\n",
            "      \"wall_ms\": {:.3},\n",
            "      \"site_steps_per_sec\": {:.1}\n",
            "    }}"
        ),
        r.kind, r.side, r.site_count, r.forward_ticks, r.snapshots_stored,
        r.snapshot_bytes_saved_60f, r.initial_digest_hex, r.forward_digest_hex,
        r.rewound_digest_hex, r.q_mismatches, r.p_mismatches, r.exact_bit_match,
        r.max_abs_q_forward, r.max_abs_p_forward, r.wall_ms, r.site_steps_per_sec
    )
}

fn format_netcode_json(r: &NetcodeRow) -> String {
    format!(
        concat!(
            "    {{\n",
            "      \"kind\": \"{}\",\n",
            "      \"side\": {},\n",
            "      \"site_count\": {},\n",
            "      \"t_inject\": {},\n",
            "      \"lag_ticks\": {},\n",
            "      \"t_final\": {},\n",
            "      \"snapshots_stored\": {},\n",
            "      \"snapshot_bytes_saved\": {},\n",
            "      \"authoritative_digest_hex\": \"{}\",\n",
            "      \"rolled_back_digest_hex\": \"{}\",\n",
            "      \"unpatched_predicted_digest_hex\": \"{}\",\n",
            "      \"q_mismatches\": {},\n",
            "      \"p_mismatches\": {},\n",
            "      \"exact_match_with_authoritative\": {},\n",
            "      \"diverged_from_unpatched\": {},\n",
            "      \"wall_ms\": {:.3}\n",
            "    }}"
        ),
        r.kind, r.side, r.site_count, r.t_inject, r.lag_ticks, r.t_final,
        r.snapshots_stored, r.snapshot_bytes_saved, r.authoritative_digest_hex,
        r.rolled_back_digest_hex, r.unpatched_predicted_digest_hex, r.q_mismatches,
        r.p_mismatches, r.exact_match_with_authoritative, r.diverged_from_unpatched, r.wall_ms
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = String::from("full");
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = String::from("smoke"),
            "--full" => mode = String::from("full"),
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = Some(PathBuf::from(&args[i]));
                }
            }
            _ => {}
        }
        i += 1;
    }

    let t_total = Instant::now();
    let is_smoke = mode == "smoke";

    // 1. Exact dispersion anisotropy sweep
    let dirs4 = [
        [1.0f64, 0.0, 0.0, 0.0],
        [std::f64::consts::FRAC_1_SQRT_2, std::f64::consts::FRAC_1_SQRT_2, 0.0, 0.0],
        [1.0 / 3.0f64.sqrt(), 1.0 / 3.0f64.sqrt(), 1.0 / 3.0f64.sqrt(), 0.0],
        [0.5, 0.5, 0.5, 0.5],
        [2.0 / 5.0f64.sqrt(), 1.0 / 5.0f64.sqrt(), 0.0, 0.0],
    ];
    let ks = [
        std::f64::consts::FRAC_PI_2,
        std::f64::consts::FRAC_PI_4,
        std::f64::consts::FRAC_PI_8,
        std::f64::consts::FRAC_PI_8 * 0.5,
    ];
    let mut disp_rows = Vec::new();
    let mut d4_vals = Vec::new();
    let mut z4_vals = Vec::new();
    for &km in &ks {
        let d4_s: Vec<f64> = dirs4.iter().map(|d| phase_speed_4d(true, [d[0]*km, d[1]*km, d[2]*km, d[3]*km])).collect();
        let z4_s: Vec<f64> = dirs4.iter().map(|d| phase_speed_4d(false, [d[0]*km, d[1]*km, d[2]*km, d[3]*km])).collect();
        let d4_a = spread_ratio(&d4_s);
        let z4_a = spread_ratio(&z4_s);
        d4_vals.push(d4_a);
        z4_vals.push(z4_a);
        disp_rows.push(format!(
            "    {{ \"k_mag\": {:.9}, \"wavelength_cells\": {:.4}, \"d4_anisotropy\": {:.12e}, \"z4_anisotropy\": {:.12e}, \"improvement_factor\": {:.4} }}",
            km,
            (2.0 * std::f64::consts::PI) / km,
            d4_a,
            z4_a,
            if d4_a > 0.0 { z4_a / d4_a } else { 0.0 }
        ));
    }
    let d4_slope = (d4_vals[2] / d4_vals[3]).log2();
    let z4_slope = (z4_vals[2] / z4_vals[3]).log2();

    // 2. Zero-snapshot rollback benchmarks
    let mut rollback_rows = Vec::new();
    rollback_rows.push(run_rollback_bench(LatticeKind::D4_4D, 12, if is_smoke { 50 } else { 200 }));
    if !is_smoke {
        rollback_rows.push(run_rollback_bench(LatticeKind::D4_4D, 16, 200));
    }
    rollback_rows.push(run_rollback_bench(LatticeKind::Z4_4D, 12, if is_smoke { 50 } else { 200 }));
    rollback_rows.push(run_rollback_bench(LatticeKind::D4_3D, 24, if is_smoke { 50 } else { 200 }));
    rollback_rows.push(run_rollback_bench(LatticeKind::D4_2D, 64, if is_smoke { 50 } else { 200 }));
    if !is_smoke {
        rollback_rows.push(run_rollback_bench(LatticeKind::D4_2D, 64, 1000));
    }

    // 3. Multiplayer rollback netcode benchmarks
    let mut netcode_rows = Vec::new();
    netcode_rows.push(run_netcode_bench(LatticeKind::D4_4D, 12, if is_smoke { 40 } else { 140 }, if is_smoke { 20 } else { 60 }));
    if !is_smoke {
        netcode_rows.push(run_netcode_bench(LatticeKind::D4_4D, 16, 140, 60));
    }
    netcode_rows.push(run_netcode_bench(LatticeKind::D4_3D, 24, if is_smoke { 40 } else { 140 }, if is_smoke { 20 } else { 60 }));
    netcode_rows.push(run_netcode_bench(LatticeKind::D4_2D, 64, if is_smoke { 40 } else { 140 }, if is_smoke { 20 } else { 60 }));

    // 4. Live wavefront isotropy
    let live_iso_json = run_live_isotropy(12, 10, 24, 14, 64, 28);

    // 5. Float32 lossy negative control
    let (f32_max_err, f32_drifted) = run_float32_lossy_control(32, 200);

    let total_wall_ms = t_total.elapsed().as_secs_f64() * 1000.0;

    let rollback_json: Vec<String> = rollback_rows.iter().map(format_rollback_json).collect();
    let netcode_json: Vec<String> = netcode_rows.iter().map(format_netcode_json).collect();

    let json = format!(
        concat!(
            "{{\n",
            "  \"mode\": \"{}\",\n",
            "  \"wall_ms\": {:.3},\n",
            "  \"dispersion_4d\": {{\n",
            "    \"d4_slope_order\": {:.6},\n",
            "    \"z4_slope_order\": {:.6},\n",
            "    \"rows\": [\n",
            "{}\n",
            "    ]\n",
            "  }},\n",
            "{},\n",
            "  \"rollback_benchmarks\": [\n",
            "{}\n",
            "  ],\n",
            "  \"netcode_rollback_benchmarks\": [\n",
            "{}\n",
            "  ],\n",
            "  \"float32_lossy_control\": {{\n",
            "    \"side\": 32,\n",
            "    \"ticks\": 200,\n",
            "    \"max_abs_error_after_rewind\": {:.6},\n",
            "    \"drifted_sites\": {},\n",
            "    \"exact_match\": {}\n",
            "  }}\n",
            "}}\n"
        ),
        mode,
        total_wall_ms,
        d4_slope,
        z4_slope,
        disp_rows.join(",\n"),
        live_iso_json,
        rollback_json.join(",\n"),
        netcode_json.join(",\n"),
        f32_max_err,
        f32_drifted,
        f32_drifted == 0
    );

    if let Some(p) = out_path {
        fs::write(&p, &json).expect("failed to write output json");
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_d4_fourth_moment_isotropy_and_z4_control() {
        let mut m4_axial = 0i64;
        let mut m4_mixed = 0i64;
        for r in &D4_ROOTS_24 {
            let r0 = r[0] as i64;
            let r1 = r[1] as i64;
            m4_axial += r0 * r0 * r0 * r0;
            m4_mixed += r0 * r0 * r1 * r1;
        }
        assert_eq!(m4_axial, 12);
        assert_eq!(m4_mixed, 4);
        assert_eq!(m4_axial, 3 * m4_mixed);

        let mut z4_axial = 0i64;
        let mut z4_mixed = 0i64;
        for r in &Z4_ROOTS_8 {
            let r0 = r[0] as i64;
            let r1 = r[1] as i64;
            z4_axial += r0 * r0 * r0 * r0;
            z4_mixed += r0 * r0 * r1 * r1;
        }
        assert_eq!(z4_axial, 2);
        assert_eq!(z4_mixed, 0);
        assert_ne!(z4_axial, 3 * z4_mixed);
    }

    #[test]
    fn test_zero_snapshot_rollback_exact_all_lattices() {
        for (kind, side, ticks) in [
            (LatticeKind::D4_4D, 8, 40),
            (LatticeKind::Z4_4D, 8, 40),
            (LatticeKind::D4_3D, 12, 40),
            (LatticeKind::D4_2D, 32, 80),
        ] {
            let res = run_rollback_bench(kind, side, ticks);
            assert!(res.exact_bit_match, "rollback failed for {:?}", kind);
            assert_eq!(res.q_mismatches, 0);
            assert_eq!(res.p_mismatches, 0);
            assert_eq!(res.snapshots_stored, 0);
        }
    }

    #[test]
    fn test_multiplayer_netcode_rollback_exact() {
        let res = run_netcode_bench(LatticeKind::D4_4D, 8, 25, 15);
        assert!(res.exact_match_with_authoritative);
        assert!(res.diverged_from_unpatched);
        assert_eq!(res.q_mismatches, 0);
        assert_eq!(res.p_mismatches, 0);
    }

    #[test]
    fn test_float32_lossy_control_drifts() {
        let (max_err, drifted) = run_float32_lossy_control(32, 200);
        assert!(drifted > 0, "float32 control must drift");
        assert!(max_err > 0.0);
    }
}
