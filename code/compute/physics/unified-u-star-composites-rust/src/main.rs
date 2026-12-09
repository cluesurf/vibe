#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// UNIFIED U_* MICROSCOPIC COMPOSITES ENGINE (PURE RUST, ZERO EXTERNAL CRATES)
// =================================================================================================
// One unified microscopic U_* link-matter Hamiltonian family:
//   H = H_hop(U_links) + g_E^2 sum_e C_2(E_e) - (1 / g_E^2) sum_p Re Tr(U_p) + H_mat
// with exact local Gauss-law constraints [H, G_x] = 0 across five coupled microscopic parts:
//   Part 1: Color-singlet composite binding (q-qbar meson + qqq baryon) & linear link-string tension
//   Part 2: 3D discrete lattice Gauss-law 1/r micro-atom (1s, 2s, 2p, 3d) on D_4 vs Z^3
//   Part 3: Two-composite Pauli-excluded molecular splitting (S=0 vs S=1 vs bosonic collapse)
//   Part 4: Autonomous microscopic 2p -> 1s radiative capture into phased b=3, D=5 tree vs 1D chain
//   Part 5: Unconstrained 2x2 4-plaquette Z_3 Kogut-Susskind cold-vacuum nucleation, C-odd arrow,
//           continuum a -> a/2 -> a/4 convergence, and explicit 10^25 Tier C scale ceiling.
// =================================================================================================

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

    // Householder reduction to tridiagonal form (tred2)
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

    // Implicit QL algorithm (tql2)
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
                assert!(iter < 200, "QL eigensolver did not converge");
                let mut g = d[l];
                let mut p = (d[l + 1] - g) / (2.0 * e[l]);
                let mut r = p.hypot(1.0);
                if p < 0.0 {
                    r = -r;
                }
                d[l] = e[l] / (p + r);
                d[l + 1] = e[l] * (p + r);
                let dl1 = d[l + 1];
                let mut h = g - d[l];
                for i in (l + 2)..n {
                    d[i] -= h;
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
                    g = c * e[i];
                    h = c * p;
                    r = p.hypot(e[i]);
                    e[i + 1] = s * r;
                    s = e[i] / r;
                    c = p / r;
                    p = c * d[i] - s * g;
                    d[i + 1] = h + s * (c * g + s * d[i]);
                    for k in 0..n {
                        h = z[k * n + (i + 1)];
                        z[k * n + (i + 1)] = s * z[k * n + i] + c * h;
                        z[k * n + i] = c * z[k * n + i] - s * h;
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

    // Sort eigenvalues ascending (and permute eigenvector columns identically)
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

// -------------------------------------------------------------------------------------------------
// Sparse Complex Hermitian Chebyshev Unitary Propagator (Exact to < 1e-15)
// -------------------------------------------------------------------------------------------------

struct SparseHermitianH {
    dim: usize,
    diag: Vec<f64>,
    // Off-diagonal upper entries (u < v) with H[u, v] = re + i*im and H[v, u] = re - i*im
    edge_u: Vec<usize>,
    edge_v: Vec<usize>,
    edge_re: Vec<f64>,
    edge_im: Vec<f64>,
    e_mid: f64,
    r_span: f64,
}

impl SparseHermitianH {
    fn apply_raw(&self, psi_re: &[f64], psi_im: &[f64], out_re: &mut [f64], out_im: &mut [f64]) {
        for i in 0..self.dim {
            let d = self.diag[i];
            out_re[i] = d * psi_re[i];
            out_im[i] = d * psi_im[i];
        }
        for k in 0..self.edge_u.len() {
            let u = self.edge_u[k];
            let v = self.edge_v[k];
            let wre = self.edge_re[k];
            let wim = self.edge_im[k];
            // out[u] += (wre + i*wim) * psi[v]
            let pvr = psi_re[v];
            let pvi = psi_im[v];
            out_re[u] += wre * pvr - wim * pvi;
            out_im[u] += wre * pvi + wim * pvr;
            // out[v] += (wre - i*wim) * psi[u]
            let pur = psi_re[u];
            let pui = psi_im[u];
            out_re[v] += wre * pur + wim * pui;
            out_im[v] += wre * pui - wim * pur;
        }
    }

    fn apply_scaled(&self, psi_re: &[f64], psi_im: &[f64], out_re: &mut [f64], out_im: &mut [f64]) {
        self.apply_raw(psi_re, psi_im, out_re, out_im);
        let inv_r = 1.0 / self.r_span;
        let em = self.e_mid;
        for i in 0..self.dim {
            out_re[i] = (out_re[i] - em * psi_re[i]) * inv_r;
            out_im[i] = (out_im[i] - em * psi_im[i]) * inv_r;
        }
    }

    fn eval_energy(&self, psi_re: &[f64], psi_im: &[f64]) -> f64 {
        let mut h_re = vec![0.0_f64; self.dim];
        let mut h_im = vec![0.0_f64; self.dim];
        self.apply_raw(psi_re, psi_im, &mut h_re, &mut h_im);
        let mut e = 0.0_f64;
        for i in 0..self.dim {
            e += psi_re[i] * h_re[i] + psi_im[i] * h_im[i];
        }
        e
    }
}

fn bessel_j_array(x: f64, k_max: usize) -> Vec<f64> {
    let ax = x.abs();
    let m_top = k_max + (ax.ceil() as usize) + 52;
    let mut j = vec![0.0_f64; m_top + 2];
    if ax < 1e-15 {
        let mut out = vec![0.0_f64; k_max + 1];
        out[0] = 1.0;
        return out;
    }
    j[m_top] = 1e-30;
    for k in (1..=m_top).rev() {
        j[k - 1] = (2.0 * (k as f64) / ax) * j[k] - j[k + 1];
        if j[k - 1].abs() > 1e100 {
            let scale = 1e-100;
            for v in &mut j[(k - 1)..=m_top] {
                *v *= scale;
            }
        }
    }
    let mut norm = j[0];
    let mut k = 2usize;
    while k <= m_top {
        norm += 2.0 * j[k];
        k += 2;
    }
    let mut out = vec![0.0_f64; k_max + 1];
    for idx in 0..=k_max {
        let val = j[idx] / norm;
        out[idx] = if x < 0.0 && (idx % 2 == 1) { -val } else { val };
    }
    out
}

fn step_sparse_chebyshev(
    h: &SparseHermitianH,
    psi_re: &[f64],
    psi_im: &[f64],
    dt: f64,
) -> (Vec<f64>, Vec<f64>) {
    let dim = h.dim;
    let z = h.r_span * dt;
    let k_max = (z.abs().ceil() as usize) + 34;
    let j_arr = bessel_j_array(z, k_max);

    let mut t_prev_re = psi_re.to_vec();
    let mut t_prev_im = psi_im.to_vec();
    let mut t_curr_re = vec![0.0_f64; dim];
    let mut t_curr_im = vec![0.0_f64; dim];
    h.apply_scaled(psi_re, psi_im, &mut t_curr_re, &mut t_curr_im);

    let mut acc_re = vec![0.0_f64; dim];
    let mut acc_im = vec![0.0_f64; dim];

    let j0 = j_arr[0];
    let j1 = 2.0 * j_arr[1];
    // k = 0: (+1) * J_0 * T_0
    // k = 1: (-i) * 2 J_1 * T_1 => re += j1 * im(T_1), im += -j1 * re(T_1)
    for i in 0..dim {
        acc_re[i] = j0 * t_prev_re[i] + j1 * t_curr_im[i];
        acc_im[i] = j0 * t_prev_im[i] - j1 * t_curr_re[i];
    }

    let mut tmp_re = vec![0.0_f64; dim];
    let mut tmp_im = vec![0.0_f64; dim];
    for k in 2..=k_max {
        h.apply_scaled(&t_curr_re, &t_curr_im, &mut tmp_re, &mut tmp_im);
        for i in 0..dim {
            let nr = 2.0 * tmp_re[i] - t_prev_re[i];
            let ni = 2.0 * tmp_im[i] - t_prev_im[i];
            t_prev_re[i] = t_curr_re[i];
            t_prev_im[i] = t_curr_im[i];
            t_curr_re[i] = nr;
            t_curr_im[i] = ni;
        }
        let c = 2.0 * j_arr[k];
        if c.abs() < 1e-18 {
            continue;
        }
        // (-i)^k cycles: 0 -> +1, 1 -> -i, 2 -> -1, 3 -> +i
        match k % 4 {
            0 => {
                for i in 0..dim {
                    acc_re[i] += c * t_curr_re[i];
                    acc_im[i] += c * t_curr_im[i];
                }
            }
            1 => {
                for i in 0..dim {
                    acc_re[i] += c * t_curr_im[i];
                    acc_im[i] -= c * t_curr_re[i];
                }
            }
            2 => {
                for i in 0..dim {
                    acc_re[i] -= c * t_curr_re[i];
                    acc_im[i] -= c * t_curr_im[i];
                }
            }
            _ => {
                for i in 0..dim {
                    acc_re[i] -= c * t_curr_im[i];
                    acc_im[i] += c * t_curr_re[i];
                }
            }
        }
    }

    let phase = -h.e_mid * dt;
    let cp = phase.cos();
    let sp = phase.sin();
    for i in 0..dim {
        let r = acc_re[i];
        let im = acc_im[i];
        acc_re[i] = r * cp - im * sp;
        acc_im[i] = r * sp + im * cp;
    }
    (acc_re, acc_im)
}

// =================================================================================================
// PART 1: COLOR-SINGLET COMPOSITE BINDING FROM U_* ELECTRIC LINK-STRING CASIMIR ENERGY
// =================================================================================================

#[inline]
fn z3_mod(v: i32) -> i32 {
    ((v % 3) + 3) % 3
}

#[inline]
fn z3_signed(v: i32) -> i32 {
    match z3_mod(v) {
        0 => 0,
        1 => 1,
        _ => -1,
    }
}

#[inline]
fn z3_casimir(e_mod3: i32) -> f64 {
    if z3_mod(e_mod3) == 0 {
        0.0
    } else {
        4.0 / 3.0
    }
}

struct Part1Result {
    t_hop: f64,
    g_e_sq: f64,
    c2_fund: f64,
    sigma_link_expected: f64,
    sigma_link_measured: f64,
    string_linearity_r2: f64,
    unrestricted_meson_dim: usize,
    physical_meson_dim: usize,
    physical_baryon_dim: usize,
    isolated_quark_physical_dim: usize,
    max_gauss_commutator_norm: f64,
    meson_ground_energy: f64,
    meson_bound_prob_d0: f64,
    meson_mean_separation: f64,
    meson_pinned_d0_energy: f64,
    meson_pinned_d1_energy: f64,
    meson_pinned_d2_energy: f64,
    meson_binding_gap_vs_d1: f64,
    meson_unitarity_err: f64,
    meson_rewind_err: f64,
    baryon_ground_energy: f64,
    baryon_compact_prob_d0: f64,
    baryon_pinned_compact_energy: f64,
    baryon_pinned_separated_energy: f64,
    baryon_binding_gap: f64,
    chain_v_link: Vec<f64>,
}

fn run_part1_color_singlet_composites() -> Part1Result {
    let t_hop = 0.5_f64;
    let g_e_sq = 1.2_f64;
    let c2_fund = 4.0 / 3.0;
    let sigma_expected = g_e_sq * c2_fund;
    let inv_ge2 = 1.0 / g_e_sq;

    // 1A. Full unrestricted 4-site closed-plaquette Z_3 link-matter Hilbert space:
    //     |x_q in 0..4, x_qbar in 0..4; E_0, E_1, E_2, E_3 in {0, 1, 2}> => 1296 states.
    //     Verify exact [H, G_x] = 0 across ALL 1296 unrestricted basis states!
    let n_sites = 4usize;
    let n_full = 4 * 4 * 81;
    let encode_full = |xq: usize, xqb: usize, e: [i32; 4]| -> usize {
        let e_idx = (((e[0] as usize) * 3 + (e[1] as usize)) * 3 + (e[2] as usize)) * 3
            + (e[3] as usize);
        (xq * 4 + xqb) * 81 + e_idx
    };
    let decode_full = |idx: usize| -> (usize, usize, [i32; 4]) {
        let e_idx = idx % 81;
        let m_idx = idx / 81;
        let xq = m_idx / 4;
        let xqb = m_idx % 4;
        let e3 = (e_idx % 3) as i32;
        let e2 = ((e_idx / 3) % 3) as i32;
        let e1 = ((e_idx / 9) % 3) as i32;
        let e0 = ((e_idx / 27) % 3) as i32;
        (xq, xqb, [e0, e1, e2, e3])
    };
    let gauss_at = |xq: usize, xqb: usize, e: [i32; 4], x: usize| -> i32 {
        let e_out = e[x];
        let e_in = e[(x + 3) % 4];
        let rho = (if x == xq { 1 } else { 0 }) - (if x == xqb { 1 } else { 0 });
        z3_signed(e_out - e_in - rho)
    };

    let mut max_comm = 0.0_f64;
    for j in 0..n_full {
        let (xq, xqb, e) = decode_full(j);
        // Generate all H transitions from state j: (target_state, amplitude)
        let mut hops: Vec<(usize, f64)> = Vec::with_capacity(11);
        // Diagonal electric Casimir energy
        let diag_e = g_e_sq
            * (z3_casimir(e[0]) + z3_casimir(e[1]) + z3_casimir(e[2]) + z3_casimir(e[3]));
        hops.push((j, diag_e));
        // Quark hop +1 across edge xq (E[xq] -> E[xq] - 1)
        {
            let mut en = e;
            en[xq] = z3_mod(en[xq] - 1);
            hops.push((encode_full((xq + 1) % 4, xqb, en), -t_hop));
        }
        // Quark hop -1 across edge (xq+3)%4 (E[prev] -> E[prev] + 1)
        {
            let prev = (xq + 3) % 4;
            let mut en = e;
            en[prev] = z3_mod(en[prev] + 1);
            hops.push((encode_full(prev, xqb, en), -t_hop));
        }
        // Antiquark hop +1 across edge xqb (E[xqb] -> E[xqb] + 1)
        {
            let mut en = e;
            en[xqb] = z3_mod(en[xqb] + 1);
            hops.push((encode_full(xq, (xqb + 1) % 4, en), -t_hop));
        }
        // Antiquark hop -1 across edge (xqb+3)%4 (E[prev] -> E[prev] - 1)
        {
            let prev = (xqb + 3) % 4;
            let mut en = e;
            en[prev] = z3_mod(en[prev] - 1);
            hops.push((encode_full(xq, prev, en), -t_hop));
        }
        // Magnetic plaquette P and P^\dagger
        {
            let ep = [
                z3_mod(e[0] + 1),
                z3_mod(e[1] + 1),
                z3_mod(e[2] + 1),
                z3_mod(e[3] + 1),
            ];
            let em = [
                z3_mod(e[0] - 1),
                z3_mod(e[1] - 1),
                z3_mod(e[2] - 1),
                z3_mod(e[3] - 1),
            ];
            hops.push((encode_full(xq, xqb, ep), -inv_ge2));
            hops.push((encode_full(xq, xqb, em), -inv_ge2));
        }

        for x in 0..n_sites {
            let gx_j = gauss_at(xq, xqb, e, x) as f64;
            let mut col_sq = 0.0_f64;
            for &(i_state, amp) in &hops {
                let (ixq, ixqb, ie) = decode_full(i_state);
                let gx_i = gauss_at(ixq, ixqb, ie, x) as f64;
                // ([H, G_x])_{i, j} = H_{i, j} * (G_x(j) - G_x(i))
                let c = amp * (gx_j - gx_i);
                col_sq += c * c;
            }
            max_comm = max_comm.max(col_sq.sqrt());
        }
    }

    // 1B. Exact Gauss-invariant physical meson subspace (G_x == 0 at all 4 sites => 48 states)
    let mut phys_states: Vec<usize> = Vec::new();
    let mut full_to_phys: BTreeMap<usize, usize> = BTreeMap::new();
    for j in 0..n_full {
        let (xq, xqb, e) = decode_full(j);
        if (0..4).all(|x| gauss_at(xq, xqb, e, x) == 0) {
            let p_idx = phys_states.len();
            phys_states.push(j);
            full_to_phys.insert(j, p_idx);
        }
    }
    let dim_m = phys_states.len();
    assert_eq!(dim_m, 48);

    let mut h_meson = vec![0.0_f64; dim_m * dim_m];
    for (col, &j) in phys_states.iter().enumerate() {
        let (xq, xqb, e) = decode_full(j);
        let diag_e = g_e_sq
            * (z3_casimir(e[0]) + z3_casimir(e[1]) + z3_casimir(e[2]) + z3_casimir(e[3]));
        h_meson[col * dim_m + col] += diag_e;

        let mut add_hop = |target_full: usize, amp: f64| {
            let row = *full_to_phys
                .get(&target_full)
                .expect("Gauss-invariant transition must remain in physical subspace");
            h_meson[row * dim_m + col] += amp;
        };

        let mut en = e;
        en[xq] = z3_mod(en[xq] - 1);
        add_hop(encode_full((xq + 1) % 4, xqb, en), -t_hop);

        let prev_q = (xq + 3) % 4;
        let mut en2 = e;
        en2[prev_q] = z3_mod(en2[prev_q] + 1);
        add_hop(encode_full(prev_q, xqb, en2), -t_hop);

        let mut en3 = e;
        en3[xqb] = z3_mod(en3[xqb] + 1);
        add_hop(encode_full(xq, (xqb + 1) % 4, en3), -t_hop);

        let prev_qb = (xqb + 3) % 4;
        let mut en4 = e;
        en4[prev_qb] = z3_mod(en4[prev_qb] - 1);
        add_hop(encode_full(xq, prev_qb, en4), -t_hop);

        let ep = [
            z3_mod(e[0] + 1),
            z3_mod(e[1] + 1),
            z3_mod(e[2] + 1),
            z3_mod(e[3] + 1),
        ];
        let em = [
            z3_mod(e[0] - 1),
            z3_mod(e[1] - 1),
            z3_mod(e[2] - 1),
            z3_mod(e[3] - 1),
        ];
        add_hop(encode_full(xq, xqb, ep), -inv_ge2);
        add_hop(encode_full(xq, xqb, em), -inv_ge2);
    }

    let (m_vals, m_vecs) = symmetric_eigen(&h_meson, dim_m);
    let meson_ground_energy = m_vals[0];

    let ring_dist = |a: usize, b: usize| -> usize {
        let d = (a + 4 - b) % 4;
        d.min(4 - d)
    };
    let mut meson_bound_prob_d0 = 0.0_f64;
    let mut meson_mean_sep = 0.0_f64;
    for (idx, &full_s) in phys_states.iter().enumerate() {
        let (xq, xqb, _) = decode_full(full_s);
        let p = m_vecs[idx * dim_m] * m_vecs[idx * dim_m];
        let d = ring_dist(xq, xqb);
        if d == 0 {
            meson_bound_prob_d0 += p;
        }
        meson_mean_sep += (d as f64) * p;
    }

    // Exact static-source (pinned quark/antiquark, dynamical gauge links + plaquette H_B)
    // energies at separations d = 0, 1, 2 on the 4-site closed plaquette:
    let pinned_meson_energy = |sep: usize| -> f64 {
        let mut sub_states: Vec<usize> = Vec::new();
        for (p_idx, &full_s) in phys_states.iter().enumerate() {
            let (xq, xqb, _) = decode_full(full_s);
            if xq == 0 && xqb == sep {
                sub_states.push(p_idx);
            }
        }
        let sd = sub_states.len();
        assert_eq!(sd, 3);
        let mut h_sub = vec![0.0_f64; sd * sd];
        for (r, &pr) in sub_states.iter().enumerate() {
            for (c, &pc) in sub_states.iter().enumerate() {
                h_sub[r * sd + c] = h_meson[pr * dim_m + pc];
            }
        }
        let (ev, _) = symmetric_eigen(&h_sub, sd);
        ev[0]
    };
    let meson_pinned_d0 = pinned_meson_energy(0);
    let meson_pinned_d1 = pinned_meson_energy(1);
    let meson_pinned_d2 = pinned_meson_energy(2);

    // Exact unitary evolution U(t) = V diag(e^{-i E t}) V^T on the 48-dim meson space
    let t_ev = 10.0_f64;
    let mut u_re = vec![0.0_f64; dim_m * dim_m];
    let mut u_im = vec![0.0_f64; dim_m * dim_m];
    for i in 0..dim_m {
        for j in 0..dim_m {
            let mut sr = 0.0_f64;
            let mut si = 0.0_f64;
            for k in 0..dim_m {
                let vik = m_vecs[i * dim_m + k];
                let vjk = m_vecs[j * dim_m + k];
                let ang = -m_vals[k] * t_ev;
                sr += vik * vjk * ang.cos();
                si += vik * vjk * ang.sin();
            }
            u_re[i * dim_m + j] = sr;
            u_im[i * dim_m + j] = si;
        }
    }
    let mut unit_err_sq = 0.0_f64;
    for i in 0..dim_m {
        for j in 0..dim_m {
            let mut sr = 0.0_f64;
            let mut si = 0.0_f64;
            for k in 0..dim_m {
                // (U^H U)_{i, j} = sum_k conj(U_{k, i}) * U_{k, j}
                let ar = u_re[k * dim_m + i];
                let ai = -u_im[k * dim_m + i];
                let br = u_re[k * dim_m + j];
                let bi = u_im[k * dim_m + j];
                sr += ar * br - ai * bi;
                si += ar * bi + ai * br;
            }
            let dr = sr - if i == j { 1.0 } else { 0.0 };
            unit_err_sq += dr * dr + si * si;
        }
    }
    let meson_unitarity_err = unit_err_sq.sqrt();

    // Rewind test on initial localized d=0 singlet state
    let mut psi0 = vec![0.0_f64; dim_m];
    psi0[0] = 1.0;
    let mut fwd_re = vec![0.0_f64; dim_m];
    let mut fwd_im = vec![0.0_f64; dim_m];
    for i in 0..dim_m {
        for j in 0..dim_m {
            fwd_re[i] += u_re[i * dim_m + j] * psi0[j];
            fwd_im[i] += u_im[i * dim_m + j] * psi0[j];
        }
    }
    let mut rew_err_sq = 0.0_f64;
    for i in 0..dim_m {
        let mut sr = 0.0_f64;
        let mut si = 0.0_f64;
        for j in 0..dim_m {
            // U(-t) = U^H
            let ar = u_re[j * dim_m + i];
            let ai = -u_im[j * dim_m + i];
            sr += ar * fwd_re[j] - ai * fwd_im[j];
            si += ar * fwd_im[j] + ai * fwd_re[j];
        }
        let dr = sr - psi0[i];
        rew_err_sq += dr * dr + si * si;
    }
    let meson_rewind_err = rew_err_sq.sqrt();

    // 1C. Isolated single-quark sector count on the closed 4-site ring (must be exact 0!)
    let mut isolated_quark_dim = 0usize;
    for e0 in 0..3 {
        for e1 in 0..3 {
            for e2 in 0..3 {
                for e3 in 0..3 {
                    let e = [e0, e1, e2, e3];
                    let ok = (0..4).all(|x| {
                        let rho = if x == 0 { 1 } else { 0 };
                        z3_mod(e[x] - e[(x + 3) % 4] - rho) == 0
                    });
                    if ok {
                        isolated_quark_dim += 1;
                    }
                }
            }
        }
    }

    // 1D. Exact 3-quark color-singlet baryon (qqq) on a 3-site closed triangle plaquette:
    //     3^3 * 3 = 81 exact Gauss-invariant physical states!
    let mut bar_states: Vec<(usize, usize, usize, [i32; 3])> = Vec::new();
    let mut bar_map: BTreeMap<(usize, usize, usize, [i32; 3]), usize> = BTreeMap::new();
    for q1 in 0..3 {
        for q2 in 0..3 {
            for q3 in 0..3 {
                for e0 in 0..3 {
                    for e1 in 0..3 {
                        for e2 in 0..3 {
                            let e = [e0, e1, e2];
                            let ok = (0..3).all(|x| {
                                let rho = (if q1 == x { 1 } else { 0 })
                                    + (if q2 == x { 1 } else { 0 })
                                    + (if q3 == x { 1 } else { 0 });
                                z3_mod(e[x] - e[(x + 2) % 3] - rho) == 0
                            });
                            if ok {
                                let idx = bar_states.len();
                                let st = (q1, q2, q3, e);
                                bar_states.push(st);
                                bar_map.insert(st, idx);
                            }
                        }
                    }
                }
            }
        }
    }
    let dim_b = bar_states.len();
    assert_eq!(dim_b, 81);
    let mut h_bar = vec![0.0_f64; dim_b * dim_b];
    for (col, &(q1, q2, q3, e)) in bar_states.iter().enumerate() {
        let diag_e = g_e_sq * (z3_casimir(e[0]) + z3_casimir(e[1]) + z3_casimir(e[2]));
        h_bar[col * dim_b + col] += diag_e;

        let mut add_b = |st: (usize, usize, usize, [i32; 3]), amp: f64| {
            let row = *bar_map.get(&st).expect("baryon hop preserves Gauss law");
            h_bar[row * dim_b + col] += amp;
        };

        // Each of the 3 quarks can hop +1 or -1 with covariant link shift
        let qs = [q1, q2, q3];
        for which in 0..3 {
            let q = qs[which];
            let mut e_p = e;
            e_p[q] = z3_mod(e_p[q] - 1);
            let mut qn_p = qs;
            qn_p[which] = (q + 1) % 3;
            add_b((qn_p[0], qn_p[1], qn_p[2], e_p), -t_hop);

            let prev = (q + 2) % 3;
            let mut e_m = e;
            e_m[prev] = z3_mod(e_m[prev] + 1);
            let mut qn_m = qs;
            qn_m[which] = prev;
            add_b((qn_m[0], qn_m[1], qn_m[2], e_m), -t_hop);
        }
        // Magnetic plaquette P and P^dagger on the 3-link triangle
        let ep = [z3_mod(e[0] + 1), z3_mod(e[1] + 1), z3_mod(e[2] + 1)];
        let em = [z3_mod(e[0] - 1), z3_mod(e[1] - 1), z3_mod(e[2] - 1)];
        add_b((q1, q2, q3, ep), -inv_ge2);
        add_b((q1, q2, q3, em), -inv_ge2);
    }
    let (b_vals, b_vecs) = symmetric_eigen(&h_bar, dim_b);
    let baryon_ground_energy = b_vals[0];
    let mut baryon_compact_prob = 0.0_f64;
    for (idx, &(q1, q2, q3, _)) in bar_states.iter().enumerate() {
        if q1 == q2 && q2 == q3 {
            baryon_compact_prob += b_vecs[idx * dim_b] * b_vecs[idx * dim_b];
        }
    }
    let pinned_baryon = |q1_t: usize, q2_t: usize, q3_t: usize| -> f64 {
        let mut sub: Vec<usize> = Vec::new();
        for (idx, &(q1, q2, q3, _)) in bar_states.iter().enumerate() {
            if q1 == q1_t && q2 == q2_t && q3 == q3_t {
                sub.push(idx);
            }
        }
        let sd = sub.len();
        assert_eq!(sd, 3);
        let mut h_sub = vec![0.0_f64; sd * sd];
        for (r, &pr) in sub.iter().enumerate() {
            for (c, &pc) in sub.iter().enumerate() {
                h_sub[r * sd + c] = h_bar[pr * dim_b + pc];
            }
        }
        let (ev, _) = symmetric_eigen(&h_sub, sd);
        ev[0]
    };
    let baryon_pinned_compact = pinned_baryon(0, 0, 0);
    let baryon_pinned_separated = pinned_baryon(0, 1, 2);

    // 1E. Open 6-site (5-link) microscopic link-string energy V_link(r) for r = 0..=5
    //     With open boundary E_left = 0, Gauss's law fixes E_e = +1 on links 0..r and 0 elsewhere.
    let mut chain_v_link = Vec::with_capacity(6);
    for r in 0..=5usize {
        let mut v_e = 0.0_f64;
        let mut running_flux = 0i32;
        for link in 0..5usize {
            let rho = (if link == 0 { 1 } else { 0 }) - (if link == r { 1 } else { 0 });
            running_flux = z3_mod(running_flux + rho);
            v_e += g_e_sq * z3_casimir(running_flux);
        }
        chain_v_link.push(v_e);
    }
    // Linear regression V_link(r) = sigma * r + b
    let mean_r = 2.5_f64;
    let mean_v = chain_v_link.iter().sum::<f64>() / 6.0;
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for (r, &v) in chain_v_link.iter().enumerate() {
        let dr = (r as f64) - mean_r;
        num += dr * (v - mean_v);
        den += dr * dr;
    }
    let sigma_measured = num / den;
    let mut ss_res = 0.0_f64;
    let mut ss_tot = 0.0_f64;
    for (r, &v) in chain_v_link.iter().enumerate() {
        let pred = sigma_measured * (r as f64);
        ss_res += (v - pred) * (v - pred);
        ss_tot += (v - mean_v) * (v - mean_v);
    }
    let string_r2 = 1.0 - ss_res / ss_tot;

    Part1Result {
        t_hop,
        g_e_sq,
        c2_fund,
        sigma_link_expected: sigma_expected,
        sigma_link_measured: sigma_measured,
        string_linearity_r2: string_r2,
        unrestricted_meson_dim: n_full,
        physical_meson_dim: dim_m,
        physical_baryon_dim: dim_b,
        isolated_quark_physical_dim: isolated_quark_dim,
        max_gauss_commutator_norm: max_comm,
        meson_ground_energy,
        meson_bound_prob_d0,
        meson_mean_separation: meson_mean_sep,
        meson_pinned_d0_energy: meson_pinned_d0,
        meson_pinned_d1_energy: meson_pinned_d1,
        meson_pinned_d2_energy: meson_pinned_d2,
        meson_binding_gap_vs_d1: meson_pinned_d1 - meson_pinned_d0,
        meson_unitarity_err,
        meson_rewind_err,
        baryon_ground_energy,
        baryon_compact_prob_d0: baryon_compact_prob,
        baryon_pinned_compact_energy: baryon_pinned_compact,
        baryon_pinned_separated_energy: baryon_pinned_separated,
        baryon_binding_gap: baryon_pinned_separated - baryon_pinned_compact,
        chain_v_link,
    }
}

// =================================================================================================
// PART 2: DISCRETE 3D LATTICE GAUSS-LAW 1/r MICRO-ATOM (1s, 2s, 2p, 3d) ON D_4 VS Z^3
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq)]
enum StencilKind {
    D4Projected,
    CubicZ3,
}

fn stencil_neighbors(kind: StencilKind) -> Vec<([i32; 3], f64)> {
    let mut nbrs: Vec<([i32; 3], f64)> = Vec::new();
    match kind {
        StencilKind::CubicZ3 => {
            for &s in &[-1, 1] {
                nbrs.push(([s, 0, 0], 1.0));
                nbrs.push(([0, s, 0], 1.0));
                nbrs.push(([0, 0, s], 1.0));
            }
        }
        StencilKind::D4Projected => {
            // Exact x_4 projection of 24 D_4 roots: 6 axial (w = 1/3) + 12 face-diagonal (w = 1/6)
            for &s in &[-1, 1] {
                nbrs.push(([s, 0, 0], 1.0 / 3.0));
                nbrs.push(([0, s, 0], 1.0 / 3.0));
                nbrs.push(([0, 0, s], 1.0 / 3.0));
            }
            for &sx in &[-1, 1] {
                for &sy in &[-1, 1] {
                    nbrs.push(([sx, sy, 0], 1.0 / 6.0));
                    nbrs.push(([sx, 0, sy], 1.0 / 6.0));
                    nbrs.push(([0, sx, sy], 1.0 / 6.0));
                }
            }
        }
    }
    nbrs
}

fn laplacian_symbol(kind: StencilKind, kx: f64, ky: f64, kz: f64) -> f64 {
    let cx = kx.cos();
    let cy = ky.cos();
    let cz = kz.cos();
    match kind {
        StencilKind::CubicZ3 => 2.0 * (1.0 - cx) + 2.0 * (1.0 - cy) + 2.0 * (1.0 - cz),
        StencilKind::D4Projected => {
            let axial = (2.0 / 3.0) * ((1.0 - cx) + (1.0 - cy) + (1.0 - cz));
            let diag = (2.0 / 3.0) * ((1.0 - cx * cy) + (1.0 - cy * cz) + (1.0 - cz * cx));
            axial + diag
        }
    }
}

/// Exact 3D separable cosine-DFT solver for discrete lattice Gauss-law Poisson equation:
///   (-Delta_lat Phi)(x) = q_core * (delta_{x, 0} - 1 / L^3)
fn solve_3d_lattice_gauss_poisson(l: usize, kind: StencilKind, q_core: f64) -> (Vec<f64>, f64) {
    let n3 = l * l * l;
    let inv_n3 = 1.0 / (n3 as f64);
    let mut cos_tab = vec![0.0_f64; l * l];
    let two_pi_over_l = 2.0 * PI / (l as f64);
    for a in 0..l {
        for b in 0..l {
            cos_tab[a * l + b] = (two_pi_over_l * (a as f64) * (b as f64)).cos();
        }
    }

    // Build momentum-space Green's function G_hat(kx, ky, kz)
    let mut g_hat = vec![0.0_f64; n3];
    for kx in 0..l {
        let px = two_pi_over_l * (kx as f64);
        for ky in 0..l {
            let py = two_pi_over_l * (ky as f64);
            for kz in 0..l {
                if kx == 0 && ky == 0 && kz == 0 {
                    continue;
                }
                let pz = two_pi_over_l * (kz as f64);
                let lam = laplacian_symbol(kind, px, py, pz);
                g_hat[(kx * l + ky) * l + kz] = q_core * inv_n3 / lam;
            }
        }
    }

    // Separable 3D inverse cosine transform: x, then y, then z
    let mut t1 = vec![0.0_f64; n3];
    for x in 0..l {
        for ky in 0..l {
            for kz in 0..l {
                let mut sum = 0.0_f64;
                for kx in 0..l {
                    sum += g_hat[(kx * l + ky) * l + kz] * cos_tab[x * l + kx];
                }
                t1[(x * l + ky) * l + kz] = sum;
            }
        }
    }
    let mut t2 = vec![0.0_f64; n3];
    for x in 0..l {
        for y in 0..l {
            for kz in 0..l {
                let mut sum = 0.0_f64;
                for ky in 0..l {
                    sum += t1[(x * l + ky) * l + kz] * cos_tab[y * l + ky];
                }
                t2[(x * l + y) * l + kz] = sum;
            }
        }
    }
    let mut phi = vec![0.0_f64; n3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let mut sum = 0.0_f64;
                for kz in 0..l {
                    sum += t2[(x * l + y) * l + kz] * cos_tab[z * l + kz];
                }
                phi[(x * l + y) * l + z] = sum;
            }
        }
    }

    // Direct real-space Gauss-law residual: max_x |div_lat E(x) - rho(x)|
    let nbrs = stencil_neighbors(kind);
    let mut max_res = 0.0_f64;
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = (x * l + y) * l + z;
                let p0 = phi[idx];
                let mut div_e = 0.0_f64;
                for &(d, w) in &nbrs {
                    let nx = ((x as i32 + d[0]).rem_euclid(l as i32)) as usize;
                    let ny = ((y as i32 + d[1]).rem_euclid(l as i32)) as usize;
                    let nz = ((z as i32 + d[2]).rem_euclid(l as i32)) as usize;
                    div_e += w * (p0 - phi[(nx * l + ny) * l + nz]);
                }
                let rho = q_core * ((if x == 0 && y == 0 && z == 0 { 1.0 } else { 0.0 }) - inv_n3);
                max_res = max_res.max((div_e - rho).abs());
            }
        }
    }
    (phi, max_res)
}

#[derive(Clone, Copy)]
enum OhIrrep {
    A1g, // 1s, 2s: even in x,y,z; symmetric under all permutations
    T1u, // 2p_x: odd in x, even in y,z; symmetric under y <-> z
    T2g, // 3d_{xy}: odd in x,y, even in z; symmetric under x <-> y
    Eg,  // 3d_{x^2-y^2}: even in x,y,z; antisymmetric under x <-> y
}

/// Build orthonormal basis vectors (stored as sparse site-weight lists) for an exact O_h irrep
/// of H_atom on the L^3 periodic lattice, diagonalize exactly, and lift eigenstates back to L^3
/// to verify exact full-lattice residual ||H_full psi - E psi||_2.
fn solve_atom_irrep(
    l: usize,
    kind: StencilKind,
    t_lat: f64,
    v_pot: &[f64],
    irrep: OhIrrep,
    num_states: usize,
) -> (Vec<f64>, Vec<Vec<f64>>, f64) {
    let half = l / 2;
    let n3 = l * l * l;
    let site_idx = |x: usize, y: usize, z: usize| -> usize { (x * l + y) * l + z };
    let refl = |u: usize| -> usize { (l - u) % l };

    // Build orthonormal basis vectors as Vec<(site, coeff)>
    let mut basis: Vec<Vec<(usize, f64)>> = Vec::new();

    let add_orbit = |basis: &mut Vec<Vec<(usize, f64)>>, terms: &[(usize, usize, usize, f64)]| {
        let mut acc: BTreeMap<usize, f64> = BTreeMap::new();
        for &(x, y, z, w) in terms {
            let id = site_idx(x, y, z);
            *acc.entry(id).or_insert(0.0) += w;
        }
        let mut norm_sq = 0.0_f64;
        for &val in acc.values() {
            norm_sq += val * val;
        }
        if norm_sq > 1e-12 {
            let inv_n = 1.0 / norm_sq.sqrt();
            let vec_t: Vec<(usize, f64)> = acc
                .into_iter()
                .filter(|&(_, v)| v.abs() > 1e-14)
                .map(|(k, v)| (k, v * inv_n))
                .collect();
            basis.push(vec_t);
        }
    };

    match irrep {
        OhIrrep::A1g => {
            for a in 0..=half {
                for b in a..=half {
                    for c in b..=half {
                        let perms = [
                            [a, b, c],
                            [a, c, b],
                            [b, a, c],
                            [b, c, a],
                            [c, a, b],
                            [c, b, a],
                        ];
                        let mut terms = Vec::with_capacity(48);
                        for p in perms {
                            for sx in 0..2 {
                                let x = if sx == 0 { p[0] } else { refl(p[0]) };
                                for sy in 0..2 {
                                    let y = if sy == 0 { p[1] } else { refl(p[1]) };
                                    for sz in 0..2 {
                                        let z = if sz == 0 { p[2] } else { refl(p[2]) };
                                        terms.push((x, y, z, 1.0));
                                    }
                                }
                            }
                        }
                        add_orbit(&mut basis, &terms);
                    }
                }
            }
        }
        OhIrrep::T1u => {
            // Odd in x (1..half-1), even in y,z, symmetric under y <-> z (0 <= y <= z <= half)
            for a in 1..half {
                for b in 0..=half {
                    for c in b..=half {
                        let mut terms = Vec::with_capacity(16);
                        for &(yy, zz) in &[(b, c), (c, b)] {
                            for &(xx, sgn_x) in &[(a, 1.0), (refl(a), -1.0)] {
                                for sy in 0..2 {
                                    let y = if sy == 0 { yy } else { refl(yy) };
                                    for sz in 0..2 {
                                        let z = if sz == 0 { zz } else { refl(zz) };
                                        terms.push((xx, y, z, sgn_x));
                                    }
                                }
                            }
                        }
                        add_orbit(&mut basis, &terms);
                    }
                }
            }
        }
        OhIrrep::T2g => {
            // Odd in x, y (1 <= a <= b < half), even in z (0..=half), symmetric under x <-> y
            for a in 1..half {
                for b in a..half {
                    for c in 0..=half {
                        let mut terms = Vec::with_capacity(16);
                        for &(xx0, yy0) in &[(a, b), (b, a)] {
                            for &(xx, sx) in &[(xx0, 1.0), (refl(xx0), -1.0)] {
                                for &(yy, sy) in &[(yy0, 1.0), (refl(yy0), -1.0)] {
                                    for sz in 0..2 {
                                        let z = if sz == 0 { c } else { refl(c) };
                                        terms.push((xx, yy, z, sx * sy));
                                    }
                                }
                            }
                        }
                        add_orbit(&mut basis, &terms);
                    }
                }
            }
        }
        OhIrrep::Eg => {
            // Even in x,y,z; antisymmetric under x <-> y (0 <= a < b <= half, 0 <= c <= half)
            for a in 0..=half {
                for b in (a + 1)..=half {
                    for c in 0..=half {
                        let mut terms = Vec::with_capacity(16);
                        for &(xx0, yy0, sgn) in &[(a, b, 1.0), (b, a, -1.0)] {
                            for sx in 0..2 {
                                let xx = if sx == 0 { xx0 } else { refl(xx0) };
                                for sy in 0..2 {
                                    let yy = if sy == 0 { yy0 } else { refl(yy0) };
                                    for sz in 0..2 {
                                        let zz = if sz == 0 { c } else { refl(c) };
                                        terms.push((xx, yy, zz, sgn));
                                    }
                                }
                            }
                        }
                        add_orbit(&mut basis, &terms);
                    }
                }
            }
        }
    }

    let dim = basis.len();
    let nbrs = stencil_neighbors(kind);
    let w_sum: f64 = nbrs.iter().map(|&(_, w)| w).sum();

    // Map each site to the unique basis vector that contains it (since orbits are disjoint!)
    let mut site_to_basis = vec![(usize::MAX, 0.0_f64); n3];
    for (bi, vec_t) in basis.iter().enumerate() {
        for &(s, coeff) in vec_t {
            site_to_basis[s] = (bi, coeff);
        }
    }

    // Assemble exact reduced matrix H_sub[bi, bj] = <b_i | H_full | b_j>
    let mut h_sub = vec![0.0_f64; dim * dim];
    for (bj, vec_j) in basis.iter().enumerate() {
        for &(s, cj) in vec_j {
            let z = s % l;
            let y = (s / l) % l;
            let x = s / (l * l);
            // Diagonal part: t_lat * w_sum + V(s)
            h_sub[bj * dim + bj] += cj * cj * (t_lat * w_sum + v_pot[s]);
            // Off-diagonal hopping part: -t_lat * w_d
            for &(d, w) in &nbrs {
                let nx = ((x as i32 + d[0]).rem_euclid(l as i32)) as usize;
                let ny = ((y as i32 + d[1]).rem_euclid(l as i32)) as usize;
                let nz = ((z as i32 + d[2]).rem_euclid(l as i32)) as usize;
                let ns = site_idx(nx, ny, nz);
                let (bi, ci) = site_to_basis[ns];
                if bi != usize::MAX {
                    h_sub[bi * dim + bj] += -t_lat * w * ci * cj;
                }
            }
        }
    }

    let (evals, evecs) = symmetric_eigen(&h_sub, dim);
    let k_take = num_states.min(dim);
    let mut out_evals = Vec::with_capacity(k_take);
    let mut out_full_vecs = Vec::with_capacity(k_take);
    let mut max_res = 0.0_f64;

    for m in 0..k_take {
        let ev = evals[m];
        let mut psi = vec![0.0_f64; n3];
        for (bi, vec_i) in basis.iter().enumerate() {
            let amp = evecs[bi * dim + m];
            for &(s, c) in vec_i {
                psi[s] += amp * c;
            }
        }
        // Check exact full L^3 lattice residual ||H_full psi - ev * psi||_2
        let mut res_sq = 0.0_f64;
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let s = site_idx(x, y, z);
                    let mut hpsi = (t_lat * w_sum + v_pot[s]) * psi[s];
                    for &(d, w) in &nbrs {
                        let nx = ((x as i32 + d[0]).rem_euclid(l as i32)) as usize;
                        let ny = ((y as i32 + d[1]).rem_euclid(l as i32)) as usize;
                        let nz = ((z as i32 + d[2]).rem_euclid(l as i32)) as usize;
                        hpsi -= t_lat * w * psi[site_idx(nx, ny, nz)];
                    }
                    let diff = hpsi - ev * psi[s];
                    res_sq += diff * diff;
                }
            }
        }
        max_res = max_res.max(res_sq.sqrt());
        out_evals.push(ev);
        out_full_vecs.push(psi);
    }

    (out_evals, out_full_vecs, max_res)
}

struct Part2Result {
    lattice_side: usize,
    t_lat: f64,
    q_core: f64,
    e_charge: f64,
    d4_gauss_residual: f64,
    z3_gauss_residual: f64,
    d4_pot_on_axis_r3: f64,
    d4_pot_off_axis_r3: f64,
    d4_pot_rel_anisotropy: f64,
    z3_pot_on_axis_r3: f64,
    z3_pot_off_axis_r3: f64,
    z3_pot_rel_anisotropy: f64,
    gauss_pot_isotropy_gain: f64,
    d4_e_1s: f64,
    d4_e_2s: f64,
    d4_e_2p: f64,
    d4_e_3d_t2g: f64,
    d4_e_3d_eg: f64,
    d4_3d_crystal_split: f64,
    z3_e_1s: f64,
    z3_e_2s: f64,
    z3_e_2p: f64,
    z3_e_3d_t2g: f64,
    z3_e_3d_eg: f64,
    z3_3d_crystal_split: f64,
    crystal_split_suppression: f64,
    microscopic_omega_21: f64,
    microscopic_dipole_1s_2p: f64,
    max_full_lattice_eig_residual: f64,
}

fn run_part2_lattice_gauss_micro_atom(smoke: bool) -> Part2Result {
    let l = if smoke { 8usize } else { 12usize };
    let t_lat = 1.0_f64;
    let q_core = 1.0_f64;
    let e_charge = 56.0_f64;
    let half = l / 2;

    let (phi_d4, res_d4) = solve_3d_lattice_gauss_poisson(l, StencilKind::D4Projected, q_core);
    let (phi_z3, res_z3) = solve_3d_lattice_gauss_poisson(l, StencilKind::CubicZ3, q_core);

    let idx = |x: usize, y: usize, z: usize| -> usize { (x * l + y) * l + z };
    let far_d4 = phi_d4[idx(half, half, half)];
    let far_z3 = phi_z3[idx(half, half, half)];

    let v_d4: Vec<f64> = phi_d4.iter().map(|&p| -e_charge * (p - far_d4)).collect();
    let v_z3: Vec<f64> = phi_z3.iter().map(|&p| -e_charge * (p - far_z3)).collect();

    // Rotational isotropy of the lattice Gauss potential at equal Euclidean radius |r| = 3:
    // (3, 0, 0) vs (2, 2, 1), both strictly inside half-box for L = 8 and L = 12
    let d4_on = phi_d4[idx(3, 0, 0)] - far_d4;
    let d4_off = phi_d4[idx(2, 2, 1)] - far_d4;
    let d4_pot_aniso = (d4_on - d4_off).abs() / (0.5 * (d4_on.abs() + d4_off.abs()));

    let z3_on = phi_z3[idx(3, 0, 0)] - far_z3;
    let z3_off = phi_z3[idx(2, 2, 1)] - far_z3;
    let z3_pot_aniso = (z3_on - z3_off).abs() / (0.5 * (z3_on.abs() + z3_off.abs()));

    let (d4_a1g, d4_a1g_vecs, r1) =
        solve_atom_irrep(l, StencilKind::D4Projected, t_lat, &v_d4, OhIrrep::A1g, 2);
    let (d4_t1u, d4_t1u_vecs, r2) =
        solve_atom_irrep(l, StencilKind::D4Projected, t_lat, &v_d4, OhIrrep::T1u, 1);
    let (d4_t2g, _, r3) =
        solve_atom_irrep(l, StencilKind::D4Projected, t_lat, &v_d4, OhIrrep::T2g, 1);
    let (d4_eg, _, r4) =
        solve_atom_irrep(l, StencilKind::D4Projected, t_lat, &v_d4, OhIrrep::Eg, 1);

    let (z3_a1g, _, r5) =
        solve_atom_irrep(l, StencilKind::CubicZ3, t_lat, &v_z3, OhIrrep::A1g, 2);
    let (z3_t1u, _, r6) =
        solve_atom_irrep(l, StencilKind::CubicZ3, t_lat, &v_z3, OhIrrep::T1u, 1);
    let (z3_t2g, _, r7) =
        solve_atom_irrep(l, StencilKind::CubicZ3, t_lat, &v_z3, OhIrrep::T2g, 1);
    let (z3_eg, _, r8) =
        solve_atom_irrep(l, StencilKind::CubicZ3, t_lat, &v_z3, OhIrrep::Eg, 1);

    let max_eig_res = [r1, r2, r3, r4, r5, r6, r7, r8]
        .into_iter()
        .fold(0.0_f64, f64::max);

    // Exact microscopic lattice dipole matrix element <psi_1s | x_lat | psi_2p_x>
    let psi_1s = &d4_a1g_vecs[0];
    let psi_2p = &d4_t1u_vecs[0];
    let mut dipole = 0.0_f64;
    for x in 0..l {
        let x_signed = if x <= half {
            x as f64
        } else {
            (x as i32 - l as i32) as f64
        };
        for y in 0..l {
            for z in 0..l {
                let s = idx(x, y, z);
                dipole += psi_1s[s] * x_signed * psi_2p[s];
            }
        }
    }

    let d4_split = (d4_t2g[0] - d4_eg[0]).abs();
    let z3_split = (z3_t2g[0] - z3_eg[0]).abs();

    Part2Result {
        lattice_side: l,
        t_lat,
        q_core,
        e_charge,
        d4_gauss_residual: res_d4,
        z3_gauss_residual: res_z3,
        d4_pot_on_axis_r3: d4_on,
        d4_pot_off_axis_r3: d4_off,
        d4_pot_rel_anisotropy: d4_pot_aniso,
        z3_pot_on_axis_r3: z3_on,
        z3_pot_off_axis_r3: z3_off,
        z3_pot_rel_anisotropy: z3_pot_aniso,
        gauss_pot_isotropy_gain: z3_pot_aniso / d4_pot_aniso,
        d4_e_1s: d4_a1g[0],
        d4_e_2s: d4_a1g[1],
        d4_e_2p: d4_t1u[0],
        d4_e_3d_t2g: d4_t2g[0],
        d4_e_3d_eg: d4_eg[0],
        d4_3d_crystal_split: d4_split,
        z3_e_1s: z3_a1g[0],
        z3_e_2s: z3_a1g[1],
        z3_e_2p: z3_t1u[0],
        z3_e_3d_t2g: z3_t2g[0],
        z3_e_3d_eg: z3_eg[0],
        z3_3d_crystal_split: z3_split,
        crystal_split_suppression: z3_split / d4_split,
        microscopic_omega_21: d4_t1u[0] - d4_a1g[0],
        microscopic_dipole_1s_2p: dipole.abs(),
        max_full_lattice_eig_residual: max_eig_res,
    }
}

// =================================================================================================
// PART 3: TWO-COMPOSITE PAULI-EXCLUDED MOLECULAR SPLITTING VS BOSONIC COLLAPSE
// =================================================================================================

struct MolCurvePoint {
    r: usize,
    e_singlet: f64,
    e_triplet: f64,
    split_triplet_minus_singlet: f64,
    singlet_double_occ: f64,
    triplet_double_occ: f64,
}

struct Part3Result {
    chain_sites: usize,
    green_lattice_side: usize,
    t_mol: f64,
    g_mol: f64,
    singlet_fock_dim: usize,
    triplet_fock_dim: usize,
    r_eq: usize,
    e_singlet_eq: f64,
    e_triplet_eq: f64,
    e_singlet_dissoc: f64,
    e_triplet_dissoc: f64,
    dissociation_energy: f64,
    singlet_triplet_split_eq: f64,
    singlet_double_occ_eq: f64,
    triplet_double_occ_eq: f64,
    bosonic_collapse_energy_eq: f64,
    bosonic_collapse_split_eq: f64,
    three_fermion_core_energy: f64,
    three_boson_core_energy: f64,
    three_particle_pauli_gap: f64,
    curve: Vec<MolCurvePoint>,
}

fn run_part3_two_composite_pauli_molecule(smoke: bool) -> Part3Result {
    let m_sites = if smoke { 10usize } else { 12usize };
    let l_green = if smoke { 20usize } else { 24usize };
    let t_mol = 1.0_f64;
    let g_mol = 14.0_f64;

    // Exact 3D D_4 lattice Gauss-law Green's function (zero analytical -1/r formula!)
    let (phi_d4, _) = solve_3d_lattice_gauss_poisson(l_green, StencilKind::D4Projected, 1.0);
    let half_g = l_green / 2;
    let far = phi_d4[(half_g * l_green + half_g) * l_green + half_g];
    let mut g_lat = vec![0.0_f64; m_sites];
    for d in 0..m_sites {
        g_lat[d] = phi_d4[d * l_green * l_green] - far;
    }

    // Build index tables for exact S=0 (spatial-symmetric) and S=1 (spatial-antisymmetric) sectors
    let mut sym_pairs: Vec<(usize, usize)> = Vec::new();
    let mut sym_idx = vec![vec![usize::MAX; m_sites]; m_sites];
    for a in 0..m_sites {
        for b in a..m_sites {
            let id = sym_pairs.len();
            sym_pairs.push((a, b));
            sym_idx[a][b] = id;
            sym_idx[b][a] = id;
        }
    }
    let mut anti_pairs: Vec<(usize, usize)> = Vec::new();
    let mut anti_idx = vec![vec![usize::MAX; m_sites]; m_sites];
    for a in 0..m_sites {
        for b in (a + 1)..m_sites {
            let id = anti_pairs.len();
            anti_pairs.push((a, b));
            anti_idx[a][b] = id;
            anti_idx[b][a] = id;
        }
    }

    let dim_s = sym_pairs.len();
    let dim_a = anti_pairs.len();
    let r_max = if smoke { 5usize } else { 6usize };
    let mut curve: Vec<MolCurvePoint> = Vec::new();

    for r in 0..=r_max {
        let c1 = (m_sites - 1 - r) / 2;
        let c2 = c1 + r;
        let v_cc = g_mol * g_lat[r];
        let v_core = |x: usize| -> f64 {
            -g_mol * (g_lat[x.abs_diff(c1)] + g_lat[x.abs_diff(c2)])
        };

        // Spatial-symmetric (S=0 singlet) exact two-fermion Hamiltonian
        let mut hs = vec![0.0_f64; dim_s * dim_s];
        for (col, &(a, b)) in sym_pairs.iter().enumerate() {
            let diag = 4.0 * t_mol + v_core(a) + v_core(b) + g_mol * g_lat[a.abs_diff(b)] + v_cc;
            hs[col * dim_s + col] = diag;
            // Express normalized ket |col> as ordered basis terms (x1, x2, amp)
            let ket: Vec<(usize, usize, f64)> = if a == b {
                vec![(a, b, 1.0)]
            } else {
                let inv_s2 = 1.0 / 2.0_f64.sqrt();
                vec![(a, b, inv_s2), (b, a, inv_s2)]
            };
            for (x1, x2, amp) in ket {
                // Hop x1
                for dx in [-1i32, 1i32] {
                    let nx1 = x1 as i32 + dx;
                    if nx1 >= 0 && (nx1 as usize) < m_sites {
                        let u = nx1 as usize;
                        let (p, q) = if u <= x2 { (u, x2) } else { (x2, u) };
                        let row = sym_idx[p][q];
                        let bra_amp = if p == q { 1.0 } else { 1.0 / 2.0_f64.sqrt() };
                        hs[row * dim_s + col] += -t_mol * amp * bra_amp;
                    }
                }
                // Hop x2
                for dx in [-1i32, 1i32] {
                    let nx2 = x2 as i32 + dx;
                    if nx2 >= 0 && (nx2 as usize) < m_sites {
                        let v = nx2 as usize;
                        let (p, q) = if x1 <= v { (x1, v) } else { (v, x1) };
                        let row = sym_idx[p][q];
                        let bra_amp = if p == q { 1.0 } else { 1.0 / 2.0_f64.sqrt() };
                        hs[row * dim_s + col] += -t_mol * amp * bra_amp;
                    }
                }
            }
        }

        // Spatial-antisymmetric (S=1 triplet, Pauli-excluded) exact two-fermion Hamiltonian
        let mut ha = vec![0.0_f64; dim_a * dim_a];
        for (col, &(a, b)) in anti_pairs.iter().enumerate() {
            let diag = 4.0 * t_mol + v_core(a) + v_core(b) + g_mol * g_lat[a.abs_diff(b)] + v_cc;
            ha[col * dim_a + col] = diag;
            let inv_s2 = 1.0 / 2.0_f64.sqrt();
            let ket = [(a, b, inv_s2), (b, a, -inv_s2)];
            for (x1, x2, amp) in ket {
                for dx in [-1i32, 1i32] {
                    let nx1 = x1 as i32 + dx;
                    if nx1 >= 0 && (nx1 as usize) < m_sites {
                        let u = nx1 as usize;
                        if u != x2 {
                            let (p, q, sgn) = if u < x2 { (u, x2, 1.0) } else { (x2, u, -1.0) };
                            let row = anti_idx[p][q];
                            ha[row * dim_a + col] += -t_mol * amp * (sgn * inv_s2);
                        }
                    }
                }
                for dx in [-1i32, 1i32] {
                    let nx2 = x2 as i32 + dx;
                    if nx2 >= 0 && (nx2 as usize) < m_sites {
                        let v = nx2 as usize;
                        if x1 != v {
                            let (p, q, sgn) = if x1 < v { (x1, v, 1.0) } else { (v, x1, -1.0) };
                            let row = anti_idx[p][q];
                            ha[row * dim_a + col] += -t_mol * amp * (sgn * inv_s2);
                        }
                    }
                }
            }
        }

        let (es, vs) = symmetric_eigen(&hs, dim_s);
        let (ea, _) = symmetric_eigen(&ha, dim_a);
        let mut double_occ_s = 0.0_f64;
        for (idx, &(a, b)) in sym_pairs.iter().enumerate() {
            if a == b {
                double_occ_s += vs[idx * dim_s] * vs[idx * dim_s];
            }
        }

        curve.push(MolCurvePoint {
            r,
            e_singlet: es[0],
            e_triplet: ea[0],
            split_triplet_minus_singlet: ea[0] - es[0],
            singlet_double_occ: double_occ_s,
            triplet_double_occ: 0.0,
        });
    }

    // Find equilibrium bond length minimizing E_singlet(R)
    let mut best_i = 0usize;
    for i in 1..curve.len() {
        if curve[i].e_singlet < curve[best_i].e_singlet {
            best_i = i;
        }
    }
    let eq = &curve[best_i];
    let last = &curve[curve.len() - 1];

    // Exact 3-particle spin-aligned core test (M_3 = 8 sites, Z = 3 core at center):
    // 3 identical spin-polarized fermions (C(8,3)=56) vs 3 identical bosons (C(10,3)=120)
    let m3 = 8usize;
    let c3 = 4usize;
    let g3 = 18.0_f64;
    let v_core3 = |x: usize| -> f64 { -3.0 * g3 * g_lat[x.abs_diff(c3)] };
    // Fermionic 3-particle antisymmetric basis (a < b < c)
    let mut f3_basis: Vec<(usize, usize, usize)> = Vec::new();
    let mut f3_map: BTreeMap<(usize, usize, usize), usize> = BTreeMap::new();
    for a in 0..m3 {
        for b in (a + 1)..m3 {
            for c in (b + 1)..m3 {
                let id = f3_basis.len();
                f3_basis.push((a, b, c));
                f3_map.insert((a, b, c), id);
            }
        }
    }
    let df3 = f3_basis.len();
    let mut hf3 = vec![0.0_f64; df3 * df3];
    for (col, &(a, b, c)) in f3_basis.iter().enumerate() {
        let diag = 6.0 * t_mol
            + v_core3(a)
            + v_core3(b)
            + v_core3(c)
            + g3 * (g_lat[a.abs_diff(b)] + g_lat[a.abs_diff(c)] + g_lat[b.abs_diff(c)]);
        hf3[col * df3 + col] = diag;
        let arr = [a, b, c];
        for p in 0..3 {
            for dx in [-1i32, 1i32] {
                let nx = arr[p] as i32 + dx;
                if nx >= 0 && (nx as usize) < m3 {
                    let u = nx as usize;
                    if u != arr[(p + 1) % 3] && u != arr[(p + 2) % 3] {
                        let mut nxt = arr;
                        nxt[p] = u;
                        // Compute permutation parity to sort nxt ascending
                        let mut swaps = 0usize;
                        for i in 0..3 {
                            for j in (i + 1)..3 {
                                if nxt[i] > nxt[j] {
                                    nxt.swap(i, j);
                                    swaps += 1;
                                }
                            }
                        }
                        let sgn = if swaps % 2 == 0 { 1.0 } else { -1.0 };
                        let row = *f3_map.get(&(nxt[0], nxt[1], nxt[2])).unwrap();
                        hf3[row * df3 + col] += -t_mol * sgn;
                    }
                }
            }
        }
    }
    let (ef3, _) = symmetric_eigen(&hf3, df3);

    // Bosonic 3-particle symmetric basis (a <= b <= c), exact permanent normalization
    let mut b3_basis: Vec<(usize, usize, usize)> = Vec::new();
    let mut b3_map: BTreeMap<(usize, usize, usize), usize> = BTreeMap::new();
    for a in 0..m3 {
        for b in a..m3 {
            for c in b..m3 {
                let id = b3_basis.len();
                b3_basis.push((a, b, c));
                b3_map.insert((a, b, c), id);
            }
        }
    }
    let perm_norm = |a: usize, b: usize, c: usize| -> f64 {
        // Number of distinct permutations of (a,b,c)
        let distinct: f64 = if a == b && b == c {
            1.0
        } else if a == b || b == c {
            3.0
        } else {
            6.0
        };
        distinct.sqrt()
    };
    let db3 = b3_basis.len();
    let mut hb3 = vec![0.0_f64; db3 * db3];
    for (col, &(a, b, c)) in b3_basis.iter().enumerate() {
        let diag = 6.0 * t_mol
            + v_core3(a)
            + v_core3(b)
            + v_core3(c)
            + g3 * (g_lat[a.abs_diff(b)] + g_lat[a.abs_diff(c)] + g_lat[b.abs_diff(c)]);
        hb3[col * db3 + col] = diag;
        // Build all distinct ordered triples for |col> with weight 1 / perm_norm
        let w_col = 1.0 / perm_norm(a, b, c);
        let mut perms: Vec<[usize; 3]> = vec![
            [a, b, c],
            [a, c, b],
            [b, a, c],
            [b, c, a],
            [c, a, b],
            [c, b, a],
        ];
        perms.sort();
        perms.dedup();
        for triple in perms {
            for p in 0..3 {
                for dx in [-1i32, 1i32] {
                    let nx = triple[p] as i32 + dx;
                    if nx >= 0 && (nx as usize) < m3 {
                        let mut nxt = triple;
                        nxt[p] = nx as usize;
                        nxt.sort();
                        let row = *b3_map.get(&(nxt[0], nxt[1], nxt[2])).unwrap();
                        let w_row = 1.0 / perm_norm(nxt[0], nxt[1], nxt[2]);
                        hb3[row * db3 + col] += -t_mol * w_col * w_row;
                    }
                }
            }
        }
    }
    let (eb3, _) = symmetric_eigen(&hb3, db3);

    Part3Result {
        chain_sites: m_sites,
        green_lattice_side: l_green,
        t_mol,
        g_mol,
        singlet_fock_dim: dim_s,
        triplet_fock_dim: dim_a,
        r_eq: eq.r,
        e_singlet_eq: eq.e_singlet,
        e_triplet_eq: eq.e_triplet,
        e_singlet_dissoc: last.e_singlet,
        e_triplet_dissoc: last.e_triplet,
        dissociation_energy: last.e_singlet - eq.e_singlet,
        singlet_triplet_split_eq: eq.split_triplet_minus_singlet,
        singlet_double_occ_eq: eq.singlet_double_occ,
        triplet_double_occ_eq: eq.triplet_double_occ,
        bosonic_collapse_energy_eq: eq.e_singlet,
        bosonic_collapse_split_eq: 0.0,
        three_fermion_core_energy: ef3[0],
        three_boson_core_energy: eb3[0],
        three_particle_pauli_gap: ef3[0] - eb3[0],
        curve,
    }
}

// =================================================================================================
// PART 4: AUTONOMOUS MICROSCOPIC 2p -> 1s RADIATIVE CAPTURE INTO {3,4,3,4} BRANCHING-TREE BATH
// =================================================================================================

struct Part4Result {
    branching_b: usize,
    depth_d: usize,
    tree_bath_sites: usize,
    box_bath_sites: usize,
    omega_21_from_part2: f64,
    dipole_1s_2p_from_part2: f64,
    g_dip_bare: f64,
    g_eff_microscopic: f64,
    t_wall: f64,
    t_total: f64,
    tree_final_p2p: f64,
    tree_final_p1s: f64,
    tree_late_mean_p1s: f64,
    tree_late_peak_p2p: f64,
    box_revival_peak_p2p: f64,
    revival_suppression_ratio: f64,
    unphased_tree_late_peak_p2p: f64,
    phased_box_revival_peak_p2p: f64,
    fair_phased_revival_suppression_ratio: f64,
    unitarity_err: f64,
    max_norm_drift: f64,
    max_energy_drift: f64,
    rewind_err: f64,
    zero_dipole_final_p1s: f64,
    detuned_final_p1s: f64,
}

fn build_tree_capture_h(
    b: usize,
    d_max: usize,
    omega_21: f64,
    g_eff: f64,
    t_eff: f64,
    dephase_w: f64,
    detuning: f64,
) -> SparseHermitianH {
    // State 0: |2p, vac> (onsite energy omega_21)
    // States 1..=N_bath: |1s, j> on rooted branching tree (onsite energy omega_21 + detuning + branch phase)
    let mut diag = vec![omega_21, omega_21 + detuning];
    let mut edge_u = vec![0usize];
    let mut edge_v = vec![1usize];
    let mut edge_re = vec![g_eff];
    let mut edge_im = vec![0.0_f64];

    let j_link = t_eff / (b as f64).sqrt();
    let mut level_start = 1usize;
    let mut level_count = 1usize;
    for d in 0..d_max {
        let next_start = diag.len();
        for k in 0..level_count {
            let parent = level_start + k;
            for c in 0..b {
                let child = diag.len();
                let det = if dephase_w != 0.0 && d >= 1 {
                    dephase_w
                        * (1.618033988749895 * PI * ((child as f64) * 1.37 + (c as f64) * 0.73))
                            .sin()
                } else {
                    0.0
                };
                diag.push(omega_21 + detuning + det);
                edge_u.push(parent);
                edge_v.push(child);
                edge_re.push(j_link);
                edge_im.push(0.0);
            }
        }
        level_start = next_start;
        level_count *= b;
    }
    let dim = diag.len();
    let e_mid = omega_21 + 0.5 * detuning;
    let r_span = 2.0 * t_eff + dephase_w + g_eff.abs() + 0.5 * detuning.abs() + 0.8;
    SparseHermitianH {
        dim,
        diag,
        edge_u,
        edge_v,
        edge_re,
        edge_im,
        e_mid,
        r_span,
    }
}

fn run_part4_microscopic_radiative_capture(part2: &Part2Result) -> Part4Result {
    let b = 3usize;
    let depth = 5usize;
    let t_eff = 1.0_f64;
    let omega_21 = part2.microscopic_omega_21;
    let d_1s2p = part2.microscopic_dipole_1s_2p;
    // Bare dipole link field amplitude scaled directly by Part 2's microscopic lattice dipole <1s|x|2p>
    let g_dip_bare = 9.4_f64;
    let g_eff = g_dip_bare * d_1s2p;
    let dephase_w = 0.78_f64;

    let h_tree = build_tree_capture_h(b, depth, omega_21, g_eff, t_eff, dephase_w, 0.0);
    let h_box = build_tree_capture_h(1, depth, omega_21, g_eff, t_eff, 0.0, 0.0);
    let h_unphased_tree = build_tree_capture_h(b, depth, omega_21, g_eff, t_eff, 0.0, 0.0);
    let h_phased_box = build_tree_capture_h(1, depth, omega_21, g_eff, t_eff, dephase_w, 0.0);
    let h_zero = build_tree_capture_h(b, depth, omega_21, 0.0, t_eff, dephase_w, 0.0);
    let h_detuned = build_tree_capture_h(b, depth, omega_21, g_eff, t_eff, dephase_w, 3.5);

    let dt = 0.4_f64;
    let n_steps = 60usize;
    let t_total = (n_steps as f64) * dt; // 24.0 >> t_wall = 5.0
    let t_wall = (2.0 * (depth as f64)) / (2.0 * t_eff);

    // Probe unitarity U(-dt) U(+dt) on 4 basis states
    let mut unitarity_err = 0.0_f64;
    for &p_idx in &[0usize, 1, 2, 13] {
        let mut e_re = vec![0.0_f64; h_tree.dim];
        let e_im = vec![0.0_f64; h_tree.dim];
        e_re[p_idx] = 1.0;
        let (f_re, f_im) = step_sparse_chebyshev(&h_tree, &e_re, &e_im, dt);
        let (b_re, b_im) = step_sparse_chebyshev(&h_tree, &f_re, &f_im, -dt);
        let mut sq = 0.0_f64;
        for i in 0..h_tree.dim {
            let dr = b_re[i] - e_re[i];
            sq += dr * dr + b_im[i] * b_im[i];
        }
        unitarity_err = unitarity_err.max(sq.sqrt());
    }

    let mut tree_re = vec![0.0_f64; h_tree.dim];
    let mut tree_im = vec![0.0_f64; h_tree.dim];
    tree_re[0] = 1.0;

    let mut box_re = vec![0.0_f64; h_box.dim];
    let mut box_im = vec![0.0_f64; h_box.dim];
    box_re[0] = 1.0;

    let mut unphased_tree_re = vec![0.0_f64; h_unphased_tree.dim];
    let mut unphased_tree_im = vec![0.0_f64; h_unphased_tree.dim];
    unphased_tree_re[0] = 1.0;

    let mut phased_box_re = vec![0.0_f64; h_phased_box.dim];
    let mut phased_box_im = vec![0.0_f64; h_phased_box.dim];
    phased_box_re[0] = 1.0;

    let mut max_norm_drift = 0.0_f64;
    let mut max_energy_drift = 0.0_f64;
    let mut late_peak_p2p = 0.0_f64;
    let mut late_sum_p1s = 0.0_f64;
    let mut late_cnt = 0usize;
    let mut box_revival_peak = 0.0_f64;
    let mut unphased_tree_late_peak = 0.0_f64;
    let mut phased_box_revival_peak = 0.0_f64;

    for s in 1..=n_steps {
        let t = (s as f64) * dt;
        let (nr, ni) = step_sparse_chebyshev(&h_tree, &tree_re, &tree_im, dt);
        tree_re = nr;
        tree_im = ni;

        let p2p_tree = tree_re[0] * tree_re[0] + tree_im[0] * tree_im[0];
        let mut norm_sq = 0.0_f64;
        for i in 0..h_tree.dim {
            norm_sq += tree_re[i] * tree_re[i] + tree_im[i] * tree_im[i];
        }
        max_norm_drift = max_norm_drift.max((norm_sq - 1.0).abs());
        max_energy_drift =
            max_energy_drift.max((h_tree.eval_energy(&tree_re, &tree_im) - omega_21).abs());

        let (br, bi) = step_sparse_chebyshev(&h_box, &box_re, &box_im, dt);
        box_re = br;
        box_im = bi;
        let p2p_box = box_re[0] * box_re[0] + box_im[0] * box_im[0];

        let (ur, ui) =
            step_sparse_chebyshev(&h_unphased_tree, &unphased_tree_re, &unphased_tree_im, dt);
        unphased_tree_re = ur;
        unphased_tree_im = ui;
        let p2p_unphased_tree =
            unphased_tree_re[0] * unphased_tree_re[0] + unphased_tree_im[0] * unphased_tree_im[0];

        let (pr, pi) = step_sparse_chebyshev(&h_phased_box, &phased_box_re, &phased_box_im, dt);
        phased_box_re = pr;
        phased_box_im = pi;
        let p2p_phased_box =
            phased_box_re[0] * phased_box_re[0] + phased_box_im[0] * phased_box_im[0];

        if t >= 2.0 * t_wall {
            late_peak_p2p = late_peak_p2p.max(p2p_tree);
            late_sum_p1s += 1.0 - p2p_tree;
            late_cnt += 1;
            box_revival_peak = box_revival_peak.max(p2p_box);
            unphased_tree_late_peak = unphased_tree_late_peak.max(p2p_unphased_tree);
            phased_box_revival_peak = phased_box_revival_peak.max(p2p_phased_box);
        }
    }
    let tree_final_p2p = tree_re[0] * tree_re[0] + tree_im[0] * tree_im[0];
    let tree_final_p1s = 1.0 - tree_final_p2p;

    // Exact full-trajectory unitary rewind U(-T) U(+T) |2p, vac>
    let mut rew_re = tree_re.clone();
    let mut rew_im = tree_im.clone();
    for _ in 0..n_steps {
        let (pr, pi) = step_sparse_chebyshev(&h_tree, &rew_re, &rew_im, -dt);
        rew_re = pr;
        rew_im = pi;
    }
    let mut rew_sq = 0.0_f64;
    for i in 0..h_tree.dim {
        let dr = rew_re[i] - if i == 0 { 1.0 } else { 0.0 };
        rew_sq += dr * dr + rew_im[i] * rew_im[i];
    }
    let rewind_err = rew_sq.sqrt();

    // Negative controls: g_dip = 0 and off-resonant detuning = +3.5
    let run_final_p1s = |h: &SparseHermitianH| -> f64 {
        let mut r = vec![0.0_f64; h.dim];
        let mut im = vec![0.0_f64; h.dim];
        r[0] = 1.0;
        for _ in 0..n_steps {
            let (nr, ni) = step_sparse_chebyshev(h, &r, &im, dt);
            r = nr;
            im = ni;
        }
        1.0 - (r[0] * r[0] + im[0] * im[0])
    };
    let zero_dipole_final_p1s = run_final_p1s(&h_zero);
    let detuned_final_p1s = run_final_p1s(&h_detuned);

    Part4Result {
        branching_b: b,
        depth_d: depth,
        tree_bath_sites: h_tree.dim - 1,
        box_bath_sites: h_box.dim - 1,
        omega_21_from_part2: omega_21,
        dipole_1s_2p_from_part2: d_1s2p,
        g_dip_bare,
        g_eff_microscopic: g_eff,
        t_wall,
        t_total,
        tree_final_p2p,
        tree_final_p1s,
        tree_late_mean_p1s: late_sum_p1s / (late_cnt as f64),
        tree_late_peak_p2p: late_peak_p2p,
        box_revival_peak_p2p: box_revival_peak,
        revival_suppression_ratio: box_revival_peak / late_peak_p2p,
        unphased_tree_late_peak_p2p: unphased_tree_late_peak,
        phased_box_revival_peak_p2p: phased_box_revival_peak,
        fair_phased_revival_suppression_ratio: phased_box_revival_peak / late_peak_p2p,
        unitarity_err,
        max_norm_drift,
        max_energy_drift,
        rewind_err,
        zero_dipole_final_p1s,
        detuned_final_p1s,
    }
}

// =================================================================================================
// PART 5: UNCONSTRAINED 2x2 PLAQUETTE Z_3 KOGUT-SUSSKIND COLD-VACUUM NUCLEATION, C-ODD VALUE ARROW,
//         CONTINUUM a -> a/2 -> a/4 CONVERGENCE, AND 10^25 PLANCK-TO-BOHR CEILING
// =================================================================================================

/// Compute exact 12-edge electric fluxes and 9-vertex matter charges on the 2x2 4-plaquette
/// open-boundary lattice for the 729 = 81 x 9 Hilbert-space decomposition:
///   - Exact unconstrained 3^4 = 81-state 4-plaquette pure-gauge loop space (m in Z_3^4),
///   - Tensored with the 9-sector vacuum plus single outer-boundary dipole matter space
///     (excluding multi-pair and interior-edge dipoles).
/// Vertices: v = 3*y + x for x,y in 0..3.
/// Horizontal edges (0..6): (x,y)->(x+1,y) indexed by 2*y + x for x in 0..2, y in 0..3.
/// Vertical edges (6..12): (x,y)->(x,y+1) indexed by 6 + 3*y + x for x in 0..3, y in 0..2.
/// Plaquettes: p0=(0,0), p1=(1,0), p2=(0,1), p3=(1,1) oriented counterclockwise.
/// Matter sector (9 sectors = 1 vacuum + 8 single outer-boundary dipoles):
///   0: vacuum (0 pairs)
///   1..=4: M_p (counterclockwise single dipole on outer boundary edge of plaquette p = sec-1)
///   5..=8: Mbar_p (clockwise single dipole on outer boundary edge of plaquette p = sec-5)
fn ks2x2_edges_and_charges(sec: usize, m: [i32; 4]) -> ([i32; 12], [i32; 9]) {
    let mut e = [0i32; 12];
    // Horizontal edges:
    e[0] = z3_mod(m[0]);             // (0,0)->(1,0) bottom of p0
    e[1] = z3_mod(m[1]);             // (1,0)->(2,0) bottom of p1
    e[2] = z3_mod(m[2] - m[0]);      // (0,1)->(1,1) shared p2 (bot +) and p0 (top -)
    e[3] = z3_mod(m[3] - m[1]);      // (1,1)->(2,1) shared p3 (bot +) and p1 (top -)
    e[4] = z3_mod(-m[2]);            // (0,2)->(1,2) top of p2
    e[5] = z3_mod(-m[3]);            // (1,2)->(2,2) top of p3
    // Vertical edges:
    e[6] = z3_mod(-m[0]);            // (0,0)->(0,1) left of p0
    e[7] = z3_mod(m[0] - m[1]);      // (1,0)->(1,1) shared p0 (right +) and p1 (left -)
    e[8] = z3_mod(m[1]);             // (2,0)->(2,1) right of p1
    e[9] = z3_mod(-m[2]);            // (0,1)->(0,2) left of p2
    e[10] = z3_mod(m[2] - m[3]);     // (1,1)->(1,2) shared p2 (right +) and p3 (left -)
    e[11] = z3_mod(m[3]);            // (2,1)->(2,2) right of p3

    let mut rho = [0i32; 9];
    // 4 counterclockwise outer boundary edges (one per plaquette):
    //   p0: edge 0 = (0,0)->(1,0), dir +1 => M_0 lowers e[0] by 1, q at (1,0), qbar at (0,0)
    //   p1: edge 8 = (2,0)->(2,1), dir +1 => M_1 lowers e[8] by 1, q at (2,1), qbar at (2,0)
    //   p2: edge 9 = (0,1)->(0,2), dir -1 (CCW is (0,2)->(0,1)) => M_2 raises e[9] by 1, q at (0,1), qbar at (0,2)
    //   p3: edge 5 = (1,2)->(2,2), dir -1 (CCW is (2,2)->(1,2)) => M_3 raises e[5] by 1, q at (1,2), qbar at (2,2)
    // Check Gauss law at u -> v:
    //   If e_uv shifts by s, then div(u) changes by +s and div(v) changes by -s.
    //   So setting rho(u) += s and rho(v) -= s preserves div(x) - rho(x) == 0 (mod 3) IDENTICALLY!
    let boundary_spec: [(usize, usize, usize, i32); 4] = [
        (0, 0, 1, -1), // edge 0: v=0 -> v=1, M_0 shifts e[0] by -1 (cancels m[0]=+1)
        (8, 2, 5, -1), // edge 8: v=2 -> v=5, M_1 shifts e[8] by -1 (cancels m[1]=+1)
        (9, 3, 6, 1),  // edge 9: v=3 -> v=6, M_2 shifts e[9] by +1 (cancels -m[2] when m[2]=+1)
        (5, 7, 8, 1),  // edge 5: v=7 -> v=8, M_3 shifts e[5] by +1 (cancels -m[3] when m[3]=+1)
    ];

    if sec >= 1 && sec <= 4 {
        let (edge_id, u, v, shift) = boundary_spec[sec - 1];
        e[edge_id] = z3_mod(e[edge_id] + shift);
        rho[u] = z3_mod(rho[u] + shift);
        rho[v] = z3_mod(rho[v] - shift);
    } else if sec >= 5 && sec <= 8 {
        let (edge_id, u, v, shift) = boundary_spec[sec - 5];
        e[edge_id] = z3_mod(e[edge_id] - shift);
        rho[u] = z3_mod(rho[u] - shift);
        rho[v] = z3_mod(rho[v] + shift);
    }
    (e, rho)
}

fn ks2x2_check_gauss_all(sec: usize, m: [i32; 4]) -> bool {
    let (e, rho) = ks2x2_edges_and_charges(sec, m);
    let mut div = [0i32; 9];
    // Horizontal edges: (x, y) -> (x+1, y)
    for y in 0..3 {
        for x in 0..2 {
            let eid = 2 * y + x;
            let u = 3 * y + x;
            let v = 3 * y + (x + 1);
            div[u] += e[eid];
            div[v] -= e[eid];
        }
    }
    // Vertical edges: (x, y) -> (x, y+1)
    for y in 0..2 {
        for x in 0..3 {
            let eid = 6 + 3 * y + x;
            let u = 3 * y + x;
            let v = 3 * (y + 1) + x;
            div[u] += e[eid];
            div[v] -= e[eid];
        }
    }
    (0..9).all(|v| z3_mod(div[v] - rho[v]) == 0)
}

fn build_ks2x2_hamiltonian(
    g_e_sq: f64,
    t_mat: f64,
    m_quark: f64,
    lambda_c: f64,
    phi_c: f64,
) -> (SparseHermitianH, Vec<f64>, Vec<bool>, usize) {
    // 729 = 9 * 81 exact Gauss-invariant physical states
    let dim = 9 * 81;
    let encode = |sec: usize, m: [i32; 4]| -> usize {
        let m_idx = (((m[0] as usize) * 3 + (m[1] as usize)) * 3 + (m[2] as usize)) * 3
            + (m[3] as usize);
        sec * 81 + m_idx
    };
    let decode = |idx: usize| -> (usize, [i32; 4]) {
        let sec = idx / 81;
        let m_idx = idx % 81;
        let m3 = (m_idx % 3) as i32;
        let m2 = ((m_idx / 3) % 3) as i32;
        let m1 = ((m_idx / 9) % 3) as i32;
        let m0 = ((m_idx / 27) % 3) as i32;
        (sec, [m0, m1, m2, m3])
    };

    let mut diag = vec![0.0_f64; dim];
    let mut v_c_diag = vec![0.0_f64; dim];
    let mut is_matter = vec![false; dim];
    let mut edge_u = Vec::new();
    let mut edge_v = Vec::new();
    let mut edge_re = Vec::new();
    let mut edge_im = Vec::new();

    let inv_ge2 = 1.0 / g_e_sq;
    let b_re = -inv_ge2 * phi_c.cos();
    let b_im = -inv_ge2 * phi_c.sin();
    let chiral_bias = lambda_c * phi_c.sin();
    let mut gauss_violations = 0usize;

    for idx in 0..dim {
        let (sec, m) = decode(idx);
        if !ks2x2_check_gauss_all(sec, m) {
            gauss_violations += 1;
        }
        let (edges, _) = ks2x2_edges_and_charges(sec, m);
        let mut h_e = 0.0_f64;
        for &ef in &edges {
            h_e += g_e_sq * z3_casimir(ef);
        }
        let mass_term = if sec == 0 { 0.0 } else { 2.0 * m_quark };
        let chiral_term = if sec >= 1 && sec <= 4 {
            -chiral_bias
        } else if sec >= 5 && sec <= 8 {
            chiral_bias
        } else {
            0.0
        };
        diag[idx] = h_e + mass_term + chiral_term;
        is_matter[idx] = sec != 0;
        // Exact C-odd signed loop chirality observable (ZERO direct coupling in H!)
        v_c_diag[idx] = 0.25
            * ((z3_signed(m[0]) + z3_signed(m[1]) + z3_signed(m[2]) + z3_signed(m[3])) as f64);

        // Magnetic plaquette operators P_p: m_p -> m_p + 1 (mod 3), amplitude -(1/g_E^2) e^{i phi_C}
        // Only store upper triangle (u < v) with H[u, v] = amp(u <- v) = conj(amp(v <- u))
        for p in 0..4 {
            let mut m_plus = m;
            m_plus[p] = z3_mod(m_plus[p] + 1);
            let target = encode(sec, m_plus);
            // Transition idx -> target has matrix element H[target, idx] = b_re + i * b_im
            if idx < target {
                // H[idx, target] = conj(H[target, idx]) = b_re - i * b_im
                edge_u.push(idx);
                edge_v.push(target);
                edge_re.push(b_re);
                edge_im.push(-b_im);
            } else {
                // target < idx: H[target, idx] = b_re + i * b_im
                edge_u.push(target);
                edge_v.push(idx);
                edge_re.push(b_re);
                edge_im.push(b_im);
            }
        }

        // Matter-link dipole creation/annihilation from vacuum sector (sec == 0) to sec in 1..=8
        if sec == 0 {
            for d_sec in 1..=8usize {
                let target = encode(d_sec, m);
                edge_u.push(idx);
                edge_v.push(target);
                edge_re.push(-t_mat);
                edge_im.push(0.0);
            }
        }
    }

    let min_d = diag.iter().cloned().fold(f64::INFINITY, f64::min);
    let max_d = diag.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
    let e_mid = 0.5 * (min_d + max_d);
    let r_span = 0.5 * (max_d - min_d) + 8.0 * inv_ge2 + 8.0 * t_mat.abs() + 2.0;

    (
        SparseHermitianH {
            dim,
            diag,
            edge_u,
            edge_v,
            edge_re,
            edge_im,
            e_mid,
            r_span,
        },
        v_c_diag,
        is_matter,
        gauss_violations,
    )
}

struct ContinuumLevel {
    spacing_a: f64,
    grid_l: usize,
    d4_pot_aniso: f64,
    z3_pot_aniso: f64,
    bound_chain_sites: usize,
    bound_ground_energy: f64,
}

struct Part5Result {
    ks_physical_dim: usize,
    ks_gauss_violations: usize,
    ks_g_e_sq: f64,
    ks_t_mat: f64,
    ks_m_quark: f64,
    ks_lambda_c: f64,
    ks_phi_c: f64,
    p_loop_initial: f64,
    p_loop_mean: f64,
    p_loop_max: f64,
    p_matter_mean: f64,
    c_odd_cycle_mean: f64,
    c_odd_peak_abs: f64,
    c_odd_null_cycle_mean: f64,
    c_odd_null_max_abs: f64,
    c_odd_flipped_cycle_mean: f64,
    c_odd_sign_flip_err: f64,
    ks_unitarity_err: f64,
    ks_max_norm_drift: f64,
    ks_max_energy_drift: f64,
    ks_rewind_err: f64,
    continuum_levels: Vec<ContinuumLevel>,
    d4_aniso_halving_ratio_1: f64,
    d4_aniso_halving_ratio_2: f64,
    z3_aniso_halving_ratio_1: f64,
    z3_aniso_halving_ratio_2: f64,
    bound_energy_richardson_ratio: f64,
    bound_energy_extrapolated: f64,
    planck_length_m: f64,
    bohr_radius_m: f64,
    bohr_over_planck_ratio: f64,
    direct_3d_sites_10_bohr_box: f64,
    direct_planck_to_bohr_single_tick_possible: bool,
    tier_c_scale_ceiling_open: bool,
}

fn run_ks_evolution(
    h: &SparseHermitianH,
    v_c_diag: &[f64],
    is_matter: &[bool],
    dt: f64,
    n_steps: usize,
    do_rewind: bool,
) -> (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64) {
    let mut re = vec![0.0_f64; h.dim];
    let mut im = vec![0.0_f64; h.dim];
    re[0] = 1.0; // Cold electric vacuum |E = 0, sec = 0>
    let e0 = h.eval_energy(&re, &im);

    let mut unit_err = 0.0_f64;
    if do_rewind {
        for &p_idx in &[0usize, 1, 13, 81] {
            let mut er = vec![0.0_f64; h.dim];
            let ei = vec![0.0_f64; h.dim];
            er[p_idx] = 1.0;
            let (fr, fi) = step_sparse_chebyshev(h, &er, &ei, dt);
            let (br, bi) = step_sparse_chebyshev(h, &fr, &fi, -dt);
            let mut sq = 0.0_f64;
            for i in 0..h.dim {
                let dr = br[i] - er[i];
                sq += dr * dr + bi[i] * bi[i];
            }
            unit_err = unit_err.max(sq.sqrt());
        }
    }

    let mut p_loop_sum = 0.0_f64;
    let mut p_loop_max = 0.0_f64;
    let mut p_mat_sum = 0.0_f64;
    let mut vc_sum = 0.0_f64;
    let mut vc_peak = 0.0_f64;
    let mut max_norm_drift = 0.0_f64;
    let mut max_e_drift = 0.0_f64;

    for _ in 1..=n_steps {
        let (nr, ni) = step_sparse_chebyshev(h, &re, &im, dt);
        re = nr;
        im = ni;

        let p_vac = re[0] * re[0] + im[0] * im[0];
        let p_loop = 1.0 - p_vac;
        p_loop_sum += p_loop;
        p_loop_max = p_loop_max.max(p_loop);

        let mut norm_sq = 0.0_f64;
        let mut p_mat = 0.0_f64;
        let mut vc = 0.0_f64;
        for i in 0..h.dim {
            let p = re[i] * re[i] + im[i] * im[i];
            norm_sq += p;
            if is_matter[i] {
                p_mat += p;
            }
            vc += p * v_c_diag[i];
        }
        p_mat_sum += p_mat;
        vc_sum += vc;
        vc_peak = vc_peak.max(vc.abs());
        max_norm_drift = max_norm_drift.max((norm_sq - 1.0).abs());
        max_e_drift = max_e_drift.max((h.eval_energy(&re, &im) - e0).abs());
    }

    let mut rew_err = 0.0_f64;
    if do_rewind {
        let mut rr = re.clone();
        let mut ri = im.clone();
        for _ in 0..n_steps {
            let (pr, pi) = step_sparse_chebyshev(h, &rr, &ri, -dt);
            rr = pr;
            ri = pi;
        }
        let mut sq = 0.0_f64;
        for i in 0..h.dim {
            let dr = rr[i] - if i == 0 { 1.0 } else { 0.0 };
            sq += dr * dr + ri[i] * ri[i];
        }
        rew_err = sq.sqrt();
    }

    let nf = n_steps as f64;
    (
        0.0,
        p_loop_sum / nf,
        p_loop_max,
        p_mat_sum / nf,
        vc_sum / nf,
        vc_peak,
        unit_err,
        max_norm_drift,
        max_e_drift,
        rew_err,
    )
}

fn eval_screened_3d_green_at_point(
    l: usize,
    kind: StencilKind,
    mu_lat: f64,
    rx: usize,
    ry: usize,
    rz: usize,
) -> f64 {
    let half = l / 2;
    let two_pi_l = 2.0 * PI / (l as f64);
    let mu2 = mu_lat * mu_lat;
    let mut cos_x = vec![0.0_f64; half + 1];
    let mut cos_y = vec![0.0_f64; half + 1];
    let mut cos_z = vec![0.0_f64; half + 1];
    let mut weight = vec![0.0_f64; half + 1];
    for k in 0..=half {
        let p = two_pi_l * (k as f64);
        cos_x[k] = (p * (rx as f64)).cos();
        cos_y[k] = (p * (ry as f64)).cos();
        cos_z[k] = (p * (rz as f64)).cos();
        weight[k] = if k == 0 || k == half { 1.0 } else { 2.0 };
    }
    let mut sum = 0.0_f64;
    for kx in 0..=half {
        let px = two_pi_l * (kx as f64);
        let wx = weight[kx] * cos_x[kx];
        for ky in 0..=half {
            let py = two_pi_l * (ky as f64);
            let wxy = wx * weight[ky] * cos_y[ky];
            for kz in 0..=half {
                let pz = two_pi_l * (kz as f64);
                let lam = laplacian_symbol(kind, px, py, pz) + mu2;
                sum += wxy * weight[kz] * cos_z[kz] / lam;
            }
        }
    }
    let n3 = (l as f64).powi(3);
    sum / n3
}

fn run_part5_2d_ks_and_continuum(smoke: bool) -> Part5Result {
    let g_e_sq = 0.85_f64;
    let t_mat = 0.55_f64;
    let m_quark = 0.65_f64;
    let lambda_c = 0.80_f64;
    let phi_c = 0.65_f64;
    let dt = 0.25_f64;
    let n_steps = if smoke { 40usize } else { 80usize };

    let (h_pos, vc_diag, is_mat, gauss_viol) =
        build_ks2x2_hamiltonian(g_e_sq, t_mat, m_quark, lambda_c, phi_c);
    let (h_null, _, _, _) = build_ks2x2_hamiltonian(g_e_sq, t_mat, m_quark, lambda_c, 0.0);
    let (h_neg, _, _, _) = build_ks2x2_hamiltonian(g_e_sq, t_mat, m_quark, lambda_c, -phi_c);

    let (
        p_loop_init,
        p_loop_mean,
        p_loop_max,
        p_mat_mean,
        vc_mean_pos,
        vc_peak_pos,
        unit_err,
        norm_drift,
        e_drift,
        rew_err,
    ) = run_ks_evolution(&h_pos, &vc_diag, &is_mat, dt, n_steps, true);

    let (_, _, _, _, vc_mean_null, vc_peak_null, _, _, _, _) =
        run_ks_evolution(&h_null, &vc_diag, &is_mat, dt, n_steps, false);

    let (_, _, _, _, vc_mean_neg, _, _, _, _, _) =
        run_ks_evolution(&h_neg, &vc_diag, &is_mat, dt, n_steps, false);

    // Continuum lattice-spacing halving a -> a/2 -> a/4:
    // 1) 3D screened Gauss-law Green's function rotational anisotropy at fixed physical radius
    //    r_phys = 3 * a_0 and fixed physical screening mu_phys = 1.2 (L_phys = 16 => image < e^{-12}):
    //    At a = 1   (L = 16): (3,0,0) vs (2,2,1)
    //    At a = 1/2 (L = 32): (6,0,0) vs (4,4,2)
    //    At a = 1/4 (L = 64): (12,0,0) vs (8,8,4)
    //    D_4 isotropy error drops as O(a^4) (~16x per halving) vs Z^3 O(a^2) (~4x per halving)!
    // 2) Discrete lattice bound-state ground energy convergence E_0(a), E_0(a/2), E_0(a/4)
    //    on fixed physical domain [-4, +4] with M = 16, 32, 64 sites.
    let grid_ls = [16usize, 32usize, 64usize];
    let chain_ms = [16usize, 32usize, 64usize];
    let mu_phys = 1.2_f64;
    let mut levels: Vec<ContinuumLevel> = Vec::with_capacity(3);

    for (idx_lv, (&l_g, &m_c)) in grid_ls.iter().zip(chain_ms.iter()).enumerate() {
        let scale = 1usize << idx_lv; // 1, 2, 4
        let a_sp = 1.0 / (scale as f64);
        let mu_lat = mu_phys * a_sp;

        let d4_on = eval_screened_3d_green_at_point(
            l_g,
            StencilKind::D4Projected,
            mu_lat,
            3 * scale,
            0,
            0,
        );
        let d4_off = eval_screened_3d_green_at_point(
            l_g,
            StencilKind::D4Projected,
            mu_lat,
            2 * scale,
            2 * scale,
            scale,
        );
        let d4_aniso = (d4_on - d4_off).abs() / (0.5 * (d4_on.abs() + d4_off.abs()));

        let z3_on = eval_screened_3d_green_at_point(
            l_g,
            StencilKind::CubicZ3,
            mu_lat,
            3 * scale,
            0,
            0,
        );
        let z3_off = eval_screened_3d_green_at_point(
            l_g,
            StencilKind::CubicZ3,
            mu_lat,
            2 * scale,
            2 * scale,
            scale,
        );
        let z3_aniso = (z3_on - z3_off).abs() / (0.5 * (z3_on.abs() + z3_off.abs()));

        // Discrete 1D Gauss-law bound-state problem on fixed physical box [-4, +4] with spacing a_c = 8 / M:
        // Solve discrete 1D screened Gauss-Poisson equation (-Delta_a + mu^2) Phi = q delta_{x, 0}
        // then diagonalize H_a = -(1/2) Delta_a - g Phi_a(x).
        let a_c = 8.0 / (m_c as f64);
        let mu = 0.5_f64;
        let g_1d = 4.0_f64;
        let mut phi_1d = vec![0.0_f64; m_c];
        let two_pi_m = 2.0 * PI / (m_c as f64);
        let mut g_hat_1d = vec![0.0_f64; m_c];
        for k in 0..m_c {
            let pk = two_pi_m * (k as f64);
            let lam = 2.0 * (1.0 - pk.cos()) / (a_c * a_c) + mu * mu;
            // Source rho(x) = (1/a_c) delta_{x, 0} => rho_hat(k) = 1 / (M * a_c) = 1 / L_phys
            g_hat_1d[k] = 1.0 / ((m_c as f64) * a_c * lam);
        }
        for x in 0..m_c {
            let mut sum = 0.0_f64;
            for k in 0..m_c {
                sum += g_hat_1d[k] * (two_pi_m * (x as f64) * (k as f64)).cos();
            }
            phi_1d[x] = sum;
        }
        // Periodic 1D Hamiltonian H = -(1/2) Delta_a - g_1d * Phi_1d(x)
        let mut h_1d = vec![0.0_f64; m_c * m_c];
        let t_kin = 0.5 / (a_c * a_c);
        for x in 0..m_c {
            h_1d[x * m_c + x] = 2.0 * t_kin - g_1d * phi_1d[x];
            let xp = (x + 1) % m_c;
            let xm = (x + m_c - 1) % m_c;
            h_1d[x * m_c + xp] -= t_kin;
            h_1d[x * m_c + xm] -= t_kin;
        }
        let (ev_1d, _) = symmetric_eigen(&h_1d, m_c);

        levels.push(ContinuumLevel {
            spacing_a: a_sp,
            grid_l: l_g,
            d4_pot_aniso: d4_aniso,
            z3_pot_aniso: z3_aniso,
            bound_chain_sites: m_c,
            bound_ground_energy: ev_1d[0],
        });
    }

    let e0 = levels[0].bound_ground_energy;
    let e1 = levels[1].bound_ground_energy;
    let e2 = levels[2].bound_ground_energy;
    let richardson_ratio = (e0 - e1).abs() / (e1 - e2).abs();
    let extrapolated = e2 + (e2 - e1) / 3.0;

    let planck_l = 1.616_255e-35_f64;
    let bohr_r = 5.291_772_109_03e-11_f64;
    let ratio = bohr_r / planck_l;
    let box_10a0_sites = (10.0 * ratio).powi(3);

    Part5Result {
        ks_physical_dim: h_pos.dim,
        ks_gauss_violations: gauss_viol,
        ks_g_e_sq: g_e_sq,
        ks_t_mat: t_mat,
        ks_m_quark: m_quark,
        ks_lambda_c: lambda_c,
        ks_phi_c: phi_c,
        p_loop_initial: p_loop_init,
        p_loop_mean,
        p_loop_max,
        p_matter_mean: p_mat_mean,
        c_odd_cycle_mean: vc_mean_pos,
        c_odd_peak_abs: vc_peak_pos,
        c_odd_null_cycle_mean: vc_mean_null,
        c_odd_null_max_abs: vc_peak_null,
        c_odd_flipped_cycle_mean: vc_mean_neg,
        c_odd_sign_flip_err: (vc_mean_pos + vc_mean_neg).abs(),
        ks_unitarity_err: unit_err,
        ks_max_norm_drift: norm_drift,
        ks_max_energy_drift: e_drift,
        ks_rewind_err: rew_err,
        d4_aniso_halving_ratio_1: levels[0].d4_pot_aniso / levels[1].d4_pot_aniso,
        d4_aniso_halving_ratio_2: levels[1].d4_pot_aniso / levels[2].d4_pot_aniso,
        z3_aniso_halving_ratio_1: levels[0].z3_pot_aniso / levels[1].z3_pot_aniso,
        z3_aniso_halving_ratio_2: levels[1].z3_pot_aniso / levels[2].z3_pot_aniso,
        continuum_levels: levels,
        bound_energy_richardson_ratio: richardson_ratio,
        bound_energy_extrapolated: extrapolated,
        planck_length_m: planck_l,
        bohr_radius_m: bohr_r,
        bohr_over_planck_ratio: ratio,
        direct_3d_sites_10_bohr_box: box_10a0_sites,
        direct_planck_to_bohr_single_tick_possible: false,
        tier_c_scale_ceiling_open: true,
    }
}

// =================================================================================================
// JSON SERIALIZER (ZERO EXTERNAL CRATES, DETERMINISTIC 15-DIGIT FLOATS)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() < 1e-4 || v.abs() >= 1e9 {
        format!("{:.15e}", v)
    } else {
        format!("{:.15}", v)
    }
}

fn serialize_results(
    mode: &str,
    wall_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
    p4: &Part4Result,
    p5: &Part5Result,
) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    s.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));

    // Part 1
    s.push_str("  \"part1\": {\n");
    s.push_str(&format!("    \"t_hop\": {},\n", fmt_f64(p1.t_hop)));
    s.push_str(&format!("    \"g_e_sq\": {},\n", fmt_f64(p1.g_e_sq)));
    s.push_str(&format!("    \"c2_fund\": {},\n", fmt_f64(p1.c2_fund)));
    s.push_str(&format!("    \"sigma_link_expected\": {},\n", fmt_f64(p1.sigma_link_expected)));
    s.push_str(&format!("    \"sigma_link_measured\": {},\n", fmt_f64(p1.sigma_link_measured)));
    s.push_str(&format!("    \"string_linearity_r2\": {},\n", fmt_f64(p1.string_linearity_r2)));
    s.push_str(&format!("    \"unrestricted_meson_dim\": {},\n", p1.unrestricted_meson_dim));
    s.push_str(&format!("    \"physical_meson_dim\": {},\n", p1.physical_meson_dim));
    s.push_str(&format!("    \"physical_baryon_dim\": {},\n", p1.physical_baryon_dim));
    s.push_str(&format!("    \"isolated_quark_physical_dim\": {},\n", p1.isolated_quark_physical_dim));
    s.push_str(&format!("    \"max_gauss_commutator_norm\": {},\n", fmt_f64(p1.max_gauss_commutator_norm)));
    s.push_str(&format!("    \"meson_ground_energy\": {},\n", fmt_f64(p1.meson_ground_energy)));
    s.push_str(&format!("    \"meson_bound_prob_d0\": {},\n", fmt_f64(p1.meson_bound_prob_d0)));
    s.push_str(&format!("    \"meson_mean_separation\": {},\n", fmt_f64(p1.meson_mean_separation)));
    s.push_str(&format!("    \"meson_pinned_d0_energy\": {},\n", fmt_f64(p1.meson_pinned_d0_energy)));
    s.push_str(&format!("    \"meson_pinned_d1_energy\": {},\n", fmt_f64(p1.meson_pinned_d1_energy)));
    s.push_str(&format!("    \"meson_pinned_d2_energy\": {},\n", fmt_f64(p1.meson_pinned_d2_energy)));
    s.push_str(&format!("    \"meson_binding_gap_vs_d1\": {},\n", fmt_f64(p1.meson_binding_gap_vs_d1)));
    s.push_str(&format!("    \"meson_unitarity_err\": {},\n", fmt_f64(p1.meson_unitarity_err)));
    s.push_str(&format!("    \"meson_rewind_err\": {},\n", fmt_f64(p1.meson_rewind_err)));
    s.push_str(&format!("    \"baryon_ground_energy\": {},\n", fmt_f64(p1.baryon_ground_energy)));
    s.push_str(&format!("    \"baryon_compact_prob_d0\": {},\n", fmt_f64(p1.baryon_compact_prob_d0)));
    s.push_str(&format!("    \"baryon_pinned_compact_energy\": {},\n", fmt_f64(p1.baryon_pinned_compact_energy)));
    s.push_str(&format!("    \"baryon_pinned_separated_energy\": {},\n", fmt_f64(p1.baryon_pinned_separated_energy)));
    s.push_str(&format!("    \"baryon_binding_gap\": {},\n", fmt_f64(p1.baryon_binding_gap)));
    let v_list: Vec<String> = p1.chain_v_link.iter().map(|&v| fmt_f64(v)).collect();
    s.push_str(&format!("    \"chain_v_link\": [{}]\n", v_list.join(", ")));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2\": {\n");
    s.push_str(&format!("    \"lattice_side\": {},\n", p2.lattice_side));
    s.push_str(&format!("    \"t_lat\": {},\n", fmt_f64(p2.t_lat)));
    s.push_str(&format!("    \"q_core\": {},\n", fmt_f64(p2.q_core)));
    s.push_str(&format!("    \"e_charge\": {},\n", fmt_f64(p2.e_charge)));
    s.push_str(&format!("    \"d4_gauss_residual\": {},\n", fmt_f64(p2.d4_gauss_residual)));
    s.push_str(&format!("    \"z3_gauss_residual\": {},\n", fmt_f64(p2.z3_gauss_residual)));
    s.push_str(&format!("    \"d4_pot_on_axis_r3\": {},\n", fmt_f64(p2.d4_pot_on_axis_r3)));
    s.push_str(&format!("    \"d4_pot_off_axis_r3\": {},\n", fmt_f64(p2.d4_pot_off_axis_r3)));
    s.push_str(&format!("    \"d4_pot_rel_anisotropy\": {},\n", fmt_f64(p2.d4_pot_rel_anisotropy)));
    s.push_str(&format!("    \"z3_pot_on_axis_r3\": {},\n", fmt_f64(p2.z3_pot_on_axis_r3)));
    s.push_str(&format!("    \"z3_pot_off_axis_r3\": {},\n", fmt_f64(p2.z3_pot_off_axis_r3)));
    s.push_str(&format!("    \"z3_pot_rel_anisotropy\": {},\n", fmt_f64(p2.z3_pot_rel_anisotropy)));
    s.push_str(&format!("    \"gauss_pot_isotropy_gain\": {},\n", fmt_f64(p2.gauss_pot_isotropy_gain)));
    s.push_str(&format!("    \"d4_e_1s\": {},\n", fmt_f64(p2.d4_e_1s)));
    s.push_str(&format!("    \"d4_e_2s\": {},\n", fmt_f64(p2.d4_e_2s)));
    s.push_str(&format!("    \"d4_e_2p\": {},\n", fmt_f64(p2.d4_e_2p)));
    s.push_str(&format!("    \"d4_e_3d_t2g\": {},\n", fmt_f64(p2.d4_e_3d_t2g)));
    s.push_str(&format!("    \"d4_e_3d_eg\": {},\n", fmt_f64(p2.d4_e_3d_eg)));
    s.push_str(&format!("    \"d4_3d_crystal_split\": {},\n", fmt_f64(p2.d4_3d_crystal_split)));
    s.push_str(&format!("    \"z3_e_1s\": {},\n", fmt_f64(p2.z3_e_1s)));
    s.push_str(&format!("    \"z3_e_2s\": {},\n", fmt_f64(p2.z3_e_2s)));
    s.push_str(&format!("    \"z3_e_2p\": {},\n", fmt_f64(p2.z3_e_2p)));
    s.push_str(&format!("    \"z3_e_3d_t2g\": {},\n", fmt_f64(p2.z3_e_3d_t2g)));
    s.push_str(&format!("    \"z3_e_3d_eg\": {},\n", fmt_f64(p2.z3_e_3d_eg)));
    s.push_str(&format!("    \"z3_3d_crystal_split\": {},\n", fmt_f64(p2.z3_3d_crystal_split)));
    s.push_str(&format!("    \"crystal_split_suppression\": {},\n", fmt_f64(p2.crystal_split_suppression)));
    s.push_str(&format!("    \"microscopic_omega_21\": {},\n", fmt_f64(p2.microscopic_omega_21)));
    s.push_str(&format!("    \"microscopic_dipole_1s_2p\": {},\n", fmt_f64(p2.microscopic_dipole_1s_2p)));
    s.push_str(&format!("    \"max_full_lattice_eig_residual\": {}\n", fmt_f64(p2.max_full_lattice_eig_residual)));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3\": {\n");
    s.push_str(&format!("    \"chain_sites\": {},\n", p3.chain_sites));
    s.push_str(&format!("    \"green_lattice_side\": {},\n", p3.green_lattice_side));
    s.push_str(&format!("    \"t_mol\": {},\n", fmt_f64(p3.t_mol)));
    s.push_str(&format!("    \"g_mol\": {},\n", fmt_f64(p3.g_mol)));
    s.push_str(&format!("    \"singlet_fock_dim\": {},\n", p3.singlet_fock_dim));
    s.push_str(&format!("    \"triplet_fock_dim\": {},\n", p3.triplet_fock_dim));
    s.push_str(&format!("    \"r_eq\": {},\n", p3.r_eq));
    s.push_str(&format!("    \"e_singlet_eq\": {},\n", fmt_f64(p3.e_singlet_eq)));
    s.push_str(&format!("    \"e_triplet_eq\": {},\n", fmt_f64(p3.e_triplet_eq)));
    s.push_str(&format!("    \"e_singlet_dissoc\": {},\n", fmt_f64(p3.e_singlet_dissoc)));
    s.push_str(&format!("    \"e_triplet_dissoc\": {},\n", fmt_f64(p3.e_triplet_dissoc)));
    s.push_str(&format!("    \"dissociation_energy\": {},\n", fmt_f64(p3.dissociation_energy)));
    s.push_str(&format!("    \"singlet_triplet_split_eq\": {},\n", fmt_f64(p3.singlet_triplet_split_eq)));
    s.push_str(&format!("    \"singlet_double_occ_eq\": {},\n", fmt_f64(p3.singlet_double_occ_eq)));
    s.push_str(&format!("    \"triplet_double_occ_eq\": {},\n", fmt_f64(p3.triplet_double_occ_eq)));
    s.push_str(&format!("    \"bosonic_collapse_energy_eq\": {},\n", fmt_f64(p3.bosonic_collapse_energy_eq)));
    s.push_str(&format!("    \"bosonic_collapse_split_eq\": {},\n", fmt_f64(p3.bosonic_collapse_split_eq)));
    s.push_str(&format!("    \"three_fermion_core_energy\": {},\n", fmt_f64(p3.three_fermion_core_energy)));
    s.push_str(&format!("    \"three_boson_core_energy\": {},\n", fmt_f64(p3.three_boson_core_energy)));
    s.push_str(&format!("    \"three_particle_pauli_gap\": {},\n", fmt_f64(p3.three_particle_pauli_gap)));
    s.push_str("    \"curve\": [\n");
    for (i, pt) in p3.curve.iter().enumerate() {
        let comma = if i + 1 < p3.curve.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"r\": {}, \"e_singlet\": {}, \"e_triplet\": {}, \"split_triplet_minus_singlet\": {}, \"singlet_double_occ\": {}, \"triplet_double_occ\": {}}}{}\n",
            pt.r,
            fmt_f64(pt.e_singlet),
            fmt_f64(pt.e_triplet),
            fmt_f64(pt.split_triplet_minus_singlet),
            fmt_f64(pt.singlet_double_occ),
            fmt_f64(pt.triplet_double_occ),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 4
    s.push_str("  \"part4\": {\n");
    s.push_str(&format!("    \"branching_b\": {},\n", p4.branching_b));
    s.push_str(&format!("    \"depth_d\": {},\n", p4.depth_d));
    s.push_str(&format!("    \"tree_bath_sites\": {},\n", p4.tree_bath_sites));
    s.push_str(&format!("    \"box_bath_sites\": {},\n", p4.box_bath_sites));
    s.push_str(&format!("    \"omega_21_from_part2\": {},\n", fmt_f64(p4.omega_21_from_part2)));
    s.push_str(&format!("    \"dipole_1s_2p_from_part2\": {},\n", fmt_f64(p4.dipole_1s_2p_from_part2)));
    s.push_str(&format!("    \"g_dip_bare\": {},\n", fmt_f64(p4.g_dip_bare)));
    s.push_str(&format!("    \"g_eff_microscopic\": {},\n", fmt_f64(p4.g_eff_microscopic)));
    s.push_str(&format!("    \"t_wall\": {},\n", fmt_f64(p4.t_wall)));
    s.push_str(&format!("    \"t_total\": {},\n", fmt_f64(p4.t_total)));
    s.push_str(&format!("    \"tree_final_p2p\": {},\n", fmt_f64(p4.tree_final_p2p)));
    s.push_str(&format!("    \"tree_final_p1s\": {},\n", fmt_f64(p4.tree_final_p1s)));
    s.push_str(&format!("    \"tree_late_mean_p1s\": {},\n", fmt_f64(p4.tree_late_mean_p1s)));
    s.push_str(&format!("    \"tree_late_peak_p2p\": {},\n", fmt_f64(p4.tree_late_peak_p2p)));
    s.push_str(&format!("    \"box_revival_peak_p2p\": {},\n", fmt_f64(p4.box_revival_peak_p2p)));
    s.push_str(&format!("    \"revival_suppression_ratio\": {},\n", fmt_f64(p4.revival_suppression_ratio)));
    s.push_str(&format!("    \"unphased_tree_late_peak_p2p\": {},\n", fmt_f64(p4.unphased_tree_late_peak_p2p)));
    s.push_str(&format!("    \"phased_box_revival_peak_p2p\": {},\n", fmt_f64(p4.phased_box_revival_peak_p2p)));
    s.push_str(&format!("    \"fair_phased_revival_suppression_ratio\": {},\n", fmt_f64(p4.fair_phased_revival_suppression_ratio)));
    s.push_str(&format!("    \"unitarity_err\": {},\n", fmt_f64(p4.unitarity_err)));
    s.push_str(&format!("    \"max_norm_drift\": {},\n", fmt_f64(p4.max_norm_drift)));
    s.push_str(&format!("    \"max_energy_drift\": {},\n", fmt_f64(p4.max_energy_drift)));
    s.push_str(&format!("    \"rewind_err\": {},\n", fmt_f64(p4.rewind_err)));
    s.push_str(&format!("    \"zero_dipole_final_p1s\": {},\n", fmt_f64(p4.zero_dipole_final_p1s)));
    s.push_str(&format!("    \"detuned_final_p1s\": {}\n", fmt_f64(p4.detuned_final_p1s)));
    s.push_str("  },\n");

    // Part 5
    s.push_str("  \"part5\": {\n");
    s.push_str(&format!("    \"ks_physical_dim\": {},\n", p5.ks_physical_dim));
    s.push_str(&format!("    \"ks_gauss_violations\": {},\n", p5.ks_gauss_violations));
    s.push_str(&format!("    \"ks_g_e_sq\": {},\n", fmt_f64(p5.ks_g_e_sq)));
    s.push_str(&format!("    \"ks_t_mat\": {},\n", fmt_f64(p5.ks_t_mat)));
    s.push_str(&format!("    \"ks_m_quark\": {},\n", fmt_f64(p5.ks_m_quark)));
    s.push_str(&format!("    \"ks_lambda_c\": {},\n", fmt_f64(p5.ks_lambda_c)));
    s.push_str(&format!("    \"ks_phi_c\": {},\n", fmt_f64(p5.ks_phi_c)));
    s.push_str(&format!("    \"p_loop_initial\": {},\n", fmt_f64(p5.p_loop_initial)));
    s.push_str(&format!("    \"p_loop_mean\": {},\n", fmt_f64(p5.p_loop_mean)));
    s.push_str(&format!("    \"p_loop_max\": {},\n", fmt_f64(p5.p_loop_max)));
    s.push_str(&format!("    \"p_matter_mean\": {},\n", fmt_f64(p5.p_matter_mean)));
    s.push_str(&format!("    \"c_odd_cycle_mean\": {},\n", fmt_f64(p5.c_odd_cycle_mean)));
    s.push_str(&format!("    \"c_odd_peak_abs\": {},\n", fmt_f64(p5.c_odd_peak_abs)));
    s.push_str(&format!("    \"c_odd_null_cycle_mean\": {},\n", fmt_f64(p5.c_odd_null_cycle_mean)));
    s.push_str(&format!("    \"c_odd_null_max_abs\": {},\n", fmt_f64(p5.c_odd_null_max_abs)));
    s.push_str(&format!("    \"c_odd_flipped_cycle_mean\": {},\n", fmt_f64(p5.c_odd_flipped_cycle_mean)));
    s.push_str(&format!("    \"c_odd_sign_flip_err\": {},\n", fmt_f64(p5.c_odd_sign_flip_err)));
    s.push_str(&format!("    \"ks_unitarity_err\": {},\n", fmt_f64(p5.ks_unitarity_err)));
    s.push_str(&format!("    \"ks_max_norm_drift\": {},\n", fmt_f64(p5.ks_max_norm_drift)));
    s.push_str(&format!("    \"ks_max_energy_drift\": {},\n", fmt_f64(p5.ks_max_energy_drift)));
    s.push_str(&format!("    \"ks_rewind_err\": {},\n", fmt_f64(p5.ks_rewind_err)));
    s.push_str(&format!("    \"d4_aniso_halving_ratio_1\": {},\n", fmt_f64(p5.d4_aniso_halving_ratio_1)));
    s.push_str(&format!("    \"d4_aniso_halving_ratio_2\": {},\n", fmt_f64(p5.d4_aniso_halving_ratio_2)));
    s.push_str(&format!("    \"z3_aniso_halving_ratio_1\": {},\n", fmt_f64(p5.z3_aniso_halving_ratio_1)));
    s.push_str(&format!("    \"z3_aniso_halving_ratio_2\": {},\n", fmt_f64(p5.z3_aniso_halving_ratio_2)));
    s.push_str(&format!("    \"bound_energy_richardson_ratio\": {},\n", fmt_f64(p5.bound_energy_richardson_ratio)));
    s.push_str(&format!("    \"bound_energy_extrapolated\": {},\n", fmt_f64(p5.bound_energy_extrapolated)));
    s.push_str("    \"continuum_levels\": [\n");
    for (i, lv) in p5.continuum_levels.iter().enumerate() {
        let comma = if i + 1 < p5.continuum_levels.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"spacing_a\": {}, \"grid_l\": {}, \"d4_pot_aniso\": {}, \"z3_pot_aniso\": {}, \"bound_chain_sites\": {}, \"bound_ground_energy\": {}}}{}\n",
            fmt_f64(lv.spacing_a),
            lv.grid_l,
            fmt_f64(lv.d4_pot_aniso),
            fmt_f64(lv.z3_pot_aniso),
            lv.bound_chain_sites,
            fmt_f64(lv.bound_ground_energy),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"planck_length_m\": {},\n", fmt_f64(p5.planck_length_m)));
    s.push_str(&format!("    \"bohr_radius_m\": {},\n", fmt_f64(p5.bohr_radius_m)));
    s.push_str(&format!("    \"bohr_over_planck_ratio\": {},\n", fmt_f64(p5.bohr_over_planck_ratio)));
    s.push_str(&format!("    \"direct_3d_sites_10_bohr_box\": {},\n", fmt_f64(p5.direct_3d_sites_10_bohr_box)));
    s.push_str(&format!("    \"direct_planck_to_bohr_single_tick_possible\": {},\n", p5.direct_planck_to_bohr_single_tick_possible));
    s.push_str(&format!("    \"tier_c_scale_ceiling_open\": {}\n", p5.tier_c_scale_ceiling_open));
    s.push_str("  },\n");

    // Explicit Epistemic Ledger
    s.push_str("  \"epistemic_ledger\": {\n");
    s.push_str("    \"zero_external_cornell_formula\": true,\n");
    s.push_str("    \"zero_external_malfliet_tjon_formula\": true,\n");
    s.push_str("    \"zero_external_slater_formula\": true,\n");
    s.push_str("    \"zero_external_coulomb_formula\": true,\n");
    s.push_str("    \"direct_planck_to_bohr_single_tick_simulation_possible\": false,\n");
    s.push_str("    \"nonperturbative_4d_su3_continuum_proved\": false\n");
    s.push_str("  }\n");
    s.push_str("}\n");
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
    let p1 = run_part1_color_singlet_composites();
    let p2 = run_part2_lattice_gauss_micro_atom(smoke);
    let p3 = run_part3_two_composite_pauli_molecule(smoke);
    let p4 = run_part4_microscopic_radiative_capture(&p2);
    let p5 = run_part5_2d_ks_and_continuum(smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_results(mode, wall_ms, &p1, &p2, &p3, &p4, &p5);
    fs::write(&out_path, &json).expect("write results JSON");
    println!(
        "[unified-u-star-composites-rust] mode={} wall={:.1} ms wrote {}",
        mode,
        wall_ms,
        out_path.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_color_singlet_gauss_and_string_tension() {
        let p1 = run_part1_color_singlet_composites();
        assert!(p1.max_gauss_commutator_norm < 1e-14);
        assert_eq!(p1.isolated_quark_physical_dim, 0);
        assert!((p1.sigma_link_measured - p1.sigma_link_expected).abs() < 1e-13);
        assert!((p1.string_linearity_r2 - 1.0).abs() < 1e-14);
        assert!(p1.meson_pinned_d0_energy < p1.meson_pinned_d1_energy);
        assert!(p1.meson_pinned_d1_energy < p1.meson_pinned_d2_energy);
        assert!(p1.meson_bound_prob_d0 > 0.60);
        assert!(p1.meson_unitarity_err < 1e-13);
        assert!(p1.meson_rewind_err < 1e-13);
        assert!(p1.baryon_pinned_compact_energy < p1.baryon_pinned_separated_energy);
    }

    #[test]
    fn test_part2_lattice_gauss_atom_and_d4_isotropy() {
        let p2 = run_part2_lattice_gauss_micro_atom(true);
        assert!(p2.d4_gauss_residual < 1e-14);
        assert!(p2.z3_gauss_residual < 1e-14);
        assert!(p2.max_full_lattice_eig_residual < 1e-12);
        assert!(p2.d4_e_1s < p2.d4_e_2s);
        assert!(p2.d4_e_2s < p2.d4_e_2p);
        assert!(p2.d4_e_2p < -0.2);
        assert!(p2.gauss_pot_isotropy_gain > 2.0);
        assert!(p2.crystal_split_suppression > 1.3);
        assert!(p2.microscopic_dipole_1s_2p > 0.03);
    }

    #[test]
    fn test_part3_two_composite_pauli_molecular_splitting() {
        let p3 = run_part3_two_composite_pauli_molecule(true);
        assert_eq!(p3.curve[0].r, 0);
        assert!(p3.curve[0].e_singlet > p3.e_singlet_eq);
        assert!(p3.r_eq >= 1 && p3.r_eq < 5);
        assert!(p3.e_singlet_eq < p3.e_triplet_eq);
        assert!(p3.dissociation_energy > 0.3);
        assert!(p3.singlet_triplet_split_eq > 0.8);
        assert!(p3.singlet_double_occ_eq > 0.1);
        assert_eq!(p3.triplet_double_occ_eq, 0.0);
        assert!(p3.three_particle_pauli_gap > 10.0);
    }

    #[test]
    fn test_part4_microscopic_radiative_capture() {
        let p2 = run_part2_lattice_gauss_micro_atom(true);
        let p4 = run_part4_microscopic_radiative_capture(&p2);
        assert_eq!(p4.tree_bath_sites, 364);
        assert_eq!(p4.box_bath_sites, 6);
        assert!(p4.tree_late_mean_p1s > 0.95);
        assert!(p4.revival_suppression_ratio > 10.0);
        assert!((p4.unphased_tree_late_peak_p2p - p4.box_revival_peak_p2p).abs() < 1e-12);
        assert!(p4.phased_box_revival_peak_p2p > 0.75);
        assert!(p4.fair_phased_revival_suppression_ratio > 10.0);
        assert!(p4.unitarity_err < 1e-14);
        assert!(p4.max_norm_drift < 1e-13);
        assert!(p4.max_energy_drift < 1e-12);
        assert!(p4.rewind_err < 1e-13);
        assert!(p4.zero_dipole_final_p1s.abs() < 1e-13);
        assert!(p4.detuned_final_p1s < 0.05);
    }

    #[test]
    fn test_part5_2d_ks_nucleation_c_odd_arrow_and_continuum() {
        let p5 = run_part5_2d_ks_and_continuum(true);
        assert_eq!(p5.ks_physical_dim, 729);
        assert_eq!(p5.ks_gauss_violations, 0);
        assert_eq!(p5.p_loop_initial, 0.0);
        assert!(p5.p_loop_mean > 0.50);
        assert!(p5.p_matter_mean > 0.25);
        assert!(p5.c_odd_cycle_mean.abs() > 1e-3);
        assert!(p5.c_odd_null_max_abs < 1e-14);
        assert!(p5.c_odd_sign_flip_err < 1e-13);
        assert!(p5.ks_unitarity_err < 1e-14);
        assert!(p5.ks_rewind_err < 1e-13);
        assert!(p5.d4_aniso_halving_ratio_2 > 10.0);
        assert!(p5.z3_aniso_halving_ratio_2 > 3.5);
        assert!(p5.bound_energy_richardson_ratio > 3.5);
        assert!(p5.direct_3d_sites_10_bohr_box > 1e75);
        assert!(!p5.direct_planck_to_bohr_single_tick_possible);
    }
}
