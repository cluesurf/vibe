#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::process;
use std::time::Instant;

// ============================================================================
// Constants & Experimental Reference Targets (PDG 2024 / NuFIT 6.0 2024)
// ============================================================================

const MODULAR_Q_TERMS: usize = 45;

// Model A canonical j-threshold coupling alpha_up in V_up = C_up (1 + alpha_up |j/1728|^{2/3})
const CANONICAL_ALPHA_UP: f64 = 0.005;
const TARGET_V_DS: f64 = 1.0e-6;

// Model B canonical KKLT (2003) benchmark parameters: W = W_0 + A e^{-a T}
const KKLT_W0: f64 = -1.0e-4;
const KKLT_A: f64 = 1.0;
const KKLT_SMALL_A: f64 = 0.1;
const KKLT_TARGET_V_DS: f64 = 1.0e-18;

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
// Exact Complex Arithmetic & 3x3 / 2x2 Linear Algebra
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
        C::new(re, if self.im < 0.0 { -im_abs } else { im_abs })
    }
}

type Mat2 = [[C; 2]; 2];
type Mat3 = [[C; 3]; 3];

fn mat2_mul(a: &Mat2, b: &Mat2) -> Mat2 {
    let mut out = [[C::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = a[i][0].mul(b[0][j]).add(a[i][1].mul(b[1][j]));
        }
    }
    out
}

fn mat2_vec(a: &Mat2, v: &[C; 2]) -> [C; 2] {
    [
        a[0][0].mul(v[0]).add(a[0][1].mul(v[1])),
        a[1][0].mul(v[0]).add(a[1][1].mul(v[1])),
    ]
}

fn mat2_diff_norm(a: &Mat2, b: &Mat2) -> f64 {
    let mut s = 0.0;
    for i in 0..2 {
        for j in 0..2 {
            s += a[i][j].sub(b[i][j]).norm_sq();
        }
    }
    s.sqrt()
}

fn vec2_rel_err(a: &[C; 2], b: &[C; 2]) -> f64 {
    let d = (a[0].sub(b[0]).norm_sq() + a[1].sub(b[1]).norm_sq()).sqrt();
    let n = (a[0].norm_sq() + a[1].norm_sq())
        .sqrt()
        .max((b[0].norm_sq() + b[1].norm_sq()).sqrt())
        .max(1e-30);
    d / n
}

fn vec3_rel_err(a: &[C; 3], b: &[C; 3]) -> f64 {
    let d = (a[0].sub(b[0]).norm_sq() + a[1].sub(b[1]).norm_sq() + a[2].sub(b[2]).norm_sq()).sqrt();
    let n = (a[0].norm_sq() + a[1].norm_sq() + a[2].norm_sq())
        .sqrt()
        .max((b[0].norm_sq() + b[1].norm_sq() + b[2].norm_sq()).sqrt())
        .max(1e-30);
    d / n
}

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

fn mat_vec3(a: &Mat3, v: &[C; 3]) -> [C; 3] {
    let mut out = [C::ZERO; 3];
    for i in 0..3 {
        let mut s = C::ZERO;
        for k in 0..3 {
            s = s.add(a[i][k].mul(v[k]));
        }
        out[i] = s;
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

fn mat_add_scaled(a: &Mat3, b: &Mat3, sb: f64) -> Mat3 {
    let mut out = [[C::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][j].add(b[i][j].scale(sb));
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
    let (a, b, c) = (m[0][0], m[0][1], m[0][2]);
    let (d, e, f) = (m[1][0], m[1][1], m[1][2]);
    let (g, h, i) = (m[2][0], m[2][1], m[2][2]);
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
        let (mut p, mut q, mut max_off) = (0, 1, 0.0);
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
        let phase = a[p][q].scale(1.0 / max_off);
        let tau = (a[q][q].re - a[p][p].re) / (2.0 * max_off);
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
        a = mat_mul(&mat_mul(&mat_dagger(&g), &a), &g);
        u = mat_mul(&u, &g);
    }
    let mut idx = [0usize, 1, 2];
    let raw = [a[0][0].re * scale, a[1][1].re * scale, a[2][2].re * scale];
    idx.sort_by(|&i, &j| raw[i].total_cmp(&raw[j]));
    let evals = [raw[idx[0]], raw[idx[1]], raw[idx[2]]];
    let mut u_s = [[C::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            u_s[r][c] = u[r][idx[c]];
        }
    }
    (evals, u_s)
}

fn takagi_3x3(m_sym: &Mat3) -> ([f64; 3], Mat3) {
    let (evals, mut u) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(m_sym), m_sym));
    let masses = [
        evals[0].max(0.0).sqrt(),
        evals[1].max(0.0).sqrt(),
        evals[2].max(0.0).sqrt(),
    ];
    let diag = mat_mul(&mat_mul(&mat_transpose(&u), m_sym), &u);
    for col in 0..3 {
        let mag = diag[col][col].abs();
        if mag > 1e-30 {
            let inv_sqrt_phase = diag[col][col].scale(1.0 / mag).conj().sqrt();
            for row in 0..3 {
                u[row][col] = u[row][col].mul(inv_sqrt_phase);
            }
        }
    }
    (masses, u)
}

// ============================================================================
// Part 1: Modular Forms, CFIQL AdS Potential, Model A (Exact SL(2,Z) Uplift),
//         P(tau)^{-p} / P(tau)^{+q} Phase Controls & Model B (KKLT Finite Barrier)
// ============================================================================

#[derive(Clone, Copy)]
struct ModularFormsCore {
    eta: C,
    e2: C,
    e4: C,
    e6: C,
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
    let (mut s1, mut s3, mut s5) = (C::ZERO, C::ZERO, C::ZERO);
    let mut qn = q;
    for n in 1..=MODULAR_Q_TERMS {
        let nf = n as f64;
        let term = qn.div(C::ONE.sub(qn));
        s1 = s1.add(term.scale(nf));
        s3 = s3.add(term.scale(nf * nf * nf));
        s5 = s5.add(term.scale(nf * nf * nf * nf * nf));
        qn = qn.mul(q);
    }
    ModularFormsCore {
        eta,
        e2: C::ONE.sub(s1.scale(24.0)),
        e4: C::ONE.add(s3.scale(240.0)),
        e6: C::ONE.sub(s5.scale(504.0)),
    }
}

fn eval_cfiql_and_grad(tau: C, m: i32, n: i32) -> (f64, f64, f64) {
    let mf = eval_modular_forms_core(tau);
    let (e2, e4, e6, eta) = (mf.e2, mf.e4, mf.e6, mf.eta);
    let d_e2 = e2.mul(e2).sub(e4).scale(1.0 / 12.0);
    let d_e4 = e2.mul(e4).sub(e6).scale(1.0 / 3.0);
    let d_e6 = e2.mul(e6).sub(e4.mul(e4)).scale(0.5);
    let (mf_f, nf_f) = (m as f64, n as f64);
    let p_eta = 6 + 12 * m + 8 * n;
    let eta_inv_p = C::ONE.div(eta.powi(p_eta));
    let (e6_m, e4_n) = (e6.powi(m), e4.powi(n));
    let h = e6_m.mul(e4_n);
    let w = h.mul(eta_inv_p);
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
    let term_a = w_tt
        .add(k_t.mul(w_t).scale(4.0 / 3.0))
        .add(k_t.mul(k_t).mul(w).scale(2.0 / 3.0));
    let dv_dtau = term_a
        .mul(dw.conj())
        .scale(k_tt_inv)
        .sub(dw.mul(w.conj()).scale(2.0))
        .scale(e_k);
    (v, 2.0 * dv_dtau.re, -2.0 * dv_dtau.im)
}

/// Exact SL(2, Z)-invariant modular invariant P(tau) = (2 Im tau) |eta(tau)|^4
/// and uplift V_P(tau) = C_up * P(tau)^{-p}.
fn eval_p_invariant(tau: C) -> f64 {
    let mf = eval_modular_forms_core(tau);
    (2.0 * tau.im) * mf.eta.norm_sq() * mf.eta.norm_sq()
}

fn eval_p_uplift_and_grad(tau: C, c_up: f64, p_exp: f64) -> (f64, f64, f64) {
    let mf = eval_modular_forms_core(tau);
    let y = tau.im;
    let p_inv = (2.0 * y) * mf.eta.norm_sq() * mf.eta.norm_sq();
    let v_up = c_up * p_inv.powf(-p_exp);
    let e2_hat_re = mf.e2.re - 3.0 / (PI * y);
    let e2_hat_im = mf.e2.im;
    let coeff = (p_exp * PI / 3.0) * v_up;
    (v_up, coeff * e2_hat_im, coeff * e2_hat_re)
}

/// Exact SL(2, Z)-invariant nilpotent Goldstino j-threshold uplift (Model A):
/// K = -3 ln(2 Im tau) + (X Xbar) / ((2 Im tau)^3 (1 + alpha_up |j(tau)/1728|^{2/3})),
/// W = W_CFIQL(tau) + M^2 X  (X^2 = 0, C_up = M^4),
/// yielding V_up(tau) = C_up (1 + (alpha_up / 144) |E_4(tau) / eta(tau)^8|^2).
fn eval_j_uplift_and_grad(tau: C, c_up: f64, alpha_up: f64) -> (f64, f64, f64) {
    let mf = eval_modular_forms_core(tau);
    let eta8 = mf.eta.powi(8);
    let f = mf.e4.div(eta8);
    let df_dtau = C::new(0.0, 2.0 * PI).mul(mf.e6.div(eta8).scale(-1.0 / 3.0));
    let a_raw = alpha_up / 144.0;
    let v_up = c_up * (1.0 + a_raw * f.norm_sq());
    let dv_dtau = df_dtau.mul(f.conj()).scale(c_up * a_raw);
    (v_up, 2.0 * dv_dtau.re, -2.0 * dv_dtau.im)
}

fn eval_total_model_a(tau: C, c_up: f64, alpha_up: f64) -> (f64, f64, f64) {
    let (v0, gx0, gy0) = eval_cfiql_and_grad(tau, 2, 0);
    let (vu, gxu, gyu) = eval_j_uplift_and_grad(tau, c_up, alpha_up);
    (v0 + vu, gx0 + gxu, gy0 + gyu)
}

fn eval_hessian<F: Fn(C) -> (f64, f64, f64)>(
    tau: C,
    f: &F,
) -> (f64, f64, f64, f64, f64, f64, f64) {
    let h = 1e-6;
    let (_, gxp, gyp) = f(C::new(tau.re + h, tau.im));
    let (_, gxm, gym) = f(C::new(tau.re - h, tau.im));
    let (_, gxp2, gyp2) = f(C::new(tau.re, tau.im + h));
    let (_, gxm2, gym2) = f(C::new(tau.re, tau.im - h));
    let hxx = (gxp - gxm) / (2.0 * h);
    let hyy = (gyp2 - gym2) / (2.0 * h);
    let hxy = 0.5 * ((gyp - gym) / (2.0 * h) + (gxp2 - gxm2) / (2.0 * h));
    let tr = hxx + hyy;
    let det = hxx * hyy - hxy * hxy;
    let disc = (tr * tr - 4.0 * det).max(0.0).sqrt();
    (hxx, hxy, hyy, tr, det, 0.5 * (tr - disc), 0.5 * (tr + disc))
}

fn refine_2d<F: Fn(C) -> (f64, f64, f64)>(seed: C, f: &F) -> C {
    let mut tau = seed;
    for _ in 0..100 {
        let (v0, gx, gy) = f(tau);
        let gnorm = gx.hypot(gy);
        let (hxx, hxy, hyy, tr, det, eig_min, _) = eval_hessian(tau, f);
        if gnorm < 1e-7 && eig_min > 0.0 && det > 0.0 {
            break;
        }
        let (dx, dy) = if eig_min > 0.0 && det > 0.0 {
            (-(hyy * gx - hxy * gy) / det, -(-hxy * gx + hxx * gy) / det)
        } else {
            let shift = (-eig_min).max(0.0) + 0.1 * tr.abs().max(1.0);
            let (a00, a11) = (hxx + shift, hyy + shift);
            let d_reg = a00 * a11 - hxy * hxy;
            if d_reg > 0.0 {
                (
                    -(a11 * gx - hxy * gy) / d_reg,
                    -(-hxy * gx + a00 * gy) / d_reg,
                )
            } else {
                (
                    -1e-3 * gx / gnorm.max(1e-30),
                    -1e-3 * gy / gnorm.max(1e-30),
                )
            }
        };
        let mut alpha = 1.0;
        let mut improved = false;
        let pos_def = eig_min > 0.0 && det > 0.0;
        for _ in 0..30 {
            let (nx, ny) = (tau.re + alpha * dx, tau.im + alpha * dy);
            if ny > 0.6 {
                let cand = C::new(nx, ny);
                let (vc, cgx, cgy) = f(cand);
                if vc.is_finite() && (vc < v0 || (pos_def && cgx.hypot(cgy) < gnorm)) {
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

struct ModelAResult {
    alpha_up: f64,
    c_up: f64,
    tau_ads_re: f64,
    tau_ads_im: f64,
    v_ads: f64,
    tau_ds_re: f64,
    tau_ds_im: f64,
    tau_ds_abs: f64,
    dist_to_omega: f64,
    shift_from_ads: f64,
    v_total_ds: f64,
    v_cfiql_at_ds: f64,
    v_uplift_at_ds: f64,
    grad_norm_raw: f64,
    grad_norm_rel_to_uplift: f64,
    hess_eig_min: f64,
    hess_eig_max: f64,
    hess_trace: f64,
    hess_det: f64,
    v_at_omega: f64,
    v_at_i: f64,
    v_at_y3: f64,
    omega_hess_trace: f64,
    omega_hess_det: f64,
    sl2z_s_rel_err: f64,
    sl2z_t_rel_err: f64,
    sl2z_st_rel_err: f64,
    p_inv_s_rel_err: f64,
    p_inv_t_rel_err: f64,
    alpha_cp_crit: f64,
    p1_control_tau_abs: f64,
    p3_control_omega_eig_min: f64,
    q1_control_tau_re: f64,
}

fn solve_model_a_at(alpha_up: f64, tau_ads: C) -> (f64, C) {
    let mut lo = 1.0e7;
    let mut hi = 4.0e7;
    let mut tau_cur = tau_ads;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        tau_cur = refine_2d(tau_cur, &|t| eval_total_model_a(t, mid, alpha_up));
        let (v, _, _) = eval_total_model_a(tau_cur, mid, alpha_up);
        if v < TARGET_V_DS {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let c_up = 0.5 * (lo + hi);
    tau_cur = refine_2d(tau_cur, &|t| eval_total_model_a(t, c_up, alpha_up));
    (c_up, tau_cur)
}

fn run_model_a() -> ModelAResult {
    let tau_ads = refine_2d(C::new(0.492_066, 0.875_394), &|t| {
        eval_cfiql_and_grad(t, 2, 0)
    });
    let (v_ads, _, _) = eval_cfiql_and_grad(tau_ads, 2, 0);

    let (c_up, tau_ds) = solve_model_a_at(CANONICAL_ALPHA_UP, tau_ads);
    let (v_total_ds, gx, gy) = eval_total_model_a(tau_ds, c_up, CANONICAL_ALPHA_UP);
    let (v_cfiql_at_ds, _, _) = eval_cfiql_and_grad(tau_ds, 2, 0);
    let (v_uplift_at_ds, _, _) = eval_j_uplift_and_grad(tau_ds, c_up, CANONICAL_ALPHA_UP);
    let (_, _, _, hess_trace, hess_det, hess_eig_min, hess_eig_max) =
        eval_hessian(tau_ds, &|t| eval_total_model_a(t, c_up, CANONICAL_ALPHA_UP));

    let omega = C::new(0.5, 0.5 * 3.0_f64.sqrt());
    let (v_at_omega, _, _) = eval_total_model_a(omega, c_up, CANONICAL_ALPHA_UP);
    let (v_at_i, _, _) = eval_total_model_a(C::new(0.0, 1.0), c_up, CANONICAL_ALPHA_UP);
    let (v_at_y3, _, _) = eval_total_model_a(C::new(0.5, 3.0), c_up, CANONICAL_ALPHA_UP);
    let (_, _, _, omega_hess_trace, omega_hess_det, _, _) =
        eval_hessian(omega, &|t| eval_total_model_a(t, c_up, CANONICAL_ALPHA_UP));

    // Exact SL(2, Z) invariance at generic interior test point tau_test = 0.27 + 1.31 i
    // and at tau_ds (normalize by V_uplift scale ~ 2.49e7 so near-zero cancellation doesn't mask precision)
    let scale = v_uplift_at_ds.abs().max(1.0);
    let (v_s, _, _) = eval_total_model_a(C::ONE.neg().div(tau_ds), c_up, CANONICAL_ALPHA_UP);
    let (v_t, _, _) = eval_total_model_a(tau_ds.add(C::ONE), c_up, CANONICAL_ALPHA_UP);
    let (v_st, _, _) = eval_total_model_a(
        C::ONE.neg().div(tau_ds.add(C::ONE)),
        c_up,
        CANONICAL_ALPHA_UP,
    );
    let sl2z_s_rel_err = (v_s - v_total_ds).abs() / scale;
    let sl2z_t_rel_err = (v_t - v_total_ds).abs() / scale;
    let sl2z_st_rel_err = (v_st - v_total_ds).abs() / scale;

    // Exact SL(2, Z) invariance of P(tau) = (2 Im tau) |eta(tau)|^4
    let t_test = C::new(0.27, 1.31);
    let p0 = eval_p_invariant(t_test);
    let ps = eval_p_invariant(C::ONE.neg().div(t_test));
    let pt = eval_p_invariant(t_test.add(C::ONE));
    let p_inv_s_rel_err = (ps - p0).abs() / p0;
    let p_inv_t_rel_err = (pt - p0).abs() / p0;

    // Exact pitchfork CP-restoration threshold alpha_cp_crit where omega Hessian flips from <0 to >0
    let mut a_lo = 0.01;
    let mut a_hi = 0.15;
    for _ in 0..60 {
        let a_mid = 0.5 * (a_lo + a_hi);
        let c_mid = -v_ads; // exact at omega since j(omega) = 0
        let (_, _, _, tr_m, _, _, _) =
            eval_hessian(omega, &|t| eval_total_model_a(t, c_mid, a_mid));
        if tr_m < 0.0 {
            a_lo = a_mid;
        } else {
            a_hi = a_mid;
        }
    }
    let alpha_cp_crit = 0.5 * (a_lo + a_hi);

    // Non-sequestered P(tau)^{-p} and P(tau)^{+q} boundary-collapse controls:
    // p = 1 (k_X = 2): collapses onto CP-conserving unit-circle arc |tau| = 1
    let mut lo1 = 1.0e7;
    let mut hi1 = 3.0e7;
    let mut t_p1 = tau_ads;
    for _ in 0..60 {
        let mid = 0.5 * (lo1 + hi1);
        t_p1 = refine_2d(t_p1, &|t| {
            let (v0, gx0, gy0) = eval_cfiql_and_grad(t, 2, 0);
            let (vu, gxu, gyu) = eval_p_uplift_and_grad(t, mid, 1.0);
            (v0 + vu, gx0 + gxu, gy0 + gyu)
        });
        let v = eval_cfiql_and_grad(t_p1, 2, 0).0 + eval_p_uplift_and_grad(t_p1, mid, 1.0).0;
        if v < TARGET_V_DS {
            lo1 = mid;
        } else {
            hi1 = mid;
        }
    }
    let p1_control_tau_abs = t_p1.abs();

    // p = 3 (k_X = 0 unwarped anti-D3): collapses directly onto CP-conserving fixed point omega (eig_min > 0)
    let p_om = eval_p_invariant(omega);
    let c_up_p3 = (-v_ads) * p_om.powi(3);
    let (_, _, _, _, _, p3_control_omega_eig_min, _) = eval_hessian(omega, &|t| {
        let (v0, gx0, gy0) = eval_cfiql_and_grad(t, 2, 0);
        let (vu, gxu, gyu) = eval_p_uplift_and_grad(t, c_up_p3, 3.0);
        (v0 + vu, gx0 + gxu, gy0 + gyu)
    });

    // q = 1 (p = -1, k_X = 4 holomorphic cusp form eta^2): collapses onto CP-conserving Re(tau) = 0.5
    let mut loq = 1.0e7;
    let mut hiq = 6.0e7;
    let mut t_q1 = tau_ads;
    for _ in 0..60 {
        let mid = 0.5 * (loq + hiq);
        t_q1 = refine_2d(t_q1, &|t| {
            let (v0, gx0, gy0) = eval_cfiql_and_grad(t, 2, 0);
            let (vu, gxu, gyu) = eval_p_uplift_and_grad(t, mid, -1.0);
            (v0 + vu, gx0 + gxu, gy0 + gyu)
        });
        let v = eval_cfiql_and_grad(t_q1, 2, 0).0 + eval_p_uplift_and_grad(t_q1, mid, -1.0).0;
        if v < TARGET_V_DS {
            loq = mid;
        } else {
            hiq = mid;
        }
    }
    let q1_control_tau_re = t_q1.re;

    ModelAResult {
        alpha_up: CANONICAL_ALPHA_UP,
        c_up,
        tau_ads_re: tau_ads.re,
        tau_ads_im: tau_ads.im,
        v_ads,
        tau_ds_re: tau_ds.re,
        tau_ds_im: tau_ds.im,
        tau_ds_abs: tau_ds.abs(),
        dist_to_omega: tau_ds.sub(omega).abs(),
        shift_from_ads: tau_ds.sub(tau_ads).abs(),
        v_total_ds,
        v_cfiql_at_ds,
        v_uplift_at_ds,
        grad_norm_raw: gx.hypot(gy),
        grad_norm_rel_to_uplift: gx.hypot(gy) / scale,
        hess_eig_min,
        hess_eig_max,
        hess_trace,
        hess_det,
        v_at_omega,
        v_at_i,
        v_at_y3,
        omega_hess_trace,
        omega_hess_det,
        sl2z_s_rel_err,
        sl2z_t_rel_err,
        sl2z_st_rel_err,
        p_inv_s_rel_err,
        p_inv_t_rel_err,
        alpha_cp_crit,
        p1_control_tau_abs,
        p3_control_omega_eig_min,
        q1_control_tau_re,
    }
}

/// Model B: Classic Warped KKLT (2003) finite-barrier metastable de Sitter control
/// V_KKLT(sigma) = (a A e^{-a sigma} / (2 sigma^2)) * ((1/3) a sigma A e^{-a sigma} + W_0 + A e^{-a sigma})
///                 + C_up / (2 sigma)^2,   with C_up = 4 D.
fn eval_kklt_v_and_derivs(sigma: f64, c_up: f64) -> (f64, f64, f64) {
    let e = (-KKLT_SMALL_A * sigma).exp();
    let ae = KKLT_A * e;
    let f_val = (KKLT_SMALL_A * sigma / 3.0 + 1.0) * ae + KKLT_W0;
    let pref = (KKLT_SMALL_A * ae) / (2.0 * sigma * sigma);
    let v_ads = pref * f_val;
    let v_up = c_up / (4.0 * sigma * sigma);
    let v = v_ads + v_up;

    // Exact analytic 1st and 2nd derivatives via clean finite-difference / exact chain rule:
    // Let's compute exact analytic dV/dsigma and d^2V/dsigma^2 directly!
    // Write v_ads = c1 * (e^{-2as} / s) + c2 * (e^{-2as} / s^2) + c3 * (e^{-as} / s^2)
    let a = KKLT_SMALL_A;
    let c1 = (a * a * KKLT_A * KKLT_A) / 6.0;
    let c2 = (a * KKLT_A * KKLT_A) / 2.0;
    let c3 = (a * KKLT_A * KKLT_W0) / 2.0;
    let d_up = c_up / 4.0;
    let e2 = e * e;
    let s = sigma;
    let s2 = s * s;
    let s3 = s2 * s;
    let s4 = s3 * s;

    // d/ds (e^{-k s} / s^m) = -e^{-k s} (k / s^m + m / s^{m+1})
    // d^2/ds^2 (e^{-k s} / s^m) = e^{-k s} (k^2 / s^m + 2 k m / s^{m+1} + m(m+1) / s^{m+2})
    let dv1 = -c1 * e2 * (2.0 * a / s + 1.0 / s2);
    let dv2 = -c2 * e2 * (2.0 * a / s2 + 2.0 / s3);
    let dv3 = -c3 * e * (a / s2 + 2.0 / s3);
    let dv_up = -2.0 * d_up / s3;
    let dv = dv1 + dv2 + dv3 + dv_up;

    let d2v1 = c1 * e2 * (4.0 * a * a / s + 4.0 * a / s2 + 2.0 / s3);
    let d2v2 = c2 * e2 * (4.0 * a * a / s2 + 8.0 * a / s3 + 6.0 / s4);
    let d2v3 = c3 * e * (a * a / s2 + 4.0 * a / s3 + 6.0 / s4);
    let d2v_up = 6.0 * d_up / s4;
    let d2v = d2v1 + d2v2 + d2v3 + d2v_up;

    (v, dv, d2v)
}

fn find_kklt_min(c_up: f64, seed: f64) -> Option<f64> {
    let mut s = seed;
    for _ in 0..80 {
        let (_, dv, d2v) = eval_kklt_v_and_derivs(s, c_up);
        if dv.abs() < 1e-30 && d2v > 0.0 {
            return Some(s);
        }
        if d2v <= 0.0 {
            return None;
        }
        let step = (dv / d2v).clamp(-5.0, 5.0);
        s -= step;
        if s <= 10.0 || s > 400.0 {
            return None;
        }
        if step.abs() < 1e-13 {
            let (_, dv2, d2v2) = eval_kklt_v_and_derivs(s, c_up);
            if dv2.abs() < 1e-26 && d2v2 > 0.0 {
                return Some(s);
            }
        }
    }
    let (_, dv, d2v) = eval_kklt_v_and_derivs(s, c_up);
    if dv.abs() < 1e-24 && d2v > 0.0 {
        Some(s)
    } else {
        None
    }
}

fn find_kklt_barrier(c_up: f64, sigma_min: f64) -> f64 {
    // Bracket the local maximum (dv = 0, d2v < 0) to the right of sigma_min
    let mut lo = sigma_min + 0.5;
    let mut hi = sigma_min + 1.0;
    while hi < 500.0 {
        let (_, dv, _) = eval_kklt_v_and_derivs(hi, c_up);
        if dv < 0.0 {
            break;
        }
        lo = hi;
        hi += 1.0;
    }
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        let (_, dv, _) = eval_kklt_v_and_derivs(mid, c_up);
        if dv > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn find_kklt_inflection_sigma(sigma_lo: f64, sigma_hi: f64) -> f64 {
    // Solve d/dsigma (2 sigma^3 V_0'(sigma)) = 0 <=> d2v0(sigma) + 3 * dv0(sigma) / sigma = 0
    // where V_0 is the bare KKLT AdS potential (c_up = 0).
    let eval_g = |sig: f64| -> f64 {
        let (_, dv0, d2v0) = eval_kklt_v_and_derivs(sig, 0.0);
        d2v0 + 3.0 * dv0 / sig
    };
    let mut lo = sigma_lo;
    let mut hi = sigma_hi;
    while eval_g(hi) > 0.0 && hi < 1000.0 {
        lo = hi;
        hi += 20.0;
    }
    for _ in 0..100 {
        let mid = 0.5 * (lo + hi);
        if eval_g(mid) > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

struct ModelBResult {
    sigma_ads: f64,
    v_ads: f64,
    c_up_ds: f64,
    sigma_ds: f64,
    v_ds: f64,
    v_second_deriv_ds: f64,
    sigma_barrier: f64,
    v_barrier: f64,
    delta_v_barrier: f64,
    v_asymptotic_sigma500: f64,
    c_up_crit: f64,
    runaway_ratio_crit_over_ds: f64,
    destabilized_above_crit: bool,
}

fn run_model_b_kklt() -> ModelBResult {
    // Supersymmetric AdS minimum D_T W = 0: W_0 + A e^{-a s} (1 + (2/3) a s) = 0
    let mut s_lo = 50.0;
    let mut s_hi = 200.0;
    for _ in 0..90 {
        let m = 0.5 * (s_lo + s_hi);
        let dw = KKLT_W0 + KKLT_A * (-KKLT_SMALL_A * m).exp() * (1.0 + (2.0 / 3.0) * KKLT_SMALL_A * m);
        if dw > 0.0 {
            s_lo = m;
        } else {
            s_hi = m;
        }
    }
    let sigma_ads = 0.5 * (s_lo + s_hi);
    let (v_ads, _, _) = eval_kklt_v_and_derivs(sigma_ads, 0.0);

    // Bisect c_up for metastable dS vacuum with V(sigma_dS) = KKLT_TARGET_V_DS > 0
    let mut c_lo = 0.0;
    let mut c_hi = (-v_ads) * 4.0 * sigma_ads * sigma_ads * 1.25;
    let mut s_seed = sigma_ads;
    for _ in 0..90 {
        let mid = 0.5 * (c_lo + c_hi);
        if let Some(s_m) = find_kklt_min(mid, s_seed) {
            let (vm, _, _) = eval_kklt_v_and_derivs(s_m, mid);
            if vm < KKLT_TARGET_V_DS {
                c_lo = mid;
                s_seed = s_m;
            } else {
                c_hi = mid;
            }
        } else {
            c_hi = mid;
        }
    }
    let c_up_ds = 0.5 * (c_lo + c_hi);
    let sigma_ds = find_kklt_min(c_up_ds, s_seed).expect("KKLT dS min must exist");
    let (v_ds, _, v_second_deriv_ds) = eval_kklt_v_and_derivs(sigma_ds, c_up_ds);
    let sigma_barrier = find_kklt_barrier(c_up_ds, sigma_ds);
    let (v_barrier, _, _) = eval_kklt_v_and_derivs(sigma_barrier, c_up_ds);
    let delta_v_barrier = v_barrier - v_ds;
    let (v_asymptotic_sigma500, _, _) = eval_kklt_v_and_derivs(500.0, c_up_ds);

    // Find exact Kallosh-Linde critical runaway ceiling c_up_crit by bisecting the exact
    // inflection condition d2v0(sigma) + 3 * dv0(sigma) / sigma = 0 where minimum and barrier merge.
    let sigma_c = find_kklt_inflection_sigma(sigma_ads, sigma_barrier);
    let (_, dv0_c, _) = eval_kklt_v_and_derivs(sigma_c, 0.0);
    let c_up_crit = 2.0 * sigma_c * sigma_c * sigma_c * dv0_c;
    let has_min = |c: f64| -> bool {
        let dv_start = eval_kklt_v_and_derivs(sigma_ads, c).1;
        let dv_inflect = eval_kklt_v_and_derivs(sigma_c, c).1;
        dv_start < 0.0 && dv_inflect > 0.0
    };
    let destabilized_above_crit = !has_min(c_up_crit * 1.02);

    ModelBResult {
        sigma_ads,
        v_ads,
        c_up_ds,
        sigma_ds,
        v_ds,
        v_second_deriv_ds,
        sigma_barrier,
        v_barrier,
        delta_v_barrier,
        v_asymptotic_sigma500,
        c_up_crit,
        runaway_ratio_crit_over_ds: c_up_crit / c_up_ds,
        destabilized_above_crit,
    }
}

// ============================================================================
// Part 2: Native 24-Cell 2T = SL(2, 3) Modular Forms, Lepton Seesaw & 2T Quarks
// ============================================================================

struct Forms2T {
    y1_2: [C; 2],
    y2_3: [C; 3],
    y3_2: [C; 2],
    y3_2pp: [C; 2],
    y4_3: [C; 3],
    y4_1: C,
    y4_1p: C,
    y5_2: [C; 2],
    y5_2p: [C; 2],
    y5_2pp: [C; 2],
    y6_1: C,
    y6_3_1: [C; 3],
    y6_3_2: [C; 3],
}

fn eval_2t_forms(tau: C) -> Forms2T {
    let s2 = 2.0_f64.sqrt();
    let eta_t = eval_modular_forms_core(tau).eta;
    let eta_3t = eval_modular_forms_core(tau.scale(3.0)).eta;
    let eta_t3 = eval_modular_forms_core(tau.scale(1.0 / 3.0)).eta;

    let e1 = eta_3t.powi(3).div(eta_t);
    let e2 = eta_t3.powi(3).div(eta_t);
    let a = e2.add(e1.scale(3.0));

    let y1 = e1.scale(-3.0 * s2);
    let y2 = a;

    let z1 = y2.mul(y2);
    let z2 = y1.mul(y2).scale(s2);
    let z3 = y1.mul(y1).neg();

    let y3_2 = [
        y1.mul(y2).mul(y2).scale(3.0),
        y1.powi(3).scale(-s2).sub(y2.powi(3)),
    ];
    let y3_2pp = [
        y2.powi(3).scale(s2).sub(y1.powi(3)),
        y1.mul(y1).mul(y2).scale(3.0),
    ];

    let y4_3 = [
        z1.mul(z1).sub(z2.mul(z3)),
        z3.mul(z3).sub(z1.mul(z2)),
        z2.mul(z2).sub(z1.mul(z3)),
    ];
    let y4_1 = z1.mul(z1).add(z2.mul(z3).scale(2.0));
    let y4_1p = z3.mul(z3).add(z1.mul(z2).scale(2.0));

    let y5_2 = [y4_1.mul(y1), y4_1.mul(y2)];
    let y5_2p = [y4_1p.mul(y1), y4_1p.mul(y2)];
    let y5_2pp = [
        y1.mul(y4_3[2]).add(y2.mul(y4_3[0]).scale(s2)),
        y1.mul(y4_3[1]).scale(s2).sub(y2.mul(y4_3[2])),
    ];

    let y6_3_1 = [y4_1.mul(z1), y4_1.mul(z2), y4_1.mul(z3)];
    let y6_3_2 = [y4_1p.mul(z3), y4_1p.mul(z1), y4_1p.mul(z2)];
    let y6_1 = z1
        .powi(3)
        .add(z2.powi(3))
        .add(z3.powi(3))
        .sub(z1.mul(z2).mul(z3).scale(3.0));

    Forms2T {
        y1_2: [y1, y2],
        y2_3: [z1, z2, z3],
        y3_2,
        y3_2pp,
        y4_3,
        y4_1,
        y4_1p,
        y5_2,
        y5_2p,
        y5_2pp,
        y6_1,
        y6_3_1,
        y6_3_2,
    }
}

fn rho2_s() -> Mat2 {
    let c = C::new(0.0, 1.0 / 3.0_f64.sqrt());
    let s2 = 2.0_f64.sqrt();
    [[c, c.scale(s2)], [c.scale(s2), c.neg()]]
}

fn rho2_t(rep_idx: usize) -> Mat2 {
    let w = C::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let ph = match rep_idx % 3 {
        0 => C::ONE,
        1 => w,
        _ => w.conj(),
    };
    [[ph.mul(w), C::ZERO], [C::ZERO, ph]]
}

fn rho3_s() -> Mat3 {
    let t = 1.0 / 3.0;
    [
        [C::from_re(-t), C::from_re(2.0 * t), C::from_re(2.0 * t)],
        [C::from_re(2.0 * t), C::from_re(-t), C::from_re(2.0 * t)],
        [C::from_re(2.0 * t), C::from_re(2.0 * t), C::from_re(-t)],
    ]
}

fn rho3_t() -> Mat3 {
    let w = C::new(-0.5, 0.5 * 3.0_f64.sqrt());
    [
        [C::ONE, C::ZERO, C::ZERO],
        [C::ZERO, w, C::ZERO],
        [C::ZERO, C::ZERO, w.conj()],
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

fn sym_2x2(y3: &[C; 3], shift: usize) -> Mat2 {
    let s2_inv = 1.0 / 2.0_f64.sqrt();
    let (a, b, c) = match shift % 3 {
        0 => (y3[0], y3[1], y3[2]),
        1 => (y3[2], y3[0], y3[1]),
        _ => (y3[1], y3[2], y3[0]),
    };
    [[b.neg(), c.scale(s2_inv)], [c.scale(s2_inv), a]]
}

fn anti_2x2(y1: C) -> Mat2 {
    [[C::ZERO, y1], [y1.neg(), C::ZERO]]
}

fn add_2x2(a: &Mat2, b: &Mat2, sa: f64, sb: f64) -> Mat2 {
    [
        [
            a[0][0].scale(sa).add(b[0][0].scale(sb)),
            a[0][1].scale(sa).add(b[0][1].scale(sb)),
        ],
        [
            a[1][0].scale(sa).add(b[1][0].scale(sb)),
            a[1][1].scale(sa).add(b[1][1].scale(sb)),
        ],
    ]
}

fn col_from_d(y: &[C; 2], g: f64) -> [C; 2] {
    [y[1].scale(g), y[0].scale(-g)]
}

struct CovarianceAudit2T {
    rho2_s2_plus_i_err: f64,
    rho2_s4_minus_i_err: f64,
    rho2_t3_minus_i_err: f64,
    rho2_st3_plus_i_err: f64,
    rho3_s2_minus_i_err: f64,
    y1_2_s_err: f64,
    y1_2_t_err: f64,
    y2_3_s_err: f64,
    y2_3_t_err: f64,
    y3_2_s_err: f64,
    y3_2_t_err: f64,
    y3_2pp_s_err: f64,
    y3_2pp_t_err: f64,
    y5_2_s_err: f64,
    y5_2_t_err: f64,
    y5_2p_s_err: f64,
    y5_2p_t_err: f64,
    y5_2pp_s_err: f64,
    y5_2pp_t_err: f64,
    max_form_cov_err: f64,
}

fn audit_2t_forms_covariance(tau: C) -> CovarianceAudit2T {
    let r2s = rho2_s();
    let r2t0 = rho2_t(0);
    let r2t1 = rho2_t(1);
    let r2t2 = rho2_t(2);
    let id2 = [[C::ONE, C::ZERO], [C::ZERO, C::ONE]];
    let neg_id2 = [[C::ONE.neg(), C::ZERO], [C::ZERO, C::ONE.neg()]];

    let s2 = mat2_mul(&r2s, &r2s);
    let s4 = mat2_mul(&s2, &s2);
    let t3 = mat2_mul(&mat2_mul(&r2t0, &r2t0), &r2t0);
    let st = mat2_mul(&r2s, &r2t0);
    let st3 = mat2_mul(&mat2_mul(&st, &st), &st);

    let r3s = rho3_s();
    let r3t = rho3_t();
    let id3 = [
        [C::ONE, C::ZERO, C::ZERO],
        [C::ZERO, C::ONE, C::ZERO],
        [C::ZERO, C::ZERO, C::ONE],
    ];
    let rho3_s2_minus_i_err = mat_diff_rel(&mat_mul(&r3s, &r3s), &id3);

    let f0 = eval_2t_forms(tau);
    let fs = eval_2t_forms(C::ONE.neg().div(tau));
    let ft = eval_2t_forms(tau.add(C::ONE));

    let scale2 = |v: [C; 2], c: C| -> [C; 2] { [v[0].mul(c), v[1].mul(c)] };
    let scale3 = |v: [C; 3], c: C| -> [C; 3] { [v[0].mul(c), v[1].mul(c), v[2].mul(c)] };

    let y1_2_s_err = vec2_rel_err(&fs.y1_2, &scale2(mat2_vec(&r2s, &f0.y1_2), tau));
    let y1_2_t_err = vec2_rel_err(&ft.y1_2, &mat2_vec(&r2t0, &f0.y1_2));

    let y2_3_s_err = vec3_rel_err(&fs.y2_3, &scale3(mat_vec3(&r3s, &f0.y2_3), tau.powi(2)));
    let y2_3_t_err = vec3_rel_err(&ft.y2_3, &mat_vec3(&r3t, &f0.y2_3));

    let t3_pow = tau.powi(3);
    let y3_2_s_err = vec2_rel_err(&fs.y3_2, &scale2(mat2_vec(&r2s, &f0.y3_2), t3_pow));
    let y3_2_t_err = vec2_rel_err(&ft.y3_2, &mat2_vec(&r2t0, &f0.y3_2));
    let y3_2pp_s_err = vec2_rel_err(&fs.y3_2pp, &scale2(mat2_vec(&r2s, &f0.y3_2pp), t3_pow));
    let y3_2pp_t_err = vec2_rel_err(&ft.y3_2pp, &mat2_vec(&r2t2, &f0.y3_2pp));

    let t5_pow = tau.powi(5);
    let y5_2_s_err = vec2_rel_err(&fs.y5_2, &scale2(mat2_vec(&r2s, &f0.y5_2), t5_pow));
    let y5_2_t_err = vec2_rel_err(&ft.y5_2, &mat2_vec(&r2t0, &f0.y5_2));
    let y5_2p_s_err = vec2_rel_err(&fs.y5_2p, &scale2(mat2_vec(&r2s, &f0.y5_2p), t5_pow));
    let y5_2p_t_err = vec2_rel_err(&ft.y5_2p, &mat2_vec(&r2t1, &f0.y5_2p));
    let y5_2pp_s_err = vec2_rel_err(&fs.y5_2pp, &scale2(mat2_vec(&r2s, &f0.y5_2pp), t5_pow));
    let y5_2pp_t_err = vec2_rel_err(&ft.y5_2pp, &mat2_vec(&r2t2, &f0.y5_2pp));

    let max_form_cov_err = [
        y1_2_s_err,
        y1_2_t_err,
        y2_3_s_err,
        y2_3_t_err,
        y3_2_s_err,
        y3_2_t_err,
        y3_2pp_s_err,
        y3_2pp_t_err,
        y5_2_s_err,
        y5_2_t_err,
        y5_2p_s_err,
        y5_2p_t_err,
        y5_2pp_s_err,
        y5_2pp_t_err,
    ]
    .iter()
    .copied()
    .fold(0.0_f64, f64::max);

    CovarianceAudit2T {
        rho2_s2_plus_i_err: mat2_diff_norm(&s2, &neg_id2),
        rho2_s4_minus_i_err: mat2_diff_norm(&s4, &id2),
        rho2_t3_minus_i_err: mat2_diff_norm(&t3, &id2),
        rho2_st3_plus_i_err: mat2_diff_norm(&st3, &neg_id2),
        rho3_s2_minus_i_err,
        y1_2_s_err,
        y1_2_t_err,
        y2_3_s_err,
        y2_3_t_err,
        y3_2_s_err,
        y3_2_t_err,
        y3_2pp_s_err,
        y3_2pp_t_err,
        y5_2_s_err,
        y5_2_t_err,
        y5_2p_s_err,
        y5_2p_t_err,
        y5_2pp_s_err,
        y5_2pp_t_err,
        max_form_cov_err,
    }
}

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

// ---------- Lepton + Type-I Seesaw Sector (A_4 = 2T / {+-1}) at tau_dS ----------

fn build_me(f: &Forms2T, a1: f64, a2: f64) -> Mat3 {
    let base = mat_scale(&a4_p1(), f.y6_1);
    let m1 = mat_add_scaled(&base, &a4_ms(&f.y6_3_2), a1);
    mat_add_scaled(&m1, &a4_ma(&f.y6_3_2), a2)
}

fn build_md_nu(f: &Forms2T, c_a: f64, g_d: f64) -> Mat3 {
    let base = mat_add_scaled(&a4_ms(&f.y4_3), &a4_ma(&f.y4_3), c_a);
    let p1 = mat_scale(&a4_p1(), f.y4_1);
    mat_add_scaled(&base, &p1, g_d)
}

fn build_mr_nu(f: &Forms2T, g_r: f64) -> Mat3 {
    let p1pp = mat_scale(&a4_p1pp(), f.y4_1p);
    mat_add_scaled(&a4_ms(&f.y4_3), &p1pp, g_r)
}

fn build_mnu(f: &Forms2T, c_a: f64, g_d: f64, g_r: f64) -> Mat3 {
    let md = build_md_nu(f, c_a, g_d);
    let mr = build_mr_nu(f, g_r);
    let mr_inv = mat_inv_3x3(&mr);
    let mnu = mat_mul(&mat_mul(&mat_transpose(&md), &mr_inv), &md);
    let mut out = [[C::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = mnu[i][j].add(mnu[j][i]).scale(-0.5);
        }
    }
    out
}

#[derive(Clone, Debug)]
struct LeptonObs {
    me_mtau: f64,
    mmu_mtau: f64,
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
) -> LeptonObs {
    let f = eval_2t_forms(tau);
    let me = build_me(&f, a1, a2);
    let (e_evals, ue) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(&me), &me));
    let me_mtau = e_evals[0].max(0.0).sqrt() / e_evals[2].max(1e-30).sqrt();
    let mmu_mtau = e_evals[1].max(0.0).sqrt() / e_evals[2].max(1e-30).sqrt();

    let mnu = build_mnu(&f, c_a, g_d, g_r);
    let (mnu_raw, unu) = takagi_3x3(&mnu);
    let (m1, m2, m3) = (mnu_raw[0] * s_nu, mnu_raw[1] * s_nu, mnu_raw[2] * s_nu);
    let dm21_ev2 = m2 * m2 - m1 * m1;
    let dm31_ev2 = m3 * m3 - m1 * m1;
    let sigma_mnu_ev = m1 + m2 + m3;

    let u = mat_mul(&mat_dagger(&ue), &unu);
    let s13_sq = u[0][2].norm_sq();
    let c13_sq = (1.0 - s13_sq).max(1e-30);
    let s12_sq = u[0][1].norm_sq() / c13_sq;
    let s23_sq = u[1][2].norm_sq() / c13_sq;

    let jcp = u[0][0]
        .mul(u[1][1])
        .mul(u[0][1].conj())
        .mul(u[1][0].conj())
        .im;
    let j_max = (s12_sq * (1.0 - s12_sq).max(0.0) * s23_sq * (1.0 - s23_sq).max(0.0) * s13_sq)
        .sqrt()
        * c13_sq;
    let sin_d = (jcp / j_max.max(1e-30)).clamp(-1.0, 1.0);
    let denom_cos = 2.0
        * (s12_sq * (1.0 - s12_sq).max(0.0) * s23_sq * (1.0 - s23_sq).max(0.0) * s13_sq)
            .sqrt()
            .max(1e-30);
    let cos_d = ((u[1][0].norm_sq()
        - s12_sq * (1.0 - s23_sq).max(0.0)
        - (1.0 - s12_sq).max(0.0) * s23_sq * s13_sq)
        / denom_cos)
        .clamp(-1.0, 1.0);
    let mut delta_cp_deg = sin_d.atan2(cos_d).to_degrees();
    if delta_cp_deg < 0.0 {
        delta_cp_deg += 360.0;
    }

    let mnu_e_basis = mat_mul(&mat_mul(&mat_transpose(&ue), &mnu), &ue);
    let m_bb_mev = mnu_e_basis[0][0].abs() * s_nu * 1e3;

    let chi2_7 = ((me_mtau - TARGET_ME_MTAU) / SIGMA_ME_MTAU).powi(2)
        + ((mmu_mtau - TARGET_MMU_MTAU) / SIGMA_MMU_MTAU).powi(2)
        + ((dm21_ev2 - TARGET_DM21_EV2) / SIGMA_DM21_EV2).powi(2)
        + ((dm31_ev2 - TARGET_DM31_EV2) / SIGMA_DM31_EV2).powi(2)
        + ((s12_sq - TARGET_S12_SQ) / SIGMA_S12_SQ).powi(2)
        + ((s13_sq - TARGET_S13_SQ) / SIGMA_S13_SQ).powi(2)
        + ((s23_sq - TARGET_S23_SQ) / SIGMA_S23_SQ).powi(2);
    let d_dcp = (delta_cp_deg - TARGET_DCP_DEG + 540.0) % 360.0 - 180.0;
    let chi2_8 = chi2_7 + (d_dcp / SIGMA_DCP_DEG).powi(2);

    LeptonObs {
        me_mtau,
        mmu_mtau,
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

struct LeptonFitResult {
    a1: f64,
    a2: f64,
    c_a: f64,
    g_d: f64,
    g_r: f64,
    s_nu: f64,
    obs: LeptonObs,
    delta_cp_deg_cp_conjugate: f64,
    pmns_sl2z_s_err: f64,
    pmns_sl2z_t_err: f64,
}

fn fit_lepton_seesaw_at_tau(tau: C, full: bool) -> LeptonFitResult {
    let iters_me = if full { 1800 } else { 900 };
    let iters_nu = if full { 4000 } else { 2000 };
    let f = eval_2t_forms(tau);

    let (best_me, _) = nelder_mead(&[-0.50, 1.68], &[0.05, 0.05], iters_me, |p| {
        let me = build_me(&f, p[0], p[1]);
        let (ev, _) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(&me), &me));
        let r1 = (ev[0].max(0.0).sqrt() / ev[2].max(1e-30).sqrt() - TARGET_ME_MTAU) / TARGET_ME_MTAU;
        let r2 =
            (ev[1].max(0.0).sqrt() / ev[2].max(1e-30).sqrt() - TARGET_MMU_MTAU) / TARGET_MMU_MTAU;
        r1 * r1 + r2 * r2
    });
    let (a1, a2) = (best_me[0], best_me[1]);
    let me = build_me(&f, a1, a2);
    let (_, ue) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(&me), &me));
    let ue_dag = mat_dagger(&ue);

    let (best_nu, _) = nelder_mead(
        &[0.51, -47.2, -1.125, 0.002_72],
        &[0.10, 2.0, 0.06, 0.000_3],
        iters_nu,
        |p| {
            let mnu = build_mnu(&f, p[0], p[1], p[2]);
            let (mr, unu) = takagi_3x3(&mnu);
            let s = p[3].abs();
            let (m1, m2, m3) = (mr[0] * s, mr[1] * s, mr[2] * s);
            let u = mat_mul(&ue_dag, &unu);
            let s13 = u[0][2].norm_sq();
            let c13 = (1.0 - s13).max(1e-30);
            let s12 = u[0][1].norm_sq() / c13;
            let s23 = u[1][2].norm_sq() / c13;
            ((m2 * m2 - m1 * m1 - TARGET_DM21_EV2) / SIGMA_DM21_EV2).powi(2)
                + ((m3 * m3 - m1 * m1 - TARGET_DM31_EV2) / SIGMA_DM31_EV2).powi(2)
                + ((s12 - TARGET_S12_SQ) / SIGMA_S12_SQ).powi(2)
                + ((s13 - TARGET_S13_SQ) / SIGMA_S13_SQ).powi(2)
                + ((s23 - TARGET_S23_SQ) / SIGMA_S23_SQ).powi(2)
        },
    );
    let (c_a, g_d, g_r, s_nu) = (best_nu[0], best_nu[1], best_nu[2], best_nu[3].abs());
    let obs = eval_lepton_seesaw(tau, a1, a2, c_a, g_d, g_r, s_nu);
    let obs_conj = eval_lepton_seesaw(C::new(-tau.re, tau.im), a1, a2, c_a, g_d, g_r, s_nu);

    let obs_s = eval_lepton_seesaw(
        C::ONE.neg().div(tau),
        a1,
        a2,
        c_a,
        g_d,
        g_r,
        s_nu / tau.abs().powi(4),
    );
    let obs_t = eval_lepton_seesaw(tau.add(C::ONE), a1, a2, c_a, g_d, g_r, s_nu);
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

    LeptonFitResult {
        a1,
        a2,
        c_a,
        g_d,
        g_r,
        s_nu,
        obs,
        delta_cp_deg_cp_conjugate: obs_conj.delta_cp_deg,
        pmns_sl2z_s_err,
        pmns_sl2z_t_err,
    }
}

// ---------- Native 24-Cell 2T = SL(2, 3) Spinorial Quark Sector (UBT-3) ----------
// Exact representation and weight assignment (zero artificial zeros, zero hidden params):
//   Q   = (Q_D ~ 2,   k = 1) + (Q_3 ~ 1, k = 0)
//   u^c = (u_D^c ~ 2',  k = 5) + (u_3^c ~ 1, k = 0)  -> 3 real params (u1, u2, u3)
//   d^c = (d_D^c ~ 2'', k = 5) + (d_3^c ~ 1, k = 0)  -> 4 real params (d1, d2, d3, d4)
//   Total: 7 real dimensionless params (100% real gCP), 8 measured dimensionless PDG obs (dof = +1);
//   equivalently 9 real params vs 10 obs including m_t, m_b (dof = +1).

fn build_mu_2t_hol(f: &Forms2T, u1: f64, u2: f64, u3: f64) -> Mat3 {
    let b22 = add_2x2(&sym_2x2(&f.y6_3_1, 1), &sym_2x2(&f.y6_3_2, 1), u1, u2);
    let col = col_from_d(&f.y5_2p, u3);
    [
        [b22[0][0], b22[0][1], col[0]],
        [b22[1][0], b22[1][1], col[1]],
        [C::ZERO, C::ZERO, C::ONE],
    ]
}

fn build_md_2t_hol(f: &Forms2T, d1: f64, d2: f64, d3: f64, d4: f64) -> Mat3 {
    let b1 = add_2x2(&sym_2x2(&f.y6_3_1, 2), &sym_2x2(&f.y6_3_2, 2), d1, d2);
    let b22 = add_2x2(&b1, &anti_2x2(f.y6_1), 1.0, d3);
    let col = col_from_d(&f.y5_2, d4);
    [
        [b22[0][0], b22[0][1], col[0]],
        [b22[1][0], b22[1][1], col[1]],
        [C::ZERO, C::ZERO, C::ONE],
    ]
}

fn apply_kahler_2t(m_hol: &Mat3, tau: C, k_rc_d: f64, k_rc_3: f64, k_q_d: f64, k_q_3: f64) -> Mat3 {
    let two_y = 2.0 * tau.im;
    let sr = [
        two_y.powf(0.5 * k_rc_d),
        two_y.powf(0.5 * k_rc_d),
        two_y.powf(0.5 * k_rc_3),
    ];
    let sc = [
        two_y.powf(0.5 * k_q_d),
        two_y.powf(0.5 * k_q_d),
        two_y.powf(0.5 * k_q_3),
    ];
    let mut out = [[C::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            out[r][c] = m_hol[r][c].scale(sr[r] * sc[c]);
        }
    }
    out
}

#[derive(Clone, Debug)]
struct QuarkObs {
    mu_mt: f64,
    mc_mt: f64,
    md_mb: f64,
    ms_mb: f64,
    v_us: f64,
    v_cb: f64,
    v_ub: f64,
    jcp_signed: f64,
    jcp: f64,
    chi2: f64,
}

fn eval_quark_2t(tau: C, p: &[f64; 7]) -> QuarkObs {
    let f = eval_2t_forms(tau);
    let mu_hol = build_mu_2t_hol(&f, p[0], p[1], p[2]);
    let md_hol = build_md_2t_hol(&f, p[3], p[4], p[5], p[6]);
    let mu = apply_kahler_2t(&mu_hol, tau, 5.0, 0.0, 1.0, 0.0);
    let md = apply_kahler_2t(&md_hol, tau, 5.0, 0.0, 1.0, 0.0);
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
    let jcp_signed = v[0][0]
        .mul(v[1][1])
        .mul(v[0][1].conj())
        .mul(v[1][0].conj())
        .im;
    let jcp = jcp_signed.abs();
    let chi2 = ((mu_mt - TARGET_MU_MT) / SIGMA_MU_MT).powi(2)
        + ((mc_mt - TARGET_MC_MT) / SIGMA_MC_MT).powi(2)
        + ((md_mb - TARGET_MD_MB) / SIGMA_MD_MB).powi(2)
        + ((ms_mb - TARGET_MS_MB) / SIGMA_MS_MB).powi(2)
        + ((v_us - TARGET_VUS) / SIGMA_VUS).powi(2)
        + ((v_cb - TARGET_VCB) / SIGMA_VCB).powi(2)
        + ((v_ub - TARGET_VUB) / SIGMA_VUB).powi(2)
        + ((jcp - TARGET_JCP_QUARK) / SIGMA_JCP_QUARK).powi(2);
    QuarkObs {
        mu_mt,
        mc_mt,
        md_mb,
        ms_mb,
        v_us,
        v_cb,
        v_ub,
        jcp_signed,
        jcp,
        chi2,
    }
}

fn block3_from_2(m2: &Mat2) -> Mat3 {
    [
        [m2[0][0], m2[0][1], C::ZERO],
        [m2[1][0], m2[1][1], C::ZERO],
        [C::ZERO, C::ZERO, C::ONE],
    ]
}

fn diag3(d0: C, d1: C, d2: C) -> Mat3 {
    [
        [d0, C::ZERO, C::ZERO],
        [C::ZERO, d1, C::ZERO],
        [C::ZERO, C::ZERO, d2],
    ]
}

struct QuarkFitResult {
    params: [f64; 7],
    obs: QuarkObs,
    jcp_cp_conjugate_sum_err: f64,
    bare_max_min: f64,
    mu_s_cov_err: f64,
    mu_t_cov_err: f64,
    md_s_cov_err: f64,
    md_t_cov_err: f64,
    ckm_sl2z_s_err: f64,
    ckm_sl2z_t_err: f64,
}

fn fit_quark_2t_at_tau(tau: C, full: bool) -> QuarkFitResult {
    let iters_warm = if full { 3000 } else { 1500 };
    let iters_polish = if full { 4500 } else { 2200 };
    let starts: [[f64; 7]; 4] = [
        [-2.75, 0.163, -34.87, -0.362, 0.0191, -0.0106, -25.35],
        [-2.5, 0.15, -30.0, -0.35, 0.02, -0.01, -22.0],
        [-3.0, 0.18, -38.0, -0.40, 0.018, -0.012, -28.0],
        [-1.8, 0.10, -25.0, -0.25, 0.015, -0.008, -18.0],
    ];
    let n_starts = if full { starts.len() } else { 2 };

    let mut best_p = starts[0];
    let mut best_c2 = f64::INFINITY;
    for st in starts.iter().take(n_starts) {
        let s1: Vec<f64> = st.iter().map(|v| (v.abs() * 0.15).max(1e-3)).collect();
        let (p1, _) = nelder_mead(st, &s1, iters_warm, |x| {
            eval_quark_2t(tau, &[x[0], x[1], x[2], x[3], x[4], x[5], x[6]]).chi2
        });
        let s2: Vec<f64> = p1.iter().map(|v| (v.abs() * 0.02).max(1e-5)).collect();
        let (p2, c2) = nelder_mead(&p1, &s2, iters_polish, |x| {
            eval_quark_2t(tau, &[x[0], x[1], x[2], x[3], x[4], x[5], x[6]]).chi2
        });
        if c2 < best_c2 {
            best_c2 = c2;
            best_p = [p2[0], p2[1], p2[2], p2[3], p2[4], p2[5], p2[6]];
        }
    }

    let obs = eval_quark_2t(tau, &best_p);
    let obs_conj = eval_quark_2t(C::new(-tau.re, tau.im), &best_p);
    let jcp_cp_conjugate_sum_err = (obs.jcp_signed + obs_conj.jcp_signed).abs() / obs.jcp.max(1e-30);

    // Live 2T S and T holomorphic matrix covariance checks on M_u and M_d!
    // M_hol(-1/tau) = diag(tau^5, tau^5, 1) * rho_R(S)^{-T} * M_hol(tau) * rho_L(S)^{-1} * diag(tau, tau, 1)
    // M_hol(tau + 1) = rho_R(T)^{-T} * M_hol(tau) * rho_L(T)^{-1}
    let f0 = eval_2t_forms(tau);
    let fs = eval_2t_forms(C::ONE.neg().div(tau));
    let ft = eval_2t_forms(tau.add(C::ONE));

    let mu0 = build_mu_2t_hol(&f0, best_p[0], best_p[1], best_p[2]);
    let mus = build_mu_2t_hol(&fs, best_p[0], best_p[1], best_p[2]);
    let mut_t = build_mu_2t_hol(&ft, best_p[0], best_p[1], best_p[2]);

    let md0 = build_md_2t_hol(&f0, best_p[3], best_p[4], best_p[5], best_p[6]);
    let mds = build_md_2t_hol(&fs, best_p[3], best_p[4], best_p[5], best_p[6]);
    let mdt = build_md_2t_hol(&ft, best_p[3], best_p[4], best_p[5], best_p[6]);

    // Remember rho_2(S)^{-1} = rho_2(S)^{-T} = -rho_2(S) = rho_2(S)^\dagger!
    let r2s_inv_2 = {
        let s = rho2_s();
        [
            [s[0][0].neg(), s[0][1].neg()],
            [s[1][0].neg(), s[1][1].neg()],
        ]
    };
    let rs_inv = block3_from_2(&r2s_inv_2);
    let dl = diag3(tau, tau, C::ONE);
    let dr = diag3(tau.powi(5), tau.powi(5), C::ONE);

    let mu_s_exp = mat_mul(&dr, &mat_mul(&mat_mul(&rs_inv, &mu0), &mat_mul(&rs_inv, &dl)));
    let md_s_exp = mat_mul(&dr, &mat_mul(&mat_mul(&rs_inv, &md0), &mat_mul(&rs_inv, &dl)));
    let mu_s_cov_err = mat_diff_rel(&mus, &mu_s_exp);
    let md_s_cov_err = mat_diff_rel(&mds, &md_s_exp);

    let r_ql_t_inv = mat_dagger(&block3_from_2(&rho2_t(0)));
    let r_ur_t_inv = mat_dagger(&block3_from_2(&rho2_t(1)));
    let r_dr_t_inv = mat_dagger(&block3_from_2(&rho2_t(2)));
    let mu_t_exp = mat_mul(&mat_mul(&r_ur_t_inv, &mu0), &r_ql_t_inv);
    let md_t_exp = mat_mul(&mat_mul(&r_dr_t_inv, &md0), &r_ql_t_inv);
    let mu_t_cov_err = mat_diff_rel(&mut_t, &mu_t_exp);
    let md_t_cov_err = mat_diff_rel(&mdt, &md_t_exp);

    // Physical CKM & quark mass-ratio SL(2, Z) invariance
    let obs_s = eval_quark_2t(C::ONE.neg().div(tau), &best_p);
    let obs_t = eval_quark_2t(tau.add(C::ONE), &best_p);
    let max_q_diff = |a: &QuarkObs, b: &QuarkObs| -> f64 {
        ((a.mu_mt - b.mu_mt).abs() / b.mu_mt)
            .max((a.mc_mt - b.mc_mt).abs() / b.mc_mt)
            .max((a.md_mb - b.md_mb).abs() / b.md_mb)
            .max((a.ms_mb - b.ms_mb).abs() / b.ms_mb)
            .max((a.v_us - b.v_us).abs() / b.v_us)
            .max((a.v_cb - b.v_cb).abs() / b.v_cb)
            .max((a.v_ub - b.v_ub).abs() / b.v_ub)
            .max((a.jcp - b.jcp).abs() / b.jcp)
    };
    let ckm_sl2z_s_err = max_q_diff(&obs_s, &obs);
    let ckm_sl2z_t_err = max_q_diff(&obs_t, &obs);

    let mut mags = [0.0_f64; 8];
    mags[0] = 1.0;
    for i in 0..7 {
        mags[i + 1] = best_p[i].abs();
    }
    let bare_max_min = mags.iter().copied().fold(0.0_f64, f64::max)
        / mags.iter().copied().fold(f64::INFINITY, f64::min).max(1e-30);

    QuarkFitResult {
        params: best_p,
        obs,
        jcp_cp_conjugate_sum_err,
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
// Deterministic BTreeMap JSON Serialization (Zero External Dependencies)
// ============================================================================

#[derive(Clone)]
enum JVal {
    Bool(bool),
    Int(i64),
    Num(f64),
    Str(String),
    Obj(BTreeMap<String, JVal>),
}

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        return "0.0".to_string();
    }
    if x == 0.0 {
        return "0.0".to_string();
    }
    let ax = x.abs();
    if ax >= 1e-4 && ax < 1e12 {
        format!("{:.12}", x)
    } else {
        format!("{:.12e}", x)
    }
}

fn write_json(v: &JVal, indent: usize, out: &mut String) {
    match v {
        JVal::Bool(b) => out.push_str(if *b { "true" } else { "false" }),
        JVal::Int(i) => out.push_str(&i.to_string()),
        JVal::Num(x) => out.push_str(&fmt_f64(*x)),
        JVal::Str(s) => {
            out.push('"');
            for ch in s.chars() {
                match ch {
                    '"' => out.push_str("\\\""),
                    '\\' => out.push_str("\\\\"),
                    '\n' => out.push_str("\\n"),
                    _ => out.push(ch),
                }
            }
            out.push('"');
        }
        JVal::Obj(map) => {
            if map.is_empty() {
                out.push_str("{}");
                return;
            }
            out.push_str("{\n");
            let pad = " ".repeat(indent + 2);
            let pad_close = " ".repeat(indent);
            for (idx, (k, val)) in map.iter().enumerate() {
                out.push_str(&pad);
                out.push('"');
                out.push_str(k);
                out.push_str("\": ");
                write_json(val, indent + 2, out);
                if idx + 1 < map.len() {
                    out.push(',');
                }
                out.push('\n');
            }
            out.push_str(&pad_close);
            out.push('}');
        }
    }
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<String> = None;
    let mut idx = 1;
    while idx < args.len() {
        if args[idx] == "--mode" && idx + 1 < args.len() {
            mode = args[idx + 1].clone();
            idx += 2;
        } else if args[idx] == "--out" && idx + 1 < args.len() {
            out_path = Some(args[idx + 1].clone());
            idx += 2;
        } else {
            idx += 1;
        }
    }
    let full = mode != "smoke";
    let t0 = Instant::now();

    let model_a = run_model_a();
    let model_b = run_model_b_kklt();
    let tau_ds = C::new(model_a.tau_ds_re, model_a.tau_ds_im);
    let cov_2t = audit_2t_forms_covariance(C::new(0.27, 1.31));
    let lep = fit_lepton_seesaw_at_tau(tau_ds, full);
    let qrk = fit_quark_2t_at_tau(tau_ds, full);

    let wall_ms = t0.elapsed().as_secs_f64() * 1e3;

    // Assemble deterministic BTreeMap JSON
    let mut ma_obj = BTreeMap::new();
    ma_obj.insert("alpha_up".into(), JVal::Num(model_a.alpha_up));
    ma_obj.insert("c_up".into(), JVal::Num(model_a.c_up));
    ma_obj.insert("tau_ads_re".into(), JVal::Num(model_a.tau_ads_re));
    ma_obj.insert("tau_ads_im".into(), JVal::Num(model_a.tau_ads_im));
    ma_obj.insert("v_ads".into(), JVal::Num(model_a.v_ads));
    ma_obj.insert("tau_ds_re".into(), JVal::Num(model_a.tau_ds_re));
    ma_obj.insert("tau_ds_im".into(), JVal::Num(model_a.tau_ds_im));
    ma_obj.insert("tau_ds_abs".into(), JVal::Num(model_a.tau_ds_abs));
    ma_obj.insert("dist_to_omega".into(), JVal::Num(model_a.dist_to_omega));
    ma_obj.insert("shift_from_ads".into(), JVal::Num(model_a.shift_from_ads));
    ma_obj.insert("v_total_ds".into(), JVal::Num(model_a.v_total_ds));
    ma_obj.insert("v_cfiql_at_ds".into(), JVal::Num(model_a.v_cfiql_at_ds));
    ma_obj.insert("v_uplift_at_ds".into(), JVal::Num(model_a.v_uplift_at_ds));
    ma_obj.insert("grad_norm_raw".into(), JVal::Num(model_a.grad_norm_raw));
    ma_obj.insert(
        "grad_norm_rel_to_uplift".into(),
        JVal::Num(model_a.grad_norm_rel_to_uplift),
    );
    ma_obj.insert("hess_eig_min".into(), JVal::Num(model_a.hess_eig_min));
    ma_obj.insert("hess_eig_max".into(), JVal::Num(model_a.hess_eig_max));
    ma_obj.insert("hess_trace".into(), JVal::Num(model_a.hess_trace));
    ma_obj.insert("hess_det".into(), JVal::Num(model_a.hess_det));
    ma_obj.insert("v_at_omega".into(), JVal::Num(model_a.v_at_omega));
    ma_obj.insert("v_at_i".into(), JVal::Num(model_a.v_at_i));
    ma_obj.insert("v_at_y3".into(), JVal::Num(model_a.v_at_y3));
    ma_obj.insert("omega_hess_trace".into(), JVal::Num(model_a.omega_hess_trace));
    ma_obj.insert("omega_hess_det".into(), JVal::Num(model_a.omega_hess_det));
    ma_obj.insert("sl2z_s_rel_err".into(), JVal::Num(model_a.sl2z_s_rel_err));
    ma_obj.insert("sl2z_t_rel_err".into(), JVal::Num(model_a.sl2z_t_rel_err));
    ma_obj.insert("sl2z_st_rel_err".into(), JVal::Num(model_a.sl2z_st_rel_err));
    ma_obj.insert("p_inv_s_rel_err".into(), JVal::Num(model_a.p_inv_s_rel_err));
    ma_obj.insert("p_inv_t_rel_err".into(), JVal::Num(model_a.p_inv_t_rel_err));
    ma_obj.insert("alpha_cp_crit".into(), JVal::Num(model_a.alpha_cp_crit));
    ma_obj.insert(
        "p1_control_tau_abs".into(),
        JVal::Num(model_a.p1_control_tau_abs),
    );
    ma_obj.insert(
        "p3_control_omega_eig_min".into(),
        JVal::Num(model_a.p3_control_omega_eig_min),
    );
    ma_obj.insert(
        "q1_control_tau_re".into(),
        JVal::Num(model_a.q1_control_tau_re),
    );
    ma_obj.insert("zero_free_param_cc_tuning".into(), JVal::Bool(false));

    let mut mb_obj = BTreeMap::new();
    mb_obj.insert("w0".into(), JVal::Num(KKLT_W0));
    mb_obj.insert("big_a".into(), JVal::Num(KKLT_A));
    mb_obj.insert("small_a".into(), JVal::Num(KKLT_SMALL_A));
    mb_obj.insert("sigma_ads".into(), JVal::Num(model_b.sigma_ads));
    mb_obj.insert("v_ads".into(), JVal::Num(model_b.v_ads));
    mb_obj.insert("c_up_ds".into(), JVal::Num(model_b.c_up_ds));
    mb_obj.insert("sigma_ds".into(), JVal::Num(model_b.sigma_ds));
    mb_obj.insert("v_ds".into(), JVal::Num(model_b.v_ds));
    mb_obj.insert(
        "v_second_deriv_ds".into(),
        JVal::Num(model_b.v_second_deriv_ds),
    );
    mb_obj.insert("sigma_barrier".into(), JVal::Num(model_b.sigma_barrier));
    mb_obj.insert("v_barrier".into(), JVal::Num(model_b.v_barrier));
    mb_obj.insert("delta_v_barrier".into(), JVal::Num(model_b.delta_v_barrier));
    mb_obj.insert(
        "v_asymptotic_sigma500".into(),
        JVal::Num(model_b.v_asymptotic_sigma500),
    );
    mb_obj.insert("c_up_crit".into(), JVal::Num(model_b.c_up_crit));
    mb_obj.insert(
        "runaway_ratio_crit_over_ds".into(),
        JVal::Num(model_b.runaway_ratio_crit_over_ds),
    );
    mb_obj.insert(
        "destabilized_above_crit".into(),
        JVal::Bool(model_b.destabilized_above_crit),
    );

    let mut p1_obj = BTreeMap::new();
    p1_obj.insert("model_a_modular_goldstino".into(), JVal::Obj(ma_obj));
    p1_obj.insert("model_b_kklt_finite_barrier".into(), JVal::Obj(mb_obj));

    let mut cov_obj = BTreeMap::new();
    cov_obj.insert(
        "rho2_s2_plus_i_err".into(),
        JVal::Num(cov_2t.rho2_s2_plus_i_err),
    );
    cov_obj.insert(
        "rho2_s4_minus_i_err".into(),
        JVal::Num(cov_2t.rho2_s4_minus_i_err),
    );
    cov_obj.insert(
        "rho2_t3_minus_i_err".into(),
        JVal::Num(cov_2t.rho2_t3_minus_i_err),
    );
    cov_obj.insert(
        "rho2_st3_plus_i_err".into(),
        JVal::Num(cov_2t.rho2_st3_plus_i_err),
    );
    cov_obj.insert(
        "rho3_s2_minus_i_err".into(),
        JVal::Num(cov_2t.rho3_s2_minus_i_err),
    );
    cov_obj.insert("y1_2_s_err".into(), JVal::Num(cov_2t.y1_2_s_err));
    cov_obj.insert("y1_2_t_err".into(), JVal::Num(cov_2t.y1_2_t_err));
    cov_obj.insert("y2_3_s_err".into(), JVal::Num(cov_2t.y2_3_s_err));
    cov_obj.insert("y2_3_t_err".into(), JVal::Num(cov_2t.y2_3_t_err));
    cov_obj.insert("y3_2_s_err".into(), JVal::Num(cov_2t.y3_2_s_err));
    cov_obj.insert("y3_2_t_err".into(), JVal::Num(cov_2t.y3_2_t_err));
    cov_obj.insert("y3_2pp_s_err".into(), JVal::Num(cov_2t.y3_2pp_s_err));
    cov_obj.insert("y3_2pp_t_err".into(), JVal::Num(cov_2t.y3_2pp_t_err));
    cov_obj.insert("y5_2_s_err".into(), JVal::Num(cov_2t.y5_2_s_err));
    cov_obj.insert("y5_2_t_err".into(), JVal::Num(cov_2t.y5_2_t_err));
    cov_obj.insert("y5_2p_s_err".into(), JVal::Num(cov_2t.y5_2p_s_err));
    cov_obj.insert("y5_2p_t_err".into(), JVal::Num(cov_2t.y5_2p_t_err));
    cov_obj.insert("y5_2pp_s_err".into(), JVal::Num(cov_2t.y5_2pp_s_err));
    cov_obj.insert("y5_2pp_t_err".into(), JVal::Num(cov_2t.y5_2pp_t_err));
    cov_obj.insert(
        "max_form_cov_err".into(),
        JVal::Num(cov_2t.max_form_cov_err),
    );

    let mut lep_obj = BTreeMap::new();
    lep_obj.insert("n_params".into(), JVal::Int(6));
    lep_obj.insert("n_hidden_params".into(), JVal::Int(0));
    lep_obj.insert("n_obs_fitted".into(), JVal::Int(7));
    lep_obj.insert("n_obs_measured".into(), JVal::Int(8));
    lep_obj.insert("n_unmeasured_predictions".into(), JVal::Int(2));
    lep_obj.insert("dof_fitted".into(), JVal::Int(1));
    lep_obj.insert("dof_measured".into(), JVal::Int(2));
    lep_obj.insert("a1".into(), JVal::Num(lep.a1));
    lep_obj.insert("a2".into(), JVal::Num(lep.a2));
    lep_obj.insert("c_a".into(), JVal::Num(lep.c_a));
    lep_obj.insert("g_d".into(), JVal::Num(lep.g_d));
    lep_obj.insert("g_r".into(), JVal::Num(lep.g_r));
    lep_obj.insert("s_nu".into(), JVal::Num(lep.s_nu));
    lep_obj.insert("me_mtau".into(), JVal::Num(lep.obs.me_mtau));
    lep_obj.insert("mmu_mtau".into(), JVal::Num(lep.obs.mmu_mtau));
    lep_obj.insert("dm21_ev2".into(), JVal::Num(lep.obs.dm21_ev2));
    lep_obj.insert("dm31_ev2".into(), JVal::Num(lep.obs.dm31_ev2));
    lep_obj.insert("s12_sq".into(), JVal::Num(lep.obs.s12_sq));
    lep_obj.insert("s13_sq".into(), JVal::Num(lep.obs.s13_sq));
    lep_obj.insert("s23_sq".into(), JVal::Num(lep.obs.s23_sq));
    lep_obj.insert("jcp".into(), JVal::Num(lep.obs.jcp));
    lep_obj.insert(
        "delta_cp_deg_out_of_sample".into(),
        JVal::Num(lep.obs.delta_cp_deg),
    );
    lep_obj.insert(
        "delta_cp_deg_cp_conjugate".into(),
        JVal::Num(lep.delta_cp_deg_cp_conjugate),
    );
    lep_obj.insert(
        "sigma_mnu_ev_unmeasured_prediction".into(),
        JVal::Num(lep.obs.sigma_mnu_ev),
    );
    lep_obj.insert(
        "m_bb_mev_unmeasured_prediction".into(),
        JVal::Num(lep.obs.m_bb_mev),
    );
    lep_obj.insert("chi2_7_fitted".into(), JVal::Num(lep.obs.chi2_7_fitted));
    lep_obj.insert("chi2_8_with_dcp".into(), JVal::Num(lep.obs.chi2_8_with_dcp));
    lep_obj.insert(
        "chi2_8_per_dof".into(),
        JVal::Num(lep.obs.chi2_8_with_dcp / 2.0),
    );
    lep_obj.insert("pmns_sl2z_s_err".into(), JVal::Num(lep.pmns_sl2z_s_err));
    lep_obj.insert("pmns_sl2z_t_err".into(), JVal::Num(lep.pmns_sl2z_t_err));

    let mut qrk_obj = BTreeMap::new();
    qrk_obj.insert("n_params_dimless".into(), JVal::Int(7));
    qrk_obj.insert("n_params_with_mt_mb".into(), JVal::Int(9));
    qrk_obj.insert("n_hidden_params".into(), JVal::Int(0));
    qrk_obj.insert("n_obs_dimless".into(), JVal::Int(8));
    qrk_obj.insert("n_obs_with_mt_mb".into(), JVal::Int(10));
    qrk_obj.insert("dof_quark".into(), JVal::Int(1));
    qrk_obj.insert("u1".into(), JVal::Num(qrk.params[0]));
    qrk_obj.insert("u2".into(), JVal::Num(qrk.params[1]));
    qrk_obj.insert("u3".into(), JVal::Num(qrk.params[2]));
    qrk_obj.insert("d1".into(), JVal::Num(qrk.params[3]));
    qrk_obj.insert("d2".into(), JVal::Num(qrk.params[4]));
    qrk_obj.insert("d3".into(), JVal::Num(qrk.params[5]));
    qrk_obj.insert("d4".into(), JVal::Num(qrk.params[6]));
    qrk_obj.insert("mu_mt".into(), JVal::Num(qrk.obs.mu_mt));
    qrk_obj.insert("mc_mt".into(), JVal::Num(qrk.obs.mc_mt));
    qrk_obj.insert("md_mb".into(), JVal::Num(qrk.obs.md_mb));
    qrk_obj.insert("ms_mb".into(), JVal::Num(qrk.obs.ms_mb));
    qrk_obj.insert("v_us".into(), JVal::Num(qrk.obs.v_us));
    qrk_obj.insert("v_cb".into(), JVal::Num(qrk.obs.v_cb));
    qrk_obj.insert("v_ub".into(), JVal::Num(qrk.obs.v_ub));
    qrk_obj.insert("jcp".into(), JVal::Num(qrk.obs.jcp));
    qrk_obj.insert(
        "jcp_cp_conjugate_sum_err".into(),
        JVal::Num(qrk.jcp_cp_conjugate_sum_err),
    );
    qrk_obj.insert("chi2".into(), JVal::Num(qrk.obs.chi2));
    qrk_obj.insert("chi2_per_dof".into(), JVal::Num(qrk.obs.chi2));
    qrk_obj.insert("bare_max_min".into(), JVal::Num(qrk.bare_max_min));
    qrk_obj.insert("mu_s_cov_err".into(), JVal::Num(qrk.mu_s_cov_err));
    qrk_obj.insert("mu_t_cov_err".into(), JVal::Num(qrk.mu_t_cov_err));
    qrk_obj.insert("md_s_cov_err".into(), JVal::Num(qrk.md_s_cov_err));
    qrk_obj.insert("md_t_cov_err".into(), JVal::Num(qrk.md_t_cov_err));
    qrk_obj.insert("ckm_sl2z_s_err".into(), JVal::Num(qrk.ckm_sl2z_s_err));
    qrk_obj.insert("ckm_sl2z_t_err".into(), JVal::Num(qrk.ckm_sl2z_t_err));

    let mut comb_obj = BTreeMap::new();
    comb_obj.insert("frozen_tau_free_params".into(), JVal::Int(0));
    comb_obj.insert("n_params_dimless".into(), JVal::Int(13));
    comb_obj.insert("n_params_with_mt_mb".into(), JVal::Int(15));
    comb_obj.insert("n_hidden_params".into(), JVal::Int(0));
    comb_obj.insert("n_obs_fitted".into(), JVal::Int(15));
    comb_obj.insert("n_obs_measured".into(), JVal::Int(16));
    comb_obj.insert("n_obs_measured_with_mt_mb".into(), JVal::Int(18));
    comb_obj.insert("n_unmeasured_predictions".into(), JVal::Int(2));
    comb_obj.insert("dof_fitted".into(), JVal::Int(2));
    comb_obj.insert("dof_measured".into(), JVal::Int(3));
    comb_obj.insert(
        "chi2_combined_16".into(),
        JVal::Num(lep.obs.chi2_8_with_dcp + qrk.obs.chi2),
    );
    comb_obj.insert(
        "chi2_combined_16_per_dof".into(),
        JVal::Num((lep.obs.chi2_8_with_dcp + qrk.obs.chi2) / 3.0),
    );
    comb_obj.insert("zero_free_param_sm_yukawas".into(), JVal::Bool(false));

    let mut p2_obj = BTreeMap::new();
    p2_obj.insert("frozen_tau_free_params".into(), JVal::Int(0));
    p2_obj.insert("binary_tetrahedral_2t_audit".into(), JVal::Obj(cov_obj));
    p2_obj.insert("lepton_seesaw_at_tau_ds".into(), JVal::Obj(lep_obj));
    p2_obj.insert("quark_2t_spinorial_at_tau_ds".into(), JVal::Obj(qrk_obj));
    p2_obj.insert("combined_joint_flavor".into(), JVal::Obj(comb_obj));

    let mut root = BTreeMap::new();
    root.insert("mode".into(), JVal::Str(mode.clone()));
    root.insert("wall_ms".into(), JVal::Num(wall_ms));
    root.insert("part1_ads_to_ds_uplift".into(), JVal::Obj(p1_obj));
    root.insert("part2_2t_joint_flavor".into(), JVal::Obj(p2_obj));

    let mut json_str = String::new();
    write_json(&JVal::Obj(root), 0, &mut json_str);
    json_str.push('\n');

    if let Some(p) = out_path {
        if let Err(e) = fs::write(&p, &json_str) {
            eprintln!("Failed to write {}: {}", p, e);
            process::exit(1);
        }
    } else {
        print!("{}", json_str);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_model_a_exact_sl2z_and_positive_ds() {
        let r = run_model_a();
        assert!(r.v_ads < -2.4e7);
        assert!(r.v_total_ds > 0.0 && r.v_total_ds < 1e-4);
        assert!(r.sl2z_s_rel_err < 1e-13);
        assert!(r.sl2z_t_rel_err < 1e-13);
        assert!(r.sl2z_st_rel_err < 1e-13);
        assert!(r.p_inv_s_rel_err < 1e-14);
        assert!(r.p_inv_t_rel_err < 1e-14);
        assert!(r.hess_eig_min > 0.0 && r.hess_eig_max > 0.0);
        assert!(r.v_at_omega > r.v_total_ds && r.v_at_i > r.v_total_ds && r.v_at_y3 > 1e15);
        assert!(r.tau_ds_abs > 1.003 && r.tau_ds_re < 0.495);
        assert!((r.p1_control_tau_abs - 1.0).abs() < 1e-6);
        assert!(r.p3_control_omega_eig_min > 1e6);
        assert!((r.q1_control_tau_re - 0.5).abs() < 1e-6);
    }

    #[test]
    fn test_model_b_kklt_finite_barrier_and_runaway_ceiling() {
        let b = run_model_b_kklt();
        assert!(b.v_ads < 0.0);
        assert!(b.v_ds > 0.0 && b.v_second_deriv_ds > 0.0);
        assert!(b.delta_v_barrier > 0.0);
        assert!(b.v_asymptotic_sigma500 > 0.0 && b.v_asymptotic_sigma500 < b.v_barrier);
        assert!(b.c_up_crit > b.c_up_ds);
        assert!(b.destabilized_above_crit);
        let sigma_c = find_kklt_inflection_sigma(b.sigma_ads, b.sigma_barrier);
        let (_, dv0_c, d2v0_c) = eval_kklt_v_and_derivs(sigma_c, 0.0);
        let inflect_rel = (d2v0_c + 3.0 * dv0_c / sigma_c).abs() / d2v0_c.abs().max(1e-30);
        assert!(inflect_rel < 1e-13);
        let (_, dv_crit, d2v_crit) = eval_kklt_v_and_derivs(sigma_c, b.c_up_crit);
        assert!(dv_crit.abs() < 1e-26);
        assert!(d2v_crit.abs() < 1e-26);
    }

    #[test]
    fn test_2t_presentation_and_joint_flavor() {
        let a = run_model_a();
        let tau_ds = C::new(a.tau_ds_re, a.tau_ds_im);
        let cov = audit_2t_forms_covariance(C::new(0.27, 1.31));
        assert!(cov.rho2_s2_plus_i_err < 1e-14);
        assert!(cov.rho2_s4_minus_i_err < 1e-14);
        assert!(cov.rho2_t3_minus_i_err < 1e-14);
        assert!(cov.rho2_st3_plus_i_err < 1e-14);
        assert!(cov.rho3_s2_minus_i_err < 1e-14);
        assert!(cov.max_form_cov_err < 1e-13);

        let lep = fit_lepton_seesaw_at_tau(tau_ds, false);
        assert!(lep.obs.chi2_8_with_dcp < 4.5);
        assert!(lep.obs.delta_cp_deg > 210.0 && lep.obs.delta_cp_deg < 260.0);
        assert!(lep.pmns_sl2z_s_err < 1e-12 && lep.pmns_sl2z_t_err < 1e-12);

        let qrk = fit_quark_2t_at_tau(tau_ds, false);
        assert!(qrk.mu_s_cov_err < 1e-13 && qrk.mu_t_cov_err < 1e-13);
        assert!(qrk.md_s_cov_err < 1e-13 && qrk.md_t_cov_err < 1e-13);
        assert!(qrk.ckm_sl2z_s_err < 1e-9 && qrk.ckm_sl2z_t_err < 1e-9);
        assert!(qrk.obs.chi2 < 2.0);
        assert!((qrk.obs.jcp - TARGET_JCP_QUARK).abs() / SIGMA_JCP_QUARK < 1.5);
        assert!(qrk.jcp_cp_conjugate_sum_err < 1e-11);
    }
}
