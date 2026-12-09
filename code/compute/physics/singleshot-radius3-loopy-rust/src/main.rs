#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::{BTreeMap, BTreeSet, HashMap, VecDeque};
use std::env;
use std::fs::File;
use std::io::Write;
use std::time::Instant;

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64 PRNG (BIT-FOR-BIT PARITY WITH TYPESCRIPT ENGINE)
// =================================================================================================

const BASE_SEED: u64 = 0x5649_4245_3232_3030; // "VIBE2200"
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
// 2. PART 1: ASYMPTOTIC SINGLE-SHOT SOUNDNESS ON X^{17, q} & LIVE 3-RUNG 4D HOMOLOGICAL PRODUCT
// =================================================================================================

fn gf27_add(a: u8, b: u8) -> u8 {
    let a0 = a % 3;
    let a1 = (a / 3) % 3;
    let a2 = (a / 9) % 3;
    let b0 = b % 3;
    let b1 = (b / 3) % 3;
    let b2 = (b / 9) % 3;
    ((a0 + b0) % 3) + 3 * ((a1 + b1) % 3) + 9 * ((a2 + b2) % 3)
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

fn gf27_trit_wt(a: u8) -> usize {
    usize::from(a % 3 != 0) + usize::from((a / 3) % 3 != 0) + usize::from((a / 9) % 3 != 0)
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

struct AnalyticalRung {
    prime_q: u64,
    is_qr_17_mod_q: bool,
    n_vertices: u64,
    m_base_trits: u64,
    r_base_trits: u64,
    k_base_trits: u64,
    d_cl_lower: u64,
    n_4d_trits: u128,
    k_4d_trits: u128,
    rate_4d: f64,
    d_4d_lower: u128,
    c_ss_box_slice: f64,
    c_res_box_slice: f64,
}

struct AnalyticalSoundnessTower {
    soundness_scope: &'static str,
    ramanujan_cap: f64,
    alpha_cl_primal: f64,
    radius_c0_primal: f64,
    alpha_cl_dual: f64,
    rho_perp_dual: f64,
    c_ss_box_slice: f64,
    c_res_box_slice: f64,
    asymptotic_rate_4d: f64,
    rungs: Vec<AnalyticalRung>,
}

fn is_qr_mod(a: u64, q: u64) -> bool {
    let mut r = 1u64;
    let mut base = a % q;
    let mut exp = (q - 1) / 2;
    while exp > 0 {
        if (exp & 1) == 1 {
            r = (r * base) % q;
        }
        base = (base * base) % q;
        exp >>= 1;
    }
    r == 1
}

fn build_analytical_soundness_tower() -> AnalyticalSoundnessTower {
    let ramanujan_cap = 2.0 * 17.0f64.sqrt();
    let alpha_cl_primal = (9.0 - ramanujan_cap) / (12.0 * (9.0 + ramanujan_cap));
    let radius_c0_primal = (9.0 - ramanujan_cap) / (6.0 * 18.0 * 18.0);
    let alpha_cl_dual = (11.0 - ramanujan_cap) / 48.0;
    let rho_perp_dual = (11.0 - ramanujan_cap) / 36.0;
    // Box-supported B_2-slice / conditional Campbell-Quintavalle single-shot constants
    let c_ss_box_slice = 1.0 / (2.0 * alpha_cl_primal);
    let c_res_box_slice = 2.0 * c_ss_box_slice;
    let asymptotic_rate_4d = 81.0 / 2542833.0;
    let delta_cl = (9.0 - ramanujan_cap) / (6.0 * (18.0 - ramanujan_cap));

    let primes = [5u64, 7, 13, 29, 37, 53, 101];
    let mut rungs = Vec::with_capacity(primes.len());
    for &q in &primes {
        let qr = is_qr_mod(17, q);
        let n_v = if qr {
            (q * q * q - q) / 2
        } else {
            q * q * q - q
        };
        let m_b = 27 * n_v;
        let r_b = 24 * n_v;
        let k_b = 3 * n_v;
        let d_cl = ((m_b as f64) * delta_cl).ceil() as u64;
        let mb128 = m_b as u128;
        let rb128 = r_b as u128;
        let kb128 = k_b as u128;
        let n_4d = mb128.pow(4) + 4 * mb128.pow(2) * rb128.pow(2) + rb128.pow(4);
        let k_4d = kb128.pow(4);
        let rate_4d = (k_4d as f64) / (n_4d as f64);
        let d_4d = (d_cl as u128) * (d_cl as u128);
        rungs.push(AnalyticalRung {
            prime_q: q,
            is_qr_17_mod_q: qr,
            n_vertices: n_v,
            m_base_trits: m_b,
            r_base_trits: r_b,
            k_base_trits: k_b,
            d_cl_lower: d_cl,
            n_4d_trits: n_4d,
            k_4d_trits: k_4d,
            rate_4d,
            d_4d_lower: d_4d,
            c_ss_box_slice,
            c_res_box_slice,
        });
    }
    AnalyticalSoundnessTower {
        soundness_scope: "box_supported_b2_slice_conditional_cq",
        ramanujan_cap,
        alpha_cl_primal,
        radius_c0_primal,
        alpha_cl_dual,
        rho_perp_dual,
        c_ss_box_slice,
        c_res_box_slice,
        asymptotic_rate_4d,
        rungs,
    }
}

struct LiveCoboundaryRung {
    name: String,
    prime_q: i64,
    n_vertices: usize,
    m_trits: usize,
    samples: usize,
    min_primal_ratio: f64,
    mean_primal_ratio: f64,
    min_dual_ratio: f64,
    mean_dual_ratio: f64,
    beats_analytic_floors: bool,
}

fn run_live_lps_coboundary_expansion(
    smoke: bool,
    alpha_cl: f64,
    alpha_dual: f64,
) -> Vec<LiveCoboundaryRung> {
    let hloc = build_rs_18_10_9_hloc();
    let samples = if smoke { 24 } else { 48 };
    let specs: [(&str, i64, u64); 3] = [
        ("lps_17_5", 5, 1101),
        ("lps_17_7", 7, 1102),
        ("lps_17_13", 13, 1103),
    ];
    let mut out = Vec::with_capacity(3);
    for &(name, q, stream) in &specs {
        let adj = build_lps17_graph(q);
        let n_v = adj.len();
        // Enumerate undirected edges with incident (u, slot_u, v, slot_v)
        let mut edge_map: BTreeMap<(usize, usize), usize> = BTreeMap::new();
        let mut edges: Vec<(usize, usize, usize, usize)> = Vec::new();
        for u in 0..n_v {
            for slot_u in 0..18 {
                let v = adj[u][slot_u];
                if u < v {
                    let slot_v = adj[v].iter().position(|&x| x == u).expect("symmetric edge");
                    let eid = edges.len();
                    edge_map.insert((u, v), eid);
                    edges.push((u, slot_u, v, slot_v));
                }
            }
        }
        let n_edges = edges.len();
        let m_trits = n_edges * 3;
        let mut rng = DetRng::from_stream(BASE_SEED, stream);

        let mut min_p = f64::INFINITY;
        let mut sum_p = 0.0;
        let mut syn_buf = vec![[0u8; 8]; n_v];
        let mut touched_v = Vec::new();
        for s_idx in 0..samples {
            let wt_e = 1 + (s_idx % 12);
            let mut chosen: Vec<(usize, u8)> = Vec::with_capacity(wt_e);
            let mut used = BTreeSet::new();
            let mut e_trit_wt = 0usize;
            while chosen.len() < wt_e {
                let eid = rng.next_usize(n_edges);
                if used.insert(eid) {
                    let val = (rng.next_usize(26) + 1) as u8;
                    e_trit_wt += gf27_trit_wt(val);
                    chosen.push((eid, val));
                }
            }
            touched_v.clear();
            for &(eid, val) in &chosen {
                let (u, su, v, sv) = edges[eid];
                if syn_buf[u] == [0u8; 8] {
                    touched_v.push(u);
                }
                if syn_buf[v] == [0u8; 8] {
                    touched_v.push(v);
                }
                for r in 0..8 {
                    syn_buf[u][r] = gf27_add(syn_buf[u][r], gf27_mul(hloc[r][su], val));
                    syn_buf[v][r] = gf27_add(syn_buf[v][r], gf27_mul(hloc[r][sv], val));
                }
            }
            let mut syn_trit_wt = 0usize;
            for &u in &touched_v {
                for r in 0..8 {
                    syn_trit_wt += gf27_trit_wt(syn_buf[u][r]);
                }
                syn_buf[u] = [0u8; 8];
            }
            let ratio = (syn_trit_wt as f64) / (e_trit_wt as f64);
            if ratio < min_p {
                min_p = ratio;
            }
            sum_p += ratio;
        }

        let mut min_d = f64::INFINITY;
        let mut sum_d = 0.0;
        let mut edge_acc = vec![0u8; n_edges];
        let mut touched_e = Vec::new();
        for s_idx in 0..samples {
            let wt_v = 1 + (s_idx % 6);
            let mut used_v = BTreeSet::new();
            let mut y_trit_wt = 0usize;
            touched_e.clear();
            while used_v.len() < wt_v {
                let u = rng.next_usize(n_v);
                if !used_v.insert(u) {
                    continue;
                }
                let mut y_u = [0u8; 8];
                let mut nz_cnt = 0usize;
                for r in 0..8 {
                    if rng.next_usize(3) == 0 || (r == 7 && nz_cnt == 0) {
                        let val = (rng.next_usize(26) + 1) as u8;
                        y_u[r] = val;
                        y_trit_wt += gf27_trit_wt(val);
                        nz_cnt += 1;
                    }
                }
                for slot in 0..18 {
                    let mut contrib = 0u8;
                    for r in 0..8 {
                        if y_u[r] != 0 {
                            contrib = gf27_add(contrib, gf27_mul(hloc[r][slot], y_u[r]));
                        }
                    }
                    if contrib != 0 {
                        let v = adj[u][slot];
                        let key = if u < v { (u, v) } else { (v, u) };
                        let eid = edge_map[&key];
                        if edge_acc[eid] == 0 {
                            touched_e.push(eid);
                        }
                        edge_acc[eid] = gf27_add(edge_acc[eid], contrib);
                    }
                }
            }
            let mut hty_trit_wt = 0usize;
            for &eid in &touched_e {
                hty_trit_wt += gf27_trit_wt(edge_acc[eid]);
                edge_acc[eid] = 0;
            }
            let ratio = (hty_trit_wt as f64) / (y_trit_wt as f64);
            if ratio < min_d {
                min_d = ratio;
            }
            sum_d += ratio;
        }

        let mean_p = sum_p / (samples as f64);
        let mean_d = sum_d / (samples as f64);
        out.push(LiveCoboundaryRung {
            name: name.to_string(),
            prime_q: q,
            n_vertices: n_v,
            m_trits,
            samples,
            min_primal_ratio: min_p,
            mean_primal_ratio: mean_p,
            min_dual_ratio: min_d,
            mean_dual_ratio: mean_d,
            beats_analytic_floors: min_p > alpha_cl && min_d > alpha_dual,
        });
    }
    out
}

// Live 3-rung sustained T=3 single-shot decoding on exact 4D homological product A x A x A* x A*
type SparseRow = Vec<(usize, u8)>;

struct Code4DExact {
    name: String,
    length_l: usize,
    n_data: usize,
    k_logical: usize,
    m_z: usize,
    r_z: usize,
    d_sq: usize,
    hz_rows: Vec<SparseRow>,
    hz_cols: Vec<SparseRow>,
    mz_rows: Vec<SparseRow>,
    mz_cols: Vec<SparseRow>,
    lx_rows: Vec<SparseRow>,
    meta_z_orth_violations: usize,
}

fn build_exact_4d_rep_product(name: &str, l: usize) -> Code4DExact {
    let m = l;
    let r = l - 1;
    let mut h_cols: Vec<SparseRow> = vec![Vec::new(); m];
    for i in 0..r {
        h_cols[i].push((i, 1));
        h_cols[i + 1].push((i, 2));
    }
    let b2 = m * m;
    let b1 = 2 * m * r;
    let b0 = r * r;
    let mut d2b_rows: Vec<SparseRow> = vec![Vec::new(); b1];
    let mut d2b_cols: Vec<SparseRow> = vec![Vec::new(); b2];
    let push = |rs: &mut [SparseRow], cs: &mut [SparseRow], ri: usize, ci: usize, v: u8| {
        let vv = v % 3;
        if vv != 0 {
            rs[ri].push((ci, vv));
            cs[ci].push((ri, vv));
        }
    };
    for a in 0..m {
        for b in 0..m {
            let col = a * m + b;
            for &(i, c) in &h_cols[b] {
                push(&mut d2b_rows, &mut d2b_cols, a * r + i, col, c);
            }
            for &(j, c) in &h_cols[a] {
                push(&mut d2b_rows, &mut d2b_cols, m * r + j * m + b, col, c);
            }
        }
    }
    let mut d1b_rows: Vec<SparseRow> = vec![Vec::new(); b0];
    let mut d1b_cols: Vec<SparseRow> = vec![Vec::new(); b1];
    for a in 0..m {
        for i in 0..r {
            let col = a * r + i;
            for &(j, c) in &h_cols[a] {
                push(&mut d1b_rows, &mut d1b_cols, j * r + i, col, c);
            }
        }
    }
    for j in 0..r {
        for b in 0..m {
            let col = m * r + j * m + b;
            for &(i, c) in &h_cols[b] {
                push(&mut d1b_rows, &mut d1b_cols, j * r + i, col, (3 - c) % 3);
            }
        }
    }
    let off20 = 0usize;
    let off11 = b2 * b2;
    let off02 = off11 + b1 * b1;
    let n_data = off02 + b0 * b0;
    let off10 = 0usize;
    let off01 = b1 * b2;
    let m_z = off01 + b0 * b1;
    let r_z = b0 * b2;
    let mut hz_rows: Vec<SparseRow> = vec![Vec::new(); m_z];
    let mut hz_cols: Vec<SparseRow> = vec![Vec::new(); n_data];
    let mut mz_rows: Vec<SparseRow> = vec![Vec::new(); r_z];
    let mut mz_cols: Vec<SparseRow> = vec![Vec::new(); m_z];

    for x in 0..b2 {
        for &(x1, c) in &d2b_cols[x] {
            for y in 0..b2 {
                push(&mut hz_rows, &mut hz_cols, off10 + x1 * b2 + y, off20 + x * b2 + y, c);
            }
        }
    }
    for x in 0..b1 {
        for &(x0, c) in &d1b_cols[x] {
            for y in 0..b1 {
                push(&mut hz_rows, &mut hz_cols, off01 + x0 * b1 + y, off11 + x * b1 + y, c);
            }
        }
    }
    for y in 0..b1 {
        for &(y0, c) in &d2b_rows[y] {
            for x in 0..b1 {
                push(
                    &mut hz_rows,
                    &mut hz_cols,
                    off10 + x * b2 + y0,
                    off11 + x * b1 + y,
                    (3 - c) % 3,
                );
            }
        }
    }
    for y in 0..b0 {
        for &(y1, c) in &d1b_rows[y] {
            for x in 0..b0 {
                push(&mut hz_rows, &mut hz_cols, off01 + x * b1 + y1, off02 + x * b0 + y, c);
            }
        }
    }
    for x in 0..b1 {
        for &(x0, c) in &d1b_cols[x] {
            for y in 0..b2 {
                push(&mut mz_rows, &mut mz_cols, x0 * b2 + y, off10 + x * b2 + y, c);
            }
        }
    }
    for y in 0..b1 {
        for &(y0, c) in &d2b_rows[y] {
            for x in 0..b0 {
                push(&mut mz_rows, &mut mz_cols, x * b2 + y0, off01 + x * b1 + y, c);
            }
        }
    }

    // Verify M_Z * H_Z == 0
    let mut viol = 0usize;
    for q in 0..n_data {
        let mut acc: BTreeMap<usize, u8> = BTreeMap::new();
        for &(z, c1) in &hz_cols[q] {
            for &(a, c2) in &mz_cols[z] {
                let e = acc.entry(a).or_insert(0);
                *e = (*e + c1 * c2) % 3;
            }
        }
        for (_, v) in acc {
            if v != 0 {
                viol += 1;
            }
        }
    }

    // Logical X operator: p_0 = [1,0,...,0] (dual to g_0 = [1,1,...,1])
    // L_X = (p_0 x p_0) x (g_0 x g_0) on B_2 x B*_0 (weight m^2 = L^2 = d_sq)
    let mut lx = Vec::with_capacity(b2);
    for y in 0..b2 {
        lx.push((off20 + y, 1u8));
    }

    Code4DExact {
        name: name.to_string(),
        length_l: l,
        n_data,
        k_logical: 1,
        m_z,
        r_z,
        d_sq: l * l,
        hz_rows,
        hz_cols,
        mz_rows,
        mz_cols,
        lx_rows: vec![lx],
        meta_z_orth_violations: viol,
    }
}

fn solve_gf3_min_wt(
    rows: usize,
    cols: usize,
    mut mat: Vec<Vec<u8>>,
    mut rhs: Vec<u8>,
    prior_cur: Option<&[u8]>,
) -> Option<Vec<u8>> {
    let mut piv_cols = Vec::new();
    let mut row = 0usize;
    for col in 0..cols {
        if row >= rows {
            break;
        }
        let mut pr = None;
        for i in row..rows {
            if mat[i][col] != 0 {
                pr = Some(i);
                break;
            }
        }
        let Some(p) = pr else { continue };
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
            if f == 0 {
                continue;
            }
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
    let mut free_cols = Vec::new();
    for c in 0..cols {
        if !is_piv[c] {
            free_cols.push(c);
        }
    }
    let mut best = vec![0u8; cols];
    for (pi, &pc) in piv_cols.iter().enumerate() {
        best[pc] = rhs[pi];
    }
    if !free_cols.is_empty() && free_cols.len() <= 24 {
        let mut best_wt = best.iter().filter(|&&x| x != 0).count();
        let mut best_s_wt = if let Some(pc) = prior_cur {
            (0..cols).filter(|&j| (pc[j] + 3 - best[j]) % 3 != 0).count()
        } else {
            0
        };
        let mut null_vecs = Vec::with_capacity(free_cols.len());
        for &fc in &free_cols {
            let mut v = vec![0u8; cols];
            v[fc] = 1;
            for (pi, &pc) in piv_cols.iter().enumerate() {
                v[pc] = (3 - mat[pi][fc]) % 3;
            }
            null_vecs.push(v);
        }
        for _ in 0..2 {
            let mut improved = false;
            for nv in &null_vecs {
                for mult in 1u8..=2 {
                    let mut wt = 0usize;
                    let mut s_wt = 0usize;
                    for j in 0..cols {
                        let cj = (best[j] + mult * nv[j]) % 3;
                        if cj != 0 {
                            wt += 1;
                        }
                        if let Some(pc) = prior_cur {
                            if (pc[j] + 3 - cj) % 3 != 0 {
                                s_wt += 1;
                            }
                        }
                    }
                    if wt < best_wt || (wt == best_wt && s_wt < best_s_wt) {
                        for j in 0..cols {
                            best[j] = (best[j] + mult * nv[j]) % 3;
                        }
                        best_wt = wt;
                        best_s_wt = s_wt;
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

fn decode_smart(
    n_rows: usize,
    n_cols: usize,
    a_rows: &[SparseRow],
    a_cols: &[SparseRow],
    syn_in: &[u8],
    x_out: &mut [u8],
    min_gain: i32,
    max_steps: usize,
    max_cluster_cols: usize,
    allow_global_fallback: bool,
    prior_syn: Option<&[u8]>,
) -> usize {
    x_out.fill(0);
    let mut syn = syn_in.to_vec();
    let mut syn_wt = 0usize;
    let mut active = Vec::new();
    for r in 0..n_rows {
        if syn[r] != 0 {
            syn_wt += 1;
            active.push(r);
        }
    }
    let mut seen = vec![0u32; n_cols];
    let mut stamp = 0u32;
    let mut cand = Vec::new();
    for _ in 0..max_steps {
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
        let mut best_g = 0i32;
        let mut best_n = 0i32;
        let mut best_den = 1i32;
        let mut best_s_red = i32::MIN;
        for &c in &cand {
            let deg = a_cols[c].len() as i32;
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
                if gain < min_gain {
                    continue;
                }
                let s_red = if let Some(ps) = prior_syn {
                    let cur_s = (ps[c] + 3 - x_out[c]) % 3;
                    let nxt_s = (cur_s + 3 - delta) % 3;
                    if cur_s != 0 && nxt_s == 0 {
                        1
                    } else if cur_s == 0 && nxt_s != 0 {
                        -1
                    } else {
                        0
                    }
                } else {
                    0
                };
                if prior_syn.is_some() && gain == 1 && s_red < 0 {
                    continue;
                }
                let better = best_c == usize::MAX
                    || gain * best_den > best_n * deg
                    || (gain * best_den == best_n * deg
                        && (gain > best_g || (gain == best_g && s_red > best_s_red)));
                if better {
                    best_c = c;
                    best_d = delta;
                    best_g = gain;
                    best_n = gain;
                    best_den = deg;
                    best_s_red = s_red;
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
    if syn_wt == 0 || syn_wt > 320 {
        return syn_wt;
    }
    let max_cluster_rows = max_cluster_cols + 120;
    for mode in 1usize..=2 {
        if syn_wt == 0 {
            break;
        }
        let mut col_touches_active = vec![false; n_cols];
        if mode == 2 {
            for r in 0..n_rows {
                if syn[r] != 0 {
                    for &(c, _) in &a_rows[r] {
                        col_touches_active[c] = true;
                    }
                }
            }
        }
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
                        } else if mode == 2 && syn[r2] == 0 {
                            for &(c2, _) in &a_rows[r2] {
                                if !col_touches_active[c2] {
                                    continue;
                                }
                                if !c_set.contains_key(&c2) {
                                    c_set.insert(c2, c_list.len());
                                    c_list.push(c2);
                                }
                                for &(r3, _) in &a_cols[c2] {
                                    if !r_set.contains_key(&r3) {
                                        r_set.insert(r3, r_list.len());
                                        r_list.push(r3);
                                    }
                                    if syn[r3] != 0 && !vis[r3] {
                                        vis[r3] = true;
                                        comp.push(r3);
                                    }
                                }
                            }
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
            // Prioritize columns carrying nonzero (prior_syn - x_out) support as RREF pivots
            let prior_cur_vec: Option<Vec<u8>> = if let Some(ps) = prior_syn {
                let mut reord = Vec::with_capacity(c_list.len());
                for &c in &c_list {
                    if (ps[c] + 3 - x_out[c]) % 3 != 0 {
                        reord.push(c);
                    }
                }
                for &c in &c_list {
                    if (ps[c] + 3 - x_out[c]) % 3 == 0 {
                        reord.push(c);
                    }
                }
                c_list = reord;
                c_set.clear();
                for (ci, &c) in c_list.iter().enumerate() {
                    c_set.insert(c, ci);
                }
                Some(c_list.iter().map(|&c| (ps[c] + 3 - x_out[c]) % 3).collect())
            } else {
                None
            };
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
            if let Some(sol) = solve_gf3_min_wt(
                r_list.len(),
                c_list.len(),
                mat,
                rhs,
                prior_cur_vec.as_deref(),
            ) {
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
    }
    // Exact global GF(3) fallback for compact meta-check matrices prioritizing prior_syn support columns first
    if allow_global_fallback && syn_wt > 0 && n_rows <= 160 && n_cols <= 640 {
        let mut col_order = Vec::with_capacity(n_cols);
        let mut col_pos = vec![0usize; n_cols];
        if let Some(ps) = prior_syn {
            for c in 0..n_cols {
                if (ps[c] + 3 - x_out[c]) % 3 != 0 {
                    col_pos[c] = col_order.len();
                    col_order.push(c);
                }
            }
            for c in 0..n_cols {
                if (ps[c] + 3 - x_out[c]) % 3 == 0 {
                    col_pos[c] = col_order.len();
                    col_order.push(c);
                }
            }
        } else {
            for c in 0..n_cols {
                col_pos[c] = c;
                col_order.push(c);
            }
        }
        let prior_cur_vec: Option<Vec<u8>> = prior_syn.map(|ps| {
            col_order.iter().map(|&c| (ps[c] + 3 - x_out[c]) % 3).collect()
        });
        let mut mat = vec![vec![0u8; n_cols]; n_rows];
        let mut rhs = vec![0u8; n_rows];
        for r in 0..n_rows {
            rhs[r] = syn[r];
            for &(c, coeff) in &a_rows[r] {
                let ci = col_pos[c];
                mat[r][ci] = (mat[r][ci] + coeff) % 3;
            }
        }
        if let Some(sol) = solve_gf3_min_wt(n_rows, n_cols, mat, rhs, prior_cur_vec.as_deref()) {
            for (ci, &val) in sol.iter().enumerate() {
                if val == 0 {
                    continue;
                }
                let c = col_order[ci];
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
    // Post-cluster greedy cleanup pass
    if syn_wt > 0 {
        let mut active2 = Vec::new();
        for r in 0..n_rows {
            if syn[r] != 0 {
                active2.push(r);
            }
        }
        for _ in 0..64 {
            if syn_wt == 0 {
                break;
            }
            stamp += 1;
            cand.clear();
            for &r in &active2 {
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
            let mut best_g = 0i32;
            let mut best_s_red = i32::MIN;
            for &c in &cand {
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
                    let s_red = if let Some(ps) = prior_syn {
                        let cur_s = (ps[c] + 3 - x_out[c]) % 3;
                        let nxt_s = (cur_s + 3 - delta) % 3;
                        if cur_s != 0 && nxt_s == 0 {
                            1
                        } else if cur_s == 0 && nxt_s != 0 {
                            -1
                        } else {
                            0
                        }
                    } else {
                        0
                    };
                    if gain > best_g || (gain > 0 && gain == best_g && s_red > best_s_red) {
                        best_c = c;
                        best_d = delta;
                        best_g = gain;
                        best_s_red = s_red;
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
                    active2.push(r);
                }
            }
        }
    }
    syn_wt
}

struct SingleShotPoint {
    p_noise: f64,
    trials: usize,
    failures: usize,
    rem_fails: usize,
    log_fails: usize,
    fail_rate: f64,
    wilson_lo: f64,
    wilson_hi: f64,
    mean_res_over_m: f64,
    max_res_over_m: f64,
    mean_raw_meas_rate: f64,
    mean_res_meas_rate: f64,
    meta_syn_violation_rate: f64,
}

struct SingleShotRung {
    name: String,
    length_l: usize,
    n_data: usize,
    k_logical: usize,
    m_z: usize,
    r_z: usize,
    d_sq: usize,
    meta_z_orth_violations: usize,
    points: Vec<SingleShotPoint>,
}

struct SingleShot4DReport {
    benchmark_family: &'static str,
    rounds_t: usize,
    trials_per_point: usize,
    p_grid: Vec<f64>,
    rungs: Vec<SingleShotRung>,
    no_meta_control_l3_p020: SingleShotPoint,
    sub_threshold_crossing_p020: bool,
    super_threshold_crossing_p075: bool,
    max_empirical_res_over_m_sub_th: f64,
}

fn greedy_peel_syndrome(
    n_rows: usize,
    n_cols: usize,
    a_rows: &[SparseRow],
    a_cols: &[SparseRow],
    syn_in: &[u8],
    min_gain: i32,
    max_steps: usize,
) -> Vec<u8> {
    let mut syn = syn_in.to_vec();
    let mut syn_wt = 0usize;
    let mut active = Vec::new();
    for r in 0..n_rows {
        if syn[r] != 0 {
            syn_wt += 1;
            active.push(r);
        }
    }
    let mut seen = vec![0u32; n_cols];
    let mut stamp = 0u32;
    let mut cand = Vec::new();
    for _ in 0..max_steps {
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
        let mut best_g = 0i32;
        let mut best_n = 0i32;
        let mut best_den = 1i32;
        for &c in &cand {
            let deg = a_cols[c].len() as i32;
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
                if gain >= min_gain
                    && (best_c == usize::MAX
                        || gain * best_den > best_n * deg
                        || (gain * best_den == best_n * deg && gain > best_g))
                {
                    best_c = c;
                    best_d = delta;
                    best_g = gain;
                    best_n = gain;
                    best_den = deg;
                }
            }
        }
        if best_c == usize::MAX {
            break;
        }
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
    syn
}

fn eval_single_shot_point(
    code: &Code4DExact,
    p_noise: f64,
    trials: usize,
    rounds_t: usize,
    stream: u64,
    disable_meta: bool,
) -> SingleShotPoint {
    let mut rng = DetRng::from_stream(BASE_SEED, stream);
    let mut fails = 0usize;
    let mut rem_f = 0usize;
    let mut log_f = 0usize;
    let mut ratio_sum = 0.0;
    let mut ratio_cnt = 0usize;
    let mut max_ratio = 0.0;
    let mut raw_meas_sum = 0.0;
    let mut res_meas_sum = 0.0;
    let mut meta_viol_rounds = 0usize;

    let mut e_data = vec![0u8; code.n_data];
    let mut s_true = vec![0u8; code.m_z];
    let mut m_err = vec![0u8; code.m_z];
    let mut s_noisy = vec![0u8; code.m_z];
    let mut mu = vec![0u8; code.r_z];
    let mut m_hat = vec![0u8; code.m_z];
    let mut s_rep = vec![0u8; code.m_z];
    let mut e_hat = vec![0u8; code.n_data];
    let mut s_ideal = vec![0u8; code.m_z];
    let mut e_ideal = vec![0u8; code.n_data];

    for _ in 0..trials {
        e_data.fill(0);
        for _ in 0..rounds_t {
            for q in 0..code.n_data {
                if rng.next_unit() < p_noise {
                    e_data[q] = (e_data[q] + rng.next_trit_nz()) % 3;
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
            let mut m_wt = 0usize;
            for z in 0..code.m_z {
                if rng.next_unit() < p_noise {
                    m_err[z] = rng.next_trit_nz();
                    m_wt += 1;
                }
                s_noisy[z] = (s_true[z] + m_err[z]) % 3;
            }
            raw_meas_sum += (m_wt as f64) / (code.m_z as f64);
            for a in 0..code.r_z {
                let mut acc = 0u8;
                for &(z, c) in &code.mz_rows[a] {
                    if s_noisy[z] != 0 {
                        acc = (acc + c * s_noisy[z]) % 3;
                    }
                }
                mu[a] = acc;
            }
            let mut s_prior = s_noisy.clone();
            let mu_rem = if disable_meta {
                m_hat.fill(0);
                mu.iter().filter(|&&v| v != 0).count()
            } else {
                // Peel indisputable H_Z data syndromes first: M_Z (s_noisy - H_Z e_peel) = M_Z s_noisy = mu identically
                s_prior = greedy_peel_syndrome(
                    code.m_z,
                    code.n_data,
                    &code.hz_rows,
                    &code.hz_cols,
                    &s_noisy,
                    1,
                    180,
                );
                decode_smart(
                    code.r_z,
                    code.m_z,
                    &code.mz_rows,
                    &code.mz_cols,
                    &mu,
                    &mut m_hat,
                    1,
                    180,
                    640,
                    true,
                    Some(&s_prior),
                )
            };
            if mu_rem != 0 {
                meta_viol_rounds += 1;
            } else if !disable_meta {
                // Lexicographic (|m_hat|, |s_prior - m_hat|) reduction within ker(M_Z) via H_Z columns (M_Z H_Z = 0)
                for _ in 0..16 {
                    let mut improved = false;
                    for q in 0..code.n_data {
                        for delta in 1u8..=2 {
                            let mut gain_m = 0i32;
                            let mut gain_s = 0i32;
                            for &(z, c) in &code.hz_cols[q] {
                                let ov = m_hat[z];
                                let nv = (ov + (c * delta) % 3) % 3;
                                if ov != 0 && nv == 0 {
                                    gain_m += 1;
                                } else if ov == 0 && nv != 0 {
                                    gain_m -= 1;
                                }
                                let os = (s_prior[z] + 3 - ov) % 3;
                                let ns = (s_prior[z] + 3 - nv) % 3;
                                if os != 0 && ns == 0 {
                                    gain_s += 1;
                                } else if os == 0 && ns != 0 {
                                    gain_s -= 1;
                                }
                            }
                            if gain_m > 0 || (gain_m == 0 && gain_s > 0) {
                                for &(z, c) in &code.hz_cols[q] {
                                    m_hat[z] = (m_hat[z] + (c * delta) % 3) % 3;
                                }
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
            let mut res_meas_cnt = 0usize;
            for z in 0..code.m_z {
                s_rep[z] = (s_noisy[z] + 3 - m_hat[z]) % 3;
                if m_err[z] != m_hat[z] {
                    res_meas_cnt += 1;
                }
            }
            res_meas_sum += (res_meas_cnt as f64) / (code.m_z as f64);
            let _ = decode_smart(
                code.m_z,
                code.n_data,
                &code.hz_rows,
                &code.hz_cols,
                &s_rep,
                &mut e_hat,
                1,
                180,
                260,
                false,
                None,
            );
            let mut e_res_wt = 0usize;
            for q in 0..code.n_data {
                e_data[q] = (e_data[q] + 3 - e_hat[q]) % 3;
                if e_data[q] != 0 {
                    e_res_wt += 1;
                }
            }
            if m_wt > 0 {
                let rat = (e_res_wt as f64) / (m_wt as f64);
                ratio_sum += rat;
                ratio_cnt += 1;
                if rat > max_ratio {
                    max_ratio = rat;
                }
            }
        }
        for z in 0..code.m_z {
            let mut acc = 0u8;
            for &(q, c) in &code.hz_rows[z] {
                if e_data[q] != 0 {
                    acc = (acc + c * e_data[q]) % 3;
                }
            }
            s_ideal[z] = acc;
        }
        let rem = decode_smart(
            code.m_z,
            code.n_data,
            &code.hz_rows,
            &code.hz_cols,
            &s_ideal,
            &mut e_ideal,
            1,
            200,
            260,
            false,
            None,
        );
        if rem != 0 {
            fails += 1;
            rem_f += 1;
        } else {
            let mut any_l = false;
            for lx in &code.lx_rows {
                let mut acc = 0u8;
                for &(q, c) in lx {
                    let tot = (e_data[q] + 3 - e_ideal[q]) % 3;
                    if tot != 0 {
                        acc = (acc + c * tot) % 3;
                    }
                }
                if acc != 0 {
                    any_l = true;
                    break;
                }
            }
            if any_l {
                fails += 1;
                log_f += 1;
            }
        }
    }
    let fail_rate = (fails as f64) / (trials as f64);
    let (wilson_lo, wilson_hi) = wilson_95_ci(fails, trials);
    let mean_res_over_m = if ratio_cnt > 0 {
        ratio_sum / (ratio_cnt as f64)
    } else {
        0.0
    };
    let tot_rounds = (trials * rounds_t) as f64;
    SingleShotPoint {
        p_noise,
        trials,
        failures: fails,
        rem_fails: rem_f,
        log_fails: log_f,
        fail_rate,
        wilson_lo,
        wilson_hi,
        mean_res_over_m,
        max_res_over_m: max_ratio,
        mean_raw_meas_rate: raw_meas_sum / tot_rounds,
        mean_res_meas_rate: res_meas_sum / tot_rounds,
        meta_syn_violation_rate: (meta_viol_rounds as f64) / tot_rounds,
    }
}

fn run_single_shot_4d_tower(smoke: bool) -> SingleShot4DReport {
    let rounds_t = 3usize;
    let trials = if smoke { 64 } else { 160 };
    let p_grid = vec![0.002, 0.005, 0.010, 0.020, 0.050, 0.075];
    let codes = [
        build_exact_4d_rep_product("4d_homprod_l2", 2),
        build_exact_4d_rep_product("4d_homprod_l3", 3),
        build_exact_4d_rep_product("4d_homprod_l4", 4),
    ];
    let mut rungs = Vec::with_capacity(3);
    for code in &codes {
        let mut points = Vec::with_capacity(p_grid.len());
        for (pi, &p) in p_grid.iter().enumerate() {
            let stream = ((pi as u64) + 1) * 100 + (code.n_data as u64);
            points.push(eval_single_shot_point(code, p, trials, rounds_t, stream, false));
        }
        rungs.push(SingleShotRung {
            name: code.name.clone(),
            length_l: code.length_l,
            n_data: code.n_data,
            k_logical: code.k_logical,
            m_z: code.m_z,
            r_z: code.r_z,
            d_sq: code.d_sq,
            meta_z_orth_violations: code.meta_z_orth_violations,
            points,
        });
    }
    // Paired RNG stream matching L=3, p=0.020 (pi = 3 -> stream = 4*100 + n_data = 641)
    let paired_stream_l3_p020 = 4 * 100 + (codes[1].n_data as u64);
    let no_meta = eval_single_shot_point(&codes[1], 0.020, trials, rounds_t, paired_stream_l3_p020, true);
    let f2_010 = rungs[0].points[2].fail_rate;
    let f3_010 = rungs[1].points[2].fail_rate;
    let f4_010 = rungs[2].points[2].fail_rate;
    let r2_020 = rungs[0].points[3].mean_res_over_m;
    let r3_020 = rungs[1].points[3].mean_res_over_m;
    let r4_020 = rungs[2].points[3].mean_res_over_m;
    let f2_050 = rungs[0].points[4].fail_rate;
    let f3_050 = rungs[1].points[4].fail_rate;
    let f2_075 = rungs[0].points[5].fail_rate;
    let f3_075 = rungs[1].points[5].fail_rate;
    let f4_075 = rungs[2].points[5].fail_rate;
    let all_sub_th_meas_cut = rungs.iter().all(|r| {
        r.points[0..=3]
            .iter()
            .all(|pt| pt.mean_res_meas_rate < 0.5 * pt.mean_raw_meas_rate)
    });
    let max_sub_th = rungs
        .iter()
        .flat_map(|r| r.points[0..=3].iter().map(|pt| pt.max_res_over_m))
        .fold(0.0f64, f64::max);

    SingleShot4DReport {
        benchmark_family: "open_boundary_4d_repetition_homological_product_k1",
        rounds_t,
        trials_per_point: trials,
        p_grid,
        rungs,
        no_meta_control_l3_p020: no_meta,
        sub_threshold_crossing_p020: f3_010 == 0.0
            && f4_010 == 0.0
            && f3_010 <= f2_010
            && f4_010 <= f2_010
            && f3_050 < f2_050
            && r2_020 < 1.0
            && r3_020 < 1.0
            && r4_020 < 1.0
            && r4_020 < r3_020
            && all_sub_th_meas_cut,
        super_threshold_crossing_p075: f2_075 < f3_075 && f3_075 < f4_075,
        max_empirical_res_over_m_sub_th: max_sub_th,
    }
}

// =================================================================================================
// 3. PART 2: NON-ABELIAN RADIUS-3 {3,4,3,4} QUOTIENTS (O^+(5, F_p) LADDER, G_65536, AND B_3 MC)
// =================================================================================================

const ROOTS24: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

const COLS7_16K: [u8; 7] = [1, 2, 4, 8, 7, 11, 13];
const COLS7_64K: [u8; 7] = [1, 2, 4, 8, 16, 32, 63];
const GEN_Z_16K: [u8; 24] = [
    0, 15, 2, 9, 6, 3, 6, 13, 8, 10, 4, 1, 12, 11, 13, 5, 0, 15, 2, 9, 4, 10, 9, 8,
];

fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn is_ridge_pair(a: usize, b: usize) -> bool {
    dot4(ROOTS24[a], ROOTS24[b]) == 1
}

type Mat5 = [[i32; 5]; 5];

fn refl_mod_p(a: usize, p: i32) -> Mat5 {
    let r = ROOTS24[a];
    let n = [r[0], r[1], r[2], r[3], 1];
    let eta = [1, 1, 1, 1, -1];
    let mut m = [[0i32; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let delta = if i == j { 1 } else { 0 };
            let val = delta - 2 * n[i] * n[j] * eta[j];
            m[i][j] = val.rem_euclid(p);
        }
    }
    m
}

fn mat5_mul_mod(a: &Mat5, b: &Mat5, p: i32) -> Mat5 {
    let mut c = [[0i32; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = 0i32;
            for k in 0..5 {
                s += a[i][k] * b[k][j];
            }
            c[i][j] = s.rem_euclid(p);
        }
    }
    c
}

fn mat5_id() -> Mat5 {
    let mut m = [[0i32; 5]; 5];
    for i in 0..5 {
        m[i][i] = 1;
    }
    m
}

fn apply_refl_mat5_left(a: usize, m: &Mat5, p: i32) -> Mat5 {
    // (R_a * M)_{i, j} = M_{i, j} - 2 * n_i * <n_a, M_{:, j}>_eta mod p
    let r = ROOTS24[a];
    let mut out = *m;
    for j in 0..5 {
        let d = (r[0] * m[0][j] + r[1] * m[1][j] + r[2] * m[2][j] + r[3] * m[3][j] - m[4][j])
            .rem_euclid(p);
        let t = (2 * d) % p;
        if t != 0 {
            for k in 0..4 {
                if r[k] != 0 {
                    out[k][j] = (m[k][j] - t * r[k]).rem_euclid(p);
                }
            }
            out[4][j] = (m[4][j] - t).rem_euclid(p);
        }
    }
    out
}

fn mat5_key_u128(m: &Mat5, p: i32) -> (u128, u128) {
    let base = p as u128;
    let mut lo = 0u128;
    for i in 0..3 {
        for j in 0..5 {
            lo = lo * base + (m[i][j] as u128);
        }
    }
    let mut hi = 0u128;
    for i in 3..5 {
        for j in 0..5 {
            hi = hi * base + (m[i][j] as u128);
        }
    }
    (lo, hi)
}

struct CongruencePrimeEntry {
    prime_p: i32,
    orthogonal_involutions: usize,
    commuting_pairs: usize,
    opposite_pair_order: usize,
    opposite_pair_trace_5d_mod_p: i32,
    opposite_pair_trace_2d_mod_p: i32,
    s0: usize,
    s1: usize,
    s2: usize,
    s3: usize,
    b3_size: usize,
    b3_collisions: usize,
    radius3_exact: bool,
    b4_checked: bool,
    s4: usize,
    b4_size: usize,
    b4_collisions: usize,
    radius4_exact: bool,
}

fn verify_congruence_prime(p: i32, check_b4: bool) -> CongruencePrimeEntry {
    let gens: Vec<Mat5> = (0..24).map(|a| refl_mod_p(a, p)).collect();
    let id = mat5_id();
    let eta = [
        [1, 0, 0, 0, 0],
        [0, 1, 0, 0, 0],
        [0, 0, 1, 0, 0],
        [0, 0, 0, 1, 0],
        [0, 0, 0, 0, p - 1],
    ];
    let mut orth_inv = 0usize;
    for a in 0..24 {
        let mut tr = [[0i32; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                tr[i][j] = gens[a][j][i];
            }
        }
        let o1 = mat5_mul_mod(&tr, &eta, p);
        let o2 = mat5_mul_mod(&o1, &gens[a], p);
        let sq = mat5_mul_mod(&gens[a], &gens[a], p);
        if o2 == eta && sq == id {
            orth_inv += 1;
        }
    }
    let mut comm = 0usize;
    let mut opp_ord = 0usize;
    let mut opp_tr5 = 0i32;
    let mut opp_tr2 = 0i32;
    for a in 0..24 {
        for b in (a + 1)..24 {
            let ab = mat5_mul_mod(&gens[a], &gens[b], p);
            let ba = mat5_mul_mod(&gens[b], &gens[a], p);
            if ab == ba {
                comm += 1;
            }
            if a == 0 && dot4(ROOTS24[a], ROOTS24[b]) == -2 {
                opp_tr5 = (ab[0][0] + ab[1][1] + ab[2][2] + ab[3][3] + ab[4][4]).rem_euclid(p);
                opp_tr2 = (opp_tr5 - 3).rem_euclid(p);
                let mut cur = ab;
                for k in 1..=256 {
                    if cur == id {
                        opp_ord = k;
                        break;
                    }
                    cur = mat5_mul_mod(&cur, &ab, p);
                }
            }
        }
    }
    // BFS up to radius 3 (or 4 if check_b4)
    let max_d = if check_b4 { 4 } else { 3 };
    let mut seen: HashMap<(u128, u128), usize> = HashMap::with_capacity(if check_b4 { 180_000 } else { 12_000 });
    let mut mats: Vec<Mat5> = Vec::with_capacity(if check_b4 { 165_000 } else { 9_000 });
    let mut dists: Vec<usize> = Vec::with_capacity(if check_b4 { 165_000 } else { 9_000 });
    let k0 = mat5_key_u128(&id, p);
    seen.insert(k0, 0);
    mats.push(id);
    dists.push(0);
    let mut head = 0usize;
    let mut shells = [0usize; 5];
    shells[0] = 1;
    while head < mats.len() {
        let d = dists[head];
        if d >= max_d {
            head += 1;
            continue;
        }
        let cur = mats[head];
        head += 1;
        for a in 0..24 {
            let nxt = apply_refl_mat5_left(a, &cur, p);
            let k = mat5_key_u128(&nxt, p);
            if let std::collections::hash_map::Entry::Vacant(e) = seen.entry(k) {
                let nid = mats.len();
                e.insert(nid);
                mats.push(nxt);
                dists.push(d + 1);
                shells[d + 1] += 1;
            }
        }
    }
    let b3 = shells[0] + shells[1] + shells[2] + shells[3];
    let b4 = b3 + shells[4];
    CongruencePrimeEntry {
        prime_p: p,
        orthogonal_involutions: orth_inv,
        commuting_pairs: comm,
        opposite_pair_order: opp_ord,
        opposite_pair_trace_5d_mod_p: opp_tr5,
        opposite_pair_trace_2d_mod_p: opp_tr2,
        s0: shells[0],
        s1: shells[1],
        s2: shells[2],
        s3: shells[3],
        b3_size: b3,
        b3_collisions: 8857usize.saturating_sub(b3),
        radius3_exact: b3 == 8857 && shells[0] == 1 && shells[1] == 24 && shells[2] == 456 && shells[3] == 8376,
        b4_checked: check_b4,
        s4: shells[4],
        b4_size: if check_b4 { b4 } else { 0 },
        b4_collisions: if check_b4 { 162049usize.saturating_sub(b4) } else { 0 },
        radius4_exact: check_b4 && b4 == 162049 && shells[4] == 153192,
    }
}

struct ExactB3BallGraph {
    n_sites: usize,
    dist: Vec<usize>,
    neighbors: Vec<Vec<usize>>,
    missing_boundary_deg: Vec<usize>,
    undirected_4cycles_origin: usize,
    undirected_6cycles_origin: usize,
    commuting_triples_origin: usize,
    plaquettes_per_edge: usize,
    plaquette_adjacency_degree: usize,
}

fn build_exact_b3_ball_o5_f11() -> ExactB3BallGraph {
    let p = 11i32;
    let id = mat5_id();
    let mut seen: HashMap<(u128, u128), usize> = HashMap::with_capacity(12_000);
    let mut mats: Vec<Mat5> = Vec::with_capacity(9_000);
    let mut dist: Vec<usize> = Vec::with_capacity(9_000);
    seen.insert(mat5_key_u128(&id, p), 0);
    mats.push(id);
    dist.push(0);
    let mut head = 0usize;
    while head < mats.len() {
        let d = dist[head];
        if d >= 3 {
            head += 1;
            continue;
        }
        let cur = mats[head];
        head += 1;
        for a in 0..24 {
            let nxt = apply_refl_mat5_left(a, &cur, p);
            let k = mat5_key_u128(&nxt, p);
            if let std::collections::hash_map::Entry::Vacant(e) = seen.entry(k) {
                let nid = mats.len();
                e.insert(nid);
                mats.push(nxt);
                dist.push(d + 1);
            }
        }
    }
    let n = mats.len();
    assert_eq!(n, 8857);
    let mut neighbors = vec![Vec::new(); n];
    let mut missing_boundary_deg = vec![0usize; n];
    for u in 0..n {
        for a in 0..24 {
            let nxt = apply_refl_mat5_left(a, &mats[u], p);
            if let Some(&v) = seen.get(&mat5_key_u128(&nxt, p)) {
                neighbors[u].push(v);
            } else {
                missing_boundary_deg[u] += 1;
            }
        }
    }
    // Count undirected 4-cycles and 6-cycles through origin 0 directly on B_3!
    let mut common2 = vec![0usize; n];
    for &u in &neighbors[0] {
        for &w in &neighbors[u] {
            if w != 0 {
                common2[w] += 1;
            }
        }
    }
    let mut cyc4 = 0usize;
    for &c in &common2 {
        if c >= 2 {
            cyc4 += c * (c - 1) / 2;
        }
    }
    // Simple 6-cycles through 0: exact count of unordered pairs of internally vertex-disjoint
    // simple length-3 paths from 0 to any w in S_3 (plus paths visiting S_2-S_1? No, a simple 6-cycle
    // through 0 visits 0 -> u1 -> v1 -> w -> v2 -> u2 -> 0 where u1 != u2 in S_1, v1 != v2 in S_2, w in S_3 or S_2?
    // Wait: on bipartite {3,4,3,4} with no triangles, u1 in S_1, v1 in S_2, so w is in S_1 (dist 1, impossible if simple since u1!=u2 and w!=0 -> wait: could w be in S_1?! YES! A double square sharing an origin edge 0-w has 0-u1-v1-w-v2-u2-0? No, if w in S_1, v1 is in S_2 adjacent to u1 and w (a square 0-u1-v1-w), and v2 is in S_2 adjacent to u2 and w (a square 0-u2-v2-w), total 6 vertices 0,u1,v1,w,v2,u2 ALL DISTINCT -> 672 double squares sharing edge 0-w!!)).
    // Count ALL simple 6-cycles through 0 directly by DFS of length 6 from 0!
    let mut cyc6_directed = 0usize;
    let mut vis = vec![false; n];
    vis[0] = true;
    for &u1 in &neighbors[0] {
        vis[u1] = true;
        for &v1 in &neighbors[u1] {
            if vis[v1] {
                continue;
            }
            vis[v1] = true;
            for &w in &neighbors[v1] {
                if vis[w] {
                    continue;
                }
                vis[w] = true;
                for &v2 in &neighbors[w] {
                    if vis[v2] || dist[v2] != 2 {
                        continue;
                    }
                    vis[v2] = true;
                    for &u2 in &neighbors[v2] {
                        if !vis[u2] && dist[u2] == 1 {
                            cyc6_directed += 1;
                        }
                    }
                    vis[v2] = false;
                }
                vis[w] = false;
            }
            vis[v1] = false;
        }
        vis[u1] = false;
    }
    let mut triples = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if !is_ridge_pair(a, b) {
                continue;
            }
            for c in (b + 1)..24 {
                if is_ridge_pair(a, c) && is_ridge_pair(b, c) {
                    triples += 1;
                }
            }
        }
    }
    // Programmatically verify 4-cycle plaquette-adjacency degree Delta_plaq on all 24 origin edges
    let mut adj_lookup: Vec<std::collections::HashSet<usize>> = vec![std::collections::HashSet::new(); n];
    for u in 0..n {
        if dist[u] <= 2 {
            for &v in &neighbors[u] {
                adj_lookup[u].insert(v);
            }
        }
    }
    let mut plaq_per_edge_min = usize::MAX;
    let mut plaq_per_edge_max = 0usize;
    let mut plaq_deg_min = usize::MAX;
    let mut plaq_deg_max = 0usize;
    for &u in &neighbors[0] {
        let mut plaq_cnt = 0usize;
        let mut adj_edges: std::collections::HashSet<(usize, usize)> = std::collections::HashSet::new();
        for &v in &neighbors[0] {
            if v == u {
                continue;
            }
            for &w in &neighbors[u] {
                if w != 0 && adj_lookup[v].contains(&w) {
                    plaq_cnt += 1;
                    let e1 = (0usize.min(v), 0usize.max(v));
                    let e2 = (u.min(w), u.max(w));
                    let e3 = (v.min(w), v.max(w));
                    adj_edges.insert(e1);
                    adj_edges.insert(e2);
                    adj_edges.insert(e3);
                }
            }
        }
        plaq_per_edge_min = plaq_per_edge_min.min(plaq_cnt);
        plaq_per_edge_max = plaq_per_edge_max.max(plaq_cnt);
        plaq_deg_min = plaq_deg_min.min(adj_edges.len());
        plaq_deg_max = plaq_deg_max.max(adj_edges.len());
    }
    assert_eq!(plaq_per_edge_min, 8);
    assert_eq!(plaq_per_edge_max, 8);
    assert_eq!(plaq_deg_min, 24);
    assert_eq!(plaq_deg_max, 24);
    ExactB3BallGraph {
        n_sites: n,
        dist,
        neighbors,
        missing_boundary_deg,
        undirected_4cycles_origin: cyc4,
        undirected_6cycles_origin: cyc6_directed / 2,
        commuting_triples_origin: triples,
        plaquettes_per_edge: plaq_per_edge_min,
        plaquette_adjacency_degree: plaq_deg_min,
    }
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

fn cocycle_b(w1: u16, w2: u16, cols: &[u8; 7]) -> u8 {
    let mut out = 0u8;
    for t in 0..7 {
        if ((w1 >> t) & 1) != 0 && ((w2 >> (7 + t)) & 1) != 0 {
            out ^= cols[t];
        }
    }
    out
}

struct SpinGraph {
    n_sites: usize,
    neighbors: Vec<[usize; 24]>,
    antipode: Vec<usize>,
}

struct CayleyQuotientReport {
    name: String,
    order: usize,
    commutator_order: usize,
    is_non_abelian: bool,
    bipartite: bool,
    diameter: usize,
    triangles_per_vertex: usize,
    // Undirected 4-cycles through each vertex (96 through each vertex; 96 / 4 = 24 normalized density per vertex)
    undirected_4cycles_per_vertex: usize,
    spurious_4cycles_per_vertex: usize,
    b2_size: usize,
    s3_size: usize,
    b3_size: usize,
    b3_collisions: usize,
    exact_b2_isomorphism: bool,
    all_vertices_verified: bool,
}

fn build_nilpotent_quotient(name: &str, use_64k: bool) -> (SpinGraph, CayleyQuotientReport) {
    let cols = if use_64k { &COLS7_64K } else { &COLS7_16K };
    let expected_order = if use_64k { 65536usize } else { 16384usize };
    let gens: [(u16, u8); 24] = std::array::from_fn(|a| {
        let z = if use_64k {
            GEN_Z_16K[a] | ((((a * 3 + 1) & 3) as u8) << 4)
        } else {
            GEN_Z_16K[a]
        };
        (gen_w_14(a), z)
    });
    let mul = |a: (u16, u8), b: (u16, u8)| -> (u16, u8) {
        (a.0 ^ b.0, a.1 ^ b.1 ^ cocycle_b(a.0, b.0, cols))
    };
    let mut comm_gens: BTreeSet<u8> = BTreeSet::new();
    for a in 0..24 {
        for b in (a + 1)..24 {
            let ab = mul(gens[a], gens[b]);
            let comm_ab = mul(ab, ab);
            comm_gens.insert(comm_ab.1);
        }
    }
    let mut comm_elems: BTreeSet<u8> = BTreeSet::new();
    comm_elems.insert(0);
    for &cg in &comm_gens {
        let cur: Vec<u8> = comm_elems.iter().copied().collect();
        for x in cur {
            comm_elems.insert(x ^ cg);
        }
    }
    let mut id_map: HashMap<(u16, u8), usize> = HashMap::with_capacity(expected_order * 2);
    let mut elems: Vec<(u16, u8)> = Vec::with_capacity(expected_order);
    id_map.insert((0, 0), 0);
    elems.push((0, 0));
    let mut dist = vec![usize::MAX; expected_order];
    dist[0] = 0;
    let mut queue = VecDeque::with_capacity(expected_order);
    queue.push_back(0usize);
    let mut neighbors = vec![[0usize; 24]; expected_order];

    while let Some(u) = queue.pop_front() {
        let cur = elems[u];
        for a in 0..24 {
            let nxt = mul(cur, gens[a]);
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
    assert_eq!(n, expected_order);
    let diameter = *dist.iter().max().unwrap_or(&0);
    let mut bipartite = true;
    let mut all_ok = true;
    for u in 0..n {
        for a in 0..24 {
            let v = neighbors[u][a];
            if v == u || neighbors[v][a] != u {
                all_ok = false;
            }
            if (dist[u] & 1) == (dist[v] & 1) {
                bipartite = false;
            }
        }
    }
    let mut is_nb0 = vec![false; n];
    for &v in &neighbors[0] {
        is_nb0[v] = true;
    }
    let mut tri2 = 0usize;
    let mut common = vec![0u16; n];
    for a in 0..24 {
        let u = neighbors[0][a];
        for b in 0..24 {
            let w = neighbors[u][b];
            if is_nb0[w] {
                tri2 += 1;
            }
            if w != 0 {
                common[w] += 1;
            }
        }
    }
    let mut cyc4 = 0usize;
    let mut s2 = 0usize;
    let mut s3 = 0usize;
    for w in 0..n {
        let c = common[w] as usize;
        if c >= 2 {
            cyc4 += c * (c - 1) / 2;
        }
        if dist[w] == 2 {
            s2 += 1;
        } else if dist[w] == 3 {
            s3 += 1;
        }
    }
    let anti_idx = (0..n).find(|&u| dist[u] == diameter).unwrap_or(0);
    let anti_elem = elems[anti_idx];
    let antipode: Vec<usize> = (0..n).map(|u| id_map[&mul(elems[u], anti_elem)]).collect();
    let b2 = 1 + 24 + s2;
    let b3 = b2 + s3;
    let rep = CayleyQuotientReport {
        name: name.to_string(),
        order: n,
        commutator_order: comm_elems.len(),
        is_non_abelian: comm_elems.len() > 1,
        bipartite,
        diameter,
        triangles_per_vertex: tri2 / 2,
        // 96 undirected 4-cycles through each vertex (96 / 4 = 24 normalized density per vertex)
        undirected_4cycles_per_vertex: cyc4,
        spurious_4cycles_per_vertex: cyc4.saturating_sub(96),
        b2_size: b2,
        s3_size: s3,
        b3_size: b3,
        b3_collisions: 8857usize.saturating_sub(b3),
        exact_b2_isomorphism: tri2 == 0 && cyc4 == 96 && b2 == 481,
        all_vertices_verified: all_ok,
    };
    (
        SpinGraph {
            n_sites: n,
            neighbors,
            antipode,
        },
        rep,
    )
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
    tau_int: f64,
    n_eff: f64,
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
    if k_chains == 0 || series_by_chain[0].len() < 4 {
        return 0.5;
    }
    let l = series_by_chain[0].len();
    let mut c0 = 0.0;
    let mut means = Vec::with_capacity(k_chains);
    for s in series_by_chain {
        let mu = s.iter().sum::<f64>() / (l as f64);
        means.push(mu);
        c0 += s.iter().map(|&x| (x - mu) * (x - mu)).sum::<f64>() / (l as f64);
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

fn run_ising_mc_cayley(
    graph: &SpinGraph,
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
    let mut points = Vec::with_capacity(betas.len());

    for (bi, &beta) in betas.iter().enumerate() {
        let p_add = 1.0 - (-2.0 * beta).exp();
        for de in 1..=48 {
            ising_exp[de] = (-beta * (de as f64)).exp();
        }
        let mut ch_m = Vec::with_capacity(n_chains);
        let mut ch_chi = Vec::with_capacity(n_chains);
        let mut ch_u4 = Vec::with_capacity(n_chains);
        let mut ch_corr = Vec::with_capacity(n_chains);
        let mut series_by_chain: Vec<Vec<f64>> = Vec::with_capacity(n_chains);

        for ch in 0..n_chains {
            let mut rng = DetRng::from_stream(BASE_SEED, stream_base + (bi as u64) * 41 + (ch as u64) * 7);
            if ch % 2 == 0 {
                for s in &mut spins {
                    *s = rng.next_usize(2) as u8;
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
                let n_metro = if sw < therm_sweeps {
                    2usize
                } else if sw % metro_stride == 0 {
                    1usize
                } else {
                    0usize
                };
                for _ in 0..n_metro {
                    for u in 0..n {
                        let sp_u = spins[u];
                        let su = 1i32 - ((sp_u as i32) << 1);
                        let mut sum_nb = 0i32;
                        for &v in &graph.neighbors[u] {
                            sum_nb += 1i32 - ((spins[v] as i32) << 1);
                        }
                        let de = 2 * su * sum_nb;
                        if de <= 0 || rng.next_unit() < ising_exp[de as usize] {
                            spins[u] = sp_u ^ 1;
                        }
                    }
                }
                for _ in 0..wolff_per_sweep {
                    cl_stamp = cl_stamp.wrapping_add(1);
                    if cl_stamp == 0 {
                        in_cl.fill(0);
                        cl_stamp = 1;
                    }
                    let seed = rng.next_usize(n);
                    let old_s = spins[seed];
                    let new_s = old_s ^ 1;
                    in_cl[seed] = cl_stamp;
                    spins[seed] = new_s;
                    stack[0] = seed;
                    let mut top = 1usize;
                    while top > 0 {
                        top -= 1;
                        let u = stack[top];
                        for &v in &graph.neighbors[u] {
                            if in_cl[v] != cl_stamp && spins[v] == old_s && rng.next_unit() < p_add {
                                in_cl[v] = cl_stamp;
                                spins[v] = new_s;
                                stack[top] = v;
                                top += 1;
                            }
                        }
                    }
                }
                if sw >= therm_sweeps {
                    let mut c0 = 0usize;
                    let mut corr = 0i64;
                    for u in 0..n {
                        if spins[u] == 0 {
                            c0 += 1;
                        }
                        corr += if spins[u] == spins[graph.antipode[u]] { 1 } else { -1 };
                    }
                    let m = ((2 * (c0 as i64) - (n as i64)) as f64).abs() / (n as f64);
                    let m2 = m * m;
                    m1_sum += m;
                    m2_sum += m2;
                    m4_sum += m2 * m2;
                    corr_sum += (corr as f64) / (n as f64);
                    m_series.push(m);
                }
            }
            let mf = meas_sweeps as f64;
            let mean_m = m1_sum / mf;
            let mean_m2 = m2_sum / mf;
            let mean_m4 = m4_sum / mf;
            let chi = (n as f64) * (mean_m2 - mean_m * mean_m).max(0.0);
            let u4 = if mean_m2 > 1e-18 {
                1.0 - mean_m4 / (3.0 * mean_m2 * mean_m2)
            } else {
                0.0
            };
            ch_m.push(mean_m);
            ch_chi.push(chi);
            ch_u4.push(u4);
            ch_corr.push(corr_sum / mf);
            series_by_chain.push(m_series);
        }
        let (mean_abs_m, err_abs_m) = mean_and_sem(&ch_m);
        let (susceptibility, err_susceptibility) = mean_and_sem(&ch_chi);
        let (binder_u4, err_binder_u4) = mean_and_sem(&ch_u4);
        let (antipode_corr, _) = mean_and_sem(&ch_corr);
        let tau_int = madras_sokal_tau_int(&series_by_chain);
        let n_eff = ((n_chains * meas_sweeps) as f64) / (2.0 * tau_int);
        let hot_vals: Vec<f64> = ch_m.iter().enumerate().filter(|(i, _)| i % 2 == 0).map(|(_, &v)| v).collect();
        let cold_vals: Vec<f64> = ch_m.iter().enumerate().filter(|(i, _)| i % 2 == 1).map(|(_, &v)| v).collect();
        let (hot_m, hot_err) = mean_and_sem(&hot_vals);
        let (cold_m, cold_err) = mean_and_sem(&cold_vals);
        // Non-double-counting SE envelope: max(between-chain SEM, autocorrelation-adjusted within-chain SE)
        let mut within_var_sum = 0.0;
        for s in &series_by_chain {
            let mu = s.iter().sum::<f64>() / (s.len() as f64);
            let v = s.iter().map(|&x| (x - mu) * (x - mu)).sum::<f64>() / ((s.len().max(2) - 1) as f64);
            within_var_sum += v;
        }
        let within_var = within_var_sum / (n_chains as f64);
        let half_neff = (n_eff * 0.5).max(1.0);
        let within_diff_var = 2.0 * within_var / half_neff;
        let denom = (hot_err * hot_err + cold_err * cold_err)
            .max(within_diff_var)
            .sqrt()
            .max(1e-4);
        let hot_cold_sigma = (hot_m - cold_m).abs() / denom;
        points.push(McPoint {
            beta,
            mean_abs_m,
            err_abs_m,
            susceptibility,
            err_susceptibility,
            binder_u4,
            err_binder_u4,
            antipode_corr,
            tau_int,
            n_eff,
            hot_cold_sigma,
        });
    }
    points
}

struct B3BoundaryPoint {
    beta: f64,
    free_core_abs_m: f64,
    wired_origin_m: f64,
    wired_core_m: f64,
    wired_minus_free_core: f64,
}

fn run_b3_ball_free_vs_wired_mc(
    ball: &ExactB3BallGraph,
    betas: &[f64],
    smoke: bool,
) -> Vec<B3BoundaryPoint> {
    let n = ball.n_sites;
    let therm = if smoke { 10 } else { 24 };
    let meas = if smoke { 16 } else { 48 };
    let n_chains = 4usize;
    let core_sites: Vec<usize> = (0..n).filter(|&u| ball.dist[u] <= 2).collect();
    let core_n = core_sites.len() as f64;
    let mut spins = vec![0u8; n];
    let mut stack = vec![0usize; n];
    let mut in_cl = vec![0u32; n];
    let mut cl_stamp = 0u32;
    let mut out = Vec::with_capacity(betas.len());

    for (bi, &beta) in betas.iter().enumerate() {
        let p_add = 1.0 - (-2.0 * beta).exp();
        // Free boundary (Wolff + Metropolis)
        let mut free_sum = 0.0;
        for ch in 0..n_chains {
            let mut rng = DetRng::from_stream(BASE_SEED, 7000 + (bi as u64) * 31 + (ch as u64) * 5);
            if ch % 2 == 0 {
                for s in &mut spins { *s = rng.next_usize(2) as u8; }
            } else {
                spins.fill(0);
            }
            for sw in 0..(therm + meas) {
                for u in 0..n {
                    let sp_u = spins[u];
                    let su = 1i32 - ((sp_u as i32) << 1);
                    let mut sn = 0i32;
                    for &v in &ball.neighbors[u] { sn += 1i32 - ((spins[v] as i32) << 1); }
                    let de = 2 * su * sn;
                    if de <= 0 || rng.next_unit() < (-beta * (de as f64)).exp() {
                        spins[u] = sp_u ^ 1;
                    }
                }
                for _ in 0..2 {
                    cl_stamp = cl_stamp.wrapping_add(1);
                    if cl_stamp == 0 { in_cl.fill(0); cl_stamp = 1; }
                    let seed = rng.next_usize(n);
                    let old_s = spins[seed];
                    let new_s = old_s ^ 1;
                    in_cl[seed] = cl_stamp;
                    spins[seed] = new_s;
                    stack[0] = seed;
                    let mut top = 1usize;
                    while top > 0 {
                        top -= 1;
                        let u = stack[top];
                        for &v in &ball.neighbors[u] {
                            if in_cl[v] != cl_stamp && spins[v] == old_s && rng.next_unit() < p_add {
                                in_cl[v] = cl_stamp;
                                spins[v] = new_s;
                                stack[top] = v;
                                top += 1;
                            }
                        }
                    }
                }
                if sw >= therm {
                    let mut c0 = 0usize;
                    for &u in &core_sites {
                        if spins[u] == 0 { c0 += 1; }
                    }
                    free_sum += ((2.0 * (c0 as f64) - core_n) / core_n).abs();
                }
            }
        }
        let free_core_abs_m = free_sum / ((n_chains * meas) as f64);

        // Wired (+) boundary: missing half-edges couple with +1 external spins (Metropolis heatbath)
        let mut wired_orig_sum = 0.0;
        let mut wired_core_sum = 0.0;
        for ch in 0..n_chains {
            let mut rng = DetRng::from_stream(BASE_SEED, 7500 + (bi as u64) * 31 + (ch as u64) * 5);
            if ch % 2 == 0 {
                for s in &mut spins { *s = rng.next_usize(2) as u8; }
            } else {
                spins.fill(0);
            }
            for sw in 0..(therm + meas) {
                for u in 0..n {
                    let sp_u = spins[u];
                    let su = 1i32 - ((sp_u as i32) << 1);
                    let mut sn = ball.missing_boundary_deg[u] as i32; // +1 boundary field per missing edge
                    for &v in &ball.neighbors[u] { sn += 1i32 - ((spins[v] as i32) << 1); }
                    let de = 2 * su * sn;
                    if de <= 0 || rng.next_unit() < (-beta * (de as f64)).exp() {
                        spins[u] = sp_u ^ 1;
                    }
                }
                if sw >= therm {
                    wired_orig_sum += if spins[0] == 0 { 1.0 } else { -1.0 };
                    let mut c0 = 0usize;
                    for &u in &core_sites {
                        if spins[u] == 0 { c0 += 1; }
                    }
                    wired_core_sum += (2.0 * (c0 as f64) - core_n) / core_n;
                }
            }
        }
        let denom = (n_chains * meas) as f64;
        let wired_origin_m = wired_orig_sum / denom;
        let wired_core_m = wired_core_sum / denom;
        out.push(B3BoundaryPoint {
            beta,
            free_core_abs_m,
            wired_origin_m,
            wired_core_m,
            wired_minus_free_core: wired_core_m - free_core_abs_m,
        });
    }
    out
}

// =================================================================================================
// 4. PART 3: ORDER-OF-MAGNITUDE ANALYTIC PINCH ON LOOPY {3,4,3,4} CRITICAL TEMPERATURES
// =================================================================================================

struct Saw4CycReport {
    walk_counts_c1_to_c6: [u64; 6],
    lambda_4cyc: f64,
    collatz_wielandt_upper: f64,
    beta_u_bethe: f64,
    beta_u_saw_4cyc_lower: f64,
    saw_improvement_over_bethe: f64,
}

fn compute_saw_4cyc_lower_bound() -> Saw4CycReport {
    // Exact 3-state (R, N, P) transfer matrix M = [[7, 15, 1], [8, 15, 0], [7, 15, 0]]
    // Characteristic polynomial: lam^3 - 22 lam^2 - 22 lam - 15 = 0
    let m: [[u64; 3]; 3] = [[7, 15, 1], [8, 15, 0], [7, 15, 0]];
    let mut v = [192u64, 360, 0];
    let mut counts = [0u64; 6];
    counts[0] = 24;
    counts[1] = v[0] + v[1] + v[2]; // 552
    for step in 2..6 {
        let mut nxt = [0u64; 3];
        for j in 0..3 {
            nxt[j] = v[0] * m[0][j] + v[1] * m[1][j] + v[2] * m[2][j];
        }
        v = nxt;
        counts[step] = v[0] + v[1] + v[2];
    }
    // Newton solve for dominant Perron root of f(x) = x^3 - 22 x^2 - 22 x - 15 = 0
    let mut lam = 22.9855f64;
    for _ in 0..20 {
        let f = lam * lam * lam - 22.0 * lam * lam - 22.0 * lam - 15.0;
        let df = 3.0 * lam * lam - 44.0 * lam - 22.0;
        lam -= f / df;
    }
    let beta_bethe = (1.0f64 / 23.0).atanh();
    let beta_saw = (1.0f64 / lam).atanh();
    Saw4CycReport {
        walk_counts_c1_to_c6: counts,
        lambda_4cyc: lam,
        collatz_wielandt_upper: 11493.0 / 500.0,
        beta_u_bethe: beta_bethe,
        beta_u_saw_4cyc_lower: beta_saw,
        saw_improvement_over_bethe: beta_saw - beta_bethe,
    }
}

fn cvm_ising_square_schur(beta: f64, z: f64, n_sq: f64) -> f64 {
    if n_sq == 0.0 {
        return (1.0 - z) + z / (1.0 + beta.tanh());
    }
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

// Exact 3-Cube (Q_3, 4+6-cycle) Kikuchi CVM on {3,4,3,4}:
// Mobius weights: (c_cube, c_sq, c_e, c_v) = (12, -48, 60, -23)
fn cvm_ising_cube_schur(beta: f64, z: f64, n_cube: f64, n_sq: f64) -> f64 {
    let c_cube = n_cube;
    let c_sq = n_sq - 6.0 * n_cube; // 24 - 72 = -48
    let c_e = 0.5 * z - 4.0 * n_sq + 12.0 * n_cube; // 12 - 96 + 144 = 60
    let c_v = 1.0 - z + 4.0 * n_sq - 8.0 * n_cube; // 1 - 24 + 96 - 96 = -23
    if c_cube == 0.0 {
        return cvm_ising_square_schur(beta, z, n_sq);
    }

    // 12 edges, 12 face diagonals, 6 faces of Q_3 (vertices 0..7 as 3-bit masks)
    let edges: [(usize, usize); 12] = [
        (0, 1), (2, 3), (4, 5), (6, 7),
        (0, 2), (1, 3), (4, 6), (5, 7),
        (0, 4), (1, 5), (2, 6), (3, 7),
    ];
    let fdiags: [(usize, usize); 12] = [
        (0, 3), (1, 2), (4, 7), (5, 6),
        (0, 5), (1, 4), (2, 7), (3, 6),
        (0, 6), (2, 4), (1, 7), (3, 5),
    ];
    let faces: [[usize; 4]; 6] = [
        [0, 1, 3, 2], [4, 5, 7, 6],
        [0, 1, 5, 4], [2, 3, 7, 6],
        [0, 2, 6, 4], [1, 3, 7, 5],
    ];
    let mut cfg = [(0.0f64, 0.0f64, 0.0f64, 0.0f64, 0.0f64); 256];
    for mask in 0..256usize {
        let mut s = [0.0f64; 8];
        for v in 0..8 {
            s[v] = if ((mask >> v) & 1) == 0 { 1.0 } else { -1.0 };
        }
        let mut e1 = 0.0;
        for &(u, v) in &edges { e1 += s[u] * s[v]; }
        let mut e2 = 0.0;
        for &(u, v) in &fdiags { e2 += s[u] * s[v]; }
        let mut e4 = 0.0;
        let mut m3 = 0.0;
        for f in &faces {
            let p = s[f[0]] * s[f[1]] * s[f[2]] * s[f[3]];
            e4 += p;
            m3 += p * (s[f[0]] + s[f[1]] + s[f[2]] + s[f[3]]);
        }
        let m1: f64 = s.iter().sum::<f64>() / 8.0;
        cfg[mask] = (e1, e2, e4, m1, m3 / 24.0);
    }

    let orbits_sq: [(f64, f64, f64, f64, f64, f64); 4] = [
        (2.0, 4.0, 2.0, 1.0, 1.0, 1.0),
        (8.0, 0.0, 0.0, -1.0, 0.5, -0.5),
        (4.0, 0.0, -2.0, 1.0, 0.0, 0.0),
        (2.0, -4.0, 2.0, 1.0, 0.0, 0.0),
    ];

    // Newton solve on (l1, l2, l4) for cube MaxEnt family
    let mut l1 = beta;
    let mut l2 = 0.0;
    let mut l4 = 0.0;
    let mut c1 = 0.0;
    let mut c2 = 0.0;
    let mut c4 = 0.0;

    for _ in 0..40 {
        let mut zc = 0.0;
        let mut m_e = [0.0f64; 3];
        let mut s_ee = [[0.0f64; 3]; 3];
        for &(e1, e2, e4, _, _) in &cfg {
            let w = (l1 * e1 + l2 * e2 + l4 * e4).exp();
            zc += w;
            let v = [e1, e2, e4];
            for a in 0..3 {
                m_e[a] += w * v[a];
                for b in 0..3 {
                    s_ee[a][b] += w * v[a] * v[b];
                }
            }
        }
        for a in 0..3 {
            m_e[a] /= zc;
        }
        c1 = m_e[0] / 12.0;
        c2 = m_e[1] / 12.0;
        c4 = m_e[2] / 6.0;
        // Covariance d<E_a>/dl_b -> dc_a/dl_b = Cov(E_a, E_b) / scale_a
        let scales = [12.0, 12.0, 6.0];
        let mut dc_dl = [[0.0f64; 3]; 3];
        for a in 0..3 {
            for b in 0..3 {
                dc_dl[a][b] = (s_ee[a][b] / zc - m_e[a] * m_e[b]) / scales[a];
            }
        }
        let mut p_sq = [0.0f64; 4];
        for i in 0..4 {
            let (_, e1, e2, e4, _, _) = orbits_sq[i];
            p_sq[i] = (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        }
        // Stationarity residuals g_a = dF/dc_a = 0
        let mut g = [
            c_cube * 12.0 * l1 + 0.5 * c_e * ((1.0 + c1) / (1.0 - c1)).ln() - 0.5 * z * beta,
            c_cube * 12.0 * l2,
            c_cube * 6.0 * l4,
        ];
        for i in 0..4 {
            let (mult, e1, e2, e4, _, _) = orbits_sq[i];
            let lp = p_sq[i].ln();
            g[0] += (c_sq / 16.0) * mult * e1 * lp;
            g[1] += (c_sq / 16.0) * mult * e2 * lp;
            g[2] += (c_sq / 16.0) * mult * e4 * lp;
        }
        if (g[0] * g[0] + g[1] * g[1] + g[2] * g[2]).sqrt() < 1e-13 {
            break;
        }
        // dg/dc
        let mut dg_dc = [[0.0f64; 3]; 3];
        for i in 0..4 {
            let (mult, e1, e2, e4, _, _) = orbits_sq[i];
            let v = [e1, e2, e4];
            let w = ((c_sq / 256.0) * mult) / p_sq[i];
            for a in 0..3 {
                for b in 0..3 {
                    dg_dc[a][b] += w * v[a] * v[b];
                }
            }
        }
        dg_dc[0][0] += c_e / (1.0 - c1 * c1);
        // Total Jacobian dg/dl = diag(c_cube * scales) + dg_dc * dc_dl
        let mut jm = [[0.0f64; 3]; 3];
        for a in 0..3 {
            jm[a][a] = c_cube * scales[a];
            for b in 0..3 {
                for k in 0..3 {
                    jm[a][b] += dg_dc[a][k] * dc_dl[k][b];
                }
            }
        }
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
        l1 -= inv00 * g[0] + inv01 * g[1] + inv02 * g[2];
        l2 -= inv10 * g[0] + inv11 * g[1] + inv12 * g[2];
        l4 -= inv20 * g[0] + inv21 * g[1] + inv22 * g[2];
    }

    // Odd 2x2 Hessian H = c_cube * Cov_cube(m1, m3)^{-1} + c_sq * Cov_sq(m1, m3)^{-1} + c_e * diag(2/(1+c1), 0) + c_v * diag(1, 0)
    let mut zc = 0.0;
    let mut cv_c = [[0.0f64; 2]; 2];
    for &(e1, e2, e4, m1, m3) in &cfg {
        let w = (l1 * e1 + l2 * e2 + l4 * e4).exp();
        zc += w;
        cv_c[0][0] += w * m1 * m1;
        cv_c[0][1] += w * m1 * m3;
        cv_c[1][1] += w * m3 * m3;
    }
    cv_c[0][0] /= zc;
    cv_c[0][1] /= zc;
    cv_c[1][0] = cv_c[0][1];
    cv_c[1][1] /= zc;
    let det_c = cv_c[0][0] * cv_c[1][1] - cv_c[0][1] * cv_c[0][1];

    let mut cv_s = [[0.0f64; 2]; 2];
    for &(mult, e1, e2, e4, m1, m3) in &orbits_sq {
        let p = mult * (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        cv_s[0][0] += p * m1 * m1;
        cv_s[0][1] += p * m1 * m3;
        cv_s[1][1] += p * m3 * m3;
    }
    let det_s = cv_s[0][0] * cv_s[1][1] - cv_s[0][1] * cv_s[0][1];

    let h00 = c_cube * (cv_c[1][1] / det_c) + c_sq * (cv_s[1][1] / det_s) + c_e * (2.0 / (1.0 + c1)) + c_v;
    let h01 = c_cube * (-cv_c[0][1] / det_c) + c_sq * (-cv_s[0][1] / det_s);
    let h11 = c_cube * (cv_c[0][0] / det_c) + c_sq * (cv_s[0][0] / det_s);
    h00 - (h01 * h01) / h11
}

struct LoopyBetaFPinchReport {
    saw_4cyc: Saw4CycReport,
    u4_kernel_spectral_upper: f64,
    h_edge_u4_kernel_lower: f64,
    ising_beta_fk_free_u4_kernel_upper: f64,
    potts3_beta_fk_free_u4_kernel_upper: f64,
    u7_spectral_upper: f64,
    h_edge_certified_lower: f64,
    p_c_bond_upper_bs: f64,
    ising_beta_fk_free_upper: f64,
    potts3_beta_fk_free_upper: f64,
    ising_legacy_peierls_v219: f64,
    potts3_legacy_peierls_v219: f64,
    ising_fk_free_improvement_factor: f64,
    potts3_fk_free_improvement_factor: f64,
    plaquette_adjacency_degree: usize,
    plaquette_cutset_mu: f64,
    ising_peierls_lro_tightened: f64,
    potts3_peierls_lro_tightened: f64,
    ising_beta_cvm_4cyc: f64,
    ising_beta_cvm_3cube_q3: f64,
    ising_cvm_6cyc_shift: f64,
    potts3_beta_u_bethe: f64,
    potts3_beta_fk_free_bethe: f64,
    beta_sg_bethe_reference: f64,
}

fn solve_potts3_beta_u_bethe(branching: i32) -> f64 {
    // Wired uniqueness threshold on T_{b+1} for q=3 Potts: min_{y > 1} ln((y^(b+1) + y - 2) / (y^b - y))
    let f = |y: f64| -> f64 {
        let yb = y.powi(branching);
        ((yb * y + y - 2.0) / (yb - y)).ln()
    };
    let phi = 0.5 * (5.0f64.sqrt() - 1.0);
    let mut a = 1.001f64;
    let mut b = 1.300f64;
    let mut c = b - phi * (b - a);
    let mut d = a + phi * (b - a);
    let mut fc = f(c);
    let mut fd = f(d);
    for _ in 0..90 {
        if fc < fd {
            b = d;
            d = c;
            fd = fc;
            c = b - phi * (b - a);
            fc = f(c);
        } else {
            a = c;
            c = d;
            fc = fd;
            d = a + phi * (b - a);
            fd = f(d);
        }
    }
    f(0.5 * (a + b))
}

fn compute_loopy_beta_f_pinch(plaquette_adj_deg: usize) -> LoopyBetaFPinchReport {
    let saw_4cyc = compute_saw_4cyc_lower_bound();
    // Kernel-proved Depth-4 spectral upper bound U_4 from Vibe.SpectralDepth4Bracket
    let u4 = 237_833_635_627_383.0f64 / 20_779_385_000_000.0f64;
    let h_e_u4 = 24.0 - u4;
    let ising_fk_u4 = 0.5 * (1.0 + 2.0 / h_e_u4).ln();
    let potts3_fk_u4 = (1.0 + 3.0 / h_e_u4).ln();

    // Tighter Rust-witnessed Depth-7 spectral upper bound U_7 refinement
    let u7 = 789_343_379_044_279.0f64 / 68_979_860_000_000.0f64;
    let h_e = 24.0 - u7;
    let p_c_bond_upper = 1.0 / (1.0 + h_e);
    let ising_fk_upper = 0.5 * (1.0 + 2.0 / h_e).ln();
    let potts3_fk_upper = (1.0 + 3.0 / h_e).ln();

    let ising_legacy = 2.566;
    let potts3_legacy = 5.948;

    // Exact Babson-Benjamini / Timar minimal cutset branching in the 4-cycle plaquette-adjacency graph
    // Programmatically verified Delta_plaq = 24 on B_3(O^+(5, F_11)):
    // mu_cut = (Delta_plaq - 1) * ((Delta_plaq - 1) / (Delta_plaq - 2))^(Delta_plaq - 2) = 23 * (23/22)^22
    let d_m1 = (plaquette_adj_deg - 1) as f64;
    let d_m2 = (plaquette_adj_deg - 2) as f64;
    let plaquette_cutset_mu = d_m1 * (d_m1 / d_m2).powi((plaquette_adj_deg - 2) as i32);
    // Grimmett free-boundary FK(p, q) cutset bound: q e^{-beta_q} / (1 + (q-1) e^{-beta_q}) <= 1 / mu_cut
    // <=> beta_q >= ln(q * mu_cut - (q - 1)), with beta_2 = 2 beta (Ising) and beta_3 = beta (Potts-3)
    let ising_peierls_lro_tightened = 0.5 * (2.0 * plaquette_cutset_mu - 1.0).ln();
    let potts3_peierls_lro_tightened = (3.0 * plaquette_cutset_mu - 2.0).ln();

    // Solve 4-cycle Square CVM and 3-Cube Q_3 (4+6-cycle) CVM critical points
    let mut lo4 = 0.04;
    let mut hi4 = 0.05;
    for _ in 0..70 {
        let mid = 0.5 * (lo4 + hi4);
        if cvm_ising_square_schur(mid, 24.0, 24.0) > 0.0 {
            lo4 = mid;
        } else {
            hi4 = mid;
        }
    }
    let ising_cvm_4 = 0.5 * (lo4 + hi4);

    let mut lo6 = 0.04;
    let mut hi6 = 0.05;
    for _ in 0..70 {
        let mid = 0.5 * (lo6 + hi6);
        if cvm_ising_cube_schur(mid, 24.0, 12.0, 24.0) > 0.0 {
            lo6 = mid;
        } else {
            hi6 = mid;
        }
    }
    let ising_cvm_6 = 0.5 * (lo6 + hi6);

    let potts3_beta_u_bethe = solve_potts3_beta_u_bethe(23);
    let potts3_beta_fk_free_bethe = (25.0f64 / 22.0f64).ln();

    LoopyBetaFPinchReport {
        saw_4cyc,
        u4_kernel_spectral_upper: u4,
        h_edge_u4_kernel_lower: h_e_u4,
        ising_beta_fk_free_u4_kernel_upper: ising_fk_u4,
        potts3_beta_fk_free_u4_kernel_upper: potts3_fk_u4,
        u7_spectral_upper: u7,
        h_edge_certified_lower: h_e,
        p_c_bond_upper_bs: p_c_bond_upper,
        ising_beta_fk_free_upper: ising_fk_upper,
        potts3_beta_fk_free_upper: potts3_fk_upper,
        ising_legacy_peierls_v219: ising_legacy,
        potts3_legacy_peierls_v219: potts3_legacy,
        ising_fk_free_improvement_factor: ising_legacy / ising_fk_upper,
        potts3_fk_free_improvement_factor: potts3_legacy / potts3_fk_upper,
        plaquette_adjacency_degree: plaquette_adj_deg,
        plaquette_cutset_mu,
        ising_peierls_lro_tightened,
        potts3_peierls_lro_tightened,
        ising_beta_cvm_4cyc: ising_cvm_4,
        ising_beta_cvm_3cube_q3: ising_cvm_6,
        ising_cvm_6cyc_shift: ising_cvm_6 - ising_cvm_4,
        potts3_beta_u_bethe,
        potts3_beta_fk_free_bethe,
        beta_sg_bethe_reference: (1.0f64 / 23.0f64.sqrt()).atanh(),
    }
}

// =================================================================================================
// 5. JSON SERIALIZER & CLI ENTRYPOINT
// =================================================================================================

fn fmt_f(v: f64) -> String {
    if v.is_finite() {
        format!("{:.15e}", v)
    } else {
        "null".to_string()
    }
}

fn serialize_ss_point(pt: &SingleShotPoint) -> String {
    format!(
        "{{\"pNoise\":{},\"trials\":{},\"failures\":{},\"remFails\":{},\"logFails\":{},\"failRate\":{},\"wilsonLo\":{},\"wilsonHi\":{},\"meanResOverM\":{},\"maxResOverM\":{},\"meanRawMeasRate\":{},\"meanResMeasRate\":{},\"metaSynViolationRate\":{}}}",
        fmt_f(pt.p_noise), pt.trials, pt.failures, pt.rem_fails, pt.log_fails,
        fmt_f(pt.fail_rate), fmt_f(pt.wilson_lo), fmt_f(pt.wilson_hi),
        fmt_f(pt.mean_res_over_m), fmt_f(pt.max_res_over_m),
        fmt_f(pt.mean_raw_meas_rate), fmt_f(pt.mean_res_meas_rate),
        fmt_f(pt.meta_syn_violation_rate)
    )
}

fn serialize_mc_point(pt: &McPoint) -> String {
    format!(
        "{{\"beta\":{},\"meanAbsM\":{},\"errAbsM\":{},\"susceptibility\":{},\"errSusceptibility\":{},\"binderU4\":{},\"errBinderU4\":{},\"antipodeCorr\":{},\"tauInt\":{},\"nEff\":{},\"hotColdSigma\":{}}}",
        fmt_f(pt.beta), fmt_f(pt.mean_abs_m), fmt_f(pt.err_abs_m),
        fmt_f(pt.susceptibility), fmt_f(pt.err_susceptibility),
        fmt_f(pt.binder_u4), fmt_f(pt.err_binder_u4),
        fmt_f(pt.antipode_corr), fmt_f(pt.tau_int), fmt_f(pt.n_eff), fmt_f(pt.hot_cold_sigma)
    )
}

fn serialize_cayley_report(r: &CayleyQuotientReport) -> String {
    format!(
        "{{\"name\":\"{}\",\"order\":{},\"commutatorOrder\":{},\"isNonAbelian\":{},\"bipartite\":{},\"diameter\":{},\"trianglesPerVertex\":{},\"undirected4CyclesPerVertex\":{},\"spurious4CyclesPerVertex\":{},\"b2Size\":{},\"s3Size\":{},\"b3Size\":{},\"b3Collisions\":{},\"exactB2Isomorphism\":{},\"allVerticesVerified\":{}}}",
        r.name, r.order, r.commutator_order, r.is_non_abelian, r.bipartite, r.diameter,
        r.triangles_per_vertex, r.undirected_4cycles_per_vertex, r.spurious_4cycles_per_vertex,
        r.b2_size, r.s3_size, r.b3_size, r.b3_collisions, r.exact_b2_isomorphism, r.all_vertices_verified
    )
}

fn run_all(smoke: bool) -> String {
    let t0 = Instant::now();
    let mode = if smoke { "smoke" } else { "full" };

    // Part 1
    let ana = build_analytical_soundness_tower();
    let live_cob = run_live_lps_coboundary_expansion(smoke, ana.alpha_cl_primal, ana.alpha_cl_dual);
    let ss4d = run_single_shot_4d_tower(smoke);

    // Part 2
    let prime_specs: [(i32, bool); 8] = [
        (3, false), (5, false), (7, false), (11, true),
        (13, false), (17, false), (19, false), (23, true),
    ];
    let prime_ladder: Vec<CongruencePrimeEntry> = prime_specs
        .iter()
        .map(|&(p, b4)| verify_congruence_prime(p, b4))
        .collect();
    let b3_ball = build_exact_b3_ball_o5_f11();
    let (g16k, rep16k) = build_nilpotent_quotient("g_16384", false);
    let (g64k, rep64k) = build_nilpotent_quotient("g_65536", true);

    let mc_betas = [0.036, 0.042, 0.0435, 0.0445, 0.046, 0.052];
    let therm_16k = if smoke { 6 } else { 14 };
    let meas_16k = if smoke { 10 } else { 24 };
    let therm_64k = if smoke { 8 } else { 20 };
    let meas_64k = if smoke { 10 } else { 24 };
    let mc16k = run_ising_mc_cayley(&g16k, &mc_betas, 4, therm_16k, meas_16k, 1, 1, 4100);
    let mc64k = run_ising_mc_cayley(&g64k, &mc_betas, 4, therm_64k, meas_64k, 2, 2, 5100);
    let b3_betas = [0.035, 0.0435, 0.055, 0.075, 0.110];
    let b3_mc = run_b3_ball_free_vs_wired_mc(&b3_ball, &b3_betas, smoke);

    // Part 3
    let pinch = compute_loopy_beta_f_pinch(b3_ball.plaquette_adjacency_degree);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let ana_rungs_json: Vec<String> = ana.rungs.iter().map(|r| {
        format!(
            "{{\"primeQ\":{},\"isQr17ModQ\":{},\"nVertices\":{},\"mBaseTrits\":{},\"rBaseTrits\":{},\"kBaseTrits\":{},\"dClLower\":{},\"n4dTrits\":\"{}\",\"k4dTrits\":\"{}\",\"rate4d\":{},\"d4dLower\":\"{}\",\"cSsBoxSlice\":{},\"cResBoxSlice\":{}}}",
            r.prime_q, r.is_qr_17_mod_q, r.n_vertices, r.m_base_trits, r.r_base_trits, r.k_base_trits,
            r.d_cl_lower, r.n_4d_trits, r.k_4d_trits, fmt_f(r.rate_4d), r.d_4d_lower,
            fmt_f(r.c_ss_box_slice), fmt_f(r.c_res_box_slice)
        )
    }).collect();

    let live_cob_json: Vec<String> = live_cob.iter().map(|r| {
        format!(
            "{{\"name\":\"{}\",\"primeQ\":{},\"nVertices\":{},\"mTrits\":{},\"samples\":{},\"minPrimalRatio\":{},\"meanPrimalRatio\":{},\"minDualRatio\":{},\"meanDualRatio\":{},\"beatsAnalyticFloors\":{}}}",
            r.name, r.prime_q, r.n_vertices, r.m_trits, r.samples,
            fmt_f(r.min_primal_ratio), fmt_f(r.mean_primal_ratio),
            fmt_f(r.min_dual_ratio), fmt_f(r.mean_dual_ratio), r.beats_analytic_floors
        )
    }).collect();

    let ss_rungs_json: Vec<String> = ss4d.rungs.iter().map(|r| {
        let pts: Vec<String> = r.points.iter().map(serialize_ss_point).collect();
        format!(
            "{{\"name\":\"{}\",\"lengthL\":{},\"nData\":{},\"kLogical\":{},\"mZ\":{},\"rZ\":{},\"dSq\":{},\"metaZOrthViolations\":{},\"points\":[{}]}}",
            r.name, r.length_l, r.n_data, r.k_logical, r.m_z, r.r_z, r.d_sq,
            r.meta_z_orth_violations, pts.join(",")
        )
    }).collect();

    let prime_json: Vec<String> = prime_ladder.iter().map(|e| {
        format!(
            "{{\"primeP\":{},\"orthogonalInvolutions\":{},\"commutingPairs\":{},\"oppositePairOrder\":{},\"oppositePairTrace5dModP\":{},\"oppositePairTrace2dModP\":{},\"s0\":{},\"s1\":{},\"s2\":{},\"s3\":{},\"b3Size\":{},\"b3Collisions\":{},\"radius3Exact\":{},\"b4Checked\":{},\"s4\":{},\"b4Size\":{},\"b4Collisions\":{},\"radius4Exact\":{}}}",
            e.prime_p, e.orthogonal_involutions, e.commuting_pairs, e.opposite_pair_order,
            e.opposite_pair_trace_5d_mod_p, e.opposite_pair_trace_2d_mod_p,
            e.s0, e.s1, e.s2, e.s3, e.b3_size, e.b3_collisions, e.radius3_exact,
            e.b4_checked, e.s4, e.b4_size, e.b4_collisions, e.radius4_exact
        )
    }).collect();

    let mc16_json: Vec<String> = mc16k.iter().map(serialize_mc_point).collect();
    let mc64_json: Vec<String> = mc64k.iter().map(serialize_mc_point).collect();
    let b3_mc_json: Vec<String> = b3_mc.iter().map(|pt| {
        format!(
            "{{\"beta\":{},\"freeCoreAbsM\":{},\"wiredOriginM\":{},\"wiredCoreM\":{},\"wiredMinusFreeCore\":{}}}",
            fmt_f(pt.beta), fmt_f(pt.free_core_abs_m), fmt_f(pt.wired_origin_m),
            fmt_f(pt.wired_core_m), fmt_f(pt.wired_minus_free_core)
        )
    }).collect();

    let p_grid_json: Vec<String> = ss4d.p_grid.iter().map(|&p| fmt_f(p)).collect();
    let saw_counts_json: Vec<String> = pinch.saw_4cyc.walk_counts_c1_to_c6.iter().map(|c| c.to_string()).collect();

    format!(
        "{{\
\"mode\":\"{}\",\
\"wallMs\":{},\
\"part1SingleShotExpander\":{{\
\"analyticalTower\":{{\
\"soundnessScope\":\"{}\",\
\"ramanujanCap\":{},\
\"alphaClPrimal\":{},\
\"radiusC0Primal\":{},\
\"alphaClDual\":{},\
\"rhoPerpDual\":{},\
\"cSsBoxSlice\":{},\
\"cResBoxSlice\":{},\
\"asymptoticRate4d\":{},\
\"rungs\":[{}]\
}},\
\"liveCoboundaryExpansion\":[{}],\
\"singleShot4DTower\":{{\
\"benchmarkFamily\":\"{}\",\
\"roundsT\":{},\
\"trialsPerPoint\":{},\
\"pGrid\":[{}],\
\"rungs\":[{}],\
\"noMetaControlL3P020\":{},\
\"subThresholdCrossingP020\":{},\
\"superThresholdCrossingP075\":{},\
\"maxEmpiricalResOverMSubTh\":{}\
}}\
}},\
\"part2Radius3Quotients\":{{\
\"congruencePrimeLadder\":[{}],\
\"exactB3BallO5F11\":{{\
\"nSites\":{},\
\"undirected4CyclesOrigin\":{},\
\"undirected6CyclesOrigin\":{},\
\"commutingTriplesOrigin\":{},\
\"squaresPerVertex\":24,\
\"cubesThroughVertex\":96,\
\"cubesPerVertex\":12,\
\"plaquettesPerEdge\":{},\
\"plaquetteAdjacencyDegree\":{}\
}},\
\"cayleyG16384\":{},\
\"cayleyG65536\":{},\
\"mcIsingG16384\":[{}],\
\"mcIsingG65536\":[{}],\
\"mcIsingB3FreeVsWired\":[{}]\
}},\
\"part3LoopyBetaFPinch\":{{\
\"saw4Cyc\":{{\
\"walkCountsC1ToC6\":[{}],\
\"lambda4Cyc\":{},\
\"collatzWielandtUpper\":{},\
\"betaUBethe\":{},\
\"betaUSaw4CycLower\":{},\
\"sawImprovementOverBethe\":{}\
}},\
\"u4KernelSpectralUpper\":{},\
\"hEdgeU4KernelLower\":{},\
\"isingBetaFkFreeU4KernelUpper\":{},\
\"potts3BetaFkFreeU4KernelUpper\":{},\
\"u7SpectralUpper\":{},\
\"hEdgeCertifiedLower\":{},\
\"pCBondUpperBs\":{},\
\"isingBetaFkFreeUpper\":{},\
\"potts3BetaFkFreeUpper\":{},\
\"isingLegacyPeierlsV219\":{},\
\"potts3LegacyPeierlsV219\":{},\
\"isingFkFreeImprovementFactor\":{},\
\"potts3FkFreeImprovementFactor\":{},\
\"plaquetteAdjacencyDegree\":{},\
\"plaquetteCutsetMu\":{},\
\"isingPeierlsLroTightened\":{},\
\"potts3PeierlsLroTightened\":{},\
\"isingBetaCvm4Cyc\":{},\
\"isingBetaCvm3CubeQ3\":{},\
\"isingCvm6CycShift\":{},\
\"potts3BetaUBethe\":{},\
\"potts3BetaFkFreeBethe\":{},\
\"betaSgBetheReference\":{}\
}}\
}}\n",
        mode,
        fmt_f(wall_ms),
        ana.soundness_scope,
        fmt_f(ana.ramanujan_cap),
        fmt_f(ana.alpha_cl_primal),
        fmt_f(ana.radius_c0_primal),
        fmt_f(ana.alpha_cl_dual),
        fmt_f(ana.rho_perp_dual),
        fmt_f(ana.c_ss_box_slice),
        fmt_f(ana.c_res_box_slice),
        fmt_f(ana.asymptotic_rate_4d),
        ana_rungs_json.join(","),
        live_cob_json.join(","),
        ss4d.benchmark_family,
        ss4d.rounds_t,
        ss4d.trials_per_point,
        p_grid_json.join(","),
        ss_rungs_json.join(","),
        serialize_ss_point(&ss4d.no_meta_control_l3_p020),
        ss4d.sub_threshold_crossing_p020,
        ss4d.super_threshold_crossing_p075,
        fmt_f(ss4d.max_empirical_res_over_m_sub_th),
        prime_json.join(","),
        b3_ball.n_sites,
        b3_ball.undirected_4cycles_origin,
        b3_ball.undirected_6cycles_origin,
        b3_ball.commuting_triples_origin,
        b3_ball.plaquettes_per_edge,
        b3_ball.plaquette_adjacency_degree,
        serialize_cayley_report(&rep16k),
        serialize_cayley_report(&rep64k),
        mc16_json.join(","),
        mc64_json.join(","),
        b3_mc_json.join(","),
        saw_counts_json.join(","),
        fmt_f(pinch.saw_4cyc.lambda_4cyc),
        fmt_f(pinch.saw_4cyc.collatz_wielandt_upper),
        fmt_f(pinch.saw_4cyc.beta_u_bethe),
        fmt_f(pinch.saw_4cyc.beta_u_saw_4cyc_lower),
        fmt_f(pinch.saw_4cyc.saw_improvement_over_bethe),
        fmt_f(pinch.u4_kernel_spectral_upper),
        fmt_f(pinch.h_edge_u4_kernel_lower),
        fmt_f(pinch.ising_beta_fk_free_u4_kernel_upper),
        fmt_f(pinch.potts3_beta_fk_free_u4_kernel_upper),
        fmt_f(pinch.u7_spectral_upper),
        fmt_f(pinch.h_edge_certified_lower),
        fmt_f(pinch.p_c_bond_upper_bs),
        fmt_f(pinch.ising_beta_fk_free_upper),
        fmt_f(pinch.potts3_beta_fk_free_upper),
        fmt_f(pinch.ising_legacy_peierls_v219),
        fmt_f(pinch.potts3_legacy_peierls_v219),
        fmt_f(pinch.ising_fk_free_improvement_factor),
        fmt_f(pinch.potts3_fk_free_improvement_factor),
        pinch.plaquette_adjacency_degree,
        fmt_f(pinch.plaquette_cutset_mu),
        fmt_f(pinch.ising_peierls_lro_tightened),
        fmt_f(pinch.potts3_peierls_lro_tightened),
        fmt_f(pinch.ising_beta_cvm_4cyc),
        fmt_f(pinch.ising_beta_cvm_3cube_q3),
        fmt_f(pinch.ising_cvm_6cyc_shift),
        fmt_f(pinch.potts3_beta_u_bethe),
        fmt_f(pinch.potts3_beta_fk_free_bethe),
        fmt_f(pinch.beta_sg_bethe_reference),
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut smoke = false;
    let mut out_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        if args[i] == "--smoke" {
            smoke = true;
            i += 1;
        } else if args[i] == "--out" && i + 1 < args.len() {
            out_path = Some(args[i + 1].clone());
            i += 2;
        } else {
            i += 1;
        }
    }
    let json = run_all(smoke);
    if let Some(p) = out_path {
        let mut f = File::create(&p).expect("create output json");
        f.write_all(json.as_bytes()).expect("write output json");
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_analytical_soundness_constants() {
        let ana = build_analytical_soundness_tower();
        assert_eq!(ana.soundness_scope, "box_supported_b2_slice_conditional_cq");
        assert!(ana.alpha_cl_primal > 1.0 / 280.0);
        assert!(ana.radius_c0_primal > 1.0 / 2700.0);
        assert!(ana.alpha_cl_dual > 1.0 / 35.0);
        assert!(ana.rho_perp_dual > 1.0 / 14.0);
        assert!(ana.c_ss_box_slice < 140.0);
        assert!(ana.c_res_box_slice < 280.0);
        assert!(ana.asymptotic_rate_4d > 1.0 / 31394.0);
        assert_eq!(ana.rungs.len(), 7);
    }

    #[test]
    fn test_live_lps_coboundary_expansion() {
        let ana = build_analytical_soundness_tower();
        let cob = run_live_lps_coboundary_expansion(true, ana.alpha_cl_primal, ana.alpha_cl_dual);
        assert_eq!(cob.len(), 3);
        for r in &cob {
            assert!(r.beats_analytic_floors, "rung {} failed coboundary floor", r.name);
            assert!(r.min_primal_ratio > 10.0 * ana.alpha_cl_primal);
            assert!(r.min_dual_ratio > 10.0 * ana.alpha_cl_dual);
        }
    }

    #[test]
    fn test_4d_homological_product_chain_closure() {
        for l in [2usize, 3, 4] {
            let c = build_exact_4d_rep_product("test", l);
            assert_eq!(c.meta_z_orth_violations, 0);
            assert_eq!(c.d_sq, l * l);
        }
    }

    #[test]
    fn test_congruence_prime_ladder_p7_vs_p11_vs_p23() {
        let e7 = verify_congruence_prime(7, false);
        assert_eq!(e7.orthogonal_involutions, 24);
        assert_eq!(e7.commuting_pairs, 96);
        assert_eq!(e7.opposite_pair_order, 3);
        assert_eq!(e7.opposite_pair_trace_5d_mod_p, 2);
        assert_eq!(e7.opposite_pair_trace_2d_mod_p, 6);
        assert_eq!(e7.b3_size, 8557);
        assert_eq!(e7.b3_collisions, 300);
        assert!(!e7.radius3_exact);

        let e11 = verify_congruence_prime(11, true);
        assert_eq!(e11.orthogonal_involutions, 24);
        assert_eq!(e11.commuting_pairs, 96);
        assert_eq!(e11.opposite_pair_order, 6);
        assert_eq!(e11.opposite_pair_trace_2d_mod_p, 1);
        assert_eq!(e11.b3_size, 8857);
        assert_eq!(e11.b3_collisions, 0);
        assert!(e11.radius3_exact);
        assert_eq!(e11.b4_size, 159649);
        assert!(!e11.radius4_exact);

        let e23 = verify_congruence_prime(23, true);
        assert!(e23.radius3_exact);
        assert!(e23.radius4_exact);
        assert_eq!(e23.b4_size, 162049);
    }

    #[test]
    fn test_exact_b3_ball_6cycle_census() {
        let ball = build_exact_b3_ball_o5_f11();
        assert_eq!(ball.n_sites, 8857);
        assert_eq!(ball.undirected_4cycles_origin, 96);
        assert_eq!(ball.undirected_6cycles_origin, 2304);
        assert_eq!(ball.commuting_triples_origin, 96);
        assert_eq!(ball.plaquettes_per_edge, 8);
        assert_eq!(ball.plaquette_adjacency_degree, 24);
    }

    #[test]
    fn test_cayley_g16384_vs_g65536() {
        let (_, r16) = build_nilpotent_quotient("g_16384", false);
        let (_, r64) = build_nilpotent_quotient("g_65536", true);
        assert!(r16.exact_b2_isomorphism && r16.all_vertices_verified && r16.is_non_abelian);
        assert!(r64.exact_b2_isomorphism && r64.all_vertices_verified && r64.is_non_abelian);
        assert_eq!(r16.order, 16384);
        assert_eq!(r64.order, 65536);
        assert!(r64.b3_size > r16.b3_size);
    }

    #[test]
    fn test_loopy_beta_f_pinch_and_cvm_ladder() {
        let p = compute_loopy_beta_f_pinch(24);
        assert_eq!(p.saw_4cyc.walk_counts_c1_to_c6[0], 24);
        assert_eq!(p.saw_4cyc.walk_counts_c1_to_c6[1], 552);
        assert_eq!(p.saw_4cyc.walk_counts_c1_to_c6[2], 12696);
        assert_eq!(p.saw_4cyc.walk_counts_c1_to_c6[3], 291816);
        assert!(p.saw_4cyc.lambda_4cyc < 22.986);
        assert!(p.saw_4cyc.beta_u_saw_4cyc_lower > p.saw_4cyc.beta_u_bethe);
        assert!(p.h_edge_u4_kernel_lower > 12.55);
        assert!(p.ising_beta_fk_free_u4_kernel_upper < 0.0740);
        assert!(p.potts3_beta_fk_free_u4_kernel_upper < 0.215);
        assert!(p.h_edge_certified_lower > p.h_edge_u4_kernel_lower);
        assert!(p.ising_beta_fk_free_upper < 0.0740);
        assert!(p.potts3_beta_fk_free_upper < 0.215);
        assert!(p.ising_fk_free_improvement_factor > 34.0);
        assert!(p.potts3_fk_free_improvement_factor > 27.0);
        assert_eq!(p.plaquette_adjacency_degree, 24);
        assert!((p.plaquette_cutset_mu - 61.15630675).abs() < 1e-6);
        assert!(p.ising_peierls_lro_tightened < 2.40);
        assert!(p.potts3_peierls_lro_tightened < 5.21);
        assert!((p.potts3_beta_u_bethe - 0.118014679).abs() < 1e-7);
        assert!((p.potts3_beta_fk_free_bethe - 0.127833372).abs() < 1e-7);
        assert!(p.ising_beta_cvm_3cube_q3 > p.ising_beta_cvm_4cyc);
        assert!(p.ising_beta_cvm_4cyc > p.saw_4cyc.beta_u_saw_4cyc_lower);
    }
}
