#![forbid(unsafe_code)]
#![deny(warnings)]

use std::env;
use std::f64::consts::{FRAC_PI_2, PI};
use std::fs;
use std::path::Path;
use std::time::Instant;

// =================================================================================================
// 0. COMPLEX ARITHMETIC & SELF-CERTIFYING COMPLEX HERMITIAN JACOBI EIGENSOLVER
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

const C_ZERO: C64 = C64 { re: 0.0, im: 0.0 };
const C_ONE: C64 = C64 { re: 1.0, im: 0.0 };

#[inline]
fn c_add(a: C64, b: C64) -> C64 {
    C64 {
        re: a.re + b.re,
        im: a.im + b.im,
    }
}

#[inline]
fn c_sub(a: C64, b: C64) -> C64 {
    C64 {
        re: a.re - b.re,
        im: a.im - b.im,
    }
}

#[inline]
fn c_mul(a: C64, b: C64) -> C64 {
    C64 {
        re: a.re * b.re - a.im * b.im,
        im: a.re * b.im + a.im * b.re,
    }
}

#[inline]
fn c_conj(a: C64) -> C64 {
    C64 {
        re: a.re,
        im: -a.im,
    }
}

#[inline]
fn c_scale(s: f64, a: C64) -> C64 {
    C64 {
        re: s * a.re,
        im: s * a.im,
    }
}

#[inline]
fn c_abs_sq(a: C64) -> f64 {
    a.re * a.re + a.im * a.im
}

#[inline]
fn c_abs(a: C64) -> f64 {
    a.re.hypot(a.im)
}

#[inline]
fn c_exp_i(theta: f64) -> C64 {
    C64 {
        re: theta.cos(),
        im: theta.sin(),
    }
}

fn state_norm_sq(psi: &[C64]) -> f64 {
    psi.iter().map(|a| c_abs_sq(*a)).sum()
}

struct EigenResult {
    eigenvalues: Vec<f64>,
    eigenvectors: Vec<Vec<C64>>,
    eigen_residual: f64,
    unitary_error: f64,
}

fn diagonalize_hermitian(mat: &[Vec<C64>], max_sweeps: usize) -> EigenResult {
    let n = mat.len();
    let mut a = vec![vec![C_ZERO; n]; n];
    let mut v = vec![vec![C_ZERO; n]; n];
    for i in 0..n {
        for j in 0..n {
            if i == j {
                a[i][j] = C64 {
                    re: mat[i][j].re,
                    im: 0.0,
                };
                v[i][j] = C_ONE;
            } else {
                let hij = mat[i][j];
                let hji = c_conj(mat[j][i]);
                a[i][j] = C64 {
                    re: 0.5 * (hij.re + hji.re),
                    im: 0.5 * (hij.im + hji.im),
                };
            }
        }
    }

    for _ in 0..max_sweeps {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let hpq = a[p][q];
                let r = c_abs(hpq);
                if r > max_off {
                    max_off = r;
                }
                if r <= 1e-15 {
                    continue;
                }
                let hpp = a[p][p].re;
                let hqq = a[q][q].re;
                let e_phi = C64 {
                    re: hpq.re / r,
                    im: hpq.im / r,
                };
                let e_phi_conj = C64 {
                    re: e_phi.re,
                    im: -e_phi.im,
                };

                let tau = (hqq - hpp) / (2.0 * r);
                let sign = if tau >= 0.0 { 1.0 } else { -1.0 };
                let t = sign / (tau.abs() + 1.0_f64.hypot(tau));
                let c = 1.0 / 1.0_f64.hypot(t);
                let s = t * c;

                let sc = c_scale(s, e_phi);
                let sc_conj = c_scale(s, e_phi_conj);

                a[p][p] = C64 {
                    re: hpp - t * r,
                    im: 0.0,
                };
                a[q][q] = C64 {
                    re: hqq + t * r,
                    im: 0.0,
                };
                a[p][q] = C_ZERO;
                a[q][p] = C_ZERO;

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let hkp = a[k][p];
                    let hkq = a[k][q];
                    let new_kp = c_sub(c_scale(c, hkp), c_mul(sc_conj, hkq));
                    let new_kq = c_add(c_mul(sc, hkp), c_scale(c, hkq));
                    a[k][p] = new_kp;
                    a[p][k] = c_conj(new_kp);
                    a[k][q] = new_kq;
                    a[q][k] = c_conj(new_kq);
                }

                for row in v.iter_mut().take(n) {
                    let vkp = row[p];
                    let vkq = row[q];
                    row[p] = c_sub(c_scale(c, vkp), c_mul(sc_conj, vkq));
                    row[q] = c_add(c_mul(sc, vkp), c_scale(c, vkq));
                }
            }
        }
        if max_off <= 1e-15 {
            break;
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i][i]
            .re
            .partial_cmp(&a[j][j].re)
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    let mut eigenvalues = Vec::with_capacity(n);
    let mut eigenvectors = vec![vec![C_ZERO; n]; n];
    for (col, &src) in order.iter().enumerate() {
        eigenvalues.push(a[src][src].re);
        for row in 0..n {
            eigenvectors[row][col] = v[row][src];
        }
    }

    let mut eig_err2 = 0.0_f64;
    let mut unit_err2 = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let mut hv = C_ZERO;
            let mut vdv = C_ZERO;
            for k in 0..n {
                hv = c_add(hv, c_mul(mat[i][k], eigenvectors[k][j]));
                vdv = c_add(vdv, c_mul(c_conj(eigenvectors[k][i]), eigenvectors[k][j]));
            }
            let ev = c_scale(eigenvalues[j], eigenvectors[i][j]);
            eig_err2 += c_abs_sq(c_sub(hv, ev));
            let target = if i == j { 1.0 } else { 0.0 };
            unit_err2 += (vdv.re - target) * (vdv.re - target) + vdv.im * vdv.im;
        }
    }

    EigenResult {
        eigenvalues,
        eigenvectors,
        eigen_residual: eig_err2.sqrt(),
        unitary_error: unit_err2.sqrt(),
    }
}

fn entropy_bits_from_eigenvalues(evals: &[f64]) -> f64 {
    let mut h = 0.0_f64;
    for &lam in evals {
        if lam > 1e-15 {
            h -= lam * lam.log2();
        }
    }
    h
}

fn entropy_bits_from_hermitian(rho: &[Vec<C64>]) -> f64 {
    if rho.len() <= 1 {
        return 0.0;
    }
    let eig = diagonalize_hermitian(rho, 120);
    entropy_bits_from_eigenvalues(&eig.eigenvalues)
}

fn pure_bipartite_entropy_bits(
    psi: &[C64],
    dim_a: usize,
    dim_b: usize,
    force_side: Option<char>,
) -> f64 {
    let use_a = match force_side {
        Some('A') => true,
        Some('B') => false,
        _ => dim_a <= dim_b,
    };
    if use_a {
        if dim_a <= 1 {
            return 0.0;
        }
        let mut rho_a = vec![vec![C_ZERO; dim_a]; dim_a];
        for i in 0..dim_a {
            for j in i..dim_a {
                let mut sum = C_ZERO;
                let base_i = i * dim_b;
                let base_j = j * dim_b;
                for b in 0..dim_b {
                    sum = c_add(sum, c_mul(psi[base_i + b], c_conj(psi[base_j + b])));
                }
                rho_a[i][j] = sum;
                if i != j {
                    rho_a[j][i] = c_conj(sum);
                }
            }
        }
        entropy_bits_from_hermitian(&rho_a)
    } else {
        if dim_b <= 1 {
            return 0.0;
        }
        let mut rho_b = vec![vec![C_ZERO; dim_b]; dim_b];
        for i in 0..dim_b {
            for j in i..dim_b {
                let mut sum = C_ZERO;
                for a in 0..dim_a {
                    sum = c_add(sum, c_mul(psi[a * dim_b + i], c_conj(psi[a * dim_b + j])));
                }
                rho_b[i][j] = sum;
                if i != j {
                    rho_b[j][i] = c_conj(sum);
                }
            }
        }
        entropy_bits_from_hermitian(&rho_b)
    }
}

fn subset_entropy_bits(
    psi: &[C64],
    d: usize,
    total_regs: usize,
    subset_regs: &[usize],
    force_side: Option<char>,
) -> f64 {
    let mut in_a = vec![false; total_regs];
    for &r in subset_regs {
        in_a[r] = true;
    }
    let mut regs_a = Vec::new();
    let mut regs_b = Vec::new();
    for (r, &flag) in in_a.iter().enumerate() {
        if flag {
            regs_a.push(r);
        } else {
            regs_b.push(r);
        }
    }
    let dim_a = d.pow(regs_a.len() as u32);
    let dim_b = d.pow(regs_b.len() as u32);
    if dim_a <= 1 || dim_b <= 1 {
        return 0.0;
    }

    let mut reordered = vec![C_ZERO; dim_a * dim_b];
    let mut digits = vec![0usize; total_regs];
    for (idx, &amp) in psi.iter().enumerate() {
        let mut rem = idx;
        for r in (0..total_regs).rev() {
            digits[r] = rem % d;
            rem /= d;
        }
        let mut idx_a = 0usize;
        for &r in &regs_a {
            idx_a = idx_a * d + digits[r];
        }
        let mut idx_b = 0usize;
        for &r in &regs_b {
            idx_b = idx_b * d + digits[r];
        }
        reordered[idx_a * dim_b + idx_b] = amp;
    }

    pure_bipartite_entropy_bits(&reordered, dim_a, dim_b, force_side)
}

// =================================================================================================
// 1. PART 1: AUTONOMOUS RULE-GROWN QUANTUM DARWINISM
// =================================================================================================

struct DarwinismPoint {
    k: usize,
    fraction: f64,
    h_s: f64,
    h_fk: f64,
    h_sfk: f64,
    mutual_info: f64,
    holevo_pointer: f64,
    classical_opt: f64,
    discord_pointer: f64,
    discord_opt: f64,
    subset_mean_mutual_info: Option<f64>,
}

struct DarwinismRegime {
    name: String,
    d_s: usize,
    branches_m: usize,
    theta_rad: f64,
    g_cross: f64,
    norm_drift: f64,
    gate_max_unit_err: f64,
    schmidt_purity_check_err: f64,
    max_conservation_err: f64,
    h_s: f64,
    delta_threshold: f64,
    k_delta: usize,
    redundancy_r_delta: f64,
    points: Vec<DarwinismPoint>,
}

fn apply_single_qubit_gate(
    psi: &mut [C64],
    total_qubits: usize,
    target: usize,
    u00: C64,
    u01: C64,
    u10: C64,
    u11: C64,
) {
    let bit = 1usize << (total_qubits - 1 - target);
    let n = psi.len();
    for i in 0..n {
        if (i & bit) != 0 {
            continue;
        }
        let j = i | bit;
        let a0 = psi[i];
        let a1 = psi[j];
        psi[i] = c_add(c_mul(u00, a0), c_mul(u01, a1));
        psi[j] = c_add(c_mul(u10, a0), c_mul(u11, a1));
    }
}

fn apply_controlled_ry_qubit(
    psi: &mut [C64],
    total_qubits: usize,
    control: usize,
    target: usize,
    theta: f64,
) -> f64 {
    let c_bit = 1usize << (total_qubits - 1 - control);
    let t_bit = 1usize << (total_qubits - 1 - target);
    let ct = theta.cos();
    let st = theta.sin();
    let n = psi.len();
    for i in 0..n {
        if (i & c_bit) == 0 || (i & t_bit) != 0 {
            continue;
        }
        let j = i | t_bit;
        let a0 = psi[i];
        let a1 = psi[j];
        psi[i] = C64 {
            re: ct * a0.re - st * a1.re,
            im: ct * a0.im - st * a1.im,
        };
        psi[j] = C64 {
            re: st * a0.re + ct * a1.re,
            im: st * a0.im + ct * a1.im,
        };
    }
    (ct * ct + st * st - 1.0).abs()
}

fn apply_two_qubit_crosstalk_gate(
    psi: &mut [C64],
    total_qubits: usize,
    q1: usize,
    q2: usize,
    g: f64,
) -> f64 {
    let b1 = 1usize << (total_qubits - 1 - q1);
    let b2 = 1usize << (total_qubits - 1 - q2);
    let cg = g.cos();
    let sg = g.sin();
    let cz_phase = c_exp_i(g);
    let n = psi.len();
    for i in 0..n {
        if (i & b1) != 0 || (i & b2) != 0 {
            continue;
        }
        let i00 = i;
        let i01 = i | b2;
        let i10 = i | b1;
        let i11 = i | b1 | b2;
        let a00 = psi[i00];
        let a01 = psi[i01];
        let a10 = psi[i10];
        let a11 = psi[i11];
        let n00 = C64 {
            re: cg * a00.re + sg * a11.im,
            im: cg * a00.im - sg * a11.re,
        };
        let n11_raw = C64 {
            re: cg * a11.re + sg * a00.im,
            im: cg * a11.im - sg * a00.re,
        };
        let n01 = C64 {
            re: cg * a01.re + sg * a10.im,
            im: cg * a01.im - sg * a10.re,
        };
        let n10 = C64 {
            re: cg * a10.re + sg * a01.im,
            im: cg * a10.im - sg * a01.re,
        };
        psi[i00] = n00;
        psi[i01] = n01;
        psi[i10] = n10;
        psi[i11] = c_mul(cz_phase, n11_raw);
    }
    (cg * cg + sg * sg - 1.0)
        .abs()
        .max((c_abs_sq(cz_phase) - 1.0).abs())
}

fn apply_cnot_and_cphase(
    psi: &mut [C64],
    total_qubits: usize,
    ctrl: usize,
    targ: usize,
    phi: f64,
) -> f64 {
    let c_bit = 1usize << (total_qubits - 1 - ctrl);
    let t_bit = 1usize << (total_qubits - 1 - targ);
    let ph = c_exp_i(phi);
    let n = psi.len();
    for i in 0..n {
        if (i & c_bit) == 0 || (i & t_bit) != 0 {
            continue;
        }
        let j = i | t_bit;
        let a0 = psi[i];
        let a1 = psi[j];
        psi[i] = a1;
        psi[j] = c_mul(ph, a0);
    }
    (c_abs_sq(ph) - 1.0).abs()
}

fn apply_qutrit_sum3_gate(psi: &mut [C64], total_qutrits: usize, control: usize, target: usize) {
    let stride_c = 3usize.pow((total_qutrits - 1 - control) as u32);
    let stride_t = 3usize.pow((total_qutrits - 1 - target) as u32);
    let mut out = psi.to_vec();
    for (idx, &amp) in psi.iter().enumerate() {
        let s = (idx / stride_c) % 3;
        let b = (idx / stride_t) % 3;
        let b_new = (b + s) % 3;
        let dst = idx + b_new * stride_t - b * stride_t;
        out[dst] = amp;
    }
    psi.copy_from_slice(&out);
}

fn conditional_entropy_for_basis(
    psi: &[C64],
    d: usize,
    branches_m: usize,
    k: usize,
    basis: &[Vec<C64>],
) -> f64 {
    let dim_fk = d.pow(k as u32);
    let dim_ep = d.pow((branches_m - k) as u32);
    let dim_e = dim_fk * dim_ep;
    let mut h_cond = 0.0_f64;
    for u in basis.iter().take(d) {
        let mut cond_vec = vec![C_ZERO; dim_e];
        let mut p_a = 0.0_f64;
        for (e_idx, slot) in cond_vec.iter_mut().enumerate().take(dim_e) {
            let mut amp = C_ZERO;
            for (s, &u_s) in u.iter().enumerate().take(d) {
                amp = c_add(amp, c_mul(c_conj(u_s), psi[s * dim_e + e_idx]));
            }
            *slot = amp;
            p_a += c_abs_sq(amp);
        }
        if p_a <= 1e-15 {
            continue;
        }
        let inv_sqrt_p = 1.0 / p_a.sqrt();
        for slot in &mut cond_vec {
            *slot = c_scale(inv_sqrt_p, *slot);
        }
        let h_a = pure_bipartite_entropy_bits(&cond_vec, dim_fk, dim_ep, None);
        h_cond += p_a * h_a;
    }
    h_cond
}

fn optimize_qubit_classical_correlation(
    psi: &[C64],
    branches_m: usize,
    k: usize,
    h_fk: f64,
    theta_steps: usize,
    phi_steps: usize,
) -> (f64, f64) {
    let ptr_basis = vec![vec![C_ONE, C_ZERO], vec![C_ZERO, C_ONE]];
    let h_cond_ptr = conditional_entropy_for_basis(psi, 2, branches_m, k, &ptr_basis);
    let holevo_pointer = (h_fk - h_cond_ptr).max(0.0);

    let mut min_cond = h_cond_ptr;
    for it in 1..=theta_steps {
        let theta = 0.5 * PI * (it as f64) / (theta_steps as f64);
        let ct = (0.5 * theta).cos();
        let st = (0.5 * theta).sin();
        for ip in 0..phi_steps {
            let phi = 2.0 * PI * (ip as f64) / (phi_steps as f64);
            let ep = c_exp_i(phi);
            let basis = vec![
                vec![C64 { re: ct, im: 0.0 }, c_scale(st, ep)],
                vec![C64 { re: st, im: 0.0 }, c_scale(-ct, ep)],
            ];
            let h_cond = conditional_entropy_for_basis(psi, 2, branches_m, k, &basis);
            if h_cond < min_cond {
                min_cond = h_cond;
            }
        }
    }
    let classical_opt = (h_fk - min_cond).max(0.0);
    (holevo_pointer, classical_opt)
}

fn enumerate_combinations(m: usize, k: usize) -> Vec<Vec<usize>> {
    fn dfs(start: usize, m: usize, k: usize, cur: &mut Vec<usize>, out: &mut Vec<Vec<usize>>) {
        if cur.len() == k {
            out.push(cur.clone());
            return;
        }
        let limit = m - (k - cur.len()) + 1;
        for i in start..=limit {
            cur.push(i);
            dfs(i + 1, m, k, cur, out);
            cur.pop();
        }
    }
    let mut out = Vec::new();
    let mut cur = Vec::new();
    dfs(1, m, k, &mut cur, &mut out);
    out
}

#[allow(clippy::too_many_arguments)]
fn analyze_darwinism_state(
    name: &str,
    psi: &[C64],
    d_s: usize,
    branches_m: usize,
    theta_rad: f64,
    g_cross: f64,
    gate_max_unit_err: f64,
    bloch_theta_steps: usize,
    bloch_phi_steps: usize,
    compute_all_subsets: bool,
) -> DarwinismRegime {
    let total_regs = 1 + branches_m;
    let norm_drift = (state_norm_sq(psi) - 1.0).abs();
    let h_s = subset_entropy_bits(psi, d_s, total_regs, &[0], None);

    let schmidt_purity_check_err = if branches_m >= 2 {
        let h_direct = subset_entropy_bits(psi, d_s, total_regs, &[0, 1], Some('A'));
        let h_comp = subset_entropy_bits(psi, d_s, total_regs, &[0, 1], Some('B'));
        (h_direct - h_comp).abs()
    } else {
        0.0
    };

    let ptr_basis_3 = vec![
        vec![C_ONE, C_ZERO, C_ZERO],
        vec![C_ZERO, C_ONE, C_ZERO],
        vec![C_ZERO, C_ZERO, C_ONE],
    ];
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let w1 = c_exp_i(2.0 * PI / 3.0);
    let w2 = c_exp_i(4.0 * PI / 3.0);
    let qft_basis_3 = vec![
        vec![c_scale(inv_s3, C_ONE), c_scale(inv_s3, C_ONE), c_scale(inv_s3, C_ONE)],
        vec![c_scale(inv_s3, C_ONE), c_scale(inv_s3, w1), c_scale(inv_s3, w2)],
        vec![c_scale(inv_s3, C_ONE), c_scale(inv_s3, w2), c_scale(inv_s3, w1)],
    ];

    let mut points = Vec::with_capacity(branches_m);
    for k in 1..=branches_m {
        let fk_regs: Vec<usize> = (1..=k).collect();
        let mut sfk_regs = Vec::with_capacity(k + 1);
        sfk_regs.push(0);
        sfk_regs.extend(1..=k);

        let h_fk = subset_entropy_bits(psi, d_s, total_regs, &fk_regs, None);
        let h_sfk = subset_entropy_bits(psi, d_s, total_regs, &sfk_regs, None);
        let mutual_info = (h_s + h_fk - h_sfk).max(0.0);

        let (holevo_pointer, classical_opt) = if d_s == 2 {
            optimize_qubit_classical_correlation(
                psi,
                branches_m,
                k,
                h_fk,
                bloch_theta_steps,
                bloch_phi_steps,
            )
        } else {
            let h_cond_ptr = conditional_entropy_for_basis(psi, 3, branches_m, k, &ptr_basis_3);
            let hp = (h_fk - h_cond_ptr).max(0.0);
            let h_cond_qft = conditional_entropy_for_basis(psi, 3, branches_m, k, &qft_basis_3);
            let hq = (h_fk - h_cond_qft).max(0.0);
            (hp, hp.max(hq))
        };

        let subset_mean_mutual_info = if compute_all_subsets {
            let combos = enumerate_combinations(branches_m, k);
            let mut acc = 0.0_f64;
            for comb in &combos {
                let h_sub_f = subset_entropy_bits(psi, d_s, total_regs, comb, None);
                let mut sub_sf = Vec::with_capacity(comb.len() + 1);
                sub_sf.push(0);
                sub_sf.extend(comb.iter().copied());
                let h_sub_sf = subset_entropy_bits(psi, d_s, total_regs, &sub_sf, None);
                acc += (h_s + h_sub_f - h_sub_sf).max(0.0);
            }
            Some(acc / (combos.len() as f64))
        } else {
            None
        };

        points.push(DarwinismPoint {
            k,
            fraction: (k as f64) / (branches_m as f64),
            h_s,
            h_fk,
            h_sfk,
            mutual_info,
            holevo_pointer,
            classical_opt,
            discord_pointer: (mutual_info - holevo_pointer).max(0.0),
            discord_opt: (mutual_info - classical_opt).max(0.0),
            subset_mean_mutual_info,
        });
    }

    let mut max_conservation_err = 0.0_f64;
    for k in 1..branches_m {
        let comp_regs: Vec<usize> = ((k + 1)..=branches_m).collect();
        let mut comp_sf = Vec::with_capacity(comp_regs.len() + 1);
        comp_sf.push(0);
        comp_sf.extend(comp_regs.iter().copied());
        let h_comp_f = subset_entropy_bits(psi, d_s, total_regs, &comp_regs, None);
        let h_comp_sf = subset_entropy_bits(psi, d_s, total_regs, &comp_sf, None);
        let i_comp = h_s + h_comp_f - h_comp_sf;
        let err = (points[k - 1].mutual_info + i_comp - 2.0 * h_s).abs();
        if err > max_conservation_err {
            max_conservation_err = err;
        }
    }

    let delta_threshold = 0.05;
    let mut k_delta = branches_m;
    for pt in &points {
        let val = pt.subset_mean_mutual_info.unwrap_or(pt.mutual_info);
        if val >= (1.0 - delta_threshold) * h_s - 1e-12 {
            k_delta = pt.k;
            break;
        }
    }
    let redundancy_r_delta = (branches_m as f64) / (k_delta as f64);

    DarwinismRegime {
        name: name.to_string(),
        d_s,
        branches_m,
        theta_rad,
        g_cross,
        norm_drift,
        gate_max_unit_err,
        schmidt_purity_check_err,
        max_conservation_err,
        h_s,
        delta_threshold,
        k_delta,
        redundancy_r_delta,
        points,
    }
}

fn run_qubit_darwinism_case(
    name: &str,
    branches_m: usize,
    theta_rad: f64,
    g_cross: f64,
    scrambled: bool,
    bloch_theta_steps: usize,
    bloch_phi_steps: usize,
) -> DarwinismRegime {
    let total_qubits = 1 + branches_m;
    let dim = 1usize << total_qubits;
    let mut psi = vec![C_ZERO; dim];
    psi[0] = C64 {
        re: 0.65_f64.sqrt(),
        im: 0.0,
    };
    psi[1usize << branches_m] = c_scale(0.35_f64.sqrt(), c_exp_i(0.7));

    let mut gate_max_unit_err = 0.0_f64;
    if scrambled {
        let layers = 6usize;
        let strides = [1usize, 2, 3, 1, 2, 3];
        for l in 0..layers {
            for q in 0..total_qubits {
                let alpha = 0.713 * ((l + 1) as f64) + 1.197 * ((q + 1) as f64);
                let beta = 0.941 * ((l + 1) as f64) + 0.631 * ((q + 1) as f64);
                let gamma = 1.373 * ((l + 1) as f64) + 0.419 * ((q + 1) as f64);
                let cb = (0.5 * beta).cos();
                let sb = (0.5 * beta).sin();
                let e_plus = c_exp_i(0.5 * (alpha + gamma));
                let e_minus = c_exp_i(0.5 * (alpha - gamma));
                let u00 = c_scale(cb, c_conj(e_plus));
                let u01 = c_scale(-sb, c_conj(e_minus));
                let u10 = c_scale(sb, e_minus);
                let u11 = c_scale(cb, e_plus);
                apply_single_qubit_gate(&mut psi, total_qubits, q, u00, u01, u10, u11);
                let err = (c_abs_sq(u00) + c_abs_sq(u10) - 1.0).abs();
                if err > gate_max_unit_err {
                    gate_max_unit_err = err;
                }
            }
            let stride = strides[l % strides.len()];
            for q in 0..total_qubits {
                let targ = (q + stride) % total_qubits;
                let err = apply_cnot_and_cphase(
                    &mut psi,
                    total_qubits,
                    q,
                    targ,
                    1.0471975511965976 + 0.13 * (l as f64),
                );
                if err > gate_max_unit_err {
                    gate_max_unit_err = err;
                }
            }
        }
    } else {
        for m in 1..=branches_m {
            let err = apply_controlled_ry_qubit(&mut psi, total_qubits, 0, m, theta_rad);
            if err > gate_max_unit_err {
                gate_max_unit_err = err;
            }
        }
        if g_cross > 0.0 {
            let mut m = 1usize;
            while m < branches_m {
                let err = apply_two_qubit_crosstalk_gate(&mut psi, total_qubits, m, m + 1, g_cross);
                if err > gate_max_unit_err {
                    gate_max_unit_err = err;
                }
                m += 2;
            }
            let mut m2 = 2usize;
            while m2 < branches_m {
                let err =
                    apply_two_qubit_crosstalk_gate(&mut psi, total_qubits, m2, m2 + 1, g_cross);
                if err > gate_max_unit_err {
                    gate_max_unit_err = err;
                }
                m2 += 2;
            }
        }
    }

    analyze_darwinism_state(
        name,
        &psi,
        2,
        branches_m,
        theta_rad,
        g_cross,
        gate_max_unit_err,
        bloch_theta_steps,
        bloch_phi_steps,
        scrambled || g_cross > 0.0,
    )
}

fn run_qutrit_darwinism_case(branches_m: usize) -> DarwinismRegime {
    let total_qutrits = 1 + branches_m;
    let dim = 3usize.pow(total_qutrits as u32);
    let stride_s = 3usize.pow(branches_m as u32);
    let mut psi = vec![C_ZERO; dim];
    psi[0] = C64 {
        re: 0.5_f64.sqrt(),
        im: 0.0,
    };
    psi[stride_s] = c_scale(0.3_f64.sqrt(), c_exp_i(0.5));
    psi[2 * stride_s] = c_scale(0.2_f64.sqrt(), c_exp_i(-0.9));

    for m in 1..=branches_m {
        apply_qutrit_sum3_gate(&mut psi, total_qutrits, 0, m);
    }

    analyze_darwinism_state(
        "qutrit_ideal_sum3",
        &psi,
        3,
        branches_m,
        FRAC_PI_2,
        0.0,
        0.0,
        0,
        0,
        false,
    )
}

// =================================================================================================
// 2. PART 2: NON-AMENABLE KMS, FDT, JARZYNSKI-CROOKS, AND REAL-TIME RELAXATION
// =================================================================================================

struct KmsBetaReport {
    beta: f64,
    transitions_checked: usize,
    partition_func_mat_exp_diff: f64,
    max_rho_eig_off_diag: f64,
    max_spectral_kms_rel_err: f64,
    max_quantum_fdt_rel_err: f64,
    max_time_domain_kms_err: f64,
    asym_delta_f: f64,
    asym_mean_work: f64,
    asym_entropy_production: f64,
    asym_jarzynski_lhs: f64,
    asym_jarzynski_rhs: f64,
    asym_jarzynski_err: f64,
    asym_crooks_max_rel_err: f64,
    sym_jarzynski_lhs: f64,
    sym_jarzynski_err: f64,
    sym_crooks_max_rel_err: f64,
}

struct SurvivalReport {
    steps_t: usize,
    theta0: f64,
    theta_bulk: f64,
    tree_branching_b: usize,
    tree_depth_d_max: usize,
    tree_sites: usize,
    tree_wall_depth: usize,
    tree_wall_sites: usize,
    cusp_tree_branching_b: usize,
    cusp_tree_depth: usize,
    cusp_tree_sites: usize,
    box3d_side: usize,
    cusp_shell_counts: Vec<u64>,
    cusp_branching_ge18: bool,
    cf_radial_spectral_radius: f64,
    line_radial_spectral_radius: f64,
    cf_to_line_spectral_ratio: f64,
    cf_radial_eigen_residual: f64,
    tree_norm_drift: f64,
    line_equal_depth_norm_drift: f64,
    tree_coherent_norm_drift: f64,
    tree_wall_norm_drift: f64,
    cusp_tree_norm_drift: f64,
    line_cusp_depth_norm_drift: f64,
    box3d_norm_drift: f64,
    tree_final_p0: f64,
    tree_mean_late_p0: f64,
    tree_max_late_p0: f64,
    line_equal_depth_final_p0: f64,
    line_equal_depth_mean_late_p0: f64,
    line_equal_depth_max_late_p0: f64,
    line_equal_depth_max_revival_step: f64,
    peak_suppression_ratio_d5: f64,
    mean_suppression_ratio_d5: f64,
    tree_coherent_vs_line_coherent_max_diff: f64,
    tree_coherent_max_late_p0: f64,
    tree_wall_pre_horizon_max_diff: f64,
    tree_wall_first_diff_tick: i64,
    tree_wall_post_horizon_max_diff: f64,
    cusp_tree_max_late_p0: f64,
    cusp_tree_mean_late_p0: f64,
    line_cusp_depth_max_late_p0: f64,
    line_cusp_depth_mean_late_p0: f64,
    cusp_peak_suppression_ratio_d2: f64,
    box3d_final_p0: f64,
    box3d_max_late_p0: f64,
    box3d_max_revival_step: f64,
}

struct KmsSuite {
    hamiltonian_dim: usize,
    eigen_residual_a: f64,
    eigen_residual_b: f64,
    quench_unitary_err: f64,
    time_reversal_overlap_err: f64,
    beta_reports: Vec<KmsBetaReport>,
    survival: SurvivalReport,
}

fn build_four_qubit_spin_hamiltonian(
    h_fields: [f64; 4],
    b_fields: [f64; 4],
    j_z: [f64; 3],
    j_x: f64,
    extra_x0x1: f64,
    extra_z0x1: f64,
) -> Vec<Vec<C64>> {
    let n = 16usize;
    let mut h = vec![vec![C_ZERO; n]; n];
    let bit_of = |state: usize, q: usize| -> f64 {
        if ((state >> (3 - q)) & 1) == 0 {
            1.0
        } else {
            -1.0
        }
    };
    for s in 0..n {
        let mut diag = 0.0_f64;
        for q in 0..4 {
            diag += h_fields[q] * bit_of(s, q);
        }
        for q in 0..3 {
            diag += j_z[q] * bit_of(s, q) * bit_of(s, q + 1);
        }
        h[s][s] = C64 { re: diag, im: 0.0 };

        for q in 0..4 {
            let t = s ^ (1usize << (3 - q));
            h[s][t].re += b_fields[q];
        }
        for q in 0..3 {
            let t = s ^ (1usize << (3 - q)) ^ (1usize << (3 - (q + 1)));
            let coeff = j_x + if q == 0 { extra_x0x1 } else { 0.0 };
            h[s][t].re += coeff;
        }
        if extra_z0x1 != 0.0 {
            let t1 = s ^ (1usize << 2);
            h[s][t1].re += extra_z0x1 * bit_of(s, 0);
            let t0 = s ^ (1usize << 3);
            h[s][t0].re += extra_z0x1 * bit_of(s, 1);
        }
    }
    h
}

fn mat_mul_c(a: &[Vec<C64>], b: &[Vec<C64>]) -> Vec<Vec<C64>> {
    let n = a.len();
    let mut out = vec![vec![C_ZERO; n]; n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = C_ZERO;
            for k in 0..n {
                acc = c_add(acc, c_mul(a[i][k], b[k][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat_trace_c(a: &[Vec<C64>]) -> C64 {
    let mut acc = C_ZERO;
    for (i, row) in a.iter().enumerate() {
        acc = c_add(acc, row[i]);
    }
    acc
}

fn mat_scale_c(z: C64, a: &[Vec<C64>]) -> Vec<Vec<C64>> {
    let n = a.len();
    let mut out = vec![vec![C_ZERO; n]; n];
    for i in 0..n {
        for j in 0..n {
            out[i][j] = c_mul(z, a[i][j]);
        }
    }
    out
}

fn mat_dagger_c(a: &[Vec<C64>]) -> Vec<Vec<C64>> {
    let n = a.len();
    let mut out = vec![vec![C_ZERO; n]; n];
    for i in 0..n {
        for j in 0..n {
            out[i][j] = c_conj(a[j][i]);
        }
    }
    out
}

fn mat_exp_c(m: &[Vec<C64>]) -> Vec<Vec<C64>> {
    let n = m.len();
    let mut norm_sq = 0.0_f64;
    for row in m.iter().take(n) {
        for &val in row.iter().take(n) {
            norm_sq += c_abs_sq(val);
        }
    }
    let norm_f = norm_sq.sqrt();
    let mut s = 0usize;
    let mut denom = 1.0_f64;
    while norm_f / denom > 0.25 {
        s += 1;
        denom *= 2.0;
    }
    let inv_denom = 1.0 / denom;
    let mut x = vec![vec![C_ZERO; n]; n];
    let mut result = vec![vec![C_ZERO; n]; n];
    let mut term = vec![vec![C_ZERO; n]; n];
    for i in 0..n {
        result[i][i] = C_ONE;
        term[i][i] = C_ONE;
        for j in 0..n {
            x[i][j] = c_scale(inv_denom, m[i][j]);
        }
    }
    for k in 1..=18 {
        let prod = mat_mul_c(&term, &x);
        let inv_k = 1.0 / (k as f64);
        for i in 0..n {
            for j in 0..n {
                let scaled = c_scale(inv_k, prod[i][j]);
                term[i][j] = scaled;
                result[i][j] = c_add(result[i][j], scaled);
            }
        }
    }
    for _ in 0..s {
        result = mat_mul_c(&result, &result);
    }
    result
}

fn mat_exp_minus_i(h: &[Vec<C64>], tau: f64) -> Vec<Vec<C64>> {
    mat_exp_c(&mat_scale_c(C64 { re: 0.0, im: -tau }, h))
}

fn matrix_unitary_error_n(u: &[Vec<C64>]) -> f64 {
    let n = u.len();
    let mut err2 = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let mut acc = C_ZERO;
            for row in u.iter().take(n) {
                acc = c_add(acc, c_mul(c_conj(row[i]), row[j]));
            }
            let target = if i == j { 1.0 } else { 0.0 };
            err2 += (acc.re - target) * (acc.re - target) + acc.im * acc.im;
        }
    }
    err2.sqrt()
}

fn exact_cusp_shell_counts(max_d: usize) -> Vec<u64> {
    let mut out = vec![1u64, 18, 330, 6034];
    while out.len() <= max_d {
        let k = out.len();
        out.push(21 * out[k - 1] - 51 * out[k - 2] + 23 * out[k - 3]);
    }
    out.truncate(max_d + 1);
    out
}

fn run_branching_tree_survival(
    branching_b: usize,
    d_max: usize,
    steps_t: usize,
    theta0: f64,
    theta_bulk: f64,
    phase_mix_strength: f64,
) -> (usize, Vec<f64>, f64) {
    let mut shell_start = Vec::with_capacity(d_max + 1);
    let mut shell_size = Vec::with_capacity(d_max + 1);
    shell_start.push(0usize);
    shell_size.push(1usize);
    for d in 1..=d_max {
        let prev_start = shell_start[d - 1];
        let prev_size = shell_size[d - 1];
        shell_start.push(prev_start + prev_size);
        shell_size.push(prev_size * branching_b);
    }
    let sites = shell_start[d_max] + shell_size[d_max];

    let mut phase_exp = vec![C_ONE; sites];
    if phase_mix_strength != 0.0 {
        for (x, slot) in phase_exp.iter_mut().enumerate().skip(1) {
            let hash_int = (x * 37 + (x % 13) * (x % 17) * 11) % 101;
            let phi = phase_mix_strength * 2.0 * PI * ((hash_int as f64) / 101.0);
            *slot = c_exp_i(phi);
        }
    }

    let mut psi = vec![C_ZERO; sites];
    psi[0] = C_ONE;
    let mut p0_series = Vec::with_capacity(steps_t + 1);
    p0_series.push(1.0);
    let mut max_norm_drift = 0.0_f64;

    let c0 = theta0.cos();
    let s0 = theta0.sin();
    let cb = theta_bulk.cos();
    let sb = theta_bulk.sin();
    let inv_sqrt_b = 1.0 / (branching_b as f64).sqrt();

    for t in 0..steps_t {
        let mut d = t % 2;
        while d < d_max {
            let (c, s) = if d == 0 { (c0, s0) } else { (cb, sb) };
            let p_start = shell_start[d];
            let p_count = shell_size[d];
            let c_start = shell_start[d + 1];
            for loc in 0..p_count {
                let u = p_start + loc;
                let c_base = c_start + loc * branching_b;
                let mut w = C_ZERO;
                for j in 0..branching_b {
                    w = c_add(w, c_scale(inv_sqrt_b, psi[c_base + j]));
                }
                let a = psi[u];
                let new_a = C64 {
                    re: c * a.re + s * w.im,
                    im: c * a.im - s * w.re,
                };
                let new_w = C64 {
                    re: c * w.re + s * a.im,
                    im: c * w.im - s * a.re,
                };
                let delta_w = c_sub(new_w, w);
                psi[u] = new_a;
                for j in 0..branching_b {
                    psi[c_base + j] = c_add(psi[c_base + j], c_scale(inv_sqrt_b, delta_w));
                }
            }
            d += 2;
        }
        if phase_mix_strength != 0.0 {
            for x in 1..sites {
                psi[x] = c_mul(phase_exp[x], psi[x]);
            }
        }
        let drift = (state_norm_sq(&psi) - 1.0).abs();
        if drift > max_norm_drift {
            max_norm_drift = drift;
        }
        p0_series.push(c_abs_sq(psi[0]));
    }

    (sites, p0_series, max_norm_drift)
}

fn audit_cartier_foata_radial_adjacency(d_max: usize) -> (f64, f64, f64, f64) {
    let shells = exact_cusp_shell_counts(d_max);
    let n = d_max + 1;
    let mut h_cf = vec![vec![C_ZERO; n]; n];
    let mut h_1d = vec![vec![C_ZERO; n]; n];
    for d in 0..d_max {
        let w = ((shells[d + 1] as f64) / (shells[d] as f64)).sqrt();
        h_cf[d][d + 1] = C64 { re: w, im: 0.0 };
        h_cf[d + 1][d] = C64 { re: w, im: 0.0 };
        h_1d[d][d + 1] = C_ONE;
        h_1d[d + 1][d] = C_ONE;
    }
    let eig_cf = diagonalize_hermitian(&h_cf, 120);
    let eig_1d = diagonalize_hermitian(&h_1d, 120);
    let mut cf_rad = 0.0_f64;
    let mut line_rad = 0.0_f64;
    for &e in &eig_cf.eigenvalues {
        if e.abs() > cf_rad {
            cf_rad = e.abs();
        }
    }
    for &e in &eig_1d.eigenvalues {
        if e.abs() > line_rad {
            line_rad = e.abs();
        }
    }
    (cf_rad, line_rad, cf_rad / line_rad, eig_cf.eigen_residual)
}

fn run_reflecting_3d_box_survival(side: usize, steps_t: usize, theta0: f64) -> (Vec<f64>, f64) {
    let sites = side * side * side;
    let idx_of = |x: usize, y: usize, z: usize| -> usize { (x * side + y) * side + z };
    let center = idx_of(side / 2, side / 2, side / 2);

    let mut probe = C_ONE;
    let mut ports = vec![C_ZERO; sites * 6];
    let mut p0_series = Vec::with_capacity(steps_t + 1);
    p0_series.push(1.0);
    let mut max_norm_drift = 0.0_f64;

    let c0 = theta0.cos();
    let s0 = theta0.sin();
    let inv_sqrt6 = 1.0 / 6.0_f64.sqrt();
    let dirs: [(isize, isize, isize); 6] = [
        (1, 0, 0),
        (-1, 0, 0),
        (0, 1, 0),
        (0, -1, 0),
        (0, 0, 1),
        (0, 0, -1),
    ];
    let opp = [1usize, 0, 3, 2, 5, 4];

    for t in 0..steps_t {
        if t % 2 == 0 {
            let mut u_dot = C_ZERO;
            for p in 0..6 {
                u_dot = c_add(u_dot, c_scale(inv_sqrt6, ports[center * 6 + p]));
            }
            let new_probe = C64 {
                re: c0 * probe.re + s0 * u_dot.im,
                im: c0 * probe.im - s0 * u_dot.re,
            };
            let new_u_dot = C64 {
                re: c0 * u_dot.re + s0 * probe.im,
                im: c0 * u_dot.im - s0 * probe.re,
            };
            let delta = c_sub(new_u_dot, u_dot);
            for p in 0..6 {
                ports[center * 6 + p] = c_add(ports[center * 6 + p], c_scale(inv_sqrt6, delta));
            }
            probe = new_probe;
        }

        for s in 0..sites {
            let base = s * 6;
            let mut sum = C_ZERO;
            for p in 0..6 {
                sum = c_add(sum, ports[base + p]);
            }
            let third = c_scale(1.0 / 3.0, sum);
            for p in 0..6 {
                ports[base + p] = c_sub(third, ports[base + p]);
            }
        }

        let mut next_ports = vec![C_ZERO; sites * 6];
        for x in 0..side {
            for y in 0..side {
                for z in 0..side {
                    let s = idx_of(x, y, z);
                    for (p, &(dx, dy, dz)) in dirs.iter().enumerate() {
                        let nx = x as isize + dx;
                        let ny = y as isize + dy;
                        let nz = z as isize + dz;
                        let amp = ports[s * 6 + p];
                        if nx >= 0
                            && nx < side as isize
                            && ny >= 0
                            && ny < side as isize
                            && nz >= 0
                            && nz < side as isize
                        {
                            next_ports[idx_of(nx as usize, ny as usize, nz as usize) * 6 + p] = amp;
                        } else {
                            next_ports[s * 6 + opp[p]] = amp;
                        }
                    }
                }
            }
        }
        ports = next_ports;

        let drift = (c_abs_sq(probe) + state_norm_sq(&ports) - 1.0).abs();
        if drift > max_norm_drift {
            max_norm_drift = drift;
        }
        p0_series.push(c_abs_sq(probe));
    }

    (p0_series, max_norm_drift)
}

fn run_kms_suite(betas: &[f64], non_gibbs_perturb_eps: f64) -> KmsSuite {
    let n = 16usize;
    let h_a = build_four_qubit_spin_hamiltonian(
        [0.7, 0.45, -0.35, 0.55],
        [0.35, 0.4, 0.3, 0.25],
        [0.6, 0.5, 0.45],
        0.25,
        0.0,
        0.0,
    );
    let h_b = build_four_qubit_spin_hamiltonian(
        [1.35, 0.45, -0.35, 0.55],
        [0.35, 0.4, 0.3, 0.25],
        [0.6, 0.5, 0.45],
        0.25,
        0.3,
        0.0,
    );
    let h_mid = build_four_qubit_spin_hamiltonian(
        [1.025, 0.45, -0.35, 0.55],
        [0.35, 0.4, 0.3, 0.25],
        [0.6, 0.5, 0.45],
        0.25,
        0.15,
        0.0,
    );
    let h_b_sym = build_four_qubit_spin_hamiltonian(
        [-0.7, -0.45, 0.35, -0.55],
        [0.35, 0.4, 0.3, 0.25],
        [0.6, 0.5, 0.45],
        0.25,
        0.0,
        0.0,
    );
    let h_mid_sym = build_four_qubit_spin_hamiltonian(
        [0.0, 0.0, 0.0, 0.0],
        [0.35, 0.4, 0.3, 0.25],
        [0.6, 0.5, 0.45],
        0.25,
        0.0,
        0.35,
    );

    let eig_a = diagonalize_hermitian(&h_a, 120);
    let eig_b = diagonalize_hermitian(&h_b, 120);
    let eig_b_sym = diagonalize_hermitian(&h_b_sym, 120);
    assert!(
        eig_a.unitary_error < 1e-12
            && eig_b.unitary_error < 1e-12
            && eig_b_sym.unitary_error < 1e-12,
        "Hermitian Jacobi eigenvector unitarity violated"
    );

    let mut a_mat = vec![vec![C_ZERO; n]; n];
    for s in 0..n {
        a_mat[s][s] = C64 {
            re: if ((s >> 3) & 1) == 0 { 1.0 } else { -1.0 },
            im: 0.0,
        };
        a_mat[s][s ^ 8] = C64 { re: 0.5, im: 0.0 };
    }
    let mut a_eig_weight = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for j in 0..n {
            let mut amp = C_ZERO;
            for r in 0..n {
                let vir_conj = c_conj(eig_a.eigenvectors[r][i]);
                let mut arj = C_ZERO;
                for c in 0..n {
                    let arc = a_mat[r][c];
                    if arc.re == 0.0 && arc.im == 0.0 {
                        continue;
                    }
                    arj = c_add(arj, c_mul(arc, eig_a.eigenvectors[c][j]));
                }
                amp = c_add(amp, c_mul(vir_conj, arj));
            }
            a_eig_weight[i][j] = c_abs_sq(amp);
        }
    }

    let u1 = mat_exp_minus_i(&h_a, 0.45);
    let u2 = mat_exp_minus_i(&h_mid, 0.55);
    let u_f = mat_mul_c(&u2, &u1);
    let quench_unitary_err = matrix_unitary_error_n(&u_f);
    let mut u_r = vec![vec![C_ZERO; n]; n];
    for i in 0..n {
        for j in 0..n {
            u_r[i][j] = u_f[j][i];
        }
    }

    let mut t_f = vec![vec![0.0_f64; n]; n];
    let mut t_r = vec![vec![0.0_f64; n]; n];
    let mut time_reversal_overlap_err = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let mut amp_f = C_ZERO;
            let mut amp_r = C_ZERO;
            for r in 0..n {
                let mut ufi = C_ZERO;
                let mut urj = C_ZERO;
                for c in 0..n {
                    ufi = c_add(ufi, c_mul(u_f[r][c], eig_a.eigenvectors[c][i]));
                    urj = c_add(urj, c_mul(u_r[r][c], eig_b.eigenvectors[c][j]));
                }
                amp_f = c_add(amp_f, c_mul(c_conj(eig_b.eigenvectors[r][j]), ufi));
                amp_r = c_add(amp_r, c_mul(c_conj(eig_a.eigenvectors[r][i]), urj));
            }
            let pf = c_abs_sq(amp_f);
            let pr = c_abs_sq(amp_r);
            t_f[i][j] = pf;
            t_r[j][i] = pr;
            let diff = (pf - pr).abs();
            if diff > time_reversal_overlap_err {
                time_reversal_overlap_err = diff;
            }
        }
    }

    let u_f_sym = mat_exp_minus_i(&h_mid_sym, 0.6);
    let mut u_r_sym = vec![vec![C_ZERO; n]; n];
    for i in 0..n {
        for j in 0..n {
            u_r_sym[i][j] = u_f_sym[j][i];
        }
    }
    let mut t_f_sym = vec![vec![0.0_f64; n]; n];
    let mut t_r_sym = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for j in 0..n {
            let mut amp_f = C_ZERO;
            let mut amp_r = C_ZERO;
            for r in 0..n {
                let mut ufi = C_ZERO;
                let mut urj = C_ZERO;
                for c in 0..n {
                    ufi = c_add(ufi, c_mul(u_f_sym[r][c], eig_a.eigenvectors[c][i]));
                    urj = c_add(urj, c_mul(u_r_sym[r][c], eig_b_sym.eigenvectors[c][j]));
                }
                amp_f = c_add(amp_f, c_mul(c_conj(eig_b_sym.eigenvectors[r][j]), ufi));
                amp_r = c_add(amp_r, c_mul(c_conj(eig_a.eigenvectors[r][i]), urj));
            }
            t_f_sym[i][j] = c_abs_sq(amp_f);
            t_r_sym[j][i] = c_abs_sq(amp_r);
        }
    }

    let v_a_dag = mat_dagger_c(&eig_a.eigenvectors);
    let mut beta_reports = Vec::with_capacity(betas.len());
    for &beta in betas {
        let mut z_a = 0.0_f64;
        let mut z_b = 0.0_f64;
        let mut z_b_sym = 0.0_f64;
        for i in 0..n {
            z_a += (-beta * eig_a.eigenvalues[i]).exp();
            z_b += (-beta * eig_b.eigenvalues[i]).exp();
            z_b_sym += (-beta * eig_b_sym.eigenvalues[i]).exp();
        }

        // Computational-basis Gibbs matrix rho_beta = exp(-beta H_A) / Tr(exp(-beta H_A))
        let exp_neg_beta_h = mat_exp_c(&mat_scale_c(C64 { re: -beta, im: 0.0 }, &h_a));
        let z_mat = mat_trace_c(&exp_neg_beta_h).re;
        let partition_func_mat_exp_diff = (z_mat - z_a).abs() / z_a;
        let inv_z_mat = 1.0 / z_mat;
        let mut rho = vec![vec![C_ZERO; n]; n];
        for i in 0..n {
            for j in 0..n {
                let g = c_scale(inv_z_mat, exp_neg_beta_h[i][j]);
                if non_gibbs_perturb_eps <= 0.0 {
                    rho[i][j] = g;
                } else {
                    let base = c_scale(1.0 - non_gibbs_perturb_eps, g);
                    rho[i][j] = if i == 0 && j == 0 {
                        C64 {
                            re: base.re + non_gibbs_perturb_eps,
                            im: base.im,
                        }
                    } else {
                        base
                    };
                }
            }
        }

        let rho_eig = mat_mul_c(&mat_mul_c(&v_a_dag, &rho), &eig_a.eigenvectors);
        let mut max_rho_eig_off_diag = 0.0_f64;
        for i in 0..n {
            for j in 0..n {
                if i == j {
                    continue;
                }
                let off = c_abs(rho_eig[i][j]);
                if off > max_rho_eig_off_diag {
                    max_rho_eig_off_diag = off;
                }
            }
        }

        let mut transitions_checked = 0usize;
        let mut max_spectral_kms_rel_err = 0.0_f64;
        let mut max_quantum_fdt_rel_err = 0.0_f64;
        for i in 0..n {
            let ei = eig_a.eigenvalues[i];
            let pi = rho_eig[i][i].re;
            for j in 0..n {
                let ej = eig_a.eigenvalues[j];
                let omega = ej - ei;
                let w = a_eig_weight[i][j];
                if omega <= 1e-8 || w <= 1e-10 {
                    continue;
                }
                transitions_checked += 1;
                let pj = rho_eig[j][j].re;
                let g_gt = pi * w;
                let g_lt = pj * w;
                let ratio = g_gt / g_lt;
                let target = (beta * omega).exp();
                let kms_err = (ratio - target).abs() / target;
                if kms_err > max_spectral_kms_rel_err {
                    max_spectral_kms_rel_err = kms_err;
                }
                let s_sym = 0.5 * (g_gt + g_lt);
                let chi_im = 0.5 * (g_gt - g_lt);
                let fdt_actual = if chi_im.abs() > 1e-15 {
                    s_sym / chi_im
                } else {
                    f64::INFINITY
                };
                let fdt_expected = 1.0 / (0.5 * beta * omega).tanh();
                let fdt_err = (fdt_actual - fdt_expected).abs() / fdt_expected;
                if fdt_err > max_quantum_fdt_rel_err {
                    max_quantum_fdt_rel_err = fdt_err;
                }
            }
        }

        // True computational-basis complex matrix-exponential KMS analytic continuation:
        //   C_>(t - i beta) = Tr(rho * exp((beta + i t) H) * A * exp((-beta - i t) H) * A)
        //   C_<(t)          = Tr(rho * A * exp(i t H) * A * exp(-i t H))
        let mut max_time_domain_kms_err = 0.0_f64;
        for k in 0..=10 {
            let t = 0.5 * (k as f64);
            let u_real_fwd = mat_exp_c(&mat_scale_c(C64 { re: 0.0, im: t }, &h_a));
            let u_real_inv = mat_exp_c(&mat_scale_c(C64 { re: 0.0, im: -t }, &h_a));
            let u_shift_fwd = mat_exp_c(&mat_scale_c(C64 { re: beta, im: t }, &h_a));
            let u_shift_inv = mat_exp_c(&mat_scale_c(C64 { re: -beta, im: -t }, &h_a));

            let rho_u_shift_fwd = mat_mul_c(&rho, &u_shift_fwd);
            let a_u_shift_inv_a = mat_mul_c(&a_mat, &mat_mul_c(&u_shift_inv, &a_mat));
            let c_gt_shifted = mat_trace_c(&mat_mul_c(&rho_u_shift_fwd, &a_u_shift_inv_a));

            let a_real_t = mat_mul_c(&mat_mul_c(&u_real_fwd, &a_mat), &u_real_inv);
            let c_lt = mat_trace_c(&mat_mul_c(&mat_mul_c(&rho, &a_mat), &a_real_t));

            let err = c_abs(c_sub(c_gt_shifted, c_lt));
            if err > max_time_domain_kms_err {
                max_time_domain_kms_err = err;
            }
        }

        let asym_delta_f = -(1.0 / beta) * (z_b / z_a).ln();
        let mut asym_jarzynski_lhs = 0.0_f64;
        let mut asym_mean_work = 0.0_f64;
        let mut asym_crooks_max_rel_err = 0.0_f64;
        for i in 0..n {
            let ei = eig_a.eigenvalues[i];
            let pi_a = (-beta * ei).exp() / z_a;
            for j in 0..n {
                let ej = eig_b.eigenvalues[j];
                let pj_b = (-beta * ej).exp() / z_b;
                let w = ej - ei;
                let pf = pi_a * t_f[i][j];
                let pr = pj_b * t_r[j][i];
                asym_jarzynski_lhs += pf * (-beta * w).exp();
                asym_mean_work += pf * w;
                if t_f[i][j] > 1e-10 && pr > 1e-18 {
                    let expected = (beta * (w - asym_delta_f)).exp();
                    let rel_err = (pf / pr - expected).abs() / expected;
                    if rel_err > asym_crooks_max_rel_err {
                        asym_crooks_max_rel_err = rel_err;
                    }
                }
            }
        }
        let asym_jarzynski_rhs = z_b / z_a;
        let asym_jarzynski_err = (asym_jarzynski_lhs - asym_jarzynski_rhs).abs();
        let asym_entropy_production = beta * (asym_mean_work - asym_delta_f);

        let mut sym_jarzynski_lhs = 0.0_f64;
        let mut sym_crooks_max_rel_err = 0.0_f64;
        for i in 0..n {
            let ei = eig_a.eigenvalues[i];
            let pi_a = (-beta * ei).exp() / z_a;
            for j in 0..n {
                let ej = eig_b_sym.eigenvalues[j];
                let pj_b = (-beta * ej).exp() / z_b_sym;
                let w = ej - ei;
                let pf = pi_a * t_f_sym[i][j];
                let pr = pj_b * t_r_sym[j][i];
                sym_jarzynski_lhs += pf * (-beta * w).exp();
                if t_f_sym[i][j] > 1e-10 && pr > 1e-18 {
                    let expected = (beta * w).exp();
                    let rel_err = (pf / pr - expected).abs() / expected;
                    if rel_err > sym_crooks_max_rel_err {
                        sym_crooks_max_rel_err = rel_err;
                    }
                }
            }
        }
        let sym_jarzynski_err = (sym_jarzynski_lhs - 1.0).abs();

        beta_reports.push(KmsBetaReport {
            beta,
            transitions_checked,
            partition_func_mat_exp_diff,
            max_rho_eig_off_diag,
            max_spectral_kms_rel_err,
            max_quantum_fdt_rel_err,
            max_time_domain_kms_err,
            asym_delta_f,
            asym_mean_work,
            asym_entropy_production,
            asym_jarzynski_lhs,
            asym_jarzynski_rhs,
            asym_jarzynski_err,
            asym_crooks_max_rel_err,
            sym_jarzynski_lhs,
            sym_jarzynski_err,
            sym_crooks_max_rel_err,
        });
    }

    let steps_t = 60usize;
    let theta0 = 0.65_f64;
    let theta_bulk = 0.44 * PI;
    let tree_branching_b = 3usize;
    let tree_depth_d_max = 5usize;
    let tree_wall_depth = 3usize;
    let cusp_tree_branching_b = 18usize;
    let cusp_tree_depth = 2usize;
    let box3d_side = 5usize;

    let cusp_shell_counts = exact_cusp_shell_counts(6);
    let cusp_branching_ge18 = cusp_shell_counts
        .windows(2)
        .all(|w| w[1] >= 18 * w[0]);

    let (cf_radial_spectral_radius, line_radial_spectral_radius, cf_to_line_spectral_ratio, cf_radial_eigen_residual) =
        audit_cartier_foata_radial_adjacency(tree_depth_d_max);

    let (tree_sites, tree_p0, tree_norm_drift) =
        run_branching_tree_survival(tree_branching_b, tree_depth_d_max, steps_t, theta0, theta_bulk, 1.0);
    let (_, line_eq_p0, line_equal_depth_norm_drift) =
        run_branching_tree_survival(1, tree_depth_d_max, steps_t, theta0, theta_bulk, 1.0);
    let (_, tree_coh_p0, tree_coherent_norm_drift) =
        run_branching_tree_survival(tree_branching_b, tree_depth_d_max, steps_t, theta0, theta_bulk, 0.0);
    let (_, line_coh_p0, _) =
        run_branching_tree_survival(1, tree_depth_d_max, steps_t, theta0, theta_bulk, 0.0);
    let (tree_wall_sites, tree_wall_p0, tree_wall_norm_drift) =
        run_branching_tree_survival(tree_branching_b, tree_wall_depth, steps_t, theta0, theta_bulk, 1.0);

    let (cusp_tree_sites, cusp_tree_p0, cusp_tree_norm_drift) =
        run_branching_tree_survival(cusp_tree_branching_b, cusp_tree_depth, steps_t, theta0, theta_bulk, 1.0);
    let (_, line_cusp_p0, line_cusp_depth_norm_drift) =
        run_branching_tree_survival(1, cusp_tree_depth, steps_t, theta0, theta_bulk, 1.0);

    let (box3d_p0, box3d_norm_drift) = run_reflecting_3d_box_survival(box3d_side, steps_t, 0.35);

    let late_start = 24usize;
    let late_count = (steps_t - late_start + 1) as f64;
    let mut tree_sum_late = 0.0_f64;
    let mut tree_max_late_p0 = 0.0_f64;
    let mut line_sum_late = 0.0_f64;
    let mut line_equal_depth_max_late_p0 = 0.0_f64;
    let mut line_equal_depth_max_revival_step = 0.0_f64;
    let mut tree_coherent_max_late_p0 = 0.0_f64;
    for t in late_start..=steps_t {
        let tv = tree_p0[t];
        tree_sum_late += tv;
        if tv > tree_max_late_p0 {
            tree_max_late_p0 = tv;
        }
        let lv = line_eq_p0[t];
        line_sum_late += lv;
        if lv > line_equal_depth_max_late_p0 {
            line_equal_depth_max_late_p0 = lv;
        }
        let l_inc = lv - line_eq_p0[t - 1];
        if l_inc > line_equal_depth_max_revival_step {
            line_equal_depth_max_revival_step = l_inc;
        }
        let cv = tree_coh_p0[t];
        if cv > tree_coherent_max_late_p0 {
            tree_coherent_max_late_p0 = cv;
        }
    }
    let tree_mean_late_p0 = tree_sum_late / late_count;
    let line_equal_depth_mean_late_p0 = line_sum_late / late_count;
    let peak_suppression_ratio_d5 = line_equal_depth_max_late_p0 / tree_max_late_p0;
    let mean_suppression_ratio_d5 = line_equal_depth_mean_late_p0 / tree_mean_late_p0;

    let mut tree_coherent_vs_line_coherent_max_diff = 0.0_f64;
    for t in 0..=steps_t {
        let diff = (tree_coh_p0[t] - line_coh_p0[t]).abs();
        if diff > tree_coherent_vs_line_coherent_max_diff {
            tree_coherent_vs_line_coherent_max_diff = diff;
        }
    }

    let mut tree_wall_pre_horizon_max_diff = 0.0_f64;
    for t in 0..=(2 * tree_wall_depth) {
        let diff = (tree_wall_p0[t] - tree_p0[t]).abs();
        if diff > tree_wall_pre_horizon_max_diff {
            tree_wall_pre_horizon_max_diff = diff;
        }
    }
    let mut tree_wall_first_diff_tick = -1i64;
    let mut tree_wall_post_horizon_max_diff = 0.0_f64;
    for t in 0..=steps_t {
        let diff = (tree_wall_p0[t] - tree_p0[t]).abs();
        if tree_wall_first_diff_tick == -1 && diff > 1e-12 {
            tree_wall_first_diff_tick = t as i64;
        }
        if t >= 2 * tree_wall_depth && diff > tree_wall_post_horizon_max_diff {
            tree_wall_post_horizon_max_diff = diff;
        }
    }

    let mut cusp_tree_max_late_p0 = 0.0_f64;
    let mut cusp_tree_sum_late = 0.0_f64;
    let mut line_cusp_depth_max_late_p0 = 0.0_f64;
    let mut line_cusp_depth_sum_late = 0.0_f64;
    for t in late_start..=steps_t {
        let cv = cusp_tree_p0[t];
        cusp_tree_sum_late += cv;
        if cv > cusp_tree_max_late_p0 {
            cusp_tree_max_late_p0 = cv;
        }
        let lv = line_cusp_p0[t];
        line_cusp_depth_sum_late += lv;
        if lv > line_cusp_depth_max_late_p0 {
            line_cusp_depth_max_late_p0 = lv;
        }
    }
    let cusp_tree_mean_late_p0 = cusp_tree_sum_late / late_count;
    let line_cusp_depth_mean_late_p0 = line_cusp_depth_sum_late / late_count;
    let cusp_peak_suppression_ratio_d2 = line_cusp_depth_max_late_p0 / cusp_tree_max_late_p0;

    let mut box3d_max_late_p0 = 0.0_f64;
    let mut box3d_max_revival_step = 0.0_f64;
    for t in late_start..=steps_t {
        if box3d_p0[t] > box3d_max_late_p0 {
            box3d_max_late_p0 = box3d_p0[t];
        }
        let inc = box3d_p0[t] - box3d_p0[t - 1];
        if inc > box3d_max_revival_step {
            box3d_max_revival_step = inc;
        }
    }

    KmsSuite {
        hamiltonian_dim: n,
        eigen_residual_a: eig_a.eigen_residual,
        eigen_residual_b: eig_b.eigen_residual,
        quench_unitary_err,
        time_reversal_overlap_err,
        beta_reports,
        survival: SurvivalReport {
            steps_t,
            theta0,
            theta_bulk,
            tree_branching_b,
            tree_depth_d_max,
            tree_sites,
            tree_wall_depth,
            tree_wall_sites,
            cusp_tree_branching_b,
            cusp_tree_depth,
            cusp_tree_sites,
            box3d_side,
            cusp_shell_counts,
            cusp_branching_ge18,
            cf_radial_spectral_radius,
            line_radial_spectral_radius,
            cf_to_line_spectral_ratio,
            cf_radial_eigen_residual,
            tree_norm_drift,
            line_equal_depth_norm_drift,
            tree_coherent_norm_drift,
            tree_wall_norm_drift,
            cusp_tree_norm_drift,
            line_cusp_depth_norm_drift,
            box3d_norm_drift,
            tree_final_p0: tree_p0[steps_t],
            tree_mean_late_p0,
            tree_max_late_p0,
            line_equal_depth_final_p0: line_eq_p0[steps_t],
            line_equal_depth_mean_late_p0,
            line_equal_depth_max_late_p0,
            line_equal_depth_max_revival_step,
            peak_suppression_ratio_d5,
            mean_suppression_ratio_d5,
            tree_coherent_vs_line_coherent_max_diff,
            tree_coherent_max_late_p0,
            tree_wall_pre_horizon_max_diff,
            tree_wall_first_diff_tick,
            tree_wall_post_horizon_max_diff,
            cusp_tree_max_late_p0,
            cusp_tree_mean_late_p0,
            line_cusp_depth_max_late_p0,
            line_cusp_depth_mean_late_p0,
            cusp_peak_suppression_ratio_d2,
            box3d_final_p0: box3d_p0[steps_t],
            box3d_max_late_p0,
            box3d_max_revival_step,
        },
    }
}

// =================================================================================================
// 3. PART 3: DYNAMIC 3D {4,3,4} HOROSPHERE COLUMN-SUM HUSK CLOSURE
// =================================================================================================

struct HuskClosureRegime {
    name: String,
    side_l: usize,
    sites: usize,
    bulk_depth_d_max: usize,
    beats_t: usize,
    alpha_couple: f64,
    theta_bulk: f64,
    max_norm_drift: f64,
    max_local_continuity_err: f64,
    max_div_sum_err: f64,
    final_n_husk: f64,
    final_n_bulk: f64,
    final_n_markov: f64,
    gamma_eff_fit: f64,
    gamma_markov_fit: f64,
    non_markov_l1_max: f64,
    non_markov_norm_diff_max: f64,
    max_husk_backflow_spike: f64,
}

fn fit_exponential_decay_rate(series: &[f64]) -> f64 {
    let mut sum_t = 0.0_f64;
    let mut sum_y = 0.0_f64;
    let mut sum_tt = 0.0_f64;
    let mut sum_ty = 0.0_f64;
    let mut count = 0.0_f64;
    for (t, &v) in series.iter().enumerate() {
        if v <= 1e-15 {
            continue;
        }
        let tf = t as f64;
        let y = v.ln();
        sum_t += tf;
        sum_y += y;
        sum_tt += tf * tf;
        sum_ty += tf * y;
        count += 1.0;
    }
    let denom = count * sum_tt - sum_t * sum_t;
    if count < 2.0 || denom.abs() <= 1e-15 {
        return 0.0;
    }
    -((count * sum_ty - sum_t * sum_y) / denom)
}

fn run_husk_closure_regime(
    name: &str,
    side_l: usize,
    bulk_depth_d_max: usize,
    beats_t: usize,
    alpha_couple: f64,
    theta_bulk: f64,
) -> HuskClosureRegime {
    let sites = side_l * side_l * side_l;
    let bulk_len = bulk_depth_d_max + 1;
    let idx_of = |x: isize, y: isize, z: isize| -> usize {
        let l = side_l as isize;
        let mx = x.rem_euclid(l) as usize;
        let my = y.rem_euclid(l) as usize;
        let mz = z.rem_euclid(l) as usize;
        (mx * side_l + my) * side_l + mz
    };

    let mut v_lat = vec![C_ZERO; sites * 6];
    let mut v_markov = vec![C_ZERO; sites * 6];
    let mut bulk = vec![C_ZERO; sites * bulk_len];

    let c_site = idx_of(
        (side_l / 2) as isize,
        (side_l / 2) as isize,
        (side_l / 2) as isize,
    );
    let raw_init = [
        C64 { re: 0.62, im: 0.0 },
        C64 { re: 0.44, im: 0.12 },
        C64 {
            re: 0.35,
            im: -0.15,
        },
        C64 { re: 0.31, im: 0.08 },
        C64 { re: 0.28, im: 0.14 },
        C64 {
            re: 0.22,
            im: -0.09,
        },
    ];
    let raw_norm = state_norm_sq(&raw_init).sqrt();
    for (p, &amp) in raw_init.iter().enumerate() {
        let a = c_scale(1.0 / raw_norm, amp);
        v_lat[c_site * 6 + p] = a;
        v_markov[c_site * 6 + p] = a;
    }

    let dirs: [(isize, isize, isize); 6] = [
        (1, 0, 0),
        (-1, 0, 0),
        (0, 1, 0),
        (0, -1, 0),
        (0, 0, 1),
        (0, 0, -1),
    ];
    let inv_sqrt6 = 1.0 / 6.0_f64.sqrt();
    let c_alpha = alpha_couple.cos();
    let s_alpha = alpha_couple.sin();
    let c_bulk = theta_bulk.cos();
    let s_bulk = theta_bulk.sin();

    let step_lateral = |cur: &[C64]| -> (Vec<C64>, Vec<f64>) {
        let mut coined = vec![C_ZERO; sites * 6];
        let mut out_flux = vec![0.0_f64; sites];
        for s in 0..sites {
            let base = s * 6;
            let mut sum = C_ZERO;
            for p in 0..6 {
                sum = c_add(sum, cur[base + p]);
            }
            let third = c_scale(1.0 / 3.0, sum);
            let mut f_out = 0.0_f64;
            for p in 0..6 {
                let w = c_sub(third, cur[base + p]);
                coined[base + p] = w;
                f_out += c_abs_sq(w);
            }
            out_flux[s] = f_out;
        }
        let mut shifted = vec![C_ZERO; sites * 6];
        let mut in_flux = vec![0.0_f64; sites];
        for x in 0..side_l {
            for y in 0..side_l {
                for z in 0..side_l {
                    let s = idx_of(x as isize, y as isize, z as isize);
                    for (p, &(dx, dy, dz)) in dirs.iter().enumerate() {
                        let dst = idx_of(x as isize + dx, y as isize + dy, z as isize + dz);
                        let amp = coined[s * 6 + p];
                        shifted[dst * 6 + p] = amp;
                        in_flux[dst] += c_abs_sq(amp);
                    }
                }
            }
        }
        let mut div_j = vec![0.0_f64; sites];
        for s in 0..sites {
            div_j[s] = out_flux[s] - in_flux[s];
        }
        (shifted, div_j)
    };

    let mut n_husk_series = Vec::with_capacity(beats_t + 1);
    let mut n_markov_series = Vec::with_capacity(beats_t + 1);
    n_husk_series.push(1.0);
    n_markov_series.push(1.0);

    let mut max_norm_drift = 0.0_f64;
    let mut max_local_continuity_err = 0.0_f64;
    let mut max_div_sum_err = 0.0_f64;
    let mut non_markov_l1_max = 0.0_f64;
    let mut non_markov_norm_diff_max = 0.0_f64;
    let mut max_husk_backflow_spike = 0.0_f64;
    let mut prev_n_husk = 1.0_f64;

    for _ in 0..beats_t {
        let mut o_husk_prev = vec![0.0_f64; sites];
        for s in 0..sites {
            let mut acc = 0.0_f64;
            for p in 0..6 {
                acc += c_abs_sq(v_lat[s * 6 + p]);
            }
            o_husk_prev[s] = acc;
        }

        let (shifted_lat, div_j) = step_lateral(&v_lat);
        v_lat = shifted_lat;
        let div_sum: f64 = div_j.iter().sum();
        if div_sum.abs() > max_div_sum_err {
            max_div_sum_err = div_sum.abs();
        }

        let (shifted_markov, _) = step_lateral(&v_markov);
        v_markov = shifted_markov;
        for s in 0..sites {
            let base = s * 6;
            let mut u_dot = C_ZERO;
            for p in 0..6 {
                u_dot = c_add(u_dot, c_scale(inv_sqrt6, v_markov[base + p]));
            }
            let delta = c_scale(c_alpha - 1.0, u_dot);
            for p in 0..6 {
                v_markov[base + p] = c_add(v_markov[base + p], c_scale(inv_sqrt6, delta));
            }
        }

        let mut n_husk_now = 0.0_f64;
        let mut n_markov_now = 0.0_f64;
        let mut l1_diff = 0.0_f64;
        for s in 0..sites {
            let base = s * 6;
            let b0_idx = s * bulk_len;
            let mut u_dot = C_ZERO;
            for p in 0..6 {
                u_dot = c_add(u_dot, c_scale(inv_sqrt6, v_lat[base + p]));
            }
            let b0 = bulk[b0_idx];
            let b0_norm_prev = c_abs_sq(b0);

            let new_u_dot = C64 {
                re: c_alpha * u_dot.re + s_alpha * b0.im,
                im: c_alpha * u_dot.im - s_alpha * b0.re,
            };
            let new_b0 = C64 {
                re: c_alpha * b0.re + s_alpha * u_dot.im,
                im: c_alpha * b0.im - s_alpha * u_dot.re,
            };
            let delta_u = c_sub(new_u_dot, u_dot);

            let mut o_husk_site = 0.0_f64;
            let mut o_markov_site = 0.0_f64;
            for p in 0..6 {
                let nv = c_add(v_lat[base + p], c_scale(inv_sqrt6, delta_u));
                v_lat[base + p] = nv;
                o_husk_site += c_abs_sq(nv);
                o_markov_site += c_abs_sq(v_markov[base + p]);
            }
            bulk[b0_idx] = new_b0;

            let j_bulk_site = c_abs_sq(new_b0) - b0_norm_prev;
            let cont_err = (o_husk_site - o_husk_prev[s] + div_j[s] + j_bulk_site).abs();
            if cont_err > max_local_continuity_err {
                max_local_continuity_err = cont_err;
            }

            n_husk_now += o_husk_site;
            n_markov_now += o_markov_site;
            l1_diff += (o_husk_site - o_markov_site).abs();

            for d in (0..bulk_depth_d_max).rev() {
                let i0 = b0_idx + d;
                let i1 = b0_idx + d + 1;
                let a = bulk[i0];
                let b = bulk[i1];
                bulk[i0] = C64 {
                    re: c_bulk * a.re + s_bulk * b.im,
                    im: c_bulk * a.im - s_bulk * b.re,
                };
                bulk[i1] = C64 {
                    re: c_bulk * b.re + s_bulk * a.im,
                    im: c_bulk * b.im - s_bulk * a.re,
                };
            }
        }

        let n_bulk_now = state_norm_sq(&bulk);
        let drift = (n_husk_now + n_bulk_now - 1.0).abs();
        if drift > max_norm_drift {
            max_norm_drift = drift;
        }
        let backflow = n_husk_now - prev_n_husk;
        if backflow > max_husk_backflow_spike {
            max_husk_backflow_spike = backflow;
        }
        prev_n_husk = n_husk_now;

        if l1_diff > non_markov_l1_max {
            non_markov_l1_max = l1_diff;
        }
        let norm_diff = (n_husk_now - n_markov_now).abs();
        if norm_diff > non_markov_norm_diff_max {
            non_markov_norm_diff_max = norm_diff;
        }

        n_husk_series.push(n_husk_now);
        n_markov_series.push(n_markov_now);
    }

    HuskClosureRegime {
        name: name.to_string(),
        side_l,
        sites,
        bulk_depth_d_max,
        beats_t,
        alpha_couple,
        theta_bulk,
        max_norm_drift,
        max_local_continuity_err,
        max_div_sum_err,
        final_n_husk: *n_husk_series.last().unwrap_or(&0.0),
        final_n_bulk: state_norm_sq(&bulk),
        final_n_markov: *n_markov_series.last().unwrap_or(&0.0),
        gamma_eff_fit: fit_exponential_decay_rate(&n_husk_series),
        gamma_markov_fit: fit_exponential_decay_rate(&n_markov_series),
        non_markov_l1_max,
        non_markov_norm_diff_max,
        max_husk_backflow_spike,
    }
}

// =================================================================================================
// 4. DETERMINISTIC JSON SERIALIZATION (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

fn fmt_f(v: f64) -> String {
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() < 1e-4 || v.abs() >= 1e7 {
        format!("{v:.15e}")
    } else {
        format!("{v:.15}")
    }
}

fn json_darwinism_point(pt: &DarwinismPoint) -> String {
    let sub_mean = match pt.subset_mean_mutual_info {
        Some(v) => fmt_f(v),
        None => "null".to_string(),
    };
    format!(
        "{{\"k\":{},\"fraction\":{},\"hS\":{},\"hFk\":{},\"hSFk\":{},\"mutualInfo\":{},\"holevoPointer\":{},\"classicalOpt\":{},\"discordPointer\":{},\"discordOpt\":{},\"subsetMeanMutualInfo\":{}}}",
        pt.k,
        fmt_f(pt.fraction),
        fmt_f(pt.h_s),
        fmt_f(pt.h_fk),
        fmt_f(pt.h_sfk),
        fmt_f(pt.mutual_info),
        fmt_f(pt.holevo_pointer),
        fmt_f(pt.classical_opt),
        fmt_f(pt.discord_pointer),
        fmt_f(pt.discord_opt),
        sub_mean
    )
}

fn json_darwinism_regime(r: &DarwinismRegime) -> String {
    let pts: Vec<String> = r.points.iter().map(json_darwinism_point).collect();
    format!(
        "{{\"name\":\"{}\",\"dS\":{},\"branchesM\":{},\"thetaRad\":{},\"gCross\":{},\"normDrift\":{},\"gateMaxUnitErr\":{},\"schmidtPurityCheckErr\":{},\"maxConservationErr\":{},\"hS\":{},\"deltaThreshold\":{},\"kDelta\":{},\"redundancyRDelta\":{},\"points\":[{}]}}",
        r.name,
        r.d_s,
        r.branches_m,
        fmt_f(r.theta_rad),
        fmt_f(r.g_cross),
        fmt_f(r.norm_drift),
        fmt_f(r.gate_max_unit_err),
        fmt_f(r.schmidt_purity_check_err),
        fmt_f(r.max_conservation_err),
        fmt_f(r.h_s),
        fmt_f(r.delta_threshold),
        r.k_delta,
        fmt_f(r.redundancy_r_delta),
        pts.join(",")
    )
}

fn json_kms_beta(b: &KmsBetaReport) -> String {
    format!(
        "{{\"beta\":{},\"transitionsChecked\":{},\"partitionFuncMatExpDiff\":{},\"maxRhoEigOffDiag\":{},\"maxSpectralKmsRelErr\":{},\"maxQuantumFdtRelErr\":{},\"maxTimeDomainKmsErr\":{},\"asymDeltaF\":{},\"asymMeanWork\":{},\"asymEntropyProduction\":{},\"asymJarzynskiLhs\":{},\"asymJarzynskiRhs\":{},\"asymJarzynskiErr\":{},\"asymCrooksMaxRelErr\":{},\"symJarzynskiLhs\":{},\"symJarzynskiErr\":{},\"symCrooksMaxRelErr\":{}}}",
        fmt_f(b.beta),
        b.transitions_checked,
        fmt_f(b.partition_func_mat_exp_diff),
        fmt_f(b.max_rho_eig_off_diag),
        fmt_f(b.max_spectral_kms_rel_err),
        fmt_f(b.max_quantum_fdt_rel_err),
        fmt_f(b.max_time_domain_kms_err),
        fmt_f(b.asym_delta_f),
        fmt_f(b.asym_mean_work),
        fmt_f(b.asym_entropy_production),
        fmt_f(b.asym_jarzynski_lhs),
        fmt_f(b.asym_jarzynski_rhs),
        fmt_f(b.asym_jarzynski_err),
        fmt_f(b.asym_crooks_max_rel_err),
        fmt_f(b.sym_jarzynski_lhs),
        fmt_f(b.sym_jarzynski_err),
        fmt_f(b.sym_crooks_max_rel_err)
    )
}

fn json_husk_regime(h: &HuskClosureRegime) -> String {
    format!(
        "{{\"name\":\"{}\",\"sideL\":{},\"sites\":{},\"bulkDepthDMax\":{},\"beatsT\":{},\"alphaCouple\":{},\"thetaBulk\":{},\"maxNormDrift\":{},\"maxLocalContinuityErr\":{},\"maxDivSumErr\":{},\"finalNHusk\":{},\"finalNBulk\":{},\"finalNMarkov\":{},\"gammaEffFit\":{},\"gammaMarkovFit\":{},\"nonMarkovL1Max\":{},\"nonMarkovNormDiffMax\":{},\"maxHuskBackflowSpike\":{}}}",
        h.name,
        h.side_l,
        h.sites,
        h.bulk_depth_d_max,
        h.beats_t,
        fmt_f(h.alpha_couple),
        fmt_f(h.theta_bulk),
        fmt_f(h.max_norm_drift),
        fmt_f(h.max_local_continuity_err),
        fmt_f(h.max_div_sum_err),
        fmt_f(h.final_n_husk),
        fmt_f(h.final_n_bulk),
        fmt_f(h.final_n_markov),
        fmt_f(h.gamma_eff_fit),
        fmt_f(h.gamma_markov_fit),
        fmt_f(h.non_markov_l1_max),
        fmt_f(h.non_markov_norm_diff_max),
        fmt_f(h.max_husk_backflow_spike)
    )
}

fn run_suite_and_serialize(mode: &str) -> String {
    let t0 = Instant::now();
    let is_full = mode == "full";
    let bloch_theta_steps = if is_full { 13 } else { 7 };
    let bloch_phi_steps = if is_full { 16 } else { 8 };

    let qubit_ideal = run_qubit_darwinism_case(
        "qubit_ideal_disjoint_3434",
        6,
        FRAC_PI_2,
        0.0,
        false,
        bloch_theta_steps,
        bloch_phi_steps,
    );
    let qutrit_ideal = run_qutrit_darwinism_case(4);

    let thetas: Vec<f64> = if is_full {
        vec![FRAC_PI_2, 0.35 * PI, 0.22 * PI, 0.12 * PI]
    } else {
        vec![FRAC_PI_2, 0.22 * PI]
    };
    let imperfect_sweep: Vec<DarwinismRegime> = thetas
        .iter()
        .enumerate()
        .map(|(idx, &th)| {
            run_qubit_darwinism_case(
                &format!("qubit_theta_{idx}"),
                6,
                th,
                0.0,
                false,
                bloch_theta_steps,
                bloch_phi_steps,
            )
        })
        .collect();

    let crosstalks: Vec<f64> = if is_full {
        vec![0.0, 0.25, 0.55]
    } else {
        vec![0.0, 0.55]
    };
    let crosstalk_sweep: Vec<DarwinismRegime> = crosstalks
        .iter()
        .enumerate()
        .map(|(idx, &g)| {
            run_qubit_darwinism_case(
                &format!("qubit_crosstalk_{idx}"),
                6,
                FRAC_PI_2,
                g,
                false,
                bloch_theta_steps,
                bloch_phi_steps,
            )
        })
        .collect();

    let scrambled_control = run_qubit_darwinism_case(
        "qubit_scrambled_global_control",
        6,
        0.0,
        0.0,
        true,
        bloch_theta_steps,
        bloch_phi_steps,
    );

    let betas: Vec<f64> = if is_full {
        vec![0.5, 1.0, 2.0]
    } else {
        vec![0.5, 1.0]
    };
    let kms = run_kms_suite(&betas, 0.0);

    let side_l = if is_full { 6 } else { 4 };
    let bulk_depth_d_max = 24usize;
    let beats_t = 20usize;
    let alpha_couple = 0.35_f64;
    let outward_sink = run_husk_closure_regime(
        "outward_sink_markov_limit",
        side_l,
        bulk_depth_d_max,
        beats_t,
        alpha_couple,
        FRAC_PI_2,
    );
    let weak_backscatter = run_husk_closure_regime(
        "weak_bulk_backscatter",
        side_l,
        bulk_depth_d_max,
        beats_t,
        alpha_couple,
        0.47 * PI,
    );
    let strong_backflow = run_husk_closure_regime(
        "strong_bulk_husk_backflow",
        side_l,
        bulk_depth_d_max,
        beats_t,
        alpha_couple,
        0.18 * PI,
    );

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let imp_json: Vec<String> = imperfect_sweep.iter().map(json_darwinism_regime).collect();
    let cross_json: Vec<String> = crosstalk_sweep.iter().map(json_darwinism_regime).collect();
    let beta_json: Vec<String> = kms.beta_reports.iter().map(json_kms_beta).collect();
    let shells_json: Vec<String> = kms
        .survival
        .cusp_shell_counts
        .iter()
        .map(|v| v.to_string())
        .collect();
    let s = &kms.survival;
    let survival_json = format!(
        "{{\"stepsT\":{},\"theta0\":{},\"thetaBulk\":{},\"treeBranchingB\":{},\"treeDepthDMax\":{},\"treeSites\":{},\"treeWallDepth\":{},\"treeWallSites\":{},\"cuspTreeBranchingB\":{},\"cuspTreeDepth\":{},\"cuspTreeSites\":{},\"box3DSide\":{},\"cuspShellCounts\":[{}],\"cuspBranchingGe18\":{},\"cfRadialSpectralRadius\":{},\"lineRadialSpectralRadius\":{},\"cfToLineSpectralRatio\":{},\"cfRadialEigenResidual\":{},\"treeNormDrift\":{},\"lineEqualDepthNormDrift\":{},\"treeCoherentNormDrift\":{},\"treeWallNormDrift\":{},\"cuspTreeNormDrift\":{},\"lineCuspDepthNormDrift\":{},\"box3DNormDrift\":{},\"treeFinalP0\":{},\"treeMeanLateP0\":{},\"treeMaxLateP0\":{},\"lineEqualDepthFinalP0\":{},\"lineEqualDepthMeanLateP0\":{},\"lineEqualDepthMaxLateP0\":{},\"lineEqualDepthMaxRevivalStep\":{},\"peakSuppressionRatioD5\":{},\"meanSuppressionRatioD5\":{},\"treeCoherentVsLineCoherentMaxDiff\":{},\"treeCoherentMaxLateP0\":{},\"treeWallPreHorizonMaxDiff\":{},\"treeWallFirstDiffTick\":{},\"treeWallPostHorizonMaxDiff\":{},\"cuspTreeMaxLateP0\":{},\"cuspTreeMeanLateP0\":{},\"lineCuspDepthMaxLateP0\":{},\"lineCuspDepthMeanLateP0\":{},\"cuspPeakSuppressionRatioD2\":{},\"box3DFinalP0\":{},\"box3DMaxLateP0\":{},\"box3DMaxRevivalStep\":{}}}",
        s.steps_t,
        fmt_f(s.theta0),
        fmt_f(s.theta_bulk),
        s.tree_branching_b,
        s.tree_depth_d_max,
        s.tree_sites,
        s.tree_wall_depth,
        s.tree_wall_sites,
        s.cusp_tree_branching_b,
        s.cusp_tree_depth,
        s.cusp_tree_sites,
        s.box3d_side,
        shells_json.join(","),
        s.cusp_branching_ge18,
        fmt_f(s.cf_radial_spectral_radius),
        fmt_f(s.line_radial_spectral_radius),
        fmt_f(s.cf_to_line_spectral_ratio),
        fmt_f(s.cf_radial_eigen_residual),
        fmt_f(s.tree_norm_drift),
        fmt_f(s.line_equal_depth_norm_drift),
        fmt_f(s.tree_coherent_norm_drift),
        fmt_f(s.tree_wall_norm_drift),
        fmt_f(s.cusp_tree_norm_drift),
        fmt_f(s.line_cusp_depth_norm_drift),
        fmt_f(s.box3d_norm_drift),
        fmt_f(s.tree_final_p0),
        fmt_f(s.tree_mean_late_p0),
        fmt_f(s.tree_max_late_p0),
        fmt_f(s.line_equal_depth_final_p0),
        fmt_f(s.line_equal_depth_mean_late_p0),
        fmt_f(s.line_equal_depth_max_late_p0),
        fmt_f(s.line_equal_depth_max_revival_step),
        fmt_f(s.peak_suppression_ratio_d5),
        fmt_f(s.mean_suppression_ratio_d5),
        fmt_f(s.tree_coherent_vs_line_coherent_max_diff),
        fmt_f(s.tree_coherent_max_late_p0),
        fmt_f(s.tree_wall_pre_horizon_max_diff),
        s.tree_wall_first_diff_tick,
        fmt_f(s.tree_wall_post_horizon_max_diff),
        fmt_f(s.cusp_tree_max_late_p0),
        fmt_f(s.cusp_tree_mean_late_p0),
        fmt_f(s.line_cusp_depth_max_late_p0),
        fmt_f(s.line_cusp_depth_mean_late_p0),
        fmt_f(s.cusp_peak_suppression_ratio_d2),
        fmt_f(s.box3d_final_p0),
        fmt_f(s.box3d_max_late_p0),
        fmt_f(s.box3d_max_revival_step),
    );

    format!(
        "{{\n  \"mode\": \"{mode}\",\n  \"elapsedMs\": {:.3},\n  \"darwinism\": {{\n    \"qubitIdeal\": {},\n    \"qutritIdeal\": {},\n    \"imperfectThetaSweep\": [{}],\n    \"crosstalkSweep\": [{}],\n    \"scrambledControl\": {}\n  }},\n  \"kms\": {{\n    \"hamiltonianDim\": {},\n    \"eigenResidualA\": {},\n    \"eigenResidualB\": {},\n    \"quenchUnitaryErr\": {},\n    \"timeReversalOverlapErr\": {},\n    \"betaReports\": [{}],\n    \"survival\": {}\n  }},\n  \"huskClosure\": {{\n    \"sideL\": {},\n    \"bulkDepthDMax\": {},\n    \"beatsT\": {},\n    \"outwardSink\": {},\n    \"weakBackscatter\": {},\n    \"strongBackflow\": {}\n  }}\n}}\n",
        elapsed_ms,
        json_darwinism_regime(&qubit_ideal),
        json_darwinism_regime(&qutrit_ideal),
        imp_json.join(","),
        cross_json.join(","),
        json_darwinism_regime(&scrambled_control),
        kms.hamiltonian_dim,
        fmt_f(kms.eigen_residual_a),
        fmt_f(kms.eigen_residual_b),
        fmt_f(kms.quench_unitary_err),
        fmt_f(kms.time_reversal_overlap_err),
        beta_json.join(","),
        survival_json,
        side_l,
        bulk_depth_d_max,
        beats_t,
        json_husk_regime(&outward_sink),
        json_husk_regime(&weak_backscatter),
        json_husk_regime(&strong_backflow),
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full";
    let mut out_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = "smoke",
            "--full" => mode = "full",
            "--out" => {
                if i + 1 < args.len() {
                    out_path = Some(args[i + 1].clone());
                    i += 1;
                }
            }
            _ => {}
        }
        i += 1;
    }

    let json = run_suite_and_serialize(mode);
    if let Some(p) = out_path {
        fs::write(Path::new(&p), &json).expect("write JSON output");
        println!("Wrote {mode} results to {p}");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_qubit_and_qutrit_darwinism_plateau_and_scrambled_control() {
        let q = run_qubit_darwinism_case("ideal", 6, FRAC_PI_2, 0.0, false, 7, 8);
        assert!(q.norm_drift < 1e-14);
        assert!(q.schmidt_purity_check_err < 1e-13);
        assert!(q.max_conservation_err < 1e-13);
        assert!((q.redundancy_r_delta - 6.0).abs() < 1e-12);
        for k in 0..5 {
            assert!((q.points[k].mutual_info - q.h_s).abs() < 1e-12);
            assert!(q.points[k].discord_opt < 1e-12);
        }
        assert!((q.points[5].mutual_info - 2.0 * q.h_s).abs() < 1e-12);
        assert!((q.points[5].discord_opt - q.h_s).abs() < 1e-12);

        let qt = run_qutrit_darwinism_case(4);
        assert!(qt.norm_drift < 1e-14);
        assert!((qt.redundancy_r_delta - 4.0).abs() < 1e-12);
        for k in 0..3 {
            assert!((qt.points[k].mutual_info - qt.h_s).abs() < 1e-12);
            assert!(qt.points[k].discord_pointer < 1e-12);
        }
        assert!((qt.points[3].mutual_info - 2.0 * qt.h_s).abs() < 1e-12);

        let scr = run_qubit_darwinism_case("scram", 6, 0.0, 0.0, true, 7, 8);
        assert!(scr.norm_drift < 1e-13);
        assert!(scr.max_conservation_err < 1e-12);
        let mean_k1 = scr.points[0].subset_mean_mutual_info.unwrap_or(1.0);
        assert!(mean_k1 < 0.1 * scr.h_s);
        assert!(scr.redundancy_r_delta <= 2.0);
    }

    #[test]
    fn test_imperfect_and_crosstalk_degradation() {
        let low_th = run_qubit_darwinism_case("low_th", 6, 0.12 * PI, 0.0, false, 7, 8);
        assert!(low_th.points[0].mutual_info < 0.5 * low_th.h_s);
        assert!(low_th.points[0].discord_opt > 0.04);
        assert!(low_th.redundancy_r_delta < 6.0);

        let cross = run_qubit_darwinism_case("cross", 6, FRAC_PI_2, 0.55, false, 7, 8);
        assert!(cross.norm_drift < 1e-13);
        let mean_k1 = cross.points[0].subset_mean_mutual_info.unwrap_or(1.0);
        assert!(mean_k1 < 0.25 * cross.h_s);
        assert!(cross.points[4].discord_opt > 0.5);
        assert!(cross.points[5].subset_mean_mutual_info.unwrap_or(0.0).is_finite());
    }

    #[test]
    fn test_kms_fdt_crooks_jarzynski_and_wall_horizon() {
        let kms = run_kms_suite(&[0.5, 1.0, 2.0], 0.0);
        assert!(kms.eigen_residual_a < 1e-12);
        assert!(kms.eigen_residual_b < 1e-12);
        assert!(kms.quench_unitary_err < 1e-12);
        assert!(kms.time_reversal_overlap_err < 1e-12);
        for b in &kms.beta_reports {
            assert!(b.transitions_checked >= 20);
            assert!(b.partition_func_mat_exp_diff < 1e-12);
            assert!(b.max_rho_eig_off_diag < 1e-12);
            assert!(b.max_spectral_kms_rel_err < 1e-12);
            assert!(b.max_quantum_fdt_rel_err < 1e-12);
            assert!(b.max_time_domain_kms_err < 1e-12);
            assert!(b.asym_jarzynski_err < 1e-12);
            assert!(b.asym_crooks_max_rel_err < 1e-12);
            assert!(b.asym_entropy_production > 0.0);
            assert!(b.sym_jarzynski_err < 1e-12);
            assert!(b.sym_crooks_max_rel_err < 1e-12);
        }
        // Perturbed non-Gibbs density matrix must fail both spectral and matrix-exponential KMS
        let non_gibbs = run_kms_suite(&[1.0], 0.25);
        assert!(non_gibbs.beta_reports[0].max_rho_eig_off_diag > 0.01);
        assert!(non_gibbs.beta_reports[0].max_spectral_kms_rel_err > 0.5);
        assert!(non_gibbs.beta_reports[0].max_time_domain_kms_err > 0.05);

        let s = &kms.survival;
        assert!(s.cusp_branching_ge18);
        assert_eq!(s.tree_sites, 364);
        assert_eq!(s.tree_wall_sites, 40);
        assert_eq!(s.cusp_tree_sites, 343);
        assert!(s.cf_to_line_spectral_ratio > 4.2);
        assert!(s.cf_radial_eigen_residual < 1e-12);
        assert!(s.tree_norm_drift < 1e-13);
        assert!(s.line_equal_depth_norm_drift < 1e-13);
        assert!(s.tree_coherent_norm_drift < 1e-13);
        assert!(s.cusp_tree_norm_drift < 1e-13);
        assert!(s.tree_coherent_vs_line_coherent_max_diff < 1e-13);
        assert!(s.tree_wall_pre_horizon_max_diff < 1e-14);
        assert!(s.tree_wall_first_diff_tick >= 2 * s.tree_wall_depth as i64);
        assert!(s.tree_wall_post_horizon_max_diff > 1e-3);
        assert!(s.peak_suppression_ratio_d5 > 10.0);
        assert!(s.mean_suppression_ratio_d5 > 10.0);
        assert!(s.cusp_peak_suppression_ratio_d2 > 10.0);
        assert!(s.box3d_max_late_p0 > 0.05);
    }

    #[test]
    fn test_horosphere_husk_closure_and_nonmarkov_separation() {
        let sink = run_husk_closure_regime("sink", 4, 24, 20, 0.35, FRAC_PI_2);
        let weak = run_husk_closure_regime("weak", 4, 24, 20, 0.35, 0.47 * PI);
        let back = run_husk_closure_regime("back", 4, 24, 20, 0.35, 0.18 * PI);
        for r in [&sink, &weak, &back] {
            assert!(r.max_norm_drift < 1e-13);
            assert!(r.max_local_continuity_err < 1e-13);
            assert!(r.max_div_sum_err < 1e-13);
        }
        assert!(sink.non_markov_l1_max < 1e-12);
        assert!(sink.max_husk_backflow_spike <= 1e-14);
        assert!(sink.gamma_eff_fit > 0.01);
        assert!(weak.non_markov_l1_max > 1e-4 && weak.non_markov_l1_max < back.non_markov_l1_max);
        assert!(back.non_markov_l1_max > 0.08);
        assert!(back.max_husk_backflow_spike > 1e-3);
    }
}
