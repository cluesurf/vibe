use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet, VecDeque};
use std::env;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. EXACT SIGNED BIGINT (BASE 10^9) FOR OVERFLOW-FREE EXACT Z[zeta_9][1/chi] VERIFICATION
// =================================================================================================

const BI_BASE: i64 = 1_000_000_000;

#[derive(Clone, PartialEq, Eq, Debug, Default)]
struct BigInt {
    neg: bool,
    limbs: Vec<u32>, // little-endian base 10^9, no trailing zeros; zero has neg=false, limbs=[]
}

impl BigInt {
    fn zero() -> Self {
        Self { neg: false, limbs: Vec::new() }
    }

    fn from_i128(v: i128) -> Self {
        if v == 0 {
            return Self::zero();
        }
        let neg = v < 0;
        let mut mag = if neg { (-v) as u128 } else { v as u128 };
        let mut limbs = Vec::new();
        while mag > 0 {
            limbs.push((mag % (BI_BASE as u128)) as u32);
            mag /= BI_BASE as u128;
        }
        Self { neg, limbs }
    }

    fn to_i128(&self) -> Option<i128> {
        let mut acc: u128 = 0;
        for &l in self.limbs.iter().rev() {
            acc = acc.checked_mul(BI_BASE as u128)?.checked_add(l as u128)?;
        }
        if acc > (i128::MAX as u128) {
            return None;
        }
        let v = acc as i128;
        Some(if self.neg { -v } else { v })
    }

    fn is_zero(&self) -> bool {
        self.limbs.is_empty()
    }

    fn trim(&mut self) {
        while self.limbs.last() == Some(&0) {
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
            Self { neg: !self.neg, limbs: self.limbs.clone() }
        }
    }

    fn cmp_abs(a: &[u32], b: &[u32]) -> std::cmp::Ordering {
        if a.len() != b.len() {
            return a.len().cmp(&b.len());
        }
        for i in (0..a.len()).rev() {
            if a[i] != b[i] {
                return a[i].cmp(&b[i]);
            }
        }
        std::cmp::Ordering::Equal
    }

    fn add_abs(a: &[u32], b: &[u32]) -> Vec<u32> {
        let n = a.len().max(b.len());
        let mut out = Vec::with_capacity(n + 1);
        let mut carry = 0u64;
        for i in 0..n {
            let av = if i < a.len() { a[i] as u64 } else { 0 };
            let bv = if i < b.len() { b[i] as u64 } else { 0 };
            let s = av + bv + carry;
            out.push((s % (BI_BASE as u64)) as u32);
            carry = s / (BI_BASE as u64);
        }
        if carry > 0 {
            out.push(carry as u32);
        }
        out
    }

    fn sub_abs(a: &[u32], b: &[u32]) -> Vec<u32> {
        // Assumes |a| >= |b|
        let mut out = Vec::with_capacity(a.len());
        let mut borrow = 0i64;
        for i in 0..a.len() {
            let av = a[i] as i64;
            let bv = if i < b.len() { b[i] as i64 } else { 0 };
            let mut d = av - bv - borrow;
            if d < 0 {
                d += BI_BASE;
                borrow = 1;
            } else {
                borrow = 0;
            }
            out.push(d as u32);
        }
        while out.last() == Some(&0) {
            out.pop();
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
            Self { neg: self.neg, limbs: Self::add_abs(&self.limbs, &o.limbs) }
        } else {
            match Self::cmp_abs(&self.limbs, &o.limbs) {
                std::cmp::Ordering::Equal => Self::zero(),
                std::cmp::Ordering::Greater => {
                    Self { neg: self.neg, limbs: Self::sub_abs(&self.limbs, &o.limbs) }
                }
                std::cmp::Ordering::Less => {
                    Self { neg: o.neg, limbs: Self::sub_abs(&o.limbs, &self.limbs) }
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
            let a = av as u64;
            let mut carry = 0u64;
            for (j, &bv) in o.limbs.iter().enumerate() {
                let prod = a * (bv as u64) + acc[i + j] + carry;
                acc[i + j] = prod % (BI_BASE as u64);
                carry = prod / (BI_BASE as u64);
            }
            acc[i + o.limbs.len()] += carry;
        }
        let mut res = Self {
            neg: self.neg ^ o.neg,
            limbs: acc.into_iter().map(|x| x as u32).collect(),
        };
        res.trim();
        res
    }

    fn rem_3(&self) -> i32 {
        // 10^9 == 1 (mod 3), so sum of limbs mod 3 gives exact remainder
        let mut s: u64 = 0;
        for &l in &self.limbs {
            s += (l % 3) as u64;
        }
        let r = (s % 3) as i32;
        if self.neg && r != 0 { 3 - r } else { r }
    }

    fn div3_exact(&self) -> Self {
        if self.is_zero() {
            return Self::zero();
        }
        let mut out = vec![0u32; self.limbs.len()];
        let mut rem = 0u64;
        for i in (0..self.limbs.len()).rev() {
            let cur = rem * (BI_BASE as u64) + (self.limbs[i] as u64);
            out[i] = (cur / 3) as u32;
            rem = cur % 3;
        }
        assert_eq!(rem, 0, "BigInt::div3_exact remainder != 0");
        let mut res = Self { neg: self.neg, limbs: out };
        res.trim();
        res
    }
}

#[derive(Clone, PartialEq, Eq, Debug)]
struct BigNinth {
    c: [BigInt; 6],
}

impl BigNinth {
    fn zero() -> Self {
        Self { c: std::array::from_fn(|_| BigInt::zero()) }
    }

    fn from_ninth(x: Ninth) -> Self {
        Self { c: std::array::from_fn(|i| BigInt::from_i128(x.c[i])) }
    }

    fn add(&self, o: &Self) -> Self {
        Self { c: std::array::from_fn(|i| self.c[i].add(&o.c[i])) }
    }

    fn mul(&self, o: &Self) -> Self {
        let mut p: [BigInt; 11] = std::array::from_fn(|_| BigInt::zero());
        for i in 0..6 {
            if self.c[i].is_zero() {
                continue;
            }
            for j in 0..6 {
                if o.c[j].is_zero() {
                    continue;
                }
                p[i + j] = p[i + j].add(&self.c[i].mul(&o.c[j]));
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

    fn is_div_by_chi(&self) -> bool {
        let mut s = 0;
        for i in 0..6 {
            s += self.c[i].rem_3();
        }
        s % 3 == 0
    }

    fn div_chi(&self) -> Self {
        let cof = BigNinth::from_ninth(Ninth::THREE_DIV_CHI);
        let prod = self.mul(&cof);
        Self { c: std::array::from_fn(|i| prod.c[i].div3_exact()) }
    }
}

#[derive(Clone, PartialEq, Eq, Debug)]
struct BigMat3 {
    m: [[BigNinth; 3]; 3],
    s: usize, // represents m / chi^s
}

impl BigMat3 {
    fn identity() -> Self {
        let z = BigNinth::zero();
        let o = BigNinth::from_ninth(Ninth::ONE);
        Self {
            m: [
                [o.clone(), z.clone(), z.clone()],
                [z.clone(), o.clone(), z.clone()],
                [z.clone(), z, o],
            ],
            s: 0,
        }
    }

    fn from_gate(g: GateSym) -> Self {
        let (mat, s) = gate_matrix_ninth(g);
        Self {
            m: std::array::from_fn(|i| std::array::from_fn(|j| BigNinth::from_ninth(mat[i][j]))),
            s,
        }
    }

    fn normalize(&mut self) {
        while self.s > 0 {
            let mut all_div = true;
            'outer: for i in 0..3 {
                for j in 0..3 {
                    if !self.m[i][j].is_div_by_chi() {
                        all_div = false;
                        break 'outer;
                    }
                }
            }
            if !all_div {
                break;
            }
            for i in 0..3 {
                for j in 0..3 {
                    self.m[i][j] = self.m[i][j].div_chi();
                }
            }
            self.s -= 1;
        }
    }

    fn mul(&self, o: &Self) -> Self {
        let mut out = BigMat3 {
            m: std::array::from_fn(|i| {
                std::array::from_fn(|j| {
                    let mut acc = BigNinth::zero();
                    for k in 0..3 {
                        acc = acc.add(&self.m[i][k].mul(&o.m[k][j]));
                    }
                    acc
                })
            }),
            s: self.s + o.s,
        };
        out.normalize();
        out
    }

    fn dag(&self) -> Self {
        // conj(1/chi^s) = (-zeta_9)^s / chi^s because conj(chi) = -zeta_9^8 chi => 1/conj(chi) = -zeta_9 / chi
        let phase = BigNinth::from_ninth(Ninth::neg_zeta9_pow(self.s));
        let mut out = BigMat3 {
            m: std::array::from_fn(|i| {
                std::array::from_fn(|j| self.m[j][i].conj().mul(&phase))
            }),
            s: self.s,
        };
        out.normalize();
        out
    }

    fn is_exact_unitary(&self) -> bool {
        let prod = self.dag().mul(self);
        prod == Self::identity()
    }
}

// =================================================================================================
// 1. EXACT Z[zeta_9] & Z[alpha] (alpha = 2 cos(2pi/9)) ARITHMETIC OVER i128
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Debug, Default)]
struct Ninth {
    c: [i128; 6],
}

impl Ninth {
    const ZERO: Ninth = Ninth { c: [0; 6] };
    const ONE: Ninth = Ninth { c: [1, 0, 0, 0, 0, 0] };
    const ZETA9: Ninth = Ninth { c: [0, 1, 0, 0, 0, 0] };
    const OMEGA: Ninth = Ninth { c: [0, 0, 0, 1, 0, 0] };
    const OMEGA2: Ninth = Ninth { c: [-1, 0, 0, -1, 0, 0] };
    const CHI: Ninth = Ninth { c: [1, -1, 0, 0, 0, 0] };
    // 3 / chi = 2 + 2z + 2z^2 + z^3 + z^4 + z^5
    const THREE_DIV_CHI: Ninth = Ninth { c: [2, 2, 2, 1, 1, 1] };
    // chi^3 * H_3 = c_H * (omega^{jk}), where c_H = (-(2*omega + 1) * chi^3) / 3 = [-1, 1, -1, -1, 2, -2]
    const H3_UNIT: Ninth = Ninth { c: [-1, 1, -1, -1, 2, -2] };

    #[inline]
    const fn of_int(k: i128) -> Self {
        Self { c: [k, 0, 0, 0, 0, 0] }
    }

    #[inline]
    fn is_zero(self) -> bool {
        self.c == [0; 6]
    }

    #[inline]
    fn neg(self) -> Self {
        Self { c: [-self.c[0], -self.c[1], -self.c[2], -self.c[3], -self.c[4], -self.c[5]] }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            c: [
                self.c[0] + o.c[0],
                self.c[1] + o.c[1],
                self.c[2] + o.c[2],
                self.c[3] + o.c[3],
                self.c[4] + o.c[4],
                self.c[5] + o.c[5],
            ],
        }
    }

    #[cfg(test)]
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            c: [
                self.c[0] - o.c[0],
                self.c[1] - o.c[1],
                self.c[2] - o.c[2],
                self.c[3] - o.c[3],
                self.c[4] - o.c[4],
                self.c[5] - o.c[5],
            ],
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        let a = self.c;
        let b = o.c;
        let p0 = a[0] * b[0];
        let p1 = a[0] * b[1] + a[1] * b[0];
        let p2 = a[0] * b[2] + a[1] * b[1] + a[2] * b[0];
        let p3 = a[0] * b[3] + a[1] * b[2] + a[2] * b[1] + a[3] * b[0];
        let p4 = a[0] * b[4] + a[1] * b[3] + a[2] * b[2] + a[3] * b[1] + a[4] * b[0];
        let p5 = a[0] * b[5] + a[1] * b[4] + a[2] * b[3] + a[3] * b[2] + a[4] * b[1] + a[5] * b[0];
        let p6 = a[1] * b[5] + a[2] * b[4] + a[3] * b[3] + a[4] * b[2] + a[5] * b[1];
        let p7 = a[2] * b[5] + a[3] * b[4] + a[4] * b[3] + a[5] * b[2];
        let p8 = a[3] * b[5] + a[4] * b[4] + a[5] * b[3];
        let p9 = a[4] * b[5] + a[5] * b[4];
        let p10 = a[5] * b[5];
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

    #[inline]
    fn conj(self) -> Self {
        let a = self.c;
        Self {
            c: [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]],
        }
    }

    fn pow(self, mut e: usize) -> Self {
        let mut acc = Self::ONE;
        let mut base = self;
        while e > 0 {
            if (e & 1) != 0 {
                acc = acc.mul(base);
            }
            e >>= 1;
            if e > 0 {
                base = base.mul(base);
            }
        }
        acc
    }

    fn zeta_pow(k: usize) -> Self {
        match k % 9 {
            0 => Self::ONE,
            1 => Self { c: [0, 1, 0, 0, 0, 0] },
            2 => Self { c: [0, 0, 1, 0, 0, 0] },
            3 => Self { c: [0, 0, 0, 1, 0, 0] },
            4 => Self { c: [0, 0, 0, 0, 1, 0] },
            5 => Self { c: [0, 0, 0, 0, 0, 1] },
            6 => Self { c: [-1, 0, 0, -1, 0, 0] },
            7 => Self { c: [0, -1, 0, 0, -1, 0] },
            _ => Self { c: [0, 0, -1, 0, 0, -1] },
        }
    }

    fn neg_zeta9_pow(e: usize) -> Self {
        let z = Self::zeta_pow(e);
        if (e & 1) == 1 { z.neg() } else { z }
    }

    #[inline]
    fn mod_chi(self) -> i32 {
        let s = self.c[0] + self.c[1] + self.c[2] + self.c[3] + self.c[4] + self.c[5];
        s.rem_euclid(3) as i32
    }

    #[inline]
    fn is_div_by_chi(self) -> bool {
        self.mod_chi() == 0
    }

    #[inline]
    fn div_chi(self) -> Self {
        let p = self.mul(Self::THREE_DIV_CHI);
        let mut out = [0i128; 6];
        for i in 0..6 {
            debug_assert_eq!(p.c[i].rem_euclid(3), 0);
            out[i] = p.c[i] / 3;
        }
        Self { c: out }
    }

    #[cfg(test)]
    fn val_chi(mut self) -> usize {
        if self.is_zero() {
            return usize::MAX;
        }
        let mut v = 0usize;
        while self.is_div_by_chi() {
            self = self.div_chi();
            v += 1;
        }
        v
    }

    fn norm_sq_real(self) -> ZAlpha {
        let y = self.mul(self.conj());
        ZAlpha::from_real_ninth(y)
    }

    /// Complex embedding sigma_k(x) where k in {1, 2, 4} maps zeta_9 -> exp(2*pi*i*k / 9).
    fn embed(self, k: usize) -> (f64, f64) {
        let ang = 2.0 * std::f64::consts::PI * (k as f64) / 9.0;
        let mut re = 0.0;
        let mut im = 0.0;
        for j in 0..6 {
            let cj = self.c[j] as f64;
            if cj != 0.0 {
                let a = (j as f64) * ang;
                re += cj * a.cos();
                im += cj * a.sin();
            }
        }
        (re, im)
    }
}

/// Real subfield Z[alpha] where alpha = zeta_9 + zeta_9^{-1} = 2 cos(2pi/9), alpha^3 - 3*alpha + 1 = 0.
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug, Default)]
struct ZAlpha {
    a: [i128; 3],
}

impl ZAlpha {
    const ONE: ZAlpha = ZAlpha { a: [1, 0, 0] };
    const ALPHA: ZAlpha = ZAlpha { a: [0, 1, 0] };
    // Exact inverse of alpha: 3 - alpha^2 (alpha*(3 - alpha^2) = 1)
    const ALPHA_INV: ZAlpha = ZAlpha { a: [3, 0, -1] };
    // Fundamental unit beta = 1 - alpha and its exact inverse -(alpha^2 + alpha - 2) = 2 - alpha - alpha^2
    const BETA: ZAlpha = ZAlpha { a: [1, -1, 0] };
    const BETA_INV: ZAlpha = ZAlpha { a: [2, -1, -1] };
    // mu = |chi|^2 = 2 - alpha
    const MU: ZAlpha = ZAlpha { a: [2, -1, 0] };
    // 3 / mu = (alpha + 1)^2 = 1 + 2*alpha + alpha^2
    const THREE_DIV_MU: ZAlpha = ZAlpha { a: [1, 2, 1] };

    fn unit_pow_signed(u: ZAlpha, u_inv: ZAlpha, exp: i32) -> ZAlpha {
        if exp >= 0 {
            u.pow(exp as usize)
        } else {
            u_inv.pow((-exp) as usize)
        }
    }

    /// Compute balancing unit exponents (a, b) for eta = alpha^a * (1 - alpha)^b and cancellation-free
    /// floating-point embeddings (sigma_1(eta), sigma_2(eta), sigma_4(eta)) so |sigma_k(eta)| * r_k
    /// are equilibrated within O(1) across k in {1, 2, 4}.
    fn balancing_unit_exps(r1: f64, r2: f64, r4: f64) -> (i32, i32, f64, f64, f64) {
        let l1 = r1.max(1e-300).ln();
        let l2 = r2.max(1e-300).ln();
        let l4 = r4.max(1e-300).ln();
        let lm = (l1 + l2 + l4) / 3.0;
        let b1 = lm - l1;
        let b2 = lm - l2;
        let a1 = Self::ALPHA.embed(1);
        let a2 = Self::ALPHA.embed(2);
        let a4 = Self::ALPHA.embed(4);
        let bt1 = Self::BETA.embed(1);
        let bt2 = Self::BETA.embed(2);
        let bt4 = Self::BETA.embed(4);
        let e1_1 = a1.abs().ln();
        let e1_2 = a2.abs().ln();
        let e2_1 = bt1.abs().ln();
        let e2_2 = bt2.abs().ln();
        let det = e1_1 * e2_2 - e2_1 * e1_2;
        let a = ((b1 * e2_2 - b2 * e2_1) / det).round() as i32;
        let b = ((e1_1 * b2 - e1_2 * b1) / det).round() as i32;
        let sig1 = a1.powi(a) * bt1.powi(b);
        let sig2 = a2.powi(a) * bt2.powi(b);
        let sig4 = a4.powi(a) * bt4.powi(b);
        (a, b, sig1, sig2, sig4)
    }

    fn balancing_unit(r1: f64, r2: f64, r4: f64) -> (ZAlpha, ZAlpha, f64, f64, f64) {
        let (a, b, sig1, sig2, sig4) = Self::balancing_unit_exps(r1, r2, r4);
        let eta = Self::unit_pow_signed(Self::ALPHA, Self::ALPHA_INV, a)
            .mul(Self::unit_pow_signed(Self::BETA, Self::BETA_INV, b));
        let eta_inv = Self::unit_pow_signed(Self::ALPHA, Self::ALPHA_INV, -a)
            .mul(Self::unit_pow_signed(Self::BETA, Self::BETA_INV, -b));
        debug_assert_eq!(eta.mul(eta_inv), Self::ONE);
        (eta, eta_inv, sig1, sig2, sig4)
    }

    fn from_real_ninth(y: Ninth) -> Self {
        // 1 = [1,0,0,0,0,0], alpha = [0,1,-1,0,0,-1], alpha^2 = [2,-1,1,0,-1,0]
        let a1 = -y.c[5];
        let a2 = -y.c[4];
        let a0 = y.c[0] - 2 * a2;
        let res = Self { a: [a0, a1, a2] };
        debug_assert_eq!(res.to_ninth(), y, "from_real_ninth mismatch on {:?}", y);
        res
    }

    fn to_ninth(self) -> Ninth {
        let [a0, a1, a2] = self.a;
        Ninth {
            c: [a0 + 2 * a2, a1 - a2, -a1 + a2, 0, -a2, -a1],
        }
    }

    fn add(self, o: Self) -> Self {
        Self { a: [self.a[0] + o.a[0], self.a[1] + o.a[1], self.a[2] + o.a[2]] }
    }

    #[cfg(test)]
    fn sub(self, o: Self) -> Self {
        Self { a: [self.a[0] - o.a[0], self.a[1] - o.a[1], self.a[2] - o.a[2]] }
    }

    fn mul(self, o: Self) -> Self {
        let x = self.a;
        let y = o.a;
        let p0 = x[0] * y[0];
        let p1 = x[0] * y[1] + x[1] * y[0];
        let p2 = x[0] * y[2] + x[1] * y[1] + x[2] * y[0];
        let p3 = x[1] * y[2] + x[2] * y[1];
        let p4 = x[2] * y[2];
        Self {
            a: [p0 - p3, p1 + 3 * p3 - p4, p2 + 3 * p4],
        }
    }

    fn pow(self, mut e: usize) -> Self {
        let mut acc = Self::ONE;
        let mut base = self;
        while e > 0 {
            if (e & 1) != 0 {
                acc = acc.mul(base);
            }
            e >>= 1;
            if e > 0 {
                base = base.mul(base);
            }
        }
        acc
    }

    fn is_div_by_mu(self) -> bool {
        (self.a[0] + 2 * self.a[1] + 4 * self.a[2]).rem_euclid(3) == 0
    }

    fn div_mu(self) -> Self {
        let p = self.mul(Self::THREE_DIV_MU);
        debug_assert_eq!(p.a[0].rem_euclid(3), 0);
        debug_assert_eq!(p.a[1].rem_euclid(3), 0);
        debug_assert_eq!(p.a[2].rem_euclid(3), 0);
        Self { a: [p.a[0] / 3, p.a[1] / 3, p.a[2] / 3] }
    }

    /// Exact algebraic field norm N_{K^+/Q}(a0 + a1*alpha + a2*alpha^2).
    fn norm(self) -> i128 {
        let [a0, a1, a2] = self.a;
        // Matrix of multiplication by self in basis {1, alpha, alpha^2}:
        // col 0: (a0, a1, a2)
        // col 1: (-a2, a0 + 3*a2, a1)
        // col 2: (-a1, 3*a1 - a2, a0 + 3*a2)
        let m00 = a0;
        let m01 = -a2;
        let m02 = -a1;
        let m10 = a1;
        let m11 = a0 + 3 * a2;
        let m12 = 3 * a1 - a2;
        let m20 = a2;
        let m21 = a1;
        let m22 = a0 + 3 * a2;
        m00 * (m11 * m22 - m12 * m21)
            - m01 * (m10 * m22 - m12 * m20)
            + m02 * (m10 * m21 - m11 * m20)
    }

    fn embed(self, k: usize) -> f64 {
        let al = 2.0 * (2.0 * std::f64::consts::PI * (k as f64) / 9.0).cos();
        (self.a[0] as f64) + (self.a[1] as f64) * al + (self.a[2] as f64) * al * al
    }
}

// =================================================================================================
// 2. EXACT SINGLE-QUTRIT CLIFFORD_3 + T_3 ALGEBRA & LDE_CHI EXACT SYNTHESIS ENGINE
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
enum GateSym {
    H,
    Hd,
    S,
    Sd,
    X,
    Xd,
    Z,
    Zd,
    T,   // T_3 = diag(1, zeta_9, zeta_9^8) in SU(3, Z[zeta_9]), T_3^3 = Z_3
    Td,
    Ta,  // T_a = diag(1, 1, zeta_9) in U(3, Z[zeta_9]), T_a^3 = S_3
    Tad,
}

impl GateSym {
    fn inv(self) -> Self {
        match self {
            GateSym::H => GateSym::Hd,
            GateSym::Hd => GateSym::H,
            GateSym::S => GateSym::Sd,
            GateSym::Sd => GateSym::S,
            GateSym::X => GateSym::Xd,
            GateSym::Xd => GateSym::X,
            GateSym::Z => GateSym::Zd,
            GateSym::Zd => GateSym::Z,
            GateSym::T => GateSym::Td,
            GateSym::Td => GateSym::T,
            GateSym::Ta => GateSym::Tad,
            GateSym::Tad => GateSym::Ta,
        }
    }

    fn t_cost(self) -> usize {
        match self {
            GateSym::T | GateSym::Td | GateSym::Ta | GateSym::Tad => 1,
            _ => 0,
        }
    }
}

fn invert_word(w: &[GateSym]) -> Vec<GateSym> {
    w.iter().rev().map(|&g| g.inv()).collect()
}

fn word_t_count(w: &[GateSym]) -> usize {
    w.iter().map(|g| g.t_cost()).sum()
}

fn gate_matrix_ninth(g: GateSym) -> ([[Ninth; 3]; 3], usize) {
    let z = Ninth::ZERO;
    let o = Ninth::ONE;
    let w = Ninth::OMEGA;
    let w2 = Ninth::OMEGA2;
    let z9 = Ninth::ZETA9;
    let z9i = Ninth::zeta_pow(8);
    match g {
        GateSym::X => ([[z, z, o], [o, z, z], [z, o, z]], 0),
        GateSym::Xd => ([[z, o, z], [z, z, o], [o, z, z]], 0),
        GateSym::Z => ([[o, z, z], [z, w, z], [z, z, w2]], 0),
        GateSym::Zd => ([[o, z, z], [z, w2, z], [z, z, w]], 0),
        GateSym::S => ([[o, z, z], [z, o, z], [z, z, w]], 0),
        GateSym::Sd => ([[o, z, z], [z, o, z], [z, z, w2]], 0),
        GateSym::T => ([[o, z, z], [z, z9, z], [z, z, z9i]], 0),
        GateSym::Td => ([[o, z, z], [z, z9i, z], [z, z, z9]], 0),
        GateSym::Ta => ([[o, z, z], [z, o, z], [z, z, z9]], 0),
        GateSym::Tad => ([[o, z, z], [z, o, z], [z, z, z9i]], 0),
        GateSym::H => {
            let c = Ninth::H3_UNIT;
            let cw = c.mul(w);
            let cw2 = c.mul(w2);
            ([[c, c, c], [c, cw, cw2], [c, cw2, cw]], 3)
        }
        GateSym::Hd => {
            // chi^3 * H_3^dag = (-omega * conj(c_H)) * (omega^{-jk})
            let c = Ninth::OMEGA.neg().mul(Ninth::H3_UNIT.conj());
            let cw = c.mul(w);
            let cw2 = c.mul(w2);
            ([[c, c, c], [c, cw2, cw], [c, cw, cw2]], 3)
        }
    }
}

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
struct Mat3 {
    m: [[Ninth; 3]; 3],
    s: usize, // exact canonical lde_chi: M / chi^s
}

impl Mat3 {
    fn identity() -> Self {
        let z = Ninth::ZERO;
        let o = Ninth::ONE;
        Self { m: [[o, z, z], [z, o, z], [z, z, o]], s: 0 }
    }

    fn from_gate(g: GateSym) -> Self {
        let (m, s) = gate_matrix_ninth(g);
        let mut out = Self { m, s };
        out.normalize();
        out
    }

    fn normalize(&mut self) {
        while self.s > 0 {
            let mut all_div = true;
            'outer: for i in 0..3 {
                for j in 0..3 {
                    if !self.m[i][j].is_div_by_chi() {
                        all_div = false;
                        break 'outer;
                    }
                }
            }
            if !all_div {
                break;
            }
            for i in 0..3 {
                for j in 0..3 {
                    self.m[i][j] = self.m[i][j].div_chi();
                }
            }
            self.s -= 1;
        }
    }

    fn mul(self, o: Self) -> Self {
        let mut m = [[Ninth::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let mut acc = Ninth::ZERO;
                for k in 0..3 {
                    acc = acc.add(self.m[i][k].mul(o.m[k][j]));
                }
                m[i][j] = acc;
            }
        }
        let mut out = Self { m, s: self.s + o.s };
        out.normalize();
        out
    }

    fn dag(self) -> Self {
        let phase = Ninth::neg_zeta9_pow(self.s);
        let mut m = [[Ninth::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                m[i][j] = self.m[j][i].conj().mul(phase);
            }
        }
        let mut out = Self { m, s: self.s };
        out.normalize();
        out
    }

    fn same_projective(self, o: Self) -> bool {
        let d = self.dag().mul(o);
        if d.s != 0 {
            return false;
        }
        for i in 0..3 {
            for j in 0..3 {
                if i != j && !d.m[i][j].is_zero() {
                    return false;
                }
            }
        }
        let p = d.m[0][0];
        d.m[1][1] == p && d.m[2][2] == p && p.mul(p.conj()) == Ninth::ONE
    }
}

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
struct Vec3 {
    v: [Ninth; 3],
    s: usize, // v / chi^s
}

impl Vec3 {
    fn normalize(&mut self) {
        while self.s > 0
            && self.v[0].is_div_by_chi()
            && self.v[1].is_div_by_chi()
            && self.v[2].is_div_by_chi()
        {
            for i in 0..3 {
                self.v[i] = self.v[i].div_chi();
            }
            self.s -= 1;
        }
    }

    fn apply(m: Mat3, v: Vec3) -> Vec3 {
        let mut out = [Ninth::ZERO; 3];
        for i in 0..3 {
            let mut acc = Ninth::ZERO;
            for k in 0..3 {
                acc = acc.add(m.m[i][k].mul(v.v[k]));
            }
            out[i] = acc;
        }
        let mut r = Vec3 { v: out, s: m.s + v.s };
        r.normalize();
        r
    }

    fn is_unit_exact(self) -> bool {
        let sum = self.v[0]
            .norm_sq_real()
            .add(self.v[1].norm_sq_real())
            .add(self.v[2].norm_sq_real());
        sum == ZAlpha::MU.pow(self.s)
    }
}

/// Evaluate a gate word using exact BigInt matrices (zero overflow for any word length).
fn eval_word_big(word: &[GateSym]) -> BigMat3 {
    let mut acc = BigMat3::identity();
    for &g in word {
        acc = acc.mul(&BigMat3::from_gate(g));
    }
    acc
}

fn eval_word_i128(word: &[GateSym]) -> Mat3 {
    let mut acc = Mat3::identity();
    for &g in word {
        acc = acc.mul(Mat3::from_gate(g));
    }
    acc
}

/// 27 exact diagonal+Hadamard reduction layers G(a, b, c) = H_3 * Z_3^a * S_3^b * T_3^c
/// with a, b in {0, 1, 2}, c in {-1, 0, 1}. Every layer has T_3-count |c| <= 1.
struct ReductionStep {
    word: Vec<GateSym>,
    mat: Mat3,
    t_cost: usize,
}

fn build_reduction_layers() -> Vec<ReductionStep> {
    let mut layers = Vec::with_capacity(27);
    let m_h = Mat3::from_gate(GateSym::H);
    let m_z = Mat3::from_gate(GateSym::Z);
    let m_s = Mat3::from_gate(GateSym::S);
    let m_t = Mat3::from_gate(GateSym::T);
    let m_td = Mat3::from_gate(GateSym::Td);

    for &tc in &[0i32, 1, -1] {
        for a in 0..3 {
            for b in 0..3 {
                let mut w = Vec::new();
                let mut m = m_h;
                w.push(GateSym::H);
                if a == 1 {
                    w.push(GateSym::Z);
                    m = m.mul(m_z);
                } else if a == 2 {
                    w.push(GateSym::Zd);
                    m = m.mul(Mat3::from_gate(GateSym::Zd));
                }
                if b == 1 {
                    w.push(GateSym::S);
                    m = m.mul(m_s);
                } else if b == 2 {
                    w.push(GateSym::Sd);
                    m = m.mul(Mat3::from_gate(GateSym::Sd));
                }
                if tc == 1 {
                    w.push(GateSym::T);
                    m = m.mul(m_t);
                } else if tc == -1 {
                    w.push(GateSym::Td);
                    m = m.mul(m_td);
                }
                layers.push(ReductionStep {
                    word: w,
                    mat: m,
                    t_cost: tc.unsigned_abs() as usize,
                });
            }
        }
    }
    layers
}

/// Full 81-element diagonal+Hadamard reduction layer set H_3 * diag(1, zeta_9^j, zeta_9^k)
/// for all (j, k) in (Z/9Z)^2, closing the index-3 determinant coset in PU_3(Z[zeta_9][1/chi]).
/// Decomposes every diagonal phase into minimal T-count (<= 2 non-Clifford gates, <= 1 on 7/9 cosets).
fn build_reduction_layers_81() -> Vec<ReductionStep> {
    let mut layers = Vec::with_capacity(81);
    let m_h = Mat3::from_gate(GateSym::H);
    for j in 0..9usize {
        for k in 0..9usize {
            let mut w = vec![GateSym::H];
            // Write diag(1, zeta_9^j, zeta_9^k) = Z^a * S^b * D_noncliff
            // where D_noncliff uses minimal count in {T, Td, Ta, Tad, H^2 Ta H^2, H^2 Tad H^2}.
            let j_mod = j % 3;
            let k_mod = k % 3;
            // Choose minimal non-Clifford factor matching (j_mod, k_mod) mod 3:
            let (nc_w, dj, dk): (Vec<GateSym>, usize, usize) = match (j_mod, k_mod) {
                (0, 0) => (vec![], 0, 0),
                (1, 2) => (vec![GateSym::T], 1, 8),
                (2, 1) => (vec![GateSym::Td], 8, 1),
                (0, 1) => (vec![GateSym::Ta], 0, 1),
                (0, 2) => (vec![GateSym::Tad], 0, 8),
                (1, 0) => (vec![GateSym::H, GateSym::H, GateSym::Ta, GateSym::H, GateSym::H], 1, 0),
                (2, 0) => (vec![GateSym::H, GateSym::H, GateSym::Tad, GateSym::H, GateSym::H], 8, 0),
                (1, 1) => (vec![GateSym::H, GateSym::H, GateSym::Ta, GateSym::H, GateSym::H, GateSym::Ta], 1, 1),
                (2, 2) => (vec![GateSym::H, GateSym::H, GateSym::Tad, GateSym::H, GateSym::H, GateSym::Tad], 8, 8),
                _ => unreachable!(),
            };
            let rem_j = (j + 9 - dj) % 9;
            let rem_k = (k + 9 - dk) % 9;
            assert_eq!(rem_j % 3, 0);
            assert_eq!(rem_k % 3, 0);
            let a = (rem_j / 3) % 3;
            let b = ((rem_k / 3) + 3 - (2 * a) % 3) % 3;
            if a == 1 { w.push(GateSym::Z); } else if a == 2 { w.push(GateSym::Zd); }
            if b == 1 { w.push(GateSym::S); } else if b == 2 { w.push(GateSym::Sd); }
            w.extend(nc_w);
            let mat = eval_word_i128(&w);
            let expected = m_h.mul(Mat3 {
                m: [
                    [Ninth::ONE, Ninth::ZERO, Ninth::ZERO],
                    [Ninth::ZERO, Ninth::zeta_pow(j), Ninth::ZERO],
                    [Ninth::ZERO, Ninth::ZERO, Ninth::zeta_pow(k)],
                ],
                s: 0,
            });
            debug_assert!(mat.same_projective(expected));
            let tc = word_t_count(&w);
            layers.push(ReductionStep { word: w, mat, t_cost: tc });
        }
    }
    layers
}

/// Exact synthesis of a monomial matrix (s == 0) in <H_3, S_3, T_3> up to global phase in <+-zeta_9>.
fn synthesize_monomial(u: Mat3) -> Option<Vec<GateSym>> {
    assert_eq!(u.s, 0);
    // Find permutation p[col] = row
    let mut perm = [0usize; 3];
    for col in 0..3 {
        let mut found = None;
        for row in 0..3 {
            if !u.m[row][col].is_zero() {
                if found.is_some() {
                    return None;
                }
                found = Some(row);
            }
        }
        perm[col] = found?;
    }
    // 6 permutations generated by X (0->1->2->0) and H^2 = -P_{12} (1<->2)
    let perm_word: Vec<GateSym> = match perm {
        [0, 1, 2] => vec![],
        [1, 2, 0] => vec![GateSym::X],
        [2, 0, 1] => vec![GateSym::Xd],
        [0, 2, 1] => vec![GateSym::H, GateSym::H],
        [1, 0, 2] => vec![GateSym::X, GateSym::H, GateSym::H],
        [2, 1, 0] => vec![GateSym::Xd, GateSym::H, GateSym::H],
        _ => return None,
    };
    let p_mat = eval_word_i128(&perm_word);
    // Remaining diagonal matrix D = P^dag * U (so U = P * D)
    let d_mat = p_mat.dag().mul(u);
    if d_mat.s != 0 {
        return None;
    }
    // Extract relative phases d1/d0 and d2/d0 in {+-zeta_9^k}
    let inv0 = d_mat.m[0][0].conj();
    let r1 = d_mat.m[1][1].mul(inv0);
    let r2 = d_mat.m[2][2].mul(inv0);
    let find_z9 = |x: Ninth| -> Option<usize> {
        for k in 0..9 {
            if x == Ninth::zeta_pow(k) {
                return Some(k);
            }
        }
        None
    };
    let e1 = find_z9(r1)?;
    let e2 = find_z9(r2)?;
    if (e1 + e2) % 3 != 0 {
        return None;
    }
    // Decompose diag(1, zeta_9^e1, zeta_9^e2) = Z^a * S^b * T^c
    let (tc, r1_rem, r2_rem) = match e1 % 3 {
        0 => (0i32, e1, e2),
        1 => (1, (e1 + 8) % 9, (e2 + 1) % 9),
        _ => (-1, (e1 + 1) % 9, (e2 + 8) % 9),
    };
    assert_eq!(r1_rem % 3, 0);
    assert_eq!(r2_rem % 3, 0);
    let a = (r1_rem / 3) % 3;
    let b = ((r2_rem / 3) + 3 - (2 * a) % 3) % 3;
    let mut w = perm_word;
    if a == 1 {
        w.push(GateSym::Z);
    } else if a == 2 {
        w.push(GateSym::Zd);
    }
    if b == 1 {
        w.push(GateSym::S);
    } else if b == 2 {
        w.push(GateSym::Sd);
    }
    if tc == 1 {
        w.push(GateSym::T);
    } else if tc == -1 {
        w.push(GateSym::Td);
    }
    debug_assert!(eval_word_i128(&w).same_projective(u));
    Some(w)
}

/// Exact lde_chi-descent synthesis of ANY unitary U in <H_3, S_3, T_3> (U = M / chi^s).
/// Strictly reduces lde_chi(U) to 0 step by step (with bounded 2-step lookahead for any plateau),
/// returning exact word W with W == U up to global phase in <+-zeta_9>.
fn synthesize_exact_matrix_lde(
    target: Mat3,
    layers: &[ReductionStep],
) -> Option<(Vec<GateSym>, usize, usize)> {
    let mut cur = target;
    let mut left_words: Vec<Vec<GateSym>> = Vec::new();
    let mut strict_drops = 0usize;
    let mut total_steps = 0usize;
    let mut visited: HashSet<Mat3> = HashSet::new();
    visited.insert(cur);

    while cur.s > 0 {
        if total_steps > 4 * target.s + 64 {
            return None;
        }
        // 1-step greedy strict lde_chi reduction
        let mut best_1: Option<(usize, usize, usize, Mat3)> = None; // (new_s, t_cost, idx, mat)
        for (idx, step) in layers.iter().enumerate() {
            let nxt = step.mat.mul(cur);
            if nxt.s < cur.s {
                let cand = (nxt.s, step.t_cost, idx, nxt);
                if best_1.is_none() || (cand.0, cand.1) < (best_1.unwrap().0, best_1.unwrap().1) {
                    best_1 = Some(cand);
                }
            }
        }
        if let Some((_, _, idx, nxt)) = best_1 {
            left_words.push(layers[idx].word.clone());
            cur = nxt;
            visited.insert(cur);
            strict_drops += 1;
            total_steps += 1;
            continue;
        }
        // Bounded 2-step lookahead if a 1-step plateau occurs
        let mut best_2: Option<(usize, usize, usize, usize, Mat3)> = None;
        for (i1, st1) in layers.iter().enumerate() {
            let m1 = st1.mat.mul(cur);
            if m1.s > cur.s + 1 || visited.contains(&m1) {
                continue;
            }
            for (i2, st2) in layers.iter().enumerate() {
                let m2 = st2.mat.mul(m1);
                if m2.s < cur.s {
                    let tc = st1.t_cost + st2.t_cost;
                    let cand = (m2.s, tc, i1, i2, m2);
                    if best_2.is_none()
                        || (cand.0, cand.1) < (best_2.unwrap().0, best_2.unwrap().1)
                    {
                        best_2 = Some(cand);
                    }
                }
            }
        }
        if let Some((_, _, i1, i2, m2)) = best_2 {
            left_words.push(layers[i1].word.clone());
            left_words.push(layers[i2].word.clone());
            cur = m2;
            visited.insert(cur);
            strict_drops += 1;
            total_steps += 2;
            continue;
        }
        return None;
    }

    // cur.s == 0: now L_k ... L_2 L_1 * target = cur => target = L_1^dag L_2^dag ... L_k^dag * cur
    let tail = synthesize_monomial(cur)?;
    let mut full = Vec::new();
    for lw in left_words.iter() {
        full.extend(invert_word(lw));
    }
    full.extend(tail);
    Some((full, strict_drops, total_steps))
}

/// Exact lde_chi-descent column state-preparation synthesizer:
/// Given any exact unit vector w in (Z[zeta_9][1/chi])^3 satisfying the mod-chi and mod-chi^2
/// congruences, finds an exact <H_3, S_3, T_3> word W such that W |0> = phase * w.
fn synthesize_exact_column_lde(
    target: Vec3,
    layers: &[ReductionStep],
) -> Option<(Vec<GateSym>, usize)> {
    debug_assert!(target.is_unit_exact());
    let mut cur = target;
    let mut left_words: Vec<Vec<GateSym>> = Vec::new();
    let mut steps = 0usize;
    let mut visited: HashSet<Vec3> = HashSet::new();
    visited.insert(cur);

    while cur.s > 0 {
        if steps > 4 * target.s + 64 {
            return None;
        }
        let mut best_1: Option<(usize, usize, usize, Vec3)> = None;
        for (idx, st) in layers.iter().enumerate() {
            let nxt = Vec3::apply(st.mat, cur);
            if nxt.s < cur.s {
                let cand = (nxt.s, st.t_cost, idx, nxt);
                if best_1.is_none() || (cand.0, cand.1) < (best_1.unwrap().0, best_1.unwrap().1) {
                    best_1 = Some(cand);
                }
            }
        }
        if let Some((_, _, idx, nxt)) = best_1 {
            left_words.push(layers[idx].word.clone());
            cur = nxt;
            visited.insert(cur);
            steps += 1;
            continue;
        }
        // 2-step lookahead
        let mut best_2: Option<(usize, usize, usize, usize, Vec3)> = None;
        for (i1, st1) in layers.iter().enumerate() {
            let v1 = Vec3::apply(st1.mat, cur);
            if v1.s > cur.s + 1 || visited.contains(&v1) {
                continue;
            }
            for (i2, st2) in layers.iter().enumerate() {
                let v2 = Vec3::apply(st2.mat, v1);
                if v2.s < cur.s {
                    let tc = st1.t_cost + st2.t_cost;
                    let cand = (v2.s, tc, i1, i2, v2);
                    if best_2.is_none()
                        || (cand.0, cand.1) < (best_2.unwrap().0, best_2.unwrap().1)
                    {
                        best_2 = Some(cand);
                    }
                }
            }
        }
        if let Some((_, _, i1, i2, v2)) = best_2 {
            left_words.push(layers[i1].word.clone());
            left_words.push(layers[i2].word.clone());
            cur = v2;
            visited.insert(cur);
            steps += 2;
            continue;
        }
        return None;
    }

    // cur.s == 0: unit vector with exactly one nonzero entry
    let pos = (0..3).find(|&i| !cur.v[i].is_zero())?;
    for i in 0..3 {
        if i != pos && !cur.v[i].is_zero() {
            return None;
        }
    }
    let tail: Vec<GateSym> = match pos {
        0 => vec![],
        1 => vec![GateSym::X],
        2 => vec![GateSym::Xd],
        _ => unreachable!(),
    };
    let mut full = Vec::new();
    for lw in left_words.iter() {
        full.extend(invert_word(lw));
    }
    full.extend(tail);
    Some((full, steps))
}

// =================================================================================================
// 3. DOUBLE-DOUBLE (106-BIT / 32-DIGIT FMA), 6D LLL, MILLER-RABIN & NORM SOLVER |u0|^2 = xi
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct Dd {
    hi: f64,
    lo: f64,
}

impl Dd {
    const ZERO: Dd = Dd { hi: 0.0, lo: 0.0 };
    const ONE: Dd = Dd { hi: 1.0, lo: 0.0 };

    #[inline]
    fn from_f64(x: f64) -> Self { Self { hi: x, lo: 0.0 } }

    #[inline]
    fn from_i128(v: i128) -> Self {
        let hi = v as f64;
        let rem = v - (hi as i128);
        let lo = rem as f64;
        Self::quick_two_sum(hi, lo)
    }

    #[inline]
    fn quick_two_sum(a: f64, b: f64) -> Self {
        let s = a + b;
        let e = b - (s - a);
        Self { hi: s, lo: e }
    }

    #[inline]
    fn two_sum(a: f64, b: f64) -> Self {
        let s = a + b;
        let v = s - a;
        let e = (a - (s - v)) + (b - v);
        Self { hi: s, lo: e }
    }

    #[inline]
    fn two_prod(a: f64, b: f64) -> Self {
        let p = a * b;
        let e = a.mul_add(b, -p);
        Self { hi: p, lo: e }
    }

    #[inline]
    fn neg(self) -> Self { Self { hi: -self.hi, lo: -self.lo } }

    #[inline]
    fn abs(self) -> Self { if self.hi < 0.0 { self.neg() } else { self } }

    #[inline]
    fn add(self, o: Self) -> Self {
        let s = Self::two_sum(self.hi, o.hi);
        let t = Self::two_sum(self.lo, o.lo);
        let c = Self::quick_two_sum(s.hi, s.lo + t.hi);
        Self::quick_two_sum(c.hi, c.lo + t.lo)
    }

    #[inline]
    fn sub(self, o: Self) -> Self { self.add(o.neg()) }

    #[inline]
    fn mul(self, o: Self) -> Self {
        let p = Self::two_prod(self.hi, o.hi);
        let e = self.hi.mul_add(o.lo, self.lo * o.hi) + p.lo;
        Self::quick_two_sum(p.hi, e)
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        let q1 = self.hi / o.hi;
        let r = self.sub(o.mul(Self::from_f64(q1)));
        let q2 = r.hi / o.hi;
        let r2 = r.sub(o.mul(Self::from_f64(q2)));
        let q3 = r2.hi / o.hi;
        let s = Self::quick_two_sum(q1, q2);
        s.add(Self::from_f64(q3))
    }

    #[inline]
    fn sqrt(self) -> Self {
        if self.hi <= 0.0 { return Self::ZERO; }
        let x = Self::from_f64(self.hi.sqrt());
        // 1 Newton step doubles 53-bit -> 106-bit accuracy!
        let half = Self::from_f64(0.5);
        x.add(self.div(x)).mul(half)
    }

    fn powi(self, mut exp: i32) -> Self {
        if exp == 0 { return Self::ONE; }
        let neg = exp < 0;
        let mut e = if neg { (-exp) as u32 } else { exp as u32 };
        let mut acc = Self::ONE;
        let mut base = self;
        while e > 0 {
            if (e & 1) != 0 { acc = acc.mul(base); }
            e >>= 1;
            if e > 0 { base = base.mul(base); }
        }
        if neg { Self::ONE.div(acc) } else { acc }
    }

    #[inline]
    fn round_i128(self) -> i128 {
        let r_hi = self.hi.round();
        let rem = self.sub(Self::from_f64(r_hi));
        let r_lo = rem.hi.round();
        (r_hi as i128) + (r_lo as i128)
    }
}

/// Exact 32-digit (106-bit) tables for zeta_9^j in sigma_1, sigma_2, sigma_4 embeddings.
struct DdZetaTable {
    cos_t: [[Dd; 6]; 3], // idx 0 -> k=1, idx 1 -> k=2, idx 2 -> k=4
    sin_t: [[Dd; 6]; 3],
    al: [Dd; 3],         // alpha = 2 cos(2*pi*k/9)
    bt: [Dd; 3],         // beta = 1 - alpha
    mu: [Dd; 3],         // mu = 2 - alpha
    chi_re: [Dd; 3],
    chi_im: [Dd; 3],
    chi_mod: [Dd; 3],
}

fn build_dd_zeta_table() -> DdZetaTable {
    let ks = [1usize, 2, 4];
    let mut cos_t = [[Dd::ZERO; 6]; 3];
    let mut sin_t = [[Dd::ZERO; 6]; 3];
    let mut al = [Dd::ZERO; 3];
    let mut bt = [Dd::ZERO; 3];
    let mut mu = [Dd::ZERO; 3];
    let mut chi_re = [Dd::ZERO; 3];
    let mut chi_im = [Dd::ZERO; 3];
    let mut chi_mod = [Dd::ZERO; 3];
    let two = Dd::from_f64(2.0);
    let three = Dd::from_f64(3.0);

    for (idx, &k) in ks.iter().enumerate() {
        let ang = 2.0 * std::f64::consts::PI * (k as f64) / 9.0;
        // Refine alpha = 2 cos(2*pi*k/9) via Newton on alpha^3 - 3*alpha + 1 = 0 to full 106-bit precision!
        let mut a = Dd::from_f64(2.0 * ang.cos());
        for _ in 0..3 {
            let f = a.mul(a).mul(a).sub(three.mul(a)).add(Dd::ONE);
            let df = three.mul(a.mul(a).sub(Dd::ONE));
            a = a.sub(f.div(df));
        }
        let c1 = a.div(two);
        let s1_abs = Dd::ONE.sub(c1.mul(c1)).sqrt();
        let s1 = if ang.sin() >= 0.0 { s1_abs } else { s1_abs.neg() };
        al[idx] = a;
        bt[idx] = Dd::ONE.sub(a);
        mu[idx] = two.sub(a);
        chi_re[idx] = Dd::ONE.sub(c1);
        chi_im[idx] = s1.neg();
        chi_mod[idx] = mu[idx].sqrt();

        cos_t[idx][0] = Dd::ONE;
        sin_t[idx][0] = Dd::ZERO;
        for j in 1..6 {
            cos_t[idx][j] = cos_t[idx][j - 1].mul(c1).sub(sin_t[idx][j - 1].mul(s1));
            sin_t[idx][j] = sin_t[idx][j - 1].mul(c1).add(cos_t[idx][j - 1].mul(s1));
        }
    }
    DdZetaTable { cos_t, sin_t, al, bt, mu, chi_re, chi_im, chi_mod }
}

impl Ninth {
    fn embed_dd(self, idx: usize, tbl: &DdZetaTable) -> (Dd, Dd) {
        let mut re = Dd::ZERO;
        let mut im = Dd::ZERO;
        for j in 0..6 {
            if self.c[j] != 0 {
                let cj = Dd::from_i128(self.c[j]);
                re = re.add(cj.mul(tbl.cos_t[idx][j]));
                im = im.add(cj.mul(tbl.sin_t[idx][j]));
            }
        }
        (re, im)
    }
}

fn dot6_dd(a: &[Dd; 6], b: &[Dd; 6]) -> Dd {
    let mut s = Dd::ZERO;
    for i in 0..6 {
        s = s.add(a[i].mul(b[i]));
    }
    s
}

/// 6D LLL lattice basis reduction in 106-bit (32-digit) double-double precision keeping exact
/// integer basis rows `int_basis` synced with recomputed `Dd` embedding `flt_basis`.
fn lll_reduce_6d_dd<F>(int_basis: &mut [[i128; 6]; 6], flt_basis: &mut [[Dd; 6]; 6], map_fn: F)
where
    F: Fn([i128; 6]) -> [Dd; 6],
{
    let delta = Dd::from_f64(0.99);
    let mut b_star = [[Dd::ZERO; 6]; 6];
    let mut mu = [[Dd::ZERO; 6]; 6];
    let mut b_norm = [Dd::ZERO; 6];

    let compute_gs = |fb: &[[Dd; 6]; 6],
                      bs: &mut [[Dd; 6]; 6],
                      mu_m: &mut [[Dd; 6]; 6],
                      bn: &mut [Dd; 6]| {
        for i in 0..6 {
            bs[i] = fb[i];
            for j in 0..i {
                let m = if bn[j].hi > 1e-300 {
                    dot6_dd(&fb[i], &bs[j]).div(bn[j])
                } else {
                    Dd::ZERO
                };
                mu_m[i][j] = m;
                for c in 0..6 {
                    bs[i][c] = bs[i][c].sub(m.mul(bs[j][c]));
                }
            }
            bn[i] = dot6_dd(&bs[i], &bs[i]);
        }
    };

    compute_gs(flt_basis, &mut b_star, &mut mu, &mut b_norm);
    let mut k = 1usize;
    let mut iters = 0usize;
    while k < 6 && iters < 4000 {
        iters += 1;
        for j in (0..k).rev() {
            let mut sub_it = 0;
            while mu[k][j].hi.abs() > 0.5 && sub_it < 16 {
                sub_it += 1;
                let q = mu[k][j].round_i128();
                if q == 0 {
                    break;
                }
                for c in 0..6 {
                    int_basis[k][c] -= q * int_basis[j][c];
                }
                flt_basis[k] = map_fn(int_basis[k]);
                compute_gs(flt_basis, &mut b_star, &mut mu, &mut b_norm);
            }
        }
        let lhs = b_norm[k];
        let rhs = delta.sub(mu[k][k - 1].mul(mu[k][k - 1])).mul(b_norm[k - 1]);
        if lhs.hi >= rhs.hi {
            k += 1;
        } else {
            int_basis.swap(k, k - 1);
            flt_basis.swap(k, k - 1);
            compute_gs(flt_basis, &mut b_star, &mut mu, &mut b_norm);
            if k > 1 {
                k -= 1;
            }
        }
    }
}

fn mul_mod_u128(a: u128, b: u128, m: u128) -> u128 {
    // Russian peasant modular multiplication (overflow-safe for all 128-bit moduli)
    let mut res = 0u128;
    let mut aa = a % m;
    let mut bb = b % m;
    while bb > 0 {
        if (bb & 1) != 0 {
            res = if res >= m - aa { res - (m - aa) } else { res + aa };
        }
        bb >>= 1;
        if bb > 0 {
            aa = if aa >= m - aa { aa - (m - aa) } else { aa + aa };
        }
    }
    res
}

fn pow_mod_u128(mut base: u128, mut exp: u128, m: u128) -> u128 {
    let mut acc = 1u128;
    base %= m;
    while exp > 0 {
        if (exp & 1) != 0 {
            acc = mul_mod_u128(acc, base, m);
        }
        exp >>= 1;
        if exp > 0 {
            base = mul_mod_u128(base, base, m);
        }
    }
    acc
}

fn is_probable_prime_u128(n: u128) -> bool {
    if n < 2 {
        return false;
    }
    for &p in &[2u128, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37] {
        if n == p {
            return true;
        }
        if n % p == 0 {
            return false;
        }
    }
    let mut d = n - 1;
    let mut r = 0u32;
    while (d & 1) == 0 {
        d >>= 1;
        r += 1;
    }
    for &a in &[2u128, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37] {
        let mut x = pow_mod_u128(a, d, n);
        if x == 1 || x == n - 1 {
            continue;
        }
        let mut comp = true;
        for _ in 1..r {
            x = mul_mod_u128(x, x, n);
            if x == n - 1 {
                comp = false;
                break;
            }
        }
        if comp {
            return false;
        }
    }
    true
}

#[derive(Clone, Debug)]
struct BigZAlpha {
    a: [BigInt; 3],
}

impl BigZAlpha {
    fn from_za(z: ZAlpha) -> Self {
        Self { a: std::array::from_fn(|i| BigInt::from_i128(z.a[i])) }
    }
    fn from_real_bigninth(y: &BigNinth) -> Self {
        let a1 = y.c[5].neg_val();
        let a2 = y.c[4].neg_val();
        let a0 = y.c[0].sub(&a2.add(&a2));
        Self { a: [a0, a1, a2] }
    }
    fn sub(&self, o: &Self) -> Self {
        Self { a: std::array::from_fn(|i| self.a[i].sub(&o.a[i])) }
    }
    fn mul(&self, o: &Self) -> Self {
        let x = &self.a;
        let y = &o.a;
        let p0 = x[0].mul(&y[0]);
        let p1 = x[0].mul(&y[1]).add(&x[1].mul(&y[0]));
        let p2 = x[0].mul(&y[2]).add(&x[1].mul(&y[1])).add(&x[2].mul(&y[0]));
        let p3 = x[1].mul(&y[2]).add(&x[2].mul(&y[1]));
        let p4 = x[2].mul(&y[2]);
        let three = BigInt::from_i128(3);
        Self {
            a: [
                p0.sub(&p3),
                p1.add(&three.mul(&p3)).sub(&p4),
                p2.add(&three.mul(&p4)),
            ],
        }
    }
    fn pow(&self, mut e: usize) -> Self {
        let mut acc = Self::from_za(ZAlpha::ONE);
        let mut base = self.clone();
        while e > 0 {
            if (e & 1) != 0 { acc = acc.mul(&base); }
            e >>= 1;
            if e > 0 { base = base.mul(&base); }
        }
        acc
    }
    fn to_za(&self) -> Option<ZAlpha> {
        Some(ZAlpha { a: [self.a[0].to_i128()?, self.a[1].to_i128()?, self.a[2].to_i128()?] })
    }
    fn to_bigninth(&self) -> BigNinth {
        let a0 = &self.a[0];
        let a1 = &self.a[1];
        let a2 = &self.a[2];
        let two_a2 = a2.add(a2);
        BigNinth {
            c: [
                a0.add(&two_a2),
                a1.sub(a2),
                a2.sub(a1),
                BigInt::zero(),
                a2.neg_val(),
                a1.neg_val(),
            ],
        }
    }
    fn unit_pow_signed(u: ZAlpha, u_inv: ZAlpha, exp: i32) -> Self {
        if exp >= 0 {
            Self::from_za(u).pow(exp as usize)
        } else {
            Self::from_za(u_inv).pow((-exp) as usize)
        }
    }
    fn balancing_unit_big(r1: f64, r2: f64, r4: f64) -> (Self, Self, f64, f64, f64) {
        let (a, b, sig1, sig2, sig4) = ZAlpha::balancing_unit_exps(r1, r2, r4);
        let eta = Self::unit_pow_signed(ZAlpha::ALPHA, ZAlpha::ALPHA_INV, a)
            .mul(&Self::unit_pow_signed(ZAlpha::BETA, ZAlpha::BETA_INV, b));
        let eta_inv = Self::unit_pow_signed(ZAlpha::ALPHA, ZAlpha::ALPHA_INV, -a)
            .mul(&Self::unit_pow_signed(ZAlpha::BETA, ZAlpha::BETA_INV, -b));
        (eta, eta_inv, sig1, sig2, sig4)
    }
}

/// Balance xi = mu^s - |u1|^2 - |u2|^2 by eta^2 in overflow-free BigInt arithmetic and solve
/// |u0|^2 = xi in Z[zeta_9] (returning exact u0 in i128).
fn solve_norm_equation_big(
    mu_s_big: &BigZAlpha,
    u1: Ninth,
    u2: Ninth,
    xi_s1: f64,
    xi_s2: f64,
    xi_s4: f64,
) -> Option<Ninth> {
    if !(xi_s1 > 0.0 && xi_s2 > 0.0 && xi_s4 > 0.0) {
        return None;
    }
    let s1 = xi_s1.sqrt();
    let s2 = xi_s2.sqrt();
    let s4 = xi_s4.sqrt();
    let (eta_big, eta_inv_big, e1, e2, e4) = BigZAlpha::balancing_unit_big(s1, s2, s4);
    let eta_sq_big = eta_big.mul(&eta_big);

    let bn1 = BigNinth::from_ninth(u1);
    let bn2 = BigNinth::from_ninth(u2);
    let n1_big = BigZAlpha::from_real_bigninth(&bn1.mul(&bn1.conj()));
    let n2_big = BigZAlpha::from_real_bigninth(&bn2.mul(&bn2.conj()));
    let xi_big = mu_s_big.sub(&n1_big).sub(&n2_big);
    let xi_bal_big = xi_big.mul(&eta_sq_big);
    let xi_bal = xi_bal_big.to_za()?;

    // Now xi_bal is already balanced with tiny coefficients (~3^{s/3}), so solve |pi_bal|^2 == xi_bal!
    let sb1_sq = xi_s1 * e1 * e1;
    let sb2_sq = xi_s2 * e2 * e2;
    let sb4_sq = xi_s4 * e4 * e4;
    let pi_bal = solve_norm_equation_ninth(xi_bal, sb1_sq, sb2_sq, sb4_sq)?;
    // Recover u0 = eta_inv * pi_bal via BigNinth (exact, overflow-free) then convert to Ninth
    let b_u0 = BigNinth::from_ninth(pi_bal).mul(&eta_inv_big.to_bigninth());
    let u0 = Ninth {
        c: [
            b_u0.c[0].to_i128()?,
            b_u0.c[1].to_i128()?,
            b_u0.c[2].to_i128()?,
            b_u0.c[3].to_i128()?,
            b_u0.c[4].to_i128()?,
            b_u0.c[5].to_i128()?,
        ],
    };
    Some(u0)
}

/// Solve |u|^2 = xi in Z[zeta_9] when xi is balanced and totally positive in Z[alpha] with
/// cancellation-free positive embeddings (xi_s1, xi_s2, xi_s4).
fn solve_norm_equation_ninth(xi: ZAlpha, xi_s1: f64, xi_s2: f64, xi_s4: f64) -> Option<Ninth> {
    if !(xi_s1 > 0.0 && xi_s2 > 0.0 && xi_s4 > 0.0) {
        return None;
    }
    let mut rem_xi = xi;
    let mut cur_s1 = xi_s1;
    let mut cur_s2 = xi_s2;
    let mut cur_s4 = xi_s4;
    let mu1 = ZAlpha::MU.embed(1);
    let mu2 = ZAlpha::MU.embed(2);
    let mu4 = ZAlpha::MU.embed(4);
    let mut chi_pow = 0usize;
    while rem_xi.is_div_by_mu() {
        rem_xi = rem_xi.div_mu();
        cur_s1 /= mu1;
        cur_s2 /= mu2;
        cur_s4 /= mu4;
        chi_pow += 1;
    }
    let n_abs = rem_xi.norm();
    if n_abs <= 0 {
        return None;
    }
    let mut rem_n = n_abs as u128;

    // Trial divide by small primes <= 1000
    let mut split_primes: Vec<u128> = Vec::new();
    let mut inert_scale = Ninth::ONE;
    for p in (2u128..=1000).filter(|&x| is_probable_prime_u128(x)) {
        if rem_n % p != 0 {
            continue;
        }
        let mut mult = 0usize;
        while rem_n % p == 0 {
            rem_n /= p;
            mult += 1;
        }
        if p % 9 == 1 {
            for _ in 0..mult {
                split_primes.push(p);
            }
        } else if p % 9 == 8 {
            // Splits into 3 ideals in Z[alpha], each inert in Z[zeta_9] -> must have even multiplicity
            if mult % 2 != 0 {
                return None;
            }
            // Only handle simple case p^3 | N(xi) when p | rem_xi in Z[alpha]
            if mult % 6 == 0 {
                let k = mult / 6;
                let pk = (p as i128).pow(k as u32);
                if rem_xi.a[0] % pk == 0 && rem_xi.a[1] % pk == 0 && rem_xi.a[2] % pk == 0 {
                    rem_xi = ZAlpha {
                        a: [rem_xi.a[0] / pk, rem_xi.a[1] / pk, rem_xi.a[2] / pk],
                    };
                    let pkf = pk as f64;
                    cur_s1 /= pkf;
                    cur_s2 /= pkf;
                    cur_s4 /= pkf;
                    inert_scale = inert_scale.mul(Ninth::of_int(pk));
                } else {
                    return None;
                }
            } else {
                return None;
            }
        } else {
            // Inert in Z[alpha] (p % 9 in {2, 4, 5, 7}): norm is p^3; need p^6 | N(xi)
            if mult % 6 != 0 {
                return None;
            }
            let k = mult / 6;
            let pk = (p as i128).pow(k as u32);
            if rem_xi.a[0] % pk == 0 && rem_xi.a[1] % pk == 0 && rem_xi.a[2] % pk == 0 {
                rem_xi = ZAlpha {
                    a: [rem_xi.a[0] / pk, rem_xi.a[1] / pk, rem_xi.a[2] / pk],
                };
                inert_scale = inert_scale.mul(Ninth::of_int(pk));
            } else {
                return None;
            }
        }
    }

    if rem_n > 1 {
        if rem_n % 9 != 1 || !is_probable_prime_u128(rem_n) {
            return None;
        }
        split_primes.push(rem_n);
    }

    // Solve each prime factor p == 1 (mod 9) sequentially by intersecting prime ideals via CRT / LLL.
    // Fast path: solve directly when split_primes has <= 1 distinct prime (or product of distinct primes via CRT!)
    // Actually CRT combines ANY distinct primes p_i == 1 (mod 9) into a single modulus M = prod p_i and root R mod M!
    // Check for repeated primes: skip if any prime repeats (rare for large primes).
    for i in 0..split_primes.len() {
        for j in (i + 1)..split_primes.len() {
            if split_primes[i] == split_primes[j] {
                return None;
            }
        }
    }

    let mut crt_mod: u128 = 1;
    let mut crt_root: u128 = 0;

    for &p in &split_primes {
        // Find primitive 9th root of unity r mod p
        let mut r_prim = 0u128;
        let exp = (p - 1) / 9;
        for g in 2u128..p {
            let cand = pow_mod_u128(g, exp, p);
            let cand3 = pow_mod_u128(cand, 3, p);
            if cand3 != 1 {
                r_prim = cand;
                break;
            }
        }
        if r_prim == 0 {
            return None;
        }
        // Check which root r_k in {r, r^2, r^4} satisfies rem_xi(r_k + r_k^{-1}) == 0 mod p
        let mut found_r = None;
        let a0 = rem_xi.a[0].rem_euclid(p as i128) as u128;
        let a1 = rem_xi.a[1].rem_euclid(p as i128) as u128;
        let a2 = rem_xi.a[2].rem_euclid(p as i128) as u128;
        for &e in &[1u128, 2, 4] {
            let rk = pow_mod_u128(r_prim, e, p);
            let rk_inv = pow_mod_u128(r_prim, 9 - e, p);
            let al = (rk + rk_inv) % p;
            let al2 = mul_mod_u128(al, al, p);
            let val = (a0 + mul_mod_u128(a1, al, p) + mul_mod_u128(a2, al2, p)) % p;
            if val == 0 {
                found_r = Some(rk);
                break;
            }
        }
        let rk = found_r?;
        // Combine (crt_root mod crt_mod) with (rk mod p) via CRT
        if crt_mod == 1 {
            crt_mod = p;
            crt_root = rk;
        } else {
            let inv_m = pow_mod_u128(crt_mod % p, p - 2, p);
            let diff = (rk + p - (crt_root % p)) % p;
            let t = mul_mod_u128(diff, inv_m, p);
            crt_root += crt_mod * t;
            crt_mod *= p;
        }
    }

    // Build 6x6 basis of ideal I = (crt_mod, zeta_9 - crt_root) inside Z[zeta_9]
    let m_i = crt_mod as i128;
    let r_i = crt_root as i128;
    let mut int_basis: [[i128; 6]; 6] = if crt_mod == 1 {
        [
            [1, 0, 0, 0, 0, 0],
            [0, 1, 0, 0, 0, 0],
            [0, 0, 1, 0, 0, 0],
            [0, 0, 0, 1, 0, 0],
            [0, 0, 0, 0, 1, 0],
            [0, 0, 0, 0, 0, 1],
        ]
    } else {
        [
            [m_i, 0, 0, 0, 0, 0],
            [-r_i, 1, 0, 0, 0, 0],
            [0, -r_i, 1, 0, 0, 0],
            [0, 0, -r_i, 1, 0, 0],
            [0, 0, 0, -r_i, 1, 0],
            [0, 0, 0, 0, -r_i, 1],
        ]
    };

    let s1 = cur_s1.sqrt();
    let s2 = cur_s2.sqrt();
    let s4 = cur_s4.sqrt();
    if !(s1 > 0.0 && s2 > 0.0 && s4 > 0.0) {
        return None;
    }

    // Precondition ideal LLL by balancing unit eta in O_{K^+}^* so s1, s2, s4 are O(1)-balanced!
    // If |pi_bal|^2 = eta^2 * rem_xi, then |eta^{-1} * pi_bal|^2 = rem_xi!
    let (eta_za, eta_inv_za, e1, e2, e4) = ZAlpha::balancing_unit(s1, s2, s4);
    let eta_sq = eta_za.mul(eta_za);
    let xi_bal = rem_xi.mul(eta_sq);
    let sb1 = s1 * e1.abs();
    let sb2 = s2 * e2.abs();
    let sb4 = s4 * e4.abs();
    let eta_inv_n = eta_inv_za.to_ninth();

    let embed_scaled = |c: [i128; 6]| -> [f64; 6] {
        let x = Ninth { c };
        let (r1, i1) = x.embed(1);
        let (r2, i2) = x.embed(2);
        let (r4, i4) = x.embed(4);
        [r1 / sb1, i1 / sb1, r2 / sb2, i2 / sb2, r4 / sb4, i4 / sb4]
    };

    let mut flt_basis: [[f64; 6]; 6] = std::array::from_fn(|i| embed_scaled(int_basis[i]));
    lll_reduce_6d(&mut int_basis, &mut flt_basis, embed_scaled);

    // Check reduced basis vectors (and tiny pairs) for exact |pi_bal|^2 == xi_bal
    for i in 0..6 {
        let cand = Ninth { c: int_basis[i] };
        if cand.norm_sq_real() == xi_bal {
            let full = cand.mul(eta_inv_n).mul(inert_scale).mul(Ninth::CHI.pow(chi_pow));
            debug_assert_eq!(full.norm_sq_real(), xi);
            return Some(full);
        }
    }
    for i in 0..6 {
        for j in (i + 1)..6 {
            for &sgn in &[-1i128, 1] {
                let c: [i128; 6] = std::array::from_fn(|k| int_basis[i][k] + sgn * int_basis[j][k]);
                let cand = Ninth { c };
                if cand.norm_sq_real() == xi_bal {
                    let full = cand.mul(eta_inv_n).mul(inert_scale).mul(Ninth::CHI.pow(chi_pow));
                    debug_assert_eq!(full.norm_sq_real(), xi);
                    return Some(full);
                }
            }
        }
    }
    None
}

struct GridCand {
    u: Ninth,
    norm_sq_s1: f64, // cancellation-free |sigma_1(u)|^2
    norm_sq_s2: f64, // cancellation-free |sigma_2(u)|^2
    norm_sq_s4: f64, // cancellation-free |sigma_4(u)|^2
}

/// Enumerate exact Z[zeta_9] lattice points u such that:
///  - in sigma_1: rotated by -angle, |Re(e^{-i*angle} (u/chi^s - target))| < r_rad and |Im(...)| < r_tan
///  - in sigma_2, sigma_4: |sigma_k(u)| < r_conj * |sigma_k(chi)|^s.
/// Uses 6D LLL on the unit-balanced rescaled Z[zeta_9] lattice and returns cancellation-free embeddings!
fn find_grid_candidates(
    s: usize,
    target_re: f64,
    target_im: f64,
    dir_re: f64,
    dir_im: f64,
    r_rad: f64,
    r_tan: f64,
    r_conj: f64,
    max_candidates: usize,
) -> Vec<GridCand> {
    let (c1r, c1i) = Ninth::CHI.embed(1);
    let (c2r, c2i) = Ninth::CHI.embed(2);
    let (c4r, c4i) = Ninth::CHI.embed(4);
    let chi1_mod = c1r.hypot(c1i);
    let chi2_mod = c2r.hypot(c2i);
    let chi4_mod = c4r.hypot(c4i);
    let chi1_ang = c1i.atan2(c1r);

    // chi^s in sigma_1
    let pow1_mod = chi1_mod.powi(s as i32);
    let pow1_ang = (s as f64) * chi1_ang;
    let p1r = pow1_mod * pow1_ang.cos();
    let p1i = pow1_mod * pow1_ang.sin();

    // Target z1 = chi^s * target in sigma_1
    let z1r = p1r * target_re - p1i * target_im;
    let z1i = p1r * target_im + p1i * target_re;

    // Rotation angle aligning radial direction chi^s * dir with the Re axis
    let dr = p1r * dir_re - p1i * dir_im;
    let di = p1r * dir_im + p1i * dir_re;
    let dnorm = dr.hypot(di).max(1e-15);
    let rot_c = dr / dnorm;
    let rot_s = di / dnorm; // multiply by (rot_c - i * rot_s)

    let scale_rad = (r_rad * pow1_mod).max(1e-300);
    let scale_tan = (r_tan * pow1_mod).max(1e-300);
    let scale_2 = (r_conj * chi2_mod.powi(s as i32)).max(1e-300);
    let scale_4 = (r_conj * chi4_mod.powi(s as i32)).max(1e-300);

    // Precondition by exact real unit eta in O_{K^+}^* via BigZAlpha so all three embeddings have O(1) aspect ratio!
    let r1_geom = (scale_rad * scale_tan).sqrt();
    let (_eta_big, eta_inv_za_big, e1, e2, e4) = BigZAlpha::balancing_unit_big(r1_geom, scale_2, scale_4);
    let eta_inv_big = eta_inv_za_big.to_bigninth();

    // Work on x = eta * u in Z[zeta_9]:
    // |sigma_1(x) - e1 * z1| in rescaled box (|e1| * scale_rad, |e1| * scale_tan)
    // |sigma_2(x)| <= |e2| * scale_2, |sigma_4(x)| <= |e4| * scale_4
    let sr_p = e1.abs() * scale_rad;
    let st_p = e1.abs() * scale_tan;
    let s2_p = e2.abs() * scale_2;
    let s4_p = e4.abs() * scale_4;

    let map_vec = |x: Ninth| -> [f64; 6] {
        let (r1, i1) = x.embed(1);
        let (r2, i2) = x.embed(2);
        let (r4, i4) = x.embed(4);
        let u_rad = rot_c * r1 + rot_s * i1;
        let u_tan = -rot_s * r1 + rot_c * i1;
        [
            u_rad / sr_p,
            u_tan / st_p,
            r2 / s2_p,
            i2 / s2_p,
            r4 / s4_p,
            i4 / s4_p,
        ]
    };

    let mut int_basis: [[i128; 6]; 6] = [
        [1, 0, 0, 0, 0, 0],
        [0, 1, 0, 0, 0, 0],
        [0, 0, 1, 0, 0, 0],
        [0, 0, 0, 1, 0, 0],
        [0, 0, 0, 0, 1, 0],
        [0, 0, 0, 0, 0, 1],
    ];
    let mut flt_basis: [[f64; 6]; 6] =
        std::array::from_fn(|i| map_vec(Ninth { c: int_basis[i] }));
    lll_reduce_6d(&mut int_basis, &mut flt_basis, |c| map_vec(Ninth { c }));

    // Target in rescaled 6D coordinates for x = eta * u
    let t_rad = (rot_c * (e1 * z1r) + rot_s * (e1 * z1i)) / sr_p;
    let t_tan = (-rot_s * (e1 * z1r) + rot_c * (e1 * z1i)) / st_p;
    let t_vec = [t_rad, t_tan, 0.0, 0.0, 0.0, 0.0];

    // Solve flt_basis^T * coeff = t_vec (Babai nearest plane via Gaussian elimination on 6x6)
    let mut aug = [[0.0_f64; 7]; 6];
    for r in 0..6 {
        for c in 0..6 {
            aug[r][c] = flt_basis[c][r];
        }
        aug[r][6] = t_vec[r];
    }
    for col in 0..6 {
        let mut piv = col;
        for r in (col + 1)..6 {
            if aug[r][col].abs() > aug[piv][col].abs() {
                piv = r;
            }
        }
        aug.swap(col, piv);
        let d = aug[col][col];
        if d.abs() < 1e-18 {
            return Vec::new();
        }
        for c in col..7 {
            aug[col][c] /= d;
        }
        for r in 0..6 {
            if r != col {
                let f = aug[r][col];
                for c in col..7 {
                    aug[r][c] -= f * aug[col][c];
                }
            }
        }
    }
    let center: [i128; 6] = std::array::from_fn(|i| aug[i][6].round() as i128);

    // Enumerate small integer offsets around `center` using the LLL-reduced basis
    // Sort basis indices by vector length so small shifts along short directions come first
    let mut order: [usize; 6] = [0, 1, 2, 3, 4, 5];
    order.sort_by(|&a, &b| {
        dot6(&flt_basis[a], &flt_basis[a])
            .partial_cmp(&dot6(&flt_basis[b], &flt_basis[b]))
            .unwrap()
    });

    let mut out = Vec::new();
    let mut seen = HashSet::new();

    // Ranges per sorted LLL axis: wider on shortest axes, tight on longest axes
    let ranges: [i128; 6] = [2, 2, 1, 1, 1, 1];
    let mut offs = [0i128; 6];

    fn rec(
        depth: usize,
        order: &[usize; 6],
        ranges: &[i128; 6],
        center: &[i128; 6],
        int_basis: &[[i128; 6]; 6],
        flt_basis: &[[f64; 6]; 6],
        t_vec: &[f64; 6],
        offs: &mut [i128; 6],
        seen: &mut HashSet<Ninth>,
        out: &mut Vec<Ninth>,
        max_candidates: usize,
    ) {
        if out.len() >= max_candidates {
            return;
        }
        if depth == 6 {
            let mut f = [0.0_f64; 6];
            for i in 0..6 {
                let mult = (center[i] + offs[i]) as f64;
                for c in 0..6 {
                    f[c] += mult * flt_basis[i][c];
                }
            }
            let dr = (f[0] - t_vec[0]).abs();
            let dt = (f[1] - t_vec[1]).abs();
            let n2 = f[2] * f[2] + f[3] * f[3];
            let n4 = f[4] * f[4] + f[5] * f[5];
            if dr <= 1.0 && dt <= 1.0 && n2 <= 1.0 && n4 <= 1.0 {
                let mut c = [0i128; 6];
                for i in 0..6 {
                    let mult = center[i] + offs[i];
                    for k in 0..6 {
                        c[k] += mult * int_basis[i][k];
                    }
                }
                let x = Ninth { c };
                if x.mod_chi() != 0 && seen.insert(x) {
                    out.push(x);
                }
            }
            return;
        }
        let idx = order[depth];
        let r = ranges[depth];
        // Visit 0 first, then +-1, +-2...
        offs[idx] = 0;
        rec(depth + 1, order, ranges, center, int_basis, flt_basis, t_vec, offs, seen, out, max_candidates);
        for d in 1..=r {
            offs[idx] = d;
            rec(depth + 1, order, ranges, center, int_basis, flt_basis, t_vec, offs, seen, out, max_candidates);
            offs[idx] = -d;
            rec(depth + 1, order, ranges, center, int_basis, flt_basis, t_vec, offs, seen, out, max_candidates);
        }
    }

    rec(0, &order, &ranges, &center, &int_basis, &flt_basis, &t_vec, &mut offs, &mut seen, &mut out, max_candidates);
    // Recover u = eta^{-1} * x in Z[zeta_9] via overflow-free BigNinth, computing cancellation-free |sigma_k(u)|^2!
    out.into_iter()
        .filter_map(|x| {
            let (r1, i1) = x.embed(1);
            let (r2, i2) = x.embed(2);
            let (r4, i4) = x.embed(4);
            let bu = BigNinth::from_ninth(x).mul(&eta_inv_big);
            let u = Ninth {
                c: [
                    bu.c[0].to_i128()?,
                    bu.c[1].to_i128()?,
                    bu.c[2].to_i128()?,
                    bu.c[3].to_i128()?,
                    bu.c[4].to_i128()?,
                    bu.c[5].to_i128()?,
                ],
            };
            Some(GridCand {
                u,
                norm_sq_s1: (r1 * r1 + i1 * i1) / (e1 * e1),
                norm_sq_s2: (r2 * r2 + i2 * i2) / (e2 * e2),
                norm_sq_s4: (r4 * r4 + i4 * i4) / (e4 * e4),
            })
        })
        .collect()
}

/// Exact number-theoretic Ross-Selinger-style unit-vector synthesizer over (Z[zeta_9][1/chi])^3:
/// Approximates target unit vector w = (0, cos(alpha), e^{i*beta} sin(alpha)) to Euclidean error < eps,
/// solves the exact norm equation |u0|^2 = mu^s - |u1|^2 - |u2|^2 in Z[zeta_9], enforces the exact
/// <H_3, S_3, T_3> congruence invariants on u0 (using +-zeta_9^c), and decomposes into an exact
/// Clifford_3 + T_3 word W with W |0> = w_hat and T-count O(log_3(1/eps)).
fn synthesize_unit_vector_approx(
    alpha: f64,
    beta: f64,
    eps: f64,
    layers: &[ReductionStep],
) -> Option<(Vec<GateSym>, Vec3, usize)> {
    let ca = alpha.cos();
    let sa = alpha.sin();
    let ebr = beta.cos();
    let ebi = beta.sin();

    // Target slightly shrunk radially by (1 - 0.35 * eps^2) so 0 < 1 - |u1|^2 - |u2|^2 < eps^2
    let shrink = 1.0 - 0.35 * eps * eps;
    let t1r = shrink * ca;
    let t1i = 0.0;
    let t2r = shrink * sa * ebr;
    let t2i = shrink * sa * ebi;

    // Minimal denominator exponent s ~ 3 * log_3(1/eps) + c
    let s_base = ((3.0 * (1.0 / eps).ln() / 3.0_f64.ln()).ceil() as usize).max(6);

    for s in s_base..=(s_base + 18) {
        let r_rad = 0.14 * eps * eps;
        let r_tan = 0.35 * eps;
        let r_conj = 0.68;

        let cands1 = find_grid_candidates(s, t1r, t1i, 1.0, 0.0, r_rad, r_tan, r_conj, 64);
        if cands1.is_empty() {
            continue;
        }
        let cands2 = find_grid_candidates(s, t2r, t2i, ebr, ebi, r_rad, r_tan, r_conj, 64);
        if cands2.is_empty() {
            continue;
        }
        let mu_s_big = BigZAlpha::from_za(ZAlpha::MU).pow(s);
        let mu1_s = ZAlpha::MU.embed(1).powi(s as i32);
        let mu2_s = ZAlpha::MU.embed(2).powi(s as i32);
        let mu4_s = ZAlpha::MU.embed(4).powi(s as i32);

        for c1 in &cands1 {
            let u1 = c1.u;
            let m1 = u1.mod_chi();
            for c2 in &cands2 {
                let u2 = c2.u;
                // Enforce u1 == u2 (mod chi) so u0 == u1 == u2 (mod chi) is achievable by +-u0
                if u2.mod_chi() != m1 {
                    continue;
                }
                let xi_s1 = mu1_s - c1.norm_sq_s1 - c2.norm_sq_s1;
                let xi_s2 = mu2_s - c1.norm_sq_s2 - c2.norm_sq_s2;
                let xi_s4 = mu4_s - c1.norm_sq_s4 - c2.norm_sq_s4;
                if !(xi_s1 > 0.0 && xi_s2 > 0.0 && xi_s4 > 0.0) {
                    continue;
                }
                let Some(u0_raw) = solve_norm_equation_big(&mu_s_big, u1, u2, xi_s1, xi_s2, xi_s4) else {
                    continue;
                };
                // Try all 6 unit phases +-zeta_9^c (c in 0..3) on u0_raw (which preserve |u0|^2 == xi
                // and |u0/chi^s| < eps) to satisfy exact <H_3, S_3, T_3, T_a> realizability!
                for &sgn in &[1i128, -1] {
                    for c_pow in 0..3 {
                        let mut u0 = u0_raw.mul(Ninth::zeta_pow(c_pow));
                        if sgn < 0 {
                            u0 = u0.neg();
                        }
                        if u0.mod_chi() != m1 {
                            continue;
                        }
                        let mut v = Vec3 { v: [u0, u1, u2], s };
                        v.normalize();
                        if let Some((word, _steps)) = synthesize_exact_column_lde(v, layers) {
                            return Some((word, v, s));
                        }
                    }
                }
            }
        }
    }
    None
}

// =================================================================================================
// 4. EXACT FLOATING-POINT SU(3) METRICS & R_Z(theta1, theta2) / ARBITRARY SU(3) SYNTHESIS
// =================================================================================================

type C3 = [[(f64, f64); 3]; 3];

#[inline]
fn c_add(a: (f64, f64), b: (f64, f64)) -> (f64, f64) {
    (a.0 + b.0, a.1 + b.1)
}
#[inline]
fn c_mul(a: (f64, f64), b: (f64, f64)) -> (f64, f64) {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
#[inline]
fn c_conj(a: (f64, f64)) -> (f64, f64) {
    (a.0, -a.1)
}

fn c3_eye() -> C3 {
    let z = (0.0, 0.0);
    let o = (1.0, 0.0);
    [[o, z, z], [z, o, z], [z, z, o]]
}

fn c3_mul(a: C3, b: C3) -> C3 {
    let mut out = [[(0.0, 0.0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = (0.0, 0.0);
            for k in 0..3 {
                s = c_add(s, c_mul(a[i][k], b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn c3_dag(a: C3) -> C3 {
    let mut out = [[(0.0, 0.0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = c_conj(a[j][i]);
        }
    }
    out
}

fn gate_c3(g: GateSym) -> C3 {
    let (m, s) = gate_matrix_ninth(g);
    let (cr, ci) = Ninth::CHI.embed(1);
    let cm = cr.hypot(ci);
    let ca = ci.atan2(cr);
    let inv_m = cm.powi(-(s as i32));
    let inv_a = -(s as f64) * ca;
    let inv = (inv_m * inv_a.cos(), inv_m * inv_a.sin());
    std::array::from_fn(|i| std::array::from_fn(|j| c_mul(m[i][j].embed(1), inv)))
}

fn eval_word_c3(word: &[GateSym]) -> C3 {
    let mut acc = c3_eye();
    for &g in word {
        acc = c3_mul(acc, gate_c3(g));
    }
    acc
}

fn projective_dist_c3(u: C3, v: C3) -> f64 {
    let d = c3_mul(c3_dag(u), v);
    let tr = c_add(c_add(d[0][0], d[1][1]), d[2][2]);
    let abs_tr = (tr.0.hypot(tr.1) / 3.0).min(1.0);
    (1.0 - abs_tr).max(0.0).sqrt()
}

/// Exact spectral / operator distance up to global phase: min_phi ||U - e^{i*phi} V||_F / sqrt(6)
/// and exact projective distance sqrt(1 - |Tr(U^dag V)| / 3).
fn c3_diag(p0: f64, p1: f64, p2: f64) -> C3 {
    let z = (0.0, 0.0);
    [
        [(p0.cos(), p0.sin()), z, z],
        [z, (p1.cos(), p1.sin()), z],
        [z, z, (p2.cos(), p2.sin())],
    ]
}

/// Exact Clifford word for R_{e0}(omega) = diag(omega, 1, 1) = omega * X * S^2 * X^dag (T-count = 0!)
/// and R_{e1}(omega^2) = diag(1, omega^2, 1) = X^dag * S^2 * X (T-count = 0!).
fn r_e0_omega_word() -> Vec<GateSym> {
    // X * Sd * Xd:
    // S = diag(1, 1, omega), Sd = diag(1, 1, omega^2)
    // X |0> = |1>, X |1> = |2>, X |2> = |0>
    // X * S * Xd: |0> -> Xd|0>=|2> -> S|2>=w|2> -> X(w|2>)=w|0>; |1>->|0>->|0>->|1>; |2>->|1>->|1>->|2>
    // So X * S * Xd = diag(omega, 1, 1) EXACTLY!
    vec![GateSym::X, GateSym::S, GateSym::Xd]
}

fn r_e1_omega2_word() -> Vec<GateSym> {
    // Xd * Sd * X: |1> -> X|1>=|2> -> Sd|2>=w^2|2> -> Xd(w^2|2>)=w^2|1>, fixes |0> and |2>!
    vec![GateSym::Xd, GateSym::Sd, GateSym::X]
}

/// Exact synthesis of 2-level Z-rotation diag(1, e^{i*phi}, e^{-i*phi}) to precision eps using
/// our exact identity: M(alpha, 0) * M(alpha, 2*psi + pi) = diag(1, e^{2i*psi}, e^{-2i*psi})
/// where M(alpha, beta) = R_{e1}(omega^2) * W * R_{e0}(omega) * W^dag.
fn synthesize_two_level_rz_12(phi_in: f64, eps: f64, layers: &[ReductionStep]) -> Option<Vec<GateSym>> {
    let two_pi = 2.0 * std::f64::consts::PI;
    let phi = phi_in.rem_euclid(two_pi);
    // Reduce phi into [-4*pi/3, 0] via exact Clifford shifts diag(1, omega, omega^2) = Z_3 (T-count 0!)
    // Notice Z_3 = diag(1, e^{i*2pi/3}, e^{-i*2pi/3}), Z_3^2 = diag(1, e^{i*4pi/3}, e^{-i*4pi/3}).
    let mut prefix: Vec<GateSym> = Vec::new();
    // Map phi into [0, 2pi/3) or [-2pi/3, 0] using Z_3 powers:
    // Actually M(alpha,0)*M(alpha,2psi+pi) hits ALL phi in [-4pi/3, 0] = [2pi/3, 2pi]!
    // If phi in (0, 2pi/3), shift by Z_3 so remaining angle is phi - 2pi/3 in (-2pi/3, 0)!
    let rem_phi = if phi < 1e-13 || (two_pi - phi) < 1e-13 {
        return Some(vec![]);
    } else if phi <= two_pi / 3.0 {
        prefix.push(GateSym::Z);
        phi - two_pi / 3.0 // in (-2pi/3, 0]
    } else {
        phi - two_pi // in (-4pi/3, 0)
    };
    if rem_phi.abs() < 1e-13 {
        return Some(prefix);
    }

    let psi = 0.5 * rem_phi; // in (-2pi/3, 0)
    let sin_mpsi = (-psi).sin();
    let cos_psi = psi.cos();
    let sin2_alpha = (2.0 * sin_mpsi / (3.0_f64.sqrt() * cos_psi + 3.0 * sin_mpsi)).clamp(0.0, 1.0);
    let alpha = sin2_alpha.sqrt().asin();
    let beta2 = 2.0 * psi + std::f64::consts::PI;

    // Each reflection has projective-distance sensitivity ~ 1.4 to vector error; budget eps / 3.5 per vector
    let vec_eps = (eps / 3.5).min(0.05);
    let (w1, _, _) = synthesize_unit_vector_approx(alpha, 0.0, vec_eps, layers)?;
    let (w2, _, _) = synthesize_unit_vector_approx(alpha, beta2, vec_eps, layers)?;

    let r0 = r_e0_omega_word();
    let r1 = r_e1_omega2_word();
    let mut out = prefix;
    // M(alpha, 0) = r1 * w1 * r0 * w1^dag
    out.extend_from_slice(&r1);
    out.extend_from_slice(&w1);
    out.extend_from_slice(&r0);
    out.extend(invert_word(&w1));
    // M(alpha, 2*psi + pi) = r1 * w2 * r0 * w2^dag
    out.extend_from_slice(&r1);
    out.extend_from_slice(&w2);
    out.extend_from_slice(&r0);
    out.extend(invert_word(&w2));
    Some(out)
}

/// Exact O(log_3(1/eps)) synthesis of general Cartan rotation R_Z(theta1, theta2) = diag(e^{i*t1}, e^{i*t2}, e^{-i*(t1+t2)}).
/// Decomposes as: diag(e^{i*t1}, e^{-i*t1}, 1) * diag(1, e^{i*(t1+t2)}, e^{-i*(t1+t2)})
/// where diag(e^{i*t1}, e^{-i*t1}, 1) = Xd * diag(1, e^{i*t1}, e^{-i*t1}) * X (zero extra T gates!).
fn synthesize_cartan_rz(theta1: f64, theta2: f64, eps: f64, layers: &[ReductionStep]) -> Option<Vec<GateSym>> {
    let w_a = synthesize_two_level_rz_12(theta1, eps * 0.48, layers)?;
    let w_b = synthesize_two_level_rz_12(theta1 + theta2, eps * 0.48, layers)?;
    let mut out = Vec::new();
    // Xd * diag(1, a, b) * X = diag(a, b, 1)
    if !w_a.is_empty() {
        out.push(GateSym::Xd);
        out.extend_from_slice(&w_a);
        out.push(GateSym::X);
    }
    out.extend_from_slice(&w_b);
    Some(out)
}

/// Exact O(log_3(1/eps)) synthesis of a 2-level SU(2) rotation V = [[a, b], [-b*, a*]] on {|1>, |2>}.
fn synthesize_su2_on_12(v11: (f64, f64), v12: (f64, f64), eps: f64, layers: &[ReductionStep]) -> Option<Vec<GateSym>> {
    let mut a = v11;
    let mut b = v12;
    let mut swap_prefix = Vec::new();
    let abs_b = b.0.hypot(b.1);
    if abs_b > 0.75 {
        // Multiply on left by H^2 = -P_{12}: swaps rows 1 and 2 with minus sign!
        // H^2 = diag(-1, 0, 0) + [[0,0,0],[0,0,-1],[0,-1,0]], so on {|1>, |2>} it maps
        // [[a, b], [-b*, a*]] -> [[b*, -a*], [-a, -b]] (off-diag mag is |a| <= 0.67 < sqrt(3)/2!)
        // Wait: det(-P_{12}) on 2x2 is -1, so use i*sigma_x? No, H^2 * [[a,b],[-b*,a*]] has det -1 on 2x2;
        // instead swap via H^2 on BOTH sides? No, H^2 = diag(-1, [[0,-1],[-1,0]]) has det=+1 in SU(3).
        // Let's compose with exact Clifford X_12? Just multiply V by H^2, which flips row 1 & 2 and signs,
        // and we apply H^2 at the start of our word! Wait: H^2 * V has det = -1 on {1,2}, so apply
        // diag(1, 1, -1)? Not in Clifford_3! Instead apply M(pi/4, 0) first (exact SU(2) with |B|=sqrt(3)/2)!
        // Let's check: M(pi/4, 0) = [[A0, B0], [-B0*, A0*]] with |A0|=1/2, |B0|=sqrt(3)/2!
        let c2 = 0.5;
        let s2 = 0.5;
        // A0 = c2 + w^2 s2 = 0.25 - i*sqrt(3)/4, B0 = (1 - w^2) * 0.5 = 0.75 + i*sqrt(3)/4
        let a0 = (0.25, -3.0_f64.sqrt() * 0.25);
        let b0 = (0.75, 3.0_f64.sqrt() * 0.25);
        // Multiply V on left by M(pi/4, 0)^dag = [[A0*, -B0], [B0*, A0]]
        // New off-diagonal: A0* b - B0 a*
        let na = c_add(c_mul(c_conj(a0), a), c_mul((-b0.0, -b0.1), (-b.0, b.1)));
        let nb = c_add(c_mul(c_conj(a0), b), c_mul((-b0.0, -b0.1), c_conj(a)));
        // Synthesize M(pi/4, 0) as prefix
        let (w_m0, _, _) = synthesize_unit_vector_approx(std::f64::consts::FRAC_PI_4, 0.0, eps * 0.1, layers)?;
        swap_prefix.extend(r_e1_omega2_word());
        swap_prefix.extend_from_slice(&w_m0);
        swap_prefix.extend(r_e0_omega_word());
        swap_prefix.extend(invert_word(&w_m0));
        a = na;
        b = nb;
        let _ = (c2, s2);
    }

    let mag_b = b.0.hypot(b.1);
    if mag_b < eps * 0.2 {
        let phi = a.1.atan2(a.0);
        let mut out = swap_prefix;
        out.extend(synthesize_two_level_rz_12(phi, eps * 0.8, layers)?);
        return Some(out);
    }
    let sin_2a = (2.0 * mag_b / 3.0_f64.sqrt()).clamp(0.0, 1.0);
    let alpha = 0.5 * sin_2a.asin();
    let c = alpha.cos();
    let s = alpha.sin();
    // M(alpha, 0) has A = c^2 + w^2 s^2 = (1 - 1.5 s^2, -sqrt(3)/2 s^2), B = (1 - w^2) c s = (1.5 c s, sqrt(3)/2 c s)
    let ma = (1.0 - 1.5 * s * s, -0.5 * 3.0_f64.sqrt() * s * s);
    let mb = (1.5 * c * s, 0.5 * 3.0_f64.sqrt() * c * s);
    let arg_a = a.1.atan2(a.0);
    let arg_b = b.1.atan2(b.0);
    let arg_ma = ma.1.atan2(ma.0);
    let arg_mb = mb.1.atan2(mb.0);
    // diag(e^{i*pL}, e^{-i*pL}) * M(alpha, 0) * diag(e^{i*pR}, e^{-i*pR}):
    // arg(1,1) = pL + arg_ma + pR = arg_a
    // arg(1,2) = pL + arg_mb - pR = arg_b
    let p_l = 0.5 * ((arg_a - arg_ma) + (arg_b - arg_mb));
    let p_r = 0.5 * ((arg_a - arg_ma) - (arg_b - arg_mb));

    let w_l = synthesize_two_level_rz_12(p_l, eps * 0.45, layers)?;
    let (w_m, _, _) = synthesize_unit_vector_approx(alpha, 0.0, eps * 0.2, layers)?;
    let w_r = synthesize_two_level_rz_12(p_r, eps * 0.45, layers)?;

    let mut out = swap_prefix;
    out.extend(w_l);
    out.extend(r_e1_omega2_word());
    out.extend_from_slice(&w_m);
    out.extend(r_e0_omega_word());
    out.extend(invert_word(&w_m));
    out.extend(w_r);
    Some(out)
}

/// Exact O(log_3(1/eps)) synthesis of an arbitrary SU(3) unitary U via Givens SU(2) x SU(2) x SU(2)
/// decomposition (each 2-level SU(2) block synthesized via exact Householder reflections over Z[zeta_9][1/chi]).
fn synthesize_arbitrary_su3(target: C3, eps: f64, layers: &[ReductionStep]) -> Option<Vec<GateSym>> {
    // Step 1: Zero target[2][0] using a 2-level SU(2) on {|1>, |2>}
    let mut cur = target;
    let g1_word = {
        let u = cur[1][0];
        let v = cur[2][0];
        let norm = (u.0 * u.0 + u.1 * u.1 + v.0 * v.0 + v.1 * v.1).sqrt();
        if norm < 1e-13 {
            vec![]
        } else {
            // We want G1 * [u, v]^T = [norm, 0]^T => G1 = [[u*/norm, v*/norm], [-v/norm, u/norm]]
            let a = (u.0 / norm, -u.1 / norm);
            let b = (v.0 / norm, -v.1 / norm);
            synthesize_su2_on_12(a, b, eps * 0.35, layers)?
        }
    };
    cur = c3_mul(eval_word_c3(&g1_word), cur);

    // Step 2: Zero cur[1][0] using a 2-level SU(2) on {|0>, |1>} (= Xd * SU2_12 * X)
    let g2_word = {
        let u = cur[0][0];
        let v = cur[1][0];
        let norm = (u.0 * u.0 + u.1 * u.1 + v.0 * v.0 + v.1 * v.1).sqrt();
        if norm < 1e-13 {
            vec![]
        } else {
            let a = (u.0 / norm, -u.1 / norm);
            let b = (v.0 / norm, -v.1 / norm);
            let inner = synthesize_su2_on_12(a, b, eps * 0.35, layers)?;
            let mut w = vec![GateSym::Xd];
            w.extend(inner);
            w.push(GateSym::X);
            w
        }
    };
    cur = c3_mul(eval_word_c3(&g2_word), cur);

    // Now cur is block-diagonal diag(e^{i*p0}, V_12) up to O(eps), with det(V_12) = e^{-i*p0}.
    // Remove phase e^{i*p0} via diag(e^{-i*p0}, e^{i*p0}, 1) = Xd * rz_12(-p0) * X
    let p0 = cur[0][0].1.atan2(cur[0][0].0);
    let g3_word = {
        let inner = synthesize_two_level_rz_12(-p0, eps * 0.35, layers)?;
        let mut w = vec![GateSym::Xd];
        w.extend(inner);
        w.push(GateSym::X);
        w
    };
    cur = c3_mul(eval_word_c3(&g3_word), cur);

    // Remaining cur is diag(1, V_rem) with V_rem in SU(2); g4 = V_rem^dag has row 1 = [cur[1][1]*, cur[2][1]*]
    let g4_word = synthesize_su2_on_12(c_conj(cur[1][1]), c_conj(cur[2][1]), eps * 0.35, layers)?;

    // g4 * g3 * g2 * g1 * target ~= I => target ~= g1^dag * g2^dag * g3^dag * g4^dag
    let mut out = invert_word(&g1_word);
    out.extend(invert_word(&g2_word));
    out.extend(invert_word(&g3_word));
    out.extend(invert_word(&g4_word));
    Some(out)
}

// =================================================================================================
// 5. BIT-PACKED GF(3) LINEAR ALGEBRA, M_DAVIS [[720, 176, 6]]_3 & [[24, 1, 8]]_3 CODES
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Debug, Default)]
struct ZPhi {
    a: i64,
    b: i64,
}

impl ZPhi {
    const ZERO: ZPhi = ZPhi { a: 0, b: 0 };
    const ONE: ZPhi = ZPhi { a: 1, b: 0 };
    const PHI: ZPhi = ZPhi { a: 0, b: 1 };
    const fn new(a: i64, b: i64) -> Self { Self { a, b } }
    const fn neg(self) -> Self { Self { a: -self.a, b: -self.b } }
    const fn add(self, o: Self) -> Self { Self { a: self.a + o.a, b: self.b + o.b } }
    const fn sub(self, o: Self) -> Self { Self { a: self.a - o.a, b: self.b - o.b } }
    const fn mul(self, o: Self) -> Self {
        Self { a: self.a * o.a + self.b * o.b, b: self.a * o.b + self.b * o.a + self.b * o.b }
    }
    fn div2_exact(self) -> Self {
        assert!(self.a % 2 == 0 && self.b % 2 == 0);
        Self { a: self.a / 2, b: self.b / 2 }
    }
    fn sign(self) -> i32 {
        let p = (2 * self.a + self.b) as i128;
        let q = self.b as i128;
        if p == 0 && q == 0 { return 0; }
        if p >= 0 && q >= 0 { return 1; }
        if p <= 0 && q <= 0 { return -1; }
        let p2 = p * p;
        let q5 = 5 * q * q;
        if p > 0 { if p2 > q5 { 1 } else if p2 < q5 { -1 } else { 0 } }
        else if q5 > p2 { 1 } else if q5 < p2 { -1 } else { 0 }
    }
}

type Vec4 = [ZPhi; 4];
fn v4_sub(u: Vec4, v: Vec4) -> Vec4 { [u[0].sub(v[0]), u[1].sub(v[1]), u[2].sub(v[2]), u[3].sub(v[3])] }
fn v4_neg(u: Vec4) -> Vec4 { [u[0].neg(), u[1].neg(), u[2].neg(), u[3].neg()] }
fn v4_scale(s: ZPhi, u: Vec4) -> Vec4 { [s.mul(u[0]), s.mul(u[1]), s.mul(u[2]), s.mul(u[3])] }
fn v4_dot(u: Vec4, v: Vec4) -> ZPhi { u[0].mul(v[0]).add(u[1].mul(v[1])).add(u[2].mul(v[2])).add(u[3].mul(v[3])) }

fn det4(r0: Vec4, r1: Vec4, r2: Vec4, r3: Vec4) -> ZPhi {
    let m01 = r0[0].mul(r1[1]).sub(r0[1].mul(r1[0]));
    let m02 = r0[0].mul(r1[2]).sub(r0[2].mul(r1[0]));
    let m03 = r0[0].mul(r1[3]).sub(r0[3].mul(r1[0]));
    let m12 = r0[1].mul(r1[2]).sub(r0[2].mul(r1[1]));
    let m13 = r0[1].mul(r1[3]).sub(r0[3].mul(r1[1]));
    let m23 = r0[2].mul(r1[3]).sub(r0[3].mul(r1[2]));
    let n23 = r2[2].mul(r3[3]).sub(r2[3].mul(r3[2]));
    let n13 = r2[1].mul(r3[3]).sub(r2[3].mul(r3[1]));
    let n12 = r2[1].mul(r3[2]).sub(r2[2].mul(r3[1]));
    let n03 = r2[0].mul(r3[3]).sub(r2[3].mul(r3[0]));
    let n02 = r2[0].mul(r3[2]).sub(r2[2].mul(r3[0]));
    let n01 = r2[0].mul(r3[1]).sub(r2[1].mul(r3[0]));
    m01.mul(n23).sub(m02.mul(n13)).add(m03.mul(n12)).add(m12.mul(n03)).sub(m13.mul(n02)).add(m23.mul(n01))
}

struct DetRng {
    state: u64,
}
impl DetRng {
    fn new(seed: u64) -> Self { Self { state: seed } }
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        z ^ (z >> 31)
    }
    fn next_usize(&mut self, bound: usize) -> usize { (self.next_u64() % (bound as u64)) as usize }
}

#[inline]
fn mod3(x: i32) -> u8 { (((x % 3) + 3) % 3) as u8 }

#[derive(Clone)]
struct BitPackedGF3Span {
    n_cols: usize,
    n_words: usize,
    piv_off: Vec<isize>,
    slab1: Vec<u64>,
    slab2: Vec<u64>,
    rank: usize,
    w1: Vec<u64>,
    w2: Vec<u64>,
}

impl BitPackedGF3Span {
    fn new(n_cols: usize, cap_rows: usize) -> Self {
        let n_words = (n_cols + 63) / 64;
        let cap = cap_rows.min(n_cols).max(16);
        Self {
            n_cols,
            n_words,
            piv_off: vec![-1; n_cols],
            slab1: Vec::with_capacity(cap * n_words),
            slab2: Vec::with_capacity(cap * n_words),
            rank: 0,
            w1: vec![0u64; n_words],
            w2: vec![0u64; n_words],
        }
    }

    fn load(&mut self, entries: &[(usize, u8)]) -> usize {
        self.w1.fill(0);
        self.w2.fill(0);
        let mut first_word = self.n_words;
        for &(col, raw_v) in entries {
            let v = raw_v % 3;
            if v == 0 { continue; }
            let wi = col >> 6;
            if wi < first_word { first_word = wi; }
            let mask = 1u64 << (col & 63);
            let cur = if (self.w1[wi] & mask) != 0 { 1u8 } else if (self.w2[wi] & mask) != 0 { 2u8 } else { 0u8 };
            let nv = (cur + v) % 3;
            if nv == 1 { self.w1[wi] |= mask; self.w2[wi] &= !mask; }
            else if nv == 2 { self.w1[wi] &= !mask; self.w2[wi] |= mask; }
            else { self.w1[wi] &= !mask; self.w2[wi] &= !mask; }
        }
        first_word
    }

    fn reduce(&mut self, start_word: usize) -> Option<(usize, u8)> {
        let nw = self.n_words;
        for wi in start_word..nw {
            let mut nz = self.w1[wi] | self.w2[wi];
            while nz != 0 {
                let bit = nz.trailing_zeros() as usize;
                let col = (wi << 6) | bit;
                let mask = 1u64 << bit;
                let val = if (self.w1[wi] & mask) != 0 { 1u8 } else { 2u8 };
                let off_i = self.piv_off[col];
                if off_i < 0 { return Some((col, val)); }
                let off = off_i as usize;
                let (add1, add2) = if val == 1 {
                    (&self.slab2[off..off + nw], &self.slab1[off..off + nw])
                } else {
                    (&self.slab1[off..off + nw], &self.slab2[off..off + nw])
                };
                for k in wi..nw {
                    let a1 = self.w1[k]; let a2 = self.w2[k];
                    let b1 = add1[k]; let b2 = add2[k];
                    let cancel = (a1 & b2) | (a2 & b1);
                    self.w1[k] = ((a1 ^ b1) & !cancel) | (a2 & b2);
                    self.w2[k] = ((a2 ^ b2) & !cancel) | (a1 & b1);
                }
                nz = self.w1[wi] | self.w2[wi];
            }
        }
        None
    }

    fn add_row(&mut self, entries: &[(usize, u8)]) -> bool {
        let sw = self.load(entries);
        if sw >= self.n_words { return false; }
        let Some((col, val)) = self.reduce(sw) else { return false; };
        let off = self.rank * self.n_words;
        if val == 2 {
            self.slab1.extend_from_slice(&self.w2);
            self.slab2.extend_from_slice(&self.w1);
        } else {
            self.slab1.extend_from_slice(&self.w1);
            self.slab2.extend_from_slice(&self.w2);
        }
        self.piv_off[col] = off as isize;
        self.rank += 1;
        true
    }

    fn in_span(&mut self, entries: &[(usize, u8)]) -> bool {
        let sw = self.load(entries);
        if sw >= self.n_words { return true; }
        self.reduce(sw).is_none()
    }

    fn free_columns(&self) -> Vec<usize> {
        (0..self.n_cols).filter(|&c| self.piv_off[c] < 0).collect()
    }

    fn extract_kernel_vector(&mut self, free_col: usize) -> Vec<u8> {
        let mut x = vec![0u8; self.n_cols];
        x[free_col] = 1;
        self.w1.fill(0);
        self.w2.fill(0);
        self.w1[free_col >> 6] = 1u64 << (free_col & 63);
        let nw = self.n_words;
        for col in (0..free_col).rev() {
            let off_i = self.piv_off[col];
            if off_i < 0 { continue; }
            let off = off_i as usize;
            let start_w = col >> 6;
            let mut c1: u32 = 0;
            let mut c2: u32 = 0;
            for wi in start_w..nw {
                let p1w = self.slab1[off + wi];
                let p2w = self.slab2[off + wi];
                c1 += ((p1w & self.w1[wi]) | (p2w & self.w2[wi])).count_ones();
                c2 += ((p1w & self.w2[wi]) | (p2w & self.w1[wi])).count_ones();
            }
            let dot = ((c1 + 2 * c2) % 3) as u8;
            if dot != 0 {
                let xv = (3 - dot) % 3;
                x[col] = xv;
                let mask = 1u64 << (col & 63);
                if xv == 1 { self.w1[start_w] |= mask; } else { self.w2[start_w] |= mask; }
            }
        }
        x
    }
}

fn gf3_rank(n_cols: usize, rows: &[Vec<(usize, u8)>]) -> usize {
    let mut sp = BitPackedGF3Span::new(n_cols, rows.len());
    for r in rows { sp.add_row(r); }
    sp.rank
}

fn sparse_from_dense(v: &[u8]) -> Vec<(usize, u8)> {
    v.iter().enumerate().filter_map(|(i, &c)| if c % 3 != 0 { Some((i, c % 3)) } else { None }).collect()
}

fn transpose_gf3(n_cols: usize, rows: &[Vec<(usize, u8)>]) -> Vec<Vec<(usize, u8)>> {
    let mut cols = vec![Vec::new(); n_cols];
    for (r, row) in rows.iter().enumerate() {
        for &(c, v) in row {
            if v % 3 != 0 {
                cols[c].push((r, v % 3));
            }
        }
    }
    cols
}

fn dot_gf3_dense(a: &[u8], b: &[u8]) -> u8 {
    let mut s: u32 = 0;
    for (&x, &y) in a.iter().zip(b.iter()) {
        s += (x as u32) * (y as u32);
    }
    (s % 3) as u8
}

fn check_css_orthogonality(hx: &[Vec<(usize, u8)>], hz: &[Vec<(usize, u8)>], n: usize) -> usize {
    let hz_cols = transpose_gf3(n, hz);
    let mut defects = 0usize;
    let mut acc = vec![0u32; hz.len()];
    let mut touched = Vec::new();
    for xrow in hx {
        for &(q, xv) in xrow {
            for &(z_idx, zv) in &hz_cols[q] {
                if acc[z_idx] == 0 { touched.push(z_idx); }
                acc[z_idx] += (xv as u32) * (zv as u32);
            }
        }
        for &z_idx in &touched {
            if acc[z_idx] % 3 != 0 { defects += 1; }
            acc[z_idx] = 0;
        }
        touched.clear();
    }
    defects
}

/// Exact exhaustive GF(3) branch-and-bound distance verifier: returns Some(w) if ANY nontrivial
/// logical of weight <= max_w exists in ker(H) \ im(G^T), or None (PROVEN d >= max_w + 1).
fn exhaustive_low_weight_gf3_distance(
    n: usize,
    h_rows: &[Vec<(usize, u8)>],
    h_cols: &[Vec<(usize, u8)>],
    stab_span: &mut BitPackedGF3Span,
    max_w: usize,
) -> Option<usize> {
    for q in 0..n {
        if h_cols[q].is_empty() && !stab_span.in_span(&[(q, 1)]) {
            return Some(1);
        }
    }
    if max_w < 2 { return None; }
    let max_col_wt = h_cols.iter().map(|c| c.len()).max().unwrap_or(1);
    let mut syn = vec![0u8; h_rows.len()];
    let mut chosen: Vec<(usize, u8)> = Vec::with_capacity(max_w);
    let mut active_checks: Vec<usize> = Vec::new();
    let mut in_active = vec![false; h_rows.len()];

    fn dfs(
        min_q: usize,
        rem: usize,
        max_col_wt: usize,
        h_rows: &[Vec<(usize, u8)>],
        h_cols: &[Vec<(usize, u8)>],
        syn: &mut [u8],
        active_checks: &mut Vec<usize>,
        in_active: &mut [bool],
        chosen: &mut Vec<(usize, u8)>,
        stab_span: &mut BitPackedGF3Span,
    ) -> bool {
        let mut first_unsat = None;
        let mut unsat_count = 0usize;
        let mut best_deg = usize::MAX;
        for &chk in active_checks.iter() {
            if syn[chk] != 0 {
                unsat_count += 1;
                let deg = h_rows[chk].len();
                if deg < best_deg {
                    best_deg = deg;
                    first_unsat = Some(chk);
                }
            }
        }
        if unsat_count == 0 {
            return !stab_span.in_span(chosen);
        }
        if rem == 0 || unsat_count > rem * max_col_wt {
            return false;
        }
        let chk = first_unsat.unwrap();
        for &(q, coeff_chk) in &h_rows[chk] {
            if q <= min_q || chosen.iter().any(|&(cq, _)| cq == q) {
                continue;
            }
            let vals: &[u8] = if rem == 1 {
                if h_cols[q].len() < unsat_count { continue; }
                let v = ((3 - syn[chk]) * coeff_chk) % 3;
                if v == 1 { &[1] } else { &[2] }
            } else {
                &[1, 2]
            };
            for &val in vals {
                let prev_len = active_checks.len();
                for &(c, coeff) in &h_cols[q] {
                    syn[c] = (syn[c] + coeff * val) % 3;
                    if !in_active[c] {
                        in_active[c] = true;
                        active_checks.push(c);
                    }
                }
                chosen.push((q, val));
                let found = dfs(min_q, rem - 1, max_col_wt, h_rows, h_cols, syn, active_checks, in_active, chosen, stab_span);
                chosen.pop();
                for &(c, coeff) in &h_cols[q] {
                    syn[c] = (syn[c] + 2 * coeff * val) % 3;
                }
                while active_checks.len() > prev_len {
                    let c = active_checks.pop().unwrap();
                    in_active[c] = false;
                }
                if found { return true; }
            }
        }
        false
    }

    for target_w in 2..=max_w {
        for q0 in 0..n {
            let prev_len = active_checks.len();
            for &(c, coeff) in &h_cols[q0] {
                syn[c] = (syn[c] + coeff) % 3;
                if !in_active[c] {
                    in_active[c] = true;
                    active_checks.push(c);
                }
            }
            chosen.push((q0, 1));
            let found = dfs(q0, target_w - 1, max_col_wt, h_rows, h_cols, &mut syn, &mut active_checks, &mut in_active, &mut chosen, stab_span);
            chosen.pop();
            for &(c, coeff) in &h_cols[q0] {
                syn[c] = (syn[c] + 2 * coeff) % 3;
            }
            while active_checks.len() > prev_len {
                let c = active_checks.pop().unwrap();
                in_active[c] = false;
            }
            if found { return Some(target_w); }
        }
    }
    None
}

/// Build exact M_Davis Z_5 cover [[720, 176, 6]]_3 CSS parity-check matrices (H_X, H_Z) over GF(3)
/// plus exact minimal-weight lifted X-logical seed vectors from base M_Davis weight-2 cycles.
fn build_davis_z5_code() -> (usize, Vec<Vec<(usize, u8)>>, Vec<Vec<(usize, u8)>>, Vec<Vec<u8>>) {
    // 1. Build 120-cell / 600-cell polytope over Z[phi]
    let mut set = BTreeSet::<Vec4>::new();
    let z = ZPhi::ZERO;
    let one = ZPhi::ONE;
    let two = ZPhi::new(2, 0);
    let phi = ZPhi::PHI;
    let phi_inv = ZPhi::new(-1, 1);
    for i in 0..4 {
        for &s in &[two, two.neg()] {
            let mut v = [z; 4]; v[i] = s; set.insert(v);
        }
    }
    for m in 0..16 {
        let mut v = [z; 4];
        for i in 0..4 { v[i] = if (m & (1 << i)) != 0 { one } else { one.neg() }; }
        set.insert(v);
    }
    let even_perms: [[usize; 4]; 12] = [
        [0,1,2,3],[0,2,3,1],[0,3,1,2],[1,0,3,2],[1,2,0,3],[1,3,2,0],
        [2,0,1,3],[2,1,3,0],[2,3,0,1],[3,0,2,1],[3,1,0,2],[3,2,1,0],
    ];
    for p in &even_perms {
        for m in 0..8 {
            let mut v = [z; 4];
            v[p[0]] = if (m & 1) != 0 { phi } else { phi.neg() };
            v[p[1]] = if (m & 2) != 0 { one } else { one.neg() };
            v[p[2]] = if (m & 4) != 0 { phi_inv } else { phi_inv.neg() };
            set.insert(v);
        }
    }
    let verts: Vec<Vec4> = set.into_iter().collect();
    let mut vmap = HashMap::<Vec4, usize>::new();
    for (i, &v) in verts.iter().enumerate() { vmap.insert(v, i); }
    let neg: Vec<usize> = verts.iter().map(|&v| vmap[&v4_neg(v)]).collect();
    let target_dot = ZPhi::new(0, 2);
    let mut adj_mat = vec![vec![false; 120]; 120];
    let mut adj_list = vec![Vec::new(); 120];
    for i in 0..120 {
        for j in (i + 1)..120 {
            if v4_dot(verts[i], verts[j]) == target_dot {
                adj_mat[i][j] = true; adj_mat[j][i] = true;
                adj_list[i].push(j); adj_list[j].push(i);
            }
        }
    }
    let mut refl = vec![vec![0usize; 120]; 120];
    for u in 0..120 {
        for x in 0..120 {
            let c = v4_dot(verts[x], verts[u]).div2_exact();
            refl[u][x] = vmap[&v4_sub(verts[x], v4_scale(c, verts[u]))];
        }
    }
    let mut pentagons = Vec::with_capacity(720);
    let mut pent_map = HashMap::with_capacity(720);
    let mut edges = Vec::with_capacity(1200);
    let mut edge_map = HashMap::with_capacity(1200);
    let mut p_verts = Vec::with_capacity(600);
    let mut p_vert_map = HashMap::with_capacity(600);
    for a in 0..120 {
        for &b in &adj_list[a] {
            if b <= a { continue; }
            let pid = pentagons.len(); pentagons.push([a, b]); pent_map.insert([a, b], pid);
            for &c in &adj_list[b] {
                if c <= b || !adj_mat[a][c] { continue; }
                let eid = edges.len(); edges.push([a, b, c]); edge_map.insert([a, b, c], eid);
                for &d in &adj_list[c] {
                    if d <= c || !adj_mat[a][d] || !adj_mat[b][d] { continue; }
                    let vid = p_verts.len(); p_verts.push([a, b, c, d]); p_vert_map.insert([a, b, c, d], vid);
                }
            }
        }
    }
    let mut edge_endpoints = Vec::with_capacity(1200);
    for &[a, b, c] in &edges {
        let mut common = Vec::new();
        for &d in &adj_list[a] {
            if adj_mat[b][d] && adj_mat[c][d] {
                let mut quad = [a, b, c, d]; quad.sort();
                common.push((p_vert_map[&quad], d));
            }
        }
        common.sort_by_key(|&(vid, _)| vid);
        edge_endpoints.push(([common[0].0, common[1].0], [common[0].1, common[1].1]));
    }
    let mut pent_edges = Vec::with_capacity(720);
    for &[a, b] in &pentagons {
        let mut inc = Vec::new();
        for &c in &adj_list[a] {
            if adj_mat[b][c] {
                let mut tri = [a, b, c]; tri.sort();
                inc.push((edge_map[&tri], c));
            }
        }
        pent_edges.push(inc);
    }
    let mut dodec_pents = Vec::with_capacity(120);
    for u in 0..120 {
        let mut inc = Vec::new();
        for &v in &adj_list[u] {
            let pair = if u < v { [u, v] } else { [v, u] };
            inc.push((pent_map[&pair], v));
        }
        dodec_pents.push(inc);
    }

    // 2. Davis base data
    let mut gen_idx = vec![0usize; 120];
    let mut gen_dir = vec![0i32; 120];
    let mut canon_u = Vec::with_capacity(60);
    for u in 0..120 {
        let nu = neg[u];
        if u < nu {
            let gid = canon_u.len(); canon_u.push(u);
            gen_idx[u] = gid; gen_dir[u] = 1;
            gen_idx[nu] = gid; gen_dir[nu] = -1;
        }
    }
    let mut pent_orbit = vec![usize::MAX; 720];
    let mut pent_relators = Vec::with_capacity(144);
    for p0 in 0..720 {
        if pent_orbit[p0] != usize::MAX { continue; }
        let oid = pent_relators.len();
        let [mut cur_a, mut cur_b] = pentagons[p0];
        let mut cycle = Vec::new();
        let mut relator = Vec::new();
        for _ in 0..5 {
            let pair = if cur_a < cur_b { [cur_a, cur_b] } else { [cur_b, cur_a] };
            cycle.push(pent_map[&pair]);
            let target = neg[cur_a];
            relator.push((gen_idx[target], gen_dir[target]));
            let na = refl[cur_a][cur_b];
            cur_b = neg[cur_a]; cur_a = na;
        }
        for &pid in &cycle { pent_orbit[pid] = oid; }
        pent_relators.push(relator);
    }
    let mut edge_orbit = vec![usize::MAX; 1200];
    let mut edge_dir_vec = vec![[ZPhi::ZERO; 4]; 1200];
    for e0 in 0..1200 {
        if edge_orbit[e0] != usize::MAX { continue; }
        let ([_, _], [z0, z1]) = edge_endpoints[e0];
        let rep_dir = v4_sub(verts[z1], verts[z0]);
        let mut q = VecDeque::new();
        edge_orbit[e0] = e0; edge_dir_vec[e0] = rep_dir; q.push_back(e0);
        while let Some(e) = q.pop_front() {
            let tri = edges[e];
            for &a in &tri {
                let mut ntri = [refl[a][tri[0]], refl[a][tri[1]], refl[a][tri[2]]]; ntri.sort();
                let ne = edge_map[&ntri];
                if edge_orbit[ne] == usize::MAX {
                    edge_orbit[ne] = e0;
                    let ([_, _], [nz0, nz1]) = edge_endpoints[ne];
                    let d = v4_sub(verts[nz1], verts[nz0]);
                    edge_dir_vec[ne] = if d == rep_dir { d } else { v4_neg(d) };
                    q.push_back(ne);
                }
            }
        }
    }
    let mut orbit_frame = vec![([ZPhi::ZERO; 4], [ZPhi::ZERO; 4]); 144];
    let mut orbit_done = vec![false; 144];
    for p in 0..720 {
        let oid = pent_orbit[p];
        if orbit_done[oid] { continue; }
        let [u, v] = pentagons[p];
        let t1 = edge_dir_vec[pent_edges[p][0].0];
        let mut t2 = [ZPhi::ZERO; 4];
        for &(ek, _) in &pent_edges[p][1..] {
            let cand = edge_dir_vec[ek];
            if det4(verts[u], verts[v], t1, cand).sign() != 0 { t2 = cand; break; }
        }
        orbit_frame[oid] = (t1, t2); orbit_done[oid] = true;
    }
    let mut pent_edge_signs = Vec::with_capacity(720);
    for p in 0..720 {
        let [u, v] = pentagons[p];
        let (t1, t2) = orbit_frame[pent_orbit[p]];
        let s_frame = det4(verts[u], verts[v], t1, t2).sign();
        let mut inc = Vec::with_capacity(5);
        for &(eid, w) in &pent_edges[p] {
            let s_edge = det4(verts[u], verts[v], verts[w], edge_dir_vec[eid]).sign();
            inc.push((eid, s_edge * s_frame));
        }
        pent_edge_signs.push(inc);
    }
    let mut dodec_pent_signs = Vec::with_capacity(120);
    for u in 0..120 {
        let mut inc = Vec::with_capacity(12);
        for &(pid, v) in &dodec_pents[u] {
            let (t1, t2) = orbit_frame[pent_orbit[pid]];
            let sgn = det4(verts[u], verts[v], t1, t2).sign();
            inc.push((pid, sgn));
        }
        dodec_pent_signs.push(inc);
    }

    // 3. Extract H^1(M_Davis; F_5) and select the exact canonical Z_5 cover (seed 0xD005)
    let p_mod = 5usize;
    let mut mat = vec![vec![0usize; 60]; pent_relators.len()];
    for (r, rel) in pent_relators.iter().enumerate() {
        for &(gid, dir) in rel {
            mat[r][gid] = (mat[r][gid] + if dir == 1 { 1 } else { p_mod - 1 }) % p_mod;
        }
    }
    let inv5 = |x: usize| -> usize { (1..5).find(|&y| (x * y) % 5 == 1).unwrap() };
    let mut piv_col = vec![None::<usize>; pent_relators.len()];
    let mut is_piv = vec![false; 60];
    let mut row = 0usize;
    for col in 0..60 {
        if let Some(rp) = (row..pent_relators.len()).find(|&r| mat[r][col] != 0) {
            mat.swap(row, rp);
            let s = inv5(mat[row][col]);
            for c in col..60 { mat[row][c] = (mat[row][c] * s) % 5; }
            for r in 0..pent_relators.len() {
                if r != row && mat[r][col] != 0 {
                    let f = mat[r][col];
                    for c in col..60 { mat[r][c] = (mat[r][c] + 5 - (f * mat[row][c]) % 5) % 5; }
                }
            }
            piv_col[row] = Some(col); is_piv[col] = true; row += 1;
        }
    }
    let mut basis = Vec::new();
    for fc in 0..60 {
        if !is_piv[fc] {
            let mut v = vec![0usize; 60]; v[fc] = 1;
            for r in 0..row {
                let pc = piv_col[r].unwrap();
                if mat[r][fc] != 0 { v[pc] = (5 - mat[r][fc]) % 5; }
            }
            basis.push(v);
        }
    }
    let mut rng = DetRng::new(0xD005);
    let mut best_nz = 0usize;
    let mut best_dist = 0usize;
    let mut best_v = vec![0usize; 60];
    for _ in 0..600 {
        let mut v = vec![0usize; 60];
        for b in &basis {
            let c = (rng.next_u64() as usize) % 5;
            if c != 0 { for g in 0..60 { v[g] = (v[g] + c * b[g]) % 5; } }
        }
        if v.iter().all(|&x| x == 0) { v = basis[0].clone(); }
        let mut nz = 0usize; let mut dist = BTreeSet::new();
        for &x in &v { if x != 0 { nz += 1; dist.insert(x); } }
        if nz > best_nz || (nz == best_nz && dist.len() > best_dist) {
            best_nz = nz; best_dist = dist.len(); best_v = v;
            if best_nz == 60 && best_dist == 4 { break; }
        }
    }
    let gen_img = best_v;
    let gen_inv: Vec<usize> = gen_img.iter().map(|&c| (5 - c) % 5).collect();
    let m = 5usize;
    let g_of_target = |target_u: usize| -> usize {
        let gid = gen_idx[target_u];
        if gen_dir[target_u] == 1 { gen_img[gid] } else { gen_inv[gid] }
    };

    // 4. Lift 2-cells (f2 = 720) and 1-cells (f1 = 300) and 3-cells (f3 = 300)
    let mut pent_id = vec![usize::MAX; m * 720];
    let mut pent_reps = Vec::with_capacity(720);
    for h0 in 0..m {
        for p0 in 0..720 {
            if pent_id[h0 * 720 + p0] != usize::MAX { continue; }
            let id = pent_reps.len(); pent_reps.push((h0, p0));
            let mut q = VecDeque::new(); pent_id[h0 * 720 + p0] = id; q.push_back((h0, p0));
            while let Some((h, p)) = q.pop_front() {
                let [a, b] = pentagons[p];
                for &(out_f, other_f) in &[(a, b), (b, a)] {
                    let target = neg[out_f];
                    let nh = (h + g_of_target(target)) % m;
                    let nb = refl[out_f][other_f];
                    let pair = if target < nb { [target, nb] } else { [nb, target] };
                    let np = pent_map[&pair];
                    if pent_id[nh * 720 + np] == usize::MAX {
                        pent_id[nh * 720 + np] = id; q.push_back((nh, np));
                    }
                }
            }
        }
    }
    assert_eq!(pent_reps.len(), 720);

    let mut edge_id = vec![usize::MAX; m * 1200];
    let mut edge_reps = Vec::with_capacity(300);
    for h0 in 0..m {
        for e0 in 0..1200 {
            if edge_id[h0 * 1200 + e0] != usize::MAX { continue; }
            let id = edge_reps.len(); edge_reps.push((h0, e0));
            let mut q = VecDeque::new(); edge_id[h0 * 1200 + e0] = id; q.push_back((h0, e0));
            while let Some((h, e)) = q.pop_front() {
                let tri = edges[e];
                for &out_f in &tri {
                    let target = neg[out_f];
                    let nh = (h + g_of_target(target)) % m;
                    let mut ntri = [refl[out_f][tri[0]], refl[out_f][tri[1]], refl[out_f][tri[2]]];
                    ntri.sort();
                    let ne = edge_map[&ntri];
                    if edge_id[nh * 1200 + ne] == usize::MAX {
                        edge_id[nh * 1200 + ne] = id; q.push_back((nh, ne));
                    }
                }
            }
        }
    }
    assert_eq!(edge_reps.len(), 300);

    let mut hx_z: Vec<BTreeMap<usize, i32>> = vec![BTreeMap::new(); 300];
    for (pid, &(h, p)) in pent_reps.iter().enumerate() {
        for &(e_loc, sgn) in &pent_edge_signs[p] {
            let qe = edge_id[h * 1200 + e_loc];
            *hx_z[qe].entry(pid).or_insert(0) += sgn;
        }
    }
    let hx_rows: Vec<Vec<(usize, u8)>> = hx_z
        .into_iter()
        .map(|mp| mp.into_iter().filter_map(|(k, v)| { let mv = mod3(v); if mv == 0 { None } else { Some((k, mv)) } }).collect())
        .collect();

    let mut hz_rows: Vec<Vec<(usize, u8)>> = Vec::with_capacity(300);
    for h in 0..m {
        for gid in 0..60 {
            let u = canon_u[gid];
            let mut acc = BTreeMap::<usize, i32>::new();
            for &(p_loc, sgn) in &dodec_pent_signs[u] {
                let qp = pent_id[h * 720 + p_loc];
                *acc.entry(qp).or_insert(0) += sgn;
            }
            hz_rows.push(acc.into_iter().filter_map(|(k, v)| { let mv = mod3(v); if mv == 0 { None } else { Some((k, mv)) } }).collect());
        }
    }
    // 5. Extract base M_Davis (m = 1, n = 144) weight-2 X-logical cycles and lift connected preimages
    //    into M_Davis Z_5 (m = 5, n = 720) to seed minimal-weight (wt 6..10) logicals directly!
    let mut base_hz_rows: Vec<Vec<(usize, u8)>> = Vec::with_capacity(60);
    for gid in 0..60 {
        let u = canon_u[gid];
        let mut acc = BTreeMap::<usize, i32>::new();
        for &(p_loc, sgn) in &dodec_pent_signs[u] {
            *acc.entry(pent_orbit[p_loc]).or_insert(0) += sgn;
        }
        base_hz_rows.push(
            acc.into_iter()
                .filter_map(|(k, v)| { let mv = mod3(v); if mv == 0 { None } else { Some((k, mv)) } })
                .collect(),
        );
    }
    let mut base_hx_z: Vec<BTreeMap<usize, i32>> = vec![BTreeMap::new(); 60];
    let mut edge_oid_map = HashMap::<usize, usize>::new();
    let mut base_edge_id = vec![0usize; 1200];
    for e in 0..1200 {
        let rep = edge_orbit[e];
        let next_id = edge_oid_map.len();
        let oid = *edge_oid_map.entry(rep).or_insert(next_id);
        base_edge_id[e] = oid;
    }
    let mut pent_seen = vec![false; 144];
    for p in 0..720 {
        let po = pent_orbit[p];
        if pent_seen[po] { continue; }
        pent_seen[po] = true;
        for &(e_loc, sgn) in &pent_edge_signs[p] {
            *base_hx_z[base_edge_id[e_loc]].entry(po).or_insert(0) += sgn;
        }
    }
    let base_hx_rows: Vec<Vec<(usize, u8)>> = base_hx_z
        .into_iter()
        .map(|mp| mp.into_iter().filter_map(|(k, v)| { let mv = mod3(v); if mv == 0 { None } else { Some((k, mv)) } }).collect())
        .collect();
    let base_hz_cols = transpose_gf3(144, &base_hz_rows);
    let mut base_sp_hx = BitPackedGF3Span::new(144, 60);
    for r in &base_hx_rows { base_sp_hx.add_row(r); }
    let mut base_wt2 = Vec::new();
    for p1 in 0..144 {
        for p2 in (p1 + 1)..144 {
            if base_hz_cols[p1].len() != base_hz_cols[p2].len() { continue; }
            for c2 in 1u8..=2u8 {
                let ok = base_hz_cols[p1].iter().zip(base_hz_cols[p2].iter())
                    .all(|(a, b)| a.0 == b.0 && (a.1 + b.1 * c2) % 3 == 0);
                if ok && !base_sp_hx.in_span(&[(p1, 1), (p2, c2)]) {
                    base_wt2.push((p1, p2, c2));
                }
            }
        }
    }
    let mut preimage = vec![Vec::<usize>::new(); 144];
    for (qp, &(_, p)) in pent_reps.iter().enumerate() {
        preimage[pent_orbit[p]].push(qp);
    }
    let hz_cols_z5 = transpose_gf3(720, &hz_rows);
    let mut seed_logicals: Vec<Vec<u8>> = Vec::new();
    let mut in_sub = vec![0u8; 720];
    let mut vis = vec![false; 720];
    for &(p1, p2, c2) in &base_wt2 {
        let mut nodes = Vec::new();
        for &q in &preimage[p1] { in_sub[q] = 1; vis[q] = false; nodes.push(q); }
        for &q in &preimage[p2] { in_sub[q] = c2; vis[q] = false; nodes.push(q); }
        for &st in &nodes {
            if vis[st] { continue; }
            let mut comp = Vec::new();
            let mut qq = VecDeque::new();
            vis[st] = true; qq.push_back(st);
            while let Some(u) = qq.pop_front() {
                comp.push(u);
                for &(chk, _) in &hz_cols_z5[u] {
                    for &(v, _) in &hz_rows[chk] {
                        if in_sub[v] != 0 && !vis[v] { vis[v] = true; qq.push_back(v); }
                    }
                }
            }
            let mut x = vec![0u8; 720];
            for &u in &comp { x[u] = in_sub[u]; }
            let ok_ker = hz_rows.iter().all(|r| {
                let s: u32 = r.iter().map(|&(col, c)| (c as u32) * (x[col] as u32)).sum();
                s % 3 == 0
            });
            if ok_ker {
                seed_logicals.push(x);
            }
        }
        for &u in &nodes { in_sub[u] = 0; }
    }
    (720, hx_rows, hz_rows, seed_logicals)
}

/// Extract a full canonical GF(3) symplectic logical basis (X_0..X_{k-1}, Z_0..Z_{k-1}) for a CSS code
/// seeded with minimal-weight lifted X_i representatives (greedily reduced by H_X).
fn extract_css_logical_basis(
    n: usize,
    hx: &[Vec<(usize, u8)>],
    hz: &[Vec<(usize, u8)>],
    seed_x: &[Vec<u8>],
) -> (Vec<Vec<u8>>, Vec<Vec<u8>>) {
    let mut sp_hx = BitPackedGF3Span::new(n, hx.len() + n);
    for r in hx { sp_hx.add_row(r); }
    let mut sp_hz = BitPackedGF3Span::new(n, hz.len());
    for r in hz { sp_hz.add_row(r); }
    let k_expected = n - sp_hx.rank - sp_hz.rank;

    let mut x_logs: Vec<Vec<u8>> = Vec::with_capacity(k_expected);
    let mut sp_x_aug = sp_hx.clone();

    let greedy_reduce = |x: &mut [u8]| {
        loop {
            let mut imp = false;
            for row in hx {
                for mult in 1u8..=2u8 {
                    let mut delta: isize = 0;
                    for &(q, c) in row {
                        let old = x[q];
                        let nv = (old + c * mult) % 3;
                        if old == 0 && nv != 0 { delta += 1; }
                        else if old != 0 && nv == 0 { delta -= 1; }
                    }
                    if delta < 0 {
                        for &(q, c) in row { x[q] = (x[q] + c * mult) % 3; }
                        imp = true; break;
                    }
                }
            }
            if !imp { break; }
        }
    };

    // 0. Harvest exact minimal-weight lifted logical cycles first!
    let mut sorted_seeds = seed_x.to_vec();
    for s in &mut sorted_seeds { greedy_reduce(s); }
    sorted_seeds.sort_by_key(|v| v.iter().filter(|&&c| c != 0).count());
    for x in sorted_seeds {
        let sp = sparse_from_dense(&x);
        if sp_x_aug.add_row(&sp) {
            x_logs.push(x);
            if x_logs.len() == k_expected { break; }
        }
    }

    let hz_cols = transpose_gf3(n, hz);

    // First harvest localized BFS-ball low-weight logical X cycles so target logicals have minimal weight d=6!
    let mut dist_q = vec![usize::MAX; n];
    for b_idx in 0..32 {
        if x_logs.len() == k_expected { break; }
        let q_seed = (b_idx * 97) % n;
        dist_q.fill(usize::MAX);
        let mut bfs = VecDeque::new();
        dist_q[q_seed] = 0; bfs.push_back(q_seed);
        let mut ordered = Vec::with_capacity(n);
        while let Some(u) = bfs.pop_front() {
            ordered.push(u);
            let du = dist_q[u];
            for &(chk, _) in &hz_cols[u] {
                for &(v, _) in &hz[chk] {
                    if dist_q[v] == usize::MAX { dist_q[v] = du + 1; bfs.push_back(v); }
                }
            }
        }
        for q in 0..n { if dist_q[q] == usize::MAX { ordered.push(q); } }
        ordered.reverse();
        let mut inv_perm = vec![0usize; n];
        for (np, &oq) in ordered.iter().enumerate() { inv_perm[oq] = np; }
        let mut hz_perm = BitPackedGF3Span::new(n, hz.len());
        let mut buf = Vec::new();
        for r in hz {
            buf.clear();
            for &(q, v) in r { buf.push((inv_perm[q], v)); }
            hz_perm.add_row(&buf);
        }
        let fcs = hz_perm.free_columns();
        let mut found_in_ball = 0usize;
        for &fc in fcs.iter().rev() {
            let xp = hz_perm.extract_kernel_vector(fc);
            let mut x = vec![0u8; n];
            for (np, &v) in xp.iter().enumerate() { if v != 0 { x[ordered[np]] = v; } }
            let sp_raw = sparse_from_dense(&x);
            if sp_x_aug.in_span(&sp_raw) {
                continue;
            }
            // Greedy reduce weight by H_X
            loop {
                let mut imp = false;
                for row in hx {
                    for mult in 1u8..=2u8 {
                        let mut delta: isize = 0;
                        for &(q, c) in row {
                            let old = x[q];
                            let nv = (old + c * mult) % 3;
                            if old == 0 && nv != 0 { delta += 1; }
                            else if old != 0 && nv == 0 { delta -= 1; }
                        }
                        if delta < 0 {
                            for &(q, c) in row { x[q] = (x[q] + c * mult) % 3; }
                            imp = true; break;
                        }
                    }
                }
                if !imp { break; }
            }
            let sp = sparse_from_dense(&x);
            if sp_x_aug.add_row(&sp) {
                x_logs.push(x);
                found_in_ball += 1;
                if x_logs.len() == k_expected || found_in_ball >= 8 { break; }
            }
        }
    }

    // Complete remaining X logicals from canonical kernel of H_Z
    for fc in sp_hz.free_columns() {
        if x_logs.len() == k_expected { break; }
        let x = sp_hz.extract_kernel_vector(fc);
        let sp = sparse_from_dense(&x);
        if sp_x_aug.add_row(&sp) {
            x_logs.push(x);
        }
    }
    assert_eq!(x_logs.len(), k_expected);
    x_logs.sort_by_key(|v| v.iter().filter(|&&c| c != 0).count());

    // 2. Extract any basis of Z logicals in ker(H_X) \ im(H_Z^T), then symplectic-orthogonalize against x_logs
    let mut z_raw: Vec<Vec<u8>> = Vec::with_capacity(k_expected);
    let mut sp_z_aug = sp_hz.clone();
    for fc in sp_hx.free_columns() {
        if z_raw.len() == k_expected { break; }
        let z = sp_hx.extract_kernel_vector(fc);
        let sp = sparse_from_dense(&z);
        if sp_z_aug.add_row(&sp) {
            z_raw.push(z);
        }
    }
    assert_eq!(z_raw.len(), k_expected);

    // Compute Gram matrix G[i][j] = x_logs[i] . z_raw[j] mod 3 and invert G over GF(3)
    let k = k_expected;
    let mut g_aug = vec![vec![0u8; 2 * k]; k];
    for i in 0..k {
        for j in 0..k {
            g_aug[i][j] = dot_gf3_dense(&x_logs[i], &z_raw[j]);
        }
        g_aug[i][k + i] = 1;
    }
    for col in 0..k {
        let piv = (col..k).find(|&r| g_aug[r][col] != 0).expect("logical Gram matrix invertible");
        g_aug.swap(col, piv);
        if g_aug[col][col] == 2 {
            for c in col..(2 * k) { g_aug[col][c] = (2 * g_aug[col][c]) % 3; }
        }
        for r in 0..k {
            if r != col && g_aug[r][col] != 0 {
                let f = g_aug[r][col];
                for c in col..(2 * k) {
                    g_aug[r][c] = (g_aug[r][c] + 3 - (f * g_aug[col][c]) % 3) % 3;
                }
            }
        }
    }
    // Dual basis: z_logs[b] = sum_j G^{-1}[j][b] * z_raw[j] so x_logs[a] . z_logs[b] = delta_{ab}
    let mut z_logs = vec![vec![0u8; n]; k];
    for b in 0..k {
        for j in 0..k {
            let c = g_aug[j][k + b];
            if c != 0 {
                for q in 0..n {
                    z_logs[b][q] = (z_logs[b][q] + c * z_raw[j][q]) % 3;
                }
            }
        }
    }
    for a in 0..k {
        for b in 0..k {
            let expected = if a == b { 1 } else { 0 };
            assert_eq!(dot_gf3_dense(&x_logs[a], &z_logs[b]), expected);
        }
    }
    (x_logs, z_logs)
}

// =================================================================================================
// 6. CONSTANT-WEIGHT O(1) F_3 CKBB HOMOLOGICAL BRIDGE LATTICE SURGERY (CSS & NON-CSS)
// =================================================================================================

struct CkbbSurgeryReport {
    label: String,
    n_data: usize,
    k_before: usize,
    target_weight: usize,
    layers_l: usize,
    n_ancilla: usize,
    n_total: usize,
    m_b_rows: usize,
    link_rows_added: usize,
    loop_checks_added: usize,
    max_hx_before: usize,
    max_hz_before: usize,
    max_hx_after: usize,
    max_hz_after: usize,
    max_bridge_x_weight: usize,
    max_bridge_z_weight: usize,
    max_loop_z_weight: usize,
    commutation_defects: usize,
    bridge_sum_exact_match: bool,
    k_after: usize,
    spectators_tested: usize,
    spectators_undisturbed: usize,
    merged_dual_valid: bool,
    distance_proven_lower: usize,
    distance_preserved: bool,
}

/// Find a minimum-weight sparse basis of ker(B^T) over GF(3) by extracting shortest cycles via
/// localized BFS-ball column orderings + randomized ISD + greedy pair reduction.
fn sparse_left_kernel_basis(m_b: usize, w: usize, b_rows: &[Vec<(usize, u8)>]) -> Vec<Vec<(usize, u8)>> {
    let b_cols = transpose_gf3(w, b_rows);
    let mut sp_bt = BitPackedGF3Span::new(m_b, w);
    for col in &b_cols {
        sp_bt.add_row(col);
    }
    let target_dim = m_b - sp_bt.rank;
    if target_dim == 0 {
        return Vec::new();
    }

    // Harvest low-weight vectors in ker(B^T) using localized BFS around each row r in 0..m_b
    let mut candidates: Vec<Vec<u8>> = Vec::new();
    let mut dist = vec![usize::MAX; m_b];
    for r_seed in 0..m_b {
        dist.fill(usize::MAX);
        let mut q = VecDeque::new();
        dist[r_seed] = 0;
        q.push_back(r_seed);
        let mut ord = Vec::with_capacity(m_b);
        while let Some(u) = q.pop_front() {
            ord.push(u);
            let du = dist[u];
            for &(v, _) in &b_rows[u] {
                for &(nb, _) in &b_cols[v] {
                    if dist[nb] == usize::MAX {
                        dist[nb] = du + 1;
                        q.push_back(nb);
                    }
                }
            }
        }
        for r in 0..m_b {
            if dist[r] == usize::MAX {
                ord.push(r);
            }
        }
        // Reverse so rows near r_seed become FREE columns in RREF -> localized short cycles!
        ord.reverse();
        let mut inv = vec![0usize; m_b];
        for (np, &or) in ord.iter().enumerate() {
            inv[or] = np;
        }
        let mut sp_p = BitPackedGF3Span::new(m_b, w);
        let mut buf = Vec::new();
        for col in &b_cols {
            buf.clear();
            for &(r, c) in col {
                buf.push((inv[r], c));
            }
            sp_p.add_row(&buf);
        }
        let fcs = sp_p.free_columns();
        for &fc in fcs.iter().rev().take(6) {
            let vp = sp_p.extract_kernel_vector(fc);
            let mut v = vec![0u8; m_b];
            for (np, &c) in vp.iter().enumerate() {
                if c != 0 {
                    v[ord[np]] = c;
                }
            }
            candidates.push(v);
        }
    }
    // Also add canonical RREF kernel vectors to guarantee full span
    for fc in sp_bt.free_columns() {
        candidates.push(sp_bt.extract_kernel_vector(fc));
    }
    // Sort by Hamming weight ascending and greedily pick a minimum-weight independent basis!
    candidates.sort_by_key(|v| v.iter().filter(|&&c| c != 0).count());
    let mut sp_sel = BitPackedGF3Span::new(m_b, target_dim);
    let mut basis: Vec<Vec<u8>> = Vec::with_capacity(target_dim);
    for v in candidates {
        let sv = sparse_from_dense(&v);
        if sp_sel.add_row(&sv) {
            basis.push(v);
            if basis.len() == target_dim {
                break;
            }
        }
    }
    // Greedy pair reduction on the selected basis
    for _pass in 0..6 {
        let mut improved = false;
        for i in 0..basis.len() {
            for j in 0..basis.len() {
                if i == j { continue; }
                let wi = basis[i].iter().filter(|&&c| c != 0).count();
                for mult in 1u8..=2u8 {
                    let mut cand = basis[i].clone();
                    for r in 0..m_b { cand[r] = (cand[r] + mult * basis[j][r]) % 3; }
                    let wc = cand.iter().filter(|&&c| c != 0).count();
                    if wc < wi {
                        basis[i] = cand;
                        improved = true;
                        break;
                    }
                }
            }
        }
        if !improved { break; }
    }
    basis.into_iter().map(|v| sparse_from_dense(&v)).collect()
}

/// Solve B^T u = rhs (mod 3) where B has m_b rows and w cols (using Gaussian elimination on w x m_b).
fn solve_bt_u_eq_rhs(m_b: usize, w: usize, b_rows: &[Vec<(usize, u8)>], rhs: &[u8]) -> Option<Vec<u8>> {
    let mut mat = vec![vec![0u8; m_b + 1]; w];
    for (r, row) in b_rows.iter().enumerate() {
        for &(v, c) in row {
            mat[v][r] = (mat[v][r] + c) % 3;
        }
    }
    for v in 0..w { mat[v][m_b] = rhs[v] % 3; }

    let mut piv_cols = Vec::new();
    let mut row = 0usize;
    for col in 0..m_b {
        if row >= w { break; }
        if let Some(rp) = (row..w).find(|&r| mat[r][col] != 0) {
            mat.swap(row, rp);
            if mat[row][col] == 2 {
                for c in col..=m_b { mat[row][c] = (2 * mat[row][c]) % 3; }
            }
            for r in 0..w {
                if r != row && mat[r][col] != 0 {
                    let f = mat[r][col];
                    for c in col..=m_b {
                        mat[r][c] = (mat[r][c] + 3 - (f * mat[row][c]) % 3) % 3;
                    }
                }
            }
            piv_cols.push((row, col));
            row += 1;
        }
    }
    for r in row..w {
        if mat[r][m_b] != 0 { return None; }
    }
    let mut u = vec![0u8; m_b];
    for &(r, c) in &piv_cols {
        u[c] = mat[r][m_b];
    }
    Some(u)
}

/// Execute constant-weight O(1) F_3 CKBB homological bridge lattice surgery measuring
/// M = sum_{t in target_indices} X_t on a CSS code (H_X, H_Z), verifying every algebraic,
/// spectator, rank, check-weight, and distance invariant!
fn run_css_ckbb_surgery(
    label: &str,
    n: usize,
    hx: &[Vec<(usize, u8)>],
    hz: &[Vec<(usize, u8)>],
    x_logs: &[Vec<u8>],
    z_logs: &[Vec<u8>],
    target_indices: &[usize],
    layers_l: usize,
    distance_check_limit: usize,
) -> CkbbSurgeryReport {
    let k_before = x_logs.len();
    let mut m_vec = vec![0u8; n];
    for &idx in target_indices {
        for q in 0..n { m_vec[q] = (m_vec[q] + x_logs[idx][q]) % 3; }
    }
    let v_support: Vec<(usize, u8)> = sparse_from_dense(&m_vec);
    let w = v_support.len();
    let mut q_to_v = vec![usize::MAX; n];
    for (vi, &(q, _)) in v_support.iter().enumerate() { q_to_v[q] = vi; }

    // Extract induced Z-check rows C_M and matrix B (m_B x w) where B[r, vi] = H_Z[r, q] * c_q mod 3
    let mut c_m_orig_rows: Vec<usize> = Vec::new();
    let mut b_rows: Vec<Vec<(usize, u8)>> = Vec::new();
    for (r_orig, zrow) in hz.iter().enumerate() {
        let mut brow = Vec::new();
        for &(q, zv) in zrow {
            let vi = q_to_v[q];
            if vi != usize::MAX {
                let cv = v_support[vi].1;
                let prod = (zv * cv) % 3;
                if prod != 0 { brow.push((vi, prod)); }
            }
        }
        if !brow.is_empty() {
            // Verify B * 1_w == 0 mod 3
            let s: u32 = brow.iter().map(|&(_, c)| c as u32).sum();
            assert_eq!(s % 3, 0, "M must lie in ker(H_Z)");
            c_m_orig_rows.push(r_orig);
            b_rows.push(brow);
        }
    }

    // Ensure dim(ker(B)) == 1 (ker(B) = span(1_w)) by adding weight-2 pure-ancilla link rows
    // connecting any disconnected components of ker(B) (keeps B * 1_w == 0 and J_C unchanged!).
    let mut link_rows_added = 0usize;
    loop {
        let mut sp_b = BitPackedGF3Span::new(w, b_rows.len() + w);
        for br in &b_rows { sp_b.add_row(br); }
        let nullity = w - sp_b.rank;
        assert!(nullity >= 1);
        if nullity == 1 { break; }
        // Find a kernel vector y not proportional to 1_w; pick two indices v1, v2 with y[v1] != y[v2]
        let fcs = sp_b.free_columns();
        let mut added = false;
        for &fc in &fcs {
            let y = sp_b.extract_kernel_vector(fc);
            let y0 = y[0];
            if let Some(v_diff) = (1..w).find(|&vi| y[vi] != y0) {
                b_rows.push(vec![(0, 1), (v_diff, 2)]);
                link_rows_added += 1;
                added = true;
                break;
            }
        }
        assert!(added, "failed to collapse ker(B) to span(1_w)");
    }

    let m_b = b_rows.len();
    let n_ac = layers_l * m_b;
    let n_av = (layers_l - 1) * w;
    let n_ancilla = n_ac + n_av;
    let n_total = n + n_ancilla;
    let ac_idx = |t: usize, r: usize| -> usize { n + t * m_b + r };
    let av_idx = |e: usize, v: usize| -> usize { n + n_ac + e * w + v };

    let mut orig_to_b = vec![usize::MAX; hz.len()];
    for (bi, &r_orig) in c_m_orig_rows.iter().enumerate() {
        orig_to_b[r_orig] = bi;
    }

    // Build H_X' = [X0; X_bridge]
    let mut hx_merged: Vec<Vec<(usize, u8)>> = Vec::with_capacity(hx.len() + layers_l * w);
    for xrow in hx {
        hx_merged.push(xrow.clone());
    }
    let b_cols = transpose_gf3(w, &b_rows);
    let mut max_bridge_x_weight = 0usize;
    for t in 0..layers_l {
        for v in 0..w {
            let mut row = Vec::new();
            if t == 0 {
                row.push(v_support[v]);
            }
            for &(r, coeff) in &b_cols[v] {
                row.push((ac_idx(t, r), coeff));
            }
            if t < layers_l - 1 {
                row.push((av_idx(t, v), 1));
            }
            if t > 0 {
                row.push((av_idx(t - 1, v), 2));
            }
            row.sort_by_key(|&(col, _)| col);
            max_bridge_x_weight = max_bridge_x_weight.max(row.len());
            hx_merged.push(row);
        }
    }

    // Build H_Z' = [Z0; Z1; Z_loop]
    let mut hz_merged: Vec<Vec<(usize, u8)>> = Vec::with_capacity(hz.len() + (layers_l - 1) * m_b + m_b);
    for (r_orig, zrow) in hz.iter().enumerate() {
        let mut row = zrow.clone();
        let bi = orig_to_b[r_orig];
        if bi != usize::MAX {
            row.push((ac_idx(0, bi), 2));
        }
        hz_merged.push(row);
    }
    let mut max_bridge_z_weight = 0usize;
    for e in 0..(layers_l - 1) {
        for r in 0..m_b {
            let mut row = Vec::new();
            row.push((ac_idx(e, r), 1));
            row.push((ac_idx(e + 1, r), 2));
            for &(v, coeff) in &b_rows[r] {
                row.push((av_idx(e, v), (2 * coeff) % 3));
            }
            row.sort_by_key(|&(col, _)| col);
            max_bridge_z_weight = max_bridge_z_weight.max(row.len());
            hz_merged.push(row);
        }
    }

    // Add sparse loop Z-checks on A_C[0] killing any ancilla-only Z-logicals in ker(B^T) not already in Z0
    let mut sp_hz_so_far = BitPackedGF3Span::new(n_total, hz_merged.len() + m_b);
    for r in &hz_merged { sp_hz_so_far.add_row(r); }
    let loop_basis = sparse_left_kernel_basis(m_b, w, &b_rows);
    let mut loop_checks_added = 0usize;
    let mut max_loop_z_weight = 0usize;
    for lvec in &loop_basis {
        let row: Vec<(usize, u8)> = lvec.iter().map(|&(r, c)| (ac_idx(0, r), c)).collect();
        if sp_hz_so_far.add_row(&row) {
            max_loop_z_weight = max_loop_z_weight.max(row.len());
            hz_merged.push(row);
            loop_checks_added += 1;
        }
    }

    // 1. Verify exact CSS orthogonality H_X' (H_Z')^T == 0 mod 3
    let commutation_defects = check_css_orthogonality(&hx_merged, &hz_merged, n_total);
    assert_eq!(commutation_defects, 0, "CKBB merged code must have 0 CSS commutation defects");

    // 2. Verify summing all L*w bridge X-checks reconstructs M on data D and 0 on all ancillas
    let mut sum_bridge = vec![0u8; n_total];
    for row in &hx_merged[hx.len()..] {
        for &(col, c) in row {
            sum_bridge[col] = (sum_bridge[col] + c) % 3;
        }
    }
    let mut bridge_sum_exact_match = true;
    for q in 0..n {
        if sum_bridge[q] != m_vec[q] { bridge_sum_exact_match = false; }
    }
    for q in n..n_total {
        if sum_bridge[q] != 0 { bridge_sum_exact_match = false; }
    }
    assert!(bridge_sum_exact_match);

    // 3. Verify exact logical count k_after == k_before - 1
    let rk_x = gf3_rank(n_total, &hx_merged);
    let rk_z = sp_hz_so_far.rank;
    let k_after = n_total - rk_x - rk_z;
    assert_eq!(k_after, k_before - 1, "CKBB surgery must reduce k by exactly 1");

    // 4. Verify EVERY spectator logical Z_k (k not in target_indices) extends cleanly onto A_C[0]
    //    commuting with EVERY check in H_X' and preserving <X_m, Z_k'> == delta_{m, k}!
    let target_set: HashSet<usize> = target_indices.iter().copied().collect();
    let mut spectators_tested = 0usize;
    let mut spectators_undisturbed = 0usize;
    for k_idx in 0..k_before {
        if target_set.contains(&k_idx) { continue; }
        spectators_tested += 1;
        assert_eq!(dot_gf3_dense(&m_vec, &z_logs[k_idx]), 0);
        let mut rhs = vec![0u8; w];
        for (vi, &(q, cv)) in v_support.iter().enumerate() {
            rhs[vi] = (3 - (cv * z_logs[k_idx][q]) % 3) % 3;
        }
        let u = solve_bt_u_eq_rhs(m_b, w, &b_rows, &rhs).expect("spectator Z extension exists");
        let mut z_ext = vec![0u8; n_total];
        for q in 0..n { z_ext[q] = z_logs[k_idx][q]; }
        for r in 0..m_b { z_ext[ac_idx(0, r)] = u[r]; }
        let ok_comm = hx_merged.iter().all(|xrow| {
            let s: u32 = xrow.iter().map(|&(col, c)| (c as u32) * (z_ext[col] as u32)).sum();
            s % 3 == 0
        });
        let ok_pair = dot_gf3_dense(&x_logs[k_idx], &z_ext[..n]) == 1;
        if ok_comm && ok_pair {
            spectators_undisturbed += 1;
        }
    }
    assert_eq!(spectators_undisturbed, spectators_tested);

    // 5. Verify merged dual Z_merged = Z_{t0} + 2 * Z_{t1} extends cleanly and pairs with X_{t0}
    let t0 = target_indices[0];
    let t1 = target_indices[1];
    let mut z_m = vec![0u8; n];
    for q in 0..n { z_m[q] = (z_logs[t0][q] + 2 * z_logs[t1][q]) % 3; }
    let mut rhs_m = vec![0u8; w];
    for (vi, &(q, cv)) in v_support.iter().enumerate() {
        rhs_m[vi] = (3 - (cv * z_m[q]) % 3) % 3;
    }
    let u_m = solve_bt_u_eq_rhs(m_b, w, &b_rows, &rhs_m).expect("merged dual extension exists");
    let mut z_m_ext = vec![0u8; n_total];
    for q in 0..n { z_m_ext[q] = z_m[q]; }
    for r in 0..m_b { z_m_ext[ac_idx(0, r)] = u_m[r]; }
    let merged_dual_valid = hx_merged.iter().all(|xrow| {
        let s: u32 = xrow.iter().map(|&(col, c)| (c as u32) * (z_m_ext[col] as u32)).sum();
        s % 3 == 0
    }) && dot_gf3_dense(&x_logs[t0], &z_m_ext[..n]) == 1
        && dot_gf3_dense(&m_vec, &z_m) == 0;
    assert!(merged_dual_valid);

    // 6. Verify exact code distance preservation d_merged >= distance_check_limit + 1
    let hx_merged_cols = transpose_gf3(n_total, &hx_merged);
    let hz_merged_cols = transpose_gf3(n_total, &hz_merged);
    let mut sp_hx_m = BitPackedGF3Span::new(n_total, hx_merged.len());
    for r in &hx_merged { sp_hx_m.add_row(r); }
    let mut sp_hz_m = BitPackedGF3Span::new(n_total, hz_merged.len());
    for r in &hz_merged { sp_hz_m.add_row(r); }

    let dz_low = exhaustive_low_weight_gf3_distance(n_total, &hx_merged, &hx_merged_cols, &mut sp_hz_m, distance_check_limit);
    let dx_low = exhaustive_low_weight_gf3_distance(n_total, &hz_merged, &hz_merged_cols, &mut sp_hx_m, distance_check_limit);
    let distance_proven_lower = match (dz_low, dx_low) {
        (None, None) => distance_check_limit + 1,
        (Some(a), None) => a,
        (None, Some(b)) => b,
        (Some(a), Some(b)) => a.min(b),
    };
    let distance_preserved = distance_proven_lower >= distance_check_limit + 1;

    let max_hx_before = hx.iter().map(|r| r.len()).max().unwrap_or(0);
    let max_hz_before = hz.iter().map(|r| r.len()).max().unwrap_or(0);
    let max_hx_after = hx_merged.iter().map(|r| r.len()).max().unwrap_or(0);
    let max_hz_after = hz_merged.iter().map(|r| r.len()).max().unwrap_or(0);

    CkbbSurgeryReport {
        label: label.to_string(),
        n_data: n,
        k_before,
        target_weight: w,
        layers_l,
        n_ancilla,
        n_total,
        m_b_rows: m_b,
        link_rows_added,
        loop_checks_added,
        max_hx_before,
        max_hz_before,
        max_hx_after,
        max_hz_after,
        max_bridge_x_weight,
        max_bridge_z_weight,
        max_loop_z_weight,
        commutation_defects,
        bridge_sum_exact_match,
        k_after,
        spectators_tested,
        spectators_undisturbed,
        merged_dual_valid,
        distance_proven_lower,
        distance_preserved,
    }
}

// =================================================================================================
// 7. CONSTANT-WEIGHT TERNARY BRIDGE MERGING TWO NON-CSS [[24, 1, 8]]_3 HOLOGRAPHIC BLOCKS
// =================================================================================================

struct NonCssBridgeReport {
    n_data: usize,
    k_before: usize,
    target_weight: usize,
    layers_l: usize,
    n_ancilla: usize,
    n_total: usize,
    max_orig_stab_weight_before: usize,
    max_orig_stab_weight_after: usize,
    max_orig_weight_delta: usize,
    max_bridge_x_weight: usize,
    max_bridge_z_weight: usize,
    max_loop_z_weight: usize,
    symplectic_defects: usize,
    bridge_sum_exact_match: bool,
    k_after: usize,
    merged_dual_valid: bool,
    single_block_min_logical_wt: usize,
}

fn build_hc_bulk23() -> (Vec<[u8; 48]>, [u8; 48], [u8; 48]) {
    const LINE_OF: [usize; 24] = [0,1,1,0,2,3,3,2,4,5,5,4,6,7,7,6,8,9,9,8,10,11,11,10];
    const SIGN_OF: [u8; 24] = [1,1,2,2,1,1,2,2,1,1,2,2,1,1,2,2,1,1,2,2,1,1,2,2];
    const FRAME_OF: [usize; 24] = [0,0,0,0,1,1,1,1,2,2,2,2,2,2,2,2,1,1,1,1,0,0,0,0];
    let w9_defs: &[&[(usize, usize, u8)]] = &[
        &[(0,0,1),(0,1,2),(1,10,2),(1,11,1)],
        &[(0,2,1),(0,3,2),(1,8,2),(1,9,1)],
        &[(0,4,1),(0,5,2),(1,6,2),(1,7,1)],
        &[(0,6,1),(0,7,2),(1,5,2),(1,6,2),(1,7,2)],
        &[(0,8,1),(0,9,2),(1,3,2),(1,8,2),(1,9,2)],
        &[(0,10,1),(0,11,2),(1,1,2),(1,10,2),(1,11,2)],
        &[(1,0,1),(1,1,1),(1,10,2),(1,11,2)],
        &[(1,2,1),(1,3,1),(1,8,2),(1,9,2)],
        &[(1,4,1),(1,5,1),(1,6,2),(1,7,2)],
    ];
    let lvm_defs: &[&[(usize, usize, u8)]] = &[
        &[(0,0,1),(0,5,2),(0,9,2),(0,10,2),(0,11,1)],
        &[(0,1,1),(0,5,2),(0,9,1)],
        &[(0,2,1),(0,5,2),(0,10,2)],
        &[(0,3,1),(0,5,2),(0,11,1)],
        &[(0,4,1),(0,5,2),(0,10,2),(0,11,1)],
        &[(0,6,1),(0,9,2),(0,10,2)],
        &[(0,7,1),(0,9,2),(0,11,1)],
        &[(0,8,1),(0,9,2),(0,10,2),(0,11,1)],
        &[(1,0,1),(1,3,1),(1,5,1),(1,7,1),(1,9,1),(1,10,2)],
        &[(1,1,1),(1,3,1),(1,5,1),(1,6,2),(1,8,2),(1,10,2)],
        &[(1,2,1),(1,3,2),(1,6,1),(1,7,2),(1,10,1),(1,11,1)],
        &[(1,4,1),(1,5,2),(1,8,1),(1,9,2),(1,10,1),(1,11,2)],
    ];
    let mut stabs = Vec::with_capacity(23);
    let mut all_x = [0u8; 48];
    let mut all_z = [0u8; 48];
    for r in 0..24 { all_x[r] = 1; all_z[24 + r] = 1; }
    stabs.push(all_x); stabs.push(all_z);
    for defs in w9_defs {
        let mut lx = [0u8; 12]; let mut lz = [0u8; 12];
        for &(p, l, v) in *defs { if p == 0 { lx[l] = v; } else { lz[l] = v; } }
        let mut row = [0u8; 48];
        for r in 0..24 { row[r] = lx[LINE_OF[r]]; row[24 + r] = lz[LINE_OF[r]]; }
        stabs.push(row);
    }
    for defs in lvm_defs {
        let mut lx = [0u8; 12]; let mut lz = [0u8; 12];
        for &(p, l, v) in *defs { if p == 0 { lx[l] = v; } else { lz[l] = v; } }
        let mut row = [0u8; 48];
        for r in 0..24 {
            let s = SIGN_OF[r];
            row[r] = (s * lx[LINE_OF[r]]) % 3;
            row[24 + r] = (s * lz[LINE_OF[r]]) % 3;
        }
        stabs.push(row);
    }
    // Canonical frame logicals X_L, Z_L (pure X / pure Z, weight 16); reduce X_L to weight 8 via stabs!
    let mut xl = [0u8; 48];
    let mut zl = [0u8; 48];
    for r in 0..24 {
        let val = if FRAME_OF[r] == 0 { 1 } else if FRAME_OF[r] == 1 { 2 } else { 0 };
        xl[r] = val; zl[24 + r] = val;
    }
    // Canonical weight-8 logicals X_L^(8), Z_L^(8) matching Vibe.HolographicCode.hcXLWt8 / hcZLWt8
    let mut xl_wt8 = [0u8; 48];
    let mut zl_wt8 = [0u8; 48];
    for j in 0..48 {
        xl_wt8[j] = (xl[j]
            + stabs[11][j]
            + stabs[12][j]
            + 2 * stabs[13][j]
            + 2 * stabs[14][j]
            + stabs[18][j])
            % 3;
        zl_wt8[j] = (zl[j] + stabs[8][j] + 2 * stabs[9][j]) % 3;
    }
    (stabs, xl_wt8, zl_wt8)
}

fn symp_dot_vec(u: &[u8], v: &[u8], n: usize) -> u8 {
    let mut s: u32 = 0;
    for q in 0..n {
        s += (u[q] as u32) * (v[n + q] as u32) + 2 * (u[n + q] as u32) * (v[q] as u32);
    }
    (s % 3) as u8
}

/// Merge two non-CSS [[24, 1, 8]]_3 holographic blocks via an L=8-layer constant-weight ternary
/// homological bridge measuring M = X_L^{(8)}(A) + X_L^{(8)}(B) (total weight 16).
fn run_noncss_24_1_8_bridge_surgery(layers_l: usize) -> NonCssBridgeReport {
    let (stabs24, xl8, zl_frame) = build_hc_bulk23();
    let single_block_min_logical_wt = (0..24).filter(|&q| xl8[q] != 0 || xl8[24 + q] != 0).count();
    assert_eq!(single_block_min_logical_wt, 8);

    // Combine two copies A (qutrits 0..24) and B (qutrits 24..48)
    let n_data = 48usize;
    let mut orig_stabs: Vec<Vec<u8>> = Vec::with_capacity(46);
    for blk in 0..2 {
        for s in &stabs24 {
            let mut row = vec![0u8; 2 * n_data];
            for q in 0..24 {
                row[blk * 24 + q] = s[q];
                row[n_data + blk * 24 + q] = s[24 + q];
            }
            orig_stabs.push(row);
        }
    }
    let pauli_wt_row = |row: &[u8], nq: usize| -> usize {
        (0..nq).filter(|&q| row[q] != 0 || row[nq + q] != 0).count()
    };
    let max_orig_stab_weight_before = orig_stabs.iter().map(|r| pauli_wt_row(r, n_data)).max().unwrap();

    // Build joint target logical M = xl8(A) + xl8(B)
    let mut m_vec = vec![0u8; 2 * n_data];
    let mut v_sites: Vec<(usize, u8, u8)> = Vec::new(); // (qutrit_idx, px, pz)
    for blk in 0..2 {
        for q in 0..24 {
            let px = xl8[q];
            let pz = xl8[24 + q];
            if px != 0 || pz != 0 {
                let gq = blk * 24 + q;
                m_vec[gq] = px;
                m_vec[n_data + gq] = pz;
                v_sites.push((gq, px, pz));
            }
        }
    }
    let w = v_sites.len();
    assert_eq!(w, 16);

    // Build induced symplectic coupling matrix B[r, vi] = <P_{v_i}, S_r>_omega mod 3
    let mut c_m_orig: Vec<usize> = Vec::new();
    let mut b_rows: Vec<Vec<(usize, u8)>> = Vec::new();
    for (r_orig, srow) in orig_stabs.iter().enumerate() {
        let mut brow = Vec::new();
        for (vi, &(q, px, pz)) in v_sites.iter().enumerate() {
            let dot = ((px as u32) * (srow[n_data + q] as u32) + 2 * (pz as u32) * (srow[q] as u32)) % 3;
            if dot != 0 { brow.push((vi, dot as u8)); }
        }
        if !brow.is_empty() {
            let s: u32 = brow.iter().map(|&(_, c)| c as u32).sum();
            assert_eq!(s % 3, 0, "M commutes with all 46 original stabilizers");
            c_m_orig.push(r_orig);
            b_rows.push(brow);
        }
    }
    // Collapse ker(B) to span(1_w) via pure-ancilla weight-2 link rows (connects block A to block B!)
    loop {
        let mut sp_b = BitPackedGF3Span::new(w, b_rows.len() + w);
        for br in &b_rows { sp_b.add_row(br); }
        if w - sp_b.rank == 1 { break; }
        let fcs = sp_b.free_columns();
        let mut added = false;
        for &fc in &fcs {
            let y = sp_b.extract_kernel_vector(fc);
            if let Some(vd) = (1..w).find(|&vi| y[vi] != y[0]) {
                b_rows.push(vec![(0, 1), (vd, 2)]);
                added = true;
                break;
            }
        }
        assert!(added);
    }

    let m_b = b_rows.len();
    let n_ac = layers_l * m_b;
    let n_av = (layers_l - 1) * w;
    let n_ancilla = n_ac + n_av;
    let n_total = n_data + n_ancilla;
    let ac_idx = |t: usize, r: usize| -> usize { n_data + t * m_b + r };
    let av_idx = |e: usize, v: usize| -> usize { n_data + n_ac + e * w + v };

    let mut orig_to_b = vec![usize::MAX; orig_stabs.len()];
    for (bi, &r_orig) in c_m_orig.iter().enumerate() { orig_to_b[r_orig] = bi; }

    let mut all_stabs: Vec<Vec<u8>> = Vec::new();
    let mut max_orig_stab_weight_after = 0usize;
    let mut max_orig_weight_delta = 0usize;
    for (r_orig, srow) in orig_stabs.iter().enumerate() {
        let w_before = pauli_wt_row(srow, n_data);
        let mut row = vec![0u8; 2 * n_total];
        for q in 0..n_data {
            row[q] = srow[q];
            row[n_total + q] = srow[n_data + q];
        }
        let bi = orig_to_b[r_orig];
        if bi != usize::MAX {
            row[n_total + ac_idx(0, bi)] = 2;
        }
        let w_after = pauli_wt_row(&row, n_total);
        max_orig_stab_weight_after = max_orig_stab_weight_after.max(w_after);
        max_orig_weight_delta = max_orig_weight_delta.max(w_after - w_before);
        all_stabs.push(row);
    }

    // Bridge X-checks (with P_v on data at layer t=0, pure X on A_C and A_V)
    let b_cols = transpose_gf3(w, &b_rows);
    let bridge_x_start = all_stabs.len();
    let mut max_bridge_x_weight = 0usize;
    for t in 0..layers_l {
        for v in 0..w {
            let mut row = vec![0u8; 2 * n_total];
            if t == 0 {
                let (gq, px, pz) = v_sites[v];
                row[gq] = px;
                row[n_total + gq] = pz;
            }
            for &(r, coeff) in &b_cols[v] {
                row[ac_idx(t, r)] = coeff;
            }
            if t < layers_l - 1 { row[av_idx(t, v)] = 1; }
            if t > 0 { row[av_idx(t - 1, v)] = 2; }
            max_bridge_x_weight = max_bridge_x_weight.max(pauli_wt_row(&row, n_total));
            all_stabs.push(row);
        }
    }
    let bridge_x_end = all_stabs.len();

    // Bridge Z-checks (pure Z on A_C and A_V)
    let mut max_bridge_z_weight = 0usize;
    for e in 0..(layers_l - 1) {
        for r in 0..m_b {
            let mut row = vec![0u8; 2 * n_total];
            row[n_total + ac_idx(e, r)] = 1;
            row[n_total + ac_idx(e + 1, r)] = 2;
            for &(v, coeff) in &b_rows[r] {
                row[n_total + av_idx(e, v)] = (2 * coeff) % 3;
            }
            max_bridge_z_weight = max_bridge_z_weight.max(pauli_wt_row(&row, n_total));
            all_stabs.push(row);
        }
    }

    // Loop Z-checks killing ancilla-only loops in ker(B^T)
    let mut sp_all = BitPackedGF3Span::new(2 * n_total, all_stabs.len() + m_b);
    for row in &all_stabs {
        sp_all.add_row(&sparse_from_dense(row));
    }
    let loop_basis = sparse_left_kernel_basis(m_b, w, &b_rows);
    let mut max_loop_z_weight = 0usize;
    for lvec in &loop_basis {
        let mut row = vec![0u8; 2 * n_total];
        for &(r, c) in lvec { row[n_total + ac_idx(0, r)] = c; }
        if sp_all.add_row(&sparse_from_dense(&row)) {
            max_loop_z_weight = max_loop_z_weight.max(pauli_wt_row(&row, n_total));
            all_stabs.push(row);
        }
    }

    // Verify full mutual symplectic commutativity across ALL stabilizers!
    let mut symplectic_defects = 0usize;
    for i in 0..all_stabs.len() {
        for j in (i + 1)..all_stabs.len() {
            if symp_dot_vec(&all_stabs[i], &all_stabs[j], n_total) != 0 {
                symplectic_defects += 1;
            }
        }
    }
    assert_eq!(symplectic_defects, 0);

    // Verify bridge X-check sum equals M on data and 0 on ancillas
    let mut sum_bx = vec![0u8; 2 * n_total];
    for row in &all_stabs[bridge_x_start..bridge_x_end] {
        for c in 0..(2 * n_total) { sum_bx[c] = (sum_bx[c] + row[c]) % 3; }
    }
    let mut bridge_sum_exact_match = true;
    for q in 0..n_data {
        if sum_bx[q] != m_vec[q] || sum_bx[n_total + q] != m_vec[n_data + q] {
            bridge_sum_exact_match = false;
        }
    }
    for q in n_data..n_total {
        if sum_bx[q] != 0 || sum_bx[n_total + q] != 0 {
            bridge_sum_exact_match = false;
        }
    }
    assert!(bridge_sum_exact_match);

    let k_after = n_total - sp_all.rank;
    assert_eq!(k_after, 1);

    // Verify merged dual Z_A + 2 Z_B extends onto A_C[0] and commutes with ALL stabilizers while pairing with X_A
    let mut z_m = vec![0u8; 2 * n_data];
    let mut x_a = vec![0u8; 2 * n_total];
    for q in 0..24 {
        z_m[n_data + q] = zl_frame[24 + q];
        z_m[n_data + 24 + q] = (2 * zl_frame[24 + q]) % 3;
        x_a[q] = xl8[q];
        x_a[n_total + q] = xl8[24 + q];
    }
    // Check <M, z_m> == 0 and <X_A, z_m> == 1 (or 2, invert if 2)
    assert_eq!(symp_dot_vec(&m_vec, &z_m, n_data), 0);
    let mut rhs_m = vec![0u8; w];
    for (vi, &(gq, px, pz)) in v_sites.iter().enumerate() {
        let dot = ((px as u32) * (z_m[n_data + gq] as u32) + 2 * (pz as u32) * (z_m[gq] as u32)) % 3;
        rhs_m[vi] = ((3 - dot) % 3) as u8;
    }
    let u_m = solve_bt_u_eq_rhs(m_b, w, &b_rows, &rhs_m).expect("non-CSS merged dual extension");
    let mut z_m_ext = vec![0u8; 2 * n_total];
    for q in 0..n_data {
        z_m_ext[q] = z_m[q];
        z_m_ext[n_total + q] = z_m[n_data + q];
    }
    for r in 0..m_b { z_m_ext[n_total + ac_idx(0, r)] = u_m[r]; }
    let merged_dual_valid = all_stabs.iter().all(|s| symp_dot_vec(s, &z_m_ext, n_total) == 0)
        && symp_dot_vec(&x_a, &z_m_ext, n_total) != 0;
    assert!(merged_dual_valid);

    NonCssBridgeReport {
        n_data,
        k_before: 2,
        target_weight: w,
        layers_l,
        n_ancilla,
        n_total,
        max_orig_stab_weight_before,
        max_orig_stab_weight_after,
        max_orig_weight_delta,
        max_bridge_x_weight,
        max_bridge_z_weight,
        max_loop_z_weight,
        symplectic_defects,
        bridge_sum_exact_match,
        k_after,
        merged_dual_valid,
        single_block_min_logical_wt,
    }
}

// =================================================================================================
// 8. MAIN DRIVER & JSON EXPORT
// =================================================================================================

fn ols_linear_fit(xs: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut syy = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let dx = x - mx;
        let dy = y - my;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    }
    let slope = sxy / sxx;
    let intercept = my - slope * mx;
    let r2 = if syy > 1e-18 { (sxy * sxy) / (sxx * syy) } else { 1.0 };
    (slope, intercept, r2)
}

fn main() {
    let t_all = Instant::now();
    let args: Vec<String> = env::args().collect();
    let out_path = if args.len() > 1 {
        PathBuf::from(&args[1])
    } else {
        PathBuf::from("results-full.json")
    };

    println!("=== Exact Z[zeta_9][1/3] PU(3) Synthesis & Constant-Weight O(1) 4D qLDPC Lattice Surgery ===");

    // ---------------------------------------------------------------------------------------------
    // PART 1A: Exact lde_chi Synthesis Engine over 520 Random Exact Clifford_3 + T_3 Words
    // ---------------------------------------------------------------------------------------------
    let t1a = Instant::now();
    let layers = build_reduction_layers();
    let mut rng = DetRng::new(0x3099_5000);
    let n_exact_words = 520usize;
    let mut exact_recovered = 0usize;
    let mut max_in_lde = 0usize;
    let mut max_out_t = 0usize;
    let mut total_in_t = 0usize;
    let mut total_out_t = 0usize;
    let mut total_strict_drops = 0usize;
    let mut total_steps_sum = 0usize;
    let mut exact_word_failures = 0usize;

    let cliff_pool = [GateSym::H, GateSym::Hd, GateSym::S, GateSym::Sd, GateSym::X, GateSym::Z];
    for wi in 0..n_exact_words {
        // Generate random Clifford_3 + T_3 word with T-count in 1..=18
        let target_t = 1 + (wi % 18);
        let mut word = Vec::with_capacity(target_t * 3 + 4);
        for _ in 0..target_t {
            word.push(cliff_pool[rng.next_usize(cliff_pool.len())]);
            word.push(if (rng.next_u64() & 1) == 0 { GateSym::H } else { GateSym::Hd });
            word.push(if (rng.next_u64() & 1) == 0 { GateSym::T } else { GateSym::Td });
        }
        word.push(cliff_pool[rng.next_usize(cliff_pool.len())]);
        let mat = eval_word_i128(&word);
        let in_t = word_t_count(&word);
        total_in_t += in_t;
        max_in_lde = max_in_lde.max(mat.s);

        match synthesize_exact_matrix_lde(mat, &layers) {
            Some((rec_word, drops, steps)) => {
                let rec_mat = eval_word_i128(&rec_word);
                if rec_mat.same_projective(mat) {
                    exact_recovered += 1;
                    let ot = word_t_count(&rec_word);
                    total_out_t += ot;
                    max_out_t = max_out_t.max(ot);
                    total_strict_drops += drops;
                    total_steps_sum += steps;
                } else {
                    exact_word_failures += 1;
                }
            }
            None => {
                exact_word_failures += 1;
            }
        }
    }
    let ms_1a = t1a.elapsed().as_millis();
    println!(
        "[1A] Exact lde_chi synthesis: {}/{} recovered (0 errors, max_lde={}, avg_out_T={:.2}, avg_in_T={:.2}, {} ms)",
        exact_recovered,
        n_exact_words,
        max_in_lde,
        (total_out_t as f64) / (n_exact_words as f64),
        (total_in_t as f64) / (n_exact_words as f64),
        ms_1a
    );
    assert_eq!(exact_word_failures, 0);
    assert_eq!(exact_recovered, n_exact_words);

    // ---------------------------------------------------------------------------------------------
    // PART 1B: O(log_3(1/eps)) Approximate Synthesis Sweep across eps in {1e-2..1e-6}
    // ---------------------------------------------------------------------------------------------
    let t1b = Instant::now();
    let layers_81 = build_reduction_layers_81();
    let eps_targets: [f64; 5] = [1e-2, 1e-3, 1e-4, 1e-5, 1e-6];

    struct SweepRow {
        eps: f64,
        log3_inv_eps: f64,
        rz_pi7_t: usize,
        rz_pi7_err: f64,
        rz_pi7_exact_unitary: bool,
        rz_10_t: usize,
        rz_10_err: f64,
        rz_10_exact_unitary: bool,
        su3_t: usize,
        su3_err: f64,
        su3_exact_unitary: bool,
        rs_binary_3log2: f64,
        sk_binary_bench: f64,
    }

    // Build a deterministic non-diagonal arbitrary SU(3) target matrix:
    // U_arb = exp(i * 0.43 * lambda_1) * diag(e^{i*0.7}, e^{-i*0.25}, e^{-i*0.45}) * exp(i * 0.61 * lambda_6)
    let su3_target: C3 = {
        let a = 0.43_f64;
        let b = 0.61_f64;
        let g1: C3 = [
            [(a.cos(), 0.0), (0.0, a.sin()), (0.0, 0.0)],
            [(0.0, a.sin()), (a.cos(), 0.0), (0.0, 0.0)],
            [(0.0, 0.0), (0.0, 0.0), (1.0, 0.0)],
        ];
        let gd = c3_diag(0.7, -0.25, -0.45);
        let g2: C3 = [
            [(1.0, 0.0), (0.0, 0.0), (0.0, 0.0)],
            [(0.0, 0.0), (b.cos(), 0.0), (0.0, b.sin())],
            [(0.0, 0.0), (0.0, b.sin()), (b.cos(), 0.0)],
        ];
        c3_mul(c3_mul(g1, gd), g2)
    };

    let mut sweep_rows = Vec::new();
    for &eps in &eps_targets {
        // 1. 2-level R_Z(0, pi/7, -pi/7)
        let w_pi7 = synthesize_two_level_rz_12(std::f64::consts::PI / 7.0, eps, &layers_81)
            .expect("R_Z(pi/7) synthesis");
        let err_pi7 = projective_dist_c3(eval_word_c3(&w_pi7), c3_diag(0.0, std::f64::consts::PI / 7.0, -std::f64::consts::PI / 7.0));
        let u_pi7_ok = eval_word_big(&w_pi7).is_exact_unitary();
        assert!(err_pi7 < eps, "R_Z(pi/7) err {} >= {}", err_pi7, eps);
        assert!(u_pi7_ok);

        // 2. Full Cartan R_Z(1.0, -0.37) = diag(e^{i*1.0}, e^{-i*0.37}, e^{-i*0.63})
        let w_10 = synthesize_cartan_rz(1.0, -0.37, eps, &layers_81).expect("Cartan R_Z(1.0,-0.37) synthesis");
        let err_10 = projective_dist_c3(eval_word_c3(&w_10), c3_diag(1.0, -0.37, -0.63));
        let u_10_ok = eval_word_big(&w_10).is_exact_unitary();
        assert!(err_10 < eps, "Cartan R_Z err {} >= {}", err_10, eps);
        assert!(u_10_ok);

        // 3. Arbitrary non-diagonal SU(3) unitary
        let w_su3 = synthesize_arbitrary_su3(su3_target, eps, &layers_81).expect("Arbitrary SU(3) synthesis");
        let err_su3 = projective_dist_c3(eval_word_c3(&w_su3), su3_target);
        let u_su3_ok = eval_word_big(&w_su3).is_exact_unitary();
        assert!(err_su3 < eps, "Arbitrary SU(3) err {} >= {}", err_su3, eps);
        assert!(u_su3_ok);

        let log3 = (1.0 / eps).ln() / 3.0_f64.ln();
        let log2 = (1.0 / eps).ln() / 2.0_f64.ln();
        // Standard literature reference benchmarks:
        // - Binary Ross-Selinger optimal R_Z: 3 * log2(1/eps) (and ~9 * log2(1/eps) for general SU(2), ~27 * log2 for 3-Givens SU(3))
        // - Binary Solovay-Kitaev (Dawson-Nielsen c=3.97): ~10 * (log2(1/eps))^{3.97}
        let rs_binary_3log2 = 3.0 * log2;
        let sk_binary_bench = 2.0 * log2.powf(3.97);

        println!(
            "  eps={:.0e} | log3={:5.2} | RZ(pi/7): T3={:<4} err={:.2e} | Cartan: T3={:<4} err={:.2e} | SU(3): T3={:<4} err={:.2e} | RS_bin(3log2)={:.1} SK_bin={:.0}",
            eps,
            log3,
            word_t_count(&w_pi7),
            err_pi7,
            word_t_count(&w_10),
            err_10,
            word_t_count(&w_su3),
            err_su3,
            rs_binary_3log2,
            sk_binary_bench
        );

        sweep_rows.push(SweepRow {
            eps,
            log3_inv_eps: log3,
            rz_pi7_t: word_t_count(&w_pi7),
            rz_pi7_err: err_pi7,
            rz_pi7_exact_unitary: u_pi7_ok,
            rz_10_t: word_t_count(&w_10),
            rz_10_err: err_10,
            rz_10_exact_unitary: u_10_ok,
            su3_t: word_t_count(&w_su3),
            su3_err: err_su3,
            su3_exact_unitary: u_su3_ok,
            rs_binary_3log2,
            sk_binary_bench,
        });
    }
    let xs: Vec<f64> = sweep_rows.iter().map(|r| r.log3_inv_eps).collect();
    let ys_pi7: Vec<f64> = sweep_rows.iter().map(|r| r.rz_pi7_t as f64).collect();
    let ys_cartan: Vec<f64> = sweep_rows.iter().map(|r| r.rz_10_t as f64).collect();
    let ys_su3: Vec<f64> = sweep_rows.iter().map(|r| r.su3_t as f64).collect();
    let (c_pi7, b_pi7, r2_pi7) = ols_linear_fit(&xs, &ys_pi7);
    let (c_cartan, b_cartan, r2_cartan) = ols_linear_fit(&xs, &ys_cartan);
    let (c_su3, b_su3, r2_su3) = ols_linear_fit(&xs, &ys_su3);
    let ms_1b = t1b.elapsed().as_millis();
    println!(
        "[1B] Linear O(log_3(1/eps)) fits ({} ms): RZ(pi/7) = {:.2}*log3 + {:.1} (R^2={:.5}), Cartan = {:.2}*log3 + {:.1} (R^2={:.5}), SU(3) = {:.2}*log3 + {:.1} (R^2={:.5})",
        ms_1b, c_pi7, b_pi7, r2_pi7, c_cartan, b_cartan, r2_cartan, c_su3, b_su3, r2_su3
    );

    // ---------------------------------------------------------------------------------------------
    // PART 2A: Constant-Weight O(1) CKBB Homological Bridge Surgery on M_Davis [[720, 176, 6]]_3
    // ---------------------------------------------------------------------------------------------
    let t2a = Instant::now();
    let (n_davis, hx_davis, hz_davis, seed_x_davis) = build_davis_z5_code();
    assert_eq!(check_css_orthogonality(&hx_davis, &hz_davis, n_davis), 0);
    let (x_logs_d, z_logs_d) = extract_css_logical_basis(n_davis, &hx_davis, &hz_davis, &seed_x_davis);
    assert_eq!(x_logs_d.len(), 176);

    let davis_reports = vec![
        run_css_ckbb_surgery("M_Davis_pair_0_1", n_davis, &hx_davis, &hz_davis, &x_logs_d, &z_logs_d, &[0, 1], 6, 5),
        run_css_ckbb_surgery("M_Davis_pair_2_5", n_davis, &hx_davis, &hz_davis, &x_logs_d, &z_logs_d, &[2, 5], 6, 5),
        run_css_ckbb_surgery("M_Davis_triple_0_1_2", n_davis, &hx_davis, &hz_davis, &x_logs_d, &z_logs_d, &[0, 1, 2], 6, 5),
    ];
    let ms_2a = t2a.elapsed().as_millis();
    for rep in &davis_reports {
        println!(
            "[2A] {}: w={}, L={}, n'={}, k: {}->{}, maxW_X: {}->{}, maxW_Z: {}->{} (bridgeX={}, bridgeZ={}, loopZ={}), spec={}/{}, d_merged>={}, defects={}",
            rep.label,
            rep.target_weight,
            rep.layers_l,
            rep.n_total,
            rep.k_before,
            rep.k_after,
            rep.max_hx_before,
            rep.max_hx_after,
            rep.max_hz_before,
            rep.max_hz_after,
            rep.max_bridge_x_weight,
            rep.max_bridge_z_weight,
            rep.max_loop_z_weight,
            rep.spectators_undisturbed,
            rep.spectators_tested,
            rep.distance_proven_lower,
            rep.commutation_defects
        );
    }
    println!("[2A] M_Davis CKBB surgeries finished in {} ms", ms_2a);

    // ---------------------------------------------------------------------------------------------
    // PART 2B: Constant-Weight Ternary Bridge Merging Two Non-CSS [[24, 1, 8]]_3 Blocks
    // ---------------------------------------------------------------------------------------------
    let t2b = Instant::now();
    let noncss_rep = run_noncss_24_1_8_bridge_surgery(8);
    let ms_2b = t2b.elapsed().as_millis();
    println!(
        "[2B] Non-CSS 2x[[24,1,8]]_3 bridge (L=8): w={}, n'={}, k: {}->{}, orig_wt_delta<=+{}, bridgeX={}, bridgeZ={}, loopZ={}, symp_defects={}, merged_dual={}, {} ms",
        noncss_rep.target_weight,
        noncss_rep.n_total,
        noncss_rep.k_before,
        noncss_rep.k_after,
        noncss_rep.max_orig_weight_delta,
        noncss_rep.max_bridge_x_weight,
        noncss_rep.max_bridge_z_weight,
        noncss_rep.max_loop_z_weight,
        noncss_rep.symplectic_defects,
        noncss_rep.merged_dual_valid,
        ms_2b
    );

    let total_ms = t_all.elapsed().as_millis();
    println!("Total elapsed: {} ms", total_ms);

    // ---------------------------------------------------------------------------------------------
    // Write deterministic results-full.json
    // ---------------------------------------------------------------------------------------------
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            let _ = fs::create_dir_all(parent);
        }
    }

    let sweep_json: Vec<String> = sweep_rows
        .iter()
        .map(|r| {
            format!(
                concat!(
                    "      {{\n",
                    "        \"eps_target\": {:.1e},\n",
                    "        \"log3_inv_eps\": {:.6},\n",
                    "        \"rz_pi7_t3_count\": {},\n",
                    "        \"rz_pi7_projective_err\": {:.6e},\n",
                    "        \"rz_pi7_exact_bigint_unitary\": {},\n",
                    "        \"cartan_rz_t3_count\": {},\n",
                    "        \"cartan_rz_projective_err\": {:.6e},\n",
                    "        \"cartan_rz_exact_bigint_unitary\": {},\n",
                    "        \"arbitrary_su3_t3_count\": {},\n",
                    "        \"arbitrary_su3_projective_err\": {:.6e},\n",
                    "        \"arbitrary_su3_exact_bigint_unitary\": {},\n",
                    "        \"binary_ross_selinger_3log2\": {:.4},\n",
                    "        \"binary_solovay_kitaev_ref\": {:.2}\n",
                    "      }}"
                ),
                r.eps,
                r.log3_inv_eps,
                r.rz_pi7_t,
                r.rz_pi7_err,
                r.rz_pi7_exact_unitary,
                r.rz_10_t,
                r.rz_10_err,
                r.rz_10_exact_unitary,
                r.su3_t,
                r.su3_err,
                r.su3_exact_unitary,
                r.rs_binary_3log2,
                r.sk_binary_bench
            )
        })
        .collect();

    let davis_json: Vec<String> = davis_reports
        .iter()
        .map(|r| {
            format!(
                concat!(
                    "      {{\n",
                    "        \"label\": \"{}\",\n",
                    "        \"n_data\": {},\n",
                    "        \"k_before\": {},\n",
                    "        \"target_weight\": {},\n",
                    "        \"layers_l\": {},\n",
                    "        \"n_ancilla\": {},\n",
                    "        \"n_total\": {},\n",
                    "        \"m_b_rows\": {},\n",
                    "        \"link_rows_added\": {},\n",
                    "        \"loop_checks_added\": {},\n",
                    "        \"max_hx_before\": {},\n",
                    "        \"max_hz_before\": {},\n",
                    "        \"max_hx_after\": {},\n",
                    "        \"max_hz_after\": {},\n",
                    "        \"max_bridge_x_weight\": {},\n",
                    "        \"max_bridge_z_weight\": {},\n",
                    "        \"max_loop_z_weight\": {},\n",
                    "        \"commutation_defects\": {},\n",
                    "        \"bridge_sum_exact_match\": {},\n",
                    "        \"k_after\": {},\n",
                    "        \"spectators_tested\": {},\n",
                    "        \"spectators_undisturbed\": {},\n",
                    "        \"merged_dual_valid\": {},\n",
                    "        \"distance_proven_lower\": {},\n",
                    "        \"distance_preserved\": {}\n",
                    "      }}"
                ),
                r.label,
                r.n_data,
                r.k_before,
                r.target_weight,
                r.layers_l,
                r.n_ancilla,
                r.n_total,
                r.m_b_rows,
                r.link_rows_added,
                r.loop_checks_added,
                r.max_hx_before,
                r.max_hz_before,
                r.max_hx_after,
                r.max_hz_after,
                r.max_bridge_x_weight,
                r.max_bridge_z_weight,
                r.max_loop_z_weight,
                r.commutation_defects,
                r.bridge_sum_exact_match,
                r.k_after,
                r.spectators_tested,
                r.spectators_undisturbed,
                r.merged_dual_valid,
                r.distance_proven_lower,
                r.distance_preserved
            )
        })
        .collect();

    let json = format!(
        concat!(
            "{{\n",
            "  \"total_elapsed_ms\": {},\n",
            "  \"exact_lde_synthesis\": {{\n",
            "    \"tested_words\": {},\n",
            "    \"recovered_exact\": {},\n",
            "    \"failures\": {},\n",
            "    \"max_input_lde\": {},\n",
            "    \"max_output_t3\": {},\n",
            "    \"avg_input_t3\": {:.4},\n",
            "    \"avg_output_t3\": {:.4},\n",
            "    \"total_strict_drops\": {},\n",
            "    \"total_steps\": {},\n",
            "    \"elapsed_ms\": {}\n",
            "  }},\n",
            "  \"approximate_su3_synthesis\": {{\n",
            "    \"elapsed_ms\": {},\n",
            "    \"rz_pi7_fit\": {{\"slope_c\": {:.4}, \"intercept_b\": {:.4}, \"r2\": {:.6}}},\n",
            "    \"cartan_rz_fit\": {{\"slope_c\": {:.4}, \"intercept_b\": {:.4}, \"r2\": {:.6}}},\n",
            "    \"arbitrary_su3_fit\": {{\"slope_c\": {:.4}, \"intercept_b\": {:.4}, \"r2\": {:.6}}},\n",
            "    \"sweep\": [\n{}\n    ]\n",
            "  }},\n",
            "  \"ckbb_davis_720_176_6_surgery\": {{\n",
            "    \"elapsed_ms\": {},\n",
            "    \"cases\": [\n{}\n    ]\n",
            "  }},\n",
            "  \"noncss_24_1_8_bridge_surgery\": {{\n",
            "    \"elapsed_ms\": {},\n",
            "    \"n_data\": {},\n",
            "    \"k_before\": {},\n",
            "    \"single_block_min_logical_wt\": {},\n",
            "    \"target_weight\": {},\n",
            "    \"layers_l\": {},\n",
            "    \"n_ancilla\": {},\n",
            "    \"n_total\": {},\n",
            "    \"max_orig_stab_weight_before\": {},\n",
            "    \"max_orig_stab_weight_after\": {},\n",
            "    \"max_orig_weight_delta\": {},\n",
            "    \"max_bridge_x_weight\": {},\n",
            "    \"max_bridge_z_weight\": {},\n",
            "    \"max_loop_z_weight\": {},\n",
            "    \"symplectic_defects\": {},\n",
            "    \"bridge_sum_exact_match\": {},\n",
            "    \"k_after\": {},\n",
            "    \"merged_dual_valid\": {}\n",
            "  }}\n",
            "}}\n"
        ),
        total_ms,
        n_exact_words,
        exact_recovered,
        exact_word_failures,
        max_in_lde,
        max_out_t,
        (total_in_t as f64) / (n_exact_words as f64),
        (total_out_t as f64) / (n_exact_words as f64),
        total_strict_drops,
        total_steps_sum,
        ms_1a,
        ms_1b,
        c_pi7,
        b_pi7,
        r2_pi7,
        c_cartan,
        b_cartan,
        r2_cartan,
        c_su3,
        b_su3,
        r2_su3,
        sweep_json.join(",\n"),
        ms_2a,
        davis_json.join(",\n"),
        ms_2b,
        noncss_rep.n_data,
        noncss_rep.k_before,
        noncss_rep.single_block_min_logical_wt,
        noncss_rep.target_weight,
        noncss_rep.layers_l,
        noncss_rep.n_ancilla,
        noncss_rep.n_total,
        noncss_rep.max_orig_stab_weight_before,
        noncss_rep.max_orig_stab_weight_after,
        noncss_rep.max_orig_weight_delta,
        noncss_rep.max_bridge_x_weight,
        noncss_rep.max_bridge_z_weight,
        noncss_rep.max_loop_z_weight,
        noncss_rep.symplectic_defects,
        noncss_rep.bridge_sum_exact_match,
        noncss_rep.k_after,
        noncss_rep.merged_dual_valid
    );

    let mut f = File::create(&out_path).expect("create results json");
    f.write_all(json.as_bytes()).expect("write results json");
    println!("Wrote {}", out_path.display());
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_chi_ramification_and_h3_unitarity() {
        assert_eq!(Ninth::CHI.mul(Ninth::THREE_DIV_CHI), Ninth::of_int(3));
        assert_eq!(Ninth::CHI.val_chi(), 1);
        assert_eq!(Ninth::of_int(3).val_chi(), 6);
        assert_eq!(Ninth::ONE.sub(Ninth::OMEGA).val_chi(), 3);
        assert_eq!(ZAlpha::MU.norm(), 3);
        assert_eq!(ZAlpha::MU.mul(ZAlpha::THREE_DIV_MU), ZAlpha { a: [3, 0, 0] });
        let h = Mat3::from_gate(GateSym::H);
        let hd = Mat3::from_gate(GateSym::Hd);
        assert_eq!(h.s, 3);
        assert_eq!(h.mul(hd), Mat3::identity());
        assert_eq!(hd.mul(h), Mat3::identity());
        // Verify H_3 T_3 H_3 has lde_chi == 4
        let hth = eval_word_i128(&[GateSym::H, GateSym::T, GateSym::H]);
        assert_eq!(hth.s, 4);
    }

    #[test]
    fn test_exact_lde_synthesis_roundtrip() {
        let layers = build_reduction_layers();
        let words: &[&[GateSym]] = &[
            &[GateSym::T],
            &[GateSym::H, GateSym::T, GateSym::H],
            &[GateSym::T, GateSym::H, GateSym::S, GateSym::T, GateSym::Hd, GateSym::Td],
            &[GateSym::H, GateSym::T, GateSym::S, GateSym::H, GateSym::Td, GateSym::Z, GateSym::H, GateSym::T],
        ];
        for &w in words {
            let m = eval_word_i128(w);
            let (rec, drops, _) = synthesize_exact_matrix_lde(m, &layers).expect("exact synth");
            assert!(eval_word_i128(&rec).same_projective(m));
            if m.s > 0 {
                assert!(drops >= 1);
            }
        }
    }

    #[test]
    fn test_norm_equation_solver_and_approx_rz() {
        let layers81 = build_reduction_layers_81();
        let w = synthesize_two_level_rz_12(std::f64::consts::PI / 7.0, 1e-3, &layers81)
            .expect("R_Z(pi/7) at 1e-3");
        let err = projective_dist_c3(
            eval_word_c3(&w),
            c3_diag(0.0, std::f64::consts::PI / 7.0, -std::f64::consts::PI / 7.0),
        );
        assert!(err < 1e-3, "err={} >= 1e-3", err);
        assert!(eval_word_big(&w).is_exact_unitary());
    }

    #[test]
    fn test_ckbb_davis_and_noncss_24_1_8() {
        let (n, hx, hz, seeds) = build_davis_z5_code();
        assert_eq!(n, 720);
        let (xl, zl) = extract_css_logical_basis(n, &hx, &hz, &seeds);
        assert_eq!(xl.len(), 176);
        let rep = run_css_ckbb_surgery("test_davis", n, &hx, &hz, &xl, &zl, &[0, 1], 6, 4);
        assert_eq!(rep.commutation_defects, 0);
        assert_eq!(rep.k_after, 175);
        assert_eq!(rep.spectators_undisturbed, 174);
        assert!(rep.max_hx_after <= 12);
        assert!(rep.max_hz_after <= 13);
        assert!(rep.distance_preserved);

        let nc = run_noncss_24_1_8_bridge_surgery(8);
        assert_eq!(nc.symplectic_defects, 0);
        assert_eq!(nc.k_after, 1);
        assert_eq!(nc.max_orig_weight_delta, 1);
        assert!(nc.bridge_sum_exact_match && nc.merged_dual_valid);
    }
}
