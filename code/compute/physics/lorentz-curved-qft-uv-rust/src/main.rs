// =================================================================================================
// 4D D_4 DISPERSION ISOTROPY, CONTINUUM so(3,1) TARGET, CURVED {3,4,3,4} INTERACTING QFT & INDUCED
// UV STIFFNESS ENGINE:
//   Part 1: Scalar Yoshida-Cayley Unitary Phase-Integrator Check on the 4D D_4 Dispersion Symbol,
//           Continuum Target 4x4 Minkowski so(3,1) & Rapidity Closure, and 4D D_4 O(k^6) vs Z^4
//           O(k^4) Dispersion Anisotropy Scaling
//   Part 2: Interacting phi^4 Uniform-m_eff Dirichlet-Ball Hartree/Schwinger-Dyson 2-Point &
//           Scalar Zero-Momentum RPA 4-Point Correlators on Exact {3,4,3,4} O^+(4,1; Z[sqrt(2)])
//           Coxeter Balls (B_2=481, B_3=8,857) vs Flat 4D D_4 (L=6, L=8), plus Isolated Single-
//           and Two-C_4 Plaquette GF(3) QLM Gauss-Law & Discrete Cochain Decoupling Checks
//   Part 3: Exact 4D D_4 Brillouin-Zone 1-Loop Induced Yang-Mills Gauge Stiffness 1/g_0^2(M a)
//           for Wilson-Dirac Fermions + Scalar Control with 3-Mass O(m) IR Extrapolation,
//           Pinpointing Exact M a Crossing 5.016 and Quantifying Sub-Permille 5-Sigma Sensitivity
//
// Pure Rust standard library only (zero external crates), 100% deterministic (zero PRNG),
// multi-threaded via std::thread::scope.
// CLI: --mode smoke|full --out <path> [--threads <n>]
// =================================================================================================

use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::{LN_2, PI, SQRT_2};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 0. CONSTANTS, CLI, CLEAN JSON FORMATTING (ZERO NEGATIVE ZERO) & LINEAR ALGEBRA PRIMITIVES
// =================================================================================================

const TARGET_INV_G0_SQ_CANONICAL: f64 = 5.016;
const TARGET_INV_G0_SQ_WILSON_VOL1: f64 = 5.6132511919;
const ALPHA_EM_INV_MZ_SIGMA: f64 = 0.009;
const SENSITIVITY_SLOPE_ALPHA_EM: f64 = (32.0 / 3.0) * PI;
const FIVE_SIGMA_INV_G0_HALF_WIDTH: f64 =
    (5.0 * ALPHA_EM_INV_MZ_SIGMA) / SENSITIVITY_SLOPE_ALPHA_EM;

// Exact 4D scalar bubble Celmaster / Hasenfratz-Hasenfratz constants
const EULER_GAMMA: f64 = 0.5772156649015329;
const F0_Z4_REF: f64 = 4.369225233874758;
const C0_Z4_REF: f64 = F0_Z4_REF - EULER_GAMMA;
const DELTA_F0_D4_VOL1_REF: f64 = 1.918336365962;
const C0_D4_VOL1_REF: f64 = C0_Z4_REF + DELTA_F0_D4_VOL1_REF;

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

struct Config {
    mode: RunMode,
    out_path: Option<PathBuf>,
    threads: usize,
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<PathBuf> = None;
    let mut threads_override: Option<usize> = None;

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
                out_path = Some(PathBuf::from(&args[i]));
            }
            "--threads" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --threads requires a positive integer");
                    process::exit(2);
                }
                i += 1;
                match args[i].parse::<usize>() {
                    Ok(n) if n >= 1 => threads_override = Some(n),
                    _ => {
                        eprintln!("error: invalid --threads '{}'", args[i]);
                        process::exit(2);
                    }
                }
            }
            unknown => {
                eprintln!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full --out <path> [--threads <n>]"
                );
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

    let default_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    let threads = threads_override.unwrap_or(default_threads).max(1);

    Config {
        mode,
        out_path,
        threads,
    }
}

#[inline]
fn clean_f64(x: f64) -> f64 {
    if !x.is_finite() {
        panic!("non-finite float ({x}) encountered during JSON serialization");
    }
    if x == 0.0 || x.abs() < 1e-300 {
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
    let s = if v.abs() >= 1e-4 && v.abs() < 1e9 {
        format!("{:.12}", v)
    } else {
        format!("{:.12e}", v)
    };
    if s.starts_with('-') {
        let mantissa = s[1..].split('e').next().unwrap_or("");
        if mantissa.chars().all(|c| c == '0' || c == '.') {
            return "0.0".to_string();
        }
    }
    s
}

fn fmt_f64_slice(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&x| fmt_f64(x)).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_usize_slice(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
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
    out
}

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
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
}

type Mat4 = [[f64; 4]; 4];

fn mat4_mul(a: &Mat4, b: &Mat4) -> Mat4 {
    let mut out = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += a[i][k] * b[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat4_transpose(a: &Mat4) -> Mat4 {
    let mut out = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat4_mul_vec(a: &Mat4, v: [f64; 4]) -> [f64; 4] {
    let mut out = [0.0; 4];
    for i in 0..4 {
        out[i] = a[i][0] * v[0] + a[i][1] * v[1] + a[i][2] * v[2] + a[i][3] * v[3];
    }
    out
}

fn mat4_max_abs_diff(a: &Mat4, b: &Mat4) -> f64 {
    let mut m = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            m = m.max((a[i][j] - b[i][j]).abs());
        }
    }
    m
}

fn dot4_f64(a: [f64; 4], b: [f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

// Deterministic symmetric Jacobi eigensolver returning (eigenvalues_sorted_asc, eigenvectors_cols)
fn sym_jacobi_eigen(a_in: &[Vec<f64>]) -> (Vec<f64>, Vec<Vec<f64>>) {
    let n = a_in.len();
    let mut a = a_in.to_vec();
    let mut v = vec![vec![0.0; n]; n];
    for i in 0..n {
        v[i][i] = 1.0;
    }

    for _sweep in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q];
                let abs_apq = apq.abs();
                if abs_apq > max_off {
                    max_off = abs_apq;
                }
                if abs_apq <= 1e-15 {
                    continue;
                }
                let app = a[p][p];
                let aqq = a[q][q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                a[p][p] = app - t * apq;
                a[q][q] = aqq + t * apq;
                a[p][q] = 0.0;
                a[q][p] = 0.0;

                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r][p];
                        let arq = a[r][q];
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
                        a[r][p] = nrp;
                        a[p][r] = nrp;
                        a[r][q] = nrq;
                        a[q][r] = nrq;
                    }
                }
                for r in 0..n {
                    let vrp = v[r][p];
                    let vrq = v[r][q];
                    v[r][p] = c * vrp - s * vrq;
                    v[r][q] = s * vrp + c * vrq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i][i]
            .partial_cmp(&a[j][j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let evals: Vec<f64> = order.iter().map(|&i| a[i][i]).collect();
    let mut evecs = vec![vec![0.0; n]; n];
    for (col_new, &col_old) in order.iter().enumerate() {
        for r in 0..n {
            evecs[r][col_new] = v[r][col_old];
        }
    }
    (evals, evecs)
}

// =================================================================================================
// 1. PART 1: 4D D_4 DISPERSION ANISOTROPY, SCALAR YOSHIDA-CAYLEY PHASE INTEGRATOR & CONTINUUM so(3,1)
// =================================================================================================

const D4_ROOTS_I32: [[i32; 4]; 24] = [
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

fn build_d4_roots_f64() -> [[f64; 4]; 24] {
    let mut out = [[0.0; 4]; 24];
    for i in 0..24 {
        for mu in 0..4 {
            out[i][mu] = D4_ROOTS_I32[i][mu] as f64;
        }
    }
    out
}

fn build_wf4_mats() -> Vec<Mat4> {
    let mut perms: Vec<[usize; 4]> = Vec::new();
    let mut used = [false; 4];
    let mut cur = [0usize; 4];
    fn gen_perm(d: usize, used: &mut [bool; 4], cur: &mut [usize; 4], out: &mut Vec<[usize; 4]>) {
        if d == 4 {
            out.push(*cur);
            return;
        }
        for i in 0..4 {
            if !used[i] {
                used[i] = true;
                cur[d] = i;
                gen_perm(d + 1, used, cur, out);
                used[i] = false;
            }
        }
    }
    gen_perm(0, &mut used, &mut cur, &mut perms);

    let mut even_signs: Vec<[f64; 4]> = Vec::new();
    for m in 0..16 {
        let s = [
            if (m & 1) == 0 { 1.0 } else { -1.0 },
            if (m & 2) == 0 { 1.0 } else { -1.0 },
            if (m & 4) == 0 { 1.0 } else { -1.0 },
            if (m & 8) == 0 { 1.0 } else { -1.0 },
        ];
        if s[0] * s[1] * s[2] * s[3] > 0.0 {
            even_signs.push(s);
        }
    }

    let s3_mats: [Mat4; 6] = [
        [
            [1.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0],
            [0.0, 0.0, 1.0, 0.0],
            [0.0, 0.0, 0.0, 1.0],
        ],
        [
            [0.5, 0.5, 0.5, 0.5],
            [0.5, 0.5, -0.5, -0.5],
            [0.5, -0.5, 0.5, -0.5],
            [0.5, -0.5, -0.5, 0.5],
        ],
        [
            [0.5, 0.5, 0.5, -0.5],
            [0.5, 0.5, -0.5, 0.5],
            [0.5, -0.5, 0.5, 0.5],
            [-0.5, 0.5, 0.5, 0.5],
        ],
        [
            [1.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0],
            [0.0, 0.0, 1.0, 0.0],
            [0.0, 0.0, 0.0, -1.0],
        ],
        [
            [0.5, 0.5, 0.5, -0.5],
            [0.5, 0.5, -0.5, 0.5],
            [0.5, -0.5, 0.5, 0.5],
            [0.5, -0.5, -0.5, -0.5],
        ],
        [
            [0.5, 0.5, 0.5, 0.5],
            [0.5, 0.5, -0.5, -0.5],
            [0.5, -0.5, 0.5, -0.5],
            [-0.5, 0.5, 0.5, -0.5],
        ],
    ];

    let mut out = Vec::with_capacity(1152);
    let mut seen: HashSet<[i32; 16]> = HashSet::with_capacity(1152);
    for p in &perms {
        for s in &even_signs {
            let mut sp = [[0.0; 4]; 4];
            for r in 0..4 {
                sp[r][p[r]] = s[r];
            }
            for c in &s3_mats {
                let g = mat4_mul(&sp, c);
                let mut key = [0i32; 16];
                for i in 0..4 {
                    for j in 0..4 {
                        key[i * 4 + j] = (g[i][j] * 2.0).round() as i32;
                    }
                }
                if seen.insert(key) {
                    out.push(g);
                }
            }
        }
    }
    assert_eq!(out.len(), 1152);
    out
}

fn minkowski_eta() -> Mat4 {
    [
        [-1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ]
}

fn so31_rot_gen(axis: usize) -> Mat4 {
    let mut m = [[0.0; 4]; 4];
    match axis {
        0 => {
            m[2][3] = -1.0;
            m[3][2] = 1.0;
        }
        1 => {
            m[3][1] = -1.0;
            m[1][3] = 1.0;
        }
        2 => {
            m[1][2] = -1.0;
            m[2][1] = 1.0;
        }
        _ => panic!("invalid axis"),
    }
    m
}

fn so31_boost_gen(axis: usize) -> Mat4 {
    let mut m = [[0.0; 4]; 4];
    let idx = axis + 1;
    m[0][idx] = 1.0;
    m[idx][0] = 1.0;
    m
}

fn mat4_comm(a: &Mat4, b: &Mat4) -> Mat4 {
    let ab = mat4_mul(a, b);
    let ba = mat4_mul(b, a);
    let mut out = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = ab[i][j] - ba[i][j];
        }
    }
    out
}

fn mat4_neg(a: &Mat4) -> Mat4 {
    let mut out = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = -a[i][j];
        }
    }
    out
}

fn boost_rapidity(u: [f64; 3], eta: f64) -> Mat4 {
    let ch = eta.cosh();
    let sh = eta.sinh();
    let cm1 = ch - 1.0;
    [
        [ch, -sh * u[0], -sh * u[1], -sh * u[2]],
        [
            -sh * u[0],
            1.0 + cm1 * u[0] * u[0],
            cm1 * u[0] * u[1],
            cm1 * u[0] * u[2],
        ],
        [
            -sh * u[1],
            cm1 * u[1] * u[0],
            1.0 + cm1 * u[1] * u[1],
            cm1 * u[1] * u[2],
        ],
        [
            -sh * u[2],
            cm1 * u[2] * u[0],
            cm1 * u[2] * u[1],
            1.0 + cm1 * u[2] * u[2],
        ],
    ]
}

fn d4_laplacian(roots: &[[f64; 4]; 24], k: [f64; 4]) -> f64 {
    let mut s = 0.0;
    for r in roots {
        let dot = dot4_f64(*r, k);
        // 1 - cos(dot) = 2 sin^2(dot / 2) avoids catastrophic cancellation at small |k|
        let sh = (0.5 * dot).sin();
        s += 2.0 * sh * sh;
    }
    s / 6.0
}

fn z4_laplacian(k: [f64; 4]) -> f64 {
    let mut s = 0.0;
    for mu in 0..4 {
        let sh = (0.5 * k[mu]).sin();
        s += 4.0 * sh * sh;
    }
    s
}

// 4th-order symmetric Yoshida-Cayley discrete-time unitary propagator for frequency omega
fn yoshida4_cayley_step(dt: f64, omega: f64) -> C64 {
    let cbrt2 = 2.0_f64.cbrt();
    let w1 = 1.0 / (2.0 - cbrt2);
    let w0 = -cbrt2 / (2.0 - cbrt2);
    let cayley = |h: f64| -> C64 {
        let x = 0.5 * h * omega;
        let denom = 1.0 + x * x;
        C64 {
            re: (1.0 - x * x) / denom,
            im: (-2.0 * x) / denom,
        }
    };
    let u1 = cayley(w1 * dt);
    let u0 = cayley(w0 * dt);
    u1.mul(u0).mul(u1)
}

fn ols_loglog_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let lx = x.ln();
        let ly = y.ln();
        sx += lx;
        sy += ly;
        sxx += lx * lx;
        sxy += lx * ly;
    }
    (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

struct WavevectorPoint {
    k_mag: f64,
    d4_lap_axis: f64,
    d4_lap_face: f64,
    d4_lap_tri: f64,
    d4_lap_body: f64,
    d4_lap_aniso: f64,
    z4_lap_axis: f64,
    z4_lap_body: f64,
    z4_lap_aniso: f64,
    d4_vp_aniso: f64,
    z4_vp_aniso: f64,
    coh_prop_omega_aniso: f64,
    suppression_ratio: f64,
}

struct Part1Result {
    wf4_group_order: usize,
    wf4_max_orth_err: f64,
    d4_tensor2_max_err: f64,
    d4_tensor4_max_err: f64,
    z4_tensor4_aniso_defect: f64,
    single_slice_tcp_frob_sq: f64,
    wf4_24root_tcp_cancel_err: f64,
    so31_metric_skew_max_err: f64,
    so31_commutator_max_err: f64,
    rapidity_metric_max_err: f64,
    rapidity_compose_max_err: f64,
    coherent_steps: usize,
    coherent_dt: f64,
    coherent_propagator_unitarity_err: f64,
    coherent_dispersion_phase_err: f64,
    d4_aniso_loglog_slope: f64,
    z4_aniso_loglog_slope: f64,
    slope_separation: f64,
    d4_vp_aniso_loglog_slope: f64,
    z4_vp_aniso_loglog_slope: f64,
    aniso_suppression_at_k005: f64,
    wavevector_sweep: Vec<WavevectorPoint>,
    elapsed_ms: f64,
}

fn run_part1_lorentz_foliation(cfg: &Config) -> Part1Result {
    let t0 = Instant::now();
    let roots = build_d4_roots_f64();
    let wf4 = build_wf4_mats();

    // 1. W(F_4) orthogonality check
    let eye4: Mat4 = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let mut wf4_max_orth_err = 0.0_f64;
    for g in &wf4 {
        let gt = mat4_transpose(g);
        let prod = mat4_mul(&gt, g);
        wf4_max_orth_err = wf4_max_orth_err.max(mat4_max_abs_diff(&prod, &eye4));
    }

    // 2. Exact D_4 2nd and 4th moment tensor invariants vs Z^4 4th-moment defect
    let mut d4_tensor2_max_err = 0.0_f64;
    let mut d4_tensor4_max_err = 0.0_f64;
    for mu in 0..4 {
        for nu in 0..4 {
            let mut s2 = 0.0;
            for r in &roots {
                s2 += r[mu] * r[nu];
            }
            let target2 = if mu == nu { 12.0 } else { 0.0 };
            d4_tensor2_max_err = d4_tensor2_max_err.max((s2 - target2).abs());

            for rho in 0..4 {
                for sig in 0..4 {
                    let mut s4 = 0.0;
                    for r in &roots {
                        s4 += r[mu] * r[nu] * r[rho] * r[sig];
                    }
                    let d = |a: usize, b: usize| if a == b { 1.0 } else { 0.0 };
                    let target4 =
                        4.0 * (d(mu, nu) * d(rho, sig) + d(mu, rho) * d(nu, sig) + d(mu, sig) * d(nu, rho));
                    d4_tensor4_max_err = d4_tensor4_max_err.max((s4 - target4).abs());
                }
            }
        }
    }

    // Z^4 4th-moment anisotropy defect computed directly over the 8 +-e_mu hypercubic neighbors:
    // |sum e_0^4 - 3 * sum e_0^2 e_1^2| = |2 - 0| = 2.0 (vanishes for an SO(4)-isotropic 4th tensor)
    let z4_neighbors: [[f64; 4]; 8] = [
        [1.0, 0.0, 0.0, 0.0],
        [-1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, -1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, -1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 0.0, -1.0],
    ];
    let mut z4_t4_0000 = 0.0_f64;
    let mut z4_t4_0011 = 0.0_f64;
    for e in &z4_neighbors {
        z4_t4_0000 += e[0] * e[0] * e[0] * e[0];
        z4_t4_0011 += e[0] * e[0] * e[1] * e[1];
    }
    let z4_tensor4_aniso_defect = (z4_t4_0000 - 3.0 * z4_t4_0011).abs();

    // Collins-Perez T_CP(n) = 4 n_mu n_nu - ||n||^2 delta_{mu nu}
    let mut single_slice_tcp_frob_sq = 0.0;
    let e0 = [1.0, 0.0, 0.0, 0.0];
    for mu in 0..4 {
        for nu in 0..4 {
            let val = 4.0 * e0[mu] * e0[nu] - if mu == nu { 1.0 } else { 0.0 };
            single_slice_tcp_frob_sq += val * val;
        }
    }
    let mut wf4_24root_tcp_cancel_err = 0.0_f64;
    for mu in 0..4 {
        for nu in 0..4 {
            let mut mean_val = 0.0;
            for r in &roots {
                let norm_sq = dot4_f64(*r, *r);
                let val = 4.0 * r[mu] * r[nu] - if mu == nu { norm_sq } else { 0.0 };
                mean_val += val / 24.0;
            }
            wf4_24root_tcp_cancel_err = wf4_24root_tcp_cancel_err.max(mean_val.abs());
        }
    }

    // 3. Exact 4x4 Minkowski metric preservation & so(3,1) commutator closure
    let eta = minkowski_eta();
    let zero4 = [[0.0; 4]; 4];
    let j = [so31_rot_gen(0), so31_rot_gen(1), so31_rot_gen(2)];
    let k_gen = [so31_boost_gen(0), so31_boost_gen(1), so31_boost_gen(2)];

    let mut so31_metric_skew_max_err = 0.0_f64;
    for a in 0..3 {
        for g in [&j[a], &k_gen[a]] {
            let gt_eta = mat4_mul(&mat4_transpose(g), &eta);
            let eta_g = mat4_mul(&eta, g);
            let mut sum = [[0.0; 4]; 4];
            for r in 0..4 {
                for c in 0..4 {
                    sum[r][c] = gt_eta[r][c] + eta_g[r][c];
                }
            }
            so31_metric_skew_max_err = so31_metric_skew_max_err.max(mat4_max_abs_diff(&sum, &zero4));
        }
    }

    let mut so31_commutator_max_err = 0.0_f64;
    let comm_checks: [(Mat4, Mat4); 15] = [
        (mat4_comm(&k_gen[0], &k_gen[1]), mat4_neg(&j[2])),
        (mat4_comm(&k_gen[1], &k_gen[2]), mat4_neg(&j[0])),
        (mat4_comm(&k_gen[2], &k_gen[0]), mat4_neg(&j[1])),
        (mat4_comm(&j[0], &j[1]), j[2]),
        (mat4_comm(&j[1], &j[2]), j[0]),
        (mat4_comm(&j[2], &j[0]), j[1]),
        (mat4_comm(&j[0], &k_gen[1]), k_gen[2]),
        (mat4_comm(&j[1], &k_gen[2]), k_gen[0]),
        (mat4_comm(&j[2], &k_gen[0]), k_gen[1]),
        (mat4_comm(&j[1], &k_gen[0]), mat4_neg(&k_gen[2])),
        (mat4_comm(&j[2], &k_gen[1]), mat4_neg(&k_gen[0])),
        (mat4_comm(&j[0], &k_gen[2]), mat4_neg(&k_gen[1])),
        (mat4_comm(&j[0], &k_gen[0]), zero4),
        (mat4_comm(&j[1], &k_gen[1]), zero4),
        (mat4_comm(&j[2], &k_gen[2]), zero4),
    ];
    for (lhs, rhs) in &comm_checks {
        so31_commutator_max_err = so31_commutator_max_err.max(mat4_max_abs_diff(lhs, rhs));
    }

    // 4. Continuous rapidity Lorentz boosts metric & group composition closure
    let dirs3: [[f64; 3]; 4] = [
        [1.0, 0.0, 0.0],
        [1.0 / SQRT_2, 1.0 / SQRT_2, 0.0],
        [1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt()],
        [0.6, -0.8, 0.0],
    ];
    let rapidities: [f64; 5] = [-1.25, -0.45, 0.0, 0.35, 1.15];
    let mut rapidity_metric_max_err = 0.0_f64;
    let mut rapidity_compose_max_err = 0.0_f64;
    for &u in &dirs3 {
        for &e1 in &rapidities {
            let l1 = boost_rapidity(u, e1);
            let check_eta = mat4_mul(&mat4_mul(&mat4_transpose(&l1), &eta), &l1);
            rapidity_metric_max_err =
                rapidity_metric_max_err.max(mat4_max_abs_diff(&check_eta, &eta));
            for &e2 in &rapidities {
                let l2 = boost_rapidity(u, e2);
                let l12 = mat4_mul(&l1, &l2);
                let lsum = boost_rapidity(u, e1 + e2);
                rapidity_compose_max_err =
                    rapidity_compose_max_err.max(mat4_max_abs_diff(&l12, &lsum));
            }
        }
    }

    // 5. Wavevector sweep |k| in [0.05, 0.80] + multi-step coherent W(F_4) propagator
    let k_mags: Vec<f64> = match cfg.mode {
        RunMode::Smoke => vec![0.05, 0.075, 0.10, 0.15, 0.20, 0.30, 0.40, 0.55, 0.70, 0.80],
        RunMode::Full => vec![
            0.05, 0.06, 0.075, 0.09, 0.11, 0.14, 0.18, 0.22, 0.28, 0.35, 0.44, 0.52, 0.60, 0.68,
            0.75, 0.80,
        ],
    };
    let coherent_steps = match cfg.mode {
        RunMode::Smoke => 64usize,
        RunMode::Full => 256usize,
    };
    let coherent_dt = 0.01_f64;

    let mut coherent_propagator_unitarity_err = 0.0_f64;
    let mut coherent_dispersion_phase_err = 0.0_f64;
    let mut sweep = Vec::with_capacity(k_mags.len());

    let inv_s2 = 1.0 / SQRT_2;
    let inv_s3 = 1.0 / 3.0_f64.sqrt();

    for &km in &k_mags {
        let k_axis = [km, 0.0, 0.0, 0.0];
        let k_face = [km * inv_s2, km * inv_s2, 0.0, 0.0];
        let k_tri = [km * inv_s3, km * inv_s3, km * inv_s3, 0.0];
        let k_body = [0.5 * km, 0.5 * km, 0.5 * km, 0.5 * km];

        let d4_axis = d4_laplacian(&roots, k_axis);
        let d4_face = d4_laplacian(&roots, k_face);
        let d4_tri = d4_laplacian(&roots, k_tri);
        let d4_body = d4_laplacian(&roots, k_body);

        let d4_vals = [d4_axis, d4_face, d4_tri, d4_body];
        let d4_min = d4_vals.iter().copied().fold(f64::INFINITY, f64::min);
        let d4_max = d4_vals.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        let d4_lap_aniso = d4_max - d4_min;

        let z4_axis = z4_laplacian(k_axis);
        let z4_body = z4_laplacian(k_body);
        let z4_lap_aniso = (z4_body - z4_axis).abs();

        let d4_vp_aniso = (d4_max - d4_min) / ((d4_max.sqrt() + d4_min.sqrt()) * km);
        let z4_vp_aniso = (z4_body - z4_axis).abs() / ((z4_body.sqrt() + z4_axis.sqrt()) * km);

        // Scalar unitary Yoshida-Cayley phase-integrator check on the 4D D_4 dispersion symbol
        // (not a 3+1D lattice propagator): unwrap phase dynamically from the iterated state u_pow
        // step-by-step and compare directly against the exact scalar phase exp(-i w T).
        let w_axis = d4_axis.sqrt();
        let w_face = d4_face.sqrt();
        let u_step_axis = yoshida4_cayley_step(coherent_dt, w_axis);
        let u_step_face = yoshida4_cayley_step(coherent_dt, w_face);
        let mut u_pow_axis = C64::ONE;
        let mut u_pow_face = C64::ONE;
        let mut prev_arg_axis = 0.0_f64;
        let mut prev_arg_face = 0.0_f64;
        let mut phase_accum_axis = 0.0_f64;
        let mut phase_accum_face = 0.0_f64;
        for _ in 0..coherent_steps {
            u_pow_axis = u_pow_axis.mul(u_step_axis);
            u_pow_face = u_pow_face.mul(u_step_face);

            let cur_arg_axis = (-u_pow_axis.im).atan2(u_pow_axis.re);
            let mut dphi_axis = cur_arg_axis - prev_arg_axis;
            if dphi_axis <= -PI {
                dphi_axis += 2.0 * PI;
            } else if dphi_axis > PI {
                dphi_axis -= 2.0 * PI;
            }
            phase_accum_axis += dphi_axis;
            prev_arg_axis = cur_arg_axis;

            let cur_arg_face = (-u_pow_face.im).atan2(u_pow_face.re);
            let mut dphi_face = cur_arg_face - prev_arg_face;
            if dphi_face <= -PI {
                dphi_face += 2.0 * PI;
            } else if dphi_face > PI {
                dphi_face -= 2.0 * PI;
            }
            phase_accum_face += dphi_face;
            prev_arg_face = cur_arg_face;
        }
        coherent_propagator_unitarity_err = coherent_propagator_unitarity_err
            .max((u_pow_axis.norm_sq() - 1.0).abs())
            .max((u_pow_face.norm_sq() - 1.0).abs());

        let t_total = (coherent_steps as f64) * coherent_dt;
        let w_eff_axis = phase_accum_axis / t_total;
        let w_eff_face = phase_accum_face / t_total;
        let rel_axis = u_pow_axis.mul(C64::exp_i(-w_axis * t_total).conj());
        let rel_face = u_pow_face.mul(C64::exp_i(-w_face * t_total).conj());
        let direct_phase_err_axis = (-rel_axis.im).atan2(rel_axis.re).abs() / t_total;
        let direct_phase_err_face = (-rel_face.im).atan2(rel_face.re).abs() / t_total;
        coherent_dispersion_phase_err = coherent_dispersion_phase_err
            .max((w_eff_axis - w_axis).abs())
            .max((w_eff_face - w_face).abs())
            .max(direct_phase_err_axis)
            .max(direct_phase_err_face);

        let coh_prop_omega_aniso = (w_eff_face - w_eff_axis).abs();
        let suppression_ratio = z4_lap_aniso / d4_lap_aniso.max(1e-30);

        sweep.push(WavevectorPoint {
            k_mag: km,
            d4_lap_axis: d4_axis,
            d4_lap_face: d4_face,
            d4_lap_tri: d4_tri,
            d4_lap_body: d4_body,
            d4_lap_aniso,
            z4_lap_axis: z4_axis,
            z4_lap_body: z4_body,
            z4_lap_aniso,
            d4_vp_aniso,
            z4_vp_aniso,
            coh_prop_omega_aniso,
            suppression_ratio,
        });
    }

    // Fit asymptotic IR log-log slopes across |k| <= 0.35 where higher O(k^8) corrections stay < 1%
    let ir_pts: Vec<&WavevectorPoint> = sweep.iter().filter(|p| p.k_mag <= 0.36).collect();
    let xs_ir: Vec<f64> = ir_pts.iter().map(|p| p.k_mag).collect();
    let d4_ys: Vec<f64> = ir_pts.iter().map(|p| p.d4_lap_aniso).collect();
    let z4_ys: Vec<f64> = ir_pts.iter().map(|p| p.z4_lap_aniso).collect();
    let d4_vp_ys: Vec<f64> = ir_pts.iter().map(|p| p.d4_vp_aniso).collect();
    let z4_vp_ys: Vec<f64> = ir_pts.iter().map(|p| p.z4_vp_aniso).collect();

    let d4_aniso_loglog_slope = ols_loglog_slope(&xs_ir, &d4_ys);
    let z4_aniso_loglog_slope = ols_loglog_slope(&xs_ir, &z4_ys);
    let slope_separation = d4_aniso_loglog_slope - z4_aniso_loglog_slope;
    let d4_vp_aniso_loglog_slope = ols_loglog_slope(&xs_ir, &d4_vp_ys);
    let z4_vp_aniso_loglog_slope = ols_loglog_slope(&xs_ir, &z4_vp_ys);
    let aniso_suppression_at_k005 = sweep[0].suppression_ratio;

    Part1Result {
        wf4_group_order: wf4.len(),
        wf4_max_orth_err,
        d4_tensor2_max_err,
        d4_tensor4_max_err,
        z4_tensor4_aniso_defect,
        single_slice_tcp_frob_sq,
        wf4_24root_tcp_cancel_err,
        so31_metric_skew_max_err,
        so31_commutator_max_err,
        rapidity_metric_max_err,
        rapidity_compose_max_err,
        coherent_steps,
        coherent_dt,
        coherent_propagator_unitarity_err,
        coherent_dispersion_phase_err,
        d4_aniso_loglog_slope,
        z4_aniso_loglog_slope,
        slope_separation,
        d4_vp_aniso_loglog_slope,
        z4_vp_aniso_loglog_slope,
        aniso_suppression_at_k005,
        wavevector_sweep: sweep,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// 2. PART 2: EXACT {3,4,3,4} COXETER BALLS, INTERACTING phi^4 SCHWINGER-DYSON & GF(3) QLM C_4
// =================================================================================================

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
    c0: Vec5,
    transports: [Mat5; 24],
    det_twice_gram: i128,
    all24_lorentz_ok: bool,
    all24_inv_ok: bool,
}

impl CoxeterData {
    fn new() -> Self {
        let g = twice_gram();
        let c0 = base_center();
        let z_inv = central_inversion(&c0);
        let normals = facet_normals();
        let mut transports = [[[Z2::ZERO; 5]; 5]; 24];
        for a in 0..24 {
            let fa = reflection_in(&g, &normals[a]);
            transports[a] = mat5_mul(&fa, &z_inv);
        }
        let det_g = mat5_det(&g);
        assert_eq!(det_g.b, 0);

        let id = mat5_id();
        let mut all24_lorentz_ok = true;
        let mut all24_inv_ok = true;
        for a in 0..24 {
            let kt = mat5_transpose(&transports[a]);
            let check = mat5_mul(&kt, &mat5_mul(&g, &transports[a]));
            if check != g || mat5_det(&transports[a]) != Z2::NEG_ONE {
                all24_lorentz_ok = false;
            }
            if mat5_mul(&transports[a], &transports[OPP_SLOT[a]]) != id {
                all24_inv_ok = false;
            }
        }
        Self {
            c0,
            transports,
            det_twice_gram: det_g.a,
            all24_lorentz_ok,
            all24_inv_ok,
        }
    }
}

struct LatticeGraph {
    n_sites: usize,
    neighbors: Vec<[i32; 24]>,
    dist_origin: Vec<usize>,
    shells: Vec<usize>,
    inconsistent_steps: usize,
    bipartite_parity_errors: usize,
}

fn build_curved_3434_ball(cox: &CoxeterData, max_radius: usize) -> LatticeGraph {
    let id = mat5_id();
    let mut frames: Vec<Mat5> = vec![id];
    let mut parity: Vec<i8> = vec![1];
    let mut dist_origin: Vec<usize> = vec![0];
    let mut neighbors: Vec<[i32; 24]> = vec![[-1; 24]];
    let mut center_map: HashMap<Vec5, usize> = HashMap::new();
    center_map.insert(cox.c0, 0);

    let mut inconsistent_steps = 0usize;
    let mut bipartite_parity_errors = 0usize;
    let mut shells = vec![0usize; max_radius + 1];

    let mut q = VecDeque::new();
    q.push_back(0usize);
    while let Some(d) = q.pop_front() {
        let r = dist_origin[d];
        shells[r] += 1;
        if r < max_radius {
            for slot in 0..24 {
                if neighbors[d][slot] >= 0 {
                    continue;
                }
                let next_frame = mat5_mul(&frames[d], &cox.transports[slot]);
                let next_center = mat5_vec(&next_frame, &cox.c0);
                let next_par = -parity[d];
                let next_id = if let Some(&existing) = center_map.get(&next_center) {
                    if frames[existing] != next_frame {
                        inconsistent_steps += 1;
                    }
                    if parity[existing] != next_par {
                        bipartite_parity_errors += 1;
                    }
                    existing
                } else {
                    let nid = frames.len();
                    center_map.insert(next_center, nid);
                    frames.push(next_frame);
                    parity.push(next_par);
                    dist_origin.push(r + 1);
                    neighbors.push([-1; 24]);
                    q.push_back(nid);
                    nid
                };
                neighbors[d][slot] = next_id as i32;
                neighbors[next_id][OPP_SLOT[slot]] = d as i32;
            }
        }
    }

    // Complete internal edges among boundary-shell sites (no new sites added)
    let n_sites = frames.len();
    for d in 0..n_sites {
        if dist_origin[d] == max_radius {
            for slot in 0..24 {
                if neighbors[d][slot] >= 0 {
                    continue;
                }
                let next_frame = mat5_mul(&frames[d], &cox.transports[slot]);
                let next_center = mat5_vec(&next_frame, &cox.c0);
                if let Some(&existing) = center_map.get(&next_center) {
                    if frames[existing] != next_frame {
                        inconsistent_steps += 1;
                    }
                    if parity[existing] != -parity[d] {
                        bipartite_parity_errors += 1;
                    }
                    neighbors[d][slot] = existing as i32;
                    neighbors[existing][OPP_SLOT[slot]] = d as i32;
                }
            }
        }
    }

    LatticeGraph {
        n_sites,
        neighbors,
        dist_origin,
        shells,
        inconsistent_steps,
        bipartite_parity_errors,
    }
}

fn count_c3_c4_through_origin(g: &LatticeGraph) -> (usize, usize) {
    // Count undirected C_3 and C_4 cycles through origin dock 0
    let mut c3_twice = 0usize;
    for a in 0..24 {
        let u = g.neighbors[0][a];
        if u < 0 {
            continue;
        }
        let u = u as usize;
        for b in 0..24 {
            let v = g.neighbors[u][b];
            if v < 0 || v as usize == 0 {
                continue;
            }
            if g.dist_origin[v as usize] == 1 {
                c3_twice += 1;
            }
        }
    }
    let mut c4_twice = 0usize;
    for d in 0..g.n_sites {
        if g.dist_origin[d] == 2 {
            let mut k = 0usize;
            for s in 0..24 {
                let nb = g.neighbors[d][s];
                if nb >= 0 && g.dist_origin[nb as usize] == 1 {
                    k += 1;
                }
            }
            if k >= 2 {
                c4_twice += k * (k - 1);
            }
        }
    }
    (c3_twice / 2, c4_twice / 2)
}

fn build_flat_d4_torus(l: usize) -> LatticeGraph {
    let li = l as i32;
    let mut coord_to_id: HashMap<[i32; 4], usize> = HashMap::new();
    let mut coords: Vec<[i32; 4]> = Vec::new();
    for x0 in 0..li {
        for x1 in 0..li {
            for x2 in 0..li {
                for x3 in 0..li {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        let id = coords.len();
                        let c = [x0, x1, x2, x3];
                        coord_to_id.insert(c, id);
                        coords.push(c);
                    }
                }
            }
        }
    }
    let n_sites = coords.len();
    let mut neighbors = vec![[-1i32; 24]; n_sites];
    for (id, c) in coords.iter().enumerate() {
        for (slot, r) in D4_ROOTS_I32.iter().enumerate() {
            let nc = [
                (c[0] + r[0]).rem_euclid(li),
                (c[1] + r[1]).rem_euclid(li),
                (c[2] + r[2]).rem_euclid(li),
                (c[3] + r[3]).rem_euclid(li),
            ];
            neighbors[id][slot] = coord_to_id[&nc] as i32;
        }
    }
    // BFS hop distance from origin (0,0,0,0) = id 0
    let mut dist_origin = vec![usize::MAX; n_sites];
    dist_origin[0] = 0;
    let mut q = VecDeque::new();
    q.push_back(0usize);
    let mut max_d = 0usize;
    while let Some(u) = q.pop_front() {
        let du = dist_origin[u];
        if du > max_d {
            max_d = du;
        }
        for s in 0..24 {
            let v = neighbors[u][s] as usize;
            if dist_origin[v] == usize::MAX {
                dist_origin[v] = du + 1;
                q.push_back(v);
            }
        }
    }
    let mut shells = vec![0usize; max_d + 1];
    for &d in &dist_origin {
        shells[d] += 1;
    }
    LatticeGraph {
        n_sites,
        neighbors,
        dist_origin,
        shells,
        inconsistent_steps: 0,
        bipartite_parity_errors: 0,
    }
}

// Apply strictly positive-definite (L_G + m_eff_sq * I) to x:
//   ((L_G + m_eff_sq I) x)_u = (4.0 + m_eff_sq) x_u - (1/6) sum_{v ~ u, v in V} x_v
// Dirichlet exterior (neighbors[u][s] < 0 pins x = 0 outside B_R).
fn apply_laplacian_plus_m2(g: &LatticeGraph, m_eff_sq: f64, x: &[f64], out: &mut [f64]) {
    let diag = 4.0 + m_eff_sq;
    let inv6 = 1.0 / 6.0;
    for u in 0..g.n_sites {
        let mut s = 0.0;
        let nbs = &g.neighbors[u];
        for &nb in nbs {
            if nb >= 0 {
                s += x[nb as usize];
            }
        }
        out[u] = diag * x[u] - inv6 * s;
    }
}

// Deterministic Conjugate Gradient solver for (L_G + m_eff_sq I) x = b
fn solve_cg_propagator(g: &LatticeGraph, m_eff_sq: f64, b: &[f64]) -> (Vec<f64>, f64) {
    let n = g.n_sites;
    let mut x = vec![0.0; n];
    let mut r = b.to_vec();
    let mut p = r.clone();
    let mut ap = vec![0.0; n];

    let b_norm = b.iter().map(|v| v * v).sum::<f64>().sqrt().max(1e-30);
    let mut rs_old: f64 = r.iter().map(|v| v * v).sum();
    if rs_old.sqrt() <= 1e-15 * b_norm {
        return (x, 0.0);
    }

    for _iter in 0..300 {
        apply_laplacian_plus_m2(g, m_eff_sq, &p, &mut ap);
        let p_ap: f64 = p.iter().zip(ap.iter()).map(|(a, b)| a * b).sum();
        if p_ap <= 0.0 {
            break;
        }
        let alpha = rs_old / p_ap;
        let mut rs_new = 0.0;
        for i in 0..n {
            x[i] += alpha * p[i];
            r[i] -= alpha * ap[i];
            rs_new += r[i] * r[i];
        }
        if rs_new.sqrt() <= 1e-14 * b_norm {
            break;
        }
        let beta = rs_new / rs_old;
        for i in 0..n {
            p[i] = r[i] + beta * p[i];
        }
        rs_old = rs_new;
    }

    // Explicit true residual check ||(L_G + m^2) x - b||_2 / ||b||_2
    apply_laplacian_plus_m2(g, m_eff_sq, &x, &mut ap);
    let mut res_sq = 0.0;
    for i in 0..n {
        let d = ap[i] - b[i];
        res_sq += d * d;
    }
    (x, res_sq.sqrt() / b_norm)
}

// Uniform-m_eff Dirichlet-ball Hartree / Schwinger-Dyson solver + scalar zero-momentum RPA 4-pt:
// Approximations disclosed explicitly:
//   (1) Uniform-m_eff Dirichlet-ball approximation: m_eff^2 is determined self-consistently from
//       the origin tadpole G_00(m_eff^2) and applied uniformly across B_R (neglecting site-by-site
//       variation of G_uu near the Dirichlet boundary shell dB_R).
//   (2) Scalar zero-momentum RPA bubble approximation: lambda_eff = lambda / (1 + (lambda/2) B_tot)
//       uses the global origin bubble sum B_tot = sum_u G(0, u)^2 rather than inverting the full
//       site-resolved Bethe-Salpeter matrix G_{uv}^2 on the finite ball.
fn solve_phi4_hartree_sd(
    g: &LatticeGraph,
    m0_sq: f64,
    lambda: f64,
    max_shell_report: usize,
) -> (f64, f64, f64, f64, Vec<f64>, f64, f64, f64, Vec<f64>, f64) {
    let mut e0 = vec![0.0; g.n_sites];
    e0[0] = 1.0;

    // Solve monotone self-consistent uniform-m_eff Hartree Schwinger-Dyson equation at origin 0:
    //   f(m_eff^2) = m_eff^2 - m0_sq - (lambda / 2) * G_00(m_eff^2) = 0
    // Strictly increasing in m_eff^2 since G_00(m^2) decreases strictly with m^2.
    let m_eff_sq = if lambda == 0.0 {
        m0_sq
    } else {
        let mut lo = m0_sq;
        let (g_lo, _) = solve_cg_propagator(g, lo, &e0);
        let mut hi = m0_sq + 0.5 * lambda * g_lo[0] + 1e-6;
        for _ in 0..56 {
            let mid = 0.5 * (lo + hi);
            let (g_mid, _) = solve_cg_propagator(g, mid, &e0);
            let f_mid = mid - m0_sq - 0.5 * lambda * g_mid[0];
            if f_mid < 0.0 {
                lo = mid;
            } else {
                hi = mid;
            }
            if (hi - lo) < 1e-14 * (1.0 + mid) {
                break;
            }
        }
        0.5 * (lo + hi)
    };

    let (g_vec, cg_res) = solve_cg_propagator(g, m_eff_sq, &e0);
    let g00 = g_vec[0];
    let sd_res = (m_eff_sq - (m0_sq + 0.5 * lambda * g00)).abs();

    let n_sh = (max_shell_report + 1).min(g.shells.len());
    let mut shell_g2 = vec![0.0; n_sh];
    let mut shell_cnt = vec![0usize; n_sh];
    let mut b_tot = 0.0;
    for u in 0..g.n_sites {
        let gu = g_vec[u];
        b_tot += gu * gu;
        let r = g.dist_origin[u];
        if r < n_sh {
            shell_g2[r] += gu;
            shell_cnt[r] += 1;
        }
    }
    for r in 0..n_sh {
        if shell_cnt[r] > 0 {
            shell_g2[r] /= shell_cnt[r] as f64;
        }
    }

    // Scalar zero-momentum RPA bubble-chain approximation for connected 4-point correlator:
    //   G^(4)_conn(0, 0, 0, x) = -lambda_eff * sum_u G(0, u)^3 G(u, x)
    //   where (L_G + m_eff^2 I) w = G(0, .)^3  and  lambda_eff = lambda / (1 + (lambda/2) B_tot)
    let lambda_eff = lambda / (1.0 + 0.5 * lambda * b_tot);
    let (g4_shell, g4_0000, g4_cg_res) = if lambda == 0.0 {
        (vec![0.0; n_sh], 0.0, 0.0)
    } else {
        let rhs_cube: Vec<f64> = g_vec.iter().map(|&v| v * v * v).collect();
        let (w_vec, g4_res) = solve_cg_propagator(g, m_eff_sq, &rhs_cube);
        let mut sh4 = vec![0.0; n_sh];
        for u in 0..g.n_sites {
            let r = g.dist_origin[u];
            if r < n_sh {
                sh4[r] += -lambda_eff * w_vec[u];
            }
        }
        for r in 0..n_sh {
            if shell_cnt[r] > 0 {
                sh4[r] /= shell_cnt[r] as f64;
            }
        }
        let c0 = -lambda_eff * w_vec[0];
        (sh4, c0, g4_res)
    };

    (
        m_eff_sq,
        sd_res,
        cg_res,
        g00,
        shell_g2,
        b_tot,
        lambda_eff,
        g4_0000,
        g4_shell,
        g4_cg_res,
    )
}

struct Phi4CouplingPoint {
    lambda: f64,
    curved_m_eff_sq: f64,
    curved_sd_residual: f64,
    curved_cg_residual: f64,
    curved_g00: f64,
    curved_shell_g2: Vec<f64>,
    curved_radial_mass_01: f64,
    curved_radial_mass_12: f64,
    curved_bubble_b_tot: f64,
    curved_lambda_eff: f64,
    curved_g4_conn_0000: f64,
    curved_g4_conn_shell: Vec<f64>,
    curved_g4_cg_residual: f64,
    flat_m_eff_sq: f64,
    flat_sd_residual: f64,
    flat_cg_residual: f64,
    flat_g00: f64,
    flat_shell_g2: Vec<f64>,
    flat_radial_mass_01: f64,
    flat_radial_mass_12: f64,
    flat_bubble_b_tot: f64,
    flat_lambda_eff: f64,
    flat_g4_conn_0000: f64,
    flat_g4_conn_shell: Vec<f64>,
    flat_g4_cg_residual: f64,
    radial_mass_excess_curved_minus_flat: f64,
}

struct QlmBetaPoint {
    beta: f64,
    single_c4_ground_energy: f64,
    single_c4_plaq_expect: f64,
    single_c4_plaq_conn_var: f64,
    two_c4_ground_energy: f64,
    two_c4_plaq_expect: f64,
    two_c4_plaq_plaq_conn: f64,
}

struct QlmC4Result {
    link_states: usize,
    gauge_orbit_size: usize,
    matter_gauge_total_states: usize,
    gauss_free_matter_gauge_states: usize,
    zero_charge_single_c4_dim: usize,
    zero_charge_two_c4_dim: usize,
    gauss_commutator_max_err: f64,
    unitarity_max_err: f64,
    ward4_longitudinal_max_err: f64,
    xi_2pt_invariance_max_err: f64,
    xi_4pt_invariance_max_err: f64,
    beta_sweep: Vec<QlmBetaPoint>,
}

// Isolated single-C_4 and adjacent two-C_4 GF(3) QLM Gauss-law closure & discrete C_4 cochain
// longitudinal decoupling audit (matching the 96 minimal C_4 plaquettes per site of {3,4,3,4};
// not a multi-plaquette curved {3,4,3,4} lattice QLM 4-point Ward derivation).
fn run_qlm_c4_plaquette_audit() -> QlmC4Result {
    // 1. Exhaustive isolated C_4 plaquette GF(3)^4 link-state & pure-gauge orbit verification
    let mut hol_counts = [0usize; 3];
    for idx in 0..81usize {
        let a0 = idx % 3;
        let a1 = (idx / 3) % 3;
        let a2 = (idx / 9) % 3;
        let a3 = (idx / 27) % 3;
        let hol = (a0 + a1 + a2 + a3) % 3;
        hol_counts[hol] += 1;
    }
    assert_eq!(hol_counts, [27, 27, 27]);

    // Exhaustive 6,561-state (E, q) Gauss-free sector count on C_4
    let mut gauss_free_count = 0usize;
    let mut zero_q_gauss_free = 0usize;
    for e_idx in 0..81usize {
        let e = [
            e_idx % 3,
            (e_idx / 3) % 3,
            (e_idx / 9) % 3,
            (e_idx / 27) % 3,
        ];
        for q_idx in 0..81usize {
            let q = [
                q_idx % 3,
                (q_idx / 3) % 3,
                (q_idx / 9) % 3,
                (q_idx / 27) % 3,
            ];
            let g0 = (e[0] + 3 - e[3] + 3 - q[0]) % 3;
            let g1 = (e[1] + 3 - e[0] + 3 - q[1]) % 3;
            let g2 = (e[2] + 3 - e[1] + 3 - q[2]) % 3;
            let g3 = (e[3] + 3 - e[2] + 3 - q[3]) % 3;
            if g0 == 0 && g1 == 0 && g2 == 0 && g3 == 0 {
                gauss_free_count += 1;
                if q == [0, 0, 0, 0] {
                    zero_q_gauss_free += 1;
                }
            }
        }
    }
    assert_eq!(gauss_free_count, 81);
    assert_eq!(zero_q_gauss_free, 3);

    // 2. Full 81x81 electric-link Hamiltonian H_QLM on C_4 and exact [H_QLM, G_v] = 0 check
    let mut h81 = vec![vec![0.0; 81]; 81];
    let beta_check = 1.25_f64;
    let mut g_diag = vec![[0usize; 4]; 81];
    for idx in 0..81usize {
        let e0 = idx % 3;
        let e1 = (idx / 3) % 3;
        let e2 = (idx / 9) % 3;
        let e3 = (idx / 27) % 3;
        g_diag[idx] = [
            (e0 + 3 - e3) % 3,
            (e1 + 3 - e0) % 3,
            (e2 + 3 - e1) % 3,
            (e3 + 3 - e2) % 3,
        ];
        let elec = (if e0 != 0 { 1.0 } else { 0.0 })
            + (if e1 != 0 { 1.0 } else { 0.0 })
            + (if e2 != 0 { 1.0 } else { 0.0 })
            + (if e3 != 0 { 1.0 } else { 0.0 });
        h81[idx][idx] = elec;
        let plus = ((e0 + 1) % 3)
            + 3 * ((e1 + 1) % 3)
            + 9 * ((e2 + 1) % 3)
            + 27 * ((e3 + 1) % 3);
        let minus = ((e0 + 2) % 3)
            + 3 * ((e1 + 2) % 3)
            + 9 * ((e2 + 2) % 3)
            + 27 * ((e3 + 2) % 3);
        h81[idx][plus] -= beta_check;
        h81[idx][minus] -= beta_check;
    }

    let mut gauss_commutator_max_err = 0.0_f64;
    for v in 0..4 {
        for i in 0..81 {
            for j in 0..81 {
                let comm = h81[i][j] * ((g_diag[j][v] as f64) - (g_diag[i][v] as f64));
                gauss_commutator_max_err = gauss_commutator_max_err.max(comm.abs());
            }
        }
    }

    // 3. Discrete C_4 cochain longitudinal decoupling (d^2 = 0: c_loop . D alpha = 0) &
    //    gauge-parameter xi-independence on the isolated C_4 factorized transverse vertex model
    let d_mat: Mat4 = [
        [-1.0, 1.0, 0.0, 0.0],
        [0.0, -1.0, 1.0, 0.0],
        [0.0, 0.0, -1.0, 1.0],
        [1.0, 0.0, 0.0, -1.0],
    ];
    let dt_mat = mat4_transpose(&d_mat);
    let c_loop = [1.0, 1.0, 1.0, 1.0];
    let g4_const = -0.75_f64;

    let alphas: [[f64; 4]; 4] = [
        [1.0, 0.0, 0.0, 0.0],
        [0.3, -1.2, 0.7, 0.5],
        [-0.9, 0.4, -0.2, 1.1],
        [2.0, -1.0, 0.5, -1.5],
    ];
    let mut ward4_longitudinal_max_err = 0.0_f64;
    for &alpha in &alphas {
        let da = mat4_mul_vec(&d_mat, alpha);
        for e2 in 0..4 {
            for e3 in 0..4 {
                for e4 in 0..4 {
                    let mut sum = 0.0;
                    for e1 in 0..4 {
                        let gamma4 = g4_const * c_loop[e1] * c_loop[e2] * c_loop[e3] * c_loop[e4];
                        sum += da[e1] * gamma4;
                    }
                    ward4_longitudinal_max_err = ward4_longitudinal_max_err.max(sum.abs());
                }
            }
        }
    }

    // Physical transverse propagator G_phys = 0.25 * c_loop c_loop^T + longitudinal M_long
    let mut g_phys = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            g_phys[i][j] = 0.25 * c_loop[i] * c_loop[j];
        }
    }
    let m_long: Mat4 = [
        [1.2, 0.3, -0.1, 0.2],
        [0.3, 0.9, 0.4, -0.2],
        [-0.1, 0.4, 1.5, 0.1],
        [0.2, -0.2, 0.1, 1.1],
    ];
    let d_m_dt = mat4_mul(&mat4_mul(&d_mat, &m_long), &dt_mat);

    // Conserved currents satisfy D^T J = 0 (proportional to c_loop on C_4)
    let j1 = [0.7, 0.7, 0.7, 0.7];
    let j2 = [-1.1, -1.1, -1.1, -1.1];
    let j3 = [0.45, 0.45, 0.45, 0.45];
    let j4 = [0.85, 0.85, 0.85, 0.85];

    let eval_corrs = |xi: f64| -> (f64, f64) {
        let mut g_xi = [[0.0; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                g_xi[i][j] = g_phys[i][j] + xi * d_m_dt[i][j];
            }
        }
        let v1 = mat4_mul_vec(&g_xi, j1);
        let v2 = mat4_mul_vec(&g_xi, j2);
        let v3 = mat4_mul_vec(&g_xi, j3);
        let v4 = mat4_mul_vec(&g_xi, j4);
        let c2 = dot4_f64(j1, v2);
        let mut c4 = 0.0;
        for a in 0..4 {
            for b in 0..4 {
                for c in 0..4 {
                    for d in 0..4 {
                        c4 += g4_const * c_loop[a] * c_loop[b] * c_loop[c] * c_loop[d] * v1[a] * v2[b] * v3[c] * v4[d];
                    }
                }
            }
        }
        (c2, c4)
    };
    let (base_c2, base_c4) = eval_corrs(0.0);
    let base_c2_scale = base_c2.abs().max(1.0);
    let base_c4_scale = base_c4.abs().max(1.0);
    let mut xi_2pt_invariance_max_err = 0.0_f64;
    let mut xi_4pt_invariance_max_err = 0.0_f64;
    for &xi in &[0.5_f64, 1.0, 5.0, 25.0] {
        let (c2, c4) = eval_corrs(xi);
        xi_2pt_invariance_max_err =
            xi_2pt_invariance_max_err.max((c2 - base_c2).abs() / base_c2_scale);
        xi_4pt_invariance_max_err =
            xi_4pt_invariance_max_err.max((c4 - base_c4).abs() / base_c4_scale);
    }

    // 4. Beta sweep on isolated single-C_4 (3x3 Gauss-free q=0) & adjacent two-C_4 cluster (9x9)
    let betas = [0.25_f64, 0.50, 1.00, 2.00, 4.00];
    let mut unitarity_max_err = 0.0_f64;
    let mut beta_sweep = Vec::with_capacity(betas.len());

    for &beta in &betas {
        // Single C_4 (3x3): basis |n> for n in {0, 1, 2}
        let h1 = vec![
            vec![0.0, -beta, -beta],
            vec![-beta, 4.0, -beta],
            vec![-beta, -beta, 4.0],
        ];
        let (evals1, evecs1) = sym_jacobi_eigen(&h1);
        let gs1: Vec<f64> = (0..3).map(|i| evecs1[i][0]).collect();

        // Plaquette operator P = (U + U^dag)/2 has 0.5 on off-diagonals
        let mut p1_gs = [0.0; 3];
        for i in 0..3 {
            p1_gs[i] = 0.5 * (gs1[(i + 1) % 3] + gs1[(i + 2) % 3]);
        }
        let plaq_exp1: f64 = (0..3).map(|i| gs1[i] * p1_gs[i]).sum();
        let plaq_sq1: f64 = (0..3).map(|i| p1_gs[i] * p1_gs[i]).sum();
        let plaq_var1 = plaq_sq1 - plaq_exp1 * plaq_exp1;

        // Check exact unitary evolution U(dt) = V diag(e^{-i dt E}) V^T on 3x3
        let dt = 0.37_f64;
        let mut u_re = [[0.0; 3]; 3];
        let mut u_im = [[0.0; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let mut re = 0.0;
                let mut im = 0.0;
                for k in 0..3 {
                    let ph = C64::exp_i(-dt * evals1[k]);
                    let coeff = evecs1[i][k] * evecs1[j][k];
                    re += coeff * ph.re;
                    im += coeff * ph.im;
                }
                u_re[i][j] = re;
                u_im[i][j] = im;
            }
        }
        for i in 0..3 {
            for j in 0..3 {
                let mut re = 0.0;
                let mut im = 0.0;
                for k in 0..3 {
                    // (U^dag U)_{ij} = sum_k conj(U_{ki}) U_{kj}
                    re += u_re[k][i] * u_re[k][j] + u_im[k][i] * u_im[k][j];
                    im += u_re[k][i] * u_im[k][j] - u_im[k][i] * u_re[k][j];
                }
                let tgt = if i == j { 1.0 } else { 0.0 };
                unitarity_max_err = unitarity_max_err.max((re - tgt).hypot(im));
            }
        }

        // Two adjacent C_4 plaquettes sharing one link: 9x9 Gauss-free q=0 basis |n1, n2>
        let mut h2 = vec![vec![0.0; 9]; 9];
        for n1 in 0..3usize {
            for n2 in 0..3usize {
                let idx = n1 * 3 + n2;
                let e_shared = (n1 + 3 - n2) % 3;
                let elec = (if n1 != 0 { 3.0 } else { 0.0 })
                    + (if n2 != 0 { 3.0 } else { 0.0 })
                    + (if e_shared != 0 { 1.0 } else { 0.0 });
                h2[idx][idx] = elec;
                h2[idx][((n1 + 1) % 3) * 3 + n2] -= beta;
                h2[idx][((n1 + 2) % 3) * 3 + n2] -= beta;
                h2[idx][n1 * 3 + ((n2 + 1) % 3)] -= beta;
                h2[idx][n1 * 3 + ((n2 + 2) % 3)] -= beta;
            }
        }
        let (evals2, evecs2) = sym_jacobi_eigen(&h2);
        let gs2: Vec<f64> = (0..9).map(|i| evecs2[i][0]).collect();

        let mut p1_on_gs2 = vec![0.0; 9];
        let mut p2_on_gs2 = vec![0.0; 9];
        for n1 in 0..3usize {
            for n2 in 0..3usize {
                let idx = n1 * 3 + n2;
                p1_on_gs2[idx] =
                    0.5 * (gs2[((n1 + 1) % 3) * 3 + n2] + gs2[((n1 + 2) % 3) * 3 + n2]);
                p2_on_gs2[idx] =
                    0.5 * (gs2[n1 * 3 + ((n2 + 1) % 3)] + gs2[n1 * 3 + ((n2 + 2) % 3)]);
            }
        }
        let exp_p1: f64 = (0..9).map(|i| gs2[i] * p1_on_gs2[i]).sum();
        let exp_p2: f64 = (0..9).map(|i| gs2[i] * p2_on_gs2[i]).sum();
        let exp_p1p2: f64 = (0..9).map(|i| p1_on_gs2[i] * p2_on_gs2[i]).sum();
        let conn_p1p2 = exp_p1p2 - exp_p1 * exp_p2;

        beta_sweep.push(QlmBetaPoint {
            beta,
            single_c4_ground_energy: evals1[0],
            single_c4_plaq_expect: plaq_exp1,
            single_c4_plaq_conn_var: plaq_var1,
            two_c4_ground_energy: evals2[0],
            two_c4_plaq_expect: exp_p1,
            two_c4_plaq_plaq_conn: conn_p1p2,
        });
    }

    QlmC4Result {
        link_states: 81,
        gauge_orbit_size: 27,
        matter_gauge_total_states: 6561,
        gauss_free_matter_gauge_states: 81,
        zero_charge_single_c4_dim: 3,
        zero_charge_two_c4_dim: 9,
        gauss_commutator_max_err,
        unitarity_max_err,
        ward4_longitudinal_max_err,
        xi_2pt_invariance_max_err,
        xi_4pt_invariance_max_err,
        beta_sweep,
    }
}

struct Part2Result {
    curved_radius: usize,
    curved_shells: Vec<usize>,
    curved_sites: usize,
    coxeter_det_twice_gram: i128,
    coxeter_all24_lorentz_ok: bool,
    coxeter_all24_inv_ok: bool,
    coxeter_inconsistent_steps: usize,
    coxeter_bipartite_parity_errors: usize,
    curved_c3_through_origin: usize,
    curved_c4_through_origin: usize,
    flat_d4_l: usize,
    flat_d4_sites: usize,
    flat_d4_shells_0_1_2: Vec<usize>,
    m0_sq: f64,
    hyp_screening_shift_ln18_half: f64,
    phi4_coupling_sweep: Vec<Phi4CouplingPoint>,
    qlm_c4_plaquette: QlmC4Result,
    elapsed_ms: f64,
}

fn run_part2_curved_phi4_qlm(cfg: &Config) -> Part2Result {
    let t0 = Instant::now();
    let cox = CoxeterData::new();
    let curved_radius = match cfg.mode {
        RunMode::Smoke => 2usize,
        RunMode::Full => 3usize,
    };
    let flat_l = match cfg.mode {
        RunMode::Smoke => 6usize,
        RunMode::Full => 8usize,
    };

    let curved_g = build_curved_3434_ball(&cox, curved_radius);
    let (c3_orig, c4_orig) = count_c3_c4_through_origin(&curved_g);
    let flat_g = build_flat_d4_torus(flat_l);

    let m0_sq = 0.25_f64;
    let lambdas = [0.0_f64, 0.5, 2.0, 5.0];

    // Parallelize the coupling sweep across threads
    let sweep: Vec<Phi4CouplingPoint> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(lambdas.len());
        for &lam in &lambdas {
            let cg_ref = &curved_g;
            let fg_ref = &flat_g;
            handles.push(s.spawn(move || {
                let (
                    c_m2,
                    c_sd,
                    c_cg,
                    c_g00,
                    c_sh2,
                    c_btot,
                    c_leff,
                    c_g40,
                    c_g4sh,
                    c_g4res,
                ) = solve_phi4_hartree_sd(cg_ref, m0_sq, lam, curved_radius);
                let (
                    f_m2,
                    f_sd,
                    f_cg,
                    f_g00,
                    f_sh2,
                    f_btot,
                    f_leff,
                    f_g40,
                    f_g4sh,
                    f_g4res,
                ) = solve_phi4_hartree_sd(fg_ref, m0_sq, lam, curved_radius);

                let c_m01 = -(c_sh2[1] / c_sh2[0]).ln();
                let c_m12 = -(c_sh2[2] / c_sh2[1]).ln();
                let f_m01 = -(f_sh2[1] / f_sh2[0]).ln();
                let f_m12 = -(f_sh2[2] / f_sh2[1]).ln();

                Phi4CouplingPoint {
                    lambda: lam,
                    curved_m_eff_sq: c_m2,
                    curved_sd_residual: c_sd,
                    curved_cg_residual: c_cg,
                    curved_g00: c_g00,
                    curved_shell_g2: c_sh2,
                    curved_radial_mass_01: c_m01,
                    curved_radial_mass_12: c_m12,
                    curved_bubble_b_tot: c_btot,
                    curved_lambda_eff: c_leff,
                    curved_g4_conn_0000: c_g40,
                    curved_g4_conn_shell: c_g4sh,
                    curved_g4_cg_residual: c_g4res,
                    flat_m_eff_sq: f_m2,
                    flat_sd_residual: f_sd,
                    flat_cg_residual: f_cg,
                    flat_g00: f_g00,
                    flat_shell_g2: f_sh2,
                    flat_radial_mass_01: f_m01,
                    flat_radial_mass_12: f_m12,
                    flat_bubble_b_tot: f_btot,
                    flat_lambda_eff: f_leff,
                    flat_g4_conn_0000: f_g40,
                    flat_g4_conn_shell: f_g4sh,
                    flat_g4_cg_residual: f_g4res,
                    radial_mass_excess_curved_minus_flat: c_m12 - f_m12,
                }
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let qlm_c4_plaquette = run_qlm_c4_plaquette_audit();
    let flat_shells_012 = vec![flat_g.shells[0], flat_g.shells[1], flat_g.shells[2]];

    Part2Result {
        curved_radius,
        curved_shells: curved_g.shells,
        curved_sites: curved_g.n_sites,
        coxeter_det_twice_gram: cox.det_twice_gram,
        coxeter_all24_lorentz_ok: cox.all24_lorentz_ok,
        coxeter_all24_inv_ok: cox.all24_inv_ok,
        coxeter_inconsistent_steps: curved_g.inconsistent_steps,
        coxeter_bipartite_parity_errors: curved_g.bipartite_parity_errors,
        curved_c3_through_origin: c3_orig,
        curved_c4_through_origin: c4_orig,
        flat_d4_l: flat_l,
        flat_d4_sites: flat_g.n_sites,
        flat_d4_shells_0_1_2: flat_shells_012,
        m0_sq,
        hyp_screening_shift_ln18_half: 0.5 * 18.0_f64.ln(),
        phi4_coupling_sweep: sweep,
        qlm_c4_plaquette,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// 3. PART 3: 4D D_4 BRILLOUIN-ZONE 1-LOOP INDUCED GAUGE STIFFNESS CROSSING 1/g_0^2 = 5.016 (F-2)
// =================================================================================================

#[derive(Clone, Copy)]
struct Cliff5 {
    s: f64,
    v: [f64; 4],
}

#[inline]
fn cliff5_dot(a: [f64; 4], b: [f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn cliff5_tr2(a: Cliff5, b: Cliff5) -> f64 {
    4.0 * (a.s * b.s - cliff5_dot(a.v, b.v))
}

#[inline]
fn cliff5_tr4(a: Cliff5, b: Cliff5, c: Cliff5, d: Cliff5) -> f64 {
    let ab = cliff5_dot(a.v, b.v);
    let ac = cliff5_dot(a.v, c.v);
    let ad = cliff5_dot(a.v, d.v);
    let bc = cliff5_dot(b.v, c.v);
    let bd = cliff5_dot(b.v, d.v);
    let cd = cliff5_dot(c.v, d.v);
    let s4 = a.s * b.s * c.s * d.s;
    let s2 = a.s * b.s * cd
        + a.s * c.s * bd
        + a.s * d.s * bc
        + b.s * c.s * ad
        + b.s * d.s * ac
        + c.s * d.s * ab;
    let v4 = ab * cd - ac * bd + ad * bc;
    4.0 * (s4 - s2 + v4)
}

// Exact 4D D_4 Wilson-Dirac fermion 1-loop gauge vacuum polarization (r_W = 1):
// Returns per mass: (I_fermion = 12 pi^2 Pi_Dirac(0), ward_k0_err, ward_wt_err)
fn eval_d4_wilson_fermion_vp(
    n: usize,
    masses_vol1: &[f64],
    threads: usize,
) -> Vec<(f64, f64, f64)> {
    let step = (2.0 * PI) / (n as f64);
    let inv_n4 = 1.0 / ((n as f64).powi(4));
    let n_m = masses_vol1.len();
    let inv_fourth_root_2 = 1.0 / SQRT_2.sqrt();
    let m_coords: Vec<f64> = masses_vol1.iter().map(|&m| m * inv_fourth_root_2).collect();

    let mut cos_1d = vec![0.0; n];
    let mut sin_1d = vec![0.0; n];
    let mut cos_mid = vec![0.0; n];
    let mut sin_mid = vec![0.0; n];
    for i in 0..n {
        let th = ((i as f64) + 0.5) * step;
        cos_1d[i] = th.cos();
        sin_1d[i] = th.sin();
        let th_m = ((i as f64) + 1.0) * step;
        cos_mid[i] = th_m.cos();
        sin_mid[i] = th_m.sin();
    }

    let n_threads = threads.min(n).max(1);
    let partials: Vec<Vec<(f64, f64, f64)>> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for tid in 0..n_threads {
            let start = (tid * n) / n_threads;
            let end = ((tid + 1) * n) / n_threads;
            let cos_ref = &cos_1d;
            let sin_ref = &sin_1d;
            let cos_m_ref = &cos_mid;
            let sin_m_ref = &sin_mid;
            let mc_ref = &m_coords;
            handles.push(s.spawn(move || {
                let mut acc_vp = vec![0.0; n_m];
                let mut acc_w0 = vec![0.0; n_m];
                let mut acc_wt = vec![0.0; n_m];

                for i0 in start..end {
                    let i0_next = (i0 + 1) % n;
                    let c0 = cos_ref[i0];
                    let s0 = sin_ref[i0];
                    let c0n = cos_ref[i0_next];
                    let s0n = sin_ref[i0_next];
                    let c0m = cos_m_ref[i0];
                    let s0m = sin_m_ref[i0];

                    for i1 in 0..n {
                        let c1 = cos_ref[i1];
                        let s1 = sin_ref[i1];
                        let c0p1 = c0 * c1 - s0 * s1;
                        let s0p1 = s0 * c1 + c0 * s1;
                        let c0m1 = c0 * c1 + s0 * s1;
                        let s0m1 = s0 * c1 - c0 * s1;

                        let c0np1 = c0n * c1 - s0n * s1;
                        let s0np1 = s0n * c1 + c0n * s1;
                        let c0nm1 = c0n * c1 + s0n * s1;
                        let s0nm1 = s0n * c1 - c0n * s1;

                        let c0mp1 = c0m * c1 - s0m * s1;
                        let s0mp1 = s0m * c1 + c0m * s1;
                        let c0mm1 = c0m * c1 + s0m * s1;
                        let s0mm1 = s0m * c1 - c0m * s1;

                        for i2 in 0..n {
                            let c2 = cos_ref[i2];
                            let s2 = sin_ref[i2];
                            let c0p2 = c0 * c2 - s0 * s2;
                            let s0p2 = s0 * c2 + c0 * s2;
                            let c0m2 = c0 * c2 + s0 * s2;
                            let s0m2 = s0 * c2 - c0 * s2;
                            let c1p2 = c1 * c2 - s1 * s2;
                            let s1p2 = s1 * c2 + c1 * s2;
                            let c1m2 = c1 * c2 + s1 * s2;
                            let s1m2 = s1 * c2 - c1 * s2;

                            let c0np2 = c0n * c2 - s0n * s2;
                            let s0np2 = s0n * c2 + c0n * s2;
                            let c0nm2 = c0n * c2 + s0n * s2;
                            let s0nm2 = s0n * c2 - c0n * s2;

                            let c0mp2 = c0m * c2 - s0m * s2;
                            let s0mp2 = s0m * c2 + c0m * s2;
                            let c0mm2 = c0m * c2 + s0m * s2;
                            let s0mm2 = s0m * c2 - c0m * s2;

                            for i3 in 0..n {
                                let c3 = cos_ref[i3];
                                let s3 = sin_ref[i3];
                                let c0p3 = c0 * c3 - s0 * s3;
                                let s0p3 = s0 * c3 + c0 * s3;
                                let c0m3 = c0 * c3 + s0 * s3;
                                let s0m3 = s0 * c3 - c0 * s3;
                                let c1p3 = c1 * c3 - s1 * s3;
                                let s1p3 = s1 * c3 + c1 * s3;
                                let c1m3 = c1 * c3 + s1 * s3;
                                let s1m3 = s1 * c3 - c1 * s3;
                                let c2p3 = c2 * c3 - s2 * s3;
                                let s2p3 = s2 * c3 + c2 * s3;
                                let c2m3 = c2 * c3 + s2 * s3;
                                let s2m3 = s2 * c3 - c2 * s3;

                                let sum_cos = c0p1
                                    + c0m1
                                    + c0p2
                                    + c0m2
                                    + c0p3
                                    + c0m3
                                    + c1p2
                                    + c1m2
                                    + c1p3
                                    + c1m3
                                    + c2p3
                                    + c2m3;
                                let half_l = (12.0 - sum_cos) / 6.0;

                                let sv0 = (s0p1 + s0m1 + s0p2 + s0m2 + s0p3 + s0m3) / 6.0;
                                let sv1 = (s0p1 - s0m1 + s1p2 + s1m2 + s1p3 + s1m3) / 6.0;
                                let sv2 = (s0p2 - s0m2 + s1p2 - s1m2 + s2p3 + s2m3) / 6.0;
                                let sv3 = (s0p3 - s0m3 + s1p3 - s1m3 + s2p3 - s2m3) / 6.0;
                                let s_sq = sv0 * sv0 + sv1 * sv1 + sv2 * sv2 + sv3 * sv3;

                                let d0_s0 = (c0p1 + c0m1 + c0p2 + c0m2 + c0p3 + c0m3) / 6.0;
                                let d0_s1 = (c0p1 - c0m1) / 6.0;
                                let d0_s2 = (c0p2 - c0m2) / 6.0;
                                let d0_s3 = (c0p3 - c0m3) / 6.0;
                                let v0 = Cliff5 {
                                    s: sv0,
                                    v: [d0_s0, d0_s1, d0_s2, d0_s3],
                                };
                                let v00 = Cliff5 {
                                    s: d0_s0,
                                    v: [
                                        -sv0,
                                        -(s0p1 - s0m1) / 6.0,
                                        -(s0p2 - s0m2) / 6.0,
                                        -(s0p3 - s0m3) / 6.0,
                                    ],
                                };

                                let m1 = sv1;
                                let d1_s0 = d0_s1;
                                let d1_s1 = (c0p1 + c0m1 + c1p2 + c1m2 + c1p3 + c1m3) / 6.0;
                                let d1_s2 = (c1p2 - c1m2) / 6.0;
                                let d1_s3 = (c1p3 - c1m3) / 6.0;
                                let m11 = d1_s1;
                                let d11_s0 = -(s0p1 + s0m1) / 6.0;
                                let d11_s1 = -sv1;
                                let d11_s2 = -(s1p2 - s1m2) / 6.0;
                                let d11_s3 = -(s1p3 - s1m3) / 6.0;

                                let s_dot_ds1 =
                                    sv0 * d1_s0 + sv1 * d1_s1 + sv2 * d1_s2 + sv3 * d1_s3;
                                let ds1_sq =
                                    d1_s0 * d1_s0 + d1_s1 * d1_s1 + d1_s2 * d1_s2 + d1_s3 * d1_s3;
                                let s_dot_ds11 =
                                    sv0 * d11_s0 + sv1 * d11_s1 + sv2 * d11_s2 + sv3 * d11_s3;

                                let c0np3 = c0n * c3 - s0n * s3;
                                let s0np3 = s0n * c3 + c0n * s3;
                                let c0nm3 = c0n * c3 + s0n * s3;
                                let s0nm3 = s0n * c3 - c0n * s3;
                                let sum_cos_n = c0np1
                                    + c0nm1
                                    + c0np2
                                    + c0nm2
                                    + c0np3
                                    + c0nm3
                                    + c1p2
                                    + c1m2
                                    + c1p3
                                    + c1m3
                                    + c2p3
                                    + c2m3;
                                let half_l_n = (12.0 - sum_cos_n) / 6.0;
                                let svn0 = (s0np1 + s0nm1 + s0np2 + s0nm2 + s0np3 + s0nm3) / 6.0;
                                let svn1 = (s0np1 - s0nm1 + s1p2 + s1m2 + s1p3 + s1m3) / 6.0;
                                let svn2 = (s0np2 - s0nm2 + s1p2 - s1m2 + s2p3 + s2m3) / 6.0;
                                let svn3 = (s0np3 - s0nm3 + s1p3 - s1m3 + s2p3 - s2m3) / 6.0;
                                let sn_sq = svn0 * svn0 + svn1 * svn1 + svn2 * svn2 + svn3 * svn3;

                                let c0mp3 = c0m * c3 - s0m * s3;
                                let s0mp3 = s0m * c3 + c0m * s3;
                                let c0mm3 = c0m * c3 + s0m * s3;
                                let s0mm3 = s0m * c3 - c0m * s3;
                                let v0_mid = Cliff5 {
                                    s: (s0mp1 + s0mm1 + s0mp2 + s0mm2 + s0mp3 + s0mm3) / 6.0,
                                    v: [
                                        (c0mp1 + c0mm1 + c0mp2 + c0mm2 + c0mp3 + c0mm3) / 6.0,
                                        (c0mp1 - c0mm1) / 6.0,
                                        (c0mp2 - c0mm2) / 6.0,
                                        (c0mp3 - c0mm3) / 6.0,
                                    ],
                                };

                                for k in 0..n_m {
                                    let m_val = mc_ref[k] + half_l;
                                    let denom = m_val * m_val + s_sq;
                                    let g = 1.0 / denom;
                                    let g2 = g * g;

                                    let d_den1 = 2.0 * (m_val * m1 + s_dot_ds1);
                                    let d_den11 =
                                        2.0 * (m1 * m1 + m_val * m11 + ds1_sq + s_dot_ds11);
                                    let g1 = -d_den1 * g2;
                                    let g11 = (2.0 * d_den1 * d_den1 * g - d_den11) * g2;

                                    let prop = Cliff5 {
                                        s: m_val * g,
                                        v: [-sv0 * g, -sv1 * g, -sv2 * g, -sv3 * g],
                                    };
                                    let prop1 = Cliff5 {
                                        s: m1 * g + m_val * g1,
                                        v: [
                                            -(d1_s0 * g + sv0 * g1),
                                            -(d1_s1 * g + sv1 * g1),
                                            -(d1_s2 * g + sv2 * g1),
                                            -(d1_s3 * g + sv3 * g1),
                                        ],
                                    };
                                    let prop_d11 = Cliff5 {
                                        s: m11 * g + 2.0 * m1 * g1 + m_val * g11,
                                        v: [
                                            -(d11_s0 * g + 2.0 * d1_s0 * g1 + sv0 * g11),
                                            -(d11_s1 * g + 2.0 * d1_s1 * g1 + sv1 * g11),
                                            -(d11_s2 * g + 2.0 * d1_s2 * g1 + sv2 * g11),
                                            -(d11_s3 * g + 2.0 * d1_s3 * g1 + sv3 * g11),
                                        ],
                                    };

                                    let tr_vp = cliff5_tr4(prop_d11, v0, prop, v0)
                                        - cliff5_tr4(prop1, v0, prop1, v0);
                                    acc_vp[k] += tr_vp;

                                    let tr_w0 = -cliff5_tr2(prop, v00)
                                        + cliff5_tr4(prop, v0, prop, v0);
                                    acc_w0[k] += tr_w0;

                                    let mn_val = mc_ref[k] + half_l_n;
                                    let gn = 1.0 / (mn_val * mn_val + sn_sq);
                                    let prop_n = Cliff5 {
                                        s: mn_val * gn,
                                        v: [-svn0 * gn, -svn1 * gn, -svn2 * gn, -svn3 * gn],
                                    };
                                    let tr_wt = -cliff5_tr2(prop, v00)
                                        + cliff5_tr4(prop, v0_mid, prop_n, v0_mid);
                                    acc_wt[k] += tr_wt;
                                }
                            }
                        }
                    }
                }
                (0..n_m)
                    .map(|k| (acc_vp[k], acc_w0[k], acc_wt[k]))
                    .collect()
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut out = vec![(0.0, 0.0, 0.0); n_m];
    for p in partials {
        for k in 0..n_m {
            out[k].0 += p[k].0;
            out[k].1 += p[k].1;
            out[k].2 += p[k].2;
        }
    }
    for k in 0..n_m {
        let pi_dirac = 0.25 * 0.5 * inv_n4 * out[k].0;
        let i_fermion = 12.0 * PI * PI * pi_dirac;
        let ward_k0 = (0.5 * inv_n4 * out[k].1).abs();
        let ward_wt = (0.5 * inv_n4 * out[k].2).abs();
        out[k] = (i_fermion, ward_k0, ward_wt);
    }
    out
}

fn cross_check_fermion_vp_fd(n: usize, ma_vol1: f64) -> f64 {
    let m_c = ma_vol1 / SQRT_2.sqrt();
    let step = (2.0 * PI) / (n as f64);
    let inv_n4 = 1.0 / ((n as f64).powi(4));
    let dq = 1.0e-3_f64;

    let eval_prop = |p0: f64, p1: f64, p2: f64, p3: f64| -> Cliff5 {
        let a01p = p0 + p1;
        let a01m = p0 - p1;
        let a02p = p0 + p2;
        let a02m = p0 - p2;
        let a03p = p0 + p3;
        let a03m = p0 - p3;
        let a12p = p1 + p2;
        let a12m = p1 - p2;
        let a13p = p1 + p3;
        let a13m = p1 - p3;
        let a23p = p2 + p3;
        let a23m = p2 - p3;
        let sum_cos = a01p.cos()
            + a01m.cos()
            + a02p.cos()
            + a02m.cos()
            + a03p.cos()
            + a03m.cos()
            + a12p.cos()
            + a12m.cos()
            + a13p.cos()
            + a13m.cos()
            + a23p.cos()
            + a23m.cos();
        let m_val = m_c + (12.0 - sum_cos) / 6.0;
        let sv0 = (a01p.sin() + a01m.sin() + a02p.sin() + a02m.sin() + a03p.sin() + a03m.sin()) / 6.0;
        let sv1 = (a01p.sin() - a01m.sin() + a12p.sin() + a12m.sin() + a13p.sin() + a13m.sin()) / 6.0;
        let sv2 = (a02p.sin() - a02m.sin() + a12p.sin() - a12m.sin() + a23p.sin() + a23m.sin()) / 6.0;
        let sv3 = (a03p.sin() - a03m.sin() + a13p.sin() - a13m.sin() + a23p.sin() - a23m.sin()) / 6.0;
        let g = 1.0 / (m_val * m_val + sv0 * sv0 + sv1 * sv1 + sv2 * sv2 + sv3 * sv3);
        Cliff5 {
            s: m_val * g,
            v: [-sv0 * g, -sv1 * g, -sv2 * g, -sv3 * g],
        }
    };

    let mut pi_0 = 0.0;
    let mut pi_q = 0.0;
    for i0 in 0..n {
        let p0 = ((i0 as f64) + 0.5) * step;
        for i1 in 0..n {
            let p1 = ((i1 as f64) + 0.5) * step;
            for i2 in 0..n {
                let p2 = ((i2 as f64) + 0.5) * step;
                for i3 in 0..n {
                    let p3 = ((i3 as f64) + 0.5) * step;
                    let a01p = p0 + p1;
                    let a01m = p0 - p1;
                    let a02p = p0 + p2;
                    let a02m = p0 - p2;
                    let a03p = p0 + p3;
                    let a03m = p0 - p3;
                    let v0 = Cliff5 {
                        s: (a01p.sin() + a01m.sin() + a02p.sin() + a02m.sin() + a03p.sin() + a03m.sin()) / 6.0,
                        v: [
                            (a01p.cos() + a01m.cos() + a02p.cos() + a02m.cos() + a03p.cos() + a03m.cos()) / 6.0,
                            (a01p.cos() - a01m.cos()) / 6.0,
                            (a02p.cos() - a02m.cos()) / 6.0,
                            (a03p.cos() - a03m.cos()) / 6.0,
                        ],
                    };
                    let s0 = eval_prop(p0, p1, p2, p3);
                    let sm = eval_prop(p0, p1 - 0.5 * dq, p2, p3);
                    let sp = eval_prop(p0, p1 + 0.5 * dq, p2, p3);
                    pi_0 += cliff5_tr4(s0, v0, s0, v0);
                    pi_q += cliff5_tr4(sm, v0, sp, v0);
                }
            }
        }
    }
    let pi_fd = 0.5 * inv_n4 * (pi_q - pi_0) / (dq * dq);
    12.0 * PI * PI * pi_fd
}

// 4D D_4 scalar bubble & gauge-background-field control integrals:
// Returns per mass: (I_bubble, I_gauge_bf, ward_scalar_k0)
fn eval_d4_scalar_control(
    n: usize,
    masses_vol1: &[f64],
    threads: usize,
) -> Vec<(f64, f64, f64)> {
    let step = (2.0 * PI) / (n as f64);
    let inv_n4 = 1.0 / ((n as f64).powi(4));
    let n_m = masses_vol1.len();
    let m_coord_sq: Vec<f64> = masses_vol1.iter().map(|&m| (m * m) / SQRT_2).collect();

    let mut cos_1d = vec![0.0; n];
    let mut sin_1d = vec![0.0; n];
    for i in 0..n {
        let th = ((i as f64) + 0.5) * step;
        cos_1d[i] = th.cos();
        sin_1d[i] = th.sin();
    }

    let n_threads = threads.min(n).max(1);
    let partials: Vec<Vec<(f64, f64, f64)>> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for tid in 0..n_threads {
            let start = (tid * n) / n_threads;
            let end = ((tid + 1) * n) / n_threads;
            let cos_ref = &cos_1d;
            let sin_ref = &sin_1d;
            let mcs_ref = &m_coord_sq;
            handles.push(s.spawn(move || {
                let mut acc_bub = vec![0.0; n_m];
                let mut acc_gbf = vec![0.0; n_m];
                let mut acc_wrd = vec![0.0; n_m];

                for i0 in start..end {
                    let c0 = cos_ref[i0];
                    let s0 = sin_ref[i0];
                    for i1 in 0..n {
                        let c1 = cos_ref[i1];
                        let s1 = sin_ref[i1];
                        let c0p1 = c0 * c1 - s0 * s1;
                        let s0p1 = s0 * c1 + c0 * s1;
                        let c0m1 = c0 * c1 + s0 * s1;
                        let s0m1 = s0 * c1 - c0 * s1;
                        for i2 in 0..n {
                            let c2 = cos_ref[i2];
                            let s2 = sin_ref[i2];
                            let c0p2 = c0 * c2 - s0 * s2;
                            let s0p2 = s0 * c2 + c0 * s2;
                            let c0m2 = c0 * c2 + s0 * s2;
                            let s0m2 = s0 * c2 - c0 * s2;
                            let c1p2 = c1 * c2 - s1 * s2;
                            let s1p2 = s1 * c2 + c1 * s2;
                            let c1m2 = c1 * c2 + s1 * s2;
                            let s1m2 = s1 * c2 - c1 * s2;
                            for i3 in 0..n {
                                let c3 = cos_ref[i3];
                                let s3 = sin_ref[i3];
                                let c0p3 = c0 * c3 - s0 * s3;
                                let s0p3 = s0 * c3 + c0 * s3;
                                let c0m3 = c0 * c3 + s0 * s3;
                                let s0m3 = s0 * c3 - c0 * s3;
                                let c1p3 = c1 * c3 - s1 * s3;
                                let s1p3 = s1 * c3 + c1 * s3;
                                let c1m3 = c1 * c3 + s1 * s3;
                                let s1m3 = s1 * c3 - c1 * s3;
                                let c2p3 = c2 * c3 - s2 * s3;
                                let c2m3 = c2 * c3 + s2 * s3;

                                let sum_cos = c0p1
                                    + c0m1
                                    + c0p2
                                    + c0m2
                                    + c0p3
                                    + c0m3
                                    + c1p2
                                    + c1m2
                                    + c1p3
                                    + c1m3
                                    + c2p3
                                    + c2m3;
                                let l_val = (12.0 - sum_cos) / 3.0;

                                let l0 = (s0p1 + s0m1 + s0p2 + s0m2 + s0p3 + s0m3) / 3.0;
                                let l00 = (c0p1 + c0m1 + c0p2 + c0m2 + c0p3 + c0m3) / 3.0;
                                let l1 = (s0p1 - s0m1 + s1p2 + s1m2 + s1p3 + s1m3) / 3.0;
                                let l11 = (c0p1 + c0m1 + c1p2 + c1m2 + c1p3 + c1m3) / 3.0;

                                let l0_sq = l0 * l0;
                                let l1_sq = l1 * l1;

                                for k in 0..n_m {
                                    let g = 1.0 / (l_val + mcs_ref[k]);
                                    let g2 = g * g;
                                    let g3 = g2 * g;
                                    let g4 = g2 * g2;
                                    acc_bub[k] += g2;
                                    acc_gbf[k] += l0_sq * (l11 * g3 - l1_sq * g4);
                                    acc_wrd[k] += l00 * g - l0_sq * g2;
                                }
                            }
                        }
                    }
                }
                (0..n_m)
                    .map(|k| (acc_bub[k], acc_gbf[k], acc_wrd[k]))
                    .collect()
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut out = vec![(0.0, 0.0, 0.0); n_m];
    for p in partials {
        for k in 0..n_m {
            out[k].0 += p[k].0;
            out[k].1 += p[k].1;
            out[k].2 += p[k].2;
        }
    }
    for k in 0..n_m {
        let i_bubble = 16.0 * PI * PI * 0.5 * inv_n4 * out[k].0;
        let i_gauge_bf = 48.0 * PI * PI * 0.25 * 0.5 * inv_n4 * out[k].1;
        let ward_k0 = (0.5 * inv_n4 * out[k].2).abs();
        out[k] = (i_bubble, i_gauge_bf, ward_k0);
    }
    out
}

fn eval_z4_scalar_bubble(n: usize, m2_coord: f64, threads: usize) -> f64 {
    let step = (2.0 * PI) / (n as f64);
    let inv_n4 = 1.0 / ((n as f64).powi(4));
    let cos_z: Vec<f64> = (0..n).map(|i| (((i as f64) + 0.5) * step).cos()).collect();
    let n_threads = threads.min(n).max(1);
    let sum_total: f64 = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for tid in 0..n_threads {
            let start = (tid * n) / n_threads;
            let end = ((tid + 1) * n) / n_threads;
            let cos_ref = &cos_z;
            handles.push(s.spawn(move || {
                let mut acc = 0.0;
                for i0 in start..end {
                    let l0 = 2.0 * (1.0 - cos_ref[i0]);
                    for i1 in 0..n {
                        let l01 = l0 + 2.0 * (1.0 - cos_ref[i1]);
                        for i2 in 0..n {
                            let l012 = l01 + 2.0 * (1.0 - cos_ref[i2]);
                            for i3 in 0..n {
                                let g = 1.0 / (l012 + 2.0 * (1.0 - cos_ref[i3]) + m2_coord);
                                acc += g * g;
                            }
                        }
                    }
                }
                acc
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).sum()
    });
    16.0 * PI * PI * inv_n4 * sum_total
}

struct MassCurvePoint {
    ma_vol1: f64,
    i_fermion_vp_vol1: f64,
    pi_dirac_vol1: f64,
    inv_g0_sq_t96: f64,
    inv_g0_sq_t64: f64,
    i_scalar_bubble_vol1: f64,
    i_scalar_gauge_bf_vol1: f64,
    ward_fermion_wt_err: f64,
    ward_fermion_k0_err: f64,
    ward_scalar_k0_err: f64,
}

struct SpeciesCrossing {
    label: String,
    t_tot: f64,
    ma_crossing_5016: f64,
    inv_g0_sq_at_crossing: f64,
    crossing_residual: f64,
    physical_sub_cutoff: bool,
    d_inv_g0_sq_d_ln_ma_numeric: f64,
    d_inv_g0_sq_d_ln_ma_analytic: f64,
    five_sigma_rel_ma_tol: f64,
    sub_permille_locked: bool,
}

struct Part3Result {
    bz_grid_n: usize,
    bz_grid_fine_n: usize,
    ir_match_mass: f64,
    target_inv_g0_sq_canonical: f64,
    target_inv_g0_sq_wilson_vol1: f64,
    five_sigma_half_width_inv_g0_sq: f64,
    max_fermion_ward_wt_err: f64,
    max_fermion_ward_k0_err: f64,
    max_scalar_ward_k0_err: f64,
    fermion_vp_fd_rel_err: f64,
    c_fermion_d4_vol1: f64,
    c1_fermion_wilson_o1_vol1: f64,
    c2_fermion_wilson_o2_vol1: f64,
    c0_scalar_d4_vol1: f64,
    c0_scalar_celmaster_ref: f64,
    c0_scalar_abs_err: f64,
    mass_curve: Vec<MassCurvePoint>,
    species_crossings_5016: Vec<SpeciesCrossing>,
    tier_c_disclosure: String,
    elapsed_ms: f64,
}

fn run_part3_induced_uv(cfg: &Config) -> Part3Result {
    let t0 = Instant::now();
    // Use one consistent fine Brillouin-zone grid across the mass curve, IR fit, and live
    // crossing bisection so there is zero grid-mismatch discontinuity at m_match.
    let bz_grid_fine_n = match cfg.mode {
        RunMode::Smoke => 12usize,
        RunMode::Full => 48usize,
    };
    let bz_grid_n = bz_grid_fine_n;

    let masses: [f64; 12] = [
        0.15, 0.20, 0.25, 0.30, 0.40, 0.50, 0.75, 1.0, SQRT_2, 2.0, 2.5, PI,
    ];

    let ferm = eval_d4_wilson_fermion_vp(bz_grid_fine_n, &masses, cfg.threads);
    let scal = eval_d4_scalar_control(bz_grid_fine_n, &masses, cfg.threads);

    let mut max_fermion_ward_wt_err = 0.0_f64;
    let mut max_fermion_ward_k0_err = 0.0_f64;
    let mut max_scalar_ward_k0_err = 0.0_f64;
    let inv_12pi2 = 1.0 / (12.0 * PI * PI);

    let mut mass_curve = Vec::with_capacity(masses.len());
    for i in 0..masses.len() {
        let ma = masses[i];
        let (i_ferm, wf_k0, wf_wt) = ferm[i];
        let (i_bub, i_gbf, ws_k0) = scal[i];
        max_fermion_ward_wt_err = max_fermion_ward_wt_err.max(wf_wt);
        max_fermion_ward_k0_err = max_fermion_ward_k0_err.max(wf_k0);
        max_scalar_ward_k0_err = max_scalar_ward_k0_err.max(ws_k0);

        let pi_dirac = i_ferm * inv_12pi2;
        mass_curve.push(MassCurvePoint {
            ma_vol1: ma,
            i_fermion_vp_vol1: i_ferm,
            pi_dirac_vol1: pi_dirac,
            inv_g0_sq_t96: 96.0 * pi_dirac,
            inv_g0_sq_t64: 64.0 * pi_dirac,
            i_scalar_bubble_vol1: i_bub,
            i_scalar_gauge_bf_vol1: i_gbf,
            ward_fermion_wt_err: wf_wt,
            ward_fermion_k0_err: wf_k0,
            ward_scalar_k0_err: ws_k0,
        });
    }

    // Independent direct finite-difference cross-check on N=10 at M a = 1.0
    let n_fd = 10usize;
    let i_ferm_an = eval_d4_wilson_fermion_vp(n_fd, &[1.0], cfg.threads)[0].0;
    let i_ferm_fd = cross_check_fermion_vp_fd(n_fd, 1.0);
    let fermion_vp_fd_rel_err = (i_ferm_an - i_ferm_fd).abs() / i_ferm_an.abs().max(1e-15);

    // Scalar Celmaster / Hasenfratz-Hasenfratz control C_0(D_4, vol=1) via Z^4 subtraction
    let probe_idx = if bz_grid_fine_n >= 32 { 0usize } else { 2usize };
    let probe_ma = masses[probe_idx];
    let m2_coord = (probe_ma * probe_ma) / SQRT_2;
    let i_d4_probe = scal[probe_idx].0;
    let i_z4_probe = eval_z4_scalar_bubble(bz_grid_fine_n, m2_coord, cfg.threads);
    let c0_scalar_d4_vol1 = C0_Z4_REF + 0.5 * LN_2 + (i_d4_probe - i_z4_probe);
    let c0_scalar_abs_err = (c0_scalar_d4_vol1 - C0_D4_VOL1_REF).abs();

    // 3-mass Wilson-Dirac small-mass expansion on {0.15, 0.20, 0.25} at unified bz_grid_fine_n:
    //   I_ferm(m) + 2 ln(m) = C_ferm + c_1 m + c_2 m^2 + O(m^2 ln m, m^3)
    // Explicitly resolves the r_W = 1 chiral-breaking linear O(m) term (c_1 m) instead of
    // absorbing it into C_ferm, and matches I_ferm(m_match) identically at m_match = 0.15.
    let (x0, x1, x2) = (masses[0], masses[1], masses[2]);
    let y0 = ferm[0].0 + 2.0 * x0.ln();
    let y1 = ferm[1].0 + 2.0 * x1.ln();
    let y2 = ferm[2].0 + 2.0 * x2.ln();
    let l0 = y0 / ((x0 - x1) * (x0 - x2));
    let l1 = y1 / ((x1 - x0) * (x1 - x2));
    let l2 = y2 / ((x2 - x0) * (x2 - x1));
    let c_fermion_d4_vol1 = l0 * x1 * x2 + l1 * x0 * x2 + l2 * x0 * x1;
    let c1_fermion_wilson_o1_vol1 = -(l0 * (x1 + x2) + l1 * (x0 + x2) + l2 * (x0 + x1));
    let c2_fermion_wilson_o2_vol1 = l0 + l1 + l2;

    // Continuous IR-matched evaluation of I_fermion(D_4, ma):
    //   - ma < 0.15:  -2 ln(ma) + C_ferm + c_1 ma + c_2 ma^2
    //   - ma >= 0.15: live 4D D_4 Brillouin-zone integral on bz_grid_fine_n (zero jump at 0.15)
    let m_match = x0;
    let i_match = ferm[0].0;
    let eval_i_ir = |m: f64| -> f64 {
        -2.0 * m.ln()
            + c_fermion_d4_vol1
            + c1_fermion_wilson_o1_vol1 * m
            + c2_fermion_wilson_o2_vol1 * m * m
    };
    let eval_i_smooth = |m: f64| -> f64 {
        if m < m_match {
            eval_i_ir(m)
        } else {
            eval_d4_wilson_fermion_vp(bz_grid_fine_n, &[m], cfg.threads)[0].0
        }
    };

    // Pinpoint exact M a crossing 1/g_0^2 = 5.016 across canonical SO(10) heavy species.
    // In full mode (N=48), 80_SO10_Dirac16_live_bz crosses above m_match = 0.15 and runs
    // the live bz_grid_fine_n Brillouin-zone integral directly during bisection and differentiation.
    let species: [(&str, f64); 5] = [
        ("3_SO10_Weyl16", 3.0),
        ("48_SO10_Weyl16", 48.0),
        ("8_D4_optical_adj_Dirac45", 64.0),
        ("48_SO10_Dirac16", 96.0),
        ("80_SO10_Dirac16_live_bz", 160.0),
    ];

    let mut crossings = Vec::with_capacity(species.len());
    for &(label, t_tot) in &species {
        let target_i = TARGET_INV_G0_SQ_CANONICAL * (12.0 * PI * PI) / t_tot;
        let ma_cross = if target_i > i_match {
            let mut lo_ln = -350.0_f64;
            let mut hi_ln = m_match.ln();
            for _ in 0..72 {
                let mid_ln = 0.5 * (lo_ln + hi_ln);
                let val = eval_i_ir(mid_ln.exp());
                if val > target_i {
                    lo_ln = mid_ln;
                } else {
                    hi_ln = mid_ln;
                }
            }
            (0.5 * (lo_ln + hi_ln)).exp()
        } else {
            let mut lo_ln = m_match.ln();
            let mut hi_ln = 4.0_f64;
            for j in 0..(masses.len() - 1) {
                if ferm[j].0 >= target_i && target_i >= ferm[j + 1].0 {
                    lo_ln = masses[j].ln();
                    hi_ln = masses[j + 1].ln();
                    break;
                }
            }
            for _ in 0..52 {
                let mid_ln = 0.5 * (lo_ln + hi_ln);
                let val = eval_d4_wilson_fermion_vp(bz_grid_fine_n, &[mid_ln.exp()], cfg.threads)[0].0;
                if val > target_i {
                    lo_ln = mid_ln;
                } else {
                    hi_ln = mid_ln;
                }
                if (hi_ln - lo_ln) < 1e-12 {
                    break;
                }
            }
            (0.5 * (lo_ln + hi_ln)).exp()
        };

        // Centered finite-difference derivative d(1/g_0^2) / d(ln M a) at crossing
        let eps = 1e-4_f64;
        let m_p = ma_cross * eps.exp();
        let m_m = ma_cross * (-eps).exp();
        let (i_cross, i_p, i_m) = if m_m >= m_match {
            let live_vals =
                eval_d4_wilson_fermion_vp(bz_grid_fine_n, &[ma_cross, m_p, m_m], cfg.threads);
            (live_vals[0].0, live_vals[1].0, live_vals[2].0)
        } else {
            (eval_i_smooth(ma_cross), eval_i_smooth(m_p), eval_i_smooth(m_m))
        };

        let inv_g0_sq_at_cross = (t_tot * inv_12pi2) * i_cross;
        let crossing_residual = (inv_g0_sq_at_cross - TARGET_INV_G0_SQ_CANONICAL).abs();
        let g_p = (t_tot * inv_12pi2) * i_p;
        let g_m = (t_tot * inv_12pi2) * i_m;
        let d_num = (g_p - g_m) / (2.0 * eps);
        let d_ana = -t_tot / (6.0 * PI * PI);
        let five_sigma_rel_ma_tol = FIVE_SIGMA_INV_G0_HALF_WIDTH / d_num.abs().max(1e-30);

        crossings.push(SpeciesCrossing {
            label: label.to_string(),
            t_tot,
            ma_crossing_5016: ma_cross,
            inv_g0_sq_at_crossing: inv_g0_sq_at_cross,
            crossing_residual,
            physical_sub_cutoff: ma_cross > 1e-4 && ma_cross < 1.0,
            d_inv_g0_sq_d_ln_ma_numeric: d_num,
            d_inv_g0_sq_d_ln_ma_analytic: d_ana,
            five_sigma_rel_ma_tol,
            sub_permille_locked: five_sigma_rel_ma_tol < 1e-3,
        });
    }

    let tier_c_disclosure = "Tier C boundary & systematics: (i) discrete uniform synchronous beats violate continuous Lorentz boosts unless foliation-averaged over W(F_4); (ii) finite-radius {3,4,3,4} Dirichlet balls (B_2/B_3) with uniform-m_eff Hartree and scalar zero-momentum RPA plus isolated C_4/2-C_4 QLM checks do not construct infinite-volume curved continuum QFT; (iii) 1/g_0^2 = 5.016 remains 1 UV regulator input unless M a is locked to sub-permille (< 1e-3) precision, and the r_W = 1 Wilson-Dirac action carries a linear O(m) chiral-breaking IR shift fitted as C_ferm + c_1 m + c_2 m^2 over m in {0.15, 0.20, 0.25} on the unified fine BZ grid.".to_string();

    Part3Result {
        bz_grid_n,
        bz_grid_fine_n,
        ir_match_mass: m_match,
        target_inv_g0_sq_canonical: TARGET_INV_G0_SQ_CANONICAL,
        target_inv_g0_sq_wilson_vol1: TARGET_INV_G0_SQ_WILSON_VOL1,
        five_sigma_half_width_inv_g0_sq: FIVE_SIGMA_INV_G0_HALF_WIDTH,
        max_fermion_ward_wt_err,
        max_fermion_ward_k0_err,
        max_scalar_ward_k0_err,
        fermion_vp_fd_rel_err,
        c_fermion_d4_vol1,
        c1_fermion_wilson_o1_vol1,
        c2_fermion_wilson_o2_vol1,
        c0_scalar_d4_vol1,
        c0_scalar_celmaster_ref: C0_D4_VOL1_REF,
        c0_scalar_abs_err,
        mass_curve,
        species_crossings_5016: crossings,
        tier_c_disclosure,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// 4. DETERMINISTIC JSON SERIALIZER & MAIN ENTRYPOINT
// =================================================================================================

fn serialize_json(
    cfg: &Config,
    total_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut s = String::with_capacity(65536);
    s.push_str("{\n");
    s.push_str("  \"meta\": {\n");
    s.push_str("    \"schema_version\": \"lorentz-curved-qft-uv-v1\",\n");
    s.push_str(&format!("    \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str(&format!("    \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("    \"elapsed_ms\": {}\n", fmt_f64(total_ms)));
    s.push_str("  },\n");

    // Part 1
    s.push_str("  \"part1_lorentz_foliation\": {\n");
    s.push_str(&format!("    \"wf4_group_order\": {},\n", p1.wf4_group_order));
    s.push_str(&format!("    \"wf4_max_orth_err\": {},\n", fmt_f64(p1.wf4_max_orth_err)));
    s.push_str(&format!("    \"d4_tensor2_max_err\": {},\n", fmt_f64(p1.d4_tensor2_max_err)));
    s.push_str(&format!("    \"d4_tensor4_max_err\": {},\n", fmt_f64(p1.d4_tensor4_max_err)));
    s.push_str(&format!(
        "    \"z4_tensor4_aniso_defect\": {},\n",
        fmt_f64(p1.z4_tensor4_aniso_defect)
    ));
    s.push_str(&format!(
        "    \"single_slice_tcp_frob_sq\": {},\n",
        fmt_f64(p1.single_slice_tcp_frob_sq)
    ));
    s.push_str(&format!(
        "    \"wf4_24root_tcp_cancel_err\": {},\n",
        fmt_f64(p1.wf4_24root_tcp_cancel_err)
    ));
    s.push_str(&format!(
        "    \"so31_metric_skew_max_err\": {},\n",
        fmt_f64(p1.so31_metric_skew_max_err)
    ));
    s.push_str(&format!(
        "    \"so31_commutator_max_err\": {},\n",
        fmt_f64(p1.so31_commutator_max_err)
    ));
    s.push_str(&format!(
        "    \"rapidity_metric_max_err\": {},\n",
        fmt_f64(p1.rapidity_metric_max_err)
    ));
    s.push_str(&format!(
        "    \"rapidity_compose_max_err\": {},\n",
        fmt_f64(p1.rapidity_compose_max_err)
    ));
    s.push_str(&format!("    \"coherent_steps\": {},\n", p1.coherent_steps));
    s.push_str(&format!("    \"coherent_dt\": {},\n", fmt_f64(p1.coherent_dt)));
    s.push_str(&format!(
        "    \"coherent_propagator_unitarity_err\": {},\n",
        fmt_f64(p1.coherent_propagator_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"coherent_dispersion_phase_err\": {},\n",
        fmt_f64(p1.coherent_dispersion_phase_err)
    ));
    s.push_str(&format!(
        "    \"d4_aniso_loglog_slope\": {},\n",
        fmt_f64(p1.d4_aniso_loglog_slope)
    ));
    s.push_str(&format!(
        "    \"z4_aniso_loglog_slope\": {},\n",
        fmt_f64(p1.z4_aniso_loglog_slope)
    ));
    s.push_str(&format!(
        "    \"slope_separation\": {},\n",
        fmt_f64(p1.slope_separation)
    ));
    s.push_str(&format!(
        "    \"d4_vp_aniso_loglog_slope\": {},\n",
        fmt_f64(p1.d4_vp_aniso_loglog_slope)
    ));
    s.push_str(&format!(
        "    \"z4_vp_aniso_loglog_slope\": {},\n",
        fmt_f64(p1.z4_vp_aniso_loglog_slope)
    ));
    s.push_str(&format!(
        "    \"aniso_suppression_at_k005\": {},\n",
        fmt_f64(p1.aniso_suppression_at_k005)
    ));
    s.push_str("    \"wavevector_sweep\": [\n");
    for (idx, pt) in p1.wavevector_sweep.iter().enumerate() {
        let comma = if idx + 1 < p1.wavevector_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"k_mag\": {}, \"d4_lap_axis\": {}, \"d4_lap_face\": {}, \"d4_lap_tri\": {}, \"d4_lap_body\": {}, \"d4_lap_aniso\": {}, \"z4_lap_axis\": {}, \"z4_lap_body\": {}, \"z4_lap_aniso\": {}, \"d4_vp_aniso\": {}, \"z4_vp_aniso\": {}, \"coh_prop_omega_aniso\": {}, \"suppression_ratio\": {}}}{}\n",
            fmt_f64(pt.k_mag),
            fmt_f64(pt.d4_lap_axis),
            fmt_f64(pt.d4_lap_face),
            fmt_f64(pt.d4_lap_tri),
            fmt_f64(pt.d4_lap_body),
            fmt_f64(pt.d4_lap_aniso),
            fmt_f64(pt.z4_lap_axis),
            fmt_f64(pt.z4_lap_body),
            fmt_f64(pt.z4_lap_aniso),
            fmt_f64(pt.d4_vp_aniso),
            fmt_f64(pt.z4_vp_aniso),
            fmt_f64(pt.coh_prop_omega_aniso),
            fmt_f64(pt.suppression_ratio),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"elapsed_ms\": {}\n", fmt_f64(p1.elapsed_ms)));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_curved_phi4_qlm\": {\n");
    s.push_str(&format!("    \"curved_radius\": {},\n", p2.curved_radius));
    s.push_str(&format!(
        "    \"curved_shells\": {},\n",
        fmt_usize_slice(&p2.curved_shells)
    ));
    s.push_str(&format!("    \"curved_sites\": {},\n", p2.curved_sites));
    s.push_str(&format!(
        "    \"coxeter_det_twice_gram\": {},\n",
        p2.coxeter_det_twice_gram
    ));
    s.push_str(&format!(
        "    \"coxeter_all24_lorentz_ok\": {},\n",
        p2.coxeter_all24_lorentz_ok
    ));
    s.push_str(&format!(
        "    \"coxeter_all24_inv_ok\": {},\n",
        p2.coxeter_all24_inv_ok
    ));
    s.push_str(&format!(
        "    \"coxeter_inconsistent_steps\": {},\n",
        p2.coxeter_inconsistent_steps
    ));
    s.push_str(&format!(
        "    \"coxeter_bipartite_parity_errors\": {},\n",
        p2.coxeter_bipartite_parity_errors
    ));
    s.push_str(&format!(
        "    \"curved_c3_through_origin\": {},\n",
        p2.curved_c3_through_origin
    ));
    s.push_str(&format!(
        "    \"curved_c4_through_origin\": {},\n",
        p2.curved_c4_through_origin
    ));
    s.push_str(&format!("    \"flat_d4_l\": {},\n", p2.flat_d4_l));
    s.push_str(&format!("    \"flat_d4_sites\": {},\n", p2.flat_d4_sites));
    s.push_str(&format!(
        "    \"flat_d4_shells_0_1_2\": {},\n",
        fmt_usize_slice(&p2.flat_d4_shells_0_1_2)
    ));
    s.push_str(&format!("    \"m0_sq\": {},\n", fmt_f64(p2.m0_sq)));
    s.push_str(&format!(
        "    \"hyp_screening_shift_ln18_half\": {},\n",
        fmt_f64(p2.hyp_screening_shift_ln18_half)
    ));
    s.push_str("    \"phi4_coupling_sweep\": [\n");
    for (idx, pt) in p2.phi4_coupling_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.phi4_coupling_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"lambda\": {}, \"curved_m_eff_sq\": {}, \"curved_sd_residual\": {}, \"curved_cg_residual\": {}, \"curved_g00\": {}, \"curved_shell_g2\": {}, \"curved_radial_mass_01\": {}, \"curved_radial_mass_12\": {}, \"curved_bubble_b_tot\": {}, \"curved_lambda_eff\": {}, \"curved_g4_conn_0000\": {}, \"curved_g4_conn_shell\": {}, \"curved_g4_cg_residual\": {}, \"flat_m_eff_sq\": {}, \"flat_sd_residual\": {}, \"flat_cg_residual\": {}, \"flat_g00\": {}, \"flat_shell_g2\": {}, \"flat_radial_mass_01\": {}, \"flat_radial_mass_12\": {}, \"flat_bubble_b_tot\": {}, \"flat_lambda_eff\": {}, \"flat_g4_conn_0000\": {}, \"flat_g4_conn_shell\": {}, \"flat_g4_cg_residual\": {}, \"radial_mass_excess_curved_minus_flat\": {}}}{}\n",
            fmt_f64(pt.lambda),
            fmt_f64(pt.curved_m_eff_sq),
            fmt_f64(pt.curved_sd_residual),
            fmt_f64(pt.curved_cg_residual),
            fmt_f64(pt.curved_g00),
            fmt_f64_slice(&pt.curved_shell_g2),
            fmt_f64(pt.curved_radial_mass_01),
            fmt_f64(pt.curved_radial_mass_12),
            fmt_f64(pt.curved_bubble_b_tot),
            fmt_f64(pt.curved_lambda_eff),
            fmt_f64(pt.curved_g4_conn_0000),
            fmt_f64_slice(&pt.curved_g4_conn_shell),
            fmt_f64(pt.curved_g4_cg_residual),
            fmt_f64(pt.flat_m_eff_sq),
            fmt_f64(pt.flat_sd_residual),
            fmt_f64(pt.flat_cg_residual),
            fmt_f64(pt.flat_g00),
            fmt_f64_slice(&pt.flat_shell_g2),
            fmt_f64(pt.flat_radial_mass_01),
            fmt_f64(pt.flat_radial_mass_12),
            fmt_f64(pt.flat_bubble_b_tot),
            fmt_f64(pt.flat_lambda_eff),
            fmt_f64(pt.flat_g4_conn_0000),
            fmt_f64_slice(&pt.flat_g4_conn_shell),
            fmt_f64(pt.flat_g4_cg_residual),
            fmt_f64(pt.radial_mass_excess_curved_minus_flat),
            comma
        ));
    }
    s.push_str("    ],\n");

    let q = &p2.qlm_c4_plaquette;
    s.push_str("    \"qlm_c4_plaquette\": {\n");
    s.push_str(&format!("      \"link_states\": {},\n", q.link_states));
    s.push_str(&format!("      \"gauge_orbit_size\": {},\n", q.gauge_orbit_size));
    s.push_str(&format!(
        "      \"matter_gauge_total_states\": {},\n",
        q.matter_gauge_total_states
    ));
    s.push_str(&format!(
        "      \"gauss_free_matter_gauge_states\": {},\n",
        q.gauss_free_matter_gauge_states
    ));
    s.push_str(&format!(
        "      \"zero_charge_single_c4_dim\": {},\n",
        q.zero_charge_single_c4_dim
    ));
    s.push_str(&format!(
        "      \"zero_charge_two_c4_dim\": {},\n",
        q.zero_charge_two_c4_dim
    ));
    s.push_str(&format!(
        "      \"gauss_commutator_max_err\": {},\n",
        fmt_f64(q.gauss_commutator_max_err)
    ));
    s.push_str(&format!(
        "      \"unitarity_max_err\": {},\n",
        fmt_f64(q.unitarity_max_err)
    ));
    s.push_str(&format!(
        "      \"ward4_longitudinal_max_err\": {},\n",
        fmt_f64(q.ward4_longitudinal_max_err)
    ));
    s.push_str(&format!(
        "      \"xi_2pt_invariance_max_err\": {},\n",
        fmt_f64(q.xi_2pt_invariance_max_err)
    ));
    s.push_str(&format!(
        "      \"xi_4pt_invariance_max_err\": {},\n",
        fmt_f64(q.xi_4pt_invariance_max_err)
    ));
    s.push_str("      \"beta_sweep\": [\n");
    for (idx, pt) in q.beta_sweep.iter().enumerate() {
        let comma = if idx + 1 < q.beta_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"beta\": {}, \"single_c4_ground_energy\": {}, \"single_c4_plaq_expect\": {}, \"single_c4_plaq_conn_var\": {}, \"two_c4_ground_energy\": {}, \"two_c4_plaq_expect\": {}, \"two_c4_plaq_plaq_conn\": {}}}{}\n",
            fmt_f64(pt.beta),
            fmt_f64(pt.single_c4_ground_energy),
            fmt_f64(pt.single_c4_plaq_expect),
            fmt_f64(pt.single_c4_plaq_conn_var),
            fmt_f64(pt.two_c4_ground_energy),
            fmt_f64(pt.two_c4_plaq_expect),
            fmt_f64(pt.two_c4_plaq_plaq_conn),
            comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    },\n");
    s.push_str(&format!("    \"elapsed_ms\": {}\n", fmt_f64(p2.elapsed_ms)));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_induced_uv_stiffness\": {\n");
    s.push_str(&format!("    \"bz_grid_n\": {},\n", p3.bz_grid_n));
    s.push_str(&format!("    \"bz_grid_fine_n\": {},\n", p3.bz_grid_fine_n));
    s.push_str(&format!(
        "    \"ir_match_mass\": {},\n",
        fmt_f64(p3.ir_match_mass)
    ));
    s.push_str(&format!(
        "    \"target_inv_g0_sq_canonical\": {},\n",
        fmt_f64(p3.target_inv_g0_sq_canonical)
    ));
    s.push_str(&format!(
        "    \"target_inv_g0_sq_wilson_vol1\": {},\n",
        fmt_f64(p3.target_inv_g0_sq_wilson_vol1)
    ));
    s.push_str(&format!(
        "    \"five_sigma_half_width_inv_g0_sq\": {},\n",
        fmt_f64(p3.five_sigma_half_width_inv_g0_sq)
    ));
    s.push_str(&format!(
        "    \"max_fermion_ward_wt_err\": {},\n",
        fmt_f64(p3.max_fermion_ward_wt_err)
    ));
    s.push_str(&format!(
        "    \"max_fermion_ward_k0_err\": {},\n",
        fmt_f64(p3.max_fermion_ward_k0_err)
    ));
    s.push_str(&format!(
        "    \"max_scalar_ward_k0_err\": {},\n",
        fmt_f64(p3.max_scalar_ward_k0_err)
    ));
    s.push_str(&format!(
        "    \"fermion_vp_fd_rel_err\": {},\n",
        fmt_f64(p3.fermion_vp_fd_rel_err)
    ));
    s.push_str(&format!(
        "    \"c_fermion_d4_vol1\": {},\n",
        fmt_f64(p3.c_fermion_d4_vol1)
    ));
    s.push_str(&format!(
        "    \"c1_fermion_wilson_o1_vol1\": {},\n",
        fmt_f64(p3.c1_fermion_wilson_o1_vol1)
    ));
    s.push_str(&format!(
        "    \"c2_fermion_wilson_o2_vol1\": {},\n",
        fmt_f64(p3.c2_fermion_wilson_o2_vol1)
    ));
    s.push_str(&format!(
        "    \"c0_scalar_d4_vol1\": {},\n",
        fmt_f64(p3.c0_scalar_d4_vol1)
    ));
    s.push_str(&format!(
        "    \"c0_scalar_celmaster_ref\": {},\n",
        fmt_f64(p3.c0_scalar_celmaster_ref)
    ));
    s.push_str(&format!(
        "    \"c0_scalar_abs_err\": {},\n",
        fmt_f64(p3.c0_scalar_abs_err)
    ));
    s.push_str("    \"mass_curve\": [\n");
    for (idx, pt) in p3.mass_curve.iter().enumerate() {
        let comma = if idx + 1 < p3.mass_curve.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"ma_vol1\": {}, \"i_fermion_vp_vol1\": {}, \"pi_dirac_vol1\": {}, \"inv_g0_sq_t96\": {}, \"inv_g0_sq_t64\": {}, \"i_scalar_bubble_vol1\": {}, \"i_scalar_gauge_bf_vol1\": {}, \"ward_fermion_wt_err\": {}, \"ward_fermion_k0_err\": {}, \"ward_scalar_k0_err\": {}}}{}\n",
            fmt_f64(pt.ma_vol1),
            fmt_f64(pt.i_fermion_vp_vol1),
            fmt_f64(pt.pi_dirac_vol1),
            fmt_f64(pt.inv_g0_sq_t96),
            fmt_f64(pt.inv_g0_sq_t64),
            fmt_f64(pt.i_scalar_bubble_vol1),
            fmt_f64(pt.i_scalar_gauge_bf_vol1),
            fmt_f64(pt.ward_fermion_wt_err),
            fmt_f64(pt.ward_fermion_k0_err),
            fmt_f64(pt.ward_scalar_k0_err),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"species_crossings_5016\": [\n");
    for (idx, sp) in p3.species_crossings_5016.iter().enumerate() {
        let comma = if idx + 1 < p3.species_crossings_5016.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"t_tot\": {}, \"ma_crossing_5016\": {}, \"inv_g0_sq_at_crossing\": {}, \"crossing_residual\": {}, \"physical_sub_cutoff\": {}, \"d_inv_g0_sq_d_ln_ma_numeric\": {}, \"d_inv_g0_sq_d_ln_ma_analytic\": {}, \"five_sigma_rel_ma_tol\": {}, \"sub_permille_locked\": {}}}{}\n",
            json_escape(&sp.label),
            fmt_f64(sp.t_tot),
            fmt_f64(sp.ma_crossing_5016),
            fmt_f64(sp.inv_g0_sq_at_crossing),
            fmt_f64(sp.crossing_residual),
            sp.physical_sub_cutoff,
            fmt_f64(sp.d_inv_g0_sq_d_ln_ma_numeric),
            fmt_f64(sp.d_inv_g0_sq_d_ln_ma_analytic),
            fmt_f64(sp.five_sigma_rel_ma_tol),
            sp.sub_permille_locked,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"tier_c_disclosure\": \"{}\",\n",
        json_escape(&p3.tier_c_disclosure)
    ));
    s.push_str(&format!("    \"elapsed_ms\": {}\n", fmt_f64(p3.elapsed_ms)));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let cfg = parse_args();
    let t_total = Instant::now();

    let p1 = run_part1_lorentz_foliation(&cfg);
    let p2 = run_part2_curved_phi4_qlm(&cfg);
    let p3 = run_part3_induced_uv(&cfg);

    let total_ms = t_total.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(&cfg, total_ms, &p1, &p2, &p3);

    if let Some(ref path) = cfg.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create parent directory for --out");
            }
        }
        let mut f = File::create(path).expect("failed to create --out JSON file");
        f.write_all(json.as_bytes())
            .expect("failed to write --out JSON file");
    } else {
        print!("{json}");
    }
}

// =================================================================================================
// 5. UNIT TESTS (100% DETERMINISTIC, ZERO PRNG, FAST)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_fmt_f64_zero_negative_zero() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(0.0), "0.0");
        assert_eq!(fmt_f64(-1.0e-310), "0.0");
        assert_eq!(fmt_f64(1.37e-43), "1.370000000000e-43");
        let neg_small = fmt_f64(-1.0e-15);
        assert!(!neg_small.contains("-0.000000"));
        assert!(neg_small.starts_with("-1.0"));
    }

    #[test]
    fn test_wf4_group_and_d4_tensors() {
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: None,
            threads: 2,
        };
        let p1 = run_part1_lorentz_foliation(&cfg);
        assert_eq!(p1.wf4_group_order, 1152);
        assert!(p1.wf4_max_orth_err < 1e-13);
        assert!(p1.d4_tensor2_max_err < 1e-14);
        assert!(p1.d4_tensor4_max_err < 1e-14);
        assert!((p1.z4_tensor4_aniso_defect - 2.0).abs() < 1e-14);
        assert!((p1.single_slice_tcp_frob_sq - 12.0).abs() < 1e-12);
        assert!(p1.wf4_24root_tcp_cancel_err < 1e-14);
    }

    #[test]
    fn test_so31_commutators_and_rapidity() {
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: None,
            threads: 2,
        };
        let p1 = run_part1_lorentz_foliation(&cfg);
        assert!(p1.so31_metric_skew_max_err < 1e-15);
        assert!(p1.so31_commutator_max_err < 1e-15);
        assert!(p1.rapidity_metric_max_err < 1e-13);
        assert!(p1.rapidity_compose_max_err < 1e-13);
    }

    #[test]
    fn test_d4_vs_z4_dispersion_o6_vs_o4() {
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: None,
            threads: 2,
        };
        let p1 = run_part1_lorentz_foliation(&cfg);
        assert!(p1.d4_aniso_loglog_slope > 5.85 && p1.d4_aniso_loglog_slope < 6.08);
        assert!(p1.z4_aniso_loglog_slope > 3.85 && p1.z4_aniso_loglog_slope < 4.08);
        assert!(p1.slope_separation > 1.85 && p1.slope_separation < 2.15);
        assert!(p1.coherent_propagator_unitarity_err < 1e-13);
        assert!(p1.aniso_suppression_at_k005 > 10000.0);
    }

    #[test]
    fn test_coxeter_b2_and_phi4_sd_curved_vs_flat() {
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: None,
            threads: 2,
        };
        let p2 = run_part2_curved_phi4_qlm(&cfg);
        assert_eq!(p2.curved_shells, vec![1, 24, 456]);
        assert_eq!(p2.curved_sites, 481);
        assert_eq!(p2.coxeter_det_twice_gram, -2);
        assert!(p2.coxeter_all24_lorentz_ok);
        assert!(p2.coxeter_all24_inv_ok);
        assert_eq!(p2.coxeter_inconsistent_steps, 0);
        assert_eq!(p2.coxeter_bipartite_parity_errors, 0);
        assert_eq!(p2.curved_c3_through_origin, 0);
        assert_eq!(p2.curved_c4_through_origin, 96);
        assert_eq!(p2.flat_d4_shells_0_1_2, vec![1, 24, 144]);

        let free = &p2.phi4_coupling_sweep[0];
        let inter = &p2.phi4_coupling_sweep[3];
        assert!((free.curved_m_eff_sq - p2.m0_sq).abs() < 1e-13);
        assert!(free.curved_g4_conn_0000 == 0.0);
        assert!(inter.curved_m_eff_sq > p2.m0_sq);
        assert!(inter.curved_sd_residual < 1e-12);
        assert!(inter.curved_cg_residual < 1e-12);
        assert!(inter.curved_g4_conn_0000 < 0.0);
        assert!(inter.curved_radial_mass_12 > p2.hyp_screening_shift_ln18_half);
        assert!(inter.curved_radial_mass_12 > inter.flat_radial_mass_12);
    }

    #[test]
    fn test_qlm_c4_plaquette_and_ward4() {
        let q = run_qlm_c4_plaquette_audit();
        assert_eq!(q.link_states, 81);
        assert_eq!(q.gauge_orbit_size, 27);
        assert_eq!(q.gauss_free_matter_gauge_states, 81);
        assert_eq!(q.zero_charge_single_c4_dim, 3);
        assert_eq!(q.zero_charge_two_c4_dim, 9);
        assert!(q.gauss_commutator_max_err < 1e-14);
        assert!(q.unitarity_max_err < 1e-13);
        assert!(q.ward4_longitudinal_max_err < 1e-14);
        assert!(q.xi_2pt_invariance_max_err < 1e-12);
        assert!(q.xi_4pt_invariance_max_err < 1e-12);

        for pt in &q.beta_sweep {
            let b = pt.beta;
            let exact_e0 = 0.5 * ((4.0 - b) - ((4.0 - b) * (4.0 - b) + 8.0 * b * b).sqrt());
            assert!((pt.single_c4_ground_energy - exact_e0).abs() < 1e-12);
            assert!(pt.single_c4_plaq_expect > 0.0);
            assert!(pt.two_c4_plaq_plaq_conn > 0.0);
        }
    }

    #[test]
    fn test_d4_wilson_fermion_vp_ward_and_5016() {
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: None,
            threads: 2,
        };
        let p3 = run_part3_induced_uv(&cfg);
        assert!(p3.max_fermion_ward_wt_err < 1e-13);
        assert!(p3.fermion_vp_fd_rel_err < 1e-5);
        assert!(p3.c0_scalar_abs_err < 0.25);

        // Strict monotonic decrease of fermion VP and scalar bubble with mass
        for i in 1..p3.mass_curve.len() {
            assert!(p3.mass_curve[i].i_fermion_vp_vol1 < p3.mass_curve[i - 1].i_fermion_vp_vol1);
            assert!(
                p3.mass_curve[i].i_scalar_bubble_vol1 < p3.mass_curve[i - 1].i_scalar_bubble_vol1
            );
        }

        assert!((p3.ir_match_mass - 0.15).abs() < 1e-12);
        assert!(p3.c1_fermion_wilson_o1_vol1.is_finite());
        assert!(p3.c2_fermion_wilson_o2_vol1.is_finite());

        let sp3 = p3
            .species_crossings_5016
            .iter()
            .find(|s| s.label == "3_SO10_Weyl16")
            .unwrap();
        assert!(sp3.ma_crossing_5016 > 0.0 && sp3.ma_crossing_5016 < 1e-20);
        assert_ne!(fmt_f64(sp3.ma_crossing_5016), "0.0");
        assert!(!sp3.physical_sub_cutoff);

        let d48 = p3
            .species_crossings_5016
            .iter()
            .find(|s| s.label == "48_SO10_Dirac16")
            .unwrap();
        assert!(d48.crossing_residual < 1e-9);
        assert!(d48.physical_sub_cutoff);
        assert!(d48.five_sigma_rel_ma_tol < 1e-3);
        assert!(d48.sub_permille_locked);

        let d80 = p3
            .species_crossings_5016
            .iter()
            .find(|s| s.label == "80_SO10_Dirac16_live_bz")
            .unwrap();
        assert!(d80.crossing_residual < 1e-9);
        assert!(d80.physical_sub_cutoff);
        assert!(d80.sub_permille_locked);
    }
}
