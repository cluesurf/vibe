#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::fs;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC SPLITMIX64 RNG, WILSON CI, AND GF(3) PRIMITIVES
// =================================================================================================

const GOLDEN64: u64 = 0x9e37_79b9_7f4a_7c15;
const STREAM_OFFSET64: u64 = 0x517c_c1b7_2722_0a95;
const MIX_MUL1: u64 = 0xbf58_476d_1ce4_e5b9;
const MIX_MUL2: u64 = 0x94d0_49bb_1331_11eb;
const INV_2POW53: f64 = 1.0 / 9007199254740992.0;
const WILSON_Z95: f64 = 1.959_963_984_540_054;
const BASE_SEED: u64 = 0x5649_4245_3231_3730; // "VIBE2170"

fn splitmix64_mix(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(MIX_MUL1);
    z = (z ^ (z >> 27)).wrapping_mul(MIX_MUL2);
    z ^ (z >> 31)
}

#[derive(Clone, Debug)]
struct DetRng {
    state: u64,
}

impl DetRng {
    fn from_stream(base_seed: u64, stream_id: u64) -> Self {
        let inner = splitmix64_mix(
            stream_id
                .wrapping_add(1)
                .wrapping_mul(GOLDEN64)
                .wrapping_add(STREAM_OFFSET64),
        );
        Self {
            state: splitmix64_mix(base_seed ^ inner),
        }
    }

    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(GOLDEN64);
        splitmix64_mix(self.state)
    }

    fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * INV_2POW53
    }

    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() % (bound as u64)) as usize
    }

    fn sample_pauli80_x_trit(&mut self) -> u8 {
        let u = (self.next_u64() % 80) + 1;
        (u % 3) as u8
    }
}

fn wilson_interval(k: u64, n: u64, z: f64) -> (f64, f64) {
    let nf = n as f64;
    let p = (k as f64) / nf;
    let z2 = z * z;
    let denom = nf + z2;
    let center = (nf * p + 0.5 * z2) / denom;
    let half = z * (nf * p * (1.0 - p) + 0.25 * z2).sqrt() / denom;
    let lo = if k == 0 { 0.0 } else { (center - half).max(0.0) };
    let hi = if k == n { 1.0 } else { (center + half).min(1.0) };
    (lo, hi)
}

fn mod3_i32(x: i32) -> u8 {
    x.rem_euclid(3) as u8
}

fn ols_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for i in 0..xs.len() {
        let dx = xs[i] - mx;
        num += dx * (ys[i] - my);
        den += dx * dx;
    }
    num / den
}

// =================================================================================================
// 1. PART 1: 4D HOMOLOGICAL-PRODUCT GF(3) SINGLE-SHOT qLDPC WITH POLYNOMIAL DISTANCE d = Theta(n^{1/2})
// =================================================================================================

struct BaseClassicalCode {
    m: usize,
    r0: usize,
    h0: Vec<Vec<u8>>, // r0 x m
    g_cols: Vec<Vec<u8>>, // k_cl x m (rows are kernel basis vectors)
    p_rows: Vec<Vec<u8>>, // k_cl x m (P * G = I_{k_cl})
    exact_d_cl: usize,
    min_codeword: Vec<u8>,
    max_rw_h0: usize,
    max_cw_h0: usize,
}

fn build_negacyclic_base_code(k_cl: usize, params: [usize; 5]) -> BaseClassicalCode {
    let m = 3 * k_cl;
    let r0 = 2 * k_cl;
    let [a1, b1, c1, a2, c2] = params;
    let mut h0 = vec![vec![0u8; m]; r0];

    let add_neg = |mat: &mut [Vec<u8>], r_off: usize, c_off: usize, shift: usize, coeff: u8| {
        for i in 0..k_cl {
            let mut j = i + shift;
            let mut sgn = 1u8;
            while j >= k_cl {
                j -= k_cl;
                sgn = (sgn * 2) % 3;
            }
            mat[r_off + i][c_off + j] = (mat[r_off + i][c_off + j] + coeff * sgn) % 3;
        }
    };

    add_neg(&mut h0, 0, 0, 0, 1);
    add_neg(&mut h0, 0, 0, a1, 1);
    add_neg(&mut h0, 0, k_cl, b1, 1);
    add_neg(&mut h0, 0, k_cl, b1 + 1, 2);
    add_neg(&mut h0, 0, 2 * k_cl, c1, 1);
    add_neg(&mut h0, k_cl, 0, a2, 2);
    add_neg(&mut h0, k_cl, k_cl, 0, 1);
    add_neg(&mut h0, k_cl, k_cl, 1, 1);
    add_neg(&mut h0, k_cl, 2 * k_cl, 0, 1);
    add_neg(&mut h0, k_cl, 2 * k_cl, c2, 2);

    // Exact GF(3) RREF to compute kernel basis G and dual selector P (P * G = I)
    let mut a = h0.clone();
    let mut piv_cols: Vec<usize> = Vec::new();
    let mut row = 0usize;
    for col in 0..m {
        if row >= r0 {
            break;
        }
        let mut piv = None;
        for i in row..r0 {
            if a[i][col] != 0 {
                piv = Some(i);
                break;
            }
        }
        let Some(p_row) = piv else {
            continue;
        };
        a.swap(row, p_row);
        if a[row][col] == 2 {
            for j in col..m {
                a[row][j] = (a[row][j] * 2) % 3;
            }
        }
        for i in 0..r0 {
            if i == row || a[i][col] == 0 {
                continue;
            }
            let f = a[i][col];
            for j in col..m {
                let v = a[row][j];
                if v != 0 {
                    a[i][j] = (a[i][j] + 3 - (f * v) % 3) % 3;
                }
            }
        }
        piv_cols.push(col);
        row += 1;
    }
    assert_eq!(row, r0, "Base H_0 must have full row rank");

    let mut is_piv = vec![false; m];
    for &c in &piv_cols {
        is_piv[c] = true;
    }
    let free_cols: Vec<usize> = (0..m).filter(|&c| !is_piv[c]).collect();
    assert_eq!(free_cols.len(), k_cl);

    let mut g_cols: Vec<Vec<u8>> = Vec::with_capacity(k_cl);
    let mut p_rows: Vec<Vec<u8>> = Vec::with_capacity(k_cl);
    for &fc in &free_cols {
        let mut g = vec![0u8; m];
        g[fc] = 1;
        for (pi, &pc) in piv_cols.iter().enumerate() {
            g[pc] = (3 - a[pi][fc]) % 3;
        }
        g_cols.push(g);

        let mut p = vec![0u8; m];
        p[fc] = 1;
        p_rows.push(p);
    }

    // Exact exhaustive enumeration over all 3^{k_cl} - 1 nonzero codewords
    let total = 3usize.pow(k_cl as u32);
    let mut exact_d_cl = m + 1;
    let mut min_codeword = vec![0u8; m];
    let mut cw = vec![0u8; m];
    for mask in 1..total {
        cw.fill(0);
        let mut tmp = mask;
        for b in 0..k_cl {
            let coeff = (tmp % 3) as u8;
            tmp /= 3;
            if coeff != 0 {
                for j in 0..m {
                    cw[j] = (cw[j] + coeff * g_cols[b][j]) % 3;
                }
            }
        }
        let wt = cw.iter().filter(|&&v| v != 0).count();
        if wt < exact_d_cl {
            exact_d_cl = wt;
            min_codeword.copy_from_slice(&cw);
        }
    }

    let max_rw_h0 = h0
        .iter()
        .map(|rw| rw.iter().filter(|&&v| v != 0).count())
        .max()
        .unwrap_or(0);
    let max_cw_h0 = (0..m)
        .map(|j| h0.iter().filter(|rw| rw[j] != 0).count())
        .max()
        .unwrap_or(0);

    BaseClassicalCode {
        m,
        r0,
        h0,
        g_cols,
        p_rows,
        exact_d_cl,
        min_codeword,
        max_rw_h0,
        max_cw_h0,
    }
}

struct HomologicalProduct4DCode {
    name: String,
    m: usize,
    r0: usize,
    r: usize,
    s: usize,
    k_cl: usize,
    n_data: usize,
    k_logical: usize,
    m_z: usize,
    m_x: usize,
    r_z: usize,
    r_x: usize,
    d_x_exact: usize,
    d_z_exact: usize,
    max_rw_hz: usize,
    max_rw_hx: usize,
    max_rw_mz: usize,
    max_rw_mx: usize,
    hz_rows: Vec<Vec<(usize, u8)>>,
    hz_cols: Vec<Vec<(usize, u8)>>,
    mz_rows: Vec<Vec<(usize, u8)>>,
    mz_cols: Vec<Vec<(usize, u8)>>,
    lx_rows: Vec<Vec<(usize, u8)>>,
    css_orth_violations: usize,
    meta_z_orth_violations: usize,
    meta_x_orth_violations: usize,
    logical_z_orth_violations: usize,
    logical_x_orth_violations: usize,
    symplectic_violations: usize,
    witness_z_weight: usize,
    witness_x_weight: usize,
}

fn verify_sparse_mul_zero_mod3(
    a_rows: &[Vec<(usize, u8)>],
    b_rows: &[Vec<(usize, u8)>],
) -> usize {
    // Computes A * B (a_rows[i] = entries (k, a_ik), b_rows[k] = entries (j, b_kj))
    let mut violations = 0usize;
    let mut acc: BTreeMap<usize, u8> = BTreeMap::new();
    for row in a_rows {
        acc.clear();
        for &(k, a_val) in row {
            for &(j, b_val) in &b_rows[k] {
                let e = acc.entry(j).or_insert(0);
                *e = (*e + a_val * b_val) % 3;
            }
        }
        for &v in acc.values() {
            if v != 0 {
                violations += 1;
            }
        }
    }
    violations
}

fn verify_sparse_mul_identity_mod3(
    a_rows: &[Vec<(usize, u8)>],
    b_cols: &[Vec<(usize, u8)>],
    k_dim: usize,
) -> usize {
    // Computes A * B^T where b_cols[col] = entries (row_b, val), checking == I_{k_dim}
    let mut violations = 0usize;
    let mut acc = vec![0u8; k_dim];
    for (i, row) in a_rows.iter().enumerate() {
        acc.fill(0);
        for &(col, a_val) in row {
            for &(j, b_val) in &b_cols[col] {
                acc[j] = (acc[j] + a_val * b_val) % 3;
            }
        }
        for (j, &v) in acc.iter().enumerate() {
            let expected = if i == j { 1u8 } else { 0u8 };
            if v != expected {
                violations += 1;
            }
        }
    }
    violations
}

fn build_4d_homological_product_code(k_cl: usize, params: [usize; 5]) -> HomologicalProduct4DCode {
    let base = build_negacyclic_base_code(k_cl, params);
    let m = base.m;
    let r0 = base.r0;
    let r = 2 * r0;
    let s = r0;

    // Non-duplicate sparse redundant H = [H_0; (I + S) H_0] (r x m), where S is cyclic shift mod r0.
    // Every row of H is distinct, ker(H) = ker(H_0), and M = [I + S, 2I] satisfies M * H = 0 with ker(M) = im(H).
    let mut h_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); r];
    let mut h_cols: Vec<Vec<(usize, u8)>> = vec![Vec::new(); m];
    for i in 0..r0 {
        for j in 0..m {
            let v0 = base.h0[i][j];
            if v0 != 0 {
                h_rows[i].push((j, v0));
                h_cols[j].push((i, v0));
            }
            let v1 = (base.h0[i][j] + base.h0[(i + 1) % r0][j]) % 3;
            if v1 != 0 {
                h_rows[r0 + i].push((j, v1));
                h_cols[j].push((r0 + i, v1));
            }
        }
    }

    // Exact meta-check syzygy M = [I + S, 2I] (s x r), weight-3 rows, unique col signatures:
    //   col t (0..r0-1) has weight 2 at rows {t, (t + r0 - 1) % r0};
    //   col r0 + t has weight 1 at row t with coeff 2.
    let mut m_rows: Vec<Vec<(usize, u8)>> = vec![Vec::with_capacity(3); s];
    let mut m_cols: Vec<Vec<(usize, u8)>> = vec![Vec::new(); r];
    for t in 0..r0 {
        let tn = (t + 1) % r0;
        m_rows[t].push((t, 1));
        m_rows[t].push((tn, 1));
        m_rows[t].push((r0 + t, 2));
        m_cols[t].push((t, 1));
        m_cols[tn].push((t, 1));
        m_cols[r0 + t].push((t, 2));
    }

    // 5-term complex C = B (x) B*:
    // C_4 = B_2 x B*_2 (m * s)
    // C_3 = (B_2 x B*_1) + (B_1 x B*_2) (m * r + r * s)
    // C_2 = (B_2 x B*_0) + (B_1 x B*_1) + (B_0 x B*_2) (m^2 + r^2 + s^2)
    // C_1 = (B_1 x B*_0) + (B_0 x B*_1) (r * m + s * r)
    // C_0 = B_0 x B*_0 (s * m)
    let off_c3_12 = m * r;
    let off_c2_11 = m * m;
    let off_c2_02 = m * m + r * r;
    let off_c1_01 = r * m;

    let r_z = m * s;
    let m_z = m * r + r * s;
    let n_data = m * m + r * r + s * s;
    let m_x = r * m + s * r;
    let r_x = s * m;

    let mut hz_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); m_z];
    let mut hz_cols: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_data];
    let mut hx_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); m_x];
    let mut hx_cols: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_data];
    let mut mz_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); r_z];
    let mut mz_cols: Vec<Vec<(usize, u8)>> = vec![Vec::new(); m_z];
    let mut mx_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); r_x];

    let push_pair = |rows: &mut [Vec<(usize, u8)>],
                     cols: &mut [Vec<(usize, u8)>],
                     r_id: usize,
                     c_id: usize,
                     v: u8| {
        if v != 0 {
            rows[r_id].push((c_id, v));
            cols[c_id].push((r_id, v));
        }
    };

    // H_Z(X, Y, Z) = (X * H^T + H^T * Y, -Y * M^T + M^T * Z)
    // Block (2,1) row (i, a) in (m, r):
    //   sum_j X_{i,j} H_{a,j} + sum_b H_{b,i} Y_{b,a}
    for i in 0..m {
        for a in 0..r {
            let z_id = i * r + a;
            for &(j, v) in &h_rows[a] {
                push_pair(&mut hz_rows, &mut hz_cols, z_id, i * m + j, v);
            }
            for &(b, v) in &h_cols[i] {
                push_pair(&mut hz_rows, &mut hz_cols, z_id, off_c2_11 + b * r + a, v);
            }
        }
    }
    // Block (1,2) row (a, u) in (r, s):
    //   -sum_b Y_{a,b} M_{u,b} + sum_v M_{v,a} Z_{v,u}
    for a in 0..r {
        for u in 0..s {
            let z_id = off_c3_12 + a * s + u;
            for &(b, v) in &m_rows[u] {
                let neg_v = mod3_i32(-(v as i32));
                push_pair(&mut hz_rows, &mut hz_cols, z_id, off_c2_11 + a * r + b, neg_v);
            }
            for &(v_idx, v) in &m_cols[a] {
                push_pair(&mut hz_rows, &mut hz_cols, z_id, off_c2_02 + v_idx * s + u, v);
            }
        }
    }

    // H_X(X, Y, Z) = (H * X - Y * H, M * Y + Z * M)
    // Block (1,0) row (a, j) in (r, m):
    //   sum_i H_{a,i} X_{i,j} - sum_b Y_{a,b} H_{b,j}
    for a in 0..r {
        for j in 0..m {
            let x_id = a * m + j;
            for &(i, v) in &h_rows[a] {
                push_pair(&mut hx_rows, &mut hx_cols, x_id, i * m + j, v);
            }
            for &(b, v) in &h_cols[j] {
                let neg_v = mod3_i32(-(v as i32));
                push_pair(&mut hx_rows, &mut hx_cols, x_id, off_c2_11 + a * r + b, neg_v);
            }
        }
    }
    // Block (0,1) row (u, b) in (s, r):
    //   sum_a M_{u,a} Y_{a,b} + sum_v Z_{u,v} M_{v,b}
    for u in 0..s {
        for b in 0..r {
            let x_id = off_c1_01 + u * r + b;
            for &(a, v) in &m_rows[u] {
                push_pair(&mut hx_rows, &mut hx_cols, x_id, off_c2_11 + a * r + b, v);
            }
            for &(v_idx, v) in &m_cols[b] {
                push_pair(&mut hx_rows, &mut hx_cols, x_id, off_c2_02 + u * s + v_idx, v);
            }
        }
    }

    // M_Z(A, B) = A * M^T + H^T * B  (row (i, u) in (m, s))
    for i in 0..m {
        for u in 0..s {
            let mz_id = i * s + u;
            for &(a, v) in &m_rows[u] {
                push_pair(&mut mz_rows, &mut mz_cols, mz_id, i * r + a, v);
            }
            for &(a, v) in &h_cols[i] {
                push_pair(&mut mz_rows, &mut mz_cols, mz_id, off_c3_12 + a * s + u, v);
            }
        }
    }

    // M_X(U, V) = M * U + V * H (row (u, j) in (s, m))
    for u in 0..s {
        for j in 0..m {
            let mx_id = u * m + j;
            for &(a, v) in &m_rows[u] {
                mx_rows[mx_id].push((a * m + j, v));
            }
            for &(a, v) in &h_cols[j] {
                mx_rows[mx_id].push((off_c1_01 + u * r + a, v));
            }
        }
    }

    // Canonical symplectic logical operators L_Z(a,b) = g_a (x) p_b and L_X(a,b) = p_a (x) g_b
    let k_logical = k_cl * k_cl;
    let mut lz_rows: Vec<Vec<(usize, u8)>> = Vec::with_capacity(k_logical);
    let mut lx_rows: Vec<Vec<(usize, u8)>> = Vec::with_capacity(k_logical);
    let mut lz_cols: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_data];
    let mut lx_cols: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_data];

    for a in 0..k_cl {
        for b in 0..k_cl {
            let row_idx = a * k_cl + b;
            let mut rz = Vec::new();
            let mut rx = Vec::new();
            for i in 0..m {
                let gia = base.g_cols[a][i];
                let pai = base.p_rows[a][i];
                for j in 0..m {
                    let q_id = i * m + j;
                    let vz = (gia * base.p_rows[b][j]) % 3;
                    if vz != 0 {
                        rz.push((q_id, vz));
                        lz_cols[q_id].push((row_idx, vz));
                    }
                    let vx = (pai * base.g_cols[b][j]) % 3;
                    if vx != 0 {
                        rx.push((q_id, vx));
                        lx_cols[q_id].push((row_idx, vx));
                    }
                }
            }
            lz_rows.push(rz);
            lx_rows.push(rx);
        }
    }

    // Minimum-weight explicit witness L_Z and L_X representatives from min_codeword
    let j0 = base
        .min_codeword
        .iter()
        .position(|&v| v != 0)
        .expect("nonzero min codeword");
    let mut witness_z_row = Vec::new();
    let mut witness_x_row = Vec::new();
    for i in 0..m {
        let v = base.min_codeword[i];
        if v != 0 {
            witness_z_row.push((i * m + j0, v));
            witness_x_row.push((j0 * m + i, v));
        }
    }
    let witness_z_weight = witness_z_row.len();
    let witness_x_weight = witness_x_row.len();

    // Exhaustive algebraic checks mod 3
    let css_orth_violations = verify_sparse_mul_zero_mod3(&hx_rows, &hz_cols);
    let meta_z_orth_violations = verify_sparse_mul_zero_mod3(&mz_rows, &hz_rows);
    let meta_x_orth_violations = verify_sparse_mul_zero_mod3(&mx_rows, &hx_rows);
    let logical_z_orth_violations = verify_sparse_mul_zero_mod3(&hx_rows, &lz_cols);
    let logical_x_orth_violations = verify_sparse_mul_zero_mod3(&hz_rows, &lx_cols);
    let symplectic_violations = verify_sparse_mul_identity_mod3(&lz_rows, &lx_cols, k_logical);

    let max_rw_hz = hz_rows.iter().map(|rw| rw.len()).max().unwrap_or(0);
    let max_rw_hx = hx_rows.iter().map(|rw| rw.len()).max().unwrap_or(0);
    let max_rw_mz = mz_rows.iter().map(|rw| rw.len()).max().unwrap_or(0);
    let max_rw_mx = mx_rows.iter().map(|rw| rw.len()).max().unwrap_or(0);

    let _ = (base.max_rw_h0, base.max_cw_h0);

    HomologicalProduct4DCode {
        name: format!("homprod4d_m{m}"),
        m,
        r0,
        r,
        s,
        k_cl,
        n_data,
        k_logical,
        m_z,
        m_x,
        r_z,
        r_x,
        d_x_exact: base.exact_d_cl,
        d_z_exact: base.exact_d_cl,
        max_rw_hz,
        max_rw_hx,
        max_rw_mz,
        max_rw_mx,
        hz_rows,
        hz_cols,
        mz_rows,
        mz_cols,
        lx_rows,
        css_orth_violations,
        meta_z_orth_violations,
        meta_x_orth_violations,
        logical_z_orth_violations,
        logical_x_orth_violations,
        symplectic_violations,
        witness_z_weight,
        witness_x_weight,
    }
}

/// Hoisted per-code reusable scratch buffers (zero per-trial allocations in the inner loop).
struct SingleShotScratch {
    e_data: Vec<u8>,
    s_true: Vec<u8>,
    m_err: Vec<u8>,
    s_noisy: Vec<u8>,
    m_hat: Vec<u8>,
    s_rep: Vec<u8>,
    e_hat: Vec<u8>,
    e_res: Vec<u8>,
    s_ideal: Vec<u8>,
    e_ideal: Vec<u8>,
    e_tot: Vec<u8>,
    meta_syn: Vec<u8>,
    syn: Vec<u8>,
    seen_q: Vec<u32>,
    seen_z: Vec<u32>,
    visited_z: Vec<u32>,
    stamp_q: u32,
    stamp_z: u32,
    stamp_vis: u32,
    active_z: Vec<usize>,
    cand_q: Vec<usize>,
    active_r: Vec<usize>,
    cand_z: Vec<usize>,
    comp_z: Vec<usize>,
}

impl SingleShotScratch {
    fn new(code: &HomologicalProduct4DCode) -> Self {
        Self {
            e_data: vec![0u8; code.n_data],
            s_true: vec![0u8; code.m_z],
            m_err: vec![0u8; code.m_z],
            s_noisy: vec![0u8; code.m_z],
            m_hat: vec![0u8; code.m_z],
            s_rep: vec![0u8; code.m_z],
            e_hat: vec![0u8; code.n_data],
            e_res: vec![0u8; code.n_data],
            s_ideal: vec![0u8; code.m_z],
            e_ideal: vec![0u8; code.n_data],
            e_tot: vec![0u8; code.n_data],
            meta_syn: vec![0u8; code.r_z],
            syn: vec![0u8; code.m_z],
            seen_q: vec![0u32; code.n_data],
            seen_z: vec![0u32; code.m_z],
            visited_z: vec![0u32; code.m_z],
            stamp_q: 0,
            stamp_z: 0,
            stamp_vis: 0,
            active_z: Vec::with_capacity(code.m_z),
            cand_q: Vec::with_capacity(code.n_data),
            active_r: Vec::with_capacity(code.r_z),
            cand_z: Vec::with_capacity(code.m_z),
            comp_z: Vec::with_capacity(64),
        }
    }
}

fn solve_gf3_linear(
    rows: usize,
    cols: usize,
    mut mat: Vec<Vec<u8>>,
    mut rhs: Vec<u8>,
) -> Option<Vec<u8>> {
    let mut pivot_col_for_row: Vec<Option<usize>> = vec![None; rows];
    let mut r = 0usize;
    for c in 0..cols {
        if r >= rows {
            break;
        }
        let mut piv = None;
        for i in r..rows {
            if mat[i][c] != 0 {
                piv = Some(i);
                break;
            }
        }
        let Some(p_row) = piv else {
            continue;
        };
        if p_row != r {
            mat.swap(p_row, r);
            rhs.swap(p_row, r);
        }
        if mat[r][c] == 2 {
            for j in c..cols {
                mat[r][j] = (mat[r][j] * 2) % 3;
            }
            rhs[r] = (rhs[r] * 2) % 3;
        }
        for i in 0..rows {
            if i == r || mat[i][c] == 0 {
                continue;
            }
            let factor = mat[i][c];
            for j in c..cols {
                let v = mat[r][j];
                if v != 0 {
                    mat[i][j] = (mat[i][j] + 3 - (factor * v) % 3) % 3;
                }
            }
            rhs[i] = (rhs[i] + 3 - (factor * rhs[r]) % 3) % 3;
        }
        pivot_col_for_row[r] = Some(c);
        r += 1;
    }
    for i in r..rows {
        if rhs[i] != 0 {
            return None;
        }
    }
    let mut x = vec![0u8; cols];
    for i in 0..r {
        if let Some(pc) = pivot_col_for_row[i] {
            x[pc] = rhs[i];
        }
    }
    Some(x)
}

/// Stage 1: Single-shot meta-syndrome repair on `M_Z * m_hat = M_Z * s_noisy (mod 3)`.
/// Combines exact 2-out-of-3 local triple voting on `B_2 x B*_1` with sparse greedy `M_Z`
/// flip sweeps across all `m_Z` checks (suppressing both `(2,1)` and `(1,2)` readout faults).
fn repair_meta_syndrome_scratch(code: &HomologicalProduct4DCode, sc: &mut SingleShotScratch) {
    sc.m_hat.fill(0);
    sc.active_r.clear();
    let mut meta_wt = 0usize;
    for (r_id, row) in code.mz_rows.iter().enumerate() {
        let mut acc = 0u8;
        for &(z, c) in row {
            let sz = sc.s_noisy[z];
            if sz != 0 {
                acc = (acc + c * sz) % 3;
            }
        }
        sc.meta_syn[r_id] = acc;
        if acc != 0 {
            meta_wt += 1;
            sc.active_r.push(r_id);
        }
    }
    if meta_wt == 0 {
        return;
    }

    // Pass 1: Max-normalized-gain sparse M_Z flip decoder (selects exact highest fraction
    // satisfied first so a true weight-7 fault beats any overlapping weight-5 check cleanly).
    let max_steps = (meta_wt + 4).min(code.m_z);
    for _ in 0..max_steps {
        if meta_wt == 0 {
            break;
        }
        sc.stamp_z = sc.stamp_z.wrapping_add(1);
        sc.cand_z.clear();
        for &r_id in &sc.active_r {
            if sc.meta_syn[r_id] == 0 {
                continue;
            }
            for &(z, _) in &code.mz_rows[r_id] {
                if sc.seen_z[z] != sc.stamp_z {
                    sc.seen_z[z] = sc.stamp_z;
                    sc.cand_z.push(z);
                }
            }
        }
        sc.cand_z.sort_unstable();
        let mut best_z = usize::MAX;
        let mut best_delta = 0u8;
        let mut best_gain = 0i32;
        let mut best_num = 0i64;
        let mut best_den = 1i64;
        for idx in 0..sc.cand_z.len() {
            let z = sc.cand_z[idx];
            let col = &code.mz_cols[z];
            let deg = col.len() as i64;
            if deg < 2 {
                continue;
            }
            for delta in 1u8..=2u8 {
                let mut gain = 0i32;
                for &(r_id, c) in col {
                    let old_v = sc.meta_syn[r_id];
                    let new_v = (old_v + 3 - (c * delta) % 3) % 3;
                    if old_v != 0 && new_v == 0 {
                        gain += 1;
                    } else if old_v == 0 && new_v != 0 {
                        gain -= 1;
                    }
                }
                if gain >= 2 {
                    let num = gain as i64;
                    let better = best_z == usize::MAX
                        || num * best_den > best_num * deg
                        || (num * best_den == best_num * deg && gain > best_gain);
                    if better {
                        best_z = z;
                        best_delta = delta;
                        best_gain = gain;
                        best_num = num;
                        best_den = deg;
                    }
                }
            }
        }
        if best_z == usize::MAX {
            break;
        }
        sc.m_hat[best_z] = (sc.m_hat[best_z] + best_delta) % 3;
        for &(r_id, c) in &code.mz_cols[best_z] {
            let old_v = sc.meta_syn[r_id];
            let new_v = (old_v + 3 - (c * best_delta) % 3) % 3;
            sc.meta_syn[r_id] = new_v;
            if old_v != 0 && new_v == 0 {
                meta_wt -= 1;
            } else if old_v == 0 && new_v != 0 {
                meta_wt += 1;
                sc.active_r.push(r_id);
            }
        }
    }

    // Pass 2: Locally isolated copy-1 endpoint repair ONLY.
    // Never dump unresolved high-density multi-check syndromes onto copy-1 checks:
    // only flip z1 = i * r + r0 + t when r_id = i * s + t has zero active ring neighbors
    // AND zero active co-incident (1,2) meta-checks in the post-Pass-1 meta_syn.
    let off_c3_12 = code.m * code.r;
    for i in 0..code.m {
        let r_base = i * code.s;
        let z_base = i * code.r;
        for t in 0..code.r0 {
            let r_id = r_base + t;
            let st = sc.meta_syn[r_id];
            if st == 0 {
                continue;
            }
            let r_prev = r_base + (t + code.r0 - 1) % code.r0;
            let r_next = r_base + (t + 1) % code.r0;
            if sc.meta_syn[r_prev] != 0 || sc.meta_syn[r_next] != 0 {
                continue;
            }
            let mut isolated = true;
            for &(z, _) in &code.mz_rows[r_id] {
                if z >= off_c3_12 {
                    for &(r2, _) in &code.mz_cols[z] {
                        if r2 != r_id && sc.meta_syn[r2] != 0 {
                            isolated = false;
                            break;
                        }
                    }
                    if !isolated {
                        break;
                    }
                }
            }
            if isolated {
                // Coeff is 2 mod 3, inv(2) = 2: delta = (2 * st) % 3 = (3 - st) % 3
                let z1 = z_base + code.r0 + t;
                let delta = (3 - st) % 3;
                sc.m_hat[z1] = (sc.m_hat[z1] + delta) % 3;
            }
        }
    }
}

/// Stage 2: Sparse greedy GF(3) flip + local connected-cluster RREF peeling on `H_Z * e = s`.
fn decode_hz_scratch(
    code: &HomologicalProduct4DCode,
    target_is_rep: bool,
    max_sweeps: usize,
    use_cluster_rref: bool,
    sc: &mut SingleShotScratch,
    out_is_ideal: bool,
) -> usize {
    if target_is_rep {
        sc.syn.copy_from_slice(&sc.s_rep);
    } else {
        sc.syn.copy_from_slice(&sc.s_ideal);
    }
    let out_e = if out_is_ideal {
        &mut sc.e_ideal
    } else {
        &mut sc.e_hat
    };
    out_e.fill(0);

    sc.active_z.clear();
    let mut syn_wt = 0usize;
    for (z, &v) in sc.syn.iter().enumerate() {
        if v != 0 {
            syn_wt += 1;
            sc.active_z.push(z);
        }
    }
    if syn_wt == 0 {
        return 0;
    }

    let max_steps = (max_sweeps * 6).min(code.n_data);
    for _ in 0..max_steps {
        if syn_wt == 0 {
            break;
        }
        sc.stamp_q = sc.stamp_q.wrapping_add(1);
        sc.cand_q.clear();
        for &z in &sc.active_z {
            if sc.syn[z] == 0 {
                continue;
            }
            for &(q, _) in &code.hz_rows[z] {
                if sc.seen_q[q] != sc.stamp_q {
                    sc.seen_q[q] = sc.stamp_q;
                    sc.cand_q.push(q);
                }
            }
        }
        sc.cand_q.sort_unstable();
        let mut best_q = usize::MAX;
        let mut best_delta = 0u8;
        let mut best_gain = 0i32;
        let mut best_num = 0i64;
        let mut best_den = 1i64;
        for idx in 0..sc.cand_q.len() {
            let q = sc.cand_q[idx];
            let col = &code.hz_cols[q];
            let deg = col.len() as i64;
            for delta in 1u8..=2u8 {
                let mut gain = 0i32;
                for &(z, c) in col {
                    let old_v = sc.syn[z];
                    let new_v = (old_v + 3 - (c * delta) % 3) % 3;
                    if old_v != 0 && new_v == 0 {
                        gain += 1;
                    } else if old_v == 0 && new_v != 0 {
                        gain -= 1;
                    }
                }
                if gain > 0 {
                    let num = gain as i64;
                    let better = best_q == usize::MAX
                        || num * best_den > best_num * deg
                        || (num * best_den == best_num * deg && gain > best_gain);
                    if better {
                        best_q = q;
                        best_delta = delta;
                        best_gain = gain;
                        best_num = num;
                        best_den = deg;
                    }
                }
            }
        }
        if best_q == usize::MAX {
            break;
        }
        let e_buf = if out_is_ideal {
            &mut sc.e_ideal
        } else {
            &mut sc.e_hat
        };
        e_buf[best_q] = (e_buf[best_q] + best_delta) % 3;
        for &(z, c) in &code.hz_cols[best_q] {
            let old_v = sc.syn[z];
            let new_v = (old_v + 3 - (c * best_delta) % 3) % 3;
            sc.syn[z] = new_v;
            if old_v != 0 && new_v == 0 {
                syn_wt -= 1;
            } else if old_v == 0 && new_v != 0 {
                syn_wt += 1;
                sc.active_z.push(z);
            }
        }
    }

    if syn_wt == 0 || !use_cluster_rref || syn_wt > 128 {
        return syn_wt;
    }

    sc.stamp_vis = sc.stamp_vis.wrapping_add(1);
    let rem_checks: Vec<usize> = (0..code.m_z).filter(|&z| sc.syn[z] != 0).collect();

    for &seed_z in &rem_checks {
        if sc.visited_z[seed_z] == sc.stamp_vis || sc.syn[seed_z] == 0 {
            continue;
        }
        sc.comp_z.clear();
        sc.comp_z.push(seed_z);
        sc.visited_z[seed_z] = sc.stamp_vis;
        let mut head = 0usize;
        while head < sc.comp_z.len() && sc.comp_z.len() <= 48 {
            let z = sc.comp_z[head];
            head += 1;
            for &(q, _) in &code.hz_rows[z] {
                for &(z2, _) in &code.hz_cols[q] {
                    if sc.syn[z2] != 0 && sc.visited_z[z2] != sc.stamp_vis {
                        sc.visited_z[z2] = sc.stamp_vis;
                        sc.comp_z.push(z2);
                    }
                }
            }
        }
        if sc.comp_z.len() > 48 {
            continue;
        }

        let mut q_set: BTreeMap<usize, usize> = BTreeMap::new();
        let mut q_list: Vec<usize> = Vec::new();
        for &z in &sc.comp_z {
            for &(q, _) in &code.hz_rows[z] {
                if !q_set.contains_key(&q) && q_list.len() < 160 {
                    let idx = q_list.len();
                    q_set.insert(q, idx);
                    q_list.push(q);
                }
            }
        }
        if q_list.len() >= 160 {
            continue;
        }
        let mut z_set: BTreeMap<usize, usize> = BTreeMap::new();
        let mut z_list: Vec<usize> = Vec::new();
        for &z in &sc.comp_z {
            if !z_set.contains_key(&z) {
                let idx = z_list.len();
                z_set.insert(z, idx);
                z_list.push(z);
            }
        }
        for &q in &q_list {
            for &(z, _) in &code.hz_cols[q] {
                if !z_set.contains_key(&z) {
                    let idx = z_list.len();
                    z_set.insert(z, idx);
                    z_list.push(z);
                }
            }
        }
        if z_list.len() > 220 {
            continue;
        }
        let rows = z_list.len();
        let cols = q_list.len();
        let mut mat = vec![vec![0u8; cols]; rows];
        let mut rhs = vec![0u8; rows];
        for (ri, &z) in z_list.iter().enumerate() {
            rhs[ri] = sc.syn[z];
            for &(q, c) in &code.hz_rows[z] {
                if let Some(&ci) = q_set.get(&q) {
                    mat[ri][ci] = (mat[ri][ci] + c) % 3;
                }
            }
        }
        if let Some(sol) = solve_gf3_linear(rows, cols, mat, rhs) {
            let e_buf = if out_is_ideal {
                &mut sc.e_ideal
            } else {
                &mut sc.e_hat
            };
            for (ci, &val) in sol.iter().enumerate() {
                if val != 0 {
                    let q = q_list[ci];
                    e_buf[q] = (e_buf[q] + val) % 3;
                    for &(z, c) in &code.hz_cols[q] {
                        let old_v = sc.syn[z];
                        let new_v = (old_v + 3 - (c * val) % 3) % 3;
                        sc.syn[z] = new_v;
                        if old_v != 0 && new_v == 0 {
                            syn_wt -= 1;
                        } else if old_v == 0 && new_v != 0 {
                            syn_wt += 1;
                        }
                    }
                }
            }
        }
    }
    syn_wt
}

#[derive(Clone, Debug)]
struct SingleShotPoint {
    p_noise: f64,
    trials: u64,
    failures: u64,
    fail_rate: f64,
    wilson_low: f64,
    wilson_high: f64,
    mean_raw_meas_rate: f64,
    mean_residual_meas_rate: f64,
}

#[derive(Clone, Debug)]
struct PolyCodeSweepReport {
    name: String,
    m: usize,
    k_cl: usize,
    n_data: usize,
    k_logical: usize,
    rate: f64,
    m_z: usize,
    m_x: usize,
    r_z: usize,
    r_x: usize,
    d_x_exact: usize,
    d_z_exact: usize,
    d_over_sqrt_n: f64,
    max_rw_hz: usize,
    max_rw_hx: usize,
    max_rw_mz: usize,
    max_rw_mx: usize,
    css_orth_violations: usize,
    meta_z_orth_violations: usize,
    meta_x_orth_violations: usize,
    logical_z_orth_violations: usize,
    logical_x_orth_violations: usize,
    symplectic_violations: usize,
    witness_z_weight: usize,
    witness_x_weight: usize,
    meta_disabled: bool,
    points: Vec<SingleShotPoint>,
}

fn run_single_shot_sweep(
    code: &HomologicalProduct4DCode,
    p_grid: &[f64],
    trials: u64,
    stream_base: u64,
    disable_meta: bool,
) -> PolyCodeSweepReport {
    let mut sc = SingleShotScratch::new(code);
    let mut points = Vec::with_capacity(p_grid.len());

    for (pi, &p_noise) in p_grid.iter().enumerate() {
        let mut rng = DetRng::from_stream(BASE_SEED, stream_base + (pi as u64) * 13);
        let mut failures = 0u64;
        let mut raw_meas_sum = 0.0_f64;
        let mut res_meas_sum = 0.0_f64;

        for _ in 0..trials {
            sc.e_data.fill(0);
            for q in 0..code.n_data {
                if rng.next_unit() < p_noise {
                    sc.e_data[q] = rng.sample_pauli80_x_trit();
                }
            }
            for (z, row) in code.hz_rows.iter().enumerate() {
                let mut acc = 0u8;
                for &(q, c) in row {
                    let eq = sc.e_data[q];
                    if eq != 0 {
                        acc = (acc + c * eq) % 3;
                    }
                }
                sc.s_true[z] = acc;
            }
            sc.m_err.fill(0);
            let mut raw_cnt = 0usize;
            for z in 0..code.m_z {
                if rng.next_unit() < p_noise {
                    let v = rng.sample_pauli80_x_trit();
                    sc.m_err[z] = v;
                    if v != 0 {
                        raw_cnt += 1;
                    }
                }
                sc.s_noisy[z] = (sc.s_true[z] + sc.m_err[z]) % 3;
            }
            raw_meas_sum += (raw_cnt as f64) / (code.m_z as f64);

            if disable_meta {
                sc.m_hat.fill(0);
            } else {
                repair_meta_syndrome_scratch(code, &mut sc);
            }

            let mut res_cnt = 0usize;
            for z in 0..code.m_z {
                sc.s_rep[z] = (sc.s_noisy[z] + 3 - sc.m_hat[z]) % 3;
                if sc.m_err[z] != sc.m_hat[z] {
                    res_cnt += 1;
                }
            }
            res_meas_sum += (res_cnt as f64) / (code.m_z as f64);

            // Stage 2 single-shot decode on s_rep
            let _ = decode_hz_scratch(code, true, 10, true, &mut sc, false);

            // Symmetric Bombín/Campbell ideal-readout follow-up on residual error
            for q in 0..code.n_data {
                sc.e_res[q] = (sc.e_data[q] + 3 - sc.e_hat[q]) % 3;
            }
            for (z, row) in code.hz_rows.iter().enumerate() {
                let mut acc = 0u8;
                for &(q, c) in row {
                    let eq = sc.e_res[q];
                    if eq != 0 {
                        acc = (acc + c * eq) % 3;
                    }
                }
                sc.s_ideal[z] = acc;
            }
            let rem_wt = decode_hz_scratch(code, false, 10, true, &mut sc, true);

            let mut failed = rem_wt != 0;
            if !failed {
                for q in 0..code.n_data {
                    sc.e_tot[q] = (sc.e_res[q] + 3 - sc.e_ideal[q]) % 3;
                }
                for lx in &code.lx_rows {
                    let mut acc = 0u8;
                    for &(q, c) in lx {
                        let eq = sc.e_tot[q];
                        if eq != 0 {
                            acc = (acc + c * eq) % 3;
                        }
                    }
                    if acc != 0 {
                        failed = true;
                        break;
                    }
                }
            }
            if failed {
                failures += 1;
            }
        }

        let fail_rate = (failures as f64) / (trials as f64);
        let (wilson_low, wilson_high) = wilson_interval(failures, trials, WILSON_Z95);
        points.push(SingleShotPoint {
            p_noise,
            trials,
            failures,
            fail_rate,
            wilson_low,
            wilson_high,
            mean_raw_meas_rate: raw_meas_sum / (trials as f64),
            mean_residual_meas_rate: res_meas_sum / (trials as f64),
        });
    }

    PolyCodeSweepReport {
        name: if disable_meta {
            format!("{}_no_meta", code.name)
        } else {
            code.name.clone()
        },
        m: code.m,
        k_cl: code.k_cl,
        n_data: code.n_data,
        k_logical: code.k_logical,
        rate: (code.k_logical as f64) / (code.n_data as f64),
        m_z: code.m_z,
        m_x: code.m_x,
        r_z: code.r_z,
        r_x: code.r_x,
        d_x_exact: code.d_x_exact,
        d_z_exact: code.d_z_exact,
        d_over_sqrt_n: (code.d_x_exact as f64) / (code.n_data as f64).sqrt(),
        max_rw_hz: code.max_rw_hz,
        max_rw_hx: code.max_rw_hx,
        max_rw_mz: code.max_rw_mz,
        max_rw_mx: code.max_rw_mx,
        css_orth_violations: code.css_orth_violations,
        meta_z_orth_violations: code.meta_z_orth_violations,
        meta_x_orth_violations: code.meta_x_orth_violations,
        logical_z_orth_violations: code.logical_z_orth_violations,
        logical_x_orth_violations: code.logical_x_orth_violations,
        symplectic_violations: code.symplectic_violations,
        witness_z_weight: code.witness_z_weight,
        witness_x_weight: code.witness_x_weight,
        meta_disabled: disable_meta,
        points,
    }
}

#[derive(Clone, Debug)]
struct PolyQldpcReport {
    rungs: Vec<PolyCodeSweepReport>,
    no_meta_control: PolyCodeSweepReport,
    poly_fit_alpha: f64,
    congruence_log_fit_alpha: f64,
    constant_rate_exact: f64,
    base_family_asymptotic_ceiling: usize,
    is_pre_asymptotic_finite_benchmark: bool,
    sub_threshold_zero_failure_ceiling: f64,
    genuine_crossing_observed: bool,
    crossing_low_p: f64,
    crossing_high_p: f64,
}

fn run_part1_poly_qldpc(smoke: bool) -> PolyQldpcReport {
    // Finite pre-asymptotic 4-rung benchmark using 2x3 quasi-negacyclic GF(3) base codes.
    // Note: Fixed-size 2x3 polynomial base matrices with row weights (2,2,1) and (1,2,2) have
    // a MacKay-Davey-Smarandache-Vontobel Cramer-minor ceiling d_cl <= 17 = O(1) for all k_cl >= 1;
    // asymptotic d = Theta(n^{1/2}) follows from Kunneth conditional on substituting an asymptotic
    // linear-distance (d_cl = Omega(m)) O(1)-sparse expander classical LDPC base family.
    let tower_specs: [(usize, [usize; 5]); 4] = [
        (2, [1, 0, 0, 0, 1]), // m=6,  n=116, k=4,  d=3
        (3, [1, 0, 1, 0, 1]), // m=9,  n=261, k=9,  d=4
        (4, [1, 0, 0, 0, 1]), // m=12, n=464, k=16, d=6
        (5, [1, 0, 1, 3, 4]), // m=15, n=725, k=25, d=8
    ];
    let p_grid = [0.002_f64, 0.005, 0.010, 0.020, 0.040, 0.070];
    let trials = if smoke { 40u64 } else { 100u64 };

    let mut codes = Vec::with_capacity(4);
    let mut rungs = Vec::with_capacity(4);
    for (idx, &(k_cl, params)) in tower_specs.iter().enumerate() {
        let code = build_4d_homological_product_code(k_cl, params);
        let rep = run_single_shot_sweep(&code, &p_grid, trials, 1000 + (idx as u64) * 200, false);
        rungs.push(rep);
        codes.push(code);
    }
    let no_meta_control = run_single_shot_sweep(&codes[2], &p_grid, trials, 1000 + 2 * 200, true);

    let xs_poly: Vec<f64> = rungs.iter().map(|r| (r.n_data as f64).ln()).collect();
    let ys_poly: Vec<f64> = rungs.iter().map(|r| (r.d_x_exact as f64).ln()).collect();
    let poly_fit_alpha = ols_slope(&xs_poly, &ys_poly);

    // Congruence-cover O(log n) control: O(5, F_p) for primes p = 3,5,7,11,13,17,19,23
    let primes: [f64; 8] = [3.0, 5.0, 7.0, 11.0, 13.0, 17.0, 19.0, 23.0];
    let xs_cong: Vec<f64> = primes
        .iter()
        .map(|&p| (2.0_f64).ln() + 4.0 * p.ln() + (p * p - 1.0).ln() + (p.powi(4) - 1.0).ln())
        .collect();
    let ys_cong: Vec<f64> = primes
        .iter()
        .map(|&p| (((p * p + 2.0) / 2.0).acosh()).ln())
        .collect();
    let congruence_log_fit_alpha = ols_slope(&xs_cong, &ys_cong);

    // Highest p where all 4 rungs achieve 0/N logical failures
    let mut sub_threshold_zero_failure_ceiling = 0.0_f64;
    for j in 0..p_grid.len() {
        if rungs.iter().all(|r| r.points[j].failures == 0) {
            sub_threshold_zero_failure_ceiling = p_grid[j];
        } else {
            break;
        }
    }

    // Require a GENUINE crossing: fail_rate(large) < fail_rate(small) with failures(small) > 0
    // followed by fail_rate(large) > fail_rate(small). Never claim a crossing from 0 <= 0.
    let r_small = &rungs[0];
    let r_large = &rungs[3];
    let mut genuine_crossing_observed = false;
    let mut crossing_low_p = 0.0_f64;
    let mut crossing_high_p = 0.0_f64;
    for j in 0..(p_grid.len() - 1) {
        if r_small.points[j].failures > 0
            && r_large.points[j].fail_rate < r_small.points[j].fail_rate
            && r_large.points[j + 1].fail_rate > r_small.points[j + 1].fail_rate
        {
            genuine_crossing_observed = true;
            crossing_low_p = p_grid[j];
            crossing_high_p = p_grid[j + 1];
            break;
        }
    }

    PolyQldpcReport {
        rungs,
        no_meta_control,
        poly_fit_alpha,
        congruence_log_fit_alpha,
        constant_rate_exact: 1.0 / 29.0,
        base_family_asymptotic_ceiling: 17,
        is_pre_asymptotic_finite_benchmark: true,
        sub_threshold_zero_failure_ceiling,
        genuine_crossing_observed,
        crossing_low_p,
        crossing_high_p,
    }
}

// =================================================================================================
// 2. PART 2: RIGOROUS PEIERLS FINITE UPPER BOUND ON beta_f({3,4,3,4}) & 4-CYCLE KIKUCHI CVM
// =================================================================================================

#[derive(Clone, Debug)]
struct PeierlsModelBound {
    q_states: usize,
    beta_u_tree: f64,
    beta_lin_tree: f64,
    beta_sg_tree: f64,
    beta_dual_unique: f64,
    beta_peierls_fc: f64,
    beta_peierls_dfs: f64,
    peierls_tail_sum_at_dfs: f64,
    theta_perc_lower_at_dfs: f64,
    two_point_free_lower_at_dfs: f64,
}

#[derive(Clone, Debug)]
struct CvmComparisonPoint {
    beta: f64,
    ising_c1_bethe: f64,
    ising_c1_cvm: f64,
    ising_c2_cvm: f64,
    ising_f_bethe: f64,
    ising_f_cvm: f64,
    potts3_u_bethe: f64,
    potts3_u_cvm: f64,
}

#[derive(Clone, Debug)]
struct LoopyKmsBoundsReport {
    delta_wall: usize,
    dual_branching: usize,
    mu_dfs: f64,
    mu_fc: f64,
    h_edge_lower: f64,
    ising_peierls: PeierlsModelBound,
    potts3_peierls: PeierlsModelBound,
    cvm_mobius_sq: i32,
    cvm_mobius_edge: i32,
    cvm_mobius_vert: i32,
    z2_ising_bethe_beta_c: f64,
    z2_ising_cvm_beta_c: f64,
    z2_ising_exact_beta_c: f64,
    z2_potts3_bethe_beta_lin: f64,
    z2_potts3_cvm_beta_lin: f64,
    z2_potts3_exact_beta_c: f64,
    honeycomb_ising_bethe_beta_u: f64,
    honeycomb_ising_cvm_beta_c: f64,
    honeycomb_potts3_bethe_beta_lin: f64,
    honeycomb_potts3_cvm_beta_lin: f64,
    cvm_curve: Vec<CvmComparisonPoint>,
}

fn cvm_ising_paramag(beta: f64, z: f64, n_sq: f64) -> (f64, f64, f64, f64, f64) {
    let c_sq = n_sq;
    let c_e = 0.5 * z - 4.0 * n_sq;
    let c_v = 1.0 + 4.0 * n_sq - z;
    // (mult, e1, e2, e4, m1, m3)
    let orbits: [(f64, f64, f64, f64, f64, f64); 4] = [
        (2.0, 4.0, 2.0, 1.0, 4.0, 4.0),
        (8.0, 0.0, 0.0, -1.0, 2.0, -2.0),
        (4.0, 0.0, -2.0, 1.0, 0.0, 0.0),
        (2.0, -4.0, 2.0, 1.0, 0.0, 0.0),
    ];
    let mut z0 = 0.0_f64;
    let mut s1 = 0.0_f64;
    let mut s2 = 0.0_f64;
    let mut s4 = 0.0_f64;
    for &(mult, e1, e2, e4, _, _) in &orbits {
        let w = mult * (beta * e1).exp();
        z0 += w;
        s1 += w * e1 * 0.25;
        s2 += w * e2 * 0.5;
        s4 += w * e4;
    }
    let mut c1 = s1 / z0;
    let mut c2 = s2 / z0;
    let mut c4 = s4 / z0;

    for _ in 0..60 {
        let mut p = [0.0_f64; 4];
        for i in 0..4 {
            let (_, e1, e2, e4, _, _) = orbits[i];
            p[i] = (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        }
        let mut g = [
            -0.5 * z * beta + 0.5 * c_e * ((1.0 + c1) / (1.0 - c1)).ln(),
            0.0,
            0.0,
        ];
        for i in 0..4 {
            let (mult, e1, e2, e4, _, _) = orbits[i];
            let lp = p[i].ln();
            g[0] += (c_sq / 16.0) * mult * e1 * lp;
            g[1] += (c_sq / 16.0) * mult * e2 * lp;
            g[2] += (c_sq / 16.0) * mult * e4 * lp;
        }
        if (g[0] * g[0] + g[1] * g[1] + g[2] * g[2]).sqrt() < 1e-14 {
            break;
        }
        let mut j_mat = [[0.0_f64; 3]; 3];
        for i in 0..4 {
            let (mult, e1, e2, e4, _, _) = orbits[i];
            let v = [e1, e2, e4];
            let w = (c_sq / 256.0) * mult / p[i];
            for a in 0..3 {
                for b in 0..3 {
                    j_mat[a][b] += w * v[a] * v[b];
                }
            }
        }
        j_mat[0][0] += c_e / (1.0 - c1 * c1);
        let det = j_mat[0][0] * (j_mat[1][1] * j_mat[2][2] - j_mat[1][2] * j_mat[2][1])
            - j_mat[0][1] * (j_mat[1][0] * j_mat[2][2] - j_mat[1][2] * j_mat[2][0])
            + j_mat[0][2] * (j_mat[1][0] * j_mat[2][1] - j_mat[1][1] * j_mat[2][0]);
        let inv = [
            [
                (j_mat[1][1] * j_mat[2][2] - j_mat[1][2] * j_mat[2][1]) / det,
                (j_mat[0][2] * j_mat[2][1] - j_mat[0][1] * j_mat[2][2]) / det,
                (j_mat[0][1] * j_mat[1][2] - j_mat[0][2] * j_mat[1][1]) / det,
            ],
            [
                (j_mat[1][2] * j_mat[2][0] - j_mat[1][0] * j_mat[2][2]) / det,
                (j_mat[0][0] * j_mat[2][2] - j_mat[0][2] * j_mat[2][0]) / det,
                (j_mat[0][2] * j_mat[1][0] - j_mat[0][0] * j_mat[1][2]) / det,
            ],
            [
                (j_mat[1][0] * j_mat[2][1] - j_mat[1][1] * j_mat[2][0]) / det,
                (j_mat[0][1] * j_mat[2][0] - j_mat[0][0] * j_mat[2][1]) / det,
                (j_mat[0][0] * j_mat[1][1] - j_mat[0][1] * j_mat[1][0]) / det,
            ],
        ];
        let d0 = inv[0][0] * g[0] + inv[0][1] * g[1] + inv[0][2] * g[2];
        let d1 = inv[1][0] * g[0] + inv[1][1] * g[1] + inv[1][2] * g[2];
        let d2 = inv[2][0] * g[0] + inv[2][1] * g[1] + inv[2][2] * g[2];
        let mut step = 1.0_f64;
        while step > 1e-6 {
            let nc1 = c1 - step * d0;
            let nc2 = c2 - step * d1;
            let nc4 = c4 - step * d2;
            let ok = nc1.abs() < 1.0
                && orbits
                    .iter()
                    .all(|&(_, e1, e2, e4, _, _)| 1.0 + nc1 * e1 + nc2 * e2 + nc4 * e4 > 1e-12);
            if ok {
                c1 = nc1;
                c2 = nc2;
                c4 = nc4;
                break;
            }
            step *= 0.5;
        }
    }

    let mut p = [0.0_f64; 4];
    for i in 0..4 {
        let (_, e1, e2, e4, _, _) = orbits[i];
        p[i] = (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
    }
    let mut h_mm = c_v + 2.0 * c_e / (1.0 + c1);
    let mut h_mt = 0.0_f64;
    let mut h_tt = 0.0_f64;
    let mut s_sq_ent = 0.0_f64;
    for i in 0..4 {
        let (mult, _, _, _, m1, m3) = orbits[i];
        let w = (c_sq / 256.0) * mult / p[i];
        h_mm += w * m1 * m1;
        h_mt += w * m1 * m3;
        h_tt += w * m3 * m3;
        s_sq_ent += mult * p[i] * p[i].ln();
    }
    let s_e_ent = 2.0 * (0.25 * (1.0 + c1)) * (0.25 * (1.0 + c1)).ln()
        + 2.0 * (0.25 * (1.0 - c1)) * (0.25 * (1.0 - c1)).ln();
    let s_v_ent = -(2.0_f64).ln();
    let beta_f = -0.5 * z * beta * c1 + c_sq * s_sq_ent + c_e * s_e_ent + c_v * s_v_ent;
    let schur = if n_sq > 0.0 {
        h_mm - (h_mt * h_mt) / h_tt
    } else {
        h_mm
    };
    (c1, c2, c4, beta_f, schur)
}

fn cvm_potts3_paramag(beta: f64, z: f64, n_sq: f64) -> (f64, f64, f64) {
    let c_sq = n_sq;
    let c_e = 0.5 * z - 4.0 * n_sq;
    let c_v = 1.0 + 4.0 * n_sq - z;
    let mut configs: Vec<(f64, f64, f64)> = Vec::with_capacity(81);
    for s0 in 0..3 {
        for s1 in 0..3 {
            for s2 in 0..3 {
                for s3 in 0..3 {
                    let ne = ((s0 == s1) as usize
                        + (s1 == s2) as usize
                        + (s2 == s3) as usize
                        + (s3 == s0) as usize) as f64;
                    let f1 = (((s0 == 0) as usize
                        + (s1 == 0) as usize
                        + (s2 == 0) as usize
                        + (s3 == 0) as usize) as f64)
                        / 4.0
                        - 1.0 / 3.0;
                    let e00 = (((s0 == 0 && s1 == 0) as usize
                        + (s1 == 0 && s2 == 0) as usize
                        + (s2 == 0 && s3 == 0) as usize
                        + (s3 == 0 && s0 == 0) as usize) as f64)
                        / 4.0;
                    let e11 = (((s0 == 1 && s1 == 1) as usize
                        + (s1 == 1 && s2 == 1) as usize
                        + (s2 == 1 && s3 == 1) as usize
                        + (s3 == 1 && s0 == 1) as usize
                        + (s0 == 2 && s1 == 2) as usize
                        + (s1 == 2 && s2 == 2) as usize
                        + (s2 == 2 && s3 == 2) as usize
                        + (s3 == 2 && s0 == 2) as usize) as f64)
                        / 4.0;
                    configs.push((ne, f1, e00 - 0.5 * e11));
                }
            }
        }
    }

    let sq_u = |k_val: f64| -> f64 {
        let mut z_sum = 0.0_f64;
        let mut u_sum = 0.0_f64;
        for &(ne, _, _) in &configs {
            let w = (k_val * ne).exp();
            z_sum += w;
            u_sum += w * (ne * 0.25);
        }
        u_sum / z_sum
    };

    let (k_eff, u) = if n_sq == 0.0 {
        let eb = beta.exp();
        (beta, eb / (eb + 2.0))
    } else {
        let mut lo = 0.0_f64;
        let mut hi = beta * 2.0 + 1.0;
        for _ in 0..80 {
            let mid = 0.5 * (lo + hi);
            let u_mid = sq_u(mid);
            let f = 4.0 * c_sq * mid + c_e * (2.0 * u_mid / (1.0 - u_mid)).ln() - 0.5 * z * beta;
            if f < 0.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let k_mid = 0.5 * (lo + hi);
        (k_mid, sq_u(k_mid))
    };

    let mut e11 = 0.0_f64;
    let mut e12 = 0.0_f64;
    let mut e22 = 0.0_f64;
    for a in 0..3 {
        for b in 0..3 {
            let p = if a == b { u / 3.0 } else { (1.0 - u) / 6.0 };
            let f1 = (((a == 0) as usize + (b == 0) as usize) as f64) * 0.5 - 1.0 / 3.0;
            let f2 = ((a == 0 && b == 0) as usize as f64)
                - 0.5 * (((a == 1 && b == 1) as usize + (a == 2 && b == 2) as usize) as f64);
            e11 += p * f1 * f1;
            e12 += p * f1 * f2;
            e22 += p * f2 * f2;
        }
    }
    let det_e = e11 * e22 - e12 * e12;
    let ie = [[e22 / det_e, -e12 / det_e], [-e12 / det_e, e11 / det_e]];

    let schur = if n_sq == 0.0 {
        let h00 = c_e * ie[0][0] + c_v * 4.5;
        let h01 = c_e * ie[0][1];
        let h11 = c_e * ie[1][1];
        h00 - (h01 * h01) / h11
    } else {
        let mut z_sum = 0.0_f64;
        let mut s11 = 0.0_f64;
        let mut s12 = 0.0_f64;
        let mut s22 = 0.0_f64;
        for &(ne, f1, f2) in &configs {
            let w = (k_eff * ne).exp();
            z_sum += w;
            s11 += w * f1 * f1;
            s12 += w * f1 * f2;
            s22 += w * f2 * f2;
        }
        let c11 = s11 / z_sum;
        let c12 = s12 / z_sum;
        let c22 = s22 / z_sum;
        let det_sq = c11 * c22 - c12 * c12;
        let isq = [[c22 / det_sq, -c12 / det_sq], [-c12 / det_sq, c11 / det_sq]];
        let h00 = c_sq * isq[0][0] + c_e * ie[0][0] + c_v * 4.5;
        let h01 = c_sq * isq[0][1] + c_e * ie[0][1];
        let h11 = c_sq * isq[1][1] + c_e * ie[1][1];
        h00 - (h01 * h01) / h11
    };

    (k_eff, u, schur)
}

fn solve_potts3_beta_u_tree(b: usize) -> f64 {
    let bf = b as f64;
    let mut lo = 0.05_f64;
    let mut hi = ((bf + 2.0) / (bf - 1.0)).ln();
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let w = mid.exp();
        let mut r = 100.0_f64;
        for _ in 0..300 {
            let nr = ((w * r + 2.0) / (r + w + 1.0)).powi(b as i32);
            if (nr - r).abs() < 1e-13 {
                r = nr;
                break;
            }
            r = nr;
        }
        if r > 1.0 + 1e-6 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    0.5 * (lo + hi)
}

fn run_part2_loopy_kms_bounds() -> LoopyKmsBoundsReport {
    let delta_wall = 24usize;
    let dual_branching = 23usize;
    let mu_dfs = (4 * delta_wall) as f64; // 96.0
    let mu_fc = 24.0_f64 * (24.0_f64 / 23.0_f64).powi(23); // 63.87480284733071
    // Known {3,4,3,4} dual-graph edge-isoperimetric lower constant (Peierls ray-exit k < n
    // and minimum cutset area n_0 = 24 only require hyperbolic Cheeger h_E({3,4,3,4}) >= 1).
    let h_edge_lower = 12.55_f64;

    let r_target = 0.75_f64; // 3/4 -> exact tail bound 112 * (3/4)^24 = 0.11240... < 1/8
    let tail_sum = r_target.powi(24) * (25.0 - 24.0 * r_target) / ((1.0 - r_target).powi(2));
    let theta_perc_lo = 1.0 - tail_sum;

    let q_dfs = r_target / mu_dfs; // 1 / 128
    let q_fc = r_target / mu_fc;
    let p_dual = 22.0_f64 / 23.0_f64;

    // Ising q = 2: 1 - p_eff = 2 / (e^{2 beta} + 1) => beta = (1/2) ln(2/q - 1)
    let b_u_ising = (1.0_f64 / 23.0_f64).atanh();
    let b_sg_ising = (1.0_f64 / (23.0_f64).sqrt()).atanh();
    let ising_peierls = PeierlsModelBound {
        q_states: 2,
        beta_u_tree: b_u_ising,
        beta_lin_tree: b_u_ising,
        beta_sg_tree: b_sg_ising,
        beta_dual_unique: p_dual.atanh(),
        beta_peierls_fc: 0.5 * (2.0 / q_fc - 1.0).ln(),
        beta_peierls_dfs: 0.5 * (2.0 / q_dfs - 1.0).ln(), // (1/2) ln(255)
        peierls_tail_sum_at_dfs: tail_sum,
        theta_perc_lower_at_dfs: theta_perc_lo,
        two_point_free_lower_at_dfs: 0.5 * theta_perc_lo * theta_perc_lo,
    };

    // Potts q = 3: 1 - p_eff = 3 / (e^beta + 2) => beta = ln(3/q - 2)
    let b_u_potts3 = solve_potts3_beta_u_tree(23);
    let b_lin_potts3 = (25.0_f64 / 22.0_f64).ln();
    let b_sg_potts3 = (((23.0_f64).sqrt() + 2.0) / ((23.0_f64).sqrt() - 1.0)).ln();
    let potts3_peierls = PeierlsModelBound {
        q_states: 3,
        beta_u_tree: b_u_potts3,
        beta_lin_tree: b_lin_potts3,
        beta_sg_tree: b_sg_potts3,
        beta_dual_unique: (3.0 / (1.0 - p_dual) - 2.0).ln(), // ln(68)
        beta_peierls_fc: (3.0 / q_fc - 2.0).ln(),
        beta_peierls_dfs: (3.0 / q_dfs - 2.0).ln(), // ln(382)
        peierls_tail_sum_at_dfs: tail_sum,
        theta_perc_lower_at_dfs: theta_perc_lo,
        two_point_free_lower_at_dfs: (2.0 / 3.0) * theta_perc_lo * theta_perc_lo,
    };

    // Bisect 4-cycle Kikuchi CVM critical points on Z^2 and {3,4,3,4}
    let bisect_ising = |z: f64, n_sq: f64, mut lo: f64, mut hi: f64| -> f64 {
        for _ in 0..70 {
            let mid = 0.5 * (lo + hi);
            if cvm_ising_paramag(mid, z, n_sq).4 > 0.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        0.5 * (lo + hi)
    };
    let bisect_potts3 = |z: f64, n_sq: f64, mut lo: f64, mut hi: f64| -> f64 {
        for _ in 0..70 {
            let mid = 0.5 * (lo + hi);
            if cvm_potts3_paramag(mid, z, n_sq).2 > 0.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        0.5 * (lo + hi)
    };

    let z2_ising_bethe_beta_c = (1.0_f64 / 3.0_f64).atanh();
    let z2_ising_cvm_beta_c = bisect_ising(4.0, 1.0, 0.35, 0.45);
    let z2_ising_exact_beta_c = 0.5 * (1.0 + 2.0_f64.sqrt()).ln();

    let z2_potts3_bethe_beta_lin = (5.0_f64 / 2.0_f64).ln();
    let z2_potts3_cvm_beta_lin = bisect_potts3(4.0, 1.0, 0.85, 1.10);
    let z2_potts3_exact_beta_c = (1.0 + 3.0_f64.sqrt()).ln();

    let honeycomb_ising_cvm_beta_c = bisect_ising(24.0, 24.0, 0.040, 0.050);
    let honeycomb_potts3_cvm_beta_lin = bisect_potts3(24.0, 24.0, 0.110, 0.140);

    let betas = [0.010_f64, 0.020, 0.030, 0.040, 0.0435];
    let mut cvm_curve = Vec::with_capacity(betas.len());
    for &b in &betas {
        let c1_bethe = b.tanh();
        let f_bethe = -12.0 * b * c1_bethe
            + 12.0
                * (2.0 * (0.25 * (1.0 + c1_bethe)) * (0.25 * (1.0 + c1_bethe)).ln()
                    + 2.0 * (0.25 * (1.0 - c1_bethe)) * (0.25 * (1.0 - c1_bethe)).ln())
            + 23.0 * (2.0_f64).ln();
        let (c1_cvm, c2_cvm, _, f_cvm, _) = cvm_ising_paramag(b, 24.0, 24.0);
        let eb = b.exp();
        let u_bethe = eb / (eb + 2.0);
        let (_, u_cvm, _) = cvm_potts3_paramag(b, 24.0, 24.0);
        cvm_curve.push(CvmComparisonPoint {
            beta: b,
            ising_c1_bethe: c1_bethe,
            ising_c1_cvm: c1_cvm,
            ising_c2_cvm: c2_cvm,
            ising_f_bethe: f_bethe,
            ising_f_cvm: f_cvm,
            potts3_u_bethe: u_bethe,
            potts3_u_cvm: u_cvm,
        });
    }

    LoopyKmsBoundsReport {
        delta_wall,
        dual_branching,
        mu_dfs,
        mu_fc,
        h_edge_lower,
        ising_peierls,
        potts3_peierls,
        cvm_mobius_sq: 24,
        cvm_mobius_edge: -84,
        cvm_mobius_vert: 73,
        z2_ising_bethe_beta_c,
        z2_ising_cvm_beta_c,
        z2_ising_exact_beta_c,
        z2_potts3_bethe_beta_lin,
        z2_potts3_cvm_beta_lin,
        z2_potts3_exact_beta_c,
        honeycomb_ising_bethe_beta_u: b_u_ising,
        honeycomb_ising_cvm_beta_c,
        honeycomb_potts3_bethe_beta_lin: b_lin_potts3,
        honeycomb_potts3_cvm_beta_lin,
        cvm_curve,
    }
}

// =================================================================================================
// 3. PART 3: COMPACT BOUNDARYLESS {3,4,3,4} QUOTIENTS (M_64, M_512) VS FLAT D_4 MONTE CARLO
// =================================================================================================

const M512_EXT: [usize; 24] = [
    5, 1, 0, 1, 4, 6, 5, 6, 0, 3, 7, 4, 7, 7, 4, 2, 1, 7, 7, 4, 1, 6, 7, 6,
];

fn d4_roots_24() -> [[i32; 4]; 24] {
    let mut roots = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1i32, 1i32] {
                for &sj in &[-1i32, 1i32] {
                    roots[idx][i] = si;
                    roots[idx][j] = sj;
                    idx += 1;
                }
            }
        }
    }
    roots
}

fn d4_to_basis(x: [i32; 4]) -> [i32; 4] {
    let b3 = (x[0] + x[1] + x[2] + x[3]).div_euclid(2);
    let b0 = x[0] - b3;
    let b1 = x[1] - b3;
    let b2 = x[2] - b3;
    [b0, b1, b2, b3]
}

struct SpinGraph {
    name: String,
    n_sites: usize,
    neighbors: Vec<[usize; 24]>,
    antipode: Vec<usize>,
    antipode_distance: usize,
    triangles: usize,
    ridge_four_cycles_per_site: usize,
    total_ridge_four_cycles: usize,
    total_four_cycles_per_site: usize,
    unique_dist2_neighbors: usize,
    injectivity_radius_3434: usize,
    max_nontriv_eig: i32,
    spectral_gap: f64,
    is_cover_of_m64: bool,
}

fn count_local_four_cycles_and_dist2(neighbors: &[[usize; 24]], dist: &[usize]) -> (usize, usize) {
    let n = neighbors.len();
    let mut common = vec![0usize; n];
    for &u in &neighbors[0] {
        for &w in &neighbors[u] {
            if w != 0 {
                common[w] += 1;
            }
        }
    }
    let total_four_cycles: usize = common.iter().map(|&c| c * c.saturating_sub(1) / 2).sum();
    let unique_dist2 = dist.iter().filter(|&&d| d == 2).count();
    (total_four_cycles, unique_dist2)
}

fn verify_and_build_cayley_graph(name: &str, dim: usize, colors: &[usize; 24]) -> SpinGraph {
    let n = 1usize << dim;
    let roots = d4_roots_24();
    let mut neighbors = vec![[0usize; 24]; n];
    for g in 0..n {
        for a in 0..24 {
            neighbors[g][a] = g ^ colors[a];
        }
    }

    // Verify 0 self-loops, 0 parallel edges, exact involution, 0 triangles
    for g in 0..n {
        for a in 0..24 {
            let nb = neighbors[g][a];
            assert_ne!(nb, g);
            assert_eq!(neighbors[nb][a], g);
            for b in (a + 1)..24 {
                assert_ne!(neighbors[g][a], neighbors[g][b]);
            }
        }
    }
    let mut triangles = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            let ab = colors[a] ^ colors[b];
            for c in (b + 1)..24 {
                if ab == colors[c] {
                    triangles += 1;
                }
            }
        }
    }

    // Count verified commuting ridge-labeled 4-cycles per site (r_a . r_b = 1).
    // Note: in abelian Z_2^dim ALL C(24,2)=276 generator pairs commute plus accidental 4-tuples,
    // so total undirected 4-cycles per vertex vastly exceed 96 (injectivity radius = 1).
    let mut comm_pairs = Vec::new();
    for a in 0..24 {
        for b in (a + 1)..24 {
            let dot = roots[a][0] * roots[b][0]
                + roots[a][1] * roots[b][1]
                + roots[a][2] * roots[b][2]
                + roots[a][3] * roots[b][3];
            if dot == 1 {
                comm_pairs.push((a, b));
            }
        }
    }
    assert_eq!(comm_pairs.len(), 96);
    for &(a, b) in &comm_pairs {
        let ga = neighbors[0][a];
        let gb = neighbors[0][b];
        let gab = neighbors[ga][b];
        let gba = neighbors[gb][a];
        assert_eq!(gab, gba);
        assert_ne!(gab, 0);
    }

    // Exact character spectrum on Z_2^dim (skipping chi=0 and bipartite chi=1)
    let mut max_nontriv_eig = 0i32;
    for chi in 2..n {
        let mut s = 0i32;
        for &c in colors {
            let par = (chi & c).count_ones() & 1;
            s += if par == 1 { -1 } else { 1 };
        }
        if s.abs() > max_nontriv_eig {
            max_nontriv_eig = s.abs();
        }
    }
    let spectral_gap = (24.0 - (max_nontriv_eig as f64)) / 24.0;

    // Exact BFS from 0 to find maximum-distance antipode shift and unique dist-2 count
    let mut dist = vec![usize::MAX; n];
    dist[0] = 0;
    let mut q = vec![0usize];
    let mut head = 0usize;
    while head < q.len() {
        let u = q[head];
        head += 1;
        for &v in &neighbors[u] {
            if dist[v] == usize::MAX {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    assert_eq!(q.len(), n, "Graph must be connected");
    let (total_four_cycles_per_site, unique_dist2_neighbors) =
        count_local_four_cycles_and_dist2(&neighbors, &dist);
    let injectivity_radius_3434 = if triangles == 0 {
        if unique_dist2_neighbors == 456 && total_four_cycles_per_site == 96 {
            2
        } else {
            1
        }
    } else {
        0
    };

    let mut max_d = 0usize;
    let mut anti_shift = 0usize;
    for u in 0..n {
        if dist[u] > max_d {
            max_d = dist[u];
            anti_shift = u;
        }
    }
    let antipode: Vec<usize> = (0..n).map(|g| g ^ anti_shift).collect();

    let is_cover_of_m64 = dim >= 6
        && (0..24).all(|a| (colors[a] % 64) == (2 * a + 1));

    SpinGraph {
        name: name.to_string(),
        n_sites: n,
        neighbors,
        antipode,
        antipode_distance: max_d,
        triangles,
        ridge_four_cycles_per_site: 96,
        total_ridge_four_cycles: (n * 96) / 4,
        total_four_cycles_per_site,
        unique_dist2_neighbors,
        injectivity_radius_3434,
        max_nontriv_eig,
        spectral_gap,
        is_cover_of_m64,
    }
}

fn build_d4_flat_graph(l: usize) -> SpinGraph {
    let li = l as i32;
    let n = l * l * l * l;
    let roots = d4_roots_24();
    let roots_basis: Vec<[i32; 4]> = roots.iter().map(|&r| d4_to_basis(r)).collect();
    let encode = |c: [i32; 4]| -> usize {
        let c0 = c[0].rem_euclid(li) as usize;
        let c1 = c[1].rem_euclid(li) as usize;
        let c2 = c[2].rem_euclid(li) as usize;
        let c3 = c[3].rem_euclid(li) as usize;
        (((c0 * l + c1) * l + c2) * l) + c3
    };
    let mut neighbors = vec![[0usize; 24]; n];
    let mut antipode = vec![0usize; n];
    for c0 in 0..li {
        for c1 in 0..li {
            for c2 in 0..li {
                for c3 in 0..li {
                    let u = encode([c0, c1, c2, c3]);
                    antipode[u] = encode([c0 + li / 2, c1 + li / 2, c2 + li / 2, c3 + li / 2]);
                    for (k, r) in roots_basis.iter().enumerate() {
                        neighbors[u][k] = encode([c0 + r[0], c1 + r[1], c2 + r[2], c3 + r[3]]);
                    }
                }
            }
        }
    }
    // Dynamic triangle count per site
    let mut is_nb0 = vec![false; n];
    for &u in &neighbors[0] {
        is_nb0[u] = true;
    }
    let mut tri_twice = 0usize;
    for &u in &neighbors[0] {
        for &v in &neighbors[u] {
            if is_nb0[v] {
                tri_twice += 1;
            }
        }
    }
    let triangles = tri_twice / 2;

    // Exact 4D DFT spectrum over (Z / L Z)^4 \ {0}
    let two_pi_over_l = 2.0 * std::f64::consts::PI / (l as f64);
    let mut max_nontriv_eig = 0i32;
    for k0 in 0..li {
        for k1 in 0..li {
            for k2 in 0..li {
                for k3 in 0..li {
                    if k0 == 0 && k1 == 0 && k2 == 0 && k3 == 0 {
                        continue;
                    }
                    let mut sum = 0.0_f64;
                    for r in &roots_basis {
                        let dot = (k0 * r[0] + k1 * r[1] + k2 * r[2] + k3 * r[3]) as f64;
                        sum += (two_pi_over_l * dot).cos();
                    }
                    let ev = sum.abs().round() as i32;
                    if ev > max_nontriv_eig {
                        max_nontriv_eig = ev;
                    }
                }
            }
        }
    }
    let spectral_gap = (24.0 - (max_nontriv_eig as f64)) / 24.0;

    // BFS distance to antipode[0] and exact dist-2 / 4-cycle count
    let mut dist = vec![usize::MAX; n];
    dist[0] = 0;
    let mut q = vec![0usize];
    let mut head = 0usize;
    while head < q.len() {
        let u = q[head];
        head += 1;
        for &v in &neighbors[u] {
            if dist[v] == usize::MAX {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    let anti_d = dist[antipode[0]];
    let (total_four_cycles_per_site, unique_dist2_neighbors) =
        count_local_four_cycles_and_dist2(&neighbors, &dist);

    SpinGraph {
        name: "d4_flat_256".to_string(),
        n_sites: n,
        neighbors,
        antipode,
        antipode_distance: anti_d,
        triangles,
        ridge_four_cycles_per_site: 0,
        total_ridge_four_cycles: 0,
        total_four_cycles_per_site,
        unique_dist2_neighbors,
        injectivity_radius_3434: 0,
        max_nontriv_eig,
        spectral_gap,
        is_cover_of_m64: false,
    }
}

/// Madras-Sokal automatic-window integrated autocorrelation time `tau_int >= 0.5`.
fn madras_sokal_tau_int(series: &[f64]) -> (f64, f64) {
    let n = series.len();
    if n < 4 {
        return (0.5, 0.0);
    }
    let nf = n as f64;
    let mean = series.iter().sum::<f64>() / nf;
    let mut c0 = 0.0_f64;
    for &x in series {
        let d = x - mean;
        c0 += d * d;
    }
    c0 /= nf;
    if c0 <= 1e-18 {
        return (0.5, 0.0);
    }
    let mut tau = 0.5_f64;
    let max_lag = (n / 3).min(40);
    for lag in 1..=max_lag {
        let mut ct = 0.0_f64;
        for i in 0..(n - lag) {
            ct += (series[i] - mean) * (series[i + lag] - mean);
        }
        let rho = (ct / ((n - lag) as f64)) / c0;
        if rho <= 0.0 {
            break;
        }
        tau += rho;
        if (lag as f64) >= 5.0 * tau {
            break;
        }
    }
    let se = ((2.0 * tau * c0) / nf).sqrt();
    (tau, se)
}

#[derive(Clone, Debug)]
struct McBetaPoint {
    beta: f64,
    mean_abs_m: f64,
    err_abs_m: f64,
    susceptibility: f64,
    err_susceptibility: f64,
    binder_u4: f64,
    err_binder_u4: f64,
    antipode_corr: f64,
    err_antipode_corr: f64,
    mean_tau_int: f64,
    bethe23_free_corr_at_d: f64,
}

#[derive(Clone, Debug)]
struct GraphMcSweep {
    graph_name: String,
    n_sites: usize,
    q_states: usize,
    antipode_distance: usize,
    triangles: usize,
    ridge_four_cycles_per_site: usize,
    total_ridge_four_cycles: usize,
    total_four_cycles_per_site: usize,
    unique_dist2_neighbors: usize,
    injectivity_radius_3434: usize,
    max_nontriv_eig: i32,
    spectral_gap: f64,
    is_cover_of_m64: bool,
    peak_susc_beta: f64,
    peak_susc_value: f64,
    points: Vec<McBetaPoint>,
}

fn run_graph_mc_sweep(
    graph: &SpinGraph,
    q_states: usize,
    betas: &[f64],
    n_chains: usize,
    therm_sweeps: usize,
    meas_sweeps: usize,
    stream_base: u64,
) -> GraphMcSweep {
    let n = graph.n_sites;
    let nf = n as f64;
    let mut spins = vec![0u8; n];
    let mut stack: Vec<usize> = Vec::with_capacity(n);
    let mut in_cluster = vec![0u32; n];
    let mut cl_stamp = 0u32;
    let mut points = Vec::with_capacity(betas.len());

    let mut m_series = vec![0.0_f64; meas_sweeps];
    let mut c_series = vec![0.0_f64; meas_sweeps];

    for (bi, &beta) in betas.iter().enumerate() {
        let p_add = if q_states == 2 {
            1.0 - (-2.0 * beta).exp()
        } else {
            1.0 - (-beta).exp()
        };
        // Precompute exact exp(-beta * de) lookup tables for Metropolis inner loop
        let mut ising_exp = [0.0_f64; 49];
        for de in 1..=48 {
            ising_exp[de] = (-(beta * (de as f64))).exp();
        }
        let mut potts_exp = [0.0_f64; 25];
        for de in 1..=24 {
            potts_exp[de] = (-(beta * (de as f64))).exp();
        }

        let mut chain_m = Vec::with_capacity(n_chains);
        let mut chain_chi = Vec::with_capacity(n_chains);
        let mut chain_u4 = Vec::with_capacity(n_chains);
        let mut chain_corr = Vec::with_capacity(n_chains);
        let mut chain_m_se2 = 0.0_f64;
        let mut chain_c_se2 = 0.0_f64;
        let mut tau_sum = 0.0_f64;

        for ch in 0..n_chains {
            let mut rng = DetRng::from_stream(
                BASE_SEED,
                stream_base + (bi as u64) * 31 + (ch as u64) * 7,
            );
            // Alternate hot (even chains) and cold (odd chains) initializations for convergence check
            if ch % 2 == 0 {
                for s in &mut spins {
                    *s = rng.next_usize(q_states) as u8;
                }
            } else {
                spins.fill(0);
            }

            let total_sweeps = therm_sweeps + meas_sweeps;
            let mut m1_sum = 0.0_f64;
            let mut m2_sum = 0.0_f64;
            let mut m4_sum = 0.0_f64;
            let mut corr_sum = 0.0_f64;

            for sweep in 0..total_sweeps {
                // 1. Sequential Metropolis sweep
                if q_states == 2 {
                    for u in 0..n {
                        let su = if spins[u] == 0 { 1i32 } else { -1i32 };
                        let mut nb_sum = 0i32;
                        for &v in &graph.neighbors[u] {
                            nb_sum += if spins[v] == 0 { 1 } else { -1 };
                        }
                        let de = 2 * su * nb_sum;
                        if de <= 0 || rng.next_unit() < ising_exp[de as usize] {
                            spins[u] ^= 1;
                        }
                    }
                } else {
                    for u in 0..n {
                        let old_s = spins[u];
                        let prop_s = (old_s + 1 + (rng.next_usize(2) as u8)) % 3;
                        let mut same_old = 0i32;
                        let mut same_new = 0i32;
                        for &v in &graph.neighbors[u] {
                            let sv = spins[v];
                            if sv == old_s {
                                same_old += 1;
                            } else if sv == prop_s {
                                same_new += 1;
                            }
                        }
                        let de = same_old - same_new;
                        if de <= 0 || rng.next_unit() < potts_exp[de as usize] {
                            spins[u] = prop_s;
                        }
                    }
                }

                // 2. Single Wolff cluster update per Metropolis sweep to suppress critical slowing down
                {
                    let seed = rng.next_usize(n);
                    let old_s = spins[seed];
                    let new_s = if q_states == 2 {
                        old_s ^ 1
                    } else {
                        (old_s + 1 + (rng.next_usize(2) as u8)) % 3
                    };
                    cl_stamp = cl_stamp.wrapping_add(1);
                    stack.clear();
                    in_cluster[seed] = cl_stamp;
                    spins[seed] = new_s;
                    stack.push(seed);
                    while let Some(u) = stack.pop() {
                        for &v in &graph.neighbors[u] {
                            if in_cluster[v] != cl_stamp
                                && spins[v] == old_s
                                && rng.next_unit() < p_add
                            {
                                in_cluster[v] = cl_stamp;
                                spins[v] = new_s;
                                stack.push(v);
                            }
                        }
                    }
                }

                if sweep >= therm_sweeps {
                    let m_idx = sweep - therm_sweeps;
                    let (abs_m, ac) = if q_states == 2 {
                        let mut mag = 0i32;
                        let mut corr = 0i32;
                        for u in 0..n {
                            let su = if spins[u] == 0 { 1 } else { -1 };
                            let sa = if spins[graph.antipode[u]] == 0 { 1 } else { -1 };
                            mag += su;
                            corr += su * sa;
                        }
                        ((mag.abs() as f64) / nf, (corr as f64) / nf)
                    } else {
                        let mut c0 = 0i32;
                        let mut c1 = 0i32;
                        let mut c2 = 0i32;
                        let mut same = 0i32;
                        for u in 0..n {
                            match spins[u] {
                                0 => c0 += 1,
                                1 => c1 += 1,
                                _ => c2 += 1,
                            }
                            if spins[u] == spins[graph.antipode[u]] {
                                same += 1;
                            }
                        }
                        // Exact 2D Potts order parameter magnitude |m| in [0, 1]
                        let re = (c0 as f64) - 0.5 * ((c1 + c2) as f64);
                        let im = 0.866_025_403_784_438_6_f64 * ((c1 - c2) as f64);
                        let abs_m = (re * re + im * im).sqrt() / nf;
                        let ac = (1.5 * (same as f64) / nf) - 0.5;
                        (abs_m, ac)
                    };
                    let m2 = abs_m * abs_m;
                    m1_sum += abs_m;
                    m2_sum += m2;
                    m4_sum += m2 * m2;
                    corr_sum += ac;
                    m_series[m_idx] = abs_m;
                    c_series[m_idx] = ac;
                }
            }

            let mf = meas_sweeps as f64;
            let m1 = m1_sum / mf;
            let m2 = m2_sum / mf;
            let m4 = m4_sum / mf;
            let chi = nf * (m2 - m1 * m1).max(0.0);
            let u4 = if m2 > 1e-15 {
                if q_states == 2 {
                    1.0 - m4 / (3.0 * m2 * m2)
                } else {
                    1.0 - m4 / (2.0 * m2 * m2)
                }
            } else {
                0.0
            };
            let (tau_m, se_m) = madras_sokal_tau_int(&m_series);
            let (_, se_c) = madras_sokal_tau_int(&c_series);
            tau_sum += tau_m;
            chain_m_se2 += se_m * se_m;
            chain_c_se2 += se_c * se_c;
            chain_m.push(m1);
            chain_chi.push(chi);
            chain_u4.push(u4);
            chain_corr.push(corr_sum / mf);
        }

        let mean_and_sem = |vals: &[f64]| -> (f64, f64) {
            let k = vals.len() as f64;
            let mu = vals.iter().sum::<f64>() / k;
            let var = vals.iter().map(|&v| (v - mu) * (v - mu)).sum::<f64>() / (k - 1.0).max(1.0);
            (mu, (var / k).sqrt())
        };
        let (mean_abs_m, sem_m) = mean_and_sem(&chain_m);
        let (susceptibility, err_susceptibility) = mean_and_sem(&chain_chi);
        let (binder_u4, err_binder_u4) = mean_and_sem(&chain_u4);
        let (antipode_corr, sem_c) = mean_and_sem(&chain_corr);
        let ms_quad_m = chain_m_se2.sqrt() / (n_chains as f64);
        let ms_quad_c = chain_c_se2.sqrt() / (n_chains as f64);
        let theta_b23 = if q_states == 2 {
            beta.tanh()
        } else {
            let eb = beta.exp();
            (eb - 1.0) / (eb + 2.0)
        };
        points.push(McBetaPoint {
            beta,
            mean_abs_m,
            err_abs_m: sem_m.max(ms_quad_m),
            susceptibility,
            err_susceptibility,
            binder_u4,
            err_binder_u4,
            antipode_corr,
            err_antipode_corr: sem_c.max(ms_quad_c),
            mean_tau_int: tau_sum / (n_chains as f64),
            bethe23_free_corr_at_d: theta_b23.powi(graph.antipode_distance as i32),
        });
    }

    let mut peak_susc_beta = betas[0];
    let mut peak_susc_value = -1.0_f64;
    for pt in &points {
        if pt.susceptibility > peak_susc_value {
            peak_susc_value = pt.susceptibility;
            peak_susc_beta = pt.beta;
        }
    }

    GraphMcSweep {
        graph_name: graph.name.clone(),
        n_sites: graph.n_sites,
        q_states,
        antipode_distance: graph.antipode_distance,
        triangles: graph.triangles,
        ridge_four_cycles_per_site: graph.ridge_four_cycles_per_site,
        total_ridge_four_cycles: graph.total_ridge_four_cycles,
        total_four_cycles_per_site: graph.total_four_cycles_per_site,
        unique_dist2_neighbors: graph.unique_dist2_neighbors,
        injectivity_radius_3434: graph.injectivity_radius_3434,
        max_nontriv_eig: graph.max_nontriv_eig,
        spectral_gap: graph.spectral_gap,
        is_cover_of_m64: graph.is_cover_of_m64,
        peak_susc_beta,
        peak_susc_value,
        points,
    }
}

#[derive(Clone, Debug)]
struct BinderCrossingReport {
    point_low_beta: f64,
    point_high_beta: f64,
    resolved_low_beta: f64,
    resolved_high_beta: f64,
    diff_at_resolved_low: f64,
    err_at_resolved_low: f64,
    z_at_resolved_low: f64,
    diff_at_resolved_high: f64,
    err_at_resolved_high: f64,
    z_at_resolved_high: f64,
    statistically_resolved: bool,
}

#[derive(Clone, Debug)]
struct CompactQuotientMcReport {
    beta_f_exact_analytic_pinch_open: bool,
    non_abelian_radius2_quotient_open: bool,
    ising_sweeps: Vec<GraphMcSweep>,
    potts3_sweeps: Vec<GraphMcSweep>,
    ising_binder_crossing: BinderCrossingReport,
    potts3_binder_crossing: BinderCrossingReport,
    ising_binder_crossing_low_beta: f64,
    ising_binder_crossing_high_beta: f64,
    potts3_binder_crossing_low_beta: f64,
    potts3_binder_crossing_high_beta: f64,
    m512_ising_peierls_sat_m: f64,
    m512_ising_peierls_sat_corr: f64,
}

fn analyze_binder_crossing(small: &GraphMcSweep, large: &GraphMcSweep) -> BinderCrossingReport {
    let n = small.points.len();
    let mut point_lo_idx = 0usize;
    let mut point_hi_idx = n - 1;
    for j in 0..(n - 1) {
        let d0 = large.points[j].binder_u4 - small.points[j].binder_u4;
        let d1 = large.points[j + 1].binder_u4 - small.points[j + 1].binder_u4;
        if d0 <= 0.0 && d1 >= 0.0 {
            point_lo_idx = j;
            point_hi_idx = j + 1;
            break;
        }
    }
    let point_low_beta = small.points[point_lo_idx].beta;
    let point_high_beta = small.points[point_hi_idx].beta;

    // Statistically resolved > 2 sigma bracket:
    // Find the tightest pair (lo_idx < hi_idx) with z(lo_idx) < -2.0 and z(hi_idx) > +2.0
    let mut diffs = Vec::with_capacity(n);
    let mut errs = Vec::with_capacity(n);
    let mut zs = Vec::with_capacity(n);
    for j in 0..n {
        let d = large.points[j].binder_u4 - small.points[j].binder_u4;
        let e = (large.points[j].err_binder_u4.powi(2) + small.points[j].err_binder_u4.powi(2)).sqrt();
        let z = if e > 1e-15 { d / e } else if d > 0.0 { 1e9 } else if d < 0.0 { -1e9 } else { 0.0 };
        diffs.push(d);
        errs.push(e);
        zs.push(z);
    }

    let mut best_lo: Option<usize> = None;
    let mut best_hi: Option<usize> = None;
    for j in 0..n {
        if zs[j] < -2.0 {
            best_lo = Some(j);
        }
        if best_lo.is_some() && best_hi.is_none() && zs[j] > 2.0 {
            best_hi = Some(j);
            break;
        }
    }

    if let (Some(li), Some(hi)) = (best_lo, best_hi) {
        BinderCrossingReport {
            point_low_beta,
            point_high_beta,
            resolved_low_beta: small.points[li].beta,
            resolved_high_beta: small.points[hi].beta,
            diff_at_resolved_low: diffs[li],
            err_at_resolved_low: errs[li],
            z_at_resolved_low: zs[li],
            diff_at_resolved_high: diffs[hi],
            err_at_resolved_high: errs[hi],
            z_at_resolved_high: zs[hi],
            statistically_resolved: true,
        }
    } else {
        BinderCrossingReport {
            point_low_beta,
            point_high_beta,
            resolved_low_beta: point_low_beta,
            resolved_high_beta: point_high_beta,
            diff_at_resolved_low: diffs[point_lo_idx],
            err_at_resolved_low: errs[point_lo_idx],
            z_at_resolved_low: zs[point_lo_idx],
            diff_at_resolved_high: diffs[point_hi_idx],
            err_at_resolved_high: errs[point_hi_idx],
            z_at_resolved_high: zs[point_hi_idx],
            statistically_resolved: false,
        }
    }
}

fn run_part3_compact_quotient_mc(smoke: bool) -> CompactQuotientMcReport {
    let mut c64 = [0usize; 24];
    let mut c512 = [0usize; 24];
    for a in 0..24 {
        c64[a] = 2 * a + 1;
        c512[a] = (2 * a + 1) | (M512_EXT[a] << 6);
    }
    let g_m64 = verify_and_build_cayley_graph("m64_3434", 6, &c64);
    let g_m512 = verify_and_build_cayley_graph("m512_3434", 9, &c512);
    let g_d4 = build_d4_flat_graph(4);

    let n_chains = if smoke { 4usize } else { 8usize };
    let therm = if smoke { 20usize } else { 30usize };
    let meas = if smoke { 60usize } else { 150usize };

    let betas_ising = [0.025_f64, 0.040, 0.044, 0.050, 0.065, 0.120, 0.250];
    let betas_potts = [0.070_f64, 0.105, 0.120, 0.130, 0.155, 0.220, 0.600];

    let ising_m64 = run_graph_mc_sweep(&g_m64, 2, &betas_ising, n_chains, therm, meas, 10_000);
    let ising_m512 = run_graph_mc_sweep(&g_m512, 2, &betas_ising, n_chains, therm, meas, 20_000);
    let ising_d4 = run_graph_mc_sweep(&g_d4, 2, &betas_ising, n_chains, therm, meas, 30_000);

    let potts_m64 = run_graph_mc_sweep(&g_m64, 3, &betas_potts, n_chains, therm, meas, 40_000);
    let potts_m512 = run_graph_mc_sweep(&g_m512, 3, &betas_potts, n_chains, therm, meas, 50_000);
    let potts_d4 = run_graph_mc_sweep(&g_d4, 3, &betas_potts, n_chains, therm, meas, 60_000);

    // Direct saturation verification above beta_Peierls = 2.7706 on M_512
    let sat_m512 = run_graph_mc_sweep(&g_m512, 2, &[2.80_f64], 2, 16, 24, 70_000);

    let ising_binder_crossing = analyze_binder_crossing(&ising_m64, &ising_m512);
    let potts3_binder_crossing = analyze_binder_crossing(&potts_m64, &potts_m512);
    let ising_lo = ising_binder_crossing.resolved_low_beta;
    let ising_hi = ising_binder_crossing.resolved_high_beta;
    let potts_lo = potts3_binder_crossing.resolved_low_beta;
    let potts_hi = potts3_binder_crossing.resolved_high_beta;

    CompactQuotientMcReport {
        beta_f_exact_analytic_pinch_open: true,
        non_abelian_radius2_quotient_open: true,
        ising_sweeps: vec![ising_m64, ising_m512, ising_d4],
        potts3_sweeps: vec![potts_m64, potts_m512, potts_d4],
        ising_binder_crossing,
        potts3_binder_crossing,
        ising_binder_crossing_low_beta: ising_lo,
        ising_binder_crossing_high_beta: ising_hi,
        potts3_binder_crossing_low_beta: potts_lo,
        potts3_binder_crossing_high_beta: potts_hi,
        m512_ising_peierls_sat_m: sat_m512.points[0].mean_abs_m,
        m512_ising_peierls_sat_corr: sat_m512.points[0].antipode_corr,
    }
}

// =================================================================================================
// 4. DETERMINISTIC JSON SERIALIZER (ZERO EXTERNAL CRATES)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "null".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn serialize_poly_sweep(r: &PolyCodeSweepReport) -> String {
    let pts: Vec<String> = r
        .points
        .iter()
        .map(|p| {
            format!(
                "{{\"pNoise\":{},\"trials\":{},\"failures\":{},\"failRate\":{},\"wilsonLow\":{},\"wilsonHigh\":{},\"meanRawMeasRate\":{},\"meanResidualMeasRate\":{}}}",
                fmt_f64(p.p_noise),
                p.trials,
                p.failures,
                fmt_f64(p.fail_rate),
                fmt_f64(p.wilson_low),
                fmt_f64(p.wilson_high),
                fmt_f64(p.mean_raw_meas_rate),
                fmt_f64(p.mean_residual_meas_rate),
            )
        })
        .collect();
    format!(
        "{{\"name\":\"{}\",\"m\":{},\"kCl\":{},\"nData\":{},\"kLogical\":{},\"rate\":{},\"mZ\":{},\"mX\":{},\"rZ\":{},\"rX\":{},\"dXExact\":{},\"dZExact\":{},\"dOverSqrtN\":{},\"maxRwHz\":{},\"maxRwHx\":{},\"maxRwMz\":{},\"maxRwMx\":{},\"cssOrthViolations\":{},\"metaZOrthViolations\":{},\"metaXOrthViolations\":{},\"logicalZOrthViolations\":{},\"logicalXOrthViolations\":{},\"symplecticViolations\":{},\"witnessZWeight\":{},\"witnessXWeight\":{},\"metaDisabled\":{},\"points\":[{}]}}",
        r.name,
        r.m,
        r.k_cl,
        r.n_data,
        r.k_logical,
        fmt_f64(r.rate),
        r.m_z,
        r.m_x,
        r.r_z,
        r.r_x,
        r.d_x_exact,
        r.d_z_exact,
        fmt_f64(r.d_over_sqrt_n),
        r.max_rw_hz,
        r.max_rw_hx,
        r.max_rw_mz,
        r.max_rw_mx,
        r.css_orth_violations,
        r.meta_z_orth_violations,
        r.meta_x_orth_violations,
        r.logical_z_orth_violations,
        r.logical_x_orth_violations,
        r.symplectic_violations,
        r.witness_z_weight,
        r.witness_x_weight,
        r.meta_disabled,
        pts.join(","),
    )
}

fn serialize_peierls(p: &PeierlsModelBound) -> String {
    format!(
        "{{\"qStates\":{},\"betaUTree\":{},\"betaLinTree\":{},\"betaSgTree\":{},\"betaDualUnique\":{},\"betaPeierlsFc\":{},\"betaPeierlsDfs\":{},\"peierlsTailSumAtDfs\":{},\"thetaPercLowerAtDfs\":{},\"twoPointFreeLowerAtDfs\":{}}}",
        p.q_states,
        fmt_f64(p.beta_u_tree),
        fmt_f64(p.beta_lin_tree),
        fmt_f64(p.beta_sg_tree),
        fmt_f64(p.beta_dual_unique),
        fmt_f64(p.beta_peierls_fc),
        fmt_f64(p.beta_peierls_dfs),
        fmt_f64(p.peierls_tail_sum_at_dfs),
        fmt_f64(p.theta_perc_lower_at_dfs),
        fmt_f64(p.two_point_free_lower_at_dfs),
    )
}

fn serialize_binder_crossing(b: &BinderCrossingReport) -> String {
    format!(
        "{{\"pointLowBeta\":{},\"pointHighBeta\":{},\"resolvedLowBeta\":{},\"resolvedHighBeta\":{},\"diffAtResolvedLow\":{},\"errAtResolvedLow\":{},\"zAtResolvedLow\":{},\"diffAtResolvedHigh\":{},\"errAtResolvedHigh\":{},\"zAtResolvedHigh\":{},\"statisticallyResolved\":{}}}",
        fmt_f64(b.point_low_beta),
        fmt_f64(b.point_high_beta),
        fmt_f64(b.resolved_low_beta),
        fmt_f64(b.resolved_high_beta),
        fmt_f64(b.diff_at_resolved_low),
        fmt_f64(b.err_at_resolved_low),
        fmt_f64(b.z_at_resolved_low),
        fmt_f64(b.diff_at_resolved_high),
        fmt_f64(b.err_at_resolved_high),
        fmt_f64(b.z_at_resolved_high),
        b.statistically_resolved,
    )
}

fn serialize_mc_sweep(g: &GraphMcSweep) -> String {
    let pts: Vec<String> = g
        .points
        .iter()
        .map(|p| {
            format!(
                "{{\"beta\":{},\"meanAbsM\":{},\"errAbsM\":{},\"susceptibility\":{},\"errSusceptibility\":{},\"binderU4\":{},\"errBinderU4\":{},\"antipodeCorr\":{},\"errAntipodeCorr\":{},\"meanTauInt\":{},\"bethe23FreeCorrAtD\":{}}}",
                fmt_f64(p.beta),
                fmt_f64(p.mean_abs_m),
                fmt_f64(p.err_abs_m),
                fmt_f64(p.susceptibility),
                fmt_f64(p.err_susceptibility),
                fmt_f64(p.binder_u4),
                fmt_f64(p.err_binder_u4),
                fmt_f64(p.antipode_corr),
                fmt_f64(p.err_antipode_corr),
                fmt_f64(p.mean_tau_int),
                fmt_f64(p.bethe23_free_corr_at_d),
            )
        })
        .collect();
    format!(
        "{{\"graphName\":\"{}\",\"nSites\":{},\"qStates\":{},\"antipodeDistance\":{},\"triangles\":{},\"ridgeFourCyclesPerSite\":{},\"totalRidgeFourCycles\":{},\"totalFourCyclesPerSite\":{},\"uniqueDist2Neighbors\":{},\"injectivityRadius3434\":{},\"maxNontrivEig\":{},\"spectralGap\":{},\"isCoverOfM64\":{},\"peakSuscBeta\":{},\"peakSuscValue\":{},\"points\":[{}]}}",
        g.graph_name,
        g.n_sites,
        g.q_states,
        g.antipode_distance,
        g.triangles,
        g.ridge_four_cycles_per_site,
        g.total_ridge_four_cycles,
        g.total_four_cycles_per_site,
        g.unique_dist2_neighbors,
        g.injectivity_radius_3434,
        g.max_nontriv_eig,
        fmt_f64(g.spectral_gap),
        g.is_cover_of_m64,
        fmt_f64(g.peak_susc_beta),
        fmt_f64(g.peak_susc_value),
        pts.join(","),
    )
}

fn serialize_full_json(
    mode: &str,
    elapsed_ms: f64,
    p1: &PolyQldpcReport,
    p2: &LoopyKmsBoundsReport,
    p3: &CompactQuotientMcReport,
) -> String {
    let rungs_s: Vec<String> = p1.rungs.iter().map(serialize_poly_sweep).collect();
    let curve_s: Vec<String> = p2
        .cvm_curve
        .iter()
        .map(|c| {
            format!(
                "{{\"beta\":{},\"isingC1Bethe\":{},\"isingC1Cvm\":{},\"isingC2Cvm\":{},\"isingFBethe\":{},\"isingFCvm\":{},\"potts3UBethe\":{},\"potts3UCvm\":{}}}",
                fmt_f64(c.beta),
                fmt_f64(c.ising_c1_bethe),
                fmt_f64(c.ising_c1_cvm),
                fmt_f64(c.ising_c2_cvm),
                fmt_f64(c.ising_f_bethe),
                fmt_f64(c.ising_f_cvm),
                fmt_f64(c.potts3_u_bethe),
                fmt_f64(c.potts3_u_cvm),
            )
        })
        .collect();
    let ising_mc_s: Vec<String> = p3.ising_sweeps.iter().map(serialize_mc_sweep).collect();
    let potts_mc_s: Vec<String> = p3.potts3_sweeps.iter().map(serialize_mc_sweep).collect();

    format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"polyQldpc\": {{\"rungs\":[{}],\"noMetaControl\":{},\"polyFitAlpha\":{},\"congruenceLogFitAlpha\":{},\"constantRateExact\":{},\"baseFamilyAsymptoticCeiling\":{},\"isPreAsymptoticFiniteBenchmark\":{},\"subThresholdZeroFailureCeiling\":{},\"genuineCrossingObserved\":{},\"crossingLowP\":{},\"crossingHighP\":{}}},\n  \"loopyKmsBounds\": {{\"deltaWall\":{},\"dualBranching\":{},\"muDfs\":{},\"muFc\":{},\"hEdgeLower\":{},\"isingPeierls\":{},\"potts3Peierls\":{},\"cvmMobiusSq\":{},\"cvmMobiusEdge\":{},\"cvmMobiusVert\":{},\"z2IsingBetheBetaC\":{},\"z2IsingCvmBetaC\":{},\"z2IsingExactBetaC\":{},\"z2Potts3BetheBetaLin\":{},\"z2Potts3CvmBetaLin\":{},\"z2Potts3ExactBetaC\":{},\"honeycombIsingBetheBetaU\":{},\"honeycombIsingCvmBetaC\":{},\"honeycombPotts3BetheBetaLin\":{},\"honeycombPotts3CvmBetaLin\":{},\"cvmCurve\":[{}]}},\n  \"compactQuotientMc\": {{\"betaFExactAnalyticPinchOpen\":{},\"nonAbelianRadius2QuotientOpen\":{},\"isingSweeps\":[{}],\"potts3Sweeps\":[{}],\"isingBinderCrossing\":{},\"potts3BinderCrossing\":{},\"isingBinderCrossingLowBeta\":{},\"isingBinderCrossingHighBeta\":{},\"potts3BinderCrossingLowBeta\":{},\"potts3BinderCrossingHighBeta\":{},\"m512IsingPeierlsSatM\":{},\"m512IsingPeierlsSatCorr\":{}}}\n}}\n",
        mode,
        fmt_f64(elapsed_ms),
        rungs_s.join(","),
        serialize_poly_sweep(&p1.no_meta_control),
        fmt_f64(p1.poly_fit_alpha),
        fmt_f64(p1.congruence_log_fit_alpha),
        fmt_f64(p1.constant_rate_exact),
        p1.base_family_asymptotic_ceiling,
        p1.is_pre_asymptotic_finite_benchmark,
        fmt_f64(p1.sub_threshold_zero_failure_ceiling),
        p1.genuine_crossing_observed,
        fmt_f64(p1.crossing_low_p),
        fmt_f64(p1.crossing_high_p),
        p2.delta_wall,
        p2.dual_branching,
        fmt_f64(p2.mu_dfs),
        fmt_f64(p2.mu_fc),
        fmt_f64(p2.h_edge_lower),
        serialize_peierls(&p2.ising_peierls),
        serialize_peierls(&p2.potts3_peierls),
        p2.cvm_mobius_sq,
        p2.cvm_mobius_edge,
        p2.cvm_mobius_vert,
        fmt_f64(p2.z2_ising_bethe_beta_c),
        fmt_f64(p2.z2_ising_cvm_beta_c),
        fmt_f64(p2.z2_ising_exact_beta_c),
        fmt_f64(p2.z2_potts3_bethe_beta_lin),
        fmt_f64(p2.z2_potts3_cvm_beta_lin),
        fmt_f64(p2.z2_potts3_exact_beta_c),
        fmt_f64(p2.honeycomb_ising_bethe_beta_u),
        fmt_f64(p2.honeycomb_ising_cvm_beta_c),
        fmt_f64(p2.honeycomb_potts3_bethe_beta_lin),
        fmt_f64(p2.honeycomb_potts3_cvm_beta_lin),
        curve_s.join(","),
        p3.beta_f_exact_analytic_pinch_open,
        p3.non_abelian_radius2_quotient_open,
        ising_mc_s.join(","),
        potts_mc_s.join(","),
        serialize_binder_crossing(&p3.ising_binder_crossing),
        serialize_binder_crossing(&p3.potts3_binder_crossing),
        fmt_f64(p3.ising_binder_crossing_low_beta),
        fmt_f64(p3.ising_binder_crossing_high_beta),
        fmt_f64(p3.potts3_binder_crossing_low_beta),
        fmt_f64(p3.potts3_binder_crossing_high_beta),
        fmt_f64(p3.m512_ising_peierls_sat_m),
        fmt_f64(p3.m512_ising_peierls_sat_corr),
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mut out_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        if args[i] == "--out" && i + 1 < args.len() {
            out_path = Some(args[i + 1].clone());
            i += 2;
        } else {
            i += 1;
        }
    }

    let t0 = Instant::now();
    let p1 = run_part1_poly_qldpc(smoke);
    let p2 = run_part2_loopy_kms_bounds();
    let p3 = run_part3_compact_quotient_mc(smoke);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mode = if smoke { "smoke" } else { "full" };
    let json = serialize_full_json(mode, elapsed_ms, &p1, &p2, &p3);
    let target = out_path.unwrap_or_else(|| {
        if smoke {
            "results-smoke.json".to_string()
        } else {
            "results-full.json".to_string()
        }
    });
    fs::write(&target, json).expect("write json output");
    eprintln!(
        "[poly-dist-qldpc-loopy-kms-rust] mode={} elapsed={:.1} ms alpha_poly={:.4} (vs cong {:.4}) ising_peierls={:.4} potts3_peierls={:.4} ising_cvm={:.6} -> {}",
        mode,
        elapsed_ms,
        p1.poly_fit_alpha,
        p1.congruence_log_fit_alpha,
        p2.ising_peierls.beta_peierls_dfs,
        p2.potts3_peierls.beta_peierls_dfs,
        p2.honeycomb_ising_cvm_beta_c,
        target
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_poly_distance_and_orthogonality() {
        let p1 = run_part1_poly_qldpc(true);
        assert_eq!(p1.rungs.len(), 4);
        assert_eq!(p1.base_family_asymptotic_ceiling, 17);
        assert!(p1.is_pre_asymptotic_finite_benchmark);
        assert!(p1.poly_fit_alpha >= 0.48, "alpha={}", p1.poly_fit_alpha);
        assert!(p1.congruence_log_fit_alpha < 0.08);
        for r in &p1.rungs {
            assert_eq!(r.css_orth_violations, 0);
            assert_eq!(r.meta_z_orth_violations, 0);
            assert_eq!(r.meta_x_orth_violations, 0);
            assert_eq!(r.logical_z_orth_violations, 0);
            assert_eq!(r.logical_x_orth_violations, 0);
            assert_eq!(r.symplectic_violations, 0);
            assert_eq!(r.d_x_exact, r.d_z_exact);
            assert_eq!(r.witness_z_weight, r.d_z_exact);
            assert_eq!(r.witness_x_weight, r.d_x_exact);
            assert!((r.rate - 1.0 / 29.0).abs() < 1e-12);
            for pt in &r.points {
                assert!(
                    pt.mean_residual_meas_rate <= pt.mean_raw_meas_rate + 1e-12,
                    "{} p={}: res={} > raw={}",
                    r.name,
                    pt.p_noise,
                    pt.mean_residual_meas_rate,
                    pt.mean_raw_meas_rate
                );
            }
        }
    }

    #[test]
    fn test_part2_peierls_and_kikuchi_cvm() {
        let p2 = run_part2_loopy_kms_bounds();
        assert!((p2.mu_fc - 63.87480284733071).abs() < 1e-9);
        assert!(p2.ising_peierls.beta_u_tree < p2.ising_peierls.beta_sg_tree);
        assert!(p2.ising_peierls.beta_sg_tree < p2.ising_peierls.beta_peierls_dfs);
        assert!(p2.potts3_peierls.beta_u_tree < p2.potts3_peierls.beta_sg_tree);
        assert!(p2.potts3_peierls.beta_sg_tree < p2.potts3_peierls.beta_peierls_dfs);
        assert!(p2.ising_peierls.peierls_tail_sum_at_dfs < 0.125);
        assert!((p2.z2_ising_cvm_beta_c - 0.41225796).abs() < 1e-5);
        assert!(p2.honeycomb_ising_cvm_beta_c > p2.honeycomb_ising_bethe_beta_u);
    }

    #[test]
    fn test_part3_compact_quotients_and_mc() {
        let p3 = run_part3_compact_quotient_mc(true);
        assert!(p3.beta_f_exact_analytic_pinch_open);
        assert!(p3.non_abelian_radius2_quotient_open);
        assert_eq!(p3.ising_sweeps.len(), 3);
        assert_eq!(p3.potts3_sweeps.len(), 3);
        assert_eq!(p3.ising_sweeps[0].total_four_cycles_per_site, 4812);
        assert_eq!(p3.ising_sweeps[0].unique_dist2_neighbors, 31);
        assert_eq!(p3.ising_sweeps[0].injectivity_radius_3434, 1);
        assert!(p3.ising_sweeps[1].is_cover_of_m64);
        assert_eq!(p3.ising_sweeps[1].triangles, 0);
        assert_eq!(p3.ising_sweeps[1].total_ridge_four_cycles, 12_288);
        assert_eq!(p3.ising_sweeps[1].total_four_cycles_per_site, 684);
        assert_eq!(p3.ising_sweeps[1].unique_dist2_neighbors, 187);
        assert_eq!(p3.ising_sweeps[1].injectivity_radius_3434, 1);
        assert_eq!(p3.ising_sweeps[2].triangles, 96);
        assert_eq!(p3.ising_sweeps[2].max_nontriv_eig, 12);
        assert!((p3.ising_sweeps[2].spectral_gap - 0.5).abs() < 1e-12);
        assert_eq!(p3.ising_sweeps[2].injectivity_radius_3434, 0);
        assert!(p3.m512_ising_peierls_sat_m > 0.99);
    }
}
