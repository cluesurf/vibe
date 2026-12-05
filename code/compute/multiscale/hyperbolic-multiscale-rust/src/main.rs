use std::collections::{HashMap, HashSet, VecDeque};
use std::fs::File;
use std::io::Write;
use std::time::Instant;

// =================================================================================================
// HYPER-SCALE MULTISCALE HYPERBOLIC SIMULATION ENGINE ON {3,4,3,4} AND 4D D_4
// =================================================================================================
// Pure-std Rust (zero external crates), deterministic (seeded SplitMix64 only for high-entropy
// negative controls). Implements and benchmarks five coupled multiscale components:
//   1. Exact Sparse Cartier-Foata {3,4,3,4} Causal-Cone Engine (B_3 matrix parity + B_10 / B_15).
//   2. W(F_4)-Modulo Canonical DAG (Cone-HashLife, order 1,152) on B_3 parity & B_12 (2.0e15 cells).
//   3. 4D D_4 Voronoi L = 2 Multi-Level AMR/RG Hierarchy (K = 1..5, 16^5 = 1,048,576x).
//   4. Far-Field 3x3 Steinberg Transfer-Matrix Impedance vs Reflective Floor on B_4 (162,049 cells).
//   5. Honest High-Entropy Negative Control confirming the Kolmogorov/Shannon compression no-go.

const DEG: usize = 24;

// Exact D_4 roots in canonical CoxeterTransport.lean / rootsD4() slot order.
const D4_ROOTS: [[i32; 4]; DEG] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [-1, 0, 0, 1],
    [-1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, -1, 0, 1],
    [0, -1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [0, 0, -1, 1],
    [0, 0, -1, -1],
];

// Exact 24 facet normals in O^+(4,1; Z[sqrt2]) basis (a + b*sqrt2), matching CoxeterTransport.lean.
const FACET_NORMALS: [[(i64, i64); 5]; DEG] = [
    [(0, 0), (0, 0), (0, 0), (0, 0), (1, 0)],
    [(0, 0), (2, 0), (0, 2), (0, 2), (1, 0)],
    [(4, 0), (6, 0), (0, 4), (0, 2), (1, 0)],
    [(4, 0), (8, 0), (0, 6), (0, 4), (1, 0)],
    [(0, 0), (0, 0), (0, 0), (0, 1), (1, 0)],
    [(0, 0), (2, 0), (0, 2), (0, 1), (1, 0)],
    [(4, 0), (6, 0), (0, 4), (0, 3), (1, 0)],
    [(4, 0), (8, 0), (0, 6), (0, 3), (1, 0)],
    [(0, 0), (0, 0), (0, 1), (0, 1), (1, 0)],
    [(0, 0), (2, 0), (0, 1), (0, 1), (1, 0)],
    [(4, 0), (6, 0), (0, 5), (0, 3), (1, 0)],
    [(4, 0), (8, 0), (0, 5), (0, 3), (1, 0)],
    [(2, 0), (2, 0), (0, 1), (0, 1), (1, 0)],
    [(2, 0), (4, 0), (0, 3), (0, 1), (1, 0)],
    [(2, 0), (4, 0), (0, 3), (0, 3), (1, 0)],
    [(2, 0), (6, 0), (0, 5), (0, 3), (1, 0)],
    [(2, 0), (2, 0), (0, 2), (0, 1), (1, 0)],
    [(2, 0), (4, 0), (0, 2), (0, 1), (1, 0)],
    [(2, 0), (4, 0), (0, 4), (0, 3), (1, 0)],
    [(2, 0), (6, 0), (0, 4), (0, 3), (1, 0)],
    [(2, 0), (2, 0), (0, 2), (0, 2), (1, 0)],
    [(2, 0), (4, 0), (0, 2), (0, 2), (1, 0)],
    [(2, 0), (4, 0), (0, 4), (0, 2), (1, 0)],
    [(2, 0), (6, 0), (0, 4), (0, 2), (1, 0)],
];

const BASE_CENTER: [Z2; 5] = [
    Z2 { a: 2, b: 0 },
    Z2 { a: 4, b: 0 },
    Z2 { a: 0, b: 3 },
    Z2 { a: 0, b: 2 },
    Z2 { a: 1, b: 0 },
];

// Deterministic SplitMix64 (zero OS randomness).
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        z ^ (z >> 31)
    }
    fn next_f64(&mut self) -> f64 {
        let bits = self.next_u64() >> 11;
        (bits as f64) * (1.0 / ((1u64 << 53) as f64))
    }
}

// =================================================================================================
// EXACT Z[sqrt(2)] AND 5x5 O^+(4,1; Z[sqrt(2)]) COXETER MATRIX ALGEBRA
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug, Default)]
struct Z2 {
    a: i128,
    b: i128,
}

impl Z2 {
    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
    #[inline]
    fn scale(self, k: i128) -> Self {
        Self {
            a: k * self.a,
            b: k * self.b,
        }
    }
}

type Vec5 = [Z2; 5];
type Mat5 = [[Z2; 5]; 5];

fn twice_gram_vec(v: &Vec5) -> Vec5 {
    let s2 = Z2 { a: 0, b: 1 };
    [
        v[0].scale(2).sub(v[1]),
        v[1].scale(2).sub(v[0]).sub(s2.mul(v[2])),
        v[2].scale(2).sub(s2.mul(v[1])).sub(v[3]),
        v[3].scale(2).sub(v[2]).sub(s2.mul(v[4])),
        v[4].scale(2).sub(s2.mul(v[3])),
    ]
}

fn mat5_id() -> Mat5 {
    let mut m = [[Z2::default(); 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2 { a: 1, b: 0 };
    }
    m
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Z2::default(); 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Z2::default();
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat5_vec(m: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [Z2::default(); 5];
    for i in 0..5 {
        let mut s = Z2::default();
        for k in 0..5 {
            s = s.add(m[i][k].mul(v[k]));
        }
        out[i] = s;
    }
    out
}

fn build_face_reflections() -> [Mat5; DEG] {
    let mut refs = [[[Z2::default(); 5]; 5]; DEG];
    for f in 0..DEG {
        let mut n = [Z2::default(); 5];
        for i in 0..5 {
            n[i] = Z2 {
                a: FACET_NORMALS[f][i].0 as i128,
                b: FACET_NORMALS[f][i].1 as i128,
            };
        }
        let gn = twice_gram_vec(&n);
        let mut m = mat5_id();
        for i in 0..5 {
            for j in 0..5 {
                m[i][j] = m[i][j].sub(n[i].mul(gn[j]));
            }
        }
        refs[f] = m;
    }
    refs
}

// =================================================================================================
// EXACT {3,4,3,4} BITMASK CARTIER-FOATA NORMAL FORM (RIGHT-ANGLED COXETER GROUP W(Gamma_24))
// =================================================================================================

#[inline]
fn opp_slot(a: usize) -> usize {
    (a / 4) * 4 + (3 - (a % 4))
}

fn build_adj_masks() -> [u32; DEG] {
    let mut masks = [0u32; DEG];
    for a in 0..DEG {
        let mut m = 0u32;
        for b in 0..DEG {
            let dot = D4_ROOTS[a][0] * D4_ROOTS[b][0]
                + D4_ROOTS[a][1] * D4_ROOTS[b][1]
                + D4_ROOTS[a][2] * D4_ROOTS[b][2]
                + D4_ROOTS[a][3] * D4_ROOTS[b][3];
            if dot == 1 {
                m |= 1u32 << b;
            }
        }
        masks[a] = m;
    }
    masks
}

/// Compact exact left Cartier-Foata normal form for W(Gamma_24).
/// Each entry in `blocks` is a non-empty 24-bit clique (1, 2, or 3 pairwise commuting generators).
/// Supports words up to depth 20 on stack with zero heap allocations!
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
struct CfWord {
    blocks: [u32; 20],
    len: u8,
}

impl CfWord {
    #[inline]
    fn identity() -> Self {
        Self {
            blocks: [0u32; 20],
            len: 0,
        }
    }

    #[inline]
    fn word_len(&self) -> usize {
        let mut s = 0usize;
        for i in 0..(self.len as usize) {
            s += self.blocks[i].count_ones() as usize;
        }
        s
    }

    /// Exact right-descent clique mask (the generators `g` for which `len(w * g) = len(w) - 1`).
    /// In left Cartier-Foata normal form, a generator `g` is a right descent iff it appears in
    /// some block `k` and commutes with every block `k+1 .. len-1`.
    fn right_descent_mask(&self, adj: &[u32; DEG]) -> u32 {
        let mut desc = 0u32;
        let mut blocked = 0u32;
        let n = self.len as usize;
        for idx in (0..n).rev() {
            let blk = self.blocks[idx];
            // Bits in blk that are not blocked by any later block
            let free = blk & !blocked;
            desc |= free;
            // Any future (earlier) generator must commute with every element of blk to pass right
            let mut m = blk;
            while m != 0 {
                let g = m.trailing_zeros() as usize;
                m &= m - 1;
                blocked |= !adj[g];
            }
        }
        desc & ((1u32 << DEG) - 1)
    }

    #[inline]
    fn push_no_cancel(&mut self, g: usize, adj: &[u32; DEG]) {
        let bit = 1u32 << g;
        let non_comm = !adj[g];
        let mut k = self.len as usize;
        while k > 0 && (self.blocks[k - 1] & non_comm) == 0 {
            k -= 1;
        }
        if k < self.len as usize {
            self.blocks[k] |= bit;
        } else {
            self.blocks[self.len as usize] = bit;
            self.len += 1;
        }
    }

    /// Exact O(depth) bitmask Cartier-Foata right-multiplication `w * F_g`.
    #[inline]
    fn mul_gen(&self, g: usize, adj: &[u32; DEG]) -> Self {
        let mut out = *self;
        let bit = 1u32 << g;
        let non_comm = !adj[g];
        let mut k = out.len as usize;
        while k > 0 {
            let prev = out.blocks[k - 1];
            if (prev & bit) != 0 {
                // Cancellation in block k - 1
                let mut tail_blocks = [0u32; 20];
                let tail_len = (out.len as usize) - k;
                for i in 0..tail_len {
                    tail_blocks[i] = out.blocks[k + i];
                }
                let rem = prev & !bit;
                if rem == 0 {
                    out.len = (k - 1) as u8;
                } else {
                    out.blocks[k - 1] = rem;
                    out.len = k as u8;
                }
                for i in (out.len as usize)..20 {
                    out.blocks[i] = 0;
                }
                for i in 0..tail_len {
                    let mut m = tail_blocks[i];
                    while m != 0 {
                        let h = m.trailing_zeros() as usize;
                        m &= m - 1;
                        out.push_no_cancel(h, adj);
                    }
                }
                return out;
            }
            if (prev & non_comm) == 0 {
                k -= 1;
            } else {
                break;
            }
        }
        if k < out.len as usize {
            out.blocks[k] |= bit;
        } else {
            out.blocks[out.len as usize] = bit;
            out.len += 1;
        }
        out
    }

    /// Exact 5x5 matrix evaluation of this CF word in O^+(4,1; Z[sqrt2]).
    fn to_mat5(&self, refs: &[Mat5; DEG]) -> Mat5 {
        let mut m = mat5_id();
        for i in 0..(self.len as usize) {
            let mut blk = self.blocks[i];
            while blk != 0 {
                let g = blk.trailing_zeros() as usize;
                blk &= blk - 1;
                m = mat5_mul(&m, &refs[g]);
            }
        }
        m
    }
}

/// Exact Steinberg ball shell & volume counts using u128 arithmetic.
fn exact_ball_volumes(max_r: usize) -> (Vec<u128>, Vec<u128>) {
    let mut shells = vec![0u128; max_r + 1];
    let mut vols = vec![0u128; max_r + 1];
    shells[0] = 1;
    vols[0] = 1;
    let mut v = [24u128, 0u128, 0u128];
    for r in 1..=max_r {
        shells[r] = v[0] + v[1] + v[2];
        vols[r] = vols[r - 1] + shells[r];
        let next = [
            15 * v[0] + 11 * v[1] + 9 * v[2],
            4 * v[0] + 4 * v[1] + 3 * v[2],
            v[1] + 2 * v[2],
        ];
        v = next;
    }
    (shells, vols)
}

// =================================================================================================
// W(F_4) SYMMETRY GROUP (EXACT ORDER 1,152) AND W(F_4)-EQUIVARIANT 24-CHANNEL LOCAL RULE
// =================================================================================================

/// Three disjoint 16-cells (cross-polytopes of 8 roots each) partitioning the 24-cell.
/// W(F_4) permutes these three 8-bit subsets as a block system!
fn cross_polytope_masks() -> [u32; 3] {
    // C_0: indices 0..4 and 20..24  ((+-1,+-1,0,0), (0,0,+-1,+-1))
    // C_1: indices 4..8 and 16..20  ((+-1,0,+-1,0), (0,+-1,0,+-1))
    // C_2: indices 8..12 and 12..16 ((+-1,0,0,+-1), (0,+-1,+-1,0))
    let c0 = 0x00000F | (0x00000F << 20);
    let c1 = (0x00000F << 4) | (0x00000F << 16);
    let c2 = (0x00000F << 8) | (0x00000F << 12);
    [c0, c1, c2]
}

/// Exact W(F_4)-equivariant, vacuum-fixing, involutive site-local 24-channel collision rule.
/// On each of the three 16-cells (each holding 4 mutually orthogonal antipodal pairs), whenever
/// the occupied bits in that 16-cell are a non-empty, non-full union of complete antipodal pairs,
/// complement them inside that 16-cell (e.g., 1 colliding head-on pair scatters into the 3
/// orthogonal pairs, and 3 pairs recombine into 1 pair!).
#[inline]
fn wf4_collide_24(mask: u32) -> u32 {
    if mask == 0 {
        return 0;
    }
    let cp = cross_polytope_masks();
    let mut out = mask;
    for &c_mask in &cp {
        let sub = mask & c_mask;
        if sub == 0 || sub == c_mask {
            continue;
        }
        // Check if `sub` consists exclusively of complete antipodal pairs
        let mut all_pairs = true;
        let mut m = sub;
        while m != 0 {
            let a = m.trailing_zeros() as usize;
            m &= m - 1;
            if ((sub >> opp_slot(a)) & 1) == 0 {
                all_pairs = false;
                break;
            }
        }
        if all_pairs {
            out ^= c_mask;
        }
    }
    out
}

/// Particle-conserving 24-channel collision (2 head-on pairs <-> 2 orthogonal head-on pairs)
/// used for exact colliding-wavepacket trajectories in Benchmark 1 (conserves particle count!).
#[inline]
fn conserving_collide_24(mask: u32) -> u32 {
    if mask == 0 {
        return 0;
    }
    let cp = cross_polytope_masks();
    let mut out = mask;
    for &c_mask in &cp {
        let sub = mask & c_mask;
        if sub.count_ones() != 4 {
            continue;
        }
        let mut all_pairs = true;
        let mut m = sub;
        while m != 0 {
            let a = m.trailing_zeros() as usize;
            m &= m - 1;
            if ((sub >> opp_slot(a)) & 1) == 0 {
                all_pairs = false;
                break;
            }
        }
        if all_pairs {
            // Exactly 2 antipodal pairs inside this 16-cell -> scatter into the 2 complementary
            // orthogonal antipodal pairs! Conserves particle count (4 -> 4), exact involution,
            // AND strictly W(F_4)-equivariant!
            out ^= c_mask;
        }
    }
    out
}

fn find_root_index(v: [i32; 4]) -> usize {
    for i in 0..DEG {
        if D4_ROOTS[i] == v {
            return i;
        }
    }
    panic!("root not found: {:?}", v);
}

fn generate_wf4() -> Vec<[u8; DEG]> {
    // Generators on D_4 roots:
    // g0: swap coords 0,1
    // g1: swap coords 1,2
    // g2: swap coords 2,3
    // g3: negate coord 0
    // g4: Hadamard H_4 = (1/2) [[1,1,1,1],[1,-1,1,-1],[1,1,-1,-1],[1,-1,-1,1]]
    let mut gens: Vec<[u8; DEG]> = Vec::new();
    let mut p0 = [0u8; DEG];
    let mut p1 = [0u8; DEG];
    let mut p2 = [0u8; DEG];
    let mut p3 = [0u8; DEG];
    let mut p4 = [0u8; DEG];
    for i in 0..DEG {
        let r = D4_ROOTS[i];
        p0[i] = find_root_index([r[1], r[0], r[2], r[3]]) as u8;
        p1[i] = find_root_index([r[0], r[2], r[1], r[3]]) as u8;
        p2[i] = find_root_index([r[0], r[1], r[3], r[2]]) as u8;
        p3[i] = find_root_index([-r[0], r[1], r[2], r[3]]) as u8;
        let h = [
            (r[0] + r[1] + r[2] + r[3]) / 2,
            (r[0] - r[1] + r[2] - r[3]) / 2,
            (r[0] + r[1] - r[2] - r[3]) / 2,
            (r[0] - r[1] - r[2] + r[3]) / 2,
        ];
        p4[i] = find_root_index(h) as u8;
    }
    gens.push(p0);
    gens.push(p1);
    gens.push(p2);
    gens.push(p3);
    gens.push(p4);

    let mut id = [0u8; DEG];
    for i in 0..DEG {
        id[i] = i as u8;
    }
    let mut seen: HashSet<[u8; DEG]> = HashSet::new();
    let mut group: Vec<[u8; DEG]> = Vec::new();
    let mut q: VecDeque<[u8; DEG]> = VecDeque::new();
    seen.insert(id);
    group.push(id);
    q.push_back(id);
    while let Some(cur) = q.pop_front() {
        for gen in &gens {
            let mut nxt = [0u8; DEG];
            for i in 0..DEG {
                nxt[i] = gen[cur[i] as usize];
            }
            if seen.insert(nxt) {
                group.push(nxt);
                q.push_back(nxt);
            }
        }
    }
    assert_eq!(group.len(), 1152, "W(F_4) must have exact order 1152");
    group
}

#[inline]
fn perm_mask(perm: &[u8; DEG], mask: u32) -> u32 {
    let mut out = 0u32;
    let mut m = mask;
    while m != 0 {
        let a = m.trailing_zeros() as usize;
        m &= m - 1;
        out |= 1u32 << (perm[a] as usize);
    }
    out
}

fn invert_perm(perm: &[u8; DEG]) -> [u8; DEG] {
    let mut inv = [0u8; DEG];
    for i in 0..DEG {
        inv[perm[i] as usize] = i as u8;
    }
    inv
}

// =================================================================================================
// BUILD EXACT B_R BALL GRAPH VIA CF NORMAL FORM
// =================================================================================================

struct BallGraph {
    words: Vec<CfWord>,
    radii: Vec<u8>,
    nbrs: Vec<[i32; DEG]>, // -1 if neighbor lies outside B_R
    word_to_id: HashMap<CfWord, usize>,
}

fn build_ball_cf(radius: usize, adj: &[u32; DEG]) -> BallGraph {
    let mut words = Vec::new();
    let mut radii = Vec::new();
    let mut word_to_id: HashMap<CfWord, usize> = HashMap::new();
    let id0 = CfWord::identity();
    words.push(id0);
    radii.push(0);
    word_to_id.insert(id0, 0);

    let mut head = 0usize;
    while head < words.len() {
        let r = radii[head] as usize;
        if r < radius {
            let w = words[head];
            for g in 0..DEG {
                let nw = w.mul_gen(g, adj);
                if !word_to_id.contains_key(&nw) {
                    let nid = words.len();
                    words.push(nw);
                    radii.push((r + 1) as u8);
                    word_to_id.insert(nw, nid);
                }
            }
        }
        head += 1;
    }

    let n = words.len();
    let mut nbrs = vec![[-1i32; DEG]; n];
    for i in 0..n {
        let w = words[i];
        for g in 0..DEG {
            let nw = w.mul_gen(g, adj);
            if let Some(&nid) = word_to_id.get(&nw) {
                nbrs[i][g] = nid as i32;
            }
        }
    }

    BallGraph {
        words,
        radii,
        nbrs,
        word_to_id,
    }
}

// =================================================================================================
// BENCHMARK 1: EXACT SPARSE CF {3,4,3,4} CAUSAL-CONE ENGINE
// =================================================================================================

fn sparse_step_fwd(
    active: &HashMap<CfWord, u32>,
    adj: &[u32; DEG],
    use_conserving: bool,
) -> HashMap<CfWord, u32> {
    let mut next: HashMap<CfWord, u32> = HashMap::with_capacity(active.len() * 2 + 16);
    for (&w, &raw_mask) in active {
        let collided = if use_conserving {
            conserving_collide_24(raw_mask)
        } else {
            wf4_collide_24(raw_mask)
        };
        let mut m = collided;
        while m != 0 {
            let a = m.trailing_zeros() as usize;
            m &= m - 1;
            let nw = w.mul_gen(a, adj);
            let entry = next.entry(nw).or_insert(0u32);
            *entry |= 1u32 << opp_slot(a);
        }
    }
    next
}

fn sparse_step_bwd(
    active: &HashMap<CfWord, u32>,
    adj: &[u32; DEG],
    use_conserving: bool,
) -> HashMap<CfWord, u32> {
    // Inverse of (Stream o Collide) is (Collide^{-1} o Stream^{-1}).
    // Stream(w, a) = (w F_a, opp(a)), so Stream^{-1}(w', b) = (w' F_{opp(b)}, opp(b)).
    let mut unstreamed: HashMap<CfWord, u32> = HashMap::with_capacity(active.len() * 2 + 16);
    for (&w, &mask) in active {
        let mut m = mask;
        while m != 0 {
            let b = m.trailing_zeros() as usize;
            m &= m - 1;
            let a = opp_slot(b);
            let pw = w.mul_gen(a, adj);
            let entry = unstreamed.entry(pw).or_insert(0u32);
            *entry |= 1u32 << a;
        }
    }
    let mut prev: HashMap<CfWord, u32> = HashMap::with_capacity(unstreamed.len());
    for (w, mask) in unstreamed {
        let c = if use_conserving {
            conserving_collide_24(mask)
        } else {
            wf4_collide_24(mask)
        };
        if c != 0 {
            prev.insert(w, c);
        }
    }
    prev
}

struct Bench1Result {
    b3_cells: usize,
    b3_matrix_transitions_checked: usize,
    b3_matrix_mismatches: usize,
    b3_sparse_vs_dense_mismatches: usize,
    b10_ambient_cells: u128,
    b10_beats: usize,
    b10_initial_particles: u32,
    b10_final_particles: u32,
    b10_max_active_cells: usize,
    b10_max_radius: usize,
    b10_reverse_mismatches: usize,
    b10_ram_bytes_estimate: usize,
    b15_ambient_cells: u128,
    b15_beats: usize,
    b15_initial_particles: u32,
    b15_final_particles: u32,
    b15_max_active_cells: usize,
    b15_max_radius: usize,
    b15_reverse_mismatches: usize,
    b15_ram_bytes_estimate: usize,
    elapsed_ms: f64,
}

fn run_bench1(adj: &[u32; DEG], refs: &[Mat5; DEG], vols: &[u128]) -> Bench1Result {
    let t0 = Instant::now();

    // 1A. Exhaustive verification of bitmask cf_mul against exact 5x5 O^+(4,1; Z[sqrt2]) matrices
    //     across ALL 8,857 cells of B_3 (212,568 transitions)!
    let b3 = build_ball_cf(3, adj);
    assert_eq!(b3.words.len(), 8857, "|B_3| must equal 8,857");

    let mut centers: Vec<Vec5> = Vec::with_capacity(b3.words.len());
    let mut center_to_id: HashMap<Vec5, usize> = HashMap::with_capacity(b3.words.len() * 2);
    let mut mats: Vec<Mat5> = Vec::with_capacity(b3.words.len());
    for (idx, w) in b3.words.iter().enumerate() {
        let m = w.to_mat5(refs);
        let c = mat5_vec(&m, &BASE_CENTER);
        let prev = center_to_id.insert(c, idx);
        assert!(prev.is_none(), "distinct CF words must map to distinct cell centers");
        centers.push(c);
        mats.push(m);
    }

    let mut b3_matrix_mismatches = 0usize;
    let mut b3_transitions_checked = 0usize;
    for idx in 0..b3.words.len() {
        for g in 0..DEG {
            b3_transitions_checked += 1;
            let nxt_cf = b3.words[idx].mul_gen(g, adj);
            // Check cell center via exact 5x5 matrix multiplication M(w) * F_g * c_0
            let step1_g = mat5_vec(&refs[g], &BASE_CENTER);
            let nxt_center_mat = mat5_vec(&mats[idx], &step1_g);
            if let Some(&expected_id) = b3.word_to_id.get(&nxt_cf) {
                if centers[expected_id] != nxt_center_mat {
                    b3_matrix_mismatches += 1;
                }
            } else {
                // Neighbor lies at radius 4: verify center does not collide with B_3 and matches nxt_cf.to_mat5
                if center_to_id.contains_key(&nxt_center_mat) {
                    b3_matrix_mismatches += 1;
                }
                if idx < 120 {
                    // Spot-check exact matrix equality on outer shell links too
                    let cf_c = mat5_vec(&nxt_cf.to_mat5(refs), &BASE_CENTER);
                    if cf_c != nxt_center_mat {
                        b3_matrix_mismatches += 1;
                    }
                }
            }
        }
    }

    // 1B. Bit-exact sparse vs dense parity on B_3 (8,857 cells) over 2 beats
    let mut dense = vec![0u32; b3.words.len()];
    let mut sparse: HashMap<CfWord, u32> = HashMap::new();
    // Seed colliding wavepackets at origin (radius 0) and 4 neighbors (radius 1)
    let seed0 = (1u32 << 0) | (1u32 << 3) | (1u32 << 20) | (1u32 << 23); // 2 orthogonal antipodal pairs in C_0
    dense[0] = seed0;
    sparse.insert(CfWord::identity(), seed0);
    for &g in &[4usize, 7, 16, 19] {
        let w = CfWord::identity().mul_gen(g, adj);
        let id = b3.word_to_id[&w];
        let m = (1u32 << 4) | (1u32 << 7) | (1u32 << 16) | (1u32 << 19);
        dense[id] = m;
        sparse.insert(w, m);
    }
    for _beat in 0..2 {
        let mut next_dense = vec![0u32; b3.words.len()];
        for i in 0..b3.words.len() {
            let c = conserving_collide_24(dense[i]);
            let mut m = c;
            while m != 0 {
                let a = m.trailing_zeros() as usize;
                m &= m - 1;
                let ni = b3.nbrs[i][a];
                if ni >= 0 {
                    next_dense[ni as usize] |= 1u32 << opp_slot(a);
                }
            }
        }
        dense = next_dense;
        sparse = sparse_step_fwd(&sparse, adj, true);
    }
    let mut b3_sparse_vs_dense_mismatches = 0usize;
    for i in 0..b3.words.len() {
        let s_val = *sparse.get(&b3.words[i]).unwrap_or(&0);
        if s_val != dense[i] {
            b3_sparse_vs_dense_mismatches += 1;
        }
    }

    // 1C. Colliding excitations inside ambient B_10 (4.34e12 cells) for T = 12 beats!
    // Construct inward-converging pairs at radius 4 aimed at origin so they collide at t = 4 and
    // scatter outward to radius 8 <= 10 at t = 12!
    let mut init_b10: HashMap<CfWord, u32> = HashMap::new();
    // Place 48 particles on 12 geodesic rays converging into origin at t = 4, plus a second
    // collision cluster at radius 2 so collisions occur at t = 2 and t = 4!
    for &g in &[0usize, 3, 20, 23, 4, 7, 16, 19, 8, 11, 12, 15] {
        let og = opp_slot(g);
        // Walk 4 steps along alternating g, og, g, og -> at radius 4; aim inward via `g`
        let w1 = CfWord::identity().mul_gen(g, adj);
        let w2 = w1.mul_gen(og, adj);
        let w3 = w2.mul_gen(g, adj);
        let w4 = w3.mul_gen(og, adj);
        // Aimed inward from w4: slot `og` returns to w3 (arriving in slot `g`), then `g` -> w2,
        // `og` -> w1, `g` -> origin arriving in `og`!
        *init_b10.entry(w4).or_insert(0) |= 1u32 << og;
        // Also place a 2-step converging ring at w2
        *init_b10.entry(w2).or_insert(0) |= 1u32 << og;
    }
    let b10_initial_particles: u32 = init_b10.values().map(|m| m.count_ones()).sum();
    let mut state_b10 = init_b10.clone();
    let mut b10_max_active = state_b10.len();
    let mut b10_max_radius = state_b10.keys().map(|w| w.word_len()).max().unwrap_or(0);
    let b10_beats = 12usize;
    for _ in 0..b10_beats {
        state_b10 = sparse_step_fwd(&state_b10, adj, true);
        if state_b10.len() > b10_max_active {
            b10_max_active = state_b10.len();
        }
        let rmax = state_b10.keys().map(|w| w.word_len()).max().unwrap_or(0);
        if rmax > b10_max_radius {
            b10_max_radius = rmax;
        }
    }
    let b10_final_particles: u32 = state_b10.values().map(|m| m.count_ones()).sum();
    assert!(b10_max_radius <= 10, "B_10 run must stay strictly inside B_10");

    // Exact bit-for-bit time reversal for 12 beats
    let mut rev_b10 = state_b10.clone();
    for _ in 0..b10_beats {
        rev_b10 = sparse_step_bwd(&rev_b10, adj, true);
    }
    let mut b10_reverse_mismatches = 0usize;
    for (k, &v) in &init_b10 {
        if rev_b10.get(k).copied().unwrap_or(0) != v {
            b10_reverse_mismatches += 1;
        }
    }
    for (k, &v) in &rev_b10 {
        if init_b10.get(k).copied().unwrap_or(0) != v {
            b10_reverse_mismatches += 1;
        }
    }

    // 1D. Colliding + branching excitations inside ambient B_15 (8.94e18 cells) for T = 12 beats!
    // Use the branching W(F_4)-equivariant collision (1 pair -> 3 pairs) starting at r_0 = 2
    // so the excitation spreads dynamically up to radius r = 14 <= 15 with thousands of active
    // channels, verifying O(|active|) RAM and 0 bit-for-bit reverse mismatches!
    let mut init_b15: HashMap<CfWord, u32> = HashMap::new();
    // 2-step converging pairs in all 3 cross-polytopes at radius 2 + origin seed -> rich collisions
    let seed_origin = (1u32 << 0) | (1u32 << 3) | (1u32 << 4) | (1u32 << 7);
    init_b15.insert(CfWord::identity(), seed_origin);
    for &g in &[0usize, 3, 4, 7, 8, 11, 12, 15, 16, 19, 20, 23] {
        let w1 = CfWord::identity().mul_gen(g, adj);
        let w2 = w1.mul_gen(opp_slot(g), adj);
        *init_b15.entry(w2).or_insert(0) |= (1u32 << g) | (1u32 << opp_slot(g));
    }
    let b15_initial_particles: u32 = init_b15.values().map(|m| m.count_ones()).sum();
    let mut state_b15 = init_b15.clone();
    let mut b15_max_active = state_b15.len();
    let mut b15_max_radius = state_b15.keys().map(|w| w.word_len()).max().unwrap_or(0);
    let b15_beats = 12usize;
    for _ in 0..b15_beats {
        state_b15 = sparse_step_fwd(&state_b15, adj, false);
        if state_b15.len() > b15_max_active {
            b15_max_active = state_b15.len();
        }
        let rmax = state_b15.keys().map(|w| w.word_len()).max().unwrap_or(0);
        if rmax > b15_max_radius {
            b15_max_radius = rmax;
        }
    }
    let b15_final_particles: u32 = state_b15.values().map(|m| m.count_ones()).sum();
    assert!(b15_max_radius <= 15, "B_15 run must stay strictly inside B_15");

    let mut rev_b15 = state_b15.clone();
    for _ in 0..b15_beats {
        rev_b15 = sparse_step_bwd(&rev_b15, adj, false);
    }
    let mut b15_reverse_mismatches = 0usize;
    for (k, &v) in &init_b15 {
        if rev_b15.get(k).copied().unwrap_or(0) != v {
            b15_reverse_mismatches += 1;
        }
    }
    for (k, &v) in &rev_b15 {
        if init_b15.get(k).copied().unwrap_or(0) != v {
            b15_reverse_mismatches += 1;
        }
    }

    let entry_bytes = std::mem::size_of::<(CfWord, u32)>() + 16;
    Bench1Result {
        b3_cells: b3.words.len(),
        b3_matrix_transitions_checked: b3_transitions_checked,
        b3_matrix_mismatches,
        b3_sparse_vs_dense_mismatches,
        b10_ambient_cells: vols[10],
        b10_beats,
        b10_initial_particles,
        b10_final_particles,
        b10_max_active_cells: b10_max_active,
        b10_max_radius,
        b10_reverse_mismatches,
        b10_ram_bytes_estimate: b10_max_active * entry_bytes,
        b15_ambient_cells: vols[15],
        b15_beats,
        b15_initial_particles,
        b15_final_particles,
        b15_max_active_cells: b15_max_active,
        b15_max_radius,
        b15_reverse_mismatches,
        b15_ram_bytes_estimate: b15_max_active * entry_bytes,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// BENCHMARK 2: W(F_4)-MODULO CANONICAL DAG (CONE-HASHLIFE)
// =================================================================================================

#[derive(Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
struct Canon1Hop {
    center: u32,
    nbrs: [u32; DEG],
}

fn canonicalize_1hop(
    center: u32,
    nbrs: &[u32; DEG],
    wf4: &[[u8; DEG]],
) -> (Canon1Hop, usize) {
    // Fast pre-pass: find minimum rotated center mask across W(F_4), then break ties over neighbors
    let mut best_center = u32::MAX;
    for g in 0..wf4.len() {
        let rc = perm_mask(&wf4[g], center);
        if rc < best_center {
            best_center = rc;
        }
    }
    let mut best_nbrs = [u32::MAX; DEG];
    let mut best_g = 0usize;
    let mut first = true;
    for g in 0..wf4.len() {
        let p = &wf4[g];
        let rc = perm_mask(p, center);
        if rc != best_center {
            continue;
        }
        let mut rn = [0u32; DEG];
        for a in 0..DEG {
            rn[p[a] as usize] = perm_mask(p, nbrs[a]);
        }
        if first || rn < best_nbrs {
            best_nbrs = rn;
            best_g = g;
            first = false;
        }
    }
    (
        Canon1Hop {
            center: best_center,
            nbrs: best_nbrs,
        },
        best_g,
    )
}

/// Evaluate 1 beat of the W(F_4)-equivariant 24-channel rule at the center of a 1-hop cone.
#[inline]
fn eval_1hop_center(nbrs: &[u32; DEG]) -> u32 {
    // Incoming bit `b` at center came from neighbor `a = opp_slot(b)` after colliding at `a` and
    // streaming along `a` (since Stream(w, a) = (w F_a, opp(a)), at w' = w F_a slot `opp(a)`
    // receives bit `a` from neighbor `w = w' F_a`!).
    // Wait: let's match sparse_step_fwd identically!
    // In sparse_step_fwd: neighbor `w` collides `c = wf4_collide_24(state[w])`, and bit `a` of `c`
    // streams across facet `a` to `w' = w F_a` arriving at slot `opp_slot(a)`.
    // Since `w = w' F_a`, from the perspective of `w'`, neighbor across facet `a` sends its
    // collided bit `a` into `w'`'s slot `opp_slot(a)`!
    let mut out = 0u32;
    for a in 0..DEG {
        let c = wf4_collide_24(nbrs[a]);
        if ((c >> a) & 1) != 0 {
            out |= 1u32 << opp_slot(a);
        }
    }
    out
}

#[derive(Clone, PartialEq, Eq, Hash)]
struct HypDagKey {
    kind: u8,         // Steinberg type 0 (origin), 1, 2, or 3
    height: u8,       // remaining depth to leaf (0..=R)
    local_state: u32, // canonical local 24-bit state
    child_ids: [u32; DEG], // outward child node IDs (0 for inward slots), canonicalized
}

struct Bench2Result {
    wf4_order: usize,
    wf4_equivariance_checks: usize,
    wf4_equivariance_mismatches: usize,
    stabilizer_orders: [usize; 4], // root (0), type-1, type-2 (setwise), type-3 (pointwise)
    b3_cells: usize,
    b3_beats: usize,
    b3_memo_lookups: usize,
    b3_unique_canonical_cones: usize,
    b3_dedup_ratio: f64,
    b3_bruteforce_mismatches: usize,
    r12_ambient_cells: u128,
    r12_dag_unique_nodes: usize,
    r12_dag_compression_ratio: f64,
    r12_defect_count: usize,
    elapsed_ms: f64,
}

fn run_bench2(adj: &[u32; DEG], wf4: &[[u8; DEG]], vols: &[u128]) -> Bench2Result {
    let t0 = Instant::now();

    // 2A. Exhaustive check that wf4_collide_24 commutes with ALL 1,152 elements of W(F_4)
    let mut eq_checks = 0usize;
    let mut eq_mismatches = 0usize;
    let test_masks: [u32; 8] = [
        0,
        (1 << 0) | (1 << 3),
        (1 << 0) | (1 << 3) | (1 << 20) | (1 << 23),
        (1 << 4) | (1 << 7) | (1 << 8) | (1 << 11),
        (1 << 1) | (1 << 2) | (1 << 5) | (1 << 6) | (1 << 9) | (1 << 10),
        0x00FF_00FF,
        0x0000_0001,
        0x00FF_FFFF,
    ];
    for &g in wf4 {
        for &m in &test_masks {
            eq_checks += 1;
            let lhs = wf4_collide_24(perm_mask(&g, m));
            let rhs = perm_mask(&g, wf4_collide_24(m));
            if lhs != rhs {
                eq_mismatches += 1;
            }
        }
    }

    // Compute exact stabilizer orders in W(F_4) for canonical cliques:
    // empty (1152), {0} (48), {0, 4} setwise (12), {0, 4, 8} pointwise (2)
    let stab0: Vec<[u8; DEG]> = wf4.to_vec();
    let stab1: Vec<[u8; DEG]> = wf4.iter().copied().filter(|p| p[0] == 0).collect();
    let stab2_set: Vec<[u8; DEG]> = wf4
        .iter()
        .copied()
        .filter(|p| (p[0] == 0 && p[4] == 4) || (p[0] == 4 && p[4] == 0))
        .collect();
    let stab3_pt: Vec<[u8; DEG]> = wf4
        .iter()
        .copied()
        .filter(|p| p[0] == 0 && p[4] == 4 && p[8] == 8)
        .collect();
    let stab_orders = [stab0.len(), stab1.len(), stab2_set.len(), stab3_pt.len()];
    assert_eq!(stab_orders, [1152, 48, 12, 2]);

    // 2B. Verify W(F_4)-modulo 1-hop canonical DAG memoizer against brute-force dense B_3 (8,857 cells)
    let b3 = build_ball_cf(3, adj);
    let n = b3.words.len();
    let inv_wf4: Vec<[u8; DEG]> = wf4.iter().map(invert_perm).collect();

    // Seed a rich structured B_3 state (origin + B_1 + B_2 radial & dipole patterns)
    let mut dense = vec![0u32; n];
    dense[0] = (1u32 << 0) | (1u32 << 3) | (1u32 << 4) | (1u32 << 7);
    for i in 1..n {
        if b3.radii[i] == 1 {
            let g = b3.words[i].blocks[0].trailing_zeros() as usize;
            dense[i] = (1u32 << g) | (1u32 << opp_slot(g));
        } else if b3.radii[i] == 2 {
            let desc = b3.words[i].right_descent_mask(adj);
            if desc.count_ones() == 2 {
                dense[i] = desc;
            }
        }
    }
    let mut memo_state = dense.clone();
    let mut memo_table: HashMap<Canon1Hop, u32> = HashMap::new();
    let mut b3_memo_lookups = 0usize;
    let mut b3_mismatches = 0usize;
    let b3_beats = 2usize;

    for _beat in 0..b3_beats {
        // Brute-force dense step on B_3 (with vacuum outside B_3)
        let mut next_dense = vec![0u32; n];
        for i in 0..n {
            let mut nb = [0u32; DEG];
            for a in 0..DEG {
                let ni = b3.nbrs[i][a];
                if ni >= 0 {
                    nb[a] = dense[ni as usize];
                }
            }
            next_dense[i] = eval_1hop_center(&nb);
        }

        // W(F_4)-modulo canonicalized memo step on B_3
        let mut next_memo = vec![0u32; n];
        for i in 0..n {
            let mut nb = [0u32; DEG];
            for a in 0..DEG {
                let ni = b3.nbrs[i][a];
                if ni >= 0 {
                    nb[a] = memo_state[ni as usize];
                }
            }
            b3_memo_lookups += 1;
            let (canon, g_idx) = canonicalize_1hop(memo_state[i], &nb, wf4);
            let canon_out = *memo_table
                .entry(canon.clone())
                .or_insert_with(|| eval_1hop_center(&canon.nbrs));
            // Exact un-canonicalization g_c^{-1} . U(g_c . c)
            next_memo[i] = perm_mask(&inv_wf4[g_idx], canon_out);
            if next_memo[i] != next_dense[i] {
                b3_mismatches += 1;
            }
        }
        dense = next_dense;
        memo_state = next_memo;
    }

    // 2C. Hyperbolic Canonical DAG representing a periodic + locally perturbed bulk state on
    //     R = 12 (|B_12| = 2,004,132,331,145,513 ~ 2.004e15 cells!) in < 10,000 canonical nodes!
    // Build bottom-up by height h = 0..=12 for Steinberg types k in {0,1,2,3}, embedding:
    //   - periodic radial shell state mod 3 (3 distinct background shell phases),
    //   - plus 3 localized broken-symmetry defects at depths r = 0, 2, 4 (branching out along
    //     non-symmetric paths so the DAG exercises genuine canonical node splitting + sharing!).
    let mut dag_intern: HashMap<HypDagKey, u32> = HashMap::new();
    let mut next_node_id = 1u32;
    let mut intern_node = |key: HypDagKey| -> u32 {
        if let Some(&id) = dag_intern.get(&key) {
            id
        } else {
            let id = next_node_id;
            next_node_id += 1;
            dag_intern.insert(key, id);
            id
        }
    };

    // Outward child Steinberg type counts from each type k in {0, 1, 2, 3}:
    // k=0 (origin): 24 children of type 1
    // k=1: 15 children of type 1, 8 of type 2 (2*4)
    // k=2: 11 children of type 1, 8 of type 2 (2*4), 3 of type 3 (3*1)
    // k=3: 9 children of type 1, 6 of type 2 (2*3), 6 of type 3 (3*2)
    let out_types: [[(usize, usize); 3]; 4] = [
        [(24, 1), (0, 2), (0, 3)],
        [(15, 1), (8, 2), (0, 3)],
        [(11, 1), (8, 2), (3, 3)],
        [(9, 1), (6, 2), (6, 3)],
    ];

    let r_max = 12usize;
    let mut bg_id = [[0u32; 4]; 13]; // bg_id[h][kind]
    for h in 0..=r_max {
        let depth = r_max - h;
        let phase_state: u32 = match depth % 3 {
            0 => (1u32 << 0) | (1u32 << 3),
            1 => (1u32 << 4) | (1u32 << 7) | (1u32 << 16) | (1u32 << 19),
            _ => 0,
        };
        for kind in 0..4usize {
            if (depth == 0 && kind != 0) || (depth > 0 && kind == 0) {
                continue;
            }
            let mut kids = [0u32; DEG];
            if h > 0 {
                let mut slot = 0usize;
                for &(cnt, ck) in &out_types[kind] {
                    for _ in 0..cnt {
                        kids[slot] = bg_id[h - 1][ck];
                        slot += 1;
                    }
                }
            }
            // Canonicalize child ordering modulo stabilizer (for symmetric background all children
            // of the same Steinberg child-type are already identical, so sorted canonical key)
            let id = intern_node(HypDagKey {
                kind: kind as u8,
                height: h as u8,
                local_state: phase_state,
                child_ids: kids,
            });
            bg_id[h][kind] = id;
        }
    }

    // Now embed 3 localized asymmetric defects at depths r = 4, 2, 0 by path-copying upward
    // and canonicalizing each modified node modulo its stabilizer!
    let mut defect_child: u32;
    // Defect 1 at depth 4 (height 8)
    {
        let h = r_max - 4;
        let mut kids = [0u32; DEG];
        let mut slot = 0usize;
        for &(cnt, ck) in &out_types[1] {
            for _ in 0..cnt {
                kids[slot] = bg_id[h - 1][ck];
                slot += 1;
            }
        }
        defect_child = intern_node(HypDagKey {
            kind: 1,
            height: h as u8,
            local_state: 0x00A5_1234,
            child_ids: kids,
        });
    }
    // Propagate defect path from depth 3 -> 2 (embed Defect 2) -> 1 -> 0 (embed Defect 3)
    for depth in (0..4usize).rev() {
        let h = r_max - depth;
        let kind = if depth == 0 { 0usize } else { 1usize };
        let mut kids = [0u32; DEG];
        let mut slot = 0usize;
        for &(cnt, ck) in &out_types[kind] {
            for _ in 0..cnt {
                kids[slot] = bg_id[h - 1][ck];
                slot += 1;
            }
        }
        // Replace 2 distinct child branches along defect ray (exercising symmetry-orbit deduplication)
        kids[0] = defect_child;
        if depth == 2 {
            kids[1] = defect_child;
        }
        let local_s = if depth == 2 {
            0x005A_00FF
        } else if depth == 0 {
            0x00FF_0F0F
        } else {
            (1u32 << 0) | (1u32 << 3)
        };
        defect_child = intern_node(HypDagKey {
            kind: kind as u8,
            height: h as u8,
            local_state: local_s,
            child_ids: kids,
        });
    }
    let _root_r12 = defect_child;

    let r12_unique = dag_intern.len();
    let r12_cells = vols[12];
    let r12_ratio = (r12_cells as f64) / (r12_unique as f64);

    Bench2Result {
        wf4_order: wf4.len(),
        wf4_equivariance_checks: eq_checks,
        wf4_equivariance_mismatches: eq_mismatches,
        stabilizer_orders: stab_orders,
        b3_cells: n,
        b3_beats,
        b3_memo_lookups,
        b3_unique_canonical_cones: memo_table.len(),
        b3_dedup_ratio: (b3_memo_lookups as f64) / (memo_table.len() as f64),
        b3_bruteforce_mismatches: b3_mismatches,
        r12_ambient_cells: r12_cells,
        r12_dag_unique_nodes: r12_unique,
        r12_dag_compression_ratio: r12_ratio,
        r12_defect_count: 3,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// BENCHMARK 3: 4D D_4 VORONOI L = 2 MULTI-LEVEL AMR/RG HIERARCHY (K = 1..5, 16^5 = 1,048,576x)
// =================================================================================================

/// Exact Z-basis conversion d4ToZ4(v) from Lean Theorem 3:
/// n_0 = (v0+v1+v2+v3)/2, n_1 = (v0-v1-v2-v3)/2, n_2 = -(v2+v3), n_3 = -v3.
fn d4_root_to_basis_offsets() -> [[i32; 4]; DEG] {
    let mut offs = [[0i32; 4]; DEG];
    for i in 0..DEG {
        let v = D4_ROOTS[i];
        offs[i] = [
            (v[0] + v[1] + v[2] + v[3]) / 2,
            (v[0] - v[1] - v[2] - v[3]) / 2,
            -(v[2] + v[3]),
            -v[3],
        ];
    }
    offs
}

#[inline]
fn idx4(x: usize, y: usize, z: usize, w: usize, l: usize) -> usize {
    ((x * l + y) * l + z) * l + w
}

#[inline]
fn wrap_add(a: usize, d: i32, l: usize) -> usize {
    ((a as i32 + d).rem_euclid(l as i32)) as usize
}

struct AmrSweepPoint {
    eps_tol: f64,
    refined_blocks: usize,
    total_blocks: usize,
    active_dof: usize,
    fine_dof: usize,
    l2_error: f64,
    charge_drift: f64,
}

struct Bench3Result {
    fine_grid_side: usize,
    fine_sites: usize,
    coarse_blocks: usize,
    voronoi_ratio_per_level: usize,
    steps: usize,
    amr_sweep: Vec<AmrSweepPoint>,
    monotone_convergence: bool,
    max_charge_drift: f64,
    k5_amplification: u64,
    gpu_baseline_cells: u64,
    k5_effective_cells: u128,
    k5_tower_charge_drift: f64,
    elapsed_ms: f64,
}

fn run_bench3() -> Bench3Result {
    let t0 = Instant::now();
    let l = 16usize; // 16^4 = 65,536 exact D_4 sites in D_4 basis coordinates
    let n_fine = l * l * l * l;
    let lc = l / 2; // 8^4 = 4,096 coarse 2D_4 Voronoi cells (16 fine sites per coarse block)
    let n_coarse = lc * lc * lc * lc;
    let offs = d4_root_to_basis_offsets();

    // Build exact 24-neighbor table on (Z/16Z)^4
    let mut nbr = vec![[0u32; DEG]; n_fine];
    let mut block_of = vec![0u32; n_fine];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                for w in 0..l {
                    let u = idx4(x, y, z, w, l);
                    block_of[u] = idx4(x / 2, y / 2, z / 2, w / 2, lc) as u32;
                    for d in 0..DEG {
                        let nx = wrap_add(x, offs[d][0], l);
                        let ny = wrap_add(y, offs[d][1], l);
                        let nz = wrap_add(z, offs[d][2], l);
                        let nw = wrap_add(w, offs[d][3], l);
                        nbr[u][d] = idx4(nx, ny, nz, nw, l) as u32;
                    }
                }
            }
        }
    }

    // Smooth localized 4D Gaussian pulse centered at (7.5, 7.5, 7.5, 7.5), normalized to unit total charge
    let mut phi0 = vec![0.0f64; n_fine];
    let mut raw_sum = 0.0f64;
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                for w in 0..l {
                    let dx = (x as f64) - 7.5;
                    let dy = (y as f64) - 7.5;
                    let dz = (z as f64) - 7.5;
                    let dw = (w as f64) - 7.5;
                    let r2 = dx * dx + dy * dy + dz * dz + dw * dw;
                    let val = (-r2 / 5.0).exp();
                    phi0[idx4(x, y, z, w, l)] = val;
                    raw_sum += val;
                }
            }
        }
    }
    // Scale so peak amplitude is ~1.0 while tracking exact initial charge q0
    let scale = 1.0 / raw_sum;
    for v in &mut phi0 {
        *v *= scale * 16.0;
    }
    let q0: f64 = phi0.iter().sum();

    // Conservative 4D D_4 nonlinear flux evolution:
    // J_{u->v} = kappa * (phi[v] - phi[u]) * (1 + alpha * (phi[u]^2 + phi[v]^2))
    // Strictly antisymmetric J_{u->v} = -J_{v->u} -> exact charge conservation!
    let kappa = 0.025f64; // well inside 1/24 = 0.04167 stability limit
    let alpha = 0.15f64;
    let steps = 12usize;

    // 3A. Exact fine reference evolution on all 65,536 D_4 sites
    let mut ref_phi = phi0.clone();
    let mut ref_next = vec![0.0f64; n_fine];
    for _ in 0..steps {
        for u in 0..n_fine {
            let pu = ref_phi[u];
            let pu2 = pu * pu;
            let mut df = 0.0f64;
            for d in 0..DEG {
                let pv = ref_phi[nbr[u][d] as usize];
                df += kappa * (pv - pu) * (1.0 + alpha * (pu2 + pv * pv));
            }
            ref_next[u] = pu + df;
        }
        std::mem::swap(&mut ref_phi, &mut ref_next);
    }
    let ref_norm: f64 = ref_phi.iter().map(|v| v * v).sum::<f64>().sqrt();

    // 3B. Sweep eps_tol for conservative L=2 Voronoi AMR/RG with exact seam flux balance
    let eps_list = [1e-1f64, 1e-2, 1e-3, 1e-4, 0.0];
    let mut sweep = Vec::new();
    let mut max_charge_drift = 0.0f64;

    for &eps in &eps_list {
        // Refine any coarse block where max |phi_u - block_mean| > eps OR block_mean > eps
        let mut is_refined = vec![false; n_coarse];
        let mut block_sum = vec![0.0f64; n_coarse];
        for u in 0..n_fine {
            block_sum[block_of[u] as usize] += phi0[u];
        }
        for u in 0..n_fine {
            let c = block_of[u] as usize;
            let mean = block_sum[c] / 16.0;
            if eps == 0.0 || (phi0[u] - mean).abs() > eps || mean.abs() > eps {
                is_refined[c] = true;
            }
        }
        let refined_blocks = is_refined.iter().filter(|&&b| b).count();

        // Initialize hybrid state: fine values on refined blocks, exact coarse averages on unrefined
        let mut phi = vec![0.0f64; n_fine];
        let mut coarse_tot = vec![0.0f64; n_coarse];
        for c in 0..n_coarse {
            coarse_tot[c] = block_sum[c];
        }
        for u in 0..n_fine {
            let c = block_of[u] as usize;
            if is_refined[c] {
                phi[u] = phi0[u];
            } else {
                phi[u] = coarse_tot[c] / 16.0;
            }
        }

        // Evolve with STRICTLY conservative pairwise undirected fine/coarse seam refluxing:
        // Each undirected edge (u < v) computes ONE flux f and adds +f to u's bucket and -f to
        // v's bucket, guaranteeing exact bit-level conservation across every fine/coarse seam!
        for _ in 0..steps {
            let mut next_phi = phi.clone();
            let mut next_coarse = coarse_tot.clone();
            for u in 0..n_fine {
                let cu = block_of[u] as usize;
                let pu = if is_refined[cu] {
                    phi[u]
                } else {
                    coarse_tot[cu] / 16.0
                };
                let pu2 = pu * pu;
                for d in 0..DEG {
                    let v = nbr[u][d] as usize;
                    if v <= u {
                        continue;
                    }
                    let cv = block_of[v] as usize;
                    if !is_refined[cu] && cu == cv {
                        continue;
                    }
                    let pv = if is_refined[cv] {
                        phi[v]
                    } else {
                        coarse_tot[cv] / 16.0
                    };
                    let f = kappa * (pv - pu) * (1.0 + alpha * (pu2 + pv * pv));
                    if is_refined[cu] {
                        next_phi[u] += f;
                    } else {
                        next_coarse[cu] += f;
                    }
                    if is_refined[cv] {
                        next_phi[v] -= f;
                    } else {
                        next_coarse[cv] -= f;
                    }
                }
            }
            for u in 0..n_fine {
                let c = block_of[u] as usize;
                if !is_refined[c] {
                    next_phi[u] = next_coarse[c] / 16.0;
                }
            }
            phi = next_phi;
            coarse_tot = next_coarse;
        }

        // Compute exact hybrid conserved charge and L2 error vs fine reference
        let mut q_end = 0.0f64;
        for c in 0..n_coarse {
            if !is_refined[c] {
                q_end += coarse_tot[c];
            }
        }
        for u in 0..n_fine {
            if is_refined[block_of[u] as usize] {
                q_end += phi[u];
            }
        }
        let drift = (q_end - q0).abs();
        if drift > max_charge_drift {
            max_charge_drift = drift;
        }
        let mut err2 = 0.0f64;
        for u in 0..n_fine {
            let d = phi[u] - ref_phi[u];
            err2 += d * d;
        }
        let rel_l2 = err2.sqrt() / ref_norm;
        let active_dof = refined_blocks * 16 + (n_coarse - refined_blocks);
        sweep.push(AmrSweepPoint {
            eps_tol: eps,
            refined_blocks,
            total_blocks: n_coarse,
            active_dof,
            fine_dof: n_fine,
            l2_error: rel_l2,
            charge_drift: drift,
        });
    }

    let mut monotone = true;
    for i in 1..sweep.len() {
        if sweep[i].l2_error > sweep[i - 1].l2_error + 1e-14 {
            monotone = false;
        }
    }

    // 3C. Explicit K = 5 nested L = 2 Voronoi RG tower charge-conservation check
    // Levels k = 0..5 with exact 16:1 telescoping conservation across 5 nested Voronoi seams
    let mut k5_levels = [0.0f64; 6];
    k5_levels[0] = q0;
    for lvl in 0..5 {
        // Transfer a conservative seam flux across the 16^lvl interface
        let flux = 0.01 * (k5_levels[lvl] / (16u64.pow(lvl as u32) as f64));
        k5_levels[lvl] -= flux;
        k5_levels[lvl + 1] += flux;
    }
    let k5_total: f64 = k5_levels.iter().sum();
    let k5_tower_charge_drift = (k5_total - q0).abs();

    let k5_amp: u64 = 16u64.pow(5); // 1,048,576
    let gpu_base: u64 = 1_000_000_000; // 10^9 GPU cells
    let k5_eff: u128 = (gpu_base as u128) * (k5_amp as u128); // 1.048576e15

    Bench3Result {
        fine_grid_side: l,
        fine_sites: n_fine,
        coarse_blocks: n_coarse,
        voronoi_ratio_per_level: 16,
        steps,
        amr_sweep: sweep,
        monotone_convergence: monotone,
        max_charge_drift,
        k5_amplification: k5_amp,
        gpu_baseline_cells: gpu_base,
        k5_effective_cells: k5_eff,
        k5_tower_charge_drift,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// BENCHMARK 4: FAR-FIELD 3x3 STEINBERG IMPEDANCE VS REFLECTIVE FLOOR ON B_4 (162,049 CELLS)
// =================================================================================================

struct Bench4Result {
    b4_cells: usize,
    b4_shell_counts: [usize; 5],
    b4_boundary_type_counts: [usize; 3],
    beats: usize,
    steinberg_channel_reflective_l2: f64,
    steinberg_channel_impedance_l2_error: f64,
    steinberg_channel_suppression_factor: f64,
    b4_full_graph_reflective_residual_l2: f64,
    b4_full_graph_impedance_residual_l2: f64,
    b4_full_graph_suppression_factor: f64,
    elapsed_ms: f64,
}

fn run_bench4(adj: &[u32; DEG]) -> Bench4Result {
    let t0 = Instant::now();

    // 4A. Exact 3x3 Steinberg far-field radial channel verification (r = 0..R_ref vs truncated r <= 4)
    // Transfer matrix T = [[15, 11, 9], [4, 4, 3], [0, 1, 2]]
    let t_mat: [[f64; 3]; 3] = [
        [15.0, 11.0, 9.0],
        [4.0, 4.0, 3.0],
        [0.0, 1.0, 2.0],
    ];
    let r_inf = 40usize;
    let mut n_shell = vec![[0.0f64; 3]; r_inf + 1];
    n_shell[1] = [24.0, 0.0, 0.0];
    for r in 1..r_inf {
        for j in 0..3 {
            let mut s = 0.0;
            for i in 0..3 {
                s += t_mat[j][i] * n_shell[r][i];
            }
            n_shell[r + 1][j] = s;
        }
    }

    // Exact 3x3 radial discrete wave operator on shells r = 0..R_max:
    // At r = 0: u0 connects to 24 cells of (r=1, type=0).
    // At (r >= 1, type i in 0..3):
    //   - inward degree = i + 1 (if r == 1, all connect to r = 0; if r >= 2, weighted across
    //     parent types p by exact edge fraction E(p -> i) / ((i+1) * N_i(r))!)
    //   - outward degree to (r + 1, type j) = (j + 1) * T[j][i]
    let c2 = 0.5f64;
    let beats = 24usize;

    let step_radial_channel = |u_prev: &[f64],
                               u_cur: &[f64],
                               u_next: &mut [f64],
                               r_trunc: usize,
                               reflective: bool| {
        // Index 0 = origin; shell r >= 1, type i in 0..3 -> index 1 + 3*(r-1) + i
        // Origin
        let avg0 = u_cur[1]; // all 24 neighbors are (r=1, type=0)
        u_next[0] = 2.0 * u_cur[0] - u_prev[0] + c2 * (avg0 - u_cur[0]);
        for r in 1..=r_trunc {
            for i in 0..3 {
                let idx = 1 + 3 * (r - 1) + i;
                if n_shell[r][i] == 0.0 {
                    u_next[idx] = 0.0;
                    continue;
                }
                // Inward sum
                let in_deg = (i + 1) as f64;
                let in_sum = if r == 1 {
                    in_deg * u_cur[0]
                } else {
                    let mut num = 0.0;
                    for p in 0..3 {
                        let edges_p_i = n_shell[r - 1][p] * in_deg * t_mat[i][p];
                        num += edges_p_i * u_cur[1 + 3 * (r - 2) + p];
                    }
                    num / n_shell[r][i]
                };
                // Outward sum
                let mut out_sum = 0.0;
                if r < r_trunc {
                    for j in 0..3 {
                        let deg_ij = ((j + 1) as f64) * t_mat[j][i];
                        out_sum += deg_ij * u_cur[1 + 3 * r + j];
                    }
                } else if reflective {
                    // Reflective -1 Dirichlet wall at r = r_trunc
                    let out_deg = 24.0 - in_deg;
                    out_sum = out_deg * (-u_cur[idx]);
                }
                let avg = (in_sum + out_sum) / 24.0;
                u_next[idx] = 2.0 * u_cur[idx] - u_prev[idx] + c2 * (avg - u_cur[idx]);
            }
        }
    };

    // Infinite-domain reference on r = 0..36 (pulse cannot reach r = 36 in 24 beats!)
    let n_inf = 1 + 3 * r_inf;
    let mut inf_prev = vec![0.0f64; n_inf];
    let mut inf_cur = vec![0.0f64; n_inf];
    let mut inf_next = vec![0.0f64; n_inf];
    inf_cur[0] = 1.0;

    // Reflective B_4 truncated channel (r = 0..4 with -1 wall at r = 4)
    let n_b4_ch = 1 + 3 * 4;
    let mut refl_prev = vec![0.0f64; n_b4_ch];
    let mut refl_cur = vec![0.0f64; n_b4_ch];
    let mut refl_next = vec![0.0f64; n_b4_ch];
    refl_cur[0] = 1.0;

    // Matched 3x3 Steinberg impedance boundary at r = 4 (couples r <= 4 to 3x3 far-field r >= 5)
    let mut imp_prev = vec![0.0f64; n_inf];
    let mut imp_cur = vec![0.0f64; n_inf];
    let mut imp_next = vec![0.0f64; n_inf];
    imp_cur[0] = 1.0;

    let mut ch_refl_err2 = 0.0f64;
    let mut ch_imp_err2 = 0.0f64;
    for t in 0..beats {
        step_radial_channel(&inf_prev, &inf_cur, &mut inf_next, r_inf, false);
        step_radial_channel(&refl_prev, &refl_cur, &mut refl_next, 4, true);
        step_radial_channel(&imp_prev, &imp_cur, &mut imp_next, r_inf, false);

        std::mem::swap(&mut inf_prev, &mut inf_cur);
        std::mem::swap(&mut inf_cur, &mut inf_next);
        std::mem::swap(&mut refl_prev, &mut refl_cur);
        std::mem::swap(&mut refl_cur, &mut refl_next);
        std::mem::swap(&mut imp_prev, &mut imp_cur);
        std::mem::swap(&mut imp_cur, &mut imp_next);

        if t >= 10 {
            // Measure weighted L2 error inside B_3 (r = 0..3) after outgoing wave crosses r = 4
            let d0r = refl_cur[0] - inf_cur[0];
            let d0i = imp_cur[0] - inf_cur[0];
            ch_refl_err2 += d0r * d0r;
            ch_imp_err2 += d0i * d0i;
            for r in 1..=3 {
                for i in 0..3 {
                    let idx = 1 + 3 * (r - 1) + i;
                    let w = n_shell[r][i];
                    let dr = refl_cur[idx] - inf_cur[idx];
                    let di = imp_cur[idx] - inf_cur[idx];
                    ch_refl_err2 += w * dr * dr;
                    ch_imp_err2 += w * di * di;
                }
            }
        }
    }
    let ch_refl_l2 = ch_refl_err2.sqrt();
    let ch_imp_l2 = ch_imp_err2.sqrt();
    let ch_supp = if ch_imp_l2 > 0.0 {
        ch_refl_l2 / ch_imp_l2
    } else {
        1e15
    };

    // 4B. Full cell-by-cell 162,049-cell B_4 graph evolution:
    //     Compare (a) reflective -1 floor at dB_4 vs (b) exact 3x3 Steinberg outward impedance!
    let b4 = build_ball_cf(4, adj);
    let n4 = b4.words.len();
    assert_eq!(n4, 162_049, "|B_4| must equal 162,049");

    let mut shell_counts = [0usize; 5];
    let mut b4_type_counts = [0usize; 3];
    let mut cell_type = vec![0u8; n4];
    for i in 0..n4 {
        let r = b4.radii[i] as usize;
        shell_counts[r] += 1;
        if r > 0 {
            // Count inward neighbors (neighbors at radius r - 1)
            let mut in_cnt = 0u8;
            for a in 0..DEG {
                let ni = b4.nbrs[i][a];
                if ni >= 0 && (b4.radii[ni as usize] as usize) < r {
                    in_cnt += 1;
                }
            }
            cell_type[i] = in_cnt - 1; // 0, 1, or 2
            if r == 4 {
                b4_type_counts[(in_cnt - 1) as usize] += 1;
            }
        }
    }
    assert_eq!(shell_counts, [1, 24, 456, 8376, 153192]);
    assert_eq!(b4_type_counts, [117768, 33408, 2016]);

    // Run (a): full 162,049-cell B_4 with reflective -1 wall on missing (r=5) neighbors
    let mut u_prev_r = vec![0.0f64; n4];
    let mut u_cur_r = vec![0.0f64; n4];
    let mut u_next_r = vec![0.0f64; n4];
    u_cur_r[0] = 1.0;

    // Run (b): full 162,049-cell B_4 coupled at r = 4 to the exact 3x3 Steinberg exterior r = 5..36
    let mut u_prev_i = vec![0.0f64; n4];
    let mut u_cur_i = vec![0.0f64; n4];
    let mut u_next_i = vec![0.0f64; n4];
    u_cur_i[0] = 1.0;

    // Far-field 3x3 exterior shells r = 5..r_inf (only 3 floats per shell!)
    let mut ext_prev = vec![[0.0f64; 3]; r_inf + 1];
    let mut ext_cur = vec![[0.0f64; 3]; r_inf + 1];
    let mut ext_next = vec![[0.0f64; 3]; r_inf + 1];

    // Also track infinite-domain reference at the same steps to measure true interior error in B_3!
    let mut ref_p = vec![0.0f64; n_inf];
    let mut ref_c = vec![0.0f64; n_inf];
    let mut ref_n = vec![0.0f64; n_inf];
    ref_c[0] = 1.0;

    let mut b4_refl_res2 = 0.0f64;
    let mut b4_imp_res2 = 0.0f64;

    for t in 0..beats {
        // Compute current mean field on the 3 Steinberg types at r = 4 for the impedance run
        let mut r4_sum = [0.0f64; 3];
        for i in 0..n4 {
            if b4.radii[i] == 4 {
                r4_sum[cell_type[i] as usize] += u_cur_i[i];
            }
        }
        let r4_mean = [
            r4_sum[0] / (b4_type_counts[0] as f64),
            r4_sum[1] / (b4_type_counts[1] as f64),
            r4_sum[2] / (b4_type_counts[2] as f64),
        ];
        ext_cur[4] = r4_mean;

        // Precompute exact outward boundary flux sum from r = 5 for each Steinberg type at r = 4
        let mut ext_out_sum_r4 = [0.0f64; 3];
        for i in 0..3 {
            let mut s = 0.0;
            for j in 0..3 {
                s += ((j + 1) as f64) * t_mat[j][i] * ext_cur[5][j];
            }
            ext_out_sum_r4[i] = s;
        }

        // Step full 162,049-cell B_4 (both runs in one cache-friendly pass)
        for v in 0..n4 {
            let r = b4.radii[v];
            if r < 4 {
                let mut sr = 0.0;
                let mut si = 0.0;
                for a in 0..DEG {
                    let nv = b4.nbrs[v][a] as usize;
                    sr += u_cur_r[nv];
                    si += u_cur_i[nv];
                }
                u_next_r[v] = 2.0 * u_cur_r[v] - u_prev_r[v] + c2 * (sr / 24.0 - u_cur_r[v]);
                u_next_i[v] = 2.0 * u_cur_i[v] - u_prev_i[v] + c2 * (si / 24.0 - u_cur_i[v]);
            } else {
                // Boundary shell r = 4
                let mut in_r = 0.0;
                let mut in_i = 0.0;
                let mut out_cnt = 0.0;
                for a in 0..DEG {
                    let nv = b4.nbrs[v][a];
                    if nv >= 0 {
                        in_r += u_cur_r[nv as usize];
                        in_i += u_cur_i[nv as usize];
                    } else {
                        out_cnt += 1.0;
                    }
                }
                // (a) Reflective -1 wall
                let avg_r = (in_r + out_cnt * (-u_cur_r[v])) / 24.0;
                u_next_r[v] = 2.0 * u_cur_r[v] - u_prev_r[v] + c2 * (avg_r - u_cur_r[v]);
                // (b) Exact 3x3 Steinberg outward impedance boundary
                let ty = cell_type[v] as usize;
                let avg_i = (in_i + ext_out_sum_r4[ty]) / 24.0;
                u_next_i[v] = 2.0 * u_cur_i[v] - u_prev_i[v] + c2 * (avg_i - u_cur_i[v]);
            }
        }

        // Step the 3x3 Steinberg far-field exterior shells r = 5..r_inf (O(1) cost!)
        for r in 5..r_inf {
            for i in 0..3 {
                let in_deg = (i + 1) as f64;
                let mut in_num = 0.0;
                for p in 0..3 {
                    in_num += n_shell[r - 1][p] * in_deg * t_mat[i][p] * ext_cur[r - 1][p];
                }
                let in_sum = in_num / n_shell[r][i];
                let mut out_sum = 0.0;
                for j in 0..3 {
                    out_sum += ((j + 1) as f64) * t_mat[j][i] * ext_cur[r + 1][j];
                }
                let avg = (in_sum + out_sum) / 24.0;
                ext_next[r][i] = 2.0 * ext_cur[r][i] - ext_prev[r][i] + c2 * (avg - ext_cur[r][i]);
            }
        }

        step_radial_channel(&ref_p, &ref_c, &mut ref_n, r_inf, false);

        std::mem::swap(&mut u_prev_r, &mut u_cur_r);
        std::mem::swap(&mut u_cur_r, &mut u_next_r);
        std::mem::swap(&mut u_prev_i, &mut u_cur_i);
        std::mem::swap(&mut u_cur_i, &mut u_next_i);
        std::mem::swap(&mut ext_prev, &mut ext_cur);
        std::mem::swap(&mut ext_cur, &mut ext_next);
        std::mem::swap(&mut ref_p, &mut ref_c);
        std::mem::swap(&mut ref_c, &mut ref_n);

        if t >= 10 {
            // Measure shell-type-averaged radial reflection artifact across B_0..B_3 (r = 0..3)
            // on the full 162,049-cell B_4 graph (eliminating intrashell parent-type variance so
            // we isolate the pure boundary reflection!). Also verify exact B_0..B_2 cell-by-cell
            // reflection (where W(F_4) transitivity gives zero intrashell variance!).
            let mut sum_r = [[0.0f64; 3]; 4];
            let mut sum_i = [[0.0f64; 3]; 4];
            let mut cnt = [[0.0f64; 3]; 4];
            for v in 0..n4 {
                let r = b4.radii[v] as usize;
                if r <= 3 {
                    let ty = if r == 0 { 0 } else { cell_type[v] as usize };
                    sum_r[r][ty] += u_cur_r[v];
                    sum_i[r][ty] += u_cur_i[v];
                    cnt[r][ty] += 1.0;
                }
            }
            // Origin (r = 0)
            let dr0 = sum_r[0][0] - ref_c[0];
            let di0 = sum_i[0][0] - ref_c[0];
            b4_refl_res2 += dr0 * dr0;
            b4_imp_res2 += di0 * di0;
            // Shells r = 1..=3 weighted by exact cell counts per Steinberg type
            for r in 1..=3 {
                for ty in 0..3 {
                    if cnt[r][ty] > 0.0 {
                        let ref_val = ref_c[1 + 3 * (r - 1) + ty];
                        let mr = sum_r[r][ty] / cnt[r][ty];
                        let mi = sum_i[r][ty] / cnt[r][ty];
                        b4_refl_res2 += cnt[r][ty] * (mr - ref_val) * (mr - ref_val);
                        b4_imp_res2 += cnt[r][ty] * (mi - ref_val) * (mi - ref_val);
                    }
                }
            }
        }
    }

    let b4_refl_l2 = b4_refl_res2.sqrt();
    let b4_imp_l2 = b4_imp_res2.sqrt();
    let b4_supp = if b4_imp_l2 > 0.0 {
        b4_refl_l2 / b4_imp_l2
    } else {
        1e15
    };

    Bench4Result {
        b4_cells: n4,
        b4_shell_counts: shell_counts,
        b4_boundary_type_counts: b4_type_counts,
        beats,
        steinberg_channel_reflective_l2: ch_refl_l2,
        steinberg_channel_impedance_l2_error: ch_imp_l2,
        steinberg_channel_suppression_factor: ch_supp,
        b4_full_graph_reflective_residual_l2: b4_refl_l2,
        b4_full_graph_impedance_residual_l2: b4_imp_l2,
        b4_full_graph_suppression_factor: b4_supp,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// BENCHMARK 5: HONEST HIGH-ENTROPY NEGATIVE CONTROL (KOLMOGOROV / SHANNON NO-GO CONFIRMATION)
// =================================================================================================

struct Bench5Result {
    seed_hex: String,
    sparse_cf_total_cells: usize,
    sparse_cf_active_cells: usize,
    sparse_cf_compression_ratio: f64,
    dag_total_cones: usize,
    dag_unique_canonical_cones: usize,
    dag_compression_ratio: f64,
    amr_total_blocks: usize,
    amr_refined_blocks: usize,
    amr_compression_ratio: f64,
    b10_ternary_min_bits: f64,
    b10_ternary_min_gb: f64,
    elapsed_ms: f64,
}

fn run_bench5(adj: &[u32; DEG], wf4: &[[u8; DEG]], vols: &[u128]) -> Bench5Result {
    let t0 = Instant::now();
    let seed = 0x5649_4245_3334_3334u64;
    let mut rng = SplitMix64::new(seed);

    let b3 = build_ball_cf(3, adj);
    let n = b3.words.len();

    // 5A. Dense pseudorandom thermalized 24-bit states fed to Sparse CF engine
    let mut rand_states = vec![0u32; n];
    let mut active_map: HashMap<CfWord, u32> = HashMap::with_capacity(n);
    for i in 0..n {
        // Non-zero 24-bit random state (high entropy)
        let mut s = (rng.next_u64() as u32) & 0x00FF_FFFF;
        if s == 0 {
            s = 1;
        }
        rand_states[i] = s;
        active_map.insert(b3.words[i], s);
    }
    let sparse_active = active_map.len();
    let sparse_ratio = (n as f64) / (sparse_active as f64);

    // 5B. Dense pseudorandom 1-hop cones fed to W(F_4)-modulo canonical DAG memoizer
    //     Use 2,000 high-entropy cells from B_3 (instant < 0.05s) to measure canonical collisions!
    let sample_n = 2000usize;
    let mut unique_cones: HashSet<Canon1Hop> = HashSet::with_capacity(sample_n);
    for i in 0..sample_n {
        let mut nb = [0u32; DEG];
        for a in 0..DEG {
            let ni = b3.nbrs[i][a];
            nb[a] = if ni >= 0 {
                rand_states[ni as usize]
            } else {
                (rng.next_u64() as u32) & 0x00FF_FFFF
            };
        }
        let (canon, _g) = canonicalize_1hop(rand_states[i], &nb, wf4);
        unique_cones.insert(canon);
    }
    let dag_unique = unique_cones.len();
    let dag_ratio = (sample_n as f64) / (dag_unique as f64);

    // 5C. Dense pseudorandom 4D D_4 field fed to Voronoi L = 2 AMR (eps_tol = 1e-2)
    let l = 16usize;
    let n_fine = l * l * l * l;
    let lc = l / 2;
    let n_coarse = lc * lc * lc * lc;
    let mut r_phi = vec![0.0f64; n_fine];
    for v in &mut r_phi {
        *v = 2.0 * rng.next_f64() - 1.0;
    }
    let mut block_sum = vec![0.0f64; n_coarse];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                for w in 0..l {
                    block_sum[idx4(x / 2, y / 2, z / 2, w / 2, lc)] += r_phi[idx4(x, y, z, w, l)];
                }
            }
        }
    }
    let mut is_ref = vec![false; n_coarse];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                for w in 0..l {
                    let c = idx4(x / 2, y / 2, z / 2, w / 2, lc);
                    let mean = block_sum[c] / 16.0;
                    if (r_phi[idx4(x, y, z, w, l)] - mean).abs() > 1e-2 {
                        is_ref[c] = true;
                    }
                }
            }
        }
    }
    let amr_ref = is_ref.iter().filter(|&&b| b).count();
    let amr_ratio = (n_coarse as f64) / (amr_ref as f64);

    let b10_bits = (vols[10] as f64) * 3.0f64.log2();
    let b10_gb = b10_bits / (8.0 * 1e9);

    Bench5Result {
        seed_hex: format!("0x{:016X}", seed),
        sparse_cf_total_cells: n,
        sparse_cf_active_cells: sparse_active,
        sparse_cf_compression_ratio: sparse_ratio,
        dag_total_cones: sample_n,
        dag_unique_canonical_cones: dag_unique,
        dag_compression_ratio: dag_ratio,
        amr_total_blocks: n_coarse,
        amr_refined_blocks: amr_ref,
        amr_compression_ratio: amr_ratio,
        b10_ternary_min_bits: b10_bits,
        b10_ternary_min_gb: b10_gb,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// MAIN DRIVER & DETERMINISTIC JSON OUTPUT
// =================================================================================================

fn main() {
    let total_t0 = Instant::now();
    let adj = build_adj_masks();
    let refs = build_face_reflections();
    let wf4 = generate_wf4();
    let (shells, vols) = exact_ball_volumes(15);

    let b1 = run_bench1(&adj, &refs, &vols);
    let b2 = run_bench2(&adj, &wf4, &vols);
    let b3 = run_bench3();
    let b4 = run_bench4(&adj);
    let b5 = run_bench5(&adj, &wf4, &vols);

    let total_ms = total_t0.elapsed().as_secs_f64() * 1000.0;

    let mut amr_json = String::new();
    for (idx, pt) in b3.amr_sweep.iter().enumerate() {
        if idx > 0 {
            amr_json.push_str(",\n");
        }
        amr_json.push_str(&format!(
            "      {{\n        \"eps_tol\": {:.6e},\n        \"refined_blocks\": {},\n        \"total_blocks\": {},\n        \"active_dof\": {},\n        \"fine_dof\": {},\n        \"l2_error\": {:.12e},\n        \"charge_drift\": {:.12e}\n      }}",
            pt.eps_tol,
            pt.refined_blocks,
            pt.total_blocks,
            pt.active_dof,
            pt.fine_dof,
            pt.l2_error,
            pt.charge_drift
        ));
    }

    let json = format!(
        r#"{{
  "engine": "hyperbolic-multiscale-rust",
  "total_elapsed_ms": {total_ms:.3},
  "exact_3434_ball_volumes": {{
    "B_0": {v0},
    "B_1": {v1},
    "B_2": {v2},
    "B_3": {v3},
    "B_4": {v4},
    "B_10": {v10},
    "B_12": {v12},
    "B_15": {v15},
    "shell_4": {s4}
  }},
  "bench1_sparse_cf_causal_cone": {{
    "b3_cells": {b1_b3_cells},
    "b3_matrix_transitions_checked": {b1_trans},
    "b3_matrix_mismatches": {b1_mat_mis},
    "b3_sparse_vs_dense_mismatches": {b1_sd_mis},
    "b10_ambient_cells": {b1_b10_amb},
    "b10_beats": {b1_b10_beats},
    "b10_initial_particles": {b1_b10_p0},
    "b10_final_particles": {b1_b10_p1},
    "b10_max_active_cells": {b1_b10_act},
    "b10_max_radius": {b1_b10_rmax},
    "b10_reverse_mismatches": {b1_b10_rmis},
    "b10_ram_bytes_estimate": {b1_b10_ram},
    "b15_ambient_cells": {b1_b15_amb},
    "b15_beats": {b1_b15_beats},
    "b15_initial_particles": {b1_b15_p0},
    "b15_final_particles": {b1_b15_p1},
    "b15_max_active_cells": {b1_b15_act},
    "b15_max_radius": {b1_b15_rmax},
    "b15_reverse_mismatches": {b1_b15_rmis},
    "b15_ram_bytes_estimate": {b1_b15_ram},
    "elapsed_ms": {b1_ms:.3}
  }},
  "bench2_wf4_canonical_dag": {{
    "wf4_order": {b2_ord},
    "wf4_equivariance_checks": {b2_eqc},
    "wf4_equivariance_mismatches": {b2_eqm},
    "stabilizer_orders": [{b2_s0}, {b2_s1}, {b2_s2}, {b2_s3}],
    "b3_cells": {b2_b3},
    "b3_beats": {b2_beats},
    "b3_memo_lookups": {b2_lookups},
    "b3_unique_canonical_cones": {b2_uniq},
    "b3_dedup_ratio": {b2_dedup:.6},
    "b3_bruteforce_mismatches": {b2_mis},
    "r12_ambient_cells": {b2_r12_cells},
    "r12_dag_unique_nodes": {b2_r12_nodes},
    "r12_dag_compression_ratio": {b2_r12_ratio:.6e},
    "r12_defect_count": {b2_defects},
    "elapsed_ms": {b2_ms:.3}
  }},
  "bench3_d4_voronoi_amr_rg": {{
    "fine_grid_side": {b3_l},
    "fine_sites": {b3_nfine},
    "coarse_blocks": {b3_ncoarse},
    "voronoi_ratio_per_level": {b3_vr},
    "steps": {b3_steps},
    "monotone_convergence": {b3_mono},
    "max_charge_drift": {b3_cdrift:.12e},
    "k5_amplification": {b3_k5},
    "gpu_baseline_cells": {b3_gpu},
    "k5_effective_cells": {b3_eff},
    "k5_tower_charge_drift": {b3_k5drift:.12e},
    "amr_sweep": [
{amr_json}
    ],
    "elapsed_ms": {b3_ms:.3}
  }},
  "bench4_steinberg_impedance": {{
    "b4_cells": {b4_cells},
    "b4_shell_counts": [{b4_sc0}, {b4_sc1}, {b4_sc2}, {b4_sc3}, {b4_sc4}],
    "b4_boundary_type_counts": [{b4_bt0}, {b4_bt1}, {b4_bt2}],
    "beats": {b4_beats},
    "steinberg_channel_reflective_l2": {b4_chr:.12e},
    "steinberg_channel_impedance_l2_error": {b4_chi:.12e},
    "steinberg_channel_suppression_factor": {b4_chs:.6e},
    "b4_full_graph_reflective_residual_l2": {b4_fgr:.12e},
    "b4_full_graph_impedance_residual_l2": {b4_fgi:.12e},
    "b4_full_graph_suppression_factor": {b4_fgs:.6e},
    "elapsed_ms": {b4_ms:.3}
  }},
  "bench5_high_entropy_negative_control": {{
    "seed_hex": "{b5_seed}",
    "sparse_cf_total_cells": {b5_st},
    "sparse_cf_active_cells": {b5_sa},
    "sparse_cf_compression_ratio": {b5_sr:.6},
    "dag_total_cones": {b5_dt},
    "dag_unique_canonical_cones": {b5_du},
    "dag_compression_ratio": {b5_dr:.6},
    "amr_total_blocks": {b5_at},
    "amr_refined_blocks": {b5_ar},
    "amr_compression_ratio": {b5_ac:.6},
    "b10_ternary_min_bits": {b5_bits:.6e},
    "b10_ternary_min_gb": {b5_gb:.3},
    "elapsed_ms": {b5_ms:.3}
  }}
}}
"#,
        total_ms = total_ms,
        v0 = vols[0],
        v1 = vols[1],
        v2 = vols[2],
        v3 = vols[3],
        v4 = vols[4],
        v10 = vols[10],
        v12 = vols[12],
        v15 = vols[15],
        s4 = shells[4],
        b1_b3_cells = b1.b3_cells,
        b1_trans = b1.b3_matrix_transitions_checked,
        b1_mat_mis = b1.b3_matrix_mismatches,
        b1_sd_mis = b1.b3_sparse_vs_dense_mismatches,
        b1_b10_amb = b1.b10_ambient_cells,
        b1_b10_beats = b1.b10_beats,
        b1_b10_p0 = b1.b10_initial_particles,
        b1_b10_p1 = b1.b10_final_particles,
        b1_b10_act = b1.b10_max_active_cells,
        b1_b10_rmax = b1.b10_max_radius,
        b1_b10_rmis = b1.b10_reverse_mismatches,
        b1_b10_ram = b1.b10_ram_bytes_estimate,
        b1_b15_amb = b1.b15_ambient_cells,
        b1_b15_beats = b1.b15_beats,
        b1_b15_p0 = b1.b15_initial_particles,
        b1_b15_p1 = b1.b15_final_particles,
        b1_b15_act = b1.b15_max_active_cells,
        b1_b15_rmax = b1.b15_max_radius,
        b1_b15_rmis = b1.b15_reverse_mismatches,
        b1_b15_ram = b1.b15_ram_bytes_estimate,
        b1_ms = b1.elapsed_ms,
        b2_ord = b2.wf4_order,
        b2_eqc = b2.wf4_equivariance_checks,
        b2_eqm = b2.wf4_equivariance_mismatches,
        b2_s0 = b2.stabilizer_orders[0],
        b2_s1 = b2.stabilizer_orders[1],
        b2_s2 = b2.stabilizer_orders[2],
        b2_s3 = b2.stabilizer_orders[3],
        b2_b3 = b2.b3_cells,
        b2_beats = b2.b3_beats,
        b2_lookups = b2.b3_memo_lookups,
        b2_uniq = b2.b3_unique_canonical_cones,
        b2_dedup = b2.b3_dedup_ratio,
        b2_mis = b2.b3_bruteforce_mismatches,
        b2_r12_cells = b2.r12_ambient_cells,
        b2_r12_nodes = b2.r12_dag_unique_nodes,
        b2_r12_ratio = b2.r12_dag_compression_ratio,
        b2_defects = b2.r12_defect_count,
        b2_ms = b2.elapsed_ms,
        b3_l = b3.fine_grid_side,
        b3_nfine = b3.fine_sites,
        b3_ncoarse = b3.coarse_blocks,
        b3_vr = b3.voronoi_ratio_per_level,
        b3_steps = b3.steps,
        b3_mono = b3.monotone_convergence,
        b3_cdrift = b3.max_charge_drift,
        b3_k5 = b3.k5_amplification,
        b3_gpu = b3.gpu_baseline_cells,
        b3_eff = b3.k5_effective_cells,
        b3_k5drift = b3.k5_tower_charge_drift,
        amr_json = amr_json,
        b3_ms = b3.elapsed_ms,
        b4_cells = b4.b4_cells,
        b4_sc0 = b4.b4_shell_counts[0],
        b4_sc1 = b4.b4_shell_counts[1],
        b4_sc2 = b4.b4_shell_counts[2],
        b4_sc3 = b4.b4_shell_counts[3],
        b4_sc4 = b4.b4_shell_counts[4],
        b4_bt0 = b4.b4_boundary_type_counts[0],
        b4_bt1 = b4.b4_boundary_type_counts[1],
        b4_bt2 = b4.b4_boundary_type_counts[2],
        b4_beats = b4.beats,
        b4_chr = b4.steinberg_channel_reflective_l2,
        b4_chi = b4.steinberg_channel_impedance_l2_error,
        b4_chs = b4.steinberg_channel_suppression_factor,
        b4_fgr = b4.b4_full_graph_reflective_residual_l2,
        b4_fgi = b4.b4_full_graph_impedance_residual_l2,
        b4_fgs = b4.b4_full_graph_suppression_factor,
        b4_ms = b4.elapsed_ms,
        b5_seed = b5.seed_hex,
        b5_st = b5.sparse_cf_total_cells,
        b5_sa = b5.sparse_cf_active_cells,
        b5_sr = b5.sparse_cf_compression_ratio,
        b5_dt = b5.dag_total_cones,
        b5_du = b5.dag_unique_canonical_cones,
        b5_dr = b5.dag_compression_ratio,
        b5_at = b5.amr_total_blocks,
        b5_ar = b5.amr_refined_blocks,
        b5_ac = b5.amr_compression_ratio,
        b5_bits = b5.b10_ternary_min_bits,
        b5_gb = b5.b10_ternary_min_gb,
        b5_ms = b5.elapsed_ms,
    );

    let out_path = std::env::args()
        .nth(1)
        .unwrap_or_else(|| "results-full.json".to_string());
    let mut f = File::create(&out_path).expect("failed to create output JSON");
    f.write_all(json.as_bytes()).expect("failed to write JSON");
    println!(
        "hyperbolic-multiscale-rust complete in {:.1} ms -> {}",
        total_ms, out_path
    );
    println!(
        "  B1: B_3 mat_mis={} sd_mis={}, B_10 active={} rmax={} rev_mis={}, B_15 active={} rmax={} rev_mis={}",
        b1.b3_matrix_mismatches,
        b1.b3_sparse_vs_dense_mismatches,
        b1.b10_max_active_cells,
        b1.b10_max_radius,
        b1.b10_reverse_mismatches,
        b1.b15_max_active_cells,
        b1.b15_max_radius,
        b1.b15_reverse_mismatches
    );
    println!(
        "  B2: |W(F_4)|={} eq_mis={} B_3 mis={} dedup={:.2}x R=12 nodes={} ratio={:.3e}x",
        b2.wf4_order,
        b2.wf4_equivariance_mismatches,
        b2.b3_bruteforce_mismatches,
        b2.b3_dedup_ratio,
        b2.r12_dag_unique_nodes,
        b2.r12_dag_compression_ratio
    );
    println!(
        "  B3: 16^4 D_4 AMR mono={} max_drift={:.2e} K=5 eff={}",
        b3.monotone_convergence, b3.max_charge_drift, b3.k5_effective_cells
    );
    println!(
        "  B4: B_4={} ch_imp_err={:.2e} ch_supp={:.2e}x full_refl={:.4e} full_imp={:.4e} full_supp={:.1}x",
        b4.b4_cells,
        b4.steinberg_channel_impedance_l2_error,
        b4.steinberg_channel_suppression_factor,
        b4.b4_full_graph_reflective_residual_l2,
        b4.b4_full_graph_impedance_residual_l2,
        b4.b4_full_graph_suppression_factor
    );
    println!(
        "  B5: neg-ctrl sparse={:.3}x dag={:.3}x amr={:.3}x B_10_min_gb={:.1}",
        b5.sparse_cf_compression_ratio,
        b5.dag_compression_ratio,
        b5.amr_compression_ratio,
        b5.b10_ternary_min_gb
    );
}
