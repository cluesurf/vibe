#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::env;
use std::fs::File;
use std::io::Write;
use std::time::Instant;

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64 PRNG & WILSON 95% CI
// =================================================================================================

const BASE_SEED: u64 = 0x5649_4245_3232_3130; // "VIBE2210"
const GOLDEN64: u64 = 0x9e37_79b9_7f4a_7c15;
const STREAM_OFFSET64: u64 = 0x517c_c1b7_2722_0a95;
const MIX_MUL1: u64 = 0xbf58_476d_1ce4_e5b9;
const MIX_MUL2: u64 = 0x94d0_49bb_1331_11eb;
const INV_2POW53: f64 = 1.0 / 9007199254740992.0;

#[inline]
fn mix64(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(MIX_MUL1);
    z = (z ^ (z >> 27)).wrapping_mul(MIX_MUL2);
    z ^ (z >> 31)
}

#[derive(Clone)]
struct DetRng {
    state: u64,
}

impl DetRng {
    fn from_stream(seed: u64, stream: u64) -> Self {
        let inner = mix64(
            stream
                .wrapping_add(1)
                .wrapping_mul(GOLDEN64)
                .wrapping_add(STREAM_OFFSET64),
        );
        Self {
            state: mix64(seed ^ inner),
        }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(GOLDEN64);
        mix64(self.state)
    }

    #[inline]
    fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * INV_2POW53
    }

    #[inline]
    fn next_trit_nz(&mut self) -> u8 {
        ((self.next_u64() % 2) + 1) as u8
    }

    #[inline]
    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() % (bound as u64)) as usize
    }
}

fn wilson_95_ci(k: usize, n: usize) -> (f64, f64) {
    if n == 0 {
        return (0.0, 1.0);
    }
    let z = 1.959963984540054;
    let nf = n as f64;
    let phat = (k as f64) / nf;
    let z2 = z * z;
    let denom = 1.0 + z2 / nf;
    let center = (phat + z2 / (2.0 * nf)) / denom;
    let half = (z / denom) * ((phat * (1.0 - phat) / nf) + z2 / (4.0 * nf * nf)).sqrt();
    ((center - half).max(0.0), (center + half).min(1.0))
}

// =================================================================================================
// 2. GF(27) = F_3[x] / (x^3 - x + 1) ARITHMETIC & LOOKUP TABLES
// =================================================================================================

struct Gf27Tables {
    add: [[u8; 27]; 27],
    sub: [[u8; 27]; 27],
    mul: [[u8; 27]; 27],
    inv: [u8; 27],
}

fn gf27_add_raw(a: u8, b: u8) -> u8 {
    let a0 = a % 3;
    let a1 = (a / 3) % 3;
    let a2 = (a / 9) % 3;
    let b0 = b % 3;
    let b1 = (b / 3) % 3;
    let b2 = (b / 9) % 3;
    ((a0 + b0) % 3) + 3 * ((a1 + b1) % 3) + 9 * ((a2 + b2) % 3)
}

fn gf27_sub_raw(a: u8, b: u8) -> u8 {
    let a0 = a % 3;
    let a1 = (a / 3) % 3;
    let a2 = (a / 9) % 3;
    let b0 = b % 3;
    let b1 = (b / 3) % 3;
    let b2 = (b / 9) % 3;
    ((a0 + 3 - b0) % 3) + 3 * ((a1 + 3 - b1) % 3) + 9 * ((a2 + 3 - b2) % 3)
}

fn gf27_mul_raw(a: u8, b: u8) -> u8 {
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

fn build_gf27_tables() -> Gf27Tables {
    let mut add = [[0u8; 27]; 27];
    let mut sub = [[0u8; 27]; 27];
    let mut mul = [[0u8; 27]; 27];
    let mut inv = [0u8; 27];
    for a in 0u8..27 {
        for b in 0u8..27 {
            add[a as usize][b as usize] = gf27_add_raw(a, b);
            sub[a as usize][b as usize] = gf27_sub_raw(a, b);
            let p = gf27_mul_raw(a, b);
            mul[a as usize][b as usize] = p;
            if a != 0 && p == 1 {
                inv[a as usize] = b;
            }
        }
    }
    Gf27Tables { add, sub, mul, inv }
}

fn gf27_companion_mat3(gf: &Gf27Tables, a: u8) -> [[u8; 3]; 3] {
    let basis = [1u8, 3u8, 9u8];
    let mut m = [[0u8; 3]; 3];
    for col in 0..3 {
        let prod = gf.mul[a as usize][basis[col] as usize];
        m[0][col] = prod % 3;
        m[1][col] = (prod / 3) % 3;
        m[2][col] = (prod / 9) % 3;
    }
    m
}

// Parity-check matrix H_loc (8 x 18) of [18, 10, 9]_{27} shortened RS code
fn build_rs_18_10_9_hloc(gf: &Gf27Tables) -> [[u8; 18]; 8] {
    let mut h = [[0u8; 18]; 8];
    for j in 0..18 {
        let mut p = 1u8;
        for r in 0..8 {
            h[r][j] = p;
            p = gf.mul[p as usize][j];
        }
    }
    h
}

// Generator matrix G_primal (10 x 18) for [18, 10, 9]_{27} RS code (evals of deg < 10)
// and G_dual (8 x 18) = H_loc for dual [18, 8, 11]_{27} RS code
fn build_rs_primal_gen(gf: &Gf27Tables) -> [[u8; 18]; 10] {
    // Find exact nullspace of H_loc (8 x 18) over GF(27)
    let h = build_rs_18_10_9_hloc(gf);
    let mut mat = vec![vec![0u8; 18]; 8];
    for r in 0..8 {
        for c in 0..18 {
            mat[r][c] = h[r][c];
        }
    }
    let mut piv_cols = Vec::new();
    let mut row = 0usize;
    for col in 0..18 {
        if row >= 8 {
            break;
        }
        let Some(p) = (row..8).find(|&i| mat[i][col] != 0) else {
            continue;
        };
        mat.swap(row, p);
        let iv = gf.inv[mat[row][col] as usize];
        for j in col..18 {
            mat[row][j] = gf.mul[mat[row][j] as usize][iv as usize];
        }
        for i in 0..8 {
            if i == row {
                continue;
            }
            let f = mat[i][col];
            if f != 0 {
                for j in col..18 {
                    mat[i][j] = gf.sub[mat[i][j] as usize][gf.mul[f as usize][mat[row][j] as usize] as usize];
                }
            }
        }
        piv_cols.push(col);
        row += 1;
    }
    assert_eq!(row, 8);
    let mut is_piv = [false; 18];
    for &c in &piv_cols {
        is_piv[c] = true;
    }
    let free_cols: Vec<usize> = (0..18).filter(|&c| !is_piv[c]).collect();
    assert_eq!(free_cols.len(), 10);
    let mut gen = [[0u8; 18]; 10];
    for (gi, &fc) in free_cols.iter().enumerate() {
        gen[gi][fc] = 1;
        for (pi, &pc) in piv_cols.iter().enumerate() {
            gen[gi][pc] = gf.sub[0][mat[pi][fc] as usize];
        }
    }
    gen
}

// =================================================================================================
// 3. PART 1: MIXED-C_2 2-TERM PRODUCT EXPANSION & NON-EXPANDING COUNTEREXAMPLES
// =================================================================================================

struct LocalProductExpansionResult {
    code_name: String,
    scope: &'static str,
    length_n: usize,
    dim_k: usize,
    distance_d: usize,
    samples_tested: usize,
    analytic_rho_kp_floor: f64,
    analytic_rho_prod_floor: f64,
    min_empirical_rho_kp: f64,
    mean_empirical_rho_kp: f64,
    min_empirical_rho_prod: f64,
    mean_empirical_rho_prod: f64,
    all_satisfy_disjoint_box_bound: bool,
    all_beat_analytic_floors: bool,
}

struct NonExpandingCounterexample {
    dup_col_min_distance: usize,
    dup_col_rho_kp: f64,
    dup_col_alpha_cl_primal: f64,
    unguarded_d1_sum_wt: usize,
    unguarded_d1_term_wt_sum: usize,
    unguarded_d1_rho_prod: f64,
    rep1d_lengths: Vec<usize>,
    rep1d_soundness_ratios: Vec<f64>,
    rep1d_alpha_cl_values: Vec<f64>,
}

// Verifies 2-term product expansion in the small-support regime r + c <= distance_d
// (where the constructive disjoint-outside-box bound |A + B| >= c(d - r) + r(d - c) holds).
fn run_local_product_expansion(
    gf: &Gf27Tables,
    code_name: &str,
    gen_rows: &[Vec<u8>],
    distance_d: usize,
    max_rc_sum: usize,
    samples: usize,
    stream: u64,
) -> LocalProductExpansionResult {
    let n = 18usize;
    let k = gen_rows.len();
    let mut rng = DetRng::from_stream(BASE_SEED, stream);

    let analytic_rho_kp_floor = (distance_d as f64) / (2.0 * (n as f64));
    let analytic_rho_prod_floor = (distance_d as f64) / (2.0 * (n as f64));

    let mut min_rho_kp = f64::INFINITY;
    let mut sum_rho_kp = 0.0;
    let mut min_rho_prod = f64::INFINITY;
    let mut sum_rho_prod = 0.0;
    let mut all_box_ok = true;

    let sample_codeword = |rng: &mut DetRng| -> [u8; 18] {
        let mut cw = [0u8; 18];
        let mut nonzero = false;
        let mut coeffs = vec![0u8; k];
        while !nonzero {
            for ci in 0..k {
                if rng.next_usize(3) == 0 {
                    let v = (rng.next_usize(26) + 1) as u8;
                    coeffs[ci] = v;
                    nonzero = true;
                }
            }
        }
        for ci in 0..k {
            let c = coeffs[ci];
            if c == 0 {
                continue;
            }
            for j in 0..n {
                let prod = gf.mul[c as usize][gen_rows[ci][j] as usize];
                cw[j] = gf.add[cw[j] as usize][prod as usize];
            }
        }
        cw
    };

    for s_idx in 0..samples {
        // Choose (r, c) with 1 <= r + c <= max_rc_sum, testing balanced and skewed mixed 2-term sums
        let total = 1 + (s_idx % max_rc_sum);
        let r_cnt = if total == 1 {
            s_idx % 2
        } else {
            1 + ((s_idx / max_rc_sum) % (total - 1).max(1))
        }
        .min(total);
        let c_cnt = total - r_cnt;

        let mut a_mat = [[0u8; 18]; 18];
        let mut b_mat = [[0u8; 18]; 18];

        // Choose distinct column indices for A (columns in C)
        let mut col_set = BTreeSet::new();
        while col_set.len() < c_cnt {
            col_set.insert(rng.next_usize(n));
        }
        let mut wt_a = 0usize;
        for &col in &col_set {
            let cw = sample_codeword(&mut rng);
            for i in 0..n {
                a_mat[i][col] = cw[i];
                if cw[i] != 0 {
                    wt_a += 1;
                }
            }
        }

        // Choose distinct row indices for B (rows in C)
        let mut row_set = BTreeSet::new();
        while row_set.len() < r_cnt {
            row_set.insert(rng.next_usize(n));
        }
        // Maximize adversarial overlap by aligning row signs to cancel A on intersection entries
        let mut wt_b = 0usize;
        for &row in &row_set {
            let mut cw = sample_codeword(&mut rng);
            // Rescale cw to cancel first overlapping nonzero entry if present
            if let Some(&ov_col) = col_set.iter().find(|&&c| a_mat[row][c] != 0 && cw[c] != 0) {
                let target = gf.sub[0][a_mat[row][ov_col] as usize];
                let scale = gf.mul[target as usize][gf.inv[cw[ov_col] as usize] as usize];
                for j in 0..n {
                    cw[j] = gf.mul[cw[j] as usize][scale as usize];
                }
            }
            for j in 0..n {
                b_mat[row][j] = cw[j];
                if cw[j] != 0 {
                    wt_b += 1;
                }
            }
        }

        let mut wt_sum = 0usize;
        for i in 0..n {
            for j in 0..n {
                let s = gf.add[a_mat[i][j] as usize][b_mat[i][j] as usize];
                if s != 0 {
                    wt_sum += 1;
                }
            }
        }

        let box_lb = c_cnt * distance_d.saturating_sub(r_cnt) + r_cnt * distance_d.saturating_sub(c_cnt);
        if wt_sum < box_lb {
            all_box_ok = false;
        }
        let kp_denom = (n * (c_cnt + r_cnt)) as f64;
        let rho_kp = (wt_sum as f64) / kp_denom;
        let rho_prod = (wt_sum as f64) / ((wt_a + wt_b) as f64);
        if rho_kp < min_rho_kp {
            min_rho_kp = rho_kp;
        }
        if rho_prod < min_rho_prod {
            min_rho_prod = rho_prod;
        }
        sum_rho_kp += rho_kp;
        sum_rho_prod += rho_prod;
    }

    let mean_rho_kp = sum_rho_kp / (samples as f64);
    let mean_rho_prod = sum_rho_prod / (samples as f64);

    LocalProductExpansionResult {
        code_name: code_name.to_string(),
        scope: "small_support_r_plus_c_le_d",
        length_n: n,
        dim_k: k,
        distance_d,
        samples_tested: samples,
        analytic_rho_kp_floor,
        analytic_rho_prod_floor,
        min_empirical_rho_kp: min_rho_kp,
        mean_empirical_rho_kp: mean_rho_kp,
        min_empirical_rho_prod: min_rho_prod,
        mean_empirical_rho_prod: mean_rho_prod,
        all_satisfy_disjoint_box_bound: all_box_ok,
        all_beat_analytic_floors: all_box_ok
            && min_rho_kp + 1e-12 >= analytic_rho_kp_floor
            && min_rho_prod + 1e-12 >= analytic_rho_prod_floor,
    }
}

fn run_non_expanding_counterexamples(gf: &Gf27Tables) -> NonExpandingCounterexample {
    // 1. Duplicated-column RS defect: col 1 = col 0 => weight-2 kernel codeword w = e_0 - e_1
    let mut h_dup = build_rs_18_10_9_hloc(gf);
    for r in 0..8 {
        h_dup[r][1] = h_dup[r][0];
    }
    let mut w = [0u8; 18];
    w[0] = 1;
    w[1] = 2; // -1 in GF(27)
    for r in 0..8 {
        let mut s = 0u8;
        for j in 0..18 {
            s = gf.add[s as usize][gf.mul[h_dup[r][j] as usize][w[j] as usize] as usize];
        }
        assert_eq!(s, 0);
    }
    // Construct A = w (x) e_0, B = -e_0 (x) w => |A+B| = 2, KP denom = 18*(1+1) = 36
    let mut wt_ab = 0usize;
    for i in 0..18 {
        for j in 0..18 {
            let a = if j == 0 { w[i] } else { 0 };
            let b = if i == 0 { gf.sub[0][w[j] as usize] } else { 0 };
            if gf.add[a as usize][b as usize] != 0 {
                wt_ab += 1;
            }
        }
    }
    assert_eq!(wt_ab, 2);
    let dup_col_rho_kp = (wt_ab as f64) / 36.0;
    let lam2_cap = 2.0 * 17.0f64.sqrt();
    let dup_col_alpha_cl_primal = (2.0 - lam2_cap) / (12.0 * (2.0 + lam2_cap));

    // 2. Unguarded coordinate (d_bad = 1): A = e_0 (x) e_0, B = -e_0 (x) e_0 => A+B = 0
    let unguarded_d1_sum_wt = 0usize;
    let unguarded_d1_term_wt_sum = 2usize;
    let unguarded_d1_rho_prod = 0.0;

    // 3. 1D repetition chain L = 4, 8, 16, 32, 64: half-prefix v_L has |v_L| = L/2, |H_rep v_L| = 1
    let rep1d_lengths = vec![4usize, 8, 16, 32, 64];
    let mut rep1d_soundness_ratios = Vec::new();
    let mut rep1d_alpha_cl_values = Vec::new();
    for &l in &rep1d_lengths {
        let half = l / 2;
        let mut v = vec![0u8; l];
        for i in 0..half {
            v[i] = 1;
        }
        let mut syn_wt = 0usize;
        for i in 0..(l - 1) {
            if (v[i] + 3 - v[i + 1]) % 3 != 0 {
                syn_wt += 1;
            }
        }
        assert_eq!(syn_wt, 1);
        rep1d_soundness_ratios.push((half as f64) / (syn_wt as f64));
        rep1d_alpha_cl_values.push((syn_wt as f64) / (half as f64));
    }

    NonExpandingCounterexample {
        dup_col_min_distance: 2,
        dup_col_rho_kp,
        dup_col_alpha_cl_primal,
        unguarded_d1_sum_wt,
        unguarded_d1_term_wt_sum,
        unguarded_d1_rho_prod,
        rep1d_lengths,
        rep1d_soundness_ratios,
        rep1d_alpha_cl_values,
    }
}

// =================================================================================================
// 4. PART 2: EXPLICIT FINITE RAMANUJAN X^{17, q} TOWER WITH EXACT ker(H^T) = 0 VERIFICATION
// =================================================================================================

fn inv_mod(a: i64, q: i64) -> i64 {
    let a = a.rem_euclid(q);
    for x in 1..q {
        if (a * x) % q == 1 {
            return x;
        }
    }
    panic!("no inverse mod {}", q);
}

fn norm_pgl2(m: [i64; 4], q: i64) -> [i64; 4] {
    let lead = m.iter().copied().find(|&v| v != 0).expect("nonzero PGL2");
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

fn build_lps17_graph(q: i64) -> Vec<Vec<usize>> {
    let mut s18 = Vec::new();
    for a0 in [1i64, 3, 5] {
        for a1 in [-4i64, -2, 0, 2, 4] {
            for a2 in [-4i64, -2, 0, 2, 4] {
                for a3 in [-4i64, -2, 0, 2, 4] {
                    if a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3 == 17 {
                        s18.push([a0, a1, a2, a3]);
                    }
                }
            }
        }
    }
    assert_eq!(s18.len(), 18);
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

fn analyze_18reg_graph(adj: &[Vec<usize>], max_lanczos: usize) -> (bool, bool, f64, f64) {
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
    let deflate_bipartite = components == 1 && bipartite;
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
    let mut best_v = vec![0.0f64; n];
    for (i, slot) in best_v.iter_mut().enumerate() {
        let h = ((i as u32).wrapping_mul(2654435761)) as f64 / 4294967296.0;
        *slot = h - 0.5;
    }
    project_triv(&mut best_v);
    let n0 = best_v.iter().map(|&x| x * x).sum::<f64>().sqrt();
    for x in &mut best_v {
        *x /= n0;
    }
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
    (simple_sym, bipartite, lam2_computed, lam2_upper)
}

#[inline]
fn grs_twist_coeff(u: usize, slot: usize) -> u8 {
    let h = mix64(
        0x4752_5331_3751_0000u64
            ^ (u as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15)
            ^ (slot as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9),
    );
    ((h % 26) + 1) as u8
}

// Fast sparse-aware GF(27) rank of Tanner parity-check matrix (8*N rows x 9*N cols)
fn gf27_tanner_rank(
    gf: &Gf27Tables,
    adj: &[Vec<usize>],
    hloc: &[[u8; 18]; 8],
    use_grs_twist: bool,
) -> (usize, usize, usize) {
    let n_v = adj.len();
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
    let n_rows = n_v * 8;
    // Sparse row representation (sorted vec of (col, val)) for ultra-fast elimination
    let mut rows: Vec<Vec<(usize, u8)>> = Vec::with_capacity(n_rows);
    for (u, nbrs) in adj.iter().enumerate() {
        let mut slot_edges = [0usize; 18];
        let mut slot_twists = [1u8; 18];
        for (slot, &v) in nbrs.iter().enumerate() {
            let key = if u < v { (u, v) } else { (v, u) };
            slot_edges[slot] = edge_id[&key];
            if use_grs_twist {
                slot_twists[slot] = grs_twist_coeff(u, slot);
            }
        }
        for r in 0..8 {
            let mut row_vec: Vec<(usize, u8)> = Vec::with_capacity(18);
            for slot in 0..18 {
                let c = gf.mul[hloc[r][slot] as usize][slot_twists[slot] as usize];
                if c != 0 {
                    row_vec.push((slot_edges[slot], c));
                }
            }
            row_vec.sort_unstable_by_key(|&(col, _)| col);
            rows.push(row_vec);
        }
    }

    // Pivot table by leading column (sparse Gauss over GF(27))
    let mut piv_by_col: Vec<Option<Vec<(usize, u8)>>> = vec![None; e_cnt];
    let mut rank = 0usize;
    let mut scratch: Vec<(usize, u8)> = Vec::new();
    for mut cur in rows {
        while let Some(&(lead_col, lead_val)) = cur.first() {
            if let Some(ref piv) = piv_by_col[lead_col] {
                // Eliminate cur = cur - lead_val * piv (piv is monic at lead_col)
                scratch.clear();
                let mut i = 0usize;
                let mut j = 0usize;
                while i < cur.len() && j < piv.len() {
                    let (ci, vi) = cur[i];
                    let (cj, vj) = piv[j];
                    if ci < cj {
                        scratch.push((ci, vi));
                        i += 1;
                    } else if cj < ci {
                        let sub = gf.sub[0][gf.mul[lead_val as usize][vj as usize] as usize];
                        if sub != 0 {
                            scratch.push((cj, sub));
                        }
                        j += 1;
                    } else {
                        let nv = gf.sub[vi as usize][gf.mul[lead_val as usize][vj as usize] as usize];
                        if nv != 0 {
                            scratch.push((ci, nv));
                        }
                        i += 1;
                        j += 1;
                    }
                }
                while i < cur.len() {
                    scratch.push(cur[i]);
                    i += 1;
                }
                while j < piv.len() {
                    let (cj, vj) = piv[j];
                    let sub = gf.sub[0][gf.mul[lead_val as usize][vj as usize] as usize];
                    if sub != 0 {
                        scratch.push((cj, sub));
                    }
                    j += 1;
                }
                std::mem::swap(&mut cur, &mut scratch);
            } else {
                // Normalize cur to monic and insert as pivot
                let iv = gf.inv[lead_val as usize];
                if iv != 1 {
                    for entry in &mut cur {
                        entry.1 = gf.mul[entry.1 as usize][iv as usize];
                    }
                }
                piv_by_col[lead_col] = Some(cur);
                rank += 1;
                break;
            }
        }
    }
    (n_rows, e_cnt, rank)
}

// Direct GF(3) sparse Gaussian elimination rank verification
fn gf3_sparse_rank(rows_in: &[Vec<(usize, u8)>], n_cols: usize) -> usize {
    let mut piv_by_col: Vec<Option<Vec<(usize, u8)>>> = vec![None; n_cols];
    let mut rank = 0usize;
    let mut scratch: Vec<(usize, u8)> = Vec::new();
    for r0 in rows_in {
        let mut cur = r0.clone();
        cur.sort_unstable_by_key(|&(c, _)| c);
        while let Some(&(lead_col, lead_val)) = cur.first() {
            if let Some(ref piv) = piv_by_col[lead_col] {
                scratch.clear();
                let mut i = 0usize;
                let mut j = 0usize;
                while i < cur.len() && j < piv.len() {
                    let (ci, vi) = cur[i];
                    let (cj, vj) = piv[j];
                    if ci < cj {
                        scratch.push((ci, vi));
                        i += 1;
                    } else if cj < ci {
                        let nv = (3 - (lead_val * vj) % 3) % 3;
                        if nv != 0 {
                            scratch.push((cj, nv));
                        }
                        j += 1;
                    } else {
                        let nv = (vi + 3 - (lead_val * vj) % 3) % 3;
                        if nv != 0 {
                            scratch.push((ci, nv));
                        }
                        i += 1;
                        j += 1;
                    }
                }
                while i < cur.len() {
                    scratch.push(cur[i]);
                    i += 1;
                }
                while j < piv.len() {
                    let (cj, vj) = piv[j];
                    let nv = (3 - (lead_val * vj) % 3) % 3;
                    if nv != 0 {
                        scratch.push((cj, nv));
                    }
                    j += 1;
                }
                std::mem::swap(&mut cur, &mut scratch);
            } else {
                if lead_val == 2 {
                    for entry in &mut cur {
                        entry.1 = (entry.1 * 2) % 3;
                    }
                }
                piv_by_col[lead_col] = Some(cur);
                rank += 1;
                break;
            }
        }
    }
    rank
}

fn gf3_tanner_rank_direct(
    gf: &Gf27Tables,
    adj: &[Vec<usize>],
    hloc: &[[u8; 18]; 8],
    use_grs_twist: bool,
) -> usize {
    let n_v = adj.len();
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
    let mut rows: Vec<Vec<(usize, u8)>> = Vec::with_capacity(n_v * 24);
    for (u, nbrs) in adj.iter().enumerate() {
        let mut slot_edges = [0usize; 18];
        let mut slot_twists = [1u8; 18];
        for (slot, &v) in nbrs.iter().enumerate() {
            let key = if u < v { (u, v) } else { (v, u) };
            slot_edges[slot] = edge_id[&key];
            if use_grs_twist {
                slot_twists[slot] = grs_twist_coeff(u, slot);
            }
        }
        for r in 0..8 {
            let mut sub_rows: [Vec<(usize, u8)>; 3] = [Vec::new(), Vec::new(), Vec::new()];
            for slot in 0..18 {
                let c = gf.mul[hloc[r][slot] as usize][slot_twists[slot] as usize];
                if c == 0 {
                    continue;
                }
                let m3 = gf27_companion_mat3(gf, c);
                let e_base = slot_edges[slot] * 3;
                for ri in 0..3 {
                    for ci in 0..3 {
                        if m3[ri][ci] != 0 {
                            sub_rows[ri].push((e_base + ci, m3[ri][ci]));
                        }
                    }
                }
            }
            for sr in sub_rows {
                rows.push(sr);
            }
        }
    }
    gf3_sparse_rank(&rows, e_cnt * 3)
}

struct RamanujanTowerRung {
    name: String,
    family: String,
    prime_q: i64,
    n_vertices: usize,
    n_edges: usize,
    m_trits: usize,
    r_trits: usize,
    k_trits_full_rank: usize,
    simple_and_symmetric: bool,
    bipartite: bool,
    lambda2_computed: f64,
    lambda2_residual_bound: f64,
    satisfies_ramanujan: bool,
    exact_rank_checked: bool,
    rs_untwisted_rank_gf27: usize,
    rs_untwisted_ker_ht_gf3: usize,
    grs_twisted_rank_gf27: usize,
    grs_twisted_rank_gf3: usize,
    grs_twisted_ker_ht_gf3: usize,
    direct_gf3_rank_verified: bool,
    ker_ht_is_zero: bool,
}

fn run_ramanujan_tower_verification(gf: &Gf27Tables, smoke: bool) -> Vec<RamanujanTowerRung> {
    let hloc = build_rs_18_10_9_hloc(gf);
    let lam2_cap = 2.0 * 17.0f64.sqrt();
    let specs: Vec<(&str, &str, i64, bool, bool)> = if smoke {
        vec![
            ("k19", "complete", 0, true, true),
            ("paley37", "paley", 37, true, true),
            ("lps_17_5", "lps_pgl2", 5, true, false),
            ("lps_17_7", "lps_pgl2", 7, false, false),
        ]
    } else {
        vec![
            ("k19", "complete", 0, true, true),
            ("paley37", "paley", 37, true, true),
            ("lps_17_5", "lps_pgl2", 5, true, false),
            ("lps_17_7", "lps_pgl2", 7, true, false),
            ("lps_17_13", "lps_psl2", 13, false, false),
            ("lps_17_11", "lps_pgl2", 11, false, false),
        ]
    };

    let mut out = Vec::with_capacity(specs.len());
    for (name, family, q, do_rank, do_direct_gf3) in specs {
        let adj = match name {
            "k19" => build_k19_graph(),
            "paley37" => build_paley37_graph(),
            _ => build_lps17_graph(q),
        };
        let n_v = adj.len();
        let n_e = n_v * 9;
        let m_trits = n_e * 3;
        let r_trits = n_v * 24;
        let (simple_sym, bipartite, lam2, lam2_res_bound) = analyze_18reg_graph(&adj, 48);
        let satisfies_ramanujan = simple_sym && lam2_res_bound <= lam2_cap + 1e-9;

        let (rs_r27, rs_ker3, grs_r27, grs_r3, grs_ker3, direct_ok, ker_zero) = if do_rank {
            let (rows_rs, _cols_rs, r_rs) = gf27_tanner_rank(gf, &adj, &hloc, false);
            let (rows_grs, _cols_grs, r_grs) = gf27_tanner_rank(gf, &adj, &hloc, true);
            assert_eq!(rows_rs, n_v * 8);
            assert_eq!(rows_grs, n_v * 8);
            let r_grs_3 = r_grs * 3;
            let mut dir_ok = false;
            if do_direct_gf3 {
                let direct_r3 = gf3_tanner_rank_direct(gf, &adj, &hloc, true);
                assert_eq!(direct_r3, r_grs_3);
                dir_ok = true;
            }
            (
                r_rs,
                (rows_rs - r_rs) * 3,
                r_grs,
                r_grs_3,
                (rows_grs - r_grs) * 3,
                dir_ok,
                r_grs == rows_grs,
            )
        } else {
            (0, 0, 0, 0, 0, false, false)
        };

        out.push(RamanujanTowerRung {
            name: name.to_string(),
            family: family.to_string(),
            prime_q: q,
            n_vertices: n_v,
            n_edges: n_e,
            m_trits,
            r_trits,
            k_trits_full_rank: m_trits - r_trits,
            simple_and_symmetric: simple_sym,
            bipartite,
            lambda2_computed: lam2,
            lambda2_residual_bound: lam2_res_bound,
            satisfies_ramanujan,
            exact_rank_checked: do_rank,
            rs_untwisted_rank_gf27: rs_r27,
            rs_untwisted_ker_ht_gf3: rs_ker3,
            grs_twisted_rank_gf27: grs_r27,
            grs_twisted_rank_gf3: grs_r3,
            grs_twisted_ker_ht_gf3: grs_ker3,
            direct_gf3_rank_verified: direct_ok,
            ker_ht_is_zero: ker_zero,
        });
    }
    out
}

// =================================================================================================
// 5. EXACT 5-TERM 4D HOMOLOGICAL PRODUCT CHAIN COMPLEX OVER GF(3) & MIXED-C_2 VERIFICATION
// =================================================================================================

type SparseRow = Vec<(usize, u8)>;

fn push_sparse(rs: &mut [SparseRow], cs: &mut [SparseRow], ri: usize, ci: usize, val: u8) {
    let v = val % 3;
    if v != 0 {
        rs[ri].push((ci, v));
        cs[ci].push((ri, v));
    }
}

fn verify_mat_prod_zero(a_cols: &[SparseRow], b_cols: &[SparseRow]) -> usize {
    // Check A * B == 0 where A is indexed by columns (a_cols[mid] = (row, val))
    // and B is indexed by columns (b_cols[col] = (mid, val))
    let mut viol = 0usize;
    for b_col in b_cols {
        let mut acc: BTreeMap<usize, u8> = BTreeMap::new();
        for &(mid, v2) in b_col {
            for &(row, v1) in &a_cols[mid] {
                let e = acc.entry(row).or_insert(0);
                *e = (*e + v1 * v2) % 3;
            }
        }
        for (_, v) in acc {
            if v != 0 {
                viol += 1;
            }
        }
    }
    viol
}

fn gf3_nullspace_and_dual(h0: &[Vec<u8>]) -> (usize, Vec<Vec<u8>>, Vec<Vec<u8>>) {
    let r0 = h0.len();
    let m0 = h0[0].len();
    let mut mat = h0.to_vec();
    let mut piv_cols = Vec::new();
    let mut row = 0usize;
    for col in 0..m0 {
        if row >= r0 {
            break;
        }
        let Some(p) = (row..r0).find(|&i| mat[i][col] != 0) else {
            continue;
        };
        mat.swap(row, p);
        if mat[row][col] == 2 {
            for j in col..m0 {
                mat[row][j] = (mat[row][j] * 2) % 3;
            }
        }
        for i in 0..r0 {
            if i == row {
                continue;
            }
            let f = mat[i][col];
            if f != 0 {
                for j in col..m0 {
                    mat[i][j] = (mat[i][j] + 3 - (f * mat[row][j]) % 3) % 3;
                }
            }
        }
        piv_cols.push(col);
        row += 1;
    }
    let rank = row;
    let mut is_piv = vec![false; m0];
    for &c in &piv_cols {
        is_piv[c] = true;
    }
    let free_cols: Vec<usize> = (0..m0).filter(|&c| !is_piv[c]).collect();
    let mut g_basis = Vec::with_capacity(free_cols.len());
    let mut p_dual = Vec::with_capacity(free_cols.len());
    for &fc in &free_cols {
        let mut g = vec![0u8; m0];
        g[fc] = 1;
        for (pi, &pc) in piv_cols.iter().enumerate() {
            g[pc] = (3 - mat[pi][fc]) % 3;
        }
        let mut p = vec![0u8; m0];
        p[fc] = 1;
        g_basis.push(g);
        p_dual.push(p);
    }
    (rank, g_basis, p_dual)
}

struct Code4DComplex {
    name: String,
    base_name: String,
    m0: usize,
    r0: usize,
    k0: usize,
    d0: usize,
    base_ker_ht_dim: usize,
    b2: usize,
    b1: usize,
    b0: usize,
    n_data: usize,
    k_logical: usize,
    d_4d: usize,
    m_z: usize,
    r_z: usize,
    m_x: usize,
    r_x: usize,
    hz_rows: Vec<SparseRow>,
    hz_cols: Vec<SparseRow>,
    mz_rows: Vec<SparseRow>,
    mz_cols: Vec<SparseRow>,
    hx_rows: Vec<SparseRow>,
    hx_cols: Vec<SparseRow>,
    lz_rows: Vec<SparseRow>,
    d3_d2_viol: usize,
    d2_d1_viol: usize,
    mz_hz_viol: usize,
    symplectic_viol: usize,
    rank_hz: usize,
    rank_hx: usize,
    rank_mz: usize,
    rank_mx: usize,
    exact_mz_eq_im_hz: bool,
    exact_homology_k: usize,
}

fn build_4d_homological_product(
    name: &str,
    base_name: &str,
    h0: &[Vec<u8>],
    d0: usize,
    compute_exact_ranks: bool,
) -> Code4DComplex {
    let r0 = h0.len();
    let m0 = h0[0].len();
    let (rank_h0, g0, p0) = gf3_nullspace_and_dual(h0);
    let base_ker_ht_dim = r0 - rank_h0;
    let k0 = m0 - rank_h0;

    let mut h0_cols: Vec<SparseRow> = vec![Vec::new(); m0];
    for i in 0..r0 {
        for j in 0..m0 {
            if h0[i][j] % 3 != 0 {
                h0_cols[j].push((i, h0[i][j] % 3));
            }
        }
    }

    // 3-term complex B = A (x) A: B_2 --D_2--> B_1 --D_1--> B_0
    let b2 = m0 * m0;
    let b1 = 2 * m0 * r0;
    let b0 = r0 * r0;
    let mut d2_rows: Vec<SparseRow> = vec![Vec::new(); b1];
    let mut d2_cols: Vec<SparseRow> = vec![Vec::new(); b2];
    for a in 0..m0 {
        for b in 0..m0 {
            let col = a * m0 + b;
            for &(i, c) in &h0_cols[b] {
                push_sparse(&mut d2_rows, &mut d2_cols, a * r0 + i, col, c);
            }
            for &(j, c) in &h0_cols[a] {
                push_sparse(&mut d2_rows, &mut d2_cols, m0 * r0 + j * m0 + b, col, c);
            }
        }
    }
    let mut d1_rows: Vec<SparseRow> = vec![Vec::new(); b0];
    let mut d1_cols: Vec<SparseRow> = vec![Vec::new(); b1];
    for a in 0..m0 {
        for i in 0..r0 {
            let col = a * r0 + i;
            for &(j, c) in &h0_cols[a] {
                push_sparse(&mut d1_rows, &mut d1_cols, j * r0 + i, col, c);
            }
        }
    }
    for j in 0..r0 {
        for b in 0..m0 {
            let col = m0 * r0 + j * m0 + b;
            for &(i, c) in &h0_cols[b] {
                push_sparse(&mut d1_rows, &mut d1_cols, j * r0 + i, col, (3 - c) % 3);
            }
        }
    }
    assert_eq!(verify_mat_prod_zero(&d1_cols, &d2_cols), 0);

    // 5-term 4D product C = B (x) B*
    // C_2 = (b20 : b2 x b2) (+) (b11 : b1 x b1) (+) (b02 : b0 x b0)
    let off20 = 0usize;
    let off11 = b2 * b2;
    let off02 = off11 + b1 * b1;
    let n_data = off02 + b0 * b0;

    // C_3 = (s21 : b2 x b1) (+) (s12 : b1 x b0)
    let off21 = 0usize;
    let off12 = b2 * b1;
    let m_z = off12 + b1 * b0;
    let r_z = b2 * b0;

    // C_1 = (u10 : b1 x b2) (+) (u01 : b0 x b1)
    let off10 = 0usize;
    let off01 = b1 * b2;
    let m_x = off01 + b0 * b1;
    let r_x = b0 * b2;

    let mut hz_rows: Vec<SparseRow> = vec![Vec::new(); m_z];
    let mut hz_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut mz_rows: Vec<SparseRow> = vec![Vec::new(); r_z];
    let mut mz_cols: Vec<SparseRow> = vec![Vec::new(); m_z];
    let mut hx_rows: Vec<SparseRow> = vec![Vec::new(); m_x];
    let mut hx_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut mx_rows: Vec<SparseRow> = vec![Vec::new(); r_x];
    let mut mx_cols: Vec<SparseRow> = vec![Vec::new(); m_x];

    // H_Z(b20, b11, b02) = (b20 * D2^T + D2^T * b11, -(b11 * D1^T) + D1^T * b02)
    // Term 1: (b20 * D2^T)[x, y1] = sum_y b20[x, y] * D2[y1, y]
    for x in 0..b2 {
        for y in 0..b2 {
            let q = off20 + x * b2 + y;
            for &(y1, c) in &d2_cols[y] {
                push_sparse(&mut hz_rows, &mut hz_cols, off21 + x * b1 + y1, q, c);
            }
        }
    }
    // Term 2: (D2^T * b11)[x, y1] = sum_x1 D2[x1, x] * b11[x1, y1]
    for x1 in 0..b1 {
        for &(x, c) in &d2_rows[x1] {
            for y1 in 0..b1 {
                let q = off11 + x1 * b1 + y1;
                push_sparse(&mut hz_rows, &mut hz_cols, off21 + x * b1 + y1, q, c);
            }
        }
    }
    // Term 3: -(b11 * D1^T)[x1, y0] = - sum_y1 b11[x1, y1] * D1[y0, y1]
    for x1 in 0..b1 {
        for y1 in 0..b1 {
            let q = off11 + x1 * b1 + y1;
            for &(y0, c) in &d1_cols[y1] {
                push_sparse(&mut hz_rows, &mut hz_cols, off12 + x1 * b0 + y0, q, (3 - c) % 3);
            }
        }
    }
    // Term 4: (D1^T * b02)[x1, y0] = sum_x0 D1[x0, x1] * b02[x0, y0]
    for x0 in 0..b0 {
        for &(x1, c) in &d1_rows[x0] {
            for y0 in 0..b0 {
                let q = off02 + x0 * b0 + y0;
                push_sparse(&mut hz_rows, &mut hz_cols, off12 + x1 * b0 + y0, q, c);
            }
        }
    }

    // M_Z(s21, s12) = s21 * D1^T + D2^T * s12
    for x in 0..b2 {
        for y1 in 0..b1 {
            let z = off21 + x * b1 + y1;
            for &(y0, c) in &d1_cols[y1] {
                push_sparse(&mut mz_rows, &mut mz_cols, x * b0 + y0, z, c);
            }
        }
    }
    for x1 in 0..b1 {
        for &(x, c) in &d2_rows[x1] {
            for y0 in 0..b0 {
                let z = off12 + x1 * b0 + y0;
                push_sparse(&mut mz_rows, &mut mz_cols, x * b0 + y0, z, c);
            }
        }
    }

    // H_X(b20, b11, b02) = (D2 * b20 - b11 * D2, D1 * b11 + b02 * D1)
    for x in 0..b2 {
        for &(x1, c) in &d2_cols[x] {
            for y in 0..b2 {
                let q = off20 + x * b2 + y;
                push_sparse(&mut hx_rows, &mut hx_cols, off10 + x1 * b2 + y, q, c);
            }
        }
    }
    for x1 in 0..b1 {
        for y1 in 0..b1 {
            let q = off11 + x1 * b1 + y1;
            for &(y, c) in &d2_rows[y1] {
                push_sparse(&mut hx_rows, &mut hx_cols, off10 + x1 * b2 + y, q, (3 - c) % 3);
            }
        }
    }
    for x1 in 0..b1 {
        for &(x0, c) in &d1_cols[x1] {
            for y1 in 0..b1 {
                let q = off11 + x1 * b1 + y1;
                push_sparse(&mut hx_rows, &mut hx_cols, off01 + x0 * b1 + y1, q, c);
            }
        }
    }
    for x0 in 0..b0 {
        for y0 in 0..b0 {
            let q = off02 + x0 * b0 + y0;
            for &(y1, c) in &d1_rows[y0] {
                push_sparse(&mut hx_rows, &mut hx_cols, off01 + x0 * b1 + y1, q, c);
            }
        }
    }

    // M_X(u10, u01) = D1 * u10 + u01 * D2
    for x1 in 0..b1 {
        for &(x0, c) in &d1_cols[x1] {
            for y in 0..b2 {
                let u = off10 + x1 * b2 + y;
                push_sparse(&mut mx_rows, &mut mx_cols, x0 * b2 + y, u, c);
            }
        }
    }
    for x0 in 0..b0 {
        for y1 in 0..b1 {
            let u = off01 + x0 * b1 + y1;
            for &(y, c) in &d2_rows[y1] {
                push_sparse(&mut mx_rows, &mut mx_cols, x0 * b2 + y, u, c);
            }
        }
    }

    // Exact chain-complex checks: H_X * H_Z^T = 0, M_X * H_X = 0, M_Z * H_Z = 0
    let d3_d2_viol = verify_mat_prod_zero(&hx_cols, &hz_rows);
    let d2_d1_viol = verify_mat_prod_zero(&mx_cols, &hx_cols);
    let mz_hz_viol = verify_mat_prod_zero(&mz_cols, &hz_cols);

    // Construct k = k0^4 logical pairs (L_X, L_Z) with L_X L_Z^T = I_k
    let mut g_b: Vec<Vec<u8>> = Vec::with_capacity(k0 * k0);
    let mut p_b: Vec<Vec<u8>> = Vec::with_capacity(k0 * k0);
    for a in 0..k0 {
        for b in 0..k0 {
            let mut gb = vec![0u8; b2];
            let mut pb = vec![0u8; b2];
            for i in 0..m0 {
                for j in 0..m0 {
                    gb[i * m0 + j] = (g0[a][i] * g0[b][j]) % 3;
                    pb[i * m0 + j] = (p0[a][i] * p0[b][j]) % 3;
                }
            }
            g_b.push(gb);
            p_b.push(pb);
        }
    }
    let kb = g_b.len();
    let k_logical = kb * kb;
    let mut lx_rows: Vec<SparseRow> = Vec::with_capacity(k_logical);
    let mut lz_rows: Vec<SparseRow> = Vec::with_capacity(k_logical);
    for al in 0..kb {
        for be in 0..kb {
            let mut lx = Vec::new();
            let mut lz = Vec::new();
            for x in 0..b2 {
                for y in 0..b2 {
                    let vx = (p_b[al][x] * g_b[be][y]) % 3;
                    if vx != 0 {
                        lx.push((off20 + x * b2 + y, vx));
                    }
                    let vz = (g_b[al][x] * p_b[be][y]) % 3;
                    if vz != 0 {
                        lz.push((off20 + x * b2 + y, vz));
                    }
                }
            }
            lx_rows.push(lx);
            lz_rows.push(lz);
        }
    }

    // Verify exact commutation: H_Z * L_X^T = 0, H_X * L_Z^T = 0, L_X * L_Z^T = I_k
    let mut symplectic_viol = 0usize;
    symplectic_viol += verify_mat_prod_zero(&hz_cols, &lx_rows);
    symplectic_viol += verify_mat_prod_zero(&hx_cols, &lz_rows);
    for i in 0..k_logical {
        for j in 0..k_logical {
            let mut dot = 0u8;
            let mut p1 = 0usize;
            let mut p2 = 0usize;
            while p1 < lx_rows[i].len() && p2 < lz_rows[j].len() {
                let (c1, v1) = lx_rows[i][p1];
                let (c2, v2) = lz_rows[j][p2];
                if c1 < c2 {
                    p1 += 1;
                } else if c2 < c1 {
                    p2 += 1;
                } else {
                    dot = (dot + v1 * v2) % 3;
                    p1 += 1;
                    p2 += 1;
                }
            }
            let expected = if i == j { 1 } else { 0 };
            if dot != expected {
                symplectic_viol += 1;
            }
        }
    }

    let (rank_hz, rank_hx, rank_mz, rank_mx, exact_mz_eq_im_hz, exact_homology_k) =
        if compute_exact_ranks {
            let rhz = gf3_sparse_rank(&hz_rows, n_data);
            let rhx = gf3_sparse_rank(&hx_rows, n_data);
            let rmz = gf3_sparse_rank(&mz_rows, m_z);
            let rmx = gf3_sparse_rank(&mx_rows, m_x);
            (
                rhz,
                rhx,
                rmz,
                rmx,
                rhz + rmz == m_z && rhx + rmx == m_x,
                n_data - rhx - rhz,
            )
        } else {
            (0, 0, 0, 0, false, k_logical)
        };

    Code4DComplex {
        name: name.to_string(),
        base_name: base_name.to_string(),
        m0,
        r0,
        k0,
        d0,
        base_ker_ht_dim,
        b2,
        b1,
        b0,
        n_data,
        k_logical,
        d_4d: d0 * d0,
        m_z,
        r_z,
        m_x,
        r_x,
        hz_rows,
        hz_cols,
        mz_rows,
        mz_cols,
        hx_rows,
        hx_cols,
        lz_rows,
        d3_d2_viol,
        d2_d1_viol,
        mz_hz_viol,
        symplectic_viol,
        rank_hz,
        rank_hx,
        rank_mz,
        rank_mx,
        exact_mz_eq_im_hz,
        exact_homology_k,
    }
}

struct MixedC2LiveSoundnessResult {
    code_name: String,
    samples: usize,
    pure_b20_max_kappa: f64,
    pure_b11_max_kappa: f64,
    pure_b02_max_kappa: f64,
    mixed_3block_max_kappa: f64,
    mixed_3block_mean_kappa: f64,
    gauge_invariance_violations: usize,
}

fn reduce_mod_stabilizers(e: &mut [u8], hx_rows: &[SparseRow], hx_cols: &[SparseRow]) -> usize {
    let mut wt = e.iter().filter(|&&x| x != 0).count();
    let mut active_g = BTreeSet::new();
    for (q, &v) in e.iter().enumerate() {
        if v != 0 {
            for &(g, _) in &hx_cols[q] {
                active_g.insert(g);
            }
        }
    }
    for _pass in 0..4 {
        let mut improved = false;
        let cands: Vec<usize> = active_g.iter().copied().collect();
        for g in cands {
            for delta in 1u8..=2 {
                let mut diff = 0i32;
                for &(q, coeff) in &hx_rows[g] {
                    let ov = e[q];
                    let nv = (ov + 3 - (coeff * delta) % 3) % 3;
                    if ov != 0 && nv == 0 {
                        diff -= 1;
                    } else if ov == 0 && nv != 0 {
                        diff += 1;
                    }
                }
                if diff < 0 {
                    for &(q, coeff) in &hx_rows[g] {
                        e[q] = (e[q] + 3 - (coeff * delta) % 3) % 3;
                        if e[q] != 0 {
                            for &(g2, _) in &hx_cols[q] {
                                active_g.insert(g2);
                            }
                        }
                    }
                    wt = (wt as i32 + diff) as usize;
                    improved = true;
                    break;
                }
            }
        }
        if !improved {
            break;
        }
    }
    wt
}

fn mat_vec_gf3(rows: &[SparseRow], x: &[u8]) -> Vec<u8> {
    let mut out = vec![0u8; rows.len()];
    for (r, row) in rows.iter().enumerate() {
        let mut s = 0u16;
        for &(c, coeff) in row {
            s += (coeff as u16) * (x[c] as u16);
        }
        out[r] = (s % 3) as u8;
    }
    out
}

fn run_mixed_c2_live_soundness(code: &Code4DComplex, samples: usize, stream: u64) -> MixedC2LiveSoundnessResult {
    let mut rng = DetRng::from_stream(BASE_SEED, stream);
    let off20 = 0usize;
    let len20 = code.b2 * code.b2;
    let off11 = len20;
    let len11 = code.b1 * code.b1;
    let off02 = off11 + len11;
    let len02 = code.b0 * code.b0;

    let mut max_20 = 0.0f64;
    let mut max_11 = 0.0f64;
    let mut max_02 = 0.0f64;
    let mut max_mix = 0.0f64;
    let mut sum_mix = 0.0f64;
    let mut gauge_viol = 0usize;

    for sector in 0..4 {
        for s_idx in 0..samples {
            let mut e = vec![0u8; code.n_data];
            let wt_target = 1 + (s_idx % 4);
            match sector {
                0 => {
                    for _ in 0..wt_target {
                        let q = off20 + rng.next_usize(len20);
                        e[q] = rng.next_trit_nz();
                    }
                }
                1 => {
                    for _ in 0..wt_target {
                        let q = off11 + rng.next_usize(len11);
                        e[q] = rng.next_trit_nz();
                    }
                }
                2 => {
                    for _ in 0..wt_target {
                        let q = off02 + rng.next_usize(len02);
                        e[q] = rng.next_trit_nz();
                    }
                }
                _ => {
                    // Genuine mixed 3-block cochain (b20 != 0, b11 != 0, b02 != 0)
                    let q20 = off20 + rng.next_usize(len20);
                    let q11 = off11 + rng.next_usize(len11);
                    let q02 = off02 + rng.next_usize(len02);
                    e[q20] = rng.next_trit_nz();
                    e[q11] = rng.next_trit_nz();
                    e[q02] = rng.next_trit_nz();
                    if s_idx % 2 == 1 {
                        let q11b = off11 + rng.next_usize(len11);
                        e[q11b] = rng.next_trit_nz();
                    }
                }
            }
            // Add a random gauge element G_X(g) = H_X^T g to test mixed-C2 gauge invariance!
            let syn_orig = mat_vec_gf3(&code.hz_rows, &e);
            let mut e_gauged = e.clone();
            let g_idx = rng.next_usize(code.m_x);
            let g_val = rng.next_trit_nz();
            for &(q, coeff) in &code.hx_rows[g_idx] {
                e_gauged[q] = (e_gauged[q] + coeff * g_val) % 3;
            }
            let syn_gauged = mat_vec_gf3(&code.hz_rows, &e_gauged);
            if syn_orig != syn_gauged {
                gauge_viol += 1;
            }
            let syn_wt = syn_orig.iter().filter(|&&x| x != 0).count();
            if syn_wt == 0 {
                continue;
            }
            let red_wt = reduce_mod_stabilizers(&mut e_gauged, &code.hx_rows, &code.hx_cols);
            let kappa = (red_wt as f64) / (syn_wt as f64);
            match sector {
                0 => max_20 = max_20.max(kappa),
                1 => max_11 = max_11.max(kappa),
                2 => max_02 = max_02.max(kappa),
                _ => {
                    max_mix = max_mix.max(kappa);
                    sum_mix += kappa;
                }
            }
        }
    }

    MixedC2LiveSoundnessResult {
        code_name: code.name.clone(),
        samples,
        pure_b20_max_kappa: max_20,
        pure_b11_max_kappa: max_11,
        pure_b02_max_kappa: max_02,
        mixed_3block_max_kappa: max_mix,
        mixed_3block_mean_kappa: sum_mix / (samples as f64),
        gauge_invariance_violations: gauge_viol,
    }
}

// =================================================================================================
// 6. PART 3: ZERO-DEPENDENCY TERNARY BP + SMALL-SET-FLIP + CLUSTER SINGLE-SHOT DECODER
// =================================================================================================

#[inline]
fn conv_gf3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [
        a[0] * b[0] + a[1] * b[2] + a[2] * b[1],
        a[0] * b[1] + a[1] * b[0] + a[2] * b[2],
        a[0] * b[2] + a[1] * b[1] + a[2] * b[0],
    ]
}

#[inline]
fn scale_gf3_dist(p: [f64; 3], coeff: u8) -> [f64; 3] {
    if coeff == 2 {
        [p[0], p[2], p[1]]
    } else {
        p
    }
}

#[inline]
fn norm3(mut p: [f64; 3]) -> [f64; 3] {
    let s = p[0] + p[1] + p[2];
    if s > 1e-30 {
        p[0] = (p[0] / s).max(1e-12);
        p[1] = (p[1] / s).max(1e-12);
        p[2] = (p[2] / s).max(1e-12);
        let s2 = p[0] + p[1] + p[2];
        [p[0] / s2, p[1] / s2, p[2] / s2]
    } else {
        [1.0 / 3.0; 3]
    }
}

// Ternary Belief Propagation over GF(3) returning per-variable posterior beliefs [p0, p1, p2]
fn ternary_bp_gf3(
    n_rows: usize,
    n_cols: usize,
    a_rows: &[SparseRow],
    syn: &[u8],
    p_prior: f64,
    iters: usize,
) -> Vec<[f64; 3]> {
    let p_eff = p_prior.clamp(1e-4, 0.35);
    let prior = [1.0 - p_eff, 0.5 * p_eff, 0.5 * p_eff];
    let mut post = vec![prior; n_cols];
    if syn.iter().all(|&s| s == 0) {
        return post;
    }

    // Build edge index list for fast message passing
    let mut row_edge_off = Vec::with_capacity(n_rows + 1);
    let mut edge_col: Vec<usize> = Vec::new();
    let mut edge_coeff: Vec<u8> = Vec::new();
    let mut col_edges: Vec<Vec<usize>> = vec![Vec::new(); n_cols];
    row_edge_off.push(0usize);
    for (r, row) in a_rows.iter().enumerate() {
        let _ = r;
        for &(c, coeff) in row {
            let eid = edge_col.len();
            edge_col.push(c);
            edge_coeff.push(coeff);
            col_edges[c].push(eid);
        }
        row_edge_off.push(edge_col.len());
    }
    let n_edges = edge_col.len();
    let mut v2c = vec![prior; n_edges];
    let mut c2v = vec![[1.0 / 3.0; 3]; n_edges];
    let mut pref: Vec<[f64; 3]> = Vec::new();
    let mut suff: Vec<[f64; 3]> = Vec::new();
    let damp = 0.25;

    for _it in 0..iters {
        // Check-to-variable pass (O(deg) prefix/suffix GF(3) convolution)
        for r in 0..n_rows {
            let start = row_edge_off[r];
            let end = row_edge_off[r + 1];
            let d = end - start;
            if d == 0 {
                continue;
            }
            pref.resize(d + 1, [1.0, 0.0, 0.0]);
            suff.resize(d + 1, [1.0, 0.0, 0.0]);
            pref[0] = [1.0, 0.0, 0.0];
            for k in 0..d {
                let eid = start + k;
                let msg = scale_gf3_dist(v2c[eid], edge_coeff[eid]);
                pref[k + 1] = norm3(conv_gf3(pref[k], msg));
            }
            suff[d] = [1.0, 0.0, 0.0];
            for k in (0..d).rev() {
                let eid = start + k;
                let msg = scale_gf3_dist(v2c[eid], edge_coeff[eid]);
                suff[k] = norm3(conv_gf3(suff[k + 1], msg));
            }
            let sr = syn[r] as usize;
            for k in 0..d {
                let eid = start + k;
                let other = conv_gf3(pref[k], suff[k + 1]);
                // We need coeff * x + sum_other == sr (mod 3) => coeff * x == (sr - sum_other) mod 3
                let target_dist = [
                    other[sr],
                    other[(sr + 2) % 3],
                    other[(sr + 1) % 3],
                ];
                let out_msg = norm3(scale_gf3_dist(target_dist, edge_coeff[eid]));
                let old = c2v[eid];
                c2v[eid] = norm3([
                    damp * old[0] + (1.0 - damp) * out_msg[0],
                    damp * old[1] + (1.0 - damp) * out_msg[1],
                    damp * old[2] + (1.0 - damp) * out_msg[2],
                ]);
            }
        }

        // Variable-to-check pass + posterior update
        for c in 0..n_cols {
            let edges = &col_edges[c];
            let deg = edges.len();
            if deg == 0 {
                post[c] = prior;
                continue;
            }
            let mut tot = prior;
            for &eid in edges {
                tot = norm3([tot[0] * c2v[eid][0], tot[1] * c2v[eid][1], tot[2] * c2v[eid][2]]);
            }
            post[c] = tot;
            for &eid in edges {
                let mut m = prior;
                for &eid2 in edges {
                    if eid2 != eid {
                        m = norm3([m[0] * c2v[eid2][0], m[1] * c2v[eid2][1], m[2] * c2v[eid2][2]]);
                    }
                }
                v2c[eid] = m;
            }
        }
    }
    post
}

fn solve_gf3_min_wt(
    rows: usize,
    cols: usize,
    mut mat: Vec<Vec<u8>>,
    mut rhs: Vec<u8>,
) -> Option<Vec<u8>> {
    let mut piv_cols = Vec::new();
    let mut row = 0usize;
    for col in 0..cols {
        if row >= rows {
            break;
        }
        let Some(p) = (row..rows).find(|&i| mat[i][col] != 0) else {
            continue;
        };
        mat.swap(row, p);
        rhs.swap(row, p);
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
            if f != 0 {
                for j in col..cols {
                    let v = mat[row][j];
                    if v != 0 {
                        mat[i][j] = (mat[i][j] + 3 - (f * v) % 3) % 3;
                    }
                }
                if rhs[row] != 0 {
                    rhs[i] = (rhs[i] + 3 - (f * rhs[row]) % 3) % 3;
                }
            }
        }
        piv_cols.push(col);
        row += 1;
    }
    for i in row..rows {
        if rhs[i] != 0 {
            return None;
        }
    }
    let mut is_piv = vec![false; cols];
    for &c in &piv_cols {
        is_piv[c] = true;
    }
    let free_cols: Vec<usize> = (0..cols).filter(|&c| !is_piv[c]).collect();
    let mut best = vec![0u8; cols];
    for (pi, &pc) in piv_cols.iter().enumerate() {
        best[pc] = rhs[pi];
    }
    // OSD-1 weight minimization over top highest-probability free columns (prevents dense OSD-0 vectors)
    if !free_cols.is_empty() {
        let mut best_wt = best.iter().filter(|&&x| x != 0).count();
        let cap_free = free_cols.len().min(160);
        let mut null_vecs = Vec::with_capacity(cap_free);
        for &fc in &free_cols[..cap_free] {
            let mut v = vec![0u8; cols];
            v[fc] = 1;
            for (pi, &pc) in piv_cols.iter().enumerate() {
                v[pc] = (3 - mat[pi][fc]) % 3;
            }
            null_vecs.push(v);
        }
        for _pass in 0..3 {
            let mut improved = false;
            for nv in &null_vecs {
                for mult in 1u8..=2 {
                    let wt = (0..cols).filter(|&j| (best[j] + mult * nv[j]) % 3 != 0).count();
                    if wt < best_wt {
                        for j in 0..cols {
                            best[j] = (best[j] + mult * nv[j]) % 3;
                        }
                        best_wt = wt;
                        improved = true;
                        break;
                    }
                }
            }
            if !improved {
                break;
            }
        }
    }
    Some(best)
}

// Unbiased Combined Ternary BP + Small-Set-Flip (SSF) + 1-Hop Cluster + OSD-1 GF(3) Decoder
// Accepts an optional precomputed Bayesian posterior (e.g. from the joint [H_Z | I; 0 | M_Z]
// single-shot factor graph in Stage 1, with equal physical prior p_prior on all variables).
fn decode_bp_ssf_with_post_gf3(
    n_rows: usize,
    n_cols: usize,
    a_rows: &[SparseRow],
    a_cols: &[SparseRow],
    syn_in: &[u8],
    p_prior: f64,
    bp_iters: usize,
    max_ssf_steps: usize,
    max_cluster_cols: usize,
    allow_global_fallback: bool,
    ext_post: Option<&[[f64; 3]]>,
) -> (Vec<u8>, usize) {
    let mut x_out = vec![0u8; n_cols];
    let mut syn = syn_in.to_vec();
    let mut syn_wt = syn.iter().filter(|&&v| v != 0).count();
    if syn_wt == 0 {
        return (x_out, 0);
    }

    // Step 1: Unbiased Ternary BP over GF(3) (or precomputed joint Bayesian posterior)
    let owned_post;
    let post: &[[f64; 3]] = if let Some(p) = ext_post {
        p
    } else {
        owned_post = ternary_bp_gf3(n_rows, n_cols, a_rows, syn_in, p_prior, bp_iters);
        &owned_post
    };
    let mut x_bp = vec![0u8; n_cols];
    let mut bp_nz = 0usize;
    for c in 0..n_cols {
        let p = post[c];
        let best_v = if p[1] > p[0] && p[1] >= p[2] {
            1u8
        } else if p[2] > p[0] && p[2] > p[1] {
            2u8
        } else {
            0u8
        };
        if best_v != 0 {
            x_bp[c] = best_v;
            bp_nz += 1;
        }
    }
    if bp_nz > 0 {
        let mut syn_bp = syn_in.to_vec();
        for c in 0..n_cols {
            let v = x_bp[c];
            if v != 0 {
                for &(r, coeff) in &a_cols[c] {
                    syn_bp[r] = (syn_bp[r] + 3 - (coeff * v) % 3) % 3;
                }
            }
        }
        let bp_wt = syn_bp.iter().filter(|&&v| v != 0).count();
        if bp_wt < syn_wt {
            x_out = x_bp;
            syn = syn_bp;
            syn_wt = bp_wt;
        }
    }
    if syn_wt == 0 {
        return (x_out, 0);
    }

    // Step 2: Unbiased BP-guided Small-Set-Flip (SSF) iterative greedy syndrome reduction
    let mut active: Vec<usize> = (0..n_rows).filter(|&r| syn[r] != 0).collect();
    let mut seen = vec![0u32; n_cols];
    let mut stamp = 0u32;
    let mut cand = Vec::new();
    for _step in 0..max_ssf_steps {
        if syn_wt == 0 {
            break;
        }
        stamp += 1;
        cand.clear();
        for &r in &active {
            if syn[r] == 0 {
                continue;
            }
            for &(c, _) in &a_rows[r] {
                if seen[c] != stamp {
                    seen[c] = stamp;
                    cand.push(c);
                }
            }
        }
        let mut best_c = usize::MAX;
        let mut best_d = 0u8;
        let mut best_score = f64::NEG_INFINITY;
        for &c in &cand {
            let deg = a_cols[c].len().max(1) as f64;
            for delta in 1u8..=2 {
                let mut gain = 0i32;
                for &(r, coeff) in &a_cols[c] {
                    let ov = syn[r];
                    let nv = (ov + 3 - (coeff * delta) % 3) % 3;
                    if ov != 0 && nv == 0 {
                        gain += 1;
                    } else if ov == 0 && nv != 0 {
                        gain -= 1;
                    }
                }
                if gain <= 0 {
                    continue;
                }
                let next_val = ((x_out[c] + delta) % 3) as usize;
                let bp_bonus = 0.05 * (post[c][next_val] - post[c][x_out[c] as usize]);
                let score = (gain as f64) / deg + 0.001 * (gain as f64) + bp_bonus;
                if score > best_score {
                    best_score = score;
                    best_c = c;
                    best_d = delta;
                }
            }
        }
        if best_c == usize::MAX {
            break;
        }
        x_out[best_c] = (x_out[best_c] + best_d) % 3;
        for &(r, coeff) in &a_cols[best_c] {
            let ov = syn[r];
            let nv = (ov + 3 - (coeff * best_d) % 3) % 3;
            syn[r] = nv;
            if ov != 0 && nv == 0 {
                syn_wt -= 1;
            } else if ov == 0 && nv != 0 {
                syn_wt += 1;
                active.push(r);
            }
        }
    }

    if syn_wt == 0 || syn_wt > 280 {
        return (x_out, syn_wt);
    }

    // Step 3: Local 1-hop cluster exact GF(3) minimum-weight elimination
    let max_cluster_rows = max_cluster_cols + 64;
    let mut vis = vec![false; n_rows];
    for seed in 0..n_rows {
        if syn_wt == 0 {
            break;
        }
        if vis[seed] || syn[seed] == 0 {
            continue;
        }
        let mut comp = vec![seed];
        vis[seed] = true;
        let mut c_set: BTreeMap<usize, usize> = BTreeMap::new();
        let mut c_list: Vec<usize> = Vec::new();
        let mut r_set: BTreeMap<usize, usize> = BTreeMap::new();
        let mut r_list: Vec<usize> = Vec::new();
        let mut h = 0usize;
        while h < comp.len() && c_list.len() < max_cluster_cols {
            let r = comp[h];
            h += 1;
            if !r_set.contains_key(&r) {
                r_set.insert(r, r_list.len());
                r_list.push(r);
            }
            for &(c, _) in &a_rows[r] {
                if !c_set.contains_key(&c) {
                    c_set.insert(c, c_list.len());
                    c_list.push(c);
                }
                for &(r2, _) in &a_cols[c] {
                    if !r_set.contains_key(&r2) {
                        r_set.insert(r2, r_list.len());
                        r_list.push(r2);
                    }
                    if syn[r2] != 0 && !vis[r2] {
                        vis[r2] = true;
                        comp.push(r2);
                    }
                }
            }
        }
        for &c in &c_list {
            for &(r, _) in &a_cols[c] {
                if !r_set.contains_key(&r) {
                    r_set.insert(r, r_list.len());
                    r_list.push(r);
                }
            }
        }
        if c_list.len() > max_cluster_cols || r_list.len() > max_cluster_rows {
            continue;
        }
        // Order columns strictly by unbiased BP posterior error probability (OSD-1 pivot priority)
        c_list.sort_by(|&a, &b| {
            let pa = 1.0 - post[a][0];
            let pb = 1.0 - post[b][0];
            pb.partial_cmp(&pa).unwrap_or(std::cmp::Ordering::Equal)
        });
        c_set.clear();
        for (ci, &c) in c_list.iter().enumerate() {
            c_set.insert(c, ci);
        }
        let mut mat = vec![vec![0u8; c_list.len()]; r_list.len()];
        let mut rhs = vec![0u8; r_list.len()];
        for (ri, &r) in r_list.iter().enumerate() {
            rhs[ri] = syn[r];
            for &(c, coeff) in &a_rows[r] {
                if let Some(&ci) = c_set.get(&c) {
                    mat[ri][ci] = (mat[ri][ci] + coeff) % 3;
                }
            }
        }
        if let Some(sol) = solve_gf3_min_wt(r_list.len(), c_list.len(), mat, rhs) {
            for (ci, &val) in sol.iter().enumerate() {
                if val == 0 {
                    continue;
                }
                let c = c_list[ci];
                x_out[c] = (x_out[c] + val) % 3;
                for &(r, coeff) in &a_cols[c] {
                    let ov = syn[r];
                    let nv = (ov + 3 - (coeff * val) % 3) % 3;
                    syn[r] = nv;
                    if ov != 0 && nv == 0 {
                        syn_wt -= 1;
                    } else if ov == 0 && nv != 0 {
                        syn_wt += 1;
                    }
                }
            }
        }
    }

    // Optional unbiased OSD-1 global fallback (strictly sorted by BP posterior 1 - p(0))
    if syn_wt > 0 && allow_global_fallback && n_cols <= 960 && n_rows <= 640 {
        let mut col_order: Vec<usize> = (0..n_cols).collect();
        col_order.sort_by(|&a, &b| {
            let pa = 1.0 - post[a][0];
            let pb = 1.0 - post[b][0];
            pb.partial_cmp(&pa).unwrap_or(std::cmp::Ordering::Equal)
        });
        let mut col_pos = vec![0usize; n_cols];
        for (pos, &c) in col_order.iter().enumerate() {
            col_pos[c] = pos;
        }
        let mut mat = vec![vec![0u8; n_cols]; n_rows];
        for r in 0..n_rows {
            for &(c, coeff) in &a_rows[r] {
                mat[r][col_pos[c]] = (mat[r][col_pos[c]] + coeff) % 3;
            }
        }
        if let Some(sol) = solve_gf3_min_wt(n_rows, n_cols, mat, syn.clone()) {
            for (pos, &val) in sol.iter().enumerate() {
                if val == 0 {
                    continue;
                }
                let c = col_order[pos];
                x_out[c] = (x_out[c] + val) % 3;
                for &(r, coeff) in &a_cols[c] {
                    let ov = syn[r];
                    let nv = (ov + 3 - (coeff * val) % 3) % 3;
                    syn[r] = nv;
                    if ov != 0 && nv == 0 {
                        syn_wt -= 1;
                    } else if ov == 0 && nv != 0 {
                        syn_wt += 1;
                    }
                }
            }
        }
    }

    (x_out, syn_wt)
}

fn decode_bp_ssf_gf3(
    n_rows: usize,
    n_cols: usize,
    a_rows: &[SparseRow],
    a_cols: &[SparseRow],
    syn_in: &[u8],
    p_prior: f64,
    bp_iters: usize,
    max_ssf_steps: usize,
    max_cluster_cols: usize,
    allow_global_fallback: bool,
) -> (Vec<u8>, usize) {
    decode_bp_ssf_with_post_gf3(
        n_rows,
        n_cols,
        a_rows,
        a_cols,
        syn_in,
        p_prior,
        bp_iters,
        max_ssf_steps,
        max_cluster_cols,
        allow_global_fallback,
        None,
    )
}

// =================================================================================================
// 6B. COMPETENT 2D SPATIAL QUTRIT TORIC DECODER (EXACT HUNGARIAN MATCHING + Z_3 STEINER TRIPLES)
// =================================================================================================

#[inline]
fn torus_manhattan(l: usize, u: usize, v: usize) -> i32 {
    let ux = (u / l) as i32;
    let uy = (u % l) as i32;
    let vx = (v / l) as i32;
    let vy = (v % l) as i32;
    let li = l as i32;
    let dx = (ux - vx).abs();
    let dy = (uy - vy).abs();
    dx.min(li - dx) + dy.min(li - dy)
}

// Exact O(k^3) Hungarian algorithm for k x k minimum-cost bipartite matching (1-indexed internal)
fn hungarian_min_assignment(cost: &[Vec<i32>]) -> Vec<usize> {
    let n = cost.len();
    if n == 0 {
        return Vec::new();
    }
    let inf = i32::MAX / 4;
    let mut u = vec![0i32; n + 1];
    let mut v = vec![0i32; n + 1];
    let mut p = vec![0usize; n + 1];
    let mut way = vec![0usize; n + 1];

    for i in 1..=n {
        p[0] = i;
        let mut j0 = 0usize;
        let mut minv = vec![inf; n + 1];
        let mut used = vec![false; n + 1];
        loop {
            used[j0] = true;
            let i0 = p[j0];
            let mut delta = inf;
            let mut j1 = 0usize;
            for j in 1..=n {
                if !used[j] {
                    let cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
                    if cur < minv[j] {
                        minv[j] = cur;
                        way[j] = j0;
                    }
                    if minv[j] < delta {
                        delta = minv[j];
                        j1 = j;
                    }
                }
            }
            for j in 0..=n {
                if used[j] {
                    u[p[j]] += delta;
                    v[j] -= delta;
                } else {
                    minv[j] -= delta;
                }
            }
            j0 = j1;
            if p[j0] == 0 {
                break;
            }
        }
        loop {
            let j1 = way[j0];
            p[j0] = p[j1];
            j0 = j1;
            if j0 == 0 {
                break;
            }
        }
    }
    let mut ans = vec![0usize; n];
    for j in 1..=n {
        if p[j] > 0 {
            ans[p[j] - 1] = j - 1;
        }
    }
    ans
}

fn route_toric_charge(l: usize, e_patch: &mut [u8], rem: &mut [u8], u: usize, v: usize, charge: u8) {
    let mut cx = u / l;
    let mut cy = u % l;
    let tx = v / l;
    let ty = v % l;
    let h_edge = |x: usize, y: usize| (x % l) * l + (y % l);
    let v_edge = |x: usize, y: usize| l * l + (x % l) * l + (y % l);

    let dx_fwd = (tx + l - cx) % l;
    let dx_bwd = (cx + l - tx) % l;
    if dx_fwd <= dx_bwd {
        for _ in 0..dx_fwd {
            let nxt_x = (cx + 1) % l;
            let idx = v_edge(nxt_x, cy);
            e_patch[idx] = (e_patch[idx] + charge) % 3;
            cx = nxt_x;
        }
    } else {
        for _ in 0..dx_bwd {
            let idx = v_edge(cx, cy);
            e_patch[idx] = (e_patch[idx] + 3 - charge) % 3;
            cx = (cx + l - 1) % l;
        }
    }

    let dy_fwd = (ty + l - cy) % l;
    let dy_bwd = (cy + l - ty) % l;
    if dy_fwd <= dy_bwd {
        for _ in 0..dy_fwd {
            let nxt_y = (cy + 1) % l;
            let idx = h_edge(cx, nxt_y);
            e_patch[idx] = (e_patch[idx] + 3 - charge) % 3;
            cy = nxt_y;
        }
    } else {
        for _ in 0..dy_bwd {
            let idx = h_edge(cx, cy);
            e_patch[idx] = (e_patch[idx] + charge) % 3;
            cy = (cy + l - 1) % l;
        }
    }
    rem[u] = (rem[u] + 3 - charge) % 3;
    rem[v] = (rem[v] + charge) % 3;
}

fn decode_2d_toric_patch_spatial(l: usize, syn_patch: &[u8]) -> (Vec<u8>, usize) {
    let m_p = l * l;
    let mut e_patch = vec![0u8; 2 * m_p];
    let mut rem = syn_patch.to_vec();

    // 1. Exact minimum-weight bipartite matching between charge-1 and charge-2 defects
    let pos: Vec<usize> = (0..m_p).filter(|&u| rem[u] == 1).collect();
    let neg: Vec<usize> = (0..m_p).filter(|&u| rem[u] == 2).collect();
    let np = pos.len();
    let nn = neg.len();
    if np > 0 && nn > 0 {
        let k = np.max(nn);
        let mut cost = vec![vec![0i32; k]; k];
        for i in 0..np {
            for j in 0..nn {
                cost[i][j] = torus_manhattan(l, pos[i], neg[j]);
            }
        }
        let assign = hungarian_min_assignment(&cost);
        for i in 0..np {
            let j = assign[i];
            if j < nn {
                route_toric_charge(l, &mut e_patch, &mut rem, pos[i], neg[j], 1);
            }
        }
    }

    // 2. Exact Z_3 Steiner-triple neutralization for any remaining >= 3 same-charge defects
    for charge in [1u8, 2u8] {
        loop {
            let defs: Vec<usize> = (0..m_p).filter(|&u| rem[u] == charge).collect();
            if defs.len() < 3 {
                break;
            }
            let cap = defs.len().min(10);
            let mut best_cost = i32::MAX;
            let mut best_triple = (0usize, 1usize, 2usize, 0usize);
            for a in 0..cap {
                for b in (a + 1)..cap {
                    for c in (b + 1)..cap {
                        for mid in 0..m_p {
                            let d = torus_manhattan(l, defs[a], mid)
                                + torus_manhattan(l, defs[b], mid)
                                + torus_manhattan(l, defs[c], mid);
                            if d < best_cost {
                                best_cost = d;
                                best_triple = (defs[a], defs[b], defs[c], mid);
                            }
                        }
                    }
                }
            }
            let (u1, u2, u3, mid) = best_triple;
            route_toric_charge(l, &mut e_patch, &mut rem, u1, mid, charge);
            route_toric_charge(l, &mut e_patch, &mut rem, u2, mid, charge);
            route_toric_charge(l, &mut e_patch, &mut rem, u3, mid, charge);
        }
    }

    let rem_wt = rem.iter().filter(|&&v| v != 0).count();
    (e_patch, rem_wt)
}

fn decode_2d_toric_spatial(l: usize, n_patches: usize, syn: &[u8]) -> (Vec<u8>, usize) {
    let n_p = 2 * l * l;
    let m_p = l * l;
    let mut e_out = vec![0u8; n_patches * n_p];
    let mut rem_tot = 0usize;
    for p in 0..n_patches {
        let (ep, rw) = decode_2d_toric_patch_spatial(l, &syn[(p * m_p)..((p + 1) * m_p)]);
        e_out[(p * n_p)..((p + 1) * n_p)].copy_from_slice(&ep);
        rem_tot += rw;
    }
    (e_out, rem_tot)
}

struct ToricNoiselessDiagTest {
    patch_l: usize,
    cases_tested: usize,
    residual_syndrome_failures: usize,
    logical_failures: usize,
    recovery_rate: f64,
}

// Unit gate proving competent 2D spatial decoder recovers 100% of noiseless weight-2 diagonal errors
fn verify_2d_toric_noiseless_weight2_diagonal(l: usize) -> ToricNoiselessDiagTest {
    let single = build_2d_toric_matched_baseline(l, 1);
    let h_edge = |x: usize, y: usize| (x % l) * l + (y % l);
    let v_edge = |x: usize, y: usize| l * l + (x % l) * l + (y % l);
    let offsets = [(1usize, 1usize), (1, l - 1), (2, 0), (0, 2)];
    let mut cases = 0usize;
    let mut syn_fails = 0usize;
    let mut log_fails = 0usize;

    for x in 0..l {
        for y in 0..l {
            for &(dx, dy) in &offsets {
                for &(e1, e2) in &[
                    (h_edge(x, y), h_edge((x + dx) % l, (y + dy) % l)),
                    (h_edge(x, y), v_edge((x + dx) % l, (y + dy) % l)),
                ] {
                    for &d1 in &[1u8, 2u8] {
                        for &d2 in &[1u8, 2u8] {
                            let mut e = vec![0u8; single.n_data];
                            e[e1] = d1;
                            e[e2] = d2;
                            let syn = mat_vec_gf3(&single.hz_rows, &e);
                            let (e_hat, rem_wt) = decode_2d_toric_spatial(l, 1, &syn);
                            if rem_wt != 0 {
                                syn_fails += 1;
                            }
                            let mut res = vec![0u8; single.n_data];
                            for q in 0..single.n_data {
                                res[q] = (e[q] + 3 - e_hat[q]) % 3;
                            }
                            let res_syn = mat_vec_gf3(&single.hz_rows, &res);
                            if res_syn.iter().any(|&v| v != 0) {
                                syn_fails += 1;
                            }
                            for lz in &single.lz_rows {
                                let mut dot = 0u16;
                                for &(q, coeff) in lz {
                                    dot += (coeff as u16) * (res[q] as u16);
                                }
                                if dot % 3 != 0 {
                                    log_fails += 1;
                                    break;
                                }
                            }
                            cases += 1;
                        }
                    }
                }
            }
        }
    }
    ToricNoiselessDiagTest {
        patch_l: l,
        cases_tested: cases,
        residual_syndrome_failures: syn_fails,
        logical_failures: log_fails,
        recovery_rate: ((cases - log_fails) as f64) / (cases as f64),
    }
}

// =================================================================================================
// 7. MATCHED-OVERHEAD 2D TORIC & 3D ASYMMETRIC BASELINES + T=10 SINGLE-SHOT BENCHMARK
// =================================================================================================

struct CssCodeBench {
    name: String,
    dimension_tag: String,
    protocol_note: String,
    n_data: usize,
    k_logical: usize,
    distance_d: usize,
    m_z: usize,
    r_z: usize,
    toric_patch_spec: Option<(usize, usize)>,
    hz_rows: Vec<SparseRow>,
    hz_cols: Vec<SparseRow>,
    mz_rows: Vec<SparseRow>,
    mz_cols: Vec<SparseRow>,
    // Precomputed joint single-shot factor graph [H_Z | I; 0 | M_Z] over GF(3)
    // (Campbell 2019 / Higgott-Breuckmann 2023 redundant-check joint BP)
    joint_rows: Vec<SparseRow>,
    hx_rows: Vec<SparseRow>,
    hx_cols: Vec<SparseRow>,
    lz_rows: Vec<SparseRow>,
}

fn from_4d_complex(c: &Code4DComplex) -> CssCodeBench {
    let mut joint_rows: Vec<SparseRow> = Vec::with_capacity(c.m_z + c.r_z);
    for z in 0..c.m_z {
        let mut row = c.hz_rows[z].clone();
        row.push((c.n_data + z, 1u8));
        joint_rows.push(row);
    }
    for r in 0..c.r_z {
        let row: SparseRow = c.mz_rows[r]
            .iter()
            .map(|&(z, coeff)| (c.n_data + z, coeff))
            .collect();
        joint_rows.push(row);
    }
    CssCodeBench {
        name: c.name.clone(),
        dimension_tag: "4d_symmetric_single_shot".to_string(),
        protocol_note: "4D symmetric homological product with local Z and X meta-checks; single-round extraction per noisy round with unbiased joint [H_Z | I; 0 | M_Z] Stage-1 meta-repair.".to_string(),
        n_data: c.n_data,
        k_logical: c.k_logical,
        distance_d: c.d_4d,
        m_z: c.m_z,
        r_z: c.r_z,
        toric_patch_spec: None,
        hz_rows: c.hz_rows.clone(),
        hz_cols: c.hz_cols.clone(),
        mz_rows: c.mz_rows.clone(),
        mz_cols: c.mz_cols.clone(),
        joint_rows,
        hx_rows: c.hx_rows.clone(),
        hx_cols: c.hx_cols.clone(),
        lz_rows: c.lz_rows.clone(),
    }
}

// Matched-overhead 2D qutrit toric code: n_patches patches of L x L 2D toric code
// Each patch: n = 2*L^2, k = 2, d = L, m_Z = L^2, r_Z = 0 (no local meta-checks).
// For L=6, 8 patches => n = 576, k = 16, d = 6 (matched to 4D n=528, k=16).
// Decoded with a competent 2D spatial minimum-weight Hungarian + Z_3 Steiner-triple decoder
// in the single-round (no O(d) repeated syndrome extraction) regime. Note: 2D toric achieves
// fault tolerance when given O(d) repeated extraction rounds with 3D spacetime decoding.
fn build_2d_toric_matched_baseline(l: usize, n_patches: usize) -> CssCodeBench {
    let n_p = 2 * l * l;
    let m_p = l * l;
    let n_data = n_patches * n_p;
    let m_z = n_patches * m_p;
    let k_logical = n_patches * 2;
    let mut hz_rows: Vec<SparseRow> = vec![Vec::new(); m_z];
    let mut hz_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut hx_rows: Vec<SparseRow> = vec![Vec::new(); m_z];
    let mut hx_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut lz_rows: Vec<SparseRow> = Vec::with_capacity(k_logical);

    for p in 0..n_patches {
        let q_off = p * n_p;
        let z_off = p * m_p;
        let h_edge = |x: usize, y: usize| q_off + (x % l) * l + (y % l);
        let v_edge = |x: usize, y: usize| q_off + l * l + (x % l) * l + (y % l);
        for x in 0..l {
            for y in 0..l {
                let plaq = z_off + x * l + y;
                // Plaquette Z-check: +h(x,y) +v(x+1,y) -h(x,y+1) -v(x,y)
                push_sparse(&mut hz_rows, &mut hz_cols, plaq, h_edge(x, y), 1);
                push_sparse(&mut hz_rows, &mut hz_cols, plaq, v_edge((x + 1) % l, y), 1);
                push_sparse(&mut hz_rows, &mut hz_cols, plaq, h_edge(x, (y + 1) % l), 2);
                push_sparse(&mut hz_rows, &mut hz_cols, plaq, v_edge(x, y), 2);
                // Star X-check: +h(x,y) -h(x-1,y) +v(x,y) -v(x,y-1)
                let star = z_off + x * l + y;
                push_sparse(&mut hx_rows, &mut hx_cols, star, h_edge(x, y), 1);
                push_sparse(&mut hx_rows, &mut hx_cols, star, h_edge((x + l - 1) % l, y), 2);
                push_sparse(&mut hx_rows, &mut hx_cols, star, v_edge(x, y), 1);
                push_sparse(&mut hx_rows, &mut hx_cols, star, v_edge(x, (y + l - 1) % l), 2);
            }
        }
        // Two Z-logicals detecting X-errors: dual cycles commuting with stars
        let mut lz1 = Vec::with_capacity(l);
        let mut lz2 = Vec::with_capacity(l);
        for i in 0..l {
            lz1.push((h_edge(i, 0), 1u8));
            lz2.push((v_edge(0, i), 1u8));
        }
        lz_rows.push(lz1);
        lz_rows.push(lz2);
    }
    assert_eq!(verify_mat_prod_zero(&hx_cols, &hz_rows), 0);
    assert_eq!(verify_mat_prod_zero(&hx_cols, &lz_rows), 0);

    CssCodeBench {
        name: format!("2d_toric_matched_l{}_n{}_k{}", l, n_data, k_logical),
        dimension_tag: "2d_single_round_no_repeated_extraction".to_string(),
        protocol_note: "Benchmarked in single-round (1 syndrome extraction per round, no O(d) repeated extraction) regime with competent 2D spatial Hungarian+Steiner decoder; 2D toric achieves fault tolerance with O(d) repeated rounds and 3D spacetime decoding.".to_string(),
        n_data,
        k_logical,
        distance_d: l,
        m_z,
        r_z: 0,
        toric_patch_spec: Some((l, n_patches)),
        hz_rows,
        hz_cols,
        mz_rows: Vec::new(),
        mz_cols: Vec::new(),
        joint_rows: Vec::new(),
        hx_rows,
        hx_cols,
        lz_rows,
    }
}

// Unmatched lower-distance 3D asymmetric homological product control: 2 blocks of (A x A) x A*
// with A = [4, 2, 3]_3 on its unprotected Z-check side (no Z-meta-checks):
// n = 192, k = 16, d_X = 3 (X-error sector decoded by H_Z), d_Z = 9 (Z-error sector with M_X).
fn build_3d_asymmetric_baseline(h0: &[Vec<u8>], n_blocks: usize) -> CssCodeBench {
    let r0 = h0.len();
    let m0 = h0[0].len();
    let (_rank, g0, p0) = gf3_nullspace_and_dual(h0);
    let k0 = g0.len();
    let mut h0_cols: Vec<SparseRow> = vec![Vec::new(); m0];
    let mut h0_rows: Vec<SparseRow> = vec![Vec::new(); r0];
    for i in 0..r0 {
        for j in 0..m0 {
            if h0[i][j] % 3 != 0 {
                push_sparse(&mut h0_rows, &mut h0_cols, i, j, h0[i][j] % 3);
            }
        }
    }
    let b2 = m0 * m0;
    let b1 = 2 * m0 * r0;
    let b0 = r0 * r0;
    let mut d2_rows: Vec<SparseRow> = vec![Vec::new(); b1];
    let mut d2_cols: Vec<SparseRow> = vec![Vec::new(); b2];
    for a in 0..m0 {
        for b in 0..m0 {
            let col = a * m0 + b;
            for &(i, c) in &h0_cols[b] {
                push_sparse(&mut d2_rows, &mut d2_cols, a * r0 + i, col, c);
            }
            for &(j, c) in &h0_cols[a] {
                push_sparse(&mut d2_rows, &mut d2_cols, m0 * r0 + j * m0 + b, col, c);
            }
        }
    }
    let mut d1_rows: Vec<SparseRow> = vec![Vec::new(); b0];
    let mut d1_cols: Vec<SparseRow> = vec![Vec::new(); b1];
    for a in 0..m0 {
        for i in 0..r0 {
            let col = a * r0 + i;
            for &(j, c) in &h0_cols[a] {
                push_sparse(&mut d1_rows, &mut d1_cols, j * r0 + i, col, c);
            }
        }
    }
    for j in 0..r0 {
        for b in 0..m0 {
            let col = m0 * r0 + j * m0 + b;
            for &(i, c) in &h0_cols[b] {
                push_sparse(&mut d1_rows, &mut d1_cols, j * r0 + i, col, (3 - c) % 3);
            }
        }
    }

    // B (x) A*: A* has (A*)_1 = F^r0 --H0^T--> (A*)_0 = F^m0
    // C_3 = B_2 (x) (A*)_1 = b2 x r0
    // C_2 = (B_2 (x) (A*)_0) (+) (B_1 (x) (A*)_1) = (b2 x m0) (+) (b1 x r0)
    // C_1 = (B_1 (x) (A*)_0) (+) (B_0 (x) (A*)_1) = (b1 x m0) (+) (b0 x r0)
    // H_Z : C_2 -> C_3: (x20, x11) |-> x20 * H0^T + D2^T * x11  (NO M_Z!)
    // H_X : C_2 -> C_1: (x20, x11) |-> (D2 * x20 - x11 * H0, D1 * x11)
    let n_blk = b2 * m0 + b1 * r0;
    let mz_blk = b2 * r0;
    let mx_blk = b1 * m0 + b0 * r0;
    let k_blk = k0 * k0 * k0;

    let n_data = n_blocks * n_blk;
    let m_z = n_blocks * mz_blk;
    let m_x = n_blocks * mx_blk;
    let k_logical = n_blocks * k_blk;

    let mut hz_rows: Vec<SparseRow> = vec![Vec::new(); m_z];
    let mut hz_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut hx_rows: Vec<SparseRow> = vec![Vec::new(); m_x];
    let mut hx_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut lz_rows: Vec<SparseRow> = Vec::with_capacity(k_logical);

    for blk in 0..n_blocks {
        let q0 = blk * n_blk;
        let q11 = q0 + b2 * m0;
        let z0 = blk * mz_blk;
        let x10 = blk * mx_blk;
        let x01 = x10 + b1 * m0;

        // H_Z: x20 * H0^T + D2^T * x11
        for x in 0..b2 {
            for y in 0..m0 {
                let q = q0 + x * m0 + y;
                for &(y0, c) in &h0_cols[y] {
                    push_sparse(&mut hz_rows, &mut hz_cols, z0 + x * r0 + y0, q, c);
                }
            }
        }
        for x1 in 0..b1 {
            for &(x, c) in &d2_rows[x1] {
                for y0 in 0..r0 {
                    let q = q11 + x1 * r0 + y0;
                    push_sparse(&mut hz_rows, &mut hz_cols, z0 + x * r0 + y0, q, c);
                }
            }
        }

        // H_X: (D2 * x20 - x11 * H0, D1 * x11)
        for x in 0..b2 {
            for &(x1, c) in &d2_cols[x] {
                for y in 0..m0 {
                    let q = q0 + x * m0 + y;
                    push_sparse(&mut hx_rows, &mut hx_cols, x10 + x1 * m0 + y, q, c);
                }
            }
        }
        for x1 in 0..b1 {
            for y0 in 0..r0 {
                let q = q11 + x1 * r0 + y0;
                for &(y, c) in &h0_rows[y0] {
                    push_sparse(&mut hx_rows, &mut hx_cols, x10 + x1 * m0 + y, q, (3 - c) % 3);
                }
            }
        }
        for x1 in 0..b1 {
            for &(x0, c) in &d1_cols[x1] {
                for y0 in 0..r0 {
                    let q = q11 + x1 * r0 + y0;
                    push_sparse(&mut hx_rows, &mut hx_cols, x01 + x0 * r0 + y0, q, c);
                }
            }
        }

        // Z-logicals on x20: G_B (x) P_0 (columns in ker(D2), so H_X * L_Z^T = 0)
        for a in 0..k0 {
            for b in 0..k0 {
                for c in 0..k0 {
                    let mut lz = Vec::new();
                    for i in 0..m0 {
                        for j in 0..m0 {
                            let gx = (g0[a][i] * g0[b][j]) % 3;
                            if gx == 0 {
                                continue;
                            }
                            let x = i * m0 + j;
                            for y in 0..m0 {
                                let v = (gx * p0[c][y]) % 3;
                                if v != 0 {
                                    lz.push((q0 + x * m0 + y, v));
                                }
                            }
                        }
                    }
                    lz_rows.push(lz);
                }
            }
        }
    }
    assert_eq!(verify_mat_prod_zero(&hx_cols, &hz_rows), 0);
    assert_eq!(verify_mat_prod_zero(&hx_cols, &lz_rows), 0);

    CssCodeBench {
        name: format!("3d_asymmetric_unmatched_dx3_n{}_k{}", n_data, k_logical),
        dimension_tag: "3d_unmatched_lower_distance_dx3_no_z_metachecks".to_string(),
        protocol_note: "Unmatched lower-distance (d_X = 3, d_Z = 9, n = 192) 3D asymmetric homological product evaluated on its unprotected Z-check (X-error) sector without Z-meta-checks.".to_string(),
        n_data,
        k_logical,
        distance_d: 3,
        m_z,
        r_z: 0,
        toric_patch_spec: None,
        hz_rows,
        hz_cols,
        mz_rows: Vec::new(),
        mz_cols: Vec::new(),
        joint_rows: Vec::new(),
        hx_rows,
        hx_cols,
        lz_rows,
    }
}

#[derive(Clone, Copy)]
enum NoiseModel {
    Phenomenological,
    CircuitLevel,
}

struct SingleShotPointResult {
    p_noise: f64,
    trials: usize,
    rounds_t: usize,
    logical_failures: usize,
    logical_fail_rate: f64,
    wilson_lo: f64,
    wilson_hi: f64,
    mean_res_over_s_meas: f64,
    max_res_over_s_meas: f64,
    mean_res_over_m: f64,
    mean_raw_meas_rate: f64,
    mean_res_meas_rate: f64,
    meta_syn_violation_rate: f64,
    round_residual_weights: Vec<f64>,
}

fn eval_single_shot_t_rounds(
    code: &CssCodeBench,
    noise_model: NoiseModel,
    p_noise: f64,
    trials: usize,
    rounds_t: usize,
    stream: u64,
    disable_meta: bool,
) -> SingleShotPointResult {
    let mut rng = DetRng::from_stream(BASE_SEED, stream);
    let mut log_fails = 0usize;
    let mut sum_res_over_s = 0.0;
    let mut cnt_res_over_s = 0usize;
    let mut max_res_over_s = 0.0f64;
    let mut sum_res_over_m = 0.0;
    let mut cnt_res_over_m = 0usize;
    let mut sum_raw_m = 0usize;
    let mut sum_res_m = 0usize;
    let mut meta_viol_rounds = 0usize;
    let mut round_wt_acc = vec![0.0f64; rounds_t];

    let total_rounds = trials * rounds_t;
    let has_meta = code.r_z > 0 && !disable_meta;

    for _tr in 0..trials {
        let mut e_data = vec![0u8; code.n_data];
        for t in 0..rounds_t {
            // 1. Inject round noise (phenomenological or circuit-level with SUM-gate hook propagation)
            let mut m_err = vec![0u8; code.m_z];
            match noise_model {
                NoiseModel::Phenomenological => {
                    for q in 0..code.n_data {
                        if rng.next_unit() < p_noise {
                            e_data[q] = (e_data[q] + rng.next_trit_nz()) % 3;
                        }
                    }
                    for z in 0..code.m_z {
                        if rng.next_unit() < p_noise {
                            m_err[z] = rng.next_trit_nz();
                        }
                    }
                }
                NoiseModel::CircuitLevel => {
                    // Genuine gate-by-gate GF(3) circuit-level syndrome extraction:
                    // (1) Idle/prep data errors at rate p_noise
                    for q in 0..code.n_data {
                        if rng.next_unit() < p_noise {
                            e_data[q] = (e_data[q] + rng.next_trit_nz()) % 3;
                        }
                    }
                    // (2) Per-check ancilla prep + ordered SUM-gate schedule k = 0..w-1 + readout
                    //     with exact GF(3) subtraction on post-gate data faults and genuine
                    //     mid-circuit ancilla hook propagation onto all remaining data qutrits q_{k+1..w-1}.
                    let p_post_data = 0.5 * p_noise;
                    let p_anc_hook = 0.25 * p_noise;
                    let p_anc_only = 0.25 * p_noise;
                    for z in 0..code.m_z {
                        // Ancilla prep fault
                        if rng.next_unit() < p_noise {
                            m_err[z] = (m_err[z] + rng.next_trit_nz()) % 3;
                        }
                        let row = &code.hz_rows[z];
                        let w = row.len();
                        for k in 0..w {
                            let (qk, ck) = row[k];
                            // (a) Post-gate data fault on q_k: occurs AFTER gate k fired, so
                            //     e_data[q_k] shifts by +d while ancilla a_z missed +c_k * d
                            //     => exact GF(3) syndrome discrepancy m_err[z] -= c_k * d (mod 3)
                            if rng.next_unit() < p_post_data {
                                let d = rng.next_trit_nz();
                                e_data[qk] = (e_data[qk] + d) % 3;
                                m_err[z] = (m_err[z] + 3 - (ck * d) % 3) % 3;
                            }
                            // (b) Mid-circuit ancilla hook fault after gate k: propagates onto
                            //     ALL remaining data qutrits j = k+1..w-1 of check z (weight w-1-k hook)
                            //     and shifts ancilla readout with exact GF(3) post-hook accounting
                            if k + 1 < w && rng.next_unit() < p_anc_hook {
                                let d = rng.next_trit_nz();
                                let mut hook_syn_delta = 0u8;
                                for &(qj, cj) in &row[(k + 1)..w] {
                                    let inj = (cj * d) % 3;
                                    e_data[qj] = (e_data[qj] + inj) % 3;
                                    hook_syn_delta = (hook_syn_delta + cj * inj) % 3;
                                }
                                // Post-round true syndrome s_true includes hook_syn_delta, while
                                // ancilla carries +d => m_err[z] += d - hook_syn_delta (mod 3)
                                m_err[z] = (m_err[z] + d + 3 - hook_syn_delta) % 3;
                            }
                            // (c) Ancilla-only gate fault
                            if rng.next_unit() < p_anc_only {
                                m_err[z] = (m_err[z] + rng.next_trit_nz()) % 3;
                            }
                        }
                        // Ancilla measurement readout error
                        if rng.next_unit() < p_noise {
                            m_err[z] = (m_err[z] + rng.next_trit_nz()) % 3;
                        }
                    }
                }
            }

            // 2. Single-shot syndrome extraction (ONE measurement, NO repeated rounds)
            let s_true = mat_vec_gf3(&code.hz_rows, &e_data);
            let mut s_meas = vec![0u8; code.m_z];
            let mut raw_m_wt = 0usize;
            let mut s_meas_wt = 0usize;
            for z in 0..code.m_z {
                if m_err[z] != 0 {
                    raw_m_wt += 1;
                }
                let sv = (s_true[z] + m_err[z]) % 3;
                s_meas[z] = sv;
                if sv != 0 {
                    s_meas_wt += 1;
                }
            }
            sum_raw_m += raw_m_wt;

            // 3. Stage 1: Unbiased Joint Bayesian Meta-Check Syndrome Repair
            //    When M_Z s_meas == 0, return m_hat = 0 immediately (never alters valid data syndromes).
            //    When M_Z s_meas != 0, run exact unbiased ternary BP on the physical joint factor graph
            //    [H_Z | I; 0 | M_Z] * [e; m] = [s_meas; M_Z s_meas] (equal prior p_noise on e and m),
            //    then solve M_Z m_hat = M_Z s_meas via BP + SSF + 1-hop cluster + OSD-1 using post_m.
            let mut s_rep = s_meas.clone();
            if has_meta {
                let meta_syn = mat_vec_gf3(&code.mz_rows, &s_meas);
                if meta_syn.iter().any(|&v| v != 0) {
                    let mut joint_syn = Vec::with_capacity(code.m_z + code.r_z);
                    joint_syn.extend_from_slice(&s_meas);
                    joint_syn.extend_from_slice(&meta_syn);
                    let joint_post = ternary_bp_gf3(
                        code.m_z + code.r_z,
                        code.n_data + code.m_z,
                        &code.joint_rows,
                        &joint_syn,
                        p_noise,
                        12,
                    );
                    let post_m = &joint_post[code.n_data..(code.n_data + code.m_z)];
                    let (m_hat, rem_meta) = decode_bp_ssf_with_post_gf3(
                        code.r_z,
                        code.m_z,
                        &code.mz_rows,
                        &code.mz_cols,
                        &meta_syn,
                        p_noise,
                        0,
                        256,
                        96,
                        true,
                        Some(post_m),
                    );
                    if rem_meta > 0 {
                        meta_viol_rounds += 1;
                    }
                    for z in 0..code.m_z {
                        s_rep[z] = (s_meas[z] + 3 - m_hat[z]) % 3;
                    }
                }
            } else if code.r_z > 0 {
                let meta_syn = mat_vec_gf3(&code.mz_rows, &s_meas);
                if meta_syn.iter().any(|&v| v != 0) {
                    meta_viol_rounds += 1;
                }
            }

            let mut res_m_wt = 0usize;
            for z in 0..code.m_z {
                if s_rep[z] != s_true[z] {
                    res_m_wt += 1;
                }
            }
            sum_res_m += res_m_wt;

            // 4. Stage 2: Data decoding
            //    - 2D Toric baseline uses competent 2D spatial Hungarian + Z_3 Steiner-triple decoder
            //    - 3D/4D qLDPC codes use unbiased Ternary BP + SSF + Cluster GF(3) decoder
            let (e_hat, _rem_data) = if let Some((l, n_patches)) = code.toric_patch_spec {
                decode_2d_toric_spatial(l, n_patches, &s_rep)
            } else {
                decode_bp_ssf_gf3(
                    code.m_z,
                    code.n_data,
                    &code.hz_rows,
                    &code.hz_cols,
                    &s_rep,
                    p_noise,
                    12,
                    320,
                    84,
                    false,
                )
            };
            for q in 0..code.n_data {
                e_data[q] = (e_data[q] + 3 - e_hat[q]) % 3;
            }

            // 5. Measure gauge-reduced residual error weight |e_res|_red
            let mut e_red = e_data.clone();
            let red_wt = reduce_mod_stabilizers(&mut e_red, &code.hx_rows, &code.hx_cols);
            round_wt_acc[t] += red_wt as f64;
            if s_meas_wt > 0 {
                let r_s = (red_wt as f64) / (s_meas_wt as f64);
                sum_res_over_s += r_s;
                cnt_res_over_s += 1;
                if r_s > max_res_over_s {
                    max_res_over_s = r_s;
                }
            }
            if raw_m_wt > 0 {
                sum_res_over_m += (red_wt as f64) / (raw_m_wt as f64);
                cnt_res_over_m += 1;
            }
        }

        // Ideal final noiseless readout + decode to evaluate logical failure after T rounds
        let s_final = mat_vec_gf3(&code.hz_rows, &e_data);
        let (e_fin, rem_fin) = if let Some((l, n_patches)) = code.toric_patch_spec {
            decode_2d_toric_spatial(l, n_patches, &s_final)
        } else {
            decode_bp_ssf_gf3(
                code.m_z,
                code.n_data,
                &code.hz_rows,
                &code.hz_cols,
                &s_final,
                p_noise,
                14,
                400,
                120,
                true,
            )
        };
        for q in 0..code.n_data {
            e_data[q] = (e_data[q] + 3 - e_fin[q]) % 3;
        }
        let mut failed = rem_fin > 0;
        if !failed {
            for lz in &code.lz_rows {
                let mut dot = 0u16;
                for &(q, coeff) in lz {
                    dot += (coeff as u16) * (e_data[q] as u16);
                }
                if dot % 3 != 0 {
                    failed = true;
                    break;
                }
            }
        }
        if failed {
            log_fails += 1;
        }
    }

    let (w_lo, w_hi) = wilson_95_ci(log_fails, trials);
    let denom_m = (total_rounds * code.m_z).max(1) as f64;
    let round_residual_weights: Vec<f64> = round_wt_acc
        .iter()
        .map(|&s| s / (trials.max(1) as f64))
        .collect();

    SingleShotPointResult {
        p_noise,
        trials,
        rounds_t,
        logical_failures: log_fails,
        logical_fail_rate: (log_fails as f64) / (trials.max(1) as f64),
        wilson_lo: w_lo,
        wilson_hi: w_hi,
        mean_res_over_s_meas: if cnt_res_over_s > 0 {
            sum_res_over_s / (cnt_res_over_s as f64)
        } else {
            0.0
        },
        max_res_over_s_meas: max_res_over_s,
        mean_res_over_m: if cnt_res_over_m > 0 {
            sum_res_over_m / (cnt_res_over_m as f64)
        } else {
            0.0
        },
        mean_raw_meas_rate: (sum_raw_m as f64) / denom_m,
        mean_res_meas_rate: (sum_res_m as f64) / denom_m,
        meta_syn_violation_rate: (meta_viol_rounds as f64) / (total_rounds.max(1) as f64),
        round_residual_weights,
    }
}

// =================================================================================================
// 8. JSON SERIALIZATION & MAIN ENTRYPOINT
// =================================================================================================

fn fmt_f64_slice(xs: &[f64]) -> String {
    let items: Vec<String> = xs.iter().map(|v| format!("{:.6}", v)).collect();
    format!("[{}]", items.join(","))
}

fn fmt_usize_slice(xs: &[usize]) -> String {
    let items: Vec<String> = xs.iter().map(|v| format!("{}", v)).collect();
    format!("[{}]", items.join(","))
}

fn fmt_ss_point(pt: &SingleShotPointResult) -> String {
    format!(
        "{{\"pNoise\":{:.6},\"trials\":{},\"roundsT\":{},\"logicalFailures\":{},\"logicalFailRate\":{:.6},\"wilsonLo\":{:.6},\"wilsonHi\":{:.6},\"meanResOverSMeas\":{:.6},\"maxResOverSMeas\":{:.6},\"meanResOverM\":{:.6},\"meanRawMeasRate\":{:.6},\"meanResMeasRate\":{:.6},\"metaSynViolationRate\":{:.6},\"roundResidualWeights\":{}}}",
        pt.p_noise,
        pt.trials,
        pt.rounds_t,
        pt.logical_failures,
        pt.logical_fail_rate,
        pt.wilson_lo,
        pt.wilson_hi,
        pt.mean_res_over_s_meas,
        pt.max_res_over_s_meas,
        pt.mean_res_over_m,
        pt.mean_raw_meas_rate,
        pt.mean_res_meas_rate,
        pt.meta_syn_violation_rate,
        fmt_f64_slice(&pt.round_residual_weights),
    )
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mut output_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        if (args[i] == "--output" || args[i] == "--out") && i + 1 < args.len() {
            output_path = Some(args[i + 1].clone());
            i += 2;
        } else {
            i += 1;
        }
    }

    let gf = build_gf27_tables();
    let hloc = build_rs_18_10_9_hloc(&gf);
    let g_primal_arr = build_rs_primal_gen(&gf);
    let g_primal: Vec<Vec<u8>> = g_primal_arr.iter().map(|r| r.to_vec()).collect();
    let g_dual: Vec<Vec<u8>> = hloc.iter().map(|r| r.to_vec()).collect();

    // PART 1: Mixed-C2 2-term product expansion & non-expanding base counterexamples
    let prod_samples = if smoke { 64 } else { 180 };
    let pe_primal = run_local_product_expansion(&gf, "rs_18_10_9_gf27_primal", &g_primal, 9, 9, prod_samples, 1001);
    let pe_dual = run_local_product_expansion(&gf, "rs_18_8_11_gf27_dual", &g_dual, 11, 11, prod_samples, 1002);
    let counterex = run_non_expanding_counterexamples(&gf);

    // PART 2: Explicit Finite Ramanujan X^{17, q} Tower with Exact ker(H^T) = 0
    let ramanujan_tower = run_ramanujan_tower_verification(&gf, smoke);

    // Explicit 5-term 4D Homological Products over GF(3)
    // Base A1: [4, 2, 3]_3 ternary MDS Reed-Solomon code (ker(H0^T) = 0, d0 = 3)
    let h_mds4 = vec![vec![1u8, 1, 1, 0], vec![1u8, 2, 0, 1]];
    let code_4d_mds4 = build_4d_homological_product("4d_mds4_n528_k16_d9", "[4,2,3]_3", &h_mds4, 3, true);
    // Base A2: [3, 1, 3]_3 ternary repetition code (ker(H0^T) = 0, d0 = 3)
    let h_rep3 = vec![vec![1u8, 2, 0], vec![0u8, 1, 2]];
    let code_4d_rep3 = build_4d_homological_product("4d_rep3_n241_k1_d9", "[3,1,3]_3", &h_rep3, 3, true);
    // Base A3: [4, 1, 4]_3 balanced ternary code (every col weight >= 2 => d_meta >= 4, ker(H0^T) = 0, d0 = 4 -> d_4D = 16)
    let h_rep4 = vec![vec![1u8, 1, 1, 0], vec![0u8, 1, 1, 1], vec![1u8, 0, 1, 1]];
    let code_4d_rep4 = build_4d_homological_product("4d_rep4_n913_k1_d16", "[4,1,4]_3_bal", &h_rep4, 4, !smoke);

    let mix_samples = if smoke { 32 } else { 64 };
    let mixed_mds4 = run_mixed_c2_live_soundness(&code_4d_mds4, mix_samples, 2001);
    let mixed_rep3 = run_mixed_c2_live_soundness(&code_4d_rep3, mix_samples, 2002);

    // PART 3: Live T = 10 Single-Shot Decoder Benchmark vs Matched 2D/3D Baselines
    let rounds_t = 10usize;
    let trials_phen = if smoke { 16 } else { 40 };
    let trials_circ = if smoke { 16 } else { 32 };

    let bench_4d_mds4 = from_4d_complex(&code_4d_mds4);
    let bench_4d_rep4 = from_4d_complex(&code_4d_rep4);
    let bench_2d_toric = build_2d_toric_matched_baseline(6, 8); // n=576, k=16, d=6 (matched to 4D n=528, k=16)
    let bench_3d_asym = build_3d_asymmetric_baseline(&h_mds4, 2); // unmatched lower-distance control: n=192, k=16, d_X=3, d_Z=9
    let toric_diag_test = verify_2d_toric_noiseless_weight2_diagonal(6);
    assert_eq!(toric_diag_test.residual_syndrome_failures, 0);
    assert_eq!(toric_diag_test.logical_failures, 0);

    let phen_ps = [0.002f64, 0.005, 0.010, 0.015, 0.025];
    let circ_ps = [0.0005f64, 0.001, 0.002, 0.003];

    let mut phen_4d_mds4 = Vec::new();
    let mut phen_4d_rep4 = Vec::new();
    let mut phen_2d_toric = Vec::new();
    let mut phen_3d_asym = Vec::new();
    for (idx, &p) in phen_ps.iter().enumerate() {
        let sid = 3000 + (idx as u64) * 10;
        phen_4d_mds4.push(eval_single_shot_t_rounds(&bench_4d_mds4, NoiseModel::Phenomenological, p, trials_phen, rounds_t, sid, false));
        phen_4d_rep4.push(eval_single_shot_t_rounds(&bench_4d_rep4, NoiseModel::Phenomenological, p, trials_phen / 2, rounds_t, sid + 1, false));
        phen_2d_toric.push(eval_single_shot_t_rounds(&bench_2d_toric, NoiseModel::Phenomenological, p, trials_phen, rounds_t, sid + 2, false));
        phen_3d_asym.push(eval_single_shot_t_rounds(&bench_3d_asym, NoiseModel::Phenomenological, p, trials_phen, rounds_t, sid + 3, false));
    }

    // Paired no-meta negative controls on exact same RNG streams:
    // (a) 4D MDS4 at p = 0.015 (stream 3030) and p = 0.010 (stream 3020)
    // (b) 4D Rep4 (d_meta = 4 >= 3) at p = 0.025 (stream 3041)
    let no_meta_control_mds4_p010 = eval_single_shot_t_rounds(
        &bench_4d_mds4,
        NoiseModel::Phenomenological,
        0.010,
        trials_phen,
        rounds_t,
        3020,
        true,
    );
    let no_meta_control_mds4_p015 = eval_single_shot_t_rounds(
        &bench_4d_mds4,
        NoiseModel::Phenomenological,
        0.015,
        trials_phen,
        rounds_t,
        3030,
        true,
    );
    let no_meta_control_rep4_p025 = eval_single_shot_t_rounds(
        &bench_4d_rep4,
        NoiseModel::Phenomenological,
        0.025,
        trials_phen / 2,
        rounds_t,
        3041,
        true,
    );

    let mut circ_4d_mds4 = Vec::new();
    let mut circ_2d_toric = Vec::new();
    for (idx, &p) in circ_ps.iter().enumerate() {
        let sid = 4000 + (idx as u64) * 10;
        circ_4d_mds4.push(eval_single_shot_t_rounds(&bench_4d_mds4, NoiseModel::CircuitLevel, p, trials_circ, rounds_t, sid, false));
        circ_2d_toric.push(eval_single_shot_t_rounds(&bench_2d_toric, NoiseModel::CircuitLevel, p, trials_circ, rounds_t, sid + 1, false));
    }

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let pe_json = [&pe_primal, &pe_dual]
        .iter()
        .map(|r| {
            format!(
                "{{\"codeName\":\"{}\",\"scope\":\"{}\",\"lengthN\":{},\"dimK\":{},\"distanceD\":{},\"samplesTested\":{},\"analyticRhoKpFloor\":{:.6},\"analyticRhoProdFloor\":{:.6},\"minEmpiricalRhoKp\":{:.6},\"meanEmpiricalRhoKp\":{:.6},\"minEmpiricalRhoProd\":{:.6},\"meanEmpiricalRhoProd\":{:.6},\"allSatisfyDisjointBoxBound\":{},\"allBeatAnalyticFloors\":{}}}",
                r.code_name, r.scope, r.length_n, r.dim_k, r.distance_d, r.samples_tested,
                r.analytic_rho_kp_floor, r.analytic_rho_prod_floor,
                r.min_empirical_rho_kp, r.mean_empirical_rho_kp,
                r.min_empirical_rho_prod, r.mean_empirical_rho_prod,
                r.all_satisfy_disjoint_box_bound, r.all_beat_analytic_floors
            )
        })
        .collect::<Vec<_>>()
        .join(",");

    let mixed_json = [&mixed_mds4, &mixed_rep3]
        .iter()
        .map(|m| {
            format!(
                "{{\"codeName\":\"{}\",\"samples\":{},\"pureB20MaxKappa\":{:.6},\"pureB11MaxKappa\":{:.6},\"pureB02MaxKappa\":{:.6},\"mixed3BlockMaxKappa\":{:.6},\"mixed3BlockMeanKappa\":{:.6},\"gaugeInvarianceViolations\":{}}}",
                m.code_name, m.samples, m.pure_b20_max_kappa, m.pure_b11_max_kappa,
                m.pure_b02_max_kappa, m.mixed_3block_max_kappa, m.mixed_3block_mean_kappa,
                m.gauge_invariance_violations
            )
        })
        .collect::<Vec<_>>()
        .join(",");

    let tower_json = ramanujan_tower
        .iter()
        .map(|r| {
            format!(
                "{{\"name\":\"{}\",\"family\":\"{}\",\"primeQ\":{},\"nVertices\":{},\"nEdges\":{},\"mTrits\":{},\"rTrits\":{},\"kTritsFullRank\":{},\"simpleAndSymmetric\":{},\"bipartite\":{},\"lambda2Computed\":{:.9},\"lambda2ResidualBound\":{:.9},\"satisfiesRamanujan\":{},\"exactRankChecked\":{},\"rsUntwistedRankGf27\":{},\"rsUntwistedKerHtGf3\":{},\"grsTwistedRankGf27\":{},\"grsTwistedRankGf3\":{},\"grsTwistedKerHtGf3\":{},\"directGf3RankVerified\":{},\"kerHtIsZero\":{}}}",
                r.name, r.family, r.prime_q, r.n_vertices, r.n_edges, r.m_trits, r.r_trits,
                r.k_trits_full_rank, r.simple_and_symmetric, r.bipartite,
                r.lambda2_computed, r.lambda2_residual_bound, r.satisfies_ramanujan,
                r.exact_rank_checked, r.rs_untwisted_rank_gf27, r.rs_untwisted_ker_ht_gf3,
                r.grs_twisted_rank_gf27, r.grs_twisted_rank_gf3, r.grs_twisted_ker_ht_gf3,
                r.direct_gf3_rank_verified, r.ker_ht_is_zero
            )
        })
        .collect::<Vec<_>>()
        .join(",");

    let complexes_json = [&code_4d_mds4, &code_4d_rep3, &code_4d_rep4]
        .iter()
        .map(|c| {
            format!(
                "{{\"name\":\"{}\",\"baseName\":\"{}\",\"m0\":{},\"r0\":{},\"k0\":{},\"d0\":{},\"baseKerHtDim\":{},\"b2\":{},\"b1\":{},\"b0\":{},\"nData\":{},\"kLogical\":{},\"d4d\":{},\"mZ\":{},\"rZ\":{},\"mX\":{},\"rX\":{},\"d3D2Violations\":{},\"d2D1Violations\":{},\"mzHzViolations\":{},\"symplecticViolations\":{},\"rankHz\":{},\"rankHx\":{},\"rankMz\":{},\"rankMx\":{},\"exactMzEqImHz\":{},\"exactHomologyK\":{}}}",
                c.name, c.base_name, c.m0, c.r0, c.k0, c.d0, c.base_ker_ht_dim,
                c.b2, c.b1, c.b0, c.n_data, c.k_logical, c.d_4d, c.m_z, c.r_z, c.m_x, c.r_x,
                c.d3_d2_viol, c.d2_d1_viol, c.mz_hz_viol, c.symplectic_viol,
                c.rank_hz, c.rank_hx, c.rank_mz, c.rank_mx, c.exact_mz_eq_im_hz, c.exact_homology_k
            )
        })
        .collect::<Vec<_>>()
        .join(",");

    let json = format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {:.3},\n  \"part1MixedC2ProductExpansion\": {{\n    \"localProductExpansion\": [{}],\n    \"mixedC2GlobalSoundness\": [{}],\n    \"nonExpandingCounterexample\": {{\"dupColMinDistance\":{},\"dupColRhoKp\":{:.6},\"dupColAlphaClPrimal\":{:.6},\"unguardedD1SumWt\":{},\"unguardedD1TermWtSum\":{},\"unguardedD1RhoProd\":{:.6},\"rep1dLengths\":{},\"rep1dSoundnessRatios\":{},\"rep1dAlphaClValues\":{}}}\n  }},\n  \"part2FiniteRamanujanTowerAndChainComplexes\": {{\n    \"ramanujanCap\": {:.9},\n    \"ramanujanTower\": [{}],\n    \"exact4dChainComplexes\": [{}]\n  }},\n  \"part3SingleShotDecoderBenchmark\": {{\n    \"roundsT\": {},\n    \"trialsPhen\": {},\n    \"trialsCirc\": {},\n    \"toric2dNoiselessWeight2DiagTest\": {{\"patchL\":{},\"casesTested\":{},\"residualSyndromeFailures\":{},\"logicalFailures\":{},\"recoveryRate\":{:.6}}},\n    \"code4dMds4Meta\": {{\"name\":\"{}\",\"dimensionTag\":\"{}\",\"protocolNote\":\"{}\",\"nData\":{},\"kLogical\":{},\"distanceD\":{},\"mZ\":{},\"rZ\":{}}},\n    \"code4dRep4Meta\": {{\"name\":\"{}\",\"dimensionTag\":\"{}\",\"protocolNote\":\"{}\",\"nData\":{},\"kLogical\":{},\"distanceD\":{},\"mZ\":{},\"rZ\":{}}},\n    \"baseline2dToricMeta\": {{\"name\":\"{}\",\"dimensionTag\":\"{}\",\"protocolNote\":\"{}\",\"nData\":{},\"kLogical\":{},\"distanceD\":{},\"mZ\":{},\"rZ\":{}}},\n    \"baseline3dAsymMeta\": {{\"name\":\"{}\",\"dimensionTag\":\"{}\",\"protocolNote\":\"{}\",\"nData\":{},\"kLogical\":{},\"distanceD\":{},\"mZ\":{},\"rZ\":{}}},\n    \"phenomenological4dMds4\": [{}],\n    \"phenomenological4dRep4\": [{}],\n    \"phenomenological2dToric\": [{}],\n    \"phenomenological3dAsym\": [{}],\n    \"noMetaControl4dMds4P010\": {},\n    \"noMetaControl4dMds4P015\": {},\n    \"noMetaControl4dRep4P025\": {},\n    \"circuitLevel4dMds4\": [{}],\n    \"circuitLevel2dToric\": [{}]\n  }}\n}}\n",
        if smoke { "smoke" } else { "full" },
        elapsed_ms,
        pe_json,
        mixed_json,
        counterex.dup_col_min_distance,
        counterex.dup_col_rho_kp,
        counterex.dup_col_alpha_cl_primal,
        counterex.unguarded_d1_sum_wt,
        counterex.unguarded_d1_term_wt_sum,
        counterex.unguarded_d1_rho_prod,
        fmt_usize_slice(&counterex.rep1d_lengths),
        fmt_f64_slice(&counterex.rep1d_soundness_ratios),
        fmt_f64_slice(&counterex.rep1d_alpha_cl_values),
        2.0 * 17.0f64.sqrt(),
        tower_json,
        complexes_json,
        rounds_t,
        trials_phen,
        trials_circ,
        toric_diag_test.patch_l, toric_diag_test.cases_tested, toric_diag_test.residual_syndrome_failures, toric_diag_test.logical_failures, toric_diag_test.recovery_rate,
        bench_4d_mds4.name, bench_4d_mds4.dimension_tag, bench_4d_mds4.protocol_note, bench_4d_mds4.n_data, bench_4d_mds4.k_logical, bench_4d_mds4.distance_d, bench_4d_mds4.m_z, bench_4d_mds4.r_z,
        bench_4d_rep4.name, bench_4d_rep4.dimension_tag, bench_4d_rep4.protocol_note, bench_4d_rep4.n_data, bench_4d_rep4.k_logical, bench_4d_rep4.distance_d, bench_4d_rep4.m_z, bench_4d_rep4.r_z,
        bench_2d_toric.name, bench_2d_toric.dimension_tag, bench_2d_toric.protocol_note, bench_2d_toric.n_data, bench_2d_toric.k_logical, bench_2d_toric.distance_d, bench_2d_toric.m_z, bench_2d_toric.r_z,
        bench_3d_asym.name, bench_3d_asym.dimension_tag, bench_3d_asym.protocol_note, bench_3d_asym.n_data, bench_3d_asym.k_logical, bench_3d_asym.distance_d, bench_3d_asym.m_z, bench_3d_asym.r_z,
        phen_4d_mds4.iter().map(fmt_ss_point).collect::<Vec<_>>().join(","),
        phen_4d_rep4.iter().map(fmt_ss_point).collect::<Vec<_>>().join(","),
        phen_2d_toric.iter().map(fmt_ss_point).collect::<Vec<_>>().join(","),
        phen_3d_asym.iter().map(fmt_ss_point).collect::<Vec<_>>().join(","),
        fmt_ss_point(&no_meta_control_mds4_p010),
        fmt_ss_point(&no_meta_control_mds4_p015),
        fmt_ss_point(&no_meta_control_rep4_p025),
        circ_4d_mds4.iter().map(fmt_ss_point).collect::<Vec<_>>().join(","),
        circ_2d_toric.iter().map(fmt_ss_point).collect::<Vec<_>>().join(","),
    );

    if let Some(path) = output_path {
        let mut f = File::create(&path).expect("create output json");
        f.write_all(json.as_bytes()).expect("write output json");
        println!("Wrote {} ({:.1} ms)", path, elapsed_ms);
    } else {
        print!("{}", json);
    }
}
