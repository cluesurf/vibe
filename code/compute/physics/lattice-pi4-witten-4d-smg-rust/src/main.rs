#![forbid(unsafe_code)]
#![deny(warnings)]
// =================================================================================================
// 4D LATTICE pi_4(SU(2)) = Z_2 EXPLICIT LARGE GAUGE TRANSFORMATION WITTEN ANOMALY SPECTRAL FLOW
// AND 4D (3+1D) DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED CHIRAL SMG HMC BENCHMARK
// =================================================================================================
//
// Zero external dependencies (pure Rust std), strictly deterministic (zero PRNG in Part 1;
// explicit fixed-seed 64-bit SplitMix64 with Box-Muller momentum refreshment in Part 2 4D HMC).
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
// 1. DETERMINISTIC SPLITMIX64, COMPLEX, QUATERNION SU(2), AND LINEAR ALGEBRA PRIMITIVES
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

/// Exact `SU(2)` quaternion `U = a0 I + i (a1 sigma_1 + a2 sigma_2 + a3 sigma_3)` (`||a|| = 1`).
#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    const ID: Quat = Quat { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 };
    const NEG_ID: Quat = Quat { a0: -1.0, a1: 0.0, a2: 0.0, a3: 0.0 };

    #[inline]
    fn norm(self) -> f64 {
        (self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3).sqrt()
    }

    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm();
        Self { a0: self.a0 / n, a1: self.a1 / n, a2: self.a2 / n, a3: self.a3 / n }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self { a0: self.a0 + o.a0, a1: self.a1 + o.a1, a2: self.a2 + o.a2, a3: self.a3 + o.a3 }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self { a0: self.a0 * s, a1: self.a1 * s, a2: self.a2 * s, a3: self.a3 * s }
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
            Quat { a0: th.cos(), a1: s * v[0], a2: s * v[1], a3: s * v[2] }
        }
    }

    #[inline]
    fn frob_dist(self, o: Self) -> f64 {
        let d0 = self.a0 - o.a0;
        let d1 = self.a1 - o.a1;
        let d2 = self.a2 - o.a2;
        let d3 = self.a3 - o.a3;
        (2.0 * (d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3)).sqrt()
    }

    /// Shortest geodesic on `SU(2)` from `u0` to `u1` at parameter `s in [0, 1]`,
    /// returning `(u(s), ||(1 - s) u0 + s u1||)`.
    #[inline]
    fn geodesic(u0: Quat, u1: Quat, s: f64) -> (Quat, f64) {
        let lin_norm = u0.scale(1.0 - s).add(u1.scale(s)).norm();
        let d = u0.conj().mul(u1).normalize();
        let vnorm = (d.a1 * d.a1 + d.a2 * d.a2 + d.a3 * d.a3).sqrt();
        let th = vnorm.atan2(d.a0);
        if vnorm < 1e-13 {
            (u0, lin_norm)
        } else {
            let step = Quat::from_exp([
                s * th * d.a1 / vnorm,
                s * th * d.a2 / vnorm,
                s * th * d.a3 / vnorm,
            ]);
            (u0.mul(step).normalize(), lin_norm)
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
fn re_tr_i_sigma(k: usize, w: [[C64; 2]; 2]) -> f64 {
    match k {
        0 => -(w[1][0].im + w[0][1].im),
        1 => w[1][0].re - w[0][1].re,
        2 => -(w[0][0].im - w[1][1].im),
        _ => unreachable!(),
    }
}

/// Implicit symmetric tridiagonal QL eigensolver (`T Z = Z diag(d)`).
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

/// Exact real symmetric eigensolver via Householder tridiagonalization + implicit QL
/// (`A V = V diag(E)`, sorted ascending; column `k` stored contiguously at `vecs[k*n..(k+1)*n]`).
fn real_symmetric_eig(mat: &[f64], n: usize, need_vecs: bool) -> (Vec<f64>, Vec<f64>) {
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
        let mut max_v2 =
            ar[col * n + col] * ar[col * n + col] + ai[col * n + col] * ai[col * n + col];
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
// 2. PART 1: EXPLICIT 4D LATTICE pi_4(SU(2)) = Z_2 LARGE GAUGE TRANSFORMATION & WITTEN ANOMALY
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
    root_triples: Vec<(usize, usize, usize)>,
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
        // Build unique triangular D_4 plaquettes (e1, e2, e3) with e1 + e2 + e3 = 0
        let roots = d4_roots();
        let mut root_triples = Vec::new();
        for i in 0..24 {
            for j in (i + 1)..24 {
                let sum = [
                    roots[i][0] + roots[j][0],
                    roots[i][1] + roots[j][1],
                    roots[i][2] + roots[j][2],
                    roots[i][3] + roots[j][3],
                ];
                let norm2 = sum[0] * sum[0] + sum[1] * sum[1] + sum[2] * sum[2] + sum[3] * sum[3];
                if norm2 == 2 {
                    let neg = [-sum[0], -sum[1], -sum[2], -sum[3]];
                    if let Some(k) = roots.iter().position(|&r| r == neg) {
                        if k > j {
                            root_triples.push((i, j, k));
                        }
                    }
                }
            }
        }
        Self { dims, sites, site_of, root_triples }
    }

    #[inline]
    fn ambient_idx(dims: [usize; 4], x: [usize; 4]) -> usize {
        ((x[0] * dims[1] + x[1]) * dims[2] + x[2]) * dims[3] + x[3]
    }

    #[inline]
    fn shift_vec(&self, x: [usize; 4], e: [i32; 4]) -> [usize; 4] {
        let mut y = [0; 4];
        for mu in 0..4 {
            y[mu] = ((x[mu] as i32 + e[mu]).rem_euclid(self.dims[mu] as i32)) as usize;
        }
        y
    }

    #[inline]
    fn site_index(&self, x: [usize; 4]) -> usize {
        self.site_of[Self::ambient_idx(self.dims, x)].expect("Coordinate must lie on D_4")
    }
}

/// Real-analytic Hopf suspension `g_W : S^4 -> SU(2)` generating `pi_4(SU(2)) = Z_2`:
///   `g_W(y) = -sin(pi y_4 / 2) I + i [cos(pi y_4 / 2) / (1 - y_4^2)] (n_H(y_0..y_3) . sigma)`
/// Smoothly maps `y_4 = -1` (south pole) to `+I`, `y_4 = +1` (north pole) to `-I`,
/// and the equator `y_4 = 0` to `i (eta(y_0..y_3) . sigma)` via the Hopf fibration `S^3 -> S^2`.
fn hopf_suspension_s4_to_su2(y: [f64; 5]) -> Quat {
    let y4 = y[4].clamp(-1.0, 1.0);
    let a0 = -(0.5 * PI * y4).sin();
    let one_m_y4_sq = 1.0 - y4 * y4;
    let f = if one_m_y4_sq < 1e-10 {
        let eps = 1.0 - y4.abs();
        (PI / 4.0) * (1.0 + 0.5 * eps)
    } else {
        (0.5 * PI * y4).cos() / one_m_y4_sq
    };
    let n1 = 2.0 * (y[0] * y[2] + y[1] * y[3]);
    let n2 = 2.0 * (y[1] * y[2] - y[0] * y[3]);
    let n3 = y[0] * y[0] + y[1] * y[1] - y[2] * y[2] - y[3] * y[3];
    Quat { a0, a1: f * n1, a2: f * n2, a3: f * n3 }.normalize()
}

/// Degree-1 torus map `T^4 -> S^4` collapsing `r >= r_cut` smoothly to the south pole `y_4 = -1`,
/// sending `center` to the north pole `y_4 = +1`, with quadratic radial profile `theta(r) = pi (r / r_cut)^2`
/// placing all `24` `D_4` nearest neighbors (`r = sqrt(2)`) directly onto the equator `y_4 = 0`.
fn torus_to_s4_quadratic(x: [usize; 4], dims: [usize; 4], center: [f64; 4], r_cut: f64) -> [f64; 5] {
    let mut d = [0.0_f64; 4];
    for mu in 0..4 {
        let l = dims[mu] as f64;
        let mut dm = (x[mu] as f64) - center[mu];
        while dm > 0.5 * l {
            dm -= l;
        }
        while dm <= -0.5 * l {
            dm += l;
        }
        d[mu] = dm;
    }
    let r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3];
    let r = r2.sqrt();
    if r >= r_cut {
        return [0.0, 0.0, 0.0, 0.0, -1.0];
    }
    if r < 1e-14 {
        return [0.0, 0.0, 0.0, 0.0, 1.0];
    }
    let th = PI * (r2 / (r_cut * r_cut));
    let s = th.sin() / r;
    [d[0] * s, d[1] * s, d[2] * s, d[3] * s, th.cos()]
}

/// `D_4` triangular-plaquette Wilson action `S_W(U) = sum_{x, (e1,e2,e3)} (1 - (1/2) Re Tr(U_{x,e1} U_{x+e1,e2} U_{x+e1+e2,e3}))`.
fn d4_wilson_action(torus: &D4Torus, d4_links: &[Vec<Quat>]) -> f64 {
    let roots = d4_roots();
    let mut act = 0.0_f64;
    for (sx, &x) in torus.sites.iter().enumerate() {
        for &(i, j, k) in &torus.root_triples {
            let y = torus.shift_vec(x, roots[i]);
            let sy = torus.site_index(y);
            let z = torus.shift_vec(y, roots[j]);
            let sz = torus.site_index(z);
            let p = d4_links[sx][i].mul(d4_links[sy][j]).mul(d4_links[sz][k]);
            act += 1.0 - p.a0;
        }
    }
    act
}

/// Build the `D_4` Hermitian Wilson-Dirac operator `H_W(U)` directly in the `W_8` real basis
/// (`W_8 H_W W_8^dag`), returning `(real_symmetric_matrix, max_imag_err)`.
fn build_d4_hw_real_direct(
    torus: &D4Torus,
    d4_links: &[Vec<Quat>],
    ap_dir: Option<usize>,
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
    w8: &[[C64; 8]; 8],
) -> (Vec<f64>, f64) {
    let ns = torus.sites.len();
    let n = 8 * ns;
    let roots = d4_roots();
    let mut rmat = vec![0.0_f64; n * n];
    let mut max_im = 0.0_f64;
    let diag_val = 2.0 * r_wilson - m0;
    for s in 0..ns {
        for a in 0..8 {
            let g5 = if a < 4 { 1.0 } else { -1.0 };
            rmat[(8 * s + a) * n + (8 * s + a)] = g5 * diag_val;
        }
    }
    for (sx, &x) in torus.sites.iter().enumerate() {
        for (ri, &e) in roots.iter().enumerate() {
            let y = torus.shift_vec(x, e);
            let sy = torus.site_index(y);
            let bc = match ap_dir {
                Some(d) => {
                    let next = (x[d] as i32) + e[d];
                    if next < 0 || next >= (torus.dims[d] as i32) {
                        -1.0
                    } else {
                        1.0
                    }
                }
                None => 1.0,
            };
            let u2 = d4_links[sx][ri].to_mat2();
            let mut blk = [[C64::ZERO; 8]; 8];
            for a in 0..4 {
                let g5 = if a < 2 { 1.0 } else { -1.0 };
                for b in 0..4 {
                    let mut ge = C64::ZERO;
                    for mu in 0..4 {
                        if e[mu] != 0 {
                            ge = ge.add(gammas[mu][a][b].scale(e[mu] as f64));
                        }
                    }
                    let w_ab = if a == b { ge.sub(C64::new(r_wilson, 0.0)) } else { ge };
                    if w_ab.re == 0.0 && w_ab.im == 0.0 {
                        continue;
                    }
                    let pref = w_ab.scale(g5 * bc / 12.0);
                    for ca in 0..2 {
                        for cb in 0..2 {
                            blk[2 * a + ca][2 * b + cb] = pref.mul(u2[ca][cb]);
                        }
                    }
                }
            }
            for a in 0..8 {
                for b in 0..8 {
                    let mut acc = C64::ZERO;
                    for p in 0..8 {
                        let wap = w8[a][p];
                        if wap.re == 0.0 && wap.im == 0.0 {
                            continue;
                        }
                        for q in 0..8 {
                            let wbq = w8[b][q];
                            if wbq.re == 0.0 && wbq.im == 0.0 {
                                continue;
                            }
                            acc = acc.add(wap.mul(blk[p][q]).mul(wbq.conj()));
                        }
                    }
                    max_im = max_im.max(acc.im.abs());
                    rmat[(8 * sx + a) * n + (8 * sy + b)] += acc.re;
                }
            }
        }
    }
    (rmat, max_im)
}

/// Apply block-diagonal real-basis gauge transformation `G = W_8 (I_4 otimes g(x)) W_8^dag` to a vector `v`.
fn apply_gauge_real_vec(g_sites: &[Quat], w8: &[[C64; 8]; 8], v: &[f64]) -> Vec<f64> {
    let ns = g_sites.len();
    let mut out = vec![0.0_f64; 8 * ns];
    for sx in 0..ns {
        let g2 = g_sites[sx].to_mat2();
        let mut g_blk = [[C64::ZERO; 8]; 8];
        for a in 0..4 {
            for ca in 0..2 {
                for cb in 0..2 {
                    g_blk[2 * a + ca][2 * a + cb] = g2[ca][cb];
                }
            }
        }
        for a in 0..8 {
            let mut acc_v = 0.0_f64;
            for b in 0..8 {
                let mut acc = C64::ZERO;
                for p in 0..8 {
                    let wap = w8[a][p];
                    if wap.re == 0.0 && wap.im == 0.0 {
                        continue;
                    }
                    for q in 0..8 {
                        let wbq = w8[b][q];
                        if wbq.re == 0.0 && wbq.im == 0.0 {
                            continue;
                        }
                        acc = acc.add(wap.mul(g_blk[p][q]).mul(wbq.conj()));
                    }
                }
                acc_v += acc.re * v[8 * sx + b];
            }
            out[8 * sx + a] = acc_v;
        }
    }
    out
}

/// Extract `(N/2) x (N/2)` real chiral Weyl matrix `V_-(U)` (`P_- V(U)` where `V` spans `H_W < 0`).
fn extract_v_minus(vecs: &[f64], ns: usize) -> Vec<f64> {
    let n = 8 * ns;
    let half = n / 2;
    let mut vm = vec![0.0_f64; half * half];
    for col in 0..half {
        let vc = &vecs[col * n..(col + 1) * n];
        let mut row_m = 0;
        for sx in 0..ns {
            for a in 4..8 {
                vm[row_m * half + col] = vc[8 * sx + a];
                row_m += 1;
            }
        }
    }
    vm
}

/// Exact smallest singular value of `D_ov(U) |_{P_hat_+} = 2 V_-(U)`, i.e. `2 sqrt(lambda_min(V_-^T V_-))`.
fn min_dov_sv_from_v_minus(vm: &[f64], half: usize) -> f64 {
    let mut gram = vec![0.0_f64; half * half];
    for i in 0..half {
        for j in i..half {
            let mut s = 0.0_f64;
            for r in 0..half {
                s += vm[r * half + i] * vm[r * half + j];
            }
            gram[i * half + j] = s;
            gram[j * half + i] = s;
        }
    }
    let (eigs, _) = real_symmetric_eig(&gram, half, false);
    2.0 * eigs[0].max(0.0).sqrt()
}

#[derive(Clone, Debug)]
struct M0ScanPoint {
    m0: f64,
    n_neg_at_mid: usize,
    q_top_at_mid: i32,
    min_abs_hw_at_mid: f64,
}

#[derive(Clone, Debug)]
struct WittenPi4SectorReport {
    label: String,
    homotopy_description: String,
    expected_pi4_class: i32,
    m_steps: usize,
    max_spatial_g_var_frob: f64,
    g_south_dist_from_id: f64,
    g_north_dist_from_neg_id: f64,
    wilson_action_u0: f64,
    wilson_action_u1: f64,
    wilson_action_gauge_diff: f64,
    hw_spec_gauge_diff: f64,
    real_structure_max_imag_err: f64,
    min_link_linear_norm: f64,
    min_abs_hw_along_path: f64,
    chiral_subspace_dim: usize,
    min_step_overlap_det: f64,
    end_closure_log_det_abs: f64,
    det_o_witten: f64,
    weyl_zero_crossings: i32,
    crossing_s_stars: Vec<f64>,
    crossing_min_abs_dov_eig: f64,
    single_doublet_sign: f64,
    quark_3_doublets_sign: f64,
    sm_4_doublets_sign: f64,
}

fn evaluate_pi4_sector<F>(
    label: &str,
    homotopy_description: &str,
    expected_pi4_class: i32,
    torus: &D4Torus,
    g_sites: &[Quat],
    m0: f64,
    m_steps: usize,
    gammas: &[[[C64; 4]; 4]; 5],
    w8: &[[C64; 8]; 8],
    path_schedule: F,
) -> WittenPi4SectorReport
where
    F: Fn(usize, usize, f64) -> f64 + Sync,
{
    let ns = torus.sites.len();
    let n = 8 * ns;
    let half = n / 2;
    let roots = d4_roots();

    let mut max_g_var = 0.0_f64;
    let mut g_south_dist = f64::INFINITY;
    let mut g_north_dist = f64::INFINITY;
    for &g in g_sites {
        max_g_var = max_g_var.max(g.frob_dist(g_sites[0]));
        g_south_dist = g_south_dist.min(g.frob_dist(Quat::ID));
        g_north_dist = g_north_dist.min(g.frob_dist(Quat::NEG_ID));
    }

    let u0 = vec![vec![Quat::ID; 24]; ns];
    let mut u1 = vec![vec![Quat::ID; 24]; ns];
    for (sx, &x) in torus.sites.iter().enumerate() {
        for (ri, &e) in roots.iter().enumerate() {
            let y = torus.shift_vec(x, e);
            let sy = torus.site_index(y);
            u1[sx][ri] = g_sites[sx].mul(u0[sx][ri]).mul(g_sites[sy].conj()).normalize();
        }
    }

    let s_w0 = d4_wilson_action(torus, &u0);
    let s_w1 = d4_wilson_action(torus, &u1);
    let s_w_diff = (s_w1 - s_w0).abs();

    let build_links_at = |s: f64| -> (Vec<Vec<Quat>>, f64) {
        let mut us = vec![vec![Quat::ID; 24]; ns];
        let mut min_lin = f64::INFINITY;
        for (sx, &x) in torus.sites.iter().enumerate() {
            for (ri, &e) in roots.iter().enumerate() {
                let sy = torus.site_index(torus.shift_vec(x, e));
                let s_eff = path_schedule(sx, sy, s);
                let (q, ln) = Quat::geodesic(u0[sx][ri], u1[sx][ri], s_eff);
                us[sx][ri] = q;
                min_lin = min_lin.min(ln);
            }
        }
        (us, min_lin)
    };

    let step_res: Vec<(usize, Vec<f64>, Vec<f64>, f64, f64)> = thread::scope(|sc| {
        let mut hs = Vec::new();
        for step in 0..=m_steps {
            let s = (step as f64) / (m_steps as f64);
            let b_ref = &build_links_at;
            hs.push(sc.spawn(move || {
                let (us, min_lin) = b_ref(s);
                let (rmat, max_im) = build_d4_hw_real_direct(torus, &us, Some(0), 1.0, m0, gammas, w8);
                let (eigs, vecs) = real_symmetric_eig(&rmat, n, true);
                (step, eigs, vecs, min_lin, max_im)
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut min_link_linear_norm = f64::INFINITY;
    let mut real_max_imag_err = 0.0_f64;
    let mut min_abs_hw = f64::INFINITY;
    for (_, eigs, _, mln, mim) in &step_res {
        min_link_linear_norm = min_link_linear_norm.min(*mln);
        real_max_imag_err = real_max_imag_err.max(*mim);
        let me = eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
        min_abs_hw = min_abs_hw.min(me);
        let kn = eigs.iter().filter(|&&v| v < 0.0).count();
        assert_eq!(kn, half, "{label}: H_W crossed zero along interpolation path (kn={kn})");
    }

    let hw_spec_gauge_diff: f64 = step_res[0]
        .1
        .iter()
        .zip(step_res[m_steps].1.iter())
        .map(|(a, b)| (a - b).abs())
        .fold(0.0, f64::max);

    // Parallel-transport real frame V(s) spanning P_hat_+(U(s)) and track oriented Z_Weyl(s) = det(V_-(s))
    let mut hol = 1.0_f64;
    let mut min_step_logdet = f64::INFINITY;
    let mut cum_sign = 1.0_f64;
    let mut z_oriented = Vec::with_capacity(m_steps + 1);
    let (sg0, _) = real_det_sign_and_log(&extract_v_minus(&step_res[0].2, ns), half);
    z_oriented.push(cum_sign * sg0);

    for step in 0..m_steps {
        let v0 = &step_res[step].2;
        let v1 = &step_res[step + 1].2;
        let mut ov = vec![0.0_f64; half * half];
        for i in 0..half {
            let vi = &v0[i * n..(i + 1) * n];
            for j in 0..half {
                let vj = &v1[j * n..(j + 1) * n];
                let mut acc = 0.0;
                for r in 0..n {
                    acc += vi[r] * vj[r];
                }
                ov[i * half + j] = acc;
            }
        }
        let (sg, ld) = real_det_sign_and_log(&ov, half);
        min_step_logdet = min_step_logdet.min(ld);
        cum_sign *= sg;
        hol *= sg;
        let (sgz, _) = real_det_sign_and_log(&extract_v_minus(v1, ns), half);
        z_oriented.push(cum_sign * sgz);
    }

    // Endpoint orthogonal closure O_Witten = (G_W V(0))^T V(1)
    let v0 = &step_res[0].2;
    let v1 = &step_res[m_steps].2;
    let mut gv0 = vec![0.0_f64; half * n];
    for i in 0..half {
        let gvi = apply_gauge_real_vec(g_sites, w8, &v0[i * n..(i + 1) * n]);
        gv0[i * n..(i + 1) * n].copy_from_slice(&gvi);
    }
    let mut ov_end = vec![0.0_f64; half * half];
    for i in 0..half {
        let vi = &v1[i * n..(i + 1) * n];
        for j in 0..half {
            let vj = &gv0[j * n..(j + 1) * n];
            let mut acc = 0.0;
            for r in 0..n {
                acc += vi[r] * vj[r];
            }
            ov_end[i * half + j] = acc;
        }
    }
    let (sg_end, ld_end) = real_det_sign_and_log(&ov_end, half);
    hol *= sg_end;

    // Collect every sign-change bracket of oriented Z_Weyl(s) and bisect to pinpoint s_* and min|sigma(D_ov)|!
    let mut brackets: Vec<(usize, usize)> = Vec::new();
    for step in 0..m_steps {
        if z_oriented[step] * z_oriented[step + 1] <= 0.0 {
            // Avoid double-counting if z_oriented[step] == 0 exactly
            if z_oriented[step] != 0.0 {
                brackets.push((step, step + 1));
            }
        }
    }
    let weyl_zero_crossings = brackets.len() as i32;
    let bracket_results: Vec<(f64, f64)> = thread::scope(|sc| {
        let mut hs = Vec::with_capacity(brackets.len());
        for &(i_lo, i_hi) in &brackets {
            let sr_ref = &step_res;
            let b_ref = &build_links_at;
            hs.push(sc.spawn(move || {
                let mut s_lo = (i_lo as f64) / (m_steps as f64);
                let mut s_hi = (i_hi as f64) / (m_steps as f64);

                // Check if either grid endpoint is already an exact zero (e.g., s = 0.5 by symmetry!)
                let sv_lo = min_dov_sv_from_v_minus(&extract_v_minus(&sr_ref[i_lo].2, ns), half);
                if sv_lo < 1e-9 {
                    return (s_lo, sv_lo);
                }
                let sv_hi = min_dov_sv_from_v_minus(&extract_v_minus(&sr_ref[i_hi].2, ns), half);
                if sv_hi < 1e-9 {
                    return (s_hi, sv_hi);
                }

                let mut v_lo = sr_ref[i_lo].2[0..half * n].to_vec();
                let vm_lo0 = extract_v_minus(&v_lo, ns);
                let (mut sign_lo, ld_lo0) = real_det_sign_and_log(&vm_lo0, half);
                let vm_hi0 = extract_v_minus(&sr_ref[i_hi].2, ns);
                let (_, ld_hi0) = real_det_sign_and_log(&vm_hi0, half);
                let log_ref = ld_lo0.max(ld_hi0);
                // Maintain canonical bracket orientation f_lo > 0 > f_hi independent of frame flips
                let mut f_lo = (ld_lo0 - log_ref).exp();
                let mut f_hi = -(ld_hi0 - log_ref).exp();

                let mut s_star = 0.5 * (s_lo + s_hi);
                let mut best_sv = f64::INFINITY;
                for iter in 0..12 {
                    let s_mid = if iter % 4 != 3 && (f_lo - f_hi) > 1e-18 {
                        let frac = (f_lo / (f_lo - f_hi)).clamp(0.02, 0.98);
                        s_lo + frac * (s_hi - s_lo)
                    } else {
                        0.5 * (s_lo + s_hi)
                    };
                    let (us, _) = b_ref(s_mid);
                    let (rmat, _) = build_d4_hw_real_direct(torus, &us, Some(0), 1.0, m0, gammas, w8);
                    let (_, vecs_mid) = real_symmetric_eig(&rmat, n, true);
                    let mut ov = vec![0.0_f64; half * half];
                    for i in 0..half {
                        let vi = &v_lo[i * n..(i + 1) * n];
                        for j in 0..half {
                            let vj = &vecs_mid[j * n..(j + 1) * n];
                            let mut acc = 0.0;
                            for r in 0..n {
                                acc += vi[r] * vj[r];
                            }
                            ov[i * half + j] = acc;
                        }
                    }
                    let (sg_ov, _) = real_det_sign_and_log(&ov, half);
                    let vm_mid = extract_v_minus(&vecs_mid, ns);
                    let (sg_zm, ld_zm) = real_det_sign_and_log(&vm_mid, half);
                    let oriented_mid = sg_ov * sg_zm;
                    let mag_mid = (ld_zm - log_ref).exp();
                    if ld_zm - log_ref < -18.0 || sg_zm == 0.0 || (s_hi - s_lo) < 1e-10 {
                        s_star = s_mid;
                        best_sv = min_dov_sv_from_v_minus(&vm_mid, half);
                        if best_sv < 1e-8 {
                            break;
                        }
                    }
                    if oriented_mid * sign_lo > 0.0 {
                        s_lo = s_mid;
                        v_lo = vecs_mid[0..half * n].to_vec();
                        sign_lo = sg_zm;
                        f_lo = mag_mid;
                    } else {
                        s_hi = s_mid;
                        f_hi = -mag_mid;
                    }
                    s_star = 0.5 * (s_lo + s_hi);
                }
                if !best_sv.is_finite() {
                    let (us, _) = b_ref(s_star);
                    let (rmat, _) = build_d4_hw_real_direct(torus, &us, Some(0), 1.0, m0, gammas, w8);
                    let (_, vecs_s) = real_symmetric_eig(&rmat, n, true);
                    best_sv = min_dov_sv_from_v_minus(&extract_v_minus(&vecs_s, ns), half);
                }
                (s_star, best_sv)
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let crossing_s_stars: Vec<f64> = bracket_results.iter().map(|&(s, _)| s).collect();
    let worst_min_dov_eig = if bracket_results.is_empty() {
        1.0_f64
    } else {
        bracket_results.iter().map(|&(_, sv)| sv).fold(0.0_f64, f64::max)
    };

    WittenPi4SectorReport {
        label: label.to_string(),
        homotopy_description: homotopy_description.to_string(),
        expected_pi4_class,
        m_steps,
        max_spatial_g_var_frob: max_g_var,
        g_south_dist_from_id: g_south_dist,
        g_north_dist_from_neg_id: g_north_dist,
        wilson_action_u0: s_w0,
        wilson_action_u1: s_w1,
        wilson_action_gauge_diff: s_w_diff,
        hw_spec_gauge_diff,
        real_structure_max_imag_err: real_max_imag_err,
        min_link_linear_norm,
        min_abs_hw_along_path: min_abs_hw,
        chiral_subspace_dim: half,
        min_step_overlap_det: min_step_logdet.exp(),
        end_closure_log_det_abs: ld_end.abs(),
        det_o_witten: hol,
        weyl_zero_crossings,
        crossing_s_stars,
        crossing_min_abs_dov_eig: worst_min_dov_eig,
        single_doublet_sign: hol,
        quark_3_doublets_sign: hol.powi(3),
        sm_4_doublets_sign: hol.powi(4),
    }
}

// =================================================================================================
// 3. PART 2: 4D (3+1D) DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED CHIRAL SMG HMC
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
struct SmgLattice4D {
    dims: [usize; 4],
    vol: usize,
    n_half: usize,
}

impl SmgLattice4D {
    fn new(dims: [usize; 4]) -> Self {
        let vol = dims[0] * dims[1] * dims[2] * dims[3];
        assert!(vol % 2 == 0, "4D lattice volume must be even");
        Self { dims, vol, n_half: vol / 2 }
    }

    #[inline]
    fn coords(&self, site: usize) -> [usize; 4] {
        let x3 = site % self.dims[3];
        let q3 = site / self.dims[3];
        let x2 = q3 % self.dims[2];
        let q2 = q3 / self.dims[2];
        let x1 = q2 % self.dims[1];
        let x0 = q2 / self.dims[1];
        [x0, x1, x2, x3]
    }

    #[inline]
    fn site_of(&self, c: [usize; 4]) -> usize {
        ((c[0] * self.dims[1] + c[1]) * self.dims[2] + c[2]) * self.dims[3] + c[3]
    }

    #[inline]
    fn parity(&self, site: usize) -> usize {
        let c = self.coords(site);
        (c[0] + c[1] + c[2] + c[3]) & 1
    }

    #[inline]
    fn eps(&self, site: usize) -> f64 {
        if self.parity(site) == 0 { 1.0 } else { -1.0 }
    }

    #[inline]
    fn fwd(&self, site: usize, mu: usize) -> (usize, f64) {
        let mut c = self.coords(site);
        let bc = if mu == 3 && c[3] + 1 == self.dims[3] { -1.0 } else { 1.0 };
        c[mu] = (c[mu] + 1) % self.dims[mu];
        (self.site_of(c), bc)
    }

    #[inline]
    fn bwd(&self, site: usize, mu: usize) -> (usize, f64) {
        let mut c = self.coords(site);
        let bc = if mu == 3 && c[3] == 0 { -1.0 } else { 1.0 };
        c[mu] = (c[mu] + self.dims[mu] - 1) % self.dims[mu];
        (self.site_of(c), bc)
    }

    /// Standard 4D Kogut-Susskind staggered phase `eta_mu(x) = (-1)^{sum_{nu < mu} x_nu}`.
    #[inline]
    fn eta(&self, site: usize, mu: usize) -> f64 {
        let c = self.coords(site);
        let sum = match mu {
            0 => 0,
            1 => c[0],
            2 => c[0] + c[1],
            3 => c[0] + c[1] + c[2],
            _ => unreachable!(),
        };
        if (sum & 1) == 0 { 1.0 } else { -1.0 }
    }

    #[inline]
    fn link_idx(&self, site: usize, mu: usize) -> usize {
        site * 4 + mu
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
struct Smg4DConfig {
    links: Vec<Quat>,
    rotors: Vec<[f64; 8]>,
}

impl Smg4DConfig {
    fn random(lat: &SmgLattice4D, rng: &mut SplitMix64) -> Self {
        let mut links = Vec::with_capacity(lat.vol * 4);
        for _ in 0..(lat.vol * 4) {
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
struct Smg4DParams {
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

/// 4D Wilson plaquette action `S_g = -beta_g sum_{x, mu < nu} (1/2) Re Tr P_{mu,nu}(x)` (`6 V` plaquettes).
fn gauge_action_and_plaq_4d(lat: &SmgLattice4D, cfg: &Smg4DConfig, beta_g: f64) -> (f64, f64) {
    let mut sum_p = 0.0_f64;
    for x in 0..lat.vol {
        for mu in 0..4 {
            let (x_mu, _) = lat.fwd(x, mu);
            for nu in (mu + 1)..4 {
                let (x_nu, _) = lat.fwd(x, nu);
                let p = cfg.links[lat.link_idx(x, mu)]
                    .mul(cfg.links[lat.link_idx(x_mu, nu)])
                    .mul(cfg.links[lat.link_idx(x_nu, mu)].conj())
                    .mul(cfg.links[lat.link_idx(x, nu)].conj());
                sum_p += p.a0;
            }
        }
    }
    (-beta_g * sum_p, sum_p / ((6 * lat.vol) as f64))
}

fn gauge_staple_sum_4d(lat: &SmgLattice4D, cfg: &Smg4DConfig, x: usize, mu: usize) -> Quat {
    let (x_mu, _) = lat.fwd(x, mu);
    let mut sum = Quat { a0: 0.0, a1: 0.0, a2: 0.0, a3: 0.0 };
    for nu in 0..4 {
        if nu == mu {
            continue;
        }
        let (x_nu, _) = lat.fwd(x, nu);
        let fwd_st = cfg.links[lat.link_idx(x_mu, nu)]
            .mul(cfg.links[lat.link_idx(x_nu, mu)].conj())
            .mul(cfg.links[lat.link_idx(x, nu)].conj());
        let (x_mnu, _) = lat.bwd(x, nu);
        let (x_mu_mnu, _) = lat.bwd(x_mu, nu);
        let bwd_st = cfg.links[lat.link_idx(x_mu_mnu, nu)]
            .conj()
            .mul(cfg.links[lat.link_idx(x_mnu, mu)].conj())
            .mul(cfg.links[lat.link_idx(x_mnu, nu)]);
        sum = sum.add(fwd_st).add(bwd_st);
    }
    sum
}

fn rotor_action_and_nn_4d(lat: &SmgLattice4D, cfg: &Smg4DConfig, kappa: f64, h_pin: f64) -> (f64, f64) {
    let mut nn_sum = 0.0_f64;
    let mut pin_sum = 0.0_f64;
    for x in 0..lat.vol {
        pin_sum += cfg.rotors[x][1];
        for mu in 0..4 {
            let (y, _) = lat.fwd(x, mu);
            nn_sum += dot8(&cfg.rotors[x], &cfg.rotors[y]);
        }
    }
    (-kappa * nn_sum - h_pin * pin_sum, nn_sum / ((4 * lat.vol) as f64))
}

struct SchurCore4D {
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

fn build_schur_core_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> SchurCore4D {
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
                        schur[(io * 16 + c * 8 + f1) * nd + (io * 16 + c * 8 + f2)] =
                            C64::new(v, 0.0);
                    }
                }
            }
        }
    }

    let mut keo_by_e: Vec<Vec<(usize, [[C64; 2]; 2])>> = vec![Vec::with_capacity(8); nh];
    let mut koe_by_e: Vec<Vec<(usize, [[C64; 2]; 2])>> = vec![Vec::with_capacity(8); nh];
    for (ie, &xe) in evens.iter().enumerate() {
        for mu in 0..4 {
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

    SchurCore4D { evens, odds, local, a_even_inv, keo_by_e, koe_by_e, log_det_ee, schur, nd }
}

/// Build direct full `16 V x 16 V` complex staggered fermion matrix for dense Schur parity check.
fn build_full_fermion_matrix_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> Vec<C64> {
    let dim = 16 * lat.vol;
    let mut mat = vec![C64::ZERO; dim * dim];
    for x in 0..lat.vol {
        let ax = build_site_yukawa(&cfg.rotors[x], lat.eps(x), p.g_smg, p.m_break, gammas);
        for c in 0..2 {
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let v = ax[f1][f2];
                    if v != 0.0 {
                        mat[(x * 16 + c * 8 + f1) * dim + (x * 16 + c * 8 + f2)] = C64::new(v, 0.0);
                    }
                }
            }
        }
        for mu in 0..4 {
            let eta_x = lat.eta(x, mu);
            let (y, bc_f) = lat.fwd(x, mu);
            let cf = 0.5 * eta_x * bc_f;
            let u = cfg.links[lat.link_idx(x, mu)].to_mat2();
            let u_dag = cfg.links[lat.link_idx(x, mu)].conj().to_mat2();
            for c1 in 0..2 {
                for c2 in 0..2 {
                    let vf = u[c1][c2].scale(cf);
                    let vb = u_dag[c1][c2].scale(-cf);
                    for f in 0..8 {
                        let rx = x * 16 + c1 * 8 + f;
                        let cy = y * 16 + c2 * 8 + f;
                        mat[rx * dim + cy] = mat[rx * dim + cy].add(vf);
                        let ry = y * 16 + c1 * 8 + f;
                        let cx = x * 16 + c2 * 8 + f;
                        mat[ry * dim + cx] = mat[ry * dim + cx].add(vb);
                    }
                }
            }
        }
    }
    mat
}

fn eval_fermion_log_det_only_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (f64, f64) {
    let sc = build_schur_core_4d(lat, cfg, p, gammas);
    let (la_s, ph_s) = complex_lu_log_det(&sc.schur, sc.nd);
    (sc.log_det_ee + la_s, ph_s)
}

fn compute_hmc_forces_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (Vec<[f64; 3]>, Vec<[f64; 8]>, f64) {
    let mut g_force = vec![[0.0_f64; 3]; lat.vol * 4];
    let mut r_force = vec![[0.0_f64; 8]; lat.vol];

    // 1. 4D Wilson gauge plaquette force
    for x in 0..lat.vol {
        for mu in 0..4 {
            let st = gauge_staple_sum_4d(lat, cfg, x, mu);
            let uv = cfg.links[lat.link_idx(x, mu)].mul(st).to_mat2();
            let idx = lat.link_idx(x, mu);
            for k in 0..3 {
                g_force[idx][k] = 0.5 * p.beta_g * re_tr_i_sigma(k, uv);
            }
        }
    }

    // 2. 4D bosonic rotor hopping & pinning force
    for x in 0..lat.vol {
        let mut f_raw = [0.0_f64; 8];
        if p.kappa_rotor != 0.0 {
            for mu in 0..4 {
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

    // 3. Exact unquenched 4D dynamical fermion forces via partial-block Schur complement
    let sc = build_schur_core_4d(lat, cfg, p, gammas);
    let (la_s, _, s_inv) = complex_lu_log_det_and_inv(&sc.schur, sc.nd);
    let log_det = sc.log_det_ee + la_s;
    let nd = sc.nd;

    // Odd-site rotor forces from diagonal 16x16 blocks of S^{-1} = G_{oo}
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

    // Even-site diagonal G_{ee} and 8 neighbor blocks G_{eo}, G_{oe}
    for (ie, &xe) in sc.evens.iter().enumerate() {
        let inv_e = &sc.a_even_inv[ie];
        let mut nb_odds: Vec<usize> = Vec::with_capacity(8);
        for &(io_nb, _) in &sc.keo_by_e[ie] {
            if !nb_odds.contains(&io_nb) {
                nb_odds.push(io_nb);
            }
        }
        let mut geo_blocks: Vec<(usize, [[C64; 16]; 16])> = Vec::with_capacity(nb_odds.len());
        let mut goe_blocks: Vec<(usize, [[C64; 16]; 16])> = Vec::with_capacity(nb_odds.len());

        for &io_col in &nb_odds {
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

        // Accumulate gauge fermion forces on all 8 links touching even site xe
        for mu in 0..4 {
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

            let (yo_b, bc_b) = lat.bwd(xe, mu);
            let io_b = sc.local[yo_b];
            let eta_b = lat.eta(yo_b, mu);
            let coef_b = 0.5 * eta_b * bc_b;
            let u_b = cfg.links[lat.link_idx(yo_b, mu)].to_mat2();
            let u_b_dag = cfg.links[lat.link_idx(yo_b, mu)].conj().to_mat2();
            let b_eo_b = &geo_blocks.iter().find(|&&(k, _)| k == io_b).unwrap().1;
            let b_oe_b = &goe_blocks.iter().find(|&&(k, _)| k == io_b).unwrap().1;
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

    for x in 0..lat.vol {
        let proj = dot8(&r_force[x], &cfg.rotors[x]);
        for a in 0..8 {
            r_force[x][a] -= proj * cfg.rotors[x][a];
        }
    }

    (g_force, r_force, log_det)
}

fn eval_fermion_full_inv_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (f64, f64, Vec<C64>) {
    let sc = build_schur_core_4d(lat, cfg, p, gammas);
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
                        let s_row =
                            &s_inv[(io_nb * 16 + c2 * 8 + f) * nd..(io_nb * 16 + c2 * 8 + f + 1) * nd];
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

fn total_potential_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> f64 {
    let (sg, _) = gauge_action_and_plaq_4d(lat, cfg, p.beta_g);
    let (sr, _) = rotor_action_and_nn_4d(lat, cfg, p.kappa_rotor, p.h_pin);
    let (la, _) = eval_fermion_log_det_only_4d(lat, cfg, p, gammas);
    sg + sr - la
}

fn kinetic_energy_4d(p_g: &[[f64; 3]], p_r: &[[f64; 8]]) -> f64 {
    let mut ke = 0.0;
    for pg in p_g {
        ke += 0.5 * (pg[0] * pg[0] + pg[1] * pg[1] + pg[2] * pg[2]);
    }
    for pr in p_r {
        ke += 0.5 * dot8(pr, pr);
    }
    ke
}

fn leapfrog_trajectory_4d(
    lat: &SmgLattice4D,
    cfg: &mut Smg4DConfig,
    p_g: &mut [[f64; 3]],
    p_r: &mut [[f64; 8]],
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    dt: f64,
    n_steps: usize,
) -> (f64, f64) {
    let (mut fg, mut fr, log_det_start) = compute_hmc_forces_4d(lat, cfg, p, gammas);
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
        let (fg_next, fr_next, ld_next) = compute_hmc_forces_4d(lat, cfg, p, gammas);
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

fn hmc_step_4d(
    lat: &SmgLattice4D,
    cfg: &mut Smg4DConfig,
    p: &Smg4DParams,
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
    let ke0 = kinetic_energy_4d(&p_g, &p_r);
    let (sg0, _) = gauge_action_and_plaq_4d(lat, cfg, p.beta_g);
    let (sr0, _) = rotor_action_and_nn_4d(lat, cfg, p.kappa_rotor, p.h_pin);
    let mut trial = cfg.clone();
    let (la0, la1) = leapfrog_trajectory_4d(lat, &mut trial, &mut p_g, &mut p_r, p, gammas, dt, n_steps);
    let h0 = ke0 + sg0 + sr0 - la0;
    let (sg1, _) = gauge_action_and_plaq_4d(lat, &trial, p.beta_g);
    let (sr1, _) = rotor_action_and_nn_4d(lat, &trial, p.kappa_rotor, p.h_pin);
    let h1 = kinetic_energy_4d(&p_g, &p_r) + sg1 + sr1 - la1;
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

fn measure_smg_observables_4d(lat: &SmgLattice4D, inv: &[C64]) -> ([f64; 28], f64, Vec<f64>, Vec<f64>) {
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

    // 4D time-slice correlators along Euclidean time axis mu = 3 (dt in {0, 1, 2})
    let lt = lat.dims[3];
    let max_dt = lt.min(3);
    let mut c2f = vec![0.0_f64; max_dt];
    let mut c4f = vec![0.0_f64; max_dt];
    let mut counts = vec![0_usize; max_dt];
    for x in 0..lat.vol {
        let tx = lat.coords(x)[3];
        for y in 0..lat.vol {
            let ty = lat.coords(y)[3];
            let dt = (ty + lt - tx) % lt;
            if dt >= max_dt {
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
    for dt in 0..max_dt {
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

#[derive(Clone, Debug)]
struct Smg4DIntegrityReport {
    lattice: String,
    gauge_force_max_rel_err: f64,
    rotor_force_max_rel_err: f64,
    reversibility_max_err: f64,
    reversibility_delta_h: f64,
    schur_vs_dense_rel_err: f64,
    kramers_max_imag_ratio: f64,
}

fn audit_hmc_integrity_4d(gammas: &[[[f64; 8]; 8]; 7]) -> Smg4DIntegrityReport {
    let lat = SmgLattice4D::new([2, 2, 2, 2]);
    let p = Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.4, m_break: 0.0, h_pin: 0.0 };
    let mut rng = SplitMix64::new(0x4d34_534d_4734_4401);
    let cfg = Smg4DConfig::random(&lat, &mut rng);

    let (fg, fr, ld_schur) = compute_hmc_forces_4d(&lat, &cfg, &p, gammas);
    let full_m = build_full_fermion_matrix_4d(&lat, &cfg, &p, gammas);
    let (ld_dense, ph_dense) = complex_lu_log_det(&full_m, 16 * lat.vol);
    let schur_vs_dense_rel_err = (ld_schur - ld_dense).abs() / ld_dense.abs().max(1.0);
    let kramers_max_imag_ratio = ph_dense.sin().abs();

    // Analytic vs central finite-difference gauge force on 12 links
    let eps = 1e-6;
    let mut gauge_max_rel = 0.0_f64;
    for l in 0..12 {
        for k in 0..3 {
            let mut v = [0.0; 3];
            v[k] = eps;
            let qp = Quat::from_exp(v);
            v[k] = -eps;
            let qm = Quat::from_exp(v);
            let mut cp = cfg.clone();
            cp.links[l] = qp.mul(cfg.links[l]).normalize();
            let mut cm = cfg.clone();
            cm.links[l] = qm.mul(cfg.links[l]).normalize();
            let fd = -(total_potential_4d(&lat, &cp, &p, gammas)
                - total_potential_4d(&lat, &cm, &p, gammas))
                / (2.0 * eps);
            let rel = (fg[l][k] - fd).abs() / fg[l][k].abs().max(fd.abs()).max(1.0);
            gauge_max_rel = gauge_max_rel.max(rel);
        }
    }

    // Analytic vs central finite-difference rotor force on 8 sites along tangent directions
    let mut rotor_max_rel = 0.0_f64;
    for x in 0..8 {
        for a in 0..8 {
            let mut u = [0.0; 8];
            u[a] = 1.0;
            let proj = dot8(&u, &cfg.rotors[x]);
            for j in 0..8 {
                u[j] -= proj * cfg.rotors[x][j];
            }
            let un = dot8(&u, &u).sqrt();
            if un < 1e-3 {
                continue;
            }
            for j in 0..8 {
                u[j] /= un;
            }
            let mut cp = cfg.clone();
            let mut cm = cfg.clone();
            let c = eps.cos();
            let s = eps.sin();
            for j in 0..8 {
                cp.rotors[x][j] = c * cfg.rotors[x][j] + s * u[j];
                cm.rotors[x][j] = c * cfg.rotors[x][j] - s * u[j];
            }
            let fd = -(total_potential_4d(&lat, &cp, &p, gammas)
                - total_potential_4d(&lat, &cm, &p, gammas))
                / (2.0 * eps);
            let an = dot8(&fr[x], &u);
            let rel = (an - fd).abs() / an.abs().max(fd.abs()).max(1.0);
            rotor_max_rel = rotor_max_rel.max(rel);
        }
    }

    // Exact symplectic leapfrog time-reversibility test
    let mut p_g = vec![[0.0; 3]; cfg.links.len()];
    for pg in &mut p_g {
        pg[0] = rng.next_normal();
        pg[1] = rng.next_normal();
        pg[2] = rng.next_normal();
    }
    let mut p_r = vec![[0.0; 8]; lat.vol];
    for x in 0..lat.vol {
        for a in 0..8 {
            p_r[x][a] = rng.next_normal();
        }
        let d = dot8(&p_r[x], &cfg.rotors[x]);
        for a in 0..8 {
            p_r[x][a] -= d * cfg.rotors[x][a];
        }
    }
    let h0 = kinetic_energy_4d(&p_g, &p_r) + total_potential_4d(&lat, &cfg, &p, gammas);
    let mut c_rev = cfg.clone();
    let mut pg_rev = p_g.clone();
    let mut pr_rev = p_r.clone();
    leapfrog_trajectory_4d(&lat, &mut c_rev, &mut pg_rev, &mut pr_rev, &p, gammas, 0.05, 5);
    for pg in &mut pg_rev {
        pg[0] = -pg[0];
        pg[1] = -pg[1];
        pg[2] = -pg[2];
    }
    for pr in &mut pr_rev {
        for a in 0..8 {
            pr[a] = -pr[a];
        }
    }
    leapfrog_trajectory_4d(&lat, &mut c_rev, &mut pg_rev, &mut pr_rev, &p, gammas, 0.05, 5);
    for pg in &mut pg_rev {
        pg[0] = -pg[0];
        pg[1] = -pg[1];
        pg[2] = -pg[2];
    }
    for pr in &mut pr_rev {
        for a in 0..8 {
            pr[a] = -pr[a];
        }
    }
    let h1 = kinetic_energy_4d(&pg_rev, &pr_rev) + total_potential_4d(&lat, &c_rev, &p, gammas);
    let mut max_rev_err = 0.0_f64;
    for i in 0..cfg.links.len() {
        max_rev_err = max_rev_err.max(cfg.links[i].frob_dist(c_rev.links[i]));
        for k in 0..3 {
            max_rev_err = max_rev_err.max((p_g[i][k] - pg_rev[i][k]).abs());
        }
    }
    for x in 0..lat.vol {
        for a in 0..8 {
            max_rev_err = max_rev_err.max((cfg.rotors[x][a] - c_rev.rotors[x][a]).abs());
            max_rev_err = max_rev_err.max((p_r[x][a] - pr_rev[x][a]).abs());
        }
    }

    Smg4DIntegrityReport {
        lattice: "2x2x2x2 (V=16, nd=128)".to_string(),
        gauge_force_max_rel_err: gauge_max_rel,
        rotor_force_max_rel_err: rotor_max_rel,
        reversibility_max_err: max_rev_err,
        reversibility_delta_h: (h1 - h0).abs(),
        schur_vs_dense_rel_err,
        kramers_max_imag_ratio,
    }
}

#[derive(Clone, Debug)]
struct Smg4DEnsembleReport {
    label: String,
    phase: String,
    dims: [usize; 4],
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
    m_2f_dt01: f64,
    m_2f_dt01_err: f64,
    m_2f_dt12: f64,
    m_2f_dt12_err: f64,
    m_4f_dt01: f64,
    m_4f_dt01_err: f64,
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

struct Chain4DData {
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

fn run_smg_4d_single_chain(
    lat: &SmgLattice4D,
    p: Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    n_therm: usize,
    n_meas_per_chain: usize,
    n_skip: usize,
    seed: u64,
) -> Chain4DData {
    let mut rng = SplitMix64::new(seed);
    let mut cfg = Smg4DConfig::random(lat, &mut rng);
    let base_dt = if lat.vol >= 64 {
        0.055
    } else if lat.vol >= 32 {
        0.072
    } else {
        0.085
    };
    let dt = if p.kappa_rotor > 0.5 { base_dt * 0.68 } else { base_dt };
    let n_steps = if p.kappa_rotor > 0.5 { 7 } else { 6 };

    for _ in 0..n_therm {
        hmc_step_4d(lat, &mut cfg, &p, gammas, &mut rng, dt, n_steps);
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
            let (acc, adh) = hmc_step_4d(lat, &mut cfg, &p, gammas, &mut rng, dt, n_steps);
            if acc {
                acc_count += 1;
            }
            total_steps += 1;
            dh_sum += adh;
        }
        let (_, plaq) = gauge_action_and_plaq_4d(lat, &cfg, p.beta_g);
        let (_, rnn) = rotor_action_and_nn_4d(lat, &cfg, p.kappa_rotor, p.h_pin);
        let (_, phase_s, inv_full) = eval_fermion_full_inv_4d(lat, &cfg, &p, gammas);
        if phase_s.cos() < 0.0 {
            neg_det_count += 1;
        }
        max_imag_ratio = max_imag_ratio.max(phase_s.sin().abs());

        let (bil, sigma_min, c2f, c4f) = measure_smg_observables_4d(lat, &inv_full);
        let mut b2_sum = 0.0_f64;
        for j in 0..28 {
            bil_series[j].push(bil[j]);
            b2_sum += bil[j] * bil[j];
        }
        plaqs.push(plaq);
        rnns.push(rnn);
        sigmas.push(sigma_min);
        chi28_s.push((lat.vol as f64) * b2_sum);
        c2f_all.push(c2f);
        c4f_all.push(c4f);
    }

    Chain4DData {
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

fn run_smg_4d_ensemble(
    label: &str,
    phase: &str,
    dims: [usize; 4],
    p: Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    n_chains: usize,
    n_therm: usize,
    n_meas_per_chain: usize,
    n_skip: usize,
    base_seed: u64,
) -> Smg4DEnsembleReport {
    let lat = SmgLattice4D::new(dims);
    let chain_data: Vec<Chain4DData> = thread::scope(|sc| {
        let mut hs = Vec::with_capacity(n_chains);
        for c in 0..n_chains {
            let seed = base_seed.wrapping_add((c as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15));
            hs.push(sc.spawn(move || {
                run_smg_4d_single_chain(&lat, p, gammas, n_therm, n_meas_per_chain, n_skip, seed)
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut acc_count = 0_usize;
    let mut total_steps = 0_usize;
    let mut dh_sum = 0.0_f64;
    let mut neg_det_count = 0_usize;
    let mut max_imag_ratio = 0.0_f64;
    let mut plaq_chains = Vec::with_capacity(n_chains);
    let mut rnn_chains = Vec::with_capacity(n_chains);
    let mut sig_chains = Vec::with_capacity(n_chains);
    let mut chi_chains = Vec::with_capacity(n_chains);
    let mut bil_chains: Vec<Vec<Vec<f64>>> = vec![Vec::with_capacity(n_chains); 28];
    let mut c2f_all = Vec::new();
    let mut c4f_all = Vec::new();

    for ch in chain_data {
        acc_count += ch.acc_count;
        total_steps += ch.total_steps;
        dh_sum += ch.dh_sum;
        neg_det_count += ch.neg_det_count;
        max_imag_ratio = max_imag_ratio.max(ch.max_imag_ratio);
        plaq_chains.push(ch.plaqs);
        rnn_chains.push(ch.rnns);
        sig_chains.push(ch.sigmas);
        chi_chains.push(ch.chi28_s);
        for j in 0..28 {
            bil_chains[j].push(ch.bil_series[j].clone());
        }
        c2f_all.extend(ch.c2f_all);
        c4f_all.extend(ch.c4f_all);
    }

    let n_meas = n_chains * n_meas_per_chain;
    let (plaquette, plaquette_err, _) = mean_and_tau_err_multichain(&plaq_chains);
    let (rotor_nn, rotor_nn_err, _) = mean_and_tau_err_multichain(&rnn_chains);
    let (sigma_min, sigma_min_err, _) = mean_and_tau_err_multichain(&sig_chains);
    let (chi_28, chi_28_err, tau_int_chi28) = mean_and_tau_err_multichain(&chi_chains);
    let n_eff_chi28 = (n_meas as f64) / (2.0 * tau_int_chi28);

    // Pair index map for Fano active 4 channels of Gamma_0: (0,1), (2,3), (4,5), (6,7)
    let mut pair_to_idx = BTreeMap::new();
    let mut pidx = 0;
    for a in 0..8 {
        for b in (a + 1)..8 {
            pair_to_idx.insert((a, b), pidx);
            pidx += 1;
        }
    }
    let active_pairs = [
        pair_to_idx[&(0, 1)],
        pair_to_idx[&(2, 3)],
        pair_to_idx[&(4, 5)],
        pair_to_idx[&(6, 7)],
    ];

    let mut max_abs_bil = 0.0_f64;
    let mut max_z = 0.0_f64;
    let mut tau_bmax = 0.5_f64;
    let mut active_4_min = f64::INFINITY;
    let mut orth_24_max = 0.0_f64;
    for j in 0..28 {
        let (m, err, tau) = mean_and_tau_err_multichain(&bil_chains[j]);
        let am = m.abs();
        if am > max_abs_bil {
            max_abs_bil = am;
            tau_bmax = tau;
        }
        if err > 1e-15 {
            max_z = max_z.max(am / err);
        }
        if active_pairs.contains(&j) {
            active_4_min = active_4_min.min(am);
        } else {
            orth_24_max = orth_24_max.max(am);
        }
    }

    // Jackknife effective masses for dt: 0 -> 1 and (when L_t >= 4) contact-free 1 -> 2
    let max_dt = dims[3].min(3);
    let eff_mass_jk = |all: &[Vec<f64>], dt_a: usize, dt_b: usize| -> (f64, f64) {
        if dt_b >= max_dt || all.is_empty() {
            return (0.0, 0.0);
        }
        let n_m = all.len();
        let sum_a: f64 = all.iter().map(|c| c[dt_a]).sum();
        let sum_b: f64 = all.iter().map(|c| c[dt_b]).sum();
        let full = ((sum_a.abs().max(1e-18)) / (sum_b.abs().max(1e-18))).ln().max(0.0);
        // Block jackknife over chains (or 8 blocks)
        let nb = n_chains.max(2).min(n_m);
        let blk = n_m / nb;
        let mut jk_vals = Vec::with_capacity(nb);
        for b in 0..nb {
            let start = b * blk;
            let end = if b + 1 == nb { n_m } else { (b + 1) * blk };
            let mut ba = 0.0;
            let mut bb = 0.0;
            for i in start..end {
                ba += all[i][dt_a];
                bb += all[i][dt_b];
            }
            let ra = (sum_a - ba).abs().max(1e-18);
            let rb = (sum_b - bb).abs().max(1e-18);
            jk_vals.push((ra / rb).ln().max(0.0));
        }
        let jm = jk_vals.iter().sum::<f64>() / (nb as f64);
        let jss: f64 = jk_vals.iter().map(|&v| (v - jm) * (v - jm)).sum();
        let jerr = (((nb - 1) as f64) / (nb as f64) * jss).sqrt();
        (full, jerr)
    };

    let (m_2f_dt01, m_2f_dt01_err) = eff_mass_jk(&c2f_all, 0, 1);
    let (m_2f_dt12, m_2f_dt12_err) = eff_mass_jk(&c2f_all, 1, 2);
    let (m_4f_dt01, m_4f_dt01_err) = eff_mass_jk(&c4f_all, 0, 1);
    let (m_4f_dt12, m_4f_dt12_err) = eff_mass_jk(&c4f_all, 1, 2);

    Smg4DEnsembleReport {
        label: label.to_string(),
        phase: phase.to_string(),
        dims,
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
        m_2f_dt01,
        m_2f_dt01_err,
        m_2f_dt12,
        m_2f_dt12_err,
        m_4f_dt01,
        m_4f_dt01_err,
        m_4f_dt12,
        m_4f_dt12_err,
        max_abs_bilinear_28: max_abs_bil,
        max_bilinear_z_score: max_z,
        chi_28,
        chi_28_err,
        tau_int_chi28,
        tau_int_bmax: tau_bmax,
        n_eff_chi28,
        active_4_min,
        orth_24_max,
    }
}

// =================================================================================================
// 4. CROSS-LANGUAGE TS <-> RUST PARITY MICRO-BENCHMARK
// =================================================================================================

#[derive(Clone, Debug)]
struct ParityMicroBenchmark {
    pi4_max_spatial_g_var_frob: f64,
    pi4_min_link_linear_norm: f64,
    pi4_wilson_action_u0: f64,
    pi4_wilson_action_u1: f64,
    pi4_wilson_action_umid: f64,
    pi4_hw_mid_rayleigh: f64,
    pi4_hw_mid_action_norm: f64,
    pi4_hw_gauge_comm_err: f64,
    d4_2x2x2x2_hw_min_abs_eig: f64,
    d4_2x2x2x2_gw_relation_err: f64,
    d4_2x2x2x2_z_weyl_log_abs: f64,
    d4_2x2x2x2_real_max_imag_err: f64,
    smg4d_seed: u64,
    smg4d_plaquette0: f64,
    smg4d_rotor_nn0: f64,
    smg4d_log_det0: f64,
    smg4d_phase0: f64,
    smg4d_gauge_force_norm0: f64,
    smg4d_rotor_force_norm0: f64,
    smg4d_plaquette_after5: f64,
    smg4d_rotor_nn_after5: f64,
    smg4d_log_det_after5: f64,
    smg4d_chi28_after5: f64,
    smg4d_sigma_min_after5: f64,
    smg4d_c2f_dt0: f64,
    smg4d_c2f_dt1: f64,
    smg4d_c4f_dt0: f64,
    smg4d_c4f_dt1: f64,
    smg4d_reversibility_max_err: f64,
}

fn run_parity_micro_benchmark(
    torus4: &D4Torus,
    g_hopf: &[Quat],
    gammas4: &[[[C64; 4]; 4]; 5],
    w8: &[[C64; 8]; 8],
    oct_gammas: &[[[f64; 8]; 8]; 7],
) -> ParityMicroBenchmark {
    // 1. 4^4 D_4 Hopf gauge transformation & sparse H_W probe observables
    let ns4 = torus4.sites.len();
    let n4 = 8 * ns4;
    let roots = d4_roots();
    let u0 = vec![vec![Quat::ID; 24]; ns4];
    let mut u1 = vec![vec![Quat::ID; 24]; ns4];
    let mut umid = vec![vec![Quat::ID; 24]; ns4];
    let mut min_lin = f64::INFINITY;
    let mut max_g_var = 0.0_f64;
    for (sx, &x) in torus4.sites.iter().enumerate() {
        max_g_var = max_g_var.max(g_hopf[sx].frob_dist(g_hopf[0]));
        for (ri, &e) in roots.iter().enumerate() {
            let sy = torus4.site_index(torus4.shift_vec(x, e));
            u1[sx][ri] = g_hopf[sx].mul(u0[sx][ri]).mul(g_hopf[sy].conj()).normalize();
            let (qm, ln) = Quat::geodesic(u0[sx][ri], u1[sx][ri], 0.5);
            umid[sx][ri] = qm;
            min_lin = min_lin.min(ln);
        }
    }
    let sw0 = d4_wilson_action(torus4, &u0);
    let sw1 = d4_wilson_action(torus4, &u1);
    let swm = d4_wilson_action(torus4, &umid);

    let (hw0, _) = build_d4_hw_real_direct(torus4, &u0, Some(0), 1.0, 1.8, gammas4, w8);
    let (hw1, _) = build_d4_hw_real_direct(torus4, &u1, Some(0), 1.0, 1.8, gammas4, w8);
    let (hwm, _) = build_d4_hw_real_direct(torus4, &umid, Some(0), 1.0, 1.8, gammas4, w8);

    let mut v_probe = vec![0.0_f64; n4];
    let mut vn2 = 0.0_f64;
    for i in 0..n4 {
        let val = ((i as f64) * 0.371_9 + 0.17).sin() + 0.5 * ((i as f64) * 1.137).cos();
        v_probe[i] = val;
        vn2 += val * val;
    }
    let inv_vn = 1.0 / vn2.sqrt();
    for x in &mut v_probe {
        *x *= inv_vn;
    }

    let matvec = |m: &[f64], v: &[f64]| -> Vec<f64> {
        let mut out = vec![0.0_f64; n4];
        for r in 0..n4 {
            let row = &m[r * n4..(r + 1) * n4];
            let mut s = 0.0;
            for c in 0..n4 {
                s += row[c] * v[c];
            }
            out[r] = s;
        }
        out
    };
    let hwm_v = matvec(&hwm, &v_probe);
    let mut rayleigh = 0.0_f64;
    let mut act_norm2 = 0.0_f64;
    for i in 0..n4 {
        rayleigh += v_probe[i] * hwm_v[i];
        act_norm2 += hwm_v[i] * hwm_v[i];
    }
    let gv = apply_gauge_real_vec(g_hopf, w8, &v_probe);
    let hw1_gv = matvec(&hw1, &gv);
    let g_hw0_v = apply_gauge_real_vec(g_hopf, w8, &matvec(&hw0, &v_probe));
    let mut comm_err = 0.0_f64;
    for i in 0..n4 {
        comm_err = comm_err.max((hw1_gv[i] - g_hw0_v[i]).abs());
    }

    // 2. 2^4 D_4 (ns = 8, dim = 64) full dense overlap GW parity probe
    let torus2 = D4Torus::new([2, 2, 2, 2]);
    let ns2 = torus2.sites.len();
    let n2 = 8 * ns2;
    let half2 = n2 / 2;
    let mut u2_links = vec![vec![Quat::ID; 24]; ns2];
    for (sx, &x) in torus2.sites.iter().enumerate() {
        for (ri, &e) in roots.iter().enumerate() {
            let ax = 0.15 * ((x[0] as f64) + 0.5 * (e[0] as f64));
            let ay = 0.11 * ((x[1] as f64) + 0.5 * (e[1] as f64));
            let az = 0.19 * ((x[2] as f64) + 0.5 * (e[2] as f64));
            let q = Quat::from_exp([
                ax * (e[1] as f64),
                ay * (e[2] as f64),
                az * (e[3] as f64),
            ]);
            let y = torus2.shift_vec(x, e);
            let sy = torus2.site_index(y);
            // Enforce exact anti-symmetry U(y, -e) = U(x, e)^dag by canonical ordering
            if sx < sy || (sx == sy && ri < 12) {
                u2_links[sx][ri] = q;
                let opp = roots
                    .iter()
                    .position(|&r| r == [-e[0], -e[1], -e[2], -e[3]])
                    .unwrap();
                u2_links[sy][opp] = q.conj();
            }
        }
    }
    let (hw2, real_im2) = build_d4_hw_real_direct(&torus2, &u2_links, Some(0), 1.0, 1.0, gammas4, w8);
    let (eigs2, vecs2) = real_symmetric_eig(&hw2, n2, true);
    let hw2_min_abs = eigs2.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
    let mut s_mat2 = vec![0.0_f64; n2 * n2];
    for k in 0..n2 {
        let sk = if eigs2[k] >= 0.0 { 1.0 } else { -1.0 };
        let vk = &vecs2[k * n2..(k + 1) * n2];
        for i in 0..n2 {
            let vi = vk[i] * sk;
            for j in 0..n2 {
                s_mat2[i * n2 + j] += vi * vk[j];
            }
        }
    }
    let g5_r = |idx: usize| -> f64 { if idx % 8 < 4 { 1.0 } else { -1.0 } };
    let mut dov2 = vec![0.0_f64; n2 * n2];
    for i in 0..n2 {
        let gi = g5_r(i);
        for j in 0..n2 {
            dov2[i * n2 + j] = (if i == j { 1.0 } else { 0.0 }) + gi * s_mat2[i * n2 + j];
        }
    }
    let mut gw_err2 = 0.0_f64;
    for i in 0..n2 {
        let gi = g5_r(i);
        for j in 0..n2 {
            let gj = g5_r(j);
            let lhs = dov2[i * n2 + j] * (gi + gj);
            let mut rhs = 0.0;
            for l in 0..n2 {
                rhs += dov2[i * n2 + l] * g5_r(l) * dov2[l * n2 + j];
            }
            gw_err2 = gw_err2.max((lhs - rhs).abs());
        }
    }
    let (_, z_ld2) = real_det_sign_and_log(&extract_v_minus(&vecs2, ns2), half2);

    // 3. 4D 2^4 SMG HMC parity micro-benchmark
    let lat4 = SmgLattice4D::new([2, 2, 2, 2]);
    let p4 = Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.3, m_break: 0.0, h_pin: 0.0 };
    let seed = 0x7061_7234_6453_4d47_u64;
    let mut rng = SplitMix64::new(seed);
    let cfg0 = Smg4DConfig::random(&lat4, &mut rng);
    let (_, plaq0) = gauge_action_and_plaq_4d(&lat4, &cfg0, p4.beta_g);
    let (_, rnn0) = rotor_action_and_nn_4d(&lat4, &cfg0, p4.kappa_rotor, p4.h_pin);
    let (ld0, ph0) = eval_fermion_log_det_only_4d(&lat4, &cfg0, &p4, oct_gammas);
    let (fg0, fr0, _) = compute_hmc_forces_4d(&lat4, &cfg0, &p4, oct_gammas);
    let gf_norm0 = fg0
        .iter()
        .map(|v| v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
        .sum::<f64>()
        .sqrt();
    let rf_norm0 = fr0.iter().map(|v| dot8(v, v)).sum::<f64>().sqrt();

    let mut p_g = vec![[0.0; 3]; cfg0.links.len()];
    for pg in &mut p_g {
        pg[0] = rng.next_normal();
        pg[1] = rng.next_normal();
        pg[2] = rng.next_normal();
    }
    let mut p_r = vec![[0.0; 8]; lat4.vol];
    for x in 0..lat4.vol {
        for a in 0..8 {
            p_r[x][a] = rng.next_normal();
        }
        let d = dot8(&p_r[x], &cfg0.rotors[x]);
        for a in 0..8 {
            p_r[x][a] -= d * cfg0.rotors[x][a];
        }
    }
    let mut cfg1 = cfg0.clone();
    let mut pg1 = p_g.clone();
    let mut pr1 = p_r.clone();
    leapfrog_trajectory_4d(&lat4, &mut cfg1, &mut pg1, &mut pr1, &p4, oct_gammas, 0.04, 5);
    let (_, plaq5) = gauge_action_and_plaq_4d(&lat4, &cfg1, p4.beta_g);
    let (_, rnn5) = rotor_action_and_nn_4d(&lat4, &cfg1, p4.kappa_rotor, p4.h_pin);
    let (ld5, _, inv5) = eval_fermion_full_inv_4d(&lat4, &cfg1, &p4, oct_gammas);
    let (bil5, sig5, c2f5, c4f5) = measure_smg_observables_4d(&lat4, &inv5);
    let chi28_5 = (lat4.vol as f64) * bil5.iter().map(|v| v * v).sum::<f64>();

    // Reverse 5 steps to measure reversibility
    let mut cfg_back = cfg1.clone();
    let mut pg_back = pg1.clone();
    let mut pr_back = pr1.clone();
    for pg in &mut pg_back {
        pg[0] = -pg[0];
        pg[1] = -pg[1];
        pg[2] = -pg[2];
    }
    for pr in &mut pr_back {
        for a in 0..8 {
            pr[a] = -pr[a];
        }
    }
    leapfrog_trajectory_4d(&lat4, &mut cfg_back, &mut pg_back, &mut pr_back, &p4, oct_gammas, 0.04, 5);
    let mut rev_err = 0.0_f64;
    for i in 0..cfg0.links.len() {
        rev_err = rev_err.max(cfg0.links[i].frob_dist(cfg_back.links[i]));
    }
    for x in 0..lat4.vol {
        for a in 0..8 {
            rev_err = rev_err.max((cfg0.rotors[x][a] - cfg_back.rotors[x][a]).abs());
        }
    }

    ParityMicroBenchmark {
        pi4_max_spatial_g_var_frob: max_g_var,
        pi4_min_link_linear_norm: min_lin,
        pi4_wilson_action_u0: sw0,
        pi4_wilson_action_u1: sw1,
        pi4_wilson_action_umid: swm,
        pi4_hw_mid_rayleigh: rayleigh,
        pi4_hw_mid_action_norm: act_norm2.sqrt(),
        pi4_hw_gauge_comm_err: comm_err,
        d4_2x2x2x2_hw_min_abs_eig: hw2_min_abs,
        d4_2x2x2x2_gw_relation_err: gw_err2,
        d4_2x2x2x2_z_weyl_log_abs: z_ld2,
        d4_2x2x2x2_real_max_imag_err: real_im2,
        smg4d_seed: seed,
        smg4d_plaquette0: plaq0,
        smg4d_rotor_nn0: rnn0,
        smg4d_log_det0: ld0,
        smg4d_phase0: ph0,
        smg4d_gauge_force_norm0: gf_norm0,
        smg4d_rotor_force_norm0: rf_norm0,
        smg4d_plaquette_after5: plaq5,
        smg4d_rotor_nn_after5: rnn5,
        smg4d_log_det_after5: ld5,
        smg4d_chi28_after5: chi28_5,
        smg4d_sigma_min_after5: sig5,
        smg4d_c2f_dt0: c2f5[0],
        smg4d_c2f_dt1: c2f5[1],
        smg4d_c4f_dt0: c4f5[0],
        smg4d_c4f_dt1: c4f5[1],
        smg4d_reversibility_max_err: rev_err,
    }
}

// =================================================================================================
// 5. DETERMINISTIC JSON SERIALIZATION (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

fn jf(v: f64) -> String {
    if !v.is_finite() {
        "0.0".to_string()
    } else if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{v:.15e}")
    }
}

fn jstr(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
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
    out
}

fn format_sector_json(r: &WittenPi4SectorReport) -> String {
    let stars: Vec<String> = r.crossing_s_stars.iter().map(|&v| jf(v)).collect();
    format!(
        concat!(
            "      {{\n",
            "        \"label\": {},\n",
            "        \"homotopyDescription\": {},\n",
            "        \"expectedPi4Class\": {},\n",
            "        \"mSteps\": {},\n",
            "        \"maxSpatialGVarFrob\": {},\n",
            "        \"gSouthDistFromId\": {},\n",
            "        \"gNorthDistFromNegId\": {},\n",
            "        \"wilsonActionU0\": {},\n",
            "        \"wilsonActionU1\": {},\n",
            "        \"wilsonActionGaugeDiff\": {},\n",
            "        \"hwSpecGaugeDiff\": {},\n",
            "        \"realStructureMaxImagErr\": {},\n",
            "        \"minLinkLinearNorm\": {},\n",
            "        \"minAbsHwAlongPath\": {},\n",
            "        \"chiralSubspaceDim\": {},\n",
            "        \"minStepOverlapDet\": {},\n",
            "        \"endClosureLogDetAbs\": {},\n",
            "        \"detOWitten\": {},\n",
            "        \"weylZeroCrossings\": {},\n",
            "        \"crossingSStars\": [{}],\n",
            "        \"crossingMinAbsDovEig\": {},\n",
            "        \"singleDoubletSign\": {},\n",
            "        \"quark3DoubletsSign\": {},\n",
            "        \"sm4DoubletsSign\": {}\n",
            "      }}"
        ),
        jstr(&r.label),
        jstr(&r.homotopy_description),
        r.expected_pi4_class,
        r.m_steps,
        jf(r.max_spatial_g_var_frob),
        jf(r.g_south_dist_from_id),
        jf(r.g_north_dist_from_neg_id),
        jf(r.wilson_action_u0),
        jf(r.wilson_action_u1),
        jf(r.wilson_action_gauge_diff),
        jf(r.hw_spec_gauge_diff),
        jf(r.real_structure_max_imag_err),
        jf(r.min_link_linear_norm),
        jf(r.min_abs_hw_along_path),
        r.chiral_subspace_dim,
        jf(r.min_step_overlap_det),
        jf(r.end_closure_log_det_abs),
        jf(r.det_o_witten),
        r.weyl_zero_crossings,
        stars.join(", "),
        jf(r.crossing_min_abs_dov_eig),
        jf(r.single_doublet_sign),
        jf(r.quark_3_doublets_sign),
        jf(r.sm_4_doublets_sign),
    )
}

fn format_ensemble_json(r: &Smg4DEnsembleReport) -> String {
    format!(
        concat!(
            "      {{\n",
            "        \"label\": {},\n",
            "        \"phase\": {},\n",
            "        \"dims\": [{}, {}, {}, {}],\n",
            "        \"vol\": {},\n",
            "        \"betaG\": {},\n",
            "        \"gSmg\": {},\n",
            "        \"kappaRotor\": {},\n",
            "        \"hPin\": {},\n",
            "        \"mBreak\": {},\n",
            "        \"nChains\": {},\n",
            "        \"nMeas\": {},\n",
            "        \"acceptRate\": {},\n",
            "        \"meanAbsDh\": {},\n",
            "        \"kramersNegDetCount\": {},\n",
            "        \"kramersMaxImagRatio\": {},\n",
            "        \"plaquette\": {},\n",
            "        \"plaquetteErr\": {},\n",
            "        \"rotorNn\": {},\n",
            "        \"rotorNnErr\": {},\n",
            "        \"sigmaMin\": {},\n",
            "        \"sigmaMinErr\": {},\n",
            "        \"m2fDt01\": {},\n",
            "        \"m2fDt01Err\": {},\n",
            "        \"m2fDt12\": {},\n",
            "        \"m2fDt12Err\": {},\n",
            "        \"m4fDt01\": {},\n",
            "        \"m4fDt01Err\": {},\n",
            "        \"m4fDt12\": {},\n",
            "        \"m4fDt12Err\": {},\n",
            "        \"maxAbsBilinear28\": {},\n",
            "        \"maxBilinearZScore\": {},\n",
            "        \"chi28\": {},\n",
            "        \"chi28Err\": {},\n",
            "        \"tauIntChi28\": {},\n",
            "        \"tauIntBmax\": {},\n",
            "        \"nEffChi28\": {},\n",
            "        \"active4Min\": {},\n",
            "        \"orth24Max\": {}\n",
            "      }}"
        ),
        jstr(&r.label),
        jstr(&r.phase),
        r.dims[0],
        r.dims[1],
        r.dims[2],
        r.dims[3],
        r.vol,
        jf(r.beta_g),
        jf(r.g_smg),
        jf(r.kappa_rotor),
        jf(r.h_pin),
        jf(r.m_break),
        r.n_chains,
        r.n_meas,
        jf(r.accept_rate),
        jf(r.mean_abs_dh),
        r.kramers_neg_det_count,
        jf(r.kramers_max_imag_ratio),
        jf(r.plaquette),
        jf(r.plaquette_err),
        jf(r.rotor_nn),
        jf(r.rotor_nn_err),
        jf(r.sigma_min),
        jf(r.sigma_min_err),
        jf(r.m_2f_dt01),
        jf(r.m_2f_dt01_err),
        jf(r.m_2f_dt12),
        jf(r.m_2f_dt12_err),
        jf(r.m_4f_dt01),
        jf(r.m_4f_dt01_err),
        jf(r.m_4f_dt12),
        jf(r.m_4f_dt12_err),
        jf(r.max_abs_bilinear_28),
        jf(r.max_bilinear_z_score),
        jf(r.chi_28),
        jf(r.chi_28_err),
        jf(r.tau_int_chi28),
        jf(r.tau_int_bmax),
        jf(r.n_eff_chi28),
        jf(r.active_4_min),
        jf(r.orth_24_max),
    )
}

// =================================================================================================
// 6. MAIN DRIVER
// =================================================================================================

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
                eprintln!("Unknown argument: {other}");
                process::exit(1);
            }
        }
        i += 1;
    }

    let gammas4 = build_dirac_gammas_4d();
    let w8 = build_real_structure_basis_8();
    let oct_gammas = build_oct_gammas();
    let dims4 = [4, 4, 4, 4];
    let torus4 = D4Torus::new(dims4);
    let ns4 = torus4.sites.len();
    let n4 = 8 * ns4;

    // ---------------------------------------------------------------------------------------------
    // PART 1: Explicit 4D Lattice pi_4(SU(2)) = Z_2 Large Gauge Transformation & Witten Spectral Flow
    // ---------------------------------------------------------------------------------------------
    let g_hopf: Vec<Quat> = torus4
        .sites
        .iter()
        .map(|&x| hopf_suspension_s4_to_su2(torus_to_s4_quadratic(x, dims4, [2.0, 2.0, 2.0, 2.0], 2.0)))
        .collect();
    let g_hopf_b: Vec<Quat> = torus4
        .sites
        .iter()
        .map(|&x| hopf_suspension_s4_to_su2(torus_to_s4_quadratic(x, dims4, [0.0, 0.0, 0.0, 0.0], 2.0)))
        .collect();

    // Verify strict disjointness of the two Hopf balls on 4^4 D_4 (supp(g_1) cap supp(g_2) = empty)
    let mut in_ball_b = vec![false; ns4];
    for sx in 0..ns4 {
        let active_a = g_hopf[sx].frob_dist(Quat::ID) > 1e-12;
        let active_b = g_hopf_b[sx].frob_dist(Quat::ID) > 1e-12;
        assert!(!(active_a && active_b), "Disjointness violated at site {sx}");
        in_ball_b[sx] = active_b;
    }
    let g_double: Vec<Quat> = (0..ns4)
        .map(|sx| g_hopf[sx].mul(g_hopf_b[sx]).normalize())
        .collect();

    let g_const: Vec<Quat> = torus4
        .sites
        .iter()
        .map(|&x| {
            let y = torus_to_s4_quadratic(x, dims4, [2.0, 2.0, 2.0, 2.0], 2.0);
            let y4 = y[4].clamp(-1.0, 1.0);
            Quat { a0: -(0.5 * PI * y4).sin(), a1: 0.0, a2: 0.0, a3: (0.5 * PI * y4).cos() }
                .normalize()
        })
        .collect();
    let g_id = vec![Quat::ID; ns4];

    // Scan m0 in [0.8, 1.8] at s = 0.5 to map the Neuberger/Bar-Campos Q_top = +1 island
    let roots = d4_roots();
    let mut u_mid_hopf = vec![vec![Quat::ID; 24]; ns4];
    for (sx, &x) in torus4.sites.iter().enumerate() {
        for (ri, &e) in roots.iter().enumerate() {
            let sy = torus4.site_index(torus4.shift_vec(x, e));
            let u1 = g_hopf[sx].mul(g_hopf[sy].conj()).normalize();
            u_mid_hopf[sx][ri] = Quat::geodesic(Quat::ID, u1, 0.5).0;
        }
    }
    let m0_grid = [0.8, 1.0, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8];
    let m0_scan: Vec<M0ScanPoint> = thread::scope(|sc| {
        let mut hs = Vec::new();
        for &m0 in &m0_grid {
            let um = &u_mid_hopf;
            let tr = &torus4;
            hs.push(sc.spawn(move || {
                let (rmat, _) = build_d4_hw_real_direct(tr, um, Some(0), 1.0, m0, &gammas4, &w8);
                let (eigs, _) = real_symmetric_eig(&rmat, n4, false);
                let n_neg = eigs.iter().filter(|&&v| v < 0.0).count();
                let min_abs = eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
                M0ScanPoint {
                    m0,
                    n_neg_at_mid: n_neg,
                    q_top_at_mid: (n_neg as i32) - ((n4 / 2) as i32),
                    min_abs_hw_at_mid: min_abs,
                }
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let m0_witten = 1.8_f64;
    let uniform_sched = |_sx: usize, _sy: usize, s: f64| -> f64 { s };
    let staggered_double_sched = |sx: usize, sy: usize, s: f64| -> f64 {
        if in_ball_b[sx] || in_ball_b[sy] {
            s * (0.62 + 0.38 * s)
        } else {
            s
        }
    };

    let mut sectors = Vec::new();
    if !is_smoke {
        sectors.push(evaluate_pi4_sector(
            "pi4_nontrivial_hopf_m16",
            "Explicit real-analytic Hopf suspension Sigma(eta): T^4 -> S^4 -> SU(2) at M=16 steps",
            1,
            &torus4,
            &g_hopf,
            m0_witten,
            16,
            &gammas4,
            &w8,
            uniform_sched,
        ));
    }
    sectors.push(evaluate_pi4_sector(
        "pi4_nontrivial_hopf_m8",
        "Explicit real-analytic Hopf suspension Sigma(eta): T^4 -> S^4 -> SU(2) at M=8 steps",
        1,
        &torus4,
        &g_hopf,
        m0_witten,
        8,
        &gammas4,
        &w8,
        uniform_sched,
    ));
    sectors.push(evaluate_pi4_sector(
        "pi4_trivial_double_hopf_staggered",
        "Exact Z_2 homotopy sum [g_W] + [g_W] = 0 mod 2 via two disjoint Hopf balls on 4^4 D_4",
        0,
        &torus4,
        &g_double,
        m0_witten,
        if is_smoke { 8 } else { 12 },
        &gammas4,
        &w8,
        staggered_double_sched,
    ));
    sectors.push(evaluate_pi4_sector(
        "pi4_trivial_hopf_ablated_const",
        "Hopf-ablated control with identical radial profile alpha(r) and constant n = e_3 (Hopf=0)",
        0,
        &torus4,
        &g_const,
        m0_witten,
        8,
        &gammas4,
        &w8,
        uniform_sched,
    ));
    sectors.push(evaluate_pi4_sector(
        "pi4_trivial_identity",
        "Trivial identity gauge transformation g(x) = I",
        0,
        &torus4,
        &g_id,
        m0_witten,
        8,
        &gammas4,
        &w8,
        uniform_sched,
    ));

    // ---------------------------------------------------------------------------------------------
    // PART 2: Live 4D (3+1D) Dynamically Gauged SU(2) x Spin(7) Unquenched SMG HMC
    // ---------------------------------------------------------------------------------------------
    let integrity4d = audit_hmc_integrity_4d(&oct_gammas);

    let (vols_4d, n_chains, n_therm_s, n_meas_s, n_skip_s): (
        Vec<([usize; 4], usize, usize, usize)>,
        usize,
        usize,
        usize,
        usize,
    ) = if is_smoke {
        (
            vec![([2, 2, 2, 2], 18, 20, 2), ([2, 2, 2, 4], 16, 18, 2)],
            4,
            16,
            18,
            2,
        )
    } else {
        (
            vec![
                ([2, 2, 2, 2], 28, 48, 3),
                ([2, 2, 2, 4], 24, 40, 2),
                ([2, 2, 4, 4], 18, 28, 2),
            ],
            4,
            24,
            36,
            2,
        )
    };

    let mut smg_rows = Vec::with_capacity(vols_4d.len());
    let mut higgs_rows = Vec::with_capacity(vols_4d.len());
    for (vi, &(dims, nth, nm, nsk)) in vols_4d.iter().enumerate() {
        let vol = dims[0] * dims[1] * dims[2] * dims[3];
        smg_rows.push(run_smg_4d_ensemble(
            &format!("smg_4d_v{vol}"),
            "symmetric_smg",
            dims,
            Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0 },
            &oct_gammas,
            n_chains,
            nth,
            nm,
            nsk,
            0x4434_534d_4700_0001_u64.wrapping_add((vi as u64) * 1009),
        ));
        higgs_rows.push(run_smg_4d_ensemble(
            &format!("higgs_4d_unbiased_v{vol}"),
            "higgs_ssb_unbiased",
            dims,
            Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 2.0, m_break: 0.0, h_pin: 0.0 },
            &oct_gammas,
            n_chains,
            nth + 4,
            nm,
            nsk,
            0x4434_4849_4700_0001_u64.wrapping_add((vi as u64) * 1009),
        ));
    }

    let explicit_break_4d = run_smg_4d_ensemble(
        "explicit_break_4d_v32",
        "explicit_break",
        [2, 2, 2, 4],
        Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.35, h_pin: 0.0 },
        &oct_gammas,
        n_chains,
        n_therm_s,
        n_meas_s,
        n_skip_s,
        0x4434_4252_4b00_0001_u64,
    );

    let smg_ratio = smg_rows.last().unwrap().chi_28 / smg_rows.first().unwrap().chi_28;
    let higgs_ratio = higgs_rows.last().unwrap().chi_28 / higgs_rows.first().unwrap().chi_28;
    let higgs_to_smg = higgs_rows.last().unwrap().chi_28 / smg_rows.last().unwrap().chi_28;
    let max_smg_z = smg_rows
        .iter()
        .map(|r| r.max_bilinear_z_score)
        .fold(0.0_f64, f64::max);
    let min_smg_neff = smg_rows
        .iter()
        .map(|r| r.n_eff_chi28)
        .fold(f64::INFINITY, f64::min);
    let total_neg_det: usize = smg_rows
        .iter()
        .chain(higgs_rows.iter())
        .chain(std::iter::once(&explicit_break_4d))
        .map(|r| r.kramers_neg_det_count)
        .sum();

    // ---------------------------------------------------------------------------------------------
    // PART 3: Cross-Language TS <-> Rust Parity Micro-Benchmark
    // ---------------------------------------------------------------------------------------------
    let parity = run_parity_micro_benchmark(&torus4, &g_hopf, &gammas4, &w8, &oct_gammas);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode_str = if is_smoke { "smoke" } else { "full" };

    let m0_scan_json: Vec<String> = m0_scan
        .iter()
        .map(|p| {
            format!(
                "      {{ \"m0\": {}, \"nNegAtMid\": {}, \"qTopAtMid\": {}, \"minAbsHwAtMid\": {} }}",
                jf(p.m0),
                p.n_neg_at_mid,
                p.q_top_at_mid,
                jf(p.min_abs_hw_at_mid)
            )
        })
        .collect();
    let sectors_json: Vec<String> = sectors.iter().map(format_sector_json).collect();
    let smg_json: Vec<String> = smg_rows.iter().map(format_ensemble_json).collect();
    let higgs_json: Vec<String> = higgs_rows.iter().map(format_ensemble_json).collect();

    let json = format!(
        concat!(
            "{{\n",
            "  \"mode\": {},\n",
            "  \"elapsedMs\": {},\n",
            "  \"determinismNote\": {},\n",
            "  \"tierCBoundaryNote\": {},\n",
            "  \"part1Pi4Witten\": {{\n",
            "    \"lattice\": \"D4 4^4 (128 sites, dim 1024)\",\n",
            "    \"m0\": {},\n",
            "    \"m0WindowScan\": [\n{}\n    ],\n",
            "    \"sectors\": [\n{}\n    ]\n",
            "  }},\n",
            "  \"part2FourDSmgHmc\": {{\n",
            "    \"integrity4d\": {{\n",
            "      \"lattice\": {},\n",
            "      \"gaugeForceMaxRelErr\": {},\n",
            "      \"rotorForceMaxRelErr\": {},\n",
            "      \"reversibilityMaxErr\": {},\n",
            "      \"reversibilityDeltaH\": {},\n",
            "      \"schurVsDenseRelErr\": {},\n",
            "      \"kramersMaxImagRatio\": {}\n",
            "    }},\n",
            "    \"smgSymmetricScaling4d\": [\n{}\n    ],\n",
            "    \"higgsBrokenScaling4d\": [\n{}\n    ],\n",
            "    \"explicitBreakControl4d\":\n{},\n",
            "    \"scalingSummary\": {{\n",
            "      \"smgChi28RatioMaxToMinVol\": {},\n",
            "      \"higgsChi28RatioMaxToMinVol\": {},\n",
            "      \"higgsToSmgChi28RatioLargestVol\": {},\n",
            "      \"maxSmgBilinearZScore\": {},\n",
            "      \"minSmgNEffChi28\": {},\n",
            "      \"totalKramersNegDetCount\": {}\n",
            "    }}\n",
            "  }},\n",
            "  \"parityMicroBenchmark\": {{\n",
            "    \"pi4MaxSpatialGVarFrob\": {},\n",
            "    \"pi4MinLinkLinearNorm\": {},\n",
            "    \"pi4WilsonActionU0\": {},\n",
            "    \"pi4WilsonActionU1\": {},\n",
            "    \"pi4WilsonActionUmid\": {},\n",
            "    \"pi4HwMidRayleigh\": {},\n",
            "    \"pi4HwMidActionNorm\": {},\n",
            "    \"pi4HwGaugeCommErr\": {},\n",
            "    \"d42x2x2x2HwMinAbsEig\": {},\n",
            "    \"d42x2x2x2GwRelationErr\": {},\n",
            "    \"d42x2x2x2ZWeylLogAbs\": {},\n",
            "    \"d42x2x2x2RealMaxImagErr\": {},\n",
            "    \"smg4dSeed\": {},\n",
            "    \"smg4dPlaquette0\": {},\n",
            "    \"smg4dRotorNn0\": {},\n",
            "    \"smg4dLogDet0\": {},\n",
            "    \"smg4dPhase0\": {},\n",
            "    \"smg4dGaugeForceNorm0\": {},\n",
            "    \"smg4dRotorForceNorm0\": {},\n",
            "    \"smg4dPlaquetteAfter5\": {},\n",
            "    \"smg4dRotorNnAfter5\": {},\n",
            "    \"smg4dLogDetAfter5\": {},\n",
            "    \"smg4dChi28After5\": {},\n",
            "    \"smg4dSigmaMinAfter5\": {},\n",
            "    \"smg4dC2fDt0\": {},\n",
            "    \"smg4dC2fDt1\": {},\n",
            "    \"smg4dC4fDt0\": {},\n",
            "    \"smg4dC4fDt1\": {},\n",
            "    \"smg4dReversibilityMaxErr\": {}\n",
            "  }}\n",
            "}}\n"
        ),
        jstr(mode_str),
        jf(elapsed_ms),
        jstr("Strictly deterministic: zero PRNG in Part 1 4D pi_4(SU(2)) spectral flow; fixed-seed 64-bit SplitMix64 Box-Muller refreshment in Part 2 4D HMC."),
        jstr("Tier C finite-volume milestone: closes explicit 4D lattice pi_4(SU(2)) large gauge transformation Witten spectral flow and 4D (V=16->32->64) dynamically gauged SU(2) x Spin(7) unquenched SMG HMC vs unbiased 4D Higgs SSB; infinite-volume (L->infinity) and continuum (a->0+) 3+1D non-Abelian chiral gauge theory and dynamical mirror decoupling remain open."),
        jf(m0_witten),
        m0_scan_json.join(",\n"),
        sectors_json.join(",\n"),
        jstr(&integrity4d.lattice),
        jf(integrity4d.gauge_force_max_rel_err),
        jf(integrity4d.rotor_force_max_rel_err),
        jf(integrity4d.reversibility_max_err),
        jf(integrity4d.reversibility_delta_h),
        jf(integrity4d.schur_vs_dense_rel_err),
        jf(integrity4d.kramers_max_imag_ratio),
        smg_json.join(",\n"),
        higgs_json.join(",\n"),
        format_ensemble_json(&explicit_break_4d),
        jf(smg_ratio),
        jf(higgs_ratio),
        jf(higgs_to_smg),
        jf(max_smg_z),
        jf(min_smg_neff),
        total_neg_det,
        jf(parity.pi4_max_spatial_g_var_frob),
        jf(parity.pi4_min_link_linear_norm),
        jf(parity.pi4_wilson_action_u0),
        jf(parity.pi4_wilson_action_u1),
        jf(parity.pi4_wilson_action_umid),
        jf(parity.pi4_hw_mid_rayleigh),
        jf(parity.pi4_hw_mid_action_norm),
        jf(parity.pi4_hw_gauge_comm_err),
        jf(parity.d4_2x2x2x2_hw_min_abs_eig),
        jf(parity.d4_2x2x2x2_gw_relation_err),
        jf(parity.d4_2x2x2x2_z_weyl_log_abs),
        jf(parity.d4_2x2x2x2_real_max_imag_err),
        parity.smg4d_seed,
        jf(parity.smg4d_plaquette0),
        jf(parity.smg4d_rotor_nn0),
        jf(parity.smg4d_log_det0),
        jf(parity.smg4d_phase0),
        jf(parity.smg4d_gauge_force_norm0),
        jf(parity.smg4d_rotor_force_norm0),
        jf(parity.smg4d_plaquette_after5),
        jf(parity.smg4d_rotor_nn_after5),
        jf(parity.smg4d_log_det_after5),
        jf(parity.smg4d_chi28_after5),
        jf(parity.smg4d_sigma_min_after5),
        jf(parity.smg4d_c2f_dt0),
        jf(parity.smg4d_c2f_dt1),
        jf(parity.smg4d_c4f_dt0),
        jf(parity.smg4d_c4f_dt1),
        jf(parity.smg4d_reversibility_max_err),
    );

    if let Some(path) = out_path {
        let mut f = File::create(&path).expect("Failed to create output JSON");
        f.write_all(json.as_bytes()).expect("Failed to write output JSON");
        println!("Wrote {} ({:.2} s)", path.display(), elapsed_ms / 1000.0);
    } else {
        println!("{json}");
    }
}

// =================================================================================================
// 7. RUST UNIT TESTS (cargo test & cargo test --release)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_hopf_suspension_poles_and_norm() {
        let g_south = hopf_suspension_s4_to_su2([0.0, 0.0, 0.0, 0.0, -1.0]);
        let g_north = hopf_suspension_s4_to_su2([0.0, 0.0, 0.0, 0.0, 1.0]);
        assert!(g_south.frob_dist(Quat::ID) < 1e-14);
        assert!(g_north.frob_dist(Quat::NEG_ID) < 1e-14);
        // Smoothness near poles: y4 = 1 - 1e-12
        let eps = 1e-12_f64;
        let r3 = (2.0 * eps - eps * eps).sqrt();
        let g_near = hopf_suspension_s4_to_su2([r3, 0.0, 0.0, 0.0, 1.0 - eps]);
        assert!((g_near.norm() - 1.0).abs() < 1e-14);
        assert!(g_near.frob_dist(Quat::NEG_ID) < 1e-9);
    }

    #[test]
    fn test_d4_wilson_action_gauge_invariance() {
        let dims = [4, 4, 4, 4];
        let torus = D4Torus::new(dims);
        let ns = torus.sites.len();
        let roots = d4_roots();
        let g_hopf: Vec<Quat> = torus
            .sites
            .iter()
            .map(|&x| hopf_suspension_s4_to_su2(torus_to_s4_quadratic(x, dims, [2.0, 2.0, 2.0, 2.0], 2.0)))
            .collect();
        let u0 = vec![vec![Quat::ID; 24]; ns];
        let mut u1 = vec![vec![Quat::ID; 24]; ns];
        for (sx, &x) in torus.sites.iter().enumerate() {
            for (ri, &e) in roots.iter().enumerate() {
                let sy = torus.site_index(torus.shift_vec(x, e));
                u1[sx][ri] = g_hopf[sx].mul(u0[sx][ri]).mul(g_hopf[sy].conj()).normalize();
            }
        }
        assert!((d4_wilson_action(&torus, &u1) - d4_wilson_action(&torus, &u0)).abs() < 1e-12);
    }

    #[test]
    fn test_4d_hmc_integrity_and_kramers_positivity() {
        let gammas = build_oct_gammas();
        let rep = audit_hmc_integrity_4d(&gammas);
        assert!(rep.gauge_force_max_rel_err < 1e-7);
        assert!(rep.rotor_force_max_rel_err < 1e-7);
        assert!(rep.reversibility_max_err < 1e-12);
        assert!(rep.reversibility_delta_h < 1e-12);
        assert!(rep.schur_vs_dense_rel_err < 1e-11);
        assert!(rep.kramers_max_imag_ratio < 1e-11);
    }
}
