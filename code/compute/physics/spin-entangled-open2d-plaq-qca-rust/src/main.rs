use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// COMPLEX ARITHMETIC, HERMITIAN JACOBI & EXACT MILLER-BESSEL SPARSE CHEBYSHEV EVOLVER
// (ZERO EXTERNAL CRATES, ZERO PRNG)
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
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
        self.norm_sq().sqrt()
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
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }
}

struct HermEigen {
    evals: Vec<f64>,
    evecs: Vec<C64>, // row-major n x n, column col is eigenvector col
    n: usize,
    herm_err: f64,
}

fn hermitian_eigh(h_in: &[C64], n: usize) -> HermEigen {
    let mut herm_err = 0.0_f64;
    for i in 0..n {
        let diag_im = h_in[i * n + i].im.abs();
        if diag_im > herm_err {
            herm_err = diag_im;
        }
        for j in (i + 1)..n {
            let diff = h_in[i * n + j].sub(h_in[j * n + i].conj()).abs();
            if diff > herm_err {
                herm_err = diff;
            }
        }
    }

    let mut a = h_in.to_vec();
    for i in 0..n {
        a[i * n + i].im = 0.0;
        for j in (i + 1)..n {
            let avg = a[i * n + j].add(a[j * n + i].conj()).scale(0.5);
            a[i * n + j] = avg;
            a[j * n + i] = avg.conj();
        }
    }

    let mut v = vec![C64::ZERO; n * n];
    for i in 0..n {
        v[i * n + i] = C64::ONE;
    }

    for _sweep in 0..220 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let hpq = a[p * n + q];
                let r = hpq.abs();
                if r > max_off {
                    max_off = r;
                }
                if r < 1e-16 {
                    continue;
                }
                let u = hpq.scale(1.0 / r);
                let u_conj = u.conj();
                let app = a[p * n + p].re;
                let aqq = a[q * n + q].re;
                let tau = (aqq - app) / (2.0 * r);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                a[p * n + p] = C64::new(app - t * r, 0.0);
                a[q * n + q] = C64::new(aqq + t * r, 0.0);
                a[p * n + q] = C64::ZERO;
                a[q * n + p] = C64::ZERO;

                let su = u.scale(s);
                let su_conj = u_conj.scale(s);

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let new_kp = akp.scale(c).sub(su_conj.mul(akq));
                    let new_kq = su.mul(akp).add(akq.scale(c));
                    a[k * n + p] = new_kp;
                    a[p * n + k] = new_kp.conj();
                    a[k * n + q] = new_kq;
                    a[q * n + k] = new_kq.conj();
                }

                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = vkp.scale(c).sub(su_conj.mul(vkq));
                    v[k * n + q] = su.mul(vkp).add(vkq.scale(c));
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .re
            .partial_cmp(&a[j * n + j].re)
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    let evals: Vec<f64> = order.iter().map(|&idx| a[idx * n + idx].re).collect();
    let mut evecs = vec![C64::ZERO; n * n];
    for (col, &src_col) in order.iter().enumerate() {
        for r in 0..n {
            evecs[r * n + col] = v[r * n + src_col];
        }
    }

    HermEigen {
        evals,
        evecs,
        n,
        herm_err,
    }
}

fn evolve_exact(eig: &HermEigen, psi0: &[C64], t: f64) -> Vec<C64> {
    let n = eig.n;
    let mut coeffs = vec![C64::ZERO; n];
    for col in 0..n {
        let mut dot = C64::ZERO;
        for r in 0..n {
            dot = dot.add(eig.evecs[r * n + col].conj().mul(psi0[r]));
        }
        coeffs[col] = dot.mul(C64::exp_i(-t * eig.evals[col]));
    }
    let mut out = vec![C64::ZERO; n];
    for r in 0..n {
        let mut acc = C64::ZERO;
        for col in 0..n {
            acc = acc.add(eig.evecs[r * n + col].mul(coeffs[col]));
        }
        out[r] = acc;
    }
    out
}

fn bessel_j_all(a: f64, max_k: usize) -> Vec<f64> {
    if a == 0.0 {
        let mut out = vec![0.0_f64; max_k + 1];
        out[0] = 1.0;
        return out;
    }
    let n_start = max_k + 64 + ((0.5 * a.sqrt()).ceil() as usize);
    let mut vals = vec![0.0_f64; n_start + 2];
    vals[n_start] = 1e-200;
    vals[n_start + 1] = 0.0;
    for k in (1..=n_start).rev() {
        let v = (2.0 * (k as f64) / a) * vals[k] - vals[k + 1];
        vals[k - 1] = v;
        if v.abs() > 1e100 {
            let s = 1e-100;
            for j in (k - 1)..=n_start {
                vals[j] *= s;
            }
        }
    }
    let mut norm = vals[0];
    let mut m = 2usize;
    while m <= n_start {
        norm += 2.0 * vals[m];
        m += 2;
    }
    let inv = 1.0 / norm;
    let mut out = vec![0.0_f64; max_k + 1];
    for k in 0..=max_k {
        out[k] = vals[k] * inv;
    }
    out
}

struct SparseRealCsr {
    dim: usize,
    row_ptr: Vec<usize>,
    col_idx: Vec<usize>,
    vals: Vec<f64>,
}

impl SparseRealCsr {
    fn from_rows(rows: &[Vec<(usize, f64)>]) -> Self {
        let dim = rows.len();
        let mut row_ptr = Vec::with_capacity(dim + 1);
        let total: usize = rows.iter().map(|r| r.len()).sum();
        let mut col_idx = Vec::with_capacity(total);
        let mut vals = Vec::with_capacity(total);
        let mut pos = 0usize;
        for row in rows {
            row_ptr.push(pos);
            for &(c, v) in row {
                col_idx.push(c);
                vals.push(v);
                pos += 1;
            }
        }
        row_ptr.push(pos);
        Self {
            dim,
            row_ptr,
            col_idx,
            vals,
        }
    }

    fn matvec(&self, x: &[C64], y: &mut [C64]) {
        for r in 0..self.dim {
            let mut acc_re = 0.0_f64;
            let mut acc_im = 0.0_f64;
            let start = self.row_ptr[r];
            let end = self.row_ptr[r + 1];
            for p in start..end {
                let c = self.col_idx[p];
                let v = self.vals[p];
                acc_re += v * x[c].re;
                acc_im += v * x[c].im;
            }
            y[r] = C64::new(acc_re, acc_im);
        }
    }

    fn herm_err(&self) -> f64 {
        let mut err = 0.0_f64;
        for r in 0..self.dim {
            for p in self.row_ptr[r]..self.row_ptr[r + 1] {
                let c = self.col_idx[p];
                let v = self.vals[p];
                let mut rev = 0.0_f64;
                for q in self.row_ptr[c]..self.row_ptr[c + 1] {
                    if self.col_idx[q] == r {
                        rev += self.vals[q];
                    }
                }
                err = err.max((v - rev).abs());
            }
        }
        err
    }
}

fn chebyshev_evolve_csr(
    csr: &SparseRealCsr,
    psi0: &[C64],
    t_total: f64,
    e_min: f64,
    e_max: f64,
) -> Vec<C64> {
    let n = csr.dim;
    if t_total.abs() < 1e-15 {
        return psi0.to_vec();
    }
    let center = 0.5 * (e_max + e_min);
    let half_w = 0.5 * (e_max - e_min) * 1.02 + 1e-6;
    let inv_w = 1.0 / half_w;
    let a = t_total.abs() * half_w;
    let k_max = ((1.35 * a + 45.0).ceil() as usize).max(48);
    let j_coeffs = bessel_j_all(a, k_max);
    let sign = if t_total >= 0.0 { -1.0_f64 } else { 1.0_f64 };

    let pow_i = |k: usize| -> C64 {
        match k & 3 {
            0 => C64::new(1.0, 0.0),
            1 => C64::new(0.0, sign),
            2 => C64::new(-1.0, 0.0),
            _ => C64::new(0.0, -sign),
        }
    };

    let mut t_prev = psi0.to_vec();
    let mut tmp = vec![C64::ZERO; n];
    csr.matvec(&t_prev, &mut tmp);
    let mut t_cur = vec![C64::ZERO; n];
    for i in 0..n {
        t_cur[i] = tmp[i].sub(t_prev[i].scale(center)).scale(inv_w);
    }

    let mut acc = vec![C64::ZERO; n];
    let c0 = j_coeffs[0];
    let c1 = pow_i(1).scale(2.0 * j_coeffs[1]);
    for i in 0..n {
        acc[i] = t_prev[i].scale(c0).add(t_cur[i].mul(c1));
    }

    let mut t_next = vec![C64::ZERO; n];
    for k in 2..=k_max {
        if j_coeffs[k].abs() < 1e-17 && (k as f64) > a + 12.0 {
            break;
        }
        csr.matvec(&t_cur, &mut tmp);
        let ck = pow_i(k).scale(2.0 * j_coeffs[k]);
        for i in 0..n {
            let h_tilde = tmp[i].sub(t_cur[i].scale(center)).scale(inv_w);
            let next_val = h_tilde.scale(2.0).sub(t_prev[i]);
            t_next[i] = next_val;
            acc[i] = acc[i].add(next_val.mul(ck));
        }
        std::mem::swap(&mut t_prev, &mut t_cur);
        std::mem::swap(&mut t_cur, &mut t_next);
    }

    let global_phase = C64::exp_i(-t_total * center);
    for z in &mut acc {
        *z = z.mul(global_phase);
    }
    acc
}

fn mat_mul_c(a: &[C64], b: &[C64], n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(a[i * n + k].mul(b[k * n + j]));
            }
            out[i * n + j] = acc;
        }
    }
    out
}

fn mat_dag_c(a: &[C64], n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            out[i * n + j] = a[j * n + i].conj();
        }
    }
    out
}

fn mat_vec_c(a: &[C64], x: &[C64], n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n];
    for i in 0..n {
        let mut acc = C64::ZERO;
        for k in 0..n {
            acc = acc.add(a[i * n + k].mul(x[k]));
        }
        out[i] = acc;
    }
    out
}

fn mat_max_diff_c(a: &[C64], b: &[C64]) -> f64 {
    a.iter()
        .zip(b.iter())
        .map(|(x, y)| x.sub(*y).abs())
        .fold(0.0_f64, f64::max)
}

fn kron_c(a: &[C64], na: usize, b: &[C64], nb: usize) -> Vec<C64> {
    let n = na * nb;
    let mut out = vec![C64::ZERO; n * n];
    for ia in 0..na {
        for ja in 0..na {
            for ib in 0..nb {
                for jb in 0..nb {
                    out[(ia * nb + ib) * n + (ja * nb + jb)] =
                        a[ia * na + ja].mul(b[ib * nb + jb]);
                }
            }
        }
    }
    out
}

fn trace_c(a: &[C64], n: usize) -> C64 {
    let mut acc = C64::ZERO;
    for i in 0..n {
        acc = acc.add(a[i * n + i]);
    }
    acc
}

fn von_neumann_entropy_bipartite(psi: &[C64], dim_a: usize, dim_b: usize) -> f64 {
    let mut rho_a = vec![C64::ZERO; dim_a * dim_a];
    for i in 0..dim_a {
        for j in 0..dim_a {
            let mut acc = C64::ZERO;
            for b in 0..dim_b {
                acc = acc.add(psi[i * dim_b + b].mul(psi[j * dim_b + b].conj()));
            }
            rho_a[i * dim_a + j] = acc;
        }
    }
    let eig = hermitian_eigh(&rho_a, dim_a);
    let mut s = 0.0_f64;
    for &lam in &eig.evals {
        if lam > 1e-14 {
            s -= lam * lam.ln();
        }
    }
    s.max(0.0)
}

// =================================================================================================
// EXACT Z[zeta_9][1/6] CYCLOTOMIC RING (ZERO FLOATS, CHECKED i128)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Default)]
struct Ninth {
    c: [i128; 6],
}

impl Ninth {
    const ZERO: Ninth = Ninth { c: [0; 6] };
    const ONE: Ninth = Ninth {
        c: [1, 0, 0, 0, 0, 0],
    };
    const OMEGA: Ninth = Ninth {
        c: [0, 0, 0, 1, 0, 0],
    };

    fn add(self, o: Self) -> Self {
        let mut c = [0_i128; 6];
        for i in 0..6 {
            c[i] = self.c[i].checked_add(o.c[i]).expect("Ninth add overflow");
        }
        Self { c }
    }

    fn scale(self, k: i128) -> Self {
        let mut c = [0_i128; 6];
        for i in 0..6 {
            c[i] = self.c[i].checked_mul(k).expect("Ninth scale overflow");
        }
        Self { c }
    }

    fn mul(self, o: Self) -> Self {
        let x = self.c;
        let y = o.c;
        let m = |a: i128, b: i128| a.checked_mul(b).expect("Ninth mul overflow");
        let p0 = m(x[0], y[0]);
        let p1 = m(x[0], y[1]) + m(x[1], y[0]);
        let p2 = m(x[0], y[2]) + m(x[1], y[1]) + m(x[2], y[0]);
        let p3 = m(x[0], y[3]) + m(x[1], y[2]) + m(x[2], y[1]) + m(x[3], y[0]);
        let p4 = m(x[0], y[4]) + m(x[1], y[3]) + m(x[2], y[2]) + m(x[3], y[1]) + m(x[4], y[0]);
        let p5 = m(x[0], y[5])
            + m(x[1], y[4])
            + m(x[2], y[3])
            + m(x[3], y[2])
            + m(x[4], y[1])
            + m(x[5], y[0]);
        let p6 = m(x[1], y[5]) + m(x[2], y[4]) + m(x[3], y[3]) + m(x[4], y[2]) + m(x[5], y[1]);
        let p7 = m(x[2], y[5]) + m(x[3], y[4]) + m(x[4], y[3]) + m(x[5], y[2]);
        let p8 = m(x[3], y[5]) + m(x[4], y[4]) + m(x[5], y[3]);
        let p9 = m(x[4], y[5]) + m(x[5], y[4]);
        let p10 = m(x[5], y[5]);
        Self {
            c: [
                p0 - p6 + p9,
                p1 - p7 + p10,
                p2 - p8,
                p3 - p6,
                p4 - p7,
                p5 - p8,
            ],
        }
    }

    fn conj(self) -> Self {
        let x = self.c;
        Self {
            c: [x[0] - x[3], -x[2], -x[1], -x[3], x[5] - x[2], x[4] - x[1]],
        }
    }

    fn to_c64(self) -> C64 {
        let mut acc = C64::ZERO;
        for k in 0..6 {
            if self.c[k] != 0 {
                let ang = 2.0 * PI * (k as f64) / 9.0;
                acc = acc.add(C64::exp_i(ang).scale(self.c[k] as f64));
            }
        }
        acc
    }
}

#[derive(Clone, Copy, Debug)]
struct NinthLoc6 {
    num: Ninth,
    e2: u32,
    e3: u32,
}

impl NinthLoc6 {
    const ZERO: Self = Self {
        num: Ninth::ZERO,
        e2: 0,
        e3: 0,
    };
    const ONE: Self = Self {
        num: Ninth::ONE,
        e2: 0,
        e3: 0,
    };

    fn normalize(mut self) -> Self {
        if self.num == Ninth::ZERO {
            self.e2 = 0;
            self.e3 = 0;
            return self;
        }
        while self.e2 > 0 && self.num.c.iter().all(|&v| v % 2 == 0) {
            for v in &mut self.num.c {
                *v /= 2;
            }
            self.e2 -= 1;
        }
        while self.e3 > 0 && self.num.c.iter().all(|&v| v % 3 == 0) {
            for v in &mut self.num.c {
                *v /= 3;
            }
            self.e3 -= 1;
        }
        self
    }

    fn eq_exact(self, o: Self) -> bool {
        let a = self.normalize();
        let b = o.normalize();
        a.e2 == b.e2 && a.e3 == b.e3 && a.num == b.num
    }

    fn pow_i128(base: i128, exp: u32) -> i128 {
        let mut acc = 1_i128;
        for _ in 0..exp {
            acc = acc.checked_mul(base).expect("pow_i128 overflow");
        }
        acc
    }

    fn add(self, o: Self) -> Self {
        if self.num == Ninth::ZERO {
            return o.normalize();
        }
        if o.num == Ninth::ZERO {
            return self.normalize();
        }
        let target_e2 = self.e2.max(o.e2);
        let target_e3 = self.e3.max(o.e3);
        let s_self = Self::pow_i128(2, target_e2 - self.e2)
            .checked_mul(Self::pow_i128(3, target_e3 - self.e3))
            .expect("add scale overflow");
        let s_o = Self::pow_i128(2, target_e2 - o.e2)
            .checked_mul(Self::pow_i128(3, target_e3 - o.e3))
            .expect("add scale overflow");
        Self {
            num: self.num.scale(s_self).add(o.num.scale(s_o)),
            e2: target_e2,
            e3: target_e3,
        }
        .normalize()
    }

    fn mul(self, o: Self) -> Self {
        if self.num == Ninth::ZERO || o.num == Ninth::ZERO {
            return Self::ZERO;
        }
        Self {
            num: self.num.mul(o.num),
            e2: self.e2 + o.e2,
            e3: self.e3 + o.e3,
        }
        .normalize()
    }

    fn conj(self) -> Self {
        Self {
            num: self.num.conj(),
            e2: self.e2,
            e3: self.e3,
        }
    }

    fn to_c64(self) -> C64 {
        let denom = (2.0_f64).powi(self.e2 as i32) * (3.0_f64).powi(self.e3 as i32);
        self.num.to_c64().scale(1.0 / denom)
    }
}

fn verify_zeta9_star_ring() -> bool {
    let z1 = Ninth {
        c: [0, 1, 0, 0, 0, 0],
    };
    let z4 = Ninth {
        c: [0, 0, 0, 0, 1, 0],
    };
    let z5 = Ninth {
        c: [0, 0, 0, 0, 0, 1],
    };
    let z8 = Ninth {
        c: [0, 0, -1, 0, 0, -1],
    };
    if z5.conj() != z4 || z4.conj() != z5 || z1.conj() != z8 {
        return false;
    }
    if z1.mul(z8) != Ninth::ONE || z4.mul(z5) != Ninth::ONE {
        return false;
    }
    let x = Ninth {
        c: [1, 1, -1, 0, 0, 1],
    };
    let y = Ninth {
        c: [2, -1, 1, 0, 1, -2],
    };
    if x.conj().conj() != x || y.conj().conj() != y {
        return false;
    }
    if x.mul(y).conj() != x.conj().mul(y.conj()) {
        return false;
    }
    let xl = NinthLoc6 {
        num: x,
        e2: 1,
        e3: 1,
    };
    let yl = NinthLoc6 {
        num: y,
        e2: 2,
        e3: 0,
    };
    if !xl.conj().conj().eq_exact(xl) {
        return false;
    }
    if !xl.mul(NinthLoc6::ONE).eq_exact(xl) || !NinthLoc6::ONE.conj().eq_exact(NinthLoc6::ONE) {
        return false;
    }
    if !xl.mul(yl).conj().eq_exact(xl.conj().mul(yl.conj())) {
        return false;
    }
    let x_c = x.to_c64();
    let xc_c = x.conj().to_c64();
    (xc_c.sub(x_c.conj())).abs() < 1e-12
}

fn omega_pow_loc6(k: usize) -> NinthLoc6 {
    let m = k % 3;
    let num = match m {
        0 => Ninth::ONE,
        1 => Ninth::OMEGA,
        _ => Ninth::OMEGA.conj(),
    };
    NinthLoc6 { num, e2: 0, e3: 0 }
}

fn coin_diag_loc6() -> NinthLoc6 {
    NinthLoc6 {
        num: Ninth {
            c: [2, 0, 0, 1, 0, 0],
        },
        e2: 1,
        e3: 0,
    }
}

fn coin_off_loc6() -> NinthLoc6 {
    NinthLoc6 {
        num: Ninth {
            c: [0, 0, 0, -1, 0, 0],
        },
        e2: 1,
        e3: 0,
    }
}

fn plaq_diag_loc6() -> NinthLoc6 {
    NinthLoc6 {
        num: Ninth {
            c: [2, 0, 0, 1, 0, 0],
        },
        e2: 0,
        e3: 1,
    }
}

fn plaq_off_loc6() -> NinthLoc6 {
    NinthLoc6 {
        num: Ninth {
            c: [-1, 0, 0, 1, 0, 0],
        },
        e2: 0,
        e3: 1,
    }
}

#[inline]
fn elec_sq_gf3(e: usize) -> usize {
    if e % 3 == 0 {
        0
    } else {
        1
    }
}

type SparseC = Vec<(usize, C64)>;
type SparseCyc = Vec<(usize, NinthLoc6)>;

fn sparse_compress(mut items: SparseC) -> SparseC {
    items.sort_by_key(|&(idx, _)| idx);
    let mut out: SparseC = Vec::with_capacity(items.len());
    for (idx, val) in items {
        if let Some(last) = out.last_mut() {
            if last.0 == idx {
                last.1 = last.1.add(val);
                continue;
            }
        }
        out.push((idx, val));
    }
    out.retain(|&(_, z)| z.norm_sq() > 1e-34);
    out
}

fn sparse_max_diff(a: &[(usize, C64)], b: &[(usize, C64)]) -> f64 {
    let mut i = 0usize;
    let mut j = 0usize;
    let mut m = 0.0_f64;
    while i < a.len() || j < b.len() {
        if i < a.len() && (j == b.len() || a[i].0 < b[j].0) {
            m = m.max(a[i].1.abs());
            i += 1;
        } else if j < b.len() && (i == a.len() || b[j].0 < a[i].0) {
            m = m.max(b[j].1.abs());
            j += 1;
        } else {
            m = m.max(a[i].1.sub(b[j].1).abs());
            i += 1;
            j += 1;
        }
    }
    m
}

fn sparse_cyc_compress(mut items: SparseCyc) -> SparseCyc {
    items.sort_by_key(|&(idx, _)| idx);
    let mut out: SparseCyc = Vec::with_capacity(items.len());
    for (idx, val) in items {
        if val.num == Ninth::ZERO {
            continue;
        }
        if let Some(last) = out.last_mut() {
            if last.0 == idx {
                last.1 = last.1.add(val);
                continue;
            }
        }
        out.push((idx, val.normalize()));
    }
    out.retain(|&(_, z)| z.num != Ninth::ZERO);
    out
}

// =================================================================================================
// PART 1: GENUINE STRICTLY LOCAL 2D WEIGHT-4 PLAQUETTE BRICKWORK GAUGE QCA (GF(3) AND Q_8)
// =================================================================================================

// 2D 2x(n_plaq + 1) ladder-strip brickwork spec:
//   n_plaq = 2 -> 2x3 (6 verts, 7 edges, 2 adjacent weight-4 plaquettes sharing interior rung e5)
//   n_plaq = 3 -> 2x4 (8 verts, 10 edges, 3 weight-4 plaquettes where P_0 and P_2 share ZERO links)
// Vertices: v = 2 * x + y (x in 0..n_cols, y in 0..2).
// Edges:
//   0 .. n_plaq - 1: bottom horizontal (2*p -> 2*(p+1))
//   n_plaq .. 2*n_plaq - 1: top horizontal (2*p+1 -> 2*(p+1)+1)
//   2*n_plaq .. 3*n_plaq: vertical rungs (2*x -> 2*x + 1)
struct Local2DGf3Qca {
    n_plaq: usize,
    n_verts: usize,
    n_edges: usize,
    pow3: Vec<usize>,
    n_link_states: usize,
    dim_matter: usize,
    edges: Vec<(usize, usize)>,
    plaq_edges: Vec<[(usize, usize); 4]>, // (edge_idx, delta_mod3)
}

impl Local2DGf3Qca {
    fn new(n_plaq: usize) -> Self {
        let n_cols = n_plaq + 1;
        let n_verts = 2 * n_cols;
        let n_edges = 3 * n_plaq + 1;
        let mut pow3 = vec![1usize; n_edges + 1];
        for i in 0..n_edges {
            pow3[i + 1] = pow3[i] * 3;
        }
        let n_link_states = pow3[n_edges];
        let dim_matter = n_verts * n_link_states;
        let mut edges = Vec::with_capacity(n_edges);
        for p in 0..n_plaq {
            edges.push((2 * p, 2 * (p + 1)));
        }
        for p in 0..n_plaq {
            edges.push((2 * p + 1, 2 * (p + 1) + 1));
        }
        for x in 0..n_cols {
            edges.push((2 * x, 2 * x + 1));
        }
        let mut plaq_edges = Vec::with_capacity(n_plaq);
        for p in 0..n_plaq {
            let e_bot = p;
            let e_top = n_plaq + p;
            let e_left = 2 * n_plaq + p;
            let e_right = 2 * n_plaq + p + 1;
            plaq_edges.push([(e_bot, 1), (e_right, 1), (e_top, 2), (e_left, 2)]);
        }
        Self {
            n_plaq,
            n_verts,
            n_edges,
            pow3,
            n_link_states,
            dim_matter,
            edges,
            plaq_edges,
        }
    }

    #[inline]
    fn decode_vertex(&self, idx: usize) -> usize {
        idx / self.n_link_states
    }

    #[inline]
    fn decode_edge(&self, idx: usize, e: usize) -> usize {
        ((idx % self.n_link_states) / self.pow3[e]) % 3
    }

    #[inline]
    fn shift_edge(&self, idx: usize, e: usize, delta: usize) -> usize {
        let old = self.decode_edge(idx, e);
        let new_val = (old + delta) % 3;
        idx + new_val * self.pow3[e] - old * self.pow3[e]
    }

    #[inline]
    fn set_vertex(&self, idx: usize, new_v: usize) -> usize {
        (idx % self.n_link_states) + new_v * self.n_link_states
    }

    #[inline]
    fn total_elec_sq(&self, idx: usize) -> usize {
        let mut acc = 0usize;
        for e in 0..self.n_edges {
            acc += elec_sq_gf3(self.decode_edge(idx, e));
        }
        acc
    }

    #[inline]
    fn gauss_val(&self, v: usize, idx: usize, with_matter: bool) -> usize {
        let mut div = 0usize;
        for (ei, &(u, w)) in self.edges.iter().enumerate() {
            let ev = self.decode_edge(idx, ei);
            if u == v {
                div = (div + ev) % 3;
            } else if w == v {
                div = (div + 3 - ev) % 3;
            }
        }
        if with_matter && self.decode_vertex(idx) == v {
            (div + 2) % 3
        } else {
            div
        }
    }

    #[inline]
    fn apply_plaq_shift(&self, idx: usize, p: usize, step: usize) -> usize {
        let mut cur = idx;
        for &(ei, d) in &self.plaq_edges[p] {
            cur = self.shift_edge(cur, ei, (d * step) % 3);
        }
        cur
    }

    // Disjoint horizontal bond layer H1: bonds with even column index p (e.g. 0<->2, 1<->3, 4<->6, 5<->7)
    #[inline]
    fn tau_h1(&self, idx: usize, bare: bool) -> usize {
        let v = self.decode_vertex(idx);
        let x = v / 2;
        let y = v % 2;
        if x % 2 == 0 {
            if x + 1 < self.n_plaq + 1 {
                let ei = y * self.n_plaq + x;
                let s1 = self.set_vertex(idx, v + 2);
                if bare {
                    s1
                } else {
                    self.shift_edge(s1, ei, 2)
                }
            } else {
                idx
            }
        } else {
            let ei = y * self.n_plaq + (x - 1);
            let s1 = self.set_vertex(idx, v - 2);
            if bare {
                s1
            } else {
                self.shift_edge(s1, ei, 1)
            }
        }
    }

    // Disjoint horizontal bond layer H2: bonds with odd column index p (e.g. 2<->4, 3<->5)
    #[inline]
    fn tau_h2(&self, idx: usize) -> usize {
        let v = self.decode_vertex(idx);
        let x = v / 2;
        let y = v % 2;
        if x % 2 == 1 {
            if x + 1 < self.n_plaq + 1 {
                let ei = y * self.n_plaq + x;
                let s1 = self.set_vertex(idx, v + 2);
                self.shift_edge(s1, ei, 2)
            } else {
                idx
            }
        } else if x >= 2 {
            let ei = y * self.n_plaq + (x - 1);
            let s1 = self.set_vertex(idx, v - 2);
            self.shift_edge(s1, ei, 1)
        } else {
            idx
        }
    }

    // Disjoint vertical rung layer V: all vertical rungs 2*x <-> 2*x + 1
    #[inline]
    fn tau_v(&self, idx: usize) -> usize {
        let v = self.decode_vertex(idx);
        let x = v / 2;
        let y = v % 2;
        let ei = 2 * self.n_plaq + x;
        if y == 0 {
            let s1 = self.set_vertex(idx, v + 1);
            self.shift_edge(s1, ei, 2)
        } else {
            let s1 = self.set_vertex(idx, v - 1);
            self.shift_edge(s1, ei, 1)
        }
    }

    fn sp_elec(&self, v: &[(usize, C64)], g_sq: f64, sign: f64) -> SparseC {
        v.iter()
            .map(|&(s, z)| {
                let e2 = self.total_elec_sq(s) as f64;
                (s, z.mul(C64::exp_i(sign * (-0.5 * g_sq * e2))))
            })
            .collect()
    }

    fn sp_invol<F>(&self, v: &[(usize, C64)], theta: f64, sign: f64, tau: F) -> SparseC
    where
        F: Fn(usize) -> usize,
    {
        let c = C64::new(theta.cos(), 0.0);
        let is = C64::new(0.0, -sign * theta.sin());
        let mut raw = Vec::with_capacity(v.len() * 2);
        for &(s, z) in v {
            let t = tau(s);
            if t == s {
                // Unpaired boundary vertex stays fixed as identity (exact unitary!)
                raw.push((s, z));
            } else {
                raw.push((s, z.mul(c)));
                raw.push((t, z.mul(is)));
            }
        }
        sparse_compress(raw)
    }

    fn sp_plaq_single(&self, v: &[(usize, C64)], p: usize, beta: f64, sign: f64) -> SparseC {
        let p0 = C64::exp_i(sign * (-2.0 * beta));
        let p1 = C64::exp_i(sign * beta);
        let a = p0.add(p1.scale(2.0)).scale(1.0 / 3.0);
        let b = p0.sub(p1).scale(1.0 / 3.0);
        let mut raw = Vec::with_capacity(v.len() * 3);
        for &(s, z) in v {
            raw.push((s, z.mul(a)));
            raw.push((self.apply_plaq_shift(s, p, 1), z.mul(b)));
            raw.push((self.apply_plaq_shift(s, p, 2), z.mul(b)));
        }
        sparse_compress(raw)
    }

    fn sp_plaq_even(&self, v: &[(usize, C64)], beta: f64, sign: f64) -> SparseC {
        let mut cur = v.to_vec();
        let mut p = 0usize;
        while p < self.n_plaq {
            cur = self.sp_plaq_single(&cur, p, beta, sign);
            p += 2;
        }
        cur
    }

    fn sp_plaq_odd(&self, v: &[(usize, C64)], beta: f64, sign: f64) -> SparseC {
        let mut cur = v.to_vec();
        let mut p = 1usize;
        while p < self.n_plaq {
            cur = self.sp_plaq_single(&cur, p, beta, sign);
            p += 2;
        }
        cur
    }

    fn sp_u2d(
        &self,
        v: &[(usize, C64)],
        th1: f64,
        th2: f64,
        tv: f64,
        g_sq: f64,
        beta_e: f64,
        beta_o: f64,
    ) -> SparseC {
        let v1 = self.sp_elec(v, g_sq, 1.0);
        let v2 = self.sp_invol(&v1, th1, 1.0, |s| self.tau_h1(s, false));
        let v3 = self.sp_invol(&v2, th2, 1.0, |s| self.tau_h2(s));
        let v4 = self.sp_invol(&v3, tv, 1.0, |s| self.tau_v(s));
        let v5 = self.sp_plaq_even(&v4, beta_e, 1.0);
        self.sp_plaq_odd(&v5, beta_o, 1.0)
    }

    fn sp_u2d_dag(
        &self,
        v: &[(usize, C64)],
        th1: f64,
        th2: f64,
        tv: f64,
        g_sq: f64,
        beta_e: f64,
        beta_o: f64,
    ) -> SparseC {
        let v1 = self.sp_plaq_odd(v, beta_o, -1.0);
        let v2 = self.sp_plaq_even(&v1, beta_e, -1.0);
        let v3 = self.sp_invol(&v2, tv, -1.0, |s| self.tau_v(s));
        let v4 = self.sp_invol(&v3, th2, -1.0, |s| self.tau_h2(s));
        let v5 = self.sp_invol(&v4, th1, -1.0, |s| self.tau_h1(s, false));
        self.sp_elec(&v5, g_sq, -1.0)
    }

    fn sp_pure_gauge(&self, v: &[(usize, C64)], g_sq: f64, beta_e: f64, beta_o: f64) -> SparseC {
        let v1 = self.sp_elec(v, g_sq, 1.0);
        let v2 = self.sp_plaq_even(&v1, beta_e, 1.0);
        self.sp_plaq_odd(&v2, beta_o, 1.0)
    }

    fn sp_pure_gauge_dag(&self, v: &[(usize, C64)], g_sq: f64, beta_e: f64, beta_o: f64) -> SparseC {
        let v1 = self.sp_plaq_odd(v, beta_o, -1.0);
        let v2 = self.sp_plaq_even(&v1, beta_e, -1.0);
        self.sp_elec(&v2, g_sq, -1.0)
    }

    fn sp_gauss(&self, v: &[(usize, C64)], vert: usize, with_matter: bool) -> SparseC {
        v.iter()
            .filter_map(|&(s, z)| {
                let g = self.gauss_val(vert, s, with_matter) as f64;
                if g == 0.0 {
                    None
                } else {
                    Some((s, z.scale(g)))
                }
            })
            .collect()
    }

    fn sp_link_obs(&self, v: &[(usize, C64)], edge: usize) -> SparseC {
        v.iter()
            .filter_map(|&(s, z)| {
                let ev = self.decode_edge(s, edge) as f64;
                if ev == 0.0 {
                    None
                } else {
                    Some((s, z.scale(ev)))
                }
            })
            .collect()
    }

    fn sp_site_proj(&self, v: &[(usize, C64)], vert: usize) -> SparseC {
        v.iter()
            .copied()
            .filter(|&(s, _)| self.decode_vertex(s) == vert)
            .collect()
    }

    // Exact NinthLoc6 sparse brickwork QCA beat (zero floats)
    fn sp_cyc_invol<F>(&self, v: &[(usize, NinthLoc6)], cd: NinthLoc6, co: NinthLoc6, tau: F) -> SparseCyc
    where
        F: Fn(usize) -> usize,
    {
        let mut raw = Vec::with_capacity(v.len() * 2);
        for &(s, z) in v {
            let t = tau(s);
            if t == s {
                raw.push((s, z));
            } else {
                raw.push((s, cd.mul(z)));
                raw.push((t, co.mul(z)));
            }
        }
        sparse_cyc_compress(raw)
    }

    fn sp_cyc_plaq_single(&self, v: &[(usize, NinthLoc6)], p: usize, pa: NinthLoc6, pb: NinthLoc6) -> SparseCyc {
        let mut raw = Vec::with_capacity(v.len() * 3);
        for &(s, z) in v {
            raw.push((s, pa.mul(z)));
            raw.push((self.apply_plaq_shift(s, p, 1), pb.mul(z)));
            raw.push((self.apply_plaq_shift(s, p, 2), pb.mul(z)));
        }
        sparse_cyc_compress(raw)
    }

    fn sp_cyc_u2d(&self, v: &[(usize, NinthLoc6)], p_elec: usize) -> SparseCyc {
        let v1: SparseCyc = v
            .iter()
            .map(|&(s, z)| (s, omega_pow_loc6(p_elec * self.total_elec_sq(s)).mul(z)))
            .collect();
        let cd = coin_diag_loc6();
        let co = coin_off_loc6();
        let v2 = self.sp_cyc_invol(&v1, cd, co, |s| self.tau_h1(s, false));
        let v3 = self.sp_cyc_invol(&v2, cd, co, |s| self.tau_h2(s));
        let v4 = self.sp_cyc_invol(&v3, cd, co, |s| self.tau_v(s));
        let pa = plaq_diag_loc6();
        let pb = plaq_off_loc6();
        let mut cur = v4;
        let mut p = 0usize;
        while p < self.n_plaq {
            cur = self.sp_cyc_plaq_single(&cur, p, pa, pb);
            p += 2;
        }
        let mut p = 1usize;
        while p < self.n_plaq {
            cur = self.sp_cyc_plaq_single(&cur, p, pa, pb);
            p += 2;
        }
        cur
    }

    fn sp_cyc_u2d_inv(&self, v: &[(usize, NinthLoc6)], p_elec: usize) -> SparseCyc {
        let pa = plaq_diag_loc6().conj();
        let pb = plaq_off_loc6().conj();
        let mut cur = v.to_vec();
        let mut p = 1usize;
        while p < self.n_plaq {
            cur = self.sp_cyc_plaq_single(&cur, p, pa, pb);
            p += 2;
        }
        let mut p = 0usize;
        while p < self.n_plaq {
            cur = self.sp_cyc_plaq_single(&cur, p, pa, pb);
            p += 2;
        }
        let cd = coin_diag_loc6().conj();
        let co = coin_off_loc6().conj();
        let v3 = self.sp_cyc_invol(&cur, cd, co, |s| self.tau_v(s));
        let v4 = self.sp_cyc_invol(&v3, cd, co, |s| self.tau_h2(s));
        let v5 = self.sp_cyc_invol(&v4, cd, co, |s| self.tau_h1(s, false));
        let inv_p = (3 - (p_elec % 3)) % 3;
        let out: SparseCyc = v5
            .iter()
            .map(|&(s, z)| (s, omega_pow_loc6(inv_p * self.total_elec_sq(s)).mul(z)))
            .collect();
        sparse_cyc_compress(out)
    }

    fn sp_cyc_norm_sq(v: &[(usize, NinthLoc6)]) -> NinthLoc6 {
        let mut acc = NinthLoc6::ZERO;
        for &(_, z) in v {
            acc = acc.add(z.conj().mul(z));
        }
        acc.normalize()
    }
}

// Exact Q_8 < SU(2) group table matching Vibe.Base.Q8 (0:+1, 1:-1, 2:+i, 3:-i, 4:+j, 5:-j, 6:+k, 7:-k)
fn q8_mul(g: usize, h: usize) -> usize {
    let sg = g % 2;
    let sh = h % 2;
    let ag = g / 2;
    let ah = h / 2;
    let (ps, pa) = match (ag, ah) {
        (0, b) => (0, b),
        (a, 0) => (0, a),
        (1, 1) | (2, 2) | (3, 3) => (1, 0),
        (1, 2) => (0, 3),
        (2, 3) => (0, 1),
        (3, 1) => (0, 2),
        (2, 1) => (1, 3),
        (3, 2) => (1, 1),
        _ => (1, 2),
    };
    let s = (sg + sh + ps) % 2;
    (2 * pa + s) % 8
}

fn q8_inv(g: usize) -> usize {
    match g {
        0 => 0,
        1 => 1,
        2 => 3,
        3 => 2,
        4 => 5,
        5 => 4,
        6 => 7,
        _ => 6,
    }
}

fn q8_re_trace(g: usize) -> f64 {
    match g {
        0 => 2.0,
        1 => -2.0,
        _ => 0.0,
    }
}

fn q8_mat2(g: usize) -> [C64; 4] {
    match g {
        0 => [C64::ONE, C64::ZERO, C64::ZERO, C64::ONE],
        1 => [C64::new(-1.0, 0.0), C64::ZERO, C64::ZERO, C64::new(-1.0, 0.0)],
        2 => [C64::new(0.0, 1.0), C64::ZERO, C64::ZERO, C64::new(0.0, -1.0)],
        3 => [C64::new(0.0, -1.0), C64::ZERO, C64::ZERO, C64::new(0.0, 1.0)],
        4 => [C64::ZERO, C64::ONE, C64::new(-1.0, 0.0), C64::ZERO],
        5 => [C64::ZERO, C64::new(-1.0, 0.0), C64::ONE, C64::ZERO],
        6 => [C64::ZERO, C64::new(0.0, 1.0), C64::new(0.0, 1.0), C64::ZERO],
        _ => [C64::ZERO, C64::new(0.0, -1.0), C64::new(0.0, -1.0), C64::ZERO],
    }
}

struct Part1Result {
    zeta9_star_ring_exact: bool,
    cyc_init_amp_non_eisenstein: [i128; 6],
    // 2D 2-plaquette (2x3) GF(3)
    grid2x3_verts: usize,
    grid2x3_edges: usize,
    grid2x3_plaquettes: usize,
    grid2x3_pure_full_dim: usize,
    grid2x3_pure_gauss_dim: usize,
    grid2x3_matter_full_dim: usize,
    grid2x3_matter_gauss_sector_dim: usize,
    grid2x3_pure_unitarity_err: f64,
    grid2x3_pure_exhaustive_unitarity_err: Option<f64>,
    grid2x3_pure_all_vertex_gauss_err: f64,
    grid2x3_pure_entanglement_svn_coupled: f64,
    grid2x3_pure_entanglement_svn_decoupled: f64,
    grid2x3_cyc_beats_tested: usize,
    grid2x3_cyc_norm_preserved_exact: bool,
    grid2x3_cyc_reversal_exact_zero: bool,
    grid2x3_cyc_all_vertex_gauss_preserved_exact: bool,
    grid2x3_cyc_max_float_rev_err: f64,
    // 2D 3-plaquette (2x4) GF(3)
    grid2x4_verts: usize,
    grid2x4_edges: usize,
    grid2x4_plaquettes: usize,
    grid2x4_pure_gauss_dim: usize,
    grid2x4_matter_full_dim: usize,
    grid2x4_matter_gauss_sector_dim: usize,
    grid2x4_states_checked: usize,
    grid2x4_unitarity_err: f64,
    grid2x4_all_vertex_gauss_comm_err: f64,
    grid2x4_bare_hop_gauss_violation: f64,
    grid2x4_disjoint_plaq_comm_err: f64,
    grid2x4_single_plaq_link_lightcone_err: f64,
    grid2x4_single_plaq_link_inside_cone_comm: f64,
    grid2x4_full_beat_link_lightcone_e6_e9_err: f64,
    grid2x4_full_beat_link_inside_cone_e6_e7_comm: f64,
    grid2x4_full_beat_matter_lightcone_err: f64,
    grid2x4_full_beat_matter_inside_cone_comm: f64,
    grid2x4_exhaustive_sector_lightcone_err: Option<f64>,
    grid2x4_cyc_beats_tested: usize,
    grid2x4_cyc_norm_preserved_exact: bool,
    grid2x4_cyc_reversal_exact_zero: bool,
    grid2x4_cyc_all_vertex_gauss_preserved_exact: bool,
    grid2x4_cyc_max_float_rev_err: f64,
    // Non-Abelian Q_8 < SU(2) 2-plaquette (2x3) maximal-tree Gauss sector
    q8_two_plaq_gauss_dim: usize,
    q8_unitarity_err: f64,
    q8_all_gauge_comm_err: f64,
    q8_nonabelian_comm_frob_sq: f64,
    q8_entanglement_svn_coupled: f64,
    q8_entanglement_svn_decoupled: f64,
}

fn run_part1(smoke: bool) -> Part1Result {
    let zeta9_star_ring_exact = verify_zeta9_star_ring();
    let cyc_init_amp_non_eisenstein = [1_i128, 1, -1, 0, 0, 1];
    let init_amp = NinthLoc6 {
        num: Ninth {
            c: cyc_init_amp_non_eisenstein,
        },
        e2: 0,
        e3: 0,
    };
    let init_norm_sq = init_amp.conj().mul(init_amp).normalize();

    let th1 = 0.55_f64;
    let th2 = 0.45_f64;
    let tv = 0.50_f64;
    let g_sq = 1.4_f64;
    let beta_e = 0.35_f64;
    let beta_o = 0.40_f64;

    // -------------------------------------------------------------------------
    // A. 2D 2-plaquette (2x3) GF(3): pure gauge 3^7 = 2187, physical 9-dim, matter 13122
    // -------------------------------------------------------------------------
    let g23 = Local2DGf3Qca::new(2);
    let stride23 = if smoke { 27 } else { 1 };
    let mut grid2x3_pure_unitarity_err = 0.0_f64;
    let mut grid2x3_pure_all_vertex_gauss_err = 0.0_f64;
    for s in (0..g23.n_link_states).step_by(stride23) {
        let b = vec![(s, C64::ONE)];
        let u_b = g23.sp_pure_gauge(&b, g_sq, beta_e, beta_o);
        let udu = g23.sp_pure_gauge_dag(&u_b, g_sq, beta_e, beta_o);
        let ud_b = g23.sp_pure_gauge_dag(&b, g_sq, beta_e, beta_o);
        let uud = g23.sp_pure_gauge(&ud_b, g_sq, beta_e, beta_o);
        grid2x3_pure_unitarity_err = grid2x3_pure_unitarity_err
            .max(sparse_max_diff(&udu, &b))
            .max(sparse_max_diff(&uud, &b));
        for v in 0..g23.n_verts {
            let gb = g23.sp_gauss(&b, v, false);
            let ugb = g23.sp_pure_gauge(&gb, g_sq, beta_e, beta_o);
            let gub = g23.sp_gauss(&u_b, v, false);
            grid2x3_pure_all_vertex_gauss_err =
                grid2x3_pure_all_vertex_gauss_err.max(sparse_max_diff(&ugb, &gub));
        }
    }
    let grid2x3_pure_exhaustive_unitarity_err = if smoke {
        None
    } else {
        Some(grid2x3_pure_unitarity_err)
    };

    // Inter-plaquette magnetic entanglement on 9-dim physical Gauss sector |(m_L, m_R)> of 2x3 GF(3):
    // e0=m_L, e1=m_R, e2=-m_L, e3=-m_R, e4=-m_L, e5=(m_L - m_R), e6=m_R.
    let gf3_ent_eval = |couple_mid: bool| -> f64 {
        let mut psi = vec![C64::ZERO; 9];
        psi[0] = C64::ONE; // |m_L=0, m_R=0>
        let p0 = C64::exp_i(-2.0 * 0.55);
        let p1 = C64::exp_i(0.55);
        let pa = p0.add(p1.scale(2.0)).scale(1.0 / 3.0);
        let pb = p0.sub(p1).scale(1.0 / 3.0);
        for _beat in 0..2 {
            // 1. U_elec on 7 links
            for ml in 0..3 {
                for mr in 0..3 {
                    let e_outer = 3 * elec_sq_gf3(ml) + 3 * elec_sq_gf3(mr);
                    let e_mid = if couple_mid {
                        elec_sq_gf3((ml + 3 - mr) % 3)
                    } else {
                        0
                    };
                    let phase = C64::exp_i(-0.5 * g_sq * ((e_outer + e_mid) as f64));
                    psi[ml * 3 + mr] = psi[ml * 3 + mr].mul(phase);
                }
            }
            // 2. U_{P_L} on m_L
            let mut nxt = vec![C64::ZERO; 9];
            for ml in 0..3 {
                for mr in 0..3 {
                    let z = psi[ml * 3 + mr];
                    nxt[ml * 3 + mr] = nxt[ml * 3 + mr].add(z.mul(pa));
                    nxt[((ml + 1) % 3) * 3 + mr] = nxt[((ml + 1) % 3) * 3 + mr].add(z.mul(pb));
                    nxt[((ml + 2) % 3) * 3 + mr] = nxt[((ml + 2) % 3) * 3 + mr].add(z.mul(pb));
                }
            }
            // 3. U_{P_R} on m_R
            psi = vec![C64::ZERO; 9];
            for ml in 0..3 {
                for mr in 0..3 {
                    let z = nxt[ml * 3 + mr];
                    psi[ml * 3 + mr] = psi[ml * 3 + mr].add(z.mul(pa));
                    psi[ml * 3 + ((mr + 1) % 3)] = psi[ml * 3 + ((mr + 1) % 3)].add(z.mul(pb));
                    psi[ml * 3 + ((mr + 2) % 3)] = psi[ml * 3 + ((mr + 2) % 3)].add(z.mul(pb));
                }
            }
        }
        von_neumann_entropy_bipartite(&psi, 3, 3)
    };
    let grid2x3_pure_entanglement_svn_coupled = gf3_ent_eval(true);
    let grid2x3_pure_entanglement_svn_decoupled = gf3_ent_eval(false);

    // Exact NinthLoc6 6+6 beat reversibility on 2x3 matter-coupled local brickwork QCA
    let cyc_beats_23 = if smoke { 3 } else { 6 };
    let s0_23 = 1usize; // v=0, e0=1 -> non-singlet colored sector (G_0 = 0, G_2 = 2 != 0)
    let init_g23: Vec<usize> = (0..g23.n_verts)
        .map(|v| g23.gauss_val(v, s0_23, true))
        .collect();
    let mut psi_cyc23: SparseCyc = vec![(s0_23, init_amp)];
    let mut grid2x3_cyc_norm_preserved_exact = true;
    let mut grid2x3_cyc_all_vertex_gauss_preserved_exact = true;
    for _ in 0..cyc_beats_23 {
        psi_cyc23 = g23.sp_cyc_u2d(&psi_cyc23, 1);
        if !Local2DGf3Qca::sp_cyc_norm_sq(&psi_cyc23).eq_exact(init_norm_sq) {
            grid2x3_cyc_norm_preserved_exact = false;
        }
        for &(s, _) in &psi_cyc23 {
            for v in 0..g23.n_verts {
                if g23.gauss_val(v, s, true) != init_g23[v] {
                    grid2x3_cyc_all_vertex_gauss_preserved_exact = false;
                }
            }
        }
    }
    for _ in 0..cyc_beats_23 {
        psi_cyc23 = g23.sp_cyc_u2d_inv(&psi_cyc23, 1);
    }
    let grid2x3_cyc_reversal_exact_zero =
        psi_cyc23.len() == 1 && psi_cyc23[0].0 == s0_23 && psi_cyc23[0].1.eq_exact(init_amp);
    let mut grid2x3_cyc_max_float_rev_err = 0.0_f64;
    for &(s, z) in &psi_cyc23 {
        let target = if s == s0_23 {
            init_amp.to_c64()
        } else {
            C64::ZERO
        };
        grid2x3_cyc_max_float_rev_err =
            grid2x3_cyc_max_float_rev_err.max(z.to_c64().sub(target).abs());
    }
    if psi_cyc23.is_empty() {
        grid2x3_cyc_max_float_rev_err = init_amp.to_c64().abs();
    }

    // -------------------------------------------------------------------------
    // B. 2D 3-plaquette (2x4) GF(3): 8 verts, 10 edges, 3 local weight-4 plaquettes (P_0, P_2 disjoint!)
    // -------------------------------------------------------------------------
    let g24 = Local2DGf3Qca::new(3);
    // Build the complete 216-dim physical Gauss sector (G_0 = 2, G_v = 0 for v != 0) + deterministic stride sample
    let mut states_24: Vec<usize> = Vec::new();
    for v in 0..8 {
        // Solve exact GF(3) Gauss law for q_0 = +1 (fixed static charge at v=0) vs moving particle at v:
        // Specifically: G_0 = 2 (i.e. div E_0 - delta_{v,0} = 2 mod 3), G_w = 0 for w > 0.
        // Note: sum_w (delta_{v,w} + G_w) = 1 + 2 = 0 mod 3 automatically!
        let mut rhs = [0usize; 8];
        for w in 0..8 {
            let mv = if w == v { 1 } else { 0 };
            let gw = if w == 0 { 2 } else { 0 };
            rhs[w] = (mv + gw) % 3;
        }
        for m in 0..27 {
            let e3 = m % 3;
            let e4 = (m / 3) % 3;
            let e5 = (m / 9) % 3;
            let e6 = (e3 + 3 - rhs[1]) % 3;
            let e7 = (e4 + 6 - e3 - rhs[3]) % 3;
            let e8 = (e5 + 6 - e4 - rhs[5]) % 3;
            let e9 = (6 - e5 - rhs[7]) % 3;
            let e0 = (rhs[0] + 3 - e6) % 3;
            let e1 = (rhs[2] + e0 + 3 - e7) % 3;
            let e2 = (rhs[4] + e1 + 3 - e8) % 3;
            assert_eq!((e9 + 3 - e2) % 3, rhs[6]);
            let link_code = e0
                + e1 * g24.pow3[1]
                + e2 * g24.pow3[2]
                + e3 * g24.pow3[3]
                + e4 * g24.pow3[4]
                + e5 * g24.pow3[5]
                + e6 * g24.pow3[6]
                + e7 * g24.pow3[7]
                + e8 * g24.pow3[8]
                + e9 * g24.pow3[9];
            states_24.push(v * g24.n_link_states + link_code);
        }
    }
    let test_states_24: Vec<usize> = if smoke {
        states_24.iter().copied().step_by(3).collect()
    } else {
        let mut all = states_24.clone();
        // Also sample colored non-singlet states across the full 472,392-dim space
        for k in 0..256 {
            let s = (k * 1843 + 7) % g24.dim_matter;
            all.push(s);
        }
        all
    };

    let mut grid2x4_unitarity_err = 0.0_f64;
    let mut grid2x4_all_vertex_gauss_comm_err = 0.0_f64;
    let mut grid2x4_disjoint_plaq_comm_err = 0.0_f64;
    let mut grid2x4_single_plaq_link_lightcone_err = 0.0_f64;
    let mut grid2x4_single_plaq_link_inside_cone_comm = 0.0_f64;
    let mut grid2x4_full_beat_link_lightcone_e6_e9_err = 0.0_f64;
    let mut grid2x4_full_beat_link_inside_cone_e6_e7_comm = 0.0_f64;
    let mut grid2x4_full_beat_matter_lightcone_err = 0.0_f64;
    let mut grid2x4_full_beat_matter_inside_cone_comm = 0.0_f64;

    for &s in &test_states_24 {
        let b = vec![(s, C64::ONE)];
        let u_b = g24.sp_u2d(&b, th1, th2, tv, g_sq, beta_e, beta_o);
        let udu = g24.sp_u2d_dag(&u_b, th1, th2, tv, g_sq, beta_e, beta_o);
        let ud_b = g24.sp_u2d_dag(&b, th1, th2, tv, g_sq, beta_e, beta_o);
        let uud = g24.sp_u2d(&ud_b, th1, th2, tv, g_sq, beta_e, beta_o);
        grid2x4_unitarity_err = grid2x4_unitarity_err
            .max(sparse_max_diff(&udu, &b))
            .max(sparse_max_diff(&uud, &b));

        for v in 0..8 {
            let gb = g24.sp_gauss(&b, v, true);
            let ugb = g24.sp_u2d(&gb, th1, th2, tv, g_sq, beta_e, beta_o);
            let gub = g24.sp_gauss(&u_b, v, true);
            grid2x4_all_vertex_gauss_comm_err =
                grid2x4_all_vertex_gauss_comm_err.max(sparse_max_diff(&ugb, &gub));
        }

        // Disjoint plaquettes P_0 and P_2 strictly commute: [U_{P_0}, U_{P_2}] = 0
        let p02 = g24.sp_plaq_single(&g24.sp_plaq_single(&b, 2, beta_e, 1.0), 0, beta_e, 1.0);
        let p20 = g24.sp_plaq_single(&g24.sp_plaq_single(&b, 0, beta_e, 1.0), 2, beta_e, 1.0);
        grid2x4_disjoint_plaq_comm_err =
            grid2x4_disjoint_plaq_comm_err.max(sparse_max_diff(&p02, &p20));

        // Single local weight-4 plaquette light cone on E_e in {0, 1, 2}:
        // [U_{P_0}^dag E_6 U_{P_0}, E_9] = 0 vs inside [U_{P_0}^dag E_6 U_{P_0}, E_7] != 0
        let up0_b = g24.sp_plaq_single(&b, 0, beta_e, 1.0);
        let e6_up0_b = g24.sp_link_obs(&up0_b, 6);
        let heis_e6_p0 = g24.sp_plaq_single(&e6_up0_b, 0, beta_e, -1.0);
        let e9_b = g24.sp_link_obs(&b, 9);
        let lhs_e9_p0 = g24.sp_link_obs(&heis_e6_p0, 9);
        let rhs_e9_p0 = g24.sp_plaq_single(
            &g24.sp_link_obs(&g24.sp_plaq_single(&e9_b, 0, beta_e, 1.0), 6),
            0,
            beta_e,
            -1.0,
        );
        grid2x4_single_plaq_link_lightcone_err =
            grid2x4_single_plaq_link_lightcone_err.max(sparse_max_diff(&lhs_e9_p0, &rhs_e9_p0));

        let lhs_e7 = g24.sp_link_obs(&heis_e6_p0, 7);
        let e7_b = g24.sp_link_obs(&b, 7);
        let rhs_e7 = g24.sp_plaq_single(
            &g24.sp_link_obs(&g24.sp_plaq_single(&e7_b, 0, beta_e, 1.0), 6),
            0,
            beta_e,
            -1.0,
        );
        grid2x4_single_plaq_link_inside_cone_comm =
            grid2x4_single_plaq_link_inside_cone_comm.max(sparse_max_diff(&lhs_e7, &rhs_e7));

        // FULL 6-layer local 2D brickwork beat separated electric link light cone:
        // [U_2d^dag E_6 U_2d, E_9] = 0.0 EXACT vs inside [U_2d^dag E_6 U_2d, E_7] > 0!
        let e6_ub = g24.sp_link_obs(&u_b, 6);
        let heis_e6_full = g24.sp_u2d_dag(&e6_ub, th1, th2, tv, g_sq, beta_e, beta_o);
        let lhs_e9 = g24.sp_link_obs(&heis_e6_full, 9);
        let rhs_e9 = g24.sp_u2d_dag(
            &g24.sp_link_obs(&g24.sp_u2d(&e9_b, th1, th2, tv, g_sq, beta_e, beta_o), 6),
            th1,
            th2,
            tv,
            g_sq,
            beta_e,
            beta_o,
        );
        grid2x4_full_beat_link_lightcone_e6_e9_err =
            grid2x4_full_beat_link_lightcone_e6_e9_err.max(sparse_max_diff(&lhs_e9, &rhs_e9));

        let lhs_e7_full = g24.sp_link_obs(&heis_e6_full, 7);
        let rhs_e7_full = g24.sp_u2d_dag(
            &g24.sp_link_obs(&g24.sp_u2d(&e7_b, th1, th2, tv, g_sq, beta_e, beta_o), 6),
            th1,
            th2,
            tv,
            g_sq,
            beta_e,
            beta_o,
        );
        grid2x4_full_beat_link_inside_cone_e6_e7_comm =
            grid2x4_full_beat_link_inside_cone_e6_e7_comm
                .max(sparse_max_diff(&lhs_e7_full, &rhs_e7_full));

        // FULL 6-layer local 2D brickwork beat matter-projector light cone:
        // [U_2d^dag Pi_0 U_2d, Pi_w] = 0.0 EXACT for w in {4, 5, 6, 7} vs inside w = 2!
        let p0_ub = g24.sp_site_proj(&u_b, 0);
        let heis_p0_full = g24.sp_u2d_dag(&p0_ub, th1, th2, tv, g_sq, beta_e, beta_o);
        for w in 4usize..8usize {
            let lhs_pw = g24.sp_site_proj(&heis_p0_full, w);
            let pw_b = g24.sp_site_proj(&b, w);
            let rhs_pw = g24.sp_u2d_dag(
                &g24.sp_site_proj(&g24.sp_u2d(&pw_b, th1, th2, tv, g_sq, beta_e, beta_o), 0),
                th1,
                th2,
                tv,
                g_sq,
                beta_e,
                beta_o,
            );
            grid2x4_full_beat_matter_lightcone_err =
                grid2x4_full_beat_matter_lightcone_err.max(sparse_max_diff(&lhs_pw, &rhs_pw));
        }
        if g24.decode_vertex(s) == 2 {
            let lhs_p2 = g24.sp_site_proj(&heis_p0_full, 2);
            let p2_b = g24.sp_site_proj(&b, 2);
            let rhs_p2 = g24.sp_u2d_dag(
                &g24.sp_site_proj(&g24.sp_u2d(&p2_b, th1, th2, tv, g_sq, beta_e, beta_o), 0),
                th1,
                th2,
                tv,
                g_sq,
                beta_e,
                beta_o,
            );
            grid2x4_full_beat_matter_inside_cone_comm =
                grid2x4_full_beat_matter_inside_cone_comm.max(sparse_max_diff(&lhs_p2, &rhs_p2));
        }
    }

    let grid2x4_exhaustive_sector_lightcone_err = if smoke {
        None
    } else {
        Some(
            grid2x4_single_plaq_link_lightcone_err
                .max(grid2x4_full_beat_link_lightcone_e6_e9_err)
                .max(grid2x4_full_beat_matter_lightcone_err),
        )
    };

    // Bare-hop negative control on 2x4 (non-covariant H1 hop violates Gauss law!)
    let b0_24 = vec![(0usize, C64::ONE)];
    let bare_u0 = g24.sp_invol(&b0_24, th1, 1.0, |s| g24.tau_h1(s, true));
    let g0_b0 = g24.sp_gauss(&b0_24, 0, true);
    let bare_ug0 = g24.sp_invol(&g0_b0, th1, 1.0, |s| g24.tau_h1(s, true));
    let g0_bare_u0 = g24.sp_gauss(&bare_u0, 0, true);
    let grid2x4_bare_hop_gauss_violation = sparse_max_diff(&bare_ug0, &g0_bare_u0);

    // Exact NinthLoc6 6+6 beat reversibility on 2x4 3-plaquette brickwork QCA (non-Eisenstein!)
    let cyc_beats_24 = if smoke { 3 } else { 6 };
    let s0_24 = 1usize; // v=0, e0=1 -> colored non-singlet state
    let init_g24: Vec<usize> = (0..8).map(|v| g24.gauss_val(v, s0_24, true)).collect();
    let mut psi_cyc24: SparseCyc = vec![(s0_24, init_amp)];
    let mut grid2x4_cyc_norm_preserved_exact = true;
    let mut grid2x4_cyc_all_vertex_gauss_preserved_exact = true;
    for _ in 0..cyc_beats_24 {
        psi_cyc24 = g24.sp_cyc_u2d(&psi_cyc24, 1);
        if !Local2DGf3Qca::sp_cyc_norm_sq(&psi_cyc24).eq_exact(init_norm_sq) {
            grid2x4_cyc_norm_preserved_exact = false;
        }
        for &(s, _) in &psi_cyc24 {
            for v in 0..8 {
                if g24.gauss_val(v, s, true) != init_g24[v] {
                    grid2x4_cyc_all_vertex_gauss_preserved_exact = false;
                }
            }
        }
    }
    for _ in 0..cyc_beats_24 {
        psi_cyc24 = g24.sp_cyc_u2d_inv(&psi_cyc24, 1);
    }
    let grid2x4_cyc_reversal_exact_zero =
        psi_cyc24.len() == 1 && psi_cyc24[0].0 == s0_24 && psi_cyc24[0].1.eq_exact(init_amp);
    let mut grid2x4_cyc_max_float_rev_err = 0.0_f64;
    for &(s, z) in &psi_cyc24 {
        let target = if s == s0_24 {
            init_amp.to_c64()
        } else {
            C64::ZERO
        };
        grid2x4_cyc_max_float_rev_err =
            grid2x4_cyc_max_float_rev_err.max(z.to_c64().sub(target).abs());
    }
    if psi_cyc24.is_empty() {
        grid2x4_cyc_max_float_rev_err = init_amp.to_c64().abs();
    }

    // -------------------------------------------------------------------------
    // C. Non-Abelian Q_8 < SU(2) 2-Plaquette (2x3) Local Weight-4 Brickwork QCA (64-dim Gauss sector)
    // -------------------------------------------------------------------------
    let q8_dim = 64usize;
    // Non-Abelian witness ||[mat(i), mat(j)]||_F^2 = 8
    let mi = q8_mat2(2);
    let mj = q8_mat2(4);
    let mij = mat_mul_c(&mi, &mj, 2);
    let mji = mat_mul_c(&mj, &mi, 2);
    let q8_nonabelian_comm_frob_sq: f64 = mij
        .iter()
        .zip(mji.iter())
        .map(|(a, b)| a.sub(*b).norm_sq())
        .sum();

    // Build exact Q_8 Cayley-Laplacian sparse CSR operators and exponentiate via Chebyshev (< 1e-15 unitarity)
    let gen_class = [2usize, 3, 4, 5, 6, 7];
    let mut rows_outer: Vec<Vec<(usize, f64)>> = vec![Vec::with_capacity(13); q8_dim];
    let mut rows_mid: Vec<Vec<(usize, f64)>> = vec![Vec::with_capacity(7); q8_dim];
    for gl in 0..8 {
        for gr in 0..8 {
            let r = gl * 8 + gr;
            rows_outer[r].push((r, 9.0));
            rows_mid[r].push((r, 1.5));
            for &h in &gen_class {
                let c_l = q8_mul(h, gl) * 8 + gr;
                rows_outer[r].push((c_l, -0.75));
                let c_r = gl * 8 + q8_mul(gr, q8_inv(h));
                rows_outer[r].push((c_r, -0.75));
                let c_m = q8_mul(h, gl) * 8 + q8_mul(gr, q8_inv(h));
                rows_mid[r].push((c_m, -0.25));
            }
        }
    }
    let csr_outer = SparseRealCsr::from_rows(&rows_outer);
    let csr_mid = SparseRealCsr::from_rows(&rows_mid);
    let expm_csr64 = |csr: &SparseRealCsr, t: f64, e_max: f64| -> Vec<C64> {
        let mut mat = vec![C64::ZERO; q8_dim * q8_dim];
        for col in 0..q8_dim {
            let mut e_col = vec![C64::ZERO; q8_dim];
            e_col[col] = C64::ONE;
            let out_col = chebyshev_evolve_csr(csr, &e_col, t, 0.0, e_max);
            for row in 0..q8_dim {
                mat[row * q8_dim + col] = out_col[row];
            }
        }
        mat
    };
    let u_q8_outer = expm_csr64(&csr_outer, 0.5 * g_sq, 18.0);
    let u_q8_mid = expm_csr64(&csr_mid, 0.5 * g_sq, 4.0);

    // Local weight-4 magnetic plaquette unitaries U_{plaq,L} * U_{plaq,R}
    let mut u_q8_plaq = vec![C64::ZERO; q8_dim * q8_dim];
    for gl in 0..8 {
        for gr in 0..8 {
            let idx = gl * 8 + gr;
            let ph = C64::exp_i(0.55 * q8_re_trace(gl) + 0.55 * q8_re_trace(gr));
            u_q8_plaq[idx * q8_dim + idx] = ph;
        }
    }

    let u_q8_coupled = mat_mul_c(&u_q8_plaq, &mat_mul_c(&u_q8_mid, &u_q8_outer, q8_dim), q8_dim);
    let u_q8_decoupled = mat_mul_c(&u_q8_plaq, &u_q8_outer, q8_dim);

    let mut id64 = vec![C64::ZERO; q8_dim * q8_dim];
    for i in 0..q8_dim {
        id64[i * q8_dim + i] = C64::ONE;
    }
    let u_q8_dag = mat_dag_c(&u_q8_coupled, q8_dim);
    let q8_unitarity_err = mat_max_diff_c(&mat_mul_c(&u_q8_dag, &u_q8_coupled, q8_dim), &id64)
        .max(mat_max_diff_c(&mat_mul_c(&u_q8_coupled, &u_q8_dag, q8_dim), &id64));

    // Exact residual vertex-2 Q_8 gauge commutation [U_{Q_8}, G(k)] = 0 for all k in Q_8
    let mut q8_all_gauge_comm_err = 0.0_f64;
    for k in 0..8 {
        let mut g_mat = vec![C64::ZERO; q8_dim * q8_dim];
        let k_inv = q8_inv(k);
        for gl in 0..8 {
            for gr in 0..8 {
                let r = gl * 8 + gr;
                let c = q8_mul(q8_mul(k, gl), k_inv) * 8 + q8_mul(q8_mul(k, gr), k_inv);
                g_mat[c * q8_dim + r] = C64::ONE;
            }
        }
        let ug = mat_mul_c(&u_q8_coupled, &g_mat, q8_dim);
        let gu = mat_mul_c(&g_mat, &u_q8_coupled, q8_dim);
        q8_all_gauge_comm_err = q8_all_gauge_comm_err.max(mat_max_diff_c(&ug, &gu));
    }

    // Inter-plaquette entanglement after 2 beats from product state |+1, +1>
    let mut psi0_q8 = vec![C64::ZERO; q8_dim];
    psi0_q8[0] = C64::ONE;
    let psi_q8_c = mat_vec_c(&u_q8_coupled, &mat_vec_c(&u_q8_coupled, &psi0_q8, q8_dim), q8_dim);
    let psi_q8_d = mat_vec_c(&u_q8_decoupled, &mat_vec_c(&u_q8_decoupled, &psi0_q8, q8_dim), q8_dim);
    let q8_entanglement_svn_coupled = von_neumann_entropy_bipartite(&psi_q8_c, 8, 8);
    let q8_entanglement_svn_decoupled = von_neumann_entropy_bipartite(&psi_q8_d, 8, 8);

    Part1Result {
        zeta9_star_ring_exact,
        cyc_init_amp_non_eisenstein,
        grid2x3_verts: g23.n_verts,
        grid2x3_edges: g23.n_edges,
        grid2x3_plaquettes: g23.n_plaq,
        grid2x3_pure_full_dim: g23.n_link_states,
        grid2x3_pure_gauss_dim: 9,
        grid2x3_matter_full_dim: g23.dim_matter,
        grid2x3_matter_gauss_sector_dim: 54,
        grid2x3_pure_unitarity_err,
        grid2x3_pure_exhaustive_unitarity_err,
        grid2x3_pure_all_vertex_gauss_err,
        grid2x3_pure_entanglement_svn_coupled,
        grid2x3_pure_entanglement_svn_decoupled,
        grid2x3_cyc_beats_tested: cyc_beats_23,
        grid2x3_cyc_norm_preserved_exact,
        grid2x3_cyc_reversal_exact_zero,
        grid2x3_cyc_all_vertex_gauss_preserved_exact,
        grid2x3_cyc_max_float_rev_err,
        grid2x4_verts: g24.n_verts,
        grid2x4_edges: g24.n_edges,
        grid2x4_plaquettes: g24.n_plaq,
        grid2x4_pure_gauss_dim: 27,
        grid2x4_matter_full_dim: g24.dim_matter,
        grid2x4_matter_gauss_sector_dim: 216,
        grid2x4_states_checked: test_states_24.len(),
        grid2x4_unitarity_err,
        grid2x4_all_vertex_gauss_comm_err,
        grid2x4_bare_hop_gauss_violation,
        grid2x4_disjoint_plaq_comm_err,
        grid2x4_single_plaq_link_lightcone_err,
        grid2x4_single_plaq_link_inside_cone_comm,
        grid2x4_full_beat_link_lightcone_e6_e9_err,
        grid2x4_full_beat_link_inside_cone_e6_e7_comm,
        grid2x4_full_beat_matter_lightcone_err,
        grid2x4_full_beat_matter_inside_cone_comm,
        grid2x4_exhaustive_sector_lightcone_err,
        grid2x4_cyc_beats_tested: cyc_beats_24,
        grid2x4_cyc_norm_preserved_exact,
        grid2x4_cyc_reversal_exact_zero,
        grid2x4_cyc_all_vertex_gauss_preserved_exact,
        grid2x4_cyc_max_float_rev_err,
        q8_two_plaq_gauss_dim: q8_dim,
        q8_unitarity_err,
        q8_all_gauge_comm_err,
        q8_nonabelian_comm_frob_sq,
        q8_entanglement_svn_coupled,
        q8_entanglement_svn_decoupled,
    }
}

// =================================================================================================
// EXACT PARTIAL-TRACE 9x9 BIPARTITE ARRIVAL+SPIN DENSITY MATRIX & BELL OBSERVABLES
// (ZERO ANALYTIC V = 1 PLUG-IN: CONSTRUCTED DIRECTLY FROM 4 EVOLVED SPIN-SPATIAL WAVEFUNCTIONS)
// =================================================================================================

fn obs3_zx(theta: f64) -> Vec<C64> {
    // 0 -> |no-click> (+1), 1 -> |up>, 2 -> |down>: cos(theta) sigma_z + sin(theta) sigma_x
    let mut m = vec![C64::ZERO; 9];
    m[0] = C64::ONE;
    m[4] = C64::new(theta.cos(), 0.0);
    m[5] = C64::new(theta.sin(), 0.0);
    m[7] = C64::new(theta.sin(), 0.0);
    m[8] = C64::new(-theta.cos(), 0.0);
    m
}

fn obs3_xy(phi: f64) -> Vec<C64> {
    // Equatorial pure-coherence plane: cos(phi) sigma_x + sin(phi) sigma_y
    let mut m = vec![C64::ZERO; 9];
    m[0] = C64::ONE;
    m[5] = C64::new(phi.cos(), -phi.sin());
    m[7] = C64::new(phi.cos(), phi.sin());
    m
}

fn click_proj_a_c(x: f64) -> Vec<C64> {
    let inv = 1.0 / (1.0 + x * x);
    let mut m = vec![C64::ZERO; 9];
    m[4] = C64::new(x * x * inv, 0.0);
    m[5] = C64::new(x * inv, 0.0);
    m[7] = C64::new(x * inv, 0.0);
    m[8] = C64::new(inv, 0.0);
    m
}

fn click_proj_b_c(y: f64) -> Vec<C64> {
    let inv = 1.0 / (1.0 + y * y);
    let mut m = vec![C64::ZERO; 9];
    m[4] = C64::new(inv, 0.0);
    m[5] = C64::new(y * inv, 0.0);
    m[7] = C64::new(y * inv, 0.0);
    m[8] = C64::new(y * y * inv, 0.0);
    m
}

struct PartialTraceBellEval {
    p_a_up: f64,
    p_a_dn: f64,
    p_b_up: f64,
    p_b_dn: f64,
    eta_avg: f64,
    v_dyn: f64,
    v_coh_sq: f64,
    s_chsh_zx: f64,
    s_chsh_xy: f64,
    j_eberhard_r025: f64,
    j_eberhard_r005: f64,
    p22_eberhard_r025: f64,
    rho_trace_err: f64,
    rho_herm_err: f64,
    rho_min_eig: f64,
    no_signaling_err: f64,
}

fn partial_trace_rho9(
    p_a_up: f64,
    p_a_dn: f64,
    c_a: C64,
    p_b_up: f64,
    p_b_dn: f64,
    c_b: C64,
    r_param: f64,
) -> Vec<C64> {
    // Exact partial trace over ALL spatial and internal relative coordinates of
    // |Psi_AB(t)> = (|psi_{A,up}>|up>_A |psi_{B,dn}>|dn>_B - r |psi_{A,dn}>|dn>_A |psi_{B,up}>|up>_B) / sqrt(1 + r^2)
    // Basis: {0=|no-click>, 1=|up>, 2=|down>}_A x {0, 1, 2}_B, idx = 3 * a + b.
    let q_a_up = (1.0 - p_a_up).max(0.0);
    let q_a_dn = (1.0 - p_a_dn).max(0.0);
    let q_b_up = (1.0 - p_b_up).max(0.0);
    let q_b_dn = (1.0 - p_b_dn).max(0.0);
    let r2 = r_param * r_param;
    let inv = 1.0 / (1.0 + r2);
    let mut rho = vec![C64::ZERO; 81];
    rho[0 * 9 + 0] = C64::new((q_a_up * q_b_dn + r2 * q_a_dn * q_b_up) * inv, 0.0);
    rho[1 * 9 + 1] = C64::new(r2 * q_a_dn * p_b_up * inv, 0.0);
    rho[2 * 9 + 2] = C64::new(q_a_up * p_b_dn * inv, 0.0);
    rho[3 * 9 + 3] = C64::new(p_a_up * q_b_dn * inv, 0.0);
    rho[6 * 9 + 6] = C64::new(r2 * p_a_dn * q_b_up * inv, 0.0);
    rho[5 * 9 + 5] = C64::new(p_a_up * p_b_dn * inv, 0.0);
    rho[7 * 9 + 7] = C64::new(r2 * p_a_dn * p_b_up * inv, 0.0);
    let coh = c_a.mul(c_b).scale(-r_param * inv);
    rho[5 * 9 + 7] = coh;
    rho[7 * 9 + 5] = coh.conj();
    rho
}

fn eval_dynamical_bipartite_bell(
    psi_a_up: &[C64],
    psi_a_dn: &[C64],
    det_a: &[usize],
    psi_b_up: &[C64],
    psi_b_dn: &[C64],
    det_b: &[usize],
) -> PartialTraceBellEval {
    // Compute all partial-trace overlaps DIRECTLY from the 4 dynamically evolved wavefunctions
    let mut p_a_up = 0.0_f64;
    let mut p_a_dn = 0.0_f64;
    let mut c_a = C64::ZERO;
    for &idx in det_a {
        p_a_up += psi_a_up[idx].norm_sq();
        p_a_dn += psi_a_dn[idx].norm_sq();
        c_a = c_a.add(psi_a_dn[idx].conj().mul(psi_a_up[idx]));
    }
    let mut p_b_up = 0.0_f64;
    let mut p_b_dn = 0.0_f64;
    let mut c_b = C64::ZERO;
    for &idx in det_b {
        p_b_up += psi_b_up[idx].norm_sq();
        p_b_dn += psi_b_dn[idx].norm_sq();
        c_b = c_b.add(psi_b_up[idx].conj().mul(psi_b_dn[idx]));
    }

    let eta_avg = 0.25 * (p_a_up + p_a_dn + p_b_up + p_b_dn);
    let denom_a = p_a_up + p_a_dn;
    let v_dyn = if denom_a > 1e-15 {
        2.0 * c_a.abs() / denom_a
    } else {
        0.0
    };
    let prod_ab = (p_a_up * p_a_dn * p_b_up * p_b_dn).sqrt();
    let v_coh_sq = if prod_ab > 1e-15 {
        c_a.mul(c_b).abs() / prod_ab
    } else {
        0.0
    };

    let rho_singlet = partial_trace_rho9(p_a_up, p_a_dn, c_a, p_b_up, p_b_dn, c_b, 1.0);
    let tr = trace_c(&rho_singlet, 9);
    let rho_trace_err = (tr.re - 1.0).abs() + tr.im.abs();
    let eig = hermitian_eigh(&rho_singlet, 9);
    let rho_herm_err = eig.herm_err;
    let rho_min_eig = eig.evals[0];

    let mut id3 = vec![C64::ZERO; 9];
    id3[0] = C64::ONE;
    id3[4] = C64::ONE;
    id3[8] = C64::ONE;

    let exp_val = |rho: &[C64], a: &[C64], b: &[C64]| -> f64 {
        let ab = kron_c(a, 3, b, 3);
        trace_c(&mat_mul_c(&ab, rho, 9), 9).re
    };

    // Z-X plane CHSH
    let az0 = obs3_zx(0.0);
    let az1 = obs3_zx(PI / 2.0);
    let bz0 = obs3_zx(5.0 * PI / 4.0);
    let bz1 = obs3_zx(3.0 * PI / 4.0);
    let s_chsh_zx = exp_val(&rho_singlet, &az0, &bz0)
        + exp_val(&rho_singlet, &az0, &bz1)
        + exp_val(&rho_singlet, &az1, &bz0)
        - exp_val(&rho_singlet, &az1, &bz1);

    // X-Y equatorial plane CHSH (pure transverse phase-coherence plane)
    let ax0 = obs3_xy(0.0);
    let ax1 = obs3_xy(PI / 2.0);
    let bx0 = obs3_xy(5.0 * PI / 4.0);
    let bx1 = obs3_xy(3.0 * PI / 4.0);
    let s_chsh_xy = exp_val(&rho_singlet, &ax0, &bx0)
        + exp_val(&rho_singlet, &ax0, &bx1)
        + exp_val(&rho_singlet, &ax1, &bx0)
        - exp_val(&rho_singlet, &ax1, &bx1);

    // Exact no-signaling check across Bob settings (Z-X and X-Y)
    let m_id = exp_val(&rho_singlet, &az0, &id3);
    let mut no_signaling_err = 0.0_f64;
    for ang in [0.0_f64, 0.7, 3.0 * PI / 4.0, 5.0 * PI / 4.0] {
        for b_obs in [obs3_zx(ang), obs3_xy(ang)] {
            let mut bp = vec![C64::ZERO; 9];
            let mut bm = vec![C64::ZERO; 9];
            for k in 0..9 {
                bp[k] = id3[k].add(b_obs[k]).scale(0.5);
                bm[k] = id3[k].sub(b_obs[k]).scale(0.5);
            }
            let m_sum = exp_val(&rho_singlet, &az0, &bp) + exp_val(&rho_singlet, &az0, &bm);
            no_signaling_err = no_signaling_err.max((m_sum - m_id).abs());
        }
    }

    // Exact Eberhard evaluation from partial-trace density matrix rho_det(r)
    let eval_eb = |r_param: f64| -> (f64, f64) {
        let rho_eb = partial_trace_rho9(p_a_up, p_a_dn, c_a, p_b_up, p_b_dn, c_b, r_param);
        let u = r_param.sqrt();
        let ma1 = click_proj_a_c(0.0);
        let ma2 = click_proj_a_c(u);
        let mb1 = click_proj_b_c(0.0);
        let mb2 = click_proj_b_c(u);
        let p11 = exp_val(&rho_eb, &ma1, &mb1);
        let p12 = exp_val(&rho_eb, &ma1, &mb2);
        let p21 = exp_val(&rho_eb, &ma2, &mb1);
        let p22 = exp_val(&rho_eb, &ma2, &mb2);
        let pa1 = exp_val(&rho_eb, &ma1, &id3);
        let pb1 = exp_val(&rho_eb, &id3, &mb1);
        (p11 + p12 + p21 - p22 - pa1 - pb1, p22)
    };
    let (j_eberhard_r025, p22_eberhard_r025) = eval_eb(0.25);
    let (j_eberhard_r005, _) = eval_eb(0.05);

    PartialTraceBellEval {
        p_a_up,
        p_a_dn,
        p_b_up,
        p_b_dn,
        eta_avg,
        v_dyn,
        v_coh_sq,
        s_chsh_zx,
        s_chsh_xy,
        j_eberhard_r025,
        j_eberhard_r005,
        p22_eberhard_r025,
        rho_trace_err,
        rho_herm_err,
        rho_min_eig,
        no_signaling_err,
    }
}

// =================================================================================================
// PART 2: DYNAMICAL ENTANGLED BIPARTITE SPIN-BEARING TWO-MESON TRANSPORT (L = 13, q_bg = 0)
// =================================================================================================

fn build_1d_meson_hamiltonian(l: usize, j_hop: f64, g_sq_eff: f64) -> Vec<C64> {
    let dim = l * l;
    let mut h = vec![C64::ZERO; dim * dim];
    for xq in 0..l {
        for xa in 0..l {
            let row = xq * l + xa;
            let dist = xq.abs_diff(xa) as f64;
            h[row * dim + row] = C64::new(0.5 * g_sq_eff * dist, 0.0);
            if xq + 1 < l {
                let col = (xq + 1) * l + xa;
                h[row * dim + col] = C64::new(-j_hop, 0.0);
                h[col * dim + row] = C64::new(-j_hop, 0.0);
            }
            if xa + 1 < l {
                let col = xq * l + (xa + 1);
                h[row * dim + col] = C64::new(-j_hop, 0.0);
                h[col * dim + row] = C64::new(-j_hop, 0.0);
            }
        }
    }
    h
}

fn build_1d_meson_packet(l: usize, x_center: f64, x_lo: usize, x_hi: usize, k_cm: f64) -> Vec<C64> {
    let mut psi = vec![C64::ZERO; l * l];
    let mut norm_sq = 0.0_f64;
    for x in x_lo..=x_hi {
        let dx = (x as f64) - x_center;
        let env = (-0.5 * dx * dx / (1.35 * 1.35)).exp();
        let amp = C64::exp_i(k_cm * (x as f64)).scale(env);
        psi[x * l + x] = amp;
        norm_sq += amp.norm_sq();
    }
    let inv = 1.0 / norm_sq.sqrt();
    for z in &mut psi {
        *z = z.scale(inv);
    }
    psi
}

struct SpinTransportRow {
    g_sq: f64,
    delta_spin: f64,
    t_pred: f64,
    p_a_up: f64,
    p_a_dn: f64,
    eta_avg: f64,
    mirror_sym_err: f64,
    v_dyn: f64,
    v_coh_sq: f64,
    s_chsh_zx: f64,
    s_chsh_xy: f64,
    j_eberhard_r025: f64,
    j_eberhard_r005: f64,
    p22_eberhard_r025: f64,
    rho_trace_err: f64,
    rho_herm_err: f64,
    rho_min_eig: f64,
    no_signaling_err: f64,
}

struct Part2Result {
    chain_l: usize,
    arm_space_dim: usize,
    arm_spin_space_dim: usize,
    q_bg_all_zero: Vec<i32>,
    initial_dst_prob_a: f64,
    initial_dst_prob_b: f64,
    zero_dephasing_sweep: Vec<SpinTransportRow>,
    dephasing_sweep_g40: Vec<SpinTransportRow>,
    dephasing_sweep_g20: Vec<SpinTransportRow>,
}

fn eval_1d_spin_point(
    l: usize,
    j_hop: f64,
    g_sq: f64,
    delta_spin: f64,
    psi0_a: &[C64],
    psi0_b: &[C64],
    det_a: &[usize],
    det_b: &[usize],
) -> SpinTransportRow {
    let dim = l * l;
    let t_pred = if g_sq == 0.0 {
        6.5 / (2.0 * j_hop)
    } else {
        // Exact parameter-free analytic group velocity from 3-state 1D bound-meson dispersion:
        // v_exact = 4 J^2 / sqrt((g^2 / 2)^2 + 16 J^2)
        6.5 * ((0.5 * g_sq).powi(2) + 16.0 * j_hop * j_hop).sqrt() / (4.0 * j_hop * j_hop)
    };
    let g_up = g_sq + 2.0 * delta_spin;
    let g_dn = g_sq - 2.0 * delta_spin;
    let h_up = build_1d_meson_hamiltonian(l, j_hop, g_up);
    let eig_up = hermitian_eigh(&h_up, dim);
    let psi_a_up = evolve_exact(&eig_up, psi0_a, t_pred);
    let psi_b_up = evolve_exact(&eig_up, psi0_b, t_pred);

    let (psi_a_dn, psi_b_dn) = if delta_spin.abs() < 1e-15 {
        (psi_a_up.clone(), psi_b_up.clone())
    } else {
        let h_dn = build_1d_meson_hamiltonian(l, j_hop, g_dn);
        let eig_dn = hermitian_eigh(&h_dn, dim);
        (
            evolve_exact(&eig_dn, psi0_a, t_pred),
            evolve_exact(&eig_dn, psi0_b, t_pred),
        )
    };

    let ev = eval_dynamical_bipartite_bell(&psi_a_up, &psi_a_dn, det_a, &psi_b_up, &psi_b_dn, det_b);
    let mirror_sym_err = (ev.p_a_up - ev.p_b_up)
        .abs()
        .max((ev.p_a_dn - ev.p_b_dn).abs());

    SpinTransportRow {
        g_sq,
        delta_spin,
        t_pred,
        p_a_up: ev.p_a_up,
        p_a_dn: ev.p_a_dn,
        eta_avg: ev.eta_avg,
        mirror_sym_err,
        v_dyn: ev.v_dyn,
        v_coh_sq: ev.v_coh_sq,
        s_chsh_zx: ev.s_chsh_zx,
        s_chsh_xy: ev.s_chsh_xy,
        j_eberhard_r025: ev.j_eberhard_r025,
        j_eberhard_r005: ev.j_eberhard_r005,
        p22_eberhard_r025: ev.p22_eberhard_r025,
        rho_trace_err: ev.rho_trace_err,
        rho_herm_err: ev.rho_herm_err,
        rho_min_eig: ev.rho_min_eig,
        no_signaling_err: ev.no_signaling_err,
    }
}

fn run_part2(smoke: bool) -> Part2Result {
    let l = 13usize;
    let j_hop = 1.0_f64;
    // Arm A: left source x in {1..5} (center 3.0), K_A = +pi/2 -> moves RIGHT to W_A = {7..12}
    // Arm B: exact mirror right source x in {7..11} (center 9.0), K_B = -pi/2 -> moves LEFT to W_B = {0..5}
    let psi0_a = build_1d_meson_packet(l, 3.0, 1, 5, 0.5 * PI);
    let psi0_b = build_1d_meson_packet(l, 9.0, 7, 11, -0.5 * PI);

    let mut det_a = Vec::new();
    let mut det_b = Vec::new();
    for xq in 7usize..=12 {
        for xa in 7usize..=12 {
            if xq.abs_diff(xa) <= 1 {
                det_a.push(xq * l + xa);
            }
        }
    }
    for xq in 0usize..=5 {
        for xa in 0usize..=5 {
            if xq.abs_diff(xa) <= 1 {
                det_b.push(xq * l + xa);
            }
        }
    }
    let initial_dst_prob_a: f64 = det_a.iter().map(|&i| psi0_a[i].norm_sq()).sum();
    let initial_dst_prob_b: f64 = det_b.iter().map(|&i| psi0_b[i].norm_sq()).sum();

    let g_grid: Vec<f64> = if smoke {
        vec![0.0, 20.0, 40.0]
    } else {
        vec![0.0, 10.0, 20.0, 40.0]
    };
    let mut zero_dephasing_sweep = Vec::new();
    for &g_sq in &g_grid {
        zero_dephasing_sweep.push(eval_1d_spin_point(
            l, j_hop, g_sq, 0.0, &psi0_a, &psi0_b, &det_a, &det_b,
        ));
    }

    let delta_grid: Vec<f64> = if smoke {
        vec![0.0, 1.0, 4.0]
    } else {
        vec![0.0, 0.25, 0.5, 1.0, 2.0, 4.0]
    };
    let mut dephasing_sweep_g40 = Vec::new();
    for &d in &delta_grid {
        dephasing_sweep_g40.push(eval_1d_spin_point(
            l, j_hop, 40.0, d, &psi0_a, &psi0_b, &det_a, &det_b,
        ));
    }

    let delta_grid_20: Vec<f64> = if smoke {
        vec![0.0, 2.0]
    } else {
        vec![0.0, 0.25, 0.5, 1.0, 2.0, 4.0]
    };
    let mut dephasing_sweep_g20 = Vec::new();
    for &d in &delta_grid_20 {
        dephasing_sweep_g20.push(eval_1d_spin_point(
            l, j_hop, 20.0, d, &psi0_a, &psi0_b, &det_a, &det_b,
        ));
    }

    Part2Result {
        chain_l: l,
        arm_space_dim: l * l,
        arm_spin_space_dim: 2 * l * l,
        q_bg_all_zero: vec![0i32; l],
        initial_dst_prob_a,
        initial_dst_prob_b,
        zero_dephasing_sweep,
        dephasing_sweep_g40,
        dephasing_sweep_g20,
    }
}

// =================================================================================================
// PART 3: GENUINE OPEN-PLANE 2D WALL-FREE COLLIMATED MESON BELL TRANSPORT & 4 NEGATIVE CONTROLS
// =================================================================================================

// Exact 5-relative-state dynamical-link open-plane 2D lattice (L_x = 15, L_y = 23, dim = 1725):
// Site index site = y * L_x + x (x in 0..L_x, y in 0..L_y).
// Local 5 states per site (idx = site * 5 + rel):
//   rel = 0: contact meson C(x, y) = |(x, y), (x, y)> (0 excited links, E = 0)
//   rel = 1: H+(x, y) = |(x+1, y), (x, y)> on horizontal bond (x,y)-(x+1,y) (E = g^2/2)
//   rel = 2: H-(x, y) = |(x, y), (x+1, y)> on horizontal bond (x,y)-(x+1,y) (E = g^2/2)
//   rel = 3: V+(x, y) = |(x, y+1), (x, y)> on vertical bond (x,y)-(x,y+1) (E = g^2/2)
//   rel = 4: V-(x, y) = |(x, y), (x, y+1)> on vertical bond (x,y)-(x,y+1) (E = g^2/2)
// Open boundary conditions (ZERO wrap, ZERO waveguides, ZERO walls near the beam!)
struct Open2DMeson5 {
    lx: usize,
    ly: usize,
    dim: usize,
}

impl Open2DMeson5 {
    fn new(lx: usize, ly: usize) -> Self {
        Self {
            lx,
            ly,
            dim: lx * ly * 5,
        }
    }

    #[inline]
    fn idx(&self, x: usize, y: usize, rel: usize) -> usize {
        (y * self.lx + x) * 5 + rel
    }

    fn build_csr(&self, j_hop: f64, g_sq: f64) -> SparseRealCsr {
        let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::with_capacity(9); self.dim];
        let e1 = 0.5 * g_sq;
        for y in 0..self.ly {
            for x in 0..self.lx {
                let c0 = self.idx(x, y, 0);
                rows[c0].push((c0, 0.0));
                for rel in 1..5 {
                    let s = self.idx(x, y, rel);
                    rows[s].push((s, e1));
                }
                if x + 1 < self.lx {
                    let c_right = self.idx(x + 1, y, 0);
                    let hp = self.idx(x, y, 1);
                    let hm = self.idx(x, y, 2);
                    // H+(x,y) connects to C(x,y) and C(x+1,y) with amplitude -J
                    rows[c0].push((hp, -j_hop));
                    rows[hp].push((c0, -j_hop));
                    rows[c_right].push((hp, -j_hop));
                    rows[hp].push((c_right, -j_hop));
                    // H-(x,y) connects to C(x,y) and C(x+1,y) with amplitude -J
                    rows[c0].push((hm, -j_hop));
                    rows[hm].push((c0, -j_hop));
                    rows[c_right].push((hm, -j_hop));
                    rows[hm].push((c_right, -j_hop));
                }
                if y + 1 < self.ly {
                    let c_up = self.idx(x, y + 1, 0);
                    let vp = self.idx(x, y, 3);
                    let vm = self.idx(x, y, 4);
                    // V+(x,y) connects to C(x,y) and C(x,y+1) with amplitude -J
                    rows[c0].push((vp, -j_hop));
                    rows[vp].push((c0, -j_hop));
                    rows[c_up].push((vp, -j_hop));
                    rows[vp].push((c_up, -j_hop));
                    // V-(x,y) connects to C(x,y) and C(x,y+1) with amplitude -J
                    rows[c0].push((vm, -j_hop));
                    rows[vm].push((c0, -j_hop));
                    rows[c_up].push((vm, -j_hop));
                    rows[vm].push((c_up, -j_hop));
                }
            }
        }
        SparseRealCsr::from_rows(&rows)
    }

    fn build_packet(
        &self,
        j_hop: f64,
        g_sq: f64,
        x0: f64,
        y0: f64,
        sigma_x: f64,
        sigma_y: f64,
        kx: f64,
        ky: f64,
        x_lo: usize,
        x_hi: usize,
        y_lo: usize,
        y_hi: usize,
    ) -> Vec<C64> {
        let mut psi = vec![C64::ZERO; self.dim];
        for y in y_lo..=y_hi {
            for x in x_lo..=x_hi {
                let dx = (x as f64) - x0;
                let dy = (y as f64) - y0;
                // Amplitude uses -0.25 so probability |psi|^2 ~ exp(-0.5 * dy^2 / sigma_y^2)
                // has exact initial probability RMS width sigma_RMS(0) = sigma_y.
                let env = (-0.25 * dx * dx / (sigma_x * sigma_x)
                    - 0.25 * dy * dy / (sigma_y * sigma_y))
                    .exp();
                let amp = C64::exp_i(kx * (x as f64) + ky * (y as f64)).scale(env);
                psi[self.idx(x, y, 0)] = amp;
            }
        }
        // For confining g^2 > 0, dress the local source packet into the exact 5-state bound-meson
        // eigenband: a_bond(u, v) = (J / R) * (a_C(u) + a_C(v)) inside the source box (zero leakage
        // into the detector window since source x <= 5 and det x >= 8, or mirror x >= 9 and det x <= 6).
        if g_sq > 0.0 {
            let cx = 2.0 * j_hop * (0.5 * kx).cos();
            let cy = 2.0 * j_hop * (0.5 * ky).cos();
            let c2 = 2.0 * cx * cx + 2.0 * cy * cy;
            let delta = 0.5 * g_sq;
            let r_eig = 0.5 * (delta + (delta * delta + 4.0 * c2).sqrt());
            let coeff = j_hop / r_eig;
            for y in y_lo..=y_hi {
                for x in x_lo..=x_hi {
                    if x + 1 <= x_hi {
                        let b_amp = psi[self.idx(x, y, 0)]
                            .add(psi[self.idx(x + 1, y, 0)])
                            .scale(coeff);
                        psi[self.idx(x, y, 1)] = b_amp;
                        psi[self.idx(x, y, 2)] = b_amp;
                    }
                    if y + 1 <= y_hi {
                        let b_amp = psi[self.idx(x, y, 0)]
                            .add(psi[self.idx(x, y + 1, 0)])
                            .scale(coeff);
                        psi[self.idx(x, y, 3)] = b_amp;
                        psi[self.idx(x, y, 4)] = b_amp;
                    }
                }
            }
        }
        let norm_sq: f64 = psi.iter().map(|z| z.norm_sq()).sum();
        let inv = 1.0 / norm_sq.sqrt();
        for z in &mut psi {
            *z = z.scale(inv);
        }
        psi
    }

    fn det_indices(&self, x_lo: usize, x_hi: usize, y_lo: usize, y_hi: usize) -> Vec<usize> {
        // Include contact states C(x,y) and bond states whose endpoints BOTH lie inside [x_lo..=x_hi] x [y_lo..=y_hi]
        let mut out = Vec::new();
        for y in y_lo..=y_hi {
            for x in x_lo..=x_hi {
                out.push(self.idx(x, y, 0));
                if x < x_hi {
                    out.push(self.idx(x, y, 1));
                    out.push(self.idx(x, y, 2));
                }
                if y < y_hi {
                    out.push(self.idx(x, y, 3));
                    out.push(self.idx(x, y, 4));
                }
            }
        }
        out
    }

    fn transverse_metrics(&self, psi: &[C64], y0: f64) -> (f64, f64, f64) {
        // Returns (edge_leakage_y0_ylast, sigma_y_rms, p_contact_r0)
        let mut edge_leak = 0.0_f64;
        let mut mean_y = 0.0_f64;
        let mut mean_y2 = 0.0_f64;
        let mut p_contact = 0.0_f64;
        for y in 0..self.ly {
            for x in 0..self.lx {
                let p0 = psi[self.idx(x, y, 0)].norm_sq();
                let ph = psi[self.idx(x, y, 1)].norm_sq() + psi[self.idx(x, y, 2)].norm_sq();
                let pv = psi[self.idx(x, y, 3)].norm_sq() + psi[self.idx(x, y, 4)].norm_sq();
                p_contact += p0;
                let y_f = y as f64;
                let p_site = p0 + ph;
                mean_y += p_site * y_f;
                mean_y2 += p_site * y_f * y_f;
                if y == 0 || y == self.ly - 1 {
                    edge_leak += p_site;
                }
                if y + 1 < self.ly {
                    let y_mid = y_f + 0.5;
                    mean_y += pv * y_mid;
                    mean_y2 += pv * y_mid * y_mid;
                    if y == 0 || y + 1 == self.ly - 1 {
                        edge_leak += 0.5 * pv;
                    }
                }
            }
        }
        let var_y = (mean_y2 - 2.0 * y0 * mean_y + y0 * y0).max(0.0);
        (edge_leak, var_y.sqrt(), p_contact)
    }
}

struct Dimer2DCheckRow {
    g_sq: f64,
    delta_bind_exact: f64,
    j_eff_schur: f64,
    p_bound_pi2_pi2: f64,
    p_bound_lower_32: f64,
    p_bound_pi2_0: f64,
    p_bound_lower_48: f64,
}

struct Unrestricted2DBindRow {
    g_sq: f64,
    t_eval: f64,
    p_bound_r_le1: f64,
    p_contact_r0: f64,
    p_dissoc_r_ge2: f64,
}

struct Open2DBeamRow {
    label: String,
    g_sq: f64,
    delta_spin: f64,
    sigma_y0: f64,
    sigma_y_init: f64,
    kx: f64,
    fresnel_number: f64,
    t_pred: f64,
    eta_open2d: f64,
    v_dyn: f64,
    s_chsh_zx: f64,
    s_chsh_xy: f64,
    j_eberhard_r025: f64,
    edge_leakage_y: f64,
    sigma_y_measured: f64,
    sigma_y_fresnel_pred: f64,
    p_contact_r0: f64,
    norm_err: f64,
    reversal_err: f64,
}

struct Open2DSingleQuarkRow {
    g_sq: f64,
    t_eval: f64,
    eta_dst: f64,
    prob_src: f64,
    s_chsh_zx: f64,
    j_eberhard_r025: f64,
}

struct Part3Result {
    open2d_lx: usize,
    open2d_ly: usize,
    open2d_dim: usize,
    open2d_herm_err: f64,
    open2d_initial_dst_prob: f64,
    unrestricted_2d_side: usize,
    unrestricted_2d_dim: usize,
    dimer_2d_checks: Vec<Dimer2DCheckRow>,
    unrestricted_2d_binding_checks: Vec<Unrestricted2DBindRow>,
    open2d_collimated_sweep: Vec<Open2DBeamRow>,
    open2d_negative_controls: Vec<Open2DBeamRow>,
    open2d_single_quark_controls: Vec<Open2DSingleQuarkRow>,
}

fn run_unrestricted_7x7_check(g_sq: f64, j_hop: f64) -> Unrestricted2DBindRow {
    // Full unrestricted 2-body 7x7 open 2D lattice (dim = 49 * 49 = 2401, ALL |r| = 0..12 allowed!)
    let side = 7usize;
    let ns = side * side;
    let dim = ns * ns;
    let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::with_capacity(9); dim];
    for yq in 0..side {
        for xq in 0..side {
            let vq = yq * side + xq;
            for ya in 0..side {
                for xa in 0..side {
                    let va = ya * side + xa;
                    let r = vq * ns + va;
                    let dist = (xq.abs_diff(xa) + yq.abs_diff(ya)) as f64;
                    rows[r].push((r, 0.5 * g_sq * dist));
                    // Hop q
                    if xq + 1 < side {
                        rows[r].push(((yq * side + xq + 1) * ns + va, -j_hop));
                    }
                    if xq > 0 {
                        rows[r].push(((yq * side + xq - 1) * ns + va, -j_hop));
                    }
                    if yq + 1 < side {
                        rows[r].push((((yq + 1) * side + xq) * ns + va, -j_hop));
                    }
                    if yq > 0 {
                        rows[r].push((((yq - 1) * side + xq) * ns + va, -j_hop));
                    }
                    // Hop qbar
                    if xa + 1 < side {
                        rows[r].push((vq * ns + (ya * side + xa + 1), -j_hop));
                    }
                    if xa > 0 {
                        rows[r].push((vq * ns + (ya * side + xa - 1), -j_hop));
                    }
                    if ya + 1 < side {
                        rows[r].push((vq * ns + ((ya + 1) * side + xa), -j_hop));
                    }
                    if ya > 0 {
                        rows[r].push((vq * ns + ((ya - 1) * side + xa), -j_hop));
                    }
                }
            }
        }
    }
    let csr = SparseRealCsr::from_rows(&rows);
    let mut psi0 = vec![C64::ZERO; dim];
    let center = 3 * side + 3;
    psi0[center * ns + center] = C64::ONE;
    let t_eval = if g_sq == 0.0 {
        2.5
    } else {
        0.5 * g_sq / (j_hop * j_hop)
    };
    let e_min = -8.0 * j_hop;
    let e_max = 6.0 * g_sq + 8.0 * j_hop;
    let psi_t = chebyshev_evolve_csr(&csr, &psi0, t_eval, e_min, e_max);
    let mut p_bound_r_le1 = 0.0_f64;
    let mut p_contact_r0 = 0.0_f64;
    let mut p_dissoc_r_ge2 = 0.0_f64;
    for yq in 0..side {
        for xq in 0..side {
            let vq = yq * side + xq;
            for ya in 0..side {
                for xa in 0..side {
                    let va = ya * side + xa;
                    let d = xq.abs_diff(xa) + yq.abs_diff(ya);
                    let p = psi_t[vq * ns + va].norm_sq();
                    if d == 0 {
                        p_contact_r0 += p;
                        p_bound_r_le1 += p;
                    } else if d == 1 {
                        p_bound_r_le1 += p;
                    } else {
                        p_dissoc_r_ge2 += p;
                    }
                }
            }
        }
    }
    Unrestricted2DBindRow {
        g_sq,
        t_eval,
        p_bound_r_le1,
        p_contact_r0,
        p_dissoc_r_ge2,
    }
}

fn eval_open2d_case(
    grid: &Open2DMeson5,
    label: &str,
    j_hop: f64,
    g_sq: f64,
    delta_spin: f64,
    sigma_x: f64,
    sigma_y0: f64,
    kx: f64,
    delta_x: f64,
    x0_a: f64,
    x0_b: f64,
    y0: f64,
    det_a: &[usize],
    det_b: &[usize],
) -> Open2DBeamRow {
    let (t_pred, j_eff_exact) = if g_sq == 0.0 {
        // Nominal free-band transit time t_pred = delta_x / (2 J) = 4.0 (note the 5-state
        // Open2DMeson5 ground band itself has exact g^2 = 0 group velocity J / sqrt(3) at K = (pi/2, 0)).
        (delta_x / (2.0 * j_hop), j_hop)
    } else {
        // Exact parameter-free analytic group velocity and transverse curvature from the 5-state
        // 2D bound-meson dispersion lambda_0(K_x, K_y) at K = (pi/2, 0):
        // v_exact = 2 * J_eff_exact = 4 J^2 / sqrt((g^2 / 2)^2 + 48 J^2)
        let denom = ((0.5 * g_sq).powi(2) + 48.0 * j_hop * j_hop).sqrt();
        let j_ex = 2.0 * j_hop * j_hop / denom;
        (delta_x / (2.0 * j_ex), j_ex)
    };
    let fresnel_number = (sigma_y0 * sigma_y0) / (j_eff_exact * t_pred);
    let sigma_y_fresnel_pred =
        (sigma_y0 * sigma_y0 + (j_eff_exact * t_pred / sigma_y0).powi(2)).sqrt();

    let psi0_a = grid.build_packet(
        j_hop,
        g_sq,
        x0_a,
        y0,
        sigma_x,
        sigma_y0,
        kx,
        0.0,
        1,
        5,
        1,
        grid.ly - 2,
    );
    let psi0_b = grid.build_packet(
        j_hop,
        g_sq,
        x0_b,
        y0,
        sigma_x,
        sigma_y0,
        -kx,
        0.0,
        grid.lx - 6,
        grid.lx - 2,
        1,
        grid.ly - 2,
    );

    let g_up = g_sq + 2.0 * delta_spin;
    let g_dn = g_sq - 2.0 * delta_spin;
    let csr_up = grid.build_csr(j_hop, g_up);
    let e_min_up = -4.0 * j_hop;
    let e_max_up = 0.5 * g_up.max(0.0) + 4.0 * j_hop;
    let psi_a_up = chebyshev_evolve_csr(&csr_up, &psi0_a, t_pred, e_min_up, e_max_up);
    let psi_b_up = chebyshev_evolve_csr(&csr_up, &psi0_b, t_pred, e_min_up, e_max_up);

    let (psi_a_dn, psi_b_dn) = if delta_spin.abs() < 1e-15 {
        (psi_a_up.clone(), psi_b_up.clone())
    } else {
        let csr_dn = grid.build_csr(j_hop, g_dn);
        let e_min_dn = -4.0 * j_hop;
        let e_max_dn = 0.5 * g_dn.max(0.0) + 4.0 * j_hop;
        (
            chebyshev_evolve_csr(&csr_dn, &psi0_a, t_pred, e_min_dn, e_max_dn),
            chebyshev_evolve_csr(&csr_dn, &psi0_b, t_pred, e_min_dn, e_max_dn),
        )
    };

    let norm_sq: f64 = psi_a_up.iter().map(|z| z.norm_sq()).sum();
    let norm_err = (norm_sq - 1.0).abs();
    let psi_back = chebyshev_evolve_csr(&csr_up, &psi_a_up, -t_pred, e_min_up, e_max_up);
    let reversal_err = psi_back
        .iter()
        .zip(psi0_a.iter())
        .map(|(a, b)| a.sub(*b).abs())
        .fold(0.0_f64, f64::max);

    let (_, sigma_y_init, _) = grid.transverse_metrics(&psi0_a, y0);
    let (edge_leakage_y, sigma_y_measured, p_contact_r0) = grid.transverse_metrics(&psi_a_up, y0);
    let bell = eval_dynamical_bipartite_bell(&psi_a_up, &psi_a_dn, det_a, &psi_b_up, &psi_b_dn, det_b);

    Open2DBeamRow {
        label: label.to_string(),
        g_sq,
        delta_spin,
        sigma_y0,
        sigma_y_init,
        kx,
        fresnel_number,
        t_pred,
        eta_open2d: bell.eta_avg,
        v_dyn: bell.v_dyn,
        s_chsh_zx: bell.s_chsh_zx,
        s_chsh_xy: bell.s_chsh_xy,
        j_eberhard_r025: bell.j_eberhard_r025,
        edge_leakage_y,
        sigma_y_measured,
        sigma_y_fresnel_pred,
        p_contact_r0,
        norm_err,
        reversal_err,
    }
}

fn eval_open2d_single_quark(
    lx: usize,
    ly: usize,
    j_hop: f64,
    g_sq: f64,
    x0: usize,
    y0: usize,
    sigma_x: f64,
    sigma_y: f64,
    delta_x: f64,
) -> Open2DSingleQuarkRow {
    let dim = lx * ly;
    let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::with_capacity(5); dim];
    for y in 0..ly {
        for x in 0..lx {
            let r = y * lx + x;
            let dist = (x.abs_diff(x0) + y.abs_diff(y0)) as f64;
            rows[r].push((r, 0.5 * g_sq * dist));
            if x + 1 < lx {
                rows[r].push((y * lx + (x + 1), -j_hop));
            }
            if x > 0 {
                rows[r].push((y * lx + (x - 1), -j_hop));
            }
            if y + 1 < ly {
                rows[r].push(((y + 1) * lx + x, -j_hop));
            }
            if y > 0 {
                rows[r].push(((y - 1) * lx + x, -j_hop));
            }
        }
    }
    let csr = SparseRealCsr::from_rows(&rows);
    let mut psi0 = vec![C64::ZERO; dim];
    let mut norm_sq = 0.0_f64;
    for y in 1..=(ly - 2) {
        for x in 1..=5 {
            let dx = (x as f64) - (x0 as f64);
            let dy = (y as f64) - (y0 as f64);
            let env = (-0.25 * dx * dx / (sigma_x * sigma_x)
                - 0.25 * dy * dy / (sigma_y * sigma_y))
                .exp();
            let amp = C64::exp_i(0.5 * PI * (x as f64)).scale(env);
            psi0[y * lx + x] = amp;
            norm_sq += amp.norm_sq();
        }
    }
    let inv = 1.0 / norm_sq.sqrt();
    for z in &mut psi0 {
        *z = z.scale(inv);
    }
    let t_eval = if g_sq == 0.0 {
        delta_x / (2.0 * j_hop)
    } else {
        delta_x * g_sq / (8.0 * j_hop * j_hop)
    };
    let e_min = -4.0 * j_hop;
    let e_max = 0.5 * g_sq * ((lx + ly) as f64) + 4.0 * j_hop;
    let psi_t = chebyshev_evolve_csr(&csr, &psi0, t_eval, e_min, e_max);
    let mut eta_dst = 0.0_f64;
    let mut prob_src = 0.0_f64;
    for y in 0..ly {
        for x in 0..lx {
            let p = psi_t[y * lx + x].norm_sq();
            if (8..=14).contains(&x) && y.abs_diff(y0) <= 5 {
                eta_dst += p;
            }
            if (1..=5).contains(&x) && y.abs_diff(y0) <= 5 {
                prob_src += p;
            }
        }
    }
    let det_idx: Vec<usize> = (0..dim)
        .filter(|&i| {
            let x = i % lx;
            let y = i / lx;
            (8..=14).contains(&x) && y.abs_diff(y0) <= 5
        })
        .collect();
    let bell = eval_dynamical_bipartite_bell(&psi_t, &psi_t, &det_idx, &psi_t, &psi_t, &det_idx);
    Open2DSingleQuarkRow {
        g_sq,
        t_eval,
        eta_dst,
        prob_src,
        s_chsh_zx: bell.s_chsh_zx,
        j_eberhard_r025: bell.j_eberhard_r025,
    }
}

fn run_part3(smoke: bool) -> Part3Result {
    let j_hop = 1.0_f64;
    // 1. Exact 5x5 2D relative-coordinate dimer checks (matching Lean Theorem 4)
    let dimer_g_grid: Vec<f64> = if smoke {
        vec![0.0, 25.0, 40.0]
    } else {
        vec![0.0, 10.0, 25.0, 40.0]
    };
    let mut dimer_2d_checks = Vec::new();
    for &g_sq in &dimer_g_grid {
        let eval_5x5 = |kx: f64, ky: f64| -> (f64, f64) {
            let cx = 2.0 * j_hop * (0.5 * kx).cos();
            let cy = 2.0 * j_hop * (0.5 * ky).cos();
            let delta = 0.5 * g_sq;
            let mut h = vec![C64::ZERO; 25];
            let couplings = [cx, cx, cy, cy];
            for (k, &ck) in couplings.iter().enumerate() {
                let s = k + 1;
                h[0 * 5 + s] = C64::new(-ck, 0.0);
                h[s * 5 + 0] = C64::new(-ck, 0.0);
                h[s * 5 + s] = C64::new(delta, 0.0);
            }
            let eig = hermitian_eigh(&h, 5);
            let gap = eig.evals[1] - eig.evals[0];
            let pb = eig.evecs[0 * 5 + 0].norm_sq();
            (gap, pb)
        };
        let (delta_bind_exact, p_bound_pi2_pi2) = eval_5x5(0.5 * PI, 0.5 * PI);
        let (_, p_bound_pi2_0) = eval_5x5(0.5 * PI, 0.0);
        let j_eff_schur = if g_sq > 0.0 {
            4.0 * j_hop * j_hop / g_sq
        } else {
            0.0
        };
        let p_bound_lower_32 = if g_sq > 0.0 {
            (1.0 - 32.0 * j_hop * j_hop / (g_sq * g_sq)).max(0.0)
        } else {
            0.5
        };
        let p_bound_lower_48 = if g_sq > 0.0 {
            (1.0 - 48.0 * j_hop * j_hop / (g_sq * g_sq)).max(0.0)
        } else {
            0.5
        };
        dimer_2d_checks.push(Dimer2DCheckRow {
            g_sq,
            delta_bind_exact,
            j_eff_schur,
            p_bound_pi2_pi2,
            p_bound_lower_32,
            p_bound_pi2_0,
            p_bound_lower_48,
        });
    }

    // 2. Exact unrestricted 7x7 2-body 2D binding vs unconfined dissociation verification
    let unr_grid: Vec<f64> = if smoke {
        vec![0.0, 25.0]
    } else {
        vec![0.0, 25.0, 40.0]
    };
    let unrestricted_2d_binding_checks: Vec<Unrestricted2DBindRow> = unr_grid
        .iter()
        .map(|&g_sq| run_unrestricted_7x7_check(g_sq, j_hop))
        .collect();

    // 3. Genuine open-plane 2D wall-free dynamical-link lattice (L_x = 15, L_y = 23, dim = 1725)
    let lx = 15usize;
    let ly = 23usize;
    let grid = Open2DMeson5::new(lx, ly);
    let csr_check = grid.build_csr(j_hop, 25.0);
    let open2d_herm_err = csr_check.herm_err();

    let x0_a = 3.0_f64;
    let x0_b = 11.0_f64;
    let y0 = 11.0_f64;
    let delta_x = 8.0_f64; // Interior launch x0_a = 3.0 (x in {1..5}, zero x=0 boundary contact) -> target x = 11.0 inside detector x in {8..14}, |y - 11| <= 5 (6 empty buffer rows on each side!)
    let sigma_x = 0.95_f64; // True initial longitudinal probability RMS width sigma_x = 0.95 inside x in {1..5}
    let sigma_y_coll = 2.05_f64; // True initial probability RMS width sigma_y0 = 2.05 => F_RMS = 2.05^2 / 4.0 = 1.050625 >= 1!

    let det_a = grid.det_indices(8, 14, 6, 16);
    let det_b = grid.det_indices(0, 6, 6, 16);
    let psi0_ref = grid.build_packet(
        j_hop,
        25.0,
        x0_a,
        y0,
        sigma_x,
        sigma_y_coll,
        0.5 * PI,
        0.0,
        1,
        5,
        1,
        ly - 2,
    );
    let open2d_initial_dst_prob: f64 = det_a.iter().map(|&i| psi0_ref[i].norm_sq()).sum();

    let mut open2d_collimated_sweep = Vec::new();
    let coll_cases: Vec<(&str, f64, f64)> = if smoke {
        vec![("collimated_g25_d0", 25.0, 0.0), ("collimated_g40_d0", 40.0, 0.0)]
    } else {
        vec![
            ("collimated_g25_d0", 25.0, 0.0),
            ("collimated_g40_d0", 40.0, 0.0),
            ("collimated_g40_dephase_d4", 40.0, 4.0),
        ]
    };
    for (label, g_sq, d_spin) in coll_cases {
        open2d_collimated_sweep.push(eval_open2d_case(
            &grid,
            label,
            j_hop,
            g_sq,
            d_spin,
            sigma_x,
            sigma_y_coll,
            0.5 * PI,
            delta_x,
            x0_a,
            x0_b,
            y0,
            &det_a,
            &det_b,
        ));
    }

    // Open-2D negative controls on the EXACT SAME 1725-dim lattice & detector window:
    //   1. Unconfined g^2 = 0 control at nominal free-band transit time t_pred = 4.0
    //   2. Narrow-aperture Fraunhofer diffraction (sigma_y0 = 0.60, F_RMS = 0.09 << 1)
    //   3. Isotropic k = (0, 0) wavepacket in open 2D
    let mut open2d_negative_controls = Vec::new();
    open2d_negative_controls.push(eval_open2d_case(
        &grid,
        "ctrl_unconfined_g0",
        j_hop,
        0.0,
        0.0,
        sigma_x,
        sigma_y_coll,
        0.5 * PI,
        delta_x,
        x0_a,
        x0_b,
        y0,
        &det_a,
        &det_b,
    ));
    open2d_negative_controls.push(eval_open2d_case(
        &grid,
        "ctrl_narrow_fraunhofer_g25",
        j_hop,
        25.0,
        0.0,
        sigma_x,
        0.60,
        0.5 * PI,
        delta_x,
        x0_a,
        x0_b,
        y0,
        &det_a,
        &det_b,
    ));
    open2d_negative_controls.push(eval_open2d_case(
        &grid,
        "ctrl_isotropic_k0_g25",
        j_hop,
        25.0,
        0.0,
        sigma_x,
        sigma_y_coll,
        0.0,
        delta_x,
        x0_a,
        x0_b,
        y0,
        &det_a,
        &det_b,
    ));

    // Negative control 4: Single colored quark on open 2D (g^2 = 0 free vs g^2 = 25 confined)
    let open2d_single_quark_controls = vec![
        eval_open2d_single_quark(lx, ly, j_hop, 0.0, 3, 11, sigma_x, sigma_y_coll, delta_x),
        eval_open2d_single_quark(lx, ly, j_hop, 25.0, 3, 11, sigma_x, sigma_y_coll, delta_x),
    ];

    Part3Result {
        open2d_lx: lx,
        open2d_ly: ly,
        open2d_dim: grid.dim,
        open2d_herm_err,
        open2d_initial_dst_prob,
        unrestricted_2d_side: 7,
        unrestricted_2d_dim: 2401,
        dimer_2d_checks,
        unrestricted_2d_binding_checks,
        open2d_collimated_sweep,
        open2d_negative_controls,
        open2d_single_quark_controls,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL CRATES, DETERMINISTIC FORMATTING)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        panic!("Non-finite f64 encountered in JSON serialization: {v}");
    }
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() < 1e-4 || v.abs() >= 1e7 {
        format!("{v:.15e}")
    } else {
        format!("{v:.15}")
    }
}

fn fmt_opt_f64(v: Option<f64>) -> String {
    match v {
        Some(x) => fmt_f64(x),
        None => "null".to_string(),
    }
}

fn fmt_i32_vec(v: &[i32]) -> String {
    let parts: Vec<String> = v.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_i128_slice(v: &[i128]) -> String {
    let parts: Vec<String> = v.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_spin_rows(rows: &[SpinTransportRow]) -> String {
    let mut s = String::new();
    s.push_str("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"delta_spin\": {}, \"t_pred\": {}, \"p_a_up\": {}, \"p_a_dn\": {}, \"eta_avg\": {}, \"mirror_sym_err\": {}, \"v_dyn\": {}, \"v_coh_sq\": {}, \"s_chsh_zx\": {}, \"s_chsh_xy\": {}, \"j_eberhard_r025\": {}, \"j_eberhard_r005\": {}, \"p22_eberhard_r025\": {}, \"rho_trace_err\": {}, \"rho_herm_err\": {}, \"rho_min_eig\": {}, \"no_signaling_err\": {}}}{comma}\n",
            fmt_f64(r.g_sq),
            fmt_f64(r.delta_spin),
            fmt_f64(r.t_pred),
            fmt_f64(r.p_a_up),
            fmt_f64(r.p_a_dn),
            fmt_f64(r.eta_avg),
            fmt_f64(r.mirror_sym_err),
            fmt_f64(r.v_dyn),
            fmt_f64(r.v_coh_sq),
            fmt_f64(r.s_chsh_zx),
            fmt_f64(r.s_chsh_xy),
            fmt_f64(r.j_eberhard_r025),
            fmt_f64(r.j_eberhard_r005),
            fmt_f64(r.p22_eberhard_r025),
            fmt_f64(r.rho_trace_err),
            fmt_f64(r.rho_herm_err),
            fmt_f64(r.rho_min_eig),
            fmt_f64(r.no_signaling_err),
        ));
    }
    s.push_str("    ]");
    s
}

fn fmt_open2d_rows(rows: &[Open2DBeamRow]) -> String {
    let mut s = String::new();
    s.push_str("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"g_sq\": {}, \"delta_spin\": {}, \"sigma_y0\": {}, \"sigma_y_init\": {}, \"kx\": {}, \"fresnel_number\": {}, \"t_pred\": {}, \"eta_open2d\": {}, \"v_dyn\": {}, \"s_chsh_zx\": {}, \"s_chsh_xy\": {}, \"j_eberhard_r025\": {}, \"edge_leakage_y\": {}, \"sigma_y_measured\": {}, \"sigma_y_fresnel_pred\": {}, \"p_contact_r0\": {}, \"norm_err\": {}, \"reversal_err\": {}}}{comma}\n",
            r.label,
            fmt_f64(r.g_sq),
            fmt_f64(r.delta_spin),
            fmt_f64(r.sigma_y0),
            fmt_f64(r.sigma_y_init),
            fmt_f64(r.kx),
            fmt_f64(r.fresnel_number),
            fmt_f64(r.t_pred),
            fmt_f64(r.eta_open2d),
            fmt_f64(r.v_dyn),
            fmt_f64(r.s_chsh_zx),
            fmt_f64(r.s_chsh_xy),
            fmt_f64(r.j_eberhard_r025),
            fmt_f64(r.edge_leakage_y),
            fmt_f64(r.sigma_y_measured),
            fmt_f64(r.sigma_y_fresnel_pred),
            fmt_f64(r.p_contact_r0),
            fmt_f64(r.norm_err),
            fmt_f64(r.reversal_err),
        ));
    }
    s.push_str("    ]");
    s
}

fn build_json(
    mode: &str,
    wall_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut s = String::with_capacity(28672);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part 1
    s.push_str("  \"part1_local_2d_plaquette_brickwork_qca\": {\n");
    s.push_str(&format!(
        "    \"zeta9_star_ring_exact\": {},\n",
        p1.zeta9_star_ring_exact
    ));
    s.push_str(&format!(
        "    \"cyc_init_amp_non_eisenstein\": {},\n",
        fmt_i128_slice(&p1.cyc_init_amp_non_eisenstein)
    ));
    s.push_str(&format!("    \"grid2x3_verts\": {},\n", p1.grid2x3_verts));
    s.push_str(&format!("    \"grid2x3_edges\": {},\n", p1.grid2x3_edges));
    s.push_str(&format!(
        "    \"grid2x3_plaquettes\": {},\n",
        p1.grid2x3_plaquettes
    ));
    s.push_str(&format!(
        "    \"grid2x3_pure_full_dim\": {},\n",
        p1.grid2x3_pure_full_dim
    ));
    s.push_str(&format!(
        "    \"grid2x3_pure_gauss_dim\": {},\n",
        p1.grid2x3_pure_gauss_dim
    ));
    s.push_str(&format!(
        "    \"grid2x3_matter_full_dim\": {},\n",
        p1.grid2x3_matter_full_dim
    ));
    s.push_str(&format!(
        "    \"grid2x3_matter_gauss_sector_dim\": {},\n",
        p1.grid2x3_matter_gauss_sector_dim
    ));
    s.push_str(&format!(
        "    \"grid2x3_pure_unitarity_err\": {},\n",
        fmt_f64(p1.grid2x3_pure_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"grid2x3_pure_exhaustive_unitarity_err\": {},\n",
        fmt_opt_f64(p1.grid2x3_pure_exhaustive_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"grid2x3_pure_all_vertex_gauss_err\": {},\n",
        fmt_f64(p1.grid2x3_pure_all_vertex_gauss_err)
    ));
    s.push_str(&format!(
        "    \"grid2x3_pure_entanglement_svn_coupled\": {},\n",
        fmt_f64(p1.grid2x3_pure_entanglement_svn_coupled)
    ));
    s.push_str(&format!(
        "    \"grid2x3_pure_entanglement_svn_decoupled\": {},\n",
        fmt_f64(p1.grid2x3_pure_entanglement_svn_decoupled)
    ));
    s.push_str(&format!(
        "    \"grid2x3_cyc_beats_tested\": {},\n",
        p1.grid2x3_cyc_beats_tested
    ));
    s.push_str(&format!(
        "    \"grid2x3_cyc_norm_preserved_exact\": {},\n",
        p1.grid2x3_cyc_norm_preserved_exact
    ));
    s.push_str(&format!(
        "    \"grid2x3_cyc_reversal_exact_zero\": {},\n",
        p1.grid2x3_cyc_reversal_exact_zero
    ));
    s.push_str(&format!(
        "    \"grid2x3_cyc_all_vertex_gauss_preserved_exact\": {},\n",
        p1.grid2x3_cyc_all_vertex_gauss_preserved_exact
    ));
    s.push_str(&format!(
        "    \"grid2x3_cyc_max_float_rev_err\": {},\n",
        fmt_f64(p1.grid2x3_cyc_max_float_rev_err)
    ));
    s.push_str(&format!("    \"grid2x4_verts\": {},\n", p1.grid2x4_verts));
    s.push_str(&format!("    \"grid2x4_edges\": {},\n", p1.grid2x4_edges));
    s.push_str(&format!(
        "    \"grid2x4_plaquettes\": {},\n",
        p1.grid2x4_plaquettes
    ));
    s.push_str(&format!(
        "    \"grid2x4_pure_gauss_dim\": {},\n",
        p1.grid2x4_pure_gauss_dim
    ));
    s.push_str(&format!(
        "    \"grid2x4_matter_full_dim\": {},\n",
        p1.grid2x4_matter_full_dim
    ));
    s.push_str(&format!(
        "    \"grid2x4_matter_gauss_sector_dim\": {},\n",
        p1.grid2x4_matter_gauss_sector_dim
    ));
    s.push_str(&format!(
        "    \"grid2x4_states_checked\": {},\n",
        p1.grid2x4_states_checked
    ));
    s.push_str(&format!(
        "    \"grid2x4_unitarity_err\": {},\n",
        fmt_f64(p1.grid2x4_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"grid2x4_all_vertex_gauss_comm_err\": {},\n",
        fmt_f64(p1.grid2x4_all_vertex_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"grid2x4_bare_hop_gauss_violation\": {},\n",
        fmt_f64(p1.grid2x4_bare_hop_gauss_violation)
    ));
    s.push_str(&format!(
        "    \"grid2x4_disjoint_plaq_comm_err\": {},\n",
        fmt_f64(p1.grid2x4_disjoint_plaq_comm_err)
    ));
    s.push_str(&format!(
        "    \"grid2x4_single_plaq_link_lightcone_err\": {},\n",
        fmt_f64(p1.grid2x4_single_plaq_link_lightcone_err)
    ));
    s.push_str(&format!(
        "    \"grid2x4_single_plaq_link_inside_cone_comm\": {},\n",
        fmt_f64(p1.grid2x4_single_plaq_link_inside_cone_comm)
    ));
    s.push_str(&format!(
        "    \"grid2x4_full_beat_link_lightcone_e6_e9_err\": {},\n",
        fmt_f64(p1.grid2x4_full_beat_link_lightcone_e6_e9_err)
    ));
    s.push_str(&format!(
        "    \"grid2x4_full_beat_link_inside_cone_e6_e7_comm\": {},\n",
        fmt_f64(p1.grid2x4_full_beat_link_inside_cone_e6_e7_comm)
    ));
    s.push_str(&format!(
        "    \"grid2x4_full_beat_matter_lightcone_err\": {},\n",
        fmt_f64(p1.grid2x4_full_beat_matter_lightcone_err)
    ));
    s.push_str(&format!(
        "    \"grid2x4_full_beat_matter_inside_cone_comm\": {},\n",
        fmt_f64(p1.grid2x4_full_beat_matter_inside_cone_comm)
    ));
    s.push_str(&format!(
        "    \"grid2x4_exhaustive_sector_lightcone_err\": {},\n",
        fmt_opt_f64(p1.grid2x4_exhaustive_sector_lightcone_err)
    ));
    s.push_str(&format!(
        "    \"grid2x4_cyc_beats_tested\": {},\n",
        p1.grid2x4_cyc_beats_tested
    ));
    s.push_str(&format!(
        "    \"grid2x4_cyc_norm_preserved_exact\": {},\n",
        p1.grid2x4_cyc_norm_preserved_exact
    ));
    s.push_str(&format!(
        "    \"grid2x4_cyc_reversal_exact_zero\": {},\n",
        p1.grid2x4_cyc_reversal_exact_zero
    ));
    s.push_str(&format!(
        "    \"grid2x4_cyc_all_vertex_gauss_preserved_exact\": {},\n",
        p1.grid2x4_cyc_all_vertex_gauss_preserved_exact
    ));
    s.push_str(&format!(
        "    \"grid2x4_cyc_max_float_rev_err\": {},\n",
        fmt_f64(p1.grid2x4_cyc_max_float_rev_err)
    ));
    s.push_str(&format!(
        "    \"q8_two_plaq_gauss_dim\": {},\n",
        p1.q8_two_plaq_gauss_dim
    ));
    s.push_str(&format!(
        "    \"q8_unitarity_err\": {},\n",
        fmt_f64(p1.q8_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"q8_all_gauge_comm_err\": {},\n",
        fmt_f64(p1.q8_all_gauge_comm_err)
    ));
    s.push_str(&format!(
        "    \"q8_nonabelian_comm_frob_sq\": {},\n",
        fmt_f64(p1.q8_nonabelian_comm_frob_sq)
    ));
    s.push_str(&format!(
        "    \"q8_entanglement_svn_coupled\": {},\n",
        fmt_f64(p1.q8_entanglement_svn_coupled)
    ));
    s.push_str(&format!(
        "    \"q8_entanglement_svn_decoupled\": {}\n",
        fmt_f64(p1.q8_entanglement_svn_decoupled)
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_dynamical_bipartite_spin_meson_transport\": {\n");
    s.push_str(&format!("    \"chain_l\": {},\n", p2.chain_l));
    s.push_str(&format!("    \"arm_space_dim\": {},\n", p2.arm_space_dim));
    s.push_str(&format!(
        "    \"arm_spin_space_dim\": {},\n",
        p2.arm_spin_space_dim
    ));
    s.push_str(&format!(
        "    \"q_bg_all_zero\": {},\n",
        fmt_i32_vec(&p2.q_bg_all_zero)
    ));
    s.push_str(&format!(
        "    \"initial_dst_prob_a\": {},\n",
        fmt_f64(p2.initial_dst_prob_a)
    ));
    s.push_str(&format!(
        "    \"initial_dst_prob_b\": {},\n",
        fmt_f64(p2.initial_dst_prob_b)
    ));
    s.push_str(&format!(
        "    \"zero_dephasing_sweep\": {},\n",
        fmt_spin_rows(&p2.zero_dephasing_sweep)
    ));
    s.push_str(&format!(
        "    \"dephasing_sweep_g40\": {},\n",
        fmt_spin_rows(&p2.dephasing_sweep_g40)
    ));
    s.push_str(&format!(
        "    \"dephasing_sweep_g20\": {}\n",
        fmt_spin_rows(&p2.dephasing_sweep_g20)
    ));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_open_plane_2d_collimated_meson_bell\": {\n");
    s.push_str(&format!("    \"open2d_lx\": {},\n", p3.open2d_lx));
    s.push_str(&format!("    \"open2d_ly\": {},\n", p3.open2d_ly));
    s.push_str(&format!("    \"open2d_dim\": {},\n", p3.open2d_dim));
    s.push_str(&format!(
        "    \"open2d_herm_err\": {},\n",
        fmt_f64(p3.open2d_herm_err)
    ));
    s.push_str(&format!(
        "    \"open2d_initial_dst_prob\": {},\n",
        fmt_f64(p3.open2d_initial_dst_prob)
    ));
    s.push_str(&format!(
        "    \"unrestricted_2d_side\": {},\n",
        p3.unrestricted_2d_side
    ));
    s.push_str(&format!(
        "    \"unrestricted_2d_dim\": {},\n",
        p3.unrestricted_2d_dim
    ));

    s.push_str("    \"dimer_2d_checks\": [\n");
    for (idx, r) in p3.dimer_2d_checks.iter().enumerate() {
        let comma = if idx + 1 < p3.dimer_2d_checks.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"delta_bind_exact\": {}, \"j_eff_schur\": {}, \"p_bound_pi2_pi2\": {}, \"p_bound_lower_32\": {}, \"p_bound_pi2_0\": {}, \"p_bound_lower_48\": {}}}{comma}\n",
            fmt_f64(r.g_sq),
            fmt_f64(r.delta_bind_exact),
            fmt_f64(r.j_eff_schur),
            fmt_f64(r.p_bound_pi2_pi2),
            fmt_f64(r.p_bound_lower_32),
            fmt_f64(r.p_bound_pi2_0),
            fmt_f64(r.p_bound_lower_48),
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"unrestricted_2d_binding_checks\": [\n");
    for (idx, r) in p3.unrestricted_2d_binding_checks.iter().enumerate() {
        let comma = if idx + 1 < p3.unrestricted_2d_binding_checks.len() {
            ","
        } else {
            ""
        };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"t_eval\": {}, \"p_bound_r_le1\": {}, \"p_contact_r0\": {}, \"p_dissoc_r_ge2\": {}}}{comma}\n",
            fmt_f64(r.g_sq),
            fmt_f64(r.t_eval),
            fmt_f64(r.p_bound_r_le1),
            fmt_f64(r.p_contact_r0),
            fmt_f64(r.p_dissoc_r_ge2),
        ));
    }
    s.push_str("    ],\n");

    s.push_str(&format!(
        "    \"open2d_collimated_sweep\": {},\n",
        fmt_open2d_rows(&p3.open2d_collimated_sweep)
    ));
    s.push_str(&format!(
        "    \"open2d_negative_controls\": {},\n",
        fmt_open2d_rows(&p3.open2d_negative_controls)
    ));

    s.push_str("    \"open2d_single_quark_controls\": [\n");
    for (idx, r) in p3.open2d_single_quark_controls.iter().enumerate() {
        let comma = if idx + 1 < p3.open2d_single_quark_controls.len() {
            ","
        } else {
            ""
        };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"t_eval\": {}, \"eta_dst\": {}, \"prob_src\": {}, \"s_chsh_zx\": {}, \"j_eberhard_r025\": {}}}{comma}\n",
            fmt_f64(r.g_sq),
            fmt_f64(r.t_eval),
            fmt_f64(r.eta_dst),
            fmt_f64(r.prob_src),
            fmt_f64(r.s_chsh_zx),
            fmt_f64(r.j_eberhard_r025),
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Epistemic scope
    s.push_str("  \"epistemic_scope\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/SpinEntangledOpenPlaneBellAndLocalPlaqQCA.lean\",\n");
    s.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/spin-entangled-open2d-plaq-qca-rust/src/main.rs\",\n");
    s.push_str("    \"tier_c_open_boundary\": \"Part 1 verifies strictly local weight-4 plaquette brickwork gauge QCAs on 2D 2x3 and 2x4 lattices over GF(3) and non-Abelian Q_8 < SU(2) with exact separated electric-link E_e in {0, 1, 2} and matter causal light cones plus exact Z[zeta_9][1/6] reversibility. Part 2 evolves an actual entangled bipartite spin-1/2 two-meson state dynamically under H_spin = H_gauge_meson + delta_spin * sigma_z * H_link_elec and constructs the 9x9 arrival-plus-spin reduced density matrix directly by partial trace with zero analytic V = 1 plug-in. Part 3 demonstrates wall-free open-plane 2D Fresnel collimated meson Bell transport on an open 15x23 (1725-dim) 5-relative-state dynamical-link lattice with exact probability-RMS Gaussian amplitude exp(-0.25 * dy^2 / sigma_y0^2) (measured initial sigma_y_init matching sigma_y0, F_RMS = 1.050625 >= 1, sigma_y_measured <= sqrt(2) * sigma_y0, transverse edge leakage < 0.001). The separate unrestricted 7x7 (2401-dim) 2-body validation tests a static on-site initial pair |(3,3),(3,3)> under a Manhattan confining potential (confirming static strong-coupling |r| <= 1 binding > 0.995 vs unconfined dissociation, distinct from the moving 5-relative-state kx = pi/2 open-2D beam), and on the unconfined g^2 = 0 control row Open2DMeson5 has exact ground-band group velocity J / sqrt(3) evaluated at nominal free-band transit time t_pred = 4.0. Explicit Tier C boundaries remain: (1) discrete 5-relative-state open-2D meson transport leaves 3D open-beam collimation (D = 3, isotropic 1/6 dilution) and 4D {3,4,3,4} open-bulk multi-meson scattering as higher-dimensional extensions, (2) finite-group GF(3) and Q_8 link registers remain strictly bounded below infinite-dimensional continuum 3+1D L^2(SU(3)) QCD, and (3) unmodified 0-link bare U remains obstructed by Z_2^216 line-parity freezing and eta = 1/16.\"\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i >= args.len() {
                    panic!("--mode requires an argument");
                }
                mode = args[i].clone();
            }
            "--out" => {
                i += 1;
                if i >= args.len() {
                    panic!("--out requires a path");
                }
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => panic!("Unsupported CLI argument: {other}"),
        }
        i += 1;
    }

    let smoke = match mode.as_str() {
        "full" => false,
        "smoke" => true,
        other => panic!("Unsupported mode '{other}' (expected 'full' or 'smoke')"),
    };

    let t0 = Instant::now();
    let p1 = run_part1(smoke);
    let p2 = run_part2(smoke);
    let p3 = run_part3(smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = build_json(&mode, wall_ms, &p1, &p2, &p3);
    if let Some(path) = out_path {
        fs::write(&path, &json).expect("failed to write JSON output");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_zeta9_star_ring_non_eisenstein() {
        assert!(verify_zeta9_star_ring());
    }

    #[test]
    fn test_part1_local_2d_plaquette_qca_and_lightcone() {
        let p1 = run_part1(true);
        assert!(p1.zeta9_star_ring_exact);
        assert!(p1.grid2x3_pure_exhaustive_unitarity_err.is_none());
        assert!(p1.grid2x4_exhaustive_sector_lightcone_err.is_none());
        assert!(p1.grid2x3_pure_unitarity_err < 1e-14);
        assert!(p1.grid2x3_pure_all_vertex_gauss_err < 1e-14);
        assert!(p1.grid2x3_pure_entanglement_svn_coupled > 0.1);
        assert!(p1.grid2x3_pure_entanglement_svn_decoupled < 1e-13);
        assert!(p1.grid2x3_cyc_norm_preserved_exact);
        assert!(p1.grid2x3_cyc_reversal_exact_zero);
        assert!(p1.grid2x3_cyc_all_vertex_gauss_preserved_exact);
        assert!(p1.grid2x4_unitarity_err < 1e-14);
        assert!(p1.grid2x4_all_vertex_gauss_comm_err < 1e-14);
        assert!(p1.grid2x4_bare_hop_gauss_violation > 0.4);
        assert!(p1.grid2x4_disjoint_plaq_comm_err < 1e-14);
        assert_eq!(p1.grid2x4_single_plaq_link_lightcone_err, 0.0);
        assert!(p1.grid2x4_single_plaq_link_inside_cone_comm > 0.1);
        assert!(p1.grid2x4_full_beat_link_lightcone_e6_e9_err < 1e-14);
        assert!(p1.grid2x4_full_beat_link_inside_cone_e6_e7_comm > 0.1);
        assert!(p1.grid2x4_full_beat_matter_lightcone_err < 1e-14);
        assert!(p1.grid2x4_full_beat_matter_inside_cone_comm > 0.1);
        assert!(p1.grid2x4_cyc_norm_preserved_exact);
        assert!(p1.grid2x4_cyc_reversal_exact_zero);
        assert!(p1.grid2x4_cyc_all_vertex_gauss_preserved_exact);
        assert_eq!(p1.q8_two_plaq_gauss_dim, 64);
        assert!(p1.q8_unitarity_err < 1e-14);
        assert!(p1.q8_all_gauge_comm_err < 1e-14);
        assert!((p1.q8_nonabelian_comm_frob_sq - 8.0).abs() < 1e-14);
        assert!(p1.q8_entanglement_svn_coupled > 0.1);
        assert!(p1.q8_entanglement_svn_decoupled < 1e-13);
    }

    #[test]
    fn test_part2_dynamical_spin_entangled_dephasing() {
        let p2 = run_part2(true);
        assert_eq!(p2.initial_dst_prob_a, 0.0);
        assert_eq!(p2.initial_dst_prob_b, 0.0);
        let g40_0 = &p2.dephasing_sweep_g40[0];
        let g40_4 = p2.dephasing_sweep_g40.last().expect("nonempty sweep");
        assert!((g40_0.v_dyn - 1.0).abs() < 1e-14);
        assert!(g40_0.eta_avg > 0.90);
        assert!(g40_0.s_chsh_zx > 2.33);
        assert!(g40_0.s_chsh_xy > 2.33);
        assert!(g40_0.j_eberhard_r025 > 0.018);
        assert!(g40_0.no_signaling_err < 1e-14);
        assert!(g40_0.rho_trace_err < 1e-14);
        assert!(g40_0.rho_min_eig > -1e-13);
        // Dynamical spin dephasing destroys Bell EVEN WHILE spatial arrival stays high!
        assert!(g40_4.eta_avg > 0.85);
        assert!(g40_4.v_dyn < 0.7071);
        assert!(g40_4.s_chsh_zx < 2.0);
        assert!(g40_4.s_chsh_xy < 2.0);
        assert!(g40_4.j_eberhard_r025 < 0.0);
        assert!(g40_4.p22_eberhard_r025 > 1e-3);
    }

    #[test]
    fn test_part3_open_plane_2d_collimated_bell_and_controls() {
        let p3 = run_part3(true);
        assert_eq!(p3.open2d_herm_err, 0.0);
        assert_eq!(p3.open2d_initial_dst_prob, 0.0);
        let unr0 = &p3.unrestricted_2d_binding_checks[0];
        let unr25 = &p3.unrestricted_2d_binding_checks[1];
        assert!(unr0.p_bound_r_le1 < 0.35);
        assert!(unr25.p_bound_r_le1 > 0.99);
        for row in &p3.open2d_collimated_sweep {
            assert!((row.sigma_y_init - row.sigma_y0).abs() / row.sigma_y0 < 0.01);
            assert!(row.sigma_y_measured >= row.sigma_y_init - 1e-12);
            assert!(row.fresnel_number >= 1.0);
            assert!(row.sigma_y_measured <= 2.0_f64.sqrt() * row.sigma_y0);
            assert!(row.eta_open2d > 0.85);
            assert!(row.edge_leakage_y < 0.01);
            assert!(row.s_chsh_zx > 2.20);
            assert!(row.j_eberhard_r025 > 0.01);
            assert!(row.norm_err < 1e-12);
            assert!(row.reversal_err < 1e-11);
        }
        for ctrl in &p3.open2d_negative_controls {
            assert!((ctrl.sigma_y_init - ctrl.sigma_y0).abs() / ctrl.sigma_y0 < 0.01);
            assert!(ctrl.sigma_y_measured >= ctrl.sigma_y_init - 1e-12);
            assert!(ctrl.s_chsh_zx < 2.0);
            assert!(ctrl.j_eberhard_r025 < 0.0);
        }
        let sq_free = &p3.open2d_single_quark_controls[0];
        let sq_conf = &p3.open2d_single_quark_controls[1];
        assert!(sq_free.eta_dst > 0.80);
        assert!(sq_conf.eta_dst < 1e-4);
        assert!(sq_conf.s_chsh_zx < 2.0);
    }
}
