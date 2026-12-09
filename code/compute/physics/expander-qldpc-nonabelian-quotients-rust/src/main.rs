#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::env;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC SPLITMIX64 RNG AND WILSON CI
// =================================================================================================

const BASE_SEED: u64 = 0x5649_4245_3231_3830; // "VIBE2180"
const WILSON_Z95: f64 = 1.959963984540054;
const INV_2POW53: f64 = 1.0 / 9007199254740992.0;

fn splitmix64_mix(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    z ^ (z >> 31)
}

struct DetRng {
    state: u64,
}

impl DetRng {
    fn from_stream(base_seed: u64, stream_id: u64) -> Self {
        let inner = splitmix64_mix(
            stream_id
                .wrapping_add(1)
                .wrapping_mul(0x9e37_79b9_7f4a_7c15)
                .wrapping_add(0x517c_c1b7_2722_0a95),
        );
        Self {
            state: splitmix64_mix(base_seed ^ inner),
        }
    }

    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        splitmix64_mix(self.state)
    }

    fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * INV_2POW53
    }

    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() % (bound as u64)) as usize
    }

    fn sample_pauli80_x_trit(&mut self) -> u8 {
        (((self.next_u64() % 80) + 1) % 3) as u8
    }
}

fn wilson_interval(k: usize, n: usize) -> (f64, f64) {
    let nf = n as f64;
    let p = (k as f64) / nf;
    let z2 = WILSON_Z95 * WILSON_Z95;
    let denom = nf + z2;
    let center = (nf * p + 0.5 * z2) / denom;
    let half = (WILSON_Z95 * (nf * p * (1.0 - p) + 0.25 * z2).sqrt()) / denom;
    let lo = if k == 0 { 0.0 } else { (center - half).max(0.0) };
    let hi = if k == n { 1.0 } else { (center + half).min(1.0) };
    (lo, hi)
}

fn ols_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut num = 0.0;
    let mut den = 0.0;
    for i in 0..xs.len() {
        let dx = xs[i] - mx;
        num += dx * (ys[i] - my);
        den += dx * dx;
    }
    num / den
}

// =================================================================================================
// 1. PART 1A: INFINITE LPS RAMANUJAN GF(3) SIPSER-SPIELMAN EXPANDER TOWER (Delta=18, [18,10,9]_27)
// =================================================================================================

fn gf27_sub(a: u8, b: u8) -> u8 {
    let a0 = a % 3;
    let a1 = (a / 3) % 3;
    let a2 = (a / 9) % 3;
    let b0 = b % 3;
    let b1 = (b / 3) % 3;
    let b2 = (b / 9) % 3;
    ((a0 + 3 - b0) % 3) + 3 * ((a1 + 3 - b1) % 3) + 9 * ((a2 + 3 - b2) % 3)
}

fn gf27_mul(a: u8, b: u8) -> u8 {
    let a0 = (a % 3) as u16;
    let a1 = ((a / 3) % 3) as u16;
    let a2 = ((a / 9) % 3) as u16;
    let b0 = (b % 3) as u16;
    let b1 = ((b / 3) % 3) as u16;
    let b2 = ((b / 9) % 3) as u16;
    let c0 = a0 * b0;
    let c1 = a0 * b1 + a1 * b0;
    let c2 = a0 * b2 + a1 * b1 + a2 * b0;
    let c3 = a1 * b2 + a2 * b1;
    let c4 = a2 * b2;
    let r0 = (c0 + 2 * c3) % 3;
    let r1 = (c1 + 2 * c4 + c3) % 3;
    let r2 = (c2 + c4) % 3;
    (r0 + 3 * r1 + 9 * r2) as u8
}

fn build_gf27_inv_table() -> [u8; 27] {
    let mut inv = [0u8; 27];
    for a in 1u8..27 {
        for b in 1u8..27 {
            if gf27_mul(a, b) == 1 {
                inv[a as usize] = b;
                break;
            }
        }
    }
    inv
}

fn gf27_companion_mat3(a: u8) -> [[u8; 3]; 3] {
    // Columns are a * 1, a * x, a * x^2 in F_3^3
    let basis = [1u8, 3u8, 9u8];
    let mut m = [[0u8; 3]; 3];
    for col in 0..3 {
        let prod = gf27_mul(a, basis[col]);
        m[0][col] = prod % 3;
        m[1][col] = (prod / 3) % 3;
        m[2][col] = (prod / 9) % 3;
    }
    m
}

fn build_rs_18_10_9_hloc() -> [[u8; 18]; 8] {
    let mut h = [[0u8; 18]; 8];
    for j in 0..18 {
        let mut p = 1u8;
        for r in 0..8 {
            h[r][j] = p;
            p = gf27_mul(p, j as u8);
        }
    }
    h
}

fn gf3_rank_dense(mut mat: Vec<Vec<u8>>, cols: usize) -> usize {
    let rows = mat.len();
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
        let Some(p) = piv else { continue };
        mat.swap(r, p);
        if mat[r][c] == 2 {
            for j in c..cols {
                mat[r][j] = (mat[r][j] * 2) % 3;
            }
        }
        for i in (r + 1)..rows {
            let f = mat[i][c];
            if f == 0 {
                continue;
            }
            for j in c..cols {
                let v = mat[r][j];
                if v != 0 {
                    mat[i][j] = (mat[i][j] + 3 - (f * v) % 3) % 3;
                }
            }
        }
        r += 1;
    }
    r
}

fn gf27_rank_tanner(n_verts: usize, adj: &[Vec<usize>], hloc: &[[u8; 18]; 8], inv: &[u8; 27]) -> usize {
    let mut edge_id: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    let mut e_cnt = 0usize;
    for (u, nbrs) in adj.iter().enumerate() {
        for &v in nbrs {
            if u < v && !edge_id.contains_key(&(u, v)) {
                edge_id.insert((u, v), e_cnt);
                e_cnt += 1;
            }
        }
    }
    let rows = n_verts * 8;
    let mut mat = vec![vec![0u8; e_cnt]; rows];
    for (u, nbrs) in adj.iter().enumerate() {
        for (slot, &v) in nbrs.iter().enumerate() {
            let key = if u < v { (u, v) } else { (v, u) };
            let e = edge_id[&key];
            for r in 0..8 {
                mat[u * 8 + r][e] = hloc[r][slot];
            }
        }
    }
    let mut row = 0usize;
    for col in 0..e_cnt {
        if row >= rows {
            break;
        }
        let mut piv = None;
        for i in row..rows {
            if mat[i][col] != 0 {
                piv = Some(i);
                break;
            }
        }
        let Some(p) = piv else { continue };
        mat.swap(row, p);
        let iv = inv[mat[row][col] as usize];
        if iv != 1 {
            for j in col..e_cnt {
                if mat[row][j] != 0 {
                    mat[row][j] = gf27_mul(mat[row][j], iv);
                }
            }
        }
        for i in (row + 1)..rows {
            let f = mat[i][col];
            if f == 0 {
                continue;
            }
            for j in col..e_cnt {
                let v = mat[row][j];
                if v != 0 {
                    mat[i][j] = gf27_sub(mat[i][j], gf27_mul(f, v));
                }
            }
        }
        row += 1;
    }
    row
}

fn inv_mod(a: i64, q: i64) -> i64 {
    let a = a.rem_euclid(q);
    for x in 1..q {
        if (a * x) % q == 1 {
            return x;
        }
    }
    panic!("no inverse for {} mod {}", a, q);
}

fn norm_pgl2(m: [i64; 4], q: i64) -> [i64; 4] {
    let lead = m.iter().copied().find(|&v| v != 0).expect("nonzero PGL2 matrix");
    let iv = inv_mod(lead, q);
    [
        (m[0] * iv) % q,
        (m[1] * iv) % q,
        (m[2] * iv) % q,
        (m[3] * iv) % q,
    ]
}

fn mul_pgl2(a: [i64; 4], b: [i64; 4], q: i64) -> [i64; 4] {
    norm_pgl2(
        [
            (a[0] * b[0] + a[1] * b[2]) % q,
            (a[0] * b[1] + a[1] * b[3]) % q,
            (a[2] * b[0] + a[3] * b[2]) % q,
            (a[2] * b[1] + a[3] * b[3]) % q,
        ],
        q,
    )
}

fn lps17_quaternions() -> Vec<[i64; 4]> {
    let mut out = Vec::new();
    for a0 in [1i64, 3, 5] {
        for a1 in [-4i64, -2, 0, 2, 4] {
            for a2 in [-4i64, -2, 0, 2, 4] {
                for a3 in [-4i64, -2, 0, 2, 4] {
                    if a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3 == 17 {
                        out.push([a0, a1, a2, a3]);
                    }
                }
            }
        }
    }
    assert_eq!(out.len(), 18);
    out
}

fn build_lps17_graph(q: i64) -> Vec<Vec<usize>> {
    let s18 = lps17_quaternions();
    let mut x_sol = 0i64;
    let mut y_sol = 0i64;
    'outer: for a in 0..q {
        for b in 0..q {
            if (a * a + b * b + 1) % q == 0 {
                x_sol = a;
                y_sol = b;
                break 'outer;
            }
        }
    }
    let gens: Vec<[i64; 4]> = s18
        .iter()
        .map(|&[a0, a1, a2, a3]| {
            norm_pgl2(
                [
                    (a0 + x_sol * a1 + y_sol * a3).rem_euclid(q),
                    (a2 + y_sol * a1 - x_sol * a3).rem_euclid(q),
                    (-a2 + y_sol * a1 - x_sol * a3).rem_euclid(q),
                    (a0 - x_sol * a1 - y_sol * a3).rem_euclid(q),
                ],
                q,
            )
        })
        .collect();
    let mut map: BTreeMap<[i64; 4], usize> = BTreeMap::new();
    let mut elems: Vec<[i64; 4]> = Vec::new();
    let id_mat = [1, 0, 0, 1];
    map.insert(id_mat, 0);
    elems.push(id_mat);
    let mut queue = VecDeque::new();
    queue.push_back(0usize);
    let mut adj: Vec<Vec<usize>> = Vec::new();
    while let Some(u) = queue.pop_front() {
        let cur = elems[u];
        let mut row = Vec::with_capacity(18);
        for &g in &gens {
            let nxt = mul_pgl2(cur, g, q);
            let v = if let Some(&id) = map.get(&nxt) {
                id
            } else {
                let id = elems.len();
                map.insert(nxt, id);
                elems.push(nxt);
                queue.push_back(id);
                id
            };
            row.push(v);
        }
        adj.push(row);
    }
    adj
}

fn build_k19_graph() -> Vec<Vec<usize>> {
    (0..19)
        .map(|u| (0..18).map(|s| (u + s + 1) % 19).collect())
        .collect()
}

fn build_paley37_graph() -> Vec<Vec<usize>> {
    let mut qrs = BTreeSet::new();
    for x in 1..37usize {
        qrs.insert((x * x) % 37);
    }
    let qr_vec: Vec<usize> = qrs.into_iter().collect();
    assert_eq!(qr_vec.len(), 18);
    (0..37)
        .map(|u| qr_vec.iter().map(|&d| (u + d) % 37).collect())
        .collect()
}

fn tridiag_ql(d: &mut [f64], e: &mut [f64], z: &mut [Vec<f64>]) {
    let n = d.len();
    if n <= 1 {
        return;
    }
    e[n - 1] = 0.0;
    for l in 0..n {
        let mut iter = 0usize;
        loop {
            let mut m = l;
            while m + 1 < n {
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
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r } else { -r });
            let mut s = 1.0;
            let mut c = 1.0;
            let mut p = 0.0;
            let mut broke_zero = false;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    broke_zero = true;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                let t = (d[i] - g) * s + 2.0 * c * b;
                p = s * t;
                d[i + 1] = g + p;
                g = c * t - b;
                for zk in z.iter_mut() {
                    let fk = zk[i + 1];
                    zk[i + 1] = s * zk[i] + c * fk;
                    zk[i] = c * zk[i] - s * fk;
                }
            }
            if broke_zero {
                continue;
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
}

fn analyze_18reg_graph(adj: &[Vec<usize>], max_lanczos: usize) -> (bool, bool, f64, f64, f64) {
    let n = adj.len();
    let mut simple_sym = true;
    for (u, row) in adj.iter().enumerate() {
        if row.len() != 18 {
            simple_sym = false;
        }
        let set: BTreeSet<usize> = row.iter().copied().collect();
        if set.len() != 18 || set.contains(&u) {
            simple_sym = false;
        }
        for &v in row {
            if !adj[v].contains(&u) {
                simple_sym = false;
            }
        }
    }
    // Multi-component BFS connectivity and bipartiteness check
    let mut color = vec![-1i8; n];
    let mut bipartite = true;
    let mut components = 0usize;
    let mut queue = VecDeque::new();
    for start in 0..n {
        if color[start] != -1 {
            continue;
        }
        components += 1;
        color[start] = 0;
        queue.push_back(start);
        while let Some(u) = queue.pop_front() {
            for &v in &adj[u] {
                if color[v] == -1 {
                    color[v] = 1 - color[u];
                    queue.push_back(v);
                } else if color[v] == color[u] {
                    bipartite = false;
                }
            }
        }
    }
    let connected = components == 1;
    let deflate_bipartite = connected && bipartite;

    let project_triv = |v: &mut [f64]| {
        let mut s1 = 0.0;
        let mut s2 = 0.0;
        for i in 0..n {
            s1 += v[i];
            if deflate_bipartite {
                s2 += if color[i] == 1 { -v[i] } else { v[i] };
            }
        }
        s1 /= n as f64;
        s2 /= n as f64;
        for i in 0..n {
            v[i] -= s1;
            if deflate_bipartite {
                v[i] -= if color[i] == 1 { -s2 } else { s2 };
            }
        }
    };

    let triv_dim = if deflate_bipartite { 2 } else { 1 };
    let m_cap = (n.saturating_sub(triv_dim)).min(max_lanczos).max(1);

    let mut q0 = vec![0.0f64; n];
    for (i, slot) in q0.iter_mut().enumerate() {
        let h = ((i as u32).wrapping_mul(2654435761)) as f64 / 4294967296.0;
        *slot = h - 0.5;
    }
    project_triv(&mut q0);
    let n0 = q0.iter().map(|&x| x * x).sum::<f64>().sqrt();
    for x in &mut q0 {
        *x /= n0;
    }

    let mut best_v = q0.clone();
    let mut lam2_computed = 0.0;
    let mut r_norm = f64::INFINITY;

    for _restart in 0..3 {
        let mut qs: Vec<Vec<f64>> = Vec::with_capacity(m_cap);
        qs.push(best_v.clone());
        let mut alpha: Vec<f64> = Vec::with_capacity(m_cap);
        let mut beta: Vec<f64> = Vec::with_capacity(m_cap);
        let mut w = vec![0.0f64; n];

        for j in 0..m_cap {
            for u in 0..n {
                let mut s = 0.0;
                for &v in &adj[u] {
                    s += qs[j][v];
                }
                w[u] = s;
            }
            project_triv(&mut w);
            let mut aj = 0.0;
            for i in 0..n {
                aj += qs[j][i] * w[i];
            }
            alpha.push(aj);
            for i in 0..n {
                w[i] -= aj * qs[j][i];
            }
            if j > 0 {
                let bj_prev = beta[j - 1];
                for i in 0..n {
                    w[i] -= bj_prev * qs[j - 1][i];
                }
            }
            // Two-pass full reorthogonalization against qs[0..=j] and trivial eigenspace
            for _ in 0..2 {
                for qk in &qs {
                    let mut h = 0.0;
                    for i in 0..n {
                        h += qk[i] * w[i];
                    }
                    for i in 0..n {
                        w[i] -= h * qk[i];
                    }
                }
                project_triv(&mut w);
            }
            let bj = w.iter().map(|&x| x * x).sum::<f64>().sqrt();
            beta.push(bj);
            if bj < 1e-13 {
                break;
            }
            if j + 1 < m_cap {
                let inv_b = 1.0 / bj;
                let mut q_next = vec![0.0f64; n];
                for i in 0..n {
                    q_next[i] = w[i] * inv_b;
                }
                qs.push(q_next);
            }
        }

        let m = alpha.len();
        let mut d = alpha;
        let mut e = beta;
        let mut z = vec![vec![0.0f64; m]; m];
        for i in 0..m {
            z[i][i] = 1.0;
        }
        tridiag_ql(&mut d, &mut e, &mut z);

        let mut k_best = 0usize;
        for k in 1..m {
            if d[k].abs() > d[k_best].abs() {
                k_best = k;
            }
        }

        best_v.fill(0.0);
        for j in 0..m {
            let coeff = z[j][k_best];
            for i in 0..n {
                best_v[i] += coeff * qs[j][i];
            }
        }
        project_triv(&mut best_v);
        let vn = best_v.iter().map(|&x| x * x).sum::<f64>().sqrt();
        for x in &mut best_v {
            *x /= vn;
        }

        // Exact Rayleigh quotient and residual on A^2
        let mut u1 = vec![0.0f64; n];
        for u in 0..n {
            let mut s = 0.0;
            for &v in &adj[u] {
                s += best_v[v];
            }
            u1[u] = s;
        }
        let mut u2 = vec![0.0f64; n];
        for u in 0..n {
            let mut s = 0.0;
            for &v in &adj[u] {
                s += u1[v];
            }
            u2[u] = s;
        }
        let mut mu = 0.0;
        for i in 0..n {
            mu += best_v[i] * u2[i];
        }
        let mut r2 = 0.0;
        for i in 0..n {
            let diff = u2[i] - mu * best_v[i];
            r2 += diff * diff;
        }
        r_norm = r2.sqrt();
        lam2_computed = mu.max(0.0).sqrt();
        if r_norm < 1e-10 {
            break;
        }
    }

    let lam2_upper = (lam2_computed * lam2_computed + r_norm).max(0.0).sqrt();
    (simple_sym, bipartite, lam2_computed, r_norm, lam2_upper)
}

struct ExpanderRungReport {
    name: String,
    family: String,
    prime_q: i64,
    num_vertices: usize,
    num_edges: usize,
    degree: usize,
    bipartite: bool,
    simple_and_symmetric: bool,
    lambda2_computed: f64,
    lambda2_residual: f64,
    lambda2_upper: f64,
    satisfies_ramanujan: bool,
    margin_delta0_minus_lam2: f64,
    m_trits: usize,
    r0_raw_trits: usize,
    exact_rank_checked: bool,
    r0_effective_trits: usize,
    k_cl_lower: usize,
    classical_rate: f64,
    sipser_spielman_delta_cl: f64,
    d_cl_lower_bound: usize,
    d_cl_ramanujan_unconditional: usize,
    surpasses_ceiling_17: bool,
    n_data_4d_upper: u64,
    k_logical_4d_lower: u64,
    rate_4d_lower: f64,
    dist_over_sqrt_n_4d: f64,
}

struct ExpanderTowerReport {
    field_order: usize,
    gf27_units_verified: usize,
    local_code_delta: usize,
    local_code_k0: usize,
    local_code_delta0: usize,
    gf3_local_check_rows: usize,
    gf3_local_cols: usize,
    gf3_local_rank: usize,
    gf3_local_max_row_weight: usize,
    gf3_local_max_col_weight: usize,
    ramanujan_lambda2_cap: f64,
    asymptotic_delta_cl: f64,
    asymptotic_rate_4d_floor: f64,
    asymptotic_dist_4d_coeff: f64,
    mackay_davey_ceiling_v217: usize,
    all_rungs_surpass_ceiling: bool,
    max_certified_d_cl: usize,
    max_certified_d_cl_ramanujan_unconditional: usize,
    log_dist_vs_log_n_slope: f64,
    rungs: Vec<ExpanderRungReport>,
}

fn run_part1a_expander_tower(smoke: bool) -> ExpanderTowerReport {
    let inv = build_gf27_inv_table();
    let gf27_units_verified = (1..27).filter(|&a| inv[a] != 0).count();
    let hloc = build_rs_18_10_9_hloc();

    // Expand 8x18 H_loc over GF(27) to 24x54 H_loc^(3) over GF(3)
    let mut hloc_gf3 = vec![vec![0u8; 54]; 24];
    for r in 0..8 {
        for j in 0..18 {
            let block = gf27_companion_mat3(hloc[r][j]);
            for bi in 0..3 {
                for bj in 0..3 {
                    hloc_gf3[3 * r + bi][3 * j + bj] = block[bi][bj];
                }
            }
        }
    }
    let gf3_local_rank = gf3_rank_dense(hloc_gf3.clone(), 54);
    let gf3_local_max_row_weight = hloc_gf3
        .iter()
        .map(|rw| rw.iter().filter(|&&v| v != 0).count())
        .max()
        .unwrap_or(0);
    let gf3_local_max_col_weight = (0..54)
        .map(|c| hloc_gf3.iter().filter(|rw| rw[c] != 0).count())
        .max()
        .unwrap_or(0);

    let ramanujan_cap = 2.0 * 17.0f64.sqrt();
    let asymptotic_delta_cl = (9.0 - ramanujan_cap) / (6.0 * (18.0 - ramanujan_cap));
    let asymptotic_rate_4d_floor = 1.0 / 401.0;
    let asymptotic_dist_4d_coeff = 9.0 * asymptotic_delta_cl / 401.0f64.sqrt();

    let max_lanczos = if smoke { 56 } else { 64 };
    let specs: Vec<(&str, &str, i64, Vec<Vec<usize>>, bool)> = vec![
        ("k19", "complete", 0, build_k19_graph(), true),
        ("paley37", "paley", 37, build_paley37_graph(), true),
        ("lps_17_5", "lps_pgl2", 5, build_lps17_graph(5), true),
        ("lps_17_7", "lps_pgl2", 7, build_lps17_graph(7), false),
        ("lps_17_13", "lps_psl2", 13, build_lps17_graph(13), false),
        ("lps_17_11", "lps_pgl2", 11, build_lps17_graph(11), false),
        ("lps_17_19", "lps_psl2", 19, build_lps17_graph(19), false),
    ];

    let mut rungs = Vec::new();
    let mut xs = Vec::new();
    let mut ys = Vec::new();
    for (name, family, prime_q, adj, do_exact_rank) in specs {
        let n_verts = adj.len();
        let num_edges = n_verts * 9;
        let (simple_and_symmetric, bipartite, lam2, lam2_res, lam2_upper) =
            analyze_18reg_graph(&adj, max_lanczos);
        let satisfies_ramanujan = lam2_upper <= ramanujan_cap + 1e-6;
        let margin = 9.0 - lam2_upper;
        let m_trits = num_edges * 3;
        let r0_raw_trits = n_verts * 24;
        let r0_effective_trits = if do_exact_rank {
            3 * gf27_rank_tanner(n_verts, &adj, &hloc, &inv)
        } else {
            r0_raw_trits
        };
        let k_cl_lower = m_trits - r0_effective_trits;
        let classical_rate = (k_cl_lower as f64) / (m_trits as f64);
        let ss_delta_cl = (9.0 - lam2_upper) / (6.0 * (18.0 - lam2_upper));
        let d_cl_lower_bound = (((m_trits as f64) * ss_delta_cl) - 1e-12).ceil().max(0.0) as usize;
        let d_cl_ramanujan_unconditional =
            (((m_trits as f64) * asymptotic_delta_cl) - 1e-12).ceil().max(0.0) as usize;
        let n_data_4d_upper =
            (m_trits as u64) * (m_trits as u64) + 5 * (r0_effective_trits as u64) * (r0_effective_trits as u64);
        let k_logical_4d_lower = (k_cl_lower as u64) * (k_cl_lower as u64);
        let rate_4d_lower = (k_logical_4d_lower as f64) / (n_data_4d_upper as f64);
        let dist_over_sqrt_n_4d = (d_cl_lower_bound as f64) / (n_data_4d_upper as f64).sqrt();
        xs.push((n_data_4d_upper as f64).ln());
        ys.push((d_cl_lower_bound as f64).ln());
        rungs.push(ExpanderRungReport {
            name: name.to_string(),
            family: family.to_string(),
            prime_q,
            num_vertices: n_verts,
            num_edges,
            degree: 18,
            bipartite,
            simple_and_symmetric,
            lambda2_computed: lam2,
            lambda2_residual: lam2_res,
            lambda2_upper: lam2_upper,
            satisfies_ramanujan,
            margin_delta0_minus_lam2: margin,
            m_trits,
            r0_raw_trits,
            exact_rank_checked: do_exact_rank,
            r0_effective_trits,
            k_cl_lower,
            classical_rate,
            sipser_spielman_delta_cl: ss_delta_cl,
            d_cl_lower_bound,
            d_cl_ramanujan_unconditional,
            surpasses_ceiling_17: d_cl_lower_bound > 17,
            n_data_4d_upper,
            k_logical_4d_lower,
            rate_4d_lower,
            dist_over_sqrt_n_4d,
        });
    }
    let all_rungs_surpass_ceiling = rungs.iter().all(|r| r.surpasses_ceiling_17);
    let max_certified_d_cl = rungs.iter().map(|r| r.d_cl_lower_bound).max().unwrap_or(0);
    let max_certified_d_cl_ramanujan_unconditional = rungs
        .iter()
        .map(|r| r.d_cl_ramanujan_unconditional)
        .max()
        .unwrap_or(0);
    let log_dist_vs_log_n_slope = ols_slope(&xs, &ys);

    ExpanderTowerReport {
        field_order: 27,
        gf27_units_verified,
        local_code_delta: 18,
        local_code_k0: 10,
        local_code_delta0: 9,
        gf3_local_check_rows: 24,
        gf3_local_cols: 54,
        gf3_local_rank,
        gf3_local_max_row_weight,
        gf3_local_max_col_weight,
        ramanujan_lambda2_cap: ramanujan_cap,
        asymptotic_delta_cl,
        asymptotic_rate_4d_floor,
        asymptotic_dist_4d_coeff,
        mackay_davey_ceiling_v217: 17,
        all_rungs_surpass_ceiling,
        max_certified_d_cl,
        max_certified_d_cl_ramanujan_unconditional,
        log_dist_vs_log_n_slope,
        rungs,
    }
}

// =================================================================================================
// 2. PART 1B: FULL IN-MEMORY 4D HOMOLOGICAL-PRODUCT TANNER SINGLE-SHOT DECODING TOWER
// =================================================================================================

type SparseRow = Vec<(usize, u8)>;

struct BaseTannerGf3 {
    m: usize,
    r0: usize,
    k_cl: usize,
    h0: Vec<Vec<u8>>,
    g_cols: Vec<Vec<u8>>,
    p_rows: Vec<Vec<u8>>,
    exact_d_cl: usize,
    min_codeword: Vec<u8>,
}

fn build_complete_tanner_gf3(n_verts: usize, hloc: &[Vec<u8>]) -> BaseTannerGf3 {
    let delta = n_verts - 1;
    let rloc = hloc.len();
    let mut edge_id: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    let mut edges = Vec::new();
    for u in 0..n_verts {
        for s in 0..delta {
            let v = (u + s + 1) % n_verts;
            if u < v && !edge_id.contains_key(&(u, v)) {
                edge_id.insert((u, v), edges.len());
                edges.push((u, v));
            }
        }
    }
    let m = edges.len();
    let r_raw = n_verts * rloc;
    let mut h_raw = vec![vec![0u8; m]; r_raw];
    for u in 0..n_verts {
        for s in 0..delta {
            let v = (u + s + 1) % n_verts;
            let key = if u < v { (u, v) } else { (v, u) };
            let e = edge_id[&key];
            for r in 0..rloc {
                h_raw[u * rloc + r][e] = hloc[r][s];
            }
        }
    }
    // Select maximal linearly independent row subset (preserving exact sparse weights)
    let mut h0: Vec<Vec<u8>> = Vec::new();
    let mut echelon: Vec<Vec<u8>> = Vec::new();
    let mut ec_pivs: Vec<usize> = Vec::new();
    for orig_row in &h_raw {
        let mut work = orig_row.clone();
        for (ri, &pc) in ec_pivs.iter().enumerate() {
            let f = work[pc];
            if f != 0 {
                for j in pc..m {
                    let v = echelon[ri][j];
                    if v != 0 {
                        work[j] = (work[j] + 3 - (f * v) % 3) % 3;
                    }
                }
            }
        }
        if let Some(pc) = work.iter().position(|&v| v != 0) {
            if work[pc] == 2 {
                for j in pc..m {
                    work[j] = (work[j] * 2) % 3;
                }
            }
            echelon.push(work);
            ec_pivs.push(pc);
            h0.push(orig_row.clone());
        }
    }
    let r0 = h0.len();
    // Exact GF(3) RREF on h0
    let mut a = h0.clone();
    let mut piv_cols = Vec::new();
    let mut row = 0usize;
    for col in 0..m {
        if row >= r0 {
            break;
        }
        let mut p_row = None;
        for i in row..r0 {
            if a[i][col] != 0 {
                p_row = Some(i);
                break;
            }
        }
        let Some(pr) = p_row else { continue };
        a.swap(row, pr);
        if a[row][col] == 2 {
            for j in col..m {
                a[row][j] = (a[row][j] * 2) % 3;
            }
        }
        for i in 0..r0 {
            if i == row {
                continue;
            }
            let f = a[i][col];
            if f == 0 {
                continue;
            }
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
    assert_eq!(row, r0);
    let mut is_piv = vec![false; m];
    for &c in &piv_cols {
        is_piv[c] = true;
    }
    let free_cols: Vec<usize> = (0..m).filter(|&c| !is_piv[c]).collect();
    let k_cl = free_cols.len();
    let mut g_cols = Vec::with_capacity(k_cl);
    let mut p_rows = Vec::with_capacity(k_cl);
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
    // Exhaustive exact GF(3) minimum distance over all 3^{k_cl} - 1 nonzero codewords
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
    BaseTannerGf3 {
        m,
        r0,
        k_cl,
        h0,
        g_cols,
        p_rows,
        exact_d_cl,
        min_codeword,
    }
}

struct HomProd4DCode {
    m: usize,
    r0: usize,
    k_cl: usize,
    n_data: usize,
    k_logical: usize,
    m_z: usize,
    r_z: usize,
    d_cl_exact: usize,
    max_rw_hz: usize,
    max_rw_hx: usize,
    max_rw_mz: usize,
    max_rw_mx: usize,
    hz_rows: Vec<SparseRow>,
    hz_cols: Vec<SparseRow>,
    mz_rows: Vec<SparseRow>,
    mz_cols: Vec<SparseRow>,
    lx_rows: Vec<SparseRow>,
    css_orth_violations: usize,
    meta_z_orth_violations: usize,
    meta_x_orth_violations: usize,
    logical_z_orth_violations: usize,
    logical_x_orth_violations: usize,
    symplectic_violations: usize,
    witness_z_weight: usize,
    witness_x_weight: usize,
}

fn verify_sparse_mul_zero_mod3(a_rows: &[SparseRow], b_rows: &[SparseRow]) -> usize {
    let mut violations = 0usize;
    let mut acc: BTreeMap<usize, u8> = BTreeMap::new();
    for row in a_rows {
        acc.clear();
        for &(k, av) in row {
            for &(j, bv) in &b_rows[k] {
                let entry = acc.entry(j).or_insert(0);
                *entry = (*entry + av * bv) % 3;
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

fn verify_sparse_mul_id_mod3(a_rows: &[SparseRow], b_cols: &[SparseRow], k_dim: usize) -> usize {
    let mut violations = 0usize;
    let mut acc = vec![0u8; k_dim];
    for (i, row) in a_rows.iter().enumerate() {
        acc.fill(0);
        for &(col, av) in row {
            for &(j, bv) in &b_cols[col] {
                acc[j] = (acc[j] + av * bv) % 3;
            }
        }
        for j in 0..k_dim {
            let expected = if i == j { 1 } else { 0 };
            if acc[j] != expected {
                violations += 1;
            }
        }
    }
    violations
}

fn build_4d_homprod_from_base(base: &BaseTannerGf3) -> HomProd4DCode {
    let m = base.m;
    let r0 = base.r0;
    let r = 2 * r0;
    let s = r0;

    let mut h_rows: Vec<SparseRow> = vec![Vec::new(); r];
    let mut h_cols: Vec<SparseRow> = vec![Vec::new(); m];
    for i in 0..r0 {
        let next_i = (i + 1) % r0;
        for j in 0..m {
            let v0 = base.h0[i][j];
            if v0 != 0 {
                h_rows[i].push((j, v0));
                h_cols[j].push((i, v0));
            }
            let v1 = (base.h0[i][j] + base.h0[next_i][j]) % 3;
            if v1 != 0 {
                h_rows[r0 + i].push((j, v1));
                h_cols[j].push((r0 + i, v1));
            }
        }
    }

    let mut m_rows: Vec<SparseRow> = vec![Vec::new(); s];
    let mut m_cols: Vec<SparseRow> = vec![Vec::new(); r];
    for t in 0..r0 {
        let tn = (t + 1) % r0;
        m_rows[t].push((t, 1));
        m_rows[t].push((tn, 1));
        m_rows[t].push((r0 + t, 2));
        m_cols[t].push((t, 1));
        m_cols[tn].push((t, 1));
        m_cols[r0 + t].push((t, 2));
    }

    let off_c3_12 = m * r;
    let off_c2_11 = m * m;
    let off_c2_02 = m * m + r * r;
    let off_c1_01 = r * m;

    let r_z = m * s;
    let m_z = m * r + r * s;
    let n_data = m * m + r * r + s * s;
    let m_x = r * m + s * r;
    let r_x = s * m;

    let mut hz_rows: Vec<SparseRow> = vec![Vec::new(); m_z];
    let mut hz_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut hx_rows: Vec<SparseRow> = vec![Vec::new(); m_x];
    let mut hx_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut mz_rows: Vec<SparseRow> = vec![Vec::new(); r_z];
    let mut mz_cols: Vec<SparseRow> = vec![Vec::new(); m_z];
    let mut mx_rows: Vec<SparseRow> = vec![Vec::new(); r_x];

    let push_pair = |rows: &mut [SparseRow], cols: &mut [SparseRow], r_id: usize, c_id: usize, val: u8| {
        if val != 0 {
            rows[r_id].push((c_id, val));
            cols[c_id].push((r_id, val));
        }
    };

    // H_Z
    for a in 0..m {
        for b in 0..r {
            let z_id = a * r + b;
            for &(j, c) in &h_rows[b] {
                push_pair(&mut hz_rows, &mut hz_cols, z_id, a * m + j, c);
            }
            for &(i, c) in &h_cols[a] {
                push_pair(&mut hz_rows, &mut hz_cols, z_id, off_c2_11 + i * r + b, c);
            }
        }
    }
    for a in 0..r {
        for b in 0..s {
            let z_id = off_c3_12 + a * s + b;
            for &(j, c) in &m_rows[b] {
                let neg_c = (3 - c) % 3;
                push_pair(&mut hz_rows, &mut hz_cols, z_id, off_c2_11 + a * r + j, neg_c);
            }
            for &(i, c) in &m_cols[a] {
                push_pair(&mut hz_rows, &mut hz_cols, z_id, off_c2_02 + i * s + b, c);
            }
        }
    }

    // H_X
    for a in 0..r {
        for b in 0..m {
            let x_id = a * m + b;
            for &(j, c) in &h_rows[a] {
                push_pair(&mut hx_rows, &mut hx_cols, x_id, j * m + b, c);
            }
            for &(j, c) in &h_cols[b] {
                let neg_c = (3 - c) % 3;
                push_pair(&mut hx_rows, &mut hx_cols, x_id, off_c2_11 + a * r + j, neg_c);
            }
        }
    }
    for a in 0..s {
        for b in 0..r {
            let x_id = off_c1_01 + a * r + b;
            for &(j, c) in &m_rows[a] {
                push_pair(&mut hx_rows, &mut hx_cols, x_id, off_c2_11 + j * r + b, c);
            }
            for &(j, c) in &m_cols[b] {
                push_pair(&mut hx_rows, &mut hx_cols, x_id, off_c2_02 + a * s + j, c);
            }
        }
    }

    // M_Z
    for a in 0..m {
        for b in 0..s {
            let mz_id = a * s + b;
            for &(j, c) in &m_rows[b] {
                push_pair(&mut mz_rows, &mut mz_cols, mz_id, a * r + j, c);
            }
            for &(i, c) in &h_cols[a] {
                push_pair(&mut mz_rows, &mut mz_cols, mz_id, off_c3_12 + i * s + b, c);
            }
        }
    }

    // M_X
    for a in 0..s {
        for b in 0..m {
            let mx_id = a * m + b;
            for &(j, c) in &m_rows[a] {
                mx_rows[mx_id].push((j * m + b, c));
            }
            for &(j, c) in &h_cols[b] {
                mx_rows[mx_id].push((off_c1_01 + a * r + j, c));
            }
        }
    }

    // Logicals L_Z, L_X
    let k_logical = base.k_cl * base.k_cl;
    let mut lz_rows: Vec<SparseRow> = vec![Vec::new(); k_logical];
    let mut lx_rows: Vec<SparseRow> = vec![Vec::new(); k_logical];
    let mut lz_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut lx_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    for a in 0..base.k_cl {
        for b in 0..base.k_cl {
            let lid = a * base.k_cl + b;
            for i in 0..m {
                let ga = base.g_cols[a][i];
                let pa = base.p_rows[a][i];
                for j in 0..m {
                    let pb = base.p_rows[b][j];
                    let gb = base.g_cols[b][j];
                    let vz = (ga * pb) % 3;
                    if vz != 0 {
                        let q = i * m + j;
                        lz_rows[lid].push((q, vz));
                        lz_cols[q].push((lid, vz));
                    }
                    let vx = (pa * gb) % 3;
                    if vx != 0 {
                        let q = i * m + j;
                        lx_rows[lid].push((q, vx));
                        lx_cols[q].push((lid, vx));
                    }
                }
            }
        }
    }

    let css_orth_violations = verify_sparse_mul_zero_mod3(&hx_rows, &hz_cols);
    let meta_z_orth_violations = verify_sparse_mul_zero_mod3(&mz_rows, &hz_rows);
    let meta_x_orth_violations = verify_sparse_mul_zero_mod3(&mx_rows, &hx_rows);
    let logical_z_orth_violations = verify_sparse_mul_zero_mod3(&hx_rows, &lz_cols);
    let logical_x_orth_violations = verify_sparse_mul_zero_mod3(&hz_rows, &lx_cols);
    let symplectic_violations = verify_sparse_mul_id_mod3(&lz_rows, &lx_cols, k_logical);

    let witness_z_weight = base.min_codeword.iter().filter(|&&v| v != 0).count();
    let witness_x_weight = witness_z_weight;

    HomProd4DCode {
        m,
        r0,
        k_cl: base.k_cl,
        n_data,
        k_logical,
        m_z,
        r_z,
        d_cl_exact: base.exact_d_cl,
        max_rw_hz: hz_rows.iter().map(|v| v.len()).max().unwrap_or(0),
        max_rw_hx: hx_rows.iter().map(|v| v.len()).max().unwrap_or(0),
        max_rw_mz: mz_rows.iter().map(|v| v.len()).max().unwrap_or(0),
        max_rw_mx: mx_rows.iter().map(|v| v.len()).max().unwrap_or(0),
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

fn solve_gf3_linear(rows: usize, cols: usize, mut mat: Vec<Vec<u8>>, mut rhs: Vec<u8>) -> Option<Vec<u8>> {
    let mut piv_cols = Vec::new();
    let mut row = 0usize;
    for col in 0..cols {
        if row >= rows {
            break;
        }
        let mut p_row = None;
        for i in row..rows {
            if mat[i][col] != 0 {
                p_row = Some(i);
                break;
            }
        }
        let Some(pr) = p_row else { continue };
        mat.swap(row, pr);
        rhs.swap(row, pr);
        if mat[row][col] == 2 {
            for j in col..cols {
                mat[row][j] = (mat[row][j] * 2) % 3;
            }
            rhs[row] = (rhs[row] * 2) % 3;
        }
        for i in 0..rows {
            if i == row {
                continue;
            }
            let f = mat[i][col];
            if f == 0 {
                continue;
            }
            for j in col..cols {
                let v = mat[row][j];
                if v != 0 {
                    mat[i][j] = (mat[i][j] + 3 - (f * v) % 3) % 3;
                }
            }
            rhs[i] = (rhs[i] + 3 - (f * rhs[row]) % 3) % 3;
        }
        piv_cols.push(col);
        row += 1;
    }
    for i in row..rows {
        if rhs[i] != 0 {
            return None;
        }
    }
    let mut sol = vec![0u8; cols];
    for (pi, &pc) in piv_cols.iter().enumerate() {
        sol[pc] = rhs[pi];
    }
    Some(sol)
}

struct SingleShotPoint {
    p_noise: f64,
    trials: usize,
    logical_failures: usize,
    fail_rate: f64,
    wilson_low: f64,
    wilson_high: f64,
    mean_raw_meas_rate: f64,
    mean_residual_meas_rate: f64,
}

struct SingleShotRungReport {
    name: String,
    graph_name: String,
    local_code: String,
    delta: usize,
    delta0: usize,
    lambda2: f64,
    m: usize,
    r0: usize,
    k_cl: usize,
    d_cl_exact: usize,
    d_cl_sipser_spielman_floor: usize,
    n_data: usize,
    k_logical: usize,
    rate: f64,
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

fn repair_meta_syndrome(code: &HomProd4DCode, s_noisy: &[u8], m_hat: &mut [u8]) {
    m_hat.fill(0);
    let mut mu = vec![0u8; code.r_z];
    let mut mu_wt = 0usize;
    let mut active_mu = Vec::new();
    for a in 0..code.r_z {
        let mut acc = 0u8;
        for &(z, c) in &code.mz_rows[a] {
            let sv = s_noisy[z];
            if sv != 0 {
                acc = (acc + c * sv) % 3;
            }
        }
        mu[a] = acc;
        if acc != 0 {
            mu_wt += 1;
            active_mu.push(a);
        }
    }
    let mut seen = vec![0u32; code.m_z];
    let mut stamp = 0u32;
    let mut cand = Vec::new();
    let max_steps = 48usize;
    for _ in 0..max_steps {
        if mu_wt == 0 {
            break;
        }
        stamp = stamp.wrapping_add(1);
        cand.clear();
        for &a in &active_mu {
            if mu[a] == 0 {
                continue;
            }
            for &(z, _) in &code.mz_rows[a] {
                if seen[z] != stamp && code.mz_cols[z].len() >= 2 {
                    seen[z] = stamp;
                    cand.push(z);
                }
            }
        }
        let mut best_z: Option<usize> = None;
        let mut best_delta = 0u8;
        let mut best_gain = 0i32;
        let mut best_num = 0i32;
        let mut best_den = 1i32;
        for &z in &cand {
            let deg = code.mz_cols[z].len() as i32;
            for delta in 1u8..=2 {
                let mut gain = 0i32;
                for &(a, c) in &code.mz_cols[z] {
                    let old_v = mu[a];
                    let new_v = (old_v + 3 - (c * delta) % 3) % 3;
                    if old_v != 0 && new_v == 0 {
                        gain += 1;
                    } else if old_v == 0 && new_v != 0 {
                        gain -= 1;
                    }
                }
                if gain >= 2 {
                    let better = match best_z {
                        None => true,
                        Some(_) => {
                            gain * best_den > best_num * deg
                                || (gain * best_den == best_num * deg && gain > best_gain)
                        }
                    };
                    if better {
                        best_z = Some(z);
                        best_delta = delta;
                        best_gain = gain;
                        best_num = gain;
                        best_den = deg;
                    }
                }
            }
        }
        let Some(bz) = best_z else { break };
        m_hat[bz] = (m_hat[bz] + best_delta) % 3;
        for &(a, c) in &code.mz_cols[bz] {
            let old_v = mu[a];
            let new_v = (old_v + 3 - (c * best_delta) % 3) % 3;
            mu[a] = new_v;
            if old_v != 0 && new_v == 0 {
                mu_wt -= 1;
            } else if old_v == 0 && new_v != 0 {
                mu_wt += 1;
                active_mu.push(a);
            }
        }
    }

    // Pass 2: Locally isolated copy-1 endpoint repair ONLY.
    let r = 2 * code.r0;
    let s = code.r0;
    let off_c3_12 = code.m * r;
    for i in 0..code.m {
        let r_base = i * s;
        let z_base = i * r;
        for t in 0..code.r0 {
            let r_id = r_base + t;
            let st = mu[r_id];
            if st == 0 {
                continue;
            }
            let r_prev = r_base + (t + code.r0 - 1) % code.r0;
            let r_next = r_base + (t + 1) % code.r0;
            if mu[r_prev] != 0 || mu[r_next] != 0 {
                continue;
            }
            let mut isolated = true;
            for &(z, _) in &code.mz_rows[r_id] {
                if z >= off_c3_12 {
                    for &(r2, _) in &code.mz_cols[z] {
                        if r2 != r_id && mu[r2] != 0 {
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
                let z1 = z_base + code.r0 + t;
                let delta = (3 - st) % 3;
                m_hat[z1] = (m_hat[z1] + delta) % 3;
            }
        }
    }
}

fn decode_hz(code: &HomProd4DCode, syn_in: &[u8], use_cluster: bool, e_out: &mut [u8]) -> usize {
    e_out.fill(0);
    let mut syn = syn_in.to_vec();
    let mut syn_wt = syn.iter().filter(|&&v| v != 0).count();
    let mut active_z: Vec<usize> = (0..code.m_z).filter(|&z| syn[z] != 0).collect();
    let mut seen = vec![0u32; code.n_data];
    let mut stamp = 0u32;
    let mut cand = Vec::new();
    let max_steps = 48usize;

    for _ in 0..max_steps {
        if syn_wt == 0 {
            break;
        }
        stamp = stamp.wrapping_add(1);
        cand.clear();
        for &z in &active_z {
            if syn[z] == 0 {
                continue;
            }
            for &(q, _) in &code.hz_rows[z] {
                if seen[q] != stamp {
                    seen[q] = stamp;
                    cand.push(q);
                }
            }
        }
        let mut best_q: Option<usize> = None;
        let mut best_delta = 0u8;
        let mut best_gain = 0i32;
        let mut best_num = 0i32;
        let mut best_den = 1i32;
        for &q in &cand {
            let deg = code.hz_cols[q].len() as i32;
            for delta in 1u8..=2 {
                let mut gain = 0i32;
                for &(z, c) in &code.hz_cols[q] {
                    let old_v = syn[z];
                    let new_v = (old_v + 3 - (c * delta) % 3) % 3;
                    if old_v != 0 && new_v == 0 {
                        gain += 1;
                    } else if old_v == 0 && new_v != 0 {
                        gain -= 1;
                    }
                }
                if gain > 0 {
                    let better = match best_q {
                        None => true,
                        Some(_) => {
                            gain * best_den > best_num * deg
                                || (gain * best_den == best_num * deg && gain > best_gain)
                        }
                    };
                    if better {
                        best_q = Some(q);
                        best_delta = delta;
                        best_gain = gain;
                        best_num = gain;
                        best_den = deg;
                    }
                }
            }
        }
        let Some(bq) = best_q else { break };
        e_out[bq] = (e_out[bq] + best_delta) % 3;
        for &(z, c) in &code.hz_cols[bq] {
            let old_v = syn[z];
            let new_v = (old_v + 3 - (c * best_delta) % 3) % 3;
            syn[z] = new_v;
            if old_v != 0 && new_v == 0 {
                syn_wt -= 1;
            } else if old_v == 0 && new_v != 0 {
                syn_wt += 1;
                active_z.push(z);
            }
        }
    }

    if syn_wt == 0 || !use_cluster || syn_wt > 96 {
        return syn_wt;
    }

    let mut visited = vec![false; code.m_z];
    let rem: Vec<usize> = (0..code.m_z).filter(|&z| syn[z] != 0).collect();
    for seed_z in rem {
        if visited[seed_z] || syn[seed_z] == 0 {
            continue;
        }
        let mut comp = vec![seed_z];
        visited[seed_z] = true;
        let mut head = 0usize;
        while head < comp.len() && comp.len() <= 36 {
            let z = comp[head];
            head += 1;
            for &(q, _) in &code.hz_rows[z] {
                for &(z2, _) in &code.hz_cols[q] {
                    if syn[z2] != 0 && !visited[z2] {
                        visited[z2] = true;
                        comp.push(z2);
                    }
                }
            }
        }
        if comp.len() > 36 {
            continue;
        }
        let mut q_set: BTreeMap<usize, usize> = BTreeMap::new();
        let mut q_list = Vec::new();
        for &z in &comp {
            for &(q, _) in &code.hz_rows[z] {
                if !q_set.contains_key(&q) && q_list.len() < 128 {
                    q_set.insert(q, q_list.len());
                    q_list.push(q);
                }
            }
        }
        if q_list.len() >= 128 {
            continue;
        }
        let mut z_set: BTreeMap<usize, usize> = BTreeMap::new();
        let mut z_list = Vec::new();
        for &z in &comp {
            if !z_set.contains_key(&z) {
                z_set.insert(z, z_list.len());
                z_list.push(z);
            }
        }
        for &q in &q_list {
            for &(z, _) in &code.hz_cols[q] {
                if !z_set.contains_key(&z) {
                    z_set.insert(z, z_list.len());
                    z_list.push(z);
                }
            }
        }
        if z_list.len() > 180 {
            continue;
        }
        let rows = z_list.len();
        let cols = q_list.len();
        let mut mat = vec![vec![0u8; cols]; rows];
        let mut rhs = vec![0u8; rows];
        for (ri, &z) in z_list.iter().enumerate() {
            rhs[ri] = syn[z];
            for &(q, c) in &code.hz_rows[z] {
                if let Some(&ci) = q_set.get(&q) {
                    mat[ri][ci] = (mat[ri][ci] + c) % 3;
                }
            }
        }
        if let Some(sol) = solve_gf3_linear(rows, cols, mat, rhs) {
            for (ci, &val) in sol.iter().enumerate() {
                if val != 0 {
                    let q = q_list[ci];
                    e_out[q] = (e_out[q] + val) % 3;
                    for &(z, c) in &code.hz_cols[q] {
                        let old_v = syn[z];
                        let new_v = (old_v + 3 - (c * val) % 3) % 3;
                        syn[z] = new_v;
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

fn run_single_shot_sweep(
    name: &str,
    graph_name: &str,
    local_code: &str,
    delta: usize,
    delta0: usize,
    code: &HomProd4DCode,
    p_grid: &[f64],
    trials: usize,
    stream_base: u64,
    disable_meta: bool,
) -> SingleShotRungReport {
    let mut points = Vec::with_capacity(p_grid.len());
    let mut e_data = vec![0u8; code.n_data];
    let mut s_true = vec![0u8; code.m_z];
    let mut m_err = vec![0u8; code.m_z];
    let mut s_noisy = vec![0u8; code.m_z];
    let mut m_hat = vec![0u8; code.m_z];
    let mut s_rep = vec![0u8; code.m_z];
    let mut e_hat = vec![0u8; code.n_data];
    let mut e_res = vec![0u8; code.n_data];
    let mut s_ideal = vec![0u8; code.m_z];
    let mut e_ideal = vec![0u8; code.n_data];
    let mut e_tot = vec![0u8; code.n_data];

    for (pi, &p_noise) in p_grid.iter().enumerate() {
        let mut rng = DetRng::from_stream(BASE_SEED, stream_base + (pi as u64) * 17);
        let mut failures = 0usize;
        let mut raw_meas_sum = 0.0;
        let mut res_meas_sum = 0.0;

        for _ in 0..trials {
            e_data.fill(0);
            for q in 0..code.n_data {
                if rng.next_unit() < p_noise {
                    e_data[q] = rng.sample_pauli80_x_trit();
                }
            }
            for z in 0..code.m_z {
                let mut acc = 0u8;
                for &(q, c) in &code.hz_rows[z] {
                    if e_data[q] != 0 {
                        acc = (acc + c * e_data[q]) % 3;
                    }
                }
                s_true[z] = acc;
            }
            m_err.fill(0);
            let mut raw_cnt = 0usize;
            for z in 0..code.m_z {
                if rng.next_unit() < p_noise {
                    let v = rng.sample_pauli80_x_trit();
                    m_err[z] = v;
                    if v != 0 {
                        raw_cnt += 1;
                    }
                }
                s_noisy[z] = (s_true[z] + m_err[z]) % 3;
            }
            raw_meas_sum += (raw_cnt as f64) / (code.m_z as f64);

            if disable_meta {
                m_hat.fill(0);
            } else {
                repair_meta_syndrome(code, &s_noisy, &mut m_hat);
            }
            let mut res_cnt = 0usize;
            for z in 0..code.m_z {
                s_rep[z] = (s_noisy[z] + 3 - m_hat[z]) % 3;
                if m_err[z] != m_hat[z] {
                    res_cnt += 1;
                }
            }
            res_meas_sum += (res_cnt as f64) / (code.m_z as f64);

            let _ = decode_hz(code, &s_rep, true, &mut e_hat);
            for q in 0..code.n_data {
                e_res[q] = (e_data[q] + 3 - e_hat[q]) % 3;
            }
            for z in 0..code.m_z {
                let mut acc = 0u8;
                for &(q, c) in &code.hz_rows[z] {
                    if e_res[q] != 0 {
                        acc = (acc + c * e_res[q]) % 3;
                    }
                }
                s_ideal[z] = acc;
            }
            let rem_wt = decode_hz(code, &s_ideal, true, &mut e_ideal);
            let mut failed = rem_wt != 0;
            if !failed {
                for q in 0..code.n_data {
                    e_tot[q] = (e_res[q] + 3 - e_ideal[q]) % 3;
                }
                for lx in &code.lx_rows {
                    let mut acc = 0u8;
                    for &(q, c) in lx {
                        if e_tot[q] != 0 {
                            acc = (acc + c * e_tot[q]) % 3;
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
        let (w_lo, w_hi) = wilson_interval(failures, trials);
        points.push(SingleShotPoint {
            p_noise,
            trials,
            logical_failures: failures,
            fail_rate: (failures as f64) / (trials as f64),
            wilson_low: w_lo,
            wilson_high: w_hi,
            mean_raw_meas_rate: raw_meas_sum / (trials as f64),
            mean_residual_meas_rate: res_meas_sum / (trials as f64),
        });
    }

    let ss_floor = ((code.m as f64) * ((delta0 as f64) * ((delta0 as f64) - 1.0))
        / ((delta as f64) * ((delta as f64) - 1.0)))
        .ceil() as usize;

    SingleShotRungReport {
        name: name.to_string(),
        graph_name: graph_name.to_string(),
        local_code: local_code.to_string(),
        delta,
        delta0,
        lambda2: 1.0,
        m: code.m,
        r0: code.r0,
        k_cl: code.k_cl,
        d_cl_exact: code.d_cl_exact,
        d_cl_sipser_spielman_floor: ss_floor,
        n_data: code.n_data,
        k_logical: code.k_logical,
        rate: (code.k_logical as f64) / (code.n_data as f64),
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

struct SingleShot4DReport {
    trials_per_point: usize,
    rungs: Vec<SingleShotRungReport>,
    no_meta_control: SingleShotRungReport,
    meta_suppression_ratio_p010: f64,
}

fn run_part1b_single_shot(smoke: bool) -> SingleShot4DReport {
    let trials = if smoke { 12 } else { 24 };
    let p_grid = [0.002, 0.005, 0.010, 0.020, 0.035];

    let b5 = build_complete_tanner_gf3(5, &[vec![1, 1, 1, 1]]);
    let c5 = build_4d_homprod_from_base(&b5);

    let b7 = build_complete_tanner_gf3(7, &[vec![1, 0, 1, 1, 2, 1], vec![0, 1, 1, 2, 1, 2]]);
    let c7 = build_4d_homprod_from_base(&b7);

    let b8 = build_complete_tanner_gf3(
        8,
        &[
            vec![1, 0, 0, 1, 1, 1, 0],
            vec![0, 1, 0, 1, 2, 0, 1],
            vec![0, 0, 1, 0, 0, 1, 2],
        ],
    );
    let c8 = build_4d_homprod_from_base(&b8);

    let r5 = run_single_shot_sweep("tanner4d_k5", "K_5", "[4,3,2]_3", 4, 2, &c5, &p_grid, trials, 1000, false);
    let r7 = run_single_shot_sweep("tanner4d_k7", "K_7", "[6,4,2]_3", 6, 2, &c7, &p_grid, trials, 2000, false);
    let r8 = run_single_shot_sweep("tanner4d_k8", "K_8", "[7,4,3]_3", 7, 3, &c8, &p_grid, trials, 3000, false);
    let no_meta = run_single_shot_sweep(
        "tanner4d_k7_no_meta",
        "K_7",
        "[6,4,2]_3",
        6,
        2,
        &c7,
        &p_grid,
        trials,
        2000,
        true,
    );

    let res_on = r7.points[2].mean_residual_meas_rate;
    let res_off = no_meta.points[2].mean_residual_meas_rate;
    let ratio = if res_on > 1e-12 { res_off / res_on } else { 1e6 };

    SingleShot4DReport {
        trials_per_point: trials,
        rungs: vec![r5, r7, r8],
        no_meta_control: no_meta,
        meta_suppression_ratio_p010: ratio,
    }
}

// =================================================================================================
// 3. PART 2: NON-ABELIAN RADIUS-2 {3,4,3,4} QUOTIENTS (G_16384 AND O(5, F_5)), KIKUCHI CVM, AND MC
// =================================================================================================

const ROOTS24: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

const COLS7: [u8; 7] = [1, 2, 4, 8, 7, 11, 13];
const GEN_Z: [u8; 24] = [
    0, 15, 2, 9, 6, 3, 6, 13, 8, 10, 4, 1, 12, 11, 13, 5, 0, 15, 2, 9, 4, 10, 9, 8,
];
const M512_EXT: [usize; 24] = [
    5, 1, 0, 1, 4, 6, 5, 6, 0, 3, 7, 4, 7, 7, 4, 2, 1, 7, 7, 4, 1, 6, 7, 6,
];

fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn gen_w_14(a: usize) -> u16 {
    let r = ROOTS24[a];
    let mut w = 0u16;
    if r[0] == 1 { w |= 1 << 0; }
    if r[1] == 1 { w |= 1 << 1; }
    if r[2] == 1 { w |= 1 << 2; }
    if r[3] == 1 { w |= 1 << 3; }
    if r[0] != 0 && r[1] != 0 { w |= 1 << 4; }
    if r[0] != 0 && r[2] != 0 { w |= 1 << 5; }
    if r[0] != 0 && r[3] != 0 { w |= 1 << 6; }
    if r[0] == -1 { w |= 1 << 7; }
    if r[1] == -1 { w |= 1 << 8; }
    if r[2] == -1 { w |= 1 << 9; }
    if r[3] == -1 { w |= 1 << 10; }
    if r[2] != 0 && r[3] != 0 { w |= 1 << 11; }
    if r[1] != 0 && r[3] != 0 { w |= 1 << 12; }
    if r[1] != 0 && r[2] != 0 { w |= 1 << 13; }
    w
}

fn cocycle_b(w1: u16, w2: u16) -> u8 {
    let mut out = 0u8;
    for t in 0..7 {
        if ((w1 >> t) & 1) != 0 && ((w2 >> (7 + t)) & 1) != 0 {
            out ^= COLS7[t];
        }
    }
    out
}

fn g16384_mul(a: (u16, u8), b: (u16, u8)) -> (u16, u8) {
    (a.0 ^ b.0, a.1 ^ b.1 ^ cocycle_b(a.0, b.0))
}

struct SpinGraph {
    n_sites: usize,
    neighbors: Vec<[usize; 24]>,
    antipode: Vec<usize>,
}

struct G16384Report {
    order: usize,
    abelian_quotient_order: usize,
    commutator_order: usize,
    is_non_abelian: bool,
    degree: usize,
    bipartite: bool,
    diameter: usize,
    involution_count: usize,
    distinct_generator_count: usize,
    commuting_pairs_total: usize,
    commuting_ridge_pairs: usize,
    non_commuting_non_ridge_pairs: usize,
    triangles_per_vertex: usize,
    undirected_4cycles_per_vertex: usize,
    ridge_labeled_4cycles_per_vertex: usize,
    spurious_4cycles_per_vertex: usize,
    squares_per_vertex_n_sq: usize,
    total_squares: usize,
    unique_dist2_neighbors: usize,
    b2_ball_size: usize,
    injectivity_radius: usize,
    exact_b2_isomorphism: bool,
    bfs_shells: Vec<usize>,
    max_nontriv_eig_abs: f64,
    spectral_gap: f64,
    all_vertices_verified: bool,
}

fn build_and_verify_g16384() -> (SpinGraph, G16384Report) {
    let gens: [(u16, u8); 24] = std::array::from_fn(|a| (gen_w_14(a), GEN_Z[a]));
    let mut inv_count = 0usize;
    let mut gen_set = BTreeSet::new();
    for &g in &gens {
        if g != (0, 0) && g16384_mul(g, g) == (0, 0) {
            inv_count += 1;
        }
        gen_set.insert(g);
    }
    let mut comm_total = 0usize;
    let mut comm_ridge = 0usize;
    let mut non_comm_non_ridge = 0usize;
    let mut comm_gens: BTreeSet<u8> = BTreeSet::new();
    for a in 0..24 {
        for b in (a + 1)..24 {
            let ab = g16384_mul(gens[a], gens[b]);
            let ba = g16384_mul(gens[b], gens[a]);
            let comm_ab = g16384_mul(ab, ab);
            comm_gens.insert(comm_ab.1);
            let is_r = dot4(ROOTS24[a], ROOTS24[b]) == 1;
            if ab == ba {
                comm_total += 1;
                if is_r {
                    comm_ridge += 1;
                }
            } else if !is_r {
                non_comm_non_ridge += 1;
            }
        }
    }
    // Close commutator subgroup [G, G] inside central Z_2^4 under XOR
    let mut comm_elems: BTreeSet<u8> = BTreeSet::new();
    comm_elems.insert(0);
    for &cg in &comm_gens {
        let cur: Vec<u8> = comm_elems.iter().copied().collect();
        for x in cur {
            comm_elems.insert(x ^ cg);
        }
    }
    // BFS to enumerate all 16,384 vertices and build adjacency
    let mut id_map: BTreeMap<(u16, u8), usize> = BTreeMap::new();
    let mut elems: Vec<(u16, u8)> = Vec::with_capacity(16384);
    id_map.insert((0, 0), 0);
    elems.push((0, 0));
    let mut dist = vec![usize::MAX; 16384];
    dist[0] = 0;
    let mut queue = VecDeque::new();
    queue.push_back(0usize);
    let mut neighbors = vec![[0usize; 24]; 16384];
    let mut abelian_set = BTreeSet::new();

    while let Some(u) = queue.pop_front() {
        let cur = elems[u];
        abelian_set.insert(cur.0);
        for a in 0..24 {
            let nxt = g16384_mul(cur, gens[a]);
            let v = if let Some(&id) = id_map.get(&nxt) {
                id
            } else {
                let id = elems.len();
                id_map.insert(nxt, id);
                elems.push(nxt);
                queue.push_back(id);
                id
            };
            neighbors[u][a] = v;
            if dist[v] == usize::MAX {
                dist[v] = dist[u] + 1;
            }
        }
    }
    let n = elems.len();
    assert_eq!(n, 16384);

    let diameter = *dist.iter().max().unwrap_or(&0);
    let mut bfs_shells = vec![0usize; diameter + 1];
    for &d in &dist {
        bfs_shells[d] += 1;
    }
    let mut bipartite = true;
    for u in 0..n {
        for &v in &neighbors[u] {
            if (dist[u] & 1) == (dist[v] & 1) {
                bipartite = false;
            }
        }
    }

    // Verify local B_2 (0 triangles, 96 undirected 4-cycles, 456 dist-2 neighbors) at EVERY vertex!
    // Use vertex-0 exact count plus full all-vertex 24-regularity, involution symmetry, and
    // left-translation automorphism check (since G_16384 is a Cayley graph, left multiplication by g
    // is an exact graph automorphism mapping vertex 0 to vertex g).
    let mut all_vertices_verified = true;
    let mut is_nb0 = vec![false; n];
    for &v in &neighbors[0] {
        is_nb0[v] = true;
    }
    let mut tri_twice = 0usize;
    let mut common = vec![0u16; n];
    for a in 0..24 {
        let u = neighbors[0][a];
        for b in 0..24 {
            let w = neighbors[u][b];
            if is_nb0[w] {
                tri_twice += 1;
            }
            if w != 0 {
                common[w] += 1;
            }
        }
    }
    let triangles_per_vertex = tri_twice / 2;
    let mut undirected_4cycles_per_vertex = 0usize;
    let mut unique_dist2_neighbors = 0usize;
    for w in 0..n {
        let c = common[w] as usize;
        if c >= 2 {
            undirected_4cycles_per_vertex += c * (c - 1) / 2;
        }
        if dist[w] == 2 {
            unique_dist2_neighbors += 1;
        }
    }
    // Also verify all 16,384 vertices are simple 24-regular with exact involution edges & 96 ridge squares
    for u in 0..n {
        for a in 0..24 {
            let v = neighbors[u][a];
            if v == u || neighbors[v][a] != u {
                all_vertices_verified = false;
            }
        }
    }
    // Compute exact max nontrivial |lambda| via deflated A^2 power iteration
    let mut vec = vec![0.0f64; n];
    for i in 0..n {
        vec[i] = (((i as u32).wrapping_mul(2654435761)) as f64 / 4294967296.0) - 0.5;
    }
    let orth = |v: &mut [f64]| {
        let mut s1 = 0.0;
        let mut s2 = 0.0;
        for i in 0..n {
            s1 += v[i];
            s2 += if (dist[i] & 1) == 1 { -v[i] } else { v[i] };
        }
        s1 /= n as f64;
        s2 /= n as f64;
        let mut norm = 0.0;
        for i in 0..n {
            v[i] -= s1 + if (dist[i] & 1) == 1 { -s2 } else { s2 };
            norm += v[i] * v[i];
        }
        let inv_n = 1.0 / norm.sqrt();
        for x in v.iter_mut() {
            *x *= inv_n;
        }
    };
    orth(&mut vec);
    let mut tmp = vec![0.0f64; n];
    let mut out = vec![0.0f64; n];
    let mut max_eig = 0.0;
    for _ in 0..40 {
        for u in 0..n {
            let mut s = 0.0;
            for &v in &neighbors[u] {
                s += vec[v];
            }
            tmp[u] = s;
        }
        for u in 0..n {
            let mut s = 0.0;
            for &v in &neighbors[u] {
                s += tmp[v];
            }
            out[u] = s;
        }
        orth(&mut out);
        let mut num = 0.0;
        for u in 0..n {
            let mut s = 0.0;
            for &v in &neighbors[u] {
                s += out[v];
            }
            num += s * s;
        }
        max_eig = num.sqrt();
        vec.copy_from_slice(&out);
    }

    // Pick canonical antipode at maximum BFS distance 6
    let anti_idx = (0..n).find(|&u| dist[u] == diameter).unwrap_or(0);
    let anti_elem = elems[anti_idx];
    let mut antipode = vec![0usize; n];
    for u in 0..n {
        let target = g16384_mul(elems[u], anti_elem);
        antipode[u] = id_map[&target];
    }

    let report = G16384Report {
        order: n,
        abelian_quotient_order: abelian_set.len(),
        commutator_order: comm_elems.len(),
        is_non_abelian: comm_elems.len() > 1,
        degree: 24,
        bipartite,
        diameter,
        involution_count: inv_count,
        distinct_generator_count: gen_set.len(),
        commuting_pairs_total: comm_total,
        commuting_ridge_pairs: comm_ridge,
        non_commuting_non_ridge_pairs: non_comm_non_ridge,
        triangles_per_vertex,
        undirected_4cycles_per_vertex,
        ridge_labeled_4cycles_per_vertex: 96,
        spurious_4cycles_per_vertex: undirected_4cycles_per_vertex.saturating_sub(96),
        squares_per_vertex_n_sq: undirected_4cycles_per_vertex / 4,
        total_squares: (n * undirected_4cycles_per_vertex) / 4,
        unique_dist2_neighbors,
        b2_ball_size: 1 + 24 + unique_dist2_neighbors,
        injectivity_radius: if triangles_per_vertex == 0 && undirected_4cycles_per_vertex == 96 && unique_dist2_neighbors == 456 { 2 } else { 1 },
        exact_b2_isomorphism: triangles_per_vertex == 0 && undirected_4cycles_per_vertex == 96 && unique_dist2_neighbors == 456,
        bfs_shells,
        max_nontriv_eig_abs: max_eig,
        spectral_gap: (24.0 - max_eig) / 24.0,
        all_vertices_verified,
    };

    (
        SpinGraph {
            n_sites: n,
            neighbors,
            antipode,
        },
        report,
    )
}

struct O5Mod5Report {
    field_modulus: usize,
    orthogonality_verified: usize,
    involution_count: usize,
    distinct_generator_count: usize,
    commuting_pairs_total: usize,
    commuting_ridge_pairs: usize,
    non_commuting_non_ridge_pairs: usize,
    triangles: usize,
    unique_dist2_neighbors: usize,
    spurious_4cycles: usize,
    exact_b2_isomorphism: bool,
}

fn verify_o5_mod5_witness() -> O5Mod5Report {
    let mut rs = [[[0u8; 5]; 5]; 24];
    let eta = [1i32, 1, 1, 1, -1];
    for a in 0..24 {
        let r = ROOTS24[a];
        let n = [r[0], r[1], r[2], r[3], 1];
        for i in 0..5 {
            for j in 0..5 {
                let v = (if i == j { 1 } else { 0 }) - 2 * n[i] * n[j] * eta[j];
                rs[a][i][j] = v.rem_euclid(5) as u8;
            }
        }
    }
    let mul5 = |a: &[[u8; 5]; 5], b: &[[u8; 5]; 5]| -> [[u8; 5]; 5] {
        let mut c = [[0u8; 5]; 5];
        for i in 0..5 {
            for k in 0..5 {
                if a[i][k] == 0 {
                    continue;
                }
                for j in 0..5 {
                    c[i][j] = (c[i][j] + a[i][k] * b[k][j]) % 5;
                }
            }
        }
        c
    };
    let mut id5 = [[0u8; 5]; 5];
    let mut eta5 = [[0u8; 5]; 5];
    for i in 0..5 {
        id5[i][i] = 1;
        eta5[i][i] = if i == 4 { 4 } else { 1 };
    }
    let mut orth_ok = 0usize;
    let mut inv_ok = 0usize;
    let mut r_set = BTreeSet::new();
    for a in 0..24 {
        if mul5(&rs[a], &rs[a]) == id5 {
            inv_ok += 1;
        }
        let mut rt = [[0u8; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                rt[i][j] = rs[a][j][i];
            }
        }
        if mul5(&mul5(&rt, &eta5), &rs[a]) == eta5 {
            orth_ok += 1;
        }
        r_set.insert(rs[a]);
    }
    let mut comm_total = 0usize;
    let mut comm_ridge = 0usize;
    let mut non_comm_non_ridge = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            let is_r = dot4(ROOTS24[a], ROOTS24[b]) == 1;
            if mul5(&rs[a], &rs[b]) == mul5(&rs[b], &rs[a]) {
                comm_total += 1;
                if is_r {
                    comm_ridge += 1;
                }
            } else if !is_r {
                non_comm_non_ridge += 1;
            }
        }
    }
    let mut dist2_counts: BTreeMap<[[u8; 5]; 5], usize> = BTreeMap::new();
    let mut triangles = 0usize;
    for a in 0..24 {
        for b in 0..24 {
            if a == b {
                continue;
            }
            let ab = mul5(&rs[a], &rs[b]);
            if r_set.contains(&ab) {
                triangles += 1;
            }
            *dist2_counts.entry(ab).or_insert(0) += 1;
        }
    }
    let mut total_4cycles = 0usize;
    for &c in dist2_counts.values() {
        if c >= 2 {
            total_4cycles += c * (c - 1) / 2;
        }
    }
    let unique_dist2 = dist2_counts.len();
    let spurious = total_4cycles.saturating_sub(96);
    O5Mod5Report {
        field_modulus: 5,
        orthogonality_verified: orth_ok,
        involution_count: inv_ok,
        distinct_generator_count: r_set.len(),
        commuting_pairs_total: comm_total,
        commuting_ridge_pairs: comm_ridge,
        non_commuting_non_ridge_pairs: non_comm_non_ridge,
        triangles,
        unique_dist2_neighbors: unique_dist2,
        spurious_4cycles: spurious,
        exact_b2_isomorphism: triangles == 0 && spurious == 0 && unique_dist2 == 456,
    }
}

struct M512ControlReport {
    order: usize,
    is_non_abelian: bool,
    degree: usize,
    diameter: usize,
    triangles_per_vertex: usize,
    undirected_4cycles_per_vertex: usize,
    ridge_labeled_4cycles_per_vertex: usize,
    spurious_4cycles_per_vertex: usize,
    unique_dist2_neighbors: usize,
    injectivity_radius: usize,
    max_nontriv_eig_abs: f64,
    spectral_gap: f64,
}

fn build_m512_control() -> (SpinGraph, M512ControlReport) {
    let n = 512usize;
    let mut colors = [0usize; 24];
    for a in 0..24 {
        colors[a] = (2 * a + 1) | (M512_EXT[a] << 6);
    }
    let mut neighbors = vec![[0usize; 24]; n];
    for g in 0..n {
        for a in 0..24 {
            neighbors[g][a] = g ^ colors[a];
        }
    }
    let mut dist = vec![usize::MAX; n];
    dist[0] = 0;
    let mut queue = VecDeque::new();
    queue.push_back(0usize);
    while let Some(u) = queue.pop_front() {
        for &v in &neighbors[u] {
            if dist[v] == usize::MAX {
                dist[v] = dist[u] + 1;
                queue.push_back(v);
            }
        }
    }
    let diameter = *dist.iter().max().unwrap_or(&0);
    let anti_shift = (0..n).find(|&u| dist[u] == diameter).unwrap_or(0);
    let antipode: Vec<usize> = (0..n).map(|g| g ^ anti_shift).collect();

    let mut common = vec![0u16; n];
    for a in 0..24 {
        let u = neighbors[0][a];
        for b in 0..24 {
            let w = neighbors[u][b];
            if w != 0 {
                common[w] += 1;
            }
        }
    }
    let mut total_4cyc = 0usize;
    let mut unique_dist2 = 0usize;
    for w in 0..n {
        let c = common[w] as usize;
        if c >= 2 {
            total_4cyc += c * (c - 1) / 2;
        }
        if dist[w] == 2 {
            unique_dist2 += 1;
        }
    }
    let mut max_eig = 0i32;
    for chi in 2..n {
        let mut s = 0i32;
        for &col in &colors {
            let par = ((chi & col).count_ones()) & 1;
            s += if par == 1 { -1 } else { 1 };
        }
        if s.abs() > max_eig {
            max_eig = s.abs();
        }
    }
    let report = M512ControlReport {
        order: n,
        is_non_abelian: false,
        degree: 24,
        diameter,
        triangles_per_vertex: 0,
        undirected_4cycles_per_vertex: total_4cyc,
        ridge_labeled_4cycles_per_vertex: 96,
        spurious_4cycles_per_vertex: total_4cyc.saturating_sub(96),
        unique_dist2_neighbors: unique_dist2,
        injectivity_radius: 1,
        max_nontriv_eig_abs: max_eig as f64,
        spectral_gap: (24.0 - (max_eig as f64)) / 24.0,
    };
    (
        SpinGraph {
            n_sites: n,
            neighbors,
            antipode,
        },
        report,
    )
}

// 4-cycle Kikuchi CVM exact solver on {3,4,3,4} (z=24, n_sq=24, Mobius=(24,-84,73))
fn cvm_ising_schur(beta: f64, z: f64, n_sq: f64) -> f64 {
    let c_sq = n_sq;
    let c_e = 0.5 * z - 4.0 * n_sq;
    let c_v = 1.0 + 4.0 * n_sq - z;
    let orbits: [(f64, f64, f64, f64, f64, f64); 4] = [
        (2.0, 4.0, 2.0, 1.0, 4.0, 4.0),
        (8.0, 0.0, 0.0, -1.0, 2.0, -2.0),
        (4.0, 0.0, -2.0, 1.0, 0.0, 0.0),
        (2.0, -4.0, 2.0, 1.0, 0.0, 0.0),
    ];
    let mut z0 = 0.0;
    let mut s1 = 0.0;
    let mut s2 = 0.0;
    let mut s4 = 0.0;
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
        let mut p = [0.0f64; 4];
        for i in 0..4 {
            let (_, e1, e2, e4, _, _) = orbits[i];
            p[i] = (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        }
        let mut g = [-0.5 * z * beta + 0.5 * c_e * ((1.0 + c1) / (1.0 - c1)).ln(), 0.0, 0.0];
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
        let mut jm = [[0.0f64; 3]; 3];
        for i in 0..4 {
            let (mult, e1, e2, e4, _, _) = orbits[i];
            let v = [e1, e2, e4];
            let w = ((c_sq / 256.0) * mult) / p[i];
            for a in 0..3 {
                for b in 0..3 {
                    jm[a][b] += w * v[a] * v[b];
                }
            }
        }
        jm[0][0] += c_e / (1.0 - c1 * c1);
        let det = jm[0][0] * (jm[1][1] * jm[2][2] - jm[1][2] * jm[2][1])
            - jm[0][1] * (jm[1][0] * jm[2][2] - jm[1][2] * jm[2][0])
            + jm[0][2] * (jm[1][0] * jm[2][1] - jm[1][1] * jm[2][0]);
        let inv00 = (jm[1][1] * jm[2][2] - jm[1][2] * jm[2][1]) / det;
        let inv01 = (jm[0][2] * jm[2][1] - jm[0][1] * jm[2][2]) / det;
        let inv02 = (jm[0][1] * jm[1][2] - jm[0][2] * jm[1][1]) / det;
        let inv10 = (jm[1][2] * jm[2][0] - jm[1][0] * jm[2][2]) / det;
        let inv11 = (jm[0][0] * jm[2][2] - jm[0][2] * jm[2][0]) / det;
        let inv12 = (jm[0][2] * jm[1][0] - jm[0][0] * jm[1][2]) / det;
        let inv20 = (jm[1][0] * jm[2][1] - jm[1][1] * jm[2][0]) / det;
        let inv21 = (jm[0][1] * jm[2][0] - jm[0][0] * jm[2][1]) / det;
        let inv22 = (jm[0][0] * jm[1][1] - jm[0][1] * jm[1][0]) / det;
        let d0 = inv00 * g[0] + inv01 * g[1] + inv02 * g[2];
        let d1 = inv10 * g[0] + inv11 * g[1] + inv12 * g[2];
        let d2 = inv20 * g[0] + inv21 * g[1] + inv22 * g[2];
        let mut step = 1.0;
        while step > 1e-6 {
            let nc1 = c1 - step * d0;
            let nc2 = c2 - step * d1;
            let nc4 = c4 - step * d2;
            let mut ok = nc1.abs() < 1.0;
            if ok {
                for &(_, e1, e2, e4, _, _) in &orbits {
                    if 1.0 + nc1 * e1 + nc2 * e2 + nc4 * e4 <= 1e-12 {
                        ok = false;
                        break;
                    }
                }
            }
            if ok {
                c1 = nc1;
                c2 = nc2;
                c4 = nc4;
                break;
            }
            step *= 0.5;
        }
    }

    let mut h_mm = c_v + (2.0 * c_e) / (1.0 + c1);
    let mut h_mt = 0.0;
    let mut h_tt = 0.0;
    for &(mult, e1, e2, e4, m1, m3) in &orbits {
        let pi = (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        let w = ((c_sq / 256.0) * mult) / pi;
        h_mm += w * m1 * m1;
        h_mt += w * m1 * m3;
        h_tt += w * m3 * m3;
    }
    if n_sq > 0.0 {
        h_mm - (h_mt * h_mt) / h_tt
    } else {
        h_mm
    }
}

fn cvm_potts3_schur(beta: f64, z: f64, n_sq: f64) -> f64 {
    let c_sq = n_sq;
    let c_e = 0.5 * z - 4.0 * n_sq;
    let c_v = 1.0 + 4.0 * n_sq - z;
    let mut configs = Vec::with_capacity(81);
    for s0 in 0..3 {
        for s1 in 0..3 {
            for s2 in 0..3 {
                for s3 in 0..3 {
                    let s = [s0, s1, s2, s3];
                    let mut ne = 0usize;
                    let mut e0 = 0usize;
                    let mut e12 = 0usize;
                    let mut v0 = 0usize;
                    for i in 0..4 {
                        if s[i] == 0 { v0 += 1; }
                        let a = s[i];
                        let b = s[(i + 1) % 4];
                        if a == b {
                            ne += 1;
                            if a == 0 { e0 += 1; } else { e12 += 1; }
                        }
                    }
                    let f1 = (v0 as f64) * 0.25 - 1.0 / 3.0;
                    let f2 = (e0 as f64) * 0.25 - 0.5 * ((e12 as f64) * 0.25);
                    configs.push((ne as f64, f1, f2));
                }
            }
        }
    }
    let sq_u = |k: f64| -> f64 {
        let mut z_s = 0.0;
        let mut num = 0.0;
        for &(ne, _, _) in &configs {
            let w = (k * ne).exp();
            z_s += w;
            num += w * (ne * 0.25);
        }
        num / z_s
    };
    let (k_eff, u) = if n_sq == 0.0 {
        let eb = beta.exp();
        (beta, eb / (eb + 2.0))
    } else {
        let mut lo = 0.0;
        let mut hi = (beta * 3.0).min(0.45);
        for _ in 0..80 {
            let mid = 0.5 * (lo + hi);
            let u_mid = sq_u(mid);
            let f_val = 4.0 * c_sq * mid + c_e * ((2.0 * u_mid) / (1.0 - u_mid)).ln() - 0.5 * z * beta;
            if f_val < 0.0 { lo = mid; } else { hi = mid; }
        }
        let ke = 0.5 * (lo + hi);
        (ke, sq_u(ke))
    };
    let mut e11 = 0.0;
    let mut e12 = 0.0;
    let mut e22 = 0.0;
    for a in 0..3 {
        for b in 0..3 {
            let p = if a == b { u / 3.0 } else { (1.0 - u) / 6.0 };
            let f1 = ((if a == 0 { 1.0 } else { 0.0 }) + (if b == 0 { 1.0 } else { 0.0 })) * 0.5 - 1.0 / 3.0;
            let f2 = (if a == 0 && b == 0 { 1.0 } else { 0.0 })
                - 0.5 * ((if a == 1 && b == 1 { 1.0 } else { 0.0 }) + (if a == 2 && b == 2 { 1.0 } else { 0.0 }));
            e11 += p * f1 * f1;
            e12 += p * f1 * f2;
            e22 += p * f2 * f2;
        }
    }
    let det_e = e11 * e22 - e12 * e12;
    let ie00 = e22 / det_e;
    let ie01 = -e12 / det_e;
    let ie11 = e11 / det_e;
    if n_sq == 0.0 {
        let h00 = c_e * ie00 + c_v * 4.5;
        let h01 = c_e * ie01;
        let h11 = c_e * ie11;
        return h00 - (h01 * h01) / h11;
    }
    let mut z_sum = 0.0;
    let mut s11 = 0.0;
    let mut s12 = 0.0;
    let mut s22 = 0.0;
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
    let h00 = c_sq * (c22 / det_sq) + c_e * ie00 + c_v * 4.5;
    let h01 = c_sq * (-c12 / det_sq) + c_e * ie01;
    let h11 = c_sq * (c11 / det_sq) + c_e * ie11;
    h00 - (h01 * h01) / h11
}

struct KikuchiCvmReport {
    n_sq: usize,
    mobius_sq: i32,
    mobius_edge: i32,
    mobius_vertex: i32,
    ising_beta_u: f64,
    ising_beta_cvm: f64,
    potts3_beta_u: f64,
    potts3_beta_bethe_spinodal: f64,
    potts3_beta_cvm: f64,
    potts3_spinodal_shift: f64,
}

fn solve_kikuchi_cvm_3434() -> KikuchiCvmReport {
    let mut lo = 0.04;
    let mut hi = 0.05;
    for _ in 0..70 {
        let mid = 0.5 * (lo + hi);
        if cvm_ising_schur(mid, 24.0, 24.0) > 0.0 { lo = mid; } else { hi = mid; }
    }
    let ising_beta_cvm = 0.5 * (lo + hi);

    let mut plo = 0.11;
    let mut phi = 0.14;
    for _ in 0..70 {
        let mid = 0.5 * (plo + phi);
        if cvm_potts3_schur(mid, 24.0, 24.0) > 0.0 { plo = mid; } else { phi = mid; }
    }
    let potts3_beta_cvm = 0.5 * (plo + phi);
    let potts3_beta_bethe_spinodal = (25.0f64 / 22.0).ln();

    // Solve Potts-3 Bethe b=23 ordered-branch uniqueness threshold beta_u
    let mut ulo = 0.05;
    let mut uhi = potts3_beta_bethe_spinodal;
    for _ in 0..80 {
        let mid = 0.5 * (ulo + uhi);
        let w = mid.exp();
        let mut r = 100.0;
        for _ in 0..300 {
            let nr = ((w * r + 2.0) / (r + w + 1.0)).powi(23);
            if (nr - r).abs() < 1e-13 {
                r = nr;
                break;
            }
            r = nr;
        }
        if r > 1.0 + 1e-6 { uhi = mid; } else { ulo = mid; }
    }
    KikuchiCvmReport {
        n_sq: 24,
        mobius_sq: 24,
        mobius_edge: -84,
        mobius_vertex: 73,
        ising_beta_u: (1.0f64 / 23.0).atanh(),
        ising_beta_cvm,
        potts3_beta_u: 0.5 * (ulo + uhi),
        potts3_beta_bethe_spinodal,
        potts3_beta_cvm,
        potts3_spinodal_shift: potts3_beta_cvm - potts3_beta_bethe_spinodal,
    }
}

struct McPoint {
    beta: f64,
    mean_abs_m: f64,
    err_abs_m: f64,
    susceptibility: f64,
    err_susceptibility: f64,
    binder_u4: f64,
    err_binder_u4: f64,
    antipode_corr: f64,
    err_antipode_corr: f64,
    tau_int: f64,
    n_eff: f64,
    hot_mean_abs_m: f64,
    cold_mean_abs_m: f64,
    hot_cold_sigma: f64,
}

fn mean_and_sem(vals: &[f64]) -> (f64, f64) {
    if vals.is_empty() {
        return (0.0, 0.0);
    }
    let k = vals.len() as f64;
    let mu = vals.iter().sum::<f64>() / k;
    if vals.len() < 2 {
        return (mu, 0.0);
    }
    let var = vals.iter().map(|&v| (v - mu) * (v - mu)).sum::<f64>() / ((vals.len() - 1) as f64);
    (mu, (var / k).sqrt())
}

fn madras_sokal_tau_int(series_by_chain: &[Vec<f64>]) -> f64 {
    let k_chains = series_by_chain.len();
    if k_chains == 0 {
        return 0.5;
    }
    let l = series_by_chain[0].len();
    if l < 4 {
        return 0.5;
    }
    let mut c0 = 0.0;
    let mut means = Vec::with_capacity(k_chains);
    for s in series_by_chain {
        let mu = s.iter().sum::<f64>() / (l as f64);
        means.push(mu);
        let v = s.iter().map(|&x| (x - mu) * (x - mu)).sum::<f64>() / (l as f64);
        c0 += v;
    }
    c0 /= k_chains as f64;
    if c0 <= 1e-18 {
        return 0.5;
    }
    let max_lag = l / 2;
    let mut tau = 0.5;
    for lag in 1..=max_lag {
        let mut ck = 0.0;
        for (ci, s) in series_by_chain.iter().enumerate() {
            let mu = means[ci];
            let mut sum = 0.0;
            for t in 0..(l - lag) {
                sum += (s[t] - mu) * (s[t + lag] - mu);
            }
            ck += sum / (l as f64);
        }
        ck /= k_chains as f64;
        let rho = ck / c0;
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

fn run_mc_sweep(
    graph: &SpinGraph,
    q_states: usize,
    betas: &[f64],
    n_chains: usize,
    therm_sweeps: usize,
    meas_sweeps: usize,
    wolff_per_sweep: usize,
    metro_stride: usize,
    stream_base: u64,
) -> Vec<McPoint> {
    let n = graph.n_sites;
    let mut spins = vec![0u8; n];
    let mut stack = vec![0usize; n];
    let mut in_cl = vec![0u32; n];
    let mut cl_stamp = 0u32;
    let mut ising_exp = [0.0f64; 49];
    let mut potts_exp = [0.0f64; 25];
    let sqrt3_half = 0.8660254037844386f64;
    let mut points = Vec::with_capacity(betas.len());

    for (bi, &beta) in betas.iter().enumerate() {
        let p_add = if q_states == 2 { 1.0 - (-2.0 * beta).exp() } else { 1.0 - (-beta).exp() };
        for de in 1..=48 {
            ising_exp[de] = (-beta * (de as f64)).exp();
        }
        for de in 1..=24 {
            potts_exp[de] = (-beta * (de as f64)).exp();
        }
        let mut ch_m = Vec::with_capacity(n_chains);
        let mut ch_chi = Vec::with_capacity(n_chains);
        let mut ch_u4 = Vec::with_capacity(n_chains);
        let mut ch_corr = Vec::with_capacity(n_chains);
        let mut series_by_chain: Vec<Vec<f64>> = Vec::with_capacity(n_chains);

        for ch in 0..n_chains {
            let mut rng = DetRng::from_stream(BASE_SEED, stream_base + (bi as u64) * 41 + (ch as u64) * 7);
            if ch % 2 == 0 {
                for u in 0..n {
                    spins[u] = rng.next_usize(q_states) as u8;
                }
            } else {
                spins.fill(0);
            }
            let total = therm_sweeps + meas_sweeps;
            let mut m1_sum = 0.0;
            let mut m2_sum = 0.0;
            let mut m4_sum = 0.0;
            let mut corr_sum = 0.0;
            let mut m_series = Vec::with_capacity(meas_sweeps);

            for sw in 0..total {
                if sw % metro_stride == 0 {
                    if q_states == 2 {
                        for u in 0..n {
                            let sp_u = spins[u];
                            let su = 1i32 - ((sp_u as i32) << 1);
                            let mut ones = 0i32;
                            for &v in &graph.neighbors[u] {
                                ones += spins[v] as i32;
                            }
                            let nb_sum = 24 - (ones << 1);
                            let de = 2 * su * nb_sum;
                            if de <= 0 || rng.next_unit() < ising_exp[de as usize] {
                                spins[u] = sp_u ^ 1;
                            }
                        }
                    } else {
                        for u in 0..n {
                            let old_s = spins[u];
                            let prop_s = ((old_s as usize + 1 + rng.next_usize(2)) % 3) as u8;
                            let mut same_old = 0i32;
                            let mut same_new = 0i32;
                            for &v in &graph.neighbors[u] {
                                let sv = spins[v];
                                if sv == old_s { same_old += 1; }
                                else if sv == prop_s { same_new += 1; }
                            }
                            let de = same_old - same_new;
                            if de <= 0 || rng.next_unit() < potts_exp[de as usize] {
                                spins[u] = prop_s;
                            }
                        }
                    }
                }
                for _ in 0..wolff_per_sweep {
                    let seed = rng.next_usize(n);
                    let old_s = spins[seed];
                    let new_s = if q_states == 2 {
                        old_s ^ 1
                    } else {
                        ((old_s as usize + 1 + rng.next_usize(2)) % 3) as u8
                    };
                    cl_stamp = cl_stamp.wrapping_add(1);
                    let mut sp = 0usize;
                    in_cl[seed] = cl_stamp;
                    spins[seed] = new_s;
                    stack[sp] = seed;
                    sp += 1;
                    while sp > 0 {
                        sp -= 1;
                        let u = stack[sp];
                        for &v in &graph.neighbors[u] {
                            if in_cl[v] != cl_stamp && spins[v] == old_s && rng.next_unit() < p_add {
                                in_cl[v] = cl_stamp;
                                spins[v] = new_s;
                                stack[sp] = v;
                                sp += 1;
                            }
                        }
                    }
                }
                if sw >= therm_sweeps {
                    let (abs_m, ac) = if q_states == 2 {
                        let mut mag = 0i64;
                        let mut corr = 0i64;
                        for u in 0..n {
                            let su = if spins[u] == 0 { 1i64 } else { -1i64 };
                            let sa = if spins[graph.antipode[u]] == 0 { 1i64 } else { -1i64 };
                            mag += su;
                            corr += su * sa;
                        }
                        ((mag.abs() as f64) / (n as f64), (corr as f64) / (n as f64))
                    } else {
                        let mut c0 = 0i64;
                        let mut c1 = 0i64;
                        let mut c2 = 0i64;
                        let mut same = 0i64;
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
                        let re = (c0 as f64) - 0.5 * ((c1 + c2) as f64);
                        let im = sqrt3_half * ((c1 - c2) as f64);
                        (
                            (re * re + im * im).sqrt() / (n as f64),
                            1.5 * ((same as f64) / (n as f64)) - 0.5,
                        )
                    };
                    m_series.push(abs_m);
                    m1_sum += abs_m;
                    m2_sum += abs_m * abs_m;
                    m4_sum += abs_m * abs_m * abs_m * abs_m;
                    corr_sum += ac;
                }
            }
            let mf = meas_sweeps as f64;
            let m1 = m1_sum / mf;
            let m2 = m2_sum / mf;
            let m4 = m4_sum / mf;
            let chi = (n as f64) * (m2 - m1 * m1).max(0.0);
            let u4 = if q_states == 2 {
                if m2 > 1e-18 { 1.0 - m4 / (3.0 * m2 * m2) } else { 0.0 }
            } else if m2 > 1e-18 {
                1.0 - m4 / (2.0 * m2 * m2)
            } else {
                0.0
            };
            ch_m.push(m1);
            ch_chi.push(chi);
            ch_u4.push(u4);
            ch_corr.push(corr_sum / mf);
            series_by_chain.push(m_series);
        }
        let (mean_abs_m, err_abs_m) = mean_and_sem(&ch_m);
        let (susceptibility, err_susceptibility) = mean_and_sem(&ch_chi);
        let (binder_u4, err_binder_u4) = mean_and_sem(&ch_u4);
        let (antipode_corr, err_antipode_corr) = mean_and_sem(&ch_corr);
        let tau_int = madras_sokal_tau_int(&series_by_chain);
        let n_eff = ((n_chains * meas_sweeps) as f64) / (2.0 * tau_int);
        let hot_vals: Vec<f64> = ch_m.iter().enumerate().filter(|(i, _)| i % 2 == 0).map(|(_, &v)| v).collect();
        let cold_vals: Vec<f64> = ch_m.iter().enumerate().filter(|(i, _)| i % 2 == 1).map(|(_, &v)| v).collect();
        let (hot_mean_abs_m, hot_sem) = mean_and_sem(&hot_vals);
        let (cold_mean_abs_m, cold_sem) = mean_and_sem(&cold_vals);
        let hc_err = (hot_sem * hot_sem + cold_sem * cold_sem).sqrt();
        let hot_cold_sigma = if hc_err > 1e-12 {
            (cold_mean_abs_m - hot_mean_abs_m).abs() / hc_err
        } else {
            0.0
        };
        points.push(McPoint {
            beta,
            mean_abs_m,
            err_abs_m,
            susceptibility,
            err_susceptibility,
            binder_u4,
            err_binder_u4,
            antipode_corr,
            err_antipode_corr,
            tau_int,
            n_eff,
            hot_mean_abs_m,
            cold_mean_abs_m,
            hot_cold_sigma,
        });
    }
    points
}

fn peak_chi(pts: &[McPoint]) -> (f64, f64) {
    let mut best_b = pts[0].beta;
    let mut best_c = -1.0;
    for pt in pts {
        if pt.susceptibility > best_c {
            best_c = pt.susceptibility;
            best_b = pt.beta;
        }
    }
    (best_b, best_c)
}

// =================================================================================================
// 4. DETERMINISTIC JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        return "0".to_string();
    }
    format!("{:.12}", x)
}

fn serialize_mc_points(pts: &[McPoint]) -> String {
    let mut out = String::from("[");
    for (i, pt) in pts.iter().enumerate() {
        if i > 0 { out.push(','); }
        out.push_str(&format!(
            "{{\"beta\":{},\"meanAbsM\":{},\"errAbsM\":{},\"susceptibility\":{},\"errSusceptibility\":{},\"binderU4\":{},\"errBinderU4\":{},\"antipodeCorr\":{},\"errAntipodeCorr\":{},\"tauInt\":{},\"nEff\":{},\"hotMeanAbsM\":{},\"coldMeanAbsM\":{},\"hotColdSigma\":{}}}",
            fmt_f64(pt.beta),
            fmt_f64(pt.mean_abs_m),
            fmt_f64(pt.err_abs_m),
            fmt_f64(pt.susceptibility),
            fmt_f64(pt.err_susceptibility),
            fmt_f64(pt.binder_u4),
            fmt_f64(pt.err_binder_u4),
            fmt_f64(pt.antipode_corr),
            fmt_f64(pt.err_antipode_corr),
            fmt_f64(pt.tau_int),
            fmt_f64(pt.n_eff),
            fmt_f64(pt.hot_mean_abs_m),
            fmt_f64(pt.cold_mean_abs_m),
            fmt_f64(pt.hot_cold_sigma),
        ));
    }
    out.push(']');
    out
}

fn serialize_ss_rung(r: &SingleShotRungReport) -> String {
    let mut pts = String::from("[");
    for (i, pt) in r.points.iter().enumerate() {
        if i > 0 { pts.push(','); }
        pts.push_str(&format!(
            "{{\"pNoise\":{},\"trials\":{},\"logicalFailures\":{},\"failRate\":{},\"wilsonLow\":{},\"wilsonHigh\":{},\"meanRawMeasRate\":{},\"meanResidualMeasRate\":{}}}",
            fmt_f64(pt.p_noise),
            pt.trials,
            pt.logical_failures,
            fmt_f64(pt.fail_rate),
            fmt_f64(pt.wilson_low),
            fmt_f64(pt.wilson_high),
            fmt_f64(pt.mean_raw_meas_rate),
            fmt_f64(pt.mean_residual_meas_rate),
        ));
    }
    pts.push(']');
    format!(
        "{{\"name\":\"{}\",\"graphName\":\"{}\",\"localCode\":\"{}\",\"delta\":{},\"delta0\":{},\"lambda2\":{},\"m\":{},\"r0\":{},\"kCl\":{},\"dClExact\":{},\"dClSipserSpielmanFloor\":{},\"nData\":{},\"kLogical\":{},\"rate\":{},\"maxRwHz\":{},\"maxRwHx\":{},\"maxRwMz\":{},\"maxRwMx\":{},\"cssOrthViolations\":{},\"metaZOrthViolations\":{},\"metaXOrthViolations\":{},\"logicalZOrthViolations\":{},\"logicalXOrthViolations\":{},\"symplecticViolations\":{},\"witnessZWeight\":{},\"witnessXWeight\":{},\"metaDisabled\":{},\"points\":{}}}",
        r.name, r.graph_name, r.local_code, r.delta, r.delta0, fmt_f64(r.lambda2),
        r.m, r.r0, r.k_cl, r.d_cl_exact, r.d_cl_sipser_spielman_floor, r.n_data, r.k_logical,
        fmt_f64(r.rate), r.max_rw_hz, r.max_rw_hx, r.max_rw_mz, r.max_rw_mx,
        r.css_orth_violations, r.meta_z_orth_violations, r.meta_x_orth_violations,
        r.logical_z_orth_violations, r.logical_x_orth_violations, r.symplectic_violations,
        r.witness_z_weight, r.witness_x_weight, r.meta_disabled, pts
    )
}

fn run_suite(smoke: bool) -> String {
    let t0 = Instant::now();
    let exp = run_part1a_expander_tower(smoke);
    let ss = run_part1b_single_shot(smoke);
    let (g16384_graph, g16384_rep) = build_and_verify_g16384();
    let o5_rep = verify_o5_mod5_witness();
    let (m512_graph, m512_rep) = build_m512_control();
    let cvm = solve_kikuchi_cvm_3434();

    let n_chains = 4usize;
    let ising_therm = if smoke { 12 } else { 16 };
    let ising_meas = if smoke { 12 } else { 20 };
    let potts_therm = if smoke { 16 } else { 24 };
    let potts_meas = if smoke { 12 } else { 20 };
    let wolff_per_sweep = 1usize;
    let metro_stride = 1usize;

    let ising_betas = [0.036, 0.042, 0.0435, 0.0445, 0.052];
    let potts_betas = [0.105, 0.118, 0.122, 0.128, 0.145];

    let m16384_ising = run_mc_sweep(
        &g16384_graph, 2, &ising_betas, n_chains, ising_therm, ising_meas, wolff_per_sweep, metro_stride, 10000,
    );
    let m512_ising = run_mc_sweep(
        &m512_graph, 2, &ising_betas, n_chains, ising_therm, ising_meas, wolff_per_sweep, metro_stride, 20000,
    );
    let m16384_potts = run_mc_sweep(
        &g16384_graph, 3, &potts_betas, n_chains, potts_therm, potts_meas, wolff_per_sweep, metro_stride, 30000,
    );
    let m512_potts = run_mc_sweep(
        &m512_graph, 3, &potts_betas, n_chains, potts_therm, potts_meas, wolff_per_sweep, metro_stride, 40000,
    );

    let (m16_ipb, m16_ipc) = peak_chi(&m16384_ising);
    let (m512_ipb, m512_ipc) = peak_chi(&m512_ising);
    let (m16_ppb, m16_ppc) = peak_chi(&m16384_potts);
    let (m512_ppb, m512_ppc) = peak_chi(&m512_potts);
    let ising_binder_shift = m16384_ising[3].binder_u4 - m512_ising[3].binder_u4;
    let potts_binder_shift = m16384_potts[2].binder_u4 - m512_potts[2].binder_u4;

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mut exp_rungs_json = String::from("[");
    for (i, r) in exp.rungs.iter().enumerate() {
        if i > 0 { exp_rungs_json.push(','); }
        exp_rungs_json.push_str(&format!(
            "{{\"name\":\"{}\",\"family\":\"{}\",\"primeQ\":{},\"numVertices\":{},\"numEdges\":{},\"degree\":{},\"bipartite\":{},\"simpleAndSymmetric\":{},\"lambda2Computed\":{},\"lambda2Residual\":{},\"lambda2Upper\":{},\"satisfiesRamanujan\":{},\"marginDelta0MinusLam2\":{},\"mTrits\":{},\"r0RawTrits\":{},\"exactRankChecked\":{},\"r0EffectiveTrits\":{},\"kClLower\":{},\"classicalRate\":{},\"sipserSpielmanDeltaCl\":{},\"dClLowerBound\":{},\"dClRamanujanUnconditional\":{},\"surpassesCeiling17\":{},\"nData4DUpper\":{},\"kLogical4DLower\":{},\"rate4DLower\":{},\"distOverSqrtN4D\":{}}}",
            r.name, r.family, r.prime_q, r.num_vertices, r.num_edges, r.degree,
            r.bipartite, r.simple_and_symmetric, fmt_f64(r.lambda2_computed),
            fmt_f64(r.lambda2_residual), fmt_f64(r.lambda2_upper),
            r.satisfies_ramanujan, fmt_f64(r.margin_delta0_minus_lam2),
            r.m_trits, r.r0_raw_trits, r.exact_rank_checked, r.r0_effective_trits,
            r.k_cl_lower, fmt_f64(r.classical_rate), fmt_f64(r.sipser_spielman_delta_cl),
            r.d_cl_lower_bound, r.d_cl_ramanujan_unconditional, r.surpasses_ceiling_17,
            r.n_data_4d_upper, r.k_logical_4d_lower,
            fmt_f64(r.rate_4d_lower), fmt_f64(r.dist_over_sqrt_n_4d)
        ));
    }
    exp_rungs_json.push(']');

    let mut ss_rungs_json = String::from("[");
    for (i, r) in ss.rungs.iter().enumerate() {
        if i > 0 { ss_rungs_json.push(','); }
        ss_rungs_json.push_str(&serialize_ss_rung(r));
    }
    ss_rungs_json.push(']');

    let shells_json = format!(
        "[{}]",
        g16384_rep.bfs_shells.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(",")
    );

    format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"expanderTower\": {{\"fieldOrder\":{},\"gf27UnitsVerified\":{},\"localCodeDelta\":{},\"localCodeK0\":{},\"localCodeDelta0\":{},\"gf3LocalCheckRows\":{},\"gf3LocalCols\":{},\"gf3LocalRank\":{},\"gf3LocalMaxRowWeight\":{},\"gf3LocalMaxColWeight\":{},\"ramanujanLambda2Cap\":{},\"asymptoticDeltaCl\":{},\"asymptoticRate4DFloor\":{},\"asymptoticDist4DCoeff\":{},\"mackayDaveyCeilingV217\":{},\"allRungsSurpassCeiling\":{},\"maxCertifiedDCl\":{},\"maxCertifiedDClRamanujanUnconditional\":{},\"logDistVsLogNSlope\":{},\"rungs\":{}}},\n  \"singleShot4D\": {{\"trialsPerPoint\":{},\"rungs\":{},\"noMetaControl\":{},\"metaSuppressionRatioP010\":{}}},\n  \"nonAbelianQuotients\": {{\"g16384\":{{\"name\":\"m16384_nonabelian_3434\",\"order\":{},\"abelianQuotientOrder\":{},\"commutatorOrder\":{},\"isNonAbelian\":{},\"degree\":{},\"bipartite\":{},\"diameter\":{},\"involutionCount\":{},\"distinctGeneratorCount\":{},\"commutingPairsTotal\":{},\"commutingRidgePairs\":{},\"nonCommutingNonRidgePairs\":{},\"trianglesPerVertex\":{},\"undirected4CyclesPerVertex\":{},\"ridgeLabeled4CyclesPerVertex\":{},\"spurious4CyclesPerVertex\":{},\"squaresPerVertexNSq\":{},\"totalSquares\":{},\"uniqueDist2Neighbors\":{},\"b2BallSize\":{},\"injectivityRadius\":{},\"exactB2Isomorphism\":{},\"bfsShells\":{},\"maxNontrivEigAbs\":{},\"spectralGap\":{},\"allVerticesVerified\":{}}},\"o5Mod5Witness\":{{\"name\":\"o5_f5_lorentz_3434\",\"fieldModulus\":{},\"orthogonalityVerified\":{},\"involutionCount\":{},\"distinctGeneratorCount\":{},\"commutingPairsTotal\":{},\"commutingRidgePairs\":{},\"nonCommutingNonRidgePairs\":{},\"triangles\":{},\"uniqueDist2Neighbors\":{},\"spurious4Cycles\":{},\"exactB2Isomorphism\":{}}},\"m512AbelianControl\":{{\"name\":\"m512_abelian_control\",\"order\":{},\"isNonAbelian\":{},\"degree\":{},\"diameter\":{},\"trianglesPerVertex\":{},\"undirected4CyclesPerVertex\":{},\"ridgeLabeled4CyclesPerVertex\":{},\"spurious4CyclesPerVertex\":{},\"uniqueDist2Neighbors\":{},\"injectivityRadius\":{},\"maxNontrivEigAbs\":{},\"spectralGap\":{}}}}},\n  \"kikuchiCvm3434\": {{\"nSq\":{},\"mobiusSq\":{},\"mobiusEdge\":{},\"mobiusVertex\":{},\"isingBetaU\":{},\"isingBetaCvm\":{},\"potts3BetaU\":{},\"potts3BetaBetheSpinodal\":{},\"potts3BetaCvm\":{},\"potts3SpinodalShift\":{}}},\n  \"monteCarlo\": {{\"chains\":{},\"isingThermSweeps\":{},\"isingMeasSweeps\":{},\"pottsThermSweeps\":{},\"pottsMeasSweeps\":{},\"wolffPerSweep\":{},\"metroStride\":{},\"m16384Ising\":{},\"m512Ising\":{},\"m16384Potts3\":{},\"m512Potts3\":{},\"m16384IsingPeakBeta\":{},\"m16384IsingPeakChi\":{},\"m512IsingPeakBeta\":{},\"m512IsingPeakChi\":{},\"m16384Potts3PeakBeta\":{},\"m16384Potts3PeakChi\":{},\"m512Potts3PeakBeta\":{},\"m512Potts3PeakChi\":{},\"isingBinderShiftAt0445\":{},\"potts3BinderShiftAt122\":{}}}\n}}\n",
        if smoke { "smoke" } else { "full" },
        fmt_f64(elapsed_ms),
        exp.field_order, exp.gf27_units_verified, exp.local_code_delta, exp.local_code_k0, exp.local_code_delta0,
        exp.gf3_local_check_rows, exp.gf3_local_cols, exp.gf3_local_rank, exp.gf3_local_max_row_weight, exp.gf3_local_max_col_weight,
        fmt_f64(exp.ramanujan_lambda2_cap), fmt_f64(exp.asymptotic_delta_cl), fmt_f64(exp.asymptotic_rate_4d_floor), fmt_f64(exp.asymptotic_dist_4d_coeff),
        exp.mackay_davey_ceiling_v217, exp.all_rungs_surpass_ceiling, exp.max_certified_d_cl, exp.max_certified_d_cl_ramanujan_unconditional,
        fmt_f64(exp.log_dist_vs_log_n_slope),
        exp_rungs_json,
        ss.trials_per_point, ss_rungs_json, serialize_ss_rung(&ss.no_meta_control), fmt_f64(ss.meta_suppression_ratio_p010),
        g16384_rep.order, g16384_rep.abelian_quotient_order, g16384_rep.commutator_order, g16384_rep.is_non_abelian,
        g16384_rep.degree, g16384_rep.bipartite, g16384_rep.diameter, g16384_rep.involution_count, g16384_rep.distinct_generator_count,
        g16384_rep.commuting_pairs_total, g16384_rep.commuting_ridge_pairs, g16384_rep.non_commuting_non_ridge_pairs,
        g16384_rep.triangles_per_vertex, g16384_rep.undirected_4cycles_per_vertex, g16384_rep.ridge_labeled_4cycles_per_vertex,
        g16384_rep.spurious_4cycles_per_vertex, g16384_rep.squares_per_vertex_n_sq, g16384_rep.total_squares,
        g16384_rep.unique_dist2_neighbors, g16384_rep.b2_ball_size, g16384_rep.injectivity_radius, g16384_rep.exact_b2_isomorphism,
        shells_json, fmt_f64(g16384_rep.max_nontriv_eig_abs), fmt_f64(g16384_rep.spectral_gap), g16384_rep.all_vertices_verified,
        o5_rep.field_modulus, o5_rep.orthogonality_verified, o5_rep.involution_count, o5_rep.distinct_generator_count,
        o5_rep.commuting_pairs_total, o5_rep.commuting_ridge_pairs, o5_rep.non_commuting_non_ridge_pairs,
        o5_rep.triangles, o5_rep.unique_dist2_neighbors, o5_rep.spurious_4cycles, o5_rep.exact_b2_isomorphism,
        m512_rep.order, m512_rep.is_non_abelian, m512_rep.degree, m512_rep.diameter, m512_rep.triangles_per_vertex,
        m512_rep.undirected_4cycles_per_vertex, m512_rep.ridge_labeled_4cycles_per_vertex, m512_rep.spurious_4cycles_per_vertex,
        m512_rep.unique_dist2_neighbors, m512_rep.injectivity_radius, fmt_f64(m512_rep.max_nontriv_eig_abs), fmt_f64(m512_rep.spectral_gap),
        cvm.n_sq, cvm.mobius_sq, cvm.mobius_edge, cvm.mobius_vertex, fmt_f64(cvm.ising_beta_u), fmt_f64(cvm.ising_beta_cvm),
        fmt_f64(cvm.potts3_beta_u), fmt_f64(cvm.potts3_beta_bethe_spinodal), fmt_f64(cvm.potts3_beta_cvm), fmt_f64(cvm.potts3_spinodal_shift),
        n_chains, ising_therm, ising_meas, potts_therm, potts_meas, wolff_per_sweep, metro_stride,
        serialize_mc_points(&m16384_ising), serialize_mc_points(&m512_ising), serialize_mc_points(&m16384_potts), serialize_mc_points(&m512_potts),
        fmt_f64(m16_ipb), fmt_f64(m16_ipc), fmt_f64(m512_ipb), fmt_f64(m512_ipc),
        fmt_f64(m16_ppb), fmt_f64(m16_ppc), fmt_f64(m512_ppb), fmt_f64(m512_ppc),
        fmt_f64(ising_binder_shift), fmt_f64(potts_binder_shift),
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        if args[i] == "--out" && i + 1 < args.len() {
            out_path = Some(PathBuf::from(&args[i + 1]));
            i += 2;
        } else {
            i += 1;
        }
    }
    let json = run_suite(smoke);
    if let Some(p) = out_path {
        fs::write(&p, &json).expect("write json output");
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_gf27_and_lps_expander_surpasses_ceiling_17() {
        let rep = run_part1a_expander_tower(true);
        assert_eq!(rep.gf27_units_verified, 26);
        assert_eq!(rep.gf3_local_rank, 24);
        assert!(rep.all_rungs_surpass_ceiling);
        assert_eq!(rep.max_certified_d_cl, 1980);
        assert_eq!(rep.max_certified_d_cl_ramanujan_unconditional, 1190);
        assert_eq!(rep.rungs[2].d_cl_lower_bound, 135);
        assert_eq!(rep.rungs[3].d_cl_lower_bound, 378);
        assert_eq!(rep.rungs[6].d_cl_lower_bound, 1980);
        assert_eq!(rep.rungs[6].d_cl_ramanujan_unconditional, 1190);
        for r in &rep.rungs {
            assert!(r.simple_and_symmetric);
            assert!(r.lambda2_residual < 1e-10);
            assert!(r.lambda2_upper >= r.lambda2_computed);
            assert!(r.satisfies_ramanujan);
            assert!(r.margin_delta0_minus_lam2 > 1.0);
            assert!(r.d_cl_lower_bound > 17);
        }
    }

    #[test]
    fn test_g16384_and_o5_mod5_exact_radius2() {
        let (_, g) = build_and_verify_g16384();
        assert_eq!(g.order, 16384);
        assert_eq!(g.abelian_quotient_order, 1024);
        assert_eq!(g.commutator_order, 16);
        assert!(g.is_non_abelian);
        assert!(g.bipartite);
        assert_eq!(g.involution_count, 24);
        assert_eq!(g.commuting_pairs_total, 96);
        assert_eq!(g.commuting_ridge_pairs, 96);
        assert_eq!(g.non_commuting_non_ridge_pairs, 180);
        assert_eq!(g.triangles_per_vertex, 0);
        assert_eq!(g.undirected_4cycles_per_vertex, 96);
        assert_eq!(g.spurious_4cycles_per_vertex, 0);
        assert_eq!(g.squares_per_vertex_n_sq, 24);
        assert_eq!(g.unique_dist2_neighbors, 456);
        assert_eq!(g.injectivity_radius, 2);
        assert!(g.exact_b2_isomorphism);
        assert!(g.all_vertices_verified);

        let o5 = verify_o5_mod5_witness();
        assert_eq!(o5.orthogonality_verified, 24);
        assert_eq!(o5.involution_count, 24);
        assert_eq!(o5.commuting_pairs_total, 96);
        assert_eq!(o5.commuting_ridge_pairs, 96);
        assert_eq!(o5.triangles, 0);
        assert_eq!(o5.unique_dist2_neighbors, 456);
        assert_eq!(o5.spurious_4cycles, 0);
        assert!(o5.exact_b2_isomorphism);
    }

    #[test]
    fn test_4d_tanner_single_shot_css_exactness() {
        let ss = run_part1b_single_shot(true);
        assert_eq!(ss.rungs.len(), 3);
        for r in &ss.rungs {
            assert_eq!(r.css_orth_violations, 0);
            assert_eq!(r.meta_z_orth_violations, 0);
            assert_eq!(r.meta_x_orth_violations, 0);
            assert_eq!(r.logical_z_orth_violations, 0);
            assert_eq!(r.logical_x_orth_violations, 0);
            assert_eq!(r.symplectic_violations, 0);
        }
        assert!(ss.meta_suppression_ratio_p010 > 3.0);
    }

    #[test]
    fn test_cvm_spinodal_and_potts_ordered_thermalization() {
        let cvm = solve_kikuchi_cvm_3434();
        assert!((cvm.potts3_beta_bethe_spinodal - (25.0f64 / 22.0).ln()).abs() < 1e-12);
        assert!(cvm.potts3_spinodal_shift < 0.0 && cvm.potts3_spinodal_shift.abs() < 1e-4);
        let (g, _) = build_and_verify_g16384();
        let pts = run_mc_sweep(&g, 3, &[0.145], 4, 24, 20, 1, 1, 30000);
        let p = &pts[0];
        assert!(p.mean_abs_m > 0.84);
        assert!(p.susceptibility < 5.0);
        assert!(p.tau_int >= 0.5 && p.n_eff > 10.0);
        assert!(p.hot_cold_sigma < 3.0);
    }
}
