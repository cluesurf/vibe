//! Zero-dependency portable Rust multi-body bare-U quantum engine on 4D {3,4,3,4}.
//!
//! Implements:
//!   - Exact O^+(4,1; Z[sqrt(2)]) {3,4,3,4} geometry + Cartier-Foata normal-form tile cache
//!   - Full 1,152-element W(F_4) slot-permutation group & canonical chiral4_sign for Phi_odd
//!   - Packed u32-per-vibe (u64/u128/[u32; 6]) multi-body Fock states (n = 1..6 vibes)
//!   - Exact 8-layer bare beat U = S o Phi_odd o D o M_meet o M_pair(zeta_18) o K o D o Phi_odd
//!     with configurable --vibes, --beats, --eps, --mode=bare|cavity|chiral-pump, --self-test
//!   - Deterministic JSON telemetry output.

use std::collections::{HashMap, HashSet};
use std::env;
use std::f64::consts::PI;
use std::time::Instant;

const SQRT3: f64 = 1.732050807568877293527446341505872367;

// Exact 8-layer bare-U gate constants matching Vibe/Fock/NineRoleState.lean
const ZETA6_RE: f64 = 0.5;
const ZETA6_IM: f64 = SQRT3 * 0.5;
const OMEGA_RE: f64 = -0.5;
const OMEGA_IM: f64 = SQRT3 * 0.5;
const D_DIAG_RE: f64 = 0.75;
const D_DIAG_IM: f64 = SQRT3 * 0.25;
const D_OFF_RE: f64 = 0.25;
const D_OFF_IM: f64 = -SQRT3 * 0.25;
const MEET_KEEP_RE: f64 = 0.25;
const MEET_KEEP_IM: f64 = SQRT3 * 0.25;
const MEET_SWAP_RE: f64 = -0.75;
const MEET_SWAP_IM: f64 = SQRT3 * 0.25;

const ZETA6_POW_RE: [f64; 6] = [1.0, 0.5, -0.5, -1.0, -0.5, 0.5];
const ZETA6_POW_IM: [f64; 6] = [
    0.0,
    SQRT3 * 0.5,
    SQRT3 * 0.5,
    0.0,
    -SQRT3 * 0.5,
    -SQRT3 * 0.5,
];

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline(always)]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline(always)]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }
    #[inline(always)]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }
    #[inline(always)]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    #[inline(always)]
    fn neg(self) -> Self {
        Self {
            re: -self.re,
            im: -self.im,
        }
    }
}

// =================================================================================================
// 1. EXACT D_4 ROOT SYSTEM, W(F_4) CHIRALITY, CARTIER-FOATA TILING & O^+(4,1; Z[sqrt(2)]) VERIFIER
// =================================================================================================

struct Geom3434 {
    roots: [[i32; 4]; 24],
    opp: [usize; 24],
    blocker: [u32; 24],
    lines: [[usize; 2]; 12],
    line_of_slot: [usize; 24],
    wf4_elems: Vec<[u8; 24]>,
    wf4_dets: Vec<i8>,
    chiral4_cache: HashMap<u32, i8>,
}

impl Geom3434 {
    fn new() -> Self {
        let mut roots = [[0i32; 4]; 24];
        let mut idx = 0;
        for i in 0..4 {
            for j in (i + 1)..4 {
                for &si in &[1i32, -1i32] {
                    for &sj in &[1i32, -1i32] {
                        roots[idx][i] = si;
                        roots[idx][j] = sj;
                        idx += 1;
                    }
                }
            }
        }
        let dot4 = |a: [i32; 4], b: [i32; 4]| -> i32 {
            a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
        };

        let mut opp = [0usize; 24];
        let mut blocker = [0u32; 24];
        let all24: u32 = (1u32 << 24) - 1;
        for a in 0..24 {
            let mut adj_mask = 0u32;
            for b in 0..24 {
                let d = dot4(roots[a], roots[b]);
                if d == -2 {
                    opp[a] = b;
                } else if d == 1 {
                    adj_mask |= 1u32 << b;
                }
            }
            blocker[a] = all24 & !adj_mask;
        }

        let mut lines = [[0usize; 2]; 12];
        let mut line_of_slot = [0usize; 24];
        let mut li = 0;
        for a in 0..24 {
            let b = opp[a];
            if a < b {
                lines[li] = [a, b];
                line_of_slot[a] = li;
                line_of_slot[b] = li;
                li += 1;
            }
        }

        // Build full 1,152-element W(F_4) slot-permutation group
        let simple_roots: [[i32; 4]; 4] = [
            [0, 1, -1, 0],
            [0, 0, 1, -1],
            [0, 0, 0, 1],
            [1, -1, -1, -1],
        ];
        let mut simple_perms = [[0u8; 24]; 4];
        for (gi, &alpha) in simple_roots.iter().enumerate() {
            let aa = dot4(alpha, alpha);
            for s in 0..24 {
                let v = roots[s];
                let two_va = 2 * dot4(v, alpha);
                let img = [
                    v[0] - (two_va * alpha[0]) / aa,
                    v[1] - (two_va * alpha[1]) / aa,
                    v[2] - (two_va * alpha[2]) / aa,
                    v[3] - (two_va * alpha[3]) / aa,
                ];
                let mut found = 0u8;
                for k in 0..24 {
                    if roots[k] == img {
                        found = k as u8;
                        break;
                    }
                }
                simple_perms[gi][s] = found;
            }
        }

        let mut id = [0u8; 24];
        for i in 0..24 {
            id[i] = i as u8;
        }
        let mut wf4_elems = vec![id];
        let mut wf4_dets = vec![1i8];
        let mut seen: HashMap<[u8; 24], usize> = HashMap::with_capacity(2048);
        seen.insert(id, 0);
        let mut head = 0;
        while head < wf4_elems.len() {
            let cur = wf4_elems[head];
            let next_det = -wf4_dets[head];
            for perm in &simple_perms {
                let mut nxt = [0u8; 24];
                for d in 0..24 {
                    nxt[d] = perm[cur[d] as usize];
                }
                if !seen.contains_key(&nxt) {
                    let id_new = wf4_elems.len();
                    seen.insert(nxt, id_new);
                    wf4_elems.push(nxt);
                    wf4_dets.push(next_det);
                }
            }
            head += 1;
        }
        assert_eq!(wf4_elems.len(), 1152);

        Self {
            roots,
            opp,
            blocker,
            lines,
            line_of_slot,
            wf4_elems,
            wf4_dets,
            chiral4_cache: HashMap::new(),
        }
    }

    #[inline(always)]
    fn lex_key4(mut x0: u32, mut x1: u32, mut x2: u32, mut x3: u32) -> u32 {
        if x0 > x1 {
            std::mem::swap(&mut x0, &mut x1);
        }
        if x2 > x3 {
            std::mem::swap(&mut x2, &mut x3);
        }
        if x0 > x2 {
            std::mem::swap(&mut x0, &mut x2);
        }
        if x1 > x3 {
            std::mem::swap(&mut x1, &mut x3);
        }
        if x1 > x2 {
            std::mem::swap(&mut x1, &mut x2);
        }
        ((x0 * 48 + x1) * 48 + x2) * 48 + x3
    }

    fn chiral4_sign(&mut self, c0: u32, c1: u32, c2: u32, c3: u32) -> i8 {
        let self_key = Self::lex_key4(c0, c1, c2, c3);
        if let Some(&v) = self.chiral4_cache.get(&self_key) {
            return v;
        }
        let s0 = (c0 >> 1) as usize;
        let s1 = (c1 >> 1) as usize;
        let s2 = (c2 >> 1) as usize;
        let s3 = (c3 >> 1) as usize;
        let b0 = c0 & 1;
        let b1 = c1 & 1;
        let b2 = c2 & 1;
        let b3 = c3 & 1;

        let mut min_key = u32::MAX;
        let mut min_sign = 0i8;
        let mut chiral = true;

        for e in 0..self.wf4_elems.len() {
            let p = &self.wf4_elems[e];
            let d = self.wf4_dets[e];
            let ps0 = (p[s0] as u32) << 1;
            let ps1 = (p[s1] as u32) << 1;
            let ps2 = (p[s2] as u32) << 1;
            let ps3 = (p[s3] as u32) << 1;

            let k_pos = Self::lex_key4(ps0 + b0, ps1 + b1, ps2 + b2, ps3 + b3);
            if k_pos < min_key {
                min_key = k_pos;
                min_sign = d;
                chiral = true;
            } else if k_pos == min_key && d != min_sign {
                chiral = false;
            }

            let k_neg = Self::lex_key4(
                ps0 + (b0 ^ 1),
                ps1 + (b1 ^ 1),
                ps2 + (b2 ^ 1),
                ps3 + (b3 ^ 1),
            );
            if k_neg < min_key {
                min_key = k_neg;
                min_sign = -d;
                chiral = true;
            } else if k_neg == min_key && -d != min_sign {
                chiral = false;
            }
        }
        let sign = if chiral { min_sign } else { 0 };
        self.chiral4_cache.insert(self_key, sign);
        sign
    }

    fn chiral_orientation(&mut self, codes: &[u32]) -> i32 {
        let m = codes.len();
        if m < 4 {
            return 0;
        }
        let mut chi = 0i32;
        for i in 0..m {
            for j in (i + 1)..m {
                for k in (j + 1)..m {
                    for l in (k + 1)..m {
                        chi += self.chiral4_sign(codes[i], codes[j], codes[k], codes[l]) as i32;
                    }
                }
            }
        }
        chi
    }
}

struct FastTiling3434 {
    prev_of: Vec<u32>,
    mask_of: Vec<u32>,
    length_of: Vec<u16>,
    coxeter_nb: Vec<i32>,
    intern: HashMap<u64, u32>,
    blocker: [u32; 24],
    opp: [usize; 24],
}

impl FastTiling3434 {
    fn new(geom: &Geom3434) -> Self {
        let mut prev_of = Vec::with_capacity(16384);
        let mut mask_of = Vec::with_capacity(16384);
        let mut length_of = Vec::with_capacity(16384);
        let mut coxeter_nb = Vec::with_capacity(16384 * 24);
        prev_of.push(u32::MAX);
        mask_of.push(0);
        length_of.push(0);
        coxeter_nb.extend_from_slice(&[-1i32; 24]);
        Self {
            prev_of,
            mask_of,
            length_of,
            coxeter_nb,
            intern: HashMap::with_capacity(32768),
            blocker: geom.blocker,
            opp: geom.opp,
        }
    }

    #[inline(always)]
    fn length(&self, tile: u32) -> usize {
        self.length_of[tile as usize] as usize
    }

    #[inline(always)]
    fn dock_parity(&self, tile: u32) -> i32 {
        if (self.length_of[tile as usize] & 1) == 0 {
            1
        } else {
            -1
        }
    }

    fn has_descent(&self, tile: u32, s: usize) -> bool {
        let bit = 1u32 << s;
        let block = self.blocker[s];
        let mut node = tile;
        while node != 0 && (self.mask_of[node as usize] & block) == 0 {
            node = self.prev_of[node as usize];
        }
        node != 0 && (self.mask_of[node as usize] & bit) != 0
    }

    fn coxeter_neighbor(&mut self, tile: u32, facet: usize) -> u32 {
        let idx = (tile as usize) * 24 + facet;
        let cached = self.coxeter_nb[idx];
        if cached >= 0 {
            return cached as u32;
        }
        let out = self.multiply(tile, facet);
        self.coxeter_nb[(tile as usize) * 24 + facet] = out as i32;
        self.coxeter_nb[(out as usize) * 24 + facet] = tile as i32;
        out
    }

    #[inline(always)]
    fn transport_neighbor(&mut self, tile: u32, slot: usize) -> u32 {
        let eff = if (self.length_of[tile as usize] & 1) == 0 {
            slot
        } else {
            self.opp[slot]
        };
        self.coxeter_neighbor(tile, eff)
    }

    fn multiply(&mut self, w: u32, s: usize) -> u32 {
        let bit = 1u32 << s;
        let block = self.blocker[s];
        let mut walked: Vec<u32> = Vec::with_capacity(64);
        let mut node = w;

        while node != 0 && (self.mask_of[node as usize] & block) == 0 {
            walked.push(self.mask_of[node as usize]);
            node = self.prev_of[node as usize];
        }

        let mut base = if node == 0 {
            match walked.pop() {
                None => self.intern_step(0, bit),
                Some(top) => self.intern_step(0, top | bit),
            }
        } else if (self.mask_of[node as usize] & bit) != 0 {
            let rest = self.mask_of[node as usize] & !bit;
            if rest == 0 {
                self.prev_of[node as usize]
            } else {
                self.intern_step(self.prev_of[node as usize], rest)
            }
        } else {
            match walked.pop() {
                None => self.intern_step(node, bit),
                Some(top) => self.intern_step(node, top | bit),
            }
        };

        while let Some(m) = walked.pop() {
            base = self.intern_step(base, m);
        }
        base
    }

    fn intern_step(&mut self, prev: u32, mask: u32) -> u32 {
        let key = ((prev as u64) << 24) | (mask as u64);
        if let Some(&id) = self.intern.get(&key) {
            return id;
        }
        let id = self.prev_of.len() as u32;
        self.prev_of.push(prev);
        self.mask_of.push(mask);
        let len = self.length_of[prev as usize] + (mask.count_ones() as u16);
        self.length_of.push(len);
        self.coxeter_nb.extend_from_slice(&[-1i32; 24]);
        self.intern.insert(key, id);
        id
    }

    fn count_ball_shells(&mut self, radius: usize) -> Vec<usize> {
        let mut queue: Vec<u32> = vec![0];
        let mut seen: HashSet<u32> = HashSet::with_capacity(16384);
        seen.insert(0);
        let mut head = 0;
        while head < queue.len() {
            let t = queue[head];
            head += 1;
            if self.length(t) >= radius {
                continue;
            }
            for g in 0..24 {
                let nb = self.coxeter_neighbor(t, g);
                if self.length(nb) <= radius && seen.insert(nb) {
                    queue.push(nb);
                }
            }
        }
        let mut shells = vec![0usize; radius + 1];
        for t in queue {
            shells[self.length(t)] += 1;
        }
        shells
    }
}

// Exact O^+(4,1; Z[sqrt(2)]) 5x5 i128 cross-check against Cartier-Foata transport on B_2
fn verify_o41_transport_b2(geom: &Geom3434, tiling: &mut FastTiling3434) -> (usize, usize, usize) {
    #[derive(Clone, Copy, PartialEq, Eq, Hash)]
    struct Z2(i128, i128);
    let add = |u: Z2, v: Z2| Z2(u.0 + v.0, u.1 + v.1);
    let sub = |u: Z2, v: Z2| Z2(u.0 - v.0, u.1 - v.1);
    let mul = |u: Z2, v: Z2| Z2(u.0 * v.0 + 2 * u.1 * v.1, u.0 * v.1 + u.1 * v.0);
    let dot = |u: &[Z2; 5], v: &[Z2; 5]| -> Z2 {
        let mut s = Z2(0, 0);
        for i in 0..5 {
            s = add(s, mul(u[i], v[i]));
        }
        s
    };
    let mat_vec = |m: &[[Z2; 5]; 5], v: &[Z2; 5]| -> [Z2; 5] {
        let mut out = [Z2(0, 0); 5];
        for i in 0..5 {
            out[i] = dot(&m[i], v);
        }
        out
    };
    let mat_mul = |a: &[[Z2; 5]; 5], b: &[[Z2; 5]; 5]| -> [[Z2; 5]; 5] {
        let mut out = [[Z2(0, 0); 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let col = [b[0][j], b[1][j], b[2][j], b[3][j], b[4][j]];
                out[i][j] = dot(&a[i], &col);
            }
        }
        out
    };

    let mut eye5 = [[Z2(0, 0); 5]; 5];
    for i in 0..5 {
        eye5[i][i] = Z2(1, 0);
    }
    let mut twice_gram = [[Z2(0, 0); 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                twice_gram[i][j] = Z2(2, 0);
            } else if i.abs_diff(j) == 1 {
                twice_gram[i][j] = if i.min(j) % 2 == 0 {
                    Z2(-1, 0)
                } else {
                    Z2(0, -1)
                };
            }
        }
    }
    let reflect5 = |n: &[Z2; 5]| -> [[Z2; 5]; 5] {
        let dual = mat_vec(&twice_gram, n);
        let mut out = [[Z2(0, 0); 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                out[i][j] = sub(eye5[i][j], mul(n[i], dual[j]));
            }
        }
        out
    };
    let base_center = [Z2(2, 0), Z2(4, 0), Z2(0, 3), Z2(0, 2), Z2(1, 0)];
    let mut central_inv = [[Z2(0, 0); 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let a = (if j == 4 { 2 * base_center[i].0 } else { 0 }) - (if i == j { 1 } else { 0 });
            let b = if j == 4 { 2 * base_center[i].1 } else { 0 };
            central_inv[i][j] = Z2(a, b);
        }
    }
    let stab_refs: [[[Z2; 5]; 5]; 4] = [
        reflect5(&eye5[0]),
        reflect5(&eye5[1]),
        reflect5(&eye5[2]),
        reflect5(&eye5[3]),
    ];

    let mut normals: Vec<[Z2; 5]> = vec![eye5[4]];
    let mut seen_n: HashSet<[Z2; 5]> = HashSet::new();
    seen_n.insert(eye5[4]);
    let mut h = 0;
    while h < normals.len() {
        let cur = normals[h];
        for g in &stab_refs {
            let nxt = mat_vec(g, &cur);
            if seen_n.insert(nxt) {
                normals.push(nxt);
            }
        }
        h += 1;
    }
    assert_eq!(normals.len(), 24);

    let facet_dot = |a: usize, b: usize| -> i32 {
        let ip = dot(&normals[a], &mat_vec(&twice_gram, &normals[b]));
        ((ip.0 + 2) / 2) as i32
    };
    let mut ortho: Vec<usize> = Vec::new();
    for f in 0..24 {
        if ortho.len() < 4 && ortho.iter().all(|&p| facet_dot(f, p) == 0) {
            ortho.push(f);
        }
    }
    let mut facet_roots = [[0i32; 4]; 24];
    for f in 0..24 {
        let c0 = facet_dot(f, ortho[0]);
        let c1 = facet_dot(f, ortho[1]);
        let c2 = facet_dot(f, ortho[2]);
        let c3 = facet_dot(f, ortho[3]);
        facet_roots[f] = [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2];
    }

    let mut transports = [[[Z2(0, 0); 5]; 5]; 24];
    for s in 0..24 {
        let f_idx = (0..24).find(|&f| facet_roots[f] == geom.roots[s]).unwrap();
        transports[s] = mat_mul(&reflect5(&normals[f_idx]), &central_inv);
    }

    // BFS B_2 via Cartier-Foata transport and verify every edge against O^+(4,1) 5x5 matrix product
    let mut frames: HashMap<u32, [[Z2; 5]; 5]> = HashMap::new();
    let mut center_to_tile: HashMap<[Z2; 5], u32> = HashMap::new();
    frames.insert(0, eye5);
    center_to_tile.insert(base_center, 0);
    let mut bfs = vec![0u32];
    let mut head = 0;
    while head < bfs.len() {
        let t = bfs[head];
        head += 1;
        if tiling.length(t) >= 2 {
            continue;
        }
        let ft = frames[&t];
        for s in 0..24 {
            let nb = tiling.transport_neighbor(t, s);
            if tiling.length(nb) <= 2 && !frames.contains_key(&nb) {
                let nf = mat_mul(&ft, &transports[s]);
                let nc = mat_vec(&nf, &base_center);
                frames.insert(nb, nf);
                center_to_tile.insert(nc, nb);
                bfs.push(nb);
            }
        }
    }

    let mut edges = 0usize;
    let mut mismatches = 0usize;
    for &t in &bfs {
        let ft = frames[&t];
        let d = tiling.length(t);
        for s in 0..24 {
            let eff = if d % 2 == 0 { s } else { geom.opp[s] };
            if d == 2 && !tiling.has_descent(t, eff) {
                continue;
            }
            let nb = tiling.transport_neighbor(t, s);
            if tiling.length(nb) > 2 {
                continue;
            }
            edges += 1;
            let nf = mat_mul(&ft, &transports[s]);
            let nc = mat_vec(&nf, &base_center);
            if center_to_tile.get(&nc) != Some(&nb) {
                mismatches += 1;
            }
        }
    }
    (bfs.len(), edges, mismatches)
}

// =================================================================================================
// 2. PACKED MULTI-BODY FOCK STATE (u32 PER VIBE, [u32; 6] / u128 KEY) & EXACT 8-LAYER BARE U
// =================================================================================================

#[inline(always)]
fn pack_vibe(dock: u32, slot: usize, tone: i8, role: u8) -> u32 {
    (dock << 10)
        | ((slot as u32) << 5)
        | (if tone < 0 { 16 } else { 0 })
        | ((role as u32) & 15)
}

#[inline(always)]
fn unpack_dock(code: u32) -> u32 {
    code >> 10
}

#[inline(always)]
fn unpack_slot(code: u32) -> usize {
    ((code >> 5) & 31) as usize
}

#[inline(always)]
fn unpack_tone(code: u32) -> i8 {
    if (code & 16) != 0 {
        -1
    } else {
        1
    }
}

#[inline(always)]
fn unpack_role(code: u32) -> u8 {
    (code & 15) as u8
}

// Fixed-width packed canonical key supporting n = 1..6 vibes (unused lanes = 0)
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
struct FockKey([u32; 6]);

impl FockKey {
    #[inline(always)]
    fn from_unsorted(mut arr: [u32; 6], n: usize) -> Self {
        for i in 1..n {
            let x = arr[i];
            let mut j = i;
            while j > 0 && arr[j - 1] > x {
                arr[j] = arr[j - 1];
                j -= 1;
            }
            arr[j] = x;
        }
        for i in n..6 {
            arr[i] = 0;
        }
        Self(arr)
    }
}

#[derive(Clone)]
struct FockState {
    n_vibes: usize,
    amps: HashMap<FockKey, C64>,
    pruned_norm_sq: f64,
}

impl FockState {
    fn new(n_vibes: usize, cap: usize) -> Self {
        Self {
            n_vibes,
            amps: HashMap::with_capacity(cap),
            pruned_norm_sq: 0.0,
        }
    }

    fn single_basis(vibes: &[(u32, usize, i8, u8)]) -> Self {
        let n = vibes.len();
        assert!((1..=6).contains(&n));
        let mut arr = [0u32; 6];
        for (i, &(d, s, t, r)) in vibes.iter().enumerate() {
            arr[i] = pack_vibe(d, s, t, r);
        }
        let mut st = Self::new(n, 16);
        st.add(FockKey::from_unsorted(arr, n), C64::new(1.0, 0.0));
        st
    }

    #[inline(always)]
    fn add(&mut self, key: FockKey, amp: C64) {
        if amp.re == 0.0 && amp.im == 0.0 {
            return;
        }
        self.amps
            .entry(key)
            .and_modify(|v| *v = v.add(amp))
            .or_insert(amp);
    }

    fn compact(mut self, eps: f64) -> Self {
        let thresh_sq = if eps > 0.0 { eps * eps } else { 1e-60 };
        let mut pruned = self.pruned_norm_sq;
        self.amps.retain(|_, v| {
            let n2 = v.norm_sq();
            if n2 >= thresh_sq {
                true
            } else {
                pruned += n2;
                false
            }
        });
        self.pruned_norm_sq = pruned;
        self
    }

    fn l2_diff(&self, other: &Self) -> f64 {
        let mut sum = 0.0;
        for (k, v) in &self.amps {
            let o = other.amps.get(k).copied().unwrap_or(C64::new(0.0, 0.0));
            let dr = v.re - o.re;
            let di = v.im - o.im;
            sum += dr * dr + di * di;
        }
        for (k, o) in &other.amps {
            if !self.amps.contains_key(k) {
                sum += o.norm_sq();
            }
        }
        sum.sqrt()
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum SimMode {
    Bare,
    Cavity,
    ChiralPump,
}

struct BareUEngine {
    geom: Geom3434,
    tiling: FastTiling3434,
    mpair_hop: C64,
    mpair_keep: C64,
}

impl BareUEngine {
    fn new() -> Self {
        let geom = Geom3434::new();
        let tiling = FastTiling3434::new(&geom);
        let z18 = C64::new((PI / 9.0).cos(), (PI / 9.0).sin());
        let hop = C64::new((z18.re - 1.0) / 12.0, z18.im / 12.0);
        let keep = C64::new(1.0 + hop.re, hop.im);
        Self {
            geom,
            tiling,
            mpair_hop: hop,
            mpair_keep: keep,
        }
    }

    fn apply_phi_odd(&mut self, st: &FockState, dag: bool, phi_sign: i32) -> FockState {
        if phi_sign == 0 || st.n_vibes < 4 {
            return st.clone();
        }
        let n = st.n_vibes;
        let mut out = FockState::new(n, st.amps.len());
        out.pruned_norm_sq = st.pruned_norm_sq;
        let mut codes = [0u32; 6];

        for (&key, &amp) in &st.amps {
            let mut exp = 0i32;
            let mut i = 0;
            while i < n {
                let d = unpack_dock(key.0[i]);
                let mut j = i + 1;
                while j < n && unpack_dock(key.0[j]) == d {
                    j += 1;
                }
                if j - i >= 4 {
                    for k in i..j {
                        let v = key.0[k];
                        codes[k - i] = ((unpack_slot(v) as u32) << 1)
                            | (if unpack_tone(v) < 0 { 1 } else { 0 });
                    }
                    let chi = self.geom.chiral_orientation(&codes[..(j - i)]);
                    if chi != 0 {
                        exp += self.tiling.dock_parity(d) * chi;
                    }
                }
                i = j;
            }
            let signed = (if dag { -exp } else { exp }) * phi_sign;
            let mod6 = signed.rem_euclid(6) as usize;
            let phased = if mod6 == 0 {
                amp
            } else {
                amp.mul(C64::new(ZETA6_POW_RE[mod6], ZETA6_POW_IM[mod6]))
            };
            out.add(key, phased);
        }
        out
    }

    fn apply_half_coin_d(&self, st: &FockState, dag: bool) -> FockState {
        let n = st.n_vibes;
        let mut out = FockState::new(n, st.amps.len() * 2);
        out.pruned_norm_sq = st.pruned_norm_sq;

        let z6 = C64::new(ZETA6_RE, if dag { -ZETA6_IM } else { ZETA6_IM });
        let d_diag = C64::new(D_DIAG_RE, if dag { -D_DIAG_IM } else { D_DIAG_IM });
        let d_off = C64::new(D_OFF_RE, if dag { -D_OFF_IM } else { D_OFF_IM });

        for (&key, &amp0) in &st.amps {
            let mut amp = amp0;
            let mut lone_pos = [0usize; 6];
            let mut lone_opp = [0usize; 6];
            let mut n_lone = 0usize;

            let mut i = 0;
            while i < n {
                let d = unpack_dock(key.0[i]);
                let mut j = i + 1;
                while j < n && unpack_dock(key.0[j]) == d {
                    j += 1;
                }
                let mut slot_present = [-1i8; 24];
                for k in i..j {
                    slot_present[unpack_slot(key.0[k])] = (k - i) as i8;
                }
                for k in i..j {
                    let s = unpack_slot(key.0[k]);
                    let opp = self.geom.opp[s];
                    if slot_present[opp] >= 0 {
                        if s < opp {
                            amp = amp.mul(z6);
                        }
                    } else {
                        lone_pos[n_lone] = k;
                        lone_opp[n_lone] = opp;
                        n_lone += 1;
                    }
                }
                i = j;
            }

            let total_branches = 1usize << n_lone;
            for mask in 0..total_branches {
                let mut work = key.0;
                let mut b_amp = amp;
                for b in 0..n_lone {
                    if (mask & (1 << b)) != 0 {
                        let pos = lone_pos[b];
                        work[pos] = (work[pos] & !(31u32 << 5)) | ((lone_opp[b] as u32) << 5);
                        b_amp = b_amp.mul(d_off);
                    } else {
                        b_amp = b_amp.mul(d_diag);
                    }
                }
                out.add(FockKey::from_unsorted(work, n), b_amp);
            }
        }
        out
    }

    fn apply_bounce_k(&self, st: &FockState) -> FockState {
        let n = st.n_vibes;
        let mut out = FockState::new(n, st.amps.len());
        out.pruned_norm_sq = st.pruned_norm_sq;

        for (&key, &amp) in &st.amps {
            let mut work = key.0;
            let mut neg = false;
            let mut i = 0;
            while i < n {
                let d = unpack_dock(work[i]);
                let mut j = i + 1;
                while j < n && unpack_dock(work[j]) == d {
                    j += 1;
                }
                if j - i >= 2 {
                    let mut slot_idx = [-1i8; 24];
                    for k in i..j {
                        slot_idx[unpack_slot(work[k])] = k as i8;
                    }
                    for k in i..j {
                        let s = unpack_slot(work[k]);
                        let opp = self.geom.opp[s];
                        if s < opp {
                            let m = slot_idx[opp];
                            if m >= 0 {
                                let mu = m as usize;
                                if unpack_tone(work[k]) != unpack_tone(work[mu]) {
                                    work[k] = (work[k] & !(31u32 << 5)) | ((opp as u32) << 5);
                                    work[mu] = (work[mu] & !(31u32 << 5)) | ((s as u32) << 5);
                                    neg = !neg;
                                }
                            }
                        }
                    }
                }
                i = j;
            }
            out.add(
                FockKey::from_unsorted(work, n),
                if neg { amp.neg() } else { amp },
            );
        }
        out
    }

    fn apply_mpair(&self, st: &FockState, dag: bool) -> FockState {
        if st.n_vibes < 2 {
            return st.clone();
        }
        let n = st.n_vibes;
        let mut out = FockState::new(n, st.amps.len() * 2);
        out.pruned_norm_sq = st.pruned_norm_sq;

        let hop = C64::new(
            self.mpair_hop.re,
            if dag {
                -self.mpair_hop.im
            } else {
                self.mpair_hop.im
            },
        );
        let keep = C64::new(
            self.mpair_keep.re,
            if dag {
                -self.mpair_keep.im
            } else {
                self.mpair_keep.im
            },
        );

        for (&key, &amp) in &st.amps {
            let mut pairs = [(0usize, 0usize, 0usize); 3];
            let mut n_pairs = 0usize;
            let mut i = 0;
            while i < n {
                let d = unpack_dock(key.0[i]);
                let mut j = i + 1;
                while j < n && unpack_dock(key.0[j]) == d {
                    j += 1;
                }
                if j - i == 2 {
                    let v0 = key.0[i];
                    let v1 = key.0[i + 1];
                    let s0 = unpack_slot(v0);
                    let s1 = unpack_slot(v1);
                    if self.geom.opp[s0] == s1
                        && unpack_tone(v0) == unpack_tone(v1)
                        && unpack_role(v0) == unpack_role(v1)
                    {
                        pairs[n_pairs] = (i, i + 1, self.geom.line_of_slot[s0]);
                        n_pairs += 1;
                    }
                }
                i = j;
            }
            if n_pairs == 0 {
                out.add(key, amp);
                continue;
            }

            let mut work = key.0;
            fn dfs_mpair(
                p_idx: usize,
                n_pairs: usize,
                n: usize,
                pairs: &[(usize, usize, usize); 3],
                lines: &[[usize; 2]; 12],
                work: &mut [u32; 6],
                cur_amp: C64,
                keep: C64,
                hop: C64,
                out: &mut FockState,
            ) {
                if p_idx == n_pairs {
                    out.add(FockKey::from_unsorted(*work, n), cur_amp);
                    return;
                }
                let (ia, ib, cur_l) = pairs[p_idx];
                let orig_a = work[ia];
                let orig_b = work[ib];
                let base_mask = orig_a & !(31u32 << 5);
                for tgt in 0..12 {
                    if tgt == cur_l {
                        work[ia] = orig_a;
                        work[ib] = orig_b;
                        dfs_mpair(
                            p_idx + 1,
                            n_pairs,
                            n,
                            pairs,
                            lines,
                            work,
                            cur_amp.mul(keep),
                            keep,
                            hop,
                            out,
                        );
                    } else {
                        let [s_a, s_b] = lines[tgt];
                        work[ia] = base_mask | ((s_a as u32) << 5);
                        work[ib] = base_mask | ((s_b as u32) << 5);
                        dfs_mpair(
                            p_idx + 1,
                            n_pairs,
                            n,
                            pairs,
                            lines,
                            work,
                            cur_amp.mul(hop),
                            keep,
                            hop,
                            out,
                        );
                    }
                }
                work[ia] = orig_a;
                work[ib] = orig_b;
            }
            dfs_mpair(
                0,
                n_pairs,
                n,
                &pairs,
                &self.geom.lines,
                &mut work,
                amp,
                keep,
                hop,
                &mut out,
            );
        }
        out
    }

    fn apply_meet(&self, st: &FockState, dag: bool) -> FockState {
        if st.n_vibes < 2 {
            return st.clone();
        }
        let n = st.n_vibes;
        let mut out = FockState::new(n, st.amps.len() * 2);
        out.pruned_norm_sq = st.pruned_norm_sq;

        let omega = C64::new(OMEGA_RE, if dag { -OMEGA_IM } else { OMEGA_IM });
        let m_keep = C64::new(MEET_KEEP_RE, if dag { -MEET_KEEP_IM } else { MEET_KEEP_IM });
        let m_swap = C64::new(MEET_SWAP_RE, if dag { -MEET_SWAP_IM } else { MEET_SWAP_IM });

        for (&key, &amp0) in &st.amps {
            let mut amp = amp0;
            let mut swaps = [(0usize, 0usize); 3];
            let mut n_swaps = 0usize;
            let mut i = 0;
            while i < n {
                let d = unpack_dock(key.0[i]);
                let mut j = i + 1;
                while j < n && unpack_dock(key.0[j]) == d {
                    j += 1;
                }
                if j - i >= 2 {
                    let mut slot_idx = [-1i8; 24];
                    for k in i..j {
                        slot_idx[unpack_slot(key.0[k])] = k as i8;
                    }
                    for k in i..j {
                        let s = unpack_slot(key.0[k]);
                        let opp = self.geom.opp[s];
                        if s < opp {
                            let m = slot_idx[opp];
                            if m >= 0 {
                                let mu = m as usize;
                                let va = key.0[k];
                                let vb = key.0[mu];
                                if unpack_tone(va) == unpack_tone(vb) {
                                    if unpack_role(va) == unpack_role(vb) {
                                        amp = amp.mul(omega);
                                    } else {
                                        swaps[n_swaps] = (k, mu);
                                        n_swaps += 1;
                                    }
                                }
                            }
                        }
                    }
                }
                i = j;
            }

            let total_branches = 1usize << n_swaps;
            for mask in 0..total_branches {
                let mut work = key.0;
                let mut b_amp = amp;
                for b in 0..n_swaps {
                    if (mask & (1 << b)) != 0 {
                        let (ia, ib) = swaps[b];
                        let va = work[ia];
                        let vb = work[ib];
                        let ra = va & 15;
                        let rb = vb & 15;
                        work[ia] = (va & !15) | rb;
                        work[ib] = (vb & !15) | ra;
                        b_amp = b_amp.mul(m_swap);
                    } else {
                        b_amp = b_amp.mul(m_keep);
                    }
                }
                out.add(FockKey::from_unsorted(work, n), b_amp);
            }
        }
        out
    }

    fn apply_stream(
        &mut self,
        st: &FockState,
        dag: bool,
        cavity_reflect: bool,
        max_radius: usize,
    ) -> FockState {
        let n = st.n_vibes;
        let mut out = FockState::new(n, st.amps.len());
        out.pruned_norm_sq = st.pruned_norm_sq;

        for (&key, &amp) in &st.amps {
            let mut work = [0u32; 6];
            for k in 0..n {
                let v = key.0[k];
                let d = unpack_dock(v);
                let s = unpack_slot(v);
                let eff_slot = if dag { self.geom.opp[s] } else { s };
                let next_dock = self.tiling.transport_neighbor(d, eff_slot);
                if cavity_reflect && self.tiling.length(next_dock) > max_radius {
                    work[k] = (v & !(31u32 << 5)) | ((self.geom.opp[s] as u32) << 5);
                } else {
                    work[k] = (next_dock << 10) | (v & 1023);
                }
            }
            out.add(FockKey::from_unsorted(work, n), amp);
        }
        out
    }

    fn step(
        &mut self,
        st: &FockState,
        eps: f64,
        cavity_reflect: bool,
        max_radius: usize,
        phi_sign: i32,
    ) -> FockState {
        let s1 = self.apply_phi_odd(st, false, phi_sign);
        let s2 = self.apply_half_coin_d(&s1, false);
        let s3 = self.apply_bounce_k(&s2);
        let s4 = self.apply_mpair(&s3, false);
        let s5 = self.apply_meet(&s4, false);
        let s6 = self.apply_half_coin_d(&s5, false);
        let s7 = self.apply_phi_odd(&s6, false, phi_sign);
        let s8 = self.apply_stream(&s7, false, cavity_reflect, max_radius);
        s8.compact(eps)
    }

    fn step_adjoint(
        &mut self,
        st: &FockState,
        eps: f64,
        cavity_reflect: bool,
        max_radius: usize,
        phi_sign: i32,
    ) -> FockState {
        let s1 = self.apply_stream(st, true, cavity_reflect, max_radius);
        let s2 = self.apply_phi_odd(&s1, true, phi_sign);
        let s3 = self.apply_half_coin_d(&s2, true);
        let s4 = self.apply_meet(&s3, true);
        let s5 = self.apply_mpair(&s4, true);
        let s6 = self.apply_bounce_k(&s5);
        let s7 = self.apply_half_coin_d(&s6, true);
        let s8 = self.apply_phi_odd(&s7, true, phi_sign);
        s8.compact(eps)
    }

    fn charge_conjugate(&self, st: &FockState) -> FockState {
        let n = st.n_vibes;
        let mut out = FockState::new(n, st.amps.len());
        out.pruned_norm_sq = st.pruned_norm_sq;
        for (&key, &amp) in &st.amps {
            let mut work = [0u32; 6];
            for k in 0..n {
                work[k] = key.0[k] ^ 16;
            }
            out.add(FockKey::from_unsorted(work, n), amp);
        }
        out
    }

    fn measure(&self, st: &FockState, core_radius: usize) -> (f64, f64, f64, f64, Vec<f64>) {
        let n = st.n_vibes;
        let mut norm_sq = 0.0;
        let mut charge_q = 0.0;
        let mut origin_ret = 0.0;
        let mut core_pers = 0.0;
        let mut shells: Vec<f64> = Vec::new();

        for (key, amp) in &st.amps {
            let p = amp.norm_sq();
            if p == 0.0 {
                continue;
            }
            norm_sq += p;
            let mut q = 0i32;
            let mut all_orig = true;
            let mut all_core = true;
            for k in 0..n {
                let v = key.0[k];
                let d = unpack_dock(v);
                let r = self.tiling.length(d);
                if shells.len() <= r {
                    shells.resize(r + 1, 0.0);
                }
                shells[r] += p / (n as f64);
                q += unpack_tone(v) as i32;
                if d != 0 {
                    all_orig = false;
                }
                if r > core_radius {
                    all_core = false;
                }
            }
            charge_q += p * (q as f64);
            if all_orig {
                origin_ret += p;
            }
            if all_core {
                core_pers += p;
            }
        }
        (norm_sq, charge_q, origin_ret, core_pers, shells)
    }

    fn find_chiral_4_witness(&mut self) -> ([(u32, usize, i8, u8); 4], [(u32, usize, i8, u8); 4], usize, usize) {
        let tone_pats: [[i8; 4]; 2] = [[1, 1, 1, -1], [1, 1, 1, 1]];
        for tones in &tone_pats {
            for l0 in 0..12 {
                let s0 = self.geom.lines[l0][0];
                let s0_opp = self.geom.lines[l0][1];
                for l1 in (l0 + 1)..12 {
                    let s1 = self.geom.lines[l1][0];
                    for l2 in (l1 + 1)..12 {
                        let s2 = self.geom.lines[l2][0];
                        for l3 in (l2 + 1)..12 {
                            let s3 = self.geom.lines[l3][0];
                            let c0 = ((s0 as u32) << 1) | (if tones[0] < 0 { 1 } else { 0 });
                            let c0_opp = ((s0_opp as u32) << 1) | (if tones[0] < 0 { 1 } else { 0 });
                            let c1 = ((s1 as u32) << 1) | (if tones[1] < 0 { 1 } else { 0 });
                            let c2 = ((s2 as u32) << 1) | (if tones[2] < 0 { 1 } else { 0 });
                            let c3 = ((s3 as u32) << 1) | (if tones[3] < 0 { 1 } else { 0 });
                            if self.geom.chiral4_sign(c0, c1, c2, c3) == 1
                                && self.geom.chiral4_sign(c0_opp, c1, c2, c3) == 0
                            {
                                let va = [
                                    (0, s0, tones[0], 0),
                                    (0, s1, tones[1], 1),
                                    (0, s2, tones[2], 2),
                                    (0, s3, tones[3], 3),
                                ];
                                let vb = [
                                    (0, s0_opp, tones[0], 0),
                                    (0, s1, tones[1], 1),
                                    (0, s2, tones[2], 2),
                                    (0, s3, tones[3], 3),
                                ];
                                return (va, vb, s0, s0_opp);
                            }
                        }
                    }
                }
            }
        }
        panic!("no chiral 4-vibe witness found");
    }

    // Live 4-body D o Phi_odd scattering + effective 4-state classical open-pump Markov chain
    // driven by live bare-U routing probability p_fav (aligned identically with Lean `tChiral4`
    // and TS `BareUFastEngine.runChiralValueArrow3434`, NOT `beats` of full quantum bare U).
    fn run_chiral_pump_c_odd(&mut self, beats: usize, phi_sign: i32) -> (f64, f64, [f64; 4]) {
        let (va, vb, slot_a, slot_b) = self.find_chiral_4_witness();
        let inv_s2 = 1.0 / 2.0f64.sqrt();
        let mut psi_p = FockState::new(4, 4);
        let mut ka = [0u32; 6];
        let mut kb = [0u32; 6];
        for i in 0..4 {
            ka[i] = pack_vibe(va[i].0, va[i].1, va[i].2, va[i].3);
            kb[i] = pack_vibe(vb[i].0, vb[i].1, vb[i].2, vb[i].3);
        }
        psi_p.add(FockKey::from_unsorted(ka, 4), C64::new(inv_s2, 0.0));
        psi_p.add(FockKey::from_unsorted(kb, 4), C64::new(inv_s2, 0.0));
        let psi_m = self.charge_conjugate(&psi_p);

        let eval_jc = |st: &FockState| -> f64 {
            let mut acc = 0.0;
            for (k, amp) in &st.amps {
                let p = amp.norm_sq();
                let mut q = 0i32;
                let mut s_pos = 0i32;
                for idx in 0..4 {
                    let v = k.0[idx];
                    q += unpack_tone(v) as i32;
                    let sl = unpack_slot(v);
                    if sl == slot_a {
                        s_pos += 1;
                    } else if sl == slot_b {
                        s_pos -= 1;
                    }
                }
                acc += p * ((-q * s_pos) as f64);
            }
            acc
        };

        let phi_p = self.apply_phi_odd(&psi_p, false, phi_sign);
        let out_p = self.apply_half_coin_d(&phi_p, false);
        let phi_m = self.apply_phi_odd(&psi_m, false, phi_sign);
        let out_m = self.apply_half_coin_d(&phi_m, false);
        let scatter_jc = 0.5 * (eval_jc(&out_p) + eval_jc(&out_m));

        let mut p_fav = 0.0;
        for (k, amp) in &out_p.amps {
            let p = amp.norm_sq();
            for idx in 0..4 {
                if unpack_slot(k.0[idx]) == slot_b {
                    p_fav += p;
                    break;
                }
            }
        }
        let q_fav = 1.0 - p_fav;
        let mut dist = [0.25f64; 4];
        let mut sum_j = 0.0;
        for _ in 0..beats {
            let nxt = [
                (dist[1] + dist[2] + dist[3]) * p_fav,
                dist[0] * p_fav,
                (dist[0] + dist[1] + dist[3]) * q_fav,
                dist[2] * q_fav,
            ];
            dist = nxt;
            sum_j += dist[0] + dist[1] - dist[2] - dist[3];
        }
        (scatter_jc, sum_j / (beats.max(1) as f64), dist)
    }

    fn build_default_seed(&self, n_vibes: usize) -> FockState {
        let [l0a, l0b] = self.geom.lines[0];
        let [l1a, _] = self.geom.lines[1];
        let [l2a, _] = self.geom.lines[2];
        let [l4a, _] = self.geom.lines[4];
        let [l5a, _] = self.geom.lines[5];
        let [l6a, _] = self.geom.lines[6];
        match n_vibes {
            1 => FockState::single_basis(&[(0, l0a, 1, 0)]),
            2 => FockState::single_basis(&[(0, l0a, 1, 0), (0, l0b, 1, 0)]),
            3 => FockState::single_basis(&[(0, l0a, 1, 0), (0, l0b, -1, 1), (0, l1a, 1, 4)]),
            4 => FockState::single_basis(&[
                (0, l0a, 1, 0),
                (0, l1a, 1, 1),
                (0, l2a, 1, 2),
                (0, l4a, -1, 3),
            ]),
            5 => FockState::single_basis(&[
                (0, l0a, 1, 0),
                (0, l1a, 1, 1),
                (0, l2a, 1, 2),
                (0, l4a, -1, 3),
                (0, l5a, 1, 4),
            ]),
            6 => FockState::single_basis(&[
                (0, l0a, 1, 0),
                (0, l1a, 1, 1),
                (0, l2a, 1, 2),
                (0, l4a, -1, 3),
                (0, l5a, 1, 4),
                (0, l6a, -1, 5),
            ]),
            _ => panic!("--vibes must be in 1..=6"),
        }
    }
}

fn format_shells_json(shells: &[f64]) -> String {
    let parts: Vec<String> = shells.iter().map(|v| format!("{:.8}", v)).collect();
    format!("[{}]", parts.join(", "))
}

fn print_telemetry_json(
    mode: &str,
    vibes: usize,
    beats: usize,
    eps: f64,
    states: usize,
    norm_err: f64,
    pruned_norm_sq: f64,
    charge_q: f64,
    origin_return: f64,
    core_persistence: f64,
    c_odd_current: f64,
    shells: &[f64],
    elapsed_ms: f64,
) {
    println!(
        "{{\"mode\":\"{}\",\"vibes\":{},\"beats\":{},\"eps\":{:.6e},\"states\":{},\"norm_err\":{:.6e},\"pruned_norm_sq\":{:.6e},\"charge_q\":{:.6},\"origin_return\":{:.8},\"core_persistence\":{:.8},\"c_odd_current\":{:.8},\"shell_distribution\":{},\"elapsed_ms\":{:.3}}}",
        mode,
        vibes,
        beats,
        eps,
        states,
        norm_err,
        pruned_norm_sq,
        charge_q,
        origin_return,
        core_persistence,
        c_odd_current,
        format_shells_json(shells),
        elapsed_ms
    );
}

fn run_self_test() {
    let t0 = Instant::now();
    let mut engine = BareUEngine::new();

    // 1. Exact {3,4,3,4} B_3 shells & O^+(4,1; Z[sqrt(2)]) B_2 transport cross-check
    let shells_b3 = engine.tiling.count_ball_shells(3);
    assert_eq!(shells_b3, vec![1, 24, 456, 8376], "B_3 shell mismatch");
    let (b2_docks, b2_edges, b2_mm) = verify_o41_transport_b2(&engine.geom, &mut engine.tiling);
    assert_eq!(b2_docks, 481);
    assert_eq!(b2_mm, 0, "O^+(4,1) transport mismatch");

    // 2. Exact unitarity (< 1e-12), reversibility (U^dag U = I) & Q conservation across n = 1..4
    let mut max_norm_err = 0.0f64;
    let mut max_rev_err = 0.0f64;
    let mut max_q_err = 0.0f64;
    let expected_q = [1.0, 2.0, 1.0, 2.0];
    for n in 1..=4 {
        let st0 = engine.build_default_seed(n);
        let st1 = engine.step(&st0, 0.0, false, 64, 1);
        let (n1, q1, _, _, _) = engine.measure(&st1, 0);
        max_norm_err = max_norm_err.max((n1 - 1.0).abs());
        max_q_err = max_q_err.max((q1 - expected_q[n - 1]).abs());
        let back = engine.step_adjoint(&st1, 0.0, false, 64, 1);
        max_rev_err = max_rev_err.max(back.l2_diff(&st0));
    }
    assert!(max_norm_err < 1e-12, "unitarity failed: {}", max_norm_err);
    assert!(max_rev_err < 1e-12, "reversibility failed: {}", max_rev_err);
    assert!(max_q_err < 1e-12, "Q conservation failed: {}", max_q_err);

    // 3. Exact t = 0..12 parity checkpoints (matching TS BareUFastEngine to < 1e-12):
    //    - n=1 lone vibe t=0..12 exact origin return
    let mut s1 = engine.build_default_seed(1);
    let mut n1_orig = vec![1.0f64];
    for _ in 1..=12 {
        s1 = engine.step(&s1, 0.0, false, 64, 1);
        let (nsq, _, oret, _, _) = engine.measure(&s1, 0);
        assert!((nsq - 1.0).abs() < 1e-12);
        n1_orig.push(oret);
    }
    assert!((n1_orig[2] - 0.75).abs() < 1e-12);

    //    - n=4 dock-0 bare U t=0..4 exact origin return (c_0(2) = (3/4)^4 = 81/256 = 0.31640625)
    let mut s4_ex = engine.build_default_seed(4);
    let mut n4_orig = vec![1.0f64];
    for _ in 1..=4 {
        s4_ex = engine.step(&s4_ex, 0.0, false, 64, 1);
        let (nsq, _, oret, _, _) = engine.measure(&s4_ex, 0);
        assert!((nsq - 1.0).abs() < 1e-12);
        n4_orig.push(oret);
    }
    assert!((n4_orig[2] - (81.0 / 256.0)).abs() < 1e-12);
    assert!(n4_orig[4] < 0.07);

    //    - Effective 4-state chiral pump parity (aligned to Lean tChiral4): Phi_odd OFF = 0, +chi = +1.5 / +0.75, -chi exact flip
    let (sc0, cm0, _) = engine.run_chiral_pump_c_odd(60, 0);
    let (sc_p, cm_p, _) = engine.run_chiral_pump_c_odd(60, 1);
    let (sc_m, cm_m, _) = engine.run_chiral_pump_c_odd(60, -1);
    assert!(sc0.abs() < 1e-13 && cm0.abs() < 1e-13);
    assert!((sc_p - 1.5).abs() < 1e-12 && (sc_p + sc_m).abs() < 1e-13);
    assert!((cm_p - 0.75).abs() < 1e-12 && (cm_p + cm_m).abs() < 1e-13);

    // 4. Fast n = 4, t = 20 multi-body run (eps = 1e-3 compressed frontier on true {3,4,3,4})
    let t_run = Instant::now();
    let mut s4_long = engine.build_default_seed(4);
    for _ in 1..=20 {
        s4_long = engine.step(&s4_long, 1e-3, false, 64, 1);
    }
    let (n_long, q_long, orig_long, core_long, shells_long) = engine.measure(&s4_long, 2);
    let long_ms = t_run.elapsed().as_secs_f64() * 1000.0;
    assert!((n_long + s4_long.pruned_norm_sq - 1.0).abs() < 1e-12);
    assert!((q_long / n_long - 2.0).abs() < 1e-10);

    let total_ms = t0.elapsed().as_secs_f64() * 1000.0;
    println!(
        "{{\"self_test\":\"PASS\",\"b3_shells\":[1,24,456,8376],\"b2_o41_edges\":{},\"b2_o41_mismatches\":{},\"max_norm_err\":{:.3e},\"max_rev_err\":{:.3e},\"max_q_err\":{:.3e},\"n1_origin_t12\":{:.8},\"n4_origin_t2\":{:.8},\"n4_origin_t4\":{:.8},\"chiral_scatter\":{:.6},\"chiral_cycle_mean_60\":{:.6},\"n4_t20_run\":{{\"states\":{},\"norm_sq\":{:.6},\"pruned_norm_sq\":{:.6},\"origin_return\":{:.8},\"core_b2\":{:.8},\"shells\":{},\"elapsed_ms\":{:.3}}},\"total_elapsed_ms\":{:.3}}}",
        b2_edges,
        b2_mm,
        max_norm_err,
        max_rev_err,
        max_q_err,
        n1_orig[12],
        n4_orig[2],
        n4_orig[4],
        sc_p,
        cm_p,
        s4_long.amps.len(),
        n_long,
        s4_long.pruned_norm_sq,
        orig_long,
        core_long,
        format_shells_json(&shells_long),
        long_ms,
        total_ms
    );
}

fn main() {
    let args: Vec<String> = env::args().skip(1).collect();
    let mut self_test = false;
    let mut vibes = 4usize;
    let mut beats = 12usize;
    let mut eps = 0.0f64;
    let mut mode = SimMode::Bare;
    let mut cavity_radius = 1usize;

    for arg in &args {
        if arg == "--self-test" {
            self_test = true;
        } else if let Some(v) = arg.strip_prefix("--vibes=") {
            vibes = v.parse().expect("invalid --vibes");
        } else if let Some(v) = arg.strip_prefix("--beats=") {
            beats = v.parse().expect("invalid --beats");
        } else if let Some(v) = arg.strip_prefix("--eps=") {
            eps = v.parse().expect("invalid --eps");
        } else if let Some(v) = arg.strip_prefix("--cavity-radius=") {
            cavity_radius = v.parse().expect("invalid --cavity-radius");
        } else if let Some(v) = arg.strip_prefix("--mode=") {
            mode = match v {
                "bare" => SimMode::Bare,
                "cavity" => SimMode::Cavity,
                "chiral-pump" => SimMode::ChiralPump,
                _ => panic!("invalid --mode (expected bare|cavity|chiral-pump)"),
            };
        }
    }

    if self_test {
        run_self_test();
        return;
    }

    let t0 = Instant::now();
    let mut engine = BareUEngine::new();

    match mode {
        SimMode::ChiralPump => {
            let (_scatter, cm, dist) = engine.run_chiral_pump_c_odd(beats, 1);
            let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
            let core_mass = dist[0] + dist[2];
            let sink_mass = dist[1] + dist[3];
            print_telemetry_json(
                "chiral-pump",
                4,
                beats,
                eps,
                4,
                ((core_mass + sink_mass) - 1.0).abs(),
                0.0,
                0.0,
                dist[0],
                core_mass,
                cm,
                &[core_mass, sink_mass],
                elapsed_ms,
            );
        }
        SimMode::Bare | SimMode::Cavity => {
            let cav = mode == SimMode::Cavity;
            let mut st = engine.build_default_seed(vibes);
            for _ in 0..beats {
                st = engine.step(&st, eps, cav, cavity_radius, 1);
            }
            let (nsq, q, orig, core, shells) = engine.measure(&st, if cav { cavity_radius } else { 1 });
            let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
            print_telemetry_json(
                if cav { "cavity" } else { "bare" },
                vibes,
                beats,
                eps,
                st.amps.len(),
                (nsq - 1.0).abs(),
                st.pruned_norm_sq,
                q,
                orig,
                core,
                0.0,
                &shells,
                elapsed_ms,
            );
        }
    }
}
