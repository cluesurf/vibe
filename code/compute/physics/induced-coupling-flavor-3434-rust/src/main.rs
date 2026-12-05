// =================================================================================================
// ZERO-FREE-PARAMETER 4D D_4 INDUCED GAUGE COUPLING & DISCRETE {3,4,3,4} FLAVOR ATLAS
// =================================================================================================
//
// Pure Rust standard library + std::thread::scope (zero external dependencies, zero PRNGs).
// CLI flags: [--smoke | --full] [--mode smoke|full] [--out <path>]
//
// Part 1: Zero-Free-Parameter Sakharov/Adler-Zee Induced Gauge Coupling on 4D D_4
//   - Exact Spin(10) 16-Weyl Dynkin index T(16) = 2 across SU(3)_c, SU(2)_L, U(1)_1
//   - Exact 4D Brillouin-zone fermion-loop vacuum polarization on D_4 (Wilson r_W = 1 and naive
//     r_W = 0) vs Z^4 control across L = 12, 16 (, 24 in --full), Ward-Takahashi verification,
//     and extracted D_4-to-MS-bar / D_4-vs-Z^4 scheme conversion constant
//   - Exact 2-loop SM RGE from {3,4,3,4} horosphere cutoff Lambda_UV = M_EW * (3 + 2 sqrt(2))^{k_*}
//     (k_* = 19, 20, 21) down to M_GUT and M_Z, testing 1/g_bare^2 = 0 with N_gen = 3 matter
//     against PDG 2024 and solving honestly for the required UV multiplicity N_16_req
//
// Part 2: Zero-Continuous-Moduli Discrete Flavor & Mixing Atlas with Look-Elsewhere Control
//   - Frozen geodesic step eps = 3 - 2 sqrt(2), Z[zeta_9] / Z_18 CP phases (2 pi k / 18), and
//     SO(10) Georgi-Jarlskog Clebsch factors {1, 3, 1/3, 2, 1/2}
//   - 2-loop SM gauge + 1-loop (with leading 2-loop QCD/top) Yukawa RGE from M_Z to M_GUT = 2e16 GeV
//   - Exhaustive integer Froggatt-Nielsen mass fits at M_Z and M_GUT + 101-point look-elsewhere
//     control on eps in [0.10, 0.30]
//   - Full 3x3 unitary CKM matrix + Jarlskog J_CP tests, Koide Q = 2/3, Gamma_3 = A_4 fixed points
//     tau in {i, omega} and TM1 sum rule, and honest 19-parameter SM accounting
// =================================================================================================

use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs::{self, File};
use std::io::Write;
use std::process;
use std::thread;
use std::time::Instant;

// Physical constants (PDG 2024 central values)
const M_Z_GEV: f64 = 91.1876;
const V_EW_GEV: f64 = 246.22;
const ALPHA_EM_INV_MZ_PDG: f64 = 127.951;
const ALPHA_EM_INV_MZ_SIGMA: f64 = 0.009;
const SIN2_THETA_W_MZ_PDG: f64 = 0.23122;
const ALPHA_S_MZ_PDG: f64 = 0.1180;

// Derived PDG 2024 GUT-normalized inverse couplings at M_Z:
//   alpha_1^{-1} = (3/5) alpha_EM^{-1} * (1 - sin^2 theta_W)
//   alpha_2^{-1} = alpha_EM^{-1} * sin^2 theta_W
//   alpha_3^{-1} = 1 / alpha_s
fn pdg_alpha_inv_mz() -> [f64; 3] {
    [
        0.6 * ALPHA_EM_INV_MZ_PDG * (1.0 - SIN2_THETA_W_MZ_PDG),
        ALPHA_EM_INV_MZ_PDG * SIN2_THETA_W_MZ_PDG,
        1.0 / ALPHA_S_MZ_PDG,
    ]
}

// PDG 2024 CKM & PMNS targets
const V_US_PDG: f64 = 0.2250;
const V_CB_PDG: f64 = 0.0418;
const V_UB_PDG: f64 = 0.00369;
const DELTA_CKM_DEG_PDG: f64 = 65.5;
const J_CP_CKM_PDG: f64 = 3.08e-5;
const PMNS_SIN2_12_PDG: f64 = 0.307;
const PMNS_SIN2_12_SIGMA: f64 = 0.012;
const PMNS_SIN2_13_PDG: f64 = 0.0220;

// =================================================================================================
// 0. CLI & FAIL-CLOSED JSON FORMATTING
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

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires 'smoke' or 'full'");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: invalid --mode '{other}'");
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
                out_path = Some(args[i].clone());
            }
            other => {
                eprintln!("error: unknown flag '{other}'; expected --smoke | --full | --out <path>");
                process::exit(2);
            }
        }
        i += 1;
    }
    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    CliConfig {
        mode,
        out_path,
        threads,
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

#[track_caller]
fn fmt_f64(x: f64) -> String {
    let v = clean_zero(x);
    assert!(
        v.is_finite(),
        "non-finite float ({v}) at {}",
        std::panic::Location::caller()
    );
    if v == 0.0 {
        return "0.0".to_string();
    }
    let s = if v.abs() >= 1e-4 && v.abs() < 1e9 {
        format!("{v:.12}")
    } else {
        format!("{v:.12e}")
    };
    if s.starts_with('-') && v == 0.0 {
        "0.0".to_string()
    } else {
        s
    }
}

fn fmt_opt_f64(opt: Option<f64>) -> String {
    match opt {
        Some(x) => fmt_f64(x),
        None => "null".to_string(),
    }
}

// =================================================================================================
// COMPLEX ARITHMETIC & 3x3 LINEAR ALGEBRA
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
    fn from_re(re: f64) -> Self {
        Self { re, im: 0.0 }
    }

    #[inline]
    fn exp_i(th: f64) -> Self {
        Self {
            re: th.cos(),
            im: th.sin(),
        }
    }

    #[inline]
    fn exp(self) -> Self {
        let r = self.re.exp();
        Self {
            re: r * self.im.cos(),
            im: r * self.im.sin(),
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
        self.norm_sq().sqrt()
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
}

type Mat3C = [[C64; 3]; 3];

fn mat3_mul(a: &Mat3C, b: &Mat3C) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = C64::ZERO;
            for k in 0..3 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat3_dag(a: &Mat3C) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat3_unitarity_err(u: &Mat3C) -> f64 {
    let p = mat3_mul(&mat3_dag(u), u);
    let mut s = 0.0;
    for i in 0..3 {
        for j in 0..3 {
            let tgt = if i == j { C64::ONE } else { C64::ZERO };
            s += p[i][j].sub(tgt).norm_sq();
        }
    }
    s.sqrt()
}

fn jarlskog_from_u(v: &Mat3C) -> f64 {
    v[0][1]
        .mul(v[1][2])
        .mul(v[0][2].conj())
        .mul(v[1][1].conj())
        .im
}

// =================================================================================================
// PART 1: ZERO-FREE-PARAMETER SAKHAROV/ADLER-ZEE INDUCED GAUGE COUPLING ON 4D D_4
// =================================================================================================

struct Spin10DynkinReport {
    n_states: usize,
    t16_su3: f64,
    t16_su2: f64,
    t16_u1_gut: f64,
    b_weyl16_per_gen: f64,
    b_3gen_matter: f64,
    anomaly_u1_cubic: i64,
    anomaly_su2_u1: i64,
    anomaly_su3_u1: i64,
    anomaly_grav_u1: i64,
    anomaly_su3_cubic: i64,
    witten_doublets_per_gen: i64,
    so10_c2_adj: f64,
    so10_b_gauge: f64,
    so10_min_n16_for_positive_beta: usize,
}

fn audit_spin10_dynkin() -> Spin10DynkinReport {
    // Exact 16 left-handed Weyl states matching Vibe.Base.Spin10.weyl16
    // Tuple: (6Y, 2 T_3, triality, is_doublet, color_sign, color_weight)
    let states: [(i64, i64, i64, i64, i64, i64); 16] = [
        (1, 1, 1, 1, 1, 1),
        (1, 1, 1, 1, 1, 1),
        (1, 1, 1, 1, 1, 1),
        (1, -1, 1, 1, 1, 1),
        (1, -1, 1, 1, 1, 1),
        (1, -1, 1, 1, 1, 1),
        (-4, 0, 2, 0, -1, 1),
        (-4, 0, 2, 0, -1, 1),
        (-4, 0, 2, 0, -1, 1),
        (2, 0, 2, 0, -1, 1),
        (2, 0, 2, 0, -1, 1),
        (2, 0, 2, 0, -1, 1),
        (-3, 1, 0, 1, 0, 0),
        (-3, -1, 0, 1, 0, 0),
        (6, 0, 0, 0, 0, 0),
        (0, 0, 0, 0, 0, 0),
    ];

    let mut anom_u1_3 = 0i64;
    let mut anom_su2_u1 = 0i64;
    let mut anom_su3_u1 = 0i64;
    let mut anom_grav_u1 = 0i64;
    let mut anom_su3_3 = 0i64;
    let mut witten = 0i64;
    let mut sum_color_w = 0i64;
    let mut sum_two_t3_sq = 0i64;
    let mut sum_six_y_sq = 0i64;

    for &(six_y, two_t3, _tri, is_dbl, c_sign, c_w) in &states {
        anom_u1_3 += six_y * six_y * six_y;
        anom_su2_u1 += is_dbl * six_y;
        anom_su3_u1 += c_w * six_y;
        anom_grav_u1 += six_y;
        anom_su3_3 += c_sign;
        witten += is_dbl;
        sum_color_w += c_w;
        sum_two_t3_sq += two_t3 * two_t3;
        sum_six_y_sq += six_y * six_y;
    }

    // SU(3)_c: 4 color (anti)triplets (12 states), each triplet has T(3) = 1/2 => T = sum_color_w / 6 = 2.0
    let t16_su3 = (sum_color_w as f64) / 6.0;
    // SU(2)_L: sum T_3^2 = sum (2 T_3)^2 / 4 = 2.0
    let t16_su2 = (sum_two_t3_sq as f64) / 4.0;
    // U(1)_1: Y_1^2 = (3/5) Y^2 = (3/5) (6Y)^2 / 36 => T = (sum_six_y_sq / 60.0) = 2.0
    let t16_u1_gut = (sum_six_y_sq as f64) / 60.0;

    let b_weyl16_per_gen = (2.0 / 3.0) * t16_su3;
    let b_3gen_matter = 3.0 * b_weyl16_per_gen;
    let so10_c2_adj = 8.0;
    let so10_b_gauge = -(11.0 / 3.0) * so10_c2_adj; // -88/3 = -29.3333...
    // -88/3 + (4/3) * N_16 > 0 <=> N_16 > 22 => N_16 >= 23
    let min_n16 = (1usize..100)
        .find(|&n| so10_b_gauge + (n as f64) * b_weyl16_per_gen > 0.0)
        .unwrap();

    Spin10DynkinReport {
        n_states: states.len(),
        t16_su3,
        t16_su2,
        t16_u1_gut,
        b_weyl16_per_gen,
        b_3gen_matter,
        anomaly_u1_cubic: anom_u1_3,
        anomaly_su2_u1: anom_su2_u1,
        anomaly_su3_u1: anom_su3_u1,
        anomaly_grav_u1: anom_grav_u1,
        anomaly_su3_cubic: anom_su3_3,
        witten_doublets_per_gen: witten,
        so10_c2_adj,
        so10_b_gauge,
        so10_min_n16_for_positive_beta: min_n16,
    }
}

// 5-component Euclidean Clifford element X = s I_4 + i sum_mu v[mu] gamma_mu
#[derive(Clone, Copy)]
struct Cliff5 {
    s: f64,
    v: [f64; 4],
}

#[inline]
fn dot4(a: [f64; 4], b: [f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn cliff5_tr2(a: Cliff5, b: Cliff5) -> f64 {
    4.0 * (a.s * b.s - dot4(a.v, b.v))
}

#[inline]
fn cliff5_tr4(a: Cliff5, b: Cliff5, c: Cliff5, d: Cliff5) -> f64 {
    let ab = dot4(a.v, b.v);
    let ac = dot4(a.v, c.v);
    let ad = dot4(a.v, d.v);
    let bc = dot4(b.v, c.v);
    let bd = dot4(b.v, d.v);
    let cd = dot4(c.v, d.v);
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

// Exact 4D D_4 Brillouin zone Dirac vacuum polarization:
//   r_w = 1.0 gives Wilson-Dirac fermions (1 continuum Dirac fermion at p=0, all doublers lifted)
//   r_w = 0.0 gives naive D_4 fermions: 40 principal {0, pi, +/-pi/2}^4 doublers (8 corners +
//     8 (+/-pi/2)^4 + 24 perm(0, pi, +/-pi/2, +/-pi/2)) plus 32 pi/3-star cones perm(0, (+/-2pi/3)^3)
//     and perm(pi, (+/-pi/3)^3), 72 total Dirac zeros in BZ(D_4), giving slope ~ -65.26 at ma=0.25..0.50
// Lattice units: unit-volume convention (a_coord = a_vol1 / 2^{1/4}, so m_c = ma_vol1 / 2^{1/4}).
// Returns per mass: (i_fermion_vp_vol1 = 12 pi^2 Pi(0), ward_k0_err, ward_wt_err).
fn eval_d4_fermion_vp(
    l: usize,
    r_w: f64,
    masses_vol1: &[f64],
    threads: usize,
) -> Vec<(f64, f64, f64)> {
    let step = (2.0 * PI) / (l as f64);
    let inv_l4 = 1.0 / ((l as f64).powi(4));
    let n_m = masses_vol1.len();
    let inv_fourth_root_2 = 1.0 / SQRT_2.sqrt();
    let m_coords: Vec<f64> = masses_vol1
        .iter()
        .map(|&m| m * inv_fourth_root_2)
        .collect();

    let mut cos_1d = vec![0.0; l];
    let mut sin_1d = vec![0.0; l];
    let mut cos_mid = vec![0.0; l];
    let mut sin_mid = vec![0.0; l];
    for i in 0..l {
        let th = ((i as f64) + 0.5) * step;
        cos_1d[i] = th.cos();
        sin_1d[i] = th.sin();
        let th_m = ((i as f64) + 1.0) * step;
        cos_mid[i] = th_m.cos();
        sin_mid[i] = th_m.sin();
    }

    let n_threads = threads.min(l).max(1);
    let partials: Vec<Vec<(f64, f64, f64)>> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for tid in 0..n_threads {
            let start = (tid * l) / n_threads;
            let end = ((tid + 1) * l) / n_threads;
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
                    let i0_next = (i0 + 1) % l;
                    let c0 = cos_ref[i0];
                    let s0 = sin_ref[i0];
                    let c0n = cos_ref[i0_next];
                    let s0n = sin_ref[i0_next];
                    let c0m = cos_m_ref[i0];
                    let s0m = sin_m_ref[i0];

                    for i1 in 0..l {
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

                        for i2 in 0..l {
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

                            for i3 in 0..l {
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
                                let l_val = (12.0 - sum_cos) / 3.0;
                                let half_l = 0.5 * r_w * l_val;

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
                                    s: r_w * sv0,
                                    v: [d0_s0, d0_s1, d0_s2, d0_s3],
                                };
                                let v00 = Cliff5 {
                                    s: r_w * d0_s0,
                                    v: [
                                        -sv0,
                                        -(s0p1 - s0m1) / 6.0,
                                        -(s0p2 - s0m2) / 6.0,
                                        -(s0p3 - s0m3) / 6.0,
                                    ],
                                };

                                let m1 = r_w * sv1;
                                let d1_s0 = d0_s1;
                                let d1_s1 = (c0p1 + c0m1 + c1p2 + c1m2 + c1p3 + c1m3) / 6.0;
                                let d1_s2 = (c1p2 - c1m2) / 6.0;
                                let d1_s3 = (c1p3 - c1m3) / 6.0;
                                let m11 = r_w * d1_s1;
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
                                let half_l_n = 0.5 * r_w * ((12.0 - sum_cos_n) / 3.0);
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
                                    s: r_w * (s0mp1 + s0mm1 + s0mp2 + s0mm2 + s0mp3 + s0mm3) / 6.0,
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
                                    let prop11 = Cliff5 {
                                        s: m11 * g + 2.0 * m1 * g1 + m_val * g11,
                                        v: [
                                            -(d11_s0 * g + 2.0 * d1_s0 * g1 + sv0 * g11),
                                            -(d11_s1 * g + 2.0 * d1_s1 * g1 + sv1 * g11),
                                            -(d11_s2 * g + 2.0 * d1_s2 * g1 + sv2 * g11),
                                            -(d11_s3 * g + 2.0 * d1_s3 * g1 + sv3 * g11),
                                        ],
                                    };

                                    let tr_vp = cliff5_tr4(prop11, v0, prop, v0)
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
        // BZ(D_4) measure factor 1/2 in int_{BZ} d^4p/(2pi)^4 = (1/2) < . >_{[0,2pi)^4}
        let pi_dirac = 0.25 * 0.5 * inv_l4 * out[k].0;
        let i_fermion = 12.0 * PI * PI * pi_dirac;
        let ward_k0 = (0.5 * inv_l4 * out[k].1).abs();
        let ward_wt = (0.5 * inv_l4 * out[k].2).abs();
        out[k] = (i_fermion, ward_k0, ward_wt);
    }
    out
}

// Exact 4D Z^4 hypercubic Wilson-Dirac / naive fermion vacuum polarization control
//   D_W(p) = (m + r_w sum_mu (1 - cos p_mu)) I_4 + i sum_mu sin(p_mu) gamma_mu
fn eval_z4_fermion_vp(
    l: usize,
    r_w: f64,
    masses: &[f64],
    threads: usize,
) -> Vec<(f64, f64, f64)> {
    let step = (2.0 * PI) / (l as f64);
    let inv_l4 = 1.0 / ((l as f64).powi(4));
    let n_m = masses.len();

    let mut cos_1d = vec![0.0; l];
    let mut sin_1d = vec![0.0; l];
    let mut cos_mid = vec![0.0; l];
    let mut sin_mid = vec![0.0; l];
    for i in 0..l {
        let th = ((i as f64) + 0.5) * step;
        cos_1d[i] = th.cos();
        sin_1d[i] = th.sin();
        let th_m = ((i as f64) + 1.0) * step;
        cos_mid[i] = th_m.cos();
        sin_mid[i] = th_m.sin();
    }

    let n_threads = threads.min(l).max(1);
    let partials: Vec<Vec<(f64, f64, f64)>> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for tid in 0..n_threads {
            let start = (tid * l) / n_threads;
            let end = ((tid + 1) * l) / n_threads;
            let cos_ref = &cos_1d;
            let sin_ref = &sin_1d;
            let cos_m_ref = &cos_mid;
            let sin_m_ref = &sin_mid;
            handles.push(s.spawn(move || {
                let mut acc_vp = vec![0.0; n_m];
                let mut acc_w0 = vec![0.0; n_m];
                let mut acc_wt = vec![0.0; n_m];

                for i0 in start..end {
                    let i0_next = (i0 + 1) % l;
                    let c0 = cos_ref[i0];
                    let s0 = sin_ref[i0];
                    let c0n = cos_ref[i0_next];
                    let s0n = sin_ref[i0_next];
                    let c0m = cos_m_ref[i0];
                    let s0m = sin_m_ref[i0];

                    let v0 = Cliff5 {
                        s: r_w * s0,
                        v: [c0, 0.0, 0.0, 0.0],
                    };
                    let v00 = Cliff5 {
                        s: r_w * c0,
                        v: [-s0, 0.0, 0.0, 0.0],
                    };
                    let v0_mid = Cliff5 {
                        s: r_w * s0m,
                        v: [c0m, 0.0, 0.0, 0.0],
                    };

                    for i1 in 0..l {
                        let c1 = cos_ref[i1];
                        let s1 = sin_ref[i1];
                        let m1 = r_w * s1;
                        let m11 = r_w * c1;

                        for i2 in 0..l {
                            let c2 = cos_ref[i2];
                            let s2 = sin_ref[i2];
                            let w012 = r_w * ((1.0 - c0) + (1.0 - c1) + (1.0 - c2));
                            let w012_n = r_w * ((1.0 - c0n) + (1.0 - c1) + (1.0 - c2));
                            let s_sq_012 = s0 * s0 + s1 * s1 + s2 * s2;
                            let sn_sq_012 = s0n * s0n + s1 * s1 + s2 * s2;

                            for i3 in 0..l {
                                let c3 = cos_ref[i3];
                                let s3 = sin_ref[i3];
                                let w = w012 + r_w * (1.0 - c3);
                                let wn = w012_n + r_w * (1.0 - c3);
                                let s_sq = s_sq_012 + s3 * s3;
                                let sn_sq = sn_sq_012 + s3 * s3;

                                for k in 0..n_m {
                                    let m_val = masses[k] + w;
                                    let denom = m_val * m_val + s_sq;
                                    let g = 1.0 / denom;
                                    let g2 = g * g;

                                    // On Z^4, d/dp_1(s_1) = c_1, d^2/dp_1^2(s_1) = -s_1, other s_mu independent of p_1
                                    let d_den1 = 2.0 * (m_val * m1 + s1 * c1);
                                    let d_den11 =
                                        2.0 * (m1 * m1 + m_val * m11 + c1 * c1 - s1 * s1);
                                    let g1 = -d_den1 * g2;
                                    let g11 = (2.0 * d_den1 * d_den1 * g - d_den11) * g2;

                                    let prop = Cliff5 {
                                        s: m_val * g,
                                        v: [-s0 * g, -s1 * g, -s2 * g, -s3 * g],
                                    };
                                    let prop1 = Cliff5 {
                                        s: m1 * g + m_val * g1,
                                        v: [
                                            -s0 * g1,
                                            -(c1 * g + s1 * g1),
                                            -s2 * g1,
                                            -s3 * g1,
                                        ],
                                    };
                                    let prop11 = Cliff5 {
                                        s: m11 * g + 2.0 * m1 * g1 + m_val * g11,
                                        v: [
                                            -s0 * g11,
                                            -(-s1 * g + 2.0 * c1 * g1 + s1 * g11),
                                            -s2 * g11,
                                            -s3 * g11,
                                        ],
                                    };

                                    let tr_vp = cliff5_tr4(prop11, v0, prop, v0)
                                        - cliff5_tr4(prop1, v0, prop1, v0);
                                    acc_vp[k] += tr_vp;

                                    let tr_w0 = -cliff5_tr2(prop, v00)
                                        + cliff5_tr4(prop, v0, prop, v0);
                                    acc_w0[k] += tr_w0;

                                    let mn_val = masses[k] + wn;
                                    let gn = 1.0 / (mn_val * mn_val + sn_sq);
                                    let prop_n = Cliff5 {
                                        s: mn_val * gn,
                                        v: [-s0n * gn, -s1 * gn, -s2 * gn, -s3 * gn],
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
        let pi_dirac = 0.25 * inv_l4 * out[k].0;
        let i_fermion = 12.0 * PI * PI * pi_dirac;
        let ward_k0 = (inv_l4 * out[k].1).abs();
        let ward_wt = (inv_l4 * out[k].2).abs();
        out[k] = (i_fermion, ward_k0, ward_wt);
    }
    out
}

fn richardson_2pt_inv_l2(l1: usize, y1: f64, l2: usize, y2: f64) -> f64 {
    let x1 = 1.0 / ((l1 * l1) as f64);
    let x2 = 1.0 / ((l2 * l2) as f64);
    (x2 * y1 - x1 * y2) / (x2 - x1)
}

fn richardson_3pt_inv_l2(l1: usize, y1: f64, l2: usize, y2: f64, l3: usize, y3: f64) -> f64 {
    let x1 = 1.0 / ((l1 * l1) as f64);
    let x2 = 1.0 / ((l2 * l2) as f64);
    let x3 = 1.0 / ((l3 * l3) as f64);
    let w1 = (x2 * x3) / ((x1 - x2) * (x1 - x3));
    let w2 = (x1 * x3) / ((x2 - x1) * (x2 - x3));
    let w3 = (x1 * x2) / ((x3 - x1) * (x3 - x2));
    w1 * y1 + w2 * y2 + w3 * y3
}

struct LatticeBzRow {
    l: usize,
    ma: f64,
    i_d4_wilson: f64,
    i_z4_wilson: f64,
    c_d4_wilson: f64,
    c_z4_wilson: f64,
    delta_d4_minus_z4_inv_g0: f64,
    ward_d4_wt_err: f64,
    ward_z4_wt_err: f64,
    i_d4_naive: f64,
    i_z4_naive: f64,
}

// 2-loop SM RGE: (alpha_1^{-1}, alpha_2^{-1}, alpha_3^{-1}, y_t, y_b, y_tau, y_c, y_s, y_mu, y_u, y_d, y_e)
// Integrated cleanly with 4th-order Runge-Kutta in t = ln(mu / M_Z).
#[derive(Clone, Copy)]
struct SmRgState {
    a_inv: [f64; 3],
    yt: f64,
    yb: f64,
    ytau: f64,
    yc: f64,
    ys: f64,
    ymu: f64,
    yu: f64,
    yd: f64,
    ye: f64,
}

fn sm_2loop_rhs(st: SmRgState, frozen_a: [bool; 3]) -> SmRgState {
    let b = [41.0 / 10.0, -19.0 / 6.0, -7.0];
    let big_b = [
        [199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0],
        [9.0 / 10.0, 35.0 / 6.0, 12.0],
        [11.0 / 10.0, 9.0 / 2.0, -26.0],
    ];
    let d_yuk_u = [17.0 / 10.0, 3.0 / 2.0, 2.0];
    let d_yuk_d = [1.0 / 2.0, 3.0 / 2.0, 2.0];
    let d_yuk_e = [3.0 / 2.0, 3.0 / 2.0, 0.0];

    let alpha = [
        if frozen_a[0] { 0.0 } else { 1.0 / st.a_inv[0] },
        if frozen_a[1] { 0.0 } else { 1.0 / st.a_inv[1] },
        if frozen_a[2] { 0.0 } else { 1.0 / st.a_inv[2] },
    ];
    let g1_sq = 4.0 * PI * alpha[0];
    let g2_sq = 4.0 * PI * alpha[1];
    let g3_sq = 4.0 * PI * alpha[2];

    let tr_u = st.yt * st.yt + st.yc * st.yc + st.yu * st.yu;
    let tr_d = st.yb * st.yb + st.ys * st.ys + st.yd * st.yd;
    let tr_e = st.ytau * st.ytau + st.ymu * st.ymu + st.ye * st.ye;
    let t_yuk = 3.0 * tr_u + 3.0 * tr_d + tr_e;

    let mut da = [0.0; 3];
    for i in 0..3 {
        if frozen_a[i] {
            da[i] = 0.0;
            continue;
        }
        let mut two_loop = 0.0;
        for j in 0..3 {
            two_loop += big_b[i][j] * alpha[j];
        }
        let yuk_shift = d_yuk_u[i] * tr_u + d_yuk_d[i] * tr_d + d_yuk_e[i] * tr_e;
        da[i] = -b[i] / (2.0 * PI) - two_loop / (8.0 * PI * PI)
            + yuk_shift / (32.0 * PI * PI * PI);
    }

    // 1-loop SM Yukawa beta functions + leading 2-loop QCD/top correction
    let k1 = 1.0 / (16.0 * PI * PI);
    let k2 = k1 * k1;
    let gamma_u_base =
        t_yuk - (17.0 / 20.0) * g1_sq - (9.0 / 4.0) * g2_sq - 8.0 * g3_sq;
    let gamma_d_base =
        t_yuk - (1.0 / 4.0) * g1_sq - (9.0 / 4.0) * g2_sq - 8.0 * g3_sq;
    let gamma_e_base = t_yuk - (9.0 / 4.0) * g1_sq - (9.0 / 4.0) * g2_sq;

    let dyu = |y: f64, is_top: bool| -> f64 {
        let diag = if is_top { y * y } else { 0.0 };
        let y2_corr = -108.0 * g3_sq * g3_sq + 36.0 * g3_sq * diag - 12.0 * diag * diag;
        let one_loop = 1.5 * (y * y - if is_top { st.yb * st.yb } else { 0.0 }) + gamma_u_base;
        y * (k1 * one_loop + k2 * y2_corr)
    };
    let dyd = |y: f64, is_bot: bool| -> f64 {
        let top_mix = if is_bot { st.yt * st.yt } else { 0.0 };
        let y2_corr = -108.0 * g3_sq * g3_sq;
        let one_loop = 1.5 * (y * y - top_mix) + gamma_d_base;
        y * (k1 * one_loop + k2 * y2_corr)
    };
    let dye = |y: f64| -> f64 {
        let one_loop = 1.5 * y * y + gamma_e_base;
        y * (k1 * one_loop)
    };

    SmRgState {
        a_inv: da,
        yt: dyu(st.yt, true),
        yb: dyd(st.yb, true),
        ytau: dye(st.ytau),
        yc: dyu(st.yc, false),
        ys: dyd(st.ys, false),
        ymu: dye(st.ymu),
        yu: dyu(st.yu, false),
        yd: dyd(st.yd, false),
        ye: dye(st.ye),
    }
}

fn add_sm_state(a: SmRgState, b: SmRgState, h: f64) -> SmRgState {
    SmRgState {
        a_inv: [
            a.a_inv[0] + h * b.a_inv[0],
            a.a_inv[1] + h * b.a_inv[1],
            a.a_inv[2] + h * b.a_inv[2],
        ],
        yt: a.yt + h * b.yt,
        yb: a.yb + h * b.yb,
        ytau: a.ytau + h * b.ytau,
        yc: a.yc + h * b.yc,
        ys: a.ys + h * b.ys,
        ymu: a.ymu + h * b.ymu,
        yu: a.yu + h * b.yu,
        yd: a.yd + h * b.yd,
        ye: a.ye + h * b.ye,
    }
}

fn evolve_sm_2loop(
    init: SmRgState,
    t0: f64,
    t1: f64,
    steps: usize,
) -> (SmRgState, [bool; 3]) {
    let h = (t1 - t0) / (steps as f64);
    let mut st = init;
    let mut hit_pole = [st.a_inv[0] <= 0.5, st.a_inv[1] <= 0.5, st.a_inv[2] <= 0.5];
    for _ in 0..steps {
        for i in 0..3 {
            if st.a_inv[i] <= 0.5 {
                hit_pole[i] = true;
            }
        }
        let k1 = sm_2loop_rhs(st, hit_pole);
        let k2 = sm_2loop_rhs(add_sm_state(st, k1, 0.5 * h), hit_pole);
        let k3 = sm_2loop_rhs(add_sm_state(st, k2, 0.5 * h), hit_pole);
        let k4 = sm_2loop_rhs(add_sm_state(st, k3, h), hit_pole);
        let comb = SmRgState {
            a_inv: [
                (k1.a_inv[0] + 2.0 * k2.a_inv[0] + 2.0 * k3.a_inv[0] + k4.a_inv[0]) / 6.0,
                (k1.a_inv[1] + 2.0 * k2.a_inv[1] + 2.0 * k3.a_inv[1] + k4.a_inv[1]) / 6.0,
                (k1.a_inv[2] + 2.0 * k2.a_inv[2] + 2.0 * k3.a_inv[2] + k4.a_inv[2]) / 6.0,
            ],
            yt: (k1.yt + 2.0 * k2.yt + 2.0 * k3.yt + k4.yt) / 6.0,
            yb: (k1.yb + 2.0 * k2.yb + 2.0 * k3.yb + k4.yb) / 6.0,
            ytau: (k1.ytau + 2.0 * k2.ytau + 2.0 * k3.ytau + k4.ytau) / 6.0,
            yc: (k1.yc + 2.0 * k2.yc + 2.0 * k3.yc + k4.yc) / 6.0,
            ys: (k1.ys + 2.0 * k2.ys + 2.0 * k3.ys + k4.ys) / 6.0,
            ymu: (k1.ymu + 2.0 * k2.ymu + 2.0 * k3.ymu + k4.ymu) / 6.0,
            yu: (k1.yu + 2.0 * k2.yu + 2.0 * k3.yu + k4.yu) / 6.0,
            yd: (k1.yd + 2.0 * k2.yd + 2.0 * k3.yd + k4.yd) / 6.0,
            ye: (k1.ye + 2.0 * k2.ye + 2.0 * k3.ye + k4.ye) / 6.0,
        };
        st = add_sm_state(st, comb, h);
    }
    (st, hit_pole)
}

fn pdg_mz_state() -> SmRgState {
    let norm = SQRT_2 / (V_EW_GEV * 1000.0); // MeV -> Yukawa y_f = sqrt(2) m_f / v
    SmRgState {
        a_inv: pdg_alpha_inv_mz(),
        yt: 171700.0 * norm,
        yb: 2890.0 * norm,
        ytau: 1728.56 * norm,
        yc: 619.0 * norm,
        ys: 55.0 * norm,
        ymu: 101.766 * norm,
        yu: 1.27 * norm,
        yd: 2.90 * norm,
        ye: 0.48307 * norm,
    }
}

struct InducedScenarioRow {
    name: &'static str,
    k_star: usize,
    lambda_uv_gev: f64,
    log_lambda_over_mew: f64,
    alpha_ind_inv_at_mgut: f64,
    alpha_em_inv_at_mz: Option<f64>,
    sin2_theta_w_at_mz: Option<f64>,
    alpha_s_at_mz: Option<f64>,
    hit_nonperturbative_pole: bool,
    rel_err_alpha_em_pct: Option<f64>,
    rel_err_sin2_w_pct: Option<f64>,
    rel_err_alpha_s_pct: Option<f64>,
    n16_weyl_req_no_gauge: f64,
    n16_weyl_req_with_so10_gauge: f64,
}

struct Part1Result {
    spin10_dynkin: Spin10DynkinReport,
    lattice_bz_rows: Vec<LatticeBzRow>,
    c_fermion_d4_ma025_inf_vol: f64,
    c_fermion_z4_ma025_inf_vol: f64,
    delta_d4_minus_z4_ma025_inv_g0: f64,
    delta_d4_minus_z4_ma025_alpha_inv_16weyl: f64,
    d4_naive_doubler_slope: f64,
    z4_naive_doubler_slope: f64,
    d4_wilson_slope: f64,
    z4_wilson_slope: f64,
    lambda_3434: f64,
    k20_log_lambda_over_mew: f64,
    k20_lambda_uv_mew_v_gev: f64,
    k20_lambda_uv_mew_mz_gev: f64,
    pdg_alpha_123_inv_mz: [f64; 3],
    sm_alpha_12_meet_gev: f64,
    sm_alpha_12_inv_meet: f64,
    sm_alpha_3_inv_at_meet: f64,
    sm_gut_triangle_mismatch_inv: f64,
    rk4_rg_step_halving_err: f64,
    induced_scenarios: Vec<InducedScenarioRow>,
    d_alpha_em_inv_d_ln_lambda_3gen: f64,
    threshold_2x_shift_alpha_em_inv: f64,
    threshold_2x_shift_sigma: f64,
    elapsed_ms: f64,
}

fn run_part1(cfg: &ConfigWrapper) -> Part1Result {
    let t0 = Instant::now();
    let spin10_dynkin = audit_spin10_dynkin();

    let ls: Vec<usize> = match cfg.mode {
        RunMode::Smoke => vec![12, 16],
        RunMode::Full => vec![12, 16, 24, 32],
    };
    let masses = [0.25_f64, 0.50, 1.00];
    let mut lattice_bz_rows = Vec::new();
    let mut d4_by_l = Vec::new();
    let mut z4_by_l = Vec::new();

    for &l in &ls {
        let d4_w = eval_d4_fermion_vp(l, 1.0, &masses, cfg.threads);
        let z4_w = eval_z4_fermion_vp(l, 1.0, &masses, cfg.threads);
        let d4_n = eval_d4_fermion_vp(l, 0.0, &masses, cfg.threads);
        let z4_n = eval_z4_fermion_vp(l, 0.0, &masses, cfg.threads);
        for idx in 0..masses.len() {
            let ma = masses[idx];
            let c_d4 = d4_w[idx].0 + 2.0 * ma.ln();
            let c_z4 = z4_w[idx].0 + 2.0 * ma.ln();
            // For 1 Dirac fermion, Delta(1/g_0^2) = I_fermion / (12 pi^2) => scheme shift in 1/g_0^2 per T(R)=1 Dirac
            let delta_inv_g0 = (c_d4 - c_z4) / (12.0 * PI * PI);
            lattice_bz_rows.push(LatticeBzRow {
                l,
                ma,
                i_d4_wilson: d4_w[idx].0,
                i_z4_wilson: z4_w[idx].0,
                c_d4_wilson: c_d4,
                c_z4_wilson: c_z4,
                delta_d4_minus_z4_inv_g0: delta_inv_g0,
                ward_d4_wt_err: d4_w[idx].2,
                ward_z4_wt_err: z4_w[idx].2,
                i_d4_naive: d4_n[idx].0,
                i_z4_naive: z4_n[idx].0,
            });
        }
        d4_by_l.push((l, d4_w, d4_n));
        z4_by_l.push((l, z4_w, z4_n));
    }

    // Finite-mass (ma = 0.25) infinite-volume L -> infinity Richardson extrapolation at fixed ma
    // (retains O((ma)^2 ln ma) lattice-spacing offset relative to the strict ma -> 0 continuum limit)
    let idx_ma05 = 1usize; // ma = 0.50
    let idx_ma025 = 0usize; // ma = 0.25
    let n_ls = ls.len();
    let c_d4_rich = if n_ls >= 3 {
        let a = n_ls - 3;
        richardson_3pt_inv_l2(
            d4_by_l[a].0,
            d4_by_l[a].1[idx_ma025].0 + 2.0 * masses[idx_ma025].ln(),
            d4_by_l[a + 1].0,
            d4_by_l[a + 1].1[idx_ma025].0 + 2.0 * masses[idx_ma025].ln(),
            d4_by_l[a + 2].0,
            d4_by_l[a + 2].1[idx_ma025].0 + 2.0 * masses[idx_ma025].ln(),
        )
    } else {
        richardson_2pt_inv_l2(
            d4_by_l[0].0,
            d4_by_l[0].1[idx_ma05].0 + 2.0 * masses[idx_ma05].ln(),
            d4_by_l[1].0,
            d4_by_l[1].1[idx_ma05].0 + 2.0 * masses[idx_ma05].ln(),
        )
    };
    let c_z4_rich = if n_ls >= 3 {
        let a = n_ls - 3;
        richardson_3pt_inv_l2(
            z4_by_l[a].0,
            z4_by_l[a].1[idx_ma025].0 + 2.0 * masses[idx_ma025].ln(),
            z4_by_l[a + 1].0,
            z4_by_l[a + 1].1[idx_ma025].0 + 2.0 * masses[idx_ma025].ln(),
            z4_by_l[a + 2].0,
            z4_by_l[a + 2].1[idx_ma025].0 + 2.0 * masses[idx_ma025].ln(),
        )
    } else {
        richardson_2pt_inv_l2(
            z4_by_l[0].0,
            z4_by_l[0].1[idx_ma05].0 + 2.0 * masses[idx_ma05].ln(),
            z4_by_l[1].0,
            z4_by_l[1].1[idx_ma05].0 + 2.0 * masses[idx_ma05].ln(),
        )
    };
    let delta_inv_g0 = (c_d4_rich - c_z4_rich) / (12.0 * PI * PI);
    // For 1 Weyl 16 (T=2, factor 1/2 for Weyl vs Dirac), alpha^{-1} shift = 4 pi * (1/2) * T(16) * delta_inv_g0 = 4 pi delta_inv_g0
    let delta_alpha_inv_16 = 4.0 * PI * delta_inv_g0;

    // Verify slopes dI / d(ln ma) on finest L between ma=0.25 and ma=0.50:
    // Wilson: ~ -2.0 (1 surviving Dirac fermion), D_4 naive: ~ -65.26 (40 principal {0, pi, +/-pi/2}^4
    // doublers + 32 pi/3-star cones), Z^4 naive: ~ -32.91 (16 doublers)
    let finest_d4 = d4_by_l.last().unwrap();
    let finest_z4 = z4_by_l.last().unwrap();
    let d_ln = (masses[idx_ma05] / masses[idx_ma025]).ln();
    let d4_wilson_slope = (finest_d4.1[idx_ma05].0 - finest_d4.1[idx_ma025].0) / d_ln;
    let z4_wilson_slope = (finest_z4.1[idx_ma05].0 - finest_z4.1[idx_ma025].0) / d_ln;
    let d4_naive_doubler_slope = (finest_d4.2[idx_ma05].0 - finest_d4.2[idx_ma025].0) / d_ln;
    let z4_naive_doubler_slope = (finest_z4.2[idx_ma05].0 - finest_z4.2[idx_ma025].0) / d_ln;

    // Scale hierarchy & SM 2-loop RG
    let lambda_3434 = 3.0 + 2.0 * SQRT_2;
    let k20_log_lambda_over_mew = 20.0 * lambda_3434.ln();
    let k20_uv_v = V_EW_GEV * lambda_3434.powi(20);
    let k20_uv_mz = M_Z_GEV * lambda_3434.powi(20);

    // RK4 step-halving verification on SM RG from M_Z to M_GUT = 2e16 GeV
    let t_gut = (2.0e16_f64 / M_Z_GEV).ln();
    let mz_st = pdg_mz_state();
    let (gut_400, _) = evolve_sm_2loop(mz_st, 0.0, t_gut, 400);
    let (gut_800, _) = evolve_sm_2loop(mz_st, 0.0, t_gut, 800);
    let rk4_err = (gut_400.a_inv[0] - gut_800.a_inv[0])
        .abs()
        .max((gut_400.a_inv[1] - gut_800.a_inv[1]).abs())
        .max((gut_400.a_inv[2] - gut_800.a_inv[2]).abs());

    // Exact alpha_1 = alpha_2 meeting in pure 2-loop SM
    let mut lo = 10.0_f64;
    let mut hi = 40.0_f64;
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        let (st_m, _) = evolve_sm_2loop(mz_st, 0.0, mid, 400);
        if st_m.a_inv[0] > st_m.a_inv[1] {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let t_meet = 0.5 * (lo + hi);
    let (st_meet, _) = evolve_sm_2loop(mz_st, 0.0, t_meet, 800);
    let sm_alpha_12_meet_gev = M_Z_GEV * t_meet.exp();
    let sm_alpha_12_inv_meet = 0.5 * (st_meet.a_inv[0] + st_meet.a_inv[1]);
    let sm_alpha_3_inv_at_meet = st_meet.a_inv[2];
    let sm_gut_triangle_mismatch_inv = (sm_alpha_12_inv_meet - sm_alpha_3_inv_at_meet).abs();

    // Test honest induced coupling scenarios across k_* in {19, 20, 21}
    let b_3gen = spin10_dynkin.b_3gen_matter; // 4.0
    let mut scenarios = Vec::new();
    let m_gut_ref = 2.0e16_f64;
    let target_a_gut_inv = 0.5 * (gut_800.a_inv[0] + gut_800.a_inv[1]); // ~45.0 at 2e16 GeV

    for &k_star in &[19usize, 20, 21] {
        let lam_uv = V_EW_GEV * lambda_3434.powi(k_star as i32);
        let log_uv_mew = (k_star as f64) * lambda_3434.ln();
        let t_uv_mz = (lam_uv / M_Z_GEV).ln();
        let t_uv_mgut = (lam_uv / m_gut_ref).ln();

        // (A) Pure 3-gen matter-induced directly from Lambda_UV to M_Z (no gauge self-loops)
        let a_ind_mgut = (b_3gen / (2.0 * PI)) * t_uv_mgut;
        let a_ind_mz_pure = (b_3gen / (2.0 * PI)) * t_uv_mz;
        let a_em_inv_pure = (8.0 / 3.0) * a_ind_mz_pure;
        let b_req_no_gauge = (2.0 * PI * target_a_gut_inv) / t_uv_mgut.max(1e-6);
        let n16_req_no_gauge = b_req_no_gauge / spin10_dynkin.b_weyl16_per_gen;
        let n16_req_with_gauge =
            (b_req_no_gauge - spin10_dynkin.so10_b_gauge) / spin10_dynkin.b_weyl16_per_gen;

        scenarios.push(InducedScenarioRow {
            name: match k_star {
                19 => "pure_3gen_matter_no_gauge_k19",
                20 => "pure_3gen_matter_no_gauge_k20",
                _ => "pure_3gen_matter_no_gauge_k21",
            },
            k_star,
            lambda_uv_gev: lam_uv,
            log_lambda_over_mew: log_uv_mew,
            alpha_ind_inv_at_mgut: a_ind_mgut,
            alpha_em_inv_at_mz: Some(a_em_inv_pure),
            sin2_theta_w_at_mz: Some(3.0 / 8.0),
            alpha_s_at_mz: Some(1.0 / a_ind_mz_pure),
            hit_nonperturbative_pole: false,
            rel_err_alpha_em_pct: Some(
                100.0 * (a_em_inv_pure - ALPHA_EM_INV_MZ_PDG).abs() / ALPHA_EM_INV_MZ_PDG,
            ),
            rel_err_sin2_w_pct: Some(
                100.0 * (0.375 - SIN2_THETA_W_MZ_PDG).abs() / SIN2_THETA_W_MZ_PDG,
            ),
            rel_err_alpha_s_pct: Some(
                100.0 * ((1.0 / a_ind_mz_pure) - ALPHA_S_MZ_PDG).abs() / ALPHA_S_MZ_PDG,
            ),
            n16_weyl_req_no_gauge: n16_req_no_gauge,
            n16_weyl_req_with_so10_gauge: n16_req_with_gauge,
        });
    }

    // (B) 3-gen matter induces alpha_ind^{-1}(M_GUT) on [M_GUT, Lambda_UV(k=20)], then 2-loop SM runs down
    {
        let lam_uv = k20_uv_v;
        let t_uv_mgut = (lam_uv / m_gut_ref).ln();
        let a_ind_mgut = (b_3gen / (2.0 * PI)) * t_uv_mgut;
        let init_gut = SmRgState {
            a_inv: [a_ind_mgut, a_ind_mgut, a_ind_mgut],
            yt: gut_800.yt,
            yb: gut_800.yb,
            ytau: gut_800.ytau,
            yc: gut_800.yc,
            ys: gut_800.ys,
            ymu: gut_800.ymu,
            yu: gut_800.yu,
            yd: gut_800.yd,
            ye: gut_800.ye,
        };
        let (st_mz, pole) = evolve_sm_2loop(init_gut, t_gut, 0.0, 800);
        let hit_pole = pole[0] || pole[1] || pole[2];
        let b_req = (2.0 * PI * target_a_gut_inv) / t_uv_mgut;
        scenarios.push(InducedScenarioRow {
            name: "3gen_induced_to_mgut_then_2loop_sm_k20",
            k_star: 20,
            lambda_uv_gev: lam_uv,
            log_lambda_over_mew: k20_log_lambda_over_mew,
            alpha_ind_inv_at_mgut: a_ind_mgut,
            alpha_em_inv_at_mz: if hit_pole {
                None
            } else {
                Some((5.0 / 3.0) * st_mz.a_inv[0] + st_mz.a_inv[1])
            },
            sin2_theta_w_at_mz: None,
            alpha_s_at_mz: None,
            hit_nonperturbative_pole: hit_pole,
            rel_err_alpha_em_pct: None,
            rel_err_sin2_w_pct: None,
            rel_err_alpha_s_pct: None,
            n16_weyl_req_no_gauge: b_req / spin10_dynkin.b_weyl16_per_gen,
            n16_weyl_req_with_so10_gauge: (b_req - spin10_dynkin.so10_b_gauge)
                / spin10_dynkin.b_weyl16_per_gen,
        });
    }

    // (C) Matched UV multiplicity benchmark: N_16_eff heavy chiral 16s on [M_GUT, Lambda_UV(k=20)]
    // Wait: find exact integer N_16 matching alpha_EM^{-1}(M_Z) closest via 2-loop SM running from M_GUT = 2e16 GeV
    {
        let lam_uv = k20_uv_v;
        let t_uv_mgut = (lam_uv / m_gut_ref).ln();
        let b_req = (2.0 * PI * target_a_gut_inv) / t_uv_mgut;
        let n16_exact_no_g = b_req / spin10_dynkin.b_weyl16_per_gen;
        let n16_int = n16_exact_no_g.round() as usize;
        let a_gut_int = ((n16_int as f64) * spin10_dynkin.b_weyl16_per_gen / (2.0 * PI)) * t_uv_mgut;
        let init_gut = SmRgState {
            a_inv: [a_gut_int, a_gut_int, a_gut_int],
            yt: gut_800.yt,
            yb: gut_800.yb,
            ytau: gut_800.ytau,
            yc: gut_800.yc,
            ys: gut_800.ys,
            ymu: gut_800.ymu,
            yu: gut_800.yu,
            yd: gut_800.yd,
            ye: gut_800.ye,
        };
        let (st_mz, pole) = evolve_sm_2loop(init_gut, t_gut, 0.0, 800);
        let hit_pole = pole[0] || pole[1] || pole[2];
        let a_em_inv = (5.0 / 3.0) * st_mz.a_inv[0] + st_mz.a_inv[1];
        let s2w = st_mz.a_inv[1] / a_em_inv;
        let a_s = 1.0 / st_mz.a_inv[2];
        scenarios.push(InducedScenarioRow {
            name: "matched_heavy_multiplicity_2loop_sm_k20",
            k_star: 20,
            lambda_uv_gev: lam_uv,
            log_lambda_over_mew: k20_log_lambda_over_mew,
            alpha_ind_inv_at_mgut: a_gut_int,
            alpha_em_inv_at_mz: Some(a_em_inv),
            sin2_theta_w_at_mz: Some(s2w),
            alpha_s_at_mz: Some(a_s),
            hit_nonperturbative_pole: hit_pole,
            rel_err_alpha_em_pct: Some(
                100.0 * (a_em_inv - ALPHA_EM_INV_MZ_PDG).abs() / ALPHA_EM_INV_MZ_PDG,
            ),
            rel_err_sin2_w_pct: Some(100.0 * (s2w - SIN2_THETA_W_MZ_PDG).abs() / SIN2_THETA_W_MZ_PDG),
            rel_err_alpha_s_pct: Some(100.0 * (a_s - ALPHA_S_MZ_PDG).abs() / ALPHA_S_MZ_PDG),
            n16_weyl_req_no_gauge: n16_exact_no_g,
            n16_weyl_req_with_so10_gauge: (b_req - spin10_dynkin.so10_b_gauge)
                / spin10_dynkin.b_weyl16_per_gen,
        });
    }

    // (D) Exact Spin(10) 45-triplet intermediate threshold unification + heavy N_16 multiplicity at k_*=20
    {
        // Split RK4 cleanly at t_th so a_inv(t_u) is C^infinity in t_th (no grid-quantized jumps)
        let evolve_segment = |st: SmRgState, t_a: f64, t_b: f64, triplet_on: bool, steps: usize| -> SmRgState {
            if (t_b - t_a).abs() < 1e-15 || steps == 0 {
                return st;
            }
            let h = (t_b - t_a) / (steps as f64);
            let mut cur = st;
            for _ in 0..steps {
                let step_rhs = |x: SmRgState| -> SmRgState {
                    let mut r = sm_2loop_rhs(x, [false, false, false]);
                    if triplet_on {
                        let a2 = 1.0 / x.a_inv[1];
                        r.a_inv[1] -= (4.0 / 3.0) / (2.0 * PI) + (64.0 / 3.0) * a2 / (8.0 * PI * PI);
                    }
                    r
                };
                let k1 = step_rhs(cur);
                let k2 = step_rhs(add_sm_state(cur, k1, 0.5 * h));
                let k3 = step_rhs(add_sm_state(cur, k2, 0.5 * h));
                let k4 = step_rhs(add_sm_state(cur, k3, h));
                let comb = SmRgState {
                    a_inv: [
                        (k1.a_inv[0] + 2.0 * k2.a_inv[0] + 2.0 * k3.a_inv[0] + k4.a_inv[0]) / 6.0,
                        (k1.a_inv[1] + 2.0 * k2.a_inv[1] + 2.0 * k3.a_inv[1] + k4.a_inv[1]) / 6.0,
                        (k1.a_inv[2] + 2.0 * k2.a_inv[2] + 2.0 * k3.a_inv[2] + k4.a_inv[2]) / 6.0,
                    ],
                    yt: (k1.yt + 2.0 * k2.yt + 2.0 * k3.yt + k4.yt) / 6.0,
                    yb: (k1.yb + 2.0 * k2.yb + 2.0 * k3.yb + k4.yb) / 6.0,
                    ytau: (k1.ytau + 2.0 * k2.ytau + 2.0 * k3.ytau + k4.ytau) / 6.0,
                    yc: (k1.yc + 2.0 * k2.yc + 2.0 * k3.yc + k4.yc) / 6.0,
                    ys: (k1.ys + 2.0 * k2.ys + 2.0 * k3.ys + k4.ys) / 6.0,
                    ymu: (k1.ymu + 2.0 * k2.ymu + 2.0 * k3.ymu + k4.ymu) / 6.0,
                    yu: (k1.yu + 2.0 * k2.yu + 2.0 * k3.yu + k4.yu) / 6.0,
                    yd: (k1.yd + 2.0 * k2.yd + 2.0 * k3.yd + k4.yd) / 6.0,
                    ye: (k1.ye + 2.0 * k2.ye + 2.0 * k3.ye + k4.ye) / 6.0,
                };
                cur = add_sm_state(cur, comb, h);
            }
            cur
        };

        let evolve_with_triplet = |st: SmRgState, t_start: f64, t_end: f64, t_th: f64, steps: usize| -> SmRgState {
            let total = (t_end - t_start).abs().max(1e-12);
            let lo_t = t_start.min(t_end);
            let hi_t = t_start.max(t_end);
            if t_th <= lo_t {
                evolve_segment(st, t_start, t_end, true, steps)
            } else if t_th >= hi_t {
                evolve_segment(st, t_start, t_end, false, steps)
            } else {
                let n1 = (((t_th - t_start).abs() / total) * (steps as f64)).round().max(1.0) as usize;
                let n2 = steps.saturating_sub(n1).max(1);
                let mid = evolve_segment(st, t_start, t_th, t_start >= t_th, n1);
                evolve_segment(mid, t_th, t_end, t_end >= t_th, n2)
            }
        };

        // Find t_thresh so a_1 = a_2 = a_3 simultaneously
        let find_t_13_eq = |t_th: f64| -> (f64, SmRgState) {
            let mut l_t = 20.0_f64;
            let mut h_t = 38.0_f64;
            for _ in 0..45 {
                let m_t = 0.5 * (l_t + h_t);
                let s_m = evolve_with_triplet(mz_st, 0.0, m_t, t_th, 300);
                if s_m.a_inv[0] > s_m.a_inv[2] {
                    l_t = m_t;
                } else {
                    h_t = m_t;
                }
            }
            let t_u = 0.5 * (l_t + h_t);
            (t_u, evolve_with_triplet(mz_st, 0.0, t_u, t_th, 600))
        };

        let mut th_lo = 5.0_f64;
        let mut th_hi = 30.0_f64;
        for _ in 0..45 {
            let th_m = 0.5 * (th_lo + th_hi);
            let (_, s_u) = find_t_13_eq(th_m);
            // Since SU(2)_L triplet reduces b_2 asymptotic-freedom slope above t_th,
            // raising t_th delays the slowdown and strictly increases a_2^-1(t_u) - a_1^-1(t_u)
            if s_u.a_inv[1] > s_u.a_inv[0] {
                th_hi = th_m;
            } else {
                th_lo = th_m;
            }
        }
        let th_opt = 0.5 * (th_lo + th_hi);
        let (t_unif, s_unif) = find_t_13_eq(th_opt);
        assert!(
            (s_unif.a_inv[1] - s_unif.a_inv[0]).abs() < 1e-6
                && (s_unif.a_inv[0] - s_unif.a_inv[2]).abs() < 1e-6,
            "45-triplet three-coupling unification residual exceeded 1e-6: {:?}",
            s_unif.a_inv
        );
        let a_unif_inv = (s_unif.a_inv[0] + s_unif.a_inv[1] + s_unif.a_inv[2]) / 3.0;
        let m_unif = M_Z_GEV * t_unif.exp();
        let lam_uv = k20_uv_v;
        let t_uv_unif = (lam_uv / m_unif).ln().max(0.2);
        let b_req_unif = (2.0 * PI * a_unif_inv) / t_uv_unif;
        let n16_req_unif = b_req_unif / spin10_dynkin.b_weyl16_per_gen;
        let n16_int_unif = n16_req_unif.round();
        let a_ind_unif = (n16_int_unif * spin10_dynkin.b_weyl16_per_gen / (2.0 * PI)) * t_uv_unif;
        let init_u = SmRgState {
            a_inv: [a_ind_unif, a_ind_unif, a_ind_unif],
            yt: s_unif.yt,
            yb: s_unif.yb,
            ytau: s_unif.ytau,
            yc: s_unif.yc,
            ys: s_unif.ys,
            ymu: s_unif.ymu,
            yu: s_unif.yu,
            yd: s_unif.yd,
            ye: s_unif.ye,
        };
        let s_mz_back = evolve_with_triplet(init_u, t_unif, 0.0, th_opt, 800);
        let a_em_inv = (5.0 / 3.0) * s_mz_back.a_inv[0] + s_mz_back.a_inv[1];
        let s2w = s_mz_back.a_inv[1] / a_em_inv;
        let a_s = 1.0 / s_mz_back.a_inv[2];

        scenarios.push(InducedScenarioRow {
            name: "spin10_45triplet_unified_heavy_multiplicity_k20",
            k_star: 20,
            lambda_uv_gev: lam_uv,
            log_lambda_over_mew: k20_log_lambda_over_mew,
            alpha_ind_inv_at_mgut: a_ind_unif,
            alpha_em_inv_at_mz: Some(a_em_inv),
            sin2_theta_w_at_mz: Some(s2w),
            alpha_s_at_mz: Some(a_s),
            hit_nonperturbative_pole: false,
            rel_err_alpha_em_pct: Some(
                100.0 * (a_em_inv - ALPHA_EM_INV_MZ_PDG).abs() / ALPHA_EM_INV_MZ_PDG,
            ),
            rel_err_sin2_w_pct: Some(100.0 * (s2w - SIN2_THETA_W_MZ_PDG).abs() / SIN2_THETA_W_MZ_PDG),
            rel_err_alpha_s_pct: Some(100.0 * (a_s - ALPHA_S_MZ_PDG).abs() / ALPHA_S_MZ_PDG),
            n16_weyl_req_no_gauge: n16_req_unif,
            n16_weyl_req_with_so10_gauge: (b_req_unif - spin10_dynkin.so10_b_gauge)
                / spin10_dynkin.b_weyl16_per_gen,
        });
    }

    // Sensitivity of alpha_EM^{-1} to UV cutoff threshold factor (d alpha_EM^{-1} / d ln Lambda = (8/3) * (b/(2pi)))
    let d_alpha_em_inv_d_ln_lambda_3gen = (8.0 / 3.0) * (b_3gen / (2.0 * PI));
    let threshold_2x_shift = d_alpha_em_inv_d_ln_lambda_3gen * 2.0_f64.ln();
    let threshold_2x_sigma = threshold_2x_shift / ALPHA_EM_INV_MZ_SIGMA;

    Part1Result {
        spin10_dynkin,
        lattice_bz_rows,
        c_fermion_d4_ma025_inf_vol: c_d4_rich,
        c_fermion_z4_ma025_inf_vol: c_z4_rich,
        delta_d4_minus_z4_ma025_inv_g0: delta_inv_g0,
        delta_d4_minus_z4_ma025_alpha_inv_16weyl: delta_alpha_inv_16,
        d4_naive_doubler_slope,
        z4_naive_doubler_slope,
        d4_wilson_slope,
        z4_wilson_slope,
        lambda_3434,
        k20_log_lambda_over_mew,
        k20_lambda_uv_mew_v_gev: k20_uv_v,
        k20_lambda_uv_mew_mz_gev: k20_uv_mz,
        pdg_alpha_123_inv_mz: pdg_alpha_inv_mz(),
        sm_alpha_12_meet_gev,
        sm_alpha_12_inv_meet,
        sm_alpha_3_inv_at_meet,
        sm_gut_triangle_mismatch_inv,
        rk4_rg_step_halving_err: rk4_err,
        induced_scenarios: scenarios,
        d_alpha_em_inv_d_ln_lambda_3gen,
        threshold_2x_shift_alpha_em_inv: threshold_2x_shift,
        threshold_2x_shift_sigma: threshold_2x_sigma,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// PART 2: ZERO-CONTINUOUS-MODULI DISCRETE FLAVOR & MIXING ATLAS + LOOK-ELSEWHERE CONTROL
// =================================================================================================

struct FnFitSummary {
    scale_label: &'static str,
    model_label: &'static str,
    eps_used: f64,
    exponents_9: [usize; 9],
    clebsches_9: [f64; 9],
    obs_ratios_to_mt: [f64; 9],
    pred_ratios_to_mt: [f64; 9],
    rms_log_err: f64,
    max_rel_err_pct: f64,
    count_within_5pct: usize,
    count_within_20pct: usize,
}

struct LookElsewhereSummary {
    scale_label: &'static str,
    model_label: &'static str,
    n_grid: usize,
    eps_min: f64,
    eps_max: f64,
    eps_3434: f64,
    rms_log_err_3434: f64,
    grid_best_eps: f64,
    grid_best_rms_log_err: f64,
    grid_median_rms_log_err: f64,
    grid_worst_rms_log_err: f64,
    n_grid_better_or_equal: usize,
    percentile_better_than_grid: f64,
    beats_generic_95pct: bool,
}

struct GjTestSummary {
    scale_label: &'static str,
    mb_over_mtau_obs: f64,
    mb_over_mtau_gj: f64,
    mb_over_mtau_rel_err_pct: f64,
    mmu_over_ms_obs: f64,
    mmu_over_ms_gj: f64,
    mmu_over_ms_rel_err_pct: f64,
    me_over_md_obs: f64,
    me_over_md_gj: f64,
    me_over_md_rel_err_pct: f64,
    det_ratio_lepton_over_down: f64,
    rg_invariant_mu_s_over_tau_b: f64,
}

struct CkmScenarioRow {
    label: &'static str,
    vus: f64,
    vcb: f64,
    vub: f64,
    delta_deg: f64,
    j_cp: f64,
    unitarity_err: f64,
    err_vus_pct: f64,
    err_vcb_pct: f64,
    err_vub_pct: f64,
    err_jcp_pct: f64,
}

struct PmnsAuditResult {
    koide_q_pole: f64,
    koide_q_pole_rel_err_pct: f64,
    koide_q_mz: f64,
    koide_brannen_theta0_rad: f64,
    a4_omega_triplet_err: f64,
    a4_i_triplet_err: f64,
    a4_fixed_omega_sin2_13: f64,
    a4_fixed_i_sin2_13: f64,
    tm1_sin2_12_exact: f64,
    tm1_sin2_12_linear: f64,
    tm1_exact_rel_err_pct: f64,
    tm1_linear_rel_err_pct: f64,
    tm1_sigma_from_pdg: f64,
}

struct SmParameterRow {
    index: usize,
    name: &'static str,
    sector: &'static str,
    pdg_value: f64,
    discrete_prediction: String,
    status: &'static str,
    max_error_band: &'static str,
}

struct Part2Result {
    eps_3434: f64,
    masses_mz_mev: [f64; 9],
    masses_mgut_mev: [f64; 9],
    gj_audits: Vec<GjTestSummary>,
    fn_fits: Vec<FnFitSummary>,
    look_elsewhere: Vec<LookElsewhereSummary>,
    ckm_rows: Vec<CkmScenarioRow>,
    pmns_koide: PmnsAuditResult,
    sm19_audit: Vec<SmParameterRow>,
    count_fixed_zero_param_lt5pct: usize,
    count_fixed_o1_discrete_or_threshold: usize,
    count_irreducible_continuous_moduli: usize,
    elapsed_ms: f64,
}

fn eval_best_fn_pure(obs_ratios: &[f64; 9], eps: f64, max_q: usize) -> ([usize; 9], f64, f64, usize, usize) {
    let mut best_q = [0usize; 9];
    let mut sum_sq = 0.0;
    let mut max_rel = 0.0_f64;
    let mut c5 = 0usize;
    let mut c20 = 0usize;
    for i in 0..9 {
        let mut best_qi = 0usize;
        let mut best_le = f64::INFINITY;
        for q in 0..=max_q {
            let pred = eps.powi(q as i32);
            let le = (pred / obs_ratios[i]).ln().abs();
            if le < best_le {
                best_le = le;
                best_qi = q;
            }
        }
        best_q[i] = best_qi;
        if i != 5 {
            sum_sq += best_le * best_le;
            let pred = eps.powi(best_qi as i32);
            let rel = 100.0 * (pred - obs_ratios[i]).abs() / obs_ratios[i];
            max_rel = max_rel.max(rel);
            if rel < 5.0 {
                c5 += 1;
            }
            if rel < 20.0 {
                c20 += 1;
            }
        }
    }
    // Divide RMS over the 8 nontrivial ratios relative to m_t (excluding index 5: m_t/m_t = 1)
    let rms = (sum_sq / 8.0).sqrt();
    (best_q, rms, max_rel, c5, c20)
}

fn eval_best_fn_clebsch(
    obs_ratios: &[f64; 9],
    eps: f64,
    max_q: usize,
) -> ([usize; 9], [f64; 9], f64, f64, usize, usize) {
    let clebsches = [1.0 / 3.0, 0.5, 1.0, 2.0, 3.0];
    let mut best_q = [0usize; 9];
    let mut best_c = [1.0; 9];
    let mut sum_sq = 0.0;
    let mut max_rel = 0.0_f64;
    let mut c5 = 0usize;
    let mut c20 = 0usize;
    for i in 0..9 {
        if i == 5 {
            best_q[i] = 0;
            best_c[i] = 1.0;
            continue;
        }
        let mut best_qi = 0usize;
        let mut best_ci = 1.0;
        let mut best_le = f64::INFINITY;
        for q in 0..=max_q {
            for &c in &clebsches {
                let pred = c * eps.powi(q as i32);
                let le = (pred / obs_ratios[i]).ln().abs();
                if le < best_le {
                    best_le = le;
                    best_qi = q;
                    best_ci = c;
                }
            }
        }
        best_q[i] = best_qi;
        best_c[i] = best_ci;
        sum_sq += best_le * best_le;
        let pred = best_ci * eps.powi(best_qi as i32);
        let rel = 100.0 * (pred - obs_ratios[i]).abs() / obs_ratios[i];
        max_rel = max_rel.max(rel);
        if rel < 5.0 {
            c5 += 1;
        }
        if rel < 20.0 {
            c20 += 1;
        }
    }
    let rms = (sum_sq / 8.0).sqrt();
    (best_q, best_c, rms, max_rel, c5, c20)
}

fn eval_best_fn_so10_gj(
    obs_ratios: &[f64; 9],
    eps: f64,
    max_q: usize,
) -> ([usize; 9], [f64; 9], f64, f64, usize, usize) {
    // Ordered indices: [0: m_e, 1: m_mu, 2: m_tau, 3: m_u, 4: m_c, 5: m_t, 6: m_d, 7: m_s, 8: m_b]
    // Enforce SO(10) Georgi-Jarlskog coupling:
    //   Gen 3: m_b and m_tau share integer q_3 with Clebsch (1, 1)
    //   Gen 2: m_s and m_mu share integer q_2 with Clebsch (1, 3) (so m_mu / m_s = 3)
    //   Gen 1: m_d and m_e share integer q_1 with Clebsch (1, 1/3) (so m_e / m_d = 1/3)
    //   Up sector: independent q_{u,c,t} with C_u = 1
    let mut best_q = [0usize; 9];
    let best_c = [1.0 / 3.0, 3.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0];

    let fit_pair = |r_lep: f64, r_down: f64, c_lep: f64, c_down: f64| -> usize {
        let mut bq = 0usize;
        let mut ble = f64::INFINITY;
        for q in 0..=max_q {
            let l1 = (c_lep * eps.powi(q as i32) / r_lep).ln().abs();
            let l2 = (c_down * eps.powi(q as i32) / r_down).ln().abs();
            let s = l1 * l1 + l2 * l2;
            if s < ble {
                ble = s;
                bq = q;
            }
        }
        bq
    };

    let q1 = fit_pair(obs_ratios[0], obs_ratios[6], best_c[0], best_c[6]);
    let q2 = fit_pair(obs_ratios[1], obs_ratios[7], best_c[1], best_c[7]);
    let q3 = fit_pair(obs_ratios[2], obs_ratios[8], best_c[2], best_c[8]);
    best_q[0] = q1;
    best_q[6] = q1;
    best_q[1] = q2;
    best_q[7] = q2;
    best_q[2] = q3;
    best_q[8] = q3;

    for idx in [3usize, 4usize] {
        let mut bq = 0usize;
        let mut ble = f64::INFINITY;
        for q in 0..=max_q {
            let l = (eps.powi(q as i32) / obs_ratios[idx]).ln().abs();
            if l < ble {
                ble = l;
                bq = q;
            }
        }
        best_q[idx] = bq;
    }

    let mut sum_sq = 0.0;
    let mut max_rel = 0.0_f64;
    let mut c5 = 0usize;
    let mut c20 = 0usize;
    for i in 0..9 {
        if i == 5 {
            continue;
        }
        let pred = best_c[i] * eps.powi(best_q[i] as i32);
        let rel = 100.0 * (pred - obs_ratios[i]).abs() / obs_ratios[i];
        let le = (pred / obs_ratios[i]).ln().abs();
        sum_sq += le * le;
        max_rel = max_rel.max(rel);
        if rel < 5.0 {
            c5 += 1;
        }
        if rel < 20.0 {
            c20 += 1;
        }
    }
    let rms = (sum_sq / 8.0).sqrt();
    (best_q, best_c, rms, max_rel, c5, c20)
}

fn ckm_from_angles(s12: f64, s23: f64, s13: f64, delta_rad: f64) -> Mat3C {
    let c12 = (1.0 - s12 * s12).sqrt();
    let c23 = (1.0 - s23 * s23).sqrt();
    let c13 = (1.0 - s13 * s13).sqrt();
    let em = C64::exp_i(-delta_rad);
    let ep = C64::exp_i(delta_rad);
    [
        [C64::from_re(c12 * c13), C64::from_re(s12 * c13), em.scale(s13)],
        [
            C64::from_re(-s12 * c23).sub(ep.scale(c12 * s23 * s13)),
            C64::from_re(c12 * c23).sub(ep.scale(s12 * s23 * s13)),
            C64::from_re(s23 * c13),
        ],
        [
            C64::from_re(s12 * s23).sub(ep.scale(c12 * c23 * s13)),
            C64::from_re(-c12 * s23).sub(ep.scale(s12 * c23 * s13)),
            C64::from_re(c23 * c13),
        ],
    ]
}

// Gamma_3 = A_4 weight-2 triplet modular forms (Feruglio 2017)
fn a4_modular_triplet(tau: C64) -> [C64; 3] {
    let q = C64::new(0.0, 2.0 * PI).mul(tau).exp();
    let max_k = 80usize;
    let mut q_pow = vec![C64::ONE; max_k + 1];
    for k in 1..=max_k {
        q_pow[k] = q_pow[k - 1].mul(q);
    }
    let q3 = C64::new(0.0, 2.0 * PI / 3.0).mul(tau).exp();
    let mut q3_pow = vec![C64::ONE; 241];
    for k in 1..=240 {
        q3_pow[k] = q3_pow[k - 1].mul(q3);
    }
    let sigma1 = |n: usize| -> f64 {
        let mut s = 0usize;
        for d in 1..=n {
            if n % d == 0 {
                s += d;
            }
        }
        s as f64
    };
    let mut f_y1 = C64::ONE;
    for k in 1..=80usize {
        let mut c = 3.0 * sigma1(3 * k);
        if k % 3 == 0 {
            c -= 27.0 * sigma1(k / 3);
        }
        f_y1 = f_y1.add(q_pow[k].scale(c));
    }
    let mut f_y2 = C64::ZERO;
    let mut f_y3 = C64::ZERO;
    for m in 1..=240usize {
        if m % 3 == 1 {
            f_y2 = f_y2.add(q3_pow[m].scale(-6.0 * sigma1(m)));
        } else if m % 3 == 2 {
            f_y3 = f_y3.add(q3_pow[m].scale(-6.0 * sigma1(m)));
        }
    }
    [f_y1, f_y2, f_y3]
}

// 3x3 complex Hermitian Jacobi eigensolver for M_nu^dag M_nu -> (sorted evals, unitary V)
fn jacobi_hermitian_3x3(mut a: Mat3C) -> ([f64; 3], Mat3C) {
    let mut v = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        v[i][i] = C64::ONE;
    }
    for _sweep in 0..32 {
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let apq = a[p][q];
            let r = apq.abs();
            if r < 1e-16 {
                continue;
            }
            let e_iphi = C64::new(apq.re / r, apq.im / r);
            let e_miphi = e_iphi.conj();
            let app = a[p][p].re;
            let aqq = a[q][q].re;
            let tau = (aqq - app) / (2.0 * r);
            let t = if tau >= 0.0 {
                1.0 / (tau + (1.0 + tau * tau).sqrt())
            } else {
                1.0 / (tau - (1.0 + tau * tau).sqrt())
            };
            let c = 1.0 / (1.0 + t * t).sqrt();
            let s = t * c;

            let mut rot = [[C64::ZERO; 3]; 3];
            for i in 0..3 {
                rot[i][i] = C64::ONE;
            }
            rot[p][p] = C64::from_re(c);
            rot[q][q] = C64::from_re(c);
            rot[p][q] = e_iphi.scale(s);
            rot[q][p] = e_miphi.scale(-s);
            a = mat3_mul(&mat3_dag(&rot), &mat3_mul(&a, &rot));
            v = mat3_mul(&v, &rot);
        }
    }
    let mut order = [0usize, 1, 2];
    order.sort_by(|&i, &j| a[i][i].re.partial_cmp(&a[j][j].re).unwrap());
    let evals = [a[order[0]][order[0]].re, a[order[1]][order[1]].re, a[order[2]][order[2]].re];
    let mut u_sorted = [[C64::ZERO; 3]; 3];
    for row in 0..3 {
        for col in 0..3 {
            u_sorted[row][col] = v[row][order[col]];
        }
    }
    (evals, u_sorted)
}

// Compute |U_{e,iso}|^2 and off-diagonal Jacobi residual for the unbroken A_4 Weinberg matrix
// M_nu(tau) = [[2 Y_1, -Y_3, -Y_2], [-Y_3, 2 Y_2, -Y_1], [-Y_2, -Y_1, 2 Y_3]]
fn a4_neutrino_matrix_sin2_13(y: [C64; 3]) -> (f64, [f64; 3], f64) {
    let m_nu: Mat3C = [
        [y[0].scale(2.0), y[2].scale(-1.0), y[1].scale(-1.0)],
        [y[2].scale(-1.0), y[1].scale(2.0), y[0].scale(-1.0)],
        [y[1].scale(-1.0), y[0].scale(-1.0), y[2].scale(2.0)],
    ];
    let h = mat3_mul(&mat3_dag(&m_nu), &m_nu);
    let (evals, u) = jacobi_hermitian_3x3(h);
    let u_err = mat3_unitarity_err(&u);
    assert!(u_err < 1e-13, "Jacobi eigenvector unitarity error {u_err}");
    let diag_h = mat3_mul(&mat3_dag(&u), &mat3_mul(&h, &u));
    let mut off_err = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            if i != j {
                off_err = off_err.max(diag_h[i][j].abs());
            }
        }
    }
    assert!(off_err < 1e-12, "Jacobi diagonalization off-diag residual {off_err}");
    // Pick the unique nondegenerate mass eigenstate (invariant under rotation inside the 2D degenerate block)
    let mut iso_col = 2usize;
    let mut best_gap = -1.0_f64;
    for col in 0..3 {
        let mut min_gap = f64::INFINITY;
        for j in 0..3 {
            if j != col {
                min_gap = min_gap.min((evals[col] - evals[j]).abs());
            }
        }
        if min_gap > best_gap {
            best_gap = min_gap;
            iso_col = col;
        }
    }
    let sin2_13 = u[0][iso_col].norm_sq();
    (sin2_13, evals, off_err)
}

fn run_part2(cfg: &ConfigWrapper) -> Part2Result {
    let t0 = Instant::now();
    let _ = cfg;
    let eps = 3.0 - 2.0 * SQRT_2;

    // 1. Exact charged-fermion masses at M_Z (MeV) and 2-loop gauge + 1-loop (leading 2-loop QCD/top) Yukawa RGE
    let mz_st = pdg_mz_state();
    // Order: [e, mu, tau, u, c, t, d, s, b]
    let masses_mz = [0.48307, 101.766, 1728.56, 1.27, 619.0, 171700.0, 2.90, 55.0, 2890.0];
    let t_gut = (2.0e16_f64 / M_Z_GEV).ln();
    let (gut_st, _) = evolve_sm_2loop(mz_st, 0.0, t_gut, 1200);
    let inv_norm = (V_EW_GEV * 1000.0) / SQRT_2;
    let masses_mgut = [
        gut_st.ye * inv_norm,
        gut_st.ymu * inv_norm,
        gut_st.ytau * inv_norm,
        gut_st.yu * inv_norm,
        gut_st.yc * inv_norm,
        gut_st.yt * inv_norm,
        gut_st.yd * inv_norm,
        gut_st.ys * inv_norm,
        gut_st.yb * inv_norm,
    ];

    let mut gj_audits = Vec::new();
    for &(label, m_arr) in &[("M_Z", &masses_mz), ("M_GUT_2e16", &masses_mgut)] {
        let [me, mmu, mtau, _mu, _mc, _mt, md, ms, mb] = *m_arr;
        let r_btau = mb / mtau;
        let r_mus = mmu / ms;
        let r_ed = me / md;
        let det_ratio = (me * mmu * mtau) / (md * ms * mb);
        let rg_inv = (mmu / ms) / (mtau / mb);
        gj_audits.push(GjTestSummary {
            scale_label: label,
            mb_over_mtau_obs: r_btau,
            mb_over_mtau_gj: 1.0,
            mb_over_mtau_rel_err_pct: 100.0 * (r_btau - 1.0).abs() / 1.0,
            mmu_over_ms_obs: r_mus,
            mmu_over_ms_gj: 3.0,
            mmu_over_ms_rel_err_pct: 100.0 * (r_mus - 3.0).abs() / 3.0,
            me_over_md_obs: r_ed,
            me_over_md_gj: 1.0 / 3.0,
            me_over_md_rel_err_pct: 100.0 * (r_ed - 1.0 / 3.0).abs() / (1.0 / 3.0),
            det_ratio_lepton_over_down: det_ratio,
            rg_invariant_mu_s_over_tau_b: rg_inv,
        });
    }

    // 2. Froggatt-Nielsen discrete fits + 101-point Look-Elsewhere Control on eps in [0.10, 0.30]
    let mut fn_fits = Vec::new();
    let mut look_elsewhere = Vec::new();
    let n_grid = 101usize;
    let eps_min = 0.10_f64;
    let eps_max = 0.30_f64;
    let max_q = 10usize;

    for &(scale_label, m_arr) in &[("M_Z", &masses_mz), ("M_GUT_2e16", &masses_mgut)] {
        let mt = m_arr[5];
        let obs_r: [f64; 9] = [
            m_arr[0] / mt,
            m_arr[1] / mt,
            m_arr[2] / mt,
            m_arr[3] / mt,
            m_arr[4] / mt,
            1.0,
            m_arr[6] / mt,
            m_arr[7] / mt,
            m_arr[8] / mt,
        ];

        // (a) Pure FN: m_i / m_t = eps^{q_i}
        {
            let (q, rms_3434, max_rel, c5, c20) = eval_best_fn_pure(&obs_r, eps, max_q);
            let mut pred = [0.0; 9];
            for i in 0..9 {
                pred[i] = eps.powi(q[i] as i32);
            }
            fn_fits.push(FnFitSummary {
                scale_label,
                model_label: "fn_pure_integer_powers",
                eps_used: eps,
                exponents_9: q,
                clebsches_9: [1.0; 9],
                obs_ratios_to_mt: obs_r,
                pred_ratios_to_mt: pred,
                rms_log_err: rms_3434,
                max_rel_err_pct: max_rel,
                count_within_5pct: c5,
                count_within_20pct: c20,
            });

            let mut grid_vals = Vec::with_capacity(n_grid);
            let mut best_g_eps = eps_min;
            let mut best_g_rms = f64::INFINITY;
            let mut n_better_eq = 0usize;
            for k in 0..n_grid {
                let ek = eps_min + (eps_max - eps_min) * (k as f64) / ((n_grid - 1) as f64);
                let (_, r_k, _, _, _) = eval_best_fn_pure(&obs_r, ek, max_q);
                grid_vals.push(r_k);
                if r_k < best_g_rms {
                    best_g_rms = r_k;
                    best_g_eps = ek;
                }
                if r_k <= rms_3434 {
                    n_better_eq += 1;
                }
            }
            let mut sorted = grid_vals.clone();
            sorted.sort_by(|a, b| a.partial_cmp(b).unwrap());
            let median = sorted[n_grid / 2];
            let worst = sorted[n_grid - 1];
            let pct_better = 100.0 * ((n_grid - n_better_eq) as f64) / (n_grid as f64);
            look_elsewhere.push(LookElsewhereSummary {
                scale_label,
                model_label: "fn_pure_integer_powers",
                n_grid,
                eps_min,
                eps_max,
                eps_3434: eps,
                rms_log_err_3434: rms_3434,
                grid_best_eps: best_g_eps,
                grid_best_rms_log_err: best_g_rms,
                grid_median_rms_log_err: median,
                grid_worst_rms_log_err: worst,
                n_grid_better_or_equal: n_better_eq,
                percentile_better_than_grid: pct_better,
                beats_generic_95pct: pct_better >= 95.0,
            });
        }

        // (b) SO(10) GJ + FN: m_i / m_t = c_GJ * eps^{q_i} with shared Gen1/Gen2/Gen3 charges
        {
            let (q, c, rms_3434, max_rel, c5, c20) = eval_best_fn_so10_gj(&obs_r, eps, max_q);
            let mut pred = [0.0; 9];
            for i in 0..9 {
                pred[i] = c[i] * eps.powi(q[i] as i32);
            }
            fn_fits.push(FnFitSummary {
                scale_label,
                model_label: "fn_so10_gj_coupled",
                eps_used: eps,
                exponents_9: q,
                clebsches_9: c,
                obs_ratios_to_mt: obs_r,
                pred_ratios_to_mt: pred,
                rms_log_err: rms_3434,
                max_rel_err_pct: max_rel,
                count_within_5pct: c5,
                count_within_20pct: c20,
            });

            let mut grid_vals = Vec::with_capacity(n_grid);
            let mut best_g_eps = eps_min;
            let mut best_g_rms = f64::INFINITY;
            let mut n_better_eq = 0usize;
            for k in 0..n_grid {
                let ek = eps_min + (eps_max - eps_min) * (k as f64) / ((n_grid - 1) as f64);
                let (_, _, r_k, _, _, _) = eval_best_fn_so10_gj(&obs_r, ek, max_q);
                grid_vals.push(r_k);
                if r_k < best_g_rms {
                    best_g_rms = r_k;
                    best_g_eps = ek;
                }
                if r_k <= rms_3434 {
                    n_better_eq += 1;
                }
            }
            let mut sorted = grid_vals.clone();
            sorted.sort_by(|a, b| a.partial_cmp(b).unwrap());
            let median = sorted[n_grid / 2];
            let worst = sorted[n_grid - 1];
            let pct_better = 100.0 * ((n_grid - n_better_eq) as f64) / (n_grid as f64);
            look_elsewhere.push(LookElsewhereSummary {
                scale_label,
                model_label: "fn_so10_gj_coupled",
                n_grid,
                eps_min,
                eps_max,
                eps_3434: eps,
                rms_log_err_3434: rms_3434,
                grid_best_eps: best_g_eps,
                grid_best_rms_log_err: best_g_rms,
                grid_median_rms_log_err: median,
                grid_worst_rms_log_err: worst,
                n_grid_better_or_equal: n_better_eq,
                percentile_better_than_grid: pct_better,
                beats_generic_95pct: pct_better >= 95.0,
            });
        }

        // (c) Uncoupled Clebsch + FN: m_i / m_t = c_i * eps^{q_i}, c_i in {1/3, 1/2, 1, 2, 3}
        {
            let (q, c, rms_3434, max_rel, c5, c20) = eval_best_fn_clebsch(&obs_r, eps, max_q);
            let mut pred = [0.0; 9];
            for i in 0..9 {
                pred[i] = c[i] * eps.powi(q[i] as i32);
            }
            fn_fits.push(FnFitSummary {
                scale_label,
                model_label: "fn_discrete_clebsch_free",
                eps_used: eps,
                exponents_9: q,
                clebsches_9: c,
                obs_ratios_to_mt: obs_r,
                pred_ratios_to_mt: pred,
                rms_log_err: rms_3434,
                max_rel_err_pct: max_rel,
                count_within_5pct: c5,
                count_within_20pct: c20,
            });

            let mut grid_vals = Vec::with_capacity(n_grid);
            let mut best_g_eps = eps_min;
            let mut best_g_rms = f64::INFINITY;
            let mut n_better_eq = 0usize;
            for k in 0..n_grid {
                let ek = eps_min + (eps_max - eps_min) * (k as f64) / ((n_grid - 1) as f64);
                let (_, _, r_k, _, _, _) = eval_best_fn_clebsch(&obs_r, ek, max_q);
                grid_vals.push(r_k);
                if r_k < best_g_rms {
                    best_g_rms = r_k;
                    best_g_eps = ek;
                }
                if r_k <= rms_3434 {
                    n_better_eq += 1;
                }
            }
            let mut sorted = grid_vals.clone();
            sorted.sort_by(|a, b| a.partial_cmp(b).unwrap());
            let median = sorted[n_grid / 2];
            let worst = sorted[n_grid - 1];
            let pct_better = 100.0 * ((n_grid - n_better_eq) as f64) / (n_grid as f64);
            look_elsewhere.push(LookElsewhereSummary {
                scale_label,
                model_label: "fn_discrete_clebsch_free",
                n_grid,
                eps_min,
                eps_max,
                eps_3434: eps,
                rms_log_err_3434: rms_3434,
                grid_best_eps: best_g_eps,
                grid_best_rms_log_err: best_g_rms,
                grid_median_rms_log_err: median,
                grid_worst_rms_log_err: worst,
                n_grid_better_or_equal: n_better_eq,
                percentile_better_than_grid: pct_better,
                beats_generic_95pct: pct_better >= 95.0,
            });
        }
    }

    // 3. CKM Quark Mixing + Jarlskog J_CP tests (distinguishing small-angle tan theta_C from exact 2x2 sin theta_C)
    let gst_2gev_tan = (4.70_f64 / 93.5_f64).sqrt(); // 0.22420 = sqrt(m_d / m_s)
    let gst_2gev_exact_sin = (4.70_f64 / (4.70_f64 + 93.5_f64)).sqrt(); // 0.21877 = sqrt(m_d / (m_d + m_s))
    let gst_mz_exact_sin = (2.90_f64 / (2.90_f64 + 55.0_f64)).sqrt(); // 0.22380 = sqrt(m_d / (m_d + m_s))
    let mut ckm_rows = Vec::new();
    let eval_ckm = |label: &'static str, s12: f64, s23: f64, s13: f64, delta_deg: f64| -> CkmScenarioRow {
        let u = ckm_from_angles(s12, s23, s13, delta_deg * PI / 180.0);
        let u_err = mat3_unitarity_err(&u);
        let vus = u[0][1].abs();
        let vcb = u[1][2].abs();
        let vub = u[0][2].abs();
        let j = jarlskog_from_u(&u);
        CkmScenarioRow {
            label,
            vus,
            vcb,
            vub,
            delta_deg,
            j_cp: j,
            unitarity_err: u_err,
            err_vus_pct: 100.0 * (vus - V_US_PDG).abs() / V_US_PDG,
            err_vcb_pct: 100.0 * (vcb - V_CB_PDG).abs() / V_CB_PDG,
            err_vub_pct: 100.0 * (vub - V_UB_PDG).abs() / V_UB_PDG,
            err_jcp_pct: 100.0 * (j - J_CP_CKM_PDG).abs() / J_CP_CKM_PDG,
        }
    };
    ckm_rows.push(eval_ckm("pdg_2024_baseline", V_US_PDG, V_CB_PDG, V_UB_PDG, DELTA_CKM_DEG_PDG));
    ckm_rows.push(eval_ckm("pure_eps_powers_delta_80deg", eps, eps * eps, eps * eps * eps, 80.0));
    ckm_rows.push(eval_ckm("pure_eps_powers_delta_60deg", eps, eps * eps, eps * eps * eps, 60.0));
    ckm_rows.push(eval_ckm("gst_2gev_tan_plus_eps2_eps3_80deg", gst_2gev_tan, eps * eps, eps * eps * eps, 80.0));
    ckm_rows.push(eval_ckm("gst_2gev_exact_sin_plus_eps2_eps3_80deg", gst_2gev_exact_sin, eps * eps, eps * eps * eps, 80.0));
    ckm_rows.push(eval_ckm("gst_2gev_tan_plus_eps2_eps3_60deg", gst_2gev_tan, eps * eps, eps * eps * eps, 60.0));
    ckm_rows.push(eval_ckm("gst_mz_exact_sin_plus_1.5eps2_0.5eps3_70deg", gst_mz_exact_sin, 1.5 * eps * eps, 0.5 * eps * eps * eps, 70.0));

    // 4. Koide & Gamma_3 = A_4 PMNS TM1 / Explicit Fixed-Point Matrix Audit
    let (me_p, mmu_p, mtau_p) = (0.510998950_f64, 105.6583755_f64, 1776.93_f64);
    let koide_pole = (me_p + mmu_p + mtau_p) / (me_p.sqrt() + mmu_p.sqrt() + mtau_p.sqrt()).powi(2);
    let koide_mz = (masses_mz[0] + masses_mz[1] + masses_mz[2])
        / (masses_mz[0].sqrt() + masses_mz[1].sqrt() + masses_mz[2].sqrt()).powi(2);
    let mean_r = (me_p.sqrt() + mmu_p.sqrt() + mtau_p.sqrt()) / 3.0;
    let brannen_theta0 = ((mtau_p.sqrt() / mean_r - 1.0) / SQRT_2).clamp(-1.0, 1.0).acos();

    let tau_omega = C64::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let tau_i = C64::new(0.0, 1.0);
    let y_om = a4_modular_triplet(tau_omega);
    let y_i = a4_modular_triplet(tau_i);
    let a4_omega_err = y_om[1].mul(y_om[1]).add(y_om[0].mul(y_om[2]).scale(2.0)).abs();
    let a4_i_err = y_i[1].mul(y_i[1]).add(y_i[0].mul(y_i[2]).scale(2.0)).abs();
    let (fixed_omega_sin2_13, _, _) = a4_neutrino_matrix_sin2_13(y_om);
    let (fixed_i_sin2_13, _, _) = a4_neutrino_matrix_sin2_13(y_i);
    let tm1_exact = (1.0 - 3.0 * PMNS_SIN2_13_PDG) / (3.0 * (1.0 - PMNS_SIN2_13_PDG));
    let tm1_linear = (1.0 - 3.0 * PMNS_SIN2_13_PDG) / 3.0;

    let pmns_koide = PmnsAuditResult {
        koide_q_pole: koide_pole,
        koide_q_pole_rel_err_pct: 100.0 * (koide_pole - 2.0 / 3.0).abs() / (2.0 / 3.0),
        koide_q_mz: koide_mz,
        koide_brannen_theta0_rad: brannen_theta0,
        a4_omega_triplet_err: a4_omega_err,
        a4_i_triplet_err: a4_i_err,
        a4_fixed_omega_sin2_13: fixed_omega_sin2_13,
        a4_fixed_i_sin2_13: fixed_i_sin2_13,
        tm1_sin2_12_exact: tm1_exact,
        tm1_sin2_12_linear: tm1_linear,
        tm1_exact_rel_err_pct: 100.0 * (tm1_exact - PMNS_SIN2_12_PDG).abs() / PMNS_SIN2_12_PDG,
        tm1_linear_rel_err_pct: 100.0 * (tm1_linear - PMNS_SIN2_12_PDG).abs() / PMNS_SIN2_12_PDG,
        tm1_sigma_from_pdg: (tm1_exact - PMNS_SIN2_12_PDG).abs() / PMNS_SIN2_12_SIGMA,
    };

    // 5. Honest 19-Parameter Standard Model Inventory
    let sm19_audit = vec![
        SmParameterRow { index: 1, name: "g_1 (U(1)_Y)", sector: "gauge", pdg_value: 0.4615, discrete_prediction: "Spin(10) sin^2 theta_W(M_GUT)=3/8 links (g_1,g_2,g_3) to 1 UV coupling + M_GUT".into(), status: "fixed_o1_discrete_or_threshold", max_error_band: "needs threshold for <1%".into() },
        SmParameterRow { index: 2, name: "g_2 (SU(2)_L)", sector: "gauge", pdg_value: 0.6517, discrete_prediction: "Unified via Spin(10) T(16)=2, pure 3-gen induced hits pole/fails by >50%".into(), status: "irreducible_continuous_modulus", max_error_band: "UV 1/g_0^2 needed to <0.01%".into() },
        SmParameterRow { index: 3, name: "g_3 (SU(3)_c)", sector: "gauge", pdg_value: 1.218, discrete_prediction: "Unified with (g_1,g_2) at M_GUT up to Spin(10) threshold".into(), status: "fixed_o1_discrete_or_threshold", max_error_band: "needs M_PS threshold".into() },
        SmParameterRow { index: 4, name: "theta_QCD", sector: "strong_cp", pdg_value: 0.0, discrete_prediction: "0 identically from Z_18/Nelson-Barr real determinant".into(), status: "fixed_zero_param_lt5pct", max_error_band: "<1e-10 (exact tree 0)".into() },
        SmParameterRow { index: 5, name: "v_EW (GeV)", sector: "higgs", pdg_value: 246.22, discrete_prediction: "M_Pl_red*(3-2sqrt(2))^20 ~ 1.2e3 GeV (O(1) factor 4.9)".into(), status: "fixed_o1_discrete_or_threshold", max_error_band: "O(1) factor ~4.9, <0.1% open".into() },
        SmParameterRow { index: 6, name: "lambda_H (m_H=125.25)", sector: "higgs", pdg_value: 0.129, discrete_prediction: "Not derived from bare {3,4,3,4}".into(), status: "irreducible_continuous_modulus", max_error_band: "irreducible continuous".into() },
        SmParameterRow { index: 7, name: "m_tau (MeV)", sector: "lepton_mass", pdg_value: 1776.93, discrete_prediction: "Koide Q=2/3 predicts m_tau from (m_e,m_mu) to 0.005%".into(), status: "fixed_zero_param_lt5pct", max_error_band: "0.005%".into() },
        SmParameterRow { index: 8, name: "m_mu (MeV)", sector: "lepton_mass", pdg_value: 105.658, discrete_prediction: "2*eps^2*m_tau (with GJ c=2 or 3 vs m_s)".into(), status: "fixed_o1_discrete_or_threshold", max_error_band: "0.002%-3% discrete, O(1) generic".into() },
        SmParameterRow { index: 9, name: "m_e (MeV)", sector: "lepton_mass", pdg_value: 0.5110, discrete_prediction: "(1/3)*eps^4*m_tau (O(3%-30%) FN+GJ)".into(), status: "irreducible_continuous_modulus", max_error_band: "O(1) Yukawa modulus needed".into() },
        SmParameterRow { index: 10, name: "m_t (GeV)", sector: "up_mass", pdg_value: 171.7, discrete_prediction: "y_t ~ eps^0 = 1 (O(1) top fixed point)".into(), status: "fixed_o1_discrete_or_threshold", max_error_band: "~1.4% of v/sqrt(2)".into() },
        SmParameterRow { index: 11, name: "m_c (MeV)", sector: "up_mass", pdg_value: 619.0, discrete_prediction: "eps^3*m_t (FN ladder O(30%-40%))".into(), status: "irreducible_continuous_modulus", max_error_band: "O(1) Yukawa modulus needed".into() },
        SmParameterRow { index: 12, name: "m_u (MeV)", sector: "up_mass", pdg_value: 1.27, discrete_prediction: "eps^7*m_t (FN ladder O(40%))".into(), status: "irreducible_continuous_modulus", max_error_band: "O(1) Yukawa modulus needed".into() },
        SmParameterRow { index: 13, name: "m_b (MeV)", sector: "down_mass", pdg_value: 2890.0, discrete_prediction: "SO(10) GJ m_b/m_tau=1 at M_GUT (~30%-70% SM RG)".into(), status: "fixed_o1_discrete_or_threshold", max_error_band: "O(30%) without 2HDM/SUSY".into() },
        SmParameterRow { index: 14, name: "m_s (MeV)", sector: "down_mass", pdg_value: 55.0, discrete_prediction: "GJ m_mu/m_s = 3*(m_tau/m_b) (~3% invariant)".into(), status: "fixed_o1_discrete_or_threshold", max_error_band: "~3% on double ratio, ~38% raw".into() },
        SmParameterRow { index: 15, name: "m_d (MeV)", sector: "down_mass", pdg_value: 2.90, discrete_prediction: "eps^4*m_b (~14% discrete FN)".into(), status: "irreducible_continuous_modulus", max_error_band: "O(1) Yukawa modulus needed".into() },
        SmParameterRow { index: 16, name: "theta_12 (Cabibbo)", sector: "ckm", pdg_value: 0.2250, discrete_prediction: "GST tan=sqrt(m_d/m_s)=0.2242 at 2GeV (0.35%), exact 2x2 sin=sqrt(m_d/(m_d+m_s))=0.2238 at M_Z (0.53%)".into(), status: "fixed_zero_param_lt5pct", max_error_band: "0.35%-2.77%".into() },
        SmParameterRow { index: 17, name: "theta_23 (|V_cb|)", sector: "ckm", pdg_value: 0.0418, discrete_prediction: "eps^2 = 0.0294 (-30%), or (3/2)eps^2 = 0.0442 (+5.6%)".into(), status: "fixed_o1_discrete_or_threshold", max_error_band: "6%-30%".into() },
        SmParameterRow { index: 18, name: "theta_13 (|V_ub|)", sector: "ckm", pdg_value: 0.00369, discrete_prediction: "eps^3 = 0.00505 (+37%), or (1/2)eps^3 = 0.00253 (-32%)".into(), status: "irreducible_continuous_modulus", max_error_band: "O(30%) without O(1) prefactor".into() },
        SmParameterRow { index: 19, name: "delta_CKM (deg)", sector: "ckm", pdg_value: 65.5, discrete_prediction: "Z[zeta_9] phase: pi/3=60deg (-8% angle, -5% J) vs 4pi/9=80deg (+22% angle, +8% J)".into(), status: "fixed_o1_discrete_or_threshold", max_error_band: "5%-22% discrete Z_18 grid".into() },
    ];
    let c_a = sm19_audit.iter().filter(|r| r.status == "fixed_zero_param_lt5pct").count();
    let c_b = sm19_audit.iter().filter(|r| r.status == "fixed_o1_discrete_or_threshold").count();
    let c_c = sm19_audit.iter().filter(|r| r.status == "irreducible_continuous_modulus").count();
    assert_eq!(c_a + c_b + c_c, 19);

    Part2Result {
        eps_3434: eps,
        masses_mz_mev: masses_mz,
        masses_mgut_mev: masses_mgut,
        gj_audits,
        fn_fits,
        look_elsewhere,
        ckm_rows,
        pmns_koide,
        sm19_audit,
        count_fixed_zero_param_lt5pct: c_a,
        count_fixed_o1_discrete_or_threshold: c_b,
        count_irreducible_continuous_moduli: c_c,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

struct ConfigWrapper {
    mode: RunMode,
    threads: usize,
}

fn serialize_json(mode: RunMode, total_ms: f64, p1: &Part1Result, p2: &Part2Result) -> String {
    let mut s = String::with_capacity(48 * 1024);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str("  \"engine\": \"induced-coupling-flavor-3434-rust\",\n");
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(total_ms)));

    // Part 1
    s.push_str("  \"part1_induced_gauge_coupling\": {\n");
    s.push_str(&format!("    \"elapsed_ms\": {},\n", fmt_f64(p1.elapsed_ms)));
    let sd = &p1.spin10_dynkin;
    s.push_str("    \"spin10_dynkin\": {\n");
    s.push_str(&format!("      \"n_states\": {},\n", sd.n_states));
    s.push_str(&format!("      \"t16_su3\": {},\n", fmt_f64(sd.t16_su3)));
    s.push_str(&format!("      \"t16_su2\": {},\n", fmt_f64(sd.t16_su2)));
    s.push_str(&format!("      \"t16_u1_gut\": {},\n", fmt_f64(sd.t16_u1_gut)));
    s.push_str(&format!("      \"b_weyl16_per_gen\": {},\n", fmt_f64(sd.b_weyl16_per_gen)));
    s.push_str(&format!("      \"b_3gen_matter\": {},\n", fmt_f64(sd.b_3gen_matter)));
    s.push_str(&format!("      \"anomaly_u1_cubic\": {},\n", sd.anomaly_u1_cubic));
    s.push_str(&format!("      \"anomaly_su2_u1\": {},\n", sd.anomaly_su2_u1));
    s.push_str(&format!("      \"anomaly_su3_u1\": {},\n", sd.anomaly_su3_u1));
    s.push_str(&format!("      \"anomaly_grav_u1\": {},\n", sd.anomaly_grav_u1));
    s.push_str(&format!("      \"anomaly_su3_cubic\": {},\n", sd.anomaly_su3_cubic));
    s.push_str(&format!("      \"witten_doublets_per_gen\": {},\n", sd.witten_doublets_per_gen));
    s.push_str(&format!("      \"so10_c2_adj\": {},\n", fmt_f64(sd.so10_c2_adj)));
    s.push_str(&format!("      \"so10_b_gauge\": {},\n", fmt_f64(sd.so10_b_gauge)));
    s.push_str(&format!("      \"so10_min_n16_for_positive_beta\": {}\n", sd.so10_min_n16_for_positive_beta));
    s.push_str("    },\n");

    s.push_str("    \"lattice_bz_rows\": [\n");
    for (idx, r) in p1.lattice_bz_rows.iter().enumerate() {
        let comma = if idx + 1 < p1.lattice_bz_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"l\": {}, \"ma\": {}, \"i_d4_wilson\": {}, \"i_z4_wilson\": {}, \"c_d4_wilson\": {}, \"c_z4_wilson\": {}, \"delta_d4_minus_z4_inv_g0\": {}, \"ward_d4_wt_err\": {}, \"ward_z4_wt_err\": {}, \"i_d4_naive\": {}, \"i_z4_naive\": {}}}{}\n",
            r.l, fmt_f64(r.ma), fmt_f64(r.i_d4_wilson), fmt_f64(r.i_z4_wilson),
            fmt_f64(r.c_d4_wilson), fmt_f64(r.c_z4_wilson), fmt_f64(r.delta_d4_minus_z4_inv_g0),
            fmt_f64(r.ward_d4_wt_err), fmt_f64(r.ward_z4_wt_err),
            fmt_f64(r.i_d4_naive), fmt_f64(r.i_z4_naive), comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"c_fermion_d4_ma025_inf_vol\": {},\n", fmt_f64(p1.c_fermion_d4_ma025_inf_vol)));
    s.push_str(&format!("    \"c_fermion_z4_ma025_inf_vol\": {},\n", fmt_f64(p1.c_fermion_z4_ma025_inf_vol)));
    s.push_str(&format!("    \"delta_d4_minus_z4_ma025_inv_g0\": {},\n", fmt_f64(p1.delta_d4_minus_z4_ma025_inv_g0)));
    s.push_str(&format!("    \"delta_d4_minus_z4_ma025_alpha_inv_16weyl\": {},\n", fmt_f64(p1.delta_d4_minus_z4_ma025_alpha_inv_16weyl)));
    s.push_str(&format!("    \"d4_naive_doubler_slope\": {},\n", fmt_f64(p1.d4_naive_doubler_slope)));
    s.push_str(&format!("    \"z4_naive_doubler_slope\": {},\n", fmt_f64(p1.z4_naive_doubler_slope)));
    s.push_str(&format!("    \"d4_wilson_slope\": {},\n", fmt_f64(p1.d4_wilson_slope)));
    s.push_str(&format!("    \"z4_wilson_slope\": {},\n", fmt_f64(p1.z4_wilson_slope)));
    s.push_str(&format!("    \"lambda_3434\": {},\n", fmt_f64(p1.lambda_3434)));
    s.push_str(&format!("    \"k20_log_lambda_over_mew\": {},\n", fmt_f64(p1.k20_log_lambda_over_mew)));
    s.push_str(&format!("    \"k20_lambda_uv_mew_v_gev\": {},\n", fmt_f64(p1.k20_lambda_uv_mew_v_gev)));
    s.push_str(&format!("    \"k20_lambda_uv_mew_mz_gev\": {},\n", fmt_f64(p1.k20_lambda_uv_mew_mz_gev)));
    s.push_str(&format!(
        "    \"pdg_alpha_123_inv_mz\": [{}, {}, {}],\n",
        fmt_f64(p1.pdg_alpha_123_inv_mz[0]),
        fmt_f64(p1.pdg_alpha_123_inv_mz[1]),
        fmt_f64(p1.pdg_alpha_123_inv_mz[2])
    ));
    s.push_str(&format!("    \"sm_alpha_12_meet_gev\": {},\n", fmt_f64(p1.sm_alpha_12_meet_gev)));
    s.push_str(&format!("    \"sm_alpha_12_inv_meet\": {},\n", fmt_f64(p1.sm_alpha_12_inv_meet)));
    s.push_str(&format!("    \"sm_alpha_3_inv_at_meet\": {},\n", fmt_f64(p1.sm_alpha_3_inv_at_meet)));
    s.push_str(&format!("    \"sm_gut_triangle_mismatch_inv\": {},\n", fmt_f64(p1.sm_gut_triangle_mismatch_inv)));
    s.push_str(&format!("    \"rk4_rg_step_halving_err\": {},\n", fmt_f64(p1.rk4_rg_step_halving_err)));
    s.push_str("    \"induced_scenarios\": [\n");
    for (idx, sc) in p1.induced_scenarios.iter().enumerate() {
        let comma = if idx + 1 < p1.induced_scenarios.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"name\": \"{}\", \"k_star\": {}, \"lambda_uv_gev\": {}, \"log_lambda_over_mew\": {}, \"alpha_ind_inv_at_mgut\": {}, \"alpha_em_inv_at_mz\": {}, \"sin2_theta_w_at_mz\": {}, \"alpha_s_at_mz\": {}, \"hit_nonperturbative_pole\": {}, \"rel_err_alpha_em_pct\": {}, \"rel_err_sin2_w_pct\": {}, \"rel_err_alpha_s_pct\": {}, \"n16_weyl_req_no_gauge\": {}, \"n16_weyl_req_with_so10_gauge\": {}}}{}\n",
            sc.name, sc.k_star, fmt_f64(sc.lambda_uv_gev), fmt_f64(sc.log_lambda_over_mew),
            fmt_f64(sc.alpha_ind_inv_at_mgut), fmt_opt_f64(sc.alpha_em_inv_at_mz),
            fmt_opt_f64(sc.sin2_theta_w_at_mz), fmt_opt_f64(sc.alpha_s_at_mz),
            sc.hit_nonperturbative_pole, fmt_opt_f64(sc.rel_err_alpha_em_pct),
            fmt_opt_f64(sc.rel_err_sin2_w_pct), fmt_opt_f64(sc.rel_err_alpha_s_pct),
            fmt_f64(sc.n16_weyl_req_no_gauge), fmt_f64(sc.n16_weyl_req_with_so10_gauge), comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"d_alpha_em_inv_d_ln_lambda_3gen\": {},\n", fmt_f64(p1.d_alpha_em_inv_d_ln_lambda_3gen)));
    s.push_str(&format!("    \"threshold_2x_shift_alpha_em_inv\": {},\n", fmt_f64(p1.threshold_2x_shift_alpha_em_inv)));
    s.push_str(&format!("    \"threshold_2x_shift_sigma\": {}\n", fmt_f64(p1.threshold_2x_shift_sigma)));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_discrete_flavor_atlas\": {\n");
    s.push_str(&format!("    \"elapsed_ms\": {},\n", fmt_f64(p2.elapsed_ms)));
    s.push_str(&format!("    \"eps_3434\": {},\n", fmt_f64(p2.eps_3434)));
    let fmt_arr9 = |arr: &[f64; 9]| -> String {
        let parts: Vec<String> = arr.iter().map(|&x| fmt_f64(x)).collect();
        format!("[{}]", parts.join(", "))
    };
    s.push_str(&format!("    \"masses_mz_mev\": {},\n", fmt_arr9(&p2.masses_mz_mev)));
    s.push_str(&format!("    \"masses_mgut_mev\": {},\n", fmt_arr9(&p2.masses_mgut_mev)));

    s.push_str("    \"gj_audits\": [\n");
    for (idx, g) in p2.gj_audits.iter().enumerate() {
        let comma = if idx + 1 < p2.gj_audits.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"scale_label\": \"{}\", \"mb_over_mtau_obs\": {}, \"mb_over_mtau_gj\": {}, \"mb_over_mtau_rel_err_pct\": {}, \"mmu_over_ms_obs\": {}, \"mmu_over_ms_gj\": {}, \"mmu_over_ms_rel_err_pct\": {}, \"me_over_md_obs\": {}, \"me_over_md_gj\": {}, \"me_over_md_rel_err_pct\": {}, \"det_ratio_lepton_over_down\": {}, \"rg_invariant_mu_s_over_tau_b\": {}}}{}\n",
            g.scale_label, fmt_f64(g.mb_over_mtau_obs), fmt_f64(g.mb_over_mtau_gj),
            fmt_f64(g.mb_over_mtau_rel_err_pct), fmt_f64(g.mmu_over_ms_obs),
            fmt_f64(g.mmu_over_ms_gj), fmt_f64(g.mmu_over_ms_rel_err_pct),
            fmt_f64(g.me_over_md_obs), fmt_f64(g.me_over_md_gj),
            fmt_f64(g.me_over_md_rel_err_pct), fmt_f64(g.det_ratio_lepton_over_down),
            fmt_f64(g.rg_invariant_mu_s_over_tau_b), comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"fn_fits\": [\n");
    for (idx, f) in p2.fn_fits.iter().enumerate() {
        let comma = if idx + 1 < p2.fn_fits.len() { "," } else { "" };
        let exps: Vec<String> = f.exponents_9.iter().map(|x| x.to_string()).collect();
        s.push_str(&format!(
            "      {{\"scale_label\": \"{}\", \"model_label\": \"{}\", \"eps_used\": {}, \"exponents_9\": [{}], \"clebsches_9\": {}, \"obs_ratios_to_mt\": {}, \"pred_ratios_to_mt\": {}, \"rms_log_err\": {}, \"max_rel_err_pct\": {}, \"count_within_5pct\": {}, \"count_within_20pct\": {}}}{}\n",
            f.scale_label, f.model_label, fmt_f64(f.eps_used), exps.join(", "),
            fmt_arr9(&f.clebsches_9), fmt_arr9(&f.obs_ratios_to_mt),
            fmt_arr9(&f.pred_ratios_to_mt), fmt_f64(f.rms_log_err),
            fmt_f64(f.max_rel_err_pct), f.count_within_5pct, f.count_within_20pct, comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"look_elsewhere\": [\n");
    for (idx, le) in p2.look_elsewhere.iter().enumerate() {
        let comma = if idx + 1 < p2.look_elsewhere.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"scale_label\": \"{}\", \"model_label\": \"{}\", \"n_grid\": {}, \"eps_min\": {}, \"eps_max\": {}, \"eps_3434\": {}, \"rms_log_err_3434\": {}, \"grid_best_eps\": {}, \"grid_best_rms_log_err\": {}, \"grid_median_rms_log_err\": {}, \"grid_worst_rms_log_err\": {}, \"n_grid_better_or_equal\": {}, \"percentile_better_than_grid\": {}, \"beats_generic_95pct\": {}}}{}\n",
            le.scale_label, le.model_label, le.n_grid, fmt_f64(le.eps_min),
            fmt_f64(le.eps_max), fmt_f64(le.eps_3434), fmt_f64(le.rms_log_err_3434),
            fmt_f64(le.grid_best_eps), fmt_f64(le.grid_best_rms_log_err),
            fmt_f64(le.grid_median_rms_log_err), fmt_f64(le.grid_worst_rms_log_err),
            le.n_grid_better_or_equal, fmt_f64(le.percentile_better_than_grid),
            le.beats_generic_95pct, comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"ckm_rows\": [\n");
    for (idx, r) in p2.ckm_rows.iter().enumerate() {
        let comma = if idx + 1 < p2.ckm_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"vus\": {}, \"vcb\": {}, \"vub\": {}, \"delta_deg\": {}, \"j_cp\": {}, \"unitarity_err\": {}, \"err_vus_pct\": {}, \"err_vcb_pct\": {}, \"err_vub_pct\": {}, \"err_jcp_pct\": {}}}{}\n",
            r.label, fmt_f64(r.vus), fmt_f64(r.vcb), fmt_f64(r.vub),
            fmt_f64(r.delta_deg), fmt_f64(r.j_cp), fmt_f64(r.unitarity_err),
            fmt_f64(r.err_vus_pct), fmt_f64(r.err_vcb_pct), fmt_f64(r.err_vub_pct),
            fmt_f64(r.err_jcp_pct), comma
        ));
    }
    s.push_str("    ],\n");

    let pm = &p2.pmns_koide;
    s.push_str("    \"pmns_koide\": {\n");
    s.push_str(&format!("      \"koide_q_pole\": {},\n", fmt_f64(pm.koide_q_pole)));
    s.push_str(&format!("      \"koide_q_pole_rel_err_pct\": {},\n", fmt_f64(pm.koide_q_pole_rel_err_pct)));
    s.push_str(&format!("      \"koide_q_mz\": {},\n", fmt_f64(pm.koide_q_mz)));
    s.push_str(&format!("      \"koide_brannen_theta0_rad\": {},\n", fmt_f64(pm.koide_brannen_theta0_rad)));
    s.push_str(&format!("      \"a4_omega_triplet_err\": {},\n", fmt_f64(pm.a4_omega_triplet_err)));
    s.push_str(&format!("      \"a4_i_triplet_err\": {},\n", fmt_f64(pm.a4_i_triplet_err)));
    s.push_str(&format!("      \"a4_fixed_omega_sin2_13\": {},\n", fmt_f64(pm.a4_fixed_omega_sin2_13)));
    s.push_str(&format!("      \"a4_fixed_i_sin2_13\": {},\n", fmt_f64(pm.a4_fixed_i_sin2_13)));
    s.push_str(&format!("      \"tm1_sin2_12_exact\": {},\n", fmt_f64(pm.tm1_sin2_12_exact)));
    s.push_str(&format!("      \"tm1_sin2_12_linear\": {},\n", fmt_f64(pm.tm1_sin2_12_linear)));
    s.push_str(&format!("      \"tm1_exact_rel_err_pct\": {},\n", fmt_f64(pm.tm1_exact_rel_err_pct)));
    s.push_str(&format!("      \"tm1_linear_rel_err_pct\": {},\n", fmt_f64(pm.tm1_linear_rel_err_pct)));
    s.push_str(&format!("      \"tm1_sigma_from_pdg\": {}\n", fmt_f64(pm.tm1_sigma_from_pdg)));
    s.push_str("    },\n");

    s.push_str("    \"sm19_audit\": [\n");
    for (idx, row) in p2.sm19_audit.iter().enumerate() {
        let comma = if idx + 1 < p2.sm19_audit.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"index\": {}, \"name\": \"{}\", \"sector\": \"{}\", \"pdg_value\": {}, \"discrete_prediction\": \"{}\", \"status\": \"{}\", \"max_error_band\": \"{}\"}}{}\n",
            row.index, row.name, row.sector, fmt_f64(row.pdg_value),
            row.discrete_prediction, row.status, row.max_error_band, comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"count_fixed_zero_param_lt5pct\": {},\n", p2.count_fixed_zero_param_lt5pct));
    s.push_str(&format!("    \"count_fixed_o1_discrete_or_threshold\": {},\n", p2.count_fixed_o1_discrete_or_threshold));
    s.push_str(&format!("    \"count_irreducible_continuous_moduli\": {}\n", p2.count_irreducible_continuous_moduli));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let t_start = Instant::now();
    let cfg = parse_cli();
    let wrap = ConfigWrapper {
        mode: cfg.mode,
        threads: cfg.threads,
    };
    let p1 = run_part1(&wrap);
    let p2 = run_part2(&wrap);
    let total_ms = t_start.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(cfg.mode, total_ms, &p1, &p2);

    if let Some(out) = cfg.out_path {
        if let Some(parent) = std::path::Path::new(&out).parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create parent dir");
            }
        }
        let mut f = File::create(&out).expect("create output json");
        f.write_all(json.as_bytes()).expect("write output json");
        eprintln!(
            "induced-coupling-flavor-3434-rust: mode={} elapsed={:.1} ms wrote {}",
            cfg.mode.as_str(),
            total_ms,
            out
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_spin10_dynkin_exact() {
        let rep = audit_spin10_dynkin();
        assert_eq!(rep.n_states, 16);
        assert!((rep.t16_su3 - 2.0).abs() < 1e-12);
        assert!((rep.t16_su2 - 2.0).abs() < 1e-12);
        assert!((rep.t16_u1_gut - 2.0).abs() < 1e-12);
        assert_eq!(rep.anomaly_u1_cubic, 0);
        assert_eq!(rep.anomaly_su2_u1, 0);
        assert_eq!(rep.anomaly_su3_u1, 0);
        assert_eq!(rep.anomaly_grav_u1, 0);
        assert_eq!(rep.anomaly_su3_cubic, 0);
        assert_eq!(rep.witten_doublets_per_gen, 8);
        assert!((rep.b_3gen_matter - 4.0).abs() < 1e-12);
        assert_eq!(rep.so10_min_n16_for_positive_beta, 23);
    }

    #[test]
    fn test_d4_ward_identity_and_slopes() {
        let d4 = eval_d4_fermion_vp(12, 1.0, &[0.3, 0.6], 2);
        let z4 = eval_z4_fermion_vp(12, 1.0, &[0.3, 0.6], 2);
        assert!(d4[0].2 < 1e-13, "D4 Ward-Takahashi err = {}", d4[0].2);
        assert!(z4[0].2 < 1e-13, "Z4 Ward-Takahashi err = {}", z4[0].2);
        let slope_d4 = (d4[1].0 - d4[0].0) / 2.0_f64.ln();
        let slope_z4 = (z4[1].0 - z4[0].0) / 2.0_f64.ln();
        assert!(slope_d4 < -1.0 && slope_d4 > -2.5, "slope_d4={slope_d4}");
        assert!(slope_z4 < -1.0 && slope_z4 > -2.5, "slope_z4={slope_z4}");

        // Verify D_4 naive zero-momentum kernel vanishes at all 4 Dirac cone families (40 {0,pi,+/-pi/2}^4 + 32 pi/3-star)
        // and only (0,0,0,0) has zero Wilson mass
        let check_d4_cone = |p: [f64; 4], expect_wilson_zero: bool| {
            let mut s = [0.0_f64; 4];
            let mut sum_cos = 0.0_f64;
            for i in 0..4 {
                for j in (i + 1)..4 {
                    sum_cos += (p[i] + p[j]).cos() + (p[i] - p[j]).cos();
                }
            }
            for i in 0..4 {
                let mut acc = 0.0_f64;
                for j in 0..4 {
                    if j != i {
                        acc += p[j].cos();
                    }
                }
                s[i] = p[i].sin() * acc / 3.0;
            }
            let s_norm = s.iter().map(|x| x * x).sum::<f64>();
            let l_w = (12.0 - sum_cos) / 3.0;
            assert!(s_norm < 1e-26, "Expected naive Dirac zero at {p:?}, s_norm={s_norm}");
            if expect_wilson_zero {
                assert!(l_w.abs() < 1e-14);
            } else {
                assert!(l_w > 1.0, "Wilson mass failed to lift doubler at {p:?}: l_w={l_w}");
            }
        };
        check_d4_cone([0.0, 0.0, 0.0, 0.0], true);
        check_d4_cone([PI, 0.0, 0.0, 0.0], false);
        check_d4_cone([0.5 * PI, 0.5 * PI, 0.5 * PI, 0.5 * PI], false);
        check_d4_cone([0.0, PI, 0.5 * PI, 0.5 * PI], false);
        check_d4_cone([0.0, 2.0 * PI / 3.0, 2.0 * PI / 3.0, 2.0 * PI / 3.0], false);
    }

    #[test]
    fn test_geodesic_and_ckm_unitarity() {
        let eps = 3.0 - 2.0 * SQRT_2;
        let lam = 3.0 + 2.0 * SQRT_2;
        assert!((eps * lam - 1.0).abs() < 1e-14);
        assert!((eps * eps - 6.0 * eps + 1.0).abs() < 1e-14);
        let u = ckm_from_angles(0.225, eps * eps, eps * eps * eps, 4.0 * PI / 9.0);
        assert!(mat3_unitarity_err(&u) < 1e-14);
    }

    #[test]
    fn test_a4_fixed_points_identity() {
        let y_om = a4_modular_triplet(C64::new(-0.5, 0.5 * 3.0_f64.sqrt()));
        let y_i = a4_modular_triplet(C64::new(0.0, 1.0));
        let e_om = y_om[1].mul(y_om[1]).add(y_om[0].mul(y_om[2]).scale(2.0)).abs();
        let e_i = y_i[1].mul(y_i[1]).add(y_i[0].mul(y_i[2]).scale(2.0)).abs();
        assert!(e_om < 1e-12, "A4 tau=omega identity err = {e_om}");
        assert!(e_i < 1e-12, "A4 tau=i identity err = {e_i}");
        let (s13_om, _, _) = a4_neutrino_matrix_sin2_13(y_om);
        let (s13_i, evals_i, _) = a4_neutrino_matrix_sin2_13(y_i);
        assert!((s13_om - 4.0 / 9.0).abs() < 1e-11, "s13_om={s13_om}");
        assert!((s13_i - (2.0 - 3.0_f64.sqrt()) / 6.0).abs() < 1e-11, "s13_i={s13_i}");
        assert!(evals_i[0] < 1e-12, "tau=i lowest eval should vanish: {:?}", evals_i);
    }
}
