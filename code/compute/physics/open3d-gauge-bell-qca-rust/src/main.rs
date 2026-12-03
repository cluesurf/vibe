use std::cmp::Ordering;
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
    evecs: Vec<C64>,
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
            .unwrap_or(Ordering::Equal)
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
        herm_err,
    }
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
    let k_max = ((1.25 * a + 45.0).ceil() as usize).max(48);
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

fn von_neumann_entropy_bits(psi: &[C64], dim_a: usize, dim_b: usize) -> f64 {
    let mut rho_a = vec![C64::ZERO; dim_a * dim_a];
    for i in 0..dim_a {
        for j in i..dim_a {
            let mut acc = C64::ZERO;
            for b in 0..dim_b {
                acc = acc.add(psi[i * dim_b + b].mul(psi[j * dim_b + b].conj()));
            }
            rho_a[i * dim_a + j] = acc;
            if i != j {
                rho_a[j * dim_a + i] = acc.conj();
            }
        }
    }
    let eig = hermitian_eigh(&rho_a, dim_a);
    let mut s = 0.0_f64;
    for &lam in &eig.evals {
        if lam > 1e-14 {
            s -= lam * lam.log2();
        }
    }
    s.max(0.0)
}

// =================================================================================================
// EXACT ZERO-DEPENDENCY ARBITRARY-PRECISION BIGINT & Z[zeta_9][1/6] CYCLOTOMIC RING
// =================================================================================================

const BIGINT_BASE: u64 = 1_000_000_000;

#[derive(Clone, Debug, PartialEq, Eq)]
struct BigInt {
    neg: bool,
    limbs: Vec<u32>,
}

impl BigInt {
    fn zero() -> Self {
        Self {
            neg: false,
            limbs: Vec::new(),
        }
    }

    fn from_i64(v: i64) -> Self {
        if v == 0 {
            return Self::zero();
        }
        let neg = v < 0;
        let mut mag = v.unsigned_abs();
        let mut limbs = Vec::new();
        while mag > 0 {
            limbs.push((mag % BIGINT_BASE) as u32);
            mag /= BIGINT_BASE;
        }
        Self { neg, limbs }
    }

    fn is_zero(&self) -> bool {
        self.limbs.is_empty()
    }

    fn trim(&mut self) {
        while matches!(self.limbs.last(), Some(&0)) {
            self.limbs.pop();
        }
        if self.limbs.is_empty() {
            self.neg = false;
        }
    }

    fn neg_val(&self) -> Self {
        if self.is_zero() {
            Self::zero()
        } else {
            Self {
                neg: !self.neg,
                limbs: self.limbs.clone(),
            }
        }
    }

    fn cmp_abs(a: &[u32], b: &[u32]) -> Ordering {
        if a.len() != b.len() {
            return a.len().cmp(&b.len());
        }
        for i in (0..a.len()).rev() {
            if a[i] != b[i] {
                return a[i].cmp(&b[i]);
            }
        }
        Ordering::Equal
    }

    fn add_abs(a: &[u32], b: &[u32]) -> Vec<u32> {
        let n = a.len().max(b.len());
        let mut out = Vec::with_capacity(n + 1);
        let mut carry = 0u64;
        for i in 0..n {
            let av = if i < a.len() { a[i] as u64 } else { 0 };
            let bv = if i < b.len() { b[i] as u64 } else { 0 };
            let s = av + bv + carry;
            out.push((s % BIGINT_BASE) as u32);
            carry = s / BIGINT_BASE;
        }
        if carry > 0 {
            out.push(carry as u32);
        }
        out
    }

    fn sub_abs(a: &[u32], b: &[u32]) -> Vec<u32> {
        // Requires a >= b
        let mut out = Vec::with_capacity(a.len());
        let mut borrow = 0i64;
        for i in 0..a.len() {
            let av = a[i] as i64;
            let bv = if i < b.len() { b[i] as i64 } else { 0 };
            let mut d = av - bv - borrow;
            if d < 0 {
                d += BIGINT_BASE as i64;
                borrow = 1;
            } else {
                borrow = 0;
            }
            out.push(d as u32);
        }
        out
    }

    fn add(&self, o: &Self) -> Self {
        if self.is_zero() {
            return o.clone();
        }
        if o.is_zero() {
            return self.clone();
        }
        if self.neg == o.neg {
            let mut out = Self {
                neg: self.neg,
                limbs: Self::add_abs(&self.limbs, &o.limbs),
            };
            out.trim();
            out
        } else {
            match Self::cmp_abs(&self.limbs, &o.limbs) {
                Ordering::Equal => Self::zero(),
                Ordering::Greater => {
                    let mut out = Self {
                        neg: self.neg,
                        limbs: Self::sub_abs(&self.limbs, &o.limbs),
                    };
                    out.trim();
                    out
                }
                Ordering::Less => {
                    let mut out = Self {
                        neg: o.neg,
                        limbs: Self::sub_abs(&o.limbs, &self.limbs),
                    };
                    out.trim();
                    out
                }
            }
        }
    }

    fn sub(&self, o: &Self) -> Self {
        self.add(&o.neg_val())
    }

    fn mul(&self, o: &Self) -> Self {
        if self.is_zero() || o.is_zero() {
            return Self::zero();
        }
        let mut acc = vec![0u64; self.limbs.len() + o.limbs.len()];
        for (i, &av) in self.limbs.iter().enumerate() {
            let mut carry = 0u64;
            for (j, &bv) in o.limbs.iter().enumerate() {
                let prod = (av as u64) * (bv as u64) + acc[i + j] + carry;
                acc[i + j] = prod % BIGINT_BASE;
                carry = prod / BIGINT_BASE;
            }
            let mut k = i + o.limbs.len();
            while carry > 0 {
                let s = acc[k] + carry;
                acc[k] = s % BIGINT_BASE;
                carry = s / BIGINT_BASE;
                k += 1;
            }
        }
        let mut out = Self {
            neg: self.neg ^ o.neg,
            limbs: acc.into_iter().map(|x| x as u32).collect(),
        };
        out.trim();
        out
    }

    fn mul_u32(&self, k: u32) -> Self {
        if self.is_zero() || k == 0 {
            return Self::zero();
        }
        let mut limbs = Vec::with_capacity(self.limbs.len() + 1);
        let mut carry = 0u64;
        for &av in &self.limbs {
            let p = (av as u64) * (k as u64) + carry;
            limbs.push((p % BIGINT_BASE) as u32);
            carry = p / BIGINT_BASE;
        }
        if carry > 0 {
            limbs.push(carry as u32);
        }
        let mut out = Self {
            neg: self.neg,
            limbs,
        };
        out.trim();
        out
    }

    fn div_exact_u32(&self, d: u32) -> Option<Self> {
        if self.is_zero() {
            return Some(Self::zero());
        }
        let d64 = d as u64;
        let mut q = vec![0u32; self.limbs.len()];
        let mut rem = 0u64;
        for i in (0..self.limbs.len()).rev() {
            let cur = rem * BIGINT_BASE + (self.limbs[i] as u64);
            q[i] = (cur / d64) as u32;
            rem = cur % d64;
        }
        if rem != 0 {
            return None;
        }
        let mut out = Self {
            neg: self.neg,
            limbs: q,
        };
        out.trim();
        Some(out)
    }

    fn to_f64(&self) -> f64 {
        if self.is_zero() {
            return 0.0;
        }
        let mut acc = 0.0_f64;
        for &limb in self.limbs.iter().rev() {
            acc = acc * (BIGINT_BASE as f64) + (limb as f64);
        }
        if self.neg {
            -acc
        } else {
            acc
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
struct NinthBig {
    c: [BigInt; 6],
}

impl NinthBig {
    fn zero() -> Self {
        Self {
            c: [
                BigInt::zero(),
                BigInt::zero(),
                BigInt::zero(),
                BigInt::zero(),
                BigInt::zero(),
                BigInt::zero(),
            ],
        }
    }

    fn from_i64(arr: [i64; 6]) -> Self {
        Self {
            c: [
                BigInt::from_i64(arr[0]),
                BigInt::from_i64(arr[1]),
                BigInt::from_i64(arr[2]),
                BigInt::from_i64(arr[3]),
                BigInt::from_i64(arr[4]),
                BigInt::from_i64(arr[5]),
            ],
        }
    }

    fn one() -> Self {
        Self::from_i64([1, 0, 0, 0, 0, 0])
    }

    fn omega() -> Self {
        Self::from_i64([0, 0, 0, 1, 0, 0])
    }

    fn is_zero(&self) -> bool {
        self.c.iter().all(|x| x.is_zero())
    }

    fn add(&self, o: &Self) -> Self {
        Self {
            c: [
                self.c[0].add(&o.c[0]),
                self.c[1].add(&o.c[1]),
                self.c[2].add(&o.c[2]),
                self.c[3].add(&o.c[3]),
                self.c[4].add(&o.c[4]),
                self.c[5].add(&o.c[5]),
            ],
        }
    }

    fn mul_u32(&self, k: u32) -> Self {
        Self {
            c: [
                self.c[0].mul_u32(k),
                self.c[1].mul_u32(k),
                self.c[2].mul_u32(k),
                self.c[3].mul_u32(k),
                self.c[4].mul_u32(k),
                self.c[5].mul_u32(k),
            ],
        }
    }

    fn mul(&self, o: &Self) -> Self {
        let mut p: Vec<BigInt> = (0..11).map(|_| BigInt::zero()).collect();
        for i in 0..6 {
            if self.c[i].is_zero() {
                continue;
            }
            for j in 0..6 {
                if o.c[j].is_zero() {
                    continue;
                }
                let prod = self.c[i].mul(&o.c[j]);
                p[i + j] = p[i + j].add(&prod);
            }
        }
        Self {
            c: [
                p[0].sub(&p[6]).add(&p[9]),
                p[1].sub(&p[7]).add(&p[10]),
                p[2].sub(&p[8]),
                p[3].sub(&p[6]),
                p[4].sub(&p[7]),
                p[5].sub(&p[8]),
            ],
        }
    }

    fn conj(&self) -> Self {
        Self {
            c: [
                self.c[0].sub(&self.c[3]),
                self.c[2].neg_val(),
                self.c[1].neg_val(),
                self.c[3].neg_val(),
                self.c[5].sub(&self.c[2]),
                self.c[4].sub(&self.c[1]),
            ],
        }
    }

    fn to_c64(&self) -> C64 {
        let mut acc = C64::ZERO;
        for k in 0..6 {
            if !self.c[k].is_zero() {
                let ang = 2.0 * PI * (k as f64) / 9.0;
                acc = acc.add(C64::exp_i(ang).scale(self.c[k].to_f64()));
            }
        }
        acc
    }
}

#[derive(Clone, Debug)]
struct NinthLoc6Big {
    num: NinthBig,
    e2: u32,
    e3: u32,
}

impl NinthLoc6Big {
    fn zero() -> Self {
        Self {
            num: NinthBig::zero(),
            e2: 0,
            e3: 0,
        }
    }

    fn one() -> Self {
        Self {
            num: NinthBig::one(),
            e2: 0,
            e3: 0,
        }
    }

    fn normalize(mut self) -> Self {
        if self.num.is_zero() {
            self.e2 = 0;
            self.e3 = 0;
            return self;
        }
        while self.e2 > 0 {
            let mut next = Vec::with_capacity(6);
            let mut ok = true;
            for x in &self.num.c {
                if let Some(q) = x.div_exact_u32(2) {
                    next.push(q);
                } else {
                    ok = false;
                    break;
                }
            }
            if !ok {
                break;
            }
            self.num.c = next.try_into().expect("len 6");
            self.e2 -= 1;
        }
        while self.e3 > 0 {
            let mut next = Vec::with_capacity(6);
            let mut ok = true;
            for x in &self.num.c {
                if let Some(q) = x.div_exact_u32(3) {
                    next.push(q);
                } else {
                    ok = false;
                    break;
                }
            }
            if !ok {
                break;
            }
            self.num.c = next.try_into().expect("len 6");
            self.e3 -= 1;
        }
        self
    }

    fn eq_exact(&self, o: &Self) -> bool {
        let a = self.clone().normalize();
        let b = o.clone().normalize();
        a.e2 == b.e2 && a.e3 == b.e3 && a.num == b.num
    }

    fn scale_pow23(mut n: NinthBig, d2: u32, d3: u32) -> NinthBig {
        for _ in 0..d2 {
            n = n.mul_u32(2);
        }
        for _ in 0..d3 {
            n = n.mul_u32(3);
        }
        n
    }

    fn add(&self, o: &Self) -> Self {
        if self.num.is_zero() {
            return o.clone().normalize();
        }
        if o.num.is_zero() {
            return self.clone().normalize();
        }
        let target_e2 = self.e2.max(o.e2);
        let target_e3 = self.e3.max(o.e3);
        let a_scaled = Self::scale_pow23(self.num.clone(), target_e2 - self.e2, target_e3 - self.e3);
        let b_scaled = Self::scale_pow23(o.num.clone(), target_e2 - o.e2, target_e3 - o.e3);
        Self {
            num: a_scaled.add(&b_scaled),
            e2: target_e2,
            e3: target_e3,
        }
        .normalize()
    }

    fn mul(&self, o: &Self) -> Self {
        if self.num.is_zero() || o.num.is_zero() {
            return Self::zero();
        }
        Self {
            num: self.num.mul(&o.num),
            e2: self.e2 + o.e2,
            e3: self.e3 + o.e3,
        }
        .normalize()
    }

    fn conj(&self) -> Self {
        Self {
            num: self.num.conj(),
            e2: self.e2,
            e3: self.e3,
        }
    }

    fn to_c64(&self) -> C64 {
        let denom = (2.0_f64).powi(self.e2 as i32) * (3.0_f64).powi(self.e3 as i32);
        self.num.to_c64().scale(1.0 / denom)
    }
}

fn omega_pow_loc6(k: usize) -> NinthLoc6Big {
    let num = match k % 3 {
        0 => NinthBig::one(),
        1 => NinthBig::omega(),
        _ => NinthBig::omega().conj(),
    };
    NinthLoc6Big { num, e2: 0, e3: 0 }
}

fn plaq_diag_loc6() -> NinthLoc6Big {
    NinthLoc6Big {
        num: NinthBig::from_i64([2, 0, 0, 1, 0, 0]),
        e2: 0,
        e3: 1,
    }
}

fn plaq_off_loc6() -> NinthLoc6Big {
    NinthLoc6Big {
        num: NinthBig::from_i64([-1, 0, 0, 1, 0, 0]),
        e2: 0,
        e3: 1,
    }
}

fn verify_zeta9_star_ring() -> bool {
    let z1 = NinthBig::from_i64([0, 1, 0, 0, 0, 0]);
    let z4 = NinthBig::from_i64([0, 0, 0, 0, 1, 0]);
    let z5 = NinthBig::from_i64([0, 0, 0, 0, 0, 1]);
    let z8 = NinthBig::from_i64([0, 0, -1, 0, 0, -1]);
    if z5.conj() != z4 || z4.conj() != z5 || z1.conj() != z8 {
        return false;
    }
    if z1.mul(&z8) != NinthBig::one() || z4.mul(&z5) != NinthBig::one() {
        return false;
    }
    let x = NinthBig::from_i64([1, 1, -1, 0, 0, 1]);
    let y = NinthBig::from_i64([2, -1, 1, 0, 1, -2]);
    if x.conj().conj() != x || y.conj().conj() != y {
        return false;
    }
    if x.mul(&y).conj() != x.conj().mul(&y.conj()) {
        return false;
    }
    let a = plaq_diag_loc6();
    let b = plaq_off_loc6();
    let p1 = a
        .conj()
        .mul(&a)
        .add(&b.conj().mul(&b))
        .add(&b.conj().mul(&b));
    let p2 = a
        .conj()
        .mul(&b)
        .add(&b.conj().mul(&a))
        .add(&b.conj().mul(&b));
    if !p1.eq_exact(&NinthLoc6Big::one()) || !p2.eq_exact(&NinthLoc6Big::zero()) {
        return false;
    }
    let x_c = x.to_c64();
    let xc_c = x.conj().to_c64();
    (xc_c.sub(x_c.conj())).abs() < 1e-12
}

// =================================================================================================
// PART 1: GENUINE 3D CUBIC LOCAL WEIGHT-4 PLAQUETTE BRICKWORK GAUGE QCA (GF(3) & Q_8 < SU(2))
// =================================================================================================

// Unit 3D Cube Q_3 (2 x 2 x 2): 8 vertices (v = x + 2 y + 4 z), 12 oriented edges, 6 outward square faces.
// Matches Vibe.DynamicalGauge3D4DSU3 edge and face labeling identically.
const CUBE1_EDGES: [(usize, usize); 12] = [
    (0, 1), // e0: +x (y=0,z=0)
    (1, 3), // e1: +y (x=1,z=0)
    (2, 3), // e2: +x (y=1,z=0)
    (0, 2), // e3: +y (x=0,z=0)
    (0, 4), // e4: +z (x=0,y=0)
    (1, 5), // e5: +z (x=1,y=0)
    (2, 6), // e6: +z (x=0,y=1)
    (3, 7), // e7: +z (x=1,y=1)
    (4, 5), // e8: +x (y=0,z=1)
    (5, 7), // e9: +y (x=1,z=1)
    (6, 7), // e10: +x (y=1,z=1)
    (4, 6), // e11: +y (x=0,z=1)
];

// Outward square faces: each entry is (edge_idx, sign in {+1, -1}):
// f0 (xy bot z=0), f1 (yz right x=1), f2 (zx front y=0),
// f3 (xy top z=1), f4 (yz left x=0), f5 (zx back y=1).
const CUBE1_FACES: [[(usize, i8); 4]; 6] = [
    [(3, 1), (2, 1), (1, -1), (0, -1)],   // f0: xy bot (z=0)
    [(1, 1), (7, 1), (9, -1), (5, -1)],   // f1: yz right (x=1)
    [(0, 1), (5, 1), (8, -1), (4, -1)],   // f2: zx front (y=0)
    [(8, 1), (9, 1), (10, -1), (11, -1)], // f3: xy top (z=1)
    [(4, 1), (11, 1), (6, -1), (3, -1)],  // f4: yz left (x=0)
    [(6, 1), (10, 1), (7, -1), (2, -1)],  // f5: zx back (y=1)
];

#[inline]
fn add_mod3(a: u8, s: i8) -> u8 {
    match s {
        1 => (a + 1) % 3,
        -1 => (a + 2) % 3,
        _ => a,
    }
}

#[inline]
fn elec_sq_mod3(e: u8) -> usize {
    if e % 3 == 0 {
        0
    } else {
        1
    }
}

fn pow3_u64(k: usize) -> u64 {
    let mut acc = 1u64;
    for _ in 0..k {
        acc *= 3;
    }
    acc
}

type SparseC64 = Vec<(u64, C64)>;
type SparseCyc64 = Vec<(u64, NinthLoc6Big)>;

fn sparse_compress_c(mut items: SparseC64) -> SparseC64 {
    items.sort_by_key(|&(idx, _)| idx);
    let mut out: SparseC64 = Vec::with_capacity(items.len());
    for (idx, val) in items {
        if let Some(last) = out.last_mut() {
            if last.0 == idx {
                last.1 = last.1.add(val);
                continue;
            }
        }
        out.push((idx, val));
    }
    out.retain(|&(_, v)| v.norm_sq() > 1e-30);
    out
}

fn sparse_max_diff_c(a: &SparseC64, b: &SparseC64) -> f64 {
    let mut i = 0usize;
    let mut j = 0usize;
    let mut m = 0.0_f64;
    while i < a.len() && j < b.len() {
        if a[i].0 == b[j].0 {
            m = m.max(a[i].1.sub(b[j].1).abs());
            i += 1;
            j += 1;
        } else if a[i].0 < b[j].0 {
            m = m.max(a[i].1.abs());
            i += 1;
        } else {
            m = m.max(b[j].1.abs());
            j += 1;
        }
    }
    while i < a.len() {
        m = m.max(a[i].1.abs());
        i += 1;
    }
    while j < b.len() {
        m = m.max(b[j].1.abs());
        j += 1;
    }
    m
}

fn sparse_l2_diff_c(a: &SparseC64, b: &SparseC64) -> f64 {
    let mut i = 0usize;
    let mut j = 0usize;
    let mut s = 0.0_f64;
    while i < a.len() && j < b.len() {
        if a[i].0 == b[j].0 {
            s += a[i].1.sub(b[j].1).norm_sq();
            i += 1;
            j += 1;
        } else if a[i].0 < b[j].0 {
            s += a[i].1.norm_sq();
            i += 1;
        } else {
            s += b[j].1.norm_sq();
            j += 1;
        }
    }
    while i < a.len() {
        s += a[i].1.norm_sq();
        i += 1;
    }
    while j < b.len() {
        s += b[j].1.norm_sq();
        j += 1;
    }
    s.sqrt()
}

fn sparse_compress_cyc(mut items: SparseCyc64) -> SparseCyc64 {
    items.sort_by_key(|&(idx, _)| idx);
    let mut out: SparseCyc64 = Vec::with_capacity(items.len());
    for (idx, val) in items {
        if let Some(last) = out.last_mut() {
            if last.0 == idx {
                last.1 = last.1.add(&val);
                continue;
            }
        }
        out.push((idx, val.normalize()));
    }
    out.retain(|(_, v)| !v.num.is_zero());
    out
}

struct Cube1Gf3 {
    p3: [u64; 12],
}

impl Cube1Gf3 {
    fn new() -> Self {
        let mut p3 = [1u64; 12];
        for i in 1..12 {
            p3[i] = p3[i - 1] * 3;
        }
        Self { p3 }
    }

    #[inline]
    fn decode(&self, mut s: u64) -> [u8; 12] {
        let mut e = [0u8; 12];
        for slot in &mut e {
            *slot = (s % 3) as u8;
            s /= 3;
        }
        e
    }

    #[inline]
    fn encode(&self, e: &[u8; 12]) -> u64 {
        let mut acc = 0u64;
        for i in 0..12 {
            acc += (e[i] as u64) * self.p3[i];
        }
        acc
    }

    fn gauss_val(&self, v: usize, s: u64) -> u8 {
        let e = self.decode(s);
        let mut g = 0i32;
        for (ei, &(u, w)) in CUBE1_EDGES.iter().enumerate() {
            if u == v {
                g += e[ei] as i32;
            } else if w == v {
                g -= e[ei] as i32;
            }
        }
        g.rem_euclid(3) as u8
    }

    fn all_gauss_zero(&self, s: u64) -> bool {
        (0..8).all(|v| self.gauss_val(v, s) == 0)
    }

    fn face_flux_z(&self, f: usize, e: &[u8; 12]) -> i32 {
        let mut acc = 0i32;
        for &(ei, sgn) in &CUBE1_FACES[f] {
            acc += (sgn as i32) * (e[ei] as i32);
        }
        acc
    }

    fn plaq_shift(&self, f: usize, s: u64, dir: i8) -> u64 {
        let mut e = self.decode(s);
        for &(ei, sgn) in &CUBE1_FACES[f] {
            e[ei] = add_mod3(e[ei], sgn * dir);
        }
        self.encode(&e)
    }

    fn total_elec_sq(&self, s: u64) -> usize {
        let e = self.decode(s);
        e.iter().map(|&x| elec_sq_mod3(x)).sum()
    }

    fn sp_elec(&self, psi: &SparseC64, g_sq: f64, sign: f64) -> SparseC64 {
        psi.iter()
            .map(|&(s, amp)| {
                let e_sq = self.total_elec_sq(s) as f64;
                let ph = C64::exp_i(-sign * 0.5 * g_sq * e_sq);
                (s, amp.mul(ph))
            })
            .collect()
    }

    fn sp_plaq(&self, psi: &SparseC64, f: usize, beta: f64, sign: f64) -> SparseC64 {
        let p0 = C64::exp_i(-sign * 2.0 * beta);
        let p1 = C64::exp_i(sign * beta);
        let a = p0.add(p1.scale(2.0)).scale(1.0 / 3.0);
        let b = p0.sub(p1).scale(1.0 / 3.0);
        let mut out = Vec::with_capacity(psi.len() * 3);
        for &(s, amp) in psi {
            out.push((s, amp.mul(a)));
            out.push((self.plaq_shift(f, s, 1), amp.mul(b)));
            out.push((self.plaq_shift(f, s, -1), amp.mul(b)));
        }
        sparse_compress_c(out)
    }

    // U_3D = U_zx * U_yz * U_xy * U_elec (plane-by-plane commuting disjoint pairs)
    fn sp_u3d(&self, psi: &SparseC64, g_sq: f64, beta: f64) -> SparseC64 {
        let s1 = self.sp_elec(psi, g_sq, 1.0);
        let s2 = self.sp_plaq(&s1, 0, beta, 1.0); // xy bot
        let s3 = self.sp_plaq(&s2, 3, beta, 1.0); // xy top
        let s4 = self.sp_plaq(&s3, 4, beta, 1.0); // yz left
        let s5 = self.sp_plaq(&s4, 1, beta, 1.0); // yz right
        let s6 = self.sp_plaq(&s5, 2, beta, 1.0); // zx front
        self.sp_plaq(&s6, 5, beta, 1.0) // zx back
    }

    fn sp_u3d_dag(&self, psi: &SparseC64, g_sq: f64, beta: f64) -> SparseC64 {
        let s1 = self.sp_plaq(psi, 5, beta, -1.0);
        let s2 = self.sp_plaq(&s1, 2, beta, -1.0);
        let s3 = self.sp_plaq(&s2, 1, beta, -1.0);
        let s4 = self.sp_plaq(&s3, 4, beta, -1.0);
        let s5 = self.sp_plaq(&s4, 3, beta, -1.0);
        let s6 = self.sp_plaq(&s5, 0, beta, -1.0);
        self.sp_elec(&s6, g_sq, -1.0)
    }

    fn sp_gauss(&self, psi: &SparseC64, v: usize) -> SparseC64 {
        let mut out = Vec::with_capacity(psi.len());
        for &(s, amp) in psi {
            let gv = self.gauss_val(v, s) as f64;
            if gv != 0.0 {
                out.push((s, amp.scale(gv)));
            }
        }
        out
    }

    // Exact Z[zeta_9][1/6] BigInt 3D brickwork beat & inverse
    fn sp_cyc_elec(&self, psi: &SparseCyc64, p: usize, inv: bool) -> SparseCyc64 {
        psi.iter()
            .map(|(s, amp)| {
                let e_sq = self.total_elec_sq(*s) % 3;
                let k = if inv {
                    (3 - (p * e_sq) % 3) % 3
                } else {
                    (p * e_sq) % 3
                };
                (*s, amp.mul(&omega_pow_loc6(k)))
            })
            .collect()
    }

    fn sp_cyc_plaq(&self, psi: &SparseCyc64, f: usize, inv: bool) -> SparseCyc64 {
        let a = if inv {
            plaq_diag_loc6().conj()
        } else {
            plaq_diag_loc6()
        };
        let b = if inv {
            plaq_off_loc6().conj()
        } else {
            plaq_off_loc6()
        };
        let mut out = Vec::with_capacity(psi.len() * 3);
        for (s, amp) in psi {
            out.push((*s, amp.mul(&a)));
            out.push((self.plaq_shift(f, *s, 1), amp.mul(&b)));
            out.push((self.plaq_shift(f, *s, -1), amp.mul(&b)));
        }
        sparse_compress_cyc(out)
    }

    fn sp_cyc_u3d(&self, psi: &SparseCyc64, p: usize) -> SparseCyc64 {
        let s1 = self.sp_cyc_elec(psi, p, false);
        let s2 = self.sp_cyc_plaq(&s1, 0, false);
        let s3 = self.sp_cyc_plaq(&s2, 3, false);
        let s4 = self.sp_cyc_plaq(&s3, 4, false);
        let s5 = self.sp_cyc_plaq(&s4, 1, false);
        let s6 = self.sp_cyc_plaq(&s5, 2, false);
        self.sp_cyc_plaq(&s6, 5, false)
    }

    fn sp_cyc_u3d_inv(&self, psi: &SparseCyc64, p: usize) -> SparseCyc64 {
        let s1 = self.sp_cyc_plaq(psi, 5, true);
        let s2 = self.sp_cyc_plaq(&s1, 2, true);
        let s3 = self.sp_cyc_plaq(&s2, 1, true);
        let s4 = self.sp_cyc_plaq(&s3, 4, true);
        let s5 = self.sp_cyc_plaq(&s4, 3, true);
        let s6 = self.sp_cyc_plaq(&s5, 0, true);
        self.sp_cyc_elec(&s6, p, true)
    }

    fn sp_cyc_norm_sq(psi: &SparseCyc64) -> NinthLoc6Big {
        let mut acc = NinthLoc6Big::zero();
        for (_, z) in psi {
            acc = acc.add(&z.conj().mul(z));
        }
        acc.normalize()
    }
}

// 3D 2-Cube Brick (3 x 2 x 2): 12 vertices (v = x + 3 y + 6 z), 20 edges, 11 weight-4 plaquettes.
// Disjoint separated faces P_left (p4 at x=0: {8, 11, 14, 17}) and P_right (p6 at x=2: {10, 13, 16, 19}).
const BRICK2_EDGES: [(usize, usize); 20] = [
    (0, 1),   // e0: x=0->1, y=0, z=0
    (1, 2),   // e1: x=1->2, y=0, z=0
    (3, 4),   // e2: x=0->1, y=1, z=0
    (4, 5),   // e3: x=1->2, y=1, z=0
    (6, 7),   // e4: x=0->1, y=0, z=1
    (7, 8),   // e5: x=1->2, y=0, z=1
    (9, 10),  // e6: x=0->1, y=1, z=1
    (10, 11), // e7: x=1->2, y=1, z=1
    (0, 3),   // e8: y=0->1, x=0, z=0 (E_left on P_left)
    (1, 4),   // e9: y=0->1, x=1, z=0 (E_mid on P_mid)
    (2, 5),   // e10: y=0->1, x=2, z=0 (E_right on P_right)
    (6, 9),   // e11: y=0->1, x=0, z=1
    (7, 10),  // e12: y=0->1, x=1, z=1
    (8, 11),  // e13: y=0->1, x=2, z=1
    (0, 6),   // e14: z=0->1, x=0, y=0
    (1, 7),   // e15: z=0->1, x=1, y=0
    (2, 8),   // e16: z=0->1, x=2, y=0
    (3, 9),   // e17: z=0->1, x=0, y=1
    (4, 10),  // e18: z=0->1, x=1, y=1
    (5, 11),  // e19: z=0->1, x=2, y=1
];

const BRICK2_FACES: [[(usize, i8); 4]; 11] = [
    [(0, 1), (9, 1), (2, -1), (8, -1)],     // p0: xy left z=0
    [(1, 1), (10, 1), (3, -1), (9, -1)],    // p1: xy right z=0
    [(4, 1), (12, 1), (6, -1), (11, -1)],   // p2: xy left z=1
    [(5, 1), (13, 1), (7, -1), (12, -1)],   // p3: xy right z=1
    [(8, 1), (17, 1), (11, -1), (14, -1)],  // p4: yz P_left (x=0)
    [(9, 1), (18, 1), (12, -1), (15, -1)],  // p5: yz P_mid (x=1)
    [(10, 1), (19, 1), (13, -1), (16, -1)], // p6: yz P_right (x=2)
    [(0, 1), (15, 1), (4, -1), (14, -1)],   // p7: zx left y=0
    [(1, 1), (16, 1), (5, -1), (15, -1)],   // p8: zx right y=0
    [(2, 1), (18, 1), (6, -1), (17, -1)],   // p9: zx left y=1
    [(3, 1), (19, 1), (7, -1), (18, -1)],   // p10: zx right y=1
];

struct Brick2Gf3 {
    p3: [u64; 20],
}

impl Brick2Gf3 {
    fn new() -> Self {
        let mut p3 = [1u64; 20];
        for i in 1..20 {
            p3[i] = p3[i - 1] * 3;
        }
        Self { p3 }
    }

    #[inline]
    fn decode(&self, mut s: u64) -> [u8; 20] {
        let mut e = [0u8; 20];
        for slot in &mut e {
            *slot = (s % 3) as u8;
            s /= 3;
        }
        e
    }

    #[inline]
    fn encode(&self, e: &[u8; 20]) -> u64 {
        let mut acc = 0u64;
        for i in 0..20 {
            acc += (e[i] as u64) * self.p3[i];
        }
        acc
    }

    #[inline]
    fn edge_val(&self, s: u64, ei: usize) -> u8 {
        ((s / self.p3[ei]) % 3) as u8
    }

    fn gauss_val(&self, v: usize, s: u64) -> u8 {
        let e = self.decode(s);
        let mut g = 0i32;
        for (ei, &(u, w)) in BRICK2_EDGES.iter().enumerate() {
            if u == v {
                g += e[ei] as i32;
            } else if w == v {
                g -= e[ei] as i32;
            }
        }
        g.rem_euclid(3) as u8
    }

    fn plaq_shift(&self, f: usize, s: u64, dir: i8) -> u64 {
        let mut e = self.decode(s);
        for &(ei, sgn) in &BRICK2_FACES[f] {
            e[ei] = add_mod3(e[ei], sgn * dir);
        }
        self.encode(&e)
    }

    fn sp_elec(&self, psi: &SparseC64, g_sq: f64, sign: f64) -> SparseC64 {
        psi.iter()
            .map(|&(s, amp)| {
                let e = self.decode(s);
                let e_sq: usize = e.iter().map(|&x| elec_sq_mod3(x)).sum();
                let ph = C64::exp_i(-sign * 0.5 * g_sq * (e_sq as f64));
                (s, amp.mul(ph))
            })
            .collect()
    }

    fn sp_plaq(&self, psi: &SparseC64, f: usize, beta: f64, sign: f64) -> SparseC64 {
        let p0 = C64::exp_i(-sign * 2.0 * beta);
        let p1 = C64::exp_i(sign * beta);
        let a = p0.add(p1.scale(2.0)).scale(1.0 / 3.0);
        let b = p0.sub(p1).scale(1.0 / 3.0);
        let mut out = Vec::with_capacity(psi.len() * 3);
        for &(s, amp) in psi {
            out.push((s, amp.mul(a)));
            out.push((self.plaq_shift(f, s, 1), amp.mul(b)));
            out.push((self.plaq_shift(f, s, -1), amp.mul(b)));
        }
        sparse_compress_c(out)
    }

    fn sp_link_obs(&self, psi: &SparseC64, ei: usize) -> SparseC64 {
        let mut out = Vec::with_capacity(psi.len());
        for &(s, amp) in psi {
            let v = self.edge_val(s, ei) as f64;
            if v != 0.0 {
                out.push((s, amp.scale(v)));
            }
        }
        out
    }

    fn sp_gauss(&self, psi: &SparseC64, v: usize) -> SparseC64 {
        let mut out = Vec::with_capacity(psi.len());
        for &(s, amp) in psi {
            let gv = self.gauss_val(v, s) as f64;
            if gv != 0.0 {
                out.push((s, amp.scale(gv)));
            }
        }
        out
    }

    // Full 11-plaquette 3D brickwork beat U_brick = U_zx * U_yz * U_xy * U_elec.
    // For Heisenberg evolution U_brick^dag E_8 U_brick, note that U_zx and U_{p1,p2,p3,p5,p6}
    // commute with E_8 and cancel algebraically. We ALSO apply the exact full 11-plaquette
    // operator directly on sparse basis states (no algebraic shortcut) to verify numerically!
    fn sp_u_brick(&self, psi: &SparseC64, g_sq: f64, beta: f64) -> SparseC64 {
        let mut cur = self.sp_elec(psi, g_sq, 1.0);
        for f in 0..11 {
            cur = self.sp_plaq(&cur, f, beta, 1.0);
        }
        cur
    }

    fn sp_u_brick_dag(&self, psi: &SparseC64, g_sq: f64, beta: f64) -> SparseC64 {
        let mut cur = psi.clone();
        for f in (0..11).rev() {
            cur = self.sp_plaq(&cur, f, beta, -1.0);
        }
        self.sp_elec(&cur, g_sq, -1.0)
    }
}

// Non-Abelian Q_8 < SU(2) arithmetic matching Vibe.Base.Q8 identically:
// 0 = +1, 1 = -1, 2 = +i, 3 = -i, 4 = +j, 5 = -j, 6 = +k, 7 = -k.
#[inline]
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

#[inline]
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

#[inline]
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

fn q8_cube_face_group(u: &[usize; 12], f: usize) -> usize {
    let mut acc = 0usize;
    for &(ei, sgn) in &CUBE1_FACES[f] {
        let elem = if sgn == 1 { u[ei] } else { q8_inv(u[ei]) };
        acc = q8_mul(acc, elem);
    }
    acc
}

fn q8_cube_based_face_group(u: &[usize; 12], f: usize) -> usize {
    let raw = q8_cube_face_group(u, f);
    match f {
        0 | 2 | 4 => raw,
        1 => q8_mul(q8_mul(u[0], raw), q8_inv(u[0])),
        3 => q8_mul(q8_mul(u[4], raw), q8_inv(u[4])),
        _ => q8_mul(q8_mul(u[3], raw), q8_inv(u[3])),
    }
}

fn q8_max_diff_id2(g: usize) -> f64 {
    let m = q8_mat2(g);
    let id = q8_mat2(0);
    m.iter()
        .zip(id.iter())
        .map(|(a, b)| a.sub(*b).abs())
        .fold(0.0_f64, f64::max)
}

// Exact 32,768-dim maximal-tree physical Hilbert space for Q_8 < SU(2) on Q_3.
// Maximal tree T = {e0, e1, e3, e4, e5, e6, e7} fixed to +1.
// Co-tree edges (g_2, g_8, g_9, g_10, g_11) in Q_8^5.
const Q8_TREE_DIM: usize = 8 * 8 * 8 * 8 * 8; // 32,768

#[inline]
fn q8_pack5(g2: usize, g8: usize, g9: usize, g10: usize, g11: usize) -> usize {
    ((((g2 * 8 + g8) * 8 + g9) * 8 + g10) * 8) + g11
}

#[inline]
fn q8_unpack5(idx: usize) -> [usize; 5] {
    let g11 = idx & 7;
    let g10 = (idx >> 3) & 7;
    let g9 = (idx >> 6) & 7;
    let g8 = (idx >> 9) & 7;
    let g2 = (idx >> 12) & 7;
    [g2, g8, g9, g10, g11]
}

// Action of h in Q_8 along edge e in 0..12 in maximal tree gauge T = {0,1,3,4,5,6,7}:
// Every single one of the 12 edges acts freely on Q_8^5 (4,096 disjoint 8-element orbits).
#[inline]
fn q8_edge_shift(edge: usize, h: usize, g: [usize; 5]) -> [usize; 5] {
    let hi = q8_inv(h);
    let [g2, g8, g9, g10, g11] = g;
    match edge {
        // Co-tree edges
        2 => [q8_mul(h, g2), g8, g9, g10, g11],
        8 => [g2, q8_mul(h, g8), g9, g10, g11],
        9 => [g2, g8, q8_mul(h, g9), g10, g11],
        10 => [g2, g8, g9, q8_mul(h, g10), g11],
        11 => [g2, g8, g9, g10, q8_mul(h, g11)],
        // Tree edge cuts restoring U_e = +1 by subtree gauge shift h on V_1(e):
        4 => [g2, q8_mul(h, g8), g9, g10, q8_mul(h, g11)], // V1 = {4}
        5 => [g2, q8_mul(g8, hi), q8_mul(h, g9), g10, g11], // V1 = {5}
        6 => [g2, g8, g9, q8_mul(h, g10), q8_mul(g11, hi)], // V1 = {6}
        7 => [g2, g8, q8_mul(g9, hi), q8_mul(g10, hi), g11], // V1 = {7}
        3 => [q8_mul(h, g2), g8, g9, q8_mul(h, g10), q8_mul(g11, hi)], // V1 = {2, 6}
        1 => [q8_mul(g2, hi), g8, q8_mul(g9, hi), q8_mul(g10, hi), g11], // V1 = {3, 7}
        _ => [
            q8_mul(g2, hi),
            q8_mul(g8, hi),
            q8_mul(q8_mul(h, g9), hi),
            q8_mul(g10, hi),
            g11,
        ], // e0: V1 = {1, 3, 5, 7}
    }
}

// Exact 8x8 Cayley-Laplacian unitary K(t) = exp(-i t L) on Q_8,
// where L = (3/2) I - (1/4) sum_{h in {+-i, +-j, +-k}} L_h.
fn build_q8_cayley_unitary(t: f64) -> [C64; 64] {
    let mut h_mat = vec![C64::ZERO; 64];
    for g in 0..8 {
        h_mat[g * 8 + g] = C64::new(1.5, 0.0);
        for s in 2..8 {
            let row = q8_mul(s, g);
            h_mat[row * 8 + g] = h_mat[row * 8 + g].add(C64::new(-0.25, 0.0));
        }
    }
    let eig = hermitian_eigh(&h_mat, 8);
    let mut k_mat = [C64::ZERO; 64];
    for i in 0..8 {
        for j in 0..8 {
            let mut acc = C64::ZERO;
            for m in 0..8 {
                let ph = C64::exp_i(-t * eig.evals[m]);
                acc = acc.add(eig.evecs[i * 8 + m].mul(ph).mul(eig.evecs[j * 8 + m].conj()));
            }
            k_mat[i * 8 + j] = acc;
        }
    }
    k_mat
}

fn apply_q8_edge_unitary(psi: &[C64], edge: usize, k_mat: &[C64; 64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; Q8_TREE_DIM];
    let mut visited = vec![false; Q8_TREE_DIM];
    for idx in 0..Q8_TREE_DIM {
        if visited[idx] {
            continue;
        }
        let g0 = q8_unpack5(idx);
        let mut orbit = [0usize; 8];
        let mut vals = [C64::ZERO; 8];
        for h in 0..8 {
            let gh = q8_edge_shift(edge, h, g0);
            let oi = q8_pack5(gh[0], gh[1], gh[2], gh[3], gh[4]);
            orbit[h] = oi;
            visited[oi] = true;
            vals[h] = psi[oi];
        }
        for i in 0..8 {
            let mut acc = C64::ZERO;
            for j in 0..8 {
                acc = acc.add(k_mat[i * 8 + j].mul(vals[j]));
            }
            out[orbit[i]] = acc;
        }
    }
    out
}

fn build_q8_mag_phases(beta: f64, sign: f64) -> Vec<C64> {
    let mut phases = vec![C64::ONE; Q8_TREE_DIM];
    for idx in 0..Q8_TREE_DIM {
        let [g2, g8, g9, g10, g11] = q8_unpack5(idx);
        let w0 = g2;
        let w1 = q8_inv(g9);
        let w2 = q8_inv(g8);
        let w3 = q8_mul(q8_mul(g8, g9), q8_mul(q8_inv(g10), q8_inv(g11)));
        let w4 = g11;
        let w5 = q8_mul(g10, q8_inv(g2));
        let sum_tr = q8_re_trace(w0)
            + q8_re_trace(w1)
            + q8_re_trace(w2)
            + q8_re_trace(w3)
            + q8_re_trace(w4)
            + q8_re_trace(w5);
        phases[idx] = C64::exp_i(sign * beta * sum_tr);
    }
    phases
}

fn apply_q8_3d_beat(psi: &[C64], k_elec: &[C64; 64], mag_phases: &[C64]) -> Vec<C64> {
    let mut cur = psi.to_vec();
    for edge in 0..12 {
        cur = apply_q8_edge_unitary(&cur, edge, k_elec);
    }
    for i in 0..Q8_TREE_DIM {
        cur[i] = cur[i].mul(mag_phases[i]);
    }
    cur
}

fn apply_q8_3d_beat_dag(psi: &[C64], k_elec_dag: &[C64; 64], mag_phases_dag: &[C64]) -> Vec<C64> {
    let mut cur = vec![C64::ZERO; Q8_TREE_DIM];
    for i in 0..Q8_TREE_DIM {
        cur[i] = psi[i].mul(mag_phases_dag[i]);
    }
    for edge in (0..12).rev() {
        cur = apply_q8_edge_unitary(&cur, edge, k_elec_dag);
    }
    cur
}

fn apply_q8_residual_gauge(psi: &[C64], k: usize) -> Vec<C64> {
    let ki = q8_inv(k);
    let mut out = vec![C64::ZERO; Q8_TREE_DIM];
    for idx in 0..Q8_TREE_DIM {
        let [g2, g8, g9, g10, g11] = q8_unpack5(idx);
        let dst = q8_pack5(
            q8_mul(q8_mul(k, g2), ki),
            q8_mul(q8_mul(k, g8), ki),
            q8_mul(q8_mul(k, g9), ki),
            q8_mul(q8_mul(k, g10), ki),
            q8_mul(q8_mul(k, g11), ki),
        );
        out[dst] = psi[idx];
    }
    out
}

// Re-index Q_8^5 state vector into exact orthogonal-plane bipartition:
// A = (W_0, W_3) (xy plane, dim 64) x B = (W_4, W_1, W_2) (yz+zx planes, dim 512).
fn q8_xy_vs_yzzx_entropy_bits(psi: &[C64]) -> f64 {
    let mut psi_ab = vec![C64::ZERO; Q8_TREE_DIM];
    for idx in 0..Q8_TREE_DIM {
        let [g2, g8, g9, g10, g11] = q8_unpack5(idx);
        let w0 = g2;
        let w1 = q8_inv(g9);
        let w2 = q8_inv(g8);
        let w3 = q8_mul(q8_mul(g8, g9), q8_mul(q8_inv(g10), q8_inv(g11)));
        let w4 = g11;
        let a_idx = w0 * 8 + w3;
        let b_idx = (w4 * 8 + w1) * 8 + w2;
        psi_ab[a_idx * 512 + b_idx] = psi[idx];
    }
    von_neumann_entropy_bits(&psi_ab, 64, 512)
}

struct Part1Result {
    zeta9_star_ring_exact: bool,
    cyc_init_amp_non_eisenstein: [i64; 6],
    cube1_verts: usize,
    cube1_edges: usize,
    cube1_plaquettes: usize,
    cube1_full_dim: u64,
    cube1_physical_gauss_dim: usize,
    cube1_unitarity_err: f64,
    cube1_exhaustive_243_unitarity_err: Option<f64>,
    cube1_all8_gauss_comm_err: f64,
    cube1_disjoint_plane_plaq_comm_err: f64,
    cube1_bianchi_6face_mod3_err: i32,
    cube1_bianchi_6face_int_err: i32,
    cube1_bianchi_open5_defect_mod3: i32,
    cube1_bianchi_open5_defect_int: i32,
    cube1_entanglement_xy_vs_yzzx_bits_coupled: f64,
    cube1_entanglement_xy_vs_yzzx_bits_beta0: f64,
    cube1_cyc_beats_tested: usize,
    cube1_cyc_norm_preserved_exact: bool,
    cube1_cyc_reversal_exact_zero: bool,
    cube1_cyc_all8_gauss_preserved_exact: bool,
    cube1_cyc_max_float_rev_err: f64,
    brick2_verts: usize,
    brick2_edges: usize,
    brick2_plaquettes: usize,
    brick2_full_dim: u64,
    brick2_states_checked: usize,
    brick2_unitarity_err: f64,
    brick2_all12_gauss_comm_err: f64,
    brick2_disjoint_pleft_pright_comm_err: f64,
    brick2_outside_cone_e8_e10_err: f64,
    brick2_outside_cone_all_pright_err: f64,
    brick2_inside_cone_e8_e9_l2_comm: f64,
    brick2_inside_cone_e8_e9_max_comm: f64,
    brick2_inside_cone_pi2_e8_e9_l2_comm: f64,
    brick2_exhaustive_sample_lightcone_err: Option<f64>,
    q8_cube_tree_dim: usize,
    q8_cube_nonabelian_comm_frob_sq: f64,
    q8_cube_bianchi_6face_err: f64,
    q8_cube_exhaustive_32768_bianchi_err: Option<f64>,
    q8_cube_bianchi_misordered_err: f64,
    q8_cube_bianchi_broken5_err: f64,
    q8_cube_all8_local_gauge_trace_err: f64,
    q8_cube_unitarity_err: f64,
    q8_cube_residual_gauge_comm_err: f64,
    q8_cube_entanglement_xy_vs_yzzx_bits_coupled: f64,
    q8_cube_entanglement_xy_vs_yzzx_bits_beta0: f64,
}

fn run_part1(smoke: bool) -> Part1Result {
    let zeta9_star_ring_exact = verify_zeta9_star_ring();
    let cyc_init_amp_non_eisenstein = [1_i64, 1, -1, 0, 0, 1];

    // -------------------------------------------------------------------------
    // A. 3D Unit Cube Q_3 (2 x 2 x 2) GF(3) Dynamical Gauge QCA (531,441 full / 243 physical)
    // -------------------------------------------------------------------------
    let c1 = Cube1Gf3::new();
    let g_sq = 1.4_f64;
    let beta = 0.65_f64;

    // Build exact 243-state Gauss-zero physical basis via the 5 independent faces:
    // A = (n_f0, n_f3) in {0,1,2}^2 (xy plane, dim 9),
    // B = (n_f4, n_f1, n_f2) in {0,1,2}^3 (yz+zx planes, dim 27).
    let mut phys_states = Vec::with_capacity(243);
    let mut phys_map = vec![usize::MAX; 531_441];
    for n0 in 0u8..3 {
        for n3 in 0u8..3 {
            for n4 in 0u8..3 {
                for n1 in 0u8..3 {
                    for n2 in 0u8..3 {
                        let mut s = 0u64;
                        for _ in 0..n0 {
                            s = c1.plaq_shift(0, s, 1);
                        }
                        for _ in 0..n3 {
                            s = c1.plaq_shift(3, s, 1);
                        }
                        for _ in 0..n4 {
                            s = c1.plaq_shift(4, s, 1);
                        }
                        for _ in 0..n1 {
                            s = c1.plaq_shift(1, s, 1);
                        }
                        for _ in 0..n2 {
                            s = c1.plaq_shift(2, s, 1);
                        }
                        assert!(c1.all_gauss_zero(s), "Physical basis state failed Gauss law");
                        let idx = phys_states.len();
                        assert_eq!(phys_map[s as usize], usize::MAX, "Duplicate physical state");
                        phys_map[s as usize] = idx;
                        phys_states.push(s);
                    }
                }
            }
        }
    }
    assert_eq!(phys_states.len(), 243);

    // Exhaustive Bianchi & Gauss-sector count check in full mode
    let mut cube1_bianchi_6face_mod3_err = 0i32;
    let mut cube1_bianchi_6face_int_err = 0i32;
    if !smoke {
        let mut gauss_zero_count = 0usize;
        for s in 0u64..531_441 {
            if c1.all_gauss_zero(s) {
                gauss_zero_count += 1;
            }
            if s % 97 == 0 {
                let e = c1.decode(s);
                let sum6: i32 = (0..6).map(|f| c1.face_flux_z(f, &e)).sum();
                cube1_bianchi_6face_int_err = cube1_bianchi_6face_int_err.max(sum6.abs());
                cube1_bianchi_6face_mod3_err =
                    cube1_bianchi_6face_mod3_err.max(sum6.rem_euclid(3));
            }
        }
        assert_eq!(gauss_zero_count, 243);
    } else {
        for k in 0u64..256 {
            let s = (k * 2069) % 531_441;
            let e = c1.decode(s);
            let sum6: i32 = (0..6).map(|f| c1.face_flux_z(f, &e)).sum();
            cube1_bianchi_6face_int_err = cube1_bianchi_6face_int_err.max(sum6.abs());
            cube1_bianchi_6face_mod3_err = cube1_bianchi_6face_mod3_err.max(sum6.rem_euclid(3));
        }
    }

    // Open-5-face broken Bianchi negative control (A_2 = 1, all others 0 -> sum_{f=0..4} B_f = +1)
    let mut e_open5 = [0u8; 12];
    e_open5[2] = 1;
    let sum5_open: i32 = (0..5).map(|f| c1.face_flux_z(f, &e_open5)).sum();
    let cube1_bianchi_open5_defect_int = sum5_open.abs();
    let cube1_bianchi_open5_defect_mod3 = sum5_open.rem_euclid(3);

    // Unitarity, all-8-vertex Gauss commutation (including non-zero charge sectors!),
    // and disjoint opposite-face commutativity
    let mut cube1_unitarity_err = 0.0_f64;
    let mut cube1_all8_gauss_comm_err = 0.0_f64;
    let mut cube1_disjoint_plane_plaq_comm_err = 0.0_f64;

    let mut test_c1_states: Vec<u64> = if smoke {
        vec![
            phys_states[0],
            phys_states[17],
            phys_states[85],
            phys_states[211],
            1,        // charged sector G_v != 0
            3 + 81,   // charged sector
            2 + 243,  // charged sector
            729 + 27, // charged sector
        ]
    } else {
        let mut all = phys_states.clone();
        // Add 16 deterministic charged-sector states with nonzero Gauss eigenvalues
        for k in 0u64..16 {
            all.push((k * 31_337 + 1) % 531_441);
        }
        all
    };
    test_c1_states.sort_unstable();
    test_c1_states.dedup();

    for (idx_s, &s) in test_c1_states.iter().enumerate() {
        let b = vec![(s, C64::ONE)];
        let ub = c1.sp_u3d(&b, g_sq, beta);
        let udub = c1.sp_u3d_dag(&ub, g_sq, beta);
        let udb = c1.sp_u3d_dag(&b, g_sq, beta);
        let uudb = c1.sp_u3d(&udb, g_sq, beta);
        cube1_unitarity_err = cube1_unitarity_err
            .max(sparse_max_diff_c(&udub, &b))
            .max(sparse_max_diff_c(&uudb, &b));

        for v in 0..8 {
            let g_ub = c1.sp_gauss(&ub, v);
            let g_b = c1.sp_gauss(&b, v);
            let u_gb = c1.sp_u3d(&g_b, g_sq, beta);
            cube1_all8_gauss_comm_err =
                cube1_all8_gauss_comm_err.max(sparse_max_diff_c(&g_ub, &u_gb));
        }

        if idx_s < 12 {
            for &(fa, fb) in &[(0usize, 3usize), (4, 1), (2, 5)] {
                let ab = c1.sp_plaq(&c1.sp_plaq(&b, fb, beta, 1.0), fa, beta, 1.0);
                let ba = c1.sp_plaq(&c1.sp_plaq(&b, fa, beta, 1.0), fb, beta, 1.0);
                cube1_disjoint_plane_plaq_comm_err =
                    cube1_disjoint_plane_plaq_comm_err.max(sparse_max_diff_c(&ab, &ba));
            }
        }
    }

    let cube1_exhaustive_243_unitarity_err = if smoke {
        None
    } else {
        Some(cube1_unitarity_err)
    };

    // Orthogonal-plane entanglement: xy (dim 9) vs yz+zx (dim 27) after 2 beats from |0,...,0>
    let psi0_c1 = vec![(0u64, C64::ONE)];
    let psi_c1_coupled = c1.sp_u3d(&c1.sp_u3d(&psi0_c1, g_sq, beta), g_sq, beta);
    let psi_c1_beta0 = c1.sp_u3d(&c1.sp_u3d(&psi0_c1, g_sq, 0.0), g_sq, 0.0);

    let to_dense_243 = |sp: &SparseC64| -> Vec<C64> {
        let mut dense = vec![C64::ZERO; 243];
        for &(s, amp) in sp {
            let p_idx = phys_map[s as usize];
            assert_ne!(p_idx, usize::MAX, "State escaped physical Gauss-zero sector");
            dense[p_idx] = amp;
        }
        dense
    };
    let dense_c1_coupled = to_dense_243(&psi_c1_coupled);
    let dense_c1_beta0 = to_dense_243(&psi_c1_beta0);
    let cube1_entanglement_xy_vs_yzzx_bits_coupled =
        von_neumann_entropy_bits(&dense_c1_coupled, 9, 27);
    let cube1_entanglement_xy_vs_yzzx_bits_beta0 =
        von_neumann_entropy_bits(&dense_c1_beta0, 9, 27);

    // Exact non-Eisenstein Z[zeta_9][1/6] BigInt 6+6 beat 3D brickwork reversibility
    let cyc_beats = if smoke { 3 } else { 6 };
    let amp0 = NinthLoc6Big {
        num: NinthBig::from_i64(cyc_init_amp_non_eisenstein),
        e2: 0,
        e3: 0,
    };
    let amp1 = NinthLoc6Big {
        num: NinthBig::from_i64([2, -1, 0, 0, 1, 0]),
        e2: 0,
        e3: 0,
    };
    let s_p0 = c1.plaq_shift(0, 0, 1);
    let init_cyc: SparseCyc64 = sparse_compress_cyc(vec![(0u64, amp0.clone()), (s_p0, amp1.clone())]);
    let init_cyc_norm = Cube1Gf3::sp_cyc_norm_sq(&init_cyc);
    let mut cur_cyc = init_cyc.clone();
    let mut cube1_cyc_norm_preserved_exact = true;
    let mut cube1_cyc_all8_gauss_preserved_exact = true;
    for _ in 0..cyc_beats {
        cur_cyc = c1.sp_cyc_u3d(&cur_cyc, 1);
        if !Cube1Gf3::sp_cyc_norm_sq(&cur_cyc).eq_exact(&init_cyc_norm) {
            cube1_cyc_norm_preserved_exact = false;
        }
        for &(s, _) in &cur_cyc {
            if !c1.all_gauss_zero(s) {
                cube1_cyc_all8_gauss_preserved_exact = false;
            }
        }
    }
    for _ in 0..cyc_beats {
        cur_cyc = c1.sp_cyc_u3d_inv(&cur_cyc, 1);
    }
    let cube1_cyc_reversal_exact_zero = cur_cyc.len() == init_cyc.len()
        && cur_cyc
            .iter()
            .zip(init_cyc.iter())
            .all(|((s1, a1), (s2, a2))| s1 == s2 && a1.eq_exact(a2));
    let mut cube1_cyc_max_float_rev_err = 0.0_f64;
    if cur_cyc.len() != init_cyc.len() {
        cube1_cyc_max_float_rev_err = 1.0;
    } else {
        for ((s1, a1), (s2, a2)) in cur_cyc.iter().zip(init_cyc.iter()) {
            if s1 != s2 {
                cube1_cyc_max_float_rev_err = 1.0;
            } else {
                cube1_cyc_max_float_rev_err =
                    cube1_cyc_max_float_rev_err.max(a1.to_c64().sub(a2.to_c64()).abs());
            }
        }
    }

    // -------------------------------------------------------------------------
    // B. 3D 2-Cube Brick (3 x 2 x 2): 12 vertices, 20 edges, 11 plaquettes & Strict 3D Light Cone
    // -------------------------------------------------------------------------
    let b2 = Brick2Gf3::new();
    let brick_full_dim = pow3_u64(20);
    let n_brick_states = if smoke { 8usize } else { 32usize };
    let mut brick_states = Vec::with_capacity(n_brick_states);
    brick_states.push(0u64);
    for k in 1..n_brick_states {
        let mut s = 0u64;
        let mut x = (k as u64).wrapping_mul(2_654_435_761) ^ 0x5a5a_1234;
        for ei in 0..20 {
            let d = (x % 3) as u64;
            x = x / 3 + (k as u64) * 17 + (ei as u64) * 5;
            s += d * b2.p3[ei];
        }
        brick_states.push(s % brick_full_dim);
    }

    let mut brick2_unitarity_err = 0.0_f64;
    let mut brick2_all12_gauss_comm_err = 0.0_f64;
    let mut brick2_disjoint_pleft_pright_comm_err = 0.0_f64;
    let mut brick2_outside_cone_e8_e10_err = 0.0_f64;
    let mut brick2_outside_cone_all_pright_err = 0.0_f64;
    let mut brick2_inside_cone_e8_e9_l2_comm = 0.0_f64;
    let mut brick2_inside_cone_e8_e9_max_comm = 0.0_f64;

    // Full 11-plaquette U_brick on 1 basis state expands to at most 3^11 = 177,147 states.
    // Run the full un-shortcut 11-plaquette U_brick directly on 2 states in smoke (4 in full),
    // plus exact factored 2-plaquette-layer and 6-plaquette-cube checks across all brick states.
    let full_11_count = if smoke { 2usize } else { 4usize };
    let beta_lc = 0.85_f64;
    for (idx_s, &s) in brick_states.iter().enumerate() {
        let basis = vec![(s, C64::ONE)];

        // Disjoint P_left (p4) and P_right (p6) commutation
        let p46 = b2.sp_plaq(&b2.sp_plaq(&basis, 6, beta_lc, 1.0), 4, beta_lc, 1.0);
        let p64 = b2.sp_plaq(&b2.sp_plaq(&basis, 4, beta_lc, 1.0), 6, beta_lc, 1.0);
        brick2_disjoint_pleft_pright_comm_err =
            brick2_disjoint_pleft_pright_comm_err.max(sparse_max_diff_c(&p46, &p64));

        // 4-plaquette local test (left xy p0, right xy p1, P_left p4, P_right p6) + U_elec across all brick_states
        let apply_local6 = |v: &SparseC64| -> SparseC64 {
            let v1 = b2.sp_elec(v, g_sq, 1.0);
            let v2 = b2.sp_plaq(&v1, 0, beta_lc, 1.0);
            let v3 = b2.sp_plaq(&v2, 1, beta_lc, 1.0);
            let v4 = b2.sp_plaq(&v3, 4, beta_lc, 1.0);
            let v5 = b2.sp_plaq(&v4, 6, beta_lc, 1.0);
            let v6 = b2.sp_plaq(&v5, 7, beta_lc, 1.0);
            b2.sp_plaq(&v6, 8, beta_lc, 1.0)
        };
        let apply_local6_dag = |v: &SparseC64| -> SparseC64 {
            let v1 = b2.sp_plaq(v, 8, beta_lc, -1.0);
            let v2 = b2.sp_plaq(&v1, 7, beta_lc, -1.0);
            let v3 = b2.sp_plaq(&v2, 6, beta_lc, -1.0);
            let v4 = b2.sp_plaq(&v3, 4, beta_lc, -1.0);
            let v5 = b2.sp_plaq(&v4, 1, beta_lc, -1.0);
            let v6 = b2.sp_plaq(&v5, 0, beta_lc, -1.0);
            b2.sp_elec(&v6, g_sq, -1.0)
        };

        let u6_b = apply_local6(&basis);
        let u6d_u6_b = apply_local6_dag(&u6_b);
        brick2_unitarity_err = brick2_unitarity_err.max(sparse_max_diff_c(&u6d_u6_b, &basis));

        for v in 0..12 {
            let g_ub = b2.sp_gauss(&u6_b, v);
            let u_gb = apply_local6(&b2.sp_gauss(&basis, v));
            brick2_all12_gauss_comm_err =
                brick2_all12_gauss_comm_err.max(sparse_max_diff_c(&g_ub, &u_gb));
        }

        // Exact Heisenberg E_8 (x=0 on P_left) under full 11-plaquette U_brick = U_zx U_yz U_xy U_elec
        // Note: on full_11_count states we literally run ALL 11 plaquettes forward and backward!
        if idx_s < full_11_count {
            let u_full = b2.sp_u_brick(&basis, g_sq, beta_lc);
            let ud_u_full = b2.sp_u_brick_dag(&u_full, g_sq, beta_lc);
            brick2_unitarity_err =
                brick2_unitarity_err.max(sparse_max_diff_c(&ud_u_full, &basis));

            for v in 0..12 {
                let g_uf = b2.sp_gauss(&u_full, v);
                let uf_g = b2.sp_u_brick(&b2.sp_gauss(&basis, v), g_sq, beta_lc);
                brick2_all12_gauss_comm_err =
                    brick2_all12_gauss_comm_err.max(sparse_max_diff_c(&g_uf, &uf_g));
            }

            let heis_e8 = b2.sp_u_brick_dag(&b2.sp_link_obs(&u_full, 8), g_sq, beta_lc);
            for &e_r in &[10usize, 13, 16, 19] {
                let lhs = b2.sp_link_obs(&heis_e8, e_r);
                let er_b = b2.sp_link_obs(&basis, e_r);
                let rhs = if er_b.is_empty() {
                    Vec::new()
                } else {
                    let u_er = b2.sp_u_brick(&er_b, g_sq, beta_lc);
                    b2.sp_u_brick_dag(&b2.sp_link_obs(&u_er, 8), g_sq, beta_lc)
                };
                let diff = sparse_max_diff_c(&lhs, &rhs);
                if e_r == 10 {
                    brick2_outside_cone_e8_e10_err = brick2_outside_cone_e8_e10_err.max(diff);
                }
                brick2_outside_cone_all_pright_err =
                    brick2_outside_cone_all_pright_err.max(diff);
            }

            // Inside-cone adjacent edge E_9 (x=1 on P_mid, sharing p0 with e8)
            let lhs9 = b2.sp_link_obs(&heis_e8, 9);
            let e9_b = b2.sp_link_obs(&basis, 9);
            let rhs9 = if e9_b.is_empty() {
                Vec::new()
            } else {
                let u_e9 = b2.sp_u_brick(&e9_b, g_sq, beta_lc);
                b2.sp_u_brick_dag(&b2.sp_link_obs(&u_e9, 8), g_sq, beta_lc)
            };
            brick2_inside_cone_e8_e9_l2_comm =
                brick2_inside_cone_e8_e9_l2_comm.max(sparse_l2_diff_c(&lhs9, &rhs9));
            brick2_inside_cone_e8_e9_max_comm =
                brick2_inside_cone_e8_e9_max_comm.max(sparse_max_diff_c(&lhs9, &rhs9));
        } else {
            // Across all remaining states, check the 6-plaquette light cone (which includes all planes)
            let heis_e8 = apply_local6_dag(&b2.sp_link_obs(&u6_b, 8));
            for &e_r in &[10usize, 13, 16, 19] {
                let lhs = b2.sp_link_obs(&heis_e8, e_r);
                let er_b = b2.sp_link_obs(&basis, e_r);
                let rhs = if er_b.is_empty() {
                    Vec::new()
                } else {
                    apply_local6_dag(&b2.sp_link_obs(&apply_local6(&er_b), 8))
                };
                let diff = sparse_max_diff_c(&lhs, &rhs);
                if e_r == 10 {
                    brick2_outside_cone_e8_e10_err = brick2_outside_cone_e8_e10_err.max(diff);
                }
                brick2_outside_cone_all_pright_err =
                    brick2_outside_cone_all_pright_err.max(diff);
            }
            let lhs9 = b2.sp_link_obs(&heis_e8, 9);
            let e9_b = b2.sp_link_obs(&basis, 9);
            let rhs9 = if e9_b.is_empty() {
                Vec::new()
            } else {
                apply_local6_dag(&b2.sp_link_obs(&apply_local6(&e9_b), 8))
            };
            brick2_inside_cone_e8_e9_l2_comm =
                brick2_inside_cone_e8_e9_l2_comm.max(sparse_l2_diff_c(&lhs9, &rhs9));
            brick2_inside_cone_e8_e9_max_comm =
                brick2_inside_cone_e8_e9_max_comm.max(sparse_max_diff_c(&lhs9, &rhs9));
        }
    }

    // Explicit Lean-matched inside-cone witness at (g_sq = 0, beta = pi/2) on |0...0>
    let brick2_inside_cone_pi2_e8_e9_l2_comm = {
        let basis0 = vec![(0u64, C64::ONE)];
        let u0 = b2.sp_u_brick(&basis0, 0.0, 0.5 * PI);
        let heis0 = b2.sp_u_brick_dag(&b2.sp_link_obs(&u0, 8), 0.0, 0.5 * PI);
        let lhs9 = b2.sp_link_obs(&heis0, 9);
        let rhs9 = Vec::new(); // E_9 |0> = 0
        sparse_l2_diff_c(&lhs9, &rhs9)
    };

    let brick2_exhaustive_sample_lightcone_err = if smoke {
        None
    } else {
        Some(brick2_outside_cone_all_pright_err)
    };

    // -------------------------------------------------------------------------
    // C. 3D Cube Non-Abelian Q_8 < SU(2) Dynamical Gauge QCA (8^5 = 32,768-dim Tree Space)
    // -------------------------------------------------------------------------
    let mi = q8_mat2(2);
    let mj = q8_mat2(4);
    let mij = mat_mul_c(&mi, &mj, 2);
    let mji = mat_mul_c(&mj, &mi, 2);
    let q8_cube_nonabelian_comm_frob_sq: f64 = mij
        .iter()
        .zip(mji.iter())
        .map(|(a, b)| a.sub(*b).norm_sq())
        .sum();

    // 6-face non-Abelian path-ordered Bianchi closure + all-8-vertex gauge invariance on full Q_8^12
    let mut q8_cube_bianchi_6face_err = 0.0_f64;
    let mut q8_cube_all8_local_gauge_trace_err = 0.0_f64;
    for k in 0usize..64 {
        let mut u = [0usize; 12];
        let mut g_v = [0usize; 8];
        for e in 0..12 {
            u[e] = (k * 5 + e * 3 + 1) % 8;
        }
        for v in 0..8 {
            g_v[v] = (k * 7 + v * 5 + 2) % 8;
        }
        let mut prod6 = 0usize;
        for f in 0..6 {
            prod6 = q8_mul(prod6, q8_cube_based_face_group(&u, f));
        }
        q8_cube_bianchi_6face_err = q8_cube_bianchi_6face_err.max(q8_max_diff_id2(prod6));

        let mut u_g = [0usize; 12];
        for e in 0..12 {
            let (src, dst) = CUBE1_EDGES[e];
            u_g[e] = q8_mul(q8_mul(g_v[src], u[e]), q8_inv(g_v[dst]));
        }
        for f in 0..6 {
            let tr1 = q8_re_trace(q8_cube_face_group(&u, f));
            let tr2 = q8_re_trace(q8_cube_face_group(&u_g, f));
            q8_cube_all8_local_gauge_trace_err =
                q8_cube_all8_local_gauge_trace_err.max((tr1 - tr2).abs());
        }
        let mut prod6_g = 0usize;
        for f in 0..6 {
            prod6_g = q8_mul(prod6_g, q8_cube_based_face_group(&u_g, f));
        }
        q8_cube_bianchi_6face_err = q8_cube_bianchi_6face_err.max(q8_max_diff_id2(prod6_g));
    }

    // Exhaustive all-32,768 tree-gauge Q_8^5 6-face Bianchi check in full mode
    let q8_cube_exhaustive_32768_bianchi_err = if smoke {
        None
    } else {
        let mut max_err = 0.0_f64;
        for idx in 0..Q8_TREE_DIM {
            let [g2, g8, g9, g10, g11] = q8_unpack5(idx);
            let mut u = [0usize; 12];
            u[2] = g2;
            u[8] = g8;
            u[9] = g9;
            u[10] = g10;
            u[11] = g11;
            let mut prod6 = 0usize;
            for f in 0..6 {
                prod6 = q8_mul(prod6, q8_cube_based_face_group(&u, f));
            }
            max_err = max_err.max(q8_max_diff_id2(prod6));
        }
        Some(max_err)
    };

    // Mis-ordered non-Abelian control (e7=+i, e8=+j, e10=+k): B0 B2 B1 B3 B4 B5 = -I_2 (diff 2.0)
    let mut u_mis = [0usize; 12];
    u_mis[7] = 2;
    u_mis[8] = 4;
    u_mis[10] = 6;
    let b_mis: [usize; 6] = [
        q8_cube_based_face_group(&u_mis, 0),
        q8_cube_based_face_group(&u_mis, 1),
        q8_cube_based_face_group(&u_mis, 2),
        q8_cube_based_face_group(&u_mis, 3),
        q8_cube_based_face_group(&u_mis, 4),
        q8_cube_based_face_group(&u_mis, 5),
    ];
    let canon_mis = q8_mul(
        q8_mul(q8_mul(b_mis[0], b_mis[1]), q8_mul(b_mis[2], b_mis[3])),
        q8_mul(b_mis[4], b_mis[5]),
    );
    assert_eq!(canon_mis, 0, "Canonical order must close to +1");
    let swapped_mis = q8_mul(
        q8_mul(q8_mul(b_mis[0], b_mis[2]), q8_mul(b_mis[1], b_mis[3])),
        q8_mul(b_mis[4], b_mis[5]),
    );
    assert_eq!(swapped_mis, 1, "Mis-ordered control must equal -1");
    let q8_cube_bianchi_misordered_err = q8_max_diff_id2(swapped_mis);

    // Broken-5-face control (e2 = -1, all others +1): B0 B1 B2 B3 B4 = -I_2 (diff 2.0)
    let mut u_brk = [0usize; 12];
    u_brk[2] = 1;
    let mut prod5_brk = 0usize;
    for f in 0..5 {
        prod5_brk = q8_mul(prod5_brk, q8_cube_based_face_group(&u_brk, f));
    }
    assert_eq!(prod5_brk, 1, "Broken 5-face control must equal -1");
    let q8_cube_bianchi_broken5_err = q8_max_diff_id2(prod5_brk);

    // Exact 32,768-dim Q_8 3D cube unitary QCA evolution
    let k_elec = build_q8_cayley_unitary(0.5 * g_sq);
    let k_elec_dag = build_q8_cayley_unitary(-0.5 * g_sq);
    let mag_coupled = build_q8_mag_phases(beta, 1.0);
    let mag_coupled_dag = build_q8_mag_phases(beta, -1.0);
    let mag_beta0 = vec![C64::ONE; Q8_TREE_DIM];

    // Non-trivial deterministic probe state for unitarity and residual Q_8 gauge commutation
    let mut probe = vec![C64::ZERO; Q8_TREE_DIM];
    probe[q8_pack5(2, 4, 6, 3, 5)] = C64::new(0.6, 0.0);
    probe[q8_pack5(0, 1, 2, 4, 6)] = C64::new(0.0, 0.8);

    let u_probe = apply_q8_3d_beat(&probe, &k_elec, &mag_coupled);
    let ud_u_probe = apply_q8_3d_beat_dag(&u_probe, &k_elec_dag, &mag_coupled_dag);
    let ud_probe = apply_q8_3d_beat_dag(&probe, &k_elec_dag, &mag_coupled_dag);
    let u_ud_probe = apply_q8_3d_beat(&ud_probe, &k_elec, &mag_coupled);
    let mut q8_cube_unitarity_err = 0.0_f64;
    for i in 0..Q8_TREE_DIM {
        q8_cube_unitarity_err = q8_cube_unitarity_err
            .max(ud_u_probe[i].sub(probe[i]).abs())
            .max(u_ud_probe[i].sub(probe[i]).abs());
    }

    let mut q8_cube_residual_gauge_comm_err = 0.0_f64;
    for k in 0..8 {
        let g_u_probe = apply_q8_residual_gauge(&u_probe, k);
        let g_probe = apply_q8_residual_gauge(&probe, k);
        let u_g_probe = apply_q8_3d_beat(&g_probe, &k_elec, &mag_coupled);
        for i in 0..Q8_TREE_DIM {
            q8_cube_residual_gauge_comm_err =
                q8_cube_residual_gauge_comm_err.max(g_u_probe[i].sub(u_g_probe[i]).abs());
        }
    }

    // Orthogonal-plane entanglement from exact electric vacuum |E=0> = (1/sqrt(32768)) sum |g>
    let inv_sqrt_q8 = 1.0 / (Q8_TREE_DIM as f64).sqrt();
    let psi0_q8_evac = vec![C64::new(inv_sqrt_q8, 0.0); Q8_TREE_DIM];
    let psi_q8_c1 = apply_q8_3d_beat(&psi0_q8_evac, &k_elec, &mag_coupled);
    let psi_q8_c2 = apply_q8_3d_beat(&psi_q8_c1, &k_elec, &mag_coupled);
    let psi_q8_b0_1 = apply_q8_3d_beat(&psi0_q8_evac, &k_elec, &mag_beta0);
    let psi_q8_b0_2 = apply_q8_3d_beat(&psi_q8_b0_1, &k_elec, &mag_beta0);
    let q8_cube_entanglement_xy_vs_yzzx_bits_coupled = q8_xy_vs_yzzx_entropy_bits(&psi_q8_c2);
    let q8_cube_entanglement_xy_vs_yzzx_bits_beta0 = q8_xy_vs_yzzx_entropy_bits(&psi_q8_b0_2);

    Part1Result {
        zeta9_star_ring_exact,
        cyc_init_amp_non_eisenstein,
        cube1_verts: 8,
        cube1_edges: 12,
        cube1_plaquettes: 6,
        cube1_full_dim: 531_441,
        cube1_physical_gauss_dim: 243,
        cube1_unitarity_err,
        cube1_exhaustive_243_unitarity_err,
        cube1_all8_gauss_comm_err,
        cube1_disjoint_plane_plaq_comm_err,
        cube1_bianchi_6face_mod3_err,
        cube1_bianchi_6face_int_err,
        cube1_bianchi_open5_defect_mod3,
        cube1_bianchi_open5_defect_int,
        cube1_entanglement_xy_vs_yzzx_bits_coupled,
        cube1_entanglement_xy_vs_yzzx_bits_beta0,
        cube1_cyc_beats_tested: cyc_beats,
        cube1_cyc_norm_preserved_exact,
        cube1_cyc_reversal_exact_zero,
        cube1_cyc_all8_gauss_preserved_exact,
        cube1_cyc_max_float_rev_err,
        brick2_verts: 12,
        brick2_edges: 20,
        brick2_plaquettes: 11,
        brick2_full_dim: brick_full_dim,
        brick2_states_checked: brick_states.len(),
        brick2_unitarity_err,
        brick2_all12_gauss_comm_err,
        brick2_disjoint_pleft_pright_comm_err,
        brick2_outside_cone_e8_e10_err,
        brick2_outside_cone_all_pright_err,
        brick2_inside_cone_e8_e9_l2_comm,
        brick2_inside_cone_e8_e9_max_comm,
        brick2_inside_cone_pi2_e8_e9_l2_comm,
        brick2_exhaustive_sample_lightcone_err,
        q8_cube_tree_dim: Q8_TREE_DIM,
        q8_cube_nonabelian_comm_frob_sq,
        q8_cube_bianchi_6face_err,
        q8_cube_exhaustive_32768_bianchi_err,
        q8_cube_bianchi_misordered_err,
        q8_cube_bianchi_broken5_err,
        q8_cube_all8_local_gauge_trace_err,
        q8_cube_unitarity_err,
        q8_cube_residual_gauge_comm_err,
        q8_cube_entanglement_xy_vs_yzzx_bits_coupled,
        q8_cube_entanglement_xy_vs_yzzx_bits_beta0,
    }
}

// =================================================================================================
// EXACT PARTIAL-TRACE 9x9 BIPARTITE ARRIVAL+SPIN DENSITY MATRIX & BELL OBSERVABLES
// =================================================================================================

fn obs3_zx(theta: f64) -> Vec<C64> {
    let mut m = vec![C64::ZERO; 9];
    m[0] = C64::ONE;
    m[4] = C64::new(theta.cos(), 0.0);
    m[5] = C64::new(theta.sin(), 0.0);
    m[7] = C64::new(theta.sin(), 0.0);
    m[8] = C64::new(-theta.cos(), 0.0);
    m
}

fn obs3_xy(phi: f64) -> Vec<C64> {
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

    let az0 = obs3_zx(0.0);
    let az1 = obs3_zx(PI / 2.0);
    let bz0 = obs3_zx(5.0 * PI / 4.0);
    let bz1 = obs3_zx(3.0 * PI / 4.0);
    let s_chsh_zx = exp_val(&rho_singlet, &az0, &bz0)
        + exp_val(&rho_singlet, &az0, &bz1)
        + exp_val(&rho_singlet, &az1, &bz0)
        - exp_val(&rho_singlet, &az1, &bz1);

    let ax0 = obs3_xy(0.0);
    let ax1 = obs3_xy(PI / 2.0);
    let bx0 = obs3_xy(5.0 * PI / 4.0);
    let bx1 = obs3_xy(3.0 * PI / 4.0);
    let s_chsh_xy = exp_val(&rho_singlet, &ax0, &bx0)
        + exp_val(&rho_singlet, &ax0, &bx1)
        + exp_val(&rho_singlet, &ax1, &bx0)
        - exp_val(&rho_singlet, &ax1, &bx1);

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
// PART 2: WALL-FREE OPEN-SPACE 3D COLLIMATED COMPOSITE-MESON BELL TRANSPORT & SPIN DEPHASING
// =================================================================================================

// Exact 7-relative-state 3D open-space dynamical-link lattice (L_x = 13, L_y = 15, L_z = 15, dim = 20,475).
// Local 7 states per site (idx = ((z * ly + y) * lx + x) * 7 + rel):
//   rel = 0: contact meson C(x, y, z) (E = 0)
//   rel = 1, 2: X+(x, y, z), X-(x, y, z) on x-bond (x,y,z)-(x+1,y,z) (E = g^2 / 2)
//   rel = 3, 4: Y+(x, y, z), Y-(x, y, z) on y-bond (x,y,z)-(x,y+1,z) (E = g^2 / 2)
//   rel = 5, 6: Z+(x, y, z), Z-(x, y, z) on z-bond (x,y,z)-(x,y,z+1) (E = g^2 / 2)
struct Open3DMeson7 {
    lx: usize,
    ly: usize,
    lz: usize,
    dim: usize,
}

impl Open3DMeson7 {
    fn new(lx: usize, ly: usize, lz: usize) -> Self {
        Self {
            lx,
            ly,
            lz,
            dim: lx * ly * lz * 7,
        }
    }

    #[inline]
    fn idx(&self, x: usize, y: usize, z: usize, rel: usize) -> usize {
        ((z * self.ly + y) * self.lx + x) * 7 + rel
    }

    fn build_csr(&self, j_hop: f64, g_sq: f64) -> SparseRealCsr {
        let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::with_capacity(13); self.dim];
        let e1 = 0.5 * g_sq;
        for z in 0..self.lz {
            for y in 0..self.ly {
                for x in 0..self.lx {
                    let c0 = self.idx(x, y, z, 0);
                    rows[c0].push((c0, 0.0));
                    for rel in 1..7 {
                        let s = self.idx(x, y, z, rel);
                        rows[s].push((s, e1));
                    }
                    if x + 1 < self.lx {
                        let cx = self.idx(x + 1, y, z, 0);
                        let xp = self.idx(x, y, z, 1);
                        let xm = self.idx(x, y, z, 2);
                        rows[c0].push((xp, -j_hop));
                        rows[xp].push((c0, -j_hop));
                        rows[cx].push((xp, -j_hop));
                        rows[xp].push((cx, -j_hop));
                        rows[c0].push((xm, -j_hop));
                        rows[xm].push((c0, -j_hop));
                        rows[cx].push((xm, -j_hop));
                        rows[xm].push((cx, -j_hop));
                    }
                    if y + 1 < self.ly {
                        let cy = self.idx(x, y + 1, z, 0);
                        let yp = self.idx(x, y, z, 3);
                        let ym = self.idx(x, y, z, 4);
                        rows[c0].push((yp, -j_hop));
                        rows[yp].push((c0, -j_hop));
                        rows[cy].push((yp, -j_hop));
                        rows[yp].push((cy, -j_hop));
                        rows[c0].push((ym, -j_hop));
                        rows[ym].push((c0, -j_hop));
                        rows[cy].push((ym, -j_hop));
                        rows[ym].push((cy, -j_hop));
                    }
                    if z + 1 < self.lz {
                        let cz = self.idx(x, y, z + 1, 0);
                        let zp = self.idx(x, y, z, 5);
                        let zm = self.idx(x, y, z, 6);
                        rows[c0].push((zp, -j_hop));
                        rows[zp].push((c0, -j_hop));
                        rows[cz].push((zp, -j_hop));
                        rows[zp].push((cz, -j_hop));
                        rows[c0].push((zm, -j_hop));
                        rows[zm].push((c0, -j_hop));
                        rows[cz].push((zm, -j_hop));
                        rows[zm].push((cz, -j_hop));
                    }
                }
            }
        }
        SparseRealCsr::from_rows(&rows)
    }

    #[allow(clippy::too_many_arguments)]
    fn build_packet(
        &self,
        j_hop: f64,
        g_sq: f64,
        x0: f64,
        y0: f64,
        z0: f64,
        sigma_x: f64,
        sigma_y: f64,
        sigma_z: f64,
        kx: f64,
        x_lo: usize,
        x_hi: usize,
        y_lo: usize,
        y_hi: usize,
        z_lo: usize,
        z_hi: usize,
    ) -> Vec<C64> {
        let mut psi = vec![C64::ZERO; self.dim];
        for z in z_lo..=z_hi {
            let dz = (z as f64) - z0;
            let ez = -0.25 * dz * dz / (sigma_z * sigma_z);
            for y in y_lo..=y_hi {
                let dy = (y as f64) - y0;
                let ey = -0.25 * dy * dy / (sigma_y * sigma_y);
                for x in x_lo..=x_hi {
                    let dx = (x as f64) - x0;
                    // Exact -0.25 amplitude Gaussian so probability |psi|^2 has exact RMS widths
                    // sigma_x, sigma_y, sigma_z along all 3 axes.
                    let env = (-0.25 * dx * dx / (sigma_x * sigma_x) + ey + ez).exp();
                    psi[self.idx(x, y, z, 0)] = C64::exp_i(kx * (x as f64)).scale(env);
                }
            }
        }
        if g_sq > 0.0 {
            let cx = 2.0 * j_hop * (0.5 * kx).cos();
            let cy = 2.0 * j_hop;
            let cz = 2.0 * j_hop;
            let c2_tot = 2.0 * cx * cx + 2.0 * cy * cy + 2.0 * cz * cz;
            let delta = 0.5 * g_sq;
            let r_eig = 0.5 * (delta + (delta * delta + 4.0 * c2_tot).sqrt());
            let coeff = j_hop / r_eig;
            for z in z_lo..=z_hi {
                for y in y_lo..=y_hi {
                    for x in x_lo..=x_hi {
                        let c_here = psi[self.idx(x, y, z, 0)];
                        if x + 1 <= x_hi {
                            let b_amp = c_here.add(psi[self.idx(x + 1, y, z, 0)]).scale(coeff);
                            psi[self.idx(x, y, z, 1)] = b_amp;
                            psi[self.idx(x, y, z, 2)] = b_amp;
                        }
                        if y + 1 <= y_hi {
                            let b_amp = c_here.add(psi[self.idx(x, y + 1, z, 0)]).scale(coeff);
                            psi[self.idx(x, y, z, 3)] = b_amp;
                            psi[self.idx(x, y, z, 4)] = b_amp;
                        }
                        if z + 1 <= z_hi {
                            let b_amp = c_here.add(psi[self.idx(x, y, z + 1, 0)]).scale(coeff);
                            psi[self.idx(x, y, z, 5)] = b_amp;
                            psi[self.idx(x, y, z, 6)] = b_amp;
                        }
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

    fn det_indices(
        &self,
        x_lo: usize,
        x_hi: usize,
        y_lo: usize,
        y_hi: usize,
        z_lo: usize,
        z_hi: usize,
    ) -> Vec<usize> {
        let mut out = Vec::new();
        for z in z_lo..=z_hi {
            for y in y_lo..=y_hi {
                for x in x_lo..=x_hi {
                    out.push(self.idx(x, y, z, 0));
                    if x < x_hi {
                        out.push(self.idx(x, y, z, 1));
                        out.push(self.idx(x, y, z, 2));
                    }
                    if y < y_hi {
                        out.push(self.idx(x, y, z, 3));
                        out.push(self.idx(x, y, z, 4));
                    }
                    if z < z_hi {
                        out.push(self.idx(x, y, z, 5));
                        out.push(self.idx(x, y, z, 6));
                    }
                }
            }
        }
        out
    }

    // Returns (leak_4walls_union, leak_y_walls, leak_z_walls, sigma_y_rms, sigma_z_rms, p_contact)
    fn transverse_metrics(&self, psi: &[C64], y0: f64, z0: f64) -> (f64, f64, f64, f64, f64, f64) {
        let mut leak_4walls = 0.0_f64;
        let mut leak_y = 0.0_f64;
        let mut leak_z = 0.0_f64;
        let mut mean_y = 0.0_f64;
        let mut mean_y2 = 0.0_f64;
        let mut mean_z = 0.0_f64;
        let mut mean_z2 = 0.0_f64;
        let mut p_contact = 0.0_f64;

        for z in 0..self.lz {
            let z_f = z as f64;
            let on_z_wall = z == 0 || z == self.lz - 1;
            for y in 0..self.ly {
                let y_f = y as f64;
                let on_y_wall = y == 0 || y == self.ly - 1;
                for x in 0..self.lx {
                    let p0 = psi[self.idx(x, y, z, 0)].norm_sq();
                    let px =
                        psi[self.idx(x, y, z, 1)].norm_sq() + psi[self.idx(x, y, z, 2)].norm_sq();
                    let py =
                        psi[self.idx(x, y, z, 3)].norm_sq() + psi[self.idx(x, y, z, 4)].norm_sq();
                    let pz =
                        psi[self.idx(x, y, z, 5)].norm_sq() + psi[self.idx(x, y, z, 6)].norm_sq();
                    p_contact += p0;

                    let p_site = p0 + px;
                    mean_y += p_site * y_f;
                    mean_y2 += p_site * y_f * y_f;
                    mean_z += p_site * z_f;
                    mean_z2 += p_site * z_f * z_f;
                    if on_y_wall {
                        leak_y += p_site;
                    }
                    if on_z_wall {
                        leak_z += p_site;
                    }
                    if on_y_wall || on_z_wall {
                        leak_4walls += p_site;
                    }

                    if y + 1 < self.ly {
                        let y_mid = y_f + 0.5;
                        mean_y += py * y_mid;
                        mean_y2 += py * y_mid * y_mid;
                        mean_z += py * z_f;
                        mean_z2 += py * z_f * z_f;
                        let y_touch = y == 0 || y + 1 == self.ly - 1;
                        if y_touch {
                            leak_y += 0.5 * py;
                        }
                        if on_z_wall {
                            leak_z += py;
                            leak_4walls += py;
                        } else if y_touch {
                            leak_4walls += 0.5 * py;
                        }
                    }

                    if z + 1 < self.lz {
                        let z_mid = z_f + 0.5;
                        mean_y += pz * y_f;
                        mean_y2 += pz * y_f * y_f;
                        mean_z += pz * z_mid;
                        mean_z2 += pz * z_mid * z_mid;
                        let z_touch = z == 0 || z + 1 == self.lz - 1;
                        if z_touch {
                            leak_z += 0.5 * pz;
                        }
                        if on_y_wall {
                            leak_y += pz;
                            leak_4walls += pz;
                        } else if z_touch {
                            leak_4walls += 0.5 * pz;
                        }
                    }
                }
            }
        }
        let var_y = (mean_y2 - 2.0 * y0 * mean_y + y0 * y0).max(0.0);
        let var_z = (mean_z2 - 2.0 * z0 * mean_z + z0 * z0).max(0.0);
        (
            leak_4walls,
            leak_y,
            leak_z,
            var_y.sqrt(),
            var_z.sqrt(),
            p_contact,
        )
    }
}

struct Dimer3DCheckRow {
    g_sq: f64,
    e0_pi2_0_0: f64,
    delta_3d_bind_energy: f64,
    excitation_gap_exact: f64,
    j_eff_schur: f64,
    j_eff_exact_3d: f64,
    p_bound_pi2_0_0: f64,
    p_bound_lower_c2_delta2: f64,
}

struct Unrestricted3DBindRow {
    g_sq: f64,
    t_eval: f64,
    p_bound_r_le1: f64,
    p_contact_r0: f64,
    p_dissoc_r_ge2: f64,
    norm_err: f64,
}

struct Open3DBeamRow {
    label: String,
    g_sq: f64,
    delta_spin: f64,
    sigma_y0: f64,
    sigma_z0: f64,
    sigma_y_init: f64,
    sigma_z_init: f64,
    kx: f64,
    fresnel_y: f64,
    fresnel_z: f64,
    t_pred: f64,
    eta_open3d: f64,
    mirror_sym_err: f64,
    v_dyn: f64,
    s_chsh_zx: f64,
    s_chsh_xy: f64,
    j_eberhard_r025: f64,
    j_eberhard_r005: f64,
    p22_eberhard_r025: f64,
    rho_trace_err: f64,
    rho_herm_err: f64,
    rho_min_eig: f64,
    no_signaling_err: f64,
    edge_leakage_4walls: f64,
    edge_leakage_y: f64,
    edge_leakage_z: f64,
    sigma_y_measured: f64,
    sigma_z_measured: f64,
    sigma_y_fresnel_pred: f64,
    sigma_z_fresnel_pred: f64,
    p_contact_r0: f64,
    norm_err: f64,
    reversal_err: f64,
}

struct Open3DSingleQuarkRow {
    g_sq: f64,
    t_eval: f64,
    eta_dst: f64,
    prob_src: f64,
    s_chsh_zx: f64,
    j_eberhard_r025: f64,
    norm_err: f64,
}

struct Part2Result {
    open3d_lx: usize,
    open3d_ly: usize,
    open3d_lz: usize,
    open3d_dim: usize,
    open3d_herm_err: f64,
    open3d_initial_dst_prob: f64,
    unrestricted_3d_side: usize,
    unrestricted_3d_dim: usize,
    dimer_3d_checks: Vec<Dimer3DCheckRow>,
    unrestricted_3d_binding_checks: Vec<Unrestricted3DBindRow>,
    open3d_collimated_sweep: Vec<Open3DBeamRow>,
    open3d_negative_controls: Vec<Open3DBeamRow>,
    open3d_single_quark_controls: Vec<Open3DSingleQuarkRow>,
}

fn run_unrestricted_5x5x5_check(g_sq: f64, j_hop: f64) -> Unrestricted3DBindRow {
    // Full unrestricted 3D 5x5x5 2-body lattice (dim = 125 * 125 = 15,625, all |r| = 0..12 allowed)
    let side = 5usize;
    let ns = side * side * side;
    let dim = ns * ns;
    let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::with_capacity(13); dim];
    let site = |x: usize, y: usize, z: usize| (z * side + y) * side + x;
    for zq in 0..side {
        for yq in 0..side {
            for xq in 0..side {
                let vq = site(xq, yq, zq);
                for za in 0..side {
                    for ya in 0..side {
                        for xa in 0..side {
                            let va = site(xa, ya, za);
                            let r = vq * ns + va;
                            let dist =
                                (xq.abs_diff(xa) + yq.abs_diff(ya) + zq.abs_diff(za)) as f64;
                            rows[r].push((r, 0.5 * g_sq * dist));
                            if xq + 1 < side {
                                rows[r].push((site(xq + 1, yq, zq) * ns + va, -j_hop));
                            }
                            if xq > 0 {
                                rows[r].push((site(xq - 1, yq, zq) * ns + va, -j_hop));
                            }
                            if yq + 1 < side {
                                rows[r].push((site(xq, yq + 1, zq) * ns + va, -j_hop));
                            }
                            if yq > 0 {
                                rows[r].push((site(xq, yq - 1, zq) * ns + va, -j_hop));
                            }
                            if zq + 1 < side {
                                rows[r].push((site(xq, yq, zq + 1) * ns + va, -j_hop));
                            }
                            if zq > 0 {
                                rows[r].push((site(xq, yq, zq - 1) * ns + va, -j_hop));
                            }
                            if xa + 1 < side {
                                rows[r].push((vq * ns + site(xa + 1, ya, za), -j_hop));
                            }
                            if xa > 0 {
                                rows[r].push((vq * ns + site(xa - 1, ya, za), -j_hop));
                            }
                            if ya + 1 < side {
                                rows[r].push((vq * ns + site(xa, ya + 1, za), -j_hop));
                            }
                            if ya > 0 {
                                rows[r].push((vq * ns + site(xa, ya - 1, za), -j_hop));
                            }
                            if za + 1 < side {
                                rows[r].push((vq * ns + site(xa, ya, za + 1), -j_hop));
                            }
                            if za > 0 {
                                rows[r].push((vq * ns + site(xa, ya, za - 1), -j_hop));
                            }
                        }
                    }
                }
            }
        }
    }
    let csr = SparseRealCsr::from_rows(&rows);
    let mut psi0 = vec![C64::ZERO; dim];
    let center = site(2, 2, 2);
    psi0[center * ns + center] = C64::ONE;
    let t_eval = if g_sq == 0.0 { 2.0 } else { 4.0 };
    let e_min = -12.0 * j_hop;
    let e_max = 6.0 * g_sq + 12.0 * j_hop;
    let psi_t = chebyshev_evolve_csr(&csr, &psi0, t_eval, e_min, e_max);
    let mut p_bound_r_le1 = 0.0_f64;
    let mut p_contact_r0 = 0.0_f64;
    let mut p_dissoc_r_ge2 = 0.0_f64;
    let mut total_norm = 0.0_f64;
    for zq in 0..side {
        for yq in 0..side {
            for xq in 0..side {
                let vq = site(xq, yq, zq);
                for za in 0..side {
                    for ya in 0..side {
                        for xa in 0..side {
                            let va = site(xa, ya, za);
                            let d = xq.abs_diff(xa) + yq.abs_diff(ya) + zq.abs_diff(za);
                            let p = psi_t[vq * ns + va].norm_sq();
                            total_norm += p;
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
        }
    }
    Unrestricted3DBindRow {
        g_sq,
        t_eval,
        p_bound_r_le1,
        p_contact_r0,
        p_dissoc_r_ge2,
        norm_err: (total_norm - 1.0).abs(),
    }
}

#[allow(clippy::too_many_arguments)]
fn eval_open3d_case(
    grid: &Open3DMeson7,
    label: &str,
    j_hop: f64,
    g_sq: f64,
    delta_spin: f64,
    sigma_x: f64,
    sigma_y0: f64,
    sigma_z0: f64,
    kx: f64,
    delta_x: f64,
    x0_a: f64,
    x0_b: f64,
    y0: f64,
    z0: f64,
    det_a: &[usize],
    det_b: &[usize],
    check_reversal: bool,
) -> Open3DBeamRow {
    // Exact parameter-free 7-state 3D meson group velocity at K = (pi/2, 0, 0) for ALL g_sq >= 0:
    // c_tot^2 = 20 J^2, 4 c_tot^2 = 80 J^2, v_3D = 2 J_eff_3D = 4 J^2 / sqrt((g^2 / 2)^2 + 80 J^2).
    // At g_sq = 0 inside the 7-state |r| <= 1 truncation, j_eff_exact = 2 J / sqrt(80) = 0.223607
    // (t_pred = 13.4164) and the undressed |r=0> launch splits symmetrically between E_- and E_+,
    // while full unrestricted spatial dissociation beyond |r| = 1 is proved independently in
    // `unrestricted_3d_binding_checks` (p_dissoc_r_ge2 = 0.9234 vs 0.00026 at g^2 = 40).
    let denom = ((0.5 * g_sq).powi(2) + 80.0 * j_hop * j_hop).sqrt();
    let j_eff_exact = 2.0 * j_hop * j_hop / denom;
    let t_pred = delta_x / (2.0 * j_eff_exact);
    let fresnel_y = (sigma_y0 * sigma_y0) / (j_eff_exact * t_pred);
    let fresnel_z = (sigma_z0 * sigma_z0) / (j_eff_exact * t_pred);
    let sigma_y_fresnel_pred =
        (sigma_y0 * sigma_y0 + (j_eff_exact * t_pred / sigma_y0).powi(2)).sqrt();
    let sigma_z_fresnel_pred =
        (sigma_z0 * sigma_z0 + (j_eff_exact * t_pred / sigma_z0).powi(2)).sqrt();

    let psi0_a = grid.build_packet(
        j_hop,
        g_sq,
        x0_a,
        y0,
        z0,
        sigma_x,
        sigma_y0,
        sigma_z0,
        kx,
        1,
        5,
        1,
        grid.ly - 2,
        1,
        grid.lz - 2,
    );
    let psi0_b = grid.build_packet(
        j_hop,
        g_sq,
        x0_b,
        y0,
        z0,
        sigma_x,
        sigma_y0,
        sigma_z0,
        -kx,
        grid.lx - 6,
        grid.lx - 2,
        1,
        grid.ly - 2,
        1,
        grid.lz - 2,
    );

    let g_up = g_sq + 2.0 * delta_spin;
    let g_dn = g_sq - 2.0 * delta_spin;
    let csr_up = grid.build_csr(j_hop, g_up);
    let e_min_up = -6.0 * j_hop;
    let e_max_up = 0.5 * g_up.max(0.0) + 6.0 * j_hop;
    let psi_a_up = chebyshev_evolve_csr(&csr_up, &psi0_a, t_pred, e_min_up, e_max_up);
    let psi_b_up = chebyshev_evolve_csr(&csr_up, &psi0_b, t_pred, e_min_up, e_max_up);

    let (psi_a_dn, psi_b_dn) = if delta_spin.abs() < 1e-15 {
        (psi_a_up.clone(), psi_b_up.clone())
    } else {
        let csr_dn = grid.build_csr(j_hop, g_dn);
        let e_min_dn = -6.0 * j_hop;
        let e_max_dn = 0.5 * g_dn.max(0.0) + 6.0 * j_hop;
        (
            chebyshev_evolve_csr(&csr_dn, &psi0_a, t_pred, e_min_dn, e_max_dn),
            chebyshev_evolve_csr(&csr_dn, &psi0_b, t_pred, e_min_dn, e_max_dn),
        )
    };

    let norm_sq: f64 = psi_a_up.iter().map(|z| z.norm_sq()).sum();
    let norm_err = (norm_sq - 1.0).abs();
    let reversal_err = if check_reversal {
        let psi_back = chebyshev_evolve_csr(&csr_up, &psi_a_up, -t_pred, e_min_up, e_max_up);
        psi_back
            .iter()
            .zip(psi0_a.iter())
            .map(|(a, b)| a.sub(*b).abs())
            .fold(0.0_f64, f64::max)
    } else {
        0.0
    };

    let (_, _, _, sigma_y_init, sigma_z_init, _) = grid.transverse_metrics(&psi0_a, y0, z0);
    let (
        edge_leakage_4walls,
        edge_leakage_y,
        edge_leakage_z,
        sigma_y_measured,
        sigma_z_measured,
        p_contact_r0,
    ) = grid.transverse_metrics(&psi_a_up, y0, z0);
    let bell = eval_dynamical_bipartite_bell(&psi_a_up, &psi_a_dn, det_a, &psi_b_up, &psi_b_dn, det_b);
    let mirror_sym_err = (bell.p_a_up - bell.p_b_up)
        .abs()
        .max((bell.p_a_dn - bell.p_b_dn).abs());

    Open3DBeamRow {
        label: label.to_string(),
        g_sq,
        delta_spin,
        sigma_y0,
        sigma_z0,
        sigma_y_init,
        sigma_z_init,
        kx,
        fresnel_y,
        fresnel_z,
        t_pred,
        eta_open3d: bell.eta_avg,
        mirror_sym_err,
        v_dyn: bell.v_dyn,
        s_chsh_zx: bell.s_chsh_zx,
        s_chsh_xy: bell.s_chsh_xy,
        j_eberhard_r025: bell.j_eberhard_r025,
        j_eberhard_r005: bell.j_eberhard_r005,
        p22_eberhard_r025: bell.p22_eberhard_r025,
        rho_trace_err: bell.rho_trace_err,
        rho_herm_err: bell.rho_herm_err,
        rho_min_eig: bell.rho_min_eig,
        no_signaling_err: bell.no_signaling_err,
        edge_leakage_4walls,
        edge_leakage_y,
        edge_leakage_z,
        sigma_y_measured,
        sigma_z_measured,
        sigma_y_fresnel_pred,
        sigma_z_fresnel_pred,
        p_contact_r0,
        norm_err,
        reversal_err,
    }
}

#[allow(clippy::too_many_arguments)]
fn eval_open3d_single_quark(
    lx: usize,
    ly: usize,
    lz: usize,
    j_hop: f64,
    g_sq: f64,
    x0: usize,
    y0: usize,
    z0: usize,
    sigma_x: f64,
    sigma_y: f64,
    sigma_z: f64,
    delta_x: f64,
) -> Open3DSingleQuarkRow {
    let dim = lx * ly * lz;
    let site = |x: usize, y: usize, z: usize| (z * ly + y) * lx + x;
    let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::with_capacity(7); dim];
    for z in 0..lz {
        for y in 0..ly {
            for x in 0..lx {
                let r = site(x, y, z);
                let dist = (x.abs_diff(x0) + y.abs_diff(y0) + z.abs_diff(z0)) as f64;
                rows[r].push((r, 0.5 * g_sq * dist));
                if x + 1 < lx {
                    rows[r].push((site(x + 1, y, z), -j_hop));
                }
                if x > 0 {
                    rows[r].push((site(x - 1, y, z), -j_hop));
                }
                if y + 1 < ly {
                    rows[r].push((site(x, y + 1, z), -j_hop));
                }
                if y > 0 {
                    rows[r].push((site(x, y - 1, z), -j_hop));
                }
                if z + 1 < lz {
                    rows[r].push((site(x, y, z + 1), -j_hop));
                }
                if z > 0 {
                    rows[r].push((site(x, y, z - 1), -j_hop));
                }
            }
        }
    }
    let csr = SparseRealCsr::from_rows(&rows);
    let mut psi0 = vec![C64::ZERO; dim];
    let mut norm_sq = 0.0_f64;
    for z in 1..=(lz - 2) {
        let dz = (z as f64) - (z0 as f64);
        let ez = -0.25 * dz * dz / (sigma_z * sigma_z);
        for y in 1..=(ly - 2) {
            let dy = (y as f64) - (y0 as f64);
            let ey = -0.25 * dy * dy / (sigma_y * sigma_y);
            for x in 1..=5 {
                let dx = (x as f64) - (x0 as f64);
                let env = (-0.25 * dx * dx / (sigma_x * sigma_x) + ey + ez).exp();
                let amp = C64::exp_i(0.5 * PI * (x as f64)).scale(env);
                psi0[site(x, y, z)] = amp;
                norm_sq += amp.norm_sq();
            }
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
    let e_min = -6.0 * j_hop;
    let e_max = 0.5 * g_sq * ((lx + ly + lz) as f64) + 6.0 * j_hop;
    let psi_t = chebyshev_evolve_csr(&csr, &psi0, t_eval, e_min, e_max);

    let mut eta_dst = 0.0_f64;
    let mut prob_src = 0.0_f64;
    let mut norm_t = 0.0_f64;
    let mut det_idx = Vec::new();
    for z in 0..lz {
        for y in 0..ly {
            for x in 0..lx {
                let idx = site(x, y, z);
                let p = psi_t[idx].norm_sq();
                norm_t += p;
                if (6..=12).contains(&x) && y.abs_diff(y0) <= 5 && z.abs_diff(z0) <= 5 {
                    eta_dst += p;
                    det_idx.push(idx);
                }
                if (1..=5).contains(&x) && y.abs_diff(y0) <= 5 && z.abs_diff(z0) <= 5 {
                    prob_src += p;
                }
            }
        }
    }
    let bell = eval_dynamical_bipartite_bell(&psi_t, &psi_t, &det_idx, &psi_t, &psi_t, &det_idx);
    Open3DSingleQuarkRow {
        g_sq,
        t_eval,
        eta_dst,
        prob_src,
        s_chsh_zx: bell.s_chsh_zx,
        j_eberhard_r025: bell.j_eberhard_r025,
        norm_err: (norm_t - 1.0).abs(),
    }
}

fn run_part2(smoke: bool) -> Part2Result {
    let j_hop = 1.0_f64;

    // 1. Exact 7x7 3D relative-coordinate meson dispersion checks at K = (pi/2, 0, 0)
    let dimer_g_grid: Vec<f64> = if smoke {
        vec![0.0, 25.0, 40.0]
    } else {
        vec![0.0, 10.0, 25.0, 40.0]
    };
    let mut dimer_3d_checks = Vec::new();
    for &g_sq in &dimer_g_grid {
        let cx = 2.0 * j_hop * (0.25 * PI).cos(); // sqrt(2) J
        let cy = 2.0 * j_hop; // 2 J
        let cz = 2.0 * j_hop; // 2 J
        let c2_tot = 2.0 * cx * cx + 2.0 * cy * cy + 2.0 * cz * cz; // 20 J^2
        let delta = 0.5 * g_sq;
        let mut h = vec![C64::ZERO; 49];
        let couplings = [cx, cx, cy, cy, cz, cz];
        for (k, &ck) in couplings.iter().enumerate() {
            let s = k + 1;
            h[0 * 7 + s] = C64::new(-ck, 0.0);
            h[s * 7 + 0] = C64::new(-ck, 0.0);
            h[s * 7 + s] = C64::new(delta, 0.0);
        }
        let eig = hermitian_eigh(&h, 7);
        let e0_pi2_0_0 = eig.evals[0];
        let delta_3d_bind_energy = -e0_pi2_0_0;
        let excitation_gap_exact = eig.evals[1] - eig.evals[0];
        let p_bound_pi2_0_0 = eig.evecs[0 * 7 + 0].norm_sq();
        let j_eff_schur = if g_sq > 0.0 {
            4.0 * j_hop * j_hop / g_sq
        } else {
            0.0
        };
        let j_eff_exact_3d = 2.0 * j_hop * j_hop / (delta * delta + 4.0 * c2_tot).sqrt();
        let p_bound_lower_c2_delta2 = if g_sq > 0.0 {
            (1.0 - c2_tot / (delta * delta)).max(0.0)
        } else {
            0.5
        };
        dimer_3d_checks.push(Dimer3DCheckRow {
            g_sq,
            e0_pi2_0_0,
            delta_3d_bind_energy,
            excitation_gap_exact,
            j_eff_schur,
            j_eff_exact_3d,
            p_bound_pi2_0_0,
            p_bound_lower_c2_delta2,
        });
    }

    // 2. Exact unrestricted 5x5x5 3D 2-body binding vs unconfined dissociation verification
    let unr_grid: Vec<f64> = if smoke {
        vec![0.0, 25.0]
    } else {
        vec![0.0, 25.0, 40.0]
    };
    let unrestricted_3d_binding_checks: Vec<Unrestricted3DBindRow> = unr_grid
        .iter()
        .map(|&g_sq| run_unrestricted_5x5x5_check(g_sq, j_hop))
        .collect();

    // 3. Genuine open-space 3D wall-free 7-state dynamical-link lattice (13 x 15 x 15, dim = 20,475)
    let lx = 13usize;
    let ly = 15usize;
    let lz = 15usize;
    let grid = Open3DMeson7::new(lx, ly, lz);
    let csr_check = grid.build_csr(j_hop, 25.0);
    let open3d_herm_err = csr_check.herm_err();

    let x0_a = 3.0_f64;
    let x0_b = 9.0_f64;
    let y0 = 7.0_f64;
    let z0 = 7.0_f64;
    let delta_x = 6.0_f64; // Source [1..5] center 3.0 -> det_a [6..12] center 9.0, 2 buffer shells on all 4 lateral walls
    let sigma_x = 0.95_f64;
    let sigma_t_coll = 1.80_f64; // F_y = F_z = 1.80^2 / 3.0 = 1.08 >= 1.0

    let det_a = grid.det_indices(6, 12, 2, 12, 2, 12);
    let det_b = grid.det_indices(0, 6, 2, 12, 2, 12);
    let psi0_ref = grid.build_packet(
        j_hop,
        25.0,
        x0_a,
        y0,
        z0,
        sigma_x,
        sigma_t_coll,
        sigma_t_coll,
        0.5 * PI,
        1,
        5,
        1,
        ly - 2,
        1,
        lz - 2,
    );
    let open3d_initial_dst_prob: f64 = det_a.iter().map(|&i| psi0_ref[i].norm_sq()).sum();

    let coll_cases: Vec<(&str, f64, f64, bool)> = if smoke {
        vec![
            ("collimated_g25_d0", 25.0, 0.0, true),
            ("collimated_g40_d0", 40.0, 0.0, true),
            ("collimated_g40_dephase_d6", 40.0, 6.0, false),
        ]
    } else {
        vec![
            ("collimated_g25_d0", 25.0, 0.0, true),
            ("collimated_g40_d0", 40.0, 0.0, true),
            ("collimated_g40_dephase_d3", 40.0, 3.0, true),
            ("collimated_g40_dephase_d6", 40.0, 6.0, true),
        ]
    };
    let mut open3d_collimated_sweep = Vec::new();
    for (label, g_sq, d_spin, do_rev) in coll_cases {
        open3d_collimated_sweep.push(eval_open3d_case(
            &grid,
            label,
            j_hop,
            g_sq,
            d_spin,
            sigma_x,
            sigma_t_coll,
            sigma_t_coll,
            0.5 * PI,
            delta_x,
            x0_a,
            x0_b,
            y0,
            z0,
            &det_a,
            &det_b,
            do_rev,
        ));
    }

    // Sharp 3D negative controls on the exact same 20,475-dim open-3D lattice
    let mut open3d_negative_controls = Vec::new();
    open3d_negative_controls.push(eval_open3d_case(
        &grid,
        "ctrl_unconfined_g0",
        j_hop,
        0.0,
        0.0,
        sigma_x,
        sigma_t_coll,
        sigma_t_coll,
        0.5 * PI,
        delta_x,
        x0_a,
        x0_b,
        y0,
        z0,
        &det_a,
        &det_b,
        !smoke,
    ));
    open3d_negative_controls.push(eval_open3d_case(
        &grid,
        "ctrl_isotropic_k0_g25",
        j_hop,
        25.0,
        0.0,
        1.0,
        1.0,
        1.0,
        0.0,
        delta_x,
        x0_a,
        x0_b,
        y0,
        z0,
        &det_a,
        &det_b,
        !smoke,
    ));
    open3d_negative_controls.push(eval_open3d_case(
        &grid,
        "ctrl_narrow_fraunhofer_g25",
        j_hop,
        25.0,
        0.0,
        sigma_x,
        0.50,
        0.50,
        0.5 * PI,
        delta_x,
        x0_a,
        x0_b,
        y0,
        z0,
        &det_a,
        &det_b,
        !smoke,
    ));

    // 3D single-quark own-time scan (free g^2=0 vs confined g^2=10, 25)
    let sq_grid: Vec<f64> = if smoke {
        vec![0.0, 10.0]
    } else {
        vec![0.0, 10.0, 25.0]
    };
    let open3d_single_quark_controls: Vec<Open3DSingleQuarkRow> = sq_grid
        .iter()
        .map(|&g_sq| {
            eval_open3d_single_quark(
                lx,
                ly,
                lz,
                j_hop,
                g_sq,
                3,
                7,
                7,
                sigma_x,
                sigma_t_coll,
                sigma_t_coll,
                delta_x,
            )
        })
        .collect();

    Part2Result {
        open3d_lx: lx,
        open3d_ly: ly,
        open3d_lz: lz,
        open3d_dim: grid.dim,
        open3d_herm_err,
        open3d_initial_dst_prob,
        unrestricted_3d_side: 5,
        unrestricted_3d_dim: 15_625,
        dimer_3d_checks,
        unrestricted_3d_binding_checks,
        open3d_collimated_sweep,
        open3d_negative_controls,
        open3d_single_quark_controls,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL CRATES, CLEAN 0.0 FORMATTING)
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

fn fmt_i64_slice(v: &[i64]) -> String {
    let parts: Vec<String> = v.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_open3d_rows(rows: &[Open3DBeamRow]) -> String {
    let mut s = String::new();
    s.push_str("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"g_sq\": {}, \"delta_spin\": {}, \"sigma_y0\": {}, \"sigma_z0\": {}, \"sigma_y_init\": {}, \"sigma_z_init\": {}, \"kx\": {}, \"fresnel_y\": {}, \"fresnel_z\": {}, \"t_pred\": {}, \"eta_open3d\": {}, \"mirror_sym_err\": {}, \"v_dyn\": {}, \"s_chsh_zx\": {}, \"s_chsh_xy\": {}, \"j_eberhard_r025\": {}, \"j_eberhard_r005\": {}, \"p22_eberhard_r025\": {}, \"rho_trace_err\": {}, \"rho_herm_err\": {}, \"rho_min_eig\": {}, \"no_signaling_err\": {}, \"edge_leakage_4walls\": {}, \"edge_leakage_y\": {}, \"edge_leakage_z\": {}, \"sigma_y_measured\": {}, \"sigma_z_measured\": {}, \"sigma_y_fresnel_pred\": {}, \"sigma_z_fresnel_pred\": {}, \"p_contact_r0\": {}, \"norm_err\": {}, \"reversal_err\": {}}}{comma}\n",
            r.label,
            fmt_f64(r.g_sq),
            fmt_f64(r.delta_spin),
            fmt_f64(r.sigma_y0),
            fmt_f64(r.sigma_z0),
            fmt_f64(r.sigma_y_init),
            fmt_f64(r.sigma_z_init),
            fmt_f64(r.kx),
            fmt_f64(r.fresnel_y),
            fmt_f64(r.fresnel_z),
            fmt_f64(r.t_pred),
            fmt_f64(r.eta_open3d),
            fmt_f64(r.mirror_sym_err),
            fmt_f64(r.v_dyn),
            fmt_f64(r.s_chsh_zx),
            fmt_f64(r.s_chsh_xy),
            fmt_f64(r.j_eberhard_r025),
            fmt_f64(r.j_eberhard_r005),
            fmt_f64(r.p22_eberhard_r025),
            fmt_f64(r.rho_trace_err),
            fmt_f64(r.rho_herm_err),
            fmt_f64(r.rho_min_eig),
            fmt_f64(r.no_signaling_err),
            fmt_f64(r.edge_leakage_4walls),
            fmt_f64(r.edge_leakage_y),
            fmt_f64(r.edge_leakage_z),
            fmt_f64(r.sigma_y_measured),
            fmt_f64(r.sigma_z_measured),
            fmt_f64(r.sigma_y_fresnel_pred),
            fmt_f64(r.sigma_z_fresnel_pred),
            fmt_f64(r.p_contact_r0),
            fmt_f64(r.norm_err),
            fmt_f64(r.reversal_err),
        ));
    }
    s.push_str("    ]");
    s
}

fn build_json(mode: &str, wall_ms: f64, p1: &Part1Result, p2: &Part2Result) -> String {
    let mut s = String::with_capacity(24576);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part 1
    s.push_str("  \"part1_local_3d_cubic_plaquette_qca\": {\n");
    s.push_str(&format!(
        "    \"zeta9_star_ring_exact\": {},\n",
        p1.zeta9_star_ring_exact
    ));
    s.push_str(&format!(
        "    \"cyc_init_amp_non_eisenstein\": {},\n",
        fmt_i64_slice(&p1.cyc_init_amp_non_eisenstein)
    ));
    s.push_str(&format!("    \"cube1_verts\": {},\n", p1.cube1_verts));
    s.push_str(&format!("    \"cube1_edges\": {},\n", p1.cube1_edges));
    s.push_str(&format!(
        "    \"cube1_plaquettes\": {},\n",
        p1.cube1_plaquettes
    ));
    s.push_str(&format!("    \"cube1_full_dim\": {},\n", p1.cube1_full_dim));
    s.push_str(&format!(
        "    \"cube1_physical_gauss_dim\": {},\n",
        p1.cube1_physical_gauss_dim
    ));
    s.push_str(&format!(
        "    \"cube1_unitarity_err\": {},\n",
        fmt_f64(p1.cube1_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"cube1_exhaustive_243_unitarity_err\": {},\n",
        fmt_opt_f64(p1.cube1_exhaustive_243_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"cube1_all8_gauss_comm_err\": {},\n",
        fmt_f64(p1.cube1_all8_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"cube1_disjoint_plane_plaq_comm_err\": {},\n",
        fmt_f64(p1.cube1_disjoint_plane_plaq_comm_err)
    ));
    s.push_str(&format!(
        "    \"cube1_bianchi_6face_mod3_err\": {},\n",
        p1.cube1_bianchi_6face_mod3_err
    ));
    s.push_str(&format!(
        "    \"cube1_bianchi_6face_int_err\": {},\n",
        p1.cube1_bianchi_6face_int_err
    ));
    s.push_str(&format!(
        "    \"cube1_bianchi_open5_defect_mod3\": {},\n",
        p1.cube1_bianchi_open5_defect_mod3
    ));
    s.push_str(&format!(
        "    \"cube1_bianchi_open5_defect_int\": {},\n",
        p1.cube1_bianchi_open5_defect_int
    ));
    s.push_str(&format!(
        "    \"cube1_entanglement_xy_vs_yzzx_bits_coupled\": {},\n",
        fmt_f64(p1.cube1_entanglement_xy_vs_yzzx_bits_coupled)
    ));
    s.push_str(&format!(
        "    \"cube1_entanglement_xy_vs_yzzx_bits_beta0\": {},\n",
        fmt_f64(p1.cube1_entanglement_xy_vs_yzzx_bits_beta0)
    ));
    s.push_str(&format!(
        "    \"cube1_cyc_beats_tested\": {},\n",
        p1.cube1_cyc_beats_tested
    ));
    s.push_str(&format!(
        "    \"cube1_cyc_norm_preserved_exact\": {},\n",
        p1.cube1_cyc_norm_preserved_exact
    ));
    s.push_str(&format!(
        "    \"cube1_cyc_reversal_exact_zero\": {},\n",
        p1.cube1_cyc_reversal_exact_zero
    ));
    s.push_str(&format!(
        "    \"cube1_cyc_all8_gauss_preserved_exact\": {},\n",
        p1.cube1_cyc_all8_gauss_preserved_exact
    ));
    s.push_str(&format!(
        "    \"cube1_cyc_max_float_rev_err\": {},\n",
        fmt_f64(p1.cube1_cyc_max_float_rev_err)
    ));
    s.push_str(&format!("    \"brick2_verts\": {},\n", p1.brick2_verts));
    s.push_str(&format!("    \"brick2_edges\": {},\n", p1.brick2_edges));
    s.push_str(&format!(
        "    \"brick2_plaquettes\": {},\n",
        p1.brick2_plaquettes
    ));
    s.push_str(&format!(
        "    \"brick2_full_dim\": {},\n",
        p1.brick2_full_dim
    ));
    s.push_str(&format!(
        "    \"brick2_states_checked\": {},\n",
        p1.brick2_states_checked
    ));
    s.push_str(&format!(
        "    \"brick2_unitarity_err\": {},\n",
        fmt_f64(p1.brick2_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"brick2_all12_gauss_comm_err\": {},\n",
        fmt_f64(p1.brick2_all12_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"brick2_disjoint_pleft_pright_comm_err\": {},\n",
        fmt_f64(p1.brick2_disjoint_pleft_pright_comm_err)
    ));
    s.push_str(&format!(
        "    \"brick2_outside_cone_e8_e10_err\": {},\n",
        fmt_f64(p1.brick2_outside_cone_e8_e10_err)
    ));
    s.push_str(&format!(
        "    \"brick2_outside_cone_all_pright_err\": {},\n",
        fmt_f64(p1.brick2_outside_cone_all_pright_err)
    ));
    s.push_str(&format!(
        "    \"brick2_inside_cone_e8_e9_l2_comm\": {},\n",
        fmt_f64(p1.brick2_inside_cone_e8_e9_l2_comm)
    ));
    s.push_str(&format!(
        "    \"brick2_inside_cone_e8_e9_max_comm\": {},\n",
        fmt_f64(p1.brick2_inside_cone_e8_e9_max_comm)
    ));
    s.push_str(&format!(
        "    \"brick2_inside_cone_pi2_e8_e9_l2_comm\": {},\n",
        fmt_f64(p1.brick2_inside_cone_pi2_e8_e9_l2_comm)
    ));
    s.push_str(&format!(
        "    \"brick2_exhaustive_sample_lightcone_err\": {},\n",
        fmt_opt_f64(p1.brick2_exhaustive_sample_lightcone_err)
    ));
    s.push_str(&format!(
        "    \"q8_cube_tree_dim\": {},\n",
        p1.q8_cube_tree_dim
    ));
    s.push_str(&format!(
        "    \"q8_cube_nonabelian_comm_frob_sq\": {},\n",
        fmt_f64(p1.q8_cube_nonabelian_comm_frob_sq)
    ));
    s.push_str(&format!(
        "    \"q8_cube_bianchi_6face_err\": {},\n",
        fmt_f64(p1.q8_cube_bianchi_6face_err)
    ));
    s.push_str(&format!(
        "    \"q8_cube_exhaustive_32768_bianchi_err\": {},\n",
        fmt_opt_f64(p1.q8_cube_exhaustive_32768_bianchi_err)
    ));
    s.push_str(&format!(
        "    \"q8_cube_bianchi_misordered_err\": {},\n",
        fmt_f64(p1.q8_cube_bianchi_misordered_err)
    ));
    s.push_str(&format!(
        "    \"q8_cube_bianchi_broken5_err\": {},\n",
        fmt_f64(p1.q8_cube_bianchi_broken5_err)
    ));
    s.push_str(&format!(
        "    \"q8_cube_all8_local_gauge_trace_err\": {},\n",
        fmt_f64(p1.q8_cube_all8_local_gauge_trace_err)
    ));
    s.push_str(&format!(
        "    \"q8_cube_unitarity_err\": {},\n",
        fmt_f64(p1.q8_cube_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"q8_cube_residual_gauge_comm_err\": {},\n",
        fmt_f64(p1.q8_cube_residual_gauge_comm_err)
    ));
    s.push_str(&format!(
        "    \"q8_cube_entanglement_xy_vs_yzzx_bits_coupled\": {},\n",
        fmt_f64(p1.q8_cube_entanglement_xy_vs_yzzx_bits_coupled)
    ));
    s.push_str(&format!(
        "    \"q8_cube_entanglement_xy_vs_yzzx_bits_beta0\": {}\n",
        fmt_f64(p1.q8_cube_entanglement_xy_vs_yzzx_bits_beta0)
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_open_space_3d_collimated_meson_bell\": {\n");
    s.push_str(&format!("    \"open3d_lx\": {},\n", p2.open3d_lx));
    s.push_str(&format!("    \"open3d_ly\": {},\n", p2.open3d_ly));
    s.push_str(&format!("    \"open3d_lz\": {},\n", p2.open3d_lz));
    s.push_str(&format!("    \"open3d_dim\": {},\n", p2.open3d_dim));
    s.push_str(&format!(
        "    \"open3d_herm_err\": {},\n",
        fmt_f64(p2.open3d_herm_err)
    ));
    s.push_str(&format!(
        "    \"open3d_initial_dst_prob\": {},\n",
        fmt_f64(p2.open3d_initial_dst_prob)
    ));
    s.push_str(&format!(
        "    \"unrestricted_3d_side\": {},\n",
        p2.unrestricted_3d_side
    ));
    s.push_str(&format!(
        "    \"unrestricted_3d_dim\": {},\n",
        p2.unrestricted_3d_dim
    ));

    s.push_str("    \"dimer_3d_checks\": [\n");
    for (idx, r) in p2.dimer_3d_checks.iter().enumerate() {
        let comma = if idx + 1 < p2.dimer_3d_checks.len() {
            ","
        } else {
            ""
        };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"e0_pi2_0_0\": {}, \"delta_3d_bind_energy\": {}, \"excitation_gap_exact\": {}, \"j_eff_schur\": {}, \"j_eff_exact_3d\": {}, \"p_bound_pi2_0_0\": {}, \"p_bound_lower_c2_delta2\": {}}}{comma}\n",
            fmt_f64(r.g_sq),
            fmt_f64(r.e0_pi2_0_0),
            fmt_f64(r.delta_3d_bind_energy),
            fmt_f64(r.excitation_gap_exact),
            fmt_f64(r.j_eff_schur),
            fmt_f64(r.j_eff_exact_3d),
            fmt_f64(r.p_bound_pi2_0_0),
            fmt_f64(r.p_bound_lower_c2_delta2),
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"unrestricted_3d_binding_checks\": [\n");
    for (idx, r) in p2.unrestricted_3d_binding_checks.iter().enumerate() {
        let comma = if idx + 1 < p2.unrestricted_3d_binding_checks.len() {
            ","
        } else {
            ""
        };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"t_eval\": {}, \"p_bound_r_le1\": {}, \"p_contact_r0\": {}, \"p_dissoc_r_ge2\": {}, \"norm_err\": {}}}{comma}\n",
            fmt_f64(r.g_sq),
            fmt_f64(r.t_eval),
            fmt_f64(r.p_bound_r_le1),
            fmt_f64(r.p_contact_r0),
            fmt_f64(r.p_dissoc_r_ge2),
            fmt_f64(r.norm_err),
        ));
    }
    s.push_str("    ],\n");

    s.push_str(&format!(
        "    \"open3d_collimated_sweep\": {},\n",
        fmt_open3d_rows(&p2.open3d_collimated_sweep)
    ));
    s.push_str(&format!(
        "    \"open3d_negative_controls\": {},\n",
        fmt_open3d_rows(&p2.open3d_negative_controls)
    ));

    s.push_str("    \"open3d_single_quark_controls\": [\n");
    for (idx, r) in p2.open3d_single_quark_controls.iter().enumerate() {
        let comma = if idx + 1 < p2.open3d_single_quark_controls.len() {
            ","
        } else {
            ""
        };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"t_eval\": {}, \"eta_dst\": {}, \"prob_src\": {}, \"s_chsh_zx\": {}, \"j_eberhard_r025\": {}, \"norm_err\": {}}}{comma}\n",
            fmt_f64(r.g_sq),
            fmt_f64(r.t_eval),
            fmt_f64(r.eta_dst),
            fmt_f64(r.prob_src),
            fmt_f64(r.s_chsh_zx),
            fmt_f64(r.j_eberhard_r025),
            fmt_f64(r.norm_err),
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Epistemic scope
    s.push_str("  \"epistemic_scope\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/Open3DGaugeQCAAndCollimatedBell.lean\",\n");
    s.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/open3d-gauge-bell-qca-rust/src/main.rs\",\n");
    s.push_str("    \"tier_c_open_boundary\": \"Part 1 verifies genuine 3D cubic local weight-4 plaquette brickwork gauge QCAs across all three orthogonal planes (xy, yz, zx) on the 2x2x2 unit cube Q_3 (GF(3) 531,441 full / 243 physical Gauss space, non-Abelian Q_8 < SU(2) 32,768 maximal-tree physical space, and exact BigInt Z[zeta_9][1/6] 6+6 beat reversal) plus strict 3D spatial light cones on the 3x2x2 2-cube brick (12 vertices, 20 edges, 11 plaquettes). Part 2 demonstrates wall-free open-space 3D Fresnel-collimated composite-meson Bell transport on a 13x15x15 (20,475-dim) 7-relative-state dynamical-link lattice with exact -0.25 probability-RMS Gaussian amplitude along both transverse axes (y, z), direct 9x9 complex-trace partial-trace CHSH (S_ZX, S_XY) and Eberhard (J) with live dynamical spin dephasing, exact unrestricted 5x5x5 (15,625-dim) 2-body binding validation, and four sharp 3D negative controls. Explicit Tier C boundaries remain: finite-group GF(3) and Q_8 link registers remain strictly bounded below infinite-dimensional continuum 3+1D L^2(SU(3)) QCD, 7-relative-state strong-coupling meson transport extends to multi-meson scattering and 4D {3,4,3,4} open bulk separately, and unmodified 0-link bare U remains obstructed by Z_2^216 parity freezing.\"\n");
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
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = build_json(&mode, wall_ms, &p1, &p2);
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
    fn test_bigint_and_zeta9_star_ring() {
        let a = BigInt::from_i64(1_234_567_890_123);
        let b = BigInt::from_i64(-987_654_321_098);
        let c = a.mul(&b);
        assert_eq!(c.to_f64().round(), (1_234_567_890_123_f64 * -987_654_321_098_f64).round());
        let p = BigInt::from_i64(729 * 16).div_exact_u32(3).expect("div3");
        assert_eq!(p, BigInt::from_i64(243 * 16));
        assert!(verify_zeta9_star_ring());
    }

    #[test]
    fn test_part1_3d_cubic_plaquette_qca_and_lightcone() {
        let p1 = run_part1(true);
        assert!(p1.zeta9_star_ring_exact);
        assert!(p1.cube1_exhaustive_243_unitarity_err.is_none());
        assert!(p1.q8_cube_exhaustive_32768_bianchi_err.is_none());
        assert!(p1.brick2_exhaustive_sample_lightcone_err.is_none());
        assert!(p1.cube1_unitarity_err < 1e-14);
        assert!(p1.cube1_all8_gauss_comm_err < 1e-14);
        assert!(p1.cube1_disjoint_plane_plaq_comm_err < 1e-14);
        assert_eq!(p1.cube1_bianchi_6face_mod3_err, 0);
        assert_eq!(p1.cube1_bianchi_6face_int_err, 0);
        assert_ne!(p1.cube1_bianchi_open5_defect_mod3, 0);
        assert!(p1.cube1_entanglement_xy_vs_yzzx_bits_coupled > 0.1);
        assert!(p1.cube1_entanglement_xy_vs_yzzx_bits_beta0 < 1e-13);
        assert!(p1.cube1_cyc_norm_preserved_exact);
        assert!(p1.cube1_cyc_reversal_exact_zero);
        assert!(p1.cube1_cyc_all8_gauss_preserved_exact);
        assert!(p1.brick2_unitarity_err < 1e-14);
        assert!(p1.brick2_all12_gauss_comm_err < 1e-14);
        assert!(p1.brick2_disjoint_pleft_pright_comm_err < 1e-14);
        assert_eq!(p1.brick2_outside_cone_e8_e10_err, 0.0);
        assert_eq!(p1.brick2_outside_cone_all_pright_err, 0.0);
        assert!(p1.brick2_inside_cone_e8_e9_l2_comm > 0.5);
        assert!(p1.brick2_inside_cone_pi2_e8_e9_l2_comm > 0.2);
        assert_eq!(p1.q8_cube_tree_dim, 32_768);
        assert!((p1.q8_cube_nonabelian_comm_frob_sq - 8.0).abs() < 1e-14);
        assert_eq!(p1.q8_cube_bianchi_6face_err, 0.0);
        assert!((p1.q8_cube_bianchi_misordered_err - 2.0).abs() < 1e-14);
        assert!((p1.q8_cube_bianchi_broken5_err - 2.0).abs() < 1e-14);
        assert_eq!(p1.q8_cube_all8_local_gauge_trace_err, 0.0);
        assert!(p1.q8_cube_unitarity_err < 1e-14);
        assert!(p1.q8_cube_residual_gauge_comm_err < 1e-14);
        assert!(p1.q8_cube_entanglement_xy_vs_yzzx_bits_coupled > 0.1);
        assert!(p1.q8_cube_entanglement_xy_vs_yzzx_bits_beta0 < 1e-13);
    }

    #[test]
    fn test_part2_open3d_collimated_bell_and_controls() {
        let p2 = run_part2(true);
        assert_eq!(p2.open3d_herm_err, 0.0);
        assert_eq!(p2.open3d_initial_dst_prob, 0.0);
        let unr0 = &p2.unrestricted_3d_binding_checks[0];
        let unr25 = &p2.unrestricted_3d_binding_checks[1];
        assert!(unr0.p_bound_r_le1 < 0.20);
        assert!(unr25.p_bound_r_le1 > 0.90);

        let c25 = p2
            .open3d_collimated_sweep
            .iter()
            .find(|r| r.label == "collimated_g25_d0")
            .expect("c25");
        let c40 = p2
            .open3d_collimated_sweep
            .iter()
            .find(|r| r.label == "collimated_g40_d0")
            .expect("c40");
        let cdep = p2
            .open3d_collimated_sweep
            .iter()
            .find(|r| r.label == "collimated_g40_dephase_d6")
            .expect("cdep");

        for row in [c25, c40] {
            assert!(row.fresnel_y >= 1.0 && row.fresnel_z >= 1.0);
            assert!(row.edge_leakage_4walls < 0.02);
            assert!(row.s_chsh_zx > 2.15 && row.s_chsh_xy > 2.15);
            assert!(row.j_eberhard_r025 > 0.01);
            assert!(row.no_signaling_err < 1e-14);
            assert!(row.norm_err < 1e-13);
            assert!(row.reversal_err < 1e-13);
        }
        assert!(cdep.eta_open3d > 0.80);
        assert!(cdep.v_dyn < 0.50);
        assert!(cdep.s_chsh_zx < 2.0 && cdep.s_chsh_xy < 2.0);
        assert!(cdep.j_eberhard_r025 < 0.0);
        assert!(cdep.no_signaling_err < 1e-14);

        for ctrl in &p2.open3d_negative_controls {
            assert!(ctrl.s_chsh_zx < 2.0 && ctrl.s_chsh_xy < 2.0);
            assert!(ctrl.j_eberhard_r025 < 0.0);
        }
        let iso = p2
            .open3d_negative_controls
            .iter()
            .find(|r| r.label == "ctrl_isotropic_k0_g25")
            .expect("iso");
        assert!(iso.eta_open3d <= 0.25);

        let sq_free = &p2.open3d_single_quark_controls[0];
        let sq_conf = &p2.open3d_single_quark_controls[1];
        assert!(sq_free.eta_dst > 0.80);
        assert!(sq_conf.prob_src > 0.90 && sq_conf.eta_dst < 0.01);
    }
}
