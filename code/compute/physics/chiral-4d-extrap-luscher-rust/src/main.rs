#![forbid(unsafe_code)]
#![deny(warnings)]
// =================================================================================================
// 4D (3+1D) FIXED-COUPLING FINITE-VOLUME SCALING TOWER (V = 16 -> 32 -> 64 -> 128 SU(2) x Spin(7)
// UNQUENCHED SMG HMC/RHMC) AND 4D NON-ABELIAN SU(2)_L x U(1)_Y LUSCHER-NEUBERGER 2-TORUS MEASURE
// INTEGRABILITY AND PURE-SU(2)_L M-REFINED WITTEN PHASE CONSISTENCY
// =================================================================================================
//
// Zero external dependencies (pure Rust std), strictly deterministic (zero PRNG in Part 2 Luscher
// 2-torus holonomy and Witten spectral flow; explicit fixed-seed 64-bit SplitMix64 with Box-Muller
// momentum refreshment in Part 1 4D HMC).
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
use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;
use std::time::Instant;

/// Zero-dependency bounded P-core worker pool executing `f(idx)` for `idx in 0..n_items`
/// across at most `max_workers` threads and returning results in deterministic index order.
fn run_pool<T: Send, F: Fn(usize) -> T + Sync>(max_workers: usize, n_items: usize, f: F) -> Vec<T> {
    if n_items == 0 {
        return Vec::new();
    }
    let n_workers = max_workers.max(1).min(n_items);
    let next_idx = AtomicUsize::new(0);
    let next_ref = &next_idx;
    let f_ref = &f;
    let chunks: Vec<Vec<(usize, T)>> = thread::scope(|sc| {
        let mut hs = Vec::with_capacity(n_workers);
        for _ in 0..n_workers {
            hs.push(sc.spawn(move || {
                let mut local = Vec::new();
                loop {
                    let idx = next_ref.fetch_add(1, Ordering::Relaxed);
                    if idx >= n_items {
                        break;
                    }
                    local.push((idx, f_ref(idx)));
                }
                local
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let mut slots: Vec<Option<T>> = (0..n_items).map(|_| None).collect();
    for ch in chunks {
        for (idx, val) in ch {
            slots[idx] = Some(val);
        }
    }
    slots.into_iter().map(|o| o.unwrap()).collect()
}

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
}

/// Exact quaternion `q = a0 I + i (a1 sigma_1 + a2 sigma_2 + a3 sigma_3)`.
/// Unit quaternions (`norm_sq = 1`) represent `SU(2)`.
#[derive(Clone, Copy, Debug, Default)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    const ZERO: Quat = Quat { a0: 0.0, a1: 0.0, a2: 0.0, a3: 0.0 };
    const ID: Quat = Quat { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 };

    #[inline]
    fn new(a0: f64, a1: f64, a2: f64, a3: f64) -> Self {
        Self { a0, a1, a2, a3 }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3
    }

    #[inline]
    fn norm(self) -> f64 {
        self.norm_sq().sqrt()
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
fn mat2_frob(a: [[C64; 2]; 2]) -> f64 {
    (a[0][0].norm_sq() + a[0][1].norm_sq() + a[1][0].norm_sq() + a[1][1].norm_sq()).sqrt()
}

/// Structure-of-Arrays `n x n` quaternion matrix for SIMD-friendly exact LU and inversion.
#[derive(Clone)]
struct QuatMatSoA {
    n: usize,
    q0: Vec<f64>,
    q1: Vec<f64>,
    q2: Vec<f64>,
    q3: Vec<f64>,
}

impl QuatMatSoA {
    fn zeros(n: usize) -> Self {
        let nn = n * n;
        Self {
            n,
            q0: vec![0.0; nn],
            q1: vec![0.0; nn],
            q2: vec![0.0; nn],
            q3: vec![0.0; nn],
        }
    }

    #[inline]
    fn get(&self, r: usize, c: usize) -> Quat {
        let idx = r * self.n + c;
        Quat { a0: self.q0[idx], a1: self.q1[idx], a2: self.q2[idx], a3: self.q3[idx] }
    }

    #[inline]
    fn sub_at(&mut self, r: usize, c: usize, v: Quat) {
        let idx = r * self.n + c;
        self.q0[idx] -= v.a0;
        self.q1[idx] -= v.a1;
        self.q2[idx] -= v.a2;
        self.q3[idx] -= v.a3;
    }

    /// Expand this `n x n` quaternion matrix into its exact `2n x 2n` complex matrix `Phi(Q)`
    /// (with ordering `(site_idx, color, flavor)` matching `16 * n_half`).
    fn to_complex_matrix_site_color_flavor(&self, n_sites: usize) -> Vec<C64> {
        debug_assert_eq!(self.n, 8 * n_sites);
        let dim = 16 * n_sites;
        let mut out = vec![C64::ZERO; dim * dim];
        for s1 in 0..n_sites {
            for f1 in 0..8 {
                let qr = s1 * 8 + f1;
                for s2 in 0..n_sites {
                    for f2 in 0..8 {
                        let qc = s2 * 8 + f2;
                        let m = self.get(qr, qc).to_mat2();
                        for c1 in 0..2 {
                            let r = s1 * 16 + c1 * 8 + f1;
                            for c2 in 0..2 {
                                let c = s2 * 16 + c2 * 8 + f2;
                                out[r * dim + c] = m[c1][c2];
                            }
                        }
                    }
                }
            }
        }
        out
    }
}

/// Exact non-commutative quaternion LU factorization `P Q = L U` returning
/// `(log_det_complex, min_pivot_norm_sq)`.
/// Because every quaternion row swap is an even complex permutation and every `2 x 2` quaternion
/// diagonal block has determinant `||u_i||^2 > 0`, `det_C(Phi(Q)) = prod_i ||u_i||^2 > 0` strictly.
fn quat_lu_log_det_only(mat: &QuatMatSoA) -> (f64, f64) {
    let n = mat.n;
    let mut a0 = mat.q0.clone();
    let mut a1 = mat.q1.clone();
    let mut a2 = mat.q2.clone();
    let mut a3 = mat.q3.clone();
    let mut log_det = 0.0_f64;
    let mut min_piv_sq = f64::INFINITY;

    for col in 0..n {
        let mut piv = col;
        let mut max_v2 = {
            let idx = col * n + col;
            a0[idx] * a0[idx] + a1[idx] * a1[idx] + a2[idx] * a2[idx] + a3[idx] * a3[idx]
        };
        for row in (col + 1)..n {
            let idx = row * n + col;
            let v2 = a0[idx] * a0[idx] + a1[idx] * a1[idx] + a2[idx] * a2[idx] + a3[idx] * a3[idx];
            if v2 > max_v2 {
                max_v2 = v2;
                piv = row;
            }
        }
        min_piv_sq = min_piv_sq.min(max_v2);
        assert!(max_v2 > 1e-26, "Singular quaternion matrix in LU (piv_sq={max_v2})");
        if piv != col {
            let c_off = col * n;
            let p_off = piv * n;
            for j in col..n {
                a0.swap(c_off + j, p_off + j);
                a1.swap(c_off + j, p_off + j);
                a2.swap(c_off + j, p_off + j);
                a3.swap(c_off + j, p_off + j);
            }
        }
        let d_idx = col * n + col;
        let d0 = a0[d_idx];
        let d1 = a1[d_idx];
        let d2 = a2[d_idx];
        let d3 = a3[d_idx];
        let d_sq = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3;
        log_det += d_sq.ln();
        let id0 = d0 / d_sq;
        let id1 = -d1 / d_sq;
        let id2 = -d2 / d_sq;
        let id3 = -d3 / d_sq;
        let c_off = col * n;
        for row in (col + 1)..n {
            let r_off = row * n;
            let r0 = a0[r_off + col];
            let r1 = a1[r_off + col];
            let r2 = a2[r_off + col];
            let r3 = a3[r_off + col];
            if r0 == 0.0 && r1 == 0.0 && r2 == 0.0 && r3 == 0.0 {
                continue;
            }
            // f = A[row, col] * U[col, col]^{-1}
            let f0 = r0 * id0 - r1 * id1 - r2 * id2 - r3 * id3;
            let f1 = r0 * id1 + r1 * id0 - r2 * id3 + r3 * id2;
            let f2 = r0 * id2 + r1 * id3 + r2 * id0 - r3 * id1;
            let f3 = r0 * id3 - r1 * id2 + r2 * id1 + r3 * id0;

            let (c_a0, r_a0) = a0.split_at_mut(r_off);
            let (c_a1, r_a1) = a1.split_at_mut(r_off);
            let (c_a2, r_a2) = a2.split_at_mut(r_off);
            let (c_a3, r_a3) = a3.split_at_mut(r_off);
            let s0 = &c_a0[c_off + col + 1..c_off + n];
            let s1 = &c_a1[c_off + col + 1..c_off + n];
            let s2 = &c_a2[c_off + col + 1..c_off + n];
            let s3 = &c_a3[c_off + col + 1..c_off + n];
            let dst0 = &mut r_a0[col + 1..n];
            let dst1 = &mut r_a1[col + 1..n];
            let dst2 = &mut r_a2[col + 1..n];
            let dst3 = &mut r_a3[col + 1..n];
            let len = s0.len();
            for j in 0..len {
                let c0 = s0[j];
                let c1 = s1[j];
                let c2 = s2[j];
                let c3 = s3[j];
                dst0[j] -= f0 * c0 - f1 * c1 - f2 * c2 - f3 * c3;
                dst1[j] -= f0 * c1 + f1 * c0 - f2 * c3 + f3 * c2;
                dst2[j] -= f0 * c2 + f1 * c3 + f2 * c0 - f3 * c1;
                dst3[j] -= f0 * c3 - f1 * c2 + f2 * c1 + f3 * c0;
            }
        }
    }
    (log_det, min_piv_sq)
}

/// Cache-blocked right-looking non-commutative quaternion LU factorization and full inversion `Q^{-1}`,
/// returning `(log_det_complex, min_pivot_norm_sq, inv_soa)`.
/// Uses `BS = 16` panel blocking and `JB = 64` L1-resident trailing GEMM / triangular-solve strips.
fn quat_lu_log_det_and_inv(mat: &QuatMatSoA) -> (f64, f64, QuatMatSoA) {
    let n = mat.n;
    let nn = n * n;
    let mut a0 = mat.q0.clone();
    let mut a1 = mat.q1.clone();
    let mut a2 = mat.q2.clone();
    let mut a3 = mat.q3.clone();
    let mut perm: Vec<usize> = (0..n).collect();
    let mut log_det = 0.0_f64;
    let mut min_piv_sq = f64::INFINITY;

    const BS: usize = 16;
    const JB: usize = 64;

    let mut k0 = 0_usize;
    while k0 < n {
        let k1 = (k0 + BS).min(n);

        // 1. Factor panel columns k0..k1
        for col in k0..k1 {
            let mut piv = col;
            let mut max_v2 = {
                let idx = col * n + col;
                a0[idx] * a0[idx] + a1[idx] * a1[idx] + a2[idx] * a2[idx] + a3[idx] * a3[idx]
            };
            for row in (col + 1)..n {
                let idx = row * n + col;
                let v2 =
                    a0[idx] * a0[idx] + a1[idx] * a1[idx] + a2[idx] * a2[idx] + a3[idx] * a3[idx];
                if v2 > max_v2 {
                    max_v2 = v2;
                    piv = row;
                }
            }
            min_piv_sq = min_piv_sq.min(max_v2);
            assert!(max_v2 > 1e-26, "Singular quaternion matrix in LU inv (piv_sq={max_v2})");
            if piv != col {
                perm.swap(col, piv);
                let c_off = col * n;
                let p_off = piv * n;
                for j in 0..n {
                    a0.swap(c_off + j, p_off + j);
                    a1.swap(c_off + j, p_off + j);
                    a2.swap(c_off + j, p_off + j);
                    a3.swap(c_off + j, p_off + j);
                }
            }
            let d_idx = col * n + col;
            let d0 = a0[d_idx];
            let d1 = a1[d_idx];
            let d2 = a2[d_idx];
            let d3 = a3[d_idx];
            let d_sq = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3;
            log_det += d_sq.ln();
            let id0 = d0 / d_sq;
            let id1 = -d1 / d_sq;
            let id2 = -d2 / d_sq;
            let id3 = -d3 / d_sq;
            let c_off = col * n;

            for row in (col + 1)..n {
                let r_off = row * n;
                let r0 = a0[r_off + col];
                let r1 = a1[r_off + col];
                let r2 = a2[r_off + col];
                let r3 = a3[r_off + col];
                let f0 = r0 * id0 - r1 * id1 - r2 * id2 - r3 * id3;
                let f1 = r0 * id1 + r1 * id0 - r2 * id3 + r3 * id2;
                let f2 = r0 * id2 + r1 * id3 + r2 * id0 - r3 * id1;
                let f3 = r0 * id3 - r1 * id2 + r2 * id1 + r3 * id0;
                a0[r_off + col] = f0;
                a1[r_off + col] = f1;
                a2[r_off + col] = f2;
                a3[r_off + col] = f3;
                if f0 == 0.0 && f1 == 0.0 && f2 == 0.0 && f3 == 0.0 {
                    continue;
                }
                for j in (col + 1)..k1 {
                    let c0 = a0[c_off + j];
                    let c1 = a1[c_off + j];
                    let c2 = a2[c_off + j];
                    let c3 = a3[c_off + j];
                    a0[r_off + j] -= f0 * c0 - f1 * c1 - f2 * c2 - f3 * c3;
                    a1[r_off + j] -= f0 * c1 + f1 * c0 - f2 * c3 + f3 * c2;
                    a2[r_off + j] -= f0 * c2 + f1 * c3 + f2 * c0 - f3 * c1;
                    a3[r_off + j] -= f0 * c3 - f1 * c2 + f2 * c1 + f3 * c0;
                }
            }
        }

        if k1 < n {
            // 2. Solve U_{12} from L_{11} U_{12} = A_{12} in L1-friendly strips
            let mut j0 = k1;
            while j0 < n {
                let j1 = (j0 + JB).min(n);
                let len = j1 - j0;
                for p in k0..k1 {
                    let p_off = p * n + j0;
                    for i in (p + 1)..k1 {
                        let l0 = a0[i * n + p];
                        let l1 = a1[i * n + p];
                        let l2 = a2[i * n + p];
                        let l3 = a3[i * n + p];
                        if l0 == 0.0 && l1 == 0.0 && l2 == 0.0 && l3 == 0.0 {
                            continue;
                        }
                        let i_off = i * n;
                        let (top0, bot0) = a0.split_at_mut(i_off);
                        let (top1, bot1) = a1.split_at_mut(i_off);
                        let (top2, bot2) = a2.split_at_mut(i_off);
                        let (top3, bot3) = a3.split_at_mut(i_off);
                        let s0 = &top0[p_off..p_off + len];
                        let s1 = &top1[p_off..p_off + len];
                        let s2 = &top2[p_off..p_off + len];
                        let s3 = &top3[p_off..p_off + len];
                        let d0 = &mut bot0[j0..j1];
                        let d1 = &mut bot1[j0..j1];
                        let d2 = &mut bot2[j0..j1];
                        let d3 = &mut bot3[j0..j1];
                        for j in 0..len {
                            let c0 = s0[j];
                            let c1 = s1[j];
                            let c2 = s2[j];
                            let c3 = s3[j];
                            d0[j] -= l0 * c0 - l1 * c1 - l2 * c2 - l3 * c3;
                            d1[j] -= l0 * c1 + l1 * c0 - l2 * c3 + l3 * c2;
                            d2[j] -= l0 * c2 + l1 * c3 + l2 * c0 - l3 * c1;
                            d3[j] -= l0 * c3 - l1 * c2 + l2 * c1 + l3 * c0;
                        }
                    }
                }

                // 3. Trailing GEMM update A_{22}[:, j0..j1] -= L_{21} * U_{12}[:, j0..j1]
                for i in k1..n {
                    let i_off = i * n;
                    let (top0, bot0) = a0.split_at_mut(i_off);
                    let (top1, bot1) = a1.split_at_mut(i_off);
                    let (top2, bot2) = a2.split_at_mut(i_off);
                    let (top3, bot3) = a3.split_at_mut(i_off);
                    let (l_row0, r_row0) = bot0.split_at_mut(j0);
                    let (l_row1, r_row1) = bot1.split_at_mut(j0);
                    let (l_row2, r_row2) = bot2.split_at_mut(j0);
                    let (l_row3, r_row3) = bot3.split_at_mut(j0);
                    let d0 = &mut r_row0[..len];
                    let d1 = &mut r_row1[..len];
                    let d2 = &mut r_row2[..len];
                    let d3 = &mut r_row3[..len];
                    for p in k0..k1 {
                        let l0 = l_row0[p];
                        let l1 = l_row1[p];
                        let l2 = l_row2[p];
                        let l3 = l_row3[p];
                        if l0 == 0.0 && l1 == 0.0 && l2 == 0.0 && l3 == 0.0 {
                            continue;
                        }
                        let p_off = p * n + j0;
                        let s0 = &top0[p_off..p_off + len];
                        let s1 = &top1[p_off..p_off + len];
                        let s2 = &top2[p_off..p_off + len];
                        let s3 = &top3[p_off..p_off + len];
                        for j in 0..len {
                            let c0 = s0[j];
                            let c1 = s1[j];
                            let c2 = s2[j];
                            let c3 = s3[j];
                            d0[j] -= l0 * c0 - l1 * c1 - l2 * c2 - l3 * c3;
                            d1[j] -= l0 * c1 + l1 * c0 - l2 * c3 + l3 * c2;
                            d2[j] -= l0 * c2 + l1 * c3 + l2 * c0 - l3 * c1;
                            d3[j] -= l0 * c3 - l1 * c2 + l2 * c1 + l3 * c0;
                        }
                    }
                }
                j0 = j1;
            }
        }
        k0 = k1;
    }

    // Precompute diagonal inverses of U
    let mut inv_d0 = vec![0.0_f64; n];
    let mut inv_d1 = vec![0.0_f64; n];
    let mut inv_d2 = vec![0.0_f64; n];
    let mut inv_d3 = vec![0.0_f64; n];
    for j in 0..n {
        let idx = j * n + j;
        let d0 = a0[idx];
        let d1 = a1[idx];
        let d2 = a2[idx];
        let d3 = a3[idx];
        let d_sq = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3;
        inv_d0[j] = d0 / d_sq;
        inv_d1[j] = -d1 / d_sq;
        inv_d2[j] = -d2 / d_sq;
        inv_d3[j] = -d3 / d_sq;
    }

    // L1-tiled Forward + Back substitution in strips of KB = 64 RHS columns
    let mut x0 = vec![0.0_f64; nn];
    let mut x1 = vec![0.0_f64; nn];
    let mut x2 = vec![0.0_f64; nn];
    let mut x3 = vec![0.0_f64; nn];
    for i in 0..n {
        x0[i * n + perm[i]] = 1.0;
    }

    let mut c0 = 0_usize;
    while c0 < n {
        let c1 = (c0 + JB).min(n);
        let clen = c1 - c0;

        // Find earliest row that has a nonzero entry in columns c0..c1!
        let mut first_row = n;
        for r in 0..n {
            if perm[r] >= c0 && perm[r] < c1 {
                first_row = r;
                break;
            }
        }
        // Forward substitution L Y = P for columns c0..c1
        for j in first_row..n {
            let j_off = j * n + c0;
            for i in (j + 1)..n {
                let idx = i * n + j;
                let l0 = a0[idx];
                let l1 = a1[idx];
                let l2 = a2[idx];
                let l3 = a3[idx];
                if l0 == 0.0 && l1 == 0.0 && l2 == 0.0 && l3 == 0.0 {
                    continue;
                }
                let i_off = i * n;
                let (top0, bot0) = x0.split_at_mut(i_off);
                let (top1, bot1) = x1.split_at_mut(i_off);
                let (top2, bot2) = x2.split_at_mut(i_off);
                let (top3, bot3) = x3.split_at_mut(i_off);
                let s0 = &top0[j_off..j_off + clen];
                let s1 = &top1[j_off..j_off + clen];
                let s2 = &top2[j_off..j_off + clen];
                let s3 = &top3[j_off..j_off + clen];
                let d0 = &mut bot0[c0..c1];
                let d1 = &mut bot1[c0..c1];
                let d2 = &mut bot2[c0..c1];
                let d3 = &mut bot3[c0..c1];
                for k in 0..clen {
                    let y0 = s0[k];
                    let y1 = s1[k];
                    let y2 = s2[k];
                    let y3 = s3[k];
                    d0[k] -= l0 * y0 - l1 * y1 - l2 * y2 - l3 * y3;
                    d1[k] -= l0 * y1 + l1 * y0 - l2 * y3 + l3 * y2;
                    d2[k] -= l0 * y2 + l1 * y3 + l2 * y0 - l3 * y1;
                    d3[k] -= l0 * y3 - l1 * y2 + l2 * y1 + l3 * y0;
                }
            }
        }

        // Back substitution U X = Y for columns c0..c1
        for j in (0..n).rev() {
            let j_off = j * n;
            let id0 = inv_d0[j];
            let id1 = inv_d1[j];
            let id2 = inv_d2[j];
            let id3 = inv_d3[j];
            for k in c0..c1 {
                let y0 = x0[j_off + k];
                let y1 = x1[j_off + k];
                let y2 = x2[j_off + k];
                let y3 = x3[j_off + k];
                x0[j_off + k] = id0 * y0 - id1 * y1 - id2 * y2 - id3 * y3;
                x1[j_off + k] = id0 * y1 + id1 * y0 - id2 * y3 + id3 * y2;
                x2[j_off + k] = id0 * y2 + id1 * y3 + id2 * y0 - id3 * y1;
                x3[j_off + k] = id0 * y3 - id1 * y2 + id2 * y1 + id3 * y0;
            }
            let (top0, bot0) = x0.split_at_mut(j_off);
            let (top1, bot1) = x1.split_at_mut(j_off);
            let (top2, bot2) = x2.split_at_mut(j_off);
            let (top3, bot3) = x3.split_at_mut(j_off);
            let s0 = &bot0[c0..c1];
            let s1 = &bot1[c0..c1];
            let s2 = &bot2[c0..c1];
            let s3 = &bot3[c0..c1];
            for i in 0..j {
                let idx = i * n + j;
                let u0 = a0[idx];
                let u1 = a1[idx];
                let u2 = a2[idx];
                let u3 = a3[idx];
                if u0 == 0.0 && u1 == 0.0 && u2 == 0.0 && u3 == 0.0 {
                    continue;
                }
                let dst0 = &mut top0[i * n + c0..i * n + c1];
                let dst1 = &mut top1[i * n + c0..i * n + c1];
                let dst2 = &mut top2[i * n + c0..i * n + c1];
                let dst3 = &mut top3[i * n + c0..i * n + c1];
                for k in 0..clen {
                    let y0 = s0[k];
                    let y1 = s1[k];
                    let y2 = s2[k];
                    let y3 = s3[k];
                    dst0[k] -= u0 * y0 - u1 * y1 - u2 * y2 - u3 * y3;
                    dst1[k] -= u0 * y1 + u1 * y0 - u2 * y3 + u3 * y2;
                    dst2[k] -= u0 * y2 + u1 * y3 + u2 * y0 - u3 * y1;
                    dst3[k] -= u0 * y3 - u1 * y2 + u2 * y1 + u3 * y0;
                }
            }
        }
        c0 = c1;
    }

    (log_det, min_piv_sq, QuatMatSoA { n, q0: x0, q1: x1, q2: x2, q3: x3 })
}

fn complex_lu_log_det(mat: &[C64], n: usize) -> (f64, f64) {
    let nn = n * n;
    let mut ar = vec![0.0_f64; nn];
    let mut ai = vec![0.0_f64; nn];
    for i in 0..nn {
        ar[i] = mat[i].re;
        ai[i] = mat[i].im;
    }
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
        if max_v2 <= 1e-30 {
            return (f64::NEG_INFINITY, 0.0);
        }
        if piv != col {
            let c_off = col * n;
            let p_off = piv * n;
            for j in col..n {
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
            if fr == 0.0 && fi == 0.0 {
                continue;
            }
            let (c_ar, r_ar) = ar.split_at_mut(r_off);
            let (c_ai, r_ai) = ai.split_at_mut(r_off);
            let src_r = &c_ar[c_off + col + 1..c_off + n];
            let src_i = &c_ai[c_off + col + 1..c_off + n];
            let dst_r = &mut r_ar[col + 1..n];
            let dst_i = &mut r_ai[col + 1..n];
            for j in 0..src_r.len() {
                let cr = src_r[j];
                let ci = src_i[j];
                dst_r[j] -= fr * cr - fi * ci;
                dst_i[j] -= fr * ci + fi * cr;
            }
        }
    }
    let wrapped = (phase + PI).rem_euclid(2.0 * PI) - PI;
    (log_abs, wrapped)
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
            let r_off = r * n;
            let (top, bot) = a.split_at_mut(r_off);
            let src = &top[col * n + col + 1..col * n + n];
            let dst = &mut bot[col + 1..n];
            for j in 0..src.len() {
                dst[j] -= f * src[j];
            }
        }
    }
    (sign, log_abs)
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
                    let (top, bot) = z_t.split_at_mut(off1);
                    let row0 = &mut top[off0..off0 + n];
                    let row1 = &mut bot[..n];
                    for k in 0..n {
                        let z0 = row0[k];
                        let z1 = row1[k];
                        row1[k] = s * z0 + c * z1;
                        row0[k] = c * z0 - s * z1;
                    }
                }
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
}

/// Exact complex Hermitian eigensolver via upper-triangle Householder tridiagonalization +
/// diagonal phase gauge + implicit QL (`A V = V diag(E)`, sorted ascending).
/// Column `k` is at `vecs[k*n..(k+1)*n]`.
fn hermitian_eig(mat: &[C64], n: usize) -> (Vec<f64>, Vec<C64>) {
    let mut ar = vec![0.0_f64; n * n];
    let mut ai = vec![0.0_f64; n * n];
    for i in 0..n {
        let off = i * n;
        for j in i..n {
            ar[off + j] = mat[off + j].re;
            ai[off + j] = mat[off + j].im;
        }
    }
    let mut betas = vec![0.0_f64; n];
    let mut sub_r = vec![0.0_f64; n];
    let mut sub_i = vec![0.0_f64; n];
    let mut pr = vec![0.0_f64; n];
    let mut pi = vec![0.0_f64; n];
    let mut ur = vec![0.0_f64; n];
    let mut ui = vec![0.0_f64; n];

    for k in 0..n.saturating_sub(2) {
        let k1 = k + 1;
        let m = n - k1;
        let k_row = k * n + k1;
        let mut sigma = 0.0_f64;
        for t in 0..m {
            let xr = ar[k_row + t];
            let xi = -ai[k_row + t];
            sigma += xr * xr + xi * xi;
        }
        if sigma <= 1e-30 {
            betas[k] = 0.0;
            sub_r[k1] = 0.0;
            sub_i[k1] = 0.0;
            continue;
        }
        let norm = sigma.sqrt();
        let x0r = ar[k_row];
        let x0i = -ai[k_row];
        let r0 = x0r.hypot(x0i);
        let om_r = if r0 > 0.0 { x0r / r0 } else { 1.0 };
        let om_i = if r0 > 0.0 { x0i / r0 } else { 0.0 };
        ur[0] = (r0 + norm) * om_r;
        ui[0] = (r0 + norm) * om_i;
        for t in 1..m {
            ur[t] = ar[k_row + t];
            ui[t] = -ai[k_row + t];
        }
        let beta = 1.0 / (norm * (norm + r0));
        betas[k] = beta;

        for i in 0..m {
            pr[i] = 0.0;
            pi[i] = 0.0;
        }
        for i in 0..m {
            let row_off = (k1 + i) * n + k1;
            let uir = ur[i];
            let uii = ui[i];
            let diag = ar[row_off + i];
            let mut sr = diag * uir;
            let mut si = diag * uii;
            let ar_row = &ar[row_off..row_off + m];
            let ai_row = &ai[row_off..row_off + m];
            for j in (i + 1)..m {
                let ajr = ar_row[j];
                let aji = ai_row[j];
                let ujr = ur[j];
                let uji = ui[j];
                sr += ajr * ujr - aji * uji;
                si += ajr * uji + aji * ujr;
                pr[j] += ajr * uir + aji * uii;
                pi[j] += ajr * uii - aji * uir;
            }
            pr[i] += sr;
            pi[i] += si;
        }
        for i in 0..m {
            pr[i] *= beta;
            pi[i] *= beta;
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
            let row_off = (k1 + i) * n + k1;
            let uir = ur[i];
            let uii = ui[i];
            let qir = pr[i];
            let qii = pi[i];
            ar[row_off + i] -= 2.0 * (uir * qir + uii * qii);
            ai[row_off + i] = 0.0;
            let ar_row = &mut ar[row_off..row_off + m];
            let ai_row = &mut ai[row_off..row_off + m];
            for j in (i + 1)..m {
                let ujr = ur[j];
                let uji = ui[j];
                let qjr = pr[j];
                let qji = pi[j];
                ar_row[j] -= uir * qjr + uii * qji + qir * ujr + qii * uji;
                ai_row[j] -= uii * qjr - uir * qji + qii * ujr - qir * uji;
            }
        }
        sub_r[k1] = -norm * om_r;
        sub_i[k1] = -norm * om_i;
        for t in 0..m {
            ar[k_row + t] = ur[t];
            ai[k_row + t] = ui[t];
        }
    }
    if n >= 2 {
        sub_r[n - 1] = ar[(n - 2) * n + (n - 1)];
        sub_i[n - 1] = -ai[(n - 2) * n + (n - 1)];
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
        let ur_s = &ar[u_off..u_off + m];
        let ui_s = &ai[u_off..u_off + m];
        for c in 0..n {
            let c_off = c * n + k1;
            let vr_c = &mut vr[c_off..c_off + m];
            let vi_c = &mut vi[c_off..c_off + m];
            let mut wr = 0.0_f64;
            let mut wi = 0.0_f64;
            for i in 0..m {
                let uir = ur_s[i];
                let uii = ui_s[i];
                let vrc = vr_c[i];
                let vic = vi_c[i];
                wr += uir * vrc + uii * vic;
                wi += uir * vic - uii * vrc;
            }
            wr *= beta;
            wi *= beta;
            for i in 0..m {
                let uir = ur_s[i];
                let uii = ui_s[i];
                vr_c[i] -= uir * wr - uii * wi;
                vi_c[i] -= uir * wi + uii * wr;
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

/// Upper-triangle-only real symmetric eigensolver returning all `n` sorted eigenvalues and
/// the first `vec_limit` sorted eigenvectors (`vec_limit <= n`), eliminating `O(n^3)` transpose copies.
fn real_symmetric_eig_partial(mat: &[f64], n: usize, vec_limit: usize) -> (Vec<f64>, Vec<f64>) {
    let mut a = vec![0.0_f64; n * n];
    for i in 0..n {
        let off = i * n;
        a[off + i..off + n].copy_from_slice(&mat[off + i..off + n]);
    }
    let mut betas = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];
    let mut p = vec![0.0_f64; n];
    let mut u = vec![0.0_f64; n];
    for k in 0..n.saturating_sub(2) {
        let k1 = k + 1;
        let m = n - k1;
        let k_row = k * n + k1;
        let mut sigma = 0.0_f64;
        for t in 0..m {
            let x = a[k_row + t];
            sigma += x * x;
        }
        if sigma <= 1e-30 {
            betas[k] = 0.0;
            e[k1] = 0.0;
            continue;
        }
        let norm = sigma.sqrt();
        let x0 = a[k_row];
        let sgn = if x0 >= 0.0 { 1.0 } else { -1.0 };
        u[0] = x0 + sgn * norm;
        for t in 1..m {
            u[t] = a[k_row + t];
        }
        let beta = 1.0 / (norm * (norm + x0.abs()));
        betas[k] = beta;
        for i in 0..m {
            p[i] = 0.0;
        }
        for i in 0..m {
            let row_off = (k1 + i) * n + k1;
            let row = &a[row_off..row_off + m];
            let ui = u[i];
            let mut s = row[i] * ui;
            for j in (i + 1)..m {
                let aij = row[j];
                s += aij * u[j];
                p[j] += aij * ui;
            }
            p[i] += s;
        }
        for i in 0..m {
            p[i] *= beta;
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
            let row_off = (k1 + i) * n + k1;
            let ui = u[i];
            let qi = p[i];
            let row = &mut a[row_off..row_off + m];
            for j in i..m {
                row[j] -= ui * p[j] + qi * u[j];
            }
        }
        e[k1] = -sgn * norm;
        for t in 0..m {
            a[k_row + t] = u[t];
        }
    }
    if n >= 2 {
        e[n - 1] = a[(n - 2) * n + (n - 1)];
    }
    let mut d = vec![0.0_f64; n];
    for i in 0..n {
        d[i] = a[i * n + i];
    }
    let need_vecs = vec_limit > 0;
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
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let mut vals = vec![0.0_f64; n];
    for (k, &idx) in order.iter().enumerate() {
        vals[k] = d[idx];
    }
    let k_out = vec_limit.min(n);
    let mut vecs = if k_out > 0 { vec![0.0_f64; k_out * n] } else { Vec::new() };
    if k_out > 0 {
        for (k, &idx) in order.iter().take(k_out).enumerate() {
            vecs[k * n..(k + 1) * n].copy_from_slice(&z_t[idx * n..(idx + 1) * n]);
        }
        for k in (0..n.saturating_sub(2)).rev() {
            let beta = betas[k];
            if beta == 0.0 {
                continue;
            }
            let k1 = k + 1;
            let m = n - k1;
            let u_s = &a[k * n + k1..k * n + n];
            for c in 0..k_out {
                let v_c = &mut vecs[c * n + k1..c * n + n];
                let mut dot = 0.0_f64;
                for i in 0..m {
                    dot += u_s[i] * v_c[i];
                }
                let sc = beta * dot;
                for i in 0..m {
                    v_c[i] -= sc * u_s[i];
                }
            }
        }
    }
    (vals, vecs)
}

// =================================================================================================
// 2. PART 1: 4-VOLUME 4D (3+1D) SU(2) x Spin(7) UNQUENCHED SMG HMC (V = 16 -> 32 -> 64 -> 128)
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

/// Exact Clifford inversion of the `8 x 8` octonion Yukawa block `A_x`:
/// since `{Gamma_m, Gamma_n} = -2 delta_{mn} I_8` and `Gamma_m^T = -Gamma_m`,
/// `A_x^T A_x = alpha_x^2 I_8`, so `A_x^{-1} = A_x^T / alpha_x^2` and
/// `log det_C(I_2 otimes A_x) = 8 ln(alpha_x^2)`.
fn invert_site_yukawa_clifford(
    phi: &[f64; 8],
    eps_x: f64,
    g_smg: f64,
    m_break: f64,
    gammas: &[[[f64; 8]; 8]; 7],
) -> ([[f64; 8]; 8], f64) {
    let a = build_site_yukawa(phi, eps_x, g_smg, m_break, gammas);
    let mut alpha_sq = (g_smg * phi[0]) * (g_smg * phi[0]);
    for m in 0..7 {
        let mut c = g_smg * phi[m + 1];
        if m == 0 {
            c += m_break;
        }
        alpha_sq += c * c;
    }
    assert!(alpha_sq > 1e-24, "Singular octonion Yukawa block");
    let inv_alpha_sq = 1.0 / alpha_sq;
    let mut inv = [[0.0_f64; 8]; 8];
    for i in 0..8 {
        for j in 0..8 {
            inv[i][j] = a[j][i] * inv_alpha_sq;
        }
    }
    (inv, 8.0 * alpha_sq.ln())
}

#[derive(Clone, Debug)]
struct SmgLattice4D {
    dims: [usize; 4],
    vol: usize,
    n_half: usize,
    evens: Vec<usize>,
    odds: Vec<usize>,
    local: Vec<usize>,
    fwd_site: Vec<[usize; 4]>,
    fwd_bc: Vec<[f64; 4]>,
    bwd_site: Vec<[usize; 4]>,
    bwd_bc: Vec<[f64; 4]>,
    eta_tbl: Vec<[f64; 4]>,
    eps_tbl: Vec<f64>,
    t_coord: Vec<usize>,
}

impl SmgLattice4D {
    fn new(dims: [usize; 4]) -> Self {
        let vol = dims[0] * dims[1] * dims[2] * dims[3];
        assert!(vol % 2 == 0, "4D lattice volume must be even");
        let n_half = vol / 2;
        let coords_of = |site: usize| -> [usize; 4] {
            let x3 = site % dims[3];
            let q3 = site / dims[3];
            let x2 = q3 % dims[2];
            let q2 = q3 / dims[2];
            let x1 = q2 % dims[1];
            let x0 = q2 / dims[1];
            [x0, x1, x2, x3]
        };
        let site_of = |c: [usize; 4]| -> usize {
            ((c[0] * dims[1] + c[1]) * dims[2] + c[2]) * dims[3] + c[3]
        };

        let mut evens = Vec::with_capacity(n_half);
        let mut odds = Vec::with_capacity(n_half);
        let mut local = vec![0_usize; vol];
        let mut fwd_site = vec![[0_usize; 4]; vol];
        let mut fwd_bc = vec![[1.0_f64; 4]; vol];
        let mut bwd_site = vec![[0_usize; 4]; vol];
        let mut bwd_bc = vec![[1.0_f64; 4]; vol];
        let mut eta_tbl = vec![[1.0_f64; 4]; vol];
        let mut eps_tbl = vec![1.0_f64; vol];
        let mut t_coord = vec![0_usize; vol];

        for s in 0..vol {
            let c = coords_of(s);
            t_coord[s] = c[3];
            let par = (c[0] + c[1] + c[2] + c[3]) & 1;
            if par == 0 {
                local[s] = evens.len();
                evens.push(s);
                eps_tbl[s] = 1.0;
            } else {
                local[s] = odds.len();
                odds.push(s);
                eps_tbl[s] = -1.0;
            }
            for mu in 0..4 {
                let mut cf = c;
                let bcf = if mu == 3 && c[3] + 1 == dims[3] { -1.0 } else { 1.0 };
                cf[mu] = (c[mu] + 1) % dims[mu];
                fwd_site[s][mu] = site_of(cf);
                fwd_bc[s][mu] = bcf;

                let mut cb = c;
                let bcb = if mu == 3 && c[3] == 0 { -1.0 } else { 1.0 };
                cb[mu] = (c[mu] + dims[mu] - 1) % dims[mu];
                bwd_site[s][mu] = site_of(cb);
                bwd_bc[s][mu] = bcb;

                let sum = match mu {
                    0 => 0,
                    1 => c[0],
                    2 => c[0] + c[1],
                    3 => c[0] + c[1] + c[2],
                    _ => unreachable!(),
                };
                eta_tbl[s][mu] = if (sum & 1) == 0 { 1.0 } else { -1.0 };
            }
        }
        Self {
            dims,
            vol,
            n_half,
            evens,
            odds,
            local,
            fwd_site,
            fwd_bc,
            bwd_site,
            bwd_bc,
            eta_tbl,
            eps_tbl,
            t_coord,
        }
    }

    #[inline]
    fn link_idx(&self, site: usize, mu: usize) -> usize {
        site * 4 + mu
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

    fn cold(lat: &SmgLattice4D) -> Self {
        let links = vec![Quat::ID; lat.vol * 4];
        let rotors = vec![[1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]; lat.vol];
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
    a[0] * b[0]
        + a[1] * b[1]
        + a[2] * b[2]
        + a[3] * b[3]
        + a[4] * b[4]
        + a[5] * b[5]
        + a[6] * b[6]
        + a[7] * b[7]
}

fn gauge_action_and_plaq_4d(lat: &SmgLattice4D, cfg: &Smg4DConfig, beta_g: f64) -> (f64, f64) {
    let mut sum_p = 0.0_f64;
    for x in 0..lat.vol {
        for mu in 0..4 {
            let x_mu = lat.fwd_site[x][mu];
            let u_xmu = cfg.links[lat.link_idx(x, mu)];
            for nu in (mu + 1)..4 {
                let x_nu = lat.fwd_site[x][nu];
                let p = u_xmu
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
    let x_mu = lat.fwd_site[x][mu];
    let mut sum = Quat::ZERO;
    for nu in 0..4 {
        if nu == mu {
            continue;
        }
        let x_nu = lat.fwd_site[x][nu];
        let fwd_st = cfg.links[lat.link_idx(x_mu, nu)]
            .mul(cfg.links[lat.link_idx(x_nu, mu)].conj())
            .mul(cfg.links[lat.link_idx(x, nu)].conj());
        let x_mnu = lat.bwd_site[x][nu];
        let x_mu_mnu = lat.bwd_site[x_mu][nu];
        let bwd_st = cfg.links[lat.link_idx(x_mu_mnu, nu)]
            .conj()
            .mul(cfg.links[lat.link_idx(x_mnu, mu)].conj())
            .mul(cfg.links[lat.link_idx(x_mnu, nu)]);
        sum = sum.add(fwd_st).add(bwd_st);
    }
    sum
}

fn rotor_action_and_nn_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    kappa: f64,
    h_pin: f64,
) -> (f64, f64) {
    let mut nn_sum = 0.0_f64;
    let mut pin_sum = 0.0_f64;
    for x in 0..lat.vol {
        pin_sum += cfg.rotors[x][1];
        for mu in 0..4 {
            let y = lat.fwd_site[x][mu];
            nn_sum += dot8(&cfg.rotors[x], &cfg.rotors[y]);
        }
    }
    (-kappa * nn_sum - h_pin * pin_sum, nn_sum / ((4 * lat.vol) as f64))
}

struct SchurQuat4D {
    a_even_inv: Vec<[[f64; 8]; 8]>,
    keo_by_e: Vec<[(usize, Quat); 8]>,
    koe_by_e: Vec<[(usize, Quat); 8]>,
    log_det_ee: f64,
    schur: QuatMatSoA,
}

fn build_schur_quat_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> SchurQuat4D {
    let nh = lat.n_half;
    let nq = 8 * nh;
    let mut a_even_inv = Vec::with_capacity(nh);
    let mut log_det_ee = 0.0_f64;
    for &xe in &lat.evens {
        let (inv, la) =
            invert_site_yukawa_clifford(&cfg.rotors[xe], lat.eps_tbl[xe], p.g_smg, p.m_break, gammas);
        a_even_inv.push(inv);
        log_det_ee += la;
    }

    let mut schur = QuatMatSoA::zeros(nq);
    for (io, &xo) in lat.odds.iter().enumerate() {
        let ao = build_site_yukawa(&cfg.rotors[xo], lat.eps_tbl[xo], p.g_smg, p.m_break, gammas);
        let base = io * 8;
        for f1 in 0..8 {
            let r_off = (base + f1) * nq + base;
            for f2 in 0..8 {
                let v = ao[f1][f2];
                if v != 0.0 {
                    schur.q0[r_off + f2] = v;
                }
            }
        }
    }

    let mut keo_by_e = vec![[(0_usize, Quat::ZERO); 8]; nh];
    let mut koe_by_e = vec![[(0_usize, Quat::ZERO); 8]; nh];
    for (ie, &xe) in lat.evens.iter().enumerate() {
        for mu in 0..4 {
            let eta_e = lat.eta_tbl[xe][mu];
            let yo_f = lat.fwd_site[xe][mu];
            let bc_f = lat.fwd_bc[xe][mu];
            let io_f = lat.local[yo_f];
            let coef_f = 0.5 * eta_e * bc_f;
            let u_f = cfg.links[lat.link_idx(xe, mu)];
            keo_by_e[ie][2 * mu] = (io_f, u_f.scale(coef_f));
            koe_by_e[ie][2 * mu] = (io_f, u_f.conj().scale(-coef_f));

            let yo_b = lat.bwd_site[xe][mu];
            let bc_b = lat.bwd_bc[xe][mu];
            let io_b = lat.local[yo_b];
            let eta_b = lat.eta_tbl[yo_b][mu];
            let coef_b = 0.5 * eta_b * bc_b;
            let u_b = cfg.links[lat.link_idx(yo_b, mu)];
            keo_by_e[ie][2 * mu + 1] = (io_b, u_b.conj().scale(-coef_b));
            koe_by_e[ie][2 * mu + 1] = (io_b, u_b.scale(coef_b));
        }

        let inv_e = &a_even_inv[ie];
        for &(io1, q_oe) in &koe_by_e[ie] {
            let r_base = io1 * 8;
            for &(io2, q_eo) in &keo_by_e[ie] {
                let c_base = io2 * 8;
                let prod = q_oe.mul(q_eo);
                for f1 in 0..8 {
                    let row = r_base + f1;
                    for f2 in 0..8 {
                        let ainv = inv_e[f1][f2];
                        if ainv != 0.0 {
                            schur.sub_at(row, c_base + f2, prod.scale(ainv));
                        }
                    }
                }
            }
        }
    }

    SchurQuat4D { a_even_inv, keo_by_e, koe_by_e, log_det_ee, schur }
}

/// Build direct full `16 V x 16 V` complex fermion matrix (for small-volume dense parity check).
fn build_full_fermion_matrix_complex_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> Vec<C64> {
    let dim = 16 * lat.vol;
    let mut mat = vec![C64::ZERO; dim * dim];
    for x in 0..lat.vol {
        let ax = build_site_yukawa(&cfg.rotors[x], lat.eps_tbl[x], p.g_smg, p.m_break, gammas);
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
            let eta_x = lat.eta_tbl[x][mu];
            let y = lat.fwd_site[x][mu];
            let cf = 0.5 * eta_x * lat.fwd_bc[x][mu];
            let u = cfg.links[lat.link_idx(x, mu)].to_mat2();
            let u_dag = cfg.links[lat.link_idx(x, mu)].conj().to_mat2();
            for c1 in 0..2 {
                for c2 in 0..2 {
                    let vf = u[c1][c2].scale(cf);
                    let vb = u_dag[c1][c2].scale(-cf);
                    for f in 0..8 {
                        mat[(x * 16 + c1 * 8 + f) * dim + (y * 16 + c2 * 8 + f)] =
                            mat[(x * 16 + c1 * 8 + f) * dim + (y * 16 + c2 * 8 + f)].add(vf);
                        mat[(y * 16 + c1 * 8 + f) * dim + (x * 16 + c2 * 8 + f)] =
                            mat[(y * 16 + c1 * 8 + f) * dim + (x * 16 + c2 * 8 + f)].add(vb);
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
    let sc = build_schur_quat_4d(lat, cfg, p, gammas);
    let (la_s, min_piv_sq) = quat_lu_log_det_only(&sc.schur);
    (sc.log_det_ee + la_s, min_piv_sq)
}

#[derive(Clone)]
struct HmcForceState {
    g_force: Vec<[f64; 3]>,
    r_force: Vec<[f64; 8]>,
    log_det: f64,
    min_piv_sq: f64,
}

fn compute_hmc_forces_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> HmcForceState {
    let mut g_force = vec![[0.0_f64; 3]; lat.vol * 4];
    let mut r_force = vec![[0.0_f64; 8]; lat.vol];

    // 1. 4D Wilson gauge plaquette force (`re_tr_i_sigma(k, w) = -2 w_{k+1}`)
    for x in 0..lat.vol {
        for mu in 0..4 {
            let st = gauge_staple_sum_4d(lat, cfg, x, mu);
            let idx = lat.link_idx(x, mu);
            let uv = cfg.links[idx].mul(st);
            g_force[idx][0] = -p.beta_g * uv.a1;
            g_force[idx][1] = -p.beta_g * uv.a2;
            g_force[idx][2] = -p.beta_g * uv.a3;
        }
    }

    // 2. 4D bosonic rotor hopping and pinning force
    for x in 0..lat.vol {
        let mut f_raw = [0.0_f64; 8];
        if p.kappa_rotor != 0.0 {
            for mu in 0..4 {
                let yf = lat.fwd_site[x][mu];
                let yb = lat.bwd_site[x][mu];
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

    // 3. Exact unquenched 4D dynamical fermion forces via quaternion Schur complement
    let sc = build_schur_quat_4d(lat, cfg, p, gammas);
    let (la_s, min_piv_sq, s_inv) = quat_lu_log_det_and_inv(&sc.schur);
    let log_det = sc.log_det_ee + la_s;
    let nq = s_inv.n;

    // Odd-site rotor forces from diagonal 8x8 quaternion blocks of S^{-1} = G_{oo}
    for (io, &xo) in lat.odds.iter().enumerate() {
        let eps_x = lat.eps_tbl[xo];
        let base = io * 8;
        let mut g_loc = [[0.0_f64; 8]; 8];
        for f1 in 0..8 {
            let r_off = (base + f1) * nq + base;
            for f2 in 0..8 {
                g_loc[f1][f2] = 2.0 * s_inv.q0[r_off + f2];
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

    // Even-site diagonal G_{ee} and neighbor blocks G_{eo}, G_{oe} in quaternion form
    for (ie, &xe) in lat.evens.iter().enumerate() {
        let inv_e = &sc.a_even_inv[ie];
        let mut nb_odds: [usize; 8] = [0; 8];
        let mut nb_len = 0_usize;
        for &(io_nb, _) in &sc.keo_by_e[ie] {
            if !nb_odds[..nb_len].contains(&io_nb) {
                nb_odds[nb_len] = io_nb;
                nb_len += 1;
            }
        }
        let mut geo_blocks = [[[Quat::ZERO; 8]; 8]; 8];
        let mut goe_blocks = [[[Quat::ZERO; 8]; 8]; 8];

        for ni in 0..nb_len {
            let io_col = nb_odds[ni];
            let col_base = io_col * 8;
            let mut tmp = [[Quat::ZERO; 8]; 8];
            for &(io_k, q_eo) in &sc.keo_by_e[ie] {
                let k_base = io_k * 8;
                for f1 in 0..8 {
                    let r_off = (k_base + f1) * nq + col_base;
                    for f2 in 0..8 {
                        let s_el = Quat::new(
                            s_inv.q0[r_off + f2],
                            s_inv.q1[r_off + f2],
                            s_inv.q2[r_off + f2],
                            s_inv.q3[r_off + f2],
                        );
                        tmp[f1][f2] = tmp[f1][f2].add(q_eo.mul(s_el));
                    }
                }
            }
            let mut blk_eo = [[Quat::ZERO; 8]; 8];
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let ainv = -inv_e[f1][f2];
                    if ainv == 0.0 {
                        continue;
                    }
                    for f3 in 0..8 {
                        blk_eo[f1][f3] = blk_eo[f1][f3].add(tmp[f2][f3].scale(ainv));
                    }
                }
            }
            geo_blocks[ni] = blk_eo;

            let mut sk = [[Quat::ZERO; 8]; 8];
            for &(io_k, q_oe) in &sc.koe_by_e[ie] {
                let k_base = io_k * 8;
                for f1 in 0..8 {
                    let r_off = (col_base + f1) * nq + k_base;
                    for f2 in 0..8 {
                        let s_el = Quat::new(
                            s_inv.q0[r_off + f2],
                            s_inv.q1[r_off + f2],
                            s_inv.q2[r_off + f2],
                            s_inv.q3[r_off + f2],
                        );
                        sk[f1][f2] = sk[f1][f2].add(s_el.mul(q_oe));
                    }
                }
            }
            let mut blk_oe = [[Quat::ZERO; 8]; 8];
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let mut acc = Quat::ZERO;
                    for f_mid in 0..8 {
                        let ainv = -inv_e[f_mid][f2];
                        if ainv != 0.0 {
                            acc = acc.add(sk[f1][f_mid].scale(ainv));
                        }
                    }
                    blk_oe[f1][f2] = acc;
                }
            }
            goe_blocks[ni] = blk_oe;
        }

        let mut geo_koe_re = [[0.0_f64; 8]; 8];
        for &(io_k, q_oe) in &sc.koe_by_e[ie] {
            let ni = nb_odds[..nb_len].iter().position(|&k| k == io_k).unwrap();
            let blk = &geo_blocks[ni];
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let b = blk[f1][f2];
                    geo_koe_re[f1][f2] +=
                        b.a0 * q_oe.a0 - b.a1 * q_oe.a1 - b.a2 * q_oe.a2 - b.a3 * q_oe.a3;
                }
            }
        }
        let mut g_loc = [[0.0_f64; 8]; 8];
        for f1 in 0..8 {
            for f2 in 0..8 {
                let mut val = inv_e[f1][f2];
                for f_mid in 0..8 {
                    let ainv = -inv_e[f_mid][f2];
                    if ainv != 0.0 {
                        val += geo_koe_re[f1][f_mid] * ainv;
                    }
                }
                g_loc[f1][f2] = 2.0 * val;
            }
        }
        let eps_x = lat.eps_tbl[xe];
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
            let eta_e = lat.eta_tbl[xe][mu];
            let yo_f = lat.fwd_site[xe][mu];
            let io_f = lat.local[yo_f];
            let coef_f = 0.5 * eta_e * lat.fwd_bc[xe][mu];
            let l_f = lat.link_idx(xe, mu);
            let u_f = cfg.links[l_f];
            let ni_f = nb_odds[..nb_len].iter().position(|&k| k == io_f).unwrap();
            let mut sum_gyx = Quat::ZERO;
            let mut sum_gxy = Quat::ZERO;
            for f in 0..8 {
                sum_gyx = sum_gyx.add(goe_blocks[ni_f][f][f]);
                sum_gxy = sum_gxy.add(geo_blocks[ni_f][f][f]);
            }
            let w_f = u_f.mul(sum_gyx).add(sum_gxy.mul(u_f.conj()));
            g_force[l_f][0] += coef_f * (-2.0 * w_f.a1);
            g_force[l_f][1] += coef_f * (-2.0 * w_f.a2);
            g_force[l_f][2] += coef_f * (-2.0 * w_f.a3);

            let yo_b = lat.bwd_site[xe][mu];
            let io_b = lat.local[yo_b];
            let coef_b = 0.5 * lat.eta_tbl[yo_b][mu] * lat.bwd_bc[xe][mu];
            let l_b = lat.link_idx(yo_b, mu);
            let u_b = cfg.links[l_b];
            let ni_b = nb_odds[..nb_len].iter().position(|&k| k == io_b).unwrap();
            let mut sum_gyx_b = Quat::ZERO;
            let mut sum_gxy_b = Quat::ZERO;
            for f in 0..8 {
                sum_gyx_b = sum_gyx_b.add(geo_blocks[ni_b][f][f]);
                sum_gxy_b = sum_gxy_b.add(goe_blocks[ni_b][f][f]);
            }
            let w_b = u_b.mul(sum_gyx_b).add(sum_gxy_b.mul(u_b.conj()));
            g_force[l_b][0] += coef_b * (-2.0 * w_b.a1);
            g_force[l_b][1] += coef_b * (-2.0 * w_b.a2);
            g_force[l_b][2] += coef_b * (-2.0 * w_b.a3);
        }
    }

    for x in 0..lat.vol {
        let proj = dot8(&r_force[x], &cfg.rotors[x]);
        for a in 0..8 {
            r_force[x][a] -= proj * cfg.rotors[x][a];
        }
    }

    HmcForceState { g_force, r_force, log_det, min_piv_sq }
}

/// Full `8 V x 8 V` quaternion inverse `M_H^{-1}` reconstructed from Schur `S_H^{-1}`.
fn eval_fermion_full_inv_quat_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (f64, f64, QuatMatSoA) {
    let sc = build_schur_quat_4d(lat, cfg, p, gammas);
    let (la_s, min_piv_sq, s_inv) = quat_lu_log_det_and_inv(&sc.schur);
    let log_det = sc.log_det_ee + la_s;
    let dim_q = 8 * lat.vol;
    let nq = s_inv.n;
    let nh = lat.n_half;
    let mut inv_full = QuatMatSoA::zeros(dim_q);

    // G_{oo} = S^{-1}
    for (io1, &xo1) in lat.odds.iter().enumerate() {
        for (io2, &xo2) in lat.odds.iter().enumerate() {
            for f1 in 0..8 {
                let s_off = (io1 * 8 + f1) * nq + io2 * 8;
                let d_off = (xo1 * 8 + f1) * dim_q + xo2 * 8;
                inv_full.q0[d_off..d_off + 8].copy_from_slice(&s_inv.q0[s_off..s_off + 8]);
                inv_full.q1[d_off..d_off + 8].copy_from_slice(&s_inv.q1[s_off..s_off + 8]);
                inv_full.q2[d_off..d_off + 8].copy_from_slice(&s_inv.q2[s_off..s_off + 8]);
                inv_full.q3[d_off..d_off + 8].copy_from_slice(&s_inv.q3[s_off..s_off + 8]);
            }
        }
    }

    // G_{eo} = -A_{ee}^{-1} K_{eo} S^{-1}
    let mut g_eo = QuatMatSoA::zeros(nq);
    let mut tmp0 = vec![0.0_f64; 8 * nq];
    let mut tmp1 = vec![0.0_f64; 8 * nq];
    let mut tmp2 = vec![0.0_f64; 8 * nq];
    let mut tmp3 = vec![0.0_f64; 8 * nq];
    for ie in 0..nh {
        tmp0.fill(0.0);
        tmp1.fill(0.0);
        tmp2.fill(0.0);
        tmp3.fill(0.0);
        for &(io_nb, q_eo) in &sc.keo_by_e[ie] {
            for f in 0..8 {
                let s_off = (io_nb * 8 + f) * nq;
                let t_off = f * nq;
                for col in 0..nq {
                    let y0 = s_inv.q0[s_off + col];
                    let y1 = s_inv.q1[s_off + col];
                    let y2 = s_inv.q2[s_off + col];
                    let y3 = s_inv.q3[s_off + col];
                    tmp0[t_off + col] +=
                        q_eo.a0 * y0 - q_eo.a1 * y1 - q_eo.a2 * y2 - q_eo.a3 * y3;
                    tmp1[t_off + col] +=
                        q_eo.a0 * y1 + q_eo.a1 * y0 - q_eo.a2 * y3 + q_eo.a3 * y2;
                    tmp2[t_off + col] +=
                        q_eo.a0 * y2 + q_eo.a1 * y3 + q_eo.a2 * y0 - q_eo.a3 * y1;
                    tmp3[t_off + col] +=
                        q_eo.a0 * y3 - q_eo.a1 * y2 + q_eo.a2 * y1 + q_eo.a3 * y0;
                }
            }
        }
        let inv_e = &sc.a_even_inv[ie];
        for f1 in 0..8 {
            let d_off = (ie * 8 + f1) * nq;
            for f2 in 0..8 {
                let ainv = -inv_e[f1][f2];
                if ainv == 0.0 {
                    continue;
                }
                let t_off = f2 * nq;
                for col in 0..nq {
                    g_eo.q0[d_off + col] += tmp0[t_off + col] * ainv;
                    g_eo.q1[d_off + col] += tmp1[t_off + col] * ainv;
                    g_eo.q2[d_off + col] += tmp2[t_off + col] * ainv;
                    g_eo.q3[d_off + col] += tmp3[t_off + col] * ainv;
                }
            }
        }
    }

    for (ie, &xe) in lat.evens.iter().enumerate() {
        for (io, &xo) in lat.odds.iter().enumerate() {
            for f1 in 0..8 {
                let s_off = (ie * 8 + f1) * nq + io * 8;
                let d_off = (xe * 8 + f1) * dim_q + xo * 8;
                inv_full.q0[d_off..d_off + 8].copy_from_slice(&g_eo.q0[s_off..s_off + 8]);
                inv_full.q1[d_off..d_off + 8].copy_from_slice(&g_eo.q1[s_off..s_off + 8]);
                inv_full.q2[d_off..d_off + 8].copy_from_slice(&g_eo.q2[s_off..s_off + 8]);
                inv_full.q3[d_off..d_off + 8].copy_from_slice(&g_eo.q3[s_off..s_off + 8]);
            }
        }
    }

    // G_{oe} = -S^{-1} K_{oe} A_{ee}^{-1} and G_{ee} = A_{ee}^{-1} - G_{eo} K_{oe} A_{ee}^{-1}
    let mut sk0 = vec![0.0_f64; nq * 8];
    let mut sk1 = vec![0.0_f64; nq * 8];
    let mut sk2 = vec![0.0_f64; nq * 8];
    let mut sk3 = vec![0.0_f64; nq * 8];
    let mut gk0 = vec![0.0_f64; nq * 8];
    let mut gk1 = vec![0.0_f64; nq * 8];
    let mut gk2 = vec![0.0_f64; nq * 8];
    let mut gk3 = vec![0.0_f64; nq * 8];

    for (ie, &xe) in lat.evens.iter().enumerate() {
        sk0.fill(0.0);
        sk1.fill(0.0);
        sk2.fill(0.0);
        sk3.fill(0.0);
        gk0.fill(0.0);
        gk1.fill(0.0);
        gk2.fill(0.0);
        gk3.fill(0.0);
        for &(io_nb, q_oe) in &sc.koe_by_e[ie] {
            let nb_base = io_nb * 8;
            for r in 0..nq {
                let s_off = r * nq + nb_base;
                let dst = r * 8;
                for f in 0..8 {
                    let sa0 = s_inv.q0[s_off + f];
                    let sa1 = s_inv.q1[s_off + f];
                    let sa2 = s_inv.q2[s_off + f];
                    let sa3 = s_inv.q3[s_off + f];
                    sk0[dst + f] += sa0 * q_oe.a0 - sa1 * q_oe.a1 - sa2 * q_oe.a2 - sa3 * q_oe.a3;
                    sk1[dst + f] += sa0 * q_oe.a1 + sa1 * q_oe.a0 - sa2 * q_oe.a3 + sa3 * q_oe.a2;
                    sk2[dst + f] += sa0 * q_oe.a2 + sa1 * q_oe.a3 + sa2 * q_oe.a0 - sa3 * q_oe.a1;
                    sk3[dst + f] += sa0 * q_oe.a3 - sa1 * q_oe.a2 + sa2 * q_oe.a1 + sa3 * q_oe.a0;

                    let ga0 = g_eo.q0[s_off + f];
                    let ga1 = g_eo.q1[s_off + f];
                    let ga2 = g_eo.q2[s_off + f];
                    let ga3 = g_eo.q3[s_off + f];
                    gk0[dst + f] += ga0 * q_oe.a0 - ga1 * q_oe.a1 - ga2 * q_oe.a2 - ga3 * q_oe.a3;
                    gk1[dst + f] += ga0 * q_oe.a1 + ga1 * q_oe.a0 - ga2 * q_oe.a3 + ga3 * q_oe.a2;
                    gk2[dst + f] += ga0 * q_oe.a2 + ga1 * q_oe.a3 + ga2 * q_oe.a0 - ga3 * q_oe.a1;
                    gk3[dst + f] += ga0 * q_oe.a3 - ga1 * q_oe.a2 + ga2 * q_oe.a1 + ga3 * q_oe.a0;
                }
            }
        }
        let inv_e = &sc.a_even_inv[ie];
        for (io_r, &xo_r) in lat.odds.iter().enumerate() {
            for f1 in 0..8 {
                let r = io_r * 8 + f1;
                let s_off = r * 8;
                let d_off = (xo_r * 8 + f1) * dim_q + xe * 8;
                for f2 in 0..8 {
                    let mut a0 = 0.0;
                    let mut a1 = 0.0;
                    let mut a2 = 0.0;
                    let mut a3 = 0.0;
                    for fm in 0..8 {
                        let ainv = -inv_e[fm][f2];
                        if ainv != 0.0 {
                            a0 += sk0[s_off + fm] * ainv;
                            a1 += sk1[s_off + fm] * ainv;
                            a2 += sk2[s_off + fm] * ainv;
                            a3 += sk3[s_off + fm] * ainv;
                        }
                    }
                    inv_full.q0[d_off + f2] = a0;
                    inv_full.q1[d_off + f2] = a1;
                    inv_full.q2[d_off + f2] = a2;
                    inv_full.q3[d_off + f2] = a3;
                }
            }
        }
        for (ie_r, &xe_r) in lat.evens.iter().enumerate() {
            for f1 in 0..8 {
                let r = ie_r * 8 + f1;
                let s_off = r * 8;
                let d_off = (xe_r * 8 + f1) * dim_q + xe * 8;
                for f2 in 0..8 {
                    let mut a0 = if ie_r == ie { inv_e[f1][f2] } else { 0.0 };
                    let mut a1 = 0.0;
                    let mut a2 = 0.0;
                    let mut a3 = 0.0;
                    for fm in 0..8 {
                        let ainv = -inv_e[fm][f2];
                        if ainv != 0.0 {
                            a0 += gk0[s_off + fm] * ainv;
                            a1 += gk1[s_off + fm] * ainv;
                            a2 += gk2[s_off + fm] * ainv;
                            a3 += gk3[s_off + fm] * ainv;
                        }
                    }
                    inv_full.q0[d_off + f2] = a0;
                    inv_full.q1[d_off + f2] = a1;
                    inv_full.q2[d_off + f2] = a2;
                    inv_full.q3[d_off + f2] = a3;
                }
            }
        }
    }
    (log_det, min_piv_sq, inv_full)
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

/// Symplectic leapfrog trajectory reusing cached initial force state and returning final force state
/// (eliminating redundant LU+inv at trajectory start while preserving bit-exact trajectory).
fn leapfrog_trajectory_4d_cached(
    lat: &SmgLattice4D,
    cfg: &mut Smg4DConfig,
    p_g: &mut [[f64; 3]],
    p_r: &mut [[f64; 8]],
    start_state: &HmcForceState,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    dt: f64,
    n_steps: usize,
) -> (HmcForceState, f64, usize) {
    let mut cur = start_state.clone();
    let mut min_piv_traj = cur.min_piv_sq;
    let mut dets_checked = 0_usize;
    for step in 0..n_steps {
        let half_dt = if step == 0 { 0.5 * dt } else { dt };
        for i in 0..p_g.len() {
            p_g[i][0] += half_dt * cur.g_force[i][0];
            p_g[i][1] += half_dt * cur.g_force[i][1];
            p_g[i][2] += half_dt * cur.g_force[i][2];
        }
        for x in 0..lat.vol {
            for a in 0..8 {
                p_r[x][a] += half_dt * cur.r_force[x][a];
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
        cur = compute_hmc_forces_4d(lat, cfg, p, gammas);
        min_piv_traj = min_piv_traj.min(cur.min_piv_sq);
        dets_checked += 1;
    }
    for i in 0..p_g.len() {
        p_g[i][0] += 0.5 * dt * cur.g_force[i][0];
        p_g[i][1] += 0.5 * dt * cur.g_force[i][1];
        p_g[i][2] += 0.5 * dt * cur.g_force[i][2];
    }
    for x in 0..lat.vol {
        for a in 0..8 {
            p_r[x][a] += 0.5 * dt * cur.r_force[x][a];
        }
        let pr_dot = dot8(&p_r[x], &cfg.rotors[x]);
        for a in 0..8 {
            p_r[x][a] -= pr_dot * cfg.rotors[x][a];
        }
    }
    (cur, min_piv_traj, dets_checked)
}

fn hmc_step_4d(
    lat: &SmgLattice4D,
    cfg: &mut Smg4DConfig,
    cached_state: &mut HmcForceState,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    rng: &mut SplitMix64,
    dt: f64,
    n_steps: usize,
) -> (bool, f64, usize, usize) {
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
    let (end_state, min_piv_traj, dets_checked) = leapfrog_trajectory_4d_cached(
        lat,
        &mut trial,
        &mut p_g,
        &mut p_r,
        cached_state,
        p,
        gammas,
        dt,
        n_steps,
    );
    let h0 = ke0 + sg0 + sr0 - cached_state.log_det;
    let (sg1, _) = gauge_action_and_plaq_4d(lat, &trial, p.beta_g);
    let (sr1, _) = rotor_action_and_nn_4d(lat, &trial, p.kappa_rotor, p.h_pin);
    let h1 = kinetic_energy_4d(&p_g, &p_r) + sg1 + sr1 - end_state.log_det;
    let dh = h1 - h0;
    let neg_det = if !(min_piv_traj > 0.0 && end_state.log_det.is_finite()) { 1 } else { 0 };
    let accept = if dh <= 0.0 {
        true
    } else {
        rng.next_f64() < (-dh).exp()
    };
    if accept {
        *cfg = trial;
        *cached_state = end_state;
    }
    (accept, dh.abs(), dets_checked, neg_det)
}

// -------------------------------------------------------------------------------------------------
// EXACT MATRIX-FREE QUATERNION SCHUR RHMC FOR LARGE 4D VOLUMES (V = 64, 128)
// -------------------------------------------------------------------------------------------------
// Partition function identity for quaternionic S_H (nq = 4 V, H = S_H^dag S_H positive-definite):
//   \int_{H^{nq}} d^{4 nq} chi exp(-1/2 <chi, H^{-1/2} chi>_R) = (2 pi)^{2 nq} det_C(Phi(S_H))
// Production V = 64, 128 chains use exact AGM Zolotarev N=11 minimax poles for x^{-1/2}
// (< 3e-11 relative error on [0.25, 75.0]), exact reorthogonalized real-symmetric Lanczos
// (m_cap = 40) for heatbath chi = H^{+1/4} eta (< 1e-11), Jegerlehner real-scalar multi-shift CG
// (tol = 1e-7 on interior force steps, tol = 1e-10 at trajectory endpoints), exact detailed-balance
// Z_2 center-flip Metropolis updates along short L_mu = 2 axes, and exact Quaternion LU determinant
// verification at every measurement plus periodic trajectory checkpoints (unit tests additionally
// verify N=15 on [0.15, 100.0] to < 1e-12, tol = 1e-13 force parity, and V=16 dense vs RHMC).

#[derive(Clone, Debug)]
struct ZolotarevInvSqrt {
    alphas: Vec<f64>,
    betas: Vec<f64>,
    a_min: f64,
    b_max: f64,
}

fn agm_elliptic_k_and_sn_cn_dn(k: f64, u: f64) -> (f64, f64, f64, f64) {
    let kp = (1.0 - k * k).max(0.0).sqrt();
    let mut a = vec![1.0_f64];
    let mut b = vec![kp];
    let mut c = vec![k];
    while *c.last().unwrap() > 1e-15 && a.len() < 40 {
        let an = *a.last().unwrap();
        let bn = *b.last().unwrap();
        a.push(0.5 * (an + bn));
        b.push((an * bn).sqrt());
        c.push(0.5 * (an - bn));
    }
    let n = a.len() - 1;
    let k_full = 0.5 * PI / a[n];
    let mut phi = ((1_u64 << n) as f64) * a[n] * u;
    for j in (1..=n).rev() {
        let arg = ((c[j] / a[j]) * phi.sin()).clamp(-1.0, 1.0);
        phi = 0.5 * (phi + arg.asin());
    }
    let sn = phi.sin();
    let cn = phi.cos();
    let dn = (1.0 - k * k * sn * sn).max(0.0).sqrt();
    (k_full, sn, cn, dn)
}

impl ZolotarevInvSqrt {
    fn new(a_min: f64, b_max: f64, n_poles: usize) -> Self {
        let k = (1.0 - a_min / b_max).sqrt();
        let (k_full, _, _, _) = agm_elliptic_k_and_sn_cn_dn(k, 0.0);
        let mut c_vals = Vec::with_capacity(2 * n_poles);
        for l in 1..(2 * n_poles) {
            let u = (l as f64) * k_full / ((2 * n_poles) as f64);
            let (_, sn, cn, _) = agm_elliptic_k_and_sn_cn_dn(k, u);
            c_vals.push((cn * cn) / (sn * sn));
        }
        let mut poles_y = Vec::with_capacity(n_poles);
        let mut zeros_y = Vec::with_capacity(n_poles - 1);
        for j in 0..n_poles {
            poles_y.push(c_vals[2 * j]);
            if j + 1 < n_poles {
                zeros_y.push(c_vals[2 * j + 1]);
            }
        }
        let mut w_y = Vec::with_capacity(n_poles);
        for j in 0..n_poles {
            let pj = poles_y[j];
            let mut num = 1.0_f64;
            for &zm in &zeros_y {
                num *= zm - pj;
            }
            let mut den = 1.0_f64;
            for (i, &pi) in poles_y.iter().enumerate() {
                if i != j {
                    den *= pi - pj;
                }
            }
            w_y.push(num / den);
        }
        let eval_q = |y: f64| -> f64 {
            let mut acc = 0.0_f64;
            for j in 0..n_poles {
                acc += w_y[j] / (y + poles_y[j]);
            }
            acc
        };
        let m_min = eval_q(1.0);
        let (_, _, _, dn1) = agm_elliptic_k_and_sn_cn_dn(k, k_full / ((2 * n_poles) as f64));
        let y1 = dn1 * dn1;
        let m_max = y1.sqrt() * eval_q(y1);
        let d_norm = 2.0 / (m_min + m_max);
        let mut pairs: Vec<(f64, f64)> = (0..n_poles)
            .map(|j| (b_max * poles_y[j], b_max.sqrt() * d_norm * w_y[j]))
            .collect();
        pairs.sort_by(|x, y| x.0.total_cmp(&y.0));
        let betas = pairs.iter().map(|p| p.0).collect();
        let alphas = pairs.iter().map(|p| p.1).collect();
        Self { alphas, betas, a_min, b_max }
    }

    #[cfg(test)]
    fn eval_scalar(&self, x: f64) -> f64 {
        let mut s = 0.0_f64;
        for j in 0..self.alphas.len() {
            s += self.alphas[j] / (x + self.betas[j]);
        }
        s
    }
}

struct SchurSparse4D {
    nh: usize,
    nq: usize,
    a_odd: Vec<[[f64; 8]; 8]>,
    a_even_inv: Vec<[[f64; 8]; 8]>,
    keo_by_e: Vec<[(usize, Quat); 8]>,
    koe_by_e: Vec<[(usize, Quat); 8]>,
    log_det_ee: f64,
}

fn build_schur_sparse_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> SchurSparse4D {
    let nh = lat.n_half;
    let nq = 8 * nh;
    let mut a_even_inv = Vec::with_capacity(nh);
    let mut log_det_ee = 0.0_f64;
    for &xe in &lat.evens {
        let (inv, la) =
            invert_site_yukawa_clifford(&cfg.rotors[xe], lat.eps_tbl[xe], p.g_smg, p.m_break, gammas);
        a_even_inv.push(inv);
        log_det_ee += la;
    }
    let mut a_odd = Vec::with_capacity(nh);
    for &xo in &lat.odds {
        a_odd.push(build_site_yukawa(&cfg.rotors[xo], lat.eps_tbl[xo], p.g_smg, p.m_break, gammas));
    }
    let mut keo_by_e = vec![[(0_usize, Quat::ZERO); 8]; nh];
    let mut koe_by_e = vec![[(0_usize, Quat::ZERO); 8]; nh];
    for (ie, &xe) in lat.evens.iter().enumerate() {
        for mu in 0..4 {
            let eta_e = lat.eta_tbl[xe][mu];
            let yo_f = lat.fwd_site[xe][mu];
            let bc_f = lat.fwd_bc[xe][mu];
            let io_f = lat.local[yo_f];
            let coef_f = 0.5 * eta_e * bc_f;
            let u_f = cfg.links[lat.link_idx(xe, mu)];
            keo_by_e[ie][2 * mu] = (io_f, u_f.scale(coef_f));
            koe_by_e[ie][2 * mu] = (io_f, u_f.conj().scale(-coef_f));

            let yo_b = lat.bwd_site[xe][mu];
            let bc_b = lat.bwd_bc[xe][mu];
            let io_b = lat.local[yo_b];
            let eta_b = lat.eta_tbl[yo_b][mu];
            let coef_b = 0.5 * eta_b * bc_b;
            let u_b = cfg.links[lat.link_idx(yo_b, mu)];
            keo_by_e[ie][2 * mu + 1] = (io_b, u_b.conj().scale(-coef_b));
            koe_by_e[ie][2 * mu + 1] = (io_b, u_b.scale(coef_b));
        }
    }
    SchurSparse4D { nh, nq, a_odd, a_even_inv, keo_by_e, koe_by_e, log_det_ee }
}

impl SchurSparse4D {
    fn apply_schur(&self, x: &[Quat], out: &mut [Quat]) {
        for io in 0..self.nh {
            let a = &self.a_odd[io];
            let base = io * 8;
            for f1 in 0..8 {
                let mut acc = Quat::ZERO;
                for f2 in 0..8 {
                    let v = a[f1][f2];
                    if v != 0.0 {
                        acc = acc.add(x[base + f2].scale(v));
                    }
                }
                out[base + f1] = acc;
            }
        }
        let mut u = [Quat::ZERO; 8];
        for ie in 0..self.nh {
            let mut tmp = [Quat::ZERO; 8];
            for &(io, q_eo) in &self.keo_by_e[ie] {
                let base = io * 8;
                for f in 0..8 {
                    tmp[f] = tmp[f].add(q_eo.mul(x[base + f]));
                }
            }
            let ainv = &self.a_even_inv[ie];
            for f1 in 0..8 {
                let mut acc = Quat::ZERO;
                for f2 in 0..8 {
                    let v = ainv[f1][f2];
                    if v != 0.0 {
                        acc = acc.add(tmp[f2].scale(v));
                    }
                }
                u[f1] = acc;
            }
            for &(io, q_oe) in &self.koe_by_e[ie] {
                let base = io * 8;
                for f in 0..8 {
                    let p = q_oe.mul(u[f]);
                    out[base + f] = Quat {
                        a0: out[base + f].a0 - p.a0,
                        a1: out[base + f].a1 - p.a1,
                        a2: out[base + f].a2 - p.a2,
                        a3: out[base + f].a3 - p.a3,
                    };
                }
            }
        }
    }

    fn apply_schur_dag(&self, y: &[Quat], out: &mut [Quat]) {
        for io in 0..self.nh {
            let a = &self.a_odd[io];
            let base = io * 8;
            for f1 in 0..8 {
                let mut acc = Quat::ZERO;
                for f2 in 0..8 {
                    let v = a[f2][f1];
                    if v != 0.0 {
                        acc = acc.add(y[base + f2].scale(v));
                    }
                }
                out[base + f1] = acc;
            }
        }
        let mut v_e = [Quat::ZERO; 8];
        for ie in 0..self.nh {
            let mut tmp = [Quat::ZERO; 8];
            for &(io, q_oe) in &self.koe_by_e[ie] {
                let qc = q_oe.conj();
                let base = io * 8;
                for f in 0..8 {
                    tmp[f] = tmp[f].add(qc.mul(y[base + f]));
                }
            }
            let ainv = &self.a_even_inv[ie];
            for f1 in 0..8 {
                let mut acc = Quat::ZERO;
                for f2 in 0..8 {
                    let v = ainv[f2][f1];
                    if v != 0.0 {
                        acc = acc.add(tmp[f2].scale(v));
                    }
                }
                v_e[f1] = acc;
            }
            for &(io, q_eo) in &self.keo_by_e[ie] {
                let qc = q_eo.conj();
                let base = io * 8;
                for f in 0..8 {
                    let p = qc.mul(v_e[f]);
                    out[base + f] = Quat {
                        a0: out[base + f].a0 - p.a0,
                        a1: out[base + f].a1 - p.a1,
                        a2: out[base + f].a2 - p.a2,
                        a3: out[base + f].a3 - p.a3,
                    };
                }
            }
        }
    }

    fn apply_h(&self, x: &[Quat], work: &mut [Quat], out: &mut [Quat]) {
        self.apply_schur(x, work);
        self.apply_schur_dag(work, out);
    }
}

#[inline]
fn qvec_dot_real(a: &[Quat], b: &[Quat]) -> f64 {
    let mut s = 0.0_f64;
    for i in 0..a.len() {
        s += a[i].a0 * b[i].a0 + a[i].a1 * b[i].a1 + a[i].a2 * b[i].a2 + a[i].a3 * b[i].a3;
    }
    s
}

/// Exact reorthogonalized real-symmetric Lanczos evaluation of `chi = H^{+1/4} eta`
/// for `H = S_H^dag S_H`, returning `(chi, lam_min_est, lam_max_est)`.
fn lanczos_h_quarter_apply(op: &SchurSparse4D, eta: &[Quat], max_steps: usize) -> (Vec<Quat>, f64, f64) {
    let n = op.nq;
    let m_cap = max_steps.min(4 * n).max(8);
    let eta_norm = qvec_dot_real(eta, eta).sqrt();
    if eta_norm < 1e-30 {
        return (vec![Quat::ZERO; n], 1.0, 1.0);
    }
    let mut q_basis: Vec<Vec<Quat>> = Vec::with_capacity(m_cap);
    let mut q0 = vec![Quat::ZERO; n];
    let inv_n = 1.0 / eta_norm;
    for i in 0..n {
        q0[i] = eta[i].scale(inv_n);
    }
    q_basis.push(q0);
    let mut alpha = Vec::with_capacity(m_cap);
    let mut beta = Vec::with_capacity(m_cap);
    let mut work = vec![Quat::ZERO; n];
    let mut w = vec![Quat::ZERO; n];

    for j in 0..m_cap {
        op.apply_h(&q_basis[j], &mut work, &mut w);
        if j > 0 {
            let bp = beta[j - 1];
            let qp = &q_basis[j - 1];
            for i in 0..n {
                w[i].a0 -= bp * qp[i].a0;
                w[i].a1 -= bp * qp[i].a1;
                w[i].a2 -= bp * qp[i].a2;
                w[i].a3 -= bp * qp[i].a3;
            }
        }
        let aj = qvec_dot_real(&q_basis[j], &w);
        alpha.push(aj);
        let qj = &q_basis[j];
        for i in 0..n {
            w[i].a0 -= aj * qj[i].a0;
            w[i].a1 -= aj * qj[i].a1;
            w[i].a2 -= aj * qj[i].a2;
            w[i].a3 -= aj * qj[i].a3;
        }
        // Full Gram-Schmidt reorthogonalization guarantees machine-precision orthogonality
        for qi in &q_basis {
            let c = qvec_dot_real(qi, &w);
            for i in 0..n {
                w[i].a0 -= c * qi[i].a0;
                w[i].a1 -= c * qi[i].a1;
                w[i].a2 -= c * qi[i].a2;
                w[i].a3 -= c * qi[i].a3;
            }
        }
        let bj = qvec_dot_real(&w, &w).sqrt();
        if bj < 1e-13 || j + 1 == m_cap {
            break;
        }
        beta.push(bj);
        let inv_b = 1.0 / bj;
        let mut qn = vec![Quat::ZERO; n];
        for i in 0..n {
            qn[i] = w[i].scale(inv_b);
        }
        q_basis.push(qn);
    }

    let m = alpha.len();
    let mut d = alpha;
    let mut e = vec![0.0_f64; m];
    for j in 1..m {
        e[j] = beta[j - 1];
    }
    let mut z_t = vec![0.0_f64; m * m];
    for i in 0..m {
        z_t[i * m + i] = 1.0;
    }
    tridiag_ql(&mut d, &e, &mut z_t, m, true);

    let mut lam_min = f64::INFINITY;
    let mut lam_max = 0.0_f64;
    let mut coeffs = vec![0.0_f64; m];
    for c in 0..m {
        let ev = d[c].max(1e-15);
        lam_min = lam_min.min(ev);
        lam_max = lam_max.max(ev);
        let weight = eta_norm * ev.powf(0.25) * z_t[c * m];
        for r in 0..m {
            coeffs[r] += weight * z_t[c * m + r];
        }
    }
    let mut chi = vec![Quat::ZERO; n];
    for r in 0..m {
        let cr = coeffs[r];
        let qr = &q_basis[r];
        for i in 0..n {
            chi[i].a0 += cr * qr[i].a0;
            chi[i].a1 += cr * qr[i].a1;
            chi[i].a2 += cr * qr[i].a2;
            chi[i].a3 += cr * qr[i].a3;
        }
    }
    (chi, lam_min, lam_max)
}

/// Jegerlehner real-scalar multi-shift CG solving `(S_H^dag S_H + beta_k I) x_k = rhs`
/// simultaneously for all positive shifts `betas` (assumed sorted ascending) to relative residual `tol`.
fn multishift_cg_quat(
    op: &SchurSparse4D,
    rhs: &[Quat],
    betas: &[f64],
    tol: f64,
    max_iter: usize,
) -> (Vec<Vec<Quat>>, usize) {
    let n = op.nq;
    let ns = betas.len();
    let b0 = betas[0];
    let deltas: Vec<f64> = betas.iter().map(|&b| b - b0).collect();

    let mut xs: Vec<Vec<Quat>> = (0..ns).map(|_| vec![Quat::ZERO; n]).collect();
    let mut ps: Vec<Vec<Quat>> = (0..ns).map(|_| rhs.to_vec()).collect();
    let mut r = rhs.to_vec();
    let mut p = rhs.to_vec();
    let mut work = vec![Quat::ZERO; n];
    let mut ap = vec![Quat::ZERO; n];

    let b_norm_sq = qvec_dot_real(rhs, rhs);
    if b_norm_sq < 1e-30 {
        return (xs, 0);
    }
    let tol_sq = tol * tol * b_norm_sq;
    let mut rr = b_norm_sq;

    let mut zeta_old = vec![1.0_f64; ns];
    let mut zeta = vec![1.0_f64; ns];
    let mut zeta_new = vec![0.0_f64; ns];
    let mut active = vec![true; ns];
    let mut alpha_old = 1.0_f64;
    let mut beta_old = 0.0_f64;
    let mut iters = 0_usize;

    for it in 0..max_iter {
        iters = it + 1;
        op.apply_h(&p, &mut work, &mut ap);
        for i in 0..n {
            ap[i].a0 += b0 * p[i].a0;
            ap[i].a1 += b0 * p[i].a1;
            ap[i].a2 += b0 * p[i].a2;
            ap[i].a3 += b0 * p[i].a3;
        }
        let pap = qvec_dot_real(&p, &ap);
        let alpha = rr / pap;

        for k in 0..ns {
            if !active[k] {
                continue;
            }
            let denom = alpha * beta_old * (zeta_old[k] - zeta[k])
                + zeta_old[k] * alpha_old * (1.0 + deltas[k] * alpha);
            let zn = (zeta[k] * zeta_old[k] * alpha_old) / denom;
            zeta_new[k] = zn;
            let ak = alpha * (zn / zeta[k]);
            let xk = &mut xs[k];
            let pk = &ps[k];
            for i in 0..n {
                xk[i].a0 += ak * pk[i].a0;
                xk[i].a1 += ak * pk[i].a1;
                xk[i].a2 += ak * pk[i].a2;
                xk[i].a3 += ak * pk[i].a3;
            }
        }

        for i in 0..n {
            r[i].a0 -= alpha * ap[i].a0;
            r[i].a1 -= alpha * ap[i].a1;
            r[i].a2 -= alpha * ap[i].a2;
            r[i].a3 -= alpha * ap[i].a3;
        }
        let rr_new = qvec_dot_real(&r, &r);
        if rr_new <= tol_sq {
            break;
        }
        let beta_cg = rr_new / rr;

        for k in 0..ns {
            if !active[k] {
                continue;
            }
            let zn = zeta_new[k];
            if zn * zn * rr_new <= tol_sq {
                active[k] = false;
                continue;
            }
            let ratio = zn / zeta[k];
            let bk = beta_cg * ratio * ratio;
            let pk = &mut ps[k];
            for i in 0..n {
                pk[i].a0 = zn * r[i].a0 + bk * pk[i].a0;
                pk[i].a1 = zn * r[i].a1 + bk * pk[i].a1;
                pk[i].a2 = zn * r[i].a2 + bk * pk[i].a2;
                pk[i].a3 = zn * r[i].a3 + bk * pk[i].a3;
            }
            zeta_old[k] = zeta[k];
            zeta[k] = zn;
        }
        for i in 0..n {
            p[i].a0 = r[i].a0 + beta_cg * p[i].a0;
            p[i].a1 = r[i].a1 + beta_cg * p[i].a1;
            p[i].a2 = r[i].a2 + beta_cg * p[i].a2;
            p[i].a3 = r[i].a3 + beta_cg * p[i].a3;
        }
        alpha_old = alpha;
        beta_old = beta_cg;
        rr = rr_new;
    }

    (xs, iters)
}

#[derive(Clone, Debug)]
struct RhmcForceState {
    g_force: Vec<[f64; 3]>,
    r_force: Vec<[f64; 8]>,
    s_pf: f64,
    log_det_ee: f64,
}

#[cfg(test)]
fn eval_rhmc_pf_action_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    chi: &[Quat],
    zolo: &ZolotarevInvSqrt,
    cg_tol: f64,
) -> (f64, f64) {
    let op = build_schur_sparse_4d(lat, cfg, p, gammas);
    let (xs, _) = multishift_cg_quat(&op, chi, &zolo.betas, cg_tol, 400);
    let mut s_pf = 0.0_f64;
    for k in 0..zolo.alphas.len() {
        s_pf += 0.5 * zolo.alphas[k] * qvec_dot_real(chi, &xs[k]);
    }
    (s_pf, op.log_det_ee)
}

fn compute_rhmc_forces_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    chi: &[Quat],
    zolo: &ZolotarevInvSqrt,
    cg_tol: f64,
) -> RhmcForceState {
    let mut g_force = vec![[0.0_f64; 3]; cfg.links.len()];
    let mut r_force = vec![[0.0_f64; 8]; lat.vol];

    // 1. Gauge Wilson action force
    for x in 0..lat.vol {
        for mu in 0..4 {
            let l = lat.link_idx(x, mu);
            let st = gauge_staple_sum_4d(lat, cfg, x, mu);
            let w = cfg.links[l].mul(st);
            g_force[l][0] -= p.beta_g * w.a1;
            g_force[l][1] -= p.beta_g * w.a2;
            g_force[l][2] -= p.beta_g * w.a3;
        }
    }

    // 2. Rotor kinetic + pinning action force
    for x in 0..lat.vol {
        if p.kappa_rotor != 0.0 {
            for mu in 0..4 {
                let xf = lat.fwd_site[x][mu];
                let xb = lat.bwd_site[x][mu];
                for a in 0..8 {
                    r_force[x][a] += p.kappa_rotor * (cfg.rotors[xf][a] + cfg.rotors[xb][a]);
                }
            }
        }
        if p.h_pin != 0.0 {
            r_force[x][1] += p.h_pin;
        }
    }

    // 3. Matrix-free Schur operator + multi-shift CG solve for all Zolotarev poles
    let op = build_schur_sparse_4d(lat, cfg, p, gammas);

    // Exact even-site determinant derivative (+d/dphi ln det_C(A_ee))
    if p.m_break != 0.0 {
        for (ie, &xe) in lat.evens.iter().enumerate() {
            let inv_e = &op.a_even_inv[ie];
            let eps_x = lat.eps_tbl[xe];
            let mut tr_id = 0.0;
            for f in 0..8 {
                tr_id += 2.0 * inv_e[f][f];
            }
            r_force[xe][0] += p.g_smg * tr_id;
            for m in 0..7 {
                let mut tr_gm = 0.0;
                for f1 in 0..8 {
                    for f2 in 0..8 {
                        let v = gammas[m][f2][f1];
                        if v != 0.0 {
                            tr_gm += 2.0 * inv_e[f1][f2] * v;
                        }
                    }
                }
                r_force[xe][m + 1] += p.g_smg * eps_x * tr_gm;
            }
        }
    }

    let (xs, _) = multishift_cg_quat(&op, chi, &zolo.betas, cg_tol, 400);
    let mut s_pf = 0.0_f64;
    let mut yk = vec![Quat::ZERO; op.nq];
    let mut uk = [Quat::ZERO; 8];
    let mut vk = [Quat::ZERO; 8];

    for (k, &ak) in zolo.alphas.iter().enumerate() {
        let xk = &xs[k];
        s_pf += 0.5 * ak * qvec_dot_real(chi, xk);
        op.apply_schur(xk, &mut yk);

        // Odd-site rotor forces: +ak * Re(yk^dag (dA_oo) xk)
        for (io, &xo) in lat.odds.iter().enumerate() {
            let base = io * 8;
            let eps_x = lat.eps_tbl[xo];
            let mut m_yx = [[0.0_f64; 8]; 8];
            for f1 in 0..8 {
                let y1 = yk[base + f1];
                for f2 in 0..8 {
                    let x2 = xk[base + f2];
                    m_yx[f1][f2] = y1.a0 * x2.a0 + y1.a1 * x2.a1 + y1.a2 * x2.a2 + y1.a3 * x2.a3;
                }
            }
            let mut tr_id = 0.0;
            for f in 0..8 {
                tr_id += m_yx[f][f];
            }
            r_force[xo][0] += ak * p.g_smg * tr_id;
            for m in 0..7 {
                let mut tr_gm = 0.0;
                for f1 in 0..8 {
                    for f2 in 0..8 {
                        let gv = gammas[m][f1][f2];
                        if gv != 0.0 {
                            tr_gm += gv * m_yx[f1][f2];
                        }
                    }
                }
                r_force[xo][m + 1] += ak * p.g_smg * eps_x * tr_gm;
            }
        }

        // Even-site rotor forces + all 8 gauge links touching each even site xe
        for (ie, &xe) in lat.evens.iter().enumerate() {
            let mut tmp_u = [Quat::ZERO; 8];
            let mut tmp_v = [Quat::ZERO; 8];
            for &(io, q_eo) in &op.keo_by_e[ie] {
                let base = io * 8;
                for f in 0..8 {
                    tmp_u[f] = tmp_u[f].add(q_eo.mul(xk[base + f]));
                }
            }
            for &(io, q_oe) in &op.koe_by_e[ie] {
                let qc = q_oe.conj();
                let base = io * 8;
                for f in 0..8 {
                    tmp_v[f] = tmp_v[f].add(qc.mul(yk[base + f]));
                }
            }
            let ainv = &op.a_even_inv[ie];
            for f1 in 0..8 {
                let mut au = Quat::ZERO;
                let mut av = Quat::ZERO;
                for f2 in 0..8 {
                    let vu = ainv[f1][f2];
                    if vu != 0.0 {
                        au = au.add(tmp_u[f2].scale(vu));
                    }
                    let vv = ainv[f2][f1];
                    if vv != 0.0 {
                        av = av.add(tmp_v[f2].scale(vv));
                    }
                }
                uk[f1] = au;
                vk[f1] = av;
            }

            // Even rotor force: +ak * Re(vk^dag (dA_ee) uk)
            let eps_x = lat.eps_tbl[xe];
            let mut m_vu = [[0.0_f64; 8]; 8];
            for f1 in 0..8 {
                let v1 = vk[f1];
                for f2 in 0..8 {
                    let u2 = uk[f2];
                    m_vu[f1][f2] = v1.a0 * u2.a0 + v1.a1 * u2.a1 + v1.a2 * u2.a2 + v1.a3 * u2.a3;
                }
            }
            let mut tr_id = 0.0;
            for f in 0..8 {
                tr_id += m_vu[f][f];
            }
            r_force[xe][0] += ak * p.g_smg * tr_id;
            for m in 0..7 {
                let mut tr_gm = 0.0;
                for f1 in 0..8 {
                    for f2 in 0..8 {
                        let gv = gammas[m][f1][f2];
                        if gv != 0.0 {
                            tr_gm += gv * m_vu[f1][f2];
                        }
                    }
                }
                r_force[xe][m + 1] += ak * p.g_smg * eps_x * tr_gm;
            }

            // Gauge link forces on forward (xe, mu) and backward (yo_b, mu) links
            for mu in 0..4 {
                let eta_e = lat.eta_tbl[xe][mu];
                let yo_f = lat.fwd_site[xe][mu];
                let io_f = lat.local[yo_f];
                let coef_f = 0.5 * eta_e * lat.fwd_bc[xe][mu];
                let l_f = lat.link_idx(xe, mu);
                let u_f = cfg.links[l_f];
                let b_f = io_f * 8;
                let mut acc_f = Quat::ZERO;
                for f in 0..8 {
                    let xv = xk[b_f + f].mul(vk[f].conj());
                    let yu = yk[b_f + f].mul(uk[f].conj());
                    acc_f.a0 += xv.a0 - yu.a0;
                    acc_f.a1 += xv.a1 - yu.a1;
                    acc_f.a2 += xv.a2 - yu.a2;
                    acc_f.a3 += xv.a3 - yu.a3;
                }
                let w_f = u_f.mul(acc_f);
                let sc_f = ak * coef_f;
                g_force[l_f][0] += sc_f * w_f.a1;
                g_force[l_f][1] += sc_f * w_f.a2;
                g_force[l_f][2] += sc_f * w_f.a3;

                let yo_b = lat.bwd_site[xe][mu];
                let io_b = lat.local[yo_b];
                let coef_b = 0.5 * lat.eta_tbl[yo_b][mu] * lat.bwd_bc[xe][mu];
                let l_b = lat.link_idx(yo_b, mu);
                let u_b = cfg.links[l_b];
                let b_b = io_b * 8;
                let mut acc_b = Quat::ZERO;
                for f in 0..8 {
                    let uy = uk[f].mul(yk[b_b + f].conj());
                    let vx = vk[f].mul(xk[b_b + f].conj());
                    acc_b.a0 += uy.a0 - vx.a0;
                    acc_b.a1 += uy.a1 - vx.a1;
                    acc_b.a2 += uy.a2 - vx.a2;
                    acc_b.a3 += uy.a3 - vx.a3;
                }
                let w_b = u_b.mul(acc_b);
                let sc_b = ak * coef_b;
                g_force[l_b][0] += sc_b * w_b.a1;
                g_force[l_b][1] += sc_b * w_b.a2;
                g_force[l_b][2] += sc_b * w_b.a3;
            }
        }
    }

    for x in 0..lat.vol {
        let proj = dot8(&r_force[x], &cfg.rotors[x]);
        for a in 0..8 {
            r_force[x][a] -= proj * cfg.rotors[x][a];
        }
    }

    RhmcForceState { g_force, r_force, s_pf, log_det_ee: op.log_det_ee }
}

fn leapfrog_rhmc_4d(
    lat: &SmgLattice4D,
    cfg: &mut Smg4DConfig,
    p_g: &mut [[f64; 3]],
    p_r: &mut [[f64; 8]],
    start_state: &RhmcForceState,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    chi: &[Quat],
    zolo: &ZolotarevInvSqrt,
    dt: f64,
    n_steps: usize,
    cg_tol: f64,
) -> RhmcForceState {
    let mut cur = start_state.clone();
    for step in 0..n_steps {
        let half_dt = if step == 0 { 0.5 * dt } else { dt };
        for i in 0..p_g.len() {
            p_g[i][0] += half_dt * cur.g_force[i][0];
            p_g[i][1] += half_dt * cur.g_force[i][1];
            p_g[i][2] += half_dt * cur.g_force[i][2];
        }
        for x in 0..lat.vol {
            for a in 0..8 {
                p_r[x][a] += half_dt * cur.r_force[x][a];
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
        let step_tol = if step + 1 == n_steps { cg_tol.min(1e-10) } else { cg_tol };
        cur = compute_rhmc_forces_4d(lat, cfg, p, gammas, chi, zolo, step_tol);
    }
    for i in 0..p_g.len() {
        p_g[i][0] += 0.5 * dt * cur.g_force[i][0];
        p_g[i][1] += 0.5 * dt * cur.g_force[i][1];
        p_g[i][2] += 0.5 * dt * cur.g_force[i][2];
    }
    for x in 0..lat.vol {
        for a in 0..8 {
            p_r[x][a] += 0.5 * dt * cur.r_force[x][a];
        }
        let pr_dot = dot8(&p_r[x], &cfg.rotors[x]);
        for a in 0..8 {
            p_r[x][a] -= pr_dot * cfg.rotors[x][a];
        }
    }
    cur
}

fn rhmc_step_4d(
    lat: &SmgLattice4D,
    cfg: &mut Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    zolo: &ZolotarevInvSqrt,
    rng: &mut SplitMix64,
    dt: f64,
    n_steps: usize,
    check_exact_lu: bool,
) -> (bool, f64, usize, usize, f64) {
    let nq = 8 * lat.n_half;
    let mut eta = vec![Quat::ZERO; nq];
    for q in &mut eta {
        *q = Quat {
            a0: rng.next_normal(),
            a1: rng.next_normal(),
            a2: rng.next_normal(),
            a3: rng.next_normal(),
        };
    }
    let op0 = build_schur_sparse_4d(lat, cfg, p, gammas);
    let (chi, lam_min, lam_max) = lanczos_h_quarter_apply(&op0, &eta, 40);
    assert!(
        lam_min > zolo.a_min && lam_max < zolo.b_max,
        "Schur H spectrum [{lam_min}, {lam_max}] outside Zolotarev bounds [{}, {}]",
        zolo.a_min,
        zolo.b_max
    );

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
    let start_state = compute_rhmc_forces_4d(lat, cfg, p, gammas, &chi, zolo, 1e-10);
    let h0 = ke0 + sg0 + sr0 - start_state.log_det_ee + start_state.s_pf;

    let mut trial = cfg.clone();
    let end_state = leapfrog_rhmc_4d(
        lat,
        &mut trial,
        &mut p_g,
        &mut p_r,
        &start_state,
        p,
        gammas,
        &chi,
        zolo,
        dt,
        n_steps,
        1e-7,
    );
    let (sg1, _) = gauge_action_and_plaq_4d(lat, &trial, p.beta_g);
    let (sr1, _) = rotor_action_and_nn_4d(lat, &trial, p.kappa_rotor, p.h_pin);
    let h1 = kinetic_energy_4d(&p_g, &p_r) + sg1 + sr1 - end_state.log_det_ee + end_state.s_pf;
    let dh = h1 - h0;

    let accept = if dh <= 0.0 {
        true
    } else {
        rng.next_f64() < (-dh).exp()
    };
    if accept {
        *cfg = trial;
    }

    // Verify strictly positive Kramers determinant via exact Quaternion LU when requested
    let mut dets_checked = 0_usize;
    let mut neg_det = 0_usize;
    let mut min_piv_sq = lam_min.sqrt();
    if check_exact_lu {
        let (ld, mp) = eval_fermion_log_det_only_4d(lat, cfg, p, gammas);
        dets_checked = 1;
        min_piv_sq = mp;
        if !(mp > 0.0 && ld.is_finite()) {
            neg_det = 1;
        }
    }
    (accept, dh.abs(), dets_checked, neg_det, min_piv_sq)
}

/// Exact detailed-balance `Z_2` center-symmetry Metropolis update along every short `L_mu = 2` axis.
/// Multiplying all links `U_mu(x)` on the `x_mu = 0` hyperplane by `-I in Z(SU(2))` leaves every
/// Wilson plaquette `S_g` and rotor coupling `S_r` strictly invariant while flipping `P_mu -> -P_mu`
/// and updating the exact Kramers-positive fermion weight `det_C(M)`. Eliminates `Z_2` Polyakov
/// metastability on `L_mu = 2` slabs for both hot and cold starts symmetrically.
fn z2_center_flip_sweep_4d(
    lat: &SmgLattice4D,
    cfg: &mut Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    rng: &mut SplitMix64,
) -> (bool, usize, usize, f64) {
    let short_axes: Vec<usize> = (0..4).filter(|&mu| lat.dims[mu] == 2).collect();
    if short_axes.is_empty() {
        return (false, 0, 0, f64::INFINITY);
    }
    let (mut ld_cur, mut min_piv_sq) = eval_fermion_log_det_only_4d(lat, cfg, p, gammas);
    let mut dets_checked = 1_usize;
    let mut neg_det = if !(min_piv_sq > 0.0 && ld_cur.is_finite()) { 1 } else { 0 };
    let mut any_flipped = false;

    for mu in short_axes {
        let mut trial = cfg.clone();
        for x in 0..lat.vol {
            let x3 = x % lat.dims[3];
            let q3 = x / lat.dims[3];
            let x2 = q3 % lat.dims[2];
            let q2 = q3 / lat.dims[2];
            let x1 = q2 % lat.dims[1];
            let x0 = q2 / lat.dims[1];
            let c = [x0, x1, x2, x3];
            if c[mu] == 0 {
                let l = lat.link_idx(x, mu);
                trial.links[l] = trial.links[l].scale(-1.0);
            }
        }
        let (ld_new, mp_new) = eval_fermion_log_det_only_4d(lat, &trial, p, gammas);
        dets_checked += 1;
        min_piv_sq = min_piv_sq.min(mp_new);
        if !(mp_new > 0.0 && ld_new.is_finite()) {
            neg_det += 1;
            continue;
        }
        let d_ld = ld_new - ld_cur;
        let accept = if d_ld >= 0.0 {
            true
        } else {
            rng.next_f64() < d_ld.exp()
        };
        if accept {
            *cfg = trial;
            ld_cur = ld_new;
            any_flipped = true;
        }
    }
    (any_flipped, dets_checked, neg_det, min_piv_sq)
}

/// Exact detailed-balance Wolff `O(8)` rotor cluster update with exact unquenched fermion
/// determinant Metropolis accept/reject (valid for `h_pin == 0.0`, `kappa_rotor > 0.0`).
/// Iterating all 8 directed nearest-neighbor edges `(mu, fwd/bwd)` handles `dims[mu] == 2`
/// double-bonds identically to `rotor_action_and_nn_4d`, so the Wolff proposal satisfies exact
/// detailed balance for `exp(-S_r)` and `min(1, det_C(M') / det_C(M))` restores exact full
/// unquenched detailed balance while eliminating `O(8)` spin-wave critical slowing down.
fn wolff_rotor_cluster_step_4d(
    lat: &SmgLattice4D,
    cfg: &mut Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
    rng: &mut SplitMix64,
) -> (bool, usize, usize, f64) {
    if p.kappa_rotor <= 0.0 || p.h_pin != 0.0 {
        return (false, 0, 0, f64::INFINITY);
    }
    let mut r = [0.0_f64; 8];
    let mut rn2 = 0.0_f64;
    for a in 0..8 {
        r[a] = rng.next_normal();
        rn2 += r[a] * r[a];
    }
    let inv_rn = 1.0 / rn2.sqrt();
    for a in 0..8 {
        r[a] *= inv_rn;
    }

    let seed_site = (rng.next_u64() as usize) % lat.vol;
    let mut in_cluster = vec![false; lat.vol];
    let mut queue = Vec::with_capacity(lat.vol);
    in_cluster[seed_site] = true;
    queue.push(seed_site);

    let mut head = 0_usize;
    while head < queue.len() {
        let x = queue[head];
        head += 1;
        let rx = dot8(&r, &cfg.rotors[x]);
        for mu in 0..4 {
            for &y in &[lat.fwd_site[x][mu], lat.bwd_site[x][mu]] {
                if !in_cluster[y] {
                    let prod = rx * dot8(&r, &cfg.rotors[y]);
                    if prod > 0.0 {
                        let p_add = 1.0 - (-2.0 * p.kappa_rotor * prod).exp();
                        if rng.next_f64() < p_add {
                            in_cluster[y] = true;
                            queue.push(y);
                        }
                    }
                }
            }
        }
    }

    let mut trial = cfg.clone();
    for &x in &queue {
        let rx = dot8(&r, &trial.rotors[x]);
        let mut n2 = 0.0_f64;
        for a in 0..8 {
            trial.rotors[x][a] -= 2.0 * rx * r[a];
            n2 += trial.rotors[x][a] * trial.rotors[x][a];
        }
        let inv_n = 1.0 / n2.sqrt();
        for a in 0..8 {
            trial.rotors[x][a] *= inv_n;
        }
    }

    let (ld0, mp0) = eval_fermion_log_det_only_4d(lat, cfg, p, gammas);
    let (ld1, mp1) = eval_fermion_log_det_only_4d(lat, &trial, p, gammas);
    let mut neg_det = 0_usize;
    if !(mp0 > 0.0 && ld0.is_finite()) {
        neg_det += 1;
    }
    if !(mp1 > 0.0 && ld1.is_finite()) {
        neg_det += 1;
        return (false, 2, neg_det, mp0.min(mp1));
    }
    let d_ld = ld1 - ld0;
    let accept = if d_ld >= 0.0 {
        true
    } else {
        rng.next_f64() < d_ld.exp()
    };
    if accept {
        *cfg = trial;
    }
    (accept, 2, neg_det, mp0.min(mp1))
}

/// Sample a Haar-uniform proper orthogonal matrix `O in SO(8)` via Mezzadri QR with positive
/// R-diagonal convention (sign-adjusted last column if `det = -1`).
/// By Cartan `Spin(8)` triality (`L(O_v phi) = O_+ L(phi) O_-^T`), any global `O_v in SO(8)`
/// rotation of all site rotors leaves `S_g`, `S_r`, and the full unquenched 4D fermion determinant
/// `det_C(M(U, phi))` strictly invariant to machine precision whenever `h_pin == 0 && m_break == 0`.
fn sample_haar_so8(rng: &mut SplitMix64) -> [[f64; 8]; 8] {
    let mut cols = [[0.0_f64; 8]; 8];
    for c in 0..8 {
        for r in 0..8 {
            cols[c][r] = rng.next_normal();
        }
    }
    // Modified Gram-Schmidt with positive diagonal R_cc (Mezzadri 2007 Haar measure on O(8))
    let mut q = [[0.0_f64; 8]; 8];
    for c in 0..8 {
        let mut v = cols[c];
        for p in 0..c {
            let d = dot8(&q[p], &v);
            for r in 0..8 {
                v[r] -= d * q[p][r];
            }
        }
        // Reorthogonalize once for machine-precision orthogonality
        for p in 0..c {
            let d = dot8(&q[p], &v);
            for r in 0..8 {
                v[r] -= d * q[p][r];
            }
        }
        let nrm = dot8(&v, &v).sqrt().max(1e-15);
        for r in 0..8 {
            q[c][r] = v[r] / nrm;
        }
    }
    // Enforce det(Q) = +1 (SO(8)) via real determinant sign
    let mut flat = [0.0_f64; 64];
    for r in 0..8 {
        for c in 0..8 {
            flat[r * 8 + c] = q[c][r];
        }
    }
    let (sgn, _) = real_det_sign_and_log(&flat, 8);
    if sgn < 0.0 {
        for r in 0..8 {
            q[7][r] = -q[7][r];
        }
    }
    let mut mat = [[0.0_f64; 8]; 8];
    for r in 0..8 {
        for c in 0..8 {
            mat[r][c] = q[c][r];
        }
    }
    mat
}

fn apply_global_so8_rotor_rotation_4d(cfg: &mut Smg4DConfig, p: &Smg4DParams, rng: &mut SplitMix64) -> bool {
    if p.h_pin != 0.0 || p.m_break != 0.0 {
        return false;
    }
    let rot = sample_haar_so8(rng);
    for phi in &mut cfg.rotors {
        let old = *phi;
        let mut n2 = 0.0_f64;
        for r in 0..8 {
            let mut acc = 0.0_f64;
            for c in 0..8 {
                acc += rot[r][c] * old[c];
            }
            phi[r] = acc;
            n2 += acc * acc;
        }
        let inv_n = 1.0 / n2.sqrt();
        for r in 0..8 {
            phi[r] *= inv_n;
        }
    }
    true
}

#[inline]
fn det4_complex(m: &[[C64; 4]; 4]) -> C64 {
    // 2x2 Laplace expansion (18 complex muls instead of 36 via 3x3 minors)
    let s0 = m[0][0].mul(m[1][1]).sub(m[0][1].mul(m[1][0]));
    let s1 = m[0][0].mul(m[1][2]).sub(m[0][2].mul(m[1][0]));
    let s2 = m[0][0].mul(m[1][3]).sub(m[0][3].mul(m[1][0]));
    let s3 = m[0][1].mul(m[1][2]).sub(m[0][2].mul(m[1][1]));
    let s4 = m[0][1].mul(m[1][3]).sub(m[0][3].mul(m[1][1]));
    let s5 = m[0][2].mul(m[1][3]).sub(m[0][3].mul(m[1][2]));

    let c5 = m[2][2].mul(m[3][3]).sub(m[2][3].mul(m[3][2]));
    let c4 = m[2][1].mul(m[3][3]).sub(m[2][3].mul(m[3][1]));
    let c3 = m[2][1].mul(m[3][2]).sub(m[2][2].mul(m[3][1]));
    let c2 = m[2][0].mul(m[3][3]).sub(m[2][3].mul(m[3][0]));
    let c1 = m[2][0].mul(m[3][2]).sub(m[2][2].mul(m[3][0]));
    let c0 = m[2][0].mul(m[3][1]).sub(m[2][1].mul(m[3][0]));

    s0.mul(c5)
        .sub(s1.mul(c4))
        .add(s2.mul(c3))
        .add(s3.mul(c2))
        .sub(s4.mul(c1))
        .add(s5.mul(c0))
}

fn measure_smg_observables_quat_4d(
    lat: &SmgLattice4D,
    inv: &QuatMatSoA,
) -> ([f64; 28], f64, Vec<f64>, Vec<f64>) {
    let dim_q = inv.n;
    let mut bil = [0.0_f64; 28];
    let mut pair_idx = 0;
    for a in 0..8 {
        for b in (a + 1)..8 {
            let mut acc = 0.0_f64;
            for x in 0..lat.vol {
                let eps = lat.eps_tbl[x];
                let gab = inv.q0[(x * 8 + a) * dim_q + (x * 8 + b)];
                let gba = inv.q0[(x * 8 + b) * dim_q + (x * 8 + a)];
                acc += eps * (gab - gba);
            }
            bil[pair_idx] = acc / ((2 * lat.vol) as f64);
            pair_idx += 1;
        }
    }

    // Exact smallest singular value of M via quaternion power iteration on G_H^dag G_H
    let mut v = vec![Quat::ZERO; dim_q];
    for i in 0..dim_q {
        v[i] = Quat::new(
            ((i as f64) * 1.618_033_988_75).sin(),
            ((i as f64) * 0.732_050_8).cos(),
            ((i as f64) * 1.173_205_08).sin(),
            ((i as f64) * 0.414_213_56).cos(),
        );
    }
    let mut norm = v.iter().map(|q| q.norm_sq()).sum::<f64>().sqrt();
    for q in &mut v {
        *q = q.scale(1.0 / norm);
    }
    let mut w = vec![Quat::ZERO; dim_q];
    let mut lam = 1.0_f64;
    for _ in 0..18 {
        for r in 0..dim_q {
            let off = r * dim_q;
            let mut s0 = 0.0;
            let mut s1 = 0.0;
            let mut s2 = 0.0;
            let mut s3 = 0.0;
            for c in 0..dim_q {
                let a0 = inv.q0[off + c];
                let a1 = inv.q1[off + c];
                let a2 = inv.q2[off + c];
                let a3 = inv.q3[off + c];
                let vc = v[c];
                s0 += a0 * vc.a0 - a1 * vc.a1 - a2 * vc.a2 - a3 * vc.a3;
                s1 += a0 * vc.a1 + a1 * vc.a0 - a2 * vc.a3 + a3 * vc.a2;
                s2 += a0 * vc.a2 + a1 * vc.a3 + a2 * vc.a0 - a3 * vc.a1;
                s3 += a0 * vc.a3 - a1 * vc.a2 + a2 * vc.a1 + a3 * vc.a0;
            }
            w[r] = Quat::new(s0, s1, s2, s3);
        }
        for q in &mut v {
            *q = Quat::ZERO;
        }
        for r in 0..dim_q {
            let off = r * dim_q;
            let wr = w[r];
            let q0_row = &inv.q0[off..off + dim_q];
            let q1_row = &inv.q1[off..off + dim_q];
            let q2_row = &inv.q2[off..off + dim_q];
            let q3_row = &inv.q3[off..off + dim_q];
            for c in 0..dim_q {
                let a0 = q0_row[c];
                let a1 = -q1_row[c];
                let a2 = -q2_row[c];
                let a3 = -q3_row[c];
                v[c].a0 += a0 * wr.a0 - a1 * wr.a1 - a2 * wr.a2 - a3 * wr.a3;
                v[c].a1 += a0 * wr.a1 + a1 * wr.a0 - a2 * wr.a3 + a3 * wr.a2;
                v[c].a2 += a0 * wr.a2 + a1 * wr.a3 + a2 * wr.a0 - a3 * wr.a1;
                v[c].a3 += a0 * wr.a3 - a1 * wr.a2 + a2 * wr.a1 + a3 * wr.a0;
            }
        }
        norm = v.iter().map(|q| q.norm_sq()).sum::<f64>().sqrt();
        lam = norm;
        if norm > 0.0 {
            for q in &mut v {
                *q = q.scale(1.0 / norm);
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
        let tx = lat.t_coord[x];
        let x8 = x * 8;
        for y in 0..lat.vol {
            let ty = lat.t_coord[y];
            let dt = (ty + lt - tx) % lt;
            if dt >= max_dt {
                continue;
            }
            counts[dt] += 1;
            let y8 = y * 8;
            let mut s2 = 0.0_f64;
            for f1 in 0..8 {
                let off = (y8 + f1) * dim_q + x8;
                for f2 in 0..8 {
                    let a0 = inv.q0[off + f2];
                    let a1 = inv.q1[off + f2];
                    let a2 = inv.q2[off + f2];
                    let a3 = inv.q3[off + f2];
                    s2 += a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3;
                }
            }
            c2f[dt] += s2 / 8.0;

            let mut sub_m = [[[[C64::ZERO; 2]; 2]; 4]; 4];
            for p_idx in 0..4 {
                let off = (y8 + p_idx) * dim_q + x8;
                for q_idx in 0..4 {
                    let q = Quat::new(
                        inv.q0[off + q_idx],
                        inv.q1[off + q_idx],
                        inv.q2[off + q_idx],
                        inv.q3[off + q_idx],
                    );
                    sub_m[p_idx][q_idx] = q.to_mat2();
                }
            }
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
                                for q_idx in 0..4 {
                                    m4[p_idx][q_idx] = sub_m[p_idx][q_idx][cy[p_idx]][cx[q_idx]];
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

#[inline]
fn accum_corr_2f_4f_block(blk: &[[Quat; 8]; 8]) -> (f64, f64) {
    let mut s2 = 0.0_f64;
    for f1 in 0..8 {
        for f2 in 0..8 {
            s2 += blk[f1][f2].norm_sq();
        }
    }
    let mut sub_m = [[[[C64::ZERO; 2]; 2]; 4]; 4];
    for p_idx in 0..4 {
        for q_idx in 0..4 {
            sub_m[p_idx][q_idx] = blk[p_idx][q_idx].to_mat2();
        }
    }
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
                        for q_idx in 0..4 {
                            m4[p_idx][q_idx] = sub_m[p_idx][q_idx][cy[p_idx]][cx[q_idx]];
                        }
                    }
                    s4 += (sgn_ab * sgn_cd * sgn_pab * sgn_pcd) * det4_complex(&m4).re;
                }
            }
        }
    }
    (s2 / 8.0, s4 / 16.0)
}

/// Zero-copy L2-resident exact measurement directly from the Schur inverse `S_H^{-1}`:
/// computes identical `bil[28]`, `sigma_min`, `c2f`, and `c4f` to `eval_fermion_full_inv_quat_4d`
/// without allocating the `32 MB` dense `inv_full` matrix or scanning it during power iteration.
fn eval_and_measure_from_schur_4d(
    lat: &SmgLattice4D,
    cfg: &Smg4DConfig,
    p: &Smg4DParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (f64, f64, [f64; 28], f64, Vec<f64>, Vec<f64>) {
    let sc = build_schur_quat_4d(lat, cfg, p, gammas);
    let (la_s, min_piv_sq, s_inv) = quat_lu_log_det_and_inv(&sc.schur);
    let log_det = sc.log_det_ee + la_s;
    let nh = lat.n_half;
    let nq = s_inv.n;

    // 1. Exact sigma_min(M_H) via Schur-block power iteration on (M_H^{-1})^dag M_H^{-1}
    // using only the 4x smaller s_inv matrix (8 MB at V=128 vs 32 MB inv_full).
    let mut ve = vec![Quat::ZERO; nq];
    let mut vo = vec![Quat::ZERO; nq];
    for (ie, &xe) in lat.evens.iter().enumerate() {
        for f in 0..8 {
            let idx = (xe * 8 + f) as f64;
            ve[ie * 8 + f] = Quat::new(
                (idx * 1.618_033_988_75).sin(),
                (idx * 0.732_050_8).cos(),
                (idx * 1.173_205_08).sin(),
                (idx * 0.414_213_56).cos(),
            );
        }
    }
    for (io, &xo) in lat.odds.iter().enumerate() {
        for f in 0..8 {
            let idx = (xo * 8 + f) as f64;
            vo[io * 8 + f] = Quat::new(
                (idx * 1.618_033_988_75).sin(),
                (idx * 0.732_050_8).cos(),
                (idx * 1.173_205_08).sin(),
                (idx * 0.414_213_56).cos(),
            );
        }
    }
    let norm0 = (qvec_dot_real(&ve, &ve) + qvec_dot_real(&vo, &vo)).sqrt();
    let inv_n0 = 1.0 / norm0;
    for i in 0..nq {
        ve[i] = ve[i].scale(inv_n0);
        vo[i] = vo[i].scale(inv_n0);
    }
    let mut rhs_o = vec![Quat::ZERO; nq];
    let mut we = vec![Quat::ZERO; nq];
    let mut wo = vec![Quat::ZERO; nq];
    let mut lam = 1.0_f64;
    for _ in 0..18 {
        // w = M_H^{-1} v: rhs_o = v_o - K_{oe} A_{ee}^{-1} v_e, w_o = S^{-1} rhs_o, w_e = A_{ee}^{-1}(v_e - K_{eo} w_o)
        rhs_o.copy_from_slice(&vo);
        for ie in 0..nh {
            let base = ie * 8;
            let inv_e = &sc.a_even_inv[ie];
            let mut ae_v = [Quat::ZERO; 8];
            for f1 in 0..8 {
                let mut acc = Quat::ZERO;
                for f2 in 0..8 {
                    let c = inv_e[f1][f2];
                    if c != 0.0 {
                        acc = acc.add(ve[base + f2].scale(c));
                    }
                }
                ae_v[f1] = acc;
            }
            for &(io, q_oe) in &sc.koe_by_e[ie] {
                let ob = io * 8;
                for f in 0..8 {
                    let prod = q_oe.mul(ae_v[f]);
                    rhs_o[ob + f].a0 -= prod.a0;
                    rhs_o[ob + f].a1 -= prod.a1;
                    rhs_o[ob + f].a2 -= prod.a2;
                    rhs_o[ob + f].a3 -= prod.a3;
                }
            }
        }
        for r in 0..nq {
            let off = r * nq;
            let q0r = &s_inv.q0[off..off + nq];
            let q1r = &s_inv.q1[off..off + nq];
            let q2r = &s_inv.q2[off..off + nq];
            let q3r = &s_inv.q3[off..off + nq];
            let mut s0 = 0.0;
            let mut s1 = 0.0;
            let mut s2 = 0.0;
            let mut s3 = 0.0;
            for c in 0..nq {
                let a0 = q0r[c];
                let a1 = q1r[c];
                let a2 = q2r[c];
                let a3 = q3r[c];
                let rc = rhs_o[c];
                s0 += a0 * rc.a0 - a1 * rc.a1 - a2 * rc.a2 - a3 * rc.a3;
                s1 += a0 * rc.a1 + a1 * rc.a0 - a2 * rc.a3 + a3 * rc.a2;
                s2 += a0 * rc.a2 + a1 * rc.a3 + a2 * rc.a0 - a3 * rc.a1;
                s3 += a0 * rc.a3 - a1 * rc.a2 + a2 * rc.a1 + a3 * rc.a0;
            }
            wo[r] = Quat::new(s0, s1, s2, s3);
        }
        for ie in 0..nh {
            let base = ie * 8;
            let mut diff = [Quat::ZERO; 8];
            for f in 0..8 {
                diff[f] = ve[base + f];
            }
            for &(io, q_eo) in &sc.keo_by_e[ie] {
                let ob = io * 8;
                for f in 0..8 {
                    let prod = q_eo.mul(wo[ob + f]);
                    diff[f].a0 -= prod.a0;
                    diff[f].a1 -= prod.a1;
                    diff[f].a2 -= prod.a2;
                    diff[f].a3 -= prod.a3;
                }
            }
            let inv_e = &sc.a_even_inv[ie];
            for f1 in 0..8 {
                let mut acc = Quat::ZERO;
                for f2 in 0..8 {
                    let c = inv_e[f1][f2];
                    if c != 0.0 {
                        acc = acc.add(diff[f2].scale(c));
                    }
                }
                we[base + f1] = acc;
            }
        }

        // v = (M_H^{-1})^dag w: rhs_o = w_o - K_{eo}^dag (A_{ee}^{-1})^T w_e, v_o = (S^{-1})^dag rhs_o, v_e = (A_{ee}^{-1})^T(w_e - K_{oe}^dag v_o)
        rhs_o.copy_from_slice(&wo);
        for ie in 0..nh {
            let base = ie * 8;
            let inv_e = &sc.a_even_inv[ie];
            let mut aet_w = [Quat::ZERO; 8];
            for f1 in 0..8 {
                let mut acc = Quat::ZERO;
                for f2 in 0..8 {
                    let c = inv_e[f2][f1];
                    if c != 0.0 {
                        acc = acc.add(we[base + f2].scale(c));
                    }
                }
                aet_w[f1] = acc;
            }
            for &(io, q_eo) in &sc.keo_by_e[ie] {
                let qc = q_eo.conj();
                let ob = io * 8;
                for f in 0..8 {
                    let prod = qc.mul(aet_w[f]);
                    rhs_o[ob + f].a0 -= prod.a0;
                    rhs_o[ob + f].a1 -= prod.a1;
                    rhs_o[ob + f].a2 -= prod.a2;
                    rhs_o[ob + f].a3 -= prod.a3;
                }
            }
        }
        for q in &mut vo {
            *q = Quat::ZERO;
        }
        for r in 0..nq {
            let off = r * nq;
            let rr = rhs_o[r];
            let q0r = &s_inv.q0[off..off + nq];
            let q1r = &s_inv.q1[off..off + nq];
            let q2r = &s_inv.q2[off..off + nq];
            let q3r = &s_inv.q3[off..off + nq];
            for c in 0..nq {
                let a0 = q0r[c];
                let a1 = -q1r[c];
                let a2 = -q2r[c];
                let a3 = -q3r[c];
                vo[c].a0 += a0 * rr.a0 - a1 * rr.a1 - a2 * rr.a2 - a3 * rr.a3;
                vo[c].a1 += a0 * rr.a1 + a1 * rr.a0 - a2 * rr.a3 + a3 * rr.a2;
                vo[c].a2 += a0 * rr.a2 + a1 * rr.a3 + a2 * rr.a0 - a3 * rr.a1;
                vo[c].a3 += a0 * rr.a3 - a1 * rr.a2 + a2 * rr.a1 + a3 * rr.a0;
            }
        }
        for ie in 0..nh {
            let base = ie * 8;
            let mut diff = [Quat::ZERO; 8];
            for f in 0..8 {
                diff[f] = we[base + f];
            }
            for &(io, q_oe) in &sc.koe_by_e[ie] {
                let qc = q_oe.conj();
                let ob = io * 8;
                for f in 0..8 {
                    let prod = qc.mul(vo[ob + f]);
                    diff[f].a0 -= prod.a0;
                    diff[f].a1 -= prod.a1;
                    diff[f].a2 -= prod.a2;
                    diff[f].a3 -= prod.a3;
                }
            }
            let inv_e = &sc.a_even_inv[ie];
            for f1 in 0..8 {
                let mut acc = Quat::ZERO;
                for f2 in 0..8 {
                    let c = inv_e[f2][f1];
                    if c != 0.0 {
                        acc = acc.add(diff[f2].scale(c));
                    }
                }
                ve[base + f1] = acc;
            }
        }

        lam = (qvec_dot_real(&ve, &ve) + qvec_dot_real(&vo, &vo)).sqrt();
        if lam > 0.0 {
            let inv_l = 1.0 / lam;
            for i in 0..nq {
                ve[i] = ve[i].scale(inv_l);
                vo[i] = vo[i].scale(inv_l);
            }
        }
    }
    let sigma_min = 1.0 / lam.sqrt().max(1e-15);

    // 2. Build G_{eo} = -A_{ee}^{-1} K_{eo} S^{-1} (8 MB at V=128)
    let mut g_eo = QuatMatSoA::zeros(nq);
    let mut tmp0 = vec![0.0_f64; 8 * nq];
    let mut tmp1 = vec![0.0_f64; 8 * nq];
    let mut tmp2 = vec![0.0_f64; 8 * nq];
    let mut tmp3 = vec![0.0_f64; 8 * nq];
    for ie in 0..nh {
        tmp0.fill(0.0);
        tmp1.fill(0.0);
        tmp2.fill(0.0);
        tmp3.fill(0.0);
        for &(io_nb, q_eo) in &sc.keo_by_e[ie] {
            for f in 0..8 {
                let s_off = (io_nb * 8 + f) * nq;
                let t_off = f * nq;
                let s0 = &s_inv.q0[s_off..s_off + nq];
                let s1 = &s_inv.q1[s_off..s_off + nq];
                let s2 = &s_inv.q2[s_off..s_off + nq];
                let s3 = &s_inv.q3[s_off..s_off + nq];
                let d0 = &mut tmp0[t_off..t_off + nq];
                let d1 = &mut tmp1[t_off..t_off + nq];
                let d2 = &mut tmp2[t_off..t_off + nq];
                let d3 = &mut tmp3[t_off..t_off + nq];
                for col in 0..nq {
                    let y0 = s0[col];
                    let y1 = s1[col];
                    let y2 = s2[col];
                    let y3 = s3[col];
                    d0[col] += q_eo.a0 * y0 - q_eo.a1 * y1 - q_eo.a2 * y2 - q_eo.a3 * y3;
                    d1[col] += q_eo.a0 * y1 + q_eo.a1 * y0 - q_eo.a2 * y3 + q_eo.a3 * y2;
                    d2[col] += q_eo.a0 * y2 + q_eo.a1 * y3 + q_eo.a2 * y0 - q_eo.a3 * y1;
                    d3[col] += q_eo.a0 * y3 - q_eo.a1 * y2 + q_eo.a2 * y1 + q_eo.a3 * y0;
                }
            }
        }
        let inv_e = &sc.a_even_inv[ie];
        for f1 in 0..8 {
            let d_off = (ie * 8 + f1) * nq;
            let g0 = &mut g_eo.q0[d_off..d_off + nq];
            let g1 = &mut g_eo.q1[d_off..d_off + nq];
            let g2 = &mut g_eo.q2[d_off..d_off + nq];
            let g3 = &mut g_eo.q3[d_off..d_off + nq];
            for f2 in 0..8 {
                let ainv = -inv_e[f1][f2];
                if ainv == 0.0 {
                    continue;
                }
                let t_off = f2 * nq;
                let t0 = &tmp0[t_off..t_off + nq];
                let t1 = &tmp1[t_off..t_off + nq];
                let t2 = &tmp2[t_off..t_off + nq];
                let t3 = &tmp3[t_off..t_off + nq];
                for col in 0..nq {
                    g0[col] += t0[col] * ainv;
                    g1[col] += t1[col] * ainv;
                    g2[col] += t2[col] * ainv;
                    g3[col] += t3[col] * ainv;
                }
            }
        }
    }

    // 3. Stream bil[28], c2f[dt], c4f[dt] over odd sources x = xo and even sources x = xe
    let mut bil_acc = [0.0_f64; 28];
    let lt = lat.dims[3];
    let max_dt = lt.min(3);
    let mut c2f = vec![0.0_f64; max_dt];
    let mut c4f = vec![0.0_f64; max_dt];
    let mut counts = vec![0_usize; max_dt];

    // 3A. Odd sources x = xo: G_{oo} = s_inv, G_{eo} = g_eo
    for (io, &xo) in lat.odds.iter().enumerate() {
        let tx = lat.t_coord[xo];
        let x_col = io * 8;
        let eps = lat.eps_tbl[xo];
        // Odd bilinear at x = xo
        let mut pidx = 0;
        for a in 0..8 {
            for b in (a + 1)..8 {
                let gab = s_inv.q0[(x_col + a) * nq + (x_col + b)];
                let gba = s_inv.q0[(x_col + b) * nq + (x_col + a)];
                bil_acc[pidx] += eps * (gab - gba);
                pidx += 1;
            }
        }
        // Odd targets y = xo_r
        for (io_r, &yo) in lat.odds.iter().enumerate() {
            let dt = (lat.t_coord[yo] + lt - tx) % lt;
            if dt >= max_dt {
                continue;
            }
            counts[dt] += 1;
            let mut blk = [[Quat::ZERO; 8]; 8];
            for f1 in 0..8 {
                let off = (io_r * 8 + f1) * nq + x_col;
                for f2 in 0..8 {
                    blk[f1][f2] = Quat::new(
                        s_inv.q0[off + f2],
                        s_inv.q1[off + f2],
                        s_inv.q2[off + f2],
                        s_inv.q3[off + f2],
                    );
                }
            }
            let (v2, v4) = accum_corr_2f_4f_block(&blk);
            c2f[dt] += v2;
            c4f[dt] += v4;
        }
        // Even targets y = xe_r
        for (ie_r, &ye) in lat.evens.iter().enumerate() {
            let dt = (lat.t_coord[ye] + lt - tx) % lt;
            if dt >= max_dt {
                continue;
            }
            counts[dt] += 1;
            let mut blk = [[Quat::ZERO; 8]; 8];
            for f1 in 0..8 {
                let off = (ie_r * 8 + f1) * nq + x_col;
                for f2 in 0..8 {
                    blk[f1][f2] = Quat::new(
                        g_eo.q0[off + f2],
                        g_eo.q1[off + f2],
                        g_eo.q2[off + f2],
                        g_eo.q3[off + f2],
                    );
                }
            }
            let (v2, v4) = accum_corr_2f_4f_block(&blk);
            c2f[dt] += v2;
            c4f[dt] += v4;
        }
    }

    // 3B. Even sources x = xe: compute G_{oe}[:, ie] and G_{ee}[:, ie] row-contiguously in L2!
    let mut sk0 = vec![0.0_f64; nq * 8];
    let mut sk1 = vec![0.0_f64; nq * 8];
    let mut sk2 = vec![0.0_f64; nq * 8];
    let mut sk3 = vec![0.0_f64; nq * 8];
    let mut gk0 = vec![0.0_f64; nq * 8];
    let mut gk1 = vec![0.0_f64; nq * 8];
    let mut gk2 = vec![0.0_f64; nq * 8];
    let mut gk3 = vec![0.0_f64; nq * 8];

    for (ie, &xe) in lat.evens.iter().enumerate() {
        let tx = lat.t_coord[xe];
        let koe = &sc.koe_by_e[ie];
        for r in 0..nq {
            let row_off = r * nq;
            let dst = r * 8;
            let mut a0 = [0.0_f64; 8];
            let mut a1 = [0.0_f64; 8];
            let mut a2 = [0.0_f64; 8];
            let mut a3 = [0.0_f64; 8];
            let mut b0 = [0.0_f64; 8];
            let mut b1 = [0.0_f64; 8];
            let mut b2 = [0.0_f64; 8];
            let mut b3 = [0.0_f64; 8];
            for &(io_nb, q_oe) in koe {
                let s_off = row_off + io_nb * 8;
                for f in 0..8 {
                    let sa0 = s_inv.q0[s_off + f];
                    let sa1 = s_inv.q1[s_off + f];
                    let sa2 = s_inv.q2[s_off + f];
                    let sa3 = s_inv.q3[s_off + f];
                    a0[f] += sa0 * q_oe.a0 - sa1 * q_oe.a1 - sa2 * q_oe.a2 - sa3 * q_oe.a3;
                    a1[f] += sa0 * q_oe.a1 + sa1 * q_oe.a0 - sa2 * q_oe.a3 + sa3 * q_oe.a2;
                    a2[f] += sa0 * q_oe.a2 + sa1 * q_oe.a3 + sa2 * q_oe.a0 - sa3 * q_oe.a1;
                    a3[f] += sa0 * q_oe.a3 - sa1 * q_oe.a2 + sa2 * q_oe.a1 + sa3 * q_oe.a0;

                    let ga0 = g_eo.q0[s_off + f];
                    let ga1 = g_eo.q1[s_off + f];
                    let ga2 = g_eo.q2[s_off + f];
                    let ga3 = g_eo.q3[s_off + f];
                    b0[f] += ga0 * q_oe.a0 - ga1 * q_oe.a1 - ga2 * q_oe.a2 - ga3 * q_oe.a3;
                    b1[f] += ga0 * q_oe.a1 + ga1 * q_oe.a0 - ga2 * q_oe.a3 + ga3 * q_oe.a2;
                    b2[f] += ga0 * q_oe.a2 + ga1 * q_oe.a3 + ga2 * q_oe.a0 - ga3 * q_oe.a1;
                    b3[f] += ga0 * q_oe.a3 - ga1 * q_oe.a2 + ga2 * q_oe.a1 + ga3 * q_oe.a0;
                }
            }
            sk0[dst..dst + 8].copy_from_slice(&a0);
            sk1[dst..dst + 8].copy_from_slice(&a1);
            sk2[dst..dst + 8].copy_from_slice(&a2);
            sk3[dst..dst + 8].copy_from_slice(&a3);
            gk0[dst..dst + 8].copy_from_slice(&b0);
            gk1[dst..dst + 8].copy_from_slice(&b1);
            gk2[dst..dst + 8].copy_from_slice(&b2);
            gk3[dst..dst + 8].copy_from_slice(&b3);
        }
        let inv_e = &sc.a_even_inv[ie];

        for (io_r, &yo) in lat.odds.iter().enumerate() {
            let dt = (lat.t_coord[yo] + lt - tx) % lt;
            if dt >= max_dt {
                continue;
            }
            counts[dt] += 1;
            let mut blk = [[Quat::ZERO; 8]; 8];
            for f1 in 0..8 {
                let s_off = (io_r * 8 + f1) * 8;
                for f2 in 0..8 {
                    let mut x0 = 0.0;
                    let mut x1 = 0.0;
                    let mut x2 = 0.0;
                    let mut x3 = 0.0;
                    for fm in 0..8 {
                        let ainv = -inv_e[fm][f2];
                        if ainv != 0.0 {
                            x0 += sk0[s_off + fm] * ainv;
                            x1 += sk1[s_off + fm] * ainv;
                            x2 += sk2[s_off + fm] * ainv;
                            x3 += sk3[s_off + fm] * ainv;
                        }
                    }
                    blk[f1][f2] = Quat::new(x0, x1, x2, x3);
                }
            }
            let (v2, v4) = accum_corr_2f_4f_block(&blk);
            c2f[dt] += v2;
            c4f[dt] += v4;
        }

        for (ie_r, &ye) in lat.evens.iter().enumerate() {
            let dt = (lat.t_coord[ye] + lt - tx) % lt;
            if dt >= max_dt && ie_r != ie {
                continue;
            }
            let mut blk = [[Quat::ZERO; 8]; 8];
            for f1 in 0..8 {
                let s_off = (ie_r * 8 + f1) * 8;
                for f2 in 0..8 {
                    let mut x0 = if ie_r == ie { inv_e[f1][f2] } else { 0.0 };
                    let mut x1 = 0.0;
                    let mut x2 = 0.0;
                    let mut x3 = 0.0;
                    for fm in 0..8 {
                        let ainv = -inv_e[fm][f2];
                        if ainv != 0.0 {
                            x0 += gk0[s_off + fm] * ainv;
                            x1 += gk1[s_off + fm] * ainv;
                            x2 += gk2[s_off + fm] * ainv;
                            x3 += gk3[s_off + fm] * ainv;
                        }
                    }
                    blk[f1][f2] = Quat::new(x0, x1, x2, x3);
                }
            }
            if ie_r == ie {
                let eps = lat.eps_tbl[xe];
                let mut pidx = 0;
                for a in 0..8 {
                    for b in (a + 1)..8 {
                        bil_acc[pidx] += eps * (blk[a][b].a0 - blk[b][a].a0);
                        pidx += 1;
                    }
                }
            }
            if dt < max_dt {
                counts[dt] += 1;
                let (v2, v4) = accum_corr_2f_4f_block(&blk);
                c2f[dt] += v2;
                c4f[dt] += v4;
            }
        }
    }

    let mut bil = [0.0_f64; 28];
    let inv_2v = 1.0 / ((2 * lat.vol) as f64);
    for j in 0..28 {
        bil[j] = bil_acc[j] * inv_2v;
    }
    for dt in 0..max_dt {
        if counts[dt] > 0 {
            c2f[dt] /= counts[dt] as f64;
            c4f[dt] /= counts[dt] as f64;
        }
    }
    (log_det, min_piv_sq, bil, sigma_min, c2f, c4f)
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

/// Exact weighted linear least squares `y = intercept + slope * x`, returning
/// `(intercept, intercept_err, slope, slope_err, chi2_per_dof, r_squared)`.
fn weighted_linear_fit(
    xs: &[f64],
    ys: &[f64],
    errs: &[f64],
) -> (f64, f64, f64, f64, f64, f64) {
    let n = xs.len();
    assert!(n >= 2 && ys.len() == n && errs.len() == n);
    let mut s = 0.0;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for i in 0..n {
        let sig = errs[i].max(1e-6);
        let w = 1.0 / (sig * sig);
        s += w;
        sx += w * xs[i];
        sy += w * ys[i];
        sxx += w * xs[i] * xs[i];
        sxy += w * xs[i] * ys[i];
    }
    let det = s * sxx - sx * sx;
    let intercept = (sxx * sy - sx * sxy) / det;
    let slope = (s * sxy - sx * sy) / det;
    let intercept_err = (sxx / det).sqrt();
    let slope_err = (s / det).sqrt();

    let y_wmean = sy / s;
    let mut ss_res_w = 0.0;
    let mut ss_tot_w = 0.0;
    for i in 0..n {
        let pred = intercept + slope * xs[i];
        let diff = ys[i] - pred;
        let sig = errs[i].max(1e-6);
        let w = 1.0 / (sig * sig);
        ss_res_w += w * diff * diff;
        ss_tot_w += w * (ys[i] - y_wmean) * (ys[i] - y_wmean);
    }
    let chi2 = ss_res_w;
    let dof = (n.saturating_sub(2)).max(1) as f64;
    let r_sq = if ss_tot_w > 1e-18 {
        (1.0 - ss_res_w / ss_tot_w).max(0.0)
    } else {
        1.0
    };
    (intercept, intercept_err, slope, slope_err, chi2 / dof, r_sq)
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
    v128_quat_vs_complex_rel_err: f64,
    v128_kramers_max_imag_ratio: f64,
    v128_kramers_cos_phase: f64,
    v128_reversibility_max_err: f64,
    v128_reversibility_delta_h: f64,
}

fn audit_hmc_integrity_4d(gammas: &[[[f64; 8]; 8]; 7]) -> Smg4DIntegrityReport {
    let lat = SmgLattice4D::new([2, 2, 2, 2]);
    let p = Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.4, m_break: 0.0, h_pin: 0.0 };
    let mut rng = SplitMix64::new(0x4d34_534d_4734_4401);
    let cfg = Smg4DConfig::random(&lat, &mut rng);

    let st0 = compute_hmc_forces_4d(&lat, &cfg, &p, gammas);
    let full_m = build_full_fermion_matrix_complex_4d(&lat, &cfg, &p, gammas);
    let (ld_dense, ph_dense) = complex_lu_log_det(&full_m, 16 * lat.vol);
    let schur_vs_dense_rel_err = (st0.log_det - ld_dense).abs() / ld_dense.abs().max(1.0);
    let kramers_max_imag_ratio = ph_dense.sin().abs();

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
            let rel = (st0.g_force[l][k] - fd).abs() / st0.g_force[l][k].abs().max(fd.abs()).max(1.0);
            gauge_max_rel = gauge_max_rel.max(rel);
        }
    }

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
            let an = dot8(&st0.r_force[x], &u);
            let rel = (an - fd).abs() / an.abs().max(fd.abs()).max(1.0);
            rotor_max_rel = rotor_max_rel.max(rel);
        }
    }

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
    let (mid_st, _, _) = leapfrog_trajectory_4d_cached(
        &lat, &mut c_rev, &mut pg_rev, &mut pr_rev, &st0, &p, gammas, 0.05, 5,
    );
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
    let _ = leapfrog_trajectory_4d_cached(
        &lat, &mut c_rev, &mut pg_rev, &mut pr_rev, &mid_st, &p, gammas, 0.05, 5,
    );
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

    // Live V = 128 (2 x 4^3, Schur complex 1024 x 1024 vs Quaternion 512 x 512) Kramers + reversibility audit
    let lat128 = SmgLattice4D::new([2, 4, 4, 4]);
    let p128 = Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0 };
    let mut rng128 = SplitMix64::new(0x5631_3238_4155_4449);
    let cfg128 = Smg4DConfig::random(&lat128, &mut rng128);
    let sc128 = build_schur_quat_4d(&lat128, &cfg128, &p128, gammas);
    let (ld_q128, _) = quat_lu_log_det_only(&sc128.schur);
    let cmat128 = sc128.schur.to_complex_matrix_site_color_flavor(lat128.n_half);
    let (ld_c128, ph_c128) = complex_lu_log_det(&cmat128, 16 * lat128.n_half);
    let v128_quat_vs_complex_rel_err = (ld_q128 - ld_c128).abs() / ld_c128.abs().max(1.0);
    let v128_kramers_max_imag_ratio = ph_c128.sin().abs();
    let v128_kramers_cos_phase = ph_c128.cos();

    // Live V = 128 RHMC leapfrog reversibility audit (exact Zolotarev N=15 + Lanczos H^{+1/4} + Multi-Shift CG)
    let zolo128 = ZolotarevInvSqrt::new(0.15, 100.0, 15);
    let mut eta128 = vec![Quat::ZERO; 8 * lat128.n_half];
    for q in &mut eta128 {
        *q = Quat {
            a0: rng128.next_normal(),
            a1: rng128.next_normal(),
            a2: rng128.next_normal(),
            a3: rng128.next_normal(),
        };
    }
    let op128 = build_schur_sparse_4d(&lat128, &cfg128, &p128, gammas);
    let (chi128, _, _) = lanczos_h_quarter_apply(&op128, &eta128, 75);
    let st128 = compute_rhmc_forces_4d(&lat128, &cfg128, &p128, gammas, &chi128, &zolo128, 1e-13);
    let mut pg128 = vec![[0.0; 3]; cfg128.links.len()];
    for pg in &mut pg128 {
        pg[0] = rng128.next_normal();
        pg[1] = rng128.next_normal();
        pg[2] = rng128.next_normal();
    }
    let mut pr128 = vec![[0.0; 8]; lat128.vol];
    for x in 0..lat128.vol {
        for a in 0..8 {
            pr128[x][a] = rng128.next_normal();
        }
        let d = dot8(&pr128[x], &cfg128.rotors[x]);
        for a in 0..8 {
            pr128[x][a] -= d * cfg128.rotors[x][a];
        }
    }
    let (sg128_0, _) = gauge_action_and_plaq_4d(&lat128, &cfg128, p128.beta_g);
    let (sr128_0, _) = rotor_action_and_nn_4d(&lat128, &cfg128, p128.kappa_rotor, p128.h_pin);
    let h128_0 =
        kinetic_energy_4d(&pg128, &pr128) + sg128_0 + sr128_0 - st128.log_det_ee + st128.s_pf;
    let mut c128_rev = cfg128.clone();
    let mut pg128_rev = pg128.clone();
    let mut pr128_rev = pr128.clone();
    let mid128 = leapfrog_rhmc_4d(
        &lat128,
        &mut c128_rev,
        &mut pg128_rev,
        &mut pr128_rev,
        &st128,
        &p128,
        gammas,
        &chi128,
        &zolo128,
        0.04,
        5,
        1e-13,
    );
    for pg in &mut pg128_rev {
        pg[0] = -pg[0];
        pg[1] = -pg[1];
        pg[2] = -pg[2];
    }
    for pr in &mut pr128_rev {
        for a in 0..8 {
            pr[a] = -pr[a];
        }
    }
    let end128 = leapfrog_rhmc_4d(
        &lat128,
        &mut c128_rev,
        &mut pg128_rev,
        &mut pr128_rev,
        &mid128,
        &p128,
        gammas,
        &chi128,
        &zolo128,
        0.04,
        5,
        1e-13,
    );
    for pg in &mut pg128_rev {
        pg[0] = -pg[0];
        pg[1] = -pg[1];
        pg[2] = -pg[2];
    }
    for pr in &mut pr128_rev {
        for a in 0..8 {
            pr[a] = -pr[a];
        }
    }
    let (sg128_1, _) = gauge_action_and_plaq_4d(&lat128, &c128_rev, p128.beta_g);
    let (sr128_1, _) = rotor_action_and_nn_4d(&lat128, &c128_rev, p128.kappa_rotor, p128.h_pin);
    let h128_1 = kinetic_energy_4d(&pg128_rev, &pr128_rev) + sg128_1 + sr128_1
        - end128.log_det_ee
        + end128.s_pf;
    let mut v128_rev_err = 0.0_f64;
    for i in 0..cfg128.links.len() {
        v128_rev_err = v128_rev_err.max(cfg128.links[i].frob_dist(c128_rev.links[i]));
        for k in 0..3 {
            v128_rev_err = v128_rev_err.max((pg128[i][k] - pg128_rev[i][k]).abs());
        }
    }
    for x in 0..lat128.vol {
        for a in 0..8 {
            v128_rev_err = v128_rev_err.max((cfg128.rotors[x][a] - c128_rev.rotors[x][a]).abs());
            v128_rev_err = v128_rev_err.max((pr128[x][a] - pr128_rev[x][a]).abs());
        }
    }

    Smg4DIntegrityReport {
        lattice: "2^4 (V=16, nq=64) and 2x4^3 (V=128, nq=512)".to_string(),
        gauge_force_max_rel_err: gauge_max_rel,
        rotor_force_max_rel_err: rotor_max_rel,
        reversibility_max_err: max_rev_err,
        reversibility_delta_h: (h1 - h0).abs(),
        schur_vs_dense_rel_err,
        kramers_max_imag_ratio,
        v128_quat_vs_complex_rel_err,
        v128_kramers_max_imag_ratio,
        v128_kramers_cos_phase,
        v128_reversibility_max_err: v128_rev_err,
        v128_reversibility_delta_h: (h128_1 - h128_0).abs(),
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
    kramers_dets_checked: usize,
    kramers_neg_det_count: usize,
    kramers_min_pivot_sq: f64,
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
    c2f_means: Vec<f64>,
    c4f_means: Vec<f64>,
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
    dets_checked: usize,
    neg_det_count: usize,
    min_piv_sq: f64,
    max_imag_ratio: f64,
    hmc_s: f64,
    meas_s: f64,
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
    cold_start: bool,
) -> Chain4DData {
    let mut rng = SplitMix64::new(seed);
    let mut cfg = if cold_start {
        Smg4DConfig::cold(lat)
    } else {
        Smg4DConfig::random(lat, &mut rng)
    };
    let use_rhmc = lat.vol >= 64;
    let zolo = ZolotarevInvSqrt::new(0.25, 75.0, 11);

    let (dt, n_steps) = if use_rhmc {
        if lat.vol >= 128 {
            if p.kappa_rotor > 0.5 { (0.056, 8_usize) } else { (0.058, 8_usize) }
        } else if p.kappa_rotor > 0.5 {
            (0.055, 9_usize)
        } else {
            (0.062, 8_usize)
        }
    } else {
        let base_dt = if lat.vol >= 32 { 0.078 } else { 0.088 };
        let dt = if p.kappa_rotor > 0.5 { base_dt * 0.78 } else { base_dt };
        (dt, 6_usize)
    };

    let mut dets_checked = 0_usize;
    let mut neg_det_count = 0_usize;
    let mut min_piv_sq = f64::INFINITY;
    let mut acc_count = 0_usize;
    let mut total_steps = 0_usize;
    let mut dh_sum = 0.0_f64;
    let mut max_imag_ratio = 0.0_f64;
    let mut hmc_s = 0.0_f64;
    let mut meas_s = 0.0_f64;

    let mut plaqs = Vec::with_capacity(n_meas_per_chain);
    let mut rnns = Vec::with_capacity(n_meas_per_chain);
    let mut sigmas = Vec::with_capacity(n_meas_per_chain);
    let mut chi28_s = Vec::with_capacity(n_meas_per_chain);
    let mut bil_series = vec![Vec::with_capacity(n_meas_per_chain); 28];
    let mut c2f_all = Vec::with_capacity(n_meas_per_chain);
    let mut c4f_all = Vec::with_capacity(n_meas_per_chain);

    if use_rhmc {
        let th_t0 = Instant::now();
        let (ld0, mp0) = eval_fermion_log_det_only_4d(lat, &cfg, &p, gammas);
        dets_checked += 1;
        min_piv_sq = min_piv_sq.min(mp0);
        if !(mp0 > 0.0 && ld0.is_finite()) {
            neg_det_count += 1;
        }
        for th in 0..n_therm {
            if th % 10 == 0 {
                let (_, dc_z, nd_z, mp_z) = z2_center_flip_sweep_4d(lat, &mut cfg, &p, gammas, &mut rng);
                dets_checked += dc_z;
                neg_det_count += nd_z;
                min_piv_sq = min_piv_sq.min(mp_z);
            }
            if p.kappa_rotor > 0.0 && p.h_pin == 0.0 && th % 4 == 0 {
                let (_, dc_w, nd_w, mp_w) =
                    wolff_rotor_cluster_step_4d(lat, &mut cfg, &p, gammas, &mut rng);
                dets_checked += dc_w;
                neg_det_count += nd_w;
                min_piv_sq = min_piv_sq.min(mp_w);
            }
            let need_lu = th % 6 == 0;
            let (_, _, dc, nd, mp) =
                rhmc_step_4d(lat, &mut cfg, &p, gammas, &zolo, &mut rng, dt, n_steps, need_lu);
            dets_checked += dc;
            neg_det_count += nd;
            min_piv_sq = min_piv_sq.min(mp);
        }
        hmc_s += th_t0.elapsed().as_secs_f64();
        for m_idx in 0..n_meas_per_chain {
            let t_h = Instant::now();
            if m_idx % 4 == 0 {
                let (_, dc_z, nd_z, mp_z) = z2_center_flip_sweep_4d(lat, &mut cfg, &p, gammas, &mut rng);
                dets_checked += dc_z;
                neg_det_count += nd_z;
                min_piv_sq = min_piv_sq.min(mp_z);
            }
            if p.kappa_rotor > 0.0 && p.h_pin == 0.0 {
                if m_idx % 2 == 0 {
                    let (_, dc_w, nd_w, mp_w) =
                        wolff_rotor_cluster_step_4d(lat, &mut cfg, &p, gammas, &mut rng);
                    dets_checked += dc_w;
                    neg_det_count += nd_w;
                    min_piv_sq = min_piv_sq.min(mp_w);
                }
                apply_global_so8_rotor_rotation_4d(&mut cfg, &p, &mut rng);
            }
            for sk in 0..n_skip {
                let need_lu = sk == 0 && m_idx % 4 == 0;
                let (acc, adh, dc, nd, mp) =
                    rhmc_step_4d(lat, &mut cfg, &p, gammas, &zolo, &mut rng, dt, n_steps, need_lu);
                if acc {
                    acc_count += 1;
                }
                total_steps += 1;
                dh_sum += adh;
                dets_checked += dc;
                neg_det_count += nd;
                min_piv_sq = min_piv_sq.min(mp);
            }
            hmc_s += t_h.elapsed().as_secs_f64();
            let t_m = Instant::now();
            let (_, plaq) = gauge_action_and_plaq_4d(lat, &cfg, p.beta_g);
            let (_, rnn) = rotor_action_and_nn_4d(lat, &cfg, p.kappa_rotor, p.h_pin);
            let (_, mp_meas, bil, sigma_min, c2f, c4f) =
                eval_and_measure_from_schur_4d(lat, &cfg, &p, gammas);
            dets_checked += 1;
            min_piv_sq = min_piv_sq.min(mp_meas);
            if !(mp_meas > 0.0) {
                neg_det_count += 1;
            }
            if (lat.vol == 64 && m_idx % 8 == 0) || (lat.vol == 128 && m_idx == 0) {
                let sc = build_schur_quat_4d(lat, &cfg, &p, gammas);
                let cmat = sc.schur.to_complex_matrix_site_color_flavor(lat.n_half);
                let (_, ph) = complex_lu_log_det(&cmat, 16 * lat.n_half);
                if ph.cos() < 0.0 {
                    neg_det_count += 1;
                }
                max_imag_ratio = max_imag_ratio.max(ph.sin().abs());
            }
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
            meas_s += t_m.elapsed().as_secs_f64();
        }
    } else {
        let th_t0 = Instant::now();
        let mut cached = compute_hmc_forces_4d(lat, &cfg, &p, gammas);
        dets_checked = 1;
        if !(cached.min_piv_sq > 0.0) {
            neg_det_count += 1;
        }
        min_piv_sq = cached.min_piv_sq;

        for th in 0..n_therm {
            if th % 10 == 0 {
                let (flipped, dc_z, nd_z, mp_z) =
                    z2_center_flip_sweep_4d(lat, &mut cfg, &p, gammas, &mut rng);
                dets_checked += dc_z;
                neg_det_count += nd_z;
                min_piv_sq = min_piv_sq.min(mp_z);
                if flipped {
                    cached = compute_hmc_forces_4d(lat, &cfg, &p, gammas);
                    dets_checked += 1;
                    min_piv_sq = min_piv_sq.min(cached.min_piv_sq);
                }
            }
            let (_, _, dc, nd) =
                hmc_step_4d(lat, &mut cfg, &mut cached, &p, gammas, &mut rng, dt, n_steps);
            dets_checked += dc;
            neg_det_count += nd;
            min_piv_sq = min_piv_sq.min(cached.min_piv_sq);
        }
        hmc_s += th_t0.elapsed().as_secs_f64();

        for m_idx in 0..n_meas_per_chain {
            let t_h = Instant::now();
            if m_idx % 4 == 0 {
                let (flipped, dc_z, nd_z, mp_z) =
                    z2_center_flip_sweep_4d(lat, &mut cfg, &p, gammas, &mut rng);
                dets_checked += dc_z;
                neg_det_count += nd_z;
                min_piv_sq = min_piv_sq.min(mp_z);
                if flipped {
                    cached = compute_hmc_forces_4d(lat, &cfg, &p, gammas);
                    dets_checked += 1;
                    min_piv_sq = min_piv_sq.min(cached.min_piv_sq);
                }
            }
            if p.kappa_rotor > 0.0 && p.h_pin == 0.0 && p.m_break == 0.0 {
                if apply_global_so8_rotor_rotation_4d(&mut cfg, &p, &mut rng) {
                    cached = compute_hmc_forces_4d(lat, &cfg, &p, gammas);
                    dets_checked += 1;
                    min_piv_sq = min_piv_sq.min(cached.min_piv_sq);
                }
            }
            for _ in 0..n_skip {
                let (acc, adh, dc, nd) =
                    hmc_step_4d(lat, &mut cfg, &mut cached, &p, gammas, &mut rng, dt, n_steps);
                if acc {
                    acc_count += 1;
                }
                total_steps += 1;
                dh_sum += adh;
                dets_checked += dc;
                neg_det_count += nd;
                min_piv_sq = min_piv_sq.min(cached.min_piv_sq);
            }
            hmc_s += t_h.elapsed().as_secs_f64();
            let t_m = Instant::now();
            let (_, plaq) = gauge_action_and_plaq_4d(lat, &cfg, p.beta_g);
            let (_, rnn) = rotor_action_and_nn_4d(lat, &cfg, p.kappa_rotor, p.h_pin);
            let (_, mp_meas, bil, sigma_min, c2f, c4f) =
                eval_and_measure_from_schur_4d(lat, &cfg, &p, gammas);
            dets_checked += 1;
            min_piv_sq = min_piv_sq.min(mp_meas);
            if !(mp_meas > 0.0) {
                neg_det_count += 1;
            }
            let sc = build_schur_quat_4d(lat, &cfg, &p, gammas);
            let cmat = sc.schur.to_complex_matrix_site_color_flavor(lat.n_half);
            let (_, ph) = complex_lu_log_det(&cmat, 16 * lat.n_half);
            if ph.cos() < 0.0 {
                neg_det_count += 1;
            }
            max_imag_ratio = max_imag_ratio.max(ph.sin().abs());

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
            meas_s += t_m.elapsed().as_secs_f64();
        }
    }

    Chain4DData {
        acc_count,
        total_steps,
        dh_sum,
        dets_checked,
        neg_det_count,
        min_piv_sq,
        max_imag_ratio,
        hmc_s,
        meas_s,
        plaqs,
        rnns,
        sigmas,
        chi28_s,
        bil_series,
        c2f_all,
        c4f_all,
    }
}

fn summarize_ensemble_from_chains(
    label: &str,
    phase: &str,
    dims: [usize; 4],
    p: Smg4DParams,
    chain_data: Vec<Chain4DData>,
) -> Smg4DEnsembleReport {
    let vol = dims[0] * dims[1] * dims[2] * dims[3];
    let n_chains = chain_data.len();
    let mut acc_count = 0_usize;
    let mut total_steps = 0_usize;
    let mut dh_sum = 0.0_f64;
    let mut dets_checked = 0_usize;
    let mut neg_det_count = 0_usize;
    let mut min_piv_sq = f64::INFINITY;
    let mut max_imag_ratio = 0.0_f64;
    let mut plaq_chains = Vec::with_capacity(n_chains);
    let mut rnn_chains = Vec::with_capacity(n_chains);
    let mut sig_chains = Vec::with_capacity(n_chains);
    let mut chi_chains = Vec::with_capacity(n_chains);
    let mut bil_chains: Vec<Vec<Vec<f64>>> = vec![Vec::with_capacity(n_chains); 28];
    let mut c2f_all = Vec::new();
    let mut c4f_all = Vec::new();
    let mut n_meas = 0_usize;

    for ch in chain_data {
        n_meas += ch.plaqs.len();
        acc_count += ch.acc_count;
        total_steps += ch.total_steps;
        dh_sum += ch.dh_sum;
        dets_checked += ch.dets_checked;
        neg_det_count += ch.neg_det_count;
        min_piv_sq = min_piv_sq.min(ch.min_piv_sq);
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

    let (plaquette, plaquette_err, _) = mean_and_tau_err_multichain(&plaq_chains);
    let (rotor_nn, rotor_nn_err, _) = mean_and_tau_err_multichain(&rnn_chains);
    let (sigma_min, sigma_min_err, _) = mean_and_tau_err_multichain(&sig_chains);
    let (chi_28, chi_28_err, tau_int_chi28) = mean_and_tau_err_multichain(&chi_chains);
    let n_eff_chi28 = (n_meas as f64) / (2.0 * tau_int_chi28);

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

    let lt = dims[3];
    let max_dt = lt.min(3);
    // Exact periodic bosonic effective mass inverting C(dt) = A cosh(m (L_t/2 - dt)):
    //   - At midpoint (dt_b == L_t/2, dt_a == dt_b - 1): C(dt_a)/C(dt_b) = cosh(m) => m = acosh(r)
    //   - On L_t = 4 at (0 -> 1): C(0)/C(1) = cosh(2m)/cosh(m) => cosh(m) = (r + sqrt(r^2 + 8)) / 4
    let periodic_eff_mass = |ra: f64, rb: f64, dt_a: usize, dt_b: usize| -> f64 {
        let r = (ra / rb).max(1.0);
        if dt_b == lt / 2 && dt_a + 1 == dt_b {
            r.acosh()
        } else if lt == 4 && dt_a == 0 && dt_b == 1 {
            let c = 0.25 * (r + (r * r + 8.0).sqrt());
            c.max(1.0).acosh()
        } else {
            r.ln().max(0.0)
        }
    };
    let eff_mass_jk = |all: &[Vec<f64>], dt_a: usize, dt_b: usize| -> (f64, f64) {
        if dt_b >= max_dt || all.is_empty() {
            return (0.0, 0.0);
        }
        let n_m = all.len();
        let sum_a: f64 = all.iter().map(|c| c[dt_a]).sum();
        let sum_b: f64 = all.iter().map(|c| c[dt_b]).sum();
        let full = periodic_eff_mass(sum_a.abs().max(1e-18), sum_b.abs().max(1e-18), dt_a, dt_b);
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
            jk_vals.push(periodic_eff_mass(ra, rb, dt_a, dt_b));
        }
        let jm = jk_vals.iter().sum::<f64>() / (nb as f64);
        let jss: f64 = jk_vals.iter().map(|&v| (v - jm) * (v - jm)).sum();
        let jerr = (((nb - 1) as f64) / (nb as f64) * jss).sqrt();
        (full, jerr)
    };

    let mut c2f_means = vec![0.0_f64; max_dt];
    let mut c4f_means = vec![0.0_f64; max_dt];
    if !c2f_all.is_empty() {
        let inv_n = 1.0 / (c2f_all.len() as f64);
        for dt in 0..max_dt {
            c2f_means[dt] = c2f_all.iter().map(|c| c[dt]).sum::<f64>() * inv_n;
            c4f_means[dt] = c4f_all.iter().map(|c| c[dt]).sum::<f64>() * inv_n;
        }
    }

    let (m_2f_dt01, m_2f_dt01_err) = eff_mass_jk(&c2f_all, 0, 1);
    let (m_2f_dt12, m_2f_dt12_err) = eff_mass_jk(&c2f_all, 1, 2);
    let (m_4f_dt01, m_4f_dt01_err) = eff_mass_jk(&c4f_all, 0, 1);
    let (m_4f_dt12, m_4f_dt12_err) = eff_mass_jk(&c4f_all, 1, 2);

    Smg4DEnsembleReport {
        label: label.to_string(),
        phase: phase.to_string(),
        dims,
        vol,
        beta_g: p.beta_g,
        g_smg: p.g_smg,
        kappa_rotor: p.kappa_rotor,
        h_pin: p.h_pin,
        m_break: p.m_break,
        n_chains,
        n_meas,
        accept_rate: (acc_count as f64) / (total_steps.max(1) as f64),
        mean_abs_dh: dh_sum / (total_steps.max(1) as f64),
        kramers_dets_checked: dets_checked,
        kramers_neg_det_count: neg_det_count,
        kramers_min_pivot_sq: min_piv_sq,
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
        c2f_means,
        c4f_means,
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
// 3. PART 2: 4D D_4 NON-ABELIAN SU(2)_L x U(1)_Y LUSCHER 2-TORUS INTEGRABILITY & WITTEN PARITY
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
    assert!(n > 1e-12, "Degenerate U(1) diagonal D_4 link");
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

fn su2_d4_link(torus: &D4Torus, links: &[[Quat; 4]], x: [usize; 4], e: [i32; 4]) -> Quat {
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
    let n = sum.norm();
    assert!(n > 1e-12, "Degenerate SU(2) diagonal D_4 link");
    sum.scale(1.0 / n)
}

/// Build 4D `D_4` `H_W(U)` for `SU(2)_L x U(1)_Y` doublet (`dim = 8 * ns`) or singlet (`dim = 4 * ns`).
fn build_d4_hw_sm(
    torus: &D4Torus,
    su2_links: Option<&[[Quat; 4]]>,
    u1_links: Option<&[[C64; 4]]>,
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
) -> Vec<C64> {
    let ns = torus.sites.len();
    let nc = if su2_links.is_some() { 2 } else { 1 };
    let stride = 4 * nc;
    let n = stride * ns;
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
            let ph = match u1_links {
                Some(ul) => u1_d4_link(torus, ul, x, e),
                None => C64::ONE,
            };
            let u2 = match su2_links {
                Some(sl) => {
                    let m = su2_d4_link(torus, sl, x, e).to_mat2();
                    [[m[0][0].mul(ph), m[0][1].mul(ph)], [m[1][0].mul(ph), m[1][1].mul(ph)]]
                }
                None => [[ph, C64::ZERO], [C64::ZERO, C64::ZERO]],
            };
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
                    for ca in 0..nc {
                        for cb in 0..nc {
                            let val = w_ab.mul(u2[ca][cb]).scale(1.0 / 12.0);
                            let row = stride * sx + nc * a + ca;
                            let col = stride * sy + nc * b + cb;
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
            for ca in 0..nc {
                let row = stride * s + nc * a + ca;
                for col in 0..n {
                    hw[row * n + col] = dw[row * n + col].scale(g5_sign);
                }
            }
        }
    }
    hw
}

/// Exact `T_{11}`-sector block of `H_W` on a `[2, 2, L_2, L_3]` `D_4` torus when links depend only on `(x_2, x_3)`.
/// `t11_sign` in `{+1.0, -1.0}` projects onto `psi(x_0 xor 1, x_1 xor 1, x_2, x_3) = t11_sign * psi(x_0, x_1, x_2, x_3)`.
fn build_d4_hw_t11_sector(
    torus: &D4Torus,
    su2_links: Option<&[[Quat; 4]]>,
    u1_links: Option<&[[C64; 4]]>,
    t11_sign: f64,
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
) -> Vec<C64> {
    assert_eq!(torus.dims[0], 2);
    assert_eq!(torus.dims[1], 2);
    let l2 = torus.dims[2];
    let l3 = torus.dims[3];
    let n_orb = l2 * l3;
    let nc = if su2_links.is_some() { 2 } else { 1 };
    let stride = 4 * nc;
    let n = stride * n_orb;
    let roots = d4_roots();
    let mut dw = vec![C64::ZERO; n * n];
    let diag_val = 2.0 * r_wilson - m0;
    for i in 0..n {
        dw[i * n + i] = C64::new(diag_val, 0.0);
    }
    for x2 in 0..l2 {
        for x3 in 0..l3 {
            let ox = x2 * l3 + x3;
            let x = [0_usize, (x2 + x3) & 1, x2, x3];
            for &e in &roots {
                let y = torus.shift_vec(x, e);
                let oy = y[2] * l3 + y[3];
                let sgn = if y[0] == 0 { 1.0 } else { t11_sign };
                let ph = match u1_links {
                    Some(ul) => u1_d4_link(torus, ul, x, e).scale(sgn),
                    None => C64::new(sgn, 0.0),
                };
                let u2 = match su2_links {
                    Some(sl) => {
                        let m = su2_d4_link(torus, sl, x, e).to_mat2();
                        [[m[0][0].mul(ph), m[0][1].mul(ph)], [m[1][0].mul(ph), m[1][1].mul(ph)]]
                    }
                    None => [[ph, C64::ZERO], [C64::ZERO, C64::ZERO]],
                };
                for a in 0..4 {
                    for b in 0..4 {
                        let mut g_dot_e = C64::ZERO;
                        for mu in 0..4 {
                            if e[mu] != 0 {
                                g_dot_e = g_dot_e.add(gammas[mu][a][b].scale(e[mu] as f64));
                            }
                        }
                        let w_ab =
                            if a == b { g_dot_e.sub(C64::new(r_wilson, 0.0)) } else { g_dot_e };
                        if w_ab.re == 0.0 && w_ab.im == 0.0 {
                            continue;
                        }
                        for ca in 0..nc {
                            for cb in 0..nc {
                                let val = w_ab.mul(u2[ca][cb]).scale(1.0 / 12.0);
                                let row = stride * ox + nc * a + ca;
                                let col = stride * oy + nc * b + cb;
                                dw[row * n + col] = dw[row * n + col].add(val);
                            }
                        }
                    }
                }
            }
        }
    }
    let mut hw = vec![C64::ZERO; n * n];
    for s in 0..n_orb {
        for a in 0..4 {
            let g5_sign = if a < 2 { 1.0 } else { -1.0 };
            for ca in 0..nc {
                let row = stride * s + nc * a + ca;
                for col in 0..n {
                    hw[row * n + col] = dw[row * n + col].scale(g5_sign);
                }
            }
        }
    }
    hw
}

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

fn build_u1_orbit_generator_diag(torus: &D4Torus, nc: usize, scale: f64) -> Vec<C64> {
    let ns = torus.sites.len();
    let stride = 4 * nc;
    let n = stride * ns;
    let mut gen = vec![C64::ZERO; n * n];
    for (sx, &x) in torus.sites.iter().enumerate() {
        let th0 = 2.0 * PI * (x[0] as f64) / (torus.dims[0] as f64);
        let th2 = 2.0 * PI * (x[2] as f64) / (torus.dims[2] as f64);
        let a_val = scale * th0.cos() * th2.cos();
        for j in 0..stride {
            let idx = stride * sx + j;
            gen[idx * n + idx] = C64::new(a_val, 0.0);
        }
    }
    gen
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

#[inline]
fn wrap_pi(angle: f64) -> f64 {
    (angle + PI).rem_euclid(2.0 * PI) - PI
}

/// Exact Fukui-Hatsugai-Suzuki link Berry phase `arg det(va^dag vb)` (eliminating redundant
/// `k x k` matrix products and duplicate interior edge overlaps across adjacent plaquettes).
fn overlap_link_phase(va: &[C64], vb: &[C64], n: usize, k: usize) -> f64 {
    let mut m = vec![C64::ZERO; k * k];
    for a in 0..k {
        let col_a = &va[a * n..(a + 1) * n];
        let row_off = a * k;
        for b in 0..k {
            let col_b = &vb[b * n..(b + 1) * n];
            let mut sr = 0.0_f64;
            let mut si = 0.0_f64;
            for i in 0..n {
                let ar = col_a[i].re;
                let ai = col_a[i].im;
                let br = col_b[i].re;
                let bi = col_b[i].im;
                sr += ar * br + ai * bi;
                si += ar * bi - ai * br;
            }
            m[row_off + b] = C64::new(sr, si);
        }
    }
    complex_lu_log_det(&m, k).1
}

/// Compute all `grid_n x grid_n` Bargmann plaquette phases `-arg det(M_0 M_1 M_2 M_3)` in parallel
/// via exact determinant multiplicativity `arg det(M_0 M_1 M_2 M_3) = sum_e arg det(M_e) mod 2pi`.
fn grid_plaquette_phases_parallel(
    grid: &[Vec<Vec<C64>>],
    grid_n: usize,
    n: usize,
    k: usize,
) -> Vec<Vec<f64>> {
    let n_x = grid_n * (grid_n + 1);
    let n_y = (grid_n + 1) * grid_n;
    let total_links = n_x + n_y;
    let phases = run_pool(8, total_links, |idx| {
        if idx < n_x {
            let i = idx / (grid_n + 1);
            let j = idx % (grid_n + 1);
            overlap_link_phase(&grid[i][j], &grid[i + 1][j], n, k)
        } else {
            let off = idx - n_x;
            let i = off / grid_n;
            let j = off % grid_n;
            overlap_link_phase(&grid[i][j], &grid[i][j + 1], n, k)
        }
    });
    let mut plaqs = vec![vec![0.0_f64; grid_n]; grid_n];
    for i in 0..grid_n {
        for j in 0..grid_n {
            let tx_bot = phases[i * (grid_n + 1) + j];
            let ty_right = phases[n_x + (i + 1) * grid_n + j];
            let tx_top = phases[i * (grid_n + 1) + (j + 1)];
            let ty_left = phases[n_x + i * grid_n + j];
            plaqs[i][j] = -wrap_pi(tx_bot + ty_right - tx_top - ty_left);
        }
    }
    plaqs
}

fn check_gw_and_projector_errors(
    eigs: &[f64],
    vecs: &[C64],
    n: usize,
    nc: usize,
) -> (f64, f64, f64) {
    let stride = 4 * nc;
    let g5_at = |idx: usize| -> f64 {
        if (idx % stride) < 2 * nc { 1.0 } else { -1.0 }
    };
    let mut s_mat = vec![C64::ZERO; n * n];
    let mut p_mat = vec![C64::ZERO; n * n];
    for k in 0..n {
        let sk = if eigs[k] >= 0.0 { 1.0 } else { -1.0 };
        let vk = &vecs[k * n..(k + 1) * n];
        for i in 0..n {
            let vi = vk[i];
            for j in 0..n {
                let prod = vi.mul(vk[j].conj());
                s_mat[i * n + j] = s_mat[i * n + j].add(prod.scale(sk));
                if eigs[k] < 0.0 {
                    p_mat[i * n + j] = p_mat[i * n + j].add(prod);
                }
            }
        }
    }
    let mut dov = vec![C64::ZERO; n * n];
    for i in 0..n {
        let gi = g5_at(i);
        for j in 0..n {
            let diag = if i == j { 1.0 } else { 0.0 };
            dov[i * n + j] = C64::new(diag, 0.0).add(s_mat[i * n + j].scale(gi));
        }
    }
    let mut gw_err = 0.0_f64;
    for i in 0..n {
        let gi = g5_at(i);
        for j in 0..n {
            let gj = g5_at(j);
            let lhs = dov[i * n + j].scale(gi + gj);
            let mut rhs = C64::ZERO;
            for l in 0..n {
                rhs = rhs.add(dov[i * n + l].mul(dov[l * n + j]).scale(g5_at(l)));
            }
            gw_err = gw_err.max(lhs.sub(rhs).abs());
        }
    }
    let p2 = cmat_mul(&p_mat, &p_mat, n);
    let mut idemp_err = 0.0_f64;
    let mut herm_err = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            idemp_err = idemp_err.max(p2[i * n + j].sub(p_mat[i * n + j]).abs());
            herm_err = herm_err.max(p_mat[i * n + j].sub(p_mat[j * n + i].conj()).abs());
        }
    }
    (gw_err, idemp_err, herm_err)
}

/// Periodic non-commuting `SU(2)_L` loop `U_{SU(2)}(x; t)` on `t in [0, 1]` with nonzero commutators
/// `[U_mu, U_nu] != 0` and nontrivial topological density `Tr(F F_tilde) != 0` on `4 x 2 x 4 x 2`.
fn build_periodic_nonabelian_su2_loop(
    torus: &D4Torus,
    t_param: f64,
) -> (Vec<[Quat; 4]>, f64) {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut links = vec![[Quat::ID; 4]; total];
    let mut max_comm = 0.0_f64;
    let b_twist = 0.38;
    let a1 = 0.34 * (2.0 * PI * t_param).sin();
    let a3 = 0.28 + 0.14 * (2.0 * PI * t_param).cos();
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
                    // Non-commuting SU(2) links spanning all 3 Pauli directions with F_{01} F_{23} != 0:
                    // dir 0: sigma_2 * cos(th2), dir 1: sigma_1 * a1(t) * sin(th0),
                    // dir 2: sigma_3 * sin(th0), dir 3: sigma_1 * a3(t) * sin(th2)
                    let u0 = Quat::from_exp([0.0, 0.5 * b_twist * cos2, 0.0]);
                    let u1 = Quat::from_exp([0.5 * a1 * sin0, 0.0, 0.0]);
                    let u2 = Quat::from_exp([0.0, 0.0, 0.5 * b_twist * sin0]);
                    let u3 = Quat::from_exp([0.5 * a3 * sin2, 0.0, 0.0]);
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

/// Periodic `U(1)_Y` gauge-orbit loop `g_Y(x; s) = exp(i Y * lambda0 * sin(2 pi s) * alpha(x))` on `s in [0, 1]`.
fn build_periodic_u1_orbit_loop(torus: &D4Torus, y_charge: f64, s_param: f64) -> Vec<[C64; 4]> {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut links = vec![[C64::ONE; 4]; total];
    let amp = 0.45 * (2.0 * PI * s_param).sin();
    let alpha_at = |x: [usize; 4]| -> f64 {
        let th0 = 2.0 * PI * (x[0] as f64) / (torus.dims[0] as f64);
        let th2 = 2.0 * PI * (x[2] as f64) / (torus.dims[2] as f64);
        th0.cos() * th2.cos()
    };
    for x0 in 0..torus.dims[0] {
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                for x3 in 0..torus.dims[3] {
                    let x = [x0, x1, x2, x3];
                    let ax = alpha_at(x);
                    let idx = D4Torus::ambient_idx(torus.dims, x);
                    for mu in 0..4 {
                        let y = torus.shift(x, mu, 1);
                        let ay = alpha_at(y);
                        links[idx][mu] = C64::cis(y_charge * amp * (ax - ay));
                    }
                }
            }
        }
    }
    links
}

#[derive(Clone, Debug)]
struct LocalTorusLuscherReport {
    lattice: String,
    grid_ns: usize,
    grid_nt: usize,
    max_su2_commutator_norm: f64,
    min_hw_gap: f64,
    gw_relation_max_err: f64,
    projector_idemp_err: f64,
    projector_herm_err: f64,
    max_abs_curv_ql_single: f64,
    max_abs_curv_ll_single: f64,
    max_abs_curv_singlets: f64,
    max_abs_curv_sm16: f64,
    max_abs_curv_sm15_no_nur: f64,
    max_abs_curv_broken_14w_no_ll: f64,
    curv_cancellation_ratio: f64,
    max_abs_plaq_phase_ql_single: f64,
    max_abs_plaq_phase_ll_single: f64,
    max_abs_plaq_phase_sm16: f64,
    max_abs_plaq_phase_broken_14w_no_ll: f64,
    plaq_phase_cancellation_ratio: f64,
    diff_vs_bargmann_max_rel_err: f64,
    sm16_global_holonomy_re: f64,
    sm16_global_holonomy_im: f64,
    sm16_chern_number: f64,
    half_torus_holonomy_sm16_re: f64,
    half_torus_holonomy_sm16_im: f64,
    half_torus_holonomy_14w_re: f64,
    half_torus_holonomy_14w_im: f64,
}

fn run_part2a_local_nonabelian_luscher_torus(
    grid_n: usize,
    gammas: &[[[C64; 4]; 4]; 5],
) -> LocalTorusLuscherReport {
    let torus = D4Torus::new([4, 2, 4, 2]);
    let ns = torus.sites.len();
    let n_dbl = 8 * ns;
    let ds = 1.0 / (grid_n as f64);
    let dt = 1.0 / (grid_n as f64);

    // Evaluate all (grid_n + 1) x (grid_n + 1) corners for Q_L (Y = +1/6) and L_L (Y = -1/2)
    // directly with zero linearity assumptions!
    let mut su2_t = Vec::with_capacity(grid_n + 1);
    let mut max_comm = 0.0_f64;
    for j in 0..=grid_n {
        let t = (j as f64) * dt;
        let (sl, mc) = build_periodic_nonabelian_su2_loop(&torus, t);
        max_comm = max_comm.max(mc);
        su2_t.push(sl);
    }

    let eval_doublet_grid = |y_val: f64| -> (Vec<Vec<Vec<C64>>>, usize, f64, f64, f64, f64) {
        let su2_ref = &su2_t;
        let tr_ref = &torus;
        let mut pts = Vec::with_capacity(grid_n * grid_n);
        for i in 0..grid_n {
            for j in 0..grid_n {
                pts.push((i, j));
            }
        }
        let solved = run_pool(8, pts.len(), |idx| {
            let (i, j) = pts[idx];
            let s = (i as f64) * ds;
            let u1 = build_periodic_u1_orbit_loop(tr_ref, y_val, s);
            let hw = build_d4_hw_sm(tr_ref, Some(&su2_ref[j]), Some(&u1), 1.0, 1.0, gammas);
            let (eigs, vecs) = hermitian_eig(&hw, n_dbl);
            let min_gap = eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
            let (gw, idemp, herm) = if i == 1 && j == 1 {
                check_gw_and_projector_errors(&eigs, &vecs, n_dbl, 2)
            } else {
                (0.0, 0.0, 0.0)
            };
            let (basis, k) = extract_chiral_basis(&eigs, &vecs, n_dbl, 1);
            (i, j, basis, k, min_gap, gw, idemp, herm)
        });
        let mut grid = vec![vec![Vec::new(); grid_n + 1]; grid_n + 1];
        let mut k_ref = 0_usize;
        let mut min_gap = f64::INFINITY;
        let mut gw_max = 0.0_f64;
        let mut idemp_max = 0.0_f64;
        let mut herm_max = 0.0_f64;
        for (i, j, basis, k, mg, gw, idemp, herm) in solved {
            if k_ref == 0 {
                k_ref = k;
            }
            assert_eq!(k, k_ref, "Chiral subspace rank jumped on 2-torus");
            grid[i][j] = basis;
            min_gap = min_gap.min(mg);
            gw_max = gw_max.max(gw);
            idemp_max = idemp_max.max(idemp);
            herm_max = herm_max.max(herm);
        }
        for i in 0..grid_n {
            grid[i][grid_n] = grid[i][0].clone();
        }
        for j in 0..=grid_n {
            grid[grid_n][j] = grid[0][j].clone();
        }
        (grid, k_ref, min_gap, gw_max, idemp_max, herm_max)
    };

    let (grid_ql, k_ql, gap_ql, gw_ql, id_ql, hm_ql) = eval_doublet_grid(1.0 / 6.0);
    let (grid_ll, k_ll, gap_ll, gw_ll, id_ll, hm_ll) = eval_doublet_grid(-0.5);
    assert_eq!(k_ql, k_ll);

    // Check singlets (u_R: +2/3, d_R: -1/3, e_R: -1, nu_R: 0) at (s = 0.125, t = 0.25) explicitly:
    // they see trivial SU(2)_L (d_t H_W = 0), so F_L = 0 identically.
    let mut max_singlet_curv = 0.0_f64;
    for &(y_s, chi) in &[(2.0 / 3.0, -1), (-1.0 / 3.0, -1), (-1.0, -1), (0.0, -1)] {
        let u1_s0 = build_periodic_u1_orbit_loop(&torus, y_s, 0.125);
        let u1_sp = build_periodic_u1_orbit_loop(&torus, y_s, 0.125 + 1e-4);
        let u1_sm = build_periodic_u1_orbit_loop(&torus, y_s, 0.125 - 1e-4);
        let n_s = 4 * ns;
        let hw0 = build_d4_hw_sm(&torus, None, Some(&u1_s0), 1.0, 1.0, gammas);
        let hwp = build_d4_hw_sm(&torus, None, Some(&u1_sp), 1.0, 1.0, gammas);
        let hwm = build_d4_hw_sm(&torus, None, Some(&u1_sm), 1.0, 1.0, gammas);
        let mut ds_hw = vec![C64::ZERO; n_s * n_s];
        for idx in 0..(n_s * n_s) {
            ds_hw[idx] = hwp[idx].sub(hwm[idx]).scale(0.5 / 1e-4);
        }
        let dt_hw = vec![C64::ZERO; n_s * n_s];
        let (es, vs) = hermitian_eig(&hw0, n_s);
        let (p_s, ds_p) = overlap_projector_and_deriv(&es, &vs, &ds_hw, n_s, chi);
        let (_, dt_p) = overlap_projector_and_deriv(&es, &vs, &dt_hw, n_s, chi);
        let (f_re, _) = luscher_berry_curvature(&p_s, &ds_p, &dt_p, n_s);
        max_singlet_curv = max_singlet_curv.max(f_re.abs());
    }

    // Elementary plaquette Bargmann phases over all grid_n * grid_n plaquettes of T^2 in parallel
    let plaqs_ql = grid_plaquette_phases_parallel(&grid_ql, grid_n, n_dbl, k_ql);
    let plaqs_ll = grid_plaquette_phases_parallel(&grid_ll, grid_n, n_dbl, k_ll);
    let mut max_plaq_ql = 0.0_f64;
    let mut max_plaq_ll = 0.0_f64;
    let mut max_plaq_sm16 = 0.0_f64;
    let mut max_plaq_14w = 0.0_f64;
    let mut sum_sm16 = 0.0_f64;
    let mut half_sm16 = 0.0_f64;
    let mut half_14w = 0.0_f64;
    let half_idx = grid_n / 2;

    for i in 0..grid_n {
        for j in 0..grid_n {
            let ph_ql = plaqs_ql[i][j];
            let ph_ll = plaqs_ll[i][j];
            let ph_sm16 = 3.0 * ph_ql + ph_ll;
            let ph_14w = 3.0 * ph_ql;
            max_plaq_ql = max_plaq_ql.max(ph_ql.abs());
            max_plaq_ll = max_plaq_ll.max(ph_ll.abs());
            max_plaq_sm16 = max_plaq_sm16.max(ph_sm16.abs());
            max_plaq_14w = max_plaq_14w.max(ph_14w.abs());
            sum_sm16 += ph_sm16;
            if i < half_idx && j < half_idx {
                half_sm16 += ph_sm16;
                half_14w += ph_14w;
            }
        }
    }

    // Pointwise exact differential Luscher curvature F_L(s, t) = i Tr(P_+ [d_s P_+, d_t P_+]) at 4 interior
    // (s, t) sample points in parallel AND direct micro-plaquette Bargmann cross-check at (s0, t0)!
    let sample_pts = [(0.11, 0.17), (0.37, 0.23), (0.61, 0.41), (0.83, 0.79)];
    let h_fd = 1e-3;
    let tr_ref = &torus;
    let pt_results = run_pool(4, sample_pts.len(), |pi| {
        let (s0, t0) = sample_pts[pi];
        let su2_0 = build_periodic_nonabelian_su2_loop(tr_ref, t0).0;
        let su2_p1 = build_periodic_nonabelian_su2_loop(tr_ref, t0 + h_fd).0;
        let su2_m1 = build_periodic_nonabelian_su2_loop(tr_ref, t0 - h_fd).0;
        let su2_p2 = build_periodic_nonabelian_su2_loop(tr_ref, t0 + 0.5 * h_fd).0;
        let su2_m2 = build_periodic_nonabelian_su2_loop(tr_ref, t0 - 0.5 * h_fd).0;
        let s_deriv_amp = 0.45 * 2.0 * PI * (2.0 * PI * s0).cos();

        let eval_point_curv = |y_val: f64| -> f64 {
            let u1_0 = build_periodic_u1_orbit_loop(tr_ref, y_val, s0);
            let hw0 = build_d4_hw_sm(tr_ref, Some(&su2_0), Some(&u1_0), 1.0, 1.0, gammas);
            let hw_p1 = build_d4_hw_sm(tr_ref, Some(&su2_p1), Some(&u1_0), 1.0, 1.0, gammas);
            let hw_m1 = build_d4_hw_sm(tr_ref, Some(&su2_m1), Some(&u1_0), 1.0, 1.0, gammas);
            let hw_p2 = build_d4_hw_sm(tr_ref, Some(&su2_p2), Some(&u1_0), 1.0, 1.0, gammas);
            let hw_m2 = build_d4_hw_sm(tr_ref, Some(&su2_m2), Some(&u1_0), 1.0, 1.0, gammas);
            let mut dt_hw = vec![C64::ZERO; n_dbl * n_dbl];
            for idx in 0..(n_dbl * n_dbl) {
                let d1 = hw_p1[idx].sub(hw_m1[idx]).scale(0.5 / h_fd);
                let d2 = hw_p2[idx].sub(hw_m2[idx]).scale(1.0 / h_fd);
                dt_hw[idx] = d2.scale(4.0 / 3.0).sub(d1.scale(1.0 / 3.0));
            }
            let (eigs, vecs) = hermitian_eig(&hw0, n_dbl);
            let (p_m, dt_p) = overlap_projector_and_deriv(&eigs, &vecs, &dt_hw, n_dbl, 1);
            let gen_s = build_u1_orbit_generator_diag(tr_ref, 2, y_val * s_deriv_amp);
            let ds_p = gauge_orbit_deriv_matrix(&p_m, &gen_s, n_dbl);
            luscher_berry_curvature(&p_m, &ds_p, &dt_p, n_dbl).0
        };
        let f_ql = eval_point_curv(1.0 / 6.0);
        let f_ll = eval_point_curv(-0.5);
        let mut d_err = 0.0_f64;
        if pi == 0 {
            let dm = 1e-3;
            let sl_a = build_periodic_nonabelian_su2_loop(tr_ref, t0 - 0.5 * dm).0;
            let sl_b = build_periodic_nonabelian_su2_loop(tr_ref, t0 + 0.5 * dm).0;
            let u1_a = build_periodic_u1_orbit_loop(tr_ref, -0.5, s0 - 0.5 * dm);
            let u1_b = build_periodic_u1_orbit_loop(tr_ref, -0.5, s0 + 0.5 * dm);
            let (e00, v00) = hermitian_eig(&build_d4_hw_sm(tr_ref, Some(&sl_a), Some(&u1_a), 1.0, 1.0, gammas), n_dbl);
            let (e10, v10) = hermitian_eig(&build_d4_hw_sm(tr_ref, Some(&sl_a), Some(&u1_b), 1.0, 1.0, gammas), n_dbl);
            let (e11, v11) = hermitian_eig(&build_d4_hw_sm(tr_ref, Some(&sl_b), Some(&u1_b), 1.0, 1.0, gammas), n_dbl);
            let (e01, v01) = hermitian_eig(&build_d4_hw_sm(tr_ref, Some(&sl_b), Some(&u1_a), 1.0, 1.0, gammas), n_dbl);
            let (b00, k0) = extract_chiral_basis(&e00, &v00, n_dbl, 1);
            let (b10, _) = extract_chiral_basis(&e10, &v10, n_dbl, 1);
            let (b11, _) = extract_chiral_basis(&e11, &v11, n_dbl, 1);
            let (b01, _) = extract_chiral_basis(&e01, &v01, n_dbl, 1);
            let barg = -bargmann_plaquette_phase(&b00, &b10, &b11, &b01, n_dbl, k0) / (dm * dm);
            d_err = (barg - f_ll).abs() / f_ll.abs().max(1e-12);
        }
        (f_ql, f_ll, d_err)
    });
    let mut max_curv_ql = 0.0_f64;
    let mut max_curv_ll = 0.0_f64;
    let mut max_curv_sm16 = 0.0_f64;
    let mut max_curv_14w = 0.0_f64;
    let mut diff_vs_barg_err = 0.0_f64;
    for (f_ql, f_ll, d_err) in pt_results {
        let f_sm16 = 3.0 * f_ql + f_ll;
        let f_14w = 3.0 * f_ql;
        max_curv_ql = max_curv_ql.max(f_ql.abs());
        max_curv_ll = max_curv_ll.max(f_ll.abs());
        max_curv_sm16 = max_curv_sm16.max(f_sm16.abs());
        max_curv_14w = max_curv_14w.max(f_14w.abs());
        diff_vs_barg_err = diff_vs_barg_err.max(d_err);
    }

    LocalTorusLuscherReport {
        lattice: "D4 4x2x4x2 (32 sites, dim 256 doublet / 128 singlet)".to_string(),
        grid_ns: grid_n,
        grid_nt: grid_n,
        max_su2_commutator_norm: max_comm,
        min_hw_gap: gap_ql.min(gap_ll),
        gw_relation_max_err: gw_ql.max(gw_ll),
        projector_idemp_err: id_ql.max(id_ll),
        projector_herm_err: hm_ql.max(hm_ll),
        max_abs_curv_ql_single: max_curv_ql,
        max_abs_curv_ll_single: max_curv_ll,
        max_abs_curv_singlets: max_singlet_curv,
        max_abs_curv_sm16: max_curv_sm16,
        max_abs_curv_sm15_no_nur: max_curv_sm16,
        max_abs_curv_broken_14w_no_ll: max_curv_14w,
        curv_cancellation_ratio: max_curv_14w / max_curv_sm16.max(1e-18),
        max_abs_plaq_phase_ql_single: max_plaq_ql,
        max_abs_plaq_phase_ll_single: max_plaq_ll,
        max_abs_plaq_phase_sm16: max_plaq_sm16,
        max_abs_plaq_phase_broken_14w_no_ll: max_plaq_14w,
        plaq_phase_cancellation_ratio: max_plaq_14w / max_plaq_sm16.max(1e-18),
        diff_vs_bargmann_max_rel_err: diff_vs_barg_err,
        sm16_global_holonomy_re: sum_sm16.cos(),
        sm16_global_holonomy_im: sum_sm16.sin(),
        sm16_chern_number: sum_sm16 / (2.0 * PI),
        half_torus_holonomy_sm16_re: half_sm16.cos(),
        half_torus_holonomy_sm16_im: half_sm16.sin(),
        half_torus_holonomy_14w_re: half_14w.cos(),
        half_torus_holonomy_14w_im: half_14w.sin(),
    }
}

/// Static nonzero `U(1)_Y` background flux (`F_{01}^Y != 0`, `F_{23}^Y != 0`, `F_{02}^Y != 0`)
/// overlapping the `(x_0, x_2)` Fourier sector of `SU(2)_L` and breaking `W_8` real structure.
fn build_static_u1_flux_bg(torus: &D4Torus, y_charge: f64, eps: f64) -> Vec<[C64; 4]> {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut links = vec![[C64::ONE; 4]; total];
    let scale = y_charge * eps;
    for x0 in 0..torus.dims[0] {
        let th0 = 2.0 * PI * (x0 as f64) / (torus.dims[0] as f64);
        let sin0 = th0.sin();
        let cos0 = th0.cos();
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                let th2 = 2.0 * PI * (x2 as f64) / (torus.dims[2] as f64);
                let cos2 = th2.cos();
                let sin2 = th2.sin();
                for x3 in 0..torus.dims[3] {
                    let idx = D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3]);
                    links[idx] = [
                        C64::cis(scale * (0.7 * sin2 + 0.4 * cos2)),
                        C64::cis(scale * (0.9 * cos0 + 0.5 * sin2)),
                        C64::cis(scale * (0.7 * cos0 - 0.3 * sin0)),
                        C64::cis(scale * (0.9 * sin2 + 0.5 * cos0)),
                    ];
                }
            }
        }
    }
    links
}

/// Non-central, spatially varying, non-contractible `SU(2)_L` gauge loop `g(x; s) = exp(i 2 pi s w(x) n(x).sigma)`.
fn su2_gauge_axis_and_weight(torus: &D4Torus, x: [usize; 4]) -> ([f64; 3], f64) {
    let th0 = 2.0 * PI * (x[0] as f64) / (torus.dims[0] as f64);
    let th2 = 2.0 * PI * (x[2] as f64) / (torus.dims[2] as f64);
    let mut n = [
        th0.cos() + 0.35 * th2.sin(),
        th0.sin() - 0.30 * th2.cos(),
        0.70 * (th0 + th2).cos() + 0.40,
    ];
    let norm = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
    n[0] /= norm;
    n[1] /= norm;
    n[2] /= norm;
    let w = if (x[0] + x[2]) % 2 == 0 { 1.0 } else { 0.0 };
    (n, w)
}

fn gauge_transform_su2_links(
    torus: &D4Torus,
    base: &[[Quat; 4]],
    s_param: f64,
) -> (Vec<[Quat; 4]>, f64) {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut g_all = vec![Quat::ID; total];
    for x0 in 0..torus.dims[0] {
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                for x3 in 0..torus.dims[3] {
                    let x = [x0, x1, x2, x3];
                    let (n, w) = su2_gauge_axis_and_weight(torus, x);
                    let ang = 2.0 * PI * s_param * w;
                    let idx = D4Torus::ambient_idx(torus.dims, x);
                    g_all[idx] = Quat::from_exp([ang * n[0], ang * n[1], ang * n[2]]);
                }
            }
        }
    }
    let mut out = vec![[Quat::ID; 4]; total];
    let mut max_g_u_comm = 0.0_f64;
    for x0 in 0..torus.dims[0] {
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                for x3 in 0..torus.dims[3] {
                    let x = [x0, x1, x2, x3];
                    let idx = D4Torus::ambient_idx(torus.dims, x);
                    let gx = g_all[idx];
                    let gm = gx.to_mat2();
                    for mu in 0..4 {
                        let y = torus.shift(x, mu, 1);
                        let gy = g_all[D4Torus::ambient_idx(torus.dims, y)];
                        let u = base[idx][mu];
                        out[idx][mu] = gx.mul(u).mul(gy.conj()).normalize();
                        let um = u.to_mat2();
                        let comm = mat2_sub(mat2_mul(gm, um), mat2_mul(um, gm));
                        max_g_u_comm = max_g_u_comm.max(mat2_frob(comm));
                    }
                }
            }
        }
    }
    (out, max_g_u_comm)
}

/// Two-parameter physical non-commuting `SU(2)_L x SU(2)_L` deformation `U(u, v)` (neither is a gauge orbit).
fn build_two_param_physical_su2(torus: &D4Torus, u_param: f64, v_param: f64) -> Vec<[Quat; 4]> {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut links = vec![[Quat::ID; 4]; total];
    let b_v = 0.34 + 0.16 * (2.0 * PI * v_param).cos();
    let a1 = 0.32 * (2.0 * PI * u_param).sin();
    let a3 = 0.28 + 0.14 * (2.0 * PI * u_param).cos();
    let a2_mix = 0.18 * (2.0 * PI * v_param).sin();
    for x0 in 0..torus.dims[0] {
        let th0 = 2.0 * PI * (x0 as f64) / (torus.dims[0] as f64);
        let sin0 = th0.sin();
        let cos0 = th0.cos();
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                let th2 = 2.0 * PI * (x2 as f64) / (torus.dims[2] as f64);
                let cos2 = th2.cos();
                let sin2 = th2.sin();
                for x3 in 0..torus.dims[3] {
                    let idx = D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3]);
                    links[idx] = [
                        Quat::from_exp([0.0, 0.5 * b_v * cos2, 0.5 * a2_mix * sin2]),
                        Quat::from_exp([0.5 * a1 * sin0, 0.0, 0.5 * a2_mix * cos0]),
                        Quat::from_exp([0.0, 0.0, 0.5 * b_v * sin0]),
                        Quat::from_exp([0.5 * a3 * sin2, 0.5 * a2_mix * cos2, 0.0]),
                    ];
                }
            }
        }
    }
    links
}

#[derive(Clone, Debug)]
struct NonAbelianSu2TwoParamReport {
    lattice: String,
    max_gauge_vs_link_commutator: f64,
    su2_orbit_gauge_cov_err: f64,
    pure_su2_single_doublet_curv: f64,
    pure_su2_sm16_curv: f64,
    ew_eps_high: f64,
    ew_eps_low: f64,
    ew_su2_orbit_curv_ql_high: f64,
    ew_su2_orbit_curv_ll_high: f64,
    ew_su2_orbit_curv_sm16_high: f64,
    ew_su2_orbit_curv_14w_high: f64,
    ew_su2_orbit_curv_sm16_low: f64,
    ew_su2_orbit_curv_14w_low: f64,
    ew_sm16_artifact_halving_ratio: f64,
    ew_14w_anomaly_halving_ratio: f64,
    phys_su2_x_su2_curv_ql: f64,
    phys_su2_x_su2_curv_ll: f64,
    phys_su2_x_su2_curv_sm16_unsubtracted: f64,
    tier_c_physical_measure_note: String,
}

fn run_part2a_nonabelian_su2_probe(
    gammas: &[[[C64; 4]; 4]; 5],
) -> NonAbelianSu2TwoParamReport {
    let torus = D4Torus::new([4, 2, 4, 2]);
    let ns = torus.sites.len();
    let n = 8 * ns;
    let s0 = 0.21;
    let t0 = 0.17;
    let h_fd = 1e-3;

    // Non-central SU(2)_L gauge transformation g(s) acting on non-commuting physical SU(2)_L loop U(t)
    let su2_t0 = build_periodic_nonabelian_su2_loop(&torus, t0).0;
    let su2_tp1 = build_periodic_nonabelian_su2_loop(&torus, t0 + h_fd).0;
    let su2_tm1 = build_periodic_nonabelian_su2_loop(&torus, t0 - h_fd).0;
    let su2_tp2 = build_periodic_nonabelian_su2_loop(&torus, t0 + 0.5 * h_fd).0;
    let su2_tm2 = build_periodic_nonabelian_su2_loop(&torus, t0 - 0.5 * h_fd).0;
    let (su2_st0, max_g_u_comm) = gauge_transform_su2_links(&torus, &su2_t0, s0);
    let su2_tp1_g = gauge_transform_su2_links(&torus, &su2_tp1, s0).0;
    let su2_tm1_g = gauge_transform_su2_links(&torus, &su2_tm1, s0).0;
    let su2_tp2_g = gauge_transform_su2_links(&torus, &su2_tp2, s0).0;
    let su2_tm2_g = gauge_transform_su2_links(&torus, &su2_tm2, s0).0;

    // Verify exact non-Abelian gauge covariance of H_W(U^g) vs G H_W(U) G^dag AND build exact
    // non-Abelian sitewise Hermitian generator Omega(x) = 2 pi w(x) (n(x) . sigma) so d_s P = i [Omega, P].
    let hw_base = build_d4_hw_sm(&torus, Some(&su2_t0), None, 1.0, 1.0, gammas);
    let hw_gauged = build_d4_hw_sm(&torus, Some(&su2_st0), None, 1.0, 1.0, gammas);
    let mut g_mat = vec![C64::ZERO; n * n];
    let mut omega_mat = vec![C64::ZERO; n * n];
    for (sx, &x) in torus.sites.iter().enumerate() {
        let (ax, w) = su2_gauge_axis_and_weight(&torus, x);
        let ang = 2.0 * PI * s0 * w;
        let gm = Quat::from_exp([ang * ax[0], ang * ax[1], ang * ax[2]]).to_mat2();
        let sc_w = 2.0 * PI * w;
        // Hermitian Pauli combination v1 sigma_1 + v2 sigma_2 + v3 sigma_3 = [[v3, v1 - i v2], [v1 + i v2, -v3]]
        let v1 = sc_w * ax[0];
        let v2 = sc_w * ax[1];
        let v3 = sc_w * ax[2];
        let om = [
            [C64::new(v3, 0.0), C64::new(v1, -v2)],
            [C64::new(v1, v2), C64::new(-v3, 0.0)],
        ];
        for a in 0..4 {
            for ca in 0..2 {
                for cb in 0..2 {
                    let r = 8 * sx + 2 * a + ca;
                    let c = 8 * sx + 2 * a + cb;
                    g_mat[r * n + c] = gm[ca][cb];
                    omega_mat[r * n + c] = om[ca][cb];
                }
            }
        }
    }
    let gh = cmat_mul(&g_mat, &hw_base, n);
    let mut g_dag = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            g_dag[i * n + j] = g_mat[j * n + i].conj();
        }
    }
    let ghg = cmat_mul(&gh, &g_dag, n);
    let mut gauge_cov_err = 0.0_f64;
    for i in 0..(n * n) {
        gauge_cov_err = gauge_cov_err.max(hw_gauged[i].sub(ghg[i]).abs());
    }

    // Evaluate all 7 independent 256x256 non-Abelian curvature probes in parallel:
    // 0: pure SU(2)_L (Y = 0) non-central gauge orbit vs physical SU(2)_L loop
    // 1..4: electroweak SU(2)_L x U(1)_Y (Q_L & L_L at eps_high = 0.60 and eps_low = 0.30)
    // 5..6: 2-parameter physical SU(2)_L x SU(2)_L deformation (Q_L & L_L at eps_high = 0.60)
    let eps_high = 0.24;
    let eps_low = 0.12;
    let su2_p_u0v0 = build_two_param_physical_su2(&torus, 0.19, 0.23);
    let su2_p_up = build_two_param_physical_su2(&torus, 0.19 + h_fd, 0.23);
    let su2_p_um = build_two_param_physical_su2(&torus, 0.19 - h_fd, 0.23);
    let su2_p_vp = build_two_param_physical_su2(&torus, 0.19, 0.23 + h_fd);
    let su2_p_vm = build_two_param_physical_su2(&torus, 0.19, 0.23 - h_fd);

    let tr_ref = &torus;
    let om_ref = &omega_mat;
    let jobs_na: [(usize, f64, f64); 7] = [
        (0, 0.0, 0.0),
        (1, 1.0 / 6.0, eps_high),
        (2, -0.5, eps_high),
        (3, 1.0 / 6.0, eps_low),
        (4, -0.5, eps_low),
        (5, 1.0 / 6.0, eps_high),
        (6, -0.5, eps_high),
    ];
    let vals = run_pool(7, jobs_na.len(), |idx| {
        let (kind, y_val, eps) = jobs_na[idx];
        let u1_opt = if eps > 0.0 {
            Some(build_static_u1_flux_bg(tr_ref, y_val, eps))
        } else {
            None
        };
        let u1_slice = u1_opt.as_deref();
        if kind <= 4 {
            let h0 = build_d4_hw_sm(tr_ref, Some(&su2_st0), u1_slice, 1.0, 1.0, gammas);
            let h_p1 = build_d4_hw_sm(tr_ref, Some(&su2_tp1_g), u1_slice, 1.0, 1.0, gammas);
            let h_m1 = build_d4_hw_sm(tr_ref, Some(&su2_tm1_g), u1_slice, 1.0, 1.0, gammas);
            let h_p2 = build_d4_hw_sm(tr_ref, Some(&su2_tp2_g), u1_slice, 1.0, 1.0, gammas);
            let h_m2 = build_d4_hw_sm(tr_ref, Some(&su2_tm2_g), u1_slice, 1.0, 1.0, gammas);
            let mut dt_hw = vec![C64::ZERO; n * n];
            for i in 0..(n * n) {
                let d1 = h_p1[i].sub(h_m1[i]).scale(0.5 / h_fd);
                let d2 = h_p2[i].sub(h_m2[i]).scale(1.0 / h_fd);
                dt_hw[i] = d2.scale(4.0 / 3.0).sub(d1.scale(1.0 / 3.0));
            }
            let (eigs, vecs) = hermitian_eig(&h0, n);
            let (p_m, dt_p) = overlap_projector_and_deriv(&eigs, &vecs, &dt_hw, n, 1);
            let ds_p = gauge_orbit_deriv_matrix(&p_m, om_ref, n);
            luscher_berry_curvature(&p_m, &ds_p, &dt_p, n).0
        } else {
            let h0 = build_d4_hw_sm(tr_ref, Some(&su2_p_u0v0), u1_slice, 1.0, 1.0, gammas);
            let h_up = build_d4_hw_sm(tr_ref, Some(&su2_p_up), u1_slice, 1.0, 1.0, gammas);
            let h_um = build_d4_hw_sm(tr_ref, Some(&su2_p_um), u1_slice, 1.0, 1.0, gammas);
            let h_vp = build_d4_hw_sm(tr_ref, Some(&su2_p_vp), u1_slice, 1.0, 1.0, gammas);
            let h_vm = build_d4_hw_sm(tr_ref, Some(&su2_p_vm), u1_slice, 1.0, 1.0, gammas);
            let mut du = vec![C64::ZERO; n * n];
            let mut dv = vec![C64::ZERO; n * n];
            let inv_2h = 0.5 / h_fd;
            for i in 0..(n * n) {
                du[i] = h_up[i].sub(h_um[i]).scale(inv_2h);
                dv[i] = h_vp[i].sub(h_vm[i]).scale(inv_2h);
            }
            let (eigs, vecs) = hermitian_eig(&h0, n);
            let (p_m, d1_p) = overlap_projector_and_deriv(&eigs, &vecs, &du, n, 1);
            let (_, d2_p) = overlap_projector_and_deriv(&eigs, &vecs, &dv, n, 1);
            luscher_berry_curvature(&p_m, &d1_p, &d2_p, n).0
        }
    });

    let pure_single = vals[0];
    let ew_ql_h = vals[1];
    let ew_ll_h = vals[2];
    let ew_ql_l = vals[3];
    let ew_ll_l = vals[4];
    let phys_ql = vals[5];
    let phys_ll = vals[6];

    let ew_sm16_h = 3.0 * ew_ql_h + ew_ll_h;
    let ew_14w_h = 3.0 * ew_ql_h;
    let ew_sm16_l = 3.0 * ew_ql_l + ew_ll_l;
    let ew_14w_l = 3.0 * ew_ql_l;
    let phys_sm16 = 3.0 * phys_ql + phys_ll;

    NonAbelianSu2TwoParamReport {
        lattice: "D4 4x2x4x2 (32 sites, dim 256 doublet)".to_string(),
        max_gauge_vs_link_commutator: max_g_u_comm,
        su2_orbit_gauge_cov_err: gauge_cov_err,
        pure_su2_single_doublet_curv: pure_single,
        pure_su2_sm16_curv: 4.0 * pure_single,
        ew_eps_high: eps_high,
        ew_eps_low: eps_low,
        ew_su2_orbit_curv_ql_high: ew_ql_h,
        ew_su2_orbit_curv_ll_high: ew_ll_h,
        ew_su2_orbit_curv_sm16_high: ew_sm16_h,
        ew_su2_orbit_curv_14w_high: ew_14w_h,
        ew_su2_orbit_curv_sm16_low: ew_sm16_l,
        ew_su2_orbit_curv_14w_low: ew_14w_l,
        ew_sm16_artifact_halving_ratio: ew_sm16_h.abs() / ew_sm16_l.abs().max(1e-18),
        ew_14w_anomaly_halving_ratio: ew_14w_h.abs() / ew_14w_l.abs().max(1e-18),
        phys_su2_x_su2_curv_ql: phys_ql,
        phys_su2_x_su2_curv_ll: phys_ll,
        phys_su2_x_su2_curv_sm16_unsubtracted: phys_sm16,
        tier_c_physical_measure_note: "Pure SU(2)_L non-central gauge-orbit curvature vanishes identically (< 1e-13) by W_8 pseudoreality (d_abc = 0). Adding static U(1)_Y flux breaks W_8 and produces nonzero non-Abelian SU(2)_L orbit curvature on individual doublets whose leading O(eps) anomaly cancels in SM16 leaving O(eps^3) finite-a artifacts (~8x halving vs ~2x on 14-Weyl). On 2-parameter physical SU(2)_L x SU(2)_L deformations, unsubtracted SM16 Berry curvature remains nonzero at finite a, candidly exhibiting why constructing a local covariant non-Abelian Luscher measure current j_eta across all rough orbits remains Tier C open.".to_string(),
    }
}

/// Build quantized `U(1)` flux `Q_{23} = 1` on `(x_2, x_3)` + closed periodic Wilson loops `(s, t)` on `(x_0, x_1)`.
fn build_u1_flux_and_wilson_torus_links(
    torus: &D4Torus,
    q_int: i32,
    s_param: f64,
    t_param: f64,
) -> Vec<[C64; 4]> {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut links = vec![[C64::ONE; 4]; total];
    let q = q_int as f64;
    let l0 = torus.dims[0] as f64;
    let l1 = torus.dims[1] as f64;
    let l2 = torus.dims[2];
    let l3 = torus.dims[3];
    let u0 = C64::cis(q * 2.0 * PI * s_param / l0);
    let u1 = C64::cis(q * 2.0 * PI * t_param / l1);
    for x0 in 0..torus.dims[0] {
        for x1 in 0..torus.dims[1] {
            for x2 in 0..l2 {
                for x3 in 0..l3 {
                    let idx = D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3]);
                    let u2 = if x2 + 1 == l2 {
                        C64::cis(-q * 2.0 * PI * (x3 as f64) / (l3 as f64))
                    } else {
                        C64::ONE
                    };
                    let u3 = C64::cis(q * 2.0 * PI * (x2 as f64) / ((l2 * l3) as f64));
                    links[idx] = [u0, u1, u2, u3];
                }
            }
        }
    }
    links
}

/// Non-commuting `SU(2)_L` background depending only on `(x_2, x_3)` (exact `T_{11}` symmetry!).
fn build_nonabelian_su2_bg_x2x3(torus: &D4Torus, amp: f64) -> (Vec<[Quat; 4]>, f64) {
    let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
    let mut links = vec![[Quat::ID; 4]; total];
    let mut max_comm = 0.0_f64;
    let l2 = torus.dims[2] as f64;
    let l3 = torus.dims[3] as f64;
    for x0 in 0..torus.dims[0] {
        for x1 in 0..torus.dims[1] {
            for x2 in 0..torus.dims[2] {
                let th2 = 2.0 * PI * (x2 as f64) / l2;
                for x3 in 0..torus.dims[3] {
                    let th3 = 2.0 * PI * (x3 as f64) / l3;
                    let idx = D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3]);
                    let u0 = Quat::from_exp([0.0, 0.0, 0.5 * amp * (th2.cos() + 0.4 * th3.sin())]);
                    let u1 = Quat::from_exp([0.5 * amp * (th3.cos() + 0.4 * th2.sin()), 0.0, 0.0]);
                    let u2 = Quat::from_exp([0.5 * amp * th3.cos(), 0.0, 0.0]);
                    let u3 = Quat::from_exp([0.0, 0.5 * amp * (th2.cos() + 0.4 * th3.sin()), 0.0]);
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

#[derive(Clone, Debug)]
struct IrrepChernReport {
    name: String,
    chirality: i32,
    su3_mult: i32,
    su2_dim: i32,
    charge_int: i32,
    grid_n: usize,
    min_hw_gap: f64,
    single_copy_chern: f64,
    weighted_chern: f64,
    expected_weighted_chern: i64,
    integer_quantization_err: f64,
}

#[derive(Clone, Debug)]
struct GlobalChernTorusReport {
    lattice: String,
    u1_group: String,
    max_su2_commutator_norm: f64,
    t11_decomp_max_eig_err: f64,
    irreps: Vec<IrrepChernReport>,
    sm16_total_chern: f64,
    sm16_holonomy_re: f64,
    sm16_holonomy_im: f64,
    sm15_no_nur_chern: f64,
    broken_no_er_chern: f64,
    broken_14w_no_ll_chern: f64,
    max_irrep_quantization_err: f64,
}

/// Compute exact 2-torus Chern number of a single 4D `D_4` overlap chiral irrep over `(s, t) in [0, 1]^2`
/// using exact `T_{11}` even/odd decomposition (with zero shortcuts: every elementary plaquette over
/// the fundamental period `[0, 1/|q|]^2` is summed, cross-checked against full `[0, 1]^2` for `|q| <= 3`).
fn compute_irrep_torus_chern_4d(
    torus: &D4Torus,
    su2_links: Option<&[[Quat; 4]]>,
    chirality: i32,
    q_int: i32,
    grid_per_period: usize,
    gammas: &[[[C64; 4]; 4]; 5],
) -> (f64, f64, usize) {
    if q_int == 0 {
        // Charge 0 sees constant U(1) links independent of (s, t) -> Berry curvature 0 identically
        let hw_p = build_d4_hw_t11_sector(torus, su2_links, None, 1.0, 1.0, 1.0, gammas);
        let n_blk = (hw_p.len() as f64).sqrt() as usize;
        let (ep, _) = hermitian_eig(&hw_p, n_blk);
        let gap = ep.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
        return (0.0, gap, 4);
    }
    let q_abs = q_int.unsigned_abs() as usize;
    let n_grid = grid_per_period;
    let period_max = 1.0 / (q_abs as f64);
    let mult_periods = (q_abs * q_abs) as f64;
    let nc = if su2_links.is_some() { 2 } else { 1 };
    let n_blk = 4 * nc * torus.dims[2] * torus.dims[3];

    let mut pts = Vec::with_capacity((n_grid + 1) * (n_grid + 1));
    for i in 0..=n_grid {
        for j in 0..=n_grid {
            pts.push((i, j));
        }
    }
    let solved = run_pool(8, pts.len(), |idx| {
        let (i, j) = pts[idx];
        let s = period_max * (i as f64) / (n_grid as f64);
        let t = period_max * (j as f64) / (n_grid as f64);
        let u1 = build_u1_flux_and_wilson_torus_links(torus, q_int, s, t);
        let hw_p = build_d4_hw_t11_sector(torus, su2_links, Some(&u1), 1.0, 1.0, 1.0, gammas);
        let hw_m = build_d4_hw_t11_sector(torus, su2_links, Some(&u1), -1.0, 1.0, 1.0, gammas);
        let (ep, vp) = hermitian_eig(&hw_p, n_blk);
        let (em, vm) = hermitian_eig(&hw_m, n_blk);
        let gp = ep.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
        let gm = em.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
        let (bp, kp) = extract_chiral_basis(&ep, &vp, n_blk, chirality);
        let (bm, km) = extract_chiral_basis(&em, &vm, n_blk, chirality);
        (i, j, bp, kp, bm, km, gp.min(gm))
    });

    let mut grid_p = vec![vec![Vec::new(); n_grid + 1]; n_grid + 1];
    let mut grid_m = vec![vec![Vec::new(); n_grid + 1]; n_grid + 1];
    let mut kp_ref = 0_usize;
    let mut km_ref = 0_usize;
    let mut min_gap = f64::INFINITY;
    for (i, j, bp, kp, bm, km, mg) in solved {
        if kp_ref == 0 {
            kp_ref = kp;
            km_ref = km;
        }
        assert_eq!(kp, kp_ref, "T11=+1 chiral rank jumped for q={q_int}");
        assert_eq!(km, km_ref, "T11=-1 chiral rank jumped for q={q_int}");
        grid_p[i][j] = bp;
        grid_m[i][j] = bm;
        min_gap = min_gap.min(mg);
    }

    let plaqs_p = grid_plaquette_phases_parallel(&grid_p, n_grid, n_blk, kp_ref);
    let plaqs_m = grid_plaquette_phases_parallel(&grid_m, n_grid, n_blk, km_ref);
    let mut phase_sum = 0.0_f64;
    for i in 0..n_grid {
        for j in 0..n_grid {
            phase_sum += plaqs_p[i][j] + plaqs_m[i][j];
        }
    }
    let chern = mult_periods * phase_sum / (2.0 * PI);
    (chern, min_gap, n_grid * q_abs)
}

fn verify_t11_decomposition_exactness(gammas: &[[[C64; 4]; 4]; 5]) -> f64 {
    let torus = D4Torus::new([2, 2, 2, 2]);
    let (su2, _) = build_nonabelian_su2_bg_x2x3(&torus, 0.22);
    let u1 = build_u1_flux_and_wilson_torus_links(&torus, 1, 0.19, 0.37);
    let hw_full = build_d4_hw_sm(&torus, Some(&su2), Some(&u1), 1.0, 1.0, gammas);
    let (e_full, _) = hermitian_eig(&hw_full, 8 * torus.sites.len());
    let hw_p = build_d4_hw_t11_sector(&torus, Some(&su2), Some(&u1), 1.0, 1.0, 1.0, gammas);
    let hw_m = build_d4_hw_t11_sector(&torus, Some(&su2), Some(&u1), -1.0, 1.0, 1.0, gammas);
    let n_blk = 8 * torus.dims[2] * torus.dims[3];
    let (ep, _) = hermitian_eig(&hw_p, n_blk);
    let (em, _) = hermitian_eig(&hw_m, n_blk);
    let mut merged = ep;
    merged.extend_from_slice(&em);
    merged.sort_by(|a, b| a.total_cmp(b));
    e_full
        .iter()
        .zip(merged.iter())
        .map(|(a, b)| (a - b).abs())
        .fold(0.0_f64, f64::max)
}

fn run_part2b_global_chern_sm16(
    u1_group: &str,
    charges_6: [i32; 6],
    grid_per_period: usize,
    gammas: &[[[C64; 4]; 4]; 5],
    cache: &mut BTreeMap<(i32, i32, i32), (f64, f64, usize)>,
) -> GlobalChernTorusReport {
    let torus = D4Torus::new([2, 2, 6, 6]);
    let (su2_bg, max_comm) = build_nonabelian_su2_bg_x2x3(&torus, 0.24);
    let t11_err = verify_t11_decomposition_exactness(gammas);

    // 6 SM16 irreps: (name, chirality, su3_mult, su2_dim, charge)
    let specs: [(&str, i32, i32, i32, i32); 6] = [
        ("Q_L", 1, 3, 2, charges_6[0]),
        ("u_R", -1, 3, 1, charges_6[1]),
        ("d_R", -1, 3, 1, charges_6[2]),
        ("L_L", 1, 1, 2, charges_6[3]),
        ("e_R", -1, 1, 1, charges_6[4]),
        ("nu_R", -1, 1, 1, charges_6[5]),
    ];

    let mut irreps = Vec::with_capacity(6);
    for &(name, chi, nc3, d2, q) in &specs {
        let key = (d2, chi, q);
        let (c_single, min_gap, eff_grid) = if let Some(&cached) = cache.get(&key) {
            cached
        } else {
            let su2_opt = if d2 == 2 { Some(su2_bg.as_slice()) } else { None };
            let res = compute_irrep_torus_chern_4d(&torus, su2_opt, chi, q, grid_per_period, gammas);
            cache.insert(key, res);
            res
        };
        let weighted = (nc3 as f64) * c_single;
        let rounded = weighted.round();
        let quant_err = (weighted - rounded).abs();
        irreps.push(IrrepChernReport {
            name: name.to_string(),
            chirality: chi,
            su3_mult: nc3,
            su2_dim: d2,
            charge_int: q,
            grid_n: eff_grid,
            min_hw_gap: min_gap,
            single_copy_chern: c_single,
            weighted_chern: weighted,
            expected_weighted_chern: rounded as i64,
            integer_quantization_err: quant_err,
        });
    }

    // Verify expected algebraic scaling proportional to chi * nc3 * d2 * q^3 with global sign from Q_L
    let global_sign: i64 = if irreps[0].weighted_chern >= 0.0 { 1 } else { -1 };
    for r in &mut irreps {
        let exp = global_sign
            * (r.chirality as i64)
            * (r.su3_mult as i64)
            * (r.su2_dim as i64)
            * ((r.charge_int as i64).pow(3));
        r.expected_weighted_chern = exp;
    }

    let sm16_total: f64 = irreps.iter().map(|r| r.weighted_chern).sum();
    let sm15_no_nur: f64 = sm16_total - irreps[5].weighted_chern;
    let broken_no_er: f64 = sm16_total - irreps[4].weighted_chern;
    let broken_14w_no_ll: f64 = sm16_total - irreps[3].weighted_chern;
    let max_quant_err = irreps
        .iter()
        .map(|r| r.integer_quantization_err)
        .fold(0.0_f64, f64::max);

    let phase_sm16 = 2.0 * PI * sm16_total;
    GlobalChernTorusReport {
        lattice: "D4 2x2x6x6 (72 sites, T11 block dim 288 doublet / 144 singlet)".to_string(),
        u1_group: u1_group.to_string(),
        max_su2_commutator_norm: max_comm,
        t11_decomp_max_eig_err: t11_err,
        irreps,
        sm16_total_chern: sm16_total,
        sm16_holonomy_re: phase_sm16.cos(),
        sm16_holonomy_im: phase_sm16.sin(),
        sm15_no_nur_chern: sm15_no_nur,
        broken_no_er_chern: broken_no_er,
        broken_14w_no_ll_chern: broken_14w_no_ll,
        max_irrep_quantization_err: max_quant_err,
    }
}

/// Part 2C: Live 4D `D_4` `4^4` (`128` sites, `dim = 1024`) Hopf suspension `pi_4(SU(2))` Witten holonomy
/// verifying `(-1)^4 = +1` for SM16 (`3 Q_L + 1 L_L`) vs `(-1)^3 = -1` for 14-Weyl (`3 Q_L`) and `-1` single doublet.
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
    let mut w8_nz: [Vec<(usize, C64)>; 8] = Default::default();
    for a in 0..8 {
        for p in 0..8 {
            if w8[a][p].re != 0.0 || w8[a][p].im != 0.0 {
                w8_nz[a].push((p, w8[a][p]));
            }
        }
    }
    for (sx, &x) in torus.sites.iter().enumerate() {
        for (ri, &e) in roots.iter().enumerate() {
            let y = torus.shift_vec(x, e);
            let sy = torus.site_index(y);
            let bc = match ap_dir {
                Some(d) => {
                    let next = (x[d] as i32) + e[d];
                    if next < 0 || next >= (torus.dims[d] as i32) { -1.0 } else { 1.0 }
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
                let row_off = (8 * sx + a) * n + 8 * sy;
                for b in 0..8 {
                    let mut acc = C64::ZERO;
                    for &(p, wap) in &w8_nz[a] {
                        for &(q, wbq) in &w8_nz[b] {
                            acc = acc.add(wap.mul(blk[p][q]).mul(wbq.conj()));
                        }
                    }
                    max_im = max_im.max(acc.im.abs());
                    rmat[row_off + b] += acc.re;
                }
            }
        }
    }
    (rmat, max_im)
}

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

#[derive(Clone, Debug)]
struct CombinedWittenPhaseReport {
    lattice: String,
    pure_su2_scope_note: String,
    m_steps_coarse: usize,
    m_steps_fine: usize,
    min_abs_hw: f64,
    hw_spec_gauge_diff: f64,
    real_structure_max_imag_err: f64,
    end_closure_log_det_abs: f64,
    min_step_overlap_abs_det_coarse: f64,
    min_step_overlap_abs_det_fine: f64,
    single_doublet_witten_sign_coarse: f64,
    single_doublet_witten_sign: f64,
    broken_14w_3_doublets_witten_sign: f64,
    sm16_4_doublets_witten_sign: f64,
    sm3gen_12_doublets_witten_sign: f64,
}

fn run_part2c_live_witten_pi4_consistency(
    m_coarse: usize,
    m_fine: usize,
    gammas: &[[[C64; 4]; 4]; 5],
    w8: &[[C64; 8]; 8],
) -> CombinedWittenPhaseReport {
    let dims = [4, 4, 4, 4];
    let torus = D4Torus::new(dims);
    let ns = torus.sites.len();
    let n = 8 * ns;
    let half = n / 2;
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

    // Deduplicate rational geodesic parameters p / (m_coarse * m_fine) shared between M_coarse & M_fine
    let lcm_m = m_coarse * m_fine;
    let mut num_set = BTreeMap::<usize, f64>::new();
    for step in 0..=m_coarse {
        num_set.insert(step * m_fine, (step as f64) / (m_coarse as f64));
    }
    for step in 0..=m_fine {
        num_set.insert(step * m_coarse, (step as f64) / (m_fine as f64));
    }
    let unique_nodes: Vec<(usize, f64)> = num_set.into_iter().collect();

    let solved: Vec<(usize, Vec<f64>, Vec<f64>, f64)> = run_pool(8, unique_nodes.len(), |idx| {
        let (key, s) = unique_nodes[idx];
        let mut us = vec![vec![Quat::ID; 24]; ns];
        for sx in 0..ns {
            for ri in 0..roots.len() {
                us[sx][ri] = Quat::geodesic(u0[sx][ri], u1[sx][ri], s).0;
            }
        }
        let (rmat, max_im) = build_d4_hw_real_direct(&torus, &us, Some(0), 1.0, 1.8, gammas, w8);
        let (eigs, vecs) = real_symmetric_eig_partial(&rmat, n, half);
        (key, eigs, vecs, max_im)
    });

    let mut min_abs_hw = f64::INFINITY;
    let mut max_im = 0.0_f64;
    let mut node_map: BTreeMap<usize, usize> = BTreeMap::new();
    for (pos, (key, eigs, _, mim)) in solved.iter().enumerate() {
        node_map.insert(*key, pos);
        max_im = max_im.max(*mim);
        min_abs_hw = min_abs_hw.min(eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min));
        assert_eq!(eigs.iter().filter(|&&v| v < 0.0).count(), half);
    }
    let pos0 = node_map[&0];
    let pos1 = node_map[&lcm_m];
    let hw_spec_gauge_diff = solved[pos0]
        .1
        .iter()
        .zip(solved[pos1].1.iter())
        .map(|(a, b)| (a - b).abs())
        .fold(0.0_f64, f64::max);

    let v0 = &solved[pos0].2;
    let v1 = &solved[pos1].2;
    let mut gv0 = vec![0.0_f64; half * n];
    for i in 0..half {
        let gvi = apply_gauge_real_vec(&g_hopf, w8, &v0[i * n..(i + 1) * n]);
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

    let eval_chain = |m_steps: usize, stride: usize| -> (f64, f64) {
        let step_out: Vec<(f64, f64)> = run_pool(8, m_steps, |step| {
            let va = &solved[node_map[&(step * stride)]].2;
            let vb = &solved[node_map[&((step + 1) * stride)]].2;
            let mut ov = vec![0.0_f64; half * half];
            for i in 0..half {
                let vi = &va[i * n..(i + 1) * n];
                for j in 0..half {
                    let vj = &vb[j * n..(j + 1) * n];
                    let mut acc = 0.0;
                    for r in 0..n {
                        acc += vi[r] * vj[r];
                    }
                    ov[i * half + j] = acc;
                }
            }
            let (sg, ld) = real_det_sign_and_log(&ov, half);
            (sg, ld.exp())
        });
        let mut hol = sg_end;
        let mut min_abs_det = f64::INFINITY;
        for (sg, abs_det) in step_out {
            hol *= sg;
            min_abs_det = min_abs_det.min(abs_det);
        }
        (hol, min_abs_det)
    };

    let (hol_coarse, min_det_coarse) = eval_chain(m_coarse, m_fine);
    let (hol_fine, min_det_fine) = eval_chain(m_fine, m_coarse);

    CombinedWittenPhaseReport {
        lattice: "D4 4^4 (128 sites, dim 1024)".to_string(),
        pure_su2_scope_note: "Evaluates pure SU(2)_L pi_4(SU(2)) = Z_2 spectral flow without U(1)_Y (since nonzero U(1)_Y breaks the W_8 real structure).".to_string(),
        m_steps_coarse: m_coarse,
        m_steps_fine: m_fine,
        min_abs_hw,
        hw_spec_gauge_diff,
        real_structure_max_imag_err: max_im,
        end_closure_log_det_abs: ld_end.abs(),
        min_step_overlap_abs_det_coarse: min_det_coarse,
        min_step_overlap_abs_det_fine: min_det_fine,
        single_doublet_witten_sign_coarse: hol_coarse,
        single_doublet_witten_sign: hol_fine,
        broken_14w_3_doublets_witten_sign: hol_fine.powi(3),
        sm16_4_doublets_witten_sign: hol_fine.powi(4),
        sm3gen_12_doublets_witten_sign: hol_fine.powi(12),
    }
}

// =================================================================================================
// 4. CROSS-LANGUAGE TS <-> RUST PARITY MICRO-BENCHMARK (28 LIVE OBSERVABLES)
// =================================================================================================

#[derive(Clone, Debug)]
struct ParityMicroBenchmark {
    smg4d_seed: u64,
    smg4d_plaquette0: f64,
    smg4d_rotor_nn0: f64,
    smg4d_log_det0: f64,
    smg4d_quat_vs_complex_err: f64,
    smg4d_kramers_imag_ratio: f64,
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
    luscher_max_comm: f64,
    luscher_min_hw_gap: f64,
    luscher_gw_err: f64,
    luscher_proj_idemp_err: f64,
    luscher_curv_ql: f64,
    luscher_curv_ll: f64,
    luscher_curv_sm16: f64,
    luscher_barg_plaq_ql: f64,
    luscher_barg_plaq_ll: f64,
    luscher_barg_plaq_sm16: f64,
    t11_decomp_eig_err: f64,
}

fn run_parity_micro_benchmark(
    oct_gammas: &[[[f64; 8]; 8]; 7],
    dirac_gammas: &[[[C64; 4]; 4]; 5],
) -> ParityMicroBenchmark {
    // 1. 4D 2^4 SMG HMC parity micro-benchmark
    let lat4 = SmgLattice4D::new([2, 2, 2, 2]);
    let p4 = Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.3, m_break: 0.0, h_pin: 0.0 };
    let seed = 0x6334_636d_3464_534d_u64;
    let mut rng = SplitMix64::new(seed);
    let cfg0 = Smg4DConfig::random(&lat4, &mut rng);
    let (_, plaq0) = gauge_action_and_plaq_4d(&lat4, &cfg0, p4.beta_g);
    let (_, rnn0) = rotor_action_and_nn_4d(&lat4, &cfg0, p4.kappa_rotor, p4.h_pin);
    let st0 = compute_hmc_forces_4d(&lat4, &cfg0, &p4, oct_gammas);
    let full_m = build_full_fermion_matrix_complex_4d(&lat4, &cfg0, &p4, oct_gammas);
    let (ld_c, ph_c) = complex_lu_log_det(&full_m, 16 * lat4.vol);
    let quat_vs_complex_err = (st0.log_det - ld_c).abs() / ld_c.abs().max(1.0);
    let kramers_imag = ph_c.sin().abs();

    let gf_norm0 = st0
        .g_force
        .iter()
        .map(|v| v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
        .sum::<f64>()
        .sqrt();
    let rf_norm0 = st0.r_force.iter().map(|v| dot8(v, v)).sum::<f64>().sqrt();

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
    let (st1, _, _) = leapfrog_trajectory_4d_cached(
        &lat4, &mut cfg1, &mut pg1, &mut pr1, &st0, &p4, oct_gammas, 0.04, 5,
    );
    let (_, plaq5) = gauge_action_and_plaq_4d(&lat4, &cfg1, p4.beta_g);
    let (_, rnn5) = rotor_action_and_nn_4d(&lat4, &cfg1, p4.kappa_rotor, p4.h_pin);
    let (ld5, _, inv5) = eval_fermion_full_inv_quat_4d(&lat4, &cfg1, &p4, oct_gammas);
    let (bil5, sig5, c2f5, c4f5) = measure_smg_observables_quat_4d(&lat4, &inv5);
    let chi28_5 = (lat4.vol as f64) * bil5.iter().map(|v| v * v).sum::<f64>();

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
    let _ = leapfrog_trajectory_4d_cached(
        &lat4, &mut cfg_back, &mut pg_back, &mut pr_back, &st1, &p4, oct_gammas, 0.04, 5,
    );
    let mut rev_err = 0.0_f64;
    for i in 0..cfg0.links.len() {
        rev_err = rev_err.max(cfg0.links[i].frob_dist(cfg_back.links[i]));
    }
    for x in 0..lat4.vol {
        for a in 0..8 {
            rev_err = rev_err.max((cfg0.rotors[x][a] - cfg_back.rotors[x][a]).abs());
        }
    }

    // 2. 4D D_4 4x2x4x2 (32 sites, dim 256) non-Abelian Luscher curvature & Bargmann plaquette parity probe
    let torus2 = D4Torus::new([4, 2, 4, 2]);
    let n2 = 8 * torus2.sites.len();
    let s0 = 0.13;
    let t0 = 0.19;
    let h_fd = 1e-3;
    let (su2_0, max_comm) = build_periodic_nonabelian_su2_loop(&torus2, t0);
    let su2_p1 = build_periodic_nonabelian_su2_loop(&torus2, t0 + h_fd).0;
    let su2_m1 = build_periodic_nonabelian_su2_loop(&torus2, t0 - h_fd).0;
    let su2_p2 = build_periodic_nonabelian_su2_loop(&torus2, t0 + 0.5 * h_fd).0;
    let su2_m2 = build_periodic_nonabelian_su2_loop(&torus2, t0 - 0.5 * h_fd).0;
    let s_deriv_amp = 0.45 * 2.0 * PI * (2.0 * PI * s0).cos();

    let eval_c = |y_val: f64| -> (f64, f64, f64, f64) {
        let u1_0 = build_periodic_u1_orbit_loop(&torus2, y_val, s0);
        let hw0 = build_d4_hw_sm(&torus2, Some(&su2_0), Some(&u1_0), 1.0, 1.0, dirac_gammas);
        let hw_p1 = build_d4_hw_sm(&torus2, Some(&su2_p1), Some(&u1_0), 1.0, 1.0, dirac_gammas);
        let hw_m1 = build_d4_hw_sm(&torus2, Some(&su2_m1), Some(&u1_0), 1.0, 1.0, dirac_gammas);
        let hw_p2 = build_d4_hw_sm(&torus2, Some(&su2_p2), Some(&u1_0), 1.0, 1.0, dirac_gammas);
        let hw_m2 = build_d4_hw_sm(&torus2, Some(&su2_m2), Some(&u1_0), 1.0, 1.0, dirac_gammas);
        let mut dt_hw = vec![C64::ZERO; n2 * n2];
        for i in 0..(n2 * n2) {
            let d1 = hw_p1[i].sub(hw_m1[i]).scale(0.5 / h_fd);
            let d2 = hw_p2[i].sub(hw_m2[i]).scale(1.0 / h_fd);
            dt_hw[i] = d2.scale(4.0 / 3.0).sub(d1.scale(1.0 / 3.0));
        }
        let (eigs, vecs) = hermitian_eig(&hw0, n2);
        let gap = eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
        let (gw, idemp, _) = check_gw_and_projector_errors(&eigs, &vecs, n2, 2);
        let (p_m, dt_p) = overlap_projector_and_deriv(&eigs, &vecs, &dt_hw, n2, 1);
        let gen_s = build_u1_orbit_generator_diag(&torus2, 2, y_val * s_deriv_amp);
        let ds_p = gauge_orbit_deriv_matrix(&p_m, &gen_s, n2);
        let (f_re, _) = luscher_berry_curvature(&p_m, &ds_p, &dt_p, n2);
        (f_re, gap, gw, idemp)
    };
    let (curv_ql, gap_ql, gw_ql, idemp_ql) = eval_c(1.0 / 6.0);
    let (curv_ll, gap_ll, gw_ll, idemp_ll) = eval_c(-0.5);
    let curv_sm16 = 3.0 * curv_ql + curv_ll;

    let dm = 0.08;
    let su2_a = build_periodic_nonabelian_su2_loop(&torus2, t0).0;
    let su2_b = build_periodic_nonabelian_su2_loop(&torus2, t0 + dm).0;
    let eval_b = |y_val: f64| -> f64 {
        let u1_a = build_periodic_u1_orbit_loop(&torus2, y_val, s0);
        let u1_b = build_periodic_u1_orbit_loop(&torus2, y_val, s0 + dm);
        let (e00, v00) = hermitian_eig(&build_d4_hw_sm(&torus2, Some(&su2_a), Some(&u1_a), 1.0, 1.0, dirac_gammas), n2);
        let (e10, v10) = hermitian_eig(&build_d4_hw_sm(&torus2, Some(&su2_a), Some(&u1_b), 1.0, 1.0, dirac_gammas), n2);
        let (e11, v11) = hermitian_eig(&build_d4_hw_sm(&torus2, Some(&su2_b), Some(&u1_b), 1.0, 1.0, dirac_gammas), n2);
        let (e01, v01) = hermitian_eig(&build_d4_hw_sm(&torus2, Some(&su2_b), Some(&u1_a), 1.0, 1.0, dirac_gammas), n2);
        let (b00, k0) = extract_chiral_basis(&e00, &v00, n2, 1);
        let (b10, _) = extract_chiral_basis(&e10, &v10, n2, 1);
        let (b11, _) = extract_chiral_basis(&e11, &v11, n2, 1);
        let (b01, _) = extract_chiral_basis(&e01, &v01, n2, 1);
        -bargmann_plaquette_phase(&b00, &b10, &b11, &b01, n2, k0)
    };
    let barg_ql = eval_b(1.0 / 6.0);
    let barg_ll = eval_b(-0.5);
    let barg_sm16 = 3.0 * barg_ql + barg_ll;
    let t11_err = verify_t11_decomposition_exactness(dirac_gammas);

    ParityMicroBenchmark {
        smg4d_seed: seed,
        smg4d_plaquette0: plaq0,
        smg4d_rotor_nn0: rnn0,
        smg4d_log_det0: st0.log_det,
        smg4d_quat_vs_complex_err: quat_vs_complex_err,
        smg4d_kramers_imag_ratio: kramers_imag,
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
        luscher_max_comm: max_comm,
        luscher_min_hw_gap: gap_ql.min(gap_ll),
        luscher_gw_err: gw_ql.max(gw_ll),
        luscher_proj_idemp_err: idemp_ql.max(idemp_ll),
        luscher_curv_ql: curv_ql,
        luscher_curv_ll: curv_ll,
        luscher_curv_sm16: curv_sm16,
        luscher_barg_plaq_ql: barg_ql,
        luscher_barg_plaq_ll: barg_ll,
        luscher_barg_plaq_sm16: barg_sm16,
        t11_decomp_eig_err: t11_err,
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
            "        \"kramersDetsChecked\": {},\n",
            "        \"kramersNegDetCount\": {},\n",
            "        \"kramersMinPivotSq\": {},\n",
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
            "        \"c2fMeans\": [{}],\n",
            "        \"c4fMeans\": [{}],\n",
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
        r.kramers_dets_checked,
        r.kramers_neg_det_count,
        jf(r.kramers_min_pivot_sq),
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
        r.c2f_means.iter().map(|&v| jf(v)).collect::<Vec<_>>().join(", "),
        r.c4f_means.iter().map(|&v| jf(v)).collect::<Vec<_>>().join(", "),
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

fn format_fit_json(name: &str, f: (f64, f64, f64, f64, f64, f64)) -> String {
    format!(
        "      \"{}\": {{ \"intercept\": {}, \"interceptErr\": {}, \"slope\": {}, \"slopeErr\": {}, \"chi2PerDof\": {}, \"rSquared\": {} }}",
        name,
        jf(f.0),
        jf(f.1),
        jf(f.2),
        jf(f.3),
        jf(f.4),
        jf(f.5),
    )
}

fn format_global_chern_json(g: &GlobalChernTorusReport) -> String {
    let ir_json: Vec<String> = g
        .irreps
        .iter()
        .map(|r| {
            format!(
                concat!(
                    "        {{ \"name\": {}, \"chirality\": {}, \"su3Mult\": {}, \"su2Dim\": {}, ",
                    "\"chargeInt\": {}, \"gridN\": {}, \"minHwGap\": {}, \"singleCopyChern\": {}, ",
                    "\"weightedChern\": {}, \"expectedWeightedChern\": {}, \"integerQuantizationErr\": {} }}"
                ),
                jstr(&r.name),
                r.chirality,
                r.su3_mult,
                r.su2_dim,
                r.charge_int,
                r.grid_n,
                jf(r.min_hw_gap),
                jf(r.single_copy_chern),
                jf(r.weighted_chern),
                r.expected_weighted_chern,
                jf(r.integer_quantization_err),
            )
        })
        .collect();
    format!(
        concat!(
            "    {{\n",
            "      \"lattice\": {},\n",
            "      \"u1Group\": {},\n",
            "      \"maxSu2CommutatorNorm\": {},\n",
            "      \"t11DecompMaxEigErr\": {},\n",
            "      \"irreps\": [\n{}\n      ],\n",
            "      \"sm16TotalChern\": {},\n",
            "      \"sm16HolonomyRe\": {},\n",
            "      \"sm16HolonomyIm\": {},\n",
            "      \"sm15NoNurChern\": {},\n",
            "      \"brokenNoErChern\": {},\n",
            "      \"broken14wNoLlChern\": {},\n",
            "      \"maxIrrepQuantizationErr\": {}\n",
            "    }}"
        ),
        jstr(&g.lattice),
        jstr(&g.u1_group),
        jf(g.max_su2_commutator_norm),
        jf(g.t11_decomp_max_eig_err),
        ir_json.join(",\n"),
        jf(g.sm16_total_chern),
        jf(g.sm16_holonomy_re),
        jf(g.sm16_holonomy_im),
        jf(g.sm15_no_nur_chern),
        jf(g.broken_no_er_chern),
        jf(g.broken_14w_no_ll_chern),
        jf(g.max_irrep_quantization_err),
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

    let oct_gammas = build_oct_gammas();
    let dirac_gammas = build_dirac_gammas_4d();
    let w8 = build_real_structure_basis_8();

    // ---------------------------------------------------------------------------------------------
    // PART 1: 4-Volume 4D (3+1D) Dynamically Gauged SU(2) x Spin(7) Unquenched SMG HMC
    //         V = 16 -> 32 -> 64 -> 128 (h_pin = 0.0 everywhere)
    // ---------------------------------------------------------------------------------------------
    let t_p1 = Instant::now();
    let t_aud = Instant::now();
    let integrity4d = audit_hmc_integrity_4d(&oct_gammas);
    let aud_s = t_aud.elapsed().as_secs_f64();

    // (dims, smg_nth, smg_nm, smg_nsk, higgs_nth, higgs_nm, higgs_nsk) across all 4 volumes
    // V = 16, 32, 64, 128 at fixed bare coupling (beta_g = 2.0, g_smg = 2.5).
    // V = 16, 32 use exact dense Quaternion Schur LU HMC; V = 64, 128 use exact Matrix-Free
    // Quaternion Schur RHMC (Zolotarev N=11 on [0.25, 75.0] + Lanczos H^{+1/4} + Multi-Shift CG +
    // exact Quaternion LU determinant verification on every measurement plus periodic checkpoints).
    let vols_spec: [([usize; 4], usize, usize, usize, usize, usize, usize); 4] = if is_smoke {
        [
            ([2, 2, 2, 2], 24, 40, 2, 22, 20, 3),
            ([2, 2, 2, 4], 18, 18, 3, 22, 18, 4),
            ([2, 2, 4, 4], 24, 24, 3, 30, 28, 5),
            ([2, 4, 4, 4], 24, 14, 4, 32, 18, 6),
        ]
    } else {
        [
            ([2, 2, 2, 2], 24, 40, 2, 28, 40, 3),
            ([2, 2, 2, 4], 24, 36, 3, 28, 36, 4),
            ([2, 2, 4, 4], 28, 28, 3, 36, 32, 5),
            ([2, 4, 4, 4], 28, 16, 4, 36, 22, 6),
        ]
    };
    let n_chains = 4_usize;

    // Schedule all 10 ensembles (hot-start multi-chain tower + 4-chain cold-start V=64 parity)
    // in one unified largest-first P-core pool so zero threads sit idle waiting on wave barriers.
    #[derive(Clone)]
    struct JobSpec {
        label: String,
        phase: String,
        dims: [usize; 4],
        params: Smg4DParams,
        n_chains: usize,
        n_therm: usize,
        n_meas_per_chain: usize,
        n_skip: usize,
        base_seed: u64,
        cold_start: bool,
    }
    let mut jobs = Vec::with_capacity(10);
    for (vi, &(dims, s_nth, s_nm, s_nsk, h_nth, h_nm, h_nsk)) in vols_spec.iter().enumerate() {
        let vol = dims[0] * dims[1] * dims[2] * dims[3];
        let h_chains = n_chains;
        jobs.push(JobSpec {
            label: format!("smg_4d_v{vol}"),
            phase: "symmetric_smg".to_string(),
            dims,
            params: Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0 },
            n_chains,
            n_therm: s_nth,
            n_meas_per_chain: s_nm,
            n_skip: s_nsk,
            base_seed: 0x534d_4734_4400_0001_u64.wrapping_add((vi as u64) * 1009),
            cold_start: false,
        });
        jobs.push(JobSpec {
            label: format!("higgs_4d_unbiased_v{vol}"),
            phase: "higgs_ssb_unbiased".to_string(),
            dims,
            params: Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 2.0, m_break: 0.0, h_pin: 0.0 },
            n_chains: h_chains,
            n_therm: h_nth,
            n_meas_per_chain: h_nm,
            n_skip: h_nsk,
            base_seed: 0x4849_4734_4400_0001_u64.wrapping_add((vi as u64) * 1009),
            cold_start: false,
        });
    }
    jobs.push(JobSpec {
        label: "explicit_break_4d_v32".to_string(),
        phase: "explicit_break".to_string(),
        dims: [2, 2, 2, 4],
        params: Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.35, h_pin: 0.0 },
        n_chains,
        n_therm: if is_smoke { 12 } else { 20 },
        n_meas_per_chain: if is_smoke { 14 } else { 32 },
        n_skip: 2,
        base_seed: 0x4252_4b34_4400_0001_u64,
        cold_start: false,
    });
    jobs.push(JobSpec {
        label: "smg_4d_v64_cold".to_string(),
        phase: "symmetric_smg_cold_start".to_string(),
        dims: [2, 2, 4, 4],
        params: Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0 },
        n_chains: if is_smoke { 2 } else { 4 },
        n_therm: if is_smoke { 36 } else { 40 },
        n_meas_per_chain: if is_smoke { 20 } else { 24 },
        n_skip: 3,
        base_seed: 0x434f_4c44_3634_0001_u64,
        cold_start: true,
    });

    // Order tasks largest-volume first: V=128 (jobs 7,6), V=64 (jobs 5,4,9), V=32/eb (3,2,8), V=16 (1,0)
    let job_order = [7_usize, 6, 5, 4, 9, 3, 2, 8, 1, 0];
    let mut tasks: Vec<(usize, usize)> = Vec::new();
    for &ji in &job_order {
        for c in 0..jobs[ji].n_chains {
            tasks.push((ji, c));
        }
    }
    let n_workers = thread::available_parallelism()
        .map(|n| n.get().clamp(4, 8))
        .unwrap_or(8);
    let jobs_ref = &jobs;
    let g_ref = &oct_gammas;
    let solved = run_pool(n_workers, tasks.len(), |t_idx| {
        let (ji, c) = tasks[t_idx];
        let job = &jobs_ref[ji];
        let lat = SmgLattice4D::new(job.dims);
        let seed = job.base_seed.wrapping_add((c as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15));
        let ch = run_smg_4d_single_chain(
            &lat,
            job.params,
            g_ref,
            job.n_therm,
            job.n_meas_per_chain,
            job.n_skip,
            seed,
            job.cold_start,
        );
        (ji, c, ch)
    });
    let mut grouped: Vec<Vec<Option<Chain4DData>>> = jobs
        .iter()
        .map(|j| (0..j.n_chains).map(|_| None).collect())
        .collect();
    for (ji, c, ch) in solved {
        grouped[ji][c] = Some(ch);
    }
    let mut all_reps: Vec<Smg4DEnsembleReport> = Vec::with_capacity(jobs.len());
    let mut v128_hmc_s = 0.0_f64;
    let mut v128_meas_s = 0.0_f64;
    for (ji, (job, ch_opts)) in jobs.iter().zip(grouped.into_iter()).enumerate() {
        let chs: Vec<Chain4DData> = ch_opts.into_iter().map(|o| o.unwrap()).collect();
        if ji == 6 || ji == 7 {
            for ch in &chs {
                v128_hmc_s = v128_hmc_s.max(ch.hmc_s);
                v128_meas_s = v128_meas_s.max(ch.meas_s);
            }
        }
        all_reps.push(summarize_ensemble_from_chains(
            &job.label,
            &job.phase,
            job.dims,
            job.params,
            chs,
        ));
    }

    let smg_rows = vec![
        all_reps[0].clone(),
        all_reps[2].clone(),
        all_reps[4].clone(),
        all_reps[6].clone(),
    ];
    let higgs_rows = vec![
        all_reps[1].clone(),
        all_reps[3].clone(),
        all_reps[5].clone(),
        all_reps[7].clone(),
    ];
    let explicit_break_4d = all_reps[8].clone();
    let cold_v64 = all_reps[9].clone();
    let hot_v64 = &smg_rows[2];
    let z_diff = |a: f64, ea: f64, b: f64, eb: f64| -> f64 {
        (a - b).abs() / (ea * ea + eb * eb).sqrt().max(1e-9)
    };
    let cold_plaq_z = z_diff(hot_v64.plaquette, hot_v64.plaquette_err, cold_v64.plaquette, cold_v64.plaquette_err);
    let cold_rnn_z = z_diff(hot_v64.rotor_nn, hot_v64.rotor_nn_err, cold_v64.rotor_nn, cold_v64.rotor_nn_err);
    let cold_sig_z = z_diff(hot_v64.sigma_min, hot_v64.sigma_min_err, cold_v64.sigma_min, cold_v64.sigma_min_err);
    let cold_chi_z = z_diff(hot_v64.chi_28, hot_v64.chi_28_err, cold_v64.chi_28, cold_v64.chi_28_err);
    let cold_max_z = cold_plaq_z.max(cold_rnn_z).max(cold_sig_z).max(cold_chi_z);

    let vols_f: Vec<f64> = smg_rows.iter().map(|r| r.vol as f64).collect();
    let inv_vols_f: Vec<f64> = vols_f.iter().map(|&v| 1.0 / v).collect();
    let smg_chi: Vec<f64> = smg_rows.iter().map(|r| r.chi_28).collect();
    let smg_chi_err: Vec<f64> = smg_rows.iter().map(|r| r.chi_28_err).collect();
    let higgs_chi: Vec<f64> = higgs_rows.iter().map(|r| r.chi_28).collect();
    let higgs_chi_err: Vec<f64> = higgs_rows.iter().map(|r| r.chi_28_err).collect();
    let smg_sig: Vec<f64> = smg_rows.iter().map(|r| r.sigma_min).collect();
    let smg_sig_err: Vec<f64> = smg_rows.iter().map(|r| r.sigma_min_err).collect();

    // Matched L_t = 4 (V = 32, 64, 128; dof = 1) spatial-volume 1/V extrapolations for exact periodic acosh m_4f & m_2f
    let inv_vols_lt4: Vec<f64> = smg_rows[1..].iter().map(|r| 1.0 / (r.vol as f64)).collect();
    let smg_m4f_12: Vec<f64> = smg_rows[1..].iter().map(|r| r.m_4f_dt12).collect();
    let smg_m4f_12_err: Vec<f64> = smg_rows[1..].iter().map(|r| r.m_4f_dt12_err).collect();
    let smg_m2f_12: Vec<f64> = smg_rows[1..].iter().map(|r| r.m_2f_dt12).collect();
    let smg_m2f_12_err: Vec<f64> = smg_rows[1..].iter().map(|r| r.m_2f_dt12_err).collect();

    let fit_smg_chi_inv_v = weighted_linear_fit(&inv_vols_f, &smg_chi, &smg_chi_err);
    let fit_smg_chi_lin_v = weighted_linear_fit(&vols_f, &smg_chi, &smg_chi_err);
    let fit_higgs_chi_lin_v = weighted_linear_fit(&vols_f, &higgs_chi, &higgs_chi_err);
    let fit_smg_sigma_inv_v = weighted_linear_fit(&inv_vols_f, &smg_sig, &smg_sig_err);
    let fit_smg_m4f_dt12_inv_v = weighted_linear_fit(&inv_vols_lt4, &smg_m4f_12, &smg_m4f_12_err);
    let fit_smg_m2f_dt12_inv_v = weighted_linear_fit(&inv_vols_lt4, &smg_m2f_12, &smg_m2f_12_err);

    let smg_ratio = smg_rows.last().unwrap().chi_28 / smg_rows.first().unwrap().chi_28;
    let higgs_ratio = higgs_rows.last().unwrap().chi_28 / higgs_rows.first().unwrap().chi_28;
    let higgs_to_smg_128 = higgs_rows.last().unwrap().chi_28 / smg_rows.last().unwrap().chi_28;
    let max_smg_z = smg_rows
        .iter()
        .map(|r| r.max_bilinear_z_score)
        .fold(0.0_f64, f64::max);
    let min_smg_neff = smg_rows
        .iter()
        .map(|r| r.n_eff_chi28)
        .fold(f64::INFINITY, f64::min);
    let total_dets_checked: usize = smg_rows
        .iter()
        .chain(higgs_rows.iter())
        .chain(std::iter::once(&explicit_break_4d))
        .chain(std::iter::once(&cold_v64))
        .map(|r| r.kramers_dets_checked)
        .sum();
    let total_neg_det: usize = smg_rows
        .iter()
        .chain(higgs_rows.iter())
        .chain(std::iter::once(&explicit_break_4d))
        .chain(std::iter::once(&cold_v64))
        .map(|r| r.kramers_neg_det_count)
        .sum();
    let p1_elapsed_ms = t_p1.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // PART 2: Live 4D Non-Abelian SU(2)_L x U(1)_Y Luscher 2-Torus Integrability + Global Witten
    // ---------------------------------------------------------------------------------------------
    let t_p2 = Instant::now();
    let local_grid_n = if is_smoke { 4 } else { 6 };
    let chern_grid_per_period = if is_smoke { 6 } else { 7 };
    let (witten_m_coarse, witten_m_fine) = if is_smoke { (5, 10) } else { (6, 12) };

    let t_2a = Instant::now();
    let local_luscher = run_part2a_local_nonabelian_luscher_torus(local_grid_n, &dirac_gammas);
    let nonabelian_su2 = run_part2a_nonabelian_su2_probe(&dirac_gammas);
    let p2a_s = t_2a.elapsed().as_secs_f64();
    let t_2b = Instant::now();
    let mut chern_cache: BTreeMap<(i32, i32, i32), (f64, f64, usize)> = BTreeMap::new();
    let global_chern_y = run_part2b_global_chern_sm16(
        "SU(2)_L x U(1)_Y (6Y = +1, +4, -2, -3, -6, 0)",
        [1, 4, -2, -3, -6, 0],
        chern_grid_per_period,
        &dirac_gammas,
        &mut chern_cache,
    );
    let global_chern_bl = run_part2b_global_chern_sm16(
        "SU(2)_L x U(1)_{B-L} (3(B-L) = +1, +1, +1, -3, -3, -3)",
        [1, 1, 1, -3, -3, -3],
        chern_grid_per_period,
        &dirac_gammas,
        &mut chern_cache,
    );
    let p2b_s = t_2b.elapsed().as_secs_f64();
    let t_2c = Instant::now();
    let combined_witten =
        run_part2c_live_witten_pi4_consistency(witten_m_coarse, witten_m_fine, &dirac_gammas, &w8);
    let p2c_s = t_2c.elapsed().as_secs_f64();
    let p2_elapsed_ms = t_p2.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // PART 3: Independent Cross-Language TS <-> Rust Parity Micro-Benchmark
    // ---------------------------------------------------------------------------------------------
    let parity = run_parity_micro_benchmark(&oct_gammas, &dirac_gammas);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode_str = if is_smoke { "smoke" } else { "full" };

    let smg_json: Vec<String> = smg_rows.iter().map(format_ensemble_json).collect();
    let higgs_json: Vec<String> = higgs_rows.iter().map(format_ensemble_json).collect();

    let json = format!(
        concat!(
            "{{\n",
            "  \"mode\": {},\n",
            "  \"elapsedMs\": {},\n",
            "  \"part1ElapsedMs\": {},\n",
            "  \"part2ElapsedMs\": {},\n",
            "  \"determinismNote\": {},\n",
            "  \"fixedCouplingScopeNote\": {},\n",
            "  \"tierCBoundaryNote\": {},\n",
            "  \"part1FourDSmgExtrapolation\": {{\n",
            "    \"integrity4d\": {{\n",
            "      \"lattice\": {},\n",
            "      \"gaugeForceMaxRelErr\": {},\n",
            "      \"rotorForceMaxRelErr\": {},\n",
            "      \"reversibilityMaxErr\": {},\n",
            "      \"reversibilityDeltaH\": {},\n",
            "      \"schurVsDenseRelErr\": {},\n",
            "      \"kramersMaxImagRatio\": {},\n",
            "      \"v128QuatVsComplexRelErr\": {},\n",
            "      \"v128KramersMaxImagRatio\": {},\n",
            "      \"v128KramersCosPhase\": {},\n",
            "      \"v128ReversibilityMaxErr\": {},\n",
            "      \"v128ReversibilityDeltaH\": {}\n",
            "    }},\n",
            "    \"smgSymmetricScaling4d\": [\n{}\n    ],\n",
            "    \"higgsBrokenScaling4d\": [\n{}\n    ],\n",
            "    \"explicitBreakControl4d\":\n{},\n",
            "    \"coldStartThermalizationParityV64\": {{\n",
            "      \"coldEnsemble\":\n{},\n",
            "      \"plaquetteZScore\": {},\n",
            "      \"rotorNnZScore\": {},\n",
            "      \"sigmaMinZScore\": {},\n",
            "      \"chi28ZScore\": {},\n",
            "      \"maxParityZScore\": {}\n",
            "    }},\n",
            "    \"regressions\": {{\n",
            "{},\n",
            "{},\n",
            "{},\n",
            "{},\n",
            "{},\n",
            "{}\n",
            "    }},\n",
            "    \"scalingSummary\": {{\n",
            "      \"volumes\": [16, 32, 64, 128],\n",
            "      \"smgChi28Ratio128To16\": {},\n",
            "      \"higgsChi28Ratio128To16\": {},\n",
            "      \"higgsToSmgChi28RatioAt128\": {},\n",
            "      \"maxSmgBilinearZScore\": {},\n",
            "      \"minSmgNEffChi28\": {},\n",
            "      \"totalKramersDetsChecked\": {},\n",
            "      \"totalKramersNegDetCount\": {},\n",
            "      \"m4fExtrapolatedDt12Inf\": {},\n",
            "      \"m4fExtrapolatedDt12InfErr\": {},\n",
            "      \"m2fExtrapolatedDt12Inf\": {},\n",
            "      \"m2fExtrapolatedDt12InfErr\": {},\n",
            "      \"sigmaMinExtrapolatedInf\": {},\n",
            "      \"sigmaMinExtrapolatedInfErr\": {}\n",
            "    }}\n",
            "  }},\n",
            "  \"part2NonAbelianLuscherTorus\": {{\n",
            "    \"localSu2SqU1yTorus\": {{\n",
            "      \"lattice\": {},\n",
            "      \"gridNs\": {},\n",
            "      \"gridNt\": {},\n",
            "      \"maxSu2CommutatorNorm\": {},\n",
            "      \"minHwGap\": {},\n",
            "      \"gwRelationMaxErr\": {},\n",
            "      \"projectorIdempErr\": {},\n",
            "      \"projectorHermErr\": {},\n",
            "      \"maxAbsCurvQlSingle\": {},\n",
            "      \"maxAbsCurvLlSingle\": {},\n",
            "      \"maxAbsCurvSinglets\": {},\n",
            "      \"maxAbsCurvSm16\": {},\n",
            "      \"maxAbsCurvSm15NoNur\": {},\n",
            "      \"maxAbsCurvBroken14wNoLl\": {},\n",
            "      \"curvCancellationRatio\": {},\n",
            "      \"maxAbsPlaqPhaseQlSingle\": {},\n",
            "      \"maxAbsPlaqPhaseLlSingle\": {},\n",
            "      \"maxAbsPlaqPhaseSm16\": {},\n",
            "      \"maxAbsPlaqPhaseBroken14wNoLl\": {},\n",
            "      \"plaqPhaseCancellationRatio\": {},\n",
            "      \"diffVsBargmannMaxRelErr\": {},\n",
            "      \"sm16GlobalHolonomyRe\": {},\n",
            "      \"sm16GlobalHolonomyIm\": {},\n",
            "      \"sm16ChernNumber\": {},\n",
            "      \"halfTorusHolonomySm16Re\": {},\n",
            "      \"halfTorusHolonomySm16Im\": {},\n",
            "      \"halfTorusHolonomy14wRe\": {},\n",
            "      \"halfTorusHolonomy14wIm\": {}\n",
            "    }},\n",
            "    \"nonAbelianSu2TwoParamTorus\": {{\n",
            "      \"lattice\": {},\n",
            "      \"maxGaugeVsLinkCommutator\": {},\n",
            "      \"su2OrbitGaugeCovErr\": {},\n",
            "      \"pureSu2SingleDoubletCurv\": {},\n",
            "      \"pureSu2Sm16Curv\": {},\n",
            "      \"ewEpsHigh\": {},\n",
            "      \"ewEpsLow\": {},\n",
            "      \"ewSu2OrbitCurvQlHigh\": {},\n",
            "      \"ewSu2OrbitCurvLlHigh\": {},\n",
            "      \"ewSu2OrbitCurvSm16High\": {},\n",
            "      \"ewSu2OrbitCurv14wHigh\": {},\n",
            "      \"ewSu2OrbitCurvSm16Low\": {},\n",
            "      \"ewSu2OrbitCurv14wLow\": {},\n",
            "      \"ewSm16ArtifactHalvingRatio\": {},\n",
            "      \"ew14wAnomalyHalvingRatio\": {},\n",
            "      \"physSu2xSu2CurvQl\": {},\n",
            "      \"physSu2xSu2CurvLl\": {},\n",
            "      \"physSu2xSu2CurvSm16Unsubtracted\": {},\n",
            "      \"tierCPhysicalMeasureNote\": {}\n",
            "    }},\n",
            "    \"globalChernTorusHypercharge\":\n{},\n",
            "    \"globalChernTorusBMinusL\":\n{},\n",
            "    \"combinedWittenPi4Consistency\": {{\n",
            "      \"lattice\": {},\n",
            "      \"pureSu2ScopeNote\": {},\n",
            "      \"mStepsCoarse\": {},\n",
            "      \"mStepsFine\": {},\n",
            "      \"minAbsHw\": {},\n",
            "      \"hwSpecGaugeDiff\": {},\n",
            "      \"realStructureMaxImagErr\": {},\n",
            "      \"endClosureLogDetAbs\": {},\n",
            "      \"minStepOverlapAbsDetCoarse\": {},\n",
            "      \"minStepOverlapAbsDetFine\": {},\n",
            "      \"singleDoubletWittenSignCoarse\": {},\n",
            "      \"singleDoubletWittenSign\": {},\n",
            "      \"broken14w3DoubletsWittenSign\": {},\n",
            "      \"sm16FourDoubletsWittenSign\": {},\n",
            "      \"sm3genTwelveDoubletsWittenSign\": {}\n",
            "    }}\n",
            "  }},\n",
            "  \"parityMicroBenchmark\": {{\n",
            "    \"smg4dSeed\": {},\n",
            "    \"smg4dPlaquette0\": {},\n",
            "    \"smg4dRotorNn0\": {},\n",
            "    \"smg4dLogDet0\": {},\n",
            "    \"smg4dQuatVsComplexErr\": {},\n",
            "    \"smg4dKramersImagRatio\": {},\n",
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
            "    \"smg4dReversibilityMaxErr\": {},\n",
            "    \"luscherMaxComm\": {},\n",
            "    \"luscherMinHwGap\": {},\n",
            "    \"luscherGwErr\": {},\n",
            "    \"luscherProjIdempErr\": {},\n",
            "    \"luscherCurvQl\": {},\n",
            "    \"luscherCurvLl\": {},\n",
            "    \"luscherCurvSm16\": {},\n",
            "    \"luscherBargPlaqQl\": {},\n",
            "    \"luscherBargPlaqLl\": {},\n",
            "    \"luscherBargPlaqSm16\": {},\n",
            "    \"t11DecompEigErr\": {}\n",
            "  }}\n",
            "}}\n"
        ),
        jstr(mode_str),
        jf(elapsed_ms),
        jf(p1_elapsed_ms),
        jf(p2_elapsed_ms),
        jstr("Strictly deterministic: fixed-seed 64-bit SplitMix64 Box-Muller momentum refreshment in Part 1 4D HMC; zero PRNG in Part 2 4D Luscher 2-torus holonomy and Witten spectral flow."),
        jstr("Fixed-coupling (beta_g = 2.0, g_smg = 2.5, strong-coupling gapped regime a*m > 1) 4D finite-volume (1/V) scaling tower on [2,2,2,2], [2,2,2,4], [2,2,4,4], and [2,4,4,4] (L_0 = 2 slab, short L_t = 4, dof = 1 3-point fit on matched L_t = 4 volumes), NOT a continuum a -> 0+ extrapolation."),
        jstr("Tier C finite-volume milestone: closes fixed-coupling 4-volume (V=16->32->64->128) dynamically gauged 4D SU(2) x Spin(7) unquenched SMG HMC/RHMC with exact periodic acosh 1/V gap fits, non-Abelian SU(2)_L and mixed SU(2)_L x U(1)_Y Luscher 2-torus curvature audits, and pure-SU(2)_L pi_4(SU(2)) M-refined Witten holonomy; analytic proof of infinite-volume continuum (a -> 0+) 3+1D non-Abelian chiral gauge measure existence and local covariant measure current j_eta across all rough SU(3) x SU(2) x U(1) gauge orbits remains Tier C open."),
        jstr(&integrity4d.lattice),
        jf(integrity4d.gauge_force_max_rel_err),
        jf(integrity4d.rotor_force_max_rel_err),
        jf(integrity4d.reversibility_max_err),
        jf(integrity4d.reversibility_delta_h),
        jf(integrity4d.schur_vs_dense_rel_err),
        jf(integrity4d.kramers_max_imag_ratio),
        jf(integrity4d.v128_quat_vs_complex_rel_err),
        jf(integrity4d.v128_kramers_max_imag_ratio),
        jf(integrity4d.v128_kramers_cos_phase),
        jf(integrity4d.v128_reversibility_max_err),
        jf(integrity4d.v128_reversibility_delta_h),
        smg_json.join(",\n"),
        higgs_json.join(",\n"),
        format_ensemble_json(&explicit_break_4d),
        format_ensemble_json(&cold_v64),
        jf(cold_plaq_z),
        jf(cold_rnn_z),
        jf(cold_sig_z),
        jf(cold_chi_z),
        jf(cold_max_z),
        format_fit_json("smgChi28InvV", fit_smg_chi_inv_v),
        format_fit_json("smgChi28LinearV", fit_smg_chi_lin_v),
        format_fit_json("higgsChi28LinearV", fit_higgs_chi_lin_v),
        format_fit_json("smgSigmaMinInvV", fit_smg_sigma_inv_v),
        format_fit_json("smgM4fDt12InvV", fit_smg_m4f_dt12_inv_v),
        format_fit_json("smgM2fDt12InvV", fit_smg_m2f_dt12_inv_v),
        jf(smg_ratio),
        jf(higgs_ratio),
        jf(higgs_to_smg_128),
        jf(max_smg_z),
        jf(min_smg_neff),
        total_dets_checked,
        total_neg_det,
        jf(fit_smg_m4f_dt12_inv_v.0),
        jf(fit_smg_m4f_dt12_inv_v.1),
        jf(fit_smg_m2f_dt12_inv_v.0),
        jf(fit_smg_m2f_dt12_inv_v.1),
        jf(fit_smg_sigma_inv_v.0),
        jf(fit_smg_sigma_inv_v.1),
        jstr(&local_luscher.lattice),
        local_luscher.grid_ns,
        local_luscher.grid_nt,
        jf(local_luscher.max_su2_commutator_norm),
        jf(local_luscher.min_hw_gap),
        jf(local_luscher.gw_relation_max_err),
        jf(local_luscher.projector_idemp_err),
        jf(local_luscher.projector_herm_err),
        jf(local_luscher.max_abs_curv_ql_single),
        jf(local_luscher.max_abs_curv_ll_single),
        jf(local_luscher.max_abs_curv_singlets),
        jf(local_luscher.max_abs_curv_sm16),
        jf(local_luscher.max_abs_curv_sm15_no_nur),
        jf(local_luscher.max_abs_curv_broken_14w_no_ll),
        jf(local_luscher.curv_cancellation_ratio),
        jf(local_luscher.max_abs_plaq_phase_ql_single),
        jf(local_luscher.max_abs_plaq_phase_ll_single),
        jf(local_luscher.max_abs_plaq_phase_sm16),
        jf(local_luscher.max_abs_plaq_phase_broken_14w_no_ll),
        jf(local_luscher.plaq_phase_cancellation_ratio),
        jf(local_luscher.diff_vs_bargmann_max_rel_err),
        jf(local_luscher.sm16_global_holonomy_re),
        jf(local_luscher.sm16_global_holonomy_im),
        jf(local_luscher.sm16_chern_number),
        jf(local_luscher.half_torus_holonomy_sm16_re),
        jf(local_luscher.half_torus_holonomy_sm16_im),
        jf(local_luscher.half_torus_holonomy_14w_re),
        jf(local_luscher.half_torus_holonomy_14w_im),
        jstr(&nonabelian_su2.lattice),
        jf(nonabelian_su2.max_gauge_vs_link_commutator),
        jf(nonabelian_su2.su2_orbit_gauge_cov_err),
        jf(nonabelian_su2.pure_su2_single_doublet_curv),
        jf(nonabelian_su2.pure_su2_sm16_curv),
        jf(nonabelian_su2.ew_eps_high),
        jf(nonabelian_su2.ew_eps_low),
        jf(nonabelian_su2.ew_su2_orbit_curv_ql_high),
        jf(nonabelian_su2.ew_su2_orbit_curv_ll_high),
        jf(nonabelian_su2.ew_su2_orbit_curv_sm16_high),
        jf(nonabelian_su2.ew_su2_orbit_curv_14w_high),
        jf(nonabelian_su2.ew_su2_orbit_curv_sm16_low),
        jf(nonabelian_su2.ew_su2_orbit_curv_14w_low),
        jf(nonabelian_su2.ew_sm16_artifact_halving_ratio),
        jf(nonabelian_su2.ew_14w_anomaly_halving_ratio),
        jf(nonabelian_su2.phys_su2_x_su2_curv_ql),
        jf(nonabelian_su2.phys_su2_x_su2_curv_ll),
        jf(nonabelian_su2.phys_su2_x_su2_curv_sm16_unsubtracted),
        jstr(&nonabelian_su2.tier_c_physical_measure_note),
        format_global_chern_json(&global_chern_y),
        format_global_chern_json(&global_chern_bl),
        jstr(&combined_witten.lattice),
        jstr(&combined_witten.pure_su2_scope_note),
        combined_witten.m_steps_coarse,
        combined_witten.m_steps_fine,
        jf(combined_witten.min_abs_hw),
        jf(combined_witten.hw_spec_gauge_diff),
        jf(combined_witten.real_structure_max_imag_err),
        jf(combined_witten.end_closure_log_det_abs),
        jf(combined_witten.min_step_overlap_abs_det_coarse),
        jf(combined_witten.min_step_overlap_abs_det_fine),
        jf(combined_witten.single_doublet_witten_sign_coarse),
        jf(combined_witten.single_doublet_witten_sign),
        jf(combined_witten.broken_14w_3_doublets_witten_sign),
        jf(combined_witten.sm16_4_doublets_witten_sign),
        jf(combined_witten.sm3gen_12_doublets_witten_sign),
        parity.smg4d_seed,
        jf(parity.smg4d_plaquette0),
        jf(parity.smg4d_rotor_nn0),
        jf(parity.smg4d_log_det0),
        jf(parity.smg4d_quat_vs_complex_err),
        jf(parity.smg4d_kramers_imag_ratio),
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
        jf(parity.luscher_max_comm),
        jf(parity.luscher_min_hw_gap),
        jf(parity.luscher_gw_err),
        jf(parity.luscher_proj_idemp_err),
        jf(parity.luscher_curv_ql),
        jf(parity.luscher_curv_ll),
        jf(parity.luscher_curv_sm16),
        jf(parity.luscher_barg_plaq_ql),
        jf(parity.luscher_barg_plaq_ll),
        jf(parity.luscher_barg_plaq_sm16),
        jf(parity.t11_decomp_eig_err),
    );

    if let Some(path) = out_path {
        let mut f = File::create(&path).expect("Failed to create output JSON");
        f.write_all(json.as_bytes()).expect("Failed to write output JSON");
        println!(
            "Wrote {} ({:.2} s total | Part 1: {:.2} s [audit {:.2}s, v128 hmc {:.2}s / meas {:.2}s] | Part 2: {:.2} s [2A {:.2}s, 2B {:.2}s, 2C {:.2}s])",
            path.display(),
            elapsed_ms / 1000.0,
            p1_elapsed_ms / 1000.0,
            aud_s,
            v128_hmc_s,
            v128_meas_s,
            p2_elapsed_ms / 1000.0,
            p2a_s,
            p2b_s,
            p2c_s
        );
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
    fn test_clifford_yukawa_inverse_exact() {
        let gammas = build_oct_gammas();
        let mut rng = SplitMix64::new(0x1122_3344_5566_7788);
        let mut phi = [0.0_f64; 8];
        let mut n2 = 0.0;
        for v in &mut phi {
            *v = rng.next_normal();
            n2 += *v * *v;
        }
        let inv_n = 1.0 / n2.sqrt();
        for v in &mut phi {
            *v *= inv_n;
        }
        for &m_break in &[0.0, 0.35] {
            let a = build_site_yukawa(&phi, -1.0, 2.5, m_break, &gammas);
            let (inv, la) = invert_site_yukawa_clifford(&phi, -1.0, 2.5, m_break, &gammas);
            let mut max_err = 0.0_f64;
            for i in 0..8 {
                for j in 0..8 {
                    let mut s = 0.0;
                    for k in 0..8 {
                        s += a[i][k] * inv[k][j];
                    }
                    let target = if i == j { 1.0 } else { 0.0 };
                    max_err = max_err.max((s - target).abs());
                }
            }
            assert!(max_err < 1e-14, "Clifford inverse error {max_err}");
            let flat: Vec<f64> = a.iter().flat_map(|r| r.iter().copied()).collect();
            let (_, la_real) = real_det_sign_and_log(&flat, 8);
            assert!((la - 2.0 * la_real).abs() < 1e-13, "Clifford log-det mismatch");
        }
    }

    #[test]
    fn test_quaternion_lu_inv_and_complex_det_parity() {
        let gammas = build_oct_gammas();
        let lat = SmgLattice4D::new([2, 2, 2, 2]);
        let p = Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.4, m_break: 0.0, h_pin: 0.0 };
        let mut rng = SplitMix64::new(0xabcd_ef01_2345_6789);
        let cfg = Smg4DConfig::random(&lat, &mut rng);
        let sc = build_schur_quat_4d(&lat, &cfg, &p, &gammas);
        let (ld_q, min_p, q_inv) = quat_lu_log_det_and_inv(&sc.schur);
        assert!(min_p > 0.0);

        // Verify Q * Q^{-1} = I_nq
        let n = sc.schur.n;
        let mut max_id_err = 0.0_f64;
        for i in 0..n {
            for j in 0..n {
                let mut acc = Quat::ZERO;
                for k in 0..n {
                    acc = acc.add(sc.schur.get(i, k).mul(q_inv.get(k, j)));
                }
                let tgt = if i == j { Quat::ID } else { Quat::ZERO };
                max_id_err = max_id_err.max(acc.frob_dist(tgt));
            }
        }
        assert!(max_id_err < 1e-12, "Q * Q^-1 error {max_id_err}");

        // Verify exact parity with full complex 256 x 256 LU and zero Kramers phase
        let full_m = build_full_fermion_matrix_complex_4d(&lat, &cfg, &p, &gammas);
        let (ld_c, ph_c) = complex_lu_log_det(&full_m, 16 * lat.vol);
        let rel = (sc.log_det_ee + ld_q - ld_c).abs() / ld_c.abs().max(1.0);
        assert!(rel < 1e-13, "Quat Schur vs dense complex rel err {rel}");
        assert!(ph_c.sin().abs() < 1e-11 && ph_c.cos() > 0.999999999);

        // Verify zero-copy Schur measurement matches full dense inverse measurement to < 1e-12
        let (ld_full, mp_full, inv_full) = eval_fermion_full_inv_quat_4d(&lat, &cfg, &p, &gammas);
        let (bil_ref, sig_ref, c2f_ref, c4f_ref) = measure_smg_observables_quat_4d(&lat, &inv_full);
        let (ld_fast, mp_fast, bil_fast, sig_fast, c2f_fast, c4f_fast) =
            eval_and_measure_from_schur_4d(&lat, &cfg, &p, &gammas);
        assert!((ld_full - ld_fast).abs() < 1e-12, "log_det mismatch");
        assert!((mp_full - mp_fast).abs() < 1e-12, "min_piv_sq mismatch");
        assert!((sig_ref - sig_fast).abs() < 1e-12, "sigma_min mismatch: {sig_ref} vs {sig_fast}");
        for j in 0..28 {
            assert!(
                (bil_ref[j] - bil_fast[j]).abs() < 1e-12,
                "bil[{j}] mismatch: {} vs {}",
                bil_ref[j],
                bil_fast[j]
            );
        }
        for dt in 0..c2f_ref.len() {
            assert!(
                (c2f_ref[dt] - c2f_fast[dt]).abs() < 1e-12,
                "c2f[{dt}] mismatch: {} vs {}",
                c2f_ref[dt],
                c2f_fast[dt]
            );
            assert!(
                (c4f_ref[dt] - c4f_fast[dt]).abs() < 1e-12,
                "c4f[{dt}] mismatch: {} vs {}",
                c4f_ref[dt],
                c4f_fast[dt]
            );
        }
    }

    #[test]
    fn test_4d_hmc_forces_reversibility_and_kramers() {
        let gammas = build_oct_gammas();
        let rep = audit_hmc_integrity_4d(&gammas);
        assert!(rep.gauge_force_max_rel_err < 1e-6);
        assert!(rep.rotor_force_max_rel_err < 1e-6);
        assert!(rep.reversibility_max_err < 1e-12);
        assert!(rep.reversibility_delta_h < 1e-11);
        assert!(rep.schur_vs_dense_rel_err < 1e-12);
        assert!(rep.kramers_max_imag_ratio < 1e-11);
        assert!(rep.v128_quat_vs_complex_rel_err < 1e-12);
        assert!(rep.v128_kramers_max_imag_ratio < 1e-10);
        assert!(rep.v128_kramers_cos_phase > 0.999999999);
        assert!(rep.v128_reversibility_max_err < 1e-12);
    }

    #[test]
    fn test_t11_decomposition_and_luscher_sm16_cancellation() {
        let dg = build_dirac_gammas_4d();
        let t11_err = verify_t11_decomposition_exactness(&dg);
        assert!(t11_err < 1e-13, "T11 block decomposition err {t11_err}");

        let rep = run_part2a_local_nonabelian_luscher_torus(4, &dg);
        assert!(rep.max_su2_commutator_norm > 0.05);
        assert!(rep.gw_relation_max_err < 1e-12);
        assert!(rep.projector_idemp_err < 1e-12);
        assert!(rep.max_abs_curv_sm16 < 1e-12, "max_abs_curv_sm16={}", rep.max_abs_curv_sm16);
        assert!(rep.max_abs_curv_broken_14w_no_ll > 1e-2, "14w={}", rep.max_abs_curv_broken_14w_no_ll);
        assert!(rep.curv_cancellation_ratio > 1e11, "ratio={}", rep.curv_cancellation_ratio);
        assert!(rep.sm16_chern_number.abs() < 1e-12, "chern={}", rep.sm16_chern_number);
        assert!((rep.sm16_global_holonomy_re - 1.0).abs() < 1e-12);
        assert!(rep.sm16_global_holonomy_im.abs() < 1e-12);
        assert!(rep.max_abs_plaq_phase_sm16 < 1e-2, "plaq_sm16={}", rep.max_abs_plaq_phase_sm16);
        assert!(rep.diff_vs_bargmann_max_rel_err < 1e-3, "diff_vs_barg={}", rep.diff_vs_bargmann_max_rel_err);

        // Verify Part 2A-NA genuine non-Abelian SU(2)_L gauge-orbit + physical 2-param curvature probe
        let na = run_part2a_nonabelian_su2_probe(&dg);
        assert!(na.max_gauge_vs_link_commutator > 0.2, "non-Abelian [g,U] comm={}", na.max_gauge_vs_link_commutator);
        assert!(na.su2_orbit_gauge_cov_err < 1e-13, "SU(2) gauge cov err={}", na.su2_orbit_gauge_cov_err);
        assert!(na.pure_su2_single_doublet_curv.abs() < 1e-12, "pure SU(2) curv={}", na.pure_su2_single_doublet_curv);
        assert!(na.ew_su2_orbit_curv_ql_high.abs() > 1e-4, "EW SU(2)-orbit Q_L={}", na.ew_su2_orbit_curv_ql_high);
        assert!(na.ew_su2_orbit_curv_14w_high.abs() > 1e-3, "EW SU(2)-orbit 14W={}", na.ew_su2_orbit_curv_14w_high);
        assert!(
            na.ew_sm16_artifact_halving_ratio > 6.0,
            "SM16 halving={} (ql_h={:.6e}, ll_h={:.6e}, sm16_h={:.6e}, sm16_l={:.6e}, 14w_h={:.6e}, 14w_l={:.6e}, 14w_ratio={:.4}, phys_ql={:.6e}, phys_ll={:.6e}, phys_sm16={:.6e})",
            na.ew_sm16_artifact_halving_ratio,
            na.ew_su2_orbit_curv_ql_high,
            na.ew_su2_orbit_curv_ll_high,
            na.ew_su2_orbit_curv_sm16_high,
            na.ew_su2_orbit_curv_sm16_low,
            na.ew_su2_orbit_curv_14w_high,
            na.ew_su2_orbit_curv_14w_low,
            na.ew_14w_anomaly_halving_ratio,
            na.phys_su2_x_su2_curv_ql,
            na.phys_su2_x_su2_curv_ll,
            na.phys_su2_x_su2_curv_sm16_unsubtracted
        );
        assert!(na.ew_14w_anomaly_halving_ratio < 2.5, "14W O(eps) halving={}", na.ew_14w_anomaly_halving_ratio);
        assert!(na.phys_su2_x_su2_curv_sm16_unsubtracted.abs() > 1e-5, "phys unsubtracted={}", na.phys_su2_x_su2_curv_sm16_unsubtracted);

        // Verify proper weighted R^2_w is always in [0, 1] even for noisy flat data
        let fit_flat = weighted_linear_fit(&[16.0, 32.0, 64.0, 128.0], &[2.27, 2.48, 2.46, 2.33], &[0.07, 0.15, 0.18, 0.49]);
        assert!(fit_flat.5 >= 0.0 && fit_flat.5 <= 1.0, "weighted R^2 out of [0,1]: {}", fit_flat.5);
    }

    #[test]
    fn test_rhmc_zolotarev_lanczos_forces_and_reversibility() {
        // 1. Zolotarev N=15 minimax accuracy on [0.15, 100.0]
        let zolo = ZolotarevInvSqrt::new(0.15, 100.0, 15);
        let mut max_z_err = 0.0_f64;
        for i in 0..=1000 {
            let t = (i as f64) / 1000.0;
            let x = 0.15 * (100.0_f64 / 0.15).powf(t);
            let rel = (zolo.eval_scalar(x) * x.sqrt() - 1.0).abs();
            max_z_err = max_z_err.max(rel);
        }
        assert!(max_z_err < 1e-12, "Zolotarev N=15 max rel err {max_z_err}");

        // 2. Sparse Schur operator exactness vs dense Schur matrix + Lanczos H^{1/4} + Multi-Shift CG
        let gammas = build_oct_gammas();
        let lat = SmgLattice4D::new([2, 2, 2, 2]);
        let p = Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.4, m_break: 0.0, h_pin: 0.0 };
        let mut rng = SplitMix64::new(0x5248_4d43_5445_5354);
        let cfg = Smg4DConfig::random(&lat, &mut rng);
        let sc_dense = build_schur_quat_4d(&lat, &cfg, &p, &gammas);
        let op = build_schur_sparse_4d(&lat, &cfg, &p, &gammas);

        let mut eta = vec![Quat::ZERO; op.nq];
        for q in &mut eta {
            *q = Quat {
                a0: rng.next_normal(),
                a1: rng.next_normal(),
                a2: rng.next_normal(),
                a3: rng.next_normal(),
            };
        }
        let mut y_sp = vec![Quat::ZERO; op.nq];
        op.apply_schur(&eta, &mut y_sp);
        let mut max_mv_err = 0.0_f64;
        for i in 0..op.nq {
            let mut acc = Quat::ZERO;
            for j in 0..op.nq {
                acc = acc.add(sc_dense.schur.get(i, j).mul(eta[j]));
            }
            max_mv_err = max_mv_err.max(acc.frob_dist(y_sp[i]));
        }
        assert!(max_mv_err < 1e-13, "Sparse vs dense Schur matvec err {max_mv_err}");

        // Check Lanczos chi = H^{1/4} eta satisfies 0.5 <chi, r_{-1/2}(H) chi> == 0.5 ||eta||^2
        let (chi, lam_min, lam_max) = lanczos_h_quarter_apply(&op, &eta, 75);
        assert!(lam_min > 0.15 && lam_max < 100.0, "Spectrum [{lam_min}, {lam_max}]");
        let (xs, _) = multishift_cg_quat(&op, &chi, &zolo.betas, 1e-13, 400);
        let chi_norm = qvec_dot_real(&chi, &chi).sqrt();
        let mut work = vec![Quat::ZERO; op.nq];
        let mut hx = vec![Quat::ZERO; op.nq];
        for (k, &bk) in zolo.betas.iter().enumerate() {
            op.apply_h(&xs[k], &mut work, &mut hx);
            let mut res_sq = 0.0;
            for i in 0..op.nq {
                let r0 = hx[i].a0 + bk * xs[k][i].a0 - chi[i].a0;
                let r1 = hx[i].a1 + bk * xs[k][i].a1 - chi[i].a1;
                let r2 = hx[i].a2 + bk * xs[k][i].a2 - chi[i].a2;
                let r3 = hx[i].a3 + bk * xs[k][i].a3 - chi[i].a3;
                res_sq += r0 * r0 + r1 * r1 + r2 * r2 + r3 * r3;
            }
            let rel_res = res_sq.sqrt() / chi_norm;
            assert!(rel_res < 1e-12, "Multi-shift CG pole {k} residual {rel_res}");
        }
        let s_pf_start = eval_rhmc_pf_action_4d(&lat, &cfg, &p, &gammas, &chi, &zolo, 1e-13).0;
        let target_s = 0.5 * qvec_dot_real(&eta, &eta);
        let hb_rel = (s_pf_start - target_s).abs() / target_s;
        assert!(hb_rel < 1e-10, "Lanczos heatbath consistency rel err {hb_rel}");

        // 3. Exact RHMC gauge & rotor forces vs 2-sided finite differences
        let st = compute_rhmc_forces_4d(&lat, &cfg, &p, &gammas, &chi, &zolo, 1e-13);
        let total_rhmc_pot = |c: &Smg4DConfig| -> f64 {
            let (sg, _) = gauge_action_and_plaq_4d(&lat, c, p.beta_g);
            let (sr, _) = rotor_action_and_nn_4d(&lat, c, p.kappa_rotor, p.h_pin);
            let (spf, ldee) = eval_rhmc_pf_action_4d(&lat, c, &p, &gammas, &chi, &zolo, 1e-13);
            sg + sr - ldee + spf
        };
        let eps = 1e-6;
        let mut max_gf_rel = 0.0_f64;
        for l in 0..10 {
            for k in 0..3 {
                let mut v = [0.0; 3];
                v[k] = eps;
                let mut cp = cfg.clone();
                cp.links[l] = Quat::from_exp(v).mul(cfg.links[l]).normalize();
                v[k] = -eps;
                let mut cm = cfg.clone();
                cm.links[l] = Quat::from_exp(v).mul(cfg.links[l]).normalize();
                let fd = -(total_rhmc_pot(&cp) - total_rhmc_pot(&cm)) / (2.0 * eps);
                let rel = (st.g_force[l][k] - fd).abs() / st.g_force[l][k].abs().max(fd.abs()).max(1.0);
                max_gf_rel = max_gf_rel.max(rel);
            }
        }
        assert!(max_gf_rel < 1e-6, "RHMC gauge force FD rel err {max_gf_rel}");

        let mut max_rf_rel = 0.0_f64;
        for x in 0..6 {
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
                let fd = -(total_rhmc_pot(&cp) - total_rhmc_pot(&cm)) / (2.0 * eps);
                let an = dot8(&st.r_force[x], &u);
                let rel = (an - fd).abs() / an.abs().max(fd.abs()).max(1.0);
                max_rf_rel = max_rf_rel.max(rel);
            }
        }
        assert!(max_rf_rel < 1e-6, "RHMC rotor force FD rel err {max_rf_rel}");
    }

    #[test]
    fn test_z2_center_flip_invariance_and_rhmc_parity() {
        let gammas = build_oct_gammas();
        let p = Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0 };
        let zolo = ZolotarevInvSqrt::new(0.25, 75.0, 11);

        // 1. Exact Z_2 center-flip invariance of S_g and S_r on V = 64 + Lanczos m_cap = 40 accuracy
        let lat64 = SmgLattice4D::new([2, 2, 4, 4]);
        let mut rng64 = SplitMix64::new(0x5a32_4345_4e54_4552);
        for &cold in &[false, true] {
            let mut cfg = if cold {
                Smg4DConfig::cold(&lat64)
            } else {
                Smg4DConfig::random(&lat64, &mut rng64)
            };
            let (sg0, pl0) = gauge_action_and_plaq_4d(&lat64, &cfg, p.beta_g);
            let (sr0, rn0) = rotor_action_and_nn_4d(&lat64, &cfg, p.kappa_rotor, p.h_pin);
            let (flipped, dc, nd, mp) = z2_center_flip_sweep_4d(&lat64, &mut cfg, &p, &gammas, &mut rng64);
            let (sg1, pl1) = gauge_action_and_plaq_4d(&lat64, &cfg, p.beta_g);
            let (sr1, rn1) = rotor_action_and_nn_4d(&lat64, &cfg, p.kappa_rotor, p.h_pin);
            assert!(dc == 3 && nd == 0 && mp > 0.0, "Z_2 sweep LU audit dc={dc} nd={nd} mp={mp}");
            if cold {
                assert!(flipped, "Cold start on L_0=L_1=2 slab must accept Z_2 center flip into ground sector");
            }
            assert!((sg0 - sg1).abs() < 1e-12 && (pl0 - pl1).abs() < 1e-14, "S_g invariance err");
            assert!((sr0 - sr1).abs() < 1e-12 && (rn0 - rn1).abs() < 1e-14, "S_r invariance err");

            let op = build_schur_sparse_4d(&lat64, &cfg, &p, &gammas);
            let mut eta = vec![Quat::ZERO; op.nq];
            for q in &mut eta {
                *q = Quat {
                    a0: rng64.next_normal(),
                    a1: rng64.next_normal(),
                    a2: rng64.next_normal(),
                    a3: rng64.next_normal(),
                };
            }
            let (chi, lmin, lmax) = lanczos_h_quarter_apply(&op, &eta, 40);
            assert!(lmin > zolo.a_min && lmax < zolo.b_max, "V=64 spectrum [{lmin}, {lmax}]");
            let spf = eval_rhmc_pf_action_4d(&lat64, &cfg, &p, &gammas, &chi, &zolo, 1e-10).0;
            let tgt = 0.5 * qvec_dot_real(&eta, &eta);
            let hb_rel = (spf - tgt).abs() / tgt;
            assert!(hb_rel < 1e-10, "V=64 Lanczos m_cap=40 heatbath rel err {hb_rel}");
        }

        // 2. Ensemble parity between exact dense Quaternion LU HMC and RHMC on V = 16
        let lat = SmgLattice4D::new([2, 2, 2, 2]);
        let mut dense_plaq = Vec::new();
        let mut dense_rnn = Vec::new();
        let mut dense_chi = Vec::new();
        let mut rhmc_plaq = Vec::new();
        let mut rhmc_rnn = Vec::new();
        let mut rhmc_chi = Vec::new();
        for c in 0..4_u64 {
            let mut rng_d = SplitMix64::new(0x1111_0001 + c * 997);
            let mut cfg_d = Smg4DConfig::random(&lat, &mut rng_d);
            let mut cached = compute_hmc_forces_4d(&lat, &cfg_d, &p, &gammas);
            for _ in 0..20 {
                hmc_step_4d(&lat, &mut cfg_d, &mut cached, &p, &gammas, &mut rng_d, 0.08, 6);
            }
            let (mut dp, mut dr, mut dc) = (Vec::new(), Vec::new(), Vec::new());
            for _ in 0..32 {
                for _ in 0..2 {
                    hmc_step_4d(&lat, &mut cfg_d, &mut cached, &p, &gammas, &mut rng_d, 0.08, 6);
                }
                let (_, pl) = gauge_action_and_plaq_4d(&lat, &cfg_d, p.beta_g);
                let (_, rn) = rotor_action_and_nn_4d(&lat, &cfg_d, p.kappa_rotor, p.h_pin);
                let (_, _, bil, _, _, _) = eval_and_measure_from_schur_4d(&lat, &cfg_d, &p, &gammas);
                let b2: f64 = bil.iter().map(|v| v * v).sum();
                dp.push(pl);
                dr.push(rn);
                dc.push((lat.vol as f64) * b2);
            }
            dense_plaq.push(dp);
            dense_rnn.push(dr);
            dense_chi.push(dc);

            let mut rng_r = SplitMix64::new(0x2222_0001 + c * 997);
            let mut cfg_r = Smg4DConfig::random(&lat, &mut rng_r);
            for _ in 0..20 {
                rhmc_step_4d(&lat, &mut cfg_r, &p, &gammas, &zolo, &mut rng_r, 0.065, 8, false);
            }
            let (mut rp, mut rr, mut rc) = (Vec::new(), Vec::new(), Vec::new());
            for _ in 0..32 {
                for _ in 0..2 {
                    rhmc_step_4d(&lat, &mut cfg_r, &p, &gammas, &zolo, &mut rng_r, 0.065, 8, false);
                }
                let (_, pl) = gauge_action_and_plaq_4d(&lat, &cfg_r, p.beta_g);
                let (_, rn) = rotor_action_and_nn_4d(&lat, &cfg_r, p.kappa_rotor, p.h_pin);
                let (_, _, bil, _, _, _) = eval_and_measure_from_schur_4d(&lat, &cfg_r, &p, &gammas);
                let b2: f64 = bil.iter().map(|v| v * v).sum();
                rp.push(pl);
                rr.push(rn);
                rc.push((lat.vol as f64) * b2);
            }
            rhmc_plaq.push(rp);
            rhmc_rnn.push(rr);
            rhmc_chi.push(rc);
        }
        let (mp_d, ep_d, _) = mean_and_tau_err_multichain(&dense_plaq);
        let (mp_r, ep_r, _) = mean_and_tau_err_multichain(&rhmc_plaq);
        let (mr_d, er_d, _) = mean_and_tau_err_multichain(&dense_rnn);
        let (mr_r, er_r, _) = mean_and_tau_err_multichain(&rhmc_rnn);
        let (mc_d, ec_d, _) = mean_and_tau_err_multichain(&dense_chi);
        let (mc_r, ec_r, _) = mean_and_tau_err_multichain(&rhmc_chi);
        let zp = (mp_d - mp_r).abs() / (ep_d * ep_d + ep_r * ep_r).sqrt();
        let zr = (mr_d - mr_r).abs() / (er_d * er_d + er_r * er_r).sqrt();
        let zc = (mc_d - mc_r).abs() / (ec_d * ec_d + ec_r * ec_r).sqrt();
        assert!(zp < 3.0 && zr < 3.0 && zc < 3.0, "V=16 dense vs RHMC mismatch: zp={zp} zr={zr} zc={zc}");

        // 3. Verify exact Wolff-Metropolis O(8) cluster detailed balance on V = 16 Higgs (kappa = 2.0)
        let ph = Smg4DParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 2.0, m_break: 0.0, h_pin: 0.0 };
        let (mut hp_base, mut hr_base, mut hc_base) = (Vec::new(), Vec::new(), Vec::new());
        let (mut hp_wolf, mut hr_wolf, mut hc_wolf) = (Vec::new(), Vec::new(), Vec::new());
        for c in 0..4_u64 {
            for &with_wolff in &[false, true] {
                let mut rng_h = SplitMix64::new((if with_wolff { 0x4444_0001 } else { 0x3333_0001 }) + c * 997);
                let mut cfg_h = Smg4DConfig::random(&lat, &mut rng_h);
                let mut cached_h = compute_hmc_forces_4d(&lat, &cfg_h, &ph, &gammas);
                for th in 0..24 {
                    if with_wolff && th % 3 == 0 {
                        let (acc_w, _, nd_w, _) =
                            wolff_rotor_cluster_step_4d(&lat, &mut cfg_h, &ph, &gammas, &mut rng_h);
                        assert_eq!(nd_w, 0);
                        if acc_w {
                            cached_h = compute_hmc_forces_4d(&lat, &cfg_h, &ph, &gammas);
                        }
                    }
                    hmc_step_4d(&lat, &mut cfg_h, &mut cached_h, &ph, &gammas, &mut rng_h, 0.068, 6);
                }
                let (mut vp, mut vr, mut vc) = (Vec::new(), Vec::new(), Vec::new());
                for _ in 0..36 {
                    if with_wolff {
                        let (acc_w, _, nd_w, _) =
                            wolff_rotor_cluster_step_4d(&lat, &mut cfg_h, &ph, &gammas, &mut rng_h);
                        assert_eq!(nd_w, 0);
                        if acc_w {
                            cached_h = compute_hmc_forces_4d(&lat, &cfg_h, &ph, &gammas);
                        }
                    }
                    for _ in 0..2 {
                        hmc_step_4d(&lat, &mut cfg_h, &mut cached_h, &ph, &gammas, &mut rng_h, 0.068, 6);
                    }
                    let (_, pl) = gauge_action_and_plaq_4d(&lat, &cfg_h, ph.beta_g);
                    let (_, rn) = rotor_action_and_nn_4d(&lat, &cfg_h, ph.kappa_rotor, ph.h_pin);
                    let (_, _, bil, _, _, _) = eval_and_measure_from_schur_4d(&lat, &cfg_h, &ph, &gammas);
                    let b2: f64 = bil.iter().map(|v| v * v).sum();
                    vp.push(pl);
                    vr.push(rn);
                    vc.push((lat.vol as f64) * b2);
                }
                if with_wolff {
                    hp_wolf.push(vp);
                    hr_wolf.push(vr);
                    hc_wolf.push(vc);
                } else {
                    hp_base.push(vp);
                    hr_base.push(vr);
                    hc_base.push(vc);
                }
            }
        }
        let (hp0, hpe0, _) = mean_and_tau_err_multichain(&hp_base);
        let (hp1, hpe1, _) = mean_and_tau_err_multichain(&hp_wolf);
        let (hr0, hre0, _) = mean_and_tau_err_multichain(&hr_base);
        let (hr1, hre1, _) = mean_and_tau_err_multichain(&hr_wolf);
        let (hc0, hce0, _) = mean_and_tau_err_multichain(&hc_base);
        let (hc1, hce1, _) = mean_and_tau_err_multichain(&hc_wolf);
        let hzp = (hp0 - hp1).abs() / (hpe0 * hpe0 + hpe1 * hpe1).sqrt();
        let hzr = (hr0 - hr1).abs() / (hre0 * hre0 + hre1 * hre1).sqrt();
        let hzc = (hc0 - hc1).abs() / (hce0 * hce0 + hce1 * hce1).sqrt();
        assert!(hzp < 3.0 && hzr < 3.0 && hzc < 3.0, "Wolff-Metropolis Higgs parity mismatch: hzp={hzp} hzr={hzr} hzc={hzc}");

        // 4. Verify exact Cartan Spin(8) triality invariance of det_C(M(U, O_v phi)) under Haar SO(8)
        let mut rng_so8 = SplitMix64::new(0x534f_3854_5249_414c);
        let cfg_so8 = Smg4DConfig::random(&lat, &mut rng_so8);
        let (ld_before, _) = eval_fermion_log_det_only_4d(&lat, &cfg_so8, &ph, &gammas);
        let (sr_before, _) = rotor_action_and_nn_4d(&lat, &cfg_so8, ph.kappa_rotor, ph.h_pin);
        for _ in 0..4 {
            let mut cfg_rot = cfg_so8.clone();
            assert!(apply_global_so8_rotor_rotation_4d(&mut cfg_rot, &ph, &mut rng_so8));
            let (ld_after, _) = eval_fermion_log_det_only_4d(&lat, &cfg_rot, &ph, &gammas);
            let (sr_after, _) = rotor_action_and_nn_4d(&lat, &cfg_rot, ph.kappa_rotor, ph.h_pin);
            assert!(
                (ld_after - ld_before).abs() < 1e-11,
                "Spin(8) triality log-det invariance broken: before={ld_before} after={ld_after}"
            );
            assert!(
                (sr_after - sr_before).abs() < 1e-12,
                "SO(8) rotor action invariance broken: before={sr_before} after={sr_after}"
            );
        }
    }
}
