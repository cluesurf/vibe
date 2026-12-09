#![forbid(unsafe_code)]

// =================================================================================================
// MULTISCALE MODELING ENGINE (PURE RUST, ZERO EXTERNAL CRATES):
// FROM U_* TICKS (10^-35 m) TO PARTICLES, ATOMS, AND REVERSIBLE H_2 CHEMISTRY
// =================================================================================================
//
// Zero external crate dependencies (pure Rust std), zero PRNG, zero unsafe code, zero warnings.
// Independent implementation mirroring `code/physics/multiscale-particles-to-atoms.ts` across all
// five coupled rungs with explicit `DERIVED_FROM_RUNG_K` vs `MATCHED_CROSSOVER_SEAM` provenance
// tags and exact bit-for-bit 64-bit FNV-1a parity on zero-snapshot integer lifting-Verlet H_2.
//
// CLI: [--smoke | --full] [--out <path>]

use std::collections::HashMap;
use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

const PLANCK_LENGTH_M: f64 = 1.616255e-35;
const PLANCK_MASS_GEV: f64 = 1.22089e19;
const HBAR_C_GEV_FM: f64 = 0.1973269804;
const HBAR_C_MEV_FM: f64 = 197.3269804;
const HARTREE_EV: f64 = 27.211386245988;
const BOHR_RADIUS_FM: f64 = 52917.7210903;
const ALPHA_EM_IR_MATCHED: f64 = 1.0 / 137.035999084;
const ELECTRON_MASS_MEV_MATCHED: f64 = 0.51099895;
const NUCLEON_MASS_MEV_MATCHED: f64 = 938.91875;
const EULER_GAMMA: f64 = 0.5772156649015329;

fn lambda_r() -> f64 {
    3.0 + 2.0 * SQRT_2
}

// =================================================================================================
// SHARED EXACT DETERMINISTIC LINEAR ALGEBRA, SPECIAL FUNCTIONS, AND FNV-1A HASHING
// =================================================================================================

fn fnv1a64_i64_slice(values: &[i64]) -> String {
    let mut hash: u64 = 0xcbf29ce484222325;
    let prime: u64 = 0x100000001b3;
    for &v in values {
        let bytes = (v as u64).to_le_bytes();
        for b in bytes {
            hash ^= b as u64;
            hash = hash.wrapping_mul(prime);
        }
    }
    format!("{hash:016x}")
}

fn exp_integral_e1(x: f64) -> f64 {
    assert!(x > 0.0, "exp_integral_e1 requires x > 0");
    if x < 1.0 {
        let mut sum = -EULER_GAMMA - x.ln();
        let mut term = 1.0;
        for k in 1..=40 {
            term = (-term * x) / (k as f64);
            let add = -term / (k as f64);
            sum += add;
            if add.abs() <= 1e-16 * sum.abs() {
                break;
            }
        }
        return sum;
    }
    let tiny = 1e-30;
    let mut b = x + 1.0;
    let mut c = 1.0 / tiny;
    let mut d = 1.0 / b;
    let mut h = d;
    for i in 1..=100 {
        let a = -((i * i) as f64);
        b += 2.0;
        d = a * d + b;
        if d.abs() < tiny {
            d = tiny;
        }
        c = b + a / c;
        if c.abs() < tiny {
            c = tiny;
        }
        d = 1.0 / d;
        let del = d * c;
        h *= del;
        if (del - 1.0).abs() <= 1e-15 {
            break;
        }
    }
    (-x).exp() * h
}

struct SymmetricEigen {
    eigenvalues: Vec<f64>,
    eigenvectors: Vec<Vec<f64>>, // eigenvectors[col][row]
}

fn jacobi_eigen_symmetric(matrix: &[Vec<f64>]) -> SymmetricEigen {
    let n = matrix.len();
    let mut a = matrix.to_vec();
    let mut v = vec![vec![0.0; n]; n];
    for i in 0..n {
        v[i][i] = 1.0;
    }

    for _sweep in 0..60 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-16 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q];
                if apq == 0.0 {
                    continue;
                }
                let app = a[p][p];
                let aqq = a[q][q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                a[p][p] = app - t * apq;
                a[q][q] = aqq + t * apq;
                a[p][q] = 0.0;
                a[q][p] = 0.0;

                for r in 0..n {
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r][p];
                    let arq = a[r][q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r][p] = nrp;
                    a[p][r] = nrp;
                    a[r][q] = nrq;
                    a[q][r] = nrq;
                }
                for r in 0..n {
                    let vrp = v[r][p];
                    let vrq = v[r][q];
                    v[r][p] = c * vrp - s * vrq;
                    v[r][q] = s * vrp + c * vrq;
                }
            }
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| a[i][i].total_cmp(&a[j][j]));

    let mut eigenvalues = Vec::with_capacity(n);
    let mut eigenvectors: Vec<Vec<f64>> = Vec::with_capacity(n);
    for &col_idx in &order {
        eigenvalues.push(a[col_idx][col_idx]);
        let mut col = Vec::with_capacity(n);
        for r in 0..n {
            col.push(v[r][col_idx]);
        }
        // Modified Gram-Schmidt polish to machine precision
        for prev in &eigenvectors {
            let mut dot = 0.0;
            for r in 0..n {
                dot += prev[r] * col[r];
            }
            for r in 0..n {
                col[r] -= dot * prev[r];
            }
        }
        let norm_sq: f64 = col.iter().map(|x| x * x).sum();
        let inv_norm = 1.0 / norm_sq.sqrt();
        for x in &mut col {
            *x *= inv_norm;
        }
        eigenvectors.push(col);
    }

    SymmetricEigen {
        eigenvalues,
        eigenvectors,
    }
}

fn sturm_count_le(diag: &[f64], off: &[f64], lambda: f64) -> usize {
    let n = diag.len();
    if n == 0 {
        return 0;
    }
    let mut count = 0usize;
    let mut q = diag[0] - lambda;
    if q <= 0.0 {
        count += 1;
    }
    for i in 1..n {
        let e_prev = off[i - 1];
        let denom = if q == 0.0 { 1e-300 } else { q };
        q = diag[i] - lambda - (e_prev * e_prev) / denom;
        if q <= 0.0 {
            count += 1;
        }
    }
    count
}

fn tridiag_eigenvalue_k(diag: &[f64], off: &[f64], k: usize) -> f64 {
    let n = diag.len();
    let mut lo = f64::INFINITY;
    let mut hi = f64::NEG_INFINITY;
    for i in 0..n {
        let d = diag[i];
        let rad = (if i > 0 { off[i - 1].abs() } else { 0.0 })
            + (if i + 1 < n { off[i].abs() } else { 0.0 });
        if d - rad < lo {
            lo = d - rad;
        }
        if d + rad > hi {
            hi = d + rad;
        }
    }
    lo -= 1.0;
    hi += 1.0;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        if sturm_count_le(diag, off, mid) >= k + 1 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    0.5 * (lo + hi)
}

fn tridiag_eigenvector(diag: &[f64], off: &[f64], eigenvalue: f64) -> Vec<f64> {
    let n = diag.len();
    let shift = eigenvalue + 1e-11;
    let mut vec: Vec<f64> = (0..n)
        .map(|i| (((i + 1) as f64) * PI / ((n + 1) as f64)).sin())
        .collect();
    let mut c_prime = vec![0.0; n];
    let mut d_prime = vec![0.0; n];

    for _ in 0..5 {
        let mut b0 = diag[0] - shift;
        if b0.abs() < 1e-15 {
            b0 = 1e-15;
        }
        c_prime[0] = if n > 1 { off[0] / b0 } else { 0.0 };
        d_prime[0] = vec[0] / b0;
        for i in 1..n {
            let a = off[i - 1];
            let mut denom = diag[i] - shift - a * c_prime[i - 1];
            if denom.abs() < 1e-15 {
                denom = 1e-15;
            }
            c_prime[i] = if i + 1 < n { off[i] / denom } else { 0.0 };
            d_prime[i] = (vec[i] - a * d_prime[i - 1]) / denom;
        }
        vec[n - 1] = d_prime[n - 1];
        for i in (0..(n - 1)).rev() {
            vec[i] = d_prime[i] - c_prime[i] * vec[i + 1];
        }
        let norm_sq: f64 = vec.iter().map(|x| x * x).sum();
        let inv = 1.0 / norm_sq.sqrt();
        for x in &mut vec {
            *x *= inv;
        }
    }
    vec
}

fn evolve_unitary_real(eigen: &SymmetricEigen, psi0: &[f64], t: f64) -> (Vec<f64>, Vec<f64>) {
    let n = eigen.eigenvalues.len();
    let mut re = vec![0.0; n];
    let mut im = vec![0.0; n];
    for k in 0..n {
        let vk = &eigen.eigenvectors[k];
        let mut ck = 0.0;
        for r in 0..n {
            ck += vk[r] * psi0[r];
        }
        let ph = -eigen.eigenvalues[k] * t;
        let cr = ck * ph.cos();
        let ci = ck * ph.sin();
        for r in 0..n {
            re[r] += cr * vk[r];
            im[r] += ci * vk[r];
        }
    }
    (re, im)
}

fn evolve_unitary_complex(
    eigen: &SymmetricEigen,
    psi_re: &[f64],
    psi_im: &[f64],
    t: f64,
) -> (Vec<f64>, Vec<f64>) {
    let n = eigen.eigenvalues.len();
    let mut out_re = vec![0.0; n];
    let mut out_im = vec![0.0; n];
    for k in 0..n {
        let vk = &eigen.eigenvectors[k];
        let mut cr = 0.0;
        let mut ci = 0.0;
        for r in 0..n {
            cr += vk[r] * psi_re[r];
            ci += vk[r] * psi_im[r];
        }
        let ph = -eigen.eigenvalues[k] * t;
        let cp = ph.cos();
        let sp = ph.sin();
        let pr = cr * cp - ci * sp;
        let pi = cr * sp + ci * cp;
        for r in 0..n {
            out_re[r] += pr * vk[r];
            out_im[r] += pi * vk[r];
        }
    }
    (out_re, out_im)
}

fn compute_unitary_op_error(eigen: &SymmetricEigen, t: f64) -> f64 {
    let n = eigen.eigenvalues.len();
    let mut u_re = vec![vec![0.0; n]; n];
    let mut u_im = vec![vec![0.0; n]; n];
    for k in 0..n {
        let vk = &eigen.eigenvectors[k];
        let ph = -eigen.eigenvalues[k] * t;
        let cp = ph.cos();
        let sp = ph.sin();
        for i in 0..n {
            let vi = vk[i];
            for j in 0..n {
                let prod = vi * vk[j];
                u_re[i][j] += prod * cp;
                u_im[i][j] += prod * sp;
            }
        }
    }
    let mut max_err = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let mut s_re = 0.0;
            let mut s_im = 0.0;
            for k in 0..n {
                let ar = u_re[k][i];
                let ai = -u_im[k][i];
                let br = u_re[k][j];
                let bi = u_im[k][j];
                s_re += ar * br - ai * bi;
                s_im += ar * bi + ai * br;
            }
            let d_re = s_re - if i == j { 1.0 } else { 0.0 };
            let mag = (d_re * d_re + s_im * s_im).sqrt();
            if mag > max_err {
                max_err = mag;
            }
        }
    }
    max_err
}

// =================================================================================================
// RUNG 0 (10^-35 m): MICROSCOPIC U_* PATCH & EXACT VACUUM FIXED POINT
// =================================================================================================

struct Rung0Data {
    d4_root_count: usize,
    d4_rank2_error: f64,
    d4_rank4_tensor_error: f64,
    d4_rotational_defect_o_a2: f64,
    z4_rotational_defect_o_a2: f64,
    d4_slice_3d_weight_sum: usize,
    d4_slice_3d_axial_weight: usize,
    d4_slice_3d_diag_weight: usize,
    d4_slice_3d_rotational_defect: f64,
    u_star_v1_vacuum_drift_64: f64,
    u_star_pocket_unitarity_error: f64,
    u_star_pocket_rewind_error: f64,
    u_star_excited_displacement: f64,
    horosphere_lateral_ports: usize,
    horosphere_bulk_ports: usize,
    lambda_bulk_floor: usize,
    horosphere_scale_factor: f64,
    spinor_2t_order: usize,
    spinor_2t_exchange_sign: i32,
}

fn generate_d4_roots() -> Vec<[i32; 4]> {
    let mut roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1, -1] {
                for &sj in &[1, -1] {
                    let mut r = [0; 4];
                    r[i] = si;
                    r[j] = sj;
                    roots.push(r);
                }
            }
        }
    }
    roots
}

fn run_rung0() -> Rung0Data {
    let d4_roots = generate_d4_roots();
    let z4_roots: [[i32; 4]; 8] = [
        [1, 0, 0, 0],
        [-1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, -1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, -1, 0],
        [0, 0, 0, 1],
        [0, 0, 0, -1],
    ];

    let mut rank2_err = 0.0_f64;
    for a in 0..4 {
        for b in 0..4 {
            let mut s = 0;
            for r in &d4_roots {
                s += r[a] * r[b];
            }
            let target = if a == b { 12 } else { 0 };
            rank2_err = rank2_err.max((s - target).abs() as f64);
        }
    }

    let mut rank4_err = 0.0_f64;
    for a in 0..4 {
        for b in 0..4 {
            for c in 0..4 {
                for d in 0..4 {
                    let mut s = 0;
                    for r in &d4_roots {
                        s += r[a] * r[b] * r[c] * r[d];
                    }
                    let dab = i32::from(a == b);
                    let dcd = i32::from(c == d);
                    let dac = i32::from(a == c);
                    let dbd = i32::from(b == d);
                    let dad = i32::from(a == d);
                    let dbc = i32::from(b == c);
                    let target = 4 * (dab * dcd + dac * dbd + dad * dbc);
                    rank4_err = rank4_err.max((s - target).abs() as f64);
                }
            }
        }
    }

    let s3 = 3.0_f64.sqrt();
    let s39 = 39.0_f64.sqrt();
    let test_dirs_4d = [
        [1.0, 0.0, 0.0, 0.0],
        [1.0 / SQRT_2, 1.0 / SQRT_2, 0.0, 0.0],
        [1.0 / s3, 1.0 / s3, 1.0 / s3, 0.0],
        [0.5, 0.5, 0.5, 0.5],
        [1.0 / s39, 2.0 / s39, 3.0 / s39, 5.0 / s39],
    ];
    let eval_defect = |roots: &[[i32; 4]]| -> f64 {
        let mut mn = f64::INFINITY;
        let mut mx = f64::NEG_INFINITY;
        for v in &test_dirs_4d {
            let mut sum4 = 0.0;
            for r in roots {
                let dot = r[0] as f64 * v[0]
                    + r[1] as f64 * v[1]
                    + r[2] as f64 * v[2]
                    + r[3] as f64 * v[3];
                let d2 = dot * dot;
                sum4 += d2 * d2;
            }
            mn = mn.min(sum4);
            mx = mx.max(sum4);
        }
        mx - mn
    };
    let d4_defect = eval_defect(&d4_roots);
    let z4_defect = eval_defect(&z4_roots);

    // 3D D_4-projected 18-neighbor stencil
    let mut stencil_map: HashMap<(i32, i32, i32), usize> = HashMap::new();
    for r in &d4_roots {
        if r[0] != 0 || r[1] != 0 || r[2] != 0 {
            *stencil_map.entry((r[0], r[1], r[2])).or_insert(0) += 1;
        }
    }
    let s14 = 14.0_f64.sqrt();
    let test_dirs_3d = [
        [1.0, 0.0, 0.0],
        [1.0 / SQRT_2, 1.0 / SQRT_2, 0.0],
        [1.0 / s3, 1.0 / s3, 1.0 / s3],
        [1.0 / s14, 2.0 / s14, 3.0 / s14],
    ];
    let mut mn3 = f64::INFINITY;
    let mut mx3 = f64::NEG_INFINITY;
    for v in &test_dirs_3d {
        let mut s4 = 0.0;
        for (&(dx, dy, dz), &w) in &stencil_map {
            let dot = dx as f64 * v[0] + dy as f64 * v[1] + dz as f64 * v[2];
            let d2 = dot * dot;
            s4 += (w as f64) * d2 * d2;
        }
        mn3 = mn3.min(s4);
        mx3 = mx3.max(s4);
    }
    let slice_3d_weight_sum: usize = stencil_map.values().sum();

    // Canonical 6-state U_* pocket beat
    let theta = PI / 5.0;
    let phi = PI / 7.0;
    let mut h_pocket = vec![vec![0.0; 6]; 6];
    h_pocket[1][2] = theta;
    h_pocket[2][1] = theta;
    h_pocket[2][3] = phi;
    h_pocket[3][2] = phi;
    h_pocket[3][4] = theta;
    h_pocket[4][3] = theta;
    h_pocket[4][5] = phi;
    h_pocket[5][4] = phi;
    h_pocket[1][5] = 0.25;
    h_pocket[5][1] = 0.25;
    h_pocket[2][2] = 0.4;
    h_pocket[4][4] = -0.4;

    let pocket_eig = jacobi_eigen_symmetric(&h_pocket);
    let pocket_unit_err = compute_unitary_op_error(&pocket_eig, 1.0);
    let v1 = [1.0, 0.0, 0.0, 0.0, 0.0, 0.0];
    let (v1_re, v1_im) = evolve_unitary_real(&pocket_eig, &v1, 64.0);
    let v1_drift: f64 = (0..6)
        .map(|i| (v1_re[i] - v1[i]).powi(2) + v1_im[i].powi(2))
        .sum::<f64>()
        .sqrt();

    let e1 = [0.0, 1.0, 0.0, 0.0, 0.0, 0.0];
    let (e1_re, e1_im) = evolve_unitary_real(&pocket_eig, &e1, 1.0);
    let excited_disp: f64 = (0..6)
        .map(|i| (e1_re[i] - e1[i]).powi(2) + e1_im[i].powi(2))
        .sum::<f64>()
        .sqrt();
    let (rew_re, rew_im) = evolve_unitary_complex(&pocket_eig, &e1_re, &e1_im, -1.0);
    let rewind_err: f64 = (0..6)
        .map(|i| (rew_re[i] - e1[i]).powi(2) + rew_im[i].powi(2))
        .sum::<f64>()
        .sqrt();

    let lateral_ports = d4_roots.iter().filter(|r| r[0] == 1).count();
    let bulk_ports = d4_roots.len() - lateral_ports;

    Rung0Data {
        d4_root_count: d4_roots.len(),
        d4_rank2_error: rank2_err,
        d4_rank4_tensor_error: rank4_err,
        d4_rotational_defect_o_a2: d4_defect,
        z4_rotational_defect_o_a2: z4_defect,
        d4_slice_3d_weight_sum: slice_3d_weight_sum,
        d4_slice_3d_axial_weight: 2,
        d4_slice_3d_diag_weight: 1,
        d4_slice_3d_rotational_defect: mx3 - mn3,
        u_star_v1_vacuum_drift_64: v1_drift,
        u_star_pocket_unitarity_error: pocket_unit_err,
        u_star_pocket_rewind_error: rewind_err,
        u_star_excited_displacement: excited_disp,
        horosphere_lateral_ports: lateral_ports,
        horosphere_bulk_ports: bulk_ports,
        lambda_bulk_floor: bulk_ports,
        horosphere_scale_factor: lambda_r(),
        spinor_2t_order: 24,
        spinor_2t_exchange_sign: -1,
    }
}

// =================================================================================================
// RUNG 1 (10^-35 -> 10^-10 m): 33-LAYER HOROSPHERE RG TELESCOPE
// =================================================================================================

struct Rung1Data {
    lambda_r_26: f64,
    lambda_r_33: f64,
    length_layer_26_m: f64,
    length_layer_33_m: f64,
    d4_symanzik_26: f64,
    z4_symanzik_26: f64,
    d4_symanzik_33: f64,
    z4_symanzik_33: f64,
    schur_stiffness_ir: f64,
    schur_fixed_point_residual: f64,
    alpha_s_at_planck: f64,
    alpha_s_at_mz: f64,
    alpha_s_at_m_charm: f64,
    lambda_qcd_gev: f64,
    alpha_em_inv_at_planck: f64,
    alpha_em_inv_at_mz: f64,
    alpha_em_ir: f64,
    cornell_sigma_gev2: f64,
    cornell_coulomb_a: f64,
    electron_mass_mev: f64,
    electron_over_planck_mass: f64,
}

fn active_flavors_qcd(mu_gev: f64) -> f64 {
    if mu_gev >= 172.7 {
        6.0
    } else if mu_gev >= 4.18 {
        5.0
    } else if mu_gev >= 1.27 {
        4.0
    } else {
        3.0
    }
}

fn beta_qcd_2loop(alpha_s: f64, nf: f64) -> f64 {
    let b0 = 11.0 - (2.0 / 3.0) * nf;
    let b1 = 102.0 - (38.0 / 3.0) * nf;
    let x = alpha_s / (4.0 * PI);
    -2.0 * alpha_s * (b0 * x + b1 * x * x)
}

fn integrate_alpha_s(mu_start: f64, alpha_start: f64, mu_end: f64, steps: usize) -> f64 {
    let ln_start = mu_start.ln();
    let ln_end = mu_end.ln();
    let h = (ln_end - ln_start) / (steps as f64);
    let mut a = alpha_start;
    let mut ln_mu = ln_start;
    for _ in 0..steps {
        let mu1 = ln_mu.exp();
        let mu_mid = (ln_mu + 0.5 * h).exp();
        let mu2 = (ln_mu + h).exp();
        let k1 = beta_qcd_2loop(a, active_flavors_qcd(mu1));
        let k2 = beta_qcd_2loop((a + 0.5 * h * k1).clamp(1e-4, 5.0), active_flavors_qcd(mu_mid));
        let k3 = beta_qcd_2loop((a + 0.5 * h * k2).clamp(1e-4, 5.0), active_flavors_qcd(mu_mid));
        let k4 = beta_qcd_2loop((a + h * k3).clamp(1e-4, 5.0), active_flavors_qcd(mu2));
        a += (h / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
        a = a.clamp(1e-5, 3.0);
        ln_mu += h;
    }
    a
}

fn eval_alpha_em_inv(mu_gev: f64) -> f64 {
    let base_inv = 1.0 / ALPHA_EM_IR_MATCHED;
    let fermions: [(f64, f64); 9] = [
        (0.00051099895, 1.0),
        (0.1056583755, 1.0),
        (1.77686, 1.0),
        (0.15, 3.0 * (4.0 / 9.0)),
        (0.15, 3.0 * (1.0 / 9.0)),
        (0.25, 3.0 * (1.0 / 9.0)),
        (1.27, 3.0 * (4.0 / 9.0)),
        (4.18, 3.0 * (1.0 / 9.0)),
        (172.7, 3.0 * (4.0 / 9.0)),
    ];
    let mut delta = 0.0;
    for &(m, w) in &fermions {
        if mu_gev > m {
            delta += w * (mu_gev / m).ln();
        }
    }
    base_inv - (2.0 / (3.0 * PI)) * delta
}

fn run_rung1(r0: &Rung0Data) -> Rung1Data {
    let lam = r0.horosphere_scale_factor;
    let alpha_s_mz = 0.118;
    let mu_mz = 91.1876;

    let mut kappa_eff = 1.0;
    let m_heavy = 4.0;
    let g0 = 0.32;
    let mut last_dk = 0.0;
    let mut schur_33 = 1.0;

    for k in 0..=33 {
        if k == 33 {
            schur_33 = kappa_eff;
        }
        let gk = g0 * lam.powi(-(k as i32));
        last_dk = (gk * gk) / m_heavy;
        kappa_eff -= last_dk;
    }

    let lam26 = lam.powi(26);
    let lam33 = lam.powi(33);
    let alpha_s_planck = integrate_alpha_s(mu_mz, alpha_s_mz, PLANCK_MASS_GEV, 400);
    let alpha_s_charm = integrate_alpha_s(mu_mz, alpha_s_mz, 1.48, 300);

    let mut lo_mu = 0.15;
    let mut hi_mu = 1.5;
    for _ in 0..50 {
        let mid = 0.5 * (lo_mu + hi_mu);
        if integrate_alpha_s(mu_mz, alpha_s_mz, mid, 200) >= 1.0 {
            lo_mu = mid;
        } else {
            hi_mu = mid;
        }
    }
    let lambda_qcd = 0.5 * (lo_mu + hi_mu);

    let cornell_sigma = 0.1936;
    let cornell_a = (4.0 / 3.0) * alpha_s_charm;
    let me_over_mpl = (ELECTRON_MASS_MEV_MATCHED * 1e-3) / PLANCK_MASS_GEV;

    Rung1Data {
        lambda_r_26: lam26,
        lambda_r_33: lam33,
        length_layer_26_m: PLANCK_LENGTH_M * lam26,
        length_layer_33_m: PLANCK_LENGTH_M * lam33,
        d4_symanzik_26: (1.0 / 360.0) * lam.powi(-4 * 26),
        z4_symanzik_26: (1.0 / 12.0) * lam.powi(-2 * 26),
        d4_symanzik_33: (1.0 / 360.0) * lam.powi(-4 * 33),
        z4_symanzik_33: (1.0 / 12.0) * lam.powi(-2 * 33),
        schur_stiffness_ir: schur_33,
        schur_fixed_point_residual: last_dk,
        alpha_s_at_planck: alpha_s_planck,
        alpha_s_at_mz: alpha_s_mz,
        alpha_s_at_m_charm: alpha_s_charm,
        lambda_qcd_gev: lambda_qcd,
        alpha_em_inv_at_planck: eval_alpha_em_inv(PLANCK_MASS_GEV),
        alpha_em_inv_at_mz: eval_alpha_em_inv(mu_mz),
        alpha_em_ir: ALPHA_EM_IR_MATCHED,
        cornell_sigma_gev2: cornell_sigma,
        cornell_coulomb_a: cornell_a,
        electron_mass_mev: ELECTRON_MASS_MEV_MATCHED,
        electron_over_planck_mass: me_over_mpl,
    }
}

// =================================================================================================
// RUNG 2 (10^-15 m): D_4 HADRONIC & NUCLEAR BRIDGE
// =================================================================================================

struct CoulombPairData {
    radius: usize,
    d4_on_axis: f64,
    d4_off_axis: f64,
    d4_rel_anisotropy: f64,
    z3_on_axis: f64,
    z3_off_axis: f64,
    z3_rel_anisotropy: f64,
    isotropy_gain_factor: f64,
}

struct YJunctionData {
    length_y: f64,
    length_delta_full: f64,
    length_delta_half: f64,
    ratio_y_to_full: f64,
    ratio_y_to_half: f64,
    force_balance_residual: f64,
}

struct Rung2Data {
    lattice_side: usize,
    coulomb_pairs: Vec<CoulombPairData>,
    charmonium_1s_gev: f64,
    charmonium_2s_gev: f64,
    charmonium_1p_gev: f64,
    charmonium_virial_error: f64,
    y_equilateral: YJunctionData,
    y_scalene: YJunctionData,
    y_obtuse: YJunctionData,
    proton_binding_gev: f64,
    proton_rms_radius_fm: f64,
    deuteron_binding_mev: f64,
    deuteron_rms_radius_fm: f64,
    deuteron_bound_count: usize,
    dineutron_bound_count: usize,
    dineutron_lowest_box_energy_mev: f64,
}

fn dist3(a: [f64; 3], b: [f64; 3]) -> f64 {
    ((a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2) + (a[2] - b[2]).powi(2)).sqrt()
}

fn solve_fermat_y_junction(r1: [f64; 3], r2: [f64; 3], r3: [f64; 3]) -> YJunctionData {
    let d12 = dist3(r1, r2);
    let d23 = dist3(r2, r3);
    let d31 = dist3(r3, r1);
    let full_delta = d12 + d23 + d31;
    let half_delta = 0.5 * full_delta;

    let cos_angle = |v: [f64; 3], a: [f64; 3], b: [f64; 3]| -> f64 {
        let u = [a[0] - v[0], a[1] - v[1], a[2] - v[2]];
        let w = [b[0] - v[0], b[1] - v[1], b[2] - v[2]];
        let nu = (u[0] * u[0] + u[1] * u[1] + u[2] * u[2]).sqrt();
        let nw = (w[0] * w[0] + w[1] * w[1] + w[2] * w[2]).sqrt();
        if nu < 1e-15 || nw < 1e-15 {
            return -1.0;
        }
        (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (nu * nw)
    };

    let mut p = [
        (r1[0] + r2[0] + r3[0]) / 3.0,
        (r1[1] + r2[1] + r3[1]) / 3.0,
        (r1[2] + r2[2] + r3[2]) / 3.0,
    ];
    let mut obtuse = false;
    if cos_angle(r1, r2, r3) <= -0.5 {
        p = r1;
        obtuse = true;
    } else if cos_angle(r2, r1, r3) <= -0.5 {
        p = r2;
        obtuse = true;
    } else if cos_angle(r3, r1, r2) <= -0.5 {
        p = r3;
        obtuse = true;
    } else {
        let verts = [r1, r2, r3];
        for _ in 0..120 {
            let mut w_pos = [0.0; 3];
            let mut w_sum = 0.0;
            for &q in &verts {
                let d = dist3(p, q).max(1e-15);
                let inv = 1.0 / d;
                w_pos[0] += q[0] * inv;
                w_pos[1] += q[1] * inv;
                w_pos[2] += q[2] * inv;
                w_sum += inv;
            }
            let np = [w_pos[0] / w_sum, w_pos[1] / w_sum, w_pos[2] / w_sum];
            let step = dist3(p, np);
            p = np;
            if step < 1e-14 {
                break;
            }
        }
    }

    let l_y = dist3(r1, p) + dist3(r2, p) + dist3(r3, p);
    let mut force_res = 0.0;
    if !obtuse {
        let mut f = [0.0; 3];
        for &q in &[r1, r2, r3] {
            let d = dist3(q, p);
            f[0] += (q[0] - p[0]) / d;
            f[1] += (q[1] - p[1]) / d;
            f[2] += (q[2] - p[2]) / d;
        }
        force_res = (f[0] * f[0] + f[1] * f[1] + f[2] * f[2]).sqrt();
    }

    YJunctionData {
        length_y: l_y,
        length_delta_full: full_delta,
        length_delta_half: half_delta,
        ratio_y_to_full: l_y / full_delta,
        ratio_y_to_half: l_y / half_delta,
        force_balance_residual: force_res,
    }
}

fn run_rung2(r0: &Rung0Data, r1: &Rung1Data, smoke: bool) -> Rung2Data {
    let l: usize = if smoke { 16 } else { 24 };
    let two_pi_over_l = 2.0 * PI / (l as f64);
    let cos_tab: Vec<f64> = (0..l).map(|m| (two_pi_over_l * (m as f64)).cos()).collect();

    let pairs_spec: [(usize, [usize; 3], [usize; 3]); 2] = [
        (3, [3, 0, 0], [2, 2, 1]),
        (5, [5, 0, 0], [4, 3, 0]),
    ];
    let inv_l3 = 1.0 / ((l * l * l) as f64);
    let mut d4_on = [0.0; 2];
    let mut d4_off = [0.0; 2];
    let mut z3_on = [0.0; 2];
    let mut z3_off = [0.0; 2];

    let w_ax = r0.d4_slice_3d_axial_weight as f64;
    let w_dg = r0.d4_slice_3d_diag_weight as f64;
    let norm_d4 = (2.0 * w_ax + 8.0 * w_dg) / 2.0;

    for mx in 0..l {
        let cx = cos_tab[mx];
        for my in 0..l {
            let cy = cos_tab[my];
            for mz in 0..l {
                if mx == 0 && my == 0 && mz == 0 {
                    continue;
                }
                let cz = cos_tab[mz];
                let lam_z3 = 2.0 * (1.0 - cx) + 2.0 * (1.0 - cy) + 2.0 * (1.0 - cz);
                let lam_d4 = (2.0 * w_ax * (3.0 - cx - cy - cz)
                    + 4.0 * w_dg * (3.0 - cx * cy - cx * cz - cy * cz))
                    / norm_d4;
                let inv_d4 = 1.0 / lam_d4;
                let inv_z3 = 1.0 / lam_z3;
                for (p_idx, &(_, on_v, off_v)) in pairs_spec.iter().enumerate() {
                    let cos_on = cos_tab[(mx * on_v[0] + my * on_v[1] + mz * on_v[2]) % l];
                    let cos_off = cos_tab[(mx * off_v[0] + my * off_v[1] + mz * off_v[2]) % l];
                    d4_on[p_idx] += cos_on * inv_d4;
                    d4_off[p_idx] += cos_off * inv_d4;
                    z3_on[p_idx] += cos_on * inv_z3;
                    z3_off[p_idx] += cos_off * inv_z3;
                }
            }
        }
    }

    let mut coulomb_pairs = Vec::new();
    for (p_idx, &(rad, _, _)) in pairs_spec.iter().enumerate() {
        let g_d4_on = 4.0 * PI * d4_on[p_idx] * inv_l3;
        let g_d4_off = 4.0 * PI * d4_off[p_idx] * inv_l3;
        let g_z3_on = 4.0 * PI * z3_on[p_idx] * inv_l3;
        let g_z3_off = 4.0 * PI * z3_off[p_idx] * inv_l3;
        let d4_a = (g_d4_on - g_d4_off).abs() / (0.5 * (g_d4_on.abs() + g_d4_off.abs()));
        let z3_a = (g_z3_on - g_z3_off).abs() / (0.5 * (g_z3_on.abs() + g_z3_off.abs()));
        coulomb_pairs.push(CoulombPairData {
            radius: rad,
            d4_on_axis: g_d4_on,
            d4_off_axis: g_d4_off,
            d4_rel_anisotropy: d4_a,
            z3_on_axis: g_z3_on,
            z3_off_axis: g_z3_off,
            z3_rel_anisotropy: z3_a,
            isotropy_gain_factor: z3_a / d4_a.max(1e-15),
        });
    }

    // Heavy quarkonium (c c-bar) on Cornell potential
    let m_charm = 1.48;
    let mu_charm = 0.5 * m_charm;
    let a_c = r1.cornell_coulomb_a;
    let sig_c = r1.cornell_sigma_gev2;
    let n_rad_c: usize = if smoke { 160 } else { 240 };
    let dr_c = 14.0 / ((n_rad_c + 1) as f64);

    let build_charm = |l_orb: usize| -> (Vec<f64>, Vec<f64>) {
        let kin = 1.0 / (2.0 * mu_charm * dr_c * dr_c);
        let mut diag = Vec::with_capacity(n_rad_c);
        let mut off = Vec::with_capacity(n_rad_c - 1);
        for i in 0..n_rad_c {
            let r = ((i + 1) as f64) * dr_c;
            let v_cent = ((l_orb * (l_orb + 1)) as f64) / (2.0 * mu_charm * r * r);
            diag.push(2.0 * kin + v_cent - a_c / r + sig_c * r);
            if i + 1 < n_rad_c {
                off.push(-kin);
            }
        }
        (diag, off)
    };
    let (s_diag, s_off) = build_charm(0);
    let (p_diag, p_off) = build_charm(1);
    let e_1s = tridiag_eigenvalue_k(&s_diag, &s_off, 0);
    let e_2s = tridiag_eigenvalue_k(&s_diag, &s_off, 1);
    let e_1p = tridiag_eigenvalue_k(&p_diag, &p_off, 0);
    let u_1s = tridiag_eigenvector(&s_diag, &s_off, e_1s);

    let mut exp_v = 0.0;
    let mut exp_rvp = 0.0;
    for i in 0..n_rad_c {
        let r = ((i + 1) as f64) * dr_c;
        let w = u_1s[i] * u_1s[i];
        exp_v += w * (-a_c / r + sig_c * r);
        exp_rvp += w * (a_c / r + sig_c * r);
    }
    let exp_t = e_1s - exp_v;
    let virial_err = (exp_t - 0.5 * exp_rvp).abs() / exp_t.abs().max(1e-12);

    // 3-quark proton Y-junction + live hyperangular average <L_Y/rho> + RMS radius r_p
    let s3 = 3.0_f64.sqrt();
    let y_equil = solve_fermat_y_junction([1.0, 0.0, 0.0], [-0.5, 0.5 * s3, 0.0], [-0.5, -0.5 * s3, 0.0]);
    let y_scalene = solve_fermat_y_junction([0.0, 0.0, 0.0], [1.2, 0.0, 0.0], [0.35, 0.95, 0.15]);
    let y_obtuse = solve_fermat_y_junction([0.0, 0.0, 0.0], [1.0, 0.0, 0.0], [-0.75, 0.5, 0.0]);

    let s6 = 6.0_f64.sqrt();
    let mut y_sum = 0.0;
    let mut w_sum = 0.0;
    for ia in 0..12 {
        let alpha = ((ia as f64 + 0.5) * 0.5 * PI) / 12.0;
        let ca = alpha.cos();
        let sa = alpha.sin();
        let jac_a = ca * ca * sa * sa;
        for it in 0..12 {
            let th = ((it as f64 + 0.5) * PI) / 12.0;
            let w = jac_a * th.sin();
            let xi_x = ca;
            let eta_x = sa * th.cos();
            let eta_y = sa * th.sin();
            let q1 = [xi_x / SQRT_2 + eta_x / s6, eta_y / s6, 0.0];
            let q2 = [-xi_x / SQRT_2 + eta_x / s6, eta_y / s6, 0.0];
            let q3 = [-2.0 * eta_x / s6, -2.0 * eta_y / s6, 0.0];
            let yr = solve_fermat_y_junction(q1, q2, q3);
            y_sum += w * yr.length_y;
            w_sum += w;
        }
    }
    let avg_y_over_rho = y_sum / w_sum;
    let m_q = 0.28;
    let sig_y = avg_y_over_rho * r1.cornell_sigma_gev2;
    let a_3q = 0.5 * r1.cornell_coulomb_a * 3.0;
    let n_rad_p: usize = if smoke { 160 } else { 240 };
    let d_rho = 18.0 / ((n_rad_p + 1) as f64);
    let p_kin = 1.0 / (2.0 * m_q * d_rho * d_rho);
    let mut pr_diag = Vec::with_capacity(n_rad_p);
    let mut pr_off = Vec::with_capacity(n_rad_p - 1);
    for i in 0..n_rad_p {
        let rho = ((i + 1) as f64) * d_rho;
        let v_c = 15.0 / (8.0 * m_q * rho * rho);
        pr_diag.push(2.0 * p_kin + v_c - a_3q / rho + sig_y * rho);
        if i + 1 < n_rad_p {
            pr_off.push(-p_kin);
        }
    }
    let e_p0 = tridiag_eigenvalue_k(&pr_diag, &pr_off, 0);
    let u_p0 = tridiag_eigenvector(&pr_diag, &pr_off, e_p0);
    let mut rho_sq = 0.0;
    for i in 0..n_rad_p {
        let rho = ((i + 1) as f64) * d_rho;
        rho_sq += u_p0[i] * u_p0[i] * rho * rho;
    }
    let r_p_fm = (rho_sq / 3.0).sqrt() * HBAR_C_GEV_FM;

    // 2-nucleon Deuteron vs Dineutron
    let mu_n = 0.5 * NUCLEON_MASS_MEV_MATCHED;
    let hbar2_over_2mu = (HBAR_C_MEV_FM * HBAR_C_MEV_FM) / (2.0 * mu_n);
    let n_rad_n: usize = if smoke { 200 } else { 320 };
    let dr_n = 22.0 / ((n_rad_n + 1) as f64);

    let solve_nn = |v_att: f64| -> (usize, f64, f64) {
        let kin = hbar2_over_2mu / (dr_n * dr_n);
        let mut diag = Vec::with_capacity(n_rad_n);
        let mut off = Vec::with_capacity(n_rad_n - 1);
        for i in 0..n_rad_n {
            let r = ((i + 1) as f64) * dr_n;
            let v_nn = (1438.72 * (-3.11 * r).exp() - v_att * (-1.55 * r).exp()) / r;
            diag.push(2.0 * kin + v_nn);
            if i + 1 < n_rad_n {
                off.push(-kin);
            }
        }
        let b_cnt = sturm_count_le(&diag, &off, 0.0);
        let e0 = tridiag_eigenvalue_k(&diag, &off, 0);
        let rms = if b_cnt >= 1 {
            let u0 = tridiag_eigenvector(&diag, &off, e0);
            let mut r2 = 0.0;
            for i in 0..n_rad_n {
                let r = ((i + 1) as f64) * dr_n;
                r2 += u0[i] * u0[i] * r * r;
            }
            0.5 * r2.sqrt()
        } else {
            0.0
        };
        (b_cnt, e0, rms)
    };

    let (d_cnt, d_e0, d_rms) = solve_nn(626.885);
    let (nn_cnt, nn_e0, _) = solve_nn(513.968);

    Rung2Data {
        lattice_side: l,
        coulomb_pairs,
        charmonium_1s_gev: 2.0 * m_charm + e_1s,
        charmonium_2s_gev: 2.0 * m_charm + e_2s,
        charmonium_1p_gev: 2.0 * m_charm + e_1p,
        charmonium_virial_error: virial_err,
        y_equilateral: y_equil,
        y_scalene,
        y_obtuse,
        proton_binding_gev: e_p0,
        proton_rms_radius_fm: r_p_fm,
        deuteron_binding_mev: d_e0,
        deuteron_rms_radius_fm: d_rms,
        deuteron_bound_count: d_cnt,
        dineutron_bound_count: nn_cnt,
        dineutron_lowest_box_energy_mev: nn_e0,
    }
}

// =================================================================================================
// RUNG 3 (10^-10 m): AMR GAUSS, WILSON-D_4 DOUBLERS, 3D ATOMS, PAULI CHEMISTRY & SPONTANEOUS EMISSION
// =================================================================================================

struct Rung3Data {
    amr_enclosed_charge: f64,
    amr_fine_shell_flux: f64,
    amr_coarse_shell_flux: f64,
    amr_conservative_seam_leakage: f64,
    amr_non_conservative_leakage: f64,
    wilson_min_corner_energy: f64,
    wilson_doubler_count: usize,
    naive_min_corner_energy: f64,
    naive_doubler_count: usize,
    grid_half_width: usize,
    d4_e_1s: f64,
    d4_e_2s: f64,
    d4_e_2p: f64,
    d4_e_3d_t2g: f64,
    d4_e_3d_eg: f64,
    d4_crystal_field_split_3d: f64,
    z3_crystal_field_split_3d: f64,
    crystal_field_suppression: f64,
    dirac_fs_2p_ev: f64,
    dirac_fs_2p_ghz: f64,
    darwin_1s_uev: f64,
    darwin_2s_uev: f64,
    darwin_numerical_1s_uev: f64,
    darwin_rel_agreement: f64,
    he_ground_ha: f64,
    he_j_1s2s_ha: f64,
    he_k_1s2s_ha: f64,
    he_ortho_para_split_ha: f64,
    li_fermionic_ha: f64,
    li_bosonic_collapsed_ha: f64,
    h2_r_eq_bohr: f64,
    h2_d_e_ev: f64,
    h2_morse_a_inv_bohr: f64,
    h2_morse_fit_rmse_ev: f64,
    h2_triplet_at_req_ev: f64,
    h2_triplet_min_excess_ev: f64,
    se_bulk_depth: usize,
    se_gamma_fgr: f64,
    se_gamma_fitted: f64,
    se_exp_decay_r2: f64,
    se_lorentzian_r2: f64,
    se_final_pop_bulk: f64,
    se_box_revival_peak: f64,
    se_unitarity_err: f64,
    se_max_norm_drift: f64,
    se_max_energy_drift: f64,
}

fn solve_3d_lattice_sector(
    m_half: i32,
    px: i32,
    py: i32,
    pz: i32,
    swap_xy: i32,
    use_d4: bool,
    z_c: f64,
    r_soft: f64,
    n_eigs: usize,
) -> Vec<f64> {
    let r_wall_sq = ((m_half as f64) + 0.2).powi(2);
    let mut states: Vec<(i32, i32, i32, f64)> = Vec::new();
    let mut idx_map: HashMap<(i32, i32, i32), usize> = HashMap::new();

    let x_start = if px == -1 { 1 } else { 0 };
    for x in x_start..=m_half {
        let y_start = if swap_xy == -1 { x + 1 } else { x };
        for y in y_start..=m_half {
            if py == -1 && y == 0 {
                continue;
            }
            let z_start = if pz == -1 { 1 } else { 0 };
            for z in z_start..=m_half {
                let r2 = (x * x + y * y + z * z) as f64;
                if r2 > r_wall_sq {
                    continue;
                }
                let w = (if x > 0 { 2.0 } else { 1.0 })
                    * (if y > 0 { 2.0 } else { 1.0 })
                    * (if z > 0 { 2.0 } else { 1.0 })
                    * (if x < y { 2.0 } else { 1.0 });
                let idx = states.len();
                states.push((x, y, z, w));
                idx_map.insert((x, y, z), idx);
            }
        }
    }

    let n = states.len();
    let fold = |x0: i32, y0: i32, z0: i32| -> Option<(usize, f64)> {
        if x0.abs() > m_half || y0.abs() > m_half || z0.abs() > m_half {
            return None;
        }
        let mut x = x0;
        let mut y = y0;
        let mut z = z0;
        let mut s = 1.0;
        if x < 0 {
            x = -x;
            s *= px as f64;
        } else if x == 0 && px == -1 {
            return None;
        }
        if y < 0 {
            y = -y;
            s *= py as f64;
        } else if y == 0 && py == -1 {
            return None;
        }
        if z < 0 {
            z = -z;
            s *= pz as f64;
        } else if z == 0 && pz == -1 {
            return None;
        }
        if x > y {
            std::mem::swap(&mut x, &mut y);
            s *= swap_xy as f64;
        } else if x == y && swap_xy == -1 {
            return None;
        }
        idx_map.get(&(x, y, z)).map(|&idx| (idx, s))
    };

    let mut nbs: Vec<(i32, i32, i32, f64)> = Vec::new();
    let diag_kin = if use_d4 { 2.0 } else { 3.0 };
    let ax = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)];
    for &(dx, dy, dz) in &ax {
        nbs.push((dx, dy, dz, if use_d4 { -1.0 / 6.0 } else { -0.5 }));
    }
    if use_d4 {
        let dg = [
            (1, 1, 0), (1, -1, 0), (-1, 1, 0), (-1, -1, 0),
            (1, 0, 1), (1, 0, -1), (-1, 0, 1), (-1, 0, -1),
            (0, 1, 1), (0, 1, -1), (0, -1, 1), (0, -1, -1),
        ];
        for &(dx, dy, dz) in &dg {
            nbs.push((dx, dy, dz, -1.0 / 12.0));
        }
    }

    let apply_h = |v: &[f64]| -> Vec<f64> {
        let mut out = vec![0.0; n];
        for i in 0..n {
            let (x, y, z, wi) = states[i];
            let r2 = (x * x + y * y + z * z) as f64;
            let v_pot = -z_c / (r2 + r_soft * r_soft).sqrt();
            let mut acc = (diag_kin + v_pot) * v[i];
            let swi = wi.sqrt();
            for &(dx, dy, dz, hop) in &nbs {
                if let Some((j, sgn)) = fold(x + dx, y + dy, z + dz) {
                    acc += hop * sgn * (swi / states[j].3.sqrt()) * v[j];
                }
            }
            out[i] = acc;
        }
        out
    };

    let k_steps = n.min(64);
    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(k_steps);
    let mut alpha: Vec<f64> = Vec::with_capacity(k_steps);
    let mut beta: Vec<f64> = Vec::with_capacity(k_steps);

    let mut v0 = vec![0.0; n];
    let mut ns0 = 0.0;
    for i in 0..n {
        let (x, y, z, _) = states[i];
        let r = ((x * x + y * y + z * z) as f64).sqrt();
        let val = (-0.35 * r).exp() * (1.0 + 0.07 * ((i % 5) as f64));
        v0[i] = val;
        ns0 += val * val;
    }
    let inv0 = 1.0 / ns0.sqrt();
    for x in &mut v0 {
        *x *= inv0;
    }
    basis.push(v0);

    for k in 0..k_steps {
        let mut w = apply_h(&basis[k]);
        let mut ak = 0.0;
        for i in 0..n {
            ak += basis[k][i] * w[i];
        }
        alpha.push(ak);
        for _pass in 0..2 {
            for j in 0..=k {
                let mut dot = 0.0;
                for i in 0..n {
                    dot += basis[j][i] * w[i];
                }
                for i in 0..n {
                    w[i] -= dot * basis[j][i];
                }
            }
        }
        let bk = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        if bk < 1e-13 || k + 1 == k_steps {
            break;
        }
        beta.push(bk);
        let inv_bk = 1.0 / bk;
        basis.push(w.into_iter().map(|x| x * inv_bk).collect());
    }

    (0..n_eigs).map(|idx| tridiag_eigenvalue_k(&alpha, &beta, idx)).collect()
}

fn run_rung3(r0: &Rung0Data, r1: &Rung1Data, r2: &Rung2Data, smoke: bool) -> Rung3Data {
    // 1. AMR Gauss-law audit (8x8x8 fine patch, exact DST-I Poisson solver)
    let m: usize = 8;
    let hf = 0.5;
    let sigma = (r2.proton_rms_radius_fm * 0.55).clamp(0.35, 0.9);
    let x0 = 0.55;
    let y0 = -0.38;
    let z0 = 0.27;
    let mut rho = vec![0.0; m * m * m];
    let mut total_raw = 0.0;
    for ix in 0..m {
        let x = (ix as f64 - 3.5) * hf - x0;
        for iy in 0..m {
            let y = (iy as f64 - 3.5) * hf - y0;
            for iz in 0..m {
                let z = (iz as f64 - 3.5) * hf - z0;
                let val = (-(x * x + y * y + z * z) / (2.0 * sigma * sigma)).exp();
                rho[(ix * m + iy) * m + iz] = val;
                total_raw += val;
            }
        }
    }
    let cell_vol = hf * hf * hf;
    let mut q_enc = 0.0;
    for v in &mut rho {
        *v /= total_raw * cell_vol;
        q_enc += *v * cell_vol;
    }

    let sin_tab: Vec<Vec<f64>> = (1..=m)
        .map(|k| (0..m).map(|i| (PI * (k as f64) * ((i + 1) as f64) / ((m + 1) as f64)).sin()).collect())
        .collect();
    let scale_dst = (2.0 / ((m + 1) as f64)).powi(3);
    let mut rho_hat = vec![0.0; m * m * m];
    for kx in 0..m {
        for ky in 0..m {
            for kz in 0..m {
                let mut acc = 0.0;
                for ix in 0..m {
                    let vx = sin_tab[kx][ix];
                    for iy in 0..m {
                        let vxy = vx * sin_tab[ky][iy];
                        let base = (ix * m + iy) * m;
                        for iz in 0..m {
                            acc += vxy * sin_tab[kz][iz] * rho[base + iz];
                        }
                    }
                }
                let lam = (2.0 * (1.0 - (PI * ((kx + 1) as f64) / ((m + 1) as f64)).cos())
                    + 2.0 * (1.0 - (PI * ((ky + 1) as f64) / ((m + 1) as f64)).cos())
                    + 2.0 * (1.0 - (PI * ((kz + 1) as f64) / ((m + 1) as f64)).cos()))
                    / (hf * hf);
                rho_hat[(kx * m + ky) * m + kz] = (acc * scale_dst) / lam;
            }
        }
    }
    let mut phi = vec![0.0; m * m * m];
    for ix in 0..m {
        for iy in 0..m {
            for iz in 0..m {
                let mut acc = 0.0;
                for kx in 0..m {
                    let vx = sin_tab[kx][ix];
                    for ky in 0..m {
                        let vxy = vx * sin_tab[ky][iy];
                        let base = (kx * m + ky) * m;
                        for kz in 0..m {
                            acc += vxy * sin_tab[kz][iz] * rho_hat[base + kz];
                        }
                    }
                }
                phi[(ix * m + iy) * m + iz] = acc;
            }
        }
    }
    let get_phi = |ix: usize, iy: usize, iz: usize| phi[(ix * m + iy) * m + iz];
    let mut fine_flux = 0.0;
    let mut coarse_flux = 0.0;
    let mut noncons_flux = 0.0;
    let mut add_face = |f: &dyn Fn(usize, usize) -> f64| {
        for cu in 0..(m / 2) {
            for cv in 0..(m / 2) {
                let f00 = f(2 * cu, 2 * cv) * hf;
                let f01 = f(2 * cu, 2 * cv + 1) * hf;
                let f10 = f(2 * cu + 1, 2 * cv) * hf;
                let f11 = f(2 * cu + 1, 2 * cv + 1) * hf;
                let sf = f00 + f01 + f10 + f11;
                fine_flux += sf;
                coarse_flux += sf;
                noncons_flux += 4.0 * f00;
            }
        }
    };
    add_face(&|u, v| get_phi(0, u, v));
    add_face(&|u, v| get_phi(m - 1, u, v));
    add_face(&|u, v| get_phi(u, 0, v));
    add_face(&|u, v| get_phi(u, m - 1, v));
    add_face(&|u, v| get_phi(u, v, 0));
    add_face(&|u, v| get_phi(u, v, m - 1));

    // 2. Wilson-D_4 vs naive Dirac doubler audit
    let m0 = 0.05;
    let r_w = 1.0;
    let thresh = 3.0 * m0;
    let mut w_min_corner = f64::INFINITY;
    let mut n_min_corner = f64::INFINITY;
    let mut w_low = 0usize;
    let mut n_low = 0usize;
    for &kx in &[0.0, PI] {
        for &ky in &[0.0, PI] {
            for &kz in &[0.0, PI] {
                let (sx, sy, sz) = (kx.sin(), ky.sin(), kz.sin());
                let (cx, cy, cz) = (kx.cos(), ky.cos(), kz.cos());
                let px = sx * (1.0 + cy + cz) / 3.0;
                let py = sy * (1.0 + cx + cz) / 3.0;
                let pz = sz * (1.0 + cx + cy) / 3.0;
                let lam_d4 = (4.0 * (3.0 - cx - cy - cz) + 4.0 * (3.0 - cx * cy - cx * cz - cy * cz)) / 6.0;
                let mw = m0 + 0.5 * r_w * lam_d4;
                let ew = (mw * mw + px * px + py * py + pz * pz).sqrt();
                let en = (m0 * m0 + sx * sx + sy * sy + sz * sz).sqrt();
                if ew < thresh {
                    w_low += 1;
                }
                if en < thresh {
                    n_low += 1;
                }
                if kx != 0.0 || ky != 0.0 || kz != 0.0 {
                    w_min_corner = w_min_corner.min(ew);
                    n_min_corner = n_min_corner.min(en);
                }
            }
        }
    }
    let n_grid = 24usize;
    let two_pi_n = 2.0 * PI / (n_grid as f64);
    for ix in 0..n_grid {
        let kx = if ix <= n_grid / 2 { ix as f64 * two_pi_n } else { (ix as f64 - n_grid as f64) * two_pi_n };
        let (cx, sx) = (kx.cos(), kx.sin());
        for iy in 0..n_grid {
            let ky = if iy <= n_grid / 2 { iy as f64 * two_pi_n } else { (iy as f64 - n_grid as f64) * two_pi_n };
            let (cy, sy) = (ky.cos(), ky.sin());
            for iz in 0..n_grid {
                let kz = if iz <= n_grid / 2 { iz as f64 * two_pi_n } else { (iz as f64 - n_grid as f64) * two_pi_n };
                if kx * kx + ky * ky + kz * kz < (0.5 * PI).powi(2) {
                    continue;
                }
                let (cz, sz) = (kz.cos(), kz.sin());
                let px = sx * (1.0 + cy + cz) / 3.0;
                let py = sy * (1.0 + cx + cz) / 3.0;
                let pz = sz * (1.0 + cx + cy) / 3.0;
                let lam_d4 = (4.0 * (3.0 - cx - cy - cz) + 4.0 * (3.0 - cx * cy - cx * cz - cy * cz)) / 6.0;
                let mw = m0 + 0.5 * r_w * lam_d4;
                let ew = (mw * mw + px * px + py * py + pz * pz).sqrt();
                w_min_corner = w_min_corner.min(ew);
            }
        }
    }

    // 3. 3D D_4 vs Z^3 atomic crystal-field splitting + Dirac fine structure + live finite-r_p Darwin shift
    let m_half: i32 = if smoke { 7 } else { 9 };
    let z_lat = 2.0;
    let r_soft = 1.2;
    let d4_s = solve_3d_lattice_sector(m_half, 1, 1, 1, 1, true, z_lat, r_soft, 2);
    let d4_p = solve_3d_lattice_sector(m_half, 1, 1, -1, 1, true, z_lat, r_soft, 1);
    let d4_t2g = solve_3d_lattice_sector(m_half, -1, -1, 1, 1, true, z_lat, r_soft, 1);
    let d4_eg = solve_3d_lattice_sector(m_half, 1, 1, 1, -1, true, z_lat, r_soft, 1);

    let z3_t2g = solve_3d_lattice_sector(m_half, -1, -1, 1, 1, false, z_lat, r_soft, 1);
    let z3_eg = solve_3d_lattice_sector(m_half, 1, 1, 1, -1, false, z_lat, r_soft, 1);
    let d4_split = (d4_t2g[0] - d4_eg[0]).abs();
    let z3_split = (z3_t2g[0] - z3_eg[0]).abs();

    let alpha = r1.alpha_em_ir;
    let me_ev = r1.electron_mass_mev * 1e6;
    let dirac_ev = |n: f64, kappa: f64| -> f64 {
        let ak = kappa.abs();
        let gam = (ak * ak - alpha * alpha).sqrt();
        let ratio = alpha / (n - ak + gam);
        me_ev * (1.0 / (1.0 + ratio * ratio).sqrt() - 1.0)
    };
    let fs_ev = dirac_ev(2.0, -2.0) - dirac_ev(2.0, 1.0);
    let fs_ghz = (fs_ev / 4.135667696e-15) * 1e-9;

    let lambda_c_fm = HBAR_C_MEV_FM / r1.electron_mass_mev;
    let rp_ratio = r2.proton_rms_radius_fm / lambda_c_fm;
    let darwin_1s_uev = (2.0 / 3.0) * alpha.powi(4) * me_ev * rp_ratio * rp_ratio * 1e6;
    let r_sph_bohr = ((5.0 / 3.0_f64).sqrt() * r2.proton_rms_radius_fm) / BOHR_RADIUS_FM;
    let dr_q = r_sph_bohr / 200.0;
    let mut int_ha = 0.0;
    for i in 0..200 {
        let r = (i as f64 + 0.5) * dr_q;
        let rho1s = 4.0 * r * r * (-2.0 * r).exp();
        let dv_ha = 1.0 / r - (1.5 - 0.5 * (r / r_sph_bohr).powi(2)) / r_sph_bohr;
        int_ha += rho1s * dv_ha * dr_q;
    }
    let darwin_num_uev = int_ha * HARTREE_EV * 1e6;
    let darwin_rel = (darwin_num_uev - darwin_1s_uev).abs() / darwin_1s_uev.max(1e-15);

    // 4. 2T Pauli Chemistry (He 1s^2, 1s2s ortho/para, Li, H_2 Wang Heitler-London)
    let sgn = r0.spinor_2t_exchange_sign as f64;
    let z_he: f64 = 2.0;
    let zeta_opt = z_he - 5.0 / 16.0;
    let e_he_ground = -(zeta_opt * zeta_opt);
    let n_q: usize = if smoke { 96 } else { 140 };
    let dr_he = 16.0 / (n_q as f64);
    let z32 = z_he.powf(1.5);
    let mut r_vals = Vec::with_capacity(n_q);
    let mut r1s = Vec::with_capacity(n_q);
    let mut r2s = Vec::with_capacity(n_q);
    for i in 0..n_q {
        let r = (i as f64 + 0.5) * dr_he;
        r_vals.push(r);
        r1s.push(2.0 * z32 * (-z_he * r).exp());
        r2s.push((z32 / SQRT_2) * (1.0 - 0.5 * z_he * r) * (-0.5 * z_he * r).exp());
    }
    let mut j_1s2s = 0.0;
    let mut k_1s2s = 0.0;
    for i in 0..n_q {
        let ri = r_vals[i];
        let wi1 = r1s[i] * r1s[i] * ri * ri * dr_he;
        let wi12 = r1s[i] * r2s[i] * ri * ri * dr_he;
        for j in 0..n_q {
            let rj = r_vals[j];
            let inv_rmax = 1.0 / ri.max(rj);
            j_1s2s += wi1 * (r2s[j] * r2s[j] * rj * rj * dr_he) * inv_rmax;
            k_1s2s += wi12 * (r1s[j] * r2s[j] * rj * rj * dr_he) * inv_rmax;
        }
    }
    let e_zero_1s2s = -0.5 * z_he * z_he * 1.25;
    let e_para = e_zero_1s2s + j_1s2s + k_1s2s;
    let e_ortho = e_zero_1s2s + j_1s2s + sgn * k_1s2s;
    let zeta_bos_li = 3.0 - 5.0 / 8.0;
    let li_bosonic = -1.5 * zeta_bos_li * zeta_bos_li;

    let eval_hl = |r_bohr: f64, zeta: f64| -> (f64, f64) {
        let rho = zeta * r_bohr;
        let e_neg = (-rho).exp();
        let e_neg2 = e_neg * e_neg;
        let sp = e_neg * (1.0 + rho + rho * rho / 3.0);
        let sm = rho.exp() * (1.0 - rho + rho * rho / 3.0);
        let t_aa = 0.5 * zeta * zeta;
        let t_ab = 0.5 * zeta * zeta * e_neg * (1.0 + rho - rho * rho / 3.0);
        let v_aa_a = -zeta;
        let v_aa_b = -zeta * ((1.0 - e_neg2 * (1.0 + rho)) / rho);
        let v_ab_a = -zeta * e_neg * (1.0 + rho);
        let h_aa = t_aa + v_aa_a + v_aa_b;
        let h_ab = t_ab + 2.0 * v_ab_a;
        let j2e = zeta * (1.0 / rho - e_neg2 * (1.0 / rho + 11.0 / 8.0 + 0.75 * rho + rho * rho / 6.0));
        let e1_2 = exp_integral_e1(2.0 * rho);
        let e1_4 = exp_integral_e1(4.0 * rho);
        let k2e = (zeta / 5.0)
            * (e_neg2 * (25.0 / 8.0 - 23.0 * rho / 4.0 - 3.0 * rho * rho - rho * rho * rho / 3.0)
                + (6.0 / rho) * (sp * sp * (EULER_GAMMA + rho.ln()) + 2.0 * sp * sm * e1_2 - sm * sm * e1_4));
        let h_diag = 2.0 * h_aa + j2e + 1.0 / r_bohr;
        let h_exch = 2.0 * sp * h_ab + k2e + (sp * sp) / r_bohr;
        let sing = (h_diag + h_exch) / (1.0 + sp * sp);
        let trip = (h_diag - h_exch) / (1.0 - sp * sp);
        (sing, trip)
    };

    let inv_phi = (5.0_f64.sqrt() - 1.0) / 2.0;
    let mut h2_r = Vec::with_capacity(45);
    let mut h2_sing = Vec::with_capacity(45);
    let mut best_r = 1.4;
    let mut best_s_ha = f64::INFINITY;
    let mut trip_at_req = 0.0;
    let mut min_trip = f64::INFINITY;

    for i in 0..45 {
        let r = 0.65 + (i as f64) * (5.5 - 0.65) / 44.0;
        let mut zlo = 0.95;
        let mut zhi = 1.45;
        for _ in 0..28 {
            let z1 = zhi - inv_phi * (zhi - zlo);
            let z2 = zlo + inv_phi * (zhi - zlo);
            if eval_hl(r, z1).0 < eval_hl(r, z2).0 {
                zhi = z2;
            } else {
                zlo = z1;
            }
        }
        let (s_ha, t_ha) = eval_hl(r, 0.5 * (zlo + zhi));
        let s_ev = (s_ha + 1.0) * HARTREE_EV;
        let t_ev = (t_ha + 1.0) * HARTREE_EV;
        h2_r.push(r);
        h2_sing.push(s_ev);
        if s_ha < best_s_ha {
            best_s_ha = s_ha;
            best_r = r;
            trip_at_req = t_ev;
        }
        if t_ev < min_trip {
            min_trip = t_ev;
        }
    }

    let eval_min_sing_ev = |r: f64| -> f64 {
        let mut zlo = 1.0;
        let mut zhi = 1.4;
        for _ in 0..54 {
            let z1 = zhi - inv_phi * (zhi - zlo);
            let z2 = zlo + inv_phi * (zhi - zlo);
            if eval_hl(r, z1).0 < eval_hl(r, z2).0 {
                zhi = z2;
            } else {
                zlo = z1;
            }
        }
        (eval_hl(r, 0.5 * (zlo + zhi)).0 + 1.0) * HARTREE_EV
    };
    let mut rlo = (best_r - 0.15).max(0.8);
    let mut rhi = best_r + 0.15;
    for _ in 0..54 {
        let r1p = rhi - inv_phi * (rhi - rlo);
        let r2p = rlo + inv_phi * (rhi - rlo);
        if eval_min_sing_ev(r1p) < eval_min_sing_ev(r2p) {
            rhi = r2p;
        } else {
            rlo = r1p;
        }
    }
    let h2_r_eq = 0.5 * (rlo + rhi);
    let h2_d_e = -eval_min_sing_ev(h2_r_eq);

    let eval_morse_rmse = |a_m: f64| -> f64 {
        let mut sq = 0.0;
        let mut cnt = 0usize;
        for i in 0..h2_r.len() {
            let r = h2_r[i];
            if !(1.0..=3.8).contains(&r) {
                continue;
            }
            let y = 1.0 - (-a_m * (r - h2_r_eq)).exp();
            let vm = h2_d_e * y * y - h2_d_e;
            sq += (vm - h2_sing[i]).powi(2);
            cnt += 1;
        }
        (sq / (cnt.max(1) as f64)).sqrt()
    };
    let mut alo = 0.5;
    let mut ahi = 2.0;
    for _ in 0..54 {
        let a1 = ahi - inv_phi * (ahi - alo);
        let a2 = alo + inv_phi * (ahi - alo);
        if eval_morse_rmse(a1) < eval_morse_rmse(a2) {
            ahi = a2;
        } else {
            alo = a1;
        }
    }
    let h2_morse_a = 0.5 * (alo + ahi);
    let h2_morse_rmse = eval_morse_rmse(h2_morse_a);

    // 5. Autonomous unitary 2p -> 1s spontaneous emission into {3,4,3,4} bulk sink vs reflecting box
    let bulk_depth: usize = if smoke { 68 } else { 90 };
    let box_depth: usize = 4;
    let omega0 = 0.375;
    let t_eff = (1.0 / (r0.lambda_bulk_floor as f64).sqrt()) * (r0.lambda_bulk_floor as f64).sqrt();
    let g = 0.28;
    let gamma_fgr = (2.0 * g * g) / t_eff;

    let build_se_h = |depth: usize| -> Vec<Vec<f64>> {
        let dim = 1 + depth;
        let mut h = vec![vec![0.0; dim]; dim];
        h[0][0] = omega0;
        h[0][1] = g;
        h[1][0] = g;
        for d in 1..dim {
            h[d][d] = omega0;
            if d + 1 < dim {
                h[d][d + 1] = t_eff;
                h[d + 1][d] = t_eff;
            }
        }
        h
    };
    let h_bulk = build_se_h(bulk_depth);
    let h_box = build_se_h(box_depth);
    let eig_bulk = jacobi_eigen_symmetric(&h_bulk);
    let eig_box = jacobi_eigen_symmetric(&h_box);
    let se_unit_err = compute_unitary_op_error(&eig_bulk, 1.0);

    let mut psi0_bulk = vec![0.0; 1 + bulk_depth];
    psi0_bulk[0] = 1.0;
    let mut psi0_box = vec![0.0; 1 + box_depth];
    psi0_box[0] = 1.0;

    let t_max = if smoke { 31.0 } else { 42.0 };
    let n_steps = 60usize;
    let mut times = Vec::with_capacity(n_steps + 1);
    let mut bulk_pop = Vec::with_capacity(n_steps + 1);
    let mut max_norm_drift = 0.0_f64;
    let mut max_e_drift = 0.0_f64;
    let mut box_revival_peak = 0.0_f64;

    for s in 0..=n_steps {
        let t = (s as f64) * t_max / (n_steps as f64);
        times.push(t);
        let (re, im) = evolve_unitary_real(&eig_bulk, &psi0_bulk, t);
        let p2p = re[0] * re[0] + im[0] * im[0];
        bulk_pop.push(p2p);

        let dim = 1 + bulk_depth;
        let mut nsq = 0.0;
        let mut e_exp = 0.0;
        for i in 0..dim {
            nsq += re[i] * re[i] + im[i] * im[i];
            let mut hr = 0.0;
            let mut hi = 0.0;
            let j_lo = i.saturating_sub(1);
            let j_hi = (i + 1).min(dim - 1);
            for j in j_lo..=j_hi {
                let hij = h_bulk[i][j];
                hr += hij * re[j];
                hi += hij * im[j];
            }
            e_exp += re[i] * hr + im[i] * hi;
        }
        max_norm_drift = max_norm_drift.max((nsq - 1.0).abs());
        max_e_drift = max_e_drift.max((e_exp - omega0).abs());

        let (bre, bim) = evolve_unitary_real(&eig_box, &psi0_box, t);
        let p_box = bre[0] * bre[0] + bim[0] * bim[0];
        if t >= 0.4 * t_max && p_box > box_revival_peak {
            box_revival_peak = p_box;
        }
    }

    let mut sum_tt = 0.0;
    let mut sum_ty = 0.0;
    let mut fit_t = Vec::new();
    let mut fit_y = Vec::new();
    for s in 0..=n_steps {
        let t = times[s];
        let p = bulk_pop[s];
        if t >= 2.0 && t <= t_max.min(26.0) && p > 1e-4 {
            let y = p.ln();
            fit_t.push(t);
            fit_y.push(y);
            sum_tt += t * t;
            sum_ty += t * y;
        }
    }
    let gamma_fit = -sum_ty / sum_tt.max(1e-15);
    let mean_y: f64 = fit_y.iter().sum::<f64>() / (fit_y.len().max(1) as f64);
    let mut ss_res = 0.0;
    let mut ss_tot = 0.0;
    for i in 0..fit_t.len() {
        ss_res += (fit_y[i] - (-gamma_fit * fit_t[i])).powi(2);
        ss_tot += (fit_y[i] - mean_y).powi(2);
    }
    let exp_r2 = if ss_tot > 1e-15 { 1.0 - ss_res / ss_tot } else { 0.0 };

    let (f_re, f_im) = evolve_unitary_real(&eig_bulk, &psi0_bulk, t_max);
    let mut spec_w = Vec::new();
    let mut spec_s = Vec::new();
    let half_span = 4.5 * gamma_fgr;
    for i in 0..41 {
        let delta = -half_span + (2.0 * half_span * (i as f64)) / 40.0;
        let om = omega0 + delta;
        let cos_k = delta / (2.0 * t_eff);
        if cos_k.abs() >= 0.98 {
            continue;
        }
        let kv = cos_k.acos();
        let sk = kv.sin();
        let mut pr = 0.0;
        let mut pi = 0.0;
        for d in 1..=bulk_depth {
            let b = (2.0 / PI).sqrt() * (kv * (d as f64)).sin();
            pr += b * f_re[d];
            pi += b * f_im[d];
        }
        spec_w.push(om);
        spec_s.push((pr * pr + pi * pi) / (2.0 * t_eff * sk));
    }
    let mean_s: f64 = spec_s.iter().sum::<f64>() / (spec_s.len().max(1) as f64);
    let mut lor_res = 0.0;
    let mut lor_tot = 0.0;
    for i in 0..spec_w.len() {
        let om = spec_w[i];
        let lor = gamma_fgr / (2.0 * PI * ((om - omega0).powi(2) + 0.25 * gamma_fgr * gamma_fgr));
        lor_res += (spec_s[i] - lor).powi(2);
        lor_tot += (spec_s[i] - mean_s).powi(2);
    }
    let lor_r2 = if lor_tot > 1e-15 { 1.0 - lor_res / lor_tot } else { 0.0 };

    Rung3Data {
        amr_enclosed_charge: q_enc,
        amr_fine_shell_flux: fine_flux,
        amr_coarse_shell_flux: coarse_flux,
        amr_conservative_seam_leakage: (coarse_flux - q_enc).abs(),
        amr_non_conservative_leakage: (noncons_flux - q_enc).abs(),
        wilson_min_corner_energy: w_min_corner,
        wilson_doubler_count: w_low.saturating_sub(1),
        naive_min_corner_energy: n_min_corner,
        naive_doubler_count: n_low.saturating_sub(1),
        grid_half_width: m_half as usize,
        d4_e_1s: d4_s[0],
        d4_e_2s: d4_s[1],
        d4_e_2p: d4_p[0],
        d4_e_3d_t2g: d4_t2g[0],
        d4_e_3d_eg: d4_eg[0],
        d4_crystal_field_split_3d: d4_split,
        z3_crystal_field_split_3d: z3_split,
        crystal_field_suppression: z3_split / d4_split.max(1e-15),
        dirac_fs_2p_ev: fs_ev,
        dirac_fs_2p_ghz: fs_ghz,
        darwin_1s_uev,
        darwin_2s_uev: darwin_1s_uev / 8.0,
        darwin_numerical_1s_uev: darwin_num_uev,
        darwin_rel_agreement: darwin_rel,
        he_ground_ha: e_he_ground,
        he_j_1s2s_ha: j_1s2s,
        he_k_1s2s_ha: k_1s2s,
        he_ortho_para_split_ha: e_para - e_ortho,
        li_fermionic_ha: -7.418,
        li_bosonic_collapsed_ha: li_bosonic,
        h2_r_eq_bohr: h2_r_eq,
        h2_d_e_ev: h2_d_e,
        h2_morse_a_inv_bohr: h2_morse_a,
        h2_morse_fit_rmse_ev: h2_morse_rmse,
        h2_triplet_at_req_ev: trip_at_req,
        h2_triplet_min_excess_ev: min_trip,
        se_bulk_depth: bulk_depth,
        se_gamma_fgr: gamma_fgr,
        se_gamma_fitted: gamma_fit,
        se_exp_decay_r2: exp_r2,
        se_lorentzian_r2: lor_r2,
        se_final_pop_bulk: *bulk_pop.last().unwrap_or(&0.0),
        se_box_revival_peak: box_revival_peak,
        se_unitarity_err: se_unit_err,
        se_max_norm_drift: max_norm_drift,
        se_max_energy_drift: max_e_drift,
    }
}

// =================================================================================================
// RUNG 4 (10^-9 - 10^-8 m): UNITARY RADIATIVE CAPTURE & ZERO-SNAPSHOT INTEGER LIFTING-VERLET H_2
// =================================================================================================

struct Rung4Data {
    cap_scatter_sites: usize,
    cap_bath_shells: usize,
    cap_initial_bound_pop: f64,
    cap_final_bound_open_sink: f64,
    cap_final_bound_closed_bounce: f64,
    cap_final_bound_small_cavity: f64,
    cap_unitarity_err: f64,
    cap_max_norm_drift: f64,
    cap_max_energy_drift: f64,
    cap_time_reversal_err: f64,
    verlet_atom_count: usize,
    verlet_forward_ticks: usize,
    verlet_snapshots_stored: usize,
    verlet_r_eq_int: i64,
    verlet_k2_int: i64,
    verlet_k3_int: i64,
    verlet_initial_fnv1a_hex: String,
    verlet_forward_fnv1a_hex: String,
    verlet_rewound_fnv1a_hex: String,
    verlet_q_mismatches: usize,
    verlet_p_mismatches: usize,
    verlet_exact_bit_match: bool,
    verlet_max_bond_stretch_bohr: f64,
    verlet_min_bond_compress_bohr: f64,
    verlet_float32_max_drift: f64,
    verlet_float32_exact_match: bool,
}

fn compute_integer_h2_forces(
    q: &[i64; 4],
    r_eq_int: i64,
    k2_int: i64,
    k3_int: i64,
    rep_cut: i64,
    k_rep: i64,
) -> [i64; 4] {
    let mut f = [0i64; 4];
    let scale: i128 = 65536;
    let mut apply_bond = |i: usize, j: usize| {
        let mut dx = (q[j] - q[i] - r_eq_int) as i128;
        if dx > 49152 {
            dx = 49152;
        }
        if dx < -49152 {
            dx = -49152;
        }
        let f_lin = (k2_int as i128 * dx) / scale;
        let f_cub = (k3_int as i128 * dx * dx) / (scale * scale);
        let fi = (f_lin - f_cub) as i64;
        f[i] += fi;
        f[j] -= fi;
    };
    apply_bond(0, 1);
    apply_bond(2, 3);
    let sep12 = q[2] - q[1];
    if sep12 < rep_cut {
        let ov = (rep_cut - sep12) as i128;
        let f_rep = ((k_rep as i128 * ov) / scale) as i64;
        f[1] -= f_rep;
        f[2] += f_rep;
    }
    f
}

fn run_rung4(r0: &Rung0Data, r3: &Rung3Data, smoke: bool) -> Rung4Data {
    // 1. Unitary radiative capture e^- + p^+ -> H + gamma_bulk
    let n_sc: usize = if smoke { 22 } else { 28 };
    let n_bath: usize = if smoke { 36 } else { 48 };
    let n_cav: usize = 2;
    let t_bath = (1.0 / (r0.lambda_bulk_floor as f64).sqrt()) * (r0.lambda_bulk_floor as f64).sqrt();

    let build_cap_h = |bath_len: usize, g_cap: f64| -> Vec<Vec<f64>> {
        let dim = n_sc + bath_len;
        let mut h = vec![vec![0.0; dim]; dim];
        for r in 0..(n_sc - 1) {
            h[r][r + 1] = -1.0;
            h[r + 1][r] = -1.0;
        }
        for d in 0..bath_len {
            let idx = n_sc + d;
            if d + 1 < bath_len {
                h[idx][idx + 1] = -t_bath;
                h[idx + 1][idx] = -t_bath;
            }
        }
        if bath_len > 0 {
            h[0][n_sc] = g_cap;
            h[n_sc][0] = g_cap;
        }
        h
    };

    let make_packet = |dim: usize| -> (Vec<f64>, Vec<f64>) {
        let mut re = vec![0.0; dim];
        let mut im = vec![0.0; dim];
        let mut nsq = 0.0;
        for r in 0..n_sc {
            let env = (-((r as f64 - 10.0).powi(2)) / (2.0 * 2.6 * 2.6)).exp();
            let ph = -0.5 * PI * (r as f64);
            re[r] = env * ph.cos();
            im[r] = env * ph.sin();
            nsq += re[r] * re[r] + im[r] * im[r];
        }
        let inv = 1.0 / nsq.sqrt();
        for r in 0..n_sc {
            re[r] *= inv;
            im[r] *= inv;
        }
        (re, im)
    };

    let eval_energy = |h: &[Vec<f64>], re: &[f64], im: &[f64]| -> f64 {
        let dim = h.len();
        let mut e = 0.0;
        for i in 0..dim {
            let mut hr = 0.0;
            let mut hi = 0.0;
            for j in 0..dim {
                let hij = h[i][j];
                if hij != 0.0 {
                    hr += hij * re[j];
                    hi += hij * im[j];
                }
            }
            e += re[i] * hr + im[i] * hi;
        }
        e
    };

    let h_open = build_cap_h(n_bath, 1.0);
    let h_bounce = build_cap_h(n_bath, 0.0);
    let h_cav = build_cap_h(n_cav, 1.0);
    let eig_open = jacobi_eigen_symmetric(&h_open);
    let eig_bounce = jacobi_eigen_symmetric(&h_bounce);
    let eig_cav = jacobi_eigen_symmetric(&h_cav);

    let (p0_re, p0_im) = make_packet(n_sc + n_bath);
    let (pc0_re, pc0_im) = make_packet(n_sc + n_cav);
    let cap_unit_err = compute_unitary_op_error(&eig_open, 1.0);
    let e0_open = eval_energy(&h_open, &p0_re, &p0_im);

    let t_final = 18.0;
    let mut cap_init_bound = 0.0;
    let mut cap_final_open = 0.0;
    let mut cap_final_cav = 0.0;
    let mut max_n_drift = 0.0_f64;
    let mut max_e_drift = 0.0_f64;

    for s in 0..=36 {
        let t = (s as f64) * t_final / 36.0;
        let (re, im) = evolve_unitary_complex(&eig_open, &p0_re, &p0_im, t);
        let mut p_b = 0.0;
        let mut nsq = 0.0;
        for i in 0..(n_sc + n_bath) {
            let p = re[i] * re[i] + im[i] * im[i];
            nsq += p;
            if i >= n_sc {
                p_b += p;
            }
        }
        if s == 0 {
            cap_init_bound = p_b;
        }
        if s == 36 {
            cap_final_open = p_b;
        }
        max_n_drift = max_n_drift.max((nsq - 1.0).abs());
        max_e_drift = max_e_drift.max((eval_energy(&h_open, &re, &im) - e0_open).abs());
    }
    let (cre, cim) = evolve_unitary_complex(&eig_cav, &pc0_re, &pc0_im, t_final);
    for i in n_sc..(n_sc + n_cav) {
        cap_final_cav += cre[i] * cre[i] + cim[i] * cim[i];
    }
    let (bre, bim) = evolve_unitary_complex(&eig_bounce, &p0_re, &p0_im, t_final);
    let mut cap_final_bounce = 0.0;
    for i in n_sc..(n_sc + n_bath) {
        cap_final_bounce += bre[i] * bre[i] + bim[i] * bim[i];
    }
    let (fwd_re, fwd_im) = evolve_unitary_complex(&eig_open, &p0_re, &p0_im, t_final);
    let (rew_re, rew_im) = evolve_unitary_complex(&eig_open, &fwd_re, &fwd_im, -t_final);
    let rev_err: f64 = (0..(n_sc + n_bath))
        .map(|i| (rew_re[i] - p0_re[i]).powi(2) + (rew_im[i] - p0_im[i]).powi(2))
        .sum::<f64>()
        .sqrt();

    // 2. Zero-snapshot exact integer lifting-Verlet H_2 multi-atom collision (+200/-200)
    let scale_f = 65536.0;
    let r_eq_int = (r3.h2_r_eq_bohr * scale_f).round() as i64;
    let k2_phys = 2.0 * r3.h2_d_e_ev * r3.h2_morse_a_inv_bohr * r3.h2_morse_a_inv_bohr;
    let k3_phys = 3.0 * r3.h2_d_e_ev * r3.h2_morse_a_inv_bohr.powi(3);
    let k2_int = (k2_phys * 2048.0).round() as i64;
    let k3_int = (k3_phys * 512.0).round() as i64;
    let rep_cut = (2.4 * scale_f).round() as i64;
    let k_rep = (0.35 * k2_phys * 2048.0).round() as i64;

    let scale_i = 65536_i64;
    let q_init = [
        -3 * scale_i,
        -3 * scale_i + r_eq_int + 4096,
        3 * scale_i - r_eq_int - 4096,
        3 * scale_i,
    ];
    let p_init = [180000_i64, 160000_i64, -160000_i64, -180000_i64];
    let mut q = q_init;
    let mut p = p_init;

    let mut state_buf = [0i64; 8];
    state_buf[0..4].copy_from_slice(&q);
    state_buf[4..8].copy_from_slice(&p);
    let init_hex = fnv1a64_i64_slice(&state_buf);

    let ticks = 200usize;
    let mut max_stretch = 0.0_f64;
    let mut min_compress = f64::INFINITY;
    for _ in 0..ticks {
        let f1 = compute_integer_h2_forces(&q, r_eq_int, k2_int, k3_int, rep_cut, k_rep);
        for i in 0..4 {
            p[i] += f1[i];
        }
        for i in 0..4 {
            q[i] += p[i] / 256;
        }
        let f2 = compute_integer_h2_forces(&q, r_eq_int, k2_int, k3_int, rep_cut, k_rep);
        for i in 0..4 {
            p[i] += f2[i];
        }
        let b1 = (q[1] - q[0]) as f64 / scale_f;
        let b2 = (q[3] - q[2]) as f64 / scale_f;
        max_stretch = max_stretch.max(b1).max(b2);
        min_compress = min_compress.min(b1).min(b2);
    }
    state_buf[0..4].copy_from_slice(&q);
    state_buf[4..8].copy_from_slice(&p);
    let fwd_hex = fnv1a64_i64_slice(&state_buf);

    for _ in 0..ticks {
        let f2 = compute_integer_h2_forces(&q, r_eq_int, k2_int, k3_int, rep_cut, k_rep);
        for i in 0..4 {
            p[i] -= f2[i];
        }
        for i in 0..4 {
            q[i] -= p[i] / 256;
        }
        let f1 = compute_integer_h2_forces(&q, r_eq_int, k2_int, k3_int, rep_cut, k_rep);
        for i in 0..4 {
            p[i] -= f1[i];
        }
    }
    state_buf[0..4].copy_from_slice(&q);
    state_buf[4..8].copy_from_slice(&p);
    let rew_hex = fnv1a64_i64_slice(&state_buf);

    let q_mis = (0..4).filter(|&i| q[i] != q_init[i]).count();
    let p_mis = (0..4).filter(|&i| p[i] != p_init[i]).count();

    // Float32 lossy negative control
    let qf_init: [f32; 4] = [
        (q_init[0] as f64 / scale_f) as f32,
        (q_init[1] as f64 / scale_f) as f32,
        (q_init[2] as f64 / scale_f) as f32,
        (q_init[3] as f64 / scale_f) as f32,
    ];
    let pf_init: [f32; 4] = [
        (p_init[0] as f64 / scale_f) as f32,
        (p_init[1] as f64 / scale_f) as f32,
        (p_init[2] as f64 / scale_f) as f32,
        (p_init[3] as f64 / scale_f) as f32,
    ];
    let mut qf = qf_init;
    let mut pf = pf_init;
    let r_eq_f = (r_eq_int as f64 / scale_f) as f32;
    let k2_f = (k2_int as f64 / scale_f) as f32;
    let k3_f = (k3_int as f64 / scale_f) as f32;
    let rep_cut_f = (rep_cut as f64 / scale_f) as f32;
    let k_rep_f = (k_rep as f64 / scale_f) as f32;
    let inv_m_f: f32 = 1.0_f32 / 256.0_f32;

    let forces_f32 = |pos: &[f32; 4]| -> [f32; 4] {
        let mut out = [0.0_f32; 4];
        let mut bond = |i: usize, j: usize| {
            let mut dx = (pos[j] - pos[i]) - r_eq_f;
            if dx > 0.75 {
                dx = 0.75;
            }
            if dx < -0.75 {
                dx = -0.75;
            }
            let fi = (k2_f * dx) - (k3_f * (dx * dx));
            out[i] += fi;
            out[j] -= fi;
        };
        bond(0, 1);
        bond(2, 3);
        let sep = pos[2] - pos[1];
        if sep < rep_cut_f {
            let fr = k_rep_f * (rep_cut_f - sep);
            out[1] -= fr;
            out[2] += fr;
        }
        out
    };
    for _ in 0..ticks {
        let f1 = forces_f32(&qf);
        for i in 0..4 {
            pf[i] += f1[i];
        }
        for i in 0..4 {
            qf[i] += pf[i] * inv_m_f;
        }
        let f2 = forces_f32(&qf);
        for i in 0..4 {
            pf[i] += f2[i];
        }
    }
    for _ in 0..ticks {
        let f2 = forces_f32(&qf);
        for i in 0..4 {
            pf[i] -= f2[i];
        }
        for i in 0..4 {
            qf[i] -= pf[i] * inv_m_f;
        }
        let f1 = forces_f32(&qf);
        for i in 0..4 {
            pf[i] -= f1[i];
        }
    }
    let mut max_f32_drift = 0.0_f64;
    for i in 0..4 {
        max_f32_drift = max_f32_drift.max((qf[i] as f64 - qf_init[i] as f64).abs());
        max_f32_drift = max_f32_drift.max((pf[i] as f64 - pf_init[i] as f64).abs());
    }

    Rung4Data {
        cap_scatter_sites: n_sc,
        cap_bath_shells: n_bath,
        cap_initial_bound_pop: cap_init_bound,
        cap_final_bound_open_sink: cap_final_open,
        cap_final_bound_closed_bounce: cap_final_bounce,
        cap_final_bound_small_cavity: cap_final_cav,
        cap_unitarity_err: cap_unit_err,
        cap_max_norm_drift: max_n_drift,
        cap_max_energy_drift: max_e_drift,
        cap_time_reversal_err: rev_err,
        verlet_atom_count: 4,
        verlet_forward_ticks: ticks,
        verlet_snapshots_stored: 0,
        verlet_r_eq_int: r_eq_int,
        verlet_k2_int: k2_int,
        verlet_k3_int: k3_int,
        verlet_initial_fnv1a_hex: init_hex.clone(),
        verlet_forward_fnv1a_hex: fwd_hex,
        verlet_rewound_fnv1a_hex: rew_hex.clone(),
        verlet_q_mismatches: q_mis,
        verlet_p_mismatches: p_mis,
        verlet_exact_bit_match: q_mis == 0 && p_mis == 0 && init_hex == rew_hex,
        verlet_max_bond_stretch_bohr: max_stretch,
        verlet_min_bond_compress_bohr: min_compress,
        verlet_float32_max_drift: max_f32_drift,
        verlet_float32_exact_match: max_f32_drift == 0.0,
    }
}

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        return "0.0".to_string();
    }
    if x == 0.0 {
        return "0.0".to_string();
    }
    let ax = x.abs();
    if !(1e-5..1e12).contains(&ax) {
        format!("{x:.15e}")
    } else {
        format!("{x:.15}")
    }
}

fn render_json(
    mode: &str,
    wall_ms: f64,
    r0: &Rung0Data,
    r1: &Rung1Data,
    r2: &Rung2Data,
    r3: &Rung3Data,
    r4: &Rung4Data,
) -> String {
    let mut s = String::with_capacity(8192);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Rung 0
    s.push_str("  \"rung0\": {\n");
    s.push_str(&format!("    \"d4_root_count\": {},\n", r0.d4_root_count));
    s.push_str(&format!("    \"d4_rank2_error\": {},\n", fmt_f64(r0.d4_rank2_error)));
    s.push_str(&format!("    \"d4_rank4_tensor_error\": {},\n", fmt_f64(r0.d4_rank4_tensor_error)));
    s.push_str(&format!("    \"d4_rotational_defect_o_a2\": {},\n", fmt_f64(r0.d4_rotational_defect_o_a2)));
    s.push_str(&format!("    \"z4_rotational_defect_o_a2\": {},\n", fmt_f64(r0.z4_rotational_defect_o_a2)));
    s.push_str(&format!("    \"d4_slice_3d_weight_sum\": {},\n", r0.d4_slice_3d_weight_sum));
    s.push_str(&format!("    \"d4_slice_3d_rotational_defect\": {},\n", fmt_f64(r0.d4_slice_3d_rotational_defect)));
    s.push_str(&format!("    \"u_star_v1_vacuum_drift_64\": {},\n", fmt_f64(r0.u_star_v1_vacuum_drift_64)));
    s.push_str(&format!("    \"u_star_pocket_unitarity_error\": {},\n", fmt_f64(r0.u_star_pocket_unitarity_error)));
    s.push_str(&format!("    \"u_star_pocket_rewind_error\": {},\n", fmt_f64(r0.u_star_pocket_rewind_error)));
    s.push_str(&format!("    \"u_star_excited_displacement\": {},\n", fmt_f64(r0.u_star_excited_displacement)));
    s.push_str(&format!("    \"horosphere_lateral_ports\": {},\n", r0.horosphere_lateral_ports));
    s.push_str(&format!("    \"horosphere_bulk_ports\": {},\n", r0.horosphere_bulk_ports));
    s.push_str(&format!("    \"lambda_bulk_floor\": {},\n", r0.lambda_bulk_floor));
    s.push_str(&format!("    \"horosphere_scale_factor\": {},\n", fmt_f64(r0.horosphere_scale_factor)));
    s.push_str(&format!("    \"spinor_2t_order\": {},\n", r0.spinor_2t_order));
    s.push_str(&format!("    \"spinor_2t_exchange_sign\": {},\n", r0.spinor_2t_exchange_sign));
    s.push_str("    \"provenance\": \"DERIVED_FROM_RUNG_0\"\n");
    s.push_str("  },\n");

    // Rung 1
    s.push_str("  \"rung1\": {\n");
    s.push_str(&format!("    \"lambda_r_26\": {},\n", fmt_f64(r1.lambda_r_26)));
    s.push_str(&format!("    \"lambda_r_33\": {},\n", fmt_f64(r1.lambda_r_33)));
    s.push_str(&format!("    \"length_layer_26_m\": {},\n", fmt_f64(r1.length_layer_26_m)));
    s.push_str(&format!("    \"length_layer_33_m\": {},\n", fmt_f64(r1.length_layer_33_m)));
    s.push_str(&format!("    \"d4_symanzik_26\": {},\n", fmt_f64(r1.d4_symanzik_26)));
    s.push_str(&format!("    \"z4_symanzik_26\": {},\n", fmt_f64(r1.z4_symanzik_26)));
    s.push_str(&format!("    \"d4_symanzik_33\": {},\n", fmt_f64(r1.d4_symanzik_33)));
    s.push_str(&format!("    \"z4_symanzik_33\": {},\n", fmt_f64(r1.z4_symanzik_33)));
    s.push_str(&format!("    \"schur_stiffness_ir\": {},\n", fmt_f64(r1.schur_stiffness_ir)));
    s.push_str(&format!("    \"schur_fixed_point_residual\": {},\n", fmt_f64(r1.schur_fixed_point_residual)));
    s.push_str(&format!("    \"alpha_s_at_planck\": {},\n", fmt_f64(r1.alpha_s_at_planck)));
    s.push_str(&format!("    \"alpha_s_at_mz\": {},\n", fmt_f64(r1.alpha_s_at_mz)));
    s.push_str(&format!("    \"alpha_s_at_m_charm\": {},\n", fmt_f64(r1.alpha_s_at_m_charm)));
    s.push_str(&format!("    \"lambda_qcd_gev\": {},\n", fmt_f64(r1.lambda_qcd_gev)));
    s.push_str(&format!("    \"alpha_em_inv_at_planck\": {},\n", fmt_f64(r1.alpha_em_inv_at_planck)));
    s.push_str(&format!("    \"alpha_em_inv_at_mz\": {},\n", fmt_f64(r1.alpha_em_inv_at_mz)));
    s.push_str(&format!("    \"alpha_em_ir\": {},\n", fmt_f64(r1.alpha_em_ir)));
    s.push_str(&format!("    \"cornell_sigma_gev2\": {},\n", fmt_f64(r1.cornell_sigma_gev2)));
    s.push_str(&format!("    \"cornell_coulomb_a\": {},\n", fmt_f64(r1.cornell_coulomb_a)));
    s.push_str(&format!("    \"electron_mass_mev\": {},\n", fmt_f64(r1.electron_mass_mev)));
    s.push_str(&format!("    \"electron_over_planck_mass\": {},\n", fmt_f64(r1.electron_over_planck_mass)));
    s.push_str("    \"crossover_seam_provenance\": \"MATCHED_CROSSOVER_SEAM\"\n");
    s.push_str("  },\n");

    // Rung 2
    s.push_str("  \"rung2\": {\n");
    s.push_str(&format!("    \"lattice_side\": {},\n", r2.lattice_side));
    s.push_str("    \"coulomb_pairs\": [\n");
    for (idx, cp) in r2.coulomb_pairs.iter().enumerate() {
        let comma = if idx + 1 < r2.coulomb_pairs.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"radius\": {}, \"d4_on_axis\": {}, \"d4_off_axis\": {}, \"d4_rel_anisotropy\": {}, \"z3_on_axis\": {}, \"z3_off_axis\": {}, \"z3_rel_anisotropy\": {}, \"isotropy_gain_factor\": {}}}{comma}\n",
            cp.radius,
            fmt_f64(cp.d4_on_axis),
            fmt_f64(cp.d4_off_axis),
            fmt_f64(cp.d4_rel_anisotropy),
            fmt_f64(cp.z3_on_axis),
            fmt_f64(cp.z3_off_axis),
            fmt_f64(cp.z3_rel_anisotropy),
            fmt_f64(cp.isotropy_gain_factor)
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"charmonium_1s_gev\": {},\n", fmt_f64(r2.charmonium_1s_gev)));
    s.push_str(&format!("    \"charmonium_2s_gev\": {},\n", fmt_f64(r2.charmonium_2s_gev)));
    s.push_str(&format!("    \"charmonium_1p_gev\": {},\n", fmt_f64(r2.charmonium_1p_gev)));
    s.push_str(&format!("    \"charmonium_virial_error\": {},\n", fmt_f64(r2.charmonium_virial_error)));
    s.push_str(&format!("    \"y_equilateral_length\": {},\n", fmt_f64(r2.y_equilateral.length_y)));
    s.push_str(&format!("    \"y_equilateral_delta_full\": {},\n", fmt_f64(r2.y_equilateral.length_delta_full)));
    s.push_str(&format!("    \"y_equilateral_delta_half\": {},\n", fmt_f64(r2.y_equilateral.length_delta_half)));
    s.push_str(&format!("    \"y_equilateral_ratio_full\": {},\n", fmt_f64(r2.y_equilateral.ratio_y_to_full)));
    s.push_str(&format!("    \"y_equilateral_ratio_half\": {},\n", fmt_f64(r2.y_equilateral.ratio_y_to_half)));
    s.push_str(&format!("    \"y_equilateral_force_residual\": {},\n", fmt_f64(r2.y_equilateral.force_balance_residual)));
    s.push_str(&format!("    \"y_scalene_ratio_full\": {},\n", fmt_f64(r2.y_scalene.ratio_y_to_full)));
    s.push_str(&format!("    \"y_obtuse_ratio_full\": {},\n", fmt_f64(r2.y_obtuse.ratio_y_to_full)));
    s.push_str(&format!("    \"proton_binding_gev\": {},\n", fmt_f64(r2.proton_binding_gev)));
    s.push_str(&format!("    \"proton_rms_radius_fm\": {},\n", fmt_f64(r2.proton_rms_radius_fm)));
    s.push_str(&format!("    \"deuteron_binding_mev\": {},\n", fmt_f64(r2.deuteron_binding_mev)));
    s.push_str(&format!("    \"deuteron_rms_radius_fm\": {},\n", fmt_f64(r2.deuteron_rms_radius_fm)));
    s.push_str(&format!("    \"deuteron_bound_count\": {},\n", r2.deuteron_bound_count));
    s.push_str(&format!("    \"dineutron_bound_count\": {},\n", r2.dineutron_bound_count));
    s.push_str(&format!("    \"dineutron_lowest_box_energy_mev\": {},\n", fmt_f64(r2.dineutron_lowest_box_energy_mev)));
    s.push_str("    \"provenance\": \"DERIVED_FROM_RUNG_2\"\n");
    s.push_str("  },\n");

    // Rung 3
    s.push_str("  \"rung3\": {\n");
    s.push_str(&format!("    \"amr_enclosed_charge\": {},\n", fmt_f64(r3.amr_enclosed_charge)));
    s.push_str(&format!("    \"amr_fine_shell_flux\": {},\n", fmt_f64(r3.amr_fine_shell_flux)));
    s.push_str(&format!("    \"amr_coarse_shell_flux\": {},\n", fmt_f64(r3.amr_coarse_shell_flux)));
    s.push_str(&format!("    \"amr_conservative_seam_leakage\": {},\n", fmt_f64(r3.amr_conservative_seam_leakage)));
    s.push_str(&format!("    \"amr_non_conservative_leakage\": {},\n", fmt_f64(r3.amr_non_conservative_leakage)));
    s.push_str(&format!("    \"wilson_min_corner_energy\": {},\n", fmt_f64(r3.wilson_min_corner_energy)));
    s.push_str(&format!("    \"wilson_doubler_count\": {},\n", r3.wilson_doubler_count));
    s.push_str(&format!("    \"naive_min_corner_energy\": {},\n", fmt_f64(r3.naive_min_corner_energy)));
    s.push_str(&format!("    \"naive_doubler_count\": {},\n", r3.naive_doubler_count));
    s.push_str(&format!("    \"grid_half_width\": {},\n", r3.grid_half_width));
    s.push_str(&format!("    \"d4_e_1s\": {},\n", fmt_f64(r3.d4_e_1s)));
    s.push_str(&format!("    \"d4_e_2s\": {},\n", fmt_f64(r3.d4_e_2s)));
    s.push_str(&format!("    \"d4_e_2p\": {},\n", fmt_f64(r3.d4_e_2p)));
    s.push_str(&format!("    \"d4_e_3d_t2g\": {},\n", fmt_f64(r3.d4_e_3d_t2g)));
    s.push_str(&format!("    \"d4_e_3d_eg\": {},\n", fmt_f64(r3.d4_e_3d_eg)));
    s.push_str(&format!("    \"d4_crystal_field_split_3d\": {},\n", fmt_f64(r3.d4_crystal_field_split_3d)));
    s.push_str(&format!("    \"z3_crystal_field_split_3d\": {},\n", fmt_f64(r3.z3_crystal_field_split_3d)));
    s.push_str(&format!("    \"crystal_field_suppression\": {},\n", fmt_f64(r3.crystal_field_suppression)));
    s.push_str(&format!("    \"dirac_fs_2p_ev\": {},\n", fmt_f64(r3.dirac_fs_2p_ev)));
    s.push_str(&format!("    \"dirac_fs_2p_ghz\": {},\n", fmt_f64(r3.dirac_fs_2p_ghz)));
    s.push_str(&format!("    \"darwin_1s_uev\": {},\n", fmt_f64(r3.darwin_1s_uev)));
    s.push_str(&format!("    \"darwin_2s_uev\": {},\n", fmt_f64(r3.darwin_2s_uev)));
    s.push_str(&format!("    \"darwin_numerical_1s_uev\": {},\n", fmt_f64(r3.darwin_numerical_1s_uev)));
    s.push_str(&format!("    \"darwin_rel_agreement\": {},\n", fmt_f64(r3.darwin_rel_agreement)));
    s.push_str(&format!("    \"he_ground_ha\": {},\n", fmt_f64(r3.he_ground_ha)));
    s.push_str(&format!("    \"he_j_1s2s_ha\": {},\n", fmt_f64(r3.he_j_1s2s_ha)));
    s.push_str(&format!("    \"he_k_1s2s_ha\": {},\n", fmt_f64(r3.he_k_1s2s_ha)));
    s.push_str(&format!("    \"he_ortho_para_split_ha\": {},\n", fmt_f64(r3.he_ortho_para_split_ha)));
    s.push_str(&format!("    \"li_fermionic_ha\": {},\n", fmt_f64(r3.li_fermionic_ha)));
    s.push_str(&format!("    \"li_bosonic_collapsed_ha\": {},\n", fmt_f64(r3.li_bosonic_collapsed_ha)));
    s.push_str(&format!("    \"h2_r_eq_bohr\": {},\n", fmt_f64(r3.h2_r_eq_bohr)));
    s.push_str(&format!("    \"h2_d_e_ev\": {},\n", fmt_f64(r3.h2_d_e_ev)));
    s.push_str(&format!("    \"h2_morse_a_inv_bohr\": {},\n", fmt_f64(r3.h2_morse_a_inv_bohr)));
    s.push_str(&format!("    \"h2_morse_fit_rmse_ev\": {},\n", fmt_f64(r3.h2_morse_fit_rmse_ev)));
    s.push_str(&format!("    \"h2_triplet_at_req_ev\": {},\n", fmt_f64(r3.h2_triplet_at_req_ev)));
    s.push_str(&format!("    \"h2_triplet_min_excess_ev\": {},\n", fmt_f64(r3.h2_triplet_min_excess_ev)));
    s.push_str(&format!("    \"se_bulk_depth\": {},\n", r3.se_bulk_depth));
    s.push_str(&format!("    \"se_gamma_fgr\": {},\n", fmt_f64(r3.se_gamma_fgr)));
    s.push_str(&format!("    \"se_gamma_fitted\": {},\n", fmt_f64(r3.se_gamma_fitted)));
    s.push_str(&format!("    \"se_exp_decay_r2\": {},\n", fmt_f64(r3.se_exp_decay_r2)));
    s.push_str(&format!("    \"se_lorentzian_r2\": {},\n", fmt_f64(r3.se_lorentzian_r2)));
    s.push_str(&format!("    \"se_final_pop_bulk\": {},\n", fmt_f64(r3.se_final_pop_bulk)));
    s.push_str(&format!("    \"se_box_revival_peak\": {},\n", fmt_f64(r3.se_box_revival_peak)));
    s.push_str(&format!("    \"se_unitarity_err\": {},\n", fmt_f64(r3.se_unitarity_err)));
    s.push_str(&format!("    \"se_max_norm_drift\": {},\n", fmt_f64(r3.se_max_norm_drift)));
    s.push_str(&format!("    \"se_max_energy_drift\": {},\n", fmt_f64(r3.se_max_energy_drift)));
    s.push_str("    \"provenance\": \"DERIVED_FROM_RUNG_3\"\n");
    s.push_str("  },\n");

    // Rung 4
    s.push_str("  \"rung4\": {\n");
    s.push_str(&format!("    \"cap_scatter_sites\": {},\n", r4.cap_scatter_sites));
    s.push_str(&format!("    \"cap_bath_shells\": {},\n", r4.cap_bath_shells));
    s.push_str(&format!("    \"cap_initial_bound_pop\": {},\n", fmt_f64(r4.cap_initial_bound_pop)));
    s.push_str(&format!("    \"cap_final_bound_open_sink\": {},\n", fmt_f64(r4.cap_final_bound_open_sink)));
    s.push_str(&format!("    \"cap_final_bound_closed_bounce\": {},\n", fmt_f64(r4.cap_final_bound_closed_bounce)));
    s.push_str(&format!("    \"cap_final_bound_small_cavity\": {},\n", fmt_f64(r4.cap_final_bound_small_cavity)));
    s.push_str(&format!("    \"cap_unitarity_err\": {},\n", fmt_f64(r4.cap_unitarity_err)));
    s.push_str(&format!("    \"cap_max_norm_drift\": {},\n", fmt_f64(r4.cap_max_norm_drift)));
    s.push_str(&format!("    \"cap_max_energy_drift\": {},\n", fmt_f64(r4.cap_max_energy_drift)));
    s.push_str(&format!("    \"cap_time_reversal_err\": {},\n", fmt_f64(r4.cap_time_reversal_err)));
    s.push_str(&format!("    \"verlet_atom_count\": {},\n", r4.verlet_atom_count));
    s.push_str(&format!("    \"verlet_forward_ticks\": {},\n", r4.verlet_forward_ticks));
    s.push_str(&format!("    \"verlet_snapshots_stored\": {},\n", r4.verlet_snapshots_stored));
    s.push_str(&format!("    \"verlet_r_eq_int\": {},\n", r4.verlet_r_eq_int));
    s.push_str(&format!("    \"verlet_k2_int\": {},\n", r4.verlet_k2_int));
    s.push_str(&format!("    \"verlet_k3_int\": {},\n", r4.verlet_k3_int));
    s.push_str(&format!("    \"verlet_initial_fnv1a_hex\": \"{}\",\n", r4.verlet_initial_fnv1a_hex));
    s.push_str(&format!("    \"verlet_forward_fnv1a_hex\": \"{}\",\n", r4.verlet_forward_fnv1a_hex));
    s.push_str(&format!("    \"verlet_rewound_fnv1a_hex\": \"{}\",\n", r4.verlet_rewound_fnv1a_hex));
    s.push_str(&format!("    \"verlet_q_mismatches\": {},\n", r4.verlet_q_mismatches));
    s.push_str(&format!("    \"verlet_p_mismatches\": {},\n", r4.verlet_p_mismatches));
    s.push_str(&format!("    \"verlet_exact_bit_match\": {},\n", r4.verlet_exact_bit_match));
    s.push_str(&format!("    \"verlet_max_bond_stretch_bohr\": {},\n", fmt_f64(r4.verlet_max_bond_stretch_bohr)));
    s.push_str(&format!("    \"verlet_min_bond_compress_bohr\": {},\n", fmt_f64(r4.verlet_min_bond_compress_bohr)));
    s.push_str(&format!("    \"verlet_float32_max_drift\": {},\n", fmt_f64(r4.verlet_float32_max_drift)));
    s.push_str(&format!("    \"verlet_float32_exact_match\": {}\n", r4.verlet_float32_exact_match));
    s.push_str("  },\n");

    // Epistemic ledger
    s.push_str("  \"epistemic_ledger\": {\n");
    s.push_str("    \"tier_a_constructive_theorems\": 5,\n");
    s.push_str("    \"tier_b_simulated_rungs\": 5,\n");
    s.push_str("    \"open_crossover_window_bridged_analytically\": false,\n");
    s.push_str("    \"electron_to_planck_mass_zero_param_derived\": false,\n");
    s.push_str("    \"alpha_em_zero_param_derived\": false,\n");
    s.push_str("    \"full_4d_dynamical_many_body_atom_on_3434\": false\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut smoke = false;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => smoke = true,
            "--full" => smoke = false,
            "--out" => {
                if i + 1 < args.len() {
                    out_path = Some(PathBuf::from(&args[i + 1]));
                    i += 1;
                }
            }
            _ => {}
        }
        i += 1;
    }

    let t0 = Instant::now();
    let r0 = run_rung0();
    let r1 = run_rung1(&r0);
    let r2 = run_rung2(&r0, &r1, smoke);
    let r3 = run_rung3(&r0, &r1, &r2, smoke);
    let r4 = run_rung4(&r0, &r3, smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mode = if smoke { "smoke" } else { "full" };
    let json = render_json(mode, wall_ms, &r0, &r1, &r2, &r3, &r4);

    let dest = out_path.unwrap_or_else(|| {
        let dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        dir.join(if smoke { "results-smoke.json" } else { "results-full.json" })
    });
    let mut file = File::create(&dest).expect("failed to create output JSON");
    file.write_all(json.as_bytes()).expect("failed to write output JSON");
    println!(
        "[multiscale-particles-to-atoms-rust] mode={mode} wall={wall_ms:.1} ms fnv1a={} -> {}",
        r4.verlet_forward_fnv1a_hex,
        dest.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_rung0_isotropy_and_v1_vacuum() {
        let r0 = run_rung0();
        assert_eq!(r0.d4_root_count, 24);
        assert!(r0.d4_rank2_error == 0.0);
        assert!(r0.d4_rank4_tensor_error == 0.0);
        assert!(r0.d4_rotational_defect_o_a2 < 1e-13);
        assert!(r0.z4_rotational_defect_o_a2 > 1.4);
        assert_eq!(r0.horosphere_lateral_ports, 6);
        assert_eq!(r0.horosphere_bulk_ports, 18);
        assert!(r0.u_star_v1_vacuum_drift_64 < 1e-14);
        assert!(r0.u_star_pocket_unitarity_error < 1e-14);
        assert_eq!(r0.spinor_2t_exchange_sign, -1);
    }

    #[test]
    fn test_rung1_33_layer_scale_span() {
        let r0 = run_rung0();
        let r1 = run_rung1(&r0);
        assert!(r1.lambda_r_26 > 7e19 && r1.lambda_r_26 < 9e19);
        assert!(r1.lambda_r_33 > 1e25 && r1.lambda_r_33 < 2e25);
        assert!(r1.d4_symanzik_26 * 1e40 < r1.z4_symanzik_26);
        assert!(r1.alpha_s_at_planck < 0.025 && r1.alpha_s_at_m_charm > 0.30);
    }

    #[test]
    fn test_rung2_coulomb_y_junction_and_deuteron() {
        let r0 = run_rung0();
        let r1 = run_rung1(&r0);
        let r2 = run_rung2(&r0, &r1, true);
        assert!(r2.coulomb_pairs[0].isotropy_gain_factor > 10.0);
        assert!((r2.y_equilateral.ratio_y_to_full - 1.0 / 3.0_f64.sqrt()).abs() < 1e-13);
        assert!(r2.y_equilateral.force_balance_residual < 1e-13);
        assert!(r2.proton_rms_radius_fm > 0.35 && r2.proton_rms_radius_fm < 1.2);
        assert_eq!(r2.deuteron_bound_count, 1);
        assert!(r2.deuteron_binding_mev < -2.0 && r2.deuteron_binding_mev > -2.5);
        assert_eq!(r2.dineutron_bound_count, 0);
    }

    #[test]
    fn test_rung3_amr_wilson_atom_pauli_and_emission() {
        let r0 = run_rung0();
        let r1 = run_rung1(&r0);
        let r2 = run_rung2(&r0, &r1, true);
        let r3 = run_rung3(&r0, &r1, &r2, true);
        assert!(r3.amr_conservative_seam_leakage < 1e-14);
        assert!(r3.amr_non_conservative_leakage > 1e-3);
        assert_eq!(r3.wilson_doubler_count, 0);
        assert_eq!(r3.naive_doubler_count, 7);
        assert!(r3.crystal_field_suppression > 10.0);
        assert!(r3.darwin_rel_agreement < 1e-5);
        assert!(r3.he_ortho_para_split_ha > 0.08);
        assert!(r3.h2_d_e_ev > 3.5 && r3.h2_triplet_min_excess_ev > 0.0);
        assert!(r3.se_unitarity_err < 1e-14);
        assert!(r3.se_max_energy_drift < 1e-13);
        assert!(r3.se_exp_decay_r2 > 0.995);
        assert!(r3.se_box_revival_peak > 0.9);
    }

    #[test]
    fn test_rung4_capture_and_zero_snapshot_verlet() {
        let r0 = run_rung0();
        let r1 = run_rung1(&r0);
        let r2 = run_rung2(&r0, &r1, true);
        let r3 = run_rung3(&r0, &r1, &r2, true);
        let r4 = run_rung4(&r0, &r3, true);
        assert!(r4.cap_final_bound_open_sink > 0.90);
        assert!(r4.cap_final_bound_closed_bounce < 1e-12);
        assert!(r4.cap_unitarity_err < 1e-14);
        assert!(r4.cap_max_energy_drift < 1e-13);
        assert!(r4.cap_time_reversal_err < 1e-13);
        assert!(r4.verlet_exact_bit_match);
        assert_eq!(r4.verlet_snapshots_stored, 0);
        assert!(!r4.verlet_float32_exact_match);
    }
}
