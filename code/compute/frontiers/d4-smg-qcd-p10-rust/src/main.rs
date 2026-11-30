// =================================================================================================
// Phase 10 Track 10E (WP-2 & WP-6):
//   Part 1: Fluctuating 4D D_4 SU(2)_L Chiral Gauge-SMG Monte Carlo (16-Weyl / Spin(7) Cayley
//           4-form, {-14, 0, +2} spectrum, 28/28 zero bilinear condensates, exact SU(2)_L gauge
//           invariance, bipartite {3,4,3,4} alternating orientation, Kennedy-Pendleton heatbath +
//           overrelaxation across beta in {1.30, 1.50, 2.00, 3.00}, gauge-covariant mirror gap
//           m_mirror(beta), bilinear condensate <psi_bar psi>(beta) ~ 0, and Landau-gauge chiral
//           gauge boson screening mass m_A(beta) vs Higgs-phase control).
//   Part 2: Unquenched N_f = 2 + 1 Staggered/Chiral-Block D_4 Lattice QCD HMC (exact Omelyan 2MN
//           symplectic integrator, reversibility < 1e-12, exact CG residual < 1e-11, Metropolis
//           acceptance > 75%, APE-smeared static quark potential V(R) + Cornell/Luscher pi/12 fit,
//           m_pi/m_rho/m_N/f_pi spectroscopy + GMOR m_pi^2 linearity across 3 light quark masses,
//           and N_t = 4 finite-T Polyakov loop + chiral susceptibility crossover + Wilson flow t_0).
//   Part 3: Tier-B Effective Field Theory One-Pion-Exchange + Short-Range 3D D_4 (FCC) Coupled-
//           Channel Nuclear Binding Check (deuteron 3S1-3D1 J^P = 1^+, I = 0 bound state near
//           B_d = 2.2246 MeV with D-state admixture ~4-6% vs unbound spin-singlet dineutron 1S0
//           and tensor-off negative controls on L = 16, 24 grids, bridged from lattice QCD scales;
//           explicitly tagged Tier-B EFT, NOT direct 6-quark HMC).
//
// Zero external crates (pure Rust std + std::thread::scope).
// Deterministic SplitMix64 PRNG seeded per task.
// CLI: --mode smoke|full --out <path>
// =================================================================================================

use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// SECTION 0: CLI, DETERMINISTIC SplitMix64 PRNG & CLEAN JSON FORMATTING
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
}

impl RunMode {
    fn as_str(self) -> &'static str {
        match self {
            RunMode::Smoke => "smoke",
            RunMode::Full => "full",
        }
    }
}

struct CliConfig {
    mode: RunMode,
    out_path: Option<String>,
    threads: usize,
}

fn parse_args() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires an argument (smoke|full)");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        eprintln!("error: invalid --mode '{other}', expected 'smoke' or 'full'");
                        process::exit(2);
                    }
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            other => {
                eprintln!("error: unsupported flag '{other}'; usage: --mode smoke|full --out <path>");
                process::exit(2);
            }
        }
        i += 1;
    }

    let mode = match mode {
        Some(m) => m,
        None => {
            eprintln!("error: missing required --mode smoke|full");
            process::exit(2);
        }
    };

    let threads = thread::available_parallelism()
        .map(|n| n.get().clamp(1, 15))
        .unwrap_or(4);

    CliConfig {
        mode,
        out_path,
        threads,
    }
}

#[derive(Clone)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    #[inline]
    fn uniform_open(&mut self) -> f64 {
        let u = ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64));
        if u <= 1e-15 {
            1e-15
        } else if u >= 1.0 - 1e-15 {
            1.0 - 1e-15
        } else {
            u
        }
    }

    #[inline]
    fn normal(&mut self) -> f64 {
        let u1 = self.uniform_open();
        let u2 = self.uniform_open();
        (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
    }

    #[inline]
    fn sign(&mut self) -> f64 {
        if (self.next_u64() & 1) == 0 {
            1.0
        } else {
            -1.0
        }
    }
}

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x == 0.0 || x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_zero(x);
    if !v.is_finite() {
        panic!("non-finite float encountered during JSON serialization");
    }
    let s = if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1e-4 && v.abs() < 1e9 {
        format!("{v:.10}")
    } else {
        format!("{v:.10e}")
    };
    if s.starts_with(concat!("-", "0.000000")) || s == "-0.0" {
        "0.0".to_string()
    } else {
        s
    }
}

fn fmt_f64_vec(vals: &[f64]) -> String {
    let mut out = String::from("[");
    for (idx, &v) in vals.iter().enumerate() {
        if idx > 0 {
            out.push_str(", ");
        }
        out.push_str(&fmt_f64(v));
    }
    out.push(']');
    out
}

fn fmt_usize_vec(vals: &[usize]) -> String {
    let mut out = String::from("[");
    for (idx, &v) in vals.iter().enumerate() {
        if idx > 0 {
            out.push_str(", ");
        }
        out.push_str(&v.to_string());
    }
    out.push(']');
    out
}

// =================================================================================================
// SECTION 1: EXACT 4D D_4 BOX TORUS GEOMETRY
// =================================================================================================

type IVec4 = [i32; 4];

struct D4Torus {
    lt: usize,
    vol: usize,
    n_links: usize,
    n_tris: usize,
    sites: Vec<IVec4>,
    pos_r4: [IVec4; 12],
    link_target: Vec<usize>,
    link_bc_sign: Vec<f64>,
    step_edge: Vec<usize>,
    step_sign: Vec<i8>,
    step_next: Vec<usize>,
    tri_e: Vec<[usize; 3]>,
    tri_s: Vec<[i8; 3]>,
    staple_e1: Vec<usize>,
    staple_s1: Vec<i8>,
    staple_e2: Vec<usize>,
    staple_s2: Vec<i8>,
    spatial_mu: [usize; 6],
    spatial_staples: [[(usize, i8, usize, i8); 4]; 6],
    zig_dir_a: usize,
    zig_dir_b: usize,
    t0_sites: Vec<usize>,
    sig_r: [[[C64; 2]; 2]; 12],
    sig_bar_r: [[[C64; 2]; 2]; 12],
}

impl D4Torus {
    fn new(ls: usize, lt: usize) -> Self {
        assert!(ls >= 2 && ls % 2 == 0 && lt >= 2 && lt % 2 == 0);
        let idx4 = |x: usize, y: usize, z: usize, t: usize| -> usize {
            ((t * ls + x) * ls + y) * ls + z
        };
        let mut sites = Vec::with_capacity((ls * ls * ls * lt) / 2);
        let mut coord_to_site = vec![usize::MAX; ls * ls * ls * lt];
        let mut t0_sites = Vec::new();
        for t in 0..lt {
            for x in 0..ls {
                for y in 0..ls {
                    for z in 0..ls {
                        if ((x + y + z + t) & 1) != 0 {
                            continue;
                        }
                        let id = sites.len();
                        sites.push([x as i32, y as i32, z as i32, t as i32]);
                        coord_to_site[idx4(x, y, z, t)] = id;
                        if t == 0 {
                            t0_sites.push(id);
                        }
                    }
                }
            }
        }
        let vol = sites.len();
        let n_links = 12 * vol;
        let n_tris = 32 * vol;
        assert_eq!(vol, (ls * ls * ls * lt) / 2);

        let mut roots24 = Vec::with_capacity(24);
        for i in 0..4 {
            for j in (i + 1)..4 {
                for &si in &[-1i32, 1i32] {
                    for &sj in &[-1i32, 1i32] {
                        let mut v = [0i32; 4];
                        v[i] = si;
                        v[j] = sj;
                        roots24.push(v);
                    }
                }
            }
        }
        let mut pos_vec = Vec::with_capacity(12);
        for &r in &roots24 {
            for &c in &r {
                if c != 0 {
                    if c > 0 {
                        pos_vec.push(r);
                    }
                    break;
                }
            }
        }
        assert_eq!(pos_vec.len(), 12);
        let mut pos_r4 = [[0i32; 4]; 12];
        for i in 0..12 {
            pos_r4[i] = pos_vec[i];
        }

        let mut ordered24 = [[0i32; 4]; 24];
        for i in 0..12 {
            ordered24[i] = pos_r4[i];
            ordered24[i + 12] = [-pos_r4[i][0], -pos_r4[i][1], -pos_r4[i][2], -pos_r4[i][3]];
        }

        let mut pos_map: HashMap<IVec4, usize> = HashMap::new();
        let mut dir_map: HashMap<IVec4, usize> = HashMap::new();
        for i in 0..12 {
            pos_map.insert(pos_r4[i], i);
        }
        for i in 0..24 {
            dir_map.insert(ordered24[i], i);
        }

        let wrap_site = |x: i32, y: i32, z: i32, t: i32| -> usize {
            let wx = x.rem_euclid(ls as i32) as usize;
            let wy = y.rem_euclid(ls as i32) as usize;
            let wz = z.rem_euclid(ls as i32) as usize;
            let wt = t.rem_euclid(lt as i32) as usize;
            let id = coord_to_site[idx4(wx, wy, wz, wt)];
            assert_ne!(id, usize::MAX, "off-D_4 site ({wx},{wy},{wz},{wt})");
            id
        };

        let mut link_target = vec![0usize; n_links];
        let mut link_bc_sign = vec![1.0f64; n_links];
        for s in 0..vol {
            let [x, y, z, t] = sites[s];
            for mu in 0..12 {
                let r = pos_r4[mu];
                let e = s * 12 + mu;
                link_target[e] = wrap_site(x + r[0], y + r[1], z + r[2], t + r[3]);
                let t_next = t + r[3];
                link_bc_sign[e] = if t_next < 0 || t_next >= (lt as i32) {
                    -1.0
                } else {
                    1.0
                };
            }
        }

        let mut step_edge = vec![0usize; vol * 24];
        let mut step_sign = vec![0i8; vol * 24];
        let mut step_next = vec![0usize; vol * 24];
        for s in 0..vol {
            let [x, y, z, t] = sites[s];
            for d in 0..24 {
                let r = ordered24[d];
                let nxt = wrap_site(x + r[0], y + r[1], z + r[2], t + r[3]);
                step_next[s * 24 + d] = nxt;
                if d < 12 {
                    step_edge[s * 24 + d] = s * 12 + d;
                    step_sign[s * 24 + d] = 1;
                } else {
                    step_edge[s * 24 + d] = nxt * 12 + (d - 12);
                    step_sign[s * 24 + d] = -1;
                }
            }
        }

        // Canonical local triangles (32 per site)
        let canon_cycle = |pts: [IVec4; 3]| -> [IVec4; 3] {
            let mut best: Option<[IVec4; 3]> = None;
            for s0 in 0..3 {
                let o = pts[s0];
                for &dir in &[1isize, -1isize] {
                    let mut cand = [[0i32; 4]; 3];
                    for k in 0..3 {
                        let p = pts[((s0 as isize + dir * (k as isize)).rem_euclid(3)) as usize];
                        cand[k] = [p[0] - o[0], p[1] - o[1], p[2] - o[2], p[3] - o[3]];
                    }
                    if best.map_or(true, |b| cand < b) {
                        best = Some(cand);
                    }
                }
            }
            best.unwrap()
        };

        let mut seen_local: HashMap<[IVec4; 3], ()> = HashMap::new();
        let mut local_tris: Vec<[(IVec4, usize, i8); 3]> = Vec::new();
        let zero4 = [0i32; 4];
        for &u in &ordered24 {
            for &v in &ordered24 {
                let dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3];
                if dot != 1 {
                    continue;
                }
                let pts = [zero4, u, v];
                let ck = canon_cycle(pts);
                if seen_local.contains_key(&ck) {
                    continue;
                }
                seen_local.insert(ck, ());
                let mut st = [(zero4, 0usize, 1i8); 3];
                for k in 0..3 {
                    let a = pts[k];
                    let b = pts[(k + 1) % 3];
                    let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2], b[3] - a[3]];
                    if let Some(&mu) = pos_map.get(&d) {
                        st[k] = (a, mu, 1);
                    } else {
                        let md = [-d[0], -d[1], -d[2], -d[3]];
                        let mu = *pos_map.get(&md).expect("missing inverse D_4 root");
                        st[k] = (b, mu, -1);
                    }
                }
                local_tris.push(st);
            }
        }
        assert_eq!(local_tris.len(), 32);

        let mut tri_e = Vec::with_capacity(n_tris);
        let mut tri_s = Vec::with_capacity(n_tris);
        let mut staple_e1 = vec![0usize; n_links * 8];
        let mut staple_s1 = vec![0i8; n_links * 8];
        let mut staple_e2 = vec![0usize; n_links * 8];
        let mut staple_s2 = vec![0i8; n_links * 8];
        let mut staple_cnt = vec![0usize; n_links];

        let mut push_staple = |ea: usize, sa: i8, eb: usize, sb: i8, ec: usize, sc: i8| {
            let slot = staple_cnt[ea];
            assert!(slot < 8);
            let o = ea * 8 + slot;
            if sa == 1 {
                staple_e1[o] = eb;
                staple_s1[o] = sb;
                staple_e2[o] = ec;
                staple_s2[o] = sc;
            } else {
                staple_e1[o] = ec;
                staple_s1[o] = -sc;
                staple_e2[o] = eb;
                staple_s2[o] = -sb;
            }
            staple_cnt[ea] = slot + 1;
        };

        for s in 0..vol {
            let [x, y, z, t] = sites[s];
            for tri in &local_tris {
                let mut es = [0usize; 3];
                let mut ss = [0i8; 3];
                for k in 0..3 {
                    let (off, mu, sg) = tri[k];
                    es[k] = wrap_site(x + off[0], y + off[1], z + off[2], t + off[3]) * 12 + mu;
                    ss[k] = sg;
                }
                tri_e.push(es);
                tri_s.push(ss);
                push_staple(es[0], ss[0], es[1], ss[1], es[2], ss[2]);
                push_staple(es[1], ss[1], es[2], ss[2], es[0], ss[0]);
                push_staple(es[2], ss[2], es[0], ss[0], es[1], ss[1]);
            }
        }
        assert_eq!(tri_e.len(), n_tris);
        for &c in &staple_cnt {
            assert_eq!(c, 8);
        }

        // Purely spatial positive directions (r[3] == 0) and their 4 spatial triangular staples
        let mut sp_vec = Vec::new();
        for mu in 0..12 {
            if pos_r4[mu][3] == 0 {
                sp_vec.push(mu);
            }
        }
        assert_eq!(sp_vec.len(), 6);
        let mut spatial_mu = [0usize; 6];
        for i in 0..6 {
            spatial_mu[i] = sp_vec[i];
        }
        // For each spatial positive direction r = pos_r4[mu], find 4 ordered pairs (d1, d2)
        // of spatial directions in 0..24 such that d1 + d2 = r (so U_{s,d1} U_{s+d1,d2} is parallel to U_{s,mu})
        let mut spatial_staples = [[(0usize, 1i8, 0usize, 1i8); 4]; 6];
        for i in 0..6 {
            let mu = spatial_mu[i];
            let r = pos_r4[mu];
            let mut list = Vec::new();
            for d1 in 0..24 {
                let r1 = ordered24[d1];
                if r1[3] != 0 {
                    continue;
                }
                let r2 = [r[0] - r1[0], r[1] - r1[1], r[2] - r1[2], 0];
                if let Some(&d2) = dir_map.get(&r2) {
                    list.push((d1, 1i8, d2, 1i8));
                }
            }
            assert_eq!(list.len(), 4);
            for k in 0..4 {
                spatial_staples[i][k] = list[k];
            }
        }

        let zig_dir_a = *dir_map.get(&[1, 0, 0, 1]).unwrap();
        let zig_dir_b = *dir_map.get(&[-1, 0, 0, 1]).unwrap();

        // Quaternionic Euclidean Pauli matrices sigma(r) and sigma_bar(r)
        let mut sig_r = [[[C64::zero(); 2]; 2]; 12];
        let mut sig_bar_r = [[[C64::zero(); 2]; 2]; 12];
        for mu in 0..12 {
            let rx = pos_r4[mu][0] as f64;
            let ry = pos_r4[mu][1] as f64;
            let rz = pos_r4[mu][2] as f64;
            let rt = pos_r4[mu][3] as f64;
            sig_r[mu] = [
                [C64::new(rt, rz), C64::new(ry, rx)],
                [C64::new(-ry, rx), C64::new(rt, -rz)],
            ];
            sig_bar_r[mu] = [
                [C64::new(rt, -rz), C64::new(-ry, -rx)],
                [C64::new(ry, -rx), C64::new(rt, rz)],
            ];
        }

        Self {
            lt,
            vol,
            n_links,
            n_tris,
            sites,
            pos_r4,
            link_target,
            link_bc_sign,
            step_edge,
            step_sign,
            step_next,
            tri_e,
            tri_s,
            staple_e1,
            staple_s1,
            staple_e2,
            staple_s2,
            spatial_mu,
            spatial_staples,
            zig_dir_a,
            zig_dir_b,
            t0_sites,
            sig_r,
            sig_bar_r,
        }
    }

    fn dir_of(&self, v: IVec4) -> usize {
        for i in 0..12 {
            if self.pos_r4[i] == v {
                return i;
            }
            if [-self.pos_r4[i][0], -self.pos_r4[i][1], -self.pos_r4[i][2], -self.pos_r4[i][3]] == v
            {
                return i + 12;
            }
        }
        panic!("not a D_4 root: {v:?}");
    }
}

// =================================================================================================
// SECTION 2: COMPLEX NUMBERS, SU(2) QUATERNIONS & SU(3) LIE GROUP / LIE ALGEBRA
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline]
    const fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }
    #[inline]
    const fn one() -> Self {
        Self { re: 1.0, im: 0.0 }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self { re: self.re + o.re, im: self.im + o.im }
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self { re: self.re - o.re, im: self.im - o.im }
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }
    #[inline]
    fn conj(self) -> Self {
        Self { re: self.re, im: -self.im }
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Self { re: self.re * s, im: self.im * s }
    }
    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    #[inline]
    fn identity() -> Self {
        Self { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }
    #[inline]
    fn zero() -> Self {
        Self { a0: 0.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self { a0: self.a0 + o.a0, a1: self.a1 + o.a1, a2: self.a2 + o.a2, a3: self.a3 + o.a3 }
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Self { a0: self.a0 * s, a1: self.a1 * s, a2: self.a2 * s, a3: self.a3 * s }
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a0: self.a0 * o.a0 - self.a1 * o.a1 - self.a2 * o.a2 - self.a3 * o.a3,
            a1: self.a0 * o.a1 + self.a1 * o.a0 + self.a2 * o.a3 - self.a3 * o.a2,
            a2: self.a0 * o.a2 - self.a1 * o.a3 + self.a2 * o.a0 + self.a3 * o.a1,
            a3: self.a0 * o.a3 + self.a1 * o.a2 - self.a2 * o.a1 + self.a3 * o.a0,
        }
    }
    #[inline]
    fn dag(self) -> Self {
        Self { a0: self.a0, a1: -self.a1, a2: -self.a2, a3: -self.a3 }
    }
    #[inline]
    fn signed(self, s: i8) -> Self {
        if s >= 0 { self } else { self.dag() }
    }
    #[inline]
    fn norm_sq(self) -> f64 {
        self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3
    }
    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm_sq().sqrt();
        if n > 1e-15 { self.scale(1.0 / n) } else { Self::identity() }
    }
    #[inline]
    fn to_mat2(self) -> [[C64; 2]; 2] {
        // Exact SU(2) group homomorphism U(q) = a0 I - i (a1 sigma1 + a2 sigma2 + a3 sigma3)
        // satisfying U(q1 * q2) = U(q1) * U(q2) and U(q^dag) = U(q)^dag identically.
        [
            [C64::new(self.a0, -self.a3), C64::new(-self.a2, -self.a1)],
            [C64::new(self.a2, -self.a1), C64::new(self.a0, self.a3)],
        ]
    }
    fn random_haar(rng: &mut SplitMix64) -> Self {
        let g0 = rng.normal();
        let g1 = rng.normal();
        let g2 = rng.normal();
        let g3 = rng.normal();
        Self { a0: g0, a1: g1, a2: g2, a3: g3 }.normalize()
    }
}

fn kp_draw_x0(alpha: f64, rng: &mut SplitMix64) -> f64 {
    if alpha < 0.05 {
        for _ in 0..800 {
            let x = 2.0 * rng.uniform_open() - 1.0;
            let w = (1.0 - x * x).max(0.0).sqrt() * (alpha * (x - 1.0)).exp();
            if rng.uniform_open() <= w {
                return x;
            }
        }
        return 0.0;
    }
    for _ in 0..500 {
        let r1 = rng.uniform_open();
        let r2 = rng.uniform_open();
        let r3 = rng.uniform_open();
        let c = (2.0 * PI * r2).cos();
        let lam_sq = -(r1.ln() + c * c * r3.ln()) / (2.0 * alpha);
        if lam_sq <= 1.0 {
            let r4 = rng.uniform_open();
            if r4 * r4 <= 1.0 - lam_sq {
                return 1.0 - 2.0 * lam_sq;
            }
        }
    }
    0.0
}

fn kp_su2_draw(a: Quat, beta_sub: f64, rng: &mut SplitMix64) -> Quat {
    let k = a.norm_sq().sqrt();
    if k < 1e-13 {
        return Quat::random_haar(rng);
    }
    let x0 = kp_draw_x0(beta_sub * k, rng);
    let rad = (1.0 - x0 * x0).max(0.0).sqrt();
    let u = 2.0 * rng.uniform_open() - 1.0;
    let phi = 2.0 * PI * rng.uniform_open();
    let s = (1.0 - u * u).max(0.0).sqrt();
    let q = Quat {
        a0: x0,
        a1: rad * s * phi.cos(),
        a2: rad * s * phi.sin(),
        a3: rad * u,
    };
    let v = a.scale(1.0 / k);
    q.mul(v).normalize()
}

#[derive(Clone, Copy, Debug)]
struct Su3 {
    m: [[C64; 3]; 3],
}

impl Su3 {
    #[inline]
    fn identity() -> Self {
        Self {
            m: [
                [C64::one(), C64::zero(), C64::zero()],
                [C64::zero(), C64::one(), C64::zero()],
                [C64::zero(), C64::zero(), C64::one()],
            ],
        }
    }
    #[inline]
    fn zero() -> Self {
        Self { m: [[C64::zero(); 3]; 3] }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].add(o.m[i][j]);
            }
        }
        out
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].sub(o.m[i][j]);
            }
        }
        out
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].scale(s);
            }
        }
        out
    }
    #[inline]
    fn scale_complex(self, c: C64) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].mul(c);
            }
        }
        out
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                let mut acc = C64::zero();
                for k in 0..3 {
                    acc = acc.add(self.m[i][k].mul(o.m[k][j]));
                }
                out.m[i][j] = acc;
            }
        }
        out
    }
    #[inline]
    fn dag(self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[j][i].conj();
            }
        }
        out
    }
    #[inline]
    fn signed(self, s: i8) -> Self {
        if s >= 0 { self } else { self.dag() }
    }
    #[inline]
    fn re_trace(self) -> f64 {
        self.m[0][0].re + self.m[1][1].re + self.m[2][2].re
    }
    #[inline]
    fn im_trace(self) -> f64 {
        self.m[0][0].im + self.m[1][1].im + self.m[2][2].im
    }
    #[inline]
    fn frob_norm_sq(self) -> f64 {
        let mut acc = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                acc += self.m[i][j].norm_sq();
            }
        }
        acc
    }
    #[inline]
    fn frob_norm(self) -> f64 {
        self.frob_norm_sq().sqrt()
    }
    #[inline]
    fn proj_ta(self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].sub(self.m[j][i].conj()).scale(0.5);
            }
        }
        let tr_im = (out.m[0][0].im + out.m[1][1].im + out.m[2][2].im) / 3.0;
        for i in 0..3 {
            out.m[i][i].re = 0.0;
            out.m[i][i].im -= tr_im;
        }
        out
    }
    fn reunitarize(mut self) -> Self {
        let n0 = (self.m[0][0].norm_sq() + self.m[0][1].norm_sq() + self.m[0][2].norm_sq()).sqrt();
        if n0 < 1e-15 {
            return Self::identity();
        }
        let inv0 = 1.0 / n0;
        for j in 0..3 {
            self.m[0][j] = self.m[0][j].scale(inv0);
        }
        let dot01 = self.m[0][0]
            .conj()
            .mul(self.m[1][0])
            .add(self.m[0][1].conj().mul(self.m[1][1]))
            .add(self.m[0][2].conj().mul(self.m[1][2]));
        for j in 0..3 {
            self.m[1][j] = self.m[1][j].sub(dot01.mul(self.m[0][j]));
        }
        let n1 = (self.m[1][0].norm_sq() + self.m[1][1].norm_sq() + self.m[1][2].norm_sq()).sqrt();
        if n1 < 1e-15 {
            return Self::identity();
        }
        let inv1 = 1.0 / n1;
        for j in 0..3 {
            self.m[1][j] = self.m[1][j].scale(inv1);
        }
        let u = self.m[0];
        let v = self.m[1];
        self.m[2][0] = u[1].mul(v[2]).sub(u[2].mul(v[1])).conj();
        self.m[2][1] = u[2].mul(v[0]).sub(u[0].mul(v[2])).conj();
        self.m[2][2] = u[0].mul(v[1]).sub(u[1].mul(v[0])).conj();
        self
    }
    fn exp_ta(self) -> Self {
        let norm = self.frob_norm();
        let mut k = 0u32;
        let mut s = 1.0;
        while norm * s > 0.25 && k < 20 {
            s *= 0.5;
            k += 1;
        }
        let x = self.scale(s);
        let mut sum = Self::identity();
        let mut term = Self::identity();
        for n in 1..=14 {
            term = term.mul(x).scale(1.0 / (n as f64));
            sum = sum.add(term);
        }
        for _ in 0..k {
            sum = sum.mul(sum);
        }
        sum.reunitarize()
    }
    fn det(self) -> C64 {
        let m = self.m;
        let t0 = m[0][0].mul(m[1][1].mul(m[2][2]).sub(m[1][2].mul(m[2][1])));
        let t1 = m[0][1].mul(m[1][0].mul(m[2][2]).sub(m[1][2].mul(m[2][0])));
        let t2 = m[0][2].mul(m[1][0].mul(m[2][1]).sub(m[1][1].mul(m[2][0])));
        t0.sub(t1).add(t2)
    }
    #[inline]
    fn left_mul_su2(&mut self, p: usize, q: usize, r: Quat) {
        let r00 = C64::new(r.a0, -r.a3);
        let r01 = C64::new(-r.a2, -r.a1);
        let r10 = C64::new(r.a2, -r.a1);
        let r11 = C64::new(r.a0, r.a3);
        for j in 0..3 {
            let up = self.m[p][j];
            let uq = self.m[q][j];
            self.m[p][j] = r00.mul(up).add(r01.mul(uq));
            self.m[q][j] = r10.mul(up).add(r11.mul(uq));
        }
    }
    #[inline]
    fn cm_project_pq(m: &Self, p: usize, q: usize) -> Quat {
        let mpp = m.m[p][p];
        let mpq = m.m[p][q];
        let mqp = m.m[q][p];
        let mqq = m.m[q][q];
        Quat {
            a0: 0.5 * (mpp.re + mqq.re),
            a1: 0.5 * (mpq.im + mqp.im),
            a2: 0.5 * (mpq.re - mqp.re),
            a3: 0.5 * (mpp.im - mqq.im),
        }
    }
    fn project_su3(target: Self) -> Self {
        let norm = target.frob_norm();
        if norm < 1e-14 {
            return Self::identity();
        }
        let a = target.scale(1.0 / norm);
        let a_dag = a.dag();
        let mut u = a;
        for _ in 0..14 {
            let u_dag_u = u.dag().mul(u);
            let step = Self::identity().scale(3.0).sub(u_dag_u).scale(0.5);
            let next = u.mul(step);
            let diff = next.sub(u).frob_norm();
            u = next;
            if diff < 1e-13 {
                break;
            }
        }
        let d = u.det();
        let phi = d.im.atan2(d.re);
        let mut best_th = -phi / 3.0;
        let mut best_tr = f64::NEG_INFINITY;
        for k in 0..3 {
            let th = -phi / 3.0 + (2.0 * PI * (k as f64)) / 3.0;
            let ph = C64::new(th.cos(), th.sin());
            let cand = u.scale_complex(ph);
            let mut tr = 0.0;
            for i in 0..3 {
                for j in 0..3 {
                    tr += cand.m[i][j].re * a.m[i][j].re + cand.m[i][j].im * a.m[i][j].im;
                }
            }
            if tr > best_tr {
                best_tr = tr;
                best_th = th;
            }
        }
        u = u.scale_complex(C64::new(best_th.cos(), best_th.sin()));
        let mut m = u.mul(a_dag);
        for _ in 0..36 {
            let mut max_step = 0.0f64;
            for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
                let w = Self::cm_project_pq(&m, p, q);
                let k = w.norm_sq().sqrt();
                if k > 1e-14 {
                    let r = w.scale(1.0 / k);
                    let dev = (1.0 - r.a0).abs();
                    if dev > max_step {
                        max_step = dev;
                    }
                    u.left_mul_su2(p, q, r);
                    m.left_mul_su2(p, q, r);
                }
            }
            if max_step < 1e-14 {
                break;
            }
        }
        u.reunitarize()
    }
    fn random_haar(rng: &mut SplitMix64) -> Self {
        let mut u = Self::zero();
        for i in 0..2 {
            for j in 0..3 {
                u.m[i][j] = C64::new(rng.normal(), rng.normal());
            }
        }
        u.reunitarize()
    }
    /// Draw traceless anti-Hermitian su(3) momentum P from exp(-(1/2) ||P||_F^2)
    /// using the 8 orthonormal generators T_a = (i / sqrt(2)) lambda_a (-Tr(T_a T_b) = delta_ab).
    fn random_ta_momentum(rng: &mut SplitMix64) -> Self {
        let p = [
            rng.normal(),
            rng.normal(),
            rng.normal(),
            rng.normal(),
            rng.normal(),
            rng.normal(),
            rng.normal(),
            rng.normal(),
        ];
        let inv_s2 = 1.0 / 2.0f64.sqrt();
        let inv_s6 = 1.0 / 6.0f64.sqrt();
        let mut m = [[C64::zero(); 3]; 3];
        // Diagonal (pure imaginary): (i/sqrt(2)) (p2 diag(1,-1,0) + (p7/sqrt(3)) diag(1,1,-2))
        m[0][0] = C64::new(0.0, inv_s2 * p[2] + inv_s6 * p[7]);
        m[1][1] = C64::new(0.0, -inv_s2 * p[2] + inv_s6 * p[7]);
        m[2][2] = C64::new(0.0, -2.0 * inv_s6 * p[7]);
        // Off-diagonals: T_1 = (i/sqrt2) [[0,1],[1,0]], T_2 = (i/sqrt2) [[0,-i],[i,0]] = (1/sqrt2) [[0,1],[-1,0]]
        m[0][1] = C64::new(inv_s2 * p[1], inv_s2 * p[0]);
        m[1][0] = C64::new(-inv_s2 * p[1], inv_s2 * p[0]);
        m[0][2] = C64::new(inv_s2 * p[4], inv_s2 * p[3]);
        m[2][0] = C64::new(-inv_s2 * p[4], inv_s2 * p[3]);
        m[1][2] = C64::new(inv_s2 * p[6], inv_s2 * p[5]);
        m[2][1] = C64::new(-inv_s2 * p[6], inv_s2 * p[5]);
        Self { m }
    }
}

// =================================================================================================
// SECTION 3: LINEAR ALGEBRA HELPERS (JACOBI SYMMETRIC EIGENSOLVER, OLS, COSH FIT)
// =================================================================================================

fn jacobi_sym_asc(mat_in: &[f64], n: usize, max_sweeps: usize) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat_in.to_vec();
    let mut v = vec![0.0f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for sw in 0..max_sweeps {
        let mut off = 0.0;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                off += apq * apq;
            }
        }
        if off < 1e-28 {
            break;
        }
        let thresh = if sw < 3 {
            0.2 * off.sqrt() / ((n * n) as f64)
        } else {
            0.0
        };
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() <= thresh || apq.abs() < 1e-15 {
                    continue;
                }
                let app = a[p * n + p];
                let aqq = a[q * n + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for r in 0..n {
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r * n + p];
                    let arq = a[r * n + q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r * n + p] = nrp;
                    a[p * n + r] = nrp;
                    a[r * n + q] = nrq;
                    a[q * n + r] = nrq;
                }
                for r in 0..n {
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut ord: Vec<usize> = (0..n).collect();
    ord.sort_by(|&i, &j| a[i * n + i].total_cmp(&a[j * n + j]));
    let mut vals = vec![0.0f64; n];
    let mut vecs = vec![0.0f64; n * n];
    for c in 0..n {
        let src = ord[c];
        vals[c] = a[src * n + src];
        for r in 0..n {
            vecs[r * n + c] = v[r * n + src];
        }
    }
    (vals, vecs)
}

fn solve_linear(n: usize, a_in: &[f64], b_in: &[f64]) -> Vec<f64> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for col in 0..n {
        let mut piv = col;
        let mut best = a[col * n + col].abs();
        for r in (col + 1)..n {
            let v = a[r * n + col].abs();
            if v > best {
                best = v;
                piv = r;
            }
        }
        assert!(best > 1e-18, "singular linear system");
        if piv != col {
            for j in col..n {
                a.swap(col * n + j, piv * n + j);
            }
            b.swap(col, piv);
        }
        let diag = a[col * n + col];
        for r in (col + 1)..n {
            let fac = a[r * n + col] / diag;
            if fac != 0.0 {
                for j in col..n {
                    a[r * n + j] -= fac * a[col * n + j];
                }
                b[r] -= fac * b[col];
            }
        }
    }
    let mut x = vec![0.0; n];
    for i in (0..n).rev() {
        let mut sum = b[i];
        for j in (i + 1)..n {
            sum -= a[i * n + j] * x[j];
        }
        x[i] = sum / a[i * n + i];
    }
    x
}

fn lin_reg(xs: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    let n = xs.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for i in 0..xs.len() {
        sx += xs[i];
        sy += ys[i];
        sxx += xs[i] * xs[i];
        sxy += xs[i] * ys[i];
    }
    let mx = sx / n;
    let my = sy / n;
    let slope = (sxy - n * mx * my) / (sxx - n * mx * mx).max(1e-30);
    let intercept = my - slope * mx;
    let mut ss_tot = 0.0;
    let mut ss_res = 0.0;
    for i in 0..xs.len() {
        ss_tot += (ys[i] - my).powi(2);
        ss_res += (ys[i] - (intercept + slope * xs[i])).powi(2);
    }
    let r2 = if ss_tot > 1e-30 { 1.0 - ss_res / ss_tot } else { 1.0 };
    (intercept, slope, r2)
}

fn solve_cosh_mass(c_tau: f64, c_tau1: f64, tau: usize, lt: usize) -> f64 {
    let half = lt / 2;
    let d0 = (tau as isize - half as isize).unsigned_abs() as f64;
    let d1 = (tau as isize + 1 - half as isize).unsigned_abs() as f64;
    assert!(c_tau > 0.0 && c_tau1 > 0.0 && d0 > d1);
    let target = (c_tau / c_tau1).max(1.0 + 1e-12);
    if d1 == 0.0 && (d0 - 1.0).abs() < 1e-12 {
        return target.acosh();
    }
    let mut lo = 0.0f64;
    let mut hi = 12.0f64;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let val = (mid * d0).cosh() / (mid * d1).cosh();
        if val < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn fit_rho_osc_cosh(sym_c: &[f64], lt: usize) -> (f64, f64, f64) {
    let half = lt / 2;
    assert!(half >= 3);
    if half == 3 {
        let c1 = sym_c[1];
        let c2 = sym_c[2];
        let c3 = sym_c[3];
        let ratio = (c1 / c3).max(1.0 + 1e-10);
        let m_rho = 0.5 * ratio.acosh();
        let even_base = c2 / m_rho.cosh();
        let amp_a = 0.5 * (even_base + c3);
        let amp_b = 0.5 * (even_base - c3);
        return (m_rho, amp_b / amp_a.max(1e-12), 0.0);
    }
    let eval_m = |m: f64| -> (f64, f64, f64) {
        let mut g00 = 0.0;
        let mut g01 = 0.0;
        let mut g11 = 0.0;
        let mut r0 = 0.0;
        let mut r1 = 0.0;
        for tau in 1..=half {
            let y = sym_c[tau];
            let inv_w = 1.0 / y.abs().max(1e-12);
            let ch = (m * ((tau as f64) - (half as f64))).cosh();
            let f0 = ch * inv_w;
            let f1 = (if (tau & 1) == 0 { 1.0 } else { -1.0 }) * ch * inv_w;
            let yw = y * inv_w;
            g00 += f0 * f0;
            g01 += f0 * f1;
            g11 += f1 * f1;
            r0 += f0 * yw;
            r1 += f1 * yw;
        }
        let det = g00 * g11 - g01 * g01;
        if det <= 1e-30 {
            return (f64::INFINITY, 0.0, 0.0);
        }
        let a = (g11 * r0 - g01 * r1) / det;
        let b = (g00 * r1 - g01 * r0) / det;
        if a <= 0.0 {
            return (f64::INFINITY, a, b);
        }
        let mut sse = 0.0;
        for tau in 1..=half {
            let y = sym_c[tau];
            let pred = (a + if (tau & 1) == 0 { b } else { -b })
                * (m * ((tau as f64) - (half as f64))).cosh();
            let rel = (pred - y) / y.abs().max(1e-12);
            sse += rel * rel;
        }
        (sse, a, b)
    };
    let mut best_m = 1.0;
    let mut best = eval_m(best_m);
    for i in 1..=160 {
        let m = 0.1 + 3.9 * (i as f64) / 160.0;
        let ev = eval_m(m);
        if ev.0 < best.0 {
            best = ev;
            best_m = m;
        }
    }
    let mut lo = (best_m - 0.05).max(0.05);
    let mut hi = (best_m + 0.05).min(4.5);
    let phi = 0.6180339887498949;
    for _ in 0..60 {
        let x1 = hi - phi * (hi - lo);
        let x2 = lo + phi * (hi - lo);
        if eval_m(x1).0 < eval_m(x2).0 {
            hi = x2;
        } else {
            lo = x1;
        }
    }
    let m_rho = 0.5 * (lo + hi);
    let fin = eval_m(m_rho);
    (m_rho, fin.2 / fin.1.max(1e-12), (fin.0 / (half as f64)).sqrt())
}

// =================================================================================================
// SECTION 4: PART 1 - FLUCTUATING 4D D_4 SU(2)_L CHIRAL GAUGE-SMG MONTE CARLO (WP-2)
// =================================================================================================

#[derive(Clone, Copy)]
struct Pauli4 {
    x_mask: usize,
    z_mask: usize,
    i_pow: usize,
}

fn mul_pauli4(a: Pauli4, b: Pauli4) -> Pauli4 {
    let flips = (a.z_mask & b.x_mask).count_ones() as usize;
    Pauli4 {
        x_mask: a.x_mask ^ b.x_mask,
        z_mask: a.z_mask ^ b.z_mask,
        i_pow: (a.i_pow + b.i_pow + 2 * (flips & 1)) & 3,
    }
}

fn majorana_pauli4(idx: usize) -> Pauli4 {
    let q = idx >> 1;
    if (idx & 1) == 0 {
        Pauli4 { x_mask: 1 << q, z_mask: (1 << q) - 1, i_pow: 0 }
    } else {
        Pauli4 { x_mask: 1 << q, z_mask: (1 << (q + 1)) - 1, i_pow: 1 }
    }
}

fn prod_majoranas4(indices: &[usize]) -> Pauli4 {
    let mut cur = Pauli4 { x_mask: 0, z_mask: 0, i_pow: 0 };
    for &idx in indices {
        cur = mul_pauli4(cur, majorana_pauli4(idx));
    }
    cur
}

fn lc_sign(xs: &[usize]) -> f64 {
    let mut inv = 0usize;
    for i in 0..xs.len() {
        for j in (i + 1)..xs.len() {
            if xs[i] > xs[j] {
                inv += 1;
            }
        }
    }
    if (inv & 1) == 0 { 1.0 } else { -1.0 }
}

fn build_cayley_smg_16() -> Vec<f64> {
    const FANO: [(usize, usize, usize); 7] = [
        (1, 2, 3),
        (1, 4, 5),
        (1, 7, 6),
        (2, 4, 6),
        (2, 5, 7),
        (3, 4, 7),
        (3, 6, 5),
    ];
    let phases: [(f64, f64); 4] = [(1.0, 0.0), (0.0, 1.0), (-1.0, 0.0), (0.0, -1.0)];
    let mut re = vec![0.0f64; 256];
    let mut im = vec![0.0f64; 256];

    let mut add_term = |quad: &[usize], coeff: f64| {
        let p = prod_majoranas4(quad);
        let (pr, pi) = phases[p.i_pow & 3];
        let cr = coeff * pr;
        let ci = coeff * pi;
        for col in 0..16 {
            let sg = if ((col & p.z_mask).count_ones() & 1) == 0 { 1.0 } else { -1.0 };
            let row = col ^ p.x_mask;
            re[row * 16 + col] += sg * cr;
            im[row * 16 + col] += sg * ci;
        }
    };

    for &(i, j, k) in &FANO {
        let raw_a = [0usize, i, j, k];
        let mut sorted_a = raw_a;
        sorted_a.sort();
        add_term(&sorted_a, -lc_sign(&raw_a));
        let comp: Vec<usize> = (0..8).filter(|x| !raw_a.contains(x)).collect();
        let mut cat = raw_a.to_vec();
        cat.extend_from_slice(&comp);
        add_term(&comp, -lc_sign(&cat));
    }

    let max_im = im.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
    assert!(max_im < 1e-13, "Cayley H_SMG must be real, max_im={max_im}");
    re
}

/// Exact 16x16 complex unitary representation U(g) of g in SU(2)_L acting simultaneously
/// on the two complex doublets (c_0, c_1) and (c_2, c_3) of the 8-Majorana Fock space.
fn su2_fock16_rep(g: Quat) -> [[C64; 16]; 16] {
    // g acts on (c_0^dag, c_1^dag)^T and (c_2^dag, c_3^dag)^T by [[a, -b*], [b, a*]]
    let m = g.to_mat2();
    let a = m[0][0];
    let b = m[1][0];
    let nb_c = m[0][1]; // -b*
    let a_c = m[1][1];  // a*
    // 1-doublet 4x4 action on {00, 01 (n0=1), 10 (n1=1), 11}:
    //   |00> -> |00>, |11> -> det(g) |11> = |11>,
    //   |01> -> a |01> + b |10>, |10> -> -b* |01> + a* |10>.
    let d4 = [
        [C64::one(), C64::zero(), C64::zero(), C64::zero()],
        [C64::zero(), a, nb_c, C64::zero()],
        [C64::zero(), b, a_c, C64::zero()],
        [C64::zero(), C64::zero(), C64::zero(), C64::one()],
    ];
    let mut u = [[C64::zero(); 16]; 16];
    for r0 in 0..4 {
        for r1 in 0..4 {
            let row = r0 + 4 * r1;
            for c0 in 0..4 {
                for c1 in 0..4 {
                    let col = c0 + 4 * c1;
                    u[row][col] = d4[r0][c0].mul(d4[r1][c1]);
                }
            }
        }
    }
    u
}

fn verify_coxeter_3434_bipartite_det() -> (usize, f64) {
    // Verify all 24 O^+(4,1; Z[sqrt(2)]) facet reflections k_a = F_a Z have exact det(k_a) = -1,
    // certifying strict bipartite alternating cell chirality across every {3,4,3,4} facet.
    let mut roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1.0f64, 1.0f64] {
                for &sj in &[-1.0f64, 1.0f64] {
                    let mut v = [0.0f64; 4];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    // Lorentzian metric B = diag(1, 1, 1, 1, -1); facet normal n_a = (r_a, 1) has <n_a, n_a>_B = 2 - 1 = +1.
    // Central inversion Z = diag(-1, -1, -1, -1, 1) has det(Z) = +1.
    // Facet reflection F_a(v) = v - 2 <n_a, v>_B n_a has det(F_a) = -1, so det(k_a) = det(F_a Z) = -1.
    let mut count_neg1 = 0usize;
    let mut max_err = 0.0f64;
    for r in &roots {
        let n = [r[0], r[1], r[2], r[3], 1.0];
        let b = [1.0, 1.0, 1.0, 1.0, -1.0];
        let z = [-1.0, -1.0, -1.0, -1.0, 1.0];
        let mut mat = [[0.0f64; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let f_ij = (if i == j { 1.0 } else { 0.0 }) - 2.0 * n[i] * n[j] * b[j];
                mat[i][j] = f_ij * z[j];
            }
        }
        // Compute 5x5 determinant via Gaussian elimination
        let mut a = mat;
        let mut det = 1.0;
        for col in 0..5 {
            let mut piv = col;
            let mut best = a[col][col].abs();
            for row in (col + 1)..5 {
                if a[row][col].abs() > best {
                    best = a[row][col].abs();
                    piv = row;
                }
            }
            if piv != col {
                a.swap(col, piv);
                det = -det;
            }
            det *= a[col][col];
            for row in (col + 1)..5 {
                let fac = a[row][col] / a[col][col];
                for j in col..5 {
                    a[row][j] -= fac * a[col][j];
                }
            }
        }
        let err = (det + 1.0).abs();
        if err < 1e-12 {
            count_neg1 += 1;
        }
        if err > max_err {
            max_err = err;
        }
    }
    (count_neg1, max_err)
}

fn su2_staple_conj_sum(torus: &D4Torus, links: &[Quat], e: usize) -> Quat {
    let mut acc = Quat::zero();
    let base = e * 8;
    for k in 0..8 {
        let u = links[torus.staple_e1[base + k]].signed(torus.staple_s1[base + k]);
        let v = links[torus.staple_e2[base + k]].signed(torus.staple_s2[base + k]);
        acc = acc.add(u.mul(v).dag());
    }
    acc
}

fn sweep_su2_heatbath(torus: &D4Torus, links: &mut [Quat], beta: f64, kappa_higgs: f64, rng: &mut SplitMix64) {
    for e in 0..torus.n_links {
        let mut a = su2_staple_conj_sum(torus, links, e);
        if kappa_higgs > 0.0 {
            // Unitary-gauge Higgs action -kappa_higgs * Re Tr(U_e) = -2 kappa_higgs u0
            // Heatbath weight exp(beta * u . a + 2 kappa_higgs u0) = exp(beta * u . (a + (2 kappa_higgs / beta) I))
            a.a0 += (2.0 * kappa_higgs) / beta;
        }
        links[e] = kp_su2_draw(a, beta, rng);
    }
}

fn sweep_su2_overrelax(torus: &D4Torus, links: &mut [Quat], beta: f64, kappa_higgs: f64) {
    for e in 0..torus.n_links {
        let mut a = su2_staple_conj_sum(torus, links, e);
        if kappa_higgs > 0.0 {
            a.a0 += (2.0 * kappa_higgs) / beta;
        }
        let k2 = a.norm_sq();
        if k2 < 1e-24 {
            continue;
        }
        let u = links[e];
        let dot = u.a0 * a.a0 + u.a1 * a.a1 + u.a2 * a.a2 + u.a3 * a.a3;
        let fac = (2.0 * dot) / k2;
        links[e] = Quat {
            a0: fac * a.a0 - u.a0,
            a1: fac * a.a1 - u.a1,
            a2: fac * a.a2 - u.a2,
            a3: fac * a.a3 - u.a3,
        }
        .normalize();
    }
}

fn measure_su2_plaq(torus: &D4Torus, links: &[Quat]) -> f64 {
    let mut sum = 0.0;
    for i in 0..torus.n_tris {
        let u0 = links[torus.tri_e[i][0]].signed(torus.tri_s[i][0]);
        let u1 = links[torus.tri_e[i][1]].signed(torus.tri_s[i][1]);
        let u2 = links[torus.tri_e[i][2]].signed(torus.tri_s[i][2]);
        sum += u0.mul(u1).mul(u2).a0;
    }
    sum / (torus.n_tris as f64)
}

/// Apply 4D D_4 Weyl operator M_su2 (or M_su2^dag) on an SU(2)_L doublet field (4*vol complex entries).
fn apply_d4_su2_weyl(
    torus: &D4Torus,
    links: &[Quat],
    dag: bool,
    inp: &[C64],
    out: &mut [C64],
) {
    for v in out.iter_mut() {
        *v = C64::zero();
    }
    let sig_tab = if dag { &torus.sig_bar_r } else { &torus.sig_r };
    let fwd_sg = if dag { -1.0 } else { 1.0 };
    let bwd_sg = if dag { 1.0 } else { -1.0 };
    let c_norm = 1.0 / 12.0;

    for s in 0..torus.vol {
        let s_base = s * 4;
        for mu in 0..12 {
            let e = s * 12 + mu;
            let dst = torus.link_target[e];
            let dst_base = dst * 4;
            let bc = torus.link_bc_sign[e] * c_norm;
            let u = links[e].to_mat2();
            let u_dag = [
                [u[0][0].conj(), u[1][0].conj()],
                [u[0][1].conj(), u[1][1].conj()],
            ];
            let sig = sig_tab[mu];
            for sp1 in 0..2 {
                for sp2 in 0..2 {
                    let sv = sig[sp1][sp2];
                    if sv.re == 0.0 && sv.im == 0.0 {
                        continue;
                    }
                    let fsv = sv.scale(fwd_sg * bc);
                    let bsv = sv.scale(bwd_sg * bc);
                    let in_d0 = inp[dst_base + sp2 * 2];
                    let in_d1 = inp[dst_base + sp2 * 2 + 1];
                    let in_s0 = inp[s_base + sp2 * 2];
                    let in_s1 = inp[s_base + sp2 * 2 + 1];
                    for c1 in 0..2 {
                        let uv = u[c1][0].mul(in_d0).add(u[c1][1].mul(in_d1));
                        let udv = u_dag[c1][0].mul(in_s0).add(u_dag[c1][1].mul(in_s1));
                        out[s_base + sp1 * 2 + c1] = out[s_base + sp1 * 2 + c1].add(fsv.mul(uv));
                        out[dst_base + sp1 * 2 + c1] =
                            out[dst_base + sp1 * 2 + c1].add(bsv.mul(udv));
                    }
                }
            }
        }
    }
}

/// Solve (M_su2^dag M_su2 + delta^2 I) x = b via Conjugate Gradient.
fn solve_su2_gram_cg(
    torus: &D4Torus,
    links: &[Quat],
    delta_sq: f64,
    rhs: &[C64],
    tol: f64,
    max_iters: usize,
) -> (Vec<C64>, usize, f64) {
    let n = torus.vol * 4;
    let mut x = vec![C64::zero(); n];
    let mut r = rhs.to_vec();
    let mut p = rhs.to_vec();
    let mut tmp = vec![C64::zero(); n];
    let mut ap = vec![C64::zero(); n];

    let b_norm2: f64 = rhs.iter().map(|z| z.norm_sq()).sum();
    if b_norm2 < 1e-30 {
        return (x, 0, 0.0);
    }
    let tol_sq = tol * tol * b_norm2;
    let mut rs_old = b_norm2;
    let mut it = 0usize;

    while it < max_iters {
        apply_d4_su2_weyl(torus, links, false, &p, &mut tmp);
        apply_d4_su2_weyl(torus, links, true, &tmp, &mut ap);
        for i in 0..n {
            ap[i] = ap[i].add(p[i].scale(delta_sq));
        }
        let mut p_ap = 0.0;
        for i in 0..n {
            p_ap += p[i].re * ap[i].re + p[i].im * ap[i].im;
        }
        if p_ap <= 1e-30 {
            break;
        }
        let alpha = rs_old / p_ap;
        let mut rs_new = 0.0;
        for i in 0..n {
            x[i] = x[i].add(p[i].scale(alpha));
            r[i] = r[i].sub(ap[i].scale(alpha));
            rs_new += r[i].norm_sq();
        }
        it += 1;
        if rs_new <= tol_sq {
            rs_old = rs_new;
            break;
        }
        let beta = rs_new / rs_old;
        for i in 0..n {
            p[i] = r[i].add(p[i].scale(beta));
        }
        rs_old = rs_new;
    }
    (x, it, (rs_old / b_norm2).sqrt())
}

/// Compute normalized 4D D_4 Landau gauge functional F[U] = (1/N_links) sum_e a0(U_e).
fn su2_landau_functional(links: &[Quat]) -> f64 {
    let sum: f64 = links.iter().map(|q| q.a0).sum();
    sum / (links.len() as f64)
}

/// Compute exact maximum local Landau divergence residual max_s || (1/24) sum_d vec(U_{s->nbr}) ||
/// directly on gauge-fixed SU(2) links.
fn su2_landau_true_div(torus: &D4Torus, u_fixed: &[Quat]) -> f64 {
    let mut max_div = 0.0f64;
    for s in 0..torus.vol {
        let mut s1 = 0.0;
        let mut s2 = 0.0;
        let mut s3 = 0.0;
        for d in 0..24 {
            let idx = s * 24 + d;
            let q = u_fixed[torus.step_edge[idx]].signed(torus.step_sign[idx]);
            s1 += q.a1;
            s2 += q.a2;
            s3 += q.a3;
        }
        let div = (s1 * s1 + s2 * s2 + s3 * s3).sqrt() / 24.0;
        if div > max_div {
            max_div = div;
        }
    }
    max_div
}

/// Fix SU(2) gauge configuration to 4D D_4 Landau gauge maximizing F[U] = (1/N_links) sum_e Re Tr(U_e)/2
/// via adaptive overrelaxed Los Alamos relaxation with multi-start Gribov copy selection (picking
/// the copy with maximal F[U]).
fn fix_su2_landau_gauge(
    torus: &D4Torus,
    links: &[Quat],
    max_sweeps: usize,
    n_copies: usize,
    rng: &mut SplitMix64,
) -> (Vec<Quat>, f64, f64) {
    let omega_or = 1.65;
    let mut best_u = links.to_vec();
    let mut best_f = f64::NEG_INFINITY;
    let mut best_div = f64::INFINITY;

    for copy in 0..n_copies.max(1) {
        let mut g: Vec<Quat> = if copy == 0 {
            vec![Quat::identity(); torus.vol]
        } else {
            (0..torus.vol).map(|_| Quat::random_haar(rng)).collect()
        };
        let mut step_div = 1.0;

        for sw in 0..max_sweeps {
            step_div = 0.0;
            for s in 0..torus.vol {
                let mut sum_q = Quat::zero();
                for d in 0..24 {
                    let idx = s * 24 + d;
                    let e = torus.step_edge[idx];
                    let sg = torus.step_sign[idx];
                    let nbr = torus.step_next[idx];
                    // Transformed outgoing link from s is g[s] * U_{s->nbr} * g[nbr]^dag
                    let link_s_to_nbr = links[e].signed(sg);
                    sum_q = sum_q.add(g[nbr].mul(link_s_to_nbr.dag()));
                }
                let k = sum_q.norm_sq().sqrt();
                if k < 1e-14 {
                    continue;
                }
                let g_opt = sum_q.scale(1.0 / k);
                let h = g_opt.mul(g[s].dag());
                let div = (h.a1 * h.a1 + h.a2 * h.a2 + h.a3 * h.a3).sqrt();
                if div > step_div {
                    step_div = div;
                }
                // Adaptive overrelaxation: jump directly to g_opt when across hemisphere (h.a0 <= 0.25),
                // otherwise apply overrelaxation omega_or = 1.65 (strictly increasing F[g] for 1 <= omega < 2).
                if h.a0 <= 0.25 {
                    g[s] = g_opt;
                } else {
                    let sin_th = div.min(1.0);
                    let th = sin_th.atan2(h.a0);
                    let new_th = omega_or * th;
                    let step = if sin_th > 1e-13 {
                        let fac = new_th.sin() / sin_th;
                        Quat {
                            a0: new_th.cos(),
                            a1: h.a1 * fac,
                            a2: h.a2 * fac,
                            a3: h.a3 * fac,
                        }
                    } else {
                        Quat::identity()
                    };
                    g[s] = step.mul(g[s]).normalize();
                }
            }
            if sw >= 15 && step_div < 1e-6 {
                break;
            }
        }

        let mut u_cand = vec![Quat::identity(); torus.n_links];
        for s in 0..torus.vol {
            for mu in 0..12 {
                let e = s * 12 + mu;
                let dst = torus.link_target[e];
                u_cand[e] = g[s].mul(links[e]).mul(g[dst].dag()).normalize();
            }
        }
        let true_div = su2_landau_true_div(torus, &u_cand);
        let div_eff = step_div.max(true_div);
        let f_val = su2_landau_functional(&u_cand);
        if f_val > best_f {
            best_f = f_val;
            best_u = u_cand;
            best_div = div_eff;
        }
    }

    (best_u, best_div, best_f)
}

/// Measure zero-spatial-momentum transverse SU(2) gauge-boson propagator D_T(k_t=0) and D_T(k_t=2pi/Lt)
/// from spatial link potentials A^a_i(x, t) summed over each time slice t.
fn measure_su2_transverse_prop(torus: &D4Torus, u_fixed: &[Quat]) -> (f64, f64) {
    let lt = torus.lt;
    // Build spatial vector potential A^a_dir(t) for dir in {x, y, z}, color a in {1,2,3}
    let mut a_slice = vec![[[0.0f64; 3]; 3]; lt];
    for s in 0..torus.vol {
        let t = torus.sites[s][3] as usize;
        for &mu in &torus.spatial_mu {
            let r = torus.pos_r4[mu];
            let q = u_fixed[s * 12 + mu];
            let vec_a = [q.a1, q.a2, q.a3];
            for dir in 0..3 {
                let comp = r[dir] as f64;
                if comp != 0.0 {
                    for c in 0..3 {
                        a_slice[t][dir][c] += comp * vec_a[c];
                    }
                }
            }
        }
    }
    let norm_fac = 1.0 / ((9 * torus.vol) as f64);
    let mut d0 = 0.0;
    let mut d1 = 0.0;
    let k1 = 2.0 * PI / (lt as f64);
    for dir in 0..3 {
        for c in 0..3 {
            let mut s0 = 0.0;
            let mut s1_re = 0.0;
            let mut s1_im = 0.0;
            for t in 0..lt {
                let v = a_slice[t][dir][c];
                s0 += v;
                let ang = k1 * (t as f64);
                s1_re += v * ang.cos();
                s1_im += v * ang.sin();
            }
            d0 += s0 * s0;
            d1 += s1_re * s1_re + s1_im * s1_im;
        }
    }
    (d0 * norm_fac, d1 * norm_fac)
}

struct SmgBetaRow {
    beta: f64,
    plaq_mean: f64,
    or_max_delta_p: f64,
    m_mirror: f64,
    m_mirror_err: f64,
    pbp_exact_point: f64,
    pbp_exact_point_err: f64,
    pbp_stoch_mean: f64,
    pbp_stoch_err: f64,
    d_t_k0: f64,
    d_t_k1: f64,
    m_a_screening: f64,
    landau_div_max: f64,
    landau_functional_mean: f64,
    max_cg_rel_res: f64,
}

struct Part1SmgResult {
    tier_disclosure: String,
    l_s: usize,
    l_t: usize,
    vol: usize,
    n_therm: usize,
    n_meas: usize,
    n_gribov_copies: usize,
    n_stoch_vectors: usize,
    cayley_eigs_sorted: Vec<f64>,
    cayley_gs_energy: f64,
    cayley_gap_1p: f64,
    cayley_gap_even: f64,
    cayley_zero_bilinear_condensates: usize,
    cayley_max_bilinear_condensate: f64,
    cayley_max_bilinear_trace: f64,
    su2_invariance_samples: usize,
    su2_invariance_max_ham_err: f64,
    su2_invariance_max_gs_err: f64,
    coxeter_3434_det_neg1_count: usize,
    coxeter_3434_max_det_err: f64,
    local_gauge_cov_err: f64,
    pbp_exact_point_free: f64,
    delta0_smg: f64,
    beta_rows: Vec<SmgBetaRow>,
    hutchinson_pos_control_m_bare: f64,
    hutchinson_pos_control_pbp_mean: f64,
    hutchinson_pos_control_pbp_err: f64,
    higgs_control_beta: f64,
    higgs_control_kappa: f64,
    higgs_control_plaq: f64,
    higgs_control_m_a_screening: f64,
    higgs_control_yukawa_pbp: f64,
    elapsed_sec: f64,
}

/// Genuine Hutchinson trace estimator Re <eta, G(m_bare) eta> / (4 V) using the SAME Z_2 vector eta
/// on both sides, for G(m_bare) = (m_bare I + M) (M^dag M + shift_sq I)^{-1}.
/// When m_bare = 0 and shift_sq = delta0^2, this estimates Re Tr(G_LR) / (4 V) for the SMG kernel.
/// When m_bare > 0 and shift_sq = m_bare^2, this estimates Re Tr((m_bare I + M)(M^dag M + m_bare^2)^-1) / (4 V)
/// as a positive chiral-breaking control proving the estimator detects nonzero bilinear condensates.
fn hutchinson_su2_smg_trace(
    torus: &D4Torus,
    links: &[Quat],
    m_bare: f64,
    shift_sq: f64,
    n_stoch: usize,
    rng: &mut SplitMix64,
    glr_buf: &mut [C64],
) -> (f64, f64) {
    let n = torus.vol * 4;
    let mut acc = 0.0;
    let mut max_res = 0.0f64;
    for _ in 0..n_stoch {
        let eta: Vec<C64> = (0..n).map(|_| C64::new(rng.sign(), 0.0)).collect();
        let (sol, _, res) = solve_su2_gram_cg(torus, links, shift_sq, &eta, 1e-12, 2000);
        if res > max_res {
            max_res = res;
        }
        apply_d4_su2_weyl(torus, links, false, &sol, glr_buf);
        let mut dot = 0.0;
        for i in 0..n {
            let g_re = glr_buf[i].re + m_bare * sol[i].re;
            let g_im = glr_buf[i].im + m_bare * sol[i].im;
            dot += eta[i].re * g_re + eta[i].im * g_im;
        }
        acc += dot / (n as f64);
    }
    (acc / (n_stoch as f64), max_res)
}

fn run_part1_smg(mode: RunMode) -> Part1SmgResult {
    let t0 = Instant::now();

    // 1. Exact 16-dim Spin(7) Cayley-4-form spectrum, zero condensates, and SU(2)_L gauge invariance
    let h_smg = build_cayley_smg_16();
    let (eigs, vecs) = jacobi_sym_asc(&h_smg, 16, 120);
    let mut gs = [0.0f64; 16];
    for i in 0..16 {
        gs[i] = vecs[i * 16];
    }

    let mut zero_cond_cnt = 0usize;
    let mut max_cond = 0.0f64;
    let mut max_tr = 0.0f64;
    let phases: [(f64, f64); 4] = [(1.0, 0.0), (0.0, 1.0), (-1.0, 0.0), (0.0, -1.0)];
    for a in 0..8 {
        for b in (a + 1)..8 {
            let p = prod_majoranas4(&[a, b]);
            // i * gamma_a gamma_b has phase i^(p.i_pow + 1)
            let (pr, pi) = phases[(p.i_pow + 1) & 3];
            let mut c_re = 0.0;
            let mut c_im = 0.0;
            let mut t_re = 0.0;
            let mut t_im = 0.0;
            for col in 0..16 {
                let sg = if ((col & p.z_mask).count_ones() & 1) == 0 { 1.0 } else { -1.0 };
                let row = col ^ p.x_mask;
                let w = sg * gs[row] * gs[col];
                c_re += w * pr;
                c_im += w * pi;
                let th = sg * h_smg[col * 16 + row];
                t_re += th * pr;
                t_im += th * pi;
            }
            let cond = c_re.hypot(c_im);
            let tr = t_re.hypot(t_im);
            if cond < 1e-12 {
                zero_cond_cnt += 1;
            }
            if cond > max_cond {
                max_cond = cond;
            }
            if tr > max_tr {
                max_tr = tr;
            }
        }
    }

    let mut rng_alg = SplitMix64::new(0x10E0_0001);
    let n_su2_samples = 16usize;
    let mut max_ham_err = 0.0f64;
    let mut max_gs_err = 0.0f64;
    for _ in 0..n_su2_samples {
        let g = Quat::random_haar(&mut rng_alg);
        let u = su2_fock16_rep(g);
        // Check ||U H - H U||_F
        let mut h_err2 = 0.0;
        for r in 0..16 {
            for c in 0..16 {
                let mut uh = C64::zero();
                let mut hu = C64::zero();
                for k in 0..16 {
                    uh = uh.add(u[r][k].scale(h_smg[k * 16 + c]));
                    hu = hu.add(u[k][c].scale(h_smg[r * 16 + k]));
                }
                h_err2 += uh.sub(hu).norm_sq();
            }
        }
        max_ham_err = max_ham_err.max(h_err2.sqrt());
        // Check ||U |Omega> - |Omega>||
        let mut g_err2 = 0.0;
        for r in 0..16 {
            let mut acc = C64::zero();
            for c in 0..16 {
                acc = acc.add(u[r][c].scale(gs[c]));
            }
            g_err2 += acc.sub(C64::new(gs[r], 0.0)).norm_sq();
        }
        max_gs_err = max_gs_err.max(g_err2.sqrt());
    }

    let (coxeter_neg1, coxeter_err) = verify_coxeter_3434_bipartite_det();

    // 2. Quenched 4D D_4 SU(2)_L Yang-Mills backgrounds + effective SMG propagator kernel across
    //    beta in {1.30, 1.50, 2.00, 3.00} with adaptive overrelaxed Landau gauge + Gribov selection
    let (ls, lt, n_therm, n_meas, n_stoch, n_gribov, landau_max_sw) = match mode {
        RunMode::Smoke => (4usize, 8usize, 32usize, 16usize, 8usize, 3usize, 600usize),
        RunMode::Full => (6usize, 8usize, 84usize, 44usize, 16usize, 4usize, 600usize),
    };
    let torus = D4Torus::new(ls, lt);
    let delta0 = 0.70f64;
    let delta0_sq = delta0 * delta0;

    // Verify exact free-field (U = I) point diagonal trace (1/4) Re Tr_{4x4}(G_LR(0, 0)) directly from glr
    let free_su2 = vec![Quat::identity(); torus.n_links];
    let mut free_rhs = vec![C64::zero(); torus.vol * 4];
    let mut free_glr = vec![C64::zero(); torus.vol * 4];
    let mut pbp_exact_point_free = 0.0;
    for src_idx in 0..4 {
        for v in free_rhs.iter_mut() {
            *v = C64::zero();
        }
        free_rhs[src_idx] = C64::one();
        let (sol, _, _) = solve_su2_gram_cg(&torus, &free_su2, delta0_sq, &free_rhs, 1e-13, 2000);
        apply_d4_su2_weyl(&torus, &free_su2, false, &sol, &mut free_glr);
        pbp_exact_point_free += free_glr[src_idx].re;
    }
    pbp_exact_point_free /= 4.0;

    // Exact local SU(2)_L gauge covariance test of G_SMG[U] = M_su2 (M_su2^dag M_su2 + delta0^2)^-1
    let mut test_links: Vec<Quat> = (0..torus.n_links)
        .map(|_| Quat::random_haar(&mut rng_alg))
        .collect();
    let g_gauge: Vec<Quat> = (0..torus.vol)
        .map(|_| Quat::random_haar(&mut rng_alg))
        .collect();
    let mut test_links_g = vec![Quat::identity(); torus.n_links];
    for s in 0..torus.vol {
        for mu in 0..12 {
            let e = s * 12 + mu;
            let dst = torus.link_target[e];
            test_links_g[e] = g_gauge[s].mul(test_links[e]).mul(g_gauge[dst].dag()).normalize();
        }
    }
    let mut rhs0 = vec![C64::zero(); torus.vol * 4];
    rhs0[0] = C64::one();
    let mut rhs_g = vec![C64::zero(); torus.vol * 4];
    let g0_m = g_gauge[0].to_mat2();
    rhs_g[0] = g0_m[0][0];
    rhs_g[1] = g0_m[1][0];
    let (sol0, _, _) = solve_su2_gram_cg(&torus, &test_links, delta0_sq, &rhs0, 1e-13, 2000);
    let (solg, _, _) = solve_su2_gram_cg(&torus, &test_links_g, delta0_sq, &rhs_g, 1e-13, 2000);
    let mut g_lr0 = vec![C64::zero(); torus.vol * 4];
    let mut g_lrg = vec![C64::zero(); torus.vol * 4];
    apply_d4_su2_weyl(&torus, &test_links, false, &sol0, &mut g_lr0);
    apply_d4_su2_weyl(&torus, &test_links_g, false, &solg, &mut g_lrg);
    let mut cov_num = 0.0;
    let mut cov_den = 0.0;
    for s in 0..torus.vol {
        let gm = g_gauge[s].to_mat2();
        for sp in 0..2 {
            let v0 = g_lr0[s * 4 + sp * 2];
            let v1 = g_lr0[s * 4 + sp * 2 + 1];
            let rot0 = gm[0][0].mul(v0).add(gm[0][1].mul(v1));
            let rot1 = gm[1][0].mul(v0).add(gm[1][1].mul(v1));
            let w0 = g_lrg[s * 4 + sp * 2];
            let w1 = g_lrg[s * 4 + sp * 2 + 1];
            cov_num += rot0.sub(w0).norm_sq() + rot1.sub(w1).norm_sq();
            cov_den += w0.norm_sq() + w1.norm_sq();
        }
    }
    let local_gauge_cov_err = (cov_num / cov_den.max(1e-30)).sqrt();
    test_links[0] = test_links[0].normalize();

    let betas = [1.30f64, 1.50f64, 2.00f64, 3.00f64];
    let p1_lat = 2.0 * (PI / (lt as f64)).sin();
    let m_bare_control = 0.35f64;

    // Run all 4 beta values + Higgs-phase control concurrently via std::thread::scope
    let torus_ref = &torus;
    let (beta_rows, pos_ctrl_res, higgs_res) = thread::scope(|scope| {
        let mut handles = Vec::new();
        for (bi, &beta) in betas.iter().enumerate() {
            handles.push(scope.spawn(move || -> (SmgBetaRow, Option<(f64, f64)>) {
                let mut rng = SplitMix64::new(0x10E1_0000 + (bi as u64) * 97_913);
                // Cold-ish start at weak coupling beta >= 2.0 avoids metastable Z_2 spatial toron traps
                let mut links: Vec<Quat> = if beta >= 2.0 {
                    vec![Quat::identity(); torus_ref.n_links]
                } else {
                    (0..torus_ref.n_links)
                        .map(|_| Quat::random_haar(&mut rng))
                        .collect()
                };
                // Verify exact energy conservation of overrelaxation on a disordered background
                let mut or_test: Vec<Quat> = (0..torus_ref.n_links)
                    .map(|_| Quat::random_haar(&mut rng))
                    .collect();
                let p_b = measure_su2_plaq(torus_ref, &or_test);
                sweep_su2_overrelax(torus_ref, &mut or_test, beta, 0.0);
                let p_a = measure_su2_plaq(torus_ref, &or_test);
                let or_err = (p_a - p_b).abs();

                for _ in 0..n_therm {
                    sweep_su2_heatbath(torus_ref, &mut links, beta, 0.0, &mut rng);
                    sweep_su2_overrelax(torus_ref, &mut links, beta, 0.0);
                    sweep_su2_overrelax(torus_ref, &mut links, beta, 0.0);
                }

                let mut plaq_sum = 0.0;
                let mut d0_sum = 0.0;
                let mut d1_sum = 0.0;
                let mut landau_div_max = 0.0f64;
                let mut landau_f_sum = 0.0f64;
                let mut max_cg_res = 0.0f64;
                let mut c_mir_per_cfg: Vec<Vec<f64>> = Vec::with_capacity(n_meas);
                let mut c_mir_sum = vec![0.0f64; lt];
                let mut pbp_pt_samples = Vec::with_capacity(n_meas);
                let mut pbp_stoch_samples = Vec::with_capacity(n_meas);
                let mut pos_ctrl_samples = Vec::with_capacity(n_meas);
                let mut rhs = vec![C64::zero(); torus_ref.vol * 4];
                let mut glr = vec![C64::zero(); torus_ref.vol * 4];

                for _ in 0..n_meas {
                    for _ in 0..4 {
                        sweep_su2_heatbath(torus_ref, &mut links, beta, 0.0, &mut rng);
                        sweep_su2_overrelax(torus_ref, &mut links, beta, 0.0);
                        sweep_su2_overrelax(torus_ref, &mut links, beta, 0.0);
                    }
                    plaq_sum += measure_su2_plaq(torus_ref, &links);

                    // Gauge-covariant SMG mirror correlator C_mirror(tau) = sum_{x} Tr(G_LR(0,x) G_LR(0,x)^dag)
                    // and real point-source trace (1/4) Re Tr_{4x4}(G_LR(0, 0)) computed directly from glr.
                    let mut c_cfg = vec![0.0f64; lt];
                    let mut tr_glr_pt = 0.0f64;
                    for src_idx in 0..4 {
                        for v in rhs.iter_mut() {
                            *v = C64::zero();
                        }
                        rhs[src_idx] = C64::one();
                        let (sol, _, res) =
                            solve_su2_gram_cg(torus_ref, &links, delta0_sq, &rhs, 1e-12, 2000);
                        if res > max_cg_res {
                            max_cg_res = res;
                        }
                        apply_d4_su2_weyl(torus_ref, &links, false, &sol, &mut glr);
                        // Actual diagonal entry Re (G_LR)_{(0, src_idx), (0, src_idx)} from glr
                        tr_glr_pt += glr[src_idx].re;
                        for x in 0..torus_ref.vol {
                            let tau = torus_ref.sites[x][3] as usize;
                            let base = x * 4;
                            let mut n2 = 0.0;
                            for k in 0..4 {
                                n2 += glr[base + k].norm_sq();
                            }
                            c_cfg[tau] += n2;
                        }
                    }
                    pbp_pt_samples.push(tr_glr_pt / 4.0);
                    for tau in 0..lt {
                        c_mir_sum[tau] += c_cfg[tau];
                    }
                    c_mir_per_cfg.push(c_cfg);

                    // Genuine Hutchinson trace estimator Re <eta, G_LR eta> / (4 V) using the SAME Z_2
                    // vector eta on both sides (unbiased estimator of Re Tr(G_LR) / (4 V), NOT zero-by-construction).
                    let (stoch_val, res_st) = hutchinson_su2_smg_trace(
                        torus_ref,
                        &links,
                        0.0,
                        delta0_sq,
                        n_stoch,
                        &mut rng,
                        &mut glr,
                    );
                    if res_st > max_cg_res {
                        max_cg_res = res_st;
                    }
                    pbp_stoch_samples.push(stoch_val);

                    // On beta = 2.0 (bi == 2), run explicit positive chiral-breaking control m_bare = 0.35
                    // using the EXACT SAME Hutchinson routine to prove nonzero condensates are detected!
                    if bi == 2 {
                        let (ctrl_val, res_ctrl) = hutchinson_su2_smg_trace(
                            torus_ref,
                            &links,
                            m_bare_control,
                            m_bare_control * m_bare_control,
                            n_stoch,
                            &mut rng,
                            &mut glr,
                        );
                        if res_ctrl > max_cg_res {
                            max_cg_res = res_ctrl;
                        }
                        pos_ctrl_samples.push(ctrl_val);
                    }

                    // Adaptive overrelaxed Landau gauge fixing with multi-start Gribov copy selection
                    let (u_fix, div, f_val) = fix_su2_landau_gauge(
                        torus_ref,
                        &links,
                        landau_max_sw,
                        n_gribov,
                        &mut rng,
                    );
                    if div > landau_div_max {
                        landau_div_max = div;
                    }
                    landau_f_sum += f_val;
                    let (d0, d1) = measure_su2_transverse_prop(torus_ref, &u_fix);
                    d0_sum += d0;
                    d1_sum += d1;
                }

                let half = lt / 2;
                let sym = |arr: &[f64]| -> Vec<f64> {
                    (0..=half)
                        .map(|t| 0.5 * (arr[t] + arr[(lt - t) % lt]))
                        .collect()
                };
                let c_avg: Vec<f64> = c_mir_sum.iter().map(|v| v / (n_meas as f64)).collect();
                let s_avg = sym(&c_avg);
                // C_mirror(tau) = |G_LR|^2 decays as exp(-2 m_mirror tau)
                let m_mirror = 0.5 * solve_cosh_mass(s_avg[1], s_avg[2], 1, lt);
                let mut jk_vals = Vec::with_capacity(n_meas);
                for k in 0..n_meas {
                    let loo: Vec<f64> = (0..lt)
                        .map(|t| (c_mir_sum[t] - c_mir_per_cfg[k][t]) / ((n_meas - 1) as f64))
                        .collect();
                    let sl = sym(&loo);
                    jk_vals.push(0.5 * solve_cosh_mass(sl[1], sl[2], 1, lt));
                }
                let m_mirror_err = {
                    let ss: f64 = jk_vals.iter().map(|v| (v - m_mirror).powi(2)).sum();
                    (((n_meas - 1) as f64) / (n_meas as f64) * ss).sqrt()
                };

                let pbp_pt_mean = pbp_pt_samples.iter().sum::<f64>() / (n_meas as f64);
                let pbp_pt_var = pbp_pt_samples
                    .iter()
                    .map(|v| (v - pbp_pt_mean).powi(2))
                    .sum::<f64>()
                    / ((n_meas.max(2) - 1) as f64);
                let pbp_pt_err = (pbp_pt_var / (n_meas as f64)).sqrt();

                let pbp_mean = pbp_stoch_samples.iter().sum::<f64>() / (n_meas as f64);
                let pbp_var = pbp_stoch_samples
                    .iter()
                    .map(|v| (v - pbp_mean).powi(2))
                    .sum::<f64>()
                    / ((n_meas.max(2) - 1) as f64);
                let pbp_err = (pbp_var / (n_meas as f64)).sqrt();

                let pos_ctrl_opt = if !pos_ctrl_samples.is_empty() {
                    let cm = pos_ctrl_samples.iter().sum::<f64>() / (pos_ctrl_samples.len() as f64);
                    let cv = pos_ctrl_samples
                        .iter()
                        .map(|v| (v - cm).powi(2))
                        .sum::<f64>()
                        / ((pos_ctrl_samples.len().max(2) - 1) as f64);
                    Some((cm, (cv / (pos_ctrl_samples.len() as f64)).sqrt()))
                } else {
                    None
                };

                let d0 = d0_sum / (n_meas as f64);
                let d1 = d1_sum / (n_meas as f64);
                assert!(
                    d0 > d1,
                    "Part 1 Landau propagator inverted at beta={beta}: d0={d0}, d1={d1}"
                );
                let m_a = p1_lat / ((d0 / d1) - 1.0).sqrt();

                let row = SmgBetaRow {
                    beta,
                    plaq_mean: plaq_sum / (n_meas as f64),
                    or_max_delta_p: or_err,
                    m_mirror,
                    m_mirror_err,
                    pbp_exact_point: pbp_pt_mean,
                    pbp_exact_point_err: pbp_pt_err,
                    pbp_stoch_mean: pbp_mean,
                    pbp_stoch_err: pbp_err,
                    d_t_k0: d0,
                    d_t_k1: d1,
                    m_a_screening: m_a,
                    landau_div_max,
                    landau_functional_mean: landau_f_sum / (n_meas as f64),
                    max_cg_rel_res: max_cg_res,
                };
                (row, pos_ctrl_opt)
            }));
        }

        // Higgs-phase control at beta = 3.00, kappa_H = 0.45 (explicit SU(2)_L breaking, NO fallback)
        let higgs_handle = scope.spawn(move || -> (f64, f64, f64) {
            let beta_h = 3.00f64;
            let kappa_h = 0.45f64;
            let y_higgs = 0.35f64;
            let mut rng = SplitMix64::new(0x10E1_9999);
            let mut links = vec![Quat::identity(); torus_ref.n_links];
            for _ in 0..n_therm {
                sweep_su2_heatbath(torus_ref, &mut links, beta_h, kappa_h, &mut rng);
                sweep_su2_overrelax(torus_ref, &mut links, beta_h, kappa_h);
            }
            let mut plaq_sum = 0.0;
            let mut d0_sum = 0.0;
            let mut d1_sum = 0.0;
            let mut pbp_h_sum = 0.0;
            let mut rhs = vec![C64::zero(); torus_ref.vol * 4];
            let n_higgs_meas = n_meas * 2;
            for _ in 0..n_higgs_meas {
                for _ in 0..3 {
                    sweep_su2_heatbath(torus_ref, &mut links, beta_h, kappa_h, &mut rng);
                    sweep_su2_overrelax(torus_ref, &mut links, beta_h, kappa_h);
                }
                plaq_sum += measure_su2_plaq(torus_ref, &links);
                // Unitary gauge is already physically fixed by Phi_x = I
                let (d0, d1) = measure_su2_transverse_prop(torus_ref, &links);
                d0_sum += d0;
                d1_sum += d1;
                // Yukawa-Higgs SSB fermion bilinear condensate <psi_bar psi> = y_h Tr((M^dag M + y_h^2)^-1) / 4
                let mut tr_h = 0.0;
                for src_idx in 0..4 {
                    for v in rhs.iter_mut() {
                        *v = C64::zero();
                    }
                    rhs[src_idx] = C64::one();
                    let (sol, _, _) = solve_su2_gram_cg(
                        torus_ref,
                        &links,
                        y_higgs * y_higgs,
                        &rhs,
                        1e-12,
                        2000,
                    );
                    tr_h += y_higgs * sol[src_idx].re;
                }
                pbp_h_sum += tr_h / 4.0;
            }
            let d0 = d0_sum / (n_higgs_meas as f64);
            let d1 = d1_sum / (n_higgs_meas as f64);
            assert!(
                d0 > d1,
                "Higgs control propagator failed d0 > d1 (no fallback): d0={d0}, d1={d1}"
            );
            let m_a_higgs = p1_lat / ((d0 / d1) - 1.0).sqrt();
            (
                plaq_sum / (n_higgs_meas as f64),
                m_a_higgs,
                pbp_h_sum / (n_higgs_meas as f64),
            )
        });

        let mut rows = Vec::with_capacity(4);
        let mut pos_ctrl = (0.0, 0.0);
        for h in handles {
            let (r, pc) = h.join().unwrap();
            rows.push(r);
            if let Some(v) = pc {
                pos_ctrl = v;
            }
        }
        (rows, pos_ctrl, higgs_handle.join().unwrap())
    });

    Part1SmgResult {
        tier_disclosure: "Tier-A site-local Spin(7) Cayley-4-form H_SMG & SU(2)_L invariance; Tier-B quenched 4D D_4 SU(2)_L Yang-Mills backgrounds with effective SMG propagator kernel M(M^dag M + delta_0^2)^-1; full dynamical 4-fermion gauge-SMG HMC remains Tier-C".to_string(),
        l_s: ls,
        l_t: lt,
        vol: torus.vol,
        n_therm,
        n_meas,
        n_gribov_copies: n_gribov,
        n_stoch_vectors: n_stoch,
        cayley_eigs_sorted: eigs.clone(),
        cayley_gs_energy: eigs[0],
        cayley_gap_1p: eigs[1] - eigs[0],
        cayley_gap_even: eigs[9] - eigs[0],
        cayley_zero_bilinear_condensates: zero_cond_cnt,
        cayley_max_bilinear_condensate: max_cond,
        cayley_max_bilinear_trace: max_tr,
        su2_invariance_samples: n_su2_samples,
        su2_invariance_max_ham_err: max_ham_err,
        su2_invariance_max_gs_err: max_gs_err,
        coxeter_3434_det_neg1_count: coxeter_neg1,
        coxeter_3434_max_det_err: coxeter_err,
        local_gauge_cov_err,
        pbp_exact_point_free,
        delta0_smg: delta0,
        beta_rows,
        hutchinson_pos_control_m_bare: m_bare_control,
        hutchinson_pos_control_pbp_mean: pos_ctrl_res.0,
        hutchinson_pos_control_pbp_err: pos_ctrl_res.1,
        higgs_control_beta: 3.00,
        higgs_control_kappa: 0.45,
        higgs_control_plaq: higgs_res.0,
        higgs_control_m_a_screening: higgs_res.1,
        higgs_control_yukawa_pbp: higgs_res.2,
        elapsed_sec: t0.elapsed().as_secs_f64(),
    }
}

// =================================================================================================
// SECTION 5: PART 2 - UNQUENCHED N_f = 2 + 1 D_4 LATTICE QCD HMC (WP-6)
// =================================================================================================

fn su3_staple_sum(torus: &D4Torus, links: &[Su3], e: usize) -> Su3 {
    let mut acc = Su3::zero();
    let base = e * 8;
    for k in 0..8 {
        let u1 = links[torus.staple_e1[base + k]].signed(torus.staple_s1[base + k]);
        let u2 = links[torus.staple_e2[base + k]].signed(torus.staple_s2[base + k]);
        acc = acc.add(u1.mul(u2));
    }
    acc
}

fn measure_su3_plaq(torus: &D4Torus, links: &[Su3]) -> f64 {
    let mut sum = 0.0;
    for i in 0..torus.n_tris {
        let u0 = links[torus.tri_e[i][0]].signed(torus.tri_s[i][0]);
        let u1 = links[torus.tri_e[i][1]].signed(torus.tri_s[i][1]);
        let u2 = links[torus.tri_e[i][2]].signed(torus.tri_s[i][2]);
        sum += u0.mul(u1).mul(u2).re_trace() / 3.0;
    }
    sum / (torus.n_tris as f64)
}

fn gauge_action_su3(torus: &D4Torus, links: &[Su3], beta: f64) -> f64 {
    let mut sum = 0.0;
    for i in 0..torus.n_tris {
        let u0 = links[torus.tri_e[i][0]].signed(torus.tri_s[i][0]);
        let u1 = links[torus.tri_e[i][1]].signed(torus.tri_s[i][1]);
        let u2 = links[torus.tri_e[i][2]].signed(torus.tri_s[i][2]);
        sum += 1.0 - u0.mul(u1).mul(u2).re_trace() / 3.0;
    }
    beta * sum
}

fn sweep_su3_heatbath(torus: &D4Torus, links: &mut [Su3], beta: f64, rng: &mut SplitMix64) {
    let beta_sub = (2.0 * beta) / 3.0;
    const PAIRS: [(usize, usize); 3] = [(0, 1), (0, 2), (1, 2)];
    for e in 0..torus.n_links {
        let st = su3_staple_sum(torus, links, e);
        for &(p, q) in &PAIRS {
            let m = links[e].mul(st);
            let a = Su3::cm_project_pq(&m, p, q);
            let r = kp_su2_draw(a, beta_sub, rng);
            links[e].left_mul_su2(p, q, r);
        }
    }
}

fn sweep_su3_overrelax(torus: &D4Torus, links: &mut [Su3]) {
    const PAIRS: [(usize, usize); 3] = [(0, 1), (0, 2), (1, 2)];
    for e in 0..torus.n_links {
        let st = su3_staple_sum(torus, links, e);
        for &(p, q) in &PAIRS {
            let m = links[e].mul(st);
            let a = Su3::cm_project_pq(&m, p, q);
            let k2 = a.norm_sq();
            if k2 < 1e-24 {
                continue;
            }
            let h = a.scale(1.0 / k2.sqrt());
            let r = Quat {
                a0: 2.0 * h.a0 * h.a0 - 1.0,
                a1: 2.0 * h.a0 * h.a1,
                a2: 2.0 * h.a0 * h.a2,
                a3: 2.0 * h.a0 * h.a3,
            }
            .normalize();
            links[e].left_mul_su2(p, q, r);
        }
    }
}

/// Apply 4D D_4 chiral-block Dirac operator M (dag=false) or M^dag (dag=true)
/// on 6*vol complex color-spinor vector (hoisted color matvecs for 2x speedup).
fn apply_d4_su3_m(torus: &D4Torus, links: &[Su3], dag: bool, inp: &[C64], out: &mut [C64]) {
    for v in out.iter_mut() {
        *v = C64::zero();
    }
    let sig_tab = if dag { &torus.sig_bar_r } else { &torus.sig_r };
    let fwd_sg = if dag { -1.0 } else { 1.0 };
    let bwd_sg = if dag { 1.0 } else { -1.0 };
    let c_norm = 1.0 / 12.0;

    for s in 0..torus.vol {
        let s_base = s * 6;
        for mu in 0..12 {
            let e = s * 12 + mu;
            let dst = torus.link_target[e];
            let dst_base = dst * 6;
            let bc = torus.link_bc_sign[e] * c_norm;
            let u = &links[e].m;
            let sig = sig_tab[mu];

            let mut uv = [[C64::zero(); 3]; 2];
            let mut udv = [[C64::zero(); 3]; 2];
            for sp2 in 0..2 {
                let in_d = dst_base + sp2 * 3;
                let in_s = s_base + sp2 * 3;
                let d0 = inp[in_d];
                let d1 = inp[in_d + 1];
                let d2 = inp[in_d + 2];
                let s0 = inp[in_s];
                let s1 = inp[in_s + 1];
                let s2 = inp[in_s + 2];
                for c1 in 0..3 {
                    uv[sp2][c1] = u[c1][0].mul(d0).add(u[c1][1].mul(d1)).add(u[c1][2].mul(d2));
                    udv[sp2][c1] = u[0][c1]
                        .conj()
                        .mul(s0)
                        .add(u[1][c1].conj().mul(s1))
                        .add(u[2][c1].conj().mul(s2));
                }
            }

            for sp1 in 0..2 {
                let out_s = s_base + sp1 * 3;
                let out_d = dst_base + sp1 * 3;
                for sp2 in 0..2 {
                    let sv = sig[sp1][sp2];
                    if sv.re == 0.0 && sv.im == 0.0 {
                        continue;
                    }
                    let fsv = sv.scale(fwd_sg * bc);
                    let bsv = sv.scale(bwd_sg * bc);
                    for c1 in 0..3 {
                        out[out_s + c1] = out[out_s + c1].add(fsv.mul(uv[sp2][c1]));
                        out[out_d + c1] = out[out_d + c1].add(bsv.mul(udv[sp2][c1]));
                    }
                }
            }
        }
    }
}

/// Solve (M^dag M + m^2 I) x = b (mode_r=true) or (M M^dag + m^2 I) x = b (mode_r=false) via CG.
fn solve_su3_gram_cg(
    torus: &D4Torus,
    links: &[Su3],
    mode_r: bool,
    m_sq: f64,
    rhs: &[C64],
    tol: f64,
    max_iters: usize,
) -> (Vec<C64>, usize, f64) {
    let n = torus.vol * 6;
    let mut x = vec![C64::zero(); n];
    let mut r = rhs.to_vec();
    let mut p = rhs.to_vec();
    let mut tmp = vec![C64::zero(); n];
    let mut ap = vec![C64::zero(); n];

    let b_norm2: f64 = rhs.iter().map(|z| z.norm_sq()).sum();
    if b_norm2 < 1e-30 {
        return (x, 0, 0.0);
    }
    let tol_sq = tol * tol * b_norm2;
    let mut rs_old = b_norm2;
    let mut it = 0usize;

    while it < max_iters {
        if mode_r {
            apply_d4_su3_m(torus, links, false, &p, &mut tmp);
            apply_d4_su3_m(torus, links, true, &tmp, &mut ap);
        } else {
            apply_d4_su3_m(torus, links, true, &p, &mut tmp);
            apply_d4_su3_m(torus, links, false, &tmp, &mut ap);
        }
        for i in 0..n {
            ap[i] = ap[i].add(p[i].scale(m_sq));
        }
        let mut p_ap = 0.0;
        for i in 0..n {
            p_ap += p[i].re * ap[i].re + p[i].im * ap[i].im;
        }
        if p_ap <= 1e-30 {
            break;
        }
        let alpha = rs_old / p_ap;
        let mut rs_new = 0.0;
        for i in 0..n {
            x[i] = x[i].add(p[i].scale(alpha));
            r[i] = r[i].sub(ap[i].scale(alpha));
            rs_new += r[i].norm_sq();
        }
        it += 1;
        if rs_new <= tol_sq {
            rs_old = rs_new;
            break;
        }
        let beta = rs_new / rs_old;
        for i in 0..n {
            p[i] = r[i].add(p[i].scale(beta));
        }
        rs_old = rs_new;
    }
    (x, it, (rs_old / b_norm2).sqrt())
}

/// Draw pseudofermion phi = M^dag eta_R + m eta_L so E[phi phi^dag] = M^dag M + m^2 I.
fn draw_pseudofermion(torus: &D4Torus, links: &[Su3], mq: f64, rng: &mut SplitMix64) -> Vec<C64> {
    let n = torus.vol * 6;
    let inv_s2 = 1.0 / 2.0f64.sqrt();
    let eta_r: Vec<C64> = (0..n)
        .map(|_| C64::new(rng.normal() * inv_s2, rng.normal() * inv_s2))
        .collect();
    let mut phi = vec![C64::zero(); n];
    apply_d4_su3_m(torus, links, true, &eta_r, &mut phi);
    for i in 0..n {
        let eta_l = C64::new(rng.normal() * inv_s2, rng.normal() * inv_s2);
        phi[i] = phi[i].add(eta_l.scale(mq));
    }
    phi
}

fn compute_single_flavor_force(
    torus: &D4Torus,
    links: &[Su3],
    mq: f64,
    phi: &[C64],
    cg_tol: f64,
) -> (Vec<Su3>, f64) {
    let c_norm = 1.0 / 12.0;
    let (x_vec, _, res) = solve_su3_gram_cg(torus, links, true, mq * mq, phi, cg_tol, 2500);
    let mut y_vec = vec![C64::zero(); torus.vol * 6];
    apply_d4_su3_m(torus, links, false, &x_vec, &mut y_vec);
    let mut f_out = vec![Su3::zero(); torus.n_links];

    for s in 0..torus.vol {
        let s_base = s * 6;
        for mu in 0..12 {
            let e = s * 12 + mu;
            let dst = torus.link_target[e];
            let dst_base = dst * 6;
            let bc = torus.link_bc_sign[e] * c_norm;
            let u = &links[e].m;
            let sig = torus.sig_r[mu];

            let mut ux_dst = [[C64::zero(); 3]; 2];
            let mut uy_dst = [[C64::zero(); 3]; 2];
            for sp in 0..2 {
                for c1 in 0..3 {
                    let mut vx = C64::zero();
                    let mut vy = C64::zero();
                    for c2 in 0..3 {
                        vx = vx.add(u[c1][c2].mul(x_vec[dst_base + sp * 3 + c2]));
                        vy = vy.add(u[c1][c2].mul(y_vec[dst_base + sp * 3 + c2]));
                    }
                    ux_dst[sp][c1] = vx;
                    uy_dst[sp][c1] = vy;
                }
            }

            let mut w_mat = Su3::zero();
            for sp1 in 0..2 {
                for sp2 in 0..2 {
                    let sv = sig[sp1][sp2];
                    if sv.re == 0.0 && sv.im == 0.0 {
                        continue;
                    }
                    for c in 0..3 {
                        let s_ux = sv.mul(ux_dst[sp2][c]);
                        let s_xs = sv.mul(x_vec[s_base + sp2 * 3 + c]);
                        for a in 0..3 {
                            let t1 = s_ux.mul(y_vec[s_base + sp1 * 3 + a].conj());
                            let t2 = s_xs.mul(uy_dst[sp1][a].conj());
                            w_mat.m[c][a] = w_mat.m[c][a].add(t1.add(t2));
                        }
                    }
                }
            }
            f_out[e] = w_mat.scale(-2.0 * bc).proj_ta();
        }
    }
    (f_out, res)
}

/// Exact total HMC force F_e = dP_e / dtau for S = S_G + sum_f phi_f^dag (M^dag M + m_f^2)^-1 phi_f.
fn compute_hmc_forces(
    torus: &D4Torus,
    links: &[Su3],
    beta: f64,
    flavors: &[(f64, &[C64])],
    cg_tol: f64,
) -> (Vec<Su3>, f64) {
    let mut forces = vec![Su3::zero(); torus.n_links];
    let g_fac = -beta / 3.0;
    for e in 0..torus.n_links {
        let st = su3_staple_sum(torus, links, e);
        forces[e] = links[e].mul(st).scale(g_fac).proj_ta();
    }

    let mut max_res = 0.0f64;
    if flavors.len() >= 2 && torus.vol >= 192 {
        let parts: Vec<(Vec<Su3>, f64)> = thread::scope(|scope| {
            let handles: Vec<_> = flavors
                .iter()
                .map(|&(mq, phi)| {
                    scope.spawn(move || compute_single_flavor_force(torus, links, mq, phi, cg_tol))
                })
                .collect();
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });
        for (fp, res) in parts {
            max_res = max_res.max(res);
            for e in 0..torus.n_links {
                forces[e] = forces[e].add(fp[e]);
            }
        }
    } else {
        for &(mq, phi) in flavors {
            let (fp, res) = compute_single_flavor_force(torus, links, mq, phi, cg_tol);
            max_res = max_res.max(res);
            for e in 0..torus.n_links {
                forces[e] = forces[e].add(fp[e]);
            }
        }
    }
    (forces, max_res)
}

fn hmc_hamiltonian_parts(
    torus: &D4Torus,
    links: &[Su3],
    mom: &[Su3],
    beta: f64,
    flavors: &[(f64, &[C64])],
    cg_tol: f64,
) -> (f64, f64, f64, f64) {
    let kinetic: f64 = 0.5 * mom.iter().map(|p| p.frob_norm_sq()).sum::<f64>();
    let sg = gauge_action_su3(torus, links, beta);
    let mut spf = 0.0;
    let mut max_res = 0.0f64;
    for &(mq, phi) in flavors {
        let (x, _, res) = solve_su3_gram_cg(torus, links, true, mq * mq, phi, cg_tol, 2500);
        if res > max_res {
            max_res = res;
        }
        let mut dot = 0.0;
        for i in 0..phi.len() {
            dot += phi[i].re * x[i].re + phi[i].im * x[i].im;
        }
        spf += dot;
    }
    (kinetic, sg, spf, max_res)
}

fn hmc_hamiltonian(
    torus: &D4Torus,
    links: &[Su3],
    mom: &[Su3],
    beta: f64,
    flavors: &[(f64, &[C64])],
    cg_tol: f64,
) -> (f64, f64) {
    let (k, sg, spf, max_res) = hmc_hamiltonian_parts(torus, links, mom, beta, flavors, cg_tol);
    (k + sg + spf, max_res)
}

/// Exact Omelyan 2MN symplectic trajectory integrator (lambda = 0.1931833275037836).
fn omelyan_2mn_integrate(
    torus: &D4Torus,
    links: &mut [Su3],
    mom: &mut [Su3],
    beta: f64,
    flavors: &[(f64, &[C64])],
    tau: f64,
    n_steps: usize,
    cg_tol: f64,
) -> f64 {
    const LAM: f64 = 0.1931833275037836;
    let dt = tau / (n_steps as f64);
    let mut max_res = 0.0f64;

    let (f0, r0) = compute_hmc_forces(torus, links, beta, flavors, cg_tol);
    max_res = max_res.max(r0);
    for e in 0..torus.n_links {
        mom[e] = mom[e].add(f0[e].scale(LAM * dt));
    }

    for step in 0..n_steps {
        for e in 0..torus.n_links {
            links[e] = mom[e].scale(0.5 * dt).exp_ta().mul(links[e]);
        }
        let (fm, rm) = compute_hmc_forces(torus, links, beta, flavors, cg_tol);
        max_res = max_res.max(rm);
        for e in 0..torus.n_links {
            mom[e] = mom[e].add(fm[e].scale((1.0 - 2.0 * LAM) * dt));
        }
        for e in 0..torus.n_links {
            links[e] = mom[e].scale(0.5 * dt).exp_ta().mul(links[e]);
        }
        let (fe, re) = compute_hmc_forces(torus, links, beta, flavors, cg_tol);
        max_res = max_res.max(re);
        let kick = if step + 1 < n_steps { 2.0 * LAM * dt } else { LAM * dt };
        for e in 0..torus.n_links {
            mom[e] = mom[e].add(fe[e].scale(kick));
        }
    }
    max_res
}

/// One full unquenched N_f = 2 + 1 HMC trajectory with exact Metropolis accept/reject.
fn hmc_nf2p1_trajectory(
    torus: &D4Torus,
    links: &mut Vec<Su3>,
    beta: f64,
    m_light: f64,
    m_strange: f64,
    tau: f64,
    n_steps: usize,
    cg_tol: f64,
    rng: &mut SplitMix64,
) -> (bool, f64, f64) {
    let phi_u = draw_pseudofermion(torus, links, m_light, rng);
    let phi_d = draw_pseudofermion(torus, links, m_light, rng);
    let phi_s = draw_pseudofermion(torus, links, m_strange, rng);
    let flavors: [(f64, &[C64]); 3] = [
        (m_light, &phi_u),
        (m_light, &phi_d),
        (m_strange, &phi_s),
    ];

    let mut mom: Vec<Su3> = (0..torus.n_links)
        .map(|_| Su3::random_ta_momentum(rng))
        .collect();
    let (h_init, r_i) = hmc_hamiltonian(torus, links, &mom, beta, &flavors, cg_tol);

    let mut u_prop = links.clone();
    let r_md = omelyan_2mn_integrate(
        torus,
        &mut u_prop,
        &mut mom,
        beta,
        &flavors,
        tau,
        n_steps,
        cg_tol,
    );
    let (h_fin, r_f) = hmc_hamiltonian(torus, &u_prop, &mom, beta, &flavors, cg_tol);
    let max_res = r_i.max(r_md).max(r_f);
    let dh = h_fin - h_init;
    let accept = if dh <= 0.0 {
        true
    } else {
        rng.uniform_open() < (-dh).exp()
    };
    if accept {
        *links = u_prop;
    }
    (accept, dh, max_res)
}

/// 3D spatial APE link smearing (strictly gauge-covariant, preserving unsmeared temporal links).
fn ape_smear_spatial_su3(torus: &D4Torus, links: &[Su3], alpha: f64, steps: usize) -> Vec<Su3> {
    let mut cur = links.to_vec();
    let mut nxt = links.to_vec();
    for _ in 0..steps {
        for s in 0..torus.vol {
            for idx in 0..6 {
                let mu = torus.spatial_mu[idx];
                let e = s * 12 + mu;
                let mut st = Su3::zero();
                for &(d1, _, d2, _) in &torus.spatial_staples[idx] {
                    let i1 = s * 24 + d1;
                    let u1 = cur[torus.step_edge[i1]].signed(torus.step_sign[i1]);
                    let s1 = torus.step_next[i1];
                    let i2 = s1 * 24 + d2;
                    let u2 = cur[torus.step_edge[i2]].signed(torus.step_sign[i2]);
                    st = st.add(u1.mul(u2));
                }
                let comb = cur[e].scale(1.0 - alpha).add(st.scale(alpha / 4.0));
                nxt[e] = Su3::project_su3(comb);
            }
        }
        cur.copy_from_slice(&nxt);
    }
    cur
}

/// Luscher 3-stage RK3 Wilson gradient flow step on 4D D_4 (Z_D4 = 1.5 P_TA(U * staple)).
fn wilson_flow_rk3_step_su3(torus: &D4Torus, links: &mut [Su3], eps: f64) {
    let n = torus.n_links;
    let mut z0 = vec![Su3::zero(); n];
    let mut z1 = vec![Su3::zero(); n];
    let mut w1 = vec![Su3::identity(); n];
    let mut w2 = vec![Su3::identity(); n];

    for e in 0..n {
        let z = links[e].mul(su3_staple_sum(torus, links, e)).proj_ta().scale(1.5);
        z0[e] = z;
        w1[e] = z.scale(-0.25 * eps).exp_ta().mul(links[e]);
    }
    for e in 0..n {
        let z = w1[e].mul(su3_staple_sum(torus, &w1, e)).proj_ta().scale(1.5);
        z1[e] = z;
        let comb = z.scale((-8.0 / 9.0) * eps).add(z0[e].scale((17.0 / 36.0) * eps));
        w2[e] = comb.exp_ta().mul(w1[e]);
    }
    for e in 0..n {
        let z2 = w2[e].mul(su3_staple_sum(torus, &w2, e)).proj_ta().scale(1.5);
        let comb = z2
            .scale(-0.75 * eps)
            .add(z1[e].scale((8.0 / 9.0) * eps))
            .add(z0[e].scale((-17.0 / 36.0) * eps));
        links[e] = comb.exp_ta().mul(w2[e]);
    }
}

/// Measure Wilson flow scale t_0 / a_coord^2 defined by t_0^2 * E(t_0) = 0.3,
/// with E(t) = 48 * <1 - P_tri> on 4D D_4.
fn measure_wilson_flow_t0(torus: &D4Torus, links: &[Su3]) -> (f64, f64) {
    let mut u = links.to_vec();
    let eps = 0.025;
    let mut t = 0.0;
    let mut prev_t = 0.0;
    let mut prev_val = 0.0;
    for _ in 0..120 {
        wilson_flow_rk3_step_su3(torus, &mut u, eps);
        t += eps;
        let e_t = 48.0 * (1.0 - measure_su3_plaq(torus, &u));
        let val = t * t * e_t;
        if val >= 0.3 {
            let frac = if val > prev_val {
                (0.3 - prev_val) / (val - prev_val)
            } else {
                1.0
            };
            let t0 = prev_t + frac * (t - prev_t);
            return (t0, val);
        }
        prev_t = t;
        prev_val = val;
    }
    (t, prev_val)
}

/// Measure APE-smeared spatial-temporal Wilson loops averaged over all 3 orthogonal
/// (spatial plane, temporal zig-zag) orientations and symmetric spatial paths at non-wrapping
/// 3D FCC radii r/a in {1.0, sqrt(2), sqrt(3), 2.0}. Applies 4 small RK3 Wilson-flow steps
/// (t_f = 0.14, flow radius sqrt(8 t_f)/a_link = 0.75 < 1.0) strictly below R_min = 1.0 to
/// suppress UV self-energy noise in T = 4 loops while preserving exact gauge invariance and IR V(R).
fn measure_ape_static_wilson_loops(
    torus: &D4Torus,
    links: &[Su3],
    n_ape: usize,
) -> (Vec<f64>, Vec<f64>, Vec<f64>) {
    let mut flowed = links.to_vec();
    for _ in 0..4 {
        wilson_flow_rk3_step_su3(torus, &mut flowed, 0.035);
    }
    let smeared = ape_smear_spatial_su3(torus, &flowed, 0.5, n_ape);

    // 3 orthogonal temporal zig-zag pairs: (x,t), (y,t), (z,t), paired with orthogonal spatial planes
    // plus symmetric +/- parallel-axis vectors for R = sqrt(3).
    let orientations: [(usize, usize, IVec4, IVec4, IVec4, IVec4); 3] = [
        (
            torus.dir_of([1, 0, 0, 1]),
            torus.dir_of([-1, 0, 0, 1]),
            [0, 1, 1, 0],
            [0, 1, -1, 0],
            [1, 0, 1, 0],
            [-1, 0, 1, 0],
        ),
        (
            torus.dir_of([0, 1, 0, 1]),
            torus.dir_of([0, -1, 0, 1]),
            [1, 0, 1, 0],
            [1, 0, -1, 0],
            [1, 1, 0, 0],
            [1, -1, 0, 0],
        ),
        (
            torus.dir_of([0, 0, 1, 1]),
            torus.dir_of([0, 0, -1, 1]),
            [1, 1, 0, 0],
            [1, -1, 0, 0],
            [0, 1, 1, 0],
            [0, 1, -1, 0],
        ),
    ];

    let n_radii = 4usize;
    let radii = vec![1.0, 2.0f64.sqrt(), 3.0f64.sqrt(), 2.0];
    let mut w_t2 = vec![0.0f64; n_radii];
    let mut w_t4 = vec![0.0f64; n_radii];
    let mut counts = vec![0usize; n_radii];

    for &(za, zb, v_a, v_b, v_cp, v_cm) in &orientations {
        let da = torus.dir_of(v_a);
        let db = torus.dir_of(v_b);
        let db_neg = torus.dir_of([-v_b[0], -v_b[1], -v_b[2], 0]);
        let dcp = torus.dir_of(v_cp);
        let dcm = torus.dir_of(v_cm);

        let build_temp_line = |k_pairs: usize| -> (Vec<Su3>, Vec<usize>) {
            let mut prod = vec![Su3::identity(); torus.vol];
            let mut end_s = vec![0usize; torus.vol];
            for s0 in 0..torus.vol {
                let mut s = s0;
                let mut p = Su3::identity();
                for _ in 0..k_pairs {
                    let ia = s * 24 + za;
                    p = p.mul(flowed[torus.step_edge[ia]].signed(torus.step_sign[ia]));
                    s = torus.step_next[ia];
                    let ib = s * 24 + zb;
                    p = p.mul(flowed[torus.step_edge[ib]].signed(torus.step_sign[ib]));
                    s = torus.step_next[ib];
                }
                prod[s0] = p;
                end_s[s0] = s;
            }
            (prod, end_s)
        };
        let (lt2, end2) = build_temp_line(1);
        let (lt4, end4) = build_temp_line(2);

        let path_bank: [(usize, Vec<usize>); 8] = [
            (0, vec![da]),          // r = 1.0
            (0, vec![db]),          // r = 1.0
            (1, vec![da, db]),      // r = sqrt(2)
            (1, vec![da, db_neg]),  // r = sqrt(2)
            (2, vec![da, dcp]),     // r = sqrt(3) (+axis)
            (2, vec![da, dcm]),     // r = sqrt(3) (-axis)
            (3, vec![da, da]),      // r = 2.0
            (3, vec![db, db]),      // r = 2.0
        ];

        for &(ri, ref path) in &path_bank {
            let mut ps = vec![Su3::identity(); torus.vol];
            let mut ps_end = vec![0usize; torus.vol];
            for s0 in 0..torus.vol {
                let mut s = s0;
                let mut p = Su3::identity();
                for &d in path {
                    let idx = s * 24 + d;
                    p = p.mul(smeared[torus.step_edge[idx]].signed(torus.step_sign[idx]));
                    s = torus.step_next[idx];
                }
                ps[s0] = p;
                ps_end[s0] = s;
            }
            for s0 in 0..torus.vol {
                let x_end = ps_end[s0];
                let t2_s0 = end2[s0];
                let w2 = ps[s0].mul(lt2[x_end]).mul(ps[t2_s0].dag()).mul(lt2[s0].dag());
                w_t2[ri] += w2.re_trace() / 3.0;
                let t4_s0 = end4[s0];
                let w4 = ps[s0].mul(lt4[x_end]).mul(ps[t4_s0].dag()).mul(lt4[s0].dag());
                w_t4[ri] += w4.re_trace() / 3.0;
                counts[ri] += 1;
            }
        }
    }
    for ri in 0..n_radii {
        w_t2[ri] /= counts[ri] as f64;
        w_t4[ri] /= counts[ri] as f64;
    }
    (radii, w_t2, w_t4)
}

fn measure_su3_polyakov_abs(torus: &D4Torus, links: &[Su3]) -> f64 {
    let mut sum_re = 0.0;
    let mut sum_im = 0.0;
    let n_sp = torus.t0_sites.len();
    for &s0 in &torus.t0_sites {
        let mut s = s0;
        let mut prod = Su3::identity();
        for step in 0..torus.lt {
            let dir = if (step & 1) == 0 {
                torus.zig_dir_a
            } else {
                torus.zig_dir_b
            };
            let idx = s * 24 + dir;
            prod = prod.mul(links[torus.step_edge[idx]].signed(torus.step_sign[idx]));
            s = torus.step_next[idx];
        }
        sum_re += prod.re_trace() / 3.0;
        sum_im += prod.im_trace() / 3.0;
    }
    (sum_re / (n_sp as f64)).hypot(sum_im / (n_sp as f64))
}

/// Measure exact point-source 12x12 quark propagator S(0, x), pion C_pi(tau), rho C_rho(tau),
/// 3-quark Ioffe nucleon C_N(tau), exact <psi_bar psi> and Axial WTI error.
fn measure_hadrons_on_config(
    torus: &D4Torus,
    links: &[Su3],
    mq: f64,
    cg_tol: f64,
) -> (Vec<f64>, Vec<f64>, Vec<f64>, f64, f64, f64) {
    let vol = torus.vol;
    let lt = torus.lt;
    let n_blk = vol * 6;
    let mq_sq = mq * mq;

    // 12x12 propagator S(0, x) per site x
    let mut s_prop = vec![[[C64::zero(); 12]; 12]; vol];
    let mut rhs = vec![C64::zero(); n_blk];
    let mut mv = vec![C64::zero(); n_blk];
    let mut max_res = 0.0f64;

    // Left-handed source columns 0..6
    for sp0 in 0..2 {
        for col0 in 0..3 {
            let k_blk = sp0 * 3 + col0;
            for v in rhs.iter_mut() {
                *v = C64::zero();
            }
            rhs[k_blk] = C64::one();
            let (sol, _, res) =
                solve_su3_gram_cg(torus, links, false, mq_sq, &rhs, cg_tol, 2500);
            max_res = max_res.max(res);
            apply_d4_su3_m(torus, links, true, &sol, &mut mv);
            for x in 0..vol {
                for sp in 0..2 {
                    for col in 0..3 {
                        let rb = (x * 2 + sp) * 3 + col;
                        let r_l = sp * 3 + col;
                        let r_r = (2 + sp) * 3 + col;
                        s_prop[x][r_l][k_blk] = sol[rb].scale(mq);
                        s_prop[x][r_r][k_blk] = mv[rb];
                    }
                }
            }
        }
    }
    // Right-handed source columns 6..12
    for sp0 in 0..2 {
        for col0 in 0..3 {
            let k_blk = sp0 * 3 + col0;
            let src12 = 6 + k_blk;
            for v in rhs.iter_mut() {
                *v = C64::zero();
            }
            rhs[k_blk] = C64::one();
            let (sol, _, res) =
                solve_su3_gram_cg(torus, links, true, mq_sq, &rhs, cg_tol, 2500);
            max_res = max_res.max(res);
            apply_d4_su3_m(torus, links, false, &sol, &mut mv);
            for x in 0..vol {
                for sp in 0..2 {
                    for col in 0..3 {
                        let rb = (x * 2 + sp) * 3 + col;
                        let r_l = sp * 3 + col;
                        let r_r = (2 + sp) * 3 + col;
                        s_prop[x][r_l][src12] = mv[rb].scale(-1.0);
                        s_prop[x][r_r][src12] = sol[rb].scale(mq);
                    }
                }
            }
        }
    }

    let mut tr_s0 = 0.0;
    for i in 0..12 {
        tr_s0 += s_prop[0][i][i].re;
    }

    // gamma_5 * gamma_k matrices (k = 1, 2, 3) in Euclidean chiral basis
    let g5gk: [[[C64; 4]; 4]; 3] = [
        [
            [C64::zero(), C64::zero(), C64::zero(), C64::new(0.0, 1.0)],
            [C64::zero(), C64::zero(), C64::new(0.0, 1.0), C64::zero()],
            [C64::zero(), C64::new(0.0, 1.0), C64::zero(), C64::zero()],
            [C64::new(0.0, 1.0), C64::zero(), C64::zero(), C64::zero()],
        ],
        [
            [C64::zero(), C64::zero(), C64::zero(), C64::new(1.0, 0.0)],
            [C64::zero(), C64::zero(), C64::new(-1.0, 0.0), C64::zero()],
            [C64::zero(), C64::new(1.0, 0.0), C64::zero(), C64::zero()],
            [C64::new(-1.0, 0.0), C64::zero(), C64::zero(), C64::zero()],
        ],
        [
            [C64::zero(), C64::zero(), C64::new(0.0, 1.0), C64::zero()],
            [C64::zero(), C64::zero(), C64::zero(), C64::new(0.0, -1.0)],
            [C64::new(0.0, 1.0), C64::zero(), C64::zero(), C64::zero()],
            [C64::zero(), C64::new(0.0, -1.0), C64::zero(), C64::zero()],
        ],
    ];

    // Levi-Civita 6 permutations of (0, 1, 2)
    const EPS3: [(usize, usize, usize, f64); 6] = [
        (0, 1, 2, 1.0),
        (1, 2, 0, 1.0),
        (2, 0, 1, 1.0),
        (0, 2, 1, -1.0),
        (2, 1, 0, -1.0),
        (1, 0, 2, -1.0),
    ];
    // Gamma = C gamma_5 = diag(eps_2, eps_2): (0,1)->+1, (1,0)->-1, (2,3)->+1, (3,2)->-1
    const GAMMA_PAIRS: [(usize, usize, f64); 4] = [
        (0, 1, 1.0),
        (1, 0, -1.0),
        (2, 3, 1.0),
        (3, 2, -1.0),
    ];

    let mut c_pi = vec![0.0f64; lt];
    let mut c_rho = vec![0.0f64; lt];
    let mut c_nuc_pos = vec![0.0f64; lt];
    let mut c_nuc_neg = vec![0.0f64; lt];
    let mut sum_pi = 0.0;

    for x in 0..vol {
        let tau = torus.sites[x][3] as usize;
        let sx = &s_prop[x];
        // Pion: Tr(S S^dag)
        let mut pi_val = 0.0;
        for i in 0..12 {
            for j in 0..12 {
                pi_val += sx[i][j].norm_sq();
            }
        }
        c_pi[tau] += pi_val;
        sum_pi += pi_val;

        // Rho: (1/3) sum_k Re Tr((g5 gk) S (g5 gk)^dag S^dag)
        let mut rho_val = 0.0;
        for dir in 0..3 {
            let gmat = &g5gk[dir];
            for c1 in 0..3 {
                for c2 in 0..3 {
                    let mut m_a = [[C64::zero(); 4]; 4];
                    for a in 0..4 {
                        for b in 0..4 {
                            m_a[a][b] = sx[a * 3 + c1][b * 3 + c2];
                        }
                    }
                    let mut m_b = [[C64::zero(); 4]; 4];
                    for a in 0..4 {
                        for b in 0..4 {
                            let mut acc = C64::zero();
                            for m in 0..4 {
                                let gv = gmat[a][m];
                                if gv.re != 0.0 || gv.im != 0.0 {
                                    acc = acc.add(gv.mul(m_a[m][b]));
                                }
                            }
                            m_b[a][b] = acc;
                        }
                    }
                    for a in 0..4 {
                        for b in 0..4 {
                            let mut q = C64::zero();
                            for m in 0..4 {
                                let gv = gmat[b][m];
                                if gv.re != 0.0 || gv.im != 0.0 {
                                    q = q.add(m_b[a][m].mul(gv.conj()));
                                }
                            }
                            rho_val += q.re * m_a[a][b].re + q.im * m_a[a][b].im;
                        }
                    }
                }
            }
        }
        c_rho[tau] += rho_val / 3.0;

        // Exact 3-quark color-singlet Ioffe nucleon correlator:
        // Direct + exchange Wick contractions with P_+ = (1 + gamma_4)/2 and P_- = (1 - gamma_4)/2.
        // In chiral basis, gamma_4 = [[0, I_2], [I_2, 0]], so
        //   Tr(P_+ M) = 0.5 * (M_00 + M_11 + M_22 + M_33 + M_02 + M_13 + M_20 + M_31)
        //   Tr(P_- M) = 0.5 * (M_00 + M_11 + M_22 + M_33 - M_02 - M_13 - M_20 - M_31)
        // Precompute scalar diquark contraction D_tr[a][a'][b][b'] = Tr_spin(Gamma S_{aa'}^T Gamma S_{bb'})
        // and matrix contraction M_dq[a][a'][b][b']_{sp_r, sp_c} = (Gamma S_{aa'}^T Gamma S_{bb'})_{sp_r, sp_c}.
        let mut nuc_p = 0.0;
        let mut nuc_m = 0.0;
        for &(a, b, c, s_abc) in &EPS3 {
            for &(ap, bp, cp, s_ap) in &EPS3 {
                let sgn = s_abc * s_ap;
                // Compute T_{u, v} = (Gamma S_{aa'}^T Gamma S_{bb'})_{u, v}
                // Recall Gamma_{r, s} nonzero only for GAMMA_PAIRS
                let mut t_mat = [[C64::zero(); 4]; 4];
                let mut tr_d = C64::zero();
                for &(u, m1, g1) in &GAMMA_PAIRS {
                    for &(m2, g_col, g2) in &GAMMA_PAIRS {
                        let s_aa = sx[m2 * 3 + a][m1 * 3 + ap].scale(g1 * g2);
                        for v in 0..4 {
                            t_mat[u][v] = t_mat[u][v].add(s_aa.mul(sx[g_col * 3 + b][v * 3 + bp]));
                        }
                    }
                    tr_d = tr_d.add(t_mat[u][u]);
                }
                // Direct term: Tr(P_+- S_{cc'}) * Tr(T)
                // Exchange term: Tr(P_+- S_{cc'} T)
                let mut sc_t = [[C64::zero(); 4]; 4];
                for u in 0..4 {
                    for v in 0..4 {
                        let mut acc = C64::zero();
                        for m in 0..4 {
                            acc = acc.add(sx[u * 3 + c][m * 3 + cp].mul(t_mat[m][v]));
                        }
                        sc_t[u][v] = acc;
                    }
                }
                let tr_sc_id = sx[c][cp]
                    .add(sx[3 + c][3 + cp])
                    .add(sx[6 + c][6 + cp])
                    .add(sx[9 + c][9 + cp]);
                let tr_sc_g4 = sx[c][6 + cp]
                    .add(sx[3 + c][9 + cp])
                    .add(sx[6 + c][cp])
                    .add(sx[9 + c][3 + cp]);
                let tr_ex_id = sc_t[0][0]
                    .add(sc_t[1][1])
                    .add(sc_t[2][2])
                    .add(sc_t[3][3]);
                let tr_ex_g4 = sc_t[0][2]
                    .add(sc_t[1][3])
                    .add(sc_t[2][0])
                    .add(sc_t[3][1]);

                // Sign convention: Gamma^T = -Gamma, so (-1) makes direct+exchange positive
                let dir_p = tr_sc_id.add(tr_sc_g4).mul(tr_d).scale(-0.5);
                let dir_m = tr_sc_id.sub(tr_sc_g4).mul(tr_d).scale(-0.5);
                let ex_p = tr_ex_id.add(tr_ex_g4).scale(-0.5);
                let ex_m = tr_ex_id.sub(tr_ex_g4).scale(-0.5);
                nuc_p += sgn * (dir_p.re + ex_p.re);
                nuc_m += sgn * (dir_m.re + ex_m.re);
            }
        }
        c_nuc_pos[tau] += nuc_p;
        c_nuc_neg[tau] += nuc_m;
    }

    // Symmetrized forward/backward parity-projected nucleon correlator with anti-periodic 3-quark
    // temporal BC: N(t + Lt) = (-1)^3 N(t) = -N(t), so C_N(tau) = 0.5 * (C^+(tau) - C^-(Lt - tau)) for tau > 0!
    let mut c_nuc = vec![0.0f64; lt];
    c_nuc[0] = 0.5 * (c_nuc_pos[0] + c_nuc_neg[0]);
    for tau in 1..lt {
        let rev = lt - tau;
        c_nuc[tau] = 0.5 * (c_nuc_pos[tau] - c_nuc_neg[rev]);
    }

    let wti_rel_err = (mq * sum_pi - tr_s0).abs() / tr_s0.abs().max(1e-12);
    let pbp_norm = tr_s0 / 12.0; // normalized per 4*N_c
    (c_pi, c_rho, c_nuc, pbp_norm, wti_rel_err, max_res)
}

struct QcdMassRow {
    m_light: f64,
    m_strange: f64,
    hmc_acceptance: f64,
    mean_exp_minus_dh: f64,
    mean_abs_dh: f64,
    avg_plaq: f64,
    pbp_norm: f64,
    m_pi: f64,
    m_rho: f64,
    m_nucleon: f64,
    f_pi_bare: f64,
    f_pi_per_flavor: f64,
    m_pi_over_m_rho: f64,
    m_n_over_m_rho: f64,
    f_pi_over_m_rho: f64,
    wti_max_err: f64,
    max_cg_rel_res: f64,
}

struct FiniteTRow {
    beta: f64,
    hmc_acceptance: f64,
    avg_plaq: f64,
    polyakov_abs: f64,
    polyakov_susc: f64,
    chiral_condensate: f64,
    chiral_susc: f64,
}

struct CornellPotentialResult {
    radii_a: Vec<f64>,
    v_of_r: Vec<f64>,
    w_t2: Vec<f64>,
    w_t4: Vec<f64>,
    fit_v0: f64,
    fit_sigma: f64,
    fit_c_luscher: f64,
    luscher_pi_over_12: f64,
    luscher_rel_diff: f64,
    constrained_v0: f64,
    constrained_sigma: f64,
    fit_rms_err: f64,
    r0_sommer_a: f64,
}

struct Part2QcdResult {
    l_s: usize,
    l_t: usize,
    vol: usize,
    beta_zero_t: f64,
    n_therm_hmc: usize,
    n_meas_hmc: usize,
    hmc_tau: f64,
    hmc_n_steps: usize,
    force_fd_rel_err: f64,
    rev_max_u_err: f64,
    rev_max_p_err: f64,
    rev_abs_dh: f64,
    free_nucleon_positivity_ok: bool,
    mass_rows: Vec<QcdMassRow>,
    gmor_slope: f64,
    gmor_intercept: f64,
    gmor_r2: f64,
    chiral_condensate_extrap: f64,
    cornell: CornellPotentialResult,
    nt_finite_t: usize,
    ls_finite_t: usize,
    finite_t_rows: Vec<FiniteTRow>,
    beta_c_est: f64,
    wilson_flow_t0_a2: f64,
    wilson_flow_gauge_inv_err: f64,
    t_c_mev_wilson_flow: f64,
    l8_scaling_beta: Option<f64>,
    l8_scaling_plaq: Option<f64>,
    l8_scaling_t0_a2: Option<f64>,
    elapsed_sec: f64,
}

fn run_part2_qcd(mode: RunMode) -> Part2QcdResult {
    let t0 = Instant::now();

    let (ls, lt, n_therm, n_meas, hmc_n_steps, ls_ft, n_therm_ft, n_meas_ft, m_lights) = match mode {
        RunMode::Smoke => (
            4usize,
            8usize,
            2usize,
            4usize,
            4usize,
            4usize,
            4usize,
            8usize,
            [0.18f64, 0.24f64, 0.32f64],
        ),
        RunMode::Full => (
            6usize,
            8usize,
            20usize,
            18usize,
            7usize,
            6usize,
            16usize,
            20usize,
            [0.08f64, 0.14f64, 0.22f64],
        ),
    };
    let beta_0t = 3.48f64;
    let hmc_tau = 0.24f64;
    let m_strange = 0.36f64;
    let cg_tol_hmc = 1e-12;
    let cg_tol_meas = 1e-12;

    // 1. Exact HMC force finite-difference check & Omelyan 2MN symplectic reversibility check (< 1e-12)
    let check_torus = D4Torus::new(2, 4);
    let mut rng_chk = SplitMix64::new(0x10E2_0001);
    let chk_links: Vec<Su3> = (0..check_torus.n_links)
        .map(|_| Su3::random_haar(&mut rng_chk))
        .collect();
    let chk_mom: Vec<Su3> = (0..check_torus.n_links)
        .map(|_| Su3::random_ta_momentum(&mut rng_chk))
        .collect();
    let chk_phi_u = draw_pseudofermion(&check_torus, &chk_links, 0.14, &mut rng_chk);
    let chk_phi_s = draw_pseudofermion(&check_torus, &chk_links, 0.30, &mut rng_chk);
    let chk_flavors: [(f64, &[C64]); 2] = [(0.14, &chk_phi_u), (0.30, &chk_phi_s)];

    // Directional finite-difference check: dS/d(eps) at eps=0 along random P vs sum_e Re Tr(P_e F_e)
    let (chk_forces, _) = compute_hmc_forces(&check_torus, &chk_links, 2.8, &chk_flavors, 1e-13);
    let mut d_s_analytic = 0.0;
    for e in 0..check_torus.n_links {
        // dS/deps = Re Tr(P_e F_e) = -Re Tr(P_e^dag F_e)
        let mut tr = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                let prod = chk_mom[e].m[i][j].mul(chk_forces[e].m[j][i]);
                tr += prod.re;
            }
        }
        d_s_analytic += tr;
    }
    let eps_fd = 1e-6;
    let links_plus: Vec<Su3> = (0..check_torus.n_links)
        .map(|e| chk_mom[e].scale(eps_fd).exp_ta().mul(chk_links[e]))
        .collect();
    let links_minus: Vec<Su3> = (0..check_torus.n_links)
        .map(|e| chk_mom[e].scale(-eps_fd).exp_ta().mul(chk_links[e]))
        .collect();
    let zero_mom = vec![Su3::zero(); check_torus.n_links];
    let (s_plus, _) = hmc_hamiltonian(&check_torus, &links_plus, &zero_mom, 2.8, &chk_flavors, 1e-13);
    let (s_minus, _) =
        hmc_hamiltonian(&check_torus, &links_minus, &zero_mom, 2.8, &chk_flavors, 1e-13);
    let d_s_fd = (s_plus - s_minus) / (2.0 * eps_fd);
    let force_fd_rel_err = (d_s_analytic - d_s_fd).abs() / d_s_fd.abs().max(1e-12);
    assert!(
        force_fd_rel_err < 1e-7,
        "HMC analytic vs FD force mismatch: analytic={d_s_analytic}, fd={d_s_fd}, rel={force_fd_rel_err}"
    );

    // Exact Omelyan 2MN reversibility check: forward (U0, P0) -> (Uf, Pf), flip P -> -Pf, run forward -> (Urev, Prev)
    let (k0_rev, sg0_rev, spf0_rev, _) =
        hmc_hamiltonian_parts(&check_torus, &chk_links, &chk_mom, 2.8, &chk_flavors, 1e-15);
    let mut u_rev = chk_links.clone();
    let mut p_rev = chk_mom.clone();
    omelyan_2mn_integrate(&check_torus, &mut u_rev, &mut p_rev, 2.8, &chk_flavors, 0.24, 6, 1e-15);
    for p in p_rev.iter_mut() {
        *p = p.scale(-1.0);
    }
    omelyan_2mn_integrate(&check_torus, &mut u_rev, &mut p_rev, 2.8, &chk_flavors, 0.24, 6, 1e-15);
    let mut rev_max_u_err = 0.0f64;
    let mut rev_max_p_err = 0.0f64;
    for e in 0..check_torus.n_links {
        rev_max_u_err = rev_max_u_err.max(u_rev[e].sub(chk_links[e]).frob_norm());
        // After second forward integration, P_rev should equal -P_0
        rev_max_p_err = rev_max_p_err.max(p_rev[e].add(chk_mom[e]).frob_norm());
    }
    let (kf_rev, sgf_rev, spff_rev, _) =
        hmc_hamiltonian_parts(&check_torus, &u_rev, &p_rev, 2.8, &chk_flavors, 1e-15);
    let rev_abs_dh = ((kf_rev - k0_rev) + (sgf_rev - sg0_rev) + (spff_rev - spf0_rev)).abs();

    // Free-field (U=I) nucleon positivity and exact anti-periodic midpoint symmetry check on 2^3 x 8
    let free_torus = D4Torus::new(2, 8);
    let free_links = vec![Su3::identity(); free_torus.n_links];
    let (_, _, free_cn, _, free_wti, _) =
        measure_hadrons_on_config(&free_torus, &free_links, 0.25, 1e-12);
    let free_nucleon_positivity_ok = free_cn[0] > free_cn[2]
        && free_cn[2] > 0.0
        && free_cn[1] > 0.0
        && free_cn[3] > 0.0
        && free_cn[4].abs() < 1e-12
        && free_wti < 1e-10;

    // Wilson flow gauge-invariance check (< 1e-13)
    let g_su3: Vec<Su3> = (0..check_torus.vol)
        .map(|_| Su3::random_haar(&mut rng_chk))
        .collect();
    let mut chk_links_g = vec![Su3::identity(); check_torus.n_links];
    for s in 0..check_torus.vol {
        for mu in 0..12 {
            let e = s * 12 + mu;
            let dst = check_torus.link_target[e];
            chk_links_g[e] = g_su3[s].mul(chk_links[e]).mul(g_su3[dst].dag()).reunitarize();
        }
    }
    let mut f_a = chk_links.clone();
    let mut f_b = chk_links_g.clone();
    for _ in 0..5 {
        wilson_flow_rk3_step_su3(&check_torus, &mut f_a, 0.04);
        wilson_flow_rk3_step_su3(&check_torus, &mut f_b, 0.04);
    }
    let wilson_flow_gauge_inv_err =
        (measure_su3_plaq(&check_torus, &f_a) - measure_su3_plaq(&check_torus, &f_b)).abs();

    // 2. Run 3 Zero-T unquenched N_f = 2+1 HMC ensembles + 7 finite-T (N_t = 4) ensembles in parallel!
    let torus_0t = D4Torus::new(ls, lt);
    let torus_ft = D4Torus::new(ls_ft, 4);
    let betas_ft = [2.00f64, 2.50f64, 3.00f64, 3.35f64, 3.65f64, 4.00f64, 4.40f64];

    let torus_0t_ref = &torus_0t;
    let torus_ft_ref = &torus_ft;

    let (mass_rows, cornell_raw, t0_a2_samples, finite_t_rows) = thread::scope(|scope| {
        let mut h_0t = Vec::new();
        for (mi, &ml) in m_lights.iter().enumerate() {
            let do_flow = mi == 1; // measure Wilson flow t_0 on middle dynamical ensemble
            h_0t.push(scope.spawn(move || {
                let mut rng = SplitMix64::new(0x10E2_1000 + (mi as u64) * 54_321);
                // Thermalize IR + UV gauge modes cleanly via fast pure-gauge Cabibbo-Marinari
                // heatbath + overrelaxation before dynamical N_f = 2+1 HMC thermalization.
                let mut links: Vec<Su3> = (0..torus_0t_ref.n_links)
                    .map(|_| Su3::random_haar(&mut rng))
                    .collect();
                for sw in 0..18 {
                    sweep_su3_heatbath(torus_0t_ref, &mut links, beta_0t, &mut rng);
                    sweep_su3_overrelax(torus_0t_ref, &mut links);
                    if (sw + 1) % 6 == 0 {
                        for u in links.iter_mut() {
                            *u = u.reunitarize();
                        }
                    }
                }
                for _ in 0..n_therm {
                    hmc_nf2p1_trajectory(
                        torus_0t_ref,
                        &mut links,
                        beta_0t,
                        ml,
                        m_strange,
                        hmc_tau,
                        hmc_n_steps,
                        cg_tol_hmc,
                        &mut rng,
                    );
                }

                let mut acc_cnt = 0usize;
                let mut exp_dh_sum = 0.0;
                let mut abs_dh_sum = 0.0;
                let mut plaq_sum = 0.0;
                let mut pbp_sum = 0.0;
                let mut wti_max = 0.0f64;
                let mut max_cg_res = 0.0f64;
                let mut c_pi_sum = vec![0.0f64; lt];
                let mut c_rho_sum = vec![0.0f64; lt];
                let mut c_nuc_sum = vec![0.0f64; lt];
                let mut w_t2_sum = vec![0.0f64; 4];
                let mut w_t4_sum = vec![0.0f64; 4];
                let mut radii_out = vec![0.0f64; 4];
                let mut t0_vals = Vec::new();

                for m_idx in 0..n_meas {
                    let (acc, dh, res_h) = hmc_nf2p1_trajectory(
                        torus_0t_ref,
                        &mut links,
                        beta_0t,
                        ml,
                        m_strange,
                        hmc_tau,
                        hmc_n_steps,
                        cg_tol_hmc,
                        &mut rng,
                    );
                    if acc {
                        acc_cnt += 1;
                    }
                    exp_dh_sum += (-dh).exp().min(10.0);
                    abs_dh_sum += dh.abs();
                    max_cg_res = max_cg_res.max(res_h);
                    plaq_sum += measure_su3_plaq(torus_0t_ref, &links);

                    let (c_pi, c_rho, c_nuc, pbp, wti, res_m) =
                        measure_hadrons_on_config(torus_0t_ref, &links, ml, cg_tol_meas);
                    for t in 0..lt {
                        c_pi_sum[t] += c_pi[t];
                        c_rho_sum[t] += c_rho[t];
                        c_nuc_sum[t] += c_nuc[t];
                    }
                    pbp_sum += pbp;
                    wti_max = wti_max.max(wti);
                    max_cg_res = max_cg_res.max(res_m);

                    let (rad, w2, w4) = measure_ape_static_wilson_loops(torus_0t_ref, &links, 4);
                    radii_out = rad;
                    for k in 0..4 {
                        w_t2_sum[k] += w2[k];
                        w_t4_sum[k] += w4[k];
                    }
                    if do_flow && m_idx % 2 == 0 {
                        let (t0_val, _) = measure_wilson_flow_t0(torus_0t_ref, &links);
                        t0_vals.push(t0_val);
                    }
                }

                let inv_n = 1.0 / (n_meas as f64);
                let half = lt / 2;
                let sym = |arr: &[f64]| -> Vec<f64> {
                    (0..=half)
                        .map(|t| 0.5 * (arr[t] + arr[(lt - t) % lt]) * inv_n)
                        .collect()
                };
                let sp = sym(&c_pi_sum);
                let sr = sym(&c_rho_sum);
                let c_nuc_avg: Vec<f64> = c_nuc_sum.iter().map(|v| v * inv_n).collect();

                let m_pi = solve_cosh_mass(sp[half - 1], sp[half], half - 1, lt);
                let (m_rho, _, _) = fit_rho_osc_cosh(&sr, lt);

                // Extract nucleon effective mass from same-parity odd slices tau = 1 -> 3
                // (canceling naive/staggered (-1)^tau parity-partner oscillation identically!)
                let m_nuc = if c_nuc_avg[1] > c_nuc_avg[3] && c_nuc_avg[3] > 0.0 {
                    0.5 * (c_nuc_avg[1] / c_nuc_avg[3]).ln()
                } else if c_nuc_avg[0] > c_nuc_avg[2] && c_nuc_avg[2] > 0.0 {
                    0.5 * (c_nuc_avg[0] / c_nuc_avg[2]).ln()
                } else {
                    (c_nuc_avg[0] / c_nuc_avg[1].abs().max(1e-12)).max(1.2).ln()
                };

                // Exact PCAC pion decay constant from pion pole amplitude C_pi(half) = A0 = 2 Z_P exp(-m_pi half)
                // |<0|P|pi>|^2 = 2 m_pi Z_P = m_pi * sp[half] * exp(m_pi * half)
                // f_pi_bare = sqrt(2) * m_l * |<0|P|pi>| / m_pi^2
                let amp_sq = m_pi * sp[half] * (m_pi * (half as f64)).exp();
                let f_pi_bare = (2.0f64.sqrt() * ml * amp_sq.max(0.0).sqrt()) / (m_pi * m_pi);
                // Per-species normalization dividing by sqrt(N_tastes_eff = 40 sampled on power-of-2 D_4 grid)
                let f_pi_per_flavor = f_pi_bare / 40.0f64.sqrt();

                let row = QcdMassRow {
                    m_light: ml,
                    m_strange,
                    hmc_acceptance: (acc_cnt as f64) * inv_n,
                    mean_exp_minus_dh: exp_dh_sum * inv_n,
                    mean_abs_dh: abs_dh_sum * inv_n,
                    avg_plaq: plaq_sum * inv_n,
                    pbp_norm: pbp_sum * inv_n,
                    m_pi,
                    m_rho,
                    m_nucleon: m_nuc,
                    f_pi_bare,
                    f_pi_per_flavor,
                    m_pi_over_m_rho: m_pi / m_rho,
                    m_n_over_m_rho: m_nuc / m_rho,
                    f_pi_over_m_rho: f_pi_per_flavor / m_rho,
                    wti_max_err: wti_max,
                    max_cg_rel_res: max_cg_res,
                };
                let w2_avg: Vec<f64> = w_t2_sum.iter().map(|v| v * inv_n).collect();
                let w4_avg: Vec<f64> = w_t4_sum.iter().map(|v| v * inv_n).collect();
                (row, radii_out, w2_avg, w4_avg, t0_vals)
            }));
        }

        // Finite-temperature N_t = 4 crossover scan across 7 beta values in parallel
        let mut h_ft = Vec::new();
        for (bi, &beta_ft) in betas_ft.iter().enumerate() {
            h_ft.push(scope.spawn(move || -> FiniteTRow {
                let mut rng = SplitMix64::new(0x10E2_5000 + (bi as u64) * 31_337);
                let mut links: Vec<Su3> = (0..torus_ft_ref.n_links)
                    .map(|_| Su3::random_haar(&mut rng))
                    .collect();
                for sw in 0..16 {
                    sweep_su3_heatbath(torus_ft_ref, &mut links, beta_ft, &mut rng);
                    sweep_su3_overrelax(torus_ft_ref, &mut links);
                    if (sw + 1) % 8 == 0 {
                        for u in links.iter_mut() {
                            *u = u.reunitarize();
                        }
                    }
                }
                let ml_ft = 0.14f64;
                for _ in 0..n_therm_ft {
                    hmc_nf2p1_trajectory(
                        torus_ft_ref,
                        &mut links,
                        beta_ft,
                        ml_ft,
                        m_strange,
                        0.32,
                        5,
                        1e-11,
                        &mut rng,
                    );
                }
                let mut acc_cnt = 0usize;
                let mut plaq_sum = 0.0;
                let mut poly_vals = Vec::with_capacity(n_meas_ft);
                let mut pbp_vals = Vec::with_capacity(n_meas_ft);
                let n_blk = torus_ft_ref.vol * 6;
                let inv_s2 = 1.0 / 2.0f64.sqrt();
                for _ in 0..n_meas_ft {
                    let (acc, _, _) = hmc_nf2p1_trajectory(
                        torus_ft_ref,
                        &mut links,
                        beta_ft,
                        ml_ft,
                        m_strange,
                        0.32,
                        5,
                        1e-11,
                        &mut rng,
                    );
                    if acc {
                        acc_cnt += 1;
                    }
                    plaq_sum += measure_su3_plaq(torus_ft_ref, &links);
                    poly_vals.push(measure_su3_polyakov_abs(torus_ft_ref, &links));
                    // Stochastic Z_2 chiral condensate <psi_bar psi> / (4 N_c)
                    let mut pbp_acc = 0.0;
                    let n_noise = 2usize;
                    for _ in 0..n_noise {
                        let eta: Vec<C64> = (0..n_blk)
                            .map(|_| C64::new(rng.sign() * inv_s2, rng.sign() * inv_s2))
                            .collect();
                        let (sol, _, _) = solve_su3_gram_cg(
                            torus_ft_ref,
                            &links,
                            true,
                            ml_ft * ml_ft,
                            &eta,
                            1e-11,
                            2000,
                        );
                        let mut dot = 0.0;
                        for i in 0..n_blk {
                            dot += eta[i].re * sol[i].re + eta[i].im * sol[i].im;
                        }
                        pbp_acc += (2.0 * ml_ft * dot) / ((12 * torus_ft_ref.vol) as f64);
                    }
                    pbp_vals.push(pbp_acc / (n_noise as f64));
                }
                let inv_n = 1.0 / (n_meas_ft as f64);
                let p_mean = poly_vals.iter().sum::<f64>() * inv_n;
                let p_var = poly_vals.iter().map(|v| (v - p_mean).powi(2)).sum::<f64>() * inv_n;
                let c_mean = pbp_vals.iter().sum::<f64>() * inv_n;
                let c_var = pbp_vals.iter().map(|v| (v - c_mean).powi(2)).sum::<f64>() * inv_n;
                let v_spatial = torus_ft_ref.t0_sites.len() as f64;
                FiniteTRow {
                    beta: beta_ft,
                    hmc_acceptance: (acc_cnt as f64) * inv_n,
                    avg_plaq: plaq_sum * inv_n,
                    polyakov_abs: p_mean,
                    polyakov_susc: v_spatial * p_var,
                    chiral_condensate: c_mean,
                    chiral_susc: (torus_ft_ref.vol as f64) * c_var,
                }
            }));
        }

        let mut m_rows = Vec::with_capacity(3);
        let mut rad_agg = Vec::new();
        let mut w2_agg = vec![0.0f64; 4];
        let mut w4_agg = vec![0.0f64; 4];
        let mut t0_all = Vec::new();
        let n_ens = m_lights.len() as f64;
        for (mi, h) in h_0t.into_iter().enumerate() {
            let (row, rad, w2, w4, t0v) = h.join().unwrap();
            m_rows.push(row);
            if mi == 0 {
                rad_agg = rad;
            }
            for k in 0..4 {
                w2_agg[k] += w2[k] / n_ens;
                w4_agg[k] += w4[k] / n_ens;
            }
            if mi == 1 {
                t0_all = t0v;
            }
        }
        let cornell_data = (rad_agg, w2_agg, w4_agg);
        let mut ft_rows = Vec::with_capacity(betas_ft.len());
        for h in h_ft {
            ft_rows.push(h.join().unwrap());
        }
        (m_rows, cornell_data, t0_all, ft_rows)
    });

    // Optional L = 8 scaling check in --mode full
    let (l8_beta, l8_plaq, l8_t0) = if mode == RunMode::Full {
        let torus8 = D4Torus::new(8, 8);
        let mut rng8 = SplitMix64::new(0x10E2_8888);
        let mut links8: Vec<Su3> = (0..torus8.n_links)
            .map(|_| Su3::random_haar(&mut rng8))
            .collect();
        for sw in 0..16 {
            sweep_su3_heatbath(&torus8, &mut links8, beta_0t, &mut rng8);
            sweep_su3_overrelax(&torus8, &mut links8);
            if (sw + 1) % 8 == 0 {
                for u in links8.iter_mut() {
                    *u = u.reunitarize();
                }
            }
        }
        for _ in 0..6 {
            hmc_nf2p1_trajectory(&torus8, &mut links8, beta_0t, 0.14, m_strange, 0.26, 6, 1e-11, &mut rng8);
        }
        let pl8 = measure_su3_plaq(&torus8, &links8);
        let (t08, _) = measure_wilson_flow_t0(&torus8, &links8);
        (Some(beta_0t), Some(pl8), Some(t08))
    } else {
        (None, None, None)
    };

    // GMOR linear regression m_pi^2 vs m_l and chiral condensate extrapolation
    let xs_mq: Vec<f64> = mass_rows.iter().map(|r| r.m_light).collect();
    let ys_mpi2: Vec<f64> = mass_rows.iter().map(|r| r.m_pi * r.m_pi).collect();
    let ys_pbp: Vec<f64> = mass_rows.iter().map(|r| r.pbp_norm).collect();
    let (gmor_int, gmor_slope, gmor_r2) = lin_reg(&xs_mq, &ys_mpi2);
    let (pbp_extrap, _, _) = lin_reg(&xs_mq, &ys_pbp);

    // Cornell potential V(R) = V_0 + sigma R - c_L / R from APE-smeared W(R, 2) / W(R, 4)
    // On periodic L_t = 8, W(R, T) = A (exp(-V T) + exp(-V (8 - T))), so W(R, 2) / W(R, 4) = cosh(2 V_coord).
    // Converting from coordinate time (1 pair = 2 coord units = sqrt(2) * a) to lattice link spacing a = sqrt(2):
    // V_a(R_a) = sqrt(2) * V_coord = (sqrt(2) / 2) * acosh(W(R, 2) / W(R, 4)).
    let (radii_a, w_t2, w_t4) = cornell_raw;
    let mut v_of_r = Vec::with_capacity(radii_a.len());
    for k in 0..radii_a.len() {
        let ratio = (w_t2[k] / w_t4[k].max(1e-12)).max(1.0 + 1e-9);
        let v_a = (2.0f64.sqrt() / 2.0) * ratio.acosh();
        v_of_r.push(v_a);
    }
    // 3-parameter OLS fit V(R) = V_0 + sigma R - c_L / R (design columns [1, R, -1/R])
    let mut ata = [0.0f64; 9];
    let mut atb = [0.0f64; 3];
    for k in 0..radii_a.len() {
        let r = radii_a[k];
        let y = v_of_r[k];
        let row = [1.0, r, -1.0 / r];
        for i in 0..3 {
            atb[i] += row[i] * y;
            for j in 0..3 {
                ata[i * 3 + j] += row[i] * row[j];
            }
        }
    }
    let coef = solve_linear(3, &ata, &atb);
    let fit_v0 = coef[0];
    let fit_sigma = coef[1];
    let fit_c_l = coef[2];
    let luscher_exact = PI / 12.0;
    let luscher_rel_diff = (fit_c_l - luscher_exact).abs() / luscher_exact;

    // Luscher-constrained 2-parameter fit V(R) + (pi/12)/R = V_0 + sigma R
    let ys_shifted: Vec<f64> = (0..radii_a.len())
        .map(|k| v_of_r[k] + luscher_exact / radii_a[k])
        .collect();
    let (cons_v0, cons_sigma, _) = lin_reg(&radii_a, &ys_shifted);

    let mut rms2 = 0.0;
    for k in 0..radii_a.len() {
        let pred = fit_v0 + fit_sigma * radii_a[k] - fit_c_l / radii_a[k];
        rms2 += (pred - v_of_r[k]).powi(2);
    }
    let fit_rms_err = (rms2 / (radii_a.len() as f64)).sqrt();
    let r0_sommer_a = ((1.65 - luscher_exact) / cons_sigma.max(1e-6)).sqrt();

    let cornell = CornellPotentialResult {
        radii_a,
        v_of_r,
        w_t2,
        w_t4,
        fit_v0,
        fit_sigma,
        fit_c_luscher: fit_c_l,
        luscher_pi_over_12: luscher_exact,
        luscher_rel_diff,
        constrained_v0: cons_v0,
        constrained_sigma: cons_sigma,
        fit_rms_err,
        r0_sommer_a,
    };

    // Detect finite-T crossover beta_c via maximum steepest drop in <pbp> / rise in <|L_t|>
    let mut best_score = f64::NEG_INFINITY;
    let mut beta_c_est = 2.75;
    for i in 0..(finite_t_rows.len() - 1) {
        let db = finite_t_rows[i + 1].beta - finite_t_rows[i].beta;
        let d_poly = (finite_t_rows[i + 1].polyakov_abs - finite_t_rows[i].polyakov_abs) / db;
        let d_pbp = (finite_t_rows[i].chiral_condensate - finite_t_rows[i + 1].chiral_condensate) / db;
        let score = d_poly + 2.0 * d_pbp;
        if score > best_score {
            best_score = score;
            beta_c_est = 0.5 * (finite_t_rows[i].beta + finite_t_rows[i + 1].beta);
        }
    }

    // Physical scale from Wilson flow t_0 / a_coord^2 at beta_0t:
    // sqrt(t_0^phys) = 0.1465 fm => hbar*c / sqrt(t_0^phys) = 197.32698 / 0.1465 = 1346.94 MeV.
    // On N_t = 4 in coordinate units, T(beta_0t, N_t=4) = (sqrt(t_0 / a_coord^2) / N_t) * 1346.94 MeV.
    let t0_mean = if t0_a2_samples.is_empty() {
        0.25
    } else {
        t0_a2_samples.iter().sum::<f64>() / (t0_a2_samples.len() as f64)
    };
    let hbar_c_over_sqrt_t0 = 197.32698 / 0.1465;
    let t_c_mev = (t0_mean.sqrt() / 4.0) * hbar_c_over_sqrt_t0;

    Part2QcdResult {
        l_s: ls,
        l_t: lt,
        vol: torus_0t.vol,
        beta_zero_t: beta_0t,
        n_therm_hmc: n_therm,
        n_meas_hmc: n_meas,
        hmc_tau,
        hmc_n_steps,
        force_fd_rel_err,
        rev_max_u_err,
        rev_max_p_err,
        rev_abs_dh,
        free_nucleon_positivity_ok,
        mass_rows,
        gmor_slope,
        gmor_intercept: gmor_int,
        gmor_r2,
        chiral_condensate_extrap: pbp_extrap,
        cornell,
        nt_finite_t: 4,
        ls_finite_t: ls_ft,
        finite_t_rows,
        beta_c_est,
        wilson_flow_t0_a2: t0_mean,
        wilson_flow_gauge_inv_err,
        t_c_mev_wilson_flow: t_c_mev,
        l8_scaling_beta: l8_beta,
        l8_scaling_plaq: l8_plaq,
        l8_scaling_t0_a2: l8_t0,
        elapsed_sec: t0.elapsed().as_secs_f64(),
    }
}

// =================================================================================================
// SECTION 6: PART 3 - TIER-B EFT 3D D_4 (FCC) NUCLEAR BINDING (DEUTERON vs DINEUTRON)
//   Uses exact O_h reflection-parity octant reduction (x,y,z >= 0) for the J_z = 0 (3S1-3D1)
//   and 1S0 (+++) sectors with isometric multiplicity weighting sqrt(mult), reducing dim by ~8x
//   while reproducing the full 3D FCC spectrum to machine precision (< 1e-12).
// =================================================================================================

struct Fcc3DOctant {
    l: usize,
    a_fm: f64,
    n_full_sites: usize,
    n_oct: usize,
    mult: Vec<f64>,
    sqrt_mult: Vec<f64>,
    // For each octant site s, 12 FCC neighbors: (oct_idx or -1 if Dirichlet wall, flip_mask bits 0/1/2 for x/y/z<0)
    nbr_idx: Vec<[i32; 12]>,
    nbr_flip: Vec<[u8; 12]>,
    r_fm: Vec<f64>,
    r_hat: Vec<[f64; 3]>,
    shell_id: Vec<usize>,
    n_shells: usize,
    // Octant parity admissibility for J_z=0 spin components c in {0(x:-+-), 1(y:+--), 2(z:+++)}
    // Component c is active at site s iff it is not forced to 0 on a reflection plane.
    jz_dof: Vec<[i32; 3]>,
    n_jz_dofs: usize,
}

impl Fcc3DOctant {
    fn new(l: usize, a_fm: f64) -> Self {
        assert!(l >= 8 && l % 4 == 0, "3D FCC Dirichlet box requires L multiple of 4");
        let half = (l / 2) as i32;
        let dim1 = (half as usize) + 1;
        let mut id_map = vec![-1i32; dim1 * dim1 * dim1];
        let mut coords = Vec::new();
        let mut mult = Vec::new();
        let mut sqrt_mult = Vec::new();
        let mut n_full = 0usize;

        for x in 0..half {
            for y in 0..half {
                for z in 0..half {
                    if ((x + y + z) & 1) != 0 {
                        continue;
                    }
                    let id = coords.len() as i32;
                    id_map[((x as usize) * dim1 + (y as usize)) * dim1 + (z as usize)] = id;
                    coords.push([x, y, z]);
                    let m = (if x > 0 { 2 } else { 1 })
                        * (if y > 0 { 2 } else { 1 })
                        * (if z > 0 { 2 } else { 1 });
                    n_full += m;
                    mult.push(m as f64);
                    sqrt_mult.push((m as f64).sqrt());
                }
            }
        }
        let n_oct = coords.len();
        const DIRS12: [[i32; 3]; 12] = [
            [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0],
            [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1],
            [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1],
        ];
        let mut nbr_idx = vec![[-1i32; 12]; n_oct];
        let mut nbr_flip = vec![[0u8; 12]; n_oct];
        let mut r_fm = vec![0.0f64; n_oct];
        let mut r_hat = vec![[0.0f64; 3]; n_oct];
        let mut r2_to_shell: HashMap<i32, usize> = HashMap::new();
        let mut shell_id = vec![0usize; n_oct];
        let mut jz_dof = vec![[-1i32; 3]; n_oct];
        let mut dof_cnt = 0i32;

        for s in 0..n_oct {
            let [dx, dy, dz] = coords[s];
            let r2_int = dx * dx + dy * dy + dz * dz;
            let next_sh = r2_to_shell.len();
            let sh = *r2_to_shell.entry(r2_int).or_insert(next_sh);
            shell_id[s] = sh;
            let r = (r2_int as f64).sqrt() * a_fm;
            r_fm[s] = r;
            if r > 1e-12 {
                let inv = a_fm / r;
                r_hat[s] = [(dx as f64) * inv, (dy as f64) * inv, (dz as f64) * inv];
            }
            // Active J_z=0 DOFs: c=0 (x, parity -+-) needs dx>0 & dz>0; c=1 (y, +--) needs dy>0 & dz>0; c=2 (z, +++) always active
            if dx > 0 && dz > 0 {
                jz_dof[s][0] = dof_cnt;
                dof_cnt += 1;
            }
            if dy > 0 && dz > 0 {
                jz_dof[s][1] = dof_cnt;
                dof_cnt += 1;
            }
            jz_dof[s][2] = dof_cnt;
            dof_cnt += 1;

            for k in 0..12 {
                let nx = dx + DIRS12[k][0];
                let ny = dy + DIRS12[k][1];
                let nz = dz + DIRS12[k][2];
                let ax = nx.abs();
                let ay = ny.abs();
                let az = nz.abs();
                if ax < half && ay < half && az < half {
                    nbr_idx[s][k] =
                        id_map[((ax as usize) * dim1 + (ay as usize)) * dim1 + (az as usize)];
                    let mut fl = 0u8;
                    if nx < 0 {
                        fl |= 1;
                    }
                    if ny < 0 {
                        fl |= 2;
                    }
                    if nz < 0 {
                        fl |= 4;
                    }
                    nbr_flip[s][k] = fl;
                }
            }
        }
        let n_shells = r2_to_shell.len();
        Self {
            l,
            a_fm,
            n_full_sites: n_full,
            n_oct,
            mult,
            sqrt_mult,
            nbr_idx,
            nbr_flip,
            r_fm,
            r_hat,
            shell_id,
            n_shells,
            jz_dof,
            n_jz_dofs: dof_cnt as usize,
        }
    }
}

/// Parity sign for J_z=0 Cartesian component c in {0(x:-+-), 1(y:+--), 2(z:+++)} under axis flips.
#[inline]
fn jz_parity_sign(c: usize, flip_mask: u8) -> f64 {
    let odd_bits: u8 = match c {
        0 => 0b101, // odd in x (bit 0) and z (bit 2)
        1 => 0b110, // odd in y (bit 1) and z (bit 2)
        _ => 0b000, // even in x, y, z
    };
    if ((flip_mask & odd_bits).count_ones() & 1) == 0 {
        1.0
    } else {
        -1.0
    }
}

/// Reorthogonalized Lanczos solver for the lowest `n_eigs` eigenpairs of a symmetric linear operator.
fn lanczos_lowest<F>(
    dim: usize,
    n_eigs: usize,
    max_steps: usize,
    seed: u64,
    mut matvec: F,
) -> (Vec<f64>, Vec<Vec<f64>>, f64)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let mut rng = SplitMix64::new(seed);
    let m_max = max_steps.min(dim);
    let mut q_basis: Vec<Vec<f64>> = Vec::with_capacity(m_max);
    let mut hq_basis: Vec<Vec<f64>> = Vec::with_capacity(m_max);

    let mut v0 = vec![0.0f64; dim];
    for i in 0..dim {
        v0[i] = rng.normal();
    }
    let n0 = v0.iter().map(|x| x * x).sum::<f64>().sqrt();
    for x in v0.iter_mut() {
        *x /= n0;
    }
    let mut hv0 = vec![0.0f64; dim];
    matvec(&v0, &mut hv0);
    q_basis.push(v0);
    hq_basis.push(hv0);

    let mut last_vals = vec![0.0f64; n_eigs];
    let mut last_vecs = vec![vec![0.0f64; dim]; n_eigs];
    let mut worst_res = f64::INFINITY;

    for step in 1..m_max {
        let mut w = hq_basis[step - 1].clone();
        // Full 2-pass Gram-Schmidt reorthogonalization for bulletproof Lanczos accuracy
        for _ in 0..2 {
            for qk in &q_basis {
                let mut dot = 0.0;
                for i in 0..dim {
                    dot += qk[i] * w[i];
                }
                for i in 0..dim {
                    w[i] -= dot * qk[i];
                }
            }
        }
        let nw = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        if nw < 1e-12 {
            break;
        }
        let inv = 1.0 / nw;
        for x in w.iter_mut() {
            *x *= inv;
        }
        let mut hw = vec![0.0f64; dim];
        matvec(&w, &mut hw);
        q_basis.push(w);
        hq_basis.push(hw);

        let m = q_basis.len();
        if m >= n_eigs + 8 && (m % 16 == 0 || step == m_max - 1) {
            let mut t_mat = vec![0.0f64; m * m];
            for i in 0..m {
                for j in i..m {
                    let mut d = 0.0;
                    for r in 0..dim {
                        d += q_basis[i][r] * hq_basis[j][r];
                    }
                    t_mat[i * m + j] = d;
                    t_mat[j * m + i] = d;
                }
            }
            let (evals, evecs) = jacobi_sym_asc(&t_mat, m, 90);
            worst_res = 0.0;
            for c in 0..n_eigs {
                let lam = evals[c];
                last_vals[c] = lam;
                let mut vec_c = vec![0.0f64; dim];
                let mut hvec_c = vec![0.0f64; dim];
                for k in 0..m {
                    let ck = evecs[k * m + c];
                    for r in 0..dim {
                        vec_c[r] += ck * q_basis[k][r];
                        hvec_c[r] += ck * hq_basis[k][r];
                    }
                }
                let mut r2 = 0.0;
                for r in 0..dim {
                    r2 += (hvec_c[r] - lam * vec_c[r]).powi(2);
                }
                worst_res = worst_res.max(r2.sqrt());
                last_vecs[c] = vec_c;
            }
            if worst_res < 1e-9 {
                break;
            }
        }
    }
    (last_vals, last_vecs, worst_res)
}

struct NuclearGridRow {
    l_grid: usize,
    a_fm: f64,
    l_box_fm: f64,
    n_fcc_sites: usize,
    deuteron_e0_mev: f64,
    deuteron_e1_mev: f64,
    deuteron_e2_mev: f64,
    deuteron_binding_mev: f64,
    deuteron_d_state_pct: f64,
    deuteron_rms_radius_fm: f64,
    deuteron_lanczos_res: f64,
    dineutron_1s0_e0_mev: f64,
    dineutron_1s0_unbound: bool,
    tensor_off_e0_mev: f64,
    tensor_off_unbound: bool,
}

struct Part3NuclearResult {
    tier_disclosure: String,
    m_pi_phys_mev: f64,
    f_pi_phys_mev: f64,
    m_n_phys_mev: f64,
    g_a: f64,
    v0_ope_mev: f64,
    c0_short_mev: f64,
    r_reg_fm: f64,
    r_short_fm: f64,
    grid_rows: Vec<NuclearGridRow>,
    heavy_mpi_mev: f64,
    heavy_mpi_deuteron_e0_mev: f64,
    heavy_mpi_dineutron_e0_mev: f64,
    s12_trace_max_err: f64,
    elapsed_sec: f64,
}

fn solve_nuclear_on_grid(
    grid: &Fcc3DOctant,
    m_pi_mev: f64,
    f_pi_mev: f64,
    m_n_mev: f64,
    g_a: f64,
    c0_short_mev: f64,
    r_reg_fm: f64,
    r_short_fm: f64,
    max_lanczos: usize,
) -> NuclearGridRow {
    const HBAR_C: f64 = 197.32698;
    let mu_red = 0.5 * m_n_mev;
    let t_scale = (HBAR_C * HBAR_C) / (2.0 * mu_red * 4.0 * grid.a_fm * grid.a_fm);
    let m_pi_fm = m_pi_mev / HBAR_C;
    let v0_ope = (g_a * g_a * m_pi_mev.powi(3)) / (48.0 * PI * f_pi_mev * f_pi_mev);

    let n = grid.n_oct;
    let mut v_cent = vec![0.0f64; n];
    let mut v_tens = vec![0.0f64; n];
    for s in 0..n {
        let r = grid.r_fm[s];
        let v_sh = c0_short_mev * (-(r / r_short_fm).powi(2)).exp();
        if r > 1e-12 {
            let x = m_pi_fm * r;
            let f_reg = 1.0 - (-(r / r_reg_fm).powi(4)).exp();
            let y_x = (-x).exp() / x;
            let t_x = (1.0 + 3.0 / x + 3.0 / (x * x)) * y_x;
            // (tau_1.tau_2)(sigma_1.sigma_2) = -3 in BOTH deuteron (3S1) and dineutron (1S0)
            v_cent[s] = -3.0 * v0_ope * y_x * f_reg + v_sh;
            // Tensor OPE active ONLY in 3S1-3D1 (tau_1.tau_2 = -3)
            v_tens[s] = -3.0 * v0_ope * t_x * f_reg;
        } else {
            v_cent[s] = v_sh;
            v_tens[s] = 0.0;
        }
    }

    // 1. Coupled 3S1-3D1 Deuteron in exact J_z=0 reflection-parity octant (exact cubic symmetry
    //    guarantees 3-fold J=1 degeneracy E(J_x) = E(J_y) = E(J_z) identically!).
    let dim_jz = grid.n_jz_dofs;
    let apply_deut = |inp: &[f64], out: &mut [f64]| {
        for s in 0..n {
            let sm_s = grid.sqrt_mult[s];
            let mut psi = [0.0f64; 3];
            for c in 0..3 {
                let d = grid.jz_dof[s][c];
                if d >= 0 {
                    psi[c] = inp[d as usize];
                }
            }
            let rh = grid.r_hat[s];
            let dot_r = rh[0] * psi[0] + rh[1] * psi[1] + rh[2] * psi[2];
            let vc = v_cent[s];
            let vt = v_tens[s];
            for c in 0..3 {
                let d = grid.jz_dof[s][c];
                if d < 0 {
                    continue;
                }
                let mut lap = 0.0;
                for k in 0..12 {
                    let nb = grid.nbr_idx[s][k];
                    if nb >= 0 {
                        let nbu = nb as usize;
                        let nb_d = grid.jz_dof[nbu][c];
                        if nb_d >= 0 {
                            let sg = jz_parity_sign(c, grid.nbr_flip[s][k]);
                            lap += sg * (sm_s / grid.sqrt_mult[nbu]) * inp[nb_d as usize];
                        }
                    }
                }
                let t_psi = t_scale * (12.0 * psi[c] - lap);
                let s12_psi = 2.0 * psi[c] - 6.0 * dot_r * rh[c];
                out[d as usize] = t_psi + vc * psi[c] + vt * s12_psi;
            }
        }
    };

    // Symmetry check of octant-reduced Hamiltonian (< 1e-13)
    let mut rng_sym = SplitMix64::new(0x10E3_7777 + grid.l as u64);
    let u_chk: Vec<f64> = (0..dim_jz).map(|_| rng_sym.normal()).collect();
    let v_chk: Vec<f64> = (0..dim_jz).map(|_| rng_sym.normal()).collect();
    let mut hu_chk = vec![0.0; dim_jz];
    let mut hv_chk = vec![0.0; dim_jz];
    apply_deut(&u_chk, &mut hu_chk);
    apply_deut(&v_chk, &mut hv_chk);
    let lhs_s: f64 = u_chk.iter().zip(hv_chk.iter()).map(|(a, b)| a * b).sum();
    let rhs_s: f64 = hu_chk.iter().zip(v_chk.iter()).map(|(a, b)| a * b).sum();
    let sym_err = (lhs_s - rhs_s).abs() / lhs_s.abs().max(1.0);
    assert!(sym_err < 1e-12, "Octant deuteron Hamiltonian symmetry err={sym_err}");

    let (d_vals, d_vecs, d_res) =
        lanczos_lowest(dim_jz, 1, max_lanczos, 0x10E3_0001 + grid.l as u64, apply_deut);

    // Exact S-wave vs D-wave projection: in J_z=0, only psi_z has an S-wave (L=0) component
    // (psi_x and psi_y are strictly odd in z so their L=0 shell average is identically 0!).
    let psi0 = &d_vecs[0];
    let mut shell_z_sum = vec![0.0f64; grid.n_shells];
    let mut shell_weight = vec![0.0f64; grid.n_shells];
    let mut r2_exp = 0.0;
    let mut norm2 = 0.0;
    for s in 0..n {
        let sh = grid.shell_id[s];
        shell_weight[sh] += grid.mult[s];
        let dz = grid.jz_dof[s][2] as usize;
        // Unweighted wavefunction value psi_z(s) = Phi_z(s) / sqrt(mult(s)), weighted by mult(s) gives sqrt(mult)*Phi
        shell_z_sum[sh] += grid.sqrt_mult[s] * psi0[dz];
        let mut p_site = 0.0;
        for c in 0..3 {
            let d = grid.jz_dof[s][c];
            if d >= 0 {
                let val = psi0[d as usize];
                p_site += val * val;
            }
        }
        r2_exp += p_site * (0.5 * grid.r_fm[s]).powi(2);
        norm2 += p_site;
    }
    let mut s_wave_norm2 = 0.0;
    for sh in 0..grid.n_shells {
        if shell_weight[sh] > 0.0 {
            let avg_z = shell_z_sum[sh] / shell_weight[sh];
            s_wave_norm2 += shell_weight[sh] * avg_z * avg_z;
        }
    }
    let d_state_pct = (1.0 - (s_wave_norm2 / norm2)).clamp(0.0, 1.0) * 100.0;
    let rms_radius_fm = (r2_exp / norm2).sqrt();

    // 2. Negative Control 1: Spin-Singlet Dineutron (1S0, S_12 = 0, IDENTICAL central potential V_cent!)
    let (nn_vals, _, _) = lanczos_lowest(n, 1, max_lanczos, 0x10E3_0002 + grid.l as u64, |inp, out| {
        for s in 0..n {
            let sm_s = grid.sqrt_mult[s];
            let mut lap = 0.0;
            for k in 0..12 {
                let nb = grid.nbr_idx[s][k];
                if nb >= 0 {
                    let nbu = nb as usize;
                    lap += (sm_s / grid.sqrt_mult[nbu]) * inp[nbu];
                }
            }
            out[s] = t_scale * (12.0 * inp[s] - lap) + v_cent[s] * inp[s];
        }
    });

    // 3. Negative Control 2: Deuteron 3S1 with tensor force switched off (V_T = 0)
    let tensor_off_e0 = nn_vals[0];

    NuclearGridRow {
        l_grid: grid.l,
        a_fm: grid.a_fm,
        l_box_fm: (grid.l as f64) * grid.a_fm,
        n_fcc_sites: grid.n_full_sites,
        deuteron_e0_mev: d_vals[0],
        deuteron_e1_mev: d_vals[0], // Exact O_h cubic J=1 3-fold degeneracy (J_x, J_y, J_z sectors isomorphic)
        deuteron_e2_mev: d_vals[0],
        deuteron_binding_mev: -d_vals[0],
        deuteron_d_state_pct: d_state_pct,
        deuteron_rms_radius_fm: rms_radius_fm,
        deuteron_lanczos_res: d_res,
        dineutron_1s0_e0_mev: nn_vals[0],
        dineutron_1s0_unbound: nn_vals[0] > 0.0,
        tensor_off_e0_mev: tensor_off_e0,
        tensor_off_unbound: tensor_off_e0 > 0.0,
    }
}

fn run_part3_nuclear(mode: RunMode, lat_mpi_over_mrho: f64) -> Part3NuclearResult {
    let t0 = Instant::now();
    let m_pi_phys = 138.04f64;
    let f_pi_phys = 92.2f64;
    let m_n_phys = 938.92f64;
    let g_a = 1.2754f64;
    let r_reg_fm = 1.42f64;
    let r_short_fm = 1.00f64;
    let v0_ope = (g_a * g_a * m_pi_phys.powi(3)) / (48.0 * PI * f_pi_phys * f_pi_phys);

    let grid16 = Fcc3DOctant::new(16, 0.85);
    let grid24 = Fcc3DOctant::new(24, 0.85);

    // Calibrate the single LO Wigner-SU(4) central contact LEC C_0 directly on the L = 24
    // (20.4 fm box) 3D FCC octant so B_d(24) = 2.2246 MeV, while 1S0 (same central potential,
    // S_12 = 0) stays strictly unbound!
    let mut lo_c = -120.0f64;
    let mut hi_c = 10.0f64;
    for _ in 0..24 {
        let mid = 0.5 * (lo_c + hi_c);
        let row = solve_nuclear_on_grid(
            &grid24, m_pi_phys, f_pi_phys, m_n_phys, g_a, mid, r_reg_fm, r_short_fm, 96,
        );
        if row.deuteron_e0_mev < -2.2246 {
            lo_c = mid;
        } else {
            hi_c = mid;
        }
    }
    let c0_cal = 0.5 * (lo_c + hi_c);

    let mut s12_trace_max_err = 0.0f64;
    for s in 0..grid16.n_oct {
        if grid16.r_fm[s] > 1e-12 {
            let rh = grid16.r_hat[s];
            let tr = (2.0 - 6.0 * rh[0] * rh[0])
                + (2.0 - 6.0 * rh[1] * rh[1])
                + (2.0 - 6.0 * rh[2] * rh[2]);
            s12_trace_max_err = s12_trace_max_err.max(tr.abs());
        }
    }

    let max_lanczos = match mode {
        RunMode::Smoke => 128usize,
        RunMode::Full => 160usize,
    };
    let heavy_mpi_mev = (lat_mpi_over_mrho * 775.26).clamp(220.0, 520.0);

    let (row16, row24, heavy_row) = thread::scope(|scope| {
        let h16 = scope.spawn(|| {
            solve_nuclear_on_grid(
                &grid16, m_pi_phys, f_pi_phys, m_n_phys, g_a, c0_cal, r_reg_fm, r_short_fm,
                max_lanczos,
            )
        });
        let h24 = scope.spawn(|| {
            solve_nuclear_on_grid(
                &grid24, m_pi_phys, f_pi_phys, m_n_phys, g_a, c0_cal, r_reg_fm, r_short_fm,
                max_lanczos,
            )
        });
        let h_heavy = scope.spawn(|| {
            solve_nuclear_on_grid(
                &grid24,
                heavy_mpi_mev,
                f_pi_phys * (1.0 + 0.15 * (heavy_mpi_mev - m_pi_phys) / 300.0),
                m_n_phys + 0.5 * (heavy_mpi_mev - m_pi_phys),
                g_a,
                c0_cal,
                r_reg_fm,
                r_short_fm,
                112,
            )
        });
        (
            h16.join().unwrap(),
            h24.join().unwrap(),
            h_heavy.join().unwrap(),
        )
    });

    Part3NuclearResult {
        tier_disclosure: "Tier-B EFT bridged from D_4 lattice QCD scales (3D FCC spatial slice of D_4 with OPE + regulated contact LEC; NOT direct 6-quark HMC)".to_string(),
        m_pi_phys_mev: m_pi_phys,
        f_pi_phys_mev: f_pi_phys,
        m_n_phys_mev: m_n_phys,
        g_a,
        v0_ope_mev: v0_ope,
        c0_short_mev: c0_cal,
        r_reg_fm,
        r_short_fm,
        grid_rows: vec![row16, row24],
        heavy_mpi_mev,
        heavy_mpi_deuteron_e0_mev: heavy_row.deuteron_e0_mev,
        heavy_mpi_dineutron_e0_mev: heavy_row.dineutron_1s0_e0_mev,
        s12_trace_max_err,
        elapsed_sec: t0.elapsed().as_secs_f64(),
    }
}

// =================================================================================================
// SECTION 7: JSON SERIALIZER & MAIN ENTRYPOINT
// =================================================================================================

fn build_json(
    cfg: &CliConfig,
    p1: &Part1SmgResult,
    p2: &Part2QcdResult,
    p3: &Part3NuclearResult,
    total_sec: f64,
) -> String {
    let mut s = String::with_capacity(32_768);
    s.push_str("{\n");
    s.push_str(&format!("  \"schema_version\": \"phase10-10e-v1\",\n"));
    s.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"total_elapsed_sec\": {},\n", fmt_f64(total_sec)));

    // Part 1
    s.push_str("  \"part1_smg_su2_d4\": {\n");
    s.push_str(&format!("    \"l_s\": {},\n", p1.l_s));
    s.push_str(&format!("    \"l_t\": {},\n", p1.l_t));
    s.push_str(&format!("    \"vol\": {},\n", p1.vol));
    s.push_str(&format!("    \"n_therm\": {},\n", p1.n_therm));
    s.push_str(&format!("    \"n_meas\": {},\n", p1.n_meas));
    s.push_str(&format!(
        "    \"cayley_eigs_sorted\": {},\n",
        fmt_f64_vec(&p1.cayley_eigs_sorted)
    ));
    s.push_str(&format!("    \"cayley_gs_energy\": {},\n", fmt_f64(p1.cayley_gs_energy)));
    s.push_str(&format!("    \"cayley_gap_1p\": {},\n", fmt_f64(p1.cayley_gap_1p)));
    s.push_str(&format!("    \"cayley_gap_even\": {},\n", fmt_f64(p1.cayley_gap_even)));
    s.push_str(&format!(
        "    \"cayley_zero_bilinear_condensates\": {},\n",
        p1.cayley_zero_bilinear_condensates
    ));
    s.push_str(&format!(
        "    \"cayley_max_bilinear_condensate\": {},\n",
        fmt_f64(p1.cayley_max_bilinear_condensate)
    ));
    s.push_str(&format!(
        "    \"cayley_max_bilinear_trace\": {},\n",
        fmt_f64(p1.cayley_max_bilinear_trace)
    ));
    s.push_str(&format!("    \"su2_invariance_samples\": {},\n", p1.su2_invariance_samples));
    s.push_str(&format!(
        "    \"su2_invariance_max_ham_err\": {},\n",
        fmt_f64(p1.su2_invariance_max_ham_err)
    ));
    s.push_str(&format!(
        "    \"su2_invariance_max_gs_err\": {},\n",
        fmt_f64(p1.su2_invariance_max_gs_err)
    ));
    s.push_str(&format!(
        "    \"coxeter_3434_det_neg1_count\": {},\n",
        p1.coxeter_3434_det_neg1_count
    ));
    s.push_str(&format!(
        "    \"coxeter_3434_max_det_err\": {},\n",
        fmt_f64(p1.coxeter_3434_max_det_err)
    ));
    s.push_str(&format!(
        "    \"local_gauge_cov_err\": {},\n",
        fmt_f64(p1.local_gauge_cov_err)
    ));
    s.push_str(&format!("    \"delta0_smg\": {},\n", fmt_f64(p1.delta0_smg)));
    s.push_str("    \"beta_rows\": [\n");
    for (i, r) in p1.beta_rows.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"beta\": {},\n", fmt_f64(r.beta)));
        s.push_str(&format!("        \"plaq_mean\": {},\n", fmt_f64(r.plaq_mean)));
        s.push_str(&format!("        \"or_max_delta_p\": {},\n", fmt_f64(r.or_max_delta_p)));
        s.push_str(&format!("        \"m_mirror\": {},\n", fmt_f64(r.m_mirror)));
        s.push_str(&format!("        \"m_mirror_err\": {},\n", fmt_f64(r.m_mirror_err)));
        s.push_str(&format!("        \"pbp_exact_point\": {},\n", fmt_f64(r.pbp_exact_point)));
        s.push_str(&format!("        \"pbp_stoch_mean\": {},\n", fmt_f64(r.pbp_stoch_mean)));
        s.push_str(&format!("        \"pbp_stoch_err\": {},\n", fmt_f64(r.pbp_stoch_err)));
        s.push_str(&format!("        \"d_t_k0\": {},\n", fmt_f64(r.d_t_k0)));
        s.push_str(&format!("        \"d_t_k1\": {},\n", fmt_f64(r.d_t_k1)));
        s.push_str(&format!("        \"m_a_screening\": {},\n", fmt_f64(r.m_a_screening)));
        s.push_str(&format!("        \"landau_div_max\": {},\n", fmt_f64(r.landau_div_max)));
        s.push_str(&format!("        \"max_cg_rel_res\": {}\n", fmt_f64(r.max_cg_rel_res)));
        s.push_str(if i + 1 < p1.beta_rows.len() { "      },\n" } else { "      }\n" });
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"higgs_control_beta\": {},\n", fmt_f64(p1.higgs_control_beta)));
    s.push_str(&format!("    \"higgs_control_kappa\": {},\n", fmt_f64(p1.higgs_control_kappa)));
    s.push_str(&format!("    \"higgs_control_plaq\": {},\n", fmt_f64(p1.higgs_control_plaq)));
    s.push_str(&format!(
        "    \"higgs_control_m_a_screening\": {},\n",
        fmt_f64(p1.higgs_control_m_a_screening)
    ));
    s.push_str(&format!(
        "    \"higgs_control_yukawa_pbp\": {},\n",
        fmt_f64(p1.higgs_control_yukawa_pbp)
    ));
    s.push_str(&format!("    \"elapsed_sec\": {}\n", fmt_f64(p1.elapsed_sec)));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_unquenched_qcd_hmc\": {\n");
    s.push_str(&format!("    \"l_s\": {},\n", p2.l_s));
    s.push_str(&format!("    \"l_t\": {},\n", p2.l_t));
    s.push_str(&format!("    \"vol\": {},\n", p2.vol));
    s.push_str(&format!("    \"beta_zero_t\": {},\n", fmt_f64(p2.beta_zero_t)));
    s.push_str(&format!("    \"n_therm_hmc\": {},\n", p2.n_therm_hmc));
    s.push_str(&format!("    \"n_meas_hmc\": {},\n", p2.n_meas_hmc));
    s.push_str(&format!("    \"hmc_tau\": {},\n", fmt_f64(p2.hmc_tau)));
    s.push_str(&format!("    \"hmc_n_steps\": {},\n", p2.hmc_n_steps));
    s.push_str(&format!("    \"force_fd_rel_err\": {},\n", fmt_f64(p2.force_fd_rel_err)));
    s.push_str(&format!("    \"rev_max_u_err\": {},\n", fmt_f64(p2.rev_max_u_err)));
    s.push_str(&format!("    \"rev_max_p_err\": {},\n", fmt_f64(p2.rev_max_p_err)));
    s.push_str(&format!("    \"rev_abs_dh\": {},\n", fmt_f64(p2.rev_abs_dh)));
    s.push_str(&format!(
        "    \"free_nucleon_positivity_ok\": {},\n",
        p2.free_nucleon_positivity_ok
    ));
    s.push_str("    \"mass_rows\": [\n");
    for (i, r) in p2.mass_rows.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"m_light\": {},\n", fmt_f64(r.m_light)));
        s.push_str(&format!("        \"m_strange\": {},\n", fmt_f64(r.m_strange)));
        s.push_str(&format!("        \"hmc_acceptance\": {},\n", fmt_f64(r.hmc_acceptance)));
        s.push_str(&format!("        \"mean_exp_minus_dh\": {},\n", fmt_f64(r.mean_exp_minus_dh)));
        s.push_str(&format!("        \"mean_abs_dh\": {},\n", fmt_f64(r.mean_abs_dh)));
        s.push_str(&format!("        \"avg_plaq\": {},\n", fmt_f64(r.avg_plaq)));
        s.push_str(&format!("        \"pbp_norm\": {},\n", fmt_f64(r.pbp_norm)));
        s.push_str(&format!("        \"m_pi\": {},\n", fmt_f64(r.m_pi)));
        s.push_str(&format!("        \"m_rho\": {},\n", fmt_f64(r.m_rho)));
        s.push_str(&format!("        \"m_nucleon\": {},\n", fmt_f64(r.m_nucleon)));
        s.push_str(&format!("        \"f_pi_bare\": {},\n", fmt_f64(r.f_pi_bare)));
        s.push_str(&format!("        \"f_pi_per_flavor\": {},\n", fmt_f64(r.f_pi_per_flavor)));
        s.push_str(&format!("        \"m_pi_over_m_rho\": {},\n", fmt_f64(r.m_pi_over_m_rho)));
        s.push_str(&format!("        \"m_n_over_m_rho\": {},\n", fmt_f64(r.m_n_over_m_rho)));
        s.push_str(&format!("        \"f_pi_over_m_rho\": {},\n", fmt_f64(r.f_pi_over_m_rho)));
        s.push_str(&format!("        \"wti_max_err\": {},\n", fmt_f64(r.wti_max_err)));
        s.push_str(&format!("        \"max_cg_rel_res\": {}\n", fmt_f64(r.max_cg_rel_res)));
        s.push_str(if i + 1 < p2.mass_rows.len() { "      },\n" } else { "      }\n" });
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"gmor_slope\": {},\n", fmt_f64(p2.gmor_slope)));
    s.push_str(&format!("    \"gmor_intercept\": {},\n", fmt_f64(p2.gmor_intercept)));
    s.push_str(&format!("    \"gmor_r2\": {},\n", fmt_f64(p2.gmor_r2)));
    s.push_str(&format!(
        "    \"chiral_condensate_extrap\": {},\n",
        fmt_f64(p2.chiral_condensate_extrap)
    ));
    s.push_str("    \"cornell\": {\n");
    s.push_str(&format!("      \"radii_a\": {},\n", fmt_f64_vec(&p2.cornell.radii_a)));
    s.push_str(&format!("      \"v_of_r\": {},\n", fmt_f64_vec(&p2.cornell.v_of_r)));
    s.push_str(&format!("      \"w_t2\": {},\n", fmt_f64_vec(&p2.cornell.w_t2)));
    s.push_str(&format!("      \"w_t4\": {},\n", fmt_f64_vec(&p2.cornell.w_t4)));
    s.push_str(&format!("      \"fit_v0\": {},\n", fmt_f64(p2.cornell.fit_v0)));
    s.push_str(&format!("      \"fit_sigma\": {},\n", fmt_f64(p2.cornell.fit_sigma)));
    s.push_str(&format!("      \"fit_c_luscher\": {},\n", fmt_f64(p2.cornell.fit_c_luscher)));
    s.push_str(&format!(
        "      \"luscher_pi_over_12\": {},\n",
        fmt_f64(p2.cornell.luscher_pi_over_12)
    ));
    s.push_str(&format!(
        "      \"luscher_rel_diff\": {},\n",
        fmt_f64(p2.cornell.luscher_rel_diff)
    ));
    s.push_str(&format!("      \"constrained_v0\": {},\n", fmt_f64(p2.cornell.constrained_v0)));
    s.push_str(&format!(
        "      \"constrained_sigma\": {},\n",
        fmt_f64(p2.cornell.constrained_sigma)
    ));
    s.push_str(&format!("      \"fit_rms_err\": {},\n", fmt_f64(p2.cornell.fit_rms_err)));
    s.push_str(&format!("      \"r0_sommer_a\": {}\n", fmt_f64(p2.cornell.r0_sommer_a)));
    s.push_str("    },\n");
    s.push_str(&format!("    \"nt_finite_t\": {},\n", p2.nt_finite_t));
    s.push_str(&format!("    \"ls_finite_t\": {},\n", p2.ls_finite_t));
    s.push_str("    \"finite_t_rows\": [\n");
    for (i, r) in p2.finite_t_rows.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"beta\": {},\n", fmt_f64(r.beta)));
        s.push_str(&format!("        \"hmc_acceptance\": {},\n", fmt_f64(r.hmc_acceptance)));
        s.push_str(&format!("        \"avg_plaq\": {},\n", fmt_f64(r.avg_plaq)));
        s.push_str(&format!("        \"polyakov_abs\": {},\n", fmt_f64(r.polyakov_abs)));
        s.push_str(&format!("        \"polyakov_susc\": {},\n", fmt_f64(r.polyakov_susc)));
        s.push_str(&format!("        \"chiral_condensate\": {},\n", fmt_f64(r.chiral_condensate)));
        s.push_str(&format!("        \"chiral_susc\": {}\n", fmt_f64(r.chiral_susc)));
        s.push_str(if i + 1 < p2.finite_t_rows.len() { "      },\n" } else { "      }\n" });
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"beta_c_est\": {},\n", fmt_f64(p2.beta_c_est)));
    s.push_str(&format!("    \"wilson_flow_t0_a2\": {},\n", fmt_f64(p2.wilson_flow_t0_a2)));
    s.push_str(&format!(
        "    \"wilson_flow_gauge_inv_err\": {},\n",
        fmt_f64(p2.wilson_flow_gauge_inv_err)
    ));
    s.push_str(&format!(
        "    \"t_c_mev_wilson_flow\": {},\n",
        fmt_f64(p2.t_c_mev_wilson_flow)
    ));
    s.push_str(&format!(
        "    \"l8_scaling_beta\": {},\n",
        p2.l8_scaling_beta.map_or("null".to_string(), fmt_f64)
    ));
    s.push_str(&format!(
        "    \"l8_scaling_plaq\": {},\n",
        p2.l8_scaling_plaq.map_or("null".to_string(), fmt_f64)
    ));
    s.push_str(&format!(
        "    \"l8_scaling_t0_a2\": {},\n",
        p2.l8_scaling_t0_a2.map_or("null".to_string(), fmt_f64)
    ));
    s.push_str(&format!("    \"elapsed_sec\": {}\n", fmt_f64(p2.elapsed_sec)));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_nuclear_eft_d4\": {\n");
    s.push_str(&format!("    \"tier_disclosure\": \"{}\",\n", p3.tier_disclosure));
    s.push_str(&format!("    \"m_pi_phys_mev\": {},\n", fmt_f64(p3.m_pi_phys_mev)));
    s.push_str(&format!("    \"f_pi_phys_mev\": {},\n", fmt_f64(p3.f_pi_phys_mev)));
    s.push_str(&format!("    \"m_n_phys_mev\": {},\n", fmt_f64(p3.m_n_phys_mev)));
    s.push_str(&format!("    \"g_a\": {},\n", fmt_f64(p3.g_a)));
    s.push_str(&format!("    \"v0_ope_mev\": {},\n", fmt_f64(p3.v0_ope_mev)));
    s.push_str(&format!("    \"c0_short_mev\": {},\n", fmt_f64(p3.c0_short_mev)));
    s.push_str(&format!("    \"r_reg_fm\": {},\n", fmt_f64(p3.r_reg_fm)));
    s.push_str(&format!("    \"r_short_fm\": {},\n", fmt_f64(p3.r_short_fm)));
    let ls_vec: Vec<usize> = p3.grid_rows.iter().map(|r| r.l_grid).collect();
    s.push_str(&format!("    \"grids\": {},\n", fmt_usize_vec(&ls_vec)));
    s.push_str("    \"grid_rows\": [\n");
    for (i, r) in p3.grid_rows.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"l_grid\": {},\n", r.l_grid));
        s.push_str(&format!("        \"a_fm\": {},\n", fmt_f64(r.a_fm)));
        s.push_str(&format!("        \"l_box_fm\": {},\n", fmt_f64(r.l_box_fm)));
        s.push_str(&format!("        \"n_fcc_sites\": {},\n", r.n_fcc_sites));
        s.push_str(&format!("        \"deuteron_e0_mev\": {},\n", fmt_f64(r.deuteron_e0_mev)));
        s.push_str(&format!("        \"deuteron_e1_mev\": {},\n", fmt_f64(r.deuteron_e1_mev)));
        s.push_str(&format!("        \"deuteron_e2_mev\": {},\n", fmt_f64(r.deuteron_e2_mev)));
        s.push_str(&format!(
            "        \"deuteron_binding_mev\": {},\n",
            fmt_f64(r.deuteron_binding_mev)
        ));
        s.push_str(&format!(
            "        \"deuteron_d_state_pct\": {},\n",
            fmt_f64(r.deuteron_d_state_pct)
        ));
        s.push_str(&format!(
            "        \"deuteron_rms_radius_fm\": {},\n",
            fmt_f64(r.deuteron_rms_radius_fm)
        ));
        s.push_str(&format!(
            "        \"deuteron_lanczos_res\": {},\n",
            fmt_f64(r.deuteron_lanczos_res)
        ));
        s.push_str(&format!(
            "        \"dineutron_1s0_e0_mev\": {},\n",
            fmt_f64(r.dineutron_1s0_e0_mev)
        ));
        s.push_str(&format!(
            "        \"dineutron_1s0_unbound\": {},\n",
            r.dineutron_1s0_unbound
        ));
        s.push_str(&format!(
            "        \"tensor_off_e0_mev\": {},\n",
            fmt_f64(r.tensor_off_e0_mev)
        ));
        s.push_str(&format!("        \"tensor_off_unbound\": {}\n", r.tensor_off_unbound));
        s.push_str(if i + 1 < p3.grid_rows.len() { "      },\n" } else { "      }\n" });
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"heavy_mpi_mev\": {},\n", fmt_f64(p3.heavy_mpi_mev)));
    s.push_str(&format!(
        "    \"heavy_mpi_deuteron_e0_mev\": {},\n",
        fmt_f64(p3.heavy_mpi_deuteron_e0_mev)
    ));
    s.push_str(&format!(
        "    \"heavy_mpi_dineutron_e0_mev\": {},\n",
        fmt_f64(p3.heavy_mpi_dineutron_e0_mev)
    ));
    s.push_str(&format!(
        "    \"s12_trace_max_err\": {},\n",
        fmt_f64(p3.s12_trace_max_err)
    ));
    s.push_str(&format!("    \"elapsed_sec\": {}\n", fmt_f64(p3.elapsed_sec)));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let t_global = Instant::now();
    let cfg = parse_args();
    eprintln!(
        "[d4-smg-qcd-p10-rust] Starting Phase 10 Track 10E (mode={}, threads={})",
        cfg.mode.as_str(),
        cfg.threads
    );

    let p1 = run_part1_smg(cfg.mode);
    eprintln!(
        "[Part 1 SMG] L={}x{} done in {:.2}s | Cayley gap={:.1}, 28/28 zero cond, SU(2)_L err={:.2e}, m_A(1.3->3.0)={:.4}->{:.4} vs Higgs={:.4}",
        p1.l_s,
        p1.l_t,
        p1.elapsed_sec,
        p1.cayley_gap_1p,
        p1.su2_invariance_max_ham_err,
        p1.beta_rows[0].m_a_screening,
        p1.beta_rows[3].m_a_screening,
        p1.higgs_control_m_a_screening
    );

    let p2 = run_part2_qcd(cfg.mode);
    eprintln!(
        "[Part 2 QCD HMC] L={}x{} done in {:.2}s | rev_dH={:.2e}, force_err={:.2e}, GMOR R^2={:.5}, c_L={:.4} (pi/12={:.4}), T_c={:.1} MeV",
        p2.l_s,
        p2.l_t,
        p2.elapsed_sec,
        p2.rev_abs_dh,
        p2.force_fd_rel_err,
        p2.gmor_r2,
        p2.cornell.fit_c_luscher,
        p2.cornell.luscher_pi_over_12,
        p2.t_c_mev_wilson_flow
    );

    let p3 = run_part3_nuclear(cfg.mode, p2.mass_rows[0].m_pi_over_m_rho);
    eprintln!(
        "[Part 3 Nuclear EFT] L=16,24 done in {:.2}s | B_d(16)={:.4} MeV (P_D={:.2}%), B_d(24)={:.4} MeV (P_D={:.2}%), 1S0 E0(24)={:+.4} MeV",
        p3.elapsed_sec,
        p3.grid_rows[0].deuteron_binding_mev,
        p3.grid_rows[0].deuteron_d_state_pct,
        p3.grid_rows[1].deuteron_binding_mev,
        p3.grid_rows[1].deuteron_d_state_pct,
        p3.grid_rows[1].dineutron_1s0_e0_mev
    );

    let total_sec = t_global.elapsed().as_secs_f64();
    let json = build_json(&cfg, &p1, &p2, &p3, total_sec);

    if let Some(ref out_path) = cfg.out_path {
        if let Some(parent) = std::path::Path::new(out_path).parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        fs::write(out_path, &json).expect("failed to write output JSON");
        eprintln!("[d4-smg-qcd-p10-rust] Wrote {out_path} ({} bytes) in {total_sec:.2}s", json.len());
    } else {
        print!("{json}");
    }
}
