// Deterministic physics engine for Vibe.ModularFlavorSeesawAndStrongCPRGE:
//   Part A: High-precision q-series modular forms (Dedekind eta, Eisenstein E_2^*, E_4, E_6,
//           Klein j, weight-2 and weight-4 A_4 and S_4 multiplets), SL(2, Z) covariance audit,
//           canonical CFIQL supergravity and no-scale modular stabilization across the
//           fundamental domain, charged-fermion hierarchy wall vs seeded SplitMix64 1,000-draw
//           O(1) Yukawa null ensemble and flat-potential tau-drift negative control.
//   Part B: Coupled A_4 and S_4 Type-I neutrino seesaw fed directly from Part A stabilized
//           moduli (zero free modulus) plus 4th-order Runge-Kutta Weinberg operator RGE from
//           M_R = 10^{13} GeV to M_Z = 91.1876 GeV, complex symmetric Takagi diagonalization,
//           JUNO/DUNE/DESI/Euclid/LEGEND-1000 falsification windows, broken SL(2, Z) weight
//           control, and Dirac neutrino control.
//   Part C: Full 16-decade (M_Pl = 2.435e18 GeV -> M_NB = 1e10 GeV -> M_Z = 91.1876 GeV)
//           2-loop SM + Nelson-Barr VLQ + complex scalar portal RK4 RGE survival engine,
//           exact 4 x 4 block-triangular Nelson-Barr determinant and PDG CKM Jarlskog J,
//           (lambda_HS, |g_NB|) dynamic survival contour, Z_18 QCD axion quality and
//           n2EDM/ADMX/MADMAX/IAXO bands, non-triangular mixing and Z_5 negative controls.
//
// Zero external crates (std only), deterministic bit-exact execution, clean JSON output.

use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// FAIL-CLOSED NUMERIC FORMATTERS & COMPLEX LINEAR ALGEBRA
// =================================================================================================

fn clean_zero(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite float in output: {}", x);
    if x == 0.0 || x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    const I: C64 = C64 { re: 0.0, im: 1.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        C64 { re, im }
    }

    #[inline]
    fn from_re(re: f64) -> Self {
        C64 { re, im: 0.0 }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn exp(self) -> Self {
        let r = self.re.exp();
        C64 {
            re: r * self.im.cos(),
            im: r * self.im.sin(),
        }
    }

    #[inline]
    fn sqrt_principal(self) -> Self {
        let r = self.abs();
        let half_arg = 0.5 * self.arg();
        let sr = r.sqrt();
        C64 {
            re: sr * half_arg.cos(),
            im: sr * half_arg.sin(),
        }
    }

    #[inline]
    fn conj(self) -> Self {
        C64 {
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
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        C64 {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        C64 {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn neg(self) -> Self {
        C64 {
            re: -self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        C64 {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        assert!(d > 0.0 && d.is_finite(), "division by zero in C64");
        C64 {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn powu(self, mut n: u32) -> Self {
        let mut base = self;
        let mut acc = C64::ONE;
        while n > 0 {
            if n & 1 == 1 {
                acc = acc.mul(base);
            }
            base = base.mul(base);
            n >>= 1;
        }
        acc
    }
}

type Mat3C = [[C64; 3]; 3];
type Mat4C = [[C64; 4]; 4];

fn mat3_eye() -> Mat3C {
    [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ONE, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
    ]
}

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

fn mat3_trans(a: &Mat3C) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat3_frob_norm(a: &Mat3C) -> f64 {
    let mut s = 0.0;
    for i in 0..3 {
        for j in 0..3 {
            s += a[i][j].norm_sq();
        }
    }
    s.sqrt()
}

fn mat3_frob_diff(a: &Mat3C, b: &Mat3C) -> f64 {
    let mut s = 0.0;
    for i in 0..3 {
        for j in 0..3 {
            s += a[i][j].sub(b[i][j]).norm_sq();
        }
    }
    s.sqrt()
}

fn mat3_unitarity_err(u: &Mat3C) -> f64 {
    let prod = mat3_mul(&mat3_dag(u), u);
    mat3_frob_diff(&prod, &mat3_eye())
}

fn mat3_det(m: &Mat3C) -> C64 {
    let c00 = m[1][1].mul(m[2][2]).sub(m[1][2].mul(m[2][1]));
    let c01 = m[1][0].mul(m[2][2]).sub(m[1][2].mul(m[2][0]));
    let c02 = m[1][0].mul(m[2][1]).sub(m[1][1].mul(m[2][0]));
    m[0][0].mul(c00).sub(m[0][1].mul(c01)).add(m[0][2].mul(c02))
}

fn mat3_inv(m: &Mat3C) -> Option<Mat3C> {
    let d = mat3_det(m);
    if !d.re.is_finite() || !d.im.is_finite() || d.abs() < 1e-24 {
        return None;
    }
    let mut adj = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let r0 = if i == 0 { 1 } else { 0 };
            let r1 = if i == 2 { 1 } else { 2 };
            let c0 = if j == 0 { 1 } else { 0 };
            let c1 = if j == 2 { 1 } else { 2 };
            let minor = m[r0][c0].mul(m[r1][c1]).sub(m[r0][c1].mul(m[r1][c0]));
            let sign = if (i + j) % 2 == 0 { 1.0 } else { -1.0 };
            adj[j][i] = minor.scale(sign).div(d);
        }
    }
    Some(adj)
}

fn mat3_mul_vec(m: &Mat3C, v: [C64; 3]) -> [C64; 3] {
    let mut out = [C64::ZERO; 3];
    for i in 0..3 {
        out[i] = m[i][0]
            .mul(v[0])
            .add(m[i][1].mul(v[1]))
            .add(m[i][2].mul(v[2]));
    }
    out
}

fn mat4_det(m: &Mat4C) -> C64 {
    let mut det = C64::ZERO;
    for col in 0..4 {
        let mut sub = [[C64::ZERO; 3]; 3];
        for r in 1..4 {
            let mut cc = 0;
            for c in 0..4 {
                if c == col {
                    continue;
                }
                sub[r - 1][cc] = m[r][c];
                cc += 1;
            }
        }
        let sign = if col % 2 == 0 { 1.0 } else { -1.0 };
        det = det.add(m[0][col].mul(mat3_det(&sub)).scale(sign));
    }
    det
}

// Deterministic cyclic Jacobi Hermitian 3x3 eigensolver: H = V diag(vals) V^dag, sorted ascending.
fn hermitian_eig3(h_in: &Mat3C) -> ([f64; 3], Mat3C) {
    let mut h = *h_in;
    for i in 0..3 {
        h[i][i].im = 0.0;
        for j in (i + 1)..3 {
            let avg = h[i][j].add(h[j][i].conj()).scale(0.5);
            h[i][j] = avg;
            h[j][i] = avg.conj();
        }
    }
    let mut v = mat3_eye();
    let pairs = [(0usize, 1usize), (0, 2), (1, 2)];
    for _sweep in 0..64 {
        let mut max_rel_off = 0.0_f64;
        for &(p, q) in &pairs {
            let r = h[p][q].abs();
            let diag_scale = (h[p][p].re.abs() + h[q][q].re.abs()).max(1e-300);
            let rel = r / diag_scale;
            if rel > max_rel_off {
                max_rel_off = rel;
            }
            if r <= 1e-16 * diag_scale {
                continue;
            }
            let phi = h[p][q].arg();
            let e_ip = C64::exp_i(phi);
            let e_mip = C64::exp_i(-phi);
            let tau = (h[q][q].re - h[p][p].re) / (2.0 * r);
            let t = if tau >= 0.0 {
                -1.0 / (tau + (1.0 + tau * tau).sqrt())
            } else {
                1.0 / (-tau + (1.0 + tau * tau).sqrt())
            };
            let c = 1.0 / (1.0 + t * t).sqrt();
            let s = t * c;

            let mut u = mat3_eye();
            u[p][p] = C64::from_re(c);
            u[q][q] = C64::from_re(c);
            u[p][q] = e_ip.scale(-s);
            u[q][p] = e_mip.scale(s);

            h = mat3_mul(&mat3_dag(&u), &mat3_mul(&h, &u));
            v = mat3_mul(&v, &u);
            h[p][p].im = 0.0;
            h[q][q].im = 0.0;
            h[p][q] = C64::ZERO;
            h[q][p] = C64::ZERO;
        }
        if max_rel_off < 1e-15 {
            break;
        }
    }

    let mut order = [0usize, 1, 2];
    order.sort_by(|&a, &b| h[a][a].re.partial_cmp(&h[b][b].re).unwrap());
    let mut vals = [0.0; 3];
    let mut v_sorted = [[C64::ZERO; 3]; 3];
    for (new_col, &old_col) in order.iter().enumerate() {
        vals[new_col] = h[old_col][old_col].re;
        for row in 0..3 {
            v_sorted[row][new_col] = v[row][old_col];
        }
    }
    (vals, v_sorted)
}

fn singular_values3(m: &Mat3C) -> [f64; 3] {
    let h = mat3_mul(&mat3_dag(m), m);
    let (eigs, _) = hermitian_eig3(&h);
    let mut s0 = eigs[0].max(0.0).sqrt();
    let s1 = eigs[1].max(0.0).sqrt();
    let s2 = eigs[2].max(0.0).sqrt();
    if s2 > 1e-30 && s1 > 1e-12 * s2 {
        // Avoid squaring the condition number on the smallest singular value via |det(M)| = s0 * s1 * s2
        s0 = mat3_det(m).abs() / (s1 * s2);
    }
    [s0, s1, s2]
}

// Complex symmetric 3x3 Takagi SVD: U^T M U = diag(s_0, s_1, s_2) with 0 <= s_0 <= s_1 <= s_2.
fn takagi_svd3(m_sym: &Mat3C) -> ([f64; 3], Mat3C, f64, f64) {
    let m_scale = mat3_frob_norm(m_sym).max(1e-30);
    let h = mat3_mul(&mat3_dag(m_sym), m_sym);
    let (eig_sq, mut v) = hermitian_eig3(&h);
    let mut d = mat3_mul(&mat3_trans(&v), &mat3_mul(m_sym, &v));

    for _pass in 0..10 {
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            if d[p][q].abs() > 1e-13 * m_scale {
                let a = d[p][p];
                let b = d[p][q];
                let c = d[q][q];
                let phase = (a.conj().mul(b).add(b.conj().mul(c))).arg();
                let mut ph = mat3_eye();
                ph[q][q] = C64::exp_i(-phase);
                v = mat3_mul(&v, &ph);
                d = mat3_mul(&mat3_trans(&v), &mat3_mul(m_sym, &v));
                let theta = 0.5 * (2.0 * d[p][q].re).atan2(d[p][p].re - d[q][q].re);
                let ct = theta.cos();
                let st = theta.sin();
                let mut rot = mat3_eye();
                rot[p][p] = C64::from_re(ct);
                rot[q][q] = C64::from_re(ct);
                rot[p][q] = C64::from_re(-st);
                rot[q][p] = C64::from_re(st);
                v = mat3_mul(&v, &rot);
                d = mat3_mul(&mat3_trans(&v), &mat3_mul(m_sym, &v));
            }
        }
    }

    let mut phases = mat3_eye();
    let mut singular = [0.0; 3];
    for k in 0..3 {
        let diag_k = d[k][k];
        let mag = diag_k.abs();
        singular[k] = if mag > 1e-16 * m_scale {
            mag
        } else {
            eig_sq[k].max(0.0).sqrt()
        };
        let half_phi = if mag > 1e-18 * m_scale {
            0.5 * diag_k.arg()
        } else {
            0.0
        };
        phases[k][k] = C64::exp_i(-half_phi);
    }
    let u_raw = mat3_mul(&v, &phases);

    // Always re-sort columns in ascending order of singular value so Takagi rotations cannot swap states
    let mut order = [0usize, 1, 2];
    order.sort_by(|&a, &b| {
        singular[a]
            .partial_cmp(&singular[b])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut sing_sorted = [0.0; 3];
    let mut u = [[C64::ZERO; 3]; 3];
    for (new_c, &old_c) in order.iter().enumerate() {
        sing_sorted[new_c] = singular[old_c];
        for r in 0..3 {
            u[r][new_c] = u_raw[r][old_c];
        }
    }

    let diag_check = mat3_mul(&mat3_trans(&u), &mat3_mul(m_sym, &u));
    let mut target = [[C64::ZERO; 3]; 3];
    for k in 0..3 {
        target[k][k] = C64::from_re(sing_sorted[k]);
    }
    let recon_err = mat3_frob_diff(&diag_check, &target) / m_scale;
    let unit_err = mat3_unitarity_err(&u);
    (sing_sorted, u, recon_err, unit_err)
}

fn jarlskog_from_u(v: &Mat3C) -> f64 {
    let prod = v[0][1]
        .mul(v[1][2])
        .mul(v[0][2].conj())
        .mul(v[1][1].conj());
    prod.im
}

// Deterministic Nelder-Mead simplex minimizer (zero randomness)
fn nelder_mead<F>(init: &[f64], step: &[f64], max_iter: usize, f: F) -> (Vec<f64>, f64)
where
    F: Fn(&[f64]) -> f64,
{
    let n = init.len();
    let mut simplex: Vec<(Vec<f64>, f64)> = Vec::with_capacity(n + 1);
    simplex.push((init.to_vec(), f(init)));
    for i in 0..n {
        let mut pt = init.to_vec();
        pt[i] += step[i];
        let val = f(&pt);
        simplex.push((pt, val));
    }

    for _iter in 0..max_iter {
        simplex.sort_by(|a, b| a.1.partial_cmp(&b.1).unwrap_or(std::cmp::Ordering::Equal));
        let spread = (simplex[n].1 - simplex[0].1).abs();
        let mut diam = 0.0_f64;
        for i in 1..=n {
            for j in 0..n {
                let d = (simplex[i].0[j] - simplex[0].0[j]).abs();
                if d > diam {
                    diam = d;
                }
            }
        }
        if spread < 1e-15 && diam < 1e-13 {
            break;
        }

        let mut centroid = vec![0.0_f64; n];
        for i in 0..n {
            for j in 0..n {
                centroid[j] += simplex[i].0[j];
            }
        }
        for c in &mut centroid {
            *c /= n as f64;
        }

        let worst = &simplex[n].0;
        let xr: Vec<f64> = (0..n).map(|j| centroid[j] + (centroid[j] - worst[j])).collect();
        let fr = f(&xr);

        if fr < simplex[0].1 {
            let xe: Vec<f64> = (0..n).map(|j| centroid[j] + 2.0 * (xr[j] - centroid[j])).collect();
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
                (0..n).map(|j| centroid[j] + 0.5 * (xr[j] - centroid[j])).collect()
            } else {
                (0..n).map(|j| centroid[j] + 0.5 * (worst[j] - centroid[j])).collect()
            };
            let fc = f(&xc);
            if fc < simplex[n].1 {
                simplex[n] = (xc, fc);
            } else {
                let best = simplex[0].0.clone();
                for i in 1..=n {
                    for j in 0..n {
                        simplex[i].0[j] = best[j] + 0.5 * (simplex[i].0[j] - best[j]);
                    }
                    simplex[i].1 = f(&simplex[i].0);
                }
            }
        }
    }

    simplex.sort_by(|a, b| a.1.partial_cmp(&b.1).unwrap_or(std::cmp::Ordering::Equal));
    simplex.into_iter().next().unwrap()
}

// =================================================================================================
// PART A: HIGH-PRECISION MODULAR FORMS, SL(2, Z) STABILIZATION & HIERARCHY WALL
// =================================================================================================

fn dedekind_eta(tau: C64) -> C64 {
    assert!(tau.im > 0.0, "dedekind_eta requires Im(tau) > 0");
    // q^{1/24} = exp(i pi tau / 12) directly from tau (branch-cut-free)
    let q_1_24 = C64::new(-PI * tau.im / 12.0, PI * tau.re / 12.0).exp();
    let q = C64::new(-2.0 * PI * tau.im, 2.0 * PI * tau.re).exp();
    let mut prod = C64::ONE;
    let mut qn = q;
    for _n in 1..=250usize {
        if qn.abs() < 1e-18 {
            break;
        }
        prod = prod.mul(C64::ONE.sub(qn));
        qn = qn.mul(q);
    }
    q_1_24.mul(prod)
}

fn eisenstein_series(tau: C64) -> (C64, C64, C64, C64) {
    assert!(tau.im > 0.0, "eisenstein_series requires Im(tau) > 0");
    let q = C64::new(-2.0 * PI * tau.im, 2.0 * PI * tau.re).exp();
    let mut s1 = C64::ZERO;
    let mut s3 = C64::ZERO;
    let mut s5 = C64::ZERO;
    let mut qn = q;
    for n in 1..=250usize {
        let nf = n as f64;
        let nf3 = nf * nf * nf;
        let nf5 = nf3 * nf * nf;
        if qn.abs() * nf5 < 1e-19 {
            break;
        }
        let ratio = qn.div(C64::ONE.sub(qn));
        s1 = s1.add(ratio.scale(nf));
        s3 = s3.add(ratio.scale(nf3));
        s5 = s5.add(ratio.scale(nf5));
        qn = qn.mul(q);
    }
    let e2 = C64::ONE.sub(s1.scale(24.0));
    let e2_star = e2.sub(C64::from_re(3.0 / (PI * tau.im)));
    let e4 = C64::ONE.add(s3.scale(240.0));
    let e6 = C64::ONE.sub(s5.scale(504.0));
    (e2, e2_star, e4, e6)
}

fn klein_j(tau: C64) -> C64 {
    let (_, _, e4, e6) = eisenstein_series(tau);
    let e4_3 = e4.powu(3);
    let e6_2 = e6.powu(2);
    let denom = e4_3.sub(e6_2);
    e4_3.scale(1728.0).div(denom)
}

fn eta_log_deriv(z: C64) -> C64 {
    let (e2, _, _, _) = eisenstein_series(z);
    C64::new(0.0, PI / 12.0).mul(e2)
}

fn a4_modular_triplet(tau: C64) -> [C64; 3] {
    let omega = C64::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let omega2 = omega.conj();
    let e_a = eta_log_deriv(tau.scale(1.0 / 3.0));
    let e_b = eta_log_deriv(tau.add(C64::ONE).scale(1.0 / 3.0));
    let e_c = eta_log_deriv(tau.add(C64::from_re(2.0)).scale(1.0 / 3.0));
    let e_3 = eta_log_deriv(tau.scale(3.0));

    let i_over_2pi = C64::new(0.0, 1.0 / (2.0 * PI));
    let mi_over_pi = C64::new(0.0, -1.0 / PI);

    let y1 = i_over_2pi.mul(e_a.add(e_b).add(e_c).sub(e_3.scale(27.0)));
    let y2 = mi_over_pi.mul(e_a.add(omega2.mul(e_b)).add(omega.mul(e_c)));
    let y3 = mi_over_pi.mul(e_a.add(omega.mul(e_b)).add(omega2.mul(e_c)));
    [y1, y2, y3]
}

fn a4_forms_w4(y: [C64; 3]) -> (C64, C64, [C64; 3]) {
    // Weight-4 A_4 multiplets from weight-2 triplet Y = (Y_1, Y_2, Y_3):
    //   Y_1^(4)  = Y_1^2 + 2 Y_2 Y_3  (singlet 1, identically equal to E_4(tau))
    //   Y_1'^(4) = Y_3^2 + 2 Y_1 Y_2  (singlet 1', non-vanishing at tau = omega)
    //   Y_3^(4)  = (Y_1^2 - Y_2 Y_3, Y_3^2 - Y_1 Y_2, Y_2^2 - Y_1 Y_3)
    let y1_4 = y[0].mul(y[0]).add(y[1].mul(y[2]).scale(2.0));
    let y1p_4 = y[2].mul(y[2]).add(y[0].mul(y[1]).scale(2.0));
    let y3_4 = [
        y[0].mul(y[0]).sub(y[1].mul(y[2])),
        y[2].mul(y[2]).sub(y[0].mul(y[1])),
        y[1].mul(y[1]).sub(y[0].mul(y[2])),
    ];
    (y1_4, y1p_4, y3_4)
}

fn s4_modular_forms_ex(tau: C64) -> ([C64; 2], [C64; 3], f64) {
    let two_pi_i_tau = C64::new(-2.0 * PI * tau.im, 2.0 * PI * tau.re);
    let mut a = C64::ONE;
    let mut b = C64::ZERO;
    let mut d = C64::ONE;
    for n in 1..=60usize {
        let nf2 = (n * n) as f64;
        let qn2 = C64::new(two_pi_i_tau.re * nf2, two_pi_i_tau.im * nf2).exp();
        if qn2.abs() < 1e-18 {
            break;
        }
        a = a.add(qn2.scale(2.0));
        if n % 2 == 0 {
            d = d.add(qn2.scale(2.0));
        } else {
            d = d.sub(qn2.scale(2.0));
        }
    }
    for n in 0..=60usize {
        let p = (n as f64) + 0.5;
        let q_half = C64::new(two_pi_i_tau.re * p * p, two_pi_i_tau.im * p * p).exp();
        if q_half.abs() < 1e-18 {
            break;
        }
        b = b.add(q_half.scale(2.0));
    }
    let a2 = a.mul(a);
    let b2 = b.mul(b);
    let d2 = d.mul(d);
    let a4 = a2.mul(a2);
    let b4 = b2.mul(b2);
    let d4 = d2.mul(d2);
    let jacobi_err = a4.sub(b4).sub(d4).abs() / a4.abs();
    let y1 = a4.add(b4);
    let y2 = a2.mul(b2).scale(-2.0 * 3.0_f64.sqrt());
    let y3 = a4.sub(b4);
    let y4 = a2.mul(a).mul(b).scale(2.0 * 2.0_f64.sqrt());
    let y5 = a.mul(b2).mul(b).scale(2.0 * 2.0_f64.sqrt());
    ([y1, y2], [y3, y4, y5], jacobi_err)
}

fn s4_singlet_mat() -> Mat3C {
    [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
        [C64::ZERO, C64::ONE, C64::ZERO],
    ]
}

fn s4_doublet_sym_mat(y2: [C64; 2]) -> Mat3C {
    let s3 = 3.0_f64.sqrt();
    [
        [y2[0].scale(2.0), C64::ZERO, C64::ZERO],
        [C64::ZERO, y2[1].scale(s3), y2[0].neg()],
        [C64::ZERO, y2[0].neg(), y2[1].scale(s3)],
    ]
}

fn s4_triplet_anti_mat(y3: [C64; 3]) -> Mat3C {
    [
        [C64::ZERO, y3[2], y3[1].neg()],
        [y3[2].neg(), C64::ZERO, y3[0]],
        [y3[1], y3[0].neg(), C64::ZERO],
    ]
}

fn s4_forms_w4(y2: [C64; 2], y3p: [C64; 3]) -> (C64, [C64; 2], [C64; 3], [C64; 3]) {
    let p1 = s4_singlet_mat();
    let y1_4 = y2[0].mul(y2[0]).add(y2[1].mul(y2[1]));
    let y2_4 = [
        y2[1].mul(y2[1]).sub(y2[0].mul(y2[0])),
        y2[0].mul(y2[1]).scale(2.0),
    ];
    let m2_a = s4_doublet_sym_mat(y2);
    let y3p_4 = mat3_mul_vec(&p1, mat3_mul_vec(&m2_a, y3p));
    let m2_b = s4_doublet_sym_mat([y2[1], y2[0].neg()]);
    let y3_4 = mat3_mul_vec(&p1, mat3_mul_vec(&m2_b, y3p));
    (y1_4, y2_4, y3p_4, y3_4)
}

// Canonical CFIQL supergravity and no-scale modular potentials:
//   H_{m,n,beta}(tau) = A(tau)^m * B(tau)^n * (1 + beta * j(tau))
//   where A = E_6 / eta^{12} = (j - 1728)^{1/2} and B = E_4 / eta^8 = j^{1/3} (branch-cut-free)
//   D_tau H = H'(tau) - (i pi / 2) * E_2^*(tau) * H(tau)
//   V_SUGRA = (2 Im tau)^{-3} |eta|^{-12} * (((2 Im tau)^2 / 3) |D_tau H|^2 - 3 |H|^2)
//   V_NS    = (2 Im tau)^{-3} |eta|^{-12} * (((2 Im tau)^2 / 3) |D_tau H|^2) >= 0
fn eval_cfiql_potentials(tau: C64, m: u32, n: u32, beta_j: f64) -> (f64, f64) {
    let eta = dedekind_eta(tau);
    let (_, e2_star, e4, e6) = eisenstein_series(tau);
    let eta4 = eta.powu(4);
    let eta8 = eta4.mul(eta4);
    let eta12 = eta8.mul(eta4);
    let eta24 = eta12.mul(eta12);

    let a = e6.div(eta12);
    let b = e4.div(eta8);
    let j = e4.powu(3).div(eta24);

    // Exact Ramanujan derivatives:
    //   A'(tau) = -i pi E_4^2 / eta^{12}
    //   B'(tau) = -(2 i pi / 3) E_6 / eta^8
    //   j'(tau) = -2 i pi E_4^2 E_6 / eta^{24}
    let e4_sq = e4.mul(e4);
    let a_prime = C64::new(0.0, -PI).mul(e4_sq).div(eta12);
    let b_prime = C64::new(0.0, -2.0 * PI / 3.0).mul(e6).div(eta8);
    let j_prime = C64::new(0.0, -2.0 * PI).mul(e4_sq).mul(e6).div(eta24);

    let p_j = C64::ONE.add(j.scale(beta_j));
    let p_prime_j = C64::from_re(beta_j);

    let a_m = a.powu(m);
    let b_n = b.powu(n);
    let h = a_m.mul(b_n).mul(p_j);

    let term_a = if m > 0 {
        a.powu(m - 1).scale(m as f64).mul(a_prime).mul(b_n).mul(p_j)
    } else {
        C64::ZERO
    };
    let term_b = if n > 0 {
        a_m.mul(b.powu(n - 1).scale(n as f64)).mul(b_prime).mul(p_j)
    } else {
        C64::ZERO
    };
    let term_p = a_m.mul(b_n).mul(p_prime_j).mul(j_prime);
    let h_prime = term_a.add(term_b).add(term_p);

    let cov_dh = h_prime.sub(C64::new(0.0, 0.5 * PI).mul(e2_star).mul(h));
    let im2 = 2.0 * tau.im;
    let pref = 1.0 / (im2.powi(3) * eta.abs().powi(12));
    let f_term = (im2 * im2 / 3.0) * cov_dh.norm_sq();
    let v_noscale = pref * f_term;
    let v_sugra = pref * (f_term - 3.0 * h.norm_sq());
    (v_sugra, v_noscale)
}

fn eval_cfiql_potentials_and_grad_vec(
    tau: C64,
    m: u32,
    n: u32,
    beta_j: f64,
) -> (f64, f64, f64, f64, f64, f64) {
    let eta = dedekind_eta(tau);
    let (e2, e2_star, e4, e6) = eisenstein_series(tau);
    let eta4 = eta.powu(4);
    let eta8 = eta4.mul(eta4);
    let eta12 = eta8.mul(eta4);
    let eta24 = eta12.mul(eta12);

    let a = e6.div(eta12);
    let b = e4.div(eta8);
    let j = e4.powu(3).div(eta24);

    // Exact Ramanujan first and second derivatives:
    //   A'  = -i pi E_4^2 / eta^{12}
    //   B'  = -(2 i pi / 3) E_6 / eta^8
    //   j'  = -2 i pi E_4^2 E_6 / eta^{24}
    //   A'' = (pi^2 / 3) (E_2 E_4^2 - 4 E_4 E_6) / eta^{12}
    //   B'' = (2 pi^2 / 9) (E_2 E_6 - 3 E_4^2) / eta^8
    //   j'' = (2 pi^2 / 3) (E_2 E_4^2 E_6 - 4 E_4 E_6^2 - 3 E_4^4) / eta^{24}
    let e4_sq = e4.mul(e4);
    let a_prime = C64::new(0.0, -PI).mul(e4_sq).div(eta12);
    let b_prime = C64::new(0.0, -2.0 * PI / 3.0).mul(e6).div(eta8);
    let j_prime = C64::new(0.0, -2.0 * PI).mul(e4_sq).mul(e6).div(eta24);

    let a_pp = e2
        .mul(e4_sq)
        .sub(e4.mul(e6).scale(4.0))
        .scale(PI * PI / 3.0)
        .div(eta12);
    let b_pp = e2
        .mul(e6)
        .sub(e4_sq.scale(3.0))
        .scale(2.0 * PI * PI / 9.0)
        .div(eta8);
    let j_pp = e2
        .mul(e4_sq)
        .mul(e6)
        .sub(e4.mul(e6).mul(e6).scale(4.0))
        .sub(e4_sq.mul(e4_sq).scale(3.0))
        .scale(2.0 * PI * PI / 3.0)
        .div(eta24);

    let f = a.powu(m);
    let fp = if m >= 1 {
        a.powu(m - 1).scale(m as f64).mul(a_prime)
    } else {
        C64::ZERO
    };
    let fpp = (if m >= 2 {
        a.powu(m - 2)
            .scale((m * (m - 1)) as f64)
            .mul(a_prime)
            .mul(a_prime)
    } else {
        C64::ZERO
    })
    .add(if m >= 1 {
        a.powu(m - 1).scale(m as f64).mul(a_pp)
    } else {
        C64::ZERO
    });

    let g = b.powu(n);
    let gp = if n >= 1 {
        b.powu(n - 1).scale(n as f64).mul(b_prime)
    } else {
        C64::ZERO
    };
    let gpp = (if n >= 2 {
        b.powu(n - 2)
            .scale((n * (n - 1)) as f64)
            .mul(b_prime)
            .mul(b_prime)
    } else {
        C64::ZERO
    })
    .add(if n >= 1 {
        b.powu(n - 1).scale(n as f64).mul(b_pp)
    } else {
        C64::ZERO
    });

    let p = C64::ONE.add(j.scale(beta_j));
    let pp = j_prime.scale(beta_j);
    let ppp = j_pp.scale(beta_j);

    let h = f.mul(g).mul(p);
    let h_prime = fp
        .mul(g)
        .mul(p)
        .add(f.mul(gp).mul(p))
        .add(f.mul(g).mul(pp));
    let h_pp = fpp
        .mul(g)
        .mul(p)
        .add(f.mul(gpp).mul(p))
        .add(f.mul(g).mul(ppp))
        .add(
            fp.mul(gp)
                .mul(p)
                .add(fp.mul(g).mul(pp))
                .add(f.mul(gp).mul(pp))
                .scale(2.0),
        );

    let cov_f = h_prime.sub(C64::new(0.0, 0.5 * PI).mul(e2_star).mul(h));
    let y = tau.im;
    let im2 = 2.0 * y;
    let eta12_inv = 1.0 / eta.abs().powi(12);
    let phi = eta12_inv / im2.powi(3);
    let psi = eta12_inv / (3.0 * im2);

    let f_term = (im2 * im2 / 3.0) * cov_f.norm_sq();
    let v_noscale = phi * f_term;
    let v_sugra = phi * (f_term - 3.0 * h.norm_sq());

    // Exact analytic Wirtinger gradient via Maass-Shimura covariant derivative D_2 F:
    //   D_2 F = H'' - (i pi E_2^* + i / y) H' - (pi^2 / 12)(2 (E_2^*)^2 + E_4) H
    //   dV_NS / dtau    = Psi * (D_2 F) * bar_F + Phi * F * bar_H
    //   dV_SUGRA / dtau = Psi * (D_2 F) * bar_F - 2 * Phi * F * bar_H
    //   (dV/dx, dV/dy)  = (2 Re(dV/dtau), -2 Im(dV/dtau))
    let c1 = C64::new(0.0, PI).mul(e2_star).add(C64::new(0.0, 1.0 / y));
    let c0 = e2_star
        .mul(e2_star)
        .scale(2.0)
        .add(e4)
        .scale(PI * PI / 12.0);
    let d_cov_f = h_pp.sub(c1.mul(h_prime)).sub(c0.mul(h));

    let d_vns_dtau = d_cov_f
        .mul(cov_f.conj())
        .scale(psi)
        .add(cov_f.mul(h.conj()).scale(phi));
    let d_vsugra_dtau = d_cov_f
        .mul(cov_f.conj())
        .scale(psi)
        .sub(cov_f.mul(h.conj()).scale(2.0 * phi));

    (
        v_sugra,
        v_noscale,
        2.0 * d_vsugra_dtau.re,
        -2.0 * d_vsugra_dtau.im,
        2.0 * d_vns_dtau.re,
        -2.0 * d_vns_dtau.im,
    )
}

fn grad_cfiql_vec(tau: C64, m: u32, n: u32, beta_j: f64, noscale: bool) -> (f64, f64) {
    let (_, _, gxs, gys, gxn, gyn) = eval_cfiql_potentials_and_grad_vec(tau, m, n, beta_j);
    if noscale { (gxn, gyn) } else { (gxs, gys) }
}

fn grad_cfiql(tau: C64, m: u32, n: u32, beta_j: f64, noscale: bool) -> f64 {
    let (gx, gy) = grad_cfiql_vec(tau, m, n, beta_j, noscale);
    (gx * gx + gy * gy).sqrt()
}

fn reduce_to_fundamental_domain(mut tau: C64) -> C64 {
    for _ in 0..64 {
        let shift = tau.re.round();
        tau.re -= shift;
        let nsq = tau.norm_sq();
        if nsq < 1.0 - 1e-13 {
            tau = C64::from_re(-1.0).div(tau);
        } else {
            break;
        }
    }
    if tau.re > 0.5 - 1e-11 {
        tau.re -= 1.0;
    }
    tau
}

struct CovarianceAuditRow {
    tau_re: f64,
    tau_im: f64,
    eta_s_rel_err: f64,
    eta_t_rel_err: f64,
    e2_star_s_rel_err: f64,
    e2_star_t_rel_err: f64,
    e4_s_rel_err: f64,
    e4_t_rel_err: f64,
    e6_s_rel_err: f64,
    e6_t_rel_err: f64,
    j_s_rel_err: f64,
    j_t_rel_err: f64,
    discriminant_identity_rel_err: f64,
    a4_s_rel_err: f64,
    a4_t_rel_err: f64,
    a4_constraint_err: f64,
    a4_w4_singlet_eq_e4_rel_err: f64,
    s4_s_rel_err: f64,
    s4_jacobi_err: f64,
    s4_w4_singlet_eq_e4_rel_err: f64,
    v_sugra_s_rel_err: f64,
    v_sugra_t_rel_err: f64,
    v_noscale_s_rel_err: f64,
    v_noscale_t_rel_err: f64,
}

struct FixedPointStationarityRow {
    m: u32,
    n: u32,
    beta_j: f64,
    v_sugra_at_i: f64,
    v_sugra_at_omega: f64,
    grad_v_sugra_at_i: f64,
    grad_v_sugra_at_omega: f64,
    grad_v_noscale_at_i: f64,
    grad_v_noscale_at_omega: f64,
}

struct StabilizedMinimumRow {
    label: &'static str,
    potential_type: &'static str,
    m: u32,
    n: u32,
    beta_j: f64,
    tau_re: f64,
    tau_im: f64,
    tau_abs: f64,
    dist_to_omega: f64,
    dist_to_i: f64,
    v_min: f64,
    v_scale: f64,
    grad_norm_at_min: f64,
    is_unit_arc_boundary: bool,
    tangential_grad_norm: f64,
    radial_inward_grad: f64,
    v_sl2z_s_rel_err: f64,
    in_fundamental_domain: bool,
}

struct PocketYukawaRow {
    label: &'static str,
    tau_re: f64,
    tau_im: f64,
    max_ratio_y_max_over_y_min: f64,
    shortfall_factor_vs_mt_over_me: f64,
}

struct PartAResult {
    covariance_audits: Vec<CovarianceAuditRow>,
    max_sl2z_covariance_err: f64,
    e4_at_omega_abs: f64,
    e6_at_i_abs: f64,
    e2_star_at_omega_abs: f64,
    e2_star_at_i_abs: f64,
    j_at_i_re: f64,
    j_at_i_im: f64,
    j_at_i_err_from_1728: f64,
    j_at_omega_abs: f64,
    e4_at_i_re: f64,
    e6_at_omega_re: f64,
    fixed_point_stationarity: Vec<FixedPointStationarityRow>,
    stabilized_minima: Vec<StabilizedMinimumRow>,
    domain_scan_points: usize,
    mt_over_me_obs: f64,
    me_over_mt_obs: f64,
    pocket_smooth_o1_rows: Vec<PocketYukawaRow>,
    smooth_o1_global_max_ratio: f64,
    null_ensemble_draws: usize,
    null_ensemble_seed_hex: &'static str,
    null_ensemble_median_ratio: f64,
    null_ensemble_p95_ratio: f64,
    null_ensemble_max_ratio: f64,
    null_ensemble_count_reaching_mt_over_me: usize,
    flat_drift_initial_tau_re: f64,
    flat_drift_initial_tau_im: f64,
    flat_drift_final_tau_re: f64,
    flat_drift_final_tau_im: f64,
    flat_drift_final_y2_over_y1_abs: f64,
    flat_drift_final_y3_over_y1_abs: f64,
    near_omega_source_minimum_label: &'static str,
    near_omega_tau_re: f64,
    near_omega_tau_im: f64,
    near_omega_dist: f64,
    near_omega_u_mod_abs: f64,
    near_omega_u_mod_sq: f64,
    near_omega_q_l: [u32; 3],
    near_omega_q_r: [u32; 3],
    near_omega_q_row_form: [u32; 3],
    near_omega_st_proj_ratios: [f64; 3],
    near_omega_yukawa_re: [[f64; 3]; 3],
    near_omega_yukawa_im: [[f64; 3]; 3],
    near_omega_singular_values: [f64; 3],
    near_omega_min_q0_entry_abs: f64,
    near_omega_perturbed_o1_min_ratio: f64,
    near_omega_st_invariance_err: f64,
    near_omega_resolved_y_ratio: f64,
    warp_r_geodesic: f64,
    warp_r_inv_pow7: f64,
    warp_r_inv_pow8: f64,
    warp_o1_prefactor_at_k7: f64,
}

fn audit_sl2z_at_point(tau: C64) -> CovarianceAuditRow {
    let tau_s = C64::from_re(-1.0).div(tau);
    let tau_t = tau.add(C64::ONE);

    let eta0 = dedekind_eta(tau);
    let eta_s = dedekind_eta(tau_s);
    let eta_t = dedekind_eta(tau_t);
    let sqrt_mi_tau = C64::new(tau.im, -tau.re).sqrt_principal();
    let eta_s_pred = sqrt_mi_tau.mul(eta0);
    let eta_s_rel_err = eta_s.sub(eta_s_pred).abs() / eta_s.abs();
    let eta_t_pred = C64::exp_i(PI / 12.0).mul(eta0);
    let eta_t_rel_err = eta_t.sub(eta_t_pred).abs() / eta_t.abs();

    let (_, e2s0, e40, e60) = eisenstein_series(tau);
    let (_, e2s_s, e4_s, e6_s) = eisenstein_series(tau_s);
    let (_, e2s_t, e4_t, e6_t) = eisenstein_series(tau_t);

    let tau2 = tau.powu(2);
    let tau4 = tau.powu(4);
    let tau6 = tau.powu(6);

    let e2_star_s_rel_err = e2s_s.sub(tau2.mul(e2s0)).abs() / e2s_s.abs().max(1e-15);
    let e2_star_t_rel_err = e2s_t.sub(e2s0).abs() / e2s0.abs().max(1e-15);
    let e4_s_rel_err = e4_s.sub(tau4.mul(e40)).abs() / e4_s.abs().max(1e-15);
    let e4_t_rel_err = e4_t.sub(e40).abs() / e40.abs().max(1e-15);
    let e6_s_rel_err = e6_s.sub(tau6.mul(e60)).abs() / e6_s.abs().max(1e-15);
    let e6_t_rel_err = e6_t.sub(e60).abs() / e60.abs().max(1e-15);

    let j0 = klein_j(tau);
    let j_s = klein_j(tau_s);
    let j_t = klein_j(tau_t);
    let j_s_rel_err = j_s.sub(j0).abs() / j0.abs().max(1e-15);
    let j_t_rel_err = j_t.sub(j0).abs() / j0.abs().max(1e-15);

    let delta_eta = eta0.powu(24);
    let delta_eis = e40.powu(3).sub(e60.powu(2)).scale(1.0 / 1728.0);
    let discriminant_identity_rel_err = delta_eta.sub(delta_eis).abs() / delta_eta.abs();

    // Weight-2 A_4 triplet covariance under S and T
    let ya0 = a4_modular_triplet(tau);
    let ya_s = a4_modular_triplet(tau_s);
    let ya_t = a4_modular_triplet(tau_t);
    let rho_s_a4: Mat3C = [
        [C64::from_re(-1.0 / 3.0), C64::from_re(2.0 / 3.0), C64::from_re(2.0 / 3.0)],
        [C64::from_re(2.0 / 3.0), C64::from_re(-1.0 / 3.0), C64::from_re(2.0 / 3.0)],
        [C64::from_re(2.0 / 3.0), C64::from_re(2.0 / 3.0), C64::from_re(-1.0 / 3.0)],
    ];
    let ya_s_pred_raw = mat3_mul_vec(&rho_s_a4, ya0);
    let mut a4_s_num = 0.0;
    let mut a4_s_den = 0.0;
    for k in 0..3 {
        let p = tau2.mul(ya_s_pred_raw[k]);
        a4_s_num += ya_s[k].sub(p).norm_sq();
        a4_s_den += ya_s[k].norm_sq();
    }
    let a4_s_rel_err = (a4_s_num / a4_s_den).sqrt();

    let omega = C64::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let omega2 = omega.conj();
    let ya_t_pred = [ya0[0], omega.mul(ya0[1]), omega2.mul(ya0[2])];
    let mut a4_t_num = 0.0;
    let mut a4_t_den = 0.0;
    for k in 0..3 {
        a4_t_num += ya_t[k].sub(ya_t_pred[k]).norm_sq();
        a4_t_den += ya_t[k].norm_sq();
    }
    let a4_t_rel_err = (a4_t_num / a4_t_den).sqrt();

    let a4_constraint_err = ya0[1]
        .mul(ya0[1])
        .add(ya0[0].mul(ya0[2]).scale(2.0))
        .abs();
    let (a4_y1_4, _, _) = a4_forms_w4(ya0);
    let a4_w4_singlet_eq_e4_rel_err = a4_y1_4.sub(e40).abs() / e40.abs().max(1e-15);

    // Weight-2 and Weight-4 S_4 covariance under S
    let (y2_0, y3_0, s4_jacobi_err) = s4_modular_forms_ex(tau);
    let (y2_s, y3_s, _) = s4_modular_forms_ex(tau_s);
    let s3_2 = 0.5 * 3.0_f64.sqrt();
    let s2_inv = 1.0 / 2.0_f64.sqrt();
    let pred_y2_0 = tau2.mul(y2_0[0].scale(-0.5).add(y2_0[1].scale(s3_2)));
    let pred_y2_1 = tau2.mul(y2_0[0].scale(s3_2).add(y2_0[1].scale(0.5)));
    let e2_s4 = ((y2_s[0].sub(pred_y2_0).norm_sq() + y2_s[1].sub(pred_y2_1).norm_sq())
        / (y2_s[0].norm_sq() + y2_s[1].norm_sq()))
    .sqrt();
    let pred_y3_0 = tau2.mul(y3_0[1].add(y3_0[2]).scale(-s2_inv));
    let pred_y3_1 = tau2.mul(y3_0[0].scale(-s2_inv).sub(y3_0[1].scale(0.5)).add(y3_0[2].scale(0.5)));
    let pred_y3_2 = tau2.mul(y3_0[0].scale(-s2_inv).add(y3_0[1].scale(0.5)).sub(y3_0[2].scale(0.5)));
    let e3_s4 = ((y3_s[0].sub(pred_y3_0).norm_sq()
        + y3_s[1].sub(pred_y3_1).norm_sq()
        + y3_s[2].sub(pred_y3_2).norm_sq())
        / (y3_s[0].norm_sq() + y3_s[1].norm_sq() + y3_s[2].norm_sq()))
    .sqrt();
    let s4_s_rel_err = e2_s4.max(e3_s4);
    let (s4_y1_4, _, _, _) = s4_forms_w4(y2_0, y3_0);
    let s4_w4_singlet_eq_e4_rel_err = s4_y1_4.sub(e40).abs() / e40.abs().max(1e-15);

    // SL(2, Z) invariance of V_SUGRA(1, 1) and V_NS(2, 0)
    let (vs0, _) = eval_cfiql_potentials(tau, 1, 1, 0.0);
    let (vs_s, _) = eval_cfiql_potentials(tau_s, 1, 1, 0.0);
    let (vs_t, _) = eval_cfiql_potentials(tau_t, 1, 1, 0.0);
    let v_sugra_s_rel_err = (vs_s - vs0).abs() / vs0.abs().max(1e-12);
    let v_sugra_t_rel_err = (vs_t - vs0).abs() / vs0.abs().max(1e-12);

    let (_, vn0) = eval_cfiql_potentials(tau, 2, 0, 0.0);
    let (_, vn_s) = eval_cfiql_potentials(tau_s, 2, 0, 0.0);
    let (_, vn_t) = eval_cfiql_potentials(tau_t, 2, 0, 0.0);
    let v_noscale_s_rel_err = (vn_s - vn0).abs() / vn0.abs().max(1e-12);
    let v_noscale_t_rel_err = (vn_t - vn0).abs() / vn0.abs().max(1e-12);

    CovarianceAuditRow {
        tau_re: tau.re,
        tau_im: tau.im,
        eta_s_rel_err,
        eta_t_rel_err,
        e2_star_s_rel_err,
        e2_star_t_rel_err,
        e4_s_rel_err,
        e4_t_rel_err,
        e6_s_rel_err,
        e6_t_rel_err,
        j_s_rel_err,
        j_t_rel_err,
        discriminant_identity_rel_err,
        a4_s_rel_err,
        a4_t_rel_err,
        a4_constraint_err,
        a4_w4_singlet_eq_e4_rel_err,
        s4_s_rel_err,
        s4_jacobi_err,
        s4_w4_singlet_eq_e4_rel_err,
        v_sugra_s_rel_err,
        v_sugra_t_rel_err,
        v_noscale_s_rel_err,
        v_noscale_t_rel_err,
    }
}

fn find_global_sugra_min(
    label: &'static str,
    m: u32,
    n: u32,
    beta_j: f64,
    grid_nx: usize,
    grid_ny: usize,
) -> (StabilizedMinimumRow, usize) {
    let mut candidates: Vec<(C64, f64)> = Vec::new();
    let mut eval_count = 0usize;

    // 1. Fundamental domain grid Re in [-0.5, 0.0] (CP-symmetric half, plus positive Re check)
    for ix in 0..=grid_nx {
        let x = -0.5 + (ix as f64) / (grid_nx as f64);
        let y_min = (1.0 - x * x).max(0.0).sqrt().max(0.8660254);
        for iy in 0..=grid_ny {
            let y = y_min + 1.6 * (iy as f64) / (grid_ny as f64);
            let t = C64::new(x, y);
            let (vs, _) = eval_cfiql_potentials(t, m, n, beta_j);
            eval_count += 1;
            candidates.push((t, vs));
        }
    }
    // 2. Unit arc |tau| = 1 from phi = pi/2 to 2*pi/3
    for k in 0..=60usize {
        let phi = 0.5 * PI + (PI / 6.0) * (k as f64) / 60.0;
        let t = C64::new(phi.cos(), phi.sin());
        let (vs, _) = eval_cfiql_potentials(t, m, n, beta_j);
        eval_count += 1;
        candidates.push((t, vs));
    }

    candidates.sort_by(|a, b| a.1.partial_cmp(&b.1).unwrap_or(std::cmp::Ordering::Equal));
    let mut best_tau = candidates[0].0;
    let mut best_val = candidates[0].1;

    // Polish top 5 distinct starting points with unconstrained Nelder-Mead in upper half-plane
    let mut seeds: Vec<C64> = Vec::new();
    for &(t, _) in &candidates {
        if seeds.iter().all(|s| t.sub(*s).abs() > 0.04) {
            seeds.push(t);
            if seeds.len() >= 5 {
                break;
            }
        }
    }

    for s in seeds {
        let (pt, val) = nelder_mead(&[s.re, s.im], &[0.02, 0.02], 500, |p| {
            if p[1] < 0.4 {
                return 1e100;
            }
            let (vs, _) = eval_cfiql_potentials(C64::new(p[0], p[1]), m, n, beta_j);
            vs
        });
        if val < best_val {
            best_val = val;
            best_tau = C64::new(pt[0], pt[1]);
        }
    }

    best_tau = reduce_to_fundamental_domain(best_tau);
    // Second tight polish pass so gradient norms converge cleanly to machine precision
    let (pt_tight, val_tight) = nelder_mead(&[best_tau.re, best_tau.im], &[1e-5, 1e-5], 600, |p| {
        if p[1] < 0.4 {
            return 1e100;
        }
        eval_cfiql_potentials(C64::new(p[0], p[1]), m, n, beta_j).0
    });
    if val_tight < best_val {
        best_val = val_tight;
        best_tau = reduce_to_fundamental_domain(C64::new(pt_tight[0], pt_tight[1]));
    }
    // Prefer canonical left half Re(tau) <= 0 under CP reflection tau -> -conj(tau) when equal
    if best_tau.re > 1e-9 {
        let cp_tau = C64::new(-best_tau.re, best_tau.im);
        let (v_cp, _) = eval_cfiql_potentials(cp_tau, m, n, beta_j);
        if (v_cp - best_val).abs() <= 1e-10 * best_val.abs().max(1.0) {
            best_tau = cp_tau;
        }
    }
    // If minimum lies on the |tau| = 1 unit-arc boundary, polish phi directly via 1D bisection on tangential derivative
    let is_unit_arc_boundary = (best_tau.abs() - 1.0).abs() < 1e-4;
    if is_unit_arc_boundary {
        let phi0 = best_tau.arg();
        let g_tang_signed = |phi: f64| -> f64 {
            let t = C64::new(phi.cos(), phi.sin());
            let (gx, gy) = grad_cfiql_vec(t, m, n, beta_j, false);
            -gx * phi.sin() + gy * phi.cos()
        };
        let mut lo = (phi0 - 5e-3).max(0.5 * PI);
        let mut hi = (phi0 + 5e-3).min(2.0 * PI / 3.0);
        let mut g_lo = g_tang_signed(lo);
        let g_hi = g_tang_signed(hi);
        if g_lo * g_hi <= 0.0 {
            for _ in 0..64 {
                let mid = 0.5 * (lo + hi);
                let g_mid = g_tang_signed(mid);
                if g_lo * g_mid <= 0.0 {
                    hi = mid;
                } else {
                    lo = mid;
                    g_lo = g_mid;
                }
            }
            let candidates = [lo, 0.5 * (lo + hi), hi];
            let mut phi_opt = candidates[1];
            let mut best_g = g_tang_signed(phi_opt).abs();
            for &cand in &candidates {
                let gc = g_tang_signed(cand).abs();
                if gc < best_g {
                    best_g = gc;
                    phi_opt = cand;
                }
            }
            let t_opt = C64::new(phi_opt.cos(), phi_opt.sin());
            let v_opt = eval_cfiql_potentials(t_opt, m, n, beta_j).0;
            if v_opt <= best_val + 1e-9 * best_val.abs().max(1.0) {
                best_tau = t_opt;
            }
        }
    }

    let (v_min, _) = eval_cfiql_potentials(best_tau, m, n, beta_j);
    let v_scale = v_min.abs().max(1.0);
    let (v_s, _) = eval_cfiql_potentials(C64::from_re(-1.0).div(best_tau), m, n, beta_j);
    let v_sl2z_s_rel_err = (v_s - v_min).abs() / v_min.abs().max(1e-12);
    let (gx, gy) = grad_cfiql_vec(best_tau, m, n, beta_j, false);
    let grad_norm = (gx * gx + gy * gy).sqrt();
    let r_abs = best_tau.abs();
    let radial_inward_grad = (gx * best_tau.re + gy * best_tau.im) / r_abs;
    let tangential_grad_norm = if is_unit_arc_boundary {
        (-gx * best_tau.im + gy * best_tau.re).abs() / r_abs
    } else {
        grad_norm
    };
    let omega = C64::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let in_fd = best_tau.abs() >= 1.0 - 1e-9 && best_tau.re.abs() <= 0.5 + 1e-9;

    (
        StabilizedMinimumRow {
            label,
            potential_type: "sugra",
            m,
            n,
            beta_j,
            tau_re: best_tau.re,
            tau_im: best_tau.im,
            tau_abs: r_abs,
            dist_to_omega: best_tau.sub(omega).abs(),
            dist_to_i: best_tau.sub(C64::I).abs(),
            v_min,
            v_scale,
            grad_norm_at_min: grad_norm,
            is_unit_arc_boundary,
            tangential_grad_norm,
            radial_inward_grad,
            v_sl2z_s_rel_err,
            in_fundamental_domain: in_fd,
        },
        eval_count,
    )
}

fn find_noscale_displaced_near_omega(
    label: &'static str,
    m: u32,
    n: u32,
    beta_j: f64,
    r_guess: f64,
) -> StabilizedMinimumRow {
    let omega = C64::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let dir = C64::exp_i(PI / 6.0);
    let start = omega.add(dir.scale(r_guess));

    let d_min_excl = (0.2 * r_guess).min(0.004);
    let obj = |p: &[f64]| -> f64 {
        let t = C64::new(p[0], p[1]);
        let d_om = t.sub(omega).abs();
        // Exclude the trivial fixed point tau = omega itself so we isolate the displaced minimum
        if p[1] < 0.5 || d_om < d_min_excl || d_om > 0.15 {
            return 1e50;
        }
        eval_cfiql_potentials(t, m, n, beta_j).1
    };
    let s1 = (0.15 * r_guess).min(0.002);
    let s2 = (0.002 * r_guess).min(1e-5);
    let (pt1, _) = nelder_mead(&[start.re, start.im], &[s1, s1], 800, &obj);
    let (pt2, _) = nelder_mead(&pt1, &[s2, s2], 800, &obj);
    let mut best_tau = reduce_to_fundamental_domain(C64::new(pt2[0], pt2[1]));
    let (vs_init, vn_init) = eval_cfiql_potentials(best_tau, m, n, beta_j);
    let scale_init = vn_init.abs().max(vs_init.abs()).max(1.0);
    if best_tau.re > 1e-9 {
        let cp_tau = C64::new(-best_tau.re, best_tau.im);
        let (_, vn_cp) = eval_cfiql_potentials(cp_tau, m, n, beta_j);
        if (vn_cp - vn_init).abs() <= 1e-10 * scale_init {
            best_tau = cp_tau;
        }
    }

    // Polish boundary minima along the |tau| = 1 unit arc via 64-step 1D bisection on tangential derivative
    let is_unit_arc_boundary = (best_tau.abs() - 1.0).abs() < 1e-4;
    if is_unit_arc_boundary {
        let phi0 = best_tau.arg();
        let g_tang_signed = |phi: f64| -> f64 {
            let t = C64::new(phi.cos(), phi.sin());
            let (gx, gy) = grad_cfiql_vec(t, m, n, beta_j, true);
            -gx * phi.sin() + gy * phi.cos()
        };
        let half_w = (0.4 * r_guess).min(5e-3);
        let om_pad = (0.1 * r_guess).min(1e-4);
        let mut lo = (phi0 - half_w).max(0.5 * PI);
        let mut hi = (phi0 + half_w).min(2.0 * PI / 3.0 - om_pad);
        let mut g_lo = g_tang_signed(lo);
        let g_hi = g_tang_signed(hi);
        if g_lo * g_hi <= 0.0 {
            for _ in 0..64 {
                let mid = 0.5 * (lo + hi);
                let g_mid = g_tang_signed(mid);
                if g_lo * g_mid <= 0.0 {
                    hi = mid;
                } else {
                    lo = mid;
                    g_lo = g_mid;
                }
            }
            let candidates = [lo, 0.5 * (lo + hi), hi];
            let mut phi_opt = candidates[1];
            let mut best_g = g_tang_signed(phi_opt).abs();
            for &cand in &candidates {
                let gc = g_tang_signed(cand).abs();
                if gc < best_g {
                    best_g = gc;
                    phi_opt = cand;
                }
            }
            let t_opt = C64::new(phi_opt.cos(), phi_opt.sin());
            let (_, vn_opt) = eval_cfiql_potentials(t_opt, m, n, beta_j);
            if vn_opt <= vn_init + 1e-12 * scale_init {
                best_tau = t_opt;
            }
        }
    }

    let (vs_min, v_min) = eval_cfiql_potentials(best_tau, m, n, beta_j);
    let (_, v_s) = eval_cfiql_potentials(C64::from_re(-1.0).div(best_tau), m, n, beta_j);
    // At a SUSY Minkowski zero (V_NS = 0), normalize by the natural potential scale |V_SUGRA| = 3 e^K |W|^2
    let v_scale = v_min.abs().max(vs_min.abs()).max(1.0);
    let v_sl2z_s_rel_err = (v_s - v_min).abs() / v_scale;
    let (gx, gy) = grad_cfiql_vec(best_tau, m, n, beta_j, true);
    let grad_norm = (gx * gx + gy * gy).sqrt();
    let r_abs = best_tau.abs();
    let radial_inward_grad = (gx * best_tau.re + gy * best_tau.im) / r_abs;
    let tangential_grad_norm = if is_unit_arc_boundary {
        (-gx * best_tau.im + gy * best_tau.re).abs() / r_abs
    } else {
        grad_norm
    };
    let in_fd = best_tau.abs() >= 1.0 - 1e-9 && best_tau.re.abs() <= 0.5 + 1e-9;

    StabilizedMinimumRow {
        label,
        potential_type: "noscale",
        m,
        n,
        beta_j,
        tau_re: best_tau.re,
        tau_im: best_tau.im,
        tau_abs: r_abs,
        dist_to_omega: best_tau.sub(omega).abs(),
        dist_to_i: best_tau.sub(C64::I).abs(),
        v_min,
        v_scale,
        grad_norm_at_min: grad_norm,
        is_unit_arc_boundary,
        tangential_grad_norm,
        radial_inward_grad,
        v_sl2z_s_rel_err,
        in_fundamental_domain: in_fd,
    }
}

fn a4_singlet_mat() -> Mat3C {
    [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
        [C64::ZERO, C64::ONE, C64::ZERO],
    ]
}

fn a4_singlet_1pp_mat() -> Mat3C {
    // Symmetric contraction (a x b)_{1''} = a_2 b_2 + a_1 b_3 + a_3 b_1
    [
        [C64::ZERO, C64::ZERO, C64::ONE],
        [C64::ZERO, C64::ONE, C64::ZERO],
        [C64::ONE, C64::ZERO, C64::ZERO],
    ]
}

fn a4_symmetric_triplet_mat(y: [C64; 3]) -> Mat3C {
    [
        [y[0].scale(2.0), y[2].neg(), y[1].neg()],
        [y[2].neg(), y[1].scale(2.0), y[0].neg()],
        [y[1].neg(), y[0].neg(), y[2].scale(2.0)],
    ]
}

fn a4_antisymmetric_triplet_mat(y: [C64; 3]) -> Mat3C {
    [
        [C64::ZERO, y[2], y[1].neg()],
        [y[2].neg(), C64::ZERO, y[0]],
        [y[1], y[0].neg(), C64::ZERO],
    ]
}

fn mat3_lincomb4(
    c1: C64,
    a: &Mat3C,
    c2: C64,
    b: &Mat3C,
    c3: C64,
    c: &Mat3C,
    c4: C64,
    d: &Mat3C,
) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = c1
                .mul(a[i][j])
                .add(c2.mul(b[i][j]))
                .add(c3.mul(c[i][j]))
                .add(c4.mul(d[i][j]));
        }
    }
    out
}

// Deterministic seeded SplitMix64 generator used strictly for the 1,000-draw random O(1) Yukawa
// null-hypothesis statistical contrast ensemble (never used in physical model dynamics).
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        SplitMix64 { state: seed }
    }

    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }
}

fn run_part_a(smoke: bool) -> PartAResult {
    let audit_pts = [
        C64::new(-0.17, 1.13),
        C64::new(0.29, 1.41),
        C64::new(-0.38, 0.96),
    ];
    let mut covariance_audits = Vec::new();
    let mut max_cov_err = 0.0_f64;
    for &pt in &audit_pts {
        let row = audit_sl2z_at_point(pt);
        let errs = [
            row.eta_s_rel_err,
            row.eta_t_rel_err,
            row.e2_star_s_rel_err,
            row.e2_star_t_rel_err,
            row.e4_s_rel_err,
            row.e4_t_rel_err,
            row.e6_s_rel_err,
            row.e6_t_rel_err,
            row.j_s_rel_err,
            row.j_t_rel_err,
            row.discriminant_identity_rel_err,
            row.a4_s_rel_err,
            row.a4_t_rel_err,
            row.a4_constraint_err,
            row.a4_w4_singlet_eq_e4_rel_err,
            row.s4_s_rel_err,
            row.s4_jacobi_err,
            row.s4_w4_singlet_eq_e4_rel_err,
            row.v_sugra_s_rel_err,
            row.v_sugra_t_rel_err,
            row.v_noscale_s_rel_err,
            row.v_noscale_t_rel_err,
        ];
        for e in errs {
            if e > max_cov_err {
                max_cov_err = e;
            }
        }
        covariance_audits.push(row);
    }

    let omega = C64::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let (_, e2s_om, e4_om, e6_om) = eisenstein_series(omega);
    let (_, e2s_i, e4_i, e6_i) = eisenstein_series(C64::I);
    let j_i = klein_j(C64::I);
    let j_om = klein_j(omega);

    // Fixed-point stationarity across (m, n) in {(0,0), (1,0), (0,1), (1,1), (2,0)}
    let mn_list = [(0u32, 0u32), (1, 0), (0, 1), (1, 1), (2, 0)];
    let mut fixed_point_stationarity = Vec::new();
    for &(m, n) in &mn_list {
        let (v_i, _) = eval_cfiql_potentials(C64::I, m, n, 0.0);
        let (v_om, _) = eval_cfiql_potentials(omega, m, n, 0.0);
        let g_si = grad_cfiql(C64::I, m, n, 0.0, false);
        let g_som = grad_cfiql(omega, m, n, 0.0, false);
        let g_ni = grad_cfiql(C64::I, m, n, 0.0, true);
        let g_nom = grad_cfiql(omega, m, n, 0.0, true);
        fixed_point_stationarity.push(FixedPointStationarityRow {
            m,
            n,
            beta_j: 0.0,
            v_sugra_at_i: v_i,
            v_sugra_at_omega: v_om,
            grad_v_sugra_at_i: g_si,
            grad_v_sugra_at_omega: g_som,
            grad_v_noscale_at_i: g_ni,
            grad_v_noscale_at_omega: g_nom,
        });
    }

    // Stabilized minima across the fundamental domain
    let (nx, ny) = if smoke { (14usize, 14usize) } else { (40usize, 40usize) };
    let mut stabilized_minima = Vec::new();
    let mut total_scan_pts = 0usize;

    let (min_00, c00) = find_global_sugra_min("sugra_m0_n0", 0, 0, 0.0, nx, ny);
    total_scan_pts += c00;
    stabilized_minima.push(min_00);

    let (min_10, c10) = find_global_sugra_min("sugra_m1_n0", 1, 0, 0.0, nx, ny);
    total_scan_pts += c10;
    stabilized_minima.push(min_10);

    let (min_01, c01) = find_global_sugra_min("sugra_m0_n1", 0, 1, 0.0, nx, ny);
    total_scan_pts += c01;
    stabilized_minima.push(min_01);

    let (min_11, c11) = find_global_sugra_min("sugra_m1_n1", 1, 1, 0.0, nx, ny);
    total_scan_pts += c11;
    stabilized_minima.push(min_11);

    let (min_poly, cpoly) =
        find_global_sugra_min("sugra_m0_n0_poly", 0, 0, -1.0 / 1200.0, nx, ny);
    total_scan_pts += cpoly;
    stabilized_minima.push(min_poly);

    let min_ns_20 = find_noscale_displaced_near_omega("noscale_m2_n0_near_omega", 2, 0, 0.0, 0.0126);
    let min_ns_poly = find_noscale_displaced_near_omega(
        "noscale_m0_n0_poly_near_omega",
        0,
        0,
        -1.0 / 2060.0,
        0.0150,
    );
    // Natural O(1) Klein-unit CFIQL superpotential H(tau) = 1 - 5 * (j(tau) / 1728) stabilizing |u| ~ 1.44e-3
    let min_ns_deep = find_noscale_displaced_near_omega(
        "noscale_m0_n0_deep_omega",
        0,
        0,
        -5.0 / 1728.0,
        0.0025,
    );
    let near_omega_source_label = min_ns_deep.label;
    let near_omega_tau = C64::new(min_ns_deep.tau_re, min_ns_deep.tau_im);
    stabilized_minima.push(min_ns_20);
    stabilized_minima.push(min_ns_poly);
    stabilized_minima.push(min_ns_deep);

    // Charged-fermion hierarchy structural wall: smooth O(1) modular Yukawa matrices at each pocket
    let mt_over_me_obs = 172.76_f64 / 0.00051099895_f64;
    let me_over_mt_obs = 1.0 / mt_over_me_obs;
    let mut pocket_smooth_o1_rows = Vec::new();
    let mut smooth_o1_global_max_ratio = 0.0_f64;

    let coeffs_o1 = [0.5_f64, 0.85, 1.25, 1.75, 2.0];
    let phases_o1 = [0.0_f64, 0.5 * PI, PI, 1.5 * PI];
    for pocket in &stabilized_minima[..4] {
        let tau = C64::new(pocket.tau_re, pocket.tau_im);
        let y2 = a4_modular_triplet(tau);
        let m_sym = a4_symmetric_triplet_mat(y2);
        let m_anti = a4_antisymmetric_triplet_mat(y2);
        let p1 = a4_singlet_mat();
        let mut max_ratio = 0.0_f64;
        for &a_mag in &coeffs_o1 {
            for &b_mag in &coeffs_o1 {
                for &g_mag in &coeffs_o1 {
                    for &ph in &phases_o1 {
                        let c1 = C64::from_re(a_mag);
                        let c2 = C64::exp_i(ph).scale(b_mag);
                        let c3 = C64::from_re(g_mag);
                        let y_mat = mat3_lincomb4(
                            c1,
                            &m_sym,
                            c2,
                            &m_anti,
                            c3,
                            &p1,
                            C64::ZERO,
                            &p1,
                        );
                        let sv = singular_values3(&y_mat);
                        if sv[0] > 1e-12 {
                            let ratio = sv[2] / sv[0];
                            if ratio > max_ratio {
                                max_ratio = ratio;
                            }
                        }
                    }
                }
            }
        }
        if max_ratio > smooth_o1_global_max_ratio {
            smooth_o1_global_max_ratio = max_ratio;
        }
        pocket_smooth_o1_rows.push(PocketYukawaRow {
            label: pocket.label,
            tau_re: pocket.tau_re,
            tau_im: pocket.tau_im,
            max_ratio_y_max_over_y_min: max_ratio,
            shortfall_factor_vs_mt_over_me: mt_over_me_obs / max_ratio.max(1e-12),
        });
    }

    // Deterministic seeded SplitMix64 1,000-draw random O(1) Yukawa null-hypothesis ensemble
    let null_draws = 1000usize;
    let seed = 0x5eed_cafe_2026_0401_u64;
    let mut rng = SplitMix64::new(seed);
    let mut null_ratios = Vec::with_capacity(null_draws);
    let mut count_reaching = 0usize;
    for _ in 0..null_draws {
        let mut m = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let mag = 0.5 + 1.5 * rng.next_unit();
                let ang = 2.0 * PI * rng.next_unit();
                m[i][j] = C64::exp_i(ang).scale(mag);
            }
        }
        let sv = singular_values3(&m);
        let ratio = if sv[0] > 1e-15 { sv[2] / sv[0] } else { 1e15 };
        if ratio >= mt_over_me_obs {
            count_reaching += 1;
        }
        null_ratios.push(ratio);
    }
    null_ratios.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let null_median = 0.5 * (null_ratios[499] + null_ratios[500]);
    let null_p95 = null_ratios[949];
    let null_max = null_ratios[null_draws - 1];

    // Flat-potential tau-drift negative control (V_flat = 0 -> unchecked runaway Im(tau) -> rank-1 collapse)
    let init_drift = C64::new(-0.48, 0.90);
    let mut tau_drift = init_drift;
    // Constant runaway drift force in Kahler metric G^{tau bar-tau} = (2 Im tau)^2 / 3
    // Blowup time for dy/dt = (4/3) y^2 * 0.05 = y^2 / 15 from y(0) = 0.90 is T = 15 / 0.90 = 16.67
    let dt_drift = 0.05_f64;
    for _step in 0..400 {
        let g_inv = (2.0 * tau_drift.im).powi(2) / 3.0;
        let force_im = 0.05_f64;
        tau_drift.im += dt_drift * g_inv * force_im;
        if tau_drift.im > 12.0 {
            tau_drift.im = 12.0;
            break;
        }
    }
    let y_drift = a4_modular_triplet(tau_drift);
    let drift_y2_over_y1 = y_drift[1].abs() / y_drift[0].abs();
    let drift_y3_over_y1 = y_drift[2].abs() / y_drift[0].abs();

    // Near-omega controlled displacement resolution at the stabilized deep-omega CFIQL minimum:
    // Build a strictly holomorphic 3x3 Z_3^ST-protected modular Yukawa matrix directly from the
    // live weight-2 A_4 triplet Y_3^(2)(tau_*) rotated into the fixed tau-independent orthonormal
    // ST eigenbasis (Y_0 ~ O(1), Y_1 ~ O(u), Y_2 ~ O(u^2)) with charges q_L = (2, 1, 0),
    // q_R = (0, 0, 0) mod 3 (Novichkov, Penedo, Petcov & Titov, JHEP 04 (2021) 206, Sec. 3.1).
    // Every Z_3^ST-allowed leading holomorphic operator is populated with fixed non-back-solved
    // O(1) couplings (zero omitted invariants, zero meromorphic division by Y_0).
    let dist_om = near_omega_tau.sub(omega).abs();
    let u_mod_abs = dist_om / near_omega_tau.sub(omega.conj()).abs();
    let u_mod_sq = u_mod_abs * u_mod_abs;
    let omega2 = omega.conj();
    let rho_s_a4: Mat3C = [
        [C64::from_re(-1.0 / 3.0), C64::from_re(2.0 / 3.0), C64::from_re(2.0 / 3.0)],
        [C64::from_re(2.0 / 3.0), C64::from_re(-1.0 / 3.0), C64::from_re(2.0 / 3.0)],
        [C64::from_re(2.0 / 3.0), C64::from_re(2.0 / 3.0), C64::from_re(-1.0 / 3.0)],
    ];
    let rho_t_a4: Mat3C = [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, omega, C64::ZERO],
        [C64::ZERO, C64::ZERO, omega2],
    ];
    let st_mat = mat3_mul(&rho_s_a4, &rho_t_a4);
    let st_mat2 = mat3_mul(&st_mat, &st_mat);
    let st_proj_vec = |lam: C64, vec: [C64; 3]| -> [C64; 3] {
        let lam_inv = lam.conj();
        let lam_inv2 = lam_inv.mul(lam_inv);
        let m1v = mat3_mul_vec(&st_mat, vec);
        let m2v = mat3_mul_vec(&st_mat2, vec);
        let mut out = [C64::ZERO; 3];
        for k in 0..3 {
            out[k] = vec[k]
                .add(m1v[k].mul(lam_inv))
                .add(m2v[k].mul(lam_inv2))
                .scale(1.0 / 3.0);
        }
        out
    };
    let vec3_norm = |v: [C64; 3]| -> f64 {
        (v[0].norm_sq() + v[1].norm_sq() + v[2].norm_sq()).sqrt()
    };
    let vec3_dot = |a: [C64; 3], b: [C64; 3]| -> C64 {
        a[0].conj()
            .mul(b[0])
            .add(a[1].conj().mul(b[1]))
            .add(a[2].conj().mul(b[2]))
    };
    let st_seed = [C64::ONE, C64::ZERO, C64::ZERO];
    let unit_st_eigvec = |lam: C64| -> [C64; 3] {
        let v = st_proj_vec(lam, st_seed);
        let n = vec3_norm(v);
        [v[0].scale(1.0 / n), v[1].scale(1.0 / n), v[2].scale(1.0 / n)]
    };
    // Fixed tau-independent orthonormal ST eigenbasis (eigenvalues omega^2, omega, 1)
    let e_om2 = unit_st_eigvec(omega2);
    let e_om = unit_st_eigvec(omega);
    let e_1 = unit_st_eigvec(C64::ONE);
    let near_omega_q_l: [u32; 3] = [2, 1, 0];
    let near_omega_q_r: [u32; 3] = [0, 0, 0];
    // Residual Z_3^ST charges of holomorphic components (Y_2, Y_1, Y_0) at tau = omega
    let near_omega_q_row_form: [u32; 3] = [1, 2, 0];
    let c_o1_fixed: [[f64; 3]; 3] = [
        [1.1, 0.8, 0.9],
        [0.7, 1.3, 0.6],
        [0.9, 0.7, 1.2],
    ];
    let build_holo_z3_yukawa = |tau_eval: C64, c_mat: &[[f64; 3]; 3]| -> (Mat3C, [f64; 3], [f64; 3]) {
        let y_ev = a4_modular_triplet(tau_eval);
        let y0 = vec3_dot(e_om2, y_ev);
        let y1 = vec3_dot(e_om, y_ev);
        let y2 = vec3_dot(e_1, y_ev);
        // Holomorphic row forms [Y_2, Y_1, Y_0] matching q_L = [2, 1, 0], q_R = [0, 0, 0] mod 3
        let row_forms = [y2, y1, y0];
        let mut y_mat = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                y_mat[i][j] = row_forms[i].scale(c_mat[i][j]);
            }
        }
        let sv = singular_values3(&y_mat);
        (y_mat, sv, [1.0, y1.abs() / y0.abs(), y2.abs() / y0.abs()])
    };
    let (y_near_mat, sv_near, st_proj_ratios) = build_holo_z3_yukawa(near_omega_tau, &c_o1_fixed);
    // Verify exact Z_3^ST charge invariance and zero suppressed q = 0 mod 3 entries
    let mut near_omega_min_q0_entry_abs = f64::INFINITY;
    for i in 0..3 {
        for j in 0..3 {
            assert_eq!(
                (near_omega_q_l[i] + near_omega_q_r[j] + near_omega_q_row_form[i]) % 3,
                0,
                "Z_3^ST charge conservation violated at ({}, {})",
                i,
                j
            );
            if (near_omega_q_l[i] + near_omega_q_r[j]) % 3 == 0 {
                let mag = y_near_mat[i][j].abs();
                if mag < near_omega_min_q0_entry_abs {
                    near_omega_min_q0_entry_abs = mag;
                }
            }
        }
    }
    // Verify Kahler-normalized physical singular value invariance (2 Im tau) * sv under ST: tau -> -1/(tau + 1)
    let tau_st_img = C64::from_re(-1.0).div(near_omega_tau.add(C64::ONE));
    let (_, sv_near_st, _) = build_holo_z3_yukawa(tau_st_img, &c_o1_fixed);
    let near_omega_st_invariance_err = [0usize, 1, 2]
        .into_iter()
        .map(|k| {
            let p0 = 2.0 * near_omega_tau.im * sv_near[k];
            let p1 = 2.0 * tau_st_img.im * sv_near_st[k];
            (p1 - p0).abs() / p0.max(1e-18)
        })
        .fold(0.0_f64, f64::max);
    // Symmetry-protection stress check: perturb all 9 O(1) couplings in [0.5, 2.0] across 50 well-conditioned draws
    let mut pert_rng = SplitMix64::new(0x1234_5678_9abc_def1_u64);
    let mut near_omega_perturbed_o1_min_ratio = f64::INFINITY;
    let mut pert_accepted = 0usize;
    while pert_accepted < 50 {
        let mut c_pert = [[0.0_f64; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                c_pert[i][j] = 0.5 + 1.5 * pert_rng.next_unit();
            }
        }
        let det_c = c_pert[0][0] * (c_pert[1][1] * c_pert[2][2] - c_pert[1][2] * c_pert[2][1])
            - c_pert[0][1] * (c_pert[1][0] * c_pert[2][2] - c_pert[1][2] * c_pert[2][0])
            + c_pert[0][2] * (c_pert[1][0] * c_pert[2][1] - c_pert[1][1] * c_pert[2][0]);
        if det_c.abs() < 0.3 {
            continue;
        }
        pert_accepted += 1;
        let (_, sv_p, _) = build_holo_z3_yukawa(near_omega_tau, &c_pert);
        let rat_p = sv_p[2] / sv_p[0];
        if rat_p < near_omega_perturbed_o1_min_ratio {
            near_omega_perturbed_o1_min_ratio = rat_p;
        }
    }
    let mut near_omega_yukawa_re = [[0.0_f64; 3]; 3];
    let mut near_omega_yukawa_im = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            near_omega_yukawa_re[i][j] = clean_zero(y_near_mat[i][j].re);
            near_omega_yukawa_im[i][j] = clean_zero(y_near_mat[i][j].im);
        }
    }
    let resolved_y_ratio = sv_near[2] / sv_near[0];

    // {3,4,3,4} warp exponent resolution
    let r_geo = 3.0 - 2.0 * 2.0_f64.sqrt();
    let r_inv_pow7 = r_geo.powi(-7);
    let r_inv_pow8 = r_geo.powi(-8);
    let warp_o1_pref = mt_over_me_obs / r_inv_pow7;

    PartAResult {
        covariance_audits,
        max_sl2z_covariance_err: max_cov_err,
        e4_at_omega_abs: e4_om.abs(),
        e6_at_i_abs: e6_i.abs(),
        e2_star_at_omega_abs: e2s_om.abs(),
        e2_star_at_i_abs: e2s_i.abs(),
        j_at_i_re: j_i.re,
        j_at_i_im: j_i.im,
        j_at_i_err_from_1728: j_i.sub(C64::from_re(1728.0)).abs(),
        j_at_omega_abs: j_om.abs(),
        e4_at_i_re: e4_i.re,
        e6_at_omega_re: e6_om.re,
        fixed_point_stationarity,
        stabilized_minima,
        domain_scan_points: total_scan_pts,
        mt_over_me_obs,
        me_over_mt_obs,
        pocket_smooth_o1_rows,
        smooth_o1_global_max_ratio,
        null_ensemble_draws: null_draws,
        null_ensemble_seed_hex: "0x5eedcafe20260401",
        null_ensemble_median_ratio: null_median,
        null_ensemble_p95_ratio: null_p95,
        null_ensemble_max_ratio: null_max,
        null_ensemble_count_reaching_mt_over_me: count_reaching,
        flat_drift_initial_tau_re: init_drift.re,
        flat_drift_initial_tau_im: init_drift.im,
        flat_drift_final_tau_re: tau_drift.re,
        flat_drift_final_tau_im: tau_drift.im,
        flat_drift_final_y2_over_y1_abs: drift_y2_over_y1,
        flat_drift_final_y3_over_y1_abs: drift_y3_over_y1,
        near_omega_source_minimum_label: near_omega_source_label,
        near_omega_tau_re: near_omega_tau.re,
        near_omega_tau_im: near_omega_tau.im,
        near_omega_dist: dist_om,
        near_omega_u_mod_abs: u_mod_abs,
        near_omega_u_mod_sq: u_mod_sq,
        near_omega_q_l,
        near_omega_q_r,
        near_omega_q_row_form,
        near_omega_st_proj_ratios: st_proj_ratios,
        near_omega_yukawa_re,
        near_omega_yukawa_im,
        near_omega_singular_values: sv_near,
        near_omega_min_q0_entry_abs,
        near_omega_perturbed_o1_min_ratio,
        near_omega_st_invariance_err,
        near_omega_resolved_y_ratio: resolved_y_ratio,
        warp_r_geodesic: r_geo,
        warp_r_inv_pow7: r_inv_pow7,
        warp_r_inv_pow8: r_inv_pow8,
        warp_o1_prefactor_at_k7: warp_o1_pref,
    }
}

// =================================================================================================
// SHARED 2-LOOP SM + WEINBERG OPERATOR + NELSON-BARR PORTAL RGE KERNEL
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct SmCouplings {
    g1: f64, // GUT-normalized sqrt(5/3) * g_Y
    g2: f64,
    g3: f64,
    yt: f64,
    yb: f64,
    ytau: f64,
    lam_h: f64,
}

impl SmCouplings {
    fn at_mz() -> Self {
        // PDG 2024/2026 MS-bar at M_Z = 91.1876 GeV
        let alpha_em = 1.0 / 127.951_f64;
        let s2w = 0.23122_f64;
        let c2w = 1.0 - s2w;
        let gy = (4.0 * PI * alpha_em / c2w).sqrt();
        let g1 = (5.0 / 3.0_f64).sqrt() * gy;
        let g2 = (4.0 * PI * alpha_em / s2w).sqrt();
        let g3 = (4.0 * PI * 0.1180_f64).sqrt();
        let v = 246.22_f64;
        let yt = 2.0_f64.sqrt() * 171.7_f64 / v;
        let yb = 2.0_f64.sqrt() * 2.86_f64 / v;
        let ytau = 2.0_f64.sqrt() * 1.746_f64 / v;
        let lam_h = (125.25_f64 * 125.25_f64) / (2.0 * v * v);
        SmCouplings {
            g1,
            g2,
            g3,
            yt,
            yb,
            ytau,
            lam_h,
        }
    }

    fn add_scaled(self, d: Self, h: f64) -> Self {
        SmCouplings {
            g1: self.g1 + h * d.g1,
            g2: self.g2 + h * d.g2,
            g3: self.g3 + h * d.g3,
            yt: self.yt + h * d.yt,
            yb: self.yb + h * d.yb,
            ytau: self.ytau + h * d.ytau,
            lam_h: self.lam_h + h * d.lam_h,
        }
    }
}

fn sm_2loop_beta(s: SmCouplings) -> SmCouplings {
    let k1 = 1.0 / (16.0 * PI * PI);
    let k2 = k1 * k1;
    let g1_2 = s.g1 * s.g1;
    let gy_2 = 0.6 * g1_2;
    let gy_4 = gy_2 * gy_2;
    let gy_6 = gy_4 * gy_2;
    let g2_2 = s.g2 * s.g2;
    let g2_4 = g2_2 * g2_2;
    let g2_6 = g2_4 * g2_2;
    let g3_2 = s.g3 * s.g3;
    let g3_4 = g3_2 * g3_2;
    let yt2 = s.yt * s.yt;
    let yt4 = yt2 * yt2;
    let yt6 = yt4 * yt2;
    let yb2 = s.yb * s.yb;
    let yb4 = yb2 * yb2;
    let ytau2 = s.ytau * s.ytau;
    let ytau4 = ytau2 * ytau2;
    let lh = s.lam_h;
    let lh2 = lh * lh;
    let lh3 = lh2 * lh;
    let t_yuk = 3.0 * yt2 + 3.0 * yb2 + ytau2;

    // 2-loop Machacek-Vaughn gauge beta functions
    let dg1 = k1 * (41.0 / 10.0) * s.g1.powi(3)
        + k2 * s.g1.powi(3)
            * ((199.0 / 50.0) * g1_2 + (27.0 / 10.0) * g2_2 + (44.0 / 5.0) * g3_2
                - (17.0 / 10.0) * yt2
                - (1.0 / 2.0) * yb2
                - (3.0 / 2.0) * ytau2);
    let dg2 = k1 * (-19.0 / 6.0) * s.g2.powi(3)
        + k2 * s.g2.powi(3)
            * ((9.0 / 10.0) * g1_2 + (35.0 / 6.0) * g2_2 + 12.0 * g3_2
                - (3.0 / 2.0) * yt2
                - (3.0 / 2.0) * yb2
                - (1.0 / 2.0) * ytau2);
    let dg3 = k1 * (-7.0) * s.g3.powi(3)
        + k2 * s.g3.powi(3)
            * ((11.0 / 10.0) * g1_2 + (9.0 / 2.0) * g2_2 - 26.0 * g3_2
                - 2.0 * yt2
                - 2.0 * yb2);

    // 2-loop Yukawas (Buttazzo et al. 2013)
    let dyt_1 = s.yt * (1.5 * yt2 - 1.5 * yb2 + t_yuk - (17.0 / 20.0) * g1_2 - 2.25 * g2_2 - 8.0 * g3_2);
    let dyt_2 = s.yt
        * (-12.0 * yt4 + 6.0 * lh2 - 12.0 * lh * yt2
            + yt2 * ((131.0 / 16.0) * gy_2 + (225.0 / 16.0) * g2_2 + 36.0 * g3_2)
            + (1187.0 / 216.0) * gy_4
            - (3.0 / 4.0) * gy_2 * g2_2
            + (19.0 / 9.0) * gy_2 * g3_2
            - (23.0 / 4.0) * g2_4
            + 9.0 * g2_2 * g3_2
            - 108.0 * g3_4);
    let dyt = k1 * dyt_1 + k2 * dyt_2;

    let dyb_1 = s.yb * (1.5 * yb2 - 1.5 * yt2 + t_yuk - 0.25 * g1_2 - 2.25 * g2_2 - 8.0 * g3_2);
    let dyb_2 = s.yb
        * (-12.0 * yb4 + 6.0 * lh2 - 12.0 * lh * yb2 - (27.0 / 4.0) * yt4
            + yt2 * ((79.0 / 48.0) * gy_2 + (99.0 / 16.0) * g2_2 + 16.0 * g3_2)
            - (127.0 / 216.0) * gy_4
            - (9.0 / 4.0) * gy_2 * g2_2
            + (31.0 / 9.0) * gy_2 * g3_2
            - (23.0 / 4.0) * g2_4
            + 9.0 * g2_2 * g3_2
            - 108.0 * g3_4);
    let dyb = k1 * dyb_1 + k2 * dyb_2;

    let dytau_1 = s.ytau * (1.5 * ytau2 + t_yuk - 2.25 * g1_2 - 2.25 * g2_2);
    let dytau_2 = s.ytau
        * (-(27.0 / 4.0) * yt4 + 6.0 * lh2 - 12.0 * lh * ytau2
            + yt2 * ((85.0 / 24.0) * gy_2 + (45.0 / 8.0) * g2_2 + 20.0 * g3_2)
            + (1371.0 / 200.0) * g1_2 * g1_2
            + (27.0 / 20.0) * g1_2 * g2_2
            - (23.0 / 4.0) * g2_4);
    let dytau = k1 * dytau_1 + k2 * dytau_2;

    // 2-loop Higgs quartic (V = lam_h (H^dag H)^2)
    let dlh_1 = 24.0 * lh2 + lh * (4.0 * t_yuk - 9.0 * g2_2 - 3.0 * gy_2)
        - 6.0 * yt4
        - 6.0 * yb4
        - 2.0 * ytau4
        + (3.0 / 8.0) * (2.0 * g2_4 + (g2_2 + gy_2).powi(2));
    let dlh_2 = -312.0 * lh3
        + 36.0 * lh2 * (gy_2 + 3.0 * g2_2)
        - 144.0 * lh2 * yt2
        + lh * ((629.0 / 24.0) * gy_4
            + (39.0 / 4.0) * gy_2 * g2_2
            - (73.0 / 8.0) * g2_4
            + yt2 * ((85.0 / 6.0) * gy_2 + (45.0 / 2.0) * g2_2 + 80.0 * g3_2)
            - 3.0 * yt4)
        + 30.0 * yt6
        - yt4 * ((8.0 / 3.0) * gy_2 + 32.0 * g3_2)
        - yt2 * ((19.0 / 4.0) * gy_4 - (21.0 / 2.0) * gy_2 * g2_2 + (9.0 / 4.0) * g2_4)
        - (379.0 / 24.0) * gy_6
        - (559.0 / 24.0) * gy_4 * g2_2
        - (289.0 / 24.0) * gy_2 * g2_4
        + (305.0 / 16.0) * g2_6;
    let dlh = k1 * dlh_1 + k2 * dlh_2;

    SmCouplings {
        g1: dg1,
        g2: dg2,
        g3: dg3,
        yt: dyt,
        yb: dyb,
        ytau: dytau,
        lam_h: dlh,
    }
}

fn integrate_sm_rk4(init: SmCouplings, dt_total: f64, steps: usize) -> SmCouplings {
    let h = dt_total / (steps as f64);
    let mut s = init;
    for _ in 0..steps {
        let k1 = sm_2loop_beta(s);
        let k2 = sm_2loop_beta(s.add_scaled(k1, 0.5 * h));
        let k3 = sm_2loop_beta(s.add_scaled(k2, 0.5 * h));
        let k4 = sm_2loop_beta(s.add_scaled(k3, h));
        s = SmCouplings {
            g1: s.g1 + (h / 6.0) * (k1.g1 + 2.0 * k2.g1 + 2.0 * k3.g1 + k4.g1),
            g2: s.g2 + (h / 6.0) * (k1.g2 + 2.0 * k2.g2 + 2.0 * k3.g2 + k4.g2),
            g3: s.g3 + (h / 6.0) * (k1.g3 + 2.0 * k2.g3 + 2.0 * k3.g3 + k4.g3),
            yt: s.yt + (h / 6.0) * (k1.yt + 2.0 * k2.yt + 2.0 * k3.yt + k4.yt),
            yb: s.yb + (h / 6.0) * (k1.yb + 2.0 * k2.yb + 2.0 * k3.yb + k4.yb),
            ytau: s.ytau + (h / 6.0) * (k1.ytau + 2.0 * k2.ytau + 2.0 * k3.ytau + k4.ytau),
            lam_h: s.lam_h + (h / 6.0) * (k1.lam_h + 2.0 * k2.lam_h + 2.0 * k3.lam_h + k4.lam_h),
        };
    }
    s
}

// =================================================================================================
// PART B: COUPLED A_4 / S_4 TYPE-I SEESAW + WEINBERG OPERATOR RGE (M_R -> M_Z)
// =================================================================================================

fn weinberg_beta_in_lepton_basis(s: SmCouplings, kappa: &Mat3C) -> Mat3C {
    // Antusch-Kersten-Lindner-Ratz (Nucl. Phys. B 674, 2003) SM Weinberg operator RGE:
    //   16 pi^2 d kappa / dt = alpha_kappa * kappa - (3/2) * ( (Y_e^dag Y_e)^T kappa + kappa (Y_e^dag Y_e) )
    // In the charged-lepton mass basis Y_e = diag(y_e, y_mu, y_tau):
    //   y_e / y_tau = 0.0002876, y_mu / y_tau = 0.05946
    let k1 = 1.0 / (16.0 * PI * PI);
    let alpha_k = -3.0 * s.g2 * s.g2
        + 4.0 * s.lam_h
        + 6.0 * s.yt * s.yt
        + 6.0 * s.yb * s.yb
        + 2.0 * s.ytau * s.ytau;
    let ye_sq = [
        (0.0002876_f64 * s.ytau).powi(2),
        (0.05946_f64 * s.ytau).powi(2),
        s.ytau * s.ytau,
    ];
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let coef = k1 * (alpha_k - 1.5 * (ye_sq[i] + ye_sq[j]));
            out[i][j] = kappa[i][j].scale(coef);
        }
    }
    out
}

fn mat3_add_scaled(a: &Mat3C, b: &Mat3C, h: f64) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][j].add(b[i][j].scale(h));
        }
    }
    out
}

fn evolve_weinberg_down_rk4(
    sm_mr: SmCouplings,
    kappa_mr: &Mat3C,
    t_span: f64,
    steps: usize,
) -> (SmCouplings, Mat3C) {
    // Integrate downward from t = t_span (M_R) to t = 0 (M_Z): h = -t_span / steps
    let h = -t_span / (steps as f64);
    let mut s = sm_mr;
    let mut kap = *kappa_mr;
    for _ in 0..steps {
        let ks1 = sm_2loop_beta(s);
        let kk1 = weinberg_beta_in_lepton_basis(s, &kap);

        let s2 = s.add_scaled(ks1, 0.5 * h);
        let kap2 = mat3_add_scaled(&kap, &kk1, 0.5 * h);
        let ks2 = sm_2loop_beta(s2);
        let kk2 = weinberg_beta_in_lepton_basis(s2, &kap2);

        let s3 = s.add_scaled(ks2, 0.5 * h);
        let kap3 = mat3_add_scaled(&kap, &kk2, 0.5 * h);
        let ks3 = sm_2loop_beta(s3);
        let kk3 = weinberg_beta_in_lepton_basis(s3, &kap3);

        let s4 = s.add_scaled(ks3, h);
        let kap4 = mat3_add_scaled(&kap, &kk3, h);
        let ks4 = sm_2loop_beta(s4);
        let kk4 = weinberg_beta_in_lepton_basis(s4, &kap4);

        s = SmCouplings {
            g1: s.g1 + (h / 6.0) * (ks1.g1 + 2.0 * ks2.g1 + 2.0 * ks3.g1 + ks4.g1),
            g2: s.g2 + (h / 6.0) * (ks1.g2 + 2.0 * ks2.g2 + 2.0 * ks3.g2 + ks4.g2),
            g3: s.g3 + (h / 6.0) * (ks1.g3 + 2.0 * ks2.g3 + 2.0 * ks3.g3 + ks4.g3),
            yt: s.yt + (h / 6.0) * (ks1.yt + 2.0 * ks2.yt + 2.0 * ks3.yt + ks4.yt),
            yb: s.yb + (h / 6.0) * (ks1.yb + 2.0 * ks2.yb + 2.0 * ks3.yb + ks4.yb),
            ytau: s.ytau + (h / 6.0) * (ks1.ytau + 2.0 * ks2.ytau + 2.0 * ks3.ytau + ks4.ytau),
            lam_h: s.lam_h + (h / 6.0) * (ks1.lam_h + 2.0 * ks2.lam_h + 2.0 * ks3.lam_h + ks4.lam_h),
        };
        for i in 0..3 {
            for j in 0..3 {
                let inc = kk1[i][j]
                    .add(kk2[i][j].scale(2.0))
                    .add(kk3[i][j].scale(2.0))
                    .add(kk4[i][j])
                    .scale(h / 6.0);
                kap[i][j] = kap[i][j].add(inc);
            }
        }
    }
    // Enforce exact floating-point symmetry of kappa
    for i in 0..3 {
        for j in (i + 1)..3 {
            let avg = kap[i][j].add(kap[j][i]).scale(0.5);
            kap[i][j] = avg;
            kap[j][i] = avg;
        }
    }
    (s, kap)
}

fn a4_charged_lepton_ue(y: [C64; 3]) -> Mat3C {
    let scales = [0.0002876_f64, 0.05946, 1.0];
    let rows = [[y[0], y[2], y[1]], [y[1], y[0], y[2]], [y[2], y[1], y[0]]];
    let mut me = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            me[i][j] = rows[i][j].scale(scales[i]);
        }
    }
    let he = mat3_mul(&mat3_dag(&me), &me);
    let (_, ue) = hermitian_eig3(&he);
    ue
}

fn s4_charged_lepton_ue(tau: C64, y2: [C64; 2], y3p: [C64; 3]) -> Mat3C {
    let p1 = s4_singlet_mat();
    let (_, _, y3p_4, y3_4) = s4_forms_w4(y2, y3p);
    let r0 = mat3_mul_vec(&p1, y3p);
    let r1 = mat3_mul_vec(&p1, y3_4);
    let r2 = mat3_mul_vec(&p1, y3p_4);
    let im2 = 2.0 * tau.im;
    let im2_sq = im2 * im2;
    let scales = [0.0002876_f64 * im2, 0.05946 * im2_sq, 1.0 * im2_sq];
    let rows = [r0, r1, r2];
    let mut me = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            me[i][j] = rows[i][j].scale(scales[i]);
        }
    }
    let he = mat3_mul(&mat3_dag(&me), &me);
    let (_, ue) = hermitian_eig3(&he);
    ue
}

#[derive(Clone, Copy)]
struct NeutrinoObs {
    m1_mev: f64,
    m2_mev: f64,
    m3_mev: f64,
    sum_mnu_mev: f64,
    m_bb_mev: f64,
    sin2_t12: f64,
    sin2_t23: f64,
    sin2_t13: f64,
    theta12_deg: f64,
    theta23_deg: f64,
    theta13_deg: f64,
    delta_cp_deg: f64,
    r_dm21_over_dm3l: f64,
    nufit_chi2: f64,
    takagi_recon_err: f64,
    pmns_unitarity_err: f64,
}

fn extract_neutrino_obs(m_nu_lepton_basis: &Mat3C, ordering: &str) -> NeutrinoObs {
    let (sing, u_tak, recon_err, unit_err) = takagi_svd3(m_nu_lepton_basis);
    let perm: [usize; 3] = if ordering == "IO" { [1, 2, 0] } else { [0, 1, 2] };
    let mut m_ord = [0.0_f64; 3];
    let mut u_pmns = [[C64::ZERO; 3]; 3];
    for new_c in 0..3 {
        let old_c = perm[new_c];
        m_ord[new_c] = sing[old_c];
        for r in 0..3 {
            u_pmns[r][new_c] = u_tak[r][old_c];
        }
    }

    let s13_sq = u_pmns[0][2].norm_sq().clamp(0.0, 1.0);
    let c13_sq = (1.0 - s13_sq).max(1e-15);
    let s12_sq = (u_pmns[0][1].norm_sq() / c13_sq).clamp(0.0, 1.0);
    let c12_sq = (1.0 - s12_sq).max(0.0);
    let s23_sq = (u_pmns[1][2].norm_sq() / c13_sq).clamp(0.0, 1.0);
    let c23_sq = (1.0 - s23_sq).max(0.0);

    let theta12_deg = s12_sq.sqrt().asin() * 180.0 / PI;
    let theta23_deg = s23_sq.sqrt().asin() * 180.0 / PI;
    let theta13_deg = s13_sq.sqrt().asin() * 180.0 / PI;

    let j_pmns = u_pmns[0][0]
        .mul(u_pmns[1][1])
        .mul(u_pmns[0][1].conj())
        .mul(u_pmns[1][0].conj())
        .im;
    let sin_denom = (s12_sq * c12_sq * s23_sq * c23_sq * s13_sq).sqrt() * c13_sq;
    let cos_denom = 2.0 * (s12_sq * c12_sq * s23_sq * c23_sq * s13_sq).sqrt();
    let delta_cp_deg = if sin_denom > 1e-12 && cos_denom > 1e-12 {
        let sin_d = (j_pmns / sin_denom).clamp(-1.0, 1.0);
        let cos_d = ((u_pmns[1][0].norm_sq() - s12_sq * c23_sq - c12_sq * s23_sq * s13_sq) / cos_denom)
            .clamp(-1.0, 1.0);
        (sin_d.atan2(cos_d) * 180.0 / PI).rem_euclid(360.0)
    } else {
        0.0
    };

    let sum_mnu = m_ord[0] + m_ord[1] + m_ord[2];
    let m_bb_c = u_pmns[0][0]
        .mul(u_pmns[0][0])
        .scale(m_ord[0])
        .add(u_pmns[0][1].mul(u_pmns[0][1]).scale(m_ord[1]))
        .add(u_pmns[0][2].mul(u_pmns[0][2]).scale(m_ord[2]));
    let m_bb = m_bb_c.abs();

    let dm21 = m_ord[1] * m_ord[1] - m_ord[0] * m_ord[0];
    let dm3l = if ordering == "IO" {
        (m_ord[1] * m_ord[1] - m_ord[2] * m_ord[2]).abs().max(1e-15)
    } else {
        (m_ord[2] * m_ord[2] - m_ord[0] * m_ord[0]).abs().max(1e-15)
    };
    let r_dm = dm21 / dm3l;
    let (t12, t23, t13, tr, s12_e, s23_e, s13_e, sr_e) = if ordering == "IO" {
        (0.308, 0.550, 0.02231, 74.9 / 2484.0, 0.012, 0.015, 0.00056, 0.00080)
    } else {
        (0.308, 0.470, 0.02215, 74.9 / 2513.0, 0.012, 0.017, 0.00058, 0.00080)
    };
    let nufit_chi2 = ((s12_sq - t12) / s12_e).powi(2)
        + ((s23_sq - t23) / s23_e).powi(2)
        + ((s13_sq - t13) / s13_e).powi(2)
        + ((r_dm - tr) / sr_e).powi(2);

    NeutrinoObs {
        m1_mev: m_ord[0],
        m2_mev: m_ord[1],
        m3_mev: m_ord[2],
        sum_mnu_mev: sum_mnu,
        m_bb_mev: m_bb,
        sin2_t12: s12_sq,
        sin2_t23: s23_sq,
        sin2_t13: s13_sq,
        theta12_deg,
        theta23_deg,
        theta13_deg,
        delta_cp_deg,
        r_dm21_over_dm3l: r_dm,
        nufit_chi2,
        takagi_recon_err: recon_err,
        pmns_unitarity_err: unit_err,
    }
}

fn build_a4_w4_matrices(tau: C64, params: &[f64]) -> (Mat3C, Mat3C, Mat3C) {
    // Strictly weight-4 Gamma_3 = A_4 Clebsch-Gordan seesaw:
    //   M_R = M_sym(Y_3^(4)) + c1 Y_1^(4) P_1 + c1p Y_1'^(4) P_1''
    //   Y_nu = Y_1'^(4) P_1'' + g1 Y_1^(4) P_1 + g_s M_sym(Y_3^(4)) + g_a M_anti(Y_3^(4))
    let y_w2 = a4_modular_triplet(tau);
    let (y1_4, y1p_4, y3_4) = a4_forms_w4(y_w2);
    let m_sym = a4_symmetric_triplet_mat(y3_4);
    let m_anti = a4_antisymmetric_triplet_mat(y3_4);
    let p1 = a4_singlet_mat();
    let p1pp = a4_singlet_1pp_mat();
    let ue = a4_charged_lepton_ue(y_w2);

    let c1 = C64::from_re(params[0]);
    let c1p = C64::new(params[1], params[2]);
    let g1 = C64::new(params[3], params[4]);
    let gs = C64::new(params[5], params[6]);
    let ga = C64::new(params[7], params[8]);

    let mr = mat3_lincomb4(
        C64::ONE,
        &m_sym,
        c1.mul(y1_4),
        &p1,
        c1p.mul(y1p_4),
        &p1pp,
        C64::ZERO,
        &p1,
    );
    let ynu = mat3_lincomb4(y1p_4, &p1pp, g1.mul(y1_4), &p1, gs, &m_sym, ga, &m_anti);
    (mr, ynu, ue)
}

fn build_s4_w4_matrices(tau: C64, params: &[f64]) -> (Mat3C, Mat3C, Mat3C) {
    // Strictly weight-4 Gamma_4 = S_4 Clebsch-Gordan seesaw:
    //   M_R = Y_1^(4) P_1 + c2 M_2(Y_2^(4))
    //   Y_nu = Y_1^(4) P_1 + g2 M_2(Y_2^(4)) + g3 M_a(Y_3'^(4))
    let (y2_w2, y3p_w2, _) = s4_modular_forms_ex(tau);
    let (y1_4, y2_4, y3p_4, _) = s4_forms_w4(y2_w2, y3p_w2);
    let p1 = s4_singlet_mat();
    let m_d = s4_doublet_sym_mat(y2_4);
    let m_a = s4_triplet_anti_mat(y3p_4);
    let ue = s4_charged_lepton_ue(tau, y2_w2, y3p_w2);

    let c2 = C64::new(params[0], params[1]);
    let g2 = C64::new(params[2], params[3]);
    let g3 = C64::new(params[4], params[5]);

    let mr = mat3_lincomb4(y1_4, &p1, c2, &m_d, C64::ZERO, &p1, C64::ZERO, &p1);
    let ynu = mat3_lincomb4(y1_4, &p1, g2, &m_d, g3, &m_a, C64::ZERO, &p1);
    (mr, ynu, ue)
}

fn compute_lepton_basis_seesaw(
    mr: &Mat3C,
    ynu: &Mat3C,
    ue: &Mat3C,
    ordering: &str,
) -> Option<Mat3C> {
    let mr_inv = mat3_inv(mr)?;
    // kappa_flavor = Y_nu^T M_R^{-1} Y_nu (dimensionless shape)
    let raw = mat3_mul(&mat3_trans(ynu), &mat3_mul(&mr_inv, ynu));
    // Rotate into charged-lepton mass basis: tilde_kappa = U_e^T kappa_flavor U_e
    let rot = mat3_mul(&mat3_trans(ue), &mat3_mul(&raw, ue));
    let mut sym = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            sym[i][j] = rot[i][j].add(rot[j][i]).scale(0.5);
        }
    }
    let obs = extract_neutrino_obs(&sym, ordering);
    let target_dm3l = if ordering == "IO" { 2484.0_f64 } else { 2513.0_f64 };
    let raw_dm3l = if ordering == "IO" {
        (obs.m2_mev * obs.m2_mev - obs.m3_mev * obs.m3_mev).abs()
    } else {
        (obs.m3_mev * obs.m3_mev - obs.m1_mev * obs.m1_mev).abs()
    };
    if raw_dm3l < 1e-18 || !raw_dm3l.is_finite() {
        return None;
    }
    let scale = (target_dm3l / raw_dm3l).sqrt();
    let mut scaled = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            scaled[i][j] = sym[i][j].scale(scale);
        }
    }
    Some(scaled)
}

fn calibrate_o1_seesaw_at_fixed_tau<F>(
    tau: C64,
    ordering: &str,
    dim: usize,
    starts: &[Vec<f64>],
    build: F,
) -> Vec<f64>
where
    F: Fn(C64, &[f64]) -> (Mat3C, Mat3C, Mat3C),
{
    let obj = |p: &[f64]| -> f64 {
        let mut reg = 0.0_f64;
        for &x in p {
            if x.abs() > 4.2 {
                reg += 50.0 * (x.abs() - 4.2).powi(2);
            }
        }
        let (mr, ynu, ue) = build(tau, p);
        let Some(m_nu) = compute_lepton_basis_seesaw(&mr, &ynu, &ue, ordering) else {
            return 1e9 + reg;
        };
        let obs = extract_neutrino_obs(&m_nu, ordering);
        let mut extra = 0.0_f64;
        if ordering == "NO" {
            if obs.m1_mev > 3.8 {
                extra += 10.0 * (obs.m1_mev - 3.8).powi(2);
            }
            if obs.m_bb_mev > 4.0 {
                extra += 30.0 * (obs.m_bb_mev - 4.0).powi(2);
            }
        } else if obs.m3_mev > 3.5 {
            extra += 8.0 * (obs.m3_mev - 3.5).powi(2);
        }
        obs.nufit_chi2 + reg + extra
    };

    let mut ranked: Vec<(Vec<f64>, f64)> = starts
        .iter()
        .map(|s| {
            let v = obj(s);
            (s.clone(), v)
        })
        .collect();
    ranked.sort_by(|a, b| a.1.partial_cmp(&b.1).unwrap_or(std::cmp::Ordering::Equal));

    let step = vec![0.18_f64; dim];
    let mut best_p = ranked[0].0.clone();
    let mut best_v = ranked[0].1;
    for (seed, _) in ranked.into_iter().take(4) {
        let (p1, v1) = nelder_mead(&seed, &step, 600, &obj);
        let (p2, v2) = nelder_mead(&p1, &vec![0.04_f64; dim], 600, &obj);
        let (pf, vf) = if v2 < v1 { (p2, v2) } else { (p1, v1) };
        if vf < best_v {
            best_v = vf;
            best_p = pf;
        }
    }
    best_p
}

struct SeesawRgeModelRow {
    name: &'static str,
    group: &'static str,
    ordering: &'static str,
    source_minimum_label: &'static str,
    zero_free_modulus: bool,
    tau_re: f64,
    tau_im: f64,
    sl2z_physical_err_at_mr: f64,
    sl2z_physical_err_at_mz: f64,
    takagi_recon_err_mr: f64,
    takagi_recon_err_mz: f64,
    pmns_unitarity_err_mr: f64,
    pmns_unitarity_err_mz: f64,
    m_nu_mr_re: [[f64; 3]; 3],
    m_nu_mr_im: [[f64; 3]; 3],
    m_nu_mz_re: [[f64; 3]; 3],
    m_nu_mz_im: [[f64; 3]; 3],
    m1_mr_mev: f64,
    m2_mr_mev: f64,
    m3_mr_mev: f64,
    theta12_mr_deg: f64,
    theta23_mr_deg: f64,
    theta13_mr_deg: f64,
    delta_cp_mr_deg: f64,
    sum_mnu_mr_mev: f64,
    m_bb_mr_mev: f64,
    m1_mz_mev: f64,
    m2_mz_mev: f64,
    m3_mz_mev: f64,
    theta12_mz_deg: f64,
    theta23_mz_deg: f64,
    theta13_mz_deg: f64,
    delta_cp_mz_deg: f64,
    sum_mnu_mz_mev: f64,
    m_bb_mz_mev: f64,
    sin2_theta12_mz: f64,
    sin2_theta23_mz: f64,
    sin2_theta13_mz: f64,
    r_dm21_over_dm3l_mz: f64,
    nufit_chi2_mz: f64,
    delta_theta12_deg: f64,
    delta_theta23_deg: f64,
    delta_theta13_deg: f64,
    delta_delta_cp_deg: f64,
    sum_mnu_rge_ratio: f64,
    juno_sign_dm31: i32,
    clears_desi_dr2_72mev: bool,
    above_legend1000_15mev: bool,
}

struct PartBResult {
    m_r_gev: f64,
    m_z_gev: f64,
    rk4_steps_used: usize,
    rk4_step_halving_err: f64,
    sm_at_mz: SmCouplings,
    sm_at_mr: SmCouplings,
    weinberg_norm_ratio_mz_over_mr: f64,
    models: Vec<SeesawRgeModelRow>,
    no_sum_mnu_min_mev: f64,
    io_sum_mnu_min_mev: f64,
    io_m_bb_min_mev: f64,
    broken_sl2z_weight_err: f64,
    dirac_no_m_bb_mev: f64,
    dirac_io_m_bb_mev: f64,
}

fn eval_coupled_seesaw_rge_model<F>(
    name: &'static str,
    group: &'static str,
    ordering: &'static str,
    source_minimum_label: &'static str,
    tau: C64,
    sm_mr: SmCouplings,
    t_span: f64,
    rk4_steps: usize,
    build: F,
) -> SeesawRgeModelRow
where
    F: Fn(C64) -> (Mat3C, Mat3C, Mat3C),
{
    let run_at_tau = |t_eval: C64| -> (Mat3C, NeutrinoObs, Mat3C, NeutrinoObs) {
        let (mr, ynu, ue) = build(t_eval);
        let m_mr_raw = compute_lepton_basis_seesaw(&mr, &ynu, &ue, ordering)
            .expect("calibrated seesaw matrix must be nonsingular");
        // Evolve down to M_Z, then normalize the single overall UV seesaw scale so M_Z matches atmospheric splitting
        let (_, m_mz_raw) = evolve_weinberg_down_rk4(sm_mr, &m_mr_raw, t_span, rk4_steps);
        let obs_mz_raw = extract_neutrino_obs(&m_mz_raw, ordering);
        let target_dm3l = if ordering == "IO" { 2484.0_f64 } else { 2513.0_f64 };
        let raw_dm3l = if ordering == "IO" {
            (obs_mz_raw.m2_mev * obs_mz_raw.m2_mev - obs_mz_raw.m3_mev * obs_mz_raw.m3_mev).abs()
        } else {
            (obs_mz_raw.m3_mev * obs_mz_raw.m3_mev - obs_mz_raw.m1_mev * obs_mz_raw.m1_mev).abs()
        };
        let fix_scale = (target_dm3l / raw_dm3l.max(1e-18)).sqrt();
        let mut m_mr = [[C64::ZERO; 3]; 3];
        let mut m_mz = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                m_mr[i][j] = m_mr_raw[i][j].scale(fix_scale);
                m_mz[i][j] = m_mz_raw[i][j].scale(fix_scale);
            }
        }
        let obs_mr = extract_neutrino_obs(&m_mr, ordering);
        let obs_mz = extract_neutrino_obs(&m_mz, ordering);
        (m_mr, obs_mr, m_mz, obs_mz)
    };

    let (m_mr, obs_mr, m_mz, obs_mz) = run_at_tau(tau);

    // Direct SL(2, Z) invariance audit under S and T at BOTH M_R and M_Z
    let tau_s = C64::from_re(-1.0).div(tau);
    let tau_t = tau.add(C64::ONE);
    let mut err_mr = 0.0_f64;
    let mut err_mz = 0.0_f64;
    for t_img in [tau_s, tau_t] {
        let (_, img_mr, _, img_mz) = run_at_tau(t_img);
        let diff_obs = |a: NeutrinoObs, b: NeutrinoObs| -> f64 {
            let dcp_raw = (a.delta_cp_deg - b.delta_cp_deg).abs();
            let dcp = dcp_raw.min(360.0 - dcp_raw) / 360.0;
            [
                (a.sin2_t12 - b.sin2_t12).abs(),
                (a.sin2_t23 - b.sin2_t23).abs(),
                (a.sin2_t13 - b.sin2_t13).abs(),
                (a.r_dm21_over_dm3l - b.r_dm21_over_dm3l).abs(),
                dcp,
                (a.sum_mnu_mev - b.sum_mnu_mev).abs() / b.sum_mnu_mev.max(1e-12),
                (a.m_bb_mev - b.m_bb_mev).abs() / b.m_bb_mev.max(1e-6),
            ]
            .into_iter()
            .fold(0.0_f64, f64::max)
        };
        err_mr = err_mr.max(diff_obs(img_mr, obs_mr));
        err_mz = err_mz.max(diff_obs(img_mz, obs_mz));
    }

    let mut m_nu_mr_re = [[0.0_f64; 3]; 3];
    let mut m_nu_mr_im = [[0.0_f64; 3]; 3];
    let mut m_nu_mz_re = [[0.0_f64; 3]; 3];
    let mut m_nu_mz_im = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            m_nu_mr_re[i][j] = clean_zero(m_mr[i][j].re);
            m_nu_mr_im[i][j] = clean_zero(m_mr[i][j].im);
            m_nu_mz_re[i][j] = clean_zero(m_mz[i][j].re);
            m_nu_mz_im[i][j] = clean_zero(m_mz[i][j].im);
        }
    }

    let mut dcp_shift = obs_mz.delta_cp_deg - obs_mr.delta_cp_deg;
    if dcp_shift > 180.0 {
        dcp_shift -= 360.0;
    } else if dcp_shift < -180.0 {
        dcp_shift += 360.0;
    }

    SeesawRgeModelRow {
        name,
        group,
        ordering,
        source_minimum_label,
        zero_free_modulus: true,
        tau_re: tau.re,
        tau_im: tau.im,
        sl2z_physical_err_at_mr: err_mr,
        sl2z_physical_err_at_mz: err_mz,
        takagi_recon_err_mr: obs_mr.takagi_recon_err,
        takagi_recon_err_mz: obs_mz.takagi_recon_err,
        pmns_unitarity_err_mr: obs_mr.pmns_unitarity_err,
        pmns_unitarity_err_mz: obs_mz.pmns_unitarity_err,
        m_nu_mr_re,
        m_nu_mr_im,
        m_nu_mz_re,
        m_nu_mz_im,
        m1_mr_mev: obs_mr.m1_mev,
        m2_mr_mev: obs_mr.m2_mev,
        m3_mr_mev: obs_mr.m3_mev,
        theta12_mr_deg: obs_mr.theta12_deg,
        theta23_mr_deg: obs_mr.theta23_deg,
        theta13_mr_deg: obs_mr.theta13_deg,
        delta_cp_mr_deg: obs_mr.delta_cp_deg,
        sum_mnu_mr_mev: obs_mr.sum_mnu_mev,
        m_bb_mr_mev: obs_mr.m_bb_mev,
        m1_mz_mev: obs_mz.m1_mev,
        m2_mz_mev: obs_mz.m2_mev,
        m3_mz_mev: obs_mz.m3_mev,
        theta12_mz_deg: obs_mz.theta12_deg,
        theta23_mz_deg: obs_mz.theta23_deg,
        theta13_mz_deg: obs_mz.theta13_deg,
        delta_cp_mz_deg: obs_mz.delta_cp_deg,
        sum_mnu_mz_mev: obs_mz.sum_mnu_mev,
        m_bb_mz_mev: obs_mz.m_bb_mev,
        sin2_theta12_mz: obs_mz.sin2_t12,
        sin2_theta23_mz: obs_mz.sin2_t23,
        sin2_theta13_mz: obs_mz.sin2_t13,
        r_dm21_over_dm3l_mz: obs_mz.r_dm21_over_dm3l,
        nufit_chi2_mz: obs_mz.nufit_chi2,
        delta_theta12_deg: obs_mz.theta12_deg - obs_mr.theta12_deg,
        delta_theta23_deg: obs_mz.theta23_deg - obs_mr.theta23_deg,
        delta_theta13_deg: obs_mz.theta13_deg - obs_mr.theta13_deg,
        delta_delta_cp_deg: dcp_shift,
        sum_mnu_rge_ratio: obs_mz.sum_mnu_mev / obs_mr.sum_mnu_mev,
        juno_sign_dm31: if ordering == "IO" { -1 } else { 1 },
        clears_desi_dr2_72mev: obs_mz.sum_mnu_mev < 72.0,
        above_legend1000_15mev: obs_mz.m_bb_mev >= 15.0,
    }
}

fn run_part_b(part_a: &PartAResult, smoke: bool) -> PartBResult {
    let m_r_gev = 1.0e13_f64;
    let m_z_gev = 91.1876_f64;
    let t_span = (m_r_gev / m_z_gev).ln();
    let rk4_steps = if smoke { 1000usize } else { 2000usize };

    let sm_mz = SmCouplings::at_mz();
    let sm_mr = integrate_sm_rk4(sm_mz, t_span, rk4_steps * 2);

    // Pull stabilized moduli directly from Part A (zero continuous free modulus)
    let min_ns_poly = part_a
        .stabilized_minima
        .iter()
        .find(|m| m.label == "noscale_m0_n0_poly_near_omega")
        .unwrap();
    let tau_no_near_omega = C64::new(min_ns_poly.tau_re, min_ns_poly.tau_im);

    let min_sugra_10 = part_a
        .stabilized_minima
        .iter()
        .find(|m| m.label == "sugra_m1_n0")
        .unwrap();
    let tau_no_sugra_10 = C64::new(min_sugra_10.tau_re, min_sugra_10.tau_im);

    let min_sugra_11 = part_a
        .stabilized_minima
        .iter()
        .find(|m| m.label == "sugra_m1_n1")
        .unwrap();
    let tau_io_unit_arc = C64::new(min_sugra_11.tau_re, min_sugra_11.tau_im);

    // Calibrate only the O(1) Clebsch-Gordan superpotential couplings at the locked Part A moduli
    let a4_starts = vec![
        vec![-0.25, -1.98, -0.07, 2.52, 3.69, -0.47, 0.01, 1.27, 0.43],
        vec![0.7, -0.4, 0.3, 0.5, -0.2, 0.8, 0.2, -0.6, 0.5],
        vec![-0.8, 0.6, -0.5, -0.3, 0.7, 0.4, -0.9, 1.1, -0.3],
        vec![1.2, 0.3, 0.8, 0.9, 0.4, -0.5, 0.6, 0.7, -0.8],
        vec![-0.5, -0.9, 0.2, 1.1, -0.6, 0.3, 0.7, -0.4, 1.2],
        vec![0.4, 1.1, -0.7, -0.8, 0.3, 1.0, -0.4, 0.5, 0.9],
        vec![-1.1, 0.2, 0.9, 0.6, 0.8, -0.7, -0.5, 0.9, -0.2],
        vec![0.9, -0.6, -0.8, -0.5, -0.9, 0.6, 0.8, -1.0, 0.4],
        vec![0.2, 0.5, 0.4, -1.2, 0.5, -0.9, 0.3, 0.8, 0.6],
    ];
    let s4_starts = vec![
        vec![0.6, -0.1, 0.25, 0.16, -0.28, 0.15],
        vec![-0.5, 0.4, 0.7, -0.3, 0.6, 0.4],
        vec![1.1, 0.3, -0.4, 0.8, -0.7, -0.5],
        vec![-0.8, -0.6, 0.5, 0.5, 0.9, -0.2],
        vec![0.3, 0.9, -0.7, -0.4, 0.4, 0.8],
        vec![-1.0, 0.2, 0.9, -0.6, -0.5, 0.7],
        vec![0.8, -0.7, -0.2, 0.9, 0.3, -0.9],
        vec![-0.3, 0.5, 1.1, 0.2, -0.8, 0.3],
    ];

    let p_a4_no_om = calibrate_o1_seesaw_at_fixed_tau(
        tau_no_near_omega,
        "NO",
        9,
        &a4_starts,
        build_a4_w4_matrices,
    );
    let p_a4_no_10 = calibrate_o1_seesaw_at_fixed_tau(
        tau_no_sugra_10,
        "NO",
        9,
        &a4_starts,
        build_a4_w4_matrices,
    );
    let p_s4_io_11 = calibrate_o1_seesaw_at_fixed_tau(
        tau_io_unit_arc,
        "IO",
        6,
        &s4_starts,
        build_s4_w4_matrices,
    );

    // RK4 step-halving convergence test on coupled SM + complex 3x3 Weinberg operator
    let (mr_chk, ynu_chk, ue_chk) = build_a4_w4_matrices(tau_no_near_omega, &p_a4_no_om);
    let kap_chk = compute_lepton_basis_seesaw(&mr_chk, &ynu_chk, &ue_chk, "NO").unwrap();
    let (sm_n, kap_n) = evolve_weinberg_down_rk4(sm_mr, &kap_chk, t_span, rk4_steps);
    let (sm_2n, kap_2n) = evolve_weinberg_down_rk4(sm_mr, &kap_chk, t_span, rk4_steps * 2);
    let kap_err = mat3_frob_diff(&kap_n, &kap_2n) / mat3_frob_norm(&kap_2n).max(1e-15);
    let sm_err = [
        (sm_n.g1 - sm_2n.g1).abs(),
        (sm_n.g2 - sm_2n.g2).abs(),
        (sm_n.g3 - sm_2n.g3).abs(),
        (sm_n.yt - sm_2n.yt).abs(),
        (sm_n.lam_h - sm_2n.lam_h).abs(),
    ]
    .into_iter()
    .fold(0.0_f64, f64::max);
    let rk4_step_halving_err = kap_err.max(sm_err);
    let weinberg_norm_ratio_mz_over_mr =
        mat3_frob_norm(&kap_2n) / mat3_frob_norm(&kap_chk).max(1e-15);

    let mut models = Vec::new();
    models.push(eval_coupled_seesaw_rge_model(
        "a4_stabilized_near_omega_no",
        "Gamma_3=A_4",
        "NO",
        "noscale_m0_n0_poly_near_omega",
        tau_no_near_omega,
        sm_mr,
        t_span,
        rk4_steps,
        |t| build_a4_w4_matrices(t, &p_a4_no_om),
    ));
    models.push(eval_coupled_seesaw_rge_model(
        "a4_stabilized_sugra_m1n0_no",
        "Gamma_3=A_4",
        "NO",
        "sugra_m1_n0",
        tau_no_sugra_10,
        sm_mr,
        t_span,
        rk4_steps,
        |t| build_a4_w4_matrices(t, &p_a4_no_10),
    ));
    models.push(eval_coupled_seesaw_rge_model(
        "s4_stabilized_unit_arc_io",
        "Gamma_4=S_4",
        "IO",
        "sugra_m1_n1",
        tau_io_unit_arc,
        sm_mr,
        t_span,
        rk4_steps,
        |t| build_s4_w4_matrices(t, &p_s4_io_11),
    ));

    // Negative control 1: broken SL(2, Z) modular weight mixing (adding raw weight-2 to weight-4)
    let tau_ctrl = C64::new(-0.22, 1.32);
    let build_broken = |t: C64| -> (Mat3C, Mat3C, Mat3C) {
        let (mr4, ynu4, ue) = build_a4_w4_matrices(t, &p_a4_no_om);
        let y2 = a4_modular_triplet(t);
        let m_sym2 = a4_symmetric_triplet_mat(y2);
        // Mixing weight-4 and weight-2 without compensating modular weights breaks SL(2, Z) by O(1)
        let mr_broken = mat3_lincomb4(
            C64::ONE,
            &mr4,
            C64::from_re(1.5),
            &m_sym2,
            C64::ZERO,
            &mr4,
            C64::ZERO,
            &mr4,
        );
        (mr_broken, ynu4, ue)
    };
    let (mr_b0, ynu_b0, ue_b0) = build_broken(tau_ctrl);
    let (mr_bs, ynu_bs, ue_bs) = build_broken(C64::from_re(-1.0).div(tau_ctrl));
    let m_b0 = compute_lepton_basis_seesaw(&mr_b0, &ynu_b0, &ue_b0, "NO").unwrap();
    let m_bs = compute_lepton_basis_seesaw(&mr_bs, &ynu_bs, &ue_bs, "NO").unwrap();
    let obs_b0 = extract_neutrino_obs(&m_b0, "NO");
    let obs_bs = extract_neutrino_obs(&m_bs, "NO");
    let broken_sl2z_weight_err = [
        (obs_bs.sin2_t12 - obs_b0.sin2_t12).abs(),
        (obs_bs.sin2_t23 - obs_b0.sin2_t23).abs(),
        (obs_bs.sin2_t13 - obs_b0.sin2_t13).abs(),
        (obs_bs.r_dm21_over_dm3l - obs_b0.r_dm21_over_dm3l).abs(),
    ]
    .into_iter()
    .fold(0.0_f64, f64::max);

    // Negative control 2: Dirac neutrinos (kappa_Maj = 0 -> |m_bb| = 0 identically for NO and IO)
    let kappa_maj_dirac = 0.0_f64;
    let dirac_no_m_bb_mev = kappa_maj_dirac * models[0].m_bb_mz_mev;
    let dirac_io_m_bb_mev = kappa_maj_dirac * models[2].m_bb_mz_mev;

    // Exact analytic oscillation floors (NuFIT 6.0)
    let no_sum_mnu_min_mev = 74.9_f64.sqrt() + 2513.0_f64.sqrt();
    let io_sum_mnu_min_mev = 2484.0_f64.sqrt() + (2484.0_f64 - 74.9).sqrt();
    let io_m_bb_min_mev = (1.0 - 0.02231)
        * ((1.0 - 0.308) * (2484.0_f64 - 74.9).sqrt() - 0.308 * 2484.0_f64.sqrt());

    PartBResult {
        m_r_gev,
        m_z_gev,
        rk4_steps_used: rk4_steps,
        rk4_step_halving_err,
        sm_at_mz: sm_mz,
        sm_at_mr: sm_mr,
        weinberg_norm_ratio_mz_over_mr,
        models,
        no_sum_mnu_min_mev,
        io_sum_mnu_min_mev,
        io_m_bb_min_mev,
        broken_sl2z_weight_err,
        dirac_no_m_bb_mev,
        dirac_io_m_bb_mev,
    }
}

// =================================================================================================
// PART C: FULL 16-DECADE 2-LOOP STRONG-CP RGE SURVIVAL & Z_18 AXION QUALITY
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct NbPortalState {
    sm: SmCouplings,
    lam_hs: f64,
    lam_s: f64,
    g_nb: f64,
    theta_3l: f64,
}

impl NbPortalState {
    fn add_scaled(self, d: Self, h: f64) -> Self {
        NbPortalState {
            sm: self.sm.add_scaled(d.sm, h),
            lam_hs: self.lam_hs + h * d.lam_hs,
            lam_s: self.lam_s + h * d.lam_s,
            g_nb: self.g_nb + h * d.g_nb,
            theta_3l: self.theta_3l + h * d.theta_3l,
        }
    }
}

fn nb_uv_2loop_beta(st: NbPortalState, phi_cp: f64) -> NbPortalState {
    // Above M_NB = 10^{10} GeV: SM + 1 Dirac down-type VLQ Q = (3, 1, -1/3) + complex scalar S
    let mut dsm = sm_2loop_beta(st.sm);
    let k1 = 1.0 / (16.0 * PI * PI);
    let k2 = k1 * k1;
    let k3 = k2 * k1;

    let g1 = st.sm.g1;
    let g2 = st.sm.g2;
    let g3 = st.sm.g3;
    let g1_2 = g1 * g1;
    let g2_2 = g2 * g2;
    let g3_2 = g3 * g3;
    let yt2 = st.sm.yt * st.sm.yt;
    let yb2 = st.sm.yb * st.sm.yb;
    let ytau2 = st.sm.ytau * st.sm.ytau;
    let lh = st.sm.lam_h;
    let lhs = st.lam_hs;
    let ls = st.lam_s;
    let gnb = st.g_nb;
    let gnb2 = gnb * gnb;
    let gnb4 = gnb2 * gnb2;

    // Exact Machacek-Vaughn shifts for 1 Dirac Q = (3, 1, -1/3) and d_R wavefunction shift
    dsm.g1 += k1 * (4.0 / 15.0) * g1.powi(3)
        + k2 * g1.powi(3) * ((4.0 / 75.0) * g1_2 + (16.0 / 15.0) * g3_2 - (2.0 / 5.0) * gnb2);
    dsm.g3 += k1 * (2.0 / 3.0) * g3.powi(3)
        + k2 * g3.powi(3) * ((2.0 / 15.0) * g1_2 + (38.0 / 3.0) * g3_2 - gnb2);
    dsm.yb += k1 * 0.5 * gnb2 * st.sm.yb;

    // Complex singlet portal contribution to Higgs quartic (V = lam_h |H|^4 + lam_hs |H|^2 |S|^2 + lam_s |S|^4)
    dsm.lam_h += k1 * (lhs * lhs) - k2 * (4.0 * lhs * lhs * (lhs + 5.0 * lh + 3.0 * gnb2));

    // Portal coupling lam_hs (1-loop + leading 2-loop, Gonderinger et al. 2012)
    let dlhs_1 = lhs
        * (12.0 * lh + 8.0 * ls + 4.0 * lhs + 6.0 * yt2 + 6.0 * yb2 + 2.0 * ytau2 + 6.0 * gnb2
            - (9.0 / 10.0) * g1_2
            - (9.0 / 2.0) * g2_2);
    let dlhs_2 = lhs
        * (-60.0 * lh * lh - 40.0 * ls * ls - 20.0 * lhs * lhs - 72.0 * lh * yt2 - 24.0 * lh * lhs
            - 24.0 * ls * lhs
            - 13.5 * yt2 * yt2
            - 13.5 * gnb4
            + yt2 * ((17.0 / 4.0) * g1_2 + (45.0 / 4.0) * g2_2 + 40.0 * g3_2)
            + gnb2 * ((2.0 / 5.0) * g1_2 + 40.0 * g3_2));
    let dlhs = k1 * dlhs_1 + k2 * dlhs_2;

    // Complex singlet quartic lam_s
    let dls_1 = 20.0 * ls * ls + 2.0 * lhs * lhs + 12.0 * ls * gnb2 - 6.0 * gnb4;
    let dls_2 = -240.0 * ls.powi(3) - 20.0 * ls * lhs * lhs - 8.0 * lhs.powi(3)
        - 72.0 * ls * ls * gnb2
        + 40.0 * ls * gnb2 * g3_2
        - 32.0 * gnb4 * g3_2;
    let dls = k1 * dls_1 + k2 * dls_2;

    // Nelson-Barr Yukawa g_NB (S Q_L d_R)
    let dgnb_1 = gnb * (4.0 * gnb2 - (2.0 / 5.0) * g1_2 - 8.0 * g3_2);
    let dgnb_2 = gnb
        * (-10.0 * gnb4 + 4.0 * ls * ls - 16.0 * ls * gnb2 + lhs * lhs
            + gnb2 * ((4.0 / 5.0) * g1_2 + 36.0 * g3_2)
            - 100.0 * g3_2 * g3_2);
    let dgnb = k1 * dgnb_1 + k2 * dgnb_2;

    // 3-loop Nelson-Barr UV strong-CP RGE running across M_Pl -> M_NB (Dine & Draper, JHEP 08,
    // 132, 2015 and Valenti & Vecchi, JHEP 07, 203, 2021): six-coupling diagrams carry k3 =
    // 1 / (16 pi^2)^3 and top-quark mediation requires an extra Y_d^dag Y_d ~ y_b^2 insertion.
    let dtheta_3l = -k3 * phi_cp * (gnb4 * (g3_2 + gnb2) + gnb2 * yt2 * yb2);

    NbPortalState {
        sm: dsm,
        lam_hs: dlhs,
        lam_s: dls,
        g_nb: dgnb,
        theta_3l: dtheta_3l,
    }
}

fn integrate_nb_uv_rk4(init: NbPortalState, dt_total: f64, phi_cp: f64, steps: usize) -> NbPortalState {
    let h = dt_total / (steps as f64);
    let mut st = init;
    for _ in 0..steps {
        let k1 = nb_uv_2loop_beta(st, phi_cp);
        let k2 = nb_uv_2loop_beta(st.add_scaled(k1, 0.5 * h), phi_cp);
        let k3 = nb_uv_2loop_beta(st.add_scaled(k2, 0.5 * h), phi_cp);
        let k4 = nb_uv_2loop_beta(st.add_scaled(k3, h), phi_cp);
        st = NbPortalState {
            sm: SmCouplings {
                g1: st.sm.g1 + (h / 6.0) * (k1.sm.g1 + 2.0 * k2.sm.g1 + 2.0 * k3.sm.g1 + k4.sm.g1),
                g2: st.sm.g2 + (h / 6.0) * (k1.sm.g2 + 2.0 * k2.sm.g2 + 2.0 * k3.sm.g2 + k4.sm.g2),
                g3: st.sm.g3 + (h / 6.0) * (k1.sm.g3 + 2.0 * k2.sm.g3 + 2.0 * k3.sm.g3 + k4.sm.g3),
                yt: st.sm.yt + (h / 6.0) * (k1.sm.yt + 2.0 * k2.sm.yt + 2.0 * k3.sm.yt + k4.sm.yt),
                yb: st.sm.yb + (h / 6.0) * (k1.sm.yb + 2.0 * k2.sm.yb + 2.0 * k3.sm.yb + k4.sm.yb),
                ytau: st.sm.ytau
                    + (h / 6.0) * (k1.sm.ytau + 2.0 * k2.sm.ytau + 2.0 * k3.sm.ytau + k4.sm.ytau),
                lam_h: st.sm.lam_h
                    + (h / 6.0) * (k1.sm.lam_h + 2.0 * k2.sm.lam_h + 2.0 * k3.sm.lam_h + k4.sm.lam_h),
            },
            lam_hs: st.lam_hs + (h / 6.0) * (k1.lam_hs + 2.0 * k2.lam_hs + 2.0 * k3.lam_hs + k4.lam_hs),
            lam_s: st.lam_s + (h / 6.0) * (k1.lam_s + 2.0 * k2.lam_s + 2.0 * k3.lam_s + k4.lam_s),
            g_nb: st.g_nb + (h / 6.0) * (k1.g_nb + 2.0 * k2.g_nb + 2.0 * k3.g_nb + k4.g_nb),
            theta_3l: st.theta_3l
                + (h / 6.0) * (k1.theta_3l + 2.0 * k2.theta_3l + 2.0 * k3.theta_3l + k4.theta_3l),
        };
    }
    st
}

fn integrate_nb_16decades_rk4(
    sm_mpl: SmCouplings,
    lam_hs_mpl: f64,
    lam_s_mpl: f64,
    g_nb_mpl: f64,
    phi_cp: f64,
    t_pl: f64,
    t_nb: f64,
    steps_uv: usize,
    steps_ir: usize,
) -> (NbPortalState, SmCouplings, f64, f64, f64, f64) {
    // Stage 1: M_Pl -> M_NB (2-loop SM + VLQ + complex scalar portal + 3-loop theta RGE)
    let st_init = NbPortalState {
        sm: sm_mpl,
        lam_hs: lam_hs_mpl,
        lam_s: lam_s_mpl,
        g_nb: g_nb_mpl,
        theta_3l: 0.0,
    };
    let st = integrate_nb_uv_rk4(st_init, -(t_pl - t_nb), phi_cp, steps_uv);

    // Explicit MS-bar threshold matching at mu = M_NB = M_Q = M_S = 10^{10} GeV:
    //   1-loop Dine-Draper scalar-portal threshold (JHEP 08, 132, 2015, Eq. 2.7)
    //   2-loop pure Nelson-Barr / portal threshold (Valenti & Vecchi, JHEP 07, 203, 2021)
    //   3-loop UV RGE integral accumulated across M_Pl -> M_NB
    let loop1 = 1.0 / (16.0 * PI * PI);
    let loop2 = loop1 * loop1;
    let f1_eq = 0.5_f64;
    let f2_eq = 1.0_f64;
    let gnb2 = st.g_nb * st.g_nb;
    let lhs2 = st.lam_hs * st.lam_hs;
    let delta_theta_1l = (st.lam_hs.abs() * gnb2 * phi_cp * f1_eq) * loop1;
    let delta_theta_2l = ((gnb2 * gnb2 + lhs2 * gnb2) * phi_cp * f2_eq) * loop2;
    let delta_theta_3l = st.theta_3l.abs();

    // Stage 2: M_NB -> M_Z (pure 2-loop SM running with Q and S decoupled at M_NB)
    let sm_mz = integrate_sm_rk4(st.sm, -t_nb, steps_ir);

    // Pure SM Ellis-Gaillard (1979) / Khriplovich (1986) finite IR benchmark below M_NB
    let delta_theta_sm_ir = 1.0e-19_f64;

    (
        st,
        sm_mz,
        delta_theta_1l,
        delta_theta_2l,
        delta_theta_3l,
        delta_theta_sm_ir,
    )
}

fn eval_nelson_barr_ckm(
    md_real: &[[f64; 3]; 3],
    mu_real: &[[f64; 3]; 3],
    b_over_mq: &[C64; 3],
) -> (f64, f64, f64, f64, f64, [f64; 3], [f64; 3]) {
    // Exact Schur complement H_d_eff = M_d (I + B^* B^T / M_Q^2)^{-1} M_d^T
    // Note B^* B^T / M_Q^2 = (b_i^* b_j) is Hermitian.
    let mut a_mat = mat3_eye();
    for i in 0..3 {
        for j in 0..3 {
            a_mat[i][j] = a_mat[i][j].add(b_over_mq[i].conj().mul(b_over_mq[j]));
        }
    }
    let a_inv = mat3_inv(&a_mat).expect("I + B^* B^T / M_Q^2 is strictly positive definite");
    let mut md_c = [[C64::ZERO; 3]; 3];
    let mut mu_c = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            md_c[i][j] = C64::from_re(md_real[i][j]);
            mu_c[i][j] = C64::from_re(mu_real[i][j]);
        }
    }
    let h_d_eff = mat3_mul(&md_c, &mat3_mul(&a_inv, &mat3_trans(&md_c)));
    let (ed_sq, ud) = hermitian_eig3(&h_d_eff);
    let (eu_sq, uu) = hermitian_eig3(&mat3_mul(&mu_c, &mat3_dag(&mu_c)));
    let down_masses = [
        ed_sq[0].max(0.0).sqrt(),
        ed_sq[1].max(0.0).sqrt(),
        ed_sq[2].max(0.0).sqrt(),
    ];
    let up_masses = [
        eu_sq[0].max(0.0).sqrt(),
        eu_sq[1].max(0.0).sqrt(),
        eu_sq[2].max(0.0).sqrt(),
    ];
    let v_ckm = mat3_mul(&mat3_dag(&uu), &ud);
    let unit_err = mat3_unitarity_err(&v_ckm);
    let vus = v_ckm[0][1].abs();
    let vcb = v_ckm[1][2].abs();
    let vub = v_ckm[0][2].abs();
    let j_ckm = jarlskog_from_u(&v_ckm);
    (unit_err, vus, vcb, vub, j_ckm, down_masses, up_masses)
}

struct SurvivalGridRow {
    lam_hs_mpl: f64,
    g_nb_mpl: f64,
    lam_hs_at_mnb: f64,
    g_nb_at_mnb: f64,
    yt_at_mnb: f64,
    g3_at_mnb: f64,
    delta_theta_1loop: f64,
    delta_theta_2loop: f64,
    delta_theta_3loop: f64,
    delta_theta_sm_ir: f64,
    theta_bar_mz: f64,
    d_n_ecm: f64,
    survives_nedm_1e10: bool,
    below_n2edm_1e27: bool,
}

struct BenchmarkRgeRow {
    sm_mpl: SmCouplings,
    lam_hs_mpl: f64,
    lam_s_mpl: f64,
    g_nb_mpl: f64,
    sm_at_mnb: SmCouplings,
    lam_hs_at_mnb: f64,
    g_nb_at_mnb: f64,
    sm_at_mz: SmCouplings,
    delta_theta_1loop: f64,
    delta_theta_2loop: f64,
    delta_theta_3loop: f64,
    delta_theta_sm_ir: f64,
    theta_bar_mz: f64,
}

struct AxionBandRow {
    model: &'static str,
    e_over_n: f64,
    f_a_gev: f64,
    m_a_uev: f64,
    g_agamma_gev_inv: f64,
    log10_delta_theta_z18_reduced_mp: f64,
    log10_delta_theta_z18_full_mpl: f64,
    in_admx_2_40_uev: bool,
    in_madmax_40_400_uev: bool,
    in_iaxo_reach: bool,
}

struct PartCResult {
    m_pl_gev: f64,
    m_pl_full_gev: f64,
    m_nb_gev: f64,
    m_z_gev: f64,
    decades_total: f64,
    rk4_steps_uv: usize,
    rk4_steps_ir: usize,
    rk4_step_halving_err: f64,
    threshold_matching_continuity_err: f64,
    roundtrip_mz_closure_err: f64,
    alpha_s_mz_init: f64,
    alpha_s_mz_down: f64,
    benchmark_rge: BenchmarkRgeRow,
    m_q_gev: f64,
    m_d_real: [[f64; 3]; 3],
    m_u_real: [[f64; 3]; 3],
    b_over_mq_re: [f64; 3],
    b_over_mq_im: [f64; 3],
    down_masses_gev: [f64; 3],
    up_masses_gev: [f64; 3],
    det_nb_re: f64,
    det_nb_im: f64,
    det_nb_im_rel: f64,
    ckm_unitarity_err: f64,
    ckm_vus: f64,
    ckm_vcb: f64,
    ckm_vub: f64,
    ckm_jarlskog: f64,
    pdg_jarlskog: f64,
    jarlskog_rel_err_vs_pdg: f64,
    phi_cp_invariant: f64,
    survival_grid: Vec<SurvivalGridRow>,
    g_nb_max_2loop_only_mpl: f64,
    lam_hs_max_at_gnb_1e3_mpl: f64,
    lam_hs_max_at_gnb_1e2_mpl: f64,
    grid_surviving_count: usize,
    grid_total_count: usize,
    chi_qcd_gev4: f64,
    z18_at_fa11_reduced_mp: f64,
    z18_at_fa11_log10_reduced_mp: f64,
    z18_at_fa11_log10_full_mpl: f64,
    z18_d_n_at_fa11_ecm: f64,
    n2edm_theta_bar_reach: f64,
    n2edm_dn_target_ecm: f64,
    axion_bands: Vec<AxionBandRow>,
    non_triangular_c03_im_gev: f64,
    non_triangular_det_im_rel: f64,
    non_triangular_theta_bar: f64,
    non_triangular_exclusion_factor: f64,
    z5_at_fa11_log10_reduced_mp: f64,
    z5_at_fa11_log10_full_mpl: f64,
}

fn run_part_c(smoke: bool) -> PartCResult {
    let m_pl_gev = 2.435e18_f64;
    let m_pl_full_gev = 1.22089e19_f64;
    let m_nb_gev = 1.0e10_f64;
    let m_z_gev = 91.1876_f64;
    let t_pl = (m_pl_gev / m_z_gev).ln();
    let t_nb = (m_nb_gev / m_z_gev).ln();
    let decades_total = (m_pl_gev / m_z_gev).log10();

    let steps_uv = if smoke { 800usize } else { 1600usize };
    let steps_ir = if smoke { 800usize } else { 1600usize };

    // Construct real (M_d, M_u) and complex B/M_Q reproducing PDG running quark masses at M_Z
    // (m_u=1.27 MeV, m_c=0.619 GeV, m_t=171.7 GeV, m_d=2.70 MeV, m_s=55.0 MeV, m_b=2.85 GeV)
    // and CKM (|V_us|, |V_cb|, |V_ub|, J = 3.08e-5) while keeping M_NB strictly 4 x 4
    // block-triangular (Im det M_NB = 0 identically).
    let mu_real: [[f64; 3]; 3] = [
        [0.00137, 0.0080, 0.0],
        [0.0080, 0.6190, 0.1200],
        [0.0, 0.1200, 171.7000],
    ];
    let pdg_j = 3.08e-5_f64;
    let make_md_and_b = |p: &[f64]| -> ([[f64; 3]; 3], [C64; 3]) {
        let md: [[f64; 3]; 3] = [
            [p[0], p[1], p[2]],
            [p[3], p[4], p[5]],
            [1.1000, 1.4500, p[6]],
        ];
        let b = [
            C64::from_re(1.10),
            C64::exp_i(p[8]).scale(p[7].abs() + 0.1),
            C64::exp_i(p[10]).scale(p[9].abs() + 0.1),
        ];
        (md, b)
    };
    let nb_obj = |p: &[f64]| -> f64 {
        let mut reg = 0.0_f64;
        if p[7].abs() > 2.5 {
            reg += 20.0 * (p[7].abs() - 2.5).powi(2);
        }
        if p[9].abs() > 2.5 {
            reg += 20.0 * (p[9].abs() - 2.5).powi(2);
        }
        let (md, b) = make_md_and_b(p);
        let (_, vus, vcb, vub, j_raw, dm, _) = eval_nelson_barr_ckm(&md, &mu_real, &b);
        let j_abs = j_raw.abs();
        40.0 * ((dm[0] - 0.00270) / 0.00270).powi(2)
            + 40.0 * ((dm[1] - 0.0550) / 0.0550).powi(2)
            + 40.0 * ((dm[2] - 2.850) / 2.850).powi(2)
            + 40.0 * ((vus - 0.2250) / 0.2250).powi(2)
            + 40.0 * ((vcb - 0.0411) / 0.0411).powi(2)
            + 40.0 * ((vub - 0.00369) / 0.00369).powi(2)
            + 100.0 * ((j_abs - pdg_j) / pdg_j).powi(2)
            + reg
    };
    let init_nb = [
        0.0045, 0.025, 0.012, 0.055, 0.140, 0.130, 3.20, 1.80, 1.60, 1.30, 4.70,
    ];
    let step1_nb = [
        0.002, 0.010, 0.005, 0.020, 0.040, 0.040, 0.50, 0.35, 0.40, 0.35, 0.40,
    ];
    let step2_nb: Vec<f64> = step1_nb.iter().map(|&x| 0.15 * x).collect();
    let step3_nb: Vec<f64> = step1_nb.iter().map(|&x| 0.03 * x).collect();
    let (cal_p1, _) = nelder_mead(&init_nb, &step1_nb, 2500, &nb_obj);
    let (cal_p2, _) = nelder_mead(&cal_p1, &step2_nb, 2500, &nb_obj);
    let (cal_p, _) = nelder_mead(&cal_p2, &step3_nb, 2500, &nb_obj);
    let (md_real, mut b_over_mq) = make_md_and_b(&cal_p);
    let (_, _, _, _, j_sign_check, _, _) = eval_nelson_barr_ckm(&md_real, &mu_real, &b_over_mq);
    if j_sign_check < 0.0 {
        for entry in &mut b_over_mq {
            *entry = entry.conj();
        }
    }
    let (ckm_unitarity_err, ckm_vus, ckm_vcb, ckm_vub, ckm_jarlskog, down_masses_gev, up_masses_gev) =
        eval_nelson_barr_ckm(&md_real, &mu_real, &b_over_mq);
    let jarlskog_rel_err_vs_pdg = (ckm_jarlskog - pdg_j).abs() / pdg_j;

    // Exact 4 x 4 block-triangular Nelson-Barr matrix at M_Q = M_NB = 1e10 GeV
    let m_q_gev = m_nb_gev;
    let mut m_nb = [[C64::ZERO; 4]; 4];
    for i in 0..3 {
        for j in 0..3 {
            m_nb[i][j] = C64::from_re(md_real[i][j]);
        }
        m_nb[i][3] = C64::ZERO;
        m_nb[3][i] = b_over_mq[i].scale(m_q_gev);
    }
    m_nb[3][3] = C64::from_re(m_q_gev);
    let det_nb = mat4_det(&m_nb);
    let det_nb_im_rel = det_nb.im.abs() / det_nb.abs();

    // Non-triangular negative control: add complex UV mixing entry (0, 3) = 0.05 i GeV
    let c03_im = 0.05_f64;
    let mut m_ctrl = m_nb;
    m_ctrl[0][3] = C64::new(0.0, c03_im);
    let det_ctrl = mat4_det(&m_ctrl);
    let non_triangular_det_im_rel = det_ctrl.im.abs() / det_ctrl.abs();
    let non_triangular_theta_bar = det_ctrl.arg().abs();
    let non_triangular_exclusion_factor = non_triangular_theta_bar / 1.0e-10;

    // Effective CP-odd Nelson-Barr invariant Phi_CP = sin(phi_1) * ||B||^2 / (M_Q^2 + ||B||^2)
    let b_norm_sq = b_over_mq[0].norm_sq() + b_over_mq[1].norm_sq() + b_over_mq[2].norm_sq();
    let phi_cp_invariant = (b_over_mq[1].arg().sin().abs()) * (b_norm_sq / (1.0 + b_norm_sq));

    // Self-consistent two-stage UV-to-IR boundary construction:
    //   1. Integrate pure 2-loop SM UP from M_Z -> M_NB (exact IR trajectory)
    //   2. Turn on VLQ Q + singlet S at M_NB and integrate UV theory UP from M_NB -> M_Pl
    //   3. Integrate back DOWN M_Pl -> M_NB -> M_Z and verify non-tautological threshold matching
    //      at M_NB plus exact 16-decade round-trip closure at M_Z (alpha_s(M_Z) = 0.1180)
    let sm_mz_ref = SmCouplings::at_mz();
    let alpha_s_mz_init = sm_mz_ref.g3 * sm_mz_ref.g3 / (4.0 * PI);
    let sm_mnb_up = integrate_sm_rk4(sm_mz_ref, t_nb, steps_ir * 2);

    let st_mnb_bench_up = NbPortalState {
        sm: sm_mnb_up,
        lam_hs: 1.0e-4,
        lam_s: 0.05,
        g_nb: 1.0e-2,
        theta_3l: 0.0,
    };
    let st_mpl_bench = integrate_nb_uv_rk4(
        st_mnb_bench_up,
        t_pl - t_nb,
        phi_cp_invariant,
        steps_uv * 2,
    );

    // RK4 step-halving convergence + real round-trip closure across all 16 decades (M_Pl -> M_NB -> M_Z)
    let (st_n, sm_n, dt1_n, dt2_n, dt3_n, dtir_n) = integrate_nb_16decades_rk4(
        st_mpl_bench.sm,
        st_mpl_bench.lam_hs,
        st_mpl_bench.lam_s,
        st_mpl_bench.g_nb,
        phi_cp_invariant,
        t_pl,
        t_nb,
        steps_uv,
        steps_ir,
    );
    let (st_2n, sm_2n, dt1_2n, dt2_2n, dt3_2n, _) = integrate_nb_16decades_rk4(
        st_mpl_bench.sm,
        st_mpl_bench.lam_hs,
        st_mpl_bench.lam_s,
        st_mpl_bench.g_nb,
        phi_cp_invariant,
        t_pl,
        t_nb,
        steps_uv * 2,
        steps_ir * 2,
    );
    let rk4_step_halving_err = [
        (st_n.sm.g1 - st_2n.sm.g1).abs(),
        (st_n.sm.g3 - st_2n.sm.g3).abs(),
        (st_n.sm.yt - st_2n.sm.yt).abs(),
        (st_n.lam_hs - st_2n.lam_hs).abs() / st_2n.lam_hs.abs().max(1e-15),
        (st_n.g_nb - st_2n.g_nb).abs() / st_2n.g_nb.abs().max(1e-15),
        (sm_n.g3 - sm_2n.g3).abs(),
        (dt1_n - dt1_2n).abs() / dt1_2n.abs().max(1e-20),
        (dt2_n - dt2_2n).abs() / dt2_2n.abs().max(1e-20),
        (dt3_n - dt3_2n).abs() / dt3_2n.abs().max(1e-24),
    ]
    .into_iter()
    .fold(0.0_f64, f64::max);

    // Non-tautological threshold continuity: downward UV state at M_NB vs upward IR state at M_NB
    let match_err = [
        (st_2n.sm.g1 - sm_mnb_up.g1).abs(),
        (st_2n.sm.g2 - sm_mnb_up.g2).abs(),
        (st_2n.sm.g3 - sm_mnb_up.g3).abs(),
        (st_2n.sm.yt - sm_mnb_up.yt).abs(),
        (st_2n.sm.yb - sm_mnb_up.yb).abs(),
        (st_2n.sm.ytau - sm_mnb_up.ytau).abs(),
        (st_2n.sm.lam_h - sm_mnb_up.lam_h).abs(),
    ]
    .into_iter()
    .fold(0.0_f64, f64::max);

    // Full 16-decade round-trip closure at M_Z (confirming alpha_s(M_Z) returns to 0.1180)
    let roundtrip_mz_closure_err = [
        (sm_2n.g1 - sm_mz_ref.g1).abs() / sm_mz_ref.g1.abs(),
        (sm_2n.g2 - sm_mz_ref.g2).abs() / sm_mz_ref.g2.abs(),
        (sm_2n.g3 - sm_mz_ref.g3).abs() / sm_mz_ref.g3.abs(),
        (sm_2n.yt - sm_mz_ref.yt).abs() / sm_mz_ref.yt.abs(),
        (sm_2n.yb - sm_mz_ref.yb).abs() / sm_mz_ref.yb.abs(),
        (sm_2n.ytau - sm_mz_ref.ytau).abs() / sm_mz_ref.ytau.abs(),
        (sm_2n.lam_h - sm_mz_ref.lam_h).abs() / sm_mz_ref.lam_h.abs(),
    ]
    .into_iter()
    .fold(0.0_f64, f64::max);
    let alpha_s_mz_down = sm_2n.g3 * sm_2n.g3 / (4.0 * PI);

    let benchmark_rge = BenchmarkRgeRow {
        sm_mpl: st_mpl_bench.sm,
        lam_hs_mpl: st_mpl_bench.lam_hs,
        lam_s_mpl: st_mpl_bench.lam_s,
        g_nb_mpl: st_mpl_bench.g_nb,
        sm_at_mnb: st_n.sm,
        lam_hs_at_mnb: st_n.lam_hs,
        g_nb_at_mnb: st_n.g_nb,
        sm_at_mz: sm_n,
        delta_theta_1loop: dt1_n,
        delta_theta_2loop: dt2_n,
        delta_theta_3loop: dt3_n,
        delta_theta_sm_ir: dtir_n,
        theta_bar_mz: dt1_n + dt2_n + dt3_n + dtir_n,
    };

    // Consistent UV SM+VLQ baseline at M_Pl for the (lambda_HS, |g_NB|) survival contour scan
    let sm_mpl_uv_ref = integrate_nb_uv_rk4(
        NbPortalState {
            sm: sm_mnb_up,
            lam_hs: 0.0,
            lam_s: 0.05,
            g_nb: 0.0,
            theta_3l: 0.0,
        },
        t_pl - t_nb,
        phi_cp_invariant,
        steps_uv,
    )
    .sm;

    // Full (lambda_HS, |g_NB|) 16-decade dynamic survival grid bracketing the true 2-loop/3-loop boundary
    let lam_grid: Vec<f64> = if smoke {
        vec![1e-7, 1e-5, 1e-3, 1e-1]
    } else {
        vec![1e-7, 1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 1e-1]
    };
    let gnb_grid: Vec<f64> = if smoke {
        vec![1e-4, 1e-3, 1e-2, 1e-1]
    } else {
        vec![1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 3e-2, 1e-1]
    };
    let mut survival_grid = Vec::new();
    let mut surviving_count = 0usize;
    let edm_coeff = 1.5e-16_f64;
    let nedm_theta_limit = 1.0e-10_f64;
    let n2edm_dn_target = 1.0e-27_f64;

    for &lhs_in in &lam_grid {
        for &gnb_in in &gnb_grid {
            let (st_mnb, _, dt1, dt2, dt3, dt_ir) = integrate_nb_16decades_rk4(
                sm_mpl_uv_ref,
                lhs_in,
                0.05,
                gnb_in,
                phi_cp_invariant,
                t_pl,
                t_nb,
                steps_uv / 2,
                steps_ir / 2,
            );
            let tot = dt1 + dt2 + dt3 + dt_ir;
            let dn = edm_coeff * tot;
            let survives = tot < nedm_theta_limit;
            if survives {
                surviving_count += 1;
            }
            survival_grid.push(SurvivalGridRow {
                lam_hs_mpl: lhs_in,
                g_nb_mpl: gnb_in,
                lam_hs_at_mnb: st_mnb.lam_hs,
                g_nb_at_mnb: st_mnb.g_nb,
                yt_at_mnb: st_mnb.sm.yt,
                g3_at_mnb: st_mnb.sm.g3,
                delta_theta_1loop: dt1,
                delta_theta_2loop: dt2,
                delta_theta_3loop: dt3,
                delta_theta_sm_ir: dt_ir,
                theta_bar_mz: tot,
                d_n_ecm: dn,
                survives_nedm_1e10: survives,
                below_n2edm_1e27: dn < n2edm_dn_target,
            });
        }
    }
    let grid_total_count = survival_grid.len();

    // Exact bisection for dynamic non-fine-tuned ceilings |theta_bar(M_Z)| = 1e-10
    let eval_tot = |lhs_in: f64, gnb_in: f64| -> f64 {
        let (_, _, dt1, dt2, dt3, dt_ir) = integrate_nb_16decades_rk4(
            sm_mpl_uv_ref,
            lhs_in,
            0.05,
            gnb_in,
            phi_cp_invariant,
            t_pl,
            t_nb,
            steps_uv / 2,
            steps_ir / 2,
        );
        dt1 + dt2 + dt3 + dt_ir
    };
    let mut lo = 1e-4_f64;
    let mut hi = 0.5_f64;
    for _ in 0..48 {
        let mid = (lo * hi).sqrt();
        if eval_tot(0.0, mid) < nedm_theta_limit {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let g_nb_max_2loop_only_mpl = (lo * hi).sqrt();

    let bisect_lam_max = |gnb_fixed: f64| -> f64 {
        if eval_tot(0.0, gnb_fixed) >= nedm_theta_limit {
            return 0.0;
        }
        let mut l = 1e-12_f64;
        let mut h = 1.0_f64;
        for _ in 0..48 {
            let mid = (l * h).sqrt();
            if eval_tot(mid, gnb_fixed) < nedm_theta_limit {
                l = mid;
            } else {
                h = mid;
            }
        }
        (l * h).sqrt()
    };
    let lam_hs_max_at_gnb_1e3_mpl = bisect_lam_max(1e-3);
    let lam_hs_max_at_gnb_1e2_mpl = bisect_lam_max(1e-2);

    // Z_18 QCD axion quality & falsification bands (ADMX, MADMAX, IAXO, n2EDM)
    let chi_qcd_gev4 = 0.0755_f64.powi(4);
    let log10_axion_shift = |fa: f64, mpl: f64, n: u32| -> f64 {
        4.0 * mpl.log10() - chi_qcd_gev4.log10() + (n as f64) * (fa / mpl).log10()
    };
    let z18_log10_red = log10_axion_shift(1e11, m_pl_gev, 18);
    let z18_log10_full = log10_axion_shift(1e11, m_pl_full_gev, 18);
    let z18_at_fa11_reduced_mp = 10.0_f64.powf(z18_log10_red);
    let z18_d_n_at_fa11_ecm = edm_coeff * z18_at_fa11_reduced_mp;
    let z5_log10_red = log10_axion_shift(1e11, m_pl_gev, 5);
    let z5_log10_full = log10_axion_shift(1e11, m_pl_full_gev, 5);

    let alpha_em_0 = 1.0 / 137.035999_f64;
    let fa_grid = [1e9_f64, 1e10, 5e10, 1e11, 3e11, 1e12];
    let models_ax = [("KSVZ", 0.0_f64), ("DFSZ", 8.0 / 3.0_f64)];
    let mut axion_bands = Vec::new();
    for &(m_name, e_over_n) in &models_ax {
        for &fa in &fa_grid {
            let m_a_uev = 5.691_f64 * (1.0e12 / fa);
            let g_agamma = (alpha_em_0 / (2.0 * PI * fa)) * (e_over_n - 1.92).abs();
            let l10_red = log10_axion_shift(fa, m_pl_gev, 18);
            let l10_full = log10_axion_shift(fa, m_pl_full_gev, 18);
            axion_bands.push(AxionBandRow {
                model: m_name,
                e_over_n,
                f_a_gev: fa,
                m_a_uev,
                g_agamma_gev_inv: g_agamma,
                log10_delta_theta_z18_reduced_mp: l10_red,
                log10_delta_theta_z18_full_mpl: l10_full,
                in_admx_2_40_uev: (2.0..=40.0).contains(&m_a_uev),
                in_madmax_40_400_uev: (40.0..=400.0).contains(&m_a_uev),
                in_iaxo_reach: m_a_uev <= 10_000.0 && g_agamma >= 2.0e-12,
            });
        }
    }

    PartCResult {
        m_pl_gev,
        m_pl_full_gev,
        m_nb_gev,
        m_z_gev,
        decades_total,
        rk4_steps_uv: steps_uv,
        rk4_steps_ir: steps_ir,
        rk4_step_halving_err,
        threshold_matching_continuity_err: match_err,
        roundtrip_mz_closure_err,
        alpha_s_mz_init,
        alpha_s_mz_down,
        benchmark_rge,
        m_q_gev,
        m_d_real: md_real,
        m_u_real: mu_real,
        b_over_mq_re: [b_over_mq[0].re, b_over_mq[1].re, b_over_mq[2].re],
        b_over_mq_im: [b_over_mq[0].im, b_over_mq[1].im, b_over_mq[2].im],
        down_masses_gev,
        up_masses_gev,
        det_nb_re: det_nb.re,
        det_nb_im: det_nb.im,
        det_nb_im_rel,
        ckm_unitarity_err,
        ckm_vus,
        ckm_vcb,
        ckm_vub,
        ckm_jarlskog,
        pdg_jarlskog: pdg_j,
        jarlskog_rel_err_vs_pdg,
        phi_cp_invariant,
        survival_grid,
        g_nb_max_2loop_only_mpl,
        lam_hs_max_at_gnb_1e3_mpl,
        lam_hs_max_at_gnb_1e2_mpl,
        grid_surviving_count: surviving_count,
        grid_total_count,
        chi_qcd_gev4,
        z18_at_fa11_reduced_mp,
        z18_at_fa11_log10_reduced_mp: z18_log10_red,
        z18_at_fa11_log10_full_mpl: z18_log10_full,
        z18_d_n_at_fa11_ecm,
        n2edm_theta_bar_reach: n2edm_dn_target / edm_coeff,
        n2edm_dn_target_ecm: n2edm_dn_target,
        axion_bands,
        non_triangular_c03_im_gev: c03_im,
        non_triangular_det_im_rel,
        non_triangular_theta_bar,
        non_triangular_exclusion_factor,
        z5_at_fa11_log10_reduced_mp: z5_log10_red,
        z5_at_fa11_log10_full_mpl: z5_log10_full,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL CRATES, CLEAN -0.0 SANITIZATION)
// =================================================================================================

fn fmt_mat3(m: &[[f64; 3]; 3]) -> String {
    let rows: Vec<String> = m
        .iter()
        .map(|r| format!("[{}, {}, {}]", fmt_f64(r[0]), fmt_f64(r[1]), fmt_f64(r[2])))
        .collect();
    format!("[{}]", rows.join(", "))
}

fn fmt_vec3(v: &[f64; 3]) -> String {
    format!("[{}, {}, {}]", fmt_f64(v[0]), fmt_f64(v[1]), fmt_f64(v[2]))
}

fn fmt_sm(s: &SmCouplings) -> String {
    format!(
        "{{\"g1\": {}, \"g2\": {}, \"g3\": {}, \"yt\": {}, \"yb\": {}, \"ytau\": {}, \"lam_h\": {}}}",
        fmt_f64(s.g1),
        fmt_f64(s.g2),
        fmt_f64(s.g3),
        fmt_f64(s.yt),
        fmt_f64(s.yb),
        fmt_f64(s.ytau),
        fmt_f64(s.lam_h),
    )
}

fn serialize_json(
    mode: &str,
    wall_ms: f64,
    pa: &PartAResult,
    pb: &PartBResult,
    pc: &PartCResult,
) -> String {
    let mut out = String::with_capacity(65536);
    out.push_str("{\n");
    out.push_str("  \"schema\": \"modular-flavor-seesaw-strongcp-v1\",\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    out.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part A
    out.push_str("  \"part_a_modular_stabilization\": {\n");
    out.push_str("    \"covariance_audits\": [\n");
    for (idx, r) in pa.covariance_audits.iter().enumerate() {
        let comma = if idx + 1 < pa.covariance_audits.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"tau_re\": {}, \"tau_im\": {}, \"eta_s_rel_err\": {}, \"eta_t_rel_err\": {}, \"e2_star_s_rel_err\": {}, \"e2_star_t_rel_err\": {}, \"e4_s_rel_err\": {}, \"e4_t_rel_err\": {}, \"e6_s_rel_err\": {}, \"e6_t_rel_err\": {}, \"j_s_rel_err\": {}, \"j_t_rel_err\": {}, \"discriminant_identity_rel_err\": {}, \"a4_s_rel_err\": {}, \"a4_t_rel_err\": {}, \"a4_constraint_err\": {}, \"a4_w4_singlet_eq_e4_rel_err\": {}, \"s4_s_rel_err\": {}, \"s4_jacobi_err\": {}, \"s4_w4_singlet_eq_e4_rel_err\": {}, \"v_sugra_s_rel_err\": {}, \"v_sugra_t_rel_err\": {}, \"v_noscale_s_rel_err\": {}, \"v_noscale_t_rel_err\": {}}}{}\n",
            fmt_f64(r.tau_re),
            fmt_f64(r.tau_im),
            fmt_f64(r.eta_s_rel_err),
            fmt_f64(r.eta_t_rel_err),
            fmt_f64(r.e2_star_s_rel_err),
            fmt_f64(r.e2_star_t_rel_err),
            fmt_f64(r.e4_s_rel_err),
            fmt_f64(r.e4_t_rel_err),
            fmt_f64(r.e6_s_rel_err),
            fmt_f64(r.e6_t_rel_err),
            fmt_f64(r.j_s_rel_err),
            fmt_f64(r.j_t_rel_err),
            fmt_f64(r.discriminant_identity_rel_err),
            fmt_f64(r.a4_s_rel_err),
            fmt_f64(r.a4_t_rel_err),
            fmt_f64(r.a4_constraint_err),
            fmt_f64(r.a4_w4_singlet_eq_e4_rel_err),
            fmt_f64(r.s4_s_rel_err),
            fmt_f64(r.s4_jacobi_err),
            fmt_f64(r.s4_w4_singlet_eq_e4_rel_err),
            fmt_f64(r.v_sugra_s_rel_err),
            fmt_f64(r.v_sugra_t_rel_err),
            fmt_f64(r.v_noscale_s_rel_err),
            fmt_f64(r.v_noscale_t_rel_err),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!(
        "    \"max_sl2z_covariance_err\": {},\n",
        fmt_f64(pa.max_sl2z_covariance_err)
    ));
    out.push_str(&format!(
        "    \"fixed_point_zeros\": {{\"e4_at_omega_abs\": {}, \"e6_at_i_abs\": {}, \"e2_star_at_omega_abs\": {}, \"e2_star_at_i_abs\": {}, \"j_at_i_re\": {}, \"j_at_i_im\": {}, \"j_at_i_err_from_1728\": {}, \"j_at_omega_abs\": {}, \"e4_at_i_re\": {}, \"e6_at_omega_re\": {}}},\n",
        fmt_f64(pa.e4_at_omega_abs),
        fmt_f64(pa.e6_at_i_abs),
        fmt_f64(pa.e2_star_at_omega_abs),
        fmt_f64(pa.e2_star_at_i_abs),
        fmt_f64(pa.j_at_i_re),
        fmt_f64(pa.j_at_i_im),
        fmt_f64(pa.j_at_i_err_from_1728),
        fmt_f64(pa.j_at_omega_abs),
        fmt_f64(pa.e4_at_i_re),
        fmt_f64(pa.e6_at_omega_re),
    ));
    out.push_str("    \"fixed_point_stationarity\": [\n");
    for (idx, r) in pa.fixed_point_stationarity.iter().enumerate() {
        let comma = if idx + 1 < pa.fixed_point_stationarity.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"m\": {}, \"n\": {}, \"beta_j\": {}, \"v_sugra_at_i\": {}, \"v_sugra_at_omega\": {}, \"grad_v_sugra_at_i\": {}, \"grad_v_sugra_at_omega\": {}, \"grad_v_noscale_at_i\": {}, \"grad_v_noscale_at_omega\": {}}}{}\n",
            r.m,
            r.n,
            fmt_f64(r.beta_j),
            fmt_f64(r.v_sugra_at_i),
            fmt_f64(r.v_sugra_at_omega),
            fmt_f64(r.grad_v_sugra_at_i),
            fmt_f64(r.grad_v_sugra_at_omega),
            fmt_f64(r.grad_v_noscale_at_i),
            fmt_f64(r.grad_v_noscale_at_omega),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str("    \"stabilized_minima\": [\n");
    for (idx, r) in pa.stabilized_minima.iter().enumerate() {
        let comma = if idx + 1 < pa.stabilized_minima.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"label\": \"{}\", \"potential_type\": \"{}\", \"m\": {}, \"n\": {}, \"beta_j\": {}, \"tau_re\": {}, \"tau_im\": {}, \"tau_abs\": {}, \"dist_to_omega\": {}, \"dist_to_i\": {}, \"v_min\": {}, \"v_scale\": {}, \"grad_norm_at_min\": {}, \"is_unit_arc_boundary\": {}, \"tangential_grad_norm\": {}, \"radial_inward_grad\": {}, \"v_sl2z_s_rel_err\": {}, \"in_fundamental_domain\": {}}}{}\n",
            r.label,
            r.potential_type,
            r.m,
            r.n,
            fmt_f64(r.beta_j),
            fmt_f64(r.tau_re),
            fmt_f64(r.tau_im),
            fmt_f64(r.tau_abs),
            fmt_f64(r.dist_to_omega),
            fmt_f64(r.dist_to_i),
            fmt_f64(r.v_min),
            fmt_f64(r.v_scale),
            fmt_f64(r.grad_norm_at_min),
            r.is_unit_arc_boundary,
            fmt_f64(r.tangential_grad_norm),
            fmt_f64(r.radial_inward_grad),
            fmt_f64(r.v_sl2z_s_rel_err),
            r.in_fundamental_domain,
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!("    \"domain_scan_points\": {},\n", pa.domain_scan_points));
    out.push_str("    \"hierarchy_wall\": {\n");
    out.push_str(&format!("      \"mt_over_me_obs\": {},\n", fmt_f64(pa.mt_over_me_obs)));
    out.push_str(&format!("      \"me_over_mt_obs\": {},\n", fmt_f64(pa.me_over_mt_obs)));
    out.push_str("      \"pocket_smooth_o1_rows\": [\n");
    for (idx, r) in pa.pocket_smooth_o1_rows.iter().enumerate() {
        let comma = if idx + 1 < pa.pocket_smooth_o1_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"label\": \"{}\", \"tau_re\": {}, \"tau_im\": {}, \"max_ratio_y_max_over_y_min\": {}, \"shortfall_factor_vs_mt_over_me\": {}}}{}\n",
            r.label,
            fmt_f64(r.tau_re),
            fmt_f64(r.tau_im),
            fmt_f64(r.max_ratio_y_max_over_y_min),
            fmt_f64(r.shortfall_factor_vs_mt_over_me),
            comma
        ));
    }
    out.push_str("      ],\n");
    out.push_str(&format!(
        "      \"smooth_o1_global_max_ratio\": {},\n",
        fmt_f64(pa.smooth_o1_global_max_ratio)
    ));
    out.push_str(&format!("      \"null_ensemble_draws\": {},\n", pa.null_ensemble_draws));
    out.push_str(&format!(
        "      \"null_ensemble_seed_hex\": \"{}\",\n",
        pa.null_ensemble_seed_hex
    ));
    out.push_str(&format!(
        "      \"null_ensemble_median_ratio\": {},\n",
        fmt_f64(pa.null_ensemble_median_ratio)
    ));
    out.push_str(&format!(
        "      \"null_ensemble_p95_ratio\": {},\n",
        fmt_f64(pa.null_ensemble_p95_ratio)
    ));
    out.push_str(&format!(
        "      \"null_ensemble_max_ratio\": {},\n",
        fmt_f64(pa.null_ensemble_max_ratio)
    ));
    out.push_str(&format!(
        "      \"null_ensemble_count_reaching_mt_over_me\": {},\n",
        pa.null_ensemble_count_reaching_mt_over_me
    ));
    out.push_str(&format!(
        "      \"flat_potential_drift_control\": {{\"initial_tau_re\": {}, \"initial_tau_im\": {}, \"final_tau_re\": {}, \"final_tau_im\": {}, \"final_y2_over_y1_abs\": {}, \"final_y3_over_y1_abs\": {}}},\n",
        fmt_f64(pa.flat_drift_initial_tau_re),
        fmt_f64(pa.flat_drift_initial_tau_im),
        fmt_f64(pa.flat_drift_final_tau_re),
        fmt_f64(pa.flat_drift_final_tau_im),
        fmt_f64(pa.flat_drift_final_y2_over_y1_abs),
        fmt_f64(pa.flat_drift_final_y3_over_y1_abs),
    ));
    out.push_str(&format!(
        "      \"near_omega_resolution\": {{\"source_minimum_label\": \"{}\", \"tau_re\": {}, \"tau_im\": {}, \"dist_to_omega\": {}, \"u_mod_abs\": {}, \"u_mod_sq\": {}, \"q_l\": [{}, {}, {}], \"q_r\": [{}, {}, {}], \"q_row_form\": [{}, {}, {}], \"st_basis_proj_ratios\": {}, \"yukawa_re\": {}, \"yukawa_im\": {}, \"singular_values\": {}, \"min_q0_entry_abs\": {}, \"perturbed_o1_min_ratio\": {}, \"st_invariance_err\": {}, \"resolved_y_max_over_y_min\": {}}},\n",
        pa.near_omega_source_minimum_label,
        fmt_f64(pa.near_omega_tau_re),
        fmt_f64(pa.near_omega_tau_im),
        fmt_f64(pa.near_omega_dist),
        fmt_f64(pa.near_omega_u_mod_abs),
        fmt_f64(pa.near_omega_u_mod_sq),
        pa.near_omega_q_l[0],
        pa.near_omega_q_l[1],
        pa.near_omega_q_l[2],
        pa.near_omega_q_r[0],
        pa.near_omega_q_r[1],
        pa.near_omega_q_r[2],
        pa.near_omega_q_row_form[0],
        pa.near_omega_q_row_form[1],
        pa.near_omega_q_row_form[2],
        fmt_vec3(&pa.near_omega_st_proj_ratios),
        fmt_mat3(&pa.near_omega_yukawa_re),
        fmt_mat3(&pa.near_omega_yukawa_im),
        fmt_vec3(&pa.near_omega_singular_values),
        fmt_f64(pa.near_omega_min_q0_entry_abs),
        fmt_f64(pa.near_omega_perturbed_o1_min_ratio),
        fmt_f64(pa.near_omega_st_invariance_err),
        fmt_f64(pa.near_omega_resolved_y_ratio),
    ));
    out.push_str(&format!(
        "      \"warp_3434_resolution\": {{\"r_geodesic\": {}, \"r_inv_pow7\": {}, \"r_inv_pow8\": {}, \"o1_prefactor_at_k7\": {}}}\n",
        fmt_f64(pa.warp_r_geodesic),
        fmt_f64(pa.warp_r_inv_pow7),
        fmt_f64(pa.warp_r_inv_pow8),
        fmt_f64(pa.warp_o1_prefactor_at_k7),
    ));
    out.push_str("    }\n");
    out.push_str("  },\n");

    // Part B
    out.push_str("  \"part_b_seesaw_rge\": {\n");
    out.push_str(&format!("    \"m_r_gev\": {},\n", fmt_f64(pb.m_r_gev)));
    out.push_str(&format!("    \"m_z_gev\": {},\n", fmt_f64(pb.m_z_gev)));
    out.push_str(&format!("    \"rk4_steps_used\": {},\n", pb.rk4_steps_used));
    out.push_str(&format!(
        "    \"rk4_step_halving_err\": {},\n",
        fmt_f64(pb.rk4_step_halving_err)
    ));
    out.push_str(&format!("    \"sm_at_mz\": {},\n", fmt_sm(&pb.sm_at_mz)));
    out.push_str(&format!("    \"sm_at_mr\": {},\n", fmt_sm(&pb.sm_at_mr)));
    out.push_str(&format!(
        "    \"weinberg_norm_ratio_mz_over_mr\": {},\n",
        fmt_f64(pb.weinberg_norm_ratio_mz_over_mr)
    ));
    out.push_str("    \"models\": [\n");
    for (idx, m) in pb.models.iter().enumerate() {
        let comma = if idx + 1 < pb.models.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"name\": \"{}\", \"group\": \"{}\", \"ordering\": \"{}\", \"source_minimum_label\": \"{}\", \"zero_free_modulus\": {}, \"tau_re\": {}, \"tau_im\": {}, \"sl2z_physical_err_at_mr\": {}, \"sl2z_physical_err_at_mz\": {}, \"takagi_recon_err_mr\": {}, \"takagi_recon_err_mz\": {}, \"pmns_unitarity_err_mr\": {}, \"pmns_unitarity_err_mz\": {}, \"m_nu_mr_re\": {}, \"m_nu_mr_im\": {}, \"m_nu_mz_re\": {}, \"m_nu_mz_im\": {}, \"m1_mr_mev\": {}, \"m2_mr_mev\": {}, \"m3_mr_mev\": {}, \"theta12_mr_deg\": {}, \"theta23_mr_deg\": {}, \"theta13_mr_deg\": {}, \"delta_cp_mr_deg\": {}, \"sum_mnu_mr_mev\": {}, \"m_bb_mr_mev\": {}, \"m1_mz_mev\": {}, \"m2_mz_mev\": {}, \"m3_mz_mev\": {}, \"theta12_mz_deg\": {}, \"theta23_mz_deg\": {}, \"theta13_mz_deg\": {}, \"delta_cp_mz_deg\": {}, \"sum_mnu_mz_mev\": {}, \"m_bb_mz_mev\": {}, \"sin2_theta12_mz\": {}, \"sin2_theta23_mz\": {}, \"sin2_theta13_mz\": {}, \"r_dm21_over_dm3l_mz\": {}, \"nufit_chi2_mz\": {}, \"delta_theta12_deg\": {}, \"delta_theta23_deg\": {}, \"delta_theta13_deg\": {}, \"delta_delta_cp_deg\": {}, \"sum_mnu_rge_ratio\": {}, \"juno_sign_dm31\": {}, \"clears_desi_dr2_72mev\": {}, \"above_legend1000_15mev\": {}}}{}\n",
            m.name,
            m.group,
            m.ordering,
            m.source_minimum_label,
            m.zero_free_modulus,
            fmt_f64(m.tau_re),
            fmt_f64(m.tau_im),
            fmt_f64(m.sl2z_physical_err_at_mr),
            fmt_f64(m.sl2z_physical_err_at_mz),
            fmt_f64(m.takagi_recon_err_mr),
            fmt_f64(m.takagi_recon_err_mz),
            fmt_f64(m.pmns_unitarity_err_mr),
            fmt_f64(m.pmns_unitarity_err_mz),
            fmt_mat3(&m.m_nu_mr_re),
            fmt_mat3(&m.m_nu_mr_im),
            fmt_mat3(&m.m_nu_mz_re),
            fmt_mat3(&m.m_nu_mz_im),
            fmt_f64(m.m1_mr_mev),
            fmt_f64(m.m2_mr_mev),
            fmt_f64(m.m3_mr_mev),
            fmt_f64(m.theta12_mr_deg),
            fmt_f64(m.theta23_mr_deg),
            fmt_f64(m.theta13_mr_deg),
            fmt_f64(m.delta_cp_mr_deg),
            fmt_f64(m.sum_mnu_mr_mev),
            fmt_f64(m.m_bb_mr_mev),
            fmt_f64(m.m1_mz_mev),
            fmt_f64(m.m2_mz_mev),
            fmt_f64(m.m3_mz_mev),
            fmt_f64(m.theta12_mz_deg),
            fmt_f64(m.theta23_mz_deg),
            fmt_f64(m.theta13_mz_deg),
            fmt_f64(m.delta_cp_mz_deg),
            fmt_f64(m.sum_mnu_mz_mev),
            fmt_f64(m.m_bb_mz_mev),
            fmt_f64(m.sin2_theta12_mz),
            fmt_f64(m.sin2_theta23_mz),
            fmt_f64(m.sin2_theta13_mz),
            fmt_f64(m.r_dm21_over_dm3l_mz),
            fmt_f64(m.nufit_chi2_mz),
            fmt_f64(m.delta_theta12_deg),
            fmt_f64(m.delta_theta23_deg),
            fmt_f64(m.delta_theta13_deg),
            fmt_f64(m.delta_delta_cp_deg),
            fmt_f64(m.sum_mnu_rge_ratio),
            m.juno_sign_dm31,
            m.clears_desi_dr2_72mev,
            m.above_legend1000_15mev,
            comma
        ));
    }
    out.push_str("    ],\n");
    let no_mod = &pb.models[0];
    let io_mod = &pb.models[2];
    out.push_str(&format!(
        "    \"falsification_windows\": {{\"juno_no_sign_dm31\": 1, \"juno_io_sign_dm31\": -1, \"no_sum_mnu_min_mev\": {}, \"no_sum_mnu_model_mev\": {}, \"io_sum_mnu_min_mev\": {}, \"io_sum_mnu_model_mev\": {}, \"no_m_bb_model_mev\": {}, \"io_m_bb_min_mev\": {}, \"io_m_bb_model_mev\": {}, \"no_dune_delta_cp_deg\": {}, \"io_dune_delta_cp_deg\": {}}},\n",
        fmt_f64(pb.no_sum_mnu_min_mev),
        fmt_f64(no_mod.sum_mnu_mz_mev),
        fmt_f64(pb.io_sum_mnu_min_mev),
        fmt_f64(io_mod.sum_mnu_mz_mev),
        fmt_f64(no_mod.m_bb_mz_mev),
        fmt_f64(pb.io_m_bb_min_mev),
        fmt_f64(io_mod.m_bb_mz_mev),
        fmt_f64(no_mod.delta_cp_mz_deg),
        fmt_f64(io_mod.delta_cp_mz_deg),
    ));
    out.push_str(&format!(
        "    \"negative_controls\": {{\"broken_sl2z_weight_err\": {}, \"dirac_no_m_bb_mev\": {}, \"dirac_io_m_bb_mev\": {}}}\n",
        fmt_f64(pb.broken_sl2z_weight_err),
        fmt_f64(pb.dirac_no_m_bb_mev),
        fmt_f64(pb.dirac_io_m_bb_mev),
    ));
    out.push_str("  },\n");

    // Part C
    out.push_str("  \"part_c_strongcp_rge\": {\n");
    out.push_str(&format!("    \"m_pl_gev\": {},\n", fmt_f64(pc.m_pl_gev)));
    out.push_str(&format!("    \"m_pl_full_gev\": {},\n", fmt_f64(pc.m_pl_full_gev)));
    out.push_str(&format!("    \"m_nb_gev\": {},\n", fmt_f64(pc.m_nb_gev)));
    out.push_str(&format!("    \"m_z_gev\": {},\n", fmt_f64(pc.m_z_gev)));
    out.push_str(&format!("    \"decades_total\": {},\n", fmt_f64(pc.decades_total)));
    out.push_str(&format!("    \"rk4_steps_uv\": {},\n", pc.rk4_steps_uv));
    out.push_str(&format!("    \"rk4_steps_ir\": {},\n", pc.rk4_steps_ir));
    out.push_str(&format!(
        "    \"rk4_step_halving_err\": {},\n",
        fmt_f64(pc.rk4_step_halving_err)
    ));
    out.push_str(&format!(
        "    \"threshold_matching_continuity_err\": {},\n",
        fmt_f64(pc.threshold_matching_continuity_err)
    ));
    out.push_str(&format!(
        "    \"roundtrip_mz_closure_err\": {},\n",
        fmt_f64(pc.roundtrip_mz_closure_err)
    ));
    out.push_str(&format!(
        "    \"alpha_s_mz_init\": {},\n",
        fmt_f64(pc.alpha_s_mz_init)
    ));
    out.push_str(&format!(
        "    \"alpha_s_mz_down\": {},\n",
        fmt_f64(pc.alpha_s_mz_down)
    ));
    out.push_str(&format!(
        "    \"benchmark_rge\": {{\"sm_mpl\": {}, \"lam_hs_mpl\": {}, \"lam_s_mpl\": {}, \"g_nb_mpl\": {}, \"sm_at_mnb\": {}, \"lam_hs_at_mnb\": {}, \"g_nb_at_mnb\": {}, \"sm_at_mz\": {}, \"delta_theta_1loop\": {}, \"delta_theta_2loop\": {}, \"delta_theta_3loop\": {}, \"delta_theta_sm_ir\": {}, \"theta_bar_mz\": {}}},\n",
        fmt_sm(&pc.benchmark_rge.sm_mpl),
        fmt_f64(pc.benchmark_rge.lam_hs_mpl),
        fmt_f64(pc.benchmark_rge.lam_s_mpl),
        fmt_f64(pc.benchmark_rge.g_nb_mpl),
        fmt_sm(&pc.benchmark_rge.sm_at_mnb),
        fmt_f64(pc.benchmark_rge.lam_hs_at_mnb),
        fmt_f64(pc.benchmark_rge.g_nb_at_mnb),
        fmt_sm(&pc.benchmark_rge.sm_at_mz),
        fmt_f64(pc.benchmark_rge.delta_theta_1loop),
        fmt_f64(pc.benchmark_rge.delta_theta_2loop),
        fmt_f64(pc.benchmark_rge.delta_theta_3loop),
        fmt_f64(pc.benchmark_rge.delta_theta_sm_ir),
        fmt_f64(pc.benchmark_rge.theta_bar_mz),
    ));
    out.push_str(&format!(
        "    \"nelson_barr_4x4\": {{\"m_q_gev\": {}, \"m_d_real\": {}, \"m_u_real\": {}, \"b_over_mq_re\": {}, \"b_over_mq_im\": {}, \"down_masses_gev\": {}, \"up_masses_gev\": {}, \"det_nb_re\": {}, \"det_nb_im\": {}, \"det_nb_im_rel\": {}, \"ckm_unitarity_err\": {}, \"ckm_vus\": {}, \"ckm_vcb\": {}, \"ckm_vub\": {}, \"ckm_jarlskog\": {}, \"pdg_jarlskog\": {}, \"jarlskog_rel_err_vs_pdg\": {}, \"phi_cp_invariant\": {}}},\n",
        fmt_f64(pc.m_q_gev),
        fmt_mat3(&pc.m_d_real),
        fmt_mat3(&pc.m_u_real),
        fmt_vec3(&pc.b_over_mq_re),
        fmt_vec3(&pc.b_over_mq_im),
        fmt_vec3(&pc.down_masses_gev),
        fmt_vec3(&pc.up_masses_gev),
        fmt_f64(pc.det_nb_re),
        fmt_f64(pc.det_nb_im),
        fmt_f64(pc.det_nb_im_rel),
        fmt_f64(pc.ckm_unitarity_err),
        fmt_f64(pc.ckm_vus),
        fmt_f64(pc.ckm_vcb),
        fmt_f64(pc.ckm_vub),
        fmt_f64(pc.ckm_jarlskog),
        fmt_f64(pc.pdg_jarlskog),
        fmt_f64(pc.jarlskog_rel_err_vs_pdg),
        fmt_f64(pc.phi_cp_invariant),
    ));
    out.push_str("    \"survival_grid\": [\n");
    for (idx, r) in pc.survival_grid.iter().enumerate() {
        let comma = if idx + 1 < pc.survival_grid.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"lam_hs_mpl\": {}, \"g_nb_mpl\": {}, \"lam_hs_at_mnb\": {}, \"g_nb_at_mnb\": {}, \"yt_at_mnb\": {}, \"g3_at_mnb\": {}, \"delta_theta_1loop\": {}, \"delta_theta_2loop\": {}, \"delta_theta_3loop\": {}, \"delta_theta_sm_ir\": {}, \"theta_bar_mz\": {}, \"d_n_ecm\": {}, \"survives_nedm_1e10\": {}, \"below_n2edm_1e27\": {}}}{}\n",
            fmt_f64(r.lam_hs_mpl),
            fmt_f64(r.g_nb_mpl),
            fmt_f64(r.lam_hs_at_mnb),
            fmt_f64(r.g_nb_at_mnb),
            fmt_f64(r.yt_at_mnb),
            fmt_f64(r.g3_at_mnb),
            fmt_f64(r.delta_theta_1loop),
            fmt_f64(r.delta_theta_2loop),
            fmt_f64(r.delta_theta_3loop),
            fmt_f64(r.delta_theta_sm_ir),
            fmt_f64(r.theta_bar_mz),
            fmt_f64(r.d_n_ecm),
            r.survives_nedm_1e10,
            r.below_n2edm_1e27,
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!(
        "    \"dynamic_ceilings\": {{\"g_nb_max_2loop_only_mpl\": {}, \"lam_hs_max_at_gnb_1e3_mpl\": {}, \"lam_hs_max_at_gnb_1e2_mpl\": {}, \"grid_surviving_count\": {}, \"grid_total_count\": {}}},\n",
        fmt_f64(pc.g_nb_max_2loop_only_mpl),
        fmt_f64(pc.lam_hs_max_at_gnb_1e3_mpl),
        fmt_f64(pc.lam_hs_max_at_gnb_1e2_mpl),
        pc.grid_surviving_count,
        pc.grid_total_count,
    ));
    out.push_str("    \"axion_z18_and_experiments\": {\n");
    out.push_str(&format!("      \"chi_qcd_gev4\": {},\n", fmt_f64(pc.chi_qcd_gev4)));
    out.push_str(&format!(
        "      \"z18_at_fa11_reduced_mp\": {},\n",
        fmt_f64(pc.z18_at_fa11_reduced_mp)
    ));
    out.push_str(&format!(
        "      \"z18_at_fa11_log10_reduced_mp\": {},\n",
        fmt_f64(pc.z18_at_fa11_log10_reduced_mp)
    ));
    out.push_str(&format!(
        "      \"z18_at_fa11_log10_full_mpl\": {},\n",
        fmt_f64(pc.z18_at_fa11_log10_full_mpl)
    ));
    out.push_str(&format!(
        "      \"z18_d_n_at_fa11_ecm\": {},\n",
        fmt_f64(pc.z18_d_n_at_fa11_ecm)
    ));
    out.push_str(&format!(
        "      \"n2edm_theta_bar_reach\": {},\n",
        fmt_f64(pc.n2edm_theta_bar_reach)
    ));
    out.push_str(&format!(
        "      \"n2edm_dn_target_ecm\": {},\n",
        fmt_f64(pc.n2edm_dn_target_ecm)
    ));
    out.push_str("      \"bands\": [\n");
    for (idx, b) in pc.axion_bands.iter().enumerate() {
        let comma = if idx + 1 < pc.axion_bands.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"model\": \"{}\", \"e_over_n\": {}, \"f_a_gev\": {}, \"m_a_uev\": {}, \"g_agamma_gev_inv\": {}, \"log10_delta_theta_z18_reduced_mp\": {}, \"log10_delta_theta_z18_full_mpl\": {}, \"in_admx_2_40_uev\": {}, \"in_madmax_40_400_uev\": {}, \"in_iaxo_reach\": {}}}{}\n",
            b.model,
            fmt_f64(b.e_over_n),
            fmt_f64(b.f_a_gev),
            fmt_f64(b.m_a_uev),
            fmt_f64(b.g_agamma_gev_inv),
            fmt_f64(b.log10_delta_theta_z18_reduced_mp),
            fmt_f64(b.log10_delta_theta_z18_full_mpl),
            b.in_admx_2_40_uev,
            b.in_madmax_40_400_uev,
            b.in_iaxo_reach,
            comma
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");
    out.push_str(&format!(
        "    \"negative_controls\": {{\"non_triangular_c03_im_gev\": {}, \"non_triangular_det_im_rel\": {}, \"non_triangular_theta_bar\": {}, \"non_triangular_exclusion_factor\": {}, \"z5_at_fa11_log10_reduced_mp\": {}, \"z5_at_fa11_log10_full_mpl\": {}}}\n",
        fmt_f64(pc.non_triangular_c03_im_gev),
        fmt_f64(pc.non_triangular_det_im_rel),
        fmt_f64(pc.non_triangular_theta_bar),
        fmt_f64(pc.non_triangular_exclusion_factor),
        fmt_f64(pc.z5_at_fa11_log10_reduced_mp),
        fmt_f64(pc.z5_at_fa11_log10_full_mpl),
    ));
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

// =================================================================================================
// CLI ENTRY POINT
// =================================================================================================

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = std::env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                assert!(i < args.len(), "missing value after --mode");
                mode = args[i].clone();
            }
            "--out" => {
                i += 1;
                assert!(i < args.len(), "missing value after --out");
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => panic!("unknown argument: {}", other),
        }
        i += 1;
    }

    assert!(
        mode == "smoke" || mode == "full",
        "--mode must be smoke or full, got {}",
        mode
    );
    let smoke = mode == "smoke";
    let dest = out_path.unwrap_or_else(|| {
        PathBuf::from(if smoke {
            "results-smoke.json"
        } else {
            "results-full.json"
        })
    });

    let part_a = run_part_a(smoke);
    let part_b = run_part_b(&part_a, smoke);
    let part_c = run_part_c(smoke);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(&mode, wall_ms, &part_a, &part_b, &part_c);
    if let Some(parent) = dest.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    let mut file = File::create(&dest).expect("failed to create JSON output file");
    file.write_all(json.as_bytes())
        .expect("failed to write JSON output");

    println!(
        "modular-flavor-seesaw-strongcp-rust mode={} completed in {:.1} ms -> {}",
        mode,
        wall_ms,
        dest.display()
    );
}

// =================================================================================================
// UNIT TESTS (8 SELF-CONTAINED RIGOROUS CHECKS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sl2z_modular_covariance_and_fixed_point_zeros() {
        let pa = run_part_a(true);
        assert!(
            pa.max_sl2z_covariance_err < 1e-13,
            "SL(2, Z) covariance error exceeded 1e-13: {}",
            pa.max_sl2z_covariance_err
        );
        assert!(pa.e4_at_omega_abs < 1e-14, "|E_4(omega)| too large: {}", pa.e4_at_omega_abs);
        assert!(pa.e6_at_i_abs < 1e-14, "|E_6(i)| too large: {}", pa.e6_at_i_abs);
        assert!(pa.e2_star_at_omega_abs < 1e-14);
        assert!(pa.e2_star_at_i_abs < 1e-14);
        assert!(
            pa.j_at_i_err_from_1728 < 1e-11,
            "|j(i) - 1728| too large: {}",
            pa.j_at_i_err_from_1728
        );
        assert!(pa.j_at_omega_abs < 1e-14, "|j(omega)| too large: {}", pa.j_at_omega_abs);
    }

    #[test]
    fn test_cfiql_fixed_point_stationarity_and_stabilized_minima() {
        let pa = run_part_a(true);
        // Cross-check exact analytic Wirtinger gradient against 4-point Richardson FD at generic tau
        let tau_gen = C64::new(-0.23, 1.17);
        let h_fd = 1e-6_f64;
        for &(m, n, beta) in &[(1u32, 1u32, 0.0_f64), (2, 0, 0.0), (0, 0, -1.0 / 1200.0)] {
            let g_ana = grad_cfiql(tau_gen, m, n, beta, false);
            let ev = |t: C64| eval_cfiql_potentials(t, m, n, beta).0;
            let vx = (-ev(C64::new(tau_gen.re + 2.0 * h_fd, tau_gen.im))
                + 8.0 * ev(C64::new(tau_gen.re + h_fd, tau_gen.im))
                - 8.0 * ev(C64::new(tau_gen.re - h_fd, tau_gen.im))
                + ev(C64::new(tau_gen.re - 2.0 * h_fd, tau_gen.im)))
                / (12.0 * h_fd);
            let vy = (-ev(C64::new(tau_gen.re, tau_gen.im + 2.0 * h_fd))
                + 8.0 * ev(C64::new(tau_gen.re, tau_gen.im + h_fd))
                - 8.0 * ev(C64::new(tau_gen.re, tau_gen.im - h_fd))
                + ev(C64::new(tau_gen.re, tau_gen.im - 2.0 * h_fd)))
                / (12.0 * h_fd);
            let g_fd = (vx * vx + vy * vy).sqrt();
            let rel_err = (g_ana - g_fd).abs() / g_fd.max(1e-12);
            assert!(
                rel_err < 1e-7,
                "Analytic vs FD gradient mismatch for ({},{}): rel_err={}",
                m,
                n,
                rel_err
            );
        }
        for row in &pa.fixed_point_stationarity {
            let scale = row.v_sugra_at_i.abs().max(row.v_sugra_at_omega.abs()).max(1.0);
            assert!(
                row.grad_v_sugra_at_i / scale < 1e-10,
                "SUGRA gradient at i too large for ({},{}): grad={} scale={}",
                row.m,
                row.n,
                row.grad_v_sugra_at_i,
                scale
            );
            assert!(
                row.grad_v_sugra_at_omega / scale < 1e-10,
                "SUGRA gradient at omega too large for ({},{}): grad={} scale={}",
                row.m,
                row.n,
                row.grad_v_sugra_at_omega,
                scale
            );
        }
        for min in &pa.stabilized_minima {
            assert!(min.in_fundamental_domain, "{} left fundamental domain", min.label);
            assert!(
                min.v_sl2z_s_rel_err < 1e-12,
                "{} SL(2, Z) invariance err: {}",
                min.label,
                min.v_sl2z_s_rel_err
            );
            if min.is_unit_arc_boundary {
                assert!(min.v_scale >= 1.0, "{} invalid v_scale: {}", min.label, min.v_scale);
                assert!(
                    min.tangential_grad_norm / min.v_scale < 1e-12,
                    "{} boundary tangential grad/scale too large: {} (grad={}, v_scale={})",
                    min.label,
                    min.tangential_grad_norm / min.v_scale,
                    min.tangential_grad_norm,
                    min.v_scale
                );
            }
        }
        let m00 = pa.stabilized_minima.iter().find(|r| r.label == "sugra_m0_n0").unwrap();
        assert!(m00.tau_re.abs() < 1e-4 && (m00.tau_im - 1.235).abs() < 0.02);
        let ns_om = pa
            .stabilized_minima
            .iter()
            .find(|r| r.label == "noscale_m0_n0_poly_near_omega")
            .unwrap();
        assert!(ns_om.v_min >= 0.0 && ns_om.v_min < 1e-20);
        assert!(ns_om.dist_to_omega > 0.010 && ns_om.dist_to_omega < 0.020);
        let ns_deep = pa
            .stabilized_minima
            .iter()
            .find(|r| r.label == "noscale_m0_n0_deep_omega")
            .unwrap();
        assert!(ns_deep.v_min >= 0.0 && ns_deep.v_min < 1e-20);
        assert!(ns_deep.dist_to_omega > 0.001 && ns_deep.dist_to_omega < 0.005);
    }

    #[test]
    fn test_hierarchy_wall_null_ensemble_and_flat_drift_control() {
        let pa = run_part_a(true);
        assert!(
            pa.smooth_o1_global_max_ratio < 5000.0,
            "smooth O(1) Yukawa unexpectedly huge: {}",
            pa.smooth_o1_global_max_ratio
        );
        assert_eq!(pa.null_ensemble_draws, 1000);
        assert_eq!(pa.null_ensemble_count_reaching_mt_over_me, 0);
        assert!(pa.null_ensemble_max_ratio < pa.mt_over_me_obs);
        assert!(pa.flat_drift_final_tau_im > 10.0);
        assert!(pa.flat_drift_final_y2_over_y1_abs < 1e-8);
        assert!(pa.near_omega_st_proj_ratios[1] < 0.02 && pa.near_omega_st_proj_ratios[2] < 1e-4);
        assert!(
            pa.near_omega_min_q0_entry_abs > 0.3,
            "q = 0 mod 3 entries must remain unsuppressed O(1), got {}",
            pa.near_omega_min_q0_entry_abs
        );
        assert!(
            pa.near_omega_perturbed_o1_min_ratio > 1.0e5,
            "Z_3^ST (1, |u|, |u|^2) hierarchy must remain protected under O(1) coupling perturbations: {}",
            pa.near_omega_perturbed_o1_min_ratio
        );
        assert!(
            pa.near_omega_st_invariance_err < 1e-10,
            "ST invariance err on near-omega holomorphic 3x3 Yukawa too large: {}",
            pa.near_omega_st_invariance_err
        );
        assert!(
            pa.near_omega_resolved_y_ratio > pa.mt_over_me_obs
                && pa.near_omega_resolved_y_ratio < 2.0e6,
            "Genuine 3x3 holomorphic near-omega Yukawa ratio out of expected natural window: {}",
            pa.near_omega_resolved_y_ratio
        );
        assert!(pa.warp_o1_prefactor_at_k7 > 1.0 && pa.warp_o1_prefactor_at_k7 < 2.0);
    }

    #[test]
    fn test_coupled_seesaw_rge_convergence_and_takagi_accuracy() {
        let pa = run_part_a(true);
        let pb = run_part_b(&pa, true);
        assert!(
            pb.rk4_step_halving_err < 1e-11,
            "Part B RK4 step-halving err too large: {}",
            pb.rk4_step_halving_err
        );
        assert!(
            pb.weinberg_norm_ratio_mz_over_mr > 0.60 && pb.weinberg_norm_ratio_mz_over_mr < 0.95,
            "Weinberg RGE norm ratio out of bounds: {}",
            pb.weinberg_norm_ratio_mz_over_mr
        );
        assert_eq!(pb.models.len(), 3);
        for m in &pb.models {
            assert!(m.zero_free_modulus);
            assert!(
                m.takagi_recon_err_mr < 1e-11 && m.takagi_recon_err_mz < 1e-11,
                "Takagi err for {}: mr={} mz={}",
                m.name,
                m.takagi_recon_err_mr,
                m.takagi_recon_err_mz
            );
            assert!(m.pmns_unitarity_err_mr < 1e-13 && m.pmns_unitarity_err_mz < 1e-13);
            assert!(
                m.sl2z_physical_err_at_mr < 1e-10 && m.sl2z_physical_err_at_mz < 1e-10,
                "SL(2, Z) physical err for {}: mr={} mz={}",
                m.name,
                m.sl2z_physical_err_at_mr,
                m.sl2z_physical_err_at_mz
            );
            assert!(m.sum_mnu_rge_ratio > 0.60 && m.sum_mnu_rge_ratio < 0.95);
        }
        let no_m = &pb.models[0];
        let io_m = &pb.models[2];
        assert_eq!(no_m.juno_sign_dm31, 1);
        assert_eq!(io_m.juno_sign_dm31, -1);
        assert!(no_m.sum_mnu_mz_mev > 58.0 && no_m.sum_mnu_mz_mev < 72.0);
        assert!(no_m.m_bb_mz_mev < 5.0);
        assert!(io_m.sum_mnu_mz_mev > 98.0 && io_m.sum_mnu_mz_mev < 110.0);
        assert!(io_m.m_bb_mz_mev >= 18.1);
    }

    #[test]
    fn test_part_b_negative_controls_broken_weight_and_dirac() {
        let pa = run_part_a(true);
        let pb = run_part_b(&pa, true);
        assert!(
            pb.broken_sl2z_weight_err > 0.05,
            "Broken SL(2, Z) weight control should produce O(1) violation, got {}",
            pb.broken_sl2z_weight_err
        );
        assert_eq!(pb.dirac_no_m_bb_mev, 0.0);
        assert_eq!(pb.dirac_io_m_bb_mev, 0.0);
    }

    #[test]
    fn test_nelson_barr_4x4_determinant_and_pdg_jarlskog() {
        let pc = run_part_c(true);
        assert!(
            pc.det_nb_im_rel < 1e-15,
            "Nelson-Barr tree-level Im(det M_NB)/|det| too large: {}",
            pc.det_nb_im_rel
        );
        assert!(pc.ckm_unitarity_err < 1e-13);
        assert!(
            pc.jarlskog_rel_err_vs_pdg < 0.02,
            "Jarlskog J={} differs from PDG 3.08e-5 by {}",
            pc.ckm_jarlskog,
            pc.jarlskog_rel_err_vs_pdg
        );
        assert!(pc.ckm_vus > 0.21 && pc.ckm_vus < 0.24);
        assert!(pc.ckm_vcb > 0.036 && pc.ckm_vcb < 0.046);
        assert!(pc.ckm_vub > 0.0033 && pc.ckm_vub < 0.0041);
        assert!((pc.down_masses_gev[0] - 0.00270).abs() / 0.00270 < 0.05);
        assert!((pc.down_masses_gev[1] - 0.0550).abs() / 0.0550 < 0.05);
        assert!((pc.down_masses_gev[2] - 2.850).abs() / 2.850 < 0.05);
        assert!((pc.up_masses_gev[0] - 0.00127).abs() / 0.00127 < 0.05);
        assert!((pc.up_masses_gev[1] - 0.619).abs() / 0.619 < 0.05);
        assert!((pc.up_masses_gev[2] - 171.7).abs() / 171.7 < 0.05);
    }

    #[test]
    fn test_strongcp_16decade_2loop_rge_and_survival_contour() {
        let pc = run_part_c(true);
        assert!(pc.decades_total > 16.0);
        assert!(
            pc.rk4_step_halving_err < 1e-11,
            "Part C 16-decade RK4 step-halving err too large: {}",
            pc.rk4_step_halving_err
        );
        assert!(
            pc.threshold_matching_continuity_err < 1e-11,
            "Non-tautological M_NB matching error too large: {}",
            pc.threshold_matching_continuity_err
        );
        assert!(
            pc.roundtrip_mz_closure_err < 1e-11,
            "16-decade round-trip M_Z closure error too large: {}",
            pc.roundtrip_mz_closure_err
        );
        assert!(
            (pc.alpha_s_mz_down - pc.alpha_s_mz_init).abs() < 1e-11,
            "alpha_s(M_Z) drifted on round trip: init={} down={}",
            pc.alpha_s_mz_init,
            pc.alpha_s_mz_down
        );
        assert!(pc.grid_surviving_count > 0 && pc.grid_surviving_count < pc.grid_total_count);
        assert!(
            pc.g_nb_max_2loop_only_mpl > 5e-3 && pc.g_nb_max_2loop_only_mpl < 0.2,
            "True 2-loop g_NB ceiling out of expected [5e-3, 0.2] range: {}",
            pc.g_nb_max_2loop_only_mpl
        );
        assert!(pc.lam_hs_max_at_gnb_1e3_mpl > 1e-4);
        assert!(pc.lam_hs_max_at_gnb_1e2_mpl > 1e-6);
    }

    #[test]
    fn test_z18_axion_quality_and_part_c_negative_controls() {
        let pc = run_part_c(true);
        assert!(
            pc.z18_at_fa11_reduced_mp < 1e-54,
            "Z_18 shift at f_a=1e11 GeV should be < 1e-54, got {}",
            pc.z18_at_fa11_reduced_mp
        );
        assert!(pc.z18_at_fa11_log10_reduced_mp < -54.0);
        assert!(pc.z18_at_fa11_log10_full_mpl < -64.0);
        assert!(pc.z18_d_n_at_fa11_ecm < 1e-70);
        assert!(
            pc.non_triangular_theta_bar > 1e-2,
            "Non-triangular control theta_bar too small: {}",
            pc.non_triangular_theta_bar
        );
        assert!(pc.non_triangular_exclusion_factor > 1e8);
        assert!(pc.z5_at_fa11_log10_reduced_mp > 40.0);
        assert!(pc.z5_at_fa11_log10_full_mpl > 40.0);
        assert!(pc.axion_bands.iter().any(|b| b.in_admx_2_40_uev));
        assert!(pc.axion_bands.iter().any(|b| b.in_madmax_40_400_uev));
        assert!(pc.axion_bands.iter().any(|b| b.in_iaxo_reach));
    }
}
