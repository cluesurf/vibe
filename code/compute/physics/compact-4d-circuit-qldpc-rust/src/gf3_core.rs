use std::collections::{BTreeMap, VecDeque};

// =================================================================================================
// 0. EXACT Z[phi] ARITHMETIC (phi^2 = phi + 1), DETERMINISTIC RNG, WILSON 95% CI
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Debug, Default)]
pub struct ZPhi {
    pub a: i64,
    pub b: i64,
}

impl ZPhi {
    pub const ZERO: ZPhi = ZPhi { a: 0, b: 0 };
    pub const ONE: ZPhi = ZPhi { a: 1, b: 0 };
    pub const PHI: ZPhi = ZPhi { a: 0, b: 1 };

    #[inline]
    pub const fn new(a: i64, b: i64) -> Self {
        Self { a, b }
    }

    #[inline]
    pub const fn neg(self) -> Self {
        Self {
            a: -self.a,
            b: -self.b,
        }
    }

    #[inline]
    pub const fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }

    #[inline]
    pub const fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }

    #[inline]
    pub const fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + self.b * o.b,
            b: self.a * o.b + self.b * o.a + self.b * o.b,
        }
    }

    #[inline]
    pub fn div2_exact(self) -> Self {
        assert!(self.a % 2 == 0 && self.b % 2 == 0, "div2_exact failed on {:?}", self);
        Self {
            a: self.a / 2,
            b: self.b / 2,
        }
    }

    #[inline]
    pub fn sign(self) -> i32 {
        let p = (2 * self.a + self.b) as i128;
        let q = self.b as i128;
        if p == 0 && q == 0 {
            return 0;
        }
        if p >= 0 && q >= 0 {
            return 1;
        }
        if p <= 0 && q <= 0 {
            return -1;
        }
        let p2 = p * p;
        let q5 = 5 * q * q;
        if p > 0 {
            if p2 > q5 {
                1
            } else if p2 < q5 {
                -1
            } else {
                0
            }
        } else if q5 > p2 {
            1
        } else if q5 < p2 {
            -1
        } else {
            0
        }
    }
}

pub type Vec4 = [ZPhi; 4];

pub fn v4_sub(u: Vec4, v: Vec4) -> Vec4 {
    [
        u[0].sub(v[0]),
        u[1].sub(v[1]),
        u[2].sub(v[2]),
        u[3].sub(v[3]),
    ]
}

pub fn v4_neg(u: Vec4) -> Vec4 {
    [u[0].neg(), u[1].neg(), u[2].neg(), u[3].neg()]
}

pub fn v4_scale(s: ZPhi, u: Vec4) -> Vec4 {
    [s.mul(u[0]), s.mul(u[1]), s.mul(u[2]), s.mul(u[3])]
}

pub fn v4_dot(u: Vec4, v: Vec4) -> ZPhi {
    u[0].mul(v[0])
        .add(u[1].mul(v[1]))
        .add(u[2].mul(v[2]))
        .add(u[3].mul(v[3]))
}

pub fn det4(r0: Vec4, r1: Vec4, r2: Vec4, r3: Vec4) -> ZPhi {
    let m01 = r0[0].mul(r1[1]).sub(r0[1].mul(r1[0]));
    let m02 = r0[0].mul(r1[2]).sub(r0[2].mul(r1[0]));
    let m03 = r0[0].mul(r1[3]).sub(r0[3].mul(r1[0]));
    let m12 = r0[1].mul(r1[2]).sub(r0[2].mul(r1[1]));
    let m13 = r0[1].mul(r1[3]).sub(r0[3].mul(r1[1]));
    let m23 = r0[2].mul(r1[3]).sub(r0[3].mul(r1[2]));

    let n23 = r2[2].mul(r3[3]).sub(r2[3].mul(r3[2]));
    let n13 = r2[1].mul(r3[3]).sub(r2[3].mul(r3[1]));
    let n12 = r2[1].mul(r3[2]).sub(r2[2].mul(r3[1]));
    let n03 = r2[0].mul(r3[3]).sub(r2[3].mul(r3[0]));
    let n02 = r2[0].mul(r3[2]).sub(r2[2].mul(r3[0]));
    let n01 = r2[0].mul(r3[1]).sub(r2[1].mul(r3[0]));

    m01.mul(n23)
        .sub(m02.mul(n13))
        .add(m03.mul(n12))
        .add(m12.mul(n03))
        .sub(m13.mul(n02))
        .add(m23.mul(n01))
}

#[inline]
pub fn splitmix64_mix(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
    z ^ (z >> 31)
}

#[derive(Clone)]
pub struct DetRng {
    state: u64,
}

impl DetRng {
    pub fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    /// Derive an independent, decorrelated SplitMix64 stream from `(base_seed, stream_id)` via
    /// double-mixed SplitMix64 finalization so adjacent stream IDs never share state offsets.
    pub fn from_stream(base_seed: u64, stream_id: u64) -> Self {
        let s = splitmix64_mix(
            base_seed
                ^ splitmix64_mix(
                    stream_id
                        .wrapping_add(1)
                        .wrapping_mul(0x9e3779b97f4a7c15)
                        .wrapping_add(0x517cc1b727220a95),
                ),
        );
        Self { state: s }
    }

    #[inline]
    pub fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e3779b97f4a7c15);
        splitmix64_mix(self.state)
    }

    #[inline]
    pub fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() % (bound as u64)) as usize
    }

    #[inline]
    pub fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }

    /// Uniform non-identity 1-qutrit Pauli (x, z) in GF(3)^2 \ {(0,0)} (8 choices).
    #[inline]
    pub fn sample_pauli1(&mut self) -> (u8, u8) {
        let idx = (self.next_u64() % 8) as u8 + 1;
        (idx % 3, idx / 3)
    }

    /// Uniform non-identity 2-qutrit Pauli (x0, z0, x1, z1) in GF(3)^4 \ {0} (80 choices).
    #[inline]
    pub fn sample_pauli2(&mut self) -> (u8, u8, u8, u8) {
        let mut idx = (self.next_u64() % 80) as u8 + 1;
        let x0 = idx % 3;
        idx /= 3;
        let z0 = idx % 3;
        idx /= 3;
        let x1 = idx % 3;
        let z1 = idx / 3;
        (x0, z0, x1, z1)
    }

    /// Uniform nonzero trit in {1, 2}.
    #[inline]
    pub fn sample_trit_nz(&mut self) -> u8 {
        if (self.next_u64() & 1) == 0 { 1 } else { 2 }
    }
}

pub fn wilson_ci95(k: usize, n: usize) -> [f64; 2] {
    if n == 0 {
        return [0.0, 1.0];
    }
    let z = 1.959963984540054_f64;
    let z2 = z * z;
    let nf = n as f64;
    let phat = (k as f64) / nf;
    let denom = 1.0 + z2 / nf;
    let center = (phat + z2 / (2.0 * nf)) / denom;
    let half = (z * ((phat * (1.0 - phat) + z2 / (4.0 * nf)) / nf).sqrt()) / denom;
    [(center - half).max(0.0), (center + half).min(1.0)]
}

#[inline]
pub fn mod3(x: i32) -> u8 {
    (((x % 3) + 3) % 3) as u8
}

pub fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "Non-finite float encountered in JSON output");
    let v = if x == 0.0 { 0.0 } else { x };
    format!("{v:.12e}")
}

// =================================================================================================
// 1. BIT-PACKED GF(3) LINEAR ALGEBRA (64-BIT WORDS, THREAD-SAFE READ-ONLY SPAN QUERIES)
// =================================================================================================

#[derive(Clone)]
pub struct BitPackedGF3Span {
    pub n_cols: usize,
    pub n_words: usize,
    pub piv_off: Vec<isize>,
    pub slab1: Vec<u64>,
    pub slab2: Vec<u64>,
    pub rank: usize,
    w1: Vec<u64>,
    w2: Vec<u64>,
}

pub struct GF3SpanScratch {
    w1: Vec<u64>,
    w2: Vec<u64>,
}

impl GF3SpanScratch {
    pub fn new(n_words: usize) -> Self {
        Self {
            w1: vec![0u64; n_words],
            w2: vec![0u64; n_words],
        }
    }
}

impl BitPackedGF3Span {
    pub fn new(n_cols: usize, cap_rows: usize) -> Self {
        let n_words = (n_cols + 63) / 64;
        let cap = cap_rows.min(n_cols).max(16);
        Self {
            n_cols,
            n_words,
            piv_off: vec![-1; n_cols],
            slab1: Vec::with_capacity(cap * n_words),
            slab2: Vec::with_capacity(cap * n_words),
            rank: 0,
            w1: vec![0u64; n_words],
            w2: vec![0u64; n_words],
        }
    }

    fn load_into(n_words: usize, w1: &mut [u64], w2: &mut [u64], entries: &[(usize, u8)]) -> usize {
        w1.fill(0);
        w2.fill(0);
        let mut first_word = n_words;
        for &(col, raw_v) in entries {
            let v = raw_v % 3;
            if v == 0 {
                continue;
            }
            let wi = col >> 6;
            if wi < first_word {
                first_word = wi;
            }
            let mask = 1u64 << (col & 63);
            let cur = if (w1[wi] & mask) != 0 {
                1u8
            } else if (w2[wi] & mask) != 0 {
                2u8
            } else {
                0u8
            };
            let nv = (cur + v) % 3;
            if nv == 1 {
                w1[wi] |= mask;
                w2[wi] &= !mask;
            } else if nv == 2 {
                w1[wi] &= !mask;
                w2[wi] |= mask;
            } else {
                w1[wi] &= !mask;
                w2[wi] &= !mask;
            }
        }
        first_word
    }

    fn reduce_with(
        &self,
        start_word: usize,
        w1: &mut [u64],
        w2: &mut [u64],
    ) -> Option<(usize, u8)> {
        let nw = self.n_words;
        for wi in start_word..nw {
            let mut nz = w1[wi] | w2[wi];
            while nz != 0 {
                let bit = nz.trailing_zeros() as usize;
                let col = (wi << 6) | bit;
                let mask = 1u64 << bit;
                let val = if (w1[wi] & mask) != 0 { 1u8 } else { 2u8 };
                let off_i = self.piv_off[col];
                if off_i < 0 {
                    return Some((col, val));
                }
                let off = off_i as usize;
                let (add1, add2) = if val == 1 {
                    (&self.slab2[off..off + nw], &self.slab1[off..off + nw])
                } else {
                    (&self.slab1[off..off + nw], &self.slab2[off..off + nw])
                };
                for k in wi..nw {
                    let a1 = w1[k];
                    let a2 = w2[k];
                    let b1 = add1[k];
                    let b2 = add2[k];
                    let cancel = (a1 & b2) | (a2 & b1);
                    w1[k] = ((a1 ^ b1) & !cancel) | (a2 & b2);
                    w2[k] = ((a2 ^ b2) & !cancel) | (a1 & b1);
                }
                nz = w1[wi] | w2[wi];
            }
        }
        None
    }

    pub fn add_row(&mut self, entries: &[(usize, u8)]) -> bool {
        let nw = self.n_words;
        let sw = Self::load_into(nw, &mut self.w1, &mut self.w2, entries);
        if sw >= nw {
            return false;
        }
        // Take w1/w2 temporarily via split borrow workaround
        let mut w1 = std::mem::take(&mut self.w1);
        let mut w2 = std::mem::take(&mut self.w2);
        let res = self.reduce_with(sw, &mut w1, &mut w2);
        let added = if let Some((col, val)) = res {
            let off = self.rank * nw;
            if val == 2 {
                self.slab1.extend_from_slice(&w2);
                self.slab2.extend_from_slice(&w1);
            } else {
                self.slab1.extend_from_slice(&w1);
                self.slab2.extend_from_slice(&w2);
            }
            self.piv_off[col] = off as isize;
            self.rank += 1;
            true
        } else {
            false
        };
        self.w1 = w1;
        self.w2 = w2;
        added
    }

    pub fn in_span(&mut self, entries: &[(usize, u8)]) -> bool {
        let nw = self.n_words;
        let mut w1 = std::mem::take(&mut self.w1);
        let mut w2 = std::mem::take(&mut self.w2);
        let sw = Self::load_into(nw, &mut w1, &mut w2, entries);
        let inside = if sw >= nw {
            true
        } else {
            self.reduce_with(sw, &mut w1, &mut w2).is_none()
        };
        self.w1 = w1;
        self.w2 = w2;
        inside
    }

    /// Thread-safe read-only membership test for dense vector `v` in `span`.
    pub fn dense_in_span_ro(&self, v: &[u8], scratch: &mut GF3SpanScratch) -> bool {
        scratch.w1.fill(0);
        scratch.w2.fill(0);
        let mut first_word = self.n_words;
        for (col, &val) in v.iter().enumerate() {
            if val == 0 {
                continue;
            }
            let wi = col >> 6;
            if wi < first_word {
                first_word = wi;
            }
            let mask = 1u64 << (col & 63);
            if val == 1 {
                scratch.w1[wi] |= mask;
            } else {
                scratch.w2[wi] |= mask;
            }
        }
        if first_word >= self.n_words {
            return true;
        }
        self.reduce_with(first_word, &mut scratch.w1, &mut scratch.w2)
            .is_none()
    }

    pub fn free_columns(&self) -> Vec<usize> {
        (0..self.n_cols).filter(|&c| self.piv_off[c] < 0).collect()
    }

    pub fn extract_kernel_vector(&mut self, free_col: usize) -> Vec<u8> {
        let mut x = vec![0u8; self.n_cols];
        x[free_col] = 1;
        self.w1.fill(0);
        self.w2.fill(0);
        self.w1[free_col >> 6] = 1u64 << (free_col & 63);
        let nw = self.n_words;
        for col in (0..free_col).rev() {
            let off_i = self.piv_off[col];
            if off_i < 0 {
                continue;
            }
            let off = off_i as usize;
            let start_w = col >> 6;
            let mut c1: u32 = 0;
            let mut c2: u32 = 0;
            for wi in start_w..nw {
                let p1w = self.slab1[off + wi];
                let p2w = self.slab2[off + wi];
                let m1 = (p1w & self.w1[wi]) | (p2w & self.w2[wi]);
                let m2 = (p1w & self.w2[wi]) | (p2w & self.w1[wi]);
                c1 += m1.count_ones();
                c2 += m2.count_ones();
            }
            let dot = ((c1 + 2 * c2) % 3) as u8;
            if dot != 0 {
                let xv = (3 - dot) % 3;
                x[col] = xv;
                let mask = 1u64 << (col & 63);
                if xv == 1 {
                    self.w1[start_w] |= mask;
                } else {
                    self.w2[start_w] |= mask;
                }
            }
        }
        x
    }
}

pub fn gf3_rank(n_cols: usize, rows: &[Vec<(usize, u8)>]) -> usize {
    let mut span = BitPackedGF3Span::new(n_cols, rows.len());
    for r in rows {
        span.add_row(r);
    }
    span.rank
}

pub fn sparse_from_dense(v: &[u8]) -> Vec<(usize, u8)> {
    let mut out = Vec::new();
    for (i, &c) in v.iter().enumerate() {
        if c != 0 {
            out.push((i, c));
        }
    }
    out
}

pub fn hamming_weight(v: &[u8]) -> usize {
    v.iter().filter(|&&c| c != 0).count()
}

pub fn apply_gf3_rows(rows: &[Vec<(usize, u8)>], x: &[u8]) -> Vec<u8> {
    let mut out = vec![0u8; rows.len()];
    for (i, row) in rows.iter().enumerate() {
        let mut s: u32 = 0;
        for &(c, v) in row {
            s += (v as u32) * (x[c] as u32);
        }
        out[i] = (s % 3) as u8;
    }
    out
}

pub fn transpose_sparse_z(n_cols: usize, rows: &[Vec<(usize, i32)>]) -> Vec<Vec<(usize, i32)>> {
    let mut cols = vec![Vec::new(); n_cols];
    for (r, row) in rows.iter().enumerate() {
        for &(c, v) in row {
            cols[c].push((r, v));
        }
    }
    cols
}

pub fn to_gf3_sparse(rows: &[Vec<(usize, i32)>]) -> Vec<Vec<(usize, u8)>> {
    rows.iter()
        .map(|row| {
            let mut map = BTreeMap::<usize, i32>::new();
            for &(idx, val) in row {
                *map.entry(idx).or_insert(0) += val;
            }
            map.into_iter()
                .filter_map(|(k, v)| {
                    let m = mod3(v);
                    if m == 0 { None } else { Some((k, m)) }
                })
                .collect()
        })
        .collect()
}

pub fn weight_histogram(rows: &[Vec<(usize, u8)>]) -> BTreeMap<usize, usize> {
    let mut hist = BTreeMap::new();
    for r in rows {
        *hist.entry(r.len()).or_insert(0) += 1;
    }
    hist
}

// =================================================================================================
// 2. EDGE-DISJOINT BIPARTITE SUM_3 SCHEDULE COLORING (ZERO DATA COLLISIONS PER LAYER)
// =================================================================================================

#[derive(Clone, Debug)]
#[allow(dead_code)]
pub struct EdgeDisjointSchedule {
    pub n_layers: usize,
    pub max_check_deg: usize,
    pub max_data_deg: usize,
    pub collisions: usize,
    /// For each check `c`: list of `(data_q, coeff, layer_idx)` sorted by `layer_idx`.
    pub check_schedules: Vec<Vec<(usize, u8, usize)>>,
    /// For each Konig time layer `l`: list of `(check_c, data_q, coeff)` executed simultaneously.
    pub layer_ops: Vec<Vec<(usize, usize, u8)>>,
}

/// Compute an exact conflict-free bipartite edge coloring of check-data Tanner graph `h_rows`
/// using augmenting Kempe-path swaps (Konig's theorem: achieves exact chromatic index `Delta`!).
pub fn compute_edge_disjoint_schedule(n_data: usize, h_rows: &[Vec<(usize, u8)>]) -> EdgeDisjointSchedule {
    let n_checks = h_rows.len();
    let max_check_deg = h_rows.iter().map(|r| r.len()).max().unwrap_or(0);
    let mut data_deg = vec![0usize; n_data];
    for r in h_rows {
        for &(q, _) in r {
            data_deg[q] += 1;
        }
    }
    let max_data_deg = data_deg.iter().copied().max().unwrap_or(0);
    let n_colors = max_check_deg.max(max_data_deg).max(1);

    // Check-side and data-side color occupancy tables: color -> neighbor id (usize::MAX if free)
    let mut chk_color = vec![vec![usize::MAX; n_colors]; n_checks];
    let mut dat_color = vec![vec![usize::MAX; n_colors]; n_data];

    for (c, row) in h_rows.iter().enumerate() {
        for &(q, _) in row {
            // Look for a common free color first
            let mut free_both = None;
            for col in 0..n_colors {
                if chk_color[c][col] == usize::MAX && dat_color[q][col] == usize::MAX {
                    free_both = Some(col);
                    break;
                }
            }
            if let Some(col) = free_both {
                chk_color[c][col] = q;
                dat_color[q][col] = c;
                continue;
            }
            // Kempe alternating-path recoloring between a color free at c (c1) and a color free at q (c2)
            let c1 = (0..n_colors)
                .find(|&col| chk_color[c][col] == usize::MAX)
                .expect("Konig invariant: check has free color");
            let c2 = (0..n_colors)
                .find(|&col| dat_color[q][col] == usize::MAX)
                .expect("Konig invariant: data has free color");
            // Follow alternating (c1, c2) chain starting from q along c1
            let mut chain: Vec<(usize, usize, usize)> = Vec::new(); // (chk, dat, cur_color)
            let mut cur_q = q;
            let mut want = c1;
            loop {
                if want == c1 {
                    let next_c = dat_color[cur_q][c1];
                    if next_c == usize::MAX {
                        break;
                    }
                    chain.push((next_c, cur_q, c1));
                    let next_q = chk_color[next_c][c2];
                    if next_q == usize::MAX {
                        break;
                    }
                    chain.push((next_c, next_q, c2));
                    cur_q = next_q;
                } else {
                    unreachable!()
                }
                want = c1;
            }
            // Clear old edges in chain
            for &(cc, qq, col) in &chain {
                chk_color[cc][col] = usize::MAX;
                dat_color[qq][col] = usize::MAX;
            }
            // Reassign flipped colors in chain
            for &(cc, qq, col) in &chain {
                let ncol = if col == c1 { c2 } else { c1 };
                chk_color[cc][ncol] = qq;
                dat_color[qq][ncol] = cc;
            }
            assert_eq!(chk_color[c][c1], usize::MAX);
            assert_eq!(dat_color[q][c1], usize::MAX);
            chk_color[c][c1] = q;
            dat_color[q][c1] = c;
        }
    }

    // Build ordered per-check schedules and per-layer parallel op lists, independently verifying 0 collisions
    let mut check_schedules = Vec::with_capacity(n_checks);
    let mut layer_ops: Vec<Vec<(usize, usize, u8)>> = vec![Vec::new(); n_colors];
    let mut layer_data_used = vec![vec![false; n_data]; n_colors];
    let mut layer_chk_used = vec![vec![false; n_checks]; n_colors];
    let mut collisions = 0usize;
    for (c, row) in h_rows.iter().enumerate() {
        let mut sched = Vec::with_capacity(row.len());
        for &(q, coeff) in row {
            let col = (0..n_colors)
                .find(|&k| chk_color[c][k] == q)
                .expect("Every edge must receive a color");
            if layer_data_used[col][q] || layer_chk_used[col][c] {
                collisions += 1;
            }
            layer_data_used[col][q] = true;
            layer_chk_used[col][c] = true;
            sched.push((q, coeff, col));
            layer_ops[col].push((c, q, coeff));
        }
        sched.sort_by_key(|&(_, _, layer)| layer);
        check_schedules.push(sched);
    }

    EdgeDisjointSchedule {
        n_layers: n_colors,
        max_check_deg,
        max_data_deg,
        collisions,
        check_schedules,
        layer_ops,
    }
}

/// Compute a contiguous-hemisphere two-stage Konig schedule for 8-face edge checks whose
/// data qutrits have degree <= 4 (such as 4D `D_4` where each triangular face touches 3 edges):
/// Stage 1 (`layers 0..4`) colors `row[0..4]` (first 4-face hemisphere), Stage 2 (`layers 4..8`)
/// colors `row[4..8]` (antipodal 4-face hemisphere), guaranteeing 0 collisions and exact step-4
/// hemisphere separation for every check.
pub fn compute_hemisphere_edge_disjoint_schedule(
    n_data: usize,
    h_rows_opt: &[Vec<(usize, u8)>],
) -> EdgeDisjointSchedule {
    let n_checks = h_rows_opt.len();
    let mut hemi1: Vec<Vec<(usize, u8)>> = Vec::with_capacity(n_checks);
    let mut hemi2: Vec<Vec<(usize, u8)>> = Vec::with_capacity(n_checks);
    for row in h_rows_opt {
        assert_eq!(row.len(), 8, "Hemisphere schedule expects degree-8 checks");
        hemi1.push(row[0..4].to_vec());
        hemi2.push(row[4..8].to_vec());
    }
    let s1 = compute_edge_disjoint_schedule(n_data, &hemi1);
    let s2 = compute_edge_disjoint_schedule(n_data, &hemi2);
    assert_eq!(s1.n_layers, 4);
    assert_eq!(s2.n_layers, 4);
    assert_eq!(s1.collisions, 0);
    assert_eq!(s2.collisions, 0);

    let mut check_schedules = Vec::with_capacity(n_checks);
    for c in 0..n_checks {
        let mut sched = Vec::with_capacity(8);
        for &(q, coeff, lay) in &s1.check_schedules[c] {
            sched.push((q, coeff, lay));
        }
        for &(q, coeff, lay) in &s2.check_schedules[c] {
            sched.push((q, coeff, lay + 4));
        }
        check_schedules.push(sched);
    }
    let mut layer_ops = s1.layer_ops;
    layer_ops.extend(s2.layer_ops);

    EdgeDisjointSchedule {
        n_layers: 8,
        max_check_deg: 8,
        max_data_deg: s1.max_data_deg.max(s2.max_data_deg),
        collisions: s1.collisions + s2.collisions,
        check_schedules,
        layer_ops,
    }
}

// =================================================================================================
// 3. GENERIC SPARSE GF(3) SERIAL DAMPED SUM-PRODUCT BP + ORDER-2 OSD DECODER
// =================================================================================================

#[derive(Clone)]
#[allow(dead_code)]
pub struct GF3SparseParity {
    pub n_vars: usize,
    pub n_checks: usize,
    pub rows: Vec<Vec<(usize, u8)>>,
    pub cols: Vec<Vec<(usize, u8)>>,
    // CSR-like flat edge lists for fast serial BP
    pub c_off: Vec<usize>,
    pub c_var: Vec<usize>,
    pub c_coeff: Vec<u8>,
    pub c_to_v_edge: Vec<usize>, // maps check-slot e -> var-slot index
    pub v_off: Vec<usize>,
    pub v_chk: Vec<usize>,
    pub v_coeff: Vec<u8>,
    pub v_to_c_edge: Vec<usize>, // maps var-slot e -> check-slot index
    pub n_edges: usize,
    pub max_row_wt: usize,
}

impl GF3SparseParity {
    pub fn build(n_vars: usize, rows: Vec<Vec<(usize, u8)>>) -> Self {
        let n_checks = rows.len();
        let mut cols = vec![Vec::<(usize, u8)>::new(); n_vars];
        let mut max_row_wt = 0usize;
        for (c, row) in rows.iter().enumerate() {
            if row.len() > max_row_wt {
                max_row_wt = row.len();
            }
            for &(v, coeff) in row {
                cols[v].push((c, coeff));
            }
        }
        let mut c_off = Vec::with_capacity(n_checks + 1);
        let mut c_var = Vec::new();
        let mut c_coeff = Vec::new();
        c_off.push(0);
        for row in &rows {
            for &(v, coeff) in row {
                c_var.push(v);
                c_coeff.push(coeff);
            }
            c_off.push(c_var.len());
        }
        let n_edges = c_var.len();

        let mut v_off = Vec::with_capacity(n_vars + 1);
        let mut v_chk = Vec::with_capacity(n_edges);
        let mut v_coeff = Vec::with_capacity(n_edges);
        let mut v_to_c_edge = vec![0usize; n_edges];
        let mut c_to_v_edge = vec![0usize; n_edges];

        // Track next free slot in each check
        let mut v_next = vec![0usize; n_vars];
        v_off.push(0);
        for v in 0..n_vars {
            v_next[v] = v_chk.len();
            for &(c, coeff) in &cols[v] {
                v_chk.push(c);
                v_coeff.push(coeff);
            }
            v_off.push(v_chk.len());
        }
        for c in 0..n_checks {
            for ce in c_off[c]..c_off[c + 1] {
                let v = c_var[ce];
                let ve = v_next[v];
                v_next[v] += 1;
                c_to_v_edge[ce] = ve;
                v_to_c_edge[ve] = ce;
            }
        }

        Self {
            n_vars,
            n_checks,
            rows,
            cols,
            c_off,
            c_var,
            c_coeff,
            c_to_v_edge,
            v_off,
            v_chk,
            v_coeff,
            v_to_c_edge,
            n_edges,
            max_row_wt,
        }
    }

    pub fn apply(&self, x: &[u8], out: &mut [u8]) {
        out.fill(0);
        for c in 0..self.n_checks {
            let mut s: u32 = 0;
            for ce in self.c_off[c]..self.c_off[c + 1] {
                s += (self.c_coeff[ce] as u32) * (x[self.c_var[ce]] as u32);
            }
            out[c] = (s % 3) as u8;
        }
    }
}

pub struct SerialBpWorkspace {
    pub c2v: Vec<[f64; 3]>,     // indexed by check-slot ce
    pub belief: Vec<[f64; 3]>,  // running product prior[v] * prod_{c in N(v)} c2v[c->v]
    pub pref: Vec<[f64; 3]>,
    pub suff: Vec<[f64; 3]>,
    pub post_err: Vec<f64>,
    pub post_val: Vec<u8>,
    pub post_prob: Vec<[f64; 3]>,
    pub syn_chk: Vec<u8>,
}

impl SerialBpWorkspace {
    pub fn new(h: &GF3SparseParity) -> Self {
        Self {
            c2v: vec![[1.0 / 3.0; 3]; h.n_edges],
            belief: vec![[1.0, 0.0, 0.0]; h.n_vars],
            pref: vec![[0.0; 3]; h.max_row_wt + 2],
            suff: vec![[0.0; 3]; h.max_row_wt + 2],
            post_err: vec![0.0; h.n_vars],
            post_val: vec![0u8; h.n_vars],
            post_prob: vec![[1.0, 0.0, 0.0]; h.n_vars],
            syn_chk: vec![0u8; h.n_checks],
        }
    }
}

#[inline]
fn conv3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [
        a[0] * b[0] + a[1] * b[2] + a[2] * b[1],
        a[0] * b[1] + a[1] * b[0] + a[2] * b[2],
        a[0] * b[2] + a[1] * b[1] + a[2] * b[0],
    ]
}

/// Serial (layered / Gauss-Seidel) damped GF(3) sum-product BP.
/// When `p_syn_err > 0.0`, each check target `s[c]` is softly convolved with a residual measurement
/// error prior `(1 - p_syn_err, p_syn_err/2, p_syn_err/2)` (joint `[H | I]` factor graph in O(1)!).
/// Returns `true` if the hard MAP estimate satisfies `H e_hat == s (mod 3)` exactly.
pub fn run_gf3_serial_bp(
    h: &GF3SparseParity,
    syndrome: &[u8],
    p_data: f64,
    p_syn_err: f64,
    max_iters: usize,
    damping: f64,
    ws: &mut SerialBpWorkspace,
    e_hat: &mut [u8],
) -> bool {
    e_hat.fill(0);
    if syndrome.iter().all(|&x| x == 0) {
        for v in 0..h.n_vars {
            ws.post_prob[v] = [1.0 - p_data, 0.5 * p_data, 0.5 * p_data];
            ws.post_err[v] = p_data;
            ws.post_val[v] = 1;
        }
        return true;
    }

    let p0 = (1.0 - p_data).clamp(1e-6, 1.0 - 1e-9);
    let p1 = 0.5 * (1.0 - p0);
    let prior = [p0, p1, p1];

    let ps0 = (1.0 - p_syn_err).clamp(0.5, 1.0);
    let ps1 = 0.5 * (1.0 - ps0);

    for m in &mut ws.c2v {
        *m = [1.0 / 3.0; 3];
    }
    for b in &mut ws.belief {
        *b = prior;
    }

    let damp_old = damping;
    let damp_new = 1.0 - damping;

    for iter in 0..max_iters {
        for c in 0..h.n_checks {
            let start = h.c_off[c];
            let end = h.c_off[c + 1];
            let deg = end - start;
            if deg == 0 {
                continue;
            }
            // Compute incoming extrinsic variable-to-check messages v2c[k] = belief[v] / c2v[ce]
            ws.pref[0] = [1.0, 0.0, 0.0];
            for k in 0..deg {
                let ce = start + k;
                let v = h.c_var[ce];
                let coeff = h.c_coeff[ce];
                let bv = ws.belief[v];
                let old_m = ws.c2v[ce];
                let mut q0 = bv[0] / (old_m[0] + 1e-30);
                let mut q1 = bv[1] / (old_m[1] + 1e-30);
                let mut q2 = bv[2] / (old_m[2] + 1e-30);
                let s = q0 + q1 + q2 + 1e-30;
                q0 /= s;
                q1 /= s;
                q2 /= s;
                let shifted = if coeff == 1 { [q0, q1, q2] } else { [q0, q2, q1] };
                ws.pref[k + 1] = conv3(ws.pref[k], shifted);
            }
            ws.suff[deg] = [1.0, 0.0, 0.0];
            for k in (0..deg).rev() {
                let ce = start + k;
                let v = h.c_var[ce];
                let coeff = h.c_coeff[ce];
                let bv = ws.belief[v];
                let old_m = ws.c2v[ce];
                let mut q0 = bv[0] / (old_m[0] + 1e-30);
                let mut q1 = bv[1] / (old_m[1] + 1e-30);
                let mut q2 = bv[2] / (old_m[2] + 1e-30);
                let s = q0 + q1 + q2 + 1e-30;
                q0 /= s;
                q1 /= s;
                q2 /= s;
                let shifted = if coeff == 1 { [q0, q1, q2] } else { [q0, q2, q1] };
                ws.suff[k] = conv3(ws.suff[k + 1], shifted);
            }

            let target = syndrome[c] as usize;
            let t_dist = if p_syn_err > 0.0 {
                let mut td = [ps1, ps1, ps1];
                td[target] = ps0;
                td
            } else {
                let mut td = [0.0, 0.0, 0.0];
                td[target] = 1.0;
                td
            };

            for k in 0..deg {
                let ce = start + k;
                let v = h.c_var[ce];
                let coeff = h.c_coeff[ce] as usize;
                let other = conv3(ws.pref[k], ws.suff[k + 1]);
                // P(coeff * x_v + other == t) summed over t with weight t_dist[t]
                let mut m_raw = [0.0f64; 3];
                for x in 0..3 {
                    let cx = (coeff * x) % 3;
                    // other == (t - cx) mod 3
                    m_raw[x] = t_dist[0] * other[(3 - cx) % 3]
                        + t_dist[1] * other[(4 - cx) % 3]
                        + t_dist[2] * other[(5 - cx) % 3];
                }
                let norm = m_raw[0] + m_raw[1] + m_raw[2] + 1e-30;
                let old_m = ws.c2v[ce];
                let new_m = [
                    (damp_old * old_m[0] + damp_new * (m_raw[0] / norm)).max(1e-12),
                    (damp_old * old_m[1] + damp_new * (m_raw[1] / norm)).max(1e-12),
                    (damp_old * old_m[2] + damp_new * (m_raw[2] / norm)).max(1e-12),
                ];
                let nm = new_m[0] + new_m[1] + new_m[2];
                let new_m = [new_m[0] / nm, new_m[1] / nm, new_m[2] / nm];

                // Update running belief[v] incrementally (periodic exact refresh every 4 iters)
                let bv = ws.belief[v];
                let nb0 = (bv[0] / (old_m[0] + 1e-30)) * new_m[0];
                let nb1 = (bv[1] / (old_m[1] + 1e-30)) * new_m[1];
                let nb2 = (bv[2] / (old_m[2] + 1e-30)) * new_m[2];
                let nbs = nb0 + nb1 + nb2 + 1e-30;
                ws.belief[v] = [nb0 / nbs, nb1 / nbs, nb2 / nbs];
                ws.c2v[ce] = new_m;
            }
        }

        // Exact belief refresh every 4 iterations to eliminate floating drift
        if (iter + 1) % 4 == 0 || iter + 1 == max_iters {
            for v in 0..h.n_vars {
                let mut b0 = prior[0];
                let mut b1 = prior[1];
                let mut b2 = prior[2];
                for ve in h.v_off[v]..h.v_off[v + 1] {
                    let m = ws.c2v[h.v_to_c_edge[ve]];
                    b0 *= m[0];
                    b1 *= m[1];
                    b2 *= m[2];
                }
                let s = b0 + b1 + b2 + 1e-30;
                ws.belief[v] = [b0 / s, b1 / s, b2 / s];
            }
        }

        // Check hard MAP decision convergence
        for v in 0..h.n_vars {
            let b = ws.belief[v];
            let best = if b[1] > b[0] && b[1] >= b[2] {
                1u8
            } else if b[2] > b[0] {
                2u8
            } else {
                0u8
            };
            e_hat[v] = best;
        }
        if p_syn_err == 0.0 {
            h.apply(e_hat, &mut ws.syn_chk);
            if ws.syn_chk.as_slice() == syndrome {
                for v in 0..h.n_vars {
                    let b = ws.belief[v];
                    ws.post_prob[v] = b;
                    ws.post_err[v] = 1.0 - b[0];
                    ws.post_val[v] = if b[1] >= b[2] { 1 } else { 2 };
                }
                return true;
            }
        }
    }

    for v in 0..h.n_vars {
        let b = ws.belief[v];
        ws.post_prob[v] = b;
        ws.post_err[v] = 1.0 - b[0];
        ws.post_val[v] = if b[1] >= b[2] { 1 } else { 2 };
    }
    h.apply(e_hat, &mut ws.syn_chk);
    ws.syn_chk.as_slice() == syndrome
}

/// Fast greedy syndrome-weight-reducing peeling over GF(3) (used in single-shot noisy rounds
/// after soft-syndrome serial BP to clean remaining localized violations without diverging on
/// `s_hat not in im(H)`).
pub fn greedy_peel_gf3_residual(
    h: &GF3SparseParity,
    syndrome: &[u8],
    e_hat: &mut [u8],
    post_err: &[f64],
    max_passes: usize,
) {
    let mut rem = vec![0u8; h.n_checks];
    h.apply(e_hat, &mut rem);
    for c in 0..h.n_checks {
        rem[c] = (syndrome[c] + 2 * rem[c]) % 3;
    }
    let mut active_vars = Vec::new();
    let mut seen_v = vec![false; h.n_vars];
    for _pass in 0..max_passes {
        active_vars.clear();
        for c in 0..h.n_checks {
            if rem[c] != 0 {
                for ce in h.c_off[c]..h.c_off[c + 1] {
                    let v = h.c_var[ce];
                    if !seen_v[v] {
                        seen_v[v] = true;
                        active_vars.push(v);
                    }
                }
            }
        }
        if active_vars.is_empty() {
            break;
        }
        // Sort active variables by descending BP posterior error probability
        active_vars.sort_by(|&a, &b| {
            post_err[b]
                .partial_cmp(&post_err[a])
                .unwrap_or(std::cmp::Ordering::Equal)
        });
        let mut changed = 0usize;
        for &v in &active_vars {
            seen_v[v] = false;
            let mut best_d = 0u8;
            let mut best_gain = 0i32;
            for d in [1u8, 2u8] {
                let mut gain = 0i32;
                let sub = (3 - d) % 3;
                for ve in h.v_off[v]..h.v_off[v + 1] {
                    let c = h.v_chk[ve];
                    let coeff = h.v_coeff[ve];
                    let old = rem[c];
                    let nv = (old + sub * coeff) % 3;
                    if old != 0 && nv == 0 {
                        gain += 1;
                    } else if old == 0 && nv != 0 {
                        gain -= 1;
                    }
                }
                if gain > best_gain {
                    best_gain = gain;
                    best_d = d;
                }
            }
            if best_gain > 0 {
                e_hat[v] = (e_hat[v] + best_d) % 3;
                let sub = (3 - best_d) % 3;
                for ve in h.v_off[v]..h.v_off[v + 1] {
                    let c = h.v_chk[ve];
                    let coeff = h.v_coeff[ve];
                    rem[c] = (rem[c] + sub * coeff) % 3;
                }
                changed += 1;
            }
        }
        if changed == 0 {
            break;
        }
    }
}

/// Bit-packed GF(3) column-pivoted OSD-0 / OSD-1 / OSD-2 exact solver for `H e = s (mod 3)`.
/// Uses `post_prob` from Serial BP to rank columns by decreasing `P(e_v != 0)`.
/// Guarantees exact `H e_hat == s (mod 3)` whenever `s in im(H)`.
pub fn solve_gf3_osd2(
    h: &GF3SparseParity,
    syndrome: &[u8],
    post_prob: &[[f64; 3]],
    lambda_osd1: usize,
    lambda_osd2: usize,
    e_hat: &mut [u8],
) -> bool {
    let m = h.n_checks;
    let n = h.n_vars;
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| {
        let pa = 1.0 - post_prob[a][0];
        let pb = 1.0 - post_prob[b][0];
        pb.partial_cmp(&pa)
            .unwrap_or(std::cmp::Ordering::Equal)
            .then_with(|| a.cmp(&b))
    });

    // Build bit-packed column-oriented Gauss-Jordan basis on rows 0..m.
    // To keep OSD-2 fast, we track row-pivots: for each chosen column `col_idx` (in `order`),
    // reduce it against existing row-pivots; if nonzero, select its first nonzero row as pivot!
    // We maintain the inverse transformation M_inv applied to each row indirectly via full
    // Gauss-Jordan elimination on the column vectors (n_words = (m + 63) / 64).
    // Even simpler and exact: store `mat` as `m` rows of width `n_selected`, OR store `r` pivot
    // columns + `rhs` + up to `lambda_osd1` free columns in `m`-row bit-packed representation!
    // Wait: we want RREF of `[H_ordered | s]`, stopping column-basis search once rank cannot increase
    // or all columns scanned, while storing only the `piv_cols` and the first `lambda_osd1` free cols!

    // Step 1: Fast column-order pivot selection using a `BitPackedGF3Span` over `m` coordinates
    // (treating each column of H as a vector in GF(3)^m!).
    let mut col_span = BitPackedGF3Span::new(m, m);
    let mut piv_vars: Vec<usize> = Vec::with_capacity(m.min(n));
    let mut free_vars: Vec<usize> = Vec::with_capacity(n);
    for &v in &order {
        if col_span.add_row(&h.cols[v]) {
            piv_vars.push(v);
        } else {
            free_vars.push(v);
        }
    }
    let rank = piv_vars.len();
    let n_free_keep = free_vars.len().min(lambda_osd1);

    // Step 2: Solve `H_P * [x0 | C_F] = [s | H_F]` via exact bit-packed GF(3) Gauss-Jordan
    // on the `m x (rank + 1 + n_free_keep)` augmented matrix!
    let aug_cols = rank + 1 + n_free_keep;
    let nw = (aug_cols + 63) / 64;
    let mut r1 = vec![0u64; m * nw];
    let mut r2 = vec![0u64; m * nw];

    let set_entry = |r1: &mut [u64], r2: &mut [u64], row: usize, col: usize, val: u8| {
        let wi = col >> 6;
        let mask = 1u64 << (col & 63);
        let idx = row * nw + wi;
        if val == 1 {
            r1[idx] |= mask;
            r2[idx] &= !mask;
        } else if val == 2 {
            r1[idx] &= !mask;
            r2[idx] |= mask;
        }
    };

    for (j, &v) in piv_vars.iter().enumerate() {
        for &(c, coeff) in &h.cols[v] {
            set_entry(&mut r1, &mut r2, c, j, coeff);
        }
    }
    for (c, &sv) in syndrome.iter().enumerate() {
        if sv != 0 {
            set_entry(&mut r1, &mut r2, c, rank, sv);
        }
    }
    for (fj, &v) in free_vars.iter().take(n_free_keep).enumerate() {
        for &(c, coeff) in &h.cols[v] {
            set_entry(&mut r1, &mut r2, c, rank + 1 + fj, coeff);
        }
    }

    // Gauss-Jordan elimination over pivot columns 0..rank
    let mut piv_row_of_col = vec![0usize; rank];
    let mut row_used = vec![false; m];
    for j in 0..rank {
        let wi = j >> 6;
        let mask = 1u64 << (j & 63);
        let mut found = None;
        for row in 0..m {
            if row_used[row] {
                continue;
            }
            let idx = row * nw + wi;
            if ((r1[idx] | r2[idx]) & mask) != 0 {
                found = Some(row);
                break;
            }
        }
        let pr = found.expect("Selected pivot column must have a nonzero pivot row");
        row_used[pr] = true;
        piv_row_of_col[j] = pr;

        // Normalize pivot row so entry (pr, j) == 1
        let pr_off = pr * nw;
        if (r2[pr_off + wi] & mask) != 0 {
            for k in wi..nw {
                let t = r1[pr_off + k];
                r1[pr_off + k] = r2[pr_off + k];
                r2[pr_off + k] = t;
            }
        }
        // Eliminate column j in all other rows
        for row in 0..m {
            if row == pr {
                continue;
            }
            let roff = row * nw;
            let val = if (r1[roff + wi] & mask) != 0 {
                1u8
            } else if (r2[roff + wi] & mask) != 0 {
                2u8
            } else {
                0u8
            };
            if val == 0 {
                continue;
            }
            if val == 1 {
                // row -= pr  <=>  row += 2 * pr
                for k in wi..nw {
                    let a1 = r1[roff + k];
                    let a2 = r2[roff + k];
                    let b1 = r2[pr_off + k];
                    let b2 = r1[pr_off + k];
                    let cancel = (a1 & b2) | (a2 & b1);
                    r1[roff + k] = ((a1 ^ b1) & !cancel) | (a2 & b2);
                    r2[roff + k] = ((a2 ^ b2) & !cancel) | (a1 & b1);
                }
            } else {
                // row += pr
                for k in wi..nw {
                    let a1 = r1[roff + k];
                    let a2 = r2[roff + k];
                    let b1 = r1[pr_off + k];
                    let b2 = r2[pr_off + k];
                    let cancel = (a1 & b2) | (a2 & b1);
                    r1[roff + k] = ((a1 ^ b1) & !cancel) | (a2 & b2);
                    r2[roff + k] = ((a2 ^ b2) & !cancel) | (a1 & b1);
                }
            }
        }
    }

    // Check consistency on unused rows
    let rhs_w = rank >> 6;
    let rhs_mask = 1u64 << (rank & 63);
    for row in 0..m {
        if !row_used[row] {
            let idx = row * nw + rhs_w;
            if ((r1[idx] | r2[idx]) & rhs_mask) != 0 {
                return false; // syndrome not in im(H)
            }
        }
    }

    let get_val = |row: usize, col: usize| -> u8 {
        let idx = row * nw + (col >> 6);
        let mask = 1u64 << (col & 63);
        if (r1[idx] & mask) != 0 {
            1
        } else if (r2[idx] & mask) != 0 {
            2
        } else {
            0
        }
    };

    // Extract OSD-0 pivot solution `x0[0..rank]` and free-column response vectors `resp[fj][0..rank]`
    let mut x0 = vec![0u8; rank];
    for j in 0..rank {
        x0[j] = get_val(piv_row_of_col[j], rank);
    }
    let mut resp = vec![vec![0u8; rank]; n_free_keep];
    for fj in 0..n_free_keep {
        for j in 0..rank {
            resp[fj][j] = get_val(piv_row_of_col[j], rank + 1 + fj);
        }
    }

    // Precompute NLL costs for all variables
    let mut nll = vec![[0.0f64; 3]; n];
    for v in 0..n {
        for s in 0..3 {
            nll[v][s] = -(post_prob[v][s].max(1e-15)).ln();
        }
    }

    let base_free_nll: f64 = free_vars.iter().map(|&v| nll[v][0]).sum();
    let score_piv = |xp: &[u8]| -> f64 {
        let mut sc = 0.0;
        for j in 0..rank {
            sc += nll[piv_vars[j]][xp[j] as usize];
        }
        sc
    };

    let mut best_score = base_free_nll + score_piv(&x0);
    let mut best_x_piv = x0.clone();
    let mut best_free_flips: Vec<(usize, u8)> = Vec::new();
    let mut cand = vec![0u8; rank];

    // OSD-1: test single free-variable flips in `0..n_free_keep`
    for fj in 0..n_free_keep {
        let fv = free_vars[fj];
        let delta_free_base = base_free_nll - nll[fv][0];
        for val in [1u8, 2u8] {
            let sub = (3 - val) % 3;
            for j in 0..rank {
                cand[j] = (x0[j] + sub * resp[fj][j]) % 3;
            }
            let sc = delta_free_base + nll[fv][val as usize] + score_piv(&cand);
            if sc < best_score {
                best_score = sc;
                best_x_piv.copy_from_slice(&cand);
                best_free_flips.clear();
                best_free_flips.push((fv, val));
            }
        }
    }

    // OSD-2: test pairs of free-variable flips in `0..n_osd2`
    let n_osd2 = n_free_keep.min(lambda_osd2);
    for f1 in 0..n_osd2 {
        let v1 = free_vars[f1];
        for f2 in (f1 + 1)..n_osd2 {
            let v2 = free_vars[f2];
            let delta_free_base = base_free_nll - nll[v1][0] - nll[v2][0];
            for val1 in [1u8, 2u8] {
                let s1 = (3 - val1) % 3;
                for val2 in [1u8, 2u8] {
                    let s2 = (3 - val2) % 3;
                    for j in 0..rank {
                        cand[j] = (x0[j] + s1 * resp[f1][j] + s2 * resp[f2][j]) % 3;
                    }
                    let sc = delta_free_base
                        + nll[v1][val1 as usize]
                        + nll[v2][val2 as usize]
                        + score_piv(&cand);
                    if sc < best_score {
                        best_score = sc;
                        best_x_piv.copy_from_slice(&cand);
                        best_free_flips.clear();
                        best_free_flips.push((v1, val1));
                        best_free_flips.push((v2, val2));
                    }
                }
            }
        }
    }

    e_hat.fill(0);
    for j in 0..rank {
        e_hat[piv_vars[j]] = best_x_piv[j];
    }
    for &(fv, val) in &best_free_flips {
        e_hat[fv] = val;
    }
    true
}

/// Full hard-syndrome Serial Damped GF(3) BP + OSD-2 decoder.
/// For large codes (`n > 2000`), if BP fails to converge, attempts fast local active-cluster
/// OSD-2 first (1-hop neighborhood of violated checks) before falling back to full OSD-0/1.
pub fn decode_gf3_serial_bp_osd2(
    h: &GF3SparseParity,
    syndrome: &[u8],
    p_data: f64,
    bp_iters: usize,
    damping: f64,
    lambda_osd1: usize,
    lambda_osd2: usize,
    ws: &mut SerialBpWorkspace,
    e_hat: &mut [u8],
) -> bool {
    if run_gf3_serial_bp(h, syndrome, p_data, 0.0, bp_iters, damping, ws, e_hat) {
        return true;
    }
    if h.n_vars <= 2048 {
        return solve_gf3_osd2(h, syndrome, &ws.post_prob, lambda_osd1, lambda_osd2, e_hat);
    }
    // For large sparse codes (e.g. M_RA n = 5,760), try local residual cluster OSD-2 around
    // unsatisfied checks of `e_hat` first (microseconds), then full OSD-0/1 fallback!
    let mut rem = vec![0u8; h.n_checks];
    h.apply(e_hat, &mut rem);
    let mut unsat_checks = Vec::new();
    for c in 0..h.n_checks {
        rem[c] = (syndrome[c] + 2 * rem[c]) % 3;
        if rem[c] != 0 {
            unsat_checks.push(c);
        }
    }
    if !unsat_checks.is_empty() && unsat_checks.len() <= 240 {
        let mut var_in = vec![false; h.n_vars];
        let mut local_vars = Vec::new();
        for &c in &unsat_checks {
            for ce in h.c_off[c]..h.c_off[c + 1] {
                let v = h.c_var[ce];
                if !var_in[v] {
                    var_in[v] = true;
                    local_vars.push(v);
                }
            }
        }
        // Include all checks touching `local_vars`
        let mut chk_in = vec![false; h.n_checks];
        let mut local_chks = Vec::new();
        for &v in &local_vars {
            for ve in h.v_off[v]..h.v_off[v + 1] {
                let c = h.v_chk[ve];
                if !chk_in[c] {
                    chk_in[c] = true;
                    local_chks.push(c);
                }
            }
        }
        if local_vars.len() <= 1024 && local_chks.len() <= 1024 {
            let mut v_map = vec![usize::MAX; h.n_vars];
            for (li, &v) in local_vars.iter().enumerate() {
                v_map[v] = li;
            }
            let mut sub_rows = Vec::with_capacity(local_chks.len());
            let mut sub_syn = Vec::with_capacity(local_chks.len());
            for &c in &local_chks {
                let mut row = Vec::new();
                for ce in h.c_off[c]..h.c_off[c + 1] {
                    let lv = v_map[h.c_var[ce]];
                    if lv != usize::MAX {
                        row.push((lv, h.c_coeff[ce]));
                    }
                }
                sub_rows.push(row);
                sub_syn.push(rem[c]);
            }
            let sub_h = GF3SparseParity::build(local_vars.len(), sub_rows);
            let sub_post: Vec<[f64; 3]> = local_vars.iter().map(|&v| ws.post_prob[v]).collect();
            let mut sub_delta = vec![0u8; local_vars.len()];
            if solve_gf3_osd2(&sub_h, &sub_syn, &sub_post, 16, 8, &mut sub_delta) {
                for (li, &v) in local_vars.iter().enumerate() {
                    e_hat[v] = (e_hat[v] + sub_delta[li]) % 3;
                }
                h.apply(e_hat, &mut ws.syn_chk);
                if ws.syn_chk.as_slice() == syndrome {
                    return true;
                }
            }
        }
    }
    solve_gf3_osd2(h, syndrome, &ws.post_prob, 8, 4, e_hat)
}

// =================================================================================================
// 4. GENERAL ORIENTED-GRAPH META-CHECK DECODER (SERIAL DAMPED BP + ORDER-2 OSD + GEODESIC MATCHING)
// =================================================================================================

/// General oriented multigraph meta-check `M` where every non-loop edge `e` has `edge_u[e] -> edge_v[e]`
/// with `M[u, e] = 2 (-1)` and `M[v, e] = 1 (+1)`. Self-loops have `edge_u[e] == edge_v[e]` (zero column).
/// Covers `M_X = d_1` and `M_Z = d_4^T` for ALL 4D complexes (`D_4`, `M_Davis`, `M_RA`).
pub struct OrientedMetaGraph {
    pub n_verts: usize,
    pub n_edges: usize,
    pub edge_u: Vec<usize>,
    pub edge_v: Vec<usize>,
    pub edge_is_loop: Vec<bool>,
    pub edge_slot_u: Vec<usize>,
    pub edge_slot_v: Vec<usize>,
    pub v_off: Vec<usize>,
    pub v_adj_edge: Vec<usize>,
    pub v_adj_vert: Vec<usize>,
    pub v_adj_sign: Vec<u8>, // 2 if outgoing (u->v), 1 if incoming (v<-u)
    pub max_deg: usize,
    pub v_dist: Vec<u8>,      // n_verts * n_verts (only when n_verts <= 2500)
    pub v_next_slot: Vec<i32>, // n_verts * n_verts
}

impl OrientedMetaGraph {
    pub fn from_gf3_rows(n_verts: usize, n_edges: usize, m_rows: &[Vec<(usize, u8)>]) -> Self {
        let mut col_inc: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_edges];
        for (v, row) in m_rows.iter().enumerate() {
            for &(e, coeff) in row {
                col_inc[e].push((v, coeff));
            }
        }
        let mut edge_u = vec![0usize; n_edges];
        let mut edge_v = vec![0usize; n_edges];
        let mut edge_is_loop = vec![false; n_edges];
        let mut v_deg = vec![0usize; n_verts];

        for e in 0..n_edges {
            if col_inc[e].is_empty() {
                edge_is_loop[e] = true;
            } else {
                assert_eq!(col_inc[e].len(), 2, "Oriented meta-check column {e} must have weight 0 or 2");
                let (a, sa) = col_inc[e][0];
                let (b, sb) = col_inc[e][1];
                assert_eq!((sa + sb) % 3, 0, "Oriented meta-check signs must be +1/-1");
                let (u, v) = if sa == 2 { (a, b) } else { (b, a) };
                edge_u[e] = u;
                edge_v[e] = v;
                v_deg[u] += 1;
                v_deg[v] += 1;
            }
        }

        let max_deg = v_deg.iter().copied().max().unwrap_or(0);
        let mut v_off = Vec::with_capacity(n_verts + 1);
        v_off.push(0);
        for &d in &v_deg {
            v_off.push(v_off.last().unwrap() + d);
        }
        let total_inc = *v_off.last().unwrap();
        let mut v_adj_edge = vec![0usize; total_inc];
        let mut v_adj_vert = vec![0usize; total_inc];
        let mut v_adj_sign = vec![0u8; total_inc];
        let mut edge_slot_u = vec![0usize; n_edges];
        let mut edge_slot_v = vec![0usize; n_edges];
        let mut cur_deg = vec![0usize; n_verts];

        for e in 0..n_edges {
            if edge_is_loop[e] {
                continue;
            }
            let u = edge_u[e];
            let v = edge_v[e];
            let su = cur_deg[u];
            cur_deg[u] += 1;
            let sv = cur_deg[v];
            cur_deg[v] += 1;
            edge_slot_u[e] = su;
            edge_slot_v[e] = sv;
            let iu = v_off[u] + su;
            let iv = v_off[v] + sv;
            v_adj_edge[iu] = e;
            v_adj_vert[iu] = v;
            v_adj_sign[iu] = 2;
            v_adj_edge[iv] = e;
            v_adj_vert[iv] = u;
            v_adj_sign[iv] = 1;
        }

        // All-pairs BFS distances & shortest-path next-slot (for fast O(1) geodesic routing)
        let mut v_dist = vec![255u8; n_verts * n_verts];
        let mut v_next_slot = vec![-1i32; n_verts * n_verts];
        let mut q = VecDeque::with_capacity(n_verts);
        for dst in 0..n_verts {
            v_dist[dst * n_verts + dst] = 0;
            q.clear();
            q.push_back(dst);
            while let Some(cur) = q.pop_front() {
                let d_cur = v_dist[cur * n_verts + dst];
                for s in v_off[cur]..v_off[cur + 1] {
                    let prev = v_adj_vert[s];
                    if v_dist[prev * n_verts + dst] == 255 {
                        v_dist[prev * n_verts + dst] = d_cur + 1;
                        let mut back_s = -1i32;
                        for ps in 0..(v_off[prev + 1] - v_off[prev]) {
                            if v_adj_vert[v_off[prev] + ps] == cur {
                                back_s = ps as i32;
                                break;
                            }
                        }
                        v_next_slot[prev * n_verts + dst] = back_s;
                        q.push_back(prev);
                    }
                }
            }
        }

        Self {
            n_verts,
            n_edges,
            edge_u,
            edge_v,
            edge_is_loop,
            edge_slot_u,
            edge_slot_v,
            v_off,
            v_adj_edge,
            v_adj_vert,
            v_adj_sign,
            max_deg,
            v_dist,
            v_next_slot,
        }
    }

    pub fn from_edges(n_verts: usize, edges: &[(usize, usize)]) -> Self {
        let mut rows = vec![Vec::new(); n_verts];
        for (eid, &(u, v)) in edges.iter().enumerate() {
            if u != v {
                rows[u].push((eid, 2));
                rows[v].push((eid, 1));
            }
        }
        Self::from_gf3_rows(n_verts, edges.len(), &rows)
    }

    pub fn apply(&self, s: &[u8], out_sigma: &mut [u8]) {
        out_sigma.fill(0);
        for e in 0..self.n_edges {
            if self.edge_is_loop[e] {
                continue;
            }
            let se = s[e];
            if se != 0 {
                let u = self.edge_u[e];
                let v = self.edge_v[e];
                out_sigma[v] = (out_sigma[v] + se) % 3;
                out_sigma[u] = (out_sigma[u] + 2 * se) % 3;
            }
        }
    }
}

pub struct MetaBpWorkspace {
    pub prior: Vec<[f64; 3]>,
    pub v2e: Vec<[f64; 3]>,
    pub e2u: Vec<[f64; 3]>,
    pub e2v: Vec<[f64; 3]>,
    pub pref: Vec<[f64; 3]>,
    pub suff: Vec<[f64; 3]>,
    pub post_err: Vec<f64>,
    pub post_val: Vec<u8>,
}

impl MetaBpWorkspace {
    pub fn new(g: &OrientedMetaGraph) -> Self {
        let total_inc = *g.v_off.last().unwrap_or(&0);
        Self {
            prior: vec![[1.0, 0.0, 0.0]; g.n_edges],
            v2e: vec![[1.0 / 3.0; 3]; total_inc],
            e2u: vec![[1.0, 0.0, 0.0]; g.n_edges],
            e2v: vec![[1.0, 0.0, 0.0]; g.n_edges],
            pref: vec![[0.0; 3]; g.max_deg + 2],
            suff: vec![[0.0; 3]; g.max_deg + 2],
            post_err: vec![0.0; g.n_edges],
            post_val: vec![0u8; g.n_edges],
        }
    }
}

/// Upgraded Serial Damped Ternary BP + Order-2 OSD (1-edge + 2-edge charge-annihilating pairs)
/// + BP-weighted geodesic matching on ANY oriented graph meta-check `M`.
/// Guarantees exact residual `M (s_obs - m_hat) = 0 (mod 3)` (0 violated meta-checks).
pub fn decode_meta_serial_bp_osd2(
    g: &OrientedMetaGraph,
    s_obs: &[u8],
    sigma_in: &[u8],
    p_true_syndrome_nz: f64,
    p_meas_eff: f64,
    bp_iters: usize,
    serial: bool,
    use_osd2: bool,
    ws: &mut MetaBpWorkspace,
    m_hat: &mut [u8],
) {
    m_hat.fill(0);
    let mut sigma = sigma_in.to_vec();
    if sigma.iter().all(|&x| x == 0) {
        return;
    }

    let p_s0 = (1.0 - p_true_syndrome_nz).clamp(0.05, 0.999999);
    let p_s1 = (1.0 - p_s0) * 0.5;
    let p_m = p_meas_eff.clamp(1e-6, 0.45);
    let p_m0 = 1.0 - p_m;
    let p_m1 = p_m * 0.5;

    for e in 0..g.n_edges {
        let y = s_obs[e];
        let w0 = p_m0 * if y == 0 { p_s0 } else { p_s1 };
        let w1 = p_m1 * if y == 1 { p_s0 } else { p_s1 };
        let w2 = p_m1 * if y == 2 { p_s0 } else { p_s1 };
        let s = w0 + w1 + w2 + 1e-30;
        let pr = [w0 / s, w1 / s, w2 / s];
        ws.prior[e] = pr;
        ws.e2u[e] = pr;
        ws.e2v[e] = pr;
    }
    for m in &mut ws.v2e {
        *m = [1.0 / 3.0; 3];
    }

    let damp_old = if serial { 0.35 } else { 0.30 };
    let damp_new = 1.0 - damp_old;

    for _iter in 0..bp_iters {
        for v in 0..g.n_verts {
            let start = g.v_off[v];
            let end = g.v_off[v + 1];
            let deg = end - start;
            if deg == 0 {
                continue;
            }
            ws.pref[0] = [1.0, 0.0, 0.0];
            for k in 0..deg {
                let idx = start + k;
                let e = g.v_adj_edge[idx];
                let sgn = g.v_adj_sign[idx];
                let q = if sgn == 2 { ws.e2u[e] } else { ws.e2v[e] };
                let shifted = if sgn == 1 { q } else { [q[0], q[2], q[1]] };
                ws.pref[k + 1] = conv3(ws.pref[k], shifted);
            }
            ws.suff[deg] = [1.0, 0.0, 0.0];
            for k in (0..deg).rev() {
                let idx = start + k;
                let e = g.v_adj_edge[idx];
                let sgn = g.v_adj_sign[idx];
                let q = if sgn == 2 { ws.e2u[e] } else { ws.e2v[e] };
                let shifted = if sgn == 1 { q } else { [q[0], q[2], q[1]] };
                ws.suff[k] = conv3(ws.suff[k + 1], shifted);
            }
            let target = sigma[v] as usize;
            for k in 0..deg {
                let idx = start + k;
                let sgn = g.v_adj_sign[idx] as usize;
                let other = conv3(ws.pref[k], ws.suff[k + 1]);
                let m0 = other[target];
                let m1 = other[(target + 3 - sgn) % 3];
                let m2 = other[(target + 6 - 2 * sgn) % 3];
                let norm = m0 + m1 + m2 + 1e-30;
                let nm = [m0 / norm, m1 / norm, m2 / norm];
                ws.v2e[idx] = nm;

                if serial {
                    // Immediately propagate fresh message across edge e to its opposite endpoint!
                    let e = g.v_adj_edge[idx];
                    let pr = ws.prior[e];
                    let raw = [pr[0] * nm[0], pr[1] * nm[1], pr[2] * nm[2]];
                    let ns = raw[0] + raw[1] + raw[2] + 1e-30;
                    if sgn == 2 {
                        // v is edge_u -> updates e2v[e] (message arriving at edge_v!)
                        let old = ws.e2v[e];
                        ws.e2v[e] = [
                            damp_old * old[0] + damp_new * (raw[0] / ns),
                            damp_old * old[1] + damp_new * (raw[1] / ns),
                            damp_old * old[2] + damp_new * (raw[2] / ns),
                        ];
                    } else {
                        // v is edge_v -> updates e2u[e] (message arriving at edge_u!)
                        let old = ws.e2u[e];
                        ws.e2u[e] = [
                            damp_old * old[0] + damp_new * (raw[0] / ns),
                            damp_old * old[1] + damp_new * (raw[1] / ns),
                            damp_old * old[2] + damp_new * (raw[2] / ns),
                        ];
                    }
                }
            }
        }
        if !serial {
            for e in 0..g.n_edges {
                if g.edge_is_loop[e] {
                    continue;
                }
                let u_idx = g.v_off[g.edge_u[e]] + g.edge_slot_u[e];
                let v_idx = g.v_off[g.edge_v[e]] + g.edge_slot_v[e];
                let pr = ws.prior[e];
                let mv = ws.v2e[v_idx];
                let mu = ws.v2e[u_idx];

                let nu = [pr[0] * mv[0], pr[1] * mv[1], pr[2] * mv[2]];
                let su = nu[0] + nu[1] + nu[2] + 1e-30;
                ws.e2u[e] = [
                    damp_old * ws.e2u[e][0] + damp_new * (nu[0] / su),
                    damp_old * ws.e2u[e][1] + damp_new * (nu[1] / su),
                    damp_old * ws.e2u[e][2] + damp_new * (nu[2] / su),
                ];

                let nv = [pr[0] * mu[0], pr[1] * mu[1], pr[2] * mu[2]];
                let sv = nv[0] + nv[1] + nv[2] + 1e-30;
                ws.e2v[e] = [
                    damp_old * ws.e2v[e][0] + damp_new * (nv[0] / sv),
                    damp_old * ws.e2v[e][1] + damp_new * (nv[1] / sv),
                    damp_old * ws.e2v[e][2] + damp_new * (nv[2] / sv),
                ];
            }
        }
    }

    let mut cand_edges = Vec::new();
    for e in 0..g.n_edges {
        if g.edge_is_loop[e] {
            ws.post_err[e] = 0.0;
            ws.post_val[e] = 0;
            continue;
        }
        let u_idx = g.v_off[g.edge_u[e]] + g.edge_slot_u[e];
        let v_idx = g.v_off[g.edge_v[e]] + g.edge_slot_v[e];
        let pr = ws.prior[e];
        let mu = ws.v2e[u_idx];
        let mv = ws.v2e[v_idx];
        let b0 = pr[0] * mu[0] * mv[0];
        let b1 = pr[1] * mu[1] * mv[1];
        let b2 = pr[2] * mu[2] * mv[2];
        let norm = b0 + b1 + b2 + 1e-30;
        let p1 = b1 / norm;
        let p2 = b2 / norm;
        if p1 >= p2 {
            ws.post_err[e] = p1;
            ws.post_val[e] = 1;
        } else {
            ws.post_err[e] = p2;
            ws.post_val[e] = 2;
        }
        if ws.post_err[e] > 0.08 {
            cand_edges.push(e);
        }
    }

    cand_edges.sort_by(|&a, &b| {
        ws.post_err[b]
            .partial_cmp(&ws.post_err[a])
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    // Pass 1: 1-edge BP-guided peeling (prioritize exact double-charge annihilation first when OSD-2 enabled)
    if use_osd2 {
        for &e in &cand_edges {
            let u = g.edge_u[e];
            let v = g.edge_v[e];
            if sigma[u] == 0 || sigma[v] == 0 {
                continue;
            }
            let val = ws.post_val[e];
            let nu = (sigma[u] + val) % 3;
            let nv = (sigma[v] + 2 * val) % 3;
            if nu == 0 && nv == 0 {
                m_hat[e] = (m_hat[e] + val) % 3;
                sigma[u] = 0;
                sigma[v] = 0;
            }
        }
        // Pass 1b: Order-2 local 2-edge path annihilation (u --e1-- w --e2-- v) for high-posterior edges
        // Clears 2-error chains cleanly before greedy 1-edge moves can mis-pair charges!
        let active_now: Vec<usize> = (0..g.n_verts).filter(|&v| sigma[v] != 0).collect();
        for &u in &active_now {
            if sigma[u] == 0 {
                continue;
            }
            let qu = sigma[u];
            let mut best_pair: Option<(usize, u8, usize, u8, usize, f64)> = None;
            for iu in g.v_off[u]..g.v_off[u + 1] {
                let e1 = g.v_adj_edge[iu];
                let w = g.v_adj_vert[iu];
                if sigma[w] != 0 {
                    continue;
                }
                let s1 = g.v_adj_sign[iu];
                let d1 = if s1 == 2 { (3 - qu) % 3 } else { qu };
                let sc1 = ws.post_err[e1] + if s_obs[e1] == d1 { 0.85 } else { 0.0 };
                if sc1 < 0.15 {
                    continue;
                }
                // Charge pushed to w is `qu`
                for iw in g.v_off[w]..g.v_off[w + 1] {
                    let v = g.v_adj_vert[iw];
                    if v == u || sigma[v] == 0 || (sigma[v] + qu) % 3 != 0 {
                        continue;
                    }
                    let e2 = g.v_adj_edge[iw];
                    let s2 = g.v_adj_sign[iw];
                    let d2 = if s2 == 2 { (3 - qu) % 3 } else { qu };
                    let sc2 = ws.post_err[e2] + if s_obs[e2] == d2 { 0.85 } else { 0.0 };
                    let tot = sc1 + sc2;
                    if tot > 0.75 {
                        if best_pair.map_or(true, |b| tot > b.5) {
                            best_pair = Some((e1, d1, e2, d2, v, tot));
                        }
                    }
                }
            }
            if let Some((e1, d1, e2, d2, v, _)) = best_pair {
                if sigma[u] == qu && sigma[v] == (3 - qu) % 3 {
                    m_hat[e1] = (m_hat[e1] + d1) % 3;
                    m_hat[e2] = (m_hat[e2] + d2) % 3;
                    sigma[u] = 0;
                    sigma[v] = 0;
                }
            }
        }
    }

    for &e in &cand_edges {
        let u = g.edge_u[e];
        let v = g.edge_v[e];
        if sigma[u] == 0 && sigma[v] == 0 {
            continue;
        }
        let val = ws.post_val[e];
        let nu = (sigma[u] + val) % 3;
        let nv = (sigma[v] + 2 * val) % 3;
        let before = (sigma[u] != 0) as u8 + (sigma[v] != 0) as u8;
        let after = (nu != 0) as u8 + (nv != 0) as u8;
        if after < before {
            m_hat[e] = (m_hat[e] + val) % 3;
            sigma[u] = nu;
            sigma[v] = nv;
        }
    }

    // Pass 2: BP-weighted geodesic charge annihilation on remaining active vertices
    let mut active: Vec<usize> = (0..g.n_verts).filter(|&v| sigma[v] != 0).collect();
    while active.len() >= 2 {
        let mut best_i = 0usize;
        let mut best_j = 1usize;
        let mut best_score = f64::INFINITY;
        for i in 0..active.len() {
            let u = active[i];
            let su = sigma[u];
            for j in (i + 1)..active.len() {
                let v = active[j];
                let d = g.v_dist[u * g.n_verts + v] as f64;
                if d >= 250.0 {
                    continue;
                }
                let opp = (su + sigma[v]) % 3 == 0;
                let mut bonus = 0.0;
                if d == 1.0 {
                    for s in g.v_off[u]..g.v_off[u + 1] {
                        if g.v_adj_vert[s] == v {
                            let eid = g.v_adj_edge[s];
                            let b = ws.post_err[eid]
                                + if s_obs[eid] != 0 { 0.65 } else { 0.0 };
                            if b > bonus {
                                bonus = b;
                            }
                        }
                    }
                }
                let sc = if opp { d } else { d + 0.5 } - bonus;
                if sc < best_score {
                    best_score = sc;
                    best_i = i;
                    best_j = j;
                }
            }
        }
        let u = active[best_i];
        let v = active[best_j];
        if g.v_dist[u * g.n_verts + v] >= 250 {
            break;
        }
        let q = sigma[u];
        let mut cur = u;
        while cur != v {
            let mut chosen_idx: Option<usize> = None;
            if g.v_dist[cur * g.n_verts + v] == 1 {
                let mut best_bp = -1.0_f64;
                for idx in g.v_off[cur]..g.v_off[cur + 1] {
                    if g.v_adj_vert[idx] == v {
                        let eid = g.v_adj_edge[idx];
                        let sgn = g.v_adj_sign[idx];
                        let want_delta = if sgn == 2 { (3 - q) % 3 } else { q };
                        let sc = ws.post_err[eid]
                            + if s_obs[eid] == want_delta {
                                1.2
                            } else if s_obs[eid] != 0 {
                                0.5
                            } else {
                                0.0
                            };
                        if sc > best_bp {
                            best_bp = sc;
                            chosen_idx = Some(idx);
                        }
                    }
                }
            }
            let idx = chosen_idx.unwrap_or_else(|| {
                let sl = g.v_next_slot[cur * g.n_verts + v] as usize;
                g.v_off[cur] + sl
            });
            let eid = g.v_adj_edge[idx];
            let nxt = g.v_adj_vert[idx];
            let sgn = g.v_adj_sign[idx];
            let delta = if sgn == 2 { (3 - q) % 3 } else { q };
            m_hat[eid] = (m_hat[eid] + delta) % 3;
            cur = nxt;
        }
        sigma[u] = (sigma[u] + 3 - q) % 3;
        sigma[v] = (sigma[v] + q) % 3;
        active.remove(best_j);
        active.remove(best_i);
        if sigma[v] != 0 {
            active.push(v);
        }
    }
}
