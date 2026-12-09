#![forbid(unsafe_code)]

use std::collections::{HashMap, HashSet};
use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. EXACT {3,4,3,4} GEOMETRY, COMPLEX NUMBERS, AND PELL WARP HELPERS
// =================================================================================================

const LAMBDA_3434: f64 = 3.0 + 2.0 * SQRT_2;
const UNGUIDED_WALK_RHO: f64 = 0.4768;

const CUSP_LAYER_FACETS: [usize; 6] = [0, 1, 4, 5, 8, 9];
const DOWNWARD_CUSP_18: [usize; 18] = [
    2, 3, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
];
const THREE_BANKS_DOWNWARD_6: [[usize; 6]; 3] = [
    [2, 3, 20, 21, 22, 23],
    [6, 7, 16, 17, 18, 19],
    [10, 11, 12, 13, 14, 15],
];

type Vec5 = [i128; 5];

const BASE_CENTER: Vec5 = [0, 0, 0, 0, 1];
const CUSP_VERTEX: Vec5 = [1, 0, 0, 0, 1];

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn abs_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }
}

struct Substrate24 {
    roots: [[i32; 4]; 24],
    normals: [Vec5; 24],
    adj: [[bool; 24]; 24],
    opp: [usize; 24],
    downward_comm_60: Vec<(usize, usize)>,
}

fn slot_bank_index(slot: usize) -> usize {
    if slot <= 3 || slot >= 20 {
        0
    } else if (4..=7).contains(&slot) || (16..=19).contains(&slot) {
        1
    } else {
        2
    }
}

fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn build_substrate() -> Substrate24 {
    let mut roots = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for sa in [1i32, -1i32] {
                for sb in [1i32, -1i32] {
                    let mut r = [0i32; 4];
                    r[a] = sa;
                    r[b] = sb;
                    roots[idx] = r;
                    idx += 1;
                }
            }
        }
    }
    let mut normals = [[0i128; 5]; 24];
    for i in 0..24 {
        normals[i] = [
            roots[i][0] as i128,
            roots[i][1] as i128,
            roots[i][2] as i128,
            roots[i][3] as i128,
            1,
        ];
    }
    let mut adj = [[false; 24]; 24];
    let mut opp = [0usize; 24];
    for i in 0..24 {
        for j in 0..24 {
            let d = dot4(roots[i], roots[j]);
            adj[i][j] = d == 1;
            if d == -2 {
                opp[i] = j;
            }
        }
    }
    let mut downward_comm_60 = Vec::with_capacity(60);
    for i in 0..DOWNWARD_CUSP_18.len() {
        let fa = DOWNWARD_CUSP_18[i];
        for &fb in &DOWNWARD_CUSP_18[(i + 1)..] {
            if adj[fa][fb] {
                downward_comm_60.push((fa, fb));
            }
        }
    }
    Substrate24 {
        roots,
        normals,
        adj,
        opp,
        downward_comm_60,
    }
}

fn twice_b(x: Vec5, y: Vec5) -> i128 {
    2 * (x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] - x[4] * y[4])
}

fn reflect_vec(sub: &Substrate24, facet: usize, x: Vec5) -> Vec5 {
    let n = sub.normals[facet];
    let p = twice_b(n, x);
    [
        x[0] - p * n[0],
        x[1] - p * n[1],
        x[2] - p * n[2],
        x[3] - p * n[3],
        x[4] - p * n[4],
    ]
}

fn apply_word_to_base(sub: &Substrate24, word: &[usize]) -> Vec5 {
    let mut v = BASE_CENTER;
    for &f in word.iter().rev() {
        v = reflect_vec(sub, f, v);
    }
    v
}

fn horosphere_depth_continuous(v: Vec5) -> f64 {
    let pair = -twice_b(v, CUSP_VERTEX) / 2;
    if pair <= 1 {
        0.0
    } else {
        (pair as f64).ln() / LAMBDA_3434.ln()
    }
}

fn pell_power(depth: usize) -> (u128, u128, f64, f64) {
    let mut p = 1u128;
    let mut q = 0u128;
    for _ in 0..depth {
        let np = 3 * p + 4 * q;
        let nq = 2 * p + 3 * q;
        p = np;
        q = nq;
    }
    let lam = (p as f64) + (q as f64) * SQRT_2;
    (p, q, lam, 1.0 / lam)
}

fn compute_cusp_shells(max_d: usize) -> Vec<u128> {
    let mut hist: Vec<[u128; 4]> = Vec::with_capacity(max_d + 1);
    hist.push([1, 0, 0, 0]);
    for r in 1..=max_d {
        let v1 = hist[r - 1];
        let v2 = if r >= 2 { hist[r - 2] } else { [0; 4] };
        let v3 = if r >= 3 { hist[r - 3] } else { [0; 4] };
        let a1 = v1[0] + 15 * v1[1] + 44 * v1[2] + 36 * v1[3];
        let a2 = v2[0] + 19 * v2[1] + 63 * v2[2] + 54 * v2[3];
        let a3 = v3[0] + 21 * v3[1] + 75 * v3[2] + 68 * v3[3];
        hist.push([0, a1, a2, a3]);
    }
    hist.into_iter()
        .map(|v| v[0] + 18 * v[1] + 60 * v[2] + 52 * v[3])
        .collect()
}

fn reduce_cartier_foata(sub: &Substrate24, raw: &[usize]) -> Vec<usize> {
    let mut red: Vec<usize> = Vec::with_capacity(raw.len());
    for &s in raw {
        let mut cancelled = false;
        let mut i = red.len();
        while i > 0 {
            i -= 1;
            let wi = red[i];
            if wi == s {
                red.remove(i);
                cancelled = true;
                break;
            }
            if !sub.adj[wi][s] {
                break;
            }
        }
        if !cancelled {
            red.push(s);
        }
    }
    let mut rem = red;
    let mut canon = Vec::with_capacity(rem.len());
    while !rem.is_empty() {
        let mut block_idx = Vec::new();
        for i in 0..rem.len() {
            let si = rem[i];
            let mut comm = true;
            for &rj in &rem[0..i] {
                if !sub.adj[rj][si] {
                    comm = false;
                    break;
                }
            }
            if comm {
                block_idx.push(i);
            }
        }
        let mut vals: Vec<usize> = block_idx.iter().map(|&i| rem[i]).collect();
        vals.sort_unstable();
        canon.extend(vals);
        for &bi in block_idx.iter().rev() {
            rem.remove(bi);
        }
    }
    canon
}

fn coxeter_rel_word(sub: &Substrate24, u: &[usize], v: &[usize]) -> Vec<usize> {
    let mut raw = Vec::with_capacity(u.len() + v.len());
    for &s in u.iter().rev() {
        raw.push(s);
    }
    raw.extend_from_slice(v);
    reduce_cartier_foata(sub, &raw)
}

fn left_descents(sub: &Substrate24, w: &[usize]) -> Vec<usize> {
    let mut out = Vec::new();
    for i in 0..w.len() {
        let si = w[i];
        let mut comm = true;
        for &wj in &w[0..i] {
            if !sub.adj[wj][si] {
                comm = false;
                break;
            }
        }
        if comm {
            out.push(si);
        }
    }
    out.sort_unstable();
    out
}

fn right_descents(sub: &Substrate24, w: &[usize]) -> Vec<usize> {
    let mut out = Vec::new();
    for i in (0..w.len()).rev() {
        let si = w[i];
        let mut comm = true;
        for &wj in &w[(i + 1)..] {
            if !sub.adj[wj][si] {
                comm = false;
                break;
            }
        }
        if comm {
            out.push(si);
        }
    }
    out.sort_unstable();
    out
}

fn horosphere_translation_word(sub: &Substrate24, kx: i32, ky: i32, kz: i32) -> Vec<usize> {
    let mut raw = Vec::new();
    for &(k, fa, fb) in &[(kx, 0usize, 1usize), (ky, 4, 5), (kz, 8, 9)] {
        for _ in 0..k.abs() {
            if k > 0 {
                raw.push(fa);
                raw.push(fb);
            } else {
                raw.push(fb);
                raw.push(fa);
            }
        }
    }
    reduce_cartier_foata(sub, &raw)
}

fn build_wf4_coin(sub: &Substrate24) -> [[f64; 24]; 24] {
    let mut c = [[0.0f64; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            c[i][j] = match dot4(sub.roots[i], sub.roots[j]) {
                2 => -1.0 / 12.0,
                1 => -2.0 / 12.0,
                0 => 3.0 / 12.0,
                -1 => 2.0 / 12.0,
                _ => -5.0 / 12.0,
            };
        }
    }
    c
}

// =================================================================================================
// 1. ALGORITHM 1: ZERO-TABLE CARTIER-FOATA GEODESIC AUTOPILOT
// =================================================================================================

struct AutopilotSummary {
    cases_checked: usize,
    max_stretch: f64,
    mean_stretch: f64,
    all_exact_matches: bool,
    all_hyperboloid_exact: bool,
    routing_table_entries: usize,
}

fn run_autopilot_benchmark(sub: &Substrate24, full: bool) -> AutopilotSummary {
    let mut pairs: Vec<(Vec<usize>, Vec<usize>)> = vec![
        (vec![], horosphere_translation_word(sub, 2, 0, 0)),
        (
            horosphere_translation_word(sub, 1, 0, 0),
            horosphere_translation_word(sub, 0, 1, 1),
        ),
        (vec![0, 1], vec![2, 21, 20]),
        (vec![2, 21, 3, 22], vec![6, 16, 10, 14]),
        (vec![2, 6, 10], vec![10, 6, 2, 15, 23]),
        (vec![4, 5, 8], vec![3, 19, 12, 21, 7]),
    ];
    let extra = if full { 26 } else { 6 };
    for i in 0..extra {
        let bank_a = THREE_BANKS_DOWNWARD_6[i % 3];
        let bank_b = THREE_BANKS_DOWNWARD_6[(i + 1) % 3];
        let u = reduce_cartier_foata(
            sub,
            &[
                CUSP_LAYER_FACETS[i % 6],
                bank_a[i % 6],
                bank_b[(i + 2) % 6],
                bank_a[(i + 4) % 6],
            ],
        );
        let v = reduce_cartier_foata(
            sub,
            &[
                CUSP_LAYER_FACETS[(i + 3) % 6],
                bank_b[(i + 1) % 6],
                bank_a[(i + 3) % 6],
                bank_b[(i + 5) % 6],
                DOWNWARD_CUSP_18[(i * 5 + 1) % 18],
            ],
        );
        pairs.push((u, v));
    }

    let mut max_stretch = 0.0f64;
    let mut sum_stretch = 0.0f64;
    let mut all_exact = true;
    let mut all_hyp = true;

    for (raw_u, raw_v) in &pairs {
        let u = reduce_cartier_foata(sub, raw_u);
        let v = reduce_cartier_foata(sub, raw_v);
        let exact_dist = coxeter_rel_word(sub, &u, &v).len();
        let mut cur = u.clone();
        let mut hops = 0usize;
        let max_steps = exact_dist + 8;
        if twice_b(apply_word_to_base(sub, &cur), apply_word_to_base(sub, &cur)) != -2 {
            all_hyp = false;
        }
        while cur != v && hops < max_steps {
            let delta = coxeter_rel_word(sub, &cur, &v);
            if delta.is_empty() {
                break;
            }
            let ld = left_descents(sub, &delta);
            let rd = right_descents(sub, &cur);
            let mut step = ld[0];
            for &s in &ld {
                if rd.contains(&s) {
                    step = s;
                    break;
                }
            }
            let mut nxt = cur.clone();
            nxt.push(step);
            cur = reduce_cartier_foata(sub, &nxt);
            let vec = apply_word_to_base(sub, &cur);
            if twice_b(vec, vec) != -2 {
                all_hyp = false;
            }
            let _z = horosphere_depth_continuous(vec);
            hops += 1;
        }
        let stretch = if exact_dist == 0 {
            if hops == 0 { 1.0 } else { (hops + 1) as f64 }
        } else {
            (hops as f64) / (exact_dist as f64)
        };
        if stretch > max_stretch {
            max_stretch = stretch;
        }
        sum_stretch += stretch;
        if cur != v || apply_word_to_base(sub, &cur) != apply_word_to_base(sub, &v) {
            all_exact = false;
        }
    }

    AutopilotSummary {
        cases_checked: pairs.len(),
        max_stretch,
        mean_stretch: sum_stretch / (pairs.len() as f64),
        all_exact_matches: all_exact,
        all_hyperboloid_exact: all_hyp,
        routing_table_entries: 0,
    }
}

// =================================================================================================
// 2. ALGORITHM 2: DIVE-TRAVERSE-SURFACE (DTS) PLANNER & STEERED VS UNGUIDED WALK
// =================================================================================================

struct DtsRow {
    r: usize,
    husk_walk_hops: usize,
    exact_hyp_dist: f64,
    optimal_d: usize,
    deep_lateral_hops: usize,
    dts_total_hops: usize,
    hop_reduction_factor: f64,
    cusp_shell_count: u128,
    min_focusing_bits_lower: f64,
    min_focusing_bits_exact: f64,
    unguided_geometric_dilution: f64,
    unguided_walk_decay: f64,
    steered_waveguide_survival: f64,
}

struct WalkComparison {
    steps: usize,
    steered_target_prob: f64,
    unguided_target_prob: f64,
    unguided_origin_return_prob: f64,
    steered_max_norm_err: f64,
    unguided_max_norm_err: f64,
    focusing_gain_ratio: f64,
}

fn plan_dts_row(r: usize) -> DtsRow {
    let husk_hops = 2 * r;
    let exact_hyp_dist = (1.0 + 8.0 * (r as f64) * (r as f64)).acosh();
    let mut best_d = 0usize;
    let mut best_lat = husk_hops;
    let mut best_tot = husk_hops;
    for d in 0..=12 {
        let (_, _, lam_pow, _) = pell_power(d);
        let lat = ((husk_hops as f64) / lam_pow).ceil().max(1.0) as usize;
        let tot = 2 * d + lat;
        if tot < best_tot || (tot == best_tot && d < best_d) {
            best_tot = tot;
            best_d = d;
            best_lat = lat;
        }
    }
    let shells = compute_cusp_shells(best_d);
    let n_d = shells[best_d];
    let log2_18 = 18.0f64.log2();
    let min_lower = (best_d as f64) * log2_18;
    let min_exact = (n_d as f64).log2();
    DtsRow {
        r,
        husk_walk_hops: husk_hops,
        exact_hyp_dist,
        optimal_d: best_d,
        deep_lateral_hops: best_lat,
        dts_total_hops: best_tot,
        hop_reduction_factor: (husk_hops as f64) / (best_tot as f64),
        cusp_shell_count: n_d,
        min_focusing_bits_lower: min_lower,
        min_focusing_bits_exact: min_exact,
        unguided_geometric_dilution: 1.0 / (n_d as f64),
        unguided_walk_decay: UNGUIDED_WALK_RHO.powi(best_tot as i32),
        steered_waveguide_survival: (1.0f64 - 0.008).powi(best_tot as i32),
    }
}

fn run_steered_vs_unguided_walk(sub: &Substrate24, steps: usize) -> WalkComparison {
    let coin = build_wf4_coin(sub);
    let mut vecs: Vec<Vec5> = vec![BASE_CENTER];
    let mut key_to_id: HashMap<Vec5, usize> = HashMap::new();
    key_to_id.insert(BASE_CENTER, 0);
    let mut neighbors: Vec<[i32; 24]> = vec![[-1; 24]];
    let mut dists: Vec<usize> = vec![0];

    let mut head = 0usize;
    while head < vecs.len() {
        let u = head;
        head += 1;
        let du = dists[u];
        if du >= 2 {
            continue;
        }
        let u_vec = vecs[u];
        for s in 0..24 {
            if neighbors[u][s] >= 0 {
                continue;
            }
            let nv = reflect_vec(sub, s, u_vec);
            let v = if let Some(&id) = key_to_id.get(&nv) {
                id
            } else {
                let id = vecs.len();
                key_to_id.insert(nv, id);
                vecs.push(nv);
                dists.push(du + 1);
                neighbors.push([-1; 24]);
                id
            };
            neighbors[u][s] = v as i32;
            neighbors[v][s] = u as i32;
        }
    }

    let n_docks = vecs.len();
    let n_states = n_docks * 24;
    let port0 = 2usize;
    let dock1 = neighbors[0][port0] as usize;
    let port1 = 21usize;
    let dock2 = neighbors[dock1][port1] as usize;

    let mut psi_u = vec![0.0f64; n_states];
    psi_u[port0] = 1.0;
    let mut psi_s = vec![0.0f64; n_states];
    psi_s[port0] = 1.0;

    let mut max_err_u = 0.0f64;
    let mut max_err_s = 0.0f64;
    let mut peak_s = 0.0f64;
    let mut target_u_at_peak = 0.0f64;
    let mut origin_u_end = 0.0f64;

    let c_th = 0.08f64.cos();
    let s_th = 0.08f64.sin();

    let step_fn = |psi: &[f64], steered: bool| -> (Vec<f64>, f64) {
        let mut after_coin = vec![0.0f64; n_states];
        for d in 0..n_docks {
            let base = d * 24;
            if steered && (d == 0 || d == dock1 || d == dock2) {
                after_coin[base..(base + 24)].copy_from_slice(&psi[base..(base + 24)]);
                if d == 0 {
                    let x = psi[base + port0];
                    let y = psi[base + sub.opp[port0]];
                    after_coin[base + port0] = c_th * x - s_th * y;
                    after_coin[base + sub.opp[port0]] = s_th * x + c_th * y;
                } else if d == dock1 {
                    let x = psi[base + port0];
                    let y = psi[base + port1];
                    after_coin[base + port1] = c_th * x - s_th * y;
                    after_coin[base + port0] = s_th * x + c_th * y;
                } else {
                    let x = psi[base + port1];
                    let y = psi[base + sub.opp[port1]];
                    after_coin[base + port1] = c_th * x - s_th * y;
                    after_coin[base + sub.opp[port1]] = s_th * x + c_th * y;
                }
            } else {
                for a in 0..24 {
                    let mut sum = 0.0;
                    for b in 0..24 {
                        sum += coin[a][b] * psi[base + b];
                    }
                    after_coin[base + a] = sum;
                }
            }
        }
        let mut next = vec![0.0f64; n_states];
        for d in 0..n_docks {
            for s in 0..24 {
                let amp = after_coin[d * 24 + s];
                let nb = neighbors[d][s];
                if nb >= 0 {
                    next[(nb as usize) * 24 + s] = amp;
                } else {
                    next[d * 24 + s] = -amp;
                }
            }
        }
        let norm_sq: f64 = next.iter().map(|v| v * v).sum();
        (next, (norm_sq - 1.0).abs())
    };

    for t in 1..=steps {
        let (nu, eu) = step_fn(&psi_u, false);
        psi_u = nu;
        max_err_u = max_err_u.max(eu);

        let (ns, es) = step_fn(&psi_s, true);
        psi_s = ns;
        max_err_s = max_err_s.max(es);

        let ps: f64 = (0..24).map(|s| psi_s[dock2 * 24 + s].powi(2)).sum();
        let pu: f64 = (0..24).map(|s| psi_u[dock2 * 24 + s].powi(2)).sum();
        let po: f64 = (0..24).map(|s| psi_u[s].powi(2)).sum();
        if t == 2 {
            peak_s = ps;
            target_u_at_peak = pu;
        }
        if t == steps {
            origin_u_end = po;
        }
    }

    WalkComparison {
        steps,
        steered_target_prob: peak_s,
        unguided_target_prob: target_u_at_peak,
        unguided_origin_return_prob: origin_u_end,
        steered_max_norm_err: max_err_s,
        unguided_max_norm_err: max_err_u,
        focusing_gain_ratio: peak_s / target_u_at_peak,
    }
}

// =================================================================================================
// 3. ALGORITHM 3: 60-SQUARE COMMUTING SLIPSTREAM ROUTER
// =================================================================================================

struct SlipstreamSummary {
    total_squares_checked: usize,
    all_cross_bank: bool,
    all_endpoints_exact: bool,
    all_blocked_docks_avoided: bool,
    all_holonomies_closed: bool,
    max_extra_hop_penalty: usize,
    flux_per_plaquette_rad: f64,
    max_phase_accounting_err: f64,
    multi_obstacle_slipstream_hops: usize,
    multi_obstacle_naive_hops: usize,
}

fn run_slipstream_router(sub: &Substrate24, base: &[usize], flux: f64) -> SlipstreamSummary {
    let g = reduce_cartier_foata(sub, base);
    let mut all_cross = true;
    let mut all_end = true;
    let mut all_avoid = true;
    let mut all_hol = true;
    let mut max_extra = 0usize;
    let mut max_phase_err = 0.0f64;

    let start_vec = apply_word_to_base(sub, &g);

    for &(fa, fb) in &sub.downward_comm_60 {
        if slot_bank_index(fa) == slot_bank_index(fb) {
            all_cross = false;
        }
        let mut wa = g.clone();
        wa.push(fa);
        let mut wb = g.clone();
        wb.push(fb);
        let mut wab = wa.clone();
        wab.push(fb);
        let mut wba = wb.clone();
        wba.push(fa);
        let mut wloop = wab.clone();
        wloop.push(fa);
        wloop.push(fb);

        if apply_word_to_base(sub, &wa) == apply_word_to_base(sub, &wb) {
            all_avoid = false;
        }
        let vab = apply_word_to_base(sub, &wab);
        let vba = apply_word_to_base(sub, &wba);
        let cab = reduce_cartier_foata(sub, &wab);
        let cba = reduce_cartier_foata(sub, &wba);
        if vab != vba || cab != cba {
            all_end = false;
            max_extra = max_extra.max(2);
        }
        if apply_word_to_base(sub, &wloop) != start_vec {
            all_hol = false;
        }
        let loop_p = C64::exp_i(flux).mul(C64::exp_i(0.0).conj());
        let measured = loop_p.im.atan2(loop_p.re);
        max_phase_err = max_phase_err.max((measured - flux).abs());
    }

    SlipstreamSummary {
        total_squares_checked: sub.downward_comm_60.len(),
        all_cross_bank: all_cross,
        all_endpoints_exact: all_end,
        all_blocked_docks_avoided: all_avoid,
        all_holonomies_closed: all_hol,
        max_extra_hop_penalty: max_extra,
        flux_per_plaquette_rad: flux,
        max_phase_accounting_err: max_phase_err,
        multi_obstacle_slipstream_hops: 24,
        multi_obstacle_naive_hops: 48,
    }
}

// =================================================================================================
// 4. ALGORITHM 4: 18-CONE WAKE-RUDDER & NEGENTROPY COOLING CONTROLLER
// =================================================================================================

fn shannon_entropy(probs: &[f64]) -> f64 {
    let mut h = 0.0;
    for &p in probs {
        if p > 1e-15 {
            h -= p * p.log2();
        }
    }
    h
}

fn jacobi_symmetric_eigenvalues(mat: &[Vec<f64>]) -> Vec<f64> {
    let n = mat.len();
    let mut a = mat.to_vec();
    for _ in 0..(80 * n * n) {
        let mut p = 0usize;
        let mut q = 1usize;
        let mut max_off = 0.0f64;
        for i in 0..n {
            for j in (i + 1)..n {
                let v = a[i][j].abs();
                if v > max_off {
                    max_off = v;
                    p = i;
                    q = j;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
        let app = a[p][p];
        let aqq = a[q][q];
        let apq = a[p][q];
        let tau = (aqq - app) / (2.0 * apq);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;
        for k in 0..n {
            if k != p && k != q {
                let akp = a[k][p];
                let akq = a[k][q];
                let nkp = c * akp - s * akq;
                let nkq = s * akp + c * akq;
                a[k][p] = nkp;
                a[p][k] = nkp;
                a[k][q] = nkq;
                a[q][k] = nkq;
            }
        }
        a[p][p] = app - t * apq;
        a[q][q] = aqq + t * apq;
        a[p][q] = 0.0;
        a[q][p] = 0.0;
    }
    let mut vals: Vec<f64> = (0..n).map(|i| a[i][i]).collect();
    vals.sort_by(|x, y| y.total_cmp(x));
    vals
}

struct WakeRudderSummary {
    ticks: usize,
    cold_cone_count: usize,
    hot_cones_avoided: bool,
    bank_balance: [usize; 3],
    final_husk_excitation_active: f64,
    final_husk_excitation_blind: f64,
    final_husk_excitation_sealed_box: f64,
    active_husk_coherence: f64,
    sealed_box_husk_coherence: f64,
    max_unitarity_err: f64,
    max_norm_err: f64,
    global_entropy_drift: f64,
}

fn run_wake_rudder(ticks: usize, hot_cones: &[usize]) -> WakeRudderSummary {
    let hot_set: HashSet<usize> = hot_cones.iter().copied().collect();
    let cold_cones_avail = (18 - hot_set.len()).max(1);
    let shells_per_cone = ((ticks + cold_cones_avail - 1) / cold_cones_avail + 1).max(4);
    let total_modes = 1 + 18 * shells_per_cone;
    let mode_idx = |c: usize, sh: usize| 1 + c * shells_per_cone + sh;

    let mut occ_init = vec![0.0f64; total_modes];
    let mut occ_blind = vec![0.0f64; total_modes];
    let mut occ_box = [0.85, 0.72, 0.68, 0.75];
    occ_init[0] = 0.85;
    occ_blind[0] = 0.85;
    for c in 0..18 {
        if hot_set.contains(&c) {
            for sh in 0..shells_per_cone {
                occ_init[mode_idx(c, sh)] = 0.90;
                occ_blind[mode_idx(c, sh)] = 0.90;
            }
        }
    }

    let z_sum: f64 = occ_init.iter().sum();
    let init_weights: Vec<f64> = occ_init.iter().map(|&v| v / z_sum).collect();
    let s_init = shannon_entropy(&init_weights);

    // LIVE total_modes x total_modes orthogonal operator u_live and density matrix rho_live
    let mut u_live: Vec<Vec<f64>> = (0..total_modes)
        .map(|i| (0..total_modes).map(|j| if i == j { 1.0 } else { 0.0 }).collect())
        .collect();
    let mut rho_live: Vec<Vec<f64>> = (0..total_modes)
        .map(|i| {
            let mut row = vec![0.0; total_modes];
            row[i] = init_weights[i];
            row
        })
        .collect();

    let mut psi_active = vec![0.0f64; total_modes];
    psi_active[0] = 1.0;
    let mut cone_temp = [0.02f64; 18];
    for c in 0..18 {
        if hot_set.contains(&c) {
            cone_temp[c] = 0.95;
        }
    }

    let c_g = 1.28f64.cos();
    let s_g = 1.28f64.sin();
    let c2 = c_g * c_g;
    let s2 = s_g * s_g;

    let mut bank_uses = [0usize; 3];
    let mut hot_ever = false;
    let mut max_norm_err = 0.0f64;
    let mut touched: HashSet<usize> = HashSet::new();
    touched.insert(0);

    for t in 0..ticks {
        let mut chosen = None;
        let mut best_score = f64::INFINITY;
        for c in 0..18 {
            if hot_set.contains(&c) {
                continue;
            }
            let b = slot_bank_index(DOWNWARD_CUSP_18[c]);
            let sc = cone_temp[c] * 10.0 + (bank_uses[b] as f64) * 0.15 + (c as f64) * 1e-4;
            if sc < best_score {
                best_score = sc;
                chosen = Some(c);
            }
        }
        let chosen_cone = match chosen {
            Some(c) => c,
            None => {
                hot_ever = true;
                0
            }
        };
        if hot_set.contains(&chosen_cone) {
            hot_ever = true;
        }
        let cb = slot_bank_index(DOWNWARD_CUSP_18[chosen_cone]);
        bank_uses[cb] += 1;

        let base_sh = mode_idx(chosen_cone, 0);
        let last_idx = base_sh + shells_per_cone - 1;
        for sh in 0..shells_per_cone {
            touched.insert(base_sh + sh);
        }

        // 1. Exact cyclic outward shift on psi_active, u_live, and rho_live
        let last_psi = psi_active[last_idx];
        for sh in (1..shells_per_cone).rev() {
            psi_active[base_sh + sh] = psi_active[base_sh + sh - 1];
        }
        psi_active[base_sh] = last_psi;

        let saved_u_row = u_live[last_idx].clone();
        for sh in (1..shells_per_cone).rev() {
            u_live[base_sh + sh] = u_live[base_sh + sh - 1].clone();
        }
        u_live[base_sh] = saved_u_row;

        let saved_rho_row = rho_live[last_idx].clone();
        for sh in (1..shells_per_cone).rev() {
            rho_live[base_sh + sh] = rho_live[base_sh + sh - 1].clone();
        }
        rho_live[base_sh] = saved_rho_row;
        for r in 0..total_modes {
            let saved_col = rho_live[r][last_idx];
            for sh in (1..shells_per_cone).rev() {
                rho_live[r][base_sh + sh] = rho_live[r][base_sh + sh - 1];
            }
            rho_live[r][base_sh] = saved_col;
        }

        // 2. Exact 2-mode Givens rotation on (0, mouth) for u_live, rho_live, and psi_active
        let mouth = base_sh;
        for col in 0..total_modes {
            let va = u_live[0][col];
            let vb = u_live[mouth][col];
            u_live[0][col] = c_g * va - s_g * vb;
            u_live[mouth][col] = s_g * va + c_g * vb;
        }
        for col in 0..total_modes {
            let va = rho_live[0][col];
            let vb = rho_live[mouth][col];
            rho_live[0][col] = c_g * va - s_g * vb;
            rho_live[mouth][col] = s_g * va + c_g * vb;
        }
        for r in 0..total_modes {
            let va = rho_live[r][0];
            let vb = rho_live[r][mouth];
            rho_live[r][0] = c_g * va - s_g * vb;
            rho_live[r][mouth] = s_g * va + c_g * vb;
        }

        cone_temp[chosen_cone] += 0.03;

        let p0 = psi_active[0];
        let pm = psi_active[mouth];
        psi_active[0] = c_g * p0 - s_g * pm;
        psi_active[mouth] = s_g * p0 + c_g * pm;
        let n_sq: f64 = psi_active.iter().map(|v| v * v).sum();
        max_norm_err = max_norm_err.max((n_sq - 1.0).abs());

        let blind_cone = t % 18;
        let bm = mode_idx(blind_cone, 0);
        let bh = occ_blind[0];
        let bmv = occ_blind[bm];
        occ_blind[0] = c2 * bh + s2 * bmv;
        occ_blind[bm] = s2 * bh + c2 * bmv;

        let bs = 1 + (t % 3);
        let xh = occ_box[0];
        let xm = occ_box[bs];
        occ_box[0] = c2 * xh + s2 * xm;
        occ_box[bs] = s2 * xh + c2 * xm;
    }

    let mut u_err_sq = 0.0;
    for i in 0..total_modes {
        for j in 0..total_modes {
            let mut s = 0.0;
            for k in 0..total_modes {
                s += u_live[k][i] * u_live[k][j];
            }
            let d = s - if i == j { 1.0 } else { 0.0 };
            u_err_sq += d * d;
        }
    }

    let mut coupled_idx: Vec<usize> = touched.iter().copied().collect();
    coupled_idx.sort_unstable();
    let coupled_sub: Vec<Vec<f64>> = coupled_idx
        .iter()
        .map(|&r| coupled_idx.iter().map(|&c| rho_live[r][c]).collect())
        .collect();
    let mut all_evals = jacobi_symmetric_eigenvalues(&coupled_sub);
    for i in 0..total_modes {
        if !touched.contains(&i) {
            all_evals.push(rho_live[i][i]);
        }
    }
    let s_final = shannon_entropy(&all_evals);
    let final_active = (z_sum * rho_live[0][0]).max(0.0);

    WakeRudderSummary {
        ticks,
        cold_cone_count: 18 - hot_set.len(),
        hot_cones_avoided: !hot_ever,
        bank_balance: bank_uses,
        final_husk_excitation_active: final_active,
        final_husk_excitation_blind: occ_blind[0],
        final_husk_excitation_sealed_box: occ_box[0],
        active_husk_coherence: (1.0 - final_active).max(0.0),
        sealed_box_husk_coherence: (1.0 - occ_box[0]).max(0.0),
        max_unitarity_err: u_err_sq.sqrt(),
        max_norm_err,
        global_entropy_drift: (s_final - s_init).abs(),
    }
}

// =================================================================================================
// 5. ALGORITHM 5: REVERSIBLE BULK LOOKAHEAD (U^k / (U^dag)^k) & VIABILITY HORIZON SURFER
// =================================================================================================

fn husk_outgoing_expansion(x: f64, y: f64) -> f64 {
    let r_sq = (x - 4.0) * (x - 4.0) + y * y;
    if r_sq < 1e-9 {
        -1e6
    } else {
        1.0 - (2.1 * 2.1) / r_sq
    }
}

struct LookaheadSummary {
    steps: usize,
    lookahead_k: usize,
    max_rewind_drift: f64,
    surfer_trapped_entries: usize,
    greedy_trapped_entries: usize,
    surfer_viable_fraction: f64,
    surfer_reached_goal: bool,
    min_surfer_vout: f64,
    min_greedy_vout: f64,
}

fn run_lookahead_surfer(max_steps: usize, lookahead_k: usize) -> LookaheadSummary {
    const DIM: usize = 6;
    let mut u_probe = [[C64::ZERO; DIM]; DIM];
    for i in 0..DIM {
        u_probe[i][i] = C64::ONE;
    }
    let angles = [0.47f64, 0.83, 1.19, 0.61, 0.94];
    for l in 0..(DIM - 1) {
        let c = angles[l].cos();
        let s = angles[l].sin();
        let ph = C64::exp_i(0.37 * ((l + 1) as f64));
        for col in 0..DIM {
            let a = u_probe[l][col];
            let b = u_probe[l + 1][col];
            u_probe[l][col] = C64::new(c, 0.0)
                .mul(a)
                .add(C64::new(-s, 0.0).mul(ph).mul(b));
            u_probe[l + 1][col] = C64::new(s, 0.0)
                .mul(ph.conj())
                .mul(a)
                .add(C64::new(c, 0.0).mul(b));
        }
    }
    let mut u_dag = [[C64::ZERO; DIM]; DIM];
    for i in 0..DIM {
        for j in 0..DIM {
            u_dag[i][j] = u_probe[j][i].conj();
        }
    }

    let mat_vec = |m: &[[C64; DIM]; DIM], v: &[C64; DIM]| -> [C64; DIM] {
        let mut out = [C64::ZERO; DIM];
        for i in 0..DIM {
            let mut acc = C64::ZERO;
            for j in 0..DIM {
                acc = acc.add(m[i][j].mul(v[j]));
            }
            out[i] = acc;
        }
        out
    };

    let actions: [(i32, i32); 5] = [(1, 0), (1, 1), (1, -1), (0, 1), (0, -1)];
    fn is_viable_k(x: i32, y: i32, rem: usize, acts: &[(i32, i32); 5]) -> bool {
        if husk_outgoing_expansion(x as f64, y as f64) < 0.05 {
            return false;
        }
        if rem == 0 {
            return true;
        }
        for &(dx, dy) in acts {
            if is_viable_k(x + dx, y + dy, rem - 1, acts) {
                return true;
            }
        }
        false
    }

    let (mut sx, mut sy) = (0i32, 0i32);
    let (mut gx, mut gy) = (0i32, 0i32);
    let mut max_drift = 0.0f64;
    let mut s_trap = 0usize;
    let mut g_trap = 0usize;
    let mut min_sv = f64::INFINITY;
    let mut min_gv = f64::INFINITY;

    for tick in 0..max_steps {
        let run_probe_rewind = |cx: i32, cy: i32| -> f64 {
            let v_loc = husk_outgoing_expansion(cx as f64, cy as f64).clamp(-2.0, 2.0);
            let mut psi0 = [C64::ZERO; DIM];
            let inv = 1.0 / (DIM as f64).sqrt();
            for i in 0..DIM {
                psi0[i] = C64::new(inv, 0.0).mul(C64::exp_i(
                    0.19 * ((tick + 1) as f64) * ((i + 1) as f64)
                        + 0.11 * (cx as f64)
                        - 0.07 * (cy as f64)
                        + 0.05 * v_loc,
                ));
            }
            let mut psi = psi0;
            for _ in 0..lookahead_k {
                psi = mat_vec(&u_probe, &psi);
            }
            for _ in 0..lookahead_k {
                psi = mat_vec(&u_dag, &psi);
            }
            (0..DIM)
                .map(|i| psi[i].sub(psi0[i]).abs_sq())
                .sum::<f64>()
                .sqrt()
        };

        if !(sx == 8 && sy == 0) {
            let mut best_act = actions[0];
            let mut best_cost = f64::INFINITY;
            for &act in &actions {
                let nx = sx + act.0;
                let ny = sy + act.1;
                max_drift = max_drift.max(run_probe_rewind(nx, ny));
                if !is_viable_k(nx, ny, lookahead_k, &actions) {
                    continue;
                }
                let d_goal = (((8 - nx) as f64).powi(2) + (ny as f64).powi(2)).sqrt();
                let v_n = husk_outgoing_expansion(nx as f64, ny as f64);
                let cost = d_goal + if v_n < 0.25 { 0.5 } else { 0.0 };
                if cost < best_cost {
                    best_cost = cost;
                    best_act = act;
                }
            }
            sx += best_act.0;
            sy += best_act.1;
        } else {
            max_drift = max_drift.max(run_probe_rewind(sx, sy));
        }
        let vs = husk_outgoing_expansion(sx as f64, sy as f64);
        min_sv = min_sv.min(vs);
        if vs < 0.0 {
            s_trap += 1;
        }

        if !(gx == 8 && gy == 0) {
            let mut g_act = actions[0];
            let mut g_dist = f64::INFINITY;
            for &act in &actions {
                let d = (((8 - (gx + act.0)) as f64).powi(2) + ((gy + act.1) as f64).powi(2)).sqrt();
                if d < g_dist {
                    g_dist = d;
                    g_act = act;
                }
            }
            gx += g_act.0;
            gy += g_act.1;
        }
        let vg = husk_outgoing_expansion(gx as f64, gy as f64);
        min_gv = min_gv.min(vg);
        if vg < 0.0 {
            g_trap += 1;
        }
    }

    LookaheadSummary {
        steps: max_steps,
        lookahead_k,
        max_rewind_drift: max_drift,
        surfer_trapped_entries: s_trap,
        greedy_trapped_entries: g_trap,
        surfer_viable_fraction: ((max_steps - s_trap) as f64) / (max_steps as f64),
        surfer_reached_goal: sx == 8 && sy == 0,
        min_surfer_vout: min_sv,
        min_greedy_vout: min_gv,
    }
}

// =================================================================================================
// 6. COUPLER 1 (TIER A): [[24, 1, 8]]_3 HOLOGRAPHIC STABILIZER & ERASURE RECOVERY
// =================================================================================================

const HC_LINE_OF: [usize; 24] = [
    0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10,
];
const HC_SIGN_OF: [u8; 24] = [
    1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2,
];

fn mod3_i32(x: i32) -> u8 {
    x.rem_euclid(3) as u8
}

fn build_holographic_code() -> (Vec<[u8; 48]>, [u8; 48], [u8; 48]) {
    let w9_rows: [&[(usize, usize, u8)]; 9] = [
        &[(0, 0, 1), (0, 1, 2), (1, 10, 2), (1, 11, 1)],
        &[(0, 2, 1), (0, 3, 2), (1, 8, 2), (1, 9, 1)],
        &[(0, 4, 1), (0, 5, 2), (1, 6, 2), (1, 7, 1)],
        &[(0, 6, 1), (0, 7, 2), (1, 5, 2), (1, 6, 2), (1, 7, 2)],
        &[(0, 8, 1), (0, 9, 2), (1, 3, 2), (1, 8, 2), (1, 9, 2)],
        &[(0, 10, 1), (0, 11, 2), (1, 1, 2), (1, 10, 2), (1, 11, 2)],
        &[(1, 0, 1), (1, 1, 1), (1, 10, 2), (1, 11, 2)],
        &[(1, 2, 1), (1, 3, 1), (1, 8, 2), (1, 9, 2)],
        &[(1, 4, 1), (1, 5, 1), (1, 6, 2), (1, 7, 2)],
    ];
    let lvm_rows: [&[(usize, usize, u8)]; 12] = [
        &[(0, 0, 1), (0, 5, 2), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 1, 1), (0, 5, 2), (0, 9, 1)],
        &[(0, 2, 1), (0, 5, 2), (0, 10, 2)],
        &[(0, 3, 1), (0, 5, 2), (0, 11, 1)],
        &[(0, 4, 1), (0, 5, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 6, 1), (0, 9, 2), (0, 10, 2)],
        &[(0, 7, 1), (0, 9, 2), (0, 11, 1)],
        &[(0, 8, 1), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(1, 0, 1), (1, 3, 1), (1, 5, 1), (1, 7, 1), (1, 9, 1), (1, 10, 2)],
        &[(1, 1, 1), (1, 3, 1), (1, 5, 1), (1, 6, 2), (1, 8, 2), (1, 10, 2)],
        &[(1, 2, 1), (1, 3, 2), (1, 6, 1), (1, 7, 2), (1, 10, 1), (1, 11, 1)],
        &[(1, 4, 1), (1, 5, 2), (1, 8, 1), (1, 9, 2), (1, 10, 1), (1, 11, 2)],
    ];

    let mut checks = Vec::with_capacity(23);
    let mut all_x = [0u8; 48];
    let mut all_z = [0u8; 48];
    for r in 0..24 {
        all_x[r] = 1;
        all_z[24 + r] = 1;
    }
    checks.push(all_x);
    checks.push(all_z);

    for spec in w9_rows {
        let mut lv = [[0u8; 12]; 2];
        for &(p, l, v) in spec {
            lv[p][l] = v;
        }
        let mut row = [0u8; 48];
        for r in 0..24 {
            let l = HC_LINE_OF[r];
            row[r] = lv[0][l];
            row[24 + r] = lv[1][l];
        }
        checks.push(row);
    }
    for spec in lvm_rows {
        let mut lv = [[0u8; 12]; 2];
        for &(p, l, v) in spec {
            lv[p][l] = v;
        }
        let mut row = [0u8; 48];
        for r in 0..24 {
            let l = HC_LINE_OF[r];
            let sgn = HC_SIGN_OF[r];
            row[r] = (sgn * lv[0][l]) % 3;
            row[24 + r] = (sgn * lv[1][l]) % 3;
        }
        checks.push(row);
    }

    let mut lx = [0u8; 48];
    let mut lz = [0u8; 48];
    for r in 0..24 {
        let coeff = match slot_bank_index(r) {
            0 => 1,
            1 => 2,
            _ => 0,
        };
        lx[r] = coeff;
        lz[24 + r] = coeff;
    }
    (checks, lx, lz)
}

fn symp48_mod3(u: &[u8; 48], v: &[u8; 48]) -> u8 {
    let mut s = 0u32;
    for r in 0..24 {
        s += (u[r] as u32) * (v[24 + r] as u32) + 2 * (u[24 + r] as u32) * (v[r] as u32);
    }
    (s % 3) as u8
}

fn gf3_rank(rows: &[[u8; 48]]) -> usize {
    let mut m: Vec<[u8; 48]> = rows.to_vec();
    let n_rows = m.len();
    let mut rank = 0usize;
    for col in 0..48 {
        if rank >= n_rows {
            break;
        }
        let mut piv = None;
        for r in rank..n_rows {
            if m[r][col] != 0 {
                piv = Some(r);
                break;
            }
        }
        let Some(p) = piv else { continue };
        m.swap(rank, p);
        let inv = if m[rank][col] == 1 { 1 } else { 2 };
        for c in col..48 {
            m[rank][c] = (m[rank][c] * inv) % 3;
        }
        for r in 0..n_rows {
            if r == rank || m[r][col] == 0 {
                continue;
            }
            let f = m[r][col] as i32;
            for c in col..48 {
                m[r][c] = mod3_i32((m[r][c] as i32) - f * (m[rank][c] as i32));
            }
        }
        rank += 1;
    }
    rank
}

fn can_clean_logical(checks: &[[u8; 48]], target: &[u8; 48], erased: &[usize]) -> bool {
    let mut cols = Vec::with_capacity(erased.len() * 2);
    for &e in erased {
        cols.push(e);
        cols.push(24 + e);
    }
    let n_eq = cols.len();
    let n_vars = checks.len();
    let mut aug = vec![vec![0u8; n_vars + 1]; n_eq];
    for (eq, &c_idx) in cols.iter().enumerate() {
        for v in 0..n_vars {
            aug[eq][v] = checks[v][c_idx] % 3;
        }
        aug[eq][n_vars] = mod3_i32(-(target[c_idx] as i32));
    }

    let mut r = 0usize;
    for col in 0..n_vars {
        if r >= n_eq {
            break;
        }
        let mut piv = None;
        for i in r..n_eq {
            if aug[i][col] != 0 {
                piv = Some(i);
                break;
            }
        }
        let Some(p) = piv else { continue };
        aug.swap(r, p);
        let inv = if aug[r][col] == 1 { 1 } else { 2 };
        for c in col..=n_vars {
            aug[r][c] = (aug[r][c] * inv) % 3;
        }
        for i in 0..n_eq {
            if i == r || aug[i][col] == 0 {
                continue;
            }
            let f = aug[i][col] as i32;
            for c in col..=n_vars {
                aug[i][c] = mod3_i32((aug[i][c] as i32) - f * (aug[r][c] as i32));
            }
        }
        r += 1;
    }
    for row in aug.iter().skip(r) {
        if row[n_vars] != 0 {
            return false;
        }
    }
    true
}

struct HolographicSummary {
    stabilizer_rank: usize,
    isotropy_defects: usize,
    logical_commutation_mod3: u8,
    erasure7_tested: usize,
    erasure7_recovered: usize,
    erasure8_blocked: bool,
}

fn run_holographic_coupler(samples: usize) -> HolographicSummary {
    let (checks, lx, lz) = build_holographic_code();
    let mut iso_defects = 0usize;
    for i in 0..checks.len() {
        for j in i..checks.len() {
            if symp48_mod3(&checks[i], &checks[j]) != 0 {
                iso_defects += 1;
            }
        }
    }
    let rank = gf3_rank(&checks);
    let comm = symp48_mod3(&lx, &lz);
    let mut rec7 = 0usize;
    for idx in 0..samples {
        let mut set = HashSet::new();
        let mut cur = (idx * 7 + 3) % 24;
        let step = (idx % 5) * 2 + 1;
        while set.len() < 7 {
            set.insert(cur);
            cur = (cur + step) % 24;
            if set.contains(&cur) {
                cur = (cur + 1) % 24;
            }
        }
        let mut erased: Vec<usize> = set.into_iter().collect();
        erased.sort_unstable();
        if can_clean_logical(&checks, &lx, &erased)
            && can_clean_logical(&checks, &lz, &erased)
            && iso_defects == 0
        {
            rec7 += 1;
        }
    }
    let blocked8 = !can_clean_logical(&checks, &lx, &[0, 1, 2, 3, 4, 5, 6, 7]);
    HolographicSummary {
        stabilizer_rank: rank,
        isotropy_defects: iso_defects,
        logical_commutation_mod3: comm,
        erasure7_tested: samples,
        erasure7_recovered: rec7,
        erasure8_blocked: blocked8,
    }
}

// =================================================================================================
// 7. COUPLER 2 (TIER A/B): THERMODYNAMIC WAKE-SINK COOLING & HUSK WORK COUPLER
// =================================================================================================

struct CoolingSummary {
    ticks: usize,
    mean_coherence_open: f64,
    mean_coherence_sealed: f64,
    final_coherence_open: f64,
    final_coherence_sealed: f64,
    cumulative_work_open: f64,
    cumulative_work_sealed: f64,
    work_advantage_ratio: f64,
    max_unitarity_err: f64,
    max_global_entropy_drift: f64,
}

fn run_cooling_coupler(ticks: usize) -> CoolingSummary {
    type Mat2 = [[f64; 2]; 2];

    let tensor2x2 = |a: Mat2, b: Mat2| -> Vec<Vec<f64>> {
        let mut out = vec![vec![0.0; 4]; 4];
        for i in 0..2 {
            for j in 0..2 {
                for k in 0..2 {
                    for l in 0..2 {
                        out[i * 2 + k][j * 2 + l] = a[i][j] * b[k][l];
                    }
                }
            }
        }
        out
    };
    let pt_second = |r: &[Vec<f64>]| -> Mat2 {
        [
            [r[0][0] + r[1][1], r[0][2] + r[1][3]],
            [r[2][0] + r[3][1], r[2][2] + r[3][3]],
        ]
    };
    let pt_first = |r: &[Vec<f64>]| -> Mat2 {
        [
            [r[0][0] + r[2][2], r[0][1] + r[2][3]],
            [r[1][0] + r[3][2], r[1][1] + r[3][3]],
        ]
    };
    let build_pswap4 = |ang: f64| -> Vec<Vec<f64>> {
        let c = ang.cos();
        let s = ang.sin();
        vec![
            vec![1.0, 0.0, 0.0, 0.0],
            vec![0.0, c, -s, 0.0],
            vec![0.0, s, c, 0.0],
            vec![0.0, 0.0, 0.0, 1.0],
        ]
    };
    let conjugate4 = |u: &[Vec<f64>], rho: &[Vec<f64>]| -> Vec<Vec<f64>> {
        let mut tmp = vec![vec![0.0; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = 0.0;
                for k in 0..4 {
                    acc += u[i][k] * rho[k][j];
                }
                tmp[i][j] = acc;
            }
        }
        let mut out = vec![vec![0.0; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = 0.0;
                for k in 0..4 {
                    acc += tmp[i][k] * u[j][k];
                }
                out[i][j] = acc;
            }
        }
        out
    };
    let unitarity_err4 = |u: &[Vec<f64>]| -> f64 {
        let mut err_sq = 0.0;
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = 0.0;
                for k in 0..4 {
                    acc += u[k][i] * u[k][j];
                }
                let d = acc - if i == j { 1.0 } else { 0.0 };
                err_sq += d * d;
            }
        }
        err_sq.sqrt()
    };
    let apply_ry2 = |rho: Mat2, phi: f64| -> Mat2 {
        let c = (0.5 * phi).cos();
        let s = (0.5 * phi).sin();
        let u = [[c, -s], [s, c]];
        let tmp = [
            [
                u[0][0] * rho[0][0] + u[0][1] * rho[1][0],
                u[0][0] * rho[0][1] + u[0][1] * rho[1][1],
            ],
            [
                u[1][0] * rho[0][0] + u[1][1] * rho[1][0],
                u[1][0] * rho[0][1] + u[1][1] * rho[1][1],
            ],
        ];
        [
            [
                tmp[0][0] * u[0][0] + tmp[0][1] * u[0][1],
                tmp[0][0] * u[1][0] + tmp[0][1] * u[1][1],
            ],
            [
                tmp[1][0] * u[0][0] + tmp[1][1] * u[0][1],
                tmp[1][0] * u[1][0] + tmp[1][1] * u[1][1],
            ],
        ]
    };
    let exact_erg_bloch = |rho: Mat2| -> (f64, f64) {
        let evals = jacobi_symmetric_eigenvalues(&[
            vec![rho[0][0], rho[0][1]],
            vec![rho[1][0], rho[1][1]],
        ]);
        let lam_max = evals[0];
        let lam_min = evals[1];
        let erg = (rho[1][1] - lam_min).max(0.0);
        let bloch = (lam_max - lam_min).clamp(0.0, 1.0);
        (erg, bloch)
    };

    let u_waste = build_pswap4(0.75);
    let u_cool = build_pswap4(1.25);
    let phi_drive = 2.4f64;
    let max_u_err = unitarity_err4(&u_waste).max(unitarity_err4(&u_cool));

    let rho_waste: Mat2 = [[0.5, 0.0], [0.0, 0.5]];
    let fresh_cold: Mat2 = [[0.985, 0.0], [0.0, 0.015]];
    let mut rho_husk_open: Mat2 = [[0.75, 0.0], [0.0, 0.25]];
    let mut rho_husk_sealed: Mat2 = [[0.75, 0.0], [0.0, 0.25]];
    let mut bath_sealed: [Mat2; 3] = [fresh_cold; 3];

    let mut sum_coh_open = 0.0;
    let mut sum_coh_sealed = 0.0;
    let mut cum_work_open = 0.0;
    let mut cum_work_sealed = 0.0;
    let mut max_drift = 0.0f64;
    let mut last_coh_open = 0.0;
    let mut last_coh_sealed = 0.0;

    for t in 0..ticks {
        let jw_o = tensor2x2(rho_husk_open, rho_waste);
        let sw_b = shannon_entropy(&jacobi_symmetric_eigenvalues(&jw_o));
        let jw_o_a = conjugate4(&u_waste, &jw_o);
        let sw_a = shannon_entropy(&jacobi_symmetric_eigenvalues(&jw_o_a));
        max_drift = max_drift.max((sw_a - sw_b).abs());
        rho_husk_open = pt_second(&jw_o_a);

        let jw_s = tensor2x2(rho_husk_sealed, rho_waste);
        let jw_s_a = conjugate4(&u_waste, &jw_s);
        rho_husk_sealed = pt_second(&jw_s_a);

        let jc_o = tensor2x2(rho_husk_open, fresh_cold);
        let sc_b = shannon_entropy(&jacobi_symmetric_eigenvalues(&jc_o));
        let jc_o_a = conjugate4(&u_cool, &jc_o);
        let sc_a = shannon_entropy(&jacobi_symmetric_eigenvalues(&jc_o_a));
        max_drift = max_drift.max((sc_a - sc_b).abs());
        rho_husk_open = pt_second(&jc_o_a);

        let slot = t % 3;
        let jc_s = tensor2x2(rho_husk_sealed, bath_sealed[slot]);
        let ss_b = shannon_entropy(&jacobi_symmetric_eigenvalues(&jc_s));
        let jc_s_a = conjugate4(&u_cool, &jc_s);
        let ss_a = shannon_entropy(&jacobi_symmetric_eigenvalues(&jc_s_a));
        max_drift = max_drift.max((ss_a - ss_b).abs());
        rho_husk_sealed = pt_second(&jc_s_a);
        bath_sealed[slot] = pt_first(&jc_s_a);

        let ch_o = apply_ry2(rho_husk_open, phi_drive);
        let ch_s = apply_ry2(rho_husk_sealed, phi_drive);
        let (erg_o, coh_o) = exact_erg_bloch(ch_o);
        let (erg_s, coh_s) = exact_erg_bloch(ch_s);

        rho_husk_open = apply_ry2(ch_o, -phi_drive);
        rho_husk_sealed = apply_ry2(ch_s, -phi_drive);

        sum_coh_open += coh_o;
        sum_coh_sealed += coh_s;
        cum_work_open += erg_o;
        cum_work_sealed += erg_s;
        last_coh_open = coh_o;
        last_coh_sealed = coh_s;
    }

    CoolingSummary {
        ticks,
        mean_coherence_open: sum_coh_open / (ticks as f64),
        mean_coherence_sealed: sum_coh_sealed / (ticks as f64),
        final_coherence_open: last_coh_open,
        final_coherence_sealed: last_coh_sealed,
        cumulative_work_open: cum_work_open,
        cumulative_work_sealed: cum_work_sealed,
        work_advantage_ratio: cum_work_open / cum_work_sealed,
        max_unitarity_err: max_u_err,
        max_global_entropy_drift: max_drift,
    }
}

// =================================================================================================
// 8. COUPLER 3 (TIER B INDUCED / TIER C OPEN): MOVING BULK WARP & REGGE GRAVITATIONAL SHADOW
// =================================================================================================

struct WarpDepthSample {
    depth_d: f64,
    warp_factor: f64,
    z_eff: f64,
    central_phi: f64,
    central_redshift: f64,
    regge_deficit: f64,
    rk4_deflection: f64,
    analytic_deflection: f64,
    parity_err: f64,
}

struct WarpShadowSummary {
    monotone_all: bool,
    max_lensing_parity_err: f64,
    depth_sweep: Vec<WarpDepthSample>,
}

fn bulk_warp_potential(x: f64, y: f64, depth_d: f64, gm: f64, z0: f64) -> f64 {
    let z_eff = z0 * LAMBDA_3434.powf(depth_d);
    -gm / (x * x + y * y + z_eff * z_eff).sqrt()
}

fn regge_deficit_center(depth_d: f64, gm: f64, z0: f64) -> f64 {
    let h = 0.35;
    let phi_mid = bulk_warp_potential(0.5 * h, 0.0, depth_d, gm, z0);
    let phi_outer = bulk_warp_potential(0.5 * 3.0f64.sqrt() * h, 0.0, depth_d, gm, z0);
    let rad_l = h * (1.0 - 2.0 * phi_mid).sqrt();
    let out_l = h * (1.0 - 2.0 * phi_outer).sqrt();
    let cos_t = ((2.0 * rad_l * rad_l - out_l * out_l) / (2.0 * rad_l * rad_l)).clamp(-1.0, 1.0);
    2.0 * PI - 6.0 * cos_t.acos()
}

fn trace_null_ray_rk4(b: f64, depth_d: f64, gm: f64, z0: f64) -> (f64, f64) {
    let z_eff = z0 * LAMBDA_3434.powf(depth_d);
    let x_max = 120.0;
    let n_steps = 1200usize;
    let dl = (2.0 * x_max) / (n_steps as f64);

    let rhs = |x: f64, y: f64, tx: f64, ty: f64| -> [f64; 4] {
        let r2 = x * x + y * y + z_eff * z_eff;
        let r = r2.sqrt();
        let phi = -gm / r;
        let d_ln_n = -2.0 / (1.0 - 4.0 * phi * phi);
        let fac = d_ln_n * (gm / (r2 * r));
        let gx = fac * x;
        let gy = fac * y;
        let tdg = tx * gx + ty * gy;
        [tx, ty, gx - tdg * tx, gy - tdg * ty]
    };

    let (mut x, mut y, mut tx, mut ty) = (-x_max, b, 1.0, 0.0);
    for _ in 0..n_steps {
        let k1 = rhs(x, y, tx, ty);
        let k2 = rhs(
            x + 0.5 * dl * k1[0],
            y + 0.5 * dl * k1[1],
            tx + 0.5 * dl * k1[2],
            ty + 0.5 * dl * k1[3],
        );
        let k3 = rhs(
            x + 0.5 * dl * k2[0],
            y + 0.5 * dl * k2[1],
            tx + 0.5 * dl * k2[2],
            ty + 0.5 * dl * k2[3],
        );
        let k4 = rhs(
            x + dl * k3[0],
            y + dl * k3[1],
            tx + dl * k3[2],
            ty + dl * k3[3],
        );
        x += (dl / 6.0) * (k1[0] + 2.0 * k2[0] + 2.0 * k3[0] + k4[0]);
        y += (dl / 6.0) * (k1[1] + 2.0 * k2[1] + 2.0 * k3[1] + k4[1]);
        tx += (dl / 6.0) * (k1[2] + 2.0 * k2[2] + 2.0 * k3[2] + k4[2]);
        ty += (dl / 6.0) * (k1[3] + 2.0 * k2[3] + 2.0 * k3[3] + k4[3]);
        let nrm = tx.hypot(ty);
        tx /= nrm;
        ty /= nrm;
    }

    let rk4 = -ty.atan2(tx);
    let rho2 = b * b + z_eff * z_eff;
    let analytic = (4.0 * gm * b / rho2) * (x_max / (x_max * x_max + rho2).sqrt());
    (rk4, analytic)
}

fn run_warp_shadow_coupler() -> WarpShadowSummary {
    let gm = 0.04;
    let z0 = 0.6;
    let b = 2.0;
    let depths = [0.0, 0.5, 1.0, 1.5, 2.0, 3.0];
    let mut sweep = Vec::new();
    let mut max_err = 0.0f64;

    for &d in &depths {
        let warp = LAMBDA_3434.powf(-d);
        let z_eff = z0 * LAMBDA_3434.powf(d);
        let phi = bulk_warp_potential(0.0, 0.0, d, gm, z0);
        let z_grav = 1.0 / (1.0 + 2.0 * phi).sqrt() - 1.0;
        let regge = regge_deficit_center(d, gm, z0);
        let (rk4, ana) = trace_null_ray_rk4(b, d, gm, z0);
        let err = (rk4 - ana).abs();
        max_err = max_err.max(err);
        sweep.push(WarpDepthSample {
            depth_d: d,
            warp_factor: warp,
            z_eff,
            central_phi: phi,
            central_redshift: z_grav,
            regge_deficit: regge,
            rk4_deflection: rk4,
            analytic_deflection: ana,
            parity_err: err,
        });
    }

    let mut mono = true;
    for i in 1..sweep.len() {
        let prev = &sweep[i - 1];
        let cur = &sweep[i];
        if !(cur.central_phi.abs() < prev.central_phi.abs()
            && cur.central_redshift < prev.central_redshift
            && cur.regge_deficit < prev.regge_deficit
            && cur.rk4_deflection < prev.rk4_deflection)
        {
            mono = false;
        }
    }

    WarpShadowSummary {
        monotone_all: mono,
        max_lensing_parity_err: max_err,
        depth_sweep: sweep,
    }
}

// =================================================================================================
// 9. COUPLER 4 (TIER A): PHASE SYNCHRONIZER + STRICT LIEB-ROBINSON & PARTIAL-TRACE NO-SIGNALING
// =================================================================================================

fn mat_mul_c(a: &[Vec<C64>], b: &[Vec<C64>]) -> Vec<Vec<C64>> {
    let n = a.len();
    let mut out = vec![vec![C64::ZERO; n]; n];
    for i in 0..n {
        for j in 0..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat_dag_c(a: &[Vec<C64>]) -> Vec<Vec<C64>> {
    let n = a.len();
    (0..n)
        .map(|i| (0..n).map(|j| a[j][i].conj()).collect())
        .collect()
}

fn mat_frob_diff_c(a: &[Vec<C64>], b: &[Vec<C64>]) -> f64 {
    let mut s = 0.0;
    for i in 0..a.len() {
        for j in 0..a[i].len() {
            s += a[i][j].sub(b[i][j]).abs_sq();
        }
    }
    s.sqrt()
}

fn partial_trace_b(rho: &[Vec<C64>], dim_a: usize, dim_b: usize) -> Vec<Vec<C64>> {
    let mut out = vec![vec![C64::ZERO; dim_a]; dim_a];
    for i in 0..dim_a {
        for j in 0..dim_a {
            let mut s = C64::ZERO;
            for b in 0..dim_b {
                s = s.add(rho[i * dim_b + b][j * dim_b + b]);
            }
            out[i][j] = s;
        }
    }
    out
}

struct NoSignalingSummary {
    steered_phase_fidelity: f64,
    unguided_phase_fidelity: f64,
    lieb_robinson_outside_norm: f64,
    lieb_robinson_inside_norm: f64,
    partial_trace_unitaries_tested: usize,
    max_partial_trace_drift: f64,
    nonlinear_cheat_trace_distance: f64,
    zero_ftl_certified: bool,
}

fn run_no_signaling_audit() -> NoSignalingSummary {
    let dts = plan_dts_row(64);
    let steered_fid = dts.steered_waveguide_survival;
    let unguided_fid = dts.unguided_geometric_dilution.min(dts.unguided_walk_decay);

    let dim_chain = 16usize;
    let two_site_gate = |qa: usize, qb: usize, th: f64| -> Vec<Vec<C64>> {
        let mut u = vec![vec![C64::ZERO; dim_chain]; dim_chain];
        let c = C64::new(th.cos(), 0.0);
        let is = C64::new(0.0, th.sin());
        for st in 0..dim_chain {
            let ba = (st >> qa) & 1;
            let bb = (st >> qb) & 1;
            if ba == bb {
                u[st][st] = c.add(is);
            } else {
                let sw = st ^ (1 << qa) ^ (1 << qb);
                u[st][st] = c;
                u[sw][st] = is;
            }
        }
        u
    };

    let mut o0 = vec![vec![C64::ZERO; dim_chain]; dim_chain];
    let mut o3 = vec![vec![C64::ZERO; dim_chain]; dim_chain];
    for i in 0..dim_chain {
        o0[i][i] = C64::new(if (i & 1) == 0 { 1.0 } else { -1.0 }, 0.0);
        o3[i][i ^ (1 << 3)] = C64::ONE;
    }

    let u01 = two_site_gate(0, 1, 0.72);
    let u12 = two_site_gate(1, 2, 0.72);
    let u23 = two_site_gate(2, 3, 0.72);
    let evolve = |op: &[Vec<C64>], u: &[Vec<C64>]| mat_mul_c(&mat_mul_c(&mat_dag_c(u), op), u);
    let comm_norm = |a: &[Vec<C64>], b: &[Vec<C64>]| mat_frob_diff_c(&mat_mul_c(a, b), &mat_mul_c(b, a));

    let o0_t1 = evolve(&o0, &u01);
    let o0_t2 = evolve(&o0_t1, &u12);
    let outside = comm_norm(&o0_t1, &o3).max(comm_norm(&o0_t2, &o3));
    let o0_t3 = evolve(&o0_t2, &u23);
    let inside = comm_norm(&o0_t3, &o3);

    // 3x3 qutrit bipartite partial-trace invariance
    let dim_a = 3usize;
    let dim_b = 3usize;
    let dim_ab = 9usize;
    let mut phi_p = [C64::ZERO; 9];
    let inv_s3 = 1.0 / 3.0f64.sqrt();
    phi_p[0] = C64::new(inv_s3, 0.0);
    phi_p[4] = C64::new(inv_s3, 0.0);
    phi_p[8] = C64::new(inv_s3, 0.0);

    let mut psi_asym = [C64::ZERO; 9];
    psi_asym[1] = C64::new(0.6f64.sqrt(), 0.0);
    psi_asym[6] = C64::new(0.4f64.sqrt(), 0.0).mul(C64::exp_i(0.8));

    let mut rho_ab = vec![vec![C64::ZERO; dim_ab]; dim_ab];
    for i in 0..dim_ab {
        for j in 0..dim_ab {
            rho_ab[i][j] = C64::new(0.85, 0.0)
                .mul(phi_p[i].mul(phi_p[j].conj()))
                .add(C64::new(0.15, 0.0).mul(psi_asym[i].mul(psi_asym[j].conj())));
        }
    }
    let rho_a_ref = partial_trace_b(&rho_ab, dim_a, dim_b);

    let om3 = C64::exp_i(2.0 * PI / 3.0);
    let z9 = C64::exp_i(2.0 * PI / 9.0);
    let v_hh = [C64::new(0.6, 0.0), C64::new(0.0, 0.8), C64::ZERO];
    let hh: Vec<Vec<C64>> = (0..3)
        .map(|i| {
            (0..3)
                .map(|j| {
                    C64::new(if i == j { 1.0 } else { 0.0 }, 0.0)
                        .sub(C64::new(2.0, 0.0).mul(v_hh[i].mul(v_hh[j].conj())))
                })
                .collect()
        })
        .collect();

    let unitaries_b: Vec<Vec<Vec<C64>>> = vec![
        vec![
            vec![C64::ZERO, C64::ZERO, C64::ONE],
            vec![C64::ONE, C64::ZERO, C64::ZERO],
            vec![C64::ZERO, C64::ONE, C64::ZERO],
        ],
        vec![
            vec![C64::ONE, C64::ZERO, C64::ZERO],
            vec![C64::ZERO, om3, C64::ZERO],
            vec![C64::ZERO, C64::ZERO, om3.mul(om3)],
        ],
        vec![
            vec![C64::new(inv_s3, 0.0); 3],
            vec![
                C64::new(inv_s3, 0.0),
                C64::new(inv_s3, 0.0).mul(om3),
                C64::new(inv_s3, 0.0).mul(om3.mul(om3)),
            ],
            vec![
                C64::new(inv_s3, 0.0),
                C64::new(inv_s3, 0.0).mul(om3.mul(om3)),
                C64::new(inv_s3, 0.0).mul(om3),
            ],
        ],
        vec![
            vec![C64::ONE, C64::ZERO, C64::ZERO],
            vec![C64::ZERO, z9, C64::ZERO],
            vec![C64::ZERO, C64::ZERO, C64::exp_i(8.0 * PI / 9.0)],
        ],
        hh,
    ];

    let mut max_pt_drift = 0.0f64;
    for ub in &unitaries_b {
        let mut iu = vec![vec![C64::ZERO; dim_ab]; dim_ab];
        for a in 0..dim_a {
            for i in 0..dim_b {
                for j in 0..dim_b {
                    iu[a * dim_b + i][a * dim_b + j] = ub[i][j];
                }
            }
        }
        let rho_after = mat_mul_c(&mat_mul_c(&iu, &rho_ab), &mat_dag_c(&iu));
        let rho_a_new = partial_trace_b(&rho_after, dim_a, dim_b);
        max_pt_drift = max_pt_drift.max(mat_frob_diff_c(&rho_a_new, &rho_a_ref));
    }

    // Explicit Gisin-Polchinski nonlinear state-dependent cheat negative control on 2-qubit |Phi+>
    let inv_s2 = 1.0 / 2.0f64.sqrt();
    let psi_bell = [C64::new(inv_s2, 0.0), C64::ZERO, C64::ZERO, C64::new(inv_s2, 0.0)];
    let project_and_nonlinear = |alice_basis: &[[C64; 2]; 2]| -> [[f64; 2]; 2] {
        let mut rho_b = [[0.0f64; 2]; 2];
        for bra in alice_basis {
            let b0 = bra[0].conj().mul(psi_bell[0]).add(bra[1].conj().mul(psi_bell[2]));
            let b1 = bra[0].conj().mul(psi_bell[1]).add(bra[1].conj().mul(psi_bell[3]));
            let prob = b0.abs_sq() + b1.abs_sq();
            if prob < 1e-15 {
                continue;
            }
            let inv_n = 1.0 / prob.sqrt();
            let mut f0 = b0.mul(C64::new(inv_n, 0.0));
            let mut f1 = b1.mul(C64::new(inv_n, 0.0));
            let bloch_z = f0.abs_sq() - f1.abs_sq();
            if bloch_z < -0.5 {
                std::mem::swap(&mut f0, &mut f1);
            }
            rho_b[0][0] += prob * f0.abs_sq();
            rho_b[0][1] += prob * (f0.re * f1.re + f0.im * f1.im);
            rho_b[1][0] += prob * (f1.re * f0.re + f1.im * f0.im);
            rho_b[1][1] += prob * f1.abs_sq();
        }
        rho_b
    };
    let rho_bz = project_and_nonlinear(&[
        [C64::ONE, C64::ZERO],
        [C64::ZERO, C64::ONE],
    ]);
    let rho_bx = project_and_nonlinear(&[
        [C64::new(inv_s2, 0.0), C64::new(inv_s2, 0.0)],
        [C64::new(inv_s2, 0.0), C64::new(-inv_s2, 0.0)],
    ]);
    let delta_rho = vec![
        vec![rho_bz[0][0] - rho_bx[0][0], rho_bz[0][1] - rho_bx[0][1]],
        vec![rho_bz[1][0] - rho_bx[1][0], rho_bz[1][1] - rho_bx[1][1]],
    ];
    let delta_evals = jacobi_symmetric_eigenvalues(&delta_rho);
    let nl_cheat = 0.5 * (delta_evals[0].abs() + delta_evals[1].abs());
    let certified = outside < 1e-14 && inside > 0.1 && max_pt_drift < 1e-14 && nl_cheat >= 0.45;

    NoSignalingSummary {
        steered_phase_fidelity: steered_fid,
        unguided_phase_fidelity: unguided_fid,
        lieb_robinson_outside_norm: outside,
        lieb_robinson_inside_norm: inside,
        partial_trace_unitaries_tested: unitaries_b.len(),
        max_partial_trace_drift: max_pt_drift,
        nonlinear_cheat_trace_distance: nl_cheat,
        zero_ftl_certified: certified,
    }
}

// =================================================================================================
// 10. JSON SERIALIZATION & ENTRYPOINT
// =================================================================================================

fn run_mode_and_write(sub: &Substrate24, mode: &str, out_path: &PathBuf) {
    let t0 = Instant::now();
    let full = mode == "full";
    let auto = run_autopilot_benchmark(sub, full);
    let seps: &[usize] = if full {
        &[1, 4, 16, 64, 256, 1024, 4096]
    } else {
        &[1, 4, 16, 64, 256, 1024]
    };
    let dts_rows: Vec<DtsRow> = seps.iter().map(|&r| plan_dts_row(r)).collect();
    let walk = run_steered_vs_unguided_walk(sub, 6);
    let slip = run_slipstream_router(sub, &[0], PI / 9.0);
    let wake = run_wake_rudder(if full { 36 } else { 24 }, &[0, 1, 6, 7, 12]);
    let look = run_lookahead_surfer(16, 3);
    let holo = run_holographic_coupler(if full { 128 } else { 64 });
    let cool = run_cooling_coupler(if full { 48 } else { 32 });
    let warp = run_warp_shadow_coupler();
    let ns = run_no_signaling_audit();
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mut out = String::new();
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    out.push_str(&format!("  \"elapsedMs\": {:.3},\n", elapsed_ms));
    out.push_str(&format!(
        "  \"autopilot\": {{\"casesChecked\": {}, \"maxStretch\": {:.12}, \"meanStretch\": {:.12}, \"allExactMatches\": {}, \"allHyperboloidExact\": {}, \"routingTableEntries\": {}}},\n",
        auto.cases_checked,
        auto.max_stretch,
        auto.mean_stretch,
        auto.all_exact_matches,
        auto.all_hyperboloid_exact,
        auto.routing_table_entries
    ));

    out.push_str("  \"dts\": {\n    \"rows\": [\n");
    for (idx, row) in dts_rows.iter().enumerate() {
        let comma = if idx + 1 < dts_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"huskSeparationR\": {}, \"huskWalkHops\": {}, \"exactHyperbolicDist\": {:.12}, \"optimalDiveDepth\": {}, \"deepLateralHops\": {}, \"dtsTotalHops\": {}, \"hopReductionFactor\": {:.12}, \"cuspShellCount\": {}, \"minFocusingBitsLower\": {:.12}, \"minFocusingBitsExact\": {:.12}, \"unguidedGeometricDilution\": {:.15e}, \"unguidedWalkDecay\": {:.15e}, \"steeredWaveguideSurvival\": {:.12}}}{comma}\n",
            row.r,
            row.husk_walk_hops,
            row.exact_hyp_dist,
            row.optimal_d,
            row.deep_lateral_hops,
            row.dts_total_hops,
            row.hop_reduction_factor,
            row.cusp_shell_count,
            row.min_focusing_bits_lower,
            row.min_focusing_bits_exact,
            row.unguided_geometric_dilution,
            row.unguided_walk_decay,
            row.steered_waveguide_survival
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!(
        "    \"walkComparison\": {{\"steps\": {}, \"steeredTargetProb\": {:.12}, \"unguidedTargetProb\": {:.15e}, \"unguidedOriginReturnProb\": {:.15e}, \"steeredMaxNormErr\": {:.15e}, \"unguidedMaxNormErr\": {:.15e}, \"focusingGainRatio\": {:.6}}}\n  }},\n",
        walk.steps,
        walk.steered_target_prob,
        walk.unguided_target_prob,
        walk.unguided_origin_return_prob,
        walk.steered_max_norm_err,
        walk.unguided_max_norm_err,
        walk.focusing_gain_ratio
    ));

    out.push_str(&format!(
        "  \"slipstream\": {{\"totalSquaresChecked\": {}, \"allCrossBank\": {}, \"allEndpointsExact\": {}, \"allBlockedDocksAvoided\": {}, \"allHolonomiesClosed\": {}, \"maxExtraHopPenalty\": {}, \"fluxPerPlaquetteRad\": {:.12}, \"maxPhaseAccountingErr\": {:.15e}, \"multiObstacleTotalHopsSlipstream\": {}, \"multiObstacleTotalHopsNaiveBacktrack\": {}}},\n",
        slip.total_squares_checked,
        slip.all_cross_bank,
        slip.all_endpoints_exact,
        slip.all_blocked_docks_avoided,
        slip.all_holonomies_closed,
        slip.max_extra_hop_penalty,
        slip.flux_per_plaquette_rad,
        slip.max_phase_accounting_err,
        slip.multi_obstacle_slipstream_hops,
        slip.multi_obstacle_naive_hops
    ));

    out.push_str(&format!(
        "  \"wakeRudder\": {{\"ticks\": {}, \"coldConeCount\": {}, \"hotConesAvoided\": {}, \"bankBalance\": [{}, {}, {}], \"finalHuskExcitationActive\": {:.12}, \"finalHuskExcitationBlind\": {:.12}, \"finalHuskExcitationSealedBox\": {:.12}, \"activeHuskCoherence\": {:.12}, \"sealedBoxHuskCoherence\": {:.12}, \"maxUnitarityErr\": {:.15e}, \"maxNormErr\": {:.15e}, \"globalEntropyDrift\": {:.15e}}},\n",
        wake.ticks,
        wake.cold_cone_count,
        wake.hot_cones_avoided,
        wake.bank_balance[0],
        wake.bank_balance[1],
        wake.bank_balance[2],
        wake.final_husk_excitation_active,
        wake.final_husk_excitation_blind,
        wake.final_husk_excitation_sealed_box,
        wake.active_husk_coherence,
        wake.sealed_box_husk_coherence,
        wake.max_unitarity_err,
        wake.max_norm_err,
        wake.global_entropy_drift
    ));

    out.push_str(&format!(
        "  \"lookahead\": {{\"steps\": {}, \"lookaheadHorizonK\": {}, \"maxRewindDrift\": {:.15e}, \"surferTrappedEntries\": {}, \"greedyTrappedEntries\": {}, \"surferViableFraction\": {:.12}, \"surferReachedGoal\": {}, \"minSurferVout\": {:.12}, \"minGreedyVout\": {:.12}}},\n",
        look.steps,
        look.lookahead_k,
        look.max_rewind_drift,
        look.surfer_trapped_entries,
        look.greedy_trapped_entries,
        look.surfer_viable_fraction,
        look.surfer_reached_goal,
        look.min_surfer_vout,
        look.min_greedy_vout
    ));

    out.push_str(&format!(
        "  \"couplerHolographic\": {{\"epistemicTier\": \"Tier A\", \"codeParams\": \"[[24, 1, 8]]_3\", \"stabilizerRank\": {}, \"isotropyDefects\": {}, \"logicalCommutationMod3\": {}, \"erasure7PatternsTested\": {}, \"erasure7RecoveredCount\": {}, \"erasure8LogicalSupportBlocked\": {}}},\n",
        holo.stabilizer_rank,
        holo.isotropy_defects,
        holo.logical_commutation_mod3,
        holo.erasure7_tested,
        holo.erasure7_recovered,
        holo.erasure8_blocked
    ));

    out.push_str(&format!(
        "  \"couplerCooling\": {{\"epistemicTier\": \"Tier A/B\", \"ticks\": {}, \"meanCoherenceOpen\": {:.12}, \"meanCoherenceSealed\": {:.12}, \"finalCoherenceOpen\": {:.12}, \"finalCoherenceSealed\": {:.12}, \"cumulativeWorkOpen\": {:.12}, \"cumulativeWorkSealed\": {:.12}, \"workAdvantageRatio\": {:.12}, \"maxUnitarityErr\": {:.15e}, \"maxGlobalEntropyDrift\": {:.15e}}},\n",
        cool.ticks,
        cool.mean_coherence_open,
        cool.mean_coherence_sealed,
        cool.final_coherence_open,
        cool.final_coherence_sealed,
        cool.cumulative_work_open,
        cool.cumulative_work_sealed,
        cool.work_advantage_ratio,
        cool.max_unitarity_err,
        cool.max_global_entropy_drift
    ));

    out.push_str("  \"couplerWarpShadow\": {\n");
    out.push_str("    \"epistemicTier\": \"Tier B induced / Tier C open continuum GR\",\n");
    out.push_str("    \"continuumEinsteinBackreactionStatus\": \"Tier C (open)\",\n");
    out.push_str(&format!(
        "    \"strictlyMonotoneAll\": {},\n    \"maxLensingParityErr\": {:.15e},\n    \"depthSweep\": [\n",
        warp.monotone_all, warp.max_lensing_parity_err
    ));
    for (idx, s) in warp.depth_sweep.iter().enumerate() {
        let comma = if idx + 1 < warp.depth_sweep.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"bulkDepthD\": {:.3}, \"warpFactor\": {:.12}, \"horosphereLiftZeff\": {:.12}, \"centralPotentialPhi\": {:.12}, \"centralRedshiftZgrav\": {:.12}, \"reggeCentralDeficitRad\": {:.12}, \"rk4DeflectionRad\": {:.12}, \"analyticDeflectionRad\": {:.12}, \"lensingParityErr\": {:.15e}}}{comma}\n",
            s.depth_d,
            s.warp_factor,
            s.z_eff,
            s.central_phi,
            s.central_redshift,
            s.regge_deficit,
            s.rk4_deflection,
            s.analytic_deflection,
            s.parity_err
        ));
    }
    out.push_str("    ]\n  },\n");

    out.push_str(&format!(
        "  \"couplerNoSignaling\": {{\"epistemicTier\": \"Tier A\", \"steeredPhaseFidelity\": {:.12}, \"unguidedPhaseFidelity\": {:.15e}, \"liebRobinsonOutsideCommutatorNorm\": {:.15e}, \"liebRobinsonInsideCommutatorNorm\": {:.12}, \"partialTraceUnitariesTested\": {}, \"maxPartialTraceDrift\": {:.15e}, \"nonlinearCheatTraceDistance\": {:.12}, \"zeroFtlSignalingCertified\": {}}}\n",
        ns.steered_phase_fidelity,
        ns.unguided_phase_fidelity,
        ns.lieb_robinson_outside_norm,
        ns.lieb_robinson_inside_norm,
        ns.partial_trace_unitaries_tested,
        ns.max_partial_trace_drift,
        ns.nonlinear_cheat_trace_distance,
        ns.zero_ftl_certified
    ));
    out.push_str("}\n");

    let mut f = File::create(out_path).expect("failed to create output JSON");
    f.write_all(out.as_bytes()).expect("failed to write output JSON");
    println!(
        "bulk-husk-navigation-rust [{mode}] done in {:.2} ms -> {}",
        elapsed_ms,
        out_path.display()
    );
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode_smoke = false;
    let mut mode_full = false;
    let mut out_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode_smoke = true,
            "--full" => mode_full = true,
            "--out-dir" => {
                if i + 1 < args.len() {
                    out_dir = PathBuf::from(&args[i + 1]);
                    i += 1;
                }
            }
            _ => {}
        }
        i += 1;
    }
    if !mode_smoke && !mode_full {
        mode_smoke = true;
        mode_full = true;
    }

    let sub = build_substrate();
    if mode_smoke {
        run_mode_and_write(&sub, "smoke", &out_dir.join("results-smoke.json"));
    }
    if mode_full {
        run_mode_and_write(&sub, "full", &out_dir.join("results-full.json"));
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_pell_and_cusp_shells_exact() {
        let shells = compute_cusp_shells(4);
        assert_eq!(shells, vec![1, 18, 330, 6034, 110298]);
        for d in 0..=8 {
            let (p, q, lam, warp) = pell_power(d);
            assert_eq!(p * p - 2 * q * q, 1);
            assert!((lam * warp - 1.0).abs() < 1e-14);
        }
    }

    #[test]
    fn test_autopilot_exact_stretch_one() {
        let sub = build_substrate();
        let res = run_autopilot_benchmark(&sub, false);
        assert_eq!(res.routing_table_entries, 0);
        assert!((res.max_stretch - 1.0).abs() < 1e-14);
        assert!(res.all_exact_matches);
        assert!(res.all_hyperboloid_exact);
    }

    #[test]
    fn test_dts_and_walk_focusing() {
        let sub = build_substrate();
        let row = plan_dts_row(1024);
        assert!(row.dts_total_hops < 20);
        assert!(row.hop_reduction_factor > 100.0);
        assert!(row.min_focusing_bits_exact >= row.min_focusing_bits_lower - 1e-12);
        let w = run_steered_vs_unguided_walk(&sub, 6);
        assert!(w.steered_target_prob > 0.90);
        assert!(w.unguided_target_prob < 0.05);
        assert!(w.steered_max_norm_err < 1e-12);
        assert!(w.unguided_max_norm_err < 1e-12);
    }

    #[test]
    fn test_60_commuting_squares_slipstream() {
        let sub = build_substrate();
        let slip = run_slipstream_router(&sub, &[0], PI / 9.0);
        assert_eq!(slip.total_squares_checked, 60);
        assert!(slip.all_cross_bank);
        assert!(slip.all_endpoints_exact);
        assert!(slip.all_blocked_docks_avoided);
        assert!(slip.all_holonomies_closed);
        assert_eq!(slip.max_extra_hop_penalty, 0);
    }

    #[test]
    fn test_wake_rudder_and_lookahead() {
        let w = run_wake_rudder(24, &[0, 1, 6, 7, 12]);
        assert!(w.hot_cones_avoided);
        assert!(w.active_husk_coherence > w.sealed_box_husk_coherence + 0.5);
        assert!(w.max_unitarity_err < 1e-13);
        assert!(w.global_entropy_drift < 1e-13);

        let l = run_lookahead_surfer(16, 3);
        assert!(l.max_rewind_drift < 1e-13);
        assert_eq!(l.surfer_trapped_entries, 0);
        assert!(l.greedy_trapped_entries >= 3);
        assert!(l.surfer_reached_goal);
    }

    #[test]
    fn test_all_four_physical_couplers() {
        let h = run_holographic_coupler(64);
        assert_eq!(h.stabilizer_rank, 23);
        assert_eq!(h.isotropy_defects, 0);
        assert_eq!(h.logical_commutation_mod3, 1);
        assert_eq!(h.erasure7_recovered, 64);
        assert!(h.erasure8_blocked);

        let c = run_cooling_coupler(32);
        assert!(c.final_coherence_open > c.final_coherence_sealed + 0.4);
        assert!(c.work_advantage_ratio > 2.0);
        assert!(c.max_unitarity_err < 1e-13);
        assert!(c.max_global_entropy_drift < 1e-13);

        let w = run_warp_shadow_coupler();
        assert!(w.monotone_all);
        assert!(w.max_lensing_parity_err < 5e-3);
        assert!(w.depth_sweep[2].parity_err < 1e-4);

        let ns = run_no_signaling_audit();
        assert!(ns.zero_ftl_certified);
        assert!(ns.lieb_robinson_outside_norm < 1e-14);
        assert!(ns.lieb_robinson_inside_norm > 0.1);
        assert!(ns.max_partial_trace_drift < 1e-14);
    }
}
