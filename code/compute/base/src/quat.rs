//! `SU(2)` unit quaternions and the 24-element Hurwitz binary tetrahedral group `2T = SL(2, 3)`.

use num_complex::Complex64;

/// Unit quaternion `w + x i + y j + z k` representing an element of `SU(2)`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Quat {
    pub w: f64,
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

impl Quat {
    #[inline]
    pub const fn new(w: f64, x: f64, y: f64, z: f64) -> Self {
        Self { w, x, y, z }
    }

    #[inline]
    pub const fn identity() -> Self {
        Self::new(1.0, 0.0, 0.0, 0.0)
    }

    #[inline]
    pub fn mul(self, rhs: Self) -> Self {
        Self {
            w: self.w * rhs.w - self.x * rhs.x - self.y * rhs.y - self.z * rhs.z,
            x: self.w * rhs.x + self.x * rhs.w + self.y * rhs.z - self.z * rhs.y,
            y: self.w * rhs.y - self.x * rhs.z + self.y * rhs.w + self.z * rhs.x,
            z: self.w * rhs.z + self.x * rhs.y - self.y * rhs.x + self.z * rhs.w,
        }
    }

    #[inline]
    pub fn conj(self) -> Self {
        Self::new(self.w, -self.x, -self.y, -self.z)
    }

    #[inline]
    pub fn neg(self) -> Self {
        Self::new(-self.w, -self.x, -self.y, -self.z)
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
        if n == 0.0 {
            Self::identity()
        } else {
            Self::new(self.w / n, self.x / n, self.y / n, self.z / n)
        }
    }

    /// Faithful 2D spinor representation `rho_2 : SU(2) -> U(2)` with `rho_2(-1) = -I_2`.
    #[inline]
    pub fn to_su2(self) -> [[Complex64; 2]; 2] {
        [
            [Complex64::new(self.w, self.z), Complex64::new(self.x, self.y)],
            [Complex64::new(-self.x, self.y), Complex64::new(self.w, -self.z)],
        ]
    }

    /// Adjoint 3D rotation representation `rho_3 : SU(2) -> SO(3)` with `rho_3(-q) = rho_3(+q)`.
    #[inline]
    pub fn to_so3(self) -> [[f64; 3]; 3] {
        let (w, x, y, z) = (self.w, self.x, self.y, self.z);
        [
            [1.0 - 2.0 * (y * y + z * z), 2.0 * (x * y - w * z), 2.0 * (x * z + w * y)],
            [2.0 * (x * y + w * z), 1.0 - 2.0 * (x * x + z * z), 2.0 * (y * z - w * x)],
            [2.0 * (x * z - w * y), 2.0 * (y * z + w * x), 1.0 - 2.0 * (x * x + y * y)],
        ]
    }
}

/// Returns the 24 Hurwitz unit quaternions forming the binary tetrahedral group `2T = SL(2, 3)`.
/// First 8 are `±1, ±i, ±j, ±k`, followed by the 16 half-integer units `(±1 ± i ± j ± k) / 2`.
pub fn hurwitz_2t_24() -> Vec<Quat> {
    let mut out = Vec::with_capacity(24);
    for &s in &[1.0, -1.0] {
        out.push(Quat::new(s, 0.0, 0.0, 0.0));
        out.push(Quat::new(0.0, s, 0.0, 0.0));
        out.push(Quat::new(0.0, 0.0, s, 0.0));
        out.push(Quat::new(0.0, 0.0, 0.0, s));
    }
    for &sw in &[-0.5, 0.5] {
        for &sx in &[-0.5, 0.5] {
            for &sy in &[-0.5, 0.5] {
                for &sz in &[-0.5, 0.5] {
                    out.push(Quat::new(sw, sx, sy, sz));
                }
            }
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hurwitz_2t_closure_and_spinor_720() {
        let g24 = hurwitz_2t_24();
        assert_eq!(g24.len(), 24);
        // Check closure of all 24 x 24 = 576 products.
        for &a in &g24 {
            assert!((a.norm_sq() - 1.0).abs() < 1e-14);
            for &b in &g24 {
                let p = a.mul(b);
                let found = g24.iter().any(|&c| {
                    (c.w - p.w).abs() < 1e-12
                        && (c.x - p.x).abs() < 1e-12
                        && (c.y - p.y).abs() < 1e-12
                        && (c.z - p.z).abs() < 1e-12
                });
                assert!(found, "2T product not closed: {:?}", p);
            }
        }
        // Check g = (1+i+j+k)/2 has g^3 = -1 and g^6 = +1.
        let g = Quat::new(0.5, 0.5, 0.5, 0.5);
        let g3 = g.mul(g).mul(g);
        assert!((g3.w + 1.0).abs() < 1e-14 && g3.x.abs() < 1e-14);
        let g6 = g3.mul(g3);
        assert!((g6.w - 1.0).abs() < 1e-14 && g6.x.abs() < 1e-14);
        // Check commutator j^-1 i^-1 j i = -1.
        let qi = Quat::new(0.0, 1.0, 0.0, 0.0);
        let qj = Quat::new(0.0, 0.0, 1.0, 0.0);
        let comm = qj.conj().mul(qi.conj()).mul(qj).mul(qi);
        assert!((comm.w + 1.0).abs() < 1e-14);
        // Check rho_2(-1) = -I_2 while rho_3(-1) = +I_3.
        let neg_one = Quat::new(-1.0, 0.0, 0.0, 0.0);
        let r2 = neg_one.to_su2();
        assert!((r2[0][0] + Complex64::new(1.0, 0.0)).norm() < 1e-14);
        let r3 = neg_one.to_so3();
        assert!((r3[0][0] - 1.0).abs() < 1e-14 && (r3[1][1] - 1.0).abs() < 1e-14);
    }
}
