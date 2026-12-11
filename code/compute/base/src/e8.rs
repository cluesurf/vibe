//! Exact `E_8 = D_8 ∪ (D_8 + 1/2)` 240 roots and Conway-Sloane nearest-point decoder.

/// Returns all 240 shortest vectors (roots) of `E_8`, each of squared norm `2.0`.
/// Consists of `112` integer `D_8` roots `(±1, ±1, 0^6)` and `128` half-integer roots `(±1/2)^8` with even minus count.
pub fn e8_roots_240() -> Vec<[f64; 8]> {
    let mut roots = Vec::with_capacity(240);
    for i in 0..8 {
        for j in (i + 1)..8 {
            for &si in &[-1.0, 1.0] {
                for &sj in &[-1.0, 1.0] {
                    let mut v = [0.0f64; 8];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    for mask in 0u32..256 {
        if mask.count_ones() % 2 == 0 {
            let mut v = [0.0f64; 8];
            for d in 0..8 {
                v[d] = if (mask >> d) & 1 == 1 { -0.5 } else { 0.5 };
            }
            roots.push(v);
        }
    }
    roots
}

/// Exact nearest point in `D_8` (even coordinate sum in `Z^8`) via Conway-Sloane rounding.
pub fn nearest_d8(x: &[f64; 8]) -> [f64; 8] {
    let mut f = [0.0f64; 8];
    let mut parity = 0i32;
    let mut worst_idx = 0usize;
    let mut worst_err = -1.0f64;

    for i in 0..8 {
        let r = x[i].round();
        f[i] = r;
        parity ^= (r as i64 & 1) as i32;
        let err = (x[i] - r).abs();
        if err > worst_err {
            worst_err = err;
            worst_idx = i;
        }
    }
    if parity != 0 {
        if x[worst_idx] >= f[worst_idx] {
            f[worst_idx] += 1.0;
        } else {
            f[worst_idx] -= 1.0;
        }
    }
    f
}

/// Exact nearest point in `E_8 = D_8 ∪ (D_8 + 1/2)` via Conway-Sloane dual-coset decoder.
pub fn nearest_e8(x: &[f64; 8]) -> [f64; 8] {
    let c0 = nearest_d8(x);
    let mut shifted = [0.0f64; 8];
    for i in 0..8 {
        shifted[i] = x[i] - 0.5;
    }
    let mut c1 = nearest_d8(&shifted);
    for v in &mut c1 {
        *v += 0.5;
    }
    let mut d0 = 0.0;
    let mut d1 = 0.0;
    for i in 0..8 {
        let a = x[i] - c0[i];
        let b = x[i] - c1[i];
        d0 += a * a;
        d1 += b * b;
    }
    if d0 <= d1 { c0 } else { c1 }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn e8_roots_and_conway_sloane_idempotence() {
        let roots = e8_roots_240();
        assert_eq!(roots.len(), 240);
        for r in &roots {
            let n2: f64 = r.iter().map(|v| v * v).sum();
            assert!((n2 - 2.0).abs() < 1e-14);
            let q = nearest_e8(r);
            for i in 0..8 {
                assert!((q[i] - r[i]).abs() < 1e-14);
            }
        }
    }
}
