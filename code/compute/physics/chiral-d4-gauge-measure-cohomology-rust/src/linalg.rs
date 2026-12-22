//! Complex linear algebra, dual-method matrix sign and determinant solvers,
//! exact `SU(2)` quaternion exponential/logarithm differentials, Euclidean Dirac
//! gamma matrices (`2D` and `4D`), and the `W_8` real-structure basis.

use base::rng::DetRng;
use faer::{Mat, Side};
use num_complex::Complex64;
use std::f64::consts::PI;

pub type C64 = Complex64;

#[inline]
pub fn wrap_angle_rad(angle: f64) -> f64 {
    let mut wrapped = (angle + PI).rem_euclid(2.0 * PI) - PI;
    if wrapped <= -PI {
        wrapped += 2.0 * PI;
    }
    wrapped
}

#[inline]
pub fn circular_phase_distance(first: f64, second: f64) -> f64 {
    wrap_angle_rad(first - second).abs()
}

/// Deterministic standard normal draw via Box-Muller on `DetRng`.
#[inline]
pub fn next_normal(rng: &mut DetRng) -> f64 {
    let u1 = rng.next_f64().max(1e-15);
    let u2 = rng.next_f64();
    (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
}

/// Exact `SU(2)` element stored as a unit quaternion `q = w I + i (x sigma_1 + y sigma_2 + z sigma_3)`
/// matching Hamilton multiplication with Pauli conventions:
/// `to_mat2(q) = [[w + i z, y + i x], [-y + i x, w - i z]]`
/// so `q = exp(i (v_1 sigma_1 + v_2 sigma_2 + v_3 sigma_3)) = (cos|v|, (sin|v|/|v|) v)`.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Su2 {
    pub w: f64,
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

impl Su2 {
    pub const ZERO: Self = Self { w: 0.0, x: 0.0, y: 0.0, z: 0.0 };
    pub const ID: Self = Self { w: 1.0, x: 0.0, y: 0.0, z: 0.0 };
    pub const NEG_ID: Self = Self { w: -1.0, x: 0.0, y: 0.0, z: 0.0 };

    #[inline]
    pub const fn new(w: f64, x: f64, y: f64, z: f64) -> Self {
        Self { w, x, y, z }
    }

    #[inline]
    pub fn norm_sq(self) -> f64 {
        self.w * self.w + self.x * self.x + self.y * self.y + self.z * self.z
    }

    #[inline]
    pub fn norm(self) -> f64 {
        self.norm_sq().sqrt()
    }

    #[inline]
    pub fn normalized(self) -> Self {
        let n = self.norm();
        if n <= 1e-30 {
            Self::ID
        } else {
            Self::new(self.w / n, self.x / n, self.y / n, self.z / n)
        }
    }

    #[inline]
    pub fn add(self, other: Self) -> Self {
        Self::new(self.w + other.w, self.x + other.x, self.y + other.y, self.z + other.z)
    }

    #[inline]
    pub fn sub(self, other: Self) -> Self {
        Self::new(self.w - other.w, self.x - other.x, self.y - other.y, self.z - other.z)
    }

    #[inline]
    pub fn scale(self, factor: f64) -> Self {
        Self::new(self.w * factor, self.x * factor, self.y * factor, self.z * factor)
    }

    #[inline]
    pub fn conj(self) -> Self {
        Self::new(self.w, -self.x, -self.y, -self.z)
    }

    /// Matrix-faithful `SU(2)` product matching `to_mat2(a) * to_mat2(b) = to_mat2(a.mul(b))`.
    /// Because `(i sigma_1)(i sigma_2) = -i sigma_3`, the vector cross product carries a minus sign.
    #[inline]
    pub fn mul(self, rhs: Self) -> Self {
        Self {
            w: self.w * rhs.w - self.x * rhs.x - self.y * rhs.y - self.z * rhs.z,
            x: self.w * rhs.x + self.x * rhs.w - self.y * rhs.z + self.z * rhs.y,
            y: self.w * rhs.y + self.x * rhs.z + self.y * rhs.w - self.z * rhs.x,
            z: self.w * rhs.z - self.x * rhs.y + self.y * rhs.x + self.z * rhs.w,
        }
    }

    #[inline]
    pub fn to_mat2(self) -> [[C64; 2]; 2] {
        [
            [C64::new(self.w, self.z), C64::new(self.y, self.x)],
            [C64::new(-self.y, self.x), C64::new(self.w, -self.z)],
        ]
    }

    #[inline]
    pub fn frob_dist(self, other: Self) -> f64 {
        let dw = self.w - other.w;
        let dx = self.x - other.x;
        let dy = self.y - other.y;
        let dz = self.z - other.z;
        (2.0 * (dw * dw + dx * dx + dy * dy + dz * dz)).sqrt()
    }

    /// Exponential map `exp(i (v[0] sigma_1 + v[1] sigma_2 + v[2] sigma_3))`.
    #[inline]
    pub fn from_exp(vec: [f64; 3]) -> Self {
        let theta_sq = vec[0] * vec[0] + vec[1] * vec[1] + vec[2] * vec[2];
        let theta = theta_sq.sqrt();
        if theta < 1e-7 {
            let sinc = 1.0 - theta_sq / 6.0 + theta_sq * theta_sq / 120.0;
            let c = 1.0 - 0.5 * theta_sq + theta_sq * theta_sq / 24.0;
            Self::new(c, sinc * vec[0], sinc * vec[1], sinc * vec[2]).normalized()
        } else {
            let sinc = theta.sin() / theta;
            Self::new(theta.cos(), sinc * vec[0], sinc * vec[1], sinc * vec[2])
        }
    }

    /// Principal logarithm `v in R^3` with `|v| in [0, pi]` such that `Su2::from_exp(v) = self`.
    #[inline]
    pub fn log_vec(self) -> [f64; 3] {
        let vnorm = (self.x * self.x + self.y * self.y + self.z * self.z).sqrt();
        let theta = vnorm.atan2(self.w);
        if vnorm < 1e-12 {
            if self.w >= 0.0 {
                [self.x, self.y, self.z]
            } else {
                [PI, 0.0, 0.0]
            }
        } else {
            let scale = theta / vnorm;
            [self.x * scale, self.y * scale, self.z * scale]
        }
    }

    /// Exact Frechet derivative `d(exp(v))/dv [dv]` returned as a quaternion tangent `dq`
    /// (so `to_mat2(dq)` equals the exact `2x2` derivative matrix `dU`).
    #[inline]
    pub fn dexp_tangent(vec: [f64; 3], dvec: [f64; 3]) -> Self {
        let r2 = vec[0] * vec[0] + vec[1] * vec[1] + vec[2] * vec[2];
        let r = r2.sqrt();
        let v_dot_dv = vec[0] * dvec[0] + vec[1] * dvec[1] + vec[2] * dvec[2];
        let (sinc, coeff) = if r < 1e-5 {
            (
                1.0 - r2 / 6.0 + r2 * r2 / 120.0,
                -1.0 / 3.0 + r2 / 30.0 - r2 * r2 / 840.0,
            )
        } else {
            (r.sin() / r, (r * r.cos() - r.sin()) / (r2 * r))
        };
        Self::new(
            -sinc * v_dot_dv,
            sinc * dvec[0] + coeff * v_dot_dv * vec[0],
            sinc * dvec[1] + coeff * v_dot_dv * vec[1],
            sinc * dvec[2] + coeff * v_dot_dv * vec[2],
        )
    }

    /// Exact inverse differential `dv = d(log)_q [dq]` for `q = exp(v)` and tangent `dq` satisfying `Re(q^dag dq) = 0`.
    /// Uses `q^dag dq = (0, u)` and the exact `su(2)` formula matching our matrix-faithful `Su2::mul` sign:
    /// `dv = u - (v x u) + ((1 - r cot r) / r^2) (v x (v x u))`.
    #[inline]
    pub fn dlog_vec(vec: [f64; 3], dq: Self) -> [f64; 3] {
        let q = Self::from_exp(vec);
        let prod = q.conj().mul(dq);
        let u = [prod.x, prod.y, prod.z];
        let r2 = vec[0] * vec[0] + vec[1] * vec[1] + vec[2] * vec[2];
        let r = r2.sqrt();
        let v_cross_u = [
            vec[1] * u[2] - vec[2] * u[1],
            vec[2] * u[0] - vec[0] * u[2],
            vec[0] * u[1] - vec[1] * u[0],
        ];
        let v_dot_u = vec[0] * u[0] + vec[1] * u[1] + vec[2] * u[2];
        // v x (v x u) = (v . u) v - r^2 u
        let vv_u = [
            v_dot_u * vec[0] - r2 * u[0],
            v_dot_u * vec[1] - r2 * u[1],
            v_dot_u * vec[2] - r2 * u[2],
        ];
        let c2 = if r < 1e-4 {
            1.0 / 3.0 + r2 / 45.0 + 2.0 * r2 * r2 / 945.0
        } else {
            (1.0 - r * r.cos() / r.sin()) / r2
        };
        [
            u[0] - v_cross_u[0] + c2 * vv_u[0],
            u[1] - v_cross_u[1] + c2 * vv_u[1],
            u[2] - v_cross_u[2] + c2 * vv_u[2],
        ]
    }

    #[inline]
    pub fn geodesic(u0: Self, u1: Self, s: f64) -> Self {
        let delta = u0.conj().mul(u1).normalized();
        let v = delta.log_vec();
        u0.mul(Self::from_exp([s * v[0], s * v[1], s * v[2]])).normalized()
    }

    #[inline]
    pub fn sample_haar(rng: &mut DetRng) -> Self {
        Self::new(
            next_normal(rng),
            next_normal(rng),
            next_normal(rng),
            next_normal(rng),
        )
        .normalized()
    }
}

/// 4D Euclidean chiral-representation Dirac gamma matrices (`gamma_0..3`), Hermitian,
/// `{gamma_mu, gamma_nu} = 2 delta_{mu,nu}`, `gamma_0 gamma_1 gamma_2 gamma_3 = gamma_5 = diag(+1,+1,-1,-1)`.
pub fn dirac_gammas_4d() -> [[[C64; 4]; 4]; 4] {
    let z = C64::new(0.0, 0.0);
    let o = C64::new(1.0, 0.0);
    let mo = C64::new(-1.0, 0.0);
    let i = C64::new(0.0, 1.0);
    let mi = C64::new(0.0, -1.0);
    [
        [[z, z, z, mi], [z, z, mi, z], [z, i, z, z], [i, z, z, z]],
        [[z, z, z, mo], [z, z, o, z], [z, o, z, z], [mo, z, z, z]],
        [[z, z, mi, z], [z, z, z, i], [i, z, z, z], [z, mi, z, z]],
        [[z, z, o, z], [z, z, z, o], [o, z, z, z], [z, o, z, z]],
    ]
}

/// 2D Euclidean Dirac gamma matrices (`gamma_0 = sigma_1`, `gamma_1 = sigma_2`, `gamma_5 = sigma_3 = diag(+1,-1)`).
pub fn dirac_gammas_2d() -> [[[C64; 2]; 2]; 2] {
    let z = C64::new(0.0, 0.0);
    let o = C64::new(1.0, 0.0);
    let i = C64::new(0.0, 1.0);
    let mi = C64::new(0.0, -1.0);
    [[[z, o], [o, z]], [[z, mi], [i, z]]]
}

/// Unitary `8x8` basis change `W_8` on `(spin in 0..4) x (su2_color in 0..2)`
/// (indexed `2 * spin + color`) such that `W_8 H_W W_8^dag` is strictly real symmetric
/// for any pure `SU(2)` gauge field (`Y = 0`), commuting with `gamma_5`.
pub fn real_structure_basis_w8() -> [[C64; 8]; 8] {
    let s = std::f64::consts::FRAC_1_SQRT_2;
    let mut w = [[C64::new(0.0, 0.0); 8]; 8];
    for blk in 0..2 {
        let o = 4 * blk;
        w[o][o + 1] = C64::new(s, 0.0);
        w[o][o + 2] = C64::new(s, 0.0);
        w[o + 1][o] = C64::new(s, 0.0);
        w[o + 1][o + 3] = C64::new(-s, 0.0);
        w[o + 2][o + 1] = C64::new(0.0, s);
        w[o + 2][o + 2] = C64::new(0.0, -s);
        w[o + 3][o] = C64::new(0.0, s);
        w[o + 3][o + 3] = C64::new(0.0, s);
    }
    w
}

/// Complex dense matrix multiply `A (m x k) * B (k x n)` using `faer`.
pub fn cmat_mul(a: &[C64], m: usize, k: usize, b: &[C64], n: usize) -> Vec<C64> {
    let ma = Mat::from_fn(m, k, |r, c| {
        let z = a[r * k + c];
        faer::complex_native::c64::new(z.re, z.im)
    });
    let mb = Mat::from_fn(k, n, |r, c| {
        let z = b[r * n + c];
        faer::complex_native::c64::new(z.re, z.im)
    });
    let mc = &ma * &mb;
    let mut out = vec![C64::new(0.0, 0.0); m * n];
    for r in 0..m {
        for c in 0..n {
            let z = mc[(r, c)];
            out[r * n + c] = C64::new(z.re, z.im);
        }
    }
    out
}

pub fn cmat_dag(a: &[C64], m: usize, n: usize) -> Vec<C64> {
    let mut out = vec![C64::new(0.0, 0.0); n * m];
    for r in 0..m {
        for c in 0..n {
            out[c * m + r] = a[r * n + c].conj();
        }
    }
    out
}

pub fn cmat_frob_norm(a: &[C64]) -> f64 {
    a.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

pub fn cmat_max_abs(a: &[C64]) -> f64 {
    a.iter().map(|z| z.norm()).fold(0.0_f64, f64::max)
}

/// Hermitian eigendecomposition via `faer` (`H = V diag(vals) V^dag`),
/// returning `(vals_sorted_ascending, vecs_col_major)` where column `k` is `&vecs[k*n..(k+1)*n]`.
pub fn hermitian_eig(h: &[C64], n: usize) -> (Vec<f64>, Vec<C64>) {
    let mut max_herm_err = 0.0_f64;
    for i in 0..n {
        for j in (i + 1)..n {
            let diff = h[i * n + j] - h[j * n + i].conj();
            max_herm_err = max_herm_err.max(diff.norm());
        }
        max_herm_err = max_herm_err.max(h[i * n + i].im.abs());
    }
    assert!(
        max_herm_err < 1e-10,
        "Hermiticity check failed in overlap solver: {max_herm_err:.3e}"
    );
    let mat = Mat::from_fn(n, n, |r, c| {
        let z = 0.5 * (h[r * n + c] + h[c * n + r].conj());
        faer::complex_native::c64::new(z.re, z.im)
    });
    let eig = mat.selfadjoint_eigendecomposition(Side::Lower);
    let raw_s = eig.s().column_vector();
    let u = eig.u();
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| raw_s[a].re.total_cmp(&raw_s[b].re));
    let mut vals = vec![0.0_f64; n];
    let mut vecs = vec![C64::new(0.0, 0.0); n * n];
    for (k, &orig) in order.iter().enumerate() {
        vals[k] = raw_s[orig].re;
        for r in 0..n {
            let z = u[(r, orig)];
            vecs[k * n + r] = C64::new(z.re, z.im);
        }
    }
    (vals, vecs)
}

/// Independent dual-method matrix sign function via Frobenius-scaled polar iteration
/// `X_{k+1} = 0.5 * (gamma_k * X_k + (gamma_k * X_k)^{-1})` using LU inversion (zero eigensolver).
pub fn hermitian_sign_polar(h: &[C64], n: usize) -> Option<Vec<C64>> {
    use faer::prelude::SolverCore;
    let mut x = Mat::from_fn(n, n, |r, c| {
        let z = 0.5 * (h[r * n + c] + h[c * n + r].conj());
        faer::complex_native::c64::new(z.re, z.im)
    });
    for _iter in 0..28 {
        let lu = x.partial_piv_lu();
        let x_inv = lu.inverse();
        let mut norm_x = 0.0_f64;
        let mut norm_inv = 0.0_f64;
        for r in 0..n {
            for c in 0..n {
                let zx = x[(r, c)];
                let zi = x_inv[(r, c)];
                norm_x += zx.re * zx.re + zx.im * zx.im;
                norm_inv += zi.re * zi.re + zi.im * zi.im;
            }
        }
        if !norm_inv.is_finite() || norm_inv <= 0.0 {
            return None;
        }
        let gamma = (norm_inv / norm_x).powf(0.25);
        let inv_g = 1.0 / gamma;
        let mut diff_sq = 0.0_f64;
        let mut x_next = Mat::zeros(n, n);
        for r in 0..n {
            for c in 0..n {
                let a = x[(r, c)];
                let b = x_inv[(r, c)];
                let nr = 0.5 * (gamma * a.re + inv_g * b.re);
                let ni = 0.5 * (gamma * a.im + inv_g * b.im);
                let dr = nr - a.re;
                let di = ni - a.im;
                diff_sq += dr * dr + di * di;
                x_next[(r, c)] = faer::complex_native::c64::new(nr, ni);
            }
        }
        x = x_next;
        if diff_sq.sqrt() < 1e-13 * (n as f64).sqrt() {
            break;
        }
    }
    let mut out = vec![C64::new(0.0, 0.0); n * n];
    for r in 0..n {
        for c in 0..n {
            let z = x[(r, c)];
            out[r * n + c] = C64::new(z.re, z.im);
        }
    }
    Some(out)
}

/// Complex determinant `(log_abs, phase)` via partial-pivoting LU factorization.
pub fn complex_lu_det(a: &[C64], n: usize) -> Option<(f64, f64)> {
    let mut u = a.to_vec();
    let mut sign_phase = 0.0_f64;
    let mut log_abs = 0.0_f64;
    let mut phase = 0.0_f64;
    for k in 0..n {
        let mut piv_row = k;
        let mut piv_mag = u[k * n + k].norm();
        for i in (k + 1)..n {
            let m = u[i * n + k].norm();
            if m > piv_mag {
                piv_mag = m;
                piv_row = i;
            }
        }
        if piv_mag < 1e-14 || !piv_mag.is_finite() {
            return None;
        }
        if piv_row != k {
            for j in k..n {
                u.swap(k * n + j, piv_row * n + j);
            }
            sign_phase += PI;
        }
        let piv = u[k * n + k];
        log_abs += piv_mag.ln();
        phase += piv.im.atan2(piv.re);
        for i in (k + 1)..n {
            let factor = u[i * n + k] / piv;
            if factor.norm_sqr() == 0.0 {
                continue;
            }
            for j in (k + 1)..n {
                let ukj = u[k * n + j];
                u[i * n + j] -= factor * ukj;
            }
        }
    }
    Some((log_abs, wrap_angle_rad(phase + sign_phase)))
}

/// Independent dual-method complex determinant via Householder QR factorization.
pub fn complex_qr_det(a: &[C64], n: usize) -> Option<(f64, f64)> {
    let mut r_mat = a.to_vec();
    let mut q_phase = 0.0_f64;
    for k in 0..n {
        let mut norm_sq = 0.0_f64;
        for i in k..n {
            norm_sq += r_mat[i * n + k].norm_sqr();
        }
        let norm = norm_sq.sqrt();
        if norm < 1e-14 || !norm.is_finite() {
            return None;
        }
        let x0 = r_mat[k * n + k];
        let alpha = if x0.norm() > 1e-15 {
            -C64::from_polar(norm, x0.arg())
        } else {
            C64::new(-norm, 0.0)
        };
        let mut v = vec![C64::new(0.0, 0.0); n - k];
        v[0] = x0 - alpha;
        for i in (k + 1)..n {
            v[i - k] = r_mat[i * n + k];
        }
        let v_norm_sq: f64 = v.iter().map(|z| z.norm_sqr()).sum();
        if v_norm_sq < 1e-30 {
            continue;
        }
        let beta = 2.0 / v_norm_sq;
        q_phase += PI;
        for j in k..n {
            let mut dot = C64::new(0.0, 0.0);
            for i in k..n {
                dot += v[i - k].conj() * r_mat[i * n + j];
            }
            let sc = dot * beta;
            for i in k..n {
                r_mat[i * n + j] -= sc * v[i - k];
            }
        }
    }
    let mut log_abs = 0.0_f64;
    let mut phase = q_phase;
    for k in 0..n {
        let d = r_mat[k * n + k];
        let m = d.norm();
        if m < 1e-14 {
            return None;
        }
        log_abs += m.ln();
        phase += d.arg();
    }
    Some((log_abs, wrap_angle_rad(phase)))
}

/// Standard Gauss-Legendre nodes and weights mapped to `[0, 1]` for order `8` or `12`.
pub fn gauss_legendre_01(order: usize) -> Vec<(f64, f64)> {
    let pairs_pos: &[(f64, f64)] = match order {
        8 => &[
            (0.183_434_642_495_649_8, 0.362_683_783_378_362),
            (0.525_532_409_916_329, 0.313_706_645_877_887_3),
            (0.796_666_477_413_626_7, 0.222_381_034_453_374_5),
            (0.960_289_856_497_536_3, 0.101_228_536_290_376_26),
        ],
        12 => &[
            (0.125_233_408_511_468_9, 0.249_147_045_813_402_77),
            (0.367_831_498_998_180_2, 0.233_492_536_538_354_8),
            (0.587_317_954_286_617_5, 0.203_167_426_723_065_92),
            (0.769_902_674_194_304_7, 0.160_078_328_543_346_22),
            (0.904_117_256_370_474_9, 0.106_939_325_995_318_43),
            (0.981_560_634_246_719_3, 0.047_175_336_386_511_826),
        ],
        _ => panic!("Unsupported Gauss-Legendre order: {order}"),
    };
    let mut out = Vec::with_capacity(order);
    for &(x, w) in pairs_pos.iter().rev() {
        out.push((0.5 * (1.0 - x), 0.5 * w));
    }
    for &(x, w) in pairs_pos.iter() {
        out.push((0.5 * (1.0 + x), 0.5 * w));
    }
    out
}

/// Ordinary least squares linear fit `y = slope * x + intercept`, returning `(slope, intercept, r_squared)`.
pub fn linear_regression(xs: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    assert_eq!(xs.len(), ys.len());
    let n = xs.len() as f64;
    if xs.len() < 2 {
        return (0.0, 0.0, 0.0);
    }
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut sxx = 0.0_f64;
    let mut sxy = 0.0_f64;
    let mut syy = 0.0_f64;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let dx = x - mx;
        let dy = y - my;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    }
    let slope = if sxx > 1e-30 { sxy / sxx } else { 0.0 };
    let intercept = my - slope * mx;
    let r2 = if sxx > 1e-30 && syy > 1e-30 {
        (sxy * sxy) / (sxx * syy)
    } else {
        1.0
    };
    (slope, intercept, r2)
}

/// Jackknife RMS and standard error.
pub fn jackknife_rms_and_se(vals: &[f64]) -> (f64, f64) {
    let n = vals.len();
    if n == 0 {
        return (0.0, 0.0);
    }
    let nf = n as f64;
    let sum_sq: f64 = vals.iter().map(|&v| v * v).sum();
    let rms = (sum_sq / nf).sqrt();
    if n < 2 {
        return (rms, 0.0);
    }
    let jk: Vec<f64> = vals
        .iter()
        .map(|&v| ((sum_sq - v * v).max(0.0) / (nf - 1.0)).sqrt())
        .collect();
    let jm = jk.iter().sum::<f64>() / nf;
    let se = (jk
        .iter()
        .map(|&v| (v - jm) * (v - jm))
        .sum::<f64>()
        * ((nf - 1.0) / nf))
        .sqrt();
    (rms, se)
}
