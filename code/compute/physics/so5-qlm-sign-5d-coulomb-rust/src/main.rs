// Multi-Core SO(5) Spinor Quantum-Link Sign-Problem Obstruction, Exact 5D Watson/FSS & U(1)
// Villain Quadrature, and 5D Classical SU(2) Bulk Transition & Z_2 Twist Free-Energy Engine
//
// Zero external crate dependencies (pure Rust std + std::thread::scope).
// Parts 1 and 2 are 100% zero-PRNG exact algebraic, spectral, and quadrature kernels.
// Part 3 uses deterministic SplitMix64 + Xoshiro256** seeded from a compile-time constant.
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. CLI, CLEAN FORMATTING & COMPLEX / SYMMETRIC LINEAR ALGEBRA PRIMITIVES (ZERO-PRNG)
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
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke or full");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x.abs() < 1e-15 || x == 0.0 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.15e}", v);
        if s.starts_with("-0.000000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 || x == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.15e}", x);
        if s.starts_with("-0.000000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.re + o.re, self.im + o.im)
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.re - o.re, self.im - o.im)
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.re * o.re - self.im * o.im,
            self.re * o.im + self.im * o.re,
        )
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

/// Real symmetric Jacobi eigensolver returning eigenvalues sorted ascending.
fn jacobi_sym_eigvals(n: usize, mat: &[f64]) -> Vec<f64> {
    if n == 0 {
        return Vec::new();
    }
    let mut a = mat.to_vec();
    for _sweep in 0..100 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-16 {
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
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
                        a[r * n + p] = nrp;
                        a[p * n + r] = nrp;
                        a[r * n + q] = nrq;
                        a[q * n + r] = nrq;
                    }
                }
            }
        }
    }
    let mut vals: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    vals.sort_by(|x, y| x.partial_cmp(y).unwrap_or(std::cmp::Ordering::Equal));
    vals
}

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

// =================================================================================================
// 2. PART 1: EXACT SO(5) QLM SIGN-PROBLEM AUDIT, CUBE TWIST & U(1) CONTROL (ZERO-PRNG)
// =================================================================================================

mod part1_so5_qlm_sign {
    use super::{jacobi_sym_eigvals, BTreeMap, VecDeque, C64};

    type Mat4 = [[C64; 4]; 4];
    type SparseRealState = Vec<(u32, f64)>;

    fn mat4_zero() -> Mat4 {
        [[C64::ZERO; 4]; 4]
    }

    fn mat4_mul(a: &Mat4, b: &Mat4) -> Mat4 {
        let mut out = mat4_zero();
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = C64::ZERO;
                for k in 0..4 {
                    acc = acc.add(a[i][k].mul(b[k][j]));
                }
                out[i][j] = acc;
            }
        }
        out
    }

    fn mat4_clifford_max_err() -> f64 {
        let mut gs = [mat4_zero(); 5];
        gs[0][0][3] = C64::new(0.0, -1.0);
        gs[0][1][2] = C64::new(0.0, -1.0);
        gs[0][2][1] = C64::new(0.0, 1.0);
        gs[0][3][0] = C64::new(0.0, 1.0);
        gs[1][0][3] = C64::new(-1.0, 0.0);
        gs[1][1][2] = C64::new(1.0, 0.0);
        gs[1][2][1] = C64::new(1.0, 0.0);
        gs[1][3][0] = C64::new(-1.0, 0.0);
        gs[2][0][2] = C64::new(0.0, -1.0);
        gs[2][1][3] = C64::new(0.0, 1.0);
        gs[2][2][0] = C64::new(0.0, 1.0);
        gs[2][3][1] = C64::new(0.0, -1.0);
        gs[3][0][2] = C64::ONE;
        gs[3][1][3] = C64::ONE;
        gs[3][2][0] = C64::ONE;
        gs[3][3][1] = C64::ONE;
        gs[4][0][0] = C64::ONE;
        gs[4][1][1] = C64::ONE;
        gs[4][2][2] = C64::new(-1.0, 0.0);
        gs[4][3][3] = C64::new(-1.0, 0.0);
        let mut max_err = 0.0_f64;
        for a in 0..5 {
            for b in 0..5 {
                let ab = mat4_mul(&gs[a], &gs[b]);
                let ba = mat4_mul(&gs[b], &gs[a]);
                for i in 0..4 {
                    for j in 0..4 {
                        let target = if a == b && i == j {
                            C64::new(2.0, 0.0)
                        } else {
                            C64::ZERO
                        };
                        let err = ab[i][j].add(ba[i][j]).sub(target).abs();
                        if err > max_err {
                            max_err = err;
                        }
                    }
                }
            }
        }
        max_err
    }

    fn lr_mats() -> ([Mat4; 3], [Mat4; 3]) {
        let mut ls = [mat4_zero(); 3];
        let mut rs = [mat4_zero(); 3];
        // sigma^1 / 2
        ls[0][0][1] = C64::new(0.5, 0.0);
        ls[0][1][0] = C64::new(0.5, 0.0);
        rs[0][2][3] = C64::new(0.5, 0.0);
        rs[0][3][2] = C64::new(0.5, 0.0);
        // sigma^2 / 2
        ls[1][0][1] = C64::new(0.0, -0.5);
        ls[1][1][0] = C64::new(0.0, 0.5);
        rs[1][2][3] = C64::new(0.0, -0.5);
        rs[1][3][2] = C64::new(0.0, 0.5);
        // sigma^3 / 2
        ls[2][0][0] = C64::new(0.5, 0.0);
        ls[2][1][1] = C64::new(-0.5, 0.0);
        rs[2][2][2] = C64::new(0.5, 0.0);
        rs[2][3][3] = C64::new(-0.5, 0.0);
        (ls, rs)
    }

    fn link_u_real() -> ([[[[f64; 4]; 4]; 2]; 2], [[[[f64; 4]; 4]; 2]; 2]) {
        let mut u = [[[[0.0_f64; 4]; 4]; 2]; 2];
        u[0][0][2][0] = 1.0;
        u[0][0][1][3] = 1.0;
        u[0][1][3][0] = 1.0;
        u[0][1][1][2] = -1.0;
        u[1][0][2][1] = 1.0;
        u[1][0][0][3] = -1.0;
        u[1][1][3][1] = 1.0;
        u[1][1][0][2] = 1.0;
        let mut ud = [[[[0.0_f64; 4]; 4]; 2]; 2];
        for a in 0..2 {
            for b in 0..2 {
                for r in 0..4 {
                    for c in 0..4 {
                        ud[a][b][r][c] = u[b][a][c][r];
                    }
                }
            }
        }
        (u, ud)
    }

    /// Exact orthonormal SU(2) singlet states at a single vertex holding 0, 2, or 4 spin-1/2 rishons.
    fn vertex_singlets(at_v: &[(usize, bool)]) -> Vec<SparseRealState> {
        match at_v.len() {
            0 => vec![vec![(0u32, 1.0)]],
            2 => {
                let (ea, ra) = at_v[0];
                let (eb, rb) = at_v[1];
                let s = 1.0 / 2.0_f64.sqrt();
                let st0 = (((if ra { 2u32 } else { 0u32 }) + 0) << (2 * ea))
                    | (((if rb { 2u32 } else { 0u32 }) + 1) << (2 * eb));
                let st1 = (((if ra { 2u32 } else { 0u32 }) + 1) << (2 * ea))
                    | (((if rb { 2u32 } else { 0u32 }) + 0) << (2 * eb));
                vec![vec![(st0, s), (st1, -s)]]
            }
            4 => {
                let mk = |bs: [u32; 4]| -> u32 {
                    let mut st = 0u32;
                    for t in 0..4 {
                        let (e, r) = at_v[t];
                        st |= ((if r { 2u32 } else { 0u32 }) + bs[t]) << (2 * e);
                    }
                    st
                };
                // Orthonormal spin-0 basis of (1/2)^4:
                // |S0> = |s(0,1)> |s(2,3)>
                // |S1> = (1/sqrt(3)) (|1100> + |0011> - (1/2)(|1010> + |1001> + |0110> + |0101>))
                let s0 = vec![
                    (mk([0, 1, 0, 1]), 0.5),
                    (mk([0, 1, 1, 0]), -0.5),
                    (mk([1, 0, 0, 1]), -0.5),
                    (mk([1, 0, 1, 0]), 0.5),
                ];
                let c1 = 1.0 / 3.0_f64.sqrt();
                let c2 = -0.5 / 3.0_f64.sqrt();
                let s1 = vec![
                    (mk([1, 1, 0, 0]), c1),
                    (mk([0, 0, 1, 1]), c1),
                    (mk([1, 0, 1, 0]), c2),
                    (mk([1, 0, 0, 1]), c2),
                    (mk([0, 1, 1, 0]), c2),
                    (mk([0, 1, 0, 1]), c2),
                ];
                vec![s0, s1]
            }
            other => panic!("unsupported vertex rishon occupation: {other}"),
        }
    }

    fn apply_face_real_sparse(
        face: &[(usize, bool)],
        u_re: &[[[[f64; 4]; 4]; 2]; 2],
        ud_re: &[[[[f64; 4]; 4]; 2]; 2],
        coeff: f64,
        psi: &[(u32, f64)],
        out: &mut BTreeMap<u32, f64>,
    ) {
        let flen = face.len();
        for abits in 0..(1usize << flen) {
            let mut ops: Vec<(usize, &[[f64; 4]; 4])> = Vec::with_capacity(flen);
            for t in 0..flen {
                let al = (abits >> t) & 1;
                let be = (abits >> ((t + 1) % flen)) & 1;
                let (e, fwd) = face[t];
                ops.push((e, if fwd { &u_re[al][be] } else { &ud_re[al][be] }));
            }
            for &(st, amp) in psi {
                let mut cur: Vec<(u32, f64)> = vec![(st, amp * coeff)];
                for &(e, mat) in &ops {
                    let sh = 2 * e;
                    let mask = !(3u32 << sh);
                    let mut nxt: Vec<(u32, f64)> = Vec::new();
                    for &(s0, a0) in &cur {
                        let c = ((s0 >> sh) & 3) as usize;
                        let base = s0 & mask;
                        for r in 0..4usize {
                            let mv = mat[r][c];
                            if mv != 0.0 {
                                nxt.push((base | ((r as u32) << sh), a0 * mv));
                            }
                        }
                    }
                    cur = nxt;
                    if cur.is_empty() {
                        break;
                    }
                }
                for (s1, a1) in cur {
                    *out.entry(s1).or_insert(0.0) += a1;
                }
            }
        }
    }

    fn apply_gauss_c64_sparse(
        inc_v: &[(usize, bool)],
        ls: &[Mat4; 3],
        rs: &[Mat4; 3],
        a: usize,
        psi: &BTreeMap<u32, C64>,
    ) -> BTreeMap<u32, C64> {
        let mut out: BTreeMap<u32, C64> = BTreeMap::new();
        for &(e, is_l) in inc_v {
            let op = if is_l { &ls[a] } else { &rs[a] };
            let sh = 2 * e;
            let mask = !(3u32 << sh);
            for (&st, &amp) in psi {
                if amp.norm_sq() == 0.0 {
                    continue;
                }
                let c = ((st >> sh) & 3) as usize;
                let base = st & mask;
                for r in 0..4usize {
                    let mv = op[r][c];
                    if mv.norm_sq() != 0.0 {
                        let dst = base | ((r as u32) << sh);
                        let entry = out.entry(dst).or_insert(C64::ZERO);
                        *entry = entry.add(mv.mul(amp));
                    }
                }
            }
        }
        out
    }

    fn apply_h_c64_sparse(
        faces: &[Vec<(usize, bool)>],
        etas: &[f64],
        u_re: &[[[[f64; 4]; 4]; 2]; 2],
        ud_re: &[[[[f64; 4]; 4]; 2]; 2],
        psi: &BTreeMap<u32, C64>,
    ) -> BTreeMap<u32, C64> {
        let mut out: BTreeMap<u32, C64> = BTreeMap::new();
        for (fidx, face) in faces.iter().enumerate() {
            let coeff = -2.0 * etas[fidx];
            let flen = face.len();
            for abits in 0..(1usize << flen) {
                let mut ops: Vec<(usize, &[[f64; 4]; 4])> = Vec::with_capacity(flen);
                for t in 0..flen {
                    let al = (abits >> t) & 1;
                    let be = (abits >> ((t + 1) % flen)) & 1;
                    let (e, fwd) = face[t];
                    ops.push((e, if fwd { &u_re[al][be] } else { &ud_re[al][be] }));
                }
                for (&st, &amp) in psi {
                    if amp.norm_sq() == 0.0 {
                        continue;
                    }
                    let mut cur: Vec<(u32, C64)> =
                        vec![(st, C64::new(coeff * amp.re, coeff * amp.im))];
                    for &(e, mat) in &ops {
                        let sh = 2 * e;
                        let mask = !(3u32 << sh);
                        let mut nxt: Vec<(u32, C64)> = Vec::new();
                        for &(s0, a0) in &cur {
                            let c = ((s0 >> sh) & 3) as usize;
                            let base = s0 & mask;
                            for r in 0..4usize {
                                let mv = mat[r][c];
                                if mv != 0.0 {
                                    nxt.push((
                                        base | ((r as u32) << sh),
                                        C64::new(a0.re * mv, a0.im * mv),
                                    ));
                                }
                            }
                        }
                        cur = nxt;
                        if cur.is_empty() {
                            break;
                        }
                    }
                    for (s1, a1) in cur {
                        let entry = out.entry(s1).or_insert(C64::ZERO);
                        *entry = entry.add(a1);
                    }
                }
            }
        }
        out
    }

    pub struct AvgSignPoint {
        pub beta: f64,
        pub avg_sign: f64,
    }

    pub struct LatticeSignReport {
        pub name: String,
        pub model: String,
        pub n_vertices: usize,
        pub n_links: usize,
        pub n_plaquettes: usize,
        pub singlet_dim: usize,
        pub herm_err: f64,
        pub gauss_comm_max_err: f64,
        pub singlet_leakage_max_err: f64,
        pub e0: f64,
        pub e1: f64,
        pub e0_abs: f64,
        pub delta_e0: f64,
        pub total_4cycles: usize,
        pub frustrated_4cycles: usize,
        pub bfs_frustrated_edges: usize,
        pub witness_4cycle_product: f64,
        pub avg_sign_points: Vec<AvgSignPoint>,
    }

    pub struct CubeZ2TwistPoint {
        pub label: String,
        pub twisted_faces: Vec<usize>,
        pub face_eta_product: i32,
        pub herm_err: f64,
        pub gauss_comm_max_err: f64,
        pub singlet_leakage_max_err: f64,
        pub e0: f64,
        pub e1: f64,
        pub gap: f64,
        pub tr_h2: f64,
        pub eigs: Vec<f64>,
        pub delta_f_l5_025: f64,
        pub delta_f_l5_050: f64,
        pub delta_f_l5_100: f64,
        pub delta_f_l5_200: f64,
    }

    pub struct Part1Report {
        pub so5_clifford_max_err: f64,
        pub so5_lattices: Vec<LatticeSignReport>,
        pub cube_z2_center_twist: Vec<CubeZ2TwistPoint>,
        pub u1_controls: Vec<LatticeSignReport>,
    }

    fn analyze_real_sym_sign(
        name: &str,
        model: &str,
        n_vertices: usize,
        n_links: usize,
        n_plaquettes: usize,
        dim: usize,
        h: &[f64],
        gauss_comm_max_err: f64,
        singlet_leakage_max_err: f64,
    ) -> LatticeSignReport {
        if dim == 0 {
            return LatticeSignReport {
                name: name.to_string(),
                model: model.to_string(),
                n_vertices,
                n_links,
                n_plaquettes,
                singlet_dim: 0,
                herm_err: 0.0,
                gauss_comm_max_err,
                singlet_leakage_max_err,
                e0: 0.0,
                e1: 0.0,
                e0_abs: 0.0,
                delta_e0: 0.0,
                total_4cycles: 0,
                frustrated_4cycles: 0,
                bfs_frustrated_edges: 0,
                witness_4cycle_product: 0.0,
                avg_sign_points: Vec::new(),
            };
        }
        let mut herm_err = 0.0_f64;
        let mut h_abs = vec![0.0_f64; dim * dim];
        let mut adj: Vec<Vec<(usize, f64)>> = vec![Vec::new(); dim];
        for i in 0..dim {
            for j in 0..dim {
                let hij = h[i * dim + j];
                let hji = h[j * dim + i];
                herm_err = herm_err.max((hij - hji).abs());
                h_abs[i * dim + j] = if i == j { hij } else { -hij.abs() };
                if i != j && hij.abs() > 1e-9 {
                    adj[i].push((j, hij));
                }
            }
        }
        // Count canonical undirected 4-cycles (a = min vertex, b < d neighbors of a, c > a)
        let mut total_4cycles = 0usize;
        let mut frustrated_4cycles = 0usize;
        let mut witness_4cycle_product = 0.0_f64;
        for a in 0..dim {
            let nbrs_a = &adj[a];
            for idx_b in 0..nbrs_a.len() {
                let (b, hab) = nbrs_a[idx_b];
                if b <= a {
                    continue;
                }
                for &(c, hbc) in &adj[b] {
                    if c <= a || c == b {
                        continue;
                    }
                    for &(d, had) in &nbrs_a[(idx_b + 1)..] {
                        if d <= b || d == c {
                            continue;
                        }
                        let hcd = h[c * dim + d];
                        if hcd.abs() > 1e-9 {
                            total_4cycles += 1;
                            let prod = hab * hbc * hcd * had;
                            if prod < -1e-9 {
                                frustrated_4cycles += 1;
                                if witness_4cycle_product == 0.0 {
                                    witness_4cycle_product = prod;
                                }
                            }
                        }
                    }
                }
            }
        }
        // BFS spanning-tree gauge check for frustrated undirected edges
        let mut vis = vec![false; dim];
        let mut sgn = vec![1.0_f64; dim];
        for start in 0..dim {
            if vis[start] {
                continue;
            }
            vis[start] = true;
            let mut q = VecDeque::new();
            q.push_back(start);
            while let Some(u) = q.pop_front() {
                for &(v, huv) in &adj[u] {
                    if !vis[v] {
                        vis[v] = true;
                        sgn[v] = if huv < 0.0 { sgn[u] } else { -sgn[u] };
                        q.push_back(v);
                    }
                }
            }
        }
        let mut bfs_frustrated_edges = 0usize;
        for i in 0..dim {
            for &(j, hij) in &adj[i] {
                if i < j && sgn[i] * hij * sgn[j] > 1e-9 {
                    bfs_frustrated_edges += 1;
                }
            }
        }

        let eigs = jacobi_sym_eigvals(dim, h);
        let eigs_abs = jacobi_sym_eigvals(dim, &h_abs);
        let e0 = eigs[0];
        let e1 = if dim > 1 { eigs[1] } else { e0 };
        let e0_abs = eigs_abs[0];
        let delta_e0 = e0 - e0_abs;

        let betas = [0.1, 0.25, 0.5, 1.0];
        let mut avg_sign_points = Vec::with_capacity(betas.len());
        for &beta in &betas {
            let z_h: f64 = eigs.iter().map(|&e| (-beta * (e - e0_abs)).exp()).sum();
            let z_abs: f64 = eigs_abs.iter().map(|&e| (-beta * (e - e0_abs)).exp()).sum();
            avg_sign_points.push(AvgSignPoint {
                beta,
                avg_sign: z_h / z_abs,
            });
        }

        LatticeSignReport {
            name: name.to_string(),
            model: model.to_string(),
            n_vertices,
            n_links,
            n_plaquettes,
            singlet_dim: dim,
            herm_err,
            gauss_comm_max_err,
            singlet_leakage_max_err,
            e0,
            e1,
            e0_abs,
            delta_e0,
            total_4cycles,
            frustrated_4cycles,
            bfs_frustrated_edges,
            witness_4cycle_product,
            avg_sign_points,
        }
    }

    fn solve_so5_lattice(
        name: &str,
        n_v: usize,
        edges: &[(usize, usize)],
        faces: &[Vec<(usize, bool)>],
        ls: &[Mat4; 3],
        rs: &[Mat4; 3],
        u_re: &[[[[f64; 4]; 4]; 2]; 2],
        ud_re: &[[[[f64; 4]; 4]; 2]; 2],
    ) -> (LatticeSignReport, Vec<(usize, SparseRealState)>) {
        let n_e = edges.len();
        let mut inc: Vec<Vec<(usize, bool)>> = vec![Vec::new(); n_v];
        for (eid, &(u, v)) in edges.iter().enumerate() {
            inc[u].push((eid, true));
            inc[v].push((eid, false));
        }
        let mut basis: Vec<(usize, SparseRealState)> = Vec::new();
        let mut mask_to_idxs: BTreeMap<usize, Vec<usize>> = BTreeMap::new();
        for mask in 0..(1usize << n_e) {
            let mut at_v: Vec<Vec<(usize, bool)>> = vec![Vec::new(); n_v];
            for e in 0..n_e {
                let at_r = ((mask >> e) & 1) == 1;
                let v = if at_r { edges[e].1 } else { edges[e].0 };
                at_v[v].push((e, at_r));
            }
            if !at_v.iter().all(|lst| lst.len() % 2 == 0) {
                continue;
            }
            let per_v: Vec<Vec<SparseRealState>> =
                at_v.iter().map(|lst| vertex_singlets(lst)).collect();
            let mut states: Vec<SparseRealState> = vec![vec![(0u32, 1.0)]];
            for v_sings in &per_v {
                let mut next_states: Vec<SparseRealState> = Vec::new();
                for s0 in &states {
                    for vs in v_sings {
                        let mut prod = Vec::with_capacity(s0.len() * vs.len());
                        for &(b0, a0) in s0 {
                            for &(bv, av) in vs {
                                prod.push((b0 | bv, a0 * av));
                            }
                        }
                        next_states.push(prod);
                    }
                }
                states = next_states;
            }
            let mut idxs = Vec::with_capacity(states.len());
            for st in states {
                idxs.push(basis.len());
                basis.push((mask, st));
            }
            mask_to_idxs.insert(mask, idxs);
        }

        let dim = basis.len();
        if dim == 0 {
            return (
                analyze_real_sym_sign(
                    name,
                    "so5_qlm",
                    n_v,
                    n_e,
                    faces.len(),
                    0,
                    &[],
                    0.0,
                    0.0,
                ),
                basis,
            );
        }

        // Build singlet-projected H = -sum_p (P_p + P_p^H) = -2 sum_p P_p and check zero leakage
        let mut h = vec![0.0_f64; dim * dim];
        let mut singlet_leakage_max_err = 0.0_f64;
        for j in 0..dim {
            let (mask_j, ref psi_j) = basis[j];
            let mut h_psi_total: BTreeMap<u32, f64> = BTreeMap::new();
            for face in faces {
                let mut nmask = mask_j;
                for &(e, _) in face {
                    nmask ^= 1usize << e;
                }
                let mut out_face: BTreeMap<u32, f64> = BTreeMap::new();
                apply_face_real_sparse(face, u_re, ud_re, -2.0, psi_j, &mut out_face);
                for (&s1, &a1) in &out_face {
                    if a1.abs() > 1e-15 {
                        *h_psi_total.entry(s1).or_insert(0.0) += a1;
                    }
                }
                if let Some(idxs) = mask_to_idxs.get(&nmask) {
                    for &i in idxs {
                        let mut dot = 0.0_f64;
                        for &(s1, a1) in &basis[i].1 {
                            if let Some(&v) = out_face.get(&s1) {
                                dot += a1 * v;
                            }
                        }
                        h[i * dim + j] += dot;
                    }
                }
            }
            let norm_full_sq: f64 = h_psi_total.values().map(|v| v * v).sum();
            let norm_proj_sq: f64 = (0..dim).map(|i| h[i * dim + j] * h[i * dim + j]).sum();
            let leak = (norm_full_sq - norm_proj_sq).abs();
            if leak > singlet_leakage_max_err {
                singlet_leakage_max_err = leak;
            }
        }

        // Verify Gauss law G_v^a |s_k> = 0 on all singlet basis states plus full-space [G_v^a, H] = 0
        // on deterministic non-singlet computational probes
        let mut gauss_comm_max_err = 0.0_f64;
        for (_, psi_k) in &basis {
            let mut psi_c: BTreeMap<u32, C64> = BTreeMap::new();
            for &(st, a) in psi_k {
                psi_c.insert(st, C64::new(a, 0.0));
            }
            for v in 0..n_v {
                for a in 0..3 {
                    let g_psi = apply_gauss_c64_sparse(&inc[v], ls, rs, a, &psi_c);
                    for val in g_psi.values() {
                        gauss_comm_max_err = gauss_comm_max_err.max(val.abs());
                    }
                }
            }
        }
        // Check [G_v^a, H] |probe> = 0 on 4 deterministic sparse probes (including non-singlet states)
        let unit_etas = vec![1.0_f64; faces.len()];
        let n_probes = 4usize.min(dim);
        for p in 0..n_probes {
            let mut probe: BTreeMap<u32, C64> = BTreeMap::new();
            let probe_idx = (p * dim) / n_probes;
            for &(st, a) in &basis[probe_idx].1 {
                probe.insert(st, C64::new(a, 0.0));
            }
            // Add a deterministic non-singlet computational basis perturbation
            let raw_st: u32 =
                (p as u32).wrapping_mul(0x1357_2468) & ((1u32 << (2 * n_e)) - 1);
            let entry = probe.entry(raw_st).or_insert(C64::ZERO);
            *entry = entry.add(C64::new(0.37, -0.29));
            let h_probe = apply_h_c64_sparse(faces, &unit_etas, u_re, ud_re, &probe);
            for v in 0..n_v {
                for a in 0..3 {
                    let g_h = apply_gauss_c64_sparse(&inc[v], ls, rs, a, &h_probe);
                    let g_p = apply_gauss_c64_sparse(&inc[v], ls, rs, a, &probe);
                    let h_g = apply_h_c64_sparse(faces, &unit_etas, u_re, ud_re, &g_p);
                    for (&st, &val) in &g_h {
                        let other = h_g.get(&st).copied().unwrap_or(C64::ZERO);
                        gauss_comm_max_err = gauss_comm_max_err.max(val.sub(other).abs());
                    }
                    for (&st, &val) in &h_g {
                        if !g_h.contains_key(&st) {
                            gauss_comm_max_err = gauss_comm_max_err.max(val.abs());
                        }
                    }
                }
            }
        }

        let report = analyze_real_sym_sign(
            name,
            "so5_qlm",
            n_v,
            n_e,
            faces.len(),
            dim,
            &h,
            gauss_comm_max_err,
            singlet_leakage_max_err,
        );
        (report, basis)
    }

    /// Strictly gauge-invariant Z_2 = {+I, -I} center 't Hooft plaquette twists on cube_3d:
    /// H(eta) = -sum_p eta_p (P_p + P_p^H) = -2 sum_p eta_p P_p commutes identically with all
    /// 8 x 3 = 24 continuous SU(2) Gauss generators G_v^a and has zero singlet-sector leakage.
    fn compute_cube_z2_center_twist(
        n_v: usize,
        edges: &[(usize, usize)],
        faces: &[Vec<(usize, bool)>],
        basis: &[(usize, SparseRealState)],
        ls: &[Mat4; 3],
        rs: &[Mat4; 3],
        u_re: &[[[[f64; 4]; 4]; 2]; 2],
        ud_re: &[[[[f64; 4]; 4]; 2]; 2],
    ) -> Vec<CubeZ2TwistPoint> {
        let dim = basis.len();
        let n_e = edges.len();
        let mut inc: Vec<Vec<(usize, bool)>> = vec![Vec::new(); n_v];
        for (eid, &(u, v)) in edges.iter().enumerate() {
            inc[u].push((eid, true));
            inc[v].push((eid, false));
        }
        let mut mask_to_idxs: BTreeMap<usize, Vec<usize>> = BTreeMap::new();
        for (idx, &(mask, _)) in basis.iter().enumerate() {
            mask_to_idxs.entry(mask).or_default().push(idx);
        }

        let configs: [(&str, Vec<usize>, [f64; 6]); 3] = [
            ("untwisted", vec![], [1.0, 1.0, 1.0, 1.0, 1.0, 1.0]),
            ("z2_single_face", vec![0], [-1.0, 1.0, 1.0, 1.0, 1.0, 1.0]),
            (
                "z2_opposite_pair",
                vec![0, 1],
                [-1.0, -1.0, 1.0, 1.0, 1.0, 1.0],
            ),
        ];

        let mut solved: Vec<(
            String,
            Vec<usize>,
            i32,
            f64,
            f64,
            f64,
            f64,
            Vec<f64>,
        )> = Vec::with_capacity(configs.len());

        for (label, twisted_faces, etas) in configs {
            let mut h = vec![0.0_f64; dim * dim];
            let mut singlet_leakage_max_err = 0.0_f64;
            for j in 0..dim {
                let (mask_j, ref psi_j) = basis[j];
                let mut h_psi_total: BTreeMap<u32, f64> = BTreeMap::new();
                for (fidx, face) in faces.iter().enumerate() {
                    let mut nmask = mask_j;
                    for &(e, _) in face {
                        nmask ^= 1usize << e;
                    }
                    let mut out_face: BTreeMap<u32, f64> = BTreeMap::new();
                    apply_face_real_sparse(face, u_re, ud_re, -2.0 * etas[fidx], psi_j, &mut out_face);
                    for (&s1, &a1) in &out_face {
                        if a1.abs() > 1e-15 {
                            *h_psi_total.entry(s1).or_insert(0.0) += a1;
                        }
                    }
                    if let Some(idxs) = mask_to_idxs.get(&nmask) {
                        for &i in idxs {
                            let mut dot = 0.0_f64;
                            for &(s1, a1) in &basis[i].1 {
                                if let Some(&v) = out_face.get(&s1) {
                                    dot += a1 * v;
                                }
                            }
                            h[i * dim + j] += dot;
                        }
                    }
                }
                let norm_full_sq: f64 = h_psi_total.values().map(|v| v * v).sum();
                let norm_proj_sq: f64 = (0..dim).map(|i| h[i * dim + j] * h[i * dim + j]).sum();
                singlet_leakage_max_err =
                    singlet_leakage_max_err.max((norm_full_sq - norm_proj_sq).abs());
            }

            let mut herm_err = 0.0_f64;
            for i in 0..dim {
                for j in 0..dim {
                    herm_err = herm_err.max((h[i * dim + j] - h[j * dim + i]).abs());
                }
            }

            // Explicit full-space [G_v^a, H(eta)] = 0 verification on deterministic non-singlet probes
            let mut gauss_comm_max_err = 0.0_f64;
            for p in 0..4usize {
                let mut probe: BTreeMap<u32, C64> = BTreeMap::new();
                let probe_idx = (p * dim) / 4;
                for &(st, a) in &basis[probe_idx].1 {
                    probe.insert(st, C64::new(a, 0.0));
                }
                let raw_st: u32 =
                    (p as u32).wrapping_mul(0x2468_1357) & ((1u32 << (2 * n_e)) - 1);
                let entry = probe.entry(raw_st).or_insert(C64::ZERO);
                *entry = entry.add(C64::new(0.41, -0.33));
                let h_probe = apply_h_c64_sparse(faces, &etas, u_re, ud_re, &probe);
                for v in 0..n_v {
                    for a in 0..3 {
                        let g_h = apply_gauss_c64_sparse(&inc[v], ls, rs, a, &h_probe);
                        let g_p = apply_gauss_c64_sparse(&inc[v], ls, rs, a, &probe);
                        let h_g = apply_h_c64_sparse(faces, &etas, u_re, ud_re, &g_p);
                        for (&st, &val) in &g_h {
                            let other = h_g.get(&st).copied().unwrap_or(C64::ZERO);
                            gauss_comm_max_err = gauss_comm_max_err.max(val.sub(other).abs());
                        }
                        for (&st, &val) in &h_g {
                            if !g_h.contains_key(&st) {
                                gauss_comm_max_err = gauss_comm_max_err.max(val.abs());
                            }
                        }
                    }
                }
            }

            let tr_h2: f64 = h.iter().map(|v| v * v).sum();
            let eigs = jacobi_sym_eigvals(dim, &h);
            let face_eta_product = if twisted_faces.len() % 2 == 1 { -1 } else { 1 };
            solved.push((
                label.to_string(),
                twisted_faces,
                face_eta_product,
                herm_err,
                gauss_comm_max_err,
                singlet_leakage_max_err,
                tr_h2,
                eigs,
            ));
        }

        let log_z = |eigs: &[f64], l5: f64| -> f64 {
            let emin = eigs[0];
            let s: f64 = eigs.iter().map(|&e| (-l5 * (e - emin)).exp()).sum();
            -l5 * emin + s.ln()
        };
        let lz0_025 = log_z(&solved[0].7, 0.25);
        let lz0_050 = log_z(&solved[0].7, 0.50);
        let lz0_100 = log_z(&solved[0].7, 1.00);
        let lz0_200 = log_z(&solved[0].7, 2.00);

        let mut out = Vec::with_capacity(solved.len());
        for (
            label,
            twisted_faces,
            face_eta_product,
            herm_err,
            gauss_comm_max_err,
            singlet_leakage_max_err,
            tr_h2,
            eigs,
        ) in solved
        {
            let e0 = eigs[0];
            let e1 = eigs[1];
            let gap = e1 - e0;
            let df_025 = -(log_z(&eigs, 0.25) - lz0_025) / 0.25;
            let df_050 = -(log_z(&eigs, 0.50) - lz0_050) / 0.50;
            let df_100 = -(log_z(&eigs, 1.00) - lz0_100) / 1.00;
            let df_200 = -(log_z(&eigs, 2.00) - lz0_200) / 2.00;
            out.push(CubeZ2TwistPoint {
                label,
                twisted_faces,
                face_eta_product,
                herm_err,
                gauss_comm_max_err,
                singlet_leakage_max_err,
                e0,
                e1,
                gap,
                tr_h2,
                eigs,
                delta_f_l5_025: df_025,
                delta_f_l5_050: df_050,
                delta_f_l5_100: df_100,
                delta_f_l5_200: df_200,
            });
        }
        out
    }

    fn solve_u1_qlm_control(
        name: &str,
        n_v: usize,
        edges: &[(usize, usize)],
        faces: &[Vec<(usize, bool)>],
        target_2g: &[i32],
    ) -> LatticeSignReport {
        let n_e = edges.len();
        let compute_g2 = |m: usize| -> Vec<i32> {
            let mut g2 = vec![0i32; n_v];
            for (e, &(u, v)) in edges.iter().enumerate() {
                let s2 = if ((m >> e) & 1) == 1 { 1 } else { -1 };
                g2[u] += s2;
                g2[v] -= s2;
            }
            g2
        };
        let mut states: Vec<usize> = Vec::new();
        let mut st_to_idx: BTreeMap<usize, usize> = BTreeMap::new();
        for m in 0..(1usize << n_e) {
            if compute_g2(m) == target_2g {
                st_to_idx.insert(m, states.len());
                states.push(m);
            }
        }
        let dim = states.len();
        let mut h = vec![0.0_f64; dim * dim];
        let mut gauss_comm_max_err = 0.0_f64;
        let mut singlet_leakage_max_err = 0.0_f64;
        for (j, &m) in states.iter().enumerate() {
            let g_before = compute_g2(m);
            for face in faces {
                for dir in [false, true] {
                    let mut can_flip = true;
                    let mut nm = m;
                    for &(e, fwd) in face {
                        let want_zero = if !dir { fwd } else { !fwd };
                        let bit = ((m >> e) & 1) == 1;
                        if (want_zero && bit) || (!want_zero && !bit) {
                            can_flip = false;
                            break;
                        }
                        nm ^= 1usize << e;
                    }
                    if can_flip {
                        let g_after = compute_g2(nm);
                        for v in 0..n_v {
                            gauss_comm_max_err =
                                gauss_comm_max_err.max((g_after[v] - g_before[v]).abs() as f64);
                        }
                        if let Some(&i) = st_to_idx.get(&nm) {
                            h[i * dim + j] -= 1.0;
                        } else {
                            singlet_leakage_max_err += 1.0;
                        }
                    }
                }
            }
        }
        analyze_real_sym_sign(
            name,
            "u1_spin_half_qlm_control",
            n_v,
            n_e,
            faces.len(),
            dim,
            &h,
            gauss_comm_max_err,
            singlet_leakage_max_err,
        )
    }

    pub fn run_part1() -> Part1Report {
        let so5_clifford_max_err = mat4_clifford_max_err();
        let (ls, rs) = lr_mats();
        let (u_re, ud_re) = link_u_real();

        // 1. Single 4-edge square / D_4 planar rhombus
        let sq1_edges = vec![(0, 1), (1, 2), (2, 3), (3, 0)];
        let sq1_faces = vec![vec![(0, true), (1, true), (2, true), (3, true)]];
        let (rep_sq1, _) = solve_so5_lattice(
            "single_square",
            4,
            &sq1_edges,
            &sq1_faces,
            &ls,
            &rs,
            &u_re,
            &ud_re,
        );

        // 2. 2-square ladder (6 verts, 7 links -> odd |E| parity forbids all-singlet states)
        let lad2_edges = vec![(0, 1), (1, 2), (3, 4), (4, 5), (0, 3), (1, 4), (2, 5)];
        let lad2_faces = vec![
            vec![(0, true), (5, true), (2, false), (4, false)],
            vec![(1, true), (6, true), (3, false), (5, false)],
        ];
        let (rep_lad2, _) = solve_so5_lattice(
            "ladder_2square",
            6,
            &lad2_edges,
            &lad2_faces,
            &ls,
            &rs,
            &u_re,
            &ud_re,
        );

        // 3. 3-square open strip (8 verts, 10 links, 3 squares)
        let strip3_edges = vec![
            (0, 1),
            (1, 2),
            (2, 3),
            (4, 5),
            (5, 6),
            (6, 7),
            (0, 4),
            (1, 5),
            (2, 6),
            (3, 7),
        ];
        let strip3_faces = vec![
            vec![(0, true), (7, true), (3, false), (6, false)],
            vec![(1, true), (8, true), (4, false), (7, false)],
            vec![(2, true), (9, true), (5, false), (8, false)],
        ];
        let (rep_strip3, _) = solve_so5_lattice(
            "strip_3square",
            8,
            &strip3_edges,
            &strip3_faces,
            &ls,
            &rs,
            &u_re,
            &ud_re,
        );

        // 4. K_4 tetrahedron (4 verts, 6 links, 4 triangles)
        let k4_edges = vec![(0, 1), (1, 2), (2, 0), (0, 3), (1, 3), (2, 3)];
        let k4_faces = vec![
            vec![(0, true), (1, true), (2, true)],
            vec![(0, true), (4, true), (3, false)],
            vec![(1, true), (5, true), (4, false)],
            vec![(2, true), (3, true), (5, false)],
        ];
        let (rep_k4, _) = solve_so5_lattice(
            "k4_tetrahedron",
            4,
            &k4_edges,
            &k4_faces,
            &ls,
            &rs,
            &u_re,
            &ud_re,
        );

        // 5. 3D Cube / D_4 planar-rhombus prism (8 verts, 12 links, 6 squares)
        let cube_edges = vec![
            (0, 1),
            (2, 3),
            (4, 5),
            (6, 7),
            (0, 2),
            (1, 3),
            (4, 6),
            (5, 7),
            (0, 4),
            (1, 5),
            (2, 6),
            (3, 7),
        ];
        let cube_faces = vec![
            vec![(0, true), (5, true), (1, false), (4, false)],
            vec![(2, true), (7, true), (3, false), (6, false)],
            vec![(0, true), (9, true), (2, false), (8, false)],
            vec![(1, true), (11, true), (3, false), (10, false)],
            vec![(4, true), (10, true), (6, false), (8, false)],
            vec![(5, true), (11, true), (7, false), (9, false)],
        ];
        let (rep_cube, cube_basis) = solve_so5_lattice(
            "cube_3d",
            8,
            &cube_edges,
            &cube_faces,
            &ls,
            &rs,
            &u_re,
            &ud_re,
        );
        let cube_z2_center_twist = compute_cube_z2_center_twist(
            8,
            &cube_edges,
            &cube_faces,
            &cube_basis,
            &ls,
            &rs,
            &u_re,
            &ud_re,
        );

        // 6. D_4 single octahedron (6 verts of deg 4, 12 links, 8 triangles, singlet_dim = 230)
        let oct_edges = vec![
            (0, 2),
            (0, 3),
            (0, 4),
            (0, 5),
            (1, 2),
            (1, 3),
            (1, 4),
            (1, 5),
            (2, 4),
            (2, 5),
            (3, 4),
            (3, 5),
        ];
        let mut oct_map: BTreeMap<(usize, usize), usize> = BTreeMap::new();
        for (i, &(u, v)) in oct_edges.iter().enumerate() {
            oct_map.insert((u, v), i);
        }
        let oe = |u: usize, v: usize| -> (usize, bool) {
            if u < v {
                (*oct_map.get(&(u, v)).expect("oct edge"), true)
            } else {
                (*oct_map.get(&(v, u)).expect("oct edge"), false)
            }
        };
        let mut oct_faces = Vec::with_capacity(8);
        for x in [0usize, 1] {
            for y in [2usize, 3] {
                for z in [4usize, 5] {
                    oct_faces.push(vec![oe(x, y), oe(y, z), oe(z, x)]);
                }
            }
        }
        let (rep_oct, _) = solve_so5_lattice(
            "d4_octahedron",
            6,
            &oct_edges,
            &oct_faces,
            &ls,
            &rs,
            &u_re,
            &ud_re,
        );

        // 7. Positive controls: U(1) spin-1/2 QLM on the same 3-square strip and 3D cube
        let u1_strip3 = solve_u1_qlm_control(
            "u1_strip_3square",
            8,
            &strip3_edges,
            &strip3_faces,
            &[0, 1, -1, 0, 0, -1, 1, 0],
        );
        let u1_cube = solve_u1_qlm_control(
            "u1_cube_3d",
            8,
            &cube_edges,
            &cube_faces,
            &[1, -1, -1, 1, -1, 1, 1, -1],
        );

        Part1Report {
            so5_clifford_max_err,
            so5_lattices: vec![rep_sq1, rep_lad2, rep_strip3, rep_k4, rep_cube, rep_oct],
            cube_z2_center_twist,
            u1_controls: vec![u1_strip3, u1_cube],
        }
    }
}

// =================================================================================================
// 3. PART 2: EXACT 5D WATSON / FSS QUADRATURE & U(1) VILLAIN PEIERLS BOUNDS (ZERO-PRNG)
// =================================================================================================

mod part2_watson_fss_and_villain {
    use super::PI;

    pub struct O5MagPoint {
        pub beta: f64,
        pub m_sq_lower: f64,
    }

    pub struct VillainPeierlsPoint {
        pub dim: usize,
        pub defect_geometry: String,
        pub parameterization_note: String,
        pub c_d: f64,
        pub c_mon: f64,
        pub beta_strong_coupling_bound: f64,
        pub beta_0: f64,
        pub beta_stiff_thresh: f64,
        pub beta_eval: f64,
        pub w_mon: f64,
        pub rho_s: f64,
    }

    pub struct Part2Report {
        pub i5_schwinger: f64,
        pub i5_schwinger_coarse_diff: f64,
        pub w5_watson: f64,
        pub i5_grid_n16: f64,
        pub i5_grid_n24: f64,
        pub beta_fss_o5: f64,
        pub o5_magnetization_table: Vec<O5MagPoint>,
        pub u1_villain_table: Vec<VillainPeierlsPoint>,
    }

    const GL8_X: [f64; 8] = [
        -0.960_289_856_497_536_2,
        -0.796_666_477_413_626_7,
        -0.525_532_409_916_329_0,
        -0.183_434_642_495_649_8,
        0.183_434_642_495_649_8,
        0.525_532_409_916_329_0,
        0.796_666_477_413_626_7,
        0.960_289_856_497_536_2,
    ];

    const GL8_W: [f64; 8] = [
        0.101_228_536_290_376_26,
        0.222_381_034_453_374_47,
        0.313_706_645_877_887_3,
        0.362_683_783_378_362_0,
        0.362_683_783_378_362_0,
        0.313_706_645_877_887_3,
        0.222_381_034_453_374_47,
        0.101_228_536_290_376_26,
    ];

    fn gl8_composite<F: Fn(f64) -> f64>(a: f64, b: f64, panels: usize, f: F) -> f64 {
        let h = (b - a) / (panels as f64);
        let half = 0.5 * h;
        let mut total = 0.0_f64;
        for p in 0..panels {
            let mid = a + ((p as f64) + 0.5) * h;
            let mut acc = 0.0_f64;
            for i in 0..8 {
                acc += GL8_W[i] * f(mid + half * GL8_X[i]);
            }
            total += half * acc;
        }
        total
    }

    /// Exact positive-term power series for exp(-t) * I_0(t) on [0, 36] with zero branch jump.
    pub fn exp_neg_i0_power(t: f64) -> f64 {
        let x = 0.25 * t * t;
        let mut term = 1.0_f64;
        let mut sum = 1.0_f64;
        for k in 1..=160 {
            term *= x / ((k * k) as f64);
            sum += term;
            if term < sum * 1e-16 {
                break;
            }
        }
        sum * (-t).exp()
    }

    /// High-precision 5D Brillouin-zone integral I_5 = (1/2) int_0^inf (exp(-t) I_0(t))^5 dt
    /// via composite 8-point Gauss-Legendre on [0, 4], [4, 36], and smooth s = 1/sqrt(t) tail
    /// on [0, 1/6] (achieving < 1e-15 machine precision).
    pub fn compute_i5_schwinger(panel_mult: usize) -> f64 {
        let t_cut = 36.0_f64;
        let f_main = |t: f64| -> f64 { 0.5 * exp_neg_i0_power(t).powi(5) };
        let inv_2pi_52 = (2.0 * PI).powf(-2.5);
        let f_tail = |s: f64| -> f64 {
            let sq = s * s;
            let mut term = 1.0_f64;
            let mut poly = 1.0_f64;
            for k in 1..=14 {
                let m = (2 * k - 1) as f64;
                term *= (m * m) * sq / (8.0 * (k as f64));
                poly += term;
            }
            sq * inv_2pi_52 * poly.powi(5)
        };
        gl8_composite(0.0, 4.0, 8 * panel_mult, f_main)
            + gl8_composite(4.0, t_cut, 16 * panel_mult, f_main)
            + gl8_composite(0.0, 1.0 / t_cut.sqrt(), 4 * panel_mult, f_tail)
    }

    /// Direct 5D discrete midpoint Brillouin-zone sum using 5-fold parity symmetry.
    pub fn compute_i5_grid_5d(n_grid: usize) -> f64 {
        assert!(n_grid % 2 == 0 && n_grid >= 2);
        let half = n_grid / 2;
        let c: Vec<f64> = (0..half)
            .map(|m| 1.0 - (2.0 * PI * ((m as f64) + 0.5) / (n_grid as f64)).cos())
            .collect();
        let mut sum = 0.0_f64;
        for &c0 in &c {
            for &c1 in &c {
                let s01 = c0 + c1;
                for &c2 in &c {
                    let s012 = s01 + c2;
                    for &c3 in &c {
                        let s0123 = s012 + c3;
                        for &c4 in &c {
                            sum += 1.0 / (2.0 * (s0123 + c4));
                        }
                    }
                }
            }
        }
        sum / ((half as f64).powi(5))
    }

    pub fn run_part2() -> Part2Report {
        let i5_fine = compute_i5_schwinger(2);
        let i5_coarse = compute_i5_schwinger(1);
        let i5_schwinger_coarse_diff = (i5_fine - i5_coarse).abs();
        let w5_watson = 2.0 * i5_fine;
        let i5_grid_n16 = compute_i5_grid_5d(16);
        let i5_grid_n24 = compute_i5_grid_5d(24);
        // For nearest-neighbor H = -sum_{<x,y>} S_x . S_y, I_5 = int d^5k / (2 E_5(k))
        // already contains the factor 1/2 (W_5 = 2 I_5), so M^2(beta) >= 1 - (5 / beta) I_5
        // = 1 - (5 / (2 beta)) W_5 and beta_FSS = 5 I_5 = (5 / 2) W_5 approx 0.578154 > 0.50 MF.
        let beta_fss_o5 = 5.0 * i5_fine;

        let o5_magnetization_table = [0.60, 0.80, 1.00, 1.50, 2.00]
            .iter()
            .map(|&beta| O5MagPoint {
                beta,
                m_sq_lower: 1.0 - (5.0 / beta) * i5_fine,
            })
            .collect();

        // 4D (1D monopole loops) and 5D (2D monopole worldsheets) U(1) Villain parametric Peierls
        // activity table: (c_d, c_mon) are parametric Peierls activity constants illustrating the
        // proved algebraic threshold beta > (1 / c_d) ln(2 c_mon) rather than fixed worldsheet entropy.
        let specs = [
            (4usize, "1d_monopole_loop", 1.0_f64, 7.0_f64, 3.0_f64),
            (4usize, "1d_monopole_loop", 1.0_f64, 7.0_f64, 4.0_f64),
            (5usize, "2d_monopole_worldsheet", 1.0_f64, 9.0_f64, 3.5_f64),
            (5usize, "2d_monopole_worldsheet", 1.0_f64, 9.0_f64, 5.0_f64),
        ];
        let u1_villain_table = specs
            .iter()
            .map(|&(dim, defect_geom, c_d, c_mon, beta_eval)| {
                let beta_strong_coupling_bound = 1.0 / (2.0 * (2.0 * (dim as f64) - 2.0));
                let beta_0 = c_mon.ln() / c_d;
                let beta_stiff_thresh = (2.0 * c_mon).ln() / c_d;
                let w_mon = c_mon * (-c_d * beta_eval).exp();
                let rho_s = beta_eval * (1.0 - w_mon / (1.0 - w_mon));
                VillainPeierlsPoint {
                    dim,
                    defect_geometry: defect_geom.to_string(),
                    parameterization_note: "parametric_peierls_activity".to_string(),
                    c_d,
                    c_mon,
                    beta_strong_coupling_bound,
                    beta_0,
                    beta_stiff_thresh,
                    beta_eval,
                    w_mon,
                    rho_s,
                }
            })
            .collect();

        Part2Report {
            i5_schwinger: i5_fine,
            i5_schwinger_coarse_diff,
            w5_watson,
            i5_grid_n16,
            i5_grid_n24,
            beta_fss_o5,
            o5_magnetization_table,
            u1_villain_table,
        }
    }
}

// =================================================================================================
// 4. PART 3: FIXED-SEED MULTI-CORE 5D CLASSICAL SU(2) MC ON Z^5 AND D_4 x Z_{L_5}
// =================================================================================================

mod part3_5d_classical_su2_mc {
    use super::{thread, BTreeMap, BTreeSet, RunMode, D4_ROOTS, PI};

    pub const FIXED_MC_BASE_SEED: u64 = 0x5351_435F_3230_3236;

    #[derive(Clone)]
    struct DetRng {
        s: [u64; 4],
    }

    impl DetRng {
        fn splitmix64(x: &mut u64) -> u64 {
            *x = x.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = *x;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        }

        fn from_seed(mut seed: u64) -> Self {
            let s0 = Self::splitmix64(&mut seed);
            let s1 = Self::splitmix64(&mut seed);
            let s2 = Self::splitmix64(&mut seed);
            let s3 = Self::splitmix64(&mut seed);
            Self {
                s: [s0, s1, s2, s3],
            }
        }

        #[inline]
        fn next_u64(&mut self) -> u64 {
            let result = (self.s[1].wrapping_mul(5)).rotate_left(7).wrapping_mul(9);
            let t = self.s[1] << 17;
            self.s[2] ^= self.s[0];
            self.s[3] ^= self.s[1];
            self.s[1] ^= self.s[2];
            self.s[0] ^= self.s[3];
            self.s[2] ^= t;
            self.s[3] = self.s[3].rotate_left(45);
            result
        }

        #[inline]
        fn next_f64(&mut self) -> f64 {
            ((self.next_u64() >> 11) as f64 + 0.5) * (1.0 / ((1u64 << 53) as f64))
        }
    }

    type Quat = [f64; 4];

    const Q_ID: Quat = [1.0, 0.0, 0.0, 0.0];

    #[inline]
    fn q_mul(a: Quat, b: Quat) -> Quat {
        [
            a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
            a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
            a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
            a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
        ]
    }

    #[inline]
    fn q_conj(a: Quat) -> Quat {
        [a[0], -a[1], -a[2], -a[3]]
    }

    #[inline]
    fn q_dot(a: Quat, b: Quat) -> f64 {
        a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
    }

    #[inline]
    fn q_add(a: Quat, b: Quat) -> Quat {
        [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
    }

    #[inline]
    fn q_scale(a: Quat, s: f64) -> Quat {
        [a[0] * s, a[1] * s, a[2] * s, a[3] * s]
    }

    #[inline]
    fn q_norm(a: Quat) -> f64 {
        q_dot(a, a).sqrt()
    }

    #[inline]
    fn q_normalize(a: Quat) -> Quat {
        let n = q_norm(a);
        if n > 1e-15 {
            q_scale(a, 1.0 / n)
        } else {
            Q_ID
        }
    }

    fn random_su2(rng: &mut DetRng) -> Quat {
        loop {
            let x1 = 2.0 * rng.next_f64() - 1.0;
            let x2 = 2.0 * rng.next_f64() - 1.0;
            let s1 = x1 * x1 + x2 * x2;
            if s1 >= 1.0 || s1 == 0.0 {
                continue;
            }
            let x3 = 2.0 * rng.next_f64() - 1.0;
            let x4 = 2.0 * rng.next_f64() - 1.0;
            let s2 = x3 * x3 + x4 * x4;
            if s2 >= 1.0 || s2 == 0.0 {
                continue;
            }
            let fac = ((1.0 - s1) / s2).sqrt();
            return q_normalize([x1, x2, x3 * fac, x4 * fac]);
        }
    }

    fn su2_heatbath(staple: Quat, rng: &mut DetRng) -> Quat {
        let alpha = q_norm(staple);
        if alpha < 1e-12 {
            return random_su2(rng);
        }
        let s_hat = q_scale(staple, 1.0 / alpha);
        let a0 = if alpha < 0.5 {
            loop {
                let x = 2.0 * rng.next_f64() - 1.0;
                let acc = (1.0 - x * x).max(0.0).sqrt() * (alpha * (x - 1.0)).exp();
                if rng.next_f64() <= acc {
                    break x;
                }
            }
        } else {
            loop {
                let r1 = rng.next_f64();
                let r2 = rng.next_f64();
                let r3 = rng.next_f64();
                let r4 = rng.next_f64();
                let c = (2.0 * PI * r2).cos();
                let lam_sq = -(r1.ln() + c * c * r3.ln()) / (2.0 * alpha);
                if lam_sq >= 1.0 {
                    continue;
                }
                if r4 * r4 <= 1.0 - lam_sq {
                    break 1.0 - 2.0 * lam_sq;
                }
            }
        };
        let sin_th = (1.0 - a0 * a0).max(0.0).sqrt();
        let z = 2.0 * rng.next_f64() - 1.0;
        let phi = 2.0 * PI * rng.next_f64();
        let r_xy = (1.0 - z * z).max(0.0).sqrt();
        let h = [
            a0,
            sin_th * r_xy * phi.cos(),
            sin_th * r_xy * phi.sin(),
            sin_th * z,
        ];
        q_normalize(q_mul(h, s_hat))
    }

    #[inline]
    fn su2_overrelax(u: Quat, staple: Quat) -> Quat {
        let alpha = q_norm(staple);
        if alpha < 1e-12 {
            return u;
        }
        let s_hat = q_scale(staple, 1.0 / alpha);
        let d = 2.0 * q_dot(u, s_hat);
        q_normalize([
            d * s_hat[0] - u[0],
            d * s_hat[1] - u[1],
            d * s_hat[2] - u[2],
            d * s_hat[3] - u[3],
        ])
    }

    /// 10-block averaged mean and standard error for autocorrelated MC time series.
    fn block_mean_se(samples: &[f64], n_blocks: usize) -> (f64, f64) {
        let n = samples.len();
        assert!(n >= n_blocks && n_blocks >= 2);
        let bsize = n / n_blocks;
        let mut means = Vec::with_capacity(n_blocks);
        for b in 0..n_blocks {
            let sl = &samples[(b * bsize)..((b + 1) * bsize)];
            let m = sl.iter().sum::<f64>() / (sl.len() as f64);
            means.push(m);
        }
        let grand = means.iter().sum::<f64>() / (n_blocks as f64);
        let var = means
            .iter()
            .map(|&m| (m - grand) * (m - grand))
            .sum::<f64>()
            / ((n_blocks * (n_blocks - 1)) as f64);
        (grand, var.sqrt())
    }

    // ---------------------------------------------------------------------------------------------
    // 5D Z^4 x Z_{L_5} Hypercubic SU(2) Lattice with Optional Orthogonal Z_2 x Z_2 't Hooft Twist
    // ---------------------------------------------------------------------------------------------

    struct LatticeZ5 {
        dims: [usize; 5],
        vol: usize,
        twist_z2x2: bool,
        links: Vec<Quat>,
    }

    impl LatticeZ5 {
        fn new(dims: [usize; 5], twist_z2x2: bool, hot_start: bool, rng: &mut DetRng) -> Self {
            let vol = dims[0] * dims[1] * dims[2] * dims[3] * dims[4];
            let mut links = vec![Q_ID; vol * 5];
            if hot_start {
                for q in &mut links {
                    *q = random_su2(rng);
                }
            }
            Self {
                dims,
                vol,
                twist_z2x2,
                links,
            }
        }

        #[inline]
        fn site_id(&self, c: [usize; 5]) -> usize {
            (((c[0] * self.dims[1] + c[1]) * self.dims[2] + c[2]) * self.dims[3] + c[3])
                * self.dims[4]
                + c[4]
        }

        #[inline]
        fn coords(&self, mut s: usize) -> [usize; 5] {
            let c4 = s % self.dims[4];
            s /= self.dims[4];
            let c3 = s % self.dims[3];
            s /= self.dims[3];
            let c2 = s % self.dims[2];
            s /= self.dims[2];
            let c1 = s % self.dims[1];
            let c0 = s / self.dims[1];
            [c0, c1, c2, c3, c4]
        }

        #[inline]
        fn shift(&self, mut c: [usize; 5], mu: usize, step: isize) -> [usize; 5] {
            let d = self.dims[mu] as isize;
            let v = (c[mu] as isize + step).rem_euclid(d) as usize;
            c[mu] = v;
            c
        }

        #[inline]
        fn plaq_eta(&self, base: [usize; 5], mu: usize, nu: usize) -> f64 {
            if !self.twist_z2x2 {
                return 1.0;
            }
            if ((mu == 0 && nu == 1) || (mu == 1 && nu == 0)) && base[0] == 0 && base[1] == 0 {
                -1.0
            } else if ((mu == 2 && nu == 3) || (mu == 3 && nu == 2))
                && base[2] == 0
                && base[3] == 0
            {
                -1.0
            } else {
                1.0
            }
        }

        #[inline]
        fn link(&self, c: [usize; 5], mu: usize) -> Quat {
            self.links[self.site_id(c) * 5 + mu]
        }

        #[inline]
        fn staple(&self, c: [usize; 5], mu: usize, beta: f64) -> Quat {
            let c_p_mu = self.shift(c, mu, 1);
            let mut sum = [0.0_f64; 4];
            for nu in 0..5 {
                if nu == mu {
                    continue;
                }
                // Forward plaquette (c, mu, nu): U_mu(c) * U_nu(c+mu) * U_mu(c+nu)^H * U_nu(c)^H
                let c_p_nu = self.shift(c, nu, 1);
                let u_fwd = q_mul(
                    q_mul(self.link(c_p_mu, nu), q_conj(self.link(c_p_nu, mu))),
                    q_conj(self.link(c, nu)),
                );
                let eta_f = self.plaq_eta(c, mu, nu);
                sum = q_add(sum, q_scale(q_conj(u_fwd), eta_f));

                // Backward plaquette based at c - nu:
                // U_mu(c) * U_nu(c+mu-nu)^H * U_mu(c-nu)^H * U_nu(c-nu)
                let c_m_nu = self.shift(c, nu, -1);
                let c_p_mu_m_nu = self.shift(c_p_mu, nu, -1);
                let u_bwd = q_mul(
                    q_mul(
                        q_conj(self.link(c_p_mu_m_nu, nu)),
                        q_conj(self.link(c_m_nu, mu)),
                    ),
                    self.link(c_m_nu, nu),
                );
                let eta_b = self.plaq_eta(c_m_nu, mu, nu);
                sum = q_add(sum, q_scale(q_conj(u_bwd), eta_b));
            }
            q_scale(sum, beta)
        }

        fn sweep(&mut self, beta: f64, n_overrelax: usize, rng: &mut DetRng) {
            for s in 0..self.vol {
                let c = self.coords(s);
                for mu in 0..5 {
                    let st = self.staple(c, mu, beta);
                    self.links[s * 5 + mu] = su2_heatbath(st, rng);
                }
            }
            for _ in 0..n_overrelax {
                for s in 0..self.vol {
                    let c = self.coords(s);
                    for mu in 0..5 {
                        let st = self.staple(c, mu, beta);
                        let u = self.links[s * 5 + mu];
                        self.links[s * 5 + mu] = su2_overrelax(u, st);
                    }
                }
            }
        }

        /// Exact geometric action S_geom = -sum_p eta_p (1/2) Tr(U_p) and average plaquette.
        fn geometric_action_and_plaq(&self) -> (f64, f64) {
            let mut sum_eta_p = 0.0_f64;
            let mut n_plaq = 0usize;
            for s in 0..self.vol {
                let c = self.coords(s);
                for mu in 0..5 {
                    let c_mu = self.shift(c, mu, 1);
                    for nu in (mu + 1)..5 {
                        let c_nu = self.shift(c, nu, 1);
                        let p = q_mul(
                            q_mul(self.link(c, mu), self.link(c_mu, nu)),
                            q_mul(q_conj(self.link(c_nu, mu)), q_conj(self.link(c, nu))),
                        );
                        sum_eta_p += self.plaq_eta(c, mu, nu) * p[0];
                        n_plaq += 1;
                    }
                }
            }
            (-sum_eta_p, sum_eta_p / (n_plaq as f64))
        }

        /// Global Z_2 Polyakov order parameter |(1 / V_4) sum_x P(x)| along direction 4.
        fn global_polyakov_abs(&self) -> f64 {
            let v4 = self.dims[0] * self.dims[1] * self.dims[2] * self.dims[3];
            let mut sum_p = 0.0_f64;
            for x0 in 0..self.dims[0] {
                for x1 in 0..self.dims[1] {
                    for x2 in 0..self.dims[2] {
                        for x3 in 0..self.dims[3] {
                            let mut prod = Q_ID;
                            for x4 in 0..self.dims[4] {
                                prod = q_mul(prod, self.link([x0, x1, x2, x3, x4], 4));
                            }
                            sum_p += prod[0];
                        }
                    }
                }
            }
            (sum_p / (v4 as f64)).abs()
        }

        /// Measure planar R x T Wilson loops averaged over all sites and all 20 oriented planes.
        fn measure_wilson_loop(&self, r_len: usize, t_len: usize) -> f64 {
            let mut sum = 0.0_f64;
            let mut cnt = 0usize;
            for s in 0..self.vol {
                let c0 = self.coords(s);
                for mu in 0..5 {
                    for nu in 0..5 {
                        if nu == mu {
                            continue;
                        }
                        let mut cur = c0;
                        let mut w = Q_ID;
                        for _ in 0..r_len {
                            w = q_mul(w, self.link(cur, mu));
                            cur = self.shift(cur, mu, 1);
                        }
                        for _ in 0..t_len {
                            w = q_mul(w, self.link(cur, nu));
                            cur = self.shift(cur, nu, 1);
                        }
                        for _ in 0..r_len {
                            cur = self.shift(cur, mu, -1);
                            w = q_mul(w, q_conj(self.link(cur, mu)));
                        }
                        for _ in 0..t_len {
                            cur = self.shift(cur, nu, -1);
                            w = q_mul(w, q_conj(self.link(cur, nu)));
                        }
                        sum += w[0];
                        cnt += 1;
                    }
                }
            }
            sum / (cnt as f64)
        }
    }

    // ---------------------------------------------------------------------------------------------
    // 5D D_4 x Z_{L_5} (Flat Planar 60-120 deg Rhombuses + 5D Squares) with Orthogonal Z_2 x Z_2 Twist
    // ---------------------------------------------------------------------------------------------

    struct D4RhombusTorus {
        n_sites: usize,
        n_links: usize,
        link_ends: Vec<(usize, usize)>,
        link_crosses_x0: Vec<bool>,
        site_nbrs: Vec<Vec<(usize, bool, usize)>>,
        /// Exact flat planar 60-120 deg equilateral rhombuses (min-image |w2 - w1|^2 == 6).
        rhombuses: Vec<[(usize, bool); 4]>,
        /// Exact transversal Z_2 2-cocycle for the (x_1, x_2) twist plane on D_4 rhombuses.
        rhombus_twist_eta: Vec<f64>,
        /// For each 4D link e, 16 rhombus staples: (ea, da, eb, db, ec, dc, rev_mode, rh_eta)
        /// where rev_mode = true means link e is forward so staple is (Ua Ub Uc)^H,
        /// and rev_mode = false means link e is backward so staple is (Ua Ub Uc).
        link_rhombus_staples: Vec<Vec<(usize, bool, usize, bool, usize, bool, bool, f64)>>,
        n_nonplanar_rhombuses: usize,
        z2_3cell_rhombohedron_count: usize,
        z2_3cell_rhombohedron_defects: usize,
        z2_cocycle_defects: usize,
    }

    impl D4RhombusTorus {
        fn build(l4: usize) -> Self {
            let li = l4 as i32;
            let wrap = |x: i32| -> i32 { x.rem_euclid(li) };
            let min_diff = |a: i32, b: i32| -> i32 {
                let mut d = (a - b) % li;
                if d > li / 2 {
                    d -= li;
                }
                if d <= -li / 2 {
                    d += li;
                }
                d
            };

            let mut sites = Vec::new();
            let mut map: BTreeMap<[i32; 4], usize> = BTreeMap::new();
            for x0 in 0..li {
                for x1 in 0..li {
                    for x2 in 0..li {
                        for x3 in 0..li {
                            if (x0 + x1 + x2 + x3) % 2 == 0 {
                                let id = sites.len();
                                let c = [x0, x1, x2, x3];
                                sites.push(c);
                                map.insert(c, id);
                            }
                        }
                    }
                }
            }
            let n_sites = sites.len();
            let mut edge_map: BTreeMap<(usize, usize), usize> = BTreeMap::new();
            let mut link_ends = Vec::new();
            let mut site_nbrs: Vec<Vec<(usize, bool, usize)>> = vec![Vec::new(); n_sites];
            for (u, &cu) in sites.iter().enumerate() {
                for &r in &D4_ROOTS {
                    let cv = [
                        wrap(cu[0] + r[0]),
                        wrap(cu[1] + r[1]),
                        wrap(cu[2] + r[2]),
                        wrap(cu[3] + r[3]),
                    ];
                    let v = *map.get(&cv).expect("D_4 neighbor");
                    let (a, b, fwd) = if u < v { (u, v, true) } else { (v, u, false) };
                    let eid = *edge_map.entry((a, b)).or_insert_with(|| {
                        let id = link_ends.len();
                        link_ends.push((a, b));
                        id
                    });
                    site_nbrs[u].push((eid, fwd, v));
                }
            }
            let n_links = link_ends.len();
            let link_crosses_x0: Vec<bool> = link_ends
                .iter()
                .map(|&(u, v)| {
                    let xu = sites[u][0];
                    let xv = sites[v][0];
                    (xu == li - 1 && xv == 0) || (xu == 0 && xv == li - 1)
                })
                .collect();

            let oriented_edge = |u: usize, v: usize| -> (usize, bool) {
                if u < v {
                    (*edge_map.get(&(u, v)).expect("edge"), true)
                } else {
                    (*edge_map.get(&(v, u)).expect("edge"), false)
                }
            };

            let mut tri_pairs = Vec::new();
            for i in 0..24 {
                for j in (i + 1)..24 {
                    let dot = D4_ROOTS[i][0] * D4_ROOTS[j][0]
                        + D4_ROOTS[i][1] * D4_ROOTS[j][1]
                        + D4_ROOTS[i][2] * D4_ROOTS[j][2]
                        + D4_ROOTS[i][3] * D4_ROOTS[j][3];
                    if dot == 1 {
                        tri_pairs.push((i, j));
                    }
                }
            }
            let mut tri_set: BTreeSet<(usize, usize, usize)> = BTreeSet::new();
            let mut link_incident_w: Vec<Vec<usize>> = vec![Vec::new(); n_links];
            for (u, &cu) in sites.iter().enumerate() {
                for &(ri, rj) in &tri_pairs {
                    let d1 = D4_ROOTS[ri];
                    let d2 = D4_ROOTS[rj];
                    let cv = [
                        wrap(cu[0] + d1[0]),
                        wrap(cu[1] + d1[1]),
                        wrap(cu[2] + d1[2]),
                        wrap(cu[3] + d1[3]),
                    ];
                    let cw = [
                        wrap(cu[0] + d2[0]),
                        wrap(cu[1] + d2[1]),
                        wrap(cu[2] + d2[2]),
                        wrap(cu[3] + d2[3]),
                    ];
                    let v = *map.get(&cv).expect("tri v");
                    let w = *map.get(&cw).expect("tri w");
                    let mut vs = [u, v, w];
                    vs.sort_unstable();
                    if tri_set.insert((vs[0], vs[1], vs[2])) {
                        let (a, b, c) = (vs[0], vs[1], vs[2]);
                        link_incident_w[*edge_map.get(&(a, b)).expect("ab")].push(c);
                        link_incident_w[*edge_map.get(&(b, c)).expect("bc")].push(a);
                        link_incident_w[*edge_map.get(&(a, c)).expect("ac")].push(b);
                    }
                }
            }

            let mut rhombuses = Vec::with_capacity(4 * n_links);
            let mut rhombus_twist_eta = Vec::with_capacity(4 * n_links);
            let mut rh_vert_to_idx: BTreeMap<[usize; 4], usize> = BTreeMap::new();
            let mut n_nonplanar_rhombuses = 0usize;
            let mut z2_cocycle_defects = 0usize;
            let c1 = (l4 as f64) - 0.71;
            let c2 = (l4 as f64) - 0.37;
            for (eid, &(u, v)) in link_ends.iter().enumerate() {
                let cu = sites[u];
                let cv = sites[v];
                let ws = &link_incident_w[eid];
                let mut seen: BTreeSet<(usize, usize)> = BTreeSet::new();
                for &w1 in ws {
                    let cw1 = sites[w1];
                    let cw2 = [
                        wrap(cu[0] + cv[0] - cw1[0]),
                        wrap(cu[1] + cv[1] - cw1[1]),
                        wrap(cu[2] + cv[2] - cw1[2]),
                        wrap(cu[3] + cv[3] - cw1[3]),
                    ];
                    let w2 = *map.get(&cw2).expect("antipodal w2");
                    let pair = if w1 < w2 { (w1, w2) } else { (w2, w1) };
                    if seen.insert(pair) {
                        let dsq: i32 = (0..4)
                            .map(|m| {
                                let d = min_diff(cw2[m], cw1[m]);
                                d * d
                            })
                            .sum();
                        if dsq != 6 {
                            n_nonplanar_rhombuses += 1;
                        }
                        let ra1 = min_diff(cw1[1], cu[1]) as f64;
                        let ra2 = min_diff(cw1[2], cu[2]) as f64;
                        let rb1 = min_diff(cw2[1], cu[1]) as f64;
                        let rb2 = min_diff(cw2[2], cu[2]) as f64;
                        let det = ra1 * rb2 - ra2 * rb1;
                        let mut hits = 0usize;
                        if det.abs() > 0.5 {
                            for s1 in [-li, 0, li] {
                                for s2 in [-li, 0, li] {
                                    let y1 = (c1 + (s1 as f64)) - (cu[1] as f64);
                                    let y2 = (c2 + (s2 as f64)) - (cu[2] as f64);
                                    let uu = (y1 * rb2 - y2 * rb1) / det;
                                    let vv = (ra1 * y2 - ra2 * y1) / det;
                                    if uu > 1e-9
                                        && uu < 1.0 - 1e-9
                                        && vv > 1e-9
                                        && vv < 1.0 - 1e-9
                                    {
                                        hits += 1;
                                    } else if uu >= -1e-9
                                        && uu <= 1.0 + 1e-9
                                        && vv >= -1e-9
                                        && vv <= 1.0 + 1e-9
                                    {
                                        z2_cocycle_defects += 1;
                                    }
                                }
                            }
                        }
                        let rh_eta = if hits % 2 == 1 { -1.0_f64 } else { 1.0_f64 };
                        let ridx = rhombuses.len();
                        let mut vkey = [u, v, w1, w2];
                        vkey.sort_unstable();
                        rh_vert_to_idx.insert(vkey, ridx);
                        rhombuses.push([
                            oriented_edge(u, w1),
                            oriented_edge(w1, v),
                            oriented_edge(v, w2),
                            oriented_edge(w2, u),
                        ]);
                        rhombus_twist_eta.push(rh_eta);
                    }
                }
            }

            let mut link_rhombus_staples: Vec<
                Vec<(usize, bool, usize, bool, usize, bool, bool, f64)>,
            > = vec![Vec::new(); n_links];
            for (ridx, &rh) in rhombuses.iter().enumerate() {
                let rh_eta = rhombus_twist_eta[ridx];
                let mut cross_cnt = 0usize;
                for k in 0..4 {
                    let (ek, dk) = rh[k];
                    if link_crosses_x0[ek] {
                        cross_cnt += 1;
                    }
                    let (ea, da) = rh[(k + 1) % 4];
                    let (eb, db) = rh[(k + 2) % 4];
                    let (ec, dc) = rh[(k + 3) % 4];
                    link_rhombus_staples[ek].push((ea, da, eb, db, ec, dc, dk, rh_eta));
                }
                if cross_cnt % 2 != 0 {
                    z2_cocycle_defects += 1;
                }
            }

            // Explicit 3-cell rhombohedron boundary closure check on all unique linearly-independent
            // 3D rhombohedra of D_4(L): every 6-face boundary must satisfy prod_f eta_f == +1.
            let mut seen_3cells: BTreeSet<[usize; 6]> = BTreeSet::new();
            let mut z2_3cell_rhombohedron_defects = 0usize;
            let dot4 = |a: [i32; 4], b: [i32; 4]| -> i32 {
                a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
            };
            let lookup_face = |base: [i32; 4], r1: [i32; 4], r2: [i32; 4]| -> usize {
                let p0 = [wrap(base[0]), wrap(base[1]), wrap(base[2]), wrap(base[3])];
                let p1 = [
                    wrap(base[0] + r1[0]),
                    wrap(base[1] + r1[1]),
                    wrap(base[2] + r1[2]),
                    wrap(base[3] + r1[3]),
                ];
                let p2 = [
                    wrap(base[0] + r1[0] + r2[0]),
                    wrap(base[1] + r1[1] + r2[1]),
                    wrap(base[2] + r1[2] + r2[2]),
                    wrap(base[3] + r1[3] + r2[3]),
                ];
                let p3 = [
                    wrap(base[0] + r2[0]),
                    wrap(base[1] + r2[1]),
                    wrap(base[2] + r2[2]),
                    wrap(base[3] + r2[3]),
                ];
                let mut vk = [
                    *map.get(&p0).expect("3cell p0"),
                    *map.get(&p1).expect("3cell p1"),
                    *map.get(&p2).expect("3cell p2"),
                    *map.get(&p3).expect("3cell p3"),
                ];
                vk.sort_unstable();
                *rh_vert_to_idx.get(&vk).expect("3cell rhombus face")
            };
            for &v0 in &sites {
                for ia in 0..24 {
                    let ra = D4_ROOTS[ia];
                    for ib in (ia + 1)..24 {
                        let rb = D4_ROOTS[ib];
                        let dab = dot4(ra, rb);
                        if dab.abs() != 1 {
                            continue;
                        }
                        for ic in (ib + 1)..24 {
                            let rc = D4_ROOTS[ic];
                            let dac = dot4(ra, rc);
                            let dbc = dot4(rb, rc);
                            // Gram determinant = 2 * (1 + dab * dac * dbc) > 0 iff linearly independent
                            if dac.abs() != 1 || dbc.abs() != 1 || dab * dac * dbc != 1 {
                                continue;
                            }
                            let v_a = [v0[0] + ra[0], v0[1] + ra[1], v0[2] + ra[2], v0[3] + ra[3]];
                            let v_b = [v0[0] + rb[0], v0[1] + rb[1], v0[2] + rb[2], v0[3] + rb[3]];
                            let v_c = [v0[0] + rc[0], v0[1] + rc[1], v0[2] + rc[2], v0[3] + rc[3]];
                            let mut fkey = [
                                lookup_face(v0, ra, rb),
                                lookup_face(v_c, ra, rb),
                                lookup_face(v0, ra, rc),
                                lookup_face(v_b, ra, rc),
                                lookup_face(v0, rb, rc),
                                lookup_face(v_a, rb, rc),
                            ];
                            fkey.sort_unstable();
                            if seen_3cells.insert(fkey) {
                                let prod: f64 = fkey.iter().map(|&f| rhombus_twist_eta[f]).product();
                                if prod < 0.0 {
                                    z2_3cell_rhombohedron_defects += 1;
                                    z2_cocycle_defects += 1;
                                }
                            }
                        }
                    }
                }
            }
            let z2_3cell_rhombohedron_count = seen_3cells.len();

            Self {
                n_sites,
                n_links,
                link_ends,
                link_crosses_x0,
                site_nbrs,
                rhombuses,
                rhombus_twist_eta,
                link_rhombus_staples,
                n_nonplanar_rhombuses,
                z2_3cell_rhombohedron_count,
                z2_3cell_rhombohedron_defects,
                z2_cocycle_defects,
            }
        }
    }

    #[inline]
    fn get_link(links: &[Quat], e: usize, fwd: bool) -> Quat {
        if fwd {
            links[e]
        } else {
            q_conj(links[e])
        }
    }

    struct LatticeD4xZ5<'a> {
        d4: &'a D4RhombusTorus,
        l5: usize,
        twist_z2x2: bool,
        u4: Vec<Quat>,
        u5: Vec<Quat>,
    }

    impl<'a> LatticeD4xZ5<'a> {
        fn new(
            d4: &'a D4RhombusTorus,
            l5: usize,
            twist_z2x2: bool,
            hot_start: bool,
            rng: &mut DetRng,
        ) -> Self {
            let mut u4 = vec![Q_ID; l5 * d4.n_links];
            let mut u5 = vec![Q_ID; l5 * d4.n_sites];
            if hot_start {
                for q in &mut u4 {
                    *q = random_su2(rng);
                }
                for q in &mut u5 {
                    *q = random_su2(rng);
                }
            }
            Self {
                d4,
                l5,
                twist_z2x2,
                u4,
                u5,
            }
        }

        #[inline]
        fn sq5_eta(&self, s: usize, e: usize) -> f64 {
            if self.twist_z2x2 && s == 0 && self.d4.link_crosses_x0[e] {
                -1.0
            } else {
                1.0
            }
        }

        #[inline]
        fn staple_4d(&self, s: usize, e: usize, beta: f64) -> Quat {
            let off = s * self.d4.n_links;
            let sl = &self.u4[off..(off + self.d4.n_links)];
            let mut sum = [0.0_f64; 4];
            for &(ea, da, eb, db, ec, dc, is_fwd, rh_eta) in &self.d4.link_rhombus_staples[e] {
                let prod = q_mul(
                    q_mul(get_link(sl, ea, da), get_link(sl, eb, db)),
                    get_link(sl, ec, dc),
                );
                let term = if is_fwd { q_conj(prod) } else { prod };
                let w = if self.twist_z2x2 { rh_eta } else { 1.0 };
                sum = q_add(sum, q_scale(term, w));
            }
            let (u, v) = self.d4.link_ends[e];
            let s_up = (s + 1) % self.l5;
            let s_dn = (s + self.l5 - 1) % self.l5;
            // Upper 5D square (s -> s_up): U4(s,e) * U5(s,v) * U4(s_up,e)^H * U5(s,u)^H
            let prod_up = q_mul(
                q_mul(
                    self.u5[s * self.d4.n_sites + v],
                    q_conj(self.u4[s_up * self.d4.n_links + e]),
                ),
                q_conj(self.u5[s * self.d4.n_sites + u]),
            );
            sum = q_add(sum, q_scale(q_conj(prod_up), self.sq5_eta(s, e)));
            // Lower 5D square (s_dn -> s): U4(s,e) * U5(s_dn,v)^H * U4(s_dn,e)^H * U5(s_dn,u)
            let prod_dn = q_mul(
                q_mul(
                    q_conj(self.u5[s_dn * self.d4.n_sites + v]),
                    q_conj(self.u4[s_dn * self.d4.n_links + e]),
                ),
                self.u5[s_dn * self.d4.n_sites + u],
            );
            sum = q_add(sum, q_scale(q_conj(prod_dn), self.sq5_eta(s_dn, e)));
            q_scale(sum, beta)
        }

        #[inline]
        fn staple_5d(&self, s: usize, x: usize, beta: f64) -> Quat {
            let s_up = (s + 1) % self.l5;
            let links0 = &self.u4[(s * self.d4.n_links)..((s + 1) * self.d4.n_links)];
            let links1 = &self.u4[(s_up * self.d4.n_links)..((s_up + 1) * self.d4.n_links)];
            let mut sum = [0.0_f64; 4];
            for &(eid, fwd, y) in &self.d4.site_nbrs[x] {
                let u_top = get_link(links1, eid, fwd);
                let v_y_dag = q_conj(self.u5[s * self.d4.n_sites + y]);
                let u_bot_back = get_link(links0, eid, !fwd);
                let prod = q_mul(q_mul(u_top, v_y_dag), u_bot_back);
                sum = q_add(sum, q_scale(q_conj(prod), self.sq5_eta(s, eid)));
            }
            q_scale(sum, beta)
        }

        fn sweep(&mut self, beta: f64, n_overrelax: usize, rng: &mut DetRng) {
            for s in 0..self.l5 {
                let off = s * self.d4.n_links;
                for e in 0..self.d4.n_links {
                    let st = self.staple_4d(s, e, beta);
                    self.u4[off + e] = su2_heatbath(st, rng);
                }
            }
            for s in 0..self.l5 {
                let off5 = s * self.d4.n_sites;
                for x in 0..self.d4.n_sites {
                    let st = self.staple_5d(s, x, beta);
                    self.u5[off5 + x] = su2_heatbath(st, rng);
                }
            }
            for _ in 0..n_overrelax {
                for s in 0..self.l5 {
                    let off = s * self.d4.n_links;
                    for e in 0..self.d4.n_links {
                        let st = self.staple_4d(s, e, beta);
                        self.u4[off + e] = su2_overrelax(self.u4[off + e], st);
                    }
                }
                for s in 0..self.l5 {
                    let off5 = s * self.d4.n_sites;
                    for x in 0..self.d4.n_sites {
                        let st = self.staple_5d(s, x, beta);
                        self.u5[off5 + x] = su2_overrelax(self.u5[off5 + x], st);
                    }
                }
            }
        }

        fn geometric_action(&self) -> f64 {
            let mut sum = 0.0_f64;
            for s in 0..self.l5 {
                let off = s * self.d4.n_links;
                let sl = &self.u4[off..(off + self.d4.n_links)];
                for (ridx, &rh) in self.d4.rhombuses.iter().enumerate() {
                    let p = q_mul(
                        q_mul(get_link(sl, rh[0].0, rh[0].1), get_link(sl, rh[1].0, rh[1].1)),
                        q_mul(get_link(sl, rh[2].0, rh[2].1), get_link(sl, rh[3].0, rh[3].1)),
                    );
                    let w = if self.twist_z2x2 {
                        self.d4.rhombus_twist_eta[ridx]
                    } else {
                        1.0
                    };
                    sum += w * p[0];
                }
                let s_up = (s + 1) % self.l5;
                let off1 = s_up * self.d4.n_links;
                for (e, &(u, v)) in self.d4.link_ends.iter().enumerate() {
                    let p = q_mul(
                        q_mul(self.u4[off + e], self.u5[s * self.d4.n_sites + v]),
                        q_mul(
                            q_conj(self.u4[off1 + e]),
                            q_conj(self.u5[s * self.d4.n_sites + u]),
                        ),
                    );
                    sum += self.sq5_eta(s, e) * p[0];
                }
            }
            -sum
        }
    }

    pub struct McSelfTests {
        pub z5_twist_gauge_inv_err: f64,
        pub z5_staple_identity_err: f64,
        pub z5_overrelax_delta_s_err: f64,
        pub d4_l4_planar_rhombuses: usize,
        pub d4_l4_nonplanar_rhombuses: usize,
        pub d4_z2_3cell_rhombohedron_count: usize,
        pub d4_z2_3cell_rhombohedron_defects: usize,
        pub d4_z2_cocycle_defects: usize,
        pub d4_5d_twist_gauge_inv_err: f64,
        pub d4_5d_staple_identity_err: f64,
        pub d4_5d_overrelax_delta_s_err: f64,
    }

    pub fn run_mc_self_tests() -> McSelfTests {
        let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ 0xA11C_E551);
        // 1. Z^5 twisted gauge invariance, staple identity, and overrelaxation
        let mut z5 = LatticeZ5::new([4, 4, 4, 4, 4], true, true, &mut rng);
        let (s_before, _) = z5.geometric_action_and_plaq();
        let g_z5: Vec<Quat> = (0..z5.vol).map(|_| random_su2(&mut rng)).collect();
        let mut z5_g = LatticeZ5 {
            dims: z5.dims,
            vol: z5.vol,
            twist_z2x2: z5.twist_z2x2,
            links: z5.links.clone(),
        };
        for s in 0..z5.vol {
            let c = z5.coords(s);
            for mu in 0..5 {
                let nb = z5.site_id(z5.shift(c, mu, 1));
                let u = z5.links[s * 5 + mu];
                z5_g.links[s * 5 + mu] = q_normalize(q_mul(q_mul(g_z5[s], u), q_conj(g_z5[nb])));
            }
        }
        let (s_after_g, _) = z5_g.geometric_action_and_plaq();
        let z5_twist_gauge_inv_err = (s_after_g - s_before).abs();

        // Check staple identity and overrelaxation on both orthogonal twist planes (0,1) and (2,3)
        let test_c = [0usize, 0, 0, 0, 0];
        let test_s = z5.site_id(test_c);
        let mut z5_staple_identity_err = 0.0_f64;
        let mut z5_overrelax_delta_s_err = 0.0_f64;
        let mut s_curr = s_before;
        for &mu in &[0usize, 2usize] {
            let st_z5 = z5.staple(test_c, mu, 1.0);
            let u_old = z5.links[test_s * 5 + mu];
            let u_new = random_su2(&mut rng);
            z5.links[test_s * 5 + mu] = u_new;
            let (s_new, _) = z5.geometric_action_and_plaq();
            let ds_exact = s_new - s_curr;
            let ds_staple = -(q_dot(u_new, st_z5) - q_dot(u_old, st_z5));
            z5_staple_identity_err = z5_staple_identity_err.max((ds_exact - ds_staple).abs());
            let u_or = su2_overrelax(u_new, st_z5);
            z5.links[test_s * 5 + mu] = u_or;
            let (s_or, _) = z5.geometric_action_and_plaq();
            z5_overrelax_delta_s_err = z5_overrelax_delta_s_err.max((s_or - s_new).abs());
            s_curr = s_or;
        }

        // 2. D_4 x Z_4 planar rhombuses, zero-defect Z_2 cocycle, gauge invariance, staple, overrelax
        let d4 = D4RhombusTorus::build(4);
        let mut d45 = LatticeD4xZ5::new(&d4, 4, true, true, &mut rng);
        let s45_0 = d45.geometric_action();
        let g45: Vec<Quat> = (0..(4 * d4.n_sites)).map(|_| random_su2(&mut rng)).collect();
        let mut d45_g = LatticeD4xZ5 {
            d4: &d4,
            l5: 4,
            twist_z2x2: true,
            u4: d45.u4.clone(),
            u5: d45.u5.clone(),
        };
        for s in 0..4 {
            let off4 = s * d4.n_links;
            let off_g = s * d4.n_sites;
            for (e, &(u, v)) in d4.link_ends.iter().enumerate() {
                d45_g.u4[off4 + e] = q_normalize(q_mul(
                    q_mul(g45[off_g + u], d45.u4[off4 + e]),
                    q_conj(g45[off_g + v]),
                ));
            }
            let off_g_up = ((s + 1) % 4) * d4.n_sites;
            for x in 0..d4.n_sites {
                d45_g.u5[off_g + x] = q_normalize(q_mul(
                    q_mul(g45[off_g + x], d45.u5[off_g + x]),
                    q_conj(g45[off_g_up + x]),
                ));
            }
        }
        let s45_g = d45_g.geometric_action();
        let d4_5d_twist_gauge_inv_err = (s45_g - s45_0).abs();

        // Test staple on an x0-crossing 4D link, a (x1,x2)-twisted rhombus 4D link, and a 5D link
        let cross_e = d4
            .link_crosses_x0
            .iter()
            .position(|&b| b)
            .expect("x0 crossing link");
        let tw_rh_idx = d4
            .rhombus_twist_eta
            .iter()
            .position(|&eta| eta < 0.0)
            .expect("twisted D_4 rhombus");
        let tw_rh_e = d4.rhombuses[tw_rh_idx][0].0;
        let mut err4 = 0.0_f64;
        let mut or_err4 = 0.0_f64;
        let mut s45_curr = s45_0;
        for &e_test in &[cross_e, tw_rh_e] {
            let st4 = d45.staple_4d(0, e_test, 1.0);
            let u4_old = d45.u4[e_test];
            let u4_new = random_su2(&mut rng);
            d45.u4[e_test] = u4_new;
            let s45_1 = d45.geometric_action();
            err4 = err4.max(((s45_1 - s45_curr) + (q_dot(u4_new, st4) - q_dot(u4_old, st4))).abs());
            let u4_or = su2_overrelax(u4_new, st4);
            d45.u4[e_test] = u4_or;
            let s45_1or = d45.geometric_action();
            or_err4 = or_err4.max((s45_1or - s45_1).abs());
            s45_curr = s45_1or;
        }

        let st5 = d45.staple_5d(0, 0, 1.0);
        let u5_old = d45.u5[0];
        let u5_new = random_su2(&mut rng);
        d45.u5[0] = u5_new;
        let s45_2 = d45.geometric_action();
        let err5 = ((s45_2 - s45_curr) + (q_dot(u5_new, st5) - q_dot(u5_old, st5))).abs();
        let u5_or = su2_overrelax(u5_new, st5);
        d45.u5[0] = u5_or;
        let s45_2or = d45.geometric_action();
        let or_err5 = (s45_2or - s45_2).abs();

        McSelfTests {
            z5_twist_gauge_inv_err,
            z5_staple_identity_err,
            z5_overrelax_delta_s_err,
            d4_l4_planar_rhombuses: d4.rhombuses.len(),
            d4_l4_nonplanar_rhombuses: d4.n_nonplanar_rhombuses,
            d4_z2_3cell_rhombohedron_count: d4.z2_3cell_rhombohedron_count,
            d4_z2_3cell_rhombohedron_defects: d4.z2_3cell_rhombohedron_defects,
            d4_z2_cocycle_defects: d4.z2_cocycle_defects,
            d4_5d_twist_gauge_inv_err,
            d4_5d_staple_identity_err: err4.max(err5),
            d4_5d_overrelax_delta_s_err: or_err4.max(or_err5),
        }
    }

    pub struct HysteresisPoint {
        pub beta: f64,
        pub plaq_hot: f64,
        pub plaq_hot_se: f64,
        pub plaq_cold: f64,
        pub plaq_cold_se: f64,
        pub hysteresis: f64,
        pub polyakov_hot: f64,
        pub polyakov_hot_se: f64,
        pub polyakov_cold: f64,
        pub polyakov_cold_se: f64,
    }

    pub struct StaticPotentialReport {
        pub regime: String,
        pub beta: f64,
        pub l_size: usize,
        pub w11: f64,
        pub w11_se: f64,
        pub w21: f64,
        pub w21_se: f64,
        pub w31: f64,
        pub w31_se: f64,
        pub w12: f64,
        pub w12_se: f64,
        pub w22: f64,
        pub w22_se: f64,
        pub w32: f64,
        pub w32_se: f64,
        pub v_r1: f64,
        pub v_r1_se: f64,
        pub v_r2: f64,
        pub v_r2_se: f64,
        pub v_r3: f64,
        pub v_r3_se: f64,
        pub chi_22: f64,
        pub chi_22_se: f64,
    }

    pub struct TwistPoint {
        pub beta: f64,
        pub s_periodic: f64,
        pub s_periodic_se: f64,
        pub s_twisted: f64,
        pub s_twisted_se: f64,
        pub delta_e_twist: f64,
        pub delta_e_se: f64,
        pub delta_f_twist: f64,
        pub delta_f_se: f64,
    }

    pub struct TwistCurveReport {
        pub lattice_label: String,
        pub dims_label: String,
        pub twist_plane: String,
        pub points: Vec<TwistPoint>,
    }

    pub struct Part3Report {
        pub fixed_seed_hex: String,
        pub z5_hysteresis_l: usize,
        pub z5_hysteresis_scan: Vec<HysteresisPoint>,
        pub z5_max_hysteresis: f64,
        pub z5_beta_peak_hysteresis: f64,
        pub z5_static_potential: Vec<StaticPotentialReport>,
        pub twist_curves: Vec<TwistCurveReport>,
    }

    fn run_z5_branch(
        dims: [usize; 5],
        beta: f64,
        twist_z2x2: bool,
        hot_start: bool,
        n_therm: usize,
        n_meas: usize,
        n_or: usize,
        seed: u64,
    ) -> (f64, f64, f64, f64, f64, f64) {
        let mut rng = DetRng::from_seed(seed);
        let mut lat = LatticeZ5::new(dims, twist_z2x2, hot_start, &mut rng);
        for _ in 0..n_therm {
            lat.sweep(beta, n_or, &mut rng);
        }
        let mut s_samples = Vec::with_capacity(n_meas);
        let mut p_samples = Vec::with_capacity(n_meas);
        let mut poly_samples = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            lat.sweep(beta, n_or, &mut rng);
            let (sg, pl) = lat.geometric_action_and_plaq();
            s_samples.push(sg);
            p_samples.push(pl);
            poly_samples.push(lat.global_polyakov_abs());
        }
        let (sm, sse) = block_mean_se(&s_samples, 10);
        let (pm, pse) = block_mean_se(&p_samples, 10);
        let (lm, lse) = block_mean_se(&poly_samples, 10);
        (sm, sse, pm, pse, lm, lse)
    }

    fn block_means(samples: &[f64], n_blocks: usize) -> Vec<f64> {
        let bsize = samples.len() / n_blocks;
        (0..n_blocks)
            .map(|b| {
                let sl = &samples[(b * bsize)..((b + 1) * bsize)];
                sl.iter().sum::<f64>() / (sl.len() as f64)
            })
            .collect()
    }

    fn jackknife_se(j_vals: &[f64]) -> f64 {
        let nb = j_vals.len() as f64;
        let mean = j_vals.iter().sum::<f64>() / nb;
        let var = ((nb - 1.0) / nb)
            * j_vals.iter().map(|&v| (v - mean) * (v - mean)).sum::<f64>();
        var.sqrt()
    }

    fn run_z5_static_potential(
        regime: &str,
        l_size: usize,
        beta: f64,
        hot_start: bool,
        n_therm: usize,
        n_meas: usize,
        seed: u64,
    ) -> StaticPotentialReport {
        let mut rng = DetRng::from_seed(seed);
        let mut lat = LatticeZ5::new([l_size; 5], false, hot_start, &mut rng);
        for _ in 0..n_therm {
            lat.sweep(beta, 2, &mut rng);
        }
        let mut s11 = Vec::with_capacity(n_meas);
        let mut s21 = Vec::with_capacity(n_meas);
        let mut s31 = Vec::with_capacity(n_meas);
        let mut s12 = Vec::with_capacity(n_meas);
        let mut s22 = Vec::with_capacity(n_meas);
        let mut s32 = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            lat.sweep(beta, 2, &mut rng);
            s11.push(lat.measure_wilson_loop(1, 1));
            s21.push(lat.measure_wilson_loop(2, 1));
            s31.push(lat.measure_wilson_loop(3, 1));
            s12.push(lat.measure_wilson_loop(1, 2));
            s22.push(lat.measure_wilson_loop(2, 2));
            s32.push(lat.measure_wilson_loop(3, 2));
        }
        let n_blocks = 10usize;
        let (w11, w11_se) = block_mean_se(&s11, n_blocks);
        let (w21, w21_se) = block_mean_se(&s21, n_blocks);
        let (w31, w31_se) = block_mean_se(&s31, n_blocks);
        let (w12, w12_se) = block_mean_se(&s12, n_blocks);
        let (w22, w22_se) = block_mean_se(&s22, n_blocks);
        let (w32, w32_se) = block_mean_se(&s32, n_blocks);
        let v_r1 = -(w12.max(1e-12) / w11.max(1e-12)).ln();
        let v_r2 = -(w22.max(1e-12) / w21.max(1e-12)).ln();
        let v_r3 = -(w32.max(1e-12) / w31.max(1e-12)).ln();
        let chi_22 = -((w22.max(1e-12) * w11.max(1e-12)) / (w21.max(1e-12) * w12.max(1e-12))).ln();

        // 10-block leave-one-out jackknife standard errors for V(R) and Creutz ratio chi(2,2)
        let b11 = block_means(&s11, n_blocks);
        let b21 = block_means(&s21, n_blocks);
        let b31 = block_means(&s31, n_blocks);
        let b12 = block_means(&s12, n_blocks);
        let b22 = block_means(&s22, n_blocks);
        let b32 = block_means(&s32, n_blocks);
        let nb = n_blocks as f64;
        let mut jv1 = Vec::with_capacity(n_blocks);
        let mut jv2 = Vec::with_capacity(n_blocks);
        let mut jv3 = Vec::with_capacity(n_blocks);
        let mut jchi = Vec::with_capacity(n_blocks);
        for b in 0..n_blocks {
            let j11 = (nb * w11 - b11[b]) / (nb - 1.0);
            let j21 = (nb * w21 - b21[b]) / (nb - 1.0);
            let j31 = (nb * w31 - b31[b]) / (nb - 1.0);
            let j12 = (nb * w12 - b12[b]) / (nb - 1.0);
            let j22 = (nb * w22 - b22[b]) / (nb - 1.0);
            let j32 = (nb * w32 - b32[b]) / (nb - 1.0);
            jv1.push(-(j12.max(1e-12) / j11.max(1e-12)).ln());
            jv2.push(-(j22.max(1e-12) / j21.max(1e-12)).ln());
            jv3.push(-(j32.max(1e-12) / j31.max(1e-12)).ln());
            jchi.push(
                -((j22.max(1e-12) * j11.max(1e-12)) / (j21.max(1e-12) * j12.max(1e-12))).ln(),
            );
        }
        let v_r1_se = jackknife_se(&jv1);
        let v_r2_se = jackknife_se(&jv2);
        let v_r3_se = jackknife_se(&jv3);
        let chi_22_se = jackknife_se(&jchi);

        StaticPotentialReport {
            regime: regime.to_string(),
            beta,
            l_size,
            w11,
            w11_se,
            w21,
            w21_se,
            w31,
            w31_se,
            w12,
            w12_se,
            w22,
            w22_se,
            w32,
            w32_se,
            v_r1,
            v_r1_se,
            v_r2,
            v_r2_se,
            v_r3,
            v_r3_se,
            chi_22,
            chi_22_se,
        }
    }

    fn run_d4_twist_branch(
        d4: &D4RhombusTorus,
        l5: usize,
        beta: f64,
        twist_z2x2: bool,
        hot_start: bool,
        n_therm: usize,
        n_meas: usize,
        seed: u64,
    ) -> (f64, f64) {
        let mut rng = DetRng::from_seed(seed);
        let mut lat = LatticeD4xZ5::new(d4, l5, twist_z2x2, hot_start, &mut rng);
        for _ in 0..n_therm {
            lat.sweep(beta, 2, &mut rng);
        }
        let mut samples = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            lat.sweep(beta, 2, &mut rng);
            samples.push(lat.geometric_action());
        }
        block_mean_se(&samples, 10)
    }

    fn integrate_twist_curve(
        lattice_label: &str,
        dims_label: &str,
        twist_plane: &str,
        raw: Vec<(f64, f64, f64, f64, f64)>,
    ) -> TwistCurveReport {
        let mut points = Vec::with_capacity(raw.len());
        let mut betas_acc = Vec::with_capacity(raw.len());
        let mut de_ses_acc = Vec::with_capacity(raw.len());
        let mut prev_beta = 0.0_f64;
        let mut prev_de = 0.0_f64;
        let mut df_acc = 0.0_f64;
        for (k, (beta, s_per, se_per, s_tw, se_tw)) in raw.into_iter().enumerate() {
            let de = s_tw - s_per;
            let de_se = (se_tw * se_tw + se_per * se_per).sqrt();
            df_acc += 0.5 * (prev_de + de) * (beta - prev_beta);
            betas_acc.push(beta);
            de_ses_acc.push(de_se);
            // Exact trapezoid variance propagation: Delta F_k = sum_{j=0}^k w_{k,j} d_j
            let mut df_var = 0.0_f64;
            for j in 0..=k {
                let b_prev = if j == 0 { 0.0 } else { betas_acc[j - 1] };
                let w = if j < k {
                    0.5 * (betas_acc[j + 1] - b_prev)
                } else {
                    0.5 * (betas_acc[k] - b_prev)
                };
                df_var += (w * de_ses_acc[j]).powi(2);
            }
            let df_se = df_var.sqrt();
            prev_beta = beta;
            prev_de = de;
            points.push(TwistPoint {
                beta,
                s_periodic: s_per,
                s_periodic_se: se_per,
                s_twisted: s_tw,
                s_twisted_se: se_tw,
                delta_e_twist: de,
                delta_e_se: de_se,
                delta_f_twist: df_acc,
                delta_f_se: df_se,
            });
        }
        TwistCurveReport {
            lattice_label: lattice_label.to_string(),
            dims_label: dims_label.to_string(),
            twist_plane: twist_plane.to_string(),
            points,
        }
    }

    pub fn run_part3(mode: RunMode) -> Part3Report {
        let is_full = mode == RunMode::Full;
        let d4_l4 = D4RhombusTorus::build(4);

        // 3A. 5D Z^5 Hot/Cold Hysteresis Scan (extra thermalization & OR in deep Coulomb beta >= 1.80)
        let l_hyst = if is_full { 6 } else { 4 };
        let n_meas_hyst = if is_full { 100 } else { 50 };
        let hyst_betas = [1.20_f64, 1.50, 1.60, 1.64, 1.68, 1.80, 2.10];

        let z5_hysteresis_scan: Vec<HysteresisPoint> = thread::scope(|scope| {
            let mut handles = Vec::with_capacity(hyst_betas.len() * 2);
            for (idx, &beta) in hyst_betas.iter().enumerate() {
                let n_therm = if beta >= 1.80 {
                    if is_full { 200 } else { 100 }
                } else if is_full {
                    70
                } else {
                    40
                };
                let n_or = if beta >= 1.80 {
                    if is_full { 4 } else { 3 }
                } else {
                    2
                };
                let s_hot = FIXED_MC_BASE_SEED ^ 0x1001 ^ ((idx as u64) * 0x9E37);
                let s_cold = FIXED_MC_BASE_SEED ^ 0x2002 ^ ((idx as u64) * 0x9E37);
                handles.push(scope.spawn(move || {
                    run_z5_branch([l_hyst; 5], beta, false, true, n_therm, n_meas_hyst, n_or, s_hot)
                }));
                handles.push(scope.spawn(move || {
                    run_z5_branch([l_hyst; 5], beta, false, false, n_therm, n_meas_hyst, n_or, s_cold)
                }));
            }
            let res: Vec<_> = handles
                .into_iter()
                .map(|h| h.join().expect("hyst thread"))
                .collect();
            let mut pts = Vec::with_capacity(hyst_betas.len());
            for (idx, &beta) in hyst_betas.iter().enumerate() {
                let (_, _, p_hot, se_hot, poly_hot, poly_hot_se) = res[2 * idx];
                let (_, _, p_cold, se_cold, poly_cold, poly_cold_se) = res[2 * idx + 1];
                pts.push(HysteresisPoint {
                    beta,
                    plaq_hot: p_hot,
                    plaq_hot_se: se_hot,
                    plaq_cold: p_cold,
                    plaq_cold_se: se_cold,
                    hysteresis: p_cold - p_hot,
                    polyakov_hot: poly_hot,
                    polyakov_hot_se: poly_hot_se,
                    polyakov_cold: poly_cold,
                    polyakov_cold_se: poly_cold_se,
                });
            }
            pts
        });

        let mut z5_max_hysteresis = f64::NEG_INFINITY;
        let mut z5_beta_peak_hysteresis = 0.0_f64;
        for pt in &z5_hysteresis_scan {
            if pt.hysteresis > z5_max_hysteresis {
                z5_max_hysteresis = pt.hysteresis;
                z5_beta_peak_hysteresis = pt.beta;
            }
        }

        // 3B. 5D Static Potential V_{5D}(R) & Creutz Ratio chi(2,2) at beta = 1.20 vs 2.00
        let l_pot = if is_full { 6 } else { 4 };
        let n_therm_pot = if is_full { 80 } else { 40 };
        let n_meas_pot = if is_full { 160 } else { 60 };
        let z5_static_potential: Vec<StaticPotentialReport> = thread::scope(|scope| {
            let h_conf = scope.spawn(move || {
                run_z5_static_potential(
                    "confining",
                    l_pot,
                    1.20,
                    true,
                    n_therm_pot,
                    n_meas_pot,
                    FIXED_MC_BASE_SEED ^ 0x3001,
                )
            });
            let h_coul = scope.spawn(move || {
                run_z5_static_potential(
                    "coulomb",
                    l_pot,
                    2.00,
                    false,
                    n_therm_pot,
                    n_meas_pot,
                    FIXED_MC_BASE_SEED ^ 0x3002,
                )
            });
            vec![
                h_conf.join().expect("pot conf"),
                h_coul.join().expect("pot coul"),
            ]
        });

        // 3C. Orthogonal Z_2 x Z_2 't Hooft Twisted-Boundary BPS Free-Energy Stiffness
        // Finer beta grid bracketing beta_c (Z^5: 7 points, D_4 x Z_4: 6 points)
        let z5_tw_betas = [1.0_f64, 1.4, 1.55, 1.64, 1.72, 1.90, 2.20];
        let d4_tw_betas = [0.4_f64, 0.7, 0.85, 1.0, 1.15, 1.3];
        let n_therm_tw4 = if is_full { 100 } else { 60 };
        let n_meas_tw4 = if is_full { 700 } else { 250 };
        let n_therm_tw6 = 100usize;
        let n_meas_tw6 = 400usize;
        let n_therm_d4 = if is_full { 80 } else { 50 };
        let n_meas_d4 = if is_full { 350 } else { 120 };

        let twist_curves = thread::scope(|scope| {
            let mut h_z4 = Vec::new();
            for (idx, &beta) in z5_tw_betas.iter().enumerate() {
                let hot = beta < 1.64;
                let sp = FIXED_MC_BASE_SEED ^ 0x4100 ^ ((idx as u64) * 0x555);
                let st = FIXED_MC_BASE_SEED ^ 0x4200 ^ ((idx as u64) * 0x555);
                h_z4.push(scope.spawn(move || {
                    let (s_p, se_p, _, _, _, _) =
                        run_z5_branch([4, 4, 4, 4, 4], beta, false, hot, n_therm_tw4, n_meas_tw4, 2, sp);
                    (beta, s_p, se_p)
                }));
                h_z4.push(scope.spawn(move || {
                    let (s_t, se_t, _, _, _, _) =
                        run_z5_branch([4, 4, 4, 4, 4], beta, true, hot, n_therm_tw4, n_meas_tw4, 2, st);
                    (beta, s_t, se_t)
                }));
            }

            let mut h_z6 = Vec::new();
            if is_full {
                for (idx, &beta) in z5_tw_betas.iter().enumerate() {
                    let hot = beta < 1.64;
                    let sp = FIXED_MC_BASE_SEED ^ 0x5100 ^ ((idx as u64) * 0x555);
                    let st = FIXED_MC_BASE_SEED ^ 0x5200 ^ ((idx as u64) * 0x555);
                    h_z6.push(scope.spawn(move || {
                        let (s_p, se_p, _, _, _, _) = run_z5_branch(
                            [6, 6, 6, 6, 4],
                            beta,
                            false,
                            hot,
                            n_therm_tw6,
                            n_meas_tw6,
                            2,
                            sp,
                        );
                        (beta, s_p, se_p)
                    }));
                    h_z6.push(scope.spawn(move || {
                        let (s_t, se_t, _, _, _, _) = run_z5_branch(
                            [6, 6, 6, 6, 4],
                            beta,
                            true,
                            hot,
                            n_therm_tw6,
                            n_meas_tw6,
                            2,
                            st,
                        );
                        (beta, s_t, se_t)
                    }));
                }
            }

            let mut h_d4 = Vec::new();
            let d4_ref = &d4_l4;
            for (idx, &beta) in d4_tw_betas.iter().enumerate() {
                let hot = beta < 0.72;
                let sp = FIXED_MC_BASE_SEED ^ 0x6100 ^ ((idx as u64) * 0x555);
                let st = FIXED_MC_BASE_SEED ^ 0x6200 ^ ((idx as u64) * 0x555);
                h_d4.push(scope.spawn(move || {
                    let (s_p, se_p) =
                        run_d4_twist_branch(d4_ref, 4, beta, false, hot, n_therm_d4, n_meas_d4, sp);
                    (beta, s_p, se_p)
                }));
                h_d4.push(scope.spawn(move || {
                    let (s_t, se_t) =
                        run_d4_twist_branch(d4_ref, 4, beta, true, hot, n_therm_d4, n_meas_d4, st);
                    (beta, s_t, se_t)
                }));
            }

            let mut curves = Vec::new();
            let res_z4: Vec<_> = h_z4.into_iter().map(|h| h.join().expect("z4 tw")).collect();
            let mut raw_z4 = Vec::with_capacity(z5_tw_betas.len());
            for idx in 0..z5_tw_betas.len() {
                let (b, sp, sep) = res_z4[2 * idx];
                let (_, st, set) = res_z4[2 * idx + 1];
                raw_z4.push((b, sp, sep, st, set));
            }
            curves.push(integrate_twist_curve(
                "z5_4x4",
                "4^4 x 4",
                "(x0, x1) + (x2, x3)",
                raw_z4,
            ));

            if is_full {
                let res_z6: Vec<_> = h_z6.into_iter().map(|h| h.join().expect("z6 tw")).collect();
                let mut raw_z6 = Vec::with_capacity(z5_tw_betas.len());
                for idx in 0..z5_tw_betas.len() {
                    let (b, sp, sep) = res_z6[2 * idx];
                    let (_, st, set) = res_z6[2 * idx + 1];
                    raw_z6.push((b, sp, sep, st, set));
                }
                curves.push(integrate_twist_curve(
                    "z5_6x4",
                    "6^4 x 4",
                    "(x0, x1) + (x2, x3)",
                    raw_z6,
                ));
            }

            let res_d4: Vec<_> = h_d4.into_iter().map(|h| h.join().expect("d4 tw")).collect();
            let mut raw_d4 = Vec::with_capacity(d4_tw_betas.len());
            for idx in 0..d4_tw_betas.len() {
                let (b, sp, sep) = res_d4[2 * idx];
                let (_, st, set) = res_d4[2 * idx + 1];
                raw_d4.push((b, sp, sep, st, set));
            }
            curves.push(integrate_twist_curve(
                "d4_l4_x_z4",
                "D_4(L=4) x Z_4",
                "(x0, x4) + (x1, x2)",
                raw_d4,
            ));

            curves
        });

        Part3Report {
            fixed_seed_hex: format!("0x{:016x}", FIXED_MC_BASE_SEED),
            z5_hysteresis_l: l_hyst,
            z5_hysteresis_scan,
            z5_max_hysteresis,
            z5_beta_peak_hysteresis,
            z5_static_potential,
            twist_curves,
        }
    }
}

// =================================================================================================
// 5. JSON ARTIFACT SERIALIZATION
// =================================================================================================

fn format_lattice_report(r: &part1_so5_qlm_sign::LatticeSignReport) -> String {
    let sgn_rows: Vec<String> = r
        .avg_sign_points
        .iter()
        .map(|p| {
            format!(
                "{{\"beta\": {}, \"avg_sign\": {}}}",
                fmt_f64(p.beta),
                fmt_f64(p.avg_sign)
            )
        })
        .collect();
    format!(
        concat!(
            "      {{\n",
            "        \"name\": \"{}\",\n",
            "        \"model\": \"{}\",\n",
            "        \"n_vertices\": {},\n",
            "        \"n_links\": {},\n",
            "        \"n_plaquettes\": {},\n",
            "        \"singlet_dim\": {},\n",
            "        \"herm_err\": {},\n",
            "        \"gauss_comm_max_err\": {},\n",
            "        \"singlet_leakage_max_err\": {},\n",
            "        \"e0\": {},\n",
            "        \"e1\": {},\n",
            "        \"e0_abs\": {},\n",
            "        \"delta_e0\": {},\n",
            "        \"total_4cycles\": {},\n",
            "        \"frustrated_4cycles\": {},\n",
            "        \"bfs_frustrated_edges\": {},\n",
            "        \"witness_4cycle_product\": {},\n",
            "        \"avg_sign_points\": [{}]\n",
            "      }}"
        ),
        r.name,
        r.model,
        r.n_vertices,
        r.n_links,
        r.n_plaquettes,
        r.singlet_dim,
        fmt_f64_exact(r.herm_err),
        fmt_f64_exact(r.gauss_comm_max_err),
        fmt_f64_exact(r.singlet_leakage_max_err),
        fmt_f64(r.e0),
        fmt_f64(r.e1),
        fmt_f64(r.e0_abs),
        fmt_f64(r.delta_e0),
        r.total_4cycles,
        r.frustrated_4cycles,
        r.bfs_frustrated_edges,
        fmt_f64(r.witness_4cycle_product),
        sgn_rows.join(", "),
    )
}

fn build_json(
    mode: RunMode,
    threads: usize,
    elapsed_sec: f64,
    p1: &part1_so5_qlm_sign::Part1Report,
    p2: &part2_watson_fss_and_villain::Part2Report,
    mc_tests: &part3_5d_classical_su2_mc::McSelfTests,
    p3: &part3_5d_classical_su2_mc::Part3Report,
) -> String {
    let all_self_passed = p1.so5_clifford_max_err < 1e-14
        && mc_tests.z5_twist_gauge_inv_err < 1e-12
        && mc_tests.z5_staple_identity_err < 1e-12
        && mc_tests.z5_overrelax_delta_s_err < 1e-12
        && mc_tests.d4_l4_planar_rhombuses == 6144
        && mc_tests.d4_l4_nonplanar_rhombuses == 0
        && mc_tests.d4_z2_3cell_rhombohedron_count == 6144
        && mc_tests.d4_z2_3cell_rhombohedron_defects == 0
        && mc_tests.d4_z2_cocycle_defects == 0
        && mc_tests.d4_5d_twist_gauge_inv_err < 1e-12
        && mc_tests.d4_5d_staple_identity_err < 1e-12
        && mc_tests.d4_5d_overrelax_delta_s_err < 1e-12;

    let so5_rows: Vec<String> = p1.so5_lattices.iter().map(format_lattice_report).collect();
    let u1_rows: Vec<String> = p1.u1_controls.iter().map(format_lattice_report).collect();

    let twist_cube_rows: Vec<String> = p1
        .cube_z2_center_twist
        .iter()
        .map(|t| {
            let faces_str: Vec<String> = t.twisted_faces.iter().map(|f| f.to_string()).collect();
            let eigs_str: Vec<String> = t.eigs.iter().map(|&e| fmt_f64(e)).collect();
            format!(
                concat!(
                    "      {{\"label\": \"{}\", \"twisted_faces\": [{}], \"face_eta_product\": {}, ",
                    "\"herm_err\": {}, \"gauss_comm_max_err\": {}, \"singlet_leakage_max_err\": {}, ",
                    "\"e0\": {}, \"e1\": {}, \"gap\": {}, \"tr_h2\": {}, ",
                    "\"delta_f_l5_025\": {}, \"delta_f_l5_050\": {}, ",
                    "\"delta_f_l5_100\": {}, \"delta_f_l5_200\": {}, \"eigs\": [{}]}}"
                ),
                t.label,
                faces_str.join(", "),
                t.face_eta_product,
                fmt_f64_exact(t.herm_err),
                fmt_f64_exact(t.gauss_comm_max_err),
                fmt_f64_exact(t.singlet_leakage_max_err),
                fmt_f64(t.e0),
                fmt_f64(t.e1),
                fmt_f64(t.gap),
                fmt_f64(t.tr_h2),
                fmt_f64(t.delta_f_l5_025),
                fmt_f64(t.delta_f_l5_050),
                fmt_f64(t.delta_f_l5_100),
                fmt_f64(t.delta_f_l5_200),
                eigs_str.join(", "),
            )
        })
        .collect();

    let o5_rows: Vec<String> = p2
        .o5_magnetization_table
        .iter()
        .map(|m| {
            format!(
                "      {{\"beta\": {}, \"m_sq_lower\": {}}}",
                fmt_f64(m.beta),
                fmt_f64(m.m_sq_lower)
            )
        })
        .collect();

    let vil_rows: Vec<String> = p2
        .u1_villain_table
        .iter()
        .map(|v| {
            format!(
                concat!(
                    "      {{\"dim\": {}, \"defect_geometry\": \"{}\", ",
                    "\"parameterization_note\": \"{}\", \"c_d\": {}, \"c_mon\": {}, ",
                    "\"beta_strong_coupling_bound\": {}, \"beta_0\": {}, ",
                    "\"beta_stiff_thresh\": {}, \"beta_eval\": {}, \"w_mon\": {}, \"rho_s\": {}}}"
                ),
                v.dim,
                v.defect_geometry,
                v.parameterization_note,
                fmt_f64(v.c_d),
                fmt_f64(v.c_mon),
                fmt_f64(v.beta_strong_coupling_bound),
                fmt_f64(v.beta_0),
                fmt_f64(v.beta_stiff_thresh),
                fmt_f64(v.beta_eval),
                fmt_f64(v.w_mon),
                fmt_f64(v.rho_s),
            )
        })
        .collect();

    let hyst_rows: Vec<String> = p3
        .z5_hysteresis_scan
        .iter()
        .map(|h| {
            format!(
                concat!(
                    "      {{\"beta\": {}, \"plaq_hot\": {}, \"plaq_hot_se\": {}, ",
                    "\"plaq_cold\": {}, \"plaq_cold_se\": {}, \"hysteresis\": {}, ",
                    "\"polyakov_hot\": {}, \"polyakov_hot_se\": {}, ",
                    "\"polyakov_cold\": {}, \"polyakov_cold_se\": {}}}"
                ),
                fmt_f64(h.beta),
                fmt_f64(h.plaq_hot),
                fmt_f64(h.plaq_hot_se),
                fmt_f64(h.plaq_cold),
                fmt_f64(h.plaq_cold_se),
                fmt_f64(h.hysteresis),
                fmt_f64(h.polyakov_hot),
                fmt_f64(h.polyakov_hot_se),
                fmt_f64(h.polyakov_cold),
                fmt_f64(h.polyakov_cold_se),
            )
        })
        .collect();

    let pot_rows: Vec<String> = p3
        .z5_static_potential
        .iter()
        .map(|s| {
            format!(
                concat!(
                    "      {{\"regime\": \"{}\", \"beta\": {}, \"l_size\": {}, ",
                    "\"w11\": {}, \"w11_se\": {}, \"w21\": {}, \"w21_se\": {}, ",
                    "\"w31\": {}, \"w31_se\": {}, \"w12\": {}, \"w12_se\": {}, ",
                    "\"w22\": {}, \"w22_se\": {}, \"w32\": {}, \"w32_se\": {}, ",
                    "\"v_r1\": {}, \"v_r1_se\": {}, \"v_r2\": {}, \"v_r2_se\": {}, ",
                    "\"v_r3\": {}, \"v_r3_se\": {}, \"chi_22\": {}, \"chi_22_se\": {}}}"
                ),
                s.regime,
                fmt_f64(s.beta),
                s.l_size,
                fmt_f64(s.w11),
                fmt_f64(s.w11_se),
                fmt_f64(s.w21),
                fmt_f64(s.w21_se),
                fmt_f64(s.w31),
                fmt_f64(s.w31_se),
                fmt_f64(s.w12),
                fmt_f64(s.w12_se),
                fmt_f64(s.w22),
                fmt_f64(s.w22_se),
                fmt_f64(s.w32),
                fmt_f64(s.w32_se),
                fmt_f64(s.v_r1),
                fmt_f64(s.v_r1_se),
                fmt_f64(s.v_r2),
                fmt_f64(s.v_r2_se),
                fmt_f64(s.v_r3),
                fmt_f64(s.v_r3_se),
                fmt_f64(s.chi_22),
                fmt_f64(s.chi_22_se),
            )
        })
        .collect();

    let twist_curve_rows: Vec<String> = p3
        .twist_curves
        .iter()
        .map(|c| {
            let pts: Vec<String> = c
                .points
                .iter()
                .map(|p| {
                    format!(
                        concat!(
                            "          {{\"beta\": {}, \"s_periodic\": {}, \"s_periodic_se\": {}, ",
                            "\"s_twisted\": {}, \"s_twisted_se\": {}, \"delta_e_twist\": {}, ",
                            "\"delta_e_se\": {}, \"delta_f_twist\": {}, \"delta_f_se\": {}}}"
                        ),
                        fmt_f64(p.beta),
                        fmt_f64(p.s_periodic),
                        fmt_f64(p.s_periodic_se),
                        fmt_f64(p.s_twisted),
                        fmt_f64(p.s_twisted_se),
                        fmt_f64(p.delta_e_twist),
                        fmt_f64(p.delta_e_se),
                        fmt_f64(p.delta_f_twist),
                        fmt_f64(p.delta_f_se),
                    )
                })
                .collect();
            format!(
                concat!(
                    "      {{\n",
                    "        \"lattice_label\": \"{}\",\n",
                    "        \"dims_label\": \"{}\",\n",
                    "        \"twist_plane\": \"{}\",\n",
                    "        \"points\": [\n",
                    "{}\n",
                    "        ]\n",
                    "      }}"
                ),
                c.lattice_label,
                c.dims_label,
                c.twist_plane,
                pts.join(",\n"),
            )
        })
        .collect();

    format!(
        concat!(
            "{{\n",
            "  \"schema\": \"so5-qlm-sign-5d-coulomb-v1\",\n",
            "  \"mode\": \"{}\",\n",
            "  \"threads\": {},\n",
            "  \"total_elapsed_sec\": {},\n",
            "  \"self_tests\": {{\n",
            "    \"all_passed\": {},\n",
            "    \"so5_clifford_max_err\": {},\n",
            "    \"z5_twist_gauge_inv_err\": {},\n",
            "    \"z5_staple_identity_err\": {},\n",
            "    \"z5_overrelax_delta_s_err\": {},\n",
            "    \"d4_l4_planar_rhombuses\": {},\n",
            "    \"d4_l4_nonplanar_rhombuses\": {},\n",
            "    \"d4_z2_3cell_rhombohedron_count\": {},\n",
            "    \"d4_z2_3cell_rhombohedron_defects\": {},\n",
            "    \"d4_z2_cocycle_defects\": {},\n",
            "    \"d4_5d_twist_gauge_inv_err\": {},\n",
            "    \"d4_5d_staple_identity_err\": {},\n",
            "    \"d4_5d_overrelax_delta_s_err\": {}\n",
            "  }},\n",
            "  \"part1_so5_qlm_sign\": {{\n",
            "    \"so5_lattices\": [\n",
            "{}\n",
            "    ],\n",
            "    \"cube_z2_center_twist\": [\n",
            "{}\n",
            "    ],\n",
            "    \"u1_controls\": [\n",
            "{}\n",
            "    ]\n",
            "  }},\n",
            "  \"part2_watson_fss_and_villain\": {{\n",
            "    \"i5_schwinger\": {},\n",
            "    \"i5_schwinger_coarse_diff\": {},\n",
            "    \"w5_watson\": {},\n",
            "    \"i5_grid_n16\": {},\n",
            "    \"i5_grid_n24\": {},\n",
            "    \"beta_fss_o5\": {},\n",
            "    \"o5_magnetization_table\": [\n",
            "{}\n",
            "    ],\n",
            "    \"u1_villain_table\": [\n",
            "{}\n",
            "    ]\n",
            "  }},\n",
            "  \"part3_5d_classical_su2_mc\": {{\n",
            "    \"fixed_seed_hex\": \"{}\",\n",
            "    \"z5_hysteresis_l\": {},\n",
            "    \"z5_max_hysteresis\": {},\n",
            "    \"z5_beta_peak_hysteresis\": {},\n",
            "    \"z5_hysteresis_scan\": [\n",
            "{}\n",
            "    ],\n",
            "    \"z5_static_potential\": [\n",
            "{}\n",
            "    ],\n",
            "    \"twist_curves\": [\n",
            "{}\n",
            "    ]\n",
            "  }},\n",
            "  \"epistemic_boundaries\": {{\n",
            "    \"so5_qlm_sign_problem_obstructed\": true,\n",
            "    \"o5_fss_algebraic_threshold_proved\": true,\n",
            "    \"u1_villain_peierls_algebra_proved\": true,\n",
            "    \"elitzur_link_vanishing_proved\": true,\n",
            "    \"coulomb_5d_nonabelian_proved\": false,\n",
            "    \"proved_in_tier_a\": \"Exact diagonal-similarity non-stoquastic cycle obstruction instantiated on the 3-square SO(5) QLM strip (-512 < 0), exact 4-edge square continuous SU(2) Gauss commutation and even-link singlet parity selection, algebraic 5D global O(5) FSS threshold bounds (beta_FSS = 5 I_5 = (5/2) W_5 approx 0.5782 > 0.50 mean-field) versus 2D Mermin-Wagner divergence, parametric 4D/5D U(1) Villain Peierls-series stiffness algebra, and finite-lattice Elitzur local gauge-orbit vanishing\",\n",
            "    \"remaining_analytic_gap\": \"Full Gibbs-measure FSS (1976) and Guth / Frohlich-Spencer (1982) theorems are cited literature results while Part 3 provides fixed-seed 5D classical SU(2) Monte Carlo evidence for the bulk transition and orthogonal Z_2 x Z_2 BPS twist stiffness on Z^5 and D_4 x Z_4, leaving an unconditional constructive analytic proof of the 5D non-Abelian Coulomb regime (rho_s > 0) explicitly open\"\n",
            "  }}\n",
            "}}\n"
        ),
        mode.as_str(),
        threads,
        fmt_f64(elapsed_sec),
        all_self_passed,
        fmt_f64_exact(p1.so5_clifford_max_err),
        fmt_f64_exact(mc_tests.z5_twist_gauge_inv_err),
        fmt_f64_exact(mc_tests.z5_staple_identity_err),
        fmt_f64_exact(mc_tests.z5_overrelax_delta_s_err),
        mc_tests.d4_l4_planar_rhombuses,
        mc_tests.d4_l4_nonplanar_rhombuses,
        mc_tests.d4_z2_3cell_rhombohedron_count,
        mc_tests.d4_z2_3cell_rhombohedron_defects,
        mc_tests.d4_z2_cocycle_defects,
        fmt_f64_exact(mc_tests.d4_5d_twist_gauge_inv_err),
        fmt_f64_exact(mc_tests.d4_5d_staple_identity_err),
        fmt_f64_exact(mc_tests.d4_5d_overrelax_delta_s_err),
        so5_rows.join(",\n"),
        twist_cube_rows.join(",\n"),
        u1_rows.join(",\n"),
        fmt_f64(p2.i5_schwinger),
        fmt_f64_exact(p2.i5_schwinger_coarse_diff),
        fmt_f64(p2.w5_watson),
        fmt_f64(p2.i5_grid_n16),
        fmt_f64(p2.i5_grid_n24),
        fmt_f64(p2.beta_fss_o5),
        o5_rows.join(",\n"),
        vil_rows.join(",\n"),
        p3.fixed_seed_hex,
        p3.z5_hysteresis_l,
        fmt_f64(p3.z5_max_hysteresis),
        fmt_f64(p3.z5_beta_peak_hysteresis),
        hyst_rows.join(",\n"),
        pot_rows.join(",\n"),
        twist_curve_rows.join(",\n"),
    )
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();
    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(1);

    let p1 = part1_so5_qlm_sign::run_part1();
    let p2 = part2_watson_fss_and_villain::run_part2();
    let mc_tests = part3_5d_classical_su2_mc::run_mc_self_tests();
    let p3 = part3_5d_classical_su2_mc::run_part3(cfg.mode);
    let elapsed_sec = t0.elapsed().as_secs_f64();

    let json = build_json(cfg.mode, threads, elapsed_sec, &p1, &p2, &mc_tests, &p3);
    let out_path = cfg.out_path.unwrap_or_else(|| {
        PathBuf::from(match cfg.mode {
            RunMode::Smoke => "results-smoke.json",
            RunMode::Full => "results-full.json",
        })
    });
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    let mut file = File::create(&out_path).expect("failed to create output JSON");
    file.write_all(json.as_bytes())
        .expect("failed to write output JSON");
    eprintln!(
        "so5-qlm-sign-5d-coulomb-rust ({}) completed in {:.2} s -> {}",
        cfg.mode.as_str(),
        elapsed_sec,
        out_path.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_so5_qlm_sign_obstruction_and_spectra() {
        let p1 = part1_so5_qlm_sign::run_part1();
        assert!(p1.so5_clifford_max_err < 1e-14);
        let sq1 = &p1.so5_lattices[0];
        let lad2 = &p1.so5_lattices[1];
        let strip3 = &p1.so5_lattices[2];
        let k4 = &p1.so5_lattices[3];
        let cube = &p1.so5_lattices[4];
        let oct = &p1.so5_lattices[5];

        assert_eq!(sq1.singlet_dim, 2);
        assert!((sq1.e0 - (-8.0)).abs() < 1e-12);
        assert!(sq1.delta_e0.abs() < 1e-12);
        assert_eq!(sq1.frustrated_4cycles, 0);

        assert_eq!(lad2.singlet_dim, 0);

        assert_eq!(strip3.singlet_dim, 8);
        assert!((strip3.e0 - (-4.0 * 10.0_f64.sqrt())).abs() < 1e-11);
        assert!((strip3.e0_abs - (-16.0)).abs() < 1e-11);
        assert!((strip3.witness_4cycle_product - (-512.0)).abs() < 1e-9);
        assert!(strip3.frustrated_4cycles > 0);
        assert!(strip3.gauss_comm_max_err < 1e-12);

        assert_eq!(k4.singlet_dim, 8);
        assert!((k4.e0 - (-10.0)).abs() < 1e-11);
        assert!((k4.e0_abs - (-14.0)).abs() < 1e-11);
        assert!(k4.frustrated_4cycles > 0);

        assert_eq!(cube.singlet_dim, 32);
        assert!((cube.e0 - (-2.0 * 61.0_f64.sqrt())).abs() < 1e-11);
        assert!(cube.delta_e0 > 9.8);
        assert!(cube.frustrated_4cycles > 0);

        assert_eq!(oct.singlet_dim, 230);
        assert!(oct.gauss_comm_max_err < 1e-12);
        assert!(oct.singlet_leakage_max_err < 1e-11);
        assert!(oct.delta_e0 > 9.0);
        assert!(oct.avg_sign_points[3].avg_sign < 0.01);

        assert_eq!(p1.cube_z2_center_twist.len(), 3);
        let tw0 = &p1.cube_z2_center_twist[0];
        let tw1 = &p1.cube_z2_center_twist[1];
        let tw2 = &p1.cube_z2_center_twist[2];
        for tw in &p1.cube_z2_center_twist {
            assert!(tw.herm_err < 1e-12);
            assert!(tw.gauss_comm_max_err < 1e-12);
            assert!(tw.singlet_leakage_max_err < 1e-12);
            assert_eq!(tw.eigs.len(), 32);
        }
        assert!(tw0.delta_f_l5_100.abs() < 1e-12);
        assert!((tw1.e0 - (-6.0 * 5.0_f64.sqrt())).abs() < 1e-11);
        assert!(tw1.delta_f_l5_200 > tw1.delta_f_l5_100);
        assert!(tw1.delta_f_l5_100 > tw1.delta_f_l5_050);
        assert!(tw1.delta_f_l5_050 > tw1.delta_f_l5_025);
        assert!(tw1.delta_f_l5_025 > 0.0);
        assert!((tw2.e0 - tw0.e0).abs() < 1e-11);
        assert!(tw2.delta_f_l5_100.abs() < 1e-12);
    }

    #[test]
    fn test_u1_qlm_stoquastic_control() {
        let p1 = part1_so5_qlm_sign::run_part1();
        assert_eq!(p1.u1_controls.len(), 2);
        for ctrl in &p1.u1_controls {
            assert!(ctrl.singlet_dim >= 5);
            assert!(ctrl.herm_err < 1e-12);
            assert!(ctrl.gauss_comm_max_err < 1e-12);
            assert!(ctrl.singlet_leakage_max_err < 1e-12);
            assert_eq!(ctrl.frustrated_4cycles, 0);
            assert_eq!(ctrl.bfs_frustrated_edges, 0);
            assert!(ctrl.delta_e0.abs() < 1e-12);
            for pt in &ctrl.avg_sign_points {
                assert!((pt.avg_sign - 1.0).abs() < 1e-12);
            }
        }
    }

    #[test]
    fn test_5d_watson_integral_and_villain_peierls() {
        let p2 = part2_watson_fss_and_villain::run_part2();
        assert!(p2.i5_schwinger > 0.1156 && p2.i5_schwinger < 0.1157);
        assert!(p2.i5_schwinger_coarse_diff < 1e-13);
        assert!((p2.i5_grid_n24 - p2.i5_schwinger).abs() < 1e-4);
        assert!((p2.i5_grid_n24 - p2.i5_schwinger).abs() < (p2.i5_grid_n16 - p2.i5_schwinger).abs());
        assert!(p2.beta_fss_o5 > 0.578 && p2.beta_fss_o5 < 0.579);
        for m in &p2.o5_magnetization_table {
            assert!(m.beta >= 0.60 && m.m_sq_lower > 0.0);
        }
        for v in &p2.u1_villain_table {
            assert!(v.w_mon > 0.0 && v.w_mon < 0.5);
            assert!(v.rho_s > 0.0);
        }
    }

    #[test]
    fn test_z2_twist_gauge_invariance_and_cocycle() {
        let st = part3_5d_classical_su2_mc::run_mc_self_tests();
        assert!(st.z5_twist_gauge_inv_err < 1e-12);
        assert!(st.z5_staple_identity_err < 1e-12);
        assert!(st.z5_overrelax_delta_s_err < 1e-12);
        assert_eq!(st.d4_l4_planar_rhombuses, 6144);
        assert_eq!(st.d4_l4_nonplanar_rhombuses, 0);
        assert_eq!(st.d4_z2_3cell_rhombohedron_count, 6144);
        assert_eq!(st.d4_z2_3cell_rhombohedron_defects, 0);
        assert_eq!(st.d4_z2_cocycle_defects, 0);
        assert!(st.d4_5d_twist_gauge_inv_err < 1e-12);
        assert!(st.d4_5d_staple_identity_err < 1e-12);
        assert!(st.d4_5d_overrelax_delta_s_err < 1e-12);
    }

    #[test]
    fn test_clean_zero_and_json_formatting() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(-1e-18), "0.0");
        assert_eq!(fmt_f64_exact(-0.0), "0.0");
        assert!(!fmt_f64(1.2345).contains("-0.0"));
    }
}
