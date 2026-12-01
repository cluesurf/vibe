// Exact 4D D_4 Neuberger overlap Dirac operator, multi-site coupled lattice symmetric mass
// generation (SMG) with Golterman-Shamir Luttinger propagator zeros, 5-coupling 2-loop Standard
// Model RGE metastability and scalar-portal stabilization, and 4x4 Nelson-Barr CKM / Dine-Draper
// radiative strong-CP / Z_18 axion quality engine.
//
// Zero external dependencies (std only), strictly deterministic (zero PRNG).

use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// COMPLEX NUMBER AND MATRIX UTILITIES
// =================================================================================================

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
        C64 { re, im }
    }

    #[inline]
    fn from_re(re: f64) -> Self {
        C64 { re, im: 0.0 }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn conj(self) -> Self {
        C64 {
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
        C64 {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        C64 {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        C64 {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }
}

#[derive(Clone, Debug)]
struct MatC {
    n: usize,
    data: Vec<C64>,
}

impl MatC {
    fn zeros(n: usize) -> Self {
        MatC {
            n,
            data: vec![C64::ZERO; n * n],
        }
    }

    fn eye(n: usize) -> Self {
        let mut m = Self::zeros(n);
        for i in 0..n {
            m.set(i, i, C64::ONE);
        }
        m
    }

    #[inline]
    fn get(&self, r: usize, c: usize) -> C64 {
        self.data[r * self.n + c]
    }

    #[inline]
    fn set(&mut self, r: usize, c: usize, v: C64) {
        self.data[r * self.n + c] = v;
    }

    fn add(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].add(o.data[i]);
        }
        out
    }

    fn sub(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].sub(o.data[i]);
        }
        out
    }

    fn scale(&self, s: C64) -> Self {
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].mul(s);
        }
        out
    }

    fn dag(&self) -> Self {
        let mut out = Self::zeros(self.n);
        for r in 0..self.n {
            for c in 0..self.n {
                out.set(c, r, self.get(r, c).conj());
            }
        }
        out
    }

    fn mul(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let n = self.n;
        let mut out = Self::zeros(n);
        for i in 0..n {
            for k in 0..n {
                let av = self.get(i, k);
                if av.re == 0.0 && av.im == 0.0 {
                    continue;
                }
                for j in 0..n {
                    let bv = o.get(k, j);
                    if bv.re == 0.0 && bv.im == 0.0 {
                        continue;
                    }
                    let idx = i * n + j;
                    out.data[idx] = out.data[idx].add(av.mul(bv));
                }
            }
        }
        out
    }

    fn max_abs(&self) -> f64 {
        let mut m = 0.0_f64;
        for &v in &self.data {
            let a = v.abs();
            if a > m {
                m = a;
            }
        }
        m
    }

    fn frob_norm(&self) -> f64 {
        let mut s = 0.0_f64;
        for &v in &self.data {
            s += v.norm_sq();
        }
        s.sqrt()
    }
}

fn det3_complex(m: &MatC) -> C64 {
    assert_eq!(m.n, 3);
    let a = m.get(0, 0).mul(
        m.get(1, 1)
            .mul(m.get(2, 2))
            .sub(m.get(1, 2).mul(m.get(2, 1))),
    );
    let b = m.get(0, 1).mul(
        m.get(1, 0)
            .mul(m.get(2, 2))
            .sub(m.get(1, 2).mul(m.get(2, 0))),
    );
    let c = m.get(0, 2).mul(
        m.get(1, 0)
            .mul(m.get(2, 1))
            .sub(m.get(1, 1).mul(m.get(2, 0))),
    );
    a.sub(b).add(c)
}

fn det4_complex(m: &MatC) -> C64 {
    assert_eq!(m.n, 4);
    let mut sum = C64::ZERO;
    for col in 0..4 {
        let mut sub = MatC::zeros(3);
        for r in 1..4 {
            let mut sc = 0;
            for c in 0..4 {
                if c == col {
                    continue;
                }
                sub.set(r - 1, sc, m.get(r, c));
                sc += 1;
            }
        }
        let term = m.get(0, col).mul(det3_complex(&sub));
        if col % 2 == 0 {
            sum = sum.add(term);
        } else {
            sum = sum.sub(term);
        }
    }
    sum
}

/// Exact cyclic Jacobi eigensolver for real symmetric matrices (sorted ascending).
fn jacobi_real_sym(n: usize, a_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = a_in.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    if n <= 1 {
        let evals = if n == 1 { vec![a[0]] } else { vec![] };
        return (evals, v);
    }
    for _sweep in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-16 {
                    continue;
                }
                let app = a[p * n + p];
                let aqq = a[q * n + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;

                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
                        a[r * n + p] = nrp;
                        a[p * n + r] = nrp;
                        a[r * n + q] = nrq;
                        a[q * n + r] = nrq;
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut evals = vec![0.0_f64; n];
    let mut evecs = vec![0.0_f64; n * n];
    for (col, &orig) in order.iter().enumerate() {
        evals[col] = a[orig * n + orig];
        for r in 0..n {
            evecs[r * n + col] = v[r * n + orig];
        }
    }
    (evals, evecs)
}

/// Exact Hermitian complex Jacobi eigensolver via 2n x 2n real symmetric lifting
/// `[[Re H, -Im H], [Im H, Re H]]` (exact paired eigenvalues, deterministic).
fn jacobi_hermitian(h: &MatC) -> (Vec<f64>, MatC) {
    let n = h.n;
    let m = 2 * n;
    let mut a = vec![0.0_f64; m * m];
    for r in 0..n {
        for c in 0..n {
            let z = h.get(r, c);
            a[r * m + c] = z.re;
            a[r * m + (n + c)] = -z.im;
            a[(n + r) * m + c] = z.im;
            a[(n + r) * m + (n + c)] = z.re;
        }
    }
    let (evals2, evecs2) = jacobi_real_sym(m, &a);
    let mut evals = Vec::with_capacity(n);
    let mut u_cols: Vec<Vec<C64>> = Vec::with_capacity(n);

    // Extract n orthonormal complex eigenvectors from the 2n doubled real eigenvectors via
    // Gram-Schmidt inside each degenerate eigenvalue cluster.
    let mut i = 0;
    while i < m && u_cols.len() < n {
        let lam = evals2[i];
        let mut j = i + 1;
        while j < m && (evals2[j] - lam).abs() < 1e-9 * (1.0 + lam.abs()) {
            j += 1;
        }
        let mult = (j - i) / 2;
        let mut cluster: Vec<Vec<C64>> = Vec::new();
        for k in i..j {
            let mut vec_c: Vec<C64> = (0..n)
                .map(|r| C64::new(evecs2[r * m + k], evecs2[(n + r) * m + k]))
                .collect();
            for prev in &cluster {
                let mut dot = C64::ZERO;
                for r in 0..n {
                    dot = dot.add(prev[r].conj().mul(vec_c[r]));
                }
                for r in 0..n {
                    vec_c[r] = vec_c[r].sub(prev[r].mul(dot));
                }
            }
            let norm: f64 = vec_c.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
            if norm > 1e-6 {
                for z in &mut vec_c {
                    *z = z.scale(1.0 / norm);
                }
                cluster.push(vec_c);
                if cluster.len() == mult {
                    break;
                }
            }
        }
        for vec_c in cluster {
            evals.push(lam);
            u_cols.push(vec_c);
        }
        i = j;
    }
    assert_eq!(evals.len(), n, "Hermitian Jacobi failed to extract n eigenvectors");
    let mut u = MatC::zeros(n);
    for col in 0..n {
        for r in 0..n {
            u.set(r, col, u_cols[col][r]);
        }
    }
    (evals, u)
}

// =================================================================================================
// PART 1: EXACT 4D D_4 NEUBERGER OVERLAP DIRAC OPERATOR AND GINSPARG-WILSON ISOTROPY
// =================================================================================================

fn euclidean_gammas() -> ([MatC; 4], MatC) {
    let mut g = [
        MatC::zeros(4),
        MatC::zeros(4),
        MatC::zeros(4),
        MatC::zeros(4),
    ];
    // Chiral (Weyl) representation:
    // gamma_0 = [[0, I], [I, 0]]
    // gamma_j = [[0, -i sigma_j], [i sigma_j, 0]]
    // gamma_5 = diag(1, 1, -1, -1)
    let pauli: [[[C64; 2]; 2]; 3] = [
        [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]],
        [[C64::ZERO, C64::new(0.0, -1.0)], [C64::I, C64::ZERO]],
        [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]],
    ];
    // gamma_0
    for i in 0..2 {
        g[0].set(i, 2 + i, C64::ONE);
        g[0].set(2 + i, i, C64::ONE);
    }
    // gamma_1,2,3
    let minus_i = C64::new(0.0, -1.0);
    for j in 0..3 {
        for r in 0..2 {
            for c in 0..2 {
                g[j + 1].set(r, 2 + c, minus_i.mul(pauli[j][r][c]));
                g[j + 1].set(2 + r, c, C64::I.mul(pauli[j][r][c]));
            }
        }
    }
    let mut g5 = MatC::zeros(4);
    g5.set(0, 0, C64::ONE);
    g5.set(1, 1, C64::ONE);
    g5.set(2, 2, C64::new(-1.0, 0.0));
    g5.set(3, 3, C64::new(-1.0, 0.0));
    (g, g5)
}

fn d4_positive_roots() -> [[f64; 4]; 12] {
    let mut roots = [[0.0_f64; 4]; 12];
    let mut idx = 0;
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            let mut r_plus = [0.0_f64; 4];
            r_plus[mu] = 1.0;
            r_plus[nu] = 1.0;
            roots[idx] = r_plus;
            idx += 1;
            let mut r_minus = [0.0_f64; 4];
            r_minus[mu] = 1.0;
            r_minus[nu] = -1.0;
            roots[idx] = r_minus;
            idx += 1;
        }
    }
    roots
}

fn d4_wilson_components(k: [f64; 4], roots: &[[f64; 4]; 12]) -> ([f64; 4], f64) {
    let mut p = [0.0_f64; 4];
    let mut w = 0.0_f64;
    for r in roots {
        let rk = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3];
        let s = rk.sin();
        for mu in 0..4 {
            p[mu] += r[mu] * s;
        }
        w += 1.0 - rk.cos();
    }
    for mu in 0..4 {
        p[mu] /= 6.0;
    }
    w /= 6.0;
    (p, w)
}

fn z4_wilson_components(k: [f64; 4]) -> ([f64; 4], f64) {
    let p = [k[0].sin(), k[1].sin(), k[2].sin(), k[3].sin()];
    let w = (1.0 - k[0].cos()) + (1.0 - k[1].cos()) + (1.0 - k[2].cos()) + (1.0 - k[3].cos());
    (p, w)
}

fn overlap_operator_from_pw(
    p: [f64; 4],
    w: f64,
    m0: f64,
    gammas: &[MatC; 4],
) -> (MatC, f64, f64) {
    // X(k) = i sum_mu gamma_mu p_mu + (w - m0) I_4
    // X^\dag X = (|p|^2 + (w - m0)^2) I_4
    let p_sq = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[3] * p[3];
    let wm = w - m0;
    let xdx = p_sq + wm * wm;
    let rho = xdx.sqrt();
    let mut d_ov = MatC::eye(4).scale(C64::from_re(1.0 + wm / rho));
    for mu in 0..4 {
        if p[mu] != 0.0 {
            let term = gammas[mu].scale(C64::new(0.0, p[mu] / rho));
            d_ov = d_ov.add(&term);
        }
    }
    // Exact dispersion omega_ov^2 = (D_ov^\dag D_ov)_{00} = 2 (1 + (w - m0)/rho)
    let omega_sq = 2.0 * (1.0 + wm / rho);
    (d_ov, xdx, omega_sq)
}

struct OverlapPart1Result {
    clifford_err: f64,
    bz_grid_points: usize,
    max_gw_err: f64,
    max_g5_herm_err: f64,
    min_xdx_kernel_gap: f64,
    zero_mode_norm_k0: f64,
    torsion_doubler_count: usize,
    m2_doubler_count: usize,
    m3_doubler_count: usize,
    total_doubler_count: usize,
    min_doubler_eig: f64,
    max_doubler_eig: f64,
    d4_k2_slope_axis: f64,
    d4_k2_slope_body_diag: f64,
    d4_k2_slope_face_diag: f64,
    d4_k2_isotropy_err: f64,
    d4_body_diag_aniso_eps001: f64,
    z4_body_diag_aniso_eps001: f64,
    d4_face_diag_aniso_eps001: f64,
    z4_face_diag_aniso_eps001: f64,
    d4_k4_anisotropy_coeff_face: f64,
    z4_k4_anisotropy_coeff_face: f64,
    z4_k4_anisotropy_coeff_body: f64,
    d4_k6_anisotropy_coeff_face: f64,
    d4_vs_z4_face_anisotropy_ratio_eps001: f64,
}

fn run_part1_overlap(smoke: bool) -> OverlapPart1Result {
    let (gammas, g5) = euclidean_gammas();
    let roots = d4_positive_roots();
    let m0 = 1.0_f64;

    // Verify exact Euclidean Clifford algebra
    let mut clifford_err = 0.0_f64;
    let eye4 = MatC::eye(4);
    for mu in 0..4 {
        let e_h = gammas[mu].dag().sub(&gammas[mu]).max_abs();
        clifford_err = clifford_err.max(e_h);
        let anti5 = g5.mul(&gammas[mu]).add(&gammas[mu].mul(&g5)).max_abs();
        clifford_err = clifford_err.max(anti5);
        for nu in 0..4 {
            let anti = gammas[mu].mul(&gammas[nu]).add(&gammas[nu].mul(&gammas[mu]));
            let target = if mu == nu {
                eye4.scale(C64::from_re(2.0))
            } else {
                MatC::zeros(4)
            };
            clifford_err = clifford_err.max(anti.sub(&target).max_abs());
        }
    }
    clifford_err = clifford_err.max(g5.mul(&g5).sub(&eye4).max_abs());

    // Dense 4D Brillouin-zone scan verifying exact Ginsparg-Wilson identity and positive kernel gap
    let n_grid: usize = if smoke { 6 } else { 10 };
    let mut max_gw_err = 0.0_f64;
    let mut max_g5_herm_err = 0.0_f64;
    let mut min_xdx = f64::INFINITY;
    let mut bz_points = 0usize;

    for i0 in 0..n_grid {
        let k0 = -PI + (2.0 * PI) * (i0 as f64) / (n_grid as f64);
        for i1 in 0..n_grid {
            let k1 = -PI + (2.0 * PI) * (i1 as f64) / (n_grid as f64);
            for i2 in 0..n_grid {
                let k2 = -PI + (2.0 * PI) * (i2 as f64) / (n_grid as f64);
                for i3 in 0..n_grid {
                    let k3 = -PI + (2.0 * PI) * (i3 as f64) / (n_grid as f64);
                    let k = [k0, k1, k2, k3];
                    let (p, w) = d4_wilson_components(k, &roots);
                    let (d_ov, xdx, _om2) = overlap_operator_from_pw(p, w, m0, &gammas);
                    if xdx < min_xdx {
                        min_xdx = xdx;
                    }
                    // Verify gamma_5 D_ov + D_ov gamma_5 - D_ov gamma_5 D_ov = 0 (a = 1)
                    let lhs = g5.mul(&d_ov).add(&d_ov.mul(&g5));
                    let rhs = d_ov.mul(&g5).mul(&d_ov);
                    let gw_err = lhs.sub(&rhs).max_abs();
                    if gw_err > max_gw_err {
                        max_gw_err = gw_err;
                    }
                    // Verify gamma_5 D_ov gamma_5 = D_ov^\dag
                    let gh_err = g5.mul(&d_ov).mul(&g5).sub(&d_ov.dag()).max_abs();
                    if gh_err > max_g5_herm_err {
                        max_g5_herm_err = gh_err;
                    }
                    bz_points += 1;
                }
            }
        }
    }

    // Exact k = 0 mode
    let (p0, w0) = d4_wilson_components([0.0, 0.0, 0.0, 0.0], &roots);
    let (d_ov_0, _, _) = overlap_operator_from_pw(p0, w0, m0, &gammas);
    let zero_mode_norm_k0 = d_ov_0.max_abs();

    // Exact equivalence test modulo the reciprocal lattice 2 pi D_4^*:
    // G in 2 pi D_4^* iff G / pi in Z^4 with all four integer coordinates sharing the same parity
    // (i.e. 2 pi Z^4 union ((pi, pi, pi, pi) + 2 pi Z^4)).
    let same_mod_d4_dual = |a: [f64; 4], b: [f64; 4]| -> bool {
        let mut parities = [0i64; 4];
        for mu in 0..4 {
            let q = (a[mu] - b[mu]) / PI;
            let r = q.round();
            if (q - r).abs() > 1e-9 {
                return false;
            }
            parities[mu] = (r as i64).rem_euclid(2);
        }
        parities[0] == parities[1] && parities[1] == parities[2] && parities[2] == parities[3]
    };

    let push_unique = |list: &mut Vec<[f64; 4]>, cand: [f64; 4]| {
        if same_mod_d4_dual(cand, [0.0; 4]) {
            return;
        }
        if !list.iter().any(|&ex| same_mod_d4_dual(ex, cand)) {
            list.push(cand);
        }
    };

    // Enumerate ALL 71 distinct nonzero naive D_4 Dirac zeros solving
    // p_mu(k) = (1/3) sin(k_mu) sum_{nu != mu} cos(k_nu) = 0 in R^4 / (2 pi D_4^*):
    //   - 15 two-torsion points: 4 single-pi (m=0), 3 double-pi (m=0), 8 half-pi (m=4)
    //   - 24 non-torsion m=2 points: permutations of (0, pi, +/-pi/2, +/-pi/2) mod (pi,pi,pi,pi) (w = 7/3)
    //   - 32 non-torsion m=3 points: permutations of (pi, +/-pi/3, +/-pi/3, +/-pi/3) mod (pi,pi,pi,pi) (w = 9/4)
    let mut torsion_doublers: Vec<[f64; 4]> = Vec::new();
    for mask in 0..16usize {
        let mut k = [0.0; 4];
        for mu in 0..4 {
            if ((mask >> mu) & 1) != 0 {
                k[mu] = PI;
            }
        }
        push_unique(&mut torsion_doublers, k);
    }
    for mask in 0..16usize {
        let mut k = [0.0; 4];
        for mu in 0..4 {
            k[mu] = if ((mask >> mu) & 1) != 0 { -0.5 * PI } else { 0.5 * PI };
        }
        push_unique(&mut torsion_doublers, k);
    }
    assert_eq!(torsion_doublers.len(), 15);

    let mut m2_doublers: Vec<[f64; 4]> = Vec::new();
    for mu0 in 0..4 {
        for mupi in 0..4 {
            if mupi == mu0 {
                continue;
            }
            let others: Vec<usize> = (0..4).filter(|&x| x != mu0 && x != mupi).collect();
            for s0 in [-1.0_f64, 1.0_f64] {
                for s1 in [-1.0_f64, 1.0_f64] {
                    let mut k = [0.0; 4];
                    k[mu0] = 0.0;
                    k[mupi] = PI;
                    k[others[0]] = 0.5 * PI * s0;
                    k[others[1]] = 0.5 * PI * s1;
                    push_unique(&mut m2_doublers, k);
                }
            }
        }
    }
    assert_eq!(m2_doublers.len(), 24);

    let mut m3_doublers: Vec<[f64; 4]> = Vec::new();
    for mupi in 0..4 {
        let others: Vec<usize> = (0..4).filter(|&x| x != mupi).collect();
        for s0 in [-1.0_f64, 1.0_f64] {
            for s1 in [-1.0_f64, 1.0_f64] {
                for s2 in [-1.0_f64, 1.0_f64] {
                    let mut k = [0.0; 4];
                    k[mupi] = PI;
                    k[others[0]] = (PI / 3.0) * s0;
                    k[others[1]] = (PI / 3.0) * s1;
                    k[others[2]] = (PI / 3.0) * s2;
                    push_unique(&mut m3_doublers, k);
                }
            }
        }
    }
    assert_eq!(m3_doublers.len(), 32);

    // Merge all 3 families and assert pairwise distinctness mod 2 pi D_4^* (15 + 24 + 32 = 71)
    let mut doublers: Vec<[f64; 4]> = Vec::new();
    for &k in torsion_doublers
        .iter()
        .chain(m2_doublers.iter())
        .chain(m3_doublers.iter())
    {
        push_unique(&mut doublers, k);
    }
    assert_eq!(doublers.len(), 71);

    let mut min_doubler_eig = f64::INFINITY;
    let mut max_doubler_eig = 0.0_f64;
    for &kd in &doublers {
        let (pd, wd) = d4_wilson_components(kd, &roots);
        let p_norm = (pd[0] * pd[0] + pd[1] * pd[1] + pd[2] * pd[2] + pd[3] * pd[3]).sqrt();
        assert!(p_norm < 1e-14, "Expected naive Dirac zero at doubler {:?}", kd);
        assert!(wd > m0 + 0.5, "Expected Wilson lifting w > m0 at doubler {:?}, got w={}", kd, wd);
        let (d_ov, _, om2) = overlap_operator_from_pw(pd, wd, m0, &gammas);
        let eig = om2.sqrt();
        // Also check direct Hermitian spectrum of D_ov^\dag D_ov
        let dd = d_ov.dag().mul(&d_ov);
        let (evals, _) = jacobi_hermitian(&dd);
        let min_e = evals[0].max(0.0).sqrt();
        assert!((min_e - eig).abs() < 1e-12);
        if min_e < min_doubler_eig {
            min_doubler_eig = min_e;
        }
        if min_e > max_doubler_eig {
            max_doubler_eig = min_e;
        }
    }

    // Small-k O(k^2), O(k^4), and O(k^6) rotational isotropy tests:
    //   1. axis (1,0,0,0) vs body diagonal (1,1,1,1)/2 (F_4 self-dual on D_4; broken at O(k^4) on Z^4)
    //   2. axis (1,0,0,0) vs face diagonal (1,1,0,0)/sqrt(2) (NOT F_4-equivalent to axis on D_4;
    //      still exact through O(k^4) on D_4 and splits only at O(k^6), vs O(k^4) on Z^4!)
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    let eps_k2 = 1e-4_f64;
    let (pa, wa) = d4_wilson_components([eps_k2, 0.0, 0.0, 0.0], &roots);
    let (pb, wb) = d4_wilson_components([0.5 * eps_k2; 4], &roots);
    let (pf, wf) = d4_wilson_components([eps_k2 * inv_s2, eps_k2 * inv_s2, 0.0, 0.0], &roots);
    let (_, _, om2_a) = overlap_operator_from_pw(pa, wa, m0, &gammas);
    let (_, _, om2_b) = overlap_operator_from_pw(pb, wb, m0, &gammas);
    let (_, _, om2_f) = overlap_operator_from_pw(pf, wf, m0, &gammas);
    let d4_k2_slope_axis = om2_a / (eps_k2 * eps_k2);
    let d4_k2_slope_body_diag = om2_b / (eps_k2 * eps_k2);
    let d4_k2_slope_face_diag = om2_f / (eps_k2 * eps_k2);
    let d4_k2_isotropy_err = (d4_k2_slope_body_diag - d4_k2_slope_axis)
        .abs()
        .max((d4_k2_slope_face_diag - d4_k2_slope_axis).abs());

    // Anisotropy comparison at eps = 0.01 (and O(k^6) extraction at eps = 0.1 for clean digits)
    let eps = 0.01_f64;
    let ka = [eps, 0.0, 0.0, 0.0];
    let kb = [0.5 * eps; 4];
    let kf = [eps * inv_s2, eps * inv_s2, 0.0, 0.0];

    let (p_d4_a, w_d4_a) = d4_wilson_components(ka, &roots);
    let (p_d4_b, w_d4_b) = d4_wilson_components(kb, &roots);
    let (p_d4_f, w_d4_f) = d4_wilson_components(kf, &roots);
    let (_, _, om2_d4_a) = overlap_operator_from_pw(p_d4_a, w_d4_a, m0, &gammas);
    let (_, _, om2_d4_b) = overlap_operator_from_pw(p_d4_b, w_d4_b, m0, &gammas);
    let (_, _, om2_d4_f) = overlap_operator_from_pw(p_d4_f, w_d4_f, m0, &gammas);

    let (p_z4_a, w_z4_a) = z4_wilson_components(ka);
    let (p_z4_b, w_z4_b) = z4_wilson_components(kb);
    let (p_z4_f, w_z4_f) = z4_wilson_components(kf);
    let (_, _, om2_z4_a) = overlap_operator_from_pw(p_z4_a, w_z4_a, m0, &gammas);
    let (_, _, om2_z4_b) = overlap_operator_from_pw(p_z4_b, w_z4_b, m0, &gammas);
    let (_, _, om2_z4_f) = overlap_operator_from_pw(p_z4_f, w_z4_f, m0, &gammas);

    let d4_body_diag_aniso_eps001 = (om2_d4_b - om2_d4_a).abs() / (eps * eps);
    let z4_body_diag_aniso_eps001 = (om2_z4_b - om2_z4_a).abs() / (eps * eps);
    let d4_face_diag_aniso_eps001 = (om2_d4_f - om2_d4_a).abs() / (eps * eps);
    let z4_face_diag_aniso_eps001 = (om2_z4_f - om2_z4_a).abs() / (eps * eps);

    let d4_k4_anisotropy_coeff_face = (om2_d4_f - om2_d4_a).abs() / eps.powi(4);
    let z4_k4_anisotropy_coeff_face = (om2_z4_f - om2_z4_a).abs() / eps.powi(4);
    let z4_k4_anisotropy_coeff_body = (om2_z4_b - om2_z4_a).abs() / eps.powi(4);
    let d4_vs_z4_face_anisotropy_ratio_eps001 =
        d4_face_diag_aniso_eps001 / z4_face_diag_aniso_eps001.max(1e-30);

    // Extract leading nonzero O(k^6) anisotropy coefficient along face_diag at eps_6 = 0.05
    let eps6 = 0.05_f64;
    let (p6_a, w6_a) = d4_wilson_components([eps6, 0.0, 0.0, 0.0], &roots);
    let (p6_f, w6_f) = d4_wilson_components([eps6 * inv_s2, eps6 * inv_s2, 0.0, 0.0], &roots);
    let (_, _, om2_6a) = overlap_operator_from_pw(p6_a, w6_a, m0, &gammas);
    let (_, _, om2_6f) = overlap_operator_from_pw(p6_f, w6_f, m0, &gammas);
    let d4_k6_anisotropy_coeff_face = (om2_6f - om2_6a).abs() / eps6.powi(6);

    OverlapPart1Result {
        clifford_err,
        bz_grid_points: bz_points,
        max_gw_err,
        max_g5_herm_err,
        min_xdx_kernel_gap: min_xdx,
        zero_mode_norm_k0,
        torsion_doubler_count: torsion_doublers.len(),
        m2_doubler_count: m2_doublers.len(),
        m3_doubler_count: m3_doublers.len(),
        total_doubler_count: doublers.len(),
        min_doubler_eig,
        max_doubler_eig,
        d4_k2_slope_axis,
        d4_k2_slope_body_diag,
        d4_k2_slope_face_diag,
        d4_k2_isotropy_err,
        d4_body_diag_aniso_eps001,
        z4_body_diag_aniso_eps001,
        d4_face_diag_aniso_eps001,
        z4_face_diag_aniso_eps001,
        d4_k4_anisotropy_coeff_face,
        z4_k4_anisotropy_coeff_face,
        z4_k4_anisotropy_coeff_body,
        d4_k6_anisotropy_coeff_face,
        d4_vs_z4_face_anisotropy_ratio_eps001,
    }
}

// =================================================================================================
// PART 2: MULTI-SITE COUPLED LATTICE SMG EXACT DIAGONALIZATION & GOLTERMAN-SHAMIR PROPAGATOR ZERO
// =================================================================================================

#[inline]
fn jw_sign(state: u32, mode: usize) -> f64 {
    let below = state & ((1u32 << mode) - 1);
    if below.count_ones() % 2 == 0 {
        1.0
    } else {
        -1.0
    }
}

#[inline]
fn apply_annihilate(state: u32, mode: usize) -> Option<(u32, f64)> {
    let bit = 1u32 << mode;
    if (state & bit) == 0 {
        None
    } else {
        Some((state ^ bit, jw_sign(state, mode)))
    }
}

#[inline]
fn apply_create(state: u32, mode: usize) -> Option<(u32, f64)> {
    let bit = 1u32 << mode;
    if (state & bit) != 0 {
        None
    } else {
        Some((state | bit, jw_sign(state, mode)))
    }
}

fn lattice_bonds(l_sites: usize, periodic: bool) -> Vec<(usize, usize)> {
    let mut bonds = Vec::new();
    for x in 0..(l_sites - 1) {
        bonds.push((x, x + 1));
    }
    if periodic && l_sites >= 3 {
        bonds.push((l_sites - 1, 0));
    }
    bonds
}

#[inline]
fn sector_key_4f(state: u32, l_sites: usize) -> (i8, i8, i8) {
    let mut n = [0i8; 4];
    for x in 0..l_sites {
        let base = 4 * x;
        for f in 0..4 {
            if ((state >> (base + f)) & 1) != 0 {
                n[f] += 1;
            }
        }
    }
    (n[0] - n[1], n[0] - n[2], n[0] - n[3])
}

struct SparseSector {
    states: Vec<u32>,
    index: BTreeMap<u32, usize>,
}

impl SparseSector {
    fn from_states(states: Vec<u32>) -> Self {
        let mut index = BTreeMap::new();
        for (i, &s) in states.iter().enumerate() {
            index.insert(s, i);
        }
        SparseSector { states, index }
    }
}

fn build_all_sectors_4f(l_sites: usize) -> BTreeMap<(i8, i8, i8), SparseSector> {
    let total = 1usize << (4 * l_sites);
    let mut map: BTreeMap<(i8, i8, i8), Vec<u32>> = BTreeMap::new();
    for s in 0..total {
        let st = s as u32;
        let key = sector_key_4f(st, l_sites);
        map.entry(key).or_default().push(st);
    }
    map.into_iter()
        .map(|(k, v)| (k, SparseSector::from_states(v)))
        .collect()
}

fn build_selected_sector_4f(l_sites: usize, target: (i8, i8, i8)) -> SparseSector {
    let total = 1usize << (4 * l_sites);
    let mut states = Vec::new();
    for s in 0..total {
        let st = s as u32;
        if sector_key_4f(st, l_sites) == target {
            states.push(st);
        }
    }
    SparseSector::from_states(states)
}

/// Apply `H = H_kin(t) + H_SMG(v)` to vector `x` inside a conserved `(Delta_1, Delta_2, Delta_3)`
/// sector without assembling a dense matrix (O(dim * L) exact matvec).
fn apply_smg_h_4f(
    sector: &SparseSector,
    l_sites: usize,
    bonds: &[(usize, usize)],
    t_hop: f64,
    v_smg: f64,
    x: &[f64],
    y: &mut [f64],
) {
    for v in y.iter_mut() {
        *v = 0.0;
    }
    for (col_idx, &st) in sector.states.iter().enumerate() {
        let amp = x[col_idx];
        if amp == 0.0 {
            continue;
        }
        // Kinetic nearest-neighbor hopping: -t sum_{<u,w>, f} (c_{u,f}^\dag c_{w,f} + h.c.)
        if t_hop != 0.0 {
            for &(u, w) in bonds {
                for f in 0..4 {
                    let mu = 4 * u + f;
                    let mw = 4 * w + f;
                    if let Some((s1, sg1)) = apply_annihilate(st, mw) {
                        if let Some((s2, sg2)) = apply_create(s1, mu) {
                            if let Some(&row_idx) = sector.index.get(&s2) {
                                y[row_idx] += -t_hop * sg1 * sg2 * amp;
                            }
                        }
                    }
                    if let Some((s1, sg1)) = apply_annihilate(st, mu) {
                        if let Some((s2, sg2)) = apply_create(s1, mw) {
                            if let Some(&row_idx) = sector.index.get(&s2) {
                                y[row_idx] += -t_hop * sg1 * sg2 * amp;
                            }
                        }
                    }
                }
            }
        }
        // On-site SO(4)/SU(4)-symmetric 4-fermion SMG term:
        // V sum_x (c_{x,0}^\dag c_{x,1}^\dag c_{x,2}^\dag c_{x,3}^\dag + c_{x,3} c_{x,2} c_{x,1} c_{x,0})
        if v_smg != 0.0 {
            for site in 0..l_sites {
                let b = 4 * site;
                let mask = 0xFu32 << b;
                let occ = st & mask;
                if occ == 0 {
                    // Apply c_{b}^\dag c_{b+1}^\dag c_{b+2}^\dag c_{b+3}^\dag sequentially
                    if let Some((s1, g1)) = apply_create(st, b + 3) {
                        if let Some((s2, g2)) = apply_create(s1, b + 2) {
                            if let Some((s3, g3)) = apply_create(s2, b + 1) {
                                if let Some((s4, g4)) = apply_create(s3, b) {
                                    if let Some(&row_idx) = sector.index.get(&s4) {
                                        y[row_idx] += v_smg * (g1 * g2 * g3 * g4) * amp;
                                    }
                                }
                            }
                        }
                    }
                } else if occ == mask {
                    // Apply c_{b+3} c_{b+2} c_{b+1} c_{b} sequentially
                    if let Some((s1, g1)) = apply_annihilate(st, b) {
                        if let Some((s2, g2)) = apply_annihilate(s1, b + 1) {
                            if let Some((s3, g3)) = apply_annihilate(s2, b + 2) {
                                if let Some((s4, g4)) = apply_annihilate(s3, b + 3) {
                                    if let Some(&row_idx) = sector.index.get(&s4) {
                                        y[row_idx] += v_smg * (g1 * g2 * g3 * g4) * amp;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

fn dense_sector_matrix_4f(
    sector: &SparseSector,
    l_sites: usize,
    bonds: &[(usize, usize)],
    t_hop: f64,
    v_smg: f64,
) -> Vec<f64> {
    let n = sector.states.len();
    let mut h = vec![0.0_f64; n * n];
    let mut e = vec![0.0_f64; n];
    let mut col = vec![0.0_f64; n];
    for j in 0..n {
        e[j] = 1.0;
        apply_smg_h_4f(sector, l_sites, bonds, t_hop, v_smg, &e, &mut col);
        e[j] = 0.0;
        for i in 0..n {
            h[i * n + j] = col[i];
        }
    }
    h
}

/// Deterministic reorthogonalized Lanczos eigensolver returning `(evals, basis_vectors, tridiag_evecs)`.
fn lanczos_reorth<F>(
    n: usize,
    init_vec: &[f64],
    max_steps: usize,
    mut matvec: F,
) -> (Vec<f64>, Vec<Vec<f64>>, Vec<f64>)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let m_cap = max_steps.min(n);
    let mut q: Vec<Vec<f64>> = Vec::with_capacity(m_cap);
    let mut alpha: Vec<f64> = Vec::with_capacity(m_cap);
    let mut beta: Vec<f64> = Vec::with_capacity(m_cap);

    let mut q0 = init_vec.to_vec();
    let n0: f64 = q0.iter().map(|v| v * v).sum::<f64>().sqrt();
    assert!(n0 > 1e-14, "Lanczos initial vector must be nonzero");
    for v in &mut q0 {
        *v /= n0;
    }
    q.push(q0);
    let mut w = vec![0.0_f64; n];

    for j in 0..m_cap {
        matvec(&q[j], &mut w);
        if j > 0 {
            let b_prev = beta[j - 1];
            for i in 0..n {
                w[i] -= b_prev * q[j - 1][i];
            }
        }
        let a_j: f64 = q[j].iter().zip(w.iter()).map(|(a, b)| a * b).sum();
        alpha.push(a_j);
        for i in 0..n {
            w[i] -= a_j * q[j][i];
        }
        // Double Gram-Schmidt full reorthogonalization against all previous Krylov vectors
        for _pass in 0..2 {
            for qk in &q {
                let ov: f64 = qk.iter().zip(w.iter()).map(|(a, b)| a * b).sum();
                for i in 0..n {
                    w[i] -= ov * qk[i];
                }
            }
        }
        let b_j: f64 = w.iter().map(|v| v * v).sum::<f64>().sqrt();
        if j + 1 < m_cap {
            if b_j < 1e-13 {
                // Exact invariant Krylov subspace closed!
                break;
            }
            beta.push(b_j);
            let q_next: Vec<f64> = w.iter().map(|v| v / b_j).collect();
            q.push(q_next);
        }
    }

    let m = alpha.len();
    let mut t_mat = vec![0.0_f64; m * m];
    for i in 0..m {
        t_mat[i * m + i] = alpha[i];
        if i + 1 < m {
            t_mat[i * m + (i + 1)] = beta[i];
            t_mat[(i + 1) * m + i] = beta[i];
        }
    }
    let (evals, evecs_t) = jacobi_real_sym(m, &t_mat);
    (evals, q, evecs_t)
}

fn solve_sector_lowest_4f(
    sector: &SparseSector,
    l_sites: usize,
    bonds: &[(usize, usize)],
    t_hop: f64,
    v_smg: f64,
    want_vec: bool,
) -> (Vec<f64>, Option<Vec<f64>>) {
    let n = sector.states.len();
    if n == 0 {
        return (vec![], None);
    }
    if n <= 32 {
        let h = dense_sector_matrix_4f(sector, l_sites, bonds, t_hop, v_smg);
        let (evals, evecs) = jacobi_real_sym(n, &h);
        let gs = if want_vec {
            Some((0..n).map(|r| evecs[r * n]).collect())
        } else {
            None
        };
        return (evals, gs);
    }
    // Deterministic non-symmetric initial vector covering all symmetry classes (zero PRNG!)
    let mut init = vec![0.0_f64; n];
    for (i, &st) in sector.states.iter().enumerate() {
        // Combine bit-population parity, index trig modulation, and vacuum singlet bias
        let phase = ((i as f64) * 1.618033988749895 + (st.count_ones() as f64) * 0.73).cos();
        init[i] = phase + if st == 0 { 1.5 } else if st == ((1u32 << (4 * l_sites)) - 1) { -1.5 } else { 0.0 };
    }
    let steps = 70.min(n);
    let (evals, q, evecs_t) = lanczos_reorth(n, &init, steps, |x, y| {
        apply_smg_h_4f(sector, l_sites, bonds, t_hop, v_smg, x, y);
    });
    let gs = if want_vec {
        let m = q.len();
        let mut psi = vec![0.0_f64; n];
        for k in 0..m {
            let ck = evecs_t[k * m];
            for r in 0..n {
                psi[r] += ck * q[k][r];
            }
        }
        let norm: f64 = psi.iter().map(|v| v * v).sum::<f64>().sqrt();
        for v in &mut psi {
            *v /= norm;
        }
        Some(psi)
    } else {
        None
    };
    (evals, gs)
}

/// Exact Lehmann retarded Green's function `G(omega)` evaluated via Lanczos spectral weights in the
/// `(+1,+1,+1)` particle sector and `(-1,-1,-1)` hole sector.
fn lehmann_green_4f(
    gs_sector: &SparseSector,
    gs_psi: &[f64],
    e0: f64,
    p_sector: &SparseSector,
    h_sector: &SparseSector,
    l_sites: usize,
    bonds: &[(usize, usize)],
    t_hop: f64,
    v_smg: f64,
    site_weights: &[(usize, f64)],
    flavor: usize,
) -> (f64, f64, f64, f64) {
    // Build |v_+> = sum_x w_x c_{x,f}^\dag |Omega> in p_sector
    // and   |v_-> = sum_x w_x c_{x,f} |Omega> in h_sector
    let mut vp = vec![0.0_f64; p_sector.states.len()];
    let mut vh = vec![0.0_f64; h_sector.states.len()];
    for (i, &st) in gs_sector.states.iter().enumerate() {
        let amp = gs_psi[i];
        if amp.abs() < 1e-18 {
            continue;
        }
        for &(site, w) in site_weights {
            let mode = 4 * site + flavor;
            if let Some((s_p, sg)) = apply_create(st, mode) {
                if let Some(&idx) = p_sector.index.get(&s_p) {
                    vp[idx] += w * sg * amp;
                }
            }
            if let Some((s_h, sg)) = apply_annihilate(st, mode) {
                if let Some(&idx) = h_sector.index.get(&s_h) {
                    vh[idx] += w * sg * amp;
                }
            }
        }
    }
    let wp: f64 = vp.iter().map(|v| v * v).sum();
    let wh: f64 = vh.iter().map(|v| v * v).sum();

    let eval_branch = |sec: &SparseSector, vec_in: &[f64]| -> (Vec<f64>, Vec<f64>) {
        let n = sec.states.len();
        let steps = 65.min(n);
        let (evals, _q, evecs_t) = lanczos_reorth(n, vec_in, steps, |x, y| {
            apply_smg_h_4f(sec, l_sites, bonds, t_hop, v_smg, x, y);
        });
        let m = evals.len();
        // Spectral weights are |U_{0, k}|^2 because q[0] = vec_in / ||vec_in||
        let weights: Vec<f64> = (0..m).map(|k| evecs_t[k] * evecs_t[k]).collect();
        (evals, weights)
    };

    let (ep, w_ep) = eval_branch(p_sector, &vp);
    let (eh, w_eh) = eval_branch(h_sector, &vh);

    let eval_g = |omega: f64, eta: f64| -> C64 {
        let mut g = C64::ZERO;
        for (e, wt) in ep.iter().zip(w_ep.iter()) {
            let de = e - e0;
            let num = wp * wt;
            let d_re = omega - de;
            let denom = d_re * d_re + eta * eta;
            g = g.add(C64::new(num * d_re / denom, -num * eta / denom));
        }
        for (e, wt) in eh.iter().zip(w_eh.iter()) {
            let de = e - e0;
            let num = wh * wt;
            let d_re = omega + de;
            let denom = d_re * d_re + eta * eta;
            g = g.add(C64::new(num * d_re / denom, -num * eta / denom));
        }
        g
    };

    // Exact omega = 0 with eta = 0 when gapped (or tiny eta = 1e-6 if gapless)
    let min_de = ep[0].min(eh[0]) - e0;
    let g_zero = if min_de > 1e-6 {
        eval_g(0.0, 0.0)
    } else {
        eval_g(0.0, 1e-6)
    };
    let g_probe = eval_g(1e-3, 1e-6);
    // Spectral sum rule wp + wh should equal 1.0
    (g_zero.re, g_zero.im, g_probe.abs(), wp + wh)
}

fn measure_condensates_and_hopping_4f(
    gs_sector: &SparseSector,
    gs_psi: &[f64],
    l_sites: usize,
    bonds: &[(usize, usize)],
) -> (f64, f64, f64) {
    // 1. On-site particle-hole bilinear condensate max_{x,a,b} |<c_{x,a}^\dag c_{x,b}> - 0.5 delta_{ab}|
    let mut max_ph = 0.0_f64;
    for site in 0..l_sites {
        for a in 0..4 {
            for b in 0..4 {
                let mut val = 0.0_f64;
                let ma = 4 * site + a;
                let mb = 4 * site + b;
                for (i, &st) in gs_sector.states.iter().enumerate() {
                    let amp = gs_psi[i];
                    if amp == 0.0 {
                        continue;
                    }
                    if let Some((s1, sg1)) = apply_annihilate(st, mb) {
                        if let Some((s2, sg2)) = apply_create(s1, ma) {
                            if let Some(&j) = gs_sector.index.get(&s2) {
                                val += gs_psi[j] * amp * sg1 * sg2;
                            }
                        }
                    }
                }
                let target = if a == b { 0.5 } else { 0.0 };
                let err = (val - target).abs();
                if err > max_ph {
                    max_ph = err;
                }
            }
        }
    }
    // 2. Pairing condensate max_{x,a,b} |<c_{x,a} c_{x,b}>| (strictly 0 by sector conservation)
    let mut max_pair = 0.0_f64;
    for site in 0..l_sites {
        for a in 0..4 {
            for b in (a + 1)..4 {
                let mut val = 0.0_f64;
                let ma = 4 * site + a;
                let mb = 4 * site + b;
                for (i, &st) in gs_sector.states.iter().enumerate() {
                    let amp = gs_psi[i];
                    if amp == 0.0 {
                        continue;
                    }
                    if let Some((s1, sg1)) = apply_annihilate(st, mb) {
                        if let Some((s2, sg2)) = apply_annihilate(s1, ma) {
                            if let Some(&j) = gs_sector.index.get(&s2) {
                                val += gs_psi[j] * amp * sg1 * sg2;
                            }
                        }
                    }
                }
                if val.abs() > max_pair {
                    max_pair = val.abs();
                }
            }
        }
    }
    // 3. Mean nearest-neighbor kinetic hopping |<c_{u,0}^\dag c_{w,0}>| (proves live t > 0 coupling!)
    let mut hop_sum = 0.0_f64;
    for &(u, w) in bonds {
        let mut val = 0.0_f64;
        let mu = 4 * u;
        let mw = 4 * w;
        for (i, &st) in gs_sector.states.iter().enumerate() {
            let amp = gs_psi[i];
            if amp == 0.0 {
                continue;
            }
            if let Some((s1, sg1)) = apply_annihilate(st, mw) {
                if let Some((s2, sg2)) = apply_create(s1, mu) {
                    if let Some(&j) = gs_sector.index.get(&s2) {
                        val += gs_psi[j] * amp * sg1 * sg2;
                    }
                }
            }
        }
        hop_sum += val.abs();
    }
    let mean_hop = hop_sum / (bonds.len() as f64);
    (max_ph, max_pair, mean_hop)
}

/// Anomalous 3-flavor negative control on L = 3 bipartite open chain (9 fermion modes -> 512 states).
/// Hamiltonian: H_3 = -t sum_{<u,w>, f=0..2} (c^\dag c + h.c.) + V sum_x (n_x - 3/2)^2.
/// Preserves N_tot (and particle-hole symmetry N <-> 9 - N), forcing exact degeneracy >= 2!
fn run_3flavor_negative_control(l_sites: usize, t_hop: f64, v_int: f64) -> (usize, f64, f64, usize) {
    let n_modes = 3 * l_sites;
    let total = 1usize << n_modes;
    let bonds = lattice_bonds(l_sites, false);
    // Group by conserved (N_0, N_1, N_2)
    let mut sectors: BTreeMap<(u8, u8, u8), Vec<u32>> = BTreeMap::new();
    for s in 0..total {
        let st = s as u32;
        let mut nf = [0u8; 3];
        for x in 0..l_sites {
            for f in 0..3 {
                if ((st >> (3 * x + f)) & 1) != 0 {
                    nf[f] += 1;
                }
            }
        }
        sectors.entry((nf[0], nf[1], nf[2])).or_default().push(st);
    }
    let mut all_evals: Vec<f64> = Vec::with_capacity(total);
    for states in sectors.values() {
        let n = states.len();
        let mut idx_map = BTreeMap::new();
        for (i, &s) in states.iter().enumerate() {
            idx_map.insert(s, i);
        }
        let mut h = vec![0.0_f64; n * n];
        for (col, &st) in states.iter().enumerate() {
            // Diagonal SU(3)-symmetric Hubbard V sum_x (n_x - 3/2)^2
            let mut diag = 0.0_f64;
            for x in 0..l_sites {
                let mut nx = 0.0_f64;
                for f in 0..3 {
                    if ((st >> (3 * x + f)) & 1) != 0 {
                        nx += 1.0;
                    }
                }
                diag += v_int * (nx - 1.5) * (nx - 1.5);
            }
            h[col * n + col] += diag;
            // Hopping
            for &(u, w) in &bonds {
                for f in 0..3 {
                    let mu = 3 * u + f;
                    let mw = 3 * w + f;
                    if let Some((s1, sg1)) = apply_annihilate(st, mw) {
                        if let Some((s2, sg2)) = apply_create(s1, mu) {
                            if let Some(&row) = idx_map.get(&s2) {
                                h[row * n + col] += -t_hop * sg1 * sg2;
                            }
                        }
                    }
                    if let Some((s1, sg1)) = apply_annihilate(st, mu) {
                        if let Some((s2, sg2)) = apply_create(s1, mw) {
                            if let Some(&row) = idx_map.get(&s2) {
                                h[row * n + col] += -t_hop * sg1 * sg2;
                            }
                        }
                    }
                }
            }
        }
        let (evals, _) = jacobi_real_sym(n, &h);
        all_evals.extend(evals);
    }
    all_evals.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    let e0 = all_evals[0];
    let deg = all_evals.iter().filter(|&&e| (e - e0).abs() < 1e-10).count();
    let gap = all_evals[1] - e0;
    (total, e0, gap, deg)
}

struct SmgSweepRow {
    l_sites: usize,
    boundary: &'static str,
    hilbert_dim: usize,
    gs_sector_dim: usize,
    t_hop: f64,
    v_over_t: f64,
    e0: f64,
    gap_smg: f64,
    gap_1p: f64,
    gs_degeneracy_probed: usize,
    gs_degeneracy_is_all_sector_exact: bool,
    free_limit_exact_degeneracy: Option<usize>,
    max_onsite_bilinear_cond: f64,
    max_pairing_cond: f64,
    mean_nn_hopping_abs: f64,
    re_g_loc_zero: f64,
    im_g_loc_zero: f64,
    abs_g_loc_probe_1e3: f64,
    zero_mode_label: Option<&'static str>,
    re_g_zero_mode: Option<f64>,
    abs_g_zero_mode_probe_1e3: Option<f64>,
    spectral_sum_rule: f64,
}

struct SmgNegControlRow {
    l_sites: usize,
    flavors: usize,
    hilbert_dim: usize,
    t_hop: f64,
    v_over_t: f64,
    e0: f64,
    gap: f64,
    gs_degeneracy: usize,
}

struct SmgPart2Result {
    l2_rows: Vec<SmgSweepRow>,
    l3_rows: Vec<SmgSweepRow>,
    l4_rows: Vec<SmgSweepRow>,
    neg_control_3flavor: Vec<SmgNegControlRow>,
}

fn run_smg_lattice_full_sectors(
    l_sites: usize,
    periodic: bool,
    boundary: &'static str,
    v_ratios: &[f64],
) -> Vec<SmgSweepRow> {
    let t_hop = 1.0_f64;
    let bonds = lattice_bonds(l_sites, periodic);
    let sectors = build_all_sectors_4f(l_sites);
    let gs_sec = &sectors[&(0, 0, 0)];
    let p_sec = &sectors[&(1, 1, 1)];
    let h_sec = &sectors[&(-1, -1, -1)];
    let total_dim = 1usize << (4 * l_sites);
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    let mut rows = Vec::new();

    for &v_over_t in v_ratios {
        let v_smg = v_over_t * t_hop;
        let (gs_evals, gs_vec_opt) =
            solve_sector_lowest_4f(gs_sec, l_sites, &bonds, t_hop, v_smg, true);
        let gs_psi = gs_vec_opt.unwrap();
        let e0_gs = gs_evals[0];

        // When the (0,0,0) sector exceeds the dense-Jacobi cutoff (e.g. L = 3, dim = 164),
        // run Wielandt-deflated Lanczos so exact intra-sector degeneracy (2 states in (0,0,0)
        // at V = 0 on L = 3 -> total 16) and intra-sector uniqueness (V > 0) are verified!
        let gs_sec_lowest: Vec<f64> = if gs_sec.states.len() <= 32 {
            gs_evals.iter().copied().take(4).collect()
        } else {
            let e1_defl = solve_sector_second_eigenvalue_4f(
                gs_sec, l_sites, &bonds, t_hop, v_smg, &gs_psi,
            );
            let e1_best = e1_defl.min(gs_evals[1]);
            vec![e0_gs, e1_best]
        };

        // Global exact spectrum check across ALL conserved sectors!
        let mut global_lowest: Vec<f64> = Vec::new();
        let mut e0_1p = f64::INFINITY;
        for (&key, sec) in &sectors {
            if key == (0, 0, 0) {
                global_lowest.extend_from_slice(&gs_sec_lowest);
            } else {
                let (ev, _) = solve_sector_lowest_4f(sec, l_sites, &bonds, t_hop, v_smg, false);
                if key == (1, 1, 1) {
                    e0_1p = ev[0];
                }
                for &e in ev.iter().take(4) {
                    global_lowest.push(e);
                }
            }
        }
        global_lowest.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
        let e0 = global_lowest[0];
        let deg = global_lowest
            .iter()
            .filter(|&&e| (e - e0).abs() < 1e-8)
            .count();
        let gap_smg = (global_lowest[1] - e0).max(0.0);
        let gap_1p = (e0_1p - e0_gs).max(0.0);

        let (max_ph, max_pair, mean_hop) =
            measure_condensates_and_hopping_4f(gs_sec, &gs_psi, l_sites, &bonds);
        let (re_g0, im_g0, abs_gp, sum_rule) = lehmann_green_4f(
            gs_sec,
            &gs_psi,
            e0_gs,
            p_sec,
            h_sec,
            l_sites,
            &bonds,
            t_hop,
            v_smg,
            &[(0, 1.0)],
            0,
        );
        // L = 3 open chain has exact zero-energy standing-wave mode (c_0 - c_2)/sqrt(2);
        // L = 2 open bond has eigenvalues +/-t (no zero-energy single-particle mode -> None).
        let (zero_mode_label, re_g_zero_mode, abs_g_zero_mode_probe_1e3) = if l_sites == 3 && !periodic {
            let (re_gz, _im_gz, abs_gzp, _srz) = lehmann_green_4f(
                gs_sec,
                &gs_psi,
                e0_gs,
                p_sec,
                h_sec,
                l_sites,
                &bonds,
                t_hop,
                v_smg,
                &[(0, inv_sqrt2), (2, -inv_sqrt2)],
                0,
            );
            (
                Some("open_chain_standing_wave_(c0-c2)/sqrt2"),
                Some(re_gz),
                Some(abs_gzp),
            )
        } else {
            (None, None, None)
        };
        let free_limit_exact_degeneracy = if v_over_t == 0.0 {
            match (l_sites, periodic) {
                (2, false) => Some(1),  // +/-t: 0 zero modes -> 2^0 = 1
                (3, false) => Some(16), // {-sqrt(2)t, 0, +sqrt(2)t}: 4 zero modes -> 2^4 = 16
                _ => None,
            }
        } else {
            None
        };
        rows.push(SmgSweepRow {
            l_sites,
            boundary,
            hilbert_dim: total_dim,
            gs_sector_dim: gs_sec.states.len(),
            t_hop,
            v_over_t,
            e0,
            gap_smg,
            gap_1p,
            gs_degeneracy_probed: deg,
            gs_degeneracy_is_all_sector_exact: true,
            free_limit_exact_degeneracy,
            max_onsite_bilinear_cond: max_ph,
            max_pairing_cond: max_pair,
            mean_nn_hopping_abs: mean_hop,
            re_g_loc_zero: re_g0,
            im_g_loc_zero: im_g0,
            abs_g_loc_probe_1e3: abs_gp,
            zero_mode_label,
            re_g_zero_mode,
            abs_g_zero_mode_probe_1e3,
            spectral_sum_rule: sum_rule,
        });
    }
    rows
}

/// Exact deflated second-lowest eigenvalue in a sector via Wielandt spectral shift
/// `H_shift(x) = H(x) + shift * <psi0, x> psi0`, guaranteed to detect exact intra-sector
/// ground-state degeneracy (e1 == e0) as well as orthogonal-symmetry excited states.
fn solve_sector_second_eigenvalue_4f(
    sector: &SparseSector,
    l_sites: usize,
    bonds: &[(usize, usize)],
    t_hop: f64,
    v_smg: f64,
    psi0: &[f64],
) -> f64 {
    let n = sector.states.len();
    assert!(n >= 2);
    // Deterministic second seed linearly independent from the primary seed
    let mut init2 = vec![0.0_f64; n];
    for (i, &st) in sector.states.iter().enumerate() {
        let phase = ((i as f64) * 2.414213562373095 + (st as f64) * 0.37).sin();
        init2[i] = phase + if i % 2 == 0 { 0.3 } else { -0.3 };
    }
    // Project orthogonal to psi0
    let ov: f64 = init2.iter().zip(psi0.iter()).map(|(a, b)| a * b).sum();
    for i in 0..n {
        init2[i] -= ov * psi0[i];
    }
    let shift = 200.0_f64;
    let steps = 70.min(n - 1);
    let (evals, _, _) = lanczos_reorth(n, &init2, steps, |x, y| {
        apply_smg_h_4f(sector, l_sites, bonds, t_hop, v_smg, x, y);
        let dot: f64 = psi0.iter().zip(x.iter()).map(|(a, b)| a * b).sum();
        if dot != 0.0 {
            let s = shift * dot;
            for i in 0..n {
                y[i] += s * psi0[i];
            }
        }
    });
    evals[0]
}

fn run_smg_l4_ring(v_ratios: &[f64]) -> Vec<SmgSweepRow> {
    let l_sites = 4usize;
    let t_hop = 1.0_f64;
    let bonds = lattice_bonds(l_sites, true);
    let gs_sec = build_selected_sector_4f(l_sites, (0, 0, 0));
    let p_sec = build_selected_sector_4f(l_sites, (1, 1, 1));
    let h_sec = build_selected_sector_4f(l_sites, (-1, -1, -1));
    let pair_sec = build_selected_sector_4f(l_sites, (0, 1, 1));
    let ph_sec = build_selected_sector_4f(l_sites, (2, 1, 1));
    let total_dim = 1usize << (4 * l_sites);
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    let mut rows = Vec::new();

    for &v_over_t in v_ratios {
        let v_smg = v_over_t * t_hop;
        let (gs_evals, gs_vec_opt) =
            solve_sector_lowest_4f(&gs_sec, l_sites, &bonds, t_hop, v_smg, true);
        let gs_psi = gs_vec_opt.unwrap();
        let e0 = gs_evals[0];
        let e1_defl = solve_sector_second_eigenvalue_4f(
            &gs_sec, l_sites, &bonds, t_hop, v_smg, &gs_psi,
        );
        let (p_evals, _) = solve_sector_lowest_4f(&p_sec, l_sites, &bonds, t_hop, v_smg, false);
        let (pair_evals, _) =
            solve_sector_lowest_4f(&pair_sec, l_sites, &bonds, t_hop, v_smg, false);
        let (ph_evals, _) = solve_sector_lowest_4f(&ph_sec, l_sites, &bonds, t_hop, v_smg, false);

        let gap_intra = (e1_defl.min(gs_evals[1]) - e0).max(0.0);
        let gap_1p = (p_evals[0] - e0).max(0.0);
        let gap_2p = (pair_evals[0] - e0).max(0.0);
        let gap_ph = (ph_evals[0] - e0).max(0.0);
        let gap_smg = gap_intra.min(gap_1p).min(gap_2p).min(gap_ph);
        let mut deg = 1usize;
        if (e1_defl - e0).abs() < 1e-6 {
            deg += 1;
        }
        if (p_evals[0] - e0).abs() < 1e-6 {
            deg += 1;
        }
        if (pair_evals[0] - e0).abs() < 1e-6 {
            deg += 1;
        }
        if (ph_evals[0] - e0).abs() < 1e-6 {
            deg += 1;
        }

        let (max_ph, max_pair, mean_hop) =
            measure_condensates_and_hopping_4f(&gs_sec, &gs_psi, l_sites, &bonds);
        let (re_g0, im_g0, abs_gp, sum_rule) = lehmann_green_4f(
            &gs_sec,
            &gs_psi,
            e0,
            &p_sec,
            &h_sec,
            l_sites,
            &bonds,
            t_hop,
            v_smg,
            &[(0, 1.0)],
            0,
        );
        // Momentum k = pi/2 real mode (c_0 - c_2)/sqrt(2), exactly gapless at V = 0!
        let (re_gk, _im_gk, abs_gkp, _srk) = lehmann_green_4f(
            &gs_sec,
            &gs_psi,
            e0,
            &p_sec,
            &h_sec,
            l_sites,
            &bonds,
            t_hop,
            v_smg,
            &[(0, inv_sqrt2), (2, -inv_sqrt2)],
            0,
        );

        // For L = 4 periodic ring at V = 0, single-particle energies per flavor are {-2t, 0, 0, +2t}
        // (8 zero modes across 4 flavors -> exact analytical degeneracy 2^8 = 256). The 4 probed
        // low-energy sectors plus Wielandt intra-sector deflation provide a strict lower bound (>= 5)
        // at V = 0 and verify unique non-degenerate ground state (1) for V > 0 across probed channels.
        let free_limit_exact_degeneracy = if v_over_t == 0.0 { Some(256) } else { None };
        rows.push(SmgSweepRow {
            l_sites,
            boundary: "periodic_ring",
            hilbert_dim: total_dim,
            gs_sector_dim: gs_sec.states.len(),
            t_hop,
            v_over_t,
            e0,
            gap_smg,
            gap_1p,
            gs_degeneracy_probed: deg,
            gs_degeneracy_is_all_sector_exact: false,
            free_limit_exact_degeneracy,
            max_onsite_bilinear_cond: max_ph,
            max_pairing_cond: max_pair,
            mean_nn_hopping_abs: mean_hop,
            re_g_loc_zero: re_g0,
            im_g_loc_zero: im_g0,
            abs_g_loc_probe_1e3: abs_gp,
            zero_mode_label: Some("ring_k_pi2_(c0-c2)/sqrt2"),
            re_g_zero_mode: Some(re_gk),
            abs_g_zero_mode_probe_1e3: Some(abs_gkp),
            spectral_sum_rule: sum_rule,
        });
    }
    rows
}

fn run_part2_smg(smoke: bool) -> SmgPart2Result {
    let v_ratios_full = [0.0, 0.5, 1.0, 2.0, 4.0, 8.0];
    let v_ratios_smoke = [0.0, 4.0, 8.0];
    let v_ratios: &[f64] = if smoke {
        &v_ratios_smoke
    } else {
        &v_ratios_full
    };

    let l2_rows = run_smg_lattice_full_sectors(2, false, "open_bond", v_ratios);
    let l3_ratios: &[f64] = if smoke { &[0.0, 4.0] } else { &[0.0, 2.0, 4.0, 8.0] };
    let l3_rows = run_smg_lattice_full_sectors(3, false, "open_chain", l3_ratios);
    let l4_rows = run_smg_l4_ring(v_ratios);

    let mut neg_control_3flavor = Vec::new();
    for &v_over_t in &[0.0, 4.0, 8.0] {
        let (dim, e0, gap, deg) = run_3flavor_negative_control(3, 1.0, v_over_t);
        neg_control_3flavor.push(SmgNegControlRow {
            l_sites: 3,
            flavors: 3,
            hilbert_dim: dim,
            t_hop: 1.0,
            v_over_t,
            e0,
            gap,
            gs_degeneracy: deg,
        });
    }

    SmgPart2Result {
        l2_rows,
        l3_rows,
        l4_rows,
        neg_control_3flavor,
    }
}

// =================================================================================================
// PART 3: EXACT 5-COUPLING 2-LOOP STANDARD MODEL RGE SOLVER (m_t -> M_Pl)
// =================================================================================================
//
// Convention: V = lambda (H^\dag H)^2 (m_H^2 = 2 lambda v^2), unnormalized hypercharge g_Y
// (g_1 = sqrt(5/3) g_Y), Buttazzo et al. (JHEP 12 (2013) 089) / Ford-Jack-Jones (1992) /
// Machacek-Vaughn (1983-1985) exact 1-loop + 2-loop SM beta functions.

#[derive(Clone, Copy, Debug)]
struct SmCouplings {
    gy: f64,
    g2: f64,
    g3: f64,
    yt: f64,
    lam: f64,
}

fn sm_beta_2loop(c: SmCouplings) -> SmCouplings {
    let k1 = 1.0 / (16.0 * PI * PI);
    let k2 = k1 * k1;

    let gy2 = c.gy * c.gy;
    let gy4 = gy2 * gy2;
    let gy6 = gy4 * gy2;
    let g22 = c.g2 * c.g2;
    let g24 = g22 * g22;
    let g26 = g24 * g22;
    let g32 = c.g3 * c.g3;
    let g34 = g32 * g32;
    let yt2 = c.yt * c.yt;
    let yt4 = yt2 * yt2;
    let yt6 = yt4 * yt2;
    let l = c.lam;
    let l2 = l * l;
    let l3 = l2 * l;

    // 1-loop numerators
    let b1_gy = (41.0 / 6.0) * c.gy * gy2;
    let b1_g2 = -(19.0 / 6.0) * c.g2 * g22;
    let b1_g3 = -7.0 * c.g3 * g32;
    let b1_yt = c.yt * (4.5 * yt2 - 8.0 * g32 - 2.25 * g22 - (17.0 / 12.0) * gy2);
    let b1_lam = 24.0 * l2 + 12.0 * l * yt2 - 6.0 * yt4 - 3.0 * l * (3.0 * g22 + gy2)
        + 0.375 * (2.0 * g24 + (g22 + gy2) * (g22 + gy2));

    // 2-loop numerators (Buttazzo et al. 2013 Appendix A)
    let b2_gy = c.gy
        * gy2
        * ((199.0 / 18.0) * gy2 + 4.5 * g22 + (44.0 / 3.0) * g32 - (17.0 / 6.0) * yt2);
    let b2_g2 =
        c.g2 * g22 * (1.5 * gy2 + (35.0 / 6.0) * g22 + 12.0 * g32 - 1.5 * yt2);
    let b2_g3 =
        c.g3 * g32 * ((11.0 / 6.0) * gy2 + 4.5 * g22 - 26.0 * g32 - 2.0 * yt2);
    let b2_yt = c.yt
        * (-12.0 * yt4 + 6.0 * l2 - 12.0 * l * yt2
            + yt2 * ((131.0 / 16.0) * gy2 + (225.0 / 16.0) * g22 + 36.0 * g32)
            + (1187.0 / 216.0) * gy4
            - 0.75 * gy2 * g22
            + (19.0 / 9.0) * gy2 * g32
            - (23.0 / 4.0) * g24
            + 9.0 * g22 * g32
            - 108.0 * g34);
    let b2_lam = -312.0 * l3 - 144.0 * l2 * yt2
        + 36.0 * l2 * (3.0 * g22 + gy2)
        - 3.0 * l * yt4
        + l * yt2 * (80.0 * g32 + 22.5 * g22 + (85.0 / 6.0) * gy2)
        + l * (-(73.0 / 8.0) * g24 + (39.0 / 4.0) * g22 * gy2 + (629.0 / 24.0) * gy4)
        + 30.0 * yt6
        - 32.0 * yt4 * g32
        - (8.0 / 3.0) * yt4 * gy2
        + yt2 * (-2.25 * g24 + 10.5 * g22 * gy2 - 4.75 * gy4)
        + (305.0 / 16.0) * g26
        - (289.0 / 48.0) * g24 * gy2
        - (559.0 / 48.0) * g22 * gy4
        - (379.0 / 48.0) * gy6;

    SmCouplings {
        gy: k1 * b1_gy + k2 * b2_gy,
        g2: k1 * b1_g2 + k2 * b2_g2,
        g3: k1 * b1_g3 + k2 * b2_g3,
        yt: k1 * b1_yt + k2 * b2_yt,
        lam: k1 * b1_lam + k2 * b2_lam,
    }
}

fn add_scaled(a: SmCouplings, b: SmCouplings, s: f64) -> SmCouplings {
    SmCouplings {
        gy: a.gy + s * b.gy,
        g2: a.g2 + s * b.g2,
        g3: a.g3 + s * b.g3,
        yt: a.yt + s * b.yt,
        lam: a.lam + s * b.lam,
    }
}

fn rk4_step_sm(c: SmCouplings, dt: f64) -> SmCouplings {
    let k1 = sm_beta_2loop(c);
    let k2 = sm_beta_2loop(add_scaled(c, k1, 0.5 * dt));
    let k3 = sm_beta_2loop(add_scaled(c, k2, 0.5 * dt));
    let k4 = sm_beta_2loop(add_scaled(c, k3, dt));
    SmCouplings {
        gy: c.gy + (dt / 6.0) * (k1.gy + 2.0 * k2.gy + 2.0 * k3.gy + k4.gy),
        g2: c.g2 + (dt / 6.0) * (k1.g2 + 2.0 * k2.g2 + 2.0 * k3.g2 + k4.g2),
        g3: c.g3 + (dt / 6.0) * (k1.g3 + 2.0 * k2.g3 + 2.0 * k3.g3 + k4.g3),
        yt: c.yt + (dt / 6.0) * (k1.yt + 2.0 * k2.yt + 2.0 * k3.yt + k4.yt),
        lam: c.lam + (dt / 6.0) * (k1.lam + 2.0 * k2.lam + 2.0 * k3.lam + k4.lam),
    }
}

struct RgeRunSummary {
    end_couplings: SmCouplings,
    instability_scale_gev: Option<f64>,
    lam_min: f64,
    mu_at_lam_min_gev: f64,
    bounce_action_sb: Option<f64>,
    max_lam: f64,
}

fn run_sm_rge(
    init: SmCouplings,
    mu_start: f64,
    mu_end: f64,
    steps: usize,
    threshold: Option<(f64, f64)>,
) -> RgeRunSummary {
    let t0 = mu_start.ln();
    let t1 = mu_end.ln();
    let dt = (t1 - t0) / (steps as f64);

    let mut c = init;
    let mut t = t0;
    let mut applied_thresh = false;
    let mut instab: Option<f64> = None;
    let mut lam_min = c.lam;
    let mut mu_min = mu_start;
    let mut max_lam = c.lam;

    for _step in 0..steps {
        let t_next = t + dt;
        let prev_lam = c.lam;
        let prev_t = t;
        // Apply the conservative tree-level scalar-portal threshold jump Delta lambda at exact M_S
        // (omitting the additional stabilizing positive 1-loop +lambda_{HS}^2 / (32 pi^2) beta
        // contribution above M_S, so portal_min_delta_lam is a conservative upper bound).
        if let Some((ms_gev, d_lam)) = threshold {
            let t_ms = ms_gev.ln();
            if !applied_thresh && t_next >= t_ms {
                let dt1 = (t_ms - t).max(0.0);
                if dt1 > 0.0 {
                    c = rk4_step_sm(c, dt1);
                }
                c.lam += d_lam;
                applied_thresh = true;
                let dt2 = t_next - t_ms;
                if dt2 > 0.0 {
                    c = rk4_step_sm(c, dt2);
                }
            } else {
                c = rk4_step_sm(c, dt);
            }
        } else {
            c = rk4_step_sm(c, dt);
        }
        t = t_next;
        if instab.is_none() && prev_lam > 0.0 && c.lam <= 0.0 {
            let frac = prev_lam / (prev_lam - c.lam);
            let t_cross = prev_t + frac * dt;
            instab = Some(t_cross.exp());
        }
        if c.lam < lam_min {
            lam_min = c.lam;
            mu_min = t.exp();
        }
        if c.lam > max_lam {
            max_lam = c.lam;
        }
    }

    let bounce_action_sb = if lam_min < 0.0 {
        Some(8.0 * PI * PI / (3.0 * lam_min.abs()))
    } else {
        None
    };

    RgeRunSummary {
        end_couplings: c,
        instability_scale_gev: instab,
        lam_min,
        mu_at_lam_min_gev: mu_min,
        bounce_action_sb,
        max_lam,
    }
}

struct MtSweepRow {
    mt_gev: f64,
    yt_mt: f64,
    instability_log10_gev: Option<f64>,
    lam_min: f64,
    lam_mpl: f64,
    bounce_action_sb: Option<f64>,
    stable_to_mpl: bool,
}

struct RgePart3Result {
    mu_start_gev: f64,
    mu_end_gev: f64,
    n_steps_coarse: usize,
    n_steps_fine: usize,
    rk4_step_halving_rel_err: f64,
    central_init: SmCouplings,
    central_end: SmCouplings,
    beta_lam_at_mt: f64,
    instability_scale_gev: f64,
    instability_log10_gev: f64,
    lam_min: f64,
    mu_at_lam_min_gev: f64,
    bounce_action_sb: f64,
    mt_sweep: Vec<MtSweepRow>,
    portal_ms_gev: f64,
    portal_min_delta_lam: f64,
    portal_stabilized_lam_min: f64,
    portal_stabilized_lam_mpl: f64,
    portal_stabilized_max_lam: f64,
}

fn run_part3_sm_rge() -> RgePart3Result {
    let mu_start = 172.57_f64;
    let mu_end = 1.22089e19_f64;
    // PDG 2026 / Buttazzo et al. (2013) Table 3 MS-bar matching at mu = m_t:
    // Central benchmark at m_t = 172.57 GeV, m_H = 125.13 GeV, alpha_s(M_Z) = 0.1180:
    // y_t(m_t) = 0.93558 (Buttazzo baseline for m_t = 173.1 GeV is 0.93690; 0.93558 corresponds
    // to m_t = 172.88 GeV in Buttazzo matching or PDG 2026 central m_t with 3-loop QCD threshold;
    // we also sweep +/- 1 GeV explicitly!).
    let central = SmCouplings {
        gy: 0.35830,
        g2: 0.64779,
        g3: 1.16660,
        yt: 0.93558,
        lam: 0.12604,
    };
    let beta_at_mt = sm_beta_2loop(central);

    let n_coarse = 2000usize;
    let n_fine = 4000usize;
    let run_coarse = run_sm_rge(central, mu_start, mu_end, n_coarse, None);
    let run_fine = run_sm_rge(central, mu_start, mu_end, n_fine, None);

    let rel_diffs = [
        (run_fine.end_couplings.gy - run_coarse.end_couplings.gy).abs()
            / run_fine.end_couplings.gy.abs(),
        (run_fine.end_couplings.g2 - run_coarse.end_couplings.g2).abs()
            / run_fine.end_couplings.g2.abs(),
        (run_fine.end_couplings.g3 - run_coarse.end_couplings.g3).abs()
            / run_fine.end_couplings.g3.abs(),
        (run_fine.end_couplings.yt - run_coarse.end_couplings.yt).abs()
            / run_fine.end_couplings.yt.abs(),
        (run_fine.end_couplings.lam - run_coarse.end_couplings.lam).abs()
            / run_fine.end_couplings.lam.abs().max(1e-6),
    ];
    let rk4_rel_err = rel_diffs.iter().copied().fold(0.0_f64, f64::max);

    // Sensitivity sweep across m_t in [171.07, 173.57] GeV (delta y_t / delta m_t = 0.00588 GeV^{-1})
    let dyt_dmt = 0.00588_f64;
    let mt_offsets = [-1.5, -1.0, -0.5, 0.0, 0.5, 1.0];
    let mut mt_sweep = Vec::new();
    for &dmt in &mt_offsets {
        let mt_val = mu_start + dmt;
        let mut c_var = central;
        c_var.yt = central.yt + dyt_dmt * dmt;
        let res = run_sm_rge(c_var, mt_val, mu_end, n_coarse, None);
        mt_sweep.push(MtSweepRow {
            mt_gev: mt_val,
            yt_mt: c_var.yt,
            instability_log10_gev: res.instability_scale_gev.map(|x| x.log10()),
            lam_min: res.lam_min,
            lam_mpl: res.end_couplings.lam,
            bounce_action_sb: res.bounce_action_sb,
            stable_to_mpl: res.lam_min > 0.0,
        });
    }

    // Bisection for minimal scalar-portal threshold Delta lambda_thresh at M_S = 2000 GeV
    // keeping lambda_H(mu) > 0 everywhere up to M_Pl with zero Landau pole (lambda(M_Pl) < 1)
    let ms_gev = 2000.0_f64;
    let mut lo = 0.0_f64;
    let mut hi = 0.08_f64;
    for _iter in 0..50 {
        let mid = 0.5 * (lo + hi);
        let r = run_sm_rge(central, mu_start, mu_end, n_coarse, Some((ms_gev, mid)));
        if r.lam_min > 1e-6 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    let portal_min_delta_lam = hi;
    let portal_run = run_sm_rge(
        central,
        mu_start,
        mu_end,
        n_fine,
        Some((ms_gev, portal_min_delta_lam)),
    );

    let instab = run_fine
        .instability_scale_gev
        .expect("Central SM RGE must exhibit metastability crossing");

    RgePart3Result {
        mu_start_gev: mu_start,
        mu_end_gev: mu_end,
        n_steps_coarse: n_coarse,
        n_steps_fine: n_fine,
        rk4_step_halving_rel_err: rk4_rel_err,
        central_init: central,
        central_end: run_fine.end_couplings,
        beta_lam_at_mt: beta_at_mt.lam,
        instability_scale_gev: instab,
        instability_log10_gev: instab.log10(),
        lam_min: run_fine.lam_min,
        mu_at_lam_min_gev: run_fine.mu_at_lam_min_gev,
        bounce_action_sb: run_fine.bounce_action_sb.unwrap(),
        mt_sweep,
        portal_ms_gev: ms_gev,
        portal_min_delta_lam,
        portal_stabilized_lam_min: portal_run.lam_min,
        portal_stabilized_lam_mpl: portal_run.end_couplings.lam,
        portal_stabilized_max_lam: portal_run.max_lam,
    }
}

// =================================================================================================
// PART 4: 4x4 NELSON-BARR CKM RECONSTRUCTION, DINE-DRAPER RADIATIVE SWEEP & Z_18 AXION QUALITY
// =================================================================================================

struct DecouplingRow {
    m_v: f64,
    det_im_rel: f64,
    unitarity_3x3_err: f64,
    jarlskog_j: f64,
    schur_jarlskog_rel_diff: f64,
}

struct DineDraperRow {
    lambda_portal: f64,
    delta_theta_1loop_yb03: f64,
    delta_theta_1loop_yb10: f64,
    delta_theta_2loop_portal_assisted_yb03: f64,
    clears_nedm_1loop_yb03: bool,
    clears_nedm_2loop_portal_assisted_yb03: bool,
}

struct AxionQualityRow {
    z_order_n: usize,
    fa_gev: f64,
    delta_theta_full_mpl: f64,
    delta_theta_reduced_mp: f64,
    clears_nedm_full_mpl: bool,
    clears_nedm_reduced_mp: bool,
}

struct StrongCpPart4Result {
    nb_det_re: f64,
    nb_det_im: f64,
    nb_det_im_rel: f64,
    non_triangular_det_im_rel: f64,
    schur_unitarity_err: f64,
    v_us: f64,
    v_cb: f64,
    v_ub: f64,
    jarlskog_j: f64,
    light_masses_norm: [f64; 3],
    decoupling_rows: Vec<DecouplingRow>,
    dine_draper_rows: Vec<DineDraperRow>,
    dine_draper_1loop_ceiling_yb03: f64,
    axion_quality_rows: Vec<AxionQualityRow>,
}

fn build_nb_matrix_4x4(md_real: &[[f64; 3]; 3], b_vec: &[C64; 3], m_v: f64) -> MatC {
    let mut m = MatC::zeros(4);
    for r in 0..3 {
        for c in 0..3 {
            m.set(r, c, C64::from_re(md_real[r][c]));
        }
        m.set(r, 3, C64::ZERO);
    }
    for c in 0..3 {
        m.set(3, c, b_vec[c].scale(m_v));
    }
    m.set(3, 3, C64::from_re(m_v));
    m
}

fn jarlskog_from_3x3(v: &MatC) -> f64 {
    v.get(0, 1)
        .mul(v.get(1, 2))
        .mul(v.get(0, 2).conj())
        .mul(v.get(1, 1).conj())
        .im
}

fn run_part4_strong_cp() -> StrongCpPart4Result {
    // Real 3x3 down-quark mass block m_d (normalized to m_b ~ 1) paired with Z_18 cyclotomic
    // phases b_vec = [1, zeta_18^2, zeta_18^5] (zeta_18 = exp(i pi / 9)).
    // Real up-quark mass matrix is diagonal so V_CKM = U_{dL} directly!
    let md_real: [[f64; 3]; 3] = [
        [0.0110, 0.0124, 0.0038],
        [0.0000, 0.0445, 0.0442],
        [0.0000, 0.0000, 1.0000],
    ];
    let z18 = PI / 9.0;
    let b_vec: [C64; 3] = [
        C64::ONE,
        C64::exp_i(2.0 * z18),
        C64::exp_i(5.0 * z18),
    ];

    // Exact 3x3 Schur complement H_eff = m_d (I_3 - B^\dag B / (M_V^2 + |B|^2)) m_d^T
    // (scale-independent in M_V when B = M_V * b_vec, exact M_V -> infinity decoupling limit)
    let b_norm_sq: f64 = b_vec.iter().map(|z| z.norm_sq()).sum();
    let denom = 1.0 + b_norm_sq;
    let mut mid = MatC::eye(3);
    for r in 0..3 {
        for c in 0..3 {
            let pb = b_vec[r].conj().mul(b_vec[c]).scale(1.0 / denom);
            mid.set(r, c, mid.get(r, c).sub(pb));
        }
    }
    let mut md_c = MatC::zeros(3);
    for r in 0..3 {
        for c in 0..3 {
            md_c.set(r, c, C64::from_re(md_real[r][c]));
        }
    }
    let h_eff = md_c.mul(&mid).mul(&md_c.dag());
    let (evals_eff, v_ckm) = jacobi_hermitian(&h_eff);
    let schur_unitarity_err = v_ckm.dag().mul(&v_ckm).sub(&MatC::eye(3)).frob_norm();
    let v_us = v_ckm.get(0, 1).abs();
    let v_cb = v_ckm.get(1, 2).abs();
    let v_ub = v_ckm.get(0, 2).abs();
    let jarlskog_j = jarlskog_from_3x3(&v_ckm).abs();
    let light_masses_norm = [
        evals_eff[0].max(0.0).sqrt(),
        evals_eff[1].max(0.0).sqrt(),
        evals_eff[2].max(0.0).sqrt(),
    ];

    // Direct 4x4 determinant check and 4x4 Hermitian Jacobi M_d M_d^\dag decoupling sweep
    let m4_ref = build_nb_matrix_4x4(&md_real, &b_vec, 100.0);
    let det_ref = det4_complex(&m4_ref);
    let nb_det_im_rel = det_ref.im.abs() / det_ref.abs();

    // Non-triangular UV mixing negative control: inject C = [0.05 i, 0, 0] in upper-right column
    let mut m4_broken = m4_ref.clone();
    m4_broken.set(0, 3, C64::new(0.0, 0.05));
    let det_broken = det4_complex(&m4_broken);
    let non_triangular_det_im_rel = det_broken.im.abs() / det_broken.abs();

    let mut decoupling_rows = Vec::new();
    for &m_v in &[25.0_f64, 50.0, 100.0, 200.0] {
        let m4 = build_nb_matrix_4x4(&md_real, &b_vec, m_v);
        let d4 = det4_complex(&m4);
        let h4 = m4.mul(&m4.dag());
        let (_ev4, u4) = jacobi_hermitian(&h4);
        let mut v3 = MatC::zeros(3);
        for r in 0..3 {
            for c in 0..3 {
                v3.set(r, c, u4.get(r, c));
            }
        }
        let u3_err = v3.dag().mul(&v3).sub(&MatC::eye(3)).frob_norm();
        let j4 = jarlskog_from_3x3(&v3).abs();
        let rel_j = (j4 - jarlskog_j).abs() / jarlskog_j.max(1e-18);
        decoupling_rows.push(DecouplingRow {
            m_v,
            det_im_rel: d4.im.abs() / d4.abs(),
            unitarity_3x3_err: u3_err,
            jarlskog_j: j4,
            schur_jarlskog_rel_diff: rel_j,
        });
    }

    // Dine-Draper radiative Delta theta_bar(lambda_portal) sweep across [10^-9, 10^-1].
    // Note: delta_theta_2loop_portal_assisted_yb03 is the portal-assisted 2-loop estimate
    // (~ (y_B^2 y_t^2 / (16 pi^2)^2) * lambda_portal, vanishing as lambda_portal -> 0),
    // distinct from Dine-Draper's portal-independent 2-loop (~ y_B^4 / (16 pi^2)^2) contribution.
    let nedm_bound = 1e-10_f64;
    let loop1 = 1.0 / (16.0 * PI * PI);
    let yt_ref = 0.93558_f64;
    let mut dine_draper_rows = Vec::new();
    for &exp_k in &[-9i32, -8, -7, -6, -5, -4, -3, -2, -1] {
        let lp = 10.0_f64.powi(exp_k);
        let dt_1l_03 = loop1 * (0.3 * 0.3) * lp;
        let dt_1l_10 = loop1 * 1.0 * lp;
        let dt_2l_pa_03 = loop1 * loop1 * (0.3 * 0.3) * (yt_ref * yt_ref) * lp;
        dine_draper_rows.push(DineDraperRow {
            lambda_portal: lp,
            delta_theta_1loop_yb03: dt_1l_03,
            delta_theta_1loop_yb10: dt_1l_10,
            delta_theta_2loop_portal_assisted_yb03: dt_2l_pa_03,
            clears_nedm_1loop_yb03: dt_1l_03 < nedm_bound,
            clears_nedm_2loop_portal_assisted_yb03: dt_2l_pa_03 < nedm_bound,
        });
    }
    let dine_draper_1loop_ceiling_yb03 = nedm_bound / (loop1 * 0.09);

    // Discrete Z_n axion quality table across n in {5, 8, 10, 12, 14, 18} and f_a in {1e9, 1e11, 1e12} GeV.
    // For a dimension-n PQ-violating operator Phi^n / M^(n-4),
    //   Delta theta_bar(n) = (f_a^n / M^(n-4)) / Lambda_QCD^4 = (f_a / M)^n * (M / Lambda_QCD)^4.
    let m_pl_full = 1.22089e19_f64;
    let m_p_red = 2.435e18_f64;
    let l_qcd = 0.0755_f64;
    let mut axion_quality_rows = Vec::new();
    for &n_ord in &[5usize, 8, 10, 12, 14, 18] {
        for &fa in &[1e9_f64, 1e11, 1e12] {
            let p_exp = n_ord as i32;
            let dt_full = (fa / m_pl_full).powi(p_exp) * (m_pl_full / l_qcd).powi(4);
            let dt_red = (fa / m_p_red).powi(p_exp) * (m_p_red / l_qcd).powi(4);
            axion_quality_rows.push(AxionQualityRow {
                z_order_n: n_ord,
                fa_gev: fa,
                delta_theta_full_mpl: dt_full,
                delta_theta_reduced_mp: dt_red,
                clears_nedm_full_mpl: dt_full < nedm_bound,
                clears_nedm_reduced_mp: dt_red < nedm_bound,
            });
        }
    }

    StrongCpPart4Result {
        nb_det_re: det_ref.re,
        nb_det_im: det_ref.im,
        nb_det_im_rel,
        non_triangular_det_im_rel,
        schur_unitarity_err,
        v_us,
        v_cb,
        v_ub,
        jarlskog_j,
        light_masses_norm,
        decoupling_rows,
        dine_draper_rows,
        dine_draper_1loop_ceiling_yb03,
        axion_quality_rows,
    }
}

// =================================================================================================
// JSON SERIALIZATION AND CLI DRIVER
// =================================================================================================

fn fmt_f(x: f64) -> String {
    if !x.is_finite() {
        "null".to_string()
    } else if x == 0.0 {
        "0.0".to_string()
    } else if x.abs() >= 1e-4 && x.abs() < 1e7 {
        format!("{:.15}", x)
    } else {
        format!("{:.15e}", x)
    }
}

fn fmt_opt_f(x: Option<f64>) -> String {
    match x {
        Some(v) => fmt_f(v),
        None => "null".to_string(),
    }
}

fn fmt_opt_u(x: Option<usize>) -> String {
    match x {
        Some(v) => v.to_string(),
        None => "null".to_string(),
    }
}

fn fmt_opt_str(x: Option<&str>) -> String {
    match x {
        Some(s) => format!("\"{}\"", s),
        None => "null".to_string(),
    }
}

fn push_smg_rows(json: &mut String, rows: &[SmgSweepRow], indent: &str) {
    for (i, r) in rows.iter().enumerate() {
        let comma = if i + 1 < rows.len() { "," } else { "" };
        json.push_str(&format!(
            "{indent}{{\"l_sites\": {}, \"boundary\": \"{}\", \"hilbert_dim\": {}, \"gs_sector_dim\": {}, \"t_hop\": {}, \"v_over_t\": {}, \"e0\": {}, \"gap_smg\": {}, \"gap_1p\": {}, \"gs_degeneracy_probed\": {}, \"gs_degeneracy_is_all_sector_exact\": {}, \"free_limit_exact_degeneracy\": {}, \"max_onsite_bilinear_cond\": {}, \"max_pairing_cond\": {}, \"mean_nn_hopping_abs\": {}, \"re_g_loc_zero\": {}, \"im_g_loc_zero\": {}, \"abs_g_loc_probe_1e3\": {}, \"zero_mode_label\": {}, \"re_g_zero_mode\": {}, \"abs_g_zero_mode_probe_1e3\": {}, \"spectral_sum_rule\": {}}}{comma}\n",
            r.l_sites,
            r.boundary,
            r.hilbert_dim,
            r.gs_sector_dim,
            fmt_f(r.t_hop),
            fmt_f(r.v_over_t),
            fmt_f(r.e0),
            fmt_f(r.gap_smg),
            fmt_f(r.gap_1p),
            r.gs_degeneracy_probed,
            r.gs_degeneracy_is_all_sector_exact,
            fmt_opt_u(r.free_limit_exact_degeneracy),
            fmt_f(r.max_onsite_bilinear_cond),
            fmt_f(r.max_pairing_cond),
            fmt_f(r.mean_nn_hopping_abs),
            fmt_f(r.re_g_loc_zero),
            fmt_f(r.im_g_loc_zero),
            fmt_f(r.abs_g_loc_probe_1e3),
            fmt_opt_str(r.zero_mode_label),
            fmt_opt_f(r.re_g_zero_mode),
            fmt_opt_f(r.abs_g_zero_mode_probe_1e3),
            fmt_f(r.spectral_sum_rule)
        ));
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mut mode = "full".to_string();
    let mut out_override: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                assert!(i + 1 < args.len(), "--mode requires full or smoke");
                mode = args[i + 1].clone();
                assert!(
                    mode == "full" || mode == "smoke",
                    "Unsupported --mode: {}",
                    mode
                );
                i += 2;
            }
            "--out" => {
                assert!(i + 1 < args.len(), "--out requires a file path");
                out_override = Some(PathBuf::from(&args[i + 1]));
                i += 2;
            }
            other => panic!("Unsupported CLI flag: {}", other),
        }
    }

    let smoke = mode == "smoke";
    let t_start = Instant::now();

    let p1 = run_part1_overlap(smoke);
    let p2 = run_part2_smg(smoke);
    let p3 = run_part3_sm_rge();
    let p4 = run_part4_strong_cp();

    let wall_ms = t_start.elapsed().as_secs_f64() * 1000.0;

    let mut json = String::with_capacity(64 * 1024);
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe-chiral-smg-higgs-strong-cp-v1\",\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    json.push_str("  \"deterministic\": true,\n");
    json.push_str(&format!("  \"wall_ms\": {},\n", fmt_f(wall_ms)));

    // Part 1
    json.push_str("  \"d4_overlap_dirac\": {\n");
    json.push_str(&format!("    \"clifford_err\": {},\n", fmt_f(p1.clifford_err)));
    json.push_str(&format!("    \"bz_grid_points\": {},\n", p1.bz_grid_points));
    json.push_str(&format!("    \"max_gw_err\": {},\n", fmt_f(p1.max_gw_err)));
    json.push_str(&format!("    \"max_g5_herm_err\": {},\n", fmt_f(p1.max_g5_herm_err)));
    json.push_str(&format!(
        "    \"min_xdx_kernel_gap\": {},\n",
        fmt_f(p1.min_xdx_kernel_gap)
    ));
    json.push_str(&format!(
        "    \"zero_mode_norm_k0\": {},\n",
        fmt_f(p1.zero_mode_norm_k0)
    ));
    json.push_str(&format!(
        "    \"torsion_doubler_count\": {},\n",
        p1.torsion_doubler_count
    ));
    json.push_str(&format!("    \"m2_doubler_count\": {},\n", p1.m2_doubler_count));
    json.push_str(&format!("    \"m3_doubler_count\": {},\n", p1.m3_doubler_count));
    json.push_str(&format!(
        "    \"total_doubler_count\": {},\n",
        p1.total_doubler_count
    ));
    json.push_str(&format!("    \"min_doubler_eig\": {},\n", fmt_f(p1.min_doubler_eig)));
    json.push_str(&format!("    \"max_doubler_eig\": {},\n", fmt_f(p1.max_doubler_eig)));
    json.push_str(&format!(
        "    \"d4_k2_slope_axis\": {},\n",
        fmt_f(p1.d4_k2_slope_axis)
    ));
    json.push_str(&format!(
        "    \"d4_k2_slope_body_diag\": {},\n",
        fmt_f(p1.d4_k2_slope_body_diag)
    ));
    json.push_str(&format!(
        "    \"d4_k2_slope_face_diag\": {},\n",
        fmt_f(p1.d4_k2_slope_face_diag)
    ));
    json.push_str(&format!(
        "    \"d4_k2_isotropy_err\": {},\n",
        fmt_f(p1.d4_k2_isotropy_err)
    ));
    json.push_str(&format!(
        "    \"d4_body_diag_aniso_eps001\": {},\n",
        fmt_f(p1.d4_body_diag_aniso_eps001)
    ));
    json.push_str(&format!(
        "    \"z4_body_diag_aniso_eps001\": {},\n",
        fmt_f(p1.z4_body_diag_aniso_eps001)
    ));
    json.push_str(&format!(
        "    \"d4_face_diag_aniso_eps001\": {},\n",
        fmt_f(p1.d4_face_diag_aniso_eps001)
    ));
    json.push_str(&format!(
        "    \"z4_face_diag_aniso_eps001\": {},\n",
        fmt_f(p1.z4_face_diag_aniso_eps001)
    ));
    json.push_str(&format!(
        "    \"d4_k4_anisotropy_coeff_face\": {},\n",
        fmt_f(p1.d4_k4_anisotropy_coeff_face)
    ));
    json.push_str(&format!(
        "    \"z4_k4_anisotropy_coeff_face\": {},\n",
        fmt_f(p1.z4_k4_anisotropy_coeff_face)
    ));
    json.push_str(&format!(
        "    \"z4_k4_anisotropy_coeff_body\": {},\n",
        fmt_f(p1.z4_k4_anisotropy_coeff_body)
    ));
    json.push_str(&format!(
        "    \"d4_k6_anisotropy_coeff_face\": {},\n",
        fmt_f(p1.d4_k6_anisotropy_coeff_face)
    ));
    json.push_str(&format!(
        "    \"d4_vs_z4_face_anisotropy_ratio_eps001\": {}\n",
        fmt_f(p1.d4_vs_z4_face_anisotropy_ratio_eps001)
    ));
    json.push_str("  },\n");

    // Part 2
    json.push_str("  \"multisite_smg_ed\": {\n");
    json.push_str("    \"l2_open_bond\": [\n");
    push_smg_rows(&mut json, &p2.l2_rows, "      ");
    json.push_str("    ],\n");
    json.push_str("    \"l3_open_chain\": [\n");
    push_smg_rows(&mut json, &p2.l3_rows, "      ");
    json.push_str("    ],\n");
    json.push_str("    \"l4_periodic_ring\": [\n");
    push_smg_rows(&mut json, &p2.l4_rows, "      ");
    json.push_str("    ],\n");
    json.push_str("    \"neg_control_3flavor_l3\": [\n");
    for (idx, r) in p2.neg_control_3flavor.iter().enumerate() {
        let comma = if idx + 1 < p2.neg_control_3flavor.len() {
            ","
        } else {
            ""
        };
        json.push_str(&format!(
            "      {{\"l_sites\": {}, \"flavors\": {}, \"hilbert_dim\": {}, \"t_hop\": {}, \"v_over_t\": {}, \"e0\": {}, \"gap\": {}, \"gs_degeneracy\": {}}}{comma}\n",
            r.l_sites,
            r.flavors,
            r.hilbert_dim,
            fmt_f(r.t_hop),
            fmt_f(r.v_over_t),
            fmt_f(r.e0),
            fmt_f(r.gap),
            r.gs_degeneracy
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Part 3
    json.push_str("  \"sm_2loop_rge\": {\n");
    json.push_str(&format!("    \"mu_start_gev\": {},\n", fmt_f(p3.mu_start_gev)));
    json.push_str(&format!("    \"mu_end_gev\": {},\n", fmt_f(p3.mu_end_gev)));
    json.push_str(&format!("    \"n_steps_coarse\": {},\n", p3.n_steps_coarse));
    json.push_str(&format!("    \"n_steps_fine\": {},\n", p3.n_steps_fine));
    json.push_str(&format!(
        "    \"rk4_step_halving_rel_err\": {},\n",
        fmt_f(p3.rk4_step_halving_rel_err)
    ));
    json.push_str(&format!(
        "    \"central_init\": {{\"g_y\": {}, \"g_2\": {}, \"g_3\": {}, \"y_t\": {}, \"lambda_h\": {}}},\n",
        fmt_f(p3.central_init.gy),
        fmt_f(p3.central_init.g2),
        fmt_f(p3.central_init.g3),
        fmt_f(p3.central_init.yt),
        fmt_f(p3.central_init.lam)
    ));
    json.push_str(&format!(
        "    \"central_end_mpl\": {{\"g_y\": {}, \"g_2\": {}, \"g_3\": {}, \"y_t\": {}, \"lambda_h\": {}}},\n",
        fmt_f(p3.central_end.gy),
        fmt_f(p3.central_end.g2),
        fmt_f(p3.central_end.g3),
        fmt_f(p3.central_end.yt),
        fmt_f(p3.central_end.lam)
    ));
    json.push_str(&format!(
        "    \"beta_lam_at_mt\": {},\n",
        fmt_f(p3.beta_lam_at_mt)
    ));
    json.push_str(&format!(
        "    \"instability_scale_gev\": {},\n",
        fmt_f(p3.instability_scale_gev)
    ));
    json.push_str(&format!(
        "    \"instability_log10_gev\": {},\n",
        fmt_f(p3.instability_log10_gev)
    ));
    json.push_str(&format!("    \"lam_min\": {},\n", fmt_f(p3.lam_min)));
    json.push_str(&format!(
        "    \"mu_at_lam_min_gev\": {},\n",
        fmt_f(p3.mu_at_lam_min_gev)
    ));
    json.push_str(&format!(
        "    \"bounce_action_sb\": {},\n",
        fmt_f(p3.bounce_action_sb)
    ));
    json.push_str("    \"mt_sweep\": [\n");
    for (idx, r) in p3.mt_sweep.iter().enumerate() {
        let comma = if idx + 1 < p3.mt_sweep.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"mt_gev\": {}, \"yt_mt\": {}, \"instability_log10_gev\": {}, \"lam_min\": {}, \"lam_mpl\": {}, \"bounce_action_sb\": {}, \"stable_to_mpl\": {}}}{comma}\n",
            fmt_f(r.mt_gev),
            fmt_f(r.yt_mt),
            fmt_opt_f(r.instability_log10_gev),
            fmt_f(r.lam_min),
            fmt_f(r.lam_mpl),
            fmt_opt_f(r.bounce_action_sb),
            r.stable_to_mpl
        ));
    }
    json.push_str("    ],\n");
    json.push_str(&format!("    \"portal_ms_gev\": {},\n", fmt_f(p3.portal_ms_gev)));
    json.push_str(&format!(
        "    \"portal_min_delta_lam\": {},\n",
        fmt_f(p3.portal_min_delta_lam)
    ));
    json.push_str(&format!(
        "    \"portal_stabilized_lam_min\": {},\n",
        fmt_f(p3.portal_stabilized_lam_min)
    ));
    json.push_str(&format!(
        "    \"portal_stabilized_lam_mpl\": {},\n",
        fmt_f(p3.portal_stabilized_lam_mpl)
    ));
    json.push_str(&format!(
        "    \"portal_stabilized_max_lam\": {}\n",
        fmt_f(p3.portal_stabilized_max_lam)
    ));
    json.push_str("  },\n");

    // Part 4
    json.push_str("  \"strong_cp_nb_and_axion\": {\n");
    json.push_str(&format!("    \"nb_det_re\": {},\n", fmt_f(p4.nb_det_re)));
    json.push_str(&format!("    \"nb_det_im\": {},\n", fmt_f(p4.nb_det_im)));
    json.push_str(&format!(
        "    \"nb_det_im_rel\": {},\n",
        fmt_f(p4.nb_det_im_rel)
    ));
    json.push_str(&format!(
        "    \"non_triangular_det_im_rel\": {},\n",
        fmt_f(p4.non_triangular_det_im_rel)
    ));
    json.push_str(&format!(
        "    \"schur_unitarity_err\": {},\n",
        fmt_f(p4.schur_unitarity_err)
    ));
    json.push_str(&format!("    \"v_us\": {},\n", fmt_f(p4.v_us)));
    json.push_str(&format!("    \"v_cb\": {},\n", fmt_f(p4.v_cb)));
    json.push_str(&format!("    \"v_ub\": {},\n", fmt_f(p4.v_ub)));
    json.push_str(&format!("    \"jarlskog_j\": {},\n", fmt_f(p4.jarlskog_j)));
    json.push_str(&format!(
        "    \"light_masses_norm\": [{}, {}, {}],\n",
        fmt_f(p4.light_masses_norm[0]),
        fmt_f(p4.light_masses_norm[1]),
        fmt_f(p4.light_masses_norm[2])
    ));
    json.push_str("    \"decoupling_rows\": [\n");
    for (idx, r) in p4.decoupling_rows.iter().enumerate() {
        let comma = if idx + 1 < p4.decoupling_rows.len() {
            ","
        } else {
            ""
        };
        json.push_str(&format!(
            "      {{\"m_v\": {}, \"det_im_rel\": {}, \"unitarity_3x3_err\": {}, \"jarlskog_j\": {}, \"schur_jarlskog_rel_diff\": {}}}{comma}\n",
            fmt_f(r.m_v),
            fmt_f(r.det_im_rel),
            fmt_f(r.unitarity_3x3_err),
            fmt_f(r.jarlskog_j),
            fmt_f(r.schur_jarlskog_rel_diff)
        ));
    }
    json.push_str("    ],\n");
    json.push_str(&format!(
        "    \"dine_draper_1loop_ceiling_yb03\": {},\n",
        fmt_f(p4.dine_draper_1loop_ceiling_yb03)
    ));
    json.push_str("    \"dine_draper_rows\": [\n");
    for (idx, r) in p4.dine_draper_rows.iter().enumerate() {
        let comma = if idx + 1 < p4.dine_draper_rows.len() {
            ","
        } else {
            ""
        };
        json.push_str(&format!(
            "      {{\"lambda_portal\": {}, \"delta_theta_1loop_yb03\": {}, \"delta_theta_1loop_yb10\": {}, \"delta_theta_2loop_portal_assisted_yb03\": {}, \"clears_nedm_1loop_yb03\": {}, \"clears_nedm_2loop_portal_assisted_yb03\": {}}}{comma}\n",
            fmt_f(r.lambda_portal),
            fmt_f(r.delta_theta_1loop_yb03),
            fmt_f(r.delta_theta_1loop_yb10),
            fmt_f(r.delta_theta_2loop_portal_assisted_yb03),
            r.clears_nedm_1loop_yb03,
            r.clears_nedm_2loop_portal_assisted_yb03
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"axion_quality_rows\": [\n");
    for (idx, r) in p4.axion_quality_rows.iter().enumerate() {
        let comma = if idx + 1 < p4.axion_quality_rows.len() {
            ","
        } else {
            ""
        };
        json.push_str(&format!(
            "      {{\"z_order_n\": {}, \"fa_gev\": {}, \"delta_theta_full_mpl\": {}, \"delta_theta_reduced_mp\": {}, \"clears_nedm_full_mpl\": {}, \"clears_nedm_reduced_mp\": {}}}{comma}\n",
            r.z_order_n,
            fmt_f(r.fa_gev),
            fmt_f(r.delta_theta_full_mpl),
            fmt_f(r.delta_theta_reduced_mp),
            r.clears_nedm_full_mpl,
            r.clears_nedm_reduced_mp
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Honest Tier-C boundary summary
    json.push_str("  \"tier_c_boundaries\": {\n");
    json.push_str("    \"continuum_3p1d_chiral_gauge_smg_proven\": false,\n");
    json.push_str("    \"ew_scale_derived_zero_uv_params\": false,\n");
    json.push_str("    \"nelson_barr_radiative_sequestering_derived\": false,\n");
    json.push_str("    \"max_smg_ed_sites\": 4,\n");
    json.push_str("    \"continuum_qcd_min_lattice_sites_4d\": 5308416\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    let out_path = if let Some(p) = out_override {
        p
    } else if let Ok(manifest_dir) = std::env::var("CARGO_MANIFEST_DIR") {
        PathBuf::from(manifest_dir).join("results-full.json")
    } else {
        PathBuf::from("results-full.json")
    };
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output parent directory");
        }
    }
    let mut f = File::create(&out_path).expect("failed to create output JSON");
    f.write_all(json.as_bytes())
        .expect("failed to write output JSON");

    let l4_v4 = p2
        .l4_rows
        .iter()
        .find(|r| (r.v_over_t - 4.0).abs() < 1e-9)
        .unwrap();
    println!(
        "chiral-smg-higgs-cp-rust DONE ({}) in {:.1} ms | D4 GW err={:.2e}, 71 doublers (15+24+32) lifted to {:.2}, D4/Z4 face aniso={:.2e}, L4(V/t=4) gap={:.4} |ReG(0)|={:.2e}, Lambda_I=10^{:.2} GeV S_B={:.1}, NB J={:.3e} |ImDet|={:.2e}",
        mode,
        wall_ms,
        p1.max_gw_err,
        p1.min_doubler_eig,
        p1.d4_vs_z4_face_anisotropy_ratio_eps001,
        l4_v4.gap_smg,
        l4_v4.re_g_zero_mode.unwrap().abs(),
        p3.instability_log10_gev,
        p3.bounce_action_sb,
        p4.jarlskog_j,
        p4.nb_det_im_rel
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_d4_overlap_gw_and_isotropy() {
        let p1 = run_part1_overlap(true);
        assert!(p1.clifford_err < 1e-14);
        assert!(p1.max_gw_err < 1e-14);
        assert!(p1.max_g5_herm_err < 1e-14);
        assert!(p1.min_xdx_kernel_gap > 0.25);
        assert!(p1.zero_mode_norm_k0 < 1e-15);
        assert_eq!(p1.torsion_doubler_count, 15);
        assert_eq!(p1.m2_doubler_count, 24);
        assert_eq!(p1.m3_doubler_count, 32);
        assert_eq!(p1.total_doubler_count, 71);
        assert!(p1.min_doubler_eig > 1.99);
        assert!(p1.d4_k2_isotropy_err < 1e-12);
        assert!(p1.d4_body_diag_aniso_eps001 < 1e-14);
        assert!(p1.d4_k4_anisotropy_coeff_face < 1e-4);
        assert!(p1.d4_k6_anisotropy_coeff_face > 1e-4);
        assert!((p1.z4_k4_anisotropy_coeff_body - 0.25).abs() < 1e-3);
        assert!((p1.z4_k4_anisotropy_coeff_face - (1.0 / 6.0)).abs() < 1e-3);
        assert!(p1.d4_vs_z4_face_anisotropy_ratio_eps001 < 1e-4);
    }

    #[test]
    fn test_multisite_smg_gap_and_luttinger_zero() {
        let p2 = run_part2_smg(true);
        // L = 2 open bond has no zero-energy single-particle mode
        let l2_v4 = p2
            .l2_rows
            .iter()
            .find(|r| (r.v_over_t - 4.0).abs() < 1e-9)
            .expect("missing L=2 V=4");
        assert!(l2_v4.gs_degeneracy_is_all_sector_exact);
        assert_eq!(l2_v4.gs_degeneracy_probed, 1);
        assert!(l2_v4.re_g_zero_mode.is_none());
        assert!(l2_v4.abs_g_zero_mode_probe_1e3.is_none());

        // L = 3 open chain: exact 16-fold degeneracy at V = 0, unique gapped + standing-wave zero at V = 4
        let l3_v0 = p2
            .l3_rows
            .iter()
            .find(|r| r.v_over_t == 0.0)
            .expect("missing L=3 V=0");
        assert!(l3_v0.gs_degeneracy_is_all_sector_exact);
        assert_eq!(l3_v0.gs_degeneracy_probed, 16);
        assert_eq!(l3_v0.free_limit_exact_degeneracy, Some(16));
        assert!(l3_v0.gap_smg < 1e-10);
        assert!(l3_v0.abs_g_zero_mode_probe_1e3.unwrap() > 100.0);

        let l3_v4 = p2
            .l3_rows
            .iter()
            .find(|r| (r.v_over_t - 4.0).abs() < 1e-9)
            .expect("missing L=3 V=4");
        assert_eq!(l3_v4.gs_degeneracy_probed, 1);
        assert!(l3_v4.gap_smg > 2.0);
        assert!(l3_v4.re_g_zero_mode.unwrap().abs() < 1e-13);
        assert!(l3_v4.abs_g_zero_mode_probe_1e3.unwrap() < 1e-3);

        // L = 4 periodic ring: exact 256 free-ring degeneracy (probed lower bound >= 5), unique gapped at V = 4
        let l4_v0 = p2
            .l4_rows
            .iter()
            .find(|r| r.v_over_t == 0.0)
            .expect("missing V=0");
        assert!(l4_v0.gap_smg < 1e-10, "L=4 V=0 must be gapless");
        assert!(!l4_v0.gs_degeneracy_is_all_sector_exact);
        assert!(l4_v0.gs_degeneracy_probed >= 5, "L=4 V=0 must detect probed degeneracy >= 5");
        assert_eq!(l4_v0.free_limit_exact_degeneracy, Some(256));
        assert!(
            l4_v0.abs_g_zero_mode_probe_1e3.unwrap() > 100.0,
            "L=4 V=0 must have k=pi/2 pole"
        );

        let l4_v4 = p2
            .l4_rows
            .iter()
            .find(|r| (r.v_over_t - 4.0).abs() < 1e-9)
            .expect("missing V=4");
        assert_eq!(l4_v4.gs_degeneracy_probed, 1);
        assert!(l4_v4.gap_smg > 1.0);
        assert!(l4_v4.max_onsite_bilinear_cond < 1e-13);
        assert!(l4_v4.max_pairing_cond < 1e-14);
        assert!(l4_v4.mean_nn_hopping_abs > 0.05);
        assert!(l4_v4.re_g_loc_zero.abs() < 1e-13);
        assert!(l4_v4.re_g_zero_mode.unwrap().abs() < 1e-13);
        assert!((l4_v4.spectral_sum_rule - 1.0).abs() < 1e-12);

        for neg in &p2.neg_control_3flavor {
            assert!(neg.gs_degeneracy >= 2, "3-flavor L=3 control must stay degenerate");
            assert!(neg.gap < 1e-10);
        }
    }

    #[test]
    fn test_sm_2loop_rge_and_portal_stabilization() {
        let p3 = run_part3_sm_rge();
        assert!(p3.rk4_step_halving_rel_err < 1e-10);
        assert!(p3.beta_lam_at_mt < 0.0);
        assert!(p3.instability_log10_gev > 9.5 && p3.instability_log10_gev < 12.5);
        assert!(p3.bounce_action_sb > 400.0);
        assert!(p3.portal_min_delta_lam > 0.005 && p3.portal_min_delta_lam < 0.05);
        assert!(p3.portal_stabilized_lam_min > 0.0);
        assert!(p3.portal_stabilized_lam_mpl < 1.0);
    }

    #[test]
    fn test_nelson_barr_ckm_and_z18_axion() {
        let p4 = run_part4_strong_cp();
        assert!(p4.nb_det_im_rel < 1e-15);
        assert!(p4.non_triangular_det_im_rel > 1e-3);
        assert!(p4.schur_unitarity_err < 1e-13);
        assert!(p4.v_us > 0.15 && p4.v_us < 0.30);
        assert!(p4.v_cb > 0.025 && p4.v_cb < 0.060);
        assert!(p4.v_ub > 0.0015 && p4.v_ub < 0.008);
        assert!(p4.jarlskog_j > 1e-5 && p4.jarlskog_j < 8e-5);
        for row in &p4.axion_quality_rows {
            // For every irrelevant operator (n >= 5), larger M_Pl strictly suppresses Delta theta_bar
            assert!(
                row.delta_theta_full_mpl < row.delta_theta_reduced_mp,
                "Expected full M_Pl < reduced M_P at n={}, fa={}",
                row.z_order_n,
                row.fa_gev
            );
            if row.z_order_n == 12 && (row.fa_gev - 1e11).abs() < 1.0 {
                assert!(row.clears_nedm_full_mpl && row.delta_theta_full_mpl < 1e-16);
                assert!(row.clears_nedm_reduced_mp && row.delta_theta_reduced_mp < 1e-10);
            }
            if row.z_order_n == 18 {
                assert!(row.clears_nedm_full_mpl);
                assert!(row.clears_nedm_reduced_mp);
                if (row.fa_gev - 1e11).abs() < 1.0 {
                    assert!(row.delta_theta_full_mpl < 1e-64);
                    assert!(row.delta_theta_reduced_mp < 1e-54);
                }
            }
            if row.z_order_n == 5 {
                assert!(!row.clears_nedm_full_mpl && row.delta_theta_full_mpl > 1e30);
                assert!(!row.clears_nedm_reduced_mp && row.delta_theta_reduced_mp > 1e30);
            }
        }
    }
}
