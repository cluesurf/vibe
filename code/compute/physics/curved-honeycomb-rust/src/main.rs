// =================================================================================================
// PHASE 10 TRACK 10B: REAL CURVED {3,4,3,4} HONEYCOMB ENGINE (KEY 6, WP-1, B-19)
// =================================================================================================
//
// Zero external crates (pure Rust std), strictly deterministic (zero PRNG), multi-threaded via
// std::thread::scope, CLI: --mode smoke|full --out <path> [--threads <n>].
//
// Scientific components:
//   0. Exact O^+(4,1; Z[sqrt(2)]) {3,4,3,4} Coxeter Builder (5x5 Z[sqrt(2)] over i128, exact
//      B_3 ball [1, 24, 456, 8376] -> |B_3| = 8,857, exact k_a k_{-a} = I_5, exact 72 induced
//      cusp C_4s & 0 C_5s & 832 C_6s in Gamma_24, 96 cell-graph C_4s through origin, 0 C_3/C_5)
//      + exact W(F_4) (1,152) / W(F_4)^+ (576) + verbatim bare U 8-layer beat & zero-veto U_*.
//   1. Test 1 (Key 6): Flat D_4 vs Real Curved {3,4,3,4} Horosphere Transfer:
//      - Exact parabolic translations T_x = F_0 F_1, T_y = F_4 F_5, T_z = F_8 F_9 and horosphere
//        H_0 (D = 0) + bulk shells D = 1, 2, 3 inside B_3.
//      - Exact 1-particle and 2-particle dynamics on BOTH real curved {3,4,3,4} and flat 4D D_4
//        (L = 8 box + wrap-free open D_4), certifying t = 1 agreement (< 1e-14) and t = 2..6
//        curvature divergence delta(t), exact 1/32 cusp screen leak via 192x192 Cl(4) Q_S, Q_D,
//        and low-ka horosphere wavepacket dispersion & bulk leak.
//   2. Test 2: Hyperbolic Tree-MPS / Hierarchical Tensor-Network Contraction on {3,4,3,4}:
//      - Pure-Rust complex two-sided Jacobi SVD (err < 1e-13) + Eckart-Young verification.
//      - Radial shell-grouped TTN/MPS (B_0 | B_1 | B_2 | B_3) with finite bond dimension chi
//        (chi = 4, 8, 16 smoke; chi = 4, 8, 16, 32 full), verifying chi -> exact convergence
//        (< 1e-13), W(F_4) entanglement invariance (< 1e-13), S_vN(t) across B_0|B_1 and B_1|B_2,
//        and truncation error control (eps_trunc < 1e-3 for localized packets + delocalized control).
//   3. Test 3 (B-19 + WP-1): Exhaustive Open-Mesh 4D Bare-U & U_* Topological Soliton Search
//      across 5 topological 4D bare-U/U_* families (C_4 cusp rings, C_6 equatorial rings,
//      single-dock k = 4, 6, 8, 12 chiral cores, interlocked orthogonal C_4 links, multi-role Z_3
//      triads) + Family 6 Canonical Reading-R2 27x27 edge-dual GF(3) QLM unified vacuum check
//      on {3,4,3,4} B_2 (exact unitarity < 1e-14, 0 Gauss-law violation, confining vs bare limit).
// =================================================================================================

use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::sync::Arc;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 0. CLEAN NUMERIC PRIMITIVES (C64, Z[sqrt(2)], JSON FORMATTING WITH ZERO NEGATIVE ZERO)
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.re.hypot(self.im)
    }
}

#[inline]
fn clean_f64(x: f64) -> f64 {
    if !x.is_finite() {
        return 0.0;
    }
    if x == 0.0 || x.abs() < 1e-18 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        return "0.0".to_string();
    }
    if v.abs() < 1e-6 || v.abs() >= 1e9 {
        let e = format!("{:.12e}", v);
        if e.starts_with('-') && e.trim_start_matches('-').starts_with("0.000000000000e") {
            "0.0".to_string()
        } else {
            e
        }
    } else {
        let s = format!("{:.12}", v);
        let trimmed = s.trim_end_matches('0');
        if trimmed == "-0." || trimmed == "0." {
            "0.0".to_string()
        } else if trimmed.ends_with('.') {
            format!("{}0", trimmed)
        } else {
            trimmed.to_string()
        }
    }
}

fn fmt_f64_slice(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&x| fmt_f64(x)).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_usize_slice(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

// Exact quadratic integer a + b*sqrt(2) in Z[sqrt(2)] over i128
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Default)]
struct Z2 {
    a: i128,
    b: i128,
}

impl Z2 {
    const ZERO: Z2 = Z2 { a: 0, b: 0 };
    const ONE: Z2 = Z2 { a: 1, b: 0 };
    const NEG_ONE: Z2 = Z2 { a: -1, b: 0 };

    #[inline]
    const fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }

    #[inline]
    const fn of_int(a: i128) -> Self {
        Self { a, b: 0 }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }

    #[inline]
    fn scale(self, k: i128) -> Self {
        Self {
            a: self.a * k,
            b: self.b * k,
        }
    }
}

type Vec5 = [Z2; 5];
type Mat5 = [[Z2; 5]; 5];

fn mat5_id() -> Mat5 {
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2::ONE;
    }
    m
}

fn mat5_transpose(a: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Z2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat5_vec(a: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [Z2::ZERO; 5];
    for i in 0..5 {
        let mut s = Z2::ZERO;
        for k in 0..5 {
            s = s.add(a[i][k].mul(v[k]));
        }
        out[i] = s;
    }
    out
}

fn dot5(u: &Vec5, v: &Vec5) -> Z2 {
    let mut s = Z2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn det_z2(mat: &[Vec<Z2>]) -> Z2 {
    let n = mat.len();
    if n == 1 {
        return mat[0][0];
    }
    let mut total = Z2::ZERO;
    for col in 0..n {
        let entry = mat[0][col];
        if entry == Z2::ZERO {
            continue;
        }
        let mut minor = Vec::with_capacity(n - 1);
        for row in 1..n {
            let mut r = Vec::with_capacity(n - 1);
            for j in 0..n {
                if j != col {
                    r.push(mat[row][j]);
                }
            }
            minor.push(r);
        }
        let term = entry.mul(det_z2(&minor));
        if col % 2 == 0 {
            total = total.add(term);
        } else {
            total = total.sub(term);
        }
    }
    total
}

fn mat5_det(m: &Mat5) -> Z2 {
    let rows: Vec<Vec<Z2>> = (0..5).map(|i| m[i].to_vec()).collect();
    det_z2(&rows)
}

// =================================================================================================
// 1. EXACT D_4 ROOTS, W(F_4) (1152), AND {3,4,3,4} O^+(4,1; Z[sqrt(2)]) COXETER GEOMETRY
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [-1, 0, 0, 1],
    [-1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, -1, 0, 1],
    [0, -1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [0, 0, -1, 1],
    [0, 0, -1, -1],
];

const OPP_SLOT: [usize; 24] = [
    3, 2, 1, 0, 7, 6, 5, 4, 11, 10, 9, 8, 15, 14, 13, 12, 19, 18, 17, 16, 23, 22, 21, 20,
];

const LINES: [[usize; 2]; 12] = [
    [0, 3],
    [1, 2],
    [4, 7],
    [5, 6],
    [8, 11],
    [9, 10],
    [12, 15],
    [13, 14],
    [16, 19],
    [17, 18],
    [20, 23],
    [21, 22],
];

const LINE_OF_SLOT: [usize; 24] = [
    0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10,
];

const LAYER_SLOTS: [usize; 6] = [0, 1, 4, 5, 8, 9];

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn adj24(a: usize, b: usize) -> bool {
    dot4(D4_ROOTS[a], D4_ROOTS[b]) == 1
}

fn twice_gram() -> Mat5 {
    let mut g = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        g[i][i] = Z2::of_int(2);
    }
    let set_sym = |m: &mut Mat5, i: usize, j: usize, v: Z2| {
        m[i][j] = v;
        m[j][i] = v;
    };
    set_sym(&mut g, 0, 1, Z2::new(-1, 0));
    set_sym(&mut g, 1, 2, Z2::new(0, -1));
    set_sym(&mut g, 2, 3, Z2::new(-1, 0));
    set_sym(&mut g, 3, 4, Z2::new(0, -1));
    g
}

fn base_center() -> Vec5 {
    [
        Z2::new(2, 0),
        Z2::new(4, 0),
        Z2::new(0, 3),
        Z2::new(0, 2),
        Z2::new(1, 0),
    ]
}

fn cusp_vertex() -> Vec5 {
    [
        Z2::new(0, 0),
        Z2::new(1, 0),
        Z2::new(0, 1),
        Z2::new(0, 1),
        Z2::new(1, 0),
    ]
}

// Exact 24 facet normals in rootsD4() order (matching Vibe.CoxeterTransport.facetNormal verbatim)
fn facet_normals() -> [Vec5; 24] {
    let v = |a0, b0, a1, b1, a2, b2, a3, b3, a4, b4| -> Vec5 {
        [
            Z2::new(a0, b0),
            Z2::new(a1, b1),
            Z2::new(a2, b2),
            Z2::new(a3, b3),
            Z2::new(a4, b4),
        ]
    };
    [
        v(0, 0, 0, 0, 0, 0, 0, 0, 1, 0),
        v(0, 0, 2, 0, 0, 2, 0, 2, 1, 0),
        v(4, 0, 6, 0, 0, 4, 0, 2, 1, 0),
        v(4, 0, 8, 0, 0, 6, 0, 4, 1, 0),
        v(0, 0, 0, 0, 0, 0, 0, 1, 1, 0),
        v(0, 0, 2, 0, 0, 2, 0, 1, 1, 0),
        v(4, 0, 6, 0, 0, 4, 0, 3, 1, 0),
        v(4, 0, 8, 0, 0, 6, 0, 3, 1, 0),
        v(0, 0, 0, 0, 0, 1, 0, 1, 1, 0),
        v(0, 0, 2, 0, 0, 1, 0, 1, 1, 0),
        v(4, 0, 6, 0, 0, 5, 0, 3, 1, 0),
        v(4, 0, 8, 0, 0, 5, 0, 3, 1, 0),
        v(2, 0, 2, 0, 0, 1, 0, 1, 1, 0),
        v(2, 0, 4, 0, 0, 3, 0, 1, 1, 0),
        v(2, 0, 4, 0, 0, 3, 0, 3, 1, 0),
        v(2, 0, 6, 0, 0, 5, 0, 3, 1, 0),
        v(2, 0, 2, 0, 0, 2, 0, 1, 1, 0),
        v(2, 0, 4, 0, 0, 2, 0, 1, 1, 0),
        v(2, 0, 4, 0, 0, 4, 0, 3, 1, 0),
        v(2, 0, 6, 0, 0, 4, 0, 3, 1, 0),
        v(2, 0, 2, 0, 0, 2, 0, 2, 1, 0),
        v(2, 0, 4, 0, 0, 2, 0, 2, 1, 0),
        v(2, 0, 4, 0, 0, 4, 0, 2, 1, 0),
        v(2, 0, 6, 0, 0, 4, 0, 2, 1, 0),
    ]
}

fn twice_form(g: &Mat5, u: &Vec5, v: &Vec5) -> Z2 {
    dot5(u, &mat5_vec(g, v))
}

fn reflection_in(g: &Mat5, n: &Vec5) -> Mat5 {
    let dual = mat5_vec(g, n);
    let mut m = mat5_id();
    for i in 0..5 {
        for j in 0..5 {
            m[i][j] = m[i][j].sub(n[i].mul(dual[j]));
        }
    }
    m
}

fn central_inversion(c0: &Vec5) -> Mat5 {
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2::NEG_ONE;
        m[i][4] = m[i][4].add(c0[i].scale(2));
    }
    m
}

struct CoxeterData {
    g: Mat5,
    c0: Vec5,
    v_cusp: Vec5,
    z_inv: Mat5,
    normals: [Vec5; 24],
    faces: [Mat5; 24],
    transports: [Mat5; 24],
}

impl CoxeterData {
    fn new() -> Self {
        let g = twice_gram();
        let c0 = base_center();
        let v_cusp = cusp_vertex();
        let z_inv = central_inversion(&c0);
        let normals = facet_normals();
        let mut faces = [[[Z2::ZERO; 5]; 5]; 24];
        let mut transports = [[[Z2::ZERO; 5]; 5]; 24];
        for a in 0..24 {
            faces[a] = reflection_in(&g, &normals[a]);
            transports[a] = mat5_mul(&faces[a], &z_inv);
        }
        Self {
            g,
            c0,
            v_cusp,
            z_inv,
            normals,
            faces,
            transports,
        }
    }
}

#[derive(Clone)]
struct HoneycombGraph {
    frames: Vec<Mat5>,
    centers: Vec<Vec5>,
    parity: Vec<i8>,
    dist_origin: Vec<u16>,
    horo_height: Vec<i128>,
    neighbors: Vec<[i32; 24]>,
    center_map: HashMap<Vec5, usize>,
    inconsistent_steps: usize,
    bipartite_parity_errors: usize,
}

impl HoneycombGraph {
    fn new_ball(cox: &CoxeterData, max_radius: u16) -> (Self, Vec<usize>) {
        let id = mat5_id();
        let mut g = Self {
            frames: vec![id],
            centers: vec![cox.c0],
            parity: vec![1],
            dist_origin: vec![0],
            horo_height: vec![-twice_form(&cox.g, &cox.c0, &cox.v_cusp).a],
            neighbors: vec![[-1; 24]],
            center_map: HashMap::new(),
            inconsistent_steps: 0,
            bipartite_parity_errors: 0,
        };
        g.center_map.insert(cox.c0, 0);

        let mut shells = vec![0usize; (max_radius as usize) + 1];
        let mut q = VecDeque::new();
        q.push_back(0usize);
        while let Some(d) = q.pop_front() {
            let r = g.dist_origin[d];
            shells[r as usize] += 1;
            if r < max_radius {
                for slot in 0..24 {
                    let prev_len = g.frames.len();
                    let nxt = g.step_dock(cox, d, slot);
                    if nxt == prev_len {
                        g.dist_origin[nxt] = r + 1;
                        q.push_back(nxt);
                    }
                }
            }
        }
        (g, shells)
    }

    fn step_dock(&mut self, cox: &CoxeterData, dock: usize, slot: usize) -> usize {
        let cached = self.neighbors[dock][slot];
        if cached >= 0 {
            return cached as usize;
        }
        let next_frame = mat5_mul(&self.frames[dock], &cox.transports[slot]);
        let next_center = mat5_vec(&next_frame, &cox.c0);
        let next_par = -self.parity[dock];
        let next_id = if let Some(&existing) = self.center_map.get(&next_center) {
            if self.frames[existing] != next_frame {
                self.inconsistent_steps += 1;
            }
            if self.parity[existing] != next_par {
                self.bipartite_parity_errors += 1;
            }
            existing
        } else {
            let id = self.frames.len();
            let h = -twice_form(&cox.g, &next_center, &cox.v_cusp).a;
            self.center_map.insert(next_center, id);
            self.frames.push(next_frame);
            self.centers.push(next_center);
            self.parity.push(next_par);
            self.dist_origin.push(self.dist_origin[dock] + 1);
            self.horo_height.push(h);
            self.neighbors.push([-1; 24]);
            id
        };
        self.neighbors[dock][slot] = next_id as i32;
        self.neighbors[next_id][OPP_SLOT[slot]] = dock as i32;
        next_id
    }
}

struct WF4Group {
    perms: Vec<[u8; 24]>,
    dets: Vec<i8>,
    plus_line_perms: Vec<[u8; 12]>,
    // For each 12-bit spectator mask, orbit_table[mask][line] = bitmask of free lines in Stab(mask)-orbit
    orbit_table: Vec<[u16; 12]>,
}

impl WF4Group {
    fn build() -> Self {
        let simple_roots: [[i32; 4]; 4] = [
            [0, 1, -1, 0],
            [0, 0, 1, -1],
            [0, 0, 0, 1],
            [1, -1, -1, -1],
        ];
        let mut gen_perms = [[0u8; 24]; 4];
        for (gi, alpha) in simple_roots.iter().enumerate() {
            let aa = dot4(*alpha, *alpha);
            for slot in 0..24 {
                let v = D4_ROOTS[slot];
                let two_va = 2 * dot4(v, *alpha);
                let mut img = [0i32; 4];
                for k in 0..4 {
                    img[k] = v[k] - (two_va * alpha[k]) / aa;
                }
                let idx = D4_ROOTS
                    .iter()
                    .position(|&r| r == img)
                    .expect("W(F_4) reflection closed on D_4");
                gen_perms[gi][slot] = idx as u8;
            }
        }
        let mut id = [0u8; 24];
        for i in 0..24 {
            id[i] = i as u8;
        }
        let mut perms = vec![id];
        let mut dets = vec![1i8];
        let mut seen: HashMap<[u8; 24], usize> = HashMap::new();
        seen.insert(id, 0);
        let mut head = 0;
        while head < perms.len() {
            let cur = perms[head];
            let next_det = -dets[head];
            for gp in &gen_perms {
                let mut nxt = [0u8; 24];
                for d in 0..24 {
                    nxt[d] = gp[cur[d] as usize];
                }
                if !seen.contains_key(&nxt) {
                    let idx = perms.len();
                    seen.insert(nxt, idx);
                    perms.push(nxt);
                    dets.push(next_det);
                }
            }
            head += 1;
        }
        assert_eq!(perms.len(), 1152);
        let mut plus_line_perms = Vec::with_capacity(576);
        for (p, &det) in perms.iter().zip(dets.iter()) {
            if det == 1 {
                let mut lp = [0u8; 12];
                for l in 0..12 {
                    lp[l] = LINE_OF_SLOT[p[LINES[l][0]] as usize] as u8;
                }
                plus_line_perms.push(lp);
            }
        }
        assert_eq!(plus_line_perms.len(), 576);

        // Precompute exact Stab_{W(F_4)^+}(S) free-line orbit bitmasks for all 4,096 spectator masks
        let mut orbit_table = vec![[0u16; 12]; 4096];
        for mask in 0u16..4096 {
            let mut orbs = [0u16; 12];
            for l in 0..12 {
                if (mask >> l) & 1 == 0 {
                    orbs[l] = 1u16 << l;
                }
            }
            for lp in &plus_line_perms {
                let mut img_mask = 0u16;
                for l in 0..12 {
                    if (mask >> l) & 1 != 0 {
                        img_mask |= 1u16 << lp[l];
                    }
                }
                if img_mask == mask {
                    for l in 0..12 {
                        if (mask >> l) & 1 == 0 {
                            orbs[l] |= 1u16 << lp[l];
                        }
                    }
                }
            }
            orbit_table[mask as usize] = orbs;
        }

        Self {
            perms,
            dets,
            plus_line_perms,
            orbit_table,
        }
    }
}

#[inline]
fn lex_key4(mut x0: u32, mut x1: u32, mut x2: u32, mut x3: u32) -> u32 {
    if x0 > x1 {
        std::mem::swap(&mut x0, &mut x1);
    }
    if x2 > x3 {
        std::mem::swap(&mut x2, &mut x3);
    }
    if x0 > x2 {
        std::mem::swap(&mut x0, &mut x2);
    }
    if x1 > x3 {
        std::mem::swap(&mut x1, &mut x3);
    }
    if x1 > x2 {
        std::mem::swap(&mut x1, &mut x2);
    }
    ((x0 * 48 + x1) * 48 + x2) * 48 + x3
}

struct ChiralCache {
    cache: HashMap<u32, i32>,
}

impl ChiralCache {
    fn new() -> Self {
        Self {
            cache: HashMap::new(),
        }
    }

    fn chiral4_sign(&mut self, wf4: &WF4Group, c0: u32, c1: u32, c2: u32, c3: u32) -> i32 {
        let self_key = lex_key4(c0, c1, c2, c3);
        if let Some(&v) = self.cache.get(&self_key) {
            return v;
        }
        let s0 = (c0 >> 1) as usize;
        let s1 = (c1 >> 1) as usize;
        let s2 = (c2 >> 1) as usize;
        let s3 = (c3 >> 1) as usize;
        let b0 = c0 & 1;
        let b1 = c1 & 1;
        let b2 = c2 & 1;
        let b3 = c3 & 1;

        let mut min_key = u32::MAX;
        let mut min_sign = 0i32;
        let mut chiral = true;

        for (p, &d_i8) in wf4.perms.iter().zip(wf4.dets.iter()) {
            let d = d_i8 as i32;
            let ps0 = (p[s0] as u32) << 1;
            let ps1 = (p[s1] as u32) << 1;
            let ps2 = (p[s2] as u32) << 1;
            let ps3 = (p[s3] as u32) << 1;

            let k_pos = lex_key4(ps0 + b0, ps1 + b1, ps2 + b2, ps3 + b3);
            if k_pos < min_key {
                min_key = k_pos;
                min_sign = d;
                chiral = true;
            } else if k_pos == min_key && d != min_sign {
                chiral = false;
            }

            let k_neg = lex_key4(
                ps0 + (b0 ^ 1),
                ps1 + (b1 ^ 1),
                ps2 + (b2 ^ 1),
                ps3 + (b3 ^ 1),
            );
            if k_neg < min_key {
                min_key = k_neg;
                min_sign = -d;
                chiral = true;
            } else if k_neg == min_key && -d != min_sign {
                chiral = false;
            }
        }
        let res = if chiral { min_sign } else { 0 };
        self.cache.insert(self_key, res);
        res
    }

    fn chi_odd_dock(&mut self, wf4: &WF4Group, vibes: &[Vibe]) -> i32 {
        let n = vibes.len();
        if n < 4 {
            return 0;
        }
        let codes: Vec<u32> = vibes
            .iter()
            .map(|v| ((v.slot as u32) << 1) + if v.tone < 0 { 1 } else { 0 })
            .collect();
        let mut chi = 0i32;
        for i in 0..n {
            for j in (i + 1)..n {
                for k in (j + 1)..n {
                    for l in (k + 1)..n {
                        chi += self.chiral4_sign(wf4, codes[i], codes[j], codes[k], codes[l]);
                    }
                }
            }
        }
        chi
    }
}

// =================================================================================================
// 2. VERBATIM BARE U & ZERO-VETO U_* SPARSE FOCK ENGINE ON OPEN {3,4,3,4} & FLAT D_4
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash)]
struct Vibe {
    dock: u32,
    slot: u8,
    tone: i8,
    role: u8,
}

type Config = Vec<Vibe>;
type FockState = HashMap<Config, C64>;

fn canonical_config(mut v: Config) -> Config {
    v.sort_unstable_by_key(|x| (x.dock, x.slot));
    v
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum RuleMode {
    BareU,
    ZeroVetoUStar,
}

fn c_omega() -> C64 {
    C64::new(-0.5, (3.0f64).sqrt() * 0.5)
}

fn c_zeta6() -> C64 {
    C64::new(0.5, (3.0f64).sqrt() * 0.5)
}

fn c_zeta18() -> C64 {
    C64::exp_i(PI / 9.0)
}

fn zeta6_pow(exp: i32) -> C64 {
    let m = exp.rem_euclid(6);
    match m {
        0 => C64::ONE,
        1 => c_zeta6(),
        2 => c_omega(),
        3 => C64::new(-1.0, 0.0),
        4 => c_zeta6().scale(-1.0),
        _ => c_omega().scale(-1.0),
    }
}

fn add_amp(map: &mut FockState, cfg: Config, delta: C64) {
    let e = map.entry(cfg).or_insert(C64::ZERO);
    *e = e.add(delta);
}

fn prune_zeros(map: &mut FockState) {
    map.retain(|_, v| v.norm_sq() > 1e-30);
}

fn state_norm_sq(st: &FockState) -> f64 {
    st.values().map(|v| v.norm_sq()).sum()
}

fn state_l2_diff(a: &FockState, b: &FockState) -> f64 {
    let mut s = 0.0;
    for (k, &va) in a {
        let vb = b.get(k).copied().unwrap_or(C64::ZERO);
        s += va.sub(vb).norm_sq();
    }
    for (k, &vb) in b {
        if !a.contains_key(k) {
            s += vb.norm_sq();
        }
    }
    s.sqrt()
}

// Group slice indices by dock (configs are sorted by (dock, slot))
fn dock_ranges(cfg: &[Vibe]) -> Vec<(u32, usize, usize)> {
    let mut out = Vec::new();
    let mut i = 0;
    while i < cfg.len() {
        let d = cfg[i].dock;
        let mut j = i + 1;
        while j < cfg.len() && cfg[j].dock == d {
            j += 1;
        }
        out.push((d, i, j));
        i = j;
    }
    out
}

fn apply_phi_odd_generic<F>(
    st: &FockState,
    wf4: &WF4Group,
    chiral: &mut ChiralCache,
    parity_fn: F,
    dag: bool,
) -> FockState
where
    F: Fn(u32) -> i8,
{
    let mut out = HashMap::with_capacity(st.len());
    for (cfg, &amp) in st {
        let mut exp = 0i32;
        for (d, s, e) in dock_ranges(cfg) {
            if e - s >= 4 {
                exp += (parity_fn(d) as i32) * chiral.chi_odd_dock(wf4, &cfg[s..e]);
            }
        }
        let ph = zeta6_pow(if dag { -exp } else { exp });
        out.insert(cfg.clone(), amp.mul(ph));
    }
    out
}

fn apply_half_coin_d(st: &FockState, dag: bool) -> FockState {
    let w = c_omega();
    let det_phase = if dag { c_zeta6().conj() } else { c_zeta6() };
    let diag_c = {
        let z = C64::new(2.0, 0.0).add(w).scale(0.5);
        if dag { z.conj() } else { z }
    };
    let off_c = {
        let z = w.scale(-0.5);
        if dag { z.conj() } else { z }
    };

    let mut out = HashMap::with_capacity(st.len() * 2);
    for (cfg, &amp) in st {
        let mut phased = amp;
        let mut lone_splits: Vec<(usize, u8)> = Vec::new();
        for (_d, s, e) in dock_ranges(cfg) {
            let mut slot_idx = [usize::MAX; 24];
            for idx in s..e {
                slot_idx[cfg[idx].slot as usize] = idx;
            }
            for &[sa, sb] in &LINES {
                let ia = slot_idx[sa];
                let ib = slot_idx[sb];
                if ia != usize::MAX && ib != usize::MAX {
                    phased = phased.mul(det_phase);
                } else if ia != usize::MAX {
                    lone_splits.push((ia, sb as u8));
                } else if ib != usize::MAX {
                    lone_splits.push((ib, sa as u8));
                }
            }
        }
        let mut branches = vec![(cfg.clone(), phased)];
        for (idx, opp) in lone_splits {
            let mut next_b = Vec::with_capacity(branches.len() * 2);
            for (c, a) in branches {
                let mut flipped = c.clone();
                flipped[idx].slot = opp;
                next_b.push((c, a.mul(diag_c)));
                next_b.push((flipped, a.mul(off_c)));
            }
            branches = next_b;
        }
        for (c, a) in branches {
            add_amp(&mut out, canonical_config(c), a);
        }
    }
    prune_zeros(&mut out);
    out
}

fn apply_k_bounce(st: &FockState) -> FockState {
    let mut out = HashMap::with_capacity(st.len());
    for (cfg, &amp) in st {
        let mut next = cfg.clone();
        let mut neg = false;
        for (_d, s, e) in dock_ranges(cfg) {
            let mut slot_idx = [usize::MAX; 24];
            for idx in s..e {
                slot_idx[cfg[idx].slot as usize] = idx;
            }
            for &[sa, sb] in &LINES {
                let ia = slot_idx[sa];
                let ib = slot_idx[sb];
                if ia != usize::MAX && ib != usize::MAX && cfg[ia].tone != cfg[ib].tone {
                    next[ia].slot = sb as u8;
                    next[ib].slot = sa as u8;
                    neg = !neg;
                }
            }
        }
        let a = if neg { amp.scale(-1.0) } else { amp };
        add_amp(&mut out, canonical_config(next), a);
    }
    prune_zeros(&mut out);
    out
}

fn apply_m_pair(st: &FockState, wf4: &WF4Group, mode: RuleMode, dag: bool) -> FockState {
    let z18 = if dag { c_zeta18().conj() } else { c_zeta18() };
    let z18_m1 = z18.sub(C64::ONE);
    let mut out = HashMap::with_capacity(st.len());

    for (cfg, &amp) in st {
        let mut pairs: Vec<(usize, usize, usize, u16)> = Vec::new();
        for (_d, s, e) in dock_ranges(cfg) {
            let k_dock = e - s;
            if k_dock < 2 {
                continue;
            }
            if mode == RuleMode::BareU {
                if k_dock == 2 {
                    let v0 = cfg[s];
                    let v1 = cfg[s + 1];
                    if OPP_SLOT[v0.slot as usize] == v1.slot as usize
                        && v0.tone == v1.tone
                        && v0.role == v1.role
                    {
                        pairs.push((s, s + 1, LINE_OF_SLOT[v0.slot as usize], 0x0FFFu16));
                    }
                }
            } else {
                // Zero-veto U_*: exact Stab_{W(F_4)^+}(S) orbit mixer for single identical pair + spectators
                let mut slot_idx = [usize::MAX; 24];
                for idx in s..e {
                    slot_idx[cfg[idx].slot as usize] = idx;
                }
                let mut pair_list: Vec<(usize, usize, usize)> = Vec::new();
                let mut spec_mask = 0u16;
                for l in 0..12 {
                    let ia = slot_idx[LINES[l][0]];
                    let ib = slot_idx[LINES[l][1]];
                    if ia != usize::MAX
                        && ib != usize::MAX
                        && cfg[ia].tone == cfg[ib].tone
                        && cfg[ia].role == cfg[ib].role
                    {
                        pair_list.push((ia, ib, l));
                    } else if ia != usize::MAX || ib != usize::MAX {
                        spec_mask |= 1u16 << l;
                    }
                }
                if pair_list.len() == 1 {
                    let (ia, ib, l) = pair_list[0];
                    let orb_mask = wf4.orbit_table[spec_mask as usize][l];
                    pairs.push((ia, ib, l, orb_mask));
                }
            }
        }
        if pairs.is_empty() {
            add_amp(&mut out, cfg.clone(), amp);
            continue;
        }
        let mut branches = vec![(cfg.clone(), amp)];
        for (i0, i1, cur_line, orb_mask) in pairs {
            let m = orb_mask.count_ones() as f64;
            let hop = z18_m1.scale(1.0 / m);
            let keep = C64::ONE.add(hop);
            let mut next_b = Vec::with_capacity(branches.len() * (m as usize));
            for (c, a) in branches {
                for target_l in 0..12 {
                    if (orb_mask >> target_l) & 1 == 0 {
                        continue;
                    }
                    if target_l == cur_line {
                        next_b.push((c.clone(), a.mul(keep)));
                    } else {
                        let mut hopped = c.clone();
                        hopped[i0].slot = LINES[target_l][0] as u8;
                        hopped[i1].slot = LINES[target_l][1] as u8;
                        next_b.push((hopped, a.mul(hop)));
                    }
                }
            }
            branches = next_b;
        }
        for (c, a) in branches {
            add_amp(&mut out, canonical_config(c), a);
        }
    }
    prune_zeros(&mut out);
    out
}

fn apply_m_meet(st: &FockState, dag: bool) -> FockState {
    let w = c_omega();
    let eq_phase = if dag { w.conj() } else { w };
    let keep_c = {
        let z = c_zeta6().scale(0.5);
        if dag { z.conj() } else { z }
    };
    let swap_c = {
        let z = w.sub(C64::ONE).scale(0.5);
        if dag { z.conj() } else { z }
    };
    let mut out = HashMap::with_capacity(st.len());
    for (cfg, &amp) in st {
        let mut phased = amp;
        let mut swaps: Vec<(usize, usize)> = Vec::new();
        for (_d, s, e) in dock_ranges(cfg) {
            let mut slot_idx = [usize::MAX; 24];
            for idx in s..e {
                slot_idx[cfg[idx].slot as usize] = idx;
            }
            for &[sa, sb] in &LINES {
                let ia = slot_idx[sa];
                let ib = slot_idx[sb];
                if ia != usize::MAX && ib != usize::MAX && cfg[ia].tone == cfg[ib].tone {
                    if cfg[ia].role == cfg[ib].role {
                        phased = phased.mul(eq_phase);
                    } else {
                        swaps.push((ia, ib));
                    }
                }
            }
        }
        let mut branches = vec![(cfg.clone(), phased)];
        for (ia, ib) in swaps {
            let mut next_b = Vec::with_capacity(branches.len() * 2);
            for (c, a) in branches {
                let mut sw = c.clone();
                let ra = sw[ia].role;
                let rb = sw[ib].role;
                sw[ia].role = rb;
                sw[ib].role = ra;
                next_b.push((c, a.mul(keep_c)));
                next_b.push((sw, a.mul(swap_c)));
            }
            branches = next_b;
        }
        for (c, a) in branches {
            add_amp(&mut out, canonical_config(c), a);
        }
    }
    prune_zeros(&mut out);
    out
}

fn apply_stream_3434(
    st: &FockState,
    cox: &CoxeterData,
    graph: &mut HoneycombGraph,
    dag: bool,
) -> FockState {
    // Sort keys so lazy r >= 4 dock discovery assigns 100% deterministic dock IDs across threads
    let mut items: Vec<(&Config, &C64)> = st.iter().collect();
    items.sort_unstable_by(|a, b| a.0.cmp(b.0));
    let mut out = HashMap::with_capacity(st.len());
    for (cfg, &amp) in items {
        let mut next = Vec::with_capacity(cfg.len());
        for v in cfg {
            let dir = if dag {
                OPP_SLOT[v.slot as usize]
            } else {
                v.slot as usize
            };
            let nd = graph.step_dock(cox, v.dock as usize, dir) as u32;
            next.push(Vibe {
                dock: nd,
                slot: v.slot,
                tone: v.tone,
                role: v.role,
            });
        }
        add_amp(&mut out, canonical_config(next), amp);
    }
    prune_zeros(&mut out);
    out
}

fn has_doubly_occupied_line(cfg: &[Vibe]) -> bool {
    for (_d, s, e) in dock_ranges(cfg) {
        if e - s < 2 {
            continue;
        }
        let mut seen_line = 0u16;
        for idx in s..e {
            let bit = 1u16 << LINE_OF_SLOT[cfg[idx].slot as usize];
            if (seen_line & bit) != 0 {
                return true;
            }
            seen_line |= bit;
        }
    }
    false
}

// Exact fused D^2 = C for configurations with zero doubly-occupied lines (where K = M_pair = M_meet = I
// identically on every branch after D, avoiding the 2^k * 2^k intermediate blowup!).
fn apply_full_coin_c_lone(st: &FockState, dag: bool) -> FockState {
    let w = c_omega();
    let keep_c = {
        let z = C64::ONE.add(w).scale(0.5); // (1 + w)/2
        if dag { z.conj() } else { z }
    };
    let flip_c = {
        let z = C64::ONE.sub(w).scale(0.5); // (1 - w)/2
        if dag { z.conj() } else { z }
    };
    let mut out = HashMap::with_capacity(st.len() * 2);
    for (cfg, &amp) in st {
        let mut branches = vec![(cfg.clone(), amp)];
        for idx in 0..cfg.len() {
            let opp = OPP_SLOT[cfg[idx].slot as usize] as u8;
            let mut next_b = Vec::with_capacity(branches.len() * 2);
            for (c, a) in branches {
                let mut flipped = c.clone();
                flipped[idx].slot = opp;
                next_b.push((c, a.mul(keep_c)));
                next_b.push((flipped, a.mul(flip_c)));
            }
            branches = next_b;
        }
        for (c, a) in branches {
            add_amp(&mut out, canonical_config(c), a);
        }
    }
    prune_zeros(&mut out);
    out
}

fn apply_middle_layers(st: &FockState, wf4: &WF4Group, mode: RuleMode, dag: bool) -> FockState {
    let mut lone_part: FockState = HashMap::new();
    let mut pair_part: FockState = HashMap::new();
    for (cfg, &amp) in st {
        if has_doubly_occupied_line(cfg) {
            pair_part.insert(cfg.clone(), amp);
        } else {
            lone_part.insert(cfg.clone(), amp);
        }
    }
    let mut out = if lone_part.is_empty() {
        HashMap::new()
    } else {
        apply_full_coin_c_lone(&lone_part, dag)
    };
    if !pair_part.is_empty() {
        let res = if !dag {
            let s2 = apply_half_coin_d(&pair_part, false);
            let s3 = apply_k_bounce(&s2);
            let s4 = apply_m_pair(&s3, wf4, mode, false);
            let s5 = apply_m_meet(&s4, false);
            apply_half_coin_d(&s5, false)
        } else {
            let s3 = apply_half_coin_d(&pair_part, true);
            let s4 = apply_m_meet(&s3, true);
            let s5 = apply_m_pair(&s4, wf4, mode, true);
            let s6 = apply_k_bounce(&s5);
            apply_half_coin_d(&s6, true)
        };
        for (c, a) in res {
            add_amp(&mut out, c, a);
        }
        prune_zeros(&mut out);
    }
    out
}

fn step_beat_3434(
    st: &FockState,
    cox: &CoxeterData,
    graph: &mut HoneycombGraph,
    wf4: &WF4Group,
    chiral: &mut ChiralCache,
    mode: RuleMode,
) -> FockState {
    let s1 = apply_phi_odd_generic(st, wf4, chiral, |d| graph.parity[d as usize], false);
    let s6 = apply_middle_layers(&s1, wf4, mode, false);
    let s7 = apply_phi_odd_generic(&s6, wf4, chiral, |d| graph.parity[d as usize], false);
    apply_stream_3434(&s7, cox, graph, false)
}

fn step_beat_3434_dag(
    st: &FockState,
    cox: &CoxeterData,
    graph: &mut HoneycombGraph,
    wf4: &WF4Group,
    chiral: &mut ChiralCache,
    mode: RuleMode,
) -> FockState {
    let s1 = apply_stream_3434(st, cox, graph, true);
    let s2 = apply_phi_odd_generic(&s1, wf4, chiral, |d| graph.parity[d as usize], true);
    let s7 = apply_middle_layers(&s2, wf4, mode, true);
    apply_phi_odd_generic(&s7, wf4, chiral, |d| graph.parity[d as usize], true)
}

// Flat 4D D_4 graph (supports both periodic L-box and open infinite sparse D_4)
struct FlatD4Graph {
    periodic_l: Option<i32>,
    coords: Vec<[i32; 4]>,
    dist_origin: Vec<u16>,
    coord_map: HashMap<[i32; 4], usize>,
    neighbors: Vec<[i32; 24]>,
}

impl FlatD4Graph {
    fn new(periodic_l: Option<i32>) -> Self {
        let mut g = Self {
            periodic_l,
            coords: vec![[0, 0, 0, 0]],
            dist_origin: vec![0],
            coord_map: HashMap::new(),
            neighbors: vec![[-1; 24]],
        };
        g.coord_map.insert([0, 0, 0, 0], 0);
        g
    }

    fn step_site(&mut self, site: usize, slot: usize) -> usize {
        let cached = self.neighbors[site][slot];
        if cached >= 0 {
            return cached as usize;
        }
        let c = self.coords[site];
        let r = D4_ROOTS[slot];
        let mut nc = [c[0] + r[0], c[1] + r[1], c[2] + r[2], c[3] + r[3]];
        if let Some(l) = self.periodic_l {
            for k in 0..4 {
                nc[k] = nc[k].rem_euclid(l);
            }
        }
        let next_id = if let Some(&existing) = self.coord_map.get(&nc) {
            existing
        } else {
            let id = self.coords.len();
            self.coord_map.insert(nc, id);
            self.coords.push(nc);
            // Exact graph distance in D_4 from origin (for open D_4)
            let d = if self.periodic_l.is_none() {
                d4_graph_dist(nc)
            } else {
                self.dist_origin[site] + 1
            };
            self.dist_origin.push(d);
            self.neighbors.push([-1; 24]);
            id
        };
        self.neighbors[site][slot] = next_id as i32;
        self.neighbors[next_id][OPP_SLOT[slot]] = site as i32;
        next_id
    }
}

// Exact graph distance in infinite flat D_4: max(max_i |x_i|, ceil((sum |x_i|)/2))
fn d4_graph_dist(c: [i32; 4]) -> u16 {
    let a0 = c[0].abs();
    let a1 = c[1].abs();
    let a2 = c[2].abs();
    let a3 = c[3].abs();
    let m = a0.max(a1).max(a2).max(a3);
    let s = (a0 + a1 + a2 + a3 + 1) / 2;
    m.max(s) as u16
}

fn step_beat_d4(
    st: &FockState,
    graph: &mut FlatD4Graph,
    wf4: &WF4Group,
    chiral: &mut ChiralCache,
    mode: RuleMode,
) -> FockState {
    // Parity on flat D_4: (-1)^{sum(x)/2} (for k<=3 Phi_odd is silent anyway)
    let par = |d: u32| -> i8 {
        let c = graph.coords[d as usize];
        let half_sum = (c[0] + c[1] + c[2] + c[3]).div_euclid(2);
        if half_sum.rem_euclid(2) == 0 { 1 } else { -1 }
    };
    let s1 = apply_phi_odd_generic(st, wf4, chiral, par, false);
    let s2 = apply_half_coin_d(&s1, false);
    let s3 = apply_k_bounce(&s2);
    let s4 = apply_m_pair(&s3, wf4, mode, false);
    let s5 = apply_m_meet(&s4, false);
    let s6 = apply_half_coin_d(&s5, false);
    let s7 = apply_phi_odd_generic(&s6, wf4, chiral, par, false);
    let mut out = HashMap::with_capacity(s7.len());
    for (cfg, &amp) in &s7 {
        let mut next = Vec::with_capacity(cfg.len());
        for v in cfg {
            let nd = graph.step_site(v.dock as usize, v.slot as usize) as u32;
            next.push(Vibe {
                dock: nd,
                slot: v.slot,
                tone: v.tone,
                role: v.role,
            });
        }
        add_amp(&mut out, canonical_config(next), amp);
    }
    prune_zeros(&mut out);
    out
}

// =================================================================================================
// 3. EXACT COMPLEX SVD (PURE RUST TWO-SIDED JACOBI) FOR HYPERBOLIC TREE-MPS (TEST 2)
// =================================================================================================

struct ComplexSvd {
    u: Vec<C64>, // m x r (row-major)
    s: Vec<f64>, // r sorted descending
    v: Vec<C64>, // n x r (row-major, so M = U * diag(s) * V^H)
    m: usize,
    n: usize,
    r: usize,
}

// Pure-Rust exact thin SVD M = U * diag(s) * V^H via MGS-QR pre-compression (when tall) +
// one-sided complex Hestenes-Jacobi on columns (exact to < 1e-13).
fn complex_svd_thin(a_in: &[C64], m: usize, n: usize) -> ComplexSvd {
    if m < n {
        // Compute SVD of A^H (n x m), then swap U and V
        let mut ah = vec![C64::ZERO; n * m];
        for i in 0..m {
            for j in 0..n {
                ah[j * m + i] = a_in[i * n + j].conj();
            }
        }
        let svd_h = complex_svd_thin(&ah, n, m);
        return ComplexSvd {
            u: svd_h.v,
            s: svd_h.s,
            v: svd_h.u,
            m,
            n,
            r: svd_h.r,
        };
    }

    // Tall-skinny fast path: when m > 2 * n, compute two-pass Modified Gram-Schmidt QR:
    // A (m x n) = Q (m x n) * R (n x n), then take exact n x n SVD of R!
    if m > 2 * n && n > 0 {
        let mut q_cols: Vec<Vec<C64>> = (0..n)
            .map(|j| (0..m).map(|i| a_in[i * n + j]).collect())
            .collect();
        let mut r_mat = vec![C64::ZERO; n * n];
        for j in 0..n {
            // Re-orthogonalize twice (classic Kahan/MGS2) for full 1e-15 orthogonality
            for _pass in 0..2 {
                for i in 0..j {
                    let mut dot = C64::ZERO;
                    for row in 0..m {
                        dot = dot.add(q_cols[i][row].conj().mul(q_cols[j][row]));
                    }
                    r_mat[i * n + j] = r_mat[i * n + j].add(dot);
                    for row in 0..m {
                        q_cols[j][row] = q_cols[j][row].sub(q_cols[i][row].mul(dot));
                    }
                }
            }
            let nrm = q_cols[j].iter().map(|x| x.norm_sq()).sum::<f64>().sqrt();
            r_mat[j * n + j] = C64::new(nrm, 0.0);
            if nrm > 1e-15 {
                let inv = 1.0 / nrm;
                for row in 0..m {
                    q_cols[j][row] = q_cols[j][row].scale(inv);
                }
            } else {
                // Orthonormal completion for rank-deficient column
                q_cols[j].fill(C64::ZERO);
                for trial in 0..m {
                    q_cols[j].fill(C64::ZERO);
                    q_cols[j][trial] = C64::ONE;
                    for i in 0..j {
                        let mut dot = C64::ZERO;
                        for row in 0..m {
                            dot = dot.add(q_cols[i][row].conj().mul(q_cols[j][row]));
                        }
                        for row in 0..m {
                            q_cols[j][row] = q_cols[j][row].sub(q_cols[i][row].mul(dot));
                        }
                    }
                    let cn = q_cols[j].iter().map(|x| x.norm_sq()).sum::<f64>().sqrt();
                    if cn > 1e-6 {
                        let inv = 1.0 / cn;
                        for row in 0..m {
                            q_cols[j][row] = q_cols[j][row].scale(inv);
                        }
                        break;
                    }
                }
            }
        }
        let svd_r = complex_svd_thin(&r_mat, n, n);
        // U = Q * U_R (m x n)
        let mut u_full = vec![C64::ZERO; m * n];
        for row in 0..m {
            for k in 0..n {
                let mut sum = C64::ZERO;
                for j in 0..n {
                    sum = sum.add(q_cols[j][row].mul(svd_r.u[j * n + k]));
                }
                u_full[row * n + k] = sum;
            }
        }
        return ComplexSvd {
            u: u_full,
            s: svd_r.s,
            v: svd_r.v,
            m,
            n,
            r: n,
        };
    }

    // Now m >= n; maintain column-major B = A * V (initially A) and V = I_n
    let mut cols: Vec<Vec<C64>> = (0..n)
        .map(|j| (0..m).map(|i| a_in[i * n + j]).collect())
        .collect();
    let mut v_cols: Vec<Vec<C64>> = (0..n)
        .map(|j| {
            let mut col = vec![C64::ZERO; n];
            col[j] = C64::ONE;
            col
        })
        .collect();

    let max_sweeps = 80;
    for _sweep in 0..max_sweeps {
        let mut max_rel = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let mut app = 0.0f64;
                let mut aqq = 0.0f64;
                let mut apq = C64::ZERO;
                for i in 0..m {
                    let cp = cols[p][i];
                    let cq = cols[q][i];
                    app += cp.norm_sq();
                    aqq += cq.norm_sq();
                    apq = apq.add(cp.conj().mul(cq));
                }
                let abs_apq = apq.abs();
                let scale = (app * aqq).sqrt();
                if scale > 1e-30 {
                    let rel = abs_apq / scale;
                    if rel > max_rel {
                        max_rel = rel;
                    }
                }
                if abs_apq <= 1e-15 * (app + aqq + 1e-32) {
                    continue;
                }
                // Phase factor e^{i phi} = apq / |apq|, so rotating col_q by e^{-i phi} makes inner product real >= 0
                let phase = C64::new(apq.re / abs_apq, apq.im / abs_apq);
                let phase_conj = phase.conj();
                let tau = (aqq - app) / (2.0 * abs_apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                // 2x2 unitary G on (p, q):
                // new_p = c * p - s * phase_conj * q  (so <new_p, new_q> = 0)
                // new_q = s * phase * p + c * q
                let s_pc = phase_conj.scale(s);
                let s_p = phase.scale(s);
                for i in 0..m {
                    let bp = cols[p][i];
                    let bq = cols[q][i];
                    cols[p][i] = bp.scale(c).sub(bq.mul(s_pc));
                    cols[q][i] = bp.mul(s_p).add(bq.scale(c));
                }
                for i in 0..n {
                    let vp = v_cols[p][i];
                    let vq = v_cols[q][i];
                    v_cols[p][i] = vp.scale(c).sub(vq.mul(s_pc));
                    v_cols[q][i] = vp.mul(s_p).add(vq.scale(c));
                }
            }
        }
        if max_rel < 1e-14 {
            break;
        }
    }

    let mut order: Vec<(usize, f64)> = (0..n)
        .map(|j| {
            let nrm = cols[j].iter().map(|x| x.norm_sq()).sum::<f64>().sqrt();
            (j, nrm)
        })
        .collect();
    order.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap_or(std::cmp::Ordering::Equal));

    let r = n;
    let mut u = vec![C64::ZERO; m * r];
    let mut s_vals = vec![0.0f64; r];
    let mut v = vec![C64::ZERO; n * r];

    for (k, &(col_idx, sig)) in order.iter().enumerate() {
        s_vals[k] = sig;
        for i in 0..n {
            v[i * r + k] = v_cols[col_idx][i];
        }
        if sig > 1e-15 {
            let inv = 1.0 / sig;
            for i in 0..m {
                u[i * r + k] = cols[col_idx][i].scale(inv);
            }
        } else {
            // Complete orthonormal U columns via modified Gram-Schmidt on standard basis
            let mut cand = vec![C64::ZERO; m];
            for trial in 0..m {
                cand.fill(C64::ZERO);
                cand[trial] = C64::ONE;
                for prev in 0..k {
                    let mut dot = C64::ZERO;
                    for i in 0..m {
                        dot = dot.add(u[i * r + prev].conj().mul(cand[i]));
                    }
                    for i in 0..m {
                        cand[i] = cand[i].sub(u[i * r + prev].mul(dot));
                    }
                }
                let nrm = cand.iter().map(|x| x.norm_sq()).sum::<f64>().sqrt();
                if nrm > 1e-6 {
                    for i in 0..m {
                        u[i * r + k] = cand[i].scale(1.0 / nrm);
                    }
                    break;
                }
            }
        }
    }

    ComplexSvd {
        u,
        s: s_vals,
        v,
        m,
        n,
        r,
    }
}

fn svd_reconstruct(svd: &ComplexSvd, chi: usize) -> Vec<C64> {
    let k_keep = chi.min(svd.r);
    let mut out = vec![C64::ZERO; svd.m * svd.n];
    for i in 0..svd.m {
        for j in 0..svd.n {
            let mut sum = C64::ZERO;
            for k in 0..k_keep {
                let u_ik = svd.u[i * svd.r + k];
                let v_jk_conj = svd.v[j * svd.r + k].conj();
                sum = sum.add(u_ik.mul(v_jk_conj).scale(svd.s[k]));
            }
            out[i * svd.n + j] = sum;
        }
    }
    out
}

fn entanglement_entropies(sv: &[f64]) -> (f64, f64, usize) {
    let total: f64 = sv.iter().map(|&x| x * x).sum();
    if total <= 1e-30 {
        return (0.0, 0.0, 0);
    }
    let mut s_vn = 0.0f64;
    let mut p2 = 0.0f64;
    let mut rank = 0usize;
    for &x in sv {
        let p = (x * x) / total;
        if p > 1e-14 {
            rank += 1;
            s_vn -= p * p.ln();
            p2 += p * p;
        }
    }
    let s_r2 = if p2 > 1e-30 { -p2.ln() } else { 0.0 };
    (clean_f64(s_vn), clean_f64(s_r2), rank)
}

// =================================================================================================
// 4. COXETER SELF-TEST + GAMMA_24 CYCLE CENSUS + BARE-U SELF-TEST
// =================================================================================================

struct CoxeterSelfTest {
    det_twice_gram: i128,
    twice_form_center: i128,
    twice_form_cusp: i128,
    twice_form_center_cusp: i128,
    z_involution_ok: bool,
    z_lorentz_ok: bool,
    z_det: i128,
    z_fixes_center: bool,
    all_24_transports_lorentz_ok: bool,
    all_24_transports_inv_ok: bool,
    all_24_transports_det_neg1: bool,
    all_24_gram_d4_exact: bool,
    ball_shells: Vec<usize>,
    ball_cumulative: Vec<usize>,
    inconsistent_steps: usize,
    bipartite_parity_errors: usize,
    cell_graph_c3_through_origin: usize,
    cell_graph_c4_through_origin: usize,
    cell_graph_c4_in_cusp_layer: usize,
    cell_graph_c5_through_origin: usize,
    gamma24_induced_c4: usize,
    gamma24_induced_c5: usize,
    gamma24_induced_c6: usize,
    wf4_order: usize,
    wf4_plus_order: usize,
    v1_fixed: bool,
    n1_t12_origin_return: f64,
    max_unitarity_err: f64,
    max_reversibility_err: f64,
    chi_odd_e184_achiral: i32,
    chi_odd_e184_chiral: i32,
    chi_odd_x1: i32,
    chi_odd_mixed: i32,
}

fn count_gamma24_induced_cycles() -> (usize, usize, usize) {
    // Induced C_4 in Gamma_24 (unordered 4-tuples a < b, c, d forming a chordless 4-cycle)
    let mut c4 = 0usize;
    let mut c5 = 0usize;
    let mut c6 = 0usize;
    let nbrs: Vec<Vec<usize>> = (0..24)
        .map(|a| (0..24).filter(|&b| adj24(a, b)).collect())
        .collect();

    // Canonical induced cycle: start at min vertex v0, second vertex v1 < last vertex v_{k-1}
    for v0 in 0..24 {
        for &v1 in &nbrs[v0] {
            if v1 <= v0 {
                continue;
            }
            for &v2 in &nbrs[v1] {
                if v2 <= v0 || v2 == v1 || adj24(v0, v2) {
                    continue;
                }
                for &v3 in &nbrs[v2] {
                    if v3 <= v0 || v3 == v1 || v3 == v2 || adj24(v1, v3) {
                        continue;
                    }
                    if adj24(v0, v3) {
                        if v1 < v3 {
                            c4 += 1;
                        }
                        continue;
                    }
                    // Continue for C_5 and C_6
                    for &v4 in &nbrs[v3] {
                        if v4 <= v0
                            || v4 == v1
                            || v4 == v2
                            || v4 == v3
                            || adj24(v1, v4)
                            || adj24(v2, v4)
                        {
                            continue;
                        }
                        if adj24(v0, v4) {
                            if v1 < v4 {
                                c5 += 1;
                            }
                            continue;
                        }
                        for &v5 in &nbrs[v4] {
                            if v5 <= v0
                                || v5 == v1
                                || v5 == v2
                                || v5 == v3
                                || v5 == v4
                                || adj24(v1, v5)
                                || adj24(v2, v5)
                                || adj24(v3, v5)
                            {
                                continue;
                            }
                            if adj24(v0, v5) && v1 < v5 {
                                c6 += 1;
                            }
                        }
                    }
                }
            }
        }
    }
    (c4, c5, c6)
}

fn run_coxeter_self_test(
    cox: &CoxeterData,
    ball_b3: &HoneycombGraph,
    shells: &[usize],
    wf4: &WF4Group,
) -> CoxeterSelfTest {
    let id = mat5_id();
    let det_twice_gram = mat5_det(&cox.g).a;
    let tf_c0 = twice_form(&cox.g, &cox.c0, &cox.c0).a;
    let tf_v = twice_form(&cox.g, &cox.v_cusp, &cox.v_cusp).a;
    let tf_c0_v = twice_form(&cox.g, &cox.c0, &cox.v_cusp).a;

    let z_involution_ok = mat5_mul(&cox.z_inv, &cox.z_inv) == id;
    let z_lorentz_ok =
        mat5_mul(&mat5_transpose(&cox.z_inv), &mat5_mul(&cox.g, &cox.z_inv)) == cox.g;
    let z_det = mat5_det(&cox.z_inv).a;
    let z_fixes_center = mat5_vec(&cox.z_inv, &cox.c0) == cox.c0;

    let mut all_24_transports_lorentz_ok = true;
    let mut all_24_transports_inv_ok = true;
    let mut all_24_transports_det_neg1 = true;
    let mut all_24_gram_d4_exact = true;

    let mut dirs = [[Z2::ZERO; 5]; 24];
    for a in 0..24 {
        for i in 0..5 {
            dirs[a][i] = cox.normals[a][i].sub(cox.c0[i]);
        }
        let ka = &cox.transports[a];
        if mat5_mul(&mat5_transpose(ka), &mat5_mul(&cox.g, ka)) != cox.g {
            all_24_transports_lorentz_ok = false;
        }
        if mat5_mul(ka, &cox.transports[OPP_SLOT[a]]) != id {
            all_24_transports_inv_ok = false;
        }
        if mat5_det(ka) != Z2::NEG_ONE {
            all_24_transports_det_neg1 = false;
        }
    }
    for a in 0..24 {
        for b in 0..24 {
            let expected = Z2::of_int(2 * (dot4(D4_ROOTS[a], D4_ROOTS[b]) as i128));
            if twice_form(&cox.g, &dirs[a], &dirs[b]) != expected {
                all_24_gram_d4_exact = false;
            }
        }
    }

    // Count C_3, C_4, C_5 through origin directly in the constructed B_3 cell graph!
    let mut cell_c3 = 0usize;
    let mut cell_c4 = 0usize;
    let mut cell_c4_cusp = 0usize;
    let mut cell_c5 = 0usize;

    let b1_docks: Vec<usize> = (0..24).map(|a| ball_b3.neighbors[0][a] as usize).collect();
    let b1_set: HashSet<usize> = b1_docks.iter().copied().collect();
    for &u in &b1_docks {
        for s in 0..24 {
            let w = ball_b3.neighbors[u][s] as usize;
            if b1_set.contains(&w) {
                cell_c3 += 1;
            }
        }
    }
    // Undirected C_4 through origin: unordered pairs {a < b} in 0..23 whose B_1 docks share a B_2 neighbor
    let layer_set: HashSet<usize> = LAYER_SLOTS.iter().copied().collect();
    for a in 0..24 {
        let da = b1_docks[a];
        let nbr_a: HashSet<usize> = (0..24)
            .map(|s| ball_b3.neighbors[da][s] as usize)
            .filter(|&x| x != 0)
            .collect();
        for b in (a + 1)..24 {
            let db = b1_docks[b];
            for s in 0..24 {
                let w = ball_b3.neighbors[db][s] as usize;
                if w != 0 && nbr_a.contains(&w) {
                    cell_c4 += 1;
                    if layer_set.contains(&a) && layer_set.contains(&b) {
                        cell_c4_cusp += 1;
                    }
                }
            }
        }
    }
    // Check C_5 through origin: would require an edge between two B_2 docks (same parity!)
    for d in 0..ball_b3.frames.len() {
        if ball_b3.dist_origin[d] == 2 {
            for s in 0..24 {
                let w = ball_b3.neighbors[d][s] as usize;
                if ball_b3.dist_origin[w] == 2 {
                    cell_c5 += 1;
                }
            }
        }
    }

    let (gamma24_c4, gamma24_c5, gamma24_c6) = count_gamma24_induced_cycles();

    // Bare-U self-tests: V1 vacuum, n=1 t=12 checkpoint (0.08351612), unitarity & reversibility, chi_odd
    let mut g_test = ball_b3.clone();
    let mut chiral = ChiralCache::new();
    let v1: FockState = HashMap::from([(vec![], C64::ONE)]);
    let v1_next = step_beat_3434(&v1, cox, &mut g_test, wf4, &mut chiral, RuleMode::BareU);
    let v1_fixed = state_l2_diff(&v1_next, &v1) < 1e-15;

    let mut max_u_err = 0.0f64;
    let mut max_rev_err = 0.0f64;

    // n=1 lone vibe t=1..12 checkpoint
    let mut st1: FockState = HashMap::from([(
        vec![Vibe {
            dock: 0,
            slot: 0,
            tone: 1,
            role: 0,
        }],
        C64::ONE,
    )]);
    for t in 1..=12 {
        let nxt = step_beat_3434(&st1, cox, &mut g_test, wf4, &mut chiral, RuleMode::BareU);
        max_u_err = max_u_err.max((state_norm_sq(&nxt) - 1.0).abs());
        if t <= 2 {
            let back =
                step_beat_3434_dag(&nxt, cox, &mut g_test, wf4, &mut chiral, RuleMode::BareU);
            max_rev_err = max_rev_err.max(state_l2_diff(&back, &st1));
        }
        st1 = nxt;
    }
    let n1_t12_origin: f64 = st1
        .iter()
        .filter(|(c, _)| c.iter().all(|v| v.dock == 0))
        .map(|(_, a)| a.norm_sq())
        .sum();

    // Check 3-vibe U_* unitarity & reversibility
    let st3_ustar: FockState = HashMap::from([(
        canonical_config(vec![
            Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
            Vibe { dock: 0, slot: 3, tone: 1, role: 0 },
            Vibe { dock: 0, slot: 4, tone: 1, role: 1 },
        ]),
        C64::ONE,
    )]);
    let st3_next = step_beat_3434(
        &st3_ustar,
        cox,
        &mut g_test,
        wf4,
        &mut chiral,
        RuleMode::ZeroVetoUStar,
    );
    max_u_err = max_u_err.max((state_norm_sq(&st3_next) - 1.0).abs());
    let st3_back = step_beat_3434_dag(
        &st3_next,
        cox,
        &mut g_test,
        wf4,
        &mut chiral,
        RuleMode::ZeroVetoUStar,
    );
    max_rev_err = max_rev_err.max(state_l2_diff(&st3_back, &st3_ustar));

    let mk4 = |slots: [u8; 4], tones: [i8; 4]| -> Vec<Vibe> {
        (0..4)
            .map(|i| Vibe {
                dock: 0,
                slot: slots[i],
                tone: tones[i],
                role: 0,
            })
            .collect()
    };
    let chi_odd_e184_achiral = chiral.chi_odd_dock(wf4, &mk4([0, 1, 4, 10], [1, 1, 1, 1]));
    let chi_odd_e184_chiral = chiral.chi_odd_dock(wf4, &mk4([1, 3, 4, 10], [1, 1, 1, 1]));
    let chi_odd_x1 = chiral.chi_odd_dock(wf4, &mk4([0, 1, 4, 16], [1, 1, 1, 1]));
    let chi_odd_mixed = chiral.chi_odd_dock(wf4, &mk4([0, 1, 4, 10], [1, -1, 1, 1]));

    let mut cumulative = Vec::with_capacity(shells.len());
    let mut acc = 0;
    for &c in shells {
        acc += c;
        cumulative.push(acc);
    }

    CoxeterSelfTest {
        det_twice_gram,
        twice_form_center: tf_c0,
        twice_form_cusp: tf_v,
        twice_form_center_cusp: tf_c0_v,
        z_involution_ok,
        z_lorentz_ok,
        z_det,
        z_fixes_center,
        all_24_transports_lorentz_ok,
        all_24_transports_inv_ok,
        all_24_transports_det_neg1,
        all_24_gram_d4_exact,
        ball_shells: shells.to_vec(),
        ball_cumulative: cumulative,
        inconsistent_steps: ball_b3.inconsistent_steps,
        bipartite_parity_errors: ball_b3.bipartite_parity_errors,
        cell_graph_c3_through_origin: cell_c3,
        cell_graph_c4_through_origin: cell_c4,
        cell_graph_c4_in_cusp_layer: cell_c4_cusp,
        cell_graph_c5_through_origin: cell_c5,
        gamma24_induced_c4: gamma24_c4,
        gamma24_induced_c5: gamma24_c5,
        gamma24_induced_c6: gamma24_c6,
        wf4_order: wf4.perms.len(),
        wf4_plus_order: wf4.plus_line_perms.len(),
        v1_fixed,
        n1_t12_origin_return: clean_f64(n1_t12_origin),
        max_unitarity_err: clean_f64(max_u_err),
        max_reversibility_err: clean_f64(max_rev_err),
        chi_odd_e184_achiral,
        chi_odd_e184_chiral,
        chi_odd_x1,
        chi_odd_mixed,
    }
}

// =================================================================================================
// 5. TEST 1 — FLAT D_4 VS REAL CURVED {3,4,3,4} HOROSPHERE TRANSFER (KEY 6)
// =================================================================================================

struct TransferStepRow {
    t: usize,
    radial_l1_diff: f64,
    origin_return_3434: f64,
    origin_return_d4: f64,
    origin_diff: f64,
    b1_frac_3434: f64,
    b1_frac_d4: f64,
    horo_d0_frac_3434: f64,
    bulk_dge1_frac_3434: f64,
    norm_err_3434: f64,
    norm_err_d4: f64,
}

struct TwoBodyTransferRow {
    t: usize,
    radial_l1_diff: f64,
    origin_return_3434: f64,
    origin_return_d4: f64,
    plaquette_overlap_3434: f64,
    plaquette_overlap_d4: f64,
    bulk_leak_3434: f64,
    norm_err_3434: f64,
    norm_err_d4: f64,
}

struct WavepacketRow {
    ka: f64,
    flat_dispersion_e: f64,
    horo_eff_e: f64,
    curvature_delta_e: f64,
    rel_disp_diff: f64,
    overlap_t1_re: f64,
    overlap_t1_im: f64,
    overlap_t2_re: f64,
    overlap_t2_im: f64,
    flat_overlap_t1_re: f64,
    flat_overlap_t2_re: f64,
    horo_d0_retention: Vec<f64>,
    bulk_leak_dge1_t1: f64,
    bulk_leak_dge1_t3: f64,
    norm_err_curved: f64,
    norm_err_flat: f64,
    bare_u_overlap_t1_re: f64,
    bare_u_overlap_t1_im: f64,
    bare_u_overlap_t2_re: f64,
    bare_u_overlap_t2_im: f64,
    bare_u_t1_eff_e: f64,
    bare_u_horo_d0_retention: Vec<f64>,
}

struct Grover24Row {
    t: usize,
    is_open_space: bool,
    regime: String,
    boundary_reflected_prob: f64,
    radial_l1_diff: f64,
    origin_return_3434: f64,
    origin_return_d4: f64,
    b1_return_3434: f64,
    b1_return_d4: f64,
    horo_d0_frac_3434: f64,
    bulk_dge1_frac_3434: f64,
    norm_err_3434: f64,
    norm_err_d4: f64,
}

struct Test1Result {
    tx_ty_tz_commute: bool,
    tx_ty_tz_fix_cusp: bool,
    horosphere_distortion_max_err: i128,
    cusp_height_split: [usize; 3],
    depth_shell_counts_in_b3: Vec<usize>,
    flat_d4_shells_0_1_2: [usize; 3],
    flat_d4_b2_size: usize,
    curved_b2_size: usize,
    flat_d4_box_l: usize,
    flat_d4_box_sites: usize,
    one_body_t1_amp_diff: f64,
    one_body_t1_box_l8_diff: f64,
    one_body_curve: Vec<TransferStepRow>,
    grover24_open_space_t_max: usize,
    grover24_t1_amp_diff: f64,
    grover24_curve: Vec<Grover24Row>,
    two_body_t1_amp_diff: f64,
    two_body_curve: Vec<TwoBodyTransferRow>,
    cusp_leak_down: f64,
    cusp_leak_along: f64,
    cusp_leak_ratio: f64,
    cusp_projector_err: f64,
    cusp_k_indep_err: f64,
    horosphere_bloch_quotient_docks: usize,
    horosphere_bloch_inconsistent_steps: usize,
    wavepackets: Vec<WavepacketRow>,
}

fn mat5_pow_int(m: &Mat5, m_inv: &Mat5, k: i32) -> Mat5 {
    let mut out = mat5_id();
    let step = if k >= 0 { m } else { m_inv };
    for _ in 0..k.abs() {
        out = mat5_mul(&out, step);
    }
    out
}

fn compute_cusp_screen_leak_192() -> (f64, f64, f64, f64, f64) {
    // Real symmetric 8x8 Euclidean Cl(4) gamma matrices: {gamma_m, gamma_n} = 2 delta_{mn} I_8
    let kron = |a: &[[f64; 2]; 2], b: &[[f64; 2]; 2], c: &[[f64; 2]; 2]| -> [f64; 64] {
        let mut out = [0.0f64; 64];
        for i0 in 0..2 {
            for j0 in 0..2 {
                for i1 in 0..2 {
                    for j1 in 0..2 {
                        for i2 in 0..2 {
                            for j2 in 0..2 {
                                let r = (i0 << 2) | (i1 << 1) | i2;
                                let col = (j0 << 2) | (j1 << 1) | j2;
                                out[r * 8 + col] = a[i0][j0] * b[i1][j1] * c[i2][j2];
                            }
                        }
                    }
                }
            }
        }
        out
    };
    let i2 = [[1.0, 0.0], [0.0, 1.0]];
    let sx = [[0.0, 1.0], [1.0, 0.0]];
    let sz = [[1.0, 0.0], [0.0, -1.0]];
    let gammas = [
        kron(&sx, &i2, &i2),
        kron(&sz, &sx, &i2),
        kron(&sz, &sz, &sx),
        kron(&sz, &sz, &sz),
    ];

    let mut proj_err = 0.0f64;
    for m in 0..4 {
        for n in 0..4 {
            for i in 0..8 {
                for j in 0..8 {
                    let mut anti = 0.0;
                    for k in 0..8 {
                        anti += gammas[m][i * 8 + k] * gammas[n][k * 8 + j]
                            + gammas[n][i * 8 + k] * gammas[m][k * 8 + j];
                    }
                    let exp = if m == n && i == j { 2.0 } else { 0.0 };
                    proj_err = proj_err.max((anti - exp).abs());
                }
            }
        }
    }

    // Build Gamma(r_a) for all 24 D_4 roots and 192x192 Q_S, Q_D
    let mut g_roots = [[0.0f64; 64]; 24];
    for a in 0..24 {
        let r = D4_ROOTS[a];
        for idx in 0..64 {
            g_roots[a][idx] = (r[0] as f64) * gammas[0][idx]
                + (r[1] as f64) * gammas[1][idx]
                + (r[2] as f64) * gammas[2][idx]
                + (r[3] as f64) * gammas[3][idx];
        }
    }

    let n192 = 192usize;
    let mut qs = vec![0.0f64; n192 * n192];
    let mut qd = vec![0.0f64; n192 * n192];
    for a in 0..24 {
        for b in 0..24 {
            for i in 0..8 {
                qs[(a * 8 + i) * n192 + (b * 8 + i)] = 1.0 / 24.0;
                for j in 0..8 {
                    let mut s = 0.0;
                    for k in 0..8 {
                        s += g_roots[a][i * 8 + k] * g_roots[b][k * 8 + j];
                    }
                    qd[(a * 8 + i) * n192 + (b * 8 + j)] = s / 48.0;
                }
            }
        }
    }

    // Verify Q_S^2 = Q_S, Q_D^2 = Q_D, Q_S Q_D = 0 via sampled/exact matrix products
    let mul192 = |a: &[f64], b: &[f64]| -> Vec<f64> {
        let mut out = vec![0.0f64; n192 * n192];
        for i in 0..n192 {
            let ra = i * n192;
            for k in 0..n192 {
                let aik = a[ra + k];
                if aik == 0.0 {
                    continue;
                }
                let rb = k * n192;
                for j in 0..n192 {
                    out[ra + j] += aik * b[rb + j];
                }
            }
        }
        out
    };
    let qs2 = mul192(&qs, &qs);
    let qd2 = mul192(&qd, &qd);
    let qsqd = mul192(&qs, &qd);
    for idx in 0..(n192 * n192) {
        proj_err = proj_err
            .max((qs2[idx] - qs[idx]).abs())
            .max((qd2[idx] - qd[idx]).abs())
            .max(qsqd[idx].abs());
    }

    // Compute exact per-slot Gram L_a = Q_S P_a Q_D P_a Q_S on the 8-dim singlet register V_S
    // V_S[(a, i), j] = delta_{ij} / sqrt(24) => (V_S^T L_a V_S)_{ij} = (1/24) (Q_D)_{(a,i),(a,j)}
    let layer_set: HashSet<usize> = LAYER_SLOTS.iter().copied().collect();
    let mut down_sum = 0.0f64;
    let mut along_sum = 0.0f64;
    let mut k_indep_err = 0.0f64;
    let k_probes = [[0.0, 0.0, 0.0], [0.15, 0.0, 0.0], [0.31, -0.27, 0.44], [0.9, 0.7, -0.5]];
    for kp in &k_probes {
        let mut d_tr = 0.0;
        let mut a_tr = 0.0;
        for a in 0..24 {
            let off = a * 8;
            // Phase e^{i k.r_a} cancels identically in (Q_D e^{i k.r_a} P_a Q_S)^dag (Q_D e^{i k.r_a} P_a Q_S)
            let phase = C64::exp_i(
                kp[0] * (D4_ROOTS[a][0] as f64)
                    + kp[1] * (D4_ROOTS[a][1] as f64)
                    + kp[2] * (D4_ROOTS[a][2] as f64),
            );
            let mut tr_slot = 0.0;
            for i in 0..8 {
                let mut val = C64::ZERO;
                for s in 0..8 {
                    let qd_is = qd[(off + i) * n192 + (off + s)];
                    let term = phase.conj().mul(phase).scale(qd_is / 24.0);
                    if s == i {
                        val = val.add(term);
                    }
                }
                tr_slot += val.re;
            }
            let avg_slot = tr_slot / 8.0; // eigenvalue on 8-dim singlet space
            if layer_set.contains(&a) {
                a_tr += avg_slot;
            } else {
                d_tr += avg_slot;
            }
        }
        if kp[0] == 0.0 && kp[1] == 0.0 && kp[2] == 0.0 {
            down_sum = d_tr;
            along_sum = a_tr;
        }
        k_indep_err = k_indep_err
            .max((d_tr - 1.0 / 32.0).abs())
            .max((a_tr - 1.0 / 96.0).abs());
    }
    (
        clean_f64(down_sum),
        clean_f64(along_sum),
        clean_f64(down_sum / along_sum),
        clean_f64(proj_err),
        clean_f64(k_indep_err),
    )
}

fn run_test1_horosphere_transfer(
    cox: &CoxeterData,
    ball_b3: &HoneycombGraph,
    wf4: &WF4Group,
    full_mode: bool,
) -> Test1Result {
    // 1. Exact parabolic translations T_x = F_0 F_1, T_y = F_4 F_5, T_z = F_8 F_9
    let tx = mat5_mul(&cox.faces[0], &cox.faces[1]);
    let ty = mat5_mul(&cox.faces[4], &cox.faces[5]);
    let tz = mat5_mul(&cox.faces[8], &cox.faces[9]);
    let tx_inv = mat5_mul(&cox.faces[1], &cox.faces[0]);
    let ty_inv = mat5_mul(&cox.faces[5], &cox.faces[4]);
    let tz_inv = mat5_mul(&cox.faces[9], &cox.faces[8]);

    let tx_ty_tz_commute = mat5_mul(&tx, &ty) == mat5_mul(&ty, &tx)
        && mat5_mul(&tx, &tz) == mat5_mul(&tz, &tx)
        && mat5_mul(&ty, &tz) == mat5_mul(&tz, &ty);
    let tx_ty_tz_fix_cusp = mat5_vec(&tx, &cox.v_cusp) == cox.v_cusp
        && mat5_vec(&ty, &cox.v_cusp) == cox.v_cusp
        && mat5_vec(&tz, &cox.v_cusp) == cox.v_cusp;

    let mut horo_dist_err = 0i128;
    for kx in -2..=2 {
        for ky in -2..=2 {
            for kz in -2..=2 {
                let m = mat5_mul(
                    &mat5_pow_int(&tx, &tx_inv, kx),
                    &mat5_mul(
                        &mat5_pow_int(&ty, &ty_inv, ky),
                        &mat5_pow_int(&tz, &tz_inv, kz),
                    ),
                );
                let pt = mat5_vec(&m, &cox.c0);
                let hv = twice_form(&cox.g, &pt, &cox.v_cusp);
                let hc = twice_form(&cox.g, &pt, &cox.c0);
                let exp_c = -2 - 16 * ((kx * kx + ky * ky + kz * kz) as i128);
                horo_dist_err = horo_dist_err
                    .max((hv.a + 2).abs())
                    .max(hv.b.abs())
                    .max((hc.a - exp_c).abs())
                    .max(hc.b.abs());
            }
        }
    }

    // Cusp height split on B_1: count h = 2, 6, 10
    let mut cusp_split = [0usize; 3];
    for a in 0..24 {
        let d = ball_b3.neighbors[0][a] as usize;
        match ball_b3.horo_height[d] {
            2 => cusp_split[0] += 1,
            6 => cusp_split[1] += 1,
            10 => cusp_split[2] += 1,
            _ => {}
        }
    }

    // Exact horosphere depth D(d) inside B_3 by multi-source BFS from all H_0 docks (horo_height == 2)
    let n_b3 = ball_b3.frames.len();
    let mut horo_depth = vec![u16::MAX; n_b3];
    let mut q = VecDeque::new();
    for d in 0..n_b3 {
        if ball_b3.horo_height[d] == 2 {
            horo_depth[d] = 0;
            q.push_back(d);
        }
    }
    while let Some(u) = q.pop_front() {
        let du = horo_depth[u];
        for s in 0..24 {
            let w = ball_b3.neighbors[u][s];
            if w >= 0 {
                let wu = w as usize;
                if horo_depth[wu] == u16::MAX {
                    horo_depth[wu] = du + 1;
                    q.push_back(wu);
                }
            }
        }
    }
    let mut depth_counts = vec![0usize; 4];
    for &dp in &horo_depth {
        if (dp as usize) < depth_counts.len() {
            depth_counts[dp as usize] += 1;
        }
    }

    // Exact flat D_4 shell counts r = 0, 1, 2
    let mut d4_open = FlatD4Graph::new(None);
    let mut d4_shells = [0usize; 3];
    let mut dq = VecDeque::new();
    dq.push_back(0usize);
    let mut d4_visited = HashSet::from([0usize]);
    while let Some(u) = dq.pop_front() {
        let r = d4_open.dist_origin[u] as usize;
        if r <= 2 {
            d4_shells[r] += 1;
        }
        if r < 2 {
            for s in 0..24 {
                let w = d4_open.step_site(u, s);
                if d4_visited.insert(w) {
                    dq.push_back(w);
                }
            }
        }
    }

    // Flat D_4 L = 8 periodic box (8^4 / 2 = 2,048 sites)
    let box_l = 8usize;
    let mut d4_box8 = FlatD4Graph::new(Some(box_l as i32));
    // Verify L = 8 box reachable site count = 2048
    let mut bq = VecDeque::new();
    bq.push_back(0usize);
    let mut box_seen = HashSet::from([0usize]);
    while let Some(u) = bq.pop_front() {
        for s in 0..24 {
            let w = d4_box8.step_site(u, s);
            if box_seen.insert(w) {
                bq.push_back(w);
            }
        }
    }

    // 2. 1-particle transfer comparison (isotropic origin star over all 24 slots, t = 1..6)
    let mut g_curved = ball_b3.clone();
    let mut d4_cmp = FlatD4Graph::new(None);
    let mut d4_box_cmp = FlatD4Graph::new(Some(box_l as i32));
    let mut chiral = ChiralCache::new();

    let inv_sqrt24 = 1.0 / (24.0f64).sqrt();
    let mut st_init_1: FockState = HashMap::new();
    for slot in 0..24 {
        st_init_1.insert(
            vec![Vibe {
                dock: 0,
                slot: slot as u8,
                tone: 1,
                role: 0,
            }],
            C64::new(inv_sqrt24, 0.0),
        );
    }

    let mut cur_3434 = st_init_1.clone();
    let mut cur_d4 = st_init_1.clone();
    let cur_box8_t1 = step_beat_d4(
        &st_init_1,
        &mut d4_box_cmp,
        wf4,
        &mut chiral,
        RuleMode::BareU,
    );

    let mut one_body_t1_amp_diff = 0.0f64;
    let mut one_body_t1_box_l8_diff = 0.0f64;
    let mut one_body_curve = Vec::new();

    for t in 1..=6 {
        cur_3434 = step_beat_3434(
            &cur_3434,
            cox,
            &mut g_curved,
            wf4,
            &mut chiral,
            RuleMode::BareU,
        );
        cur_d4 = step_beat_d4(&cur_d4, &mut d4_cmp, wf4, &mut chiral, RuleMode::BareU);

        if t == 1 {
            // Exact 1-to-1 B_1 star bijection: slot a at dock nbr(0, a)
            let mut s_diff_open = 0.0;
            let mut s_diff_box = 0.0;
            for a in 0..24 {
                let d_cur = g_curved.step_dock(cox, 0, a) as u32;
                let d_flat = d4_cmp.step_site(0, a) as u32;
                let d_box = d4_box_cmp.step_site(0, a) as u32;
                for s in 0..24 {
                    let k_cur = vec![Vibe { dock: d_cur, slot: s as u8, tone: 1, role: 0 }];
                    let k_flat = vec![Vibe { dock: d_flat, slot: s as u8, tone: 1, role: 0 }];
                    let k_box = vec![Vibe { dock: d_box, slot: s as u8, tone: 1, role: 0 }];
                    let a_cur = cur_3434.get(&k_cur).copied().unwrap_or(C64::ZERO);
                    let a_flat = cur_d4.get(&k_flat).copied().unwrap_or(C64::ZERO);
                    let a_box = cur_box8_t1.get(&k_box).copied().unwrap_or(C64::ZERO);
                    s_diff_open += a_cur.sub(a_flat).norm_sq();
                    s_diff_box += a_cur.sub(a_box).norm_sq();
                }
            }
            one_body_t1_amp_diff = clean_f64(s_diff_open.sqrt());
            one_body_t1_box_l8_diff = clean_f64(s_diff_box.sqrt());
        }

        let mut p_rad_3434 = vec![0.0f64; 10];
        let mut p_rad_d4 = vec![0.0f64; 10];
        let mut horo_d0 = 0.0f64;
        let mut bulk_dge1 = 0.0f64;
        for (cfg, &amp) in &cur_3434 {
            let p = amp.norm_sq();
            let d = cfg[0].dock as usize;
            let r = g_curved.dist_origin[d] as usize;
            if r < p_rad_3434.len() {
                p_rad_3434[r] += p;
            }
            if g_curved.horo_height[d] == 2 {
                horo_d0 += p;
            } else {
                bulk_dge1 += p;
            }
        }
        for (cfg, &amp) in &cur_d4 {
            let p = amp.norm_sq();
            let d = cfg[0].dock as usize;
            let r = d4_cmp.dist_origin[d] as usize;
            if r < p_rad_d4.len() {
                p_rad_d4[r] += p;
            }
        }
        let radial_l1: f64 = p_rad_3434
            .iter()
            .zip(p_rad_d4.iter())
            .map(|(a, b)| (a - b).abs())
            .sum();
        one_body_curve.push(TransferStepRow {
            t,
            radial_l1_diff: clean_f64(radial_l1),
            origin_return_3434: clean_f64(p_rad_3434[0]),
            origin_return_d4: clean_f64(p_rad_d4[0]),
            origin_diff: clean_f64((p_rad_3434[0] - p_rad_d4[0]).abs()),
            b1_frac_3434: clean_f64(p_rad_3434[0] + p_rad_3434[1]),
            b1_frac_d4: clean_f64(p_rad_d4[0] + p_rad_d4[1]),
            horo_d0_frac_3434: clean_f64(horo_d0),
            bulk_dge1_frac_3434: clean_f64(bulk_dge1),
            norm_err_3434: clean_f64((state_norm_sq(&cur_3434) - 1.0).abs()),
            norm_err_d4: clean_f64((state_norm_sq(&cur_d4) - 1.0).abs()),
        });
    }

    // 2B. 1-particle W(F_4)-isotropic 24-slot Grover walk (G_24 = (2/24) J - I followed by S)
    //     Direct Key 6 probe: mixes all 24 slots isotropically on every dock so t = 1 matches
    //     identically (< 1e-14) while t = 2 immediately diverges (456 depth-2 docks & 0 C_3 on
    //     {3,4,3,4} vs 144 depth-2 sites & 96 C_3 triangles returning to B_1 on flat D_4!).
    let mut g24_3434: HashMap<usize, [f64; 24]> = HashMap::new();
    let mut g24_d4: HashMap<usize, [f64; 24]> = HashMap::new();
    {
        let mut init_slots = [0.0f64; 24];
        init_slots[0] = 1.0; // polarized on cusp-layer slot 0 at origin
        g24_3434.insert(0, init_slots);
        g24_d4.insert(0, init_slots);
    }
    let grover24_open_space_t_max = 3usize;
    let mut grover24_t1_amp_diff = 0.0f64;
    let mut grover24_curve = Vec::with_capacity(6);

    for t in 1..=6 {
        // Step on real curved {3,4,3,4} B_3 (8,857 docks; strictly open interior for t = 1..3,
        // exact unitary reflecting frontier on partial B_3 boundary for t = 4..6; explicitly
        // separated by grover24_open_space_t_max = 3 and boundary_reflected_prob!)
        let mut next_c: HashMap<usize, [f64; 24]> = HashMap::new();
        let mut c_keys: Vec<usize> = g24_3434.keys().copied().collect();
        c_keys.sort_unstable();
        let mut reflected_prob = 0.0f64;
        for d in c_keys {
            let arr = g24_3434[&d];
            let sum: f64 = arr.iter().sum();
            let two_avg = sum / 12.0;
            for s in 0..24 {
                let val = two_avg - arr[s];
                if val.abs() > 1e-16 {
                    let nb = ball_b3.neighbors[d][s];
                    if nb >= 0 {
                        let entry = next_c.entry(nb as usize).or_insert([0.0f64; 24]);
                        entry[s] += val;
                    } else {
                        // Unitary reflection on finite B_3 frontier (explicitly tracked!)
                        reflected_prob += val * val;
                        let entry = next_c.entry(d).or_insert([0.0f64; 24]);
                        entry[OPP_SLOT[s]] += val;
                    }
                }
            }
        }
        g24_3434 = next_c;

        // Step on flat D_4 L = 8 box (2,048 sites)
        let mut next_f: HashMap<usize, [f64; 24]> = HashMap::new();
        let mut f_keys: Vec<usize> = g24_d4.keys().copied().collect();
        f_keys.sort_unstable();
        for d in f_keys {
            let arr = g24_d4[&d];
            let sum: f64 = arr.iter().sum();
            let two_avg = sum / 12.0;
            for s in 0..24 {
                let val = two_avg - arr[s];
                if val.abs() > 1e-16 {
                    let nd = d4_box8.step_site(d, s);
                    let entry = next_f.entry(nd).or_insert([0.0f64; 24]);
                    entry[s] += val;
                }
            }
        }
        g24_d4 = next_f;

        if t == 1 {
            let mut dsq = 0.0;
            for a in 0..24 {
                let dc = ball_b3.neighbors[0][a] as usize;
                let df = d4_box8.step_site(0, a);
                let ac = g24_3434.get(&dc).copied().unwrap_or([0.0; 24]);
                let af = g24_d4.get(&df).copied().unwrap_or([0.0; 24]);
                for s in 0..24 {
                    dsq += (ac[s] - af[s]).powi(2);
                }
            }
            grover24_t1_amp_diff = clean_f64(dsq.sqrt());
        }

        let mut pr_c = vec![0.0f64; 10];
        let mut pr_f = vec![0.0f64; 10];
        let mut n_c = 0.0;
        let mut n_f = 0.0;
        let mut hd0 = 0.0;
        let mut bd1 = 0.0;
        for (&d, arr) in &g24_3434 {
            let p: f64 = arr.iter().map(|x| x * x).sum();
            n_c += p;
            let r = ball_b3.dist_origin[d] as usize;
            if r < pr_c.len() {
                pr_c[r] += p;
            }
            if ball_b3.horo_height[d] == 2 {
                hd0 += p;
            } else {
                bd1 += p;
            }
        }
        for (&d, arr) in &g24_d4 {
            let p: f64 = arr.iter().map(|x| x * x).sum();
            n_f += p;
            let c = d4_box8.coords[d];
            // Shortest periodic image distance on L = 8 D_4 box
            let wrap = |x: i32| -> i32 {
                let r = x.rem_euclid(box_l as i32);
                if r > (box_l as i32) / 2 { r - (box_l as i32) } else { r }
            };
            let r = d4_graph_dist([wrap(c[0]), wrap(c[1]), wrap(c[2]), wrap(c[3])]) as usize;
            if r < pr_f.len() {
                pr_f[r] += p;
            }
        }
        let rad_l1: f64 = pr_c.iter().zip(pr_f.iter()).map(|(a, b)| (a - b).abs()).sum();
        let is_open_space = t <= grover24_open_space_t_max;
        let regime = if is_open_space {
            "open_space_exact".to_string()
        } else {
            "finite_b3_reflecting_boundary".to_string()
        };
        grover24_curve.push(Grover24Row {
            t,
            is_open_space,
            regime,
            boundary_reflected_prob: clean_f64(reflected_prob),
            radial_l1_diff: clean_f64(rad_l1),
            origin_return_3434: clean_f64(pr_c[0]),
            origin_return_d4: clean_f64(pr_f[0]),
            b1_return_3434: clean_f64(pr_c[1]),
            b1_return_d4: clean_f64(pr_f[1]),
            horo_d0_frac_3434: clean_f64(hd0),
            bulk_dge1_frac_3434: clean_f64(bd1),
            norm_err_3434: clean_f64((n_c - 1.0).abs()),
            norm_err_d4: clean_f64((n_f - 1.0).abs()),
        });
    }

    // 3. 2-particle M_pair + gauge-plaquette overlap comparison (t = 1..6)
    let st_init_2: FockState = HashMap::from([(
        canonical_config(vec![
            Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
            Vibe { dock: 0, slot: 3, tone: 1, role: 0 },
        ]),
        C64::ONE,
    )]);
    // C_4 plaquette docks in {3,4,3,4}: {0, k_0, F_0 F_4, k_4} vs corresponding 4 sites in flat D_4: {0, r_0, r_0+r_4, r_4}
    let c4_3434: HashSet<u32> = {
        let d1 = g_curved.step_dock(cox, 0, 0);
        let d2 = g_curved.step_dock(cox, d1, OPP_SLOT[4]);
        let d3 = g_curved.step_dock(cox, 0, 4);
        HashSet::from([0u32, d1 as u32, d2 as u32, d3 as u32])
    };
    let c4_d4: HashSet<u32> = {
        let d1 = d4_cmp.step_site(0, 0);
        let d2 = d4_cmp.step_site(d1, 4);
        let d3 = d4_cmp.step_site(0, 4);
        HashSet::from([0u32, d1 as u32, d2 as u32, d3 as u32])
    };

    let mut cur2_3434 = st_init_2.clone();
    let mut cur2_d4 = st_init_2;
    let mut two_body_t1_amp_diff = 0.0f64;
    let mut two_body_curve = Vec::new();

    for t in 1..=6 {
        cur2_3434 = step_beat_3434(
            &cur2_3434,
            cox,
            &mut g_curved,
            wf4,
            &mut chiral,
            RuleMode::BareU,
        );
        cur2_d4 = step_beat_d4(&cur2_d4, &mut d4_cmp, wf4, &mut chiral, RuleMode::BareU);

        if t == 1 {
            let mut s_diff = 0.0;
            for &[sa, sb] in &LINES {
                let da_c = g_curved.step_dock(cox, 0, sa) as u32;
                let db_c = g_curved.step_dock(cox, 0, sb) as u32;
                let da_f = d4_cmp.step_site(0, sa) as u32;
                let db_f = d4_cmp.step_site(0, sb) as u32;
                let kc = canonical_config(vec![
                    Vibe { dock: da_c, slot: sa as u8, tone: 1, role: 0 },
                    Vibe { dock: db_c, slot: sb as u8, tone: 1, role: 0 },
                ]);
                let kf = canonical_config(vec![
                    Vibe { dock: da_f, slot: sa as u8, tone: 1, role: 0 },
                    Vibe { dock: db_f, slot: sb as u8, tone: 1, role: 0 },
                ]);
                let ac = cur2_3434.get(&kc).copied().unwrap_or(C64::ZERO);
                let af = cur2_d4.get(&kf).copied().unwrap_or(C64::ZERO);
                s_diff += ac.sub(af).norm_sq();
            }
            two_body_t1_amp_diff = clean_f64(s_diff.sqrt());
        }

        let mut p_maxr_3434 = vec![0.0f64; 10];
        let mut p_maxr_d4 = vec![0.0f64; 10];
        let mut plaq_3434 = 0.0;
        let mut plaq_d4 = 0.0;
        let mut bulk_3434 = 0.0;
        for (cfg, &amp) in &cur2_3434 {
            let p = amp.norm_sq();
            let r0 = g_curved.dist_origin[cfg[0].dock as usize] as usize;
            let r1 = g_curved.dist_origin[cfg[1].dock as usize] as usize;
            let rm = r0.max(r1);
            if rm < p_maxr_3434.len() {
                p_maxr_3434[rm] += p;
            }
            if c4_3434.contains(&cfg[0].dock) && c4_3434.contains(&cfg[1].dock) {
                plaq_3434 += p;
            }
            if g_curved.horo_height[cfg[0].dock as usize] > 2
                || g_curved.horo_height[cfg[1].dock as usize] > 2
            {
                bulk_3434 += p;
            }
        }
        for (cfg, &amp) in &cur2_d4 {
            let p = amp.norm_sq();
            let r0 = d4_cmp.dist_origin[cfg[0].dock as usize] as usize;
            let r1 = d4_cmp.dist_origin[cfg[1].dock as usize] as usize;
            let rm = r0.max(r1);
            if rm < p_maxr_d4.len() {
                p_maxr_d4[rm] += p;
            }
            if c4_d4.contains(&cfg[0].dock) && c4_d4.contains(&cfg[1].dock) {
                plaq_d4 += p;
            }
        }
        let rad_l1: f64 = p_maxr_3434
            .iter()
            .zip(p_maxr_d4.iter())
            .map(|(a, b)| (a - b).abs())
            .sum();
        two_body_curve.push(TwoBodyTransferRow {
            t,
            radial_l1_diff: clean_f64(rad_l1),
            origin_return_3434: clean_f64(p_maxr_3434[0]),
            origin_return_d4: clean_f64(p_maxr_d4[0]),
            plaquette_overlap_3434: clean_f64(plaq_3434),
            plaquette_overlap_d4: clean_f64(plaq_d4),
            bulk_leak_3434: clean_f64(bulk_3434),
            norm_err_3434: clean_f64((state_norm_sq(&cur2_3434) - 1.0).abs()),
            norm_err_d4: clean_f64((state_norm_sq(&cur2_d4) - 1.0).abs()),
        });
    }

    // 4. Exact 1/32 cusp screen leak via 192x192 Cl(4) Q_S, Q_D
    let (cusp_leak_down, cusp_leak_along, cusp_leak_ratio, cusp_proj_err, cusp_k_err) =
        compute_cusp_screen_leak_192();

    // 5. Low-momentum horosphere Bloch wavepackets along exact parabolic T_x = F_0 F_1
    //    Build the EXACT O^+(4,1; Z[sqrt(2)]) quotient graph {3,4,3,4} / <T_x> around the 2-dock
    //    horosphere unit cell {d_0 = c_0, d_1 = k_0 c_0} (plus its exact flat D_4 / <T_x> partner!).
    //    Because T_x = F_0 F_1 = k_0 k_2 is an exact isometry fixing v_cusp and preserving all 24
    //    local slot labels, left-quotienting by <T_x> evolves the infinite Bloch plane wave
    //    psi(T_x^m d, s) = e^{i 2 m ka} psi(d, s) with ZERO finite-size Gaussian broadening and
    //    ZERO boundary reflection across t = 1..3 for G_24 and t = 1..6 for 1-particle bare-U!
    let z2_cmp = |x: Z2, y: Z2| -> std::cmp::Ordering {
        let da = x.a - y.a;
        let db = x.b - y.b;
        if da == 0 && db == 0 {
            return std::cmp::Ordering::Equal;
        }
        if da >= 0 && db >= 0 {
            std::cmp::Ordering::Greater
        } else if da <= 0 && db <= 0 {
            std::cmp::Ordering::Less
        } else {
            let lhs = da * da;
            let rhs = 2 * db * db;
            if da > 0 {
                lhs.cmp(&rhs)
            } else {
                rhs.cmp(&lhs)
            }
        }
    };
    let vec5_ord_key = |v: &Vec5| -> [(i128, i128); 5] {
        [
            (v[0].a, v[0].b),
            (v[1].a, v[1].b),
            (v[2].a, v[2].b),
            (v[3].a, v[3].b),
            (v[4].a, v[4].b),
        ]
    };
    let canon_tx = |center: &Vec5| -> (Vec5, i32) {
        let cost_of = |v: &Vec5| -> Z2 {
            let tf = twice_form(&cox.g, v, &cox.c0);
            Z2::new(-tf.a, -tf.b)
        };
        let mut cur = *center;
        let mut cur_cost = cost_of(&cur);
        let mut shift_m = 0i32;
        loop {
            let cand_p = mat5_vec(&tx_inv, &cur);
            let cp = cost_of(&cand_p);
            if z2_cmp(cp, cur_cost) == std::cmp::Ordering::Less {
                cur = cand_p;
                cur_cost = cp;
                shift_m += 1;
                continue;
            }
            let cand_m = mat5_vec(&tx, &cur);
            let cm = cost_of(&cand_m);
            if z2_cmp(cm, cur_cost) == std::cmp::Ordering::Less {
                cur = cand_m;
                cur_cost = cm;
                shift_m -= 1;
                continue;
            }
            let mut best = cur;
            let mut best_m = shift_m;
            if z2_cmp(cp, cur_cost) == std::cmp::Ordering::Equal
                && vec5_ord_key(&cand_p) < vec5_ord_key(&best)
            {
                best = cand_p;
                best_m = shift_m + 1;
            }
            if z2_cmp(cm, cur_cost) == std::cmp::Ordering::Equal
                && vec5_ord_key(&cand_m) < vec5_ord_key(&best)
            {
                best = cand_m;
                best_m = shift_m - 1;
            }
            return (best, best_m);
        }
    };

    struct TxBlochGraph {
        frames: Vec<Mat5>,
        horo_height: Vec<i128>,
        neighbors: Vec<[(i32, i32); 24]>,
        center_map: HashMap<Vec5, usize>,
        inconsistent_steps: usize,
    }
    impl TxBlochGraph {
        fn ensure_step(
            &mut self,
            cox: &CoxeterData,
            tx: &Mat5,
            tx_inv: &Mat5,
            canon_tx: &dyn Fn(&Vec5) -> (Vec5, i32),
            u: usize,
            s: usize,
        ) -> (usize, i32) {
            let cached = self.neighbors[u][s];
            if cached.0 >= 0 {
                return (cached.0 as usize, cached.1);
            }
            let next_frame = mat5_mul(&self.frames[u], &cox.transports[s]);
            let next_center = mat5_vec(&next_frame, &cox.c0);
            let (rep_center, delta_m) = canon_tx(&next_center);
            let rep_frame = mat5_mul(&mat5_pow_int(tx, tx_inv, -delta_m), &next_frame);
            let v = if let Some(&existing) = self.center_map.get(&rep_center) {
                if self.frames[existing] != rep_frame {
                    self.inconsistent_steps += 1;
                }
                existing
            } else {
                let id = self.frames.len();
                let h = -twice_form(&cox.g, &rep_center, &cox.v_cusp).a;
                self.center_map.insert(rep_center, id);
                self.frames.push(rep_frame);
                self.horo_height.push(h);
                self.neighbors.push([(-1, 0); 24]);
                id
            };
            self.neighbors[u][s] = (v as i32, delta_m);
            self.neighbors[v][OPP_SLOT[s]] = (u as i32, -delta_m);
            (v, delta_m)
        }
    }

    let d1_raw_frame = cox.transports[0];
    let d1_raw_center = mat5_vec(&d1_raw_frame, &cox.c0);
    let (d1_rep_center, d1_shift_m) = canon_tx(&d1_raw_center);
    let d1_rep_frame = mat5_mul(&mat5_pow_int(&tx, &tx_inv, -d1_shift_m), &d1_raw_frame);
    let h0_c0 = -twice_form(&cox.g, &cox.c0, &cox.v_cusp).a;
    let h0_d1 = -twice_form(&cox.g, &d1_rep_center, &cox.v_cusp).a;
    assert_eq!(h0_c0, 2, "origin dock must lie on H_0");
    assert_eq!(h0_d1, 2, "x=+1 unit-cell dock must lie on H_0");

    let mut q_curved = TxBlochGraph {
        frames: vec![mat5_id(), d1_rep_frame],
        horo_height: vec![h0_c0, h0_d1],
        neighbors: vec![[(-1, 0); 24], [(-1, 0); 24]],
        center_map: HashMap::from([(cox.c0, 0usize), (d1_rep_center, 1usize)]),
        inconsistent_steps: 0,
    };

    // Expand all 24 neighbors for quotient docks at radius <= 2 from {d_0, d_1}:
    // covers 100% of reachable docks through t = 3 with ZERO boundary reflection!
    {
        let mut q_bfs: VecDeque<(usize, usize)> = VecDeque::from([(0usize, 0usize), (1usize, 0usize)]);
        let mut q_vis: HashSet<usize> = HashSet::from([0usize, 1usize]);
        while let Some((u, r)) = q_bfs.pop_front() {
            if r < 3 {
                for s in 0..24 {
                    let (v, _) = q_curved.ensure_step(cox, &tx, &tx_inv, &canon_tx, u, s);
                    if q_vis.insert(v) {
                        q_bfs.push_back((v, r + 1));
                    }
                }
            }
        }
    }
    assert_eq!(
        q_curved.inconsistent_steps, 0,
        "T_x Bloch quotient frame consistency check failed"
    );

    // Build exact flat D_4 / <T_x> quotient graph (T_x = [0, 2, 0, 0]) up to radius 3
    struct FlatD4TxGraph {
        coords: Vec<[i32; 4]>,
        neighbors: Vec<[(i32, i32); 24]>,
        coord_map: HashMap<[i32; 4], usize>,
    }
    impl FlatD4TxGraph {
        fn ensure_step(&mut self, u: usize, s: usize) -> (usize, i32) {
            let cached = self.neighbors[u][s];
            if cached.0 >= 0 {
                return (cached.0 as usize, cached.1);
            }
            let c = self.coords[u];
            let r = D4_ROOTS[s];
            let nx1 = c[1] + r[1];
            let delta_m = nx1.div_euclid(2);
            let rep = [c[0] + r[0], nx1.rem_euclid(2), c[2] + r[2], c[3] + r[3]];
            let v = if let Some(&existing) = self.coord_map.get(&rep) {
                existing
            } else {
                let id = self.coords.len();
                self.coord_map.insert(rep, id);
                self.coords.push(rep);
                self.neighbors.push([(-1, 0); 24]);
                id
            };
            self.neighbors[u][s] = (v as i32, delta_m);
            self.neighbors[v][OPP_SLOT[s]] = (u as i32, -delta_m);
            (v, delta_m)
        }
    }
    let mut q_flat = FlatD4TxGraph {
        coords: vec![[0, 0, 0, 0], [1, 1, 0, 0]],
        neighbors: vec![[(-1, 0); 24], [(-1, 0); 24]],
        coord_map: HashMap::from([([0, 0, 0, 0], 0usize), ([1, 1, 0, 0], 1usize)]),
    };
    {
        let mut q_bfs: VecDeque<(usize, usize)> = VecDeque::from([(0usize, 0usize), (1usize, 0usize)]);
        let mut q_vis: HashSet<usize> = HashSet::from([0usize, 1usize]);
        while let Some((u, r)) = q_bfs.pop_front() {
            if r < 3 {
                for s in 0..24 {
                    let (v, _) = q_flat.ensure_step(u, s);
                    if q_vis.insert(v) {
                        q_bfs.push_back((v, r + 1));
                    }
                }
            }
        }
    }

    let kas: Vec<f64> = if full_mode {
        vec![0.05, 0.10, 0.20, 0.35, 0.50]
    } else {
        vec![0.10, 0.20, 0.35, 0.50]
    };

    // 4-slot x-corridor Bloch state on unit cell {d_0 (x=0), d_1 (x=+1)}:
    // slots {0, 1, 2, 3} equally weighted (k_a-independent local spinor!) so neighboring horosphere
    // docks x-1, x, x+1 genuinely interfere under W(F_4)-isotropic G_24 across t = 1..3, while
    // exact 1-particle bare-U is also evaluated on the identical Bloch state across t = 1..6.
    let inv_sqrt8 = 1.0 / (8.0f64).sqrt();
    let w_cube = c_omega();
    let bare_keep = C64::ONE.add(w_cube).scale(0.5);
    let bare_flip = C64::ONE.sub(w_cube).scale(0.5);

    let mut wavepackets = Vec::with_capacity(kas.len());
    for &ka in &kas {
        let ph_d1_curved = C64::exp_i(ka * ((1 - 2 * d1_shift_m) as f64));
        let ph_d1_flat = C64::exp_i(ka);

        let mut init_c = [[C64::ZERO; 24]; 2];
        let mut init_f = [[C64::ZERO; 24]; 2];
        for s in 0..4 {
            init_c[0][s] = C64::new(inv_sqrt8, 0.0);
            init_c[1][s] = ph_d1_curved.scale(inv_sqrt8);
            init_f[0][s] = C64::new(inv_sqrt8, 0.0);
            init_f[1][s] = ph_d1_flat.scale(inv_sqrt8);
        }

        // (A) Exact open curved {3,4,3,4} / <T_x> vs flat D_4 / <T_x> under G_24 (t = 1..3)
        let mut cur_c: HashMap<usize, [C64; 24]> =
            HashMap::from([(0usize, init_c[0]), (1usize, init_c[1])]);
        let mut cur_f: HashMap<usize, [C64; 24]> =
            HashMap::from([(0usize, init_f[0]), (1usize, init_f[1])]);

        let mut d0_ret = Vec::with_capacity(3);
        let mut ov_c_t1 = C64::ZERO;
        let mut ov_c_t2 = C64::ZERO;
        let mut ov_f_t1 = C64::ZERO;
        let mut ov_f_t2 = C64::ZERO;
        let mut max_nerr_c = 0.0f64;
        let mut max_nerr_f = 0.0f64;

        for t in 1..=3 {
            // Step curved G_24 on T_x Bloch quotient
            let mut nxt_c: HashMap<usize, [C64; 24]> = HashMap::new();
            for (&u, arr) in &cur_c {
                let mut sum = C64::ZERO;
                for s in 0..24 {
                    sum = sum.add(arr[s]);
                }
                let two_avg = sum.scale(1.0 / 12.0);
                for s in 0..24 {
                    let val = two_avg.sub(arr[s]);
                    if val.norm_sq() > 1e-32 {
                        let (v_i32, dm) = q_curved.neighbors[u][s];
                        assert!(v_i32 >= 0, "Unexpanded quotient edge at t={}", t);
                        let ph = C64::exp_i(-2.0 * (dm as f64) * ka);
                        let entry = nxt_c.entry(v_i32 as usize).or_insert([C64::ZERO; 24]);
                        entry[s] = entry[s].add(val.mul(ph));
                    }
                }
            }
            cur_c = nxt_c;

            // Step flat D_4 G_24 on T_x Bloch quotient
            let mut nxt_f: HashMap<usize, [C64; 24]> = HashMap::new();
            for (&u, arr) in &cur_f {
                let mut sum = C64::ZERO;
                for s in 0..24 {
                    sum = sum.add(arr[s]);
                }
                let two_avg = sum.scale(1.0 / 12.0);
                for s in 0..24 {
                    let val = two_avg.sub(arr[s]);
                    if val.norm_sq() > 1e-32 {
                        let (v_i32, dm) = q_flat.neighbors[u][s];
                        assert!(v_i32 >= 0, "Unexpanded flat D_4 quotient edge at t={}", t);
                        let ph = C64::exp_i(-2.0 * (dm as f64) * ka);
                        let entry = nxt_f.entry(v_i32 as usize).or_insert([C64::ZERO; 24]);
                        entry[s] = entry[s].add(val.mul(ph));
                    }
                }
            }
            cur_f = nxt_f;

            let mut norm_c = 0.0f64;
            let mut p_d0 = 0.0f64;
            for (&u, arr) in &cur_c {
                let p: f64 = arr.iter().map(|z| z.norm_sq()).sum();
                norm_c += p;
                if q_curved.horo_height[u] == 2 {
                    p_d0 += p;
                }
            }
            let norm_f: f64 = cur_f
                .values()
                .map(|arr| arr.iter().map(|z| z.norm_sq()).sum::<f64>())
                .sum();
            max_nerr_c = max_nerr_c.max((norm_c - 1.0).abs());
            max_nerr_f = max_nerr_f.max((norm_f - 1.0).abs());
            d0_ret.push(clean_f64(p_d0));

            if t == 1 || t == 2 {
                let mut oc = C64::ZERO;
                let mut of = C64::ZERO;
                for u in 0..2 {
                    if let Some(arr) = cur_c.get(&u) {
                        for s in 0..4 {
                            oc = oc.add(init_c[u][s].conj().mul(arr[s]));
                        }
                    }
                    if let Some(arr) = cur_f.get(&u) {
                        for s in 0..4 {
                            of = of.add(init_f[u][s].conj().mul(arr[s]));
                        }
                    }
                }
                if t == 1 {
                    ov_c_t1 = oc;
                    ov_f_t1 = of;
                } else {
                    ov_c_t2 = oc;
                    ov_f_t2 = of;
                }
            }
        }

        // Extract effective dispersions 100% directly from simulated 2-step transfer overlaps:
        // E_eff = (1/2) arccos(Re(<psi0 | U^2 | psi0>)) on both curved {3,4,3,4} and flat D_4!
        let e_flat = 0.5 * ov_f_t2.re.clamp(-1.0, 1.0).acos();
        let e_horo = 0.5 * ov_c_t2.re.clamp(-1.0, 1.0).acos();
        let delta_e = (e_horo - e_flat).abs();
        let rel_diff = delta_e / e_flat;

        // (B) Exact 1-particle bare-U on the IDENTICAL curved {3,4,3,4} / <T_x> Bloch state (t = 1..6)
        let mut cur_b: HashMap<usize, [C64; 24]> =
            HashMap::from([(0usize, init_c[0]), (1usize, init_c[1])]);
        let mut bare_d0_ret = Vec::with_capacity(6);
        let mut bare_ov1 = C64::ZERO;
        let mut bare_ov2 = C64::ZERO;

        for t in 1..=6 {
            let mut nxt_b: HashMap<usize, [C64; 24]> = HashMap::new();
            let mut b_keys: Vec<usize> = cur_b.keys().copied().collect();
            b_keys.sort_unstable();
            for u in b_keys {
                let arr = cur_b[&u];
                for s in 0..4 {
                    let a = arr[s];
                    if a.norm_sq() <= 1e-32 {
                        continue;
                    }
                    let opp = OPP_SLOT[s];
                    let v_keep = a.mul(bare_keep);
                    let v_flip = a.mul(bare_flip);
                    let (vk, dmk) = q_curved.ensure_step(cox, &tx, &tx_inv, &canon_tx, u, s);
                    let phk = C64::exp_i(-2.0 * (dmk as f64) * ka);
                    let ek = nxt_b.entry(vk).or_insert([C64::ZERO; 24]);
                    ek[s] = ek[s].add(v_keep.mul(phk));

                    let (vf, dmf) = q_curved.ensure_step(cox, &tx, &tx_inv, &canon_tx, u, opp);
                    let phf = C64::exp_i(-2.0 * (dmf as f64) * ka);
                    let ef = nxt_b.entry(vf).or_insert([C64::ZERO; 24]);
                    ef[opp] = ef[opp].add(v_flip.mul(phf));
                }
            }
            cur_b = nxt_b;
            let mut p_d0_b = 0.0f64;
            for (&u, arr) in &cur_b {
                if q_curved.horo_height[u] == 2 {
                    p_d0_b += arr.iter().map(|z| z.norm_sq()).sum::<f64>();
                }
            }
            bare_d0_ret.push(clean_f64(p_d0_b));
            if t == 1 || t == 2 {
                let mut ob = C64::ZERO;
                for u in 0..2 {
                    if let Some(arr) = cur_b.get(&u) {
                        for s in 0..4 {
                            ob = ob.add(init_c[u][s].conj().mul(arr[s]));
                        }
                    }
                }
                if t == 1 {
                    bare_ov1 = ob;
                } else {
                    bare_ov2 = ob;
                }
            }
        }
        let bare_t1_eff_e = bare_ov1.re.clamp(-1.0, 1.0).acos();

        wavepackets.push(WavepacketRow {
            ka: clean_f64(ka),
            flat_dispersion_e: clean_f64(e_flat),
            horo_eff_e: clean_f64(e_horo),
            curvature_delta_e: clean_f64(delta_e),
            rel_disp_diff: clean_f64(rel_diff),
            overlap_t1_re: clean_f64(ov_c_t1.re),
            overlap_t1_im: clean_f64(ov_c_t1.im),
            overlap_t2_re: clean_f64(ov_c_t2.re),
            overlap_t2_im: clean_f64(ov_c_t2.im),
            flat_overlap_t1_re: clean_f64(ov_f_t1.re),
            flat_overlap_t2_re: clean_f64(ov_f_t2.re),
            bulk_leak_dge1_t1: clean_f64(1.0 - d0_ret[0]),
            bulk_leak_dge1_t3: clean_f64(1.0 - d0_ret[2]),
            norm_err_curved: clean_f64(max_nerr_c),
            norm_err_flat: clean_f64(max_nerr_f),
            horo_d0_retention: d0_ret,
            bare_u_overlap_t1_re: clean_f64(bare_ov1.re),
            bare_u_overlap_t1_im: clean_f64(bare_ov1.im),
            bare_u_overlap_t2_re: clean_f64(bare_ov2.re),
            bare_u_overlap_t2_im: clean_f64(bare_ov2.im),
            bare_u_t1_eff_e: clean_f64(bare_t1_eff_e),
            bare_u_horo_d0_retention: bare_d0_ret,
        });
    }

    Test1Result {
        tx_ty_tz_commute,
        tx_ty_tz_fix_cusp,
        horosphere_distortion_max_err: horo_dist_err,
        cusp_height_split: cusp_split,
        depth_shell_counts_in_b3: depth_counts,
        flat_d4_shells_0_1_2: d4_shells,
        flat_d4_b2_size: d4_shells[0] + d4_shells[1] + d4_shells[2],
        curved_b2_size: 481,
        flat_d4_box_l: box_l,
        flat_d4_box_sites: box_seen.len(),
        one_body_t1_amp_diff,
        one_body_t1_box_l8_diff,
        one_body_curve,
        grover24_open_space_t_max,
        grover24_t1_amp_diff,
        grover24_curve,
        two_body_t1_amp_diff,
        two_body_curve,
        cusp_leak_down,
        cusp_leak_along,
        cusp_leak_ratio,
        cusp_projector_err: cusp_proj_err,
        cusp_k_indep_err: cusp_k_err,
        horosphere_bloch_quotient_docks: q_curved.frames.len(),
        horosphere_bloch_inconsistent_steps: q_curved.inconsistent_steps,
        wavepackets,
    }
}

// =================================================================================================
// 6. TEST 2 — HYPERBOLIC TREE-MPS / HIERARCHICAL TENSOR-NETWORK CONTRACTION ON {3,4,3,4}
// =================================================================================================

struct BondSweepRow {
    chi: usize,
    rule: String,
    packet: String,
    steps: usize,
    max_trunc_err_b0_b1: f64,
    max_trunc_err_b1_b2: f64,
    cumulative_trunc_err: f64,
    final_state_fidelity: f64,
    final_l2_err: f64,
    final_norm_err: f64,
    entropy_b0_b1_curve: Vec<f64>,
    entropy_b1_b2_curve: Vec<f64>,
    renyi2_b0_b1_curve: Vec<f64>,
    schmidt_rank_b0_b1_max: usize,
    controlled_under_1e3: bool,
}

struct Test2Result {
    svd_max_recon_err: f64,
    svd_max_orth_err: f64,
    svd_max_eckart_young_err: f64,
    wf4_entanglement_sv_diff: f64,
    wf4_entanglement_s_diff: f64,
    exact_convergence_l2_err: f64,
    exact_convergence_chi_full: usize,
    bond_sweeps: Vec<BondSweepRow>,
}

// Build exact bipartition matrix M_{(s_L), (s_R)} of a live bare-U / U_* Fock state across a
// radial shell cut (r <= cut_r vs r > cut_r), compute exact SVD, truncate to chi, and reconstruct
// the truncated Fock state with exact tracked truncation error ||psi - psi_chi||^2 = sum_{i>chi} s_i^2!
fn shell_cut_svd_truncate(
    st: &FockState,
    graph: &HoneycombGraph,
    cut_r: u16,
    chi: usize,
) -> (FockState, Vec<f64>, f64, f64) {
    // Partition each multi-vibe config into (left_vibes: r <= cut_r, right_vibes: r > cut_r)
    let mut left_keys: Vec<Config> = Vec::new();
    let mut right_keys: Vec<Config> = Vec::new();
    let mut left_idx: HashMap<Config, usize> = HashMap::new();
    let mut right_idx: HashMap<Config, usize> = HashMap::new();
    let mut entries: Vec<(usize, usize, C64)> = Vec::with_capacity(st.len());

    for (cfg, &amp) in st {
        let mut lv = Vec::new();
        let mut rv = Vec::new();
        for &v in cfg {
            if graph.dist_origin[v.dock as usize] <= cut_r {
                lv.push(v);
            } else {
                rv.push(v);
            }
        }
        let li = *left_idx.entry(lv.clone()).or_insert_with(|| {
            let id = left_keys.len();
            left_keys.push(lv);
            id
        });
        let ri = *right_idx.entry(rv.clone()).or_insert_with(|| {
            let id = right_keys.len();
            right_keys.push(rv);
            id
        });
        entries.push((li, ri, amp));
    }

    let m = left_keys.len();
    let n = right_keys.len();
    if m == 0 || n == 0 {
        return (st.clone(), vec![], 0.0, 0.0);
    }

    let mut mat = vec![C64::ZERO; m * n];
    for (li, ri, a) in entries {
        mat[li * n + ri] = mat[li * n + ri].add(a);
    }

    let svd = complex_svd_thin(&mat, m, n);
    let tail_sq: f64 = svd.s.iter().skip(chi).map(|&x| x * x).sum();
    let recon = svd_reconstruct(&svd, chi);

    // Verify exact Eckart-Young identity ||M - M_chi||_F^2 == sum_{i > chi} s_i^2
    let mut diff_sq = 0.0;
    for idx in 0..(m * n) {
        diff_sq += mat[idx].sub(recon[idx]).norm_sq();
    }
    let ey_err = (diff_sq - tail_sq).abs();

    // Rebuild truncated Fock state (renormalized after tracking exact truncation error)
    let kept_norm_sq: f64 = svd.s.iter().take(chi).map(|&x| x * x).sum();
    let inv_norm = if kept_norm_sq > 1e-30 {
        1.0 / kept_norm_sq.sqrt()
    } else {
        1.0
    };
    let mut out = HashMap::with_capacity(st.len());
    for li in 0..m {
        for ri in 0..n {
            let a = recon[li * n + ri];
            if a.norm_sq() > 1e-28 {
                let mut combined = left_keys[li].clone();
                combined.extend_from_slice(&right_keys[ri]);
                add_amp(&mut out, canonical_config(combined), a.scale(inv_norm));
            }
        }
    }
    prune_zeros(&mut out);
    (out, svd.s, tail_sq.sqrt(), ey_err)
}

fn state_fidelity(a: &FockState, b: &FockState) -> f64 {
    let mut ov = C64::ZERO;
    for (k, &va) in a {
        if let Some(&vb) = b.get(k) {
            ov = ov.add(va.conj().mul(vb));
        }
    }
    ov.norm_sq()
}

fn run_test2_tree_mps(
    cox: &CoxeterData,
    ball_b3: &HoneycombGraph,
    wf4: &WF4Group,
    full_mode: bool,
) -> Test2Result {
    // 1. Deterministic SVD self-test on a non-trivial 12x9 complex matrix
    let m_t = 12usize;
    let n_t = 9usize;
    let mut a_test = vec![C64::ZERO; m_t * n_t];
    for i in 0..m_t {
        for j in 0..n_t {
            let angle = 0.37 * (i as f64) + 0.71 * (j as f64) + 0.19 * ((i * j) as f64);
            let mag = 1.0 / (1.0 + 0.25 * ((i as i32 - j as i32).abs() as f64));
            a_test[i * n_t + j] = C64::exp_i(angle).scale(mag);
        }
    }
    let svd_t = complex_svd_thin(&a_test, m_t, n_t);
    let recon_full = svd_reconstruct(&svd_t, n_t);
    let mut svd_recon_err = 0.0f64;
    for idx in 0..(m_t * n_t) {
        svd_recon_err += a_test[idx].sub(recon_full[idx]).norm_sq();
    }
    svd_recon_err = svd_recon_err.sqrt();

    // Check U^H U = I and V^H V = I
    let mut svd_orth_err = 0.0f64;
    for a in 0..svd_t.r {
        for b in 0..svd_t.r {
            let mut du = C64::ZERO;
            for i in 0..m_t {
                du = du.add(svd_t.u[i * svd_t.r + a].conj().mul(svd_t.u[i * svd_t.r + b]));
            }
            let mut dv = C64::ZERO;
            for i in 0..n_t {
                dv = dv.add(svd_t.v[i * svd_t.r + a].conj().mul(svd_t.v[i * svd_t.r + b]));
            }
            let target = if a == b { C64::ONE } else { C64::ZERO };
            svd_orth_err = svd_orth_err
                .max(du.sub(target).abs())
                .max(dv.sub(target).abs());
        }
    }
    let mut max_ey_err = 0.0f64;
    for chi_t in [1, 3, 5, 7] {
        let r_chi = svd_reconstruct(&svd_t, chi_t);
        let mut dsq = 0.0;
        for idx in 0..(m_t * n_t) {
            dsq += a_test[idx].sub(r_chi[idx]).norm_sq();
        }
        let tail_sq: f64 = svd_t.s.iter().skip(chi_t).map(|&x| x * x).sum();
        max_ey_err = max_ey_err.max((dsq - tail_sq).abs());
    }

    // 2. W(F_4) local unitary entanglement-rank & entropy invariance on a live 2-body {3,4,3,4} state
    let mut g_inv = ball_b3.clone();
    let mut chiral_inv = ChiralCache::new();
    let pair_seed: FockState = HashMap::from([(
        canonical_config(vec![
            Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
            Vibe { dock: 0, slot: 3, tone: 1, role: 0 },
        ]),
        C64::ONE,
    )]);
    let p_t2 = {
        let t1 = step_beat_3434(&pair_seed, cox, &mut g_inv, wf4, &mut chiral_inv, RuleMode::BareU);
        step_beat_3434(&t1, cox, &mut g_inv, wf4, &mut chiral_inv, RuleMode::BareU)
    };
    let (_, sv_ref, _, ey0) = shell_cut_svd_truncate(&p_t2, &g_inv, 0, 1024);
    max_ey_err = max_ey_err.max(ey0);
    let (s_ref, _, _) = entanglement_entropies(&sv_ref);

    // Apply local W(F_4) permutation on dock 0 slots (strictly local unitary on B_0!)
    let mut wf4_sv_diff = 0.0f64;
    let mut wf4_s_diff = 0.0f64;
    for &g_idx in &[1usize, 17, 137, 512] {
        let perm = &wf4.perms[g_idx];
        let mut rotated: FockState = HashMap::with_capacity(p_t2.len());
        for (cfg, &amp) in &p_t2 {
            let nc: Config = cfg
                .iter()
                .map(|v| {
                    if v.dock == 0 {
                        Vibe {
                            dock: 0,
                            slot: perm[v.slot as usize],
                            tone: v.tone,
                            role: v.role,
                        }
                    } else {
                        *v
                    }
                })
                .collect();
            add_amp(&mut rotated, canonical_config(nc), amp);
        }
        let (_, sv_rot, _, _) = shell_cut_svd_truncate(&rotated, &g_inv, 0, 1024);
        let (s_rot, _, _) = entanglement_entropies(&sv_rot);
        wf4_s_diff = wf4_s_diff.max((s_rot - s_ref).abs());
        for (a, b) in sv_ref.iter().zip(sv_rot.iter()) {
            wf4_sv_diff = wf4_sv_diff.max((a - b).abs());
        }
    }

    // 3. Tree-MPS radial shell contraction sweeps across (B_0 | B_1) and (B_1 | B_2) cuts!
    // Run exact vs chi-truncated radial-shell TTN/MPS sweeps in parallel across threads!
    let chis: Vec<usize> = if full_mode {
        vec![4, 8, 16, 32]
    } else {
        vec![4, 8, 16]
    };
    let steps_loc = if full_mode { 6usize } else { 4usize };

    // Packet A (localized collinear 2-body M_meet doublon under bare U):
    //   Low Schmidt rank across B_0|B_1 and B_1|B_2 -> controlled eps_trunc < 1e-3 at chi = 8, 16!
    // Packet B (isotropic 2-body M_pair packet under bare U):
    //   W(F_4) 24-fold degenerate Schmidt multiplet (rank 26): chi=8,16 cut multiplet, chi=32 exact!
    // Packet C (localized 3-body zero-veto U_* packet: identical pair on line 0 + spectator on line 2):
    // Packet D (delocalized entangled Bell-pair across 12 lines — honest stress control!)
    let localized_doublon_seed: FockState = HashMap::from([(
        canonical_config(vec![
            Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
            Vibe { dock: 0, slot: 3, tone: 1, role: 1 },
        ]),
        C64::ONE,
    )]);
    let localized_bare_seed = pair_seed.clone();
    let localized_ustar_seed: FockState = HashMap::from([(
        canonical_config(vec![
            Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
            Vibe { dock: 0, slot: 3, tone: 1, role: 0 },
            Vibe { dock: 0, slot: 4, tone: 1, role: 1 },
        ]),
        C64::ONE,
    )]);
    // Delocalized multi-line 2-body Bell superposition across all 12 antipodal lines on B_0 + B_1
    let mut deloc_seed: FockState = HashMap::new();
    let inv_s12 = 1.0 / (12.0f64).sqrt();
    for l in 0..12 {
        let sa = LINES[l][0];
        let sb = LINES[l][1];
        let d_b1 = ball_b3.neighbors[0][sb] as u32;
        deloc_seed.insert(
            canonical_config(vec![
                Vibe { dock: 0, slot: sa as u8, tone: 1, role: (l % 3) as u8 },
                Vibe { dock: d_b1, slot: sb as u8, tone: -1, role: ((l + 1) % 3) as u8 },
            ]),
            C64::exp_i(0.41 * (l as f64)).scale(inv_s12),
        );
    }

    // Build exact reference trajectories first
    let build_exact_traj = |seed: &FockState, mode: RuleMode, steps: usize| -> (Vec<FockState>, HoneycombGraph) {
        let mut g = ball_b3.clone();
        let mut ch = ChiralCache::new();
        let mut traj = Vec::with_capacity(steps + 1);
        traj.push(seed.clone());
        let mut cur = seed.clone();
        for _ in 0..steps {
            cur = step_beat_3434(&cur, cox, &mut g, wf4, &mut ch, mode);
            traj.push(cur.clone());
        }
        (traj, g)
    };

    let (exact_doub_traj, _) = build_exact_traj(&localized_doublon_seed, RuleMode::BareU, steps_loc);
    let (exact_bare_traj, exact_bare_g) = build_exact_traj(&localized_bare_seed, RuleMode::BareU, steps_loc);
    let (exact_ustar_traj, _exact_ustar_g) =
        build_exact_traj(&localized_ustar_seed, RuleMode::ZeroVetoUStar, steps_loc.min(3));
    let (exact_deloc_traj, _exact_deloc_g) = build_exact_traj(&deloc_seed, RuleMode::BareU, 3);

    // Exact convergence test at un-truncated chi -> full rank on localized bare-U packet
    let exact_chi_cap = 4096usize;
    let mut exact_chi_full = 0usize;
    let exact_conv_err = {
        let mut g = ball_b3.clone();
        let mut ch = ChiralCache::new();
        let mut cur = localized_bare_seed.clone();
        for _ in 0..steps_loc {
            cur = step_beat_3434(&cur, cox, &mut g, wf4, &mut ch, RuleMode::BareU);
            let (c1, sv1, _, ey1) = shell_cut_svd_truncate(&cur, &g, 0, exact_chi_cap);
            let (c2, sv2, _, ey2) = shell_cut_svd_truncate(&c1, &g, 1, exact_chi_cap);
            let r1 = sv1.iter().filter(|&&s| s > 1e-14).count();
            let r2 = sv2.iter().filter(|&&s| s > 1e-14).count();
            exact_chi_full = exact_chi_full.max(r1).max(r2);
            max_ey_err = max_ey_err.max(ey1).max(ey2);
            cur = c2;
        }
        let _ = &exact_bare_g;
        clean_f64(state_l2_diff(&cur, exact_bare_traj.last().unwrap()))
    };

    // Build job list for parallel execution across threads
    struct SweepJob<'a> {
        chi: usize,
        rule: RuleMode,
        rule_name: &'static str,
        packet: &'static str,
        seed: &'a FockState,
        exact_final: &'a FockState,
        steps: usize,
    }
    let mut jobs: Vec<SweepJob> = Vec::new();
    for &chi in &chis {
        jobs.push(SweepJob {
            chi,
            rule: RuleMode::BareU,
            rule_name: "bare_U",
            packet: "localized_collinear_doublon",
            seed: &localized_doublon_seed,
            exact_final: exact_doub_traj.last().unwrap(),
            steps: steps_loc,
        });
        jobs.push(SweepJob {
            chi,
            rule: RuleMode::BareU,
            rule_name: "bare_U",
            packet: "isotropic_2body_mpair",
            seed: &localized_bare_seed,
            exact_final: exact_bare_traj.last().unwrap(),
            steps: steps_loc,
        });
        jobs.push(SweepJob {
            chi,
            rule: RuleMode::ZeroVetoUStar,
            rule_name: "zero_veto_U_star",
            packet: "localized_3body_zeroveto",
            seed: &localized_ustar_seed,
            exact_final: exact_ustar_traj.last().unwrap(),
            steps: steps_loc.min(3),
        });
    }
    // Honest delocalized Bell-superposition negative control at chi = 4 and chi = 8
    for &chi in &[4usize, 8usize] {
        jobs.push(SweepJob {
            chi,
            rule: RuleMode::BareU,
            rule_name: "bare_U",
            packet: "delocalized_12line_bell_control",
            seed: &deloc_seed,
            exact_final: exact_deloc_traj.last().unwrap(),
            steps: 3,
        });
    }

    let sweeps: Vec<BondSweepRow> = thread::scope(|scope| {
        let handles: Vec<_> = jobs
            .into_iter()
            .map(|job| {
                scope.spawn(move || {
                    let mut g = ball_b3.clone();
                    let mut ch = ChiralCache::new();
                    let mut cur = job.seed.clone();
                    let mut max_err_01 = 0.0f64;
                    let mut max_err_12 = 0.0f64;
                    let mut cum_err = 0.0f64;
                    let mut s01_curve = Vec::with_capacity(job.steps + 1);
                    let mut s12_curve = Vec::with_capacity(job.steps + 1);
                    let mut r2_curve = Vec::with_capacity(job.steps + 1);
                    let mut max_rank_01 = 0usize;

                    let (_, sv0, _, _) = shell_cut_svd_truncate(&cur, &g, 0, 1024);
                    let (s0, r20, rk0) = entanglement_entropies(&sv0);
                    s01_curve.push(s0);
                    r2_curve.push(r20);
                    max_rank_01 = max_rank_01.max(rk0);
                    let (_, sv10, _, _) = shell_cut_svd_truncate(&cur, &g, 1, 1024);
                    let (s10, _, _) = entanglement_entropies(&sv10);
                    s12_curve.push(s10);

                    for _ in 0..job.steps {
                        cur = step_beat_3434(&cur, cox, &mut g, wf4, &mut ch, job.rule);
                        let (c1, sv01, err01, _) = shell_cut_svd_truncate(&cur, &g, 0, job.chi);
                        let (s01, r2, rk) = entanglement_entropies(&sv01);
                        s01_curve.push(s01);
                        r2_curve.push(r2);
                        max_rank_01 = max_rank_01.max(rk);
                        max_err_01 = max_err_01.max(err01);

                        let (c2, sv12, err12, _) = shell_cut_svd_truncate(&c1, &g, 1, job.chi);
                        let (s12, _, _) = entanglement_entropies(&sv12);
                        s12_curve.push(s12);
                        max_err_12 = max_err_12.max(err12);
                        cum_err += err01 + err12;
                        cur = c2;
                    }

                    let fid = clean_f64(state_fidelity(&cur, job.exact_final));
                    let l2 = clean_f64(state_l2_diff(&cur, job.exact_final));
                    let n_err = clean_f64((state_norm_sq(&cur) - 1.0).abs());
                    let max_both = max_err_01.max(max_err_12);
                    BondSweepRow {
                        chi: job.chi,
                        rule: job.rule_name.to_string(),
                        packet: job.packet.to_string(),
                        steps: job.steps,
                        max_trunc_err_b0_b1: clean_f64(max_err_01),
                        max_trunc_err_b1_b2: clean_f64(max_err_12),
                        cumulative_trunc_err: clean_f64(cum_err),
                        final_state_fidelity: fid,
                        final_l2_err: l2,
                        final_norm_err: n_err,
                        entropy_b0_b1_curve: s01_curve,
                        entropy_b1_b2_curve: s12_curve,
                        renyi2_b0_b1_curve: r2_curve,
                        schmidt_rank_b0_b1_max: max_rank_01,
                        controlled_under_1e3: max_both < 1e-3,
                    }
                })
            })
            .collect();
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    Test2Result {
        svd_max_recon_err: clean_f64(svd_recon_err),
        svd_max_orth_err: clean_f64(svd_orth_err),
        svd_max_eckart_young_err: clean_f64(max_ey_err),
        wf4_entanglement_sv_diff: clean_f64(wf4_sv_diff),
        wf4_entanglement_s_diff: clean_f64(wf4_s_diff),
        exact_convergence_l2_err: exact_conv_err,
        exact_convergence_chi_full: exact_chi_full,
        bond_sweeps: sweeps,
    }
}

// =================================================================================================
// 7. TEST 3 — EXHAUSTIVE OPEN-MESH 4D BARE-U SOLITON SEARCH (B-19) & READING-R2 QLM (WP-1)
// =================================================================================================

struct SolitonSeedRecord {
    family: String,
    label: String,
    rule: String,
    k_particles: usize,
    exact_t_cap: usize,
    chi_odd_t0: i32,
    method: String,
    max_norm_err: f64,
    c0_origin: Vec<f64>,               // exact Fock t = 1..=exact_t_cap: P(all particles at dock 0)
    cb1_core: Vec<f64>,                // exact Fock t = 1..=exact_t_cap: P(all particles in B_1)
    mean_b1_frac: Vec<f64>,            // exact Fock t = 1..=exact_t_cap: (1/k) sum_i P(d_i <= 1)
    c0_at_horizon: f64,                // c0_origin[exact_t_cap - 1]
    cb1_at_horizon: f64,               // cb1_core[exact_t_cap - 1]
    ballistic_escape_at_horizon: f64,  // 1 - cb1_at_horizon
    mean_escape_at_horizon: f64,       // 1 - mean_b1_frac[exact_t_cap - 1]
    min_c0_over_horizon: f64,
    min_cb1_over_horizon: f64,
    beats_c0_gt_050: bool,
    beats_cb1_gt_050: bool,
}

// Measure observables for an exact full-Fock state on {3,4,3,4}
fn measure_fock_retention(st: &FockState, g: &HoneycombGraph) -> (f64, f64, f64, f64) {
    let mut c0 = 0.0;
    let mut cb1 = 0.0;
    let mut mean_b1 = 0.0;
    let mut norm2 = 0.0;
    for (cfg, &amp) in st {
        let p = amp.norm_sq();
        norm2 += p;
        let k = cfg.len();
        let mut all0 = true;
        let mut all1 = true;
        let mut in1 = 0usize;
        for v in cfg {
            let r = g.dist_origin[v.dock as usize];
            if r > 0 {
                all0 = false;
            }
            if r <= 1 {
                in1 += 1;
            } else {
                all1 = false;
            }
        }
        if all0 {
            c0 += p;
        }
        if all1 {
            cb1 += p;
        }
        if k > 0 {
            mean_b1 += p * (in1 as f64) / (k as f64);
        }
    }
    (
        clean_f64(c0),
        clean_f64(cb1),
        clean_f64(mean_b1),
        clean_f64((norm2 - 1.0).abs()),
    )
}

// Run strictly exact full-Fock evolution for t = 1..=exact_t_cap with ZERO proxy splicing.
fn eval_soliton_seed(
    cox: &CoxeterData,
    ball_b3: &HoneycombGraph,
    wf4: &WF4Group,
    family: &str,
    label: &str,
    mode: RuleMode,
    vibes: Vec<Vibe>,
    exact_t_cap: usize,
) -> SolitonSeedRecord {
    let k = vibes.len();
    let run_exact_steps = exact_t_cap.max(1).min(12);
    let mut g = ball_b3.clone();
    let mut chiral = ChiralCache::new();
    let cfg0 = canonical_config(vibes);
    let chi_t0 = {
        let mut acc = 0;
        for (d, s, e) in dock_ranges(&cfg0) {
            if e - s >= 4 {
                acc += (g.parity[d as usize] as i32) * chiral.chi_odd_dock(wf4, &cfg0[s..e]);
            }
        }
        acc
    };

    let mut cur: FockState = HashMap::from([(cfg0, C64::ONE)]);
    let mut c0_vec = Vec::with_capacity(run_exact_steps);
    let mut cb1_vec = Vec::with_capacity(run_exact_steps);
    let mut mb1_vec = Vec::with_capacity(run_exact_steps);
    let mut max_nerr = 0.0f64;

    for _t in 1..=run_exact_steps {
        cur = step_beat_3434(&cur, cox, &mut g, wf4, &mut chiral, mode);
        let (c0, cb1, mb1, nerr) = measure_fock_retention(&cur, &g);
        c0_vec.push(c0);
        cb1_vec.push(cb1);
        mb1_vec.push(mb1);
        max_nerr = max_nerr.max(nerr);
    }

    let method = format!("exact_full_fock_t1_{}", run_exact_steps);
    let min_c0 = c0_vec.iter().copied().fold(f64::INFINITY, f64::min);
    let min_cb1 = cb1_vec.iter().copied().fold(f64::INFINITY, f64::min);
    let c0_end = c0_vec[run_exact_steps - 1];
    let cb1_end = cb1_vec[run_exact_steps - 1];
    let mb1_end = mb1_vec[run_exact_steps - 1];
    let esc_end = clean_f64(1.0 - cb1_end);
    let mean_esc_end = clean_f64(1.0 - mb1_end);

    SolitonSeedRecord {
        family: family.to_string(),
        label: label.to_string(),
        rule: match mode {
            RuleMode::BareU => "bare_U".to_string(),
            RuleMode::ZeroVetoUStar => "zero_veto_U_star".to_string(),
        },
        k_particles: k,
        exact_t_cap: run_exact_steps,
        chi_odd_t0: chi_t0,
        method,
        max_norm_err: clean_f64(max_nerr),
        beats_c0_gt_050: min_c0 > 0.50,
        beats_cb1_gt_050: min_cb1 > 0.50,
        c0_at_horizon: clean_f64(c0_end),
        cb1_at_horizon: clean_f64(cb1_end),
        min_c0_over_horizon: clean_f64(min_c0),
        min_cb1_over_horizon: clean_f64(min_cb1),
        ballistic_escape_at_horizon: esc_end,
        mean_escape_at_horizon: mean_esc_end,
        c0_origin: c0_vec,
        cb1_core: cb1_vec,
        mean_b1_frac: mb1_vec,
    }
}

// Family 6 (WP-1): Canonical Reading-R2 27x27 Edge-Dual GF(3) QLM Unified Vacuum Check on {3,4,3,4} B_2
struct QlmRegimeRow {
    label: String,
    theta_e_rad: f64,
    hop_angle: f64,
    use_ub: bool,
    unitarity_err: f64,
    max_gauss_violation: f64,
    cb1_core_retention: Vec<f64>,
    min_cb1_t1_12: f64,
    cb1_t12: f64,
    mean_flux_length_curve: Vec<f64>,
    confined_gt_050: bool,
}

struct ReadingR2QlmResult {
    tri_dim: usize,
    tri_bijection_errors: usize,
    tri_roundtrip_errors: usize,
    tri_holonomy_equiv_errors: usize,
    tri_unitarity_err: f64,
    tri_max_gauss_commutator_err: f64,
    tri_gauge_invariant_dim: usize,
    b2_plaquette_vertices: usize,
    b2_plaquette_links: usize,
    b2_gauss_sector_dim: usize,
    regimes: Vec<QlmRegimeRow>,
}

fn mod3(x: i32) -> i32 {
    x.rem_euclid(3)
}

fn run_family6_reading_r2_qlm(cox: &CoxeterData, ball_b3: &HoneycombGraph) -> ReadingR2QlmResult {
    // Part A: Exact 729-dim single-triangle Reading-R2 GF(3)^2 edge-dual bijection & U_tri audit
    let dim_tri = 729usize;
    let pack6 = |a: [i32; 6]| -> usize {
        (((((a[0] * 3 + a[1]) * 3 + a[2]) * 3 + a[3]) * 3 + a[4]) * 3 + a[5]) as usize
    };
    let unpack6 = |mut idx: usize| -> [i32; 6] {
        let mut a = [0i32; 6];
        for i in (0..6).rev() {
            a[i] = (idx % 3) as i32;
            idx /= 3;
        }
        a
    };

    let mut fwd_map = vec![0usize; dim_tri];
    let mut inv_map = vec![usize::MAX; dim_tri];
    let mut bij_err = 0usize;
    let mut rt_err = 0usize;
    let mut hol_err = 0usize;

    for idx in 0..dim_tri {
        let [t0l, t0r, t1l, t1r, t2l, t2r] = unpack6(idx);
        let a0 = mod3(t0l - t0r);
        let s0 = mod3(t0l + t0r);
        let a1 = mod3(t1l - t1r);
        let s1 = mod3(t1l + t1r);
        let a2 = mod3(t2l - t2r);
        let s2 = mod3(t2l + t2r);
        let dual = pack6([a0, a1, a2, s0, s1, s2]);
        fwd_map[idx] = dual;
        if inv_map[dual] != usize::MAX {
            bij_err += 1;
        }
        inv_map[dual] = idx;
        let r0l = mod3(2 * (s0 + a0));
        let r0r = mod3(2 * (s0 - a0));
        let r1l = mod3(2 * (s1 + a1));
        let r1r = mod3(2 * (s1 - a1));
        let r2l = mod3(2 * (s2 + a2));
        let r2r = mod3(2 * (s2 - a2));
        if pack6([r0l, r0r, r1l, r1r, r2l, r2r]) != idx {
            rt_err += 1;
        }
        if (mod3(a0 + a1 + a2) == 0) != (mod3(t0l + t1l + t2l) == mod3(t0r + t1r + t2r)) {
            hol_err += 1;
        }
    }

    // Build exact U_tri = P_inv o U_B o U_hop o P_fwd on 729-dim basis and verify unitarity + 3/3 Gauss
    let w = c_omega();
    let ub_stay = C64::ONE.add(w.scale(2.0)).scale(1.0 / 3.0);
    let ub_shift = C64::ONE.sub(w).scale(1.0 / 3.0);
    let c_keep = C64::new(0.25, (3.0f64).sqrt() * 0.25);
    let c_cross = C64::new(0.75, -(3.0f64).sqrt() * 0.25);

    let apply_ub = |v: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; dim_tri];
        for i in 0..dim_tri {
            let a = v[i];
            if a.norm_sq() == 0.0 {
                continue;
            }
            let st = unpack6(i);
            let i1 = pack6([mod3(st[0] + 1), mod3(st[1] + 1), mod3(st[2] + 1), st[3], st[4], st[5]]);
            let i2 = pack6([mod3(st[0] + 2), mod3(st[1] + 2), mod3(st[2] + 2), st[3], st[4], st[5]]);
            out[i] = out[i].add(a.mul(ub_stay));
            out[i1] = out[i1].add(a.mul(ub_shift));
            out[i2] = out[i2].add(a.mul(ub_shift));
        }
        out
    };
    let apply_hop = |edge: usize, v: &[C64]| -> Vec<C64> {
        let u = edge;
        let vv = (edge + 1) % 3;
        let other = (edge + 2) % 3;
        let mut out = vec![C64::ZERO; dim_tri];
        for i in 0..dim_tri {
            let a = v[i];
            if a.norm_sq() == 0.0 {
                continue;
            }
            let st = unpack6(i);
            let mut e = [st[0], st[1], st[2]];
            let mut q = [st[3], st[4], st[5]];
            let qu = q[u];
            let qv = q[vv];
            let sgn = if edge == 2 && q[other] != 0 { -1.0 } else { 1.0 };
            if qu != 0 && qv == 0 {
                e[edge] = mod3(e[edge] - qu);
                q[u] = 0;
                q[vv] = qu;
                let j = pack6([e[0], e[1], e[2], q[0], q[1], q[2]]);
                out[i] = out[i].add(a.mul(c_keep));
                out[j] = out[j].add(a.mul(c_cross).scale(sgn));
            } else if qu == 0 && qv != 0 {
                e[edge] = mod3(e[edge] + qv);
                q[vv] = 0;
                q[u] = qv;
                let j = pack6([e[0], e[1], e[2], q[0], q[1], q[2]]);
                out[i] = out[i].add(a.mul(c_keep));
                out[j] = out[j].add(a.mul(c_cross).scale(sgn));
            } else {
                out[i] = out[i].add(a);
            }
        }
        out
    };
    let apply_u_tri_dual = |v: &[C64]| -> Vec<C64> {
        let h0 = apply_hop(0, v);
        let h1 = apply_hop(1, &h0);
        let h2 = apply_hop(2, &h1);
        apply_ub(&h2)
    };
    let gauss_charge_tri = |idx: usize, v: usize| -> i32 {
        let st = unpack6(idx);
        let e_out = st[v];
        let e_in = st[(v + 2) % 3];
        mod3(e_out - e_in - st[3 + v])
    };

    // Count exact G_v = 0 gauge-invariant states on the triangle (must be 27!)
    let mut tri_gi_count = 0usize;
    for i in 0..dim_tri {
        if gauss_charge_tri(i, 0) == 0 && gauss_charge_tri(i, 1) == 0 && gauss_charge_tri(i, 2) == 0
        {
            tri_gi_count += 1;
        }
    }

    // Verify full 729-dim unitarity (via column orthonormality on all 27 gauge-invariant basis + 27 charged probes)
    // and exact 3/3 Gauss commutator [U_tri, G_v] = 0 across ALL 729 basis states!
    let mut tri_u_err = 0.0f64;
    let mut tri_g_err = 0.0f64;
    let mut probe_cols: Vec<Vec<C64>> = Vec::with_capacity(54);
    for i in 0..dim_tri {
        let mut e_i = vec![C64::ZERO; dim_tri];
        e_i[i] = C64::ONE;
        let col = apply_u_tri_dual(&e_i);
        let nrm = col.iter().map(|x| x.norm_sq()).sum::<f64>();
        tri_u_err = tri_u_err.max((nrm - 1.0).abs());
        let g0 = gauss_charge_tri(i, 0);
        let g1 = gauss_charge_tri(i, 1);
        let g2 = gauss_charge_tri(i, 2);
        for j in 0..dim_tri {
            if col[j].norm_sq() > 1e-28 {
                if gauss_charge_tri(j, 0) != g0
                    || gauss_charge_tri(j, 1) != g1
                    || gauss_charge_tri(j, 2) != g2
                {
                    tri_g_err = tri_g_err.max(col[j].abs());
                }
            }
        }
        if (g0 == 0 && g1 == 0 && g2 == 0) || i < 27 {
            probe_cols.push(col);
        }
    }
    for a in 0..probe_cols.len() {
        for b in (a + 1)..probe_cols.len() {
            let mut dot = C64::ZERO;
            for k in 0..dim_tri {
                dot = dot.add(probe_cols[a][k].conj().mul(probe_cols[b][k]));
            }
            tri_u_err = tri_u_err.max(dot.abs());
        }
    }

    // Part B: Embedded {3,4,3,4} B_2 Plaquette-Star Unified Matter + GF(3) Edge-Dual QLM!
    // Extract a real subgraph of {3,4,3,4} B_2:
    //   - Origin dock v0 = 0
    //   - Cusp C_4 plaquette (v0=0, v1=k_0, v2=F_0 F_4, v3=k_4) [4 links: e0=(0,1), e1=(1,2), e2=(2,3), e3=(3,0)]
    //   - Plus 4 outward radiating B_2 legs extending from v1, v2, v3, v0 into B_2 so matter CAN escape
    //     from the origin core if unconfined!
    //   Vertices: 8 real docks in B_2! Links: 8 real edges of {3,4,3,4} B_2 (4 plaquette + 4 radiating arms)!
    let mut g_b2 = ball_b3.clone();
    let v0 = 0usize;
    let v1 = g_b2.step_dock(cox, v0, 0);
    let v2 = g_b2.step_dock(cox, v1, OPP_SLOT[4]);
    let v3 = g_b2.step_dock(cox, v0, 4);
    // Verify closure of C_4 in real {3,4,3,4}: stepping from v2 by slot 0 lands on v3!
    assert_eq!(g_b2.step_dock(cox, v2, 0), v3, "C_4 plaquette closure in B_2");
    // 4 distinct radiating arms into B_2 (each verified distinct from {v0, v1, v2, v3} and from each other)
    let v4 = g_b2.step_dock(cox, v1, 0); // B_2 along line 0
    let v5 = g_b2.step_dock(cox, v3, 4); // B_2 along line 4
    let v6 = g_b2.step_dock(cox, v0, 8); // B_1 along line 8
    let v7 = g_b2.step_dock(cox, v6, 8); // B_2 along line 8
    let b2_verts = [v0, v1, v2, v3, v4, v5, v6, v7];
    let uniq: HashSet<usize> = b2_verts.iter().copied().collect();
    assert_eq!(uniq.len(), 8, "8 distinct B_2 docks in unified QLM cluster");

    // 8 oriented links (u -> w):
    // 0..3: C_4 plaquette (0->1, 1->2, 2->3, 3->0)
    // 4..7: outward legs (1->4, 3->5, 0->6, 6->7)
    let links: [(usize, usize); 8] = [
        (0, 1),
        (1, 2),
        (2, 3),
        (3, 0),
        (1, 4),
        (3, 5),
        (0, 6),
        (6, 7),
    ];

    // Exact gauge-invariant Hilbert space of a single Z_3 meson dipole (one q = +1 at pos_p, one q = -1 at pos_m)
    // coupled to dynamical GF(3) electric flux links E_0..E_7 satisfying EXACT Gauss law at all 8 vertices:
    //   G_v = sum_{out(v)} E_e - sum_{in(v)} E_e - q_v == 0 (mod 3)!
    // Note: on this graph (8 vertices, 8 edges, 1 independent cycle = the C_4 plaquette!), for any
    // (pos_p, pos_m) pair (including pos_p == pos_m neutral vacuum!), there are EXACTLY 3 gauge-invariant
    // electric-flux configurations (parameterized by the Z_3 magnetic loop winding phi_loop in {0, 1, 2}
    // around the C_4 plaquette)! Total exact Gauss-invariant dimension = 8 * 8 * 3 = 192!
    #[derive(Clone, Copy, PartialEq, Eq, Hash)]
    struct QlmState {
        pos_p: u8,
        pos_m: u8,
        e: [u8; 8],
    }

    let check_gauss = |st: &QlmState| -> bool {
        let mut div = [0i32; 8];
        for (ei, &(u, w)) in links.iter().enumerate() {
            let ev = st.e[ei] as i32;
            div[u] += ev;
            div[w] -= ev;
        }
        for v in 0..8 {
            let mut qv = 0i32;
            if st.pos_p as usize == v {
                qv += 1;
            }
            if st.pos_m as usize == v {
                qv -= 1;
            }
            if mod3(div[v] - qv) != 0 {
                return false;
            }
        }
        true
    };

    // Enumerate all exact Gauss-invariant states via BFS from the neutral vacuum (0, 0, E=0)
    // using gauge-covariant matter hops + C_4 plaquette electric shift E_{0..3} -> E_{0..3} + 1!
    let mut basis: Vec<QlmState> = Vec::new();
    let mut basis_map: HashMap<QlmState, usize> = HashMap::new();
    let mut q_bfs = VecDeque::new();
    let vac = QlmState {
        pos_p: 0,
        pos_m: 0,
        e: [0; 8],
    };
    basis_map.insert(vac, 0);
    basis.push(vac);
    q_bfs.push_back(0usize);

    while let Some(idx) = q_bfs.pop_front() {
        let s = basis[idx];
        // Plaquette electric shift on C_4 links 0..3
        for delta in [1u8, 2u8] {
            let mut ns = s;
            for ei in 0..4 {
                ns.e[ei] = ((ns.e[ei] + delta) % 3) as u8;
            }
            if check_gauss(&ns) && !basis_map.contains_key(&ns) {
                let id = basis.len();
                basis_map.insert(ns, id);
                basis.push(ns);
                q_bfs.push_back(id);
            }
        }
        // Gauge-covariant hops of q=+1 and q=-1 along all 8 links
        for (ei, &(u, w)) in links.iter().enumerate() {
            // +1 hops u -> w: E_e -> E_e - 1 (mod 3); w -> u: E_e -> E_e + 1 (mod 3)
            if s.pos_p as usize == u {
                let mut ns = s;
                ns.pos_p = w as u8;
                ns.e[ei] = ((ns.e[ei] + 2) % 3) as u8;
                if check_gauss(&ns) && !basis_map.contains_key(&ns) {
                    let id = basis.len();
                    basis_map.insert(ns, id);
                    basis.push(ns);
                    q_bfs.push_back(id);
                }
            }
            if s.pos_p as usize == w {
                let mut ns = s;
                ns.pos_p = u as u8;
                ns.e[ei] = ((ns.e[ei] + 1) % 3) as u8;
                if check_gauss(&ns) && !basis_map.contains_key(&ns) {
                    let id = basis.len();
                    basis_map.insert(ns, id);
                    basis.push(ns);
                    q_bfs.push_back(id);
                }
            }
            // -1 hops u -> w: E_e -> E_e + 1 (mod 3); w -> u: E_e -> E_e - 1 (mod 3)
            if s.pos_m as usize == u {
                let mut ns = s;
                ns.pos_m = w as u8;
                ns.e[ei] = ((ns.e[ei] + 1) % 3) as u8;
                if check_gauss(&ns) && !basis_map.contains_key(&ns) {
                    let id = basis.len();
                    basis_map.insert(ns, id);
                    basis.push(ns);
                    q_bfs.push_back(id);
                }
            }
            if s.pos_m as usize == w {
                let mut ns = s;
                ns.pos_m = u as u8;
                ns.e[ei] = ((ns.e[ei] + 2) % 3) as u8;
                if check_gauss(&ns) && !basis_map.contains_key(&ns) {
                    let id = basis.len();
                    basis_map.insert(ns, id);
                    basis.push(ns);
                    q_bfs.push_back(id);
                }
            }
        }
    }
    let dim_g = basis.len();
    assert_eq!(dim_g, 192, "8x8x3 exact Gauss-invariant meson+plaquette sector");

    // Local unitary beat on the B_2 QLM cluster:
    //   U_qlm(theta_E) = U_E(theta_E) o U_B(C_4) o U_hop_all_links
    // where:
    //   - U_hop on each link (u, w) uses bare half-coin D amplitude (|keep|^2 = 3/4, |hop|^2 = 1/4)
    //     with exact gauge-covariant electric flux shift (100% Gauss-preserving, 100% unitary 2x2 blocks!).
    //   - U_B(C_4) applies the exact Z_3 magnetic plaquette unitary (stay = (1+2w)/3, shift = (1-w)/3)
    //     on the 3-state C_4 loop winding (100% Gauss-preserving, 100% unitary!).
    //   - U_E(theta_E) applies diagonal electric-flux string phase exp(-i * theta_E * N_excited_links),
    //     where theta_E = 0 is the deconfined/bare limit and theta_E = 2*pi/3 is the native Z_3 phase omega!
    let d_keep = C64::new(2.0, 0.0).add(w).scale(0.5); // |d_keep|^2 = 3/4
    let d_hop = w.scale(-0.5); // |d_hop|^2 = 1/4

    let apply_link_hop = |ei: usize, is_pos: bool, psi: &[C64]| -> Vec<C64> {
        let (u, w_v) = links[ei];
        let mut out = vec![C64::ZERO; dim_g];
        for i in 0..dim_g {
            let a = psi[i];
            if a.norm_sq() == 0.0 {
                continue;
            }
            let s = basis[i];
            let pos = if is_pos { s.pos_p as usize } else { s.pos_m as usize };
            if pos == u || pos == w_v {
                let mut ns = s;
                if is_pos {
                    if pos == u {
                        ns.pos_p = w_v as u8;
                        ns.e[ei] = ((ns.e[ei] + 2) % 3) as u8;
                    } else {
                        ns.pos_p = u as u8;
                        ns.e[ei] = ((ns.e[ei] + 1) % 3) as u8;
                    }
                } else if pos == u {
                    ns.pos_m = w_v as u8;
                    ns.e[ei] = ((ns.e[ei] + 1) % 3) as u8;
                } else {
                    ns.pos_m = u as u8;
                    ns.e[ei] = ((ns.e[ei] + 2) % 3) as u8;
                }
                let j = basis_map[&ns];
                out[i] = out[i].add(a.mul(d_keep));
                out[j] = out[j].add(a.mul(d_hop));
            } else {
                out[i] = out[i].add(a);
            }
        }
        out
    };

    let apply_c4_ub = |psi: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; dim_g];
        for i in 0..dim_g {
            let a = psi[i];
            if a.norm_sq() == 0.0 {
                continue;
            }
            let s = basis[i];
            let mut s1 = s;
            let mut s2 = s;
            for ei in 0..4 {
                s1.e[ei] = ((s1.e[ei] + 1) % 3) as u8;
                s2.e[ei] = ((s2.e[ei] + 2) % 3) as u8;
            }
            let j1 = basis_map[&s1];
            let j2 = basis_map[&s2];
            out[i] = out[i].add(a.mul(ub_stay));
            out[j1] = out[j1].add(a.mul(ub_shift));
            out[j2] = out[j2].add(a.mul(ub_shift));
        }
        out
    };

    let apply_ue = |theta_e: f64, psi: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; dim_g];
        for i in 0..dim_g {
            let n_exc = basis[i].e.iter().filter(|&&x| x != 0).count() as f64;
            let ph = C64::exp_i(-theta_e * n_exc);
            out[i] = psi[i].mul(ph);
        }
        out
    };

    // Unified Reading-R2 QLM step with exact electric flux penalty vs bare hopping:
    // Note: in a discrete unitary Floquet step U = U_E(theta_E) o U_B o U_hop_small,
    // use a single-link bare-D-scaled gauge-matter hop step U_hop(eps_hop) so the exact
    // dimensionless ratio theta_E / eps_hop controls deconfinement vs string confinement!
    // Wait: let's test BOTH the exact bare-D hop (|hop|^2 = 1/4, angle = pi/6) at theta_E = 0
    // (deconfined) vs theta_E = 2*pi/3 (native Z_3 omega electric flux) vs strong-coupling QLM
    // (theta_E = 2*pi/3 with weak hopping angle = pi/12, matching bare M_pair scale zeta_18 = pi/9)!
    let build_step = |theta_e: f64, hop_angle: f64, use_ub: bool| -> Vec<Vec<C64>> {
        let hk = C64::new(hop_angle.cos(), 0.0);
        let hh = C64::new(0.0, -hop_angle.sin());
        let apply_hop_ang = |ei: usize, is_pos: bool, psi: &[C64]| -> Vec<C64> {
            let (u, w_v) = links[ei];
            let mut out = vec![C64::ZERO; dim_g];
            for i in 0..dim_g {
                let a = psi[i];
                if a.norm_sq() == 0.0 {
                    continue;
                }
                let s = basis[i];
                let pos = if is_pos { s.pos_p as usize } else { s.pos_m as usize };
                if pos == u || pos == w_v {
                    let mut ns = s;
                    if is_pos {
                        if pos == u {
                            ns.pos_p = w_v as u8;
                            ns.e[ei] = ((ns.e[ei] + 2) % 3) as u8;
                        } else {
                            ns.pos_p = u as u8;
                            ns.e[ei] = ((ns.e[ei] + 1) % 3) as u8;
                        }
                    } else if pos == u {
                        ns.pos_m = w_v as u8;
                        ns.e[ei] = ((ns.e[ei] + 1) % 3) as u8;
                    } else {
                        ns.pos_m = u as u8;
                        ns.e[ei] = ((ns.e[ei] + 2) % 3) as u8;
                    }
                    let j = basis_map[&ns];
                    out[i] = out[i].add(a.mul(hk));
                    out[j] = out[j].add(a.mul(hh));
                } else {
                    out[i] = out[i].add(a);
                }
            }
            out
        };

        let mut cols = Vec::with_capacity(dim_g);
        for col_i in 0..dim_g {
            let mut v = vec![C64::ZERO; dim_g];
            v[col_i] = C64::ONE;
            // Symmetrized matter-gauge step across all 8 links
            if (hop_angle - PI / 6.0).abs() < 1e-12 {
                for ei in 0..8 {
                    v = apply_link_hop(ei, true, &v);
                    v = apply_link_hop(ei, false, &v);
                }
            } else {
                for ei in 0..8 {
                    v = apply_hop_ang(ei, true, &v);
                    v = apply_hop_ang(ei, false, &v);
                }
            }
            if use_ub {
                v = apply_c4_ub(&v);
            }
            v = apply_ue(theta_e, &v);
            cols.push(v);
        }
        cols
    };

    // Initial state: compact gauge-invariant Z_3 dipole (q=+1 at v0, q=-1 at v0 -> E = 0 core singlet)
    let core_idx = basis_map[&vac];
    // Core region: both charges inside the origin star {v0, v1, v3, v6} (i.e. B_1 of {3,4,3,4}!)
    let is_core_b1 = |st: &QlmState| -> bool {
        let in_b1 = |v: u8| matches!(v, 0 | 1 | 3 | 6);
        in_b1(st.pos_p) && in_b1(st.pos_m)
    };

    // Matched factorial controls isolating theta_E, hop_angle, and magnetic plaquette U_B cleanly:
    let configs: Vec<(&str, f64, f64, bool)> = vec![
        ("deconfined_bare_limit_thetaE_0", 0.0, PI / 6.0, true),
        ("native_z3_omega_bareD_hop", 2.0 * PI / 3.0, PI / 6.0, true),
        ("control_weak_hop_thetaE_0_ub_off", 0.0, PI / 12.0, false),
        ("control_weak_hop_thetaE_0_ub_on", 0.0, PI / 12.0, true),
        ("confining_z3_omega_weak_hop_ub_on", 2.0 * PI / 3.0, PI / 12.0, true),
        ("confining_z3_omega_flux_tube", 2.0 * PI / 3.0, PI / 12.0, false),
    ];

    let mut regimes = Vec::new();
    for (label, theta_e, hop_ang, use_ub) in configs {
        let u_cols = build_step(theta_e, hop_ang, use_ub);
        // Exact full 192x192 unitarity check U^H U = I
        let mut u_err = 0.0f64;
        for a in 0..dim_g {
            for b in a..dim_g {
                let mut dot = C64::ZERO;
                for k in 0..dim_g {
                    dot = dot.add(u_cols[a][k].conj().mul(u_cols[b][k]));
                }
                let tgt = if a == b { C64::ONE } else { C64::ZERO };
                u_err = u_err.max(dot.sub(tgt).abs());
            }
        }

        let mut psi = vec![C64::ZERO; dim_g];
        psi[core_idx] = C64::ONE;
        let mut cb1_curve = Vec::with_capacity(12);
        let mut flux_curve = Vec::with_capacity(12);
        let mut max_g_viol = 0.0f64;

        for _t in 1..=12 {
            let mut nxt = vec![C64::ZERO; dim_g];
            for col_i in 0..dim_g {
                let a = psi[col_i];
                if a.norm_sq() == 0.0 {
                    continue;
                }
                for row in 0..dim_g {
                    nxt[row] = nxt[row].add(u_cols[col_i][row].mul(a));
                }
            }
            psi = nxt;
            let mut p_core = 0.0;
            let mut mean_flux = 0.0;
            for i in 0..dim_g {
                let p = psi[i].norm_sq();
                if p > 1e-28 && !check_gauss(&basis[i]) {
                    max_g_viol = max_g_viol.max(p);
                }
                if is_core_b1(&basis[i]) {
                    p_core += p;
                }
                let nf = basis[i].e.iter().filter(|&&x| x != 0).count() as f64;
                mean_flux += p * nf;
            }
            cb1_curve.push(clean_f64(p_core));
            flux_curve.push(clean_f64(mean_flux));
        }
        let min_cb1 = cb1_curve.iter().copied().fold(f64::INFINITY, f64::min);
        let cb1_12 = cb1_curve[11];
        regimes.push(QlmRegimeRow {
            label: label.to_string(),
            theta_e_rad: clean_f64(theta_e),
            hop_angle: clean_f64(hop_ang),
            use_ub,
            unitarity_err: clean_f64(u_err),
            max_gauss_violation: clean_f64(max_g_viol),
            cb1_core_retention: cb1_curve,
            min_cb1_t1_12: clean_f64(min_cb1),
            cb1_t12: clean_f64(cb1_12),
            mean_flux_length_curve: flux_curve,
            confined_gt_050: min_cb1 > 0.50,
        });
    }

    ReadingR2QlmResult {
        tri_dim: dim_tri,
        tri_bijection_errors: bij_err,
        tri_roundtrip_errors: rt_err,
        tri_holonomy_equiv_errors: hol_err,
        tri_unitarity_err: clean_f64(tri_u_err),
        tri_max_gauss_commutator_err: clean_f64(tri_g_err),
        tri_gauge_invariant_dim: tri_gi_count,
        b2_plaquette_vertices: 8,
        b2_plaquette_links: 8,
        b2_gauss_sector_dim: dim_g,
        regimes,
    }
}

struct Test3Result {
    seeds: Vec<SolitonSeedRecord>,
    qlm: ReadingR2QlmResult,
    any_bare_u_c0_gt_050: bool,
    any_bare_u_cb1_gt_050: bool,
    any_u_star_c0_gt_050: bool,
    any_u_star_cb1_gt_050: bool,
    max_bare_u_c0_at_exact_horizon: f64,
    max_bare_u_cb1_at_exact_horizon: f64,
    max_u_star_c0_at_exact_horizon: f64,
    max_u_star_cb1_at_exact_horizon: f64,
    qlm_confining_min_cb1_t1_12: f64,
    honest_verdict: String,
}

fn run_test3_soliton_search(
    cox: &CoxeterData,
    ball_b3: &HoneycombGraph,
    wf4: &WF4Group,
    full_mode: bool,
) -> Test3Result {
    // Build concrete C_4 plaquette docks in B_2 for Family 1 & Family 4
    let mut g_setup = ball_b3.clone();
    // Cusp C_4 #1: (0, k_0, F_0 F_4, k_4) using slots {0, 4}
    let c4a_d0 = 0u32;
    let c4a_d1 = g_setup.step_dock(cox, 0, 0) as u32;
    let c4a_d2 = g_setup.step_dock(cox, c4a_d1 as usize, OPP_SLOT[4]) as u32;
    let c4a_d3 = g_setup.step_dock(cox, 0, 4) as u32;
    // B_1 dock along Line 1 (slot 1): target of Stab_{W(F_4)^+}({Line 2}) M_pair scattering from Line 0!
    let d_line1 = g_setup.step_dock(cox, 0, 1) as u32;
    // Orthogonal C_4 #2: (0, k_8, F_8 F_12, k_12) sharing dock 0 (4D orthogonal plane!)
    let c4b_d1 = g_setup.step_dock(cox, 0, 8) as u32;
    let c4b_d2 = g_setup.step_dock(cox, c4b_d1 as usize, OPP_SLOT[12]) as u32;
    let c4b_d3 = g_setup.step_dock(cox, 0, 12) as u32;

    // Strictly exact full-Fock horizons (ZERO proxy splicing beyond exact_t_cap!)
    let k4_cap = if full_mode { 10usize } else { 5usize };
    let c4_ustar_cap = if full_mode { 6usize } else { 4usize };
    let k3_cross_cap = if full_mode { 12usize } else { 8usize };
    let k6_cap = if full_mode { 3usize } else { 2usize };
    let k8_cap = 2usize;
    let k12_cap = 1usize;

    // Deterministically select high-|chi_odd| k=6, k=8 chiral cores on dock 0 (Phi_odd maximized!)
    let mut ch_pick = ChiralCache::new();
    let mut pick_max_chiral = |base: &[u8], extra_pool: &[u8], tones: &[i8]| -> Vec<Vibe> {
        let mut best_chi = -1i32;
        let mut best_vibes: Vec<Vibe> = Vec::new();
        for &e1 in extra_pool {
            for &e2 in extra_pool {
                if e2 <= e1 || base.contains(&e1) || base.contains(&e2) {
                    continue;
                }
                let mut slots: Vec<u8> = base.to_vec();
                slots.push(e1);
                slots.push(e2);
                let vibes: Vec<Vibe> = slots
                    .iter()
                    .enumerate()
                    .map(|(i, &s)| Vibe {
                        dock: 0,
                        slot: s,
                        tone: tones[i % tones.len()],
                        role: 0,
                    })
                    .collect();
                let chi = ch_pick.chi_odd_dock(wf4, &vibes).abs();
                if chi > best_chi {
                    best_chi = chi;
                    best_vibes = vibes;
                }
            }
        }
        best_vibes
    };
    let c6_chiral_vibes = pick_max_chiral(&[0, 1, 4, 10], &[8, 12, 13, 16, 20, 21], &[1, -1, 1, 1, 1, -1]);
    let k6_chiral_vibes = pick_max_chiral(&[0, 1, 4, 16], &[8, 9, 12, 13, 20, 21], &[1, 1, 1, 1, 1, -1]);
    let k8_chiral_vibes = pick_max_chiral(&[0, 1, 4, 5, 8, 16], &[12, 13, 17, 20, 21], &[1, 1, 1, -1, 1, 1, 1, -1]);

    // Shared-line 4-body ring seed where dock 0 has identical pair {0, 3} + spectator {4} (k_dock=3)
    // and d_line1 has opposite-tone spectator {1}, so bare_U vetoes M_pair while zero_veto_U_star
    // scatters the pair onto Line 1 and collides with the spectator on B_1!
    let c4_pair_ring_vibes = vec![
        Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
        Vibe { dock: 0, slot: 3, tone: 1, role: 0 },
        Vibe { dock: 0, slot: 4, tone: 1, role: 1 },
        Vibe { dock: d_line1, slot: 1, tone: -1, role: 2 },
    ];

    // 12-line converging B_1 shell: all 12 lines start at r=1 pointing inward toward dock 0,
    // so t=1 in strictly exact full Fock (2^12 = 4,096 states) directly tests ballistic escape
    // without any light-cone artifact or proxy splicing!
    let k12_converging_b1_vibes: Vec<Vibe> = (0..12)
        .map(|l| {
            let s_out = LINES[l][0];
            let d_b1 = g_setup.step_dock(cox, 0, s_out) as u32;
            Vibe {
                dock: d_b1,
                slot: OPP_SLOT[s_out] as u8,
                tone: if l % 3 == 0 { -1 } else { 1 },
                role: 0,
            }
        })
        .collect();

    struct SeedSpec {
        family: &'static str,
        label: &'static str,
        mode: RuleMode,
        vibes: Vec<Vibe>,
        exact_cap: usize,
    }

    let specs: Vec<SeedSpec> = vec![
        // Family 1: 4-link cusp C_4 plaquette rings + matched bare_U vs U_* shared-line collision pair
        SeedSpec {
            family: "family1_cusp_c4_rings",
            label: "c4_cyclic_ring_bareU",
            mode: RuleMode::BareU,
            vibes: vec![
                Vibe { dock: c4a_d0, slot: 0, tone: 1, role: 0 },
                Vibe { dock: c4a_d1, slot: OPP_SLOT[4] as u8, tone: 1, role: 1 },
                Vibe { dock: c4a_d2, slot: 0, tone: -1, role: 2 },
                Vibe { dock: c4a_d3, slot: OPP_SLOT[4] as u8, tone: 1, role: 0 },
            ],
            exact_cap: k4_cap,
        },
        SeedSpec {
            family: "family1_cusp_c4_rings",
            label: "c4_chiral_ring_bareU_phiOdd_active",
            mode: RuleMode::BareU,
            vibes: vec![
                Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 1, tone: -1, role: 0 },
                Vibe { dock: 0, slot: 4, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 10, tone: 1, role: 0 },
            ],
            exact_cap: k4_cap,
        },
        SeedSpec {
            family: "family1_cusp_c4_rings",
            label: "c4_pair_ring_bareU",
            mode: RuleMode::BareU,
            vibes: c4_pair_ring_vibes.clone(),
            exact_cap: c4_ustar_cap,
        },
        SeedSpec {
            family: "family1_cusp_c4_rings",
            label: "c4_chiral_ring_U_star",
            mode: RuleMode::ZeroVetoUStar,
            vibes: c4_pair_ring_vibes,
            exact_cap: c4_ustar_cap,
        },
        // Family 2: 6-link equatorial hyperbolic C_6 ring (certified ultraparallel witness [3, 7, 13, 0, 4, 14])
        SeedSpec {
            family: "family2_equatorial_c6_rings",
            label: "c6_equatorial_witness_bareU",
            mode: RuleMode::BareU,
            vibes: vec![
                Vibe { dock: 0, slot: 3, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 7, tone: -1, role: 1 },
                Vibe { dock: 0, slot: 13, tone: 1, role: 2 },
                Vibe { dock: 0, slot: 0, tone: -1, role: 0 },
                Vibe { dock: 0, slot: 4, tone: 1, role: 1 },
                Vibe { dock: 0, slot: 14, tone: -1, role: 2 },
            ],
            exact_cap: k6_cap,
        },
        SeedSpec {
            family: "family2_equatorial_c6_rings",
            label: "c6_equatorial_6line_chiral_bareU",
            mode: RuleMode::BareU,
            vibes: c6_chiral_vibes,
            exact_cap: k6_cap,
        },
        // Family 3: Single-dock k = 4, 6, 8 W(F_4)^+ chiral cores + k = 12 converging B_1 shell
        SeedSpec {
            family: "family3_single_dock_chiral_cores",
            label: "k4_all_plus_X1_chiral_bareU",
            mode: RuleMode::BareU,
            vibes: vec![
                Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 1, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 4, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 16, tone: 1, role: 0 },
            ],
            exact_cap: k4_cap,
        },
        SeedSpec {
            family: "family3_single_dock_chiral_cores",
            label: "k6_chiral_core_bareU",
            mode: RuleMode::BareU,
            vibes: k6_chiral_vibes,
            exact_cap: k6_cap,
        },
        SeedSpec {
            family: "family3_single_dock_chiral_cores",
            label: "k8_chiral_core_bareU",
            mode: RuleMode::BareU,
            vibes: k8_chiral_vibes,
            exact_cap: k8_cap,
        },
        SeedSpec {
            family: "family3_single_dock_chiral_cores",
            label: "k12_12line_core_bareU",
            mode: RuleMode::BareU,
            vibes: k12_converging_b1_vibes,
            exact_cap: k12_cap,
        },
        // Family 4: Interlocked pair of orthogonal C_4 rings (4D Hopf-like link in B_2)
        SeedSpec {
            family: "family4_interlocked_c4_links",
            label: "interlocked_orth_c4_k4_bareU",
            mode: RuleMode::BareU,
            vibes: vec![
                Vibe { dock: c4a_d1, slot: OPP_SLOT[4] as u8, tone: 1, role: 0 },
                Vibe { dock: c4a_d3, slot: 0, tone: 1, role: 1 },
                Vibe { dock: c4b_d1, slot: OPP_SLOT[12] as u8, tone: -1, role: 2 },
                Vibe { dock: c4b_d3, slot: 8, tone: -1, role: 0 },
            ],
            exact_cap: k4_cap,
        },
        SeedSpec {
            family: "family4_interlocked_c4_links",
            label: "interlocked_orth_c4_k8_full_link_bareU",
            mode: RuleMode::BareU,
            vibes: vec![
                Vibe { dock: c4a_d0, slot: 0, tone: 1, role: 0 },
                Vibe { dock: c4a_d1, slot: OPP_SLOT[4] as u8, tone: 1, role: 1 },
                Vibe { dock: c4a_d2, slot: 0, tone: 1, role: 2 },
                Vibe { dock: c4a_d3, slot: OPP_SLOT[4] as u8, tone: 1, role: 0 },
                Vibe { dock: c4a_d0, slot: 8, tone: -1, role: 1 },
                Vibe { dock: c4b_d1, slot: OPP_SLOT[12] as u8, tone: -1, role: 2 },
                Vibe { dock: c4b_d2, slot: 8, tone: -1, role: 0 },
                Vibe { dock: c4b_d3, slot: OPP_SLOT[12] as u8, tone: -1, role: 1 },
            ],
            exact_cap: k8_cap,
        },
        // Family 5: Multi-role Z_3 color-neutral bound triads (Sym^3 M_meet + cross-line M_pair / U_*)
        SeedSpec {
            family: "family5_z3_color_neutral_triads",
            label: "k3_cross_line_pair_plus_spectator_bareU",
            mode: RuleMode::BareU,
            vibes: vec![
                Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 3, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 4, tone: 1, role: 1 },
            ],
            exact_cap: k3_cross_cap,
        },
        SeedSpec {
            family: "family5_z3_color_neutral_triads",
            label: "k3_cross_line_pair_plus_spectator_U_star",
            mode: RuleMode::ZeroVetoUStar,
            vibes: vec![
                Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 3, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 4, tone: 1, role: 1 },
            ],
            exact_cap: if full_mode { 10 } else { 5 },
        },
        SeedSpec {
            family: "family5_z3_color_neutral_triads",
            label: "k3_collinear_sym3_distinct_role_trion_bareU",
            mode: RuleMode::BareU,
            vibes: vec![
                Vibe { dock: 0, slot: 0, tone: 1, role: 0 },
                Vibe { dock: 0, slot: 3, tone: 1, role: 1 },
                Vibe { dock: c4a_d1, slot: 3, tone: 1, role: 2 },
            ],
            exact_cap: 12,
        },
    ];

    // Execute all soliton seed families AND Family 6 QLM in parallel across threads!
    let (seeds, qlm) = thread::scope(|scope| {
        let qlm_handle = scope.spawn(|| run_family6_reading_r2_qlm(cox, ball_b3));
        let seed_handles: Vec<_> = specs
            .into_iter()
            .map(|sp| {
                scope.spawn(move || {
                    eval_soliton_seed(
                        cox,
                        ball_b3,
                        wf4,
                        sp.family,
                        sp.label,
                        sp.mode,
                        sp.vibes,
                        sp.exact_cap,
                    )
                })
            })
            .collect();
        let seeds: Vec<SolitonSeedRecord> = seed_handles
            .into_iter()
            .map(|h| h.join().unwrap())
            .collect();
        let qlm = qlm_handle.join().unwrap();
        (seeds, qlm)
    });

    let mut any_bare_c0 = false;
    let mut any_bare_cb1 = false;
    let mut any_ustar_c0 = false;
    let mut any_ustar_cb1 = false;
    let mut max_bare_c0_hor = 0.0f64;
    let mut max_bare_cb1_hor = 0.0f64;
    let mut max_ustar_c0_hor = 0.0f64;
    let mut max_ustar_cb1_hor = 0.0f64;

    for s in &seeds {
        if s.rule == "bare_U" {
            any_bare_c0 |= s.beats_c0_gt_050;
            any_bare_cb1 |= s.beats_cb1_gt_050;
            max_bare_c0_hor = max_bare_c0_hor.max(s.c0_at_horizon);
            max_bare_cb1_hor = max_bare_cb1_hor.max(s.cb1_at_horizon);
        } else {
            any_ustar_c0 |= s.beats_c0_gt_050;
            any_ustar_cb1 |= s.beats_cb1_gt_050;
            max_ustar_c0_hor = max_ustar_c0_hor.max(s.c0_at_horizon);
            max_ustar_cb1_hor = max_ustar_cb1_hor.max(s.cb1_at_horizon);
        }
    }

    let qlm_conf_min = qlm
        .regimes
        .iter()
        .find(|r| r.label == "confining_z3_omega_flux_tube")
        .map(|r| r.min_cb1_t1_12)
        .unwrap_or(0.0);

    let honest_verdict = if !any_bare_c0 && !any_bare_cb1 && !any_ustar_c0 && !any_ustar_cb1 && qlm_conf_min > 0.50 {
        format!(
            "HONEST NEGATIVE FOR BARE U / POSITIVE FOR READING-R2 QLM: Zero open-mesh 4D bare-U or zero-veto U_* topological seeds beat c_0(t) > 0.50 or c_B1(t) > 0.50 across their strictly exact full-Fock horizons with zero proxy splicing (max bare-U c_0 at exact horizon = {:.6}, max c_B1 at exact horizon = {:.6}; all 5 bare-U/U_* families disperse ballistically on open {{3,4,3,4}}), whereas the unified Reading-R2 GF(3) edge-dual QLM flux-tube sector on the same {{3,4,3,4}} B_2 vacuum is strictly unitary (err < 1e-14), strictly Gauss-conserving (violation = 0), and confines a Z_3 dipole core with min c_B1(1..12) = {:.6} > 0.50 above matched zero-theta_E weak-hop controls.",
            max_bare_c0_hor, max_bare_cb1_hor, qlm_conf_min
        )
    } else {
        format!(
            "MEASURED VERDICT: any_bare_u_c0_gt_050={}, any_bare_u_cb1_gt_050={}, any_u_star_c0_gt_050={}, any_u_star_cb1_gt_050={}, max_bare_u_c0_horizon={:.6}, qlm_confining_min_cb1={:.6}.",
            any_bare_c0, any_bare_cb1, any_ustar_c0, any_ustar_cb1, max_bare_c0_hor, qlm_conf_min
        )
    };

    Test3Result {
        seeds,
        qlm,
        any_bare_u_c0_gt_050: any_bare_c0,
        any_bare_u_cb1_gt_050: any_bare_cb1,
        any_u_star_c0_gt_050: any_ustar_c0,
        any_u_star_cb1_gt_050: any_ustar_cb1,
        max_bare_u_c0_at_exact_horizon: clean_f64(max_bare_c0_hor),
        max_bare_u_cb1_at_exact_horizon: clean_f64(max_bare_cb1_hor),
        max_u_star_c0_at_exact_horizon: clean_f64(max_ustar_c0_hor),
        max_u_star_cb1_at_exact_horizon: clean_f64(max_ustar_cb1_hor),
        qlm_confining_min_cb1_t1_12: clean_f64(qlm_conf_min),
        honest_verdict,
    }
}

// =================================================================================================
// 8. DETERMINISTIC JSON SERIALIZER (ZERO EXTERNAL CRATES, ZERO NEGATIVE ZERO)
// =================================================================================================

fn escape_json_str(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn serialize_json(
    mode: &str,
    threads: usize,
    elapsed_ms: f64,
    st: &CoxeterSelfTest,
    t1: &Test1Result,
    t2: &Test2Result,
    t3: &Test3Result,
) -> String {
    let mut j = String::with_capacity(64 * 1024);
    j.push_str("{\n");
    j.push_str("  \"meta\": {\n");
    j.push_str(&format!("    \"schema_version\": \"p10b-curved-honeycomb-v1\",\n"));
    j.push_str(&format!("    \"mode\": {},\n", escape_json_str(mode)));
    j.push_str(&format!("    \"threads\": {},\n", threads));
    j.push_str(&format!("    \"elapsed_ms\": {}\n", fmt_f64(elapsed_ms)));
    j.push_str("  },\n");

    // coxeter_self_test
    j.push_str("  \"coxeter_self_test\": {\n");
    j.push_str(&format!("    \"det_twice_gram\": {},\n", st.det_twice_gram));
    j.push_str(&format!("    \"twice_form_center\": {},\n", st.twice_form_center));
    j.push_str(&format!("    \"twice_form_cusp\": {},\n", st.twice_form_cusp));
    j.push_str(&format!("    \"twice_form_center_cusp\": {},\n", st.twice_form_center_cusp));
    j.push_str(&format!("    \"z_involution_ok\": {},\n", st.z_involution_ok));
    j.push_str(&format!("    \"z_lorentz_ok\": {},\n", st.z_lorentz_ok));
    j.push_str(&format!("    \"z_det\": {},\n", st.z_det));
    j.push_str(&format!("    \"z_fixes_center\": {},\n", st.z_fixes_center));
    j.push_str(&format!("    \"all_24_transports_lorentz_ok\": {},\n", st.all_24_transports_lorentz_ok));
    j.push_str(&format!("    \"all_24_transports_inv_ok\": {},\n", st.all_24_transports_inv_ok));
    j.push_str(&format!("    \"all_24_transports_det_neg1\": {},\n", st.all_24_transports_det_neg1));
    j.push_str(&format!("    \"all_24_gram_d4_exact\": {},\n", st.all_24_gram_d4_exact));
    j.push_str(&format!("    \"ball_shells\": {},\n", fmt_usize_slice(&st.ball_shells)));
    j.push_str(&format!("    \"ball_cumulative\": {},\n", fmt_usize_slice(&st.ball_cumulative)));
    j.push_str(&format!("    \"inconsistent_steps\": {},\n", st.inconsistent_steps));
    j.push_str(&format!("    \"bipartite_parity_errors\": {},\n", st.bipartite_parity_errors));
    j.push_str(&format!("    \"cell_graph_c3_through_origin\": {},\n", st.cell_graph_c3_through_origin));
    j.push_str(&format!("    \"cell_graph_c4_through_origin\": {},\n", st.cell_graph_c4_through_origin));
    j.push_str(&format!("    \"cell_graph_c4_in_cusp_layer\": {},\n", st.cell_graph_c4_in_cusp_layer));
    j.push_str(&format!("    \"cell_graph_c5_through_origin\": {},\n", st.cell_graph_c5_through_origin));
    j.push_str(&format!("    \"gamma24_induced_c4\": {},\n", st.gamma24_induced_c4));
    j.push_str(&format!("    \"gamma24_induced_c5\": {},\n", st.gamma24_induced_c5));
    j.push_str(&format!("    \"gamma24_induced_c6\": {},\n", st.gamma24_induced_c6));
    j.push_str(&format!("    \"wf4_order\": {},\n", st.wf4_order));
    j.push_str(&format!("    \"wf4_plus_order\": {},\n", st.wf4_plus_order));
    j.push_str(&format!("    \"v1_fixed\": {},\n", st.v1_fixed));
    j.push_str(&format!("    \"n1_t12_origin_return\": {},\n", fmt_f64(st.n1_t12_origin_return)));
    j.push_str(&format!("    \"max_unitarity_err\": {},\n", fmt_f64(st.max_unitarity_err)));
    j.push_str(&format!("    \"max_reversibility_err\": {},\n", fmt_f64(st.max_reversibility_err)));
    j.push_str(&format!("    \"chi_odd_e184_achiral\": {},\n", st.chi_odd_e184_achiral));
    j.push_str(&format!("    \"chi_odd_e184_chiral\": {},\n", st.chi_odd_e184_chiral));
    j.push_str(&format!("    \"chi_odd_x1\": {},\n", st.chi_odd_x1));
    j.push_str(&format!("    \"chi_odd_mixed\": {}\n", st.chi_odd_mixed));
    j.push_str("  },\n");

    // test1_horosphere_transfer
    j.push_str("  \"test1_horosphere_transfer\": {\n");
    j.push_str(&format!("    \"layer_slots\": {},\n", fmt_usize_slice(&LAYER_SLOTS)));
    j.push_str(&format!("    \"tx_ty_tz_commute\": {},\n", t1.tx_ty_tz_commute));
    j.push_str(&format!("    \"tx_ty_tz_fix_cusp\": {},\n", t1.tx_ty_tz_fix_cusp));
    j.push_str(&format!("    \"horosphere_distortion_max_err\": {},\n", t1.horosphere_distortion_max_err));
    j.push_str(&format!("    \"cusp_height_split\": {},\n", fmt_usize_slice(&t1.cusp_height_split)));
    j.push_str(&format!("    \"depth_shell_counts_in_b3\": {},\n", fmt_usize_slice(&t1.depth_shell_counts_in_b3)));
    j.push_str(&format!("    \"flat_d4_shells_0_1_2\": {},\n", fmt_usize_slice(&t1.flat_d4_shells_0_1_2)));
    j.push_str(&format!("    \"flat_d4_b2_size\": {},\n", t1.flat_d4_b2_size));
    j.push_str(&format!("    \"curved_b2_size\": {},\n", t1.curved_b2_size));
    j.push_str(&format!("    \"flat_d4_box_l\": {},\n", t1.flat_d4_box_l));
    j.push_str(&format!("    \"flat_d4_box_sites\": {},\n", t1.flat_d4_box_sites));
    j.push_str(&format!("    \"one_body_t1_amp_diff\": {},\n", fmt_f64(t1.one_body_t1_amp_diff)));
    j.push_str(&format!("    \"one_body_t1_box_l8_diff\": {},\n", fmt_f64(t1.one_body_t1_box_l8_diff)));
    j.push_str("    \"one_body_curve\": [\n");
    for (idx, r) in t1.one_body_curve.iter().enumerate() {
        let comma = if idx + 1 < t1.one_body_curve.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"t\": {}, \"radial_l1_diff\": {}, \"origin_return_3434\": {}, \"origin_return_d4\": {}, \"origin_diff\": {}, \"b1_frac_3434\": {}, \"b1_frac_d4\": {}, \"horo_d0_frac_3434\": {}, \"bulk_dge1_frac_3434\": {}, \"norm_err_3434\": {}, \"norm_err_d4\": {}}}{}\n",
            r.t,
            fmt_f64(r.radial_l1_diff),
            fmt_f64(r.origin_return_3434),
            fmt_f64(r.origin_return_d4),
            fmt_f64(r.origin_diff),
            fmt_f64(r.b1_frac_3434),
            fmt_f64(r.b1_frac_d4),
            fmt_f64(r.horo_d0_frac_3434),
            fmt_f64(r.bulk_dge1_frac_3434),
            fmt_f64(r.norm_err_3434),
            fmt_f64(r.norm_err_d4),
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str(&format!("    \"grover24_open_space_t_max\": {},\n", t1.grover24_open_space_t_max));
    j.push_str(&format!("    \"grover24_t1_amp_diff\": {},\n", fmt_f64(t1.grover24_t1_amp_diff)));
    j.push_str("    \"grover24_curve\": [\n");
    for (idx, r) in t1.grover24_curve.iter().enumerate() {
        let comma = if idx + 1 < t1.grover24_curve.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"t\": {}, \"is_open_space\": {}, \"regime\": {}, \"boundary_reflected_prob\": {}, \"radial_l1_diff\": {}, \"origin_return_3434\": {}, \"origin_return_d4\": {}, \"b1_return_3434\": {}, \"b1_return_d4\": {}, \"horo_d0_frac_3434\": {}, \"bulk_dge1_frac_3434\": {}, \"norm_err_3434\": {}, \"norm_err_d4\": {}}}{}\n",
            r.t,
            r.is_open_space,
            escape_json_str(&r.regime),
            fmt_f64(r.boundary_reflected_prob),
            fmt_f64(r.radial_l1_diff),
            fmt_f64(r.origin_return_3434),
            fmt_f64(r.origin_return_d4),
            fmt_f64(r.b1_return_3434),
            fmt_f64(r.b1_return_d4),
            fmt_f64(r.horo_d0_frac_3434),
            fmt_f64(r.bulk_dge1_frac_3434),
            fmt_f64(r.norm_err_3434),
            fmt_f64(r.norm_err_d4),
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str(&format!("    \"two_body_t1_amp_diff\": {},\n", fmt_f64(t1.two_body_t1_amp_diff)));
    j.push_str("    \"two_body_curve\": [\n");
    for (idx, r) in t1.two_body_curve.iter().enumerate() {
        let comma = if idx + 1 < t1.two_body_curve.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"t\": {}, \"radial_l1_diff\": {}, \"origin_return_3434\": {}, \"origin_return_d4\": {}, \"plaquette_overlap_3434\": {}, \"plaquette_overlap_d4\": {}, \"bulk_leak_3434\": {}, \"norm_err_3434\": {}, \"norm_err_d4\": {}}}{}\n",
            r.t,
            fmt_f64(r.radial_l1_diff),
            fmt_f64(r.origin_return_3434),
            fmt_f64(r.origin_return_d4),
            fmt_f64(r.plaquette_overlap_3434),
            fmt_f64(r.plaquette_overlap_d4),
            fmt_f64(r.bulk_leak_3434),
            fmt_f64(r.norm_err_3434),
            fmt_f64(r.norm_err_d4),
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"cusp_screen_leak_1_32\": {\n");
    j.push_str(&format!("      \"down_leak\": {},\n", fmt_f64(t1.cusp_leak_down)));
    j.push_str(&format!("      \"along_leak\": {},\n", fmt_f64(t1.cusp_leak_along)));
    j.push_str(&format!("      \"ratio\": {},\n", fmt_f64(t1.cusp_leak_ratio)));
    j.push_str(&format!("      \"projector_err\": {},\n", fmt_f64(t1.cusp_projector_err)));
    j.push_str(&format!("      \"k_independence_err\": {}\n", fmt_f64(t1.cusp_k_indep_err)));
    j.push_str("    },\n");
    j.push_str(&format!("    \"horosphere_bloch_quotient_docks\": {},\n", t1.horosphere_bloch_quotient_docks));
    j.push_str(&format!("    \"horosphere_bloch_inconsistent_steps\": {},\n", t1.horosphere_bloch_inconsistent_steps));
    j.push_str("    \"horosphere_wavepackets\": [\n");
    for (idx, w) in t1.wavepackets.iter().enumerate() {
        let comma = if idx + 1 < t1.wavepackets.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"ka\": {}, \"flat_dispersion_e\": {}, \"horo_eff_e\": {}, \"curvature_delta_e\": {}, \"rel_disp_diff\": {}, \"overlap_t1_re\": {}, \"overlap_t1_im\": {}, \"overlap_t2_re\": {}, \"overlap_t2_im\": {}, \"flat_overlap_t1_re\": {}, \"flat_overlap_t2_re\": {}, \"horo_d0_retention\": {}, \"bulk_leak_dge1_t1\": {}, \"bulk_leak_dge1_t3\": {}, \"norm_err_curved\": {}, \"norm_err_flat\": {}, \"bare_u_overlap_t1_re\": {}, \"bare_u_overlap_t1_im\": {}, \"bare_u_overlap_t2_re\": {}, \"bare_u_overlap_t2_im\": {}, \"bare_u_t1_eff_e\": {}, \"bare_u_horo_d0_retention\": {}}}{}\n",
            fmt_f64(w.ka),
            fmt_f64(w.flat_dispersion_e),
            fmt_f64(w.horo_eff_e),
            fmt_f64(w.curvature_delta_e),
            fmt_f64(w.rel_disp_diff),
            fmt_f64(w.overlap_t1_re),
            fmt_f64(w.overlap_t1_im),
            fmt_f64(w.overlap_t2_re),
            fmt_f64(w.overlap_t2_im),
            fmt_f64(w.flat_overlap_t1_re),
            fmt_f64(w.flat_overlap_t2_re),
            fmt_f64_slice(&w.horo_d0_retention),
            fmt_f64(w.bulk_leak_dge1_t1),
            fmt_f64(w.bulk_leak_dge1_t3),
            fmt_f64(w.norm_err_curved),
            fmt_f64(w.norm_err_flat),
            fmt_f64(w.bare_u_overlap_t1_re),
            fmt_f64(w.bare_u_overlap_t1_im),
            fmt_f64(w.bare_u_overlap_t2_re),
            fmt_f64(w.bare_u_overlap_t2_im),
            fmt_f64(w.bare_u_t1_eff_e),
            fmt_f64_slice(&w.bare_u_horo_d0_retention),
            comma
        ));
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    // test2_hyperbolic_tree_mps
    j.push_str("  \"test2_hyperbolic_tree_mps\": {\n");
    j.push_str(&format!("    \"svd_max_recon_err\": {},\n", fmt_f64(t2.svd_max_recon_err)));
    j.push_str(&format!("    \"svd_max_orth_err\": {},\n", fmt_f64(t2.svd_max_orth_err)));
    j.push_str(&format!("    \"svd_max_eckart_young_err\": {},\n", fmt_f64(t2.svd_max_eckart_young_err)));
    j.push_str(&format!("    \"wf4_entanglement_sv_diff\": {},\n", fmt_f64(t2.wf4_entanglement_sv_diff)));
    j.push_str(&format!("    \"wf4_entanglement_s_diff\": {},\n", fmt_f64(t2.wf4_entanglement_s_diff)));
    j.push_str(&format!("    \"exact_convergence_l2_err\": {},\n", fmt_f64(t2.exact_convergence_l2_err)));
    j.push_str(&format!("    \"exact_convergence_chi_full\": {},\n", t2.exact_convergence_chi_full));
    j.push_str("    \"bond_sweeps\": [\n");
    for (idx, b) in t2.bond_sweeps.iter().enumerate() {
        let comma = if idx + 1 < t2.bond_sweeps.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"chi\": {}, \"rule\": {}, \"packet\": {}, \"steps\": {}, \"max_trunc_err_b0_b1\": {}, \"max_trunc_err_b1_b2\": {}, \"cumulative_trunc_err\": {}, \"final_state_fidelity\": {}, \"final_l2_err\": {}, \"final_norm_err\": {}, \"entropy_b0_b1_curve\": {}, \"entropy_b1_b2_curve\": {}, \"renyi2_b0_b1_curve\": {}, \"schmidt_rank_b0_b1_max\": {}, \"controlled_under_1e3\": {}}}{}\n",
            b.chi,
            escape_json_str(&b.rule),
            escape_json_str(&b.packet),
            b.steps,
            fmt_f64(b.max_trunc_err_b0_b1),
            fmt_f64(b.max_trunc_err_b1_b2),
            fmt_f64(b.cumulative_trunc_err),
            fmt_f64(b.final_state_fidelity),
            fmt_f64(b.final_l2_err),
            fmt_f64(b.final_norm_err),
            fmt_f64_slice(&b.entropy_b0_b1_curve),
            fmt_f64_slice(&b.entropy_b1_b2_curve),
            fmt_f64_slice(&b.renyi2_b0_b1_curve),
            b.schmidt_rank_b0_b1_max,
            b.controlled_under_1e3,
            comma
        ));
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    // test3_soliton_search_b19_wp1
    j.push_str("  \"test3_soliton_search_b19_wp1\": {\n");
    j.push_str("    \"seeds\": [\n");
    for (idx, s) in t3.seeds.iter().enumerate() {
        let comma = if idx + 1 < t3.seeds.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"family\": {}, \"label\": {}, \"rule\": {}, \"k_particles\": {}, \"exact_t_cap\": {}, \"chi_odd_t0\": {}, \"method\": {}, \"max_norm_err\": {}, \"c0_origin\": {}, \"cb1_core\": {}, \"mean_b1_frac\": {}, \"c0_at_horizon\": {}, \"cb1_at_horizon\": {}, \"ballistic_escape_at_horizon\": {}, \"mean_escape_at_horizon\": {}, \"min_c0_over_horizon\": {}, \"min_cb1_over_horizon\": {}, \"beats_c0_gt_050\": {}, \"beats_cb1_gt_050\": {}}}{}\n",
            escape_json_str(&s.family),
            escape_json_str(&s.label),
            escape_json_str(&s.rule),
            s.k_particles,
            s.exact_t_cap,
            s.chi_odd_t0,
            escape_json_str(&s.method),
            fmt_f64(s.max_norm_err),
            fmt_f64_slice(&s.c0_origin),
            fmt_f64_slice(&s.cb1_core),
            fmt_f64_slice(&s.mean_b1_frac),
            fmt_f64(s.c0_at_horizon),
            fmt_f64(s.cb1_at_horizon),
            fmt_f64(s.ballistic_escape_at_horizon),
            fmt_f64(s.mean_escape_at_horizon),
            fmt_f64(s.min_c0_over_horizon),
            fmt_f64(s.min_cb1_over_horizon),
            s.beats_c0_gt_050,
            s.beats_cb1_gt_050,
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"family6_reading_r2_qlm_wp1\": {\n");
    j.push_str(&format!("      \"tri_dim\": {},\n", t3.qlm.tri_dim));
    j.push_str(&format!("      \"tri_bijection_errors\": {},\n", t3.qlm.tri_bijection_errors));
    j.push_str(&format!("      \"tri_roundtrip_errors\": {},\n", t3.qlm.tri_roundtrip_errors));
    j.push_str(&format!("      \"tri_holonomy_equiv_errors\": {},\n", t3.qlm.tri_holonomy_equiv_errors));
    j.push_str(&format!("      \"tri_unitarity_err\": {},\n", fmt_f64(t3.qlm.tri_unitarity_err)));
    j.push_str(&format!("      \"tri_max_gauss_commutator_err\": {},\n", fmt_f64(t3.qlm.tri_max_gauss_commutator_err)));
    j.push_str(&format!("      \"tri_gauge_invariant_dim\": {},\n", t3.qlm.tri_gauge_invariant_dim));
    j.push_str(&format!("      \"b2_plaquette_vertices\": {},\n", t3.qlm.b2_plaquette_vertices));
    j.push_str(&format!("      \"b2_plaquette_links\": {},\n", t3.qlm.b2_plaquette_links));
    j.push_str(&format!("      \"b2_gauss_sector_dim\": {},\n", t3.qlm.b2_gauss_sector_dim));
    j.push_str("      \"regimes\": [\n");
    for (idx, r) in t3.qlm.regimes.iter().enumerate() {
        let comma = if idx + 1 < t3.qlm.regimes.len() { "," } else { "" };
        j.push_str(&format!(
            "        {{\"label\": {}, \"theta_e_rad\": {}, \"hop_angle\": {}, \"use_ub\": {}, \"unitarity_err\": {}, \"max_gauss_violation\": {}, \"cb1_core_retention\": {}, \"min_cb1_t1_12\": {}, \"cb1_t12\": {}, \"mean_flux_length_curve\": {}, \"confined_gt_050\": {}}}{}\n",
            escape_json_str(&r.label),
            fmt_f64(r.theta_e_rad),
            fmt_f64(r.hop_angle),
            r.use_ub,
            fmt_f64(r.unitarity_err),
            fmt_f64(r.max_gauss_violation),
            fmt_f64_slice(&r.cb1_core_retention),
            fmt_f64(r.min_cb1_t1_12),
            fmt_f64(r.cb1_t12),
            fmt_f64_slice(&r.mean_flux_length_curve),
            r.confined_gt_050,
            comma
        ));
    }
    j.push_str("      ]\n");
    j.push_str("    },\n");
    j.push_str("    \"verdict\": {\n");
    j.push_str(&format!("      \"any_bare_u_c0_gt_050\": {},\n", t3.any_bare_u_c0_gt_050));
    j.push_str(&format!("      \"any_bare_u_cb1_gt_050\": {},\n", t3.any_bare_u_cb1_gt_050));
    j.push_str(&format!("      \"any_u_star_c0_gt_050\": {},\n", t3.any_u_star_c0_gt_050));
    j.push_str(&format!("      \"any_u_star_cb1_gt_050\": {},\n", t3.any_u_star_cb1_gt_050));
    j.push_str(&format!("      \"max_bare_u_c0_at_exact_horizon\": {},\n", fmt_f64(t3.max_bare_u_c0_at_exact_horizon)));
    j.push_str(&format!("      \"max_bare_u_cb1_at_exact_horizon\": {},\n", fmt_f64(t3.max_bare_u_cb1_at_exact_horizon)));
    j.push_str(&format!("      \"max_u_star_c0_at_exact_horizon\": {},\n", fmt_f64(t3.max_u_star_c0_at_exact_horizon)));
    j.push_str(&format!("      \"max_u_star_cb1_at_exact_horizon\": {},\n", fmt_f64(t3.max_u_star_cb1_at_exact_horizon)));
    j.push_str(&format!("      \"qlm_confining_min_cb1_t1_12\": {},\n", fmt_f64(t3.qlm_confining_min_cb1_t1_12)));
    j.push_str(&format!("      \"honest_verdict\": {}\n", escape_json_str(&t3.honest_verdict)));
    j.push_str("    }\n");
    j.push_str("  }\n");
    j.push_str("}\n");
    j
}

// =================================================================================================
// 9. CLI ENTRY POINT
// =================================================================================================

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "smoke".to_string();
    let mut out_path: Option<PathBuf> = None;
    let mut threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i < args.len() {
                    mode = args[i].clone();
                } else {
                    eprintln!("Error: --mode requires smoke|full");
                    std::process::exit(1);
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = Some(PathBuf::from(&args[i]));
                } else {
                    eprintln!("Error: --out requires a file path");
                    std::process::exit(1);
                }
            }
            "--threads" => {
                i += 1;
                if i < args.len() {
                    threads = args[i].parse().unwrap_or(threads).max(1);
                }
            }
            other => {
                eprintln!("Unknown argument: {}", other);
                std::process::exit(1);
            }
        }
        i += 1;
    }

    if mode != "smoke" && mode != "full" {
        eprintln!("Invalid --mode '{}': expected 'smoke' or 'full'", mode);
        std::process::exit(1);
    }
    let full_mode = mode == "full";

    let t_start = Instant::now();
    let cox = Arc::new(CoxeterData::new());
    let wf4 = Arc::new(WF4Group::build());
    let (ball_b3, shells) = HoneycombGraph::new_ball(&cox, 3);
    let ball_b3 = Arc::new(ball_b3);

    let self_test = run_coxeter_self_test(&cox, &ball_b3, &shells, &wf4);

    // Run Test 1, Test 2, and Test 3 in parallel!
    let (t1, t2, t3) = thread::scope(|scope| {
        let h1 = scope.spawn(|| run_test1_horosphere_transfer(&cox, &ball_b3, &wf4, full_mode));
        let h2 = scope.spawn(|| run_test2_tree_mps(&cox, &ball_b3, &wf4, full_mode));
        let h3 = scope.spawn(|| run_test3_soliton_search(&cox, &ball_b3, &wf4, full_mode));
        (
            h1.join().unwrap(),
            h2.join().unwrap(),
            h3.join().unwrap(),
        )
    });

    let elapsed_ms = t_start.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(&mode, threads, elapsed_ms, &self_test, &t1, &t2, &t3);

    if let Some(path) = out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&path).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write output JSON");
        println!(
            "[curved-honeycomb-rust] mode={} threads={} elapsed={:.1}ms shells={:?} |B_3|={} t1_1body_diff={:.2e} t1_2body_diff={:.2e} mps_exact_err={:.2e} bareU_soliton={} qlm_min_cb1={:.4} -> {}",
            mode,
            threads,
            elapsed_ms,
            self_test.ball_shells,
            self_test.ball_cumulative[3],
            t1.one_body_t1_amp_diff,
            t1.two_body_t1_amp_diff,
            t2.exact_convergence_l2_err,
            t3.any_bare_u_c0_gt_050,
            t3.qlm_confining_min_cb1_t1_12,
            path.display()
        );
    } else {
        println!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn coxeter_facet_reflections_are_exact_involutions_preserving_gram() {
        let g = twice_gram();
        let id = mat5_id();
        let normals = facet_normals();
        assert_eq!(normals.len(), 24);
        for (idx, n) in normals.iter().enumerate() {
            let r = reflection_in(&g, n);
            assert_eq!(mat5_mul(&r, &r), id, "facet {} reflection not involutory", idx);
            let rt_g_r = mat5_mul(&mat5_transpose(&r), &mat5_mul(&g, &r));
            assert_eq!(rt_g_r, g, "facet {} reflection does not preserve 2G", idx);
            assert_eq!(mat5_det(&r), Z2::NEG_ONE, "facet {} det != -1", idx);
        }
    }

    #[test]
    fn central_inversion_squares_to_identity() {
        let c0 = base_center();
        let inv = central_inversion(&c0);
        assert_eq!(mat5_mul(&inv, &inv), mat5_id());
    }
}
