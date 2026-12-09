#![forbid(unsafe_code)]
#![deny(warnings)]

use std::f64::consts::PI;

const MODULAR_Q_TERMS: usize = 45;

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
        C::new(self.re * o.re - self.im * o.im, self.re * o.im + self.im * o.re)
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
        C::new((self.re * o.re + self.im * o.im) / d, (self.im * o.re - self.re * o.im) / d)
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

#[derive(Clone, Copy, Debug)]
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
    ModularFormsCore { eta, e2, e4, e6 }
}

fn eval_cfiql_and_grad(tau: C, m: i32, n: i32) -> (f64, f64, f64) {
    let mf = eval_modular_forms_core(tau);
    let (e2, e4, e6, eta) = (mf.e2, mf.e4, mf.e6, mf.eta);
    let d_e2 = e2.mul(e2).sub(e4).scale(1.0 / 12.0);
    let d_e4 = e2.mul(e4).sub(e6).scale(1.0 / 3.0);
    let d_e6 = e2.mul(e6).sub(e4.mul(e4)).scale(0.5);

    let mf_f = m as f64;
    let nf_f = n as f64;
    let p_eta = 6 + 12 * m + 8 * n;
    let eta_inv_p = C::ONE.div(eta.powi(p_eta));
    let e6_m = e6.powi(m);
    let e4_n = e4.powi(n);
    let h = e6_m.mul(e4_n);
    let w = h.mul(eta_inv_p);

    let d_e6_m = if m > 0 { e6.powi(m - 1).mul(d_e6).scale(mf_f) } else { C::ZERO };
    let d_e4_n = if n > 0 { e4.powi(n - 1).mul(d_e4).scale(nf_f) } else { C::ZERO };
    let d_h = d_e6_m.mul(e4_n).add(e6_m.mul(d_e4_n));

    let dd_e4 = d_e2.mul(e4).add(e2.mul(d_e4)).sub(d_e6).scale(1.0 / 3.0);
    let dd_e6 = d_e2.mul(e6).add(e2.mul(d_e6)).sub(e4.mul(d_e4).scale(2.0)).scale(0.5);
    let dd_e6_m = if m >= 2 {
        e6.powi(m - 2).mul(d_e6).mul(d_e6).scale(mf_f * (mf_f - 1.0))
            .add(e6.powi(m - 1).mul(dd_e6).scale(mf_f))
    } else if m == 1 { dd_e6 } else { C::ZERO };
    let dd_e4_n = if n >= 2 {
        e4.powi(n - 2).mul(d_e4).mul(d_e4).scale(nf_f * (nf_f - 1.0))
            .add(e4.powi(n - 1).mul(dd_e4).scale(nf_f))
    } else if n == 1 { dd_e4 } else { C::ZERO };
    let dd_h = dd_e6_m.mul(e4_n).add(d_e6_m.mul(d_e4_n).scale(2.0)).add(e6_m.mul(dd_e4_n));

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

/// Exact SL(2, Z)-invariant modular uplift:
/// V_up(tau) = c_up * P(tau)^{-p}, where P(tau) = (2 Im tau) |eta(tau)|^4.
/// Corresponds to nilpotent Goldstino X (X^2 = 0) with K_{X Xbar} = (2 Im tau)^{-k_X},
/// k_X = 3 - p, and W_up = M^2 X / eta(tau)^{2p}, C_up = M^4.
fn eval_modular_uplift_and_grad(tau: C, c_up: f64, p_exp: f64) -> (f64, f64, f64) {
    let mf = eval_modular_forms_core(tau);
    let y = tau.im;
    let p_inv = (2.0 * y) * mf.eta.norm_sq() * mf.eta.norm_sq();
    let v_up = c_up * p_inv.powf(-p_exp);
    // d(ln P)/dtau = (i pi / 6) * E2_hat, where E2_hat = E2 - 3 / (pi y)
    let e2_hat_re = mf.e2.re - 3.0 / (PI * y);
    let e2_hat_im = mf.e2.im;
    // dV_up/dtau = -p * V_up * (i pi / 6) * E2_hat = (p pi / 6) * V_up * (E2_hat_im - i E2_hat_re)
    // dV_up/dx = 2 Re(dV_up/dtau) = (p pi / 3) * V_up * E2_hat_im
    // dV_up/dy = -2 Im(dV_up/dtau) = (p pi / 3) * V_up * E2_hat_re
    let coeff = (p_exp * PI / 3.0) * v_up;
    (v_up, coeff * e2_hat_im, coeff * e2_hat_re)
}

fn eval_total_modular_and_grad(tau: C, m: i32, n: i32, c_up: f64, p_exp: f64) -> (f64, f64, f64) {
    let (v0, gx0, gy0) = eval_cfiql_and_grad(tau, m, n);
    let (vu, gxu, gyu) = eval_modular_uplift_and_grad(tau, c_up, p_exp);
    (v0 + vu, gx0 + gxu, gy0 + gyu)
}

fn eval_hessian<F: Fn(C) -> (f64, f64, f64)>(tau: C, f: &F) -> (f64, f64, f64, f64, f64, f64, f64) {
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
    let eig_min = 0.5 * (tr - disc);
    let eig_max = 0.5 * (tr + disc);
    (hxx, hxy, hyy, tr, det, eig_min, eig_max)
}

fn refine_2d<F: Fn(C) -> (f64, f64, f64)>(seed: C, f: &F) -> C {
    let mut tau = seed;
    for _ in 0..80 {
        let (v0, gx, gy) = f(tau);
        let gnorm = gx.hypot(gy);
        let (hxx, hxy, hyy, tr, det, eig_min, _) = eval_hessian(tau, f);
        if gnorm / v0.abs().max(1.0) < 1e-14 && eig_min > 0.0 && det > 0.0 {
            break;
        }
        let (dx, dy) = if eig_min > 0.0 && det > 0.0 {
            (-(hyy * gx - hxy * gy) / det, -(-hxy * gx + hxx * gy) / det)
        } else {
            let shift = (-eig_min).max(0.0) + 0.1 * tr.abs().max(1.0);
            let a00 = hxx + shift;
            let a11 = hyy + shift;
            let d_reg = a00 * a11 - hxy * hxy;
            if d_reg > 0.0 {
                (-(a11 * gx - hxy * gy) / d_reg, -(-hxy * gx + a00 * gy) / d_reg)
            } else {
                (-1e-3 * gx / gnorm.max(1e-30), -1e-3 * gy / gnorm.max(1e-30))
            }
        };
        let mut alpha = 1.0;
        let mut improved = false;
        let pos_def = eig_min > 0.0 && det > 0.0;
        for _ in 0..30 {
            let nx = tau.re + alpha * dx;
            let ny = tau.im + alpha * dy;
            if ny > 0.6 {
                let cand = C::new(nx, ny);
                let (vc, cgx, cgy) = f(cand);
                let cgnorm = cgx.hypot(cgy);
                if vc.is_finite() && (vc < v0 || (pos_def && vc <= v0 + 1e-10 * v0.abs().max(1.0) && cgnorm < gnorm)) {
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

// ============================================================================
// Native 24-Cell 2T = SL(2, 3) Modular Forms (Weights 1..6)
// ============================================================================

struct Forms2T {
    y1_2: [C; 2],      // weight 1, rep 2
    y2_3: [C; 3],      // weight 2, rep 3
    y3_2: [C; 2],      // weight 3, rep 2
    y3_2pp: [C; 2],    // weight 3, rep 2''
    y4_3: [C; 3],      // weight 4, rep 3
    y4_1: C,           // weight 4, rep 1
    y4_1p: C,          // weight 4, rep 1'
    y5_2: [C; 2],      // weight 5, rep 2
    y5_2p: [C; 2],     // weight 5, rep 2'
    y5_2pp: [C; 2],    // weight 5, rep 2''
    y6_1: C,           // weight 6, rep 1
    y6_3_1: [C; 3],    // weight 6, rep 3 (first)
    y6_3_2: [C; 3],    // weight 6, rep 3 (second)
}

fn eval_2t_forms(tau: C) -> Forms2T {
    let s2 = 2.0_f64.sqrt();
    let eta_t = eval_modular_forms_core(tau).eta;
    let eta_3t = eval_modular_forms_core(tau.scale(3.0)).eta;
    let eta_t3 = eval_modular_forms_core(tau.scale(1.0 / 3.0)).eta;

    let e1 = eta_3t.powi(3).div(eta_t);
    let e2 = eta_t3.powi(3).div(eta_t);
    let a = e2.add(e1.scale(3.0)); // 1 + 6q + ...

    // Weight 1 spinorial doublet Y_2^{(1)} in rep 2 (rho_2(T) = diag(omega, 1))
    let y1 = e1.scale(-3.0 * s2);
    let y2 = a;

    // Weight 2 triplet Y_3^{(2)} = (y2^2, sqrt(2) y1 y2, -y1^2) (identical to Feruglio A_4!)
    let z1 = y2.mul(y2);
    let z2 = y1.mul(y2).scale(s2);
    let z3 = y1.mul(y1).neg();

    // Weight 3 doublets:
    // Y_2^{(3)} = D_0(Y_2^{(1)}, Y_3^{(2)}) = (3 y1 y2^2, -sqrt(2) y1^3 - y2^3)
    let y3_2 = [
        y1.mul(y2).mul(y2).scale(3.0),
        y1.powi(3).scale(-s2).sub(y2.powi(3)),
    ];
    // Y_{2''}^{(3)} = D_2(Y_2^{(1)}, Y_3^{(2)}) = (-y1^3 + sqrt(2) y2^3, 3 y1^2 y2)
    let y3_2pp = [
        y2.powi(3).scale(s2).sub(y1.powi(3)),
        y1.mul(y1).mul(y2).scale(3.0),
    ];

    // Weight 4
    let y4_3 = [
        z1.mul(z1).sub(z2.mul(z3)),
        z3.mul(z3).sub(z1.mul(z2)),
        z2.mul(z2).sub(z1.mul(z3)),
    ];
    let y4_1 = z1.mul(z1).add(z2.mul(z3).scale(2.0));
    let y4_1p = z3.mul(z3).add(z1.mul(z2).scale(2.0));

    // Weight 5 doublets
    let y5_2 = [y4_1.mul(y1), y4_1.mul(y2)];
    let y5_2p = [y4_1p.mul(y1), y4_1p.mul(y2)];
    // D_2(Y_2^{(1)}, Y_3^{(4)}) in rep 2''
    let y5_2pp = [
        y1.mul(y4_3[2]).add(y2.mul(y4_3[0]).scale(s2)),
        y1.mul(y4_3[1]).scale(s2).sub(y2.mul(y4_3[2])),
    ];

    // Weight 6
    let y6_3_1 = [y4_1.mul(z1), y4_1.mul(z2), y4_1.mul(z3)];
    let y6_3_2 = [y4_1p.mul(z3), y4_1p.mul(z1), y4_1p.mul(z2)];
    let y6_1 = z1.powi(3).add(z2.powi(3)).add(z3.powi(3)).sub(z1.mul(z2).mul(z3).scale(3.0));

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

fn rho2_s() -> [[C; 2]; 2] {
    let c = C::new(0.0, 1.0 / 3.0_f64.sqrt());
    let s2 = 2.0_f64.sqrt();
    [
        [c, c.scale(s2)],
        [c.scale(s2), c.neg()],
    ]
}

fn rho2_t(rep_idx: usize) -> [[C; 2]; 2] {
    let w = C::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let ph = match rep_idx % 3 {
        0 => C::ONE,
        1 => w,
        _ => w.conj(),
    };
    [[ph.mul(w), C::ZERO], [C::ZERO, ph]]
}

fn mul2_vec(m: &[[C; 2]; 2], v: &[C; 2]) -> [C; 2] {
    [
        m[0][0].mul(v[0]).add(m[0][1].mul(v[1])),
        m[1][0].mul(v[0]).add(m[1][1].mul(v[1])),
    ]
}

fn vec2_rel_err(a: &[C; 2], b: &[C; 2]) -> f64 {
    let d = (a[0].sub(b[0]).norm_sq() + a[1].sub(b[1]).norm_sq()).sqrt();
    let n = (a[0].norm_sq() + a[1].norm_sq()).sqrt().max((b[0].norm_sq() + b[1].norm_sq()).sqrt()).max(1e-30);
    d / n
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

fn nelder_mead<F: Fn(&[f64]) -> f64>(x0: &[f64], steps: &[f64], max_iter: usize, f: F) -> (Vec<f64>, f64) {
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
            if fe < fr { simplex[n] = (xe, fe); } else { simplex[n] = (xr, fr); }
        } else if fr < simplex[n - 1].1 {
            simplex[n] = (xr, fr);
        } else {
            let xc: Vec<f64> = if fr < simplex[n].1 {
                (0..n).map(|j| c[j] + 0.5 * (xr[j] - c[j])).collect()
            } else {
                (0..n).map(|j| c[j] + 0.5 * (simplex[n].0[j] - c[j])).collect()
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

fn eval_lepton_at(tau: C) {
    let f = eval_2t_forms(tau);
    let build_me = |a1: f64, a2: f64| -> Mat3 {
        let base = mat_scale(&a4_p1(), f.y6_1);
        let m1 = mat_add_scaled(&base, &a4_ms(&f.y6_3_2), a1);
        mat_add_scaled(&m1, &a4_ma(&f.y6_3_2), a2)
    };
    let build_mnu = |c_a: f64, g_d: f64, g_r: f64| -> Mat3 {
        let md = mat_add_scaled(&mat_add_scaled(&a4_ms(&f.y4_3), &a4_ma(&f.y4_3), c_a), &mat_scale(&a4_p1(), f.y4_1), g_d);
        let mr = mat_add_scaled(&a4_ms(&f.y4_3), &mat_scale(&a4_p1pp(), f.y4_1p), g_r);
        let mnu = mat_mul(&mat_mul(&mat_transpose(&md), &mat_inv_3x3(&mr)), &md);
        let mut out = [[C::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                out[i][j] = mnu[i][j].add(mnu[j][i]).scale(-0.5);
            }
        }
        out
    };
    let (best_me, _) = nelder_mead(&[-0.50, 1.68], &[0.05, 0.05], 1800, |p| {
        let me = build_me(p[0], p[1]);
        let (ev, _) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(&me), &me));
        let r1 = (ev[0].max(0.0).sqrt() / ev[2].max(1e-30).sqrt() - TARGET_ME_MTAU) / TARGET_ME_MTAU;
        let r2 = (ev[1].max(0.0).sqrt() / ev[2].max(1e-30).sqrt() - TARGET_MMU_MTAU) / TARGET_MMU_MTAU;
        r1 * r1 + r2 * r2
    });
    let me = build_me(best_me[0], best_me[1]);
    let (_, ue) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(&me), &me));
    let ue_dag = mat_dagger(&ue);
    let (best_nu, chi2_5) = nelder_mead(&[0.50, -47.0, -1.12, 0.0027], &[0.15, 2.0, 0.08, 0.0004], 4000, |p| {
        let mnu = build_mnu(p[0], p[1], p[2]);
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
    });
    let mnu = build_mnu(best_nu[0], best_nu[1], best_nu[2]);
    let (mr, unu) = takagi_3x3(&mnu);
    let s = best_nu[3].abs();
    let u = mat_mul(&ue_dag, &unu);
    let s13 = u[0][2].norm_sq();
    let c13 = (1.0 - s13).max(1e-30);
    let s12 = u[0][1].norm_sq() / c13;
    let s23 = u[1][2].norm_sq() / c13;
    let jcp = u[0][0].mul(u[1][1]).mul(u[0][1].conj()).mul(u[1][0].conj()).im;
    let j_max = (s12 * (1.0 - s12) * s23 * (1.0 - s23) * s13).sqrt() * c13;
    let sin_d = (jcp / j_max.max(1e-30)).clamp(-1.0, 1.0);
    let denom_cos = 2.0 * (s12 * (1.0 - s12) * s23 * (1.0 - s23) * s13).sqrt().max(1e-30);
    let cos_d = ((u[1][0].norm_sq() - s12 * (1.0 - s23) - (1.0 - s12) * s23 * s13) / denom_cos).clamp(-1.0, 1.0);
    let mut dcp = sin_d.atan2(cos_d).to_degrees();
    if dcp < 0.0 { dcp += 360.0; }
    let d_dcp = (dcp - TARGET_DCP_DEG + 540.0) % 360.0 - 180.0;
    let chi2_8 = chi2_5 + (d_dcp / SIGMA_DCP_DEG).powi(2);
    println!("LEPTON at tau_dS: chi2_5={:.4}, chi2_8={:.4}, dCP={:.2} deg (pull={:+.2} sig), sum_mnu={:.5} eV",
        chi2_5, chi2_8, dcp, d_dcp / SIGMA_DCP_DEG, (mr[0] + mr[1] + mr[2]) * s);
}

fn sym_2x2(y3: &[C; 3], shift: usize) -> [[C; 2]; 2] {
    let s2_inv = 1.0 / 2.0_f64.sqrt();
    let (a, b, c) = match shift % 3 {
        0 => (y3[0], y3[1], y3[2]), // (-y2, y3/s2; y3/s2, y1)
        1 => (y3[2], y3[0], y3[1]), // (-y1, y2/s2; y2/s2, y3)
        _ => (y3[1], y3[2], y3[0]), // (-y3, y1/s2; y1/s2, y2)
    };
    [
        [b.neg(), c.scale(s2_inv)],
        [c.scale(s2_inv), a],
    ]
}

fn anti_2x2(y1: C) -> [[C; 2]; 2] {
    [[C::ZERO, y1], [y1.neg(), C::ZERO]]
}

fn eval_quark_2t_matrix(
    b22: &[[C; 2]; 2],
    col21: &[C; 2], // [Y2, -Y1] scaled
    row12: &[C; 2], // [-Y2, Y1] scaled
    m33: C,
    tau: C,
    k_rc_d: f64,
    k_rc_3: f64,
    k_q_d: f64,
    k_q_3: f64,
) -> Mat3 {
    let two_y = 2.0 * tau.im;
    let sr = [two_y.powf(0.5 * k_rc_d), two_y.powf(0.5 * k_rc_d), two_y.powf(0.5 * k_rc_3)];
    let sc = [two_y.powf(0.5 * k_q_d), two_y.powf(0.5 * k_q_d), two_y.powf(0.5 * k_q_3)];
    let raw: Mat3 = [
        [b22[0][0], b22[0][1], col21[0]],
        [b22[1][0], b22[1][1], col21[1]],
        [row12[0], row12[1], m33],
    ];
    let mut out = [[C::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            out[r][c] = raw[r][c].scale(sr[r] * sc[c]);
        }
    }
    out
}

fn quark_chi2_from_mats(mu: &Mat3, md: &Mat3) -> (f64, [f64; 8]) {
    let (eu, uu) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(mu), mu));
    let (ed, ud) = hermitian_eigen_3x3(&mat_mul(&mat_dagger(md), md));
    let mu_mt = eu[0].max(0.0).sqrt() / eu[2].max(1e-30).sqrt();
    let mc_mt = eu[1].max(0.0).sqrt() / eu[2].max(1e-30).sqrt();
    let md_mb = ed[0].max(0.0).sqrt() / ed[2].max(1e-30).sqrt();
    let ms_mb = ed[1].max(0.0).sqrt() / ed[2].max(1e-30).sqrt();
    let v = mat_mul(&mat_dagger(&uu), &ud);
    let v_us = v[0][1].abs();
    let v_cb = v[1][2].abs();
    let v_ub = v[0][2].abs();
    let jcp = v[0][0].mul(v[1][1]).mul(v[0][1].conj()).mul(v[1][0].conj()).im.abs();
    let chi2 = ((mu_mt - TARGET_MU_MT) / SIGMA_MU_MT).powi(2)
        + ((mc_mt - TARGET_MC_MT) / SIGMA_MC_MT).powi(2)
        + ((md_mb - TARGET_MD_MB) / SIGMA_MD_MB).powi(2)
        + ((ms_mb - TARGET_MS_MB) / SIGMA_MS_MB).powi(2)
        + ((v_us - TARGET_VUS) / SIGMA_VUS).powi(2)
        + ((v_cb - TARGET_VCB) / SIGMA_VCB).powi(2)
        + ((v_ub - TARGET_VUB) / SIGMA_VUB).powi(2)
        + ((jcp - TARGET_JCP_QUARK) / SIGMA_JCP_QUARK).powi(2);
    (chi2, [mu_mt, mc_mt, md_mb, ms_mb, v_us, v_cb, v_ub, jcp])
}

fn main() {
    let tau_ads = refine_2d(C::new(0.492066, 0.875394), &|t| eval_cfiql_and_grad(t, 2, 0));
    let (v_ads, gx_a, gy_a) = eval_cfiql_and_grad(tau_ads, 2, 0);
    println!("AdS min: tau = {:.12} + {:.12} i, V = {:.6}, |g|={:.3e}", tau_ads.re, tau_ads.im, v_ads, gx_a.hypot(gy_a));

    // Check analytic gradient vs finite diff for uplift
    let t_test = C::new(0.27, 1.31);
    let (vu0, gxu, gyu) = eval_modular_uplift_and_grad(t_test, 1.0e7, 1.0);
    let h = 1e-7;
    let gx_fd = (eval_modular_uplift_and_grad(C::new(t_test.re + h, t_test.im), 1.0e7, 1.0).0
        - eval_modular_uplift_and_grad(C::new(t_test.re - h, t_test.im), 1.0e7, 1.0).0) / (2.0 * h);
    let gy_fd = (eval_modular_uplift_and_grad(C::new(t_test.re, t_test.im + h), 1.0e7, 1.0).0
        - eval_modular_uplift_and_grad(C::new(t_test.re, t_test.im - h), 1.0e7, 1.0).0) / (2.0 * h);
    println!("Uplift grad check: rel_err_x={:.3e}, rel_err_y={:.3e}", (gxu - gx_fd).abs() / gxu.abs(), (gyu - gy_fd).abs() / gyu.abs());
    let vu_s = eval_modular_uplift_and_grad(C::ONE.neg().div(t_test), 1.0e7, 1.0).0;
    let vu_t = eval_modular_uplift_and_grad(t_test.add(C::ONE), 1.0e7, 1.0).0;
    println!("Uplift SL(2,Z): S_err={:.3e}, T_err={:.3e}", (vu_s - vu0).abs() / vu0, (vu_t - vu0).abs() / vu0);

    // Part 1 Model A: p = 1 (k_X = 2, warped anti-D3 nilpotent Goldstino)
    // Tune c_up cleanly via bisection so V_total(tau_dS) = +1.0 (tiny positive dS relative to |V_AdS| ~ 2.49e7)
    let target_v_ds = 1.0e-6;
    let mut lo = 1.0e7;
    let mut hi = 4.0e7;
    let mut tau_ds = tau_ads;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let t_m = refine_2d(tau_ds, &|t| eval_total_modular_and_grad(t, 2, 0, mid, 1.0));
        let (vm, _, _) = eval_total_modular_and_grad(t_m, 2, 0, mid, 1.0);
        if vm < target_v_ds {
            lo = mid;
        } else {
            hi = mid;
        }
        tau_ds = t_m;
    }
    let c_up_ds = 0.5 * (lo + hi);
    tau_ds = refine_2d(tau_ds, &|t| eval_total_modular_and_grad(t, 2, 0, c_up_ds, 1.0));
    let (v_ds, gx_ds, gy_ds) = eval_total_modular_and_grad(tau_ds, 2, 0, c_up_ds, 1.0);
    let (_, _, _, tr_ds, det_ds, e1_ds, e2_ds) = eval_hessian(tau_ds, &|t| eval_total_modular_and_grad(t, 2, 0, c_up_ds, 1.0));
    let omega = C::new(0.5, 0.5 * 3.0_f64.sqrt());
    let (v_om_ds, _, _) = eval_total_modular_and_grad(omega, 2, 0, c_up_ds, 1.0);
    let (v_i_ds, _, _) = eval_total_modular_and_grad(C::new(0.0, 1.0), 2, 0, c_up_ds, 1.0);
    let (v_inf_ds, _, _) = eval_total_modular_and_grad(C::new(0.5, 3.0), 2, 0, c_up_ds, 1.0);
    println!("Model A (k_X=2, p=1): c_up={:.12}, tau_dS={:.12} + {:.12} i, |tau_dS - tau_AdS|={:.6e}",
        c_up_ds, tau_ds.re, tau_ds.im, tau_ds.sub(tau_ads).abs());
    println!("  V_dS={:.9e}, |g|={:.3e}, eig=({:.3e}, {:.3e}), tr={:.3e}, det={:.3e}",
        v_ds, gx_ds.hypot(gy_ds), e1_ds, e2_ds, tr_ds, det_ds);
    println!("  barriers: V(omega)={:.4}, V(i)={:.4e}, V(0.5+3i)={:.4e}", v_om_ds, v_i_ds, v_inf_ds);

    // Check p = 3 (k_X = 0 unwarped) phase transition at omega
    let mf_om = eval_modular_forms_core(omega);
    let p_om = 2.0 * omega.im * mf_om.eta.norm_sq().powi(2);
    let c_up_p3 = (-v_ads) * p_om.powi(3);
    let (_, _, _, tr_om_p3, det_om_p3, e1_om_p3, _) = eval_hessian(omega, &|t| eval_total_modular_and_grad(t, 2, 0, c_up_p3, 3.0));
    println!("Model A control (k_X=0, p=3) at omega: tr={:.3e}, det={:.3e}, eig_min={:.3e} (>0 => collapses to CP-conserving omega!)",
        tr_om_p3, det_om_p3, e1_om_p3);

    // Part 1 Model B: Classic KKLT non-modular V_KKLT = c_kklt / (2 Im tau)^2
    // Wait: let's check if V_CFIQL(tau) has a local barrier in y for large y!
    // Wait: V_CFIQL(tau) -> +infinity as y -> infinity because W ~ E_6^2 / eta^30 ~ q^{-5/4} = e^{+5 pi y / 2}!!
    // Check V_CFIQL at y = 1.5, 2.0, 2.5
    for y_val in [1.0, 1.2, 1.5, 2.0, 2.5] {
        let (v_y, _, _) = eval_cfiql_and_grad(C::new(0.5, y_val), 2, 0);
        println!("  V_CFIQL(0.5 + {:.1}i) = {:.4e}", y_val, v_y);
    }

    // Verify 2T modular forms S and T covariance!
    let f0 = eval_2t_forms(t_test);
    let fs = eval_2t_forms(C::ONE.neg().div(t_test));
    let ft = eval_2t_forms(t_test.add(C::ONE));
    let r2s = rho2_s();
    let r2t0 = rho2_t(0);
    let r2t1 = rho2_t(1);
    let r2t2 = rho2_t(2);
    let s_exp_1 = mul2_vec(&r2s, &f0.y1_2);
    let s_exp_1 = [s_exp_1[0].mul(t_test), s_exp_1[1].mul(t_test)];
    let t_exp_1 = mul2_vec(&r2t0, &f0.y1_2);
    println!("2T Y_2^(1): S_err={:.3e}, T_err={:.3e}", vec2_rel_err(&fs.y1_2, &s_exp_1), vec2_rel_err(&ft.y1_2, &t_exp_1));

    let t3 = t_test.powi(3);
    let s_exp_3_2 = mul2_vec(&r2s, &f0.y3_2);
    let s_exp_3_2 = [s_exp_3_2[0].mul(t3), s_exp_3_2[1].mul(t3)];
    let t_exp_3_2 = mul2_vec(&r2t0, &f0.y3_2);
    println!("2T Y_2^(3): S_err={:.3e}, T_err={:.3e}", vec2_rel_err(&fs.y3_2, &s_exp_3_2), vec2_rel_err(&ft.y3_2, &t_exp_3_2));

    let s_exp_3_2pp = mul2_vec(&r2s, &f0.y3_2pp);
    let s_exp_3_2pp = [s_exp_3_2pp[0].mul(t3), s_exp_3_2pp[1].mul(t3)];
    let t_exp_3_2pp = mul2_vec(&r2t2, &f0.y3_2pp);
    println!("2T Y_2''^(3): S_err={:.3e}, T_err={:.3e}", vec2_rel_err(&fs.y3_2pp, &s_exp_3_2pp), vec2_rel_err(&ft.y3_2pp, &t_exp_3_2pp));

    let t5 = t_test.powi(5);
    let s_exp_5_2 = mul2_vec(&r2s, &f0.y5_2);
    let s_exp_5_2 = [s_exp_5_2[0].mul(t5), s_exp_5_2[1].mul(t5)];
    let t_exp_5_2 = mul2_vec(&r2t0, &f0.y5_2);
    println!("2T Y_2^(5): S_err={:.3e}, T_err={:.3e}", vec2_rel_err(&fs.y5_2, &s_exp_5_2), vec2_rel_err(&ft.y5_2, &t_exp_5_2));
    let s_exp_5_2p = mul2_vec(&r2s, &f0.y5_2p);
    let s_exp_5_2p = [s_exp_5_2p[0].mul(t5), s_exp_5_2p[1].mul(t5)];
    let t_exp_5_2p = mul2_vec(&r2t1, &f0.y5_2p);
    println!("2T Y_2'^(5): S_err={:.3e}, T_err={:.3e}", vec2_rel_err(&fs.y5_2p, &s_exp_5_2p), vec2_rel_err(&ft.y5_2p, &t_exp_5_2p));

    let s_exp_5_2pp = mul2_vec(&r2s, &f0.y5_2pp);
    let s_exp_5_2pp = [s_exp_5_2pp[0].mul(t5), s_exp_5_2pp[1].mul(t5)];
    let t_exp_5_2pp = mul2_vec(&r2t2, &f0.y5_2pp);
    println!("2T Y_2''^(5): S_err={:.3e}, T_err={:.3e}", vec2_rel_err(&fs.y5_2pp, &s_exp_5_2pp), vec2_rel_err(&ft.y5_2pp, &t_exp_5_2pp));

    let _ = (rho3_s(), rho3_t(), SIGMA_ME_MTAU, SIGMA_MMU_MTAU, mat_diff_rel(&a4_p1(), &a4_p1()), f0.y6_3_1);

    // Evaluate lepton fit at uplifted tau_dS!
    eval_lepton_at(tau_ds);

    // Quick test of 2T spinorial 2+1 quark texture (7 real dimensionless params, dof_quark = +1):
    // Let's test Liu-Ding 2019 minimal 2T quark model!
    // Q = (Q_D ~ 2', Q_3 ~ 1) with weights (k_{QD}, k_{Q3}) = (2, 0)
    // u^c = (u_D^c ~ 2', u_3^c ~ 1) with weights (k_{uD}, k_{u3}) = (2, 0)
    //   - (u_D^c x Q_D) weight 4, rep 2' x 2' = 1 + 3 (shift 2):
    //     Y_1^{(4)} anti_2x2 + g_u1 * sym_2x2(Y_3^{(4)}, shift=2)
    //   - (u_D^c x Q_3) weight 2? No, weight 2 has NO doublet! Need odd weight for doublet!
    //   So set k_{QD} + k_{u3} = odd (e.g., k_{QD} = 1, k_{Q3} = 0; k_{uD} = 3, k_{u3} = 2; k_{dD} = 3, k_{d3} = 0)!
    //   CHECK WEIGHTS for k_{QD} = 1, k_{Q3} = 0:
    //   Up: k_{uD} = 3, k_{u3} = 2:
    //     - u_D^c x Q_D: weight 4 -> sym_2x2(Y_3^{(4)}) and anti_2x2(Y_1^{(4)})
    //     - u_D^c x Q_3: weight 3 -> doublet Y_2^{(3)} or Y_{2''}^{(3)}!
    //     - u_3^c x Q_D: weight 3 -> doublet Y_2^{(3)} or Y_{2''}^{(3)}!
    //     - u_3^c x Q_3: weight 2 -> no weight-2 singlet!
    //   Instead: k_{QD} = 2, k_{Q3} = 1 (or k_{QD} = 1, k_{Q3} = 2)!
    //   CHECK k_{QD} = 1, k_{Q3} = 2; k_{uD} = 3, k_{u3} = 2; k_{dD} = 3, k_{d3} = 2!
    //     - D x D: weight 4 -> Y_3^{(4)} (triplet) AND Y_1^{(4)} (singlet) [or Y_{1'}^{(4)}]!
    //     - D x 3: weight 5 -> Y_2^{(5)}, Y_{2'}^{(5)}, Y_{2''}^{(5)}!
    //     - 3 x D: weight 3 -> Y_2^{(3)}, Y_{2''}^{(3)}!
    //     - 3 x 3: weight 4 -> Y_1^{(4)} (or Y_{1'}^{(4)})!
    //   OR even simpler: k_{QD} = 2, k_{Q3} = 0; k_{uD} = 2, k_{u3} = 1? No, 3 x 3 would be weight 1 (no singlet).
    //   Check k_{QD} = 1, k_{Q3} = 0; k_{uD} = 3, k_{u3} = 0:
    //     - D x D: weight 4 -> Y_3^{(4)}, Y_1^{(4)} (2 terms)
    //     - D x 3: weight 3 -> Y_2^{(3)} / Y_{2''}^{(3)} (1 term)
    //     - 3 x D: weight 1 -> Y_2^{(1)} (1 term)
    //     - 3 x 3: weight 0 -> 1 (1 term, overall scale = 1!)
    //   WAIT A SECOND!! LOOK AT THAT WEIGHT ASSIGNMENT:
    //     Q_D (k=1), Q_3 (k=0)
    //     q_D^c (k=3), q_3^c (k=0)
    //   Every single block is NONZERO AND MINIMAL:
    //     - (3,3) weight 0 -> 1 (fixes overall normalization = 1, 0 dimensionless params!)
    //     - (3,D) weight 1 -> Y_2^{(1)} (1 param)
    //     - (D,3) weight 3 -> Y_2^{(3)} or Y_{2''}^{(3)} (1 param)
    //     - (D,D) weight 4 -> Y_3^{(4)} (1 param) + Y_{1/1'}^{(4)} (1 param)
    //   Total per sector (u or d): 4 dimensionless real parameters (or 3 if one channel is forbidden by 2T rep)!
    //   Wait: if ONE sector has 4 params and the other has 3 params -> TOTAL 7 REAL DIMENSIONLESS PARAMS for 8 observables (dof = +1)!!
    //   OR if BOTH have 3 params (e.g. anti_2x2 forbidden by rep assignment!) -> TOTAL 6 REAL DIMENSIONLESS PARAMS (dof = +2)!!
    let f_ds = eval_2t_forms(tau_ds);
    // Test rep combinations for Q_D ~ 2_a, Q_3 ~ 1_b, u_D^c ~ 2_cu, u_3^c ~ 1_du, d_D^c ~ 2_cd, d_3^c ~ 1_dd!
    // For (3,3) weight 0 to be nonzero (= 1, rep 1_0), need du + b = 0 mod 3 and dd + b = 0 mod 3 -> du = dd = (3-b)%3.
    // For (3,D) weight 1 (only Y_2^{(1)} in rep 2_0 exists!) to be nonzero:
    //   need du + a + 0 + 1 = 0 mod 3 => (3 - b) + a + 1 = 0 => a - b + 1 = 0 mod 3 => b = (a + 1) % 3!
    // Check! Take a = 0 (Q_D ~ 2), b = 1 (Q_3 ~ 1'), du = dd = 2 (u_3^c, d_3^c ~ 1'')!
    //   - (3,3) weight 0: 1'' x 1' = 1 -> ALLOWED (= 1)!
    //   - (3,D) weight 1: 1'' x 2 x Y_2^{(1)} -> 2 + 0 + 0 + 1 = 3 = 0 mod 3 -> ALLOWED!
    //   Now choose cu in {0, 1, 2} for u_D^c ~ 2_{cu}:
    //   - (D,3) weight 3 (only 2_0 and 2_2 exist!): need cu + b + s + 1 = 0 mod 3 => cu + s + 2 = 0 => s = (1 - cu) % 3.
    //     - cu = 0 (u_D^c ~ 2): s = 1 -> 2' DOES NOT EXIST at weight 3! (0 params in D,3!)
    //     - cu = 1 (u_D^c ~ 2'): s = 0 -> Y_2^{(3)} EXISTS!
    //       Check (D,D) weight 4 (only 3, 1_0, 1_1 exist!):
    //       anti_2x2 needs cu + a + 1 + s = 0 => 1 + 0 + 1 + s = 0 => s = 1 -> Y_{1'}^{(4)} EXISTS!
    //       sym_2x2 uses Y_3^{(4)} with shift (cu + a)%3 = 1 -> EXISTS!
    //     - cu = 2 (u_D^c ~ 2''): s = 2 -> Y_{2''}^{(3)} EXISTS!
    //       Check (D,D) weight 4:
    //       anti_2x2 needs cu + a + 1 + s = 0 => 2 + 0 + 1 + s = 0 => s = 0 -> Y_1^{(4)} EXISTS!
    //       sym_2x2 uses Y_3^{(4)} with shift (cu + a)%3 = 2 -> EXISTS!
    // WAIT A SECOND! What if we allow weight 5 in (D,3) or weight 6 in (D,D) or test cu, cd in {1, 2} with one parameter set to 0 (or forbidden by rep)?
    // Let's test 7-param and 6-param textures LIVE right now!
    let col_from_d = |y: &[C; 2], g: f64| -> [C; 2] { [y[1].scale(g), y[0].scale(-g)] };
    let row_from_d = |y: &[C; 2], g: f64| -> [C; 2] { [y[1].scale(-g), y[0].scale(g)] };
    let add_2x2 = |a: &[[C; 2]; 2], b: &[[C; 2]; 2], sa: f64, sb: f64| -> [[C; 2]; 2] {
        [
            [a[0][0].scale(sa).add(b[0][0].scale(sb)), a[0][1].scale(sa).add(b[0][1].scale(sb))],
            [a[1][0].scale(sa).add(b[1][0].scale(sb)), a[1][1].scale(sa).add(b[1][1].scale(sb))],
        ]
    };

    // Test 7-parameter complex/real gCP models:
    // Case 1: cu = 1 (2'), cd = 2 (2''), with one zeroed anti_2x2 in up or down (or k_uD = 1, k_dD = 3 so up (D,D) is weight 2 = ONLY Y_3^{(2)} with NO singlet -> 3 params in u, 4 params in d = EXACTLY 7 REAL PARAMS WITH ZERO ARTIFICIAL ZEROS!!)
    // WAIT A SECOND!! CHECK k_{QD}=1, k_{Q3}=0, k_{uD}=1, k_{u3}=0, k_{dD}=3, k_{d3}=0!!
    //   Up sector (u_D^c ~ 2_cu weight 1, u_3^c ~ 1'' weight 0):
    //     - (D,D) weight 2: ONLY Y_3^{(2)} exists (NO weight-2 singlet!! -> 1 param: g_{u1})
    //     - (D,3) weight 1: ONLY Y_2^{(1)} (rep 2_0) exists! Need cu + 1 + 0 + 1 = 0 => cu = 1 (u_D^c ~ 2')! -> 1 param: g_{u2}
    //     - (3,D) weight 1: Y_2^{(1)} -> 1 param: g_{u3}
    //     - (3,3) weight 0: 1 -> normalized to 1 (0 dimless params!)
    //     => UP SECTOR HAS EXACTLY 3 REAL DIMENSIONLESS PARAMETERS BY SYMMETRY ALONE!!
    //   Down sector (d_D^c ~ 2_cd weight 3, d_3^c ~ 1'' weight 0):
    //     - (D,D) weight 4: Y_3^{(4)} (1 param: g_{d1}) + Y_{1_s}^{(4)} (1 param: g_{d2})
    //     - (D,3) weight 3: Y_{2_s}^{(3)} (1 param: g_{d3})
    //     - (3,D) weight 1: Y_2^{(1)} (1 param: g_{d4})
    //     - (3,3) weight 0: 1 -> normalized to 1 (0 dimless params!)
    //     => DOWN SECTOR HAS EXACTLY 4 REAL DIMENSIONLESS PARAMETERS BY SYMMETRY ALONE!!
    //   TOTAL QUARK DIMENSIONLESS PARAMETERS = 3 + 4 = 7 (ZERO ARTIFICIAL ZEROS, ZERO HIDDEN PARAMS, dof_quark = 8 - 7 = +1)!!
    for cd in [1usize, 2usize] {
        let mut best_c2 = f64::INFINITY;
        let mut best_p = vec![0.0; 7];
        let mut best_obs = [0.0; 8];
        let starts: [[f64; 7]; 6] = [
            [0.01, 0.05, 0.05, 0.02, 0.02, 0.05, 0.05],
            [-0.005, 0.1, -0.02, -0.02, 0.05, -0.05, 0.1],
            [0.002, -0.05, 0.1, 0.05, -0.02, 0.1, -0.05],
            [0.05, 0.2, -0.1, 0.1, 0.1, -0.2, 0.2],
            [-0.02, -0.2, 0.05, -0.05, -0.05, 0.2, -0.1],
            [0.001, 0.01, -0.01, 0.01, -0.01, 0.02, -0.02],
        ];
        let y3_d_col = if cd == 1 { f_ds.y3_2 } else { f_ds.y3_2pp };
        let y4_d_sing = if cd == 1 { f_ds.y4_1p } else { f_ds.y4_1 };
        let sym_u = sym_2x2(&f_ds.y2_3, 1);
        let sym_d = sym_2x2(&f_ds.y4_3, cd);
        let anti_d = anti_2x2(y4_d_sing);
        for st in &starts {
            let (p, c2) = nelder_mead(st, &[0.02, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05], 4000, |x| {
                let bu = add_2x2(&sym_u, &sym_u, x[0], 0.0);
                let mu = eval_quark_2t_matrix(&bu, &col_from_d(&f_ds.y1_2, x[1]), &row_from_d(&f_ds.y1_2, x[2]), C::ONE, tau_ds, 1.0, 0.0, 1.0, 0.0);
                let bd = add_2x2(&sym_d, &anti_d, x[3], x[4]);
                let md = eval_quark_2t_matrix(&bd, &col_from_d(&y3_d_col, x[5]), &row_from_d(&f_ds.y1_2, x[6]), C::ONE, tau_ds, 3.0, 0.0, 1.0, 0.0);
                quark_chi2_from_mats(&mu, &md).0
            });
            if c2 < best_c2 {
                best_c2 = c2;
                best_p = p.clone();
                let bu = add_2x2(&sym_u, &sym_u, p[0], 0.0);
                let mu = eval_quark_2t_matrix(&bu, &col_from_d(&f_ds.y1_2, p[1]), &row_from_d(&f_ds.y1_2, p[2]), C::ONE, tau_ds, 1.0, 0.0, 1.0, 0.0);
                let bd = add_2x2(&sym_d, &anti_d, p[3], p[4]);
                let md = eval_quark_2t_matrix(&bd, &col_from_d(&y3_d_col, p[5]), &row_from_d(&f_ds.y1_2, p[6]), C::ONE, tau_ds, 3.0, 0.0, 1.0, 0.0);
                best_obs = quark_chi2_from_mats(&mu, &md).1;
            }
        }
        println!("2T 7-param (k_uD=1, k_dD=3, cd={}): chi2={:.4}, J_CP={:.4e} (target 3.12e-5), obs={:?}, p={:?}",
            cd, best_c2, best_obs[7], best_obs, best_p);
    }
}
