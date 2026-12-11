//! Exact arithmetic in `Z[zeta_9]` and its localization `Z[zeta_9][1/6]`,
//! where `zeta_9 = exp(2 pi i / 9)` satisfies `zeta_9^6 + zeta_9^3 + 1 = 0`.

use num_complex::Complex64;
use std::f64::consts::PI;

/// Exact element `sum_{k=0}^5 c[k] * zeta_9^k` in `Z[zeta_9]`.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct Z9(pub [i128; 6]);

impl Z9 {
    pub const ZERO: Self = Self([0; 6]);
    pub const ONE: Self = Self([1, 0, 0, 0, 0, 0]);
    pub const NEG_ONE: Self = Self([-1, 0, 0, 0, 0, 0]);
    pub const ZETA: Self = Self([0, 1, 0, 0, 0, 0]);
    pub const OMEGA: Self = Self([0, 0, 0, 1, 0, 0]);

    #[inline]
    pub const fn from_int(n: i128) -> Self {
        Self([n, 0, 0, 0, 0, 0])
    }

    /// Returns `zeta_9^k` reduced modulo `zeta_9^6 + zeta_9^3 + 1 = 0`.
    pub fn pow_zeta(k: i32) -> Self {
        let r = k.rem_euclid(9);
        match r {
            0 => Self([1, 0, 0, 0, 0, 0]),
            1 => Self([0, 1, 0, 0, 0, 0]),
            2 => Self([0, 0, 1, 0, 0, 0]),
            3 => Self([0, 0, 0, 1, 0, 0]),
            4 => Self([0, 0, 0, 0, 1, 0]),
            5 => Self([0, 0, 0, 0, 0, 1]),
            6 => Self([-1, 0, 0, -1, 0, 0]),
            7 => Self([0, -1, 0, 0, -1, 0]),
            8 => Self([0, 0, -1, 0, 0, -1]),
            _ => unreachable!(),
        }
    }

    #[inline]
    pub fn add(self, rhs: Self) -> Self {
        let mut out = [0i128; 6];
        for i in 0..6 {
            out[i] = self.0[i] + rhs.0[i];
        }
        Self(out)
    }

    #[inline]
    pub fn sub(self, rhs: Self) -> Self {
        let mut out = [0i128; 6];
        for i in 0..6 {
            out[i] = self.0[i] - rhs.0[i];
        }
        Self(out)
    }

    #[inline]
    pub fn neg(self) -> Self {
        let mut out = [0i128; 6];
        for i in 0..6 {
            out[i] = -self.0[i];
        }
        Self(out)
    }

    #[inline]
    pub fn scale(self, s: i128) -> Self {
        let mut out = [0i128; 6];
        for i in 0..6 {
            out[i] = self.0[i] * s;
        }
        Self(out)
    }

    pub fn mul(self, rhs: Self) -> Self {
        let mut raw = [0i128; 11];
        for i in 0..6 {
            if self.0[i] == 0 {
                continue;
            }
            for j in 0..6 {
                raw[i + j] += self.0[i] * rhs.0[j];
            }
        }
        for k in (6..11).rev() {
            let v = raw[k];
            if v != 0 {
                raw[k - 3] -= v;
                raw[k - 6] -= v;
                raw[k] = 0;
            }
        }
        Self([raw[0], raw[1], raw[2], raw[3], raw[4], raw[5]])
    }

    /// Complex conjugation `zeta_9^k -> zeta_9^{-k}`.
    pub fn conj(self) -> Self {
        let mut acc = Self::ZERO;
        for k in 0..6 {
            if self.0[k] != 0 {
                acc = acc.add(Self::pow_zeta(-(k as i32)).scale(self.0[k]));
            }
        }
        acc
    }

    pub fn to_c64(self) -> Complex64 {
        let mut re = 0.0;
        let mut im = 0.0;
        for k in 0..6 {
            if self.0[k] != 0 {
                let ang = 2.0 * PI * (k as f64) / 9.0;
                let c = self.0[k] as f64;
                re += c * ang.cos();
                im += c * ang.sin();
            }
        }
        Complex64::new(re, im)
    }
}

/// Exact element `num / (2^p2 * 3^p3)` in the localized cyclotomic ring `Z[zeta_9][1/6]`.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct Z9Loc {
    pub num: Z9,
    pub p2: u32,
    pub p3: u32,
}

impl Z9Loc {
    pub const ZERO: Self = Self { num: Z9::ZERO, p2: 0, p3: 0 };
    pub const ONE: Self = Self { num: Z9::ONE, p2: 0, p3: 0 };

    pub fn new(num: Z9, p2: u32, p3: u32) -> Self {
        Self { num, p2, p3 }.reduce()
    }

    pub fn reduce(mut self) -> Self {
        if self.num == Z9::ZERO {
            return Self::ZERO;
        }
        while self.p2 > 0 && self.num.0.iter().all(|&x| x % 2 == 0) {
            for x in &mut self.num.0 {
                *x /= 2;
            }
            self.p2 -= 1;
        }
        while self.p3 > 0 && self.num.0.iter().all(|&x| x % 3 == 0) {
            for x in &mut self.num.0 {
                *x /= 3;
            }
            self.p3 -= 1;
        }
        self
    }

    pub fn add(self, rhs: Self) -> Self {
        let p2 = self.p2.max(rhs.p2);
        let p3 = self.p3.max(rhs.p3);
        let s1 = 2i128.pow(p2 - self.p2) * 3i128.pow(p3 - self.p3);
        let s2 = 2i128.pow(p2 - rhs.p2) * 3i128.pow(p3 - rhs.p3);
        Self::new(self.num.scale(s1).add(rhs.num.scale(s2)), p2, p3)
    }

    pub fn sub(self, rhs: Self) -> Self {
        self.add(Self { num: rhs.num.neg(), p2: rhs.p2, p3: rhs.p3 })
    }

    pub fn mul(self, rhs: Self) -> Self {
        Self::new(self.num.mul(rhs.num), self.p2 + rhs.p2, self.p3 + rhs.p3)
    }

    pub fn conj(self) -> Self {
        Self { num: self.num.conj(), p2: self.p2, p3: self.p3 }
    }

    pub fn to_c64(self) -> Complex64 {
        let denom = 2.0f64.powi(self.p2 as i32) * 3.0f64.powi(self.p3 as i32);
        self.num.to_c64() / denom
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn z9_minimal_poly_and_unit_half_coin() {
        // zeta_9^6 + zeta_9^3 + 1 == 0
        let sum = Z9::pow_zeta(6).add(Z9::pow_zeta(3)).add(Z9::ONE);
        assert_eq!(sum, Z9::ZERO);
        // Half-coin D has diagonal (2 + omega)/2 and off-diagonal -omega/2, with |a|^2 + |b|^2 = 1.
        let a = Z9Loc::new(Z9::from_int(2).add(Z9::OMEGA), 1, 0);
        let b = Z9Loc::new(Z9::OMEGA.neg(), 1, 0);
        let norm_sq = a.mul(a.conj()).add(b.mul(b.conj()));
        assert_eq!(norm_sq, Z9Loc::ONE);
    }
}
