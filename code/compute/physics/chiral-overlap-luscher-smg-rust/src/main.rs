#![forbid(unsafe_code)]
#![deny(warnings)]
// =================================================================================================
// 4D D_4 NEUBERGER OVERLAP / ATIYAH-SINGER INDEX, LUSCHER CHIRAL MEASURE BERRY CURVATURE,
// AND SIMULTANEOUSLY DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED CHIRAL SMG HMC ENGINE
// =================================================================================================
//
// Zero external dependencies (pure Rust std), strictly deterministic (SplitMix64 with explicit
// seeds for HMC trajectories; zero PRNG in overlap and Luscher Berry curvature calculations).
//
// Implements three live, finite-volume, non-toy pillars:
//   1. 4D D_4 Neuberger overlap operator D_ov(U) = (1/a)(I + gamma_5 sgn(H_W(U))) on live U(1)
//      constant-flux instanton backgrounds (Q_top in {-1, 0, +1}) and non-Abelian gauge-rotated
//      & smoothly perturbed SU(2) topological backgrounds (Q_top in {-2, 0, +2}), verifying exact
//      gamma_5-Hermiticity, Ginsparg-Wilson relation, Luscher modified chirality gamma_hat_5, and
//      exact integer Atiyah-Singer index ind(D_ov) = n_+ - n_- = (1/2) Tr(gamma_hat_5 - gamma_5).
//   2. Live Luscher chiral fermion measure Berry curvature F_{st} = i Tr(P_+ [d_s P_+, d_t P_+])
//      and closed-plaquette Bargmann phase verification in 2D (anomaly-free 3-4-5-0 vs anomalous
//      Weyl controls) and 4D D_4 (full 16-Weyl Standard Model hypercharge set sum q = 0, sum q^3 = 0
//      vs anomalous 15-Weyl and single-Weyl controls, plus exact vector-like Dirac cancellation).
//   3. Simultaneously dynamically gauged SU(2) links + dynamical staggered/mirror fermions + Spin(7)
//      S^7 Yukawa rotors unquenched HMC (exact analytic gauge & rotor forces, symplectic geodesic
//      leapfrog, Metropolis accept/reject, exact det M > 0 Kramers positivity checked live,
//      Madras-Sokal tau_int error bars, phase-coherent gauge-invariant 2f singlet and det_{4x4}
//      4f quartet effective masses, 28/28 Majorana bilinears & chi_28) across g in {0.0, 0.5, 1.5,
//      2.5, 3.0} at beta_g = 2.0 on 4x4 and 2x2x2, contrasted with Golterman-Shamir Higgs and
//      explicit symmetry-breaking controls.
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
// 1. DETERMINISTIC SPLITMIX64, COMPLEX, QUATERNION, AND HERMITIAN EIGENSOLVER PRIMITIVES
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
        Self {
            a0: self.a0,
            a1: -self.a1,
            a2: -self.a2,
            a3: -self.a3,
        }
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

/// Complex dense matrix multiplication `C = A * B` (`n x n`).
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

/// Complex dense matrix adjoint `A^dag` (`n x n`).
fn cmat_dag(a: &[C64], n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            out[j * n + i] = a[i * n + j].conj();
        }
    }
    out
}

/// Complex Hermitian cyclic Jacobi eigensolver (`A V = V diag(E)`, sorted ascending).
/// Returns `(vals, vecs)` where column `k` of `V` is `vecs[k * n + row]`.
fn hermitian_jacobi(mat: &[C64], n: usize) -> (Vec<f64>, Vec<C64>) {
    let mut a = mat.to_vec();
    let mut v = vec![C64::ZERO; n * n];
    for i in 0..n {
        v[i * n + i] = C64::ONE;
    }
    for _ in 0..80 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
            }
        }
        if max_off < 1e-15 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let r_abs = apq.abs();
                if r_abs < 1e-16 {
                    continue;
                }
                let u = C64::new(apq.re / r_abs, apq.im / r_abs);
                let u_bar = u.conj();
                let app = a[p * n + p].re;
                let aqq = a[q * n + q].re;
                let tau = (aqq - app) / (2.0 * r_abs);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                a[p * n + p] = C64::new(app - t * r_abs, 0.0);
                a[q * n + q] = C64::new(aqq + t * r_abs, 0.0);
                a[p * n + q] = C64::ZERO;
                a[q * n + p] = C64::ZERO;
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let nkp = akp.scale(c).sub(u_bar.mul(akq).scale(s));
                    let nkq = u.mul(akp).scale(s).add(akq.scale(c));
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp.conj();
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq.conj();
                }
                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = vkp.scale(c).sub(u_bar.mul(vkq).scale(s));
                    v[k * n + q] = u.mul(vkp).scale(s).add(vkq.scale(c));
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| a[i * n + i].re.total_cmp(&a[j * n + j].re));
    let mut vals = vec![0.0; n];
    let mut vecs = vec![C64::ZERO; n * n];
    for (k, &idx) in order.iter().enumerate() {
        vals[k] = a[idx * n + idx].re;
        for r in 0..n {
            vecs[k * n + r] = v[r * n + idx];
        }
    }
    (vals, vecs)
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
            for j in (col + 1)..n {
                let v = a[row * n + j].sub(f.mul(a[col * n + j]));
                a[row * n + j] = v;
            }
        }
    }
    let wrapped = (phase + PI).rem_euclid(2.0 * PI) - PI;
    (log_abs, wrapped)
}

/// Complex dense LU log-determinant and explicit inverse `M^{-1}` (`n x n`).
fn complex_lu_log_det_and_inv(mat: &[C64], n: usize) -> (f64, f64, Vec<C64>) {
    let mut a = mat.to_vec();
    let mut perm: Vec<usize> = (0..n).collect();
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
        assert!(max_v > 1e-15, "Singular complex matrix in LU inversion");
        if piv != col {
            perm.swap(col, piv);
            for j in 0..n {
                a.swap(col * n + j, piv * n + j);
            }
            phase += PI;
        }
        let diag = a[col * n + col];
        log_abs += diag.abs().ln();
        phase += diag.im.atan2(diag.re);
        for row in (col + 1)..n {
            let f = a[row * n + col].div(diag);
            a[row * n + col] = f;
            if f.re == 0.0 && f.im == 0.0 {
                continue;
            }
            for j in (col + 1)..n {
                let v = a[row * n + j].sub(f.mul(a[col * n + j]));
                a[row * n + j] = v;
            }
        }
    }
    let mut inv = vec![C64::ZERO; n * n];
    let mut y = vec![C64::ZERO; n];
    for rhs_col in 0..n {
        for i in 0..n {
            y[i] = if perm[i] == rhs_col { C64::ONE } else { C64::ZERO };
            for j in 0..i {
                y[i] = y[i].sub(a[i * n + j].mul(y[j]));
            }
        }
        for i in (0..n).rev() {
            let mut s = y[i];
            for j in (i + 1)..n {
                s = s.sub(a[i * n + j].mul(inv[j * n + rhs_col]));
            }
            inv[i * n + rhs_col] = s.div(a[i * n + i]);
        }
    }
    let wrapped = (phase + PI).rem_euclid(2.0 * PI) - PI;
    (log_abs, wrapped, inv)
}

// =================================================================================================
// 2. PART 1: LIVE 4D D_4 NEUBERGER OVERLAP OPERATOR & ATIYAH-SINGER INDEX ON INSTANTONS
// =================================================================================================

/// Exact 4D Euclidean Hermitian Dirac matrices in the chiral basis:
/// gamma_0 = [[0, I], [I, 0]], gamma_k = [[0, i sigma_k], [-i sigma_k, 0]],
/// gamma_5 = gamma_0 gamma_1 gamma_2 gamma_3 = diag(+1, +1, -1, -1).
fn build_dirac_gammas_4d() -> [[[C64; 4]; 4]; 5] {
    let mut g = [[[C64::ZERO; 4]; 4]; 5];
    // gamma_0
    g[0][0][2] = C64::ONE;
    g[0][1][3] = C64::ONE;
    g[0][2][0] = C64::ONE;
    g[0][3][1] = C64::ONE;
    // gamma_1: i sigma_1 = [[0, i], [i, 0]]
    g[1][0][3] = C64::I;
    g[1][1][2] = C64::I;
    g[1][2][1] = C64::I.neg();
    g[1][3][0] = C64::I.neg();
    // gamma_2: i sigma_2 = [[0, 1], [-1, 0]]
    g[2][0][3] = C64::ONE;
    g[2][1][2] = C64::ONE.neg();
    g[2][2][1] = C64::ONE.neg();
    g[2][3][0] = C64::ONE;
    // gamma_3: i sigma_3 = [[i, 0], [0, -i]]
    g[3][0][2] = C64::I;
    g[3][1][3] = C64::I.neg();
    g[3][2][0] = C64::I.neg();
    g[3][3][1] = C64::I;
    // gamma_5 = diag(+1, +1, -1, -1)
    g[4][0][0] = C64::ONE;
    g[4][1][1] = C64::ONE;
    g[4][2][2] = C64::ONE.neg();
    g[4][3][3] = C64::ONE.neg();
    g
}

/// All 24 roots of the 4D D_4 lattice: permutations of (+-1, +-1, 0, 0).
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

/// 4D D_4 checkerboard sublattice of an even-sided periodic torus `L = [L0, L1, L2, L3]`.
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
        self.site_of[Self::ambient_idx(self.dims, x)].expect("Coordinate must lie on D_4 sublattice")
    }
}

/// Ambient Z^4 U(1) link field with exact constant magnetic fluxes `m01` in (0, 1) and `m23` in (2, 3),
/// plus optional smooth perturbation `amp * delta_A_mu(x)`.
/// Topological charge Q_top = m01 * m23.
fn build_u1_constant_flux_links(
    dims: [usize; 4],
    m01: i32,
    m23: i32,
    charge: f64,
    smooth_amp: f64,
    delta_a_t: f64,
) -> Vec<[C64; 4]> {
    let total = dims[0] * dims[1] * dims[2] * dims[3];
    let f01 = 2.0 * PI * (m01 as f64) / ((dims[0] * dims[1]) as f64);
    let f23 = 2.0 * PI * (m23 as f64) / ((dims[2] * dims[3]) as f64);
    let mut links = vec![[C64::ONE; 4]; total];
    for x0 in 0..dims[0] {
        for x1 in 0..dims[1] {
            for x2 in 0..dims[2] {
                for x3 in 0..dims[3] {
                    let idx = D4Torus::ambient_idx(dims, [x0, x1, x2, x3]);
                    let a0 = if x0 == dims[0] - 1 {
                        -f01 * (dims[0] as f64) * (x1 as f64)
                    } else {
                        0.0
                    };
                    let mut a1 = f01 * (x0 as f64);
                    let a2 = if x2 == dims[2] - 1 {
                        -f23 * (dims[2] as f64) * (x3 as f64)
                    } else {
                        0.0
                    };
                    let mut a3 = f23 * (x2 as f64);
                    // Optional smooth periodic perturbation for Luscher curvature / stability tests
                    if smooth_amp != 0.0 {
                        let th0 = 2.0 * PI * (x0 as f64) / (dims[0] as f64);
                        let th2 = 2.0 * PI * (x2 as f64) / (dims[2] as f64);
                        a3 += smooth_amp * th2.sin();
                        a1 += smooth_amp * 0.25 * th0.cos();
                    }
                    if delta_a_t != 0.0 {
                        let th0 = 2.0 * PI * (x0 as f64) / (dims[0] as f64);
                        a1 += delta_a_t * th0.sin();
                    }
                    links[idx] = [
                        C64::cis(charge * a0),
                        C64::cis(charge * a1),
                        C64::cis(charge * a2),
                        C64::cis(charge * a3),
                    ];
                }
            }
        }
    }
    links
}

/// Step along +-mu on ambient Z^4 U(1) links.
#[inline]
fn u1_step(torus: &D4Torus, links: &[[C64; 4]], x: [usize; 4], mu: usize, step: i32) -> C64 {
    if step > 0 {
        links[D4Torus::ambient_idx(torus.dims, x)][mu]
    } else {
        let prev = torus.shift(x, mu, -1);
        links[D4Torus::ambient_idx(torus.dims, prev)][mu].conj()
    }
}

/// Symmetrized polar-projected U(1) diagonal D_4 parallel transporter U(x, x + e).
/// Guarantees U(x + e, x) == U(x, x + e)^* identically.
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
    let (mu, sa) = (dirs[0], steps[0]);
    let (nu, sb) = (dirs[1], steps[1]);
    let x_a = torus.shift(x, mu, sa);
    let p1 = u1_step(torus, links, x, mu, sa).mul(u1_step(torus, links, x_a, nu, sb));
    let x_b = torus.shift(x, nu, sb);
    let p2 = u1_step(torus, links, x, nu, sb).mul(u1_step(torus, links, x_b, mu, sa));
    let sum = p1.add(p2);
    let n = sum.abs();
    assert!(n > 1e-12, "Degenerate diagonal link projection (flux >= pi)");
    sum.scale(1.0 / n)
}

/// Build 4D D_4 Hermitian Wilson-Dirac kernel H_W(U) = gamma_5 (D_W(U) - m0 I) for U(1).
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
    for s in 0..ns {
        for a in 0..4 {
            let idx = 4 * s + a;
            dw[idx * n + idx] = C64::new(diag_val, 0.0);
        }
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
                    let w_ab = if a == b {
                        g_dot_e.sub(C64::new(r_wilson, 0.0))
                    } else {
                        g_dot_e
                    };
                    let val = w_ab.mul(u).scale(1.0 / 12.0);
                    let row = 4 * sx + a;
                    let col = 4 * sy + b;
                    dw[row * n + col] = dw[row * n + col].add(val);
                }
            }
        }
    }
    // H_W = gamma_5 * (D_W - m0 I); gamma_5 is diag(+1, +1, -1, -1) on every site.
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

/// Ambient Z^4 SU(2) constant-flux background embedded along sigma_3, followed by a live
/// non-Abelian local SU(2) gauge transformation g(x) and optional smooth non-Abelian perturbation.
fn build_su2_topological_links(
    dims: [usize; 4],
    m01: i32,
    m23: i32,
    nonabelian_perturb: f64,
    gauge_seed: u64,
) -> Vec<[Quat; 4]> {
    let total = dims[0] * dims[1] * dims[2] * dims[3];
    let f01 = 2.0 * PI * (m01 as f64) / ((dims[0] * dims[1]) as f64);
    let f23 = 2.0 * PI * (m23 as f64) / ((dims[2] * dims[3]) as f64);
    let mut rng = SplitMix64::new(gauge_seed);
    let mut g_site = Vec::with_capacity(total);
    for _ in 0..total {
        g_site.push(Quat::sample_stream(&mut rng));
    }
    let mut links = vec![[Quat::ID; 4]; total];
    for x0 in 0..dims[0] {
        for x1 in 0..dims[1] {
            for x2 in 0..dims[2] {
                for x3 in 0..dims[3] {
                    let x = [x0, x1, x2, x3];
                    let idx = D4Torus::ambient_idx(dims, x);
                    let a0 = if x0 == dims[0] - 1 {
                        -f01 * (dims[0] as f64) * (x1 as f64)
                    } else {
                        0.0
                    };
                    let a1 = f01 * (x0 as f64);
                    let a2 = if x2 == dims[2] - 1 {
                        -f23 * (dims[2] as f64) * (x3 as f64)
                    } else {
                        0.0
                    };
                    let a3 = f23 * (x2 as f64);
                    let angles = [a0, a1, a2, a3];
                    for mu in 0..4 {
                        let base = Quat::from_exp([0.0, 0.0, angles[mu]]);
                        let pert = if nonabelian_perturb != 0.0 {
                            Quat::from_exp([
                                nonabelian_perturb * rng.next_normal(),
                                nonabelian_perturb * rng.next_normal(),
                                nonabelian_perturb * rng.next_normal(),
                            ])
                        } else {
                            Quat::ID
                        };
                        let mut y = x;
                        y[mu] = (x[mu] + 1) % dims[mu];
                        let y_idx = D4Torus::ambient_idx(dims, y);
                        // Non-Abelian gauge transformation: U'_mu(x) = g(x) (base * pert) g(x+mu)^dag
                        links[idx][mu] = g_site[idx].mul(base.mul(pert)).mul(g_site[y_idx].conj()).normalize();
                    }
                }
            }
        }
    }
    links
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
    let (mu, sa) = (dirs[0], steps[0]);
    let (nu, sb) = (dirs[1], steps[1]);
    let x_a = torus.shift(x, mu, sa);
    let p1 = su2_step(torus, links, x, mu, sa).mul(su2_step(torus, links, x_a, nu, sb));
    let x_b = torus.shift(x, nu, sb);
    let p2 = su2_step(torus, links, x, nu, sb).mul(su2_step(torus, links, x_b, mu, sa));
    p1.add(p2).normalize()
}

/// Build 4D D_4 Hermitian Wilson-Dirac kernel H_W(U) for SU(2) (`dim = 8 * ns`).
fn build_d4_hw_su2(
    torus: &D4Torus,
    links: &[[Quat; 4]],
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
) -> Vec<C64> {
    let ns = torus.sites.len();
    let n = 8 * ns;
    let roots = d4_roots();
    let mut dw = vec![C64::ZERO; n * n];
    let diag_val = 2.0 * r_wilson - m0;
    for s in 0..ns {
        for a in 0..4 {
            for c in 0..2 {
                let idx = 8 * s + 2 * a + c;
                dw[idx * n + idx] = C64::new(diag_val, 0.0);
            }
        }
    }
    for (sx, &x) in torus.sites.iter().enumerate() {
        for &e in &roots {
            let y = torus.shift_vec(x, e);
            let sy = torus.site_index(y);
            let u = su2_d4_link(torus, links, x, e).to_mat2();
            for a in 0..4 {
                for b in 0..4 {
                    let mut g_dot_e = C64::ZERO;
                    for mu in 0..4 {
                        if e[mu] != 0 {
                            g_dot_e = g_dot_e.add(gammas[mu][a][b].scale(e[mu] as f64));
                        }
                    }
                    let w_ab = if a == b {
                        g_dot_e.sub(C64::new(r_wilson, 0.0))
                    } else {
                        g_dot_e
                    };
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

#[derive(Clone, Debug)]
struct OverlapAuditRow {
    label: String,
    group: String,
    dims: [usize; 4],
    n_sites: usize,
    matrix_dim: usize,
    expected_q_top: i32,
    hw_hermiticity_err: f64,
    min_abs_hw_eig: f64,
    sign_sq_err: f64,
    g5_hermiticity_err: f64,
    gw_relation_err: f64,
    gamma_hat5_sq_err: f64,
    modified_chiral_err: f64,
    index_trace_val: f64,
    index_integer: i32,
    zero_mode_count: usize,
    zero_mode_n_plus: i32,
    zero_mode_n_minus: i32,
    zero_mode_chirality_max_err: f64,
    zero_mode_max_norm: f64,
    first_nonzero_sv: f64,
}

/// Evaluate exact Neuberger overlap operator D_ov = (1/a)(I + gamma_5 sgn(H_W)) and verify
/// every Ginsparg-Wilson, Luscher chirality, and Atiyah-Singer index identity.
fn evaluate_overlap_operator(
    label: &str,
    group: &str,
    dims: [usize; 4],
    n_sites: usize,
    n_color: usize,
    expected_q_top: i32,
    hw: &[C64],
    a_lat: f64,
) -> OverlapAuditRow {
    let n = 4 * n_color * n_sites;
    // Check H_W Hermiticity
    let mut hw_hermiticity_err = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let diff = hw[i * n + j].sub(hw[j * n + i].conj()).abs();
            hw_hermiticity_err = hw_hermiticity_err.max(diff);
        }
    }
    let (eigs, vecs) = hermitian_jacobi(hw, n);
    let min_abs_hw_eig = eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
    assert!(min_abs_hw_eig > 1e-6, "H_W has near-zero eigenvalue: {min_abs_hw_eig}");

    // Reconstruct S = sgn(H_W) = V diag(sgn(lambda_k)) V^dag
    let mut s_mat = vec![C64::ZERO; n * n];
    for k in 0..n {
        let sk = if eigs[k] >= 0.0 { 1.0 } else { -1.0 };
        let vk = &vecs[k * n..(k + 1) * n];
        for i in 0..n {
            let vi = vk[i].scale(sk);
            for j in 0..n {
                s_mat[i * n + j] = s_mat[i * n + j].add(vi.mul(vk[j].conj()));
            }
        }
    }
    let s_sq = cmat_mul(&s_mat, &s_mat, n);
    let mut sign_sq_err = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let target = if i == j { C64::ONE } else { C64::ZERO };
            sign_sq_err = sign_sq_err.max(s_sq[i * n + j].sub(target).abs());
        }
    }

    // Helper for diagonal gamma_5 sign at index i
    let g5_at = |idx: usize| -> f64 {
        let spin = (idx / n_color) % 4;
        if spin < 2 { 1.0 } else { -1.0 }
    };

    // D_ov = (1/a)(I + gamma_5 S), gamma_hat_5 = gamma_5 (I - a D_ov) = -S
    let mut d_ov = vec![C64::ZERO; n * n];
    let mut g_hat5 = vec![C64::ZERO; n * n];
    for i in 0..n {
        let gi = g5_at(i);
        for j in 0..n {
            let id = if i == j { C64::ONE } else { C64::ZERO };
            let dij = id.add(s_mat[i * n + j].scale(gi)).scale(1.0 / a_lat);
            d_ov[i * n + j] = dij;
            let gh_ij = id.sub(dij.scale(a_lat)).scale(gi);
            g_hat5[i * n + j] = gh_ij;
        }
    }

    // 1. Exact gamma_5-Hermiticity: D_ov^dag = gamma_5 D_ov gamma_5
    let mut g5_hermiticity_err = 0.0_f64;
    for i in 0..n {
        let gi = g5_at(i);
        for j in 0..n {
            let gj = g5_at(j);
            let lhs = d_ov[j * n + i].conj();
            let rhs = d_ov[i * n + j].scale(gi * gj);
            g5_hermiticity_err = g5_hermiticity_err.max(lhs.sub(rhs).abs());
        }
    }

    // 2. Exact Ginsparg-Wilson relation: gamma_5 D_ov + D_ov gamma_5 = a D_ov gamma_5 D_ov
    let mut g5_dov = vec![C64::ZERO; n * n];
    for i in 0..n {
        let gi = g5_at(i);
        for j in 0..n {
            g5_dov[i * n + j] = d_ov[i * n + j].scale(gi);
        }
    }
    let rhs_gw = cmat_mul(&d_ov, &g5_dov, n);
    let mut gw_relation_err = 0.0_f64;
    for i in 0..n {
        let gi = g5_at(i);
        for j in 0..n {
            let gj = g5_at(j);
            let lhs = d_ov[i * n + j].scale(gi + gj);
            let rhs = rhs_gw[i * n + j].scale(a_lat);
            gw_relation_err = gw_relation_err.max(lhs.sub(rhs).abs());
        }
    }

    // 3. Exact gamma_hat_5^2 = I and D_ov gamma_hat_5 + gamma_5 D_ov = 0
    let gh_sq = cmat_mul(&g_hat5, &g_hat5, n);
    let mut gamma_hat5_sq_err = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let target = if i == j { C64::ONE } else { C64::ZERO };
            gamma_hat5_sq_err = gamma_hat5_sq_err.max(gh_sq[i * n + j].sub(target).abs());
        }
    }
    let dov_gh = cmat_mul(&d_ov, &g_hat5, n);
    let mut modified_chiral_err = 0.0_f64;
    for i in 0..n {
        let gi = g5_at(i);
        for j in 0..n {
            let sum = dov_gh[i * n + j].add(d_ov[i * n + j].scale(gi));
            modified_chiral_err = modified_chiral_err.max(sum.abs());
        }
    }

    // 4. Exact Luscher Atiyah-Singer index:
    //    ind(D_ov) = n_+ - n_- = Tr(P_hat_+ - P_+) = (1/2) Tr(gamma_hat_5 - gamma_5) = (1/2) Tr(gamma_hat_5)
    let mut tr_gh_minus_g5 = 0.0_f64;
    for i in 0..n {
        tr_gh_minus_g5 += g_hat5[i * n + i].re - g5_at(i);
    }
    let index_trace_val = 0.5 * tr_gh_minus_g5;
    let index_integer = index_trace_val.round() as i32;

    // Direct zero-mode chiral count via D_ov^dag D_ov kernel V_0 and exact diagonalization of
    // the Hermitian projected chirality matrix V_0^dag gamma_5 V_0. Because [D_ov^dag D_ov, gamma_5] = 0,
    // gamma_5 preserves ker(D_ov^dag D_ov), so every eigenvalue is +-1 even for degenerate kernels.
    let dov_dag = cmat_dag(&d_ov, n);
    let h_sq = cmat_mul(&dov_dag, &d_ov, n);
    let (sq_eigs, sq_vecs) = hermitian_jacobi(&h_sq, n);
    let mut zero_mode_cols: Vec<usize> = Vec::new();
    let mut zero_mode_max_norm = 0.0_f64;
    let mut first_nonzero_sv = f64::INFINITY;
    for k in 0..n {
        let sv = sq_eigs[k].max(0.0).sqrt();
        if sv < 1e-7 {
            zero_mode_max_norm = zero_mode_max_norm.max(sv);
            zero_mode_cols.push(k);
        } else if sv < first_nonzero_sv {
            first_nonzero_sv = sv;
        }
    }
    let zero_mode_count = zero_mode_cols.len();
    let mut n_plus = 0_i32;
    let mut n_minus = 0_i32;
    let mut zero_mode_chirality_max_err = 0.0_f64;
    if zero_mode_count > 0 {
        let m0 = zero_mode_count;
        let mut g5_sub = vec![C64::ZERO; m0 * m0];
        for a in 0..m0 {
            let va = &sq_vecs[zero_mode_cols[a] * n..(zero_mode_cols[a] + 1) * n];
            for b in a..m0 {
                let vb = &sq_vecs[zero_mode_cols[b] * n..(zero_mode_cols[b] + 1) * n];
                let mut sum = C64::ZERO;
                for i in 0..n {
                    sum = sum.add(va[i].conj().mul(vb[i]).scale(g5_at(i)));
                }
                if a == b {
                    g5_sub[a * m0 + a] = C64::new(sum.re, 0.0);
                } else {
                    g5_sub[a * m0 + b] = sum;
                    g5_sub[b * m0 + a] = sum.conj();
                }
            }
        }
        let (chir_eigs, _) = hermitian_jacobi(&g5_sub, m0);
        for &ce in &chir_eigs {
            let err = (ce - 1.0).abs().min((ce + 1.0).abs());
            zero_mode_chirality_max_err = zero_mode_chirality_max_err.max(err);
            assert!(
                err < 1e-10,
                "{}: zero-mode chirality eigenvalue {} deviates from +-1 by {:.3e}",
                label,
                ce,
                err
            );
            if ce > 0.0 {
                n_plus += 1;
            } else {
                n_minus += 1;
            }
        }
    }
    assert_eq!(
        (n_plus + n_minus) as usize,
        zero_mode_count,
        "{}: zero-mode chirality count mismatch ({} + {} != {})",
        label,
        n_plus,
        n_minus,
        zero_mode_count
    );

    OverlapAuditRow {
        label: label.to_string(),
        group: group.to_string(),
        dims,
        n_sites,
        matrix_dim: n,
        expected_q_top,
        hw_hermiticity_err,
        min_abs_hw_eig,
        sign_sq_err,
        g5_hermiticity_err,
        gw_relation_err,
        gamma_hat5_sq_err,
        modified_chiral_err,
        index_trace_val,
        index_integer,
        zero_mode_count,
        zero_mode_n_plus: n_plus,
        zero_mode_n_minus: n_minus,
        zero_mode_chirality_max_err,
        zero_mode_max_norm,
        first_nonzero_sv,
    }
}

// =================================================================================================
// 3. PART 2: LIVE LUSCHER CHIRAL FERMION MEASURE BERRY CURVATURE & ANOMALY CANCELLATION
// =================================================================================================

/// Exact Daleckii-Krein spectral perturbation of P_hat_+(U) = (1/2)(I - sgn(H_W(U))).
/// Given `hw = V diag(eigs) V^dag` and Hermitian perturbation `d_hw`, returns `(p_plus, d_p_plus)`.
fn overlap_projector_and_deriv(
    eigs: &[f64],
    vecs: &[C64],
    d_hw: &[C64],
    n: usize,
    chirality: i32,
) -> (Vec<C64>, Vec<C64>) {
    // P_hat_+(chi = +1) = (1/2)(I - sgn(H_W)), so eigenvalues are 1 for eig < 0 and 0 for eig > 0.
    // P_hat_-(chi = -1) = (1/2)(I + sgn(H_W)) = I - P_hat_+.
    let mut p = vec![C64::ZERO; n * n];
    for k in 0..n {
        let keep = if chirality > 0 { eigs[k] < 0.0 } else { eigs[k] > 0.0 };
        if !keep {
            continue;
        }
        let vk = &vecs[k * n..(k + 1) * n];
        for i in 0..n {
            for j in 0..n {
                p[i * n + j] = p[i * n + j].add(vk[i].mul(vk[j].conj()));
            }
        }
    }

    // Transform d_hw into eigenbasis: M_{jk} = v_j^dag d_hw v_k
    let mut tmp = vec![C64::ZERO; n * n]; // tmp[i * n + k] = (d_hw * v_k)_i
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

    // Transform back: dP = V dm_eig V^dag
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

/// Exact Luscher Berry curvature F_{st} = i Tr(P [d_s P, d_t P]) (returns (re, im)).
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
    // i * tr = (-tr.im, tr.re)
    (-tr.im, tr.re)
}

/// Compute gauge-variation derivative d_s P = i * q * [alpha_diag, P] for site-diagonal alpha.
fn gauge_orbit_deriv_p(p: &[C64], alpha_diag: &[f64], charge: f64, n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            let diff = charge * (alpha_diag[i] - alpha_diag[j]);
            if diff != 0.0 {
                // i * diff * P_{ij}
                let pij = p[i * n + j];
                out[i * n + j] = C64::new(-diff * pij.im, diff * pij.re);
            }
        }
    }
    out
}

/// Extract orthonormal basis columns `V` (`n x k`) for the range of projector `P_hat_+` (`eigs < 0`
/// for `chi = +1`, `eigs > 0` for `chi = -1`), and compute closed-plaquette Bargmann phase
/// `Phi_sq = arg det(V00^dag V10 V10^dag V11 V11^dag V01 V01^dag V00)`.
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

/// 2D Wilson-Dirac kernel `H_W(U) = sigma_3 (D_W(U) - m0 I)` on an `L x L` periodic 2D torus
/// for live 2D Luscher Berry curvature (`3-4-5-0` chiral gauge model).
fn build_2d_hw_u1(
    l: usize,
    charge: f64,
    s_gauge: f64,
    t_phys: f64,
    r_wilson: f64,
    m0: f64,
) -> (Vec<C64>, Vec<C64>, Vec<f64>) {
    // 2D Euclidean gammas: gamma_0 = sigma_1, gamma_1 = sigma_2, gamma_5 = sigma_3 = diag(+1, -1)
    let ns = l * l;
    let n = 2 * ns;
    let mut alpha_diag = vec![0.0; n];
    for x0 in 0..l {
        let th0 = 2.0 * PI * (x0 as f64) / (l as f64);
        let a_val = th0.cos();
        for x1 in 0..l {
            let s = x0 * l + x1;
            alpha_diag[2 * s] = a_val;
            alpha_diag[2 * s + 1] = a_val;
        }
    }

    let build_for_t = |t_val: f64| -> Vec<C64> {
        let mut dw = vec![C64::ZERO; n * n];
        let diag = 2.0 * r_wilson - m0;
        for i in 0..n {
            dw[i * n + i] = C64::new(diag, 0.0);
        }
        // sigma_1 = [[0, 1], [1, 0]], sigma_2 = [[0, -i], [i, 0]]
        let g0 = [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]];
        let g1 = [[C64::ZERO, C64::I.neg()], [C64::I, C64::ZERO]];
        for x0 in 0..l {
            let th0 = 2.0 * PI * (x0 as f64) / (l as f64);
            for x1 in 0..l {
                let s = x0 * l + x1;
                let a_x = th0.cos();
                let x0_p = (x0 + 1) % l;
                let x1_p = (x1 + 1) % l;
                let s_p0 = x0_p * l + x1;
                let s_p1 = x0 * l + x1_p;
                let a_p0 = (2.0 * PI * (x0_p as f64) / (l as f64)).cos();
                // Link along dir 0: pure gauge shift exp(i q s (alpha(x) - alpha(x+0)))
                let u0 = C64::cis(charge * s_gauge * (a_x - a_p0));
                // Link along dir 1: physical perturbation A_1(x) = t * sin(2 pi x0 / L)
                // Gauge shift alpha(x) - alpha(x+1) = 0 since alpha depends only on x0
                let u1 = C64::cis(charge * t_val * th0.sin());

                for a in 0..2 {
                    for b in 0..2 {
                        let id = if a == b { C64::ONE } else { C64::ZERO };
                        // Forward +0: 0.5 * (g0 - r I) * u0
                        let m_p0 = g0[a][b].sub(id.scale(r_wilson)).scale(0.5).mul(u0);
                        // Backward -0 at s_p0 -> s: 0.5 * (-g0 - r I) * u0^*
                        let m_m0 = g0[a][b].neg().sub(id.scale(r_wilson)).scale(0.5).mul(u0.conj());
                        dw[(2 * s + a) * n + (2 * s_p0 + b)] =
                            dw[(2 * s + a) * n + (2 * s_p0 + b)].add(m_p0);
                        dw[(2 * s_p0 + a) * n + (2 * s + b)] =
                            dw[(2 * s_p0 + a) * n + (2 * s + b)].add(m_m0);

                        // Forward +1: 0.5 * (g1 - r I) * u1
                        let m_p1 = g1[a][b].sub(id.scale(r_wilson)).scale(0.5).mul(u1);
                        let m_m1 = g1[a][b].neg().sub(id.scale(r_wilson)).scale(0.5).mul(u1.conj());
                        dw[(2 * s + a) * n + (2 * s_p1 + b)] =
                            dw[(2 * s + a) * n + (2 * s_p1 + b)].add(m_p1);
                        dw[(2 * s_p1 + a) * n + (2 * s + b)] =
                            dw[(2 * s_p1 + a) * n + (2 * s + b)].add(m_m1);
                    }
                }
            }
        }
        // H_W = sigma_3 * D_W
        let mut hw = vec![C64::ZERO; n * n];
        for s in 0..ns {
            for a in 0..2 {
                let sg = if a == 0 { 1.0 } else { -1.0 };
                let row = 2 * s + a;
                for col in 0..n {
                    hw[row * n + col] = dw[row * n + col].scale(sg);
                }
            }
        }
        hw
    };

    let hw = build_for_t(t_phys);
    // Exact analytic derivative dH_W / dt at t = t_phys:
    // d(u1)/dt = i * charge * sin(th0) * u1
    let mut d_hw_dt = vec![C64::ZERO; n * n];
    let g1 = [[C64::ZERO, C64::I.neg()], [C64::I, C64::ZERO]];
    for x0 in 0..l {
        let th0 = 2.0 * PI * (x0 as f64) / (l as f64);
        let sin0 = th0.sin();
        for x1 in 0..l {
            let s = x0 * l + x1;
            let s_p1 = x0 * l + ((x1 + 1) % l);
            let u1 = C64::cis(charge * t_phys * sin0);
            let du1 = C64::I.mul(u1).scale(charge * sin0);
            let du1_conj = du1.conj();
            for a in 0..2 {
                let sg = if a == 0 { 1.0 } else { -1.0 };
                for b in 0..2 {
                    let id = if a == b { C64::ONE } else { C64::ZERO };
                    let mp = g1[a][b].sub(id.scale(r_wilson)).scale(0.5 * sg).mul(du1);
                    let mm = g1[a][b].neg().sub(id.scale(r_wilson)).scale(0.5 * sg).mul(du1_conj);
                    d_hw_dt[(2 * s + a) * n + (2 * s_p1 + b)] =
                        d_hw_dt[(2 * s + a) * n + (2 * s_p1 + b)].add(mp);
                    d_hw_dt[(2 * s_p1 + a) * n + (2 * s + b)] =
                        d_hw_dt[(2 * s_p1 + a) * n + (2 * s + b)].add(mm);
                }
            }
        }
    }
    (hw, d_hw_dt, alpha_diag)
}

#[derive(Clone, Debug)]
struct LuscherSetResult {
    label: String,
    dimension: usize,
    charges_summary: String,
    expected_anomaly_free: bool,
    algebraic_anomaly_sum: i64,
    berry_curvature_re: f64,
    berry_curvature_im: f64,
    anomaly_cocycle_re: f64,
    bargmann_plaquette_curv: f64,
    bargmann_rel_err: f64,
}

/// Evaluate exact 2D Luscher Berry curvature for a set of `(chirality, charge)` Weyl fermions.
fn evaluate_2d_luscher_set(
    label: &str,
    charges_summary: &str,
    expected_anomaly_free: bool,
    species: &[(i32, i32)],
    l: usize,
) -> LuscherSetResult {
    let n = 2 * l * l;
    let r_w = 1.0;
    let m0 = 1.0;
    // At U = I (s=0, t=0), H_W is independent of q; we compute it once per distinct species
    // using live projector & derivative for each species!
    let mut total_re = 0.0_f64;
    let mut total_im = 0.0_f64;
    let mut total_barg = 0.0_f64;
    let delta = 1e-3;
    let mut alg_sum = 0_i64;

    for &(chi, q_int) in species {
        alg_sum += (chi as i64) * (q_int as i64) * (q_int as i64);
        if q_int == 0 {
            continue;
        }
        let q = q_int as f64;
        let (hw, d_hw_dt, alpha_diag) = build_2d_hw_u1(l, q, 0.0, 0.0, r_w, m0);
        let (eigs, vecs) = hermitian_jacobi(&hw, n);
        let (p, dt_p) = overlap_projector_and_deriv(&eigs, &vecs, &d_hw_dt, n, chi);
        let ds_p = gauge_orbit_deriv_p(&p, &alpha_diag, q, n);
        let (f_re, f_im) = luscher_berry_curvature(&p, &ds_p, &dt_p, n);
        total_re += f_re;
        total_im += f_im;

        // Closed-plaquette Bargmann phase around [0, delta] x [0, delta]
        let (hw10, _, _) = build_2d_hw_u1(l, q, delta, 0.0, r_w, m0);
        let (hw11, _, _) = build_2d_hw_u1(l, q, delta, delta, r_w, m0);
        let (hw01, _, _) = build_2d_hw_u1(l, q, 0.0, delta, r_w, m0);
        let (e10, v10_full) = hermitian_jacobi(&hw10, n);
        let (e11, v11_full) = hermitian_jacobi(&hw11, n);
        let (e01, v01_full) = hermitian_jacobi(&hw01, n);
        let (b00, k0) = extract_chiral_basis(&eigs, &vecs, n, chi);
        let (b10, k1) = extract_chiral_basis(&e10, &v10_full, n, chi);
        let (b11, k2) = extract_chiral_basis(&e11, &v11_full, n, chi);
        let (b01, k3) = extract_chiral_basis(&e01, &v01_full, n, chi);
        assert!(k0 == k1 && k1 == k2 && k2 == k3);
        let phi_sq = bargmann_plaquette_phase(&b00, &b10, &b11, &b01, n, k0);
        total_barg += -phi_sq / (delta * delta);
    }

    let bargmann_rel_err = if total_re.abs() > 1e-9 {
        (total_barg - total_re).abs() / total_re.abs()
    } else {
        (total_barg - total_re).abs()
    };

    LuscherSetResult {
        label: label.to_string(),
        dimension: 2,
        charges_summary: charges_summary.to_string(),
        expected_anomaly_free,
        algebraic_anomaly_sum: alg_sum,
        berry_curvature_re: total_re,
        berry_curvature_im: total_im,
        anomaly_cocycle_re: total_re,
        bargmann_plaquette_curv: total_barg,
        bargmann_rel_err,
    }
}

/// Evaluate live 4D D_4 Luscher Berry curvature F_{st}(q; eps) for one Weyl fermion of
/// chirality `chi` and U(1) charge `q` on a 4D D_4 torus with background flux amplitude `eps`
/// in the (2, 3) plane: A_3(x) = eps * sin(2 pi x2 / L2), physical variation dA_1(x) = sin(2 pi x0 / L0),
/// and gauge orbit alpha(x) = cos(2 pi x0 / L0).
fn eval_4d_d4_berry_single(
    torus: &D4Torus,
    gammas: &[[[C64; 4]; 4]; 5],
    chi: i32,
    q: f64,
    eps_bg: f64,
    compute_bargmann_delta: Option<f64>,
) -> (f64, f64, Option<f64>) {
    let ns = torus.sites.len();
    let n = 4 * ns;
    let r_w = 1.0;
    let m0 = 1.0;
    let mut alpha_diag = vec![0.0; n];
    for (sx, &x) in torus.sites.iter().enumerate() {
        let a_val = (2.0 * PI * (x[0] as f64) / (torus.dims[0] as f64)).cos()
            * (2.0 * PI * (x[2] as f64) / (torus.dims[2] as f64)).cos();
        for a in 0..4 {
            alpha_diag[4 * sx + a] = a_val;
        }
    }

    // Build background links with A_3 = eps_bg * sin(2 pi x2 / L2), physical variation dA_1 = t * sin(2 pi x0 / L0),
    // and gauge orbit g(x) = exp(i q s alpha(x)) with alpha(x) = cos(2 pi x0 / L0) * cos(2 pi x2 / L2)
    // so int alpha d(dA_1) ^ d(A_3) = (1/4) k_0 k_2 eps_bg Vol != 0.
    let build_hw_st = |s_val: f64, t_val: f64| -> Vec<C64> {
        let total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3];
        let mut links = vec![[C64::ONE; 4]; total];
        for x0 in 0..torus.dims[0] {
            let th0 = 2.0 * PI * (x0 as f64) / (torus.dims[0] as f64);
            let c0 = th0.cos();
            let x0_p = (x0 + 1) % torus.dims[0];
            let c0p = (2.0 * PI * (x0_p as f64) / (torus.dims[0] as f64)).cos();
            let sin0 = th0.sin();
            for x1 in 0..torus.dims[1] {
                for x2 in 0..torus.dims[2] {
                    let th2 = 2.0 * PI * (x2 as f64) / (torus.dims[2] as f64);
                    let c2 = th2.cos();
                    let x2_p = (x2 + 1) % torus.dims[2];
                    let c2p = (2.0 * PI * (x2_p as f64) / (torus.dims[2] as f64)).cos();
                    let sin2 = th2.sin();
                    let a_x = c0 * c2;
                    let a_x0p = c0p * c2;
                    let a_x2p = c0 * c2p;
                    for x3 in 0..torus.dims[3] {
                        let idx = D4Torus::ambient_idx(torus.dims, [x0, x1, x2, x3]);
                        let u0 = C64::cis(q * s_val * (a_x - a_x0p));
                        let u1 = C64::cis(q * t_val * sin0);
                        let u2 = C64::cis(q * s_val * (a_x - a_x2p));
                        let u3 = C64::cis(q * eps_bg * sin2);
                        links[idx] = [u0, u1, u2, u3];
                    }
                }
            }
        }
        build_d4_hw_u1(torus, &links, r_w, m0, gammas)
    };

    let hw = build_hw_st(0.0, 0.0);
    // 4th-order central derivative dH_W / dt at t = 0 with uniform physical phase step q * h_t = 1e-3
    // (truncation O((1e-3)^4) = 1e-12 -> < 1e-14 after normalization, zero round-off loss).
    let h_t = 1e-3 / q.abs().max(1.0);
    let hw_tp1 = build_hw_st(0.0, h_t);
    let hw_tm1 = build_hw_st(0.0, -h_t);
    let hw_tp2 = build_hw_st(0.0, 0.5 * h_t);
    let hw_tm2 = build_hw_st(0.0, -0.5 * h_t);
    let mut d_hw_dt = vec![C64::ZERO; n * n];
    for i in 0..(n * n) {
        let d1 = hw_tp1[i].sub(hw_tm1[i]).scale(0.5 / h_t);
        let d2 = hw_tp2[i].sub(hw_tm2[i]).scale(1.0 / h_t);
        d_hw_dt[i] = d2.scale(4.0 / 3.0).sub(d1.scale(1.0 / 3.0));
    }

    let (eigs, vecs) = hermitian_jacobi(&hw, n);
    let (p, dt_p) = overlap_projector_and_deriv(&eigs, &vecs, &d_hw_dt, n, chi);
    let ds_p = gauge_orbit_deriv_p(&p, &alpha_diag, q, n);
    let (f_re, f_im) = luscher_berry_curvature(&p, &ds_p, &dt_p, n);

    let barg = compute_bargmann_delta.map(|delta| {
        let hw10 = build_hw_st(delta, 0.0);
        let hw11 = build_hw_st(delta, delta);
        let hw01 = build_hw_st(0.0, delta);
        let (e10, v10) = hermitian_jacobi(&hw10, n);
        let (e11, v11) = hermitian_jacobi(&hw11, n);
        let (e01, v01) = hermitian_jacobi(&hw01, n);
        let (b00, k0) = extract_chiral_basis(&eigs, &vecs, n, chi);
        let (b10, k1) = extract_chiral_basis(&e10, &v10, n, chi);
        let (b11, k2) = extract_chiral_basis(&e11, &v11, n, chi);
        let (b01, k3) = extract_chiral_basis(&e01, &v01, n, chi);
        assert!(k0 == k1 && k1 == k2 && k2 == k3);
        let phi_sq = bargmann_plaquette_phase(&b00, &b10, &b11, &b01, n, k0);
        -phi_sq / (delta * delta)
    });

    (f_re, f_im, barg)
}

/// Evaluate live 4D D_4 Luscher Berry curvature & exact O(eps) anomaly cocycle dF_{st}/deps|_{eps=0}
/// for a multi-species 4D Weyl representation `(chirality, q_num, q_den, multiplicity)` where `q = q_num / q_den`.
fn evaluate_4d_luscher_set(
    label: &str,
    charges_summary: &str,
    expected_anomaly_free: bool,
    species: &[(i32, i32, i32, i32)], // (chirality, q_num, q_den, multiplicity)
    torus: &D4Torus,
    gammas: &[[[C64; 4]; 4]; 5],
    eps_finite: f64,
    cache_finite: &mut BTreeMap<(i32, i32, i32), (f64, f64, f64)>,
    cache_cocycle: &mut BTreeMap<(i32, i32, i32), f64>,
) -> LuscherSetResult {
    let mut alg_sum = 0_i64;
    let mut tot_re = 0.0_f64;
    let mut tot_im = 0.0_f64;
    let mut tot_cocycle = 0.0_f64;
    let mut tot_barg = 0.0_f64;

    // 6th-order Richardson derivative at uniform physical link-phase steps theta = q * eps in {0.04, 0.02, 0.01}
    // so every charge q probes the exact same smooth gauge phase with O(theta^6) < 1e-14 truncation.
    let theta0 = 0.04_f64;
    for &(chi, q_num, q_den, mult) in species {
        let q64 = q_num as i64;
        alg_sum += (mult as i64) * (chi as i64) * q64 * q64 * q64;
        if q_num == 0 {
            continue;
        }
        let qf = (q_num as f64) / (q_den as f64);
        let key = (chi, q_num, q_den);
        let (f_re, f_im, barg) = *cache_finite.entry(key).or_insert_with(|| {
            let (re, im, bg) =
                eval_4d_d4_berry_single(torus, gammas, chi, qf, eps_finite, Some(1e-3));
            (re, im, bg.unwrap())
        });
        let cocycle = *cache_cocycle.entry(key).or_insert_with(|| {
            let h1 = theta0 / qf.abs();
            let h2 = 0.5 * h1;
            let h3 = 0.25 * h1;
            let (fp1, _, _) = eval_4d_d4_berry_single(torus, gammas, chi, qf, h1, None);
            let (fm1, _, _) = eval_4d_d4_berry_single(torus, gammas, chi, qf, -h1, None);
            let (fp2, _, _) = eval_4d_d4_berry_single(torus, gammas, chi, qf, h2, None);
            let (fm2, _, _) = eval_4d_d4_berry_single(torus, gammas, chi, qf, -h2, None);
            let (fp3, _, _) = eval_4d_d4_berry_single(torus, gammas, chi, qf, h3, None);
            let (fm3, _, _) = eval_4d_d4_berry_single(torus, gammas, chi, qf, -h3, None);
            let d1 = (fp1 - fm1) / (2.0 * h1);
            let d2 = (fp2 - fm2) / (2.0 * h2);
            let d3 = (fp3 - fm3) / (2.0 * h3);
            let r12 = (4.0 * d2 - d1) / 3.0;
            let r23 = (4.0 * d3 - d2) / 3.0;
            (16.0 * r23 - r12) / 15.0
        });
        let m = mult as f64;
        tot_re += m * f_re;
        tot_im += m * f_im;
        tot_barg += m * barg;
        tot_cocycle += m * cocycle;
    }

    let bargmann_rel_err = if tot_re.abs() > 1e-9 {
        (tot_barg - tot_re).abs() / tot_re.abs()
    } else {
        (tot_barg - tot_re).abs()
    };

    LuscherSetResult {
        label: label.to_string(),
        dimension: 4,
        charges_summary: charges_summary.to_string(),
        expected_anomaly_free,
        algebraic_anomaly_sum: alg_sum,
        berry_curvature_re: tot_re,
        berry_curvature_im: tot_im,
        anomaly_cocycle_re: tot_cocycle,
        bargmann_plaquette_curv: tot_barg,
        bargmann_rel_err,
    }
}

// =================================================================================================
// 4. PART 3: SIMULTANEOUSLY DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED CHIRAL SMG HMC ENGINE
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
struct SmgLattice {
    dims: [usize; 3],
    ndim: usize,
    vol: usize,
    n_half: usize,
}

impl SmgLattice {
    fn new_2d(l: usize) -> Self {
        Self { dims: [l, l, 1], ndim: 2, vol: l * l, n_half: (l * l) / 2 }
    }
    fn new_3d(lx: usize, ly: usize, lt: usize) -> Self {
        let v = lx * ly * lt;
        Self { dims: [lx, ly, lt], ndim: 3, vol: v, n_half: v / 2 }
    }
    #[inline]
    fn coords(&self, site: usize) -> [usize; 3] {
        if self.ndim == 2 {
            [site % self.dims[0], site / self.dims[0], 0]
        } else {
            let x = site % self.dims[0];
            let rem = site / self.dims[0];
            let y = rem % self.dims[1];
            let t = rem / self.dims[1];
            [x, y, t]
        }
    }
    #[inline]
    fn site_of(&self, c: [usize; 3]) -> usize {
        if self.ndim == 2 {
            c[1] * self.dims[0] + c[0]
        } else {
            (c[2] * self.dims[1] + c[1]) * self.dims[0] + c[0]
        }
    }
    #[inline]
    fn time_dir(&self) -> usize {
        self.ndim - 1
    }
    #[inline]
    fn time_len(&self) -> usize {
        self.dims[self.time_dir()]
    }
    #[inline]
    fn parity(&self, site: usize) -> usize {
        let c = self.coords(site);
        (c[0] + c[1] + c[2]) & 1
    }
    #[inline]
    fn eps(&self, site: usize) -> f64 {
        if self.parity(site) == 0 { 1.0 } else { -1.0 }
    }
    #[inline]
    fn fwd(&self, site: usize, mu: usize) -> (usize, f64) {
        let mut c = self.coords(site);
        let bc = if mu == self.time_dir() && c[mu] + 1 == self.dims[mu] { -1.0 } else { 1.0 };
        c[mu] = (c[mu] + 1) % self.dims[mu];
        (self.site_of(c), bc)
    }
    #[inline]
    fn bwd(&self, site: usize, mu: usize) -> (usize, f64) {
        let mut c = self.coords(site);
        let bc = if mu == self.time_dir() && c[mu] == 0 { -1.0 } else { 1.0 };
        c[mu] = (c[mu] + self.dims[mu] - 1) % self.dims[mu];
        (self.site_of(c), bc)
    }
    #[inline]
    fn eta(&self, site: usize, mu: usize) -> f64 {
        let c = self.coords(site);
        let sum = match mu {
            0 => 0,
            1 => c[0],
            2 => c[0] + c[1],
            _ => unreachable!(),
        };
        if (sum & 1) == 0 { 1.0 } else { -1.0 }
    }
    #[inline]
    fn link_idx(&self, site: usize, mu: usize) -> usize {
        site * self.ndim + mu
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
    fn random(lat: &SmgLattice, rng: &mut SplitMix64) -> Self {
        let mut links = Vec::with_capacity(lat.vol * lat.ndim);
        for _ in 0..(lat.vol * lat.ndim) {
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
    dynamical: bool,
}

#[inline]
fn dot8(a: &[f64; 8], b: &[f64; 8]) -> f64 {
    let mut s = 0.0;
    for i in 0..8 {
        s += a[i] * b[i];
    }
    s
}

/// Gauge action `S_g = -beta_g * sum_plaq (1/2) Re Tr U_plaq` and average plaquette.
fn gauge_action_and_plaq(lat: &SmgLattice, cfg: &SmgFieldConfig, beta_g: f64) -> (f64, f64) {
    let mut sum_p = 0.0;
    let mut count = 0_usize;
    for x in 0..lat.vol {
        for mu in 0..lat.ndim {
            for nu in (mu + 1)..lat.ndim {
                let (x_mu, _) = lat.fwd(x, mu);
                let (x_nu, _) = lat.fwd(x, nu);
                let u1 = cfg.links[lat.link_idx(x, mu)];
                let u2 = cfg.links[lat.link_idx(x_mu, nu)];
                let u3 = cfg.links[lat.link_idx(x_nu, mu)].conj();
                let u4 = cfg.links[lat.link_idx(x, nu)].conj();
                let p = u1.mul(u2).mul(u3).mul(u4);
                sum_p += p.a0;
                count += 1;
            }
        }
    }
    (-beta_g * sum_p, sum_p / (count as f64))
}

fn gauge_staple_sum(lat: &SmgLattice, cfg: &SmgFieldConfig, x: usize, mu: usize) -> Quat {
    let (x_mu, _) = lat.fwd(x, mu);
    let mut st = Quat { a0: 0.0, a1: 0.0, a2: 0.0, a3: 0.0 };
    for nu in 0..lat.ndim {
        if nu == mu {
            continue;
        }
        let (x_nu, _) = lat.fwd(x, nu);
        let fwd_st = cfg.links[lat.link_idx(x_mu, nu)]
            .mul(cfg.links[lat.link_idx(x_nu, mu)].conj())
            .mul(cfg.links[lat.link_idx(x, nu)].conj());
        st = st.add(fwd_st);

        let (x_mnu, _) = lat.bwd(x, nu);
        let (x_mu_mnu, _) = lat.bwd(x_mu, nu);
        let bwd_st = cfg.links[lat.link_idx(x_mu_mnu, nu)].conj()
            .mul(cfg.links[lat.link_idx(x_mnu, mu)].conj())
            .mul(cfg.links[lat.link_idx(x_mnu, nu)]);
        st = st.add(bwd_st);
    }
    st
}

fn rotor_action_and_nn(lat: &SmgLattice, cfg: &SmgFieldConfig, kappa: f64, h_pin: f64) -> (f64, f64) {
    let mut nn_sum = 0.0;
    let mut count = 0_usize;
    let mut pin_sum = 0.0;
    for x in 0..lat.vol {
        pin_sum += cfg.rotors[x][1];
        for mu in 0..lat.ndim {
            let (y, _) = lat.fwd(x, mu);
            nn_sum += dot8(&cfg.rotors[x], &cfg.rotors[y]);
            count += 1;
        }
    }
    (-kappa * nn_sum - h_pin * pin_sum, nn_sum / (count as f64))
}

/// Even-odd Schur evaluation of exact `log det M`, phase, and full block inverse `M^{-1}` blocks.
/// When `g_eff == 0` (free/massless `g_smg == 0, m_break == 0`), uses direct dense `M` (`16 V x 16 V`
/// with tiny `0` Yukawa handled cleanly via exact dense LU!).
struct FermionEval {
    log_abs_det: f64,
    phase: f64,
    /// Full inverse `M^{-1}` indexed as `G[(site_y * 16 + c_y * 8 + f_y) * dim + (site_x * 16 + c_x * 8 + f_x)]`
    inv_full: Vec<C64>,
    dim: usize,
}

fn build_dense_smg_matrix(
    lat: &SmgLattice,
    cfg: &SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> Vec<C64> {
    let dim = 16 * lat.vol;
    let mut m = vec![C64::ZERO; dim * dim];
    for x in 0..lat.vol {
        let y_blk = build_site_yukawa(&cfg.rotors[x], lat.eps(x), p.g_smg, p.m_break, gammas);
        for c in 0..2 {
            for f1 in 0..8 {
                for f2 in 0..8 {
                    let v = y_blk[f1][f2];
                    if v != 0.0 {
                        let r = x * 16 + c * 8 + f1;
                        let col = x * 16 + c * 8 + f2;
                        m[r * dim + col] = C64::new(v, 0.0);
                    }
                }
            }
        }
        for mu in 0..lat.ndim {
            let eta = lat.eta(x, mu);
            let (y, bc) = lat.fwd(x, mu);
            let coef = 0.5 * eta * bc;
            let u = cfg.links[lat.link_idx(x, mu)].to_mat2();
            let u_dag = cfg.links[lat.link_idx(x, mu)].conj().to_mat2();
            for ca in 0..2 {
                for cb in 0..2 {
                    let fwd_val = u[ca][cb].scale(coef);
                    let bwd_val = u_dag[ca][cb].scale(-coef);
                    for f in 0..8 {
                        let rx = x * 16 + ca * 8 + f;
                        let cy = y * 16 + cb * 8 + f;
                        m[rx * dim + cy] = m[rx * dim + cy].add(fwd_val);
                        let ry = y * 16 + ca * 8 + f;
                        let cx = x * 16 + cb * 8 + f;
                        m[ry * dim + cx] = m[ry * dim + cx].add(bwd_val);
                    }
                }
            }
        }
    }
    m
}

/// Fast exact even-odd Schur complement evaluation for `g_smg > 0` (or fallback dense LU when `g_smg == 0`).
fn eval_fermion_exact(
    lat: &SmgLattice,
    cfg: &SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
    need_full_inv: bool,
) -> FermionEval {
    let dim = 16 * lat.vol;
    if p.g_smg.abs() < 1e-12 && p.m_break.abs() < 1e-12 {
        // Pure staggered K_stag(U) \otimes I_8: factorize over the 8 identical flavors!
        let d2 = 2 * lat.vol;
        let mut k_mat = vec![C64::ZERO; d2 * d2];
        for x in 0..lat.vol {
            for mu in 0..lat.ndim {
                let eta = lat.eta(x, mu);
                let (y, bc) = lat.fwd(x, mu);
                let coef = 0.5 * eta * bc;
                let u = cfg.links[lat.link_idx(x, mu)].to_mat2();
                let u_dag = cfg.links[lat.link_idx(x, mu)].conj().to_mat2();
                for ca in 0..2 {
                    for cb in 0..2 {
                        k_mat[(2 * x + ca) * d2 + (2 * y + cb)] =
                            k_mat[(2 * x + ca) * d2 + (2 * y + cb)].add(u[ca][cb].scale(coef));
                        k_mat[(2 * y + ca) * d2 + (2 * x + cb)] =
                            k_mat[(2 * y + ca) * d2 + (2 * x + cb)].add(u_dag[ca][cb].scale(-coef));
                    }
                }
            }
        }
        let (la1, ph1, k_inv) = complex_lu_log_det_and_inv(&k_mat, d2);
        let log_abs_det = 8.0 * la1;
        let phase = ((8.0 * ph1) + PI).rem_euclid(2.0 * PI) - PI;
        let mut inv_full = Vec::new();
        if need_full_inv {
            inv_full = vec![C64::ZERO; dim * dim];
            for y in 0..lat.vol {
                for x in 0..lat.vol {
                    for cy in 0..2 {
                        for cx in 0..2 {
                            let val = k_inv[(2 * y + cy) * d2 + (2 * x + cx)];
                            for f in 0..8 {
                                inv_full[(y * 16 + cy * 8 + f) * dim + (x * 16 + cx * 8 + f)] = val;
                            }
                        }
                    }
                }
            }
        }
        return FermionEval { log_abs_det, phase, inv_full, dim };
    }

    let (evens, odds, local) = lat.even_odd_maps();
    let nh = lat.n_half;
    let nd = 16 * nh;

    // Even-site 8x8 Yukawa inverses A_e^{-1} and log det D_ee
    let mut a_even_inv = Vec::with_capacity(nh);
    let mut log_det_ee = 0.0_f64;
    for &xe in &evens {
        let ae = build_site_yukawa(&cfg.rotors[xe], lat.eps(xe), p.g_smg, p.m_break, gammas);
        let (inv, la) = invert_real_8x8(&ae);
        a_even_inv.push(inv);
        log_det_ee += 2.0 * la; // 2 SU(2) colors
    }

    // Build Schur complement S = D_oo - K_oe D_ee^{-1} K_eo (`nd x nd`)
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

    // Precompute neighbor hopping 2x2 matrices from each even site xe to adjacent odd sites
    for (ie, &xe) in evens.iter().enumerate() {
        let mut adj_oe: Vec<(usize, [[C64; 2]; 2])> = Vec::with_capacity(2 * lat.ndim);
        let mut adj_eo: Vec<(usize, [[C64; 2]; 2])> = Vec::with_capacity(2 * lat.ndim);
        for mu in 0..lat.ndim {
            let eta_e = lat.eta(xe, mu);
            let (yo, bc_f) = lat.fwd(xe, mu);
            let io_f = local[yo];
            let coef_f = 0.5 * eta_e * bc_f;
            let u_f = cfg.links[lat.link_idx(xe, mu)].to_mat2();
            let u_f_dag = cfg.links[lat.link_idx(xe, mu)].conj().to_mat2();
            // K_eo(xe -> yo) = +coef_f * u_f; K_oe(yo -> xe) = -coef_f * u_f_dag
            adj_eo.push((io_f, mat2_scale(u_f, coef_f)));
            adj_oe.push((io_f, mat2_scale(u_f_dag, -coef_f)));

            let (yo_b, bc_b) = lat.bwd(xe, mu);
            let io_b = local[yo_b];
            let eta_b = lat.eta(yo_b, mu);
            let coef_b = 0.5 * eta_b * bc_b;
            let u_b = cfg.links[lat.link_idx(yo_b, mu)].to_mat2();
            let u_b_dag = cfg.links[lat.link_idx(yo_b, mu)].conj().to_mat2();
            // K_eo(xe -> yo_b) = -coef_b * u_b_dag; K_oe(yo_b -> xe) = +coef_b * u_b
            adj_eo.push((io_b, mat2_scale(u_b_dag, -coef_b)));
            adj_oe.push((io_b, mat2_scale(u_b, coef_b)));
        }
        let inv_e = &a_even_inv[ie];
        for &(io1, m_oe) in &adj_oe {
            for &(io2, m_eo) in &adj_eo {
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

    let (log_abs_s, phase_s, s_inv) = complex_lu_log_det_and_inv(&schur, nd);
    let log_abs_det = log_det_ee + log_abs_s;

    let mut inv_full = Vec::new();
    if need_full_inv {
        inv_full = vec![C64::ZERO; dim * dim];
        // Build K_eo and K_oe sparse lists for fast block reconstruction:
        // G_oo = S^{-1}
        // G_eo = -D_ee^{-1} K_eo S^{-1}
        // G_oe = -S^{-1} K_oe D_ee^{-1}
        // G_ee = D_ee^{-1} - G_eo K_oe D_ee^{-1}
        for (io1, &xo1) in odds.iter().enumerate() {
            for (io2, &xo2) in odds.iter().enumerate() {
                for idx1 in 0..16 {
                    for idx2 in 0..16 {
                        inv_full[(xo1 * 16 + idx1) * dim + (xo2 * 16 + idx2)] =
                            s_inv[(io1 * 16 + idx1) * nd + (io2 * 16 + idx2)];
                    }
                }
            }
        }

        // Precompute sparse K_eo(ie -> io) and K_oe(io -> ie)
        let mut keo_by_e: Vec<Vec<(usize, [[C64; 2]; 2])>> = vec![Vec::new(); nh];
        let mut koe_by_e: Vec<Vec<(usize, [[C64; 2]; 2])>> = vec![Vec::new(); nh];
        for (ie, &xe) in evens.iter().enumerate() {
            for mu in 0..lat.ndim {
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
        }

        // Compute G_eo = -D_ee^{-1} K_eo S^{-1}
        let mut g_eo = vec![C64::ZERO; nd * nd];
        for ie in 0..nh {
            let inv_e = &a_even_inv[ie];
            // First compute tmp_eo = K_eo[ie] * S^{-1} (`16 x nd`)
            let mut tmp = vec![C64::ZERO; 16 * nd];
            for &(io_nb, m2) in &keo_by_e[ie] {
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
                    let dst_row = &mut g_eo[(ie * 16 + c * 8 + f1) * nd..(ie * 16 + c * 8 + f1 + 1) * nd];
                    for f2 in 0..8 {
                        let ainv = -inv_e[f1][f2];
                        if ainv == 0.0 {
                            continue;
                        }
                        let t_row = &tmp[(c * 8 + f2) * nd..(c * 8 + f2 + 1) * nd];
                        for col in 0..nd {
                            dst_row[col] = dst_row[col].add(t_row[col].scale(ainv));
                        }
                    }
                }
            }
        }

        for (ie, &xe) in evens.iter().enumerate() {
            for (io, &xo) in odds.iter().enumerate() {
                for idx1 in 0..16 {
                    for idx2 in 0..16 {
                        inv_full[(xe * 16 + idx1) * dim + (xo * 16 + idx2)] =
                            g_eo[(ie * 16 + idx1) * nd + (io * 16 + idx2)];
                    }
                }
            }
        }

        // Compute G_oe = -S^{-1} K_oe D_ee^{-1} and G_ee = D_ee^{-1} - G_eo K_oe D_ee^{-1}
        for (ie, &xe) in evens.iter().enumerate() {
            let inv_e = &a_even_inv[ie];
            // M_oe_col = S^{-1} * K_oe[:, ie] (`nd x 16`)
            let mut s_koe = vec![C64::ZERO; nd * 16];
            let mut geo_koe = vec![C64::ZERO; nd * 16];
            for &(io_nb, m2) in &koe_by_e[ie] {
                for r in 0..nd {
                    for c2 in 0..2 {
                        for f in 0..8 {
                            let mut acc_s = C64::ZERO;
                            let mut acc_g = C64::ZERO;
                            for c1 in 0..2 {
                                let w = m2[c1][c2];
                                if w.re == 0.0 && w.im == 0.0 {
                                    continue;
                                }
                                let col_idx = io_nb * 16 + c1 * 8 + f;
                                acc_s = acc_s.add(s_inv[r * nd + col_idx].mul(w));
                                acc_g = acc_g.add(g_eo[r * nd + col_idx].mul(w));
                            }
                            s_koe[r * 16 + c2 * 8 + f] = s_koe[r * 16 + c2 * 8 + f].add(acc_s);
                            geo_koe[r * 16 + c2 * 8 + f] = geo_koe[r * 16 + c2 * 8 + f].add(acc_g);
                        }
                    }
                }
            }
            // Right-multiply by -D_ee^{-1}[ie]
            for (io_r, &xo_r) in odds.iter().enumerate() {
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
            for (ie_r, &xe_r) in evens.iter().enumerate() {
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
    }

    FermionEval { log_abs_det, phase: phase_s, inv_full, dim }
}

/// Analytic HMC forces `(gauge_forces, rotor_forces)` for `S_total = S_g + S_rotor - log det M`.
/// Gauge force convention: `U_new = exp(i dt (p_0 sigma_1 + p_1 sigma_2 + p_2 sigma_3)) U`,
/// so `F_k = -dS / d alpha_k` at `alpha = 0`.
/// Rotor force convention: tangent projection onto `T_{phi_x} S^7` of `-dS / d phi_x`.
fn compute_hmc_forces(
    lat: &SmgLattice,
    cfg: &SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (Vec<[f64; 3]>, Vec<[f64; 8]>, f64) {
    let mut g_force = vec![[0.0_f64; 3]; lat.vol * lat.ndim];
    let mut r_force = vec![[0.0_f64; 8]; lat.vol];

    // 1. Gauge Wilson plaquette force: d/d alpha_k (-beta_g * (1/2) Re Tr(exp(i alpha.sigma) U V))
    //    = -(beta_g / 2) Re Tr(i sigma_k U V), so F_k = -dS/d alpha_k = +(beta_g / 2) Re Tr(i sigma_k U V).
    for x in 0..lat.vol {
        for mu in 0..lat.ndim {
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
            for mu in 0..lat.ndim {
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

    // 3. Exact unquenched dynamical fermion forces from S_f = -log det M:
    //    F_ferm = +Re Tr(M^{-1} dM / dq)
    let mut log_det = 0.0_f64;
    if p.dynamical {
        let fev = eval_fermion_exact(lat, cfg, p, gammas, true);
        log_det = fev.log_abs_det;
        let dim = fev.dim;
        let inv = &fev.inv_full;

        // Gauge fermion force for link U_{x, mu}:
        // dM/d alpha_k has blocks:
        //   (x -> y): +coef * (i sigma_k U) \otimes I_8
        //   (y -> x): -coef * (-U^dag i sigma_k) \otimes I_8 = +coef * (U^dag i sigma_k) \otimes I_8
        // Trace = coef * sum_f Re Tr_2( G_{y,x}^{(f,f)} (i sigma_k U) + G_{x,y}^{(f,f)} (U^dag i sigma_k) )
        //       = coef * Re Tr_2( i sigma_k [ U * sum_f G_{y,x}^{(f,f)} + (sum_f G_{x,y}^{(f,f)}) * U^dag ] )
        for x in 0..lat.vol {
            for mu in 0..lat.ndim {
                let eta = lat.eta(x, mu);
                let (y, bc) = lat.fwd(x, mu);
                let coef = 0.5 * eta * bc;
                let u = cfg.links[lat.link_idx(x, mu)].to_mat2();
                let u_dag = cfg.links[lat.link_idx(x, mu)].conj().to_mat2();
                let mut sum_gyx = mat2_zero();
                let mut sum_gxy = mat2_zero();
                for f in 0..8 {
                    for ca in 0..2 {
                        for cb in 0..2 {
                            sum_gyx[ca][cb] = sum_gyx[ca][cb]
                                .add(inv[(y * 16 + ca * 8 + f) * dim + (x * 16 + cb * 8 + f)]);
                            sum_gxy[ca][cb] = sum_gxy[ca][cb]
                                .add(inv[(x * 16 + ca * 8 + f) * dim + (y * 16 + cb * 8 + f)]);
                        }
                    }
                }
                let w = mat2_add(mat2_mul(u, sum_gyx), mat2_mul(sum_gxy, u_dag));
                let idx = lat.link_idx(x, mu);
                for k in 0..3 {
                    g_force[idx][k] += coef * re_tr_i_sigma(k, w);
                }
            }
        }

        // Rotor fermion force for phi_{x, a}:
        // dM / d phi_{x, 0} = g_smg I_2 \otimes I_8
        // dM / d phi_{x, m+1} = g_smg eps(x) I_2 \otimes Gamma_m
        if p.g_smg != 0.0 {
            for x in 0..lat.vol {
                let eps_x = lat.eps(x);
                let mut g_loc = [[0.0_f64; 8]; 8];
                for c in 0..2 {
                    for f1 in 0..8 {
                        for f2 in 0..8 {
                            g_loc[f1][f2] += inv[(x * 16 + c * 8 + f1) * dim + (x * 16 + c * 8 + f2)].re;
                        }
                    }
                }
                let mut tr_id = 0.0;
                for f in 0..8 {
                    tr_id += g_loc[f][f];
                }
                r_force[x][0] += p.g_smg * tr_id;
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
                    r_force[x][m + 1] += p.g_smg * eps_x * tr_gm;
                }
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

fn total_potential(
    lat: &SmgLattice,
    cfg: &SmgFieldConfig,
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> f64 {
    let (sg, _) = gauge_action_and_plaq(lat, cfg, p.beta_g);
    let (sr, _) = rotor_action_and_nn(lat, cfg, p.kappa_rotor, p.h_pin);
    let sf = if p.dynamical {
        -eval_fermion_exact(lat, cfg, p, gammas, false).log_abs_det
    } else {
        0.0
    };
    sg + sr + sf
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

/// Exact symplectic Velocity-Verlet geodesic leapfrog trajectory on `SU(2)^{N_link} x (S^7)^V`.
fn leapfrog_trajectory(
    lat: &SmgLattice,
    cfg: &mut SmgFieldConfig,
    p_g: &mut [[f64; 3]],
    p_r: &mut [[f64; 8]],
    p: &SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
    dt: f64,
    n_steps: usize,
) {
    let (mut fg, mut fr, _) = compute_hmc_forces(lat, cfg, p, gammas);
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

        // Exact geodesic drift on SU(2) and S^7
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

        let (fg_next, fr_next, _) = compute_hmc_forces(lat, cfg, p, gammas);
        fg = fg_next;
        fr = fr_next;
    }
    // Final half kick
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
}

fn hmc_step(
    lat: &SmgLattice,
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

    let h0 = kinetic_energy(&p_g, &p_r) + total_potential(lat, cfg, p, gammas);
    let mut trial = cfg.clone();
    leapfrog_trajectory(lat, &mut trial, &mut p_g, &mut p_r, p, gammas, dt, n_steps);
    let h1 = kinetic_energy(&p_g, &p_r) + total_potential(lat, &trial, p, gammas);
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

/// Exact `4 x 4` complex determinant (Leibniz expansion over 24 permutations for phase-coherent 4f Wick contraction).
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

/// Compute single-configuration observables:
/// - `28` Majorana bilinears `B_{a<b} = (1 / 2 V) sum_{x, c} eps(x) Re(G(x, c, a | x, c, b) - G(x, c, b | x, c, a))`
/// - `sigma_min(M)` (via exact inverse norm power iteration on `(M^{-1})^dag M^{-1}`)
/// - Phase-coherent gauge-invariant `2f` singlet `C_2f(dt)` and `4f` quartet `C_4f(dt)` correlators!
fn measure_smg_observables(
    lat: &SmgLattice,
    fev: &FermionEval,
) -> ([f64; 28], f64, Vec<f64>, Vec<f64>) {
    let dim = fev.dim;
    let inv = &fev.inv_full;

    // 1. All 28 Majorana bilinears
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

    // 2. sigma_min(M) = 1 / ||M^{-1}||_2 via deterministic power iteration on (M^{-1})^dag M^{-1}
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
    for _ in 0..18 {
        // w = G * v
        for r in 0..dim {
            let row = &inv[r * dim..(r + 1) * dim];
            let mut s = C64::ZERO;
            for c in 0..dim {
                s = s.add(row[c].mul(v[c]));
            }
            w[r] = s;
        }
        // v_next = G^dag * w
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

    // 3. Phase-coherent SU(2) gauge-invariant 2f singlet & 4f quartet correlators C(dt)
    let lt = lat.time_len();
    let mut c2f = vec![0.0_f64; lt];
    let mut c4f = vec![0.0_f64; lt];
    let mut counts = vec![0_usize; lt];
    let t_dir = lat.time_dir();

    for x in 0..lat.vol {
        let tx = lat.coords(x)[t_dir];
        for y in 0..lat.vol {
            let ty = lat.coords(y)[t_dir];
            let dt = (ty + lt - tx) % lt;
            counts[dt] += 1;
            // 2f singlet: (1/8) sum_{i,j} Re det_{2x2}[G^{(i,j)}(y, x)]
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

            // 4f Cayley-quadruple singlet quartet:
            // O_4f(x) = (1/4) eps_{ab} eps_{cd} psi_{x,a,0} psi_{x,b,1} psi_{x,c,2} psi_{x,d,3}
            // Exact 16-term color-singlet sum of 4x4 complex Wick determinants!
            let mut s4 = 0.0_f64;
            for c_a in 0..2 {
                let c_b = 1 - c_a;
                let sgn_ab = if c_a == 0 { 1.0 } else { -1.0 };
                for c_c in 0..2 {
                    let c_d = 1 - c_c;
                    let sgn_cd = if c_c == 0 { 1.0 } else { -1.0 };
                    let cy = [c_a, c_b, c_c, c_d];
                    for cp_a in 0..2 {
                        let cp_b = 1 - cp_a;
                        let sgn_pab = if cp_a == 0 { 1.0 } else { -1.0 };
                        for cp_c in 0..2 {
                            let cp_d = 1 - cp_c;
                            let sgn_pcd = if cp_c == 0 { 1.0 } else { -1.0 };
                            let cx = [cp_a, cp_b, cp_c, cp_d];
                            let mut m4 = [[C64::ZERO; 4]; 4];
                            for p_idx in 0..4 {
                                let row = y * 16 + cy[p_idx] * 8 + p_idx;
                                for q_idx in 0..4 {
                                    let col = x * 16 + cx[q_idx] * 8 + q_idx;
                                    m4[p_idx][q_idx] = inv[row * dim + col];
                                }
                            }
                            let sign = sgn_ab * sgn_cd * sgn_pab * sgn_pcd;
                            s4 += sign * det4_complex(&m4).re;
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

/// Madras-Sokal automatic-windowing integrated autocorrelation time `tau_int` (`c = 5.0`).
fn madras_sokal_tau_int(series: &[f64]) -> f64 {
    let n = series.len();
    if n < 8 {
        return 0.5;
    }
    let mean = series.iter().sum::<f64>() / (n as f64);
    let var = series.iter().map(|&v| (v - mean) * (v - mean)).sum::<f64>() / (n as f64);
    if var < 1e-24 {
        return 0.5;
    }
    let max_lag = n / 2;
    let mut tau = 0.5_f64;
    for lag in 1..max_lag {
        let mut cov = 0.0_f64;
        for i in 0..(n - lag) {
            cov += (series[i] - mean) * (series[i + lag] - mean);
        }
        cov /= (n - lag) as f64;
        let rho = cov / var;
        if rho <= 0.0 {
            break;
        }
        tau += rho;
        if (lag as f64) >= 5.0 * tau {
            break;
        }
    }
    tau.max(0.5)
}

fn mean_and_tau_err(series: &[f64]) -> (f64, f64, f64) {
    let n = series.len();
    let mean = series.iter().sum::<f64>() / (n as f64);
    let var = if n > 1 {
        series.iter().map(|&v| (v - mean) * (v - mean)).sum::<f64>() / ((n - 1) as f64)
    } else {
        0.0
    };
    let tau = madras_sokal_tau_int(series);
    let err = (2.0 * tau * var / (n.max(1) as f64)).sqrt();
    (mean, err, tau)
}

/// Single-step log-ratio effective mass `m_eff = max(0, ln(|C(0)| / |C(1)|))`.
/// On `L_t = 4` (`4 x 4`) this extracts the `dt = 0 -> 1` decay rate directly; on `L_t = 2`
/// (`2 x 2 x 2`) the forward (`dt = 1`) and backward (`dt = L_t - 1 = 1`) images coincide, so
/// `ln(|C(0)| / |C(1)|)` provides a conservative lower bound on the gap (underestimating large
/// masses by `ln 2`).
fn eff_mass_from_correlator(c: &[f64]) -> f64 {
    let c0 = c[0].abs().max(1e-18);
    let c1 = c[1].abs().max(1e-18);
    (c0 / c1).ln().max(0.0)
}

#[derive(Clone, Debug)]
struct SmgEnsembleReport {
    label: String,
    lattice: String,
    beta_g: f64,
    g_smg: f64,
    kappa_rotor: f64,
    m_break: f64,
    dynamical: bool,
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
    m_4f: f64,
    m_4f_err: f64,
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

fn run_smg_ensemble(
    label: &str,
    lat: &SmgLattice,
    p: SmgParams,
    gammas: &[[[f64; 8]; 8]; 7],
    n_therm: usize,
    n_meas: usize,
    n_skip: usize,
    seed: u64,
) -> SmgEnsembleReport {
    let mut rng = SplitMix64::new(seed);
    let mut cfg = SmgFieldConfig::random(lat, &mut rng);
    let dt = if p.dynamical { 0.08 } else { 0.14 };
    let n_steps = if p.dynamical { 6 } else { 5 };

    for _ in 0..n_therm {
        hmc_step(lat, &mut cfg, &p, gammas, &mut rng, dt, n_steps);
    }

    let mut acc_count = 0_usize;
    let mut total_steps = 0_usize;
    let mut dh_sum = 0.0_f64;
    let mut neg_det_count = 0_usize;
    let mut max_imag_ratio = 0.0_f64;

    let mut plaqs = Vec::with_capacity(n_meas);
    let mut rnns = Vec::with_capacity(n_meas);
    let mut sigmas = Vec::with_capacity(n_meas);
    let mut chi28_s = Vec::with_capacity(n_meas);
    let mut bil_series = vec![Vec::with_capacity(n_meas); 28];
    let lt = lat.time_len();
    let mut c2f_all = Vec::with_capacity(n_meas);
    let mut c4f_all = Vec::with_capacity(n_meas);

    for _ in 0..n_meas {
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
        let fev = eval_fermion_exact(lat, &cfg, &p, gammas, true);
        if fev.phase.cos() < 0.0 {
            neg_det_count += 1;
        }
        max_imag_ratio = max_imag_ratio.max(fev.phase.sin().abs());

        let (bil, sigma_min, c2f, c4f) = measure_smg_observables(lat, &fev);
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

    let (plaquette, plaquette_err, _) = mean_and_tau_err(&plaqs);
    let (rotor_nn, rotor_nn_err, _) = mean_and_tau_err(&rnns);
    let (sigma_min, sigma_min_err, _) = mean_and_tau_err(&sigmas);
    let (chi_28, chi_28_err, tau_int_chi28) = mean_and_tau_err(&chi28_s);

    let mut max_abs_bilinear_28 = 0.0_f64;
    let mut max_bilinear_z_score = 0.0_f64;
    let mut tau_int_bmax = 0.5_f64;
    let mut bil_means = [0.0_f64; 28];
    for k in 0..28 {
        let (m, err, tau) = mean_and_tau_err(&bil_series[k]);
        bil_means[k] = m;
        max_abs_bilinear_28 = max_abs_bilinear_28.max(m.abs());
        if err > 1e-15 {
            max_bilinear_z_score = max_bilinear_z_score.max(m.abs() / err);
        }
        tau_int_bmax = tau_int_bmax.max(tau);
    }

    // Active 4 Gamma_1 Fano pairs: (0,1), (2,3), (4,5), (6,7) -> pair indices:
    // (0,1)=0, (2,3)=13, (4,5)=22, (6,7)=27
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

    // Phase-coherent correlator averages + jackknife error on effective masses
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
    let m_2f_singlet = eff_mass_from_correlator(&c2f_mean);
    let m_4f = eff_mass_from_correlator(&c4f_mean);

    let n_blocks = 8.min(n_meas).max(2);
    let blk_sz = n_meas / n_blocks;
    let mut jk_2f = Vec::with_capacity(n_blocks);
    let mut jk_4f = Vec::with_capacity(n_blocks);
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
        jk_2f.push(eff_mass_from_correlator(&s2));
        jk_4f.push(eff_mass_from_correlator(&s4));
    }
    let jk_err = |vals: &[f64]| -> f64 {
        let nb = vals.len() as f64;
        let mu = vals.iter().sum::<f64>() / nb;
        let ss = vals.iter().map(|&v| (v - mu) * (v - mu)).sum::<f64>();
        (((nb - 1.0) / nb) * ss).sqrt()
    };
    let m_2f_singlet_err = jk_err(&jk_2f);
    let m_4f_err = jk_err(&jk_4f);

    let lat_str = if lat.ndim == 2 {
        format!("{}x{}", lat.dims[0], lat.dims[1])
    } else {
        format!("{}x{}x{}", lat.dims[0], lat.dims[1], lat.dims[2])
    };

    SmgEnsembleReport {
        label: label.to_string(),
        lattice: lat_str,
        beta_g: p.beta_g,
        g_smg: p.g_smg,
        kappa_rotor: p.kappa_rotor,
        m_break: p.m_break,
        dynamical: p.dynamical,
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
        m_4f,
        m_4f_err,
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

/// Verify analytic gauge & rotor forces vs central finite differences and exact leapfrog time-reversibility.
fn run_hmc_integrity_audit(
    lat: &SmgLattice,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (f64, f64, f64, f64, f64) {
    let mut rng = SplitMix64::new(0x4c01_9a23);
    let cfg = SmgFieldConfig::random(lat, &mut rng);
    let p = SmgParams {
        beta_g: 2.0,
        g_smg: 2.0,
        kappa_rotor: 0.3,
        m_break: 0.0,
        h_pin: 0.0,
        dynamical: true,
    };
    let (fg, fr, _) = compute_hmc_forces(lat, &cfg, &p, gammas);
    let eps = 1e-6;

    // 1. Gauge force central FD check on first 6 links
    let mut gauge_max_rel = 0.0_f64;
    for l_idx in 0..6.min(cfg.links.len()) {
        for k in 0..3 {
            let mut v_p = [0.0; 3];
            let mut v_m = [0.0; 3];
            v_p[k] = eps;
            v_m[k] = -eps;
            let mut cp = cfg.clone();
            let mut cm = cfg.clone();
            cp.links[l_idx] = Quat::from_exp(v_p).mul(cfg.links[l_idx]).normalize();
            cm.links[l_idx] = Quat::from_exp(v_m).mul(cfg.links[l_idx]).normalize();
            let fd = -(total_potential(lat, &cp, &p, gammas) - total_potential(lat, &cm, &p, gammas))
                / (2.0 * eps);
            let rel = (fg[l_idx][k] - fd).abs() / fd.abs().max(1.0);
            gauge_max_rel = gauge_max_rel.max(rel);
        }
    }

    // 2. Rotor force central FD check along tangent directions on first 4 sites
    let mut rotor_max_rel = 0.0_f64;
    for x in 0..4.min(lat.vol) {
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
        let fd = -(total_potential(lat, &cp, &p, gammas) - total_potential(lat, &cm, &p, gammas))
            / (2.0 * eps);
        let ana = dot8(&fr[x], &tang);
        let rel = (ana - fd).abs() / fd.abs().max(1.0);
        rotor_max_rel = rotor_max_rel.max(rel);
    }

    // 3. Exact symplectic forward-backward reversibility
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
    let h0 = kinetic_energy(&p_g, &p_r) + total_potential(lat, &cfg, &p, gammas);
    let mut c_rev = cfg.clone();
    let mut pg_rev = p_g.clone();
    let mut pr_rev = p_r.clone();
    leapfrog_trajectory(lat, &mut c_rev, &mut pg_rev, &mut pr_rev, &p, gammas, 0.06, 5);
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
    leapfrog_trajectory(lat, &mut c_rev, &mut pg_rev, &mut pr_rev, &p, gammas, 0.06, 5);
    let h_back = kinetic_energy(&pg_rev, &pr_rev) + total_potential(lat, &c_rev, &p, gammas);
    let mut rev_max_err = 0.0_f64;
    for i in 0..cfg.links.len() {
        let q0 = cfg.links[i];
        let q1 = c_rev.links[i];
        let d = (q0.a0 - q1.a0).abs().max((q0.a1 - q1.a1).abs()).max((q0.a2 - q1.a2).abs()).max((q0.a3 - q1.a3).abs());
        rev_max_err = rev_max_err.max(d);
    }
    for x in 0..lat.vol {
        for a in 0..8 {
            rev_max_err = rev_max_err.max((cfg.rotors[x][a] - c_rev.rotors[x][a]).abs());
        }
    }
    // Also verify Schur vs full dense LU log-det on 4x4
    let fev_schur = eval_fermion_exact(lat, &cfg, &p, gammas, false);
    let dense = build_dense_smg_matrix(lat, &cfg, &p, gammas);
    let (la_dense, _) = complex_lu_log_det(&dense, 16 * lat.vol);
    let schur_vs_dense_err = (fev_schur.log_abs_det - la_dense).abs() / la_dense.abs().max(1.0);

    (gauge_max_rel, rotor_max_rel, rev_max_err, (h_back - h0).abs(), schur_vs_dense_err)
}

// =================================================================================================
// 5. DETERMINISTIC CROSS-LANGUAGE PARITY MICRO-BENCHMARK
// =================================================================================================

#[derive(Clone, Debug)]
struct ParityMicroBenchmark {
    // Part 1: 4D D_4 overlap instantons on 4x2x4x2
    d4_q_plus1_index: f64,
    d4_q_plus1_gw_err: f64,
    d4_q_plus1_min_hw_eig: f64,
    d4_q_minus1_index: f64,
    d4_q_zero_index: f64,
    // Part 2: Live Luscher Berry curvature
    luscher_2d_weyl1_re: f64,
    luscher_2d_3450_re: f64,
    luscher_4d_weyl1_cocycle: f64,
    luscher_4d_sm16_cocycle: f64,
    luscher_4d_sm15_anom_cocycle: f64,
    // Part 3: Dynamically gauged 4x4 SU(2) x Spin(7) HMC micro-benchmark
    smg_log_det_re: f64,
    smg_phase_sin_abs: f64,
    smg_plaquette_0: f64,
    smg_gauge_force_00: f64,
    smg_rotor_force_00: f64,
    smg_post_step_plaquette: f64,
    smg_post_step_log_det: f64,
    smg_sigma_min: f64,
    smg_c2f_dt1: f64,
    smg_c4f_dt1: f64,
}

fn run_parity_micro_benchmark(
    ov_p1: &OverlapAuditRow,
    ov_m1: &OverlapAuditRow,
    ov_0: &OverlapAuditRow,
    l2_weyl: &LuscherSetResult,
    l2_3450: &LuscherSetResult,
    l4_w1: &LuscherSetResult,
    l4_sm16: &LuscherSetResult,
    l4_sm15: &LuscherSetResult,
    oct_gammas: &[[[f64; 8]; 8]; 7],
) -> ParityMicroBenchmark {
    let lat = SmgLattice::new_2d(4);
    let mut rng = SplitMix64::new(0x2026_0002);
    let mut cfg = SmgFieldConfig::random(&lat, &mut rng);
    let p = SmgParams {
        beta_g: 2.0,
        g_smg: 2.0,
        kappa_rotor: 0.0,
        m_break: 0.0,
        h_pin: 0.0,
        dynamical: true,
    };
    let (_, plaq0) = gauge_action_and_plaq(&lat, &cfg, p.beta_g);
    let fev0 = eval_fermion_exact(&lat, &cfg, &p, oct_gammas, true);
    let (_, sigma_min, c2f, c4f) = measure_smg_observables(&lat, &fev0);
    let (fg0, fr0, _) = compute_hmc_forces(&lat, &cfg, &p, oct_gammas);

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
    leapfrog_trajectory(&lat, &mut cfg, &mut p_g, &mut p_r, &p, oct_gammas, 0.05, 2);
    let (_, plaq1) = gauge_action_and_plaq(&lat, &cfg, p.beta_g);
    let fev1 = eval_fermion_exact(&lat, &cfg, &p, oct_gammas, false);

    ParityMicroBenchmark {
        d4_q_plus1_index: ov_p1.index_trace_val,
        d4_q_plus1_gw_err: ov_p1.gw_relation_err,
        d4_q_plus1_min_hw_eig: ov_p1.min_abs_hw_eig,
        d4_q_minus1_index: ov_m1.index_trace_val,
        d4_q_zero_index: ov_0.index_trace_val,
        luscher_2d_weyl1_re: l2_weyl.berry_curvature_re,
        luscher_2d_3450_re: l2_3450.berry_curvature_re,
        luscher_4d_weyl1_cocycle: l4_w1.anomaly_cocycle_re,
        luscher_4d_sm16_cocycle: l4_sm16.anomaly_cocycle_re,
        luscher_4d_sm15_anom_cocycle: l4_sm15.anomaly_cocycle_re,
        smg_log_det_re: fev0.log_abs_det,
        smg_phase_sin_abs: fev0.phase.sin().abs(),
        smg_plaquette_0: plaq0,
        smg_gauge_force_00: fg0[0][0],
        smg_rotor_force_00: fr0[0][0],
        smg_post_step_plaquette: plaq1,
        smg_post_step_log_det: fev1.log_abs_det,
        smg_sigma_min: sigma_min,
        smg_c2f_dt1: c2f[1],
        smg_c4f_dt1: c4f[1],
    }
}

// =================================================================================================
// 6. DETERMINISTIC JSON SERIALIZATION (ZERO EXTERNAL DEPENDENCIES)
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

fn overlap_row_json(r: &OverlapAuditRow) -> String {
    format!(
        "{{\"label\":\"{}\",\"group\":\"{}\",\"dims\":[{},{},{},{}],\"nSites\":{},\"matrixDim\":{},\"expectedQTop\":{},\"hwHermiticityErr\":{},\"minAbsHwEig\":{},\"signSqErr\":{},\"g5HermiticityErr\":{},\"gwRelationErr\":{},\"gammaHat5SqErr\":{},\"modifiedChiralErr\":{},\"indexTraceVal\":{},\"indexInteger\":{},\"zeroModeCount\":{},\"zeroModeNPlus\":{},\"zeroModeNMinus\":{},\"zeroModeChiralityMaxErr\":{},\"zeroModeMaxNorm\":{},\"firstNonzeroSv\":{}}}",
        r.label,
        r.group,
        r.dims[0], r.dims[1], r.dims[2], r.dims[3],
        r.n_sites,
        r.matrix_dim,
        r.expected_q_top,
        fmt_f64(r.hw_hermiticity_err),
        fmt_f64(r.min_abs_hw_eig),
        fmt_f64(r.sign_sq_err),
        fmt_f64(r.g5_hermiticity_err),
        fmt_f64(r.gw_relation_err),
        fmt_f64(r.gamma_hat5_sq_err),
        fmt_f64(r.modified_chiral_err),
        fmt_f64(r.index_trace_val),
        r.index_integer,
        r.zero_mode_count,
        r.zero_mode_n_plus,
        r.zero_mode_n_minus,
        fmt_f64(r.zero_mode_chirality_max_err),
        fmt_f64(r.zero_mode_max_norm),
        fmt_f64(r.first_nonzero_sv),
    )
}

fn luscher_row_json(r: &LuscherSetResult) -> String {
    format!(
        "{{\"label\":\"{}\",\"dimension\":{},\"chargesSummary\":\"{}\",\"expectedAnomalyFree\":{},\"algebraicAnomalySum\":{},\"berryCurvatureRe\":{},\"berryCurvatureIm\":{},\"anomalyCocycleRe\":{},\"bargmannPlaquetteCurv\":{},\"bargmannRelErr\":{}}}",
        r.label,
        r.dimension,
        r.charges_summary,
        r.expected_anomaly_free,
        r.algebraic_anomaly_sum,
        fmt_f64(r.berry_curvature_re),
        fmt_f64(r.berry_curvature_im),
        fmt_f64(r.anomaly_cocycle_re),
        fmt_f64(r.bargmann_plaquette_curv),
        fmt_f64(r.bargmann_rel_err),
    )
}

fn smg_row_json(r: &SmgEnsembleReport) -> String {
    format!(
        "{{\"label\":\"{}\",\"lattice\":\"{}\",\"betaG\":{},\"gSmg\":{},\"kappaRotor\":{},\"mBreak\":{},\"dynamical\":{},\"nMeas\":{},\"acceptRate\":{},\"meanAbsDh\":{},\"kramersNegDetCount\":{},\"kramersMaxImagRatio\":{},\"plaquette\":{},\"plaquetteErr\":{},\"rotorNn\":{},\"rotorNnErr\":{},\"sigmaMin\":{},\"sigmaMinErr\":{},\"m2fSinglet\":{},\"m2fSingletErr\":{},\"m4f\":{},\"m4fErr\":{},\"maxAbsBilinear28\":{},\"maxBilinearZScore\":{},\"chi28\":{},\"chi28Err\":{},\"tauIntChi28\":{},\"tauIntBmax\":{},\"nEffChi28\":{},\"active4Min\":{},\"orth24Max\":{}}}",
        r.label,
        r.lattice,
        fmt_f64(r.beta_g),
        fmt_f64(r.g_smg),
        fmt_f64(r.kappa_rotor),
        fmt_f64(r.m_break),
        r.dynamical,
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
        fmt_f64(r.m_4f),
        fmt_f64(r.m_4f_err),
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
    let torus_4d = D4Torus::new([4, 2, 4, 2]);
    let torus_ref = &torus_4d;
    let g4_ref = &gammas_4d;
    let oct_ref = &oct_gammas;
    let lat4 = SmgLattice::new_2d(4);
    let lat3d = SmgLattice::new_3d(2, 2, 2);

    let (
        overlap_audits,
        luscher_2d_sets,
        luscher_2d_parity,
        luscher_4d_sets,
        hmc_integrity,
        smg_4x4_quenched,
        smg_4x4_unquenched,
        smg_2x2x2_unquenched,
        gs_higgs_control,
        gs_explicit_control,
    ) = thread::scope(|s| {
        // Thread 1: Part 1: 4D D_4 Neuberger Overlap & Atiyah-Singer Index
        let h_ov = s.spawn(|| {
            let u1_specs: &[(&str, i32, i32, f64)] = &[
                ("d4_u1_q_plus1", 1, -1, 0.0),
                ("d4_u1_q_minus1", 1, 1, 0.0),
                ("d4_u1_q_zero", 0, 0, 0.0),
                ("d4_u1_q_plus1_perturbed", 1, -1, 0.12),
            ];
            let mut out: Vec<OverlapAuditRow> = thread::scope(|s2| {
                let mut hs = Vec::new();
                for &(lbl, m01, m23, smooth) in u1_specs {
                    hs.push(s2.spawn(move || {
                        let links = build_u1_constant_flux_links([4, 2, 4, 2], m01, m23, 1.0, smooth, 0.0);
                        let hw = build_d4_hw_u1(torus_ref, &links, 1.0, 1.0, g4_ref);
                        evaluate_overlap_operator(lbl, "U(1)", [4, 2, 4, 2], 32, 1, -(m01 * m23), &hw, 1.0)
                    }));
                }
                if !is_smoke {
                    let su2_specs: &[(&str, i32, i32, f64, u64)] = &[
                        ("d4_su2_q_plus2_gauged", 1, -1, 0.08, 0x9001_u64),
                        ("d4_su2_q_minus2_gauged", 1, 1, 0.08, 0x9002_u64),
                        ("d4_su2_q_zero_gauged", 0, 0, 0.08, 0x9003_u64),
                    ];
                    for &(lbl, m01, m23, pert, seed) in su2_specs {
                        hs.push(s2.spawn(move || {
                            let links = build_su2_topological_links([4, 2, 4, 2], m01, m23, pert, seed);
                            let hw = build_d4_hw_su2(torus_ref, &links, 1.0, 1.0, g4_ref);
                            evaluate_overlap_operator(lbl, "SU(2)", [4, 2, 4, 2], 32, 2, -2 * m01 * m23, &hw, 1.0)
                        }));
                    }
                }
                hs.into_iter().map(|h| h.join().unwrap()).collect()
            });
            out.shrink_to_fit();
            out
        });

        // Thread 2: Part 2: Live Luscher Berry Curvature (2D + 4D D_4 with parallel distinct charges)
        let h_lusch = s.spawn(|| {
            let l2d = if is_smoke { 4 } else { 6 };
            let l2_sets = vec![
                evaluate_2d_luscher_set("2d_3450_anomaly_free", "L:(3,4) R:(5,0)", true, &[(1, 3), (1, 4), (-1, 5), (-1, 0)], l2d),
                evaluate_2d_luscher_set("2d_single_weyl_anomalous", "L:(1)", false, &[(1, 1)], l2d),
                evaluate_2d_luscher_set("2d_3440_anomalous", "L:(3,4) R:(4,0)", false, &[(1, 3), (1, 4), (-1, 4), (-1, 0)], l2d),
                evaluate_2d_luscher_set("2d_vector_dirac_pair", "L:(1) R:(1)", true, &[(1, 1), (-1, 1)], l2d),
            ];
            let l2_parity = if l2d == 4 {
                (l2_sets[1].clone(), l2_sets[0].clone())
            } else {
                (
                    evaluate_2d_luscher_set("w1", "q=1", false, &[(1, 1)], 4),
                    evaluate_2d_luscher_set("3450", "3-4-5-0", true, &[(1, 3), (1, 4), (-1, 5), (-1, 0)], 4),
                )
            };

            let eps_4d = 0.05;
            let distinct_4d: &[(i32, i32, i32)] = &[
                (1, 1, 6), (1, -4, 6), (1, 2, 6), (1, -3, 6), (1, 6, 6), (1, 1, 1), (-1, 1, 1),
            ];
            let computed: Vec<((i32, i32, i32), (f64, f64, f64), f64)> = thread::scope(|s2| {
                let mut hs = Vec::new();
                for &(chi, qn, qd) in distinct_4d {
                    hs.push(s2.spawn(move || {
                        let qf = (qn as f64) / (qd as f64);
                        let (re, im, bg) = eval_4d_d4_berry_single(torus_ref, g4_ref, chi, qf, eps_4d, Some(1e-3));
                        let theta0 = 0.04_f64;
                        let h1 = theta0 / qf.abs();
                        let h2 = 0.5 * h1;
                        let h3 = 0.25 * h1;
                        let (fp1, _, _) = eval_4d_d4_berry_single(torus_ref, g4_ref, chi, qf, h1, None);
                        let (fm1, _, _) = eval_4d_d4_berry_single(torus_ref, g4_ref, chi, qf, -h1, None);
                        let (fp2, _, _) = eval_4d_d4_berry_single(torus_ref, g4_ref, chi, qf, h2, None);
                        let (fm2, _, _) = eval_4d_d4_berry_single(torus_ref, g4_ref, chi, qf, -h2, None);
                        let (fp3, _, _) = eval_4d_d4_berry_single(torus_ref, g4_ref, chi, qf, h3, None);
                        let (fm3, _, _) = eval_4d_d4_berry_single(torus_ref, g4_ref, chi, qf, -h3, None);
                        let d1 = (fp1 - fm1) / (2.0 * h1);
                        let d2 = (fp2 - fm2) / (2.0 * h2);
                        let d3 = (fp3 - fm3) / (2.0 * h3);
                        let r12 = (4.0 * d2 - d1) / 3.0;
                        let r23 = (4.0 * d3 - d2) / 3.0;
                        let coc = (16.0 * r23 - r12) / 15.0;
                        ((chi, qn, qd), (re, im, bg.unwrap()), coc)
                    }));
                }
                hs.into_iter().map(|h| h.join().unwrap()).collect()
            });
            let mut c_fin = BTreeMap::new();
            let mut c_coc = BTreeMap::new();
            for (k, fin, coc) in computed {
                c_fin.insert(k, fin);
                c_coc.insert(k, coc);
            }
            let sm16: &[(i32, i32, i32, i32)] = &[
                (1, 1, 6, 6), (1, -4, 6, 3), (1, 2, 6, 3), (1, -3, 6, 2), (1, 6, 6, 1), (1, 0, 6, 1),
            ];
            let sm15: &[(i32, i32, i32, i32)] = &[
                (1, 1, 6, 6), (1, -4, 6, 3), (1, 2, 6, 3), (1, -3, 6, 2), (1, 0, 6, 1),
            ];
            let l4_sets = vec![
                evaluate_4d_luscher_set("4d_sm16_anomaly_free", "Y:{+1/6^6,-2/3^3,+1/3^3,-1/2^2,+1^1,0^1}", true, sm16, torus_ref, g4_ref, eps_4d, &mut c_fin, &mut c_coc),
                evaluate_4d_luscher_set("4d_sm15_anomalous_missing_eR", "Y:{+1/6^6,-2/3^3,+1/3^3,-1/2^2,0^1}", false, sm15, torus_ref, g4_ref, eps_4d, &mut c_fin, &mut c_coc),
                evaluate_4d_luscher_set("4d_single_weyl_anomalous", "Y=+1", false, &[(1, 1, 1, 1)], torus_ref, g4_ref, eps_4d, &mut c_fin, &mut c_coc),
                evaluate_4d_luscher_set("4d_vector_dirac_pair", "L:(+1) R:(+1)", true, &[(1, 1, 1, 1), (-1, 1, 1, 1)], torus_ref, g4_ref, eps_4d, &mut c_fin, &mut c_coc),
            ];
            (l2_sets, l2_parity, l4_sets)
        });

        // Thread 3: Part 3: Simultaneously Dynamically Gauged SU(2) x Spin(7) Unquenched SMG HMC
        let h_smg = s.spawn(|| {
            let (n_therm, n_meas, n_skip) = if is_smoke { (4, 12, 1) } else { (16, 64, 2) };
            let g_values: &[f64] = &[0.0, 0.5, 1.5, 2.5, 3.0];
            let g_3d_vals: &[f64] = if is_smoke { &[0.0, 2.5] } else { &[0.0, 0.5, 1.5, 2.5, 3.0] };
            thread::scope(|s2| {
                let h_int = s2.spawn(|| run_hmc_integrity_audit(&lat4, oct_ref));
                let mut h_q4 = Vec::new();
                let mut h_u4 = Vec::new();
                for (idx, &g_val) in g_values.iter().enumerate() {
                    let base_seed = 0x5000_0000_u64 + (idx as u64) * 1000;
                    h_q4.push(s2.spawn(move || {
                        run_smg_ensemble(
                            &format!("4x4_quenched_g{:.1}", g_val),
                            &lat4,
                            SmgParams { beta_g: 2.0, g_smg: g_val, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0, dynamical: false },
                            oct_ref, n_therm, n_meas, n_skip, base_seed + 1,
                        )
                    }));
                    h_u4.push(s2.spawn(move || {
                        run_smg_ensemble(
                            &format!("4x4_unquenched_g{:.1}", g_val),
                            &lat4,
                            SmgParams { beta_g: 2.0, g_smg: g_val, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0, dynamical: true },
                            oct_ref, n_therm, n_meas, n_skip, base_seed + 2,
                        )
                    }));
                }
                let mut h_u3 = Vec::new();
                for (idx, &g_val) in g_3d_vals.iter().enumerate() {
                    h_u3.push(s2.spawn(move || {
                        run_smg_ensemble(
                            &format!("2x2x2_unquenched_g{:.1}", g_val),
                            &lat3d,
                            SmgParams { beta_g: 2.0, g_smg: g_val, kappa_rotor: 0.0, m_break: 0.0, h_pin: 0.0, dynamical: true },
                            oct_ref, n_therm, n_meas, n_skip, 0x6000_0000_u64 + (idx as u64) * 1000,
                        )
                    }));
                }
                let h_gs1 = s2.spawn(|| {
                    run_smg_ensemble(
                        "4x4_golterman_shamir_higgs_kappa4",
                        &lat4,
                        SmgParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 4.0, m_break: 0.0, h_pin: 0.05, dynamical: true },
                        oct_ref, n_therm, n_meas, n_skip, 0x7000_0001,
                    )
                });
                let h_gs2 = s2.spawn(|| {
                    run_smg_ensemble(
                        "4x4_golterman_shamir_explicit_mbreak06",
                        &lat4,
                        SmgParams { beta_g: 2.0, g_smg: 2.5, kappa_rotor: 0.0, m_break: 0.6, h_pin: 0.0, dynamical: true },
                        oct_ref, n_therm, n_meas, n_skip, 0x7000_0002,
                    )
                });
                (
                    h_int.join().unwrap(),
                    h_q4.into_iter().map(|h| h.join().unwrap()).collect::<Vec<_>>(),
                    h_u4.into_iter().map(|h| h.join().unwrap()).collect::<Vec<_>>(),
                    h_u3.into_iter().map(|h| h.join().unwrap()).collect::<Vec<_>>(),
                    h_gs1.join().unwrap(),
                    h_gs2.join().unwrap(),
                )
            })
        });

        let ov = h_ov.join().unwrap();
        let (l2, l2p, l4) = h_lusch.join().unwrap();
        let (hi, q4, u4, u3, gs1, gs2) = h_smg.join().unwrap();
        (ov, l2, l2p, l4, hi, q4, u4, u3, gs1, gs2)
    });

    let (g_fd_err, r_fd_err, rev_err, rev_dh, schur_dense_err) = hmc_integrity;
    let parity = run_parity_micro_benchmark(
        &overlap_audits[0],
        &overlap_audits[1],
        &overlap_audits[2],
        &luscher_2d_parity.0,
        &luscher_2d_parity.1,
        &luscher_4d_sets[2],
        &luscher_4d_sets[0],
        &luscher_4d_sets[1],
        &oct_gammas,
    );
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let ov_json = overlap_audits.iter().map(overlap_row_json).collect::<Vec<_>>().join(",");
    let l2_json = luscher_2d_sets.iter().map(luscher_row_json).collect::<Vec<_>>().join(",");
    let l4_json = luscher_4d_sets.iter().map(luscher_row_json).collect::<Vec<_>>().join(",");
    let q4_json = smg_4x4_quenched.iter().map(smg_row_json).collect::<Vec<_>>().join(",");
    let u4_json = smg_4x4_unquenched.iter().map(smg_row_json).collect::<Vec<_>>().join(",");
    let u3_json = smg_2x2x2_unquenched.iter().map(smg_row_json).collect::<Vec<_>>().join(",");

    let json = format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"determinismNote\": \"Zero PRNG in overlap and Luscher Berry curvature; fixed-seed 64-bit SplitMix64 with Box-Muller momentum refreshment in gauged HMC\",\n  \"tierCBoundaryNote\": \"Finite-volume 4D D_4 overlap instantons, exact finite-volume Luscher Berry curvature anomaly cancellation, and simultaneously dynamically gauged finite-volume SU(2) x Spin(7) SMG HMC are verified live; infinite-volume continuum 3+1D non-Abelian chiral lattice gauge theory remains open.\",\n  \"overlapInstantonAudits\": [{}],\n  \"luscherBerry2d\": [{}],\n  \"luscherBerry4d\": [{}],\n  \"gaugedHmcIntegrity\": {{\n    \"gaugeForceMaxRelErr\": {},\n    \"rotorForceMaxRelErr\": {},\n    \"reversibilityMaxErr\": {},\n    \"reversibilityDeltaH\": {},\n    \"schurVsDenseRelErr\": {}\n  }},\n  \"gaugedSmg4x4Quenched\": [{}],\n  \"gaugedSmg4x4Unquenched\": [{}],\n  \"gaugedSmg2x2x2Unquenched\": [{}],\n  \"goltermanShamirControls\": {{\n    \"higgsBrokenPhase\": {},\n    \"explicitBreakPhase\": {}\n  }},\n  \"parityMicroBenchmark\": {{\n    \"d4QPlus1Index\": {},\n    \"d4QPlus1GwErr\": {},\n    \"d4QPlus1MinHwEig\": {},\n    \"d4QMinus1Index\": {},\n    \"d4QZeroIndex\": {},\n    \"luscher2dWeyl1Re\": {},\n    \"luscher2d3450Re\": {},\n    \"luscher4dWeyl1Cocycle\": {},\n    \"luscher4dSm16Cocycle\": {},\n    \"luscher4dSm15AnomCocycle\": {},\n    \"smgLogDetRe\": {},\n    \"smgPhaseSinAbs\": {},\n    \"smgPlaquette0\": {},\n    \"smgGaugeForce00\": {},\n    \"smgRotorForce00\": {},\n    \"smgPostStepPlaquette\": {},\n    \"smgPostStepLogDet\": {},\n    \"smgSigmaMin\": {},\n    \"smgC2fDt1\": {},\n    \"smgC4fDt1\": {}\n  }}\n}}\n",
        mode,
        fmt_f64(elapsed_ms),
        ov_json,
        l2_json,
        l4_json,
        fmt_f64(g_fd_err),
        fmt_f64(r_fd_err),
        fmt_f64(rev_err),
        fmt_f64(rev_dh),
        fmt_f64(schur_dense_err),
        q4_json,
        u4_json,
        u3_json,
        smg_row_json(&gs_higgs_control),
        smg_row_json(&gs_explicit_control),
        fmt_f64(parity.d4_q_plus1_index),
        fmt_f64(parity.d4_q_plus1_gw_err),
        fmt_f64(parity.d4_q_plus1_min_hw_eig),
        fmt_f64(parity.d4_q_minus1_index),
        fmt_f64(parity.d4_q_zero_index),
        fmt_f64(parity.luscher_2d_weyl1_re),
        fmt_f64(parity.luscher_2d_3450_re),
        fmt_f64(parity.luscher_4d_weyl1_cocycle),
        fmt_f64(parity.luscher_4d_sm16_cocycle),
        fmt_f64(parity.luscher_4d_sm15_anom_cocycle),
        fmt_f64(parity.smg_log_det_re),
        fmt_f64(parity.smg_phase_sin_abs),
        fmt_f64(parity.smg_plaquette_0),
        fmt_f64(parity.smg_gauge_force_00),
        fmt_f64(parity.smg_rotor_force_00),
        fmt_f64(parity.smg_post_step_plaquette),
        fmt_f64(parity.smg_post_step_log_det),
        fmt_f64(parity.smg_sigma_min),
        fmt_f64(parity.smg_c2f_dt1),
        fmt_f64(parity.smg_c4f_dt1),
    );

    let dest = out_path.unwrap_or_else(|| {
        PathBuf::from(if is_smoke { "results-smoke.json" } else { "results-full.json" })
    });
    let mut f = File::create(&dest).expect("Failed to create output JSON");
    f.write_all(json.as_bytes()).expect("Failed to write output JSON");
    println!(
        "chiral-overlap-luscher-smg-rust [{}] completed in {:.1} ms -> {}",
        mode,
        elapsed_ms,
        dest.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_4d_dirac_clifford_algebra() {
        let g = build_dirac_gammas_4d();
        for mu in 0..4 {
            for nu in 0..4 {
                for a in 0..4 {
                    for b in 0..4 {
                        let mut s = C64::ZERO;
                        for k in 0..4 {
                            s = s.add(g[mu][a][k].mul(g[nu][k][b])).add(g[nu][a][k].mul(g[mu][k][b]));
                        }
                        let exp = if mu == nu && a == b { 2.0 } else { 0.0 };
                        assert!((s.re - exp).abs() < 1e-14 && s.im.abs() < 1e-14);
                    }
                }
            }
        }
    }

    #[test]
    fn test_4d_d4_overlap_instanton_indices() {
        let g = build_dirac_gammas_4d();
        let torus = D4Torus::new([4, 2, 4, 2]);
        for &(m01, m23, exp_np, exp_nm) in &[(1, -1, 1, 0), (1, 1, 0, 1), (0, 0, 2, 2)] {
            let expected_q = -(m01 * m23);
            let links = build_u1_constant_flux_links([4, 2, 4, 2], m01, m23, 1.0, 0.0, 0.0);
            let hw = build_d4_hw_u1(&torus, &links, 1.0, 1.0, &g);
            let ov = evaluate_overlap_operator("t", "U(1)", [4, 2, 4, 2], 32, 1, expected_q, &hw, 1.0);
            assert!(ov.gw_relation_err < 1e-12, "GW err {}", ov.gw_relation_err);
            assert!(ov.g5_hermiticity_err < 1e-12, "g5H err {}", ov.g5_hermiticity_err);
            assert!(ov.gamma_hat5_sq_err < 1e-12, "gh5^2 err {}", ov.gamma_hat5_sq_err);
            assert!(ov.modified_chiral_err < 1e-12, "mod chiral err {}", ov.modified_chiral_err);
            assert_eq!(ov.index_integer, expected_q, "index mismatch for ({m01},{m23})");
            assert_eq!(ov.zero_mode_n_plus, exp_np, "n_+ mismatch for ({m01},{m23})");
            assert_eq!(ov.zero_mode_n_minus, exp_nm, "n_- mismatch for ({m01},{m23})");
            assert_eq!(ov.zero_mode_count, (exp_np + exp_nm) as usize);
            assert!(ov.zero_mode_chirality_max_err < 1e-10);
            assert_eq!(ov.zero_mode_n_plus - ov.zero_mode_n_minus, expected_q);
        }
    }

    #[test]
    fn test_luscher_2d_and_4d_anomaly_cancellation() {
        let r_3450 = evaluate_2d_luscher_set("3450", "3-4-5-0", true, &[(1, 3), (1, 4), (-1, 5), (-1, 0)], 4);
        let r_w1 = evaluate_2d_luscher_set("w1", "1", false, &[(1, 1)], 4);
        assert!(r_3450.berry_curvature_re.abs() < 1e-12);
        assert!(r_w1.berry_curvature_re.abs() > 1e-3);
        assert!(r_w1.bargmann_rel_err < 1e-3);

        let g = build_dirac_gammas_4d();
        let torus = D4Torus::new([4, 2, 4, 2]);
        let mut cf = BTreeMap::new();
        let mut cc = BTreeMap::new();
        let sm16: &[(i32, i32, i32, i32)] = &[
            (1, 1, 6, 6), (1, -4, 6, 3), (1, 2, 6, 3), (1, -3, 6, 2), (1, 6, 6, 1), (1, 0, 6, 1),
        ];
        let sm15: &[(i32, i32, i32, i32)] = &[
            (1, 1, 6, 6), (1, -4, 6, 3), (1, 2, 6, 3), (1, -3, 6, 2), (1, 0, 6, 1),
        ];
        let r16 = evaluate_4d_luscher_set("sm16", "SM16", true, sm16, &torus, &g, 0.05, &mut cf, &mut cc);
        let r15 = evaluate_4d_luscher_set("sm15", "SM15", false, sm15, &torus, &g, 0.05, &mut cf, &mut cc);
        assert!(r16.anomaly_cocycle_re.abs() < 1e-12, "SM16 cocycle {}", r16.anomaly_cocycle_re);
        assert!(r15.anomaly_cocycle_re.abs() > 1e-2, "SM15 cocycle {}", r15.anomaly_cocycle_re);
    }

    #[test]
    fn test_gauged_smg_hmc_forces_and_reversibility() {
        let oct = build_oct_gammas();
        let lat = SmgLattice::new_2d(4);
        let (gf, rf, rev, dh, sd) = run_hmc_integrity_audit(&lat, &oct);
        assert!(gf < 1e-6, "gauge force FD err {gf}");
        assert!(rf < 1e-6, "rotor force FD err {rf}");
        assert!(rev < 1e-11, "reversibility err {rev}");
        assert!(dh < 1e-10, "reversibility dH {dh}");
        assert!(sd < 1e-11, "schur vs dense err {sd}");
    }
}
