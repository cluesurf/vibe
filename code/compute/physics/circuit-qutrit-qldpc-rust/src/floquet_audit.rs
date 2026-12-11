use crate::d4_circuit::{dot4, mod3_i32, solve_small_gf3_linear, wilson_ci95, DetRng};
use std::collections::{BTreeMap, HashMap, HashSet, VecDeque};
use std::thread;

// =================================================================================================
// 1. EXACT BIT-PACKED GF(3) SPAN & SYMPLECTIC LINEAR ALGEBRA
// =================================================================================================

#[derive(Clone)]
pub struct Gf3Span {
    pub n_cols: usize,
    pub n_words: usize,
    pub piv_off: Vec<isize>,
    pub slab1: Vec<u64>,
    pub slab2: Vec<u64>,
    pub rank: usize,
}

impl Gf3Span {
    pub fn new(n_cols: usize) -> Self {
        let n_words = (n_cols + 63) / 64;
        Self {
            n_cols,
            n_words,
            piv_off: vec![-1; n_cols],
            slab1: Vec::new(),
            slab2: Vec::new(),
            rank: 0,
        }
    }

    fn load(&self, entries: &[(usize, u8)], w1: &mut [u64], w2: &mut [u64]) -> usize {
        w1.fill(0);
        w2.fill(0);
        let mut first = self.n_words;
        for &(col, raw_v) in entries {
            let v = raw_v % 3;
            if v == 0 {
                continue;
            }
            let wi = col / 64;
            if wi < first {
                first = wi;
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
        first
    }

    fn reduce(&self, start: usize, w1: &mut [u64], w2: &mut [u64]) -> Option<(usize, u8)> {
        let nw = self.n_words;
        for wi in start..nw {
            let mut nz = w1[wi] | w2[wi];
            while nz != 0 {
                let bit = nz.trailing_zeros() as usize;
                let col = wi * 64 + bit;
                let mask = 1u64 << bit;
                let val = if (w1[wi] & mask) != 0 { 1u8 } else { 2u8 };
                let off = self.piv_off[col];
                if off < 0 {
                    return Some((col, val));
                }
                let off_u = off as usize;
                let (add1, add2) = if val == 1 {
                    (&self.slab2, &self.slab1)
                } else {
                    (&self.slab1, &self.slab2)
                };
                for k in wi..nw {
                    let a1 = w1[k];
                    let a2 = w2[k];
                    let b1 = add1[off_u + k];
                    let b2 = add2[off_u + k];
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
        let mut w1 = vec![0u64; self.n_words];
        let mut w2 = vec![0u64; self.n_words];
        let sw = self.load(entries, &mut w1, &mut w2);
        if sw >= self.n_words {
            return false;
        }
        let Some((col, val)) = self.reduce(sw, &mut w1, &mut w2) else {
            return false;
        };
        let off = self.rank * self.n_words;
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
    }

    pub fn in_span(&self, entries: &[(usize, u8)]) -> bool {
        let mut w1 = vec![0u64; self.n_words];
        let mut w2 = vec![0u64; self.n_words];
        let sw = self.load(entries, &mut w1, &mut w2);
        if sw >= self.n_words {
            return true;
        }
        self.reduce(sw, &mut w1, &mut w2).is_none()
    }

    pub fn free_columns(&self) -> Vec<usize> {
        (0..self.n_cols).filter(|&c| self.piv_off[c] < 0).collect()
    }

    pub fn extract_kernel_vector(&self, free_col: usize) -> Vec<u8> {
        let mut x = vec![0u8; self.n_cols];
        x[free_col] = 1;
        let mut x1 = vec![0u64; self.n_words];
        let mut x2 = vec![0u64; self.n_words];
        x1[free_col / 64] = 1u64 << (free_col & 63);
        for col in (0..free_col).rev() {
            let off = self.piv_off[col];
            if off < 0 {
                continue;
            }
            let off_u = off as usize;
            let sw = col / 64;
            let mut c1 = 0u32;
            let mut c2 = 0u32;
            for wi in sw..self.n_words {
                let p1 = self.slab1[off_u + wi];
                let p2 = self.slab2[off_u + wi];
                c1 += ((p1 & x1[wi]) | (p2 & x2[wi])).count_ones();
                c2 += ((p1 & x2[wi]) | (p2 & x1[wi])).count_ones();
            }
            let dot = ((c1 + 2 * c2) % 3) as u8;
            if dot != 0 {
                let xv = (3 - dot) % 3;
                x[col] = xv;
                let mask = 1u64 << (col & 63);
                if xv == 1 {
                    x1[sw] |= mask;
                } else {
                    x2[sw] |= mask;
                }
            }
        }
        x
    }
}

#[derive(Clone)]
pub struct PauliVec {
    pub x: Vec<u8>,
    pub z: Vec<u8>,
}

impl PauliVec {
    pub fn zero(n: usize) -> Self {
        Self {
            x: vec![0u8; n],
            z: vec![0u8; n],
        }
    }

    pub fn add_scaled(&mut self, other: &PauliVec, mult: u8) {
        if mult == 0 {
            return;
        }
        for i in 0..self.x.len() {
            if other.x[i] != 0 {
                self.x[i] = (self.x[i] + mult * other.x[i]) % 3;
            }
            if other.z[i] != 0 {
                self.z[i] = (self.z[i] + mult * other.z[i]) % 3;
            }
        }
    }

    pub fn scale(&mut self, c: u8) {
        for i in 0..self.x.len() {
            self.x[i] = (self.x[i] * c) % 3;
            self.z[i] = (self.z[i] * c) % 3;
        }
    }

    pub fn symp(&self, other: &PauliVec) -> u8 {
        let mut s = 0u32;
        for i in 0..self.x.len() {
            s += (self.x[i] as u32) * (other.z[i] as u32)
                + 2 * (self.z[i] as u32) * (other.x[i] as u32);
        }
        (s % 3) as u8
    }

    pub fn to_symp_row(&self) -> Vec<(usize, u8)> {
        let n = self.x.len();
        let mut out = Vec::new();
        for i in 0..n {
            if self.x[i] != 0 {
                out.push((i, self.x[i]));
            }
            if self.z[i] != 0 {
                out.push((n + i, self.z[i]));
            }
        }
        out
    }

    pub fn to_symp_dual_row(&self) -> Vec<(usize, u8)> {
        let n = self.x.len();
        let mut out = Vec::new();
        for i in 0..n {
            if self.z[i] != 0 {
                out.push((i, (2 * self.z[i]) % 3));
            }
            if self.x[i] != 0 {
                out.push((n + i, self.x[i]));
            }
        }
        out
    }
}

#[inline]
fn symp1(ax: u8, az: u8, bx: u8, bz: u8) -> u8 {
    ((ax as u16 * bz as u16 + 2 * az as u16 * bx as u16) % 3) as u8
}

// =================================================================================================
// 2. M_640 COVER & GENUS-10 {4,6} HYPERBOLIC FLOQUET CODE G = B(S)^* (n = 432, k = 20)
// =================================================================================================

fn d4_facets() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut idx = 0;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[1i32, -1] {
                for &sb in &[1i32, -1] {
                    out[idx][a] = sa;
                    out[idx][b] = sb;
                    idx += 1;
                }
            }
        }
    }
    out
}

fn build_m640_cover() -> (usize, Vec<usize>, Vec<u8>) {
    let facets = d4_facets();
    let eta3 = [2i32, 1, 1, 1, 1];
    let mut gens3 = [[0u8; 25]; 24];
    for a in 0..24 {
        let m = [1, facets[a][0], facets[a][1], facets[a][2], facets[a][3]];
        for i in 0..5 {
            for j in 0..5 {
                let id = if i == j { 1 } else { 0 };
                gens3[a][i * 5 + j] = mod3_i32(id - 2 * m[i] * eta3[j] * m[j]);
            }
        }
    }
    let mul3 = |a: &[u8; 25], b: &[u8; 25]| -> [u8; 25] {
        let mut c = [0u8; 25];
        for i in 0..5 {
            for k in 0..5 {
                let aik = a[i * 5 + k];
                if aik == 0 {
                    continue;
                }
                for j in 0..5 {
                    c[i * 5 + j] = (c[i * 5 + j] + aik * b[k * 5 + j]) % 3;
                }
            }
        }
        c
    };
    let pack3 = |m: &[u8; 25]| -> u64 {
        let mut h = 0u64;
        for &v in m {
            h = h * 3 + (v as u64);
        }
        h
    };

    let mut id3 = [0u8; 25];
    for i in 0..5 {
        id3[i * 5 + i] = 1;
    }
    let id_pk = pack3(&id3);

    let mut g_pool = Vec::with_capacity(51840);
    let mut g_par = Vec::with_capacity(51840);
    let mut g_map: HashMap<u64, usize> = HashMap::with_capacity(65536);
    g_pool.push(id3);
    g_par.push(0u8);
    g_map.insert(id_pk, 0);

    let mut h = 0usize;
    while h < g_pool.len() {
        let cur = g_pool[h];
        let par = g_par[h];
        for a in 0..24 {
            let nxt = mul3(&cur, &gens3[a]);
            let pk = pack3(&nxt);
            if !g_map.contains_key(&pk) {
                let idx = g_pool.len();
                g_map.insert(pk, idx);
                g_pool.push(nxt);
                g_par.push(par ^ 1);
            }
        }
        h += 1;
    }
    assert_eq!(g_pool.len(), 51840);

    let gen_sub = |sub_gens: &[[u8; 25]]| -> Vec<[u8; 25]> {
        let mut seen = HashSet::from([id_pk]);
        let mut q = vec![id3];
        let mut i = 0;
        while i < q.len() {
            let cur = q[i];
            for g in sub_gens {
                let nxt = mul3(&cur, g);
                let pk = pack3(&nxt);
                if seen.insert(pk) {
                    q.push(nxt);
                }
            }
            i += 1;
        }
        q
    };

    let t0 = mul3(&gens3[0], &gens3[1]);
    let t1 = mul3(&gens3[4], &gens3[5]);
    let t2 = mul3(&gens3[8], &gens3[9]);
    let k27 = gen_sub(&[t0, t1, t2]);
    let k27_set: HashSet<u64> = k27.iter().map(pack3).collect();

    let mut k81: Option<Vec<[u8; 25]>> = None;
    for i in 1..g_pool.len() {
        if g_par[i] != 0 {
            continue;
        }
        let g = g_pool[i];
        if k27_set.contains(&pack3(&g)) {
            continue;
        }
        let g2 = mul3(&g, &g);
        let g3 = mul3(&g2, &g);
        if pack3(&g3) != id_pk {
            continue;
        }
        let mut ok = true;
        for k in &[t0, t1, t2] {
            let conj = mul3(&g, &mul3(k, &g2));
            if !k27_set.contains(&pack3(&conj)) {
                ok = false;
                break;
            }
        }
        if ok {
            let sub = gen_sub(&[t0, t1, t2, g]);
            if sub.len() == 81 {
                k81 = Some(sub);
                break;
            }
        }
    }
    let k81 = k81.expect("Must find Syl_3 of order 81");

    let mut coset_of = vec![usize::MAX; g_pool.len()];
    let mut coset_rep = Vec::with_capacity(640);
    for i in 0..g_pool.len() {
        if coset_of[i] != usize::MAX {
            continue;
        }
        let cid = coset_rep.len();
        coset_rep.push(i);
        let gi = g_pool[i];
        for km in &k81 {
            let p = mul3(km, &gi);
            coset_of[g_map[&pack3(&p)]] = cid;
        }
    }
    let n = coset_rep.len();
    assert_eq!(n, 640);
    let mut next = vec![0usize; n * 24];
    let mut parity = vec![0u8; n];
    for (cid, &rep) in coset_rep.iter().enumerate() {
        parity[cid] = g_par[rep];
        let gr = g_pool[rep];
        for a in 0..24 {
            let p = mul3(&gr, &gens3[a]);
            next[cid * 24 + a] = coset_of[g_map[&pack3(&p)]];
        }
    }
    (n, next, parity)
}

#[allow(dead_code)]
pub struct PlaquetteSpec {
    pub id: usize,
    pub color: usize, // 0: (1,2) 12-gon, 1: (2,0) 4-gon, 2: (0,1) 8-gon
    pub r_prev: usize,
    pub r_curr: usize,
    pub mult_prev: u8,
    pub mult_curr: u8,
    pub edges_prev: Vec<usize>,
    pub edges_curr: Vec<usize>,
    pub pauli: PauliVec,
}

#[allow(dead_code)]
pub struct FloquetCode {
    pub n_qutrits: usize,
    pub genus: usize,
    pub k_logical: usize,
    pub bip: Vec<u8>, // 0 = V_+, 1 = V_-
    pub nbr: [Vec<usize>; 3],
    pub edges_by_round: [Vec<(usize, usize)>; 3],
    pub check_index_of: [Vec<usize>; 3],
    pub round_checks: [Vec<PauliVec>; 3],
    pub plaquettes: Vec<PlaquetteSpec>,
    pub edge_to_plaqs: [Vec<Vec<(usize, u8, bool)>>; 3], // for round r, edge e -> list of (plaq_id, mult, is_r_curr)
    pub isg_spans: [Gf3Span; 3],
    pub log_basis_r0: Vec<PauliVec>, // 40 canonical logicals: 0..20 = X_0..19, 20..40 = Z_0..19
    // Exact dressing tables for r = 0,1,2 and a = 0..40:
    // L_a(t+1) = L_a(t) + sum_e dress_coeff[r][a][e] * M_e^{(r)}
    pub log_by_round: [Vec<PauliVec>; 3],
    pub dress_coeff: [Vec<Vec<u8>>; 3],
    pub log_after_period: Vec<PauliVec>,
    pub monodromy_m3: Vec<[u8; 40]>,
}

#[inline]
pub fn check_endpoint_paulis(r: usize) -> ((u8, u8), (u8, u8)) {
    // Returns ((px_u, pz_u), (px_v, pz_v)) for u in V_+, v in V_-
    match r {
        0 => ((1, 0), (2, 0)), // X_u X_v^2
        1 => ((0, 1), (0, 1)), // Z_u Z_v
        2 => ((1, 1), (2, 1)), // (XZ)_u (X^2 Z)_v
        _ => unreachable!(),
    }
}

impl FloquetCode {
    pub fn build() -> Self {
        let (n_cov, next, parity) = build_m640_cover();
        let facets = d4_facets();
        let mut adj24 = [[false; 24]; 24];
        for a in 0..24 {
            for b in 0..24 {
                adj24[a][b] = a != b && dot4(facets[a], facets[b]) == 1;
            }
        }
        let mut tri_facets = Vec::new();
        let mut tri_by_facets = [[-1isize; 24]; 24];
        for a in 0..24 {
            for b in (a + 1)..24 {
                if adj24[a][b] {
                    let id = tri_facets.len() as isize;
                    tri_facets.push((a, b));
                    tri_by_facets[a][b] = id;
                    tri_by_facets[b][a] = id;
                }
            }
        }
        let mut sq_id = vec![-1isize; n_cov * 96];
        let mut n_sq = 0isize;
        for x in 0..n_cov {
            if parity[x] != 0 {
                continue;
            }
            for t in 0..96 {
                if sq_id[x * 96 + t] >= 0 {
                    continue;
                }
                let (a, b) = tri_facets[t];
                let xa = next[x * 24 + a];
                let xb = next[x * 24 + b];
                let xab = next[xa * 24 + b];
                let id = n_sq;
                n_sq += 1;
                sq_id[x * 96 + t] = id;
                sq_id[xa * 96 + t] = id;
                sq_id[xb * 96 + t] = id;
                sq_id[xab * 96 + t] = id;
            }
        }

        let find_f = |v: [i32; 4]| -> usize { facets.iter().position(|&f| f == v).unwrap() };
        let hex = [
            find_f([1, -1, 0, 0]),
            find_f([1, 0, -1, 0]),
            find_f([0, 1, -1, 0]),
            find_f([-1, 1, 0, 0]),
            find_f([-1, 0, 1, 0]),
            find_f([0, -1, 1, 0]),
        ];

        let mut s_verts = vec![0usize];
        let mut s_vidx: HashMap<usize, usize> = HashMap::from([(0, 0)]);
        let mut h = 0;
        while h < s_verts.len() {
            let u = s_verts[h];
            for &a in &hex {
                let w = next[u * 24 + a];
                if !s_vidx.contains_key(&w) {
                    let id = s_verts.len();
                    s_vidx.insert(w, id);
                    s_verts.push(w);
                }
            }
            h += 1;
        }
        let v_s = s_verts.len();

        let edge_key = |u: usize, a: usize| -> (usize, usize, usize) {
            let w = next[u * 24 + a];
            if u < w { (u, w, a) } else { (w, u, a) }
        };
        let mut s_eidx: HashMap<(usize, usize, usize), usize> = HashMap::new();
        for &u in &s_verts {
            for &a in &hex {
                let k = edge_key(u, a);
                if !s_eidx.contains_key(&k) {
                    let id = s_eidx.len();
                    s_eidx.insert(k, id);
                }
            }
        }
        let e_s = s_eidx.len();

        let mut s_fidx: HashMap<isize, usize> = HashMap::new();
        let mut s_faces = Vec::new();
        for &u in &s_verts {
            for i in 0..6 {
                let a = hex[i];
                let b = hex[(i + 1) % 6];
                let sq = sq_id[u * 96 + tri_by_facets[a][b] as usize];
                if !s_fidx.contains_key(&sq) {
                    let id = s_faces.len();
                    s_fidx.insert(sq, id);
                    s_faces.push((u, a, b));
                }
            }
        }
        let f_s = s_faces.len();
        let euler = (v_s as i32) - (e_s as i32) + (f_s as i32);
        let genus = ((2 - euler) / 2) as usize;
        assert_eq!((v_s, e_s, f_s, genus), (36, 108, 54, 10));

        // Barycentric dual G = B(S)^*
        let mut flags: Vec<(usize, usize, usize)> = Vec::new();
        let mut flag_map: HashMap<(usize, usize, usize), usize> = HashMap::new();
        for (fi, &(u0, a, b)) in s_faces.iter().enumerate() {
            let u1 = next[u0 * 24 + a];
            let u2 = next[u0 * 24 + b];
            let u3 = next[u1 * 24 + b];
            for u in [u0, u1, u2, u3] {
                let vi = s_vidx[&u];
                let ea = s_eidx[&edge_key(u, a)];
                let eb = s_eidx[&edge_key(u, b)];
                for e_cur in [ea, eb] {
                    let fk = (vi, e_cur, fi);
                    if !flag_map.contains_key(&fk) {
                        let id = flags.len();
                        flag_map.insert(fk, id);
                        flags.push(fk);
                    }
                }
            }
        }
        let n_q = flags.len();
        assert_eq!(n_q, 432);

        let mut nbr: [Vec<usize>; 3] = std::array::from_fn(|_| vec![usize::MAX; n_q]);
        let mut grp_ef: HashMap<(usize, usize), Vec<usize>> = HashMap::new();
        let mut grp_vf: HashMap<(usize, usize), Vec<usize>> = HashMap::new();
        let mut grp_ve: HashMap<(usize, usize), Vec<usize>> = HashMap::new();
        for (i, &(v, e, f)) in flags.iter().enumerate() {
            grp_ef.entry((e, f)).or_default().push(i);
            grp_vf.entry((v, f)).or_default().push(i);
            grp_ve.entry((v, e)).or_default().push(i);
        }
        for (r, grp) in [(0, &grp_ef), (1, &grp_vf), (2, &grp_ve)] {
            for pair in grp.values() {
                assert_eq!(pair.len(), 2);
                nbr[r][pair[0]] = pair[1];
                nbr[r][pair[1]] = pair[0];
            }
        }

        let mut bip = vec![255u8; n_q];
        bip[0] = 0;
        let mut bq = VecDeque::from([0usize]);
        while let Some(u) = bq.pop_front() {
            let c = bip[u];
            for r in 0..3 {
                let w = nbr[r][u];
                if bip[w] == 255 {
                    bip[w] = 1 - c;
                    bq.push_back(w);
                } else {
                    assert_ne!(bip[w], c);
                }
            }
        }

        let mut edges_by_round: [Vec<(usize, usize)>; 3] = std::array::from_fn(|_| Vec::new());
        let mut check_index_of: [Vec<usize>; 3] = std::array::from_fn(|_| vec![usize::MAX; n_q]);
        let mut round_checks: [Vec<PauliVec>; 3] = std::array::from_fn(|_| Vec::new());
        for r in 0..3 {
            let ((pxu, pzu), (pxv, pzv)) = check_endpoint_paulis(r);
            for u in 0..n_q {
                if bip[u] == 0 {
                    let v = nbr[r][u];
                    let idx = edges_by_round[r].len();
                    edges_by_round[r].push((u, v));
                    check_index_of[r][u] = idx;
                    check_index_of[r][v] = idx;
                    let mut pv = PauliVec::zero(n_q);
                    pv.x[u] = pxu;
                    pv.z[u] = pzu;
                    pv.x[v] = pxv;
                    pv.z[v] = pzv;
                    round_checks[r].push(pv);
                }
            }
            assert_eq!(edges_by_round[r].len(), 216);
        }

        // Extract all 198 plaquettes cleanly with exact (r_prev, r_curr, mult_prev, mult_curr)
        // Order:
        //   color 0 (V_S = 36 12-gons): r_prev=1, mult_prev=2, r_curr=2, mult_curr=1 (formed at r=2)
        //   color 1 (E_S = 108 4-gons): r_prev=2, mult_prev=1, r_curr=0, mult_curr=2 (formed at r=0)
        //   color 2 (F_S = 54 8-gons):  r_prev=0, mult_prev=1, r_curr=1, mult_curr=1 (formed at r=1)
        let mut plaquettes = Vec::new();
        let specs: [(usize, usize, u8, usize, u8); 3] =
            [(0, 1, 2, 2, 1), (1, 2, 1, 0, 2), (2, 0, 1, 1, 1)];
        let mut edge_to_plaqs: [Vec<Vec<(usize, u8, bool)>>; 3] =
            std::array::from_fn(|_| vec![Vec::new(); 216]);

        for (color, r_prev, m_prev, r_curr, m_curr) in specs {
            let mut seen = vec![false; n_q];
            for start in 0..n_q {
                if seen[start] {
                    continue;
                }
                let mut pv = PauliVec::zero(n_q);
                let mut ep_seen = HashSet::new();
                let mut ec_seen = HashSet::new();
                let mut edges_prev = Vec::new();
                let mut edges_curr = Vec::new();
                let mut cur = start;
                let mut step = 0usize;
                loop {
                    seen[cur] = true;
                    let r = if step % 2 == 0 { r_prev } else { r_curr };
                    let idx = check_index_of[r][cur];
                    if r == r_prev && ep_seen.insert(idx) {
                        edges_prev.push(idx);
                        pv.add_scaled(&round_checks[r_prev][idx], m_prev);
                    } else if r == r_curr && ec_seen.insert(idx) {
                        edges_curr.push(idx);
                        pv.add_scaled(&round_checks[r_curr][idx], m_curr);
                    }
                    cur = nbr[r][cur];
                    step += 1;
                    if cur == start && step % 2 == 0 {
                        break;
                    }
                }
                let pid = plaquettes.len();
                for &e in &edges_prev {
                    edge_to_plaqs[r_prev][e].push((pid, m_prev, false));
                }
                for &e in &edges_curr {
                    edge_to_plaqs[r_curr][e].push((pid, m_curr, true));
                }
                plaquettes.push(PlaquetteSpec {
                    id: pid,
                    color,
                    r_prev,
                    r_curr,
                    mult_prev: m_prev,
                    mult_curr: m_curr,
                    edges_prev,
                    edges_curr,
                    pauli: pv,
                });
            }
        }
        assert_eq!(plaquettes.len(), 198);

        // Verify all plaquettes commute with all round checks and each other
        for pl in &plaquettes {
            for r in 0..3 {
                for chk in &round_checks[r] {
                    assert_eq!(pl.pauli.symp(chk), 0);
                }
            }
        }

        // Build ISG(r) spans and verify rank = 432 - 20 = 412 at every round
        let k_logical = 2 * genus;
        let isg_spans: [Gf3Span; 3] = std::array::from_fn(|r| {
            let mut sp = Gf3Span::new(2 * n_q);
            for pl in &plaquettes {
                sp.add_row(&pl.pauli.to_symp_row());
            }
            for chk in &round_checks[r] {
                sp.add_row(&chk.to_symp_row());
            }
            assert_eq!(sp.rank, n_q - k_logical);
            sp
        });

        // Extract canonical symplectic logical basis at r = 0
        let mut symp_dual0 = Gf3Span::new(2 * n_q);
        for pl in &plaquettes {
            symp_dual0.add_row(&pl.pauli.to_symp_dual_row());
        }
        for chk in &round_checks[0] {
            symp_dual0.add_row(&chk.to_symp_dual_row());
        }
        let mut raw_logs = Vec::new();
        let mut mod_span = isg_spans[0].clone();
        for fc in symp_dual0.free_columns() {
            let kv = symp_dual0.extract_kernel_vector(fc);
            let pv = PauliVec {
                x: kv[0..n_q].to_vec(),
                z: kv[n_q..(2 * n_q)].to_vec(),
            };
            let row = pv.to_symp_row();
            if !mod_span.in_span(&row) {
                mod_span.add_row(&row);
                raw_logs.push(pv);
                if raw_logs.len() == 2 * k_logical {
                    break;
                }
            }
        }
        assert_eq!(raw_logs.len(), 40);

        let mut pool = raw_logs;
        let mut log_x = Vec::with_capacity(k_logical);
        let mut log_z = Vec::with_capacity(k_logical);
        while !pool.is_empty() {
            let a = pool.remove(0);
            let j_idx = pool
                .iter()
                .position(|b| a.symp(b) != 0)
                .expect("Every logical must have a symplectic partner");
            let mut b = pool.remove(j_idx);
            if a.symp(&b) == 2 {
                b.scale(2);
            }
            assert_eq!(a.symp(&b), 1);
            for c in &mut pool {
                let ca = a.symp(c);
                let cb = b.symp(c);
                if ca != 0 {
                    c.add_scaled(&b, (3 - ca) % 3);
                }
                if cb != 0 {
                    c.add_scaled(&a, cb);
                }
            }
            log_x.push(a);
            log_z.push(b);
        }
        let mut log_basis_r0 = Vec::with_capacity(40);
        log_basis_r0.extend(log_x);
        log_basis_r0.extend(log_z);

        // Helper: exact O(n) alternating-cycle dressing r -> (r+1)%3 returning (new_L, edge_coeffs)
        let dress = |l_op: &PauliVec, r: usize| -> (PauliVec, Vec<u8>) {
            let r_next = (r + 1) % 3;
            let mut out = l_op.clone();
            let mut d_coeff = vec![0u8; 216];
            let mut visited = vec![false; n_q];
            for start in 0..n_q {
                if visited[start] {
                    continue;
                }
                let u_start = if bip[start] == 0 { start } else { nbr[r][start] };
                let mut e_list = Vec::new();
                let mut f_list = Vec::new();
                let mut cur = u_start;
                loop {
                    visited[cur] = true;
                    let e_idx = check_index_of[r][cur];
                    e_list.push(e_idx);
                    let v = nbr[r][cur];
                    visited[v] = true;
                    let f_idx = check_index_of[r_next][v];
                    f_list.push(f_idx);
                    cur = nbr[r_next][v];
                    if cur == u_start {
                        break;
                    }
                }
                let m = e_list.len();
                let mut c = vec![0u8; m];
                c[0] = 0;
                for k in 0..(m - 1) {
                    let fk = &round_checks[r_next][f_list[k]];
                    let ek = &round_checks[r][e_list[k]];
                    let ek1 = &round_checks[r][e_list[k + 1]];
                    let s_l = l_op.symp(fk);
                    let a_k = ek.symp(fk);
                    let a_k1 = ek1.symp(fk);
                    let rhs = (3 - (s_l + c[k] * a_k) % 3) % 3;
                    c[k + 1] = (rhs * a_k1) % 3;
                }
                for k in 0..m {
                    if c[k] != 0 {
                        d_coeff[e_list[k]] = c[k];
                        out.add_scaled(&round_checks[r][e_list[k]], c[k]);
                    }
                }
            }
            (out, d_coeff)
        };

        // Track ALL 40 logicals across r = 0 -> 1 -> 2 -> 0
        let mut log_by_round: [Vec<PauliVec>; 3] = std::array::from_fn(|_| Vec::new());
        let mut dress_coeff: [Vec<Vec<u8>>; 3] = std::array::from_fn(|_| Vec::new());
        log_by_round[0] = log_basis_r0.clone();

        let mut cur_logs = log_basis_r0.clone();
        for r in 0..3 {
            let mut next_logs = Vec::with_capacity(40);
            let mut coeffs_r = Vec::with_capacity(40);
            for l_op in &cur_logs {
                let (nl, dc) = dress(l_op, r);
                let r_next = (r + 1) % 3;
                for chk in &round_checks[r_next] {
                    assert_eq!(nl.symp(chk), 0, "Dressed logical must commute with E_(r+1)");
                }
                next_logs.push(nl);
                coeffs_r.push(dc);
            }
            dress_coeff[r] = coeffs_r;
            if r < 2 {
                log_by_round[r + 1] = next_logs.clone();
            }
            cur_logs = next_logs;
        }
        let log_after_period = cur_logs;

        // Extract EXACT 40x40 monodromy matrix M_3 in Sp(40, F_3):
        // L_a^{(3)} == sum_{j=0}^{19} (alpha_j X_j + beta_j Z_j) (mod ISG(0))
        // alpha_j = <L_a^{(3)}, Z_j>_s,  beta_j = -<L_a^{(3)}, X_j>_s mod 3
        let mut monodromy_m3 = vec![[0u8; 40]; 40];
        for a in 0..40 {
            let la = &log_after_period[a];
            let mut recon = PauliVec::zero(n_q);
            for j in 0..20 {
                let alpha = la.symp(&log_basis_r0[20 + j]);
                let beta = (3 - la.symp(&log_basis_r0[j])) % 3;
                monodromy_m3[a][j] = alpha;
                monodromy_m3[a][20 + j] = beta;
                recon.add_scaled(&log_basis_r0[j], alpha);
                recon.add_scaled(&log_basis_r0[20 + j], beta);
            }
            // Verify L_a^{(3)} - recon in ISG(0) identically!
            let mut diff = la.clone();
            diff.add_scaled(&recon, 2);
            assert!(
                isg_spans[0].in_span(&diff.to_symp_row()),
                "Monodromy residual for logical {a} must lie strictly in ISG(0)"
            );
        }

        Self {
            n_qutrits: n_q,
            genus,
            k_logical,
            bip,
            nbr,
            edges_by_round,
            check_index_of,
            round_checks,
            plaquettes,
            edge_to_plaqs,
            isg_spans,
            log_basis_r0,
            log_by_round,
            dress_coeff,
            log_after_period,
            monodromy_m3,
        }
    }
}

pub struct MonodromyReport {
    pub dim: usize,
    pub symplectic_defects: usize,
    pub order_periods: usize,
    pub order_rounds: usize,
    pub is_identity_after_3_rounds: bool,
    pub is_identity_after_6_rounds: bool,
    pub is_involution: bool,
    pub trace_mod3: u8,
    pub fixed_subspace_dim: usize,
    pub diagonal_entries_mod3: Vec<u8>,
    pub m3_is_neg_identity: bool,
    pub m3_rows: Vec<Vec<u8>>,
}

pub fn audit_floquet_monodromy(fc: &FloquetCode) -> MonodromyReport {
    let m3 = &fc.monodromy_m3;
    // Check M_3^T Omega M_3 == Omega (mod 3), where Omega = [[0, I_20], [2*I_20, 0]]
    // (M_3^T Omega M_3)_{ij} = sum_{k=0}^{19} (M_3[k, i] M_3[20+k, j] - M_3[20+k, i] M_3[k, j]) mod 3
    // Wait: we stored row a = image of L_a^{(0)} in basis L_b^{(0)}: L_a^{(3)} = sum_b M[a, b] L_b^{(0)}.
    // Then <L_a^{(3)}, L_b^{(3)}>_s = (M Omega M^T)_{a, b} = Omega_{a, b} (mod 3)!
    let mut symp_defects = 0usize;
    for a in 0..40 {
        for b in 0..40 {
            let mut s = 0u32;
            for k in 0..20 {
                s += (m3[a][k] as u32) * (m3[b][20 + k] as u32)
                    + 2 * (m3[a][20 + k] as u32) * (m3[b][k] as u32);
            }
            let want = if a < 20 && b == a + 20 {
                1u8
            } else if a >= 20 && b + 20 == a {
                2u8
            } else {
                0u8
            };
            if (s % 3) as u8 != want {
                symp_defects += 1;
            }
        }
    }
    assert_eq!(symp_defects, 0, "M_3 must belong to Sp(40, F_3)");

    let mat_mul = |a: &[[u8; 40]], b: &[[u8; 40]]| -> Vec<[u8; 40]> {
        let mut c = vec![[0u8; 40]; 40];
        for i in 0..40 {
            for k in 0..40 {
                let aik = a[i][k];
                if aik == 0 {
                    continue;
                }
                for j in 0..40 {
                    c[i][j] = (c[i][j] + aik * b[k][j]) % 3;
                }
            }
        }
        c
    };
    let is_id = |a: &[[u8; 40]]| -> bool {
        for i in 0..40 {
            for j in 0..40 {
                if a[i][j] != if i == j { 1 } else { 0 } {
                    return false;
                }
            }
        }
        true
    };
    let is_neg_id = |a: &[[u8; 40]]| -> bool {
        for i in 0..40 {
            for j in 0..40 {
                if a[i][j] != if i == j { 2 } else { 0 } {
                    return false;
                }
            }
        }
        true
    };

    let mut cur = m3.clone();
    let mut order_periods = 1usize;
    let is_id_3 = is_id(&cur);
    let mut is_id_6 = is_id_3;
    while !is_id(&cur) {
        cur = mat_mul(&cur, m3);
        order_periods += 1;
        if order_periods == 2 && is_id(&cur) {
            is_id_6 = true;
        }
        assert!(order_periods <= 1000, "Unexpectedly large monodromy order");
    }

    let trace_mod3 = ((0..40).map(|i| m3[i][i] as u32).sum::<u32>() % 3) as u8;
    let diag: Vec<u8> = (0..40).map(|i| m3[i][i]).collect();

    // Fixed subspace dim = 40 - rank(M_3 - I)
    let mut diff_span = Gf3Span::new(40);
    for i in 0..40 {
        let mut row = Vec::new();
        for j in 0..40 {
            let v = if i == j { (m3[i][j] + 2) % 3 } else { m3[i][j] };
            if v != 0 {
                row.push((j, v));
            }
        }
        diff_span.add_row(&row);
    }
    let fixed_subspace_dim = 40 - diff_span.rank;

    MonodromyReport {
        dim: 40,
        symplectic_defects: symp_defects,
        order_periods,
        order_rounds: 3 * order_periods,
        is_identity_after_3_rounds: is_id_3,
        is_identity_after_6_rounds: is_id_6,
        is_involution: order_periods == 2,
        trace_mod3,
        fixed_subspace_dim,
        diagonal_entries_mod3: diag,
        m3_is_neg_identity: is_neg_id(m3),
        m3_rows: m3.iter().map(|r| r.to_vec()).collect(),
    }
}

// =================================================================================================
// 3. EXHAUSTIVE MID-CIRCUIT HOOK-FAULT AUDIT & EXACT PAIRWISE d_hook
// =================================================================================================

#[derive(Clone, Debug)]
pub struct HookFaultAuditReport {
    pub total_2q_gate_faults: usize,
    pub gate_faults_detected: usize,
    pub gate_faults_trivial_stabilizer: usize,
    pub gate_faults_undetected_nontrivial: usize,
    pub total_correlated_endpoint_readout_faults: usize,
    pub correlated_detected: usize,
    pub correlated_trivial: usize,
    pub correlated_undetected_nontrivial: usize,
    pub pairwise_weight2_logical_hook_pairs: usize,
    pub d_hook_exact_or_lower: usize,
    pub d_hook_is_exact: bool,
    pub min_detector_weight_nontrivial_hook: usize,
    pub max_detector_weight_nontrivial_hook: usize,
}

/// Compute exact spacetime detector signature (t = 0..n_rounds_total, (n_rounds_total/3)*198 detectors)
/// AND 40-trit logical frame flip for a single circuit fault injected at round `t_inj`:
///   - `data_faults`: list of `(qutrit, dx, dz)` present on data AFTER round `t_inj`'s check measurement
///   - `meas_flip`: `(edge_idx, delta_m)` classical flip on check `e in E_{t_inj % 3}` at round `t_inj`
/// Note: for Gate-1 faults on edge e = (u, v), `(ux, uz)` occurs AFTER Gate 1 (so it does NOT flip
/// Gate 1's own check outcome `m_e(t_inj)`), `ax` propagates through Gate 2 onto `v` as `P_v^{ax}`,
/// and `az` flips `m_e(t_inj)` by `delta_m = (3 - az) % 3`!
fn evaluate_single_spacetime_fault(
    fc: &FloquetCode,
    t_inj: usize,
    n_rounds_total: usize,
    data_faults: &[(usize, u8, u8)],
    meas_flip: Option<(usize, u8)>,
    log_frames_by_t: &[Vec<PauliVec>],
    dress_by_t: &[Vec<Vec<u8>>],
) -> (Vec<(usize, u8)>, [u8; 40]) {
    // Track m_err[t][e] for t = 0..n_rounds_total
    // For t < t_inj: m_err = 0.
    // For t == t_inj: only meas_flip contributes (data_faults occurred inside/after gate at t_inj).
    // For t > t_inj: m_err[t][e] = <data_faults, M_e^{(t % 3)}>_s!
    let mut m_err: Vec<HashMap<usize, u8>> = vec![HashMap::new(); n_rounds_total];
    if let Some((e_idx, dm)) = meas_flip {
        if dm != 0 {
            m_err[t_inj].insert(e_idx, dm % 3);
        }
    }
    for t in (t_inj + 1)..n_rounds_total {
        let r = t % 3;
        for &(q, dx, dz) in data_faults {
            if dx == 0 && dz == 0 {
                continue;
            }
            let e_idx = fc.check_index_of[r][q];
            let (u, v) = fc.edges_by_round[r][e_idx];
            let ((pxu, pzu), (pxv, pzv)) = check_endpoint_paulis(r);
            let (px, pz) = if q == u { (pxu, pzu) } else { assert_eq!(q, v); (pxv, pzv) };
            let s = symp1(dx, dz, px, pz);
            if s != 0 {
                let ent = m_err[t].entry(e_idx).or_insert(0);
                *ent = (*ent + s) % 3;
                if *ent == 0 {
                    m_err[t].remove(&e_idx);
                }
            }
        }
    }

    // Compute inferred plaquette values S_P(t) at every round t where P is completed (P.r_curr == t % 3)
    // and detectors D_P(t) = S_P(t) - S_P(t - 3) (with S_P(t < 0) = 0)
    // Index detector by (period_idx * 198 + pid) where period_idx = t / 3!
    let mut s_plaq: Vec<HashMap<usize, u8>> = vec![HashMap::new(); n_rounds_total];
    for t in 0..n_rounds_total {
        let r = t % 3;
        // Contributions from m_err[t][e] to plaquettes with r_curr == r (completed at t)
        for (&e, &val) in &m_err[t] {
            for &(pid, mult, is_curr) in &fc.edge_to_plaqs[r][e] {
                if is_curr {
                    let ent = s_plaq[t].entry(pid).or_insert(0);
                    *ent = (*ent + mult * val) % 3;
                    if *ent == 0 {
                        s_plaq[t].remove(&pid);
                    }
                } else if t + 1 < n_rounds_total {
                    // Contributes as r_prev to plaquette completed at t + 1!
                    let ent = s_plaq[t + 1].entry(pid).or_insert(0);
                    *ent = (*ent + mult * val) % 3;
                    if *ent == 0 {
                        s_plaq[t + 1].remove(&pid);
                    }
                }
            }
        }
    }

    let mut det_map: BTreeMap<usize, u8> = BTreeMap::new();
    for t in 0..n_rounds_total {
        let period = t / 3;
        let mut pids = HashSet::new();
        for &pid in s_plaq[t].keys() {
            pids.insert(pid);
        }
        if t >= 3 {
            for &pid in s_plaq[t - 3].keys() {
                pids.insert(pid);
            }
        }
        for pid in pids {
            let cur_v = *s_plaq[t].get(&pid).unwrap_or(&0);
            let prev_v = if t >= 3 {
                *s_plaq[t - 3].get(&pid).unwrap_or(&0)
            } else {
                0
            };
            let diff = (cur_v + 2 * prev_v) % 3;
            if diff != 0 {
                det_map.insert(period * 198 + pid, diff);
            }
        }
    }
    let det_vec: Vec<(usize, u8)> = det_map.into_iter().collect();

    // Compute exact Heisenberg logical-frame error across t = 0..n_rounds_total
    let mut frame = [0u8; 40];
    for t in 0..n_rounds_total {
        for (&e, &val) in &m_err[t] {
            for a in 0..40 {
                let c = dress_by_t[t][a][e];
                if c != 0 {
                    frame[a] = (frame[a] + c * val) % 3;
                }
            }
        }
    }
    let final_logs = &log_frames_by_t[n_rounds_total];
    let mut log_err = [0u8; 40];
    for a in 0..40 {
        let mut ip = 0u8;
        for &(q, dx, dz) in data_faults {
            ip = (ip + symp1(dx, dz, final_logs[a].x[q], final_logs[a].z[q])) % 3;
        }
        log_err[a] = (ip + 2 * frame[a]) % 3;
    }

    (det_vec, log_err)
}

/// Precompute logical operator sequence L_a(t) and dressing coefficients dress(t)[a][e] for t = 0..=n_rounds.
fn build_heisenberg_schedule(
    fc: &FloquetCode,
    n_rounds: usize,
) -> (Vec<Vec<PauliVec>>, Vec<Vec<Vec<u8>>>) {
    let mut logs_by_t: Vec<Vec<PauliVec>> = Vec::with_capacity(n_rounds + 1);
    let mut dress_by_t: Vec<Vec<Vec<u8>>> = Vec::with_capacity(n_rounds);
    logs_by_t.push(fc.log_basis_r0.clone());

    let dress_one = |l_op: &PauliVec, r: usize| -> (PauliVec, Vec<u8>) {
        let r_next = (r + 1) % 3;
        let mut out = l_op.clone();
        let mut d_coeff = vec![0u8; 216];
        let mut visited = vec![false; fc.n_qutrits];
        for start in 0..fc.n_qutrits {
            if visited[start] {
                continue;
            }
            let u_start = if fc.bip[start] == 0 {
                start
            } else {
                fc.nbr[r][start]
            };
            let mut e_list = Vec::new();
            let mut f_list = Vec::new();
            let mut cur = u_start;
            loop {
                visited[cur] = true;
                let e_idx = fc.check_index_of[r][cur];
                e_list.push(e_idx);
                let v = fc.nbr[r][cur];
                visited[v] = true;
                let f_idx = fc.check_index_of[r_next][v];
                f_list.push(f_idx);
                cur = fc.nbr[r_next][v];
                if cur == u_start {
                    break;
                }
            }
            let m = e_list.len();
            let mut c = vec![0u8; m];
            for k in 0..(m - 1) {
                let fk = &fc.round_checks[r_next][f_list[k]];
                let ek = &fc.round_checks[r][e_list[k]];
                let ek1 = &fc.round_checks[r][e_list[k + 1]];
                let s_l = l_op.symp(fk);
                let a_k = ek.symp(fk);
                let a_k1 = ek1.symp(fk);
                let rhs = (3 - (s_l + c[k] * a_k) % 3) % 3;
                c[k + 1] = (rhs * a_k1) % 3;
            }
            for k in 0..m {
                if c[k] != 0 {
                    d_coeff[e_list[k]] = c[k];
                    out.add_scaled(&fc.round_checks[r][e_list[k]], c[k]);
                }
            }
        }
        (out, d_coeff)
    };

    for t in 0..n_rounds {
        let r = t % 3;
        let prev = &logs_by_t[t];
        let mut nxt = Vec::with_capacity(40);
        let mut dr = Vec::with_capacity(40);
        for l_op in prev {
            let (nl, dc) = dress_one(l_op, r);
            nxt.push(nl);
            dr.push(dc);
        }
        logs_by_t.push(nxt);
        dress_by_t.push(dr);
    }
    (logs_by_t, dress_by_t)
}

fn canonical_proj_det(det: &[(usize, u8)]) -> (Vec<(usize, u8)>, u8) {
    if det.is_empty() {
        return (Vec::new(), 1);
    }
    let scale = det[0].1; // 1 -> 1, 2 -> 2 (self-inverse mod 3)
    if scale == 1 {
        (det.to_vec(), 1)
    } else {
        (det.iter().map(|&(i, v)| (i, (2 * v) % 3)).collect(), 2)
    }
}

pub fn audit_floquet_hook_faults(fc: &FloquetCode) -> HookFaultAuditReport {
    // 18-round spacetime window (6 full periods, t = 0..17, 1,188 detectors):
    //   - t = 0..2  (period 0): noiseless baseline
    //   - t = 3..8  (periods 1..2): two full injection periods (1 complete 6-round monodromy cycle)
    //     so every color-0/1/2 detector completes noiselessly (including D_{P_0}(9) for t_inj=5,
    //     D_{P_0}(12) for t_inj=8, and cross-period pairs (t_inj=5, t_inj'=6))
    //   - t = 9..14 (periods 3..4): ideal closing rounds (all detectors settle by t <= t_inj + 4 <= 12)
    //   - t = 15..17 (period 5): final silent verification period where D_P(t) == 0 identically!
    let n_win = 18usize;
    let (logs_by_t, dress_by_t) = build_heisenberg_schedule(fc, n_win);

    let mut total_2q = 0usize;
    let mut gate_det = 0usize;
    let mut gate_triv = 0usize;
    let mut gate_undet = 0usize;
    let mut min_dw = usize::MAX;
    let mut max_dw = 0usize;

    // Map canonical projective detector signature -> set of normalized logical vectors (to detect weight-2 hook pairs!)
    let mut sig_to_logs: HashMap<Vec<(usize, u8)>, HashSet<[u8; 40]>> = HashMap::new();
    let mut record_sig = |det: &[(usize, u8)], log_err: [u8; 40]| {
        if det.is_empty() {
            return;
        }
        let (canon, sc) = canonical_proj_det(det);
        let mut norm_log = [0u8; 40];
        for i in 0..40 {
            norm_log[i] = (log_err[i] * sc) % 3;
        }
        sig_to_logs.entry(canon).or_default().insert(norm_log);
    };

    // 1. Exhaustive audit of ALL 6 * 216 * 2 * 80 = 207,360 single 2-qutrit gate faults (Gate 1 + Gate 2)
    //    across two full Floquet periods t_inj in 3..=8
    for t_inj in 3..9usize {
        let r = t_inj % 3;
        let ((_, _), (pxv, pzv)) = check_endpoint_paulis(r);
        for (e_idx, &(u, v)) in fc.edges_by_round[r].iter().enumerate() {
            // Gate 1 on (anc, u): 80 non-identity 2-qutrit Paulis (ax, az, ux, uz)
            // ax propagates through Gate 2 onto v as (ax * pxv, ax * pzv) mod 3!
            // az flips readout by delta_m = (3 - az) % 3!
            for idx in 1..81u8 {
                total_2q += 1;
                let ax = idx % 3;
                let az = (idx / 3) % 3;
                let ux = (idx / 9) % 3;
                let uz = idx / 27;
                let vx = (ax * pxv) % 3;
                let vz = (ax * pzv) % 3;
                let dm = (3 - az) % 3;
                let mut df = Vec::with_capacity(2);
                if ux != 0 || uz != 0 {
                    df.push((u, ux, uz));
                }
                if vx != 0 || vz != 0 {
                    df.push((v, vx, vz));
                }
                let mf = if dm != 0 { Some((e_idx, dm)) } else { None };
                let (det, log_err) = evaluate_single_spacetime_fault(
                    fc,
                    t_inj,
                    n_win,
                    &df,
                    mf,
                    &logs_by_t,
                    &dress_by_t,
                );
                assert!(
                    det.iter().all(|&(di, _)| di < 5 * 198),
                    "Nonzero detector in final silent period t=15..17 for Gate-1 fault at t_inj={t_inj}"
                );
                if t_inj < 8 {
                    assert!(
                        det.iter().all(|&(di, _)| di < 4 * 198),
                        "Nonzero detector in silent period t=12..14 for Gate-1 fault at t_inj={t_inj}"
                    );
                }
                if !det.is_empty() {
                    gate_det += 1;
                    min_dw = min_dw.min(det.len());
                    max_dw = max_dw.max(det.len());
                    record_sig(&det, log_err);
                } else {
                    // Check if trivial stabilizer in ISG(r) with zero logical effect
                    let mut pv = PauliVec::zero(fc.n_qutrits);
                    for &(q, dx, dz) in &df {
                        pv.x[q] = (pv.x[q] + dx) % 3;
                        pv.z[q] = (pv.z[q] + dz) % 3;
                    }
                    let is_triv = dm == 0
                        && log_err.iter().all(|&x| x == 0)
                        && fc.isg_spans[r].in_span(&pv.to_symp_row());
                    if is_triv {
                        gate_triv += 1;
                    } else {
                        gate_undet += 1;
                    }
                }
            }
            // Gate 2 on (anc, v): 80 non-identity 2-qutrit Paulis (ax, az, vx, vz)
            // ax absorbed by X-basis measurement; az flips readout by (3 - az) % 3; (vx, vz) stays on v!
            for idx in 1..81u8 {
                total_2q += 1;
                let _ax = idx % 3;
                let az = (idx / 3) % 3;
                let vx = (idx / 9) % 3;
                let vz = idx / 27;
                let dm = (3 - az) % 3;
                let mut df = Vec::with_capacity(1);
                if vx != 0 || vz != 0 {
                    df.push((v, vx, vz));
                }
                let mf = if dm != 0 { Some((e_idx, dm)) } else { None };
                let (det, log_err) = evaluate_single_spacetime_fault(
                    fc,
                    t_inj,
                    n_win,
                    &df,
                    mf,
                    &logs_by_t,
                    &dress_by_t,
                );
                assert!(
                    det.iter().all(|&(di, _)| di < 5 * 198),
                    "Nonzero detector in final silent period t=15..17 for Gate-2 fault at t_inj={t_inj}"
                );
                if t_inj < 8 {
                    assert!(
                        det.iter().all(|&(di, _)| di < 4 * 198),
                        "Nonzero detector in silent period t=12..14 for Gate-2 fault at t_inj={t_inj}"
                    );
                }
                if !det.is_empty() {
                    gate_det += 1;
                    min_dw = min_dw.min(det.len());
                    max_dw = max_dw.max(det.len());
                    record_sig(&det, log_err);
                } else {
                    let is_triv = dm == 0 && df.is_empty() && log_err.iter().all(|&x| x == 0);
                    if is_triv {
                        gate_triv += 1;
                    } else {
                        gate_undet += 1;
                    }
                }
            }
        }
    }

    // 2. Exhaustive audit of ALL 6 * 216 * 2 * 26 = 67,392 correlated (single-endpoint Pauli + readout flip) faults
    //    across two full Floquet periods t_inj in 3..=8
    let mut total_corr = 0usize;
    let mut corr_det = 0usize;
    let mut corr_triv = 0usize;
    let mut corr_undet = 0usize;
    for t_inj in 3..9usize {
        let r = t_inj % 3;
        for (e_idx, &(u, v)) in fc.edges_by_round[r].iter().enumerate() {
            for q in [u, v] {
                for idx in 1..27u8 {
                    total_corr += 1;
                    let dx = idx % 3;
                    let dz = (idx / 3) % 3;
                    let dm = idx / 9;
                    let df = if dx != 0 || dz != 0 {
                        vec![(q, dx, dz)]
                    } else {
                        vec![]
                    };
                    let mf = if dm != 0 { Some((e_idx, dm)) } else { None };
                    let (det, log_err) = evaluate_single_spacetime_fault(
                        fc,
                        t_inj,
                        n_win,
                        &df,
                        mf,
                        &logs_by_t,
                        &dress_by_t,
                    );
                    assert!(
                        det.iter().all(|&(di, _)| di < 5 * 198),
                        "Nonzero detector in final silent period t=15..17 for correlated fault at t_inj={t_inj}"
                    );
                    if t_inj < 8 {
                        assert!(
                            det.iter().all(|&(di, _)| di < 4 * 198),
                            "Nonzero detector in silent period t=12..14 for correlated fault at t_inj={t_inj}"
                        );
                    }
                    if !det.is_empty() {
                        corr_det += 1;
                        min_dw = min_dw.min(det.len());
                        max_dw = max_dw.max(det.len());
                        record_sig(&det, log_err);
                    } else if log_err.iter().all(|&x| x == 0) {
                        corr_triv += 1;
                    } else {
                        corr_undet += 1;
                    }
                }
            }
        }
    }

    // 3. Exact pairwise weight-2 hook-fault logical collision check:
    // If any canonical detector signature maps to >= 2 DISTINCT normalized logical vectors,
    // their difference has det == 0 and log != 0 -> EXACT weight-2 undetectable logical hook pair (d_hook = 2)!
    let mut wt2_pairs = 0usize;
    for logs in sig_to_logs.values() {
        if logs.len() >= 2 {
            wt2_pairs += logs.len() * (logs.len() - 1) / 2;
        }
    }

    let (d_hook, d_hook_exact) = if gate_undet > 0 || corr_undet > 0 {
        (1, true)
    } else if wt2_pairs > 0 {
        (2, true)
    } else {
        (3, false)
    };

    HookFaultAuditReport {
        total_2q_gate_faults: total_2q,
        gate_faults_detected: gate_det,
        gate_faults_trivial_stabilizer: gate_triv,
        gate_faults_undetected_nontrivial: gate_undet,
        total_correlated_endpoint_readout_faults: total_corr,
        correlated_detected: corr_det,
        correlated_trivial: corr_triv,
        correlated_undetected_nontrivial: corr_undet,
        pairwise_weight2_logical_hook_pairs: wt2_pairs,
        d_hook_exact_or_lower: d_hook,
        d_hook_is_exact: d_hook_exact,
        min_detector_weight_nontrivial_hook: if min_dw == usize::MAX { 0 } else { min_dw },
        max_detector_weight_nontrivial_hook: max_dw,
    }
}

// =================================================================================================
// 4. LIVE CIRCUIT-LEVEL R = 6 NOISY FLOQUET DECODING BENCHMARK
// =================================================================================================

#[derive(Clone)]
struct DemMechanism {
    dets: Vec<(usize, u8)>,
    log_flip: [u8; 40],
    // Independent rate coefficient c_m (so probability at noise p is ~ c_m * p)
    rate_coeff: f64,
}

#[derive(Clone, Debug)]
pub struct FloquetDecodePoint {
    pub p: f64,
    pub trials: usize,
    pub rounds: usize,
    pub decoded_fails: usize,
    pub raw_fails: usize,
    pub decoded_rate: f64,
    pub decoded_ci: [f64; 2],
    pub raw_rate: f64,
    pub raw_ci: [f64; 2],
    pub residual_det_defects: usize,
    pub suppression_ratio: f64,
}

/// Build the exact circuit-level Detector Error Model (DEM) over R = 6 noisy rounds (t = 0..5)
/// plus 6 ideal closing rounds (t = 6..11, total 12 rounds = 792 detectors) so all three plaquette
/// colors complete noiselessly after t = 5 (including D_{P_0}(9)).
fn build_floquet_dem_r6(
    fc: &FloquetCode,
    logs_by_t: &[Vec<PauliVec>],
    dress_by_t: &[Vec<Vec<u8>>],
) -> Vec<DemMechanism> {
    let n_total = 12usize; // t = 0..5 noisy, t = 6..11 ideal closure (4 periods = 792 detectors)
    // Deduplicate elementary mechanisms by canonical projective (det_vec, log_flip)
    // storing (canon_det, canon_log) -> rate_coeff (merging F and 2*F as symmetric ±1 mod 3 trit!)
    let mut table: HashMap<(Vec<(usize, u8)>, [u8; 40]), f64> = HashMap::new();

    let mut add_mech = |det: Vec<(usize, u8)>, log_err: [u8; 40], coeff: f64| {
        if det.is_empty() {
            return;
        }
        let (cdet, sc) = canonical_proj_det(&det);
        let mut clog = [0u8; 40];
        for i in 0..40 {
            clog[i] = (log_err[i] * sc) % 3;
        }
        *table.entry((cdet, clog)).or_insert(0.0) += coeff;
    };

    for t in 0..6usize {
        let r = t % 3;
        let ((_, _), (pxv, pzv)) = check_endpoint_paulis(r);
        // 1. Idle 1-qutrit depolarizing (p/8 per Pauli) BEFORE round t measurements:
        //    Wait: idle noise happens at START of round t (BEFORE round t checks!), so it flips m_e(t) too!
        //    We can model idle at start of round t as data_fault starting from t (so we check m_err at t too).
        //    Even simpler: inject idle noise AFTER round t checks in both sim and DEM (identical at t=0..5,
        //    just shifted by half a step; or explicitly include m_err[t] for idle!). Let's explicitly
        //    apply idle BEFORE round t checks in BOTH sim and DEM by passing an extra `before_meas` flag!
        for q in 0..fc.n_qutrits {
            let e_idx = fc.check_index_of[r][q];
            let (u, _) = fc.edges_by_round[r][e_idx];
            let ((pxu, pzu), (pxv0, pzv0)) = check_endpoint_paulis(r);
            let (px, pz) = if q == u { (pxu, pzu) } else { (pxv0, pzv0) };
            for idx in 1..9u8 {
                let dx = idx % 3;
                let dz = idx / 3;
                let dm = symp1(dx, dz, px, pz);
                let mf = if dm != 0 { Some((e_idx, dm)) } else { None };
                let (det, le) = evaluate_single_spacetime_fault(
                    fc,
                    t,
                    n_total,
                    &[(q, dx, dz)],
                    mf,
                    logs_by_t,
                    dress_by_t,
                );
                add_mech(det, le, 1.0 / 8.0);
            }
        }
        // 2. Prep (p/2 per ±1) + Readout (p/2 per ±1) on each edge check
        for e_idx in 0..216usize {
            for dm in [1u8, 2u8] {
                let (det, le) = evaluate_single_spacetime_fault(
                    fc,
                    t,
                    n_total,
                    &[],
                    Some((e_idx, dm)),
                    logs_by_t,
                    dress_by_t,
                );
                add_mech(det, le, 1.0); // p/2 prep + p/2 readout = 1.0 * p per ±1? Wait: 2*(p/2)=p total for prep+readout, so 0.5+0.5 = 1.0 per dm!
            }
        }
        // 3. Gate 1 & Gate 2 2-qutrit depolarizing (p/80 per Pauli)
        for (e_idx, &(u, v)) in fc.edges_by_round[r].iter().enumerate() {
            // Gate 1
            for idx in 1..81u8 {
                let ax = idx % 3;
                let az = (idx / 3) % 3;
                let ux = (idx / 9) % 3;
                let uz = idx / 27;
                let vx = (ax * pxv) % 3;
                let vz = (ax * pzv) % 3;
                let dm = (3 - az) % 3;
                let mut df = Vec::with_capacity(2);
                if ux != 0 || uz != 0 {
                    df.push((u, ux, uz));
                }
                if vx != 0 || vz != 0 {
                    df.push((v, vx, vz));
                }
                let mf = if dm != 0 { Some((e_idx, dm)) } else { None };
                let (det, le) = evaluate_single_spacetime_fault(
                    fc,
                    t,
                    n_total,
                    &df,
                    mf,
                    logs_by_t,
                    dress_by_t,
                );
                add_mech(det, le, 1.0 / 80.0);
            }
            // Gate 2
            for idx in 1..81u8 {
                let az = (idx / 3) % 3;
                let vx = (idx / 9) % 3;
                let vz = idx / 27;
                let dm = (3 - az) % 3;
                let df = if vx != 0 || vz != 0 {
                    vec![(v, vx, vz)]
                } else {
                    vec![]
                };
                let mf = if dm != 0 { Some((e_idx, dm)) } else { None };
                let (det, le) = evaluate_single_spacetime_fault(
                    fc,
                    t,
                    n_total,
                    &df,
                    mf,
                    logs_by_t,
                    dress_by_t,
                );
                add_mech(det, le, 1.0 / 80.0);
            }
        }
    }

    // Also merge mechanisms that share the EXACT same detector signature (keeping the highest-rate logical class!)
    let mut by_det: HashMap<Vec<(usize, u8)>, ([u8; 40], f64)> = HashMap::new();
    for ((cdet, clog), coeff) in table {
        match by_det.get_mut(&cdet) {
            Some((best_log, best_c)) => {
                if coeff > *best_c {
                    *best_log = clog;
                    *best_c = coeff;
                }
            }
            None => {
                by_det.insert(cdet, (clog, coeff));
            }
        }
    }

    let mut mechs: Vec<DemMechanism> = by_det
        .into_iter()
        .map(|(dets, (log_flip, rate_coeff))| DemMechanism {
            dets,
            log_flip,
            rate_coeff,
        })
        .collect();
    // Deterministic ordering
    mechs.sort_by(|a, b| a.dets.cmp(&b.dets));
    mechs
}

/// Fast sparse GF(3) DEM decoder:
///   Stage 1: Exact weight-1 mechanism peeling (highest rate_coeff reducing active detector count!)
///   Stage 2: 2-step lookahead peeling for adjacent detector pairs
///   Stage 3: Exact local GF(3) Gaussian elimination on each remaining connected component of active detectors
///            using incident DEM mechanisms!
fn decode_floquet_dem(
    n_dets: usize,
    mechs: &[DemMechanism],
    det_to_mechs: &[Vec<(usize, u8)>],
    det_in: &[u8],
) -> ([u8; 40], usize) {
    let mut d = det_in.to_vec();
    let mut pred_log = [0u8; 40];

    let apply_mech = |m_idx: usize, mult: u8, d: &mut [u8], pred_log: &mut [u8; 40]| {
        let m = &mechs[m_idx];
        let sub = (3 - mult) % 3;
        for &(di, c) in &m.dets {
            d[di] = (d[di] + sub * c) % 3;
        }
        for a in 0..40 {
            if m.log_flip[a] != 0 {
                pred_log[a] = (pred_log[a] + mult * m.log_flip[a]) % 3;
            }
        }
    };

    // Stage 1: Greedy maximum-reduction peeling (prioritizing strict detector reduction & higher rate_coeff)
    for _pass in 0..20 {
        let mut best: Option<(usize, u8, i32, f64)> = None;
        let mut cands = HashSet::new();
        for di in 0..n_dets {
            if d[di] != 0 {
                for &(mi, _) in &det_to_mechs[di] {
                    cands.insert(mi);
                }
            }
        }
        if cands.is_empty() {
            break;
        }
        for mi in cands {
            let m = &mechs[mi];
            let mut before = 0i32;
            let mut a1 = 0i32;
            let mut a2 = 0i32;
            for &(di, c) in &m.dets {
                let cur = d[di];
                if cur != 0 {
                    before += 1;
                }
                if (cur + 2 * c) % 3 != 0 {
                    a1 += 1;
                }
                if (cur + c) % 3 != 0 {
                    a2 += 1;
                }
            }
            let (mult, gain) = if before - a1 >= before - a2 {
                (1u8, before - a1)
            } else {
                (2u8, before - a2)
            };
            if gain > 0 {
                let better = match best {
                    None => true,
                    Some((_, _, bg, br)) => gain > bg || (gain == bg && m.rate_coeff > br),
                };
                if better {
                    best = Some((mi, mult, gain, m.rate_coeff));
                }
            }
        }
        if let Some((mi, mult, _, _)) = best {
            apply_mech(mi, mult, &mut d, &mut pred_log);
        } else {
            break;
        }
    }

    // Stage 2: Exact local GF(3) Gaussian elimination on residual active detectors (connected via 2-hop DEM neighborhood)
    let rem_dets: Vec<usize> = (0..n_dets).filter(|&i| d[i] != 0).collect();
    if !rem_dets.is_empty() && rem_dets.len() <= 48 {
        // Build local mechanism set touching rem_dets + 1-hop neighbor detectors (capped for speed)
        let mut local_mechs_set = HashSet::new();
        let mut local_dets_set: HashSet<usize> = rem_dets.iter().copied().collect();
        for &di in &rem_dets {
            for &(mi, _) in &det_to_mechs[di] {
                local_mechs_set.insert(mi);
                for &(dj, _) in &mechs[mi].dets {
                    local_dets_set.insert(dj);
                }
            }
        }
        // One more hop if small
        if local_dets_set.len() <= 90 {
            let frontier: Vec<usize> = local_dets_set.iter().copied().collect();
            for di in frontier {
                for &(mi, _) in &det_to_mechs[di] {
                    if mechs[mi].dets.iter().all(|&(dj, _)| local_dets_set.contains(&dj)) {
                        local_mechs_set.insert(mi);
                    }
                }
            }
        }
        let mut local_dets: Vec<usize> = local_dets_set.into_iter().collect();
        local_dets.sort_unstable();
        let mut local_mechs: Vec<usize> = local_mechs_set.into_iter().collect();
        // Sort mechanisms by highest rate_coeff FIRST so pivot columns prefer most likely faults!
        local_mechs.sort_by(|&a, &b| {
            mechs[b]
                .rate_coeff
                .partial_cmp(&mechs[a].rate_coeff)
                .unwrap_or(std::cmp::Ordering::Equal)
                .then_with(|| a.cmp(&b))
        });
        if local_dets.len() <= 180 && local_mechs.len() <= 450 {
            let det_map: HashMap<usize, usize> = local_dets
                .iter()
                .enumerate()
                .map(|(i, &di)| (di, i))
                .collect();
            let mut rows = vec![Vec::new(); local_dets.len()];
            for (ci, &mi) in local_mechs.iter().enumerate() {
                for &(di, c) in &mechs[mi].dets {
                    if let Some(&ri) = det_map.get(&di) {
                        rows[ri].push((ci, c));
                    }
                }
            }
            let rhs: Vec<u8> = local_dets.iter().map(|&di| d[di]).collect();
            if let Some(sol) = solve_small_gf3_linear(local_dets.len(), local_mechs.len(), &rows, &rhs) {
                for (ci, &val) in sol.iter().enumerate() {
                    if val != 0 {
                        apply_mech(local_mechs[ci], val, &mut d, &mut pred_log);
                    }
                }
            }
        }
    }

    let residual = d.iter().filter(|&&x| x != 0).count();
    (pred_log, residual)
}

pub fn run_floquet_r6_noisy_benchmark(
    fc: &FloquetCode,
    p_grid: &[f64],
    trials: usize,
    base_seed: u64,
) -> (usize, Vec<FloquetDecodePoint>) {
    let n_total = 12usize; // 6 noisy rounds (t = 0..5) + 6 ideal closing rounds (t = 6..11)
    let n_dets = 4 * 198; // 792 detectors
    let (logs_by_t, dress_by_t) = build_heisenberg_schedule(fc, n_total);
    let mechs = build_floquet_dem_r6(fc, &logs_by_t, &dress_by_t);
    let mut det_to_mechs = vec![Vec::new(); n_dets];
    for (mi, m) in mechs.iter().enumerate() {
        for &(di, c) in &m.dets {
            det_to_mechs[di].push((mi, c));
        }
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get().min(10))
        .unwrap_or(4);

    let mut out = Vec::with_capacity(p_grid.len());
    for (pi, &p) in p_grid.iter().enumerate() {
        let chunk = (trials + n_threads - 1) / n_threads;
        let partial: Vec<(usize, usize, usize)> = thread::scope(|scope| {
            let mut handles = Vec::new();
            for tid in 0..n_threads {
                let start = tid * chunk;
                if start >= trials {
                    break;
                }
                let count = (start + chunk).min(trials) - start;
                let logs_ref = &logs_by_t;
                let dress_ref = &dress_by_t;
                let mechs_ref = &mechs;
                let d2m_ref = &det_to_mechs;
                handles.push(scope.spawn(move || {
                    let mut rng = DetRng::new(
                        base_seed
                            .wrapping_add((pi as u64).wrapping_mul(0x517cc1b727220a95))
                            .wrapping_add((tid as u64).wrapping_mul(0x9e3779b97f4a7c15)),
                    );
                    let mut e_x = vec![0u8; fc.n_qutrits];
                    let mut e_z = vec![0u8; fc.n_qutrits];
                    let mut m_out = vec![[0u8; 216]; n_total];
                    let mut s_plaq = vec![[0u8; 198]; n_total];
                    let mut dets = vec![0u8; n_dets];
                    let mut dec_fails = 0usize;
                    let mut raw_fails = 0usize;
                    let mut res_dets = 0usize;

                    for _tr in 0..count {
                        e_x.fill(0);
                        e_z.fill(0);
                        for t in 0..n_total {
                            m_out[t].fill(0);
                            s_plaq[t].fill(0);
                        }
                        let mut frame = [0u8; 40];

                        for t in 0..n_total {
                            let r = t % 3;
                            let noisy = t < 6 && p > 0.0;
                            let ((pxu, pzu), (pxv, pzv)) = check_endpoint_paulis(r);

                            // 1. Idle 1-qutrit depolarizing p BEFORE check measurements
                            if noisy {
                                for q in 0..fc.n_qutrits {
                                    if rng.next_unit() < p {
                                        let (dx, dz) = rng.sample_pauli1();
                                        e_x[q] = (e_x[q] + dx) % 3;
                                        e_z[q] = (e_z[q] + dz) % 3;
                                    }
                                }
                            }

                            // 2. Measure all 216 weight-2 checks via 2-gate circuit (Gate 1 on u, Gate 2 on v)
                            for (e_idx, &(u, v)) in fc.edges_by_round[r].iter().enumerate() {
                                let mut ax = 0u8;
                                let mut az = if noisy && rng.next_unit() < p {
                                    rng.sample_trit_nz()
                                } else {
                                    0
                                };
                                // Gate 1: controlled-P_u (a -> u)
                                // Propagate u's error into az: az += (3 - symp(e_u, P_u)) % 3
                                az = (az + 3 - symp1(e_x[u], e_z[u], pxu, pzu)) % 3;
                                if noisy && rng.next_unit() < p {
                                    let (dax, daz, dux, duz) = rng.sample_pauli2();
                                    ax = (ax + dax) % 3;
                                    az = (az + daz) % 3;
                                    e_x[u] = (e_x[u] + dux) % 3;
                                    e_z[u] = (e_z[u] + duz) % 3;
                                }
                                // Gate 2: controlled-P_v (a -> v)
                                // Propagate ancilla ax onto v as P_v^{ax} [HOOK FAULT!]
                                if ax != 0 {
                                    e_x[v] = (e_x[v] + ax * pxv) % 3;
                                    e_z[v] = (e_z[v] + ax * pzv) % 3;
                                }
                                az = (az + 3 - symp1(e_x[v], e_z[v], pxv, pzv)) % 3;
                                if noisy && rng.next_unit() < p {
                                    let (_dax, daz, dvx, dvz) = rng.sample_pauli2();
                                    az = (az + daz) % 3;
                                    e_x[v] = (e_x[v] + dvx) % 3;
                                    e_z[v] = (e_z[v] + dvz) % 3;
                                }
                                let mut meas = (3 - az) % 3;
                                if noisy && rng.next_unit() < p {
                                    meas = (meas + rng.sample_trit_nz()) % 3;
                                }
                                m_out[t][e_idx] = meas;

                                if meas != 0 {
                                    for a in 0..40 {
                                        let c = dress_ref[t][a][e_idx];
                                        if c != 0 {
                                            frame[a] = (frame[a] + c * meas) % 3;
                                        }
                                    }
                                    for &(pid, mult, is_curr) in &fc.edge_to_plaqs[r][e_idx] {
                                        if is_curr {
                                            s_plaq[t][pid] = (s_plaq[t][pid] + mult * meas) % 3;
                                        } else if t + 1 < n_total {
                                            s_plaq[t + 1][pid] =
                                                (s_plaq[t + 1][pid] + mult * meas) % 3;
                                        }
                                    }
                                }
                            }
                        }

                        // Compute 594 spacetime detectors D_P(t) = S_P(t) - S_P(t-3)
                        dets.fill(0);
                        for t in 0..n_total {
                            let period = t / 3;
                            for pid in 0..198 {
                                let cur_v = s_plaq[t][pid];
                                let prev_v = if t >= 3 { s_plaq[t - 3][pid] } else { 0 };
                                let diff = (cur_v + 2 * prev_v) % 3;
                                if diff != 0 {
                                    dets[period * 198 + pid] = diff;
                                }
                            }
                        }

                        // Compute true Heisenberg logical error across all 40 logical observables
                        let final_logs = &logs_ref[n_total];
                        let mut true_log = [0u8; 40];
                        for a in 0..40 {
                            let mut ip = 0u32;
                            for q in 0..fc.n_qutrits {
                                if e_x[q] != 0 || e_z[q] != 0 {
                                    ip += symp1(e_x[q], e_z[q], final_logs[a].x[q], final_logs[a].z[q]) as u32;
                                }
                            }
                            true_log[a] = ((ip % 3) as u8 + 2 * frame[a]) % 3;
                        }
                        let raw_fail = true_log.iter().any(|&v| v != 0);
                        if raw_fail {
                            raw_fails += 1;
                        }

                        let (pred_log, rem) = decode_floquet_dem(n_dets, mechs_ref, d2m_ref, &dets);
                        res_dets += rem;
                        let dec_fail = rem > 0 || (0..40).any(|a| (true_log[a] + 2 * pred_log[a]) % 3 != 0);
                        if dec_fail {
                            dec_fails += 1;
                        }
                    }

                    (dec_fails, raw_fails, res_dets)
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });

        let dec_f: usize = partial.iter().map(|x| x.0).sum();
        let raw_f: usize = partial.iter().map(|x| x.1).sum();
        let res_d: usize = partial.iter().map(|x| x.2).sum();
        let tf = trials as f64;
        let dec_r = (dec_f as f64) / tf;
        let raw_r = (raw_f as f64) / tf;
        let supp = if dec_r > 0.0 { raw_r / dec_r } else { f64::INFINITY };
        out.push(FloquetDecodePoint {
            p,
            trials,
            rounds: 6,
            decoded_fails: dec_f,
            raw_fails: raw_f,
            decoded_rate: dec_r,
            decoded_ci: wilson_ci95(dec_f, trials),
            raw_rate: raw_r,
            raw_ci: wilson_ci95(raw_f, trials),
            residual_det_defects: res_d,
            suppression_ratio: if supp.is_finite() { supp } else { -1.0 },
        });
    }
    (mechs.len(), out)
}
