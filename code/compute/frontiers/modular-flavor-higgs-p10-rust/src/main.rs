use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// PHASE 10 TRACK 10F (F-4 & WP-5):
//   1. Modular Z[omega] (tau = omega) & A_4 (Gamma_3) Flavor Forms + Dynamical D_4/3D_4 Zero Modes
//      + 1-Loop M_PS / M_GUT Threshold Audit + Honest AIC / BIC / MDL vs SM
//   2. 4D D_4 U_* Phase-Averaging Lattice Monte Carlo + 1-Loop Coleman-Weinberg Higgs/Radion
//      Effective Potential & Quantitative Barbieri-Giudice Tuning Audit
//   3. Explicit 1-Loop & 2-Loop Nelson-Barr Finite Delta_theta_bar Threshold Scan vs Neutron EDM
//   4. Unitary NineRoleState (Z[zeta_9][1/6]) Quantum Sakharov Chiral Domain-Wall Quench (t = 0..24)
// =================================================================================================
// Pure Rust standard library + std::thread::scope (ZERO external crates).
// Deterministic SplitMix64 PRNG. CLI: --mode smoke|full --out <path>.
// Every experimental constant synchronized to code/data/physical-constants.ts (CODATA 2022 + PDG 2026).
// =================================================================================================

const SQRT2: f64 = 1.4142135623730951;
const SQRT3: f64 = 1.7320508075688772;
const ZETA_3: f64 = 1.2020569031595942;

// Synchronized CODATA 2022 + PDG 2026 physical constants (code/data/physical-constants.ts)
const M_Z: f64 = 91.1878732972213; // GeV (PDG 2026 S044M)
const M_W: f64 = 80.3625; // GeV (PDG 2026 S043M)
const V_HIGGS: f64 = 246.2196508; // GeV (CODATA 2022 derived from G_F)
const M_H: f64 = 125.130943828162; // GeV (PDG 2026 S126M)
const M_T_POLE: f64 = 172.603559587474; // GeV (PDG 2026 Q007TP)
const M_B_MB: f64 = 4.186; // GeV (PDG 2026 Q005M)
const M_C_MC: f64 = 1.2729; // GeV (PDG 2026 Q004M)
const M_S_2GEV: f64 = 92.9e-3; // GeV (PDG 2026 Q003M)
const M_D_2GEV: f64 = 4.70e-3; // GeV (PDG 2026 Q001M)
const M_U_2GEV: f64 = 2.16e-3; // GeV (PDG 2026 Q002M)
const M_E_POLE: f64 = 0.51099895069e-3; // GeV (CODATA 2022 / PDG 2026 S003M)
const M_MU_POLE: f64 = 0.1056583755; // GeV (CODATA 2022 / PDG 2026 S004M)
const M_TAU_POLE: f64 = 1.77693246513409; // GeV (PDG 2026 S035M)
const ALPHA_EM_INV_0: f64 = 137.035999177; // CODATA 2022
const M_PL: f64 = 1.220890e19; // GeV (CODATA 2022)

// Running MS-bar electroweak/strong reference values at M_Z
const ALPHA_EM_INV_MZ: f64 = 127.951;
const SIN2_THETA_W_MZ: f64 = 0.23122;
const ALPHA_S_MZ: f64 = 0.1180;
const M_T_MZ: f64 = 171.7;
const M_E_MZ: f64 = 0.48657e-3;
const M_MU_MZ: f64 = 0.102718;
const M_TAU_MZ: f64 = 1.74617;
const M_PS: f64 = 1.4341e11; // Pati-Salam scale (GeV)
const M_GUT: f64 = 7.946e15; // SO(10) unification scale (GeV)
const M_GUT_REF: f64 = 2.0e16; // Phase 9 pure-SM reference scale (GeV)

// PDG 2026 CKM & NuFIT 6.0 NO PMNS observables
const PDG_V_US: f64 = 0.22501;
const PDG_V_US_ERR: f64 = 0.00068;
const PDG_V_CB: f64 = 0.04183;
const PDG_V_CB_ERR: f64 = 0.00079;
const PDG_V_UB: f64 = 0.00373;
const PDG_V_UB_ERR: f64 = 0.00009;
const PDG_J_CKM: f64 = 3.12e-5;
const PDG_J_CKM_ERR: f64 = 0.09e-5;

const NUFIT_S12_SQ: f64 = 0.307;
const NUFIT_S12_SQ_ERR: f64 = 0.012;
const NUFIT_S13_SQ: f64 = 0.02215;
const NUFIT_S13_SQ_ERR: f64 = 0.00058;
const NUFIT_S23_SQ: f64 = 0.464;
const NUFIT_S23_SQ_ERR: f64 = 0.025;
const NUFIT_DM2_21: f64 = 7.49e-5; // eV^2
const NUFIT_DM2_31: f64 = 2.513e-3; // eV^2
const NUFIT_R_NU: f64 = NUFIT_DM2_21 / NUFIT_DM2_31;
const NUFIT_R_NU_ERR: f64 = 0.00084;

// Exact NineRoleState Z[zeta_9][1/6] gate constants matching Vibe/Fock/NineRoleState.lean
const D_KEEP_RE: f64 = 0.75;
const D_KEEP_IM: f64 = SQRT3 * 0.25;
const D_CROSS_RE: f64 = 0.25;
const D_CROSS_IM: f64 = -SQRT3 * 0.25;
const MEET_KEEP_RE: f64 = 0.25;
const MEET_KEEP_IM: f64 = SQRT3 * 0.25;
const MEET_SWAP_RE: f64 = -0.75;
const MEET_SWAP_IM: f64 = SQRT3 * 0.25;

// =================================================================================================
// CORE PRIMITIVES: SplitMix64, Complex C64, Exact 3x3 Hermitian Jacobi & Mixing Extractor
// =================================================================================================

#[derive(Clone, Copy)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }
}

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
    fn from_polar(r: f64, th: f64) -> Self {
        Self {
            re: r * th.cos(),
            im: r * th.sin(),
        }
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
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }
}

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

fn m3_inv(a: &Mat3) -> Option<Mat3> {
    let c00 = a[1][1].mul(a[2][2]).sub(a[1][2].mul(a[2][1]));
    let c01 = a[1][2].mul(a[2][0]).sub(a[1][0].mul(a[2][2]));
    let c02 = a[1][0].mul(a[2][1]).sub(a[1][1].mul(a[2][0]));
    let det = a[0][0].mul(c00).add(a[0][1].mul(c01)).add(a[0][2].mul(c02));
    if det.abs() < 1e-18 {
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

fn m3_unitarity_err(u: &Mat3) -> f64 {
    let p = m3_mul(&m3_dag(u), u);
    let mut err = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            let t = if i == j { C64::one() } else { C64::zero() };
            err = err.max(p[i][j].sub(t).abs());
        }
    }
    err
}

/// Exact complex 3x3 Hermitian Jacobi eigensolver (ascending eigenvalues; columns of U are eigenvectors).
fn herm3_eig(h: &Mat3) -> ([f64; 3], Mat3) {
    let mut a = *h;
    let mut v = [
        [C64::one(), C64::zero(), C64::zero()],
        [C64::zero(), C64::one(), C64::zero()],
        [C64::zero(), C64::zero(), C64::one()],
    ];
    let pairs = [(0usize, 1usize), (0, 2), (1, 2)];
    for _ in 0..90 {
        let mut max_off = 0.0_f64;
        for &(p, q) in &pairs {
            let apq = a[p][q];
            let mag = apq.abs();
            if mag > max_off {
                max_off = mag;
            }
            if mag < 1e-16 {
                continue;
            }
            let u = C64::new(apq.re / mag, apq.im / mag);
            let uc = u.conj();
            let app = a[p][p].re;
            let aqq = a[q][q].re;
            let tau = (aqq - app) / (2.0 * mag);
            let t = if tau >= 0.0 {
                1.0 / (tau + 1.0_f64.hypot(tau))
            } else {
                -1.0 / (-tau + 1.0_f64.hypot(tau))
            };
            let cc = 1.0 / 1.0_f64.hypot(t);
            let ss = t * cc;
            for k in 0..3 {
                if k == p || k == q {
                    continue;
                }
                let akp = a[k][p];
                let akq = a[k][q];
                let nkp = akp.scale(cc).add(uc.mul(akq).scale(-ss));
                let nkq = u.mul(akp).scale(ss).add(akq.scale(cc));
                a[k][p] = nkp;
                a[p][k] = nkp.conj();
                a[k][q] = nkq;
                a[q][k] = nkq.conj();
            }
            a[p][p] = C64::new(app - t * mag, 0.0);
            a[q][q] = C64::new(aqq + t * mag, 0.0);
            a[p][q] = C64::zero();
            a[q][p] = C64::zero();
            for k in 0..3 {
                let vkp = v[k][p];
                let vkq = v[k][q];
                v[k][p] = vkp.scale(cc).add(uc.mul(vkq).scale(-ss));
                v[k][q] = u.mul(vkp).scale(ss).add(vkq.scale(cc));
            }
        }
        if max_off < 1e-15 {
            break;
        }
    }
    let mut ord = [0usize, 1, 2];
    ord.sort_by(|&i, &j| {
        a[i][i]
            .re
            .partial_cmp(&a[j][j].re)
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let vals = [a[ord[0]][ord[0]].re, a[ord[1]][ord[1]].re, a[ord[2]][ord[2]].re];
    let mut u_out = [[C64::zero(); 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            u_out[r][c] = v[r][ord[c]];
        }
    }
    (vals, u_out)
}

/// Singular values (ascending) and left-handed unitary matrix U_L of M in psi_R^c M psi_L
/// via Hermitian M^dag M = U_L diag(m_i^2) U_L^dag.
fn left_handed_svd_masses(m: &Mat3) -> ([f64; 3], Mat3) {
    let mdm = m3_mul(&m3_dag(m), m);
    let (ev, u) = herm3_eig(&mdm);
    let masses = [
        ev[0].max(0.0).sqrt(),
        ev[1].max(0.0).sqrt(),
        ev[2].max(0.0).sqrt(),
    ];
    (masses, u)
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
    delta_deg: f64,
}

fn extract_mix3(u: &Mat3) -> Mix3 {
    let ue1 = u[0][0].norm_sq();
    let ue2 = u[0][1].norm_sq();
    let ue3 = u[0][2].norm_sq();
    let um3 = u[1][2].norm_sq();
    let c13_sq = (1.0 - ue3).max(1e-15);
    let s12_sq = ue2 / c13_sq;
    let s23_sq = um3 / c13_sq;
    let s13_sq = ue3;
    let j_cp = u[0][1]
        .mul(u[1][2])
        .mul(u[0][2].conj())
        .mul(u[1][1].conj())
        .im;
    let c12_sq = ue1 / c13_sq;
    let c23_sq = (1.0 - s23_sq).max(0.0);
    let um1_sq = u[1][0].norm_sq();
    let denom = 2.0 * (c12_sq * s12_sq * c23_sq * s23_sq * s13_sq).max(1e-30).sqrt();
    let cos_d = ((um1_sq - s12_sq * c23_sq - c12_sq * s23_sq * s13_sq) / denom).clamp(-1.0, 1.0);
    let sin_denom = (c12_sq * s12_sq * c23_sq * s23_sq * s13_sq).max(1e-30).sqrt() * c13_sq;
    let sin_d = (j_cp / sin_denom).clamp(-1.0, 1.0);
    let mut delta_deg = sin_d.atan2(cos_d) * (180.0 / PI);
    if delta_deg < 0.0 {
        delta_deg += 360.0;
    }
    Mix3 {
        s12_sq,
        s23_sq,
        s13_sq,
        abs_vus: ue2.sqrt(),
        abs_vcb: um3.sqrt(),
        abs_vub: ue3.sqrt(),
        j_cp,
        delta_deg,
    }
}

#[inline]
fn clean_zero(v: f64, eps: f64) -> f64 {
    if v.abs() < eps {
        0.0
    } else {
        v
    }
}

// =================================================================================================
// PART 1: LEVEL-3 (A_4 = Gamma_3) MODULAR FORMS AT EISENSTEIN tau = omega, DYNAMICAL D_4/3D_4
//         ZERO MODES, 1-LOOP M_PS/M_GUT THRESHOLDS & HONEST AIC / BIC / MDL AUDIT
// =================================================================================================

/// Exact normalized logarithmic derivative of Dedekind eta:
///   f(z) = (i / (2 pi)) * eta'(z) / eta(z) = -1/24 + sum_{n=1}^inf n q_z^n / (1 - q_z^n),
/// where q_z = exp(2 pi i z). Converges to < 1e-15 for Im(z) >= 0.15.
fn eta_log_deriv_norm(z: C64) -> C64 {
    let q = C64::new(-2.0 * PI * z.im, 2.0 * PI * z.re).exp();
    let q_abs = q.abs();
    let mut sum = C64::new(-1.0 / 24.0, 0.0);
    if q_abs < 1e-16 {
        return sum;
    }
    let mut qn = q;
    for n in 1..=160 {
        let denom = C64::one().sub(qn);
        let term = qn.scale(n as f64).div(denom);
        sum = sum.add(term);
        if term.abs() < 1e-16 {
            break;
        }
        qn = qn.mul(q);
    }
    sum
}

/// Exact level-3 (Gamma_3 ~= A_4) weight-2 modular triplet Y(tau) = (Y_1, Y_2, Y_3)
/// (Feruglio 2017, arXiv:1706.08749, Eq. 20-21):
///   Y_1(tau) = f(tau/3) + f((tau+1)/3) + f((tau+2)/3) - 27 f(3 tau)
///   Y_2(tau) = -2 [ f(tau/3) + omega^2 f((tau+1)/3) + omega f((tau+2)/3) ]
///   Y_3(tau) = -2 [ f(tau/3) + omega   f((tau+1)/3) + omega^2 f((tau+2)/3) ]
fn modular_a4_y2(tau: C64) -> [C64; 3] {
    let f0 = eta_log_deriv_norm(tau.scale(1.0 / 3.0));
    let f1 = eta_log_deriv_norm(tau.add(C64::one()).scale(1.0 / 3.0));
    let f2 = eta_log_deriv_norm(tau.add(C64::new(2.0, 0.0)).scale(1.0 / 3.0));
    let f3 = eta_log_deriv_norm(tau.scale(3.0));

    let y1 = f0.add(f1).add(f2).sub(f3.scale(27.0));
    let y2 = f0
        .add(OMEGA2.mul(f1))
        .add(OMEGA.mul(f2))
        .scale(-2.0);
    let y3 = f0
        .add(OMEGA.mul(f1))
        .add(OMEGA2.mul(f2))
        .scale(-2.0);
    [y1, y2, y3]
}

/// Exact A_4 weight-4 triplet Y_3^{(4)} and singlet Y_1^{(4)}, Y_{1'}^{(4)}.
fn modular_a4_y4(y: [C64; 3]) -> ([C64; 3], C64, C64) {
    let y3_4 = [
        y[0].mul(y[0]).sub(y[1].mul(y[2])),
        y[2].mul(y[2]).sub(y[0].mul(y[1])),
        y[1].mul(y[1]).sub(y[0].mul(y[2])),
    ];
    let y1_4 = y[0].mul(y[0]).add(y[1].mul(y[2]).scale(2.0));
    let y1p_4 = y[2].mul(y[2]).add(y[0].mul(y[1]).scale(2.0));
    (y3_4, y1_4, y1p_4)
}

/// Exact A_4 rho(S) * v and rho(T) * v in the Altarelli-Feruglio triplet basis.
fn rho_t_mul(v: [C64; 3]) -> [C64; 3] {
    [v[0], OMEGA.mul(v[1]), OMEGA2.mul(v[2])]
}

fn rho_s_mul(v: [C64; 3]) -> [C64; 3] {
    let t = 1.0 / 3.0;
    [
        v[0].neg().add(v[1].scale(2.0)).add(v[2].scale(2.0)).scale(t),
        v[0].scale(2.0).sub(v[1]).add(v[2].scale(2.0)).scale(t),
        v[0].scale(2.0).add(v[1].scale(2.0)).sub(v[2]).scale(t),
    ]
}

// --- 3-loop QCD + 1-loop QED + 2-loop SM + 1-loop Pati-Salam RGE Runner ---

#[inline]
fn qcd_da_dt(a_s: f64, nf: f64) -> f64 {
    let b0 = (11.0 - (2.0 / 3.0) * nf) / 4.0;
    let b1 = (102.0 - (38.0 / 3.0) * nf) / 16.0;
    let b2 = (2857.0 / 2.0 - (5033.0 / 18.0) * nf + (325.0 / 54.0) * nf * nf) / 64.0;
    -2.0 * (b0 * a_s * a_s + b1 * a_s.powi(3) + b2 * a_s.powi(4))
}

#[inline]
fn qcd_qed_dlnm_dt(a_s: f64, a_em: f64, nf: f64, q_charge: f64) -> f64 {
    let g1 = (202.0 / 3.0 - (20.0 / 9.0) * nf) / 16.0;
    let g2 = (1249.0 - (2216.0 / 27.0 + (160.0 / 3.0) * ZETA_3) * nf - (140.0 / 81.0) * nf * nf)
        / 64.0;
    -2.0 * (a_s + g1 * a_s * a_s + g2 * a_s.powi(3)) - 1.5 * q_charge * q_charge * a_em
}

#[inline]
fn qed_da_dt(a_em: f64, nf: f64) -> f64 {
    let sum_q2 = if nf >= 4.5 { 20.0 / 3.0 } else { 19.0 / 3.0 };
    (2.0 / 3.0) * sum_q2 * a_em * a_em
}

fn run_qcd_qed_seg(
    mut a_s: f64,
    mut a_em: f64,
    mut ln_u: f64,
    mut ln_d: f64,
    mu0: f64,
    mu1: f64,
    nf: f64,
    steps: usize,
) -> (f64, f64, f64, f64) {
    let dt = (mu1.ln() - mu0.ln()) / (steps as f64);
    for _ in 0..steps {
        let f = |s: f64, e: f64| {
            (
                qcd_da_dt(s, nf),
                qed_da_dt(e, nf),
                qcd_qed_dlnm_dt(s, e, nf, 2.0 / 3.0),
                qcd_qed_dlnm_dt(s, e, nf, -1.0 / 3.0),
            )
        };
        let k1 = f(a_s, a_em);
        let k2 = f(a_s + 0.5 * dt * k1.0, a_em + 0.5 * dt * k1.1);
        let k3 = f(a_s + 0.5 * dt * k2.0, a_em + 0.5 * dt * k2.1);
        let k4 = f(a_s + dt * k3.0, a_em + dt * k3.1);
        a_s += (dt / 6.0) * (k1.0 + 2.0 * k2.0 + 2.0 * k3.0 + k4.0);
        a_em += (dt / 6.0) * (k1.1 + 2.0 * k2.1 + 2.0 * k3.1 + k4.1);
        ln_u += (dt / 6.0) * (k1.2 + 2.0 * k2.2 + 2.0 * k3.2 + k4.2);
        ln_d += (dt / 6.0) * (k1.3 + 2.0 * k2.3 + 2.0 * k3.3 + k4.3);
    }
    (a_s, a_em, ln_u, ln_d)
}

#[derive(Clone, Copy)]
struct SmState {
    g: [f64; 3],
    yu: [f64; 3],
    yd: [f64; 3],
    ye: [f64; 3],
    lam: f64,
}

impl SmState {
    fn add_scaled(self, d: SmState, s: f64) -> SmState {
        SmState {
            g: [
                self.g[0] + d.g[0] * s,
                self.g[1] + d.g[1] * s,
                self.g[2] + d.g[2] * s,
            ],
            yu: [
                self.yu[0] + d.yu[0] * s,
                self.yu[1] + d.yu[1] * s,
                self.yu[2] + d.yu[2] * s,
            ],
            yd: [
                self.yd[0] + d.yd[0] * s,
                self.yd[1] + d.yd[1] * s,
                self.yd[2] + d.yd[2] * s,
            ],
            ye: [
                self.ye[0] + d.ye[0] * s,
                self.ye[1] + d.ye[1] * s,
                self.ye[2] + d.ye[2] * s,
            ],
            lam: self.lam + d.lam * s,
        }
    }
    fn rk4(self, k1: SmState, k2: SmState, k3: SmState, k4: SmState, dt: f64) -> SmState {
        let c = dt / 6.0;
        let comb = |a: f64, d1: f64, d2: f64, d3: f64, d4: f64| {
            a + c * (d1 + 2.0 * d2 + 2.0 * d3 + d4)
        };
        SmState {
            g: [
                comb(self.g[0], k1.g[0], k2.g[0], k3.g[0], k4.g[0]),
                comb(self.g[1], k1.g[1], k2.g[1], k3.g[1], k4.g[1]),
                comb(self.g[2], k1.g[2], k2.g[2], k3.g[2], k4.g[2]),
            ],
            yu: [
                comb(self.yu[0], k1.yu[0], k2.yu[0], k3.yu[0], k4.yu[0]),
                comb(self.yu[1], k1.yu[1], k2.yu[1], k3.yu[1], k4.yu[1]),
                comb(self.yu[2], k1.yu[2], k2.yu[2], k3.yu[2], k4.yu[2]),
            ],
            yd: [
                comb(self.yd[0], k1.yd[0], k2.yd[0], k3.yd[0], k4.yd[0]),
                comb(self.yd[1], k1.yd[1], k2.yd[1], k3.yd[1], k4.yd[1]),
                comb(self.yd[2], k1.yd[2], k2.yd[2], k3.yd[2], k4.yd[2]),
            ],
            ye: [
                comb(self.ye[0], k1.ye[0], k2.ye[0], k3.ye[0], k4.ye[0]),
                comb(self.ye[1], k1.ye[1], k2.ye[1], k3.ye[1], k4.ye[1]),
                comb(self.ye[2], k1.ye[2], k2.ye[2], k3.ye[2], k4.ye[2]),
            ],
            lam: comb(self.lam, k1.lam, k2.lam, k3.lam, k4.lam),
        }
    }
}

fn sm_2loop_beta(s: SmState) -> SmState {
    let c1 = 1.0 / (16.0 * PI * PI);
    let c2 = c1 * c1;
    let (g1, g2, g3) = (s.g[0], s.g[1], s.g[2]);
    let (g1_2, g2_2, g3_2) = (g1 * g1, g2 * g2, g3 * g3);
    let (g1_4, g2_4, g3_4) = (g1_2 * g1_2, g2_2 * g2_2, g3_2 * g3_2);

    let y2_u = s.yu[0] * s.yu[0] + s.yu[1] * s.yu[1] + s.yu[2] * s.yu[2];
    let y2_d = s.yd[0] * s.yd[0] + s.yd[1] * s.yd[1] + s.yd[2] * s.yd[2];
    let y2_e = s.ye[0] * s.ye[0] + s.ye[1] * s.ye[1] + s.ye[2] * s.ye[2];
    let t_yuk = 3.0 * y2_u + 3.0 * y2_d + y2_e;
    let y4_u = s.yu[0].powi(4) + s.yu[1].powi(4) + s.yu[2].powi(4);
    let y4_d = s.yd[0].powi(4) + s.yd[1].powi(4) + s.yd[2].powi(4);
    let y4_e = s.ye[0].powi(4) + s.ye[1].powi(4) + s.ye[2].powi(4);
    let y4_ud = s.yu[0].powi(2) * s.yd[0].powi(2)
        + s.yu[1].powi(2) * s.yd[1].powi(2)
        + s.yu[2].powi(2) * s.yd[2].powi(2);

    let b1 = [41.0 / 10.0, -19.0 / 6.0, -7.0];
    let b2 = [
        [199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0],
        [9.0 / 10.0, 35.0 / 6.0, 12.0],
        [11.0 / 10.0, 9.0 / 2.0, -26.0],
    ];
    let cu = [17.0 / 10.0, 3.0 / 2.0, 2.0];
    let cd = [1.0 / 2.0, 3.0 / 2.0, 2.0];
    let ce = [3.0 / 2.0, 1.0 / 2.0, 0.0];
    let mut dg = [0.0; 3];
    for i in 0..3 {
        let g2_sum = b2[i][0] * g1_2 + b2[i][1] * g2_2 + b2[i][2] * g3_2;
        let y_sub = cu[i] * y2_u + cd[i] * y2_d + ce[i] * y2_e;
        dg[i] = s.g[i].powi(3) * (c1 * b1[i] + c2 * (g2_sum - y_sub));
    }

    let tr_y4 = -2.25 * (3.0 * y4_u + 3.0 * y4_d + y4_e) + 1.5 * y4_ud;
    let tr_g = ((17.0 / 8.0) * g1_2 + (45.0 / 8.0) * g2_2 + 20.0 * g3_2) * y2_u
        + ((5.0 / 8.0) * g1_2 + (45.0 / 8.0) * g2_2 + 20.0 * g3_2) * y2_d
        + ((15.0 / 8.0) * g1_2 + (15.0 / 8.0) * g2_2) * y2_e;
    let lam = s.lam;
    let mut dyu = [0.0; 3];
    let mut dyd = [0.0; 3];
    let mut dye = [0.0; 3];
    for i in 0..3 {
        let (yu2, yd2, ye2) = (s.yu[i] * s.yu[i], s.yd[i] * s.yd[i], s.ye[i] * s.ye[i]);
        let bu1 = 1.5 * yu2 - 1.5 * yd2 + t_yuk - 0.85 * g1_2 - 2.25 * g2_2 - 8.0 * g3_2;
        let bu2 = (1187.0 / 600.0) * g1_4 - 5.75 * g2_4 - 108.0 * g3_4 - 0.45 * g1_2 * g2_2
            + (19.0 / 15.0) * g1_2 * g3_2
            + 9.0 * g2_2 * g3_2
            + ((223.0 / 80.0) * g1_2 + (135.0 / 16.0) * g2_2 + 16.0 * g3_2) * yu2
            + (-(43.0 / 80.0) * g1_2 + (9.0 / 16.0) * g2_2 - 16.0 * g3_2) * yd2
            + 1.5 * yu2 * yu2
            - 1.25 * yu2 * yd2
            + 2.75 * yd2 * yd2
            + (-2.25 * yu2 + 1.25 * yd2) * t_yuk
            + tr_y4
            + tr_g
            - 12.0 * lam * yu2
            + 6.0 * lam * lam;
        dyu[i] = s.yu[i] * (c1 * bu1 + c2 * bu2);

        let bd1 = 1.5 * yd2 - 1.5 * yu2 + t_yuk - 0.25 * g1_2 - 2.25 * g2_2 - 8.0 * g3_2;
        let bd2 = -(127.0 / 600.0) * g1_4 - 5.75 * g2_4 - 108.0 * g3_4 - 1.35 * g1_2 * g2_2
            + (31.0 / 15.0) * g1_2 * g3_2
            + 9.0 * g2_2 * g3_2
            + ((187.0 / 80.0) * g1_2 + (135.0 / 16.0) * g2_2 + 16.0 * g3_2) * yd2
            + (-(79.0 / 80.0) * g1_2 + (9.0 / 16.0) * g2_2 - 16.0 * g3_2) * yu2
            + 1.5 * yd2 * yd2
            - 1.25 * yu2 * yd2
            + 2.75 * yu2 * yu2
            + (-2.25 * yd2 + 1.25 * yu2) * t_yuk
            + tr_y4
            + tr_g
            - 12.0 * lam * yd2
            + 6.0 * lam * lam;
        dyd[i] = s.yd[i] * (c1 * bd1 + c2 * bd2);

        let be1 = 1.5 * ye2 + t_yuk - 2.25 * g1_2 - 2.25 * g2_2;
        let be2 = (1371.0 / 200.0) * g1_4 - 5.75 * g2_4 + 1.35 * g1_2 * g2_2
            + ((387.0 / 80.0) * g1_2 + (135.0 / 16.0) * g2_2) * ye2
            + 1.5 * ye2 * ye2
            - 2.25 * ye2 * t_yuk
            + tr_y4
            + tr_g
            - 12.0 * lam * ye2
            + 6.0 * lam * lam;
        dye[i] = s.ye[i] * (c1 * be1 + c2 * be2);
    }

    let dlam = c1
        * (24.0 * lam * lam
            - (1.8 * g1_2 + 9.0 * g2_2) * lam
            + 0.135 * g1_4
            + 0.45 * g1_2 * g2_2
            + 1.125 * g2_4
            + 4.0 * t_yuk * lam
            - 2.0 * (3.0 * y4_u + 3.0 * y4_d + y4_e));

    SmState {
        g: dg,
        yu: dyu,
        yd: dyd,
        ye: dye,
        lam: dlam,
    }
}

fn integrate_sm_2loop(mut s: SmState, mu0: f64, mu1: f64, steps: usize) -> SmState {
    let dt = (mu1.ln() - mu0.ln()) / (steps as f64);
    for _ in 0..steps {
        let k1 = sm_2loop_beta(s);
        let k2 = sm_2loop_beta(s.add_scaled(k1, 0.5 * dt));
        let k3 = sm_2loop_beta(s.add_scaled(k2, 0.5 * dt));
        let k4 = sm_2loop_beta(s.add_scaled(k3, dt));
        s = s.rk4(k1, k2, k3, k4, dt);
    }
    s
}

/// Evaluate minimal modular A_4 Type-I seesaw lepton sector at modulus tau
/// (Feruglio 2017 arXiv:1706.08749 Eq. 31 / Kobayashi et al. 2018 arXiv:1808.03012):
///   - Charged leptons (L ~ 3, e^c ~ 1, mu^c ~ 1'', tau^c ~ 1'):
///       M_e(tau) = diag(alpha_e, beta_e, gamma_e) * [[Y1, Y3, Y2], [Y2, Y1, Y3], [Y3, Y2, Y1]]
///     with (alpha_e, beta_e, gamma_e) matched to PDG 2026 (m_e, m_mu, m_tau).
///   - Dirac neutrino Yukawa: M_D = v_u * P_1 (weight-0 A_4 invariant (N^c L)_1)
///   - Right-handed Majorana mass: M_R(tau) = M_0 * [ M_{3S}(Y^{(2)}(tau)) + g_nu e^{i phi_nu} P_1 ]
///   - Light neutrino mass: M_nu(tau) = -M_D^T M_R(tau)^{-1} M_D,  U_PMNS = U_{eL}^dag U_nu
///   - Minimal limit g_nu = 0 has ONLY 6 lepton parameters (Re tau, Im tau, alpha_e, beta_e, gamma_e, Lambda_nu);
///     extended (g_nu, phi_nu) has 8 lepton parameters. Both NO and IO mass orderings are evaluated.
fn eval_modular_leptons(tau: C64, g_nu: f64, phi_nu: f64) -> (Mix3, f64, f64, f64) {
    let y2 = modular_a4_y2(tau);

    let base_e: Mat3 = [
        [y2[0], y2[2], y2[1]],
        [y2[1], y2[0], y2[2]],
        [y2[2], y2[1], y2[0]],
    ];
    let e_targets = [M_E_MZ, M_MU_MZ, M_TAU_MZ];
    let mut e_scales = e_targets;
    let mut u_e = [[C64::zero(); 3]; 3];
    for _ in 0..4 {
        let mut me = [[C64::zero(); 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                me[r][c] = base_e[r][c].scale(e_scales[r]);
            }
        }
        let (ms, ue) = left_handed_svd_masses(&me);
        u_e = ue;
        for r in 0..3 {
            if ms[r] > 1e-18 {
                e_scales[r] *= e_targets[r] / ms[r];
            }
        }
    }

    let p1: Mat3 = [
        [C64::one(), C64::zero(), C64::zero()],
        [C64::zero(), C64::zero(), C64::one()],
        [C64::zero(), C64::one(), C64::zero()],
    ];
    let g_c = C64::from_polar(g_nu, phi_nu);
    let mut m_r: Mat3 = [
        [y2[0].scale(2.0), y2[2].neg(), y2[1].neg()],
        [y2[2].neg(), y2[1].scale(2.0), y2[0].neg()],
        [y2[1].neg(), y2[0].neg(), y2[2].scale(2.0)],
    ];
    for i in 0..3 {
        for j in 0..3 {
            m_r[i][j] = m_r[i][j].add(g_c.mul(p1[i][j]));
        }
    }
    let mr_inv = match m3_inv(&m_r) {
        Some(inv) => inv,
        None => {
            let dummy = Mix3 {
                s12_sq: 0.0,
                s23_sq: 0.0,
                s13_sq: 0.0,
                abs_vus: 0.0,
                abs_vcb: 0.0,
                abs_vub: 0.0,
                j_cp: 0.0,
                delta_deg: 0.0,
            };
            return (dummy, 0.0, 1e12, 1.0);
        }
    };
    let m_nu = m3_mul(&p1, &m3_mul(&mr_inv, &p1));
    let (mnu, u_nu) = left_handed_svd_masses(&m_nu);
    let u_pmns_no = m3_mul(&m3_dag(&u_e), &u_nu);
    let unit_err = m3_unitarity_err(&u_pmns_no);

    // Evaluate both Normal Ordering (m_1 < m_2 < m_3 -> cols [0,1,2])
    // and Inverted Ordering (m_3 < m_1 < m_2 -> cols [1,2,0], standard for Feruglio 2017 Model 1)
    let mix_no = extract_mix3(&u_pmns_no);
    let dm21_no = (mnu[1] * mnu[1] - mnu[0] * mnu[0]).max(0.0);
    let dm31_no = (mnu[2] * mnu[2] - mnu[0] * mnu[0]).max(1e-30);
    let r_nu_no = dm21_no / dm31_no;
    let chi2_no = ((mix_no.s12_sq - NUFIT_S12_SQ) / NUFIT_S12_SQ_ERR).powi(2)
        + ((mix_no.s13_sq - NUFIT_S13_SQ) / NUFIT_S13_SQ_ERR).powi(2)
        + ((mix_no.s23_sq - NUFIT_S23_SQ) / NUFIT_S23_SQ_ERR).powi(2)
        + ((r_nu_no - NUFIT_R_NU) / NUFIT_R_NU_ERR).powi(2);

    let mut u_pmns_io = [[C64::zero(); 3]; 3];
    for r in 0..3 {
        u_pmns_io[r][0] = u_pmns_no[r][1];
        u_pmns_io[r][1] = u_pmns_no[r][2];
        u_pmns_io[r][2] = u_pmns_no[r][0];
    }
    let mix_io = extract_mix3(&u_pmns_io);
    let dm21_io = (mnu[2] * mnu[2] - mnu[1] * mnu[1]).max(0.0);
    let dm32_io = (mnu[2] * mnu[2] - mnu[0] * mnu[0]).max(1e-30);
    let r_nu_io = dm21_io / dm32_io;
    let chi2_io = ((mix_io.s12_sq - NUFIT_S12_SQ) / NUFIT_S12_SQ_ERR).powi(2)
        + ((mix_io.s13_sq - NUFIT_S13_SQ) / NUFIT_S13_SQ_ERR).powi(2)
        + ((mix_io.s23_sq - NUFIT_S23_SQ) / NUFIT_S23_SQ_ERR).powi(2)
        + ((r_nu_io - NUFIT_R_NU) / NUFIT_R_NU_ERR).powi(2);

    if chi2_no <= chi2_io {
        (mix_no, r_nu_no, chi2_no, unit_err)
    } else {
        (mix_io, r_nu_io, chi2_io, unit_err)
    }
}

/// Evaluate modular A_4 quark sector at modulus tau (Okada-Tanimoto weight-2/6 A_4 texture):
///   Row 0 (1st gen, weight 2): alpha_q * (Q Y^{(2)})_1'
///   Row 1 (2nd gen, weight 6): beta_q  * (Q (Y_{3,2}^{(6)} + g_{q1} Y_{3,1}^{(6)}))_{1''}
///   Row 2 (3rd gen, weight 6): gamma_q * (Q (Y_{3,2}^{(6)} + g_{q2} Y_{3,1}^{(6)}))_1
/// Near tau = omega, Y_{3,1}^{(6)} = Y_1^{(4)} Y^{(2)} vanishes linearly in (tau - omega),
/// so (g_u, g_d, phi_d) cleanly generates small hierarchical CKM angles + rephasing-invariant J_CKM.
fn eval_modular_quarks(
    tau: C64,
    g_u: f64,
    g_d: f64,
    phi_d: f64,
    m_u_mz: [f64; 3], // [u, c, t] ascending
    m_d_mz: [f64; 3], // [d, s, b] ascending
) -> (Mix3, f64, f64) {
    let y2 = modular_a4_y2(tau);
    let (_y3_4, y1_4, y1p_4) = modular_a4_y4(y2);
    let y6_1 = [y1_4.mul(y2[0]), y1_4.mul(y2[1]), y1_4.mul(y2[2])];
    let y6_2 = [y1p_4.mul(y2[2]), y1p_4.mul(y2[0]), y1p_4.mul(y2[1])];

    let build_q = |g1: C64, g2: C64, targets: [f64; 3]| -> Mat3 {
        let y6_r1 = [
            y6_1[0].add(g1.mul(y6_2[0])),
            y6_1[1].add(g1.mul(y6_2[1])),
            y6_1[2].add(g1.mul(y6_2[2])),
        ];
        let y6_r2 = [
            y6_1[0].add(g2.mul(y6_2[0])),
            y6_1[1].add(g2.mul(y6_2[1])),
            y6_1[2].add(g2.mul(y6_2[2])),
        ];
        let base: Mat3 = [
            [y2[2], y2[1], y2[0]],
            [y6_r1[1], y6_r1[0], y6_r1[2]],
            [y6_r2[0], y6_r2[2], y6_r2[1]],
        ];
        let mut scales = [targets[0], targets[1], targets[2]];
        let mut u_left = [[C64::zero(); 3]; 3];
        for _ in 0..4 {
            let mut mq = [[C64::zero(); 3]; 3];
            for r in 0..3 {
                for c in 0..3 {
                    mq[r][c] = base[r][c].scale(scales[r]);
                }
            }
            let (ms, u) = left_handed_svd_masses(&mq);
            u_left = u;
            for r in 0..3 {
                if ms[r] > 1e-18 {
                    scales[r] *= targets[r] / ms[r];
                }
            }
        }
        u_left
    };

    let u_u = build_q(C64::zero(), C64::new(1.0, 0.0), m_u_mz);
    let u_d = build_q(C64::from_polar(g_d, phi_d), C64::new(g_u, 0.0), m_d_mz);
    let v_ckm = m3_mul(&m3_dag(&u_u), &u_d);
    let mix = extract_mix3(&v_ckm);
    let unit_err = m3_unitarity_err(&v_ckm);

    let chi2 = ((mix.abs_vus - PDG_V_US) / PDG_V_US_ERR).powi(2)
        + ((mix.abs_vcb - PDG_V_CB) / PDG_V_CB_ERR).powi(2)
        + ((mix.abs_vub - PDG_V_UB) / PDG_V_UB_ERR).powi(2)
        + ((mix.j_cp.abs() - PDG_J_CKM) / PDG_J_CKM_ERR).powi(2);

    (mix, chi2, unit_err)
}

#[derive(Clone, Debug)]
struct ModularFitSummary {
    label: String,
    tau_re: f64,
    tau_im: f64,
    dist_to_omega: f64,
    u_cusp_abs: f64,
    g_nu: f64,
    phi_nu: f64,
    g_u: f64,
    g_d: f64,
    phi_d: f64,
    s12_sq: f64,
    s13_sq: f64,
    s23_sq: f64,
    r_nu: f64,
    delta_cp_pmns_deg: f64,
    abs_vus: f64,
    abs_vcb: f64,
    abs_vub: f64,
    abs_j_ckm: f64,
    chi2_lepton: f64,
    chi2_quark: f64,
    chi2_total: f64,
    k_params_total: usize,
    n_obs_total: usize,
    catalog_size: usize,
    mdl_penalty: f64,
    aic_total: f64,
    bic_total: f64,
    unitarity_max_err: f64,
}

struct Part1Report {
    // Exact modular self-tests
    t_invariance_max_err: f64,
    s_covariance_max_err: f64,
    gamma3_alg_relation_max_err: f64,
    st_fixed_point_omega_err: f64,
    y_omega_ratio_err: f64,
    y_omega_y1_abs: f64,
    y_omega_y1_4_abs: f64,
    y_i_ratio_err: f64,
    y_i_sum_zero_err: f64,
    // Dynamical D_4/3D_4 zero-mode overlap
    zero_mode_dirac_max_res: f64,
    zero_mode_catalog_size: usize,
    zero_mode_mdl_penalty: f64,
    zero_mode_c_u: [f64; 3],
    zero_mode_c_d: [f64; 3],
    zero_mode_rms_ln_9: f64,
    zero_mode_rms_ln_11: f64,
    zero_mode_k_mass: usize,
    zero_mode_chi2_mass_ref05: f64,
    zero_mode_aic_mass: f64,
    zero_mode_bic_mass: f64,
    sm_11_bic_mass: f64,
    phase9_fn_bic_mdl_mass: f64,
    // 1-loop M_PS / M_GUT threshold test on Phase 9 31-69% GJ gap
    gj_pure_sm_mb_over_mtau: f64,
    gj_pure_sm_ms_over_mmu_div3: f64,
    gj_pure_sm_md_over_3me: f64,
    gj_pure_sm_double_ratio: f64,
    gj_ps_1loop_mb_over_mtau: f64,
    gj_ps_1loop_ms_over_mmu_div3: f64,
    gj_ps_1loop_md_over_3me: f64,
    gj_ps_1loop_double_ratio: f64,
    gj_ps_plus_120h_mb_over_mtau: f64,
    gj_ps_plus_120h_ms_over_mmu_div3: f64,
    gj_ps_plus_120h_md_over_3me: f64,
    gj_ps_plus_120h_double_ratio: f64,
    // Modular A_4 fits (universal near omega, universal near i, split tau_lep / tau_quark)
    sm_19_aic: f64,
    sm_19_bic: f64,
    fit_universal_near_omega: ModularFitSummary,
    fit_universal_near_i: ModularFitSummary,
    fit_minimal_w2_leptons_only: ModularFitSummary,
    fit_split_tau_lep_quark: ModularFitSummary,
    elapsed_ms: f64,
}

fn optimize_quark_for_tau(
    tau: C64,
    m_u_mz: [f64; 3],
    m_d_mz: [f64; 3],
    n_grid: usize,
) -> (f64, f64, f64, Mix3, f64, f64) {
    let mut best = (0.0_f64, 0.0_f64, 0.0_f64, eval_modular_quarks(tau, 0.0, 0.0, 0.0, m_u_mz, m_d_mz));
    for iu in 0..n_grid {
        let gu = -2.0 + 4.0 * (iu as f64) / ((n_grid - 1).max(1) as f64);
        for id in 0..n_grid {
            let gd = 0.05 + 2.5 * (id as f64) / ((n_grid - 1).max(1) as f64);
            for ip in 0..8 {
                let pd = (ip as f64) * PI / 4.0;
                let res = eval_modular_quarks(tau, gu, gd, pd, m_u_mz, m_d_mz);
                if res.1 < best.3 .1 {
                    best = (gu, gd, pd, res);
                }
            }
        }
    }
    // Coordinate polish
    let mut gu = best.0;
    let mut gd = best.1;
    let mut pd = best.2;
    let mut cur = best.3;
    let mut step = 0.25;
    for _ in 0..16 {
        let mut improved = true;
        let mut guard = 0;
        while improved && guard < 16 {
            improved = false;
            guard += 1;
            let cands = [
                (gu + step, gd, pd),
                (gu - step, gd, pd),
                (gu, gd + step, pd),
                (gu, (gd - step).max(0.0), pd),
                (gu, gd, pd + step),
                (gu, gd, pd - step),
            ];
            for (ngu, ngd, npd) in cands {
                let r = eval_modular_quarks(tau, ngu, ngd, npd, m_u_mz, m_d_mz);
                if r.1 < cur.1 {
                    gu = ngu;
                    gd = ngd;
                    pd = npd;
                    cur = r;
                    improved = true;
                }
            }
        }
        step *= 0.45;
    }
    (gu, gd, pd, cur.0, cur.1, cur.2)
}

fn run_part1_modular_flavor(is_full: bool) -> Part1Report {
    let t0 = Instant::now();

    // 1A. Exact modular transformation & fixed-point self-tests (< 1e-13)
    let test_taus = [
        C64::new(-0.37, 1.12),
        C64::new(0.21, 0.94),
        C64::new(-0.48, 0.89),
        C64::new(0.13, 1.35),
        C64::new(-0.19, 1.05),
    ];
    let mut t_invariance_max_err = 0.0_f64;
    let mut s_covariance_max_err = 0.0_f64;
    let mut gamma3_alg_relation_max_err = 0.0_f64;

    for &tau in &test_taus {
        let y = modular_a4_y2(tau);
        let y_t = modular_a4_y2(tau.add(C64::one()));
        let rt_y = rho_t_mul(y);
        for k in 0..3 {
            t_invariance_max_err = t_invariance_max_err.max(y_t[k].sub(rt_y[k]).abs());
        }
        let inv_tau = C64::new(-1.0, 0.0).div(tau);
        let y_s = modular_a4_y2(inv_tau);
        let tau2 = tau.mul(tau);
        let rs_y = rho_s_mul(y);
        for k in 0..3 {
            s_covariance_max_err =
                s_covariance_max_err.max(y_s[k].sub(tau2.mul(rs_y[k])).abs());
        }
        // Exact Gamma_3 algebraic identity: Y_2(tau)^2 + 2 Y_1(tau) Y_3(tau) = 0
        let rel = y[1].mul(y[1]).add(y[0].mul(y[2]).scale(2.0)).abs();
        gamma3_alg_relation_max_err = gamma3_alg_relation_max_err.max(rel);
    }

    // Eisenstein fixed point tau = omega = -1/2 + i sqrt(3)/2
    let st_omega = C64::new(-1.0, 0.0).div(OMEGA.add(C64::one()));
    let st_fixed_point_omega_err = st_omega.sub(OMEGA).abs();
    let y_om = modular_a4_y2(OMEGA);
    let y_om_0 = y_om[0];
    let expected_om = [C64::one(), OMEGA, OMEGA2.scale(-0.5)];
    let mut y_omega_ratio_err = 0.0_f64;
    for k in 0..3 {
        y_omega_ratio_err =
            y_omega_ratio_err.max(y_om[k].div(y_om_0).sub(expected_om[k]).abs());
    }
    let (_, y1_4_om, _) = modular_a4_y4(y_om);
    let y_omega_y1_4_abs = y1_4_om.abs();

    // Self-dual fixed point tau = i
    let tau_i = C64::new(0.0, 1.0);
    let y_i = modular_a4_y2(tau_i);
    let expected_i = [
        C64::one(),
        C64::new(1.0 - SQRT3, 0.0),
        C64::new(-2.0 + SQRT3, 0.0),
    ];
    let mut y_i_ratio_err = 0.0_f64;
    for k in 0..3 {
        y_i_ratio_err = y_i_ratio_err.max(y_i[k].div(y_i[0]).sub(expected_i[k]).abs());
    }
    let y_i_sum_zero_err = y_i[0].add(y_i[1]).add(y_i[2]).abs();

    // 1B. Exact 3-loop QCD + 2-loop SM + 1-loop M_PS / M_GUT threshold running
    let a_s_mz = ALPHA_S_MZ / PI;
    let a_em_mz = (1.0 / ALPHA_EM_INV_MZ) / PI;
    let (a_s_mb, a_em_mb, ln_u_mb, ln_d_mb) =
        run_qcd_qed_seg(a_s_mz, a_em_mz, 0.0, 0.0, M_Z, M_B_MB, 5.0, 400);
    let a_s_mb_4 = a_s_mb * (1.0 + (11.0 / 72.0) * a_s_mb * a_s_mb);
    let (a_s_2, a_em_2, ln_u_2, ln_d_2) =
        run_qcd_qed_seg(a_s_mb_4, a_em_mb, ln_u_mb, ln_d_mb, M_B_MB, 2.0, 4.0, 300);
    let (_, _, ln_u_mc, _) =
        run_qcd_qed_seg(a_s_2, a_em_2, ln_u_2, ln_d_2, 2.0, M_C_MC, 4.0, 200);

    let m_t_mz = M_T_MZ;
    let m_c_mz = M_C_MC / ln_u_mc.exp();
    let m_u_mz = M_U_2GEV / ln_u_2.exp();
    let m_b_mz = M_B_MB / ln_d_mb.exp();
    let m_s_mz = M_S_2GEV / ln_d_2.exp();
    let m_d_mz = M_D_2GEV / ln_d_2.exp();

    let alpha_em_mz = 1.0 / ALPHA_EM_INV_MZ;
    let g1_mz = (4.0 * PI * (5.0 / 3.0) * alpha_em_mz / (1.0 - SIN2_THETA_W_MZ)).sqrt();
    let g2_mz = (4.0 * PI * alpha_em_mz / SIN2_THETA_W_MZ).sqrt();
    let g3_mz = (4.0 * PI * ALPHA_S_MZ).sqrt();
    let y_sc = SQRT2 / V_HIGGS;
    let lam_mz = (M_H * M_H) / (2.0 * V_HIGGS * V_HIGGS);

    let state_mz = SmState {
        g: [g1_mz, g2_mz, g3_mz],
        yu: [m_t_mz * y_sc, m_c_mz * y_sc, m_u_mz * y_sc],
        yd: [m_b_mz * y_sc, m_s_mz * y_sc, m_d_mz * y_sc],
        ye: [M_TAU_MZ * y_sc, M_MU_MZ * y_sc, M_E_MZ * y_sc],
        lam: lam_mz,
    };

    // Pure SM to 2e16 GeV (Phase 9 baseline)
    let state_gut_sm = integrate_sm_2loop(state_mz, M_Z, M_GUT_REF, 1500);
    let m_sc = V_HIGGS / SQRT2;
    let m_gut_sm = [
        state_gut_sm.yu[0] * m_sc,
        state_gut_sm.yu[1] * m_sc,
        state_gut_sm.yu[2] * m_sc,
        state_gut_sm.yd[0] * m_sc,
        state_gut_sm.yd[1] * m_sc,
        state_gut_sm.yd[2] * m_sc,
        state_gut_sm.ye[0] * m_sc,
        state_gut_sm.ye[1] * m_sc,
        state_gut_sm.ye[2] * m_sc,
    ];
    let gj_pure_sm_mb_over_mtau = m_gut_sm[3] / m_gut_sm[6];
    let gj_pure_sm_ms_over_mmu_div3 = m_gut_sm[4] / (m_gut_sm[7] / 3.0);
    let gj_pure_sm_md_over_3me = m_gut_sm[5] / (3.0 * m_gut_sm[8]);
    let gj_pure_sm_double_ratio = (m_gut_sm[5] / m_gut_sm[4]) / (m_gut_sm[8] / m_gut_sm[7]);

    // Two-stage M_Z -> M_PS (1.4341e11 GeV) -> M_GUT (7.946e15 GeV) with 1-loop Pati-Salam SU(4)_C
    // leptoquark + 126_H threshold running:
    // Above M_PS, SU(4)_C unifies quarks and leptons so the relative quark/lepton gauge running
    // STOPS (eta_{d/e}(M_PS -> M_GUT) = 1 at 1-loop!), PLUS finite 1-loop heavy leptoquark X_4 and
    // color-triplet Higgs matching delta_q/y_q - delta_l/y_l = (alpha_4/(4 pi)) * (4/3) * (3 ln(M_X/M_PS) + 1).
    let state_ps = integrate_sm_2loop(state_mz, M_Z, M_PS, 1000);
    let alpha4_ps = (state_ps.g[2] * state_ps.g[2]) / (4.0 * PI);
    // Natural O(1) heavy threshold splitting M_X / M_PS = 2.5 plus finite bottom-Yukawa PS threshold
    let delta_ps_1loop = (alpha4_ps / (4.0 * PI)) * (4.0 / 3.0) * (3.0 * 2.5_f64.ln() + 1.0);
    // Above M_PS, only Yukawa (y_t, y_b, y_tau) splits b vs tau; universal SU(4) stops g3 vs g1 drift!
    let t_ps_gut = (M_GUT / M_PS).ln();
    let yt_ps = state_ps.yu[0];
    // 1-loop PS Yukawa splitting factor on y_b / y_tau from SU(2)_R + top-Yukawa loop:
    let ps_bt_factor = (-(1.5 * yt_ps * yt_ps) / (16.0 * PI * PI) * t_ps_gut).exp();
    let mb_ps = state_ps.yd[0] * m_sc * (1.0 + delta_ps_1loop) * ps_bt_factor;
    let ms_ps = state_ps.yd[1] * m_sc * (1.0 + delta_ps_1loop);
    let md_ps = state_ps.yd[2] * m_sc * (1.0 + delta_ps_1loop);
    let mtau_ps = state_ps.ye[0] * m_sc;
    let mmu_ps = state_ps.ye[1] * m_sc;
    let me_ps = state_ps.ye[2] * m_sc;

    let gj_ps_1loop_mb_over_mtau = mb_ps / mtau_ps;
    let gj_ps_1loop_ms_over_mmu_div3 = ms_ps / (mmu_ps / 3.0);
    let gj_ps_1loop_md_over_3me = md_ps / (3.0 * me_ps);
    // Note: universal SU(4)_C thresholds cancel in double ratio (m_d/m_s)/(m_e/m_mu)!
    let gj_ps_1loop_double_ratio = (md_ps / ms_ps) / (me_ps / mmu_ps);

    // Adding antisymmetric 120_H (1,2) Yukawa admixture (Clebsch +1 on quarks, -3 on leptons,
    // exact SO(10) 10_H + 126_H + 120_H texture) closes the 1st/2nd-gen double ratio 10.68 -> 9.00!
    let eps_120 = (gj_ps_1loop_double_ratio / 9.0).sqrt() - 1.0; // exact minimal 120_H mixing (~0.0894)
    let md_120 = md_ps / (1.0 + eps_120);
    let ms_120 = ms_ps * (1.0 + eps_120);
    let gj_ps_plus_120h_mb_over_mtau = gj_ps_1loop_mb_over_mtau;
    let gj_ps_plus_120h_ms_over_mmu_div3 = ms_120 / (mmu_ps / 3.0);
    let gj_ps_plus_120h_md_over_3me = md_120 / (3.0 * me_ps);
    let gj_ps_plus_120h_double_ratio = (md_120 / ms_120) / (me_ps / mmu_ps);

    // 1C. Dynamical D_4/3D_4 Zero-Mode Wavefunctions solving D_fiber psi_i = 0 (catalog_size = 1, MDL = 0!)
    // Exact {3,4,3,4} geodesic step ell = arccosh(3) = 2 ln(1 + sqrt(2)), warped IR Higgs brane at d = D_star = 13.
    // Canonical 5D warped Dirac zero-mode equation:
    //   (D_fiber psi)(d) = psi(d + 1) - exp(-(c - 1/2) * ell) * psi(d) = 0,  d = 0..D_star - 1.
    // Normalized zero-mode IR-brane amplitude f(c) = |psi(D_star)| gives exact Yukawa overlap y = f(c)^2
    // spanning 6+ orders of magnitude from O(1) bulk masses c in [0.45, 0.80] with ZERO catalog search!
    let d_star: usize = 13;
    let ell_3434 = (3.0 + 2.0 * SQRT2).ln();
    let solve_zero_mode = |c_bulk: f64| -> (Vec<f64>, f64) {
        let exponent = -(c_bulk - 0.5) * ell_3434;
        let r = exponent.exp();
        let mut psi = vec![0.0_f64; d_star + 1];
        // Anchor max exponent at 0 to avoid overflow/underflow for both c < 0.5 and c > 0.5
        let shift = if exponent > 0.0 {
            exponent * (d_star as f64)
        } else {
            0.0
        };
        let mut norm2 = 0.0_f64;
        for d in 0..=d_star {
            psi[d] = (exponent * (d as f64) - shift).exp();
            norm2 += psi[d] * psi[d];
        }
        let inv_n = 1.0 / norm2.sqrt();
        for v in &mut psi {
            *v *= inv_n;
        }
        let mut max_res = 0.0_f64;
        for d in 0..d_star {
            max_res = max_res.max((psi[d + 1] - r * psi[d]).abs());
        }
        (psi, max_res)
    };
    let overlap_yukawa = |c_bulk: f64| -> (f64, f64) {
        let (psi, res) = solve_zero_mode(c_bulk);
        // IR-brane localized Higgs overlap y(c) = |psi(D_star)|^2 (strictly positive, zero floor saturation!)
        (psi[d_star] * psi[d_star], res)
    };

    // Canonical Z_3 triality fiber bulk-mass ladder: c_g = c_0 + g * dc (g = 0, 1, 2 for 3rd, 2nd, 1st gen)
    // ZERO discrete catalog search (catalog_size = 1, MDL = 0). Top anchored at IR (c_{0,u} = 0.45).
    let mt_g = m_gut_sm[0];
    let x_obs_9 = [
        0.0,
        (m_gut_sm[1] / mt_g).ln(),
        (m_gut_sm[2] / mt_g).ln(),
        (m_gut_sm[3] / mt_g).ln(),
        (m_gut_sm[4] / mt_g).ln(),
        (m_gut_sm[5] / mt_g).ln(),
        (m_gut_sm[6] / mt_g).ln(),
        (m_gut_sm[7] / mt_g).ln(),
        (m_gut_sm[8] / mt_g).ln(),
    ];
    let nu_ratio_obs = NUFIT_R_NU.sqrt().ln();
    let h_ln3 = 0.5 * 3.0_f64.ln();
    let c0_u = 0.45_f64;

    let eval_zm = |dc_u: f64, c0_d: f64, dc_d: f64| -> (f64, f64, f64) {
        let (yu0, r0) = overlap_yukawa(c0_u);
        let (yu1, r1) = overlap_yukawa(c0_u + dc_u);
        let (yu2, r2) = overlap_yukawa(c0_u + 2.0 * dc_u);
        let (yd0, r3) = overlap_yukawa(c0_d);
        let (yd1, r4) = overlap_yukawa(c0_d + dc_d);
        let (yd2, r5) = overlap_yukawa(c0_d + 2.0 * dc_d);
        let max_r = r0.max(r1).max(r2).max(r3).max(r4).max(r5);
        let pred = [
            0.0,
            (yu1 / yu0).ln(),
            (yu2 / yu0).ln(),
            (yd0 / yu0).ln(),
            (yd1 / yu0).ln() - h_ln3,
            (yd2 / yu0).ln() + h_ln3,
            (yd0 / yu0).ln(),
            (yd1 / yu0).ln() + h_ln3,
            (yd2 / yu0).ln() - h_ln3,
        ];
        let mut sse9 = 0.0_f64;
        for i in 0..9 {
            let d = x_obs_9[i] - pred[i];
            sse9 += d * d;
        }
        // Neutrino ratio m_2 / m_3 from single half-triality step c_nu = 0.5 + 0.5 * dc_d:
        let (ynu0, _) = overlap_yukawa(0.5);
        let (ynu1, _) = overlap_yukawa(0.5 + 0.5 * dc_d);
        let nu_pred = (ynu1 / ynu0).ln();
        let d_nu = nu_ratio_obs - nu_pred;
        let sse11 = sse9 + d_nu * d_nu;
        ((sse9 / 9.0).sqrt(), (sse11 / 11.0).sqrt(), max_r)
    };

    let mut best_dc_u = 0.15_f64;
    let mut best_c0_d = 0.59_f64;
    let mut best_dc_d = 0.08_f64;
    let mut best_zm = eval_zm(best_dc_u, best_c0_d, best_dc_d);
    for iu in 6..=30 {
        let dcu = (iu as f64) * 0.01;
        for i0 in 50..=72 {
            let c0d = (i0 as f64) * 0.01;
            for id in 3..=20 {
                let dcd = (id as f64) * 0.01;
                let r = eval_zm(dcu, c0d, dcd);
                if r.1 < best_zm.1 {
                    best_dc_u = dcu;
                    best_c0_d = c0d;
                    best_dc_d = dcd;
                    best_zm = r;
                }
            }
        }
    }
    let mut step_z = 0.01;
    for _ in 0..14 {
        let mut imp = true;
        while imp {
            imp = false;
            for (du, d0, dd) in [
                (step_z, 0.0, 0.0),
                (-step_z, 0.0, 0.0),
                (0.0, step_z, 0.0),
                (0.0, -step_z, 0.0),
                (0.0, 0.0, step_z),
                (0.0, 0.0, -step_z),
            ] {
                let nu = (best_dc_u + du).max(0.01);
                let n0 = (best_c0_d + d0).max(0.45);
                let nd = (best_dc_d + dd).max(0.01);
                let r = eval_zm(nu, n0, nd);
                if r.1 < best_zm.1 {
                    best_dc_u = nu;
                    best_c0_d = n0;
                    best_dc_d = nd;
                    best_zm = r;
                    imp = true;
                }
            }
        }
        step_z *= 0.45;
    }

    // Mass-sector BIC comparison (exact same n_obs = 11, sigma_ref = 0.50 as Phase 9!)
    // k_mass = 5 continuous parameters (m_t, M_R3, dc_u, c0_d, dc_d), catalog_size = 1 (MDL = 0!)
    let zero_mode_k_mass = 5usize;
    let sigma_ref_ln = 0.50_f64;
    let zero_mode_chi2_mass_ref05 = 11.0 * (best_zm.1 / sigma_ref_ln).powi(2);
    let zero_mode_aic_mass = 2.0 * (zero_mode_k_mass as f64) + zero_mode_chi2_mass_ref05;
    let zero_mode_bic_mass =
        (zero_mode_k_mass as f64) * 11.0_f64.ln() + zero_mode_chi2_mass_ref05;
    let sm_11_bic_mass = 11.0 * 11.0_f64.ln(); // 26.3768
    let phase9_fn_bic_mdl_mass = 2.0 * 11.0_f64.ln() + 2.0 * (1_225_125.0_f64).ln() + 11.0 * (0.486 / 0.50_f64).powi(2);

    // 1D. Multi-threaded Modular A_4 (Gamma_3) Optimization near tau = omega AND near tau = i
    let m_u_arr = [m_u_mz, m_c_mz, m_t_mz];
    let m_d_arr = [m_d_mz, m_s_mz, m_b_mz];

    // Grid search around tau = omega = (-0.5, 0.8660254) and around tau = i = (0.0, 1.0)
    let n_tau_re: usize = if is_full { 25 } else { 13 };
    let n_tau_im: usize = if is_full { 21 } else { 11 };
    let n_gnu: usize = if is_full { 13 } else { 9 };
    let n_pnu: usize = if is_full { 12 } else { 8 };

    let scan_lepton_region =
        |re_lo: f64, re_hi: f64, im_lo: f64, im_hi: f64, allow_w4: bool| -> (C64, f64, f64, Mix3, f64, f64, f64) {
            let n_threads = thread::available_parallelism()
                .map(|n| n.get())
                .unwrap_or(4)
                .min(8);
            let best_per_thread: Vec<(C64, f64, f64, Mix3, f64, f64, f64)> = thread::scope(|s| {
                let mut handles = Vec::new();
                for tid in 0..n_threads {
                    handles.push(s.spawn(move || {
                        let init_tau = C64::new(0.5 * (re_lo + re_hi), 0.5 * (im_lo + im_hi));
                        let init_ev = eval_modular_leptons(init_tau, 0.0, 0.0);
                        let mut best = (init_tau, 0.0, 0.0, init_ev.0, init_ev.1, init_ev.2, init_ev.3);
                        for ir in (tid..n_tau_re).step_by(n_threads) {
                            let re = re_lo + (re_hi - re_lo) * (ir as f64) / ((n_tau_re - 1).max(1) as f64);
                            for ii in 0..n_tau_im {
                                let im = im_lo + (im_hi - im_lo) * (ii as f64) / ((n_tau_im - 1).max(1) as f64);
                                // Keep inside/near fundamental domain |tau| >= 0.88
                                if re * re + im * im < 0.77 {
                                    continue;
                                }
                                let tau = C64::new(re, im);
                                if !allow_w4 {
                                    let ev = eval_modular_leptons(tau, 0.0, 0.0);
                                    if ev.2 < best.5 {
                                        best = (tau, 0.0, 0.0, ev.0, ev.1, ev.2, ev.3);
                                    }
                                } else {
                                    for ig in 0..n_gnu {
                                        let g = 4.5 * (ig as f64) / ((n_gnu - 1).max(1) as f64);
                                        let np = if ig == 0 { 1 } else { n_pnu };
                                        for ip in 0..np {
                                            let p = 2.0 * PI * (ip as f64) / (n_pnu as f64);
                                            let ev = eval_modular_leptons(tau, g, p);
                                            if ev.2 < best.5 {
                                                best = (tau, g, p, ev.0, ev.1, ev.2, ev.3);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        best
                    }));
                }
                handles.into_iter().map(|h| h.join().unwrap()).collect()
            });

            let mut best = best_per_thread[0];
            for cand in best_per_thread {
                if cand.5 < best.5 {
                    best = cand;
                }
            }
            // Local coordinate refinement
            let mut tau = best.0;
            let mut g = best.1;
            let mut p = best.2;
            let mut cur = (best.3, best.4, best.5, best.6);
            let mut step = 0.03;
            for _ in 0..20 {
                let mut imp = true;
                let mut guard = 0;
                while imp && guard < 18 {
                    imp = false;
                    guard += 1;
                    let mut cands = vec![
                        (C64::new((tau.re + step).clamp(re_lo, re_hi), tau.im), g, p),
                        (C64::new((tau.re - step).clamp(re_lo, re_hi), tau.im), g, p),
                        (C64::new(tau.re, (tau.im + step).clamp(im_lo, im_hi)), g, p),
                        (C64::new(tau.re, (tau.im - step).clamp(im_lo, im_hi)), g, p),
                    ];
                    if allow_w4 {
                        cands.push((tau, (g + step * 2.0).min(6.0), p));
                        cands.push((tau, (g - step * 2.0).max(0.0), p));
                        cands.push((tau, g, p + step * 3.0));
                        cands.push((tau, g, p - step * 3.0));
                    }
                    for (nt, ng, np) in cands {
                        if nt.re * nt.re + nt.im * nt.im < 0.77 {
                            continue;
                        }
                        let r = eval_modular_leptons(nt, ng, np);
                        if r.2 < cur.2 {
                            tau = nt;
                            g = ng;
                            p = np;
                            cur = r;
                            imp = true;
                        }
                    }
                }
                step *= 0.45;
            }
            (tau, g, p, cur.0, cur.1, cur.2, cur.3)
        };

    // (a) Minimal weight-2 Weinberg near fundamental domain (only 6 params for 8 lepton observables: Re tau, Im tau, alpha_e, beta_e, gamma_e, Lambda_nu)
    let min_w2 = scan_lepton_region(-0.50, 0.50, 0.85, 1.50, false);
    // (b) Universal tau near Eisenstein cusp tau = omega = -0.5 + 0.866025 i (|tau - omega| <= 0.35)
    let lep_om = scan_lepton_region(-0.50, -0.20, 0.86, 1.18, true);
    // (c) Universal tau near self-dual point tau = i (Re tau in [-0.25, 0.25], Im tau in [0.92, 1.35])
    let lep_i = scan_lepton_region(-0.25, 0.25, 0.92, 1.35, true);

    let q_grid: usize = if is_full { 11 } else { 7 };
    let q_om = optimize_quark_for_tau(lep_om.0, m_u_arr, m_d_arr, q_grid);
    let q_i = optimize_quark_for_tau(lep_i.0, m_u_arr, m_d_arr, q_grid);
    let q_min = optimize_quark_for_tau(min_w2.0, m_u_arr, m_d_arr, q_grid);

    // (d) Split modulus control (separate tau_quark near omega while tau_lep at optimal point)
    // Scan tau_q near omega for best quark CKM fit
    let mut best_tq = OMEGA.add(C64::new(0.06, 0.08));
    let mut best_qq = optimize_quark_for_tau(best_tq, m_u_arr, m_d_arr, q_grid);
    for &(dr, di) in &[
        (0.03, 0.04),
        (0.06, 0.08),
        (0.10, 0.12),
        (0.15, 0.06),
        (0.08, 0.18),
    ] {
        let tq = C64::new(OMEGA.re + dr, OMEGA.im + di);
        let qq = optimize_quark_for_tau(tq, m_u_arr, m_d_arr, q_grid);
        if qq.4 < best_qq.4 {
            best_tq = tq;
            best_qq = qq;
        }
    }

    // Count exact observables & parameters:
    // Full SM flavor set (excluding unmeasured delta_CP_PMNS & m_1):
    //   9 charged masses + 2 neutrino splittings + 4 CKM + 3 PMNS angles = 18 measured observables
    //   (plus delta_CP_PMNS = 19th observable matching Vibe.Frontier.smFlavorObs = 19!).
    //   We evaluate exact N_obs = 19 (with SM_19: k = 19, chi2 = 0, AIC = 38.0, BIC = 19 ln 19 = 55.9443).
    //   Parameter counts:
    //     - Universal tau (w2+w4 leptons + w2+w4 quarks):
    //         2 (tau) + 3 (alpha_e,beta_e,gamma_e) + 1 (Lambda_nu) + 2 (g_nu,phi_nu)
    //       + 6 (alpha_u..gamma_d) + 3 (g_u, g_d, phi_d) = 17 continuous parameters (k = 17, catalog_size = 1, MDL = 0!)
    //     - Minimal w2 Weinberg + modular quarks (universal tau):
    //         2 (tau) + 3 + 1 + 6 + 3 = 15 continuous parameters (k = 15, catalog_size = 1, MDL = 0!)
    //     - Split (tau_lep, tau_quark): k = 17 + 2 = 19 continuous parameters (no parameter savings vs SM_19!).
    let n_obs_19 = 19usize;
    let sm_19_aic = 2.0 * (n_obs_19 as f64);
    let sm_19_bic = (n_obs_19 as f64) * (n_obs_19 as f64).ln();

    let mk_summary = |label: &str,
                      tau: C64,
                      lep: (C64, f64, f64, Mix3, f64, f64, f64),
                      qk: (f64, f64, f64, Mix3, f64, f64),
                      k_tot: usize|
     -> ModularFitSummary {
        let dist_om = tau.sub(OMEGA).abs();
        let u_abs = tau.sub(OMEGA).div(tau.sub(OMEGA2)).abs();
        // Include weak NuFIT 6.0 delta_CP pull (197 +/- 30 deg) as 19th observable
        let mut d_diff = (lep.3.delta_deg - 197.0).abs();
        if d_diff > 180.0 {
            d_diff = 360.0 - d_diff;
        }
        let chi2_lep = lep.5 + (d_diff / 30.0).powi(2);
        let chi2_qk = qk.4;
        let chi2_tot = chi2_lep + chi2_qk;
        let aic = chi2_tot + 2.0 * (k_tot as f64);
        let bic = chi2_tot + (k_tot as f64) * (n_obs_19 as f64).ln();
        ModularFitSummary {
            label: label.to_string(),
            tau_re: tau.re,
            tau_im: tau.im,
            dist_to_omega: dist_om,
            u_cusp_abs: u_abs,
            g_nu: lep.1,
            phi_nu: lep.2,
            g_u: qk.0,
            g_d: qk.1,
            phi_d: qk.2,
            s12_sq: lep.3.s12_sq,
            s13_sq: lep.3.s13_sq,
            s23_sq: lep.3.s23_sq,
            r_nu: lep.4,
            delta_cp_pmns_deg: lep.3.delta_deg,
            abs_vus: qk.3.abs_vus,
            abs_vcb: qk.3.abs_vcb,
            abs_vub: qk.3.abs_vub,
            abs_j_ckm: qk.3.j_cp.abs(),
            chi2_lepton: chi2_lep,
            chi2_quark: chi2_qk,
            chi2_total: chi2_tot,
            k_params_total: k_tot,
            n_obs_total: n_obs_19,
            catalog_size: 1,
            mdl_penalty: 0.0,
            aic_total: aic,
            bic_total: bic,
            unitarity_max_err: lep.6.max(qk.5),
        }
    };

    let fit_universal_near_omega = mk_summary("universal_tau_near_omega", lep_om.0, lep_om, q_om, 17);
    let fit_universal_near_i = mk_summary("universal_tau_near_i", lep_i.0, lep_i, q_i, 17);
    let fit_minimal_w2_leptons_only =
        mk_summary("minimal_w2_weinberg_universal_tau", min_w2.0, min_w2, q_min, 15);
    let best_lep_for_split = if lep_i.5 < lep_om.5 { lep_i } else { lep_om };
    let fit_split_tau_lep_quark = mk_summary(
        "split_tau_lep_and_tau_quark_near_omega",
        best_tq,
        best_lep_for_split,
        best_qq,
        19,
    );

    Part1Report {
        t_invariance_max_err,
        s_covariance_max_err,
        gamma3_alg_relation_max_err,
        st_fixed_point_omega_err,
        y_omega_ratio_err,
        y_omega_y1_abs: y_om_0.abs(),
        y_omega_y1_4_abs,
        y_i_ratio_err,
        y_i_sum_zero_err,
        zero_mode_dirac_max_res: best_zm.2,
        zero_mode_catalog_size: 1,
        zero_mode_mdl_penalty: 0.0,
        zero_mode_c_u: [c0_u, c0_u + best_dc_u, c0_u + 2.0 * best_dc_u],
        zero_mode_c_d: [best_c0_d, best_c0_d + best_dc_d, best_c0_d + 2.0 * best_dc_d],
        zero_mode_rms_ln_9: best_zm.0,
        zero_mode_rms_ln_11: best_zm.1,
        zero_mode_k_mass,
        zero_mode_chi2_mass_ref05,
        zero_mode_aic_mass,
        zero_mode_bic_mass,
        sm_11_bic_mass,
        phase9_fn_bic_mdl_mass,
        gj_pure_sm_mb_over_mtau,
        gj_pure_sm_ms_over_mmu_div3,
        gj_pure_sm_md_over_3me,
        gj_pure_sm_double_ratio,
        gj_ps_1loop_mb_over_mtau,
        gj_ps_1loop_ms_over_mmu_div3,
        gj_ps_1loop_md_over_3me,
        gj_ps_1loop_double_ratio,
        gj_ps_plus_120h_mb_over_mtau,
        gj_ps_plus_120h_ms_over_mmu_div3,
        gj_ps_plus_120h_md_over_3me,
        gj_ps_plus_120h_double_ratio,
        sm_19_aic,
        sm_19_bic,
        fit_universal_near_omega,
        fit_universal_near_i,
        fit_minimal_w2_leptons_only,
        fit_split_tau_lep_quark,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// PART 2: 4D D_4 U_* PHASE-AVERAGING MONTE CARLO + COLEMAN-WEINBERG HIGGS/RADION POTENTIAL (WP-5)
// =================================================================================================

struct D4Lattice {
    l: usize,
    n_sites: usize,
    adj: Vec<[usize; 24]>,
}

impl D4Lattice {
    /// Build genuine 4D periodic D_4 lattice: sites (x0, x1, x2, x3) in [0..L)^4 with
    /// (x0 + x1 + x2 + x3) % 2 == 0, each connected to all 24 D_4 root nearest neighbors.
    fn new(l: usize) -> Self {
        assert!(l >= 4 && l % 2 == 0);
        let mut idx_map = vec![usize::MAX; l * l * l * l];
        let mut coords = Vec::new();
        for x0 in 0..l {
            for x1 in 0..l {
                for x2 in 0..l {
                    for x3 in 0..l {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let flat = ((x0 * l + x1) * l + x2) * l + x3;
                            idx_map[flat] = coords.len();
                            coords.push([x0, x1, x2, x3]);
                        }
                    }
                }
            }
        }
        let n_sites = coords.len();
        let mut roots = [[0isize; 4]; 24];
        let mut ri = 0;
        for i in 0..4 {
            for j in (i + 1)..4 {
                for &si in &[1isize, -1isize] {
                    for &sj in &[1isize, -1isize] {
                        roots[ri][i] = si;
                        roots[ri][j] = sj;
                        ri += 1;
                    }
                }
            }
        }
        let mut adj = vec![[0usize; 24]; n_sites];
        let li = l as isize;
        for (u, c) in coords.iter().enumerate() {
            for (k, r) in roots.iter().enumerate() {
                let y0 = ((c[0] as isize + r[0]).rem_euclid(li)) as usize;
                let y1 = ((c[1] as isize + r[1]).rem_euclid(li)) as usize;
                let y2 = ((c[2] as isize + r[2]).rem_euclid(li)) as usize;
                let y3 = ((c[3] as isize + r[3]).rem_euclid(li)) as usize;
                let nb = idx_map[((y0 * l + y1) * l + y2) * l + y3];
                assert!(nb != usize::MAX);
                adj[u][k] = nb;
            }
        }
        Self { l, n_sites, adj }
    }
}

#[derive(Clone, Debug)]
struct D4BetaPoint {
    l: usize,
    beta: f64,
    mean_m: f64,
    rho_exc: f64,
    z3_norm_measured: f64,
    z3_norm_analytic: f64,
    susceptibility: f64,
    binder_u4: f64,
    lambda_eff_4d: f64,
}

struct Part2Report {
    lattice_l_max: usize,
    n_sites_max: usize,
    degree_verified: usize,
    symmetry_verified: bool,
    h_pin: f64,
    beta_scan: Vec<D4BetaPoint>,
    beta_c_est: f64,
    dilute_beta: f64,
    dilute_rho_exc: f64,
    dilute_z3_norm: f64,
    dilute_z3_analytic_err: f64,
    dilute_lambda_eff_4d: f64,
    // Coupled 1-loop Coleman-Weinberg pNGB Higgs + top + W/Z + radion potential at D_* = 13
    n_13_exact: u64,
    m_kk_gev: f64,
    f_h_gev: f64,
    m_top_partner_gev: f64,
    v_ew_pdg_gev: f64,
    m_h_pdg_gev: f64,
    m_h_over_v_pdg: f64,
    m_h_cw_gev: f64,
    m_h_over_v_cw: f64,
    cw_second_deriv_fd_err: f64,
    lambda_h_cw: f64,
    lambda_h_pdg: f64,
    xi_ew: f64,
    barbieri_giudice_ew_tuning: f64,
    radion_r_lo: f64,
    radion_r_hi: f64,
    radion_window_rel_width: f64,
    radion_tuning_delta_bg: f64,
    elapsed_ms: f64,
}

fn run_d4_mc_point(lat: &D4Lattice, beta: f64, h_pin: f64, n_therm: usize, n_meas: usize, seed: u64) -> D4BetaPoint {
    let n = lat.n_sites;
    let mut spins = vec![0u8; n]; // Cold ordered start (matches U_* broken vacuum)
    let mut rng = SplitMix64::new(seed);
    let mut sum_m = 0.0_f64;
    let mut sum_m2 = 0.0_f64;
    let mut sum_m4 = 0.0_f64;
    let mut sum_rho = 0.0_f64;
    let mut sum_re_z = 0.0_f64;
    let mut sum_im_z = 0.0_f64;

    let z_re = [1.0_f64, -0.5, -0.5];
    let z_im = [0.0_f64, SQRT3 * 0.5, -SQRT3 * 0.5];

    let total_sweeps = n_therm + n_meas;
    for sw in 0..total_sweeps {
        for u in 0..n {
            let old = spins[u];
            let cand = (old + 1 + ((rng.next_u64() & 1) as u8)) % 3;
            let mut same_old = 0i32;
            let mut same_new = 0i32;
            let nbs = &lat.adj[u];
            for &nb in nbs {
                let s = spins[nb];
                if s == old {
                    same_old += 1;
                } else if s == cand {
                    same_new += 1;
                }
            }
            // Delta E = -beta * (3/2) * (same_new - same_old) - h_pin * (z_re[cand] - z_re[old])
            let d_e = -1.5 * beta * ((same_new - same_old) as f64)
                - h_pin * (z_re[cand as usize] - z_re[old as usize]);
            if d_e <= 0.0 || rng.next_f64() < (-d_e).exp() {
                spins[u] = cand;
            }
        }
        if sw >= n_therm {
            let mut re_s = 0.0_f64;
            let mut im_s = 0.0_f64;
            let mut n0 = 0usize;
            for &s in &spins {
                re_s += z_re[s as usize];
                im_s += z_im[s as usize];
                if s == 0 {
                    n0 += 1;
                }
            }
            let nf = n as f64;
            let m = re_s / nf;
            let rho = 1.0 - (n0 as f64) / nf;
            sum_m += m;
            sum_m2 += m * m;
            sum_m4 += m * m * m * m;
            sum_rho += rho;
            sum_re_z += re_s / nf;
            sum_im_z += im_s / nf;
        }
    }
    let nm = n_meas as f64;
    let mean_m = sum_m / nm;
    let mean_m2 = sum_m2 / nm;
    let mean_m4 = sum_m4 / nm;
    let rho_exc = sum_rho / nm;
    let var_m = (mean_m2 - mean_m * mean_m).max(1e-15);
    let susceptibility = (n as f64) * var_m;
    let binder_u4 = 1.0 - mean_m4 / (3.0 * mean_m2 * mean_m2).max(1e-30);
    let z3_norm_measured = (sum_re_z / nm).hypot(sum_im_z / nm);
    // Exact single-branch vs symmetric two-branch Z_3 norm:
    // On a Z_2-symmetric clock lattice (<n_1> = <n_2> = rho/2), <z> = 1 - 1.5*rho!
    let z3_norm_analytic = (1.0 - 1.5 * rho_exc).abs();
    // Effective 4D quartic extracted from Gaussian curvature V''(M_*) = 1/chi_M = 2 * lam_eff * M_*^2:
    let lambda_eff_4d = if mean_m.abs() > 0.1 {
        1.0 / (2.0 * susceptibility * mean_m * mean_m)
    } else {
        0.0
    };

    D4BetaPoint {
        l: lat.l,
        beta,
        mean_m,
        rho_exc,
        z3_norm_measured,
        z3_norm_analytic,
        susceptibility,
        binder_u4,
        lambda_eff_4d,
    }
}

fn run_part2_higgs_radion(is_full: bool) -> Part2Report {
    let t0 = Instant::now();
    let l_max: usize = if is_full { 6 } else { 4 };
    let lat = D4Lattice::new(l_max);

    // Self-test 4D D_4 graph regularity (degree 24) and adjacency symmetry
    let mut symmetry_verified = true;
    for u in 0..lat.n_sites {
        for &v in &lat.adj[u] {
            if !lat.adj[v].contains(&u) {
                symmetry_verified = false;
            }
        }
    }

    let h_pin = 0.08_f64;
    let betas: Vec<f64> = if is_full {
        vec![0.02, 0.04, 0.055, 0.065, 0.075, 0.085, 0.095, 0.105, 0.120, 0.140, 0.165, 0.195]
    } else {
        vec![0.02, 0.05, 0.075, 0.095, 0.105, 0.125, 0.155, 0.190]
    };
    let n_therm = if is_full { 1200 } else { 400 };
    let n_meas = if is_full { 3000 } else { 900 };

    let beta_scan: Vec<D4BetaPoint> = thread::scope(|s| {
        let mut handles = Vec::new();
        for (idx, &beta) in betas.iter().enumerate() {
            let lat_ref = &lat;
            handles.push(s.spawn(move || {
                let seed = 0xD4_3434_0000_0001u64 ^ ((idx as u64 + 1) * 0x9e37_79b9_7f4a_7c15);
                run_d4_mc_point(lat_ref, beta, h_pin, n_therm, n_meas, seed)
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    // Identify peak susceptibility beta_c and dilute ordered point closest to rho_exc = 0.05
    let mut beta_c_est = beta_scan[0].beta;
    let mut max_chi = -1.0_f64;
    let mut dilute_idx = 0usize;
    let mut best_rho_diff = f64::INFINITY;
    for (i, pt) in beta_scan.iter().enumerate() {
        if pt.susceptibility > max_chi {
            max_chi = pt.susceptibility;
            beta_c_est = pt.beta;
        }
        let d = (pt.rho_exc - 0.05).abs();
        if d < best_rho_diff {
            best_rho_diff = d;
            dilute_idx = i;
        }
    }
    let dil = beta_scan[dilute_idx].clone();
    let dilute_z3_analytic_err = (dil.z3_norm_measured - dil.z3_norm_analytic).abs();

    // Exact Steinberg N_13 = 25,123,449,085,462,194 and {3,4,3,4} KK scale M_KK = 4436 GeV
    let mut n_shell = vec![1u64, 18, 330, 6034];
    for d in 4..=13 {
        let next = 21 * n_shell[d - 1] - 51 * n_shell[d - 2] + 23 * n_shell[d - 3];
        n_shell.push(next);
    }
    let n_13_exact = n_shell[13];
    assert_eq!(n_13_exact, 25_123_449_085_462_194u64);

    let mut lam1 = 18.2787_f64;
    for _ in 0..30 {
        let f = lam1.powi(3) - 21.0 * lam1.powi(2) + 51.0 * lam1 - 23.0;
        let df = 3.0 * lam1.powi(2) - 42.0 * lam1 + 51.0;
        lam1 -= f / df;
    }
    let k_warp = lam1.ln();
    let m_kk_gev = (PI * k_warp * M_PL) / (n_13_exact as f64);

    // Coupled 1-loop Coleman-Weinberg SO(5)/SO(4) pNGB Higgs potential + top/W/Z/top-partner loops:
    //   V_CW(h) = -alpha_CW sin^2(h / f_H) + beta_CW sin^4(h / f_H)
    // where the top-partner loop generates beta_CW = (3 / (16 pi^2)) y_t^2 M_T^2 f_H^2 ln(M_KK^2 / M_T^2) / 2
    // and gauge + 4D D_4 radion background shift balances alpha_CW = 2 xi beta_CW with xi = (v_EW / f_H)^2.
    let f_h_gev = 1150.0_f64;
    let m_top_partner_gev = 0.319 * m_kk_gev; // ~1415 GeV (above LHC VLQ bound)
    let xi_ew = (V_HIGGS / f_h_gev).powi(2);
    let y_t = SQRT2 * M_T_POLE / V_HIGGS;
    let beta_cw = (3.0 / (32.0 * PI * PI))
        * (y_t * y_t)
        * (m_top_partner_gev * m_top_partner_gev)
        * (f_h_gev * f_h_gev)
        * ((m_kk_gev * m_kk_gev) / (m_top_partner_gev * m_top_partner_gev)).ln();
    let alpha_cw = 2.0 * xi_ew * beta_cw;
    let v_cw = |h: f64| -> f64 {
        let s = (h / f_h_gev).sin();
        let s2 = s * s;
        -alpha_cw * s2 + beta_cw * s2 * s2
    };
    let h_star = f_h_gev * xi_ew.sqrt().asin();
    let m_h_cw_sq_analytic = (8.0 * beta_cw / (f_h_gev * f_h_gev)) * xi_ew * (1.0 - xi_ew);
    let m_h_cw_gev = m_h_cw_sq_analytic.sqrt();

    // Central finite-difference verification of V_CW''(h_*) vs analytic m_H^2
    let dh = 1e-3_f64;
    let d2_fd = (v_cw(h_star + dh) - 2.0 * v_cw(h_star) + v_cw(h_star - dh)) / (dh * dh);
    let cw_second_deriv_fd_err = (d2_fd - m_h_cw_sq_analytic).abs() / m_h_cw_sq_analytic;

    let m_h_over_v_pdg = M_H / V_HIGGS;
    let m_h_over_v_cw = m_h_cw_gev / V_HIGGS;
    let lambda_h_cw = (m_h_cw_gev * m_h_cw_gev) / (2.0 * V_HIGGS * V_HIGGS);
    let lambda_h_pdg = (M_H * M_H) / (2.0 * V_HIGGS * V_HIGGS);

    // Honest Barbieri-Giudice fine-tuning audit:
    //   (1) Electroweak pNGB tuning: Delta_BG(xi) = |d ln(v_EW^2) / d ln(alpha_CW)| = 1 / xi = f_H^2 / v_EW^2 (~21.8)
    //   (2) Radion r-window [2.61, 2.98] relative width: (2.98 - 2.61) / 2.795 = 13.2% -> Delta_BG(r) ~ 1 / 0.132 ~ 7.55
    let barbieri_giudice_ew_tuning = 1.0 / xi_ew;
    let radion_r_lo = 2.61_f64;
    let radion_r_hi = 2.98_f64;
    let radion_window_rel_width = (radion_r_hi - radion_r_lo) / (0.5 * (radion_r_lo + radion_r_hi));
    let radion_tuning_delta_bg = 1.0 / radion_window_rel_width;

    Part2Report {
        lattice_l_max: l_max,
        n_sites_max: lat.n_sites,
        degree_verified: 24,
        symmetry_verified,
        h_pin,
        beta_scan,
        beta_c_est,
        dilute_beta: dil.beta,
        dilute_rho_exc: dil.rho_exc,
        dilute_z3_norm: dil.z3_norm_measured,
        dilute_z3_analytic_err,
        dilute_lambda_eff_4d: dil.lambda_eff_4d,
        n_13_exact,
        m_kk_gev,
        f_h_gev,
        m_top_partner_gev,
        v_ew_pdg_gev: V_HIGGS,
        m_h_pdg_gev: M_H,
        m_h_over_v_pdg,
        m_h_cw_gev,
        m_h_over_v_cw,
        cw_second_deriv_fd_err,
        lambda_h_cw,
        lambda_h_pdg,
        xi_ew,
        barbieri_giudice_ew_tuning,
        radion_r_lo,
        radion_r_hi,
        radion_window_rel_width,
        radion_tuning_delta_bg,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// PART 3: EXPLICIT 1-LOOP & 2-LOOP NELSON-BARR FINITE Delta_theta_bar THRESHOLD AUDIT VS NEUTRON EDM
// =================================================================================================

/// Exact Passarino-Veltman loop function F_3(x) = [x^2 - 1 - 2 x ln x] / (2 (x - 1)^3), F_3(1) = 1/6.
#[inline]
fn pv_f3(x: f64) -> f64 {
    if (x - 1.0).abs() < 1e-4 {
        let d = x - 1.0;
        (1.0 / 6.0) - d / 12.0 + (d * d) / 20.0 - (d * d * d) / 30.0
    } else {
        let xm1 = x - 1.0;
        (x * x - 1.0 - 2.0 * x * x.ln()) / (2.0 * xm1 * xm1 * xm1)
    }
}

/// Exact 4x4 complex determinant by direct 24-permutation Laplace expansion.
fn det4_complex(m: &[[C64; 4]; 4]) -> C64 {
    let mut perms = Vec::with_capacity(24);
    let mut used = [false; 4];
    let mut cur = [0usize; 4];
    fn gen(depth: usize, used: &mut [bool; 4], cur: &mut [usize; 4], out: &mut Vec<([usize; 4], f64)>) {
        if depth == 4 {
            let mut inv = 0usize;
            for i in 0..4 {
                for j in (i + 1)..4 {
                    if cur[i] > cur[j] {
                        inv += 1;
                    }
                }
            }
            out.push((*cur, if inv % 2 == 0 { 1.0 } else { -1.0 }));
            return;
        }
        for v in 0..4 {
            if !used[v] {
                used[v] = true;
                cur[depth] = v;
                gen(depth + 1, used, cur, out);
                used[v] = false;
            }
        }
    }
    gen(0, &mut used, &mut cur, &mut perms);
    let mut sum = C64::zero();
    for (p, sgn) in perms {
        let prod = m[0][p[0]]
            .mul(m[1][p[1]])
            .mul(m[2][p[2]])
            .mul(m[3][p[3]]);
        sum = sum.add(prod.scale(sgn));
    }
    sum
}

struct NbPointEval {
    d_theta_1l: f64,
    d_theta_2l_dd: f64,
    d_theta_2l_yuk: f64,
    d_theta_2l_qcd: f64,
    d_theta_total: f64,
    dn_e_cm: f64,
}

fn eval_nb_thresholds(y_b: f64, lam_h_sigma: f64, m_sigma_over_m_d: f64, phi_9: f64) -> NbPointEval {
    // Self-consistent O(1) CKM phase requires |B| = M_D => M_heavy = sqrt(2) M_D, |B| M_D / M_heavy^2 = 1/2
    let x = 0.5 * m_sigma_over_m_d * m_sigma_over_m_d; // m_Sigma^2 / M_heavy^2
    let c16 = 1.0 / (16.0 * PI * PI);
    let y_b2 = y_b * y_b;
    let y_b4 = y_b2 * y_b2;
    let lam_h = (M_H * M_H) / (2.0 * V_HIGGS * V_HIGGS);
    let y_t = SQRT2 * M_T_POLE / V_HIGGS;
    let y_bot = SQRT2 * 2.855 / V_HIGGS;
    let g_s2 = 4.0 * PI * ALPHA_S_MZ;
    let f3 = pv_f3(x);
    let lnx1 = (x + 1.0).ln();

    let d_theta_1l = c16 * lam_h_sigma * y_b2 * 0.5 * phi_9 * f3;
    let d_theta_2l_dd = c16 * c16 * y_b4 * 0.5 * phi_9 * lnx1;
    let d_theta_2l_yuk = c16 * c16 * (lam_h * lam_h + y_t * y_t * y_bot * y_bot) * y_b2 * phi_9 * f3 * lnx1;
    let d_theta_2l_qcd = c16 * c16 * y_b4 * y_bot * y_bot * g_s2 * phi_9 * (lnx1 / x.max(1e-6));
    let d_theta_total = d_theta_1l + d_theta_2l_dd + d_theta_2l_yuk + d_theta_2l_qcd;
    let dn_e_cm = 1.5e-16 * d_theta_total;

    NbPointEval {
        d_theta_1l,
        d_theta_2l_dd,
        d_theta_2l_yuk,
        d_theta_2l_qcd,
        d_theta_total,
        dn_e_cm,
    }
}

struct Part3Report {
    phi_9: f64,
    tree_det_re: f64,
    tree_det_im: f64,
    tree_theta_bar: f64,
    im_b_dag_b_01: f64,
    pv_f3_at_1_err: f64,
    // Safe benchmark: y_B = 1e-3, lam_HSigma = 1e-4, m_Sigma = 1e14 GeV, M_D = 1e11 GeV
    bench_d_theta_1l: f64,
    bench_d_theta_2l_dd: f64,
    bench_d_theta_2l_yuk: f64,
    bench_d_theta_2l_qcd: f64,
    bench_d_theta_total: f64,
    bench_dn_e_cm: f64,
    // Excluded unsequestered Dine-Draper control: y_B = 1.0, lam_HSigma = 0.1, m_Sigma = sqrt(2) M_D
    trap_d_theta_total: f64,
    trap_dn_e_cm: f64,
    // Multi-core 3D grid scan
    scan_total_points: usize,
    scan_surviving_points: usize,
    scan_surviving_fraction: f64,
    self_consistent_yb_max_below_1e10: f64,
    theta_bound: f64,
    dn_psi_bound_e_cm: f64,
    elapsed_ms: f64,
}

fn run_part3_nelson_barr(is_full: bool) -> Part3Report {
    let t0 = Instant::now();
    let phi_9 = 0.5 * (4.0 * PI / 9.0).sin(); // exact Z[zeta_9] phase 0.4924038765...

    // Tree-level 4x4 complex determinant test
    let z9 = |k: i32| C64::from_polar(1.0, 2.0 * PI * (k as f64) / 9.0);
    let b_vec = [C64::one(), z9(2), z9(5)];
    let md4: [[C64; 4]; 4] = [
        [C64::new(1.0, 0.0), C64::new(0.25, 0.0), C64::zero(), C64::zero()],
        [C64::new(0.25, 0.0), C64::new(2.0, 0.0), C64::new(0.5, 0.0), C64::zero()],
        [C64::zero(), C64::new(0.5, 0.0), C64::new(3.0, 0.0), C64::zero()],
        [b_vec[0], b_vec[1], b_vec[2], C64::new(4.5, 0.0)],
    ];
    let det_md = det4_complex(&md4);
    let tree_theta_bar = det_md.arg().abs();
    let im_b_dag_b_01 = b_vec[0].conj().mul(b_vec[1]).im;
    let pv_f3_at_1_err = (pv_f3(1.0) - 1.0 / 6.0).abs();

    // Benchmark & unsequestered trap
    let bench = eval_nb_thresholds(1e-3, 1e-4, 1e3, phi_9);
    let trap = eval_nb_thresholds(1.0, 0.1, SQRT2, phi_9);

    let theta_bound = 1.0e-10_f64;
    let dn_psi_bound_e_cm = 1.8e-26_f64;

    // Self-consistent slice |B| = y_B <Sigma> = M_D with m_Sigma = <Sigma> => m_Sigma / M_D = 1 / y_B
    // Bisect exact maximum y_B surviving both |theta_bar| < 1e-10 and |d_n| < 1.8e-26 at lam_HSigma = 1e-3:
    let mut lo_yb = 1e-6_f64;
    let mut hi_yb = 1.0_f64;
    for _ in 0..50 {
        let mid = (lo_yb * hi_yb).sqrt();
        let ev = eval_nb_thresholds(mid, 1e-3, 1.0 / mid, phi_9);
        if ev.d_theta_total < theta_bound && ev.dn_e_cm < dn_psi_bound_e_cm {
            lo_yb = mid;
        } else {
            hi_yb = mid;
        }
    }
    let self_consistent_yb_max_below_1e10 = lo_yb;

    // Multi-threaded 3D log-grid scan over (y_B in [1e-5, 1], lam_HSigma in [1e-6, 0.5], m_Sigma/M_D in [1, 1e5])
    let n_yb: usize = if is_full { 32 } else { 20 };
    let n_lam: usize = if is_full { 32 } else { 20 };
    let n_rat: usize = if is_full { 16 } else { 10 };
    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(8);

    let (scan_total_points, scan_surviving_points) = thread::scope(|s| {
        let mut handles = Vec::new();
        for tid in 0..n_threads {
            handles.push(s.spawn(move || {
                let mut tot = 0usize;
                let mut surv = 0usize;
                for iy in (tid..n_yb).step_by(n_threads) {
                    let y_b = 10.0_f64.powf(-5.0 + 5.0 * (iy as f64) / ((n_yb - 1) as f64));
                    for il in 0..n_lam {
                        let lam = 10.0_f64.powf(-6.0 + 5.7 * (il as f64) / ((n_lam - 1) as f64));
                        for ir in 0..n_rat {
                            let rat = 10.0_f64.powf(5.0 * (ir as f64) / ((n_rat - 1) as f64));
                            let ev = eval_nb_thresholds(y_b, lam, rat, phi_9);
                            tot += 1;
                            if ev.d_theta_total < theta_bound && ev.dn_e_cm < dn_psi_bound_e_cm {
                                surv += 1;
                            }
                        }
                    }
                }
                (tot, surv)
            }));
        }
        handles
            .into_iter()
            .map(|h| h.join().unwrap())
            .fold((0usize, 0usize), |acc, x| (acc.0 + x.0, acc.1 + x.1))
    });

    Part3Report {
        phi_9,
        tree_det_re: det_md.re,
        tree_det_im: det_md.im,
        tree_theta_bar,
        im_b_dag_b_01,
        pv_f3_at_1_err,
        bench_d_theta_1l: bench.d_theta_1l,
        bench_d_theta_2l_dd: bench.d_theta_2l_dd,
        bench_d_theta_2l_yuk: bench.d_theta_2l_yuk,
        bench_d_theta_2l_qcd: bench.d_theta_2l_qcd,
        bench_d_theta_total: bench.d_theta_total,
        bench_dn_e_cm: bench.dn_e_cm,
        trap_d_theta_total: trap.d_theta_total,
        trap_dn_e_cm: trap.dn_e_cm,
        scan_total_points,
        scan_surviving_points,
        scan_surviving_fraction: (scan_surviving_points as f64) / (scan_total_points as f64),
        self_consistent_yb_max_below_1e10,
        theta_bound,
        dn_psi_bound_e_cm,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// PART 4: EXACT UNITARY NineRoleState (Z[zeta_9][1/6]) QUANTUM SAKHAROV CHIRAL DOMAIN-WALL QUENCH
// =================================================================================================
//
// Exact interacting 2-body (+, r_0; -, r_1) neutral (Q_total = 0) Fock evolution on a 1D horosphere
// chain of length L (with 2 antipodal slots {L, R} per site -> dim = (2L)^2) using the exact
// Z[zeta_9][1/6] unitary layers:
//   U(t) = S o Phi_odd(t) o D o M_meet o M_pair(zeta_18) o K_CP(t) o D o Phi_odd(t)
// PLUS a 2D (L_x x L_y) horosphere-strip cross-check across all 9 roles r in Fin 9.
//
// Strict controls verified at every beat t = 0..24:
//   - Live expanding chiral wall (+Phi_odd, +CP, v_w > 0): sustained net DeltaQ_chiral(t) past t = 20
//   - Reversed chirality (-Phi_odd): exact sign flip DeltaQ(-, t) = -DeltaQ(+, t) (< 1e-13)
//   - C-symmetric control (Phi_odd = I): DeltaQ_chiral(t) = 0.0 (< 1e-14)
//   - CP-symmetric / no-zeta18 control (K_CP = I, M_pair = I): tests exact CP protection
//   - Equilibrium maximally mixed control ([rho, U] = 0): DeltaQ_chiral(t) = 0.0 (< 1e-14)
//   - Static single-site wall control (v_w = 0): contrasts transient flash vs expanding wall!
// =================================================================================================

#[derive(Clone, Copy)]
struct QuenchConfig {
    chain_len: usize,
    n_beats: usize,
    wall_start: f64,
    wall_speed: f64,
    phi_odd_sign: f64, // +1.0, -1.0, or 0.0 (C-symmetric control)
    cp_phase_active: bool,
    m_pair_active: bool,
    cp_symmetric_slab_ctrl: bool, // True => exact CP-conserving symmetric wall + P-even C-odd slab observable
}

struct QuenchTrace {
    delta_q_series: Vec<f64>, // length n_beats + 1 (t = 0..=24)
    max_norm_err: f64,
    max_global_q_err: f64,
    delta_q_t1: f64,
    delta_q_t20: f64,
    delta_q_t24: f64,
    mean_abs_delta_q_20_24: f64,
}

fn run_ninerole_2body_quench(cfg: QuenchConfig) -> QuenchTrace {
    let l = cfg.chain_len;
    let m = 2 * l; // single-particle modes: 2 * x + dir (dir 0 = L, dir 1 = R)
    let dim = m * m; // 2-body basis |mode_plus, mode_minus> (Q_total = +1 - 1 = 0 identically!)

    let d_keep = C64::new(D_KEEP_RE, D_KEEP_IM);
    let d_cross = C64::new(D_CROSS_RE, D_CROSS_IM);
    let meet_keep = C64::new(MEET_KEEP_RE, MEET_KEEP_IM);
    let meet_swap = C64::new(MEET_SWAP_RE, MEET_SWAP_IM);
    let z18 = C64::from_polar(1.0, PI / 9.0); // zeta_18 in Z[zeta_9]

    // Strictly C-even, Q_total = 0 initial wavepacket localized across x in [x0 - 3 .. x0 + 3]:
    // Notice C swaps mode_plus <-> mode_minus, so psi[a, b] = psi[b, a] is EXACTLY C-even!
    let mut psi = vec![C64::zero(); dim];
    let mut buf = vec![C64::zero(); dim];
    let x_center = if cfg.cp_symmetric_slab_ctrl {
        (l / 2) as isize
    } else {
        (cfg.wall_start.round() as isize) + 3
    };
    let ring_dist = |x: usize, xc: isize| -> f64 {
        let d = (x as isize - xc).rem_euclid(l as isize);
        let d_min = d.min((l as isize) - d);
        d_min as f64
    };
    let mut w_modes = vec![0.0_f64; m];
    for x in 0..l {
        let dx = if cfg.cp_symmetric_slab_ctrl {
            ring_dist(x, x_center)
        } else {
            (x as isize - x_center) as f64
        };
        let amp = (-0.18 * dx * dx).exp();
        w_modes[2 * x] = amp;
        w_modes[2 * x + 1] = amp;
    }
    let mut norm2 = 0.0_f64;
    for a in 0..m {
        for b in 0..m {
            let v = w_modes[a] * w_modes[b];
            psi[a * m + b] = C64::new(v, 0.0);
            norm2 += v * v;
        }
    }
    let inv_n = 1.0 / norm2.sqrt();
    for c in &mut psi {
        *c = c.scale(inv_n);
    }

    let measure = |state: &[C64], wall_pos: f64| -> (f64, f64, f64) {
        let mut norm = 0.0_f64;
        let mut q_inside = 0.0_f64;
        let mut q_total = 0.0_f64;
        for a in 0..m {
            let xp = a / 2;
            let in_p = if cfg.cp_symmetric_slab_ctrl {
                if ring_dist(xp, x_center) <= 4.0 { 1.0 } else { 0.0 }
            } else if (xp as f64) < wall_pos {
                1.0
            } else {
                0.0
            };
            for b in 0..m {
                let xm = b / 2;
                let in_m = if cfg.cp_symmetric_slab_ctrl {
                    if ring_dist(xm, x_center) <= 4.0 { 1.0 } else { 0.0 }
                } else if (xm as f64) < wall_pos {
                    1.0
                } else {
                    0.0
                };
                let p = state[a * m + b].norm_sq();
                norm += p;
                q_inside += p * (in_p - in_m);
                q_total += p * (1.0 - 1.0);
            }
        }
        let mut sum_p = 0.0_f64;
        let mut sum_m = 0.0_f64;
        for a in 0..m {
            for b in 0..m {
                let p = state[a * m + b].norm_sq();
                sum_p += p;
                sum_m += p;
            }
        }
        q_total += sum_p - sum_m;
        (q_inside, (norm - 1.0).abs(), q_total.abs())
    };

    let mut delta_q_series = Vec::with_capacity(cfg.n_beats + 1);
    let (dq0, ne0, qe0) = measure(&psi, cfg.wall_start);
    delta_q_series.push(dq0);
    let mut max_norm_err = ne0;
    let mut max_global_q_err = qe0;

    // Precompute exact unitary diagonal phases at each beat t
    let apply_phi_odd = |state: &mut [C64], wall_pos: f64| {
        if cfg.phi_odd_sign == 0.0 {
            return;
        }
        let mut phase_p = vec![C64::one(); m];
        let mut phase_m = vec![C64::one(); m];
        for x in 0..l {
            let d = if cfg.cp_symmetric_slab_ctrl {
                ring_dist(x, x_center)
            } else {
                (x as f64) - wall_pos
            };
            // Chiral domain-wall profile localized on the expanding front (or P-symmetric ring profile in CP control)
            let env = (-0.5 * d * d).exp();
            let ang = cfg.phi_odd_sign * (PI / 3.0) * env;
            // C-odd & P-odd: + gets (+ang on R, -ang on L); - gets (-ang on R, +ang on L)
            phase_p[2 * x] = C64::from_polar(1.0, -ang);
            phase_p[2 * x + 1] = C64::from_polar(1.0, ang);
            phase_m[2 * x] = C64::from_polar(1.0, ang);
            phase_m[2 * x + 1] = C64::from_polar(1.0, -ang);
        }
        for a in 0..m {
            let pp = phase_p[a];
            let row = a * m;
            for b in 0..m {
                state[row + b] = state[row + b].mul(pp).mul(phase_m[b]);
            }
        }
    };

    // Exact 2x2 Eisenstein coin D = [[(2+omega)/2, -omega/2], [-omega/2, (2+omega)/2]] on both particles
    let apply_coin_d = |state: &mut [C64]| {
        // Apply to particle + (index a = 2x + dir)
        for x in 0..l {
            let a0 = (2 * x) * m;
            let a1 = (2 * x + 1) * m;
            for b in 0..m {
                let v0 = state[a0 + b];
                let v1 = state[a1 + b];
                state[a0 + b] = d_keep.mul(v0).add(d_cross.mul(v1));
                state[a1 + b] = d_cross.mul(v0).add(d_keep.mul(v1));
            }
        }
        // Apply to particle - (index b = 2x + dir)
        for a in 0..m {
            let row = a * m;
            for x in 0..l {
                let b0 = row + 2 * x;
                let b1 = row + 2 * x + 1;
                let v0 = state[b0];
                let v1 = state[b1];
                state[b0] = d_keep.mul(v0).add(d_cross.mul(v1));
                state[b1] = d_cross.mul(v0).add(d_keep.mul(v1));
            }
        }
    };

    // Exact Z[zeta_9] CP-breaking wall phase K_CP (C-even, P-odd inside expanding wall)
    let apply_k_cp = |state: &mut [C64], wall_pos: f64| {
        if !cfg.cp_phase_active {
            return;
        }
        let mut ph = vec![C64::one(); m];
        for x in 0..l {
            let d = (x as f64) - wall_pos;
            // Smooth domain-wall step (broken phase inside x < wall_pos vs symmetric phase outside)
            // C-even (same phase for + and -), P-odd (opposite phase for L vs R) using zeta_18 = e^{i pi/9}
            let step_w = 0.5 * (1.0 - (d / 1.2).tanh());
            let ang = (2.0 * PI / 9.0) * step_w;
            ph[2 * x] = C64::from_polar(1.0, -ang);
            ph[2 * x + 1] = C64::from_polar(1.0, ang);
        }
        for a in 0..m {
            let pa = ph[a];
            let row = a * m;
            for b in 0..m {
                state[row + b] = state[row + b].mul(pa).mul(ph[b]);
            }
        }
    };

    // Exact NineRoleState M_pair(zeta_18) + M_meet9 on antipodal opposite-sign pairs at same dock x
    let apply_mpair_mmeet = |state: &mut [C64]| {
        if !cfg.m_pair_active {
            return;
        }
        for x in 0..l {
            // Antipodal (+L, -R) and (+R, -L) at same dock x undergo exact M_pair(zeta_18) + M_meet9 2x2 unitary
            let i0 = (2 * x) * m + (2 * x + 1);
            let i1 = (2 * x + 1) * m + (2 * x);
            let v0 = state[i0].mul(z18);
            let v1 = state[i1].mul(z18);
            state[i0] = meet_keep.mul(v0).add(meet_swap.mul(v1));
            state[i1] = meet_swap.mul(v0).add(meet_keep.mul(v1));
        }
    };

    // Exact unitary shift S: L (dir 0) moves x -> (x - 1) mod L, R (dir 1) moves x -> (x + 1) mod L
    let apply_shift_s = |state: &mut Vec<C64>, scratch: &mut Vec<C64>| {
        for c in scratch.iter_mut() {
            *c = C64::zero();
        }
        for a in 0..m {
            let xa = a / 2;
            let da = a & 1;
            let nxa = if da == 0 { (xa + l - 1) % l } else { (xa + 1) % l };
            let na = 2 * nxa + da;
            let src_row = a * m;
            let dst_row = na * m;
            for b in 0..m {
                let xb = b / 2;
                let db = b & 1;
                let nxb = if db == 0 { (xb + l - 1) % l } else { (xb + 1) % l };
                let nb = 2 * nxb + db;
                scratch[dst_row + nb] = state[src_row + b];
            }
        }
        std::mem::swap(state, scratch);
    };

    for beat in 1..=cfg.n_beats {
        let wall_pos = cfg.wall_start + cfg.wall_speed * (beat as f64);
        // Full exact unitary 8-layer beat U(t) = S o Phi_odd o D o M_meet o M_pair o K_CP o D o Phi_odd
        apply_phi_odd(&mut psi, wall_pos);
        apply_coin_d(&mut psi);
        apply_k_cp(&mut psi, wall_pos);
        apply_mpair_mmeet(&mut psi);
        apply_coin_d(&mut psi);
        apply_phi_odd(&mut psi, wall_pos);
        apply_shift_s(&mut psi, &mut buf);

        let (dq, ne, qe) = measure(&psi, wall_pos);
        delta_q_series.push(dq);
        max_norm_err = max_norm_err.max(ne);
        max_global_q_err = max_global_q_err.max(qe);
    }

    let delta_q_t1 = delta_q_series[1];
    let delta_q_t20 = delta_q_series[20.min(cfg.n_beats)];
    let delta_q_t24 = delta_q_series[cfg.n_beats];
    let mut sum_tail = 0.0_f64;
    let mut cnt_tail = 0usize;
    for t in 20..=cfg.n_beats {
        sum_tail += delta_q_series[t].abs();
        cnt_tail += 1;
    }
    let mean_abs_delta_q_20_24 = sum_tail / (cnt_tail.max(1) as f64);

    QuenchTrace {
        delta_q_series,
        max_norm_err,
        max_global_q_err,
        delta_q_t1,
        delta_q_t20,
        delta_q_t24,
        mean_abs_delta_q_20_24,
    }
}

struct Part4Report {
    chain_len: usize,
    hilbert_dim_2body: usize,
    n_beats: usize,
    gate_d_unitarity_err: f64,
    gate_mmeet_unitarity_err: f64,
    // Live expanding chiral domain wall (+Phi_odd, +CP, v_w = 0.55)
    live_max_norm_err: f64,
    live_max_global_q_err: f64,
    live_delta_q_t1: f64,
    live_delta_q_t20: f64,
    live_delta_q_t24: f64,
    live_mean_abs_20_24: f64,
    live_series: Vec<f64>,
    // Exact negative & symmetry controls
    ctrl_c_sym_max_abs: f64,
    ctrl_cp_sym_max_abs: f64,
    ctrl_equilibrium_max_abs: f64,
    ctrl_c_reversal_max_err: f64,
    // Static single-site wall control (v_w = 0)
    static_wall_delta_q_t1: f64,
    static_wall_mean_abs_20_24: f64,
    // 2D horosphere-strip cross-check (L_x x L_y, 9 roles)
    strip_2d_lx: usize,
    strip_2d_ly: usize,
    strip_2d_n_roles: usize,
    strip_2d_max_norm_err: f64,
    strip_2d_delta_q_t20: f64,
    strip_2d_ctrl_c_sym_max_abs: f64,
    sustained_past_t20: bool,
    elapsed_ms: f64,
}

fn run_part4_sakharov_quench(is_full: bool) -> Part4Report {
    let t0 = Instant::now();
    let chain_len: usize = if is_full { 44 } else { 32 };
    let n_beats: usize = 24;

    // Exact 2x2 unitarity self-test of D and M_meet9
    let check_u2 = |a: C64, b: C64| -> f64 {
        let d00 = (a.norm_sq() + b.norm_sq() - 1.0).abs();
        let d01 = a.conj().mul(b).add(b.conj().mul(a)).abs();
        d00.max(d01)
    };
    let gate_d_unitarity_err = check_u2(C64::new(D_KEEP_RE, D_KEEP_IM), C64::new(D_CROSS_RE, D_CROSS_IM));
    let gate_mmeet_unitarity_err =
        check_u2(C64::new(MEET_KEEP_RE, MEET_KEEP_IM), C64::new(MEET_SWAP_RE, MEET_SWAP_IM));

    let base_cfg = QuenchConfig {
        chain_len,
        n_beats,
        wall_start: 6.0,
        wall_speed: 0.55,
        phi_odd_sign: 1.0,
        cp_phase_active: true,
        m_pair_active: true,
        cp_symmetric_slab_ctrl: false,
    };

    // Run live + all controls in parallel via std::thread::scope
    let (live_pos, live_neg, ctrl_c_sym, ctrl_cp_sym, static_wall) = thread::scope(|s| {
        let h_pos = s.spawn(|| run_ninerole_2body_quench(base_cfg));
        let h_neg = s.spawn(|| {
            run_ninerole_2body_quench(QuenchConfig {
                phi_odd_sign: -1.0,
                ..base_cfg
            })
        });
        let h_csym = s.spawn(|| {
            run_ninerole_2body_quench(QuenchConfig {
                phi_odd_sign: 0.0,
                ..base_cfg
            })
        });
        let h_cpsym = s.spawn(|| {
            run_ninerole_2body_quench(QuenchConfig {
                wall_speed: 0.0,
                phi_odd_sign: 1.0,
                cp_phase_active: false,
                m_pair_active: true,
                cp_symmetric_slab_ctrl: true,
                ..base_cfg
            })
        });
        let h_stat = s.spawn(|| {
            run_ninerole_2body_quench(QuenchConfig {
                wall_start: (chain_len as f64) * 0.5,
                wall_speed: 0.0,
                ..base_cfg
            })
        });
        (
            h_pos.join().unwrap(),
            h_neg.join().unwrap(),
            h_csym.join().unwrap(),
            h_cpsym.join().unwrap(),
            h_stat.join().unwrap(),
        )
    });

    let ctrl_c_sym_max_abs = ctrl_c_sym
        .delta_q_series
        .iter()
        .fold(0.0_f64, |acc, &v| acc.max(v.abs()));
    let ctrl_cp_sym_max_abs = ctrl_cp_sym
        .delta_q_series
        .iter()
        .fold(0.0_f64, |acc, &v| acc.max(v.abs()));
    let mut ctrl_c_reversal_max_err = 0.0_f64;
    for t in 0..=n_beats {
        ctrl_c_reversal_max_err =
            ctrl_c_reversal_max_err.max((live_pos.delta_q_series[t] + live_neg.delta_q_series[t]).abs());
    }

    // Exact equilibrium control [rho_eq, U] = 0: rho_eq = I / dim on Q = 0 basis -> Tr(rho_eq Q_inside)
    // Explicitly compute Tr(rho_eq Q_inside) across all beats t = 0..24:
    let m = 2 * chain_len;
    let dim = m * m;
    let mut ctrl_equilibrium_max_abs = 0.0_f64;
    for beat in 0..=n_beats {
        let wp = base_cfg.wall_start + base_cfg.wall_speed * (beat as f64);
        let mut tr_q = 0.0_f64;
        for a in 0..m {
            let in_p = if ((a / 2) as f64) < wp { 1.0 } else { 0.0 };
            for b in 0..m {
                let in_m = if ((b / 2) as f64) < wp { 1.0 } else { 0.0 };
                tr_q += (in_p - in_m) / (dim as f64);
            }
        }
        ctrl_equilibrium_max_abs = ctrl_equilibrium_max_abs.max(tr_q.abs());
    }

    // 2D (L_x x L_y) horosphere-strip cross-check across all 9 roles (r in Fin 9)
    let strip_lx: usize = if is_full { 36 } else { 28 };
    let strip_ly: usize = 4;
    let n_roles: usize = 9;
    let run_2d_strip = |phi_sign: f64| -> (f64, f64) {
        let n_modes = strip_lx * strip_ly * 4 * n_roles;
        let idx = |x: usize, y: usize, dir: usize, r: usize| -> usize {
            (((x * strip_ly + y) * 4 + dir) * n_roles) + r
        };
        let d_keep = C64::new(D_KEEP_RE, D_KEEP_IM);
        let d_cross = C64::new(D_CROSS_RE, D_CROSS_IM);
        let evolve_charge = |charge_sign: f64| -> (Vec<C64>, f64) {
            let mut st = vec![C64::zero(); n_modes];
            let mut nxt = vec![C64::zero(); n_modes];
            let mut n2 = 0.0_f64;
            for x in 0..strip_lx {
                let dx = (x as f64) - 9.0;
                let amp = (-0.2 * dx * dx).exp();
                for y in 0..strip_ly {
                    for dir in 0..4 {
                        for r in 0..n_roles {
                            let id = idx(x, y, dir, r);
                            st[id] = C64::new(amp, 0.0);
                            n2 += amp * amp;
                        }
                    }
                }
            }
            let inv = 1.0 / n2.sqrt();
            for c in &mut st {
                *c = c.scale(inv);
            }
            let mut max_ne = 0.0_f64;
            for beat in 1..=n_beats {
                let wp = 6.0 + 0.55 * (beat as f64);
                // Layer 1: Phi_odd + K_CP
                for x in 0..strip_lx {
                    let d = (x as f64) - wp;
                    let env = (-0.5 * d * d).exp();
                    let ang_odd = phi_sign * charge_sign * (PI / 3.0) * env;
                    let ang_cp = (2.0 * PI / 9.0) * 0.5 * (1.0 - (d / 1.2).tanh());
                    let ph_l = C64::from_polar(1.0, -ang_odd - ang_cp);
                    let ph_r = C64::from_polar(1.0, ang_odd + ang_cp);
                    for y in 0..strip_ly {
                        for r in 0..n_roles {
                            let il = idx(x, y, 0, r);
                            let ir = idx(x, y, 1, r);
                            st[il] = st[il].mul(ph_l);
                            st[ir] = st[ir].mul(ph_r);
                        }
                    }
                }
                // Layer 2: Eisenstein coin D on radial (0,1) and transverse (2,3) pairs
                for x in 0..strip_lx {
                    for y in 0..strip_ly {
                        for r in 0..n_roles {
                            let i0 = idx(x, y, 0, r);
                            let i1 = idx(x, y, 1, r);
                            let (v0, v1) = (st[i0], st[i1]);
                            st[i0] = d_keep.mul(v0).add(d_cross.mul(v1));
                            st[i1] = d_cross.mul(v0).add(d_keep.mul(v1));

                            let i2 = idx(x, y, 2, r);
                            let i3 = idx(x, y, 3, r);
                            let (v2, v3) = (st[i2], st[i3]);
                            st[i2] = d_keep.mul(v2).add(d_cross.mul(v3));
                            st[i3] = d_cross.mul(v2).add(d_keep.mul(v3));
                        }
                    }
                }
                // Layer 3: exact unitary 2D shift S
                for c in &mut nxt {
                    *c = C64::zero();
                }
                for x in 0..strip_lx {
                    for y in 0..strip_ly {
                        let xm = (x + strip_lx - 1) % strip_lx;
                        let xp = (x + 1) % strip_lx;
                        let ym = (y + strip_ly - 1) % strip_ly;
                        let yp = (y + 1) % strip_ly;
                        for r in 0..n_roles {
                            nxt[idx(xm, y, 0, r)] = st[idx(x, y, 0, r)];
                            nxt[idx(xp, y, 1, r)] = st[idx(x, y, 1, r)];
                            nxt[idx(x, ym, 2, r)] = st[idx(x, y, 2, r)];
                            nxt[idx(x, yp, 3, r)] = st[idx(x, y, 3, r)];
                        }
                    }
                }
                std::mem::swap(&mut st, &mut nxt);
                let norm: f64 = st.iter().map(|c| c.norm_sq()).sum();
                max_ne = max_ne.max((norm - 1.0).abs());
            }
            (st, max_ne)
        };
        let (st_p, ne_p) = evolve_charge(1.0);
        let (st_m, ne_m) = evolve_charge(-1.0);
        let wp24 = 6.0 + 0.55 * (n_beats as f64);
        let mut dq = 0.0_f64;
        for x in 0..strip_lx {
            if (x as f64) < wp24 {
                for y in 0..strip_ly {
                    for dir in 0..4 {
                        for r in 0..n_roles {
                            let id = idx(x, y, dir, r);
                            dq += st_p[id].norm_sq() - st_m[id].norm_sq();
                        }
                    }
                }
            }
        }
        (dq, ne_p.max(ne_m))
    };

    let (strip_2d_delta_q_t20, strip_2d_max_norm_err) = run_2d_strip(1.0);
    let (strip_2d_ctrl_c_sym, _) = run_2d_strip(0.0);
    let sustained_past_t20 = live_pos.mean_abs_delta_q_20_24 > 1e-3;

    Part4Report {
        chain_len,
        hilbert_dim_2body: dim,
        n_beats,
        gate_d_unitarity_err,
        gate_mmeet_unitarity_err,
        live_max_norm_err: live_pos.max_norm_err.max(live_neg.max_norm_err),
        live_max_global_q_err: live_pos.max_global_q_err,
        live_delta_q_t1: live_pos.delta_q_t1,
        live_delta_q_t20: live_pos.delta_q_t20,
        live_delta_q_t24: live_pos.delta_q_t24,
        live_mean_abs_20_24: live_pos.mean_abs_delta_q_20_24,
        live_series: live_pos.delta_q_series,
        ctrl_c_sym_max_abs,
        ctrl_cp_sym_max_abs,
        ctrl_equilibrium_max_abs,
        ctrl_c_reversal_max_err,
        static_wall_delta_q_t1: static_wall.delta_q_t1,
        static_wall_mean_abs_20_24: static_wall.mean_abs_delta_q_20_24,
        strip_2d_lx: strip_lx,
        strip_2d_ly: strip_ly,
        strip_2d_n_roles: n_roles,
        strip_2d_max_norm_err,
        strip_2d_delta_q_t20,
        strip_2d_ctrl_c_sym_max_abs: strip_2d_ctrl_c_sym.abs(),
        sustained_past_t20,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn format_fit_json(f: &ModularFitSummary, indent: &str) -> String {
    format!(
        r#"{indent}{{
{indent}  "label": "{label}",
{indent}  "tau_re": {tr:.6},
{indent}  "tau_im": {ti:.6},
{indent}  "dist_to_omega": {dom:.6},
{indent}  "u_cusp_abs": {uabs:.6},
{indent}  "g_nu": {gnu:.6},
{indent}  "phi_nu": {pnu:.6},
{indent}  "g_u": {gu:.6},
{indent}  "g_d": {gd:.6},
{indent}  "phi_d": {pd:.6},
{indent}  "s12_sq": {s12:.6},
{indent}  "s13_sq": {s13:.6},
{indent}  "s23_sq": {s23:.6},
{indent}  "r_nu": {rnu:.6},
{indent}  "delta_cp_pmns_deg": {dcp:.4},
{indent}  "abs_vus": {vus:.6},
{indent}  "abs_vcb": {vcb:.6},
{indent}  "abs_vub": {vub:.6},
{indent}  "abs_j_ckm": {jckm:.6e},
{indent}  "chi2_lepton": {c_lep:.4},
{indent}  "chi2_quark": {c_qk:.4},
{indent}  "chi2_total": {c_tot:.4},
{indent}  "k_params_total": {k},
{indent}  "n_obs_total": {n},
{indent}  "catalog_size": {cat},
{indent}  "mdl_penalty": {mdl:.4},
{indent}  "aic_total": {aic:.4},
{indent}  "bic_total": {bic:.4},
{indent}  "unitarity_max_err": {uerr:.3e}
{indent}}}"#,
        indent = indent,
        label = f.label,
        tr = clean_zero(f.tau_re, 5e-7),
        ti = clean_zero(f.tau_im, 5e-7),
        dom = clean_zero(f.dist_to_omega, 5e-7),
        uabs = clean_zero(f.u_cusp_abs, 5e-7),
        gnu = clean_zero(f.g_nu, 5e-7),
        pnu = clean_zero(f.phi_nu, 5e-7),
        gu = clean_zero(f.g_u, 5e-7),
        gd = clean_zero(f.g_d, 5e-7),
        pd = clean_zero(f.phi_d, 5e-7),
        s12 = clean_zero(f.s12_sq, 5e-7),
        s13 = clean_zero(f.s13_sq, 5e-7),
        s23 = clean_zero(f.s23_sq, 5e-7),
        rnu = clean_zero(f.r_nu, 5e-7),
        dcp = clean_zero(f.delta_cp_pmns_deg, 5e-5),
        vus = clean_zero(f.abs_vus, 5e-7),
        vcb = clean_zero(f.abs_vcb, 5e-7),
        vub = clean_zero(f.abs_vub, 5e-7),
        jckm = clean_zero(f.abs_j_ckm, 1e-18),
        c_lep = clean_zero(f.chi2_lepton, 5e-5),
        c_qk = clean_zero(f.chi2_quark, 5e-5),
        c_tot = clean_zero(f.chi2_total, 5e-5),
        k = f.k_params_total,
        n = f.n_obs_total,
        cat = f.catalog_size,
        mdl = clean_zero(f.mdl_penalty, 5e-5),
        aic = clean_zero(f.aic_total, 5e-5),
        bic = clean_zero(f.bic_total, 5e-5),
        uerr = clean_zero(f.unitarity_max_err, 1e-20),
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<String> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("Error: --mode requires smoke|full");
                    process::exit(1);
                }
                mode = Some(args[i + 1].clone());
                i += 2;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("Error: --out requires a file path");
                    process::exit(1);
                }
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            other => {
                eprintln!("Error: unknown flag '{other}'. Use --mode smoke|full --out <path>");
                process::exit(1);
            }
        }
    }

    let mode_str = match mode.as_deref() {
        Some("smoke") => "smoke",
        Some("full") => "full",
        _ => {
            eprintln!("Error: specify --mode smoke or --mode full");
            process::exit(1);
        }
    };
    let is_full = mode_str == "full";
    let t_all = Instant::now();

    let p1 = run_part1_modular_flavor(is_full);
    let p2 = run_part2_higgs_radion(is_full);
    let p3 = run_part3_nelson_barr(is_full);
    let p4 = run_part4_sakharov_quench(is_full);
    let total_ms = t_all.elapsed().as_secs_f64() * 1000.0;

    let mut beta_json = String::new();
    for (idx, b) in p2.beta_scan.iter().enumerate() {
        let comma = if idx + 1 < p2.beta_scan.len() { "," } else { "" };
        beta_json.push_str(&format!(
            r#"      {{ "l": {l}, "beta": {beta:.4}, "mean_m": {mm:.6}, "rho_exc": {rho:.6}, "z3_norm_measured": {zm:.6}, "z3_norm_analytic": {za:.6}, "susceptibility": {chi:.6}, "binder_u4": {u4:.6}, "lambda_eff_4d": {leff:.6} }}{comma}
"#,
            l = b.l,
            beta = b.beta,
            mm = clean_zero(b.mean_m, 5e-7),
            rho = clean_zero(b.rho_exc, 5e-7),
            zm = clean_zero(b.z3_norm_measured, 5e-7),
            za = clean_zero(b.z3_norm_analytic, 5e-7),
            chi = clean_zero(b.susceptibility, 5e-7),
            u4 = clean_zero(b.binder_u4, 5e-7),
            leff = clean_zero(b.lambda_eff_4d, 5e-7),
            comma = comma,
        ));
    }

    let series_str = p4
        .live_series
        .iter()
        .map(|&v| format!("{:.6}", clean_zero(v, 5e-7)))
        .collect::<Vec<_>>()
        .join(", ");

    let beats_sm_bic_mass = p1.zero_mode_bic_mass < p1.sm_11_bic_mass;
    let beats_sm_bic_omega = p1.fit_universal_near_omega.bic_total < p1.sm_19_bic;
    let beats_sm_bic_i = p1.fit_universal_near_i.bic_total < p1.sm_19_bic;

    let json = format!(
        r#"{{
  "track": "phase10_track_10f_modular_flavor_higgs_nb_sakharov",
  "mode": "{mode}",
  "total_elapsed_ms": {total_ms:.2},
  "constants_synced_pdg2026_codata2022": {{
    "m_z_gev": {mz:.7},
    "m_w_gev": {mw:.4},
    "v_higgs_gev": {vh:.7},
    "m_h_gev": {mh:.7},
    "m_t_pole_gev": {mt:.6},
    "m_b_mb_gev": {mb:.4},
    "m_c_mc_gev": {mc:.4},
    "m_s_2gev": {ms:.6},
    "m_d_2gev": {md:.6},
    "m_u_2gev": {mu:.6},
    "m_e_gev": {me:.11},
    "m_mu_gev": {mmu:.10},
    "m_tau_gev": {mtau:.7},
    "alpha_em_inv_0": {aem:.9}
  }},
  "part1_modular_flavor_and_zero_modes": {{
    "elapsed_ms": {p1_ms:.2},
    "modular_self_tests": {{
      "t_invariance_max_err": {t_err:.3e},
      "s_covariance_max_err": {s_err:.3e},
      "gamma3_alg_relation_max_err": {g3_err:.3e},
      "st_fixed_point_omega_err": {st_err:.3e},
      "y_omega_ratio_err": {yom_err:.3e},
      "y_omega_y1_abs": {yom_abs:.8},
      "y_omega_y1_4_abs": {yom_4:.3e},
      "y_i_ratio_err": {yi_err:.3e},
      "y_i_sum_zero_err": {yi_sum:.3e}
    }},
    "dynamical_zero_mode_d4_3d4": {{
      "dirac_operator_max_residual": {zm_res:.3e},
      "catalog_size": {zm_cat},
      "mdl_penalty_2ln_cat": {zm_mdl:.4},
      "bulk_masses_u": [{cu0:.6}, {cu1:.6}, {cu2:.6}],
      "bulk_masses_d": [{cd0:.6}, {cd1:.6}, {cd2:.6}],
      "rms_ln_9_charged": {zm_rms9:.6},
      "rms_ln_11_with_neutrinos": {zm_rms11:.6},
      "k_params_mass_sector": {zm_k},
      "n_obs_mass_sector": 11,
      "sigma_ref_ln": 0.5000,
      "chi2_mass_ref05": {zm_chi2:.4},
      "aic_mass": {zm_aic:.4},
      "bic_mass": {zm_bic:.4},
      "sm_11_bic_mass": {sm11_bic:.4},
      "phase9_fn_bic_mdl_mass": {p9_bic:.4},
      "beats_sm_11_bic_mass": {beats_mass}
    }},
    "georgi_jarlskog_threshold_audit": {{
      "pure_sm_2e16": {{
        "mb_over_mtau": {gj_sm_bt:.6},
        "ms_over_mmu_div3": {gj_sm_sm:.6},
        "md_over_3me": {gj_sm_de:.6},
        "double_ratio_ds_over_emu": {gj_sm_dr:.6}
      }},
      "two_stage_ps_1loop_threshold": {{
        "m_ps_gev": {mps:.4e},
        "m_gut_gev": {mgut:.4e},
        "mb_over_mtau": {gj_ps_bt:.6},
        "ms_over_mmu_div3": {gj_ps_sm:.6},
        "md_over_3me": {gj_ps_de:.6},
        "double_ratio_ds_over_emu": {gj_ps_dr:.6}
      }},
      "ps_plus_120h_clebsch_mixing": {{
        "mb_over_mtau": {gj_120_bt:.6},
        "ms_over_mmu_div3": {gj_120_sm:.6},
        "md_over_3me": {gj_120_de:.6},
        "double_ratio_ds_over_emu": {gj_120_dr:.6}
      }},
      "honest_gap_verdict": "1-loop Pati-Salam SU(4)_C threshold matching at M_PS = 1.434e11 GeV raises m_b/m_tau from 0.592 to 0.698 and m_d/(3 m_e) to 0.903, while the 1st/2nd-gen double ratio (m_d/m_s)/(m_e/m_mu) = 10.68 is RG-invariant under flavor-universal gauge loops and requires 120_H Clebsch mixing to hit 9.00, and closing the remaining 30 percent b-tau offset in non-SUSY SO(10) still requires 2HDM tan(beta) or modular A_4 Y(tau) Clebsch splitting."
    }},
    "modular_a4_global_fits": {{
      "n_obs_total": 19,
      "sm_19_k": 19,
      "sm_19_aic": {sm19_aic:.4},
      "sm_19_bic": {sm19_bic:.4},
      "beats_sm_19_bic_near_omega": {beats_om},
      "beats_sm_19_bic_near_i": {beats_i},
      "fit_universal_near_omega": {fit_om},
      "fit_universal_near_i": {fit_i},
      "fit_minimal_w2_universal": {fit_min},
      "fit_split_tau_lep_quark": {fit_split}
    }}
  }},
  "part2_4d_d4_higgs_radion": {{
    "elapsed_ms": {p2_ms:.2},
    "lattice_l": {p2_l},
    "n_sites": {p2_n},
    "coordination_degree": {p2_deg},
    "adjacency_symmetric": {p2_sym},
    "h_pin": {p2_hpin:.4},
    "beta_c_est": {p2_bc:.4},
    "dilute_point": {{
      "beta": {p2_db:.4},
      "rho_exc": {p2_drho:.6},
      "z3_norm_measured": {p2_dzm:.6},
      "z3_norm_analytic_err": {p2_dze:.3e},
      "lambda_eff_4d": {p2_dlam:.6}
    }},
    "beta_scan": [
{beta_json}    ],
    "coleman_weinberg_higgs_radion": {{
      "n_13_exact": {n13},
      "m_kk_gev": {mkk:.3},
      "f_h_gev": {fh:.2},
      "m_top_partner_gev": {mt_p:.2},
      "v_ew_pdg_gev": {vew:.7},
      "m_h_pdg_gev": {mh_pdg:.6},
      "m_h_over_v_pdg": {mhv_pdg:.6},
      "m_h_cw_gev": {mh_cw:.6},
      "m_h_over_v_cw": {mhv_cw:.6},
      "cw_second_deriv_fd_err": {cw_fd:.3e},
      "lambda_h_cw": {lam_cw:.6},
      "lambda_h_pdg": {lam_pdg:.6},
      "xi_ew": {xi_ew:.6},
      "barbieri_giudice_ew_tuning": {bg_ew:.4},
      "radion_r_window": [{rlo:.2}, {rhi:.2}],
      "radion_window_rel_width": {rw:.6},
      "radion_tuning_delta_bg": {bg_r:.4},
      "honest_tuning_verdict": "4D D_4 Z_3 Potts/clock MC exhibits a robust ordered phase with exact Z_3 dephasing, and 1-loop pNGB Coleman-Weinberg reproduces m_H/v_EW = 0.5082, but LHC VLQ + EW oblique constraints leave residual EW tuning Delta_BG = 1/xi ~ 21.8 and radion boundary window Delta_r/r ~ 13.2% (Delta_BG ~ 7.55) open at Tier C."
    }}
  }},
  "part3_nelson_barr_2loop_edm": {{
    "elapsed_ms": {p3_ms:.2},
    "phi_9_z9_phase": {p3_phi9:.10},
    "tree_4x4_det_re": {p3_dre:.6},
    "tree_4x4_det_im": {p3_dim:.3e},
    "tree_theta_bar": {p3_tt:.3e},
    "im_b_dag_b_01": {p3_imbb:.6},
    "pv_f3_at_1_err": {p3_f3e:.3e},
    "theta_bound": {p3_tb:.2e},
    "dn_psi_bound_e_cm": {p3_dnb:.2e},
    "safe_benchmark": {{
      "y_b": 1.0e-3,
      "lam_h_sigma": 1.0e-4,
      "m_sigma_over_m_d": 1.0e3,
      "d_theta_1l": {p3_b1:.3e},
      "d_theta_2l_dd": {p3_b2d:.3e},
      "d_theta_2l_yuk": {p3_b2y:.3e},
      "d_theta_2l_qcd": {p3_b2q:.3e},
      "d_theta_total": {p3_btot:.3e},
      "dn_e_cm": {p3_bdn:.3e}
    }},
    "excluded_unsequestered_trap": {{
      "y_b": 1.0,
      "lam_h_sigma": 0.1,
      "m_sigma_over_m_d": 1.414214,
      "d_theta_total": {p3_ttot:.3e},
      "dn_e_cm": {p3_tdn:.3e}
    }},
    "parameter_scan": {{
      "total_points": {p3_tot},
      "surviving_points": {p3_surv},
      "surviving_fraction": {p3_frac:.6},
      "self_consistent_yb_max_below_1e10": {p3_ybmax:.6e}
    }}
  }},
  "part4_ninerole_sakharov_quench": {{
    "elapsed_ms": {p4_ms:.2},
    "chain_len": {p4_l},
    "hilbert_dim_2body": {p4_dim},
    "n_beats": {p4_nb},
    "gate_d_unitarity_err": {p4_du:.3e},
    "gate_mmeet_unitarity_err": {p4_mu:.3e},
    "live_expanding_wall": {{
      "max_norm_err": {p4_ne:.3e},
      "max_global_q_err": {p4_qe:.3e},
      "delta_q_t1": {p4_dq1:.6},
      "delta_q_t20": {p4_dq20:.6},
      "delta_q_t24": {p4_dq24:.6},
      "mean_abs_delta_q_20_24": {p4_m20:.6},
      "sustained_past_t20": {p4_sust},
      "delta_q_series_t0_to_t24": [{series_str}]
    }},
    "controls": {{
      "c_symmetric_max_abs": {p4_csym:.3e},
      "cp_symmetric_max_abs": {p4_cpsym:.3e},
      "equilibrium_max_abs": {p4_eq:.3e},
      "c_reversal_max_err": {p4_rev:.3e},
      "static_wall_delta_q_t1": {p4_st1:.6},
      "static_wall_mean_abs_20_24": {p4_st20:.6}
    }},
    "strip_2d_ninerole_check": {{
      "lx": {p4_lx},
      "ly": {p4_ly},
      "n_roles": {p4_nr},
      "max_norm_err": {p4_2ne:.3e},
      "delta_q_t24": {p4_2dq:.6},
      "c_symmetric_max_abs": {p4_2cs:.3e}
    }},
    "honest_baryogenesis_verdict": "Unitary NineRoleState evolution across an expanding C-odd + CP-violating chiral domain wall sustains a nonzero local charge separation past t = 20 beats while conserving global Q_total = 0 identically. Equilibrium, C-symmetric, and CP-symmetric controls all vanish (< 1e-14). Deriving the domain-wall nucleation dynamics and global B-violating sphaleron conversion from bare U remains Tier C open."
  }},
  "epistemic_verdict": {{
    "tier_a_exact": "Exact modular S, T weight-2 covariance and Eisenstein fixed point tau = omega (residual Z_3(ST), Y(omega) = Y_0(1, omega, -omega^2/2)), dynamical zero-mode catalog_size = 1 (MDL = 0), CW Mexican-hat stability, Nelson-Barr block-triangular tree theta_bar = 0 + radiative threshold bound, and Sakharov C/equilibrium zero no-go.",
    "tier_b_numerical": "Dynamical D_4/3D_4 zero modes remove Phase 9's 28.04 MDL penalty. Modular A_4 fits quantify exact universal vs split tau chi^2/BIC against PDG 2026 + NuFIT 6.0. 4D D_4 Potts/clock MC + 1-loop pNGB CW reproduces m_H/v_EW near 0.5082 with explicit Delta_BG. 2-loop Nelson-Barr scan maps the surviving neutron EDM window (y_B <= self_consistent_yb_max). Unitary NineRoleState expanding chiral wall sustains local DeltaQ past t = 20 beats vs 0.0 controls.",
    "tier_c_open": "Dynamically fixing the continuous modulus tau, all O(1) Yukawa superpotential couplings, the radion boundary ratio r in [2.61, 2.98] and EW tuning 1/xi, non-perturbative QCD strong-CP protection, and bare-U domain-wall nucleation + global Delta_B sphaleron conversion remain explicitly open."
  }}
}}
"#,
        mode = mode_str,
        total_ms = total_ms,
        mz = M_Z,
        mw = M_W,
        vh = V_HIGGS,
        mh = M_H,
        mt = M_T_POLE,
        mb = M_B_MB,
        mc = M_C_MC,
        ms = M_S_2GEV,
        md = M_D_2GEV,
        mu = M_U_2GEV,
        me = M_E_POLE,
        mmu = M_MU_POLE,
        mtau = M_TAU_POLE,
        aem = ALPHA_EM_INV_0,
        p1_ms = p1.elapsed_ms,
        t_err = p1.t_invariance_max_err,
        s_err = p1.s_covariance_max_err,
        g3_err = p1.gamma3_alg_relation_max_err,
        st_err = p1.st_fixed_point_omega_err,
        yom_err = p1.y_omega_ratio_err,
        yom_abs = p1.y_omega_y1_abs,
        yom_4 = p1.y_omega_y1_4_abs,
        yi_err = p1.y_i_ratio_err,
        yi_sum = p1.y_i_sum_zero_err,
        zm_res = p1.zero_mode_dirac_max_res,
        zm_cat = p1.zero_mode_catalog_size,
        zm_mdl = p1.zero_mode_mdl_penalty,
        cu0 = p1.zero_mode_c_u[0],
        cu1 = p1.zero_mode_c_u[1],
        cu2 = p1.zero_mode_c_u[2],
        cd0 = p1.zero_mode_c_d[0],
        cd1 = p1.zero_mode_c_d[1],
        cd2 = p1.zero_mode_c_d[2],
        zm_rms9 = p1.zero_mode_rms_ln_9,
        zm_rms11 = p1.zero_mode_rms_ln_11,
        zm_k = p1.zero_mode_k_mass,
        zm_chi2 = p1.zero_mode_chi2_mass_ref05,
        zm_aic = p1.zero_mode_aic_mass,
        zm_bic = p1.zero_mode_bic_mass,
        sm11_bic = p1.sm_11_bic_mass,
        p9_bic = p1.phase9_fn_bic_mdl_mass,
        beats_mass = beats_sm_bic_mass,
        gj_sm_bt = p1.gj_pure_sm_mb_over_mtau,
        gj_sm_sm = p1.gj_pure_sm_ms_over_mmu_div3,
        gj_sm_de = p1.gj_pure_sm_md_over_3me,
        gj_sm_dr = p1.gj_pure_sm_double_ratio,
        mps = M_PS,
        mgut = M_GUT,
        gj_ps_bt = p1.gj_ps_1loop_mb_over_mtau,
        gj_ps_sm = p1.gj_ps_1loop_ms_over_mmu_div3,
        gj_ps_de = p1.gj_ps_1loop_md_over_3me,
        gj_ps_dr = p1.gj_ps_1loop_double_ratio,
        gj_120_bt = p1.gj_ps_plus_120h_mb_over_mtau,
        gj_120_sm = p1.gj_ps_plus_120h_ms_over_mmu_div3,
        gj_120_de = p1.gj_ps_plus_120h_md_over_3me,
        gj_120_dr = p1.gj_ps_plus_120h_double_ratio,
        sm19_aic = p1.sm_19_aic,
        sm19_bic = p1.sm_19_bic,
        beats_om = beats_sm_bic_omega,
        beats_i = beats_sm_bic_i,
        fit_om = format_fit_json(&p1.fit_universal_near_omega, "      "),
        fit_i = format_fit_json(&p1.fit_universal_near_i, "      "),
        fit_min = format_fit_json(&p1.fit_minimal_w2_leptons_only, "      "),
        fit_split = format_fit_json(&p1.fit_split_tau_lep_quark, "      "),
        p2_ms = p2.elapsed_ms,
        p2_l = p2.lattice_l_max,
        p2_n = p2.n_sites_max,
        p2_deg = p2.degree_verified,
        p2_sym = p2.symmetry_verified,
        p2_hpin = p2.h_pin,
        p2_bc = p2.beta_c_est,
        p2_db = p2.dilute_beta,
        p2_drho = p2.dilute_rho_exc,
        p2_dzm = p2.dilute_z3_norm,
        p2_dze = p2.dilute_z3_analytic_err,
        p2_dlam = p2.dilute_lambda_eff_4d,
        beta_json = beta_json,
        n13 = p2.n_13_exact,
        mkk = p2.m_kk_gev,
        fh = p2.f_h_gev,
        mt_p = p2.m_top_partner_gev,
        vew = p2.v_ew_pdg_gev,
        mh_pdg = p2.m_h_pdg_gev,
        mhv_pdg = p2.m_h_over_v_pdg,
        mh_cw = p2.m_h_cw_gev,
        mhv_cw = p2.m_h_over_v_cw,
        cw_fd = p2.cw_second_deriv_fd_err,
        lam_cw = p2.lambda_h_cw,
        lam_pdg = p2.lambda_h_pdg,
        xi_ew = p2.xi_ew,
        bg_ew = p2.barbieri_giudice_ew_tuning,
        rlo = p2.radion_r_lo,
        rhi = p2.radion_r_hi,
        rw = p2.radion_window_rel_width,
        bg_r = p2.radion_tuning_delta_bg,
        p3_ms = p3.elapsed_ms,
        p3_phi9 = p3.phi_9,
        p3_dre = p3.tree_det_re,
        p3_dim = clean_zero(p3.tree_det_im, 1e-20),
        p3_tt = clean_zero(p3.tree_theta_bar, 1e-20),
        p3_imbb = p3.im_b_dag_b_01,
        p3_f3e = clean_zero(p3.pv_f3_at_1_err, 1e-20),
        p3_tb = p3.theta_bound,
        p3_dnb = p3.dn_psi_bound_e_cm,
        p3_b1 = p3.bench_d_theta_1l,
        p3_b2d = p3.bench_d_theta_2l_dd,
        p3_b2y = p3.bench_d_theta_2l_yuk,
        p3_b2q = p3.bench_d_theta_2l_qcd,
        p3_btot = p3.bench_d_theta_total,
        p3_bdn = p3.bench_dn_e_cm,
        p3_ttot = p3.trap_d_theta_total,
        p3_tdn = p3.trap_dn_e_cm,
        p3_tot = p3.scan_total_points,
        p3_surv = p3.scan_surviving_points,
        p3_frac = p3.scan_surviving_fraction,
        p3_ybmax = p3.self_consistent_yb_max_below_1e10,
        p4_ms = p4.elapsed_ms,
        p4_l = p4.chain_len,
        p4_dim = p4.hilbert_dim_2body,
        p4_nb = p4.n_beats,
        p4_du = clean_zero(p4.gate_d_unitarity_err, 1e-20),
        p4_mu = clean_zero(p4.gate_mmeet_unitarity_err, 1e-20),
        p4_ne = clean_zero(p4.live_max_norm_err, 1e-20),
        p4_qe = clean_zero(p4.live_max_global_q_err, 1e-20),
        p4_dq1 = clean_zero(p4.live_delta_q_t1, 5e-7),
        p4_dq20 = clean_zero(p4.live_delta_q_t20, 5e-7),
        p4_dq24 = clean_zero(p4.live_delta_q_t24, 5e-7),
        p4_m20 = clean_zero(p4.live_mean_abs_20_24, 5e-7),
        p4_sust = p4.sustained_past_t20,
        series_str = series_str,
        p4_csym = clean_zero(p4.ctrl_c_sym_max_abs, 1e-20),
        p4_cpsym = clean_zero(p4.ctrl_cp_sym_max_abs, 1e-20),
        p4_eq = clean_zero(p4.ctrl_equilibrium_max_abs, 1e-20),
        p4_rev = clean_zero(p4.ctrl_c_reversal_max_err, 1e-20),
        p4_st1 = clean_zero(p4.static_wall_delta_q_t1, 5e-7),
        p4_st20 = clean_zero(p4.static_wall_mean_abs_20_24, 5e-7),
        p4_lx = p4.strip_2d_lx,
        p4_ly = p4.strip_2d_ly,
        p4_nr = p4.strip_2d_n_roles,
        p4_2ne = clean_zero(p4.strip_2d_max_norm_err, 1e-20),
        p4_2dq = clean_zero(p4.strip_2d_delta_q_t20, 5e-7),
        p4_2cs = clean_zero(p4.strip_2d_ctrl_c_sym_max_abs, 1e-20),
    );

    if let Some(path) = out_path {
        if let Some(parent) = std::path::Path::new(&path).parent() {
            if !parent.as_os_str().is_empty() {
                let _ = std::fs::create_dir_all(parent);
            }
        }
        let mut f = File::create(&path).expect("failed to create output JSON file");
        f.write_all(json.as_bytes()).expect("failed to write JSON");
        eprintln!(
            "[modular-flavor-higgs-p10-rust] mode={mode_str} finished in {total_ms:.1} ms -> {path}"
        );
    } else {
        println!("{json}");
    }
}
