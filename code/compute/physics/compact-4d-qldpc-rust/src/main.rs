use std::collections::{BTreeMap, BTreeSet, HashMap, VecDeque};
use std::env;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. EXACT Z[phi] ARITHMETIC (phi^2 = phi + 1) AND DETERMINISTIC RNG
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Debug, Default)]
struct ZPhi {
    a: i64,
    b: i64,
}

impl ZPhi {
    const ZERO: ZPhi = ZPhi { a: 0, b: 0 };
    const ONE: ZPhi = ZPhi { a: 1, b: 0 };
    const PHI: ZPhi = ZPhi { a: 0, b: 1 };

    #[inline]
    const fn new(a: i64, b: i64) -> Self {
        Self { a, b }
    }

    #[inline]
    const fn neg(self) -> Self {
        Self {
            a: -self.a,
            b: -self.b,
        }
    }

    #[inline]
    const fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }

    #[inline]
    const fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }

    #[inline]
    const fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + self.b * o.b,
            b: self.a * o.b + self.b * o.a + self.b * o.b,
        }
    }

    #[inline]
    fn div2_exact(self) -> Self {
        assert!(self.a % 2 == 0 && self.b % 2 == 0, "div2_exact failed on {:?}", self);
        Self {
            a: self.a / 2,
            b: self.b / 2,
        }
    }

    /// Exact sign of a + b*phi in {-1, 0, +1} using i128 arithmetic (zero floating-point fuzz).
    /// 2*(a + b*phi) = (2*a + b) + b*sqrt(5).
    #[inline]
    fn sign(self) -> i32 {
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

type Vec4 = [ZPhi; 4];

fn v4_sub(u: Vec4, v: Vec4) -> Vec4 {
    [
        u[0].sub(v[0]),
        u[1].sub(v[1]),
        u[2].sub(v[2]),
        u[3].sub(v[3]),
    ]
}

fn v4_neg(u: Vec4) -> Vec4 {
    [u[0].neg(), u[1].neg(), u[2].neg(), u[3].neg()]
}

fn v4_scale(s: ZPhi, u: Vec4) -> Vec4 {
    [s.mul(u[0]), s.mul(u[1]), s.mul(u[2]), s.mul(u[3])]
}

fn v4_dot(u: Vec4, v: Vec4) -> ZPhi {
    u[0].mul(v[0])
        .add(u[1].mul(v[1]))
        .add(u[2].mul(v[2]))
        .add(u[3].mul(v[3]))
}

/// Exact 4x4 determinant in Z[phi] via 2x2 minors.
fn det4(r0: Vec4, r1: Vec4, r2: Vec4, r3: Vec4) -> ZPhi {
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

struct DetRng {
    state: u64,
}

impl DetRng {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() % (bound as u64)) as usize
    }
}

#[inline]
fn mod3(x: i32) -> u8 {
    (((x % 3) + 3) % 3) as u8
}

// =================================================================================================
// 1. BIT-PACKED GF(3) LINEAR ALGEBRA (64-BIT WORDS)
// =================================================================================================

#[derive(Clone)]
struct BitPackedGF3Span {
    n_cols: usize,
    n_words: usize,
    piv_off: Vec<isize>,
    slab1: Vec<u64>,
    slab2: Vec<u64>,
    rank: usize,
    w1: Vec<u64>,
    w2: Vec<u64>,
}

impl BitPackedGF3Span {
    fn new(n_cols: usize, cap_rows: usize) -> Self {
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

    fn load(&mut self, entries: &[(usize, u8)]) -> usize {
        self.w1.fill(0);
        self.w2.fill(0);
        let mut first_word = self.n_words;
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
            let cur = if (self.w1[wi] & mask) != 0 {
                1u8
            } else if (self.w2[wi] & mask) != 0 {
                2u8
            } else {
                0u8
            };
            let nv = (cur + v) % 3;
            if nv == 1 {
                self.w1[wi] |= mask;
                self.w2[wi] &= !mask;
            } else if nv == 2 {
                self.w1[wi] &= !mask;
                self.w2[wi] |= mask;
            } else {
                self.w1[wi] &= !mask;
                self.w2[wi] &= !mask;
            }
        }
        first_word
    }

    fn reduce(&mut self, start_word: usize) -> Option<(usize, u8)> {
        let nw = self.n_words;
        for wi in start_word..nw {
            let mut nz = self.w1[wi] | self.w2[wi];
            while nz != 0 {
                let bit = nz.trailing_zeros() as usize;
                let col = (wi << 6) | bit;
                let mask = 1u64 << bit;
                let val = if (self.w1[wi] & mask) != 0 { 1u8 } else { 2u8 };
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
                    let a1 = self.w1[k];
                    let a2 = self.w2[k];
                    let b1 = add1[k];
                    let b2 = add2[k];
                    let cancel = (a1 & b2) | (a2 & b1);
                    self.w1[k] = ((a1 ^ b1) & !cancel) | (a2 & b2);
                    self.w2[k] = ((a2 ^ b2) & !cancel) | (a1 & b1);
                }
                nz = self.w1[wi] | self.w2[wi];
            }
        }
        None
    }

    fn add_row(&mut self, entries: &[(usize, u8)]) -> bool {
        let sw = self.load(entries);
        if sw >= self.n_words {
            return false;
        }
        let Some((col, val)) = self.reduce(sw) else {
            return false;
        };
        let off = self.rank * self.n_words;
        if val == 2 {
            self.slab1.extend_from_slice(&self.w2);
            self.slab2.extend_from_slice(&self.w1);
        } else {
            self.slab1.extend_from_slice(&self.w1);
            self.slab2.extend_from_slice(&self.w2);
        }
        self.piv_off[col] = off as isize;
        self.rank += 1;
        true
    }

    fn in_span(&mut self, entries: &[(usize, u8)]) -> bool {
        let sw = self.load(entries);
        if sw >= self.n_words {
            return true;
        }
        self.reduce(sw).is_none()
    }

    fn free_columns(&self) -> Vec<usize> {
        (0..self.n_cols).filter(|&c| self.piv_off[c] < 0).collect()
    }

    fn extract_kernel_vector(&mut self, free_col: usize) -> Vec<u8> {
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

fn gf3_rank(n_cols: usize, rows: &[Vec<(usize, u8)>]) -> usize {
    let mut span = BitPackedGF3Span::new(n_cols, rows.len());
    for r in rows {
        span.add_row(r);
    }
    span.rank
}

fn sparse_from_dense(v: &[u8]) -> Vec<(usize, u8)> {
    let mut out = Vec::new();
    for (i, &c) in v.iter().enumerate() {
        if c != 0 {
            out.push((i, c));
        }
    }
    out
}

fn hamming_weight(v: &[u8]) -> usize {
    v.iter().filter(|&&c| c != 0).count()
}

// =================================================================================================
// 2. EXACT 120-CELL / 600-CELL GEOMETRY OVER Z[phi]
// =================================================================================================

struct Polytope120 {
    verts: Vec<Vec4>,
    neg: Vec<usize>,
    refl: Vec<Vec<usize>>,
    pentagons: Vec<[usize; 2]>,
    pent_map: HashMap<[usize; 2], usize>,
    edges: Vec<[usize; 3]>,
    edge_map: HashMap<[usize; 3], usize>,
    p_verts: Vec<[usize; 4]>,
    p_vert_map: HashMap<[usize; 4], usize>,
    edge_endpoints: Vec<([usize; 2], [usize; 2])>,
    pent_edges: Vec<Vec<(usize, usize)>>,
    dodec_pents: Vec<Vec<(usize, usize)>>,
}

fn build_polytope_120() -> Polytope120 {
    let mut set = BTreeSet::<Vec4>::new();
    let z = ZPhi::ZERO;
    let one = ZPhi::ONE;
    let two = ZPhi::new(2, 0);
    let phi = ZPhi::PHI;
    let phi_inv = ZPhi::new(-1, 1);

    for i in 0..4 {
        for &s in &[two, two.neg()] {
            let mut v = [z; 4];
            v[i] = s;
            set.insert(v);
        }
    }
    for m in 0..16 {
        let mut v = [z; 4];
        for i in 0..4 {
            v[i] = if (m & (1 << i)) != 0 { one } else { one.neg() };
        }
        set.insert(v);
    }
    let even_perms: [[usize; 4]; 12] = [
        [0, 1, 2, 3],
        [0, 2, 3, 1],
        [0, 3, 1, 2],
        [1, 0, 3, 2],
        [1, 2, 0, 3],
        [1, 3, 2, 0],
        [2, 0, 1, 3],
        [2, 1, 3, 0],
        [2, 3, 0, 1],
        [3, 0, 2, 1],
        [3, 1, 0, 2],
        [3, 2, 1, 0],
    ];
    for p in &even_perms {
        for m in 0..8 {
            let s0 = if (m & 1) != 0 { phi } else { phi.neg() };
            let s1 = if (m & 2) != 0 { one } else { one.neg() };
            let s2 = if (m & 4) != 0 { phi_inv } else { phi_inv.neg() };
            let mut v = [z; 4];
            v[p[0]] = s0;
            v[p[1]] = s1;
            v[p[2]] = s2;
            v[p[3]] = z;
            set.insert(v);
        }
    }

    let verts: Vec<Vec4> = set.into_iter().collect();
    assert_eq!(verts.len(), 120);
    let mut vmap = HashMap::<Vec4, usize>::new();
    for (i, &v) in verts.iter().enumerate() {
        assert_eq!(v4_dot(v, v), ZPhi::new(4, 0));
        vmap.insert(v, i);
    }

    let neg: Vec<usize> = verts.iter().map(|&v| *vmap.get(&v4_neg(v)).unwrap()).collect();

    let target_dot = ZPhi::new(0, 2);
    let mut adj_mat = vec![vec![false; 120]; 120];
    let mut adj_list = vec![Vec::new(); 120];
    for i in 0..120 {
        for j in (i + 1)..120 {
            if v4_dot(verts[i], verts[j]) == target_dot {
                adj_mat[i][j] = true;
                adj_mat[j][i] = true;
                adj_list[i].push(j);
                adj_list[j].push(i);
            }
        }
        assert_eq!(adj_list[i].len(), 12);
    }

    let mut refl = vec![vec![0usize; 120]; 120];
    for u in 0..120 {
        for x in 0..120 {
            let c = v4_dot(verts[x], verts[u]).div2_exact();
            let rx = v4_sub(verts[x], v4_scale(c, verts[u]));
            refl[u][x] = *vmap.get(&rx).expect("R_{u^perp} preserves 600-cell");
        }
    }

    let mut pentagons = Vec::with_capacity(720);
    let mut pent_map = HashMap::with_capacity(720);
    let mut edges = Vec::with_capacity(1200);
    let mut edge_map = HashMap::with_capacity(1200);
    let mut p_verts = Vec::with_capacity(600);
    let mut p_vert_map = HashMap::with_capacity(600);

    for a in 0..120 {
        for &b in &adj_list[a] {
            if b <= a {
                continue;
            }
            let pid = pentagons.len();
            pentagons.push([a, b]);
            pent_map.insert([a, b], pid);
            for &c in &adj_list[b] {
                if c <= b || !adj_mat[a][c] {
                    continue;
                }
                let eid = edges.len();
                edges.push([a, b, c]);
                edge_map.insert([a, b, c], eid);
                for &d in &adj_list[c] {
                    if d <= c || !adj_mat[a][d] || !adj_mat[b][d] {
                        continue;
                    }
                    let vid = p_verts.len();
                    p_verts.push([a, b, c, d]);
                    p_vert_map.insert([a, b, c, d], vid);
                }
            }
        }
    }
    assert_eq!(pentagons.len(), 720);
    assert_eq!(edges.len(), 1200);
    assert_eq!(p_verts.len(), 600);

    let mut edge_endpoints = Vec::with_capacity(1200);
    for &[a, b, c] in &edges {
        let mut common = Vec::new();
        for &d in &adj_list[a] {
            if adj_mat[b][d] && adj_mat[c][d] {
                let mut quad = [a, b, c, d];
                quad.sort();
                let vid = *p_vert_map.get(&quad).unwrap();
                common.push((vid, d));
            }
        }
        assert_eq!(common.len(), 2);
        common.sort_by_key(|&(vid, _)| vid);
        edge_endpoints.push(([common[0].0, common[1].0], [common[0].1, common[1].1]));
    }

    let mut pent_edges = Vec::with_capacity(720);
    for &[a, b] in &pentagons {
        let mut inc = Vec::new();
        for &c in &adj_list[a] {
            if adj_mat[b][c] {
                let mut tri = [a, b, c];
                tri.sort();
                let eid = *edge_map.get(&tri).unwrap();
                inc.push((eid, c));
            }
        }
        assert_eq!(inc.len(), 5);
        pent_edges.push(inc);
    }

    let mut dodec_pents = Vec::with_capacity(120);
    for u in 0..120 {
        let mut inc = Vec::new();
        for &v in &adj_list[u] {
            let pair = if u < v { [u, v] } else { [v, u] };
            let pid = *pent_map.get(&pair).unwrap();
            inc.push((pid, v));
        }
        assert_eq!(inc.len(), 12);
        dodec_pents.push(inc);
    }

    Polytope120 {
        verts,
        neg,
        refl,
        pentagons,
        pent_map,
        edges,
        edge_map,
        p_verts,
        p_vert_map,
        edge_endpoints,
        pent_edges,
        dodec_pents,
    }
}

// =================================================================================================
// 3. EXACT 5-TERM CELLULAR CHAIN COMPLEX & HOMOLOGY / DISTANCE ANALYSIS
// =================================================================================================

struct ChainComplex4D {
    name: String,
    family: String,
    cover_degree: usize,
    f0: usize,
    f1: usize,
    f2: usize,
    f3: usize,
    f4: usize,
    d1_rows_z: Vec<Vec<(usize, i32)>>,
    d2_rows_z: Vec<Vec<(usize, i32)>>,
    d3_cols_z: Vec<Vec<(usize, i32)>>,
    d4_cols_z: Vec<Vec<(usize, i32)>>,
    /// For Davis covers: maps each lifted 2-cell qp in 0..f2 to its base M_Davis 2-cell in 0..144.
    base_pent_of: Vec<usize>,
}

struct CodeAuditResult {
    name: String,
    family: String,
    cover_degree: usize,
    f: [usize; 5],
    chi: i64,
    z_defects: [usize; 3],
    gf3_defects: [usize; 3],
    ranks_gf3: [usize; 4],
    betti_gf3: [usize; 5],
    poincare_duality_ok: bool,
    n: usize,
    k: usize,
    rate: f64,
    equiv_qubits: f64,
    hx_row_wt_hist: BTreeMap<usize, usize>,
    hx_col_wt_hist: BTreeMap<usize, usize>,
    hz_row_wt_hist: BTreeMap<usize, usize>,
    hz_col_wt_hist: BTreeMap<usize, usize>,
    mx_row_wt_hist: BTreeMap<usize, usize>,
    mz_row_wt_hist: BTreeMap<usize, usize>,
    max_check_weight: usize,
    mx_noise_iso_defects: usize,
    mz_noise_iso_defects: usize,
    single_x_readout_unique_pct: f64,
    dz_lower: usize,
    dz_upper: usize,
    dz_exact: bool,
    dx_lower: usize,
    dx_upper: usize,
    dx_exact: bool,
    exhaustive_search_limit: usize,
    elapsed_ms: u128,
}

fn check_composition_z(
    n_rows_a: usize,
    a_cols: &[Vec<(usize, i32)>],
    b_cols: &[Vec<(usize, i32)>],
) -> (usize, usize) {
    let mut z_defects = 0usize;
    let mut f3_defects = 0usize;
    let mut acc = vec![0i32; n_rows_a];
    let mut touched = Vec::new();
    for bcol in b_cols {
        for &(mid, bv) in bcol {
            for &(row, av) in &a_cols[mid] {
                if acc[row] == 0 {
                    touched.push(row);
                }
                acc[row] += av * bv;
            }
        }
        let mut bad_z = false;
        let mut bad_f3 = false;
        for &r in &touched {
            if acc[r] != 0 {
                bad_z = true;
                if acc[r] % 3 != 0 {
                    bad_f3 = true;
                }
            }
            acc[r] = 0;
        }
        touched.clear();
        if bad_z {
            z_defects += 1;
        }
        if bad_f3 {
            f3_defects += 1;
        }
    }
    (z_defects, f3_defects)
}

fn transpose_sparse_z(n_cols: usize, rows: &[Vec<(usize, i32)>]) -> Vec<Vec<(usize, i32)>> {
    let mut cols = vec![Vec::new(); n_cols];
    for (r, row) in rows.iter().enumerate() {
        for &(c, v) in row {
            cols[c].push((r, v));
        }
    }
    cols
}

fn to_gf3_sparse(rows: &[Vec<(usize, i32)>]) -> Vec<Vec<(usize, u8)>> {
    rows.iter()
        .map(|row| {
            let mut map = BTreeMap::<usize, i32>::new();
            for &(idx, val) in row {
                *map.entry(idx).or_insert(0) += val;
            }
            map.into_iter()
                .filter_map(|(k, v)| {
                    let m = mod3(v);
                    if m == 0 {
                        None
                    } else {
                        Some((k, m))
                    }
                })
                .collect()
        })
        .collect()
}

fn weight_histogram(rows: &[Vec<(usize, u8)>]) -> BTreeMap<usize, usize> {
    let mut hist = BTreeMap::new();
    for r in rows {
        *hist.entry(r.len()).or_insert(0) += 1;
    }
    hist
}

fn apply_gf3_rows(rows: &[Vec<(usize, u8)>], x: &[u8]) -> Vec<u8> {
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

/// Exhaustive GF(3) branch-and-bound search for nontrivial cycles z in ker(H) \ im(G^T)
/// of Hamming weight <= max_w. Uses strict lower-bound pruning: unsat_count <= rem * max_col_wt.
fn exhaustive_low_weight_gf3_distance(
    n: usize,
    h_rows: &[Vec<(usize, u8)>],
    h_cols: &[Vec<(usize, u8)>],
    stab_span: &mut BitPackedGF3Span,
    max_w: usize,
) -> Option<usize> {
    for q in 0..n {
        if h_cols[q].is_empty() && !stab_span.in_span(&[(q, 1)]) {
            return Some(1);
        }
    }
    if max_w < 2 {
        return None;
    }
    let max_col_wt = h_cols.iter().map(|c| c.len()).max().unwrap_or(1);

    let mut syn = vec![0u8; h_rows.len()];
    let mut chosen: Vec<(usize, u8)> = Vec::with_capacity(max_w);
    let mut active_checks: Vec<usize> = Vec::new();
    let mut in_active = vec![false; h_rows.len()];

    fn dfs(
        min_q: usize,
        rem: usize,
        max_col_wt: usize,
        h_rows: &[Vec<(usize, u8)>],
        h_cols: &[Vec<(usize, u8)>],
        syn: &mut [u8],
        active_checks: &mut Vec<usize>,
        in_active: &mut [bool],
        chosen: &mut Vec<(usize, u8)>,
        stab_span: &mut BitPackedGF3Span,
    ) -> bool {
        let mut first_unsat = None;
        let mut unsat_count = 0usize;
        let mut best_deg = usize::MAX;
        for &chk in active_checks.iter() {
            if syn[chk] != 0 {
                unsat_count += 1;
                let deg = h_rows[chk].len();
                if deg < best_deg {
                    best_deg = deg;
                    first_unsat = Some(chk);
                }
            }
        }
        if unsat_count == 0 {
            return !stab_span.in_span(chosen);
        }
        if rem == 0 || unsat_count > rem * max_col_wt {
            return false;
        }
        let chk = first_unsat.unwrap();

        for &(q, coeff_chk) in &h_rows[chk] {
            if q <= min_q {
                continue;
            }
            if chosen.iter().any(|&(cq, _)| cq == q) {
                continue;
            }
            let vals: &[u8] = if rem == 1 {
                if h_cols[q].len() < unsat_count {
                    continue;
                }
                let v = ((3 - syn[chk]) * coeff_chk) % 3;
                if v == 1 { &[1] } else { &[2] }
            } else {
                &[1, 2]
            };

            for &val in vals {
                let prev_active_len = active_checks.len();
                for &(c, coeff) in &h_cols[q] {
                    syn[c] = (syn[c] + coeff * val) % 3;
                    if !in_active[c] {
                        in_active[c] = true;
                        active_checks.push(c);
                    }
                }
                chosen.push((q, val));
                let found = dfs(
                    min_q,
                    rem - 1,
                    max_col_wt,
                    h_rows,
                    h_cols,
                    syn,
                    active_checks,
                    in_active,
                    chosen,
                    stab_span,
                );
                chosen.pop();
                for &(c, coeff) in &h_cols[q] {
                    syn[c] = (syn[c] + 2 * coeff * val) % 3;
                }
                while active_checks.len() > prev_active_len {
                    let c = active_checks.pop().unwrap();
                    in_active[c] = false;
                }
                if found {
                    return true;
                }
            }
        }
        false
    }

    for target_w in 2..=max_w {
        for q0 in 0..n {
            let prev_len = active_checks.len();
            for &(c, coeff) in &h_cols[q0] {
                syn[c] = (syn[c] + coeff) % 3;
                if !in_active[c] {
                    in_active[c] = true;
                    active_checks.push(c);
                }
            }
            chosen.push((q0, 1));
            let found = dfs(
                q0,
                target_w - 1,
                max_col_wt,
                h_rows,
                h_cols,
                &mut syn,
                &mut active_checks,
                &mut in_active,
                &mut chosen,
                stab_span,
            );
            chosen.pop();
            for &(c, coeff) in &h_cols[q0] {
                syn[c] = (syn[c] + 2 * coeff) % 3;
            }
            while active_checks.len() > prev_len {
                let c = active_checks.pop().unwrap();
                in_active[c] = false;
            }
            if found {
                return Some(target_w);
            }
        }
    }
    None
}

fn greedy_reduce_logical(z: &mut [u8], stab_rows: &[Vec<(usize, u8)>]) -> usize {
    let mut wt = hamming_weight(z);
    loop {
        let mut improved = false;
        for row in stab_rows {
            for mult in 1u8..=2u8 {
                let mut delta: isize = 0;
                for &(q, c) in row {
                    let old = z[q];
                    let nv = (old + c * mult) % 3;
                    if old == 0 && nv != 0 {
                        delta += 1;
                    } else if old != 0 && nv == 0 {
                        delta -= 1;
                    }
                }
                if delta < 0 {
                    for &(q, c) in row {
                        z[q] = (z[q] + c * mult) % 3;
                    }
                    wt = (wt as isize + delta) as usize;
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

/// Tight honest upper-bound finder combining:
/// (A) Localized BFS-ball kernel extraction (finds low-weight essential hyperbolic surfaces directly!)
/// (B) Randomized ISD (Brouwer-Zimmermann column-permutation Gaussian elimination) + greedy reduction.
/// EVERY candidate witness is verified explicitly: H z = 0 mod 3 AND z not in im(G^T).
fn upper_bound_gf3_distance(
    n: usize,
    h_rows: &[Vec<(usize, u8)>],
    h_cols: &[Vec<(usize, u8)>],
    stab_rows: &[Vec<(usize, u8)>],
    stab_span: &mut BitPackedGF3Span,
    n_isd_trials: usize,
    n_ball_seeds: usize,
    seed: u64,
) -> usize {
    let mut rng = DetRng::new(seed);
    let mut best_wt = n + 1;

    let mut verify_and_record = |z: &mut [u8], stab_span: &mut BitPackedGF3Span| {
        let wt = greedy_reduce_logical(z, stab_rows);
        if wt < best_wt {
            let syn = apply_gf3_rows(h_rows, z);
            assert!(syn.iter().all(|&s| s == 0), "witness must satisfy H z = 0 mod 3");
            let sp_red = sparse_from_dense(z);
            assert!(!stab_span.in_span(&sp_red), "witness must be nontrivial");
            assert_eq!(sp_red.len(), wt);
            best_wt = wt;
        }
    };

    // (A) Localized BFS-ball kernel extraction: place qubits near a seed q0 at the END of the
    // column order (so they become free variables in RREF!), extracting minimal-support localized cycles!
    let mut dist_q = vec![usize::MAX; n];
    for b_idx in 0..n_ball_seeds {
        let q_seed = if b_idx < n {
            (b_idx * 97) % n
        } else {
            rng.next_usize(n)
        };
        dist_q.fill(usize::MAX);
        let mut bfs = VecDeque::new();
        dist_q[q_seed] = 0;
        bfs.push_back(q_seed);
        let mut ordered = Vec::with_capacity(n);
        while let Some(u) = bfs.pop_front() {
            ordered.push(u);
            let du = dist_q[u];
            for &(chk, _) in &h_cols[u] {
                for &(v, _) in &h_rows[chk] {
                    if dist_q[v] == usize::MAX {
                        dist_q[v] = du + 1;
                        bfs.push_back(v);
                    }
                }
            }
        }
        // Any disconnected components
        for q in 0..n {
            if dist_q[q] == usize::MAX {
                ordered.push(q);
            }
        }
        // Reverse so qubits FAR from q_seed are eliminated FIRST and qubits NEAR q_seed are FREE!
        ordered.reverse();
        let mut inv_perm = vec![0usize; n];
        for (new_pos, &old_q) in ordered.iter().enumerate() {
            inv_perm[old_q] = new_pos;
        }
        let mut h_span = BitPackedGF3Span::new(n, h_rows.len());
        let mut buf = Vec::new();
        for row in h_rows {
            buf.clear();
            for &(q, v) in row {
                buf.push((inv_perm[q], v));
            }
            h_span.add_row(&buf);
        }
        let free_cols = h_span.free_columns();
        // Probe the LAST (closest-to-seed!) free columns first!
        let n_probe = 16.min(free_cols.len());
        for i in 0..n_probe {
            let fc = free_cols[free_cols.len() - 1 - i];
            let z_perm = h_span.extract_kernel_vector(fc);
            let mut z = vec![0u8; n];
            for (new_pos, &v) in z_perm.iter().enumerate() {
                if v != 0 {
                    z[ordered[new_pos]] = v;
                }
            }
            let sp = sparse_from_dense(&z);
            if !stab_span.in_span(&sp) {
                verify_and_record(&mut z, stab_span);
            }
        }
    }

    // (B) Randomized ISD trials
    let mut perm: Vec<usize> = (0..n).collect();
    let mut inv_perm = vec![0usize; n];
    for trial in 0..n_isd_trials {
        if trial > 0 {
            for i in (1..n).rev() {
                let j = rng.next_usize(i + 1);
                perm.swap(i, j);
            }
        }
        for (new_pos, &old_q) in perm.iter().enumerate() {
            inv_perm[old_q] = new_pos;
        }
        let mut h_span = BitPackedGF3Span::new(n, h_rows.len());
        let mut buf = Vec::new();
        for row in h_rows {
            buf.clear();
            for &(q, v) in row {
                buf.push((inv_perm[q], v));
            }
            h_span.add_row(&buf);
        }
        let free_cols = h_span.free_columns();
        let probe_limit = if n <= 500 { free_cols.len() } else { 16.min(free_cols.len()) };
        for fi in 0..probe_limit {
            let fc = if probe_limit == free_cols.len() {
                free_cols[fi]
            } else {
                free_cols[rng.next_usize(free_cols.len())]
            };
            let z_perm = h_span.extract_kernel_vector(fc);
            let mut z = vec![0u8; n];
            for (new_pos, &v) in z_perm.iter().enumerate() {
                if v != 0 {
                    z[perm[new_pos]] = v;
                }
            }
            let sp = sparse_from_dense(&z);
            if !stab_span.in_span(&sp) {
                verify_and_record(&mut z, stab_span);
            }
        }
    }
    best_wt
}

/// Find all nontrivial weight-2 cycles [(p1, 1), (p2, c2)] in ker(H) \ im(G^T).
fn find_weight2_cycles(
    n: usize,
    h_cols: &[Vec<(usize, u8)>],
    stab_span: &mut BitPackedGF3Span,
) -> Vec<(usize, usize, u8)> {
    let mut out = Vec::new();
    for p1 in 0..n {
        for p2 in (p1 + 1)..n {
            if h_cols[p1].len() != h_cols[p2].len() {
                continue;
            }
            for c2 in 1u8..=2u8 {
                let mut ok = true;
                for (a, b) in h_cols[p1].iter().zip(h_cols[p2].iter()) {
                    if a.0 != b.0 || (a.1 + b.1 * c2) % 3 != 0 {
                        ok = false;
                        break;
                    }
                }
                if ok && !stab_span.in_span(&[(p1, 1), (p2, c2)]) {
                    out.push((p1, p2, c2));
                }
            }
        }
    }
    out
}

/// Lift base weight-2 cycles from M_Davis into connected preimage components of a degree-m cover.
/// Every connected preimage component is explicitly verified: H z = 0 mod 3 AND z not in im(G^T).
fn transfer_component_upper_bound(
    n: usize,
    base_pent_of: &[usize],
    base_wt2: &[(usize, usize, u8)],
    h_rows: &[Vec<(usize, u8)>],
    h_cols: &[Vec<(usize, u8)>],
    stab_rows: &[Vec<(usize, u8)>],
    stab_span: &mut BitPackedGF3Span,
) -> usize {
    if base_pent_of.is_empty() || base_wt2.is_empty() {
        return n + 1;
    }
    let mut preimage = vec![Vec::<usize>::new(); 144];
    for (qp, &bp) in base_pent_of.iter().enumerate() {
        preimage[bp].push(qp);
    }
    let mut best_wt = n + 1;
    let mut in_subset = vec![0u8; n];
    let mut visited = vec![false; n];
    for &(p1, p2, c2) in base_wt2 {
        let mut nodes = Vec::with_capacity(preimage[p1].len() + preimage[p2].len());
        for &q in &preimage[p1] {
            in_subset[q] = 1;
            visited[q] = false;
            nodes.push(q);
        }
        for &q in &preimage[p2] {
            in_subset[q] = c2;
            visited[q] = false;
            nodes.push(q);
        }
        for &start in &nodes {
            if visited[start] {
                continue;
            }
            let mut comp = Vec::new();
            let mut q = VecDeque::new();
            visited[start] = true;
            q.push_back(start);
            while let Some(u) = q.pop_front() {
                comp.push(u);
                for &(chk, _) in &h_cols[u] {
                    for &(v, _) in &h_rows[chk] {
                        if in_subset[v] != 0 && !visited[v] {
                            visited[v] = true;
                            q.push_back(v);
                        }
                    }
                }
            }
            let mut z = vec![0u8; n];
            for &u in &comp {
                z[u] = in_subset[u];
            }
            let syn = apply_gf3_rows(h_rows, &z);
            if !syn.iter().all(|&s| s == 0) {
                continue;
            }
            let sp = sparse_from_dense(&z);
            if stab_span.in_span(&sp) {
                continue;
            }
            let wt = greedy_reduce_logical(&mut z, stab_rows);
            if wt < best_wt {
                let syn_r = apply_gf3_rows(h_rows, &z);
                assert!(syn_r.iter().all(|&s| s == 0));
                let sp_r = sparse_from_dense(&z);
                assert!(!stab_span.in_span(&sp_r));
                assert_eq!(sp_r.len(), wt);
                best_wt = wt;
            }
        }
        for &u in &nodes {
            in_subset[u] = 0;
        }
    }
    best_wt
}

fn audit_complex(
    cx: &ChainComplex4D,
    exhaustive_limit: usize,
    isd_trials: usize,
    ball_seeds: usize,
    base_wt2_z: &[(usize, usize, u8)],
    base_wt2_x: &[(usize, usize, u8)],
    seed: u64,
) -> CodeAuditResult {
    let t0 = Instant::now();
    let d1_cols_z = transpose_sparse_z(cx.f1, &cx.d1_rows_z);
    let d2_cols_z = transpose_sparse_z(cx.f2, &cx.d2_rows_z);

    let (z12, f12) = check_composition_z(cx.f0, &d1_cols_z, &d2_cols_z);
    let (z23, f23) = check_composition_z(cx.f1, &d2_cols_z, &cx.d3_cols_z);
    let (z34, f34) = check_composition_z(cx.f2, &cx.d3_cols_z, &cx.d4_cols_z);
    assert_eq!((z12, z23, z34), (0, 0, 0), "{} must have 0 Z-chain defects", cx.name);
    assert_eq!((f12, f23, f34), (0, 0, 0), "{} must have 0 GF(3)-chain defects", cx.name);

    let mx_rows = to_gf3_sparse(&cx.d1_rows_z);
    let hx_rows = to_gf3_sparse(&cx.d2_rows_z);
    let hz_rows = to_gf3_sparse(&cx.d3_cols_z);
    let mz_rows = to_gf3_sparse(&cx.d4_cols_z);

    let hx_cols = to_gf3_sparse(&d2_cols_z);
    let d3_rows_z = transpose_sparse_z(cx.f2, &cx.d3_cols_z);
    let hz_cols = to_gf3_sparse(&d3_rows_z);

    let rk_d1 = gf3_rank(cx.f1, &mx_rows);
    let mut span_hx = BitPackedGF3Span::new(cx.f2, hx_rows.len());
    for r in &hx_rows {
        span_hx.add_row(r);
    }
    let rk_d2 = span_hx.rank;

    let mut span_hz = BitPackedGF3Span::new(cx.f2, hz_rows.len());
    for r in &hz_rows {
        span_hz.add_row(r);
    }
    let rk_d3 = span_hz.rank;
    let rk_d4 = gf3_rank(cx.f3, &mz_rows);

    let b0 = cx.f0 - rk_d1;
    let b1 = cx.f1 - rk_d1 - rk_d2;
    let b2 = cx.f2 - rk_d2 - rk_d3;
    let b3 = cx.f3 - rk_d3 - rk_d4;
    let b4 = cx.f4 - rk_d4;

    let chi = (cx.f0 as i64) - (cx.f1 as i64) + (cx.f2 as i64) - (cx.f3 as i64) + (cx.f4 as i64);
    let chi_betti = (b0 as i64) - (b1 as i64) + (b2 as i64) - (b3 as i64) + (b4 as i64);
    assert_eq!(chi, chi_betti);
    let poincare_ok = b0 == 1 && b4 == 1 && b1 == b3 && chi == (2 - 2 * (b1 as i64) + (b2 as i64));
    assert!(poincare_ok);

    // Live single-shot meta-check noise isolation tests (200 deterministic trials each)
    let mut rng = DetRng::new(seed ^ 0x4d455441);
    let mut mx_iso_defects = 0usize;
    let mut mz_iso_defects = 0usize;
    for _ in 0..200 {
        let e_z: Vec<u8> = (0..cx.f2).map(|_| (rng.next_u64() % 3) as u8).collect();
        let m_x: Vec<u8> = (0..cx.f1).map(|_| (rng.next_u64() % 3) as u8).collect();
        let he_x = apply_gf3_rows(&hx_rows, &e_z);
        let s_obs_x: Vec<u8> = (0..cx.f1).map(|i| (he_x[i] + m_x[i]) % 3).collect();
        if apply_gf3_rows(&mx_rows, &s_obs_x) != apply_gf3_rows(&mx_rows, &m_x) {
            mx_iso_defects += 1;
        }

        let e_x: Vec<u8> = (0..cx.f2).map(|_| (rng.next_u64() % 3) as u8).collect();
        let m_z: Vec<u8> = (0..cx.f3).map(|_| (rng.next_u64() % 3) as u8).collect();
        let he_z = apply_gf3_rows(&hz_rows, &e_x);
        let s_obs_z: Vec<u8> = (0..cx.f3).map(|i| (he_z[i] + m_z[i]) % 3).collect();
        if apply_gf3_rows(&mz_rows, &s_obs_z) != apply_gf3_rows(&mz_rows, &m_z) {
            mz_iso_defects += 1;
        }
    }
    assert_eq!(mx_iso_defects, 0);
    assert_eq!(mz_iso_defects, 0);

    // Check fraction of single X-check readout faults uniquely identified by M_X = d_1
    let mx_cols = to_gf3_sparse(&d1_cols_z);
    let mut sig_counts = HashMap::<Vec<(usize, u8)>, usize>::new();
    for e in 0..cx.f1 {
        for val in 1u8..=2u8 {
            let sig: Vec<(usize, u8)> = mx_cols[e]
                .iter()
                .map(|&(v, c)| (v, (c * val) % 3))
                .collect();
            *sig_counts.entry(sig).or_insert(0) += 1;
        }
    }
    let mut unique_cnt = 0usize;
    for (sig, cnt) in &sig_counts {
        if !sig.is_empty() && *cnt == 1 {
            unique_cnt += 1;
        }
    }
    let single_x_readout_unique_pct = 100.0 * (unique_cnt as f64) / ((2 * cx.f1) as f64);

    let hx_row_wt_hist = weight_histogram(&hx_rows);
    let hx_col_wt_hist = weight_histogram(&hx_cols);
    let hz_row_wt_hist = weight_histogram(&hz_rows);
    let hz_col_wt_hist = weight_histogram(&hz_cols);
    let mx_row_wt_hist = weight_histogram(&mx_rows);
    let mz_row_wt_hist = weight_histogram(&mz_rows);
    let max_hx = *hx_row_wt_hist.keys().next_back().unwrap_or(&0);
    let max_hz = *hz_row_wt_hist.keys().next_back().unwrap_or(&0);
    let max_check_weight = max_hx.max(max_hz);

    // Distance bounds
    let dz_found = exhaustive_low_weight_gf3_distance(
        cx.f2,
        &hx_rows,
        &hx_cols,
        &mut span_hz,
        exhaustive_limit,
    );
    let (dz_lower, dz_upper, dz_exact) = if let Some(w) = dz_found {
        (w, w, true)
    } else {
        let up_transfer = transfer_component_upper_bound(
            cx.f2,
            &cx.base_pent_of,
            base_wt2_z,
            &hx_rows,
            &hx_cols,
            &hz_rows,
            &mut span_hz,
        );
        let up_isd = upper_bound_gf3_distance(
            cx.f2,
            &hx_rows,
            &hx_cols,
            &hz_rows,
            &mut span_hz,
            isd_trials,
            ball_seeds,
            seed ^ 0x1111,
        );
        let up = up_transfer.min(up_isd);
        let lo = exhaustive_limit + 1;
        assert!(lo <= up, "dz lower {} > upper {} on {}", lo, up, cx.name);
        (lo, up, lo == up)
    };

    let dx_found = exhaustive_low_weight_gf3_distance(
        cx.f2,
        &hz_rows,
        &hz_cols,
        &mut span_hx,
        exhaustive_limit,
    );
    let (dx_lower, dx_upper, dx_exact) = if let Some(w) = dx_found {
        (w, w, true)
    } else {
        let up_transfer = transfer_component_upper_bound(
            cx.f2,
            &cx.base_pent_of,
            base_wt2_x,
            &hz_rows,
            &hz_cols,
            &hx_rows,
            &mut span_hx,
        );
        let up_isd = upper_bound_gf3_distance(
            cx.f2,
            &hz_rows,
            &hz_cols,
            &hx_rows,
            &mut span_hx,
            isd_trials,
            ball_seeds,
            seed ^ 0x2222,
        );
        let up = up_transfer.min(up_isd);
        let lo = exhaustive_limit + 1;
        assert!(lo <= up, "dx lower {} > upper {} on {}", lo, up, cx.name);
        (lo, up, lo == up)
    };

    let n = cx.f2;
    let k = b2;
    let rate = (k as f64) / (n as f64);
    let equiv_qubits = (k as f64) * 3.0_f64.log2();

    CodeAuditResult {
        name: cx.name.clone(),
        family: cx.family.clone(),
        cover_degree: cx.cover_degree,
        f: [cx.f0, cx.f1, cx.f2, cx.f3, cx.f4],
        chi,
        z_defects: [z12, z23, z34],
        gf3_defects: [f12, f23, f34],
        ranks_gf3: [rk_d1, rk_d2, rk_d3, rk_d4],
        betti_gf3: [b0, b1, b2, b3, b4],
        poincare_duality_ok: poincare_ok,
        n,
        k,
        rate,
        equiv_qubits,
        hx_row_wt_hist,
        hx_col_wt_hist,
        hz_row_wt_hist,
        hz_col_wt_hist,
        mx_row_wt_hist,
        mz_row_wt_hist,
        max_check_weight,
        mx_noise_iso_defects: mx_iso_defects,
        mz_noise_iso_defects: mz_iso_defects,
        single_x_readout_unique_pct,
        dz_lower,
        dz_upper,
        dz_exact,
        dx_lower,
        dx_upper,
        dx_exact,
        exhaustive_search_limit: exhaustive_limit,
        elapsed_ms: t0.elapsed().as_millis(),
    }
}

// =================================================================================================
// 4. FAMILY A: DAVIS 120-CELL COMPACT 4-MANIFOLD {5,3,3,5} & UNRAMIFIED COVERS
// =================================================================================================

struct DavisBaseData {
    gen_idx: Vec<usize>,
    gen_dir: Vec<i32>,
    canon_u: Vec<usize>,
    pent_relators: Vec<Vec<(usize, i32)>>,
    pent_orbit: Vec<usize>,
    edge_oriented_verts: Vec<(usize, usize)>,
    pent_edge_signs: Vec<Vec<(usize, i32)>>,
    dodec_pent_signs: Vec<Vec<(usize, i32)>>,
}

fn build_davis_base(p120: &Polytope120) -> DavisBaseData {
    let mut gen_idx = vec![0usize; 120];
    let mut gen_dir = vec![0i32; 120];
    let mut canon_u = Vec::with_capacity(60);
    for u in 0..120 {
        let nu = p120.neg[u];
        if u < nu {
            let gid = canon_u.len();
            canon_u.push(u);
            gen_idx[u] = gid;
            gen_dir[u] = 1;
            gen_idx[nu] = gid;
            gen_dir[nu] = -1;
        }
    }
    assert_eq!(canon_u.len(), 60);

    let mut pent_orbit = vec![usize::MAX; 720];
    let mut pent_relators = Vec::with_capacity(144);
    for p0 in 0..720 {
        if pent_orbit[p0] != usize::MAX {
            continue;
        }
        let oid = pent_relators.len();
        let [a0, b0] = p120.pentagons[p0];
        let mut cur_a = a0;
        let mut cur_b = b0;
        let mut cycle = Vec::new();
        let mut relator = Vec::new();
        for _step in 0..5 {
            let pair = if cur_a < cur_b { [cur_a, cur_b] } else { [cur_b, cur_a] };
            let pid = *p120.pent_map.get(&pair).unwrap();
            cycle.push(pid);
            let target = p120.neg[cur_a];
            relator.push((gen_idx[target], gen_dir[target]));
            let next_a = p120.refl[cur_a][cur_b];
            let next_b = p120.neg[cur_a];
            cur_a = next_a;
            cur_b = next_b;
        }
        assert_eq!(cur_a, a0);
        assert_eq!(cur_b, b0);
        for &pid in &cycle {
            pent_orbit[pid] = oid;
        }
        pent_relators.push(relator);
    }
    assert_eq!(pent_relators.len(), 144);

    let mut edge_orbit = vec![usize::MAX; 1200];
    let mut edge_oriented_verts = vec![(0usize, 0usize); 1200];
    let mut edge_dir_vec = vec![[ZPhi::ZERO; 4]; 1200];
    let mut n_edge_orbits = 0usize;

    for e0 in 0..1200 {
        if edge_orbit[e0] != usize::MAX {
            continue;
        }
        let oid = n_edge_orbits;
        n_edge_orbits += 1;
        let ([v0, v1], [z0, z1]) = p120.edge_endpoints[e0];
        let rep_dir = v4_sub(p120.verts[z1], p120.verts[z0]);
        let mut q = VecDeque::new();
        edge_orbit[e0] = oid;
        edge_oriented_verts[e0] = (v0, v1);
        edge_dir_vec[e0] = rep_dir;
        q.push_back(e0);
        let mut count = 0usize;
        while let Some(e) = q.pop_front() {
            count += 1;
            let tri = p120.edges[e];
            for &a in &tri {
                let mut ntri = [p120.refl[a][tri[0]], p120.refl[a][tri[1]], p120.refl[a][tri[2]]];
                ntri.sort();
                let ne = *p120.edge_map.get(&ntri).unwrap();
                if edge_orbit[ne] == usize::MAX {
                    edge_orbit[ne] = oid;
                    let ([nv0, nv1], [nz0, nz1]) = p120.edge_endpoints[ne];
                    let d = v4_sub(p120.verts[nz1], p120.verts[nz0]);
                    if d == rep_dir {
                        edge_oriented_verts[ne] = (nv0, nv1);
                        edge_dir_vec[ne] = d;
                    } else {
                        assert_eq!(v4_neg(d), rep_dir);
                        edge_oriented_verts[ne] = (nv1, nv0);
                        edge_dir_vec[ne] = v4_neg(d);
                    }
                    q.push_back(ne);
                }
            }
        }
        assert_eq!(count, 20);
    }
    assert_eq!(n_edge_orbits, 60);

    let mut orbit_frame = vec![([ZPhi::ZERO; 4], [ZPhi::ZERO; 4]); 144];
    let mut orbit_done = vec![false; 144];
    for p in 0..720 {
        let oid = pent_orbit[p];
        if orbit_done[oid] {
            continue;
        }
        let [u, v] = p120.pentagons[p];
        let e0 = p120.pent_edges[p][0].0;
        let t1 = edge_dir_vec[e0];
        let mut t2 = [ZPhi::ZERO; 4];
        for &(ek, _) in &p120.pent_edges[p][1..] {
            let cand = edge_dir_vec[ek];
            if det4(p120.verts[u], p120.verts[v], t1, cand).sign() != 0 {
                t2 = cand;
                break;
            }
        }
        orbit_frame[oid] = (t1, t2);
        orbit_done[oid] = true;
    }

    let mut pent_edge_signs = Vec::with_capacity(720);
    for p in 0..720 {
        let [u, v] = p120.pentagons[p];
        let (t1, t2) = orbit_frame[pent_orbit[p]];
        let s_frame = det4(p120.verts[u], p120.verts[v], t1, t2).sign();
        assert_ne!(s_frame, 0);
        let mut inc = Vec::with_capacity(5);
        for &(eid, w) in &p120.pent_edges[p] {
            let s_edge = det4(p120.verts[u], p120.verts[v], p120.verts[w], edge_dir_vec[eid]).sign();
            assert_ne!(s_edge, 0);
            inc.push((eid, s_edge * s_frame));
        }
        pent_edge_signs.push(inc);
    }

    let mut dodec_pent_signs = Vec::with_capacity(120);
    for u in 0..120 {
        let mut inc = Vec::with_capacity(12);
        for &(pid, v) in &p120.dodec_pents[u] {
            let (t1, t2) = orbit_frame[pent_orbit[pid]];
            let sgn = det4(p120.verts[u], p120.verts[v], t1, t2).sign();
            assert_ne!(sgn, 0);
            inc.push((pid, sgn));
        }
        dodec_pent_signs.push(inc);
    }

    DavisBaseData {
        gen_idx,
        gen_dir,
        canon_u,
        pent_relators,
        pent_orbit,
        edge_oriented_verts,
        pent_edge_signs,
        dodec_pent_signs,
    }
}

fn build_davis_cover(
    name: &str,
    p120: &Polytope120,
    base: &DavisBaseData,
    m: usize,
    group_mul: &dyn Fn(usize, usize) -> usize,
    gen_img: &[usize],
    gen_inv: &[usize],
) -> ChainComplex4D {
    let g_of_target = |target_u: usize| -> usize {
        let gid = base.gen_idx[target_u];
        if base.gen_dir[target_u] == 1 {
            gen_img[gid]
        } else {
            gen_inv[gid]
        }
    };

    for (r_idx, rel) in base.pent_relators.iter().enumerate() {
        let mut acc = 0usize;
        for &(gid, dir) in rel {
            let step = if dir == 1 { gen_img[gid] } else { gen_inv[gid] };
            acc = group_mul(acc, step);
        }
        assert_eq!(acc, 0, "relator {} failed in {}", r_idx, name);
    }

    let f4 = m;
    let f3 = 60 * m;

    let mut pent_id = vec![usize::MAX; m * 720];
    let mut pent_reps: Vec<(usize, usize)> = Vec::with_capacity(144 * m);
    for h0 in 0..m {
        for p0 in 0..720 {
            if pent_id[h0 * 720 + p0] != usize::MAX {
                continue;
            }
            let id = pent_reps.len();
            pent_reps.push((h0, p0));
            let mut q = VecDeque::new();
            pent_id[h0 * 720 + p0] = id;
            q.push_back((h0, p0));
            let mut sz = 0usize;
            while let Some((h, p)) = q.pop_front() {
                sz += 1;
                let [a, b] = p120.pentagons[p];
                for &(out_f, other_f) in &[(a, b), (b, a)] {
                    let target = p120.neg[out_f];
                    let nh = group_mul(h, g_of_target(target));
                    let nb = p120.refl[out_f][other_f];
                    let pair = if target < nb { [target, nb] } else { [nb, target] };
                    let np = *p120.pent_map.get(&pair).unwrap();
                    if pent_id[nh * 720 + np] == usize::MAX {
                        pent_id[nh * 720 + np] = id;
                        q.push_back((nh, np));
                    }
                }
            }
            assert_eq!(sz, 5);
        }
    }
    let f2 = pent_reps.len();
    assert_eq!(f2, 144 * m);

    let mut edge_id = vec![usize::MAX; m * 1200];
    let mut edge_reps: Vec<(usize, usize)> = Vec::with_capacity(60 * m);
    for h0 in 0..m {
        for e0 in 0..1200 {
            if edge_id[h0 * 1200 + e0] != usize::MAX {
                continue;
            }
            let id = edge_reps.len();
            edge_reps.push((h0, e0));
            let mut q = VecDeque::new();
            edge_id[h0 * 1200 + e0] = id;
            q.push_back((h0, e0));
            let mut sz = 0usize;
            while let Some((h, e)) = q.pop_front() {
                sz += 1;
                let tri = p120.edges[e];
                for &out_f in &tri {
                    let target = p120.neg[out_f];
                    let nh = group_mul(h, g_of_target(target));
                    let mut ntri = [
                        p120.refl[out_f][tri[0]],
                        p120.refl[out_f][tri[1]],
                        p120.refl[out_f][tri[2]],
                    ];
                    ntri.sort();
                    let ne = *p120.edge_map.get(&ntri).unwrap();
                    if edge_id[nh * 1200 + ne] == usize::MAX {
                        edge_id[nh * 1200 + ne] = id;
                        q.push_back((nh, ne));
                    }
                }
            }
            assert_eq!(sz, 20);
        }
    }
    let f1 = edge_reps.len();
    assert_eq!(f1, 60 * m);

    let mut vert_id = vec![usize::MAX; m * 600];
    let mut vert_reps: Vec<(usize, usize)> = Vec::with_capacity(m);
    for h0 in 0..m {
        for v0 in 0..600 {
            if vert_id[h0 * 600 + v0] != usize::MAX {
                continue;
            }
            let id = vert_reps.len();
            vert_reps.push((h0, v0));
            let mut q = VecDeque::new();
            vert_id[h0 * 600 + v0] = id;
            q.push_back((h0, v0));
            let mut sz = 0usize;
            while let Some((h, v)) = q.pop_front() {
                sz += 1;
                let quad = p120.p_verts[v];
                for &out_f in &quad {
                    let target = p120.neg[out_f];
                    let nh = group_mul(h, g_of_target(target));
                    let mut nquad = [
                        p120.refl[out_f][quad[0]],
                        p120.refl[out_f][quad[1]],
                        p120.refl[out_f][quad[2]],
                        p120.refl[out_f][quad[3]],
                    ];
                    nquad.sort();
                    let nv = *p120.p_vert_map.get(&nquad).unwrap();
                    if vert_id[nh * 600 + nv] == usize::MAX {
                        vert_id[nh * 600 + nv] = id;
                        q.push_back((nh, nv));
                    }
                }
            }
            assert_eq!(sz, 600);
        }
    }
    let f0 = vert_reps.len();
    assert_eq!(f0, m);

    let mut d1_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); f0];
    for (eid, &(h, e)) in edge_reps.iter().enumerate() {
        let (vf, vt) = base.edge_oriented_verts[e];
        let qvf = vert_id[h * 600 + vf];
        let qvt = vert_id[h * 600 + vt];
        if qvf != qvt {
            d1_rows_z[qvt].push((eid, 1));
            d1_rows_z[qvf].push((eid, -1));
        }
    }

    let mut d2_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); f1];
    for (pid, &(h, p)) in pent_reps.iter().enumerate() {
        let mut acc = BTreeMap::<usize, i32>::new();
        for &(e_loc, sgn) in &base.pent_edge_signs[p] {
            let qe = edge_id[h * 1200 + e_loc];
            *acc.entry(qe).or_insert(0) += sgn;
        }
        for (qe, sgn) in acc {
            if sgn != 0 {
                d2_rows_z[qe].push((pid, sgn));
            }
        }
    }

    let mut d3_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(f3);
    for h in 0..m {
        for gid in 0..60 {
            let u = base.canon_u[gid];
            let mut acc = BTreeMap::<usize, i32>::new();
            for &(p_loc, sgn) in &base.dodec_pent_signs[u] {
                let qp = pent_id[h * 720 + p_loc];
                *acc.entry(qp).or_insert(0) += sgn;
            }
            let col: Vec<(usize, i32)> = acc.into_iter().filter(|&(_, s)| s != 0).collect();
            d3_cols_z.push(col);
        }
    }

    let mut d4_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(f4);
    for h in 0..m {
        let mut acc = BTreeMap::<usize, i32>::new();
        for gid in 0..60 {
            let c_plus = h * 60 + gid;
            *acc.entry(c_plus).or_insert(0) += 1;
            let h_other = group_mul(h, gen_img[gid]);
            let c_minus = h_other * 60 + gid;
            *acc.entry(c_minus).or_insert(0) -= 1;
        }
        let col: Vec<(usize, i32)> = acc.into_iter().filter(|&(_, s)| s != 0).collect();
        d4_cols_z.push(col);
    }

    let base_pent_of: Vec<usize> = pent_reps.iter().map(|&(_, p)| base.pent_orbit[p]).collect();

    ChainComplex4D {
        name: name.to_string(),
        family: "Davis {5,3,3,5}".to_string(),
        cover_degree: m,
        f0,
        f1,
        f2,
        f3,
        f4,
        d1_rows_z,
        d2_rows_z,
        d3_cols_z,
        d4_cols_z,
        base_pent_of,
    }
}

fn extract_davis_h1_basis_mod_p(base: &DavisBaseData, p: usize) -> Vec<Vec<usize>> {
    let n = 60;
    let m = base.pent_relators.len();
    let mut mat = vec![vec![0usize; n]; m];
    for (r, rel) in base.pent_relators.iter().enumerate() {
        for &(gid, dir) in rel {
            let v = if dir == 1 { 1 } else { p - 1 };
            mat[r][gid] = (mat[r][gid] + v) % p;
        }
    }
    let inv = |x: usize| -> usize {
        for y in 1..p {
            if (x * y) % p == 1 {
                return y;
            }
        }
        unreachable!()
    };
    let mut piv_col = vec![None::<usize>; m];
    let mut is_piv = vec![false; n];
    let mut row = 0usize;
    for col in 0..n {
        let mut found = None;
        for r in row..m {
            if mat[r][col] != 0 {
                found = Some(r);
                break;
            }
        }
        let Some(r_piv) = found else {
            continue;
        };
        mat.swap(row, r_piv);
        let s = inv(mat[row][col]);
        for c in col..n {
            mat[row][c] = (mat[row][c] * s) % p;
        }
        for r in 0..m {
            if r != row && mat[r][col] != 0 {
                let f = mat[r][col];
                for c in col..n {
                    mat[r][c] = (mat[r][c] + p - (f * mat[row][c]) % p) % p;
                }
            }
        }
        piv_col[row] = Some(col);
        is_piv[col] = true;
        row += 1;
    }
    let free_cols: Vec<usize> = (0..n).filter(|&c| !is_piv[c]).collect();
    let mut basis = Vec::with_capacity(free_cols.len());
    for &fc in &free_cols {
        let mut vec_k = vec![0usize; n];
        vec_k[fc] = 1;
        for r in 0..row {
            let pc = piv_col[r].unwrap();
            let v = mat[r][fc];
            if v != 0 {
                vec_k[pc] = (p - v) % p;
            }
        }
        basis.push(vec_k);
    }
    basis
}

fn select_best_abelian_cover(
    basis: &[Vec<usize>],
    p: usize,
    dim: usize,
    seed: u64,
) -> (Vec<usize>, Vec<usize>, usize) {
    let b_len = basis.len();
    let mut rng = DetRng::new(seed);
    let mut best_nonzero = 0usize;
    let mut best_distinct = 0usize;
    let mut best_vecs: Vec<Vec<usize>> = Vec::new();

    for _ in 0..600 {
        let mut vecs = Vec::with_capacity(dim);
        for d in 0..dim {
            let mut v = vec![0usize; 60];
            for i in 0..b_len {
                let coeff = (rng.next_u64() as usize) % p;
                if coeff != 0 {
                    for g in 0..60 {
                        v[g] = (v[g] + coeff * basis[i][g]) % p;
                    }
                }
            }
            if v.iter().all(|&x| x == 0) {
                v = basis[d % b_len].clone();
            }
            vecs.push(v);
        }
        let mut nonzero = 0usize;
        let mut distinct = BTreeSet::new();
        for g in 0..60 {
            let mut code = 0usize;
            for d in 0..dim {
                code = code * p + vecs[d][g];
            }
            if code != 0 {
                nonzero += 1;
                distinct.insert(code);
            }
        }
        if nonzero > best_nonzero || (nonzero == best_nonzero && distinct.len() > best_distinct) {
            best_nonzero = nonzero;
            best_distinct = distinct.len();
            best_vecs = vecs;
            if best_nonzero == 60 && best_distinct >= (p.pow(dim as u32) - 1).min(60) {
                break;
            }
        }
    }

    let mut gen_img = vec![0usize; 60];
    let mut gen_inv = vec![0usize; 60];
    for g in 0..60 {
        let mut code = 0usize;
        let mut inv_code = 0usize;
        for d in 0..dim {
            let c = best_vecs[d][g];
            let ic = (p - c) % p;
            code = code * p + c;
            inv_code = inv_code * p + ic;
        }
        gen_img[g] = code;
        gen_inv[g] = inv_code;
    }
    (gen_img, gen_inv, best_nonzero)
}

fn fp_pow_mul(p: usize, dim: usize, a: usize, b: usize) -> usize {
    let mut aa = a;
    let mut bb = b;
    let mut out = 0usize;
    let mut place = 1usize;
    for _ in 0..dim {
        let da = aa % p;
        let db = bb % p;
        out += ((da + db) % p) * place;
        aa /= p;
        bb /= p;
        place *= p;
    }
    out
}

// =================================================================================================
// 5. FAMILY B: COMPACT RIGHT-ANGLED 120-CELL {5,3,3,4} MANIFOLD (WEIGHT-6 X, WEIGHT-12 Z, WEIGHT-8 M_X)
// =================================================================================================

fn gf2_rank_4(vecs: &[u8]) -> usize {
    let mut basis = [0u8; 8];
    let mut rk = 0usize;
    for &raw in vecs {
        let mut x = raw;
        while x != 0 {
            let b = x.trailing_zeros() as usize;
            if basis[b] == 0 {
                basis[b] = x;
                rk += 1;
                break;
            }
            x ^= basis[b];
        }
    }
    rk
}

fn find_right_angled_120cell_coloring(p120: &Polytope120, r: usize) -> Option<Vec<u8>> {
    let palette: Vec<u8> = (1u8..(1u8 << r))
        .filter(|&x| x.count_ones() % 2 == 1)
        .collect();
    let mut vert_cliques = vec![Vec::<[usize; 4]>::new(); 120];
    for &q in &p120.p_verts {
        for &u in &q {
            vert_cliques[u].push(q);
        }
    }

    let mut rng = DetRng::new(0x5334_1200 + (r as u64));
    for attempt in 0..200 {
        let mut color = vec![0u8; 120];
        let mut order: Vec<usize> = (0..120).collect();
        if attempt > 0 {
            for i in (1..120).rev() {
                let j = rng.next_usize(i + 1);
                order.swap(i, j);
            }
        }
        let mut ok_all = true;
        for &u in &order {
            let mut valid = Vec::new();
            for &c in &palette {
                let mut ok = true;
                for &q in &vert_cliques[u] {
                    let mut tmp = [0u8; 4];
                    let mut len = 0usize;
                    tmp[len] = c;
                    len += 1;
                    for &v in &q {
                        if v != u && color[v] != 0 {
                            tmp[len] = color[v];
                            len += 1;
                        }
                    }
                    if gf2_rank_4(&tmp[..len]) < len {
                        ok = false;
                        break;
                    }
                }
                if ok {
                    valid.push(c);
                }
            }
            if valid.is_empty() {
                ok_all = false;
                break;
            }
            let pick = valid[rng.next_usize(valid.len())];
            color[u] = pick;
        }
        if ok_all {
            for &q in &p120.p_verts {
                let cs = [color[q[0]], color[q[1]], color[q[2]], color[q[3]]];
                assert_eq!(gf2_rank_4(&cs), 4);
                for c in cs {
                    assert_eq!(c.count_ones() % 2, 1);
                }
            }
            return Some(color);
        }
    }
    None
}

fn build_right_angled_120cell_manifold(
    name: &str,
    p120: &Polytope120,
    r: usize,
    color: &[u8],
) -> ChainComplex4D {
    let n_sheets = 1usize << r;
    let mut edge_dir_vec = Vec::with_capacity(1200);
    let mut edge_oriented_verts = Vec::with_capacity(1200);
    for e in 0..1200 {
        let ([v0, v1], [z0, z1]) = p120.edge_endpoints[e];
        edge_oriented_verts.push((v0, v1));
        edge_dir_vec.push(v4_sub(p120.verts[z1], p120.verts[z0]));
    }
    let mut pent_frame = Vec::with_capacity(720);
    let mut pent_edge_signs = Vec::with_capacity(720);
    for p in 0..720 {
        let [u, v] = p120.pentagons[p];
        let t1 = edge_dir_vec[p120.pent_edges[p][0].0];
        let mut t2 = [ZPhi::ZERO; 4];
        for &(ek, _) in &p120.pent_edges[p][1..] {
            let cand = edge_dir_vec[ek];
            if det4(p120.verts[u], p120.verts[v], t1, cand).sign() != 0 {
                t2 = cand;
                break;
            }
        }
        let s_frame = det4(p120.verts[u], p120.verts[v], t1, t2).sign();
        assert_ne!(s_frame, 0);
        let mut inc = Vec::with_capacity(5);
        for &(eid, w) in &p120.pent_edges[p] {
            let s_edge = det4(p120.verts[u], p120.verts[v], p120.verts[w], edge_dir_vec[eid]).sign();
            assert_ne!(s_edge, 0);
            inc.push((eid, s_edge * s_frame));
        }
        pent_frame.push((t1, t2));
        pent_edge_signs.push(inc);
    }
    let mut dodec_pent_signs = Vec::with_capacity(120);
    for u in 0..120 {
        let mut inc = Vec::with_capacity(12);
        for &(pid, v) in &p120.dodec_pents[u] {
            let (t1, t2) = pent_frame[pid];
            let sgn = det4(p120.verts[u], p120.verts[v], t1, t2).sign();
            assert_ne!(sgn, 0);
            inc.push((pid, sgn));
        }
        dodec_pent_signs.push(inc);
    }

    let coset_min = |h: usize, gens: &[u8]| -> usize {
        let mut best = h;
        let k = gens.len();
        for mask in 1..(1usize << k) {
            let mut x = h;
            for i in 0..k {
                if (mask & (1 << i)) != 0 {
                    x ^= gens[i] as usize;
                }
            }
            if x < best {
                best = x;
            }
        }
        best
    };

    let f4 = n_sheets;

    let mut d3_map = HashMap::<(usize, usize), usize>::new();
    let mut d3_reps: Vec<(usize, usize)> = Vec::with_capacity(60 * n_sheets);
    for h in 0..n_sheets {
        for u in 0..120 {
            let ch = coset_min(h, &[color[u]]);
            if ch == h {
                let id = d3_reps.len();
                d3_map.insert((ch, u), id);
                d3_reps.push((ch, u));
            }
        }
    }
    let f3 = d3_reps.len();
    assert_eq!(f3, 60 * n_sheets);

    let mut d2_map = HashMap::<(usize, usize), usize>::new();
    let mut d2_reps: Vec<(usize, usize)> = Vec::with_capacity(180 * n_sheets);
    for h in 0..n_sheets {
        for p in 0..720 {
            let [u, v] = p120.pentagons[p];
            let ch = coset_min(h, &[color[u], color[v]]);
            if ch == h {
                let id = d2_reps.len();
                d2_map.insert((ch, p), id);
                d2_reps.push((ch, p));
            }
        }
    }
    let f2 = d2_reps.len();
    assert_eq!(f2, 180 * n_sheets);

    let mut d1_map = HashMap::<(usize, usize), usize>::new();
    let mut d1_reps: Vec<(usize, usize)> = Vec::with_capacity(150 * n_sheets);
    for h in 0..n_sheets {
        for e in 0..1200 {
            let [u, v, w] = p120.edges[e];
            let ch = coset_min(h, &[color[u], color[v], color[w]]);
            if ch == h {
                let id = d1_reps.len();
                d1_map.insert((ch, e), id);
                d1_reps.push((ch, e));
            }
        }
    }
    let f1 = d1_reps.len();
    assert_eq!(f1, 150 * n_sheets);

    let mut d0_map = HashMap::<(usize, usize), usize>::new();
    let mut d0_reps: Vec<(usize, usize)> = Vec::with_capacity(600 * n_sheets / 16);
    for h in 0..n_sheets {
        for v in 0..600 {
            let [a, b, c, d] = p120.p_verts[v];
            let ch = coset_min(h, &[color[a], color[b], color[c], color[d]]);
            if ch == h {
                let id = d0_reps.len();
                d0_map.insert((ch, v), id);
                d0_reps.push((ch, v));
            }
        }
    }
    let f0 = d0_reps.len();
    assert_eq!(f0 * 16, 600 * n_sheets);

    let mut d1_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); f0];
    for (eid, &(h, e)) in d1_reps.iter().enumerate() {
        let (vf, vt) = edge_oriented_verts[e];
        let [a0, b0, c0, d0] = p120.p_verts[vf];
        let qvf = *d0_map
            .get(&(coset_min(h, &[color[a0], color[b0], color[c0], color[d0]]), vf))
            .unwrap();
        let [a1, b1, c1, d1] = p120.p_verts[vt];
        let qvt = *d0_map
            .get(&(coset_min(h, &[color[a1], color[b1], color[c1], color[d1]]), vt))
            .unwrap();
        assert_ne!(qvf, qvt);
        d1_rows_z[qvt].push((eid, 1));
        d1_rows_z[qvf].push((eid, -1));
    }

    let mut d2_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); f1];
    for (pid, &(h, p)) in d2_reps.iter().enumerate() {
        for &(e_loc, sgn) in &pent_edge_signs[p] {
            let [u, v, w] = p120.edges[e_loc];
            let qe = *d1_map
                .get(&(coset_min(h, &[color[u], color[v], color[w]]), e_loc))
                .unwrap();
            d2_rows_z[qe].push((pid, sgn));
        }
    }

    let mut d3_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(f3);
    for &(h, u) in &d3_reps {
        let mut col = Vec::with_capacity(12);
        for &(p_loc, sgn) in &dodec_pent_signs[u] {
            let [a, b] = p120.pentagons[p_loc];
            let qp = *d2_map
                .get(&(coset_min(h, &[color[a], color[b]]), p_loc))
                .unwrap();
            col.push((qp, sgn));
        }
        d3_cols_z.push(col);
    }

    let mut d4_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(f4);
    for h in 0..n_sheets {
        let parity_sign: i32 = if h.count_ones() % 2 == 0 { 1 } else { -1 };
        let mut col = Vec::with_capacity(120);
        for u in 0..120 {
            let ch = coset_min(h, &[color[u]]);
            let c3 = *d3_map.get(&(ch, u)).unwrap();
            col.push((c3, parity_sign));
        }
        d4_cols_z.push(col);
    }

    ChainComplex4D {
        name: name.to_string(),
        family: "Right-Angled 120-Cell {5,3,3,4}".to_string(),
        cover_degree: n_sheets,
        f0,
        f1,
        f2,
        f3,
        f4,
        d1_rows_z,
        d2_rows_z,
        d3_cols_z,
        d4_cols_z,
        base_pent_of: Vec::new(),
    }
}

// =================================================================================================
// 6. JSON OUTPUT & MAIN DRIVER
// =================================================================================================

fn fmt_hist(h: &BTreeMap<usize, usize>) -> String {
    let parts: Vec<String> = h.iter().map(|(k, v)| format!("\"{}\": {}", k, v)).collect();
    format!("{{{}}}", parts.join(", "))
}

fn format_audit_json(r: &CodeAuditResult) -> String {
    format!(
        concat!(
            "    {{\n",
            "      \"name\": \"{}\",\n",
            "      \"family\": \"{}\",\n",
            "      \"cover_degree\": {},\n",
            "      \"f_vector\": [{}, {}, {}, {}, {}],\n",
            "      \"chi\": {},\n",
            "      \"z_chain_defects\": [{}, {}, {}],\n",
            "      \"gf3_chain_defects\": [{}, {}, {}],\n",
            "      \"ranks_gf3\": [{}, {}, {}, {}],\n",
            "      \"betti_gf3\": [{}, {}, {}, {}, {}],\n",
            "      \"poincare_duality_ok\": {},\n",
            "      \"n\": {},\n",
            "      \"k\": {},\n",
            "      \"rate\": {:.8},\n",
            "      \"equiv_logical_qubits\": {:.4},\n",
            "      \"max_check_weight\": {},\n",
            "      \"hx_row_weight_hist\": {},\n",
            "      \"hx_col_weight_hist\": {},\n",
            "      \"hz_row_weight_hist\": {},\n",
            "      \"hz_col_weight_hist\": {},\n",
            "      \"mx_row_weight_hist\": {},\n",
            "      \"mz_row_weight_hist\": {},\n",
            "      \"mx_noise_iso_defects\": {},\n",
            "      \"mz_noise_iso_defects\": {},\n",
            "      \"single_x_readout_unique_pct\": {:.4},\n",
            "      \"dz_lower\": {},\n",
            "      \"dz_upper\": {},\n",
            "      \"dz_exact\": {},\n",
            "      \"dx_lower\": {},\n",
            "      \"dx_upper\": {},\n",
            "      \"dx_exact\": {},\n",
            "      \"exhaustive_search_limit\": {},\n",
            "      \"elapsed_ms\": {}\n",
            "    }}"
        ),
        r.name,
        r.family,
        r.cover_degree,
        r.f[0], r.f[1], r.f[2], r.f[3], r.f[4],
        r.chi,
        r.z_defects[0], r.z_defects[1], r.z_defects[2],
        r.gf3_defects[0], r.gf3_defects[1], r.gf3_defects[2],
        r.ranks_gf3[0], r.ranks_gf3[1], r.ranks_gf3[2], r.ranks_gf3[3],
        r.betti_gf3[0], r.betti_gf3[1], r.betti_gf3[2], r.betti_gf3[3], r.betti_gf3[4],
        r.poincare_duality_ok,
        r.n,
        r.k,
        r.rate,
        r.equiv_qubits,
        r.max_check_weight,
        fmt_hist(&r.hx_row_wt_hist),
        fmt_hist(&r.hx_col_wt_hist),
        fmt_hist(&r.hz_row_wt_hist),
        fmt_hist(&r.hz_col_wt_hist),
        fmt_hist(&r.mx_row_wt_hist),
        fmt_hist(&r.mz_row_wt_hist),
        r.mx_noise_iso_defects,
        r.mz_noise_iso_defects,
        r.single_x_readout_unique_pct,
        r.dz_lower,
        r.dz_upper,
        r.dz_exact,
        r.dx_lower,
        r.dx_upper,
        r.dx_exact,
        r.exhaustive_search_limit,
        r.elapsed_ms,
    )
}

fn print_summary_row(r: &CodeAuditResult) {
    let dz_str = if r.dz_exact {
        format!("{}", r.dz_lower)
    } else {
        format!("[{},{}]", r.dz_lower, r.dz_upper)
    };
    let dx_str = if r.dx_exact {
        format!("{}", r.dx_lower)
    } else {
        format!("[{},{}]", r.dx_lower, r.dx_upper)
    };
    println!(
        "{:<24} | m={:<2} | n={:<5} | k={:<4} | R={:6.2}% | chi={:<4} | b={:?} | maxW={:<2} | dZ={:<9} | dX={:<9} | {} ms",
        r.name,
        r.cover_degree,
        r.n,
        r.k,
        100.0 * r.rate,
        r.chi,
        r.betti_gf3,
        r.max_check_weight,
        dz_str,
        dx_str,
        r.elapsed_ms,
    );
    println!(
        "   weights: H_X_row={} H_Z_row={} M_X_row={} M_Z_row={} (uniq_1err={:.1}%)",
        fmt_hist(&r.hx_row_wt_hist),
        fmt_hist(&r.hz_row_wt_hist),
        fmt_hist(&r.mx_row_wt_hist),
        fmt_hist(&r.mz_row_wt_hist),
        r.single_x_readout_unique_pct,
    );
}

fn main() {
    let t_start = Instant::now();
    let args: Vec<String> = env::args().collect();
    let out_path = if args.len() > 1 {
        PathBuf::from(&args[1])
    } else {
        PathBuf::from("results-full.json")
    };

    println!("=== Compact Zero-Cusp 4D Hyperbolic GF(3) qLDPC Towers ===");
    let p120 = build_polytope_120();
    let base = build_davis_base(&p120);

    let b_f2 = extract_davis_h1_basis_mod_p(&base, 2);
    let b_f3 = extract_davis_h1_basis_mod_p(&base, 3);
    let b_f5 = extract_davis_h1_basis_mod_p(&base, 5);
    let b_f7 = extract_davis_h1_basis_mod_p(&base, 7);
    let b_f11 = extract_davis_h1_basis_mod_p(&base, 11);
    println!(
        "H^1(M_Davis) dimensions: F_2={}, F_3={}, F_5={}, F_7={}, F_11={}",
        b_f2.len(),
        b_f3.len(),
        b_f5.len(),
        b_f7.len(),
        b_f11.len()
    );

    let mut results: Vec<CodeAuditResult> = Vec::new();
    let mut cover_cocycle_info: Vec<(String, usize, usize, usize, Vec<usize>)> = Vec::new();

    // 1. Base M_Davis (m = 1, n = 144) + extract all base weight-2 cycles for covering-space transfer bounds
    let (base_wt2_z, base_wt2_x) = {
        let gen_id = vec![0usize; 60];
        let cx = build_davis_cover("M_Davis (m=1)", &p120, &base, 1, &|_, _| 0, &gen_id, &gen_id);
        let d2_cols_z = transpose_sparse_z(cx.f2, &cx.d2_rows_z);
        let hx_cols = to_gf3_sparse(&d2_cols_z);
        let d3_rows_z = transpose_sparse_z(cx.f2, &cx.d3_cols_z);
        let hz_cols = to_gf3_sparse(&d3_rows_z);
        let hx_rows = to_gf3_sparse(&cx.d2_rows_z);
        let hz_rows = to_gf3_sparse(&cx.d3_cols_z);
        let mut sp_hz = BitPackedGF3Span::new(cx.f2, hz_rows.len());
        for r in &hz_rows {
            sp_hz.add_row(r);
        }
        let mut sp_hx = BitPackedGF3Span::new(cx.f2, hx_rows.len());
        for r in &hx_rows {
            sp_hx.add_row(r);
        }
        let wt2_z = find_weight2_cycles(cx.f2, &hx_cols, &mut sp_hz);
        let wt2_x = find_weight2_cycles(cx.f2, &hz_cols, &mut sp_hx);
        println!(
            "Base M_Davis weight-2 logical cycles: primal={}, dual={}",
            wt2_z.len(),
            wt2_x.len()
        );
        let r = audit_complex(&cx, 4, 20, 12, &[], &[], 0xD001);
        print_summary_row(&r);
        results.push(r);
        (wt2_z, wt2_x)
    };

    // 2. M_Davis Z_2 cover (m = 2, n = 288)
    {
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f2, 2, 1, 0xD002);
        let cx = build_davis_cover("M_Davis Z_2 (m=2)", &p120, &base, 2, &|a, b| fp_pow_mul(2, 1, a, b), &gi, &ginv);
        let r = audit_complex(&cx, 4, 15, 16, &base_wt2_z, &base_wt2_x, 0xD002);
        print_summary_row(&r);
        cover_cocycle_info.push((r.name.clone(), 2, 1, nz, gi));
        results.push(r);
    }

    // 3. M_Davis Z_3 cover (m = 3, n = 432)
    {
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f3, 3, 1, 0xD003);
        let cx = build_davis_cover("M_Davis Z_3 (m=3)", &p120, &base, 3, &|a, b| fp_pow_mul(3, 1, a, b), &gi, &ginv);
        let r = audit_complex(&cx, 5, 15, 16, &base_wt2_z, &base_wt2_x, 0xD003);
        print_summary_row(&r);
        cover_cocycle_info.push((r.name.clone(), 3, 1, nz, gi));
        results.push(r);
    }

    // 4. M_Davis Z_2^2 cover (m = 4, n = 576)
    {
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f2, 2, 2, 0xD004);
        let cx = build_davis_cover("M_Davis Z_2^2 (m=4)", &p120, &base, 4, &|a, b| fp_pow_mul(2, 2, a, b), &gi, &ginv);
        let r = audit_complex(&cx, 5, 12, 16, &base_wt2_z, &base_wt2_x, 0xD004);
        print_summary_row(&r);
        cover_cocycle_info.push((r.name.clone(), 2, 2, nz, gi));
        results.push(r);
    }

    // 5. M_Davis Z_5 cover (m = 5, n = 720) — prime order 5 kills ALL weight <= 4 lifted cycles!
    {
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f5, 5, 1, 0xD005);
        let cx = build_davis_cover("M_Davis Z_5 (m=5)", &p120, &base, 5, &|a, b| fp_pow_mul(5, 1, a, b), &gi, &ginv);
        let r = audit_complex(&cx, 6, 12, 24, &base_wt2_z, &base_wt2_x, 0xD005);
        print_summary_row(&r);
        cover_cocycle_info.push((r.name.clone(), 5, 1, nz, gi));
        results.push(r);
    }

    // 6. M_Davis Z_7 cover (m = 7, n = 1008) — prime order 7!
    {
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f7, 7, 1, 0xD007);
        let cx = build_davis_cover("M_Davis Z_7 (m=7)", &p120, &base, 7, &|a, b| fp_pow_mul(7, 1, a, b), &gi, &ginv);
        let r = audit_complex(&cx, 6, 10, 24, &base_wt2_z, &base_wt2_x, 0xD007);
        print_summary_row(&r);
        cover_cocycle_info.push((r.name.clone(), 7, 1, nz, gi));
        results.push(r);
    }

    // 7. M_Davis Z_3^2 cover (m = 9, n = 1296)
    {
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f3, 3, 2, 0xD009);
        let cx = build_davis_cover("M_Davis Z_3^2 (m=9)", &p120, &base, 9, &|a, b| fp_pow_mul(3, 2, a, b), &gi, &ginv);
        let r = audit_complex(&cx, 5, 8, 24, &base_wt2_z, &base_wt2_x, 0xD009);
        print_summary_row(&r);
        cover_cocycle_info.push((r.name.clone(), 3, 2, nz, gi));
        results.push(r);
    }

    // 8. M_Davis Z_11 cover (m = 11, n = 1584) — prime order 11!
    {
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f11, 11, 1, 0xD011);
        let cx = build_davis_cover("M_Davis Z_11 (m=11)", &p120, &base, 11, &|a, b| fp_pow_mul(11, 1, a, b), &gi, &ginv);
        let r = audit_complex(&cx, 5, 8, 24, &base_wt2_z, &base_wt2_x, 0xD011);
        print_summary_row(&r);
        cover_cocycle_info.push((r.name.clone(), 11, 1, nz, gi));
        results.push(r);
    }

    // 9. M_Davis Z_5^2 cover (m = 25, n = 3600)
    {
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f5, 5, 2, 0xD025);
        let cx = build_davis_cover("M_Davis Z_5^2 (m=25)", &p120, &base, 25, &|a, b| fp_pow_mul(5, 2, a, b), &gi, &ginv);
        let r = audit_complex(&cx, 4, 4, 12, &base_wt2_z, &base_wt2_x, 0xD025);
        print_summary_row(&r);
        cover_cocycle_info.push((r.name.clone(), 5, 2, nz, gi));
        results.push(r);
    }

    // 10. M_Davis Z_2^5 cover (m = 32, n = 4608)
    {
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f2, 2, 5, 0xD032);
        let cx = build_davis_cover("M_Davis Z_2^5 (m=32)", &p120, &base, 32, &|a, b| fp_pow_mul(2, 5, a, b), &gi, &ginv);
        let r = audit_complex(&cx, 4, 3, 10, &base_wt2_z, &base_wt2_x, 0xD032);
        print_summary_row(&r);
        cover_cocycle_info.push((r.name.clone(), 2, 5, nz, gi));
        results.push(r);
    }

    // 11. Family B: Compact Right-Angled 120-Cell {5,3,3,4} Manifold!
    let mut ra_coloring_r: Option<(usize, Vec<u8>)> = None;
    for r_bits in [4usize, 5usize, 6usize] {
        if let Some(col) = find_right_angled_120cell_coloring(&p120, r_bits) {
            println!(
                "Found odd-weight linearly-independent F_2^{} coloring of P_120 (N={} 120-cells)!",
                r_bits,
                1usize << r_bits
            );
            let label = format!("M_RA {{5,3,3,4}} (N={})", 1usize << r_bits);
            let cx = build_right_angled_120cell_manifold(&label, &p120, r_bits, &col);
            let res = audit_complex(&cx, 4, 3, 12, &[], &[], 0x5334);
            print_summary_row(&res);
            results.push(res);
            ra_coloring_r = Some((r_bits, col));
            break;
        }
    }

    let total_ms = t_start.elapsed().as_millis();
    println!("Total elapsed: {} ms", total_ms);

    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            let _ = fs::create_dir_all(parent);
        }
    }
    let items_json: Vec<String> = results.iter().map(format_audit_json).collect();
    let cocycles_json: Vec<String> = cover_cocycle_info
        .iter()
        .map(|(nm, p, dim, nz, gi)| {
            let arr: Vec<String> = gi.iter().map(|x| x.to_string()).collect();
            format!(
                "    {{\"name\": \"{}\", \"p\": {}, \"dim\": {}, \"nonzero_generators\": {}, \"gen_img\": [{}]}}",
                nm,
                p,
                dim,
                nz,
                arr.join(", ")
            )
        })
        .collect();
    let ra_json = if let Some((rb, col)) = ra_coloring_r {
        let arr: Vec<String> = col.iter().map(|x| x.to_string()).collect();
        format!("{{\"r_bits\": {}, \"n_cells\": {}, \"coloring\": [{}]}}", rb, 1usize << rb, arr.join(", "))
    } else {
        "null".to_string()
    };

    let json = format!(
        concat!(
            "{{\n",
            "  \"h1_davis_dims\": {{\"F2\": {}, \"F3\": {}, \"F5\": {}, \"F7\": {}, \"F11\": {}}},\n",
            "  \"total_elapsed_ms\": {},\n",
            "  \"models\": [\n{}\n  ],\n",
            "  \"davis_cover_cocycles\": [\n{}\n  ],\n",
            "  \"right_angled_coloring\": {}\n",
            "}}\n"
        ),
        b_f2.len(),
        b_f3.len(),
        b_f5.len(),
        b_f7.len(),
        b_f11.len(),
        total_ms,
        items_json.join(",\n"),
        cocycles_json.join(",\n"),
        ra_json,
    );
    let mut f = File::create(&out_path).expect("create results json");
    f.write_all(json.as_bytes()).expect("write results json");
    println!("Wrote {}", out_path.display());
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_zphi_exact_arithmetic() {
        let phi = ZPhi::PHI;
        assert_eq!(phi.mul(phi), ZPhi::new(1, 1));
        assert_eq!(ZPhi::new(1, -1).sign(), -1);
        assert_eq!(ZPhi::new(2, -1).sign(), 1);
        assert_eq!(ZPhi::new(0, 0).sign(), 0);
    }

    #[test]
    fn test_polytope_120_f_vector() {
        let p = build_polytope_120();
        assert_eq!(p.verts.len(), 120);
        assert_eq!(p.pentagons.len(), 720);
        assert_eq!(p.edges.len(), 1200);
        assert_eq!(p.p_verts.len(), 600);
    }

    #[test]
    fn test_davis_manifold_poincare_duality_gf3() {
        let p = build_polytope_120();
        let base = build_davis_base(&p);
        let gen_id = vec![0usize; 60];
        let cx = build_davis_cover("M_Davis", &p, &base, 1, &|_, _| 0, &gen_id, &gen_id);
        let r = audit_complex(&cx, 3, 6, 4, &[], &[], 0x1234);
        assert_eq!(r.f, [1, 60, 144, 60, 1]);
        assert_eq!(r.chi, 26);
        assert_eq!(r.z_defects, [0, 0, 0]);
        assert_eq!(r.gf3_defects, [0, 0, 0]);
        assert!(r.poincare_duality_ok);
        assert!(r.max_check_weight <= 12);
    }

    #[test]
    fn test_davis_z5_cover_o1_weights_and_metachecks() {
        let p = build_polytope_120();
        let base = build_davis_base(&p);
        let b_f5 = extract_davis_h1_basis_mod_p(&base, 5);
        let (gi, ginv, nz) = select_best_abelian_cover(&b_f5, 5, 1, 0xD005);
        assert!(nz >= 50);
        let cx = build_davis_cover(
            "M_Davis Z_5",
            &p,
            &base,
            5,
            &|a, b| fp_pow_mul(5, 1, a, b),
            &gi,
            &ginv,
        );
        let r = audit_complex(&cx, 4, 4, 4, &[], &[], 0xD005);
        assert_eq!(r.f, [5, 300, 720, 300, 5]);
        assert_eq!(r.chi, 130);
        assert!(r.poincare_duality_ok);
        assert_eq!(r.ranks_gf3[0], 4);
        assert_eq!(r.ranks_gf3[3], 4);
        assert_eq!(r.max_check_weight, 12);
        assert!(r.dz_lower >= 5);
        assert!(r.dx_lower >= 5);
    }

    #[test]
    fn test_right_angled_120cell_manifold_uniform_weights() {
        let p = build_polytope_120();
        let col = find_right_angled_120cell_coloring(&p, 5).expect("F_2^5 coloring exists");
        let cx = build_right_angled_120cell_manifold("M_RA", &p, 5, &col);
        let r = audit_complex(&cx, 3, 2, 2, &[], &[], 0x5334);
        assert_eq!(r.f, [1200, 4800, 5760, 1920, 32]);
        assert_eq!(r.chi, 272);
        assert_eq!(r.betti_gf3, [1, 0, 270, 0, 1]);
        assert_eq!(r.hx_row_wt_hist.get(&6), Some(&4800));
        assert_eq!(r.hz_row_wt_hist.get(&12), Some(&1920));
        assert_eq!(r.mx_row_wt_hist.get(&8), Some(&1200));
        assert_eq!(r.mz_row_wt_hist.get(&120), Some(&32));
        assert!(r.poincare_duality_ok);
    }
}
