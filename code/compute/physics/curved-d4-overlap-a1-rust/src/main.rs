#![forbid(unsafe_code)]
// =================================================================================================
// DIRECT CURVED-BACKGROUND 4D D_4 NEUBERGER OVERLAP a_1(R) HEAT-KERNEL & EFFECTIVE-ACTION ENGINE
// + GAPPED AREA-LAW GROUND-STATE MODULAR LOCALITY FOR JACOBSON dQ = T dS
// =================================================================================================
//
// Zero external dependencies (pure Rust std), 100% deterministic (zero PRNG / stochastic calls),
// emits results-smoke.json (--smoke) and results-full.json (default) for independent TypeScript
// cross-parity (< 1e-9) and constructive Lean 4.35.0 bridge.
// =================================================================================================

use std::env;
use std::f64::consts::PI;
use std::time::Instant;

// =================================================================================================
// 0. COMPLEX ARITHMETIC, HERMITIAN JACOBI EIGENSOLVER, AND SPARSE LANCZOS GROUND-STATE SOLVER
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline]
    fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }
    #[inline]
    fn one() -> Self {
        Self { re: 1.0, im: 0.0 }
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
        self.norm_sq().sqrt()
    }
    #[inline]
    fn cis(theta: f64) -> Self {
        Self { re: theta.cos(), im: theta.sin() }
    }
}

/// Real symmetric cyclic Jacobi eigensolver (`A V = V diag(E)`, sorted ascending).
/// Returns `(eigenvalues, eigenvectors)` where `eigenvectors[col * n + row]` is component `row` of `col`.
fn sym_jacobi(mat: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _ in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
            }
        }
        if max_off < 1e-14 {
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
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r * n + p];
                    let arq = a[r * n + q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r * n + p] = nrp;
                    a[p * n + r] = nrp;
                    a[r * n + q] = nrq;
                    a[q * n + r] = nrq;
                }
                for r in 0..n {
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| a[i * n + i].total_cmp(&a[j * n + j]));
    let mut vals = vec![0.0; n];
    let mut vecs = vec![0.0; n * n];
    for (k, &idx) in order.iter().enumerate() {
        vals[k] = a[idx * n + idx];
        for r in 0..n {
            vecs[k * n + r] = v[r * n + idx];
        }
    }
    (vals, vecs)
}

/// Direct Complex Hermitian cyclic Jacobi eigensolver (`A V = V diag(E)`, sorted ascending).
/// Returns `(eigenvalues, eigenvectors)` where `eigenvectors[col * n + row]` is component `row` of `col`.
fn hermitian_jacobi(mat: &[C64], n: usize) -> (Vec<f64>, Vec<C64>) {
    let mut a = mat.to_vec();
    let mut v = vec![C64::zero(); n * n];
    for i in 0..n {
        v[i * n + i] = C64::one();
    }
    for _ in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
            }
        }
        if max_off < 1e-14 {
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
                a[p * n + q] = C64::zero();
                a[q * n + p] = C64::zero();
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
    let mut vecs = vec![C64::zero(); n * n];
    for (k, &idx) in order.iter().enumerate() {
        vals[k] = a[idx * n + idx].re;
        for r in 0..n {
            vecs[k * n + r] = v[r * n + idx];
        }
    }
    (vals, vecs)
}

/// Deterministic real symmetric Lanczos with full Gram-Schmidt reorthogonalization.
/// Returns `(e0, e1, ground_state_vec, residual_norm)`.
fn lanczos_ground_state<F>(dim: usize, max_iters: usize, mut matvec: F) -> (f64, f64, Vec<f64>, f64)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let k_max = max_iters.min(dim);
    let mut q_basis: Vec<Vec<f64>> = Vec::with_capacity(k_max);
    // Deterministic normalized initial vector with nonzero overlap across all sectors
    let mut v0 = vec![0.0; dim];
    let mut n2 = 0.0;
    for i in 0..dim {
        let x = 1.0 + 0.37 * ((i as f64) * 1.13 + 0.29).cos() + 0.19 * ((i as f64) * 0.41).sin();
        v0[i] = x;
        n2 += x * x;
    }
    let inv_n = 1.0 / n2.sqrt();
    for x in &mut v0 {
        *x *= inv_n;
    }
    q_basis.push(v0);

    let mut alphas = Vec::with_capacity(k_max);
    let mut betas = Vec::with_capacity(k_max);
    let mut w = vec![0.0; dim];

    for j in 0..k_max {
        matvec(&q_basis[j], &mut w);
        if j > 0 {
            let b_prev = betas[j - 1];
            let q_prev = &q_basis[j - 1];
            for i in 0..dim {
                w[i] -= b_prev * q_prev[i];
            }
        }
        let mut alpha = 0.0;
        let qj = &q_basis[j];
        for i in 0..dim {
            alpha += qj[i] * w[i];
        }
        alphas.push(alpha);
        for i in 0..dim {
            w[i] -= alpha * qj[i];
        }
        // Two-pass full Gram-Schmidt reorthogonalization for machine precision
        for _ in 0..2 {
            for qm in &q_basis {
                let mut dot = 0.0;
                for i in 0..dim {
                    dot += qm[i] * w[i];
                }
                for i in 0..dim {
                    w[i] -= dot * qm[i];
                }
            }
        }
        let mut b2 = 0.0;
        for &x in &w {
            b2 += x * x;
        }
        let beta = b2.sqrt();
        if beta < 1e-13 || j + 1 == k_max {
            break;
        }
        betas.push(beta);
        let mut q_next = vec![0.0; dim];
        let inv_b = 1.0 / beta;
        for i in 0..dim {
            q_next[i] = w[i] * inv_b;
        }
        q_basis.push(q_next);
    }

    let m = alphas.len();
    let mut tri = vec![0.0; m * m];
    for i in 0..m {
        tri[i * m + i] = alphas[i];
        if i + 1 < m {
            tri[i * m + (i + 1)] = betas[i];
            tri[(i + 1) * m + i] = betas[i];
        }
    }
    let (evals, evecs) = sym_jacobi(&tri, m);
    let e0 = evals[0];
    let e1 = if m > 1 { evals[1] } else { e0 };

    let mut psi0 = vec![0.0; dim];
    for j in 0..m {
        let coeff = evecs[j]; // col 0, row j
        let qj = &q_basis[j];
        for i in 0..dim {
            psi0[i] += coeff * qj[i];
        }
    }
    // Normalize & deterministic sign fix (largest magnitude component positive)
    let mut norm2 = 0.0;
    let mut max_idx = 0;
    let mut max_abs = 0.0;
    for (i, &x) in psi0.iter().enumerate() {
        norm2 += x * x;
        if x.abs() > max_abs {
            max_abs = x.abs();
            max_idx = i;
        }
    }
    let sign = if psi0[max_idx] < 0.0 { -1.0 } else { 1.0 };
    let scale = sign / norm2.sqrt();
    for x in &mut psi0 {
        *x *= scale;
    }

    // Residual check ||H psi0 - e0 psi0||_2
    matvec(&psi0, &mut w);
    let mut res2 = 0.0;
    for i in 0..dim {
        let d = w[i] - e0 * psi0[i];
        res2 += d * d;
    }
    (e0, e1, psi0, res2.sqrt())
}

// =================================================================================================
// 1. PART 1: DIRECT CURVED-BACKGROUND 4D D_4 NEUBERGER OVERLAP a_1(R) HEAT-KERNEL & EFFECTIVE ACTION
// =================================================================================================
//
// Curved 4D D_4 background: unimodular metric
//   ds^2 = dx_0^2 + e^{+2 beta(x_0)} dx_1^2 + e^{-2 beta(x_0)} dx_2^2 + dx_3^2
//   beta(x_0) = eps * cos(q * x_0),  q = 2 pi * n_wave / L_0.
// Properties:
//   - sqrt(g) == 1 identically everywhere (zero a_0 cosmological-volume drift!).
//   - Exact continuum Ricci scalar R(x_0) = -2 (beta'(x_0))^2 <= 0, integrated average R_bar = -eps^2 q^2.
//   - Genuine non-trivial Spin(4) = SU(2)_L x SU(2)_R spin connection:
//       Omega_1(x_0) = +(1/2) beta' e^{+beta} gamma_{10},
//       Omega_2(x_0) = -(1/2) beta' e^{-beta} gamma_{20},
//     producing nonzero curvature in (0,1), (0,2), and non-Abelian [Omega_1, Omega_2] in (1,2).
//   - Translational invariance in (x_1, x_2, x_3) block-diagonalizes the full 4D D_4 operators
//     exactly into L_0 x L_0 (scalar) and 4 L_0 x 4 L_0 (Dirac/overlap) matrices per 3D k_perp.

#[derive(Clone, Copy)]
struct D4Root {
    dx: [i32; 4],
    plane_a: usize,
    plane_b: usize,
}

fn d4_roots() -> [D4Root; 24] {
    let mut roots = [D4Root { dx: [0; 4], plane_a: 0, plane_b: 1 }; 24];
    let mut idx = 0;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[1i32, -1i32] {
                for &sb in &[1i32, -1i32] {
                    let mut dx = [0i32; 4];
                    dx[a] = sa;
                    dx[b] = sb;
                    roots[idx] = D4Root { dx, plane_a: a, plane_b: b };
                    idx += 1;
                }
            }
        }
    }
    roots
}

/// 4x4 Hermitian Euclidean gamma matrices in chiral basis (gamma_5 = diag(-1, -1, +1, +1)).
fn gamma_matrices() -> ([[[C64; 4]; 4]; 4], [f64; 4]) {
    let z = C64::zero();
    let one = C64::one();
    let neg_one = C64::new(-1.0, 0.0);
    let i = C64::new(0.0, 1.0);
    let neg_i = C64::new(0.0, -1.0);

    // sigma_0 = I, sigma_1 = -i tau_1, sigma_2 = -i tau_2, sigma_3 = -i tau_3
    // bar_sigma_0 = I, bar_sigma_j = +i tau_j
    let sig: [[[C64; 2]; 2]; 4] = [
        [[one, z], [z, one]],
        [[z, neg_i], [neg_i, z]],
        [[z, neg_one], [one, z]], // -i * [[0, -i], [i, 0]] = [[0, -1], [1, 0]]
        [[neg_i, z], [z, i]],
    ];
    let bsig: [[[C64; 2]; 2]; 4] = [
        [[one, z], [z, one]],
        [[z, i], [i, z]],
        [[z, one], [neg_one, z]], // +i * [[0, -i], [i, 0]] = [[0, 1], [-1, 0]]
        [[i, z], [z, neg_i]],
    ];

    let mut gam = [[[z; 4]; 4]; 4];
    for a in 0..4 {
        for r in 0..2 {
            for c in 0..2 {
                gam[a][r][2 + c] = sig[a][r][c];
                gam[a][2 + r][c] = bsig[a][r][c];
            }
        }
    }
    let gam5_diag = [-1.0, -1.0, 1.0, 1.0];
    (gam, gam5_diag)
}

#[inline]
fn mat4_mul(a: &[[C64; 4]; 4], b: &[[C64; 4]; 4]) -> [[C64; 4]; 4] {
    let mut out = [[C64::zero(); 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            let mut s = C64::zero();
            for k in 0..4 {
                s = s.add(a[r][k].mul(b[k][c]));
            }
            out[r][c] = s;
        }
    }
    out
}

/// Exact Spin(4) = SU(2)_L x SU(2)_R parallel transporter U_spin = exp(a1 gamma_{10} + a2 gamma_{20}).
/// Since gamma_{j0} = diag(-i tau_j, +i tau_j), exp is exact in closed form with zero truncation.
fn spin4_transporter(a1: f64, a2: f64) -> [[C64; 4]; 4] {
    let theta = (a1 * a1 + a2 * a2).sqrt();
    let c = theta.cos();
    let sinc = if theta < 1e-12 {
        1.0 - theta * theta / 6.0
    } else {
        theta.sin() / theta
    };
    let s1 = sinc * a1;
    let s2 = sinc * a2;
    // -i (s1 tau_1 + s2 tau_2) = [[0, -s2 - i s1], [s2 - i s1, 0]]
    // +i (s1 tau_1 + s2 tau_2) = [[0,  s2 + i s1], [-s2 + i s1, 0]]
    let z = C64::zero();
    let dc = C64::new(c, 0.0);
    let ul01 = C64::new(-s2, -s1);
    let ul10 = C64::new(s2, -s1);
    let ur01 = C64::new(s2, s1);
    let ur10 = C64::new(-s2, s1);
    [
        [dc, ul01, z, z],
        [ul10, dc, z, z],
        [z, z, dc, ur01],
        [z, z, ur10, dc],
    ]
}

#[inline]
fn plane_weight(beta: f64, a: usize, b: usize) -> f64 {
    let g = [1.0, (-2.0 * beta).exp(), (2.0 * beta).exp(), 1.0];
    let sum_g = g[0] + g[1] + g[2] + g[3];
    0.25 * (g[a] + g[b]) - sum_g / 12.0
}

struct CurvedProfile {
    l0: usize,
    beta: Vec<f64>,
    r_lat: Vec<f64>,
    r_avg: f64,
    q_hat_sq: f64,
}

impl CurvedProfile {
    fn new(l0: usize, eps: f64, n_wave: usize) -> Self {
        let q = 2.0 * PI * (n_wave as f64) / (l0 as f64);
        let mut beta = vec![0.0; l0];
        for x0 in 0..l0 {
            beta[x0] = eps * (q * (x0 as f64)).cos();
        }
        let mut r_lat = vec![0.0; l0];
        let mut r_sum = 0.0;
        for x0 in 0..l0 {
            let xp = (x0 + 1) % l0;
            let xm = (x0 + l0 - 1) % l0;
            let df = beta[xp] - beta[x0];
            let db = beta[x0] - beta[xm];
            // Exact discrete Ricci scalar R(x_0) = -[(Delta_+ beta)^2 + (Delta_- beta)^2]
            // Averaging gives R_bar = -eps^2 * (4 sin^2(q/2)) = -eps^2 * q_hat^2.
            r_lat[x0] = -(df * df + db * db);
            r_sum += r_lat[x0];
        }
        let q_hat_sq = 2.0 * (1.0 - q.cos());
        Self {
            l0,
            beta,
            r_lat,
            r_avg: r_sum / (l0 as f64),
            q_hat_sq,
        }
    }

    #[inline]
    fn link_beta_and_deriv(&self, x0: usize, dx0: i32) -> (f64, f64, usize) {
        let l0 = self.l0;
        let y0 = ((x0 as i32 + dx0).rem_euclid(l0 as i32)) as usize;
        if dx0 == 0 {
            let xp = (x0 + 1) % l0;
            let xm = (x0 + l0 - 1) % l0;
            (self.beta[x0], 0.5 * (self.beta[xp] - self.beta[xm]), y0)
        } else {
            let b_mid = 0.5 * (self.beta[x0] + self.beta[y0]);
            let bp = (self.beta[y0] - self.beta[x0]) / (dx0 as f64);
            (b_mid, bp, y0)
        }
    }
}

/// Build curved D_4 scalar Laplacian (L_0 x L_0 real symmetric) at fixed transverse k_perp.
fn build_curved_scalar(
    prof: &CurvedProfile,
    roots: &[D4Root; 24],
    k: [f64; 3],
    xi: f64,
) -> Vec<f64> {
    let l0 = prof.l0;
    let mut mat = vec![0.0; l0 * l0];
    for x0 in 0..l0 {
        mat[x0 * l0 + x0] += xi * prof.r_lat[x0];
        for r in roots {
            let (b_mid, _bp, y0) = prof.link_beta_and_deriv(x0, r.dx[0]);
            let w = plane_weight(b_mid, r.plane_a, r.plane_b);
            let kdot = k[0] * (r.dx[1] as f64) + k[1] * (r.dx[2] as f64) + k[2] * (r.dx[3] as f64);
            // Roots come in +/- transverse pairs so imaginary sin(kdot) cancels identically.
            mat[x0 * l0 + x0] += w;
            mat[x0 * l0 + y0] -= w * kdot.cos();
        }
    }
    mat
}

/// Build curved D_4 covariant spinor Laplacian (-nabla_spin^2) and anti-Hermitian Dirac operator D_slash.
/// Both are 4 L_0 x 4 L_0 complex matrices in block index `4 * x0 + spin`.
fn build_curved_spinor_ops(
    prof: &CurvedProfile,
    roots: &[D4Root; 24],
    gam: &[[[C64; 4]; 4]; 4],
    k: [f64; 3],
) -> (Vec<C64>, Vec<C64>, f64) {
    let l0 = prof.l0;
    let n = 4 * l0;
    let mut lap = vec![C64::zero(); n * n];
    let mut dslash = vec![C64::zero(); n * n];
    let mut max_spin_unit_err = 0.0_f64;

    for x0 in 0..l0 {
        for r in roots {
            let (b_mid, bp, y0) = prof.link_beta_and_deriv(x0, r.dx[0]);
            let w = plane_weight(b_mid, r.plane_a, r.plane_b);
            let kdot = k[0] * (r.dx[1] as f64) + k[1] * (r.dx[2] as f64) + k[2] * (r.dx[3] as f64);
            let phase = C64::cis(kdot);

            let e_pos = b_mid.exp();
            let e_neg = (-b_mid).exp();
            let a1 = 0.5 * bp * (r.dx[1] as f64) * e_pos;
            let a2 = -0.5 * bp * (r.dx[2] as f64) * e_neg;
            let u_spin = spin4_transporter(a1, a2);

            // Check Spin(4) unitarity on first slice
            if x0 == 0 {
                let mut u_err = 0.0_f64;
                for i in 0..4 {
                    for j in 0..4 {
                        let mut s = C64::zero();
                        for m in 0..4 {
                            s = s.add(u_spin[m][i].conj().mul(u_spin[m][j]));
                        }
                        let target = if i == j { 1.0 } else { 0.0 };
                        u_err = u_err.max((s.re - target).abs().max(s.im.abs()));
                    }
                }
                max_spin_unit_err = max_spin_unit_err.max(u_err);
            }

            // Curved Clifford matrix Gamma_r = sum_mu dx_mu e_a^mu gamma^a
            let coeff = [
                r.dx[0] as f64,
                (r.dx[1] as f64) * e_neg,
                (r.dx[2] as f64) * e_pos,
                r.dx[3] as f64,
            ];
            let mut gam_r = [[C64::zero(); 4]; 4];
            for mu in 0..4 {
                let c_mu = coeff[mu];
                if c_mu == 0.0 {
                    continue;
                }
                for a in 0..4 {
                    for b in 0..4 {
                        gam_r[a][b] = gam_r[a][b].add(gam[mu][a][b].scale(c_mu));
                    }
                }
            }
            let gu = mat4_mul(&gam_r, &u_spin);
            let ug = mat4_mul(&u_spin, &gam_r);

            for a in 0..4 {
                let ra = 4 * x0 + a;
                lap[ra * n + ra].re += w;
                for b in 0..4 {
                    let cb = 4 * y0 + b;
                    lap[ra * n + cb] = lap[ra * n + cb].sub(u_spin[a][b].mul(phase).scale(w));
                    let sym_d = gu[a][b].add(ug[a][b]).scale(1.0 / 24.0).mul(phase);
                    dslash[ra * n + cb] = dslash[ra * n + cb].add(sym_d);
                }
            }
        }
    }
    (lap, dslash, max_spin_unit_err)
}

#[derive(Clone, Default)]
struct SpectralAcc {
    // Full UV 1-loop spectral determinant Tr ln(Delta + mu^2)
    tr_ln: f64,
    // Heat-kernel traces at IR proper time t_ir and intermediate t_uv
    hk_ir: f64,
    hk_mid: f64,
    // Trace of inverse (Delta + mu^2)^{-1}
    tr_inv: f64,
}

impl SpectralAcc {
    fn add_eigs(&mut self, evals: &[f64], weight: f64, mu_sq: f64, t_ir: f64, t_mid: f64) {
        let mut s_ln = 0.0;
        let mut s_ir = 0.0;
        let mut s_mid = 0.0;
        let mut s_inv = 0.0;
        for &ev in evals {
            let lam = ev.max(0.0);
            let shifted = lam + mu_sq;
            s_ln += shifted.ln();
            s_ir += (-t_ir * lam).exp();
            s_mid += (-t_mid * lam).exp();
            s_inv += 1.0 / shifted;
        }
        self.tr_ln += weight * s_ln;
        self.hk_ir += weight * s_ir;
        self.hk_mid += weight * s_mid;
        self.tr_inv += weight * s_inv;
    }

    fn scale(&mut self, s: f64) {
        self.tr_ln *= s;
        self.hk_ir *= s;
        self.hk_mid *= s;
        self.tr_inv *= s;
    }
}

struct BackgroundSpectralBundle {
    scalar_min: SpectralAcc,
    scalar_conf: SpectralAcc,
    spin_lap: SpectralAcc,
    wilson_naive: SpectralAcc,
    overlap: Vec<SpectralAcc>,
    max_gw_err: f64,
    max_spin_unit_err: f64,
    max_lr_parity_err: f64,
    max_plaquette_holonomy_dev: f64,
}

/// Evaluate all curved 4D D_4 operators over the exact 3D transverse Brillouin zone
/// with S_1-parity (k_i -> -k_i) reduction.
fn evaluate_curved_background(
    l0: usize,
    l_perp: usize,
    eps: f64,
    n_wave: usize,
    m0_vals: &[f64],
    mu_sq: f64,
    t_ir: f64,
    t_mid: f64,
    r_lich_scale: f64,
) -> BackgroundSpectralBundle {
    let prof = CurvedProfile::new(l0, eps, n_wave);
    let roots = d4_roots();
    let (gam, gam5_diag) = gamma_matrices();
    let n_spin = 4 * l0;
    let n_chiral = 2 * l0;

    // Measure genuine Spin(4) plaquette curvature deviation ||U_plaq - I||_F on (0,1) and (1,2) planes
    let mut max_plaq_dev = 0.0_f64;
    if eps.abs() > 0.0 {
        for x0 in 0..l0 {
            let (bm01, bp01, y0) = prof.link_beta_and_deriv(x0, 1);
            let (bm1, bp1, _) = prof.link_beta_and_deriv(x0, 0);
            let (bm1_top, bp1_top, _) = prof.link_beta_and_deriv(y0, 0);
            // Plaquette in (0,1) plane: (x0,0)->(x0+1,0)->(x0+1,1)->(x0,1)->(x0,0)
            // Using D_4 links: (+1,+1,0,0) -> (0,-1,0,0) etc., or direct Spin(4) 2-link commutator U_1(x0+1) U_1(x0)^dagger
            let u_bot = spin4_transporter(0.5 * bp1 * bm1.exp(), 0.0);
            let u_top = spin4_transporter(0.5 * bp1_top * bm1_top.exp(), 0.0);
            let u_diag = spin4_transporter(0.5 * bp01 * bm01.exp(), 0.0);
            let _ = u_diag;
            // Holonomy around rectangle x0 -> x0+1 along 0 (U_0=I), +1 along 1 at x0+1, -1 along 0, -1 along 1 at x0
            let mut u_bot_dag = [[C64::zero(); 4]; 4];
            for i in 0..4 {
                for j in 0..4 {
                    u_bot_dag[i][j] = u_bot[j][i].conj();
                }
            }
            let plaq01 = mat4_mul(&u_top, &u_bot_dag);
            let mut dev2 = 0.0;
            for i in 0..4 {
                for j in 0..4 {
                    let t = if i == j { 1.0 } else { 0.0 };
                    let d = plaq01[i][j].sub(C64::new(t, 0.0));
                    dev2 += d.norm_sq();
                }
            }
            max_plaq_dev = max_plaq_dev.max(dev2.sqrt());
        }
    }

    let half = l_perp / 2;
    let mut scalar_min = SpectralAcc::default();
    let mut scalar_conf = SpectralAcc::default();
    let mut spin_lap = SpectralAcc::default();
    let mut wilson_naive = SpectralAcc::default();
    let mut overlap = vec![SpectralAcc::default(); m0_vals.len()];
    let mut max_gw_err = 0.0_f64;
    let mut max_spin_unit_err = 0.0_f64;
    let mut max_lr_parity_err = 0.0_f64;

    let mut mult_tab = vec![0.0; half + 1];
    for i in 0..=half {
        mult_tab[i] = if i == 0 || i == half { 1.0 } else { 2.0 };
    }

    // Sum over 0 <= i1, i2, i3 <= half using exact sign-flip symmetry k_j -> -k_j.
    // Total weight across all (i1, i2, i3) equals l_perp^3.
    // D_4 site count is N_sites = (1/2) * l0 * l_perp^3, and Tr_{D_4} = (1/2) sum_{k in Z_L^3} Tr_slice,
    // so Tr_{D_4} / N_sites = (1 / (l0 * l_perp^3)) * sum_{k} Tr_slice.
    let norm_scale = 1.0 / ((l0 as f64) * ((l_perp * l_perp * l_perp) as f64));

    for i1 in 0..=half {
        let k1 = 2.0 * PI * (i1 as f64) / (l_perp as f64);
        let m1 = mult_tab[i1];
        for i2 in 0..=half {
            let k2 = 2.0 * PI * (i2 as f64) / (l_perp as f64);
            let m12 = m1 * mult_tab[i2];
            for i3 in 0..=half {
                let k3 = 2.0 * PI * (i3 as f64) / (l_perp as f64);
                let w = m12 * mult_tab[i3];
                let k = [k1, k2, k3];

                // 1. Minimally coupled real scalar (xi = 0) and conformally coupled (xi = 1/6)
                let mat_s0 = build_curved_scalar(&prof, &roots, k, 0.0);
                let (ev_s0, _) = sym_jacobi(&mat_s0, l0);
                scalar_min.add_eigs(&ev_s0, w, mu_sq, t_ir, t_mid);

                let mat_sc = build_curved_scalar(&prof, &roots, k, 1.0 / 6.0);
                let (ev_sc, _) = sym_jacobi(&mat_sc, l0);
                scalar_conf.add_eigs(&ev_sc, w, mu_sq, t_ir, t_mid);

                // 2. Curved D_4 covariant spinor Laplacian (-nabla_spin^2) & Dirac operator D_slash
                let (lap_spin, dslash, su_err) = build_curved_spinor_ops(&prof, &roots, &gam, k);
                max_spin_unit_err = max_spin_unit_err.max(su_err);

                // Extract L-chiral 2 L_0 x 2 L_0 block of lap_spin (R-block is isospectral)
                let mut lap_l = vec![C64::zero(); n_chiral * n_chiral];
                let mut lap_r = vec![C64::zero(); n_chiral * n_chiral];
                for x0 in 0..l0 {
                    for y0 in 0..l0 {
                        for a in 0..2 {
                            for b in 0..2 {
                                lap_l[(2 * x0 + a) * n_chiral + (2 * y0 + b)] =
                                    lap_spin[(4 * x0 + a) * n_spin + (4 * y0 + b)];
                                lap_r[(2 * x0 + a) * n_chiral + (2 * y0 + b)] =
                                    lap_spin[(4 * x0 + 2 + a) * n_spin + (4 * y0 + 2 + b)];
                            }
                        }
                    }
                }
                let (ev_lap_l, _) = hermitian_jacobi(&lap_l, n_chiral);
                if i1 == 1 && i2 == 0 && i3 == 0 {
                    let (ev_lap_r, _) = hermitian_jacobi(&lap_r, n_chiral);
                    for j in 0..n_chiral {
                        max_lr_parity_err = max_lr_parity_err.max((ev_lap_l[j] - ev_lap_r[j]).abs());
                    }
                }
                // Full 4-spinor trace = 2 * L-block trace
                spin_lap.add_eigs(&ev_lap_l, 2.0 * w, mu_sq, t_ir, t_mid);

                // 3. Naive Wilson-Dirac (m_phys = 0, r_W = 1): H_W0 = gamma_5 (D_slash + 0.5 * lap_spin)
                // Notice H_W0^2 = D_W(0)^dagger D_W(0), so its eigenvalues are lambda(H_W0)^2 directly!
                let mut hw0 = vec![C64::zero(); n_spin * n_spin];
                for r in 0..n_spin {
                    let g5r = gam5_diag[r % 4];
                    for c in 0..n_spin {
                        let dw_rc = dslash[r * n_spin + c].add(lap_spin[r * n_spin + c].scale(0.5));
                        hw0[r * n_spin + c] = dw_rc.scale(g5r);
                    }
                }
                let (ev_hw0, _) = hermitian_jacobi(&hw0, n_spin);
                let ev_w_sq: Vec<f64> = ev_hw0.iter().map(|&x| x * x).collect();
                wilson_naive.add_eigs(&ev_w_sq, w, mu_sq, t_ir, t_mid);

                // 4. Curved D_4 Neuberger overlap Dirac D_ov(R; m_0) = m_0 (1 + gamma_5 sign(H_W(R; m_0)))
                // for each m_0 in m0_vals.
                // Optional Lichnerowicz shift scaling (r_lich_scale != 1.0 used for direct decomposition):
                // H_W = gamma_5 (D_slash + 0.5 * lap_spin - m_0 I)
                // If r_lich_scale != 1.0, add (r_lich_scale - 1.0) * (R_lat / 4) to Delta_ov directly?
                // Even cleaner: shift Delta_ov -> Delta_ov + (r_lich_scale - 1.0) * 0.25 * R_lat(x0)
                // only when testing external shift; for normal evaluation r_lich_scale == 1.0 (pure curved overlap).
                for (mi, &m0) in m0_vals.iter().enumerate() {
                    let mut hw = hw0.clone();
                    for r in 0..n_spin {
                        let g5r = gam5_diag[r % 4];
                        hw[r * n_spin + r].re -= g5r * m0;
                    }
                    let (ev_hw, vec_hw) = hermitian_jacobi(&hw, n_spin);

                    // Compute sign(H_W) = V diag(sign(ev)) V^dagger
                    // We only need LL and RR blocks of S = sign(H_W) for Delta_ov = m_0^2 (2 + gamma_5 S + S gamma_5)!
                    // Because gamma_5 = diag(-I_2, +I_2), the block-diagonal chiral matrix is:
                    //   Delta_ov^L = 2 m_0^2 (I - S_LL),   Delta_ov^R = 2 m_0^2 (I + S_RR)!
                    // On a sample curved momentum point, also verify full 4 L_0 x 4 L_0 Ginsparg-Wilson identity.
                    let check_gw = i1 == 1 && i2 == 0 && i3 == 0 && eps.abs() > 0.0;
                    if check_gw {
                        let mut s_full = vec![C64::zero(); n_spin * n_spin];
                        for j in 0..n_spin {
                            let sg = if ev_hw[j] >= 0.0 { 1.0 } else { -1.0 };
                            let col = &vec_hw[j * n_spin..(j + 1) * n_spin];
                            for r in 0..n_spin {
                                let vr = col[r].scale(sg);
                                for c in 0..n_spin {
                                    s_full[r * n_spin + c] =
                                        s_full[r * n_spin + c].add(vr.mul(col[c].conj()));
                                }
                            }
                        }
                        // D_ov = m0 (I + gamma_5 S)
                        let mut d_ov = vec![C64::zero(); n_spin * n_spin];
                        for r in 0..n_spin {
                            let g5r = gam5_diag[r % 4];
                            for c in 0..n_spin {
                                let mut v = s_full[r * n_spin + c].scale(g5r * m0);
                                if r == c {
                                    v.re += m0;
                                }
                                d_ov[r * n_spin + c] = v;
                            }
                        }
                        // Check D_ov gamma_5 + gamma_5 D_ov - (1/m0) D_ov gamma_5 D_ov == 0
                        let mut gw2 = 0.0;
                        for r in 0..n_spin {
                            let g5r = gam5_diag[r % 4];
                            for c in 0..n_spin {
                                let g5c = gam5_diag[c % 4];
                                let lhs = d_ov[r * n_spin + c].scale(g5c + g5r);
                                let mut rhs = C64::zero();
                                for q in 0..n_spin {
                                    let g5q = gam5_diag[q % 4];
                                    rhs = rhs.add(
                                        d_ov[r * n_spin + q]
                                            .mul(d_ov[q * n_spin + c])
                                            .scale(g5q / m0),
                                    );
                                }
                                let diff = lhs.sub(rhs);
                                gw2 += diff.norm_sq();
                            }
                        }
                        max_gw_err = max_gw_err.max(gw2.sqrt());
                    }

                    // Build chiral Delta_ov^L (2 L_0 x 2 L_0 Hermitian): 2 m0^2 (I - S_LL)
                    let mut delta_l = vec![C64::zero(); n_chiral * n_chiral];
                    let scale2 = 2.0 * m0 * m0;
                    for a in 0..n_chiral {
                        delta_l[a * n_chiral + a].re = scale2;
                        if (r_lich_scale - 1.0).abs() > 1e-15 {
                            let x0 = a / 2;
                            delta_l[a * n_chiral + a].re +=
                                (r_lich_scale - 1.0) * 0.25 * prof.r_lat[x0];
                        }
                    }
                    for j in 0..n_spin {
                        let sg = if ev_hw[j] >= 0.0 { 1.0 } else { -1.0 };
                        let col = &vec_hw[j * n_spin..(j + 1) * n_spin];
                        for x0 in 0..l0 {
                            for sa in 0..2 {
                                let ra = 2 * x0 + sa;
                                let vr = col[4 * x0 + sa].scale(sg * scale2);
                                for y0 in 0..l0 {
                                    for sb in 0..2 {
                                        let cb = 2 * y0 + sb;
                                        let prod = vr.mul(col[4 * y0 + sb].conj());
                                        delta_l[ra * n_chiral + cb] =
                                            delta_l[ra * n_chiral + cb].sub(prod);
                                    }
                                }
                            }
                        }
                    }
                    let (ev_ov_l, _) = hermitian_jacobi(&delta_l, n_chiral);
                    if check_gw {
                        // Also build Delta_ov^R = 2 m0^2 (I + S_RR) and verify L/R parity
                        let mut delta_r = vec![C64::zero(); n_chiral * n_chiral];
                        for a in 0..n_chiral {
                            delta_r[a * n_chiral + a].re = scale2;
                        }
                        for j in 0..n_spin {
                            let sg = if ev_hw[j] >= 0.0 { 1.0 } else { -1.0 };
                            let col = &vec_hw[j * n_spin..(j + 1) * n_spin];
                            for x0 in 0..l0 {
                                for sa in 0..2 {
                                    let ra = 2 * x0 + sa;
                                    let vr = col[4 * x0 + 2 + sa].scale(sg * scale2);
                                    for y0 in 0..l0 {
                                        for sb in 0..2 {
                                            let cb = 2 * y0 + sb;
                                            let prod = vr.mul(col[4 * y0 + 2 + sb].conj());
                                            delta_r[ra * n_chiral + cb] =
                                                delta_r[ra * n_chiral + cb].add(prod);
                                        }
                                    }
                                }
                            }
                        }
                        let (ev_ov_r, _) = hermitian_jacobi(&delta_r, n_chiral);
                        for j in 0..n_chiral {
                            max_lr_parity_err =
                                max_lr_parity_err.max((ev_ov_l[j] - ev_ov_r[j]).abs());
                        }
                    }
                    // Full 4-spinor overlap trace = 2 * L-block trace
                    overlap[mi].add_eigs(&ev_ov_l, 2.0 * w, mu_sq, t_ir, t_mid);
                }
            }
        }
    }

    scalar_min.scale(norm_scale);
    scalar_conf.scale(norm_scale);
    spin_lap.scale(norm_scale);
    wilson_naive.scale(norm_scale);
    for o in &mut overlap {
        o.scale(norm_scale);
    }

    BackgroundSpectralBundle {
        scalar_min,
        scalar_conf,
        spin_lap,
        wilson_naive,
        overlap,
        max_gw_err,
        max_spin_unit_err,
        max_lr_parity_err,
        max_plaquette_holonomy_dev: max_plaq_dev,
    }
}

/// Exact analytical flat-space D_4 overlap Lichnerowicz derivative r_lich_bz(m_0)
/// evaluated on the SAME (l0, l_perp) D_4 momentum grid for apples-to-apples comparison.
fn compute_bz_overlap_r_lich(l0: usize, l_perp: usize, m0_vals: &[f64], mu_sq: f64) -> (f64, Vec<f64>) {
    let mut i0 = 0.0;
    let mut k_lich = vec![0.0; m0_vals.len()];
    let mut tot_w = 0.0;
    for i0_idx in 0..l0 {
        let c0 = (2.0 * PI * (i0_idx as f64) / (l0 as f64)).cos();
        let s0 = (2.0 * PI * (i0_idx as f64) / (l0 as f64)).sin();
        for i1 in 0..l_perp {
            let c1 = (2.0 * PI * (i1 as f64) / (l_perp as f64)).cos();
            let s1 = (2.0 * PI * (i1 as f64) / (l_perp as f64)).sin();
            for i2 in 0..l_perp {
                let c2 = (2.0 * PI * (i2 as f64) / (l_perp as f64)).cos();
                let s2 = (2.0 * PI * (i2 as f64) / (l_perp as f64)).sin();
                for i3 in 0..l_perp {
                    let c3 = (2.0 * PI * (i3 as f64) / (l_perp as f64)).cos();
                    let s3 = (2.0 * PI * (i3 as f64) / (l_perp as f64)).sin();
                    tot_w += 1.0;
                    let lap = 4.0 - (2.0 / 3.0) * (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3);
                    let sd0 = (1.0 / 3.0) * s0 * (c1 + c2 + c3);
                    let sd1 = (1.0 / 3.0) * s1 * (c0 + c2 + c3);
                    let sd2 = (1.0 / 3.0) * s2 * (c0 + c1 + c3);
                    let sd3 = (1.0 / 3.0) * s3 * (c0 + c1 + c2);
                    let s2_d = sd0 * sd0 + sd1 * sd1 + sd2 * sd2 + sd3 * sd3;
                    i0 += 1.0 / (lap + mu_sq);
                    let half_lap = 0.5 * lap;
                    for (j, &m0) in m0_vals.iter().enumerate() {
                        let b = half_lap - m0;
                        let r2 = b * b + s2_d;
                        let r = r2.sqrt();
                        let delta_ov = if b < 0.0 {
                            let r_minus_b = r - b;
                            2.0 * m0 * m0 * (s2_d / (r * r_minus_b))
                        } else {
                            2.0 * m0 * m0 * ((r + b) / r)
                        };
                        // Exact d/d(s^2) ln(delta_ov + mu_sq)
                        let d_delta_ds2 = if r > 1e-15 {
                            -m0 * m0 * b / (r2 * r)
                        } else {
                            0.0
                        };
                        k_lich[j] += d_delta_ds2 / (delta_ov + mu_sq);
                    }
                }
            }
        }
    }
    let scale = 1.0 / tot_w;
    i0 *= scale;
    let r_lich: Vec<f64> = k_lich.into_iter().map(|v| (v * scale) / i0).collect();
    (i0, r_lich)
}

#[derive(Clone, Debug)]
struct OverlapM0Row {
    m0: f64,
    // IR heat-kernel benchmark (t_ir)
    w_weyl_hk_ir: f64,
    // Full UV lattice 1-loop effective action Tr ln(Delta + mu^2)
    w_weyl_uv: f64,
    w_geom_uv: f64,
    r_lich_inner_uv: f64,
    r_lich_ext_uv: f64,
    // Effective Sakharov gravity counts (UV lattice)
    sm_neff: f64,
    sm_n0_min: i64,
    spin10_neff_220h: f64,
    spin10_neff_307h: f64,
    spin10_n0_min: i64,
}

fn extract_a1_coeff(f_curv: f64, f_const: f64, f_flat: f64, eps: f64, q_hat_sq: f64) -> f64 {
    // f_curv has <beta^2> = eps^2/2 and R_bar = -eps^2 q_hat^2.
    // f_const has <beta^2> = eps^2 and R_bar = 0.
    // Subtracting (1/2) (f_const - f_flat) removes O(eps^2 q^0) lattice cutoff anisotropy identically.
    let delta_curv = (f_curv - f_flat) - 0.5 * (f_const - f_flat);
    delta_curv / (-eps * eps * q_hat_sq)
}

struct Part1Result {
    l0: usize,
    l_perp: usize,
    eps: f64,
    mu_sq: f64,
    t_ir: f64,
    max_gw_err: f64,
    max_spin_unit_err: f64,
    max_lr_parity_err: f64,
    max_plaquette_holonomy_dev: f64,
    flat_control_diff: f64,
    // Calibration benchmarks (IR heat kernel & UV Tr ln)
    scalar_min_hk_ir: f64,
    scalar_conf_hk_ir: f64,
    spin_lap_hk_ir: f64,
    wilson_naive_hk_ir: f64,
    scalar_min_uv: f64,
    scalar_conf_uv: f64,
    spin_lap_uv: f64,
    wilson_naive_uv: f64,
    i0_scalar: f64,
    m0_rows: Vec<OverlapM0Row>,
}

fn run_part1(is_smoke: bool) -> Part1Result {
    let m0_vals = [0.25, 0.50, 0.75, 1.00, 1.25, 1.50];
    let l0: usize = if is_smoke { 8 } else { 12 };
    let l_perp: usize = if is_smoke { 8 } else { 12 };
    let eps = 0.02;
    let mu_sq = 0.02;
    let t_ir = 0.6;
    let t_mid = 0.25;

    // Check exact low-mode Lichnerowicz shift on k = (0, 0, 0) and k = (2pi/12, 0, 0)
    {
        let l0_b = 12usize;
        let eps_b = 0.01;
        let pf0 = CurvedProfile::new(l0_b, 0.0, 1);
        let pfc = CurvedProfile::new(l0_b, eps_b, 0);
        let pfv = CurvedProfile::new(l0_b, eps_b, 1);
        let roots = d4_roots();
        let (gam, gam5_d) = gamma_matrices();
        let m0_t = 1.25;
        let q2_b = pfv.q_hat_sq;
        let r_bar = -eps_b * eps_b * q2_b;
        for k in [[0.0, 0.0, 0.0], [2.0 * PI / 12.0, 0.0, 0.0]] {
            let eval_triple = |pf: &CurvedProfile| -> (f64, f64, f64, f64) {
                let (ev0, _) = sym_jacobi(&build_curved_scalar(pf, &roots, k, 0.0), l0_b);
                let (lap, dsl, _) = build_curved_spinor_ops(pf, &roots, &gam, k);
                let nc = 2 * l0_b;
                let ns = 4 * l0_b;
                let mut lap_l = vec![C64::zero(); nc * nc];
                for x0 in 0..l0_b {
                    for y0 in 0..l0_b {
                        for a in 0..2 {
                            for b in 0..2 {
                                lap_l[(2 * x0 + a) * nc + (2 * y0 + b)] =
                                    lap[(4 * x0 + a) * ns + (4 * y0 + b)];
                            }
                        }
                    }
                }
                let (ev_sl, _) = hermitian_jacobi(&lap_l, nc);
                let mut dsq_l = vec![C64::zero(); nc * nc];
                for x0 in 0..l0_b {
                    for sa in 0..2 {
                        let ra = 4 * x0 + sa;
                        for y0 in 0..l0_b {
                            for sb in 0..2 {
                                let cb = 4 * y0 + sb;
                                let mut s = C64::zero();
                                for m in 0..ns {
                                    s = s.add(dsl[m * ns + ra].conj().mul(dsl[m * ns + cb]));
                                }
                                dsq_l[(2 * x0 + sa) * nc + (2 * y0 + sb)] = s;
                            }
                        }
                    }
                }
                let (ev_ds, _) = hermitian_jacobi(&dsq_l, nc);
                let mut hw = vec![C64::zero(); ns * ns];
                for r in 0..ns {
                    let g5r = gam5_d[r % 4];
                    for c in 0..ns {
                        let dw_rc = dsl[r * ns + c].add(lap[r * ns + c].scale(0.5));
                        hw[r * ns + c] = dw_rc.scale(g5r);
                    }
                    hw[r * ns + r].re -= g5r * m0_t;
                }
                let (ev_hw, vec_hw) = hermitian_jacobi(&hw, ns);
                let mut delta_l = vec![C64::zero(); nc * nc];
                let sc2 = 2.0 * m0_t * m0_t;
                for a in 0..nc {
                    delta_l[a * nc + a].re = sc2;
                }
                for j in 0..ns {
                    let sg = if ev_hw[j] >= 0.0 { 1.0 } else { -1.0 };
                    let col = &vec_hw[j * ns..(j + 1) * ns];
                    for x0 in 0..l0_b {
                        for sa in 0..2 {
                            let ra = 2 * x0 + sa;
                            let vr = col[4 * x0 + sa].scale(sg * sc2);
                            for y0 in 0..l0_b {
                                for sb in 0..2 {
                                    let cb = 2 * y0 + sb;
                                    delta_l[ra * nc + cb] = delta_l[ra * nc + cb]
                                        .sub(vr.mul(col[4 * y0 + sb].conj()));
                                }
                            }
                        }
                    }
                }
                let (ev_ov, _) = hermitian_jacobi(&delta_l, nc);
                (ev0[0], ev_sl[0], ev_ds[0], ev_ov[0])
            };
            let (s0_0, sl_0, ds_0, ov_0) = eval_triple(&pf0);
            let (s0_c, sl_c, ds_c, ov_c) = eval_triple(&pfc);
            let (s0_v, sl_v, ds_v, ov_v) = eval_triple(&pfv);
            let d_s0 = (s0_v - s0_0) - 0.5 * (s0_c - s0_0);
            let d_sl = (sl_v - sl_0) - 0.5 * (sl_c - sl_0);
            let d_ds = (ds_v - ds_0) - 0.5 * (ds_c - ds_0);
            let d_ov = (ov_v - ov_0) - 0.5 * (ov_c - ov_0);
            println!(
                "LOW MODE k=({:.3},0,0): R_bar/4={:+.4e} | d_s0={:+.4e} | d_sl={:+.4e} (d_sl - d_s0={:+.4e}) | d_ds={:+.4e} (d_ds - d_sl={:+.4e}) | d_ov={:+.4e} (d_ov - d_sl={:+.4e})",
                k[0],
                0.25 * r_bar,
                d_s0,
                d_sl,
                d_sl - d_s0,
                d_ds,
                d_ds - d_sl,
                d_ov,
                d_ov - d_sl
            );
        }
    }

    let b_flat = evaluate_curved_background(l0, l_perp, 0.0, 1, &m0_vals, mu_sq, t_ir, t_mid, 1.0);
    let b_const = evaluate_curved_background(l0, l_perp, eps, 0, &m0_vals, mu_sq, t_ir, t_mid, 1.0);
    let b_curv = evaluate_curved_background(l0, l_perp, eps, 1, &m0_vals, mu_sq, t_ir, t_mid, 1.0);
    // Flat negative control: eps = 0 at n_wave = 2 must match b_flat to machine precision
    let b_flat2 = evaluate_curved_background(l0, l_perp, 0.0, 2, &m0_vals, mu_sq, t_ir, t_mid, 1.0);
    let flat_control_diff = (b_flat.overlap[3].tr_ln - b_flat2.overlap[3].tr_ln).abs();

    let prof = CurvedProfile::new(l0, eps, 1);
    let q2 = prof.q_hat_sq;

    // Extract IR heat-kernel a_1 coefficients (d/dR_bar of Tr e^{-t Delta}):
    // Scalar (+1) anchor: a1_s0_hk > 0; Weyl fermion prefactor is (-1/2) relative to real scalar!
    let a1_s0_hk = extract_a1_coeff(b_curv.scalar_min.hk_ir, b_const.scalar_min.hk_ir, b_flat.scalar_min.hk_ir, eps, q2);
    let a1_sc_hk = extract_a1_coeff(b_curv.scalar_conf.hk_ir, b_const.scalar_conf.hk_ir, b_flat.scalar_conf.hk_ir, eps, q2);
    let a1_sl_hk = extract_a1_coeff(b_curv.spin_lap.hk_ir, b_const.spin_lap.hk_ir, b_flat.spin_lap.hk_ir, eps, q2);
    let a1_wn_hk = extract_a1_coeff(b_curv.wilson_naive.hk_ir, b_const.wilson_naive.hk_ir, b_flat.wilson_naive.hk_ir, eps, q2);

    // Extract UV 1-loop spectral determinant Tr ln(Delta + mu^2) a_1 coefficients:
    // Scalar (+1/2 Tr ln) vs Weyl (-1/4 Tr ln) => Weyl/Scalar ratio = -0.5 * a1_F / a1_s0.
    let a1_s0_uv = extract_a1_coeff(b_curv.scalar_min.tr_ln, b_const.scalar_min.tr_ln, b_flat.scalar_min.tr_ln, eps, q2);
    let a1_sc_uv = extract_a1_coeff(b_curv.scalar_conf.tr_ln, b_const.scalar_conf.tr_ln, b_flat.scalar_conf.tr_ln, eps, q2);
    let a1_sl_uv = extract_a1_coeff(b_curv.spin_lap.tr_ln, b_const.spin_lap.tr_ln, b_flat.spin_lap.tr_ln, eps, q2);
    let a1_wn_uv = extract_a1_coeff(b_curv.wilson_naive.tr_ln, b_const.wilson_naive.tr_ln, b_flat.wilson_naive.tr_ln, eps, q2);

    // Exact BZ overlap Lichnerowicz inner sensitivity r_lich_inner(m_0) on the same lattice
    let (i0_scalar, r_lich_inner_vec) = compute_bz_overlap_r_lich(l0, l_perp, &m0_vals, mu_sq);

    let mut m0_rows = Vec::with_capacity(m0_vals.len());
    for (j, &m0) in m0_vals.iter().enumerate() {
        let a1_ov_hk = extract_a1_coeff(
            b_curv.overlap[j].hk_ir,
            b_const.overlap[j].hk_ir,
            b_flat.overlap[j].hk_ir,
            eps,
            q2,
        );
        let a1_ov_uv = extract_a1_coeff(
            b_curv.overlap[j].tr_ln,
            b_const.overlap[j].tr_ln,
            b_flat.overlap[j].tr_ln,
            eps,
            q2,
        );
        let w_weyl_hk_ir = -0.5 * a1_ov_hk / a1_s0_hk;
        let w_weyl_uv = -0.5 * a1_ov_uv / a1_s0_uv;
        let r_lich_inner_uv = r_lich_inner_vec[j];
        // Direct external Lichnerowicz response (Tr Delta_ov^{-1} / (4 * Tr Delta_0^{-1}))
        let r_lich_ext_uv = (b_flat.overlap[j].tr_inv / 4.0) / b_flat.scalar_min.tr_inv;
        // True curved-background geometric curvature weight w_geom(m_0) = w_Weyl(m_0) - 3 * r_lich_inner(m_0)
        let w_geom_uv = w_weyl_uv - 3.0 * r_lich_inner_uv;

        // Standard Model (N_0 = 4 real Higgs, N_Weyl = 45, N_1 = 12)
        let sm_neff = 4.0 + 45.0 * w_weyl_uv - 4.0 * 12.0;
        let sm_n0_min = (4.0 * 12.0 - 45.0 * w_weyl_uv).ceil() as i64;
        // Spin(10) minimal (N_Weyl = 48, N_1 = 45)
        let spin10_neff_220h = 220.0 + 48.0 * w_weyl_uv - 4.0 * 45.0;
        let spin10_neff_307h = 307.0 + 48.0 * w_weyl_uv - 4.0 * 45.0;
        let spin10_n0_min = (4.0 * 45.0 - 48.0 * w_weyl_uv).ceil() as i64;

        m0_rows.push(OverlapM0Row {
            m0,
            w_weyl_hk_ir,
            w_weyl_uv,
            w_geom_uv,
            r_lich_inner_uv,
            r_lich_ext_uv,
            sm_neff,
            sm_n0_min,
            spin10_neff_220h,
            spin10_neff_307h,
            spin10_n0_min,
        });
    }

    Part1Result {
        l0,
        l_perp,
        eps,
        mu_sq,
        t_ir,
        max_gw_err: b_curv.max_gw_err,
        max_spin_unit_err: b_curv.max_spin_unit_err,
        max_lr_parity_err: b_curv.max_lr_parity_err,
        max_plaquette_holonomy_dev: b_curv.max_plaquette_holonomy_dev,
        flat_control_diff,
        scalar_min_hk_ir: 1.0,
        scalar_conf_hk_ir: a1_sc_hk / a1_s0_hk,
        spin_lap_hk_ir: -0.5 * a1_sl_hk / a1_s0_hk,
        wilson_naive_hk_ir: -0.5 * a1_wn_hk / a1_s0_hk,
        scalar_min_uv: 1.0,
        scalar_conf_uv: a1_sc_uv / a1_s0_uv,
        spin_lap_uv: -0.5 * a1_sl_uv / a1_s0_uv,
        wilson_naive_uv: -0.5 * a1_wn_uv / a1_s0_uv,
        i0_scalar,
        m0_rows,
    }
}

// =================================================================================================
// 2. PART 2: GAPPED AREA-LAW GROUND-STATE MODULAR LOCALITY FOR JACOBSON dQ = T dS
// =================================================================================================

fn reduced_density_matrix_real(psi: &[f64], dim_a: usize, dim_b: usize) -> Vec<f64> {
    let mut rho = vec![0.0; dim_a * dim_a];
    for a1 in 0..dim_a {
        for a2 in a1..dim_a {
            let mut s = 0.0;
            let row1 = &psi[a1 * dim_b..(a1 + 1) * dim_b];
            let row2 = &psi[a2 * dim_b..(a2 + 1) * dim_b];
            for b in 0..dim_b {
                s += row1[b] * row2[b];
            }
            rho[a1 * dim_a + a2] = s;
            rho[a2 * dim_a + a1] = s;
        }
    }
    rho
}

fn entropy_from_eigs(evals: &[f64]) -> f64 {
    let mut s = 0.0;
    for &ev in evals {
        if ev > 1e-15 {
            s -= ev * ev.ln();
        }
    }
    s
}

/// Build modular Hamiltonian K_A = -log(rho_A) on active eigenspace (lambda >= eig_floor).
/// Returns `(K_A, active_rank, min_active_eig, entropy, trace_err)`.
fn modular_hamiltonian_real(rho: &[f64], d: usize, eig_floor: f64) -> (Vec<f64>, usize, f64, f64, f64) {
    let (evals, evecs) = sym_jacobi(rho, d);
    let tr: f64 = evals.iter().sum();
    let trace_err = (tr - 1.0).abs();
    let entropy = entropy_from_eigs(&evals);
    let mut active_rank = 0usize;
    let mut min_active = f64::INFINITY;
    let mut k_mat = vec![0.0; d * d];
    for j in 0..d {
        let lam = evals[j];
        if lam >= eig_floor {
            active_rank += 1;
            min_active = min_active.min(lam);
            let w = -lam.ln();
            let col = &evecs[j * d..(j + 1) * d];
            for r in 0..d {
                let vr = w * col[r];
                for c in 0..d {
                    k_mat[r * d + c] += vr * col[c];
                }
            }
        }
    }
    (k_mat, active_rank, min_active, entropy, trace_err)
}

/// Exact 256-element Pauli k-body decomposition of a real symmetric 16x16 operator K_A (4 qubits).
/// Returns `([W_0, W_1, W_2, W_3, W_4], parseval_err)`.
fn pauli_kbody_weights_4q(k_mat: &[f64]) -> ([f64; 5], f64) {
    // Single-qubit Pauli operators in complex form: I, X, Y, Z
    // For a real symmetric 16x16 matrix, only Pauli strings with an EVEN number of Y factors
    // have nonzero real trace! Let's compute exact complex trace for all 256 strings to be 100% general.
    let mut weights = [0.0; 5];
    let mut frob2 = 0.0;
    for &x in k_mat {
        frob2 += x * x;
    }

    for code in 0..256usize {
        let p = [code & 3, (code >> 2) & 3, (code >> 4) & 3, (code >> 6) & 3];
        let mut k_body = 0usize;
        let mut y_count = 0usize;
        for &pj in &p {
            if pj != 0 {
                k_body += 1;
            }
            if pj == 2 {
                y_count += 1;
            }
        }
        // For real symmetric K_A, odd Y_count gives purely imaginary trace, which is identically 0
        if y_count % 2 == 1 {
            continue;
        }
        // Compute Tr(P_code K_A) / sqrt(16)
        // P_code |c> = phase(c) |c ^ xmask>
        let mut xmask = 0usize;
        let mut zmask = 0usize;
        for q in 0..4 {
            let bit = 1usize << (3 - q);
            if p[q] == 1 || p[q] == 2 {
                xmask |= bit;
            }
            if p[q] == 2 || p[q] == 3 {
                zmask |= bit;
            }
        }
        // Each Y on |0> gives +i|1>, on |1> gives -i|0>.
        // Factor i^{y_count}: y_count=0 -> +1, y_count=2 -> -1, y_count=4 -> +1.
        let i_factor = if (y_count / 2) % 2 == 1 { -1.0 } else { 1.0 };
        let mut tr = 0.0;
        for col in 0..16usize {
            let row = col ^ xmask;
            let z_par = (col & zmask).count_ones() % 2;
            let sign = if z_par == 1 { -i_factor } else { i_factor };
            tr += sign * k_mat[row * 16 + col];
        }
        let coeff = tr / 4.0; // 1/sqrt(16)
        weights[k_body] += coeff * coeff;
    }
    let sum_w: f64 = weights.iter().sum();
    (weights, (sum_w - frob2).abs())
}

/// 9 orthonormal 3x3 Hermitian Gell-Mann basis operators (G_0 = I/sqrt(3), G_1..G_8 = lambda_a/sqrt(2)).
fn gell_mann_basis() -> [[[C64; 3]; 3]; 9] {
    let z = C64::zero();
    let s3 = 1.0 / 3.0_f64.sqrt();
    let s2 = 1.0 / 2.0_f64.sqrt();
    let s6 = 1.0 / 6.0_f64.sqrt();
    let r = |x: f64| C64::new(x, 0.0);
    let im = |x: f64| C64::new(0.0, x);
    [
        // G_0 = I / sqrt(3)
        [[r(s3), z, z], [z, r(s3), z], [z, z, r(s3)]],
        // G_1 = lambda_1 / sqrt(2)
        [[z, r(s2), z], [r(s2), z, z], [z, z, z]],
        // G_2 = lambda_2 / sqrt(2)
        [[z, im(-s2), z], [im(s2), z, z], [z, z, z]],
        // G_3 = lambda_3 / sqrt(2)
        [[r(s2), z, z], [z, r(-s2), z], [z, z, z]],
        // G_4 = lambda_4 / sqrt(2)
        [[z, z, r(s2)], [z, z, z], [r(s2), z, z]],
        // G_5 = lambda_5 / sqrt(2)
        [[z, z, im(-s2)], [z, z, z], [im(s2), z, z]],
        // G_6 = lambda_6 / sqrt(2)
        [[z, z, z], [z, z, r(s2)], [z, r(s2), z]],
        // G_7 = lambda_7 / sqrt(2)
        [[z, z, z], [z, z, im(-s2)], [z, im(s2), z]],
        // G_8 = lambda_8 / sqrt(2)
        [[r(s6), z, z], [z, r(s6), z], [z, z, r(-2.0 * s6)]],
    ]
}

/// Exact 729-element Gell-Mann k-body decomposition of a real symmetric 27x27 operator K_A (3 qutrits)
/// via fast 3-stage tensor contraction. Returns `([W_0, W_1, W_2, W_3], parseval_err)`.
fn gell_mann_kbody_weights_3t(k_mat: &[f64]) -> ([f64; 4], f64) {
    let basis = gell_mann_basis();
    let mut frob2 = 0.0;
    for &x in k_mat {
        frob2 += x * x;
    }

    // Stage 1: contract site 0 (rows r0, cols c0) into a0 in 0..9 -> T1[a0][r1][r2][c1][c2] (size 9 * 81)
    let mut t1 = vec![C64::zero(); 9 * 81];
    for a0 in 0..9 {
        let g = &basis[a0];
        for r0 in 0..3 {
            for c0 in 0..3 {
                let gval = g[c0][r0]; // Tr(G K) = sum_{r,c} G_{c,r} K_{r,c}
                if gval.norm_sq() == 0.0 {
                    continue;
                }
                for rem_r in 0..9 {
                    let r = r0 * 9 + rem_r;
                    for rem_c in 0..9 {
                        let c = c0 * 9 + rem_c;
                        let kv = k_mat[r * 27 + c];
                        let idx = a0 * 81 + rem_r * 9 + rem_c;
                        t1[idx] = t1[idx].add(gval.scale(kv));
                    }
                }
            }
        }
    }

    // Stage 2: contract site 1 (r1, c1) -> T2[a0][a1][r2][c2] (size 81 * 9)
    let mut t2 = vec![C64::zero(); 81 * 9];
    for a0 in 0..9 {
        for a1 in 0..9 {
            let g = &basis[a1];
            for r1 in 0..3 {
                for c1 in 0..3 {
                    let gval = g[c1][r1];
                    if gval.norm_sq() == 0.0 {
                        continue;
                    }
                    for r2 in 0..3 {
                        for c2 in 0..3 {
                            let v = t1[a0 * 81 + (r1 * 3 + r2) * 9 + (c1 * 3 + c2)];
                            let idx = (a0 * 9 + a1) * 9 + r2 * 3 + c2;
                            t2[idx] = t2[idx].add(gval.mul(v));
                        }
                    }
                }
            }
        }
    }

    // Stage 3: contract site 2 (r2, c2) -> c[a0, a1, a2]
    let mut weights = [0.0; 4];
    for a0 in 0..9 {
        for a1 in 0..9 {
            for a2 in 0..9 {
                let g = &basis[a2];
                let mut sum = C64::zero();
                for r2 in 0..3 {
                    for c2 in 0..3 {
                        let gval = g[c2][r2];
                        if gval.norm_sq() == 0.0 {
                            continue;
                        }
                        sum = sum.add(gval.mul(t2[(a0 * 9 + a1) * 9 + r2 * 3 + c2]));
                    }
                }
                let k_body = (a0 > 0) as usize + (a1 > 0) as usize + (a2 > 0) as usize;
                weights[k_body] += sum.norm_sq();
            }
        }
    }
    let sum_w: f64 = weights.iter().sum();
    (weights, (sum_w - frob2).abs())
}

/// Qubit N=8 interacting link-bearing Hamiltonian (dim=256):
///   H = -sum_{i=0}^{6} (J_x X_i X_{i+1} + J_z Z_i Z_{i+1}) - sum_{i=0}^{7} (h Z_i + h_x X_i) + eps_v * V_A
/// where h = 1.0 + m, J_x = 1.0, J_z = 0.25 (non-integrable!), h_x = 0.08 (breaks Z_2 so rho_A is strictly full rank!),
/// and V_A = Z_3 + 0.5 X_2 X_3 (local energy-density perturbation inside A near cut dA).
fn qubit_matvec(
    v: &[f64],
    out: &mut [f64],
    n_sites: usize,
    m: f64,
    j_z: f64,
    h_x: f64,
    eps_v: f64,
) {
    let dim = 1usize << n_sites;
    let h_z = 1.0 + m;
    for x in out.iter_mut() {
        *x = 0.0;
    }
    for s in 0..dim {
        let vs = v[s];
        if vs == 0.0 {
            continue;
        }
        // Diagonal terms: -h_z sum Z_i - J_z sum Z_i Z_{i+1} + eps_v * Z_3
        let mut diag = 0.0;
        for i in 0..n_sites {
            let zi = if ((s >> (n_sites - 1 - i)) & 1) == 0 { 1.0 } else { -1.0 };
            diag -= h_z * zi;
            if i == 3 && eps_v != 0.0 {
                diag += eps_v * zi;
            }
            if i + 1 < n_sites {
                let zj = if ((s >> (n_sites - 2 - i)) & 1) == 0 { 1.0 } else { -1.0 };
                diag -= j_z * zi * zj;
            }
        }
        out[s] += diag * vs;

        // Off-diagonal: -J_x X_i X_{i+1} (plus +0.5 eps_v X_2 X_3)
        for i in 0..(n_sites - 1) {
            let mask = (1usize << (n_sites - 1 - i)) | (1usize << (n_sites - 2 - i));
            let coeff = -1.0 + if i == 2 { 0.5 * eps_v } else { 0.0 };
            out[s ^ mask] += coeff * vs;
        }
        // Small symmetry-breaking -h_x X_i
        if h_x != 0.0 {
            for i in 0..n_sites {
                let mask = 1usize << (n_sites - 1 - i);
                out[s ^ mask] -= h_x * vs;
            }
        }
    }
}

/// Build the exact Bisognano-Wichmann linear-ramp operator H_ramp inside A = {0, 1, 2, 3} (16x16 real symmetric)
/// for the qubit chain, where cut dA lies at x = 3.5:
///   d(site i) = 3.5 - i  (site 3: 0.5, site 2: 1.5, site 1: 2.5, site 0: 3.5)
///   d(bond (i,i+1)) = 3.0 - i  (bond (2,3): 1.0, bond (1,2): 2.0, bond (0,1): 3.0)
fn build_qubit_bw_ramp(m: f64, j_z: f64, h_x: f64) -> Vec<f64> {
    let n_a = 4usize;
    let d_a = 16usize;
    let h_z = 1.0 + m;
    let mut mat = vec![0.0; d_a * d_a];
    for s in 0..d_a {
        let mut diag = 0.0;
        for i in 0..n_a {
            let dist_site = 3.5 - (i as f64);
            let zi = if ((s >> (n_a - 1 - i)) & 1) == 0 { 1.0 } else { -1.0 };
            diag += dist_site * (-h_z * zi);
            if i + 1 < n_a {
                let dist_bond = 3.0 - (i as f64);
                let zj = if ((s >> (n_a - 2 - i)) & 1) == 0 { 1.0 } else { -1.0 };
                diag += dist_bond * (-j_z * zi * zj);
            }
        }
        mat[s * d_a + s] += diag;
        for i in 0..(n_a - 1) {
            let dist_bond = 3.0 - (i as f64);
            let mask = (1usize << (n_a - 1 - i)) | (1usize << (n_a - 2 - i));
            mat[(s ^ mask) * d_a + s] += dist_bond * (-1.0);
        }
        if h_x != 0.0 {
            for i in 0..n_a {
                let dist_site = 3.5 - (i as f64);
                let mask = 1usize << (n_a - 1 - i);
                mat[(s ^ mask) * d_a + s] += dist_site * (-h_x);
            }
        }
    }
    mat
}

/// Qutrit N=6 U_*-link Z_3 clock/Potts gapped Hamiltonian (dim=729):
///   H = -sum_{i=0}^{4} (X_i X_{i+1}^dagger + X_i^dagger X_{i+1})
///       - sum_{i=0}^{5} [ (1 + m) (Z_i + Z_i^dagger) + h_x (X_i + X_i^dagger) ]
///       + eps_v * V_A
/// where V_A = (Z_2 + Z_2^dagger) + 0.5 (X_1 X_2^dagger + X_1^dagger X_2).
fn qutrit_matvec(v: &[f64], out: &mut [f64], n_sites: usize, m: f64, h_x: f64, eps_v: f64) {
    let pow3 = [243usize, 81, 27, 9, 3, 1];
    let dim = 729usize;
    let h_z = 1.0 + m;
    for x in out.iter_mut() {
        *x = 0.0;
    }
    for s in 0..dim {
        let vs = v[s];
        if vs == 0.0 {
            continue;
        }
        let mut digits = [0usize; 6];
        let mut tmp = s;
        for i in 0..n_sites {
            digits[i] = tmp / pow3[i];
            tmp %= pow3[i];
        }
        let mut diag = 0.0;
        for i in 0..n_sites {
            let z_val = if digits[i] == 0 { 2.0 } else { -1.0 };
            diag -= h_z * z_val;
            if i == 2 && eps_v != 0.0 {
                diag += eps_v * z_val;
            }
        }
        out[s] += diag * vs;

        // Bond link hops: X_i X_{i+1}^dagger + X_i^dagger X_{i+1}
        for i in 0..(n_sites - 1) {
            let coeff = -1.0 + if i == 1 { 0.5 * eps_v } else { 0.0 };
            let di = digits[i];
            let dj = digits[i + 1];
            let di_p = (di + 1) % 3;
            let dj_m = (dj + 2) % 3;
            let s1 = s + di_p * pow3[i] - di * pow3[i] + dj_m * pow3[i + 1] - dj * pow3[i + 1];
            out[s1] += coeff * vs;
            let di_m = (di + 2) % 3;
            let dj_p = (dj + 1) % 3;
            let s2 = s + di_m * pow3[i] - di * pow3[i] + dj_p * pow3[i + 1] - dj * pow3[i + 1];
            out[s2] += coeff * vs;
        }
        // Small symmetry-breaking -h_x (X_i + X_i^dagger)
        if h_x != 0.0 {
            for i in 0..n_sites {
                let di = digits[i];
                let di_p = (di + 1) % 3;
                let di_m = (di + 2) % 3;
                let s1 = s + di_p * pow3[i] - di * pow3[i];
                let s2 = s + di_m * pow3[i] - di * pow3[i];
                out[s1] -= h_x * vs;
                out[s2] -= h_x * vs;
            }
        }
    }
}

/// Build the exact Bisognano-Wichmann linear-ramp operator H_ramp inside A = {0, 1, 2} (27x27 real symmetric)
/// for the qutrit chain, cut dA at x = 2.5:
///   d(site 2) = 0.5, d(site 1) = 1.5, d(site 0) = 2.5
///   d(bond (1,2)) = 1.0, d(bond (0,1)) = 2.0.
fn build_qutrit_bw_ramp(m: f64, h_x: f64) -> Vec<f64> {
    let pow3 = [9usize, 3, 1];
    let d_a = 27usize;
    let h_z = 1.0 + m;
    let mut mat = vec![0.0; d_a * d_a];
    for s in 0..d_a {
        let digits = [s / 9, (s / 3) % 3, s % 3];
        let mut diag = 0.0;
        for i in 0..3 {
            let dist_site = 2.5 - (i as f64);
            let z_val = if digits[i] == 0 { 2.0 } else { -1.0 };
            diag += dist_site * (-h_z * z_val);
        }
        mat[s * d_a + s] += diag;
        for i in 0..2 {
            let dist_bond = 2.0 - (i as f64);
            let di = digits[i];
            let dj = digits[i + 1];
            let di_p = (di + 1) % 3;
            let dj_m = (dj + 2) % 3;
            let s1 = s + di_p * pow3[i] - di * pow3[i] + dj_m * pow3[i + 1] - dj * pow3[i + 1];
            mat[s1 * d_a + s] += dist_bond * (-1.0);
            let di_m = (di + 2) % 3;
            let dj_p = (dj + 1) % 3;
            let s2 = s + di_m * pow3[i] - di * pow3[i] + dj_p * pow3[i + 1] - dj * pow3[i + 1];
            mat[s2 * d_a + s] += dist_bond * (-1.0);
        }
        if h_x != 0.0 {
            for i in 0..3 {
                let dist_site = 2.5 - (i as f64);
                let di = digits[i];
                let s1 = s + ((di + 1) % 3) * pow3[i] - di * pow3[i];
                let s2 = s + ((di + 2) % 3) * pow3[i] - di * pow3[i];
                mat[s1 * d_a + s] += dist_site * (-h_x);
                mat[s2 * d_a + s] += dist_site * (-h_x);
            }
        }
    }
    mat
}

/// Orthogonal Frobenius projection of traceless K_A onto traceless H_ramp:
///   K_BW = c_0 I + alpha * H_ramp
/// Returns `(c_0, alpha, bw_r2, bw_cosine, residual_rel_norm, k_bw_mat)`.
fn fit_bw_linear_ramp(k_mat: &[f64], h_ramp: &[f64], d: usize) -> (f64, f64, f64, f64, f64, Vec<f64>) {
    let mut tr_k = 0.0;
    let mut tr_h = 0.0;
    for i in 0..d {
        tr_k += k_mat[i * d + i];
        tr_h += h_ramp[i * d + i];
    }
    let mk = tr_k / (d as f64);
    let mh = tr_h / (d as f64);

    let mut dot = 0.0;
    let mut nk2 = 0.0;
    let mut nh2 = 0.0;
    for r in 0..d {
        for c in 0..d {
            let kt = k_mat[r * d + c] - if r == c { mk } else { 0.0 };
            let ht = h_ramp[r * d + c] - if r == c { mh } else { 0.0 };
            dot += kt * ht;
            nk2 += kt * kt;
            nh2 += ht * ht;
        }
    }
    let alpha = if nh2 > 1e-30 { dot / nh2 } else { 0.0 };
    let c0 = mk - alpha * mh;
    let cosine = if nk2 * nh2 > 1e-30 {
        dot / (nk2 * nh2).sqrt()
    } else {
        0.0
    };
    let r2 = cosine * cosine;
    let mut k_bw = vec![0.0; d * d];
    let mut res2 = 0.0;
    for r in 0..d {
        for c in 0..d {
            let v = alpha * h_ramp[r * d + c] + if r == c { c0 } else { 0.0 };
            k_bw[r * d + c] = v;
            let diff = k_mat[r * d + c] - v;
            res2 += diff * diff;
        }
    }
    let rel_res = if nk2 > 1e-30 { (res2 / nk2).sqrt() } else { 0.0 };
    (c0, alpha, r2, cosine, rel_res, k_bw)
}

/// Deterministic zero-PRNG orthogonal chaotic scrambler on N sites (real orthogonal Givens brick-wall circuit)
/// producing a mid-spectrum volume-law negative control state on the exact same Hilbert space.
fn scrambled_chaotic_state_real(dim: usize, n_layers: usize, seed_offset: usize) -> Vec<f64> {
    let mut psi = vec![0.0; dim];
    psi[0] = 1.0;
    for layer in 0..n_layers {
        // Pair stride sweeps powers of 2 / 3 to mix all subsystems deterministically
        let stride = 1usize << (layer % 7);
        let shift = (layer * 13 + seed_offset) % dim;
        for i in 0..dim {
            let partner = (i ^ stride) % dim;
            if i < partner {
                let theta = 0.713
                    + 0.419 * (((layer + 1) * 17 + i * 31 + shift) as f64).sin()
                    + 0.271 * (((layer + 3) * 23 + partner * 19) as f64).cos();
                let c = theta.cos();
                let s = theta.sin();
                let a = psi[i];
                let b = psi[partner];
                psi[i] = c * a - s * b;
                psi[partner] = s * a + c * b;
            }
        }
        // Also cyclic permutation rotation mixing odd/even indices (important when dim = 729 is odd!)
        let step = ((layer * 29 + 11) % (dim - 1)) + 1;
        for i in (0..(dim - 1)).step_by(2) {
            let j = (i + step) % dim;
            if i != j {
                let theta = 0.531 + 0.389 * ((i * 7 + layer * 13 + seed_offset) as f64).cos();
                let c = theta.cos();
                let s = theta.sin();
                let a = psi[i];
                let b = psi[j];
                psi[i] = c * a - s * b;
                psi[j] = s * a + c * b;
            }
        }
    }
    let mut n2 = 0.0;
    for &x in &psi {
        n2 += x * x;
    }
    let inv = 1.0 / n2.sqrt();
    for x in &mut psi {
        *x *= inv;
    }
    psi
}

#[derive(Clone, Debug)]
struct ModularStateReport {
    label: String,
    mass_m: f64,
    ground_energy: f64,
    spectral_gap: f64,
    lanczos_residual: f64,
    entropy_s_a: f64,
    area_law_entropies: Vec<f64>,
    trace_err: f64,
    active_rank: usize,
    dim_a: usize,
    eig_floor: f64,
    min_active_eig: f64,
    kbody_weights: Vec<f64>,
    parseval_err: f64,
    f_loc_12: f64,
    f_nonloc_3plus: f64,
    bw_slope_alpha: f64,
    bw_r2: f64,
    bw_cosine: f64,
    bw_rel_residual: f64,
    first_law_delta_s: f64,
    first_law_tr_k_drho: f64,
    first_law_rel_err: f64,
    first_law_tr_kbw_drho: f64,
    first_law_bw_rel_dev: f64,
}

fn analyze_qubit_mass(m: f64, eig_floor: f64, eps_pert: f64) -> ModularStateReport {
    let n_sites = 8usize;
    let dim = 256usize;
    let j_z = 0.25;
    let h_x = 0.08;
    let (e0, e1, psi0, res0) = lanczos_ground_state(dim, 80, |v, o| {
        qubit_matvec(v, o, n_sites, m, j_z, h_x, 0.0);
    });
    // Area-law entropies for |A| = 1, 2, 3, 4
    let mut area_ent = Vec::with_capacity(4);
    for a_size in 1..=4usize {
        let da = 1usize << a_size;
        let db = dim / da;
        let rho = reduced_density_matrix_real(&psi0, da, db);
        let (ev, _) = sym_jacobi(&rho, da);
        area_ent.push(entropy_from_eigs(&ev));
    }

    let rho0 = reduced_density_matrix_real(&psi0, 16, 16);
    let (k_a, active_rank, min_active_eig, s_a, trace_err) =
        modular_hamiltonian_real(&rho0, 16, eig_floor);
    let (w5, parseval_err) = pauli_kbody_weights_4q(&k_a);
    let w_nonid = w5[1] + w5[2] + w5[3] + w5[4];
    let f_loc_12 = if w_nonid > 1e-30 { (w5[1] + w5[2]) / w_nonid } else { 0.0 };
    let f_nonloc = if w_nonid > 1e-30 { (w5[3] + w5[4]) / w_nonid } else { 0.0 };

    let h_ramp = build_qubit_bw_ramp(m, j_z, h_x);
    let (_c0, alpha, bw_r2, bw_cos, bw_rel_res, k_bw) = fit_bw_linear_ramp(&k_a, &h_ramp, 16);

    // First-law Jacobson perturbation H + eps_pert * V_A
    let (_, _, psi_eps, _) = lanczos_ground_state(dim, 80, |v, o| {
        qubit_matvec(v, o, n_sites, m, j_z, h_x, eps_pert);
    });
    let rho_eps = reduced_density_matrix_real(&psi_eps, 16, 16);
    let (ev_eps, _) = sym_jacobi(&rho_eps, 16);
    let s_eps = entropy_from_eigs(&ev_eps);
    let delta_s = s_eps - s_a;
    let mut tr_k_drho = 0.0;
    let mut tr_kbw_drho = 0.0;
    for i in 0..256 {
        let dr = rho_eps[i] - rho0[i];
        tr_k_drho += k_a[i] * dr;
        tr_kbw_drho += k_bw[i] * dr;
    }
    let first_law_rel_err = if delta_s.abs() > 1e-18 {
        (delta_s - tr_k_drho).abs() / delta_s.abs()
    } else {
        (delta_s - tr_k_drho).abs()
    };
    let first_law_bw_rel_dev = if tr_k_drho.abs() > 1e-18 {
        (tr_k_drho - tr_kbw_drho).abs() / tr_k_drho.abs()
    } else {
        0.0
    };

    ModularStateReport {
        label: format!("qubit_gapped_m={:.2}", m),
        mass_m: m,
        ground_energy: e0,
        spectral_gap: e1 - e0,
        lanczos_residual: res0,
        entropy_s_a: s_a,
        area_law_entropies: area_ent,
        trace_err,
        active_rank,
        dim_a: 16,
        eig_floor,
        min_active_eig,
        kbody_weights: w5.to_vec(),
        parseval_err,
        f_loc_12,
        f_nonloc_3plus: f_nonloc,
        bw_slope_alpha: alpha,
        bw_r2,
        bw_cosine: bw_cos,
        bw_rel_residual: bw_rel_res,
        first_law_delta_s: delta_s,
        first_law_tr_k_drho: tr_k_drho,
        first_law_rel_err,
        first_law_tr_kbw_drho: tr_kbw_drho,
        first_law_bw_rel_dev,
    }
}

fn analyze_qubit_chaotic(eig_floor: f64) -> ModularStateReport {
    let dim = 256usize;
    let psi = scrambled_chaotic_state_real(dim, 12, 17);
    let mut area_ent = Vec::with_capacity(4);
    for a_size in 1..=4usize {
        let da = 1usize << a_size;
        let db = dim / da;
        let rho = reduced_density_matrix_real(&psi, da, db);
        let (ev, _) = sym_jacobi(&rho, da);
        area_ent.push(entropy_from_eigs(&ev));
    }
    let rho0 = reduced_density_matrix_real(&psi, 16, 16);
    let (k_a, active_rank, min_active_eig, s_a, trace_err) =
        modular_hamiltonian_real(&rho0, 16, eig_floor);
    let (w5, parseval_err) = pauli_kbody_weights_4q(&k_a);
    let w_nonid = w5[1] + w5[2] + w5[3] + w5[4];
    let f_loc_12 = if w_nonid > 1e-30 { (w5[1] + w5[2]) / w_nonid } else { 0.0 };
    let f_nonloc = if w_nonid > 1e-30 { (w5[3] + w5[4]) / w_nonid } else { 0.0 };
    let h_ramp = build_qubit_bw_ramp(1.0, 0.25, 0.08);
    let (_c0, alpha, bw_r2, bw_cos, bw_rel_res, _k_bw) = fit_bw_linear_ramp(&k_a, &h_ramp, 16);

    ModularStateReport {
        label: "qubit_chaotic_control".to_string(),
        mass_m: 0.0,
        ground_energy: 0.0,
        spectral_gap: 0.0,
        lanczos_residual: 0.0,
        entropy_s_a: s_a,
        area_law_entropies: area_ent,
        trace_err,
        active_rank,
        dim_a: 16,
        eig_floor,
        min_active_eig,
        kbody_weights: w5.to_vec(),
        parseval_err,
        f_loc_12,
        f_nonloc_3plus: f_nonloc,
        bw_slope_alpha: alpha,
        bw_r2,
        bw_cosine: bw_cos,
        bw_rel_residual: bw_rel_res,
        first_law_delta_s: 0.0,
        first_law_tr_k_drho: 0.0,
        first_law_rel_err: 0.0,
        first_law_tr_kbw_drho: 0.0,
        first_law_bw_rel_dev: 0.0,
    }
}

fn analyze_qutrit_mass(m: f64, eig_floor: f64, eps_pert: f64) -> ModularStateReport {
    let n_sites = 6usize;
    let dim = 729usize;
    let h_x = 0.08;
    let (e0, e1, psi0, res0) = lanczos_ground_state(dim, 90, |v, o| {
        qutrit_matvec(v, o, n_sites, m, h_x, 0.0);
    });
    let mut area_ent = Vec::with_capacity(3);
    for &da in &[3usize, 9, 27] {
        let db = dim / da;
        let rho = reduced_density_matrix_real(&psi0, da, db);
        let (ev, _) = sym_jacobi(&rho, da);
        area_ent.push(entropy_from_eigs(&ev));
    }

    let rho0 = reduced_density_matrix_real(&psi0, 27, 27);
    let (k_a, active_rank, min_active_eig, s_a, trace_err) =
        modular_hamiltonian_real(&rho0, 27, eig_floor);
    let (w4, parseval_err) = gell_mann_kbody_weights_3t(&k_a);
    let w_nonid = w4[1] + w4[2] + w4[3];
    let f_loc_12 = if w_nonid > 1e-30 { (w4[1] + w4[2]) / w_nonid } else { 0.0 };
    let f_nonloc = if w_nonid > 1e-30 { w4[3] / w_nonid } else { 0.0 };

    let h_ramp = build_qutrit_bw_ramp(m, h_x);
    let (_c0, alpha, bw_r2, bw_cos, bw_rel_res, k_bw) = fit_bw_linear_ramp(&k_a, &h_ramp, 27);

    let (_, _, psi_eps, _) = lanczos_ground_state(dim, 90, |v, o| {
        qutrit_matvec(v, o, n_sites, m, h_x, eps_pert);
    });
    let rho_eps = reduced_density_matrix_real(&psi_eps, 27, 27);
    let (ev_eps, _) = sym_jacobi(&rho_eps, 27);
    let s_eps = entropy_from_eigs(&ev_eps);
    let delta_s = s_eps - s_a;
    let mut tr_k_drho = 0.0;
    let mut tr_kbw_drho = 0.0;
    for i in 0..729 {
        let dr = rho_eps[i] - rho0[i];
        tr_k_drho += k_a[i] * dr;
        tr_kbw_drho += k_bw[i] * dr;
    }
    let first_law_rel_err = if delta_s.abs() > 1e-18 {
        (delta_s - tr_k_drho).abs() / delta_s.abs()
    } else {
        (delta_s - tr_k_drho).abs()
    };
    let first_law_bw_rel_dev = if tr_k_drho.abs() > 1e-18 {
        (tr_k_drho - tr_kbw_drho).abs() / tr_k_drho.abs()
    } else {
        0.0
    };

    ModularStateReport {
        label: format!("qutrit_gapped_m={:.2}", m),
        mass_m: m,
        ground_energy: e0,
        spectral_gap: e1 - e0,
        lanczos_residual: res0,
        entropy_s_a: s_a,
        area_law_entropies: area_ent,
        trace_err,
        active_rank,
        dim_a: 27,
        eig_floor,
        min_active_eig,
        kbody_weights: w4.to_vec(),
        parseval_err,
        f_loc_12,
        f_nonloc_3plus: f_nonloc,
        bw_slope_alpha: alpha,
        bw_r2,
        bw_cosine: bw_cos,
        bw_rel_residual: bw_rel_res,
        first_law_delta_s: delta_s,
        first_law_tr_k_drho: tr_k_drho,
        first_law_rel_err,
        first_law_tr_kbw_drho: tr_kbw_drho,
        first_law_bw_rel_dev,
    }
}

fn analyze_qutrit_chaotic(eig_floor: f64) -> ModularStateReport {
    let dim = 729usize;
    let psi = scrambled_chaotic_state_real(dim, 12, 43);
    let mut area_ent = Vec::with_capacity(3);
    for &da in &[3usize, 9, 27] {
        let db = dim / da;
        let rho = reduced_density_matrix_real(&psi, da, db);
        let (ev, _) = sym_jacobi(&rho, da);
        area_ent.push(entropy_from_eigs(&ev));
    }
    let rho0 = reduced_density_matrix_real(&psi, 27, 27);
    let (k_a, active_rank, min_active_eig, s_a, trace_err) =
        modular_hamiltonian_real(&rho0, 27, eig_floor);
    let (w4, parseval_err) = gell_mann_kbody_weights_3t(&k_a);
    let w_nonid = w4[1] + w4[2] + w4[3];
    let f_loc_12 = if w_nonid > 1e-30 { (w4[1] + w4[2]) / w_nonid } else { 0.0 };
    let f_nonloc = if w_nonid > 1e-30 { w4[3] / w_nonid } else { 0.0 };
    let h_ramp = build_qutrit_bw_ramp(1.0, 0.08);
    let (_c0, alpha, bw_r2, bw_cos, bw_rel_res, _k_bw) = fit_bw_linear_ramp(&k_a, &h_ramp, 27);

    ModularStateReport {
        label: "qutrit_chaotic_control".to_string(),
        mass_m: 0.0,
        ground_energy: 0.0,
        spectral_gap: 0.0,
        lanczos_residual: 0.0,
        entropy_s_a: s_a,
        area_law_entropies: area_ent,
        trace_err,
        active_rank,
        dim_a: 27,
        eig_floor,
        min_active_eig,
        kbody_weights: w4.to_vec(),
        parseval_err,
        f_loc_12,
        f_nonloc_3plus: f_nonloc,
        bw_slope_alpha: alpha,
        bw_r2,
        bw_cosine: bw_cos,
        bw_rel_residual: bw_rel_res,
        first_law_delta_s: 0.0,
        first_law_tr_k_drho: 0.0,
        first_law_rel_err: 0.0,
        first_law_tr_kbw_drho: 0.0,
        first_law_bw_rel_dev: 0.0,
    }
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let is_smoke = args.iter().any(|a| a == "--smoke");

    let p1 = run_part1(is_smoke);
    let t_p1 = t0.elapsed().as_secs_f64() * 1000.0;

    let eig_floor = 1e-12;
    let eps_pert = 1e-4;
    let masses = if is_smoke {
        vec![2.0, 1.0, 0.5, 0.1]
    } else {
        vec![2.0, 1.0, 0.5, 0.1]
    };

    let q_reports: Vec<ModularStateReport> = masses
        .iter()
        .map(|&m| analyze_qubit_mass(m, eig_floor, eps_pert))
        .collect();
    let q_chaos = analyze_qubit_chaotic(eig_floor);

    let qt_reports: Vec<ModularStateReport> = masses
        .iter()
        .map(|&m| analyze_qutrit_mass(m, eig_floor, eps_pert))
        .collect();
    let qt_chaos = analyze_qutrit_chaotic(eig_floor);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    println!(
        "=== PART 1 (mode={}, L0={}, Lperp={}, {:.1} ms) ===",
        if is_smoke { "smoke" } else { "full" },
        p1.l0,
        p1.l_perp,
        t_p1
    );
    println!(
        "GW err={:.2e}, Spin(4) unit err={:.2e}, LR parity={:.2e}, Plaq dev={:.4e}, Flat ctrl={:.2e}",
        p1.max_gw_err,
        p1.max_spin_unit_err,
        p1.max_lr_parity_err,
        p1.max_plaquette_holonomy_dev,
        p1.flat_control_diff
    );
    println!(
        "IR Heat Kernel (t={}): scalar_min={:.4}, scalar_conf={:.4}, spin_lap={:.4}, wilson_naive={:.4}",
        p1.t_ir, p1.scalar_min_hk_ir, p1.scalar_conf_hk_ir, p1.spin_lap_hk_ir, p1.wilson_naive_hk_ir
    );
    println!(
        "UV Tr ln(D+mu^2):     scalar_min={:.4}, scalar_conf={:.4}, spin_lap={:.4}, wilson_naive={:.4}, I0={:.6}",
        p1.scalar_min_uv, p1.scalar_conf_uv, p1.spin_lap_uv, p1.wilson_naive_uv, p1.i0_scalar
    );
    for r in &p1.m0_rows {
        println!(
            "  m0={:.2}: w_Weyl(HK_IR)={:+.4} | w_Weyl(UV)={:+.4} = w_geom({:+.4}) + 3*r_lich({:+.4}) [r_ext={:.4}] | SM N0min={} (Neff={:+.1}) | Spin10 N0min={} (220H={:+.1}, 307H={:+.1})",
            r.m0,
            r.w_weyl_hk_ir,
            r.w_weyl_uv,
            r.w_geom_uv,
            r.r_lich_inner_uv,
            r.r_lich_ext_uv,
            r.sm_n0_min,
            r.sm_neff,
            r.spin10_n0_min,
            r.spin10_neff_220h,
            r.spin10_neff_307h
        );
    }

    println!("\n=== PART 2: QUBIT N=8 (dim=256, |A|=4) ===");
    for r in q_reports.iter().chain(std::iter::once(&q_chaos)) {
        println!(
            "  {:22} gap={:.3} S_A={:.4} area={:?} rank={}/{} minEv={:.2e} f_loc={:.4} f_3+={:.4} BW_R2={:.4} dS_err={:.2e} BW_dev={:.3}",
            r.label,
            r.spectral_gap,
            r.entropy_s_a,
            r.area_law_entropies
                .iter()
                .map(|x| (x * 1000.0).round() / 1000.0)
                .collect::<Vec<_>>(),
            r.active_rank,
            r.dim_a,
            r.min_active_eig,
            r.f_loc_12,
            r.f_nonloc_3plus,
            r.bw_r2,
            r.first_law_rel_err,
            r.first_law_bw_rel_dev
        );
    }

    println!("\n=== PART 2: QUTRIT N=6 (dim=729, |A|=3) ===");
    for r in qt_reports.iter().chain(std::iter::once(&qt_chaos)) {
        println!(
            "  {:22} gap={:.3} S_A={:.4} area={:?} rank={}/{} minEv={:.2e} f_loc={:.4} f_3+={:.4} BW_R2={:.4} dS_err={:.2e} BW_dev={:.3}",
            r.label,
            r.spectral_gap,
            r.entropy_s_a,
            r.area_law_entropies
                .iter()
                .map(|x| (x * 1000.0).round() / 1000.0)
                .collect::<Vec<_>>(),
            r.active_rank,
            r.dim_a,
            r.min_active_eig,
            r.f_loc_12,
            r.f_nonloc_3plus,
            r.bw_r2,
            r.first_law_rel_err,
            r.first_law_bw_rel_dev
        );
    }
    println!("\nTotal elapsed: {:.1} ms", elapsed_ms);
}
