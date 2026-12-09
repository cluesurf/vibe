#![forbid(unsafe_code)]
#![deny(warnings)]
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
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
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
/// `vecs[col * n + row]` is component `row` of eigenvector `col`.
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

/// Direct complex Hermitian cyclic Jacobi eigensolver (`A V = V diag(E)`, sorted ascending).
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

/// Deterministic real symmetric Lanczos with two-pass full Gram-Schmidt reorthogonalization.
fn lanczos_ground_state<F>(dim: usize, max_iters: usize, mut matvec: F) -> (f64, f64, Vec<f64>, f64)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let k_max = max_iters.min(dim);
    let mut q_basis: Vec<Vec<f64>> = Vec::with_capacity(k_max);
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
        let coeff = evecs[j];
        let qj = &q_basis[j];
        for i in 0..dim {
            psi0[i] += coeff * qj[i];
        }
    }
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

fn gamma_matrices() -> ([[[C64; 4]; 4]; 4], [f64; 4]) {
    let z = C64::zero();
    let one = C64::one();
    let neg_one = C64::new(-1.0, 0.0);
    let i = C64::new(0.0, 1.0);
    let neg_i = C64::new(0.0, -1.0);
    let sig: [[[C64; 2]; 2]; 4] = [
        [[one, z], [z, one]],
        [[z, neg_i], [neg_i, z]],
        [[z, neg_one], [one, z]],
        [[neg_i, z], [z, i]],
    ];
    let bsig: [[[C64; 2]; 2]; 4] = [
        [[one, z], [z, one]],
        [[z, i], [i, z]],
        [[z, one], [neg_one, z]],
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
    (gam, [-1.0, -1.0, 1.0, 1.0])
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

/// Exact Spin(4) = SU(2)_L x SU(2)_R link transporter U_spin = exp(a1 gamma_{10} + a2 gamma_{20}).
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
    let z = C64::zero();
    let dc = C64::new(c, 0.0);
    [
        [dc, C64::new(-s2, -s1), z, z],
        [C64::new(s2, -s1), dc, z, z],
        [z, z, dc, C64::new(s2, s1)],
        [z, z, C64::new(-s2, s1), dc],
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
            r_lat[x0] = -(df * df + db * db);
            r_sum += r_lat[x0];
        }
        Self {
            l0,
            beta,
            r_lat,
            r_avg: r_sum / (l0 as f64),
            q_hat_sq: 2.0 * (1.0 - q.cos()),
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

fn build_curved_scalar(prof: &CurvedProfile, roots: &[D4Root; 24], k: [f64; 3], xi: f64) -> Vec<f64> {
    let l0 = prof.l0;
    let mut mat = vec![0.0; l0 * l0];
    for x0 in 0..l0 {
        mat[x0 * l0 + x0] += xi * prof.r_lat[x0];
        for r in roots {
            let (b_mid, _, y0) = prof.link_beta_and_deriv(x0, r.dx[0]);
            let w = plane_weight(b_mid, r.plane_a, r.plane_b);
            let kdot = k[0] * (r.dx[1] as f64) + k[1] * (r.dx[2] as f64) + k[2] * (r.dx[3] as f64);
            mat[x0 * l0 + x0] += w;
            mat[x0 * l0 + y0] -= w * kdot.cos();
        }
    }
    mat
}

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
    let mut max_unit_err = 0.0_f64;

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
                max_unit_err = max_unit_err.max(u_err);
            }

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
                    dslash[ra * n + cb] = dslash[ra * n + cb]
                        .add(gu[a][b].add(ug[a][b]).scale(1.0 / 24.0).mul(phase));
                }
            }
        }
    }
    (lap, dslash, max_unit_err)
}

/// Exact SO(4) vector parallel transporter `U_vec = exp(A)` matching `Spin(4)` rotation angles
/// `theta_1 = 2 a_1 = bp * dx_1 * exp(+beta_mid)` and `theta_2 = 2 a_2 = -bp * dx_2 * exp(-beta_mid)`.
fn so4_transporter(t1: f64, t2: f64) -> [[f64; 4]; 4] {
    let theta = (t1 * t1 + t2 * t2).sqrt();
    let s = if theta < 1e-12 {
        1.0 - theta * theta / 6.0
    } else {
        theta.sin() / theta
    };
    let c1 = if theta < 1e-12 {
        0.5 - theta * theta / 24.0
    } else {
        (1.0 - theta.cos()) / (theta * theta)
    };
    [
        [1.0 - c1 * (t1 * t1 + t2 * t2), -s * t1, -s * t2, 0.0],
        [s * t1, 1.0 - c1 * t1 * t1, -c1 * t1 * t2, 0.0],
        [s * t2, -c1 * t1 * t2, 1.0 - c1 * t2 * t2, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ]
}

/// Build the curved 4D `D_4` 4-component covariant vector Laplacian `-nabla_vec^2` and the
/// `a_1(R)` Hodge-de Rham 1-form Laplacian `Delta_Hodge = -nabla_vec^2 + diag(r_lat, 0, 0, 0)`
/// on the exact same unimodular curved `D_4` background (dropping the `O(eps q^2)` traceless
/// `+/- beta''` Ricci components whose square enters `a_2(R_{mu nu}^2) = O(eps^2 q^4)` at finite `L_0`).
fn build_curved_vector_ops(
    prof: &CurvedProfile,
    roots: &[D4Root; 24],
    k: [f64; 3],
) -> (Vec<C64>, Vec<C64>, f64) {
    let l0 = prof.l0;
    let n = 4 * l0;
    let mut vec_lap = vec![C64::zero(); n * n];
    let mut max_orth_err = 0.0_f64;

    for x0 in 0..l0 {
        for r in roots {
            let (b_mid, bp, y0) = prof.link_beta_and_deriv(x0, r.dx[0]);
            let w = plane_weight(b_mid, r.plane_a, r.plane_b);
            let kdot = k[0] * (r.dx[1] as f64) + k[1] * (r.dx[2] as f64) + k[2] * (r.dx[3] as f64);
            let phase = C64::cis(kdot);
            let t1 = bp * (r.dx[1] as f64) * b_mid.exp();
            let t2 = -bp * (r.dx[2] as f64) * (-b_mid).exp();
            let u_vec = so4_transporter(t1, t2);

            if x0 == 0 {
                let mut o_err = 0.0_f64;
                for i in 0..4 {
                    for j in 0..4 {
                        let mut s = 0.0;
                        for m in 0..4 {
                            s += u_vec[m][i] * u_vec[m][j];
                        }
                        let target = if i == j { 1.0 } else { 0.0 };
                        o_err = o_err.max((s - target).abs());
                    }
                }
                max_orth_err = max_orth_err.max(o_err);
            }

            for a in 0..4 {
                let ra = 4 * x0 + a;
                vec_lap[ra * n + ra].re += w;
                for b in 0..4 {
                    let cb = 4 * y0 + b;
                    vec_lap[ra * n + cb] = vec_lap[ra * n + cb].sub(phase.scale(w * u_vec[a][b]));
                }
            }
        }
    }

    let mut vec_hodge = vec_lap.clone();
    for x0 in 0..l0 {
        let r0 = 4 * x0;
        vec_hodge[r0 * n + r0].re += prof.r_lat[x0];
    }
    (vec_lap, vec_hodge, max_orth_err)
}

#[derive(Clone, Default)]
struct SpectralAcc {
    tr_ln: f64,
    hk_ir: f64,
    tr_inv: f64,
}

impl SpectralAcc {
    fn add_slice(&mut self, evals: &[f64], w: f64, mu_sq: f64, t_ir: f64, skip_first: usize) {
        let mut s_ln = 0.0;
        let mut s_hk = 0.0;
        let mut s_inv = 0.0;
        for (idx, &ev) in evals.iter().enumerate() {
            let lam = ev.max(0.0);
            s_hk += (-t_ir * lam).exp();
            if idx >= skip_first {
                let shifted = lam + mu_sq;
                s_ln += shifted.ln();
                s_inv += 1.0 / shifted;
            }
        }
        self.tr_ln += w * s_ln;
        self.hk_ir += w * s_hk;
        self.tr_inv += w * s_inv;
    }

    fn add_slice_signed(&mut self, evals: &[f64], w: f64, mu_sq: f64, t_ir: f64, skip_first: usize) {
        let mut s_ln = 0.0;
        let mut s_hk = 0.0;
        let mut s_inv = 0.0;
        for (idx, &ev) in evals.iter().enumerate() {
            s_hk += (-t_ir * ev).exp();
            if idx >= skip_first {
                let shifted = (ev + mu_sq).max(1e-30);
                s_ln += shifted.ln();
                s_inv += 1.0 / shifted;
            }
        }
        self.tr_ln += w * s_ln;
        self.hk_ir += w * s_hk;
        self.tr_inv += w * s_inv;
    }

    fn add_single(&mut self, lam: f64, w: f64, mu_sq: f64, t_ir: f64, skip_zero: bool) {
        let l = lam.max(0.0);
        self.hk_ir += w * (-t_ir * l).exp();
        if !skip_zero {
            let shifted = l + mu_sq;
            self.tr_ln += w * shifted.ln();
            self.tr_inv += w * (1.0 / shifted);
        }
    }

    fn scale(&mut self, s: f64) {
        self.tr_ln *= s;
        self.hk_ir *= s;
        self.tr_inv *= s;
    }
}

/// Exact analytical evaluation for constant metric beta_0 (covers flat beta_0 = 0 and sheared beta_0 = eps).
/// Excludes the zero mode at (0,0,0,0) and (pi,pi,pi,pi) from Tr ln / Tr inv to eliminate finite-volume 1/(L^4 mu^2) pole.
fn evaluate_const_analytic(
    l0: usize,
    l_perp: usize,
    beta0: f64,
    m0_vals: &[f64],
    mu_sq: f64,
    t_ir: f64,
) -> (SpectralAcc, SpectralAcc, SpectralAcc, Vec<SpectralAcc>) {
    let w01 = plane_weight(beta0, 0, 1);
    let w02 = plane_weight(beta0, 0, 2);
    let w03 = plane_weight(beta0, 0, 3);
    let w12 = plane_weight(beta0, 1, 2);
    let w13 = plane_weight(beta0, 1, 3);
    let w23 = plane_weight(beta0, 2, 3);
    let e_neg = (-beta0).exp();
    let e_pos = beta0.exp();

    let mut s0 = SpectralAcc::default();
    let mut sl = SpectralAcc::default();
    let mut wn = SpectralAcc::default();
    let mut ov = vec![SpectralAcc::default(); m0_vals.len()];

    let h0 = l0 / 2;
    let hp = l_perp / 2;
    let mult = |i: usize, h: usize| if i == 0 || i == h { 1.0 } else { 2.0 };

    for i0 in 0..=h0 {
        let k0 = 2.0 * PI * (i0 as f64) / (l0 as f64);
        let c0 = k0.cos();
        let sn0 = k0.sin();
        let m0_w = mult(i0, h0);
        for i1 in 0..=hp {
            let k1 = 2.0 * PI * (i1 as f64) / (l_perp as f64);
            let c1 = k1.cos();
            let sn1 = k1.sin();
            let m01 = m0_w * mult(i1, hp);
            for i2 in 0..=hp {
                let k2 = 2.0 * PI * (i2 as f64) / (l_perp as f64);
                let c2 = k2.cos();
                let sn2 = k2.sin();
                let m012 = m01 * mult(i2, hp);
                for i3 in 0..=hp {
                    let k3 = 2.0 * PI * (i3 as f64) / (l_perp as f64);
                    let c3 = k3.cos();
                    let sn3 = k3.sin();
                    let w = m012 * mult(i3, hp);
                    let is_zm = (i0 == 0 && i1 == 0 && i2 == 0 && i3 == 0)
                        || (i0 == h0 && i1 == hp && i2 == hp && i3 == hp);

                    let lap = 4.0
                        * (w01 * (1.0 - c0 * c1)
                            + w02 * (1.0 - c0 * c2)
                            + w03 * (1.0 - c0 * c3)
                            + w12 * (1.0 - c1 * c2)
                            + w13 * (1.0 - c1 * c3)
                            + w23 * (1.0 - c2 * c3));
                    let sd0 = (1.0 / 3.0) * sn0 * (c1 + c2 + c3);
                    let sd1 = e_neg * (1.0 / 3.0) * sn1 * (c0 + c2 + c3);
                    let sd2 = e_pos * (1.0 / 3.0) * sn2 * (c0 + c1 + c3);
                    let sd3 = (1.0 / 3.0) * sn3 * (c0 + c1 + c2);
                    let s2 = sd0 * sd0 + sd1 * sd1 + sd2 * sd2 + sd3 * sd3;

                    s0.add_single(lap, w, mu_sq, t_ir, is_zm);
                    sl.add_single(lap, 4.0 * w, mu_sq, t_ir, is_zm);
                    wn.add_single(s2 + 0.25 * lap * lap, 4.0 * w, mu_sq, t_ir, is_zm);

                    let half_lap = 0.5 * lap;
                    for (j, &m0) in m0_vals.iter().enumerate() {
                        let b = half_lap - m0;
                        let r = (b * b + s2).sqrt();
                        let dov = if b < 0.0 {
                            2.0 * m0 * m0 * (s2 / (r * (r - b)))
                        } else {
                            2.0 * m0 * m0 * ((r + b) / r)
                        };
                        ov[j].add_single(dov, 4.0 * w, mu_sq, t_ir, is_zm);
                    }
                }
            }
        }
    }
    let sc = 1.0 / ((l0 as f64) * ((l_perp * l_perp * l_perp) as f64));
    s0.scale(sc);
    sl.scale(sc);
    wn.scale(sc);
    for o in &mut ov {
        o.scale(sc);
    }
    (s0, sl, wn, ov)
}

struct CurvedEvalBundle {
    scalar_min: SpectralAcc,
    scalar_conf: SpectralAcc,
    spin_lap: SpectralAcc,
    wilson_naive: SpectralAcc,
    vec_lap: SpectralAcc,
    vec_hodge: SpectralAcc,
    overlap: Vec<SpectralAcc>,
    max_gw_err: f64,
    max_spin_unit_err: f64,
    max_so4_orth_err: f64,
    max_lr_parity_err: f64,
    max_plaq_dev: f64,
}

fn evaluate_curved_background(
    l0: usize,
    l_perp: usize,
    eps: f64,
    n_wave: usize,
    m0_vals: &[f64],
    mu_sq: f64,
    t_ir: f64,
) -> CurvedEvalBundle {
    let prof = CurvedProfile::new(l0, eps, n_wave);
    let roots = d4_roots();
    let (gam, gam5_diag) = gamma_matrices();
    let n_spin = 4 * l0;
    let n_chiral = 2 * l0;
    let half = l_perp / 2;
    let mult = |i: usize| if i == 0 || i == half { 1.0 } else { 2.0 };

    // Measure genuine Spin(4) plaquette holonomy deviation ||U_1(x0+1) U_1(x0)^dagger - I||_F
    let mut max_plaq_dev = 0.0_f64;
    if eps.abs() > 0.0 {
        for x0 in 0..l0 {
            let y0 = (x0 + 1) % l0;
            let (bm1, bp1, _) = prof.link_beta_and_deriv(x0, 0);
            let (bm1_top, bp1_top, _) = prof.link_beta_and_deriv(y0, 0);
            let u_bot = spin4_transporter(0.5 * bp1 * bm1.exp(), 0.0);
            let u_top = spin4_transporter(0.5 * bp1_top * bm1_top.exp(), 0.0);
            let mut u_bot_dag = [[C64::zero(); 4]; 4];
            for i in 0..4 {
                for j in 0..4 {
                    u_bot_dag[i][j] = u_bot[j][i].conj();
                }
            }
            let plaq = mat4_mul(&u_top, &u_bot_dag);
            let mut dev2 = 0.0;
            for i in 0..4 {
                for j in 0..4 {
                    let t = if i == j { 1.0 } else { 0.0 };
                    let d = plaq[i][j].sub(C64::new(t, 0.0));
                    dev2 += d.norm_sq();
                }
            }
            max_plaq_dev = max_plaq_dev.max(dev2.sqrt());
        }
    }

    let mut s0 = SpectralAcc::default();
    let mut sc = SpectralAcc::default();
    let mut sl = SpectralAcc::default();
    let mut wn = SpectralAcc::default();
    let mut vl = SpectralAcc::default();
    let mut vh = SpectralAcc::default();
    let mut ov = vec![SpectralAcc::default(); m0_vals.len()];
    let mut max_gw_err = 0.0_f64;
    let mut max_spin_unit_err = 0.0_f64;
    let mut max_so4_orth_err = 0.0_f64;
    let mut max_lr_parity_err = 0.0_f64;

    for i1 in 0..=half {
        for i2 in 0..=half {
            for i3 in 0..=half {
                let p = (i1, i2, i3);
                let q = (half - i1, half - i2, half - i3);
                if p > q {
                    continue;
                }
                let pair_mult = if p == q { 1.0 } else { 2.0 };
                let w = pair_mult * mult(i1) * mult(i2) * mult(i3);
                let is_k0 = i1 == 0 && i2 == 0 && i3 == 0;
                let k = [
                    2.0 * PI * (i1 as f64) / (l_perp as f64),
                    2.0 * PI * (i2 as f64) / (l_perp as f64),
                    2.0 * PI * (i3 as f64) / (l_perp as f64),
                ];

                let (ev0, _) = sym_jacobi(&build_curved_scalar(&prof, &roots, k, 0.0), l0);
                let (evc, _) = sym_jacobi(&build_curved_scalar(&prof, &roots, k, 1.0 / 6.0), l0);
                s0.add_slice(&ev0, w, mu_sq, t_ir, if is_k0 { 1 } else { 0 });
                sc.add_slice(&evc, w, mu_sq, t_ir, if is_k0 { 1 } else { 0 });

                let (vec_lap_m, vec_hodge_m, so4_err) = build_curved_vector_ops(&prof, &roots, k);
                max_so4_orth_err = max_so4_orth_err.max(so4_err);
                let (ev_vl, _) = hermitian_jacobi(&vec_lap_m, n_spin);
                let (ev_vh, _) = hermitian_jacobi(&vec_hodge_m, n_spin);
                vl.add_slice_signed(&ev_vl, w, mu_sq, t_ir, if is_k0 { 4 } else { 0 });
                vh.add_slice_signed(&ev_vh, w, mu_sq, t_ir, if is_k0 { 4 } else { 0 });

                let (lap, dsl, su_err) = build_curved_spinor_ops(&prof, &roots, &gam, k);
                max_spin_unit_err = max_spin_unit_err.max(su_err);

                let mut lap_l = vec![C64::zero(); n_chiral * n_chiral];
                let mut lap_r = vec![C64::zero(); n_chiral * n_chiral];
                for x0 in 0..l0 {
                    for y0 in 0..l0 {
                        for a in 0..2 {
                            for b in 0..2 {
                                lap_l[(2 * x0 + a) * n_chiral + (2 * y0 + b)] =
                                    lap[(4 * x0 + a) * n_spin + (4 * y0 + b)];
                                lap_r[(2 * x0 + a) * n_chiral + (2 * y0 + b)] =
                                    lap[(4 * x0 + 2 + a) * n_spin + (4 * y0 + 2 + b)];
                            }
                        }
                    }
                }
                let (ev_sl_l, _) = hermitian_jacobi(&lap_l, n_chiral);
                let check_probe = i1 == 1 && i2 == 0 && i3 == 0 && eps.abs() > 0.0;
                if check_probe {
                    let (ev_sl_r, _) = hermitian_jacobi(&lap_r, n_chiral);
                    for j in 0..n_chiral {
                        max_lr_parity_err = max_lr_parity_err.max((ev_sl_l[j] - ev_sl_r[j]).abs());
                    }
                }
                // L-chiral block has 2 lowest spin states at k_0 = 0
                sl.add_slice(&ev_sl_l, 2.0 * w, mu_sq, t_ir, if is_k0 { 2 } else { 0 });

                let mut hw0 = vec![C64::zero(); n_spin * n_spin];
                for r in 0..n_spin {
                    let g5r = gam5_diag[r % 4];
                    for c in 0..n_spin {
                        hw0[r * n_spin + c] =
                            dsl[r * n_spin + c].add(lap[r * n_spin + c].scale(0.5)).scale(g5r);
                    }
                }
                let (ev_hw0, _) = hermitian_jacobi(&hw0, n_spin);
                let mut ev_wn: Vec<f64> = ev_hw0.iter().map(|&x| x * x).collect();
                ev_wn.sort_by(|a, b| a.total_cmp(b));
                wn.add_slice(&ev_wn, w, mu_sq, t_ir, if is_k0 { 4 } else { 0 });

                for (mi, &m0) in m0_vals.iter().enumerate() {
                    let mut hw = hw0.clone();
                    for r in 0..n_spin {
                        hw[r * n_spin + r].re -= gam5_diag[r % 4] * m0;
                    }
                    let (ev_hw, vec_hw) = hermitian_jacobi(&hw, n_spin);

                    if check_probe {
                        // Verify full 4 L_0 x 4 L_0 Ginsparg-Wilson identity: D_ov g5 + g5 D_ov = (1/m0) D_ov g5 D_ov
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
                        let mut gw2 = 0.0;
                        for r in 0..n_spin {
                            let g5r = gam5_diag[r % 4];
                            for c in 0..n_spin {
                                let g5c = gam5_diag[c % 4];
                                let lhs = d_ov[r * n_spin + c].scale(g5c + g5r);
                                let mut rhs = C64::zero();
                                for q_idx in 0..n_spin {
                                    let g5q = gam5_diag[q_idx % 4];
                                    rhs = rhs.add(
                                        d_ov[r * n_spin + q_idx]
                                            .mul(d_ov[q_idx * n_spin + c])
                                            .scale(g5q / m0),
                                    );
                                }
                                let diff = lhs.sub(rhs);
                                gw2 += diff.norm_sq();
                            }
                        }
                        max_gw_err = max_gw_err.max(gw2.sqrt());
                    }

                    let mut delta_l = vec![C64::zero(); n_chiral * n_chiral];
                    let sc2 = 2.0 * m0 * m0;
                    for a in 0..n_chiral {
                        delta_l[a * n_chiral + a].re = sc2;
                    }
                    for j in 0..n_spin {
                        let sg = if ev_hw[j] >= 0.0 { 1.0 } else { -1.0 };
                        let col = &vec_hw[j * n_spin..(j + 1) * n_spin];
                        for x0 in 0..l0 {
                            for sa in 0..2 {
                                let ra = 2 * x0 + sa;
                                let vr = col[4 * x0 + sa].scale(sg * sc2);
                                for y0 in 0..l0 {
                                    for sb in 0..2 {
                                        let cb = 2 * y0 + sb;
                                        delta_l[ra * n_chiral + cb] = delta_l[ra * n_chiral + cb]
                                            .sub(vr.mul(col[4 * y0 + sb].conj()));
                                    }
                                }
                            }
                        }
                    }
                    let (ev_ov_l, _) = hermitian_jacobi(&delta_l, n_chiral);
                    if check_probe {
                        let mut delta_r = vec![C64::zero(); n_chiral * n_chiral];
                        for a in 0..n_chiral {
                            delta_r[a * n_chiral + a].re = sc2;
                        }
                        for j in 0..n_spin {
                            let sg = if ev_hw[j] >= 0.0 { 1.0 } else { -1.0 };
                            let col = &vec_hw[j * n_spin..(j + 1) * n_spin];
                            for x0 in 0..l0 {
                                for sa in 0..2 {
                                    let ra = 2 * x0 + sa;
                                    let vr = col[4 * x0 + 2 + sa].scale(sg * sc2);
                                    for y0 in 0..l0 {
                                        for sb in 0..2 {
                                            let cb = 2 * y0 + sb;
                                            delta_r[ra * n_chiral + cb] = delta_r
                                                [ra * n_chiral + cb]
                                                .add(vr.mul(col[4 * y0 + 2 + sb].conj()));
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
                    ov[mi].add_slice(&ev_ov_l, 2.0 * w, mu_sq, t_ir, if is_k0 { 2 } else { 0 });
                }
            }
        }
    }

    let norm_s = 1.0 / ((l0 as f64) * ((l_perp * l_perp * l_perp) as f64));
    s0.scale(norm_s);
    sc.scale(norm_s);
    sl.scale(norm_s);
    wn.scale(norm_s);
    vl.scale(norm_s);
    vh.scale(norm_s);
    for o in &mut ov {
        o.scale(norm_s);
    }

    CurvedEvalBundle {
        scalar_min: s0,
        scalar_conf: sc,
        spin_lap: sl,
        wilson_naive: wn,
        vec_lap: vl,
        vec_hodge: vh,
        overlap: ov,
        max_gw_err,
        max_spin_unit_err,
        max_so4_orth_err,
        max_lr_parity_err,
        max_plaq_dev,
    }
}

/// Exact BZ overlap Lichnerowicz derivative r_lich(m_0) on the same (l0, l_perp, mu_sq) grid
/// with the same zero-mode exclusion at (0,0,0,0) and (pi,pi,pi,pi).
fn compute_bz_overlap_r_lich(
    l0: usize,
    l_perp: usize,
    m0_vals: &[f64],
    mu_sq: f64,
) -> (f64, Vec<f64>) {
    let h0 = l0 / 2;
    let hp = l_perp / 2;
    let mult = |i: usize, h: usize| if i == 0 || i == h { 1.0 } else { 2.0 };
    let mut i0 = 0.0;
    let mut k_lich = vec![0.0; m0_vals.len()];

    for i0_idx in 0..=h0 {
        let k0 = 2.0 * PI * (i0_idx as f64) / (l0 as f64);
        let c0 = k0.cos();
        let s0 = k0.sin();
        let m0_w = mult(i0_idx, h0);
        for i1 in 0..=hp {
            let k1 = 2.0 * PI * (i1 as f64) / (l_perp as f64);
            let c1 = k1.cos();
            let s1 = k1.sin();
            let m01 = m0_w * mult(i1, hp);
            for i2 in 0..=hp {
                let k2 = 2.0 * PI * (i2 as f64) / (l_perp as f64);
                let c2 = k2.cos();
                let s2 = k2.sin();
                let m012 = m01 * mult(i2, hp);
                for i3 in 0..=hp {
                    if (i0_idx == 0 && i1 == 0 && i2 == 0 && i3 == 0)
                        || (i0_idx == h0 && i1 == hp && i2 == hp && i3 == hp)
                    {
                        continue;
                    }
                    let k3 = 2.0 * PI * (i3 as f64) / (l_perp as f64);
                    let c3 = k3.cos();
                    let s3 = k3.sin();
                    let w = m012 * mult(i3, hp);

                    let lap = 4.0
                        - (2.0 / 3.0) * (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3);
                    let sd0 = (1.0 / 3.0) * s0 * (c1 + c2 + c3);
                    let sd1 = (1.0 / 3.0) * s1 * (c0 + c2 + c3);
                    let sd2 = (1.0 / 3.0) * s2 * (c0 + c1 + c3);
                    let sd3 = (1.0 / 3.0) * s3 * (c0 + c1 + c2);
                    let s2_d = sd0 * sd0 + sd1 * sd1 + sd2 * sd2 + sd3 * sd3;
                    i0 += w / (lap + mu_sq);

                    let half_lap = 0.5 * lap;
                    for (j, &m0) in m0_vals.iter().enumerate() {
                        let b = half_lap - m0;
                        let r2 = b * b + s2_d;
                        let r = r2.sqrt();
                        let delta_ov = if b < 0.0 {
                            2.0 * m0 * m0 * (s2_d / (r * (r - b)))
                        } else {
                            2.0 * m0 * m0 * ((r + b) / r)
                        };
                        let d_delta_ds2 = if r > 1e-15 { -m0 * m0 * b / (r2 * r) } else { 0.0 };
                        k_lich[j] += w * d_delta_ds2 / (delta_ov + mu_sq);
                    }
                }
            }
        }
    }
    let scale = 1.0 / ((l0 as f64) * ((l_perp * l_perp * l_perp) as f64));
    i0 *= scale;
    let r_lich: Vec<f64> = k_lich.into_iter().map(|v| (v * scale) / i0).collect();
    (i0, r_lich)
}

/// Direct verification of the low-mode curved Lichnerowicz identity (Delta_ov - Delta_spin_lap) / (R_bar/4)
/// at k_perp = (0, 0, 0) on L_0 = 12, m_0 = 1.0.
fn measure_low_mode_lichnerowicz_ratio() -> f64 {
    let l0 = 12usize;
    let eps = 0.01;
    let m0 = 1.0;
    let pf = CurvedProfile::new(l0, eps, 1);
    let roots = d4_roots();
    let (gam, gam5_d) = gamma_matrices();
    let (lap, dsl, _) = build_curved_spinor_ops(&pf, &roots, &gam, [0.0, 0.0, 0.0]);
    let nc = 2 * l0;
    let ns = 4 * l0;
    let mut lap_l = vec![C64::zero(); nc * nc];
    for x0 in 0..l0 {
        for y0 in 0..l0 {
            for a in 0..2 {
                for b in 0..2 {
                    lap_l[(2 * x0 + a) * nc + (2 * y0 + b)] = lap[(4 * x0 + a) * ns + (4 * y0 + b)];
                }
            }
        }
    }
    let (ev_sl, _) = hermitian_jacobi(&lap_l, nc);
    let mut hw = vec![C64::zero(); ns * ns];
    for r in 0..ns {
        let g5r = gam5_d[r % 4];
        for c in 0..ns {
            hw[r * ns + c] = dsl[r * ns + c].add(lap[r * ns + c].scale(0.5)).scale(g5r);
        }
        hw[r * ns + r].re -= g5r * m0;
    }
    let (ev_hw, vec_hw) = hermitian_jacobi(&hw, ns);
    let mut delta_l = vec![C64::zero(); nc * nc];
    let sc2 = 2.0 * m0 * m0;
    for a in 0..nc {
        delta_l[a * nc + a].re = sc2;
    }
    for j in 0..ns {
        let sg = if ev_hw[j] >= 0.0 { 1.0 } else { -1.0 };
        let col = &vec_hw[j * ns..(j + 1) * ns];
        for x0 in 0..l0 {
            for sa in 0..2 {
                let ra = 2 * x0 + sa;
                let vr = col[4 * x0 + sa].scale(sg * sc2);
                for y0 in 0..l0 {
                    for sb in 0..2 {
                        let cb = 2 * y0 + sb;
                        delta_l[ra * nc + cb] =
                            delta_l[ra * nc + cb].sub(vr.mul(col[4 * y0 + sb].conj()));
                    }
                }
            }
        }
    }
    let (ev_ov, _) = hermitian_jacobi(&delta_l, nc);
    let r_bar_quarter = 0.25 * pf.r_avg;
    (ev_ov[0] - ev_sl[0]) / r_bar_quarter
}

#[inline]
fn extract_a1_coeff(f_curv: f64, f_const: f64, f_flat: f64, eps: f64, q_hat_sq: f64) -> f64 {
    let delta_curv = (f_curv - f_flat) - 0.5 * (f_const - f_flat);
    delta_curv / (-eps * eps * q_hat_sq)
}

struct OverlapM0Row {
    m0: f64,
    w_weyl_ir_hk: f64,
    w_weyl_uv: f64,
    w_geom_uv: f64,
    w_geom_uv_in_a0: f64,
    r_lich_uv: f64,
    r_lich_ext_uv: f64,
    sm_neff: f64,
    sm_n0_min: i64,
    sm_attractive: bool,
    spin10_neff_220h: f64,
    spin10_neff_307h: f64,
    spin10_n0_min: i64,
    spin10_220h_attractive: bool,
    spin10_307h_attractive: bool,
    sm_neff_lat_uv: f64,
    sm_n0_min_lat_uv: i64,
    spin10_neff_220h_lat_uv: f64,
    spin10_neff_307h_lat_uv: f64,
    spin10_n0_min_lat_uv: i64,
    sm_neff_ir_hk: f64,
    spin10_neff_220h_ir_hk: f64,
    spin10_neff_307h_ir_hk: f64,
}

struct Part1Result {
    l0: usize,
    l_perp: usize,
    eps: f64,
    mu_sq: f64,
    t_ir: f64,
    q_hat_sq: f64,
    r_bar: f64,
    max_spin4_unitarity_err: f64,
    max_so4_orthogonality_err: f64,
    max_plaquette_holonomy_dev: f64,
    max_ginsparg_wilson_err: f64,
    max_chiral_lr_parity_err: f64,
    flat_space_negative_control_diff: f64,
    analytic_vs_matrix_parity_err: f64,
    low_mode_lichnerowicz_ratio: f64,
    ir_scalar_conf_weight: f64,
    ir_spinor_lap_weight: f64,
    ir_wilson_naive_weight: f64,
    ir_vector_lap_weight: f64,
    ir_vector_hodge_weight: f64,
    ir_vector_ghost_sub_weight: f64,
    uv_i0_scalar: f64,
    uv_denom_cont: f64,
    uv_a0_coeff: f64,
    uv_discretization_suppression: f64,
    uv_denominator_ratio: f64,
    uv_scalar_min_weight: f64,
    uv_scalar_conf_weight: f64,
    uv_spinor_lap_weight: f64,
    uv_spinor_lap_ratio_to_a0: f64,
    uv_wilson_naive_weight: f64,
    uv_vector_lap_weight: f64,
    uv_vector_hodge_weight: f64,
    uv_vector_ghost_sub_weight: f64,
    m0_scan: Vec<OverlapM0Row>,
    all_m0_repulsive_for_sm: bool,
    spin10_220h_attractive_m0_count: usize,
    spin10_220h_repulsive_at_m0_eq_1: bool,
    spin10_307h_attractive_m0_count: usize,
    all_m0_repulsive_for_bare_lat_uv: bool,
}

fn run_part1(is_smoke: bool) -> Part1Result {
    let m0_vals = [0.25, 0.50, 0.75, 1.00, 1.25, 1.50];
    let l0: usize = if is_smoke { 6 } else { 8 };
    let l_perp: usize = if is_smoke { 6 } else { 8 };
    let eps = 0.02;
    let mu_sq = 0.005;
    let t_ir = 1.2;

    let prof = CurvedProfile::new(l0, eps, 1);
    let q2 = prof.q_hat_sq;

    let (f_s0, f_sl, f_wn, f_ov) = evaluate_const_analytic(l0, l_perp, 0.0, &m0_vals, mu_sq, t_ir);
    let (c_s0, c_sl, c_wn, c_ov) = evaluate_const_analytic(l0, l_perp, eps, &m0_vals, mu_sq, t_ir);
    let v = evaluate_curved_background(l0, l_perp, eps, 1, &m0_vals, mu_sq, t_ir);

    // Cross-check closed-form analytic constant-metric solver against explicit matrix diagonalization on L0=4, Lp=4
    let m0_chk = [1.0_f64];
    let (an_s0, an_sl, _, an_ov) = evaluate_const_analytic(4, 4, eps, &m0_chk, mu_sq, t_ir);
    let mat_c = evaluate_curved_background(4, 4, eps, 0, &m0_chk, mu_sq, t_ir);
    let analytic_vs_matrix_parity_err = (an_s0.tr_ln - mat_c.scalar_min.tr_ln)
        .abs()
        .max((an_sl.tr_ln - mat_c.spin_lap.tr_ln).abs())
        .max((an_sl.tr_ln - mat_c.vec_lap.tr_ln).abs())
        .max((an_ov[0].tr_ln - mat_c.overlap[0].tr_ln).abs());

    // Flat-space negative control (eps = 0 at n_wave = 1 vs analytic flat space on L0=4, Lp=4)
    let (an_f0, an_fsl, _, an_fov) = evaluate_const_analytic(4, 4, 0.0, &m0_chk, mu_sq, t_ir);
    let mat_f0 = evaluate_curved_background(4, 4, 0.0, 1, &m0_chk, mu_sq, t_ir);
    let flat_space_negative_control_diff = (an_f0.tr_ln - mat_f0.scalar_min.tr_ln)
        .abs()
        .max((an_fsl.tr_ln - mat_f0.vec_hodge.tr_ln).abs())
        .max((an_fov[0].tr_ln - mat_f0.overlap[0].tr_ln).abs());

    let low_mode_lichnerowicz_ratio = measure_low_mode_lichnerowicz_ratio();

    let a0_hk = extract_a1_coeff(v.scalar_min.hk_ir, c_s0.hk_ir, f_s0.hk_ir, eps, q2);
    let ac_hk = extract_a1_coeff(v.scalar_conf.hk_ir, c_s0.hk_ir, f_s0.hk_ir, eps, q2);
    let al_hk = extract_a1_coeff(v.spin_lap.hk_ir, c_sl.hk_ir, f_sl.hk_ir, eps, q2);
    let aw_hk = extract_a1_coeff(v.wilson_naive.hk_ir, c_wn.hk_ir, f_wn.hk_ir, eps, q2);
    let avl_hk = extract_a1_coeff(v.vec_lap.hk_ir, c_sl.hk_ir, f_sl.hk_ir, eps, q2);
    let avh_hk = extract_a1_coeff(v.vec_hodge.hk_ir, c_sl.hk_ir, f_sl.hk_ir, eps, q2);

    let a0_uv = extract_a1_coeff(v.scalar_min.tr_ln, c_s0.tr_ln, f_s0.tr_ln, eps, q2);
    let ac_uv = extract_a1_coeff(v.scalar_conf.tr_ln, c_s0.tr_ln, f_s0.tr_ln, eps, q2);
    let al_uv = extract_a1_coeff(v.spin_lap.tr_ln, c_sl.tr_ln, f_sl.tr_ln, eps, q2);
    let aw_uv = extract_a1_coeff(v.wilson_naive.tr_ln, c_wn.tr_ln, f_wn.tr_ln, eps, q2);
    let avl_uv = extract_a1_coeff(v.vec_lap.tr_ln, c_sl.tr_ln, f_sl.tr_ln, eps, q2);
    let avh_uv = extract_a1_coeff(v.vec_hodge.tr_ln, c_sl.tr_ln, f_sl.tr_ln, eps, q2);

    let (uv_i0_scalar, r_lich_vec) = compute_bz_overlap_r_lich(l0, l_perp, &m0_vals, mu_sq);

    // Consistent universal UV denominator `denom_cont = -I_0 / 6`, matching the conformal scalar
    // shift `+I_0 / 6` and the Lichnerowicz term `3 * r_lich = (-0.5 * K_lich) / (-I_0 / 6)`.
    let uv_denom_cont = -uv_i0_scalar / 6.0;
    let uv_discretization_suppression = a0_uv / uv_denom_cont;
    let uv_denominator_ratio = uv_denom_cont / a0_uv;
    let uv_scalar_min_weight = a0_uv / uv_denom_cont;
    let uv_scalar_conf_weight = ac_uv / uv_denom_cont;
    let uv_spinor_lap_weight = -0.5 * al_uv / uv_denom_cont;
    let uv_spinor_lap_ratio_to_a0 = -0.5 * al_uv / a0_uv;
    let uv_wilson_naive_weight = -0.5 * aw_uv / uv_denom_cont;
    let uv_vector_lap_weight = avl_uv / uv_denom_cont;
    let uv_vector_hodge_weight = avh_uv / uv_denom_cont;
    let uv_vector_ghost_sub_weight = (avh_uv - 2.0 * a0_uv) / uv_denom_cont;

    let ir_vector_lap_weight = avl_hk / a0_hk;
    let ir_vector_hodge_weight = avh_hk / a0_hk;
    let ir_vector_ghost_sub_weight = (avh_hk - 2.0 * a0_hk) / a0_hk;

    let mut m0_scan = Vec::with_capacity(m0_vals.len());
    for (j, &m0) in m0_vals.iter().enumerate() {
        let ao_hk = extract_a1_coeff(v.overlap[j].hk_ir, c_ov[j].hk_ir, f_ov[j].hk_ir, eps, q2);
        let ao_uv = extract_a1_coeff(v.overlap[j].tr_ln, c_ov[j].tr_ln, f_ov[j].tr_ln, eps, q2);
        let w_weyl_ir_hk = -0.5 * ao_hk / a0_hk;
        let w_weyl_uv = -0.5 * ao_uv / uv_denom_cont;
        let r_lich_uv = r_lich_vec[j];
        let r_lich_ext_uv = (f_ov[j].tr_inv / 4.0) / f_s0.tr_inv;
        let w_geom_uv = w_weyl_uv - 3.0 * r_lich_uv;
        let w_geom_uv_in_a0 = (-0.5 * ao_uv / a0_uv) - 3.0 * r_lich_uv * uv_denominator_ratio;

        // 1. Consistent `-I_0 / 6`-normalized UV `w_Weyl` with continuum boson weights (+1 scalar, -4 vector)
        let sm_neff = 4.0 + 45.0 * w_weyl_uv - 4.0 * 12.0;
        let sm_n0_min = (4.0 * 12.0 - 45.0 * w_weyl_uv).ceil() as i64;
        let spin10_neff_220h = 220.0 + 48.0 * w_weyl_uv - 4.0 * 45.0;
        let spin10_neff_307h = 307.0 + 48.0 * w_weyl_uv - 4.0 * 45.0;
        let spin10_n0_min = (4.0 * 45.0 - 48.0 * w_weyl_uv).ceil() as i64;

        // 2. Directly measured bare curved-`D_4` lattice-UV `Tr ln` (all species in `-I_0 / 6` units)
        let sm_neff_lat_uv =
            4.0 * uv_scalar_min_weight + 45.0 * w_weyl_uv + 12.0 * uv_vector_ghost_sub_weight;
        let sm_n0_min_lat_uv = ((-45.0 * w_weyl_uv - 12.0 * uv_vector_ghost_sub_weight)
            / uv_scalar_min_weight)
            .ceil() as i64;
        let spin10_neff_220h_lat_uv =
            220.0 * uv_scalar_min_weight + 48.0 * w_weyl_uv + 45.0 * uv_vector_ghost_sub_weight;
        let spin10_neff_307h_lat_uv =
            307.0 * uv_scalar_min_weight + 48.0 * w_weyl_uv + 45.0 * uv_vector_ghost_sub_weight;
        let spin10_n0_min_lat_uv = ((-48.0 * w_weyl_uv - 45.0 * uv_vector_ghost_sub_weight)
            / uv_scalar_min_weight)
            .ceil() as i64;

        // 3. Directly measured calibrated IR heat-kernel `a_1(R)` (all species in `a0_hk` units)
        let sm_neff_ir_hk = 4.0 + 45.0 * w_weyl_ir_hk + 12.0 * ir_vector_ghost_sub_weight;
        let spin10_neff_220h_ir_hk =
            220.0 + 48.0 * w_weyl_ir_hk + 45.0 * ir_vector_ghost_sub_weight;
        let spin10_neff_307h_ir_hk =
            307.0 + 48.0 * w_weyl_ir_hk + 45.0 * ir_vector_ghost_sub_weight;

        m0_scan.push(OverlapM0Row {
            m0,
            w_weyl_ir_hk,
            w_weyl_uv,
            w_geom_uv,
            w_geom_uv_in_a0,
            r_lich_uv,
            r_lich_ext_uv,
            sm_neff,
            sm_n0_min,
            sm_attractive: sm_neff > 0.0,
            spin10_neff_220h,
            spin10_neff_307h,
            spin10_n0_min,
            spin10_220h_attractive: spin10_neff_220h > 0.0,
            spin10_307h_attractive: spin10_neff_307h > 0.0,
            sm_neff_lat_uv,
            sm_n0_min_lat_uv,
            spin10_neff_220h_lat_uv,
            spin10_neff_307h_lat_uv,
            spin10_n0_min_lat_uv,
            sm_neff_ir_hk,
            spin10_neff_220h_ir_hk,
            spin10_neff_307h_ir_hk,
        });
    }

    let all_m0_repulsive_for_sm = m0_scan.iter().all(|r| !r.sm_attractive);
    let spin10_220h_attractive_m0_count =
        m0_scan.iter().filter(|r| r.spin10_220h_attractive).count();
    let spin10_220h_repulsive_at_m0_eq_1 = m0_scan
        .iter()
        .find(|r| (r.m0 - 1.0).abs() < 1e-12)
        .map(|r| !r.spin10_220h_attractive)
        .unwrap_or(false);
    let spin10_307h_attractive_m0_count =
        m0_scan.iter().filter(|r| r.spin10_307h_attractive).count();
    let all_m0_repulsive_for_bare_lat_uv = m0_scan.iter().all(|r| {
        r.sm_neff_lat_uv < 0.0 && r.spin10_neff_220h_lat_uv < 0.0 && r.spin10_neff_307h_lat_uv < 0.0
    });

    Part1Result {
        l0,
        l_perp,
        eps,
        mu_sq,
        t_ir,
        q_hat_sq: q2,
        r_bar: prof.r_avg,
        max_spin4_unitarity_err: v.max_spin_unit_err,
        max_so4_orthogonality_err: v.max_so4_orth_err,
        max_plaquette_holonomy_dev: v.max_plaq_dev,
        max_ginsparg_wilson_err: v.max_gw_err,
        max_chiral_lr_parity_err: v.max_lr_parity_err,
        flat_space_negative_control_diff,
        analytic_vs_matrix_parity_err,
        low_mode_lichnerowicz_ratio,
        ir_scalar_conf_weight: ac_hk / a0_hk,
        ir_spinor_lap_weight: -0.5 * al_hk / a0_hk,
        ir_wilson_naive_weight: -0.5 * aw_hk / a0_hk,
        ir_vector_lap_weight,
        ir_vector_hodge_weight,
        ir_vector_ghost_sub_weight,
        uv_i0_scalar,
        uv_denom_cont,
        uv_a0_coeff: a0_uv,
        uv_discretization_suppression,
        uv_denominator_ratio,
        uv_scalar_min_weight,
        uv_scalar_conf_weight,
        uv_spinor_lap_weight,
        uv_spinor_lap_ratio_to_a0,
        uv_wilson_naive_weight,
        uv_vector_lap_weight,
        uv_vector_hodge_weight,
        uv_vector_ghost_sub_weight,
        m0_scan,
        all_m0_repulsive_for_sm,
        spin10_220h_attractive_m0_count,
        spin10_220h_repulsive_at_m0_eq_1,
        spin10_307h_attractive_m0_count,
        all_m0_repulsive_for_bare_lat_uv,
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

/// One-sided Jacobi SVD of reshaped pure state `psi` (`d_a x d_b`), extracting exact Schmidt
/// singular values `sigma_j` and left singular basis `U` without squaring the condition number
/// via `rho_A = Psi Psi^T`. Thus `-log(lambda_j) = -2 log(sigma_j)` retains full precision down
/// to `lambda_j ~ 1e-28`.
fn modular_hamiltonian_from_psi_real(
    psi: &[f64],
    d_a: usize,
    d_b: usize,
    eig_floor: f64,
) -> (Vec<f64>, usize, f64, f64, f64) {
    let mut w = psi.to_vec();
    let mut u = vec![0.0; d_a * d_a];
    for i in 0..d_a {
        u[i * d_a + i] = 1.0;
    }
    for _sweep in 0..60 {
        let mut converged = true;
        for p in 0..d_a {
            for q in (p + 1)..d_a {
                let mut a = 0.0;
                let mut b = 0.0;
                let mut c = 0.0;
                let rp = p * d_b;
                let rq = q * d_b;
                for k in 0..d_b {
                    let wp = w[rp + k];
                    let wq = w[rq + k];
                    a += wp * wp;
                    b += wq * wq;
                    c += wp * wq;
                }
                if c.abs() <= 1e-15 * (a * b).sqrt() {
                    continue;
                }
                converged = false;
                let tau = (b - a) / (2.0 * c);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let cs = 1.0 / (1.0 + t * t).sqrt();
                let sn = t * cs;
                for k in 0..d_b {
                    let wp = w[rp + k];
                    let wq = w[rq + k];
                    w[rp + k] = cs * wp - sn * wq;
                    w[rq + k] = sn * wp + cs * wq;
                }
                let cp = p * d_a;
                let cq = q * d_a;
                for i in 0..d_a {
                    let up = u[cp + i];
                    let uq = u[cq + i];
                    u[cp + i] = cs * up - sn * uq;
                    u[cq + i] = sn * up + cs * uq;
                }
            }
        }
        if converged {
            break;
        }
    }
    let mut tr = 0.0;
    let mut entropy = 0.0;
    let mut active_rank = 0usize;
    let mut min_active = f64::INFINITY;
    let mut k_mat = vec![0.0; d_a * d_a];
    for j in 0..d_a {
        let mut norm2 = 0.0;
        let rj = j * d_b;
        for k in 0..d_b {
            let v = w[rj + k];
            norm2 += v * v;
        }
        tr += norm2;
        let sigma = norm2.sqrt();
        if norm2 > 1e-15 {
            entropy -= norm2 * (2.0 * sigma.ln());
        }
        if norm2 >= eig_floor {
            active_rank += 1;
            min_active = min_active.min(norm2);
            let weight = -2.0 * sigma.ln();
            let col = &u[j * d_a..(j + 1) * d_a];
            for r in 0..d_a {
                let vr = weight * col[r];
                for c in 0..d_a {
                    k_mat[r * d_a + c] += vr * col[c];
                }
            }
        }
    }
    let trace_err = (tr - 1.0).abs();
    (k_mat, active_rank, min_active, entropy, trace_err)
}

fn pauli_kbody_weights_4q(k_mat: &[f64]) -> ([f64; 5], f64) {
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
        if y_count % 2 == 1 {
            continue;
        }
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
        let i_factor = if (y_count / 2) % 2 == 1 { -1.0 } else { 1.0 };
        let mut tr = 0.0;
        for col in 0..16usize {
            let row = col ^ xmask;
            let z_par = (col & zmask).count_ones() % 2;
            let sign = if z_par == 1 { -i_factor } else { i_factor };
            tr += sign * k_mat[row * 16 + col];
        }
        let coeff = tr / 4.0;
        weights[k_body] += coeff * coeff;
    }
    let sum_w: f64 = weights.iter().sum();
    (weights, (sum_w - frob2).abs())
}

fn gell_mann_basis() -> [[[C64; 3]; 3]; 9] {
    let z = C64::zero();
    let s3 = 1.0 / 3.0_f64.sqrt();
    let s2 = 1.0 / 2.0_f64.sqrt();
    let s6 = 1.0 / 6.0_f64.sqrt();
    let r = |x: f64| C64::new(x, 0.0);
    let im = |x: f64| C64::new(0.0, x);
    [
        [[r(s3), z, z], [z, r(s3), z], [z, z, r(s3)]],
        [[z, r(s2), z], [r(s2), z, z], [z, z, z]],
        [[z, im(-s2), z], [im(s2), z, z], [z, z, z]],
        [[r(s2), z, z], [z, r(-s2), z], [z, z, z]],
        [[z, z, r(s2)], [z, z, z], [r(s2), z, z]],
        [[z, z, im(-s2)], [z, z, z], [im(s2), z, z]],
        [[z, z, z], [z, z, r(s2)], [z, r(s2), z]],
        [[z, z, z], [z, z, im(-s2)], [z, im(s2), z]],
        [[r(s6), z, z], [z, r(s6), z], [z, z, r(-2.0 * s6)]],
    ]
}

fn gell_mann_kbody_weights_3t(k_mat: &[f64]) -> ([f64; 4], f64) {
    let basis = gell_mann_basis();
    let mut frob2 = 0.0;
    for &x in k_mat {
        frob2 += x * x;
    }
    let mut t1 = vec![C64::zero(); 9 * 81];
    for a0 in 0..9 {
        let g = &basis[a0];
        for r0 in 0..3 {
            for c0 in 0..3 {
                let gval = g[c0][r0];
                if gval.norm_sq() == 0.0 {
                    continue;
                }
                for rem_r in 0..9 {
                    let r = r0 * 9 + rem_r;
                    for rem_c in 0..9 {
                        let c = c0 * 9 + rem_c;
                        let idx = a0 * 81 + rem_r * 9 + rem_c;
                        t1[idx] = t1[idx].add(gval.scale(k_mat[r * 27 + c]));
                    }
                }
            }
        }
    }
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
                let kb = (a0 > 0) as usize + (a1 > 0) as usize + (a2 > 0) as usize;
                weights[kb] += sum.norm_sq();
            }
        }
    }
    let sum_w: f64 = weights.iter().sum();
    (weights, (sum_w - frob2).abs())
}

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

/// 2x4 gapped antiferromagnetic Heisenberg qubit ladder (N=8, dim=256, A={0,1,2,3}, A^c={4,5,6,7}).
/// Rung coupling J_perp(m) = 0.6 + 0.5*m opens a rung-singlet mass gap; horizon cut dA crosses
/// legs (2,4) and (3,5). Local perturbation V_A = 0.25 * (X_2 X_3 + Y_2 Y_3 + Z_2 Z_3) on horizon rung.
fn qubit_ladder_matvec(v: &[f64], out: &mut [f64], m: f64, eps_v: f64) {
    let dim = 256usize;
    let j_perp = 0.6 + 0.5 * m;
    let j_par = 1.0;
    let h_z = 0.15;
    let j_aniso = 0.15;
    let rungs = [(0usize, 1usize), (2, 3), (4, 5), (6, 7)];
    let legs = [(0usize, 2usize), (1, 3), (2, 4), (3, 5), (4, 6), (5, 7)];
    for x in out.iter_mut() {
        *x = 0.0;
    }
    for s in 0..dim {
        let vs = v[s];
        if vs == 0.0 {
            continue;
        }
        let mut diag = 0.0;
        for i in 0..8 {
            let zi = if ((s >> (7 - i)) & 1) == 0 { 1.0 } else { -1.0 };
            diag -= h_z * zi;
        }
        for &(a, b) in &rungs {
            let za = if ((s >> (7 - a)) & 1) == 0 { 1.0 } else { -1.0 };
            let zb = if ((s >> (7 - b)) & 1) == 0 { 1.0 } else { -1.0 };
            let j = j_perp + if a == 2 { 0.25 * eps_v } else { 0.0 };
            diag += j * za * zb;
            let mask = (1usize << (7 - a)) | (1usize << (7 - b));
            if za != zb {
                out[s ^ mask] += 2.0 * j * vs;
            }
            out[s ^ mask] += j_aniso * vs;
        }
        for &(a, b) in &legs {
            let za = if ((s >> (7 - a)) & 1) == 0 { 1.0 } else { -1.0 };
            let zb = if ((s >> (7 - b)) & 1) == 0 { 1.0 } else { -1.0 };
            diag += j_par * za * zb;
            let mask = (1usize << (7 - a)) | (1usize << (7 - b));
            if za != zb {
                out[s ^ mask] += 2.0 * j_par * vs;
            }
            out[s ^ mask] += j_aniso * vs;
        }
        out[s] += diag * vs;
    }
}

fn build_qubit_ladder_bw_ramp(m: f64) -> Vec<f64> {
    let d_a = 16usize;
    let j_perp = 0.6 + 0.5 * m;
    let j_par = 1.0;
    let h_z = 0.15;
    let j_aniso = 0.15;
    let mut mat = vec![0.0; d_a * d_a];
    for s in 0..d_a {
        let mut diag = 0.0;
        for i in 0..4 {
            let d_site = if i >= 2 { 0.5 } else { 1.5 };
            let zi = if ((s >> (3 - i)) & 1) == 0 { 1.0 } else { -1.0 };
            diag += d_site * (-h_z * zi);
        }
        for &(a, b, d_r) in &[(0usize, 1usize, 1.5_f64), (2, 3, 0.5)] {
            let za = if ((s >> (3 - a)) & 1) == 0 { 1.0 } else { -1.0 };
            let zb = if ((s >> (3 - b)) & 1) == 0 { 1.0 } else { -1.0 };
            diag += d_r * j_perp * za * zb;
            let mask = (1usize << (3 - a)) | (1usize << (3 - b));
            if za != zb {
                mat[(s ^ mask) * d_a + s] += d_r * 2.0 * j_perp;
            }
            mat[(s ^ mask) * d_a + s] += d_r * j_aniso;
        }
        for &(a, b) in &[(0usize, 2usize), (1, 3)] {
            let d_l = 1.0;
            let za = if ((s >> (3 - a)) & 1) == 0 { 1.0 } else { -1.0 };
            let zb = if ((s >> (3 - b)) & 1) == 0 { 1.0 } else { -1.0 };
            diag += d_l * j_par * za * zb;
            let mask = (1usize << (3 - a)) | (1usize << (3 - b));
            if za != zb {
                mat[(s ^ mask) * d_a + s] += d_l * 2.0 * j_par;
            }
            mat[(s ^ mask) * d_a + s] += d_l * j_aniso;
        }
        mat[s * d_a + s] += diag;
    }
    mat
}

/// 6-qutrit U_*-link SU(3)-clock 2-tier lattice (N=6, dim=729, A={0,1,2}, A^c={3,4,5}).
/// Deep site 0 (d=1.5) connects to horizon rung {1,2} (d=0.5); cut dA crosses links (1,3) and (2,4).
fn qutrit_lattice_matvec(v: &[f64], out: &mut [f64], m: f64, eps_v: f64) {
    let pow3 = [243usize, 81, 27, 9, 3, 1];
    let dim = 729usize;
    let diag_field = [0.22_f64, -0.08, -0.14];
    let h_x = 0.20;
    let j_rung = 0.40 + 0.30 * m;
    let j_leg = 0.65;
    let j_cut = 1.25;
    let c_pair = 0.22;
    let bonds = [
        (0usize, 1usize, j_leg, false),
        (0, 2, j_leg, false),
        (1, 2, j_rung, true),
        (3, 4, j_rung, false),
        (3, 5, j_leg, false),
        (4, 5, j_leg, false),
        (1, 3, j_cut, false),
        (2, 4, j_cut, false),
    ];
    for x in out.iter_mut() {
        *x = 0.0;
    }
    for s in 0..dim {
        let vs = v[s];
        if vs == 0.0 {
            continue;
        }
        let mut d = [0usize; 6];
        let mut t = s;
        for i in 0..6 {
            d[i] = t / pow3[i];
            t %= pow3[i];
        }
        let mut diag = 0.0;
        for i in 0..6 {
            let mass_mult = if i == 0 || i == 5 { 1.0 + 0.4 * m } else { 1.0 };
            diag -= mass_mult * diag_field[d[i]];
            let di = d[i];
            let s1 = s + ((di + 1) % 3) * pow3[i] - di * pow3[i];
            let s2 = s + ((di + 2) % 3) * pow3[i] - di * pow3[i];
            out[s1] -= h_x * vs;
            out[s2] -= h_x * vs;
        }
        for &(a, b, j0, is_pert) in &bonds {
            let j = j0 + if is_pert { eps_v } else { 0.0 };
            let da = d[a];
            let db = d[b];
            if da == db {
                diag += j;
            } else {
                let s_sw = s + db * pow3[a] - da * pow3[a] + da * pow3[b] - db * pow3[b];
                out[s_sw] += j * vs;
            }
            let s1 = s + ((da + 1) % 3) * pow3[a] - da * pow3[a] + ((db + 1) % 3) * pow3[b]
                - db * pow3[b];
            let s2 = s + ((da + 2) % 3) * pow3[a] - da * pow3[a] + ((db + 2) % 3) * pow3[b]
                - db * pow3[b];
            out[s1] += c_pair * vs;
            out[s2] += c_pair * vs;
        }
        out[s] += diag * vs;
    }
}

fn build_qutrit_lattice_bw_ramp(m: f64) -> Vec<f64> {
    let pow3 = [9usize, 3, 1];
    let d_a = 27usize;
    let diag_field = [0.22_f64, -0.08, -0.14];
    let h_x = 0.20;
    let j_rung = 0.40 + 0.30 * m;
    let j_leg = 0.65;
    let c_pair = 0.22;
    let mut mat = vec![0.0; d_a * d_a];
    let bonds_a = [
        (0usize, 1usize, j_leg, 1.0_f64),
        (0, 2, j_leg, 1.0),
        (1, 2, j_rung, 0.5),
    ];
    for s in 0..d_a {
        let d = [s / 9, (s / 3) % 3, s % 3];
        let mut diag = 0.0;
        for i in 0..3 {
            let ds = if i == 0 { 1.5 } else { 0.5 };
            let mass_mult = if i == 0 { 1.0 + 0.4 * m } else { 1.0 };
            diag += ds * (-mass_mult * diag_field[d[i]]);
            let di = d[i];
            let s1 = s + ((di + 1) % 3) * pow3[i] - di * pow3[i];
            let s2 = s + ((di + 2) % 3) * pow3[i] - di * pow3[i];
            mat[s1 * d_a + s] -= ds * h_x;
            mat[s2 * d_a + s] -= ds * h_x;
        }
        for &(a, b, j, db_d) in &bonds_a {
            let da = d[a];
            let db = d[b];
            if da == db {
                diag += db_d * j;
            } else {
                let s_sw = s + db * pow3[a] - da * pow3[a] + da * pow3[b] - db * pow3[b];
                mat[s_sw * d_a + s] += db_d * j;
            }
            let s1 = s + ((da + 1) % 3) * pow3[a] - da * pow3[a] + ((db + 1) % 3) * pow3[b]
                - db * pow3[b];
            let s2 = s + ((da + 2) % 3) * pow3[a] - da * pow3[a] + ((db + 2) % 3) * pow3[b]
                - db * pow3[b];
            mat[s1 * d_a + s] += db_d * c_pair;
            mat[s2 * d_a + s] += db_d * c_pair;
        }
        mat[s * d_a + s] += diag;
    }
    mat
}

fn scrambled_chaotic_state_real(dim: usize, n_layers: usize, seed_offset: usize) -> Vec<f64> {
    let mut psi = vec![0.0; dim];
    psi[0] = 1.0;
    for layer in 0..n_layers {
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
    bw_c0: f64,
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
    let dim = 256usize;
    let (e0, e1, psi0, res0) = lanczos_ground_state(dim, 100, |v, o| {
        qubit_ladder_matvec(v, o, m, 0.0);
    });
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
        modular_hamiltonian_from_psi_real(&psi0, 16, 16, eig_floor);
    let (w5, parseval_err) = pauli_kbody_weights_4q(&k_a);
    let w_nonid = w5[1] + w5[2] + w5[3] + w5[4];
    let f_loc_12 = if w_nonid > 1e-30 { (w5[1] + w5[2]) / w_nonid } else { 0.0 };
    let f_nonloc = if w_nonid > 1e-30 { (w5[3] + w5[4]) / w_nonid } else { 0.0 };

    let h_ramp = build_qubit_ladder_bw_ramp(m);
    let (bw_c0, alpha, bw_r2, bw_cos, bw_rel_res, k_bw) = fit_bw_linear_ramp(&k_a, &h_ramp, 16);

    let (_, _, psi_eps, _) = lanczos_ground_state(dim, 100, |v, o| {
        qubit_ladder_matvec(v, o, m, eps_pert);
    });
    let rho_eps = reduced_density_matrix_real(&psi_eps, 16, 16);
    let (ev_eps, _) = sym_jacobi(&rho_eps, 16);
    let delta_s = entropy_from_eigs(&ev_eps) - s_a;
    let mut tr_k_drho = 0.0;
    let mut tr_kbw_drho = 0.0;
    for i in 0..256 {
        let dr = rho_eps[i] - rho0[i];
        tr_k_drho += k_a[i] * dr;
        tr_kbw_drho += k_bw[i] * dr;
    }
    let first_law_rel_err = (delta_s - tr_k_drho).abs() / delta_s.abs().max(1e-18);
    let first_law_bw_rel_dev = (tr_k_drho - tr_kbw_drho).abs() / tr_k_drho.abs().max(1e-18);

    ModularStateReport {
        label: format!("qubit_ladder_m={:.2}", m),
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
        bw_c0,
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
    let (k_a, active_rank, min_active_eig, s_a, trace_err) =
        modular_hamiltonian_from_psi_real(&psi, 16, 16, eig_floor);
    let (w5, parseval_err) = pauli_kbody_weights_4q(&k_a);
    let w_nonid = w5[1] + w5[2] + w5[3] + w5[4];
    let f_loc_12 = if w_nonid > 1e-30 { (w5[1] + w5[2]) / w_nonid } else { 0.0 };
    let f_nonloc = if w_nonid > 1e-30 { (w5[3] + w5[4]) / w_nonid } else { 0.0 };
    let h_ramp = build_qubit_ladder_bw_ramp(1.0);
    let (bw_c0, alpha, bw_r2, bw_cos, bw_rel_res, _) = fit_bw_linear_ramp(&k_a, &h_ramp, 16);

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
        bw_c0,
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
    let dim = 729usize;
    let (e0, e1, psi0, res0) = lanczos_ground_state(dim, 120, |v, o| {
        qutrit_lattice_matvec(v, o, m, 0.0);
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
        modular_hamiltonian_from_psi_real(&psi0, 27, 27, eig_floor);
    let (w4, parseval_err) = gell_mann_kbody_weights_3t(&k_a);
    let w_nonid = w4[1] + w4[2] + w4[3];
    let f_loc_12 = if w_nonid > 1e-30 { (w4[1] + w4[2]) / w_nonid } else { 0.0 };
    let f_nonloc = if w_nonid > 1e-30 { w4[3] / w_nonid } else { 0.0 };

    let h_ramp = build_qutrit_lattice_bw_ramp(m);
    let (bw_c0, alpha, bw_r2, bw_cos, bw_rel_res, k_bw) = fit_bw_linear_ramp(&k_a, &h_ramp, 27);

    let (_, _, psi_eps, _) = lanczos_ground_state(dim, 120, |v, o| {
        qutrit_lattice_matvec(v, o, m, eps_pert);
    });
    let rho_eps = reduced_density_matrix_real(&psi_eps, 27, 27);
    let (ev_eps, _) = sym_jacobi(&rho_eps, 27);
    let delta_s = entropy_from_eigs(&ev_eps) - s_a;
    let mut tr_k_drho = 0.0;
    let mut tr_kbw_drho = 0.0;
    for i in 0..729 {
        let dr = rho_eps[i] - rho0[i];
        tr_k_drho += k_a[i] * dr;
        tr_kbw_drho += k_bw[i] * dr;
    }
    let first_law_rel_err = (delta_s - tr_k_drho).abs() / delta_s.abs().max(1e-18);
    let first_law_bw_rel_dev = (tr_k_drho - tr_kbw_drho).abs() / tr_k_drho.abs().max(1e-18);

    ModularStateReport {
        label: format!("qutrit_lattice_m={:.2}", m),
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
        bw_c0,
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
    let (k_a, active_rank, min_active_eig, s_a, trace_err) =
        modular_hamiltonian_from_psi_real(&psi, 27, 27, eig_floor);
    let (w4, parseval_err) = gell_mann_kbody_weights_3t(&k_a);
    let w_nonid = w4[1] + w4[2] + w4[3];
    let f_loc_12 = if w_nonid > 1e-30 { (w4[1] + w4[2]) / w_nonid } else { 0.0 };
    let f_nonloc = if w_nonid > 1e-30 { w4[3] / w_nonid } else { 0.0 };
    let h_ramp = build_qutrit_lattice_bw_ramp(1.0);
    let (bw_c0, alpha, bw_r2, bw_cos, bw_rel_res, _) = fit_bw_linear_ramp(&k_a, &h_ramp, 27);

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
        bw_c0,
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

// =================================================================================================
// 3. ZERO-DEPENDENCY DETERMINISTIC JSON SERIALIZATION
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        "null".to_string()
    } else if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", x)
    }
}

fn fmt_f64_vec(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&x| fmt_f64(x)).collect();
    format!("[{}]", parts.join(", "))
}

fn modular_report_to_json(r: &ModularStateReport, indent: &str) -> String {
    format!(
        concat!(
            "{i}{{\n",
            "{i}  \"label\": \"{label}\",\n",
            "{i}  \"massM\": {mass_m},\n",
            "{i}  \"groundEnergy\": {ground_energy},\n",
            "{i}  \"spectralGap\": {spectral_gap},\n",
            "{i}  \"lanczosResidual\": {lanczos_residual},\n",
            "{i}  \"entropySA\": {entropy_s_a},\n",
            "{i}  \"areaLawEntropies\": {area_law_entropies},\n",
            "{i}  \"traceErr\": {trace_err},\n",
            "{i}  \"activeRank\": {active_rank},\n",
            "{i}  \"dimA\": {dim_a},\n",
            "{i}  \"eigFloor\": {eig_floor},\n",
            "{i}  \"minActiveEig\": {min_active_eig},\n",
            "{i}  \"kbodyWeights\": {kbody_weights},\n",
            "{i}  \"parsevalErr\": {parseval_err},\n",
            "{i}  \"fLoc12\": {f_loc_12},\n",
            "{i}  \"fNonloc3Plus\": {f_nonloc_3plus},\n",
            "{i}  \"bwC0\": {bw_c0},\n",
            "{i}  \"bwSlopeAlpha\": {bw_slope_alpha},\n",
            "{i}  \"bwR2\": {bw_r2},\n",
            "{i}  \"bwCosine\": {bw_cosine},\n",
            "{i}  \"bwRelResidual\": {bw_rel_residual},\n",
            "{i}  \"firstLawDeltaS\": {first_law_delta_s},\n",
            "{i}  \"firstLawTrKDrho\": {first_law_tr_k_drho},\n",
            "{i}  \"firstLawRelErr\": {first_law_rel_err},\n",
            "{i}  \"firstLawTrKBwDrho\": {first_law_tr_kbw_drho},\n",
            "{i}  \"firstLawBwRelDev\": {first_law_bw_rel_dev}\n",
            "{i}}}"
        ),
        i = indent,
        label = r.label,
        mass_m = fmt_f64(r.mass_m),
        ground_energy = fmt_f64(r.ground_energy),
        spectral_gap = fmt_f64(r.spectral_gap),
        lanczos_residual = fmt_f64(r.lanczos_residual),
        entropy_s_a = fmt_f64(r.entropy_s_a),
        area_law_entropies = fmt_f64_vec(&r.area_law_entropies),
        trace_err = fmt_f64(r.trace_err),
        active_rank = r.active_rank,
        dim_a = r.dim_a,
        eig_floor = fmt_f64(r.eig_floor),
        min_active_eig = fmt_f64(r.min_active_eig),
        kbody_weights = fmt_f64_vec(&r.kbody_weights),
        parseval_err = fmt_f64(r.parseval_err),
        f_loc_12 = fmt_f64(r.f_loc_12),
        f_nonloc_3plus = fmt_f64(r.f_nonloc_3plus),
        bw_c0 = fmt_f64(r.bw_c0),
        bw_slope_alpha = fmt_f64(r.bw_slope_alpha),
        bw_r2 = fmt_f64(r.bw_r2),
        bw_cosine = fmt_f64(r.bw_cosine),
        bw_rel_residual = fmt_f64(r.bw_rel_residual),
        first_law_delta_s = fmt_f64(r.first_law_delta_s),
        first_law_tr_k_drho = fmt_f64(r.first_law_tr_k_drho),
        first_law_rel_err = fmt_f64(r.first_law_rel_err),
        first_law_tr_kbw_drho = fmt_f64(r.first_law_tr_kbw_drho),
        first_law_bw_rel_dev = fmt_f64(r.first_law_bw_rel_dev),
    )
}

fn serialize_full_json(
    mode: &str,
    elapsed_ms: f64,
    p1: &Part1Result,
    eig_floor: f64,
    eps_pert: f64,
    q_sweep: &[ModularStateReport],
    q_chaos: &ModularStateReport,
    qt_sweep: &[ModularStateReport],
    qt_chaos: &ModularStateReport,
) -> String {
    let m0_rows: Vec<String> = p1
        .m0_scan
        .iter()
        .map(|r| {
            format!(
                concat!(
                    "      {{\n",
                    "        \"m0\": {m0},\n",
                    "        \"wWeylIrHk\": {w_weyl_ir_hk},\n",
                    "        \"wWeylUv\": {w_weyl_uv},\n",
                    "        \"wGeomUv\": {w_geom_uv},\n",
                    "        \"wGeomUvInA0\": {w_geom_uv_in_a0},\n",
                    "        \"rLichUv\": {r_lich_uv},\n",
                    "        \"rLichExtUv\": {r_lich_ext_uv},\n",
                    "        \"smNeff\": {sm_neff},\n",
                    "        \"smN0Min\": {sm_n0_min},\n",
                    "        \"smAttractive\": {sm_attractive},\n",
                    "        \"spin10Neff220H\": {spin10_neff_220h},\n",
                    "        \"spin10Neff307H\": {spin10_neff_307h},\n",
                    "        \"spin10N0Min\": {spin10_n0_min},\n",
                    "        \"spin10_220hAttractive\": {spin10_220h_attractive},\n",
                    "        \"spin10_307hAttractive\": {spin10_307h_attractive},\n",
                    "        \"smNeffLatUv\": {sm_neff_lat_uv},\n",
                    "        \"smN0MinLatUv\": {sm_n0_min_lat_uv},\n",
                    "        \"spin10Neff220HLatUv\": {spin10_neff_220h_lat_uv},\n",
                    "        \"spin10Neff307HLatUv\": {spin10_neff_307h_lat_uv},\n",
                    "        \"spin10N0MinLatUv\": {spin10_n0_min_lat_uv},\n",
                    "        \"smNeffIrHk\": {sm_neff_ir_hk},\n",
                    "        \"spin10Neff220HIrHk\": {spin10_neff_220h_ir_hk},\n",
                    "        \"spin10Neff307HIrHk\": {spin10_neff_307h_ir_hk}\n",
                    "      }}"
                ),
                m0 = fmt_f64(r.m0),
                w_weyl_ir_hk = fmt_f64(r.w_weyl_ir_hk),
                w_weyl_uv = fmt_f64(r.w_weyl_uv),
                w_geom_uv = fmt_f64(r.w_geom_uv),
                w_geom_uv_in_a0 = fmt_f64(r.w_geom_uv_in_a0),
                r_lich_uv = fmt_f64(r.r_lich_uv),
                r_lich_ext_uv = fmt_f64(r.r_lich_ext_uv),
                sm_neff = fmt_f64(r.sm_neff),
                sm_n0_min = r.sm_n0_min,
                sm_attractive = r.sm_attractive,
                spin10_neff_220h = fmt_f64(r.spin10_neff_220h),
                spin10_neff_307h = fmt_f64(r.spin10_neff_307h),
                spin10_n0_min = r.spin10_n0_min,
                spin10_220h_attractive = r.spin10_220h_attractive,
                spin10_307h_attractive = r.spin10_307h_attractive,
                sm_neff_lat_uv = fmt_f64(r.sm_neff_lat_uv),
                sm_n0_min_lat_uv = r.sm_n0_min_lat_uv,
                spin10_neff_220h_lat_uv = fmt_f64(r.spin10_neff_220h_lat_uv),
                spin10_neff_307h_lat_uv = fmt_f64(r.spin10_neff_307h_lat_uv),
                spin10_n0_min_lat_uv = r.spin10_n0_min_lat_uv,
                sm_neff_ir_hk = fmt_f64(r.sm_neff_ir_hk),
                spin10_neff_220h_ir_hk = fmt_f64(r.spin10_neff_220h_ir_hk),
                spin10_neff_307h_ir_hk = fmt_f64(r.spin10_neff_307h_ir_hk),
            )
        })
        .collect();

    let q_items: Vec<String> = q_sweep
        .iter()
        .map(|r| modular_report_to_json(r, "        "))
        .collect();
    let qt_items: Vec<String> = qt_sweep
        .iter()
        .map(|r| modular_report_to_json(r, "        "))
        .collect();

    format!(
        concat!(
            "{{\n",
            "  \"mode\": \"{mode}\",\n",
            "  \"elapsedMs\": {elapsed_ms},\n",
            "  \"part1CurvedD4Overlap\": {{\n",
            "    \"l0\": {l0},\n",
            "    \"lPerp\": {l_perp},\n",
            "    \"eps\": {eps},\n",
            "    \"muSq\": {mu_sq},\n",
            "    \"tIr\": {t_ir},\n",
            "    \"qHatSq\": {q_hat_sq},\n",
            "    \"rBar\": {r_bar},\n",
            "    \"maxSpin4UnitarityErr\": {max_spin4_unitarity_err},\n",
            "    \"maxSo4OrthogonalityErr\": {max_so4_orthogonality_err},\n",
            "    \"maxPlaquetteHolonomyDev\": {max_plaquette_holonomy_dev},\n",
            "    \"maxGinspargWilsonErr\": {max_ginsparg_wilson_err},\n",
            "    \"maxChiralLrParityErr\": {max_chiral_lr_parity_err},\n",
            "    \"flatSpaceNegativeControlDiff\": {flat_space_negative_control_diff},\n",
            "    \"analyticVsMatrixParityErr\": {analytic_vs_matrix_parity_err},\n",
            "    \"lowModeLichnerowiczRatio\": {low_mode_lichnerowicz_ratio},\n",
            "    \"irHeatKernelBenchmark\": {{\n",
            "      \"tIr\": {t_ir},\n",
            "      \"scalarMinimalWeight\": 1.0,\n",
            "      \"scalarConformalWeight\": {ir_scalar_conf_weight},\n",
            "      \"spinorLaplacianWeight\": {ir_spinor_lap_weight},\n",
            "      \"wilsonNaiveWeight\": {ir_wilson_naive_weight},\n",
            "      \"vectorLaplacianWeight\": {ir_vector_lap_weight},\n",
            "      \"vectorHodgeWeight\": {ir_vector_hodge_weight},\n",
            "      \"vectorGhostSubtractedWeight\": {ir_vector_ghost_sub_weight}\n",
            "    }},\n",
            "    \"uvEffectiveActionBenchmark\": {{\n",
            "      \"muSq\": {mu_sq},\n",
            "      \"i0Scalar\": {uv_i0_scalar},\n",
            "      \"denomCont\": {uv_denom_cont},\n",
            "      \"a0Uv\": {uv_a0_coeff},\n",
            "      \"uvDiscretizationSuppression\": {uv_discretization_suppression},\n",
            "      \"uvDenominatorRatio\": {uv_denominator_ratio},\n",
            "      \"scalarMinimalWeight\": {uv_scalar_min_weight},\n",
            "      \"scalarConformalWeight\": {uv_scalar_conf_weight},\n",
            "      \"spinorLaplacianWeight\": {uv_spinor_lap_weight},\n",
            "      \"spinorLaplacianRatioToA0\": {uv_spinor_lap_ratio_to_a0},\n",
            "      \"wilsonNaiveWeight\": {uv_wilson_naive_weight},\n",
            "      \"vectorLaplacianWeight\": {uv_vector_lap_weight},\n",
            "      \"vectorHodgeWeight\": {uv_vector_hodge_weight},\n",
            "      \"vectorGhostSubtractedWeight\": {uv_vector_ghost_sub_weight}\n",
            "    }},\n",
            "    \"m0Scan\": [\n",
            "{m0_scan}\n",
            "    ],\n",
            "    \"allM0RepulsiveForSm\": {all_m0_repulsive_for_sm},\n",
            "    \"spin10_220hAttractiveM0Count\": {spin10_220h_attractive_m0_count},\n",
            "    \"spin10_220hRepulsiveAtM0Eq1\": {spin10_220h_repulsive_at_m0_eq_1},\n",
            "    \"spin10_307hAttractiveM0Count\": {spin10_307h_attractive_m0_count},\n",
            "    \"allM0RepulsiveForBareLatUv\": {all_m0_repulsive_for_bare_lat_uv}\n",
            "  }},\n",
            "  \"part2AreaLawModular\": {{\n",
            "    \"eigFloor\": {eig_floor},\n",
            "    \"epsPert\": {eps_pert},\n",
            "    \"qubitLadder\": {{\n",
            "      \"nSites\": 8,\n",
            "      \"dimTotal\": 256,\n",
            "      \"sizeA\": 4,\n",
            "      \"dimA\": 16,\n",
            "      \"basisCount\": 256,\n",
            "      \"gappedSweep\": [\n",
            "{q_sweep}\n",
            "      ],\n",
            "      \"chaoticControl\":\n",
            "{q_chaos}\n",
            "    }},\n",
            "    \"qutritLattice\": {{\n",
            "      \"nSites\": 6,\n",
            "      \"dimTotal\": 729,\n",
            "      \"sizeA\": 3,\n",
            "      \"dimA\": 27,\n",
            "      \"basisCount\": 729,\n",
            "      \"gappedSweep\": [\n",
            "{qt_sweep}\n",
            "      ],\n",
            "      \"chaoticControl\":\n",
            "{qt_chaos}\n",
            "    }}\n",
            "  }}\n",
            "}}\n"
        ),
        mode = mode,
        elapsed_ms = fmt_f64(elapsed_ms),
        l0 = p1.l0,
        l_perp = p1.l_perp,
        eps = fmt_f64(p1.eps),
        mu_sq = fmt_f64(p1.mu_sq),
        t_ir = fmt_f64(p1.t_ir),
        q_hat_sq = fmt_f64(p1.q_hat_sq),
        r_bar = fmt_f64(p1.r_bar),
        max_spin4_unitarity_err = fmt_f64(p1.max_spin4_unitarity_err),
        max_so4_orthogonality_err = fmt_f64(p1.max_so4_orthogonality_err),
        max_plaquette_holonomy_dev = fmt_f64(p1.max_plaquette_holonomy_dev),
        max_ginsparg_wilson_err = fmt_f64(p1.max_ginsparg_wilson_err),
        max_chiral_lr_parity_err = fmt_f64(p1.max_chiral_lr_parity_err),
        flat_space_negative_control_diff = fmt_f64(p1.flat_space_negative_control_diff),
        analytic_vs_matrix_parity_err = fmt_f64(p1.analytic_vs_matrix_parity_err),
        low_mode_lichnerowicz_ratio = fmt_f64(p1.low_mode_lichnerowicz_ratio),
        ir_scalar_conf_weight = fmt_f64(p1.ir_scalar_conf_weight),
        ir_spinor_lap_weight = fmt_f64(p1.ir_spinor_lap_weight),
        ir_wilson_naive_weight = fmt_f64(p1.ir_wilson_naive_weight),
        ir_vector_lap_weight = fmt_f64(p1.ir_vector_lap_weight),
        ir_vector_hodge_weight = fmt_f64(p1.ir_vector_hodge_weight),
        ir_vector_ghost_sub_weight = fmt_f64(p1.ir_vector_ghost_sub_weight),
        uv_i0_scalar = fmt_f64(p1.uv_i0_scalar),
        uv_denom_cont = fmt_f64(p1.uv_denom_cont),
        uv_a0_coeff = fmt_f64(p1.uv_a0_coeff),
        uv_discretization_suppression = fmt_f64(p1.uv_discretization_suppression),
        uv_denominator_ratio = fmt_f64(p1.uv_denominator_ratio),
        uv_scalar_min_weight = fmt_f64(p1.uv_scalar_min_weight),
        uv_scalar_conf_weight = fmt_f64(p1.uv_scalar_conf_weight),
        uv_spinor_lap_weight = fmt_f64(p1.uv_spinor_lap_weight),
        uv_spinor_lap_ratio_to_a0 = fmt_f64(p1.uv_spinor_lap_ratio_to_a0),
        uv_wilson_naive_weight = fmt_f64(p1.uv_wilson_naive_weight),
        uv_vector_lap_weight = fmt_f64(p1.uv_vector_lap_weight),
        uv_vector_hodge_weight = fmt_f64(p1.uv_vector_hodge_weight),
        uv_vector_ghost_sub_weight = fmt_f64(p1.uv_vector_ghost_sub_weight),
        m0_scan = m0_rows.join(",\n"),
        all_m0_repulsive_for_sm = p1.all_m0_repulsive_for_sm,
        spin10_220h_attractive_m0_count = p1.spin10_220h_attractive_m0_count,
        spin10_220h_repulsive_at_m0_eq_1 = p1.spin10_220h_repulsive_at_m0_eq_1,
        spin10_307h_attractive_m0_count = p1.spin10_307h_attractive_m0_count,
        all_m0_repulsive_for_bare_lat_uv = p1.all_m0_repulsive_for_bare_lat_uv,
        eig_floor = fmt_f64(eig_floor),
        eps_pert = fmt_f64(eps_pert),
        q_sweep = q_items.join(",\n"),
        q_chaos = modular_report_to_json(q_chaos, "      "),
        qt_sweep = qt_items.join(",\n"),
        qt_chaos = modular_report_to_json(qt_chaos, "      "),
    )
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let is_smoke = args.iter().any(|a| a == "--smoke");
    let mode = if is_smoke { "smoke" } else { "full" };

    let p1 = run_part1(is_smoke);

    let eig_floor = 1e-12;
    let eps_pert = 1e-4;
    let masses = [2.0_f64, 1.0, 0.5, 0.1];
    let q_sweep: Vec<ModularStateReport> = masses
        .iter()
        .map(|&m| analyze_qubit_mass(m, eig_floor, eps_pert))
        .collect();
    let q_chaos = analyze_qubit_chaotic(eig_floor);
    let qt_sweep: Vec<ModularStateReport> = masses
        .iter()
        .map(|&m| analyze_qutrit_mass(m, eig_floor, eps_pert))
        .collect();
    let qt_chaos = analyze_qutrit_chaotic(eig_floor);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_full_json(
        mode,
        elapsed_ms,
        &p1,
        eig_floor,
        eps_pert,
        &q_sweep,
        &q_chaos,
        &qt_sweep,
        &qt_chaos,
    );

    let out_name = if is_smoke { "results-smoke.json" } else { "results-full.json" };
    let crate_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let out_path = crate_dir.join(out_name);
    let mut f = File::create(&out_path).expect("create results json");
    f.write_all(json.as_bytes()).expect("write results json");

    println!(
        "curved-d4-overlap-a1-rust mode={} elapsed={:.1} ms -> {}",
        mode,
        elapsed_ms,
        out_name
    );
    println!(
        "  Part 1 (L0={}, Lp={}): GW={:.2e}, Spin4={:.2e}, SO4={:.2e}, LR={:.2e}, LichRatio={:.4}, HK(conf={:+.4}, spinlap={:+.4}, w_vec={:+.4}), UV[-I0/6](a0/denom={:+.4}, spinlap={:+.4}, w_vec={:+.4})",
        p1.l0,
        p1.l_perp,
        p1.max_ginsparg_wilson_err,
        p1.max_spin4_unitarity_err,
        p1.max_so4_orthogonality_err,
        p1.max_chiral_lr_parity_err,
        p1.low_mode_lichnerowicz_ratio,
        p1.ir_scalar_conf_weight,
        p1.ir_spinor_lap_weight,
        p1.ir_vector_ghost_sub_weight,
        p1.uv_discretization_suppression,
        p1.uv_spinor_lap_weight,
        p1.uv_vector_ghost_sub_weight
    );
    for r in &p1.m0_scan {
        println!(
            "    m0={:.2}: w_Weyl[-I0/6]={:+.4} (w_geom={:+.4} + 3*r_lich={:+.4}, w_geom[a0]={:+.4}) | cont-boson(SM={:+.1}, 220H={:+.1}, 307H={:+.1}) | lat-UV(220H={:+.1}, 307H={:+.1})",
            r.m0,
            r.w_weyl_uv,
            r.w_geom_uv,
            3.0 * r.r_lich_uv,
            r.w_geom_uv_in_a0,
            r.sm_neff,
            r.spin10_neff_220h,
            r.spin10_neff_307h,
            r.spin10_neff_220h_lat_uv,
            r.spin10_neff_307h_lat_uv
        );
    }
    println!(
        "  Part 2 Qubit  (2x4 ladder, m=2.0..0.1): rank={}/16, f_loc={:.4}..{:.4} (chaos={:.4}), BW_R2={:.4}..{:.4} (chaos={:.4}), max_dS_err={:.2e}",
        q_sweep[0].active_rank,
        q_sweep[0].f_loc_12,
        q_sweep[3].f_loc_12,
        q_chaos.f_loc_12,
        q_sweep[0].bw_r2,
        q_sweep[3].bw_r2,
        q_chaos.bw_r2,
        q_sweep.iter().map(|r| r.first_law_rel_err).fold(0.0_f64, f64::max)
    );
    println!(
        "  Part 2 Qutrit (N=6 U_* lat, m=2.0..0.1): rank={}/27, f_loc={:.4}..{:.4} (chaos={:.4}), BW_R2={:.4}..{:.4} (chaos={:.4}), max_dS_err={:.2e}",
        qt_sweep[0].active_rank,
        qt_sweep[0].f_loc_12,
        qt_sweep[3].f_loc_12,
        qt_chaos.f_loc_12,
        qt_sweep[0].bw_r2,
        qt_sweep[3].bw_r2,
        qt_chaos.bw_r2,
        qt_sweep.iter().map(|r| r.first_law_rel_err).fold(0.0_f64, f64::max)
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_gamma_clifford_and_spin4_unitarity() {
        let (gam, g5) = gamma_matrices();
        for a in 0..4 {
            for b in 0..4 {
                let ab = mat4_mul(&gam[a], &gam[b]);
                let ba = mat4_mul(&gam[b], &gam[a]);
                let target = if a == b { 2.0 } else { 0.0 };
                for r in 0..4 {
                    for c in 0..4 {
                        let sum = ab[r][c].add(ba[r][c]);
                        let expected = if r == c { target } else { 0.0 };
                        assert!((sum.re - expected).abs() < 1e-14);
                        assert!(sum.im.abs() < 1e-14);
                    }
                }
            }
        }
        // Check Spin(4) transporter unitarity and gamma_5 commutation
        let u = spin4_transporter(0.37, -0.29);
        for i in 0..4 {
            for j in 0..4 {
                let mut s = C64::zero();
                for k in 0..4 {
                    s = s.add(u[k][i].conj().mul(u[k][j]));
                }
                let t = if i == j { 1.0 } else { 0.0 };
                assert!((s.re - t).abs() < 1e-14 && s.im.abs() < 1e-14);
                assert!((g5[i] * u[i][j].re - u[i][j].re * g5[j]).abs() < 1e-14);
                assert!((g5[i] * u[i][j].im - u[i][j].im * g5[j]).abs() < 1e-14);
            }
        }
    }

    #[test]
    fn test_d4_isotropic_moments_and_curved_weights() {
        let roots = d4_roots();
        for mu in 0..4 {
            for nu in 0..4 {
                let sum2: i32 = roots.iter().map(|r| r.dx[mu] * r.dx[nu]).sum();
                assert_eq!(sum2, if mu == nu { 12 } else { 0 });
            }
        }
        // Curved unimodular metric weights reproduce g^{mu nu} = diag(1, e^{-2 beta}, e^{+2 beta}, 1)
        let beta = 0.13_f64;
        let target_g = [1.0, (-2.0 * beta).exp(), (2.0 * beta).exp(), 1.0];
        for mu in 0..4 {
            for nu in 0..4 {
                let sum_w: f64 = roots
                    .iter()
                    .map(|r| {
                        0.5 * plane_weight(beta, r.plane_a, r.plane_b)
                            * (r.dx[mu] as f64)
                            * (r.dx[nu] as f64)
                    })
                    .sum();
                let exp = if mu == nu { target_g[mu] } else { 0.0 };
                assert!((sum_w - exp).abs() < 1e-14);
            }
        }
    }

    #[test]
    fn test_curved_overlap_ginsparg_wilson_and_analytic_parity() {
        let m0s = [1.0];
        let (an_s0, an_sl, _, an_ov) = evaluate_const_analytic(4, 4, 0.03, &m0s, 0.005, 1.2);
        let mat = evaluate_curved_background(4, 4, 0.03, 0, &m0s, 0.005, 1.2);
        assert!((an_s0.tr_ln - mat.scalar_min.tr_ln).abs() < 1e-12);
        assert!((an_sl.tr_ln - mat.spin_lap.tr_ln).abs() < 1e-12);
        assert!((an_ov[0].tr_ln - mat.overlap[0].tr_ln).abs() < 1e-12);
        let curv = evaluate_curved_background(4, 4, 0.03, 1, &m0s, 0.005, 1.2);
        assert!(curv.max_gw_err < 1e-12);
        assert!(curv.max_lr_parity_err < 1e-12);
        assert!(curv.max_so4_orth_err < 1e-14);
        assert!(curv.max_plaq_dev > 1e-4);

        // Verify exact SO(4) orthogonality and consistent `-I_0 / 6` UV unit scaling in smoke mode
        let u_vec = so4_transporter(0.37, -0.29);
        for i in 0..4 {
            for j in 0..4 {
                let mut s = 0.0;
                for k in 0..4 {
                    s += u_vec[k][i] * u_vec[k][j];
                }
                let t = if i == j { 1.0 } else { 0.0 };
                assert!((s - t).abs() < 1e-14);
            }
        }
        let p1 = run_part1(true);
        assert!(
            ((p1.uv_scalar_min_weight - p1.uv_scalar_conf_weight) - 1.0).abs() < 5e-4,
            "Conformal shift in -I_0/6 units must be 1.0 up to O(eps^2) = 4e-4"
        );
        for r in &p1.m0_scan {
            assert!((r.w_weyl_uv - (r.w_geom_uv + 3.0 * r.r_lich_uv)).abs() < 1e-12);
            assert!((r.w_geom_uv_in_a0 - r.w_geom_uv * p1.uv_denominator_ratio).abs() < 1e-12);
        }
    }

    #[test]
    fn test_pauli_and_gell_mann_parseval_and_first_law() {
        let q = analyze_qubit_mass(1.0, 1e-12, 1e-4);
        assert_eq!(q.active_rank, 16);
        assert!(q.parseval_err < 1e-11);
        assert!(q.f_loc_12 > 0.95);
        assert!(q.bw_r2 > 0.90);
        assert!(q.first_law_rel_err < 1e-4);

        let qt = analyze_qutrit_mass(1.0, 1e-12, 1e-4);
        assert_eq!(qt.active_rank, 27);
        assert!(qt.parseval_err < 1e-10);
        assert!(qt.f_loc_12 > 0.85);
        assert!(qt.first_law_rel_err < 1e-4);
    }
}
