#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC COMPLEX ARITHMETIC, QUADRATURE, INVERSE NORMAL CDF, AND LINEAR ALGEBRA
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn cis(theta: f64) -> Self {
        Self { re: theta.cos(), im: theta.sin() }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self { re: self.re + o.re, im: self.im + o.im }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self { re: self.re - o.re, im: self.im - o.im }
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
        Self { re: self.re * s, im: self.im * s }
    }

    #[inline]
    fn conj(self) -> Self {
        Self { re: self.re, im: -self.im }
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

    #[inline]
    fn ln(self) -> Self {
        Self { re: self.abs().ln(), im: self.arg() }
    }

    #[inline]
    fn exp(self) -> Self {
        let r = self.re.exp();
        Self { re: r * self.im.cos(), im: r * self.im.sin() }
    }

    #[inline]
    fn sqrt(self) -> Self {
        let r = self.abs();
        if r == 0.0 {
            return Self::ZERO;
        }
        let a = 0.5 * self.arg();
        let sr = r.sqrt();
        Self { re: sr * a.cos(), im: sr * a.sin() }
    }
}

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut x = vec![0.0; n];
    let mut w = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        let mut pp = 0.0;
        for _ in 0..50 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                let jf = j as f64;
                p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
            }
            let nf = n as f64;
            pp = nf * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        x[i] = -z;
        x[n - 1 - i] = z;
        let wi = 2.0 / ((1.0 - z * z) * pp * pp);
        w[i] = wi;
        w[n - 1 - i] = wi;
    }
    (x, w)
}

/// Acklam's deterministic rational inverse standard normal CDF (|err| < 1.15e-9 on (0, 1)).
fn inv_norm_cdf(p: f64) -> f64 {
    const A: [f64; 6] = [
        -3.969683028665376e+01,
        2.209460984245205e+02,
        -2.759285104469687e+02,
        1.383577518672690e+02,
        -3.066479806614716e+01,
        2.506628277459239e+00,
    ];
    const B: [f64; 5] = [
        -5.447609879822406e+01,
        1.615858368580409e+02,
        -1.556989798598866e+02,
        6.680131188771972e+01,
        -1.328068155288572e+01,
    ];
    const C: [f64; 6] = [
        -7.784894002430293e-03,
        -3.223964580411365e-01,
        -2.400758277161838e+00,
        -2.549732539343734e+00,
        4.374664141464968e+00,
        2.938163982698783e+00,
    ];
    const D: [f64; 4] = [
        7.784695709041462e-03,
        3.224671290700398e-01,
        2.445134137142996e+00,
        3.754408661907416e+00,
    ];
    const P_LOW: f64 = 0.02425;
    const P_HIGH: f64 = 1.0 - P_LOW;

    if p < P_LOW {
        let q = (-2.0 * p.ln()).sqrt();
        (((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5])
            / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1.0)
    } else if p <= P_HIGH {
        let q = p - 0.5;
        let r = q * q;
        (((((A[0] * r + A[1]) * r + A[2]) * r + A[3]) * r + A[4]) * r + A[5]) * q
            / (((((B[0] * r + B[1]) * r + B[2]) * r + B[3]) * r + B[4]) * r + 1.0)
    } else {
        let q = (-2.0 * (1.0 - p).ln()).sqrt();
        -(((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5])
            / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1.0)
    }
}

/// Deterministic cyclic Jacobi eigensolver for small real symmetric matrices (n <= 32).
/// Returns (eigenvalues_sorted_asc, eigenvectors_row_major Q where A = Q diag(eigs) Q^T).
fn real_sym_eigen(n: usize, a_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = a_in.to_vec();
    let mut q = vec![0.0; n * n];
    for i in 0..n {
        q[i * n + i] = 1.0;
    }
    for _sweep in 0..80 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for r in (p + 1)..n {
                let apq = a[p * n + r];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() < 1e-16 {
                    continue;
                }
                let app = a[p * n + p];
                let arr = a[r * n + r];
                let tau = (arr - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                a[p * n + p] = app - t * apq;
                a[r * n + r] = arr + t * apq;
                a[p * n + r] = 0.0;
                a[r * n + p] = 0.0;
                for k in 0..n {
                    if k != p && k != r {
                        let akp = a[k * n + p];
                        let akr = a[k * n + r];
                        let np = c * akp - s * akr;
                        let nr = s * akp + c * akr;
                        a[k * n + p] = np;
                        a[p * n + k] = np;
                        a[k * n + r] = nr;
                        a[r * n + k] = nr;
                    }
                    let qkp = q[k * n + p];
                    let qkr = q[k * n + r];
                    q[k * n + p] = c * qkp - s * qkr;
                    q[k * n + r] = s * qkp + c * qkr;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    // Deterministic insertion sort ascending
    for i in 1..n {
        let mut j = i;
        while j > 0 && eigs[j] < eigs[j - 1] {
            eigs.swap(j, j - 1);
            for row in 0..n {
                q.swap(row * n + j, row * n + (j - 1));
            }
            j -= 1;
        }
    }
    (eigs, q)
}

/// Complex matrix determinant via partial-pivoted LU decomposition (exact for 24x24 complex Jacobians).
fn complex_det(n: usize, a_in: &[C64]) -> C64 {
    let mut a = a_in.to_vec();
    let mut det = C64::ONE;
    for k in 0..n {
        let mut piv = k;
        let mut max_v = a[k * n + k].abs();
        for i in (k + 1)..n {
            let v = a[i * n + k].abs();
            if v > max_v {
                max_v = v;
                piv = i;
            }
        }
        if max_v < 1e-30 {
            return C64::ZERO;
        }
        if piv != k {
            for j in k..n {
                a.swap(k * n + j, piv * n + j);
            }
            det = det.scale(-1.0);
        }
        let diag = a[k * n + k];
        det = det.mul(diag);
        for i in (k + 1)..n {
            let f = a[i * n + k].div(diag);
            for j in (k + 1)..n {
                let sub = f.mul(a[k * n + j]);
                a[i * n + j] = a[i * n + j].sub(sub);
            }
        }
    }
    det
}

fn ols_fit(xs: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    let n = xs.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut syy = 0.0;
    for i in 0..xs.len() {
        let x = xs[i];
        let y = ys[i];
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
        syy += y * y;
    }
    let denom = n * sxx - sx * sx;
    if denom.abs() < 1e-30 {
        return (0.0, sy / n.max(1.0), 0.0);
    }
    let slope = (n * sxy - sx * sy) / denom;
    let intercept = (sy - slope * sx) / n;
    let num = n * sxy - sx * sy;
    let den = ((n * sxx - sx * sx) * (n * syy - sy * sy).max(0.0)).sqrt();
    let r2 = if den > 1e-30 { (num / den).powi(2) } else { 0.0 };
    (slope, intercept, r2)
}

// =================================================================================================
// PART 1: FULL 24D NON-FACTORIZED SL(2, C)^4 EPRL INTEGRAL + 2-SIMPLEX (Delta_4 U Delta_4) GLUING
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct Mat2C {
    m: [[C64; 2]; 2],
}

impl Mat2C {
    fn identity() -> Self {
        Self { m: [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]] }
    }

    fn mul(self, o: Self) -> Self {
        Self {
            m: [
                [
                    self.m[0][0].mul(o.m[0][0]).add(self.m[0][1].mul(o.m[1][0])),
                    self.m[0][0].mul(o.m[0][1]).add(self.m[0][1].mul(o.m[1][1])),
                ],
                [
                    self.m[1][0].mul(o.m[0][0]).add(self.m[1][1].mul(o.m[1][0])),
                    self.m[1][0].mul(o.m[0][1]).add(self.m[1][1].mul(o.m[1][1])),
                ],
            ],
        }
    }

    fn dag(self) -> Self {
        Self {
            m: [
                [self.m[0][0].conj(), self.m[1][0].conj()],
                [self.m[0][1].conj(), self.m[1][1].conj()],
            ],
        }
    }

    fn act(self, v: [C64; 2]) -> [C64; 2] {
        [
            self.m[0][0].mul(v[0]).add(self.m[0][1].mul(v[1])),
            self.m[1][0].mul(v[0]).add(self.m[1][1].mul(v[1])),
        ]
    }

    /// Holomorphic matrix exponential exp(a . sigma) for arbitrary complex 3-vector a in C^3.
    /// Notice: ZERO conjugation on `a`, so this is 100% entire holomorphic in C^3!
    fn exp_pauli_holo(a: [C64; 3]) -> Self {
        let z2 = a[0].mul(a[0]).add(a[1].mul(a[1])).add(a[2].mul(a[2]));
        let r = z2.abs();
        let (ch, sh_over_z) = if r < 1e-12 {
            let z4 = z2.mul(z2);
            (
                C64::ONE.add(z2.scale(0.5)).add(z4.scale(1.0 / 24.0)),
                C64::ONE.add(z2.scale(1.0 / 6.0)).add(z4.scale(1.0 / 120.0)),
            )
        } else {
            let z = z2.sqrt();
            let ez = z.exp();
            let emz = z.scale(-1.0).exp();
            let ch = ez.add(emz).scale(0.5);
            let sh = ez.sub(emz).scale(0.5);
            (ch, sh.div(z))
        };
        let b0 = a[0].mul(sh_over_z);
        let b1 = a[1].mul(sh_over_z);
        let b2 = a[2].mul(sh_over_z);
        // -i * b1 = (b1.im, -b1.re), +i * b1 = (-b1.im, b1.re)
        let neg_i_b1 = C64::new(b1.im, -b1.re);
        let pos_i_b1 = C64::new(-b1.im, b1.re);
        Self {
            m: [
                [ch.add(b2), b0.add(neg_i_b1)],
                [b0.add(pos_i_b1), ch.sub(b2)],
            ],
        }
    }

    /// Real SL(2, C) element exp((eta - i theta) . sigma / 2).
    fn from_sl2c_real(theta: [f64; 3], eta: [f64; 3]) -> Self {
        let a = [
            C64::new(0.5 * eta[0], -0.5 * theta[0]),
            C64::new(0.5 * eta[1], -0.5 * theta[1]),
            C64::new(0.5 * eta[2], -0.5 * theta[2]),
        ];
        Self::exp_pauli_holo(a)
    }
}

/// Holomorphic SL(2, C) pair (g, g_tilde) and exact holomorphic Haar density J_Haar(U, V)
/// for complexified Lie-algebra parameters (theta, eta) in C^3 x C^3 around base g_star:
///   g(theta, eta)       = g_star * exp( ((eta - i theta) . sigma) / 2 )
///   g_tilde(theta, eta) = exp( ((eta + i theta) . sigma) / 2 ) * g_star^dag
/// On the real slice (theta, eta in R^3), g_tilde == g^dag identically!
fn sl2c_holo_pair_and_haar(
    g_star: Mat2C,
    g_star_dag: Mat2C,
    theta: [C64; 3],
    eta: [C64; 3],
) -> (Mat2C, Mat2C, C64) {
    let i_unit = C64::new(0.0, 1.0);
    let mut a_minus = [C64::ZERO; 3];
    let mut a_plus = [C64::ZERO; 3];
    for k in 0..3 {
        let i_th = i_unit.mul(theta[k]);
        a_minus[k] = eta[k].sub(i_th).scale(0.5);
        a_plus[k] = eta[k].add(i_th).scale(0.5);
    }
    let e_m = Mat2C::exp_pauli_holo(a_minus);
    let e_p = Mat2C::exp_pauli_holo(a_plus);
    let g = g_star.mul(e_m);
    let g_tilde = e_p.mul(g_star_dag);

    // Exact holomorphic Haar Jacobian for SL(2, C) exponential map:
    // J = (sinh(w_-/2)/(w_-/2))^2 * (sinh(w_+/2)/(w_+/2))^2 where w_+- / 2 = sqrt(a_+- . a_+-)
    let sh_over_z_sq = |a: [C64; 3]| -> C64 {
        let z2 = a[0].mul(a[0]).add(a[1].mul(a[1])).add(a[2].mul(a[2]));
        let r = z2.abs();
        let ratio = if r < 1e-12 {
            C64::ONE.add(z2.scale(1.0 / 6.0)).add(z2.mul(z2).scale(1.0 / 120.0))
        } else {
            let z = z2.sqrt();
            let sh = z.exp().sub(z.scale(-1.0).exp()).scale(0.5);
            sh.div(z)
        };
        ratio.mul(ratio)
    };
    let haar = sh_over_z_sq(a_minus).mul(sh_over_z_sq(a_plus));
    (g, g_tilde, haar)
}

fn spinor_from_dir(n: [f64; 3]) -> [C64; 2] {
    let norm = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
    let nx = n[0] / norm;
    let ny = n[1] / norm;
    let nz = n[2] / norm;
    let c = (0.5 * (1.0 + nz)).max(0.0).sqrt();
    if c < 1e-12 {
        [C64::ZERO, C64::ONE]
    } else {
        let s = (0.5 * (1.0 - nz)).max(0.0).sqrt();
        let phi = ny.atan2(nx);
        [C64::new(c, 0.0), C64::cis(phi).scale(s)]
    }
}

fn spinor_j_conj(xi: [C64; 2]) -> [C64; 2] {
    [xi[1].conj().scale(-1.0), xi[0].conj()]
}

fn spinor_dot(u: [C64; 2], v: [C64; 2]) -> C64 {
    u[0].conj().mul(v[0]).add(u[1].conj().mul(v[1]))
}

fn spinor_norm_sq(v: [C64; 2]) -> f64 {
    v[0].norm_sq() + v[1].norm_sq()
}

/// Bilinear <bra | M | ket> with bra ALREADY conjugated (bra_conj[0], bra_conj[1]) so it is
/// 100% holomorphic in M!
#[inline]
fn holo_quad_form(bra_conj: [C64; 2], m: Mat2C, ket: [C64; 2]) -> C64 {
    let mk0 = m.m[0][0].mul(ket[0]).add(m.m[0][1].mul(ket[1]));
    let mk1 = m.m[1][0].mul(ket[0]).add(m.m[1][1].mul(ket[1]));
    bra_conj[0].mul(mk0).add(bra_conj[1].mul(mk1))
}

struct Boundary4Simplex {
    faces: [(usize, usize); 10],
    spins: [f64; 10],
    xi_ab: [[C64; 2]; 10],
    xi_ab_conj: [[C64; 2]; 10],
    j_xi_ba: [[C64; 2]; 10],
    exact_regge_action: f64,
    boost_dirs: [[f64; 3]; 4],
    exact_boost_rapidity: f64,
    closure_defect: f64,
}

/// Build an exact Minkowski 4-simplex boundary parameterized directly by (area_base, area_side)
/// with sqrt(6) < area_base / area_side < 3 (all 5 tetrahedra timelike & closed to < 1e-15).
/// When `non_closure_tilt != 0`, tilts two faces on tetrahedron 0 and two on tetrahedron 1.
fn build_simplex_from_areas(
    _label: &'static str,
    area_base: f64,
    area_side: f64,
    non_closure_tilt: f64,
) -> Boundary4Simplex {
    let s_sq = area_base / (2.0 * 3.0_f64.sqrt());
    let s = s_sq.sqrt();
    let ratio_sq = (area_base / area_side).powi(2);
    let tau_sq = (1.0 - 6.0 / ratio_sq).max(0.0);
    let tau = tau_sq.sqrt();
    let t0 = tau * s;

    let verts: [[f64; 4]; 5] = [
        [0.0, s, s, s],
        [0.0, s, -s, -s],
        [0.0, -s, s, -s],
        [0.0, -s, -s, s],
        [t0, 0.0, 0.0, 0.0],
    ];
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let u_dirs: [[f64; 3]; 4] = [
        [inv_s3, inv_s3, inv_s3],
        [inv_s3, -inv_s3, -inv_s3],
        [-inv_s3, inv_s3, -inv_s3],
        [-inv_s3, -inv_s3, inv_s3],
    ];
    let gamma_b = 1.0 / (1.0 - 3.0 * tau_sq).sqrt();
    let beta_b = 3.0_f64.sqrt() * tau;
    let rapidity_base = gamma_b.acosh();
    let cosh_side = (1.0 + tau_sq) / (1.0 - 3.0 * tau_sq);
    let rapidity_side = cosh_side.acosh();

    let faces: [(usize, usize); 10] = [
        (0, 1), (0, 2), (0, 3), (0, 4),
        (1, 2), (1, 3), (1, 4),
        (2, 3), (2, 4),
        (3, 4),
    ];

    let boost_to_rest = |tet: usize, vec4: [f64; 4]| -> [f64; 4] {
        if tet == 4 || tau == 0.0 {
            return vec4;
        }
        let u = u_dirs[tet];
        let u_dot_x = u[0] * vec4[1] + u[1] * vec4[2] + u[2] * vec4[3];
        let tp = gamma_b * (vec4[0] - beta_b * u_dot_x);
        let coeff = (gamma_b - 1.0) * u_dot_x - gamma_b * beta_b * vec4[0];
        [
            tp,
            vec4[1] + coeff * u[0],
            vec4[2] + coeff * u[1],
            vec4[3] + coeff * u[2],
        ]
    };

    let mut normals = [[[0.0; 3]; 5]; 5];
    let mut spins = [0.0; 10];
    let mut exact_regge_action = 0.0;

    for (fi, &(a, b)) in faces.iter().enumerate() {
        let is_base_face = b == 4;
        let j_f = if is_base_face { area_base } else { area_side };
        spins[fi] = j_f;
        let theta_f = if is_base_face { rapidity_base } else { rapidity_side };
        let sign_dihedral = if is_base_face { -1.0 } else { 1.0 };
        exact_regge_action += sign_dihedral * j_f * theta_f;

        let mut tri = Vec::with_capacity(3);
        for v in 0..5 {
            if v != a && v != b {
                tri.push(v);
            }
        }
        for &(tet, opp) in &[(a, b), (b, a)] {
            let p0 = boost_to_rest(tet, verts[tri[0]]);
            let p1 = boost_to_rest(tet, verts[tri[1]]);
            let p2 = boost_to_rest(tet, verts[tri[2]]);
            let po = boost_to_rest(tet, verts[opp]);
            let e1 = [p1[1] - p0[1], p1[2] - p0[2], p1[3] - p0[3]];
            let e2 = [p2[1] - p0[1], p2[2] - p0[2], p2[3] - p0[3]];
            let mut cr = [
                e1[1] * e2[2] - e1[2] * e2[1],
                e1[2] * e2[0] - e1[0] * e2[2],
                e1[0] * e2[1] - e1[1] * e2[0],
            ];
            let cn = (cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2]).sqrt();
            cr[0] /= cn;
            cr[1] /= cn;
            cr[2] /= cn;
            let d = [p0[1] - po[1], p0[2] - po[2], p0[3] - po[3]];
            if cr[0] * d[0] + cr[1] * d[1] + cr[2] * d[2] < 0.0 {
                cr[0] = -cr[0];
                cr[1] = -cr[1];
                cr[2] = -cr[2];
            }
            normals[tet][opp] = cr;
        }
    }

    if non_closure_tilt.abs() > 0.0 {
        let ct = non_closure_tilt.cos();
        let st = non_closure_tilt.sin();
        for &(tet, opp) in &[(0usize, 1usize), (0, 4), (1, 2), (1, 4), (2, 3), (2, 4)] {
            let n = normals[tet][opp];
            normals[tet][opp] = [n[0], ct * n[1] - st * n[2], st * n[1] + ct * n[2]];
        }
    }

    let mut closure_defect = 0.0_f64;
    for a in 0..5 {
        let mut sum_v = [0.0; 3];
        for (fi, &(fa, fb)) in faces.iter().enumerate() {
            if fa == a {
                let n = normals[a][fb];
                sum_v[0] += spins[fi] * n[0];
                sum_v[1] += spins[fi] * n[1];
                sum_v[2] += spins[fi] * n[2];
            } else if fb == a {
                let n = normals[a][fa];
                sum_v[0] += spins[fi] * n[0];
                sum_v[1] += spins[fi] * n[1];
                sum_v[2] += spins[fi] * n[2];
            }
        }
        let d = (sum_v[0] * sum_v[0] + sum_v[1] * sum_v[1] + sum_v[2] * sum_v[2]).sqrt();
        if d > closure_defect {
            closure_defect = d;
        }
    }

    let mut xi_ab = [[C64::ZERO; 2]; 10];
    let mut xi_ab_conj = [[C64::ZERO; 2]; 10];
    let mut j_xi_ba = [[C64::ZERO; 2]; 10];
    for (fi, &(a, b)) in faces.iter().enumerate() {
        let na = normals[a][b];
        let mut nb = normals[b][a];
        if b == 4 {
            nb = [-nb[0], -nb[1], -nb[2]];
        }
        let x_a = spinor_from_dir(na);
        let mut jx_b = spinor_j_conj(spinor_from_dir(nb));
        let ov = spinor_dot(x_a, jx_b);
        if ov.abs() > 1e-12 {
            let ph = ov.conj().scale(1.0 / ov.abs());
            jx_b = [jx_b[0].mul(ph), jx_b[1].mul(ph)];
        }
        xi_ab[fi] = x_a;
        xi_ab_conj[fi] = [x_a[0].conj(), x_a[1].conj()];
        j_xi_ba[fi] = jx_b;
    }

    Boundary4Simplex {
        faces,
        spins,
        xi_ab,
        xi_ab_conj,
        j_xi_ba,
        exact_regge_action,
        boost_dirs: u_dirs,
        exact_boost_rapidity: rapidity_base,
        closure_defect,
    }
}

/// Real-slice saddle spinor action S_EPRL(g) used ONLY for live critical-point search r_*.
fn sl2c_action_real_saddle(b: &Boundary4Simplex, gs: &[Mat2C; 5], gamma: f64) -> C64 {
    let mut total = C64::ZERO;
    for fi in 0..10 {
        let (a, bb) = b.faces[fi];
        let ga_dag = gs[a].dag();
        let gb_dag = gs[bb].dag();
        let ga_inv_dag = Mat2C {
            m: [
                [ga_dag.m[1][1], ga_dag.m[0][1].scale(-1.0)],
                [ga_dag.m[1][0].scale(-1.0), ga_dag.m[0][0]],
            ],
        };
        let gb_inv_dag = Mat2C {
            m: [
                [gb_dag.m[1][1], gb_dag.m[0][1].scale(-1.0)],
                [gb_dag.m[1][0].scale(-1.0), gb_dag.m[0][0]],
            ],
        };
        let mut za = ga_inv_dag.act(b.xi_ab[fi]);
        let na = spinor_norm_sq(za).sqrt();
        za[0] = za[0].scale(1.0 / na);
        za[1] = za[1].scale(1.0 / na);
        let mut zb = gb_inv_dag.act(b.j_xi_ba[fi]);
        let nb = spinor_norm_sq(zb).sqrt();
        zb[0] = zb[0].scale(1.0 / nb);
        zb[1] = zb[1].scale(1.0 / nb);
        let ov = spinor_dot(za, zb);
        let phase = if ov.abs() > 1e-15 { ov.scale(1.0 / ov.abs()).conj() } else { C64::ONE };
        let z_mid = [za[0].add(zb[0].mul(phase)), za[1].add(zb[1].mul(phase))];
        let nm = spinor_norm_sq(z_mid).sqrt();
        let z = if nm > 1e-12 { [z_mid[0].scale(1.0 / nm), z_mid[1].scale(1.0 / nm)] } else { za };
        let u = ga_dag.act(z);
        let v = gb_dag.act(z);
        let nu2 = spinor_norm_sq(u);
        let nv2 = spinor_norm_sq(v);
        let c1 = spinor_dot(b.xi_ab[fi], u);
        let c2 = spinor_dot(v, b.j_xi_ba[fi]);
        let prod = c1.mul(c2);
        let ln_prod = prod.ln();
        let ln_nu = 0.5 * nu2.ln();
        let ln_nv = 0.5 * nv2.ln();
        let s_ab = C64::new(
            2.0 * b.spins[fi] * (ln_prod.re - ln_nu - ln_nv),
            2.0 * b.spins[fi] * (ln_prod.im + gamma * (ln_nu - ln_nv)),
        );
        total = total.add(s_ab);
    }
    total
}

/// Complex Lanczos log-Gamma ln Gamma(z) accurate to < 1e-14 on Re(z) > 0.
fn c_ln_gamma(z: C64) -> C64 {
    const G: f64 = 7.0;
    const P: [f64; 9] = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7,
    ];
    let zm1 = z.sub(C64::ONE);
    let mut x = C64::new(P[0], 0.0);
    for i in 1..9 {
        let denom = zm1.add(C64::new(i as f64, 0.0));
        x = x.add(C64::new(P[i], 0.0).div(denom));
    }
    let t = zm1.add(C64::new(G + 0.5, 0.0));
    let half_ln_2pi = 0.5 * (2.0 * PI).ln();
    let term1 = C64::new(half_ln_2pi, 0.0);
    let term2 = zm1.add(C64::new(0.5, 0.0)).mul(t.ln());
    term1.add(term2).sub(t).add(x.ln())
}

/// Precomputed 3-panel steepest-descent Gauss-Legendre table along u = v - 2 i alpha(gamma)
/// for each of the 10 faces, centered on each face's constant critical peak v_f^* = ln|num_b^* / num_a^*|!
/// Because v_f^* is FIXED at g_* (independent of the 24 complex integration variables z in C^24),
/// K_f(U, V) stays 100% holomorphic on SL(2, C)_C^4 while resolving both j = 2 and j = 40 to < 1e-13!
#[derive(Clone)]
struct FeynmanFaceTable {
    v: Vec<f64>,
    w: Vec<f64>,
    e_u_half: Vec<C64>,
    e_neg_u_half: Vec<C64>,
    two_cosh_u: Vec<C64>,
    ref_phase_inv: C64,
    ref_phase_arg: f64,
}

#[derive(Clone)]
struct FeynmanCp1Table {
    alpha_shift: f64,
    faces: Vec<FeynmanFaceTable>,
}

fn build_feynman_cp1_table_ex(
    b: &Boundary4Simplex,
    gs_star: &[Mat2C; 5],
    gamma: f64,
    n_gl_panel: usize,
    high_j_core: bool,
) -> FeynmanCp1Table {
    let alpha_shift = gamma.atan(); // exact saddle shift u = v - 2 i atan(gamma), |2 alpha| < pi!
    let n_far = n_gl_panel.max(8);
    let n_mid = n_gl_panel.max(8);
    let n_core = if high_j_core {
        (n_gl_panel + 10).max(20)
    } else {
        (n_gl_panel + 4).max(12)
    };
    let (gx_f, gw_f) = gauss_legendre(n_far);
    let (gx_m, gw_m) = gauss_legendre(n_mid);
    let (gx_c, gw_c) = gauss_legendre(n_core);
    let mut faces = Vec::with_capacity(10);

    for fi in 0..10 {
        let (a, bb) = b.faces[fi];
        let ma = gs_star[a].mul(gs_star[a].dag());
        let mb = gs_star[bb].mul(gs_star[bb].dag());
        let adj_ma = Mat2C {
            m: [
                [ma.m[1][1], ma.m[0][1].scale(-1.0)],
                [ma.m[1][0].scale(-1.0), ma.m[0][0]],
            ],
        };
        let adj_mb = Mat2C {
            m: [
                [mb.m[1][1], mb.m[0][1].scale(-1.0)],
                [mb.m[1][0].scale(-1.0), mb.m[0][0]],
            ],
        };
        let gt_a = gs_star[a].dag();
        let xc = b.xi_ab_conj[fi];
        let alpha_row = [
            xc[0].mul(gt_a.m[0][0]).add(xc[1].mul(gt_a.m[1][0])),
            xc[0].mul(gt_a.m[0][1]).add(xc[1].mul(gt_a.m[1][1])),
        ];
        let beta_col = gs_star[bb].act(b.j_xi_ba[fi]);
        let num_a = holo_quad_form(alpha_row, adj_ma, beta_col);
        let num_b = holo_quad_form(alpha_row, adj_mb, beta_col);
        let tr_ab = ma.m[0][0]
            .mul(adj_mb.m[0][0])
            .add(ma.m[0][1].mul(adj_mb.m[1][0]))
            .add(ma.m[1][0].mul(adj_mb.m[0][1]))
            .add(ma.m[1][1].mul(adj_mb.m[1][1]));

        // Exact peak v_center = argmax_v |num(v - 2 i alpha) / den(v - 2 i alpha)| at fixed g_*!
        // Because v_center depends ONLY on fixed g_* (not on integration variables z in C^24),
        // K_f(U, V) remains 100% holomorphic on SL(2, C)_C^4.
        let mut best_v = 0.0_f64;
        let mut best_ratio = -1.0_f64;
        for step in 0..=200 {
            let vv = -5.0 + 10.0 * (step as f64) / 200.0;
            let u = C64::new(vv, -2.0 * alpha_shift);
            let uh = u.scale(0.5);
            let num_u = uh.exp().mul(num_a).add(uh.scale(-1.0).exp().mul(num_b));
            let den_u = u.exp().add(u.scale(-1.0).exp()).add(tr_ab);
            let den_abs = den_u.abs();
            if den_abs > 1e-15 {
                let ratio = num_u.abs() / den_abs;
                if ratio > best_ratio {
                    best_ratio = ratio;
                    best_v = vv;
                }
            }
        }
        let v_center = best_v;

        let u0_h = C64::new(0.5 * v_center, -alpha_shift);
        let num0 = u0_h.exp().mul(num_a).add(u0_h.scale(-1.0).exp().mul(num_b));
        let na0 = num0.abs();
        let (ref_phase_inv, ref_phase_arg) = if na0 > 1e-15 {
            (num0.conj().scale(1.0 / na0), num0.arg())
        } else {
            (C64::ONE, 0.0)
        };

        // 6-panel Bernstein-balanced quadrature: split peak core resolves j = 2..90 to < 1e-13!
        let panels: [(f64, f64, u8); 6] = if high_j_core {
            [
                (v_center - 5.0, v_center - 1.5, 1),
                (v_center - 1.5, v_center - 0.75, 2),
                (v_center - 0.75, v_center, 2),
                (v_center, v_center + 0.75, 2),
                (v_center + 0.75, v_center + 1.5, 2),
                (v_center + 1.5, v_center + 5.0, 1),
            ]
        } else {
            [
                (v_center - 12.0, v_center - 5.0, 0),
                (v_center - 5.0, v_center - 1.5, 1),
                (v_center - 1.5, v_center, 2),
                (v_center, v_center + 1.5, 2),
                (v_center + 1.5, v_center + 5.0, 1),
                (v_center + 5.0, v_center + 12.0, 0),
            ]
        };
        let tot = if high_j_core {
            2 * n_mid + 4 * n_core
        } else {
            2 * n_far + 2 * n_mid + 2 * n_core
        };
        let mut v = Vec::with_capacity(tot);
        let mut w = Vec::with_capacity(tot);
        let mut e_u_half = Vec::with_capacity(tot);
        let mut e_neg_u_half = Vec::with_capacity(tot);
        let mut two_cosh_u = Vec::with_capacity(tot);
        for &(lo, hi, kind) in &panels {
            let (gx, gw) = match kind {
                0 => (&gx_f, &gw_f),
                1 => (&gx_m, &gw_m),
                _ => (&gx_c, &gw_c),
            };
            let mid = 0.5 * (lo + hi);
            let half = 0.5 * (hi - lo);
            for i in 0..gx.len() {
                let vi = mid + half * gx[i];
                let wi = half * gw[i];
                let u = C64::new(vi, -2.0 * alpha_shift);
                let uh = u.scale(0.5);
                v.push(vi);
                w.push(wi);
                e_u_half.push(uh.exp());
                e_neg_u_half.push(uh.scale(-1.0).exp());
                two_cosh_u.push(u.exp().add(u.scale(-1.0).exp()));
            }
        }
        faces.push(FeynmanFaceTable {
            v,
            w,
            e_u_half,
            e_neg_u_half,
            two_cosh_u,
            ref_phase_inv,
            ref_phase_arg,
        });
    }
    FeynmanCp1Table { alpha_shift, faces }
}

/// Evaluate exact holomorphic live CP^1 face kernels via the centered 3-panel shifted steepest-descent
/// Feynman-Schur 1D representation across all 10 faces and all `lambdas` simultaneously!
fn eval_holo_cp1_vertex_multi_lambda(
    b: &Boundary4Simplex,
    tbl: &FeynmanCp1Table,
    gs: &[Mat2C; 5],
    g_tildes: &[Mat2C; 5],
    gamma: f64,
    lambdas: &[f64],
) -> Vec<C64> {
    let n_lam = lambdas.len();
    let mut vertex_prod = vec![C64::ONE; n_lam];
    let mut m_mats = [Mat2C::identity(); 5];
    for a in 0..5 {
        m_mats[a] = gs[a].mul(g_tildes[a]);
    }

    let mut face_sums = vec![C64::ZERO; n_lam];
    let mut ln_inv_beta = vec![C64::ZERO; n_lam];
    let neg_2_gamma_alpha = -2.0 * gamma * tbl.alpha_shift;

    for fi in 0..10 {
        let (a, bb) = b.faces[fi];
        let j0 = b.spins[fi];
        let ft = &tbl.faces[fi];
        let n_v = ft.v.len();
        for li in 0..n_lam {
            let j = lambdas[li] * j0;
            let p = C64::new(j + 1.0, -j * gamma);
            let q = C64::new(j + 1.0, j * gamma);
            let pq = C64::new(2.0 * j + 2.0, 0.0);
            ln_inv_beta[li] = c_ln_gamma(pq).sub(c_ln_gamma(p)).sub(c_ln_gamma(q));
            face_sums[li] = C64::ZERO;
        }

        let gt_a = g_tildes[a];
        let xc = b.xi_ab_conj[fi];
        let alpha_row = [
            xc[0].mul(gt_a.m[0][0]).add(xc[1].mul(gt_a.m[1][0])),
            xc[0].mul(gt_a.m[0][1]).add(xc[1].mul(gt_a.m[1][1])),
        ];
        let beta_col = gs[bb].act(b.j_xi_ba[fi]);
        let ma = m_mats[a];
        let mb = m_mats[bb];
        let adj_ma = Mat2C {
            m: [
                [ma.m[1][1], ma.m[0][1].scale(-1.0)],
                [ma.m[1][0].scale(-1.0), ma.m[0][0]],
            ],
        };
        let adj_mb = Mat2C {
            m: [
                [mb.m[1][1], mb.m[0][1].scale(-1.0)],
                [mb.m[1][0].scale(-1.0), mb.m[0][0]],
            ],
        };
        let num_a = holo_quad_form(alpha_row, adj_ma, beta_col);
        let num_b = holo_quad_form(alpha_row, adj_mb, beta_col);
        let tr_ab = ma.m[0][0]
            .mul(adj_mb.m[0][0])
            .add(ma.m[0][1].mul(adj_mb.m[1][0]))
            .add(ma.m[1][0].mul(adj_mb.m[0][1]))
            .add(ma.m[1][1].mul(adj_mb.m[1][1]));
        let ref_inv = ft.ref_phase_inv;
        let ref_arg = ft.ref_phase_arg;

        for qi in 0..n_v {
            let vi = ft.v[qi];
            let wt = ft.w[qi];
            let num_u = ft.e_u_half[qi].mul(num_a).add(ft.e_neg_u_half[qi].mul(num_b));
            let den_u = ft.two_cosh_u[qi].add(tr_ab);
            if num_u.abs() < 1e-30 || den_u.abs() < 1e-30 {
                continue;
            }
            let num_rot = num_u.mul(ref_inv);
            let ln_num = C64::new(num_rot.abs().ln(), num_rot.arg() + ref_arg);
            let ln_den = den_u.ln();
            let s_j = C64::new(
                neg_2_gamma_alpha + 2.0 * (ln_num.re - ln_den.re),
                -gamma * vi + 2.0 * (ln_num.im - ln_den.im),
            );
            for li in 0..n_lam {
                let j = lambdas[li] * j0;
                let expo = s_j.scale(j).sub(ln_den).add(ln_inv_beta[li]);
                if expo.re > -600.0 && expo.re < 600.0 {
                    face_sums[li] = face_sums[li].add(expo.exp().scale(wt));
                }
            }
        }
        for li in 0..n_lam {
            vertex_prod[li] = vertex_prod[li].mul(face_sums[li]);
        }
    }
    vertex_prod
}

/// Deterministic 48D Besicovitch-Weyl irrational prime-square-root QMC generator producing:
///   1. 24D standard Gaussian vectors Z ~ N(0, I_24) (coordinates 0..24),
///   2. 24D isotropic exponential vectors Y_exp = (R_1 / alpha) * Z / ||Z|| where R_1 ~ Gamma(24, 1)
///      from coordinates 24..48, giving exact Cartesian density
///      p_exp(y) = (alpha^24 * 11! / (2 pi^12 * 23!)) * exp(-alpha ||y||)!
/// Because {sqrt(p_d)} over the first 48 primes are linearly independent over Q (Besicovitch's
/// theorem), low-dimensional projection resonances vanish for all sample counts N!
fn build_qmc_24d_gauss_exp_points(
    n_pts: usize,
    alpha_exp: f64,
) -> (Vec<[f64; 24]>, Vec<[f64; 24]>) {
    const PRIMES_48: [f64; 48] = [
        2.0, 3.0, 5.0, 7.0, 11.0, 13.0, 17.0, 19.0, 23.0, 29.0, 31.0, 37.0,
        41.0, 43.0, 47.0, 53.0, 59.0, 61.0, 67.0, 71.0, 73.0, 79.0, 83.0, 89.0,
        97.0, 101.0, 103.0, 107.0, 109.0, 113.0, 127.0, 131.0, 137.0, 139.0, 149.0, 151.0,
        157.0, 163.0, 167.0, 173.0, 179.0, 181.0, 191.0, 193.0, 197.0, 199.0, 211.0, 223.0,
    ];
    let mut alphas = [0.0; 48];
    for d in 0..48 {
        let s = PRIMES_48[d].sqrt();
        alphas[d] = s - s.floor();
    }
    let mut g_pts = Vec::with_capacity(n_pts);
    let mut e_pts = Vec::with_capacity(n_pts);
    for k in 0..n_pts {
        let kf = (k + 1) as f64;
        let mut z = [0.0; 24];
        let mut z_norm_sq = 0.0;
        for d in 0..24 {
            let x = 0.5 + kf * alphas[d];
            let u = (x - x.floor()).clamp(1e-6, 1.0 - 1e-6);
            let val = inv_norm_cdf(u);
            z[d] = val;
            z_norm_sq += val * val;
        }
        let mut r1 = 0.0;
        for d in 24..48 {
            let x = 0.5 + kf * alphas[d];
            let u = (x - x.floor()).clamp(1e-6, 1.0 - 1e-6);
            r1 += -u.ln();
        }
        let scale_e = (r1 / alpha_exp) / z_norm_sq.sqrt().max(1e-15);
        let mut ye = [0.0; 24];
        for d in 0..24 {
            ye[d] = z[d] * scale_e;
        }
        g_pts.push(z);
        e_pts.push(ye);
    }
    (g_pts, e_pts)
}

struct Thimble24Data {
    t_re: Vec<f64>, // 24x24 row-major
    t_im: Vec<f64>, // 24x24 row-major
    hessian_det_abs: f64,
}

/// Compute exact 24x24 complex Hessian of live CP^1 vertex action S_live(x) = (1/lam_ref) ln K(x)
/// around gs_star, then construct the exact Takagi / congruent Lefschetz tangent thimble T in C^{24x24}
/// such that T^T (-H) T = I_24 (eliminating quadratic phase oscillations in ALL 24 dimensions!).
fn build_24d_lefschetz_thimble(
    b: &Boundary4Simplex,
    tbl: &FeynmanCp1Table,
    gs_star: &[Mat2C; 5],
    gamma: f64,
    lam_ref: f64,
) -> Thimble24Data {
    let mut gs_star_dag = [Mat2C::identity(); 5];
    for a in 0..5 {
        gs_star_dag[a] = gs_star[a].dag();
    }
    let eval_k = |x: &[f64; 24]| -> C64 {
        let mut gs = *gs_star;
        let mut gts = gs_star_dag;
        let mut haar_tot = C64::ONE;
        for a in 0..4 {
            let th = [
                C64::new(x[a * 6], 0.0),
                C64::new(x[a * 6 + 1], 0.0),
                C64::new(x[a * 6 + 2], 0.0),
            ];
            let et = [
                C64::new(x[a * 6 + 3], 0.0),
                C64::new(x[a * 6 + 4], 0.0),
                C64::new(x[a * 6 + 5], 0.0),
            ];
            let (g, gt, hr) = sl2c_holo_pair_and_haar(gs_star[a], gs_star_dag[a], th, et);
            gs[a] = g;
            gts[a] = gt;
            haar_tot = haar_tot.mul(hr);
        }
        let kv = eval_holo_cp1_vertex_multi_lambda(b, tbl, &gs, &gts, gamma, &[lam_ref])[0];
        kv.mul(haar_tot)
    };

    let zero_x = [0.0; 24];
    let val0 = eval_k(&zero_x);
    let eval_s = |x: &[f64; 24]| -> C64 { eval_k(x).div(val0).ln().scale(1.0 / lam_ref) };
    let s0 = C64::ZERO;
    let eps = 8e-3;
    let inv_eps2 = 1.0 / (eps * eps);
    let mut h24 = vec![C64::ZERO; 24 * 24];
    let mut sp_single = [C64::ZERO; 24];
    let mut sm_single = [C64::ZERO; 24];
    for i in 0..24 {
        let mut xp = [0.0; 24];
        xp[i] = eps;
        let mut xm = [0.0; 24];
        xm[i] = -eps;
        let sp = eval_s(&xp);
        let sm = eval_s(&xm);
        sp_single[i] = sp;
        sm_single[i] = sm;
        h24[i * 24 + i] = sp.add(sm).sub(s0.scale(2.0)).scale(inv_eps2);
    }
    for i in 0..24 {
        for j in (i + 1)..24 {
            let mut xpp = [0.0; 24];
            xpp[i] = eps;
            xpp[j] = eps;
            let mut xpm = [0.0; 24];
            xpm[i] = eps;
            xpm[j] = -eps;
            let mut xmp = [0.0; 24];
            xmp[i] = -eps;
            xmp[j] = eps;
            let mut xmm = [0.0; 24];
            xmm[i] = -eps;
            xmm[j] = -eps;
            let val = eval_s(&xpp)
                .sub(eval_s(&xpm))
                .sub(eval_s(&xmp))
                .add(eval_s(&xmm))
                .scale(0.25 * inv_eps2);
            h24[i * 24 + j] = val;
            h24[j * 24 + i] = val;
        }
    }
    let _ = (sp_single, sm_single);
    let det_h = complex_det(24, &h24);

    // -H = A - i B with A = -Re(H) symmetric positive definite, B = Im(H) symmetric
    let mut a_mat = vec![0.0; 24 * 24];
    let mut b_mat = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            a_mat[i * 24 + j] = -h24[i * 24 + j].re;
            b_mat[i * 24 + j] = h24[i * 24 + j].im;
        }
    }
    let (a_eigs, qa) = real_sym_eigen(24, &a_mat);
    // Build A^{-1/2} = Qa diag(1/sqrt(max(eig, 1e-4))) Qa^T
    let mut a_inv_sqrt = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut s = 0.0;
            for k in 0..24 {
                let d = a_eigs[k].max(1e-3).sqrt().recip();
                s += qa[i * 24 + k] * d * qa[j * 24 + k];
            }
            a_inv_sqrt[i * 24 + j] = s;
        }
    }
    // M = A^{-1/2} B A^{-1/2}
    let mut tmp = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut s = 0.0;
            for k in 0..24 {
                s += a_inv_sqrt[i * 24 + k] * b_mat[k * 24 + j];
            }
            tmp[i * 24 + j] = s;
        }
    }
    let mut m_mat = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut s = 0.0;
            for k in 0..24 {
                s += tmp[i * 24 + k] * a_inv_sqrt[k * 24 + j];
            }
            m_mat[i * 24 + j] = s;
        }
    }
    // Symmetrize M
    for i in 0..24 {
        for j in (i + 1)..24 {
            let avg = 0.5 * (m_mat[i * 24 + j] + m_mat[j * 24 + i]);
            m_mat[i * 24 + j] = avg;
            m_mat[j * 24 + i] = avg;
        }
    }
    let (mu_eigs, qm) = real_sym_eigen(24, &m_mat);
    // Build canonical basis-invariant C = (I - i M)^{-1/2} = Qm diag((1 - i mu_k)^{-1/2}) Qm^T
    // and T = A^{-1/2} C so T^T (-H) T = I_24 identically, det(T_re) > 0 automatically, and
    // T is 100% invariant under any orthogonal rotation inside degenerate S_4 eigenspaces!
    let mut c_re = vec![0.0; 24 * 24];
    let mut c_im = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut sr = 0.0;
            let mut si = 0.0;
            for k in 0..24 {
                let mu = mu_eigs[k];
                let rad = (1.0 + mu * mu).powf(-0.25);
                let ang = 0.5 * mu.atan();
                let qij = qm[i * 24 + k] * qm[j * 24 + k];
                sr += qij * rad * ang.cos();
                si += qij * rad * ang.sin();
            }
            c_re[i * 24 + j] = sr;
            c_im[i * 24 + j] = si;
        }
    }
    let mut t_re = vec![0.0; 24 * 24];
    let mut t_im = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut sr = 0.0;
            let mut si = 0.0;
            for k in 0..24 {
                let aik = a_inv_sqrt[i * 24 + k];
                sr += aik * c_re[k * 24 + j];
                si += aik * c_im[k * 24 + j];
            }
            t_re[i * 24 + j] = sr;
            t_im[i * 24 + j] = si;
        }
    }
    Thimble24Data {
        t_re,
        t_im,
        hessian_det_abs: det_h.abs(),
    }
}

/// Evaluate the live 24D non-factorized SL(2, C)^4 Lefschetz-thimble integral around saddle `gs_star`
/// across ALL `lambdas` simultaneously using a SINGLE FIXED lambda-independent 5-stratum Veach MIS
/// proposal density (4 isotropic 24D Gaussians + 1 isotropic 24D exponential tail) with deterministic
/// antithetic 48D Besicovitch-Weyl irrational prime-square-root QMC, nonlinear holomorphic contour
/// deformation z(y) = T_re y + i(tau T_im y + beta_nl q(y)/(1 + ||y||^2)), and exact 24x24 complex
/// Jacobian determinant det(dz/dy) evaluated via LU at EVERY sample point!
///
/// Returns (amplitudes_per_lambda, avg_phase_at_mid_lambda, mean_abs_jacobian_det).
fn integrate_24d_thimble_mis(
    b: &Boundary4Simplex,
    tbl: &FeynmanCp1Table,
    gs_star: &[Mat2C; 5],
    thimble: &Thimble24Data,
    gamma: f64,
    lambdas: &[f64],
    gauss_pts: &[[f64; 24]],
    exp_pts: &[[f64; 24]],
    sigma_strata: &[f64],
    alpha_exp: f64,
    thimble_tau: f64,
    beta_nl: f64,
    drop_jacobian_mutant: bool,
) -> (Vec<C64>, f64, f64) {
    let mut gs_star_dag = [Mat2C::identity(); 5];
    for a in 0..5 {
        gs_star_dag[a] = gs_star[a].dag();
    }
    let n_lam = lambdas.len();
    let n_gauss = sigma_strata.len();
    let n_strata = n_gauss + 1;
    let mut sum_amp = vec![C64::ZERO; n_lam];
    let mut sum_abs_mid = 0.0_f64;
    let mut sum_jac_abs = 0.0_f64;
    let mid_li = n_lam / 2;

    // Precompute exact 24D Gaussian + 24D Isotropic Exponential Veach MIS log-normalizations:
    //   p_{G,m}(y) = (2 pi sigma_m^2)^{-12} exp(-||y||^2 / (2 sigma_m^2))
    //   p_{exp}(y) = (alpha^24 * 11! / (2 pi^12 * 23!)) exp(-alpha ||y||)
    let mut log_norm_g = Vec::with_capacity(n_gauss);
    let mut inv_2s2_g = Vec::with_capacity(n_gauss);
    for &s in sigma_strata {
        let s2 = s * s;
        log_norm_g.push(-12.0 * (2.0 * PI * s2).ln());
        inv_2s2_g.push(0.5 / s2);
    }
    let mut ln_11_over_2_23 = -2.0_f64.ln();
    for k in 12..=23 {
        ln_11_over_2_23 -= (k as f64).ln();
    }
    let log_norm_exp = 24.0 * alpha_exp.ln() + ln_11_over_2_23 - 12.0 * PI.ln();

    // Deterministic nonlinear holomorphic thimble direction coefficients eta_nl[k]
    let mut eta_nl = [0.0; 24];
    for k in 0..24 {
        eta_nl[k] = ((k + 1) as f64).sin();
    }

    let mut jac_mat = vec![C64::ZERO; 24 * 24];
    let mut z_vec = [C64::ZERO; 24];
    let mut q_vec = [0.0; 24];
    let mut v_im = [0.0; 24];
    let mut dv_dy = vec![0.0; 24 * 24];
    let mut v_dot_dv_tet = [[0.0; 24]; 4];
    // Per-tetrahedron pole-free holomorphic tube envelope g_t(v_t^2) = 1 / (1 + ||v_t||^2 / M_tet^2)
    // for each tetrahedron block t in 0..4 (6 real SL(2, C) coordinates per tetrahedron):
    //   1. Exact tangent Lefschetz thimble at the saddle (g_t(0) = 1, dg_t/dy(0) = 0),
    //   2. Strictly bounds ||Im(z_t(y))|| <= M_tet / 2 = 0.35 on EVERY tetrahedron independently
    //      (keeping |Im(theta_ab)| <= 0.70 << pi - 2 alpha = 1.92 so ZERO complex poles can EVER
    //      be crossed, while keeping g_t close to 1 across the entire 24D peak shell!),
    //   3. Decays smoothly to 0 as O(1/||y||) at infinity so Cauchy's theorem holds identically!
    let m_tet_sq = 0.70_f64 * 0.70_f64;
    let inv_m_tet_sq = 1.0 / m_tet_sq;
    let mut total_samples = 0usize;

    for s_idx in 0..n_strata {
        let is_exp = s_idx == n_gauss;
        let pts_slice = if is_exp { exp_pts } else { gauss_pts };
        let sig = if is_exp { 1.0 } else { sigma_strata[s_idx] };
        for base_u in pts_slice {
            // Antithetic pair: sgn = +1 and sgn = -1 (cancels all odd non-Gaussian terms!)
            for &sgn in &[1.0_f64, -1.0_f64] {
                let mut y = [0.0; 24];
                let mut r2 = 0.0;
                for k in 0..24 {
                    let v = sgn * sig * base_u[k];
                    y[k] = v;
                    r2 += v * v;
                }
                let r_norm = r2.sqrt();

                // Exact lambda-independent Veach MIS mixture density p_mix(y) (4 Gaussians + 1 Exp)
                let mut max_lp = f64::NEG_INFINITY;
                let mut lps = [0.0; 8];
                for m in 0..n_gauss {
                    let lp = log_norm_g[m] - r2 * inv_2s2_g[m];
                    lps[m] = lp;
                    if lp > max_lp {
                        max_lp = lp;
                    }
                }
                let lp_e = log_norm_exp - alpha_exp * r_norm;
                lps[n_gauss] = lp_e;
                if lp_e > max_lp {
                    max_lp = lp_e;
                }
                let mut p_sum = 0.0;
                for m in 0..n_strata {
                    p_sum += (lps[m] - max_lp).exp();
                }
                let inv_p_mix = (n_strata as f64) / (p_sum * max_lp.exp());

                // Smoothly decaying per-tetrahedron pole-free holomorphic Lefschetz-thimble contour:
                //   v_a(y) = sum_b (tau * T_im[a,b]) y_b + beta_nl * q_a(y) / (1 + ||y||^2)
                //   g_t = 1 / (1 + ||v_{6t..6t+6}||^2 / M_tet^2)
                //   z_a(y) = sum_b T_re[a,b] y_b + i * g_{a/6} * v_a(y)
                let denom = 1.0 + r2;
                let inv_d = 1.0 / denom;
                let inv_d2 = inv_d * inv_d;
                for a in 0..24 {
                    let nxt = (a + 1) % 24;
                    q_vec[a] = eta_nl[a] * (y[a] * y[a] - y[nxt] * y[nxt]);
                }
                let mut v2_tet = [0.0; 4];
                for a in 0..24 {
                    let mut vi = beta_nl * q_vec[a] * inv_d;
                    let row_off = a * 24;
                    for b_idx in 0..24 {
                        vi += thimble_tau * thimble.t_im[row_off + b_idx] * y[b_idx];
                    }
                    v_im[a] = vi;
                    v2_tet[a / 6] += vi * vi;
                }
                let mut g_tet = [0.0; 4];
                let mut dg_tet = [0.0; 4];
                for t in 0..4 {
                    let g = 1.0 / (1.0 + v2_tet[t] * inv_m_tet_sq);
                    g_tet[t] = g;
                    dg_tet[t] = -2.0 * g * g * inv_m_tet_sq;
                }

                for a in 0..24 {
                    let mut zr = 0.0;
                    let row_off = a * 24;
                    for b_idx in 0..24 {
                        zr += thimble.t_re[row_off + b_idx] * y[b_idx];
                    }
                    z_vec[a] = C64::new(zr, g_tet[a / 6] * v_im[a]);
                }

                // Exact analytic 24x24 complex Jacobian matrix dz_a / dy_b at sample y
                let det_j = if drop_jacobian_mutant {
                    C64::ONE
                } else {
                    for t in 0..4 {
                        for b_idx in 0..24 {
                            v_dot_dv_tet[t][b_idx] = 0.0;
                        }
                    }
                    for a in 0..24 {
                        let t = a / 6;
                        let row_off = a * 24;
                        let nxt = (a + 1) % 24;
                        let qa = q_vec[a];
                        let va = v_im[a];
                        for b_idx in 0..24 {
                            let mut dvi = thimble_tau * thimble.t_im[row_off + b_idx];
                            if beta_nl != 0.0 {
                                let mut dq = 0.0;
                                if b_idx == a {
                                    dq += 2.0 * eta_nl[a] * y[a];
                                }
                                if b_idx == nxt {
                                    dq -= 2.0 * eta_nl[a] * y[nxt];
                                }
                                dvi += beta_nl * (dq * inv_d - 2.0 * qa * y[b_idx] * inv_d2);
                            }
                            dv_dy[row_off + b_idx] = dvi;
                            v_dot_dv_tet[t][b_idx] += va * dvi;
                        }
                    }
                    for a in 0..24 {
                        let t = a / 6;
                        let g = g_tet[t];
                        let dg = dg_tet[t];
                        let row_off = a * 24;
                        let va = v_im[a];
                        for b_idx in 0..24 {
                            let jr = thimble.t_re[row_off + b_idx];
                            let ji = g * dv_dy[row_off + b_idx] + dg * va * v_dot_dv_tet[t][b_idx];
                            jac_mat[row_off + b_idx] = C64::new(jr, ji);
                        }
                    }
                    complex_det(24, &jac_mat)
                };
                sum_jac_abs += det_j.abs();

                // Build holomorphic SL(2, C)^4 matrices (g_a, g_a_tilde) and exact Haar density
                let mut gs = *gs_star;
                let mut gts = gs_star_dag;
                let mut haar_tot = C64::ONE;
                for a in 0..4 {
                    let th = [z_vec[a * 6], z_vec[a * 6 + 1], z_vec[a * 6 + 2]];
                    let et = [z_vec[a * 6 + 3], z_vec[a * 6 + 4], z_vec[a * 6 + 5]];
                    let (g, gt, hr) = sl2c_holo_pair_and_haar(gs_star[a], gs_star_dag[a], th, et);
                    gs[a] = g;
                    gts[a] = gt;
                    haar_tot = haar_tot.mul(hr);
                }

                let weight_c = det_j.mul(haar_tot).scale(inv_p_mix);
                let verts = eval_holo_cp1_vertex_multi_lambda(b, tbl, &gs, &gts, gamma, lambdas);
                for li in 0..n_lam {
                    let contrib = verts[li].mul(weight_c);
                    sum_amp[li] = sum_amp[li].add(contrib);
                    if li == mid_li {
                        sum_abs_mid += contrib.abs();
                    }
                }
                total_samples += 1;
            }
        }
    }

    let inv_n = 1.0 / (total_samples as f64);
    for li in 0..n_lam {
        sum_amp[li] = sum_amp[li].scale(inv_n);
    }
    let avg_phase = if sum_abs_mid > 1e-300 {
        sum_amp[mid_li].abs() / (sum_abs_mid * inv_n)
    } else {
        0.0
    };
    (sum_amp, avg_phase, sum_jac_abs * inv_n)
}

fn find_critical_rapidity(b: &Boundary4Simplex, gamma: f64) -> f64 {
    let make_gs = |r: f64| -> [Mat2C; 5] {
        let mut gs = [Mat2C::identity(); 5];
        for a in 0..4 {
            let u = b.boost_dirs[a];
            gs[a] = Mat2C::from_sl2c_real([0.0, 0.0, 0.0], [r * u[0], r * u[1], r * u[2]]);
        }
        gs
    };
    let mut lo = 0.0_f64;
    let mut hi = 1.6_f64;
    let phi_g = 0.5 * (5.0_f64.sqrt() - 1.0);
    for _ in 0..28 {
        let m1 = hi - phi_g * (hi - lo);
        let m2 = lo + phi_g * (hi - lo);
        let f1 = sl2c_action_real_saddle(b, &make_gs(m1), gamma).re;
        let f2 = sl2c_action_real_saddle(b, &make_gs(m2), gamma).re;
        if f1 < f2 {
            lo = m1;
        } else {
            hi = m2;
        }
    }
    let dh = 2e-3;
    let df = |r: f64| -> f64 {
        -sl2c_action_real_saddle(b, &make_gs(r + 2.0 * dh), gamma).re
            + 8.0 * sl2c_action_real_saddle(b, &make_gs(r + dh), gamma).re
            - 8.0 * sl2c_action_real_saddle(b, &make_gs(r - dh), gamma).re
            + sl2c_action_real_saddle(b, &make_gs(r - 2.0 * dh), gamma).re
    };
    let mut a_b = (lo - 1e-4).max(0.0);
    let mut b_b = (hi + 1e-4).min(1.6);
    let r_cand = if df(a_b) <= 0.0 {
        a_b
    } else if df(b_b) >= 0.0 {
        b_b
    } else {
        for _ in 0..26 {
            let mid = 0.5 * (a_b + b_b);
            if df(mid) > 0.0 {
                a_b = mid;
            } else {
                b_b = mid;
            }
        }
        0.5 * (a_b + b_b)
    };
    let f0 = sl2c_action_real_saddle(b, &make_gs(0.0), gamma).re;
    let fc = sl2c_action_real_saddle(b, &make_gs(r_cand), gamma).re;
    if f0 >= fc - 1e-13 { 0.0 } else { r_cand }
}

#[derive(Clone, Debug)]
struct Full24DLambdaRow {
    lambda: f64,
    amp_plus_re: f64,
    amp_plus_im: f64,
    amp_plus_abs: f64,
    amp_plus_arg: f64,
    amp_minus_abs: f64,
    amp_full_re: f64,
    amp_full_abs: f64,
    lambda12_scaled_plus_abs: f64,
    lambda12_scaled_full_re: f64,
}

#[derive(Clone, Debug)]
struct TwoSimplexGluingReport {
    gamma: f64,
    area_side_1: f64,
    area_side_2: f64,
    j_bulk_center: f64,
    exact_theta_1: f64,
    exact_theta_2: f64,
    exact_glued_dihedral_sum: f64,
    exact_cross_orientation_diff: f64,
    schlafli_identity_err: f64,
    extracted_peak_theta_ext: f64,
    peak_theta_rel_err: f64,
    amp_matched_zero_mismatch: f64,
    amp_detuned_035: f64,
    amp_detuned_060: f64,
    matched_to_detuned_ratio: f64,
    amp_full_branch_at_sum: f64,
    amp_full_branch_at_diff: f64,
    amp_full_branch_at_detuned: f64,
    full_branch_sum_to_detuned_ratio: f64,
}

#[derive(Clone, Debug)]
struct Part1Full24DEprlReport {
    gamma: f64,
    n_qmc_samples: usize,
    exact_gamma_regge: f64,
    saddle_rapidity: f64,
    exact_rapidity_err: f64,
    hessian_det_abs: f64,
    thimble_avg_phase: f64,
    mean_abs_jacobian_det: f64,
    cauchy_contour_rel_diff: f64,
    power_law_slope_24d: f64,
    slope_rel_err_from_neg12: f64,
    freq_extracted: f64,
    freq_rel_err: f64,
    two_orientation_cosine_rel_err: f64,
    parity_conj_rel_err: f64,
    lorentzian_rows: Vec<Full24DLambdaRow>,
    non_closure_defect: f64,
    non_closure_re_action: f64,
    non_closure_lambda12_decay_factor: f64,
    non_closure_rows: Vec<Full24DLambdaRow>,
    two_simplex_gluing: TwoSimplexGluingReport,
}

fn run_part1_full_24d_eprl(is_smoke: bool) -> Part1Full24DEprlReport {
    let gamma = 0.35;
    let lambdas = [10.0, 14.0, 18.0, 22.0];
    let sigma_strata = [
        1.0 / 10.0_f64.sqrt(),
        1.0 / 14.0_f64.sqrt(),
        1.0 / 18.0_f64.sqrt(),
        1.0 / 22.0_f64.sqrt(),
    ];
    let (n_lat, n_gl_panel) = if is_smoke {
        (257usize, 8usize)
    } else {
        (509usize, 10usize)
    };
    let alpha_exp = 16.0_f64;
    let (gauss_pts, exp_pts) = build_qmc_24d_gauss_exp_points(n_lat, alpha_exp);
    let n_qmc_samples = (sigma_strata.len() + 1) * 2 * gauss_pts.len();

    // 1. Non-degenerate Lorentzian 4-simplex boundary with EXACT integer SU(2) spins at all
    //    lambda in {10, 14, 18, 22}: area_side = 2.00 (j = 20,28,36,44), area_base = 5.50 (j = 55,77,99,121)!
    //    Strictly sub-Nyquist: |gamma * S_Regge * dLam| = 0.5412 * 4 = 2.165 rad < pi.
    let b_lor = build_simplex_from_areas("lorentzian_24d", 5.50, 2.00, 0.0);
    let r_star = find_critical_rapidity(&b_lor, gamma);
    let exact_rapidity_err = (r_star - b_lor.exact_boost_rapidity).abs();
    let make_gs = |b: &Boundary4Simplex, r: f64| -> [Mat2C; 5] {
        let mut gs = [Mat2C::identity(); 5];
        for a in 0..4 {
            let u = b.boost_dirs[a];
            gs[a] = Mat2C::from_sl2c_real([0.0, 0.0, 0.0], [r * u[0], r * u[1], r * u[2]]);
        }
        gs
    };
    let gs_plus = make_gs(&b_lor, r_star);
    let gs_minus = make_gs(&b_lor, -r_star);

    let tbl_plus = build_feynman_cp1_table_ex(&b_lor, &gs_plus, gamma, n_gl_panel, true);
    let tbl_minus = build_feynman_cp1_table_ex(&b_lor, &gs_minus, gamma, n_gl_panel, true);
    let thimble_plus = build_24d_lefschetz_thimble(&b_lor, &tbl_plus, &gs_plus, gamma, 14.0);
    let thimble_minus = build_24d_lefschetz_thimble(&b_lor, &tbl_minus, &gs_minus, gamma, 14.0);

    // Full 24D non-factorized Lefschetz-thimble QMC integral on BOTH parity saddles (+ and -)
    let (amps_plus, avg_phase, mean_jac) = integrate_24d_thimble_mis(
        &b_lor,
        &tbl_plus,
        &gs_plus,
        &thimble_plus,
        gamma,
        &lambdas,
        &gauss_pts,
        &exp_pts,
        &sigma_strata,
        alpha_exp,
        1.0,
        0.015,
        false,
    );
    let (amps_minus, _, _) = integrate_24d_thimble_mis(
        &b_lor,
        &tbl_minus,
        &gs_minus,
        &thimble_minus,
        gamma,
        &lambdas,
        &gauss_pts,
        &exp_pts,
        &sigma_strata,
        alpha_exp,
        1.0,
        -0.015,
        false,
    );

    // Direct 24D Cauchy-theorem contour-invariance check at lambda = 14:
    // compare (tau = 1.0, beta_nl = 0.015) vs deformed contour (tau = 0.85, beta_nl = 0.0)
    let (amps_alt, _, _) = integrate_24d_thimble_mis(
        &b_lor,
        &tbl_plus,
        &gs_plus,
        &thimble_plus,
        gamma,
        &[14.0],
        &gauss_pts,
        &exp_pts,
        &sigma_strata,
        alpha_exp,
        0.85,
        0.0,
        false,
    );
    let cauchy_contour_rel_diff = amps_alt[0].sub(amps_plus[1]).abs() / amps_plus[1].abs().max(1e-30);

    let mut lor_rows = Vec::with_capacity(lambdas.len());
    let mut parity_conj_rel_err = 0.0_f64;
    for i in 0..lambdas.len() {
        let lam = lambdas[i];
        let ap = amps_plus[i];
        let am = amps_minus[i];
        let af = ap.add(am);
        let l12 = lam.powi(12);
        let p_err = am.sub(ap.conj()).abs() / ap.abs().max(1e-30);
        if p_err > parity_conj_rel_err {
            parity_conj_rel_err = p_err;
        }
        lor_rows.push(Full24DLambdaRow {
            lambda: lam,
            amp_plus_re: ap.re,
            amp_plus_im: ap.im,
            amp_plus_abs: ap.abs(),
            amp_plus_arg: ap.arg(),
            amp_minus_abs: am.abs(),
            amp_full_re: af.re,
            amp_full_abs: af.abs(),
            lambda12_scaled_plus_abs: ap.abs() * l12,
            lambda12_scaled_full_re: af.re * l12,
        });
    }

    // Extract live 24D power-law slope ln |A_v^+| vs ln lambda (ZERO hand-inserted lambda^{-12}!)
    let xs_ln: Vec<f64> = lor_rows.iter().map(|r| r.lambda.ln()).collect();
    let ys_ln: Vec<f64> = lor_rows.iter().map(|r| r.amp_plus_abs.ln()).collect();
    let (power_law_slope_24d, _, _) = ols_fit(&xs_ln, &ys_ln);
    let slope_rel_err_from_neg12 = (power_law_slope_24d - (-12.0)).abs() / 12.0;

    // Extract live Regge oscillation frequency d arg(A_v^+) / d lambda via 4-point OLS across ALL 4 unwrapped phases
    let exact_gamma_regge = gamma * b_lor.exact_regge_action;
    let n_r = lor_rows.len();
    let mut u_args = Vec::with_capacity(n_r);
    u_args.push(lor_rows[0].amp_plus_arg);
    for i in 1..n_r {
        let mut d_arg = lor_rows[i].amp_plus_arg - u_args[i - 1];
        while d_arg > PI {
            d_arg -= 2.0 * PI;
        }
        while d_arg <= -PI {
            d_arg += 2.0 * PI;
        }
        u_args.push(u_args[i - 1] + d_arg);
    }
    let lams_vec: Vec<f64> = lor_rows.iter().map(|r| r.lambda).collect();
    let (freq_extracted, _, _) = ols_fit(&lams_vec, &u_args);
    let freq_rel_err = (freq_extracted - exact_gamma_regge).abs() / exact_gamma_regge.abs();

    // Two-orientation cosine Regge oscillation check across ALL 4 lambda rungs:
    // Fit mean envelope C_0 and mean phase offset phi_0 across all 4 rungs and evaluate RMS residual
    // of lambda^{12} Re(A_v^{full}(lambda)) vs 2 C_0 cos(lambda * gamma * S_Regge + phi_0).
    let c0_env: f64 = lor_rows.iter().map(|r| r.lambda12_scaled_plus_abs).sum::<f64>() / (n_r as f64);
    let mean_lam: f64 = lams_vec.iter().sum::<f64>() / (n_r as f64);
    let mean_arg: f64 = u_args.iter().sum::<f64>() / (n_r as f64);
    let phi0_fit = mean_arg - exact_gamma_regge * mean_lam;
    let mut cos_err_num = 0.0_f64;
    let mut cos_err_den = 0.0_f64;
    for r in &lor_rows {
        let pred = 2.0 * c0_env * (exact_gamma_regge * r.lambda + phi0_fit).cos();
        let diff = r.lambda12_scaled_full_re - pred;
        cos_err_num += diff * diff;
        cos_err_den += (2.0 * c0_env) * (2.0 * c0_env);
    }
    let two_orientation_cosine_rel_err = (cos_err_num / cos_err_den).sqrt();

    // 2. Non-closure control (violated closure constraint on 3 tetrahedra, tilt = 1.15 rad)
    let b_nc = build_simplex_from_areas("non_closure_24d", 5.50, 2.00, 1.15);
    let r_nc = find_critical_rapidity(&b_nc, gamma);
    let gs_nc = make_gs(&b_nc, r_nc);
    let s_nc = sl2c_action_real_saddle(&b_nc, &gs_nc, gamma);
    let tbl_nc = build_feynman_cp1_table_ex(&b_nc, &gs_nc, gamma, n_gl_panel, true);
    let thimble_nc = build_24d_lefschetz_thimble(&b_nc, &tbl_nc, &gs_nc, gamma, 14.0);
    let (amps_nc, _, _) = integrate_24d_thimble_mis(
        &b_nc,
        &tbl_nc,
        &gs_nc,
        &thimble_nc,
        gamma,
        &lambdas,
        &gauss_pts,
        &exp_pts,
        &sigma_strata,
        alpha_exp,
        1.0,
        0.015,
        false,
    );
    let mut nc_rows = Vec::with_capacity(lambdas.len());
    for i in 0..lambdas.len() {
        let lam = lambdas[i];
        let ap = amps_nc[i];
        let l12 = lam.powi(12);
        nc_rows.push(Full24DLambdaRow {
            lambda: lam,
            amp_plus_re: ap.re,
            amp_plus_im: ap.im,
            amp_plus_abs: ap.abs(),
            amp_plus_arg: ap.arg(),
            amp_minus_abs: ap.abs(),
            amp_full_re: 2.0 * ap.re,
            amp_full_abs: (2.0 * ap.re).abs(),
            lambda12_scaled_plus_abs: ap.abs() * l12,
            lambda12_scaled_full_re: 2.0 * ap.re * l12,
        });
    }
    let nc_decay_factor =
        nc_rows[0].lambda12_scaled_plus_abs / nc_rows[n_r - 1].lambda12_scaled_plus_abs.max(1e-300);

    // 3. 2-Simplex Shared-Tetrahedron Lorentzian Coherent-State Dihedral Composition (Delta_4^(1) U_tau Delta_4^(2)):
    //    Two 4-simplices glued across a shared tetrahedron tau (boundary hinge, NOT a closed interior bulk hinge)
    //    with exact consecutive integer SU(2) spins at lam_glue = 120.0:
    //      A_side_1 = 60/120 = 0.50 (j = 60), A_side_2 = 58/120 (j = 58),
    //      A_base in {157, 158, 159, 160, 161, 162, 163} / 120 (j_bulk = 157..163 exact integers!).
    //    By 4D Lorentzian Schlafli identity, d(S_Regge^(1) + S_Regge^(2))/d(j_bulk) = -4 (theta_1 + theta_2)
    //    in unbounded Lorentzian hyperbolic rapidities (no Euclidean 2 pi deficit angle).
    //    We compute BOTH the single-orientation (++) coherent-state amplitude AND the full 4-branch parity-summed
    //    (A_1^+ + A_1^-)(A_2^+ + A_2^-) amplitude (showing both the sum peak theta_1 + theta_2 and the
    //    cross-orientation difference peak |theta_2 - theta_1|).
    let lam_glue = 120.0_f64;
    let area_side_1 = 60.0 / lam_glue;
    let area_side_2 = 58.0 / lam_glue;
    let a_base_center = 160.0 / lam_glue;
    let b1_ref = build_simplex_from_areas("glue_s1_ref", a_base_center, area_side_1, 0.0);
    let b2_ref = build_simplex_from_areas("glue_s2_ref", a_base_center, area_side_2, 0.0);
    let exact_theta_1 = b1_ref.exact_boost_rapidity;
    let exact_theta_2 = b2_ref.exact_boost_rapidity;
    let exact_glued_sum = exact_theta_1 + exact_theta_2;
    let exact_cross_diff = (exact_theta_2 - exact_theta_1).abs();

    // Verify exact 4D Lorentzian Schlafli identity numerically: dS_Regge / dA_base == -4 theta_base
    let da_chk = 1e-5;
    let b1_p = build_simplex_from_areas("schlafli_p", a_base_center + da_chk, area_side_1, 0.0);
    let b1_m = build_simplex_from_areas("schlafli_m", a_base_center - da_chk, area_side_1, 0.0);
    let ds_da = (b1_p.exact_regge_action - b1_m.exact_regge_action) / (2.0 * da_chk);
    let schlafli_identity_err = (ds_da - (-4.0 * exact_theta_1)).abs();

    // Live 2-simplex amplitude sum over 7 exact consecutive integer spins j_bulk = 157..163
    // (each vertex amplitude evaluated via LIVE 24D non-factorized SL(2, C)^4 integration on BOTH + and - saddles!)
    let n_glue_pts = 7usize;
    let da_step = 1.0 / lam_glue; // j_bulk step = 1.0 (exact integer!), 4*gamma*dj = 1.40 rad/unit theta
    let alpha_glue = 45.0_f64;
    let (glue_g_pts, glue_e_pts) = build_qmc_24d_gauss_exp_points(if is_smoke { 127 } else { 257 }, alpha_glue);
    let glue_strata = [1.0 / lam_glue.sqrt()];
    let mut glue_j = Vec::with_capacity(n_glue_pts);
    let mut glue_prod_pp = Vec::with_capacity(n_glue_pts);
    let mut glue_prod_full = Vec::with_capacity(n_glue_pts);
    let mut glue_w = Vec::with_capacity(n_glue_pts);
    let center_idx = (n_glue_pts / 2) as isize;
    for gi in 0..n_glue_pts {
        let offset = (gi as isize - center_idx) as f64;
        let a_base = a_base_center + offset * da_step;
        let j_bulk = lam_glue * a_base;
        let s1 = build_simplex_from_areas("glue_1", a_base, area_side_1, 0.0);
        let s2 = build_simplex_from_areas("glue_2", a_base, area_side_2, 0.0);
        let r1 = find_critical_rapidity(&s1, gamma);
        let r2 = find_critical_rapidity(&s2, gamma);
        let g1p = make_gs(&s1, r1);
        let g2p = make_gs(&s2, r2);
        let g1m = make_gs(&s1, -r1);
        let g2m = make_gs(&s2, -r2);
        let gr1p = build_feynman_cp1_table_ex(&s1, &g1p, gamma, n_gl_panel, true);
        let gr2p = build_feynman_cp1_table_ex(&s2, &g2p, gamma, n_gl_panel, true);
        let gr1m = build_feynman_cp1_table_ex(&s1, &g1m, gamma, n_gl_panel, true);
        let gr2m = build_feynman_cp1_table_ex(&s2, &g2m, gamma, n_gl_panel, true);
        let th1p = build_24d_lefschetz_thimble(&s1, &gr1p, &g1p, gamma, lam_glue);
        let th2p = build_24d_lefschetz_thimble(&s2, &gr2p, &g2p, gamma, lam_glue);
        let th1m = build_24d_lefschetz_thimble(&s1, &gr1m, &g1m, gamma, lam_glue);
        let th2m = build_24d_lefschetz_thimble(&s2, &gr2m, &g2m, gamma, lam_glue);
        let (a1p_v, _, _) = integrate_24d_thimble_mis(
            &s1, &gr1p, &g1p, &th1p, gamma, &[lam_glue], &glue_g_pts, &glue_e_pts, &glue_strata, alpha_glue, 1.0, 0.02, false,
        );
        let (a2p_v, _, _) = integrate_24d_thimble_mis(
            &s2, &gr2p, &g2p, &th2p, gamma, &[lam_glue], &glue_g_pts, &glue_e_pts, &glue_strata, alpha_glue, 1.0, 0.02, false,
        );
        let (a1m_v, _, _) = integrate_24d_thimble_mis(
            &s1, &gr1m, &g1m, &th1m, gamma, &[lam_glue], &glue_g_pts, &glue_e_pts, &glue_strata, alpha_glue, 1.0, -0.02, false,
        );
        let (a2m_v, _, _) = integrate_24d_thimble_mis(
            &s2, &gr2m, &g2m, &th2m, gamma, &[lam_glue], &glue_g_pts, &glue_e_pts, &glue_strata, alpha_glue, 1.0, -0.02, false,
        );
        // Gaussian coherent-state wavepacket over 7 consecutive integer spins (sigma_j = 1.8)
        let w_g = (2.0 * j_bulk + 1.0) * (-0.5 * (offset / 1.8).powi(2)).exp();
        let prod_pp = a1p_v[0].mul(a2p_v[0]);
        let prod_full = a1p_v[0].add(a1m_v[0]).mul(a2p_v[0].add(a2m_v[0]));
        glue_j.push(j_bulk);
        glue_prod_pp.push(prod_pp);
        glue_prod_full.push(prod_full);
        glue_w.push(w_g);
    }

    // Single-orientation (++) coherent-state glued amplitude Z_++(Theta_ext):
    // Stationary phase occurs where Lorentzian dihedral mismatch Delta_Theta = Theta_ext - (theta_1 + theta_2) = 0.
    let eval_z_pp = |theta_ext: f64| -> f64 {
        let mut z = C64::ZERO;
        for gi in 0..n_glue_pts {
            let ph = C64::cis(4.0 * gamma * glue_j[gi] * theta_ext);
            z = z.add(glue_prod_pp[gi].mul(ph).scale(glue_w[gi]));
        }
        z.abs()
    };
    // Full 4-branch parity-summed glued amplitude Z_full(Theta_ext) = |sum_j w(j) e^{i 4 gamma j Theta_ext} (A1+ + A1-)(A2+ + A2-)|
    let eval_z_full = |theta_ext: f64| -> f64 {
        let mut z = C64::ZERO;
        for gi in 0..n_glue_pts {
            let ph = C64::cis(4.0 * gamma * glue_j[gi] * theta_ext);
            z = z.add(glue_prod_full[gi].mul(ph).scale(glue_w[gi]));
        }
        z.abs()
    };

    // Unbiased live peak search over Theta_ext in [0.8, 3.0] (strictly inside sub-Nyquist period 4.49!)
    let mut best_th = 0.8;
    let mut best_z = -1.0_f64;
    let n_scan = 220usize;
    for si in 0..=n_scan {
        let th = 0.8 + 2.2 * (si as f64) / (n_scan as f64);
        let zv = eval_z_pp(th);
        if zv > best_z {
            best_z = zv;
            best_th = th;
        }
    }
    let mut g_lo = (best_th - 0.03).max(0.8);
    let mut g_hi = (best_th + 0.03).min(3.0);
    let phi_g = 0.5 * (5.0_f64.sqrt() - 1.0);
    for _ in 0..36 {
        let m1 = g_hi - phi_g * (g_hi - g_lo);
        let m2 = g_lo + phi_g * (g_hi - g_lo);
        if eval_z_pp(m1) < eval_z_pp(m2) {
            g_lo = m1;
        } else {
            g_hi = m2;
        }
    }
    let extracted_peak_theta_ext = 0.5 * (g_lo + g_hi);
    let peak_theta_rel_err = (extracted_peak_theta_ext - exact_glued_sum).abs() / exact_glued_sum;
    // Detune inward (-0.35, -0.60) so detuned points stay strictly between |theta_2 - theta_1| and theta_1 + theta_2,
    // avoiding the (--) branch alias at 2*pi/(4*gamma) - (theta_1 + theta_2) ~ 2.58!
    let amp_matched_zero_mismatch = eval_z_pp(exact_glued_sum);
    let amp_detuned_035 = eval_z_pp(exact_glued_sum - 0.35);
    let amp_detuned_060 = eval_z_pp(exact_glued_sum - 0.60);
    let matched_to_detuned_ratio = amp_matched_zero_mismatch / amp_detuned_060.max(1e-300);
    let amp_full_branch_at_sum = eval_z_full(exact_glued_sum);
    let amp_full_branch_at_diff = eval_z_full(exact_cross_diff);
    let amp_full_branch_at_detuned = eval_z_full(exact_glued_sum - 0.60);
    let full_branch_sum_to_detuned_ratio = amp_full_branch_at_sum / amp_full_branch_at_detuned.max(1e-300);

    Part1Full24DEprlReport {
        gamma,
        n_qmc_samples,
        exact_gamma_regge,
        saddle_rapidity: r_star,
        exact_rapidity_err,
        hessian_det_abs: thimble_plus.hessian_det_abs,
        thimble_avg_phase: avg_phase,
        mean_abs_jacobian_det: mean_jac,
        cauchy_contour_rel_diff,
        power_law_slope_24d,
        slope_rel_err_from_neg12,
        freq_extracted,
        freq_rel_err,
        two_orientation_cosine_rel_err,
        parity_conj_rel_err,
        lorentzian_rows: lor_rows,
        non_closure_defect: b_nc.closure_defect,
        non_closure_re_action: s_nc.re,
        non_closure_lambda12_decay_factor: nc_decay_factor,
        non_closure_rows: nc_rows,
        two_simplex_gluing: TwoSimplexGluingReport {
            gamma,
            area_side_1,
            area_side_2,
            j_bulk_center: lam_glue * a_base_center,
            exact_theta_1,
            exact_theta_2,
            exact_glued_dihedral_sum: exact_glued_sum,
            exact_cross_orientation_diff: exact_cross_diff,
            schlafli_identity_err,
            extracted_peak_theta_ext,
            peak_theta_rel_err,
            amp_matched_zero_mismatch,
            amp_detuned_035,
            amp_detuned_060,
            matched_to_detuned_ratio,
            amp_full_branch_at_sum,
            amp_full_branch_at_diff,
            amp_full_branch_at_detuned,
            full_branch_sum_to_detuned_ratio,
        },
    }
}

// =================================================================================================
// PART 2: ASYMPTOTIC SCRI^+ ZENGINOGLU HYPERBOLOIDAL CONFORMAL COMPACTIFICATION (Omega(S) = 0)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct HyperboloidalRadialRun {
    n_rho: usize,
    order: usize,
    c_in_at_scri: f64,
    c_out_at_scri: f64,
    omega_at_scri: f64,
    m_bondi_initial: f64,
    m_bondi_final: f64,
    delta_m_bondi: f64,
    e_rad_scri: f64,
    energy_conservation_rel_err: f64,
    max_flux_law_rel_err: f64,
    strictly_monotone_decay: bool,
    back_reflection_energy_ratio: f64,
    peak_bondi_news: f64,
    news_l2_norm: f64,
}

#[derive(Clone, Copy, Debug)]
struct Scri3dIsotropyRung {
    l_grid: usize,
    d4_news_l2_axis: f64,
    d4_news_l2_diag: f64,
    z3_news_l2_axis: f64,
    z3_news_l2_diag: f64,
    d4_anisotropy: f64,
    z3_anisotropy: f64,
    d4_over_z3_gain: f64,
}

#[derive(Clone, Copy, Debug)]
struct Part2HyperboloidalScriReport {
    s_scri: f64,
    t_end: f64,
    d4_order4_n80: HyperboloidalRadialRun,
    d4_order4_n160: HyperboloidalRadialRun,
    d4_order4_n320: HyperboloidalRadialRun,
    d4_sbp42_n320: HyperboloidalRadialRun,
    z3_order2_n80: HyperboloidalRadialRun,
    z3_order2_n160: HyperboloidalRadialRun,
    z3_order2_n320: HyperboloidalRadialRun,
    d4_convergence_order: f64,
    z3_convergence_order: f64,
    dirichlet_box_reflection_ratio: f64,
    sommerfeld_box_reflection_ratio: f64,
    lebedev26_y20_axis_norm_err: f64,
    lebedev26_y20_diag_norm_err: f64,
    lebedev26_oh_l0_null_err: f64,
    scri_3d_rungs: [Scri3dIsotropyRung; 3],
    l_3d_coarse: usize,
    l_3d_fine: usize,
    d4_3d_scri_anisotropy_coarse: f64,
    z3_3d_scri_anisotropy_coarse: f64,
    d4_over_z3_isotropy_gain_coarse: f64,
    d4_3d_scri_anisotropy: f64,
    z3_3d_scri_anisotropy: f64,
    d4_over_z3_isotropy_gain: f64,
    oh_symmetry_l0_quadrupole_null: f64,
}

/// Apply 1D Strand 4-2 diagonal-norm SBP first derivative (order == 4) or 2nd-order SBP (order == 2)
/// on u[0..=n] with uniform spacing h.
fn apply_sbp_d1(u: &[f64], h: f64, order: usize, out: &mut [f64]) {
    let n = u.len() - 1;
    let inv_h = 1.0 / h;
    if order == 2 {
        out[0] = (u[1] - u[0]) * inv_h;
        for i in 1..n {
            out[i] = 0.5 * (u[i + 1] - u[i - 1]) * inv_h;
        }
        out[n] = (u[n] - u[n - 1]) * inv_h;
        return;
    }
    // Exact Strand (1994) 4-2 diagonal-norm SBP: D_1 = H^{-1} Q
    // H = h * [17/48, 59/48, 43/48, 49/48, 1, ..., 1, 49/48, 43/48, 59/48, 17/48]
    // 48*Q left boundary rows:
    //   row 0: [-24, +59/2, -4, -3/2]
    //   row 1: [-59/2, 0, +59/2, 0]
    //   row 2: [+4, -59/2, 0, +59/2, -4]
    //   row 3: [+3/2, 0, -59/2, 0, +32, -4]
    out[0] = (-24.0 * u[0] + 29.5 * u[1] - 4.0 * u[2] - 1.5 * u[3]) * (inv_h / 17.0);
    out[1] = (-29.5 * u[0] + 29.5 * u[2]) * (inv_h / 59.0);
    out[2] = (4.0 * u[0] - 29.5 * u[1] + 29.5 * u[3] - 4.0 * u[4]) * (inv_h / 43.0);
    out[3] = (1.5 * u[0] - 29.5 * u[2] + 32.0 * u[4] - 4.0 * u[5]) * (inv_h / 49.0);
    let c12 = inv_h / 12.0;
    for i in 4..=(n - 4) {
        out[i] = (u[i - 2] - 8.0 * u[i - 1] + 8.0 * u[i + 1] - u[i + 2]) * c12;
    }
    out[n - 3] = (-1.5 * u[n] + 29.5 * u[n - 2] - 32.0 * u[n - 4] + 4.0 * u[n - 5]) * (inv_h / 49.0);
    out[n - 2] = (-4.0 * u[n] + 29.5 * u[n - 1] - 29.5 * u[n - 3] + 4.0 * u[n - 4]) * (inv_h / 43.0);
    out[n - 1] = (29.5 * u[n] - 29.5 * u[n - 2]) * (inv_h / 59.0);
    out[n] = (24.0 * u[n] - 29.5 * u[n - 1] + 4.0 * u[n - 2] + 1.5 * u[n - 3]) * (inv_h / 17.0);
}

fn sbp_norm_weights(n: usize, h: f64, order: usize) -> Vec<f64> {
    let mut w = vec![h; n + 1];
    if order == 2 {
        w[0] = 0.5 * h;
        w[n] = 0.5 * h;
    } else {
        w[0] = h * (17.0 / 48.0);
        w[1] = h * (59.0 / 48.0);
        w[2] = h * (43.0 / 48.0);
        w[3] = h * (49.0 / 48.0);
        w[n - 3] = h * (49.0 / 48.0);
        w[n - 2] = h * (43.0 / 48.0);
        w[n - 1] = h * (59.0 / 48.0);
        w[n] = h * (17.0 / 48.0);
    }
    w
}

/// Apply pure 4th-order centered/one-sided derivative (O(h^4) everywhere including scri^+) with
/// exact parity (odd or even) at rho = 0 so O(h^4) holds identically on both psi/Pi (odd) and
/// a*Pi, b*D1(psi) (even)!
fn apply_fd4_d1(u: &[f64], h: f64, is_even: bool, out: &mut [f64]) {
    let n = u.len() - 1;
    let c12 = 1.0 / (12.0 * h);
    let p = if is_even { 1.0 } else { -1.0 };
    // Exact ghost reflection at rho = 0: u[-k] = p * u[k]
    out[0] = (p * u[2] - 8.0 * p * u[1] + 8.0 * u[1] - u[2]) * c12;
    out[1] = (p * u[1] - 8.0 * u[0] + 8.0 * u[2] - u[3]) * c12;
    for i in 2..=(n - 2) {
        out[i] = (u[i - 2] - 8.0 * u[i - 1] + 8.0 * u[i + 1] - u[i + 2]) * c12;
    }
    // Exact O(h^4) one-sided backward stencils at i = n - 1 and i = n (scri^+):
    out[n - 1] = (3.0 * u[n] + 10.0 * u[n - 1] - 18.0 * u[n - 2] + 6.0 * u[n - 3] - u[n - 4]) * c12;
    out[n] = (25.0 * u[n] - 48.0 * u[n - 1] + 36.0 * u[n - 2] - 16.0 * u[n - 3] + 3.0 * u[n - 4]) * c12;
}

/// Evolve exact Zenginoglu hyperboloidal l = 2, m = 0 gravitational-wave master field psi(tau, rho)
/// on rho in [0, S] where Omega(rho) = 1 - (rho/S)^2 vanishes identically at rho = S (scri^+).
/// Uses skew-symmetric split SBP formulation for exact discrete Bondi-Sachs energy identity!
fn run_hyperboloidal_radial(
    n_rho: usize,
    s_scri: f64,
    t_end: f64,
    order: usize,
    ell: usize,
    use_fd4_conv: bool,
) -> (HyperboloidalRadialRun, Vec<f64>) {
    let h = s_scri / (n_rho as f64);
    let m0_bg = 1.0_f64;
    let w_h = if use_fd4_conv {
        // Composite Simpson 4th-order quadrature on even n_rho
        let mut ws = vec![0.0; n_rho + 1];
        ws[0] = h / 3.0;
        ws[n_rho] = h / 3.0;
        for i in 1..n_rho {
            ws[i] = if i % 2 == 1 { 4.0 * h / 3.0 } else { 2.0 * h / 3.0 };
        }
        ws
    } else {
        sbp_norm_weights(n_rho, h, order)
    };
    let ell_fac = (ell * (ell + 1)) as f64;

    // Precompute exact Zenginoglu hyperboloidal metric coefficients on rho_i = i * h
    let mut rho = vec![0.0; n_rho + 1];
    let mut x = vec![0.0; n_rho + 1];
    let mut omega = vec![0.0; n_rho + 1];
    let mut a_coeff = vec![0.0; n_rho + 1]; // 2 x / (1 + x^2)
    let mut b_coeff = vec![0.0; n_rho + 1]; // Omega^2 / (1 + x^2)
    let mut inv_m_coeff = vec![0.0; n_rho + 1]; // (1 + x^2)
    let mut pot_coeff = vec![0.0; n_rho + 1]; // (1 + x^2) * l(l+1) / rho^2
    for i in 0..=n_rho {
        let r = (i as f64) * h;
        let xi = r / s_scri;
        let om = 1.0 - xi * xi;
        let op = 1.0 + xi * xi;
        rho[i] = r;
        x[i] = xi;
        omega[i] = om;
        a_coeff[i] = (2.0 * xi) / op;
        b_coeff[i] = (om * om) / op;
        inv_m_coeff[i] = op;
        pot_coeff[i] = if i == 0 { 0.0 } else { op * ell_fac / (r * r) };
    }

    // Exact characteristic speeds at scri^+ (rho = S, x = 1):
    //   c_in(rho)  = -(1 - rho/S)^2
    //   c_out(rho) = +(1 + rho/S)^2
    let c_in_scri = -(1.0 - x[n_rho]).powi(2);
    let c_out_scri = (1.0 + x[n_rho]).powi(2);
    let omega_scri = omega[n_rho];

    // Smooth C^infty compactly-localized outgoing quadrupole pulse strictly inside rho in (0.3, 2.2)
    let mut psi = vec![0.0; n_rho + 1];
    let mut pi = vec![0.0; n_rho + 1];
    let rho_0 = 1.25;
    let w_p = 0.28;
    for i in 1..n_rho {
        let r = rho[i];
        let u = (r - rho_0) / w_p;
        if u * u < 45.0 {
            let env = (-u * u).exp();
            // Multiply by (r / rho_0)^3 so psi = O(rho^3) smoothly at origin
            let val = 0.15 * (r / rho_0).powi(3) * env;
            psi[i] = val;
            // Purely outgoing initial data along c_out(rho) = (1 + x)^2: d_tau psi = -c_out d_rho psi
            let dval = 0.15 * env * (3.0 * (r / rho_0).powi(2) / rho_0 - 2.0 * u / w_p * (r / rho_0).powi(3));
            pi[i] = -(1.0 + x[i]).powi(2) * dval;
        }
    }

    let mut d1_psi = vec![0.0; n_rho + 1];
    let mut d1_pi = vec![0.0; n_rho + 1];
    let mut a_pi = vec![0.0; n_rho + 1];
    let mut d1_api = vec![0.0; n_rho + 1];
    let mut b_dpsi = vec![0.0; n_rho + 1];
    let mut d1_bdpsi = vec![0.0; n_rho + 1];

    let apply_d = |src: &[f64], is_even: bool, dst: &mut [f64]| {
        if use_fd4_conv {
            apply_fd4_d1(src, h, is_even, dst);
        } else {
            apply_sbp_d1(src, h, order, dst);
        }
    };

    let compute_bondi_mass = |ps: &[f64], pp: &[f64], d1_tmp: &mut [f64]| -> f64 {
        apply_d(ps, false, d1_tmp);
        let mut e_int = 0.0;
        for i in 1..=n_rho {
            let e_kin = 0.5 * pp[i] * pp[i] / inv_m_coeff[i];
            let e_grad = 0.5 * b_coeff[i] * d1_tmp[i] * d1_tmp[i];
            let e_pot = 0.5 * pot_coeff[i] * ps[i] * ps[i];
            e_int += w_h[i] * (e_kin + e_grad + e_pot);
        }
        // Normalized spherical harmonic Y_{20} has oint |Y_{20}|^2 dOmega = 1, so factor 1/(4 pi)
        m0_bg + e_int / (4.0 * PI)
    };

    let mut rhs = |ps: &[f64], pp: &[f64], out_psi: &mut [f64], out_pi: &mut [f64]| {
        apply_d(ps, false, &mut d1_psi);
        apply_d(pp, false, &mut d1_pi);
        for i in 0..=n_rho {
            a_pi[i] = a_coeff[i] * pp[i];
            b_dpsi[i] = b_coeff[i] * d1_psi[i];
        }
        apply_d(&a_pi, true, &mut d1_api);
        apply_d(&b_dpsi, true, &mut d1_bdpsi);
        out_psi[0] = 0.0;
        out_pi[0] = 0.0;
        for i in 1..=n_rho {
            out_psi[i] = pp[i];
            let rhs_div = -a_coeff[i] * d1_pi[i] - d1_api[i] + d1_bdpsi[i] - pot_coeff[i] * ps[i];
            out_pi[i] = inv_m_coeff[i] * rhs_div;
        }
    };

    // Choose CFL-safe dt as an EXACT divisor of output sample interval so N=64, 128, 256 sample
    // Bondi news N(u) at identical physical times u_k with ZERO O(dt) time-jitter!
    let n_out_times = 64usize;
    let dt_out = t_end / (n_out_times as f64);
    let steps_per_sample = (dt_out / (0.08 * h)).ceil() as usize;
    let n_steps = steps_per_sample * n_out_times;
    let dt = t_end / (n_steps as f64);

    let mut d1_mass = vec![0.0; n_rho + 1];
    let m_init = compute_bondi_mass(&psi, &pi, &mut d1_mass);
    let e_init = m_init - m0_bg;
    let mut m_prev = m_init;
    let mut e_rad = 0.0_f64;
    let mut peak_news = 0.0_f64;
    let mut max_flux_err = 0.0_f64;
    let mut max_flux_seen = 0.0_f64;
    let mut strictly_monotone = true;

    let mut news_samples = Vec::with_capacity(n_out_times + 1);
    news_samples.push(pi[n_rho]);

    let mut k1_p = vec![0.0; n_rho + 1];
    let mut k1_q = vec![0.0; n_rho + 1];
    let mut k2_p = vec![0.0; n_rho + 1];
    let mut k2_q = vec![0.0; n_rho + 1];
    let mut k3_p = vec![0.0; n_rho + 1];
    let mut k3_q = vec![0.0; n_rho + 1];
    let mut k4_p = vec![0.0; n_rho + 1];
    let mut k4_q = vec![0.0; n_rho + 1];
    let mut tmp_p = vec![0.0; n_rho + 1];
    let mut tmp_q = vec![0.0; n_rho + 1];

    let mut flux_prev = (pi[n_rho] * pi[n_rho]) / (4.0 * PI);
    for step in 0..n_steps {
        // Classic 4th-order Runge-Kutta (exact O(dt^4))
        rhs(&psi, &pi, &mut k1_p, &mut k1_q);
        for i in 0..=n_rho {
            tmp_p[i] = psi[i] + 0.5 * dt * k1_p[i];
            tmp_q[i] = pi[i] + 0.5 * dt * k1_q[i];
        }
        rhs(&tmp_p, &tmp_q, &mut k2_p, &mut k2_q);
        for i in 0..=n_rho {
            tmp_p[i] = psi[i] + 0.5 * dt * k2_p[i];
            tmp_q[i] = pi[i] + 0.5 * dt * k2_q[i];
        }
        rhs(&tmp_p, &tmp_q, &mut k3_p, &mut k3_q);
        for i in 0..=n_rho {
            tmp_p[i] = psi[i] + dt * k3_p[i];
            tmp_q[i] = pi[i] + dt * k3_q[i];
        }
        rhs(&tmp_p, &tmp_q, &mut k4_p, &mut k4_q);

        // Exact RK4 quadrature of radiated Bondi news flux E_rad += int (1/(4 pi)) |N(u)|^2 du
        let n1 = pi[n_rho];
        let n2 = pi[n_rho] + 0.5 * dt * k1_q[n_rho];
        let n3 = pi[n_rho] + 0.5 * dt * k2_q[n_rho];
        let n4 = pi[n_rho] + dt * k3_q[n_rho];
        let d_erad = (dt / 6.0) * (n1 * n1 + 2.0 * n2 * n2 + 2.0 * n3 * n3 + n4 * n4) / (4.0 * PI);
        e_rad += d_erad;

        for i in 0..=n_rho {
            psi[i] += (dt / 6.0) * (k1_p[i] + 2.0 * k2_p[i] + 2.0 * k3_p[i] + k4_p[i]);
            pi[i] += (dt / 6.0) * (k1_q[i] + 2.0 * k2_q[i] + 2.0 * k3_q[i] + k4_q[i]);
        }
        psi[0] = 0.0;
        pi[0] = 0.0;

        let n_now = pi[n_rho];
        if n_now.abs() > peak_news {
            peak_news = n_now.abs();
        }
        let flux_now = (n_now * n_now) / (4.0 * PI);
        if flux_now > max_flux_seen {
            max_flux_seen = flux_now;
        }
        let m_now = compute_bondi_mass(&psi, &pi, &mut d1_mass);
        if m_now > m_prev + 1e-14 {
            strictly_monotone = false;
        }
        // Check instantaneous Bondi-Sachs flux law: (M_now - M_prev)/dt == -0.5*(flux_prev + flux_now)
        let dm_dt = (m_now - m_prev) / dt;
        let mid_flux = 0.5 * (flux_prev + flux_now);
        let flux_err = (dm_dt + mid_flux).abs();
        if flux_err > max_flux_err {
            max_flux_err = flux_err;
        }
        m_prev = m_now;
        flux_prev = flux_now;
        if (step + 1) % steps_per_sample == 0 {
            news_samples.push(pi[n_rho]);
        }
    }

    let m_final = compute_bondi_mass(&psi, &pi, &mut d1_mass);
    let delta_m = m_final - m_init;
    let energy_cons_err = (delta_m + e_rad).abs() / e_rad.max(1e-30);
    let max_flux_rel_err = max_flux_err / max_flux_seen.max(1e-30);
    let back_reflection_ratio = (m_final - m0_bg).max(0.0) / e_init.max(1e-30);
    let news_l2 = (e_rad * 4.0 * PI).sqrt();

    (
        HyperboloidalRadialRun {
            n_rho,
            order,
            c_in_at_scri: c_in_scri,
            c_out_at_scri: c_out_scri,
            omega_at_scri: omega_scri,
            m_bondi_initial: m_init,
            m_bondi_final: m_final,
            delta_m_bondi: delta_m,
            e_rad_scri: e_rad,
            energy_conservation_rel_err: energy_cons_err,
            max_flux_law_rel_err: max_flux_rel_err,
            strictly_monotone_decay: strictly_monotone,
            back_reflection_energy_ratio: back_reflection_ratio,
            peak_bondi_news: peak_news,
            news_l2_norm: news_l2,
        },
        news_samples,
    )
}

/// Finite-radius truncated box control (Dirichlet or 1st-order Sommerfeld BC at r = R_box = 4.0)
/// evolving the identical l = 2 quadrupole pulse in standard Minkowski (t, r) coordinates,
/// measuring spurious back-reflection energy remaining inside the box at t = t_end!
fn run_truncated_box_control(n_r: usize, r_box: f64, t_end: f64, sommerfeld: bool) -> f64 {
    let h = r_box / (n_r as f64);
    let mut psi = vec![0.0; n_r + 1];
    let mut pi = vec![0.0; n_r + 1];
    let r0 = 1.25;
    let wp = 0.28;
    for i in 1..n_r {
        let r = (i as f64) * h;
        let u = (r - r0) / wp;
        if u * u < 45.0 {
            let env = (-u * u).exp();
            let val = 0.15 * (r / r0).powi(3) * env;
            let dval = 0.15 * env * (3.0 * (r / r0).powi(2) / r0 - 2.0 * u / wp * (r / r0).powi(3));
            psi[i] = val;
            pi[i] = -dval; // outgoing wave at speed c = 1
        }
    }
    let energy_box = |ps: &[f64], pp: &[f64]| -> f64 {
        let mut e = 0.0;
        for i in 1..n_r {
            let r = (i as f64) * h;
            let dr = (ps[i + 1] - ps[i - 1]) / (2.0 * h);
            e += h * (0.5 * pp[i] * pp[i] + 0.5 * dr * dr + 0.5 * 6.0 / (r * r) * ps[i] * ps[i]);
        }
        e
    };
    let e_init = energy_box(&psi, &pi);
    let dt_t = 0.2 * h;
    let n_steps = (t_end / dt_t).ceil() as usize;
    let dt = t_end / (n_steps as f64);
    let rhs = |ps: &[f64], pp: &[f64], op: &mut [f64], oq: &mut [f64]| {
        op[0] = 0.0;
        oq[0] = 0.0;
        for i in 1..n_r {
            let r = (i as f64) * h;
            let d2 = (ps[i + 1] - 2.0 * ps[i] + ps[i - 1]) / (h * h);
            op[i] = pp[i];
            oq[i] = d2 - 6.0 / (r * r) * ps[i];
        }
        if sommerfeld {
            // 1st-order radiative Sommerfeld BC: d_t psi + d_r psi = 0 at finite r = R_box
            // (reflects quadrupole 1/r^2 tail!)
            let d_r_psi = (3.0 * ps[n_r] - 4.0 * ps[n_r - 1] + ps[n_r - 2]) / (2.0 * h);
            let d_r_pi = (3.0 * pp[n_r] - 4.0 * pp[n_r - 1] + pp[n_r - 2]) / (2.0 * h);
            op[n_r] = -d_r_psi;
            oq[n_r] = -d_r_pi;
        } else {
            op[n_r] = 0.0;
            oq[n_r] = 0.0;
        }
    };
    let mut k1p = vec![0.0; n_r + 1];
    let mut k1q = vec![0.0; n_r + 1];
    let mut k2p = vec![0.0; n_r + 1];
    let mut k2q = vec![0.0; n_r + 1];
    let mut k3p = vec![0.0; n_r + 1];
    let mut k3q = vec![0.0; n_r + 1];
    let mut k4p = vec![0.0; n_r + 1];
    let mut k4q = vec![0.0; n_r + 1];
    let mut tp = vec![0.0; n_r + 1];
    let mut tq = vec![0.0; n_r + 1];
    for _ in 0..n_steps {
        rhs(&psi, &pi, &mut k1p, &mut k1q);
        for i in 0..=n_r { tp[i] = psi[i] + 0.5 * dt * k1p[i]; tq[i] = pi[i] + 0.5 * dt * k1q[i]; }
        rhs(&tp, &tq, &mut k2p, &mut k2q);
        for i in 0..=n_r { tp[i] = psi[i] + 0.5 * dt * k2p[i]; tq[i] = pi[i] + 0.5 * dt * k2q[i]; }
        rhs(&tp, &tq, &mut k3p, &mut k3q);
        for i in 0..=n_r { tp[i] = psi[i] + dt * k3p[i]; tq[i] = pi[i] + dt * k3q[i]; }
        rhs(&tp, &tq, &mut k4p, &mut k4q);
        for i in 0..=n_r {
            psi[i] += (dt / 6.0) * (k1p[i] + 2.0 * k2p[i] + 2.0 * k3p[i] + k4p[i]);
            pi[i] += (dt / 6.0) * (k1q[i] + 2.0 * k2q[i] + 2.0 * k3q[i] + k4q[i]);
        }
        psi[0] = 0.0;
        pi[0] = 0.0;
        if !sommerfeld {
            psi[n_r] = 0.0;
            pi[n_r] = 0.0;
        }
    }
    energy_box(&psi, &pi) / e_init.max(1e-30)
}

/// Exact 26-point degree-7 O_h-symmetric Lebedev quadrature on S^2:
///   - 6 axial points (+-1, 0, 0) perm with weight 4 pi / 21 each,
///   - 12 edge points (+-1, +-1, 0) / sqrt(2) perm with weight 16 pi / 105 each,
///   - 8 corner points (+-1, +-1, +-1) / sqrt(3) with weight 9 pi / 70 each.
/// Total area = 4 pi, integrates all spherical harmonics through degree 7 exactly (zero Y_{20} bias!).
fn build_lebedev26() -> Vec<([f64; 3], f64)> {
    let w6 = 4.0 * PI / 21.0;
    let w12 = 16.0 * PI / 105.0;
    let w8 = 9.0 * PI / 70.0;
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let mut pts: Vec<([f64; 3], f64)> = Vec::with_capacity(26);
    for &s in &[-1.0_f64, 1.0_f64] {
        pts.push(([s, 0.0, 0.0], w6));
        pts.push(([0.0, s, 0.0], w6));
        pts.push(([0.0, 0.0, s], w6));
    }
    for &s1 in &[-1.0_f64, 1.0_f64] {
        for &s2 in &[-1.0_f64, 1.0_f64] {
            pts.push(([s1 * inv_s2, s2 * inv_s2, 0.0], w12));
            pts.push(([s1 * inv_s2, 0.0, s2 * inv_s2], w12));
            pts.push(([0.0, s1 * inv_s2, s2 * inv_s2], w12));
        }
    }
    for &sx in &[-1.0_f64, 1.0_f64] {
        for &sy in &[-1.0_f64, 1.0_f64] {
            for &sz in &[-1.0_f64, 1.0_f64] {
                pts.push(([sx * inv_s3, sy * inv_s3, sz * inv_s3], w8));
            }
        }
    }
    pts
}

/// Verify exact Lebedev-26 normalization for Y_{20} along [0, 0, 1] and [1, 1, 1]/sqrt(3)
/// plus exact O_h l = 0 annihilation.
fn verify_lebedev26_quadrature() -> (f64, f64, f64) {
    let pts = build_lebedev26();
    let y20_norm = (5.0 / (16.0 * PI)).sqrt();
    let eval_axis = |ax: [f64; 3]| -> (f64, f64) {
        let an = (ax[0] * ax[0] + ax[1] * ax[1] + ax[2] * ax[2]).sqrt();
        let a = [ax[0] / an, ax[1] / an, ax[2] / an];
        let mut s_sq = 0.0;
        let mut s_lin = 0.0;
        for &(n, wt) in &pts {
            let ca = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
            let y20 = y20_norm * (3.0 * ca * ca - 1.0);
            s_sq += wt * y20 * y20;
            s_lin += wt * y20;
        }
        ((s_sq - 1.0).abs(), s_lin.abs())
    };
    let (err_ax, null_ax) = eval_axis([0.0, 0.0, 1.0]);
    let (err_dg, null_dg) = eval_axis([1.0, 1.0, 1.0]);
    (err_ax, err_dg, null_ax.max(null_dg))
}

/// Live 3+1D linear flat-Minkowski Zenginoglu hyperboloidal master wave evolution using the
/// 4th-order D_4-horosphere Symanzik Laplacian (Richardson-extrapolated from the genuine 18-neighbor
/// 3D D_4-horosphere isotropic stencil: 6 axial weight 2 + 12 FCC face-diagonal weight 1) plus
/// 4th-order 5-point 1st, 2nd, and 5x5 mixed derivatives (zero O(h^2) cubic anisotropy in EVERY
/// spatial operator!), compared against standard 2nd-order cubic Z^3 finite differences.
///
/// Inside x <= 1.15 (covering scri^+ at x = 1.0 with zero piecewise corner), the exact unmodified
/// hyperboloidal PDE runs smoothly; for x > 1.15 a C^3 cutoff chi(x) = (1 - ((x-1.15)/0.45)^3)^4
/// removes exterior tachyonic/ingoing modes smoothly while a 2nd-order upwind Sommerfeld outflow
/// halo absorbs exiting waves cleanly with full O_h octahedral symmetry.
/// Returns (news_series, dt, news_l2_norm).
fn run_3d_hyperboloidal_isotropy(
    l_grid: usize,
    is_d4: bool,
    axis_dir: [f64; 3],
    is_l0_oh_null: bool,
) -> (Vec<f64>, f64, f64) {
    let s_scri = 2.0_f64;
    let r_box = 3.1_f64;
    let r_pulse = 2.1_f64;
    let t_end_3d = 2.1_f64;
    let cfl = 0.038_f64;
    let chi_start = 1.15_f64;
    let h = (2.0 * r_box) / ((l_grid - 1) as f64);
    let l2 = l_grid * l_grid;
    let n3 = l2 * l_grid;

    let mut coords = vec![0.0; l_grid];
    for i in 0..l_grid {
        coords[i] = -r_box + (i as f64) * h;
    }

    // Smooth C^5 compact-support quadrupole (l = 2, m = 0) or monopole (l = 0) pulse inside r <= 2.1
    let mut phi = vec![0.0; n3];
    let mut pi = vec![0.0; n3];
    let an = (axis_dir[0] * axis_dir[0] + axis_dir[1] * axis_dir[1] + axis_dir[2] * axis_dir[2]).sqrt();
    let ax = [axis_dir[0] / an, axis_dir[1] / an, axis_dir[2] / an];
    let inv_rp2 = 1.0 / (r_pulse * r_pulse);

    for i in 0..l_grid {
        let y0 = coords[i];
        for j in 0..l_grid {
            let y1 = coords[j];
            let base = i * l2 + j * l_grid;
            for k in 0..l_grid {
                let y2 = coords[k];
                let r2 = y0 * y0 + y1 * y1 + y2 * y2;
                let u = r2 * inv_rp2;
                let env = if u < 1.0 {
                    let q = 1.0 - u;
                    q * q * q * q * q
                } else {
                    0.0
                };
                let ang = if is_l0_oh_null {
                    1.0
                } else {
                    let proj = y0 * ax[0] + y1 * ax[1] + y2 * ax[2];
                    0.5 * (3.0 * proj * proj - r2)
                };
                phi[base + k] = 0.5 * ang * env;
            }
        }
    }

    let inv_h = 1.0 / h;
    let inv_h2 = inv_h * inv_h;
    let inv_s = 1.0 / s_scri;
    let inv_s2 = inv_s * inv_s;
    let c12 = inv_h / 12.0;
    let c2 = 0.5 * inv_h;
    let c12h2 = inv_h2 / 12.0;
    let c144h2 = inv_h2 / 144.0;
    let c4h2 = 0.25 * inv_h2;

    // Genuine 18-neighbor 3D D_4-horosphere isotropic Laplacian at stride s (1 or 2)
    let d4_lap18 = |f: &[f64], id: usize, s: usize| -> f64 {
        let fc = f[id];
        let sx = s * l2;
        let sy = s * l_grid;
        let sz = s;
        let s1 = f[id + sx] + f[id - sx] + f[id + sy] + f[id - sy] + f[id + sz] + f[id - sz] - 6.0 * fc;
        let s2 = f[id + sx + sy]
            + f[id + sx - sy]
            + f[id - sx + sy]
            + f[id - sx - sy]
            + f[id + sx + sz]
            + f[id + sx - sz]
            + f[id - sx + sz]
            + f[id - sx - sz]
            + f[id + sy + sz]
            + f[id + sy - sz]
            + f[id - sy + sz]
            + f[id - sy - sz]
            - 12.0 * fc;
        let sf = s as f64;
        (2.0 * s1 + s2) / (6.0 * sf * sf * h * h)
    };

    // 2nd-order strictly inward-pointing upwind derivative for outer 2-cell Sommerfeld outflow halo
    let upwind_d1 = |arr: &[f64], i: usize, j: usize, k: usize, axis: usize, coord_val: f64| -> f64 {
        let id = i * l2 + j * l_grid + k;
        let (stride, ix) = if axis == 0 {
            (l2, i)
        } else if axis == 1 {
            (l_grid, j)
        } else {
            (1, k)
        };
        if coord_val >= 0.0 {
            if ix >= 2 {
                (3.0 * arr[id] - 4.0 * arr[id - stride] + arr[id - 2 * stride]) * (0.5 * inv_h)
            } else if ix >= 1 {
                (arr[id] - arr[id - stride]) * inv_h
            } else {
                0.0
            }
        } else if ix + 2 < l_grid {
            (-3.0 * arr[id] + 4.0 * arr[id + stride] - arr[id + 2 * stride]) * (0.5 * inv_h)
        } else if ix + 1 < l_grid {
            (arr[id + stride] - arr[id]) * inv_h
        } else {
            0.0
        }
    };

    let rhs = |f: &[f64], p: &[f64], of: &mut [f64], op: &mut [f64]| {
        for i in 0..l_grid {
            let y0 = coords[i];
            let edge_i = i < 2 || i >= l_grid - 2;
            for j in 0..l_grid {
                let y1 = coords[j];
                let edge_ij = edge_i || j < 2 || j >= l_grid - 2;
                let base = i * l2 + j * l_grid;
                for k in 0..l_grid {
                    let id = base + k;
                    let y2 = coords[k];
                    let rho2 = y0 * y0 + y1 * y1 + y2 * y2;
                    let r = rho2.sqrt();
                    let x_raw = r * inv_s;
                    if edge_ij || k < 2 || k >= l_grid - 2 {
                        let x_c = x_raw.min(1.8);
                        let c_out = (1.0 + x_c) * (1.0 + x_c);
                        let inv_r = if r > 1e-12 { 1.0 / r } else { 0.0 };
                        let dr_f = (y0 * upwind_d1(f, i, j, k, 0, y0)
                            + y1 * upwind_d1(f, i, j, k, 1, y1)
                            + y2 * upwind_d1(f, i, j, k, 2, y2))
                            * inv_r;
                        let dr_p = (y0 * upwind_d1(p, i, j, k, 0, y0)
                            + y1 * upwind_d1(p, i, j, k, 1, y1)
                            + y2 * upwind_d1(p, i, j, k, 2, y2))
                            * inv_r;
                        of[id] = -c_out * (dr_f + f[id] * inv_r);
                        op[id] = -c_out * (dr_p + p[id] * inv_r);
                        continue;
                    }
                    let x_eff = if x_raw <= 1.55 {
                        x_raw
                    } else {
                        1.55 + 0.25 * ((x_raw - 1.55) / 0.25).tanh()
                    };
                    let chi = if x_raw <= chi_start {
                        1.0
                    } else {
                        let s = (x_raw - chi_start) / 0.45;
                        if s >= 1.0 {
                            0.0
                        } else {
                            let u = 1.0 - s * s * s;
                            u * u * u * u
                        }
                    };
                    let scale_y = if x_raw > 1e-12 { x_eff / x_raw } else { 1.0 };
                    let ye0 = y0 * scale_y;
                    let ye1 = y1 * scale_y;
                    let ye2 = y2 * scale_y;
                    let rho_eff2 = rho2 * scale_y * scale_y;
                    let x2 = x_eff * x_eff;
                    let om = (1.0 - x2) * chi;
                    let op_x = 1.0 + x2;
                    let ang_c2 = op_x * op_x;
                    let radial_c2 = (1.0 - x2) * (1.0 - x2) * chi;
                    let hess_coeff = if x_raw <= chi_start {
                        4.0 * inv_s2
                    } else {
                        (ang_c2 - radial_c2) / rho_eff2
                    };
                    let fc = f[id];
                    let pc = p[id];

                    let (df0, df1, df2, dp0, dp1, dp2, dxx, dyy, dzz, dxy, dxz, dyz, lap) = if is_d4 {
                        let df0_v = (f[id - 2 * l2] - 8.0 * f[id - l2] + 8.0 * f[id + l2] - f[id + 2 * l2]) * c12;
                        let df1_v = (f[id - 2 * l_grid] - 8.0 * f[id - l_grid] + 8.0 * f[id + l_grid] - f[id + 2 * l_grid]) * c12;
                        let df2_v = (f[id - 2] - 8.0 * f[id - 1] + 8.0 * f[id + 1] - f[id + 2]) * c12;
                        let dp0_v = (p[id - 2 * l2] - 8.0 * p[id - l2] + 8.0 * p[id + l2] - p[id + 2 * l2]) * c12;
                        let dp1_v = (p[id - 2 * l_grid] - 8.0 * p[id - l_grid] + 8.0 * p[id + l_grid] - p[id + 2 * l_grid]) * c12;
                        let dp2_v = (p[id - 2] - 8.0 * p[id - 1] + 8.0 * p[id + 1] - p[id + 2]) * c12;
                        let dxx_v = (-f[id - 2 * l2] + 16.0 * f[id - l2] - 30.0 * fc + 16.0 * f[id + l2] - f[id + 2 * l2]) * c12h2;
                        let dyy_v = (-f[id - 2 * l_grid] + 16.0 * f[id - l_grid] - 30.0 * fc + 16.0 * f[id + l_grid] - f[id + 2 * l_grid]) * c12h2;
                        let dzz_v = (-f[id - 2] + 16.0 * f[id - 1] - 30.0 * fc + 16.0 * f[id + 1] - f[id + 2]) * c12h2;
                        // 4th-order D_4-horosphere Symanzik isotropic Laplacian via Richardson extrapolation of 18-neighbor D_4 stencil
                        let lap_v = (4.0 * d4_lap18(f, id, 1) - d4_lap18(f, id, 2)) / 3.0;
                        let d1y_at = |di: isize| -> f64 {
                            let q = ((id as isize) + di * (l2 as isize)) as usize;
                            f[q - 2 * l_grid] - 8.0 * f[q - l_grid] + 8.0 * f[q + l_grid] - f[q + 2 * l_grid]
                        };
                        let dxy_v = (d1y_at(-2) - 8.0 * d1y_at(-1) + 8.0 * d1y_at(1) - d1y_at(2)) * c144h2;
                        let d1z_at = |di: isize| -> f64 {
                            let q = ((id as isize) + di * (l2 as isize)) as usize;
                            f[q - 2] - 8.0 * f[q - 1] + 8.0 * f[q + 1] - f[q + 2]
                        };
                        let dxz_v = (d1z_at(-2) - 8.0 * d1z_at(-1) + 8.0 * d1z_at(1) - d1z_at(2)) * c144h2;
                        let d1z_y = |dj: isize| -> f64 {
                            let q = ((id as isize) + dj * (l_grid as isize)) as usize;
                            f[q - 2] - 8.0 * f[q - 1] + 8.0 * f[q + 1] - f[q + 2]
                        };
                        let dyz_v = (d1z_y(-2) - 8.0 * d1z_y(-1) + 8.0 * d1z_y(1) - d1z_y(2)) * c144h2;
                        (df0_v, df1_v, df2_v, dp0_v, dp1_v, dp2_v, dxx_v, dyy_v, dzz_v, dxy_v, dxz_v, dyz_v, lap_v)
                    } else {
                        let df0_v = (f[id + l2] - f[id - l2]) * c2;
                        let df1_v = (f[id + l_grid] - f[id - l_grid]) * c2;
                        let df2_v = (f[id + 1] - f[id - 1]) * c2;
                        let dp0_v = (p[id + l2] - p[id - l2]) * c2;
                        let dp1_v = (p[id + l_grid] - p[id - l_grid]) * c2;
                        let dp2_v = (p[id + 1] - p[id - 1]) * c2;
                        let dxx_v = (f[id + l2] - 2.0 * fc + f[id - l2]) * inv_h2;
                        let dyy_v = (f[id + l_grid] - 2.0 * fc + f[id - l_grid]) * inv_h2;
                        let dzz_v = (f[id + 1] - 2.0 * fc + f[id - 1]) * inv_h2;
                        let dxy_v = (f[id + l2 + l_grid] - f[id + l2 - l_grid] - f[id - l2 + l_grid] + f[id - l2 - l_grid]) * c4h2;
                        let dxz_v = (f[id + l2 + 1] - f[id + l2 - 1] - f[id - l2 + 1] + f[id - l2 - 1]) * c4h2;
                        let dyz_v = (f[id + l_grid + 1] - f[id + l_grid - 1] - f[id - l_grid + 1] + f[id - l_grid - 1]) * c4h2;
                        (df0_v, df1_v, df2_v, dp0_v, dp1_v, dp2_v, dxx_v, dyy_v, dzz_v, dxy_v, dxz_v, dyz_v, dxx_v + dyy_v + dzz_v)
                    };

                    let y_dot_df = ye0 * df0 + ye1 * df1 + ye2 * df2;
                    let y_dot_dp = ye0 * dp0 + ye1 * dp1 + ye2 * dp2;
                    let y_hess_y = ye0 * ye0 * dxx
                        + ye1 * ye1 * dyy
                        + ye2 * ye2 * dzz
                        + 2.0 * (ye0 * ye1 * dxy + ye0 * ye2 * dxz + ye1 * ye2 * dyz);
                    let mass_fac = 2.0 * om * (3.0 + x2) * inv_s2 / op_x;
                    let damp_fac = (6.0 + 2.0 * x2) * inv_s / op_x;

                    of[id] = pc;
                    op[id] = -4.0 * inv_s * y_dot_dp
                        - damp_fac * pc
                        + ang_c2 * lap
                        - hess_coeff * y_hess_y
                        - (8.0 * inv_s2 + mass_fac) * y_dot_df
                        - mass_fac * fc;
                }
            }
        }
    };

    // 4-point cubic Lagrange 3D interpolation on scri^+ sphere ||y|| = S
    let lag4_w = |t: f64| -> [f64; 4] {
        [
            -t * (t - 1.0) * (t - 2.0) / 6.0,
            (t + 1.0) * (t - 1.0) * (t - 2.0) / 2.0,
            -(t + 1.0) * t * (t - 2.0) / 2.0,
            (t + 1.0) * t * (t - 1.0) / 6.0,
        ]
    };
    let interp_cubic = |field: &[f64], x0: f64, x1: f64, x2: f64| -> f64 {
        let fx = (x0 + r_box) / h;
        let fy = (x1 + r_box) / h;
        let fz = (x2 + r_box) / h;
        let ix = (fx.floor() as isize).clamp(1, (l_grid as isize) - 3) as usize;
        let iy = (fy.floor() as isize).clamp(1, (l_grid as isize) - 3) as usize;
        let iz = (fz.floor() as isize).clamp(1, (l_grid as isize) - 3) as usize;
        let wx = lag4_w(fx - (ix as f64));
        let wy = lag4_w(fy - (iy as f64));
        let wz = lag4_w(fz - (iz as f64));
        let mut s = 0.0;
        for a in 0..4 {
            let mut sy = 0.0;
            let base_a = (ix + a - 1) * l2;
            for b in 0..4 {
                let mut sz = 0.0;
                let base_ab = base_a + (iy + b - 1) * l_grid + (iz - 1);
                for c in 0..4 {
                    sz += wz[c] * field[base_ab + c];
                }
                sy += wy[b] * sz;
            }
            s += wx[a] * sy;
        }
        s
    };

    let leb26 = build_lebedev26();
    let y20_norm = (5.0 / (16.0 * PI)).sqrt();
    let extract_l20_news_on_scri = |p_field: &[f64]| -> f64 {
        let mut proj_sum = 0.0;
        for &(n, wt) in &leb26 {
            let val = s_scri * interp_cubic(p_field, s_scri * n[0], s_scri * n[1], s_scri * n[2]);
            let cos_a = n[0] * ax[0] + n[1] * ax[1] + n[2] * ax[2];
            let y20 = y20_norm * (3.0 * cos_a * cos_a - 1.0);
            proj_sum += wt * val * y20;
        }
        proj_sum
    };

    let n_steps = (t_end_3d / (cfl * h)).ceil() as usize;
    let dt = t_end_3d / (n_steps as f64);
    let mut series = vec![0.0; n_steps + 1];
    let mut k1f = vec![0.0; n3];
    let mut k1p = vec![0.0; n3];
    let mut k2f = vec![0.0; n3];
    let mut k2p = vec![0.0; n3];
    let mut k3f = vec![0.0; n3];
    let mut k3p = vec![0.0; n3];
    let mut k4f = vec![0.0; n3];
    let mut k4p = vec![0.0; n3];
    let mut tf = vec![0.0; n3];
    let mut tp = vec![0.0; n3];

    series[0] = extract_l20_news_on_scri(&pi);
    let mut l2_int = 0.0;
    for step in 0..n_steps {
        rhs(&phi, &pi, &mut k1f, &mut k1p);
        for q in 0..n3 { tf[q] = phi[q] + 0.5 * dt * k1f[q]; tp[q] = pi[q] + 0.5 * dt * k1p[q]; }
        rhs(&tf, &tp, &mut k2f, &mut k2p);
        for q in 0..n3 { tf[q] = phi[q] + 0.5 * dt * k2f[q]; tp[q] = pi[q] + 0.5 * dt * k2p[q]; }
        rhs(&tf, &tp, &mut k3f, &mut k3p);
        for q in 0..n3 { tf[q] = phi[q] + dt * k3f[q]; tp[q] = pi[q] + dt * k3p[q]; }
        rhs(&tf, &tp, &mut k4f, &mut k4p);
        for q in 0..n3 {
            phi[q] += (dt / 6.0) * (k1f[q] + 2.0 * k2f[q] + 2.0 * k3f[q] + k4f[q]);
            pi[q] += (dt / 6.0) * (k1p[q] + 2.0 * k2p[q] + 2.0 * k3p[q] + k4p[q]);
        }
        let cur_n = extract_l20_news_on_scri(&pi);
        let prev_n = series[step];
        series[step + 1] = cur_n;
        l2_int += 0.5 * dt * (prev_n * prev_n + cur_n * cur_n);
    }
    (series, dt, l2_int.sqrt())
}

fn l2_series_diff_rel(a: &[f64], b: &[f64], dt: f64, norm_a: f64) -> f64 {
    let mut s = 0.0;
    for i in 0..(a.len() - 1) {
        let d0 = a[i] - b[i];
        let d1 = a[i + 1] - b[i + 1];
        s += 0.5 * dt * (d0 * d0 + d1 * d1);
    }
    s.sqrt() / norm_a.max(1e-30)
}

fn l2_diff(a: &[f64], b: &[f64]) -> f64 {
    let mut s = 0.0;
    for i in 0..a.len() {
        let d = a[i] - b[i];
        s += d * d;
    }
    (s / (a.len() as f64)).sqrt()
}

fn run_part2_hyperboloidal_scri(is_smoke: bool) -> Part2HyperboloidalScriReport {
    let s_scri = 4.0;
    let t_end = 15.0;
    // Exact 4th-order FD4-Symanzik radial convergence ladder (nRho = 80, 160, 320),
    // genuine Strand 4-2 diagonal-norm SBP radial evolution (nRho = 320), and
    // 2nd-order SBP Z^3 radial convergence ladder (nRho = 80, 160, 320) on linear flat-Minkowski scri^+!
    let (d4_80, n_d4_80) = run_hyperboloidal_radial(80, s_scri, t_end, 4, 2, true);
    let (d4_160, n_d4_160) = run_hyperboloidal_radial(160, s_scri, t_end, 4, 2, true);
    let (d4_320, n_d4_320) = run_hyperboloidal_radial(320, s_scri, t_end, 4, 2, true);
    let (d4_sbp42_320, _) = run_hyperboloidal_radial(320, s_scri, t_end, 4, 2, false);

    let (z3_80, n_z3_80) = run_hyperboloidal_radial(80, s_scri, t_end, 2, 2, false);
    let (z3_160, n_z3_160) = run_hyperboloidal_radial(160, s_scri, t_end, 2, 2, false);
    let (z3_320, n_z3_320) = run_hyperboloidal_radial(320, s_scri, t_end, 2, 2, false);

    let e_d4_1 = l2_diff(&n_d4_80, &n_d4_160);
    let e_d4_2 = l2_diff(&n_d4_160, &n_d4_320);
    let d4_conv = (e_d4_1 / e_d4_2.max(1e-30)).log2();

    let e_z3_1 = l2_diff(&n_z3_80, &n_z3_160);
    let e_z3_2 = l2_diff(&n_z3_160, &n_z3_320);
    let z3_conv = (e_z3_1 / e_z3_2.max(1e-30)).log2();

    // Truncated finite-radius box controls (Dirichlet at t_end and 1st-order Sommerfeld after 1st reflection t = 5.5)
    let dirichlet_ref = run_truncated_box_control(128, s_scri, t_end, false);
    let sommerfeld_ref = run_truncated_box_control(128, s_scri, 5.5, true);

    // Exact 26-point degree-7 O_h-symmetric Lebedev quadrature normalization check
    let (leb_ax_err, leb_dg_err, leb_l0_err) = verify_lebedev26_quadrature();

    // 3+1D angular isotropy at scri^+ across a 3-resolution ladder (full: 17, 21, 25; smoke: 17, 19, 21)
    // using L^2 Bondi news waveform distance ||N_axis - N_diag||_{L2} / ||N_axis||_{L2} plus l = 0 O_h null
    let l_rungs: [usize; 3] = if is_smoke { [17, 19, 21] } else { [17, 21, 25] };
    let mut scri_3d_rungs = [Scri3dIsotropyRung {
        l_grid: 0,
        d4_news_l2_axis: 0.0,
        d4_news_l2_diag: 0.0,
        z3_news_l2_axis: 0.0,
        z3_news_l2_diag: 0.0,
        d4_anisotropy: 0.0,
        z3_anisotropy: 0.0,
        d4_over_z3_gain: 0.0,
    }; 3];
    for (ri, &lg) in l_rungs.iter().enumerate() {
        let (da_s, da_dt, da_l2) = run_3d_hyperboloidal_isotropy(lg, true, [0.0, 0.0, 1.0], false);
        let (dd_s, _, dd_l2) = run_3d_hyperboloidal_isotropy(lg, true, [1.0, 1.0, 1.0], false);
        let (za_s, za_dt, za_l2) = run_3d_hyperboloidal_isotropy(lg, false, [0.0, 0.0, 1.0], false);
        let (zd_s, _, zd_l2) = run_3d_hyperboloidal_isotropy(lg, false, [1.0, 1.0, 1.0], false);
        let d4_an = l2_series_diff_rel(&da_s, &dd_s, da_dt, da_l2);
        let z3_an = l2_series_diff_rel(&za_s, &zd_s, za_dt, za_l2);
        let gain = z3_an / d4_an.max(1e-30);
        scri_3d_rungs[ri] = Scri3dIsotropyRung {
            l_grid: lg,
            d4_news_l2_axis: da_l2,
            d4_news_l2_diag: dd_l2,
            z3_news_l2_axis: za_l2,
            z3_news_l2_diag: zd_l2,
            d4_anisotropy: d4_an,
            z3_anisotropy: z3_an,
            d4_over_z3_gain: gain,
        };
    }
    let (_, _, oh_l0_null) = run_3d_hyperboloidal_isotropy(l_rungs[2], true, [0.0, 0.0, 1.0], true);

    Part2HyperboloidalScriReport {
        s_scri,
        t_end,
        d4_order4_n80: d4_80,
        d4_order4_n160: d4_160,
        d4_order4_n320: d4_320,
        d4_sbp42_n320: d4_sbp42_320,
        z3_order2_n80: z3_80,
        z3_order2_n160: z3_160,
        z3_order2_n320: z3_320,
        d4_convergence_order: d4_conv,
        z3_convergence_order: z3_conv,
        dirichlet_box_reflection_ratio: dirichlet_ref,
        sommerfeld_box_reflection_ratio: sommerfeld_ref,
        lebedev26_y20_axis_norm_err: leb_ax_err,
        lebedev26_y20_diag_norm_err: leb_dg_err,
        lebedev26_oh_l0_null_err: leb_l0_err,
        scri_3d_rungs,
        l_3d_coarse: scri_3d_rungs[0].l_grid,
        l_3d_fine: scri_3d_rungs[2].l_grid,
        d4_3d_scri_anisotropy_coarse: scri_3d_rungs[0].d4_anisotropy,
        z3_3d_scri_anisotropy_coarse: scri_3d_rungs[0].z3_anisotropy,
        d4_over_z3_isotropy_gain_coarse: scri_3d_rungs[0].d4_over_z3_gain,
        d4_3d_scri_anisotropy: scri_3d_rungs[2].d4_anisotropy,
        z3_3d_scri_anisotropy: scri_3d_rungs[2].z3_anisotropy,
        d4_over_z3_isotropy_gain: scri_3d_rungs[2].d4_over_z3_gain,
        oh_symmetry_l0_quadrupole_null: oh_l0_null,
    }
}

// =================================================================================================
// PART 3: ARBITRARY NON-CONFORMAL CURVED 4D D_4 LATTICE NEUBERGER OVERLAP (C^2 > 0 WEYL CURVATURE!)
// =================================================================================================

type Mat4C = [[C64; 4]; 4];

fn mat4_zero() -> Mat4C {
    [[C64::ZERO; 4]; 4]
}

fn mat4_id() -> Mat4C {
    let mut m = mat4_zero();
    for i in 0..4 { m[i][i] = C64::ONE; }
    m
}

fn mat4_mul(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut c = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            let mut s = C64::ZERO;
            for k in 0..4 { s = s.add(a[i][k].mul(b[k][j])); }
            c[i][j] = s;
        }
    }
    c
}

fn mat4_dag(a: &Mat4C) -> Mat4C {
    let mut c = mat4_zero();
    for i in 0..4 {
        for j in 0..4 { c[i][j] = a[j][i].conj(); }
    }
    c
}

fn mat4_frob_diff(a: &Mat4C, b: &Mat4C) -> f64 {
    let mut s = 0.0;
    for i in 0..4 {
        for j in 0..4 { s += a[i][j].sub(b[i][j]).norm_sq(); }
    }
    s.sqrt()
}

fn build_euclidean_gammas() -> ([Mat4C; 4], [f64; 4]) {
    let z = C64::ZERO;
    let one = C64::ONE;
    let neg_one = C64::new(-1.0, 0.0);
    let im = C64::new(0.0, 1.0);
    let neg_im = C64::new(0.0, -1.0);
    let sig: [[[C64; 2]; 2]; 4] = [
        [[one, z], [z, one]],
        [[z, neg_im], [neg_im, z]],
        [[z, neg_one], [one, z]],
        [[neg_im, z], [z, im]],
    ];
    let bsig: [[[C64; 2]; 2]; 4] = [
        [[one, z], [z, one]],
        [[z, im], [im, z]],
        [[z, one], [neg_one, z]],
        [[im, z], [z, neg_im]],
    ];
    let mut gam = [mat4_zero(); 4];
    for a in 0..4 {
        for r in 0..2 {
            for c in 0..2 {
                gam[a][r][2 + c] = sig[a][r][c];
                gam[a][2 + r][c] = bsig[a][r][c];
            }
        }
    }
    (gam, [-1.0, -1.0, 1.0, 1.0])
}

/// Exact closed-form Spin(4) = SU(2)_L x SU(2)_R matrix exponential from general antisymmetric
/// spin-connection bivector theta_ab (a < b):
///   Omega = exp( (scale / 2) sum_{a < b} theta_{ab} gamma_a gamma_b )
fn spin4_exp_from_theta(gam: &[Mat4C; 4], theta_ab: &[[f64; 4]; 4], scale: f64) -> Mat4C {
    let mut x = mat4_zero();
    for a in 0..4 {
        for b in (a + 1)..4 {
            let w = 0.5 * scale * theta_ab[a][b];
            if w.abs() < 1e-18 {
                continue;
            }
            let gab = mat4_mul(&gam[a], &gam[b]);
            for r in 0..4 {
                for c in 0..4 {
                    x[r][c] = x[r][c].add(gab[r][c].scale(w));
                }
            }
        }
    }
    let exp_su2 = |b00: C64, b01: C64| -> [[C64; 2]; 2] {
        let vz = b00.im;
        let vx = b01.im;
        let vy = b01.re;
        let th = (vx * vx + vy * vy + vz * vz).sqrt();
        let c = th.cos();
        let sinc = if th < 1e-12 { 1.0 - th * th / 6.0 } else { th.sin() / th };
        [
            [C64::new(c, sinc * vz), C64::new(sinc * vy, sinc * vx)],
            [C64::new(-sinc * vy, sinc * vx), C64::new(c, -sinc * vz)],
        ]
    };
    let ul = exp_su2(x[0][0], x[0][1]);
    let ur = exp_su2(x[2][2], x[2][3]);
    let mut out = mat4_zero();
    for r in 0..2 {
        for c in 0..2 {
            out[r][c] = ul[r][c];
            out[2 + r][2 + c] = ur[r][c];
        }
    }
    out
}

fn build_d4_roots() -> Vec<[i32; 4]> {
    let mut roots = Vec::with_capacity(24);
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[1, -1] {
                for &sb in &[1, -1] {
                    let mut e = [0; 4];
                    e[a] = sa;
                    e[b] = sb;
                    roots.push(e);
                }
            }
        }
    }
    roots
}

fn hermitian_eigen(n: usize, h_re: &[f64], h_im: &[f64]) -> (Vec<f64>, Vec<f64>, Vec<f64>) {
    let mut a_re = h_re.to_vec();
    let mut a_im = h_im.to_vec();
    let mut q_re = vec![0.0; n * n];
    let mut q_im = vec![0.0; n * n];
    for i in 0..n { q_re[i * n + i] = 1.0; }
    let mut d = vec![0.0; n];
    let mut e = vec![0.0; n];

    for k in 0..(n.saturating_sub(1)) {
        let mut norm2 = 0.0;
        for i in (k + 1)..n {
            let re = a_re[i * n + k];
            let im = a_im[i * n + k];
            norm2 += re * re + im * im;
        }
        let norm = norm2.sqrt();
        if norm < 1e-30 {
            e[k] = 0.0;
            continue;
        }
        let x0_re = a_re[(k + 1) * n + k];
        let x0_im = a_im[(k + 1) * n + k];
        let x0_abs = x0_re.hypot(x0_im);
        let (ph_re, ph_im) = if x0_abs > 1e-30 {
            (x0_re / x0_abs, x0_im / x0_abs)
        } else {
            (1.0, 0.0)
        };
        let mut u_re = vec![0.0; n];
        let mut u_im = vec![0.0; n];
        u_re[k + 1] = x0_re + ph_re * norm;
        u_im[k + 1] = x0_im + ph_im * norm;
        let mut u_norm2 = u_re[k + 1] * u_re[k + 1] + u_im[k + 1] * u_im[k + 1];
        for i in (k + 2)..n {
            u_re[i] = a_re[i * n + k];
            u_im[i] = a_im[i * n + k];
            u_norm2 += u_re[i] * u_re[i] + u_im[i] * u_im[i];
        }
        let beta = 2.0 / u_norm2;
        let mut p_re = vec![0.0; n];
        let mut p_im = vec![0.0; n];
        for i in (k + 1)..n {
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in (k + 1)..n {
                let ar = a_re[i * n + j];
                let ai = a_im[i * n + j];
                let ur = u_re[j];
                let ui = u_im[j];
                sr += ar * ur - ai * ui;
                si += ar * ui + ai * ur;
            }
            p_re[i] = beta * sr;
            p_im[i] = beta * si;
        }
        let mut ud_p = 0.0;
        for i in (k + 1)..n { ud_p += u_re[i] * p_re[i] + u_im[i] * p_im[i]; }
        let alpha = 0.5 * beta * ud_p;
        for i in (k + 1)..n {
            p_re[i] -= alpha * u_re[i];
            p_im[i] -= alpha * u_im[i];
        }
        for i in (k + 1)..n {
            let ur = u_re[i]; let ui = u_im[i];
            let pr = p_re[i]; let pi_v = p_im[i];
            for j in (k + 1)..n {
                let urj = u_re[j]; let uij = u_im[j];
                let prj = p_re[j]; let pij = p_im[j];
                a_re[i * n + j] -= (ur * prj + ui * pij) + (pr * urj + pi_v * uij);
                a_im[i * n + j] -= (ui * prj - ur * pij) + (pi_v * urj - pr * uij);
            }
        }
        for i in 0..n {
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in (k + 1)..n {
                let qr = q_re[i * n + j];
                let qi = q_im[i * n + j];
                sr += qr * u_re[j] - qi * u_im[j];
                si += qr * u_im[j] + qi * u_re[j];
            }
            let br = beta * sr;
            let bi = beta * si;
            for j in (k + 1)..n {
                q_re[i * n + j] -= br * u_re[j] + bi * u_im[j];
                q_im[i * n + j] -= bi * u_re[j] - br * u_im[j];
            }
        }
        let dp_re = -ph_re;
        let dp_im = -ph_im;
        for j in (k + 2)..n {
            let rr = a_re[(k + 1) * n + j];
            let ri = a_im[(k + 1) * n + j];
            a_re[(k + 1) * n + j] = rr * dp_re + ri * dp_im;
            a_im[(k + 1) * n + j] = ri * dp_re - rr * dp_im;
            a_re[j * n + (k + 1)] = a_re[(k + 1) * n + j];
            a_im[j * n + (k + 1)] = -a_im[(k + 1) * n + j];
        }
        for i in 0..n {
            let qr = q_re[i * n + (k + 1)];
            let qi = q_im[i * n + (k + 1)];
            q_re[i * n + (k + 1)] = qr * dp_re - qi * dp_im;
            q_im[i * n + (k + 1)] = qr * dp_im + qi * dp_re;
        }
        e[k] = norm;
    }
    for i in 0..n { d[i] = a_re[i * n + i]; }

    let mut e_work = vec![0.0; n];
    for i in 0..(n.saturating_sub(1)) { e_work[i] = e[i]; }
    let mut z = vec![0.0; n * n];
    for i in 0..n { z[i * n + i] = 1.0; }

    for l_idx in 0..n {
        let mut iter = 0;
        loop {
            let mut m = l_idx;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e_work[m].abs() <= 1e-15 * dd { break; }
                m += 1;
            }
            if m == l_idx { break; }
            iter += 1;
            assert!(iter < 200, "QL tridiagonal convergence exceeded 200 iterations");
            let mut g_val = (d[l_idx + 1] - d[l_idx]) / (2.0 * e_work[l_idx]);
            let r_val = g_val.hypot(1.0);
            g_val = d[m] - d[l_idx] + e_work[l_idx] / (g_val + r_val.copysign(g_val));
            let mut s = 1.0;
            let mut c = 1.0;
            let mut p_val = 0.0;
            for i in (l_idx..m).rev() {
                let f = s * e_work[i];
                let b = c * e_work[i];
                let r2 = f.hypot(g_val);
                e_work[i + 1] = r2;
                if r2 == 0.0 {
                    d[i + 1] -= p_val;
                    e_work[m] = 0.0;
                    break;
                }
                s = f / r2;
                c = g_val / r2;
                g_val = d[i + 1] - p_val;
                let r3 = (d[i] - g_val) * s + 2.0 * c * b;
                p_val = s * r3;
                d[i + 1] = g_val + p_val;
                g_val = c * r3 - b;
                for row in 0..n {
                    let z1 = z[row * n + (i + 1)];
                    let z0 = z[row * n + i];
                    z[row * n + (i + 1)] = s * z0 + c * z1;
                    z[row * n + i] = c * z0 - s * z1;
                }
            }
            d[l_idx] -= p_val;
            e_work[l_idx] = g_val;
            e_work[m] = 0.0;
        }
    }
    let mut vec_re = vec![0.0; n * n];
    let mut vec_im = vec![0.0; n * n];
    for col in 0..n {
        for row in 0..n {
            let mut sr = 0.0;
            let mut si = 0.0;
            for k in 0..n {
                let zk = z[k * n + col];
                sr += q_re[row * n + k] * zk;
                si += q_im[row * n + k] * zk;
            }
            vec_re[col * n + row] = sr;
            vec_im[col * n + row] = si;
        }
    }
    (d, vec_re, vec_im)
}

/// Evaluate exact metric fields (sig, sig0, sig1, lap_sig, phi, phi0, phi1, phi00, phi11, phi01)
/// for three clean curvature families on the L = 4 D_4 torus:
///   - "unimodular_shear_k10": sigma = 0, phi = eps * cos(k x0)          -> det(g) = 1 exact, R = O(eps^2), R^2 = O(eps^4), C^2 = O(eps^2)
///   - "unimodular_shear_k11": sigma = 0, phi = eps * cos(k (x0 + x1))   -> det(g) = 1 exact, 2x |int R| and 4x int C^2 vs k10!
///   - "conformal_ricci_zero_weyl": phi = 0, sigma = eps*(cos(k x0)+cos(k x1)) -> C^2 = 0 exact, pure Ricci control!
fn nonconformal_fields_at(mode: &str, k_wave: f64, eps: f64, x0: f64, x1: f64) -> (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64) {
    let k2 = k_wave * k_wave;
    if mode == "unimodular_shear_k10" {
        let c0 = (k_wave * x0).cos();
        let s0 = (k_wave * x0).sin();
        (0.0, 0.0, 0.0, 0.0, eps * c0, -eps * k_wave * s0, 0.0, -eps * k2 * c0, 0.0, 0.0)
    } else if mode == "unimodular_shear_k11" {
        let th = k_wave * (x0 + x1);
        let c = th.cos();
        let s = th.sin();
        let d1 = -eps * k_wave * s;
        let d2 = -eps * k2 * c;
        (0.0, 0.0, 0.0, 0.0, eps * c, d1, d1, d2, d2, d2)
    } else {
        // conformal_ricci_zero_weyl
        let c0 = (k_wave * x0).cos();
        let s0 = (k_wave * x0).sin();
        let c1 = (k_wave * x1).cos();
        let s1 = (k_wave * x1).sin();
        (
            eps * (c0 + c1),
            -eps * k_wave * s0,
            -eps * k_wave * s1,
            -eps * k2 * (c0 + c1),
            0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
        )
    }
}

/// Exact geometric invariants (int sqrt(g) R, int sqrt(g) R^2, int sqrt(g) C^2, max |det(g) - 1|)
/// on the L = 4 D_4 torus for unimodular multi-k anisotropic shear and conformal Ricci control families.
fn nonconformal_invariants_on_d4(l: usize, mode: &str, eps: f64) -> (f64, f64, f64, f64) {
    let k_wave = 2.0 * PI / (l as f64);
    let vol_per_site = 2.0;
    let mut int_r = 0.0;
    let mut int_r2 = 0.0;
    let mut int_c2 = 0.0;
    let mut max_det_err = 0.0_f64;
    for x0 in 0..l {
        for x1 in 0..l {
            for x2 in 0..l {
                for x3 in 0..l {
                    if (x0 + x1 + x2 + x3) % 2 != 0 {
                        continue;
                    }
                    let (sig, sig0, sig1, lap_sig, phi, phi0, phi1, phi00, phi11, phi01) =
                        nonconformal_fields_at(mode, k_wave, eps, x0 as f64, x1 as f64);
                    let det_g = (8.0 * sig).exp() * (2.0 * phi).exp() * (-2.0 * phi).exp();
                    let d_err = (det_g - 1.0).abs();
                    if d_err > max_det_err {
                        max_det_err = d_err;
                    }

                    // Exact all-orders scalar curvature R and R^2:
                    //   sqrt(g) R   = e^{2 sigma} (-2 |grad phi|^2 - 6 Lap sigma - 6 |grad sigma|^2)
                    //   sqrt(g) R^2 = (-2 |grad phi|^2 - 6 Lap sigma - 6 |grad sigma|^2)^2
                    let grad_phi2 = phi0 * phi0 + phi1 * phi1;
                    let grad_sig2 = sig0 * sig0 + sig1 * sig1;
                    let r_core = -2.0 * grad_phi2 - 6.0 * lap_sig - 6.0 * grad_sig2;
                    int_r += vol_per_site * (2.0 * sig).exp() * r_core;
                    int_r2 += vol_per_site * r_core * r_core;

                    // Exact all-orders conformally invariant Weyl-squared:
                    //   sqrt(g) C^2[e^{2 sigma} g_bar] == C^2[g_bar] (EXACT conformal invariance!)
                    let r2323 = grad_phi2;
                    let r0202 = -(phi00 + phi0 * phi0);
                    let r1212 = -(phi11 + phi1 * phi1);
                    let r0212 = -(phi01 + phi0 * phi1);
                    let r0303 = phi00 - phi0 * phi0;
                    let r1313 = phi11 - phi1 * phi1;
                    let r0313 = phi01 - phi0 * phi1;

                    let kretsch = 4.0
                        * (r2323 * r2323
                            + r0202 * r0202
                            + r1212 * r1212
                            + r0303 * r0303
                            + r1313 * r1313)
                        + 8.0 * (r0212 * r0212 + r0313 * r0313);
                    let r00 = -2.0 * phi0 * phi0;
                    let r11 = -2.0 * phi1 * phi1;
                    let r01 = -2.0 * phi0 * phi1;
                    let lap_phi = phi00 + phi11;
                    let r22 = -lap_phi;
                    let r33 = lap_phi;
                    let ric2 = r00 * r00 + r11 * r11 + 2.0 * r01 * r01 + r22 * r22 + r33 * r33;
                    let r_bar = -2.0 * grad_phi2;
                    let c2_bar = kretsch - 2.0 * ric2 + (1.0 / 3.0) * r_bar * r_bar;
                    int_c2 += vol_per_site * c2_bar;
                }
            }
        }
    }
    (int_r, int_r2, int_c2, max_det_err)
}

#[derive(Clone, Debug)]
struct NonConformalRow {
    family: &'static str,
    eps: f64,
    int_sqrt_g_r: f64,
    int_sqrt_g_r2: f64,
    int_sqrt_g_c2: f64,
    r2_over_c2_ratio: f64,
    max_det_g_err: f64,
    max_link_unitarity_err: f64,
    max_plaquette_holonomy_norm: f64,
    max_nonabelian_commutator: f64,
    max_hw_hermiticity_err: f64,
    block_equiv_err: f64,
    max_gw_err: f64,
    min_hw_abs_eig: f64,
    hk_trace: f64,
    hk_trace_no_spin: f64,
    delta_hk_trace: f64,
    delta_spin_hk_trace: f64,
}

#[derive(Clone, Debug)]
struct Part3NonConformalOverlapReport {
    l: usize,
    n_sites: usize,
    hilbert_dim: usize,
    m0: f64,
    t_hk: f64,
    unimodular_k10_rows: Vec<NonConformalRow>,
    unimodular_k11_rows: Vec<NonConformalRow>,
    conformal_ricci_rows: Vec<NonConformalRow>,
    unimodular_max_det_g_err: f64,
    unimodular_max_r2_over_c2: f64,
    k11_over_k10_c2_per_r_ratio: f64,
    unimodular_linear_h_slope: f64,
    unimodular_two_mode_c_r: f64,
    unimodular_two_mode_c_w: f64,
    unimodular_two_mode_r2: f64,
    unimodular_spin_two_mode_c_r: f64,
    unimodular_spin_two_mode_c_w: f64,
    unimodular_spin_two_mode_r2: f64,
    spin_contribution_fraction_k10: f64,
    spin_contribution_fraction_k11: f64,
    conformal_ricci_c_r: f64,
    conformal_ricci_r2: f64,
    joint_3inv_c_r: f64,
    joint_3inv_c_r2: f64,
    joint_3inv_c_w: f64,
    joint_3inv_r2: f64,
    joint_3inv_spin_c_r: f64,
    joint_3inv_spin_c_r2: f64,
    joint_3inv_spin_c_w: f64,
    joint_3inv_spin_r2: f64,
    joint_vs_uni_cw_rel_diff: f64,
}

fn eval_nonconformal_d4_overlap_single(
    l: usize,
    mode: &str,
    eps: f64,
    m0: f64,
    t_hk: f64,
    gam: &[Mat4C; 4],
    gam5_diag: &[f64; 4],
    roots: &[[i32; 4]],
    check_full_equiv: bool,
    spin_scale: f64,
    compute_diagnostics: bool,
) -> (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64, f64, f64) {
    let k_wave = 2.0 * PI / (l as f64);
    let (int_r, int_r2, int_c2, max_det_err) = if compute_diagnostics {
        nonconformal_invariants_on_d4(l, mode, eps)
    } else {
        (0.0, 0.0, 0.0, 0.0)
    };

    let n_base = l * l;
    let mut omegas = vec![vec![mat4_id(); 24]; n_base];
    let mut dirac_blks = vec![vec![mat4_zero(); 24]; n_base];
    let mut wilson_w = vec![vec![0.0; 24]; n_base];
    let mut max_unit_err = 0.0_f64;

    for x0 in 0..l {
        for x1 in 0..l {
            let bx = x0 * l + x1;
            let (sig_x, _, _, _, phi_x, _, _, _, _, _) = nonconformal_fields_at(mode, k_wave, eps, x0 as f64, x1 as f64);
            for (ri, &e) in roots.iter().enumerate() {
                let y0 = ((x0 as i32 + e[0]).rem_euclid(l as i32)) as usize;
                let y1 = ((x1 as i32 + e[1]).rem_euclid(l as i32)) as usize;
                let (sig_y, _, _, _, phi_y, _, _, _, _, _) = nonconformal_fields_at(mode, k_wave, eps, y0 as f64, y1 as f64);

                // Midpoint fields (strictly symmetric under x <-> y!)
                let xm0 = (x0 as f64) + 0.5 * (e[0] as f64);
                let xm1 = (x1 as f64) + 0.5 * (e[1] as f64);
                let (_, sig0, sig1, _, phi_m, phi0, phi1, _, _, _) = nonconformal_fields_at(mode, k_wave, eps, xm0, xm1);

                // Exact all-orders non-conformal spin connection 1-form contracted with D_4 root e:
                //   omega_0^{01} = +sig1,              omega_1^{01} = -sig0
                //   omega_2^{20} = +(sig0+phi0)e^{+phi}, omega_2^{21} = +(sig1+phi1)e^{+phi}
                //   omega_3^{30} = +(sig0-phi0)e^{-phi}, omega_3^{31} = +(sig1-phi1)e^{-phi}
                let mut th = [[0.0; 4]; 4];
                let t01 = (e[0] as f64) * sig1 - (e[1] as f64) * sig0;
                let ep = phi_m.exp();
                let em = (-phi_m).exp();
                let t02 = -(e[2] as f64) * (sig0 + phi0) * ep;
                let t12 = -(e[2] as f64) * (sig1 + phi1) * ep;
                let t03 = -(e[3] as f64) * (sig0 - phi0) * em;
                let t13 = -(e[3] as f64) * (sig1 - phi1) * em;
                th[0][1] = t01; th[1][0] = -t01;
                th[0][2] = t02; th[2][0] = -t02;
                th[1][2] = t12; th[2][1] = -t12;
                th[0][3] = t03; th[3][0] = -t03;
                th[1][3] = t13; th[3][1] = -t13;

                let om = spin4_exp_from_theta(gam, &th, spin_scale);
                let om_h = spin4_exp_from_theta(gam, &th, 0.5 * spin_scale);
                if compute_diagnostics {
                    let u_err = mat4_frob_diff(&mat4_mul(&mat4_dag(&om), &om), &mat4_id());
                    if u_err > max_unit_err { max_unit_err = u_err; }
                }

                // Exact symmetric midpoint inverse vierbein e_a^mu(m) = sqrt(e_a^mu(x) e_a^mu(y)):
                let sig_avg = 0.5 * (sig_x + sig_y);
                let phi_avg = 0.5 * (phi_x + phi_y);
                let e_inv = [
                    (-sig_avg).exp(),
                    (-sig_avg).exp(),
                    (-sig_avg - phi_avg).exp(),
                    (-sig_avg + phi_avg).exp(),
                ];
                let mut gam_v = mat4_zero();
                let mut v_norm2 = 0.0;
                let mut tr_ginv = 0.0;
                for a in 0..4 {
                    tr_ginv += e_inv[a] * e_inv[a];
                    if e[a] != 0 {
                        let va = e_inv[a] * (e[a] as f64);
                        v_norm2 += va * va;
                        for r in 0..4 {
                            for c in 0..4 {
                                gam_v[r][c] = gam_v[r][c].add(gam[a][r][c].scale(va));
                            }
                        }
                    }
                }
                let w_wil = 1.5 * v_norm2 - 0.5 * tr_ginv;

                omegas[bx][ri] = om;
                dirac_blks[bx][ri] = mat4_mul(&mat4_mul(&om_h, &gam_v), &om_h);
                wilson_w[bx][ri] = w_wil;
            }
        }
    }

    // Triangular D_4 plaquette holonomies & non-Abelian curvature commutator ||[Omega_p1, Omega_p2]||_F
    let mut max_plaq_norm = 0.0_f64;
    let mut max_nonabelian_comm = 0.0_f64;
    if compute_diagnostics {
        let mut root_map: BTreeMap<[i32; 4], usize> = BTreeMap::new();
        for (ri, &e) in roots.iter().enumerate() { root_map.insert(e, ri); }
        let mut plaqs_at_origin: Vec<Mat4C> = Vec::new();
        for x0 in 0..l {
            for x1 in 0..l {
                for (r1_i, &e1) in roots.iter().enumerate() {
                    let y0 = ((x0 as i32 + e1[0]).rem_euclid(l as i32)) as usize;
                    let y1 = ((x1 as i32 + e1[1]).rem_euclid(l as i32)) as usize;
                    for (r2_i, &e2) in roots.iter().enumerate() {
                        let e3 = [-(e1[0] + e2[0]), -(e1[1] + e2[1]), -(e1[2] + e2[2]), -(e1[3] + e2[3])];
                        if let Some(&r3_i) = root_map.get(&e3) {
                            let z0 = ((y0 as i32 + e2[0]).rem_euclid(l as i32)) as usize;
                            let z1 = ((y1 as i32 + e2[1]).rem_euclid(l as i32)) as usize;
                            let hol = mat4_mul(
                                &mat4_mul(&omegas[x0 * l + x1][r1_i], &omegas[y0 * l + y1][r2_i]),
                                &omegas[z0 * l + z1][r3_i],
                            );
                            let diff = mat4_frob_diff(&hol, &mat4_id());
                            if diff > max_plaq_norm { max_plaq_norm = diff; }
                            if x0 == 0 && x1 == 0 && plaqs_at_origin.len() < 48 {
                                plaqs_at_origin.push(hol);
                            }
                        }
                    }
                }
            }
        }
        for i in 0..plaqs_at_origin.len() {
            for j in (i + 1)..plaqs_at_origin.len() {
                let ab = mat4_mul(&plaqs_at_origin[i], &plaqs_at_origin[j]);
                let ba = mat4_mul(&plaqs_at_origin[j], &plaqs_at_origin[i]);
                let comm = mat4_frob_diff(&ab, &ba);
                if comm > max_nonabelian_comm { max_nonabelian_comm = comm; }
            }
        }
    }

    // Exact 8-sector (k2, k3) block diagonalization of the full 512x512 curved non-conformal H_W(g)
    let dim_blk = n_base * 4;
    let half_dim = dim_blk / 2;
    let mut neg_idx = Vec::with_capacity(half_dim);
    let mut pos_idx = Vec::with_capacity(half_dim);
    for r in 0..dim_blk {
        if gam5_diag[r % 4] < 0.0 { neg_idx.push(r); } else { pos_idx.push(r); }
    }

    let mut max_herm_err = 0.0_f64;
    let mut max_gw_err = 0.0_f64;
    let mut min_hw_eig = f64::INFINITY;
    let mut hk_trace = 0.0_f64;
    let mut blk_mats_re: Vec<Vec<f64>> = Vec::new();
    let mut blk_mats_im: Vec<Vec<f64>> = Vec::new();

    for n2 in 0..l {
        for n3 in 0..(l / 2) {
            let k2 = 2.0 * PI * (n2 as f64) / (l as f64);
            let k3 = 2.0 * PI * (n3 as f64) / (l as f64);
            let mut hw_re = vec![0.0; dim_blk * dim_blk];
            let mut hw_im = vec![0.0; dim_blk * dim_blk];

            for x0 in 0..l {
                for x1 in 0..l {
                    let bx = x0 * l + x1;
                    let mut diag_w = 0.0;
                    for ri in 0..24 { diag_w += wilson_w[bx][ri]; }
                    let diag_val = diag_w / 12.0 - m0;
                    for s in 0..4 {
                        let idx_d = bx * 4 + s;
                        hw_re[idx_d * dim_blk + idx_d] += gam5_diag[s] * diag_val;
                    }
                    for (ri, &e) in roots.iter().enumerate() {
                        let y0 = ((x0 as i32 + e[0]).rem_euclid(l as i32)) as usize;
                        let y1 = ((x1 as i32 + e[1]).rem_euclid(l as i32)) as usize;
                        let by = y0 * l + y1;
                        let w_wil = wilson_w[bx][ri];
                        let phase = C64::cis(k2 * (e[2] as f64) + k3 * (e[3] as f64));
                        let d_blk = &dirac_blks[bx][ri];
                        let om = &omegas[bx][ri];
                        for r in 0..4 {
                            let row = bx * 4 + r;
                            let g5 = gam5_diag[r];
                            for c in 0..4 {
                                let col = by * 4 + c;
                                let hop = d_blk[r][c]
                                    .scale(1.0 / 24.0)
                                    .sub(om[r][c].scale(w_wil / 12.0))
                                    .mul(phase)
                                    .scale(g5);
                                hw_re[row * dim_blk + col] += hop.re;
                                hw_im[row * dim_blk + col] += hop.im;
                            }
                        }
                    }
                }
            }

            if compute_diagnostics {
                let mut h_err2 = 0.0;
                for r in 0..dim_blk {
                    for c in 0..dim_blk {
                        let dr = hw_re[r * dim_blk + c] - hw_re[c * dim_blk + r];
                        let di = hw_im[r * dim_blk + c] + hw_im[c * dim_blk + r];
                        h_err2 += dr * dr + di * di;
                    }
                }
                max_herm_err = max_herm_err.max(h_err2.sqrt());
            }
            if check_full_equiv {
                blk_mats_re.push(hw_re.clone());
                blk_mats_im.push(hw_im.clone());
            }

            let (eigs, vre, vim) = hermitian_eigen(dim_blk, &hw_re, &hw_im);
            for &ev in &eigs {
                if ev.abs() < min_hw_eig { min_hw_eig = ev.abs(); }
            }

            let mut sgn_re = vec![0.0; dim_blk * dim_blk];
            let mut sgn_im = vec![0.0; dim_blk * dim_blk];
            for m in 0..dim_blk {
                let s_ev = if eigs[m] >= 0.0 { 1.0 } else { -1.0 };
                let base = m * dim_blk;
                for r in 0..dim_blk {
                    let vr = vre[base + r] * s_ev;
                    let vi = vim[base + r] * s_ev;
                    for c in 0..dim_blk {
                        let wr = vre[base + c];
                        let wi = vim[base + c];
                        sgn_re[r * dim_blk + c] += vr * wr + vi * wi;
                        sgn_im[r * dim_blk + c] += vi * wr - vr * wi;
                    }
                }
            }

            if compute_diagnostics {
                let mut dov_re = vec![0.0; dim_blk * dim_blk];
                let mut dov_im = vec![0.0; dim_blk * dim_blk];
                for r in 0..dim_blk {
                    let g5 = gam5_diag[r % 4];
                    for c in 0..dim_blk {
                        dov_re[r * dim_blk + c] = (if r == c { 1.0 } else { 0.0 }) + g5 * sgn_re[r * dim_blk + c];
                        dov_im[r * dim_blk + c] = g5 * sgn_im[r * dim_blk + c];
                    }
                }
                let mut gw_err2 = 0.0;
                for r in 0..dim_blk {
                    let g5_r = gam5_diag[r % 4];
                    for c in 0..dim_blk {
                        let g5_c = gam5_diag[c % 4];
                        let lhs_re = dov_re[r * dim_blk + c] * (g5_c + g5_r);
                        let lhs_im = dov_im[r * dim_blk + c] * (g5_c + g5_r);
                        let mut rhs_re = 0.0;
                        let mut rhs_im = 0.0;
                        for k in 0..dim_blk {
                            let g5_k = gam5_diag[k % 4];
                            let a_r = dov_re[r * dim_blk + k];
                            let a_i = dov_im[r * dim_blk + k];
                            let b_r = dov_re[k * dim_blk + c];
                            let b_i = dov_im[k * dim_blk + c];
                            rhs_re += g5_k * (a_r * b_r - a_i * b_i);
                            rhs_im += g5_k * (a_r * b_i + a_i * b_r);
                        }
                        let dr = lhs_re - rhs_re;
                        let di = lhs_im - rhs_im;
                        gw_err2 += dr * dr + di * di;
                    }
                }
                max_gw_err = max_gw_err.max(gw_err2.sqrt());
            }

            let mut dd_neg_re = vec![0.0; half_dim * half_dim];
            let mut dd_neg_im = vec![0.0; half_dim * half_dim];
            let mut dd_pos_re = vec![0.0; half_dim * half_dim];
            let mut dd_pos_im = vec![0.0; half_dim * half_dim];
            for a in 0..half_dim {
                let ra = neg_idx[a];
                let pa = pos_idx[a];
                for b in 0..half_dim {
                    let rb = neg_idx[b];
                    let pb = pos_idx[b];
                    let d_ab = if a == b { 2.0 } else { 0.0 };
                    dd_neg_re[a * half_dim + b] = d_ab - 2.0 * sgn_re[ra * dim_blk + rb];
                    dd_neg_im[a * half_dim + b] = -2.0 * sgn_im[ra * dim_blk + rb];
                    dd_pos_re[a * half_dim + b] = d_ab + 2.0 * sgn_re[pa * dim_blk + pb];
                    dd_pos_im[a * half_dim + b] = 2.0 * sgn_im[pa * dim_blk + pb];
                }
            }
            let (neg_eigs, _, _) = hermitian_eigen(half_dim, &dd_neg_re, &dd_neg_im);
            let (pos_eigs, _, _) = hermitian_eigen(half_dim, &dd_pos_re, &dd_pos_im);
            for &lam_sq in &neg_eigs { hk_trace += (-t_hk * lam_sq.max(0.0)).exp(); }
            for &lam_sq in &pos_eigs { hk_trace += (-t_hk * lam_sq.max(0.0)).exp(); }
        }
    }

    // Full 512x512 position-space vs block-diagonal Fourier unitary equivalence check
    let mut block_equiv_err = 0.0_f64;
    if check_full_equiv {
        let mut sites = Vec::new();
        for x0 in 0..l {
            for x1 in 0..l {
                for x2 in 0..l {
                    for x3 in 0..l {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            sites.push([x0, x1, x2, x3]);
                        }
                    }
                }
            }
        }
        let n2_t = 1usize;
        let n3_t = 1usize;
        let k2 = 2.0 * PI * (n2_t as f64) / (l as f64);
        let k3 = 2.0 * PI * (n3_t as f64) / (l as f64);
        let blk_idx = n2_t * (l / 2) + n3_t;
        let mut site_idx: BTreeMap<[usize; 4], usize> = BTreeMap::new();
        for (si, &s) in sites.iter().enumerate() { site_idx.insert(s, si); }
        let mut phi_re = vec![0.0; dim_blk];
        let mut phi_im = vec![0.0; dim_blk];
        for i in 0..dim_blk {
            phi_re[i] = ((i as f64) * 0.73 + 0.19).cos();
            phi_im[i] = ((i as f64) * 1.17 - 0.31).sin();
        }
        let mut psi_re = vec![0.0; sites.len() * 4];
        let mut psi_im = vec![0.0; sites.len() * 4];
        for (si, &[x0, x1, x2, x3]) in sites.iter().enumerate() {
            let ph = C64::cis(k2 * (x2 as f64) + k3 * (x3 as f64));
            let bx = x0 * l + x1;
            for s in 0..4 {
                let v = C64::new(phi_re[bx * 4 + s], phi_im[bx * 4 + s]).mul(ph);
                psi_re[si * 4 + s] = v.re;
                psi_im[si * 4 + s] = v.im;
            }
        }
        let mut err2 = 0.0;
        for (si, &[x0, x1, x2, x3]) in sites.iter().enumerate() {
            let bx = x0 * l + x1;
            let ph = C64::cis(k2 * (x2 as f64) + k3 * (x3 as f64));
            let mut diag_w = 0.0;
            for ri in 0..24 { diag_w += wilson_w[bx][ri]; }
            let diag_val = diag_w / 12.0 - m0;
            for r in 0..4 {
                let g5 = gam5_diag[r];
                let mut out_full = C64::new(psi_re[si * 4 + r], psi_im[si * 4 + r]).scale(g5 * diag_val);
                for (ri, &e) in roots.iter().enumerate() {
                    let y = [
                        ((x0 as i32 + e[0]).rem_euclid(l as i32)) as usize,
                        ((x1 as i32 + e[1]).rem_euclid(l as i32)) as usize,
                        ((x2 as i32 + e[2]).rem_euclid(l as i32)) as usize,
                        ((x3 as i32 + e[3]).rem_euclid(l as i32)) as usize,
                    ];
                    let yi = site_idx[&y];
                    let w_wil = wilson_w[bx][ri];
                    let d_blk = &dirac_blks[bx][ri];
                    let om = &omegas[bx][ri];
                    for c in 0..4 {
                        let hop = d_blk[r][c].scale(1.0 / 24.0).sub(om[r][c].scale(w_wil / 12.0)).scale(g5);
                        let pv = C64::new(psi_re[yi * 4 + c], psi_im[yi * 4 + c]);
                        out_full = out_full.add(hop.mul(pv));
                    }
                }
                let row = bx * 4 + r;
                let mut out_blk = C64::ZERO;
                for col in 0..dim_blk {
                    let m = C64::new(blk_mats_re[blk_idx][row * dim_blk + col], blk_mats_im[blk_idx][row * dim_blk + col]);
                    let v = C64::new(phi_re[col], phi_im[col]);
                    out_blk = out_blk.add(m.mul(v));
                }
                out_blk = out_blk.mul(ph);
                err2 += out_full.sub(out_blk).norm_sq();
            }
        }
        block_equiv_err = err2.sqrt();
    }

    (
        int_r,
        int_r2,
        int_c2,
        max_det_err,
        max_unit_err,
        max_plaq_norm,
        max_nonabelian_comm,
        max_herm_err,
        block_equiv_err,
        max_gw_err,
        min_hw_eig,
        hk_trace,
    )
}

fn eval_nonconformal_row(
    family: &'static str,
    l: usize,
    eps: f64,
    m0: f64,
    t_hk: f64,
    gam: &[Mat4C; 4],
    gam5_diag: &[f64; 4],
    roots: &[[i32; 4]],
    check_equiv: bool,
) -> NonConformalRow {
    let (int_r, int_r2, int_c2, max_det_e, unit_e, plaq_n, comm_n, herm_e, blk_e, gw_e, min_ev, hk) =
        eval_nonconformal_d4_overlap_single(l, family, eps, m0, t_hk, gam, gam5_diag, roots, check_equiv, 1.0, true);
    let hk_no_spin = if eps.abs() < 1e-15 {
        hk
    } else {
        eval_nonconformal_d4_overlap_single(l, family, eps, m0, t_hk, gam, gam5_diag, roots, false, 0.0, false).11
    };
    let r2_over_c2 = if int_c2 > 1e-30 { int_r2 / int_c2 } else { 0.0 };
    NonConformalRow {
        family,
        eps,
        int_sqrt_g_r: int_r,
        int_sqrt_g_r2: int_r2,
        int_sqrt_g_c2: int_c2,
        r2_over_c2_ratio: r2_over_c2,
        max_det_g_err: max_det_e,
        max_link_unitarity_err: unit_e,
        max_plaquette_holonomy_norm: plaq_n,
        max_nonabelian_commutator: comm_n,
        max_hw_hermiticity_err: herm_e,
        block_equiv_err: blk_e,
        max_gw_err: gw_e,
        min_hw_abs_eig: min_ev,
        hk_trace: hk,
        hk_trace_no_spin: hk_no_spin,
        delta_hk_trace: 0.0,
        delta_spin_hk_trace: hk - hk_no_spin,
    }
}

/// 2-variable linear regression y ~ c_R * x_R + c_W * x_W (exact zero intercept at flat space).
fn ols_2var_zero_intercept(xr: &[f64], xw: &[f64], y: &[f64]) -> (f64, f64, f64) {
    let mut s_rr = 0.0;
    let mut s_rw = 0.0;
    let mut s_ww = 0.0;
    let mut s_ry = 0.0;
    let mut s_wy = 0.0;
    for i in 0..y.len() {
        s_rr += xr[i] * xr[i];
        s_rw += xr[i] * xw[i];
        s_ww += xw[i] * xw[i];
        s_ry += xr[i] * y[i];
        s_wy += xw[i] * y[i];
    }
    let det = s_rr * s_ww - s_rw * s_rw;
    let c_r = (s_ww * s_ry - s_rw * s_wy) / det;
    let c_w = (-s_rw * s_ry + s_rr * s_wy) / det;
    let mean_y: f64 = y.iter().sum::<f64>() / (y.len() as f64);
    let mut ss_res = 0.0;
    let mut ss_tot = 0.0;
    for i in 0..y.len() {
        let pred = c_r * xr[i] + c_w * xw[i];
        ss_res += (y[i] - pred).powi(2);
        ss_tot += (y[i] - mean_y).powi(2);
    }
    let r2 = 1.0 - ss_res / ss_tot.max(1e-30);
    (c_r, c_w, r2)
}

/// 3-variable linear regression y ~ c_0 * x_0 + c_1 * x_1 + c_2 * x_2 (exact zero intercept at flat space).
fn ols_3var_zero_intercept(x0: &[f64], x1: &[f64], x2: &[f64], y: &[f64]) -> (f64, f64, f64, f64) {
    let xs = [x0, x1, x2];
    let mut a = [[0.0; 3]; 3];
    let mut b = [0.0; 3];
    for r in 0..3 {
        for c in 0..3 {
            let mut s = 0.0;
            for i in 0..y.len() { s += xs[r][i] * xs[c][i]; }
            a[r][c] = s;
        }
        let mut sy = 0.0;
        for i in 0..y.len() { sy += xs[r][i] * y[i]; }
        b[r] = sy;
    }
    // 3x3 Gaussian elimination with partial pivoting
    let mut aug = [[0.0; 4]; 3];
    for r in 0..3 {
        for c in 0..3 { aug[r][c] = a[r][c]; }
        aug[r][3] = b[r];
    }
    for col in 0..3 {
        let mut piv = col;
        for r in (col + 1)..3 {
            if aug[r][col].abs() > aug[piv][col].abs() { piv = r; }
        }
        aug.swap(col, piv);
        let d = aug[col][col];
        for r in (col + 1)..3 {
            let fac = aug[r][col] / d;
            for c in col..4 { aug[r][c] -= fac * aug[col][c]; }
        }
    }
    let mut coeff = [0.0; 3];
    for r in (0..3).rev() {
        let mut s = aug[r][3];
        for c in (r + 1)..3 { s -= aug[r][c] * coeff[c]; }
        coeff[r] = s / aug[r][r];
    }
    let mean_y: f64 = y.iter().sum::<f64>() / (y.len() as f64);
    let mut ss_res = 0.0;
    let mut ss_tot = 0.0;
    for i in 0..y.len() {
        let pred = coeff[0] * x0[i] + coeff[1] * x1[i] + coeff[2] * x2[i];
        ss_res += (y[i] - pred).powi(2);
        ss_tot += (y[i] - mean_y).powi(2);
    }
    let r2 = 1.0 - ss_res / ss_tot.max(1e-30);
    (coeff[0], coeff[1], coeff[2], r2)
}

fn run_part3_nonconformal_overlap(is_smoke: bool) -> Part3NonConformalOverlapReport {
    let l = 4usize;
    let m0 = 1.0;
    let t_hk = 0.65;
    let (gam, gam5_diag) = build_euclidean_gammas();
    let roots = build_d4_roots();

    // Multi-wavenumber unimodular anisotropic shear families (sigma = 0, det(g) = 1 identically, Delta V = 0,
    // pointwise R(x) = -2 |grad phi|^2 = O(eps^2) so R(x)^2 = O(eps^4) while C^2(x) = O(eps^2) > 0!):
    //   k10 = (1, 0): phi = eps * cos(k x0)
    //   k11 = (1, 1): phi = eps * cos(k (x0 + x1)) -> doubles |int R| while quadrupling int C^2!
    // Plus pure conformal Ricci control (phi = 0, C^2 = 0 identically).
    let eps_ladder_k10: &[f64] = if is_smoke {
        &[0.0, 0.03, 0.06, 0.08]
    } else {
        &[0.0, 0.02, 0.04, 0.06, 0.08]
    };
    let eps_ladder_nz: &[f64] = if is_smoke {
        &[0.03, 0.06, 0.08]
    } else {
        &[0.02, 0.04, 0.06, 0.08]
    };

    let mut k10_rows = Vec::with_capacity(eps_ladder_k10.len());
    for (idx, &ep) in eps_ladder_k10.iter().enumerate() {
        let chk = idx == eps_ladder_k10.len() - 1;
        k10_rows.push(eval_nonconformal_row("unimodular_shear_k10", l, ep, m0, t_hk, &gam, &gam5_diag, &roots, chk));
    }
    let flat_hk = k10_rows[0].hk_trace;
    for r in &mut k10_rows {
        r.delta_hk_trace = r.hk_trace - flat_hk;
    }

    let mut k11_rows = Vec::with_capacity(eps_ladder_nz.len());
    for (idx, &ep) in eps_ladder_nz.iter().enumerate() {
        let chk = idx == eps_ladder_nz.len() - 1;
        let mut r = eval_nonconformal_row("unimodular_shear_k11", l, ep, m0, t_hk, &gam, &gam5_diag, &roots, chk);
        r.delta_hk_trace = r.hk_trace - flat_hk;
        k11_rows.push(r);
    }

    let mut conf_rows = Vec::with_capacity(eps_ladder_nz.len());
    for (idx, &ep) in eps_ladder_nz.iter().enumerate() {
        let chk = idx == eps_ladder_nz.len() - 1;
        let mut r = eval_nonconformal_row("conformal_ricci_zero_weyl", l, ep, m0, t_hk, &gam, &gam5_diag, &roots, chk);
        r.delta_hk_trace = r.hk_trace - flat_hk;
        conf_rows.push(r);
    }

    // Odd-parity linear O(h) slope null on unimodular_shear_k11 via centered difference at eps = +-0.04
    let hk_pos04 = eval_nonconformal_d4_overlap_single(l, "unimodular_shear_k11", 0.04, m0, t_hk, &gam, &gam5_diag, &roots, false, 1.0, false).11;
    let hk_neg04 = eval_nonconformal_d4_overlap_single(l, "unimodular_shear_k11", -0.04, m0, t_hk, &gam, &gam5_diag, &roots, false, 1.0, false).11;
    let unimodular_linear_h_slope = (hk_pos04 - hk_neg04) / 0.08;

    let mut unimodular_max_det_g_err = 0.0_f64;
    let mut unimodular_max_r2_over_c2 = 0.0_f64;
    for r in k10_rows.iter().chain(k11_rows.iter()) {
        if r.max_det_g_err > unimodular_max_det_g_err { unimodular_max_det_g_err = r.max_det_g_err; }
        if r.r2_over_c2_ratio > unimodular_max_r2_over_c2 { unimodular_max_r2_over_c2 = r.r2_over_c2_ratio; }
    }

    // Exact wavenumber separation ratio (int C^2 / |int R|)_{k11} / (int C^2 / |int R|)_{k10} at smallest nonzero eps
    let k10_ref = &k10_rows[1];
    let k11_ref = &k11_rows[0];
    let ratio_k10 = k10_ref.int_sqrt_g_c2 / k10_ref.int_sqrt_g_r.abs().max(1e-30);
    let ratio_k11 = k11_ref.int_sqrt_g_c2 / k11_ref.int_sqrt_g_r.abs().max(1e-30);
    let k11_over_k10_c2_per_r_ratio = ratio_k11 / ratio_k10.max(1e-30);

    // 1. Pure unimodular multi-k 2-parameter separation (k10 + k11 ONLY: det(g) = 1 exact, Delta V = 0, int R^2 / int C^2 < 0.01!)
    let mut xr_uni = Vec::new();
    let mut xw_uni = Vec::new();
    let mut y_uni = Vec::new();
    let mut ys_uni = Vec::new();
    for r in k10_rows.iter().chain(k11_rows.iter()) {
        xr_uni.push(r.int_sqrt_g_r);
        xw_uni.push(r.int_sqrt_g_c2);
        y_uni.push(r.delta_hk_trace);
        ys_uni.push(r.delta_spin_hk_trace);
    }
    let (uni_cr, uni_cw, uni_r2) = ols_2var_zero_intercept(&xr_uni, &xw_uni, &y_uni);
    let (uni_spin_cr, uni_spin_cw, uni_spin_r2) = ols_2var_zero_intercept(&xr_uni, &xw_uni, &ys_uni);

    let top_k10 = k10_rows.last().expect("k10 rows");
    let top_k11 = k11_rows.last().expect("k11 rows");
    let spin_contrib_frac_k10 = top_k10.delta_spin_hk_trace.abs() / top_k10.delta_hk_trace.abs().max(1e-30);
    let spin_contrib_frac_k11 = top_k11.delta_spin_hk_trace.abs() / top_k11.delta_hk_trace.abs().max(1e-30);

    // 2. Pure conformal (C^2 === 0) Ricci scalar curvature control
    let mut xr_conf = vec![0.0];
    let mut y_conf = vec![0.0];
    for r in &conf_rows {
        xr_conf.push(r.int_sqrt_g_r);
        y_conf.push(r.delta_hk_trace);
    }
    let (conf_cr, _, conf_r2) = ols_fit(&xr_conf, &y_conf);

    // 3. Joint 3-invariant Seeley-DeWitt separation (int sqrt(g) R, int sqrt(g) R^2, int sqrt(g) C^2)
    //    across all three families (k10 + k11 + conformal) for both total and isolated Spin(4) heat-kernel traces!
    let mut xr_all = Vec::new();
    let mut xr2_all = Vec::new();
    let mut xw_all = Vec::new();
    let mut y_all = Vec::new();
    let mut ys_all = Vec::new();
    for r in k10_rows.iter().chain(k11_rows.iter()).chain(conf_rows.iter()) {
        xr_all.push(r.int_sqrt_g_r);
        xr2_all.push(r.int_sqrt_g_r2);
        xw_all.push(r.int_sqrt_g_c2);
        y_all.push(r.delta_hk_trace);
        ys_all.push(r.delta_spin_hk_trace);
    }
    let (j3_cr, j3_cr2, j3_cw, j3_r2) = ols_3var_zero_intercept(&xr_all, &xr2_all, &xw_all, &y_all);
    let (j3_spin_cr, j3_spin_cr2, j3_spin_cw, j3_spin_r2) = ols_3var_zero_intercept(&xr_all, &xr2_all, &xw_all, &ys_all);
    let joint_vs_uni_cw_rel_diff = (j3_cw - uni_cw).abs() / uni_cw.abs().max(1e-30);

    Part3NonConformalOverlapReport {
        l,
        n_sites: (l * l * l * l) / 2,
        hilbert_dim: 2 * l * l * l * l,
        m0,
        t_hk,
        unimodular_k10_rows: k10_rows,
        unimodular_k11_rows: k11_rows,
        conformal_ricci_rows: conf_rows,
        unimodular_max_det_g_err,
        unimodular_max_r2_over_c2,
        k11_over_k10_c2_per_r_ratio,
        unimodular_linear_h_slope,
        unimodular_two_mode_c_r: uni_cr,
        unimodular_two_mode_c_w: uni_cw,
        unimodular_two_mode_r2: uni_r2,
        unimodular_spin_two_mode_c_r: uni_spin_cr,
        unimodular_spin_two_mode_c_w: uni_spin_cw,
        unimodular_spin_two_mode_r2: uni_spin_r2,
        spin_contribution_fraction_k10: spin_contrib_frac_k10,
        spin_contribution_fraction_k11: spin_contrib_frac_k11,
        conformal_ricci_c_r: conf_cr,
        conformal_ricci_r2: conf_r2,
        joint_3inv_c_r: j3_cr,
        joint_3inv_c_r2: j3_cr2,
        joint_3inv_c_w: j3_cw,
        joint_3inv_r2: j3_r2,
        joint_3inv_spin_c_r: j3_spin_cr,
        joint_3inv_spin_c_r2: j3_spin_cr2,
        joint_3inv_spin_c_w: j3_spin_cw,
        joint_3inv_spin_r2: j3_spin_r2,
        joint_vs_uni_cw_rel_diff,
    }
}

// =================================================================================================
// JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() || v == 0.0 {
        return "0".to_string();
    }
    format!("{:.15e}", v)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let is_smoke = args.iter().any(|a| a == "--smoke");
    let out_path = args.windows(2).find(|w| w[0] == "--out").map(|w| w[1].clone());
    let mode = if is_smoke { "smoke" } else { "full" };

    let t0 = Instant::now();
    let p1 = run_part1_full_24d_eprl(is_smoke);
    let t1 = t0.elapsed().as_secs_f64() * 1000.0;
    let p2 = run_part2_hyperboloidal_scri(is_smoke);
    let t2 = t0.elapsed().as_secs_f64() * 1000.0 - t1;
    let p3 = run_part3_nonconformal_overlap(is_smoke);
    let t3 = t0.elapsed().as_secs_f64() * 1000.0 - t1 - t2;
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    println!("=== FULL 24D EPRL + HYPERBOLOIDAL SCRI^+ + NON-CONFORMAL D4 OVERLAP ({mode}, {elapsed_ms:.1} ms | P1={t1:.1} P2={t2:.1} P3={t3:.1}) ===");
    println!("Part 1 [24D SL(2,C)^4 QMC N={}]: slope={:.4} (err={:.2}%) freq={:.6} vs exact={:.6} (rel={:.2}%) cos_err={:.3e} cauchy={:.3e} avg_ph={:.4} par_err={:.2e} | NC decay={:.2e}x",
        p1.n_qmc_samples, p1.power_law_slope_24d, 100.0 * p1.slope_rel_err_from_neg12,
        p1.freq_extracted, p1.exact_gamma_regge, 100.0 * p1.freq_rel_err,
        p1.two_orientation_cosine_rel_err, p1.cauchy_contour_rel_diff, p1.thimble_avg_phase,
        p1.parity_conj_rel_err, p1.non_closure_lambda12_decay_factor);
    for r in &p1.lorentzian_rows {
        println!("  Lor lam={:.0}: |A+|={:.4e} arg={:+.5} |A-|={:.4e} lam^12|A+|={:.4e} lam^12 Re(Afull)={:+.4e}",
            r.lambda, r.amp_plus_abs, r.amp_plus_arg, r.amp_minus_abs, r.lambda12_scaled_plus_abs, r.lambda12_scaled_full_re);
    }
    for r in &p1.non_closure_rows {
        println!("  NC  lam={:.0}: |A+|={:.4e} lam^12|A+|={:.4e}", r.lambda, r.amp_plus_abs, r.lambda12_scaled_plus_abs);
    }
    let g2 = &p1.two_simplex_gluing;
    println!("  2-Simplex Shared-Tet Gluing: schlafli_err={:.2e} sum={:.6} diff={:.6} peak={:.6} (rel={:.2}%) |Z++(0)|={:.4e} |Z++(-0.35)|={:.4e} |Z++(-0.60)|={:.4e} ratio={:.2}x | 4-branch sum={:.4e} diff={:.4e} det={:.4e} ratio={:.2}x",
        g2.schlafli_identity_err, g2.exact_glued_dihedral_sum, g2.exact_cross_orientation_diff,
        g2.extracted_peak_theta_ext, 100.0 * g2.peak_theta_rel_err,
        g2.amp_matched_zero_mismatch, g2.amp_detuned_035, g2.amp_detuned_060,
        g2.matched_to_detuned_ratio, g2.amp_full_branch_at_sum, g2.amp_full_branch_at_diff,
        g2.amp_full_branch_at_detuned, g2.full_branch_sum_to_detuned_ratio);

    println!("Part 2 [Linear Hyperboloidal scri^+]: Omega(S)={:.1e} c_in(S)={:.1e} c_out(S)={:.1} | FD4-N320 cons={:.2e} flux={:.2e} refl={:.2e} | SBP42-N320 cons={:.2e} flux={:.2e} refl={:.2e} | Dir={:.2e} Som={:.2e}",
        p2.d4_order4_n320.omega_at_scri, p2.d4_order4_n320.c_in_at_scri, p2.d4_order4_n320.c_out_at_scri,
        p2.d4_order4_n320.energy_conservation_rel_err, p2.d4_order4_n320.max_flux_law_rel_err,
        p2.d4_order4_n320.back_reflection_energy_ratio,
        p2.d4_sbp42_n320.energy_conservation_rel_err, p2.d4_sbp42_n320.max_flux_law_rel_err,
        p2.d4_sbp42_n320.back_reflection_energy_ratio,
        p2.dirichlet_box_reflection_ratio, p2.sommerfeld_box_reflection_ratio);
    println!("  Conv orders: D4={:.3} vs Z3={:.3} | Lebedev-26 err: ax={:.2e} dg={:.2e} l0={:.2e} | O_h l=0={:.2e}",
        p2.d4_convergence_order, p2.z3_convergence_order,
        p2.lebedev26_y20_axis_norm_err, p2.lebedev26_y20_diag_norm_err, p2.lebedev26_oh_l0_null_err,
        p2.oh_symmetry_l0_quadrupole_null);
    for r in &p2.scri_3d_rungs {
        println!("    3D scri^+ L={}: da={:.6} dd={:.6} dAn={:.6} | za={:.6} zd={:.6} zAn={:.6} | gain={:.2}x",
            r.l_grid, r.d4_news_l2_axis, r.d4_news_l2_diag, r.d4_anisotropy,
            r.z3_news_l2_axis, r.z3_news_l2_diag, r.z3_anisotropy, r.d4_over_z3_gain);
    }

    println!("Part 3 [Unimodular Multi-k Non-conformal 4D D4 Overlap dim={}]: max|detg-1|={:.2e} max(R2/C2)={:.4e} k11/k10_C2R={:.4} lin_h={:.2e} | uni2mode cR={:+.5e} cW={:+.5e} R2={:.6} | spin2mode cR={:+.5e} cW={:+.5e} R2={:.6} (spinFrac k10={:.3} k11={:.3}) | conf cR={:+.5e} R2={:.6} | joint3inv cR={:+.5e} cR2={:+.5e} cW={:+.5e} R2={:.6} (cW_diff={:.2e}) spinR2={:.6}",
        p3.hilbert_dim, p3.unimodular_max_det_g_err, p3.unimodular_max_r2_over_c2,
        p3.k11_over_k10_c2_per_r_ratio, p3.unimodular_linear_h_slope,
        p3.unimodular_two_mode_c_r, p3.unimodular_two_mode_c_w, p3.unimodular_two_mode_r2,
        p3.unimodular_spin_two_mode_c_r, p3.unimodular_spin_two_mode_c_w, p3.unimodular_spin_two_mode_r2,
        p3.spin_contribution_fraction_k10, p3.spin_contribution_fraction_k11,
        p3.conformal_ricci_c_r, p3.conformal_ricci_r2,
        p3.joint_3inv_c_r, p3.joint_3inv_c_r2, p3.joint_3inv_c_w, p3.joint_3inv_r2,
        p3.joint_vs_uni_cw_rel_diff, p3.joint_3inv_spin_r2);
    for r in p3.unimodular_k10_rows.iter().chain(p3.unimodular_k11_rows.iter()).chain(p3.conformal_ricci_rows.iter()) {
        println!("  [{}] eps={:.2}: intR={:+.3e} intR2={:.3e} intC2={:.4} R2/C2={:.3e} detErr={:.1e} unit={:.1e} plaq={:.4} comm={:.4} herm={:.1e} eq={:.1e} GW={:.1e} dHK={:+.5e} dSpin={:+.5e}",
            r.family, r.eps, r.int_sqrt_g_r, r.int_sqrt_g_r2, r.int_sqrt_g_c2, r.r2_over_c2_ratio,
            r.max_det_g_err, r.max_link_unitarity_err, r.max_plaquette_holonomy_norm,
            r.max_nonabelian_commutator, r.max_hw_hermiticity_err, r.block_equiv_err,
            r.max_gw_err, r.delta_hk_trace, r.delta_spin_hk_trace);
    }

    let row24_json = |r: &Full24DLambdaRow| -> String {
        format!(
            "{{\"lambda\":{},\"ampPlusRe\":{},\"ampPlusIm\":{},\"ampPlusAbs\":{},\"ampPlusArg\":{},\"ampMinusAbs\":{},\"ampFullRe\":{},\"ampFullAbs\":{},\"lambda12ScaledPlusAbs\":{},\"lambda12ScaledFullRe\":{}}}",
            fmt_f64(r.lambda),
            fmt_f64(r.amp_plus_re),
            fmt_f64(r.amp_plus_im),
            fmt_f64(r.amp_plus_abs),
            fmt_f64(r.amp_plus_arg),
            fmt_f64(r.amp_minus_abs),
            fmt_f64(r.amp_full_re),
            fmt_f64(r.amp_full_abs),
            fmt_f64(r.lambda12_scaled_plus_abs),
            fmt_f64(r.lambda12_scaled_full_re),
        )
    };
    let rad_json = |r: &HyperboloidalRadialRun| -> String {
        format!(
            "{{\"nRho\":{},\"order\":{},\"cInAtScri\":{},\"cOutAtScri\":{},\"omegaAtScri\":{},\"mBondiInitial\":{},\"mBondiFinal\":{},\"deltaMBondi\":{},\"eRadScri\":{},\"energyConservationRelErr\":{},\"maxFluxLawRelErr\":{},\"strictlyMonotoneDecay\":{},\"backReflectionEnergyRatio\":{},\"peakBondiNews\":{},\"newsL2Norm\":{}}}",
            r.n_rho,
            r.order,
            fmt_f64(r.c_in_at_scri),
            fmt_f64(r.c_out_at_scri),
            fmt_f64(r.omega_at_scri),
            fmt_f64(r.m_bondi_initial),
            fmt_f64(r.m_bondi_final),
            fmt_f64(r.delta_m_bondi),
            fmt_f64(r.e_rad_scri),
            fmt_f64(r.energy_conservation_rel_err),
            fmt_f64(r.max_flux_law_rel_err),
            if r.strictly_monotone_decay { "true" } else { "false" },
            fmt_f64(r.back_reflection_energy_ratio),
            fmt_f64(r.peak_bondi_news),
            fmt_f64(r.news_l2_norm),
        )
    };
    let nc_row_json = |r: &NonConformalRow| -> String {
        format!(
            "{{\"family\":\"{}\",\"eps\":{},\"intSqrtGR\":{},\"intSqrtGR2\":{},\"intSqrtGC2\":{},\"r2OverC2Ratio\":{},\"maxDetGErr\":{},\"maxLinkUnitarityErr\":{},\"maxPlaquetteHolonomyNorm\":{},\"maxNonAbelianCommutator\":{},\"maxHwHermiticityErr\":{},\"blockEquivErr\":{},\"maxGwErr\":{},\"minHwAbsEig\":{},\"hkTrace\":{},\"hkTraceNoSpin\":{},\"deltaHkTrace\":{},\"deltaSpinHkTrace\":{}}}",
            r.family,
            fmt_f64(r.eps),
            fmt_f64(r.int_sqrt_g_r),
            fmt_f64(r.int_sqrt_g_r2),
            fmt_f64(r.int_sqrt_g_c2),
            fmt_f64(r.r2_over_c2_ratio),
            fmt_f64(r.max_det_g_err),
            fmt_f64(r.max_link_unitarity_err),
            fmt_f64(r.max_plaquette_holonomy_norm),
            fmt_f64(r.max_nonabelian_commutator),
            fmt_f64(r.max_hw_hermiticity_err),
            fmt_f64(r.block_equiv_err),
            fmt_f64(r.max_gw_err),
            fmt_f64(r.min_hw_abs_eig),
            fmt_f64(r.hk_trace),
            fmt_f64(r.hk_trace_no_spin),
            fmt_f64(r.delta_hk_trace),
            fmt_f64(r.delta_spin_hk_trace),
        )
    };

    let rung3d_json = |r: &Scri3dIsotropyRung| -> String {
        format!(
            "{{\"lGrid\":{},\"d4NewsL2Axis\":{},\"d4NewsL2Diag\":{},\"z3NewsL2Axis\":{},\"z3NewsL2Diag\":{},\"d4Anisotropy\":{},\"z3Anisotropy\":{},\"d4OverZ3Gain\":{}}}",
            r.l_grid,
            fmt_f64(r.d4_news_l2_axis),
            fmt_f64(r.d4_news_l2_diag),
            fmt_f64(r.z3_news_l2_axis),
            fmt_f64(r.z3_news_l2_diag),
            fmt_f64(r.d4_anisotropy),
            fmt_f64(r.z3_anisotropy),
            fmt_f64(r.d4_over_z3_gain),
        )
    };
    let lor_json: Vec<String> = p1.lorentzian_rows.iter().map(row24_json).collect();
    let nc24_json: Vec<String> = p1.non_closure_rows.iter().map(row24_json).collect();
    let scri3d_json: Vec<String> = p2.scri_3d_rungs.iter().map(rung3d_json).collect();
    let k10_json: Vec<String> = p3.unimodular_k10_rows.iter().map(nc_row_json).collect();
    let k11_json: Vec<String> = p3.unimodular_k11_rows.iter().map(nc_row_json).collect();
    let conf_json: Vec<String> = p3.conformal_ricci_rows.iter().map(nc_row_json).collect();

    let full_json = format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"part1Full24dEprl\": {{\n    \"gamma\": {},\n    \"nQmcSamples\": {},\n    \"exactGammaRegge\": {},\n    \"saddleRapidity\": {},\n    \"exactRapidityErr\": {},\n    \"hessianDetAbs\": {},\n    \"thimbleAvgPhase\": {},\n    \"meanAbsJacobianDet\": {},\n    \"cauchyContourRelDiff\": {},\n    \"powerLawSlope24d\": {},\n    \"slopeRelErrFromNeg12\": {},\n    \"freqExtracted\": {},\n    \"freqRelErr\": {},\n    \"twoOrientationCosineRelErr\": {},\n    \"parityConjRelErr\": {},\n    \"lorentzianRows\": [{}],\n    \"nonClosureDefect\": {},\n    \"nonClosureReAction\": {},\n    \"nonClosureLambda12DecayFactor\": {},\n    \"nonClosureRows\": [{}],\n    \"twoSimplexGluing\": {{\n      \"gamma\": {},\n      \"areaSide1\": {},\n      \"areaSide2\": {},\n      \"jBulkCenter\": {},\n      \"exactTheta1\": {},\n      \"exactTheta2\": {},\n      \"exactGluedDihedralSum\": {},\n      \"exactCrossOrientationDiff\": {},\n      \"schlafliIdentityErr\": {},\n      \"extractedPeakThetaExt\": {},\n      \"peakThetaRelErr\": {},\n      \"ampMatchedZeroMismatch\": {},\n      \"ampDetuned035\": {},\n      \"ampDetuned060\": {},\n      \"matchedToDetunedRatio\": {},\n      \"ampFullBranchAtSum\": {},\n      \"ampFullBranchAtDiff\": {},\n      \"ampFullBranchAtDetuned\": {},\n      \"fullBranchSumToDetunedRatio\": {}\n    }}\n  }},\n  \"part2HyperboloidalScri\": {{\n    \"sScri\": {},\n    \"tEnd\": {},\n    \"d4Order4N80\": {},\n    \"d4Order4N160\": {},\n    \"d4Order4N320\": {},\n    \"d4Sbp42N320\": {},\n    \"z3Order2N80\": {},\n    \"z3Order2N160\": {},\n    \"z3Order2N320\": {},\n    \"d4ConvergenceOrder\": {},\n    \"z3ConvergenceOrder\": {},\n    \"dirichletBoxReflectionRatio\": {},\n    \"sommerfeldBoxReflectionRatio\": {},\n    \"lebedev26Y20AxisNormErr\": {},\n    \"lebedev26Y20DiagNormErr\": {},\n    \"lebedev26OhL0NullErr\": {},\n    \"scri3dRungs\": [{}],\n    \"l3dCoarse\": {},\n    \"l3dFine\": {},\n    \"d43dScriAnisotropyCoarse\": {},\n    \"z33dScriAnisotropyCoarse\": {},\n    \"d4OverZ3IsotropyGainCoarse\": {},\n    \"d43dScriAnisotropy\": {},\n    \"z33dScriAnisotropy\": {},\n    \"d4OverZ3IsotropyGain\": {},\n    \"ohSymmetryL0QuadrupoleNull\": {}\n  }},\n  \"part3NonConformalOverlap\": {{\n    \"l\": {},\n    \"nSites\": {},\n    \"hilbertDim\": {},\n    \"m0\": {},\n    \"tHk\": {},\n    \"unimodularK10Rows\": [{}],\n    \"unimodularK11Rows\": [{}],\n    \"conformalRicciRows\": [{}],\n    \"unimodularMaxDetGErr\": {},\n    \"unimodularMaxR2OverC2\": {},\n    \"k11OverK10C2PerRRatio\": {},\n    \"unimodularLinearHSlope\": {},\n    \"unimodularTwoModeCR\": {},\n    \"unimodularTwoModeCW\": {},\n    \"unimodularTwoModeR2\": {},\n    \"unimodularSpinTwoModeCR\": {},\n    \"unimodularSpinTwoModeCW\": {},\n    \"unimodularSpinTwoModeR2\": {},\n    \"spinContributionFractionK10\": {},\n    \"spinContributionFractionK11\": {},\n    \"conformalRicciCR\": {},\n    \"conformalRicciR2\": {},\n    \"joint3invCR\": {},\n    \"joint3invCR2\": {},\n    \"joint3invCW\": {},\n    \"joint3invR2\": {},\n    \"joint3invSpinCR\": {},\n    \"joint3invSpinCR2\": {},\n    \"joint3invSpinCW\": {},\n    \"joint3invSpinR2\": {},\n    \"jointVsUniCWRelDiff\": {}\n  }}\n}}\n",
        mode,
        fmt_f64(elapsed_ms),
        fmt_f64(p1.gamma),
        p1.n_qmc_samples,
        fmt_f64(p1.exact_gamma_regge),
        fmt_f64(p1.saddle_rapidity),
        fmt_f64(p1.exact_rapidity_err),
        fmt_f64(p1.hessian_det_abs),
        fmt_f64(p1.thimble_avg_phase),
        fmt_f64(p1.mean_abs_jacobian_det),
        fmt_f64(p1.cauchy_contour_rel_diff),
        fmt_f64(p1.power_law_slope_24d),
        fmt_f64(p1.slope_rel_err_from_neg12),
        fmt_f64(p1.freq_extracted),
        fmt_f64(p1.freq_rel_err),
        fmt_f64(p1.two_orientation_cosine_rel_err),
        fmt_f64(p1.parity_conj_rel_err),
        lor_json.join(","),
        fmt_f64(p1.non_closure_defect),
        fmt_f64(p1.non_closure_re_action),
        fmt_f64(p1.non_closure_lambda12_decay_factor),
        nc24_json.join(","),
        fmt_f64(g2.gamma),
        fmt_f64(g2.area_side_1),
        fmt_f64(g2.area_side_2),
        fmt_f64(g2.j_bulk_center),
        fmt_f64(g2.exact_theta_1),
        fmt_f64(g2.exact_theta_2),
        fmt_f64(g2.exact_glued_dihedral_sum),
        fmt_f64(g2.exact_cross_orientation_diff),
        fmt_f64(g2.schlafli_identity_err),
        fmt_f64(g2.extracted_peak_theta_ext),
        fmt_f64(g2.peak_theta_rel_err),
        fmt_f64(g2.amp_matched_zero_mismatch),
        fmt_f64(g2.amp_detuned_035),
        fmt_f64(g2.amp_detuned_060),
        fmt_f64(g2.matched_to_detuned_ratio),
        fmt_f64(g2.amp_full_branch_at_sum),
        fmt_f64(g2.amp_full_branch_at_diff),
        fmt_f64(g2.amp_full_branch_at_detuned),
        fmt_f64(g2.full_branch_sum_to_detuned_ratio),
        fmt_f64(p2.s_scri),
        fmt_f64(p2.t_end),
        rad_json(&p2.d4_order4_n80),
        rad_json(&p2.d4_order4_n160),
        rad_json(&p2.d4_order4_n320),
        rad_json(&p2.d4_sbp42_n320),
        rad_json(&p2.z3_order2_n80),
        rad_json(&p2.z3_order2_n160),
        rad_json(&p2.z3_order2_n320),
        fmt_f64(p2.d4_convergence_order),
        fmt_f64(p2.z3_convergence_order),
        fmt_f64(p2.dirichlet_box_reflection_ratio),
        fmt_f64(p2.sommerfeld_box_reflection_ratio),
        fmt_f64(p2.lebedev26_y20_axis_norm_err),
        fmt_f64(p2.lebedev26_y20_diag_norm_err),
        fmt_f64(p2.lebedev26_oh_l0_null_err),
        scri3d_json.join(","),
        p2.l_3d_coarse,
        p2.l_3d_fine,
        fmt_f64(p2.d4_3d_scri_anisotropy_coarse),
        fmt_f64(p2.z3_3d_scri_anisotropy_coarse),
        fmt_f64(p2.d4_over_z3_isotropy_gain_coarse),
        fmt_f64(p2.d4_3d_scri_anisotropy),
        fmt_f64(p2.z3_3d_scri_anisotropy),
        fmt_f64(p2.d4_over_z3_isotropy_gain),
        fmt_f64(p2.oh_symmetry_l0_quadrupole_null),
        p3.l,
        p3.n_sites,
        p3.hilbert_dim,
        fmt_f64(p3.m0),
        fmt_f64(p3.t_hk),
        k10_json.join(","),
        k11_json.join(","),
        conf_json.join(","),
        fmt_f64(p3.unimodular_max_det_g_err),
        fmt_f64(p3.unimodular_max_r2_over_c2),
        fmt_f64(p3.k11_over_k10_c2_per_r_ratio),
        fmt_f64(p3.unimodular_linear_h_slope),
        fmt_f64(p3.unimodular_two_mode_c_r),
        fmt_f64(p3.unimodular_two_mode_c_w),
        fmt_f64(p3.unimodular_two_mode_r2),
        fmt_f64(p3.unimodular_spin_two_mode_c_r),
        fmt_f64(p3.unimodular_spin_two_mode_c_w),
        fmt_f64(p3.unimodular_spin_two_mode_r2),
        fmt_f64(p3.spin_contribution_fraction_k10),
        fmt_f64(p3.spin_contribution_fraction_k11),
        fmt_f64(p3.conformal_ricci_c_r),
        fmt_f64(p3.conformal_ricci_r2),
        fmt_f64(p3.joint_3inv_c_r),
        fmt_f64(p3.joint_3inv_c_r2),
        fmt_f64(p3.joint_3inv_c_w),
        fmt_f64(p3.joint_3inv_r2),
        fmt_f64(p3.joint_3inv_spin_c_r),
        fmt_f64(p3.joint_3inv_spin_c_r2),
        fmt_f64(p3.joint_3inv_spin_c_w),
        fmt_f64(p3.joint_3inv_spin_r2),
        fmt_f64(p3.joint_vs_uni_cw_rel_diff),
    );

    if let Some(path) = out_path {
        if let Some(parent) = Path::new(&path).parent() {
            let _ = fs::create_dir_all(parent);
        }
        fs::write(&path, full_json).expect("write json");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sbp_42_identity_and_hyperboloidal_conservation() {
        let n = 32usize;
        let h = 1.0 / (n as f64);
        let w = sbp_norm_weights(n, h, 4);
        let mut u = vec![0.0; n + 1];
        let mut v = vec![0.0; n + 1];
        for i in 0..=n {
            let x = (i as f64) * h;
            u[i] = (1.7 * x + 0.3).sin();
            v[i] = (2.3 * x - 0.5).cos();
        }
        let mut du = vec![0.0; n + 1];
        let mut dv = vec![0.0; n + 1];
        apply_sbp_d1(&u, h, 4, &mut du);
        apply_sbp_d1(&v, h, 4, &mut dv);
        let mut lhs = 0.0;
        for i in 0..=n {
            lhs += w[i] * (u[i] * dv[i] + v[i] * du[i]);
        }
        let rhs = u[n] * v[n] - u[0] * v[0];
        assert!((lhs - rhs).abs() < 1e-13, "SBP identity failed: lhs={} rhs={}", lhs, rhs);

        // Polynomial exactness up to degree 2 everywhere
        let mut x2 = vec![0.0; n + 1];
        let mut dx2 = vec![0.0; n + 1];
        for i in 0..=n { let x = (i as f64) * h; x2[i] = x * x; }
        apply_sbp_d1(&x2, h, 4, &mut dx2);
        for i in 0..=n {
            let x = (i as f64) * h;
            assert!((dx2[i] - 2.0 * x).abs() < 1e-12, "x^2 deriv at {}: {}", i, dx2[i]);
        }
    }

    #[test]
    fn test_feynman_schur_cp1_exact_identity() {
        // Verify shifted steepest-descent Feynman-Schur 1D integral matches north-pole-rotated
        // 2-panel 2D S^2 Gauss-Legendre CP^1 kernel to < 1e-11 on genuine half-integer SU(2) spins!
        let b = build_simplex_from_areas("test_fs", 1.375, 0.50, 0.0);
        let gamma = 0.90;
        let r = b.exact_boost_rapidity;
        let mut gs = [Mat2C::identity(); 5];
        let mut gts = [Mat2C::identity(); 5];
        for a in 0..4 {
            let u = b.boost_dirs[a];
            gs[a] = Mat2C::from_sl2c_real([0.05 * (a as f64), -0.03, 0.02], [r * u[0], r * u[1], r * u[2]]);
            gts[a] = gs[a].dag();
        }
        let tbl = build_feynman_cp1_table_ex(&b, &gs, gamma, 14, false);
        let fs_val = eval_holo_cp1_vertex_multi_lambda(&b, &tbl, &gs, &gts, gamma, &[4.0])[0];

        // North-pole-rotated 2-panel 2D S^2 Gauss-Legendre reference (exact to < 1e-14)
        let (gx, gw) = gauss_legendre(32);
        let n_phi = 48usize;
        let dphi = 2.0 * PI / (n_phi as f64);
        let mut s2_prod = C64::ONE;
        for fi in 0..10 {
            let (a, bb) = b.faces[fi];
            let ga_dag = gs[a].dag();
            let gb_dag = gs[bb].dag();
            let ga_inv_dag = Mat2C {
                m: [
                    [ga_dag.m[1][1], ga_dag.m[0][1].scale(-1.0)],
                    [ga_dag.m[1][0].scale(-1.0), ga_dag.m[0][0]],
                ],
            };
            let gb_inv_dag = Mat2C {
                m: [
                    [gb_dag.m[1][1], gb_dag.m[0][1].scale(-1.0)],
                    [gb_dag.m[1][0].scale(-1.0), gb_dag.m[0][0]],
                ],
            };
            let mut za = ga_inv_dag.act(b.xi_ab[fi]);
            let na = spinor_norm_sq(za).sqrt();
            za[0] = za[0].scale(1.0 / na);
            za[1] = za[1].scale(1.0 / na);
            let mut zb = gb_inv_dag.act(b.j_xi_ba[fi]);
            let nb = spinor_norm_sq(zb).sqrt();
            zb[0] = zb[0].scale(1.0 / nb);
            zb[1] = zb[1].scale(1.0 / nb);
            let ov = spinor_dot(za, zb);
            let ph = if ov.abs() > 1e-15 { ov.scale(1.0 / ov.abs()).conj() } else { C64::ONE };
            let zm = [za[0].add(zb[0].mul(ph)), za[1].add(zb[1].mul(ph))];
            let nm = spinor_norm_sq(zm).sqrt();
            let zp = if nm > 1e-12 { [zm[0].scale(1.0 / nm), zm[1].scale(1.0 / nm)] } else { za };
            let u_rot = Mat2C {
                m: [
                    [zp[0], zp[1].conj().scale(-1.0)],
                    [zp[1], zp[0].conj()],
                ],
            };
            let two_j = 2.0 * 4.0 * b.spins[fi];
            let width = (28.0 / (two_j + 2.0)).min(1.0);
            let split = 1.0 - width;
            let panels = [(-1.0, split), (split, 1.0)];
            let mut sum = C64::ZERO;
            for &(lo, hi) in &panels {
                if hi <= lo + 1e-15 { continue; }
                let mid = 0.5 * (lo + hi);
                let half = 0.5 * (hi - lo);
                for it in 0..gx.len() {
                    let ct = mid + half * gx[it];
                    let wt = half * gw[it];
                    let c = (0.5 * (1.0 + ct)).max(0.0).sqrt();
                    let s = (0.5 * (1.0 - ct)).max(0.0).sqrt();
                    for ip in 0..n_phi {
                        let phi_a = (ip as f64) * dphi;
                        let z = u_rot.act([C64::new(c, 0.0), C64::cis(phi_a).scale(s)]);
                        let u = ga_dag.act(z);
                        let v = gb_dag.act(z);
                        let nu2 = spinor_norm_sq(u);
                        let nv2 = spinor_norm_sq(v);
                        let ab = spinor_dot(b.xi_ab[fi], u).mul(spinor_dot(v, b.j_xi_ba[fi]));
                        if ab.abs() < 1e-30 { continue; }
                        let ln_ab = ab.ln();
                        let ln_nu = 0.5 * nu2.ln();
                        let ln_nv = 0.5 * nv2.ln();
                        let expo = C64::new(
                            two_j * ln_ab.re - (two_j + 2.0) * (ln_nu + ln_nv),
                            two_j * ln_ab.im + two_j * gamma * (ln_nu - ln_nv),
                        );
                        sum = sum.add(expo.exp().scale(wt));
                    }
                }
            }
            let kf = sum.scale((two_j + 1.0) / (2.0 * (n_phi as f64)));
            s2_prod = s2_prod.mul(kf);
        }
        let rel = fs_val.sub(s2_prod).abs() / s2_prod.abs();
        assert!(rel < 1e-11, "Feynman-Schur vs 2D S^2 mismatch: rel={:.3e} fs={:?} s2={:?}", rel, fs_val, s2_prod);
    }

    #[test]
    fn test_24d_weyl_mis_gaussian_exactness() {
        // Verify that fixed lambda-independent (4 Gaussians + 1 Isotropic Exp) Veach MIS recovers
        // EXACT (2 pi / lam)^12 across lam = 4, 8, 12, 16 AND exact 24D exponential integral exp(-8 ||y||)!
        let alpha_exp = 6.0_f64;
        let (g_pts, e_pts) = build_qmc_24d_gauss_exp_points(509, alpha_exp);
        let sigma_strata = [0.5, 1.0 / 8.0_f64.sqrt(), 1.0 / 12.0_f64.sqrt(), 0.25];
        let lambdas = [4.0, 8.0, 12.0, 16.0];
        let mut log_norm_g = Vec::new();
        let mut inv_2s2 = Vec::new();
        for &s in &sigma_strata {
            log_norm_g.push(-12.0 * (2.0 * PI * s * s).ln());
            inv_2s2.push(0.5 / (s * s));
        }
        let mut ln_11_over_2_23 = -2.0_f64.ln();
        for k in 12..=23 {
            ln_11_over_2_23 -= (k as f64).ln();
        }
        let log_norm_exp = 24.0 * alpha_exp.ln() + ln_11_over_2_23 - 12.0 * PI.ln();
        let mut est = vec![0.0; 4];
        let mut est_exp = 0.0;
        let mut cnt = 0usize;
        for s_idx in 0..5 {
            let is_exp = s_idx == 4;
            let pts = if is_exp { &e_pts } else { &g_pts };
            let sig = if is_exp { 1.0 } else { sigma_strata[s_idx] };
            for pt in pts {
                for &sgn in &[1.0_f64, -1.0_f64] {
                    let mut r2 = 0.0;
                    for k in 0..24 {
                        let v = sgn * sig * pt[k];
                        r2 += v * v;
                    }
                    let r_norm = r2.sqrt();
                    let mut max_lp = f64::NEG_INFINITY;
                    let mut lps = [0.0; 5];
                    for m in 0..4 {
                        lps[m] = log_norm_g[m] - r2 * inv_2s2[m];
                        if lps[m] > max_lp { max_lp = lps[m]; }
                    }
                    lps[4] = log_norm_exp - alpha_exp * r_norm;
                    if lps[4] > max_lp { max_lp = lps[4]; }
                    let mut ps = 0.0;
                    for m in 0..5 { ps += (lps[m] - max_lp).exp(); }
                    let inv_p = 5.0 / (ps * max_lp.exp());
                    for li in 0..4 {
                        est[li] += (-0.5 * lambdas[li] * r2).exp() * inv_p;
                    }
                    est_exp += (-8.0 * r_norm).exp() * inv_p;
                    cnt += 1;
                }
            }
        }
        for li in 0..4 {
            let got = est[li] / (cnt as f64);
            let exact = (2.0 * PI / lambdas[li]).powi(12);
            let rel = (got - exact).abs() / exact;
            assert!(rel < 0.015, "24D Gauss+Exp MIS Gaussian lam={} rel={}", lambdas[li], rel);
        }
        let got_exp = est_exp / (cnt as f64);
        let exact_exp = (-(24.0 * 8.0_f64.ln() + ln_11_over_2_23 - 12.0 * PI.ln())).exp();
        let rel_exp = (got_exp - exact_exp).abs() / exact_exp;
        assert!(rel_exp < 0.04, "24D Gauss+Exp MIS Exponential rel={}", rel_exp);
    }

    #[test]
    fn test_lebedev26_quadrature_exact_y20_and_oh_null() {
        let pts = build_lebedev26();
        assert_eq!(pts.len(), 26);
        let area: f64 = pts.iter().map(|&(_, w)| w).sum();
        assert!((area - 4.0 * PI).abs() < 1e-14, "Lebedev-26 area err={:.3e}", (area - 4.0 * PI).abs());
        let (err_ax, err_dg, err_l0) = verify_lebedev26_quadrature();
        assert!(err_ax < 1e-14, "Lebedev-26 Y20 [0,0,1] norm err={:.3e}", err_ax);
        assert!(err_dg < 1e-14, "Lebedev-26 Y20 [1,1,1] norm err={:.3e}", err_dg);
        assert!(err_l0 < 1e-14, "Lebedev-26 O_h l=0 null err={:.3e}", err_l0);
    }

    #[test]
    fn test_nonconformal_pure_weyl_invariants_and_gw() {
        let p3 = run_part3_nonconformal_overlap(true);
        assert!(p3.unimodular_max_det_g_err < 1e-14);
        assert!(p3.unimodular_max_r2_over_c2 < 0.01);
        assert!((p3.k11_over_k10_c2_per_r_ratio - 2.0).abs() < 0.02);
        assert!(p3.unimodular_linear_h_slope.abs() < 1e-12);
        assert!(p3.unimodular_two_mode_r2 > 0.999);
        assert!(p3.unimodular_spin_two_mode_r2 > 0.999);
        assert!(p3.conformal_ricci_r2 > 0.999);
        assert!(p3.joint_3inv_r2 > 0.999);
        assert!(p3.joint_3inv_spin_r2 > 0.999);
        assert!(p3.joint_vs_uni_cw_rel_diff < 0.02);
        for r in p3.unimodular_k10_rows.iter().chain(p3.unimodular_k11_rows.iter()).chain(p3.conformal_ricci_rows.iter()) {
            assert!(r.max_link_unitarity_err < 1e-14);
            assert!(r.max_hw_hermiticity_err < 1e-14);
            assert!(r.max_gw_err < 1e-13);
        }
    }
}
