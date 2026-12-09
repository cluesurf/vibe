#![forbid(unsafe_code)]
#![deny(warnings)]
// =================================================================================================
// NON-ABELIAN SU(3)_C x SU(2)_L x U(1)_Y 4D D_4 LUSCHER MEASURE CURVATURE, WESS-ZUMINO BIANCHI
// CONSISTENCY, WITTEN SU(2) GLOBAL ANOMALY SPECTRAL FLOW, 5D DOMAIN-WALL EXPONENTIAL MIRROR
// DECOUPLING, AND L = 4 -> 6 -> 8 DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED SMG SCALING
// =================================================================================================
//
// Zero external dependencies (pure Rust std), strictly deterministic (zero PRNG in Parts 1 and 2;
// explicit fixed-seed 64-bit SplitMix64 with Box-Muller momentum refreshment in Part 3 HMC).
//
// CLI: [--smoke | --full] [--out <path>]
// =================================================================================================

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64, COMPLEX, QUATERNION SU(2), SU(3), AND LINEAR ALGEBRA PRIMITIVES
// =================================================================================================

#[derive(Clone, Debug)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / 9_007_199_254_740_992.0)
    }

    #[inline]
    fn next_normal(&mut self) -> f64 {
        let u1 = self.next_f64().max(1e-15);
        let u2 = self.next_f64();
        (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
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
    fn neg(self) -> Self {
        Self { re: -self.re, im: -self.im }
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
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }
}

/// Exact SU(2) quaternion `U = a0 I + i (a1 sigma_1 + a2 sigma_2 + a3 sigma_3)` (`||a|| = 1`).
#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    const ID: Quat = Quat { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 };

    #[inline]
    fn normalize(self) -> Self {
        let n = (self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3)
            .sqrt();
        Self {
            a0: self.a0 / n,
            a1: self.a1 / n,
            a2: self.a2 / n,
            a3: self.a3 / n,
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a0: self.a0 + o.a0,
            a1: self.a1 + o.a1,
            a2: self.a2 + o.a2,
            a3: self.a3 + o.a3,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        Self { a0: self.a0, a1: -self.a1, a2: -self.a2, a3: -self.a3 }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a0: self.a0 * o.a0 - self.a1 * o.a1 - self.a2 * o.a2 - self.a3 * o.a3,
            a1: self.a0 * o.a1 + self.a1 * o.a0 - self.a2 * o.a3 + self.a3 * o.a2,
            a2: self.a0 * o.a2 + self.a1 * o.a3 + self.a2 * o.a0 - self.a3 * o.a1,
            a3: self.a0 * o.a3 - self.a1 * o.a2 + self.a2 * o.a1 + self.a3 * o.a0,
        }
    }

    #[inline]
    fn from_exp(v: [f64; 3]) -> Self {
        let th = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        if th < 1e-12 {
            let s = 1.0 - th * th / 6.0;
            Quat {
                a0: 1.0 - 0.5 * th * th,
                a1: s * v[0],
                a2: s * v[1],
                a3: s * v[2],
            }
            .normalize()
        } else {
            let s = th.sin() / th;
            Quat {
                a0: th.cos(),
                a1: s * v[0],
                a2: s * v[1],
                a3: s * v[2],
            }
        }
    }

    #[inline]
    fn to_mat2(self) -> [[C64; 2]; 2] {
        [
            [C64::new(self.a0, self.a3), C64::new(self.a2, self.a1)],
            [C64::new(-self.a2, self.a1), C64::new(self.a0, -self.a3)],
        ]
    }

    #[inline]
    fn sample_stream(rng: &mut SplitMix64) -> Self {
        Self {
            a0: rng.next_normal(),
            a1: rng.next_normal(),
            a2: rng.next_normal(),
            a3: rng.next_normal(),
        }
        .normalize()
    }
}

#[inline]
fn mat2_zero() -> [[C64; 2]; 2] {
    [[C64::ZERO; 2]; 2]
}
#[inline]
fn mat2_add(a: [[C64; 2]; 2], b: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    [
        [a[0][0].add(b[0][0]), a[0][1].add(b[0][1])],
        [a[1][0].add(b[1][0]), a[1][1].add(b[1][1])],
    ]
}
#[inline]
fn mat2_sub(a: [[C64; 2]; 2], b: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    [
        [a[0][0].sub(b[0][0]), a[0][1].sub(b[0][1])],
        [a[1][0].sub(b[1][0]), a[1][1].sub(b[1][1])],
    ]
}
#[inline]
fn mat2_mul(a: [[C64; 2]; 2], b: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    [
        [
            a[0][0].mul(b[0][0]).add(a[0][1].mul(b[1][0])),
            a[0][0].mul(b[0][1]).add(a[0][1].mul(b[1][1])),
        ],
        [
            a[1][0].mul(b[0][0]).add(a[1][1].mul(b[1][0])),
            a[1][0].mul(b[0][1]).add(a[1][1].mul(b[1][1])),
        ],
    ]
}
#[inline]
fn mat2_scale(a: [[C64; 2]; 2], s: f64) -> [[C64; 2]; 2] {
    [
        [a[0][0].scale(s), a[0][1].scale(s)],
        [a[1][0].scale(s), a[1][1].scale(s)],
    ]
}
#[inline]
fn mat2_frob(a: [[C64; 2]; 2]) -> f64 {
    (a[0][0].norm_sq() + a[0][1].norm_sq() + a[1][0].norm_sq() + a[1][1].norm_sq()).sqrt()
}
#[inline]
fn re_tr_i_sigma(k: usize, w: [[C64; 2]; 2]) -> f64 {
    match k {
        0 => -(w[1][0].im + w[0][1].im),
        1 => w[1][0].re - w[0][1].re,
        2 => -(w[0][0].im - w[1][1].im),
        _ => unreachable!(),
    }
}

/// Exact `3 x 3` complex matrix primitives for non-Abelian `SU(3)_C`.
type Mat3 = [[C64; 3]; 3];

fn mat3_id() -> Mat3 {
    let mut m = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        m[i][i] = C64::ONE;
    }
    m
}

fn mat3_add(a: &Mat3, b: &Mat3) -> Mat3 {
    let mut c = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[i][j] = a[i][j].add(b[i][j]);
        }
    }
    c
}

fn mat3_sub(a: &Mat3, b: &Mat3) -> Mat3 {
    let mut c = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[i][j] = a[i][j].sub(b[i][j]);
        }
    }
    c
}

fn mat3_mul(a: &Mat3, b: &Mat3) -> Mat3 {
    let mut c = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = C64::ZERO;
            for k in 0..3 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            c[i][j] = s;
        }
    }
    c
}

fn mat3_dag(a: &Mat3) -> Mat3 {
    let mut c = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[j][i] = a[i][j].conj();
        }
    }
    c
}

fn mat3_conj(a: &Mat3) -> Mat3 {
    let mut c = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[i][j] = a[i][j].conj();
        }
    }
    c
}

fn mat3_frob(a: &Mat3) -> f64 {
    let mut s = 0.0;
    for i in 0..3 {
        for j in 0..3 {
            s += a[i][j].norm_sq();
        }
    }
    s.sqrt()
}

fn mat3_det(a: &Mat3) -> C64 {
    let t0 = a[0][0].mul(a[1][1].mul(a[2][2]).sub(a[1][2].mul(a[2][1])));
    let t1 = a[0][1].mul(a[1][0].mul(a[2][2]).sub(a[1][2].mul(a[2][0])));
    let t2 = a[0][2].mul(a[1][0].mul(a[2][1]).sub(a[1][1].mul(a[2][0])));
    t0.sub(t1).add(t2)
}

/// Exact polar projection of a near-unitary `3 x 3` complex matrix onto `SU(3)`:
/// Newton-Schulz `U_{k+1} = (1/2) U_k (3 I - U_k^dag U_k)` followed by exact `det^{-1/3}` normalization.
/// Preserves exact symmetry `polar(A^dag) = polar(A)^dag` and `polar(A^*) = polar(A)^*`!
fn mat3_polar_su3(a: &Mat3) -> Mat3 {
    let mut u = *a;
    let id = mat3_id();
    for _ in 0..16 {
        let udu = mat3_mul(&mat3_dag(&u), &u);
        let mut diff = 0.0_f64;
        let mut rhs = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                diff = diff.max(udu[i][j].sub(id[i][j]).abs());
                rhs[i][j] = id[i][j].scale(3.0).sub(udu[i][j]).scale(0.5);
            }
        }
        u = mat3_mul(&u, &rhs);
        if diff < 1e-15 {
            break;
        }
    }
    let d = mat3_det(&u);
    let ang = d.im.atan2(d.re) / 3.0;
    let phase = C64::cis(-ang);
    for i in 0..3 {
        for j in 0..3 {
            u[i][j] = u[i][j].mul(phase);
        }
    }
    u
}

/// Exact `SU(3)` exponential `exp(i sum_{a=1}^8 c_a lambda_a / 2)` via scaling-and-squaring
/// Taylor series (degree 14 after scaling to `||X|| < 0.1`), guaranteeing machine-precision `SU(3)`.
fn su3_from_gell_mann(c: [f64; 8]) -> Mat3 {
    let mut x = [[C64::ZERO; 3]; 3];
    // H = sum_a (c_a / 2) lambda_a; X = i H
    let h01 = C64::new(0.5 * c[0], -0.5 * c[1]);
    let h02 = C64::new(0.5 * c[3], -0.5 * c[4]);
    let h12 = C64::new(0.5 * c[5], -0.5 * c[6]);
    let s3 = 3.0_f64.sqrt();
    let h00 = 0.5 * (c[2] + c[7] / s3);
    let h11 = 0.5 * (-c[2] + c[7] / s3);
    let h22 = -c[7] / s3;
    // Multiply Hermitian H by i:
    x[0][0] = C64::new(0.0, h00);
    x[1][1] = C64::new(0.0, h11);
    x[2][2] = C64::new(0.0, h22);
    x[0][1] = C64::I.mul(h01);
    x[1][0] = C64::I.mul(h01.conj());
    x[0][2] = C64::I.mul(h02);
    x[2][0] = C64::I.mul(h02.conj());
    x[1][2] = C64::I.mul(h12);
    x[2][1] = C64::I.mul(h12.conj());

    let norm = mat3_frob(&x);
    let mut sq = 0_u32;
    let mut scale = 1.0_f64;
    while norm * scale > 0.1 {
        scale *= 0.5;
        sq += 1;
    }
    let mut xs = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            xs[i][j] = x[i][j].scale(scale);
        }
    }
    let mut res = mat3_id();
    let mut term = mat3_id();
    for k in 1..=14 {
        term = mat3_mul(&term, &xs);
        let inv_k = 1.0 / (k as f64);
        for i in 0..3 {
            for j in 0..3 {
                term[i][j] = term[i][j].scale(inv_k);
                res[i][j] = res[i][j].add(term[i][j]);
            }
        }
    }
    for _ in 0..sq {
        res = mat3_mul(&res, &res);
    }
    mat3_polar_su3(&res)
}

fn cmat_mul(a: &[C64], b: &[C64], n: usize) -> Vec<C64> {
    let mut c = vec![C64::ZERO; n * n];
    for i in 0..n {
        let ai = &a[i * n..(i + 1) * n];
        let ci = &mut c[i * n..(i + 1) * n];
        for k in 0..n {
            let aik = ai[k];
            if aik.re == 0.0 && aik.im == 0.0 {
                continue;
            }
            let bk = &b[k * n..(k + 1) * n];
            for j in 0..n {
                ci[j] = ci[j].add(aik.mul(bk[j]));
            }
        }
    }
    c
}

/// Implicit symmetric tridiagonal QL eigensolver (`T Z = Z diag(d)`).
/// `z_t` stores eigenvector `i` contiguously in row `z_t[i * n..(i + 1) * n]`.
fn tridiag_ql(d: &mut [f64], e_in: &[f64], z_t: &mut [f64], n: usize, need_vecs: bool) {
    let mut e = vec![0.0_f64; n];
    for i in 1..n {
        e[i - 1] = e_in[i];
    }
    e[n - 1] = 0.0;

    for l in 0..n {
        let mut iter = 0;
        loop {
            let mut m = l;
            while m < n - 1 {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            if iter > 60 {
                break;
            }
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r.abs() } else { -r.abs() });
            let mut s = 1.0_f64;
            let mut c = 1.0_f64;
            let mut p = 0.0_f64;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                let t = (d[i] - g) * s + 2.0 * c * b;
                p = s * t;
                d[i + 1] = g + p;
                g = c * t - b;
                if need_vecs {
                    let off0 = i * n;
                    let off1 = (i + 1) * n;
                    for k in 0..n {
                        let z0 = z_t[off0 + k];
                        let z1 = z_t[off1 + k];
                        z_t[off1 + k] = s * z0 + c * z1;
                        z_t[off0 + k] = c * z0 - s * z1;
                    }
                }
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
}

/// Exact complex Hermitian eigensolver via Householder tridiagonalization + diagonal phase gauge
/// + implicit QL (`A V = V diag(E)`, sorted ascending).
/// Column `k` of `V` is stored contiguously at `vecs[k * n..(k + 1) * n]`.
fn hermitian_jacobi(mat: &[C64], n: usize) -> (Vec<f64>, Vec<C64>) {
    let mut ar = vec![0.0_f64; n * n];
    let mut ai = vec![0.0_f64; n * n];
    for i in 0..(n * n) {
        ar[i] = mat[i].re;
        ai[i] = mat[i].im;
    }
    let mut betas = vec![0.0_f64; n];
    let mut sub_r = vec![0.0_f64; n];
    let mut sub_i = vec![0.0_f64; n];
    let mut pr = vec![0.0_f64; n];
    let mut pi = vec![0.0_f64; n];
    let mut ur = vec![0.0_f64; n];
    let mut ui = vec![0.0_f64; n];

    for k in 0..n.saturating_sub(2) {
        let mut sigma = 0.0_f64;
        for j in (k + 1)..n {
            let xr = ar[j * n + k];
            let xi = ai[j * n + k];
            sigma += xr * xr + xi * xi;
        }
        if sigma <= 1e-30 {
            betas[k] = 0.0;
            sub_r[k + 1] = 0.0;
            sub_i[k + 1] = 0.0;
            continue;
        }
        let norm = sigma.sqrt();
        let x0r = ar[(k + 1) * n + k];
        let x0i = ai[(k + 1) * n + k];
        let r0 = x0r.hypot(x0i);
        let om_r = if r0 > 0.0 { x0r / r0 } else { 1.0 };
        let om_i = if r0 > 0.0 { x0i / r0 } else { 0.0 };
        let m = n - k - 1;
        ur[0] = (r0 + norm) * om_r;
        ui[0] = (r0 + norm) * om_i;
        for t in 1..m {
            ur[t] = ar[(k + 1 + t) * n + k];
            ui[t] = ai[(k + 1 + t) * n + k];
        }
        let beta = 1.0 / (norm * (norm + r0));
        betas[k] = beta;

        for i in 0..m {
            let row_off = (k + 1 + i) * n + (k + 1);
            let mut sr = 0.0_f64;
            let mut si = 0.0_f64;
            for j in 0..m {
                let ajr = ar[row_off + j];
                let aji = ai[row_off + j];
                let ujr = ur[j];
                let uji = ui[j];
                sr += ajr * ujr - aji * uji;
                si += ajr * uji + aji * ujr;
            }
            pr[i] = beta * sr;
            pi[i] = beta * si;
        }
        let mut u_dot_p = 0.0_f64;
        for i in 0..m {
            u_dot_p += ur[i] * pr[i] + ui[i] * pi[i];
        }
        let alpha = 0.5 * beta * u_dot_p;
        for i in 0..m {
            pr[i] -= alpha * ur[i];
            pi[i] -= alpha * ui[i];
        }
        for i in 0..m {
            let row_off = (k + 1 + i) * n + (k + 1);
            let uir = ur[i];
            let uii = ui[i];
            let qir = pr[i];
            let qii = pi[i];
            ar[row_off + i] -= 2.0 * (uir * qir + uii * qii);
            ai[row_off + i] = 0.0;
            for j in (i + 1)..m {
                let ujr = ur[j];
                let uji = ui[j];
                let qjr = pr[j];
                let qji = pi[j];
                let nr = ar[row_off + j] - (uir * qjr + uii * qji + qir * ujr + qii * uji);
                let ni = ai[row_off + j] - (uii * qjr - uir * qji + qii * ujr - qir * uji);
                ar[row_off + j] = nr;
                ai[row_off + j] = ni;
                let col_row = (k + 1 + j) * n + (k + 1 + i);
                ar[col_row] = nr;
                ai[col_row] = -ni;
            }
        }
        sub_r[k + 1] = -norm * om_r;
        sub_i[k + 1] = -norm * om_i;
        let k_row = k * n + (k + 1);
        for t in 0..m {
            ar[k_row + t] = ur[t];
            ai[k_row + t] = ui[t];
        }
    }
    if n >= 2 {
        sub_r[n - 1] = ar[(n - 1) * n + (n - 2)];
        sub_i[n - 1] = ai[(n - 1) * n + (n - 2)];
    }

    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];
    let mut phi_r = vec![0.0_f64; n];
    let mut phi_i = vec![0.0_f64; n];
    if n > 0 {
        d[0] = ar[0];
        phi_r[0] = 1.0;
    }
    for i in 1..n {
        d[i] = ar[i * n + i];
        let sr = sub_r[i];
        let si = sub_i[i];
        let pr_prev = phi_r[i - 1];
        let pi_prev = phi_i[i - 1];
        let vr0 = sr * pr_prev - si * pi_prev;
        let vi0 = sr * pi_prev + si * pr_prev;
        let ab = vr0.hypot(vi0);
        e[i] = ab;
        if ab > 0.0 {
            phi_r[i] = vr0 / ab;
            phi_i[i] = vi0 / ab;
        } else {
            phi_r[i] = 1.0;
            phi_i[i] = 0.0;
        }
    }

    let mut z_t = vec![0.0_f64; n * n];
    for i in 0..n {
        z_t[i * n + i] = 1.0;
    }
    tridiag_ql(&mut d, &e, &mut z_t, n, true);

    let mut vr = vec![0.0_f64; n * n];
    let mut vi = vec![0.0_f64; n * n];
    for c in 0..n {
        let c_off = c * n;
        for i in 0..n {
            let zci = z_t[c_off + i];
            vr[c_off + i] = phi_r[i] * zci;
            vi[c_off + i] = phi_i[i] * zci;
        }
    }
    for k in (0..n.saturating_sub(2)).rev() {
        let beta = betas[k];
        if beta == 0.0 {
            continue;
        }
        let k1 = k + 1;
        let m = n - k1;
        let u_off = k * n + k1;
        for c in 0..n {
            let c_off = c * n + k1;
            let mut wr = 0.0_f64;
            let mut wi = 0.0_f64;
            for i in 0..m {
                let uir = ar[u_off + i];
                let uii = ai[u_off + i];
                let vrc = vr[c_off + i];
                let vic = vi[c_off + i];
                wr += uir * vrc + uii * vic;
                wi += uir * vic - uii * vrc;
            }
            wr *= beta;
            wi *= beta;
            for i in 0..m {
                let uir = ar[u_off + i];
                let uii = ai[u_off + i];
                vr[c_off + i] -= uir * wr - uii * wi;
                vi[c_off + i] -= uir * wi + uii * wr;
            }
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let mut vals = vec![0.0_f64; n];
    let mut vecs = vec![C64::ZERO; n * n];
    for (k, &idx) in order.iter().enumerate() {
        vals[k] = d[idx];
        let src = idx * n;
        let dst = k * n;
        for r in 0..n {
            vecs[dst + r] = C64::new(vr[src + r], vi[src + r]);
        }
    }
    (vals, vecs)
}

/// Exact real symmetric eigensolver via Householder tridiagonalization + implicit QL
/// (`A V = V diag(E)`, sorted ascending).
/// Column `k` of `V` is stored contiguously at `vecs[k * n..(k + 1) * n]`.
fn real_symmetric_jacobi(mat: &[f64], n: usize, need_vecs: bool) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat.to_vec();
    let mut u_store: Vec<Vec<f64>> = Vec::with_capacity(n);
    let mut betas = vec![0.0_f64; n];
    let mut p = vec![0.0_f64; n];

    for k in 0..n.saturating_sub(2) {
        let mut sigma = 0.0_f64;
        for j in (k + 1)..n {
            let x = a[j * n + k];
            sigma += x * x;
        }
        if sigma <= 1e-30 {
            u_store.push(Vec::new());
            betas[k] = 0.0;
            continue;
        }
        let norm = sigma.sqrt();
        let x0 = a[(k + 1) * n + k];
        let sgn = if x0 >= 0.0 { 1.0 } else { -1.0 };
        let m = n - k - 1;
        let mut u = vec![0.0_f64; m];
        u[0] = x0 + sgn * norm;
        for t in 1..m {
            u[t] = a[(k + 1 + t) * n + k];
        }
        let beta = 1.0 / (norm * (norm + x0.abs()));
        betas[k] = beta;

        for i in 0..m {
            let row_off = (k + 1 + i) * n + (k + 1);
            let mut s = 0.0_f64;
            for j in 0..m {
                s += a[row_off + j] * u[j];
            }
            p[i] = beta * s;
        }
        let mut u_dot_p = 0.0_f64;
        for i in 0..m {
            u_dot_p += u[i] * p[i];
        }
        let alpha = 0.5 * beta * u_dot_p;
        for i in 0..m {
            p[i] -= alpha * u[i];
        }
        for i in 0..m {
            let row_off = (k + 1 + i) * n + (k + 1);
            let ui = u[i];
            let qi = p[i];
            a[row_off + i] -= 2.0 * ui * qi;
            for j in (i + 1)..m {
                let nv = a[row_off + j] - (ui * p[j] + qi * u[j]);
                a[row_off + j] = nv;
                a[(k + 1 + j) * n + (k + 1 + i)] = nv;
            }
        }
        a[(k + 1) * n + k] = -sgn * norm;
        a[k * n + (k + 1)] = -sgn * norm;
        u_store.push(u);
    }

    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];
    if n > 0 {
        d[0] = a[0];
    }
    for i in 1..n {
        d[i] = a[i * n + i];
        e[i] = a[i * n + (i - 1)];
    }

    let mut z_t = if need_vecs {
        let mut z = vec![0.0_f64; n * n];
        for i in 0..n {
            z[i * n + i] = 1.0;
        }
        z
    } else {
        Vec::new()
    };
    tridiag_ql(&mut d, &e, &mut z_t, n, need_vecs);

    if need_vecs {
        for k in (0..u_store.len()).rev() {
            let beta = betas[k];
            if beta == 0.0 {
                continue;
            }
            let u = &u_store[k];
            let m = u.len();
            let k1 = k + 1;
            for c in 0..n {
                let c_off = c * n + k1;
                let mut dot = 0.0_f64;
                for i in 0..m {
                    dot += u[i] * z_t[c_off + i];
                }
                let sc = beta * dot;
                for i in 0..m {
                    z_t[c_off + i] -= sc * u[i];
                }
            }
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let mut vals = vec![0.0_f64; n];
    let mut vecs = if need_vecs { vec![0.0_f64; n * n] } else { Vec::new() };
    for (k, &idx) in order.iter().enumerate() {
        vals[k] = d[idx];
        if need_vecs {
            vecs[k * n..(k + 1) * n].copy_from_slice(&z_t[idx * n..(idx + 1) * n]);
        }
    }
    (vals, vecs)
}

fn real_det_sign_and_log(mat: &[f64], n: usize) -> (f64, f64) {
    let mut a = mat.to_vec();
    let mut sign = 1.0_f64;
    let mut log_abs = 0.0_f64;
    for col in 0..n {
        let mut piv = col;
        let mut max_v = a[col * n + col].abs();
        for r in (col + 1)..n {
            let v = a[r * n + col].abs();
            if v > max_v {
                max_v = v;
                piv = r;
            }
        }
        if max_v <= 1e-15 {
            return (0.0, f64::NEG_INFINITY);
        }
        if piv != col {
            for j in col..n {
                a.swap(col * n + j, piv * n + j);
            }
            sign = -sign;
        }
        let d = a[col * n + col];
        if d < 0.0 {
            sign = -sign;
        }
        log_abs += d.abs().ln();
        for r in (col + 1)..n {
            let f = a[r * n + col] / d;
            if f == 0.0 {
                continue;
            }
            for j in (col + 1)..n {
                a[r * n + j] -= f * a[col * n + j];
            }
        }
    }
    (sign, log_abs)
}

/// Complex dense LU log-determinant `(log_abs, arg_phase)` with partial pivoting.
fn complex_lu_log_det(mat: &[C64], n: usize) -> (f64, f64) {
    let mut a = mat.to_vec();
    let mut log_abs = 0.0_f64;
    let mut phase = 0.0_f64;
    for col in 0..n {
        let mut piv = col;
        let mut max_v = a[col * n + col].abs();
        for row in (col + 1)..n {
            let v = a[row * n + col].abs();
            if v > max_v {
                max_v = v;
                piv = row;
            }
        }
        if max_v <= 1e-15 {
            return (f64::NEG_INFINITY, 0.0);
        }
        if piv != col {
            for j in col..n {
                a.swap(col * n + j, piv * n + j);
            }
            phase += PI;
        }
        let diag = a[col * n + col];
        log_abs += diag.abs().ln();
        phase += diag.im.atan2(diag.re);
        for row in (col + 1)..n {
            let f = a[row * n + col].div(diag);
            if f.re == 0.0 && f.im == 0.0 {
                continue;
            }
            let r_off = row * n;
            let c_off = col * n;
            for j in (col + 1)..n {
                a[r_off + j] = a[r_off + j].sub(f.mul(a[c_off + j]));
            }
        }
    }
    let wrapped = (phase + PI).rem_euclid(2.0 * PI) - PI;
    (log_abs, wrapped)
}

/// SIMD-friendly complex dense LU log-determinant and inverse `M^{-1}` (`n x n`) using split
/// `re`/`im` buffers and row-major forward/back substitution over all `n` RHS columns simultaneously.
fn complex_lu_log_det_and_inv(mat: &[C64], n: usize) -> (f64, f64, Vec<C64>) {
    let nn = n * n;
    let mut ar = vec![0.0_f64; nn];
    let mut ai = vec![0.0_f64; nn];
    for i in 0..nn {
        ar[i] = mat[i].re;
        ai[i] = mat[i].im;
    }
    let mut perm: Vec<usize> = (0..n).collect();
    let mut log_abs = 0.0_f64;
    let mut phase = 0.0_f64;
    for col in 0..n {
        let mut piv = col;
        let mut max_v2 = ar[col * n + col] * ar[col * n + col] + ai[col * n + col] * ai[col * n + col];
        for row in (col + 1)..n {
            let rr = ar[row * n + col];
            let ri = ai[row * n + col];
            let v2 = rr * rr + ri * ri;
            if v2 > max_v2 {
                max_v2 = v2;
                piv = row;
            }
        }
        assert!(max_v2 > 1e-30, "Singular complex matrix in LU inversion");
        if piv != col {
            perm.swap(col, piv);
            let c_off = col * n;
            let p_off = piv * n;
            for j in 0..n {
                ar.swap(c_off + j, p_off + j);
                ai.swap(c_off + j, p_off + j);
            }
            phase += PI;
        }
        let dr = ar[col * n + col];
        let di = ai[col * n + col];
        let d2 = dr * dr + di * di;
        log_abs += 0.5 * d2.ln();
        phase += di.atan2(dr);
        let idr = dr / d2;
        let idi = -di / d2;
        let c_off = col * n;
        for row in (col + 1)..n {
            let r_off = row * n;
            let rr = ar[r_off + col];
            let ri = ai[r_off + col];
            let fr = rr * idr - ri * idi;
            let fi = rr * idi + ri * idr;
            ar[r_off + col] = fr;
            ai[r_off + col] = fi;
            if fr == 0.0 && fi == 0.0 {
                continue;
            }
            let (c_ar, r_ar) = ar.split_at_mut(r_off);
            let (c_ai, r_ai) = ai.split_at_mut(r_off);
            let src_r = &c_ar[c_off..c_off + n];
            let src_i = &c_ai[c_off..c_off + n];
            let dst_r = &mut r_ar[..n];
            let dst_i = &mut r_ai[..n];
            for j in (col + 1)..n {
                let cr = src_r[j];
                let ci = src_i[j];
                dst_r[j] -= fr * cr - fi * ci;
                dst_i[j] -= fr * ci + fi * cr;
            }
        }
    }
    // Row-major forward and back substitution across all `n` RHS columns (100% contiguous SIMD inner loops!)
    let mut xr = vec![0.0_f64; nn];
    let mut xi = vec![0.0_f64; nn];
    for i in 0..n {
        xr[i * n + perm[i]] = 1.0;
    }
    for j in 0..n {
        for i in (j + 1)..n {
            let lr = ar[i * n + j];
            let li = ai[i * n + j];
            if lr == 0.0 && li == 0.0 {
                continue;
            }
            let (top_r, bot_r) = xr.split_at_mut(i * n);
            let (top_i, bot_i) = xi.split_at_mut(i * n);
            let src_r = &top_r[j * n..(j + 1) * n];
            let src_i = &top_i[j * n..(j + 1) * n];
            let dst_r = &mut bot_r[..n];
            let dst_i = &mut bot_i[..n];
            for k in 0..n {
                let sr = src_r[k];
                let si = src_i[k];
                dst_r[k] -= lr * sr - li * si;
                dst_i[k] -= lr * si + li * sr;
            }
        }
    }
    for j in (0..n).rev() {
        let dr = ar[j * n + j];
        let di = ai[j * n + j];
        let d2 = dr * dr + di * di;
        let idr = dr / d2;
        let idi = -di / d2;
        let j_off = j * n;
        for k in 0..n {
            let sr = xr[j_off + k];
            let si = xi[j_off + k];
            xr[j_off + k] = sr * idr - si * idi;
            xi[j_off + k] = sr * idi + si * idr;
        }
        for i in 0..j {
            let ur = ar[i * n + j];
            let ui = ai[i * n + j];
            if ur == 0.0 && ui == 0.0 {
                continue;
            }
            let (top_r, bot_r) = xr.split_at_mut(j_off);
            let (top_i, bot_i) = xi.split_at_mut(j_off);
            let dst_r = &mut top_r[i * n..(i + 1) * n];
            let dst_i = &mut top_i[i * n..(i + 1) * n];
            let src_r = &bot_r[..n];
            let src_i = &bot_i[..n];
            for k in 0..n {
                let sr = src_r[k];
                let si = src_i[k];
                dst_r[k] -= ur * sr - ui * si;
                dst_i[k] -= ur * si + ui * sr;
            }
        }
    }
    let mut inv = vec![C64::ZERO; nn];
    for i in 0..nn {
        inv[i] = C64::new(xr[i], xi[i]);
    }
    let wrapped = (phase + PI).rem_euclid(2.0 * PI) - PI;
    (log_abs, wrapped, inv)
}

// =================================================================================================
// 2. 4D D_4 LATTICE, DIRAC MATRICES, AND NON-ABELIAN WILSON-DIRAC KERNELS
// =================================================================================================

fn build_dirac_gammas_4d() -> [[[C64; 4]; 4]; 5] {
    let mut g = [[[C64::ZERO; 4]; 4]; 5];
    g[0][0][2] = C64::ONE;
    g[0][1][3] = C64::ONE;
    g[0][2][0] = C64::ONE;
    g[0][3][1] = C64::ONE;
    g[1][0][3] = C64::I;
    g[1][1][2] = C64::I;
    g[1][2][1] = C64::I.neg();
    g[1][3][0] = C64::I.neg();
    g[2][0][3] = C64::ONE;
    g[2][1][2] = C64::ONE.neg();
    g[2][2][1] = C64::ONE.neg();
    g[2][3][0] = C64::ONE;
    g[3][0][2] = C64::I;
    g[3][1][3] = C64::I.neg();
    g[3][2][0] = C64::I.neg();
    g[3][3][1] = C64::I;
    g[4][0][0] = C64::ONE;
    g[4][1][1] = C64::ONE;
    g[4][2][2] = C64::ONE.neg();
    g[4][3][3] = C64::ONE.neg();
    g
}

fn d4_roots() -> Vec<[i32; 4]> {
    let mut roots = Vec::with_capacity(24);
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            for &sa in &[-1, 1] {
                for &sb in &[-1, 1] {
                    let mut r = [0_i32; 4];
                    r[mu] = sa;
                    r[nu] = sb;
                    roots.push(r);
                }
            }
        }
    }
    roots
}

struct D4Torus {
    dims: [usize; 4],
    sites: Vec<[usize; 4]>,
    site_of: Vec<Option<usize>>,
}

impl D4Torus {
    fn new(dims: [usize; 4]) -> Self {
        let total = dims[0] * dims[1] * dims[2] * dims[3];
        let mut sites = Vec::with_capacity(total / 2);
        let mut site_of = vec![None; total];
        for x0 in 0..dims[0] {
            for x1 in 0..dims[1] {
                for x2 in 0..dims[2] {
                    for x3 in 0..dims[3] {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let idx = Self::ambient_idx(dims, [x0, x1, x2, x3]);
                            site_of[idx] = Some(sites.len());
                            sites.push([x0, x1, x2, x3]);
                        }
                    }
                }
            }
        }
        Self { dims, sites, site_of }
    }

    #[inline]
    fn ambient_idx(dims: [usize; 4], x: [usize; 4]) -> usize {
        ((x[0] * dims[1] + x[1]) * dims[2] + x[2]) * dims[3] + x[3]
    }

    #[inline]
    fn shift(&self, x: [usize; 4], mu: usize, step: i32) -> [usize; 4] {
        let mut y = x;
        let l = self.dims[mu] as i32;
        y[mu] = ((x[mu] as i32 + step).rem_euclid(l)) as usize;
        y
    }

    #[inline]
    fn shift_vec(&self, x: [usize; 4], e: [i32; 4]) -> [usize; 4] {
        let mut y = [0; 4];
        for mu in 0..4 {
            let l = self.dims[mu] as i32;
            y[mu] = ((x[mu] as i32 + e[mu]).rem_euclid(l)) as usize;
        }
        y
    }

    #[inline]
    fn site_index(&self, x: [usize; 4]) -> usize {
        self.site_of[Self::ambient_idx(self.dims, x)].expect("Coordinate must lie on D_4")
    }
}

#[inline]
fn u1_step(torus: &D4Torus, links: &[[C64; 4]], x: [usize; 4], mu: usize, step: i32) -> C64 {
    if step > 0 {
        links[D4Torus::ambient_idx(torus.dims, x)][mu]
    } else {
        let prev = torus.shift(x, mu, -1);
        links[D4Torus::ambient_idx(torus.dims, prev)][mu].conj()
    }
}

fn u1_d4_link(torus: &D4Torus, links: &[[C64; 4]], x: [usize; 4], e: [i32; 4]) -> C64 {
    let mut dirs = [0_usize; 2];
    let mut steps = [0_i32; 2];
    let mut c = 0;
    for mu in 0..4 {
        if e[mu] != 0 {
            dirs[c] = mu;
            steps[c] = e[mu];
            c += 1;
        }
    }
    let x_a = torus.shift(x, dirs[0], steps[0]);
    let p1 = u1_step(torus, links, x, dirs[0], steps[0])
        .mul(u1_step(torus, links, x_a, dirs[1], steps[1]));
    let x_b = torus.shift(x, dirs[1], steps[1]);
    let p2 = u1_step(torus, links, x, dirs[1], steps[1])
        .mul(u1_step(torus, links, x_b, dirs[0], steps[0]));
    let sum = p1.add(p2);
    let n = sum.abs();
    assert!(n > 1e-12, "Degenerate U(1) diagonal link");
    sum.scale(1.0 / n)
}

#[inline]
fn su2_step(torus: &D4Torus, links: &[[Quat; 4]], x: [usize; 4], mu: usize, step: i32) -> Quat {
    if step > 0 {
        links[D4Torus::ambient_idx(torus.dims, x)][mu]
    } else {
        let prev = torus.shift(x, mu, -1);
        links[D4Torus::ambient_idx(torus.dims, prev)][mu].conj()
    }
}

fn su2_d4_link_with_norm(torus: &D4Torus, links: &[[Quat; 4]], x: [usize; 4], e: [i32; 4]) -> (Quat, f64) {
    let mut dirs = [0_usize; 2];
    let mut steps = [0_i32; 2];
    let mut c = 0;
    for mu in 0..4 {
        if e[mu] != 0 {
            dirs[c] = mu;
            steps[c] = e[mu];
            c += 1;
        }
    }
    let x_a = torus.shift(x, dirs[0], steps[0]);
    let p1 = su2_step(torus, links, x, dirs[0], steps[0])
        .mul(su2_step(torus, links, x_a, dirs[1], steps[1]));
    let x_b = torus.shift(x, dirs[1], steps[1]);
    let p2 = su2_step(torus, links, x, dirs[1], steps[1])
        .mul(su2_step(torus, links, x_b, dirs[0], steps[0]));
    let sum = p1.add(p2);
    let norm = (sum.a0 * sum.a0 + sum.a1 * sum.a1 + sum.a2 * sum.a2 + sum.a3 * sum.a3).sqrt();
    assert!(norm > 1e-12, "Degenerate SU(2) diagonal link sum ||p1 + p2|| = {norm}");
    let u = Quat {
        a0: sum.a0 / norm,
        a1: sum.a1 / norm,
        a2: sum.a2 / norm,
        a3: sum.a3 / norm,
    };
    (u, norm)
}

fn su2_d4_link(torus: &D4Torus, links: &[[Quat; 4]], x: [usize; 4], e: [i32; 4]) -> Quat {
    su2_d4_link_with_norm(torus, links, x, e).0
}

fn min_su2_d4_link_sum_norm(torus: &D4Torus, links: &[[Quat; 4]]) -> f64 {
    let roots = d4_roots();
    let mut min_n = f64::INFINITY;
    for &x in &torus.sites {
        for &e in &roots {
            let (_, n) = su2_d4_link_with_norm(torus, links, x, e);
            min_n = min_n.min(n);
        }
    }
    min_n
}

#[inline]
fn su3_step(torus: &D4Torus, links: &[[Mat3; 4]], x: [usize; 4], mu: usize, step: i32) -> Mat3 {
    if step > 0 {
        links[D4Torus::ambient_idx(torus.dims, x)][mu]
    } else {
        let prev = torus.shift(x, mu, -1);
        mat3_dag(&links[D4Torus::ambient_idx(torus.dims, prev)][mu])
    }
}

fn su3_d4_link(torus: &D4Torus, links: &[[Mat3; 4]], x: [usize; 4], e: [i32; 4]) -> Mat3 {
    let mut dirs = [0_usize; 2];
    let mut steps = [0_i32; 2];
    let mut c = 0;
    for mu in 0..4 {
        if e[mu] != 0 {
            dirs[c] = mu;
            steps[c] = e[mu];
            c += 1;
        }
    }
    let x_a = torus.shift(x, dirs[0], steps[0]);
    let p1 = mat3_mul(
        &su3_step(torus, links, x, dirs[0], steps[0]),
        &su3_step(torus, links, x_a, dirs[1], steps[1]),
    );
    let x_b = torus.shift(x, dirs[1], steps[1]);
    let p2 = mat3_mul(
        &su3_step(torus, links, x, dirs[1], steps[1]),
        &su3_step(torus, links, x_b, dirs[0], steps[0]),
    );
    let mut avg = mat3_add(&p1, &p2);
    for i in 0..3 {
        for j in 0..3 {
            avg[i][j] = avg[i][j].scale(0.5);
        }
    }
    mat3_polar_su3(&avg)
}

/// Build 4D `D_4` `H_W(U)` for `U(1)` (`dim = 4 * ns`).
fn build_d4_hw_u1(
    torus: &D4Torus,
    links: &[[C64; 4]],
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
) -> Vec<C64> {
    let ns = torus.sites.len();
    let n = 4 * ns;
    let roots = d4_roots();
    let mut dw = vec![C64::ZERO; n * n];
    let diag_val = 2.0 * r_wilson - m0;
    for i in 0..n {
        dw[i * n + i] = C64::new(diag_val, 0.0);
    }
    for (sx, &x) in torus.sites.iter().enumerate() {
        for &e in &roots {
            let y = torus.shift_vec(x, e);
            let sy = torus.site_index(y);
            let u = u1_d4_link(torus, links, x, e);
            for a in 0..4 {
                for b in 0..4 {
                    let mut g_dot_e = C64::ZERO;
                    for mu in 0..4 {
                        if e[mu] != 0 {
                            g_dot_e = g_dot_e.add(gammas[mu][a][b].scale(e[mu] as f64));
                        }
                    }
                    let w_ab = if a == b { g_dot_e.sub(C64::new(r_wilson, 0.0)) } else { g_dot_e };
                    if w_ab.re == 0.0 && w_ab.im == 0.0 {
                        continue;
                    }
                    let val = w_ab.mul(u).scale(1.0 / 12.0);
                    dw[(4 * sx + a) * n + (4 * sy + b)] =
                        dw[(4 * sx + a) * n + (4 * sy + b)].add(val);
                }
            }
        }
    }
    let mut hw = vec![C64::ZERO; n * n];
    for s in 0..ns {
        for a in 0..4 {
            let g5_sign = if a < 2 { 1.0 } else { -1.0 };
            let row = 4 * s + a;
            for col in 0..n {
                hw[row * n + col] = dw[row * n + col].scale(g5_sign);
            }
        }
    }
    hw
}

/// Build 4D `D_4` `H_W(U)` for coupled `SU(2) x U(1)` links (`U_su2 * u1_phase`, `dim = 8 * ns`)
/// with optional antiperiodic fermion boundary condition along Euclidean direction `antiperiodic_dir`.
fn build_d4_hw_su2_u1_bc(
    torus: &D4Torus,
    su2_links: &[[Quat; 4]],
    u1_links: Option<&[[C64; 4]]>,
    antiperiodic_dir: Option<usize>,
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
) -> Vec<C64> {
    let ns = torus.sites.len();
    let n = 8 * ns;
    let roots = d4_roots();
    let mut dw = vec![C64::ZERO; n * n];
    let diag_val = 2.0 * r_wilson - m0;
    for i in 0..n {
        dw[i * n + i] = C64::new(diag_val, 0.0);
    }
    for (sx, &x) in torus.sites.iter().enumerate() {
        for &e in &roots {
            let y = torus.shift_vec(x, e);
            let sy = torus.site_index(y);
            let bc_sign = match antiperiodic_dir {
                Some(mu_ap) => {
                    let next = (x[mu_ap] as i32) + e[mu_ap];
                    if next < 0 || next >= (torus.dims[mu_ap] as i32) { -1.0 } else { 1.0 }
                }
                None => 1.0,
            };
            let u2 = su2_d4_link(torus, su2_links, x, e).to_mat2();
            let ph = match u1_links {
                Some(ul) => u1_d4_link(torus, ul, x, e).scale(bc_sign),
                None => C64::new(bc_sign, 0.0),
            };
            let u = [
                [u2[0][0].mul(ph), u2[0][1].mul(ph)],
                [u2[1][0].mul(ph), u2[1][1].mul(ph)],
            ];
            for a in 0..4 {
                for b in 0..4 {
                    let mut g_dot_e = C64::ZERO;
                    for mu in 0..4 {
                        if e[mu] != 0 {
                            g_dot_e = g_dot_e.add(gammas[mu][a][b].scale(e[mu] as f64));
                        }
                    }
                    let w_ab = if a == b { g_dot_e.sub(C64::new(r_wilson, 0.0)) } else { g_dot_e };
                    if w_ab.re == 0.0 && w_ab.im == 0.0 {
                        continue;
                    }
                    for ca in 0..2 {
                        for cb in 0..2 {
                            let val = w_ab.mul(u[ca][cb]).scale(1.0 / 12.0);
                            let row = 8 * sx + 2 * a + ca;
                            let col = 8 * sy + 2 * b + cb;
                            dw[row * n + col] = dw[row * n + col].add(val);
                        }
                    }
                }
            }
        }
    }
    let mut hw = vec![C64::ZERO; n * n];
    for s in 0..ns {
        for a in 0..4 {
            let g5_sign = if a < 2 { 1.0 } else { -1.0 };
            for ca in 0..2 {
                let row = 8 * s + 2 * a + ca;
                for col in 0..n {
                    hw[row * n + col] = dw[row * n + col].scale(g5_sign);
                }
            }
        }
    }
    hw
}

fn build_d4_hw_su2_u1(
    torus: &D4Torus,
    su2_links: &[[Quat; 4]],
    u1_links: Option<&[[C64; 4]]>,
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
) -> Vec<C64> {
    build_d4_hw_su2_u1_bc(torus, su2_links, u1_links, None, r_wilson, m0, gammas)
}

/// Build 4D `D_4` `H_W(U)` for `SU(3)_C x U(1)_Y` fundamental `3` or antifundamental `3bar` (`dim = 12 * ns`).
fn build_d4_hw_su3_u1(
    torus: &D4Torus,
    su3_links: &[[Mat3; 4]],
    u1_links: Option<&[[C64; 4]]>,
    antifund: bool,
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
) -> Vec<C64> {
    let ns = torus.sites.len();
    let n = 12 * ns;
    let roots = d4_roots();
    let mut dw = vec![C64::ZERO; n * n];
    let diag_val = 2.0 * r_wilson - m0;
    for i in 0..n {
        dw[i * n + i] = C64::new(diag_val, 0.0);
    }
    for (sx, &x) in torus.sites.iter().enumerate() {
        for &e in &roots {
            let y = torus.shift_vec(x, e);
            let sy = torus.site_index(y);
            let u_raw = su3_d4_link(torus, su3_links, x, e);
            let u_c = if antifund { mat3_conj(&u_raw) } else { u_raw };
            let ph = match u1_links {
                Some(ul) => u1_d4_link(torus, ul, x, e),
                None => C64::ONE,
            };
            let mut u = u_c;
            for ca in 0..3 {
                for cb in 0..3 {
                    u[ca][cb] = u_c[ca][cb].mul(ph);
                }
            }
            for a in 0..4 {
                for b in 0..4 {
                    let mut g_dot_e = C64::ZERO;
                    for mu in 0..4 {
                        if e[mu] != 0 {
                            g_dot_e = g_dot_e.add(gammas[mu][a][b].scale(e[mu] as f64));
                        }
                    }
                    let w_ab = if a == b { g_dot_e.sub(C64::new(r_wilson, 0.0)) } else { g_dot_e };
                    if w_ab.re == 0.0 && w_ab.im == 0.0 {
                        continue;
                    }
                    for ca in 0..3 {
                        for cb in 0..3 {
                            let val = w_ab.mul(u[ca][cb]).scale(1.0 / 12.0);
                            let row = 12 * sx + 3 * a + ca;
                            let col = 12 * sy + 3 * b + cb;
                            dw[row * n + col] = dw[row * n + col].add(val);
                        }
                    }
                }
            }
        }
    }
    let mut hw = vec![C64::ZERO; n * n];
    for s in 0..ns {
        for a in 0..4 {
            let g5_sign = if a < 2 { 1.0 } else { -1.0 };
            for ca in 0..3 {
                let row = 12 * s + 3 * a + ca;
                for col in 0..n {
                    hw[row * n + col] = dw[row * n + col].scale(g5_sign);
                }
            }
        }
    }
    hw
}

fn build_d4_hw_su3(
    torus: &D4Torus,
    su3_links: &[[Mat3; 4]],
    antifund: bool,
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
) -> Vec<C64> {
    build_d4_hw_su3_u1(torus, su3_links, None, antifund, r_wilson, m0, gammas)
}

// =================================================================================================
// 3. PART 1: NON-ABELIAN SU(3)_C x SU(2)_L x U(1)_Y LUSCHER CURVATURE & WESS-ZUMINO 3-CUBE
// =================================================================================================

fn overlap_projector_and_deriv(
    eigs: &[f64],
    vecs: &[C64],
    d_hw: &[C64],
    n: usize,
    chirality: i32,
) -> (Vec<C64>, Vec<C64>) {
    let mut p = vec![C64::ZERO; n * n];
    for k in 0..n {
        let keep = if chirality > 0 { eigs[k] < 0.0 } else { eigs[k] > 0.0 };
        if !keep {
            continue;
        }
        let vk = &vecs[k * n..(k + 1) * n];
        for i in 0..n {
            let vi = vk[i];
            for j in 0..n {
                p[i * n + j] = p[i * n + j].add(vi.mul(vk[j].conj()));
            }
        }
    }
    let mut tmp = vec![C64::ZERO; n * n];
    for k in 0..n {
        let vk = &vecs[k * n..(k + 1) * n];
        for i in 0..n {
            let mut s = C64::ZERO;
            let row = &d_hw[i * n..(i + 1) * n];
            for l in 0..n {
                s = s.add(row[l].mul(vk[l]));
            }
            tmp[i * n + k] = s;
        }
    }
    let sign_pref = if chirality > 0 { -1.0 } else { 1.0 };
    let mut dm_eig = vec![C64::ZERO; n * n];
    for j in 0..n {
        let vj = &vecs[j * n..(j + 1) * n];
        for k in 0..n {
            if (eigs[j] > 0.0) == (eigs[k] > 0.0) {
                continue;
            }
            let mut mjk = C64::ZERO;
            for i in 0..n {
                mjk = mjk.add(vj[i].conj().mul(tmp[i * n + k]));
            }
            let denom = eigs[j].abs() + eigs[k].abs();
            dm_eig[j * n + k] = mjk.scale(sign_pref / denom);
        }
    }
    let mut v_dm = vec![C64::ZERO; n * n];
    for i in 0..n {
        for k in 0..n {
            let mut s = C64::ZERO;
            for j in 0..n {
                let djk = dm_eig[j * n + k];
                if djk.re == 0.0 && djk.im == 0.0 {
                    continue;
                }
                s = s.add(vecs[j * n + i].mul(djk));
            }
            v_dm[i * n + k] = s;
        }
    }
    let mut dp = vec![C64::ZERO; n * n];
    for i in 0..n {
        for l in 0..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                s = s.add(v_dm[i * n + k].mul(vecs[k * n + l].conj()));
            }
            dp[i * n + l] = s;
        }
    }
    (p, dp)
}

fn luscher_berry_curvature(p: &[C64], ds_p: &[C64], dt_p: &[C64], n: usize) -> (f64, f64) {
    let ab = cmat_mul(ds_p, dt_p, n);
    let ba = cmat_mul(dt_p, ds_p, n);
    let mut tr = C64::ZERO;
    for i in 0..n {
        for j in 0..n {
            let comm_ji = ab[j * n + i].sub(ba[j * n + i]);
            tr = tr.add(p[i * n + j].mul(comm_ji));
        }
    }
    (-tr.im, tr.re)
}

/// Gauge-orbit derivative `d_s P = i [G_gen, P]` for a Hermitian block-diagonal site generator `G_gen`.
fn gauge_orbit_deriv_matrix(p: &[C64], gen: &[C64], n: usize) -> Vec<C64> {
    let gp = cmat_mul(gen, p, n);
    let pg = cmat_mul(p, gen, n);
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..(n * n) {
        let c = gp[i].sub(pg[i]);
        out[i] = C64::new(-c.im, c.re);
    }
    out
}

fn extract_chiral_basis(eigs: &[f64], vecs: &[C64], n: usize, chirality: i32) -> (Vec<C64>, usize) {
    let mut cols = Vec::new();
    let mut k = 0;
    for j in 0..n {
        let keep = if chirality > 0 { eigs[j] < 0.0 } else { eigs[j] > 0.0 };
        if keep {
            cols.extend_from_slice(&vecs[j * n..(j + 1) * n]);
            k += 1;
        }
    }
    (cols, k)
}

fn bargmann_plaquette_phase(
    v00: &[C64],
    v10: &[C64],
    v11: &[C64],
    v01: &[C64],
    n: usize,
    k: usize,
) -> f64 {
    let overlap = |va: &[C64], vb: &[C64]| -> Vec<C64> {
        let mut m = vec![C64::ZERO; k * k];
        for a in 0..k {
            let col_a = &va[a * n..(a + 1) * n];
            for b in 0..k {
                let col_b = &vb[b * n..(b + 1) * n];
                let mut s = C64::ZERO;
                for i in 0..n {
                    s = s.add(col_a[i].conj().mul(col_b[i]));
                }
                m[a * k + b] = s;
            }
        }
        m
    };
    let m0 = overlap(v00, v10);
    let m1 = overlap(v10, v11);
    let m2 = overlap(v11, v01);
    let m3 = overlap(v01, v00);
    let p01 = cmat_mul(&m0, &m1, k);
    let p23 = cmat_mul(&m2, &m3, k);
    let loop_mat = cmat_mul(&p01, &p23, k);
    let (_, phase) = complex_lu_log_det(&loop_mat, k);
    phase
}

#[derive(Clone, Debug)]
struct NonAbelianLuscherChannel {
    label: String,
    channel: String,
    gauge_group: String,
    expected_anomaly_free: bool,
    algebraic_anomaly_sum: i64,
    berry_curvature_re: f64,
    berry_curvature_im: f64,
    anomaly_cocycle_re: f64,
    bargmann_plaquette_curv: f64,
    bargmann_rel_err: f64,
    max_commutator_norm: f64,
}

#[derive(Clone, Debug)]
struct WessZuminoCubeReport {
    delta: f64,
    min_hw_gap_over_8_corners: f64,
    max_commutator_norm: f64,
    face_phases: [f64; 6],
    max_abs_face_phase: f64,
    discrete_cube_chern_number: i64,
    discrete_bianchi_raw_sum: f64,
    discrete_bianchi_residual: f64,
    diff_d_s_f_tu: f64,
    diff_d_t_f_us: f64,
    diff_d_u_f_st: f64,
    diff_bianchi_sum: f64,
    diff_bianchi_suppression: f64,
}

/// Build genuinely non-commuting `SU(2)_L` links for Channel 1A (`SU(2)_L^2 U(1)_Y`) and report
/// `max_{x, mu<nu} ||[U_mu(x), U_nu(x)]||_F`.
fn build_nonabelian_su2_bg_links(
    torus: &D4Torus,
    eps_bg: f64,
    b_twist: f64,
    t_var: f64,
) -> (Vec<[Quat; 4]>, f64) {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut links = vec![[Quat::ID; 4]; total];
    let mut max_comm = 0.0_f64;
    for x0 in 0..torus.dims[0] {
        let th0 = 2.0 * PI * (x0 as f64) / (torus.dims[0] as f64);
        let sin0 = th0.sin();
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                let th2 = 2.0 * PI * (x2 as f64) / (torus.dims[2] as f64);
                let cos2 = th2.cos();
                let sin2 = th2.sin();
                for x3 in 0..torus.dims[3] {
                    let idx = D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3]);
                    // Non-commuting SU(2) links:
                    // dir 0: along sigma_2, dir 1: variation t along sigma_1,
                    // dir 2: along sigma_3, dir 3: background eps along sigma_1
                    let u0 = Quat::from_exp([0.0, 0.5 * b_twist * cos2, 0.0]);
                    let u1 = Quat::from_exp([0.5 * t_var * sin0, 0.0, 0.0]);
                    let u2 = Quat::from_exp([0.0, 0.0, 0.5 * b_twist * sin0]);
                    let u3 = Quat::from_exp([0.5 * eps_bg * sin2, 0.0, 0.0]);
                    links[idx] = [u0, u1, u2, u3];
                    let mats = [u0.to_mat2(), u1.to_mat2(), u2.to_mat2(), u3.to_mat2()];
                    for mu in 0..4 {
                        for nu in (mu + 1)..4 {
                            let comm = mat2_sub(mat2_mul(mats[mu], mats[nu]), mat2_mul(mats[nu], mats[mu]));
                            max_comm = max_comm.max(mat2_frob(comm));
                        }
                    }
                }
            }
        }
    }
    (links, max_comm)
}

/// Build `U(1)_Y` pure gauge-orbit links `g_s(x) g_s(x+mu)^dag` with `alpha(x) = cos(th0) cos(th2)`.
fn build_u1_orbit_links(torus: &D4Torus, y_charge: f64, s_val: f64, t_y: f64, eps_y: f64) -> Vec<[C64; 4]> {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut links = vec![[C64::ONE; 4]; total];
    for x0 in 0..torus.dims[0] {
        let th0 = 2.0 * PI * (x0 as f64) / (torus.dims[0] as f64);
        let c0 = th0.cos();
        let c0p = (2.0 * PI * (((x0 + 1) % torus.dims[0]) as f64) / (torus.dims[0] as f64)).cos();
        let sin0 = th0.sin();
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                let th2 = 2.0 * PI * (x2 as f64) / (torus.dims[2] as f64);
                let c2 = th2.cos();
                let c2p = (2.0 * PI * (((x2 + 1) % torus.dims[2]) as f64) / (torus.dims[2] as f64)).cos();
                let sin2 = th2.sin();
                let a_x = c0 * c2;
                let a_0p = c0p * c2;
                let a_2p = c0 * c2p;
                for x3 in 0..torus.dims[3] {
                    let idx = D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3]);
                    links[idx] = [
                        C64::cis(y_charge * s_val * (a_x - a_0p)),
                        C64::cis(y_charge * t_y * sin0),
                        C64::cis(y_charge * s_val * (a_x - a_2p)),
                        C64::cis(y_charge * eps_y * sin2),
                    ];
                }
            }
        }
    }
    links
}

/// Evaluate Part 1A: Mixed `SU(2)_L^2 U(1)_Y` anomaly live on genuinely non-commuting `SU(2)` 4D `D_4`.
fn run_part1a_su2_sq_u1y(
    torus: &D4Torus,
    gammas: &[[[C64; 4]; 4]; 5],
) -> (Vec<NonAbelianLuscherChannel>, f64, f64) {
    let ns = torus.sites.len();
    let n = 8 * ns;
    let eps_bg = 0.25;
    let b_twist = 0.30;
    let (su2_bg, max_comm) = build_nonabelian_su2_bg_links(torus, eps_bg, b_twist, 0.0);
    let hw = build_d4_hw_su2_u1(torus, &su2_bg, None, 1.0, 1.0, gammas);
    // 4th-order central derivative dH_W / dt at t = 0
    let h_t = 1e-3;
    let hw_p1 = build_d4_hw_su2_u1(torus, &build_nonabelian_su2_bg_links(torus, eps_bg, b_twist, h_t).0, None, 1.0, 1.0, gammas);
    let hw_m1 = build_d4_hw_su2_u1(torus, &build_nonabelian_su2_bg_links(torus, eps_bg, b_twist, -h_t).0, None, 1.0, 1.0, gammas);
    let hw_p2 = build_d4_hw_su2_u1(torus, &build_nonabelian_su2_bg_links(torus, eps_bg, b_twist, 0.5 * h_t).0, None, 1.0, 1.0, gammas);
    let hw_m2 = build_d4_hw_su2_u1(torus, &build_nonabelian_su2_bg_links(torus, eps_bg, b_twist, -0.5 * h_t).0, None, 1.0, 1.0, gammas);
    let mut d_hw_dt = vec![C64::ZERO; n * n];
    for i in 0..(n * n) {
        let d1 = hw_p1[i].sub(hw_m1[i]).scale(0.5 / h_t);
        let d2 = hw_p2[i].sub(hw_m2[i]).scale(1.0 / h_t);
        d_hw_dt[i] = d2.scale(4.0 / 3.0).sub(d1.scale(1.0 / 3.0));
    }
    let (eigs, vecs) = hermitian_jacobi(&hw, n);
    let (p, dt_p) = overlap_projector_and_deriv(&eigs, &vecs, &d_hw_dt, n, 1);

    // Site-diagonal U(1)_Y gauge generator alpha(x) I_8
    let mut gen_y1 = vec![C64::ZERO; n * n];
    for (sx, &x) in torus.sites.iter().enumerate() {
        let a_val = (2.0 * PI * (x[0] as f64) / (torus.dims[0] as f64)).cos()
            * (2.0 * PI * (x[2] as f64) / (torus.dims[2] as f64)).cos();
        for j in 0..8 {
            let idx = 8 * sx + j;
            gen_y1[idx * n + idx] = C64::new(a_val, 0.0);
        }
    }
    let ds_p_unit = gauge_orbit_deriv_matrix(&p, &gen_y1, n);
    let (f_unit_re, f_unit_im) = luscher_berry_curvature(&p, &ds_p_unit, &dt_p, n);

    // Closed-plaquette Bargmann phase for Y = +1 doublet around [0, delta]^2
    let delta = 1e-3;
    let hw10 = build_d4_hw_su2_u1(torus, &su2_bg, Some(&build_u1_orbit_links(torus, 1.0, delta, 0.0, 0.0)), 1.0, 1.0, gammas);
    let su2_01 = build_nonabelian_su2_bg_links(torus, eps_bg, b_twist, delta).0;
    let hw11 = build_d4_hw_su2_u1(torus, &su2_01, Some(&build_u1_orbit_links(torus, 1.0, delta, 0.0, 0.0)), 1.0, 1.0, gammas);
    let hw01 = build_d4_hw_su2_u1(torus, &su2_01, None, 1.0, 1.0, gammas);
    let (e10, v10) = hermitian_jacobi(&hw10, n);
    let (e11, v11) = hermitian_jacobi(&hw11, n);
    let (e01, v01) = hermitian_jacobi(&hw01, n);
    let (b00, k0) = extract_chiral_basis(&eigs, &vecs, n, 1);
    let (b10, k1) = extract_chiral_basis(&e10, &v10, n, 1);
    let (b11, k2) = extract_chiral_basis(&e11, &v11, n, 1);
    let (b01, k3) = extract_chiral_basis(&e01, &v01, n, 1);
    assert!(k0 == k1 && k1 == k2 && k2 == k3);
    let barg_unit = -bargmann_plaquette_phase(&b00, &b10, &b11, &b01, n, k0) / (delta * delta);
    let barg_err_unit = (barg_unit - f_unit_re).abs() / f_unit_re.abs().max(1e-15);

    // Also compute Bargmann directly for Y = +1/6 (Q_L) and Y = -1/2 (L_L) to avoid relying on linearity!
    let eval_doublet_barg = |y_val: f64| -> f64 {
        let h10 = build_d4_hw_su2_u1(torus, &su2_bg, Some(&build_u1_orbit_links(torus, y_val, delta, 0.0, 0.0)), 1.0, 1.0, gammas);
        let h11 = build_d4_hw_su2_u1(torus, &su2_01, Some(&build_u1_orbit_links(torus, y_val, delta, 0.0, 0.0)), 1.0, 1.0, gammas);
        let (ea, va) = hermitian_jacobi(&h10, n);
        let (eb, vb) = hermitian_jacobi(&h11, n);
        let (ba, ka) = extract_chiral_basis(&ea, &va, n, 1);
        let (bb, kb) = extract_chiral_basis(&eb, &vb, n, 1);
        assert!(ka == k0 && kb == k0);
        -bargmann_plaquette_phase(&b00, &ba, &bb, &b01, n, k0) / (delta * delta)
    };
    let barg_ql = eval_doublet_barg(1.0 / 6.0);
    let barg_ll = eval_doublet_barg(-0.5);

    // Note: SU(2) singlets experience trivial SU(2) links (d_t P = 0 -> F_st = 0 identically).
    let f_ql_re = (1.0 / 6.0) * f_unit_re;
    let f_ll_re = (-0.5) * f_unit_re;
    let sm16_re = 3.0 * f_ql_re + 1.0 * f_ll_re;
    let sm16_im = 3.0 * (1.0 / 6.0) * f_unit_im + (-0.5) * f_unit_im;
    let sm16_barg = 3.0 * barg_ql + 1.0 * barg_ll;

    let quark_re = 3.0 * f_ql_re;
    let quark_barg = 3.0 * barg_ql;
    let lepton_re = f_ll_re;
    let lepton_barg = barg_ll;

    let rows = vec![
        NonAbelianLuscherChannel {
            label: "sm16_su2_sq_u1y".to_string(),
            channel: "SU(2)_L^2 U(1)_Y".to_string(),
            gauge_group: "SU(2)_L x U(1)_Y".to_string(),
            expected_anomaly_free: true,
            algebraic_anomaly_sum: 0,
            berry_curvature_re: sm16_re,
            berry_curvature_im: sm16_im,
            anomaly_cocycle_re: sm16_re,
            bargmann_plaquette_curv: sm16_barg,
            bargmann_rel_err: (sm16_barg - sm16_re).abs(),
            max_commutator_norm: max_comm,
        },
        NonAbelianLuscherChannel {
            label: "quark_only_su2_sq_u1y".to_string(),
            channel: "SU(2)_L^2 U(1)_Y".to_string(),
            gauge_group: "SU(2)_L x U(1)_Y".to_string(),
            expected_anomaly_free: false,
            algebraic_anomaly_sum: 3, // 3 * (6Y = 1)
            berry_curvature_re: quark_re,
            berry_curvature_im: 0.5 * f_unit_im,
            anomaly_cocycle_re: quark_re,
            bargmann_plaquette_curv: quark_barg,
            bargmann_rel_err: (quark_barg - quark_re).abs() / quark_re.abs().max(1e-15),
            max_commutator_norm: max_comm,
        },
        NonAbelianLuscherChannel {
            label: "lepton_only_su2_sq_u1y".to_string(),
            channel: "SU(2)_L^2 U(1)_Y".to_string(),
            gauge_group: "SU(2)_L x U(1)_Y".to_string(),
            expected_anomaly_free: false,
            algebraic_anomaly_sum: -3, // 1 * (6Y = -3)
            berry_curvature_re: lepton_re,
            berry_curvature_im: -0.5 * f_unit_im,
            anomaly_cocycle_re: lepton_re,
            bargmann_plaquette_curv: lepton_barg,
            bargmann_rel_err: (lepton_barg - lepton_re).abs() / lepton_re.abs().max(1e-15),
            max_commutator_norm: max_comm,
        },
        NonAbelianLuscherChannel {
            label: "single_doublet_y1_su2_sq_u1y".to_string(),
            channel: "SU(2)_L^2 U(1)_Y".to_string(),
            gauge_group: "SU(2)_L x U(1)_Y".to_string(),
            expected_anomaly_free: false,
            algebraic_anomaly_sum: 6,
            berry_curvature_re: f_unit_re,
            berry_curvature_im: f_unit_im,
            anomaly_cocycle_re: f_unit_re,
            bargmann_plaquette_curv: barg_unit,
            bargmann_rel_err: barg_err_unit,
            max_commutator_norm: max_comm,
        },
    ];
    (rows, max_comm, barg_err_unit)
}

/// Build genuinely non-commuting `SU(3)_C` links using Gell-Mann generators `lambda_1, lambda_4, lambda_5, lambda_8`.
fn build_nonabelian_su3_bg_links(
    torus: &D4Torus,
    eps_bg: f64,
    b_twist: f64,
    t_var: f64,
) -> (Vec<[Mat3; 4]>, f64) {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut links = vec![[mat3_id(); 4]; total];
    let mut max_comm = 0.0_f64;
    for x0 in 0..torus.dims[0] {
        let th0 = 2.0 * PI * (x0 as f64) / (torus.dims[0] as f64);
        let sin0 = th0.sin();
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                let th2 = 2.0 * PI * (x2 as f64) / (torus.dims[2] as f64);
                let cos2 = th2.cos();
                let sin2 = th2.sin();
                for x3 in 0..torus.dims[3] {
                    let idx = D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3]);
                    // dir 0: lambda_4, dir 1: variation t along lambda_1,
                    // dir 2: lambda_5, dir 3: background eps along lambda_1
                    let u0 = su3_from_gell_mann([0.0, 0.0, 0.0, b_twist * cos2, 0.0, 0.0, 0.0, 0.0]);
                    let u1 = su3_from_gell_mann([t_var * sin0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]);
                    let u2 = su3_from_gell_mann([0.0, 0.0, 0.0, 0.0, b_twist * sin0, 0.0, 0.0, 0.0]);
                    let u3 = su3_from_gell_mann([eps_bg * sin2, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]);
                    links[idx] = [u0, u1, u2, u3];
                    for mu in 0..4 {
                        for nu in (mu + 1)..4 {
                            let comm = mat3_sub(&mat3_mul(&links[idx][mu], &links[idx][nu]), &mat3_mul(&links[idx][nu], &links[idx][mu]));
                            max_comm = max_comm.max(mat3_frob(&comm));
                        }
                    }
                }
            }
        }
    }
    (links, max_comm)
}

/// Apply `SU(3)` `lambda_8 / 2` site gauge transformation `U_mu(x) -> g_8(x) U_mu(x) g_8(x+mu)^dag`
/// with `g_8(x) = exp(i s alpha(x) lambda_8 / 2)`.
fn gauge_transform_su3_l8(torus: &D4Torus, links: &[[Mat3; 4]], s_val: f64) -> Vec<[Mat3; 4]> {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut g_site = vec![mat3_id(); total];
    for x0 in 0..torus.dims[0] {
        let c0 = (2.0 * PI * (x0 as f64) / (torus.dims[0] as f64)).cos();
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                let c2 = (2.0 * PI * (x2 as f64) / (torus.dims[2] as f64)).cos();
                let a = c0 * c2;
                let g = su3_from_gell_mann([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, s_val * a]);
                for x3 in 0..torus.dims[3] {
                    g_site[D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3])] = g;
                }
            }
        }
    }
    let mut out = vec![[mat3_id(); 4]; total];
    for x0 in 0..torus.dims[0] {
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                for x3 in 0..torus.dims[3] {
                    let x = [x0, x1, x2, x3];
                    let idx = D4Torus::ambient_idx(torus.dims, x);
                    for mu in 0..4 {
                        let y = torus.shift(x, mu, 1);
                        let y_idx = D4Torus::ambient_idx(torus.dims, y);
                        let g_y_dag = mat3_dag(&g_site[y_idx]);
                        out[idx][mu] = mat3_mul(&mat3_mul(&g_site[idx], &links[idx][mu]), &g_y_dag);
                    }
                }
            }
        }
    }
    out
}

/// Apply `SU(2)` `sigma_1` site gauge transformation `U_mu(x) -> g(x) U_mu(x) g(x+mu)^dag`
/// with `g(x) = exp(i s alpha(x) sigma_1)`.
fn gauge_transform_su2_sigma1(torus: &D4Torus, links: &[[Quat; 4]], s_val: f64) -> Vec<[Quat; 4]> {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut g_site = vec![Quat::ID; total];
    for x0 in 0..torus.dims[0] {
        let c0 = (2.0 * PI * (x0 as f64) / (torus.dims[0] as f64)).cos();
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                let c2 = (2.0 * PI * (x2 as f64) / (torus.dims[2] as f64)).cos();
                let g = Quat::from_exp([s_val * c0 * c2, 0.0, 0.0]);
                for x3 in 0..torus.dims[3] {
                    g_site[D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3])] = g;
                }
            }
        }
    }
    let mut out = vec![[Quat::ID; 4]; total];
    for x0 in 0..torus.dims[0] {
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                for x3 in 0..torus.dims[3] {
                    let x = [x0, x1, x2, x3];
                    let idx = D4Torus::ambient_idx(torus.dims, x);
                    for mu in 0..4 {
                        let y = torus.shift(x, mu, 1);
                        let y_idx = D4Torus::ambient_idx(torus.dims, y);
                        out[idx][mu] = g_site[idx].mul(links[idx][mu]).mul(g_site[y_idx].conj()).normalize();
                    }
                }
            }
        }
    }
    out
}

/// Evaluate Part 1B: Live 4D `D_4` `SU(3)_C^2 U(1)_Y` AND pure `SU(3)_C^3` anomaly cancellation
/// across live fundamental `3` and antifundamental `3bar` (`dim = 384`), cross-checked against
/// genuine 4-corner Bargmann plaquette phases.
fn run_part1b_su3_channels(
    torus: &D4Torus,
    gammas: &[[[C64; 4]; 4]; 5],
) -> (Vec<NonAbelianLuscherChannel>, f64) {
    let ns = torus.sites.len();
    let n = 12 * ns;
    let eps_bg = 0.25;
    let b_twist = 0.40;
    let (su3_bg, max_comm) = build_nonabelian_su3_bg_links(torus, eps_bg, b_twist, 0.0);
    let h_t = 1e-3;
    let delta = 1e-3;
    let su3_p1 = build_nonabelian_su3_bg_links(torus, eps_bg, b_twist, h_t).0;
    let su3_m1 = build_nonabelian_su3_bg_links(torus, eps_bg, b_twist, -h_t).0;
    let su3_01 = build_nonabelian_su3_bg_links(torus, eps_bg, b_twist, delta).0;
    let su3_bg_g8 = gauge_transform_su3_l8(torus, &su3_bg, delta);
    let su3_01_g8 = gauge_transform_su3_l8(torus, &su3_01, delta);

    let eval_rep = |antifund: bool, y_list: &[f64]| -> (f64, f64, f64, f64, Vec<f64>, f64) {
        let hw = build_d4_hw_su3(torus, &su3_bg, antifund, 1.0, 1.0, gammas);
        let hwp = build_d4_hw_su3(torus, &su3_p1, antifund, 1.0, 1.0, gammas);
        let hwm = build_d4_hw_su3(torus, &su3_m1, antifund, 1.0, 1.0, gammas);
        let mut d_hw_dt = vec![C64::ZERO; n * n];
        for i in 0..(n * n) {
            d_hw_dt[i] = hwp[i].sub(hwm[i]).scale(0.5 / h_t);
        }
        let (eigs, vecs) = hermitian_jacobi(&hw, n);
        let (p, dt_p) = overlap_projector_and_deriv(&eigs, &vecs, &d_hw_dt, n, 1);

        // 1. Mixed SU(3)_C^2 U(1)_Y: U(1)_Y generator alpha(x) I_12
        let mut gen_y = vec![C64::ZERO; n * n];
        // 2. Pure SU(3)_C^3: lambda_8 / 2 generator alpha(x) * T^8 (for 3bar: -T^{8*} = -T^8)
        let mut gen_l8 = vec![C64::ZERO; n * n];
        let s3 = 3.0_f64.sqrt();
        let l8_diag = if antifund {
            [-0.5 / s3, -0.5 / s3, 1.0 / s3]
        } else {
            [0.5 / s3, 0.5 / s3, -1.0 / s3]
        };
        for (sx, &x) in torus.sites.iter().enumerate() {
            let a_val = (2.0 * PI * (x[0] as f64) / (torus.dims[0] as f64)).cos()
                * (2.0 * PI * (x[2] as f64) / (torus.dims[2] as f64)).cos();
            for sp in 0..4 {
                for c in 0..3 {
                    let idx = 12 * sx + 3 * sp + c;
                    gen_y[idx * n + idx] = C64::new(a_val, 0.0);
                    gen_l8[idx * n + idx] = C64::new(a_val * l8_diag[c], 0.0);
                }
            }
        }
        let ds_y = gauge_orbit_deriv_matrix(&p, &gen_y, n);
        let (fy_re, fy_im) = luscher_berry_curvature(&p, &ds_y, &dt_p, n);
        let ds_l8 = gauge_orbit_deriv_matrix(&p, &gen_l8, n);
        let (fc_re, fc_im) = luscher_berry_curvature(&p, &ds_l8, &dt_p, n);

        // Real 4-corner Bargmann plaquette phases on [0, delta]^2
        let (b00, k0) = extract_chiral_basis(&eigs, &vecs, n, 1);
        let hw01 = build_d4_hw_su3(torus, &su3_01, antifund, 1.0, 1.0, gammas);
        let (e01, v01) = hermitian_jacobi(&hw01, n);
        let (b01, k01) = extract_chiral_basis(&e01, &v01, n, 1);
        assert_eq!(k01, k0);

        // Mixed SU(3)_C^2 U(1)_Y 4-corner Bargmann plaquettes for each species hypercharge y_val
        let mut barg_ys = Vec::with_capacity(y_list.len());
        for &y_val in y_list {
            let u1_d = build_u1_orbit_links(torus, y_val, delta, 0.0, 0.0);
            let hw10 = build_d4_hw_su3_u1(torus, &su3_bg, Some(&u1_d), antifund, 1.0, 1.0, gammas);
            let hw11 = build_d4_hw_su3_u1(torus, &su3_01, Some(&u1_d), antifund, 1.0, 1.0, gammas);
            let (e10, v10) = hermitian_jacobi(&hw10, n);
            let (e11, v11) = hermitian_jacobi(&hw11, n);
            let (b10, k10) = extract_chiral_basis(&e10, &v10, n, 1);
            let (b11, k11) = extract_chiral_basis(&e11, &v11, n, 1);
            assert!(k10 == k0 && k11 == k0);
            barg_ys.push(-bargmann_plaquette_phase(&b00, &b10, &b11, &b01, n, k0) / (delta * delta));
        }

        // Pure SU(3)_C^3 4-corner Bargmann plaquette along g_8(s) = exp(i s alpha lambda_8 / 2)
        let hw10_c = build_d4_hw_su3(torus, &su3_bg_g8, antifund, 1.0, 1.0, gammas);
        let hw11_c = build_d4_hw_su3(torus, &su3_01_g8, antifund, 1.0, 1.0, gammas);
        let (e10_c, v10_c) = hermitian_jacobi(&hw10_c, n);
        let (e11_c, v11_c) = hermitian_jacobi(&hw11_c, n);
        let (b10_c, k10_c) = extract_chiral_basis(&e10_c, &v10_c, n, 1);
        let (b11_c, k11_c) = extract_chiral_basis(&e11_c, &v11_c, n, 1);
        assert!(k10_c == k0 && k11_c == k0);
        let barg_c = -bargmann_plaquette_phase(&b00, &b10_c, &b11_c, &b01, n, k0) / (delta * delta);

        (fy_re, fy_im, fc_re, fc_im, barg_ys, barg_c)
    };

    let (
        (f3_y_re, f3_y_im, f3_c_re, f3_c_im, b3_ys, b3_c),
        (f3b_y_re, f3b_y_im, f3b_c_re, f3b_c_im, b3b_ys, b3b_c),
    ) = thread::scope(|s| {
        let h1 = s.spawn(|| eval_rep(false, &[1.0 / 6.0]));
        let h2 = s.spawn(|| eval_rep(true, &[-2.0 / 3.0, 1.0 / 3.0]));
        (h1.join().unwrap(), h2.join().unwrap())
    });

    // SM16 mixed SU(3)_C^2 U(1)_Y:
    //   Q_L: 2 triplets of Y = +1/6
    //   u_R^c: 1 antitriplet of Y = -2/3
    //   d_R^c: 1 antitriplet of Y = +1/3
    let sm16_y_re = 2.0 * (1.0 / 6.0) * f3_y_re + (-2.0 / 3.0) * f3b_y_re + (1.0 / 3.0) * f3b_y_re;
    let sm16_y_im = 2.0 * (1.0 / 6.0) * f3_y_im + (-2.0 / 3.0) * f3b_y_im + (1.0 / 3.0) * f3b_y_im;
    let sm16_y_barg = 2.0 * b3_ys[0] + b3b_ys[0] + b3b_ys[1];
    let miss_dr_re = 2.0 * (1.0 / 6.0) * f3_y_re + (-2.0 / 3.0) * f3b_y_re;
    let miss_dr_im = 2.0 * (1.0 / 6.0) * f3_y_im + (-2.0 / 3.0) * f3b_y_im;
    let miss_dr_barg = 2.0 * b3_ys[0] + b3b_ys[0];

    // SM16 pure SU(3)_C^3:
    //   Q_L: 2 triplets (+2), u_R^c: 1 antitriplet (-1), d_R^c: 1 antitriplet (-1)
    let sm16_c_re = 2.0 * f3_c_re + 1.0 * f3b_c_re + 1.0 * f3b_c_re;
    let sm16_c_im = 2.0 * f3_c_im + 1.0 * f3b_c_im + 1.0 * f3b_c_im;
    let sm16_c_barg = 2.0 * b3_c + 2.0 * b3b_c;
    let ql_only_c_re = 2.0 * f3_c_re;
    let ql_only_c_im = 2.0 * f3_c_im;
    let ql_only_c_barg = 2.0 * b3_c;

    let rows = vec![
        NonAbelianLuscherChannel {
            label: "sm16_su3_sq_u1y".to_string(),
            channel: "SU(3)_C^2 U(1)_Y".to_string(),
            gauge_group: "SU(3)_C x U(1)_Y".to_string(),
            expected_anomaly_free: true,
            algebraic_anomaly_sum: 0,
            berry_curvature_re: sm16_y_re,
            berry_curvature_im: sm16_y_im,
            anomaly_cocycle_re: sm16_y_re,
            bargmann_plaquette_curv: sm16_y_barg,
            bargmann_rel_err: (sm16_y_barg - sm16_y_re).abs(),
            max_commutator_norm: max_comm,
        },
        NonAbelianLuscherChannel {
            label: "sm13_missing_dR_su3_sq_u1y".to_string(),
            channel: "SU(3)_C^2 U(1)_Y".to_string(),
            gauge_group: "SU(3)_C x U(1)_Y".to_string(),
            expected_anomaly_free: false,
            algebraic_anomaly_sum: -2,
            berry_curvature_re: miss_dr_re,
            berry_curvature_im: miss_dr_im,
            anomaly_cocycle_re: miss_dr_re,
            bargmann_plaquette_curv: miss_dr_barg,
            bargmann_rel_err: (miss_dr_barg - miss_dr_re).abs() / miss_dr_re.abs().max(1e-15),
            max_commutator_norm: max_comm,
        },
        NonAbelianLuscherChannel {
            label: "sm16_su3_cubic".to_string(),
            channel: "SU(3)_C^3".to_string(),
            gauge_group: "SU(3)_C".to_string(),
            expected_anomaly_free: true,
            algebraic_anomaly_sum: 0,
            berry_curvature_re: sm16_c_re,
            berry_curvature_im: sm16_c_im,
            anomaly_cocycle_re: sm16_c_re,
            bargmann_plaquette_curv: sm16_c_barg,
            bargmann_rel_err: (sm16_c_barg - sm16_c_re).abs(),
            max_commutator_norm: max_comm,
        },
        NonAbelianLuscherChannel {
            label: "quark_doublet_only_su3_cubic".to_string(),
            channel: "SU(3)_C^3".to_string(),
            gauge_group: "SU(3)_C".to_string(),
            expected_anomaly_free: false,
            algebraic_anomaly_sum: 2,
            berry_curvature_re: ql_only_c_re,
            berry_curvature_im: ql_only_c_im,
            anomaly_cocycle_re: ql_only_c_re,
            bargmann_plaquette_curv: ql_only_c_barg,
            bargmann_rel_err: (ql_only_c_barg - ql_only_c_re).abs() / ql_only_c_re.abs().max(1e-15),
            max_commutator_norm: max_comm,
        },
    ];
    (rows, max_comm)
}

/// Evaluate Part 1C: Simultaneous coupled non-Abelian `SU(2)_L x U(1)_Y` (both `U(1)_Y^3` and
/// `SU(2)_L^2 U(1)_Y` active simultaneously with nonzero non-Abelian transverse twist `b_twist = 4 eps`!)
/// anomaly cocycle `d F_{st} / d eps |_{eps=0}` and genuine 4-corner Bargmann plaquette cocycle.
fn run_part1c_combined_su2_u1y(
    torus: &D4Torus,
    gammas: &[[[C64; 4]; 4]; 5],
) -> Vec<NonAbelianLuscherChannel> {
    let b_ratio = 4.0;
    let delta_p = 2e-3;
    // Evaluate single species `(is_doublet, y)` differential curvature AND 4-corner Bargmann plaquette
    // curvature on coupled non-Abelian SU(2)_L x U(1)_Y (`b_twist = b_ratio * eps != 0`):
    let eval_f_and_barg = |is_doublet: bool, y: f64, eps: f64| -> (f64, f64, f64) {
        let ns = torus.sites.len();
        let h_t = 1e-3 / y.abs().max(1.0);
        if !is_doublet {
            if y == 0.0 {
                return (0.0, 0.0, 0.0);
            }
            let n = 4 * ns;
            let hw = build_d4_hw_u1(torus, &build_u1_orbit_links(torus, y, 0.0, 0.0, eps), 1.0, 1.0, gammas);
            let hwp = build_d4_hw_u1(torus, &build_u1_orbit_links(torus, y, 0.0, h_t, eps), 1.0, 1.0, gammas);
            let hwm = build_d4_hw_u1(torus, &build_u1_orbit_links(torus, y, 0.0, -h_t, eps), 1.0, 1.0, gammas);
            let hwp2 = build_d4_hw_u1(torus, &build_u1_orbit_links(torus, y, 0.0, 0.5 * h_t, eps), 1.0, 1.0, gammas);
            let hwm2 = build_d4_hw_u1(torus, &build_u1_orbit_links(torus, y, 0.0, -0.5 * h_t, eps), 1.0, 1.0, gammas);
            let mut dhw = vec![C64::ZERO; n * n];
            for i in 0..(n * n) {
                let d1 = hwp[i].sub(hwm[i]).scale(0.5 / h_t);
                let d2 = hwp2[i].sub(hwm2[i]).scale(1.0 / h_t);
                dhw[i] = d2.scale(4.0 / 3.0).sub(d1.scale(1.0 / 3.0));
            }
            let (eigs, vecs) = hermitian_jacobi(&hw, n);
            let (p, dt_p) = overlap_projector_and_deriv(&eigs, &vecs, &dhw, n, 1);
            let mut gen = vec![C64::ZERO; n * n];
            for (sx, &x) in torus.sites.iter().enumerate() {
                let a = y * (2.0 * PI * (x[0] as f64) / (torus.dims[0] as f64)).cos()
                    * (2.0 * PI * (x[2] as f64) / (torus.dims[2] as f64)).cos();
                for sp in 0..4 {
                    gen[(4 * sx + sp) * n + (4 * sx + sp)] = C64::new(a, 0.0);
                }
            }
            let ds_p = gauge_orbit_deriv_matrix(&p, &gen, n);
            let f_val = luscher_berry_curvature(&p, &ds_p, &dt_p, n).0;

            // 4-corner Bargmann plaquette on [0, delta_p]^2
            let (b00, k0) = extract_chiral_basis(&eigs, &vecs, n, 1);
            let hw10 = build_d4_hw_u1(torus, &build_u1_orbit_links(torus, y, delta_p, 0.0, eps), 1.0, 1.0, gammas);
            let hw11 = build_d4_hw_u1(torus, &build_u1_orbit_links(torus, y, delta_p, delta_p, eps), 1.0, 1.0, gammas);
            let hw01 = build_d4_hw_u1(torus, &build_u1_orbit_links(torus, y, 0.0, delta_p, eps), 1.0, 1.0, gammas);
            let (e10, v10) = hermitian_jacobi(&hw10, n);
            let (e11, v11) = hermitian_jacobi(&hw11, n);
            let (e01, v01) = hermitian_jacobi(&hw01, n);
            let (b10, k10) = extract_chiral_basis(&e10, &v10, n, 1);
            let (b11, k11) = extract_chiral_basis(&e11, &v11, n, 1);
            let (b01, k01) = extract_chiral_basis(&e01, &v01, n, 1);
            assert!(k10 == k0 && k11 == k0 && k01 == k0);
            let b_val = -bargmann_plaquette_phase(&b00, &b10, &b11, &b01, n, k0) / (delta_p * delta_p);
            (f_val, b_val, 0.0)
        } else {
            let n = 8 * ns;
            let b_tw = b_ratio * eps;
            let (su2_0, max_comm) = build_nonabelian_su2_bg_links(torus, eps, b_tw, 0.0);
            let su2_p = build_nonabelian_su2_bg_links(torus, eps, b_tw, h_t).0;
            let su2_m = build_nonabelian_su2_bg_links(torus, eps, b_tw, -h_t).0;
            let u1_0 = build_u1_orbit_links(torus, y, 0.0, 0.0, eps);
            let u1_p = build_u1_orbit_links(torus, y, 0.0, h_t, eps);
            let u1_m = build_u1_orbit_links(torus, y, 0.0, -h_t, eps);
            let hw = build_d4_hw_su2_u1(torus, &su2_0, Some(&u1_0), 1.0, 1.0, gammas);
            let hwp = build_d4_hw_su2_u1(torus, &su2_p, Some(&u1_p), 1.0, 1.0, gammas);
            let hwm = build_d4_hw_su2_u1(torus, &su2_m, Some(&u1_m), 1.0, 1.0, gammas);
            let su2_p2 = build_nonabelian_su2_bg_links(torus, eps, b_tw, 0.5 * h_t).0;
            let su2_m2 = build_nonabelian_su2_bg_links(torus, eps, b_tw, -0.5 * h_t).0;
            let u1_p2 = build_u1_orbit_links(torus, y, 0.0, 0.5 * h_t, eps);
            let u1_m2 = build_u1_orbit_links(torus, y, 0.0, -0.5 * h_t, eps);
            let hwp2 = build_d4_hw_su2_u1(torus, &su2_p2, Some(&u1_p2), 1.0, 1.0, gammas);
            let hwm2 = build_d4_hw_su2_u1(torus, &su2_m2, Some(&u1_m2), 1.0, 1.0, gammas);
            let mut dhw = vec![C64::ZERO; n * n];
            for i in 0..(n * n) {
                let d1 = hwp[i].sub(hwm[i]).scale(0.5 / h_t);
                let d2 = hwp2[i].sub(hwm2[i]).scale(1.0 / h_t);
                dhw[i] = d2.scale(4.0 / 3.0).sub(d1.scale(1.0 / 3.0));
            }
            let (eigs, vecs) = hermitian_jacobi(&hw, n);
            let (p, dt_p) = overlap_projector_and_deriv(&eigs, &vecs, &dhw, n, 1);
            // Generator alpha(x) * (Y I_2 + sigma_1) so U(1)_Y^3 and SU(2)_L^2 U(1)_Y have
            // non-degenerate weights (SM16 cancels both; quark-only does not accidentally cancel)
            let mut gen = vec![C64::ZERO; n * n];
            for (sx, &x) in torus.sites.iter().enumerate() {
                let a = (2.0 * PI * (x[0] as f64) / (torus.dims[0] as f64)).cos()
                    * (2.0 * PI * (x[2] as f64) / (torus.dims[2] as f64)).cos();
                for sp in 0..4 {
                    let i0 = 8 * sx + 2 * sp;
                    let i1 = i0 + 1;
                    gen[i0 * n + i0] = C64::new(a * y, 0.0);
                    gen[i1 * n + i1] = C64::new(a * y, 0.0);
                    gen[i0 * n + i1] = C64::new(a, 0.0);
                    gen[i1 * n + i0] = C64::new(a, 0.0);
                }
            }
            let ds_p = gauge_orbit_deriv_matrix(&p, &gen, n);
            let f_val = luscher_berry_curvature(&p, &ds_p, &dt_p, n).0;

            // Real 4-corner Bargmann plaquette on [0, delta_p]^2 along g(s) = exp(i s alpha (Y I + sigma_1))
            let (b00, k0) = extract_chiral_basis(&eigs, &vecs, n, 1);
            let su2_01 = build_nonabelian_su2_bg_links(torus, eps, b_tw, delta_p).0;
            let su2_10 = gauge_transform_su2_sigma1(torus, &su2_0, delta_p);
            let su2_11 = gauge_transform_su2_sigma1(torus, &su2_01, delta_p);
            let u1_10 = build_u1_orbit_links(torus, y, delta_p, 0.0, eps);
            let u1_11 = build_u1_orbit_links(torus, y, delta_p, delta_p, eps);
            let u1_01 = build_u1_orbit_links(torus, y, 0.0, delta_p, eps);
            let hw10 = build_d4_hw_su2_u1(torus, &su2_10, Some(&u1_10), 1.0, 1.0, gammas);
            let hw11 = build_d4_hw_su2_u1(torus, &su2_11, Some(&u1_11), 1.0, 1.0, gammas);
            let hw01 = build_d4_hw_su2_u1(torus, &su2_01, Some(&u1_01), 1.0, 1.0, gammas);
            let (e10, v10) = hermitian_jacobi(&hw10, n);
            let (e11, v11) = hermitian_jacobi(&hw11, n);
            let (e01, v01) = hermitian_jacobi(&hw01, n);
            let (b10, k10) = extract_chiral_basis(&e10, &v10, n, 1);
            let (b11, k11) = extract_chiral_basis(&e11, &v11, n, 1);
            let (b01, k01) = extract_chiral_basis(&e01, &v01, n, 1);
            assert!(k10 == k0 && k11 == k0 && k01 == k0);
            let b_val = -bargmann_plaquette_phase(&b00, &b10, &b11, &b01, n, k0) / (delta_p * delta_p);
            (f_val, b_val, max_comm)
        }
    };

    // 6th-order Richardson derivative d F_{st} / d eps |_{eps=0} AND Bargmann cocycle across SM species
    let distinct: &[(bool, i32, i32)] = &[
        (true, 1, 6),   // Q_L doublet (mult 3)
        (false, -4, 6), // u_R^c singlet (mult 3)
        (false, 2, 6),  // d_R^c singlet (mult 3)
        (true, -3, 6),  // L_L doublet (mult 1)
        (false, 6, 6),  // e_R^c singlet (mult 1)
    ];
    let cocycles: BTreeMap<(bool, i32, i32), (f64, f64, f64)> = thread::scope(|s| {
        let mut hs = Vec::new();
        for &(is_d, yn, yd) in distinct {
            hs.push(s.spawn(move || {
                let y = (yn as f64) / (yd as f64);
                let scale = y.abs().max(0.5);
                let h1 = 0.04 / scale;
                let h2 = 0.5 * h1;
                let h3 = 0.25 * h1;
                let h4 = 0.125 * h1;
                let (fp1, bp1, mc1) = eval_f_and_barg(is_d, y, h1);
                let (fm1, bm1, _) = eval_f_and_barg(is_d, y, -h1);
                let (fp2, bp2, _) = eval_f_and_barg(is_d, y, h2);
                let (fm2, bm2, _) = eval_f_and_barg(is_d, y, -h2);
                let (fp3, bp3, _) = eval_f_and_barg(is_d, y, h3);
                let (fm3, bm3, _) = eval_f_and_barg(is_d, y, -h3);
                let (fp4, bp4, _) = eval_f_and_barg(is_d, y, h4);
                let (fm4, bm4, _) = eval_f_and_barg(is_d, y, -h4);
                let rich8 = |p1: f64, m1: f64, p2: f64, m2: f64, p3: f64, m3: f64, p4: f64, m4: f64| -> f64 {
                    let d1 = (p1 - m1) / (2.0 * h1);
                    let d2 = (p2 - m2) / (2.0 * h2);
                    let d3 = (p3 - m3) / (2.0 * h3);
                    let d4 = (p4 - m4) / (2.0 * h4);
                    let r12 = (4.0 * d2 - d1) / 3.0;
                    let r23 = (4.0 * d3 - d2) / 3.0;
                    let r34 = (4.0 * d4 - d3) / 3.0;
                    let q123 = (16.0 * r23 - r12) / 15.0;
                    let q234 = (16.0 * r34 - r23) / 15.0;
                    (64.0 * q234 - q123) / 63.0
                };
                (
                    (is_d, yn, yd),
                    (
                        rich8(fp1, fm1, fp2, fm2, fp3, fm3, fp4, fm4),
                        rich8(bp1, bm1, bp2, bm2, bp3, bm3, bp4, bm4),
                        mc1,
                    ),
                )
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let (c_ql, b_ql, mc_ql) = cocycles[&(true, 1, 6)];
    let (c_ur, b_ur, _) = cocycles[&(false, -4, 6)];
    let (c_dr, b_dr, _) = cocycles[&(false, 2, 6)];
    let (c_ll, b_ll, mc_ll) = cocycles[&(true, -3, 6)];
    let (c_er, b_er, _) = cocycles[&(false, 6, 6)];
    let max_comm = mc_ql.max(mc_ll);

    let sm16 = 3.0 * c_ql + 3.0 * c_ur + 3.0 * c_dr + 1.0 * c_ll + 1.0 * c_er;
    let sm16_b = 3.0 * b_ql + 3.0 * b_ur + 3.0 * b_dr + 1.0 * b_ll + 1.0 * b_er;
    let sm15_no_er = 3.0 * c_ql + 3.0 * c_ur + 3.0 * c_dr + 1.0 * c_ll;
    let sm15_b = 3.0 * b_ql + 3.0 * b_ur + 3.0 * b_dr + 1.0 * b_ll;
    let quark_only = 3.0 * c_ql + 3.0 * c_ur + 3.0 * c_dr;
    let quark_b = 3.0 * b_ql + 3.0 * b_ur + 3.0 * b_dr;

    vec![
        NonAbelianLuscherChannel {
            label: "sm16_combined_su2_u1y".to_string(),
            channel: "SU(2)_L^2 U(1)_Y + U(1)_Y^3".to_string(),
            gauge_group: "SU(2)_L x U(1)_Y".to_string(),
            expected_anomaly_free: true,
            algebraic_anomaly_sum: 0,
            berry_curvature_re: sm16,
            berry_curvature_im: 0.0,
            anomaly_cocycle_re: sm16,
            bargmann_plaquette_curv: sm16_b,
            bargmann_rel_err: (sm16_b - sm16).abs(),
            max_commutator_norm: max_comm,
        },
        NonAbelianLuscherChannel {
            label: "sm15_missing_eR_combined".to_string(),
            channel: "SU(2)_L^2 U(1)_Y + U(1)_Y^3".to_string(),
            gauge_group: "SU(2)_L x U(1)_Y".to_string(),
            expected_anomaly_free: false,
            algebraic_anomaly_sum: -216,
            berry_curvature_re: sm15_no_er,
            berry_curvature_im: 0.0,
            anomaly_cocycle_re: sm15_no_er,
            bargmann_plaquette_curv: sm15_b,
            bargmann_rel_err: (sm15_b - sm15_no_er).abs() / sm15_no_er.abs().max(1e-15),
            max_commutator_norm: max_comm,
        },
        NonAbelianLuscherChannel {
            label: "quark_only_combined".to_string(),
            channel: "SU(2)_L^2 U(1)_Y + U(1)_Y^3".to_string(),
            gauge_group: "SU(2)_L x U(1)_Y".to_string(),
            expected_anomaly_free: false,
            algebraic_anomaly_sum: 3,
            berry_curvature_re: quark_only,
            berry_curvature_im: 0.0,
            anomaly_cocycle_re: quark_only,
            bargmann_plaquette_curv: quark_b,
            bargmann_rel_err: (quark_b - quark_only).abs() / quark_only.abs().max(1e-15),
            max_commutator_norm: max_comm,
        },
    ]
}

/// Evaluate Part 1D: Discrete Non-Abelian Wess-Zumino Consistency / Bianchi Identity on a 3D
/// parameter cube `(s, t, u) in [0, delta]^3` of genuinely non-commuting `SU(2)_L x U(1)_Y` gauge
/// backgrounds on 4D `D_4` (`dim = 256`).
fn run_part1d_wess_zumino_3cube(
    torus: &D4Torus,
    gammas: &[[[C64; 4]; 4]; 5],
) -> WessZuminoCubeReport {
    let ns = torus.sites.len();
    let n = 8 * ns;
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];

    let build_cube_hw = |s: f64, t: f64, u: f64| -> (Vec<C64>, f64) {
        // Non-commuting SU(2) gauge transformation g(x; s, t) = exp(i s a1(x) sigma_1/2) * exp(i t a2(x) sigma_2/2)
        // acting on non-commuting physical background U_phys(u) with U(1)_Y (Y=1) phase!
        let mut g_site = vec![Quat::ID; total];
        let mut g_u1 = vec![C64::ONE; total];
        for x0 in 0..torus.dims[0] {
            let th0 = 2.0 * PI * (x0 as f64) / (torus.dims[0] as f64);
            for x1 in 0..torus.dims[1] {
                for x2 in 0..torus.dims[2] {
                    let th2 = 2.0 * PI * (x2 as f64) / (torus.dims[2] as f64);
                    for x3 in 0..torus.dims[3] {
                        let idx = D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3]);
                        let a1 = th0.cos() * th2.cos();
                        let a2 = th0.sin() * th2.cos();
                        g_site[idx] = Quat::from_exp([0.5 * s * a1, 0.5 * t * a2, 0.0]);
                        g_u1[idx] = C64::cis(s * a1 + 0.5 * t * a2);
                    }
                }
            }
        }
        let mut su2_links = vec![[Quat::ID; 4]; total];
        let mut u1_links = vec![[C64::ONE; 4]; total];
        let mut max_comm = 0.0_f64;
        for x0 in 0..torus.dims[0] {
            let th0 = 2.0 * PI * (x0 as f64) / (torus.dims[0] as f64);
            for x1 in 0..torus.dims[1] {
                for x2 in 0..torus.dims[2] {
                    let th2 = 2.0 * PI * (x2 as f64) / (torus.dims[2] as f64);
                    for x3 in 0..torus.dims[3] {
                        let x = [x0, x1, x2, x3];
                        let idx = D4Torus::ambient_idx(torus.dims, x);
                        let base_su2 = [
                            Quat::from_exp([0.10 * s * th2.sin(), (0.12 + 0.6 * s) * th2.cos(), 0.0]),
                            Quat::from_exp([0.5 * (0.14 + t) * th0.sin(), 0.0, 0.10 * th2.sin()]),
                            Quat::from_exp([0.0, 0.08 * t * th0.cos(), 0.12 * th0.sin()]),
                            Quat::from_exp([(0.16 + 0.8 * u) * th2.sin(), (0.08 + 0.5 * u) * th0.cos(), 0.0]),
                        ];
                        let base_u1 = [
                            C64::cis((0.12 + 0.6 * s) * th2.cos()),
                            C64::cis((0.14 + t) * th0.sin()),
                            C64::cis(0.10 * th0.sin()),
                            C64::cis((0.18 + 0.8 * u) * th2.sin()),
                        ];
                        for mu in 0..4 {
                            let y = torus.shift(x, mu, 1);
                            let y_idx = D4Torus::ambient_idx(torus.dims, y);
                            su2_links[idx][mu] = g_site[idx]
                                .mul(base_su2[mu])
                                .mul(g_site[y_idx].conj())
                                .normalize();
                            u1_links[idx][mu] = g_u1[idx].mul(base_u1[mu]).mul(g_u1[y_idx].conj());
                        }
                        let m2 = [
                            su2_links[idx][0].to_mat2(),
                            su2_links[idx][1].to_mat2(),
                            su2_links[idx][2].to_mat2(),
                            su2_links[idx][3].to_mat2(),
                        ];
                        for mu in 0..4 {
                            for nu in (mu + 1)..4 {
                                let comm = mat2_sub(mat2_mul(m2[mu], m2[nu]), mat2_mul(m2[nu], m2[mu]));
                                max_comm = max_comm.max(mat2_frob(comm));
                            }
                        }
                    }
                }
            }
        }
        (build_d4_hw_su2_u1(torus, &su2_links, Some(&u1_links), 1.0, 1.0, gammas), max_comm)
    };

    // 1. Unwrapped discrete 6-face Bargmann 3-cube sum on [0, delta]^3 (no mod 2 pi masking!)
    let delta = 0.08;
    let corners: [(usize, f64, f64, f64); 8] = [
        (0, 0.0, 0.0, 0.0),
        (1, delta, 0.0, 0.0),
        (2, 0.0, delta, 0.0),
        (3, delta, delta, 0.0),
        (4, 0.0, 0.0, delta),
        (5, delta, 0.0, delta),
        (6, 0.0, delta, delta),
        (7, delta, delta, delta),
    ];
    let corner_data: Vec<(Vec<C64>, usize, f64, f64)> = thread::scope(|sc| {
        let mut hs = Vec::new();
        for &(_, s, t, u) in &corners {
            hs.push(sc.spawn(move || {
                let (hw, mc) = build_cube_hw(s, t, u);
                let (eigs, vecs) = hermitian_jacobi(&hw, n);
                let min_e = eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
                let (b, k) = extract_chiral_basis(&eigs, &vecs, n, 1);
                (b, k, min_e, mc)
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let k0 = corner_data[0].1;
    let mut min_gap = f64::INFINITY;
    let mut max_comm = 0.0_f64;
    for cd in &corner_data {
        assert_eq!(cd.1, k0, "Chiral subspace dimension changed inside 3-cube");
        min_gap = min_gap.min(cd.2);
        max_comm = max_comm.max(cd.3);
    }
    let b = |idx: usize| -> &[C64] { &corner_data[idx].0 };
    // 6 oriented faces:
    // z0: (0->1->3->2), z1: (4->5->7->6)
    // y0: (0->1->5->4), y1: (2->3->7->6)
    // x0: (0->2->6->4), x1: (1->3->7->5)
    let f_z0 = bargmann_plaquette_phase(b(0), b(1), b(3), b(2), n, k0);
    let f_z1 = bargmann_plaquette_phase(b(4), b(5), b(7), b(6), n, k0);
    let f_y0 = bargmann_plaquette_phase(b(0), b(1), b(5), b(4), n, k0);
    let f_y1 = bargmann_plaquette_phase(b(2), b(3), b(7), b(6), n, k0);
    let f_x0 = bargmann_plaquette_phase(b(0), b(2), b(6), b(4), n, k0);
    let f_x1 = bargmann_plaquette_phase(b(1), b(3), b(7), b(5), n, k0);
    let face_phases = [f_z0, f_z1, f_y0, f_y1, f_x0, f_x1];
    let max_abs_face_phase = face_phases.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);
    let raw_sum = f_z1 - f_z0 - f_y1 + f_y0 + f_x1 - f_x0;
    let chern_num = (raw_sum / (2.0 * PI)).round() as i64;
    let discrete_residual = raw_sum - (2.0 * PI) * (chern_num as f64);

    // 2. Differential Bianchi identity d_s F_{tu} + d_t F_{us} + d_u F_{st} = 0 at center (c, c, c)
    //    using 4th-order Richardson inner dH_W/dx and 6th-order Richardson outer d/dx (< 1e-10)!
    let eval_f_pair = |s: f64, t: f64, u: f64, ax_a: usize, ax_b: usize| -> f64 {
        let h = 1e-3;
        let (hw0, _) = build_cube_hw(s, t, u);
        let (eigs, vecs) = hermitian_jacobi(&hw0, n);
        let deriv = |ax: usize| -> Vec<C64> {
            let mut p1 = [s, t, u];
            let mut m1 = [s, t, u];
            let mut p2 = [s, t, u];
            let mut m2 = [s, t, u];
            p1[ax] += h;
            m1[ax] -= h;
            p2[ax] += 0.5 * h;
            m2[ax] -= 0.5 * h;
            let (hp1, _) = build_cube_hw(p1[0], p1[1], p1[2]);
            let (hm1, _) = build_cube_hw(m1[0], m1[1], m1[2]);
            let (hp2, _) = build_cube_hw(p2[0], p2[1], p2[2]);
            let (hm2, _) = build_cube_hw(m2[0], m2[1], m2[2]);
            let mut d = vec![C64::ZERO; n * n];
            for i in 0..(n * n) {
                let d1 = hp1[i].sub(hm1[i]).scale(0.5 / h);
                let d2 = hp2[i].sub(hm2[i]).scale(1.0 / h);
                d[i] = d2.scale(4.0 / 3.0).sub(d1.scale(1.0 / 3.0));
            }
            d
        };
        let da = deriv(ax_a);
        let db = deriv(ax_b);
        let (p, dpa) = overlap_projector_and_deriv(&eigs, &vecs, &da, n, 1);
        let (_, dpb) = overlap_projector_and_deriv(&eigs, &vecs, &db, n, 1);
        luscher_berry_curvature(&p, &dpa, &dpb, n).0
    };
    let c = 0.04;
    let hd1 = 0.008;
    let hd2 = 0.004;
    let hd3 = 0.002;
    let rich_outer = |axis: usize, ax_a: usize, ax_b: usize| -> f64 {
        let step_d = |hd: f64| -> f64 {
            let mut vp = [c, c, c];
            let mut vm = [c, c, c];
            vp[axis] += hd;
            vm[axis] -= hd;
            (eval_f_pair(vp[0], vp[1], vp[2], ax_a, ax_b)
                - eval_f_pair(vm[0], vm[1], vm[2], ax_a, ax_b))
                / (2.0 * hd)
        };
        let d1 = step_d(hd1);
        let d2 = step_d(hd2);
        let d3 = step_d(hd3);
        let r12 = (4.0 * d2 - d1) / 3.0;
        let r23 = (4.0 * d3 - d2) / 3.0;
        (16.0 * r23 - r12) / 15.0
    };
    let (ds_ftu, dt_fus, du_fst) = thread::scope(|sc| {
        let h1 = sc.spawn(|| rich_outer(0, 1, 2));
        let h2 = sc.spawn(|| rich_outer(1, 2, 0));
        let h3 = sc.spawn(|| rich_outer(2, 0, 1));
        (h1.join().unwrap(), h2.join().unwrap(), h3.join().unwrap())
    });
    let diff_sum = ds_ftu + dt_fus + du_fst;
    let max_term = ds_ftu.abs().max(dt_fus.abs()).max(du_fst.abs());
    let diff_suppression = max_term / diff_sum.abs().max(1e-18);

    WessZuminoCubeReport {
        delta,
        min_hw_gap_over_8_corners: min_gap,
        max_commutator_norm: max_comm,
        face_phases,
        max_abs_face_phase,
        discrete_cube_chern_number: chern_num,
        discrete_bianchi_raw_sum: raw_sum,
        discrete_bianchi_residual: discrete_residual,
        diff_d_s_f_tu: ds_ftu,
        diff_d_t_f_us: dt_fus,
        diff_d_u_f_st: du_fst,
        diff_bianchi_sum: diff_sum,
        diff_bianchi_suppression: diff_suppression,
    }
}

// =================================================================================================
// 4. PART 2: WITTEN SU(2) GLOBAL ANOMALY SPECTRAL FLOW & 5D DOMAIN-WALL EXPONENTIAL DECOUPLING
// =================================================================================================

/// Exact `8 x 8` unitary real-structure basis `W_8` satisfying `W_8^T W_8 = C_- otimes J`,
/// transforming any 4D `SU(2)` Wilson-Dirac kernel `H_W(U)` into an exact real symmetric matrix.
fn build_real_structure_basis_8() -> [[C64; 8]; 8] {
    let s = 1.0 / 2.0_f64.sqrt();
    let mut w = [[C64::ZERO; 8]; 8];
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

/// Transform complex Hermitian `SU(2)` `H_W` (`8*ns x 8*ns`) into real symmetric `W H_W W^dag`.
/// Returns `(real_mat, max_imag_err)`.
fn hw_su2_to_real_basis(hw: &[C64], ns: usize, w8: &[[C64; 8]; 8]) -> (Vec<f64>, f64) {
    let n = 8 * ns;
    let mut rmat = vec![0.0_f64; n * n];
    let mut max_im = 0.0_f64;
    for sx in 0..ns {
        for sy in 0..ns {
            for a in 0..8 {
                for b in 0..8 {
                    let mut acc = C64::ZERO;
                    for p in 0..8 {
                        let wap = w8[a][p];
                        if wap.re == 0.0 && wap.im == 0.0 {
                            continue;
                        }
                        let row = (8 * sx + p) * n + 8 * sy;
                        for q in 0..8 {
                            let wbq = w8[b][q];
                            if wbq.re == 0.0 && wbq.im == 0.0 {
                                continue;
                            }
                            acc = acc.add(wap.mul(hw[row + q]).mul(wbq.conj()));
                        }
                    }
                    max_im = max_im.max(acc.im.abs());
                    rmat[(8 * sx + a) * n + (8 * sy + b)] = acc.re;
                }
            }
        }
    }
    (rmat, max_im)
}

/// 't Hooft self-dual (`self_dual = true`) or anti-self-dual (`false`) symbol `eta_{a, mu, nu}`.
fn thooft_eta(a: usize, mu: usize, nu: usize, self_dual: bool) -> f64 {
    if mu == nu {
        return 0.0;
    }
    let sd_sign = if self_dual { 1.0 } else { -1.0 };
    if mu == 0 {
        return if nu == a + 1 { sd_sign } else { 0.0 };
    }
    if nu == 0 {
        return if mu == a + 1 { -sd_sign } else { 0.0 };
    }
    let (i, j, k) = (a + 1, mu, nu);
    if (i == 1 && j == 2 && k == 3) || (i == 2 && j == 3 && k == 1) || (i == 3 && j == 1 && k == 2) {
        1.0
    } else if (i == 1 && j == 3 && k == 2) || (i == 3 && j == 2 && k == 1) || (i == 2 && j == 1 && k == 3) {
        -1.0
    } else {
        0.0
    }
}

/// Build 1-parameter `SU(2)` BPST instanton path `U(s)` (`s in [0, 1]`) interpolating from `U(0) = I`
/// (`Q = 0`) to a genuine non-Abelian `Q_top = +1` `SU(2)` instanton at `s = 1` (`rho = 0.90, scale = 1.50`).
fn build_su2_bpst_path_links(
    torus: &D4Torus,
    s_param: f64,
    rho: f64,
    scale: f64,
    self_dual: bool,
) -> Vec<[Quat; 4]> {
    let dims = torus.dims;
    let total = dims[0] * dims[1] * dims[2] * dims[3];
    let mut links = vec![[Quat::ID; 4]; total];
    for x0 in 0..dims[0] {
        for x1 in 0..dims[1] {
            for x2 in 0..dims[2] {
                for x3 in 0..dims[3] {
                    let x = [x0, x1, x2, x3];
                    let idx = D4Torus::ambient_idx(dims, x);
                    for mu in 0..4 {
                        let mut y = [
                            (x0 as f64) - 1.5,
                            (x1 as f64) - 0.5,
                            (x2 as f64) - 1.5,
                            (x3 as f64) - 0.5,
                        ];
                        y[mu] += 0.5;
                        if y[mu] > (dims[mu] as f64) * 0.5 {
                            y[mu] -= dims[mu] as f64;
                        }
                        let r2 = y[0] * y[0] + y[1] * y[1] + y[2] * y[2] + y[3] * y[3];
                        let mut v = [0.0; 3];
                        for a in 0..3 {
                            let mut sum = 0.0;
                            for nu in 0..4 {
                                sum += thooft_eta(a, mu, nu, self_dual) * y[nu];
                            }
                            v[a] = s_param * scale * sum / (r2 + rho * rho);
                        }
                        links[idx][mu] = Quat::from_exp(v);
                    }
                }
            }
        }
    }
    links
}

/// Build smooth `SU(2)` `Q_top = +2` even-crossing control path `U(s)` (`s in [0, 1]`) interpolating
/// from `U(0) = I` to constant-field-strength `F_{01} = pi/4, F_{23} = -pi/4` (`Q_top = +2`) at `s = 1`.
/// The `pi`-transition links at `x0 = L0 - 1, x1 = 1` (`mu = 0`) and `x2 = L2 - 1, x3 = 1` (`mu = 2`)
/// both rotate along the orthogonal `SU(2)` meridian `exp(i s pi sigma_1)` (commuting with each other
/// on `(0, 2)` plaquettes while orthogonal to the `sigma_3` bulk links on `(0, 1)` and `(2, 3)`, and
/// landing on the exact center element `-I` at `s = 1`), keeping `min ||p1 + p2|| >= 1.3` everywhere
/// along `s in [0, 1]` with zero link-projection singularities.
fn build_su2_q2_control_path_links(torus: &D4Torus, s_param: f64) -> Vec<[Quat; 4]> {
    let dims = torus.dims;
    let total = dims[0] * dims[1] * dims[2] * dims[3];
    let f01 = 2.0 * PI / ((dims[0] * dims[1]) as f64);
    let f23 = -2.0 * PI / ((dims[2] * dims[3]) as f64);
    // Slight smooth plane-rate offset (both reach 1.0 at s = 1) splits the two crossings cleanly
    let s01 = s_param;
    let s23 = s_param * (0.85 + 0.15 * s_param);
    let mut links = vec![[Quat::ID; 4]; total];
    for x0 in 0..dims[0] {
        for x1 in 0..dims[1] {
            for x2 in 0..dims[2] {
                for x3 in 0..dims[3] {
                    let idx = D4Torus::ambient_idx(dims, [x0, x1, x2, x3]);
                    let u0 = if x0 == dims[0] - 1 && x1 == 1 {
                        Quat::from_exp([s01 * PI, 0.0, 0.0])
                    } else {
                        Quat::ID
                    };
                    let u1 = Quat::from_exp([0.0, 0.0, s01 * f01 * ((x0 as f64) - 1.5)]);
                    let u2 = if x2 == dims[2] - 1 && x3 == 1 {
                        Quat::from_exp([s23 * PI, 0.0, 0.0])
                    } else {
                        Quat::ID
                    };
                    let u3 = Quat::from_exp([0.0, 0.0, s23 * f23 * ((x2 as f64) - 1.5)]);
                    links[idx] = [u0, u1, u2, u3];
                }
            }
        }
    }
    links
}

#[derive(Clone, Debug)]
struct WittenFlowSectorReport {
    label: String,
    expected_q_top: i32,
    real_structure_max_imag_err: f64,
    gw_relation_err: f64,
    index_trace_val: f64,
    zero_mode_n_plus: i32,
    zero_mode_n_minus: i32,
    zero_mode_chirality_max_err: f64,
    chiral_subspace_dim: usize,
    min_link_sum_norm: f64,
    spectral_crossings: i32,
    crossing_s_star: f64,
    crossing_min_abs_eig: f64,
    loop_closure_link_err: f64,
    single_doublet_holonomy: f64,
    quark_3_doublets_sign: f64,
    sm_4_doublets_sign: f64,
}

/// Evaluate exact `SU(2)` instanton-sector spectral flow and closed `2 pi` global `SU(2)` center-rotation
/// `g(theta) = exp(i (theta / 2) sigma_3)` real Kato-Bargmann holonomy `(-1)^{dim P_+}` (the instanton-sector
/// corollary of Witten's `SU(2)` global anomaly, using antiperiodic fermion BCs along Euclidean direction `x_3`
/// to remove spurious `k = 0` periodic zero modes).
fn evaluate_witten_sector<F>(
    label: &str,
    expected_q_top: i32,
    torus: &D4Torus,
    gammas: &[[[C64; 4]; 4]; 5],
    w8: &[[C64; 8]; 8],
    n_grid: usize,
    path_links: F,
) -> WittenFlowSectorReport
where
    F: Fn(f64) -> Vec<[Quat; 4]>,
{
    let ns = torus.sites.len();
    let n = 8 * ns;
    let ap_dir = Some(0_usize);

    // 1. Live spectral-flow scan of H_W(s) for s in [0, 1] tracking min ||p1 + p2|| along the path
    let mut prev_n_neg: Option<i32> = None;
    let mut crossing_brackets: Vec<(f64, f64, i32, i32)> = Vec::new();
    let mut min_link_sum_norm = f64::INFINITY;
    for step in 0..=n_grid {
        let s = (step as f64) / (n_grid as f64);
        let links = path_links(s);
        min_link_sum_norm = min_link_sum_norm.min(min_su2_d4_link_sum_norm(torus, &links));
        let hw = build_d4_hw_su2_u1_bc(torus, &links, None, ap_dir, 1.0, 1.0, gammas);
        let (rhw, _) = hw_su2_to_real_basis(&hw, ns, w8);
        let (eigs, _) = real_symmetric_jacobi(&rhw, n, false);
        let n_neg = eigs.iter().filter(|&&v| v < 0.0).count() as i32;
        if let Some(p) = prev_n_neg {
            if n_neg != p {
                let s_prev = ((step - 1) as f64) / (n_grid as f64);
                crossing_brackets.push((s_prev, s, p, n_neg));
            }
        }
        prev_n_neg = Some(n_neg);
    }
    let total_crossings: i32 = crossing_brackets.iter().map(|&(_, _, a, b)| (b - a).abs()).sum();

    // Bisect EVERY crossing bracket to pinpoint s_* and verify smooth zero-crossing min|H_W| < 1e-6!
    let (crossing_s_star, crossing_min_abs_eig) = if !crossing_brackets.is_empty() {
        let mut first_s_star = 0.0_f64;
        let mut worst_min_eig = 0.0_f64;
        for (bi, &(mut lo, mut hi, n_lo, _)) in crossing_brackets.iter().enumerate() {
            for _ in 0..38 {
                let mid = 0.5 * (lo + hi);
                let links = path_links(mid);
                min_link_sum_norm = min_link_sum_norm.min(min_su2_d4_link_sum_norm(torus, &links));
                let hw = build_d4_hw_su2_u1_bc(torus, &links, None, ap_dir, 1.0, 1.0, gammas);
                let (rhw, _) = hw_su2_to_real_basis(&hw, ns, w8);
                let (eigs, _) = real_symmetric_jacobi(&rhw, n, false);
                let n_mid = eigs.iter().filter(|&&v| v < 0.0).count() as i32;
                if n_mid == n_lo {
                    lo = mid;
                } else {
                    hi = mid;
                }
            }
            let s_star = 0.5 * (lo + hi);
            let links_star = path_links(s_star);
            min_link_sum_norm = min_link_sum_norm.min(min_su2_d4_link_sum_norm(torus, &links_star));
            let hw = build_d4_hw_su2_u1_bc(torus, &links_star, None, ap_dir, 1.0, 1.0, gammas);
            let (rhw, _) = hw_su2_to_real_basis(&hw, ns, w8);
            let (eigs, _) = real_symmetric_jacobi(&rhw, n, false);
            let min_e = eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
            if bi == 0 {
                first_s_star = s_star;
            }
            worst_min_eig = worst_min_eig.max(min_e);
        }
        (first_s_star, worst_min_eig)
    } else {
        (0.0, 1.0)
    };

    // 2. Endpoint s = 1 exact Neuberger overlap audit (GW err, trace index, degenerate-subspace V_0^dag gamma_5 V_0)
    let links_1 = path_links(1.0);
    min_link_sum_norm = min_link_sum_norm.min(min_su2_d4_link_sum_norm(torus, &links_1));
    let hw_1 = build_d4_hw_su2_u1_bc(torus, &links_1, None, ap_dir, 1.0, 1.0, gammas);
    let (rhw_1, real_max_im) = hw_su2_to_real_basis(&hw_1, ns, w8);
    let (eigs_r1, vecs_r1) = real_symmetric_jacobi(&rhw_1, n, true);
    let k_chiral = eigs_r1.iter().filter(|&&v| v < 0.0).count();

    // Reconstruct S = sgn(H_W) in real basis (gamma_5 is STILL diag(+1,+1,+1,+1,-1,-1,-1,-1) per site!)
    let g5_real = |idx: usize| -> f64 { if idx % 8 < 4 { 1.0 } else { -1.0 } };
    let mut s_real = vec![0.0_f64; n * n];
    for k in 0..n {
        let sk = if eigs_r1[k] >= 0.0 { 1.0 } else { -1.0 };
        let vk = &vecs_r1[k * n..(k + 1) * n];
        for i in 0..n {
            let vi = vk[i] * sk;
            for j in 0..n {
                s_real[i * n + j] += vi * vk[j];
            }
        }
    }
    // D_ov = I + gamma_5 S; check GW relation gamma_5 D_ov + D_ov gamma_5 = D_ov gamma_5 D_ov
    let mut dov = vec![0.0_f64; n * n];
    for i in 0..n {
        let gi = g5_real(i);
        for j in 0..n {
            let id = if i == j { 1.0 } else { 0.0 };
            dov[i * n + j] = id + gi * s_real[i * n + j];
        }
    }
    let mut gw_err = 0.0_f64;
    for i in 0..n {
        let gi = g5_real(i);
        for j in 0..n {
            let gj = g5_real(j);
            let lhs = dov[i * n + j] * (gi + gj);
            let mut rhs = 0.0;
            for l in 0..n {
                rhs += dov[i * n + l] * g5_real(l) * dov[l * n + j];
            }
            gw_err = gw_err.max((lhs - rhs).abs());
        }
    }
    let mut tr_neg_s = 0.0_f64;
    for i in 0..n {
        tr_neg_s += -s_real[i * n + i] - g5_real(i);
    }
    let index_trace_val = 0.5 * tr_neg_s;

    // Zero-mode chirality via exact diagonalization of V_0^T gamma_5 V_0 on ker(D_ov^T D_ov)
    let mut h_sq = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = 0.0;
            for l in 0..n {
                acc += dov[l * n + i] * dov[l * n + j];
            }
            h_sq[i * n + j] = acc;
        }
    }
    let (sq_eigs, sq_vecs) = real_symmetric_jacobi(&h_sq, n, true);
    let zero_cols: Vec<usize> = (0..n).filter(|&k| sq_eigs[k].max(0.0).sqrt() < 1e-6).collect();
    let mut n_plus = 0_i32;
    let mut n_minus = 0_i32;
    let mut chir_err = 0.0_f64;
    if !zero_cols.is_empty() {
        let m0 = zero_cols.len();
        let mut g5_sub = vec![0.0_f64; m0 * m0];
        for a in 0..m0 {
            let va = &sq_vecs[zero_cols[a] * n..(zero_cols[a] + 1) * n];
            for b in a..m0 {
                let vb = &sq_vecs[zero_cols[b] * n..(zero_cols[b] + 1) * n];
                let mut s = 0.0;
                for i in 0..n {
                    s += va[i] * vb[i] * g5_real(i);
                }
                g5_sub[a * m0 + b] = s;
                g5_sub[b * m0 + a] = s;
            }
        }
        let (ceigs, _) = real_symmetric_jacobi(&g5_sub, m0, false);
        for &ce in &ceigs {
            chir_err = chir_err.max((ce - 1.0).abs().min((ce + 1.0).abs()));
            if ce > 0.0 {
                n_plus += 1;
            } else {
                n_minus += 1;
            }
        }
    }

    // 3. Exact closed 2 pi global SU(2) center rotation g(theta) = exp(i (theta/2) sigma_3), theta in [0, 2 pi]:
    //    U_mu(theta, x) = g(theta) U_mu(1, x) g(theta)^dag, so U(2 pi) == U(0) identically while
    //    g(2 pi) = -I acts on the chiral subspace P_hat_+(U) of dimension k_chiral, probing the
    //    instanton Z_2 parity (-1)^{dim P_+} (the instanton-sector corollary of Witten's SU(2) anomaly,
    //    not an explicit lattice pi_4(SU(2)) large gauge transformation).
    let n_loop = 8;
    let total = links_1.len();
    let mut loop_closure_err = 0.0_f64;
    let mut v_zero = vec![0.0_f64; k_chiral * n];
    for k in 0..k_chiral {
        v_zero[k * n..(k + 1) * n].copy_from_slice(&vecs_r1[k * n..(k + 1) * n]);
    }
    let mut v_prev = v_zero.clone();
    let mut hol_sign = 1.0_f64;
    for step in 1..=n_loop {
        let theta = 2.0 * PI * (step as f64) / (n_loop as f64);
        let g_th = Quat::from_exp([0.0, 0.0, 0.5 * theta]);
        let mut rot_links = vec![[Quat::ID; 4]; total];
        for idx in 0..total {
            for mu in 0..4 {
                rot_links[idx][mu] = g_th.mul(links_1[idx][mu]).mul(g_th.conj()).normalize();
                if step == n_loop {
                    let a = rot_links[idx][mu];
                    let b = links_1[idx][mu];
                    let d = (a.a0 - b.a0).abs().max((a.a1 - b.a1).abs()).max((a.a2 - b.a2).abs()).max((a.a3 - b.a3).abs());
                    loop_closure_err = loop_closure_err.max(d);
                }
            }
        }
        let hw_t = build_d4_hw_su2_u1_bc(torus, &rot_links, None, ap_dir, 1.0, 1.0, gammas);
        let (rhw_t, _) = hw_su2_to_real_basis(&hw_t, ns, w8);
        let (et, vt) = real_symmetric_jacobi(&rhw_t, n, true);
        let kt = et.iter().filter(|&&v| v < 0.0).count();
        assert_eq!(kt, k_chiral, "Chiral dimension shifted along closed 2 pi SU(2) center rotation");
        let mut v_cur = vec![0.0_f64; k_chiral * n];
        for k in 0..k_chiral {
            v_cur[k * n..(k + 1) * n].copy_from_slice(&vt[k * n..(k + 1) * n]);
        }
        let mut ov = vec![0.0_f64; k_chiral * k_chiral];
        for i in 0..k_chiral {
            for j in 0..k_chiral {
                let mut acc = 0.0;
                for r in 0..n {
                    acc += v_prev[i * n + r] * v_cur[j * n + r];
                }
                ov[i * k_chiral + j] = acc;
            }
        }
        let (sg, _) = real_det_sign_and_log(&ov, k_chiral);
        hol_sign *= sg;
        v_prev = v_cur;
    }
    let mut ov_end = vec![0.0_f64; k_chiral * k_chiral];
    for i in 0..k_chiral {
        for j in 0..k_chiral {
            let mut acc = 0.0;
            for r in 0..n {
                acc += v_prev[i * n + r] * v_zero[j * n + r];
            }
            ov_end[i * k_chiral + j] = acc;
        }
    }
    let (sg_end, ld_end) = real_det_sign_and_log(&ov_end, k_chiral);
    assert!(ld_end.abs() < 1e-10, "Non-unitary closure on 2 pi loop: log|det|={ld_end}");
    let single_doublet_holonomy = hol_sign * sg_end;

    WittenFlowSectorReport {
        label: label.to_string(),
        expected_q_top,
        real_structure_max_imag_err: real_max_im,
        gw_relation_err: gw_err,
        index_trace_val,
        zero_mode_n_plus: n_plus,
        zero_mode_n_minus: n_minus,
        zero_mode_chirality_max_err: chir_err,
        chiral_subspace_dim: k_chiral,
        min_link_sum_norm,
        spectral_crossings: total_crossings,
        crossing_s_star,
        crossing_min_abs_eig,
        loop_closure_link_err: loop_closure_err,
        single_doublet_holonomy,
        quark_3_doublets_sign: single_doublet_holonomy.powi(3),
        sm_4_doublets_sign: single_doublet_holonomy.powi(4),
    }
}

#[derive(Clone, Debug)]
struct DomainWallSlicePoint {
    ls: usize,
    gw_defect_op_norm: f64,
    gw_defect_max_entry: f64,
    midpoint_trace_avg: f64,
    bound_2_exp_neg_alpha_ls: f64,
}

#[derive(Clone, Debug)]
struct DomainWallReport {
    label: String,
    m5: f64,
    a5: f64,
    transfer_hermiticity_err: f64,
    transfer_min_eig: f64,
    mobility_gap_alpha: f64,
    fit_alpha: f64,
    fit_r2: f64,
    decay_ratio_4_to_16: f64,
    slices: Vec<DomainWallSlicePoint>,
}

/// Evaluate live 5D Shamir/Kaplan `D_4` domain-wall transfer matrix `T(U)` across `L_s = 4, 8, 12, 16`
/// on a genuinely non-commuting `SU(2)` 4D `D_4` background (`dim = 256`).
fn evaluate_5d_domain_wall_slab(
    label: &str,
    torus: &D4Torus,
    su2_links: &[[Quat; 4]],
    gammas: &[[[C64; 4]; 4]; 5],
    m5: f64,
    a5: f64,
) -> DomainWallReport {
    let ns = torus.sites.len();
    let n = 8 * ns;
    let half = n / 2;
    // Build H_W = gamma_5 (D_W - m5 I), then recover D_W - m5 I = gamma_5 H_W and B = I + a5 (D_W - m5 I).
    let hw = build_d4_hw_su2_u1(torus, su2_links, None, 1.0, m5, gammas);
    let mut b_mat = vec![C64::ZERO; n * n];
    for s in 0..ns {
        for a in 0..4 {
            let g5 = if a < 2 { 1.0 } else { -1.0 };
            for ca in 0..2 {
                let r = 8 * s + 2 * a + ca;
                for col in 0..n {
                    let id = if r == col { C64::ONE } else { C64::ZERO };
                    b_mat[r * n + col] = id.add(hw[r * n + col].scale(g5 * a5));
                }
            }
        }
    }
    // Reorder indices into (+) chirality (a in 0..2) and (-) chirality (a in 2..4) blocks
    let mut plus_idx = Vec::with_capacity(half);
    let mut minus_idx = Vec::with_capacity(half);
    for s in 0..ns {
        for a in 0..2 {
            for c in 0..2 {
                plus_idx.push(8 * s + 2 * a + c);
            }
        }
        for a in 2..4 {
            for c in 0..2 {
                minus_idx.push(8 * s + 2 * a + c);
            }
        }
    }
    let mut b_pp = vec![C64::ZERO; half * half];
    let mut b_pm = vec![C64::ZERO; half * half];
    let mut b_mp = vec![C64::ZERO; half * half];
    let mut b_mm = vec![C64::ZERO; half * half];
    for i in 0..half {
        for j in 0..half {
            b_pp[i * half + j] = b_mat[plus_idx[i] * n + plus_idx[j]];
            b_pm[i * half + j] = b_mat[plus_idx[i] * n + minus_idx[j]];
            b_mp[i * half + j] = b_mat[minus_idx[i] * n + plus_idx[j]];
            b_mm[i * half + j] = b_mat[minus_idx[i] * n + minus_idx[j]];
        }
    }
    let (_, _, b_pp_inv) = complex_lu_log_det_and_inv(&b_pp, half);
    let t_pm_neg = cmat_mul(&b_pp_inv, &b_pm, half);
    let t_mp = cmat_mul(&b_mp, &b_pp_inv, half);
    let schur_sub = cmat_mul(&t_mp, &b_pm, half);

    // Exact Hermitian positive-definite Shamir transfer matrix T in (+, -) block basis
    let mut t_mat = vec![C64::ZERO; n * n];
    for i in 0..half {
        for j in 0..half {
            t_mat[i * n + j] = b_pp_inv[i * half + j];
            t_mat[i * n + (half + j)] = t_pm_neg[i * half + j].neg();
            t_mat[(half + i) * n + j] = t_mp[i * half + j];
            t_mat[(half + i) * n + (half + j)] = b_mm[i * half + j].sub(schur_sub[i * half + j]);
        }
    }
    let mut t_herm_err = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            t_herm_err = t_herm_err.max(t_mat[i * n + j].sub(t_mat[j * n + i].conj()).abs());
        }
    }
    let (t_eigs, t_vecs) = hermitian_jacobi(&t_mat, n);
    let transfer_min_eig = t_eigs[0];
    assert!(transfer_min_eig > 1e-9, "{label}: transfer matrix not positive definite: {transfer_min_eig}");
    let h_t_eigs: Vec<f64> = t_eigs.iter().map(|&lam| -lam.ln()).collect();
    let mobility_gap_alpha = h_t_eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);

    let ls_list: [usize; 4] = [4, 8, 12, 16];
    let mut slices = Vec::with_capacity(4);
    for &ls in &ls_list {
        // Spectral exact tanh((L_s / 2) H_T) -> T_s, then live GW residual matrix:
        //   Delta_GW = gamma_5 D_DW + D_DW gamma_5 - 2 D_DW gamma_5 D_DW = (1/2) gamma_5 (I - T_s^2)
        // Eigenvalues of (1/2) (I - T_s^2) are (1/2) sech^2((L_s / 2) |h_k|)!
        let mut op_norm = 0.0_f64;
        let mut trace_sum = 0.0_f64;
        let mut diag_sech2 = vec![0.0_f64; n];
        for k in 0..n {
            let x = 0.5 * (ls as f64) * h_t_eigs[k].abs();
            let r = (-2.0 * x).exp();
            let s2 = 4.0 * r / ((1.0 + r) * (1.0 + r));
            diag_sech2[k] = 0.5 * s2;
            op_norm = op_norm.max(0.5 * s2);
            trace_sum += s2;
        }
        // Explicitly reconstruct live T_s and Delta_GW(L_s) matrix and verify max-entry error vs (1/2) gamma_5 (I - T_s^2)
        let mut ts_mat = vec![C64::ZERO; n * n];
        for k in 0..n {
            let th = (0.5 * (ls as f64) * h_t_eigs[k]).tanh();
            let vk = &t_vecs[k * n..(k + 1) * n];
            for i in 0..n {
                let vi = vk[i].scale(th);
                for j in 0..n {
                    ts_mat[i * n + j] = ts_mat[i * n + j].add(vi.mul(vk[j].conj()));
                }
            }
        }
        // In (+, -) block basis, gamma_5 is +1 for i < half and -1 for i >= half
        let mut d_dw = vec![C64::ZERO; n * n];
        for i in 0..n {
            let gi = if i < half { 1.0 } else { -1.0 };
            for j in 0..n {
                let id = if i == j { C64::ONE } else { C64::ZERO };
                d_dw[i * n + j] = id.add(ts_mat[i * n + j].scale(gi)).scale(0.5);
            }
        }
        let mut g5_ddw = vec![C64::ZERO; n * n];
        for i in 0..n {
            let gi = if i < half { 1.0 } else { -1.0 };
            for j in 0..n {
                g5_ddw[i * n + j] = d_dw[i * n + j].scale(gi);
            }
        }
        let quad = cmat_mul(&d_dw, &g5_ddw, n);
        let mut max_entry = 0.0_f64;
        for i in 0..n {
            let gi = if i < half { 1.0 } else { -1.0 };
            for j in 0..n {
                let gj = if j < half { 1.0 } else { -1.0 };
                let lhs = d_dw[i * n + j].scale(gi + gj);
                let rhs = quad[i * n + j].scale(2.0);
                max_entry = max_entry.max(lhs.sub(rhs).abs());
            }
        }
        slices.push(DomainWallSlicePoint {
            ls,
            gw_defect_op_norm: op_norm,
            gw_defect_max_entry: max_entry,
            midpoint_trace_avg: trace_sum / (n as f64),
            bound_2_exp_neg_alpha_ls: 2.0 * (-(ls as f64) * mobility_gap_alpha).exp(),
        });
    }

    // Linear fit ln(gw_defect_op_norm) = a - fit_alpha * L_s across L_s in {4, 8, 12, 16}
    let xs: Vec<f64> = slices.iter().map(|p| p.ls as f64).collect();
    let ys: Vec<f64> = slices.iter().map(|p| p.gw_defect_op_norm.max(1e-300).ln()).collect();
    let mx = xs.iter().sum::<f64>() / (xs.len() as f64);
    let my = ys.iter().sum::<f64>() / (ys.len() as f64);
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut syy = 0.0;
    for i in 0..xs.len() {
        sxx += (xs[i] - mx) * (xs[i] - mx);
        sxy += (xs[i] - mx) * (ys[i] - my);
        syy += (ys[i] - my) * (ys[i] - my);
    }
    let slope = sxy / sxx;
    let fit_alpha = -slope;
    let fit_r2 = if syy > 1e-24 { (sxy * sxy) / (sxx * syy) } else { 0.0 };
    let decay_ratio = slices[0].gw_defect_op_norm / slices[3].gw_defect_op_norm.max(1e-300);

    DomainWallReport {
        label: label.to_string(),
        m5,
        a5,
        transfer_hermiticity_err: t_herm_err,
        transfer_min_eig,
        mobility_gap_alpha,
        fit_alpha,
        fit_r2,
        decay_ratio_4_to_16: decay_ratio,
        slices,
    }
}

// =================================================================================================
// 5. PART 3: L = 4 -> 6 -> 8 DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED SMG HMC SCALING
// =================================================================================================

fn build_oct_gammas() -> [[[f64; 8]; 8]; 7] {
    let entries: [&[(usize, usize)]; 7] = [
        &[(1, 0), (3, 2), (5, 4), (6, 7)],
        &[(2, 0), (1, 3), (6, 4), (7, 5)],
        &[(3, 0), (2, 1), (7, 4), (5, 6)],
        &[(4, 0), (1, 5), (2, 6), (3, 7)],
        &[(5, 0), (4, 1), (2, 7), (6, 3)],
        &[(6, 0), (7, 1), (4, 2), (3, 5)],
        &[(7, 0), (1, 6), (5, 2), (4, 3)],
    ];
    let mut g = [[[0.0_f64; 8]; 8]; 7];
    for (m, pairs) in entries.iter().enumerate() {
        for &(i, j) in *pairs {
            g[m][i][j] = 1.0;
            g[m][j][i] = -1.0;
        }
    }
    g
}

fn build_site_yukawa(
    phi: &[f64; 8],
    eps_x: f64,
    g_smg: f64,
    m_break: f64,
    gammas: &[[[f64; 8]; 8]; 7],
) -> [[f64; 8]; 8] {
    let mut a = [[0.0_f64; 8]; 8];
    for i in 0..8 {
        a[i][i] = g_smg * phi[0];
    }
    for m in 0..7 {
        let mut coeff = g_smg * eps_x * phi[m + 1];
        if m == 0 {
            coeff += m_break * eps_x;
        }
        if coeff == 0.0 {
            continue;
        }
        for i in 0..8 {
            for j in 0..8 {
                let v = gammas[m][i][j];
                if v != 0.0 {
                    a[i][j] += coeff * v;
                }
            }
        }
    }
    a
}

fn invert_real_8x8(a: &[[f64; 8]; 8]) -> ([[f64; 8]; 8], f64) {
    let mut m = *a;
    let mut inv = [[0.0_f64; 8]; 8];
    for i in 0..8 {
        inv[i][i] = 1.0;
    }
    let mut log_abs = 0.0_f64;
    for col in 0..8 {
        let mut piv = col;
        let mut max_v = m[col][col].abs();
        for row in (col + 1)..8 {
            let v = m[row][col].abs();
            if v > max_v {
                max_v = v;
                piv = row;
            }
        }
        assert!(max_v > 1e-14, "Singular 8x8 Yukawa block");
        if piv != col {
            m.swap(col, piv);
            inv.swap(col, piv);
        }
        let diag = m[col][col];
        log_abs += diag.abs().ln();
        let inv_d = 1.0 / diag;
        for j in 0..8 {
            m[col][j] *= inv_d;
            inv[col][j] *= inv_d;
        }
        for row in 0..8 {
            if row == col {
                continue;
            }
            let f = m[row][col];
            if f == 0.0 {
                continue;
            }
            for j in 0..8 {
                m[row][j] -= f * m[col][j];
                inv[row][j] -= f * inv[col][j];
            }
        }
    }
    (inv, log_abs)
}

#[derive(Clone, Copy, Debug)]
struct SmgLattice2D {
    l: usize,
    vol: usize,
    n_half: usize,
}

impl SmgLattice2D {
    fn new(l: usize) -> Self {
        Self { l, vol: l * l, n_half: (l * l) / 2 }
    }
    #[inline]
    fn coords(&self, site: usize) -> [usize; 2] {
        [site % self.l, site / self.l]
    }
    #[inline]
    fn site_of(&self, x: usize, t: usize) -> usize {
        t * self.l + x
    }
    #[inline]
    fn parity(&self, site: usize) -> usize {
        let [x, t] = self.coords(site);
        (x + t) & 1
    }
    #[inline]
    fn eps(&self, site: usize) -> f64 {
        if self.parity(site) == 0 { 1.0 } else { -1.0 }
    }
    #[inline]
    fn fwd(&self, site: usize, mu: usize) -> (usize, f64) {
        let [x, t] = self.coords(site);
        if mu == 0 {
            (self.site_of((x + 1) % self.l, t), 1.0)
        } else {
            let bc = if t + 1 == self.l { -1.0 } else { 1.0 };
            (self.site_of(x, (t + 1) % self.l), bc)
        }
    }
    #[inline]
    fn bwd(&self, site: usize, mu: usize) -> (usize, f64) {
        let [x, t] = self.coords(site);
        if mu == 0 {
            (self.site_of((x + self.l - 1) % self.l, t), 1.0)
        } else {
            let bc = if t == 0 { -1.0 } else { 1.0 };
            (self.site_of(x, (t + self.l - 1) % self.l), bc)
        }
    }
    #[inline]
    fn eta(&self, site: usize, mu: usize) -> f64 {
        if mu == 0 {
            1.0
        } else if (self.coords(site)[0] & 1) == 0 {
            1.0
        } else {
            -1.0
        }
    }
    #[inline]
    fn link_idx(&self, site: usize, mu: usize) -> usize {
        site * 2 + mu
    }
    fn even_odd_maps(&self) -> (Vec<usize>, Vec<usize>, Vec<usize>) {
        let mut evens = Vec::with_capacity(self.n_half);
        let mut odds = Vec::with_capacity(self.n_half);
        let mut local = vec![0_usize; self.vol];
        for s in 0..self.vol {
            if self.parity(s) == 0 {
                local[s] = evens.len();
                evens.push(s);
            } else {
                local[s] = odds.len();
                odds.push(s);
            }
        }
        (evens, odds, local)
    }
}

#[derive(Clone, Debug)]
struct SmgFieldConfig {
    links: Vec<Quat>,
    rotors: Vec<[f64; 8]>,
}

impl SmgFieldConfig {
    fn random(lat: &SmgLattice2D, rng: &mut SplitMix64) -> Self {
        let mut links = Vec::with_capacity(lat.vol * 2);
        for _ in 0..(lat.vol * 2) {
            links.push(Quat::sample_stream(rng));
        }
        let mut rotors = Vec::with_capacity(lat.vol);
        for _ in 0..lat.vol {
            let mut v = [0.0; 8];
            let mut n2 = 0.0;
            for x in &mut v {
                *x = rng.next_normal();
                n2 += *x * *x;
            }
            let inv = 1.0 / n2.sqrt();
            for x in &mut v {
                *x *= inv;
            }
            rotors.push(v);
        }
        Self { links, rotors }
    }
}

#[derive(Clone, Copy, Debug)]
struct SmgParams {
    beta_g: f64,
    g_smg: f64,
    kappa_rotor: f64,
    m_break: f64,
    h_pin: f64,
}

#[inline]
fn dot8(a: &[f64; 8], b: &[f64; 8]) -> f64 {
    let mut s = 0.0;
    for i in 0..8 {
        s += a[i] * b[i];
    }
    s
}

fn gauge_action_and_plaq(lat: &SmgLattice2D, cfg: &SmgFieldConfig, beta_g: f64) -> (f64, f64) {
    let mut sum_p = 0.0;
    for x in 0..lat.vol {
        let (x0, _) = lat.fwd(x, 0);
        let (x1, _) = lat.fwd(x, 1);
        let p = cfg.links[lat.link_idx(x, 0)]
            .mul(cfg.links[lat.link_idx(x0, 1)])
            .mul(cfg.links[lat.link_idx(x1, 0)].conj())
            .mul(cfg.links[lat.link_idx(x, 1)].conj());
        sum_p += p.a0;
    }
    (-beta_g * sum_p, sum_p / (lat.vol as f64))
}

fn gauge_staple_sum(lat: &SmgLattice2D, cfg: &SmgFieldConfig, x: usize, mu: usize) -> Quat {
    let nu = 1 - mu;
    let (x_mu, _) = lat.fwd(x, mu);
    let (x_nu, _) = lat.fwd(x, nu);
    let fwd_st = cfg.links[lat.link_idx(x_mu, nu)]
        .mul(cfg.links[lat.link_idx(x_nu, mu)].conj())
        .mul(cfg.links[lat.link_idx(x, nu)].conj());
    let (x_mnu, _) = lat.bwd(x, nu);
    let (x_mu_mnu, _) = lat.bwd(x_mu, nu);
    let bwd_st = cfg.links[lat.link_idx(x_mu_mnu, nu)].conj()
        .mul(cfg.links[lat.link_idx(x_mnu, mu)].conj())
        .mul(cfg.links[lat.link_idx(x_mnu, nu)]);
    fwd_st.add(bwd_st)
}

fn rotor_action_and_nn(lat: &SmgLattice2D, cfg: &SmgFieldConfig, kappa: f64, h_pin: f64) -> (f64, f64) {
    let mut nn_sum = 0.0;
    let mut pin_sum = 0.0;
    for x in 0..lat.vol {
        pin_sum += cfg.rotors[x][1];
        for mu in 0..2 {
            let (y, _) = lat.fwd(x, mu);
            nn_sum += dot8(&cfg.rotors[x], &cfg.rotors[y]);
        }
    }
    (-kappa * nn_sum - h_pin * pin_sum, nn_sum / ((2 * lat.vol) as f64))
}

struct SchurCore {
    evens: Vec<usize>,
    odds: Vec<usize>,
    local: Vec<usize>,
    a_even_inv: Vec<[[f64; 8]; 8]>,
    keo_by_e: Vec<Vec<(usize, [[C64; 2]; 2])>>,
    koe_by_e: Vec<Vec<(usize, [[C64; 2]; 2])>>,
    log_det_ee: f64,
    schur: Vec<C64>,
    nd: usize,
}

fn build_schur_core(
    lat: &SmgLattice2D,
    cfg: &SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> SchurCore {
    let (evens, odds, local) = lat.even_odd_maps();
    let nh = lat.n_half;
    let nd = 16 * nh;

    let mut a_even_inv = Vec::with_capacity(nh);
    let mut log_det_ee = 0.0_f64;
    for &xe in &evens {
        let ae = build_site_yukawa(&cfg.rotors[xe], lat.eps(xe), p.g_smg, p.m_break, gammas);
        let (inv, la) = invert_real_8x8(&ae);
        a_even_inv.push(inv);
        log_det_ee += 2.0 * la;
    }

    let mut schur = vec![C64::ZERO; nd * nd];
    for (io, &xo) in odds.iter().enumerate() {
        let ao = build_site_yukawa(&cfg.rotors[xo], lat.eps(xo), p.g_smg, p.m_break, gammas);
        for c in 0..2 {
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let v = ao[f1][f2];
                    if v != 0.0 {
                        schur[(io * 16 + c * 8 + f1) * nd + (io * 16 + c * 8 + f2)] = C64::new(v, 0.0);
                    }
                }
            }
        }
    }

    let mut keo_by_e: Vec<Vec<(usize, [[C64; 2]; 2])>> = vec![Vec::with_capacity(4); nh];
    let mut koe_by_e: Vec<Vec<(usize, [[C64; 2]; 2])>> = vec![Vec::with_capacity(4); nh];
    for (ie, &xe) in evens.iter().enumerate() {
        for mu in 0..2 {
            let eta_e = lat.eta(xe, mu);
            let (yo, bc_f) = lat.fwd(xe, mu);
            let io_f = local[yo];
            let coef_f = 0.5 * eta_e * bc_f;
            let u_f = cfg.links[lat.link_idx(xe, mu)].to_mat2();
            let u_f_dag = cfg.links[lat.link_idx(xe, mu)].conj().to_mat2();
            keo_by_e[ie].push((io_f, mat2_scale(u_f, coef_f)));
            koe_by_e[ie].push((io_f, mat2_scale(u_f_dag, -coef_f)));

            let (yo_b, bc_b) = lat.bwd(xe, mu);
            let io_b = local[yo_b];
            let eta_b = lat.eta(yo_b, mu);
            let coef_b = 0.5 * eta_b * bc_b;
            let u_b = cfg.links[lat.link_idx(yo_b, mu)].to_mat2();
            let u_b_dag = cfg.links[lat.link_idx(yo_b, mu)].conj().to_mat2();
            keo_by_e[ie].push((io_b, mat2_scale(u_b_dag, -coef_b)));
            koe_by_e[ie].push((io_b, mat2_scale(u_b, coef_b)));
        }
        let inv_e = &a_even_inv[ie];
        for &(io1, m_oe) in &koe_by_e[ie] {
            for &(io2, m_eo) in &keo_by_e[ie] {
                let prod = mat2_mul(m_oe, m_eo);
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        let pc = prod[c1][c2];
                        if pc.re == 0.0 && pc.im == 0.0 {
                            continue;
                        }
                        for f1 in 0..8 {
                            for f2 in 0..8 {
                                let ainv = inv_e[f1][f2];
                                if ainv == 0.0 {
                                    continue;
                                }
                                let r = io1 * 16 + c1 * 8 + f1;
                                let col = io2 * 16 + c2 * 8 + f2;
                                schur[r * nd + col] = schur[r * nd + col].sub(pc.scale(ainv));
                            }
                        }
                    }
                }
            }
        }
    }

    SchurCore { evens, odds, local, a_even_inv, keo_by_e, koe_by_e, log_det_ee, schur, nd }
}

/// Fast log-det only (no matrix inversion) for Metropolis HMC accept/reject.
fn eval_fermion_log_det_only(
    lat: &SmgLattice2D,
    cfg: &SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (f64, f64) {
    let sc = build_schur_core(lat, cfg, p, gammas);
    let (la_s, ph_s) = complex_lu_log_det(&sc.schur, sc.nd);
    (sc.log_det_ee + la_s, ph_s)
}

/// Fast partial-block Schur force evaluator: computes ONLY `S^{-1}`, neighbor `G_{eo}`/`G_{oe}` blocks
/// needed for gauge forces, and diagonal `G_{ee}`/`G_{oo}` blocks needed for rotor forces.
/// Mathematically identical (to `< 1e-13`) to full `M^{-1}` inversion, 5x faster on `L = 6, 8`!
fn compute_hmc_forces_fast(
    lat: &SmgLattice2D,
    cfg: &SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (Vec<[f64; 3]>, Vec<[f64; 8]>, f64) {
    let mut g_force = vec![[0.0_f64; 3]; lat.vol * 2];
    let mut r_force = vec![[0.0_f64; 8]; lat.vol];

    // 1. Gauge Wilson plaquette force
    for x in 0..lat.vol {
        for mu in 0..2 {
            let st = gauge_staple_sum(lat, cfg, x, mu);
            let uv = cfg.links[lat.link_idx(x, mu)].mul(st).to_mat2();
            let idx = lat.link_idx(x, mu);
            for k in 0..3 {
                g_force[idx][k] = 0.5 * p.beta_g * re_tr_i_sigma(k, uv);
            }
        }
    }

    // 2. Bosonic rotor hopping & pinning force
    for x in 0..lat.vol {
        let mut f_raw = [0.0_f64; 8];
        if p.kappa_rotor != 0.0 {
            for mu in 0..2 {
                let (yf, _) = lat.fwd(x, mu);
                let (yb, _) = lat.bwd(x, mu);
                for a in 0..8 {
                    f_raw[a] += p.kappa_rotor * (cfg.rotors[yf][a] + cfg.rotors[yb][a]);
                }
            }
        }
        if p.h_pin != 0.0 {
            f_raw[1] += p.h_pin;
        }
        r_force[x] = f_raw;
    }

    // 3. Exact unquenched dynamical fermion forces via Schur blocks
    let sc = build_schur_core(lat, cfg, p, gammas);
    let (la_s, _, s_inv) = complex_lu_log_det_and_inv(&sc.schur, sc.nd);
    let log_det = sc.log_det_ee + la_s;
    let nd = sc.nd;

    // Odd-site rotor forces directly from diagonal 16x16 blocks of S^{-1} = G_{oo}
    for (io, &xo) in sc.odds.iter().enumerate() {
        let eps_x = lat.eps(xo);
        let mut g_loc = [[0.0_f64; 8]; 8];
        for c in 0..2 {
            for f1 in 0..8 {
                let r = io * 16 + c * 8 + f1;
                for f2 in 0..8 {
                    g_loc[f1][f2] += s_inv[r * nd + (io * 16 + c * 8 + f2)].re;
                }
            }
        }
        let mut tr_id = 0.0;
        for f in 0..8 {
            tr_id += g_loc[f][f];
        }
        r_force[xo][0] += p.g_smg * tr_id;
        for m in 0..7 {
            let mut tr_gm = 0.0;
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let v = gammas[m][f2][f1];
                    if v != 0.0 {
                        tr_gm += g_loc[f1][f2] * v;
                    }
                }
            }
            r_force[xo][m + 1] += p.g_smg * eps_x * tr_gm;
        }
    }

    // For each even site xe:
    //   Compute ONLY the 4 neighbor 16x16 blocks of G_{eo}(xe, yo_nb) and G_{oe}(yo_nb, xe),
    //   AND the single diagonal 16x16 block G_{ee}(xe, xe)!
    for (ie, &xe) in sc.evens.iter().enumerate() {
        let inv_e = &sc.a_even_inv[ie];
        let mut nb_odds: Vec<usize> = Vec::with_capacity(4);
        for &(io_nb, _) in &sc.keo_by_e[ie] {
            if !nb_odds.contains(&io_nb) {
                nb_odds.push(io_nb);
            }
        }
        // Map each distinct neighbor io_nb -> G_eo(xe, io_nb) (`16x16`) and G_oe(io_nb, xe) (`16x16`)
        let mut geo_blocks: Vec<(usize, [[C64; 16]; 16])> = Vec::with_capacity(nb_odds.len());
        let mut goe_blocks: Vec<(usize, [[C64; 16]; 16])> = Vec::with_capacity(nb_odds.len());

        for &io_col in &nb_odds {
            // tmp[16][16] = sum_{io_k} K_eo(ie, io_k) * S^{-1}(io_k, io_col)
            let mut tmp = [[C64::ZERO; 16]; 16];
            for &(io_k, m2) in &sc.keo_by_e[ie] {
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        let w = m2[c1][c2];
                        if w.re == 0.0 && w.im == 0.0 {
                            continue;
                        }
                        for f1 in 0..8 {
                            let s_row = (io_k * 16 + c2 * 8 + f1) * nd + io_col * 16;
                            for idx2 in 0..16 {
                                tmp[c1 * 8 + f1][idx2] =
                                    tmp[c1 * 8 + f1][idx2].add(w.mul(s_inv[s_row + idx2]));
                            }
                        }
                    }
                }
            }
            // G_eo(ie, io_col) = -D_ee^{-1}[ie] * tmp
            let mut blk_eo = [[C64::ZERO; 16]; 16];
            for c in 0..2 {
                for f1 in 0..8 {
                    for f2 in 0..8 {
                        let ainv = -inv_e[f1][f2];
                        if ainv == 0.0 {
                            continue;
                        }
                        for idx2 in 0..16 {
                            blk_eo[c * 8 + f1][idx2] =
                                blk_eo[c * 8 + f1][idx2].add(tmp[c * 8 + f2][idx2].scale(ainv));
                        }
                    }
                }
            }
            geo_blocks.push((io_col, blk_eo));

            // S_koe(io_col, ie) = sum_{io_k} S^{-1}(io_col, io_k) * K_oe(io_k, ie)
            let mut sk = [[C64::ZERO; 16]; 16];
            for &(io_k, m2) in &sc.koe_by_e[ie] {
                for idx1 in 0..16 {
                    let s_row = (io_col * 16 + idx1) * nd + io_k * 16;
                    for c2 in 0..2 {
                        for c1 in 0..2 {
                            let w = m2[c1][c2];
                            if w.re == 0.0 && w.im == 0.0 {
                                continue;
                            }
                            for f in 0..8 {
                                sk[idx1][c2 * 8 + f] =
                                    sk[idx1][c2 * 8 + f].add(s_inv[s_row + c1 * 8 + f].mul(w));
                            }
                        }
                    }
                }
            }
            // G_oe(io_col, ie) = -sk * D_ee^{-1}[ie]
            let mut blk_oe = [[C64::ZERO; 16]; 16];
            for idx1 in 0..16 {
                for c in 0..2 {
                    for f2 in 0..8 {
                        let mut acc = C64::ZERO;
                        for f1 in 0..8 {
                            let ainv = -inv_e[f1][f2];
                            if ainv != 0.0 {
                                acc = acc.add(sk[idx1][c * 8 + f1].scale(ainv));
                            }
                        }
                        blk_oe[idx1][c * 8 + f2] = acc;
                    }
                }
            }
            goe_blocks.push((io_col, blk_oe));
        }

        // Even-site diagonal block G_ee(ie, ie) = D_ee^{-1}[ie] - (sum_{io_k} G_eo(ie, io_k) K_oe(io_k, ie)) D_ee^{-1}[ie]
        let mut geo_koe = [[C64::ZERO; 16]; 16];
        for &(io_k, m2) in &sc.koe_by_e[ie] {
            let blk = &geo_blocks.iter().find(|&&(k, _)| k == io_k).unwrap().1;
            for idx1 in 0..16 {
                for c2 in 0..2 {
                    for c1 in 0..2 {
                        let w = m2[c1][c2];
                        if w.re == 0.0 && w.im == 0.0 {
                            continue;
                        }
                        for f in 0..8 {
                            geo_koe[idx1][c2 * 8 + f] =
                                geo_koe[idx1][c2 * 8 + f].add(blk[idx1][c1 * 8 + f].mul(w));
                        }
                    }
                }
            }
        }
        let mut g_loc = [[0.0_f64; 8]; 8];
        for c in 0..2 {
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let mut val = inv_e[f1][f2];
                    for f_mid in 0..8 {
                        let ainv = -inv_e[f_mid][f2];
                        if ainv != 0.0 {
                            val += geo_koe[c * 8 + f1][c * 8 + f_mid].re * ainv;
                        }
                    }
                    g_loc[f1][f2] += val;
                }
            }
        }
        let eps_x = lat.eps(xe);
        let mut tr_id = 0.0;
        for f in 0..8 {
            tr_id += g_loc[f][f];
        }
        r_force[xe][0] += p.g_smg * tr_id;
        for m in 0..7 {
            let mut tr_gm = 0.0;
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let v = gammas[m][f2][f1];
                    if v != 0.0 {
                        tr_gm += g_loc[f1][f2] * v;
                    }
                }
            }
            r_force[xe][m + 1] += p.g_smg * eps_x * tr_gm;
        }

        // Accumulate gauge fermion forces on all 4 links touching even site xe:
        // (1) forward links (xe -> yo_f): link_idx(xe, mu)
        // (2) backward links (yo_b -> xe): link_idx(yo_b, mu)
        for mu in 0..2 {
            // Forward link U_{xe, mu}: x = xe, y = yo_f
            let eta_e = lat.eta(xe, mu);
            let (yo_f, bc_f) = lat.fwd(xe, mu);
            let io_f = sc.local[yo_f];
            let coef_f = 0.5 * eta_e * bc_f;
            let u_f = cfg.links[lat.link_idx(xe, mu)].to_mat2();
            let u_f_dag = cfg.links[lat.link_idx(xe, mu)].conj().to_mat2();
            let b_oe = &goe_blocks.iter().find(|&&(k, _)| k == io_f).unwrap().1;
            let b_eo = &geo_blocks.iter().find(|&&(k, _)| k == io_f).unwrap().1;
            let mut sum_gyx = mat2_zero();
            let mut sum_gxy = mat2_zero();
            for f in 0..8 {
                for ca in 0..2 {
                    for cb in 0..2 {
                        sum_gyx[ca][cb] = sum_gyx[ca][cb].add(b_oe[ca * 8 + f][cb * 8 + f]);
                        sum_gxy[ca][cb] = sum_gxy[ca][cb].add(b_eo[ca * 8 + f][cb * 8 + f]);
                    }
                }
            }
            let w_f = mat2_add(mat2_mul(u_f, sum_gyx), mat2_mul(sum_gxy, u_f_dag));
            let l_f = lat.link_idx(xe, mu);
            for k in 0..3 {
                g_force[l_f][k] += coef_f * re_tr_i_sigma(k, w_f);
            }

            // Backward link U_{yo_b, mu}: x = yo_b (odd), y = xe (even)
            let (yo_b, bc_b) = lat.bwd(xe, mu);
            let io_b = sc.local[yo_b];
            let eta_b = lat.eta(yo_b, mu);
            let coef_b = 0.5 * eta_b * bc_b;
            let u_b = cfg.links[lat.link_idx(yo_b, mu)].to_mat2();
            let u_b_dag = cfg.links[lat.link_idx(yo_b, mu)].conj().to_mat2();
            let b_eo_b = &geo_blocks.iter().find(|&&(k, _)| k == io_b).unwrap().1; // G(y=xe, x=yo_b)
            let b_oe_b = &goe_blocks.iter().find(|&&(k, _)| k == io_b).unwrap().1; // G(x=yo_b, y=xe)
            let mut sum_gyx_b = mat2_zero();
            let mut sum_gxy_b = mat2_zero();
            for f in 0..8 {
                for ca in 0..2 {
                    for cb in 0..2 {
                        sum_gyx_b[ca][cb] = sum_gyx_b[ca][cb].add(b_eo_b[ca * 8 + f][cb * 8 + f]);
                        sum_gxy_b[ca][cb] = sum_gxy_b[ca][cb].add(b_oe_b[ca * 8 + f][cb * 8 + f]);
                    }
                }
            }
            let w_b = mat2_add(mat2_mul(u_b, sum_gyx_b), mat2_mul(sum_gxy_b, u_b_dag));
            let l_b = lat.link_idx(yo_b, mu);
            for k in 0..3 {
                g_force[l_b][k] += coef_b * re_tr_i_sigma(k, w_b);
            }
        }
    }

    // Project rotor forces onto tangent space T_{phi_x} S^7
    for x in 0..lat.vol {
        let proj = dot8(&r_force[x], &cfg.rotors[x]);
        for a in 0..8 {
            r_force[x][a] -= proj * cfg.rotors[x][a];
        }
    }

    (g_force, r_force, log_det)
}

/// Full inverse `M^{-1}` via Schur blocks (used only once per measurement, not inside leapfrog).
fn eval_fermion_full_inv(
    lat: &SmgLattice2D,
    cfg: &SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (f64, f64, Vec<C64>) {
    let sc = build_schur_core(lat, cfg, p, gammas);
    let (la_s, phase_s, s_inv) = complex_lu_log_det_and_inv(&sc.schur, sc.nd);
    let log_abs_det = sc.log_det_ee + la_s;
    let dim = 16 * lat.vol;
    let nd = sc.nd;
    let nh = lat.n_half;
    let mut inv_full = vec![C64::ZERO; dim * dim];

    for (io1, &xo1) in sc.odds.iter().enumerate() {
        for (io2, &xo2) in sc.odds.iter().enumerate() {
            for idx1 in 0..16 {
                for idx2 in 0..16 {
                    inv_full[(xo1 * 16 + idx1) * dim + (xo2 * 16 + idx2)] =
                        s_inv[(io1 * 16 + idx1) * nd + (io2 * 16 + idx2)];
                }
            }
        }
    }
    let mut g_eo = vec![C64::ZERO; nd * nd];
    for ie in 0..nh {
        let inv_e = &sc.a_even_inv[ie];
        let mut tmp = vec![C64::ZERO; 16 * nd];
        for &(io_nb, m2) in &sc.keo_by_e[ie] {
            for c1 in 0..2 {
                for c2 in 0..2 {
                    let w = m2[c1][c2];
                    if w.re == 0.0 && w.im == 0.0 {
                        continue;
                    }
                    for f in 0..8 {
                        let s_row = &s_inv[(io_nb * 16 + c2 * 8 + f) * nd..(io_nb * 16 + c2 * 8 + f + 1) * nd];
                        let t_row = &mut tmp[(c1 * 8 + f) * nd..(c1 * 8 + f + 1) * nd];
                        for col in 0..nd {
                            t_row[col] = t_row[col].add(w.mul(s_row[col]));
                        }
                    }
                }
            }
        }
        for c in 0..2 {
            for f1 in 0..8 {
                let dst = &mut g_eo[(ie * 16 + c * 8 + f1) * nd..(ie * 16 + c * 8 + f1 + 1) * nd];
                for f2 in 0..8 {
                    let ainv = -inv_e[f1][f2];
                    if ainv == 0.0 {
                        continue;
                    }
                    let t_row = &tmp[(c * 8 + f2) * nd..(c * 8 + f2 + 1) * nd];
                    for col in 0..nd {
                        dst[col] = dst[col].add(t_row[col].scale(ainv));
                    }
                }
            }
        }
    }
    for (ie, &xe) in sc.evens.iter().enumerate() {
        for (io, &xo) in sc.odds.iter().enumerate() {
            for idx1 in 0..16 {
                for idx2 in 0..16 {
                    inv_full[(xe * 16 + idx1) * dim + (xo * 16 + idx2)] =
                        g_eo[(ie * 16 + idx1) * nd + (io * 16 + idx2)];
                }
            }
        }
    }
    for (ie, &xe) in sc.evens.iter().enumerate() {
        let inv_e = &sc.a_even_inv[ie];
        let mut s_koe = vec![C64::ZERO; nd * 16];
        let mut geo_koe = vec![C64::ZERO; nd * 16];
        for &(io_nb, m2) in &sc.koe_by_e[ie] {
            for r in 0..nd {
                for c2 in 0..2 {
                    for c1 in 0..2 {
                        let w = m2[c1][c2];
                        if w.re == 0.0 && w.im == 0.0 {
                            continue;
                        }
                        for f in 0..8 {
                            let ci = io_nb * 16 + c1 * 8 + f;
                            s_koe[r * 16 + c2 * 8 + f] =
                                s_koe[r * 16 + c2 * 8 + f].add(s_inv[r * nd + ci].mul(w));
                            geo_koe[r * 16 + c2 * 8 + f] =
                                geo_koe[r * 16 + c2 * 8 + f].add(g_eo[r * nd + ci].mul(w));
                        }
                    }
                }
            }
        }
        for (io_r, &xo_r) in sc.odds.iter().enumerate() {
            for idx1 in 0..16 {
                let r = io_r * 16 + idx1;
                for c in 0..2 {
                    for f2 in 0..8 {
                        let mut acc = C64::ZERO;
                        for f1 in 0..8 {
                            let ainv = -inv_e[f1][f2];
                            if ainv != 0.0 {
                                acc = acc.add(s_koe[r * 16 + c * 8 + f1].scale(ainv));
                            }
                        }
                        inv_full[(xo_r * 16 + idx1) * dim + (xe * 16 + c * 8 + f2)] = acc;
                    }
                }
            }
        }
        for (ie_r, &xe_r) in sc.evens.iter().enumerate() {
            for idx1 in 0..16 {
                let r = ie_r * 16 + idx1;
                for c in 0..2 {
                    for f2 in 0..8 {
                        let mut acc = if ie_r == ie && (idx1 / 8) == c {
                            C64::new(inv_e[idx1 % 8][f2], 0.0)
                        } else {
                            C64::ZERO
                        };
                        for f1 in 0..8 {
                            let ainv = -inv_e[f1][f2];
                            if ainv != 0.0 {
                                acc = acc.add(geo_koe[r * 16 + c * 8 + f1].scale(ainv));
                            }
                        }
                        inv_full[(xe_r * 16 + idx1) * dim + (xe * 16 + c * 8 + f2)] = acc;
                    }
                }
            }
        }
    }
    (log_abs_det, phase_s, inv_full)
}

fn total_potential(
    lat: &SmgLattice2D,
    cfg: &SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> f64 {
    let (sg, _) = gauge_action_and_plaq(lat, cfg, p.beta_g);
    let (sr, _) = rotor_action_and_nn(lat, cfg, p.kappa_rotor, p.h_pin);
    let (la, _) = eval_fermion_log_det_only(lat, cfg, p, gammas);
    sg + sr - la
}

fn kinetic_energy(p_g: &[[f64; 3]], p_r: &[[f64; 8]]) -> f64 {
    let mut ke = 0.0;
    for pg in p_g {
        ke += 0.5 * (pg[0] * pg[0] + pg[1] * pg[1] + pg[2] * pg[2]);
    }
    for pr in p_r {
        ke += 0.5 * dot8(pr, pr);
    }
    ke
}

fn leapfrog_trajectory(
    lat: &SmgLattice2D,
    cfg: &mut SmgFieldConfig,
    p_g: &mut [[f64; 3]],
    p_r: &mut [[f64; 8]],
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
    dt: f64,
    n_steps: usize,
) -> (f64, f64) {
    let (mut fg, mut fr, log_det_start) = compute_hmc_forces_fast(lat, cfg, p, gammas);
    let mut log_det_end = log_det_start;
    for step in 0..n_steps {
        let half_dt = if step == 0 { 0.5 * dt } else { dt };
        for i in 0..p_g.len() {
            for k in 0..3 {
                p_g[i][k] += half_dt * fg[i][k];
            }
        }
        for x in 0..lat.vol {
            for a in 0..8 {
                p_r[x][a] += half_dt * fr[x][a];
            }
            let pr_dot = dot8(&p_r[x], &cfg.rotors[x]);
            for a in 0..8 {
                p_r[x][a] -= pr_dot * cfg.rotors[x][a];
            }
        }
        for i in 0..cfg.links.len() {
            let step_q = Quat::from_exp([dt * p_g[i][0], dt * p_g[i][1], dt * p_g[i][2]]);
            cfg.links[i] = step_q.mul(cfg.links[i]).normalize();
        }
        for x in 0..lat.vol {
            let speed = dot8(&p_r[x], &p_r[x]).sqrt();
            if speed > 1e-14 {
                let theta = speed * dt;
                let c = theta.cos();
                let s = theta.sin();
                let phi0 = cfg.rotors[x];
                let mut u = [0.0; 8];
                for a in 0..8 {
                    u[a] = p_r[x][a] / speed;
                }
                let mut phi1 = [0.0; 8];
                let mut pr1 = [0.0; 8];
                for a in 0..8 {
                    phi1[a] = c * phi0[a] + s * u[a];
                    pr1[a] = speed * (-s * phi0[a] + c * u[a]);
                }
                let n1 = dot8(&phi1, &phi1).sqrt();
                for a in 0..8 {
                    phi1[a] /= n1;
                }
                let d1 = dot8(&pr1, &phi1);
                for a in 0..8 {
                    pr1[a] -= d1 * phi1[a];
                }
                cfg.rotors[x] = phi1;
                p_r[x] = pr1;
            }
        }
        let (fg_next, fr_next, ld_next) = compute_hmc_forces_fast(lat, cfg, p, gammas);
        fg = fg_next;
        fr = fr_next;
        log_det_end = ld_next;
    }
    for i in 0..p_g.len() {
        for k in 0..3 {
            p_g[i][k] += 0.5 * dt * fg[i][k];
        }
    }
    for x in 0..lat.vol {
        for a in 0..8 {
            p_r[x][a] += 0.5 * dt * fr[x][a];
        }
        let pr_dot = dot8(&p_r[x], &cfg.rotors[x]);
        for a in 0..8 {
            p_r[x][a] -= pr_dot * cfg.rotors[x][a];
        }
    }
    (log_det_start, log_det_end)
}

fn hmc_step(
    lat: &SmgLattice2D,
    cfg: &mut SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
    rng: &mut SplitMix64,
    dt: f64,
    n_steps: usize,
) -> (bool, f64) {
    let mut p_g = vec![[0.0_f64; 3]; cfg.links.len()];
    for pg in &mut p_g {
        pg[0] = rng.next_normal();
        pg[1] = rng.next_normal();
        pg[2] = rng.next_normal();
    }
    let mut p_r = vec![[0.0_f64; 8]; lat.vol];
    for x in 0..lat.vol {
        for a in 0..8 {
            p_r[x][a] = rng.next_normal();
        }
        let d = dot8(&p_r[x], &cfg.rotors[x]);
        for a in 0..8 {
            p_r[x][a] -= d * cfg.rotors[x][a];
        }
    }
    let ke0 = kinetic_energy(&p_g, &p_r);
    let (sg0, _) = gauge_action_and_plaq(lat, cfg, p.beta_g);
    let (sr0, _) = rotor_action_and_nn(lat, cfg, p.kappa_rotor, p.h_pin);
    let mut trial = cfg.clone();
    let (la0, la1) = leapfrog_trajectory(lat, &mut trial, &mut p_g, &mut p_r, p, gammas, dt, n_steps);
    let h0 = ke0 + sg0 + sr0 - la0;
    let (sg1, _) = gauge_action_and_plaq(lat, &trial, p.beta_g);
    let (sr1, _) = rotor_action_and_nn(lat, &trial, p.kappa_rotor, p.h_pin);
    let h1 = kinetic_energy(&p_g, &p_r) + sg1 + sr1 - la1;
    let dh = h1 - h0;
    let accept = if dh <= 0.0 {
        true
    } else {
        rng.next_f64() < (-dh).exp()
    };
    if accept {
        *cfg = trial;
    }
    (accept, dh.abs())
}

fn det4_complex(m: &[[C64; 4]; 4]) -> C64 {
    let det3 = |r0: usize, r1: usize, r2: usize, c0: usize, c1: usize, c2: usize| -> C64 {
        let a = m[r0][c0].mul(m[r1][c1].mul(m[r2][c2]).sub(m[r1][c2].mul(m[r2][c1])));
        let b = m[r0][c1].mul(m[r1][c0].mul(m[r2][c2]).sub(m[r1][c2].mul(m[r2][c0])));
        let c = m[r0][c2].mul(m[r1][c0].mul(m[r2][c1]).sub(m[r1][c1].mul(m[r2][c0])));
        a.sub(b).add(c)
    };
    let t0 = m[0][0].mul(det3(1, 2, 3, 1, 2, 3));
    let t1 = m[0][1].mul(det3(1, 2, 3, 0, 2, 3));
    let t2 = m[0][2].mul(det3(1, 2, 3, 0, 1, 3));
    let t3 = m[0][3].mul(det3(1, 2, 3, 0, 1, 2));
    t0.sub(t1).add(t2).sub(t3)
}

fn measure_smg_observables(lat: &SmgLattice2D, inv: &[C64]) -> ([f64; 28], f64, Vec<f64>, Vec<f64>) {
    let dim = 16 * lat.vol;
    let mut bil = [0.0_f64; 28];
    let mut pair_idx = 0;
    for a in 0..8 {
        for b in (a + 1)..8 {
            let mut acc = 0.0_f64;
            for x in 0..lat.vol {
                let eps = lat.eps(x);
                for c in 0..2 {
                    let gab = inv[(x * 16 + c * 8 + a) * dim + (x * 16 + c * 8 + b)].re;
                    let gba = inv[(x * 16 + c * 8 + b) * dim + (x * 16 + c * 8 + a)].re;
                    acc += eps * 0.5 * (gab - gba);
                }
            }
            bil[pair_idx] = acc / ((2 * lat.vol) as f64);
            pair_idx += 1;
        }
    }

    // sigma_min(M) via power iteration on G^dag G
    let mut v = vec![C64::ZERO; dim];
    for i in 0..dim {
        v[i] = C64::new(((i as f64) * 1.618_033_988_75).sin(), ((i as f64) * 0.732_050_8).cos());
    }
    let mut norm = v.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
    for z in &mut v {
        *z = z.scale(1.0 / norm);
    }
    let mut w = vec![C64::ZERO; dim];
    let mut lam = 1.0_f64;
    for _ in 0..16 {
        for r in 0..dim {
            let row = &inv[r * dim..(r + 1) * dim];
            let mut s = C64::ZERO;
            for c in 0..dim {
                s = s.add(row[c].mul(v[c]));
            }
            w[r] = s;
        }
        for c in 0..dim {
            let mut s = C64::ZERO;
            for r in 0..dim {
                s = s.add(inv[r * dim + c].conj().mul(w[r]));
            }
            v[c] = s;
        }
        norm = v.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
        lam = norm;
        if norm > 0.0 {
            for z in &mut v {
                *z = z.scale(1.0 / norm);
            }
        }
    }
    let sigma_min = 1.0 / lam.sqrt().max(1e-15);

    // Phase-coherent SU(2) gauge-invariant 2f singlet & 4f quartet correlators C(dt) for dt in {0, 1, 2}
    let lt = lat.l;
    let mut c2f = vec![0.0_f64; lt];
    let mut c4f = vec![0.0_f64; lt];
    let mut counts = vec![0_usize; lt];
    for x in 0..lat.vol {
        let tx = lat.coords(x)[1];
        for y in 0..lat.vol {
            let ty = lat.coords(y)[1];
            let dt = (ty + lt - tx) % lt;
            if dt > 2 {
                continue;
            }
            counts[dt] += 1;
            let mut s2 = 0.0_f64;
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let g00 = inv[(y * 16 + f1) * dim + (x * 16 + f2)];
                    let g01 = inv[(y * 16 + f1) * dim + (x * 16 + 8 + f2)];
                    let g10 = inv[(y * 16 + 8 + f1) * dim + (x * 16 + f2)];
                    let g11 = inv[(y * 16 + 8 + f1) * dim + (x * 16 + 8 + f2)];
                    s2 += g00.mul(g11).sub(g01.mul(g10)).re;
                }
            }
            c2f[dt] += s2 / 8.0;

            let mut s4 = 0.0_f64;
            for c_a in 0..2 {
                let sgn_ab = if c_a == 0 { 1.0 } else { -1.0 };
                for c_c in 0..2 {
                    let sgn_cd = if c_c == 0 { 1.0 } else { -1.0 };
                    let cy = [c_a, 1 - c_a, c_c, 1 - c_c];
                    for cp_a in 0..2 {
                        let sgn_pab = if cp_a == 0 { 1.0 } else { -1.0 };
                        for cp_c in 0..2 {
                            let sgn_pcd = if cp_c == 0 { 1.0 } else { -1.0 };
                            let cx = [cp_a, 1 - cp_a, cp_c, 1 - cp_c];
                            let mut m4 = [[C64::ZERO; 4]; 4];
                            for p_idx in 0..4 {
                                let row = y * 16 + cy[p_idx] * 8 + p_idx;
                                for q_idx in 0..4 {
                                    let col = x * 16 + cx[q_idx] * 8 + q_idx;
                                    m4[p_idx][q_idx] = inv[row * dim + col];
                                }
                            }
                            s4 += (sgn_ab * sgn_cd * sgn_pab * sgn_pcd) * det4_complex(&m4).re;
                        }
                    }
                }
            }
            c4f[dt] += s4 / 16.0;
        }
    }
    for dt in 0..lt {
        if counts[dt] > 0 {
            c2f[dt] /= counts[dt] as f64;
            c4f[dt] /= counts[dt] as f64;
        }
    }
    (bil, sigma_min, c2f, c4f)
}

fn mean_and_tau_err_multichain(chains: &[Vec<f64>]) -> (f64, f64, f64) {
    let c_len = chains.len();
    let n_tot: usize = chains.iter().map(|ch| ch.len()).sum();
    if n_tot == 0 {
        return (0.0, 0.0, 0.5);
    }
    let sum: f64 = chains.iter().flat_map(|ch| ch.iter()).copied().sum();
    let mean = sum / (n_tot as f64);
    let ss: f64 = chains.iter().flat_map(|ch| ch.iter()).map(|&v| (v - mean) * (v - mean)).sum();
    let var = if n_tot > 1 { ss / ((n_tot - 1) as f64) } else { 0.0 };
    let gamma0 = ss / (n_tot as f64);

    let min_m = chains.iter().map(|ch| ch.len()).min().unwrap_or(0);
    let mut tau = 0.5_f64;
    if gamma0 >= 1e-24 && min_m >= 4 {
        let max_lag = min_m / 2;
        for lag in 1..max_lag {
            let mut cov_sum = 0.0_f64;
            let mut cnt = 0_usize;
            for ch in chains {
                for t in 0..(ch.len() - lag) {
                    cov_sum += (ch[t] - mean) * (ch[t + lag] - mean);
                    cnt += 1;
                }
            }
            if cnt == 0 {
                break;
            }
            let rho = (cov_sum / (cnt as f64)) / gamma0;
            if rho <= 0.0 {
                break;
            }
            tau += rho;
            if (lag as f64) >= 5.0 * tau {
                break;
            }
        }
    }
    tau = tau.max(0.5);
    let err_ms = (2.0 * tau * var / (n_tot as f64)).sqrt();
    let err_between = if c_len >= 2 {
        let c_means: Vec<f64> = chains
            .iter()
            .map(|ch| ch.iter().sum::<f64>() / (ch.len().max(1) as f64))
            .collect();
        let ss_c: f64 = c_means.iter().map(|&m| (m - mean) * (m - mean)).sum();
        (ss_c / ((c_len * (c_len - 1)) as f64)).sqrt()
    } else {
        0.0
    };
    (mean, err_ms.max(err_between), tau)
}

fn eff_mass_dt01(c: &[f64]) -> f64 {
    let c0 = c[0].abs().max(1e-18);
    let c1 = c[1].abs().max(1e-18);
    (c0 / c1).ln().max(0.0)
}

fn eff_mass_dt12(c: &[f64]) -> f64 {
    let c1 = c[1].abs().max(1e-18);
    let c2 = c[2].abs().max(1e-18);
    (c1 / c2).ln().max(0.0)
}

#[derive(Clone, Debug)]
struct SmgScalingRow {
    label: String,
    phase: String,
    l: usize,
    vol: usize,
    beta_g: f64,
    g_smg: f64,
    kappa_rotor: f64,
    h_pin: f64,
    m_break: f64,
    n_chains: usize,
    n_meas: usize,
    accept_rate: f64,
    mean_abs_dh: f64,
    kramers_neg_det_count: usize,
    kramers_max_imag_ratio: f64,
    plaquette: f64,
    plaquette_err: f64,
    rotor_nn: f64,
    rotor_nn_err: f64,
    sigma_min: f64,
    sigma_min_err: f64,
    m_2f_singlet: f64,
    m_2f_singlet_err: f64,
    m_2f_singlet_dt12: f64,
    m_2f_singlet_dt12_err: f64,
    m_4f: f64,
    m_4f_err: f64,
    m_4f_dt12: f64,
    m_4f_dt12_err: f64,
    max_abs_bilinear_28: f64,
    max_bilinear_z_score: f64,
    chi_28: f64,
    chi_28_err: f64,
    tau_int_chi28: f64,
    tau_int_bmax: f64,
    n_eff_chi28: f64,
    active_4_min: f64,
    orth_24_max: f64,
}

struct ChainSampleData {
    acc_count: usize,
    total_steps: usize,
    dh_sum: f64,
    neg_det_count: usize,
    max_imag_ratio: f64,
    plaqs: Vec<f64>,
    rnns: Vec<f64>,
    sigmas: Vec<f64>,
    chi28_s: Vec<f64>,
    bil_series: Vec<Vec<f64>>,
    c2f_all: Vec<Vec<f64>>,
    c4f_all: Vec<Vec<f64>>,
}

fn run_smg_single_chain(
    lat: &SmgLattice2D,
    p: SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
    n_therm: usize,
    n_meas_per_chain: usize,
    n_skip: usize,
    seed: u64,
) -> ChainSampleData {
    let mut rng = SplitMix64::new(seed);
    // Always initialize from an unbiased symmetric hot start (even for kappa_rotor > 0 Higgs controls!)
    let mut cfg = SmgFieldConfig::random(lat, &mut rng);
    let base_dt = if lat.l >= 8 { 0.055 } else if lat.l >= 6 { 0.065 } else { 0.075 };
    let dt = if p.kappa_rotor > 2.0 { base_dt * 0.85 } else { base_dt };
    let n_steps = if p.kappa_rotor > 2.0 { 7 } else { 5 };

    for _ in 0..n_therm {
        hmc_step(lat, &mut cfg, &p, gammas, &mut rng, dt, n_steps);
    }

    let mut acc_count = 0_usize;
    let mut total_steps = 0_usize;
    let mut dh_sum = 0.0_f64;
    let mut neg_det_count = 0_usize;
    let mut max_imag_ratio = 0.0_f64;

    let mut plaqs = Vec::with_capacity(n_meas_per_chain);
    let mut rnns = Vec::with_capacity(n_meas_per_chain);
    let mut sigmas = Vec::with_capacity(n_meas_per_chain);
    let mut chi28_s = Vec::with_capacity(n_meas_per_chain);
    let mut bil_series = vec![Vec::with_capacity(n_meas_per_chain); 28];
    let mut c2f_all = Vec::with_capacity(n_meas_per_chain);
    let mut c4f_all = Vec::with_capacity(n_meas_per_chain);

    for _ in 0..n_meas_per_chain {
        for _ in 0..n_skip {
            let (acc, adh) = hmc_step(lat, &mut cfg, &p, gammas, &mut rng, dt, n_steps);
            if acc {
                acc_count += 1;
            }
            dh_sum += adh;
            total_steps += 1;
        }
        let (_, plaq) = gauge_action_and_plaq(lat, &cfg, p.beta_g);
        let (_, rnn) = rotor_action_and_nn(lat, &cfg, p.kappa_rotor, p.h_pin);
        let (_, phase_s, inv_full) = eval_fermion_full_inv(lat, &cfg, &p, gammas);
        if phase_s.cos() < 0.0 {
            neg_det_count += 1;
        }
        max_imag_ratio = max_imag_ratio.max(phase_s.sin().abs());

        let (bil, sigma_min, c2f, c4f) = measure_smg_observables(lat, &inv_full);
        let chi_sample = (lat.vol as f64) * bil.iter().map(|&b| b * b).sum::<f64>();
        plaqs.push(plaq);
        rnns.push(rnn);
        sigmas.push(sigma_min);
        chi28_s.push(chi_sample);
        for k in 0..28 {
            bil_series[k].push(bil[k]);
        }
        c2f_all.push(c2f);
        c4f_all.push(c4f);
    }

    ChainSampleData {
        acc_count,
        total_steps,
        dh_sum,
        neg_det_count,
        max_imag_ratio,
        plaqs,
        rnns,
        sigmas,
        chi28_s,
        bil_series,
        c2f_all,
        c4f_all,
    }
}

fn run_smg_scaling_ensemble(
    label: &str,
    phase: &str,
    lat: &SmgLattice2D,
    p: SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
    n_chains: usize,
    n_therm: usize,
    n_meas_per_chain: usize,
    n_skip: usize,
    base_seed: u64,
) -> SmgScalingRow {
    let lat_val = *lat;
    let chain_results: Vec<ChainSampleData> = thread::scope(|s| {
        let mut hs = Vec::with_capacity(n_chains);
        for c in 0..n_chains {
            let c_seed = base_seed.wrapping_add((c as u64).wrapping_mul(0x0100_0003));
            hs.push(s.spawn(move || {
                run_smg_single_chain(&lat_val, p, gammas, n_therm, n_meas_per_chain, n_skip, c_seed)
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let n_meas = n_chains * n_meas_per_chain;
    let acc_count: usize = chain_results.iter().map(|c| c.acc_count).sum();
    let total_steps: usize = chain_results.iter().map(|c| c.total_steps).sum();
    let dh_sum: f64 = chain_results.iter().map(|c| c.dh_sum).sum();
    let neg_det_count: usize = chain_results.iter().map(|c| c.neg_det_count).sum();
    let max_imag_ratio: f64 = chain_results
        .iter()
        .map(|c| c.max_imag_ratio)
        .fold(0.0_f64, f64::max);

    let plaq_chains: Vec<Vec<f64>> = chain_results.iter().map(|c| c.plaqs.clone()).collect();
    let rnn_chains: Vec<Vec<f64>> = chain_results.iter().map(|c| c.rnns.clone()).collect();
    let sig_chains: Vec<Vec<f64>> = chain_results.iter().map(|c| c.sigmas.clone()).collect();
    let chi_chains: Vec<Vec<f64>> = chain_results.iter().map(|c| c.chi28_s.clone()).collect();

    let (plaquette, plaquette_err, _) = mean_and_tau_err_multichain(&plaq_chains);
    let (rotor_nn, rotor_nn_err, _) = mean_and_tau_err_multichain(&rnn_chains);
    let (sigma_min, sigma_min_err, _) = mean_and_tau_err_multichain(&sig_chains);
    let (chi_28, chi_28_err, tau_int_chi28) = mean_and_tau_err_multichain(&chi_chains);

    let mut max_abs_bilinear_28 = 0.0_f64;
    let mut max_bilinear_z_score = 0.0_f64;
    let mut tau_int_bmax = 0.5_f64;
    let mut bil_means = [0.0_f64; 28];
    for k in 0..28 {
        let bk_chains: Vec<Vec<f64>> = chain_results.iter().map(|c| c.bil_series[k].clone()).collect();
        let (m, err, tau) = mean_and_tau_err_multichain(&bk_chains);
        bil_means[k] = m;
        max_abs_bilinear_28 = max_abs_bilinear_28.max(m.abs());
        if err > 1e-15 {
            max_bilinear_z_score = max_bilinear_z_score.max(m.abs() / err);
        }
        tau_int_bmax = tau_int_bmax.max(tau);
    }
    let mut active_4_min = f64::INFINITY;
    let mut orth_24_max = 0.0_f64;
    let mut pidx = 0;
    for a in 0..8 {
        for b in (a + 1)..8 {
            let is_fano1 = (a == 0 && b == 1) || (a == 2 && b == 3) || (a == 4 && b == 5) || (a == 6 && b == 7);
            let v = bil_means[pidx].abs();
            if is_fano1 {
                active_4_min = active_4_min.min(v);
            } else {
                orth_24_max = orth_24_max.max(v);
            }
            pidx += 1;
        }
    }

    let lt = lat.l;
    let mut c2f_all: Vec<Vec<f64>> = Vec::with_capacity(n_meas);
    let mut c4f_all: Vec<Vec<f64>> = Vec::with_capacity(n_meas);
    for ch in &chain_results {
        c2f_all.extend(ch.c2f_all.iter().cloned());
        c4f_all.extend(ch.c4f_all.iter().cloned());
    }
    let mut c2f_mean = vec![0.0_f64; lt];
    let mut c4f_mean = vec![0.0_f64; lt];
    for i in 0..n_meas {
        for dt_i in 0..lt {
            c2f_mean[dt_i] += c2f_all[i][dt_i];
            c4f_mean[dt_i] += c4f_all[i][dt_i];
        }
    }
    for dt_i in 0..lt {
        c2f_mean[dt_i] /= n_meas as f64;
        c4f_mean[dt_i] /= n_meas as f64;
    }
    let m_2f_singlet = eff_mass_dt01(&c2f_mean);
    let m_2f_singlet_dt12 = eff_mass_dt12(&c2f_mean);
    let m_4f = eff_mass_dt01(&c4f_mean);
    let m_4f_dt12 = eff_mass_dt12(&c4f_mean);

    // Jackknife blocks aligned to chain boundaries (2 blocks per chain when possible, else 1 per chain)
    let blocks_per_chain = if n_meas_per_chain >= 4 { 2 } else { 1 };
    let n_blocks = (n_chains * blocks_per_chain).max(2);
    let blk_sz = n_meas / n_blocks;
    let mut jk_2f = Vec::with_capacity(n_blocks);
    let mut jk_2f_12 = Vec::with_capacity(n_blocks);
    let mut jk_4f = Vec::with_capacity(n_blocks);
    let mut jk_4f_12 = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let lo = b * blk_sz;
        let hi = lo + blk_sz;
        let mut s2 = vec![0.0; lt];
        let mut s4 = vec![0.0; lt];
        let mut cnt = 0_usize;
        for i in 0..n_meas {
            if i >= lo && i < hi {
                continue;
            }
            for dt_i in 0..lt {
                s2[dt_i] += c2f_all[i][dt_i];
                s4[dt_i] += c4f_all[i][dt_i];
            }
            cnt += 1;
        }
        for dt_i in 0..lt {
            s2[dt_i] /= cnt as f64;
            s4[dt_i] /= cnt as f64;
        }
        jk_2f.push(eff_mass_dt01(&s2));
        jk_2f_12.push(eff_mass_dt12(&s2));
        jk_4f.push(eff_mass_dt01(&s4));
        jk_4f_12.push(eff_mass_dt12(&s4));
    }
    let jk_err = |vals: &[f64]| -> f64 {
        let nb = vals.len() as f64;
        let mu = vals.iter().sum::<f64>() / nb;
        let ss = vals.iter().map(|&v| (v - mu) * (v - mu)).sum::<f64>();
        (((nb - 1.0) / nb) * ss).sqrt()
    };
    let m_2f_singlet_err = jk_err(&jk_2f);
    let m_2f_singlet_dt12_err = jk_err(&jk_2f_12);
    let m_4f_err = jk_err(&jk_4f);
    let m_4f_dt12_err = jk_err(&jk_4f_12);

    SmgScalingRow {
        label: label.to_string(),
        phase: phase.to_string(),
        l: lat.l,
        vol: lat.vol,
        beta_g: p.beta_g,
        g_smg: p.g_smg,
        kappa_rotor: p.kappa_rotor,
        h_pin: p.h_pin,
        m_break: p.m_break,
        n_chains,
        n_meas,
        accept_rate: (acc_count as f64) / (total_steps.max(1) as f64),
        mean_abs_dh: dh_sum / (total_steps.max(1) as f64),
        kramers_neg_det_count: neg_det_count,
        kramers_max_imag_ratio: max_imag_ratio,
        plaquette,
        plaquette_err,
        rotor_nn,
        rotor_nn_err,
        sigma_min,
        sigma_min_err,
        m_2f_singlet,
        m_2f_singlet_err,
        m_2f_singlet_dt12,
        m_2f_singlet_dt12_err,
        m_4f,
        m_4f_err,
        m_4f_dt12,
        m_4f_dt12_err,
        max_abs_bilinear_28,
        max_bilinear_z_score,
        chi_28,
        chi_28_err,
        tau_int_chi28,
        tau_int_bmax,
        n_eff_chi28: (n_meas as f64) / (2.0 * tau_int_chi28),
        active_4_min,
        orth_24_max,
    }
}

/// Pre-sweep integrity audit on `L = 6` verifying fast partial-block Schur analytic forces vs central FD
/// AND exact leapfrog reversibility!
fn run_hmc_integrity_l6(gammas: &[[[f64; 8]; 8]; 7]) -> (f64, f64, f64, f64) {
    let lat = SmgLattice2D::new(6);
    let mut rng = SplitMix64::new(0x6c01_9a23);
    let cfg = SmgFieldConfig::random(&lat, &mut rng);
    let p = SmgParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.3, m_break: 0.0, h_pin: 0.0 };
    let (fg, fr, _) = compute_hmc_forces_fast(&lat, &cfg, &p, gammas);
    let eps = 1e-6;
    let mut g_max = 0.0_f64;
    for l_idx in 0..4 {
        for k in 0..3 {
            let mut vp = [0.0; 3];
            let mut vm = [0.0; 3];
            vp[k] = eps;
            vm[k] = -eps;
            let mut cp = cfg.clone();
            let mut cm = cfg.clone();
            cp.links[l_idx] = Quat::from_exp(vp).mul(cfg.links[l_idx]).normalize();
            cm.links[l_idx] = Quat::from_exp(vm).mul(cfg.links[l_idx]).normalize();
            let fd = -(total_potential(&lat, &cp, &p, gammas) - total_potential(&lat, &cm, &p, gammas))
                / (2.0 * eps);
            g_max = g_max.max((fg[l_idx][k] - fd).abs() / fd.abs().max(1.0));
        }
    }
    let mut r_max = 0.0_f64;
    for x in 0..3 {
        let mut tang = [0.0; 8];
        for a in 0..8 {
            tang[a] = rng.next_normal();
        }
        let d = dot8(&tang, &cfg.rotors[x]);
        for a in 0..8 {
            tang[a] -= d * cfg.rotors[x][a];
        }
        let tn = dot8(&tang, &tang).sqrt();
        for a in 0..8 {
            tang[a] /= tn;
        }
        let mut cp = cfg.clone();
        let mut cm = cfg.clone();
        for a in 0..8 {
            cp.rotors[x][a] = eps.cos() * cfg.rotors[x][a] + eps.sin() * tang[a];
            cm.rotors[x][a] = eps.cos() * cfg.rotors[x][a] - eps.sin() * tang[a];
        }
        let fd = -(total_potential(&lat, &cp, &p, gammas) - total_potential(&lat, &cm, &p, gammas))
            / (2.0 * eps);
        let ana = dot8(&fr[x], &tang);
        r_max = r_max.max((ana - fd).abs() / fd.abs().max(1.0));
    }
    let mut pg = vec![[0.0; 3]; cfg.links.len()];
    for v in &mut pg {
        v[0] = rng.next_normal();
        v[1] = rng.next_normal();
        v[2] = rng.next_normal();
    }
    let mut pr = vec![[0.0; 8]; lat.vol];
    for x in 0..lat.vol {
        for a in 0..8 {
            pr[x][a] = rng.next_normal();
        }
        let d = dot8(&pr[x], &cfg.rotors[x]);
        for a in 0..8 {
            pr[x][a] -= d * cfg.rotors[x][a];
        }
    }
    let h0 = kinetic_energy(&pg, &pr) + total_potential(&lat, &cfg, &p, gammas);
    let mut c_rev = cfg.clone();
    let mut pg_rev = pg.clone();
    let mut pr_rev = pr.clone();
    leapfrog_trajectory(&lat, &mut c_rev, &mut pg_rev, &mut pr_rev, &p, gammas, 0.05, 3);
    for v in &mut pg_rev {
        v[0] = -v[0];
        v[1] = -v[1];
        v[2] = -v[2];
    }
    for v in &mut pr_rev {
        for a in 0..8 {
            v[a] = -v[a];
        }
    }
    leapfrog_trajectory(&lat, &mut c_rev, &mut pg_rev, &mut pr_rev, &p, gammas, 0.05, 3);
    let h1 = kinetic_energy(&pg_rev, &pr_rev) + total_potential(&lat, &c_rev, &p, gammas);
    let mut rev_err = 0.0_f64;
    for i in 0..cfg.links.len() {
        let a = cfg.links[i];
        let b = c_rev.links[i];
        rev_err = rev_err.max((a.a0 - b.a0).abs().max((a.a1 - b.a1).abs()).max((a.a2 - b.a2).abs()).max((a.a3 - b.a3).abs()));
    }
    for x in 0..lat.vol {
        for a in 0..8 {
            rev_err = rev_err.max((cfg.rotors[x][a] - c_rev.rotors[x][a]).abs());
        }
    }
    (g_max, r_max, rev_err, (h1 - h0).abs())
}

// =================================================================================================
// 6. DETERMINISTIC JSON SERIALIZATION & MAIN RUNNER
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "null".to_string()
    } else if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn channel_json(r: &NonAbelianLuscherChannel) -> String {
    format!(
        "{{\"label\":\"{}\",\"channel\":\"{}\",\"gaugeGroup\":\"{}\",\"expectedAnomalyFree\":{},\"algebraicAnomalySum\":{},\"berryCurvatureRe\":{},\"berryCurvatureIm\":{},\"anomalyCocycleRe\":{},\"bargmannPlaquetteCurv\":{},\"bargmannRelErr\":{},\"maxCommutatorNorm\":{}}}",
        r.label,
        r.channel,
        r.gauge_group,
        r.expected_anomaly_free,
        r.algebraic_anomaly_sum,
        fmt_f64(r.berry_curvature_re),
        fmt_f64(r.berry_curvature_im),
        fmt_f64(r.anomaly_cocycle_re),
        fmt_f64(r.bargmann_plaquette_curv),
        fmt_f64(r.bargmann_rel_err),
        fmt_f64(r.max_commutator_norm),
    )
}

fn wz_cube_json(w: &WessZuminoCubeReport) -> String {
    format!(
        "{{\"delta\":{},\"minHwGapOver8Corners\":{},\"maxCommutatorNorm\":{},\"facePhases\":[{},{},{},{},{},{}],\"maxAbsFacePhase\":{},\"discreteCubeChernNumber\":{},\"discreteBianchiRawSum\":{},\"discreteBianchiResidual\":{},\"diffDsFtu\":{},\"diffDtFus\":{},\"diffDuFst\":{},\"diffBianchiSum\":{},\"diffBianchiSuppression\":{}}}",
        fmt_f64(w.delta),
        fmt_f64(w.min_hw_gap_over_8_corners),
        fmt_f64(w.max_commutator_norm),
        fmt_f64(w.face_phases[0]),
        fmt_f64(w.face_phases[1]),
        fmt_f64(w.face_phases[2]),
        fmt_f64(w.face_phases[3]),
        fmt_f64(w.face_phases[4]),
        fmt_f64(w.face_phases[5]),
        fmt_f64(w.max_abs_face_phase),
        w.discrete_cube_chern_number,
        fmt_f64(w.discrete_bianchi_raw_sum),
        fmt_f64(w.discrete_bianchi_residual),
        fmt_f64(w.diff_d_s_f_tu),
        fmt_f64(w.diff_d_t_f_us),
        fmt_f64(w.diff_d_u_f_st),
        fmt_f64(w.diff_bianchi_sum),
        fmt_f64(w.diff_bianchi_suppression),
    )
}

fn witten_json(w: &WittenFlowSectorReport) -> String {
    format!(
        "{{\"label\":\"{}\",\"expectedQTop\":{},\"realStructureMaxImagErr\":{},\"gwRelationErr\":{},\"indexTraceVal\":{},\"zeroModeNPlus\":{},\"zeroModeNMinus\":{},\"zeroModeChiralityMaxErr\":{},\"chiralSubspaceDim\":{},\"minLinkSumNorm\":{},\"spectralCrossings\":{},\"crossingSStar\":{},\"crossingMinAbsEig\":{},\"loopClosureLinkErr\":{},\"singleDoubletHolonomy\":{},\"quark3DoubletsSign\":{},\"sm4DoubletsSign\":{}}}",
        w.label,
        w.expected_q_top,
        fmt_f64(w.real_structure_max_imag_err),
        fmt_f64(w.gw_relation_err),
        fmt_f64(w.index_trace_val),
        w.zero_mode_n_plus,
        w.zero_mode_n_minus,
        fmt_f64(w.zero_mode_chirality_max_err),
        w.chiral_subspace_dim,
        fmt_f64(w.min_link_sum_norm),
        w.spectral_crossings,
        fmt_f64(w.crossing_s_star),
        fmt_f64(w.crossing_min_abs_eig),
        fmt_f64(w.loop_closure_link_err),
        fmt_f64(w.single_doublet_holonomy),
        fmt_f64(w.quark_3_doublets_sign),
        fmt_f64(w.sm_4_doublets_sign),
    )
}

fn dw_json(d: &DomainWallReport) -> String {
    let slices_str = d
        .slices
        .iter()
        .map(|s| {
            format!(
                "{{\"ls\":{},\"gwDefectOpNorm\":{},\"gwDefectMaxEntry\":{},\"midpointTraceAvg\":{},\"bound2ExpNegAlphaLs\":{}}}",
                s.ls,
                fmt_f64(s.gw_defect_op_norm),
                fmt_f64(s.gw_defect_max_entry),
                fmt_f64(s.midpoint_trace_avg),
                fmt_f64(s.bound_2_exp_neg_alpha_ls),
            )
        })
        .collect::<Vec<_>>()
        .join(",");
    format!(
        "{{\"label\":\"{}\",\"m5\":{},\"a5\":{},\"transferHermiticityErr\":{},\"transferMinEig\":{},\"mobilityGapAlpha\":{},\"fitAlpha\":{},\"fitR2\":{},\"decayRatio4To16\":{},\"slices\":[{}]}}",
        d.label,
        fmt_f64(d.m5),
        fmt_f64(d.a5),
        fmt_f64(d.transfer_hermiticity_err),
        fmt_f64(d.transfer_min_eig),
        fmt_f64(d.mobility_gap_alpha),
        fmt_f64(d.fit_alpha),
        fmt_f64(d.fit_r2),
        fmt_f64(d.decay_ratio_4_to_16),
        slices_str,
    )
}

fn smg_row_json(r: &SmgScalingRow) -> String {
    format!(
        "{{\"label\":\"{}\",\"phase\":\"{}\",\"l\":{},\"vol\":{},\"betaG\":{},\"gSmg\":{},\"kappaRotor\":{},\"hPin\":{},\"mBreak\":{},\"nChains\":{},\"nMeas\":{},\"acceptRate\":{},\"meanAbsDh\":{},\"kramersNegDetCount\":{},\"kramersMaxImagRatio\":{},\"plaquette\":{},\"plaquetteErr\":{},\"rotorNn\":{},\"rotorNnErr\":{},\"sigmaMin\":{},\"sigmaMinErr\":{},\"m2fSinglet\":{},\"m2fSingletErr\":{},\"m2fSingletDt12\":{},\"m2fSingletDt12Err\":{},\"m4f\":{},\"m4fErr\":{},\"m4fDt12\":{},\"m4fDt12Err\":{},\"maxAbsBilinear28\":{},\"maxBilinearZScore\":{},\"chi28\":{},\"chi28Err\":{},\"tauIntChi28\":{},\"tauIntBmax\":{},\"nEffChi28\":{},\"active4Min\":{},\"orth24Max\":{}}}",
        r.label,
        r.phase,
        r.l,
        r.vol,
        fmt_f64(r.beta_g),
        fmt_f64(r.g_smg),
        fmt_f64(r.kappa_rotor),
        fmt_f64(r.h_pin),
        fmt_f64(r.m_break),
        r.n_chains,
        r.n_meas,
        fmt_f64(r.accept_rate),
        fmt_f64(r.mean_abs_dh),
        r.kramers_neg_det_count,
        fmt_f64(r.kramers_max_imag_ratio),
        fmt_f64(r.plaquette),
        fmt_f64(r.plaquette_err),
        fmt_f64(r.rotor_nn),
        fmt_f64(r.rotor_nn_err),
        fmt_f64(r.sigma_min),
        fmt_f64(r.sigma_min_err),
        fmt_f64(r.m_2f_singlet),
        fmt_f64(r.m_2f_singlet_err),
        fmt_f64(r.m_2f_singlet_dt12),
        fmt_f64(r.m_2f_singlet_dt12_err),
        fmt_f64(r.m_4f),
        fmt_f64(r.m_4f_err),
        fmt_f64(r.m_4f_dt12),
        fmt_f64(r.m_4f_dt12_err),
        fmt_f64(r.max_abs_bilinear_28),
        fmt_f64(r.max_bilinear_z_score),
        fmt_f64(r.chi_28),
        fmt_f64(r.chi_28_err),
        fmt_f64(r.tau_int_chi28),
        fmt_f64(r.tau_int_bmax),
        fmt_f64(r.n_eff_chi28),
        fmt_f64(r.active_4_min),
        fmt_f64(r.orth_24_max),
    )
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut is_smoke = false;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => is_smoke = true,
            "--full" => is_smoke = false,
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = Some(PathBuf::from(&args[i]));
                }
            }
            other => {
                eprintln!("Unknown flag: {other}");
                process::exit(2);
            }
        }
        i += 1;
    }

    let mode = if is_smoke { "smoke" } else { "full" };
    let gammas_4d = build_dirac_gammas_4d();
    let oct_gammas = build_oct_gammas();
    let w8 = build_real_structure_basis_8();
    let torus = D4Torus::new([4, 2, 4, 2]);
    let torus_ref = &torus;
    let g4_ref = &gammas_4d;
    let oct_ref = &oct_gammas;
    let w8_ref = &w8;

    // Run Parts 1, 2, and 3 concurrently across CPU cores!
    let (
        (su2_rows, su2_comm, su2_barg_err),
        (su3_rows, su3_comm),
        comb_rows,
        wz_cube,
        witten_sectors,
        (dw_chiral, dw_control_m5_zero),
        hmc_integrity,
        smg_scaling_rows,
        smg_higgs_rows,
        smg_explicit_row,
        parity_l6,
    ) = thread::scope(|s| {
        let h1a = s.spawn(|| run_part1a_su2_sq_u1y(torus_ref, g4_ref));
        let h1b = s.spawn(|| run_part1b_su3_channels(torus_ref, g4_ref));
        let h1c = s.spawn(|| run_part1c_combined_su2_u1y(torus_ref, g4_ref));
        let h1d = s.spawn(|| run_part1d_wess_zumino_3cube(torus_ref, g4_ref));

        let h2a = s.spawn(|| {
            let n_grid = if is_smoke { 10 } else { 20 };
            thread::scope(|s2| {
                let hw_q1 = s2.spawn(|| {
                    evaluate_witten_sector(
                        "su2_bpst_q_plus1_witten_anomaly",
                        1,
                        torus_ref,
                        g4_ref,
                        w8_ref,
                        n_grid,
                        |sp| build_su2_bpst_path_links(torus_ref, sp, 0.90, 1.50, true),
                    )
                });
                let hw_q2 = s2.spawn(|| {
                    evaluate_witten_sector(
                        "su2_smooth_q_plus2_even_control",
                        2,
                        torus_ref,
                        g4_ref,
                        w8_ref,
                        n_grid,
                        |sp| build_su2_q2_control_path_links(torus_ref, sp),
                    )
                });
                let hw_q0 = s2.spawn(|| {
                    evaluate_witten_sector(
                        "su2_trivial_q_zero_control",
                        0,
                        torus_ref,
                        g4_ref,
                        w8_ref,
                        n_grid,
                        |sp| build_su2_bpst_path_links(torus_ref, sp, 0.90, 0.25, true),
                    )
                });
                vec![hw_q1.join().unwrap(), hw_q2.join().unwrap(), hw_q0.join().unwrap()]
            })
        });

        let h2b = s.spawn(|| {
            let (bg_links, _) = build_nonabelian_su2_bg_links(torus_ref, 0.25, 0.25, 0.15);
            let bg_ref = &bg_links;
            thread::scope(|s2| {
                let d1 = s2.spawn(|| {
                    evaluate_5d_domain_wall_slab("dwf_5d_chiral_m5_1.0", torus_ref, bg_ref, g4_ref, 1.0, 0.5)
                });
                let d0 = s2.spawn(|| {
                    evaluate_5d_domain_wall_slab("dwf_5d_nonchiral_m5_0.0_control", torus_ref, bg_ref, g4_ref, 0.0, 0.5)
                });
                (d1.join().unwrap(), d0.join().unwrap())
            })
        });

        let h3 = s.spawn(|| {
            let h_int = s.spawn(|| run_hmc_integrity_l6(oct_ref));
            let h_p6 = s.spawn(|| {
                let lat6 = SmgLattice2D::new(6);
                let mut rng = SplitMix64::new(0x2026_0066);
                let cfg = SmgFieldConfig::random(&lat6, &mut rng);
                let p = SmgParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0 };
                let (fg, fr, log_det) = compute_hmc_forces_fast(&lat6, &cfg, &p, oct_ref);
                let (_, ph) = eval_fermion_log_det_only(&lat6, &cfg, &p, oct_ref);
                (log_det, ph.sin().abs(), fg[0][0], fr[0][0])
            });

            // 2D (1+1D) staggered volumes L = 4, 6, 8 across symmetric SMG g in {2.0, 2.5, 3.0}
            // vs unbiased hot-start h_pin = 0.0 Golterman-Shamir Higgs control (kappa = 6.0)!
            let volumes: &[usize] = &[4, 6, 8];
            let g_vals: &[f64] = if is_smoke { &[2.0, 2.5] } else { &[2.0, 2.5, 3.0] };
            let (smg_rows, higgs_rows, exp_row) = thread::scope(|s2| {
                let mut hs_smg = Vec::new();
                for &l in volumes {
                    let (nc, nt, nm_c, ns_skip) = match (is_smoke, l) {
                        (true, 4) => (2, 6, 8, 1),
                        (true, 6) => (2, 6, 6, 1),
                        (true, _) => (2, 5, 6, 1),
                        (false, 4) => (4, 12, 20, 2),
                        (false, 6) => (4, 10, 18, 2),
                        (false, _) => (4, 10, 16, 2),
                    };
                    for (gi, &g_val) in g_vals.iter().enumerate() {
                        let seed = 0x8100_0000_u64 + (l as u64) * 10000 + (gi as u64) * 100 + 1;
                        hs_smg.push(s2.spawn(move || {
                            let lat = SmgLattice2D::new(l);
                            run_smg_scaling_ensemble(
                                &format!("smg_L{l}_g{g_val:.1}"),
                                "smg_symmetric",
                                &lat,
                                SmgParams { beta_g: 2.0, g_smg: g_val, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0 },
                                oct_ref, nc, nt, nm_c, ns_skip, seed,
                            )
                        }));
                    }
                }
                let mut hs_higgs = Vec::new();
                for &l in volumes {
                    let (nc, nt, nm_c, ns_skip) = match (is_smoke, l) {
                        (true, 4) => (2, 28, 6, 1),
                        (true, 6) => (2, 28, 6, 1),
                        (true, _) => (2, 28, 6, 1),
                        (false, 4) => (4, 40, 20, 2),
                        (false, 6) => (4, 40, 16, 2),
                        (false, _) => (4, 40, 14, 2),
                    };
                    let seed = 0x8200_0000_u64 + (l as u64) * 10000 + 7;
                    hs_higgs.push(s2.spawn(move || {
                        let lat = SmgLattice2D::new(l);
                        run_smg_scaling_ensemble(
                            &format!("higgs_L{l}_g2.5_k6.0"),
                            "golterman_shamir_higgs",
                            &lat,
                            SmgParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 6.0, m_break: 0.0, h_pin: 0.0 },
                            oct_ref, nc, nt, nm_c, ns_skip, seed,
                        )
                    }));
                }
                let h_exp = s2.spawn(|| {
                    let lat6 = SmgLattice2D::new(6);
                    let (nc, nt, nm_c) = if is_smoke { (2, 6, 6) } else { (4, 10, 12) };
                    run_smg_scaling_ensemble(
                        "explicit_break_L6_g2.5_m0.6",
                        "explicit_breaking",
                        &lat6,
                        SmgParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.6, h_pin: 0.0 },
                        oct_ref, nc, nt, nm_c, 1, 0x8300_0001,
                    )
                });
                (
                    hs_smg.into_iter().map(|h| h.join().unwrap()).collect::<Vec<_>>(),
                    hs_higgs.into_iter().map(|h| h.join().unwrap()).collect::<Vec<_>>(),
                    h_exp.join().unwrap(),
                )
            });
            (h_int.join().unwrap(), smg_rows, higgs_rows, exp_row, h_p6.join().unwrap())
        });

        let r1a = h1a.join().unwrap();
        let r1b = h1b.join().unwrap();
        let r1c = h1c.join().unwrap();
        let r1d = h1d.join().unwrap();
        let r2a = h2a.join().unwrap();
        let r2b = h2b.join().unwrap();
        let (hi, sr, hr, er, p6) = h3.join().unwrap();
        (r1a, r1b, r1c, r1d, r2a, r2b, hi, sr, hr, er, p6)
    });

    // Compute L=4 -> L=8 finite-volume scaling ratios for g=2.5 SMG vs Golterman-Shamir Higgs
    fn find_row(rows: &[SmgScalingRow], l: usize, g: f64) -> &SmgScalingRow {
        rows.iter().find(|r| r.l == l && (r.g_smg - g).abs() < 1e-9).unwrap()
    }
    let smg_l4_g25 = find_row(&smg_scaling_rows, 4, 2.5);
    let smg_l6_g25 = find_row(&smg_scaling_rows, 6, 2.5);
    let smg_l8_g25 = find_row(&smg_scaling_rows, 8, 2.5);
    let higgs_l4 = find_row(&smg_higgs_rows, 4, 2.5);
    let higgs_l6 = find_row(&smg_higgs_rows, 6, 2.5);
    let higgs_l8 = find_row(&smg_higgs_rows, 8, 2.5);
    let smg_chi_ratio_8_over_4 = smg_l8_g25.chi_28 / smg_l4_g25.chi_28.max(1e-12);
    let higgs_chi_ratio_8_over_4 = higgs_l8.chi_28 / higgs_l4.chi_28.max(1e-12);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mut all_luscher = Vec::new();
    all_luscher.extend(su2_rows.iter());
    all_luscher.extend(su3_rows.iter());
    all_luscher.extend(comb_rows.iter());
    let lusch_json = all_luscher.iter().map(|r| channel_json(r)).collect::<Vec<_>>().join(",");
    let witten_arr = witten_sectors.iter().map(witten_json).collect::<Vec<_>>().join(",");
    let smg_arr = smg_scaling_rows.iter().map(smg_row_json).collect::<Vec<_>>().join(",");
    let higgs_arr = smg_higgs_rows.iter().map(smg_row_json).collect::<Vec<_>>().join(",");

    let (g_fd, r_fd, rev_err, rev_dh) = hmc_integrity;
    let (p6_ld, p6_ph, p6_gf0, p6_rf0) = parity_l6;

    let json = format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"determinismNote\": \"Zero PRNG in non-Abelian Luscher Berry curvature, Wess-Zumino 3-cube, Witten SU(2) spectral flow, and 5D domain-wall transfer matrix; explicit fixed-seed 64-bit SplitMix64 in 2D (1+1D) L=4,6,8 multi-chain gauged SMG HMC\",\n  \"tierCBoundaryNote\": \"Verifies finite-volume 4D D_4 non-Abelian SU(3)_C x SU(2)_L x U(1)_Y Luscher curvature and discrete Wess-Zumino consistency, live 4D+1D instanton-sector SU(2) spectral flow and 2 pi global SU(2) center-rotation Z_2 parity (the instanton-sector corollary of Witten's SU(2) anomaly, not an explicit lattice pi_4(SU(2)) large gauge transformation), 5D domain-wall exponential mirror decoupling (L_s = 4..16), and 2D (1+1D) staggered L = 4 -> 6 -> 8 simultaneously dynamically gauged SU(2) x Spin(7) SMG finite-volume scaling vs h_pin = 0.0 Golterman-Shamir Higgs controls; infinite-volume continuum 3+1D non-Abelian chiral lattice gauge theory (a -> 0+, |Lambda| -> infinity) and 3+1D dynamical SMG remain explicitly Tier C open.\",\n  \"nonAbelianLuscherChannels\": [{}],\n  \"wessZumino3Cube\": {},\n  \"wittenGlobalAnomalySectors\": [{}],\n  \"domainWallDecoupling\": {{\n    \"chiralM5One\": {},\n    \"controlM5Zero\": {}\n  }},\n  \"gaugedHmcIntegrityL6\": {{\n    \"gaugeForceMaxRelErr\": {},\n    \"rotorForceMaxRelErr\": {},\n    \"reversibilityMaxErr\": {},\n    \"reversibilityDeltaH\": {}\n  }},\n  \"smgScalingEnsembles\": [{}],\n  \"higgsScalingControls\": [{}],\n  \"explicitBreakControlL6\": {},\n  \"scalingSummaryG25\": {{\n    \"smgChi28L4\": {},\n    \"smgChi28L6\": {},\n    \"smgChi28L8\": {},\n    \"smgChi28Ratio8Over4\": {},\n    \"higgsChi28L4\": {},\n    \"higgsChi28L6\": {},\n    \"higgsChi28L8\": {},\n    \"higgsChi28Ratio8Over4\": {},\n    \"smgM4fL4\": {},\n    \"smgM4fL6\": {},\n    \"smgM4fL8\": {}\n  }},\n  \"parityMicroBenchmark\": {{\n    \"su2CommutatorNorm\": {},\n    \"su2SqU1ySm16Re\": {},\n    \"su2SqU1yQuarkOnlyRe\": {},\n    \"su2SqU1yBargmannErr\": {},\n    \"su3CommutatorNorm\": {},\n    \"su3SqU1ySm16Re\": {},\n    \"su3SqU1yMissingDrRe\": {},\n    \"su3CubicSm16Re\": {},\n    \"su3CubicQuarkOnlyRe\": {},\n    \"wzCubeFaceMaxAbs\": {},\n    \"wzCubeSumErr\": {},\n    \"wittenBpstIndexTrace\": {},\n    \"wittenCrossingSStar\": {},\n    \"wittenHolonomyDet\": {},\n    \"dwAlphaGap\": {},\n    \"dwDeltaResLs4\": {},\n    \"dwDeltaResLs16\": {},\n    \"dwControlM5ZeroLs16\": {},\n    \"smgL6LogDetRe\": {},\n    \"smgL6PhaseSinAbs\": {},\n    \"smgL6GaugeForce00\": {},\n    \"smgL6RotorForce00\": {}\n  }}\n}}\n",
        mode,
        fmt_f64(elapsed_ms),
        lusch_json,
        wz_cube_json(&wz_cube),
        witten_arr,
        dw_json(&dw_chiral),
        dw_json(&dw_control_m5_zero),
        fmt_f64(g_fd),
        fmt_f64(r_fd),
        fmt_f64(rev_err),
        fmt_f64(rev_dh),
        smg_arr,
        higgs_arr,
        smg_row_json(&smg_explicit_row),
        fmt_f64(smg_l4_g25.chi_28),
        fmt_f64(smg_l6_g25.chi_28),
        fmt_f64(smg_l8_g25.chi_28),
        fmt_f64(smg_chi_ratio_8_over_4),
        fmt_f64(higgs_l4.chi_28),
        fmt_f64(higgs_l6.chi_28),
        fmt_f64(higgs_l8.chi_28),
        fmt_f64(higgs_chi_ratio_8_over_4),
        fmt_f64(smg_l4_g25.m_4f),
        fmt_f64(smg_l6_g25.m_4f),
        fmt_f64(smg_l8_g25.m_4f),
        fmt_f64(su2_comm),
        fmt_f64(su2_rows[0].berry_curvature_re),
        fmt_f64(su2_rows[1].berry_curvature_re),
        fmt_f64(su2_barg_err),
        fmt_f64(su3_comm),
        fmt_f64(su3_rows[0].berry_curvature_re),
        fmt_f64(su3_rows[1].berry_curvature_re),
        fmt_f64(su3_rows[2].berry_curvature_re),
        fmt_f64(su3_rows[3].berry_curvature_re),
        fmt_f64(wz_cube.max_abs_face_phase),
        fmt_f64(wz_cube.discrete_bianchi_residual.abs()),
        fmt_f64(witten_sectors[0].index_trace_val),
        fmt_f64(witten_sectors[0].crossing_s_star),
        fmt_f64(witten_sectors[0].single_doublet_holonomy),
        fmt_f64(dw_chiral.mobility_gap_alpha),
        fmt_f64(dw_chiral.slices[0].gw_defect_op_norm),
        fmt_f64(dw_chiral.slices[3].gw_defect_op_norm),
        fmt_f64(dw_control_m5_zero.slices[3].gw_defect_op_norm),
        fmt_f64(p6_ld),
        fmt_f64(p6_ph),
        fmt_f64(p6_gf0),
        fmt_f64(p6_rf0),
    );

    let dest = out_path.unwrap_or_else(|| {
        PathBuf::from(if is_smoke { "results-smoke.json" } else { "results-full.json" })
    });
    let mut f = File::create(&dest).expect("Failed to create output JSON");
    f.write_all(json.as_bytes()).expect("Failed to write output JSON");
    println!(
        "nonabelian-luscher-smg-rust [{}] completed in {:.1} ms -> {}",
        mode,
        elapsed_ms,
        dest.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_su3_unitarity_det_and_noncommutativity() {
        let u1 = su3_from_gell_mann([0.4, -0.2, 0.1, 0.3, 0.0, -0.1, 0.2, 0.35]);
        let u2 = su3_from_gell_mann([0.0, 0.3, -0.2, -0.1, 0.4, 0.2, 0.0, -0.25]);
        let udu = mat3_mul(&mat3_dag(&u1), &u1);
        let id = mat3_id();
        let err = mat3_frob(&mat3_sub(&udu, &id));
        assert!(err < 1e-14, "SU(3) unitarity error {err}");
        let d = mat3_det(&u1);
        assert!(d.sub(C64::ONE).abs() < 1e-14, "SU(3) det error {:?}", d);
        let comm = mat3_sub(&mat3_mul(&u1, &u2), &mat3_mul(&u2, &u1));
        assert!(mat3_frob(&comm) > 0.1, "SU(3) matrices must not commute");
    }

    #[test]
    fn test_nonabelian_su2_sq_u1y_and_wz_3cube() {
        let g = build_dirac_gammas_4d();
        let torus = D4Torus::new([4, 2, 4, 2]);
        let (rows, comm, barg_err) = run_part1a_su2_sq_u1y(&torus, &g);
        assert!(comm > 0.05, "SU(2) links must be non-commuting: {comm}");
        assert!(rows[0].berry_curvature_re.abs() < 1e-12, "SM16 SU(2)^2 U(1)_Y must cancel");
        assert!(rows[1].berry_curvature_re.abs() > 1e-2, "Quark-only must be anomalous");
        assert!(barg_err < 1e-4, "Bargmann match err {barg_err}");

        let wz = run_part1d_wess_zumino_3cube(&torus, &g);
        assert!(wz.max_commutator_norm > 0.05);
        assert!(wz.max_abs_face_phase > 1e-5);
        assert_eq!(wz.discrete_cube_chern_number, 0);
        assert!(wz.discrete_bianchi_residual.abs() < 1e-11, "Discrete Bianchi err {}", wz.discrete_bianchi_residual);
        assert!(wz.diff_bianchi_sum.abs() < 1e-10, "Diff Bianchi err {}", wz.diff_bianchi_sum);
        assert!(wz.diff_bianchi_suppression > 1e10, "Diff Bianchi suppression {}", wz.diff_bianchi_suppression);
    }

    #[test]
    fn test_witten_q1_bpst_q2_smooth_and_domain_wall_decoupling() {
        let g = build_dirac_gammas_4d();
        let w8 = build_real_structure_basis_8();
        let torus = D4Torus::new([4, 2, 4, 2]);
        let w1 = evaluate_witten_sector("bpst", 1, &torus, &g, &w8, 10, |sp| {
            build_su2_bpst_path_links(&torus, sp, 0.90, 1.50, true)
        });
        assert!(w1.real_structure_max_imag_err < 1e-13);
        assert!(w1.gw_relation_err < 1e-12);
        assert!((w1.index_trace_val - 1.0).abs() < 1e-10, "w1 index={}", w1.index_trace_val);
        assert_eq!((w1.zero_mode_n_plus, w1.zero_mode_n_minus), (1, 0));
        assert!(w1.min_link_sum_norm > 0.5, "Q=+1 minLinkSumNorm={}", w1.min_link_sum_norm);
        assert_eq!(w1.spectral_crossings, 1);
        assert!(w1.crossing_min_abs_eig < 1e-6);
        assert!((w1.single_doublet_holonomy - (-1.0)).abs() < 1e-12);
        assert!((w1.sm_4_doublets_sign - 1.0).abs() < 1e-12);

        let w2 = evaluate_witten_sector("q2", 2, &torus, &g, &w8, 12, |sp| {
            build_su2_q2_control_path_links(&torus, sp)
        });
        assert!(w2.min_link_sum_norm > 0.5, "Q=+2 minLinkSumNorm={}", w2.min_link_sum_norm);
        assert_eq!((w2.zero_mode_n_plus, w2.zero_mode_n_minus), (2, 0));
        assert_eq!(w2.spectral_crossings, 2);
        assert!(w2.crossing_min_abs_eig < 1e-6, "Q=+2 crossing_min_abs_eig={}", w2.crossing_min_abs_eig);
        assert!((w2.single_doublet_holonomy - 1.0).abs() < 1e-12);

        let w0 = evaluate_witten_sector("q0", 0, &torus, &g, &w8, 10, |sp| {
            build_su2_bpst_path_links(&torus, sp, 0.90, 0.25, true)
        });
        assert_eq!((w0.zero_mode_n_plus, w0.zero_mode_n_minus), (0, 0));
        assert_eq!(w0.spectral_crossings, 0);

        let (bg, _) = build_nonabelian_su2_bg_links(&torus, 0.25, 0.25, 0.15);
        let dw1 = evaluate_5d_domain_wall_slab("chiral", &torus, &bg, &g, 1.0, 0.5);
        let dw0 = evaluate_5d_domain_wall_slab("ctrl", &torus, &bg, &g, 0.0, 0.5);
        assert!(dw1.transfer_hermiticity_err < 1e-13);
        assert!(dw1.mobility_gap_alpha > 0.2);
        assert!(dw1.fit_r2 > 0.99);
        assert!(dw1.decay_ratio_4_to_16 > 50.0);
        assert!(dw0.slices[3].gw_defect_op_norm > 0.25);
    }

    #[test]
    fn test_fast_schur_forces_l6_fd_and_reversibility() {
        let oct = build_oct_gammas();
        let (gf, rf, rev, dh) = run_hmc_integrity_l6(&oct);
        assert!(gf < 1e-6, "L=6 gauge force FD err {gf}");
        assert!(rf < 1e-6, "L=6 rotor force FD err {rf}");
        assert!(rev < 1e-12, "L=6 reversibility err {rev}");
        assert!(dh < 1e-10, "L=6 reversibility dH {dh}");
    }
}
