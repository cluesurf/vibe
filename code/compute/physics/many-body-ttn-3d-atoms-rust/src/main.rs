#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// MANY-BODY 3^N TENSOR-PRODUCT TTN & FULL 3D D_4 TWO-ELECTRON ATOMS ENGINE (PURE RUST, 0 CRATES)
// =================================================================================================
// Part 1: Genuine many-body 3^N tensor-product Tree Tensor Network (d_pair = d_L * d_R, zero
//         direct-sum d_L + d_R) for the interacting chiral Z_3 clock / Potts-U_* Hamiltonian on
//         H_N = (C^3)^{\otimes N} for N = 4 (81), N = 6 (729), N = 8 (6,561), N = 10 (59,049).
//         Variational canonical TTN tree sweeps with exact Kronecker merges, exact full-3^N
//         matrix-free Lanczos ED ground energy and spectral gap, live energy variance sigma_H^2,
//         rigorous Kato-Temple and Weinstein lower bounds, exact central-cut Schmidt entanglement
//         entropy S_vN (vs chi = 1 product control S_vN = 0), and parameter compression ratios.
// Part 2: Full 3D D_4 two-electron Hartree-Fock (RHF) and Full Configuration Interaction (FCI) for
//         H, He^+, He, H_2^+, and H_2 on the full L^3 periodic 3D D_4 lattice (L = 12 full, L = 8
//         smoke) with ONE unified dimensionless coupling g_coul across all species, eliminating
//         the 1D axial-slice restriction. Exact 3D Gauss-law Coulomb kernel V_{D4}(r), exact
//         block-Lanczos 3D molecular orbitals, fast 3D DFT 4-index Coulomb integrals (pq|rs),
//         exact singlet/triplet FCI diagonalization, Hund's rule ortho-para splitting, static
//         correlation comparison (RHF vs FCI), and 3D D_4 vs Z^3 H_2 rotational invariance across
//         axial (1,0,0) vs diagonal (1,1,0) and exact equal-radius (3,0,0) vs (2,2,1) orientations.
// =================================================================================================

const J_CLOCK: f64 = 0.65;
const H_TRANSVERSE: f64 = 1.0;
const G_CHIRAL: f64 = 0.15;
const G_COUL_3D: f64 = 14.0;

// -------------------------------------------------------------------------------------------------
// Dense Symmetric Eigensolver (Householder Tridiagonalization + Implicit QL, Deterministic)
// -------------------------------------------------------------------------------------------------

fn symmetric_eigen(a_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut z = a_in.to_vec();
    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];

    if n == 0 {
        return (d, z);
    }
    if n == 1 {
        d[0] = z[0];
        z[0] = 1.0;
        return (d, z);
    }

    for i in (1..n).rev() {
        let l = i - 1;
        let mut h = 0.0_f64;
        let mut scale = 0.0_f64;
        if l > 0 {
            for k in 0..=l {
                scale += z[i * n + k].abs();
            }
            if scale == 0.0 {
                e[i] = z[i * n + l];
            } else {
                for k in 0..=l {
                    z[i * n + k] /= scale;
                    h += z[i * n + k] * z[i * n + k];
                }
                let f = z[i * n + l];
                let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
                e[i] = scale * g;
                h -= f * g;
                z[i * n + l] = f - g;
                let mut f_acc = 0.0_f64;
                for j in 0..=l {
                    z[j * n + i] = z[i * n + j] / h;
                    let mut g_acc = 0.0_f64;
                    for k in 0..=j {
                        g_acc += z[j * n + k] * z[i * n + k];
                    }
                    for k in (j + 1)..=l {
                        g_acc += z[k * n + j] * z[i * n + k];
                    }
                    e[j] = g_acc / h;
                    f_acc += e[j] * z[i * n + j];
                }
                let hh = f_acc / (h + h);
                for j in 0..=l {
                    let f_j = z[i * n + j];
                    let g_j = e[j] - hh * f_j;
                    e[j] = g_j;
                    for k in 0..=j {
                        z[j * n + k] -= f_j * e[k] + g_j * z[i * n + k];
                    }
                }
            }
        } else {
            e[i] = z[i * n + l];
        }
        d[i] = h;
    }

    d[0] = 0.0;
    e[0] = 0.0;
    for i in 0..n {
        if d[i] != 0.0 {
            for j in 0..i {
                let mut g = 0.0_f64;
                for k in 0..i {
                    g += z[i * n + k] * z[k * n + j];
                }
                for k in 0..i {
                    z[k * n + j] -= g * z[k * n + i];
                }
            }
        }
        d[i] = z[i * n + i];
        z[i * n + i] = 1.0;
        for j in 0..i {
            z[j * n + i] = 0.0;
            z[i * n + j] = 0.0;
        }
    }

    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;

    let mut f = 0.0_f64;
    let mut tst1 = 0.0_f64;
    let eps = 2.0_f64.powi(-52);

    for l in 0..n {
        tst1 = tst1.max(d[l].abs() + e[l].abs());
        let mut m = l;
        while m < n {
            if e[m].abs() <= eps * tst1 {
                break;
            }
            m += 1;
        }
        if m > l {
            let mut iter = 0usize;
            loop {
                iter += 1;
                assert!(iter < 300, "QL eigensolver did not converge");
                let g = d[l];
                let mut p = (d[l + 1] - g) / (2.0 * e[l]);
                let mut r = p.hypot(1.0);
                if p < 0.0 {
                    r = -r;
                }
                d[l] = e[l] / (p + r);
                d[l + 1] = e[l] * (p + r);
                let dl1 = d[l + 1];
                let h = g - d[l];
                for val in d.iter_mut().take(n).skip(l + 2) {
                    *val -= h;
                }
                f += h;

                p = d[m];
                let mut c = 1.0_f64;
                let mut c2 = c;
                let mut c3 = c;
                let el1 = e[l + 1];
                let mut s = 0.0_f64;
                let mut s2 = 0.0_f64;
                for i in (l..m).rev() {
                    c3 = c2;
                    c2 = c;
                    s2 = s;
                    let g_i = c * e[i];
                    let h_i = c * p;
                    r = p.hypot(e[i]);
                    e[i + 1] = s * r;
                    s = e[i] / r;
                    c = p / r;
                    p = c * d[i] - s * g_i;
                    d[i + 1] = h_i + s * (c * g_i + s * d[i]);
                    for k in 0..n {
                        let zki1 = z[k * n + (i + 1)];
                        let zki = z[k * n + i];
                        z[k * n + (i + 1)] = s * zki + c * zki1;
                        z[k * n + i] = c * zki - s * zki1;
                    }
                }
                p = -s * s2 * c3 * el1 * e[l] / dl1;
                e[l] = s * p;
                d[l] = c * p;
                if e[l].abs() <= eps * tst1 {
                    break;
                }
            }
        }
        d[l] += f;
        e[l] = 0.0;
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| d[a].total_cmp(&d[b]));
    let mut d_sorted = vec![0.0_f64; n];
    let mut z_sorted = vec![0.0_f64; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        d_sorted[col_new] = d[col_old];
        for row in 0..n {
            z_sorted[row * n + col_new] = z[row * n + col_old];
        }
    }
    (d_sorted, z_sorted)
}

fn dot(a: &[f64], b: &[f64]) -> f64 {
    let mut s = 0.0_f64;
    for i in 0..a.len() {
        s += a[i] * b[i];
    }
    s
}

fn norm2(a: &[f64]) -> f64 {
    dot(a, a).sqrt()
}

/// Deterministic Modified Gram-Schmidt QR of an `m x k` matrix `x` (`m >= k`), returning `(Q, R)`
/// with `Q` (`m x k`, `Q^T Q = I_k`) and `R` (`k x k`, `Q * R = X`).
fn thin_qr(x: &[f64], m: usize, k: usize) -> (Vec<f64>, Vec<f64>) {
    let mut q = vec![0.0_f64; m * k];
    let mut r = vec![0.0_f64; k * k];
    for j in 0..k {
        let mut v = vec![0.0_f64; m];
        for i in 0..m {
            v[i] = x[i * k + j];
        }
        // Double reorthogonalization for machine-precision isometry
        for pass in 0..2 {
            for p in 0..j {
                let mut proj = 0.0_f64;
                for i in 0..m {
                    proj += q[i * k + p] * v[i];
                }
                if pass == 0 {
                    r[p * k + j] = proj;
                } else {
                    r[p * k + j] += proj;
                }
                for i in 0..m {
                    v[i] -= proj * q[i * k + p];
                }
            }
        }
        let mut nrm = norm2(&v);
        if nrm < 1e-13 {
            // Rank-deficient column: pick deterministic orthogonal basis vector
            r[j * k + j] = 0.0;
            let mut found = false;
            for cand in 0..m {
                v.fill(0.0);
                v[cand] = 1.0;
                for _ in 0..2 {
                    for p in 0..j {
                        let mut proj = 0.0_f64;
                        for i in 0..m {
                            proj += q[i * k + p] * v[i];
                        }
                        for i in 0..m {
                            v[i] -= proj * q[i * k + p];
                        }
                    }
                }
                nrm = norm2(&v);
                if nrm > 1e-6 {
                    found = true;
                    break;
                }
            }
            assert!(found, "thin_qr could not complete orthonormal basis");
        } else {
            r[j * k + j] = nrm;
        }
        let inv = 1.0 / nrm;
        for i in 0..m {
            q[i * k + j] = v[i] * inv;
        }
    }
    (q, r)
}

fn isometry_err_frobenius(w: &[f64], m: usize, k: usize) -> f64 {
    let mut err_sq = 0.0_f64;
    for i in 0..k {
        for j in 0..k {
            let mut s = 0.0_f64;
            for r in 0..m {
                s += w[r * k + i] * w[r * k + j];
            }
            let diff = s - if i == j { 1.0 } else { 0.0 };
            err_sq += diff * diff;
        }
    }
    err_sq.sqrt()
}

/// Matrix-free full-reorthogonalized Lanczos solver returning lowest `n_eigs` eigenpairs.
fn lanczos_lowest<F>(
    dim: usize,
    max_steps: usize,
    n_eigs: usize,
    v0_init: &[f64],
    mut matvec: F,
) -> (Vec<f64>, Vec<Vec<f64>>)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let steps = max_steps.min(dim);
    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(steps);
    let mut alphas: Vec<f64> = Vec::with_capacity(steps);
    let mut betas: Vec<f64> = Vec::with_capacity(steps);

    let mut q0 = v0_init.to_vec();
    let n0 = norm2(&q0);
    assert!(n0 > 1e-14, "Zero Lanczos start vector");
    for x in &mut q0 {
        *x /= n0;
    }
    basis.push(q0);

    let mut w = vec![0.0_f64; dim];
    for step in 0..steps {
        matvec(&basis[step], &mut w);
        let alpha = dot(&basis[step], &w);
        alphas.push(alpha);
        if step > 0 {
            let b_prev = betas[step - 1];
            let q_cur = &basis[step];
            let q_prev = &basis[step - 1];
            for i in 0..dim {
                w[i] -= alpha * q_cur[i] + b_prev * q_prev[i];
            }
        } else {
            let q_cur = &basis[step];
            for i in 0..dim {
                w[i] -= alpha * q_cur[i];
            }
        }

        // Selective DGKS reorthogonalization: 1 pass normally, 2nd pass if cancellation occurs
        let w_before = norm2(&w);
        for bvec in &basis {
            let c = dot(bvec, &w);
            for i in 0..dim {
                w[i] -= c * bvec[i];
            }
        }
        if norm2(&w) < 0.7 * w_before {
            for bvec in &basis {
                let c = dot(bvec, &w);
                for i in 0..dim {
                    w[i] -= c * bvec[i];
                }
            }
        }

        let beta = norm2(&w);
        if step + 1 < steps {
            if beta < 1e-13 {
                // Invariant subspace reached: pick orthogonal restart direction if needed
                let mut restarted = false;
                for seed in 0..dim {
                    let mut cand = vec![0.0_f64; dim];
                    cand[(seed * 7 + step * 13) % dim] = 1.0;
                    for _ in 0..2 {
                        for bvec in &basis {
                            let c = dot(bvec, &cand);
                            for i in 0..dim {
                                cand[i] -= c * bvec[i];
                            }
                        }
                    }
                    let cn = norm2(&cand);
                    if cn > 1e-8 {
                        for x in &mut cand {
                            *x /= cn;
                        }
                        betas.push(0.0);
                        basis.push(cand);
                        restarted = true;
                        break;
                    }
                }
                if !restarted {
                    break;
                }
            } else {
                betas.push(beta);
                let inv = 1.0 / beta;
                let mut q_next = vec![0.0_f64; dim];
                for i in 0..dim {
                    q_next[i] = w[i] * inv;
                }
                basis.push(q_next);
            }
        }
    }

    let k = basis.len();
    let mut t_mat = vec![0.0_f64; k * k];
    for i in 0..k {
        t_mat[i * k + i] = alphas[i];
        if i + 1 < k {
            t_mat[i * k + (i + 1)] = betas[i];
            t_mat[(i + 1) * k + i] = betas[i];
        }
    }
    let (evals, evecs) = symmetric_eigen(&t_mat, k);
    let take = n_eigs.min(k);
    let mut out_vals = Vec::with_capacity(take);
    let mut out_vecs = Vec::with_capacity(take);
    for e_idx in 0..take {
        out_vals.push(evals[e_idx]);
        let mut vec_full = vec![0.0_f64; dim];
        for j in 0..k {
            let coeff = evecs[j * k + e_idx];
            let bj = &basis[j];
            for i in 0..dim {
                vec_full[i] += coeff * bj[i];
            }
        }
        let vn = norm2(&vec_full);
        if vn > 1e-15 {
            for x in &mut vec_full {
                *x /= vn;
            }
        }
        out_vecs.push(vec_full);
    }
    (out_vals, out_vecs)
}

// =================================================================================================
// PART 1: GENUINE MANY-BODY 3^N TENSOR-PRODUCT TREE TENSOR NETWORK (d_pair = d_L * d_R)
// =================================================================================================

fn pow3(n: usize) -> usize {
    let mut r = 1usize;
    for _ in 0..n {
        r *= 3;
    }
    r
}

fn build_z3_clock_diag(n_sites: usize, j_coup: f64, g_chiral: f64) -> Vec<f64> {
    let dim = pow3(n_sites);
    let sqrt3 = 3.0_f64.sqrt();
    let mut diag = vec![0.0_f64; dim];
    for idx in 0..dim {
        let mut cur = idx;
        let mut prev = cur % 3;
        cur /= 3;
        let mut e = 0.0_f64;
        for _ in 1..n_sites {
            let next = cur % 3;
            cur /= 3;
            let diff = (prev + 3 - next) % 3;
            if diff == 0 {
                e += -2.0 * j_coup;
            } else if diff == 1 {
                e += j_coup - g_chiral * sqrt3;
            } else {
                e += j_coup + g_chiral * sqrt3;
            }
            prev = next;
        }
        diag[idx] = e;
    }
    diag
}

fn apply_z3_clock_full(
    n_sites: usize,
    h_field: f64,
    diag: &[f64],
    v: &[f64],
    out: &mut [f64],
) {
    let dim = diag.len();
    for i in 0..dim {
        out[i] = diag[i] * v[i];
    }
    let mut stride = 1usize;
    for _ in 0..n_sites {
        let block = 3 * stride;
        let mut base = 0usize;
        while base < dim {
            for off in 0..stride {
                let i0 = base + off;
                let i1 = i0 + stride;
                let i2 = i1 + stride;
                let v0 = v[i0];
                let v1 = v[i1];
                let v2 = v[i2];
                out[i0] -= h_field * (v1 + v2);
                out[i1] -= h_field * (v0 + v2);
                out[i2] -= h_field * (v0 + v1);
            }
            base += block;
        }
        stride *= 3;
    }
}

struct ExactEdResult {
    e0: f64,
    e1: f64,
    gap: f64,
    res0: f64,
    res1: f64,
}

fn solve_full_3pow_n_ed(n_sites: usize, h_field: f64, diag: &[f64]) -> ExactEdResult {
    let dim = diag.len();
    let mut v0 = vec![0.0_f64; dim];
    for (idx, val) in v0.iter_mut().enumerate() {
        let x = (idx + 1) as f64;
        *val = 0.5 + 0.73 * (0.73 * x).cos() + 0.67 * (1.19 * x).sin();
    }
    let steps = if dim <= 81 {
        65
    } else if dim <= 729 {
        70
    } else if dim <= 6561 {
        85
    } else {
        102
    };
    let (evals, evecs) = lanczos_lowest(dim, steps, 2, &v0, |inp, out| {
        apply_z3_clock_full(n_sites, h_field, diag, inp, out);
    });
    let mut hv = vec![0.0_f64; dim];
    apply_z3_clock_full(n_sites, h_field, diag, &evecs[0], &mut hv);
    let mut r0_sq = 0.0_f64;
    for i in 0..dim {
        let diff = hv[i] - evals[0] * evecs[0][i];
        r0_sq += diff * diff;
    }
    apply_z3_clock_full(n_sites, h_field, diag, &evecs[1], &mut hv);
    let mut r1_sq = 0.0_f64;
    for i in 0..dim {
        let diff = hv[i] - evals[1] * evecs[1][i];
        r1_sq += diff * diff;
    }
    ExactEdResult {
        e0: evals[0],
        e1: evals[1],
        gap: evals[1] - evals[0],
        res0: r0_sq.sqrt(),
        res1: r1_sq.sqrt(),
    }
}

#[derive(Clone)]
struct Ops {
    dim: usize,
    h: Vec<f64>,
    cl: Vec<f64>,
    sl: Vec<f64>,
    cr: Vec<f64>,
    sr: Vec<f64>,
}

#[derive(Clone)]
struct EnvOps {
    dim: usize,
    h: Vec<f64>,
    has_left: bool,
    cr_left: Vec<f64>, // rightmost operator of the environment sitting to the LEFT of node
    sr_left: Vec<f64>,
    has_right: bool,
    cl_right: Vec<f64>, // leftmost operator of the environment sitting to the RIGHT of node
    sl_right: Vec<f64>,
}

#[derive(Clone)]
struct TtnNode {
    is_leaf: bool,
    left: usize,
    right: usize,
    dim: usize,
    d_pair: usize,
    w: Vec<f64>, // shape (d_pair x dim) for internal non-root
    ops: Ops,
}

fn leaf_ops(h_field: f64) -> Ops {
    let s3h = 0.5 * 3.0_f64.sqrt();
    let h = vec![
        0.0, -h_field, -h_field, -h_field, 0.0, -h_field, -h_field, -h_field, 0.0,
    ];
    let c = vec![1.0, 0.0, 0.0, 0.0, -0.5, 0.0, 0.0, 0.0, -0.5];
    let s = vec![0.0, 0.0, 0.0, 0.0, s3h, 0.0, 0.0, 0.0, -s3h];
    Ops {
        dim: 3,
        h,
        cl: c.clone(),
        sl: s.clone(),
        cr: c,
        sr: s,
    }
}

/// Apply `(A (x) B)` to a matrix `x` of shape `(da x db)` where `A` is `da x da`, `B` is `db x db`,
/// adding `coeff * (A * X * B^T)` into `out`.
fn add_kron_mat(
    coeff: f64,
    a: &[f64],
    da: usize,
    b: &[f64],
    db: usize,
    x: &[f64],
    out: &mut [f64],
    tmp: &mut [f64],
) {
    // tmp = A * X  (da x db)
    for i in 0..da {
        for j in 0..db {
            let mut s = 0.0_f64;
            for k in 0..da {
                s += a[i * da + k] * x[k * db + j];
            }
            tmp[i * db + j] = s;
        }
    }
    // out += coeff * tmp * B^T
    for i in 0..da {
        for j in 0..db {
            let mut s = 0.0_f64;
            for k in 0..db {
                s += tmp[i * db + k] * b[j * db + k];
            }
            out[i * db + j] += coeff * s;
        }
    }
}

fn add_left_mat(coeff: f64, a: &[f64], da: usize, db: usize, x: &[f64], out: &mut [f64]) {
    for i in 0..da {
        for j in 0..db {
            let mut s = 0.0_f64;
            for k in 0..da {
                s += a[i * da + k] * x[k * db + j];
            }
            out[i * db + j] += coeff * s;
        }
    }
}

fn add_right_mat(coeff: f64, b: &[f64], da: usize, db: usize, x: &[f64], out: &mut [f64]) {
    for i in 0..da {
        for j in 0..db {
            let mut s = 0.0_f64;
            for k in 0..db {
                s += x[i * db + k] * b[j * db + k];
            }
            out[i * db + j] += coeff * s;
        }
    }
}

fn apply_pair_h(
    l: &Ops,
    r: &Ops,
    j_coup: f64,
    g_chiral: f64,
    x: &[f64],
    out: &mut [f64],
    tmp: &mut [f64],
) {
    let dl = l.dim;
    let dr = r.dim;
    out.fill(0.0);
    add_left_mat(1.0, &l.h, dl, dr, x, out);
    add_right_mat(1.0, &r.h, dl, dr, x, out);
    add_kron_mat(-2.0 * j_coup, &l.cr, dl, &r.cl, dr, x, out, tmp);
    add_kron_mat(-2.0 * j_coup, &l.sr, dl, &r.sl, dr, x, out, tmp);
    if g_chiral.abs() > 0.0 {
        add_kron_mat(2.0 * g_chiral, &l.cr, dl, &r.sl, dr, x, out, tmp);
        add_kron_mat(-2.0 * g_chiral, &l.sr, dl, &r.cl, dr, x, out, tmp);
    }
}

/// Apply 3-leg effective Hamiltonian on tensor `x[a, b, e]` of shape `(da x db x de)`:
///   H_eff = H_L (x) I_b (x) I_e + I_a (x) H_R (x) I_e + I_a (x) I_b (x) H_env
///         + H_int(L_right, R_left) + [if env.has_left] H_int(env_left_rightmost, L_left)
///         + [if env.has_right] H_int(R_right, env_right_leftmost)
fn apply_node_env_h(
    l: &Ops,
    r: &Ops,
    env: &EnvOps,
    j_coup: f64,
    g_chiral: f64,
    x: &[f64],
    out: &mut [f64],
    tmp_abe: &mut [f64],
) {
    let da = l.dim;
    let db = r.dim;
    let de = env.dim;
    let dbe = db * de;
    out.fill(0.0);

    // 1. H_L on leg a
    for a in 0..da {
        for k in 0..da {
            let h_ak = l.h[a * da + k];
            if h_ak == 0.0 {
                continue;
            }
            let src_off = k * dbe;
            let dst_off = a * dbe;
            for be in 0..dbe {
                out[dst_off + be] += h_ak * x[src_off + be];
            }
        }
    }

    // 2. H_R on leg b
    for a in 0..da {
        let a_off = a * dbe;
        for b in 0..db {
            let dst_off = a_off + b * de;
            for k in 0..db {
                let h_bk = r.h[b * db + k];
                if h_bk == 0.0 {
                    continue;
                }
                let src_off = a_off + k * de;
                for e in 0..de {
                    out[dst_off + e] += h_bk * x[src_off + e];
                }
            }
        }
    }

    // 3. H_env on leg e
    for ab in 0..(da * db) {
        let off = ab * de;
        for e in 0..de {
            let mut s = 0.0_f64;
            for k in 0..de {
                s += env.h[e * de + k] * x[off + k];
            }
            out[off + e] += s;
        }
    }

    // Helper: add coeff * O_a (x) O_b (x) I_e
    let add_ab = |coeff: f64,
                  oa: &[f64],
                  ob: &[f64],
                  x: &[f64],
                  out: &mut [f64],
                  tmp: &mut [f64]| {
        tmp.fill(0.0);
        // tmp[a, b, e] = sum_ka oa[a, ka] * x[ka, b, e]
        for a in 0..da {
            let dst_a = a * dbe;
            for ka in 0..da {
                let v = oa[a * da + ka];
                if v == 0.0 {
                    continue;
                }
                let src_ka = ka * dbe;
                for be in 0..dbe {
                    tmp[dst_a + be] += v * x[src_ka + be];
                }
            }
        }
        // out[a, b, e] += coeff * sum_kb ob[b, kb] * tmp[a, kb, e]
        for a in 0..da {
            let a_off = a * dbe;
            for b in 0..db {
                let dst = a_off + b * de;
                for kb in 0..db {
                    let v = coeff * ob[b * db + kb];
                    if v == 0.0 {
                        continue;
                    }
                    let src = a_off + kb * de;
                    for e in 0..de {
                        out[dst + e] += v * tmp[src + e];
                    }
                }
            }
        }
    };

    // 4. H_int(L_right, R_left)
    add_ab(-2.0 * j_coup, &l.cr, &r.cl, x, out, tmp_abe);
    add_ab(-2.0 * j_coup, &l.sr, &r.sl, x, out, tmp_abe);
    if g_chiral.abs() > 0.0 {
        add_ab(2.0 * g_chiral, &l.cr, &r.sl, x, out, tmp_abe);
        add_ab(-2.0 * g_chiral, &l.sr, &r.cl, x, out, tmp_abe);
    }

    // Helper: add coeff * O_e (x) O_a (on legs e, a)
    let add_ea = |coeff: f64,
                  oe: &[f64],
                  oa: &[f64],
                  x: &[f64],
                  out: &mut [f64],
                  tmp: &mut [f64]| {
        tmp.fill(0.0);
        // tmp[a, b, e] = sum_ka oa[a, ka] * x[ka, b, e]
        for a in 0..da {
            let dst_a = a * dbe;
            for ka in 0..da {
                let v = oa[a * da + ka];
                if v == 0.0 {
                    continue;
                }
                let src_ka = ka * dbe;
                for be in 0..dbe {
                    tmp[dst_a + be] += v * x[src_ka + be];
                }
            }
        }
        // out[a, b, e] += coeff * sum_ke oe[e, ke] * tmp[a, b, ke]
        for ab in 0..(da * db) {
            let off = ab * de;
            for e in 0..de {
                let mut s = 0.0_f64;
                for ke in 0..de {
                    s += oe[e * de + ke] * tmp[off + ke];
                }
                out[off + e] += coeff * s;
            }
        }
    };

    // 5. H_int(env_left_rightmost, L_left)
    if env.has_left {
        add_ea(-2.0 * j_coup, &env.cr_left, &l.cl, x, out, tmp_abe);
        add_ea(-2.0 * j_coup, &env.sr_left, &l.sl, x, out, tmp_abe);
        if g_chiral.abs() > 0.0 {
            add_ea(2.0 * g_chiral, &env.cr_left, &l.sl, x, out, tmp_abe);
            add_ea(-2.0 * g_chiral, &env.sr_left, &l.cl, x, out, tmp_abe);
        }
    }

    // Helper: add coeff * O_b (x) O_e (on legs b, e)
    let add_be = |coeff: f64,
                  ob: &[f64],
                  oe: &[f64],
                  x: &[f64],
                  out: &mut [f64],
                  tmp: &mut [f64]| {
        tmp.fill(0.0);
        // tmp[a, b, e] = sum_kb ob[b, kb] * x[a, kb, e]
        for a in 0..da {
            let a_off = a * dbe;
            for b in 0..db {
                let dst = a_off + b * de;
                for kb in 0..db {
                    let v = ob[b * db + kb];
                    if v == 0.0 {
                        continue;
                    }
                    let src = a_off + kb * de;
                    for e in 0..de {
                        tmp[dst + e] += v * x[src + e];
                    }
                }
            }
        }
        // out[a, b, e] += coeff * sum_ke oe[e, ke] * tmp[a, b, ke]
        for ab in 0..(da * db) {
            let off = ab * de;
            for e in 0..de {
                let mut s = 0.0_f64;
                for ke in 0..de {
                    s += oe[e * de + ke] * tmp[off + ke];
                }
                out[off + e] += coeff * s;
            }
        }
    };

    // 6. H_int(R_right, env_right_leftmost)
    if env.has_right {
        add_be(-2.0 * j_coup, &r.cr, &env.cl_right, x, out, tmp_abe);
        add_be(-2.0 * j_coup, &r.sr, &env.sl_right, x, out, tmp_abe);
        if g_chiral.abs() > 0.0 {
            add_be(2.0 * g_chiral, &r.cr, &env.sl_right, x, out, tmp_abe);
            add_be(-2.0 * g_chiral, &r.sr, &env.cl_right, x, out, tmp_abe);
        }
    }
}

/// Project bottom-up operators of pair `(l, r)` through isometry `w` (`(dl*dr) x d_out`).
fn project_pair_ops(l: &Ops, r: &Ops, w: &[f64], d_out: usize, j_coup: f64, g_chiral: f64) -> Ops {
    let dl = l.dim;
    let dr = r.dim;
    let dp = dl * dr;
    let mut col = vec![0.0_f64; dp];
    let mut act = vec![0.0_f64; dp];
    let mut tmp = vec![0.0_f64; dp];

    let mut h_out = vec![0.0_f64; d_out * d_out];
    let mut cl_out = vec![0.0_f64; d_out * d_out];
    let mut sl_out = vec![0.0_f64; d_out * d_out];
    let mut cr_out = vec![0.0_f64; d_out * d_out];
    let mut sr_out = vec![0.0_f64; d_out * d_out];

    for c in 0..d_out {
        for r_idx in 0..dp {
            col[r_idx] = w[r_idx * d_out + c];
        }
        // H_pair * col
        apply_pair_h(l, r, j_coup, g_chiral, &col, &mut act, &mut tmp);
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += w[k * d_out + row_o] * act[k];
            }
            h_out[row_o * d_out + c] = s;
            h_out[c * d_out + row_o] = s;
        }

        // cl (x) I_r
        act.fill(0.0);
        add_left_mat(1.0, &l.cl, dl, dr, &col, &mut act);
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += w[k * d_out + row_o] * act[k];
            }
            cl_out[row_o * d_out + c] = s;
            cl_out[c * d_out + row_o] = s;
        }

        // sl (x) I_r
        act.fill(0.0);
        add_left_mat(1.0, &l.sl, dl, dr, &col, &mut act);
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += w[k * d_out + row_o] * act[k];
            }
            sl_out[row_o * d_out + c] = s;
            sl_out[c * d_out + row_o] = s;
        }

        // I_l (x) cr
        act.fill(0.0);
        add_right_mat(1.0, &r.cr, dl, dr, &col, &mut act);
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += w[k * d_out + row_o] * act[k];
            }
            cr_out[row_o * d_out + c] = s;
            cr_out[c * d_out + row_o] = s;
        }

        // I_l (x) sr
        act.fill(0.0);
        add_right_mat(1.0, &r.sr, dl, dr, &col, &mut act);
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += w[k * d_out + row_o] * act[k];
            }
            sr_out[row_o * d_out + c] = s;
            sr_out[c * d_out + row_o] = s;
        }
    }

    Ops {
        dim: d_out,
        h: h_out,
        cl: cl_out,
        sl: sl_out,
        cr: cr_out,
        sr: sr_out,
    }
}

/// Project environment for left child `uL` from sibling `uR` and parent environment `env_u`,
/// using isometry `q` of shape `(d_b * d_e) x d_out`.
fn project_env_for_left_child(
    u_r: &Ops,
    env_u: &EnvOps,
    q: &[f64],
    d_out: usize,
    j_coup: f64,
    g_chiral: f64,
) -> EnvOps {
    let db = u_r.dim;
    let de = env_u.dim;
    let dp = db * de;
    let mut col = vec![0.0_f64; dp];
    let mut act = vec![0.0_f64; dp];
    let mut tmp = vec![0.0_f64; dp];

    let mut h_out = vec![0.0_f64; d_out * d_out];
    let mut cl_r_out = vec![0.0_f64; d_out * d_out];
    let mut sl_r_out = vec![0.0_f64; d_out * d_out];
    let mut cr_l_out = if env_u.has_left {
        vec![0.0_f64; d_out * d_out]
    } else {
        Vec::new()
    };
    let mut sr_l_out = if env_u.has_left {
        vec![0.0_f64; d_out * d_out]
    } else {
        Vec::new()
    };

    for c in 0..d_out {
        for r_idx in 0..dp {
            col[r_idx] = q[r_idx * d_out + c];
        }
        // H_{uR, env_u} * col
        act.fill(0.0);
        add_left_mat(1.0, &u_r.h, db, de, &col, &mut act);
        add_right_mat(1.0, &env_u.h, db, de, &col, &mut act);
        if env_u.has_right {
            add_kron_mat(-2.0 * j_coup, &u_r.cr, db, &env_u.cl_right, de, &col, &mut act, &mut tmp);
            add_kron_mat(-2.0 * j_coup, &u_r.sr, db, &env_u.sl_right, de, &col, &mut act, &mut tmp);
            if g_chiral.abs() > 0.0 {
                add_kron_mat(2.0 * g_chiral, &u_r.cr, db, &env_u.sl_right, de, &col, &mut act, &mut tmp);
                add_kron_mat(-2.0 * g_chiral, &u_r.sr, db, &env_u.cl_right, de, &col, &mut act, &mut tmp);
            }
        }
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += q[k * d_out + row_o] * act[k];
            }
            h_out[row_o * d_out + c] = s;
            h_out[c * d_out + row_o] = s;
        }

        // Right-env boundary (coupled to uL.right): uR.cl (x) I_e, uR.sl (x) I_e
        act.fill(0.0);
        add_left_mat(1.0, &u_r.cl, db, de, &col, &mut act);
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += q[k * d_out + row_o] * act[k];
            }
            cl_r_out[row_o * d_out + c] = s;
            cl_r_out[c * d_out + row_o] = s;
        }
        act.fill(0.0);
        add_left_mat(1.0, &u_r.sl, db, de, &col, &mut act);
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += q[k * d_out + row_o] * act[k];
            }
            sl_r_out[row_o * d_out + c] = s;
            sl_r_out[c * d_out + row_o] = s;
        }

        // Left-env boundary (coupled to uL.left): I_b (x) env_u.cr_left
        if env_u.has_left {
            act.fill(0.0);
            add_right_mat(1.0, &env_u.cr_left, db, de, &col, &mut act);
            for row_o in 0..=c {
                let mut s = 0.0_f64;
                for k in 0..dp {
                    s += q[k * d_out + row_o] * act[k];
                }
                cr_l_out[row_o * d_out + c] = s;
                cr_l_out[c * d_out + row_o] = s;
            }
            act.fill(0.0);
            add_right_mat(1.0, &env_u.sr_left, db, de, &col, &mut act);
            for row_o in 0..=c {
                let mut s = 0.0_f64;
                for k in 0..dp {
                    s += q[k * d_out + row_o] * act[k];
                }
                sr_l_out[row_o * d_out + c] = s;
                sr_l_out[c * d_out + row_o] = s;
            }
        }
    }

    EnvOps {
        dim: d_out,
        h: h_out,
        has_left: env_u.has_left,
        cr_left: cr_l_out,
        sr_left: sr_l_out,
        has_right: true,
        cl_right: cl_r_out,
        sl_right: sl_r_out,
    }
}

/// Project environment for right child `uR` from sibling `uL` and parent environment `env_u`,
/// using isometry `q` of shape `(d_a * d_e) x d_out`.
fn project_env_for_right_child(
    u_l: &Ops,
    env_u: &EnvOps,
    q: &[f64],
    d_out: usize,
    j_coup: f64,
    g_chiral: f64,
) -> EnvOps {
    let da = u_l.dim;
    let de = env_u.dim;
    let dp = da * de;
    let mut col = vec![0.0_f64; dp];
    let mut act = vec![0.0_f64; dp];
    let mut tmp = vec![0.0_f64; dp];

    let mut h_out = vec![0.0_f64; d_out * d_out];
    let mut cr_l_out = vec![0.0_f64; d_out * d_out];
    let mut sr_l_out = vec![0.0_f64; d_out * d_out];
    let mut cl_r_out = if env_u.has_right {
        vec![0.0_f64; d_out * d_out]
    } else {
        Vec::new()
    };
    let mut sl_r_out = if env_u.has_right {
        vec![0.0_f64; d_out * d_out]
    } else {
        Vec::new()
    };

    for c in 0..d_out {
        for r_idx in 0..dp {
            col[r_idx] = q[r_idx * d_out + c];
        }
        // H_{uL, env_u} * col
        act.fill(0.0);
        add_left_mat(1.0, &u_l.h, da, de, &col, &mut act);
        add_right_mat(1.0, &env_u.h, da, de, &col, &mut act);
        if env_u.has_left {
            // H_int(env_u.cr_left on leg e, uL.cl on leg a): note in pair order (a, e)
            // C_env (x) C_uL is (uL.cl on a) (x) (env.cr_left on e);
            // chiral term +2 g_chiral (C_env (x) S_uL - S_env (x) C_uL) = +2 g_chiral (S_uL on a, C_env on e) - 2 g_chiral (C_uL on a, S_env on e)!
            add_kron_mat(-2.0 * j_coup, &u_l.cl, da, &env_u.cr_left, de, &col, &mut act, &mut tmp);
            add_kron_mat(-2.0 * j_coup, &u_l.sl, da, &env_u.sr_left, de, &col, &mut act, &mut tmp);
            if g_chiral.abs() > 0.0 {
                add_kron_mat(2.0 * g_chiral, &u_l.sl, da, &env_u.cr_left, de, &col, &mut act, &mut tmp);
                add_kron_mat(-2.0 * g_chiral, &u_l.cl, da, &env_u.sr_left, de, &col, &mut act, &mut tmp);
            }
        }
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += q[k * d_out + row_o] * act[k];
            }
            h_out[row_o * d_out + c] = s;
            h_out[c * d_out + row_o] = s;
        }

        // Left-env boundary (coupled to uR.left): uL.cr (x) I_e, uL.sr (x) I_e
        act.fill(0.0);
        add_left_mat(1.0, &u_l.cr, da, de, &col, &mut act);
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += q[k * d_out + row_o] * act[k];
            }
            cr_l_out[row_o * d_out + c] = s;
            cr_l_out[c * d_out + row_o] = s;
        }
        act.fill(0.0);
        add_left_mat(1.0, &u_l.sr, da, de, &col, &mut act);
        for row_o in 0..=c {
            let mut s = 0.0_f64;
            for k in 0..dp {
                s += q[k * d_out + row_o] * act[k];
            }
            sr_l_out[row_o * d_out + c] = s;
            sr_l_out[c * d_out + row_o] = s;
        }

        // Right-env boundary (coupled to uR.right): I_a (x) env_u.cl_right
        if env_u.has_right {
            act.fill(0.0);
            add_right_mat(1.0, &env_u.cl_right, da, de, &col, &mut act);
            for row_o in 0..=c {
                let mut s = 0.0_f64;
                for k in 0..dp {
                    s += q[k * d_out + row_o] * act[k];
                }
                cl_r_out[row_o * d_out + c] = s;
                cl_r_out[c * d_out + row_o] = s;
            }
            act.fill(0.0);
            add_right_mat(1.0, &env_u.sl_right, da, de, &col, &mut act);
            for row_o in 0..=c {
                let mut s = 0.0_f64;
                for k in 0..dp {
                    s += q[k * d_out + row_o] * act[k];
                }
                sl_r_out[row_o * d_out + c] = s;
                sl_r_out[c * d_out + row_o] = s;
            }
        }
    }

    EnvOps {
        dim: d_out,
        h: h_out,
        has_left: true,
        cr_left: cr_l_out,
        sr_left: sr_l_out,
        has_right: env_u.has_right,
        cl_right: cl_r_out,
        sl_right: sl_r_out,
    }
}

fn build_ttn_tree_rec(
    l_site: usize,
    r_site: usize,
    chi: usize,
    is_root: bool,
    j_coup: f64,
    h_field: f64,
    g_chiral: f64,
    nodes: &mut Vec<TtnNode>,
) -> usize {
    if r_site - l_site == 1 {
        let id = nodes.len();
        nodes.push(TtnNode {
            is_leaf: true,
            left: l_site,
            right: l_site,
            dim: 3,
            d_pair: 3,
            w: Vec::new(),
            ops: leaf_ops(h_field),
        });
        return id;
    }
    let mid = l_site + (r_site - l_site) / 2;
    let left_id = build_ttn_tree_rec(l_site, mid, chi, false, j_coup, h_field, g_chiral, nodes);
    let right_id = build_ttn_tree_rec(mid, r_site, chi, false, j_coup, h_field, g_chiral, nodes);
    let l_ops = nodes[left_id].ops.clone();
    let r_ops = nodes[right_id].ops.clone();
    let dl = l_ops.dim;
    let dr = r_ops.dim;
    let d_pair = dl * dr;

    if is_root {
        let id = nodes.len();
        nodes.push(TtnNode {
            is_leaf: false,
            left: left_id,
            right: right_id,
            dim: 1,
            d_pair,
            w: Vec::new(),
            ops: Ops {
                dim: 1,
                h: vec![0.0],
                cl: vec![0.0],
                sl: vec![0.0],
                cr: vec![0.0],
                sr: vec![0.0],
            },
        });
        return id;
    }

    let d_out = chi.min(d_pair);
    let mut w = vec![0.0_f64; d_pair * d_out];
    if d_out == d_pair {
        for i in 0..d_pair {
            w[i * d_out + i] = 1.0;
        }
    } else {
        // Dense H_pair + tiny boundary-pinning seed (ONLY for initial basis selection; exact H_pair is projected below)
        let mut h_mat = vec![0.0_f64; d_pair * d_pair];
        let mut unit = vec![0.0_f64; d_pair];
        let mut act = vec![0.0_f64; d_pair];
        let mut tmp = vec![0.0_f64; d_pair];
        for col in 0..d_pair {
            unit.fill(0.0);
            unit[col] = 1.0;
            apply_pair_h(&l_ops, &r_ops, j_coup, g_chiral, &unit, &mut act, &mut tmp);
            add_left_mat(0.05, &l_ops.cl, dl, dr, &unit, &mut act);
            add_right_mat(-0.05, &r_ops.cr, dl, dr, &unit, &mut act);
            for row in 0..d_pair {
                h_mat[row * d_pair + col] = act[row];
            }
        }
        // Symmetrize h_mat cleanly
        for r_i in 0..d_pair {
            for c_i in (r_i + 1)..d_pair {
                let avg = 0.5 * (h_mat[r_i * d_pair + c_i] + h_mat[c_i * d_pair + r_i]);
                h_mat[r_i * d_pair + c_i] = avg;
                h_mat[c_i * d_pair + r_i] = avg;
            }
        }
        let (_, vecs) = symmetric_eigen(&h_mat, d_pair);
        for r_idx in 0..d_pair {
            for c_idx in 0..d_out {
                w[r_idx * d_out + c_idx] = vecs[r_idx * d_pair + c_idx];
            }
        }
    }
    let proj = project_pair_ops(&l_ops, &r_ops, &w, d_out, j_coup, g_chiral);
    let id = nodes.len();
    nodes.push(TtnNode {
        is_leaf: false,
        left: left_id,
        right: right_id,
        dim: d_out,
        d_pair,
        w,
        ops: proj,
    });
    id
}

/// Optimize internal non-root node `u` given its environment `env_u` (`dim = de`) and incoming
/// center tensor `m_u` of shape `(da * db) x de` (normalized), recursively sweeping into non-leaf
/// children and returning the updated `(m_u_new, e_min)`.
fn sweep_internal_node(
    nodes: &mut [TtnNode],
    u: usize,
    env_u: &EnvOps,
    mut m_u: Vec<f64>,
    j_coup: f64,
    g_chiral: f64,
) -> (Vec<f64>, f64) {
    let left_id = nodes[u].left;
    let right_id = nodes[u].right;
    let da = nodes[left_id].dim;
    let db = nodes[right_id].dim;
    let de = env_u.dim;
    let total_dim = da * db * de;

    // 1. Optimize local tensor m_u (da * db * de) with tiny symmetry-unblocking seed
    let mut tmp_abe = vec![0.0_f64; total_dim];
    let mut e_best = {
        let l_ops = nodes[left_id].ops.clone();
        let r_ops = nodes[right_id].ops.clone();
        let mut seed = m_u.clone();
        for (i, s) in seed.iter_mut().enumerate() {
            *s += 1e-5 * (((i + 1) as f64) * 0.6180339887).sin();
        }
        let steps = 24usize.min(total_dim);
        let (evals, evecs) = lanczos_lowest(total_dim, steps, 1, &seed, |inp, out| {
            apply_node_env_h(&l_ops, &r_ops, env_u, j_coup, g_chiral, inp, out, &mut tmp_abe);
        });
        m_u = evecs[0].clone();
        evals[0]
    };
    let mut swept_child = false;

    // 2. Sweep into left child if it is an internal node with d_pair > dim (actually truncates)
    if !nodes[left_id].is_leaf && nodes[left_id].d_pair > nodes[left_id].dim && db * de >= da {
        swept_child = true;
        let mut x_mat = vec![0.0_f64; (db * de) * da];
        for a in 0..da {
            for b in 0..db {
                for e in 0..de {
                    x_mat[(b * de + e) * da + a] = m_u[(a * db + b) * de + e];
                }
            }
        }
        let (q_env, g_mat) = thin_qr(&x_mat, db * de, da);
        let r_ops = nodes[right_id].ops.clone();
        let env_left = project_env_for_left_child(&r_ops, env_u, &q_env, da, j_coup, g_chiral);

        // Warm-start M_left = W_left * G^T  (shape dp_left x da)
        let dp_l = nodes[left_id].d_pair;
        let w_l = &nodes[left_id].w;
        let mut m_left = vec![0.0_f64; dp_l * da];
        for cd in 0..dp_l {
            for k in 0..da {
                let mut s = 0.0_f64;
                for a in 0..da {
                    s += w_l[cd * da + a] * g_mat[k * da + a];
                }
                m_left[cd * da + k] = s;
            }
        }
        let (m_left_new, _) =
            sweep_internal_node(nodes, left_id, &env_left, m_left, j_coup, g_chiral);
        let (w_l_new, r_gauge) = thin_qr(&m_left_new, dp_l, da);
        let ll_ops = nodes[nodes[left_id].left].ops.clone();
        let lr_ops = nodes[nodes[left_id].right].ops.clone();
        nodes[left_id].ops = project_pair_ops(&ll_ops, &lr_ops, &w_l_new, da, j_coup, g_chiral);
        nodes[left_id].w = w_l_new;

        // Reconstruct m_u[a, b, e] = sum_k Q[b*de + e, k] * R[a, k]
        for a in 0..da {
            for b in 0..db {
                for e in 0..de {
                    let mut s = 0.0_f64;
                    let be = b * de + e;
                    for k in 0..da {
                        s += q_env[be * da + k] * r_gauge[a * da + k];
                    }
                    m_u[(a * db + b) * de + e] = s;
                }
            }
        }
    }

    // 3. Sweep into right child if it is an internal node with d_pair > dim
    if !nodes[right_id].is_leaf && nodes[right_id].d_pair > nodes[right_id].dim && da * de >= db {
        swept_child = true;
        let mut x_mat = vec![0.0_f64; (da * de) * db];
        for a in 0..da {
            for b in 0..db {
                for e in 0..de {
                    x_mat[(a * de + e) * db + b] = m_u[(a * db + b) * de + e];
                }
            }
        }
        let (q_env, g_mat) = thin_qr(&x_mat, da * de, db);
        let l_ops = nodes[left_id].ops.clone();
        let env_right = project_env_for_right_child(&l_ops, env_u, &q_env, db, j_coup, g_chiral);

        let dp_r = nodes[right_id].d_pair;
        let w_r = &nodes[right_id].w;
        let mut m_right = vec![0.0_f64; dp_r * db];
        for cd in 0..dp_r {
            for k in 0..db {
                let mut s = 0.0_f64;
                for b in 0..db {
                    s += w_r[cd * db + b] * g_mat[k * db + b];
                }
                m_right[cd * db + k] = s;
            }
        }
        let (m_right_new, _) =
            sweep_internal_node(nodes, right_id, &env_right, m_right, j_coup, g_chiral);
        let (w_r_new, r_gauge) = thin_qr(&m_right_new, dp_r, db);
        let rl_ops = nodes[nodes[right_id].left].ops.clone();
        let rr_ops = nodes[nodes[right_id].right].ops.clone();
        nodes[right_id].ops = project_pair_ops(&rl_ops, &rr_ops, &w_r_new, db, j_coup, g_chiral);
        nodes[right_id].w = w_r_new;

        for a in 0..da {
            for b in 0..db {
                for e in 0..de {
                    let mut s = 0.0_f64;
                    let ae = a * de + e;
                    for k in 0..db {
                        s += q_env[ae * db + k] * r_gauge[b * db + k];
                    }
                    m_u[(a * db + b) * de + e] = s;
                }
            }
        }
    }

    // 4. Re-optimize m_u only if a child was updated
    if swept_child {
        let l_ops = nodes[left_id].ops.clone();
        let r_ops = nodes[right_id].ops.clone();
        let steps = 24usize.min(total_dim);
        let (evals, evecs) = lanczos_lowest(total_dim, steps, 1, &m_u, |inp, out| {
            apply_node_env_h(&l_ops, &r_ops, env_u, j_coup, g_chiral, inp, out, &mut tmp_abe);
        });
        m_u = evecs[0].clone();
        e_best = evals[0];
    }

    (m_u, e_best)
}

/// Expand subtree `u` into dense `3^{n_u} x d_u` matrix of basis states in full Hilbert space.
/// Ordering matches `idx = sum_i s_i * 3^i` (site 0 is least-significant trit).
fn expand_subtree_basis(nodes: &[TtnNode], u: usize) -> (Vec<f64>, usize, usize) {
    if nodes[u].is_leaf {
        let id3 = vec![1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0];
        return (id3, 3, 3);
    }
    let (bl, phys_l, dl) = expand_subtree_basis(nodes, nodes[u].left);
    let (br, phys_r, dr) = expand_subtree_basis(nodes, nodes[u].right);
    let phys_tot = phys_l * phys_r;
    let d_out = nodes[u].dim;
    let w = &nodes[u].w;

    // Step 1: tmp[pl, b, k] = sum_a bl[pl, a] * w[a * dr + b, k]
    let mut tmp = vec![0.0_f64; phys_l * dr * d_out];
    for pl in 0..phys_l {
        for a in 0..dl {
            let v_la = bl[pl * dl + a];
            if v_la == 0.0 {
                continue;
            }
            for b in 0..dr {
                let w_off = (a * dr + b) * d_out;
                let t_off = (pl * dr + b) * d_out;
                for k in 0..d_out {
                    tmp[t_off + k] += v_la * w[w_off + k];
                }
            }
        }
    }

    // Step 2: out[pl + pr * phys_l, k] = sum_b tmp[pl, b, k] * br[pr, b]
    let mut out = vec![0.0_f64; phys_tot * d_out];
    for pr in 0..phys_r {
        for b in 0..dr {
            let v_rb = br[pr * dr + b];
            if v_rb == 0.0 {
                continue;
            }
            for pl in 0..phys_l {
                let t_off = (pl * dr + b) * d_out;
                let o_off = (pl + pr * phys_l) * d_out;
                for k in 0..d_out {
                    out[o_off + k] += v_rb * tmp[t_off + k];
                }
            }
        }
    }
    (out, phys_tot, d_out)
}

fn contract_ttn_state(nodes: &[TtnNode], root: usize, t_root: &[f64]) -> Vec<f64> {
    let left_id = nodes[root].left;
    let right_id = nodes[root].right;
    let (bl, phys_l, dl) = expand_subtree_basis(nodes, left_id);
    let (br, phys_r, dr) = expand_subtree_basis(nodes, right_id);
    // M[pl, b] = sum_a bl[pl, a] * t_root[a * dr + b]
    let mut m = vec![0.0_f64; phys_l * dr];
    for pl in 0..phys_l {
        for a in 0..dl {
            let v = bl[pl * dl + a];
            if v == 0.0 {
                continue;
            }
            for b in 0..dr {
                m[pl * dr + b] += v * t_root[a * dr + b];
            }
        }
    }
    // psi[pl + pr * phys_l] = sum_b m[pl, b] * br[pr, b]
    let mut psi = vec![0.0_f64; phys_l * phys_r];
    for pr in 0..phys_r {
        for b in 0..dr {
            let v = br[pr * dr + b];
            if v == 0.0 {
                continue;
            }
            for pl in 0..phys_l {
                psi[pl + pr * phys_l] += v * m[pl * dr + b];
            }
        }
    }
    psi
}

fn schmidt_entropy_of_root(t_root: &[f64], dl: usize, dr: usize) -> (f64, Vec<f64>) {
    // Singular values squared = eigenvalues of T_root * T_root^T (dl x dl)
    let mut rho = vec![0.0_f64; dl * dl];
    for i in 0..dl {
        for j in 0..dl {
            let mut s = 0.0_f64;
            for k in 0..dr {
                s += t_root[i * dr + k] * t_root[j * dr + k];
            }
            rho[i * dl + j] = s;
        }
    }
    let (evals, _) = symmetric_eigen(&rho, dl);
    let mut weights: Vec<f64> = evals.iter().rev().map(|&v| v.max(0.0)).collect();
    let sum_w: f64 = weights.iter().sum();
    if sum_w > 0.0 {
        for w in &mut weights {
            *w /= sum_w;
        }
    }
    let mut s_vn = 0.0_f64;
    for &p in &weights {
        if p > 1e-15 {
            s_vn -= p * p.ln();
        }
    }
    (s_vn, weights)
}

#[derive(Clone)]
struct ManyBodyTtnRun {
    n_sites: usize,
    hilbert_dim: usize,
    chi: usize,
    ttn_params: usize,
    compression_ratio: f64,
    e0_exact: f64,
    e1_exact: f64,
    gap_exact: f64,
    e0_ttn_tree: f64,
    e0_ttn_full_eval: f64,
    tree_vs_full_consistency: f64,
    e0_err: f64,
    variational_bound_holds: bool,
    energy_variance: f64,
    energy_std: f64,
    weinstein_lower_bound: f64,
    temple_lower_bound: f64,
    temple_gap_margin: f64,
    temple_bound_holds: bool,
    schmidt_entropy_central: f64,
    max_isometry_err: f64,
    state_norm_err: f64,
}

fn run_many_body_ttn_single(
    n_sites: usize,
    chi: usize,
    ed: &ExactEdResult,
    diag: &[f64],
    n_sweeps: usize,
    j_coup: f64,
    h_field: f64,
    g_chiral: f64,
) -> ManyBodyTtnRun {
    let dim = diag.len();
    let mut nodes: Vec<TtnNode> = Vec::new();
    let root = build_ttn_tree_rec(0, n_sites, chi, true, j_coup, h_field, g_chiral, &mut nodes);
    let left_id = nodes[root].left;
    let right_id = nodes[root].right;
    let dl = nodes[left_id].dim;
    let dr = nodes[right_id].dim;
    let d_root = dl * dr;

    // Initial root ground state
    let mut t_root = vec![0.0_f64; d_root];
    for (i, v) in t_root.iter_mut().enumerate() {
        *v = 1.0 + 0.13 * ((i + 1) as f64 * 0.71).cos();
    }
    let solve_root = |nodes_ref: &[TtnNode], init: &[f64]| -> (f64, Vec<f64>) {
        let l_ops = &nodes_ref[left_id].ops;
        let r_ops = &nodes_ref[right_id].ops;
        let mut tmp = vec![0.0_f64; d_root];
        let steps = 32usize.min(d_root);
        let (evals, evecs) = lanczos_lowest(d_root, steps, 1, init, |inp, out| {
            apply_pair_h(l_ops, r_ops, j_coup, g_chiral, inp, out, &mut tmp);
        });
        (evals[0], evecs[0].clone())
    };
    let (mut e_tree, vec0) = solve_root(&nodes, &t_root);
    t_root = vec0;

    // Variational canonical tree sweeps
    for _ in 0..n_sweeps {
        // Left branch (if it truncates)
        if !nodes[left_id].is_leaf && nodes[left_id].d_pair > nodes[left_id].dim {
            let r_ops = nodes[right_id].ops.clone();
            let env_left = EnvOps {
                dim: dr,
                h: r_ops.h.clone(),
                has_left: false,
                cr_left: Vec::new(),
                sr_left: Vec::new(),
                has_right: true,
                cl_right: r_ops.cl.clone(),
                sl_right: r_ops.sl.clone(),
            };
            let dp_l = nodes[left_id].d_pair;
            let mut m_left = vec![0.0_f64; dp_l * dr];
            for r_idx in 0..dp_l {
                for b in 0..dr {
                    let mut s = 0.0_f64;
                    for a in 0..dl {
                        s += nodes[left_id].w[r_idx * dl + a] * t_root[a * dr + b];
                    }
                    m_left[r_idx * dr + b] = s;
                }
            }
            let (m_left_new, _) =
                sweep_internal_node(&mut nodes, left_id, &env_left, m_left, j_coup, g_chiral);
            let (w_l_new, r_mat) = thin_qr(&m_left_new, dp_l, dl);
            let ll_ops = nodes[nodes[left_id].left].ops.clone();
            let lr_ops = nodes[nodes[left_id].right].ops.clone();
            nodes[left_id].ops = project_pair_ops(&ll_ops, &lr_ops, &w_l_new, dl, j_coup, g_chiral);
            nodes[left_id].w = w_l_new;
            // New t_root = r_mat (dl x dr, since dl == dr)
            t_root = r_mat;
        }

        // Right branch (if it truncates)
        if !nodes[right_id].is_leaf && nodes[right_id].d_pair > nodes[right_id].dim {
            let l_ops = nodes[left_id].ops.clone();
            let env_right = EnvOps {
                dim: dl,
                h: l_ops.h.clone(),
                has_left: true,
                cr_left: l_ops.cr.clone(),
                sr_left: l_ops.sr.clone(),
                has_right: false,
                cl_right: Vec::new(),
                sl_right: Vec::new(),
            };
            let dp_r = nodes[right_id].d_pair;
            // M_right[cd, a] = sum_b W_right[cd, b] * t_root[a, b]
            let mut m_right = vec![0.0_f64; dp_r * dl];
            for r_idx in 0..dp_r {
                for a in 0..dl {
                    let mut s = 0.0_f64;
                    for b in 0..dr {
                        s += nodes[right_id].w[r_idx * dr + b] * t_root[a * dr + b];
                    }
                    m_right[r_idx * dl + a] = s;
                }
            }
            let (m_right_new, _) =
                sweep_internal_node(&mut nodes, right_id, &env_right, m_right, j_coup, g_chiral);
            let (w_r_new, r_mat) = thin_qr(&m_right_new, dp_r, dr);
            let rl_ops = nodes[nodes[right_id].left].ops.clone();
            let rr_ops = nodes[nodes[right_id].right].ops.clone();
            nodes[right_id].ops =
                project_pair_ops(&rl_ops, &rr_ops, &w_r_new, dr, j_coup, g_chiral);
            nodes[right_id].w = w_r_new;
            // M_right_new = W_r_new * r_mat -> t_root[a, b] = r_mat[b, a]
            t_root = vec![0.0_f64; dl * dr];
            for a in 0..dl {
                for b in 0..dr {
                    t_root[a * dr + b] = r_mat[b * dl + a];
                }
            }
        }

        let (e_rt, vec_rt) = solve_root(&nodes, &t_root);
        e_tree = e_rt;
        t_root = vec_rt;
    }

    // Check isometry errors across all internal non-root nodes and count TTN parameters
    let mut max_iso = 0.0_f64;
    let mut ttn_params = d_root;
    for (idx, nd) in nodes.iter().enumerate() {
        if !nd.is_leaf && idx != root {
            ttn_params += nd.d_pair * nd.dim;
            let err = isometry_err_frobenius(&nd.w, nd.d_pair, nd.dim);
            if err > max_iso {
                max_iso = err;
            }
        }
    }

    // Contract exact 3^N wavefunction |psi_TTN> and evaluate live H |psi_TTN>
    let psi = contract_ttn_state(&nodes, root, &t_root);
    let psi_norm = norm2(&psi);
    let state_norm_err = (psi_norm - 1.0).abs();

    let mut h_psi = vec![0.0_f64; dim];
    apply_z3_clock_full(n_sites, h_field, diag, &psi, &mut h_psi);
    let e0_full_eval = dot(&psi, &h_psi) / (psi_norm * psi_norm);
    let tree_vs_full_consistency = (e_tree - e0_full_eval).abs();

    let mut var_sq = 0.0_f64;
    for i in 0..dim {
        let r_i = h_psi[i] - e0_full_eval * psi[i];
        var_sq += r_i * r_i;
    }
    let energy_variance = var_sq / (psi_norm * psi_norm);
    let energy_std = energy_variance.sqrt();

    // Certified lower bound on E_1 from full 3^N ED residual
    let e1_lower = ed.e1 - (ed.res1 + 1e-11);
    let temple_gap_margin = e1_lower - e0_full_eval;
    let weinstein_lower_bound = e0_full_eval - energy_std;
    let temple_lower_bound = if temple_gap_margin > 1e-12 {
        e0_full_eval - energy_variance / temple_gap_margin
    } else {
        weinstein_lower_bound
    };

    let e0_err = e0_full_eval - ed.e0;
    let variational_bound_holds = e0_err >= -1e-11;
    let temple_bound_holds =
        temple_gap_margin > 1e-12 && temple_lower_bound <= ed.e0 + 1e-11 && ed.e0 <= e0_full_eval + 1e-11;

    let (s_vn, _) = schmidt_entropy_of_root(&t_root, dl, dr);

    ManyBodyTtnRun {
        n_sites,
        hilbert_dim: dim,
        chi,
        ttn_params,
        compression_ratio: (dim as f64) / (ttn_params as f64),
        e0_exact: ed.e0,
        e1_exact: ed.e1,
        gap_exact: ed.gap,
        e0_ttn_tree: e_tree,
        e0_ttn_full_eval: e0_full_eval,
        tree_vs_full_consistency,
        e0_err: e0_err.abs(),
        variational_bound_holds,
        energy_variance,
        energy_std,
        weinstein_lower_bound,
        temple_lower_bound,
        temple_gap_margin,
        temple_bound_holds,
        schmidt_entropy_central: s_vn,
        max_isometry_err: max_iso,
        state_norm_err,
    }
}

struct ManyBodySizeSuite {
    n_sites: usize,
    hilbert_dim: usize,
    e0_exact: f64,
    e1_exact: f64,
    gap_exact: f64,
    ed_res0: f64,
    ed_res1: f64,
    product_chi1_control: ManyBodyTtnRun,
    runs: Vec<ManyBodyTtnRun>,
    monotonic_convergence: bool,
    all_variational_bounds_hold: bool,
    all_temple_bounds_hold: bool,
}

struct Part1ManyBodyTtnResult {
    hilbert_space_structure: String,
    many_body_3_pow_n_tensor_product: bool,
    j_clock: f64,
    h_transverse: f64,
    g_chiral: f64,
    suites: Vec<ManyBodySizeSuite>,
    max_isometry_err_all: f64,
    max_tree_vs_full_consistency: f64,
    n10_chi18_err: f64,
    n10_chi18_temple_width: f64,
    n10_chi18_schmidt_entropy: f64,
    n10_chi1_schmidt_entropy: f64,
    n10_chi12_compression_ratio: f64,
    all_suites_verified: bool,
}

fn run_part1_many_body_ttn(smoke: bool) -> Part1ManyBodyTtnResult {
    let configs: Vec<(usize, Vec<usize>, usize)> = if smoke {
        vec![
            (4, vec![3, 6, 9], 2),
            (6, vec![3, 6, 9, 12], 2),
            (8, vec![3, 6, 9, 12], 2),
            (10, vec![3, 6, 9, 12], 2),
        ]
    } else {
        vec![
            (4, vec![3, 6, 9], 3),
            (6, vec![3, 6, 9, 12, 18], 3),
            (8, vec![3, 6, 9, 12, 18], 3),
            (10, vec![3, 6, 9, 12, 18], 3),
        ]
    };

    let mut suites = Vec::new();
    let mut max_iso_all = 0.0_f64;
    let mut max_cons_all = 0.0_f64;
    let mut all_ok = true;

    for (n_sites, chis, sweeps) in configs {
        let diag = build_z3_clock_diag(n_sites, J_CLOCK, G_CHIRAL);
        let ed = solve_full_3pow_n_ed(n_sites, H_TRANSVERSE, &diag);
        let prod = run_many_body_ttn_single(n_sites, 1, &ed, &diag, 2, J_CLOCK, H_TRANSVERSE, G_CHIRAL);
        max_iso_all = max_iso_all.max(prod.max_isometry_err);
        max_cons_all = max_cons_all.max(prod.tree_vs_full_consistency);

        let mut runs = Vec::new();
        for chi in chis {
            let r = run_many_body_ttn_single(n_sites, chi, &ed, &diag, sweeps, J_CLOCK, H_TRANSVERSE, G_CHIRAL);
            max_iso_all = max_iso_all.max(r.max_isometry_err);
            max_cons_all = max_cons_all.max(r.tree_vs_full_consistency);
            runs.push(r);
        }

        let mut mono = true;
        for i in 1..runs.len() {
            if runs[i].e0_ttn_full_eval > runs[i - 1].e0_ttn_full_eval + 1e-11 {
                mono = false;
            }
        }
        let all_var = prod.variational_bound_holds && runs.iter().all(|r| r.variational_bound_holds);
        let all_tmp = runs.iter().all(|r| r.temple_bound_holds);
        if !mono || !all_var || !all_tmp {
            all_ok = false;
        }
        suites.push(ManyBodySizeSuite {
            n_sites,
            hilbert_dim: pow3(n_sites),
            e0_exact: ed.e0,
            e1_exact: ed.e1,
            gap_exact: ed.gap,
            ed_res0: ed.res0,
            ed_res1: ed.res1,
            product_chi1_control: prod,
            runs,
            monotonic_convergence: mono,
            all_variational_bounds_hold: all_var,
            all_temple_bounds_hold: all_tmp,
        });
    }

    let n10 = suites.last().expect("n=10 suite");
    let n10_best = n10.runs.last().expect("n=10 best chi");
    let n10_chi12 = n10
        .runs
        .iter()
        .find(|r| r.chi == 12)
        .expect("n=10 chi=12");

    Part1ManyBodyTtnResult {
        hilbert_space_structure:
            "many_body_tensor_product_3_pow_n_binary_tree_d_pair_eq_d_l_times_d_r".to_string(),
        many_body_3_pow_n_tensor_product: true,
        j_clock: J_CLOCK,
        h_transverse: H_TRANSVERSE,
        g_chiral: G_CHIRAL,
        n10_chi18_err: n10_best.e0_err,
        n10_chi18_temple_width: n10_best.e0_ttn_full_eval - n10_best.temple_lower_bound,
        n10_chi18_schmidt_entropy: n10_best.schmidt_entropy_central,
        n10_chi1_schmidt_entropy: n10.product_chi1_control.schmidt_entropy_central,
        n10_chi12_compression_ratio: n10_chi12.compression_ratio,
        suites,
        max_isometry_err_all: max_iso_all,
        max_tree_vs_full_consistency: max_cons_all,
        all_suites_verified: all_ok,
    }
}

// =================================================================================================
// PART 2: FULL 3D D_4 TWO-ELECTRON HARTREE-FOCK & FULL CI (H, He^+, He, H_2^+, H_2)
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq)]
enum StencilKind {
    D4Projected,
    CubicZ3,
}

fn laplacian_symbol(kind: StencilKind, kx: f64, ky: f64, kz: f64) -> f64 {
    let cx = kx.cos();
    let cy = ky.cos();
    let cz = kz.cos();
    match kind {
        StencilKind::CubicZ3 => 2.0 * (3.0 - cx - cy - cz),
        StencilKind::D4Projected => {
            let axial = (2.0 / 3.0) * (3.0 - cx - cy - cz);
            let diag = (1.0 / 3.0) * (6.0 - 2.0 * (cx * cy + cy * cz + cz * cx));
            axial + diag
        }
    }
}

fn stencil_neighbors(kind: StencilKind) -> Vec<(isize, isize, isize, f64)> {
    let mut nbrs = Vec::new();
    match kind {
        StencilKind::CubicZ3 => {
            for s in [-1isize, 1] {
                nbrs.push((s, 0, 0, 1.0));
                nbrs.push((0, s, 0, 1.0));
                nbrs.push((0, 0, s, 1.0));
            }
        }
        StencilKind::D4Projected => {
            for s in [-1isize, 1] {
                nbrs.push((s, 0, 0, 1.0 / 3.0));
                nbrs.push((0, s, 0, 1.0 / 3.0));
                nbrs.push((0, 0, s, 1.0 / 3.0));
            }
            for sx in [-1isize, 1] {
                for sy in [-1isize, 1] {
                    nbrs.push((sx, sy, 0, 1.0 / 6.0));
                    nbrs.push((sx, 0, sy, 1.0 / 6.0));
                    nbrs.push((0, sx, sy, 1.0 / 6.0));
                }
            }
        }
    }
    nbrs
}

struct LatticeCoulombKernel {
    l: usize,
    v_real: Vec<f64>,   // V(r) = G(r) - G(L/2, L/2, L/2) >= 0
    v_hat: Vec<f64>,    // DFT(V)[k] > 0 for all k
    gauss_residual: f64,
    pot_rel_anisotropy_r3: f64,
}

fn build_3d_gauss_coulomb_kernel(l: usize, kind: StencilKind) -> LatticeCoulombKernel {
    let n3 = l * l * l;
    let inv_n3 = 1.0 / (n3 as f64);
    let two_pi_l = 2.0 * PI / (l as f64);

    let mut cos_tab = vec![0.0_f64; l * l];
    for a in 0..l {
        for b in 0..l {
            cos_tab[a * l + b] = (two_pi_l * (a * b) as f64).cos();
        }
    }

    let mut g_hat = vec![0.0_f64; n3];
    for kx in 0..l {
        let px = two_pi_l * kx as f64;
        for ky in 0..l {
            let py = two_pi_l * ky as f64;
            for kz in 0..l {
                if kx == 0 && ky == 0 && kz == 0 {
                    continue;
                }
                let pz = two_pi_l * kz as f64;
                let lam = laplacian_symbol(kind, px, py, pz);
                g_hat[(kx * l + ky) * l + kz] = inv_n3 / lam;
            }
        }
    }

    // Separable 3D cosine transform (G is real and even in x, y, z)
    let mut t1 = vec![0.0_f64; n3];
    for x in 0..l {
        for ky in 0..l {
            for kz in 0..l {
                let mut s = 0.0_f64;
                for kx in 0..l {
                    s += g_hat[(kx * l + ky) * l + kz] * cos_tab[x * l + kx];
                }
                t1[(x * l + ky) * l + kz] = s;
            }
        }
    }
    let mut t2 = vec![0.0_f64; n3];
    for x in 0..l {
        for y in 0..l {
            for kz in 0..l {
                let mut s = 0.0_f64;
                for ky in 0..l {
                    s += t1[(x * l + ky) * l + kz] * cos_tab[y * l + ky];
                }
                t2[(x * l + y) * l + kz] = s;
            }
        }
    }
    let mut g_real = vec![0.0_f64; n3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let mut s = 0.0_f64;
                for kz in 0..l {
                    s += t2[(x * l + y) * l + kz] * cos_tab[z * l + kz];
                }
                g_real[(x * l + y) * l + z] = s;
            }
        }
    }

    let half = l / 2;
    let g_far = g_real[(half * l + half) * l + half];
    let mut v_real = vec![0.0_f64; n3];
    for i in 0..n3 {
        v_real[i] = g_real[i] - g_far;
    }

    // DFT(V)[k] = 1/lam(k) for k != 0, and -n3 * g_far for k = 0
    let mut v_hat = vec![0.0_f64; n3];
    v_hat[0] = -(n3 as f64) * g_far;
    for kx in 0..l {
        let px = two_pi_l * kx as f64;
        for ky in 0..l {
            let py = two_pi_l * ky as f64;
            for kz in 0..l {
                if kx == 0 && ky == 0 && kz == 0 {
                    continue;
                }
                let pz = two_pi_l * kz as f64;
                v_hat[(kx * l + ky) * l + kz] = 1.0 / laplacian_symbol(kind, px, py, pz);
            }
        }
    }

    // Verify discrete Gauss law (-Delta V)(r) = delta_{r,0} - 1/L^3
    let nbrs = stencil_neighbors(kind);
    let w_sum: f64 = nbrs.iter().map(|n| n.3).sum();
    let mut max_res = 0.0_f64;
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = (x * l + y) * l + z;
                let mut lap = w_sum * v_real[idx];
                for &(dx, dy, dz, w) in &nbrs {
                    let nx = (x as isize + dx).rem_euclid(l as isize) as usize;
                    let ny = (y as isize + dy).rem_euclid(l as isize) as usize;
                    let nz = (z as isize + dz).rem_euclid(l as isize) as usize;
                    lap -= w * v_real[(nx * l + ny) * l + nz];
                }
                let rhs = if x == 0 && y == 0 && z == 0 {
                    1.0 - inv_n3
                } else {
                    -inv_n3
                };
                max_res = max_res.max((lap - rhs).abs());
            }
        }
    }

    let pot_rel_anisotropy_r3 = if l >= 8 {
        let va = v_real[(3 * l) * l];
        let vb = v_real[(2 * l + 2) * l + 1];
        (va - vb).abs() / (0.5 * (va + vb)).max(1e-12)
    } else {
        0.0
    };

    LatticeCoulombKernel {
        l,
        v_real,
        v_hat,
        gauss_residual: max_res,
        pot_rel_anisotropy_r3,
    }
}

fn apply_3d_one_body(
    l: usize,
    kind: StencilKind,
    v_ext: &[f64],
    psi: &[f64],
    out: &mut [f64],
) {
    let ll = l * l;
    match kind {
        StencilKind::CubicZ3 => {
            for x in 0..l {
                let xm = (if x == 0 { l - 1 } else { x - 1 }) * ll;
                let x0 = x * ll;
                let xp = (if x + 1 == l { 0 } else { x + 1 }) * ll;
                for y in 0..l {
                    let ym = (if y == 0 { l - 1 } else { y - 1 }) * l;
                    let y0 = y * l;
                    let yp = (if y + 1 == l { 0 } else { y + 1 }) * l;
                    let base = x0 + y0;
                    for z in 0..l {
                        let zm = if z == 0 { l - 1 } else { z - 1 };
                        let zp = if z + 1 == l { 0 } else { z + 1 };
                        let idx = base + z;
                        let sum6 = psi[xm + y0 + z]
                            + psi[xp + y0 + z]
                            + psi[x0 + ym + z]
                            + psi[x0 + yp + z]
                            + psi[base + zm]
                            + psi[base + zp];
                        out[idx] = (3.0 + v_ext[idx]) * psi[idx] - 0.5 * sum6;
                    }
                }
            }
        }
        StencilKind::D4Projected => {
            let inv6 = 1.0 / 6.0;
            let inv12 = 1.0 / 12.0;
            for x in 0..l {
                let xm = (if x == 0 { l - 1 } else { x - 1 }) * ll;
                let x0 = x * ll;
                let xp = (if x + 1 == l { 0 } else { x + 1 }) * ll;
                for y in 0..l {
                    let ym = (if y == 0 { l - 1 } else { y - 1 }) * l;
                    let y0 = y * l;
                    let yp = (if y + 1 == l { 0 } else { y + 1 }) * l;
                    let base = x0 + y0;
                    for z in 0..l {
                        let zm = if z == 0 { l - 1 } else { z - 1 };
                        let zp = if z + 1 == l { 0 } else { z + 1 };
                        let idx = base + z;
                        let sum_axial = psi[xm + y0 + z]
                            + psi[xp + y0 + z]
                            + psi[x0 + ym + z]
                            + psi[x0 + yp + z]
                            + psi[base + zm]
                            + psi[base + zp];
                        let sum_diag = psi[xm + ym + z]
                            + psi[xm + yp + z]
                            + psi[xp + ym + z]
                            + psi[xp + yp + z]
                            + psi[xm + y0 + zm]
                            + psi[xm + y0 + zp]
                            + psi[xp + y0 + zm]
                            + psi[xp + y0 + zp]
                            + psi[x0 + ym + zm]
                            + psi[x0 + ym + zp]
                            + psi[x0 + yp + zm]
                            + psi[x0 + yp + zp];
                        out[idx] = (2.0 + v_ext[idx]) * psi[idx] - inv6 * sum_axial - inv12 * sum_diag;
                    }
                }
            }
        }
    }
}

/// Deterministic LCAO-seeded Block-Lanczos solver for lowest `m_orb` 3D orbitals, returning
/// `(evals, evecs, max_core_residual, max_all_orbital_residual)` explicitly without masking.
fn solve_3d_one_body_block_lanczos(
    l: usize,
    kind: StencilKind,
    v_ext: &[f64],
    m_orb: usize,
    nuclei: &[(usize, usize, usize, f64)],
) -> (Vec<f64>, Vec<Vec<f64>>, f64, f64) {
    let n3 = l * l * l;
    let block_size = (m_orb + 2).min(n3);
    let max_k = 56usize.max(block_size * 6).min(n3);

    // Build deterministic LCAO initial block centered directly on the nuclei
    let mut seeds: Vec<Vec<f64>> = vec![vec![0.0_f64; n3]; block_size];
    let lf = l as f64;
    let wrap_d = |a: usize, b: usize| -> f64 {
        let mut d = a as f64 - b as f64;
        if d > 0.5 * lf {
            d -= lf;
        } else if d < -0.5 * lf {
            d += lf;
        }
        d
    };
    let n_nuc = nuclei.len();
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = (x * l + y) * l + z;
                let (nx0, ny0, nz0, _) = nuclei[0];
                let dx0 = wrap_d(x, nx0);
                let dy0 = wrap_d(y, ny0);
                let dz0 = wrap_d(z, nz0);
                let r2_0 = dx0 * dx0 + dy0 * dy0 + dz0 * dz0;
                let g1_0 = (-0.85 * r2_0).exp();
                let g2_0 = (-0.28 * r2_0).exp();

                let vals = if n_nuc == 1 {
                    [
                        g1_0,
                        (1.0 - 0.38 * r2_0) * g2_0,
                        dx0 * g2_0,
                        dy0 * g2_0,
                        dz0 * g2_0,
                        (1.0 - 0.18 * r2_0) * (-0.12 * r2_0).exp(),
                        dx0 * dy0 * g2_0,
                        dx0 * dz0 * g2_0,
                        dy0 * dz0 * g2_0,
                        (dx0 * dx0 - dy0 * dy0) * g2_0,
                    ]
                } else {
                    let (nx1, ny1, nz1, _) = nuclei[1];
                    let dx1 = wrap_d(x, nx1);
                    let dy1 = wrap_d(y, ny1);
                    let dz1 = wrap_d(z, nz1);
                    let r2_1 = dx1 * dx1 + dy1 * dy1 + dz1 * dz1;
                    let g1_1 = (-0.85 * r2_1).exp();
                    let g2_1 = (-0.28 * r2_1).exp();
                    let s2_0 = (1.0 - 0.38 * r2_0) * g2_0;
                    let s2_1 = (1.0 - 0.38 * r2_1) * g2_1;
                    [
                        g1_0 + g1_1,
                        g1_0 - g1_1,
                        s2_0 + s2_1,
                        s2_0 - s2_1,
                        dy0 * g2_0 + dy1 * g2_1,
                        dz0 * g2_0 + dz1 * g2_1,
                        dx0 * g2_0 - dx1 * g2_1,
                        dx0 * g2_0 + dx1 * g2_1,
                        dy0 * g2_0 - dy1 * g2_1,
                        dz0 * g2_0 - dz1 * g2_1,
                    ]
                };
                for b in 0..block_size {
                    let base = vals[b % vals.len()];
                    let asym = 1e-4 * (((idx + 1) * (b + 3)) as f64 * 0.37).sin();
                    seeds[b][idx] = base + asym;
                }
            }
        }
    }

    // Orthonormalize initial block (DGKS selective reorthogonalization)
    let orthonormalize_block = |vecs: &mut Vec<Vec<f64>>, prev: &[Vec<f64>]| {
        let mut kept: Vec<Vec<f64>> = Vec::with_capacity(vecs.len());
        for mut v in vecs.drain(..) {
            let n_before = norm2(&v);
            for p in prev {
                let c = dot(p, &v);
                for i in 0..v.len() {
                    v[i] -= c * p[i];
                }
            }
            for p in &kept {
                let c = dot(p, &v);
                for i in 0..v.len() {
                    v[i] -= c * p[i];
                }
            }
            if norm2(&v) < 0.7 * n_before {
                for p in prev {
                    let c = dot(p, &v);
                    for i in 0..v.len() {
                        v[i] -= c * p[i];
                    }
                }
                for p in &kept {
                    let c = dot(p, &v);
                    for i in 0..v.len() {
                        v[i] -= c * p[i];
                    }
                }
            }
            let nrm = norm2(&v);
            if nrm > 1e-12 {
                let inv = 1.0 / nrm;
                for x in &mut v {
                    *x *= inv;
                }
                kept.push(v);
            }
        }
        *vecs = kept;
    };

    let mut cur_block = seeds;
    orthonormalize_block(&mut cur_block, &[]);

    let mut evals_out = vec![0.0_f64; m_orb];
    let mut evecs_out = vec![vec![0.0_f64; n3]; m_orb];
    let mut max_core_res = 1.0_f64;
    let mut max_all_res = 1.0_f64;
    let mut locked_vecs: Vec<Vec<f64>> = Vec::new();
    let mut locked_hvecs: Vec<Vec<f64>> = Vec::new();

    // Thick-restart cycles with exact Ritz locking & adaptive Krylov depth (fixed max_k budget)
    for _cycle in 0..18 {
        let active_count = cur_block.len().max(1);
        let n_blocks = ((max_k.saturating_sub(locked_vecs.len())) / active_count).clamp(6, 18);
        let mut basis: Vec<Vec<f64>> = Vec::with_capacity(max_k);
        let mut h_basis: Vec<Vec<f64>> = Vec::with_capacity(max_k);
        for v in &locked_vecs {
            basis.push(v.clone());
        }
        for hv in &locked_hvecs {
            h_basis.push(hv.clone());
        }
        let mut block_start = basis.len();
        for v in &cur_block {
            basis.push(v.clone());
        }
        for step in 0..n_blocks {
            let block_end = basis.len();
            let mut next_block: Vec<Vec<f64>> = Vec::with_capacity(block_end - block_start);
            for idx_b in block_start..block_end {
                let mut hv = vec![0.0_f64; n3];
                apply_3d_one_body(l, kind, v_ext, &basis[idx_b], &mut hv);
                if step + 1 < n_blocks {
                    next_block.push(hv.clone());
                }
                h_basis.push(hv);
            }
            if step + 1 < n_blocks {
                orthonormalize_block(&mut next_block, &basis);
                if next_block.is_empty() {
                    break;
                }
                block_start = basis.len();
                for v in next_block {
                    if basis.len() < max_k {
                        basis.push(v);
                    }
                }
                if basis.len() == block_start {
                    break;
                }
            }
        }

        let k = basis.len();
        let mut h_proj = vec![0.0_f64; k * k];
        for i in 0..k {
            for j in i..k {
                let val = dot(&basis[i], &h_basis[j]);
                h_proj[i * k + j] = val;
                h_proj[j * k + i] = val;
            }
        }
        let (vals, vecs) = symmetric_eigen(&h_proj, k);

        let keep_block = block_size.min(k);
        let mut restart_vecs: Vec<Vec<f64>> = Vec::with_capacity(keep_block);
        let mut restart_hvecs: Vec<Vec<f64>> = Vec::with_capacity(keep_block);
        let mut restart_res: Vec<f64> = Vec::with_capacity(keep_block);
        let mut cycle_all_res = 0.0_f64;
        let mut cycle_core_res = 0.0_f64;
        for m in 0..keep_block {
            let mut phi = vec![0.0_f64; n3];
            let mut h_phi = vec![0.0_f64; n3];
            for j in 0..k {
                let c = vecs[j * k + m];
                let bj = &basis[j];
                let hbj = &h_basis[j];
                for i in 0..n3 {
                    phi[i] += c * bj[i];
                    h_phi[i] += c * hbj[i];
                }
            }
            let pn = norm2(&phi);
            let inv = 1.0 / pn;
            let mut res_sq = 0.0_f64;
            for i in 0..n3 {
                phi[i] *= inv;
                h_phi[i] *= inv;
                if m < m_orb {
                    let r_i = h_phi[i] - vals[m] * phi[i];
                    res_sq += r_i * r_i;
                }
            }
            let r_m = res_sq.sqrt();
            if m < m_orb {
                evals_out[m] = vals[m];
                cycle_all_res = cycle_all_res.max(r_m);
                if vals[m] < -0.3 {
                    cycle_core_res = cycle_core_res.max(r_m);
                }
                evecs_out[m] = phi.clone();
            }
            restart_vecs.push(phi);
            restart_hvecs.push(h_phi);
            restart_res.push(r_m);
        }
        max_core_res = cycle_core_res;
        max_all_res = cycle_all_res;
        if cycle_all_res < 1e-12 {
            break;
        }
        // Lock leading converged orbitals (< 1e-12) so Krylov expansion focuses only on active orbitals
        let mut n_lock = 0usize;
        while n_lock < m_orb && n_lock + 2 <= keep_block && restart_res[n_lock] < 1e-12 {
            n_lock += 1;
        }
        locked_vecs = restart_vecs[..n_lock].to_vec();
        locked_hvecs = restart_hvecs[..n_lock].to_vec();
        cur_block = restart_vecs[n_lock..].to_vec();
        orthonormalize_block(&mut cur_block, &locked_vecs);
        if cur_block.is_empty() {
            break;
        }
    }

    (evals_out, evecs_out, max_core_res, max_all_res)
}

/// Fast separable 3D complex DFT of a real 3D field `f` of shape `L x L x L`.
fn dft_3d_real(l: usize, f: &[f64], cos_tab: &[f64], sin_tab: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let n3 = l * l * l;
    // Transform along z: real -> complex
    let mut r1 = vec![0.0_f64; n3];
    let mut i1 = vec![0.0_f64; n3];
    for x in 0..l {
        for y in 0..l {
            let xy = (x * l + y) * l;
            for kz in 0..l {
                let mut sr = 0.0_f64;
                let mut si = 0.0_f64;
                for z in 0..l {
                    let v = f[xy + z];
                    let cs = cos_tab[kz * l + z];
                    let sn = sin_tab[kz * l + z];
                    sr += v * cs;
                    si -= v * sn;
                }
                r1[xy + kz] = sr;
                i1[xy + kz] = si;
            }
        }
    }
    // Transform along y
    let mut r2 = vec![0.0_f64; n3];
    let mut i2 = vec![0.0_f64; n3];
    for x in 0..l {
        for ky in 0..l {
            for kz in 0..l {
                let mut sr = 0.0_f64;
                let mut si = 0.0_f64;
                for y in 0..l {
                    let idx = (x * l + y) * l + kz;
                    let vr = r1[idx];
                    let vi = i1[idx];
                    let cs = cos_tab[ky * l + y];
                    let sn = sin_tab[ky * l + y];
                    sr += vr * cs + vi * sn;
                    si += vi * cs - vr * sn;
                }
                let out_idx = (x * l + ky) * l + kz;
                r2[out_idx] = sr;
                i2[out_idx] = si;
            }
        }
    }
    // Transform along x
    let mut r3 = vec![0.0_f64; n3];
    let mut i3 = vec![0.0_f64; n3];
    for kx in 0..l {
        for ky in 0..l {
            for kz in 0..l {
                let mut sr = 0.0_f64;
                let mut si = 0.0_f64;
                for x in 0..l {
                    let idx = (x * l + ky) * l + kz;
                    let vr = r2[idx];
                    let vi = i2[idx];
                    let cs = cos_tab[kx * l + x];
                    let sn = sin_tab[kx * l + x];
                    sr += vr * cs + vi * sn;
                    si += vi * cs - vr * sn;
                }
                let out_idx = (kx * l + ky) * l + kz;
                r3[out_idx] = sr;
                i3[out_idx] = si;
            }
        }
    }
    (r3, i3)
}

/// Exact 4-index 3D two-electron Coulomb integrals `(pq|rs) = g_coul sum_{x,y} phi_p(x) phi_q(x) V(x-y) phi_r(y) phi_s(y)`
/// computed via 3D DFT convolution (`O(M^2 L^4)`).
fn compute_3d_eri_tensor(
    l: usize,
    kernel: &LatticeCoulombKernel,
    g_coul: f64,
    orbitals: &[Vec<f64>],
) -> Vec<f64> {
    let m = orbitals.len();
    let n3 = l * l * l;
    let two_pi_l = 2.0 * PI / (l as f64);
    let mut cos_tab = vec![0.0_f64; l * l];
    let mut sin_tab = vec![0.0_f64; l * l];
    for a in 0..l {
        for b in 0..l {
            let ang = two_pi_l * (a * b) as f64;
            cos_tab[a * l + b] = ang.cos();
            sin_tab[a * l + b] = ang.sin();
        }
    }

    let mut pairs: Vec<(usize, usize)> = Vec::new();
    for p in 0..m {
        for q in p..m {
            pairs.push((p, q));
        }
    }
    let n_pairs = pairs.len();
    let mut rho_r: Vec<Vec<f64>> = Vec::with_capacity(n_pairs);
    let mut rho_i: Vec<Vec<f64>> = Vec::with_capacity(n_pairs);
    let mut prod = vec![0.0_f64; n3];
    for &(p, q) in &pairs {
        let op = &orbitals[p];
        let oq = &orbitals[q];
        for idx in 0..n3 {
            prod[idx] = op[idx] * oq[idx];
        }
        let (fr, fi) = dft_3d_real(l, &prod, &cos_tab, &sin_tab);
        rho_r.push(fr);
        rho_i.push(fi);
    }

    let scale = g_coul / (n3 as f64);
    let mut eri = vec![0.0_f64; m * m * m * m];
    let set_eri = |eri: &mut [f64], p: usize, q: usize, r: usize, s: usize, val: f64| {
        eri[((p * m + q) * m + r) * m + s] = val;
    };
    for a in 0..n_pairs {
        let (p, q) = pairs[a];
        let ra = &rho_r[a];
        let ia = &rho_i[a];
        for b in a..n_pairs {
            let (r, s) = pairs[b];
            let rb = &rho_r[b];
            let ib = &rho_i[b];
            let mut sum = 0.0_f64;
            for k in 0..n3 {
                sum += kernel.v_hat[k] * (ra[k] * rb[k] + ia[k] * ib[k]);
            }
            let val = scale * sum;
            for &(p1, q1) in &[(p, q), (q, p)] {
                for &(r1, s1) in &[(r, s), (s, r)] {
                    set_eri(&mut eri, p1, q1, r1, s1, val);
                    set_eri(&mut eri, r1, s1, p1, q1, val);
                }
            }
        }
    }
    eri
}

struct TwoElectron3DSolution {
    e_rhf: f64,
    e_rhf_bare: f64,
    rhf_commutator_err: f64,
    rhf_variational_holds: bool,
    e_fci_singlet_0: f64,
    e_fci_singlet_1: f64,
    e_fci_triplet_0: f64,
    e_corr: f64,
    j_00: f64,
    j_01: f64,
    k_01: f64,
    singlet_double_occ: f64,
    triplet_double_occ: f64,
    dim_singlet: usize,
    dim_triplet: usize,
}

fn solve_3d_two_electron_rhf_and_fci(
    eps: &[f64],
    orbitals: &[Vec<f64>],
    eri: &[f64],
    v_nn: f64,
    include_ee: bool,
) -> TwoElectron3DSolution {
    let m = eps.len();
    let get_eri = |p: usize, q: usize, r: usize, s: usize| -> f64 {
        if !include_ee {
            0.0
        } else {
            eri[((p * m + q) * m + r) * m + s]
        }
    };

    let eval_rhf_energy = |c: &[f64]| -> f64 {
        let mut e1 = 0.0_f64;
        for p in 0..m {
            e1 += c[p] * c[p] * eps[p];
        }
        let mut e2 = 0.0_f64;
        for p in 0..m {
            for q in 0..m {
                for r in 0..m {
                    for s in 0..m {
                        e2 += c[p] * c[q] * c[r] * c[s] * get_eri(p, q, r, s);
                    }
                }
            }
        }
        2.0 * e1 + e2 + v_nn
    };

    let build_fock = |c: &[f64]| -> Vec<f64> {
        let mut fock = vec![0.0_f64; m * m];
        for p in 0..m {
            fock[p * m + p] = eps[p];
            for q in p..m {
                let mut j_pq = 0.0_f64;
                for r in 0..m {
                    for s in 0..m {
                        j_pq += c[r] * c[s] * get_eri(p, q, r, s);
                    }
                }
                fock[p * m + q] += j_pq;
                if p != q {
                    fock[q * m + p] += j_pq;
                }
            }
        }
        fock
    };

    let commutator_norm = |fock: &[f64], c: &[f64]| -> f64 {
        let mut fc = vec![0.0_f64; m];
        for i in 0..m {
            let mut s = 0.0_f64;
            for k in 0..m {
                s += fock[i * m + k] * c[k];
            }
            fc[i] = s;
        }
        let mut sq = 0.0_f64;
        for i in 0..m {
            for j in 0..m {
                let d = fc[i] * c[j] - c[i] * fc[j];
                sq += d * d;
            }
        }
        sq.sqrt()
    };

    // 1. Restricted Hartree-Fock (RHF) for 2 electrons in 1 spatial orbital c = sum_p c_p phi_p
    //    Saunders-Hillier adaptive level-shifted Roothaan SCF with monotone energy guard and
    //    exact Fock-density commutator ||[F, P]||_F < 1e-11 and orbital convergence ||dc||_2 < 1e-11.
    let mut c_hf = vec![0.0_f64; m];
    c_hf[0] = 1.0;
    let e_rhf_bare = eval_rhf_energy(&c_hf);
    let mut e_rhf = e_rhf_bare;
    let mut j_max = 0.0_f64;
    for p in 0..m {
        j_max = j_max.max(get_eri(p, p, p, p));
    }
    let mut shift = if include_ee { (2.5 * j_max).max(1.0) } else { 0.0 };
    let shift_min = if include_ee { 1.15 * j_max } else { 0.0 };

    for _iter in 0..300 {
        let fock = build_fock(&c_hf);
        let comm_err = commutator_norm(&fock, &c_hf);

        let mut f_shift = fock.clone();
        if shift > 0.0 {
            for p in 0..m {
                for q in 0..m {
                    let q_pq = if p == q { 1.0 } else { 0.0 } - c_hf[p] * c_hf[q];
                    f_shift[p * m + q] += shift * q_pq;
                }
            }
        }
        let (_, vecs) = symmetric_eigen(&f_shift, m);
        let mut c_new = vec![0.0_f64; m];
        for p in 0..m {
            c_new[p] = vecs[p * m];
        }
        if dot(&c_hf, &c_new) < 0.0 {
            for v in &mut c_new {
                *v = -*v;
            }
        }
        let c_nrm = norm2(&c_new);
        if c_nrm > 1e-15 {
            for v in &mut c_new {
                *v /= c_nrm;
            }
        }
        let e_next = eval_rhf_energy(&c_new);
        if e_next > e_rhf + 1e-13 {
            shift = (shift * 2.0).max(1.0);
            continue;
        }
        let mut c_diff_sq = 0.0_f64;
        for p in 0..m {
            let d = c_new[p] - c_hf[p];
            c_diff_sq += d * d;
        }
        let c_diff = c_diff_sq.sqrt();
        c_hf = c_new;
        e_rhf = e_next;
        if include_ee {
            shift = (shift * 0.92).max(shift_min);
        }
        if comm_err < 1e-11 && c_diff < 1e-11 {
            break;
        }
    }

    let fock_final = build_fock(&c_hf);
    let rhf_commutator_err = commutator_norm(&fock_final, &c_hf);
    let (f_evals, f_vecs) = symmetric_eigen(&fock_final, m);
    let mut f_occ = 0.0_f64;
    for p in 0..m {
        for q in 0..m {
            f_occ += c_hf[p] * fock_final[p * m + q] * c_hf[q];
        }
    }
    // Check exact (m-1)x(m-1) RHF orbital Hessian stability on tangent space v _|_ c_hf:
    // H_orb[a,b] = (f_a - f_occ) delta_ab + 2 (v_a c_hf | v_b c_hf)
    let mut occ_idx = 0usize;
    let mut best_ov = -1.0_f64;
    for col in 0..m {
        let mut ov = 0.0_f64;
        for p in 0..m {
            ov += c_hf[p] * f_vecs[p * m + col];
        }
        if ov.abs() > best_ov {
            best_ov = ov.abs();
            occ_idx = col;
        }
    }
    let mut virt_cols: Vec<usize> = Vec::with_capacity(m - 1);
    for col in 0..m {
        if col != occ_idx {
            virt_cols.push(col);
        }
    }
    let mv = virt_cols.len();
    let mut h_orb = vec![0.0_f64; mv * mv];
    for a in 0..mv {
        let ca = virt_cols[a];
        h_orb[a * mv + a] = f_evals[ca] - f_occ;
        for b in a..mv {
            let cb = virt_cols[b];
            let mut exch = 0.0_f64;
            for p in 0..m {
                let va_p = f_vecs[p * m + ca];
                for q in 0..m {
                    let c_q = c_hf[q];
                    for r in 0..m {
                        let vb_r = f_vecs[r * m + cb];
                        for s in 0..m {
                            exch += va_p * c_q * vb_r * c_hf[s] * get_eri(p, q, r, s);
                        }
                    }
                }
            }
            h_orb[a * mv + b] += 2.0 * exch;
            if a != b {
                h_orb[b * mv + a] += 2.0 * exch;
            }
        }
    }
    let (h_orb_evals, _) = symmetric_eigen(&h_orb, mv);
    let min_hess_eig = if mv > 0 { h_orb_evals[0] } else { 0.0 };
    let hessian_stable = min_hess_eig >= -1e-9;

    // 2. Full Configuration Interaction (FCI) in antisymmetrized Singlet (M(M+1)/2) basis
    let mut sing_pairs: Vec<(usize, usize)> = Vec::new();
    for p in 0..m {
        for q in p..m {
            sing_pairs.push((p, q));
        }
    }
    let dim_s = sing_pairs.len();
    let sqrt2 = 2.0_f64.sqrt();
    let mut h_s = vec![0.0_f64; dim_s * dim_s];
    for a in 0..dim_s {
        let (p, q) = sing_pairs[a];
        h_s[a * dim_s + a] += eps[p] + eps[q] + v_nn;
        for b in a..dim_s {
            let (r, s) = sing_pairs[b];
            let v_ee = if p == q && r == s {
                get_eri(p, r, p, r)
            } else if p == q && r < s {
                sqrt2 * get_eri(p, r, p, s)
            } else if p < q && r == s {
                sqrt2 * get_eri(p, r, q, r)
            } else {
                get_eri(p, r, q, s) + get_eri(p, s, q, r)
            };
            h_s[a * dim_s + b] += v_ee;
            if a != b {
                h_s[b * dim_s + a] += v_ee;
            }
        }
    }
    let (s_vals, s_vecs) = symmetric_eigen(&h_s, dim_s);

    // Exact on-site double occupancy sum_x |Psi_S(x, x)|^2
    let n3 = orbitals[0].len();
    let mut sing_double_occ = 0.0_f64;
    for x in 0..n3 {
        let mut amp = 0.0_f64;
        for (a, &(p, q)) in sing_pairs.iter().enumerate() {
            let c = s_vecs[a * dim_s];
            let factor = if p == q { 1.0 } else { sqrt2 };
            amp += c * factor * orbitals[p][x] * orbitals[q][x];
        }
        sing_double_occ += amp * amp;
    }

    // 3. Full CI in antisymmetrized Triplet (M(M-1)/2) basis
    let mut trip_pairs: Vec<(usize, usize)> = Vec::new();
    for p in 0..m {
        for q in (p + 1)..m {
            trip_pairs.push((p, q));
        }
    }
    let dim_t = trip_pairs.len();
    let mut h_t = vec![0.0_f64; dim_t * dim_t];
    for a in 0..dim_t {
        let (p, q) = trip_pairs[a];
        h_t[a * dim_t + a] += eps[p] + eps[q] + v_nn;
        for b in a..dim_t {
            let (r, s) = trip_pairs[b];
            let v_ee = get_eri(p, r, q, s) - get_eri(p, s, q, r);
            h_t[a * dim_t + b] += v_ee;
            if a != b {
                h_t[b * dim_t + a] += v_ee;
            }
        }
    }
    let (t_vals, _) = symmetric_eigen(&h_t, dim_t);

    let rhf_variational_holds = e_rhf <= e_rhf_bare + 1e-12
        && s_vals[0] <= e_rhf + 1e-12
        && rhf_commutator_err < 1e-11
        && hessian_stable;

    TwoElectron3DSolution {
        e_rhf,
        e_rhf_bare,
        rhf_commutator_err,
        rhf_variational_holds,
        e_fci_singlet_0: s_vals[0],
        e_fci_singlet_1: s_vals[1],
        e_fci_triplet_0: t_vals[0],
        e_corr: s_vals[0] - e_rhf,
        j_00: get_eri(0, 0, 0, 0),
        j_01: get_eri(0, 0, 1, 1),
        k_01: get_eri(0, 1, 0, 1),
        singlet_double_occ: sing_double_occ,
        triplet_double_occ: 0.0,
        dim_singlet: dim_s,
        dim_triplet: dim_t,
    }
}

fn build_nuc_potential(
    kernel: &LatticeCoulombKernel,
    g_coul: f64,
    nuclei: &[(usize, usize, usize, f64)],
) -> Vec<f64> {
    let l = kernel.l;
    let n3 = l * l * l;
    let mut v_ext = vec![0.0_f64; n3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let mut val = 0.0_f64;
                for &(nx, ny, nz, z_charge) in nuclei {
                    let dx = (x + l - nx) % l;
                    let dy = (y + l - ny) % l;
                    let dz = (z + l - nz) % l;
                    val -= g_coul * z_charge * kernel.v_real[(dx * l + dy) * l + dz];
                }
                v_ext[(x * l + y) * l + z] = val;
            }
        }
    }
    v_ext
}

#[derive(Clone)]
struct H2CurvePoint3D {
    r: usize,
    e_h2_plus_bonding: f64,
    e_h2_plus_antibonding: f64,
    e_h2_rhf: f64,
    e_h2_rhf_bare: f64,
    h2_rhf_commutator_err: f64,
    e_h2_fci_singlet: f64,
    e_h2_fci_triplet: f64,
    h2_corr_energy: f64,
    h2_singlet_double_occ: f64,
    h2_triplet_double_occ: f64,
}

#[derive(Clone)]
struct H2OrientationSample {
    label: String,
    dx: usize,
    dy: usize,
    dz: usize,
    euclid_r: f64,
    e_d4_singlet: f64,
    e_z3_singlet: f64,
    bind_d4: f64,
    bind_z3: f64,
}

struct Part2Full3DAtomsResult {
    solver_geometry: String,
    units_convention: String,
    lattice_side: usize,
    num_sites: usize,
    num_orbitals_m: usize,
    singlet_fci_dim: usize,
    triplet_fci_dim: usize,
    g_coul_unified: f64,
    d4_gauss_residual: f64,
    z3_gauss_residual: f64,
    d4_pot_rel_anisotropy_r3: f64,
    z3_pot_rel_anisotropy_r3: f64,
    d4_pot_isotropy_gain_over_z3: f64,
    max_core_residual: f64,
    max_all_orbital_residual: f64,
    max_rhf_commutator_err: f64,
    all_rhf_variational_bounds_hold: bool,

    // Hydrogen (Z = 1)
    h_d4_e_1s: f64,
    h_d4_e_2s: f64,
    h_d4_e_2p: f64,
    h_z3_e_1s: f64,
    h_d4_ionization_energy: f64,

    // Helium (Z = 2) full 3D D_4 RHF + FCI
    he_plus_e_1s: f64,
    he_plus_e_2s: f64,
    he_plus_e_2p: f64,
    he_no_ee_energy: f64,
    he_rhf_1s2_energy: f64,
    he_fci_1s2_singlet_energy: f64,
    he_corr_energy: f64,
    he_coulomb_repulsion_shift: f64,
    he_first_ionization_energy: f64,
    he_fci_1s2s_triplet_energy: f64,
    he_fci_1s2s_singlet_energy: f64,
    he_hund_ortho_para_split: f64,
    he_j_11: f64,
    he_j_12: f64,
    he_k_12: f64,
    he_singlet_double_occ: f64,
    he_triplet_double_occ: f64,

    // H_2^+ & H_2 full 3D D_4 potential curves (R = 0..5)
    h2_plus_r_eq: usize,
    h2_plus_e_eq: f64,
    h2_plus_dissociation_energy: f64,
    h2_plus_inner_wall_barrier: f64,
    h2_plus_antibond_gap_eq: f64,
    h2_r_eq: usize,
    h2_singlet_e_eq: f64,
    h2_rhf_e_eq: f64,
    h2_two_h_threshold: f64,
    h2_singlet_dissociation_energy: f64,
    h2_singlet_inner_wall_barrier: f64,
    h2_triplet_is_unbound: bool,
    h2_triplet_min_above_two_h: f64,
    h2_singlet_triplet_split_eq: f64,
    h2_rhf_static_corr_error_far: f64,
    curve: Vec<H2CurvePoint3D>,

    // 3D D_4 vs Z^3 rotational invariance of H_2
    orientations: Vec<H2OrientationSample>,
    h2_d4_r3_rotational_anisotropy: f64,
    h2_z3_r3_rotational_anisotropy: f64,
    h2_d4_r3_isotropy_gain_over_z3: f64,
    h2_d4_axial_vs_diag_bind_diff: f64,
    h2_z3_axial_vs_diag_bind_diff: f64,
}

fn run_part2_full_3d_atoms(smoke: bool, g_coul_override: Option<f64>, include_ee: bool) -> Part2Full3DAtomsResult {
    let l = if smoke { 8usize } else { 12usize };
    let m_orb = 6usize;
    let g_coul = g_coul_override.unwrap_or(G_COUL_3D);

    let k_d4 = build_3d_gauss_coulomb_kernel(l, StencilKind::D4Projected);
    let k_z3 = build_3d_gauss_coulomb_kernel(l, StencilKind::CubicZ3);
    let mut max_core_res = 0.0_f64;
    let mut max_all_res = 0.0_f64;
    let mut max_rhf_comm = 0.0_f64;
    let mut all_rhf_var = true;

    // 1. Hydrogen (Z = 1) at origin on 3D D_4 and 3D Z^3 (5 orbitals: 1s, 2s, 2p_x, 2p_y, 2p_z)
    let nuc_h = [(0usize, 0usize, 0usize, 1.0)];
    let v_h_d4 = build_nuc_potential(&k_d4, g_coul, &nuc_h);
    let (h_d4_evals, _, h_d4_core_res, h_d4_all_res) =
        solve_3d_one_body_block_lanczos(l, StencilKind::D4Projected, &v_h_d4, 5, &nuc_h);
    max_core_res = max_core_res.max(h_d4_core_res);
    max_all_res = max_all_res.max(h_d4_all_res);

    let v_h_z3 = build_nuc_potential(&k_z3, g_coul, &nuc_h);
    let (h_z3_evals, _, h_z3_core_res, h_z3_all_res) =
        solve_3d_one_body_block_lanczos(l, StencilKind::CubicZ3, &v_h_z3, 5, &nuc_h);
    max_core_res = max_core_res.max(h_z3_core_res);
    max_all_res = max_all_res.max(h_z3_all_res);

    let h_d4_e_1s = h_d4_evals[0];
    let h_d4_e_2s = h_d4_evals[1];
    let h_d4_e_2p = h_d4_evals[2];
    let h_z3_e_1s = h_z3_evals[0];

    // 2. Helium (Z = 2) on full 3D D_4 lattice
    let nuc_he = [(0usize, 0usize, 0usize, 2.0)];
    let v_he_d4 = build_nuc_potential(&k_d4, g_coul, &nuc_he);
    let (he_evals, he_orbs, he_core_res, he_all_res) =
        solve_3d_one_body_block_lanczos(l, StencilKind::D4Projected, &v_he_d4, m_orb, &nuc_he);
    max_core_res = max_core_res.max(he_core_res);
    max_all_res = max_all_res.max(he_all_res);
    let he_eri = compute_3d_eri_tensor(l, &k_d4, g_coul, &he_orbs);
    let he_sol = solve_3d_two_electron_rhf_and_fci(&he_evals, &he_orbs, &he_eri, 0.0, include_ee);
    max_rhf_comm = max_rhf_comm.max(he_sol.rhf_commutator_err);
    all_rhf_var = all_rhf_var && he_sol.rhf_variational_holds;
    let he_no_ee = 2.0 * he_evals[0];

    // 3. H_2^+ & H_2 axial potential energy curve on full 3D D_4 lattice (R = 0..r_max)
    let r_max = if smoke { 4usize } else { 5usize };
    let mut curve = Vec::new();
    for r in 0..=r_max {
        if r == 0 {
            // United-atom limit R = 0 has identical nuclear potential to He (Z = 2) plus V_nn(0)
            let v_nn = g_coul * k_d4.v_real[0];
            let m_sol = solve_3d_two_electron_rhf_and_fci(&he_evals, &he_orbs, &he_eri, v_nn, include_ee);
            max_rhf_comm = max_rhf_comm.max(m_sol.rhf_commutator_err);
            all_rhf_var = all_rhf_var && m_sol.rhf_variational_holds;
            curve.push(H2CurvePoint3D {
                r,
                e_h2_plus_bonding: he_evals[0] + v_nn,
                e_h2_plus_antibonding: he_evals[1] + v_nn,
                e_h2_rhf: m_sol.e_rhf,
                e_h2_rhf_bare: m_sol.e_rhf_bare,
                h2_rhf_commutator_err: m_sol.rhf_commutator_err,
                e_h2_fci_singlet: m_sol.e_fci_singlet_0,
                e_h2_fci_triplet: m_sol.e_fci_triplet_0,
                h2_corr_energy: m_sol.e_corr,
                h2_singlet_double_occ: m_sol.singlet_double_occ,
                h2_triplet_double_occ: m_sol.triplet_double_occ,
            });
            continue;
        }
        let nuclei = vec![(0, 0, 0, 1.0), (r, 0, 0, 1.0)];
        let v_nn = g_coul * k_d4.v_real[(r * l) * l];
        let v_mol = build_nuc_potential(&k_d4, g_coul, &nuclei);
        let (m_evals, m_orbs, m_core_res, m_all_res) =
            solve_3d_one_body_block_lanczos(l, StencilKind::D4Projected, &v_mol, m_orb, &nuclei);
        max_core_res = max_core_res.max(m_core_res);
        max_all_res = max_all_res.max(m_all_res);
        let m_eri = compute_3d_eri_tensor(l, &k_d4, g_coul, &m_orbs);
        let m_sol = solve_3d_two_electron_rhf_and_fci(&m_evals, &m_orbs, &m_eri, v_nn, include_ee);
        max_rhf_comm = max_rhf_comm.max(m_sol.rhf_commutator_err);
        all_rhf_var = all_rhf_var && m_sol.rhf_variational_holds;

        curve.push(H2CurvePoint3D {
            r,
            e_h2_plus_bonding: m_evals[0] + v_nn,
            e_h2_plus_antibonding: m_evals[1] + v_nn,
            e_h2_rhf: m_sol.e_rhf,
            e_h2_rhf_bare: m_sol.e_rhf_bare,
            h2_rhf_commutator_err: m_sol.rhf_commutator_err,
            e_h2_fci_singlet: m_sol.e_fci_singlet_0,
            e_h2_fci_triplet: m_sol.e_fci_triplet_0,
            h2_corr_energy: m_sol.e_corr,
            h2_singlet_double_occ: m_sol.singlet_double_occ,
            h2_triplet_double_occ: m_sol.triplet_double_occ,
        });
    }

    let mut h2_plus_r_eq = 0usize;
    let mut h2_plus_e_eq = f64::INFINITY;
    let mut h2_r_eq = 0usize;
    let mut h2_singlet_e_eq = f64::INFINITY;
    for pt in &curve {
        if pt.e_h2_plus_bonding < h2_plus_e_eq {
            h2_plus_e_eq = pt.e_h2_plus_bonding;
            h2_plus_r_eq = pt.r;
        }
        if pt.e_h2_fci_singlet < h2_singlet_e_eq {
            h2_singlet_e_eq = pt.e_h2_fci_singlet;
            h2_r_eq = pt.r;
        }
    }

    let two_h = 2.0 * h_d4_e_1s;
    let eq_pt = &curve[h2_r_eq];
    let far_pt = curve.last().expect("far point");
    let min_trip_above_two_h = curve
        .iter()
        .map(|pt| pt.e_h2_fci_triplet - two_h)
        .fold(f64::INFINITY, f64::min);
    let h2_triplet_is_unbound = min_trip_above_two_h > 0.0;

    // 4. 3D D_4 vs Z^3 rotational invariance of H_2 bond energy across orientations
    let orient_specs: Vec<(&str, usize, usize, usize)> = vec![
        ("axial_100", 1, 0, 0),
        ("diag_110", 1, 1, 0),
        ("axial_300", 3, 0, 0),
        ("oblique_221", 2, 2, 1),
    ];
    let mut orientations = Vec::new();
    for (label, dx, dy, dz) in orient_specs {
        let euclid_r = ((dx * dx + dy * dy + dz * dz) as f64).sqrt();
        let nuclei = vec![(0, 0, 0, 1.0), (dx, dy, dz, 1.0)];

        let e_d4_singlet = if dy == 0 && dz == 0 && dx <= r_max {
            curve[dx].e_h2_fci_singlet
        } else {
            let v_nn_d4 = g_coul * k_d4.v_real[(dx * l + dy) * l + dz];
            let v_ext_d4 = build_nuc_potential(&k_d4, g_coul, &nuclei);
            let (ev_d4, orb_d4, core_d4, all_d4) =
                solve_3d_one_body_block_lanczos(l, StencilKind::D4Projected, &v_ext_d4, m_orb, &nuclei);
            max_core_res = max_core_res.max(core_d4);
            max_all_res = max_all_res.max(all_d4);
            let eri_d4 = compute_3d_eri_tensor(l, &k_d4, g_coul, &orb_d4);
            let sol_d4 =
                solve_3d_two_electron_rhf_and_fci(&ev_d4, &orb_d4, &eri_d4, v_nn_d4, include_ee);
            max_rhf_comm = max_rhf_comm.max(sol_d4.rhf_commutator_err);
            all_rhf_var = all_rhf_var && sol_d4.rhf_variational_holds;
            sol_d4.e_fci_singlet_0
        };

        let v_nn_z3 = g_coul * k_z3.v_real[(dx * l + dy) * l + dz];
        let v_ext_z3 = build_nuc_potential(&k_z3, g_coul, &nuclei);
        let (ev_z3, orb_z3, core_z3, all_z3) =
            solve_3d_one_body_block_lanczos(l, StencilKind::CubicZ3, &v_ext_z3, m_orb, &nuclei);
        max_core_res = max_core_res.max(core_z3);
        max_all_res = max_all_res.max(all_z3);
        let eri_z3 = compute_3d_eri_tensor(l, &k_z3, g_coul, &orb_z3);
        let sol_z3 = solve_3d_two_electron_rhf_and_fci(&ev_z3, &orb_z3, &eri_z3, v_nn_z3, include_ee);
        max_rhf_comm = max_rhf_comm.max(sol_z3.rhf_commutator_err);
        all_rhf_var = all_rhf_var && sol_z3.rhf_variational_holds;

        orientations.push(H2OrientationSample {
            label: label.to_string(),
            dx,
            dy,
            dz,
            euclid_r,
            e_d4_singlet,
            e_z3_singlet: sol_z3.e_fci_singlet_0,
            bind_d4: two_h - e_d4_singlet,
            bind_z3: 2.0 * h_z3_e_1s - sol_z3.e_fci_singlet_0,
        });
    }

    let o_100 = &orientations[0];
    let o_110 = &orientations[1];
    let o_300 = &orientations[2];
    let o_221 = &orientations[3];
    let h2_d4_r3_aniso = (o_300.e_d4_singlet - o_221.e_d4_singlet).abs();
    let h2_z3_r3_aniso = (o_300.e_z3_singlet - o_221.e_z3_singlet).abs();
    let h2_d4_r3_gain = h2_z3_r3_aniso / h2_d4_r3_aniso.max(1e-15);

    Part2Full3DAtomsResult {
        solver_geometry: "full_3d_d4_periodic_lattice_two_electron_rhf_and_fci".to_string(),
        units_convention: "unified_dimensionless_lattice_units".to_string(),
        lattice_side: l,
        num_sites: l * l * l,
        num_orbitals_m: m_orb,
        singlet_fci_dim: he_sol.dim_singlet,
        triplet_fci_dim: he_sol.dim_triplet,
        g_coul_unified: g_coul,
        d4_gauss_residual: k_d4.gauss_residual,
        z3_gauss_residual: k_z3.gauss_residual,
        d4_pot_rel_anisotropy_r3: k_d4.pot_rel_anisotropy_r3,
        z3_pot_rel_anisotropy_r3: k_z3.pot_rel_anisotropy_r3,
        d4_pot_isotropy_gain_over_z3: k_z3.pot_rel_anisotropy_r3 / k_d4.pot_rel_anisotropy_r3.max(1e-15),
        max_core_residual: max_core_res,
        max_all_orbital_residual: max_all_res,
        max_rhf_commutator_err: max_rhf_comm,
        all_rhf_variational_bounds_hold: all_rhf_var,
        h_d4_e_1s,
        h_d4_e_2s,
        h_d4_e_2p,
        h_z3_e_1s,
        h_d4_ionization_energy: -h_d4_e_1s,
        he_plus_e_1s: he_evals[0],
        he_plus_e_2s: he_evals[1],
        he_plus_e_2p: he_evals[2],
        he_no_ee_energy: he_no_ee,
        he_rhf_1s2_energy: he_sol.e_rhf,
        he_fci_1s2_singlet_energy: he_sol.e_fci_singlet_0,
        he_corr_energy: he_sol.e_corr,
        he_coulomb_repulsion_shift: he_sol.e_fci_singlet_0 - he_no_ee,
        he_first_ionization_energy: he_evals[0] - he_sol.e_fci_singlet_0,
        he_fci_1s2s_triplet_energy: he_sol.e_fci_triplet_0,
        he_fci_1s2s_singlet_energy: he_sol.e_fci_singlet_1,
        he_hund_ortho_para_split: he_sol.e_fci_singlet_1 - he_sol.e_fci_triplet_0,
        he_j_11: he_sol.j_00,
        he_j_12: he_sol.j_01,
        he_k_12: he_sol.k_01,
        he_singlet_double_occ: he_sol.singlet_double_occ,
        he_triplet_double_occ: he_sol.triplet_double_occ,
        h2_plus_r_eq,
        h2_plus_e_eq,
        h2_plus_dissociation_energy: h_d4_e_1s - h2_plus_e_eq,
        h2_plus_inner_wall_barrier: curve[0].e_h2_plus_bonding - h2_plus_e_eq,
        h2_plus_antibond_gap_eq: curve[h2_plus_r_eq].e_h2_plus_antibonding - h2_plus_e_eq,
        h2_r_eq,
        h2_singlet_e_eq,
        h2_rhf_e_eq: eq_pt.e_h2_rhf,
        h2_two_h_threshold: two_h,
        h2_singlet_dissociation_energy: two_h - h2_singlet_e_eq,
        h2_singlet_inner_wall_barrier: curve[0].e_h2_fci_singlet - h2_singlet_e_eq,
        h2_triplet_is_unbound,
        h2_triplet_min_above_two_h: min_trip_above_two_h,
        h2_singlet_triplet_split_eq: eq_pt.e_h2_fci_triplet - eq_pt.e_h2_fci_singlet,
        h2_rhf_static_corr_error_far: far_pt.e_h2_rhf - far_pt.e_h2_fci_singlet,
        curve,
        orientations: orientations.clone(),
        h2_d4_r3_rotational_anisotropy: h2_d4_r3_aniso,
        h2_z3_r3_rotational_anisotropy: h2_z3_r3_aniso,
        h2_d4_r3_isotropy_gain_over_z3: h2_d4_r3_gain,
        h2_d4_axial_vs_diag_bind_diff: (o_100.bind_d4 - o_110.bind_d4).abs(),
        h2_z3_axial_vs_diag_bind_diff: (o_100.bind_z3 - o_110.bind_z3).abs(),
    }
}

// =================================================================================================
// DETERMINISTIC BTreeMap JSON SERIALIZATION (ZERO EXTERNAL CRATES)
// =================================================================================================

enum JVal {
    Bool(bool),
    Num(f64),
    UInt(usize),
    Str(String),
    Arr(Vec<JVal>),
    Obj(BTreeMap<String, JVal>),
}

fn fmt_json(v: &JVal, indent: usize) -> String {
    match v {
        JVal::Bool(b) => if *b { "true" } else { "false" }.to_string(),
        JVal::UInt(u) => format!("{}", u),
        JVal::Num(x) => {
            if !x.is_finite() {
                "null".to_string()
            } else if *x == 0.0 {
                "0.0".to_string()
            } else {
                format!("{:.15e}", x)
            }
        }
        JVal::Str(s) => format!("\"{}\"", s.replace('\\', "\\\\").replace('"', "\\\"")),
        JVal::Arr(arr) => {
            if arr.is_empty() {
                return "[]".to_string();
            }
            let pad = " ".repeat(indent + 2);
            let close = " ".repeat(indent);
            let mut out = String::from("[\n");
            for (i, item) in arr.iter().enumerate() {
                out.push_str(&pad);
                out.push_str(&fmt_json(item, indent + 2));
                if i + 1 < arr.len() {
                    out.push(',');
                }
                out.push('\n');
            }
            out.push_str(&close);
            out.push(']');
            out
        }
        JVal::Obj(map) => {
            if map.is_empty() {
                return "{}".to_string();
            }
            let pad = " ".repeat(indent + 2);
            let close = " ".repeat(indent);
            let mut out = String::from("{\n");
            let len = map.len();
            for (i, (k, val)) in map.iter().enumerate() {
                out.push_str(&pad);
                out.push('"');
                out.push_str(k);
                out.push_str("\": ");
                out.push_str(&fmt_json(val, indent + 2));
                if i + 1 < len {
                    out.push(',');
                }
                out.push('\n');
            }
            out.push_str(&close);
            out.push('}');
            out
        }
    }
}

fn run_to_json(r: &ManyBodyTtnRun) -> JVal {
    let mut m = BTreeMap::new();
    m.insert("n_sites".into(), JVal::UInt(r.n_sites));
    m.insert("hilbert_dim".into(), JVal::UInt(r.hilbert_dim));
    m.insert("chi".into(), JVal::UInt(r.chi));
    m.insert("ttn_params".into(), JVal::UInt(r.ttn_params));
    m.insert("compression_ratio".into(), JVal::Num(r.compression_ratio));
    m.insert("e0_exact".into(), JVal::Num(r.e0_exact));
    m.insert("e1_exact".into(), JVal::Num(r.e1_exact));
    m.insert("gap_exact".into(), JVal::Num(r.gap_exact));
    m.insert("e0_ttn_tree".into(), JVal::Num(r.e0_ttn_tree));
    m.insert("e0_ttn_full_eval".into(), JVal::Num(r.e0_ttn_full_eval));
    m.insert("tree_vs_full_consistency".into(), JVal::Num(r.tree_vs_full_consistency));
    m.insert("e0_err".into(), JVal::Num(r.e0_err));
    m.insert("variational_bound_holds".into(), JVal::Bool(r.variational_bound_holds));
    m.insert("energy_variance".into(), JVal::Num(r.energy_variance));
    m.insert("energy_std".into(), JVal::Num(r.energy_std));
    m.insert("weinstein_lower_bound".into(), JVal::Num(r.weinstein_lower_bound));
    m.insert("temple_lower_bound".into(), JVal::Num(r.temple_lower_bound));
    m.insert("temple_gap_margin".into(), JVal::Num(r.temple_gap_margin));
    m.insert("temple_bound_holds".into(), JVal::Bool(r.temple_bound_holds));
    m.insert("schmidt_entropy_central".into(), JVal::Num(r.schmidt_entropy_central));
    m.insert("max_isometry_err".into(), JVal::Num(r.max_isometry_err));
    m.insert("state_norm_err".into(), JVal::Num(r.state_norm_err));
    JVal::Obj(m)
}

fn serialize_results(
    mode: &str,
    wall_ms: f64,
    p1: &Part1ManyBodyTtnResult,
    p2: &Part2Full3DAtomsResult,
) -> String {
    let mut root = BTreeMap::new();
    root.insert(
        "schema".into(),
        JVal::Str("vibe.many_body_tensor_product_ttn_and_3d_atoms.v1".into()),
    );
    root.insert("mode".into(), JVal::Str(mode.into()));
    root.insert("wall_ms".into(), JVal::Num(wall_ms));

    // Part 1
    let mut j1 = BTreeMap::new();
    j1.insert("hilbert_space_structure".into(), JVal::Str(p1.hilbert_space_structure.clone()));
    j1.insert("many_body_3_pow_n_tensor_product".into(), JVal::Bool(p1.many_body_3_pow_n_tensor_product));
    j1.insert("j_clock".into(), JVal::Num(p1.j_clock));
    j1.insert("h_transverse".into(), JVal::Num(p1.h_transverse));
    j1.insert("g_chiral".into(), JVal::Num(p1.g_chiral));
    j1.insert("max_isometry_err_all".into(), JVal::Num(p1.max_isometry_err_all));
    j1.insert("max_tree_vs_full_consistency".into(), JVal::Num(p1.max_tree_vs_full_consistency));
    j1.insert("n10_chi18_err".into(), JVal::Num(p1.n10_chi18_err));
    j1.insert("n10_chi18_temple_width".into(), JVal::Num(p1.n10_chi18_temple_width));
    j1.insert("n10_chi18_schmidt_entropy".into(), JVal::Num(p1.n10_chi18_schmidt_entropy));
    j1.insert("n10_chi1_schmidt_entropy".into(), JVal::Num(p1.n10_chi1_schmidt_entropy));
    j1.insert("n10_chi12_compression_ratio".into(), JVal::Num(p1.n10_chi12_compression_ratio));
    j1.insert("all_suites_verified".into(), JVal::Bool(p1.all_suites_verified));

    let j_suites: Vec<JVal> = p1
        .suites
        .iter()
        .map(|s| {
            let mut sm = BTreeMap::new();
            sm.insert("n_sites".into(), JVal::UInt(s.n_sites));
            sm.insert("hilbert_dim".into(), JVal::UInt(s.hilbert_dim));
            sm.insert("e0_exact".into(), JVal::Num(s.e0_exact));
            sm.insert("e1_exact".into(), JVal::Num(s.e1_exact));
            sm.insert("gap_exact".into(), JVal::Num(s.gap_exact));
            sm.insert("ed_res0".into(), JVal::Num(s.ed_res0));
            sm.insert("ed_res1".into(), JVal::Num(s.ed_res1));
            sm.insert("product_chi1_control".into(), run_to_json(&s.product_chi1_control));
            sm.insert("runs".into(), JVal::Arr(s.runs.iter().map(run_to_json).collect()));
            sm.insert("monotonic_convergence".into(), JVal::Bool(s.monotonic_convergence));
            sm.insert("all_variational_bounds_hold".into(), JVal::Bool(s.all_variational_bounds_hold));
            sm.insert("all_temple_bounds_hold".into(), JVal::Bool(s.all_temple_bounds_hold));
            JVal::Obj(sm)
        })
        .collect();
    j1.insert("suites".into(), JVal::Arr(j_suites));
    root.insert("part1_many_body_ttn".into(), JVal::Obj(j1));

    // Part 2
    let mut j2 = BTreeMap::new();
    j2.insert("solver_geometry".into(), JVal::Str(p2.solver_geometry.clone()));
    j2.insert("units_convention".into(), JVal::Str(p2.units_convention.clone()));
    j2.insert("lattice_side".into(), JVal::UInt(p2.lattice_side));
    j2.insert("num_sites".into(), JVal::UInt(p2.num_sites));
    j2.insert("num_orbitals_m".into(), JVal::UInt(p2.num_orbitals_m));
    j2.insert("singlet_fci_dim".into(), JVal::UInt(p2.singlet_fci_dim));
    j2.insert("triplet_fci_dim".into(), JVal::UInt(p2.triplet_fci_dim));
    j2.insert("g_coul_unified".into(), JVal::Num(p2.g_coul_unified));
    j2.insert("d4_gauss_residual".into(), JVal::Num(p2.d4_gauss_residual));
    j2.insert("z3_gauss_residual".into(), JVal::Num(p2.z3_gauss_residual));
    j2.insert("d4_pot_rel_anisotropy_r3".into(), JVal::Num(p2.d4_pot_rel_anisotropy_r3));
    j2.insert("z3_pot_rel_anisotropy_r3".into(), JVal::Num(p2.z3_pot_rel_anisotropy_r3));
    j2.insert("d4_pot_isotropy_gain_over_z3".into(), JVal::Num(p2.d4_pot_isotropy_gain_over_z3));
    j2.insert("max_core_residual".into(), JVal::Num(p2.max_core_residual));
    j2.insert("max_all_orbital_residual".into(), JVal::Num(p2.max_all_orbital_residual));
    j2.insert("max_rhf_commutator_err".into(), JVal::Num(p2.max_rhf_commutator_err));
    j2.insert("all_rhf_variational_bounds_hold".into(), JVal::Bool(p2.all_rhf_variational_bounds_hold));
    j2.insert("h_d4_e_1s".into(), JVal::Num(p2.h_d4_e_1s));
    j2.insert("h_d4_e_2s".into(), JVal::Num(p2.h_d4_e_2s));
    j2.insert("h_d4_e_2p".into(), JVal::Num(p2.h_d4_e_2p));
    j2.insert("h_z3_e_1s".into(), JVal::Num(p2.h_z3_e_1s));
    j2.insert("h_d4_ionization_energy".into(), JVal::Num(p2.h_d4_ionization_energy));
    j2.insert("he_plus_e_1s".into(), JVal::Num(p2.he_plus_e_1s));
    j2.insert("he_plus_e_2s".into(), JVal::Num(p2.he_plus_e_2s));
    j2.insert("he_plus_e_2p".into(), JVal::Num(p2.he_plus_e_2p));
    j2.insert("he_no_ee_energy".into(), JVal::Num(p2.he_no_ee_energy));
    j2.insert("he_rhf_1s2_energy".into(), JVal::Num(p2.he_rhf_1s2_energy));
    j2.insert("he_fci_1s2_singlet_energy".into(), JVal::Num(p2.he_fci_1s2_singlet_energy));
    j2.insert("he_corr_energy".into(), JVal::Num(p2.he_corr_energy));
    j2.insert("he_coulomb_repulsion_shift".into(), JVal::Num(p2.he_coulomb_repulsion_shift));
    j2.insert("he_first_ionization_energy".into(), JVal::Num(p2.he_first_ionization_energy));
    j2.insert("he_fci_1s2s_triplet_energy".into(), JVal::Num(p2.he_fci_1s2s_triplet_energy));
    j2.insert("he_fci_1s2s_singlet_energy".into(), JVal::Num(p2.he_fci_1s2s_singlet_energy));
    j2.insert("he_hund_ortho_para_split".into(), JVal::Num(p2.he_hund_ortho_para_split));
    j2.insert("he_j_11".into(), JVal::Num(p2.he_j_11));
    j2.insert("he_j_12".into(), JVal::Num(p2.he_j_12));
    j2.insert("he_k_12".into(), JVal::Num(p2.he_k_12));
    j2.insert("he_singlet_double_occ".into(), JVal::Num(p2.he_singlet_double_occ));
    j2.insert("he_triplet_double_occ".into(), JVal::Num(p2.he_triplet_double_occ));
    j2.insert("h2_plus_r_eq".into(), JVal::UInt(p2.h2_plus_r_eq));
    j2.insert("h2_plus_e_eq".into(), JVal::Num(p2.h2_plus_e_eq));
    j2.insert("h2_plus_dissociation_energy".into(), JVal::Num(p2.h2_plus_dissociation_energy));
    j2.insert("h2_plus_inner_wall_barrier".into(), JVal::Num(p2.h2_plus_inner_wall_barrier));
    j2.insert("h2_plus_antibond_gap_eq".into(), JVal::Num(p2.h2_plus_antibond_gap_eq));
    j2.insert("h2_r_eq".into(), JVal::UInt(p2.h2_r_eq));
    j2.insert("h2_singlet_e_eq".into(), JVal::Num(p2.h2_singlet_e_eq));
    j2.insert("h2_rhf_e_eq".into(), JVal::Num(p2.h2_rhf_e_eq));
    j2.insert("h2_two_h_threshold".into(), JVal::Num(p2.h2_two_h_threshold));
    j2.insert("h2_singlet_dissociation_energy".into(), JVal::Num(p2.h2_singlet_dissociation_energy));
    j2.insert("h2_singlet_inner_wall_barrier".into(), JVal::Num(p2.h2_singlet_inner_wall_barrier));
    j2.insert("h2_triplet_is_unbound".into(), JVal::Bool(p2.h2_triplet_is_unbound));
    j2.insert("h2_triplet_min_above_two_h".into(), JVal::Num(p2.h2_triplet_min_above_two_h));
    j2.insert("h2_singlet_triplet_split_eq".into(), JVal::Num(p2.h2_singlet_triplet_split_eq));
    j2.insert("h2_rhf_static_corr_error_far".into(), JVal::Num(p2.h2_rhf_static_corr_error_far));
    j2.insert("h2_d4_r3_rotational_anisotropy".into(), JVal::Num(p2.h2_d4_r3_rotational_anisotropy));
    j2.insert("h2_z3_r3_rotational_anisotropy".into(), JVal::Num(p2.h2_z3_r3_rotational_anisotropy));
    j2.insert("h2_d4_r3_isotropy_gain_over_z3".into(), JVal::Num(p2.h2_d4_r3_isotropy_gain_over_z3));
    j2.insert("h2_d4_axial_vs_diag_bind_diff".into(), JVal::Num(p2.h2_d4_axial_vs_diag_bind_diff));
    j2.insert("h2_z3_axial_vs_diag_bind_diff".into(), JVal::Num(p2.h2_z3_axial_vs_diag_bind_diff));

    let j_curve: Vec<JVal> = p2
        .curve
        .iter()
        .map(|pt| {
            let mut cm = BTreeMap::new();
            cm.insert("r".into(), JVal::UInt(pt.r));
            cm.insert("e_h2_plus_bonding".into(), JVal::Num(pt.e_h2_plus_bonding));
            cm.insert("e_h2_plus_antibonding".into(), JVal::Num(pt.e_h2_plus_antibonding));
            cm.insert("e_h2_rhf".into(), JVal::Num(pt.e_h2_rhf));
            cm.insert("e_h2_rhf_bare".into(), JVal::Num(pt.e_h2_rhf_bare));
            cm.insert("h2_rhf_commutator_err".into(), JVal::Num(pt.h2_rhf_commutator_err));
            cm.insert("e_h2_fci_singlet".into(), JVal::Num(pt.e_h2_fci_singlet));
            cm.insert("e_h2_fci_triplet".into(), JVal::Num(pt.e_h2_fci_triplet));
            cm.insert("h2_corr_energy".into(), JVal::Num(pt.h2_corr_energy));
            cm.insert("h2_singlet_double_occ".into(), JVal::Num(pt.h2_singlet_double_occ));
            cm.insert("h2_triplet_double_occ".into(), JVal::Num(pt.h2_triplet_double_occ));
            JVal::Obj(cm)
        })
        .collect();
    j2.insert("curve".into(), JVal::Arr(j_curve));

    let j_orients: Vec<JVal> = p2
        .orientations
        .iter()
        .map(|o| {
            let mut om = BTreeMap::new();
            om.insert("label".into(), JVal::Str(o.label.clone()));
            om.insert("dx".into(), JVal::UInt(o.dx));
            om.insert("dy".into(), JVal::UInt(o.dy));
            om.insert("dz".into(), JVal::UInt(o.dz));
            om.insert("euclid_r".into(), JVal::Num(o.euclid_r));
            om.insert("e_d4_singlet".into(), JVal::Num(o.e_d4_singlet));
            om.insert("e_z3_singlet".into(), JVal::Num(o.e_z3_singlet));
            om.insert("bind_d4".into(), JVal::Num(o.bind_d4));
            om.insert("bind_z3".into(), JVal::Num(o.bind_z3));
            JVal::Obj(om)
        })
        .collect();
    j2.insert("orientations".into(), JVal::Arr(j_orients));
    root.insert("part2_full_3d_atoms".into(), JVal::Obj(j2));

    // Epistemic ledger
    let mut el = BTreeMap::new();
    el.insert("part1_genuine_3_pow_n_tensor_product_ttn".into(), JVal::Bool(true));
    el.insert("part1_zero_direct_sum_shortcut".into(), JVal::Bool(true));
    el.insert("part2_full_3d_d4_two_electron_fci_eliminates_1d_slice".into(), JVal::Bool(true));
    el.insert("part2_unified_g_coul_across_h_he_h2plus_h2".into(), JVal::Bool(true));
    el.insert("zero_external_slater_or_cornell_fit".into(), JVal::Bool(true));
    el.insert("zero_prng_strictly_deterministic".into(), JVal::Bool(true));
    el.insert("continuum_infinite_volume_limit_derived_analytically".into(), JVal::Bool(false));
    root.insert("epistemic_ledger".into(), JVal::Obj(el));

    let mut s = fmt_json(&JVal::Obj(root), 0);
    s.push('\n');
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mode = if smoke { "smoke" } else { "full" };

    let out_path = args
        .windows(2)
        .find(|w| w[0] == "--out")
        .map(|w| PathBuf::from(&w[1]))
        .unwrap_or_else(|| {
            PathBuf::from(if smoke {
                "results-smoke.json"
            } else {
                "results-full.json"
            })
        });

    let t0 = Instant::now();
    let p1 = run_part1_many_body_ttn(smoke);
    let t1 = t0.elapsed().as_secs_f64() * 1000.0;
    let p2 = run_part2_full_3d_atoms(smoke, None, true);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_results(mode, wall_ms, &p1, &p2);
    fs::write(&out_path, &json).expect("write results JSON");
    println!(
        "[many-body-ttn-3d-atoms-rust] mode={} wall={:.1} ms (p1={:.1} ms, p2={:.1} ms) wrote {}",
        mode,
        wall_ms,
        t1,
        wall_ms - t1,
        out_path.display()
    );
    for s in &p1.suites {
        let best = s.runs.last().unwrap();
        println!(
            "  TTN N={:<2} (3^N={:<5}) E0={:.9} gap={:.6} | chi={:<2} err={:.3e} temple_w={:.3e} S_vN={:.6} (chi1 S={:.2e}) comp={:.2}x",
            s.n_sites,
            s.hilbert_dim,
            s.e0_exact,
            s.gap_exact,
            best.chi,
            best.e0_err,
            best.e0_ttn_full_eval - best.temple_lower_bound,
            best.schmidt_entropy_central,
            s.product_chi1_control.schmidt_entropy_central,
            best.compression_ratio
        );
    }
    println!(
        "  3D D4 (L={}, g={}) H_1s={:.6} He+_1s={:.6} He_FCI={:.6} He_RHF={:.6} IE1(He)={:.6} Hund={:.6} K12={:.6}",
        p2.lattice_side,
        p2.g_coul_unified,
        p2.h_d4_e_1s,
        p2.he_plus_e_1s,
        p2.he_fci_1s2_singlet_energy,
        p2.he_rhf_1s2_energy,
        p2.he_first_ionization_energy,
        p2.he_hund_ortho_para_split,
        p2.he_k_12
    );
    println!(
        "  3D D4 H2+ R_eq={} De={:.6} | H2 R_eq={} De={:.6} wall={:.6} trip_unbound={} min_trip_above_2H={:.6} RHF_static_err_far={:.6} D4_r3_gain={:.2}x",
        p2.h2_plus_r_eq,
        p2.h2_plus_dissociation_energy,
        p2.h2_r_eq,
        p2.h2_singlet_dissociation_energy,
        p2.h2_singlet_inner_wall_barrier,
        p2.h2_triplet_is_unbound,
        p2.h2_triplet_min_above_two_h,
        p2.h2_rhf_static_corr_error_far,
        p2.h2_d4_r3_isotropy_gain_over_z3
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_n4_ed_matches_dense_81x81() {
        let dim = pow3(4);
        let diag = build_z3_clock_diag(4, J_CLOCK, G_CHIRAL);
        let mut h_dense = vec![0.0_f64; dim * dim];
        let mut unit = vec![0.0_f64; dim];
        let mut out = vec![0.0_f64; dim];
        for col in 0..dim {
            unit.fill(0.0);
            unit[col] = 1.0;
            apply_z3_clock_full(4, H_TRANSVERSE, &diag, &unit, &mut out);
            for row in 0..dim {
                h_dense[row * dim + col] = out[row];
            }
        }
        let (evals, _) = symmetric_eigen(&h_dense, dim);
        let ed = solve_full_3pow_n_ed(4, H_TRANSVERSE, &diag);
        assert!((ed.e0 - evals[0]).abs() < 1e-12);
        assert!((ed.e1 - evals[1]).abs() < 1e-12);
        assert!(ed.res0 < 1e-12 && ed.res1 < 1e-12);
    }

    #[test]
    fn test_3d_dft_eri_matches_real_space_double_sum_l4() {
        let l = 4usize;
        let k = build_3d_gauss_coulomb_kernel(l, StencilKind::D4Projected);
        let nuc = [(0usize, 0usize, 0usize, 1.0)];
        let v_ext = build_nuc_potential(&k, G_COUL_3D, &nuc);
        let (_, orbs, _, _) =
            solve_3d_one_body_block_lanczos(l, StencilKind::D4Projected, &v_ext, 3, &nuc);
        let eri_dft = compute_3d_eri_tensor(l, &k, G_COUL_3D, &orbs);
        let m = orbs.len();
        let n3 = l * l * l;
        for p in 0..m {
            for q in 0..m {
                for r in 0..m {
                    for s in 0..m {
                        let mut direct = 0.0_f64;
                        for x in 0..l {
                            for y in 0..l {
                                for z in 0..l {
                                    let ix = (x * l + y) * l + z;
                                    let rho1 = orbs[p][ix] * orbs[q][ix];
                                    for x2 in 0..l {
                                        let dx = (x + l - x2) % l;
                                        for y2 in 0..l {
                                            let dy = (y + l - y2) % l;
                                            for z2 in 0..l {
                                                let dz = (z + l - z2) % l;
                                                let iy = (x2 * l + y2) * l + z2;
                                                let v = k.v_real[(dx * l + dy) * l + dz];
                                                direct += rho1 * v * orbs[r][iy] * orbs[s][iy];
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        direct *= G_COUL_3D;
                        let val = eri_dft[((p * m + q) * m + r) * m + s];
                        assert!(
                            (val - direct).abs() < 1e-11,
                            "ERI mismatch ({},{},{},{}): dft={} direct={} n3={}",
                            p,
                            q,
                            r,
                            s,
                            val,
                            direct,
                            n3
                        );
                    }
                }
            }
        }
    }

    #[test]
    fn test_part1_many_body_ttn_convergence_and_temple_bounds() {
        let p1 = run_part1_many_body_ttn(false);
        assert!(p1.many_body_3_pow_n_tensor_product);
        assert!(p1.all_suites_verified);
        for s in &p1.suites {
            assert!(
                s.ed_res0 < 1e-11 && s.ed_res1 < 1e-11,
                "N={} ED residuals too large: res0={:.3e}, res1={:.3e}",
                s.n_sites,
                s.ed_res0,
                s.ed_res1
            );
        }
        assert!(p1.max_isometry_err_all < 1e-12);
        assert!(p1.max_tree_vs_full_consistency < 1e-11);
        assert!(p1.n10_chi18_err < 1e-6, "N=10 chi=18 err={}", p1.n10_chi18_err);
        assert!(p1.n10_chi18_schmidt_entropy > 0.05);
        assert!(p1.n10_chi1_schmidt_entropy < 1e-14);
        assert!(p1.n10_chi12_compression_ratio > 10.0);
    }

    #[test]
    fn test_part2_full_3d_d4_atoms_and_molecules() {
        let p2 = run_part2_full_3d_atoms(false, None, true);
        assert!(p2.d4_gauss_residual < 1e-14);
        assert!(p2.z3_gauss_residual < 1e-14);
        assert!(p2.max_core_residual < 1e-11, "core res={:.3e}", p2.max_core_residual);
        assert!(p2.max_all_orbital_residual < 1e-11, "all orb res={:.3e}", p2.max_all_orbital_residual);
        assert!(p2.max_rhf_commutator_err < 1e-11, "rhf comm={:.3e}", p2.max_rhf_commutator_err);
        assert!(p2.all_rhf_variational_bounds_hold);
        for pt in &p2.curve {
            assert!(pt.e_h2_rhf <= pt.e_h2_rhf_bare + 1e-12, "R={} RHF > bare", pt.r);
            assert!(pt.e_h2_fci_singlet <= pt.e_h2_rhf + 1e-12, "R={} FCI > RHF", pt.r);
            assert!(pt.h2_rhf_commutator_err < 1e-11, "R={} comm={:.3e}", pt.r, pt.h2_rhf_commutator_err);
        }
        assert!(p2.d4_pot_isotropy_gain_over_z3 > 8.0);
        assert!(p2.h_d4_e_1s < p2.h_d4_e_2s && p2.h_d4_e_2s < p2.h_d4_e_2p && p2.h_d4_e_2p < 0.0);
        assert!(p2.he_fci_1s2_singlet_energy < p2.he_rhf_1s2_energy);
        assert!(p2.he_fci_1s2_singlet_energy < p2.he_plus_e_1s);
        assert!(p2.he_first_ionization_energy > p2.h_d4_ionization_energy);
        assert!(p2.he_coulomb_repulsion_shift > 0.5);
        assert!(p2.he_hund_ortho_para_split > 0.01);
        assert!(p2.he_k_12 > 0.0);
        assert!(p2.he_singlet_double_occ > 0.01 && p2.he_triplet_double_occ == 0.0);
        assert!(p2.h2_plus_r_eq >= 1 && p2.h2_plus_dissociation_energy > 0.05);
        assert!(p2.h2_r_eq >= 1 && p2.h2_singlet_dissociation_energy > 0.025);
        assert!(p2.h2_singlet_inner_wall_barrier > 0.03);
        assert!(p2.h2_triplet_is_unbound);
        assert!(
            p2.h2_rhf_static_corr_error_far > 1.0 && p2.h2_rhf_static_corr_error_far < 2.5,
            "RHF static corr far={}",
            p2.h2_rhf_static_corr_error_far
        );
        assert!(p2.h2_d4_r3_isotropy_gain_over_z3 > 10.0);
    }

    #[test]
    fn test_part2_smoke_mode() {
        let p2 = run_part2_full_3d_atoms(true, None, true);
        assert_eq!(p2.lattice_side, 8);
        assert!(p2.d4_gauss_residual < 1e-14);
        assert!(p2.max_core_residual < 1e-11);
        assert!(p2.max_all_orbital_residual < 1e-11);
        assert!(p2.max_rhf_commutator_err < 1e-11);
        assert!(p2.all_rhf_variational_bounds_hold);
        assert!(p2.he_fci_1s2_singlet_energy < p2.he_plus_e_1s);
        assert!(p2.he_hund_ortho_para_split > 0.01);
        assert!(p2.h2_r_eq >= 1 && p2.h2_singlet_dissociation_energy > 0.025);
        assert!(p2.h2_triplet_is_unbound);
    }
}
