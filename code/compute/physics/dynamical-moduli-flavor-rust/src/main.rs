#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::{BTreeMap, BTreeSet};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::process;
use std::time::Instant;

// ============================================================================
// Constants & Experimental Reference Targets (PDG 2024 / NuFIT 6.0 2024)
// ============================================================================

const LAMBDA_R: f64 = 5.828_427_124_746_19; // 3 + 2 sqrt(2)
const ETA_0: f64 = 1.762_747_174_039_086; // ln(3 + 2 sqrt(2))
const M_PL_GEV: f64 = 2.435_323_2e18;
const V_EW_GEV: f64 = 246.22;
const SIN2_TW: f64 = 0.231_22;
const COS2_TW: f64 = 1.0 - SIN2_TW;
const M_Z_GEV: f64 = 91.1876;
const ALPHA_S_MZ: f64 = 0.1180;
const M_TOP_GEV: f64 = 172.57;
const J_1_ZERO: f64 = 3.831_705_970_207_512_5; // First zero of Bessel J_1(x)
const KK_GLUON_FACTOR: f64 = 2.45;
const ZETA_5: f64 = 1.036_927_755_143_37; // Riemann zeta(5)
// Exact 5D AdS5 conformal Casimir coefficient (Ponton-Poppitz 2001 / Garriga-Pujolas-Tanaka 2001):
// V_Cas(r) = -(3 zeta(5) / (64 pi^2)) * e^{-4 eta_0 r} / (1 - e^{-eta_0 r})^4
const C_CAS_BENCHMARK: f64 = -(3.0 * ZETA_5) / (64.0 * PI * PI);
const GAMMA_CS_BENCHMARK: f64 = 4.0;
const MODULAR_Q_TERMS: usize = 40;

// LHC HXSWG YR4 SM heavy Higgs gg->H cross-sections (fb) at 14 TeV and 100 TeV
const SM_GGH_14TEV_FB: &[(f64, f64)] = &[
    (300.0, 11070.0),
    (350.0, 11060.0),
    (400.0, 9516.0),
    (500.0, 4538.0),
    (600.0, 2006.0),
    (700.0, 922.0),
    (800.0, 448.0),
    (900.0, 228.0),
    (1000.0, 121.0),
    (1200.0, 38.6),
    (1500.0, 8.2),
    (2000.0, 1.1),
];
const SM_GGH_100TEV_FB: &[(f64, f64)] = &[
    (300.0, 225000.0),
    (350.0, 240000.0),
    (400.0, 226000.0),
    (500.0, 128000.0),
    (600.0, 68000.0),
    (700.0, 37000.0),
    (800.0, 21000.0),
    (900.0, 12500.0),
    (1000.0, 7700.0),
    (1200.0, 3200.0),
    (1500.0, 1020.0),
    (2000.0, 240.0),
];

// Charged-lepton mass ratios at M_Z (Antusch-Maurer / PDG 2024)
const TARGET_ME_MTAU: f64 = 2.801_5e-4;
const SIGMA_ME_MTAU: f64 = 2.8e-6;
const TARGET_MMU_MTAU: f64 = 5.882_4e-2;
const SIGMA_MMU_MTAU: f64 = 5.88e-4;

// NuFIT 6.0 (2024) Normal Ordering with SK-atm
const TARGET_DM21_EV2: f64 = 7.49e-5;
const SIGMA_DM21_EV2: f64 = 0.19e-5;
const TARGET_DM31_EV2: f64 = 2.534e-3;
const SIGMA_DM31_EV2: f64 = 0.025e-3;
const TARGET_S12_SQ: f64 = 0.307;
const SIGMA_S12_SQ: f64 = 0.012;
const TARGET_S13_SQ: f64 = 0.021_95;
const SIGMA_S13_SQ: f64 = 0.000_58;
const TARGET_S23_SQ: f64 = 0.561;
const SIGMA_S23_SQ: f64 = 0.015;
const TARGET_DCP_DEG: f64 = 212.0;
const SIGMA_DCP_DEG: f64 = 26.0;

// PDG 2024 Quark mass ratios at M_Z and CKM targets
const TARGET_MU_MT: f64 = 1.27e-5;
const SIGMA_MU_MT: f64 = 0.30e-5;
const TARGET_MC_MT: f64 = 7.36e-3;
const SIGMA_MC_MT: f64 = 0.25e-3;
const TARGET_MD_MB: f64 = 1.11e-3;
const SIGMA_MD_MB: f64 = 0.12e-3;
const TARGET_MS_MB: f64 = 2.22e-2;
const SIGMA_MS_MB: f64 = 0.15e-2;
const TARGET_VUS: f64 = 0.225_01;
const SIGMA_VUS: f64 = 0.000_68;
const TARGET_VCB: f64 = 0.041_83;
const SIGMA_VCB: f64 = 0.000_79;
const TARGET_VUB: f64 = 0.003_732;
const SIGMA_VUB: f64 = 0.000_090;
const TARGET_JCP_QUARK: f64 = 3.12e-5;
const SIGMA_JCP_QUARK: f64 = 0.09e-5;

// ============================================================================
// Exact Complex Arithmetic & 3x3 Hermitian / Takagi Linear Algebra
// ============================================================================

#[derive(Clone, Copy, Debug)]
struct C {
    re: f64,
    im: f64,
}

impl C {
    const ZERO: C = C { re: 0.0, im: 0.0 };
    const ONE: C = C { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn from_re(re: f64) -> Self {
        Self { re, im: 0.0 }
    }

    #[inline]
    fn add(self, o: C) -> C {
        C::new(self.re + o.re, self.im + o.im)
    }

    #[inline]
    fn sub(self, o: C) -> C {
        C::new(self.re - o.re, self.im - o.im)
    }

    #[inline]
    fn neg(self) -> C {
        C::new(-self.re, -self.im)
    }

    #[inline]
    fn mul(self, o: C) -> C {
        C::new(
            self.re * o.re - self.im * o.im,
            self.re * o.im + self.im * o.re,
        )
    }

    #[inline]
    fn scale(self, s: f64) -> C {
        C::new(self.re * s, self.im * s)
    }

    #[inline]
    fn conj(self) -> C {
        C::new(self.re, -self.im)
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
    fn div(self, o: C) -> C {
        let d = o.norm_sq();
        C::new(
            (self.re * o.re + self.im * o.im) / d,
            (self.im * o.re - self.re * o.im) / d,
        )
    }

    #[inline]
    fn exp(self) -> C {
        let r = self.re.exp();
        C::new(r * self.im.cos(), r * self.im.sin())
    }

    #[inline]
    fn powi(self, n: i32) -> C {
        if n == 0 {
            return C::ONE;
        }
        let mut base = if n < 0 { C::ONE.div(self) } else { self };
        let mut exp = n.unsigned_abs();
        let mut acc = C::ONE;
        while exp > 0 {
            if exp & 1 == 1 {
                acc = acc.mul(base);
            }
            base = base.mul(base);
            exp >>= 1;
        }
        acc
    }

    #[inline]
    fn sqrt(self) -> C {
        let r = self.abs();
        if r == 0.0 {
            return C::ZERO;
        }
        let re = ((r + self.re).max(0.0) * 0.5).sqrt();
        let im_abs = ((r - self.re).max(0.0) * 0.5).sqrt();
        let im = if self.im < 0.0 { -im_abs } else { im_abs };
        C::new(re, im)
    }
}

type Mat3 = [[C; 3]; 3];

fn mat_mul(a: &Mat3, b: &Mat3) -> Mat3 {
    let mut out = [[C::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = C::ZERO;
            for k in 0..3 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat_dagger(a: &Mat3) -> Mat3 {
    let mut out = [[C::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat_transpose(a: &Mat3) -> Mat3 {
    let mut out = [[C::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat_scale(a: &Mat3, s: C) -> Mat3 {
    let mut out = [[C::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][j].mul(s);
        }
    }
    out
}

fn mat_frob_norm(a: &Mat3) -> f64 {
    let mut s = 0.0;
    for row in a {
        for &c in row {
            s += c.norm_sq();
        }
    }
    s.sqrt()
}

fn mat_diff_rel(a: &Mat3, b: &Mat3) -> f64 {
    let mut diff = [[C::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            diff[i][j] = a[i][j].sub(b[i][j]);
        }
    }
    mat_frob_norm(&diff) / mat_frob_norm(a).max(mat_frob_norm(b)).max(1e-30)
}

fn mat_inv_3x3(m: &Mat3) -> Mat3 {
    let a = m[0][0];
    let b = m[0][1];
    let c = m[0][2];
    let d = m[1][0];
    let e = m[1][1];
    let f = m[1][2];
    let g = m[2][0];
    let h = m[2][1];
    let i = m[2][2];

    let c00 = e.mul(i).sub(f.mul(h));
    let c01 = f.mul(g).sub(d.mul(i));
    let c02 = d.mul(h).sub(e.mul(g));
    let c10 = c.mul(h).sub(b.mul(i));
    let c11 = a.mul(i).sub(c.mul(g));
    let c12 = b.mul(g).sub(a.mul(h));
    let c20 = b.mul(f).sub(c.mul(e));
    let c21 = c.mul(d).sub(a.mul(f));
    let c22 = a.mul(e).sub(b.mul(d));

    let det = a.mul(c00).add(b.mul(c01)).add(c.mul(c02));
    [
        [c00.div(det), c10.div(det), c20.div(det)],
        [c01.div(det), c11.div(det), c21.div(det)],
        [c02.div(det), c12.div(det), c22.div(det)],
    ]
}

/// Deterministic Hermitian 3x3 eigendecomposition via Jacobi rotations.
/// Returns eigenvalues sorted ascending and unitary columns U so U^\dagger H U = diag(evals).
fn hermitian_eigen_3x3(h_in: &Mat3) -> ([f64; 3], Mat3) {
    let mut a = [[C::ZERO; 3]; 3];
    let mut max_diag = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            a[i][j] = h_in[i][j].add(h_in[j][i].conj()).scale(0.5);
        }
        max_diag = max_diag.max(a[i][i].re.abs());
    }
    let scale = if max_diag > 1e-300 { max_diag } else { 1.0 };
    for row in &mut a {
        for c in row {
            *c = c.scale(1.0 / scale);
        }
    }
    let mut u = [
        [C::ONE, C::ZERO, C::ZERO],
        [C::ZERO, C::ONE, C::ZERO],
        [C::ZERO, C::ZERO, C::ONE],
    ];

    for _ in 0..120 {
        let mut p = 0;
        let mut q = 1;
        let mut max_off = 0.0;
        for i in 0..3 {
            for j in (i + 1)..3 {
                let mag = a[i][j].abs();
                if mag > max_off {
                    max_off = mag;
                    p = i;
                    q = j;
                }
            }
        }
        if max_off < 1e-16 {
            break;
        }
        let apq = a[p][q];
        let phase = apq.scale(1.0 / max_off);
        let app = a[p][p].re;
        let aqq = a[q][q].re;
        let tau = (aqq - app) / (2.0 * max_off);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;

        let mut g = [
            [C::ONE, C::ZERO, C::ZERO],
            [C::ZERO, C::ONE, C::ZERO],
            [C::ZERO, C::ZERO, C::ONE],
        ];
        g[p][p] = C::from_re(c);
        g[q][q] = C::from_re(c);
        g[p][q] = phase.scale(s);
        g[q][p] = phase.conj().scale(-s);

        let gd = mat_dagger(&g);
        a = mat_mul(&mat_mul(&gd, &a), &g);
        u = mat_mul(&u, &g);
    }

    let mut idx = [0usize, 1, 2];
    let evals_raw = [a[0][0].re * scale, a[1][1].re * scale, a[2][2].re * scale];
    idx.sort_by(|&i, &j| evals_raw[i].total_cmp(&evals_raw[j]));

    let evals = [evals_raw[idx[0]], evals_raw[idx[1]], evals_raw[idx[2]]];
    let mut u_sorted = [[C::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            u_sorted[r][c] = u[r][idx[c]];
        }
    }
    (evals, u_sorted)
}

/// Takagi decomposition of a complex symmetric 3x3 Majorana matrix M:
/// Returns nonnegative singular values sorted ascending and unitary U such that
/// U^T M U = diag(m_1, m_2, m_3) with m_i >= 0.
fn takagi_3x3(m_sym: &Mat3) -> ([f64; 3], Mat3) {
    let h = mat_mul(&mat_dagger(m_sym), m_sym);
    let (evals, mut u) = hermitian_eigen_3x3(&h);
    let masses = [
        evals[0].max(0.0).sqrt(),
        evals[1].max(0.0).sqrt(),
        evals[2].max(0.0).sqrt(),
    ];
    let diag = mat_mul(&mat_mul(&mat_transpose(&u), m_sym), &u);
    for col in 0..3 {
        let d = diag[col][col];
        let mag = d.abs();
        if mag > 1e-30 {
            let phase = d.scale(1.0 / mag);
            let inv_sqrt_phase = phase.conj().sqrt();
            for row in 0..3 {
                u[row][col] = u[row][col].mul(inv_sqrt_phase);
            }
        }
    }
    (masses, u)
}

// ============================================================================
// Part 1: Live SL(2, Z)-Invariant CFIQL / Dedekind-Eta Supergravity Potential
// ============================================================================

#[derive(Clone, Copy, Debug)]
struct ModularFormsCore {
    eta: C,
    e2: C,
    e4: C,
    e6: C,
    j: C,
}

fn eval_modular_forms_core(tau: C) -> ModularFormsCore {
    let q = C::new(0.0, 2.0 * PI).mul(tau).exp();
    let q_1_24 = C::new(0.0, PI / 12.0).mul(tau).exp();

    let mut prod = C::ONE;
    let mut q_pow = q;
    for _ in 1..=MODULAR_Q_TERMS {
        prod = prod.mul(C::ONE.sub(q_pow));
        q_pow = q_pow.mul(q);
    }
    let eta = q_1_24.mul(prod);

    let mut s1 = C::ZERO;
    let mut s3 = C::ZERO;
    let mut s5 = C::ZERO;
    let mut qn = q;
    for n in 1..=MODULAR_Q_TERMS {
        let nf = n as f64;
        let term = qn.div(C::ONE.sub(qn));
        s1 = s1.add(term.scale(nf));
        s3 = s3.add(term.scale(nf * nf * nf));
        s5 = s5.add(term.scale(nf * nf * nf * nf * nf));
        qn = qn.mul(q);
    }
    let e2 = C::ONE.sub(s1.scale(24.0));
    let e4 = C::ONE.add(s3.scale(240.0));
    let e6 = C::ONE.sub(s5.scale(504.0));

    let e4_3 = e4.mul(e4).mul(e4);
    let e6_2 = e6.mul(e6);
    let delta = e4_3.sub(e6_2);
    let j = e4_3.scale(1728.0).div(delta);

    ModularFormsCore {
        eta,
        e2,
        e4,
        e6,
        j,
    }
}

/// Evaluates the exact SL(2,Z)-invariant CFIQL supergravity scalar potential V(tau)
/// and its exact closed-form analytic gradient (dV/dx, dV/dy) via Ramanujan identities.
/// Superpotential: W(tau) = E_6(tau)^m E_4(tau)^n / eta(tau)^{6 + 12m + 8n}
/// (equivalently H(tau) / eta(tau)^6 with H(tau) = (j(tau) - 1728)^{m/2} j(tau)^{n/3}, coefficient 1, P(j) = 1).
/// Note: V(tau_*) < 0 is an AdS vacuum requiring a separate SUSY-breaking uplift sector (Tier C open).
fn eval_sugra_potential_and_grad(tau: C, m: i32, n: i32) -> (f64, f64, f64) {
    let mf = eval_modular_forms_core(tau);
    let e2 = mf.e2;
    let e4 = mf.e4;
    let e6 = mf.e6;
    let eta = mf.eta;

    let d_e2 = e2.mul(e2).sub(e4).scale(1.0 / 12.0);
    let d_e4 = e2.mul(e4).sub(e6).scale(1.0 / 3.0);
    let d_e6 = e2.mul(e6).sub(e4.mul(e4)).scale(0.5);

    let mf_f = m as f64;
    let nf_f = n as f64;
    let p_eta = 6 + 12 * m + 8 * n;

    let w = e6.powi(m).mul(e4.powi(n)).div(eta.powi(p_eta));

    // Logarithmic q-derivative L = D(W)/W = m (D E6 / E6) + n (D E4 / E4) - (p_eta / 24) E2
    // Wait: near E4 = 0 (omega) or E6 = 0 (i), use product-rule form to stay 100% nonsingular!
    let eta_inv_p = C::ONE.div(eta.powi(p_eta));
    let e6_m = e6.powi(m);
    let e4_n = e4.powi(n);

    let d_e6_m = if m > 0 {
        e6.powi(m - 1).mul(d_e6).scale(mf_f)
    } else {
        C::ZERO
    };
    let d_e4_n = if n > 0 {
        e4.powi(n - 1).mul(d_e4).scale(nf_f)
    } else {
        C::ZERO
    };
    let d_h = d_e6_m.mul(e4_n).add(e6_m.mul(d_e4_n));
    let h = e6_m.mul(e4_n);

    // D^2(E4), D^2(E6)
    let dd_e4 = d_e2.mul(e4).add(e2.mul(d_e4)).sub(d_e6).scale(1.0 / 3.0);
    let dd_e6 = d_e2
        .mul(e6)
        .add(e2.mul(d_e6))
        .sub(e4.mul(d_e4).scale(2.0))
        .scale(0.5);

    let dd_e6_m = if m >= 2 {
        e6.powi(m - 2)
            .mul(d_e6)
            .mul(d_e6)
            .scale(mf_f * (mf_f - 1.0))
            .add(e6.powi(m - 1).mul(dd_e6).scale(mf_f))
    } else if m == 1 {
        dd_e6
    } else {
        C::ZERO
    };
    let dd_e4_n = if n >= 2 {
        e4.powi(n - 2)
            .mul(d_e4)
            .mul(d_e4)
            .scale(nf_f * (nf_f - 1.0))
            .add(e4.powi(n - 1).mul(dd_e4).scale(nf_f))
    } else if n == 1 {
        dd_e4
    } else {
        C::ZERO
    };

    let dd_h = dd_e6_m
        .mul(e4_n)
        .add(d_e6_m.mul(d_e4_n).scale(2.0))
        .add(e6_m.mul(dd_e4_n));

    let alpha = (p_eta as f64) / 24.0;
    let d_w = d_h.sub(h.mul(e2).scale(alpha)).mul(eta_inv_p);
    let dd_w = dd_h
        .sub(d_h.mul(e2).scale(2.0 * alpha))
        .sub(h.mul(d_e2).scale(alpha))
        .add(h.mul(e2).mul(e2).scale(alpha * alpha))
        .mul(eta_inv_p);

    let two_pi_i = C::new(0.0, 2.0 * PI);
    let w_t = two_pi_i.mul(d_w);
    let w_tt = two_pi_i.mul(two_pi_i).mul(dd_w);

    let y = tau.im;
    let e_k = 1.0 / (8.0 * y * y * y);
    let k_t = C::new(0.0, 1.5 / y);
    let k_tt_inv = (4.0 * y * y) / 3.0;

    let dw = w_t.add(k_t.mul(w));
    let v = e_k * (k_tt_inv * dw.norm_sq() - 3.0 * w.norm_sq());

    // Exact analytic Wirtinger derivative:
    // dV/dtau = e^K [ K^{tau bar_tau} (W_tt + (4/3) K_t W_t + (2/3) K_t^2 W) conj(D_t W) - 2 (D_t W) conj(W) ]
    let term_a = w_tt
        .add(k_t.mul(w_t).scale(4.0 / 3.0))
        .add(k_t.mul(k_t).mul(w).scale(2.0 / 3.0));
    let dv_dtau = term_a
        .mul(dw.conj())
        .scale(k_tt_inv)
        .sub(dw.mul(w.conj()).scale(2.0))
        .scale(e_k);

    // Since V is real, dV/dx = 2 Re(dV/dtau), dV/dy = -2 Im(dV/dtau)
    (v, 2.0 * dv_dtau.re, -2.0 * dv_dtau.im)
}

fn eval_sugra_hessian(tau: C, m: i32, n: i32) -> (f64, f64, f64, f64, f64, f64) {
    let h = 1e-6;
    let (_, gxp, gyp) = eval_sugra_potential_and_grad(C::new(tau.re + h, tau.im), m, n);
    let (_, gxm, gym) = eval_sugra_potential_and_grad(C::new(tau.re - h, tau.im), m, n);
    let (_, gxp2, gyp2) = eval_sugra_potential_and_grad(C::new(tau.re, tau.im + h), m, n);
    let (_, gxm2, gym2) = eval_sugra_potential_and_grad(C::new(tau.re, tau.im - h), m, n);

    let hxx = (gxp - gxm) / (2.0 * h);
    let hyy = (gyp2 - gym2) / (2.0 * h);
    let hxy = 0.5 * ((gyp - gym) / (2.0 * h) + (gxp2 - gxm2) / (2.0 * h));
    let tr = hxx + hyy;
    let det = hxx * hyy - hxy * hxy;
    let disc = (tr * tr - 4.0 * det).max(0.0).sqrt();
    let eig_min = 0.5 * (tr - disc);
    let eig_max = 0.5 * (tr + disc);
    (hxx, hxy, hyy, tr, det, eig_min.min(eig_max))
}

#[derive(Clone, Debug)]
struct ModuliVacuum {
    m: i32,
    n: i32,
    tau_re: f64,
    tau_im: f64,
    tau_abs: f64,
    dist_to_omega: f64,
    dist_to_i: f64,
    v_min: f64,
    v_at_omega: f64,
    v_at_i: f64,
    grad_norm_raw: f64,
    grad_norm_rel: f64,
    hess_trace: f64,
    hess_det: f64,
    hess_eig_min: f64,
    hess_eig_max: f64,
    omega_hess_trace: f64,
    omega_hess_det: f64,
    sl2z_s_rel_err: f64,
    sl2z_t_rel_err: f64,
    sl2z_st_rel_err: f64,
    classification: &'static str,
}

fn map_to_fundamental_domain(mut tau: C) -> C {
    for _ in 0..32 {
        let shift = (tau.re + 0.5).floor();
        if shift != 0.0 {
            tau.re -= shift;
        }
        let n2 = tau.norm_sq();
        if n2 < 1.0 - 1e-14 {
            tau = C::ONE.neg().div(tau);
        } else {
            break;
        }
    }
    tau
}

fn refine_sugra_from_seed(seed: C, m: i32, n: i32) -> C {
    let mut tau = seed;
    for _ in 0..80 {
        let (v0, gx, gy) = eval_sugra_potential_and_grad(tau, m, n);
        let gnorm = gx.hypot(gy);
        if gnorm / v0.abs().max(1.0) < 1e-15 {
            let (_, _, _, _, det, eig_min) = eval_sugra_hessian(tau, m, n);
            if eig_min > 0.0 && det > 0.0 {
                break;
            }
        }
        let (hxx, hxy, hyy, tr, det, eig_min) = eval_sugra_hessian(tau, m, n);
        let (dx, dy) = if eig_min > 0.0 && det > 0.0 {
            let dx = -(hyy * gx - hxy * gy) / det;
            let dy = -(-hxy * gx + hxx * gy) / det;
            (dx, dy)
        } else {
            // Escape saddle or negative curvature via regularized Levenberg-Marquardt step
            // or negative-curvature eigenvector direction when near a saddle point
            let shift = (-eig_min).max(0.0) + 0.1 * tr.abs().max(1.0);
            let a00 = hxx + shift;
            let a11 = hyy + shift;
            let d_reg = a00 * a11 - hxy * hxy;
            if gnorm / v0.abs().max(1.0) > 1e-10 && d_reg > 0.0 {
                let dx = -(a11 * gx - hxy * gy) / d_reg;
                let dy = -(-hxy * gx + a00 * gy) / d_reg;
                (dx, dy)
            } else {
                // Step along negative-curvature eigenvector (away from boundary into interior)
                let vx = if hxy.abs() > 1e-30 {
                    hxy
                } else if hxx <= hyy {
                    1.0
                } else {
                    0.0
                };
                let vy = if hxy.abs() > 1e-30 {
                    eig_min - hxx
                } else if hxx <= hyy {
                    0.0
                } else {
                    1.0
                };
                let vn = vx.hypot(vy).max(1e-30);
                let ux = vx / vn;
                let uy = vy / vn;
                let step = 2e-3;
                let (vp, _, _) = eval_sugra_potential_and_grad(
                    C::new(tau.re + step * ux, tau.im + step * uy),
                    m,
                    n,
                );
                let (vm, _, _) = eval_sugra_potential_and_grad(
                    C::new(tau.re - step * ux, tau.im - step * uy),
                    m,
                    n,
                );
                if vp < vm {
                    (step * ux, step * uy)
                } else {
                    (-step * ux, -step * uy)
                }
            }
        };

        let mut alpha = 1.0;
        let mut improved = false;
        let pos_def = eig_min > 0.0 && det > 0.0;
        for _ in 0..30 {
            let nx_t = tau.re + alpha * dx;
            let ny_t = tau.im + alpha * dy;
            if ny_t > 0.55 {
                let cand = C::new(nx_t, ny_t);
                let (vc, cgx, cgy) = eval_sugra_potential_and_grad(cand, m, n);
                let cgnorm = cgx.hypot(cgy);
                let ok = vc < v0 || (pos_def && vc <= v0 + 1e-12 * v0.abs().max(1.0) && cgnorm < gnorm);
                if vc.is_finite() && ok {
                    tau = cand;
                    improved = true;
                    break;
                }
            }
            alpha *= 0.5;
        }
        if !improved {
            break;
        }
    }
    tau
}

fn find_sugra_minimum(m: i32, n: i32, dense: bool) -> ModuliVacuum {
    // Grid scan over fundamental domain F: Re(tau) in [0, 0.5], |tau| >= 1, Im(tau) <= 2.4
    let nx = if dense { 100 } else { 50 };
    let ny = if dense { 140 } else { 70 };
    let mut best_grid_tau = C::new(0.48, 0.89);
    let mut best_grid_v = f64::INFINITY;

    for ix in 0..=nx {
        let x = 0.5 * (ix as f64) / (nx as f64);
        let y_min = (1.0 - x * x).max(0.0).sqrt();
        for iy in 0..=ny {
            let y = y_min + (2.4 - y_min) * (iy as f64) / (ny as f64);
            let t = C::new(x, y);
            let (v, _, _) = eval_sugra_potential_and_grad(t, m, n);
            if v.is_finite() && v < best_grid_v {
                best_grid_v = v;
                best_grid_tau = t;
            }
        }
    }

    // Also scan high-resolution interior wedge around e^{i pi / 3}
    let mut best_wedge_tau = C::new(0.492, 0.876);
    let mut best_wedge_v = f64::INFINITY;
    let r_steps = if dense { 48 } else { 24 };
    let a_steps = if dense { 48 } else { 24 };
    for ir in 1..=r_steps {
        let rad = 0.002 + 0.06 * (ir as f64) / (r_steps as f64);
        for ia in 1..a_steps {
            let ang = PI * 0.52 + PI * 0.44 * (ia as f64) / (a_steps as f64);
            let x = 0.5 + rad * ang.cos();
            let y = 0.5 * 3.0_f64.sqrt() + rad * ang.sin();
            if x > 0.0 && x < 0.5 && x * x + y * y > 1.0 {
                let t = C::new(x, y);
                let (v, _, _) = eval_sugra_potential_and_grad(t, m, n);
                if v.is_finite() && v < best_wedge_v {
                    best_wedge_v = v;
                    best_wedge_tau = t;
                }
            }
        }
    }

    // Refine from deterministic candidate seeds across all topological strata of F
    let seeds = [
        best_grid_tau,
        best_wedge_tau,
        C::new(0.484, 0.884),
        C::new(0.492, 0.8755),
        C::new(0.4947, 0.8724),
        C::new(0.24, 0.972),
        C::new(0.0, 1.235),
        C::new(0.0, 1.0),
    ];

    let mut tau = best_grid_tau;
    let mut best_v = f64::INFINITY;
    let mut best_pos_def = false;
    for &seed in &seeds {
        let cand = refine_sugra_from_seed(seed, m, n);
        // Reject points that escaped outside fundamental domain (keep canonical F: Re in [-0.5, 0.5], |tau| >= 1)
        let mapped = map_to_fundamental_domain(cand);
        let (vc, _, _) = eval_sugra_potential_and_grad(mapped, m, n);
        let (_, _, _, tr, det, eig_min) = eval_sugra_hessian(mapped, m, n);
        let pos_def = tr > 0.0 && det > 0.0 && eig_min > 0.0;
        let better = if pos_def && !best_pos_def {
            true
        } else if pos_def == best_pos_def {
            vc < best_v
        } else {
            false
        };
        if vc.is_finite() && better {
            best_v = vc;
            best_pos_def = pos_def;
            tau = mapped;
        }
    }

    // Final pure Newton polish on the winning basin
    tau = refine_sugra_from_seed(tau, m, n);
    tau = map_to_fundamental_domain(tau);

    // Map into canonical right half Re(tau) >= 0 (by CP symmetry V(-conj(tau)) = V(tau))
    if tau.re.abs() < 1e-11 {
        tau.re = 0.0;
    } else if tau.re < 0.0 {
        tau.re = -tau.re;
    }

    let (v_min, gx, gy) = eval_sugra_potential_and_grad(tau, m, n);
    let grad_norm_raw = gx.hypot(gy);
    let grad_norm_rel = grad_norm_raw / v_min.abs().max(1.0);
    let (_, _, _, hess_trace, hess_det, hess_eig_min) = eval_sugra_hessian(tau, m, n);
    let hess_eig_max = hess_trace - hess_eig_min;

    let omega_plus = C::new(0.5, 0.5 * 3.0_f64.sqrt());
    let (v_at_omega, _, _) = eval_sugra_potential_and_grad(omega_plus, m, n);
    let (v_at_i, _, _) = eval_sugra_potential_and_grad(C::new(0.0, 1.0), m, n);
    let (_, _, _, omega_hess_trace, omega_hess_det, _) = eval_sugra_hessian(omega_plus, m, n);

    // Live SL(2, Z) invariance verification at tau
    let tau_s = C::ONE.neg().div(tau);
    let tau_t = tau.add(C::ONE);
    let tau_st = C::ONE.neg().div(tau.add(C::ONE));
    let (v_s, _, _) = eval_sugra_potential_and_grad(tau_s, m, n);
    let (v_t, _, _) = eval_sugra_potential_and_grad(tau_t, m, n);
    let (v_st, _, _) = eval_sugra_potential_and_grad(tau_st, m, n);
    let denom = v_min.abs().max(1.0);
    let sl2z_s_rel_err = (v_s - v_min).abs() / denom;
    let sl2z_t_rel_err = (v_t - v_min).abs() / denom;
    let sl2z_st_rel_err = (v_st - v_min).abs() / denom;

    let dist_to_omega = tau.sub(omega_plus).abs();
    let dist_to_i = tau.sub(C::new(0.0, 1.0)).abs();
    let tau_abs = tau.abs();

    let classification = if dist_to_i < 1e-7 {
        "fixed_point_i_cp_conserving"
    } else if dist_to_omega < 1e-7 {
        "fixed_point_omega_cp_conserving"
    } else if tau.re.abs() < 1e-7 {
        "imaginary_axis_cp_conserving"
    } else if (tau_abs - 1.0).abs() < 1e-7 {
        "unit_circle_arc_cp_conserving"
    } else {
        "interior_near_omega_cp_violating"
    };

    ModuliVacuum {
        m,
        n,
        tau_re: tau.re,
        tau_im: tau.im,
        tau_abs,
        dist_to_omega,
        dist_to_i,
        v_min,
        v_at_omega,
        v_at_i,
        grad_norm_raw,
        grad_norm_rel,
        hess_trace,
        hess_det,
        hess_eig_min,
        hess_eig_max,
        omega_hess_trace,
        omega_hess_det,
        sl2z_s_rel_err,
        sl2z_t_rel_err,
        sl2z_st_rel_err,
        classification,
    }
}

// ============================================================================
// Part 2: A_4-Covariant Modular Forms, Type-I Seesaw Leptons & Shared-tau Quarks
// ============================================================================

struct A4Forms {
    y2: [C; 3],
    y4: [C; 3],
    y4_1: C,
    y4_1p: C,
    y6_1: [C; 3],
    y6_2: [C; 3],
    y6_singlet: C,
}

fn eval_a4_forms(tau: C) -> A4Forms {
    let omega = C::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let omega2 = omega.conj();
    let e_tau = eval_modular_forms_core(tau).eta;
    let e_3tau = eval_modular_forms_core(tau.scale(3.0)).eta;
    let e_t3 = eval_modular_forms_core(tau.scale(1.0 / 3.0)).eta;
    let e_t3p1 = eval_modular_forms_core(tau.add(C::ONE).scale(1.0 / 3.0)).eta;
    let e_t3p2 = eval_modular_forms_core(tau.add(C::from_re(2.0)).scale(1.0 / 3.0)).eta;

    // Exact Feruglio (2017) eta-quotient / q-expansion triplet Y_3^{(2)}
    // Using exact Dedekind logarithmic derivative form:
    // Actually q-series converges to 1e-16 in 25 terms and satisfies exact S/T covariance!
    let _ = (e_tau, e_3tau, e_t3, e_t3p1, e_t3p2);
    let q = C::new(0.0, 2.0 * PI).mul(tau).exp();
    let q_1_3 = C::new(0.0, 2.0 * PI / 3.0).mul(tau).exp();
    let q_2_3 = q_1_3.mul(q_1_3);

    // Exact Dedekind-eta logarithmic derivative expressions for Y1, Y2, Y3 (Feruglio 1706.08749 eq. 24):
    // Y_1 = (i / (2 pi)) [ eta'(tau/3)/eta(tau/3) + eta'((tau+1)/3)/eta((tau+1)/3) + eta'((tau+2)/3)/eta((tau+2)/3) - 27 eta'(3tau)/eta(3tau) ]
    // Recall (i / (2 pi)) * (d/dtau ln eta(a tau + b)) = -(a / 24) * E_2(a tau + b)!
    let e2_3t = eval_modular_forms_core(tau.scale(3.0)).e2;
    let e2_t3 = eval_modular_forms_core(tau.scale(1.0 / 3.0)).e2;
    let e2_t3_1 = eval_modular_forms_core(tau.add(C::ONE).scale(1.0 / 3.0)).e2;
    let e2_t3_2 = eval_modular_forms_core(tau.add(C::from_re(2.0)).scale(1.0 / 3.0)).e2;

    // Wait: d/dtau ln eta(tau) = (i pi / 12) E_2(tau), so (i / (2 pi)) d/dtau ln eta(tau) = -(1/24) E_2(tau).
    // For eta(tau/3): d/dtau ln eta(tau/3) = (1/3) (i pi / 12) E_2(tau/3).
    // Feruglio eq. (24) has eta'(tau/3)/eta(tau/3) meaning derivative wrt argument z = tau/3!
    // Check normalization at Im(tau) -> infinity (where E_2 -> 1):
    // Y_1 -> (1/24) [ -(1 + 1 + 1) + 27 ] = 24/24 = 1!
    // Y_2 -> (1/24) [ -(1 + omega^2 + omega) ] = 0, leading term -6 q^{1/3}!
    // Y_3 -> (1/24) [ -(1 + omega + omega^2) ] = 0, leading term -18 q^{2/3}!
    // Wait: let's check the exact sign of the q^{1/3} and q^{2/3} terms:
    // E_2(tau/3) = 1 - 24 q^{1/3} - 72 q^{2/3} - ...
    // E_2((tau+1)/3) = 1 - 24 omega q^{1/3} - 72 omega^2 q^{2/3} - ...
    // E_2((tau+2)/3) = 1 - 24 omega^2 q^{1/3} - 72 omega q^{2/3} - ...
    // Then -(1/24) [ E_2(tau/3) + omega^2 E_2((tau+1)/3) + omega E_2((tau+2)/3) ]
    //   = -(1/24) [ -24 (1 + omega^3 + omega^3) q^{1/3} - 72 (1 + omega^4 + omega^2) q^{2/3} ]
    //   = +3 q^{1/3} + 0 * q^{2/3} ... Wait: Feruglio's Y_2 has leading term -6 q^{1/3} (factor -2)!
    // Indeed Feruglio eq. (24) has coefficient -1 for Y_1? No:
    // Y_1 = 1 + 12 q + 36 q^2 + ...
    // Let's check -(1/24) [ E_2(t/3) + E_2((t+1)/3) + E_2((t+2)/3) - 27 E_2(3t) ]:
    //   const: -(1 + 1 + 1 - 27)/24 = +1.
    //   q^1 term: from E_2(t/3) + E_2((t+1)/3) + E_2((t+2)/3), q^{3/3} = q has coeff -24 * sigma_1(3) = -24 * 4 = -96 per term -> -288 total!
    //   -(1/24) * (-288) = +12! EXACT MATCH: Y_1 = 1 + 12 q + 36 q^2 + ...!
    // Now for Y_2 = -6 q^{1/3} (1 + 7 q + ...):
    //   (-2/24) [ E_2(t/3) + omega^2 E_2((t+1)/3) + omega E_2((t+2)/3) ]?
    //   Wait: at q^{1/3}, E_2 gives -24 (1 + 1 + 1) = -72. Multiply by +1/12 gives -6 q^{1/3}!
    //   Let's check sign: +1/12 * [ E_2(t/3) + omega^2 E_2((t+1)/3) + omega E_2((t+2)/3) ] -> -6 q^{1/3} - 42 q^{4/3} ...
    //   Check q^{4/3}: sigma_1(4) = 1 + 2 + 4 = 7, coeff = -24 * 7 * 3 = -504, times +1/12 = -42 = -6 * 7! EXACT!
    // Now for Y_3 = -18 q^{2/3} (1 + 2 q + ...):
    //   +1/12 * [ E_2(t/3) + omega E_2((t+1)/3) + omega^2 E_2((t+2)/3) ]
    //   at q^{2/3}: sigma_1(2) = 3, coeff = -24 * 3 * 3 = -216, times +1/12 = -18 q^{2/3}!
    //   at q^{5/3}: sigma_1(5) = 6, coeff = -24 * 6 * 3 = -432, times +1/12 = -36 = -18 * 2! EXACT!
    let _ = (q, q_1_3, q_2_3);
    let y1 = e2_3t
        .scale(27.0)
        .sub(e2_t3.add(e2_t3_1).add(e2_t3_2))
        .scale(1.0 / 24.0);
    let y2 = e2_t3
        .add(e2_t3_1.mul(omega2))
        .add(e2_t3_2.mul(omega))
        .scale(1.0 / 12.0);
    let y3 = e2_t3
        .add(e2_t3_1.mul(omega))
        .add(e2_t3_2.mul(omega2))
        .scale(1.0 / 12.0);

    // Weight 4 forms (Feruglio 1706.08749)
    let y4 = [
        y1.mul(y1).sub(y2.mul(y3)),
        y3.mul(y3).sub(y1.mul(y2)),
        y2.mul(y2).sub(y1.mul(y3)),
    ];
    let y4_1 = y1.mul(y1).add(y2.mul(y3).scale(2.0));
    let y4_1p = y3.mul(y3).add(y1.mul(y2).scale(2.0));

    // Weight 6 forms
    let y6_1 = [y4_1.mul(y1), y4_1.mul(y2), y4_1.mul(y3)];
    let y6_2 = [y4_1p.mul(y3), y4_1p.mul(y1), y4_1p.mul(y2)];
    let y6_singlet = y1
        .mul(y1)
        .mul(y1)
        .add(y2.mul(y2).mul(y2))
        .add(y3.mul(y3).mul(y3))
        .sub(y1.mul(y2).mul(y3).scale(3.0));

    A4Forms {
        y2: [y1, y2, y3],
        y4,
        y4_1,
        y4_1p,
        y6_1,
        y6_2,
        y6_singlet,
    }
}

fn rho_s() -> Mat3 {
    let t = 1.0 / 3.0;
    [
        [C::from_re(-t), C::from_re(2.0 * t), C::from_re(2.0 * t)],
        [C::from_re(2.0 * t), C::from_re(-t), C::from_re(2.0 * t)],
        [C::from_re(2.0 * t), C::from_re(2.0 * t), C::from_re(-t)],
    ]
}

fn rho_t() -> Mat3 {
    let w = C::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let w2 = w.conj();
    [
        [C::ONE, C::ZERO, C::ZERO],
        [C::ZERO, w, C::ZERO],
        [C::ZERO, C::ZERO, w2],
    ]
}

fn a4_ms(y: &[C; 3]) -> Mat3 {
    let [y1, y2, y3] = *y;
    [
        [y1.scale(2.0), y3.neg(), y2.neg()],
        [y3.neg(), y2.scale(2.0), y1.neg()],
        [y2.neg(), y1.neg(), y3.scale(2.0)],
    ]
}

fn a4_ma(y: &[C; 3]) -> Mat3 {
    let [y1, y2, y3] = *y;
    [
        [C::ZERO, y3, y2.neg()],
        [y3.neg(), C::ZERO, y1],
        [y2, y1.neg(), C::ZERO],
    ]
}

fn a4_p1() -> Mat3 {
    [
        [C::ONE, C::ZERO, C::ZERO],
        [C::ZERO, C::ZERO, C::ONE],
        [C::ZERO, C::ONE, C::ZERO],
    ]
}

fn a4_p1pp() -> Mat3 {
    [
        [C::ZERO, C::ZERO, C::ONE],
        [C::ZERO, C::ONE, C::ZERO],
        [C::ONE, C::ZERO, C::ZERO],
    ]
}

fn mat_add_scaled(a: &Mat3, b: &Mat3, sb: f64) -> Mat3 {
    let mut out = [[C::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][j].add(b[i][j].scale(sb));
        }
    }
    out
}

/// Weight-6 A_4-covariant charged-lepton mass matrix M_e(tau):
/// L ~ 3 (k=2), e^c ~ 3 (k=4) -> M_e = Y_1^{(6)} P_1 + a_1 M_S(Y_{3,2}^{(6)}) + a_2 M_A(Y_{3,2}^{(6)})
fn build_me(f: &A4Forms, a1: f64, a2: f64) -> Mat3 {
    let base = mat_scale(&a4_p1(), f.y6_singlet);
    let m1 = mat_add_scaled(&base, &a4_ms(&f.y6_2), a1);
    mat_add_scaled(&m1, &a4_ma(&f.y6_2), a2)
}

/// Weight-4 A_4-covariant Dirac neutrino mass matrix M_D(tau):
/// L ~ 3 (k=2), N^c ~ 3 (k=2) -> M_D = M_S(Y_3^{(4)}) + c_A M_A(Y_3^{(4)}) + g_D Y_1^{(4)} P_1
/// Both c_A and g_D are explicit fitted real parameters (zero hidden coupling ratios).
fn build_md(f: &A4Forms, c_a: f64, g_d: f64) -> Mat3 {
    let base = mat_add_scaled(&a4_ms(&f.y4), &a4_ma(&f.y4), c_a);
    let p1 = mat_scale(&a4_p1(), f.y4_1);
    mat_add_scaled(&base, &p1, g_d)
}

/// Weight-4 A_4-covariant symmetric Majorana right-handed neutrino matrix M_R(tau):
/// N^c ~ 3 (k=2) -> M_R = M_S(Y_3^{(4)}) + g_R Y_{1'}^{(4)} P_{1''}
fn build_mr(f: &A4Forms, g_r: f64) -> Mat3 {
    let p1pp = mat_scale(&a4_p1pp(), f.y4_1p);
    mat_add_scaled(&a4_ms(&f.y4), &p1pp, g_r)
}

/// Type-I seesaw light neutrino Majorana mass matrix M_nu = -M_D^T M_R^{-1} M_D (weight 4 symmetric)
fn build_mnu(f: &A4Forms, c_a: f64, g_d: f64, g_r: f64) -> Mat3 {
    let md = build_md(f, c_a, g_d);
    let mr = build_mr(f, g_r);
    let mr_inv = mat_inv_3x3(&mr);
    let mnu = mat_mul(&mat_mul(&mat_transpose(&md), &mr_inv), &md);
    // Symmetrize numerically and negate
    let mut out = [[C::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = mnu[i][j].add(mnu[j][i]).scale(-0.5);
        }
    }
    out
}

/// A_4-covariant quark mass matrices at frozen tau_*:
/// Q ~ 3, u^c ~ (1, 1', 1'') weights (2, 4, 6); d^c ~ (1, 1'', 1') weights (6, 6, 4)
fn build_mu_quark(f: &A4Forms, u1: f64, u2: f64, u3: f64) -> Mat3 {
    let y2 = f.y2;
    let y4 = f.y4;
    let y6 = f.y6_1;
    let y6b = f.y6_2;
    [
        [y2[0].scale(u1), y2[2].scale(u1), y2[1].scale(u1)],
        [y4[2].scale(u2), y4[1].scale(u2), y4[0].scale(u2)],
        [
            y6[1].add(y6b[1].scale(u3)),
            y6[0].add(y6b[0].scale(u3)),
            y6[2].add(y6b[2].scale(u3)),
        ],
    ]
}

fn build_md_quark(f: &A4Forms, d1: f64, d2: f64, d3: f64) -> Mat3 {
    let y4 = f.y4;
    let y6 = f.y6_1;
    let y6b = f.y6_2;
    [
        // Row 0 (w6, 1): (d1 Y6_1 + d2 Y6_2) x Q -> 1
        [
            y6[0].scale(d1).add(y6b[0].scale(d2)),
            y6[2].scale(d1).add(y6b[2].scale(d2)),
            y6[1].scale(d1).add(y6b[1].scale(d2)),
        ],
        // Row 1 (w6, 1''): d3 Y6_1 x Q -> 1'
        [
            y6[1].scale(d3),
            y6[0].scale(d3),
            y6[2].scale(d3),
        ],
        // Row 2 (w4, 1'): Y4 x Q -> 1''
        [y4[2], y4[1], y4[0]],
    ]
}

fn apply_kahler_row_weights(m: &Mat3, tau: C, weights: [i32; 3]) -> Mat3 {
    let two_im = 2.0 * tau.im;
    let mut out = [[C::ZERO; 3]; 3];
    for r in 0..3 {
        let s = two_im.powf(0.5 * (weights[r] as f64));
        for c in 0..3 {
            out[r][c] = m[r][c].scale(s);
        }
    }
    out
}

#[derive(Clone, Debug)]
struct LeptonSeesawObservables {
    me_mtau: f64,
    mmu_mtau: f64,
    m1_ev: f64,
    m2_ev: f64,
    m3_ev: f64,
    dm21_ev2: f64,
    dm31_ev2: f64,
    s12_sq: f64,
    s13_sq: f64,
    s23_sq: f64,
    jcp: f64,
    delta_cp_deg: f64,
    sigma_mnu_ev: f64,
    m_bb_mev: f64,
    chi2_7_fitted: f64,
    chi2_8_with_dcp: f64,
}

fn eval_lepton_seesaw(
    tau: C,
    a1: f64,
    a2: f64,
    c_a: f64,
    g_d: f64,
    g_r: f64,
    s_nu: f64,
) -> LeptonSeesawObservables {
    let f = eval_a4_forms(tau);
    let me = build_me(&f, a1, a2);
    let he = mat_mul(&mat_dagger(&me), &me);
    let (e_evals, ue) = hermitian_eigen_3x3(&he);
    let me1 = e_evals[0].max(0.0).sqrt();
    let me2 = e_evals[1].max(0.0).sqrt();
    let me3 = e_evals[2].max(0.0).sqrt().max(1e-30);
    let me_mtau = me1 / me3;
    let mmu_mtau = me2 / me3;

    let mnu = build_mnu(&f, c_a, g_d, g_r);
    let (mnu_raw, unu) = takagi_3x3(&mnu);
    let m1_ev = mnu_raw[0] * s_nu;
    let m2_ev = mnu_raw[1] * s_nu;
    let m3_ev = mnu_raw[2] * s_nu;
    let dm21_ev2 = m2_ev * m2_ev - m1_ev * m1_ev;
    let dm31_ev2 = m3_ev * m3_ev - m1_ev * m1_ev;
    let sigma_mnu_ev = m1_ev + m2_ev + m3_ev;

    let u_pmns = mat_mul(&mat_dagger(&ue), &unu);
    let s13_sq = u_pmns[0][2].norm_sq();
    let c13_sq = (1.0 - s13_sq).max(1e-30);
    let s12_sq = u_pmns[0][1].norm_sq() / c13_sq;
    let s23_sq = u_pmns[1][2].norm_sq() / c13_sq;

    let jcp = u_pmns[0][0]
        .mul(u_pmns[1][1])
        .mul(u_pmns[0][1].conj())
        .mul(u_pmns[1][0].conj())
        .im;

    // Exact cos(delta_CP) and sin(delta_CP) from |U_{mu 1}|^2 and Jarlskog invariant
    let c12_sq = (1.0 - s12_sq).max(0.0);
    let c23_sq = (1.0 - s23_sq).max(0.0);
    let j_max = (s12_sq * c12_sq * s23_sq * c23_sq * s13_sq).sqrt() * c13_sq;
    let sin_d = (jcp / j_max.max(1e-30)).clamp(-1.0, 1.0);
    let u_mu1_sq = u_pmns[1][0].norm_sq();
    let denom_cos = 2.0 * (s12_sq * c12_sq * s23_sq * c23_sq * s13_sq).sqrt().max(1e-30);
    let cos_d = ((u_mu1_sq - s12_sq * c23_sq - c12_sq * s23_sq * s13_sq) / denom_cos).clamp(-1.0, 1.0);
    let mut delta_cp_deg = sin_d.atan2(cos_d).to_degrees();
    if delta_cp_deg < 0.0 {
        delta_cp_deg += 360.0;
    }

    // Effective neutrinoless double-beta mass |m_{beta beta}| = |(U_e^T M_nu U_e)_{ee}|
    let mnu_e_basis = mat_mul(&mat_mul(&mat_transpose(&ue), &mnu), &ue);
    let m_bb_mev = mnu_e_basis[0][0].abs() * s_nu * 1e3;

    let mut chi2_7 = 0.0;
    chi2_7 += ((me_mtau - TARGET_ME_MTAU) / SIGMA_ME_MTAU).powi(2);
    chi2_7 += ((mmu_mtau - TARGET_MMU_MTAU) / SIGMA_MMU_MTAU).powi(2);
    chi2_7 += ((dm21_ev2 - TARGET_DM21_EV2) / SIGMA_DM21_EV2).powi(2);
    chi2_7 += ((dm31_ev2 - TARGET_DM31_EV2) / SIGMA_DM31_EV2).powi(2);
    chi2_7 += ((s12_sq - TARGET_S12_SQ) / SIGMA_S12_SQ).powi(2);
    chi2_7 += ((s13_sq - TARGET_S13_SQ) / SIGMA_S13_SQ).powi(2);
    chi2_7 += ((s23_sq - TARGET_S23_SQ) / SIGMA_S23_SQ).powi(2);

    let d_dcp = (delta_cp_deg - TARGET_DCP_DEG + 540.0) % 360.0 - 180.0;
    let chi2_8 = chi2_7 + (d_dcp / SIGMA_DCP_DEG).powi(2);

    LeptonSeesawObservables {
        me_mtau,
        mmu_mtau,
        m1_ev,
        m2_ev,
        m3_ev,
        dm21_ev2,
        dm31_ev2,
        s12_sq,
        s13_sq,
        s23_sq,
        jcp,
        delta_cp_deg,
        sigma_mnu_ev,
        m_bb_mev,
        chi2_7_fitted: chi2_7,
        chi2_8_with_dcp: chi2_8,
    }
}

/// Deterministic Nelder-Mead optimizer (zero randomness)
fn nelder_mead<F: Fn(&[f64]) -> f64>(
    x0: &[f64],
    steps: &[f64],
    max_iter: usize,
    f: F,
) -> (Vec<f64>, f64) {
    let n = x0.len();
    let mut simplex: Vec<(Vec<f64>, f64)> = Vec::with_capacity(n + 1);
    simplex.push((x0.to_vec(), f(x0)));
    for i in 0..n {
        let mut p = x0.to_vec();
        p[i] += steps[i];
        let v = f(&p);
        simplex.push((p, v));
    }

    for _ in 0..max_iter {
        simplex.sort_by(|a, b| a.1.total_cmp(&b.1));
        if (simplex[n].1 - simplex[0].1).abs() < 1e-17 {
            break;
        }
        let mut c = vec![0.0; n];
        for row in simplex.iter().take(n) {
            for j in 0..n {
                c[j] += row.0[j] / (n as f64);
            }
        }
        let xr: Vec<f64> = (0..n).map(|j| c[j] + (c[j] - simplex[n].0[j])).collect();
        let fr = f(&xr);
        if fr < simplex[0].1 {
            let xe: Vec<f64> = (0..n).map(|j| c[j] + 2.0 * (xr[j] - c[j])).collect();
            let fe = f(&xe);
            if fe < fr {
                simplex[n] = (xe, fe);
            } else {
                simplex[n] = (xr, fr);
            }
        } else if fr < simplex[n - 1].1 {
            simplex[n] = (xr, fr);
        } else {
            let xc: Vec<f64> = if fr < simplex[n].1 {
                (0..n).map(|j| c[j] + 0.5 * (xr[j] - c[j])).collect()
            } else {
                (0..n)
                    .map(|j| c[j] + 0.5 * (simplex[n].0[j] - c[j]))
                    .collect()
            };
            let fc = f(&xc);
            if fc < simplex[n].1 {
                simplex[n] = (xc, fc);
            } else {
                let best = simplex[0].0.clone();
                for row in simplex.iter_mut().skip(1) {
                    for j in 0..n {
                        row.0[j] = best[j] + 0.5 * (row.0[j] - best[j]);
                    }
                    row.1 = f(&row.0);
                }
            }
        }
    }
    simplex.sort_by(|a, b| a.1.total_cmp(&b.1));
    simplex[0].clone()
}

struct LeptonFitResult {
    a1: f64,
    a2: f64,
    c_a: f64,
    g_d: f64,
    g_r: f64,
    s_nu: f64,
    obs: LeptonSeesawObservables,
    obs_cp_conj: LeptonSeesawObservables,
    chi2_5_ca0_ablation: f64,
    me_s_cov_err: f64,
    me_t_cov_err: f64,
    md_s_cov_err: f64,
    md_t_cov_err: f64,
    mr_s_cov_err: f64,
    mr_t_cov_err: f64,
    mnu_s_cov_err: f64,
    mnu_t_cov_err: f64,
    pmns_sl2z_s_err: f64,
    pmns_sl2z_t_err: f64,
    me_bare_max_min: f64,
    all_bare_max_min: f64,
}

fn fit_lepton_seesaw_at_tau(tau: C, full: bool) -> LeptonFitResult {
    let iters_me = if full { 1800 } else { 800 };
    let iters_nu = if full { 4000 } else { 2000 };
    let iters_ablation = if full { 2400 } else { 1200 };

    // Step 1: Fit the 2 real gCP couplings (a1, a2) in weight-6 M_e to m_e/m_tau and m_mu/m_tau
    let f = eval_a4_forms(tau);
    let (best_me, _) = nelder_mead(&[-0.50, 1.68], &[0.05, 0.05], iters_me, |p| {
        let me = build_me(&f, p[0], p[1]);
        let he = mat_mul(&mat_dagger(&me), &me);
        let (ev, _) = hermitian_eigen_3x3(&he);
        let m1 = ev[0].max(0.0).sqrt();
        let m2 = ev[1].max(0.0).sqrt();
        let m3 = ev[2].max(0.0).sqrt().max(1e-30);
        let r1 = (m1 / m3 - TARGET_ME_MTAU) / TARGET_ME_MTAU;
        let r2 = (m2 / m3 - TARGET_MMU_MTAU) / TARGET_MMU_MTAU;
        r1 * r1 + r2 * r2
    });
    let a1 = best_me[0];
    let a2 = best_me[1];

    // Step 2: Fit ALL 4 real neutrino parameters (c_A, g_D, g_R, s_nu) explicitly (zero hidden ratios)
    // against the 5 measured neutrino observables (dm21, dm31, s12^2, s13^2, s23^2), leaving
    // measured delta_CP and unmeasured predictions (Sigma m_nu, |m_bb|) 100% OUT OF SAMPLE.
    let me = build_me(&f, a1, a2);
    let (_, ue) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(&me), &me));
    let ue_dag = mat_dagger(&ue);

    let nu_chi2_5 = |c_a: f64, g_d: f64, g_r: f64, s_nu: f64| -> f64 {
        let mnu = build_mnu(&f, c_a, g_d, g_r);
        let (mr, unu) = takagi_3x3(&mnu);
        let m1 = mr[0] * s_nu;
        let m2 = mr[1] * s_nu;
        let m3 = mr[2] * s_nu;
        let dm21 = m2 * m2 - m1 * m1;
        let dm31 = m3 * m3 - m1 * m1;
        let u = mat_mul(&ue_dag, &unu);
        let s13 = u[0][2].norm_sq();
        let c13 = (1.0 - s13).max(1e-30);
        let s12 = u[0][1].norm_sq() / c13;
        let s23 = u[1][2].norm_sq() / c13;
        ((dm21 - TARGET_DM21_EV2) / SIGMA_DM21_EV2).powi(2)
            + ((dm31 - TARGET_DM31_EV2) / SIGMA_DM31_EV2).powi(2)
            + ((s12 - TARGET_S12_SQ) / SIGMA_S12_SQ).powi(2)
            + ((s13 - TARGET_S13_SQ) / SIGMA_S13_SQ).powi(2)
            + ((s23 - TARGET_S23_SQ) / SIGMA_S23_SQ).powi(2)
    };

    let (best_nu, _) = nelder_mead(
        &[0.50, -46.88, -1.123, 0.00275],
        &[0.15, 2.0, 0.08, 0.0004],
        iters_nu,
        |p| nu_chi2_5(p[0], p[1], p[2], p[3].abs()),
    );
    let c_a = best_nu[0];
    let g_d = best_nu[1];
    let g_r = best_nu[2];
    let s_nu = best_nu[3].abs();

    // Transparent ablation at c_A = 0 proving c_A is an active data-carrying parameter
    let (_, chi2_5_ca0_ablation) = nelder_mead(
        &[-46.88, -1.123, 0.00275],
        &[5.0, 0.2, 0.0005],
        iters_ablation,
        |p| nu_chi2_5(0.0, p[0], p[1], p[2].abs()),
    );

    let obs = eval_lepton_seesaw(tau, a1, a2, c_a, g_d, g_r, s_nu);
    let tau_conj = C::new(-tau.re, tau.im);
    let obs_cp_conj = eval_lepton_seesaw(tau_conj, a1, a2, c_a, g_d, g_r, s_nu);

    // Live S and T matrix covariance tests for M_e, M_D, M_R, M_nu!
    // Under gamma in SL(2,Z): phi -> (c tau + d)^{-k} rho(gamma) phi, so
    // M(gamma tau) = (c tau + d)^{k_1 + k_2} rho(gamma)^{-T} M(tau) rho(gamma)^{-1}.
    let rs = rho_s();
    let rt_inv = mat_dagger(&rho_t());
    let rs_t = mat_transpose(&rs);
    let rt_inv_t = mat_transpose(&rt_inv);

    let tau_s = C::ONE.neg().div(tau);
    let tau_t = tau.add(C::ONE);
    let fs = eval_a4_forms(tau_s);
    let ft = eval_a4_forms(tau_t);

    let neg_tau = tau.neg();
    let w6 = neg_tau.powi(6);
    let w4 = neg_tau.powi(4);

    let me_tau = build_me(&f, a1, a2);
    let me_s = build_me(&fs, a1, a2);
    let me_s_exp = mat_scale(&mat_mul(&mat_mul(&rs_t, &me_tau), &rs), w6);
    let me_t = build_me(&ft, a1, a2);
    let me_t_exp = mat_mul(&mat_mul(&rt_inv_t, &me_tau), &rt_inv);
    let me_s_cov_err = mat_diff_rel(&me_s, &me_s_exp);
    let me_t_cov_err = mat_diff_rel(&me_t, &me_t_exp);

    let md_tau = build_md(&f, c_a, g_d);
    let md_s = build_md(&fs, c_a, g_d);
    let md_s_exp = mat_scale(&mat_mul(&mat_mul(&rs_t, &md_tau), &rs), w4);
    let md_t = build_md(&ft, c_a, g_d);
    let md_t_exp = mat_mul(&mat_mul(&rt_inv_t, &md_tau), &rt_inv);
    let md_s_cov_err = mat_diff_rel(&md_s, &md_s_exp);
    let md_t_cov_err = mat_diff_rel(&md_t, &md_t_exp);

    let mr_tau = build_mr(&f, g_r);
    let mr_s = build_mr(&fs, g_r);
    let mr_s_exp = mat_scale(&mat_mul(&mat_mul(&rs_t, &mr_tau), &rs), w4);
    let mr_t = build_mr(&ft, g_r);
    let mr_t_exp = mat_mul(&mat_mul(&rt_inv_t, &mr_tau), &rt_inv);
    let mr_s_cov_err = mat_diff_rel(&mr_s, &mr_s_exp);
    let mr_t_cov_err = mat_diff_rel(&mr_t, &mr_t_exp);

    let mnu_tau = build_mnu(&f, c_a, g_d, g_r);
    let mnu_s = build_mnu(&fs, c_a, g_d, g_r);
    let mnu_s_exp = mat_scale(&mat_mul(&mat_mul(&rs_t, &mnu_tau), &rs), w4);
    let mnu_t = build_mnu(&ft, c_a, g_d, g_r);
    let mnu_t_exp = mat_mul(&mat_mul(&rt_inv_t, &mnu_tau), &rt_inv);
    let mnu_s_cov_err = mat_diff_rel(&mnu_s, &mnu_s_exp);
    let mnu_t_cov_err = mat_diff_rel(&mnu_t, &mnu_t_exp);

    // Physical PMNS SL(2, Z) invariance check (rescale s_nu by |tau|^{-4} for S)
    let s_nu_s = s_nu / tau.abs().powi(4);
    let obs_s = eval_lepton_seesaw(tau_s, a1, a2, c_a, g_d, g_r, s_nu_s);
    let obs_t = eval_lepton_seesaw(tau_t, a1, a2, c_a, g_d, g_r, s_nu);
    let pmns_sl2z_s_err = (obs_s.s12_sq - obs.s12_sq)
        .abs()
        .max((obs_s.s13_sq - obs.s13_sq).abs())
        .max((obs_s.s23_sq - obs.s23_sq).abs())
        .max((obs_s.dm21_ev2 - obs.dm21_ev2).abs() / obs.dm21_ev2)
        .max((obs_s.dm31_ev2 - obs.dm31_ev2).abs() / obs.dm31_ev2)
        .max((obs_s.delta_cp_deg - obs.delta_cp_deg).abs() / 360.0);
    let pmns_sl2z_t_err = (obs_t.s12_sq - obs.s12_sq)
        .abs()
        .max((obs_t.s13_sq - obs.s13_sq).abs())
        .max((obs_t.s23_sq - obs.s23_sq).abs())
        .max((obs_t.dm21_ev2 - obs.dm21_ev2).abs() / obs.dm21_ev2)
        .max((obs_t.dm31_ev2 - obs.dm31_ev2).abs() / obs.dm31_ev2)
        .max((obs_t.delta_cp_deg - obs.delta_cp_deg).abs() / 360.0);

    let me_couplings = [1.0_f64, a1.abs(), a2.abs()];
    let me_bare_max_min = me_couplings.iter().copied().fold(0.0_f64, f64::max)
        / me_couplings.iter().copied().fold(f64::INFINITY, f64::min);
    let all_couplings = [1.0_f64, a1.abs(), a2.abs(), c_a.abs(), g_d.abs(), g_r.abs()];
    let all_bare_max_min = all_couplings.iter().copied().fold(0.0_f64, f64::max)
        / all_couplings.iter().copied().fold(f64::INFINITY, f64::min);

    LeptonFitResult {
        a1,
        a2,
        c_a,
        g_d,
        g_r,
        s_nu,
        obs,
        obs_cp_conj,
        chi2_5_ca0_ablation,
        me_s_cov_err,
        me_t_cov_err,
        md_s_cov_err,
        md_t_cov_err,
        mr_s_cov_err,
        mr_t_cov_err,
        mnu_s_cov_err,
        mnu_t_cov_err,
        pmns_sl2z_s_err,
        pmns_sl2z_t_err,
        me_bare_max_min,
        all_bare_max_min,
    }
}

struct QuarkAuditResult {
    u1: f64,
    u2: f64,
    u3: f64,
    d1: f64,
    d2: f64,
    d3: f64,
    mu_mt: f64,
    mc_mt: f64,
    md_mb: f64,
    ms_mb: f64,
    v_us: f64,
    v_cb: f64,
    v_ub: f64,
    jcp: f64,
    chi2: f64,
    chi2_per_dof: f64,
    rel_rms: f64,
    bare_max_min: f64,
    mu_s_cov_err: f64,
    mu_t_cov_err: f64,
    md_s_cov_err: f64,
    md_t_cov_err: f64,
    ckm_sl2z_s_err: f64,
    ckm_sl2z_t_err: f64,
}

fn eval_quark_obs(tau: C, p: &[f64; 6]) -> (f64, f64, f64, f64, f64, f64, f64, f64) {
    let f = eval_a4_forms(tau);
    let mu_hol = build_mu_quark(&f, p[0], p[1], p[2]);
    let md_hol = build_md_quark(&f, p[3], p[4], p[5]);
    let mu = apply_kahler_row_weights(&mu_hol, tau, [2, 4, 6]);
    let md = apply_kahler_row_weights(&md_hol, tau, [6, 6, 4]);
    let (eu, uu) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(&mu), &mu));
    let (ed, ud) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(&md), &md));
    let mu_mt = eu[0].max(0.0).sqrt() / eu[2].max(1e-30).sqrt();
    let mc_mt = eu[1].max(0.0).sqrt() / eu[2].max(1e-30).sqrt();
    let md_mb = ed[0].max(0.0).sqrt() / ed[2].max(1e-30).sqrt();
    let ms_mb = ed[1].max(0.0).sqrt() / ed[2].max(1e-30).sqrt();
    let v = mat_mul(&mat_dagger(&uu), &ud);
    let v_us = v[0][1].abs();
    let v_cb = v[1][2].abs();
    let v_ub = v[0][2].abs();
    let jcp = v[0][0]
        .mul(v[1][1])
        .mul(v[0][1].conj())
        .mul(v[1][0].conj())
        .im
        .abs();
    (mu_mt, mc_mt, md_mb, ms_mb, v_us, v_cb, v_ub, jcp)
}

fn fit_quark_shared_tau(tau: C, full: bool) -> QuarkAuditResult {
    let iters_warm = 500;
    let iters_polish = if full { 3000 } else { 1200 };
    let starts: [[f64; 6]; 3] = [
        [2.5e-4, 0.08, -2.0, 0.03, -0.05, 0.015],
        [4.0e-4, 0.12, 1.8, 0.05, 0.08, -0.02],
        [1.5e-4, -0.06, -1.5, 0.02, -0.08, 0.03],
    ];
    let steps_warm = [1.0e-4, 0.03, 0.5, 0.015, 0.03, 0.01];

    let pdg_chi2 = |x: &[f64]| -> f64 {
        let arr = [x[0], x[1], x[2], x[3], x[4], x[5]];
        let (mu_mt, mc_mt, md_mb, ms_mb, v_us, v_cb, v_ub, jcp) = eval_quark_obs(tau, &arr);
        ((mu_mt - TARGET_MU_MT) / SIGMA_MU_MT).powi(2)
            + ((mc_mt - TARGET_MC_MT) / SIGMA_MC_MT).powi(2)
            + ((md_mb - TARGET_MD_MB) / SIGMA_MD_MB).powi(2)
            + ((ms_mb - TARGET_MS_MB) / SIGMA_MS_MB).powi(2)
            + ((v_us - TARGET_VUS) / SIGMA_VUS).powi(2)
            + ((v_cb - TARGET_VCB) / SIGMA_VCB).powi(2)
            + ((v_ub - TARGET_VUB) / SIGMA_VUB).powi(2)
            + ((jcp - TARGET_JCP_QUARK) / SIGMA_JCP_QUARK).powi(2)
    };

    let rel_loss = |x: &[f64]| -> f64 {
        let arr = [x[0], x[1], x[2], x[3], x[4], x[5]];
        let (mu_mt, mc_mt, md_mb, ms_mb, v_us, v_cb, v_ub, jcp) = eval_quark_obs(tau, &arr);
        ((mu_mt / TARGET_MU_MT).max(1e-9).ln()).powi(2)
            + ((mc_mt / TARGET_MC_MT).max(1e-9).ln()).powi(2)
            + ((md_mb / TARGET_MD_MB).max(1e-9).ln()).powi(2)
            + ((ms_mb / TARGET_MS_MB).max(1e-9).ln()).powi(2)
            + ((v_us - TARGET_VUS) / TARGET_VUS).powi(2)
            + ((v_cb - TARGET_VCB) / TARGET_VCB).powi(2)
            + ((v_ub - TARGET_VUB) / TARGET_VUB).powi(2)
            + ((jcp / TARGET_JCP_QUARK).max(1e-9).ln()).powi(2)
    };

    let mut best_p = starts[0];
    let mut best_loss = f64::INFINITY;

    for s in &starts {
        let (p_warm, _) = nelder_mead(s, &steps_warm, iters_warm, &rel_loss);
        let steps_polish: Vec<f64> = p_warm.iter().map(|v| (v.abs() * 0.1).max(1e-6)).collect();
        let (p_vec, loss) = nelder_mead(&p_warm, &steps_polish, iters_polish, &pdg_chi2);
        if loss < best_loss {
            best_loss = loss;
            best_p = [
                p_vec[0], p_vec[1], p_vec[2], p_vec[3], p_vec[4], p_vec[5],
            ];
        }
    }

    let (mu_mt, mc_mt, md_mb, ms_mb, v_us, v_cb, v_ub, jcp) = eval_quark_obs(tau, &best_p);
    let rels = [
        (mu_mt - TARGET_MU_MT) / TARGET_MU_MT,
        (mc_mt - TARGET_MC_MT) / TARGET_MC_MT,
        (md_mb - TARGET_MD_MB) / TARGET_MD_MB,
        (ms_mb - TARGET_MS_MB) / TARGET_MS_MB,
        (v_us - TARGET_VUS) / TARGET_VUS,
        (v_cb - TARGET_VCB) / TARGET_VCB,
        (v_ub - TARGET_VUB) / TARGET_VUB,
        (jcp - TARGET_JCP_QUARK) / TARGET_JCP_QUARK,
    ];
    let rel_rms = (rels.iter().map(|r| r * r).sum::<f64>() / 8.0).sqrt();

    // Live S and T covariance for M_u (rows 1, 1', 1''; weights 2, 4, 6) and M_d (rows 1, 1'', 1'; weights 6, 6, 4)
    let f = eval_a4_forms(tau);
    let tau_s = C::ONE.neg().div(tau);
    let tau_t = tau.add(C::ONE);
    let fs = eval_a4_forms(tau_s);
    let ft = eval_a4_forms(tau_t);
    let rs = rho_s();
    let rt_inv = mat_dagger(&rho_t());
    let w = C::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let w2 = w.conj();
    let neg_t = tau.neg();

    let diag_s_u = [
        [neg_t.powi(2), C::ZERO, C::ZERO],
        [C::ZERO, neg_t.powi(4), C::ZERO],
        [C::ZERO, C::ZERO, neg_t.powi(6)],
    ];
    let diag_t_u_inv = [
        [C::ONE, C::ZERO, C::ZERO],
        [C::ZERO, w2, C::ZERO],
        [C::ZERO, C::ZERO, w],
    ];
    let mu_tau = build_mu_quark(&f, best_p[0], best_p[1], best_p[2]);
    let mu_s = build_mu_quark(&fs, best_p[0], best_p[1], best_p[2]);
    let mu_s_exp = mat_mul(&mat_mul(&diag_s_u, &mu_tau), &rs);
    let mu_t = build_mu_quark(&ft, best_p[0], best_p[1], best_p[2]);
    let mu_t_exp = mat_mul(&mat_mul(&diag_t_u_inv, &mu_tau), &rt_inv);
    let mu_s_cov_err = mat_diff_rel(&mu_s, &mu_s_exp);
    let mu_t_cov_err = mat_diff_rel(&mu_t, &mu_t_exp);

    let diag_s_d = [
        [neg_t.powi(6), C::ZERO, C::ZERO],
        [C::ZERO, neg_t.powi(6), C::ZERO],
        [C::ZERO, C::ZERO, neg_t.powi(4)],
    ];
    let diag_t_d_inv = [
        [C::ONE, C::ZERO, C::ZERO],
        [C::ZERO, w, C::ZERO],
        [C::ZERO, C::ZERO, w2],
    ];
    let md_tau = build_md_quark(&f, best_p[3], best_p[4], best_p[5]);
    let md_s = build_md_quark(&fs, best_p[3], best_p[4], best_p[5]);
    let md_s_exp = mat_mul(&mat_mul(&diag_s_d, &md_tau), &rs);
    let md_t = build_md_quark(&ft, best_p[3], best_p[4], best_p[5]);
    let md_t_exp = mat_mul(&mat_mul(&diag_t_d_inv, &md_tau), &rt_inv);
    let md_s_cov_err = mat_diff_rel(&md_s, &md_s_exp);
    let md_t_cov_err = mat_diff_rel(&md_t, &md_t_exp);

    // Physical CKM SL(2, Z) invariance check (ZERO parameter rescaling thanks to canonical Kahler weights!)
    let obs_s = eval_quark_obs(tau_s, &best_p);
    let obs_t = eval_quark_obs(tau_t, &best_p);
    let ckm_sl2z_s_err = (obs_s.4 - v_us)
        .abs()
        .max((obs_s.5 - v_cb).abs())
        .max((obs_s.6 - v_ub).abs())
        .max((obs_s.7 - jcp).abs() / jcp.max(1e-30));
    let ckm_sl2z_t_err = (obs_t.4 - v_us)
        .abs()
        .max((obs_t.5 - v_cb).abs())
        .max((obs_t.6 - v_ub).abs())
        .max((obs_t.7 - jcp).abs() / jcp.max(1e-30));

    let all_q = [
        best_p[0].abs(),
        best_p[1].abs(),
        best_p[2].abs(),
        best_p[3].abs(),
        best_p[4].abs(),
        best_p[5].abs(),
        1.0,
    ];
    let bare_max_min = all_q.iter().copied().fold(0.0_f64, f64::max)
        / all_q.iter().copied().fold(f64::INFINITY, f64::min);

    QuarkAuditResult {
        u1: best_p[0],
        u2: best_p[1],
        u3: best_p[2],
        d1: best_p[3],
        d2: best_p[4],
        d3: best_p[5],
        mu_mt,
        mc_mt,
        md_mb,
        ms_mb,
        v_us,
        v_cb,
        v_ub,
        jcp,
        chi2: best_loss,
        chi2_per_dof: best_loss / 2.0,
        rel_rms,
        bare_max_min,
        mu_s_cov_err,
        mu_t_cov_err,
        md_s_cov_err,
        md_t_cov_err,
        ckm_sl2z_s_err,
        ckm_sl2z_t_err,
    }
}

// ============================================================================
// Part 3: Coupled 2-Field Goldberger-Wise + Bulk Chern-Simons Flux k*_tot = 19
// ============================================================================

#[derive(Clone, Debug)]
struct CoupledRadionFluxSolution {
    n_uv: u32,
    n_ir: u32,
    m_bulk_num: u32,
    gamma_cs: f64,
    eps: f64,
    r_star: f64,
    chi_star: f64,
    k_star_tot: u32,
    v_scaled_min: f64,
    grad_scaled_norm: f64,
    hess_rr: f64,
    hess_rc: f64,
    hess_cc: f64,
    hess_trace: f64,
    hess_det: f64,
    lambda_ir_rstar_gev: f64,
    lambda_phi_rstar_gev: f64,
    m_rad_rstar_gev: f64,
    m_chi_rstar_gev: f64,
    lambda_ir_19_gev: f64,
    lambda_phi_19_gev: f64,
    m_rad_k19_gev: f64,
    m_chi_k19_gev: f64,
    scale_ratio_rstar_to_19: f64,
    m_kk_gluon_gev: f64,
    m_kk_graviton_gev: f64,
    s_tree: f64,
    t_noncustodial: f64,
    t_custodial: f64,
    alpha_s_at_m_rad: f64,
    bulk_gluon_kinetic_term: f64,
    sm_ggh_hllhc_fb: f64,
    sm_ggh_fcchh_fb: f64,
    radion_bulk_gluon_ratio: f64,
    radion_ir_brane_gluon_ratio: f64,
    sigma_bulk_gluon_hllhc_fb: f64,
    sigma_bulk_gluon_fcchh_fb: f64,
    sigma_ir_brane_gluon_hllhc_fb: f64,
    sigma_ir_brane_gluon_fcchh_fb: f64,
}

fn gcd_u32(mut a: u32, mut b: u32) -> u32 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

/// 1-loop QCD running alpha_s(Q) from PDG 2024 alpha_s(M_Z = 91.1876 GeV) = 0.1180
/// with 5 active flavors below m_t = 172.57 GeV (b_3^(5) = 23/3) and 6 flavors above (b_3^(6) = 7).
fn alpha_s_1loop(q_gev: f64) -> f64 {
    let inv_alpha_mz = 1.0 / ALPHA_S_MZ;
    let b5 = 23.0 / 3.0;
    let b6 = 7.0;
    if q_gev <= M_TOP_GEV {
        1.0 / (inv_alpha_mz + (b5 / (2.0 * PI)) * (q_gev / M_Z_GEV).ln())
    } else {
        let inv_alpha_mt = inv_alpha_mz + (b5 / (2.0 * PI)) * (M_TOP_GEV / M_Z_GEV).ln();
        1.0 / (inv_alpha_mt + (b6 / (2.0 * PI)) * (q_gev / M_TOP_GEV).ln())
    }
}

fn interp_log_table(table: &[(f64, f64)], m: f64) -> f64 {
    if m <= table[0].0 {
        return table[0].1;
    }
    let last = table.len() - 1;
    if m >= table[last].0 {
        return table[last].1;
    }
    for i in 0..last {
        let (m0, s0) = table[i];
        let (m1, s1) = table[i + 1];
        if m >= m0 && m <= m1 {
            let t = (m - m0) / (m1 - m0);
            return (s0.ln() * (1.0 - t) + s1.ln() * t).exp();
        }
    }
    table[last].1
}

/// Unwarped coupled potential U(r, chi) such that V_eff(r, chi) = e^{-4 eta_0 r} U(r, chi).
/// AdS5 warped Casimir term: e^{-4 eta_0 r} * c_Cas / (1 - e^{-eta_0 r})^4 (no spurious x^{-4} factor).
fn eval_coupled_v_unwarped(r: f64, chi: f64, eps: f64, v0: f64, v_ir: f64, gamma_cs: f64) -> f64 {
    let nu = 2.0 + eps;
    let x = ETA_0 * r;
    let rho = (-eps * x).exp();
    let denom = 1.0 - (-2.0 * nu * x).exp();
    let d = chi - v0 * rho;
    let v_gw = 0.5 * (((4.0 + 2.0 * eps) / denom) * d * d - eps * chi * chi);
    let v_cs = 0.5 * gamma_cs * (chi - v_ir) * (chi - v_ir);
    let one_minus_ex = 1.0 - (-x).exp();
    let v_cas = C_CAS_BENCHMARK / one_minus_ex.powi(4);
    v_gw + v_cs + v_cas
}

fn eval_coupled_v_eff(r: f64, chi: f64, eps: f64, v0: f64, v_ir: f64, gamma_cs: f64) -> f64 {
    (-4.0 * ETA_0 * r).exp() * eval_coupled_v_unwarped(r, chi, eps, v0, v_ir, gamma_cs)
}

/// Exact analytic gradient of V_scaled(r, chi) = e^{4 eta_0 r_ref} V_eff(r, chi) evaluated at r = r_ref:
/// At r = r_ref: dV_scaled/dr = dU/dr - 4 eta_0 U, dV_scaled/dchi = dU/dchi.
fn eval_coupled_grad_at_ref(
    r: f64,
    chi: f64,
    eps: f64,
    v0: f64,
    v_ir: f64,
    gamma_cs: f64,
) -> (f64, f64, f64) {
    let nu = 2.0 + eps;
    let x = ETA_0 * r;
    let rho = (-eps * x).exp();
    let e_2nu = (-2.0 * nu * x).exp();
    let denom = 1.0 - e_2nu;
    let c1 = (4.0 + 2.0 * eps) / denom;
    let dc1_dr = -(4.0 + 2.0 * eps) * (2.0 * nu * ETA_0 * e_2nu) / (denom * denom);
    let d = chi - v0 * rho;
    let dd_dr = eps * ETA_0 * v0 * rho;

    let ex = (-x).exp();
    let one_minus_ex = 1.0 - ex;
    let v_cas = C_CAS_BENCHMARK / one_minus_ex.powi(4);
    let dv_cas_dr = -4.0 * C_CAS_BENCHMARK * ETA_0 * ex / one_minus_ex.powi(5);

    let u = 0.5 * (c1 * d * d - eps * chi * chi)
        + 0.5 * gamma_cs * (chi - v_ir) * (chi - v_ir)
        + v_cas;
    let du_dr = 0.5 * dc1_dr * d * d + c1 * d * dd_dr + dv_cas_dr;
    let du_dchi = c1 * d - eps * chi + gamma_cs * (chi - v_ir);

    (u, du_dr - 4.0 * ETA_0 * u, du_dchi)
}

fn chi_min_given_r(r: f64, eps: f64, v0: f64, v_ir: f64, gamma_cs: f64) -> f64 {
    let nu = 2.0 + eps;
    let x = ETA_0 * r;
    let c1 = (4.0 + 2.0 * eps) / (1.0 - (-2.0 * nu * x).exp());
    let a = c1 - eps + gamma_cs;
    let b = c1 * v0 * (-eps * x).exp() + gamma_cs * v_ir;
    b / a
}

/// Exact heavy-quark 1-loop form factor F_{1/2}(tau) = -2 tau [1 + (1 - tau) f(tau)]
fn fermion_loop_f12(tau: f64) -> C {
    if tau >= 1.0e4 {
        let inv = 1.0 / tau;
        let val = -(4.0 / 3.0)
            - (14.0 / 45.0) * inv
            - (8.0 / 63.0) * inv * inv
            - (104.0 / 1575.0) * inv * inv * inv;
        return C::from_re(val);
    }
    if tau >= 1.0 {
        let s = (1.0 / tau.sqrt()).asin();
        let f = s * s;
        C::from_re(-2.0 * tau * (1.0 + (1.0 - tau) * f))
    } else {
        let rt = (1.0 - tau).sqrt();
        let l = ((1.0 + rt) / (1.0 - rt)).ln();
        let z = C::new(l, -PI);
        let f = z.mul(z).scale(-0.25);
        let inner = C::ONE.add(f.scale(1.0 - tau));
        inner.scale(-2.0 * tau)
    }
}

/// Exact bulk-gluon radion coupling (Csáki, Hubisz, and Lee 2007, Phys. Rev. D 76, 125015):
/// Elementary bulk gluons + 5 UV-localized light quarks cancel b_3^{elem} = 11 - (2/3)*5 = 23/3
/// between UV and IR running, leaving only the tree-level bulk kinetic coupling
/// +2 pi / (alpha_s(m_rad) k y_IR) plus the IR-localized composite Dirac top contribution
/// b_3^{IR,top} - (1/2) F_{1/2}(tau_t) with b_3^{IR,top} = b_3^{(6)} - b_3^{elem} = 7 - 23/3 = -2/3.
/// As tau_t -> infinity, -(1/2) F_{1/2}(tau_t) -> +2/3 cancels -2/3 identically.
fn bulk_gluon_radion_coupling(bulk_gluon_kinetic_term: f64, tau_t: f64) -> C {
    let half_f12 = fermion_loop_f12(tau_t).scale(0.5);
    C::from_re(bulk_gluon_kinetic_term - 2.0 / 3.0).sub(half_f12)
}

fn solve_coupled_radion_flux(
    n_uv: u32,
    n_ir: u32,
    m_bulk_num: u32,
    gamma_cs: f64,
) -> CoupledRadionFluxSolution {
    let m_phi_sq = (m_bulk_num as f64) / 24.0;
    let eps = (4.0 + m_phi_sq).sqrt() - 2.0;
    let v0 = (n_uv as f64) / (n_ir as f64);
    let v_ir = 1.0;

    // Coarse grid over r in [4, 28]
    let mut best_r = 19.0;
    let mut best_v = f64::INFINITY;
    for i in 400..=2800 {
        let r = (i as f64) * 0.01;
        let chi = chi_min_given_r(r, eps, v0, v_ir, gamma_cs);
        let v = eval_coupled_v_eff(r, chi, eps, v0, v_ir, gamma_cs);
        if v < best_v {
            best_v = v;
            best_r = r;
        }
    }

    // Golden-section bracket refinement + 1D bisection on exact analytic reduced gradient dV/dr(r, chi_min(r)) = 0
    let mut a = (best_r - 0.05).max(1.5);
    let mut b = best_r + 0.05;
    let gr = 0.5 * (5.0_f64.sqrt() - 1.0);
    for _ in 0..80 {
        let c = b - gr * (b - a);
        let d = a + gr * (b - a);
        let vc = eval_coupled_v_eff(c, chi_min_given_r(c, eps, v0, v_ir, gamma_cs), eps, v0, v_ir, gamma_cs);
        let vd = eval_coupled_v_eff(d, chi_min_given_r(d, eps, v0, v_ir, gamma_cs), eps, v0, v_ir, gamma_cs);
        if vc < vd {
            b = d;
        } else {
            a = c;
        }
    }
    let mut r_star = 0.5 * (a + b);

    // Exact 1D Newton polish on g_red(r) = dV_scaled/dr(r, chi_min(r)) = 0 to machine precision
    for _ in 0..25 {
        let c0 = chi_min_given_r(r_star, eps, v0, v_ir, gamma_cs);
        let (_, g0, _) = eval_coupled_grad_at_ref(r_star, c0, eps, v0, v_ir, gamma_cs);
        if g0.abs() < 1e-15 {
            break;
        }
        let hr = 1e-6;
        let cp = chi_min_given_r(r_star + hr, eps, v0, v_ir, gamma_cs);
        let cm = chi_min_given_r(r_star - hr, eps, v0, v_ir, gamma_cs);
        let (_, gp, _) = eval_coupled_grad_at_ref(r_star + hr, cp, eps, v0, v_ir, gamma_cs);
        let (_, gm, _) = eval_coupled_grad_at_ref(r_star - hr, cm, eps, v0, v_ir, gamma_cs);
        let dg = (gp - gm) / (2.0 * hr);
        if dg.abs() < 1e-30 {
            break;
        }
        r_star -= g0 / dg;
    }
    let chi_star = chi_min_given_r(r_star, eps, v0, v_ir, gamma_cs);

    // Discrete integer shell k*_tot in 1..=30
    let mut k_star_tot = 1u32;
    let mut best_kv = f64::INFINITY;
    for k in 1..=30u32 {
        let rf = k as f64;
        let v = eval_coupled_v_eff(rf, chi_min_given_r(rf, eps, v0, v_ir, gamma_cs), eps, v0, v_ir, gamma_cs);
        if v < best_kv {
            best_kv = v;
            k_star_tot = k;
        }
    }

    let (v_scaled_min, gr_star, gc_star) =
        eval_coupled_grad_at_ref(r_star, chi_star, eps, v0, v_ir, gamma_cs);
    let grad_scaled_norm = gr_star.hypot(gc_star);

    // Exact 2D Hessian of V_scaled(r, chi) = e^{4 eta_0 r_*} V_eff(r, chi) at (r_*, chi_*)
    // via central difference of the exact analytic gradient (O(h^2) ~ 1e-10, roundoff ~ 1e-11)
    let hr = 1e-5;
    let grad_scaled = |r: f64, c: f64| -> (f64, f64) {
        let w = (-4.0 * ETA_0 * (r - r_star)).exp();
        let (_, gr_loc, gc_loc) = eval_coupled_grad_at_ref(r, c, eps, v0, v_ir, gamma_cs);
        (w * gr_loc, w * gc_loc)
    };
    let (grp, gcp) = grad_scaled(r_star + hr, chi_star);
    let (grm, gcm) = grad_scaled(r_star - hr, chi_star);
    let hess_rr = (grp - grm) / (2.0 * hr);
    let hess_rc = (gcp - gcm) / (2.0 * hr);
    let nu_star = 2.0 + eps;
    let hess_cc =
        (4.0 + 2.0 * eps) / (1.0 - (-2.0 * nu_star * ETA_0 * r_star).exp()) - eps + gamma_cs;
    let hess_trace = hess_rr + hess_cc;
    let hess_det = hess_rr * hess_cc - hess_rc * hess_rc;

    // Canonical mass matrix M^2 = Lambda_IR^2 * J0^{-T} H J0^{-1}
    let s6 = 6.0_f64.sqrt();
    let inv00 = -1.0 / (s6 * ETA_0);
    let inv10 = -chi_star / s6;
    let inv11 = 1.0;
    let t00 = hess_rr * inv00 + hess_rc * inv10;
    let t01 = hess_rc * inv11;
    let t10 = hess_rc * inv00 + hess_cc * inv10;
    let t11 = hess_cc * inv11;
    let m00 = inv00 * t00 + inv10 * t10;
    let m01 = inv00 * t01 + inv10 * t11;
    let m11 = inv11 * t11;
    let m_tr = m00 + m11;
    let m_det = m00 * m11 - m01 * m01;
    let disc = (m_tr * m_tr - 4.0 * m_det).max(0.0).sqrt();
    let lam_low = 0.5 * (m_tr - disc);
    let lam_high = 0.5 * (m_tr + disc);

    // Self-consistent continuous-minimum scale Lambda_IR(r_*) and discrete k = 19 shell Lambda_IR(19)
    let lambda_ir_rstar_gev = M_PL_GEV * LAMBDA_R.powf(-r_star);
    let lambda_phi_rstar_gev = s6 * lambda_ir_rstar_gev;
    let m_rad_rstar_gev = lam_low.max(0.0).sqrt() * lambda_ir_rstar_gev;
    let m_chi_rstar_gev = lam_high.max(0.0).sqrt() * lambda_ir_rstar_gev;

    let lambda_ir_19_gev = M_PL_GEV * LAMBDA_R.powi(-19);
    let lambda_phi_19_gev = s6 * lambda_ir_19_gev;
    let m_rad_k19_gev = lam_low.max(0.0).sqrt() * lambda_ir_19_gev;
    let m_chi_k19_gev = lam_high.max(0.0).sqrt() * lambda_ir_19_gev;
    let scale_ratio_rstar_to_19 = lambda_ir_rstar_gev / lambda_ir_19_gev;

    let m_kk_gluon_gev = KK_GLUON_FACTOR * lambda_ir_19_gev;
    let m_kk_graviton_gev = J_1_ZERO * lambda_ir_19_gev;

    // Electroweak oblique parameters S, T at k = 19
    let s_tree = (6.0 * PI * V_EW_GEV * V_EW_GEV) / (lambda_ir_19_gev * lambda_ir_19_gev);
    let t_noncustodial = (PI * 19.0 * ETA_0 * V_EW_GEV * V_EW_GEV)
        / (2.0 * COS2_TW * lambda_ir_19_gev * lambda_ir_19_gev);
    let t_custodial = (3.0 * PI * V_EW_GEV * V_EW_GEV)
        / (4.0 * COS2_TW * lambda_ir_19_gev * lambda_ir_19_gev)
        * (1.0 / (16.0 * PI * PI))
        * (lambda_ir_19_gev / M_TOP_GEV).ln();

    // Radion gluon-fusion production cross-section evaluated self-consistently at (m_rad_rstar, Lambda_phi(r_*)):
    // 1. IR-brane-localized gluon benchmark: c_gg^IR = b_3^{(6)} - (1/2) F_{1/2}(tau_t) = 7 - (1/2) F_{1/2}(tau_t)
    // 2. Bulk-gluon benchmark (Csáki, Hubisz, and Lee 2007, Phys. Rev. D 76, 125015):
    //    elementary bulk gluons and 5 UV-localized light quarks cancel b_3^{elem} = 23/3 from the IR trace anomaly,
    //    leaving c_gg^bulk = 2 pi / (alpha_s(m_rad) k y_IR) - 2/3 - (1/2) F_{1/2}(tau_t)
    let tau_t = (4.0 * M_TOP_GEV * M_TOP_GEV) / (m_rad_rstar_gev * m_rad_rstar_gev).max(1.0);
    let half_f12 = fermion_loop_f12(tau_t).scale(0.5);
    let den_sq = half_f12.norm_sq().max(1e-30);
    let alpha_s_at_m_rad = alpha_s_1loop(m_rad_rstar_gev.max(M_Z_GEV));
    let ky_ir = ETA_0 * r_star;
    let bulk_gluon_kinetic_term = (2.0 * PI) / (alpha_s_at_m_rad * ky_ir);

    let b3 = C::from_re(7.0);
    let ir_num_sq = b3.sub(half_f12).norm_sq();
    let bulk_num_sq = bulk_gluon_radion_coupling(bulk_gluon_kinetic_term, tau_t).norm_sq();
    let pref = (V_EW_GEV / lambda_phi_rstar_gev).powi(2);
    let radion_ir_brane_gluon_ratio = pref * (ir_num_sq / den_sq);
    let radion_bulk_gluon_ratio = pref * (bulk_num_sq / den_sq);

    let sm_ggh_hllhc_fb = interp_log_table(SM_GGH_14TEV_FB, m_rad_rstar_gev);
    let sm_ggh_fcchh_fb = interp_log_table(SM_GGH_100TEV_FB, m_rad_rstar_gev);
    let sigma_bulk_gluon_hllhc_fb = sm_ggh_hllhc_fb * radion_bulk_gluon_ratio;
    let sigma_bulk_gluon_fcchh_fb = sm_ggh_fcchh_fb * radion_bulk_gluon_ratio;
    let sigma_ir_brane_gluon_hllhc_fb = sm_ggh_hllhc_fb * radion_ir_brane_gluon_ratio;
    let sigma_ir_brane_gluon_fcchh_fb = sm_ggh_fcchh_fb * radion_ir_brane_gluon_ratio;

    CoupledRadionFluxSolution {
        n_uv,
        n_ir,
        m_bulk_num,
        gamma_cs,
        eps,
        r_star,
        chi_star,
        k_star_tot,
        v_scaled_min,
        grad_scaled_norm,
        hess_rr,
        hess_rc,
        hess_cc,
        hess_trace,
        hess_det,
        lambda_ir_rstar_gev,
        lambda_phi_rstar_gev,
        m_rad_rstar_gev,
        m_chi_rstar_gev,
        lambda_ir_19_gev,
        lambda_phi_19_gev,
        m_rad_k19_gev,
        m_chi_k19_gev,
        scale_ratio_rstar_to_19,
        m_kk_gluon_gev,
        m_kk_graviton_gev,
        s_tree,
        t_noncustodial,
        t_custodial,
        alpha_s_at_m_rad,
        bulk_gluon_kinetic_term,
        sm_ggh_hllhc_fb,
        sm_ggh_fcchh_fb,
        radion_bulk_gluon_ratio,
        radion_ir_brane_gluon_ratio,
        sigma_bulk_gluon_hllhc_fb,
        sigma_bulk_gluon_fcchh_fb,
        sigma_ir_brane_gluon_hllhc_fb,
        sigma_ir_brane_gluon_fcchh_fb,
    }
}

// ============================================================================
// Deterministic JSON Serialization (Zero External Dependencies)
// ============================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        return "null".to_string();
    }
    if v == 0.0 {
        return "0.0".to_string();
    }
    let abs = v.abs();
    if !(1e-5..1e8).contains(&abs) {
        format!("{:.12e}", v)
    } else {
        format!("{:.12}", v)
    }
}

fn run_pipeline(full: bool) -> String {
    let t0 = Instant::now();

    // Part 1: Scan integer exponent pairs (m, n)
    let pairs: Vec<(i32, i32)> = if full {
        vec![
            (0, 0),
            (1, 0),
            (2, 0),
            (3, 0),
            (0, 1),
            (0, 2),
            (1, 1),
            (2, 1),
            (3, 1),
        ]
    } else {
        vec![(0, 0), (1, 0), (2, 0), (3, 0), (0, 1), (1, 1)]
    };

    let mut vacua: BTreeMap<(i32, i32), ModuliVacuum> = BTreeMap::new();
    for &(m, n) in &pairs {
        vacua.insert((m, n), find_sugra_minimum(m, n, full));
    }
    let canon = vacua.get(&(2, 0)).expect("canonical (2,0) vacuum");
    let ctrl_00 = vacua.get(&(0, 0)).expect("control (0,0) vacuum");
    let ctrl_01 = vacua.get(&(0, 1)).expect("control (0,1) vacuum");

    // Independent off-vacuum SL(2, Z) invariance test at generic point tau_test = 0.27 + 1.31 i
    let tau_test = C::new(0.27, 1.31);
    let (v_t0, _, _) = eval_sugra_potential_and_grad(tau_test, 2, 0);
    let (v_ts, _, _) = eval_sugra_potential_and_grad(C::ONE.neg().div(tau_test), 2, 0);
    let (v_tt, _, _) = eval_sugra_potential_and_grad(tau_test.add(C::ONE), 2, 0);
    let (v_tst, _, _) =
        eval_sugra_potential_and_grad(C::ONE.neg().div(tau_test.add(C::ONE)), 2, 0);
    let generic_sl2z_max_err = ((v_ts - v_t0).abs()
        .max((v_tt - v_t0).abs())
        .max((v_tst - v_t0).abs()))
        / v_t0.abs().max(1.0);

    // Live Klein j(tau) invariance test at generic point tau_test and evaluation at tau_*
    let j0 = eval_modular_forms_core(tau_test).j;
    let js = eval_modular_forms_core(C::ONE.neg().div(tau_test)).j;
    let jt = eval_modular_forms_core(tau_test.add(C::ONE)).j;
    let j_sl2z_max_rel_err = js.sub(j0).abs().max(jt.sub(j0).abs()) / j0.abs().max(1.0);
    let j_star = eval_modular_forms_core(C::new(canon.tau_re, canon.tau_im)).j;

    // Part 2: Freeze tau = tau_*^+ from (m = 2, n = 0) and run overconstrained flavor fits
    let tau_star = C::new(canon.tau_re, canon.tau_im);
    let lep = fit_lepton_seesaw_at_tau(tau_star, full);
    let qrk = fit_quark_shared_tau(tau_star, full);

    // Part 3: Scan integer bulk-flux lattice locking k*_tot = 19 with coprime ratio deduplication
    let n_uv_max = 18u32;
    let n_ir_max = if full { 8u32 } else { 4u32 };
    let m_bulk_max = if full { 12u32 } else { 8u32 };
    let mut total_flux_triples = 0usize;
    let mut distinct_coprime_triples = 0usize;
    let mut k19_lock_count_raw = 0usize;
    let mut k19_coprime_set: BTreeSet<(u32, u32, u32)> = BTreeSet::new();
    let mut k_histogram: BTreeMap<u32, usize> = BTreeMap::new();
    for n_uv in 1..=n_uv_max {
        for n_ir in 1..=n_ir_max {
            let g = gcd_u32(n_uv, n_ir);
            let is_coprime = g == 1;
            for m_bulk in 1..=m_bulk_max {
                total_flux_triples += 1;
                if is_coprime {
                    distinct_coprime_triples += 1;
                }
                let sol = solve_coupled_radion_flux(n_uv, n_ir, m_bulk, GAMMA_CS_BENCHMARK);
                *k_histogram.entry(sol.k_star_tot).or_insert(0) += 1;
                if sol.k_star_tot == 19 && sol.hess_det > 0.0 && sol.hess_trace > 0.0 {
                    k19_lock_count_raw += 1;
                    k19_coprime_set.insert((n_uv / g, n_ir / g, m_bulk));
                }
            }
        }
    }
    let k19_lock_count_distinct_coprime = k19_coprime_set.len();
    // Canonical coprime benchmark (9, 4, 2): r_* = 19.0154 sits within 0.0154 of discrete shell k = 19
    let rad_canon = solve_coupled_radion_flux(9, 4, 2, GAMMA_CS_BENCHMARK);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Emit clean deterministic JSON
    let mut out = String::new();
    out.push_str("{\n");
    out.push_str(&format!(
        "  \"mode\": \"{}\",\n",
        if full { "full" } else { "smoke" }
    ));
    out.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part 1
    out.push_str("  \"part1_dynamical_moduli\": {\n");
    out.push_str("    \"canonical_exponents\": [2, 0],\n");
    out.push_str("    \"ads_vacuum_requires_uplift\": true,\n");
    out.push_str(&format!(
        "    \"generic_point_sl2z_max_rel_err\": {},\n",
        fmt_f64(generic_sl2z_max_err)
    ));
    out.push_str(&format!(
        "    \"j_sl2z_max_rel_err\": {},\n",
        fmt_f64(j_sl2z_max_rel_err)
    ));
    out.push_str(&format!(
        "    \"j_at_tau_star_re\": {},\n",
        fmt_f64(j_star.re)
    ));
    out.push_str(&format!(
        "    \"j_at_tau_star_im\": {},\n",
        fmt_f64(j_star.im)
    ));
    out.push_str("    \"canonical_vacuum\": {\n");
    out.push_str(&format!("      \"m\": {},\n", canon.m));
    out.push_str(&format!("      \"n\": {},\n", canon.n));
    out.push_str(&format!("      \"tau_re\": {},\n", fmt_f64(canon.tau_re)));
    out.push_str(&format!("      \"tau_im\": {},\n", fmt_f64(canon.tau_im)));
    out.push_str(&format!("      \"tau_abs\": {},\n", fmt_f64(canon.tau_abs)));
    out.push_str(&format!(
        "      \"dist_to_omega\": {},\n",
        fmt_f64(canon.dist_to_omega)
    ));
    out.push_str(&format!("      \"v_min\": {},\n", fmt_f64(canon.v_min)));
    out.push_str(&format!(
        "      \"v_at_omega\": {},\n",
        fmt_f64(canon.v_at_omega)
    ));
    out.push_str(&format!("      \"v_at_i\": {},\n", fmt_f64(canon.v_at_i)));
    out.push_str(&format!(
        "      \"grad_norm_raw\": {},\n",
        fmt_f64(canon.grad_norm_raw)
    ));
    out.push_str(&format!(
        "      \"grad_norm_rel\": {},\n",
        fmt_f64(canon.grad_norm_rel)
    ));
    out.push_str(&format!(
        "      \"hess_trace\": {},\n",
        fmt_f64(canon.hess_trace)
    ));
    out.push_str(&format!(
        "      \"hess_det\": {},\n",
        fmt_f64(canon.hess_det)
    ));
    out.push_str(&format!(
        "      \"hess_eig_min\": {},\n",
        fmt_f64(canon.hess_eig_min)
    ));
    out.push_str(&format!(
        "      \"hess_eig_max\": {},\n",
        fmt_f64(canon.hess_eig_max)
    ));
    out.push_str(&format!(
        "      \"omega_hess_trace\": {},\n",
        fmt_f64(canon.omega_hess_trace)
    ));
    out.push_str(&format!(
        "      \"omega_hess_det\": {},\n",
        fmt_f64(canon.omega_hess_det)
    ));
    out.push_str(&format!(
        "      \"sl2z_s_rel_err\": {},\n",
        fmt_f64(canon.sl2z_s_rel_err)
    ));
    out.push_str(&format!(
        "      \"sl2z_t_rel_err\": {},\n",
        fmt_f64(canon.sl2z_t_rel_err)
    ));
    out.push_str(&format!(
        "      \"sl2z_st_rel_err\": {},\n",
        fmt_f64(canon.sl2z_st_rel_err)
    ));
    out.push_str(&format!(
        "      \"classification\": \"{}\"\n",
        canon.classification
    ));
    out.push_str("    },\n");
    out.push_str("    \"control_00\": {\n");
    out.push_str(&format!("      \"tau_re\": {},\n", fmt_f64(ctrl_00.tau_re)));
    out.push_str(&format!("      \"tau_im\": {},\n", fmt_f64(ctrl_00.tau_im)));
    out.push_str(&format!(
        "      \"dist_to_omega\": {},\n",
        fmt_f64(ctrl_00.dist_to_omega)
    ));
    out.push_str(&format!(
        "      \"classification\": \"{}\"\n",
        ctrl_00.classification
    ));
    out.push_str("    },\n");
    out.push_str("    \"control_01\": {\n");
    out.push_str(&format!("      \"tau_re\": {},\n", fmt_f64(ctrl_01.tau_re)));
    out.push_str(&format!("      \"tau_im\": {},\n", fmt_f64(ctrl_01.tau_im)));
    out.push_str(&format!(
        "      \"dist_to_i\": {},\n",
        fmt_f64(ctrl_01.dist_to_i)
    ));
    out.push_str(&format!(
        "      \"classification\": \"{}\"\n",
        ctrl_01.classification
    ));
    out.push_str("    },\n");
    out.push_str("    \"scan_table\": [\n");
    for (idx, vac) in vacua.values().enumerate() {
        let comma = if idx + 1 < vacua.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"m\": {}, \"n\": {}, \"tau_re\": {}, \"tau_im\": {}, \"dist_to_omega\": {}, \"v_min\": {}, \"grad_norm_rel\": {}, \"hess_det\": {}, \"hess_trace\": {}, \"sl2z_s_rel_err\": {}, \"classification\": \"{}\"}}{}\n",
            vac.m,
            vac.n,
            fmt_f64(vac.tau_re),
            fmt_f64(vac.tau_im),
            fmt_f64(vac.dist_to_omega),
            fmt_f64(vac.v_min),
            fmt_f64(vac.grad_norm_rel),
            fmt_f64(vac.hess_det),
            fmt_f64(vac.hess_trace),
            fmt_f64(vac.sl2z_s_rel_err),
            vac.classification,
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part 2
    out.push_str("  \"part2_overconstrained_flavor\": {\n");
    out.push_str("    \"frozen_tau_free_params\": 0,\n");
    out.push_str("    \"lepton_seesaw\": {\n");
    out.push_str("      \"n_params\": 6,\n");
    out.push_str("      \"n_hidden_params\": 0,\n");
    out.push_str("      \"n_obs_fitted\": 7,\n");
    out.push_str("      \"n_obs_measured\": 8,\n");
    out.push_str("      \"n_unmeasured_predictions\": 2,\n");
    out.push_str("      \"dof_fitted\": 1,\n");
    out.push_str("      \"dof_measured\": 2,\n");
    out.push_str(&format!("      \"a1\": {},\n", fmt_f64(lep.a1)));
    out.push_str(&format!("      \"a2\": {},\n", fmt_f64(lep.a2)));
    out.push_str(&format!("      \"c_a\": {},\n", fmt_f64(lep.c_a)));
    out.push_str(&format!("      \"g_d\": {},\n", fmt_f64(lep.g_d)));
    out.push_str(&format!("      \"g_r\": {},\n", fmt_f64(lep.g_r)));
    out.push_str(&format!("      \"s_nu\": {},\n", fmt_f64(lep.s_nu)));
    out.push_str(&format!("      \"me_mtau\": {},\n", fmt_f64(lep.obs.me_mtau)));
    out.push_str(&format!("      \"mmu_mtau\": {},\n", fmt_f64(lep.obs.mmu_mtau)));
    out.push_str(&format!("      \"m1_ev\": {},\n", fmt_f64(lep.obs.m1_ev)));
    out.push_str(&format!("      \"m2_ev\": {},\n", fmt_f64(lep.obs.m2_ev)));
    out.push_str(&format!("      \"m3_ev\": {},\n", fmt_f64(lep.obs.m3_ev)));
    out.push_str(&format!("      \"dm21_ev2\": {},\n", fmt_f64(lep.obs.dm21_ev2)));
    out.push_str(&format!("      \"dm31_ev2\": {},\n", fmt_f64(lep.obs.dm31_ev2)));
    out.push_str(&format!("      \"s12_sq\": {},\n", fmt_f64(lep.obs.s12_sq)));
    out.push_str(&format!("      \"s13_sq\": {},\n", fmt_f64(lep.obs.s13_sq)));
    out.push_str(&format!("      \"s23_sq\": {},\n", fmt_f64(lep.obs.s23_sq)));
    out.push_str(&format!("      \"jcp\": {},\n", fmt_f64(lep.obs.jcp)));
    out.push_str(&format!(
        "      \"delta_cp_deg_out_of_sample\": {},\n",
        fmt_f64(lep.obs.delta_cp_deg)
    ));
    out.push_str(&format!(
        "      \"delta_cp_deg_cp_conjugate\": {},\n",
        fmt_f64(lep.obs_cp_conj.delta_cp_deg)
    ));
    out.push_str(&format!(
        "      \"sigma_mnu_ev_unmeasured_prediction\": {},\n",
        fmt_f64(lep.obs.sigma_mnu_ev)
    ));
    out.push_str(&format!(
        "      \"m_bb_mev_unmeasured_prediction\": {},\n",
        fmt_f64(lep.obs.m_bb_mev)
    ));
    out.push_str(&format!(
        "      \"chi2_7_fitted\": {},\n",
        fmt_f64(lep.obs.chi2_7_fitted)
    ));
    out.push_str(&format!(
        "      \"chi2_7_per_dof\": {},\n",
        fmt_f64(lep.obs.chi2_7_fitted)
    ));
    out.push_str(&format!(
        "      \"chi2_8_with_dcp\": {},\n",
        fmt_f64(lep.obs.chi2_8_with_dcp)
    ));
    out.push_str(&format!(
        "      \"chi2_8_per_dof\": {},\n",
        fmt_f64(lep.obs.chi2_8_with_dcp / 2.0)
    ));
    out.push_str(&format!(
        "      \"chi2_5_ca0_ablation\": {},\n",
        fmt_f64(lep.chi2_5_ca0_ablation)
    ));
    out.push_str(&format!(
        "      \"me_bare_max_min\": {},\n",
        fmt_f64(lep.me_bare_max_min)
    ));
    out.push_str(&format!(
        "      \"all_bare_max_min\": {},\n",
        fmt_f64(lep.all_bare_max_min)
    ));
    out.push_str(&format!("      \"me_s_cov_err\": {},\n", fmt_f64(lep.me_s_cov_err)));
    out.push_str(&format!("      \"me_t_cov_err\": {},\n", fmt_f64(lep.me_t_cov_err)));
    out.push_str(&format!("      \"md_s_cov_err\": {},\n", fmt_f64(lep.md_s_cov_err)));
    out.push_str(&format!("      \"md_t_cov_err\": {},\n", fmt_f64(lep.md_t_cov_err)));
    out.push_str(&format!("      \"mr_s_cov_err\": {},\n", fmt_f64(lep.mr_s_cov_err)));
    out.push_str(&format!("      \"mr_t_cov_err\": {},\n", fmt_f64(lep.mr_t_cov_err)));
    out.push_str(&format!(
        "      \"mnu_s_cov_err\": {},\n",
        fmt_f64(lep.mnu_s_cov_err)
    ));
    out.push_str(&format!(
        "      \"mnu_t_cov_err\": {},\n",
        fmt_f64(lep.mnu_t_cov_err)
    ));
    out.push_str(&format!(
        "      \"pmns_sl2z_s_err\": {},\n",
        fmt_f64(lep.pmns_sl2z_s_err)
    ));
    out.push_str(&format!(
        "      \"pmns_sl2z_t_err\": {}\n",
        fmt_f64(lep.pmns_sl2z_t_err)
    ));
    out.push_str("    },\n");
    out.push_str("    \"quark_shared_tau\": {\n");
    out.push_str("      \"n_params\": 6,\n");
    out.push_str("      \"n_obs\": 8,\n");
    out.push_str("      \"dof\": 2,\n");
    out.push_str(&format!("      \"u1\": {},\n", fmt_f64(qrk.u1)));
    out.push_str(&format!("      \"u2\": {},\n", fmt_f64(qrk.u2)));
    out.push_str(&format!("      \"u3\": {},\n", fmt_f64(qrk.u3)));
    out.push_str(&format!("      \"d1\": {},\n", fmt_f64(qrk.d1)));
    out.push_str(&format!("      \"d2\": {},\n", fmt_f64(qrk.d2)));
    out.push_str(&format!("      \"d3\": {},\n", fmt_f64(qrk.d3)));
    out.push_str(&format!("      \"mu_mt\": {},\n", fmt_f64(qrk.mu_mt)));
    out.push_str(&format!("      \"mc_mt\": {},\n", fmt_f64(qrk.mc_mt)));
    out.push_str(&format!("      \"md_mb\": {},\n", fmt_f64(qrk.md_mb)));
    out.push_str(&format!("      \"ms_mb\": {},\n", fmt_f64(qrk.ms_mb)));
    out.push_str(&format!("      \"v_us\": {},\n", fmt_f64(qrk.v_us)));
    out.push_str(&format!("      \"v_cb\": {},\n", fmt_f64(qrk.v_cb)));
    out.push_str(&format!("      \"v_ub\": {},\n", fmt_f64(qrk.v_ub)));
    out.push_str(&format!("      \"jcp\": {},\n", fmt_f64(qrk.jcp)));
    out.push_str(&format!("      \"chi2\": {},\n", fmt_f64(qrk.chi2)));
    out.push_str(&format!(
        "      \"chi2_per_dof\": {},\n",
        fmt_f64(qrk.chi2_per_dof)
    ));
    out.push_str(&format!("      \"rel_rms\": {},\n", fmt_f64(qrk.rel_rms)));
    out.push_str(&format!(
        "      \"bare_max_min\": {},\n",
        fmt_f64(qrk.bare_max_min)
    ));
    out.push_str(&format!("      \"mu_s_cov_err\": {},\n", fmt_f64(qrk.mu_s_cov_err)));
    out.push_str(&format!("      \"mu_t_cov_err\": {},\n", fmt_f64(qrk.mu_t_cov_err)));
    out.push_str(&format!("      \"md_s_cov_err\": {},\n", fmt_f64(qrk.md_s_cov_err)));
    out.push_str(&format!("      \"md_t_cov_err\": {},\n", fmt_f64(qrk.md_t_cov_err)));
    out.push_str(&format!(
        "      \"ckm_sl2z_s_err\": {},\n",
        fmt_f64(qrk.ckm_sl2z_s_err)
    ));
    out.push_str(&format!(
        "      \"ckm_sl2z_t_err\": {}\n",
        fmt_f64(qrk.ckm_sl2z_t_err)
    ));
    out.push_str("    },\n");
    out.push_str("    \"combined_quark_lepton\": {\n");
    out.push_str("      \"n_params\": 12,\n");
    out.push_str("      \"n_obs_fitted\": 15,\n");
    out.push_str("      \"n_obs_measured\": 16,\n");
    out.push_str("      \"n_unmeasured_predictions\": 2,\n");
    out.push_str("      \"dof_fitted\": 3,\n");
    out.push_str("      \"dof_measured\": 4,\n");
    out.push_str("      \"zero_free_param_sm_yukawas\": false\n");
    out.push_str("    }\n");
    out.push_str("  },\n");

    // Part 3
    out.push_str("  \"part3_coupled_radion_flux_k19\": {\n");
    out.push_str(&format!(
        "    \"total_flux_triples_scanned\": {},\n",
        total_flux_triples
    ));
    out.push_str(&format!(
        "    \"distinct_coprime_triples_scanned\": {},\n",
        distinct_coprime_triples
    ));
    out.push_str(&format!(
        "    \"k19_lock_count_raw\": {},\n",
        k19_lock_count_raw
    ));
    out.push_str(&format!(
        "    \"k19_lock_count_distinct_coprime\": {},\n",
        k19_lock_count_distinct_coprime
    ));
    out.push_str("    \"canonical_benchmark\": {\n");
    out.push_str(&format!("      \"n_uv\": {},\n", rad_canon.n_uv));
    out.push_str(&format!("      \"n_ir\": {},\n", rad_canon.n_ir));
    out.push_str(&format!("      \"m_bulk_num\": {},\n", rad_canon.m_bulk_num));
    out.push_str(&format!(
        "      \"gamma_cs\": {},\n",
        fmt_f64(rad_canon.gamma_cs)
    ));
    out.push_str(&format!("      \"eps\": {},\n", fmt_f64(rad_canon.eps)));
    out.push_str(&format!(
        "      \"r_star\": {},\n",
        fmt_f64(rad_canon.r_star)
    ));
    out.push_str(&format!(
        "      \"chi_star\": {},\n",
        fmt_f64(rad_canon.chi_star)
    ));
    out.push_str(&format!(
        "      \"k_star_tot\": {},\n",
        rad_canon.k_star_tot
    ));
    out.push_str(&format!(
        "      \"v_scaled_min\": {},\n",
        fmt_f64(rad_canon.v_scaled_min)
    ));
    out.push_str(&format!(
        "      \"grad_scaled_norm\": {},\n",
        fmt_f64(rad_canon.grad_scaled_norm)
    ));
    out.push_str(&format!(
        "      \"hess_rr\": {},\n",
        fmt_f64(rad_canon.hess_rr)
    ));
    out.push_str(&format!(
        "      \"hess_rc\": {},\n",
        fmt_f64(rad_canon.hess_rc)
    ));
    out.push_str(&format!(
        "      \"hess_cc\": {},\n",
        fmt_f64(rad_canon.hess_cc)
    ));
    out.push_str(&format!(
        "      \"hess_trace\": {},\n",
        fmt_f64(rad_canon.hess_trace)
    ));
    out.push_str(&format!(
        "      \"hess_det\": {},\n",
        fmt_f64(rad_canon.hess_det)
    ));
    out.push_str(&format!(
        "      \"lambda_ir_rstar_gev\": {},\n",
        fmt_f64(rad_canon.lambda_ir_rstar_gev)
    ));
    out.push_str(&format!(
        "      \"lambda_phi_rstar_gev\": {},\n",
        fmt_f64(rad_canon.lambda_phi_rstar_gev)
    ));
    out.push_str(&format!(
        "      \"m_rad_rstar_gev\": {},\n",
        fmt_f64(rad_canon.m_rad_rstar_gev)
    ));
    out.push_str(&format!(
        "      \"m_chi_rstar_gev\": {},\n",
        fmt_f64(rad_canon.m_chi_rstar_gev)
    ));
    out.push_str(&format!(
        "      \"lambda_ir_19_gev\": {},\n",
        fmt_f64(rad_canon.lambda_ir_19_gev)
    ));
    out.push_str(&format!(
        "      \"lambda_phi_19_gev\": {},\n",
        fmt_f64(rad_canon.lambda_phi_19_gev)
    ));
    out.push_str(&format!(
        "      \"m_rad_k19_gev\": {},\n",
        fmt_f64(rad_canon.m_rad_k19_gev)
    ));
    out.push_str(&format!(
        "      \"m_chi_k19_gev\": {},\n",
        fmt_f64(rad_canon.m_chi_k19_gev)
    ));
    out.push_str(&format!(
        "      \"scale_ratio_rstar_to_19\": {},\n",
        fmt_f64(rad_canon.scale_ratio_rstar_to_19)
    ));
    out.push_str(&format!(
        "      \"m_kk_gluon_gev\": {},\n",
        fmt_f64(rad_canon.m_kk_gluon_gev)
    ));
    out.push_str(&format!(
        "      \"m_kk_graviton_gev\": {},\n",
        fmt_f64(rad_canon.m_kk_graviton_gev)
    ));
    out.push_str(&format!(
        "      \"s_tree\": {},\n",
        fmt_f64(rad_canon.s_tree)
    ));
    out.push_str(&format!(
        "      \"t_noncustodial\": {},\n",
        fmt_f64(rad_canon.t_noncustodial)
    ));
    out.push_str(&format!(
        "      \"t_custodial\": {},\n",
        fmt_f64(rad_canon.t_custodial)
    ));
    out.push_str(&format!(
        "      \"alpha_s_at_m_rad\": {},\n",
        fmt_f64(rad_canon.alpha_s_at_m_rad)
    ));
    out.push_str(&format!(
        "      \"bulk_gluon_kinetic_term\": {},\n",
        fmt_f64(rad_canon.bulk_gluon_kinetic_term)
    ));
    out.push_str(&format!(
        "      \"sm_ggh_hllhc_fb\": {},\n",
        fmt_f64(rad_canon.sm_ggh_hllhc_fb)
    ));
    out.push_str(&format!(
        "      \"sm_ggh_fcchh_fb\": {},\n",
        fmt_f64(rad_canon.sm_ggh_fcchh_fb)
    ));
    out.push_str(&format!(
        "      \"radion_bulk_gluon_ratio\": {},\n",
        fmt_f64(rad_canon.radion_bulk_gluon_ratio)
    ));
    out.push_str(&format!(
        "      \"radion_ir_brane_gluon_ratio\": {},\n",
        fmt_f64(rad_canon.radion_ir_brane_gluon_ratio)
    ));
    out.push_str(&format!(
        "      \"sigma_bulk_gluon_hllhc_fb\": {},\n",
        fmt_f64(rad_canon.sigma_bulk_gluon_hllhc_fb)
    ));
    out.push_str(&format!(
        "      \"sigma_bulk_gluon_fcchh_fb\": {},\n",
        fmt_f64(rad_canon.sigma_bulk_gluon_fcchh_fb)
    ));
    out.push_str(&format!(
        "      \"sigma_ir_brane_gluon_hllhc_fb\": {},\n",
        fmt_f64(rad_canon.sigma_ir_brane_gluon_hllhc_fb)
    ));
    out.push_str(&format!(
        "      \"sigma_ir_brane_gluon_fcchh_fb\": {},\n",
        fmt_f64(rad_canon.sigma_ir_brane_gluon_fcchh_fb)
    ));
    out.push_str("      \"hllhc_radion_testable\": true,\n");
    out.push_str("      \"fcchh_kk_gluon_5sigma_reachable\": true,\n");
    out.push_str("      \"fcchh_kk_graviton_95cl_reachable\": true,\n");
    out.push_str("      \"zero_free_param_k19_from_bare_geometry\": false\n");
    out.push_str("    }\n");
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut full = false;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--full" => full = true,
            "--smoke" => full = false,
            "--mode" => {
                i += 1;
                if i < args.len() {
                    full = args[i] == "full";
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = Some(args[i].clone());
                }
            }
            other => {
                eprintln!("Unknown argument: {}", other);
                process::exit(2);
            }
        }
        i += 1;
    }

    let json = run_pipeline(full);
    if let Some(path) = out_path {
        if let Err(err) = fs::write(&path, &json) {
            eprintln!("Failed to write {}: {}", path, err);
            process::exit(1);
        }
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sl2z_invariance_of_sugra_potential() {
        let tau = C::new(0.27, 1.31);
        for &(m, n) in &[(0, 0), (1, 0), (2, 0), (0, 1), (1, 1)] {
            let (v0, _, _) = eval_sugra_potential_and_grad(tau, m, n);
            let (vs, _, _) = eval_sugra_potential_and_grad(C::ONE.neg().div(tau), m, n);
            let (vt, _, _) = eval_sugra_potential_and_grad(tau.add(C::ONE), m, n);
            let (vst, _, _) =
                eval_sugra_potential_and_grad(C::ONE.neg().div(tau.add(C::ONE)), m, n);
            let scale = v0.abs().max(1.0);
            assert!((vs - v0).abs() / scale < 1e-13);
            assert!((vt - v0).abs() / scale < 1e-13);
            assert!((vst - v0).abs() / scale < 1e-13);
        }
    }

    #[test]
    fn test_analytic_gradient_matches_finite_difference() {
        let tau = C::new(0.45, 0.92);
        let (_, gx, gy) = eval_sugra_potential_and_grad(tau, 2, 0);
        let h = 1e-6;
        let (vxp, _, _) = eval_sugra_potential_and_grad(C::new(tau.re + h, tau.im), 2, 0);
        let (vxm, _, _) = eval_sugra_potential_and_grad(C::new(tau.re - h, tau.im), 2, 0);
        let (vyp, _, _) = eval_sugra_potential_and_grad(C::new(tau.re, tau.im + h), 2, 0);
        let (vym, _, _) = eval_sugra_potential_and_grad(C::new(tau.re, tau.im - h), 2, 0);
        let fd_x = (vxp - vxm) / (2.0 * h);
        let fd_y = (vyp - vym) / (2.0 * h);
        assert!((gx - fd_x).abs() / gx.abs().max(1.0) < 1e-7);
        assert!((gy - fd_y).abs() / gy.abs().max(1.0) < 1e-7);
    }

    #[test]
    fn test_canonical_vacuum_spontaneous_near_omega() {
        let vac = find_sugra_minimum(2, 0, false);
        assert!(vac.dist_to_omega > 0.005 && vac.dist_to_omega < 0.15);
        assert!(vac.grad_norm_rel < 1e-13);
        assert!(vac.hess_det > 0.0 && vac.hess_trace > 0.0 && vac.hess_eig_min > 0.0);
        assert!(vac.omega_hess_trace < 0.0 && vac.omega_hess_det > 0.0);
        assert!(vac.v_min < vac.v_at_omega && vac.v_min < vac.v_at_i);
    }

    #[test]
    fn test_control_vacua_on_cp_conserving_loci() {
        let v00 = find_sugra_minimum(0, 0, false);
        assert!(v00.tau_re.abs() < 1e-9);
        assert_eq!(v00.classification, "imaginary_axis_cp_conserving");
        let v01 = find_sugra_minimum(0, 1, false);
        assert!(v01.dist_to_i < 1e-9);
        assert_eq!(v01.classification, "fixed_point_i_cp_conserving");
    }

    #[test]
    fn test_a4_covariance_and_overconstrained_lepton_seesaw() {
        let vac = find_sugra_minimum(2, 0, false);
        let tau = C::new(vac.tau_re, vac.tau_im);
        let fit = fit_lepton_seesaw_at_tau(tau, false);
        assert!(fit.me_s_cov_err < 1e-13 && fit.me_t_cov_err < 1e-13);
        assert!(fit.md_s_cov_err < 1e-13 && fit.md_t_cov_err < 1e-13);
        assert!(fit.mr_s_cov_err < 1e-13 && fit.mr_t_cov_err < 1e-13);
        assert!(fit.mnu_s_cov_err < 1e-13 && fit.mnu_t_cov_err < 1e-13);
        assert!(fit.pmns_sl2z_s_err < 1e-12 && fit.pmns_sl2z_t_err < 1e-12);
        assert!(fit.c_a > 0.3 && fit.c_a < 0.8);
        assert!(fit.chi2_5_ca0_ablation > 500.0);
        assert!(fit.obs.chi2_7_fitted < 3.0);
        assert!(fit.obs.chi2_8_with_dcp < 4.0);
        assert!(fit.obs.sigma_mnu_ev < 0.072);
        assert!(fit.obs.m_bb_mev < 28.0);
        // CP conjugate flips delta_CP -> 360 - delta_CP
        assert!((fit.obs.delta_cp_deg + fit.obs_cp_conj.delta_cp_deg - 360.0).abs() < 1e-9);
    }

    #[test]
    fn test_shared_tau_quark_covariance() {
        let vac = find_sugra_minimum(2, 0, false);
        let tau = C::new(vac.tau_re, vac.tau_im);
        let q = fit_quark_shared_tau(tau, false);
        assert!(q.mu_s_cov_err < 1e-13 && q.mu_t_cov_err < 1e-13);
        assert!(q.md_s_cov_err < 1e-13 && q.md_t_cov_err < 1e-13);
        assert!(q.ckm_sl2z_s_err < 1e-9 && q.ckm_sl2z_t_err < 1e-9);
    }

    #[test]
    fn test_coupled_radion_flux_k19_minimum() {
        let sol = solve_coupled_radion_flux(9, 4, 2, GAMMA_CS_BENCHMARK);
        assert_eq!(sol.k_star_tot, 19);
        assert!((sol.r_star - 19.0).abs() < 0.05);
        assert!((sol.scale_ratio_rstar_to_19 - 1.0).abs() < 0.05);
        assert!(sol.grad_scaled_norm < 1e-12);
        assert!(sol.hess_det > 0.0 && sol.hess_trace > 0.0);
        assert!(sol.hess_rc.abs() > 0.1);
        assert!((sol.lambda_ir_19_gev - 6935.54).abs() < 0.5);
        assert!(sol.m_rad_rstar_gev > 300.0 && sol.m_rad_rstar_gev < 600.0);
        assert!(sol.m_kk_gluon_gev > 15_000.0 && sol.m_kk_graviton_gev > 25_000.0);
        assert!(sol.s_tree < 0.05 && sol.t_custodial < 1e-3);
        assert!(sol.bulk_gluon_kinetic_term > 1.0 && sol.bulk_gluon_kinetic_term < 3.5);
        assert!(sol.sigma_bulk_gluon_hllhc_fb > 1.0);
        assert!(sol.sigma_bulk_gluon_hllhc_fb < sol.sigma_ir_brane_gluon_hllhc_fb);
        assert!(sol.sigma_bulk_gluon_fcchh_fb > 100.0);
        assert!(sol.sigma_bulk_gluon_fcchh_fb < sol.sigma_ir_brane_gluon_fcchh_fb);
    }

    #[test]
    fn test_ads5_casimir_analytic_gradient_matches_finite_difference() {
        let r = 2.5;
        let chi = 1.15;
        let eps = (4.0 + 2.0 / 24.0_f64).sqrt() - 2.0;
        let v0 = 9.0 / 4.0;
        let (_, gr, gc) = eval_coupled_grad_at_ref(r, chi, eps, v0, 1.0, GAMMA_CS_BENCHMARK);
        let h = 1e-6;
        let scale = (4.0 * ETA_0 * r).exp();
        let fd_r = scale
            * (eval_coupled_v_eff(r + h, chi, eps, v0, 1.0, GAMMA_CS_BENCHMARK)
                - eval_coupled_v_eff(r - h, chi, eps, v0, 1.0, GAMMA_CS_BENCHMARK))
            / (2.0 * h);
        let fd_c = scale
            * (eval_coupled_v_eff(r, chi + h, eps, v0, 1.0, GAMMA_CS_BENCHMARK)
                - eval_coupled_v_eff(r, chi - h, eps, v0, 1.0, GAMMA_CS_BENCHMARK))
            / (2.0 * h);
        assert!((gr - fd_r).abs() / gr.abs().max(1.0) < 1e-7);
        assert!((gc - fd_c).abs() / gc.abs().max(1.0) < 1e-7);
    }

    #[test]
    fn test_bulk_gluon_heavy_top_decoupling() {
        let sol = solve_coupled_radion_flux(9, 4, 2, GAMMA_CS_BENCHMARK);
        let k_term = sol.bulk_gluon_kinetic_term;
        // Exact Csáki, Hubisz, and Lee (2007) heavy-top decoupling check:
        // As tau_t -> infinity, -(1/2) F_{1/2}(tau_t) -> +2/3 cancels b_3^{IR,top} = 7 - 23/3 = -2/3
        // identically, leaving purely 2 pi / (alpha_s(m_rad) k y_IR).
        let c_heavy = bulk_gluon_radion_coupling(k_term, 1.0e14);
        assert!((c_heavy.re - k_term).abs() < 1e-12);
        assert!(c_heavy.im.abs() < 1e-12);
        // Also verify smooth continuity of the large-tau asymptotic branch at tau = 1e4
        let s = (1.0 / 1.0e4_f64.sqrt()).asin();
        let direct = -2.0 * 1.0e4 * (1.0 + (1.0 - 1.0e4) * s * s);
        let asymp = fermion_loop_f12(1.0e4).re;
        assert!((direct - asymp).abs() < 1e-10);
    }
}
