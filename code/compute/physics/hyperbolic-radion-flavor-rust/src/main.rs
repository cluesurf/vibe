#![forbid(unsafe_code)]
#![deny(warnings)]

// =================================================================================================
// Discrete {3,4,3,4} Hyperbolic Casimir + Goldberger-Wise Bulk-Radion Stabilization (k = 1..30)
// and Finite-Group 2T / A_4 / S_4 Modular Flavor Fixed-Point Audit (tau = i, omega, i*infty)
// Zero External Dependencies (Rust std only), 0 unsafe, 0 warnings, 100% Deterministic
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

const SQRT2: f64 = 1.4142135623730951;
const SQRT3: f64 = 1.7320508075688772;
const TWO_PI: f64 = 2.0 * PI;

// Exact {3,4,3,4} horosphere warp factor lambda_R = 3 + 2 sqrt(2) and reduced Planck scale (GeV).
const LAMBDA_R: f64 = 3.0 + 2.0 * SQRT2;
const M_PL_RED_GEV: f64 = 2.435_323_20e18;
const K_EW_CANONICAL: usize = 19;

// Reference observational values (PDG 2024/2026 & NuFIT 6.0 NO) for candid texture comparison.
const NUFIT_S12_SQ: f64 = 0.307;
const NUFIT_S13_SQ: f64 = 0.02215;
const NUFIT_S23_SQ: f64 = 0.464;
const NUFIT_R_NU: f64 = 7.49e-5 / 2.513e-3;
const PDG_V_US: f64 = 0.22501;
const PDG_V_CB: f64 = 0.04183;
const PDG_V_UB: f64 = 0.00373;
const PDG_J_CKM: f64 = 3.12e-5;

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
    out_path: String,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 < args.len() {
                    i += 1;
                    mode = match args[i].as_str() {
                        "smoke" => RunMode::Smoke,
                        "full" => RunMode::Full,
                        other => {
                            eprintln!("Unknown --mode value: {other}");
                            process::exit(2);
                        }
                    };
                }
            }
            "--out" => {
                if i + 1 < args.len() {
                    i += 1;
                    out_path = Some(args[i].clone());
                }
            }
            other => {
                eprintln!("Unknown argument: {other}");
                process::exit(2);
            }
        }
        i += 1;
    }
    let default_out = match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    };
    CliConfig {
        mode,
        out_path: out_path.unwrap_or(default_out),
    }
}

// =================================================================================================
// SECTION 0: COMPLEX ARITHMETIC & EXACT 3x3 HERMITIAN JACOBI EIGENSOLVER
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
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
    fn neg(self) -> Self {
        Self {
            re: -self.re,
            im: -self.im,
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
    fn div(self, o: Self) -> Self {
        let d = o.re * o.re + o.im * o.im;
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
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
    #[inline]
    fn exp(self) -> Self {
        let er = self.re.exp();
        Self {
            re: er * self.im.cos(),
            im: er * self.im.sin(),
        }
    }
    #[inline]
    fn sqrt_principal(self) -> Self {
        let r = self.abs();
        let th = self.im.atan2(self.re) * 0.5;
        let sr = r.sqrt();
        Self {
            re: sr * th.cos(),
            im: sr * th.sin(),
        }
    }
}

const I_UNIT: C64 = C64::new(0.0, 1.0);
const OMEGA: C64 = C64::new(-0.5, SQRT3 * 0.5);
const OMEGA2: C64 = C64::new(-0.5, -SQRT3 * 0.5);

type Mat3 = [[C64; 3]; 3];

fn m3_mul(a: &Mat3, b: &Mat3) -> Mat3 {
    let mut out = [[C64::zero(); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = C64::zero();
            for k in 0..3 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn m3_dag(a: &Mat3) -> Mat3 {
    let mut out = [[C64::zero(); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn m3_det(a: &Mat3) -> C64 {
    let c00 = a[1][1].mul(a[2][2]).sub(a[1][2].mul(a[2][1]));
    let c01 = a[1][2].mul(a[2][0]).sub(a[1][0].mul(a[2][2]));
    let c02 = a[1][0].mul(a[2][1]).sub(a[1][1].mul(a[2][0]));
    a[0][0].mul(c00).add(a[0][1].mul(c01)).add(a[0][2].mul(c02))
}

fn m3_inv(a: &Mat3) -> Option<Mat3> {
    let c00 = a[1][1].mul(a[2][2]).sub(a[1][2].mul(a[2][1]));
    let c01 = a[1][2].mul(a[2][0]).sub(a[1][0].mul(a[2][2]));
    let c02 = a[1][0].mul(a[2][1]).sub(a[1][1].mul(a[2][0]));
    let det = a[0][0].mul(c00).add(a[0][1].mul(c01)).add(a[0][2].mul(c02));
    if det.abs() < 1e-12 {
        return None;
    }
    let c10 = a[0][2].mul(a[2][1]).sub(a[0][1].mul(a[2][2]));
    let c11 = a[0][0].mul(a[2][2]).sub(a[0][2].mul(a[2][0]));
    let c12 = a[0][1].mul(a[2][0]).sub(a[0][0].mul(a[2][1]));
    let c20 = a[0][1].mul(a[1][2]).sub(a[0][2].mul(a[1][1]));
    let c21 = a[0][2].mul(a[1][0]).sub(a[0][0].mul(a[1][2]));
    let c22 = a[0][0].mul(a[1][1]).sub(a[0][1].mul(a[1][0]));
    Some([
        [c00.div(det), c10.div(det), c20.div(det)],
        [c01.div(det), c11.div(det), c21.div(det)],
        [c02.div(det), c12.div(det), c22.div(det)],
    ])
}

fn m3_commutator_frob(a: &Mat3, b: &Mat3) -> f64 {
    let ab = m3_mul(a, b);
    let ba = m3_mul(b, a);
    let mut sum = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            sum += ab[i][j].sub(ba[i][j]).norm_sq();
        }
    }
    sum.sqrt()
}

/// Exact one-sided complex Jacobi (Hestenes) SVD on 3x3 M:
/// returns ascending singular values and left-handed unitary U_L (columns diagonalize M^dag M)
/// without squaring the condition number, preserving full ~1e-15 precision at m_u / m_t ~ 1e-5.
fn left_svd_masses(m: &Mat3) -> ([f64; 3], Mat3) {
    let mut a = *m;
    let mut v = [
        [C64::one(), C64::zero(), C64::zero()],
        [C64::zero(), C64::one(), C64::zero()],
        [C64::zero(), C64::zero(), C64::one()],
    ];
    let pairs = [(0usize, 1usize), (0, 2), (1, 2)];
    for _ in 0..80 {
        let mut max_rel = 0.0_f64;
        for &(p, q) in &pairs {
            let mut app = 0.0_f64;
            let mut aqq = 0.0_f64;
            let mut apq = C64::zero();
            for k in 0..3 {
                app += a[k][p].norm_sq();
                aqq += a[k][q].norm_sq();
                apq = apq.add(a[k][p].conj().mul(a[k][q]));
            }
            let mag = apq.abs();
            let scale = (app * aqq).sqrt();
            if scale < 1e-300 || mag < 1e-16 * scale {
                continue;
            }
            let rel = mag / scale;
            if rel > max_rel {
                max_rel = rel;
            }
            let u = C64::new(apq.re / mag, apq.im / mag);
            let uc = u.conj();
            let tau = (aqq - app) / (2.0 * mag);
            let t = if tau >= 0.0 {
                1.0 / (tau + 1.0_f64.hypot(tau))
            } else {
                -1.0 / (-tau + 1.0_f64.hypot(tau))
            };
            let cc = 1.0 / 1.0_f64.hypot(t);
            let ss = t * cc;
            for k in 0..3 {
                let akp = a[k][p];
                let akq = a[k][q];
                a[k][p] = akp.scale(cc).add(uc.mul(akq).scale(-ss));
                a[k][q] = u.mul(akp).scale(ss).add(akq.scale(cc));
                let vkp = v[k][p];
                let vkq = v[k][q];
                v[k][p] = vkp.scale(cc).add(uc.mul(vkq).scale(-ss));
                v[k][q] = u.mul(vkp).scale(ss).add(vkq.scale(cc));
            }
        }
        if max_rel < 1e-15 {
            break;
        }
    }
    let mut norms = [0.0_f64; 3];
    for c in 0..3 {
        let mut s = 0.0_f64;
        for r in 0..3 {
            s += a[r][c].norm_sq();
        }
        norms[c] = s.sqrt();
    }
    let mut ord = [0usize, 1, 2];
    ord.sort_by(|&i, &j| {
        norms[i]
            .partial_cmp(&norms[j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let masses = [norms[ord[0]], norms[ord[1]], norms[ord[2]]];
    let mut u_out = [[C64::zero(); 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            u_out[r][c] = v[r][ord[c]];
        }
    }
    (masses, u_out)
}

#[derive(Clone, Copy, Debug)]
struct Mix3 {
    s12_sq: f64,
    s23_sq: f64,
    s13_sq: f64,
    abs_vus: f64,
    abs_vcb: f64,
    abs_vub: f64,
    j_cp: f64,
}

fn extract_mix3(u: &Mat3) -> Mix3 {
    let ue2 = u[0][1].norm_sq();
    let ue3 = u[0][2].norm_sq();
    let um3 = u[1][2].norm_sq();
    let c13_sq = (1.0 - ue3).max(1e-15);
    let s12_sq = (ue2 / c13_sq).clamp(0.0, 1.0);
    let s23_sq = (um3 / c13_sq).clamp(0.0, 1.0);
    let s13_sq = ue3.clamp(0.0, 1.0);
    let j_cp = u[0][1]
        .mul(u[1][2])
        .mul(u[0][2].conj())
        .mul(u[1][1].conj())
        .im;
    Mix3 {
        s12_sq,
        s23_sq,
        s13_sq,
        abs_vus: ue2.sqrt(),
        abs_vcb: um3.sqrt(),
        abs_vub: ue3.sqrt(),
        j_cp,
    }
}

// =================================================================================================
// PART 1: DISCRETE {3,4,3,4} CASIMIR + GOLDBERGER-WISE BULK-RADION POTENTIAL (k = 1..30)
// =================================================================================================

/// Exact {3,4,3,4} parabolic cusp-shell counts N_D from the Steinberg cubic recurrence:
/// N_0 = 1, N_1 = 18, N_2 = 330, N_3 = 6034, N_{D+4} = 21 N_{D+3} - 51 N_{D+2} + 23 N_{D+1}.
fn cusp_shell_counts(k_max: usize) -> Vec<f64> {
    let mut n = vec![0.0_f64; k_max + 1];
    n[0] = 1.0;
    if k_max >= 1 {
        n[1] = 18.0;
    }
    if k_max >= 2 {
        n[2] = 330.0;
    }
    if k_max >= 3 {
        n[3] = 6034.0;
    }
    for d in 0..k_max.saturating_sub(3) {
        n[d + 4] = 21.0 * n[d + 3] - 51.0 * n[d + 2] + 23.0 * n[d + 1];
    }
    n
}

#[derive(Clone, Copy, Debug)]
struct CasimirSpeciesSpec {
    name: &'static str,
    spin: &'static str,
    nu_eff: f64,
    dof: f64,
    fermion_sign: f64, // +1 bosonic, -1 fermionic
}

const CASIMIR_SPECIES: [CasimirSpeciesSpec; 3] = [
    CasimirSpeciesSpec {
        name: "minimally_coupled_scalar",
        spin: "0",
        nu_eff: 2.0,
        dof: 1.0,
        fermion_sign: 1.0,
    },
    CasimirSpeciesSpec {
        name: "dirac_fermion",
        spin: "1/2",
        nu_eff: 0.5,
        dof: 4.0,
        fermion_sign: -1.0,
    },
    CasimirSpeciesSpec {
        name: "gauge_vector",
        spin: "1",
        nu_eff: 1.0,
        dof: 3.0,
        fermion_sign: 1.0,
    },
];

/// Exact log det(-Delta_k + m_eff^2) for a k x k SPD tridiagonal slab operator with
/// diagonal d = 2 / eta0^2 + nu^2 and off-diagonal -b = -1 / eta0^2, via pivoted-ratio Cholesky.
fn tridiag_slab_log_det(k: usize, eta0: f64, nu_eff: f64) -> (f64, f64, f64) {
    let b = 1.0 / (eta0 * eta0);
    let d = 2.0 * b + nu_eff * nu_eff;
    let mut ell = d;
    let mut log_det = ell.ln();
    for _ in 1..k {
        ell = d - (b * b) / ell;
        log_det += ell.ln();
    }
    let cosh_theta = 1.0 + 0.5 * eta0 * eta0 * nu_eff * nu_eff;
    let theta = cosh_theta.acosh();
    let e_m2t = (-2.0 * theta).exp();
    let e_m2kt = (-2.0 * ((k + 1) as f64) * theta).exp();
    let log_det_analytic =
        (k as f64) * (b * theta.exp()).ln() - (-e_m2t).ln_1p() + (-e_m2kt).ln_1p();
    let v_ren_unit = 0.5 * (-e_m2kt).ln_1p();
    (log_det, (log_det - log_det_analytic).abs(), v_ren_unit)
}

/// Warped 4D IR-scale 1-loop Casimir energy per UV 4D unit volume (Goldberger-Rothstein scaling):
/// V_Cas^{4D}(k; s) = a(k)^4 * [ (-1)^F n_s / (16 pi^2) * (-1 / (4 (1 + nu^2))) + (1 / (16 pi^2)) V_ren(k; s) ].
fn casimir_warped_4d(k: usize, eta0: f64, spec: CasimirSpeciesSpec) -> f64 {
    let (_, _, v_ren_unit) = tridiag_slab_log_det(k, eta0, spec.nu_eff);
    let a4 = (-4.0 * eta0 * (k as f64)).exp();
    let loop_fac = 1.0 / (16.0 * PI * PI);
    let c_asymp = -spec.fermion_sign * spec.dof / (4.0 * (1.0 + spec.nu_eff * spec.nu_eff));
    let v_ren_signed = spec.fermion_sign * spec.dof * v_ren_unit;
    a4 * loop_fac * (c_asymp + v_ren_signed)
}

#[derive(Clone, Debug)]
struct CasimirSpeciesAudit {
    name: String,
    spin: String,
    nu_eff: f64,
    dof: f64,
    fermion_sign: f64,
    max_analytic_det_parity_err: f64,
    v_raw_k1: f64,
    v_raw_k19: f64,
    v_raw_k30: f64,
    density_per_shell_k1: f64,
    density_per_shell_k19: f64,
    density_per_shell_k30: f64,
    v_ren_k1: f64,
    v_ren_k19: f64,
    v_ren_k30: f64,
    v_warped_4d_k1: f64,
    v_warped_4d_k19: f64,
    v_warped_4d_k30: f64,
    ren_strictly_monotone: bool,
    warped_4d_strictly_monotone: bool,
    density_strictly_monotone: bool,
    has_interior_minimum: bool,
    runaway_direction: String,
}

fn run_casimir_audit(eta0: f64) -> (Vec<CasimirSpeciesAudit>, Vec<f64>, bool, String) {
    let mut audits = Vec::new();
    let mut combined_ren = vec![0.0_f64; 30];
    let mut combined_warped = vec![0.0_f64; 30];

    for spec in CASIMIR_SPECIES {
        let mut max_err = 0.0_f64;
        let mut v_raw = Vec::with_capacity(30);
        let mut v_dens = Vec::with_capacity(30);
        let mut v_ren = Vec::with_capacity(30);
        let mut v_w4 = Vec::with_capacity(30);

        for k in 1..=30 {
            let (log_det, parity_err, v_ren_unit) = tridiag_slab_log_det(k, eta0, spec.nu_eff);
            if parity_err > max_err {
                max_err = parity_err;
            }
            let raw = 0.5 * spec.fermion_sign * spec.dof * log_det;
            let dens = raw / (k as f64);
            let ren = spec.fermion_sign * spec.dof * v_ren_unit;
            let w4 = casimir_warped_4d(k, eta0, spec);
            v_raw.push(raw);
            v_dens.push(dens);
            v_ren.push(ren);
            v_w4.push(w4);
            combined_ren[k - 1] += ren;
            combined_warped[k - 1] += w4;
        }

        let ren_inc = v_ren.windows(2).all(|w| w[1] > w[0]);
        let ren_dec = v_ren.windows(2).all(|w| w[1] < w[0]);
        let w4_inc = v_w4.windows(2).all(|w| w[1] > w[0]);
        let w4_dec = v_w4.windows(2).all(|w| w[1] < w[0]);
        let dens_inc = v_dens.windows(2).all(|w| w[1] > w[0]);
        let dens_dec = v_dens.windows(2).all(|w| w[1] < w[0]);
        let has_int_min = (1..29).any(|i| v_w4[i] < v_w4[i - 1] && v_w4[i] < v_w4[i + 1])
            || (1..29).any(|i| v_ren[i] < v_ren[i - 1] && v_ren[i] < v_ren[i + 1]);
        let direction = if w4_inc && ren_inc {
            "attractive_collapse_to_k_1"
        } else if w4_dec && ren_dec {
            "repulsive_runaway_to_k_infty"
        } else {
            "non_monotone"
        };

        audits.push(CasimirSpeciesAudit {
            name: spec.name.to_string(),
            spin: spec.spin.to_string(),
            nu_eff: spec.nu_eff,
            dof: spec.dof,
            fermion_sign: spec.fermion_sign,
            max_analytic_det_parity_err: max_err,
            v_raw_k1: v_raw[0],
            v_raw_k19: v_raw[18],
            v_raw_k30: v_raw[29],
            density_per_shell_k1: v_dens[0],
            density_per_shell_k19: v_dens[18],
            density_per_shell_k30: v_dens[29],
            v_ren_k1: v_ren[0],
            v_ren_k19: v_ren[18],
            v_ren_k30: v_ren[29],
            v_warped_4d_k1: v_w4[0],
            v_warped_4d_k19: v_w4[18],
            v_warped_4d_k30: v_w4[29],
            ren_strictly_monotone: ren_inc || ren_dec,
            warped_4d_strictly_monotone: w4_inc || w4_dec,
            density_strictly_monotone: dens_inc || dens_dec,
            has_interior_minimum: has_int_min,
            runaway_direction: direction.to_string(),
        });
    }

    let comb_int_min = (1..29).any(|i| {
        combined_warped[i] < combined_warped[i - 1] && combined_warped[i] < combined_warped[i + 1]
    }) || (1..29).any(|i| {
        combined_ren[i] < combined_ren[i - 1] && combined_ren[i] < combined_ren[i + 1]
    });
    let comb_dec = combined_warped.windows(2).all(|w| w[1] < w[0])
        && combined_ren.windows(2).all(|w| w[1] < w[0]);
    let comb_dir = if comb_dec {
        "repulsive_runaway_to_k_infty".to_string()
    } else {
        "non_monotone".to_string()
    };

    (audits, combined_warped, comb_int_min, comb_dir)
}

/// Exact Thomas tridiagonal linear solver for constant-coefficient SPD matrix
/// (diag = d, off-diag = -b) of dimension n >= 1 with right-hand side rhs.
fn solve_spd_tridiag_toeplitz(n: usize, d: f64, b: f64, rhs: &[f64]) -> (Vec<f64>, f64) {
    if n == 0 {
        return (Vec::new(), 0.0);
    }
    let mut c_prime = vec![0.0_f64; n];
    let mut d_prime = vec![0.0_f64; n];
    c_prime[0] = -b / d;
    d_prime[0] = rhs[0] / d;
    for i in 1..n {
        let denom = d + b * c_prime[i - 1];
        c_prime[i] = if i + 1 < n { -b / denom } else { 0.0 };
        d_prime[i] = (rhs[i] + b * d_prime[i - 1]) / denom;
    }
    let mut x = vec![0.0_f64; n];
    x[n - 1] = d_prime[n - 1];
    for i in (0..n - 1).rev() {
        x[i] = d_prime[i] - c_prime[i] * x[i + 1];
    }
    let mut max_res = 0.0_f64;
    for i in 0..n {
        let mut lhs = d * x[i];
        if i > 0 {
            lhs -= b * x[i - 1];
        }
        if i + 1 < n {
            lhs -= b * x[i + 1];
        }
        max_res = max_res.max((lhs - rhs[i]).abs());
    }
    (x, max_res)
}

#[derive(Clone, Copy, Debug)]
struct GwEvalResult {
    delta_v_gw: f64,
    v_ir_bracket: f64,
    v_uv_const: f64,
    closed_form_rel_err: f64,
    bvp_linear_residual: f64,
}

/// Exact discrete Goldberger-Wise BVP solver on {3,4,3,4} cusp slab z in {0..=k}.
/// Decomposes Phi(z) = v0 * lambda_R^{-eps * z} + delta_Phi(z) and solves the exact rescaled
/// SPD tridiagonal system M_tilde * psi_hat = rhs_hat via Thomas algorithm with zero cancellation
/// even at k = 30 (lambda_R^{-4k} ~ 1e-92).
fn eval_discrete_gw(k: usize, eta0: f64, eps_phi: f64, v0: f64, vk: f64) -> GwEvalResult {
    let nu = 2.0 + eps_phi;
    let nu_eta = nu * eta0;
    let coth_ne = nu_eta.cosh() / nu_eta.sinh();
    let b_tilde = nu / nu_eta.sinh();
    let a0 = nu * coth_ne - 2.0;
    let c0_tilde = nu * coth_ne + 2.0;
    let diag = 2.0 * nu * coth_ne;

    let rho_m_k = (-eps_phi * eta0 * (k as f64)).exp();
    let delta_k = vk - v0 * rho_m_k;

    let (psi_full, bvp_res) = if k <= 1 {
        (vec![0.0, delta_k], 0.0)
    } else {
        let n_int = k - 1;
        let mut rhs = vec![0.0_f64; n_int];
        rhs[n_int - 1] = b_tilde * delta_k;
        let (psi_int, res) = solve_spd_tridiag_toeplitz(n_int, diag, b_tilde, &rhs);
        let mut full = Vec::with_capacity(k + 1);
        full.push(0.0);
        full.extend_from_slice(&psi_int);
        full.push(delta_k);
        (full, res)
    };

    let mut e_hat = 0.0_f64;
    for z in 0..k {
        let p0 = psi_full[z];
        let p1 = psi_full[z + 1];
        e_hat += 0.5 * (a0 * p0 * p0 - 2.0 * b_tilde * p0 * p1 + c0_tilde * p1 * p1);
    }

    let v_ir_bracket = e_hat + 0.5 * eps_phi * delta_k * delta_k - 0.5 * eps_phi * vk * vk;
    let r_k = (-4.0 * eta0 * (k as f64)).exp();
    let delta_v_gw = r_k * v_ir_bracket;
    let v_uv_const = 0.5 * eps_phi * v0 * v0;

    // Cross-check against exact closed-form discrete Goldberger-Wise identity.
    let denom = 1.0 - (-2.0 * nu * eta0 * (k as f64)).exp();
    let v_ir_exact = 0.5 * ((4.0 + 2.0 * eps_phi) / denom * delta_k * delta_k - eps_phi * vk * vk);
    let scale = v_ir_exact.abs().max(1e-30);
    let rel_err = (v_ir_bracket - v_ir_exact).abs() / scale;

    GwEvalResult {
        delta_v_gw,
        v_ir_bracket,
        v_uv_const,
        closed_form_rel_err: rel_err,
        bvp_linear_residual: bvp_res,
    }
}

/// Sub-shell finite-volume tridiagonal discretization with M sub-steps per {3,4,3,4} shell
/// (converging at O(1/M^2) to exact transfer-matched GW; M = 1 exposes the coarse stiffness shift).
fn eval_subshell_fv_gw_bracket(k: usize, eta0: f64, eps_phi: f64, v0: f64, vk: f64, m_sub: usize) -> f64 {
    let h = eta0 / (m_sub as f64);
    let m_sq = eps_phi * (4.0 + eps_phi);
    let n_total = k * m_sub;
    let r_step = (-4.0 * h).exp();
    let b_sub = 1.0 / (h * h);
    let d_sub = (r_step.sqrt() + 1.0 / r_step.sqrt()) * b_sub + m_sq;
    // Characteristic slow/fast roots rho_sub of the M-sub-step finite-volume operator.
    let sum_roots = (d_sub / b_sub) / r_step.sqrt();
    let prod_roots = 1.0 / r_step;
    let disc = (sum_roots * sum_roots - 4.0 * prod_roots).max(0.0).sqrt();
    let rho_sub_m = 0.5 * (sum_roots - disc);
    let rho_sub_p = 0.5 * (sum_roots + disc);
    let c0_eff = r_step.sqrt() / h;
    let rho_k = rho_sub_m.powi(n_total as i32);
    let ratio_k = (rho_sub_m / rho_sub_p).powi(n_total as i32);
    let delta_k = vk - v0 * rho_k;
    // Exact discrete on-shell IR bracket for the M-sub-step trapezoidal finite-volume operator
    // (half-cell mass weight at the IR boundary removes O(h) endpoint error -> pure O(1/M^2)).
    0.5 * c0_eff
        * ((rho_sub_p - rho_sub_m) / (1.0 - ratio_k) * delta_k * delta_k
            - ((1.0 - rho_sub_m) + 0.5 * h * h * m_sq / r_step.sqrt()) * vk * vk)
}

fn gw_u_min(eps_phi: f64) -> f64 {
    let m_phi = (eps_phi * (4.0 + eps_phi)).sqrt();
    (4.0 + eps_phi + m_phi) / (4.0 + 2.0 * eps_phi)
}

fn gw_x_star_continuous(eta0: f64, eps_phi: f64, ratio_v0_vk: f64) -> f64 {
    let u_min = gw_u_min(eps_phi);
    (ratio_v0_vk / u_min).ln() / (eps_phi * eta0)
}

/// Naturalness sensitivities |d ln x* / d ln eps_phi| and |d ln x* / d ln(v0/vk)|.
fn gw_naturalness_sensitivities(eta0: f64, eps_phi: f64, ratio_v0_vk: f64) -> (f64, f64) {
    let x0 = gw_x_star_continuous(eta0, eps_phi, ratio_v0_vk);
    let u_min = gw_u_min(eps_phi);
    let sens_ratio = (1.0 / (ratio_v0_vk / u_min).ln()).abs();
    let deps = 1e-6 * eps_phi;
    let x_plus = gw_x_star_continuous(eta0, eps_phi + deps, ratio_v0_vk);
    let x_minus = gw_x_star_continuous(eta0, eps_phi - deps, ratio_v0_vk);
    let dx_deps = (x_plus - x_minus) / (2.0 * deps);
    let sens_eps = (eps_phi * dx_deps / x0).abs();
    (sens_eps, sens_ratio)
}

#[derive(Clone, Debug)]
struct GwGridPoint {
    eps_phi: f64,
    m_phi: f64,
    v0_over_vk: f64,
    x_star_cont: f64,
    k_star_gw: usize,
    k_star_tot: usize,
    is_interior_gw: bool,
    is_interior_tot: bool,
    v_gw_min: f64,
    v_tot_min: f64,
    curvature_gw: f64,
    curvature_tot: f64,
    sens_eps: f64,
    sens_ratio: f64,
    max_bvp_residual: f64,
    max_closed_form_rel_err: f64,
    lambda_ir_gev: f64,
}

#[derive(Clone, Debug)]
struct GwK19LocusRow {
    label: String,
    fixed_param: String,
    fixed_value: f64,
    solved_param: String,
    bracket_lo: f64,
    bracket_hi: f64,
    midpoint: f64,
    k_star_gw_at_mid: usize,
    k_star_tot_at_mid: usize,
    curvature_gw_at_mid: f64,
    curvature_tot_at_mid: f64,
    sens_eps_at_mid: f64,
    sens_ratio_at_mid: f64,
}

fn find_k_min(vals: &[f64]) -> (usize, bool, f64, f64) {
    let mut best_idx = 0usize;
    let mut best_val = vals[0];
    for (idx, &v) in vals.iter().enumerate().skip(1) {
        if v < best_val {
            best_val = v;
            best_idx = idx;
        }
    }
    let k_star = best_idx + 1;
    let is_interior = best_idx > 0 && best_idx + 1 < vals.len();
    let curvature = if is_interior {
        vals[best_idx + 1] - 2.0 * vals[best_idx] + vals[best_idx - 1]
    } else {
        0.0
    };
    (k_star, is_interior, best_val, curvature)
}

fn scan_gw_grid(
    eta0: f64,
    combined_casimir_4d: &[f64],
    eps_list: &[f64],
    ratio_list: &[f64],
) -> Vec<GwGridPoint> {
    let vk = 1.0_f64;
    let mut rows = Vec::new();
    for &eps_phi in eps_list {
        let m_phi = (eps_phi * (4.0 + eps_phi)).sqrt();
        for &ratio in ratio_list {
            let v0 = ratio * vk;
            let mut v_gw_vals = Vec::with_capacity(30);
            let mut v_tot_vals = Vec::with_capacity(30);
        let mut max_res = 0.0_f64;
        let mut max_rel = 0.0_f64;
        let mut v_uv_check = 0.0_f64;
        for k in 1..=30 {
            let res = eval_discrete_gw(k, eta0, eps_phi, v0, vk);
            v_uv_check = res.v_uv_const;
            max_res = max_res.max(res.bvp_linear_residual);
            max_rel = max_rel.max(res.closed_form_rel_err);
            v_gw_vals.push(res.delta_v_gw);
            v_tot_vals.push(res.delta_v_gw + combined_casimir_4d[k - 1]);
        }
        assert!(v_uv_check >= 0.0);
            let (k_gw, int_gw, min_gw, curv_gw) = find_k_min(&v_gw_vals);
            let (k_tot, int_tot, min_tot, curv_tot) = find_k_min(&v_tot_vals);
            let x_cont = gw_x_star_continuous(eta0, eps_phi, ratio);
            let (sens_eps, sens_ratio) = gw_naturalness_sensitivities(eta0, eps_phi, ratio);
            let lam_ir = M_PL_RED_GEV * LAMBDA_R.powi(-(k_gw as i32));
            rows.push(GwGridPoint {
                eps_phi,
                m_phi,
                v0_over_vk: ratio,
                x_star_cont: x_cont,
                k_star_gw: k_gw,
                k_star_tot: k_tot,
                is_interior_gw: int_gw,
                is_interior_tot: int_tot,
                v_gw_min: min_gw,
                v_tot_min: min_tot,
                curvature_gw: curv_gw,
                curvature_tot: curv_tot,
                sens_eps,
                sens_ratio,
                max_bvp_residual: max_res,
                max_closed_form_rel_err: max_rel,
                lambda_ir_gev: lam_ir,
            });
        }
    }
    rows
}

fn solve_eps_for_target_x(eta0: f64, ratio: f64, target_x: f64) -> f64 {
    let mut lo = 1e-4_f64;
    let mut hi = 0.8_f64;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let x = gw_x_star_continuous(eta0, mid, ratio);
        if x > target_x {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn find_k19_bracket_for_fixed_eps(eta0: f64, eps_phi: f64) -> (f64, f64) {
    // Bracket strictly around the exact continuous optima x*=18, 19, 20 where delta_v_gw < 0.
    let vk = 1.0_f64;
    let u_min = gw_u_min(eps_phi);
    let r18 = u_min * (18.0 * eps_phi * eta0).exp();
    let r19 = u_min * (19.0 * eps_phi * eta0).exp();
    let r20 = u_min * (20.0 * eps_phi * eta0).exp();

    let mut lo = r18;
    let mut hi = r19;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let d18 = eval_discrete_gw(18, eta0, eps_phi, mid, vk).delta_v_gw;
        let d19 = eval_discrete_gw(19, eta0, eps_phi, mid, vk).delta_v_gw;
        if d19 < d18 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    let r_lo = 0.5 * (lo + hi);

    let mut lo2 = r19;
    let mut hi2 = r20;
    for _ in 0..80 {
        let mid = 0.5 * (lo2 + hi2);
        let d19 = eval_discrete_gw(19, eta0, eps_phi, mid, vk).delta_v_gw;
        let d20 = eval_discrete_gw(20, eta0, eps_phi, mid, vk).delta_v_gw;
        if d20 < d19 {
            hi2 = mid;
        } else {
            lo2 = mid;
        }
    }
    let r_hi = 0.5 * (lo2 + hi2);
    (r_lo, r_hi)
}

fn find_k19_bracket_for_fixed_ratio(eta0: f64, ratio: f64) -> (f64, f64) {
    let vk = 1.0_f64;
    // Larger eps_phi => smaller k*. Bracket strictly between exact x*=20, 19, 18 optima.
    let e20 = solve_eps_for_target_x(eta0, ratio, 20.0);
    let e19 = solve_eps_for_target_x(eta0, ratio, 19.0);
    let e18 = solve_eps_for_target_x(eta0, ratio, 18.0);

    let mut lo = e20;
    let mut hi = e19;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let d19 = eval_discrete_gw(19, eta0, mid, ratio, vk).delta_v_gw;
        let d20 = eval_discrete_gw(20, eta0, mid, ratio, vk).delta_v_gw;
        if d19 < d20 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    let eps_lo = 0.5 * (lo + hi);

    let mut lo2 = e19;
    let mut hi2 = e18;
    for _ in 0..80 {
        let mid = 0.5 * (lo2 + hi2);
        let d18 = eval_discrete_gw(18, eta0, mid, ratio, vk).delta_v_gw;
        let d19 = eval_discrete_gw(19, eta0, mid, ratio, vk).delta_v_gw;
        if d19 < d18 {
            lo2 = mid;
        } else {
            hi2 = mid;
        }
    }
    let eps_hi = 0.5 * (lo2 + hi2);
    (eps_lo, eps_hi)
}

fn build_k19_locus(eta0: f64, combined_casimir_4d: &[f64]) -> Vec<GwK19LocusRow> {
    let mut out = Vec::new();
    let vk = 1.0_f64;

    // 1. Fixed eps_phi = 0.05 -> natural O(1) v0/vk bracket
    let (r_lo, r_hi) = find_k19_bracket_for_fixed_eps(eta0, 0.05);
    let r_mid = 0.5 * (r_lo + r_hi);
    let mut v_gw = Vec::with_capacity(30);
    let mut v_tot = Vec::with_capacity(30);
    for k in 1..=30 {
        let g = eval_discrete_gw(k, eta0, 0.05, r_mid, vk).delta_v_gw;
        v_gw.push(g);
        v_tot.push(g + combined_casimir_4d[k - 1]);
    }
    let (k_gw, _, _, c_gw) = find_k_min(&v_gw);
    let (k_tot, _, _, c_tot) = find_k_min(&v_tot);
    let (se, sr) = gw_naturalness_sensitivities(eta0, 0.05, r_mid);
    out.push(GwK19LocusRow {
        label: "fixed_eps_0.05".to_string(),
        fixed_param: "eps_phi".to_string(),
        fixed_value: 0.05,
        solved_param: "v0_over_vk".to_string(),
        bracket_lo: r_lo,
        bracket_hi: r_hi,
        midpoint: r_mid,
        k_star_gw_at_mid: k_gw,
        k_star_tot_at_mid: k_tot,
        curvature_gw_at_mid: c_gw,
        curvature_tot_at_mid: c_tot,
        sens_eps_at_mid: se,
        sens_ratio_at_mid: sr,
    });

    // 2. Fixed v0/vk in {3, 5, 10} -> natural O(1) eps_phi brackets
    for &(label, ratio) in &[
        ("fixed_ratio_3", 3.0_f64),
        ("fixed_ratio_5", 5.0_f64),
        ("fixed_ratio_10", 10.0_f64),
    ] {
        let (e_lo, e_hi) = find_k19_bracket_for_fixed_ratio(eta0, ratio);
        let e_mid = 0.5 * (e_lo + e_hi);
        let mut vg = Vec::with_capacity(30);
        let mut vt = Vec::with_capacity(30);
        for k in 1..=30 {
            let g = eval_discrete_gw(k, eta0, e_mid, ratio, vk).delta_v_gw;
            vg.push(g);
            vt.push(g + combined_casimir_4d[k - 1]);
        }
        let (kg, _, _, cg) = find_k_min(&vg);
        let (kt, _, _, ct) = find_k_min(&vt);
        let (se2, sr2) = gw_naturalness_sensitivities(eta0, e_mid, ratio);
        out.push(GwK19LocusRow {
            label: label.to_string(),
            fixed_param: "v0_over_vk".to_string(),
            fixed_value: ratio,
            solved_param: "eps_phi".to_string(),
            bracket_lo: e_lo,
            bracket_hi: e_hi,
            midpoint: e_mid,
            k_star_gw_at_mid: kg,
            k_star_tot_at_mid: kt,
            curvature_gw_at_mid: cg,
            curvature_tot_at_mid: ct,
            sens_eps_at_mid: se2,
            sens_ratio_at_mid: sr2,
        });
    }

    out
}

// =================================================================================================
// PART 2: FINITE-GROUP 2T / A_4 / S_4 MODULAR FLAVOR FIXED-POINT AUDIT (tau = i, omega, i*infty)
// =================================================================================================

/// Exact Dedekind eta(tau) via Euler's pentagonal number theorem:
/// eta(tau) = q^{1/24} * sum_{n=-inf}^{inf} (-1)^n q^{n(3n-1)/2}, q = exp(2 pi i tau).
fn dedekind_eta(tau: C64) -> C64 {
    let q_1_24 = C64::new(-2.0 * PI * tau.im / 24.0, 2.0 * PI * tau.re / 24.0).exp();
    let q = C64::new(-2.0 * PI * tau.im, 2.0 * PI * tau.re).exp();
    let mut sum = C64::one();
    if q.abs() < 1e-16 {
        return q_1_24;
    }
    let q_pow = |exp_int: usize| -> C64 {
        let mut res = C64::one();
        let mut base = q;
        let mut e = exp_int;
        while e > 0 {
            if (e & 1) == 1 {
                res = res.mul(base);
            }
            base = base.mul(base);
            e >>= 1;
        }
        res
    };
    for n in 1usize..=40 {
        let e1 = n * (3 * n - 1) / 2;
        let e2 = n * (3 * n + 1) / 2;
        let t1 = q_pow(e1);
        let t2 = q_pow(e2);
        let sign = if n % 2 == 1 { -1.0 } else { 1.0 };
        sum = sum.add(t1.add(t2).scale(sign));
        if t1.abs() < 1e-17 && t2.abs() < 1e-17 {
            break;
        }
    }
    q_1_24.mul(sum)
}

/// Exact normalized logarithmic derivative of Dedekind eta:
/// f(z) = (i / (2 pi)) eta'(z) / eta(z) = -1/24 + sum_{n=1}^inf n q_z^n / (1 - q_z^n).
fn eta_log_deriv_norm(z: C64) -> C64 {
    let q = C64::new(-2.0 * PI * z.im, 2.0 * PI * z.re).exp();
    let mut sum = C64::new(-1.0 / 24.0, 0.0);
    if q.abs() < 1e-16 {
        return sum;
    }
    let mut qn = q;
    for n in 1..=200 {
        let term = qn.scale(n as f64).div(C64::one().sub(qn));
        sum = sum.add(term);
        if term.abs() < 1e-17 {
            break;
        }
        qn = qn.mul(q);
    }
    sum
}

/// Exact level-3 (Gamma_3 ~= A_4) weight-2 modular triplet Y^{(2)}_3(tau) = (Y_1, Y_2, Y_3).
fn modular_a4_y2(tau: C64) -> [C64; 3] {
    let f0 = eta_log_deriv_norm(tau.scale(1.0 / 3.0));
    let f1 = eta_log_deriv_norm(tau.add(C64::one()).scale(1.0 / 3.0));
    let f2 = eta_log_deriv_norm(tau.add(C64::new(2.0, 0.0)).scale(1.0 / 3.0));
    let f3 = eta_log_deriv_norm(tau.scale(3.0));
    let y1 = f0.add(f1).add(f2).sub(f3.scale(27.0));
    let y2 = f0.add(OMEGA2.mul(f1)).add(OMEGA.mul(f2)).scale(-2.0);
    let y3 = f0.add(OMEGA.mul(f1)).add(OMEGA2.mul(f2)).scale(-2.0);
    [y1, y2, y3]
}

/// Exact level-3 double-cover (Gamma_3' ~= 2T = SL(2,3)) weight-1 doublet Y^{(1)}_2(tau) = (u_1, u_2)
/// satisfying Y_1 = u_1^2, Y_2 = -sqrt(2) u_1 u_2, Y_3 = -u_2^2 identically for all tau.
fn modular_2t_y1_doublet(tau: C64) -> [C64; 2] {
    let e_tau = dedekind_eta(tau);
    let e_t3 = dedekind_eta(tau.scale(1.0 / 3.0));
    let e_3t = dedekind_eta(tau.scale(3.0));
    let e_t3_cubed = e_t3.mul(e_t3).mul(e_t3);
    let e_3t_cubed = e_3t.mul(e_3t).mul(e_3t);
    let e1 = e_3t_cubed.div(e_tau);
    let e0 = e_t3_cubed.div(e_tau).add(e1.scale(3.0));
    [e0, e1.scale(3.0 * SQRT2)]
}

/// Exact A_4 weight-4 tensor products: (Y^{(4)}_3, Y^{(4)}_1, Y^{(4)}_{1'}, Y^{(4)}_{1''}).
fn modular_a4_y4(y: [C64; 3]) -> ([C64; 3], C64, C64, C64) {
    let y3_4 = [
        y[0].mul(y[0]).sub(y[1].mul(y[2])),
        y[2].mul(y[2]).sub(y[0].mul(y[1])),
        y[1].mul(y[1]).sub(y[0].mul(y[2])),
    ];
    let y1_4 = y[0].mul(y[0]).add(y[1].mul(y[2]).scale(2.0));
    let y1p_4 = y[2].mul(y[2]).add(y[0].mul(y[1]).scale(2.0));
    let y1pp_4 = y[1].mul(y[1]).add(y[0].mul(y[2]).scale(2.0));
    (y3_4, y1_4, y1p_4, y1pp_4)
}

/// Exact A_4 weight-6 tensor products: (Y^{(6)}_1, Y^{(6)}_{3,1}, Y^{(6)}_{3,2}).
fn modular_a4_y6(y: [C64; 3]) -> (C64, [C64; 3], [C64; 3]) {
    let (_, y1_4, y1p_4, _) = modular_a4_y4(y);
    let y1_6 = y[0]
        .mul(y[0])
        .mul(y[0])
        .add(y[1].mul(y[1]).mul(y[1]))
        .add(y[2].mul(y[2]).mul(y[2]))
        .sub(y[0].mul(y[1]).mul(y[2]).scale(3.0));
    let y3_6_1 = [y1_4.mul(y[0]), y1_4.mul(y[1]), y1_4.mul(y[2])];
    let y3_6_2 = [y1p_4.mul(y[2]), y1p_4.mul(y[0]), y1p_4.mul(y[1])];
    (y1_6, y3_6_1, y3_6_2)
}

/// Exact level-4 (Gamma_4 ~= S_4) Jacobi theta generators theta_3(2 tau) and theta_2(2 tau)
/// and resulting weight-2 doublet Y^{(2)}_2 and triplet Y^{(2)}_{3'}.
fn modular_s4_y2(tau: C64) -> ([C64; 2], [C64; 3]) {
    let q = C64::new(-2.0 * PI * tau.im, 2.0 * PI * tau.re).exp();
    let q_quarter = C64::new(-0.5 * PI * tau.im, 0.5 * PI * tau.re).exp();
    let mut th1 = C64::one();
    let mut th2 = C64::zero();
    for n in 1usize..=25 {
        let mut p = C64::one();
        let mut base = q;
        let mut e = n * n;
        while e > 0 {
            if (e & 1) == 1 {
                p = p.mul(base);
            }
            base = base.mul(base);
            e >>= 1;
        }
        th1 = th1.add(p.scale(2.0));
        if p.abs() < 1e-17 {
            break;
        }
    }
    for n in 0usize..=25 {
        let mut p = C64::one();
        let mut base = q;
        let mut e = n * (n + 1);
        while e > 0 {
            if (e & 1) == 1 {
                p = p.mul(base);
            }
            base = base.mul(base);
            e >>= 1;
        }
        let term = q_quarter.mul(p).scale(2.0);
        th2 = th2.add(term);
        if term.abs() < 1e-17 {
            break;
        }
    }
    let t1_2 = th1.mul(th1);
    let t2_2 = th2.mul(th2);
    let t1_4 = t1_2.mul(t1_2);
    let t2_4 = t2_2.mul(t2_2);
    let y_doublet = [t1_4.add(t2_4), t1_2.mul(t2_2).scale(2.0 * SQRT3)];
    let y_triplet = [
        t1_4.sub(t2_4).scale(1.0 / SQRT2),
        t1_2.mul(th1).mul(th2).scale(2.0),
        th1.mul(t2_2).mul(th2).scale(2.0),
    ];
    (y_doublet, y_triplet)
}

fn rho_a4_s(v: [C64; 3]) -> [C64; 3] {
    let t = 1.0 / 3.0;
    [
        v[0].neg().add(v[1].scale(2.0)).add(v[2].scale(2.0)).scale(t),
        v[0].scale(2.0).sub(v[1]).add(v[2].scale(2.0)).scale(t),
        v[0].scale(2.0).add(v[1].scale(2.0)).sub(v[2]).scale(t),
    ]
}

fn rho_a4_t(v: [C64; 3]) -> [C64; 3] {
    [v[0], OMEGA.mul(v[1]), OMEGA2.mul(v[2])]
}

fn rho_2t_s(v: [C64; 2]) -> [C64; 2] {
    let s3 = 1.0 / SQRT3;
    let c = C64::new(0.0, -s3);
    [
        c.mul(v[0].add(v[1].scale(SQRT2))),
        c.mul(v[0].scale(SQRT2).sub(v[1])),
    ]
}

fn rho_2t_t(v: [C64; 2]) -> [C64; 2] {
    [v[0], OMEGA.mul(v[1])]
}

fn rho_s4_2_s(v: [C64; 2]) -> [C64; 2] {
    [
        v[0].scale(-0.5).sub(v[1].scale(0.5 * SQRT3)),
        v[0].scale(-0.5 * SQRT3).add(v[1].scale(0.5)),
    ]
}

fn rho_s4_2_t(v: [C64; 2]) -> [C64; 2] {
    [v[0], v[1].neg()]
}

fn rho_s4_3p_s(v: [C64; 3]) -> [C64; 3] {
    let s2 = 1.0 / SQRT2;
    [
        v[1].add(v[2]).scale(-s2),
        v[0].scale(-s2).sub(v[1].scale(0.5)).add(v[2].scale(0.5)),
        v[0].scale(-s2).add(v[1].scale(0.5)).sub(v[2].scale(0.5)),
    ]
}

fn rho_s4_3p_t(v: [C64; 3]) -> [C64; 3] {
    [v[0], I_UNIT.mul(v[1]), I_UNIT.neg().mul(v[2])]
}

fn vec3_max_err(a: [C64; 3], b: [C64; 3]) -> f64 {
    a[0].sub(b[0])
        .abs()
        .max(a[1].sub(b[1]).abs())
        .max(a[2].sub(b[2]).abs())
}

fn vec2_max_err(a: [C64; 2], b: [C64; 2]) -> f64 {
    a[0].sub(b[0]).abs().max(a[1].sub(b[1]).abs())
}

fn mobius_s(tau: C64) -> C64 {
    C64::new(-1.0, 0.0).div(tau)
}

fn mobius_t(tau: C64) -> C64 {
    tau.add(C64::one())
}

fn a4_circ_mat(y: [C64; 3]) -> Mat3 {
    [
        [y[0], y[2], y[1]],
        [y[1], y[0], y[2]],
        [y[2], y[1], y[0]],
    ]
}

fn a4_diag_circ(alphas: [f64; 3], y: [C64; 3]) -> Mat3 {
    let c = a4_circ_mat(y);
    [
        [
            c[0][0].scale(alphas[0]),
            c[0][1].scale(alphas[0]),
            c[0][2].scale(alphas[0]),
        ],
        [
            c[1][0].scale(alphas[1]),
            c[1][1].scale(alphas[1]),
            c[1][2].scale(alphas[1]),
        ],
        [
            c[2][0].scale(alphas[2]),
            c[2][1].scale(alphas[2]),
            c[2][2].scale(alphas[2]),
        ],
    ]
}

fn a4_nu_weinberg_mat(y: [C64; 3]) -> Mat3 {
    [
        [y[0].scale(2.0), y[2].neg(), y[1].neg()],
        [y[2].neg(), y[1].scale(2.0), y[0].neg()],
        [y[1].neg(), y[0].neg(), y[2].scale(2.0)],
    ]
}

fn a4_antisym_triplet_mat(y: [C64; 3]) -> Mat3 {
    [
        [C64::zero(), y[2], y[1].neg()],
        [y[2].neg(), C64::zero(), y[0]],
        [y[1], y[0].neg(), C64::zero()],
    ]
}

fn m3_add_scaled(a: &Mat3, b: &Mat3, g: C64) -> Mat3 {
    let mut out = [[C64::zero(); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][j].add(g.mul(b[i][j]));
        }
    }
    out
}

#[derive(Clone, Debug)]
struct ModularCovariancePoint {
    label: String,
    tau_re: f64,
    tau_im: f64,
    eta_s_err: f64,
    eta_t_err: f64,
    y2_s_err: f64,
    y2_t_err: f64,
    y2_alg_rel_err: f64,
    y1_2t_s_err: f64,
    y1_2t_t_err: f64,
    veronese_2t_to_a4_err: f64,
    y4_3_s_err: f64,
    y4_3_t_err: f64,
    y6_3_1_s_err: f64,
    y6_3_2_s_err: f64,
    s4_2_s_err: f64,
    s4_2_t_err: f64,
    s4_3p_s_err: f64,
    s4_3p_t_err: f64,
    y1_re: f64,
    y1_im: f64,
    y2_re: f64,
    y2_im: f64,
    y3_re: f64,
    y3_im: f64,
    y4_1_abs: f64,
    y6_1_abs: f64,
}

fn audit_modular_point(label: &str, tau: C64) -> ModularCovariancePoint {
    let s_tau = mobius_s(tau);
    let t_tau = mobius_t(tau);

    let eta_tau = dedekind_eta(tau);
    let eta_s = dedekind_eta(s_tau);
    let eta_t = dedekind_eta(t_tau);
    let sqrt_neg_i_tau = I_UNIT.neg().mul(tau).sqrt_principal();
    let eta_s_err = eta_s.sub(sqrt_neg_i_tau.mul(eta_tau)).abs();
    let phase_t = C64::new(0.0, PI / 12.0).exp();
    let eta_t_err = eta_t.sub(phase_t.mul(eta_tau)).abs();

    let y = modular_a4_y2(tau);
    let y_s = modular_a4_y2(s_tau);
    let y_t = modular_a4_y2(t_tau);
    let tau2 = tau.mul(tau);
    let rho_s_y = rho_a4_s(y);
    // Note: tau^2 * rho_A4(S) = (-i tau)^2 * (-rho_A4(S)) identically.
    let y_s_expected = [
        tau2.mul(rho_s_y[0]),
        tau2.mul(rho_s_y[1]),
        tau2.mul(rho_s_y[2]),
    ];
    let y2_s_err = vec3_max_err(y_s, y_s_expected);
    let y2_t_err = vec3_max_err(y_t, rho_a4_t(y));
    let y2_alg_rel_err = y[1].mul(y[1]).add(y[0].mul(y[2]).scale(2.0)).abs();

    // 2T weight-1 doublet & Veronese square check
    let u = modular_2t_y1_doublet(tau);
    let u_s = modular_2t_y1_doublet(s_tau);
    let u_t = modular_2t_y1_doublet(t_tau);
    let rho2_s_u = rho_2t_s(u);
    let y1_2t_s_err = vec2_max_err(u_s, [tau.mul(rho2_s_u[0]), tau.mul(rho2_s_u[1])]);
    let y1_2t_t_err = vec2_max_err(u_t, rho_2t_t(u));
    let veronese = [
        u[0].mul(u[0]),
        u[0].mul(u[1]).scale(-SQRT2),
        u[1].mul(u[1]).neg(),
    ];
    let veronese_2t_to_a4_err = vec3_max_err(veronese, y);

    // Weight-4 and weight-6 A_4 covariance
    let (y4_3, y4_1, _, _) = modular_a4_y4(y);
    let (y4_3_s, _, _, _) = modular_a4_y4(y_s);
    let (y4_3_t, _, _, _) = modular_a4_y4(y_t);
    let tau4 = tau2.mul(tau2);
    let rho_s_y4 = rho_a4_s(y4_3);
    let y4_3_s_err = vec3_max_err(
        y4_3_s,
        [
            tau4.mul(rho_s_y4[0]),
            tau4.mul(rho_s_y4[1]),
            tau4.mul(rho_s_y4[2]),
        ],
    );
    let y4_3_t_err = vec3_max_err(y4_3_t, rho_a4_t(y4_3));

    let (y6_1, y6_3_1, y6_3_2) = modular_a4_y6(y);
    let (_, y6_3_1_s, y6_3_2_s) = modular_a4_y6(y_s);
    let tau6 = tau4.mul(tau2);
    let rs61 = rho_a4_s(y6_3_1);
    let rs62 = rho_a4_s(y6_3_2);
    let y6_3_1_s_err = vec3_max_err(
        y6_3_1_s,
        [tau6.mul(rs61[0]), tau6.mul(rs61[1]), tau6.mul(rs61[2])],
    );
    let y6_3_2_s_err = vec3_max_err(
        y6_3_2_s,
        [tau6.mul(rs62[0]), tau6.mul(rs62[1]), tau6.mul(rs62[2])],
    );

    // Level-4 S_4 weight-2 doublet + triplet covariance
    let (s4_2, s4_3p) = modular_s4_y2(tau);
    let (s4_2_s, s4_3p_s) = modular_s4_y2(s_tau);
    let (s4_2_t, s4_3p_t) = modular_s4_y2(t_tau);
    let rs42 = rho_s4_2_s(s4_2);
    let rs43 = rho_s4_3p_s(s4_3p);
    let s4_2_s_err = vec2_max_err(s4_2_s, [tau2.mul(rs42[0]), tau2.mul(rs42[1])]);
    let s4_2_t_err = vec2_max_err(s4_2_t, rho_s4_2_t(s4_2));
    let s4_3p_s_err = vec3_max_err(
        s4_3p_s,
        [tau2.mul(rs43[0]), tau2.mul(rs43[1]), tau2.mul(rs43[2])],
    );
    let s4_3p_t_err = vec3_max_err(s4_3p_t, rho_s4_3p_t(s4_3p));

    ModularCovariancePoint {
        label: label.to_string(),
        tau_re: tau.re,
        tau_im: tau.im,
        eta_s_err,
        eta_t_err,
        y2_s_err,
        y2_t_err,
        y2_alg_rel_err,
        y1_2t_s_err,
        y1_2t_t_err,
        veronese_2t_to_a4_err,
        y4_3_s_err,
        y4_3_t_err,
        y6_3_1_s_err,
        y6_3_2_s_err,
        s4_2_s_err,
        s4_2_t_err,
        s4_3p_s_err,
        s4_3p_t_err,
        y1_re: y[0].re,
        y1_im: y[0].im,
        y2_re: y[1].re,
        y2_im: y[1].im,
        y3_re: y[2].re,
        y3_im: y[2].im,
        y4_1_abs: y4_1.abs(),
        y6_1_abs: y6_1.abs(),
    }
}

#[derive(Clone, Debug)]
struct TexturePointAudit {
    texture_id: String,
    regime: String,
    tau_re: f64,
    tau_im: f64,
    delta_tau_abs: f64,
    q_abs: f64,
    n_params: i32,
    n_obs: i32,
    n_dof: i32,
    predictive: bool,
    me_det_abs: f64,
    me_min_over_max: f64,
    mnu_masses_norm: [f64; 3],
    r_nu_21_over_31: f64,
    commutator_he_hnu_frob: f64,
    s12_sq: f64,
    s23_sq: f64,
    s13_sq: f64,
    j_cp: f64,
    ckm_vus: f64,
    ckm_vcb: f64,
    ckm_vub: f64,
    ckm_jcp: f64,
    structural_status: String,
}

fn eval_l1_weinberg_at(
    regime: &str,
    tau: C64,
    delta_tau_abs: f64,
    fixed_tau: bool,
) -> TexturePointAudit {
    let y = modular_a4_y2(tau);
    let alphas_e = [0.0003, 0.06, 1.0];
    let me = a4_diag_circ(alphas_e, y);
    let mnu = a4_nu_weinberg_mat(y);
    let (e_masses, ue) = left_svd_masses(&me);
    let (nu_masses, unu) = left_svd_masses(&mnu);
    let he = m3_mul(&m3_dag(&me), &me);
    let hnu = m3_mul(&m3_dag(&mnu), &mnu);
    let comm_frob = m3_commutator_frob(&he, &hnu);
    let upmns = m3_mul(&m3_dag(&ue), &unu);
    let mix = extract_mix3(&upmns);

    let nu_max = nu_masses[2].max(1e-30);
    let m_norm = [
        nu_masses[0] / nu_max,
        nu_masses[1] / nu_max,
        nu_masses[2] / nu_max,
    ];
    let dm21 = nu_masses[1] * nu_masses[1] - nu_masses[0] * nu_masses[0];
    let dm31 = (nu_masses[2] * nu_masses[2] - nu_masses[0] * nu_masses[0]).max(1e-30);
    let r_nu = dm21 / dm31;
    let me_det_abs = m3_det(&me).abs();
    let me_min_over_max = e_masses[0] / e_masses[2].max(1e-30);
    let q_abs = (-TWO_PI * tau.im).exp();

    let n_params = if fixed_tau { 4 } else { 6 };
    let n_obs = 9;
    let n_dof = n_obs - n_params;

    let status = if delta_tau_abs == 0.0 && (tau.re.abs() < 1e-12 && (tau.im - 1.0).abs() < 1e-12) {
        "exact_tau_i_obstructed_me_zero_and_nu_0_m_m_degenerate".to_string()
    } else if delta_tau_abs == 0.0
        && ((tau.re + 0.5).abs() < 1e-12 && (tau.im - SQRT3 * 0.5).abs() < 1e-12)
    {
        "exact_tau_omega_obstructed_z3_commuting_s13_zero_and_dm21_zero".to_string()
    } else if regime.starts_with("near_cusp") {
        "near_cusp_fn_hierarchy_q_suppressed_mixing".to_string()
    } else {
        "departed_degeneracy_lifted".to_string()
    };

    TexturePointAudit {
        texture_id: if fixed_tau {
            "L1_A4_Weinberg_fixed_tau".to_string()
        } else {
            "L1_A4_Weinberg_free_tau".to_string()
        },
        regime: regime.to_string(),
        tau_re: tau.re,
        tau_im: tau.im,
        delta_tau_abs,
        q_abs,
        n_params,
        n_obs,
        n_dof,
        predictive: n_dof > 0,
        me_det_abs,
        me_min_over_max,
        mnu_masses_norm: m_norm,
        r_nu_21_over_31: r_nu,
        commutator_he_hnu_frob: comm_frob,
        s12_sq: mix.s12_sq,
        s23_sq: mix.s23_sq,
        s13_sq: mix.s13_sq,
        j_cp: mix.j_cp,
        ckm_vus: 0.0,
        ckm_vcb: 0.0,
        ckm_vub: 0.0,
        ckm_jcp: 0.0,
        structural_status: status,
    }
}

fn eval_l2_seesaw_at(
    regime: &str,
    tau: C64,
    delta_tau_abs: f64,
    fixed_tau: bool,
) -> TexturePointAudit {
    let y = modular_a4_y2(tau);
    let alphas_e = [0.0003, 0.06, 1.0];
    let me = a4_diag_circ(alphas_e, y);
    let ms = a4_nu_weinberg_mat(y);
    let ma = a4_antisym_triplet_mat(y);
    let g_d = C64::new(0.45, 0.35);
    let md = m3_add_scaled(&ms, &ma, g_d);
    let mr = ms;
    let mnu = match m3_inv(&mr) {
        Some(mr_inv) => {
            let mut md_t = [[C64::zero(); 3]; 3];
            for i in 0..3 {
                for j in 0..3 {
                    md_t[i][j] = md[j][i];
                }
            }
            m3_mul(&md_t, &m3_mul(&mr_inv, &md))
        }
        None => [[C64::zero(); 3]; 3],
    };

    let (e_masses, ue) = left_svd_masses(&me);
    let (nu_masses, unu) = left_svd_masses(&mnu);
    let he = m3_mul(&m3_dag(&me), &me);
    let hnu = m3_mul(&m3_dag(&mnu), &mnu);
    let comm_frob = m3_commutator_frob(&he, &hnu);
    let upmns = m3_mul(&m3_dag(&ue), &unu);
    let mix = extract_mix3(&upmns);

    let nu_max = nu_masses[2].max(1e-30);
    let m_norm = [
        nu_masses[0] / nu_max,
        nu_masses[1] / nu_max,
        nu_masses[2] / nu_max,
    ];
    let dm21 = nu_masses[1] * nu_masses[1] - nu_masses[0] * nu_masses[0];
    let dm31 = (nu_masses[2] * nu_masses[2] - nu_masses[0] * nu_masses[0]).max(1e-30);
    let r_nu = dm21 / dm31;
    let n_params = if fixed_tau { 6 } else { 8 };
    let n_obs = 9;
    let n_dof = n_obs - n_params;

    let status = if delta_tau_abs == 0.0 && (tau.re.abs() < 1e-12 && (tau.im - 1.0).abs() < 1e-12) {
        "exact_tau_i_seesaw_singular_mr_det_zero".to_string()
    } else if delta_tau_abs == 0.0
        && ((tau.re + 0.5).abs() < 1e-12 && (tau.im - SQRT3 * 0.5).abs() < 1e-12)
    {
        "exact_tau_omega_seesaw_z3_commuting_zero_mixing".to_string()
    } else {
        "departed_seesaw_nondegenerate".to_string()
    };

    TexturePointAudit {
        texture_id: if fixed_tau {
            "L2_A4_Seesaw_fixed_tau".to_string()
        } else {
            "L2_A4_Seesaw_free_tau".to_string()
        },
        regime: regime.to_string(),
        tau_re: tau.re,
        tau_im: tau.im,
        delta_tau_abs,
        q_abs: (-TWO_PI * tau.im).exp(),
        n_params,
        n_obs,
        n_dof,
        predictive: n_dof > 0,
        me_det_abs: m3_det(&me).abs(),
        me_min_over_max: e_masses[0] / e_masses[2].max(1e-30),
        mnu_masses_norm: m_norm,
        r_nu_21_over_31: r_nu,
        commutator_he_hnu_frob: comm_frob,
        s12_sq: mix.s12_sq,
        s23_sq: mix.s23_sq,
        s13_sq: mix.s13_sq,
        j_cp: mix.j_cp,
        ckm_vus: 0.0,
        ckm_vcb: 0.0,
        ckm_vub: 0.0,
        ckm_jcp: 0.0,
        structural_status: status,
    }
}

fn eval_quark_ckm_at(
    regime: &str,
    tau: C64,
    delta_tau_abs: f64,
    include_w4_overparam: bool,
    fixed_tau: bool,
) -> TexturePointAudit {
    let y2 = modular_a4_y2(tau);
    let (y4_3, _, _, _) = modular_a4_y4(y2);
    let alphas_u = [0.000013, 0.0074, 1.0];
    let alphas_d = [0.0011, 0.022, 1.0];
    let mut mu = a4_diag_circ(alphas_u, y2);
    let mut md = a4_diag_circ(alphas_d, y2);
    if include_w4_overparam {
        let gu = C64::new(0.40, 0.25);
        let gd = C64::new(-0.35, 0.30);
        let mu4 = a4_diag_circ([0.00002, 0.011, 0.8], y4_3);
        let md4 = a4_diag_circ([0.0015, 0.030, 0.9], y4_3);
        mu = m3_add_scaled(&mu, &mu4, gu);
        md = m3_add_scaled(&md, &md4, gd);
    }
    let (u_masses, uu) = left_svd_masses(&mu);
    let (_, ud) = left_svd_masses(&md);
    let hu = m3_mul(&m3_dag(&mu), &mu);
    let hd = m3_mul(&m3_dag(&md), &md);
    let comm_frob = m3_commutator_frob(&hu, &hd);
    let v_ckm = m3_mul(&m3_dag(&uu), &ud);
    let mix = extract_mix3(&v_ckm);

    let (n_params, texture_id) = if include_w4_overparam {
        (12, "Q2_A4_W2_W4_overparameterized_control".to_string())
    } else if fixed_tau {
        (6, "Q1_A4_W2_minimal_fixed_tau".to_string())
    } else {
        (8, "Q1_A4_W2_minimal_free_tau".to_string())
    };
    let n_obs = 10; // 6 quark masses + 3 CKM angles + 1 CKM J_CP
    let n_dof = n_obs - n_params;

    let status = if include_w4_overparam {
        "negative_control_overparameterized_non_predictive_dof_le_0".to_string()
    } else if delta_tau_abs == 0.0 && (tau.re.abs() < 1e-12 && (tau.im - 1.0).abs() < 1e-12) {
        "exact_tau_i_obstructed_mu_md_det_zero".to_string()
    } else if delta_tau_abs == 0.0
        && ((tau.re + 0.5).abs() < 1e-12 && (tau.im - SQRT3 * 0.5).abs() < 1e-12)
    {
        "exact_tau_omega_obstructed_z3_commuting_v_ckm_identity".to_string()
    } else if regime.starts_with("near_cusp") {
        "near_cusp_v_ckm_approaches_identity".to_string()
    } else {
        "departed_w2_ckm_nonzero_but_restricted".to_string()
    };

    TexturePointAudit {
        texture_id,
        regime: regime.to_string(),
        tau_re: tau.re,
        tau_im: tau.im,
        delta_tau_abs,
        q_abs: (-TWO_PI * tau.im).exp(),
        n_params,
        n_obs,
        n_dof,
        predictive: n_dof > 0,
        me_det_abs: m3_det(&mu).abs(),
        me_min_over_max: u_masses[0] / u_masses[2].max(1e-30),
        mnu_masses_norm: [
            u_masses[0] / u_masses[2].max(1e-30),
            u_masses[1] / u_masses[2].max(1e-30),
            1.0,
        ],
        r_nu_21_over_31: 0.0,
        commutator_he_hnu_frob: comm_frob,
        s12_sq: mix.s12_sq,
        s23_sq: mix.s23_sq,
        s13_sq: mix.s13_sq,
        j_cp: mix.j_cp,
        ckm_vus: mix.abs_vus,
        ckm_vcb: mix.abs_vcb,
        ckm_vub: mix.abs_vub,
        ckm_jcp: mix.j_cp,
        structural_status: status,
    }
}

/// Perturbative Chen-Ramos-Ratz Kähler-metric normalization distortion test:
/// Z_L = I + c_K * diag(|Y_1|^2, |Y_2|^2, |Y_3|^2) shifts canonical Yukawas M -> M * Z_L^{-1/2}.
fn eval_kahler_ambiguity_shift(tau: C64, c_k: f64) -> (f64, f64, f64) {
    let y = modular_a4_y2(tau);
    let alphas_e = [0.0003, 0.06, 1.0];
    let me = a4_diag_circ(alphas_e, y);
    let mnu = a4_nu_weinberg_mat(y);

    let (_, ue0) = left_svd_masses(&me);
    let (_, unu0) = left_svd_masses(&mnu);
    let mix0 = extract_mix3(&m3_mul(&m3_dag(&ue0), &unu0));

    let inv_sqrt_z = [
        1.0 / (1.0 + c_k * y[0].norm_sq()).sqrt(),
        1.0 / (1.0 + c_k * y[1].norm_sq()).sqrt(),
        1.0 / (1.0 + c_k * y[2].norm_sq()).sqrt(),
    ];
    let mut me_k = [[C64::zero(); 3]; 3];
    let mut mnu_k = [[C64::zero(); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            me_k[i][j] = me[i][j].scale(inv_sqrt_z[j]);
            mnu_k[i][j] = mnu[i][j].scale(inv_sqrt_z[i] * inv_sqrt_z[j]);
        }
    }
    let (_, ue1) = left_svd_masses(&me_k);
    let (_, unu1) = left_svd_masses(&mnu_k);
    let mix1 = extract_mix3(&m3_mul(&m3_dag(&ue1), &unu1));

    (
        (mix1.s12_sq - mix0.s12_sq).abs(),
        (mix1.s23_sq - mix0.s23_sq).abs(),
        (mix1.s13_sq - mix0.s13_sq).abs(),
    )
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL CRATES)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        return "0.0".to_string();
    }
    if v == 0.0 {
        return "0.0".to_string();
    }
    format!("{v:.16e}")
}

fn main() {
    let t0 = Instant::now();
    let cli = parse_cli();
    let eta0 = LAMBDA_R.ln();

    // -------------------------------------------------------------------------
    // PART 1: CASIMIR + GOLDBERGER-WISE BULK-RADION POTENTIAL ACROSS k = 1..30
    // -------------------------------------------------------------------------
    let cusp_counts = cusp_shell_counts(30);
    let (casimir_species, combined_casimir_4d, combined_casimir_int_min, combined_casimir_dir) =
        run_casimir_audit(eta0);

    let eps_grid: &[f64] = if cli.mode == RunMode::Smoke {
        &[0.05, 0.10, 0.20]
    } else {
        &[0.02, 0.05, 0.08, 0.10, 0.15, 0.20]
    };
    let ratio_grid: &[f64] = if cli.mode == RunMode::Smoke {
        &[2.0, 5.0, 10.0]
    } else {
        &[2.0, 3.0, 4.0, 5.0, 10.0]
    };
    let gw_grid = scan_gw_grid(eta0, &combined_casimir_4d, eps_grid, ratio_grid);
    let k19_locus = build_k19_locus(eta0, &combined_casimir_4d);

    // Sub-shell finite-volume convergence comparison at k = 19, eps_phi = 0.05, v0/vk = 5.85
    let fv_exact = eval_discrete_gw(19, eta0, 0.05, 5.85, 1.0).v_ir_bracket;
    let fv_m1 = eval_subshell_fv_gw_bracket(19, eta0, 0.05, 5.85, 1.0, 1);
    let fv_m4 = eval_subshell_fv_gw_bracket(19, eta0, 0.05, 5.85, 1.0, 4);
    let fv_m16 = eval_subshell_fv_gw_bracket(19, eta0, 0.05, 5.85, 1.0, 16);
    let fv_m64 = eval_subshell_fv_gw_bracket(19, eta0, 0.05, 5.85, 1.0, 64);

    // Negative controls for Part 1:
    // (a) Massless m_Phi = 0 (eps = 0), v0/vk = 5 -> strictly positive monotone runaway
    let mut nc_massless_vals = Vec::with_capacity(30);
    for k in 1..=30 {
        nc_massless_vals.push(eval_discrete_gw(k, eta0, 0.0, 5.0, 1.0).delta_v_gw);
    }
    let nc_massless_dec = nc_massless_vals.windows(2).all(|w| w[1] < w[0]);
    let nc_massless_all_pos = nc_massless_vals.iter().all(|&v| v > 0.0);

    // (b1) Equal boundary values vk = v0 = 1.0 with m_Phi = 0 -> Phi == v0 identically, V_GW == 0
    let mut nc_eq_massless_max_abs = 0.0_f64;
    for k in 1..=30 {
        nc_eq_massless_max_abs =
            nc_eq_massless_max_abs.max(eval_discrete_gw(k, eta0, 0.0, 1.0, 1.0).delta_v_gw.abs());
    }

    // (b2) Equal boundary values vk = v0 = 1.0 with m_Phi > 0 (eps = 0.05) -> boundary collapse k*=1, zero interior stabilization
    let mut nc_eq_massive_vals = Vec::with_capacity(30);
    for k in 1..=30 {
        nc_eq_massive_vals.push(eval_discrete_gw(k, eta0, 0.05, 1.0, 1.0).delta_v_gw);
    }
    let (nc_eq_massive_k_star, nc_eq_massive_is_interior, _, _) = find_k_min(&nc_eq_massive_vals);

    // -------------------------------------------------------------------------
    // PART 2: 2T / A_4 / S_4 MODULAR FLAVOR FIXED-POINT AUDIT
    // -------------------------------------------------------------------------
    let cov_points_input: Vec<(&str, C64)> = if cli.mode == RunMode::Smoke {
        vec![
            ("fixed_tau_i", C64::new(0.0, 1.0)),
            ("fixed_tau_omega", OMEGA),
            ("generic_tau_a", C64::new(0.17, 1.23)),
        ]
    } else {
        vec![
            ("fixed_tau_i", C64::new(0.0, 1.0)),
            ("fixed_tau_omega", OMEGA),
            ("generic_tau_a", C64::new(0.17, 1.23)),
            ("generic_tau_b", C64::new(-0.31, 1.07)),
            ("generic_tau_c", C64::new(0.41, 1.85)),
            ("near_cusp_im2", C64::new(0.0, 2.0)),
        ]
    };
    let cov_points: Vec<ModularCovariancePoint> = cov_points_input
        .iter()
        .map(|&(label, tau)| audit_modular_point(label, tau))
        .collect();

    let mut textures: Vec<TexturePointAudit> = Vec::new();
    // Exact fixed points tau = i and tau = omega
    textures.push(eval_l1_weinberg_at("exact_tau_i", I_UNIT, 0.0, true));
    textures.push(eval_l1_weinberg_at("exact_tau_omega", OMEGA, 0.0, true));
    textures.push(eval_l2_seesaw_at("exact_tau_i", I_UNIT, 0.0, true));
    textures.push(eval_l2_seesaw_at("exact_tau_omega", OMEGA, 0.0, true));
    textures.push(eval_quark_ckm_at("exact_tau_i", I_UNIT, 0.0, false, true));
    textures.push(eval_quark_ckm_at("exact_tau_omega", OMEGA, 0.0, false, true));

    // Near-cusp tau = i * Im(tau)
    let cusp_ims: &[f64] = if cli.mode == RunMode::Smoke {
        &[1.5, 2.5]
    } else {
        &[1.5, 2.0, 2.5, 3.0]
    };
    for &im_t in cusp_ims {
        let lbl = format!("near_cusp_im_{im_t:.1}");
        let tau = C64::new(0.0, im_t);
        textures.push(eval_l1_weinberg_at(&lbl, tau, im_t, false));
        textures.push(eval_quark_ckm_at(&lbl, tau, im_t, false, false));
    }

    // Controlled departures tau = omega + delta_tau and tau = i + delta_tau
    let deltas: &[f64] = if cli.mode == RunMode::Smoke {
        &[0.01, 0.05]
    } else {
        &[0.01, 0.03, 0.05, 0.10]
    };
    // Direction exp(i * pi / 3) stays strictly inside the fundamental domain Im(tau) > 0, |tau| > 1.
    let dir_omega = C64::new(0.5, SQRT3 * 0.5);
    let dir_i = C64::new(0.6, 0.8);
    for &d in deltas {
        let tau_om_d = OMEGA.add(dir_omega.scale(d));
        let tau_i_d = I_UNIT.add(dir_i.scale(d));
        let lbl_om = format!("depart_omega_{d:.2}");
        let lbl_i = format!("depart_i_{d:.2}");
        textures.push(eval_l1_weinberg_at(&lbl_om, tau_om_d, d, false));
        textures.push(eval_l1_weinberg_at(&lbl_i, tau_i_d, d, false));
        textures.push(eval_l2_seesaw_at(&lbl_om, tau_om_d, d, false));
        textures.push(eval_quark_ckm_at(&lbl_om, tau_om_d, d, false, false));
        textures.push(eval_quark_ckm_at(&lbl_i, tau_i_d, d, false, false));
    }

    // Negative control (b): Over-parameterized weight-2 + weight-4 quark texture (N_params = 12 > N_obs = 10)
    textures.push(eval_quark_ckm_at(
        "depart_omega_0.05_overparam_control",
        OMEGA.add(dir_omega.scale(0.05)),
        0.05,
        true,
        false,
    ));

    // Negative control (a): Scrambled sign-flipped wrong-representation triplet (Y1, -Y3, Y2) breaks BOTH S and T covariance
    let tau_probe = C64::new(0.17, 1.23);
    let y_p = modular_a4_y2(tau_probe);
    let y_p_s = modular_a4_y2(mobius_s(tau_probe));
    let y_p_t = modular_a4_y2(mobius_t(tau_probe));
    let y_scram = [y_p[0], y_p[2].neg(), y_p[1]];
    let y_scram_s = [y_p_s[0], y_p_s[2].neg(), y_p_s[1]];
    let y_scram_t = [y_p_t[0], y_p_t[2].neg(), y_p_t[1]];
    let tau_p2 = tau_probe.mul(tau_probe);
    let rs_scram = rho_a4_s(y_scram);
    let nc_scrambled_s_err = vec3_max_err(
        y_scram_s,
        [
            tau_p2.mul(rs_scram[0]),
            tau_p2.mul(rs_scram[1]),
            tau_p2.mul(rs_scram[2]),
        ],
    );
    let nc_scrambled_t_err = vec3_max_err(y_scram_t, rho_a4_t(y_scram));

    // Negative control (c): Chen-Ramos-Ratz Kähler-metric normalization distortion at c_K = 0.25
    let (kahler_ds12, kahler_ds23, kahler_ds13) =
        eval_kahler_ambiguity_shift(I_UNIT.add(dir_i.scale(0.05)), 0.25);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // -------------------------------------------------------------------------
    // WRITE DETERMINISTIC JSON ARTIFACT
    // -------------------------------------------------------------------------
    let mut j = String::with_capacity(64 * 1024);
    j.push_str("{\n");
    j.push_str(&format!("  \"mode\": \"{}\",\n", cli.mode.as_str()));
    j.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));
    j.push_str("  \"constants\": {\n");
    j.push_str(&format!("    \"lambda_r\": {},\n", fmt_f64(LAMBDA_R)));
    j.push_str(&format!("    \"eta_0\": {},\n", fmt_f64(eta0)));
    j.push_str(&format!("    \"m_pl_red_gev\": {},\n", fmt_f64(M_PL_RED_GEV)));
    j.push_str(&format!("    \"k_ew_canonical\": {},\n", K_EW_CANONICAL));
    j.push_str(&format!(
        "    \"lambda_ir_k19_gev\": {},\n",
        fmt_f64(M_PL_RED_GEV * LAMBDA_R.powi(-(K_EW_CANONICAL as i32)))
    ));
    j.push_str(&format!("    \"cusp_shell_n1\": {},\n", fmt_f64(cusp_counts[1])));
    j.push_str(&format!("    \"cusp_shell_n4\": {},\n", fmt_f64(cusp_counts[4])));
    j.push_str(&format!("    \"cusp_shell_n19\": {},\n", fmt_f64(cusp_counts[19])));
    j.push_str(&format!("    \"nufit_s12_sq\": {},\n", fmt_f64(NUFIT_S12_SQ)));
    j.push_str(&format!("    \"nufit_s13_sq\": {},\n", fmt_f64(NUFIT_S13_SQ)));
    j.push_str(&format!("    \"nufit_s23_sq\": {},\n", fmt_f64(NUFIT_S23_SQ)));
    j.push_str(&format!("    \"nufit_r_nu\": {},\n", fmt_f64(NUFIT_R_NU)));
    j.push_str(&format!("    \"pdg_v_us\": {},\n", fmt_f64(PDG_V_US)));
    j.push_str(&format!("    \"pdg_v_cb\": {},\n", fmt_f64(PDG_V_CB)));
    j.push_str(&format!("    \"pdg_v_ub\": {},\n", fmt_f64(PDG_V_UB)));
    j.push_str(&format!("    \"pdg_j_ckm\": {}\n", fmt_f64(PDG_J_CKM)));
    j.push_str("  },\n");

    // Part 1 JSON
    j.push_str("  \"part1_radion\": {\n");
    j.push_str("    \"casimir_species\": [\n");
    for (idx, sp) in casimir_species.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"name\": \"{}\",\n", sp.name));
        j.push_str(&format!("        \"spin\": \"{}\",\n", sp.spin));
        j.push_str(&format!("        \"nu_eff\": {},\n", fmt_f64(sp.nu_eff)));
        j.push_str(&format!("        \"dof\": {},\n", fmt_f64(sp.dof)));
        j.push_str(&format!("        \"fermion_sign\": {},\n", fmt_f64(sp.fermion_sign)));
        j.push_str(&format!(
            "        \"max_analytic_det_parity_err\": {},\n",
            fmt_f64(sp.max_analytic_det_parity_err)
        ));
        j.push_str(&format!("        \"v_raw_k1\": {},\n", fmt_f64(sp.v_raw_k1)));
        j.push_str(&format!("        \"v_raw_k19\": {},\n", fmt_f64(sp.v_raw_k19)));
        j.push_str(&format!("        \"v_raw_k30\": {},\n", fmt_f64(sp.v_raw_k30)));
        j.push_str(&format!(
            "        \"density_per_shell_k1\": {},\n",
            fmt_f64(sp.density_per_shell_k1)
        ));
        j.push_str(&format!(
            "        \"density_per_shell_k19\": {},\n",
            fmt_f64(sp.density_per_shell_k19)
        ));
        j.push_str(&format!(
            "        \"density_per_shell_k30\": {},\n",
            fmt_f64(sp.density_per_shell_k30)
        ));
        j.push_str(&format!("        \"v_ren_k1\": {},\n", fmt_f64(sp.v_ren_k1)));
        j.push_str(&format!("        \"v_ren_k19\": {},\n", fmt_f64(sp.v_ren_k19)));
        j.push_str(&format!("        \"v_ren_k30\": {},\n", fmt_f64(sp.v_ren_k30)));
        j.push_str(&format!("        \"v_warped_4d_k1\": {},\n", fmt_f64(sp.v_warped_4d_k1)));
        j.push_str(&format!("        \"v_warped_4d_k19\": {},\n", fmt_f64(sp.v_warped_4d_k19)));
        j.push_str(&format!("        \"v_warped_4d_k30\": {},\n", fmt_f64(sp.v_warped_4d_k30)));
        j.push_str(&format!(
            "        \"ren_strictly_monotone\": {},\n",
            sp.ren_strictly_monotone
        ));
        j.push_str(&format!(
            "        \"warped_4d_strictly_monotone\": {},\n",
            sp.warped_4d_strictly_monotone
        ));
        j.push_str(&format!(
            "        \"density_strictly_monotone\": {},\n",
            sp.density_strictly_monotone
        ));
        j.push_str(&format!(
            "        \"has_interior_minimum\": {},\n",
            sp.has_interior_minimum
        ));
        j.push_str(&format!(
            "        \"runaway_direction\": \"{}\"\n",
            sp.runaway_direction
        ));
        j.push_str(if idx + 1 < casimir_species.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    j.push_str("    ],\n");
    j.push_str("    \"combined_casimir\": {\n");
    j.push_str(&format!(
        "      \"v_warped_4d_k1\": {},\n",
        fmt_f64(combined_casimir_4d[0])
    ));
    j.push_str(&format!(
        "      \"v_warped_4d_k19\": {},\n",
        fmt_f64(combined_casimir_4d[18])
    ));
    j.push_str(&format!(
        "      \"v_warped_4d_k30\": {},\n",
        fmt_f64(combined_casimir_4d[29])
    ));
    j.push_str(&format!(
        "      \"has_interior_minimum\": {},\n",
        combined_casimir_int_min
    ));
    j.push_str(&format!(
        "      \"runaway_direction\": \"{}\"\n",
        combined_casimir_dir
    ));
    j.push_str("    },\n");
    j.push_str("    \"subshell_discretization_convergence_k19\": {\n");
    j.push_str(&format!("      \"exact_transfer_matched\": {},\n", fmt_f64(fv_exact)));
    j.push_str(&format!("      \"fv_m1_coarse\": {},\n", fmt_f64(fv_m1)));
    j.push_str(&format!("      \"fv_m4\": {},\n", fmt_f64(fv_m4)));
    j.push_str(&format!("      \"fv_m16\": {},\n", fmt_f64(fv_m16)));
    j.push_str(&format!("      \"fv_m64\": {}\n", fmt_f64(fv_m64)));
    j.push_str("    },\n");

    let interior_gw_count = gw_grid.iter().filter(|r| r.is_interior_gw).count();
    let interior_tot_count = gw_grid.iter().filter(|r| r.is_interior_tot).count();
    let max_bvp_res_all = gw_grid
        .iter()
        .fold(0.0_f64, |a, r| a.max(r.max_bvp_residual));
    let max_closed_err_all = gw_grid
        .iter()
        .fold(0.0_f64, |a, r| a.max(r.max_closed_form_rel_err));
    j.push_str("    \"gw_grid_summary\": {\n");
    j.push_str(&format!("      \"total_points\": {},\n", gw_grid.len()));
    j.push_str(&format!("      \"interior_minima_gw\": {},\n", interior_gw_count));
    j.push_str(&format!("      \"interior_minima_tot\": {},\n", interior_tot_count));
    j.push_str(&format!("      \"max_bvp_residual\": {},\n", fmt_f64(max_bvp_res_all)));
    j.push_str(&format!(
        "      \"max_closed_form_rel_err\": {},\n",
        fmt_f64(max_closed_err_all)
    ));
    j.push_str("      \"zero_free_param_k19\": false,\n");
    j.push_str(&format!(
        "      \"candor_verdict\": \"Pure 1-loop Casimir runs away monotonically with zero interior minimum; k_EW = 19 does NOT emerge with zero free parameters, but DOES emerge naturally with O(1) logarithmic sensitivity (no fine-tuning) along the Goldberger-Wise locus (e.g. eps_phi = 0.05, v0/vk in [{:.4}, {:.4}] or v0/vk = 5, eps_phi in [{:.5}, {:.5}]).\"\n",
        k19_locus[0].bracket_lo,
        k19_locus[0].bracket_hi,
        k19_locus[2].bracket_lo,
        k19_locus[2].bracket_hi,
    ));
    j.push_str("    },\n");

    j.push_str("    \"gw_grid\": [\n");
    for (idx, r) in gw_grid.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"eps_phi\": {},\n", fmt_f64(r.eps_phi)));
        j.push_str(&format!("        \"m_phi\": {},\n", fmt_f64(r.m_phi)));
        j.push_str(&format!("        \"v0_over_vk\": {},\n", fmt_f64(r.v0_over_vk)));
        j.push_str(&format!("        \"x_star_cont\": {},\n", fmt_f64(r.x_star_cont)));
        j.push_str(&format!("        \"k_star_gw\": {},\n", r.k_star_gw));
        j.push_str(&format!("        \"k_star_tot\": {},\n", r.k_star_tot));
        j.push_str(&format!("        \"is_interior_gw\": {},\n", r.is_interior_gw));
        j.push_str(&format!("        \"is_interior_tot\": {},\n", r.is_interior_tot));
        j.push_str(&format!("        \"v_gw_min\": {},\n", fmt_f64(r.v_gw_min)));
        j.push_str(&format!("        \"v_tot_min\": {},\n", fmt_f64(r.v_tot_min)));
        j.push_str(&format!("        \"curvature_gw\": {},\n", fmt_f64(r.curvature_gw)));
        j.push_str(&format!("        \"curvature_tot\": {},\n", fmt_f64(r.curvature_tot)));
        j.push_str(&format!("        \"sens_eps\": {},\n", fmt_f64(r.sens_eps)));
        j.push_str(&format!("        \"sens_ratio\": {},\n", fmt_f64(r.sens_ratio)));
        j.push_str(&format!(
            "        \"max_bvp_residual\": {},\n",
            fmt_f64(r.max_bvp_residual)
        ));
        j.push_str(&format!(
            "        \"max_closed_form_rel_err\": {},\n",
            fmt_f64(r.max_closed_form_rel_err)
        ));
        j.push_str(&format!("        \"lambda_ir_gev\": {}\n", fmt_f64(r.lambda_ir_gev)));
        j.push_str(if idx + 1 < gw_grid.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    j.push_str("    ],\n");

    j.push_str("    \"k19_locus\": [\n");
    for (idx, r) in k19_locus.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"label\": \"{}\",\n", r.label));
        j.push_str(&format!("        \"fixed_param\": \"{}\",\n", r.fixed_param));
        j.push_str(&format!("        \"fixed_value\": {},\n", fmt_f64(r.fixed_value)));
        j.push_str(&format!("        \"solved_param\": \"{}\",\n", r.solved_param));
        j.push_str(&format!("        \"bracket_lo\": {},\n", fmt_f64(r.bracket_lo)));
        j.push_str(&format!("        \"bracket_hi\": {},\n", fmt_f64(r.bracket_hi)));
        j.push_str(&format!("        \"midpoint\": {},\n", fmt_f64(r.midpoint)));
        j.push_str(&format!("        \"k_star_gw_at_mid\": {},\n", r.k_star_gw_at_mid));
        j.push_str(&format!("        \"k_star_tot_at_mid\": {},\n", r.k_star_tot_at_mid));
        j.push_str(&format!(
            "        \"curvature_gw_at_mid\": {},\n",
            fmt_f64(r.curvature_gw_at_mid)
        ));
        j.push_str(&format!(
            "        \"curvature_tot_at_mid\": {},\n",
            fmt_f64(r.curvature_tot_at_mid)
        ));
        j.push_str(&format!(
            "        \"sens_eps_at_mid\": {},\n",
            fmt_f64(r.sens_eps_at_mid)
        ));
        j.push_str(&format!(
            "        \"sens_ratio_at_mid\": {}\n",
            fmt_f64(r.sens_ratio_at_mid)
        ));
        j.push_str(if idx + 1 < k19_locus.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    j.push_str("    ],\n");

    j.push_str("    \"negative_controls\": {\n");
    j.push_str("      \"massless_m_phi_0_runaway\": {\n");
    j.push_str(&format!("        \"v_k1\": {},\n", fmt_f64(nc_massless_vals[0])));
    j.push_str(&format!("        \"v_k19\": {},\n", fmt_f64(nc_massless_vals[18])));
    j.push_str(&format!("        \"v_k30\": {},\n", fmt_f64(nc_massless_vals[29])));
    j.push_str(&format!("        \"strictly_decreasing\": {},\n", nc_massless_dec));
    j.push_str(&format!("        \"all_positive\": {}\n", nc_massless_all_pos));
    j.push_str("      },\n");
    j.push_str("      \"equal_boundaries_vk_eq_v0\": {\n");
    j.push_str(&format!(
        "        \"massless_max_abs_v\": {},\n",
        fmt_f64(nc_eq_massless_max_abs)
    ));
    j.push_str(&format!(
        "        \"massive_eps005_v_k1\": {},\n",
        fmt_f64(nc_eq_massive_vals[0])
    ));
    j.push_str(&format!(
        "        \"massive_eps005_v_k19\": {},\n",
        fmt_f64(nc_eq_massive_vals[18])
    ));
    j.push_str(&format!(
        "        \"massive_eps005_k_star\": {},\n",
        nc_eq_massive_k_star
    ));
    j.push_str(&format!(
        "        \"massive_eps005_has_interior_minimum\": {}\n",
        nc_eq_massive_is_interior
    ));
    j.push_str("      },\n");
    j.push_str("      \"pure_casimir_runaway\": {\n");
    j.push_str(&format!(
        "        \"combined_has_interior_minimum\": {},\n",
        combined_casimir_int_min
    ));
    j.push_str(&format!(
        "        \"all_species_monotone\": {}\n",
        casimir_species
            .iter()
            .all(|s| s.ren_strictly_monotone && s.warped_4d_strictly_monotone && !s.has_interior_minimum)
    ));
    j.push_str("      }\n");
    j.push_str("    }\n");
    j.push_str("  },\n");

    // Part 2 JSON
    j.push_str("  \"part2_modular_flavor\": {\n");
    j.push_str("    \"covariance_audit\": [\n");
    for (idx, p) in cov_points.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"label\": \"{}\",\n", p.label));
        j.push_str(&format!("        \"tau_re\": {},\n", fmt_f64(p.tau_re)));
        j.push_str(&format!("        \"tau_im\": {},\n", fmt_f64(p.tau_im)));
        j.push_str(&format!("        \"eta_s_err\": {},\n", fmt_f64(p.eta_s_err)));
        j.push_str(&format!("        \"eta_t_err\": {},\n", fmt_f64(p.eta_t_err)));
        j.push_str(&format!("        \"y2_s_err\": {},\n", fmt_f64(p.y2_s_err)));
        j.push_str(&format!("        \"y2_t_err\": {},\n", fmt_f64(p.y2_t_err)));
        j.push_str(&format!("        \"y2_alg_rel_err\": {},\n", fmt_f64(p.y2_alg_rel_err)));
        j.push_str(&format!("        \"y1_2t_s_err\": {},\n", fmt_f64(p.y1_2t_s_err)));
        j.push_str(&format!("        \"y1_2t_t_err\": {},\n", fmt_f64(p.y1_2t_t_err)));
        j.push_str(&format!(
            "        \"veronese_2t_to_a4_err\": {},\n",
            fmt_f64(p.veronese_2t_to_a4_err)
        ));
        j.push_str(&format!("        \"y4_3_s_err\": {},\n", fmt_f64(p.y4_3_s_err)));
        j.push_str(&format!("        \"y4_3_t_err\": {},\n", fmt_f64(p.y4_3_t_err)));
        j.push_str(&format!("        \"y6_3_1_s_err\": {},\n", fmt_f64(p.y6_3_1_s_err)));
        j.push_str(&format!("        \"y6_3_2_s_err\": {},\n", fmt_f64(p.y6_3_2_s_err)));
        j.push_str(&format!("        \"s4_2_s_err\": {},\n", fmt_f64(p.s4_2_s_err)));
        j.push_str(&format!("        \"s4_2_t_err\": {},\n", fmt_f64(p.s4_2_t_err)));
        j.push_str(&format!("        \"s4_3p_s_err\": {},\n", fmt_f64(p.s4_3p_s_err)));
        j.push_str(&format!("        \"s4_3p_t_err\": {},\n", fmt_f64(p.s4_3p_t_err)));
        j.push_str(&format!("        \"y1_re\": {},\n", fmt_f64(p.y1_re)));
        j.push_str(&format!("        \"y1_im\": {},\n", fmt_f64(p.y1_im)));
        j.push_str(&format!("        \"y2_re\": {},\n", fmt_f64(p.y2_re)));
        j.push_str(&format!("        \"y2_im\": {},\n", fmt_f64(p.y2_im)));
        j.push_str(&format!("        \"y3_re\": {},\n", fmt_f64(p.y3_re)));
        j.push_str(&format!("        \"y3_im\": {},\n", fmt_f64(p.y3_im)));
        j.push_str(&format!("        \"y4_1_abs\": {},\n", fmt_f64(p.y4_1_abs)));
        j.push_str(&format!("        \"y6_1_abs\": {}\n", fmt_f64(p.y6_1_abs)));
        j.push_str(if idx + 1 < cov_points.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    j.push_str("    ],\n");

    j.push_str("    \"texture_audits\": [\n");
    for (idx, t) in textures.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"texture_id\": \"{}\",\n", t.texture_id));
        j.push_str(&format!("        \"regime\": \"{}\",\n", t.regime));
        j.push_str(&format!("        \"tau_re\": {},\n", fmt_f64(t.tau_re)));
        j.push_str(&format!("        \"tau_im\": {},\n", fmt_f64(t.tau_im)));
        j.push_str(&format!("        \"delta_tau_abs\": {},\n", fmt_f64(t.delta_tau_abs)));
        j.push_str(&format!("        \"q_abs\": {},\n", fmt_f64(t.q_abs)));
        j.push_str(&format!("        \"n_params\": {},\n", t.n_params));
        j.push_str(&format!("        \"n_obs\": {},\n", t.n_obs));
        j.push_str(&format!("        \"n_dof\": {},\n", t.n_dof));
        j.push_str(&format!("        \"predictive\": {},\n", t.predictive));
        j.push_str(&format!("        \"me_det_abs\": {},\n", fmt_f64(t.me_det_abs)));
        j.push_str(&format!("        \"me_min_over_max\": {},\n", fmt_f64(t.me_min_over_max)));
        j.push_str(&format!(
            "        \"mnu_masses_norm\": [{}, {}, {}],\n",
            fmt_f64(t.mnu_masses_norm[0]),
            fmt_f64(t.mnu_masses_norm[1]),
            fmt_f64(t.mnu_masses_norm[2])
        ));
        j.push_str(&format!("        \"r_nu_21_over_31\": {},\n", fmt_f64(t.r_nu_21_over_31)));
        j.push_str(&format!(
            "        \"commutator_he_hnu_frob\": {},\n",
            fmt_f64(t.commutator_he_hnu_frob)
        ));
        j.push_str(&format!("        \"s12_sq\": {},\n", fmt_f64(t.s12_sq)));
        j.push_str(&format!("        \"s23_sq\": {},\n", fmt_f64(t.s23_sq)));
        j.push_str(&format!("        \"s13_sq\": {},\n", fmt_f64(t.s13_sq)));
        j.push_str(&format!("        \"j_cp\": {},\n", fmt_f64(t.j_cp)));
        j.push_str(&format!("        \"ckm_vus\": {},\n", fmt_f64(t.ckm_vus)));
        j.push_str(&format!("        \"ckm_vcb\": {},\n", fmt_f64(t.ckm_vcb)));
        j.push_str(&format!("        \"ckm_vub\": {},\n", fmt_f64(t.ckm_vub)));
        j.push_str(&format!("        \"ckm_jcp\": {},\n", fmt_f64(t.ckm_jcp)));
        j.push_str(&format!(
            "        \"structural_status\": \"{}\"\n",
            t.structural_status
        ));
        j.push_str(if idx + 1 < textures.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    j.push_str("    ],\n");

    j.push_str("    \"negative_controls\": {\n");
    j.push_str("      \"scrambled_triplet_representation\": {\n");
    j.push_str(&format!(
        "        \"s_covariance_err\": {},\n",
        fmt_f64(nc_scrambled_s_err)
    ));
    j.push_str(&format!(
        "        \"t_covariance_err\": {},\n",
        fmt_f64(nc_scrambled_t_err)
    ));
    j.push_str(&format!(
        "        \"covariance_broken\": {}\n",
        nc_scrambled_s_err > 1e-2 && nc_scrambled_t_err > 1e-2
    ));
    j.push_str("      },\n");
    j.push_str("      \"overparameterized_quark_w2_w4\": {\n");
    j.push_str("        \"n_params\": 12,\n");
    j.push_str("        \"n_obs\": 10,\n");
    j.push_str("        \"n_dof\": -2,\n");
    j.push_str("        \"flagged_non_predictive\": true\n");
    j.push_str("      },\n");
    j.push_str("      \"kahler_potential_ambiguity_tier_c\": {\n");
    j.push_str("        \"c_kahler_perturbation\": 0.25,\n");
    j.push_str(&format!("        \"delta_s12_sq\": {},\n", fmt_f64(kahler_ds12)));
    j.push_str(&format!("        \"delta_s23_sq\": {},\n", fmt_f64(kahler_ds23)));
    j.push_str(&format!("        \"delta_s13_sq\": {},\n", fmt_f64(kahler_ds13)));
    j.push_str("        \"epistemic_tier\": \"Tier C open (Chen-Ramos-Ratz)\"\n");
    j.push_str("      }\n");
    j.push_str("    }\n");
    j.push_str("  }\n");
    j.push_str("}\n");

    let out_p = Path::new(&cli.out_path);
    if let Some(parent) = out_p.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create parent dir");
        }
    }
    fs::write(out_p, j).expect("write results json");
    println!(
        "hyperbolic-radion-flavor-rust [{}] completed in {:.2} ms -> {}",
        cli.mode.as_str(),
        wall_ms,
        cli.out_path
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_casimir_tridiag_det_parity_and_monotonicity() {
        let eta0 = LAMBDA_R.ln();
        let (species, _, comb_int_min, _) = run_casimir_audit(eta0);
        assert_eq!(species.len(), 3);
        for s in &species {
            assert!(
                s.max_analytic_det_parity_err < 1e-12,
                "det parity err too large for {}: {}",
                s.name,
                s.max_analytic_det_parity_err
            );
            assert!(s.ren_strictly_monotone);
            assert!(s.warped_4d_strictly_monotone);
            assert!(s.density_strictly_monotone);
            assert!(!s.has_interior_minimum);
        }
        assert!(!comb_int_min);
    }

    #[test]
    fn test_gw_tridiag_solver_parity_and_k19_stabilization() {
        let eta0 = LAMBDA_R.ln();
        let (_, combined_4d, _, _) = run_casimir_audit(eta0);
        let locus = build_k19_locus(eta0, &combined_4d);
        assert_eq!(locus.len(), 4);
        for row in &locus {
            assert_eq!(row.k_star_gw_at_mid, 19);
            assert_eq!(row.k_star_tot_at_mid, 19);
            assert!(row.curvature_gw_at_mid > 0.0);
            assert!(row.curvature_tot_at_mid > 0.0);
            assert!(row.sens_eps_at_mid > 0.5 && row.sens_eps_at_mid < 2.0);
            assert!(row.sens_ratio_at_mid > 0.2 && row.sens_ratio_at_mid < 2.0);
        }
        for k in 1..=30 {
            let res = eval_discrete_gw(k, eta0, 0.05, 5.85, 1.0);
            assert!(res.bvp_linear_residual < 1e-13);
            assert!(res.closed_form_rel_err < 1e-12);
        }
    }

    #[test]
    fn test_gw_negative_controls() {
        let eta0 = LAMBDA_R.ln();
        // Massless m_Phi = 0 runaway
        let v_massless: Vec<f64> = (1..=30)
            .map(|k| eval_discrete_gw(k, eta0, 0.0, 5.0, 1.0).delta_v_gw)
            .collect();
        assert!(v_massless.iter().all(|&v| v > 0.0));
        assert!(v_massless.windows(2).all(|w| w[1] < w[0]));

        // Equal boundary values vk = v0 = 1.0, massless -> exact zero
        for k in 1..=30 {
            assert!(eval_discrete_gw(k, eta0, 0.0, 1.0, 1.0).delta_v_gw.abs() < 1e-15);
        }
        // Equal boundary values vk = v0 = 1.0, massive -> collapses to boundary k*=1, no interior min
        let v_eq: Vec<f64> = (1..=30)
            .map(|k| eval_discrete_gw(k, eta0, 0.05, 1.0, 1.0).delta_v_gw)
            .collect();
        let (k_eq, is_int_eq, _, _) = find_k_min(&v_eq);
        assert_eq!(k_eq, 1);
        assert!(!is_int_eq);
    }

    #[test]
    fn test_modular_forms_covariance_2t_a4_s4() {
        let pts = [
            ("i", I_UNIT),
            ("omega", OMEGA),
            ("generic", C64::new(0.17, 1.23)),
        ];
        for (lbl, tau) in pts {
            let p = audit_modular_point(lbl, tau);
            assert!(p.eta_s_err < 1e-13, "{lbl}: eta_s_err={}", p.eta_s_err);
            assert!(p.eta_t_err < 1e-13, "{lbl}: eta_t_err={}", p.eta_t_err);
            assert!(p.y2_s_err < 1e-12, "{lbl}: y2_s_err={}", p.y2_s_err);
            assert!(p.y2_t_err < 1e-12, "{lbl}: y2_t_err={}", p.y2_t_err);
            assert!(p.y2_alg_rel_err < 1e-13, "{lbl}: alg_err={}", p.y2_alg_rel_err);
            assert!(p.y1_2t_s_err < 1e-12, "{lbl}: 2t_s_err={}", p.y1_2t_s_err);
            assert!(p.y1_2t_t_err < 1e-12, "{lbl}: 2t_t_err={}", p.y1_2t_t_err);
            assert!(
                p.veronese_2t_to_a4_err < 1e-12,
                "{lbl}: veronese_err={}",
                p.veronese_2t_to_a4_err
            );
            assert!(p.y4_3_s_err < 1e-12, "{lbl}: y4_s_err={}", p.y4_3_s_err);
            assert!(p.y6_3_1_s_err < 1e-12, "{lbl}: y6_1_s_err={}", p.y6_3_1_s_err);
            assert!(p.y6_3_2_s_err < 1e-12, "{lbl}: y6_2_s_err={}", p.y6_3_2_s_err);
            assert!(p.s4_2_s_err < 1e-12, "{lbl}: s4_2_s_err={}", p.s4_2_s_err);
            assert!(p.s4_2_t_err < 1e-12, "{lbl}: s4_2_t_err={}", p.s4_2_t_err);
            assert!(p.s4_3p_s_err < 1e-12, "{lbl}: s4_3p_s_err={}", p.s4_3p_s_err);
            assert!(p.s4_3p_t_err < 1e-12, "{lbl}: s4_3p_t_err={}", p.s4_3p_t_err);
        }
    }

    #[test]
    fn test_fixed_point_obstructions_tau_i_and_omega() {
        let l1_i = eval_l1_weinberg_at("exact_tau_i", I_UNIT, 0.0, true);
        assert!(l1_i.me_det_abs < 1e-14);
        assert!(l1_i.mnu_masses_norm[0] < 1e-13);
        assert!((l1_i.mnu_masses_norm[1] - 1.0).abs() < 1e-13);
        assert!((l1_i.mnu_masses_norm[2] - 1.0).abs() < 1e-13);

        let l1_om = eval_l1_weinberg_at("exact_tau_omega", OMEGA, 0.0, true);
        assert!(l1_om.commutator_he_hnu_frob < 1e-13);
        assert!((l1_om.mnu_masses_norm[0] - 0.5).abs() < 1e-13);
        assert!((l1_om.mnu_masses_norm[1] - 0.5).abs() < 1e-13);
        assert!((l1_om.mnu_masses_norm[2] - 1.0).abs() < 1e-13);
        assert!(l1_om.r_nu_21_over_31.abs() < 1e-13);
        assert!(l1_om.s13_sq < 1e-13);

        let q1_om = eval_quark_ckm_at("exact_tau_omega", OMEGA, 0.0, false, true);
        assert!(q1_om.commutator_he_hnu_frob < 1e-13);
        assert!(q1_om.ckm_vus < 1e-13);
        assert!(q1_om.ckm_vcb < 1e-13);
        assert!(q1_om.ckm_vub < 1e-13);
    }

    #[test]
    fn test_subshell_fv_convergence_to_exact_gw() {
        let eta0 = LAMBDA_R.ln();
        let exact = eval_discrete_gw(19, eta0, 0.05, 5.85, 1.0).v_ir_bracket;
        let m1 = eval_subshell_fv_gw_bracket(19, eta0, 0.05, 5.85, 1.0, 1);
        let m16 = eval_subshell_fv_gw_bracket(19, eta0, 0.05, 5.85, 1.0, 16);
        let m64 = eval_subshell_fv_gw_bracket(19, eta0, 0.05, 5.85, 1.0, 64);
        let m256 = eval_subshell_fv_gw_bracket(19, eta0, 0.05, 5.85, 1.0, 256);
        assert!((m256 - exact).abs() < (m64 - exact).abs());
        assert!((m64 - exact).abs() < (m16 - exact).abs());
        assert!((m16 - exact).abs() < (m1 - exact).abs());
        assert!((m64 - exact).abs() < 2.5e-3);
        assert!((m256 - exact).abs() < 2.0e-4);
    }
}
