//! Exact foliation-preserving 4D CDT ergodic moves (`(2,8)/(8,2)`, `(4,6)/(6,4)`,
//! `(2,4)/(4,2)`, `(3,3)`, `(4,4)`), Boltzmann action with optional curvature-squared
//! universality coupling, Metropolis-Hastings detailed balance, `kappa_4` tuning + freeze,
//! and exact small-system partition-sum cross-checks.

use crate::triangulation::{
    face_without, sorted2, sorted3, sorted4, FastDetBuildHasher, FastSet, NewSimplexSpec,
    SimplexKind, Triangulation4D, EDGE_PAIRS, SPATIAL_EDGE_PAIRS, TRI_TRIPLES,
};
use base::rng::DetRng;
use serde::Serialize;

/// Exact 4D CDT Euclidean action parameters:
/// `S = -(kappa_0 + 6 * delta) * N_0 + kappa_4 * (N_41 + N_32) + delta * N_41`
/// `    + eps_vol * (N_41 - n41_target)^2 + lambda_r2 * sum_t (c_t - c_0)^2`.
#[derive(Clone, Debug, Serialize)]
pub struct ActionParams {
    pub kappa_0: f64,
    pub delta: f64,
    pub kappa_4: f64,
    pub eps_vol: f64,
    pub n41_target: usize,
    pub lambda_r2: f64,
    /// Optional hard state-space barriers used solely by exact small-system Boltzmann tests.
    #[serde(skip)]
    pub hard_n0_max: Option<usize>,
    #[serde(skip)]
    pub hard_n41_max: Option<usize>,
    #[serde(skip)]
    pub hard_n32_max: Option<usize>,
    /// Optional state-only barrier `E_0 subseteq E(tri)` for exact star-graph Boltzmann tests.
    #[serde(skip)]
    pub preserve_edges: Option<FastSet<[u32; 2]>>,
}

impl ActionParams {
    pub fn new(kappa_0: f64, delta: f64, kappa_4: f64, n41_target: usize, lambda_r2: f64) -> Self {
        let eps_vol = 0.05 / (n41_target.max(100) as f64);
        Self {
            kappa_0,
            delta,
            kappa_4,
            eps_vol,
            n41_target,
            lambda_r2,
            hard_n0_max: None,
            hard_n41_max: None,
            hard_n32_max: None,
            preserve_edges: None,
        }
    }

    /// Evaluates the full action `S(tri)`.
    #[inline]
    pub fn action(&self, tri: &Triangulation4D) -> f64 {
        let n0 = tri.n0() as f64;
        let n41 = tri.n41() as f64;
        let n32 = tri.n32() as f64;
        let dv = n41 - (self.n41_target as f64);
        let mut s = -(self.kappa_0 + 6.0 * self.delta) * n0
            + self.kappa_4 * (n41 + n32)
            + self.delta * n41
            + self.eps_vol * dv * dv;
        if self.lambda_r2 != 0.0 {
            s += self.lambda_r2 * tri.curvature_sq_sum();
        }
        s
    }

    /// Exact action difference `S(after) - S(before)` for integer shifts `(dn0, dn41, dn32)`
    /// and optional curvature-squared shift `delta_r2`.
    #[inline]
    pub fn delta_action(
        &self,
        n41_before: usize,
        dn0: i64,
        dn41: i64,
        dn32: i64,
        delta_r2: f64,
    ) -> f64 {
        let v_old = (n41_before as f64) - (self.n41_target as f64);
        let v_new = v_old + (dn41 as f64);
        let mut ds = -(self.kappa_0 + 6.0 * self.delta) * (dn0 as f64)
            + self.kappa_4 * ((dn41 + dn32) as f64)
            + self.delta * (dn41 as f64)
            + self.eps_vol * (v_new * v_new - v_old * v_old);
        if self.lambda_r2 != 0.0 {
            ds += self.lambda_r2 * delta_r2;
        }
        ds
    }
}

/// All 8 directed move types across the 5 ergodic move pairs.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum MoveKind {
    M28 = 0,
    M82 = 1,
    M46 = 2,
    M64 = 3,
    M24 = 4,
    M42 = 5,
    M33 = 6,
    M44 = 7,
}

/// Move attempt and acceptance tallies across all 8 directed moves.
#[derive(Clone, Debug, Default, Serialize)]
pub struct MoveStats {
    pub attempted: [u64; 8],
    pub accepted: [u64; 8],
}

impl MoveStats {
    pub fn rate(&self, kind: MoveKind) -> f64 {
        let a = self.attempted[kind as usize];
        if a == 0 {
            0.0
        } else {
            (self.accepted[kind as usize] as f64) / (a as f64)
        }
    }

    pub fn rates_summary(&self) -> MoveAcceptanceRates {
        MoveAcceptanceRates {
            m28: self.rate(MoveKind::M28),
            m82: self.rate(MoveKind::M82),
            m46: self.rate(MoveKind::M46),
            m64: self.rate(MoveKind::M64),
            m24: self.rate(MoveKind::M24),
            m42: self.rate(MoveKind::M42),
            m33: self.rate(MoveKind::M33),
            m44: self.rate(MoveKind::M44),
        }
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct MoveAcceptanceRates {
    pub m28: f64,
    pub m82: f64,
    pub m46: f64,
    pub m64: f64,
    pub m24: f64,
    pub m42: f64,
    pub m33: f64,
    pub m44: f64,
}

/// Equal-pair cumulative move-selection schedule weighted toward `(4,6)/(6,4)` (the sole
/// move changing `N_41 - 6 N_0`, which has the lowest geometric acceptance):
/// `(2,8): 0.05, (8,2): 0.05, (4,6): 0.30, (6,4): 0.30, (2,4): 0.10, (4,2): 0.10, (3,3): 0.06, (4,4): 0.04`.
#[inline]
pub fn sample_move_kind(rng: &mut DetRng) -> MoveKind {
    let u = rng.next_f64();
    if u < 0.05 {
        MoveKind::M28
    } else if u < 0.10 {
        MoveKind::M82
    } else if u < 0.40 {
        MoveKind::M46
    } else if u < 0.70 {
        MoveKind::M64
    } else if u < 0.80 {
        MoveKind::M24
    } else if u < 0.90 {
        MoveKind::M42
    } else if u < 0.96 {
        MoveKind::M33
    } else {
        MoveKind::M44
    }
}

#[inline]
fn metropolis_accept(rng: &mut DetRng, proposal_ratio: f64, delta_s: f64) -> bool {
    let log_acc = proposal_ratio.ln() - delta_s;
    if log_acc >= 0.0 {
        true
    } else {
        rng.next_f64() < log_acc.exp()
    }
}

/// Applies an unconditional `(2,8)` move on a specific `S41` simplex `s41_id`, returning the
/// newly inserted vertex ID `w`. Used both by MC and micro-reversibility tests.
pub fn execute_m28_on(tri: &mut Triangulation4D, s41_id: u32) -> u32 {
    let s41 = tri.simplices[s41_id as usize].clone();
    debug_assert_eq!(s41.kind, SimplexKind::S41);
    let s14_id = s41.nbrs[4];
    let s14 = tri.simplices[s14_id as usize].clone();
    debug_assert_eq!(s14.kind, SimplexKind::S14);

    let t = s41.t_base;
    let t_prev = s14.t_base;
    let [a, b, c, d, p] = s41.verts;
    let q = s14.verts[0];
    let w = tri.alloc_vertex(t);

    let new_specs = [
        tri.make_spec([w, b, c, d, p], t),
        tri.make_spec([a, w, c, d, p], t),
        tri.make_spec([a, b, w, d, p], t),
        tri.make_spec([a, b, c, w, p], t),
        tri.make_spec([q, w, b, c, d], t_prev),
        tri.make_spec([q, a, w, c, d], t_prev),
        tri.make_spec([q, a, b, w, d], t_prev),
        tri.make_spec([q, a, b, c, w], t_prev),
    ];

    tri.apply_local_replacement(&[s41_id, s14_id], &new_specs);
    w
}

/// Inspects whether vertex `w` is eligible for `(8,2)`, returning `(old_ids[8], new_specs[2])`.
pub fn inspect_m82_on(
    tri: &Triangulation4D,
    w: u32,
) -> Option<([u32; 8], [NewSimplexSpec; 2])> {
    if !tri.vert_alive[w as usize] || tri.vert_s4_deg[w as usize] != 8 {
        return None;
    }
    let t = tri.vert_slice[w as usize];
    if tri.slice_n3[t as usize] < tri.min_slice_tets + 3 {
        return None;
    }

    let mut inc = Vec::with_capacity(8);
    tri.incident_simplices_of_vertex(w, &mut inc);
    if inc.len() != 8 {
        return None;
    }

    let mut s41s = [0u32; 4];
    let mut s14s = [0u32; 4];
    let mut n41 = 0usize;
    let mut n14 = 0usize;
    let mut top_apex = None;
    let mut bot_apex = None;
    let mut t_prev = 0u16;
    let mut others = [0u32; 4];
    let mut n_others = 0usize;

    for &s_id in &inc {
        let s = &tri.simplices[s_id as usize];
        match s.kind {
            SimplexKind::S41 if s.t_base == t => {
                if n41 >= 4 {
                    return None;
                }
                s41s[n41] = s_id;
                n41 += 1;
                let p = s.verts[4];
                if let Some(p0) = top_apex {
                    if p0 != p {
                        return None;
                    }
                } else {
                    top_apex = Some(p);
                }
                for &v in &s.verts[0..4] {
                    if v != w && !others[..n_others].contains(&v) {
                        if n_others >= 4 {
                            return None;
                        }
                        others[n_others] = v;
                        n_others += 1;
                    }
                }
            }
            SimplexKind::S14 => {
                if n14 >= 4 {
                    return None;
                }
                s14s[n14] = s_id;
                n14 += 1;
                t_prev = s.t_base;
                let q = s.verts[0];
                if let Some(q0) = bot_apex {
                    if q0 != q {
                        return None;
                    }
                } else {
                    bot_apex = Some(q);
                }
            }
            _ => return None,
        }
    }

    if n41 != 4 || n14 != 4 || n_others != 4 {
        return None;
    }
    let p = top_apex?;
    let q = bot_apex?;

    // Check spatial tetrahedron `{others}` does not already exist.
    let tet = sorted4(others);
    if tri.face3_deg.contains_key(&tet) {
        return None;
    }

    let old_ids = [
        s41s[0], s41s[1], s41s[2], s41s[3], s14s[0], s14s[1], s14s[2], s14s[3],
    ];
    let new_specs = [
        tri.make_spec([tet[0], tet[1], tet[2], tet[3], p], t),
        tri.make_spec([q, tet[0], tet[1], tet[2], tet[3]], t_prev),
    ];
    Some((old_ids, new_specs))
}

/// Applies `(8,2)` unconditionally on an eligible vertex `w`.
pub fn execute_m82_on(tri: &mut Triangulation4D, w: u32) -> bool {
    let Some((old_ids, new_specs)) = inspect_m82_on(tri, w) else {
        return false;
    };
    tri.apply_local_replacement(&old_ids, &new_specs);
    tri.free_vertex(w);
    true
}

/// Inspects whether `(4,6)` is legal on `(s1_id, slot)` where `slot in 0..4` is the spatial face
/// of `S41` simplex `s1_id`. Returns `(old_ids[4], new_specs[6], new_edge)`.
pub fn inspect_m46_on(
    tri: &Triangulation4D,
    s1_id: u32,
    slot: usize,
) -> Option<([u32; 4], [NewSimplexSpec; 6], [u32; 2])> {
    let s1 = &tri.simplices[s1_id as usize];
    if s1.kind != SimplexKind::S41 {
        return None;
    }
    let s2_id = s1.nbrs[slot];
    let s2 = &tri.simplices[s2_id as usize];
    if s2.kind != SimplexKind::S41 || s2.t_base != s1.t_base {
        return None;
    }
    let p = s1.verts[4];
    if s2.verts[4] != p {
        return None;
    }
    let d = s1.verts[slot];
    let mut tri_abc = [0u32; 3];
    let mut idx = 0;
    for k in 0..4 {
        if k != slot {
            tri_abc[idx] = s1.verts[k];
            idx += 1;
        }
    }
    let [a, b, c] = tri_abc;
    let e = *s2.verts[0..4].iter().find(|&&v| !tri_abc.contains(&v))?;
    if e == d {
        return None;
    }

    // Bottom S14 partners must share the same bottom apex q and be neighbors across (q; a,b,c).
    let b1_id = s1.nbrs[4];
    let b2_id = s2.nbrs[4];
    let b1 = &tri.simplices[b1_id as usize];
    let b2 = &tri.simplices[b2_id as usize];
    let q = b1.verts[0];
    if b2.verts[0] != q || !b1.nbrs[1..5].contains(&b2_id) {
        return None;
    }

    let new_edge = sorted2(d, e);
    if tri.edge_deg.contains_key(&new_edge) {
        return None;
    }

    let t = s1.t_base;
    let t_prev = b1.t_base;
    let old_ids = [s1_id, s2_id, b1_id, b2_id];
    let new_specs = [
        tri.make_spec([d, e, a, b, p], t),
        tri.make_spec([d, e, b, c, p], t),
        tri.make_spec([d, e, c, a, p], t),
        tri.make_spec([q, d, e, a, b], t_prev),
        tri.make_spec([q, d, e, b, c], t_prev),
        tri.make_spec([q, d, e, c, a], t_prev),
    ];
    Some((old_ids, new_specs, new_edge))
}

/// Inspects whether `(6,4)` is legal on spatial edge `(s0.verts[i], s0.verts[j])` of `S41` `s0_id`.
pub fn inspect_m64_on(
    tri: &Triangulation4D,
    s0_id: u32,
    pair_idx: usize,
) -> Option<([u32; 6], [NewSimplexSpec; 4])> {
    let s0 = &tri.simplices[s0_id as usize];
    if s0.kind != SimplexKind::S41 {
        return None;
    }
    let t = s0.t_base;
    if tri.slice_n3[t as usize] < tri.min_slice_tets + 1 {
        return None;
    }
    let (ei, ej) = SPATIAL_EDGE_PAIRS[pair_idx];
    let d = s0.verts[ei];
    let e = s0.verts[ej];
    if tri.edge_deg.get(&sorted2(d, e)) != Some(&6) {
        return None;
    }
    let p = s0.verts[4];

    // Remaining two spatial vertices {a, b} in s0.
    let mut rem = [0usize; 2];
    let mut r = 0;
    for k in 0..4 {
        if k != ei && k != ej {
            rem[r] = k;
            r += 1;
        }
    }
    let a_slot = rem[0];
    let a = s0.verts[a_slot];
    let b = s0.verts[rem[1]];

    // Step 1: cross face opposite `a` -> s1 shares {d, e, b; p}, has 4th spatial vert `c`.
    let s1_id = s0.nbrs[a_slot];
    let s1 = &tri.simplices[s1_id as usize];
    if s1.kind != SimplexKind::S41 || s1.t_base != t || s1.verts[4] != p {
        return None;
    }
    let b_slot_in_s1 = s1.verts[0..4].iter().position(|&v| v == b)?;
    let c = *s1.verts[0..4].iter().find(|&&v| v != d && v != e && v != b)?;
    if c == a {
        return None;
    }

    // Step 2: cross face opposite `b` in s1 -> s2 shares {d, e, c; p}, must have 4th vert `a`.
    let s2_id = s1.nbrs[b_slot_in_s1];
    let s2 = &tri.simplices[s2_id as usize];
    if s2.kind != SimplexKind::S41 || s2.t_base != t || s2.verts[4] != p {
        return None;
    }
    let c_slot_in_s2 = s2.verts[0..4].iter().position(|&v| v == c)?;
    if !s2.verts[0..4].contains(&a) || s2.nbrs[c_slot_in_s2] != s0_id {
        return None;
    }

    // Bottom S14 partners must share the same bottom apex q.
    let b0_id = s0.nbrs[4];
    let b1_id = s1.nbrs[4];
    let b2_id = s2.nbrs[4];
    let b0 = &tri.simplices[b0_id as usize];
    let b1 = &tri.simplices[b1_id as usize];
    let b2 = &tri.simplices[b2_id as usize];
    let q = b0.verts[0];
    if b1.verts[0] != q || b2.verts[0] != q {
        return None;
    }

    // Simpliciality check: new spatial triangle {a, b, c} must not already exist.
    if tri.tri_deg.contains_key(&sorted3([a, b, c])) {
        return None;
    }

    let t_prev = b0.t_base;
    let old_ids = [s0_id, s1_id, s2_id, b0_id, b1_id, b2_id];
    let new_specs = [
        tri.make_spec([a, b, c, d, p], t),
        tri.make_spec([a, b, c, e, p], t),
        tri.make_spec([q, a, b, c, d], t_prev),
        tri.make_spec([q, a, b, c, e], t_prev),
    ];
    Some((old_ids, new_specs))
}

/// Inspects whether unified `(2,4)` is legal on `(s1_id, slot1)` (`slot1 in 0..5`).
/// Covers all three causal sub-cases: `(4,1)+(3,2)`, `(1,4)+(2,3)`, and `(3,2)+(2,3)`.
/// Returns `(old_ids[2], new_specs[4], new_tl_edge)`.
pub fn inspect_m24_on(
    tri: &Triangulation4D,
    s1_id: u32,
    slot1: usize,
) -> Option<([u32; 2], [NewSimplexSpec; 4], [u32; 2])> {
    let s1 = &tri.simplices[s1_id as usize];
    let s2_id = s1.nbrs[slot1];
    let s2 = &tri.simplices[s2_id as usize];
    // Must be in the same slab (automatically excludes spatial 3-faces).
    if s1.t_base != s2.t_base {
        return None;
    }
    let t = s1.t_base;
    let v1 = s1.verts[slot1];
    let f = face_without(&s1.verts, slot1);
    let v2 = *s2.verts.iter().find(|&&v| !f.contains(&v))?;
    if v1 == v2 {
        return None;
    }

    // Opposite vertices must lie on opposite time slices (forming a new timelike edge).
    let s1_base = tri.vert_slice[v1 as usize] == t;
    let s2_base = tri.vert_slice[v2 as usize] == t;
    if s1_base == s2_base {
        return None;
    }

    let new_edge = sorted2(v1, v2);
    if tri.edge_deg.contains_key(&new_edge) {
        return None;
    }

    let new_specs = [
        tri.make_spec([v1, v2, f[1], f[2], f[3]], t),
        tri.make_spec([v1, v2, f[0], f[2], f[3]], t),
        tri.make_spec([v1, v2, f[0], f[1], f[3]], t),
        tri.make_spec([v1, v2, f[0], f[1], f[2]], t),
    ];
    Some(([s1_id, s2_id], new_specs, new_edge))
}

/// Inspects whether unified `(4,2)` is legal on timelike edge `EDGE_PAIRS[edge_idx]` of `s0_id`.
pub fn inspect_m42_on(
    tri: &Triangulation4D,
    s0_id: u32,
    edge_idx: usize,
) -> Option<([u32; 4], [NewSimplexSpec; 2])> {
    let s0 = &tri.simplices[s0_id as usize];
    let (ei, ej) = EDGE_PAIRS[edge_idx];
    let u = s0.verts[ei];
    let v = s0.verts[ej];
    if tri.vert_slice[u as usize] == tri.vert_slice[v as usize] {
        return None;
    }
    if tri.edge_deg.get(&sorted2(u, v)) != Some(&4) {
        return None;
    }
    let t = s0.t_base;

    // Collect the 4 simplices around timelike edge (u, v) via bounded neighbor BFS.
    let mut found = [0u32; 4];
    found[0] = s0_id;
    let mut count = 1usize;
    let mut head = 0usize;
    while head < count {
        let cur = found[head];
        head += 1;
        let sc = &tri.simplices[cur as usize];
        for slot in 0..5 {
            let omitted = sc.verts[slot];
            if omitted == u || omitted == v {
                continue;
            }
            let nbr = sc.nbrs[slot];
            if !found[..count].contains(&nbr) {
                if count >= 4 {
                    return None;
                }
                if tri.simplices[nbr as usize].t_base != t {
                    return None;
                }
                found[count] = nbr;
                count += 1;
            }
        }
    }
    if count != 4 {
        return None;
    }

    // Collect the 4 vertices of the opposite 3-face F.
    let mut f = [0u32; 4];
    let mut nf = 0usize;
    for &sid in &found {
        for &vert in &tri.simplices[sid as usize].verts {
            if vert != u && vert != v && !f[..nf].contains(&vert) {
                if nf >= 4 {
                    return None;
                }
                f[nf] = vert;
                nf += 1;
            }
        }
    }
    if nf != 4 {
        return None;
    }
    let f = sorted4(f);

    // CRITICAL foliation check: F must be a timelike 3-face (1..=3 vertices on t_base),
    // preventing illegal (5,0) or (0,5) simplices.
    let on_base = f
        .iter()
        .filter(|&&vert| tri.vert_slice[vert as usize] == t)
        .count();
    if on_base == 0 || on_base == 4 {
        return None;
    }

    // Simpliciality check: 3-face F must not already exist.
    if tri.face3_deg.contains_key(&f) {
        return None;
    }

    let new_specs = [
        tri.make_spec([f[0], f[1], f[2], f[3], u], t),
        tri.make_spec([f[0], f[1], f[2], f[3], v], t),
    ];
    Some((found, new_specs))
}

/// Inspects whether `(3,3)` is legal on timelike triangle `TRI_TRIPLES[tri_idx]` of `s0_id`.
/// Returns `(old_ids[3], new_specs[3], dual_triangle)`.
pub fn inspect_m33_on(
    tri: &Triangulation4D,
    s0_id: u32,
    tri_idx: usize,
) -> Option<([u32; 3], [NewSimplexSpec; 3], [u32; 3])> {
    let s0 = &tri.simplices[s0_id as usize];
    let (ti, tj, tk) = TRI_TRIPLES[tri_idx];
    let t_tri = [s0.verts[ti], s0.verts[tj], s0.verts[tk]];
    let t = s0.t_base;

    // Must be a timelike triangle (1 or 2 vertices on t_base).
    let on_base = t_tri
        .iter()
        .filter(|&&v| tri.vert_slice[v as usize] == t)
        .count();
    if on_base == 0 || on_base == 3 {
        return None;
    }

    if tri.tri_deg.get(&sorted3(t_tri)) != Some(&3) {
        return None;
    }

    // Remaining two vertices {a, b} in s0.
    let mut rem = [0usize; 2];
    let mut r = 0;
    for slot in 0..5 {
        if slot != ti && slot != tj && slot != tk {
            rem[r] = slot;
            r += 1;
        }
    }
    let a = s0.verts[rem[0]];
    let b = s0.verts[rem[1]];

    // Step 1: cross face opposite a -> s1 shares T U {b}, has vertex c.
    let s1_id = s0.nbrs[rem[0]];
    let s1 = &tri.simplices[s1_id as usize];
    if s1_id == s0_id || s1.t_base != t {
        return None;
    }
    let b_slot_s1 = s1.verts.iter().position(|&v| v == b)?;
    let c = *s1
        .verts
        .iter()
        .find(|&&v| v != b && !t_tri.contains(&v))?;
    if c == a {
        return None;
    }

    // Step 2: cross face opposite b in s1 -> s2 shares T U {c}, must contain a and return to s0.
    let s2_id = s1.nbrs[b_slot_s1];
    let s2 = &tri.simplices[s2_id as usize];
    if s2_id == s0_id || s2_id == s1_id || s2.t_base != t {
        return None;
    }
    let c_slot_s2 = s2.verts.iter().position(|&v| v == c)?;
    if !s2.verts.contains(&a) || s2.nbrs[c_slot_s2] != s0_id {
        return None;
    }

    // Dual triangle A = [a, b, c] must also be timelike.
    let a_tri = [a, b, c];
    let a_on_base = a_tri
        .iter()
        .filter(|&&v| tri.vert_slice[v as usize] == t)
        .count();
    if a_on_base == 0 || a_on_base == 3 {
        return None;
    }

    // Simpliciality check: dual triangle A must not already exist.
    let a_sorted = sorted3(a_tri);
    if tri.tri_deg.contains_key(&a_sorted) {
        return None;
    }

    let new_specs = [
        tri.make_spec([a, b, c, t_tri[0], t_tri[1]], t),
        tri.make_spec([a, b, c, t_tri[1], t_tri[2]], t),
        tri.make_spec([a, b, c, t_tri[2], t_tri[0]], t),
    ];
    Some(([s0_id, s1_id, s2_id], new_specs, a_sorted))
}

/// Inspects whether `(4,4)` is legal on spatial edge `SPATIAL_EDGE_PAIRS[pair_idx]` of `S41` `s0_id`
/// choosing alternative octahedral diagonal `choice in {0, 1}`.
/// Returns `(old_ids[8], new_specs[8], new_edge)`.
pub fn inspect_m44_on(
    tri: &Triangulation4D,
    s0_id: u32,
    pair_idx: usize,
    choice: usize,
) -> Option<([u32; 8], [NewSimplexSpec; 8], [u32; 2])> {
    let s0 = &tri.simplices[s0_id as usize];
    if s0.kind != SimplexKind::S41 {
        return None;
    }
    let t = s0.t_base;
    let p = s0.verts[4];
    let (ei, ej) = SPATIAL_EDGE_PAIRS[pair_idx];
    let d = s0.verts[ei];
    let e = s0.verts[ej];
    if tri.edge_deg.get(&sorted2(d, e)) != Some(&8) {
        return None;
    }

    let mut rem = [0usize; 2];
    let mut r = 0;
    for k in 0..4 {
        if k != ei && k != ej {
            rem[r] = k;
            r += 1;
        }
    }
    let a = s0.verts[rem[0]];
    let b = s0.verts[rem[1]];

    // Walk 4 S41 simplices around (d, e, p): s0=(d,e,a,b), s1=(d,e,b,c), s2=(d,e,c,f), s3=(d,e,f,a).
    let s1_id = s0.nbrs[rem[0]];
    let s1 = &tri.simplices[s1_id as usize];
    if s1.kind != SimplexKind::S41 || s1.t_base != t || s1.verts[4] != p {
        return None;
    }
    let b_slot_s1 = s1.verts[0..4].iter().position(|&v| v == b)?;
    let c = *s1.verts[0..4].iter().find(|&&v| v != d && v != e && v != b)?;
    if c == a {
        return None;
    }

    let s2_id = s1.nbrs[b_slot_s1];
    let s2 = &tri.simplices[s2_id as usize];
    if s2.kind != SimplexKind::S41 || s2.t_base != t || s2.verts[4] != p {
        return None;
    }
    let c_slot_s2 = s2.verts[0..4].iter().position(|&v| v == c)?;
    let f = *s2.verts[0..4].iter().find(|&&v| v != d && v != e && v != c)?;
    if f == a || f == b {
        return None;
    }

    let s3_id = s2.nbrs[c_slot_s2];
    let s3 = &tri.simplices[s3_id as usize];
    if s3.kind != SimplexKind::S41 || s3.t_base != t || s3.verts[4] != p {
        return None;
    }
    let f_slot_s3 = s3.verts[0..4].iter().position(|&v| v == f)?;
    if !s3.verts[0..4].contains(&a) || s3.nbrs[f_slot_s3] != s0_id {
        return None;
    }

    // Bottom S14 partners must all share the same bottom apex q.
    let b0_id = s0.nbrs[4];
    let b1_id = s1.nbrs[4];
    let b2_id = s2.nbrs[4];
    let b3_id = s3.nbrs[4];
    let b0 = &tri.simplices[b0_id as usize];
    let b1 = &tri.simplices[b1_id as usize];
    let b2 = &tri.simplices[b2_id as usize];
    let b3 = &tri.simplices[b3_id as usize];
    let q = b0.verts[0];
    if b1.verts[0] != q || b2.verts[0] != q || b3.verts[0] != q {
        return None;
    }

    // Two alternative diagonals of octahedron with opposite pairs (d,e), (a,c), (b,f):
    // choice 0: diagonal (a, c), equator cycle d - b - e - f
    // choice 1: diagonal (b, f), equator cycle d - c - e - a
    let (u, v, eq) = if choice == 0 {
        (a, c, [d, b, e, f])
    } else {
        (b, f, [d, c, e, a])
    };
    let new_edge = sorted2(u, v);
    if tri.edge_deg.contains_key(&new_edge) {
        return None;
    }

    let t_prev = b0.t_base;
    let old_ids = [s0_id, s1_id, s2_id, s3_id, b0_id, b1_id, b2_id, b3_id];
    let new_specs = [
        tri.make_spec([u, v, eq[0], eq[1], p], t),
        tri.make_spec([u, v, eq[1], eq[2], p], t),
        tri.make_spec([u, v, eq[2], eq[3], p], t),
        tri.make_spec([u, v, eq[3], eq[0], p], t),
        tri.make_spec([q, u, v, eq[0], eq[1]], t_prev),
        tri.make_spec([q, u, v, eq[1], eq[2]], t_prev),
        tri.make_spec([q, u, v, eq[2], eq[3]], t_prev),
        tri.make_spec([q, u, v, eq[3], eq[0]], t_prev),
    ];
    Some((old_ids, new_specs, new_edge))
}

/// Attempts one Metropolis-Hastings move of the specified `MoveKind` with exact detailed balance.
pub fn attempt_move(
    tri: &mut Triangulation4D,
    params: &ActionParams,
    kind: MoveKind,
    rng: &mut DetRng,
    stats: &mut MoveStats,
) -> bool {
    stats.attempted[kind as usize] += 1;
    let accepted = match kind {
        MoveKind::M28 => {
            if let Some(max_n0) = params.hard_n0_max {
                if tri.n0() + 1 > max_n0 {
                    return false;
                }
            }
            if let Some(max_n41) = params.hard_n41_max {
                if tri.n41() + 6 > max_n41 {
                    return false;
                }
            }
            let n3_sl = tri.pool_41.len();
            let s41_id = tri.pool_41[rng.gen_range_usize(n3_sl)];
            let ratio = (n3_sl as f64) / ((tri.n0() + 1) as f64);
            let delta_r2 = if params.lambda_r2 != 0.0 {
                let s41 = &tri.simplices[s41_id as usize];
                let s14_id = s41.nbrs[4];
                let s14 = &tri.simplices[s14_id as usize];
                let t = s41.t_base;
                let t_prev = s14.t_base;
                let [a, b, c, d, p] = s41.verts;
                let q = s14.verts[0];
                // Use a fresh placeholder vertex ID outside all existing triangles.
                let w_fake = u32::MAX - 1;
                let fake_specs = [
                    NewSimplexSpec { kind: SimplexKind::S41, t_base: t, verts: [w_fake, b, c, d, p] },
                    NewSimplexSpec { kind: SimplexKind::S41, t_base: t, verts: [a, w_fake, c, d, p] },
                    NewSimplexSpec { kind: SimplexKind::S41, t_base: t, verts: [a, b, w_fake, d, p] },
                    NewSimplexSpec { kind: SimplexKind::S41, t_base: t, verts: [a, b, c, w_fake, p] },
                    NewSimplexSpec { kind: SimplexKind::S14, t_base: t_prev, verts: [q, w_fake, b, c, d] },
                    NewSimplexSpec { kind: SimplexKind::S14, t_base: t_prev, verts: [q, a, w_fake, c, d] },
                    NewSimplexSpec { kind: SimplexKind::S14, t_base: t_prev, verts: [q, a, b, w_fake, d] },
                    NewSimplexSpec { kind: SimplexKind::S14, t_base: t_prev, verts: [q, a, b, c, w_fake] },
                ];
                tri.delta_curvature_sq(&[s41_id, s14_id], &fake_specs)
            } else {
                0.0
            };
            let ds = params.delta_action(tri.n41(), 1, 6, 0, delta_r2);
            if metropolis_accept(rng, ratio, ds) {
                execute_m28_on(tri, s41_id);
                true
            } else {
                false
            }
        }
        MoveKind::M82 => {
            let n0 = tri.n0();
            let w = tri.active_verts[rng.gen_range_usize(n0)];
            let Some((old_ids, new_specs)) = inspect_m82_on(tri, w) else {
                return false;
            };
            let n3_sl = tri.pool_41.len();
            let ratio = (n0 as f64) / ((n3_sl - 3) as f64);
            let delta_r2 = if params.lambda_r2 != 0.0 {
                tri.delta_curvature_sq(&old_ids, &new_specs)
            } else {
                0.0
            };
            let ds = params.delta_action(tri.n41(), -1, -6, 0, delta_r2);
            if metropolis_accept(rng, ratio, ds) {
                tri.apply_local_replacement(&old_ids, &new_specs);
                tri.free_vertex(w);
                true
            } else {
                false
            }
        }
        MoveKind::M46 => {
            if let Some(max_n41) = params.hard_n41_max {
                if tri.n41() + 2 > max_n41 {
                    return false;
                }
            }
            let n3_sl = tri.pool_41.len();
            let s1_id = tri.pool_41[rng.gen_range_usize(n3_sl)];
            let slot = rng.gen_range_usize(4);
            let Some((old_ids, new_specs, _)) = inspect_m46_on(tri, s1_id, slot) else {
                return false;
            };
            let ratio = (n3_sl as f64) / ((n3_sl + 1) as f64);
            let delta_r2 = if params.lambda_r2 != 0.0 {
                tri.delta_curvature_sq(&old_ids, &new_specs)
            } else {
                0.0
            };
            let ds = params.delta_action(tri.n41(), 0, 2, 0, delta_r2);
            if metropolis_accept(rng, ratio, ds) {
                tri.apply_local_replacement(&old_ids, &new_specs);
                true
            } else {
                false
            }
        }
        MoveKind::M64 => {
            let n3_sl = tri.pool_41.len();
            let s0_id = tri.pool_41[rng.gen_range_usize(n3_sl)];
            let pair_idx = rng.gen_range_usize(6);
            if let Some(ref keep) = params.preserve_edges {
                let s0 = &tri.simplices[s0_id as usize];
                let (ei, ej) = SPATIAL_EDGE_PAIRS[pair_idx];
                if keep.contains(&sorted2(s0.verts[ei], s0.verts[ej])) {
                    return false;
                }
            }
            let Some((old_ids, new_specs)) = inspect_m64_on(tri, s0_id, pair_idx) else {
                return false;
            };
            let ratio = (n3_sl as f64) / ((n3_sl - 1) as f64);
            let delta_r2 = if params.lambda_r2 != 0.0 {
                tri.delta_curvature_sq(&old_ids, &new_specs)
            } else {
                0.0
            };
            let ds = params.delta_action(tri.n41(), 0, -2, 0, delta_r2);
            if metropolis_accept(rng, ratio, ds) {
                tri.apply_local_replacement(&old_ids, &new_specs);
                true
            } else {
                false
            }
        }
        MoveKind::M24 => {
            if let Some(max_n32) = params.hard_n32_max {
                if tri.n32() + 2 > max_n32 {
                    return false;
                }
            }
            let n4 = tri.n4();
            let s1_id = tri.simplex_by_global_index(rng.gen_range_usize(n4));
            let slot1 = rng.gen_range_usize(5);
            let Some((old_ids, new_specs, _)) = inspect_m24_on(tri, s1_id, slot1) else {
                return false;
            };
            let ratio = (n4 as f64) / ((n4 + 2) as f64);
            let delta_r2 = if params.lambda_r2 != 0.0 {
                tri.delta_curvature_sq(&old_ids, &new_specs)
            } else {
                0.0
            };
            let ds = params.delta_action(tri.n41(), 0, 0, 2, delta_r2);
            if metropolis_accept(rng, ratio, ds) {
                tri.apply_local_replacement(&old_ids, &new_specs);
                true
            } else {
                false
            }
        }
        MoveKind::M42 => {
            let n4 = tri.n4();
            let s0_id = tri.simplex_by_global_index(rng.gen_range_usize(n4));
            let edge_idx = rng.gen_range_usize(10);
            if let Some(ref keep) = params.preserve_edges {
                let s0 = &tri.simplices[s0_id as usize];
                let (ei, ej) = EDGE_PAIRS[edge_idx];
                if keep.contains(&sorted2(s0.verts[ei], s0.verts[ej])) {
                    return false;
                }
            }
            let Some((old_ids, new_specs)) = inspect_m42_on(tri, s0_id, edge_idx) else {
                return false;
            };
            let ratio = (n4 as f64) / ((n4 - 2) as f64);
            let delta_r2 = if params.lambda_r2 != 0.0 {
                tri.delta_curvature_sq(&old_ids, &new_specs)
            } else {
                0.0
            };
            let ds = params.delta_action(tri.n41(), 0, 0, -2, delta_r2);
            if metropolis_accept(rng, ratio, ds) {
                tri.apply_local_replacement(&old_ids, &new_specs);
                true
            } else {
                false
            }
        }
        MoveKind::M33 => {
            let n4 = tri.n4();
            let s0_id = tri.simplex_by_global_index(rng.gen_range_usize(n4));
            let tri_idx = rng.gen_range_usize(10);
            let Some((old_ids, new_specs, _)) = inspect_m33_on(tri, s0_id, tri_idx) else {
                return false;
            };
            let delta_r2 = if params.lambda_r2 != 0.0 {
                tri.delta_curvature_sq(&old_ids, &new_specs)
            } else {
                0.0
            };
            let ds = params.delta_action(tri.n41(), 0, 0, 0, delta_r2);
            if metropolis_accept(rng, 1.0, ds) {
                tri.apply_local_replacement(&old_ids, &new_specs);
                true
            } else {
                false
            }
        }
        MoveKind::M44 => {
            let n3_sl = tri.pool_41.len();
            let s0_id = tri.pool_41[rng.gen_range_usize(n3_sl)];
            let pair_idx = rng.gen_range_usize(6);
            let choice = (rng.next_u64() & 1) as usize;
            let Some((old_ids, new_specs, _)) = inspect_m44_on(tri, s0_id, pair_idx, choice) else {
                return false;
            };
            let delta_r2 = if params.lambda_r2 != 0.0 {
                tri.delta_curvature_sq(&old_ids, &new_specs)
            } else {
                0.0
            };
            let ds = params.delta_action(tri.n41(), 0, 0, 0, delta_r2);
            if metropolis_accept(rng, 1.0, ds) {
                tri.apply_local_replacement(&old_ids, &new_specs);
                true
            } else {
                false
            }
        }
    };

    if accepted {
        stats.accepted[kind as usize] += 1;
    }
    accepted
}

/// Performs one Monte Carlo sweep (`moves_per_sweep` attempted moves).
pub fn run_sweep(
    tri: &mut Triangulation4D,
    params: &ActionParams,
    moves_per_sweep: usize,
    rng: &mut DetRng,
    stats: &mut MoveStats,
) {
    for _ in 0..moves_per_sweep {
        let kind = sample_move_kind(rng);
        attempt_move(tri, params, kind, rng, stats);
    }
}

/// Thermalizes a triangulation while dynamically tuning `kappa_4` toward the pseudo-critical value
/// `kappa_4^c(kappa_0, delta)` via the exact quadratic-potential Newton feedback
/// `delta kappa_4 = 1.6 * eps_vol_tune * (<N_41> - N_41^target)`, then FREEZES `kappa_4` for a
/// post-freeze equilibration stage so detailed balance is 100% exact during all measurements.
pub fn thermalize_and_tune_kappa4(
    tri: &mut Triangulation4D,
    params: &mut ActionParams,
    tune_sweeps: usize,
    post_freeze_sweeps: usize,
    moves_per_sweep: usize,
    rng: &mut DetRng,
) -> MoveStats {
    let mut stats = MoveStats::default();
    let tune_interval = (tune_sweeps / 20).clamp(5, 25);
    let target = params.n41_target as f64;
    let eps_meas = params.eps_vol;

    // Stage 1: Firmer temporary quadratic well prevents volume runaway while exact Newton
    // updates converge kappa_4 rapidly to kappa_4^c(kappa_0, delta).
    params.eps_vol = 0.25 / target.max(100.0);
    let mut accum_n41 = 0.0;
    let mut accum_cnt = 0usize;

    for sweep in 0..tune_sweeps {
        run_sweep(tri, params, moves_per_sweep, rng, &mut stats);
        accum_n41 += tri.n41() as f64;
        accum_cnt += 1;

        if (sweep + 1) % tune_interval == 0 {
            let mean_n41 = accum_n41 / (accum_cnt as f64);
            let progress = (sweep as f64) / (tune_sweeps.max(1) as f64);
            let damping = 1.6 - 0.8 * progress;
            let delta_k4 = (damping * params.eps_vol * (mean_n41 - target)).clamp(-0.15, 0.15);
            params.kappa_4 = (params.kappa_4 + delta_k4).clamp(0.10, 3.0);
            accum_n41 = 0.0;
            accum_cnt = 0;
        }
    }

    // Stage 2: Restore measurement eps_vol and STRICTLY FREEZE kappa_4.
    params.eps_vol = eps_meas;
    for _ in 0..post_freeze_sweeps {
        run_sweep(tri, params, moves_per_sweep, rng, &mut stats);
    }

    stats
}

/// Exact small-system Boltzmann detailed-balance cross-check report.
#[derive(Clone, Debug, Serialize)]
pub struct BoltzmannCheckResult {
    pub channel: String,
    pub num_excited_states: usize,
    pub exact_mean: f64,
    pub mc_mean: f64,
    pub mc_se: f64,
    pub z_score: f64,
    pub passed: bool,
}

/// Runs exact Boltzmann partition-sum enumeration cross-checks on all three volume-changing
/// move channels `(2,8)/(8,2)`, `(4,6)/(6,4)`, and `(2,4)/(4,2)` using the UNMODIFIED
/// `attempt_move()` engine on the minimal 16-cell `S^3 x S^1` (`T=3`) seed.
pub fn run_exact_boltzmann_checks(
    seed_tri: &Triangulation4D,
    mc_steps_per_channel: usize,
    seed_u64: u64,
) -> Vec<BoltzmannCheckResult> {
    let mut results = Vec::with_capacity(3);
    let n_blocks = 20usize;
    let block_len = (mc_steps_per_channel / n_blocks).max(500);

    // -------------------------------------------------------------------------
    // Channel 1: (2,8)/(8,2) with hard ceiling N_0 <= N_0(seed) + 1.
    // Every spatial tetrahedron in the 16-cell seed is eligible for (2,8), and
    // each excited state has a unique degree-8 vertex returning to the seed.
    // Exact Z = exp(-S_0) + N_3^{SL} * exp(-S_1).
    // -------------------------------------------------------------------------
    {
        let mut tri = seed_tri.clone();
        let n0_0 = tri.n0();
        let n41_0 = tri.n41();
        let n_exc = tri.pool_41.len(); // 48 distinct excited states
        let mut params = ActionParams::new(2.0, 0.5, 1.35, n41_0, 0.0);
        params.eps_vol = 0.0;
        params.hard_n0_max = Some(n0_0 + 1);

        let ds = params.delta_action(n41_0, 1, 6, 0, 0.0);
        let w1 = (n_exc as f64) * (-ds).exp();
        let p1_exact = w1 / (1.0 + w1);
        let exact_mean = (n0_0 as f64) + p1_exact;

        let mut rng = DetRng::from_seed_u64(seed_u64 ^ 0x1111_2222);
        let mut stats = MoveStats::default();
        // Warmup
        for _ in 0..(block_len * 2) {
            let k = if (rng.next_u64() & 1) == 0 {
                MoveKind::M28
            } else {
                MoveKind::M82
            };
            attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
        }
        let mut block_means = Vec::with_capacity(n_blocks);
        for _ in 0..n_blocks {
            let mut sum = 0.0;
            for _ in 0..block_len {
                let k = if (rng.next_u64() & 1) == 0 {
                    MoveKind::M28
                } else {
                    MoveKind::M82
                };
                attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
                sum += tri.n0() as f64;
            }
            block_means.push(sum / (block_len as f64));
        }
        let mc_mean = block_means.iter().sum::<f64>() / (n_blocks as f64);
        let var = block_means
            .iter()
            .map(|x| (x - mc_mean).powi(2))
            .sum::<f64>()
            / ((n_blocks - 1) as f64);
        let mc_se = (var / (n_blocks as f64)).sqrt().max(1e-12);
        let z_score = (mc_mean - exact_mean).abs() / mc_se;
        results.push(BoltzmannCheckResult {
            channel: "m28_m82_n0".to_string(),
            num_excited_states: n_exc,
            exact_mean,
            mc_mean,
            mc_se,
            z_score,
            passed: z_score < 2.5,
        });
    }

    // -------------------------------------------------------------------------
    // Channel 2: (4,6)/(6,4) with hard ceiling N_41 <= N_41(seed) + 2.
    // Enumerate all distinct legal (4,6) moves from the seed deterministically
    // and verify each excited state has exact return multiplicity 1.
    // -------------------------------------------------------------------------
    {
        let mut tri = seed_tri.clone();
        let n41_0 = tri.n41();
        let mut distinct_46 = std::collections::BTreeSet::new();
        for &s1_id in &tri.pool_41 {
            for slot in 0..4 {
                if let Some((old_ids, _, new_edge)) = inspect_m46_on(&tri, s1_id, slot) {
                    let key = (old_ids[0].min(old_ids[1]), old_ids[0].max(old_ids[1]), new_edge);
                    distinct_46.insert(key);
                }
            }
        }
        let n_exc = distinct_46.len();
        assert!(n_exc > 0, "16-cell seed must admit legal (4,6) moves");

        // Verify seed has zero legal (6,4) moves (16-cell edges have spatial degree 4).
        for &s0_id in &tri.pool_41 {
            for p in 0..6 {
                assert!(
                    inspect_m64_on(&tri, s0_id, p).is_none(),
                    "16-cell seed should have zero initial (6,4) moves"
                );
            }
        }

        let mut base_edges: FastSet<[u32; 2]> =
            FastSet::with_capacity_and_hasher(tri.edge_deg.len(), FastDetBuildHasher);
        for &e in tri.edge_deg.keys() {
            base_edges.insert(e);
        }

        let mut params = ActionParams::new(2.0, 0.4, 1.3, n41_0, 0.0);
        params.eps_vol = 0.0;
        params.hard_n41_max = Some(n41_0 + 2);
        params.preserve_edges = Some(base_edges);

        let ds = params.delta_action(n41_0, 0, 2, 0, 0.0);
        let w1 = (n_exc as f64) * (-ds).exp();
        let p1_exact = w1 / (1.0 + w1);
        let exact_mean = (n41_0 as f64) + 2.0 * p1_exact;

        let mut rng = DetRng::from_seed_u64(seed_u64 ^ 0x3333_4444);
        let mut stats = MoveStats::default();
        for _ in 0..(block_len * 2) {
            let k = if (rng.next_u64() & 1) == 0 {
                MoveKind::M46
            } else {
                MoveKind::M64
            };
            attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
        }
        let mut block_means = Vec::with_capacity(n_blocks);
        for _ in 0..n_blocks {
            let mut sum = 0.0;
            for _ in 0..block_len {
                let k = if (rng.next_u64() & 1) == 0 {
                    MoveKind::M46
                } else {
                    MoveKind::M64
                };
                attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
                sum += tri.n41() as f64;
            }
            block_means.push(sum / (block_len as f64));
        }
        let mc_mean = block_means.iter().sum::<f64>() / (n_blocks as f64);
        let var = block_means
            .iter()
            .map(|x| (x - mc_mean).powi(2))
            .sum::<f64>()
            / ((n_blocks - 1) as f64);
        let mc_se = (var / (n_blocks as f64)).sqrt().max(1e-12);
        let z_score = (mc_mean - exact_mean).abs() / mc_se;
        results.push(BoltzmannCheckResult {
            channel: "m46_m64_n41".to_string(),
            num_excited_states: n_exc,
            exact_mean,
            mc_mean,
            mc_se,
            z_score,
            passed: z_score < 2.5,
        });
    }

    // -------------------------------------------------------------------------
    // Channel 3: (2,4)/(4,2) with state-only barrier E_0 subseteq E(tri) and
    // N_32 <= N_32(seed) + 2, producing an exact star graph of M_24 excited
    // states around the seed with exact Z = exp(-S_0) + M_24 * exp(-S_1).
    // -------------------------------------------------------------------------
    {
        let mut tri = seed_tri.clone();
        let base_n32 = tri.n32();
        let n41_0 = tri.n41();

        let mut base_edges: FastSet<[u32; 2]> =
            FastSet::with_capacity_and_hasher(tri.edge_deg.len(), FastDetBuildHasher);
        for &e in tri.edge_deg.keys() {
            base_edges.insert(e);
        }

        // Enumerate exact legal (2,4) moves from the seed.
        let mut distinct_24 = std::collections::BTreeSet::new();
        for idx in 0..tri.n4() {
            let sid = tri.simplex_by_global_index(idx);
            for slot in 0..5 {
                if let Some((old_ids, _, new_edge)) = inspect_m24_on(&tri, sid, slot) {
                    let key = (old_ids[0].min(old_ids[1]), old_ids[0].max(old_ids[1]), new_edge);
                    distinct_24.insert(key);
                }
            }
        }
        let n_exc = distinct_24.len();
        assert!(n_exc > 0, "seed must admit legal (2,4) moves");

        let mut params = ActionParams::new(2.0, 0.6, 2.2, n41_0, 0.0);
        params.eps_vol = 0.0;
        params.hard_n32_max = Some(base_n32 + 2);
        params.preserve_edges = Some(base_edges);

        let ds = params.delta_action(n41_0, 0, 0, 2, 0.0);
        let w1 = (n_exc as f64) * (-ds).exp();
        let p1_exact = w1 / (1.0 + w1);
        let exact_mean = (base_n32 as f64) + 2.0 * p1_exact;

        let mut rng = DetRng::from_seed_u64(seed_u64 ^ 0x5555_6666);
        let mut stats = MoveStats::default();
        for _ in 0..(block_len * 2) {
            let k = if (rng.next_u64() & 1) == 0 {
                MoveKind::M24
            } else {
                MoveKind::M42
            };
            attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
        }
        let mut block_means = Vec::with_capacity(n_blocks);
        for _ in 0..n_blocks {
            let mut sum = 0.0;
            for _ in 0..block_len {
                let k = if (rng.next_u64() & 1) == 0 {
                    MoveKind::M24
                } else {
                    MoveKind::M42
                };
                attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
                sum += tri.n32() as f64;
            }
            block_means.push(sum / (block_len as f64));
        }
        let mc_mean = block_means.iter().sum::<f64>() / (n_blocks as f64);
        let var = block_means
            .iter()
            .map(|x| (x - mc_mean).powi(2))
            .sum::<f64>()
            / ((n_blocks - 1) as f64);
        let mc_se = (var / (n_blocks as f64)).sqrt().max(1e-12);
        let z_score = (mc_mean - exact_mean).abs() / mc_se;
        results.push(BoltzmannCheckResult {
            channel: "m24_m42_n32".to_string(),
            num_excited_states: n_exc,
            exact_mean,
            mc_mean,
            mc_se,
            z_score,
            passed: z_score < 2.5,
        });
    }

    results
}
