//! Exact `D_4` root system (24 roots, 12 positive roots, self-duality matrix).

/// Returns the 24 integer root vectors of `D_4` (`±e_i ± e_j`, `i < j`), all with squared norm `2`.
pub fn d4_roots_24() -> Vec<[i32; 4]> {
    let mut roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1, 1] {
                for &sj in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    roots
}

/// Returns the 12 canonical positive roots of `D_4` (first nonzero entry `+1`).
pub fn d4_pos_roots_12() -> Vec<[i32; 4]> {
    let mut roots = Vec::with_capacity(12);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &sj in &[-1, 1] {
                let mut v = [0i32; 4];
                v[i] = 1;
                v[j] = sj;
                roots.push(v);
            }
        }
    }
    roots
}

/// Exact integer dot product in `Z^4`.
#[inline]
pub fn dot4_i32(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

/// Canonical `SO(4)` self-duality orthogonal matrix `Q = (1 / sqrt(2)) * M` mapping `D_4` to `D_4^*`.
pub fn d4_self_dual_matrix() -> [[f64; 4]; 4] {
    let s = std::f64::consts::FRAC_1_SQRT_2;
    [
        [s, s, 0.0, 0.0],
        [s, -s, 0.0, 0.0],
        [0.0, 0.0, s, s],
        [0.0, 0.0, s, -s],
    ]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn d4_root_counts_and_norms() {
        let r24 = d4_roots_24();
        let r12 = d4_pos_roots_12();
        assert_eq!(r24.len(), 24);
        assert_eq!(r12.len(), 12);
        for v in &r24 {
            assert_eq!(dot4_i32(*v, *v), 2);
            assert_eq!((v[0] + v[1] + v[2] + v[3]).rem_euclid(2), 0);
        }
        // Self-dual matrix Q satisfies Q^T Q = I and det(Q) = +1.
        let q = d4_self_dual_matrix();
        for i in 0..4 {
            for j in 0..4 {
                let mut s = 0.0;
                for k in 0..4 {
                    s += q[k][i] * q[k][j];
                }
                let target = if i == j { 1.0 } else { 0.0 };
                assert!((s - target).abs() < 1e-14);
            }
        }
    }
}
