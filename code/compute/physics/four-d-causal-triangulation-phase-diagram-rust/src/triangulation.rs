//! Strictly manifold-verified 4D foliated simplicial triangulation (`S^3 x S^1`) with O(1)
//! subsimplex lookup tables, intrusive per-vertex incident-simplex lists, exact integer hinge
//! curvature-squared tracking, and fail-closed topological auditing.

use crate::seed::SpatialSeed3D;
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet, VecDeque};
use std::hash::{BuildHasher, Hasher};

/// Exact flat equilateral 4-simplex hinge coordination `2 * pi / arccos(1/4)`.
pub const FLAT_HINGE_COORD: f64 = 4.766792218493028;

/// Sentinel for an unlinked slot or empty intrusive list head.
pub const NONE_ID: u32 = u32::MAX;

/// Fast, deterministic, zero-unsafe FNV-1a / SplitMix64 hasher for O(1) subsimplex lookup tables.
/// Never iterated for algorithm order (all sampling uses dense `Vec` pools).
#[derive(Clone, Copy, Default)]
pub struct FastDetHasher(u64);

impl Hasher for FastDetHasher {
    #[inline]
    fn finish(&self) -> u64 {
        let mut z = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    #[inline]
    fn write(&mut self, bytes: &[u8]) {
        let mut h = self.0 ^ 0xCBF2_9CE4_8422_2325;
        for &b in bytes {
            h ^= b as u64;
            h = h.wrapping_mul(0x0000_0100_0000_01B3);
        }
        self.0 = h;
    }

    #[inline]
    fn write_u32(&mut self, i: u32) {
        self.0 = self.0.wrapping_mul(0x517C_C1B7_2722_0A95) ^ (i as u64);
    }

    #[inline]
    fn write_u64(&mut self, i: u64) {
        self.0 = self.0.wrapping_mul(0x517C_C1B7_2722_0A95) ^ i;
    }
}

#[derive(Clone, Copy, Default)]
pub struct FastDetBuildHasher;

impl BuildHasher for FastDetBuildHasher {
    type Hasher = FastDetHasher;

    #[inline]
    fn build_hasher(&self) -> Self::Hasher {
        FastDetHasher(0x243F_6A88_85A3_08D3)
    }
}

pub type FastMap<K, V> = HashMap<K, V, FastDetBuildHasher>;
pub type FastSet<K> = HashSet<K, FastDetBuildHasher>;

/// Four causal 4-simplex types in a slab `[t_base, t_next]`.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum SimplexKind {
    S41 = 0,
    S14 = 1,
    S32 = 2,
    S23 = 3,
}

impl SimplexKind {
    #[inline]
    pub fn is_41_or_14(self) -> bool {
        matches!(self, SimplexKind::S41 | SimplexKind::S14)
    }
}

/// Compact 4-simplex record with canonical vertex ordering and intrusive per-vertex links.
///
/// Vertex layout in `verts`:
/// - `S41`: `verts[0..4]` on `t_base` (asc), `verts[4]` on `t_next`; `nbrs[4]` is bottom `S14`.
/// - `S14`: `verts[0]` on `t_base`, `verts[1..5]` on `t_next` (asc); `nbrs[0]` is top `S41`.
/// - `S32`: `verts[0..3]` on `t_base` (asc), `verts[3..5]` on `t_next` (asc).
/// - `S23`: `verts[0..2]` on `t_base` (asc), `verts[2..5]` on `t_next` (asc).
#[derive(Clone, Debug)]
pub struct Simplex4 {
    pub alive: bool,
    pub kind: SimplexKind,
    pub t_base: u16,
    pub verts: [u32; 5],
    pub nbrs: [u32; 5],
    pub pool_pos: u32,
    /// Packed `(simplex_id << 3) | slot` for intrusive doubly-linked list per vertex `verts[k]`.
    pub v_prev: [u32; 5],
    pub v_next: [u32; 5],
}

impl Default for Simplex4 {
    fn default() -> Self {
        Self {
            alive: false,
            kind: SimplexKind::S41,
            t_base: 0,
            verts: [NONE_ID; 5],
            nbrs: [NONE_ID; 5],
            pool_pos: NONE_ID,
            v_prev: [NONE_ID; 5],
            v_next: [NONE_ID; 5],
        }
    }
}

/// Specification for inserting a new 4-simplex during a local replacement.
#[derive(Clone, Copy, Debug)]
pub struct NewSimplexSpec {
    pub kind: SimplexKind,
    pub t_base: u16,
    pub verts: [u32; 5],
}

#[inline]
pub fn pack_vnode(s_id: u32, slot: usize) -> u32 {
    (s_id << 3) | (slot as u32)
}

#[inline]
pub fn unpack_vnode(node: u32) -> (u32, usize) {
    (node >> 3, (node & 7) as usize)
}

#[inline]
pub fn sorted2(a: u32, b: u32) -> [u32; 2] {
    if a < b {
        [a, b]
    } else {
        [b, a]
    }
}

#[inline]
pub fn sorted3(mut a: [u32; 3]) -> [u32; 3] {
    if a[0] > a[1] {
        a.swap(0, 1);
    }
    if a[1] > a[2] {
        a.swap(1, 2);
    }
    if a[0] > a[1] {
        a.swap(0, 1);
    }
    a
}

#[inline]
pub fn sorted4(mut a: [u32; 4]) -> [u32; 4] {
    if a[0] > a[1] {
        a.swap(0, 1);
    }
    if a[2] > a[3] {
        a.swap(2, 3);
    }
    if a[0] > a[2] {
        a.swap(0, 2);
    }
    if a[1] > a[3] {
        a.swap(1, 3);
    }
    if a[1] > a[2] {
        a.swap(1, 2);
    }
    a
}

#[inline]
pub fn face_without(verts: &[u32; 5], skip: usize) -> [u32; 4] {
    let mut out = [0u32; 4];
    let mut idx = 0;
    for k in 0..5 {
        if k != skip {
            out[idx] = verts[k];
            idx += 1;
        }
    }
    sorted4(out)
}

/// All 10 edge index pairs inside a 4-simplex.
pub const EDGE_PAIRS: [(usize, usize); 10] = [
    (0, 1),
    (0, 2),
    (0, 3),
    (0, 4),
    (1, 2),
    (1, 3),
    (1, 4),
    (2, 3),
    (2, 4),
    (3, 4),
];

/// All 6 spatial edge index pairs inside `verts[0..4]` of an `S41` simplex.
pub const SPATIAL_EDGE_PAIRS: [(usize, usize); 6] = [
    (0, 1),
    (0, 2),
    (0, 3),
    (1, 2),
    (1, 3),
    (2, 3),
];

/// All 10 triangle index triples inside a 4-simplex.
pub const TRI_TRIPLES: [(usize, usize, usize); 10] = [
    (0, 1, 2),
    (0, 1, 3),
    (0, 1, 4),
    (0, 2, 3),
    (0, 2, 4),
    (0, 3, 4),
    (1, 2, 3),
    (1, 2, 4),
    (1, 3, 4),
    (2, 3, 4),
];

/// Canonical snapshot of a triangulation for exact micro-reversibility verification.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct CanonicalSnapshot {
    pub n0: usize,
    pub n1_sl: usize,
    pub n1_tl: usize,
    pub n2_sl: usize,
    pub n2_tl: usize,
    pub n3_sl: usize,
    pub n3_tl: usize,
    pub n41: usize,
    pub n32: usize,
    pub sum_tri_deg_sq: u64,
    pub simplex_sets: BTreeSet<(u16, [u32; 5])>,
    pub dual_edges: BTreeSet<([u32; 5], [u32; 5])>,
}

/// Full fail-closed manifold & Dehn-Sommerville audit report.
#[derive(Clone, Debug, serde::Serialize)]
pub struct ManifoldAudit {
    pub passed: bool,
    pub n0: usize,
    pub n1_sl: usize,
    pub n1_tl: usize,
    pub n2_sl: usize,
    pub n2_tl: usize,
    pub n3_sl: usize,
    pub n3_tl: usize,
    pub n41: usize,
    pub n32: usize,
    pub n4: usize,
    pub euler_4d: i64,
    pub dehn_sommerville_all_five_exact: bool,
    pub incremental_drift_zero: bool,
    pub all_3faces_degree_two: bool,
    pub neighbor_links_symmetric: bool,
    pub zero_duplicate_simplices: bool,
    pub all_spatial_slices_closed_s3_chi_zero: bool,
    pub min_slice_n3: usize,
    pub max_slice_n3: usize,
    pub sum_tri_deg_sq: u64,
}

/// Strictly manifold-verified 4D foliated causal triangulation (`S^3 x S^1`).
#[derive(Clone)]
pub struct Triangulation4D {
    pub t_slices: usize,
    pub min_slice_tets: usize,

    // Vertex storage
    pub vert_alive: Vec<bool>,
    pub vert_slice: Vec<u16>,
    pub vert_s4_deg: Vec<u32>,
    pub vert_head: Vec<u32>,
    pub vert_active_pos: Vec<u32>,
    pub active_verts: Vec<u32>,
    pub free_verts: Vec<u32>,

    // 4-simplex storage & dense pools by kind
    pub simplices: Vec<Simplex4>,
    pub free_simplices: Vec<u32>,
    pub pool_41: Vec<u32>,
    pub pool_14: Vec<u32>,
    pub pool_32: Vec<u32>,
    pub pool_23: Vec<u32>,

    // Spatial volume per time slice (`sum == n3_sl == n41 / 2`)
    pub slice_n3: Vec<usize>,

    // Exact subsimplex degree tables
    pub edge_deg: FastMap<[u32; 2], u32>,
    pub tri_deg: FastMap<[u32; 3], u32>,
    pub face3_deg: FastMap<[u32; 4], u32>,

    // Exact incremental combinatorial counters
    pub n1_sl: usize,
    pub n1_tl: usize,
    pub n2_sl: usize,
    pub n2_tl: usize,
    pub n3_sl: usize,
    pub n3_tl: usize,
    pub sum_tri_deg_sq: u64,
}

impl Triangulation4D {
    /// Builds a strictly simplicial periodic `S^3 x S^1` causal triangulation from a spatial
    /// `S^3` seed using the vertex-ordered staircase prism triangulation.
    pub fn from_spatial_seed(seed: &SpatialSeed3D, t_slices: usize) -> Self {
        assert!(
            t_slices >= 3,
            "strictly simplicial periodic S^3 x S^1 requires t_slices >= 3"
        );
        let v_sp = seed.num_vertices;
        let t_sp = seed.tetrahedra.len();
        let n0 = t_slices * v_sp;
        let n4 = 4 * t_slices * t_sp;

        let mut tri = Self {
            t_slices,
            min_slice_tets: 5,
            vert_alive: Vec::with_capacity(n0 * 2),
            vert_slice: Vec::with_capacity(n0 * 2),
            vert_s4_deg: Vec::with_capacity(n0 * 2),
            vert_head: Vec::with_capacity(n0 * 2),
            vert_active_pos: Vec::with_capacity(n0 * 2),
            active_verts: Vec::with_capacity(n0 * 2),
            free_verts: Vec::new(),
            simplices: Vec::with_capacity(n4 * 2),
            free_simplices: Vec::new(),
            pool_41: Vec::with_capacity(n4 / 2),
            pool_14: Vec::with_capacity(n4 / 2),
            pool_32: Vec::with_capacity(n4 / 2),
            pool_23: Vec::with_capacity(n4 / 2),
            slice_n3: vec![0; t_slices],
            edge_deg: FastMap::with_capacity_and_hasher(n4, FastDetBuildHasher),
            tri_deg: FastMap::with_capacity_and_hasher(n4 * 3, FastDetBuildHasher),
            face3_deg: FastMap::with_capacity_and_hasher(n4 * 3, FastDetBuildHasher),
            n1_sl: 0,
            n1_tl: 0,
            n2_sl: 0,
            n2_tl: 0,
            n3_sl: 0,
            n3_tl: 0,
            sum_tri_deg_sq: 0,
        };

        for t in 0..t_slices {
            for _ in 0..v_sp {
                tri.alloc_vertex(t as u16);
            }
        }

        // Track open 3-faces globally to wire all initial neighbor pointers cleanly.
        let mut open_faces: FastMap<[u32; 4], (u32, usize)> =
            FastMap::with_capacity_and_hasher(n4 * 3, FastDetBuildHasher);

        for t in 0..t_slices {
            let t_next = (t + 1) % t_slices;
            let base_off = (t * v_sp) as u32;
            let next_off = (t_next * v_sp) as u32;
            let tb = t as u16;

            for tet in &seed.tetrahedra {
                let mut s = *tet;
                s.sort_unstable();
                let [a, b, c, d] = s;
                let (a0, b0, c0, d0) = (base_off + a, base_off + b, base_off + c, base_off + d);
                let (a1, b1, c1, d1) = (next_off + a, next_off + b, next_off + c, next_off + d);

                let specs = [
                    tri.make_spec([a0, b0, c0, d0, d1], tb),
                    tri.make_spec([a0, b0, c0, c1, d1], tb),
                    tri.make_spec([a0, b0, b1, c1, d1], tb),
                    tri.make_spec([a0, a1, b1, c1, d1], tb),
                ];

                for spec in specs {
                    let s_id = tri.insert_simplex_unlinked(spec);
                    for slot in 0..5 {
                        let f = face_without(&tri.simplices[s_id as usize].verts, slot);
                        if let Some((other_id, other_slot)) = open_faces.remove(&f) {
                            tri.simplices[s_id as usize].nbrs[slot] = other_id;
                            tri.simplices[other_id as usize].nbrs[other_slot] = s_id;
                        } else {
                            open_faces.insert(f, (s_id, slot));
                        }
                    }
                }
            }
        }

        assert!(
            open_faces.is_empty(),
            "seed gluing must close every 3-face (unclosed={})",
            open_faces.len()
        );
        tri
    }

    #[inline]
    pub fn n0(&self) -> usize {
        self.active_verts.len()
    }

    #[inline]
    pub fn n41(&self) -> usize {
        self.pool_41.len() + self.pool_14.len()
    }

    #[inline]
    pub fn n32(&self) -> usize {
        self.pool_32.len() + self.pool_23.len()
    }

    #[inline]
    pub fn n4(&self) -> usize {
        self.n41() + self.n32()
    }

    #[inline]
    pub fn n2(&self) -> usize {
        self.n2_sl + self.n2_tl
    }

    /// Exact curvature-squared hinge sum `sum_{tri t} (c_t - FLAT_HINGE_COORD)^2`.
    #[inline]
    pub fn curvature_sq_sum(&self) -> f64 {
        let n4 = self.n4() as f64;
        let n2 = self.n2() as f64;
        (self.sum_tri_deg_sq as f64)
            - 2.0 * FLAT_HINGE_COORD * (10.0 * n4)
            + FLAT_HINGE_COORD * FLAT_HINGE_COORD * n2
    }

    /// Selects the `idx`-th active 4-simplex across all 4 kind pools deterministically in O(1).
    #[inline]
    pub fn simplex_by_global_index(&self, mut idx: usize) -> u32 {
        if idx < self.pool_41.len() {
            return self.pool_41[idx];
        }
        idx -= self.pool_41.len();
        if idx < self.pool_14.len() {
            return self.pool_14[idx];
        }
        idx -= self.pool_14.len();
        if idx < self.pool_32.len() {
            return self.pool_32[idx];
        }
        idx -= self.pool_32.len();
        self.pool_23[idx]
    }

    /// Builds a canonically ordered `NewSimplexSpec` from 5 vertex IDs in slab `[t_base, t_next]`.
    #[inline]
    pub fn make_spec(&self, raw: [u32; 5], t_base: u16) -> NewSimplexSpec {
        let mut on_base = [0u32; 5];
        let mut on_next = [0u32; 5];
        let mut nb = 0usize;
        let mut nn = 0usize;
        let t_next = ((t_base as usize + 1) % self.t_slices) as u16;
        for &v in &raw {
            let sl = self.vert_slice[v as usize];
            if sl == t_base {
                on_base[nb] = v;
                nb += 1;
            } else {
                debug_assert_eq!(sl, t_next, "simplex vertex must lie on t_base or t_next");
                on_next[nn] = v;
                nn += 1;
            }
        }
        on_base[..nb].sort_unstable();
        on_next[..nn].sort_unstable();
        let kind = match (nb, nn) {
            (4, 1) => SimplexKind::S41,
            (1, 4) => SimplexKind::S14,
            (3, 2) => SimplexKind::S32,
            (2, 3) => SimplexKind::S23,
            _ => panic!("invalid causal simplex partition ({}, {})", nb, nn),
        };
        let mut verts = [0u32; 5];
        verts[..nb].copy_from_slice(&on_base[..nb]);
        verts[nb..].copy_from_slice(&on_next[..nn]);
        NewSimplexSpec {
            kind,
            t_base,
            verts,
        }
    }

    /// Allocates a new active vertex on `slice`.
    pub fn alloc_vertex(&mut self, slice: u16) -> u32 {
        if let Some(v) = self.free_verts.pop() {
            let idx = v as usize;
            self.vert_alive[idx] = true;
            self.vert_slice[idx] = slice;
            self.vert_s4_deg[idx] = 0;
            self.vert_head[idx] = NONE_ID;
            let pos = self.active_verts.len() as u32;
            self.active_verts.push(v);
            self.vert_active_pos[idx] = pos;
            v
        } else {
            let v = self.vert_alive.len() as u32;
            let pos = self.active_verts.len() as u32;
            self.vert_alive.push(true);
            self.vert_slice.push(slice);
            self.vert_s4_deg.push(0);
            self.vert_head.push(NONE_ID);
            self.vert_active_pos.push(pos);
            self.active_verts.push(v);
            v
        }
    }

    /// Frees an active vertex (must already have zero incident 4-simplices).
    pub fn free_vertex(&mut self, v: u32) {
        let idx = v as usize;
        debug_assert!(self.vert_alive[idx]);
        debug_assert_eq!(self.vert_s4_deg[idx], 0);
        debug_assert_eq!(self.vert_head[idx], NONE_ID);
        self.vert_alive[idx] = false;
        let pos = self.vert_active_pos[idx] as usize;
        let last = self.active_verts.pop().expect("active_verts non-empty");
        if pos < self.active_verts.len() {
            self.active_verts[pos] = last;
            self.vert_active_pos[last as usize] = pos as u32;
        }
        self.vert_active_pos[idx] = NONE_ID;
        self.free_verts.push(v);
    }

    fn pool_push(&mut self, kind: SimplexKind, s_id: u32) -> u32 {
        let pool = match kind {
            SimplexKind::S41 => &mut self.pool_41,
            SimplexKind::S14 => &mut self.pool_14,
            SimplexKind::S32 => &mut self.pool_32,
            SimplexKind::S23 => &mut self.pool_23,
        };
        let pos = pool.len() as u32;
        pool.push(s_id);
        pos
    }

    fn pool_remove(&mut self, kind: SimplexKind, pos: u32) {
        let pool = match kind {
            SimplexKind::S41 => &mut self.pool_41,
            SimplexKind::S14 => &mut self.pool_14,
            SimplexKind::S32 => &mut self.pool_32,
            SimplexKind::S23 => &mut self.pool_23,
        };
        let p = pos as usize;
        let last = pool.pop().expect("simplex pool non-empty");
        if p < pool.len() {
            pool[p] = last;
            self.simplices[last as usize].pool_pos = pos;
        }
    }

    #[inline]
    fn is_edge_spacelike(&self, e: [u32; 2]) -> bool {
        self.vert_slice[e[0] as usize] == self.vert_slice[e[1] as usize]
    }

    #[inline]
    fn is_tri_spacelike(&self, t: [u32; 3]) -> bool {
        let s0 = self.vert_slice[t[0] as usize];
        s0 == self.vert_slice[t[1] as usize] && s0 == self.vert_slice[t[2] as usize]
    }

    #[inline]
    fn is_face3_spacelike(&self, f: [u32; 4]) -> bool {
        let s0 = self.vert_slice[f[0] as usize];
        s0 == self.vert_slice[f[1] as usize]
            && s0 == self.vert_slice[f[2] as usize]
            && s0 == self.vert_slice[f[3] as usize]
    }

    fn insert_simplex_unlinked(&mut self, spec: NewSimplexSpec) -> u32 {
        let s_id = if let Some(id) = self.free_simplices.pop() {
            id
        } else {
            let id = self.simplices.len() as u32;
            self.simplices.push(Simplex4::default());
            id
        };

        let pool_pos = self.pool_push(spec.kind, s_id);
        let s = &mut self.simplices[s_id as usize];
        s.alive = true;
        s.kind = spec.kind;
        s.t_base = spec.t_base;
        s.verts = spec.verts;
        s.nbrs = [NONE_ID; 5];
        s.pool_pos = pool_pos;
        s.v_prev = [NONE_ID; 5];
        s.v_next = [NONE_ID; 5];

        if spec.kind == SimplexKind::S41 {
            self.slice_n3[spec.t_base as usize] += 1;
        }

        // Link into per-vertex intrusive lists.
        for slot in 0..5 {
            let v = spec.verts[slot] as usize;
            self.vert_s4_deg[v] += 1;
            let node = pack_vnode(s_id, slot);
            let old_head = self.vert_head[v];
            self.simplices[s_id as usize].v_next[slot] = old_head;
            self.simplices[s_id as usize].v_prev[slot] = NONE_ID;
            if old_head != NONE_ID {
                let (os, oslot) = unpack_vnode(old_head);
                self.simplices[os as usize].v_prev[oslot] = node;
            }
            self.vert_head[v] = node;
        }

        // Update edge degrees.
        for &(i, j) in &EDGE_PAIRS {
            let e = sorted2(spec.verts[i], spec.verts[j]);
            let is_sl = self.is_edge_spacelike(e);
            let entry = self.edge_deg.entry(e).or_insert(0);
            if *entry == 0 {
                if is_sl {
                    self.n1_sl += 1;
                } else {
                    self.n1_tl += 1;
                }
            }
            *entry += 1;
        }

        // Update triangle degrees & exact sum_tri_deg_sq.
        for &(i, j, k) in &TRI_TRIPLES {
            let tri = sorted3([spec.verts[i], spec.verts[j], spec.verts[k]]);
            let is_sl = self.is_tri_spacelike(tri);
            let entry = self.tri_deg.entry(tri).or_insert(0);
            let old = *entry as u64;
            if old == 0 {
                if is_sl {
                    self.n2_sl += 1;
                } else {
                    self.n2_tl += 1;
                }
            }
            let new_c = old + 1;
            self.sum_tri_deg_sq = self.sum_tri_deg_sq + new_c * new_c - old * old;
            *entry = new_c as u32;
        }

        // Update 3-face degrees.
        for skip in 0..5 {
            let f = face_without(&spec.verts, skip);
            let is_sl = self.is_face3_spacelike(f);
            let entry = self.face3_deg.entry(f).or_insert(0);
            if *entry == 0 {
                if is_sl {
                    self.n3_sl += 1;
                } else {
                    self.n3_tl += 1;
                }
            }
            *entry += 1;
        }

        s_id
    }

    fn remove_simplex_unlinked(&mut self, s_id: u32) {
        let s = self.simplices[s_id as usize].clone();
        debug_assert!(s.alive);

        self.pool_remove(s.kind, s.pool_pos);
        if s.kind == SimplexKind::S41 {
            self.slice_n3[s.t_base as usize] -= 1;
        }

        // Unlink from per-vertex intrusive lists.
        for slot in 0..5 {
            let v = s.verts[slot] as usize;
            self.vert_s4_deg[v] -= 1;
            let prev = self.simplices[s_id as usize].v_prev[slot];
            let next = self.simplices[s_id as usize].v_next[slot];
            if prev != NONE_ID {
                let (ps, pslot) = unpack_vnode(prev);
                self.simplices[ps as usize].v_next[pslot] = next;
            } else {
                self.vert_head[v] = next;
            }
            if next != NONE_ID {
                let (ns, nslot) = unpack_vnode(next);
                self.simplices[ns as usize].v_prev[nslot] = prev;
            }
        }

        // Update edge degrees.
        for &(i, j) in &EDGE_PAIRS {
            let e = sorted2(s.verts[i], s.verts[j]);
            let deg = self.edge_deg.get_mut(&e).expect("edge must exist");
            *deg -= 1;
            if *deg == 0 {
                self.edge_deg.remove(&e);
                if self.is_edge_spacelike(e) {
                    self.n1_sl -= 1;
                } else {
                    self.n1_tl -= 1;
                }
            }
        }

        // Update triangle degrees & exact sum_tri_deg_sq.
        for &(i, j, k) in &TRI_TRIPLES {
            let tri = sorted3([s.verts[i], s.verts[j], s.verts[k]]);
            let deg = self.tri_deg.get_mut(&tri).expect("triangle must exist");
            let old = *deg as u64;
            let new_c = old - 1;
            self.sum_tri_deg_sq = self.sum_tri_deg_sq + new_c * new_c - old * old;
            if new_c == 0 {
                self.tri_deg.remove(&tri);
                if self.is_tri_spacelike(tri) {
                    self.n2_sl -= 1;
                } else {
                    self.n2_tl -= 1;
                }
            } else {
                *deg = new_c as u32;
            }
        }

        // Update 3-face degrees.
        for skip in 0..5 {
            let f = face_without(&s.verts, skip);
            let deg = self.face3_deg.get_mut(&f).expect("3-face must exist");
            *deg -= 1;
            if *deg == 0 {
                self.face3_deg.remove(&f);
                if self.is_face3_spacelike(f) {
                    self.n3_sl -= 1;
                } else {
                    self.n3_tl -= 1;
                }
            }
        }

        self.simplices[s_id as usize].alive = false;
        self.simplices[s_id as usize].nbrs = [NONE_ID; 5];
        self.simplices[s_id as usize].pool_pos = NONE_ID;
        self.free_simplices.push(s_id);
    }

    /// Computes exact `delta(curvature_sq_sum)` for replacing `old_ids` with `new_specs`,
    /// without mutating the triangulation.
    pub fn delta_curvature_sq(&self, old_ids: &[u32], new_specs: &[NewSimplexSpec]) -> f64 {
        let mut deltas: Vec<([u32; 3], i32)> =
            Vec::with_capacity((old_ids.len() + new_specs.len()) * 10);
        for &s_id in old_ids {
            let v = &self.simplices[s_id as usize].verts;
            for &(i, j, k) in &TRI_TRIPLES {
                deltas.push((sorted3([v[i], v[j], v[k]]), -1));
            }
        }
        for spec in new_specs {
            let v = &spec.verts;
            for &(i, j, k) in &TRI_TRIPLES {
                deltas.push((sorted3([v[i], v[j], v[k]]), 1));
            }
        }
        deltas.sort_unstable_by_key(|x| x.0);

        let mut delta_c2: i64 = 0;
        let mut delta_n2: i64 = 0;
        let mut idx = 0;
        while idx < deltas.len() {
            let tri = deltas[idx].0;
            let mut d = 0i32;
            while idx < deltas.len() && deltas[idx].0 == tri {
                d += deltas[idx].1;
                idx += 1;
            }
            if d != 0 {
                let old_c = self.tri_deg.get(&tri).copied().unwrap_or(0) as i64;
                let new_c = old_c + d as i64;
                delta_c2 += new_c * new_c - old_c * old_c;
                let old_p = if old_c > 0 { 1 } else { 0 };
                let new_p = if new_c > 0 { 1 } else { 0 };
                delta_n2 += new_p - old_p;
            }
        }
        let delta_n4 = new_specs.len() as i64 - old_ids.len() as i64;
        (delta_c2 as f64)
            - 2.0 * FLAT_HINGE_COORD * (10.0 * delta_n4 as f64)
            + FLAT_HINGE_COORD * FLAT_HINGE_COORD * (delta_n2 as f64)
    }

    /// Unified local replacement: removes `old_ids`, inserts `new_specs`, and wires ALL internal
    /// and external neighbor pointers automatically.
    pub fn apply_local_replacement(
        &mut self,
        old_ids: &[u32],
        new_specs: &[NewSimplexSpec],
    ) -> Vec<u32> {
        let mut ext_faces: Vec<([u32; 4], u32, usize)> = Vec::with_capacity(old_ids.len() * 5);

        for &s_id in old_ids {
            let s = &self.simplices[s_id as usize];
            for slot in 0..5 {
                let nbr = s.nbrs[slot];
                if !old_ids.contains(&nbr) {
                    let f = face_without(&s.verts, slot);
                    let nbr_s = &self.simplices[nbr as usize];
                    let ext_slot = nbr_s
                        .nbrs
                        .iter()
                        .position(|&x| x == s_id)
                        .expect("neighbor link must be symmetric");
                    ext_faces.push((f, nbr, ext_slot));
                }
            }
        }

        for &s_id in old_ids {
            self.remove_simplex_unlinked(s_id);
        }

        let mut new_ids = Vec::with_capacity(new_specs.len());
        let mut open_internal: Vec<([u32; 4], u32, usize)> = Vec::with_capacity(new_specs.len() * 3);
        let mut ext_matched = vec![false; ext_faces.len()];

        for &spec in new_specs {
            let s_id = self.insert_simplex_unlinked(spec);
            new_ids.push(s_id);
            for slot in 0..5 {
                let f = face_without(&self.simplices[s_id as usize].verts, slot);
                if let Some(pos) = ext_faces
                    .iter()
                    .enumerate()
                    .position(|(i, &(ef, _, _))| !ext_matched[i] && ef == f)
                {
                    let (_, ext_nbr, ext_slot) = ext_faces[pos];
                    ext_matched[pos] = true;
                    self.simplices[s_id as usize].nbrs[slot] = ext_nbr;
                    self.simplices[ext_nbr as usize].nbrs[ext_slot] = s_id;
                } else if let Some(pos) = open_internal.iter().position(|&(of, _, _)| of == f) {
                    let (_, other_id, other_slot) = open_internal.swap_remove(pos);
                    self.simplices[s_id as usize].nbrs[slot] = other_id;
                    self.simplices[other_id as usize].nbrs[other_slot] = s_id;
                } else {
                    open_internal.push((f, s_id, slot));
                }
            }
        }

        debug_assert!(
            open_internal.is_empty(),
            "local replacement left {} open internal 3-faces",
            open_internal.len()
        );
        debug_assert!(
            ext_matched.iter().all(|&m| m),
            "local replacement did not match every external boundary 3-face"
        );
        new_ids
    }

    /// Collects all alive 4-simplices incident to vertex `v` in O(deg(v)).
    pub fn incident_simplices_of_vertex(&self, v: u32, out: &mut Vec<u32>) {
        out.clear();
        let mut cur = self.vert_head[v as usize];
        while cur != NONE_ID {
            let (s_id, slot) = unpack_vnode(cur);
            out.push(s_id);
            cur = self.simplices[s_id as usize].v_next[slot];
        }
    }

    /// Produces a canonical snapshot for exact micro-reversibility checks.
    pub fn canonical_snapshot(&self) -> CanonicalSnapshot {
        let mut simplex_sets = BTreeSet::new();
        let mut dual_edges = BTreeSet::new();

        for (s_id, s) in self.simplices.iter().enumerate() {
            if !s.alive {
                continue;
            }
            let mut vs = s.verts;
            vs.sort_unstable();
            simplex_sets.insert((s.t_base, vs));
            for &nbr in &s.nbrs {
                if (s_id as u32) < nbr {
                    let mut nvs = self.simplices[nbr as usize].verts;
                    nvs.sort_unstable();
                    let pair = if vs < nvs { (vs, nvs) } else { (nvs, vs) };
                    dual_edges.insert(pair);
                }
            }
        }

        CanonicalSnapshot {
            n0: self.n0(),
            n1_sl: self.n1_sl,
            n1_tl: self.n1_tl,
            n2_sl: self.n2_sl,
            n2_tl: self.n2_tl,
            n3_sl: self.n3_sl,
            n3_tl: self.n3_tl,
            n41: self.n41(),
            n32: self.n32(),
            sum_tri_deg_sq: self.sum_tri_deg_sq,
            simplex_sets,
            dual_edges,
        }
    }

    /// Full fail-closed topological, manifold, and Dehn-Sommerville audit recomputed from scratch.
    pub fn audit_manifold(&self) -> ManifoldAudit {
        let mut seen_simplices: BTreeSet<[u32; 5]> = BTreeSet::new();
        let mut zero_duplicate_simplices = true;
        let mut neighbor_links_symmetric = true;

        let mut recomp_edges: BTreeMap<[u32; 2], u32> = BTreeMap::new();
        let mut recomp_tris: BTreeMap<[u32; 3], u32> = BTreeMap::new();
        let mut recomp_faces3: BTreeMap<[u32; 4], u32> = BTreeMap::new();
        let mut recomp_vdeg: BTreeMap<u32, u32> = BTreeMap::new();
        let mut recomp_slice_tets: Vec<Vec<[u32; 4]>> = vec![Vec::new(); self.t_slices];
        let mut count_41 = 0usize;
        let mut count_14 = 0usize;
        let mut count_32 = 0usize;
        let mut count_23 = 0usize;

        for (s_id, s) in self.simplices.iter().enumerate() {
            if !s.alive {
                continue;
            }
            let mut sorted_v = s.verts;
            sorted_v.sort_unstable();
            // Check 5 distinct vertices.
            for k in 0..4 {
                if sorted_v[k] == sorted_v[k + 1] {
                    zero_duplicate_simplices = false;
                }
            }
            if !seen_simplices.insert(sorted_v) {
                zero_duplicate_simplices = false;
            }
            match s.kind {
                SimplexKind::S41 => {
                    count_41 += 1;
                    let mut tet = [s.verts[0], s.verts[1], s.verts[2], s.verts[3]];
                    tet.sort_unstable();
                    recomp_slice_tets[s.t_base as usize].push(tet);
                }
                SimplexKind::S14 => count_14 += 1,
                SimplexKind::S32 => count_32 += 1,
                SimplexKind::S23 => count_23 += 1,
            }

            for &v in &s.verts {
                *recomp_vdeg.entry(v).or_insert(0) += 1;
            }
            for &(i, j) in &EDGE_PAIRS {
                *recomp_edges.entry(sorted2(s.verts[i], s.verts[j])).or_insert(0) += 1;
            }
            for &(i, j, k) in &TRI_TRIPLES {
                *recomp_tris
                    .entry(sorted3([s.verts[i], s.verts[j], s.verts[k]]))
                    .or_insert(0) += 1;
            }
            for skip in 0..5 {
                let f = face_without(&s.verts, skip);
                *recomp_faces3.entry(f).or_insert(0) += 1;
                let nbr = s.nbrs[skip];
                if nbr == NONE_ID || !self.simplices[nbr as usize].alive {
                    neighbor_links_symmetric = false;
                } else {
                    let ns = &self.simplices[nbr as usize];
                    let back = ns.nbrs.iter().position(|&x| x == s_id as u32);
                    if let Some(bs) = back {
                        let bf = face_without(&ns.verts, bs);
                        if bf != f {
                            neighbor_links_symmetric = false;
                        }
                    } else {
                        neighbor_links_symmetric = false;
                    }
                }
            }
        }

        let n0 = recomp_vdeg.len();
        let mut n1_sl = 0usize;
        let mut n1_tl = 0usize;
        for &e in recomp_edges.keys() {
            if self.is_edge_spacelike(e) {
                n1_sl += 1;
            } else {
                n1_tl += 1;
            }
        }
        let mut n2_sl = 0usize;
        let mut n2_tl = 0usize;
        let mut sum_tri_deg_sq = 0u64;
        for (&tri, &deg) in &recomp_tris {
            if self.is_tri_spacelike(tri) {
                n2_sl += 1;
            } else {
                n2_tl += 1;
            }
            sum_tri_deg_sq += (deg as u64) * (deg as u64);
        }
        let mut n3_sl = 0usize;
        let mut n3_tl = 0usize;
        let mut all_3faces_degree_two = true;
        for (&f, &deg) in &recomp_faces3 {
            if deg != 2 {
                all_3faces_degree_two = false;
            }
            if self.is_face3_spacelike(f) {
                n3_sl += 1;
            } else {
                n3_tl += 1;
            }
        }

        let n41 = count_41 + count_14;
        let n32 = count_32 + count_23;
        let n4 = n41 + n32;

        // Check zero incremental drift against all maintained fields.
        let mut incremental_drift_zero = n0 == self.n0()
            && count_41 == self.pool_41.len()
            && count_14 == self.pool_14.len()
            && count_32 == self.pool_32.len()
            && count_23 == self.pool_23.len()
            && n1_sl == self.n1_sl
            && n1_tl == self.n1_tl
            && n2_sl == self.n2_sl
            && n2_tl == self.n2_tl
            && n3_sl == self.n3_sl
            && n3_tl == self.n3_tl
            && sum_tri_deg_sq == self.sum_tri_deg_sq
            && recomp_edges.len() == self.edge_deg.len()
            && recomp_tris.len() == self.tri_deg.len()
            && recomp_faces3.len() == self.face3_deg.len();

        if incremental_drift_zero {
            for (&v, &deg) in &recomp_vdeg {
                if !self.vert_alive[v as usize] || self.vert_s4_deg[v as usize] != deg {
                    incremental_drift_zero = false;
                    break;
                }
            }
        }

        // Check all 5 exact 4D causal Dehn-Sommerville identities.
        let ds1 = 2 * n3_sl == n41;
        let ds2 = n2_sl == n41;
        let ds3 = n2_tl == 2 * n0 + n41 + 2 * n32;
        let ds4 = 2 * n1_sl == 2 * n0 + n41;
        let ds5 = 2 * n1_tl == 4 * n0 + n32;
        let dehn_sommerville_all_five_exact = ds1 && ds2 && ds3 && ds4 && ds5;

        let euler_4d = (n0 as i64) - ((n1_sl + n1_tl) as i64) + ((n2_sl + n2_tl) as i64)
            - ((n3_sl + n3_tl) as i64)
            + (n4 as i64);

        // Verify every spatial slice is a closed connected 3-manifold with chi(S^3) == 0.
        let mut all_spatial_slices_closed_s3_chi_zero = true;
        let mut min_slice_n3 = usize::MAX;
        let mut max_slice_n3 = 0usize;

        for (t, tets) in recomp_slice_tets.iter().enumerate() {
            if tets.len() != self.slice_n3[t] {
                incremental_drift_zero = false;
            }
            min_slice_n3 = min_slice_n3.min(tets.len());
            max_slice_n3 = max_slice_n3.max(tets.len());
            if tets.len() < self.min_slice_tets {
                all_spatial_slices_closed_s3_chi_zero = false;
            }
            let mut sv: BTreeSet<u32> = BTreeSet::new();
            let mut se: BTreeSet<[u32; 2]> = BTreeSet::new();
            let mut sf: BTreeMap<[u32; 3], u32> = BTreeMap::new();
            let mut adj: BTreeMap<[u32; 3], Vec<usize>> = BTreeMap::new();

            for (ti, tet) in tets.iter().enumerate() {
                for &v in tet {
                    sv.insert(v);
                }
                for &(i, j) in &SPATIAL_EDGE_PAIRS {
                    se.insert(sorted2(tet[i], tet[j]));
                }
                for skip in 0..4 {
                    let mut tri = [0u32; 3];
                    let mut idx = 0;
                    for k in 0..4 {
                        if k != skip {
                            tri[idx] = tet[k];
                            idx += 1;
                        }
                    }
                    tri = sorted3(tri);
                    *sf.entry(tri).or_insert(0) += 1;
                    adj.entry(tri).or_default().push(ti);
                }
            }
            if sf.values().any(|&c| c != 2) {
                all_spatial_slices_closed_s3_chi_zero = false;
            }
            let chi_3 = (sv.len() as i64) - (se.len() as i64) + (sf.len() as i64)
                - (tets.len() as i64);
            if chi_3 != 0 {
                all_spatial_slices_closed_s3_chi_zero = false;
            }
            // Check spatial slice connectedness via BFS across spatial triangles.
            let mut vis = vec![false; tets.len()];
            let mut q = VecDeque::new();
            if !tets.is_empty() {
                vis[0] = true;
                q.push_back(0usize);
            }
            let mut visited = 0usize;
            while let Some(u) = q.pop_front() {
                visited += 1;
                let tet = &tets[u];
                for skip in 0..4 {
                    let mut tri = [0u32; 3];
                    let mut idx = 0;
                    for k in 0..4 {
                        if k != skip {
                            tri[idx] = tet[k];
                            idx += 1;
                        }
                    }
                    tri = sorted3(tri);
                    if let Some(pair) = adj.get(&tri) {
                        for &w in pair {
                            if !vis[w] {
                                vis[w] = true;
                                q.push_back(w);
                            }
                        }
                    }
                }
            }
            if visited != tets.len() {
                all_spatial_slices_closed_s3_chi_zero = false;
            }
        }

        let passed = zero_duplicate_simplices
            && neighbor_links_symmetric
            && all_3faces_degree_two
            && incremental_drift_zero
            && dehn_sommerville_all_five_exact
            && euler_4d == 0
            && all_spatial_slices_closed_s3_chi_zero;

        ManifoldAudit {
            passed,
            n0,
            n1_sl,
            n1_tl,
            n2_sl,
            n2_tl,
            n3_sl,
            n3_tl,
            n41,
            n32,
            n4,
            euler_4d,
            dehn_sommerville_all_five_exact,
            incremental_drift_zero,
            all_3faces_degree_two,
            neighbor_links_symmetric,
            zero_duplicate_simplices,
            all_spatial_slices_closed_s3_chi_zero,
            min_slice_n3,
            max_slice_n3,
            sum_tri_deg_sq,
        }
    }
}
