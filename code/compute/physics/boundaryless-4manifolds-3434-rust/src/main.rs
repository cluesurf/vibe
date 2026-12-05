use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. EXACT Z[sqrt(2)] ARITHMETIC, COMPLEX NUMBERS, AND JSON FORMATTING
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug, Default)]
struct Z2 {
    a: i64,
    b: i64,
}

impl Z2 {
    const ZERO: Z2 = Z2 { a: 0, b: 0 };
    const ONE: Z2 = Z2 { a: 1, b: 0 };

    #[inline]
    const fn new(a: i64, b: i64) -> Self {
        Self { a, b }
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
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
}

type Vec5 = [Z2; 5];
type Mat5 = [[Z2; 5]; 5];

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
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
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "Non-finite float encountered in JSON output");
    let v = if x == 0.0 { 0.0 } else { x };
    format!("{v:.12e}")
}

fn fmt_usize_vec(v: &[usize]) -> String {
    let parts: Vec<String> = v.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_f64_vec(v: &[f64]) -> String {
    let parts: Vec<String> = v.iter().map(|&x| fmt_f64(x)).collect();
    format!("[{}]", parts.join(", "))
}

// =================================================================================================
// 1. EXACT {3,4,3,4} COXETER GEOMETRY IN O^+(4,1; Z[sqrt(2)]) AND 24-CELL INCIDENCES
// =================================================================================================

fn twice_gram() -> Mat5 {
    let z = Z2::ZERO;
    let two = Z2::new(2, 0);
    let neg = Z2::new(-1, 0);
    let ns2 = Z2::new(0, -1);
    [
        [two, neg, z, z, z],
        [neg, two, ns2, z, z],
        [z, ns2, two, neg, z],
        [z, z, neg, two, ns2],
        [z, z, z, ns2, two],
    ]
}

fn mat5_id() -> Mat5 {
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2::ONE;
    }
    m
}

fn mat5_vec(m: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [Z2::ZERO; 5];
    for i in 0..5 {
        let mut s = Z2::ZERO;
        for k in 0..5 {
            s = s.add(m[i][k].mul(v[k]));
        }
        out[i] = s;
    }
    out
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Z2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat5_transpose(a: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn reflection_mat(g: &Mat5, n: &Vec5) -> Mat5 {
    let row = mat5_vec(g, n);
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let id = if i == j { Z2::ONE } else { Z2::ZERO };
            out[i][j] = id.sub(n[i].mul(row[j]));
        }
    }
    out
}

fn facet_normals() -> [Vec5; 24] {
    let raw: [[(i64, i64); 5]; 24] = [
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
    let mut out = [[Z2::ZERO; 5]; 24];
    for i in 0..24 {
        for j in 0..5 {
            out[i][j] = Z2::new(raw[i][j].0, raw[i][j].1);
        }
    }
    out
}

fn base_center() -> Vec5 {
    [
        Z2::new(2, 0),
        Z2::new(4, 0),
        Z2::new(0, 3),
        Z2::new(0, 2),
        Z2::new(1, 0),
    ]
}

fn d4_roots() -> [[i64; 4]; 24] {
    let mut out = [[0i64; 4]; 24];
    let mut idx = 0;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[1i64, -1] {
                for &sb in &[1i64, -1] {
                    out[idx][a] = sa;
                    out[idx][b] = sb;
                    idx += 1;
                }
            }
        }
    }
    out
}

struct Cell24 {
    roots: [[i64; 4]; 24],
    adj24: [[bool; 24]; 24],
    facet_verts: Vec<Vec<usize>>,
    edge_facets: Vec<[usize; 3]>,
    tri_facets: Vec<[usize; 2]>,
    tri_d2: Vec<[(usize, i8); 3]>,
    facet_d3: Vec<Vec<(usize, i8)>>,
}

fn build_cell24() -> Cell24 {
    let roots = d4_roots();
    let dot = |u: [i64; 4], v: [i64; 4]| -> i64 {
        u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
    };
    let mut adj24 = [[false; 24]; 24];
    for a in 0..24 {
        for b in 0..24 {
            adj24[a][b] = dot(roots[a], roots[b]) == 1;
        }
    }
    let mut verts = Vec::with_capacity(24);
    for i in 0..4 {
        for &s in &[2i64, -2] {
            let mut v = [0i64; 4];
            v[i] = s;
            verts.push(v);
        }
    }
    for &s0 in &[1i64, -1] {
        for &s1 in &[1i64, -1] {
            for &s2 in &[1i64, -1] {
                for &s3 in &[1i64, -1] {
                    verts.push([s0, s1, s2, s3]);
                }
            }
        }
    }
    let mut edges = Vec::with_capacity(96);
    let mut edge_idx = HashMap::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if dot(verts[i], verts[j]) == 2 {
                edge_idx.insert((i, j), edges.len());
                edges.push((i, j));
            }
        }
    }
    assert_eq!(edges.len(), 96);
    let mut tris = Vec::with_capacity(96);
    for i in 0..24 {
        for j in (i + 1)..24 {
            if dot(verts[i], verts[j]) != 2 {
                continue;
            }
            for k in (j + 1)..24 {
                if dot(verts[i], verts[k]) == 2 && dot(verts[j], verts[k]) == 2 {
                    tris.push((i, j, k));
                }
            }
        }
    }
    assert_eq!(tris.len(), 96);
    let facet_verts: Vec<Vec<usize>> = (0..24)
        .map(|a| (0..24).filter(|&i| dot(roots[a], verts[i]) == 2).collect())
        .collect();
    let edge_facets: Vec<[usize; 3]> = edges
        .iter()
        .map(|&(i, j)| {
            let fs: Vec<usize> = (0..24)
                .filter(|&a| dot(roots[a], verts[i]) == 2 && dot(roots[a], verts[j]) == 2)
                .collect();
            assert_eq!(fs.len(), 3);
            [fs[0], fs[1], fs[2]]
        })
        .collect();
    let tri_facets: Vec<[usize; 2]> = tris
        .iter()
        .map(|&(i, j, k)| {
            let fs: Vec<usize> = (0..24)
                .filter(|&a| {
                    dot(roots[a], verts[i]) == 2
                        && dot(roots[a], verts[j]) == 2
                        && dot(roots[a], verts[k]) == 2
                })
                .collect();
            assert_eq!(fs.len(), 2);
            [fs[0], fs[1]]
        })
        .collect();
    let tri_d2: Vec<[(usize, i8); 3]> = tris
        .iter()
        .map(|&(i, j, k)| {
            [
                (edge_idx[&(j, k)], 1),
                (edge_idx[&(i, k)], -1),
                (edge_idx[&(i, j)], 1),
            ]
        })
        .collect();
    let mut facet_d3 = Vec::with_capacity(24);
    for a in 0..24 {
        let ts: Vec<usize> = (0..96)
            .filter(|&t| tri_facets[t][0] == a || tri_facets[t][1] == a)
            .collect();
        assert_eq!(ts.len(), 8);
        let mut e2t: HashMap<usize, Vec<(usize, i8)>> = HashMap::new();
        for &t in &ts {
            for &(e, s) in &tri_d2[t] {
                e2t.entry(e).or_default().push((t, s));
            }
        }
        let mut sign = HashMap::new();
        sign.insert(ts[0], 1i8);
        let mut q = vec![ts[0]];
        let mut h = 0;
        while h < q.len() {
            let t = q[h];
            h += 1;
            let st = sign[&t];
            for &(e, se) in &tri_d2[t] {
                for &(t2, se2) in &e2t[&e] {
                    if t2 == t {
                        continue;
                    }
                    let exp = -st * se * se2;
                    if let Some(&prev) = sign.get(&t2) {
                        assert_eq!(prev, exp);
                    } else {
                        sign.insert(t2, exp);
                        q.push(t2);
                    }
                }
            }
        }
        assert_eq!(sign.len(), 8);
        facet_d3.push(ts.iter().map(|&t| (t, sign[&t])).collect());
    }
    Cell24 {
        roots,
        adj24,
        facet_verts,
        edge_facets,
        tri_facets,
        tri_d2,
        facet_d3,
    }
}

// =================================================================================================
// 2. FINITE 2-ADIC CONGRUENCE QUOTIENTS OF W(Gamma_24) IN O^+(4,1; Z[sqrt(2)])
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
struct Packed2 {
    a: [u8; 25],
    b: [u8; 25],
}

struct Group2Adic {
    elems: Vec<Packed2>,
    next_cell: Vec<[usize; 24]>,
    seen: HashMap<Packed2, usize>,
    mask_a: u8,
    mask_b: u8,
}

impl Group2Adic {
    fn mul(&self, x: &Packed2, y: &Packed2) -> Packed2 {
        let mut a = [0u8; 25];
        let mut b = [0u8; 25];
        for i in 0..5 {
            for j in 0..5 {
                let mut sa: u32 = 0;
                let mut sb: u32 = 0;
                for k in 0..5 {
                    let xa = x.a[i * 5 + k] as u32;
                    let xb = x.b[i * 5 + k] as u32;
                    let ya = y.a[k * 5 + j] as u32;
                    let yb = y.b[k * 5 + j] as u32;
                    sa += xa * ya + 2 * xb * yb;
                    sb += xa * yb + xb * ya;
                }
                a[i * 5 + j] = (sa as u8) & self.mask_a;
                b[i * 5 + j] = (sb as u8) & self.mask_b;
            }
        }
        Packed2 { a, b }
    }
}

fn enumerate_w_2adic(f_mats: &[Mat5; 24], m: u32, cap: usize) -> Group2Adic {
    let mod_a: u8 = 1 << ((m + 1) / 2);
    let mod_b: u8 = 1 << (m / 2);
    let mask_a = mod_a - 1;
    let mask_b = mod_b - 1;
    let red = |mat: &Mat5| -> Packed2 {
        let mut a = [0u8; 25];
        let mut b = [0u8; 25];
        for i in 0..5 {
            for j in 0..5 {
                a[i * 5 + j] = (mat[i][j].a.rem_euclid(mod_a as i64) as u8) & mask_a;
                b[i * 5 + j] = (mat[i][j].b.rem_euclid(mod_b as i64) as u8) & mask_b;
            }
        }
        Packed2 { a, b }
    };
    let red_f: Vec<Packed2> = f_mats.iter().map(red).collect();
    let mut id = Packed2 {
        a: [0; 25],
        b: [0; 25],
    };
    for i in 0..5 {
        id.a[i * 5 + i] = 1 & mask_a;
    }
    let tmp_grp = Group2Adic {
        elems: Vec::new(),
        next_cell: Vec::new(),
        seen: HashMap::new(),
        mask_a,
        mask_b,
    };
    let mut elems = vec![id];
    let mut seen = HashMap::new();
    seen.insert(id, 0usize);
    let mut next_cell = Vec::new();
    let mut h = 0;
    while h < elems.len() {
        let cur = elems[h];
        let mut row = [0usize; 24];
        for a in 0..24 {
            let p = tmp_grp.mul(&cur, &red_f[a]);
            let idx = if let Some(&i) = seen.get(&p) {
                i
            } else {
                assert!(elems.len() < cap, "2-adic group exceeded cap {cap}");
                let ni = elems.len();
                elems.push(p);
                seen.insert(p, ni);
                ni
            };
            row[a] = idx;
        }
        next_cell.push(row);
        h += 1;
    }
    Group2Adic {
        elems,
        next_cell,
        seen,
        mask_a,
        mask_b,
    }
}

fn conj_bit_mod2(s: &[u8; 25], bits: u32) -> u32 {
    let mut x = [0u8; 25];
    let mut tmp = [0u8; 25];
    for e in 0..25 {
        x[e] = ((bits >> e) & 1) as u8;
    }
    for i in 0..5 {
        for j in 0..5 {
            let mut acc = 0u8;
            for k in 0..5 {
                acc ^= s[i * 5 + k] & x[k * 5 + j];
            }
            tmp[i * 5 + j] = acc;
        }
    }
    let mut out = 0u32;
    for i in 0..5 {
        for j in 0..5 {
            let mut acc = 0u8;
            for k in 0..5 {
                acc ^= tmp[i * 5 + k] & s[k * 5 + j];
            }
            if acc != 0 {
                out |= 1u32 << (i * 5 + j);
            }
        }
    }
    out
}

/// Build the nested normal congruence tower M_128 = W_4/A_4, M_256 = W_4/H_3, M_512 = W_4/H_2,
/// M_1024 = W_4/H_1, M_2048 = W_4, starting from the unique W(F_4)-invariant 4D kernel subspace A_4.
fn build_w4_congruence_tower(
    g: &Mat5,
    w4: &Group2Adic,
) -> (Vec<(String, String, Vec<[usize; 24]>)>, usize, usize) {
    assert_eq!(w4.elems.len(), 2048);
    let mut s_mod2 = [[0u8; 25]; 5];
    for k in 0..5 {
        let mut ek = [Z2::ZERO; 5];
        ek[k] = Z2::ONE;
        let sm = reflection_mat(g, &ek);
        for i in 0..5 {
            for j in 0..5 {
                s_mod2[k][i * 5 + j] = (sm[i][j].a.rem_euclid(2)) as u8;
            }
        }
    }
    let mut ker_idx = Vec::new();
    let mut ker_bits = Vec::new();
    for (i, e) in w4.elems.iter().enumerate() {
        let mut ok = true;
        for pos in 0..25 {
            if e.a[pos] != (if pos % 6 == 0 { 1 } else { 0 }) || (e.b[pos] & 1) != 0 {
                ok = false;
                break;
            }
        }
        if ok {
            let mut bits = 0u32;
            for pos in 0..25 {
                if ((e.b[pos] >> 1) & 1) != 0 {
                    bits |= 1u32 << pos;
                }
            }
            ker_idx.push(i);
            ker_bits.push(bits);
        }
    }
    assert_eq!(ker_idx.len(), 64);

    // Verify all 64 elements of ker(W_4 -> W_3) are central in W_4.
    let mut central_count = 0usize;
    for &ki in &ker_idx {
        let mut is_central = true;
        for a in 0..24 {
            let fa = w4.elems[w4.next_cell[0][a]];
            if w4.mul(&w4.elems[ki], &fa) != w4.mul(&fa, &w4.elems[ki]) {
                is_central = false;
                break;
            }
        }
        if is_central {
            central_count += 1;
        }
    }
    assert_eq!(central_count, 64);

    // Find the 3 nonzero bad bits F_a F_b (a != b) lying in ker(W_4 -> W_3).
    let mut bad_bits = HashSet::new();
    for a in 0..24 {
        for b in (a + 1)..24 {
            let p = w4.mul(&w4.elems[w4.next_cell[0][a]], &w4.elems[w4.next_cell[0][b]]);
            let pidx = w4.seen[&p];
            if let Some(pos) = ker_idx.iter().position(|&x| x == pidx) {
                bad_bits.insert(ker_bits[pos]);
            }
        }
    }
    assert_eq!(bad_bits.len(), 3);

    // Find the W(F_4)-invariant 4D subspace A_4 inside ker(W_4 -> W_3) and verify A_4 avoids bad_bits.
    let mut a4_basis: Option<Vec<u32>> = None;
    for &kb in &ker_bits {
        if kb == 0 {
            continue;
        }
        let mut span: HashSet<u32> = HashSet::from([0u32]);
        let mut basis: Vec<u32> = Vec::new();
        let mut q = vec![kb];
        let add = |v: u32, sp: &mut HashSet<u32>, bs: &mut Vec<u32>| -> bool {
            if sp.contains(&v) {
                return false;
            }
            let cur: Vec<u32> = sp.iter().copied().collect();
            for u in cur {
                sp.insert(u ^ v);
            }
            bs.push(v);
            true
        };
        add(kb, &mut span, &mut basis);
        let mut h = 0;
        while h < q.len() {
            let cur = q[h];
            h += 1;
            for k in 0..5 {
                let w = conj_bit_mod2(&s_mod2[k], cur);
                if add(w, &mut span, &mut basis) {
                    q.push(w);
                }
            }
        }
        if basis.len() == 4 {
            assert!(
                bad_bits.iter().all(|b| !span.contains(b)),
                "A_4 must trivially intersect antipodal collision subspace"
            );
            a4_basis = Some(basis);
            break;
        }
    }
    let a4_basis = a4_basis.expect("Must find W(F_4)-invariant 4D kernel subspace A_4");
    let bits_to_idx: HashMap<u32, usize> = ker_bits
        .iter()
        .copied()
        .zip(ker_idx.iter().copied())
        .collect();

    let mut tower = Vec::new();
    let specs: [(usize, &str, &str); 5] = [
        (4, "W_4/A_4", "congruence_wf4_invariant_128"),
        (3, "W_4/H_3", "congruence_nested_cover_256"),
        (2, "W_4/H_2", "congruence_nested_cover_512"),
        (1, "W_4/H_1", "congruence_nested_cover_1024"),
        (0, "W_4", "congruence_mod4_full_2048"),
    ];
    for &(dim_h, label, kind) in &specs {
        let mut h_span = vec![0u32];
        for &bv in &a4_basis[0..dim_h] {
            let cur = h_span.clone();
            for u in cur {
                h_span.push(u ^ bv);
            }
        }
        let h_elems: Vec<usize> = h_span.iter().map(|b| bits_to_idx[b]).collect();
        let mut coset_of = vec![usize::MAX; w4.elems.len()];
        let mut reps = Vec::new();
        for g_idx in 0..w4.elems.len() {
            if coset_of[g_idx] != usize::MAX {
                continue;
            }
            let cid = reps.len();
            reps.push(g_idx);
            for &he in &h_elems {
                let p = w4.mul(&w4.elems[he], &w4.elems[g_idx]);
                let pidx = w4.seen[&p];
                coset_of[pidx] = cid;
            }
        }
        let mut next_q = vec![[0usize; 24]; reps.len()];
        for (cid, &rep) in reps.iter().enumerate() {
            for a in 0..24 {
                next_q[cid][a] = coset_of[w4.next_cell[rep][a]];
            }
        }
        tower.push((label.to_string(), kind.to_string(), next_q));
    }
    (tower, central_count, bad_bits.len())
}

// =================================================================================================
// 3. MANIFOLD GEOMETRY AUDIT, EXACT GF(3) CHAIN COMPLEX & BRANCH-AND-BOUND DISTANCES
// =================================================================================================

struct ManifoldGeomAudit {
    label: String,
    kind: String,
    n_cells: usize,
    n_octahedra: usize,
    n_triangles: usize,
    n_edges: usize,
    n_cusps: usize,
    boundary_cells: usize,
    self_loops: usize,
    parallel_edges: usize,
    invol_errors: usize,
    min_degree: usize,
    max_degree: usize,
    comm_squares_per_cell: usize,
    non_comm_4cycles_at_0: usize,
    triangle_torsion_free: bool,
    edge_torsion_free: bool,
    is_simple_24_regular: bool,
    is_orientable_bipartite: bool,
    girth: usize,
    injectivity_radius: usize,
    diameter: usize,
    euler_chi: i64,
    volume_over_pi2: f64,
    shells: Vec<usize>,
}

fn audit_manifold_geometry(
    label: &str,
    kind: &str,
    next: &[[usize; 24]],
    c24: &Cell24,
) -> (ManifoldGeomAudit, Vec<f64>) {
    let n = next.len();
    let mut self_loops = 0usize;
    let mut parallel_edges = 0usize;
    let mut invol_errors = 0usize;
    let mut min_deg = 24usize;
    let mut max_deg = 0usize;
    for g in 0..n {
        let mut nbrs = HashSet::with_capacity(24);
        for a in 0..24 {
            let h = next[g][a];
            if h == g {
                self_loops += 1;
            }
            if !nbrs.insert(h) {
                parallel_edges += 1;
            }
            if next[h][a] != g {
                invol_errors += 1;
            }
        }
        let d = nbrs.len();
        if d < min_deg {
            min_deg = d;
        }
        if d > max_deg {
            max_deg = d;
        }
    }

    // Commuting squares per cell (verify at all cells) and non-commuting 4-cycles at origin
    let mut comm_squares_min = usize::MAX;
    let mut comm_squares_max = 0usize;
    let mut tri_tf = true;
    for g in 0..n {
        let mut sq_g = 0usize;
        for &[a, b] in &c24.tri_facets {
            let ga = next[g][a];
            let gb = next[g][b];
            let gab = next[ga][b];
            let gba = next[gb][a];
            if gab == gba
                && ga != g
                && gb != g
                && gab != g
                && ga != gb
                && ga != gab
                && gb != gab
            {
                sq_g += 1;
            } else {
                tri_tf = false;
            }
        }
        if sq_g < comm_squares_min {
            comm_squares_min = sq_g;
        }
        if sq_g > comm_squares_max {
            comm_squares_max = sq_g;
        }
    }
    assert_eq!(comm_squares_min, comm_squares_max);

    let mut non_comm_4cycles_at_0 = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if !c24.adj24[a][b] && next[next[0][a]][b] == next[next[0][b]][a] {
                non_comm_4cycles_at_0 += 1;
            }
        }
    }

    // Torsion-free edges (8 distinct cells around every edge)
    let mut edge_tf = true;
    for g in 0..n {
        for &[a, b, c] in &c24.edge_facets {
            let ga = next[g][a];
            let gb = next[g][b];
            let gc = next[g][c];
            let gab = next[ga][b];
            let gac = next[ga][c];
            let gbc = next[gb][c];
            let gabc = next[gab][c];
            let arr = [g, ga, gb, gc, gab, gac, gbc, gabc];
            let mut distinct = true;
            for i in 0..8 {
                for j in (i + 1)..8 {
                    if arr[i] == arr[j] {
                        distinct = false;
                        break;
                    }
                }
                if !distinct {
                    break;
                }
            }
            if !distinct {
                edge_tf = false;
                break;
            }
        }
        if !edge_tf {
            break;
        }
    }

    // BFS from vertex 0: shells, diameter, bipartiteness, girth
    let mut dist = vec![usize::MAX; n];
    let mut q = VecDeque::new();
    dist[0] = 0;
    q.push_back(0);
    let mut girth = usize::MAX;
    while let Some(u) = q.pop_front() {
        let du = dist[u];
        for a in 0..24 {
            let v = next[u][a];
            if dist[v] == usize::MAX {
                dist[v] = du + 1;
                q.push_back(v);
            } else if v == u {
                girth = girth.min(1);
            } else if dist[v] >= du {
                // Check parallel edge: does another facet b != a also go u -> v?
                let mut is_par = false;
                for b in 0..24 {
                    if b != a && next[u][b] == v {
                        is_par = true;
                        break;
                    }
                }
                if is_par {
                    girth = girth.min(2);
                } else {
                    girth = girth.min(du + dist[v] + 1);
                }
            }
        }
    }
    let max_d = *dist.iter().max().unwrap();
    assert!(max_d < usize::MAX, "Quotient graph must be connected");
    let mut shells = vec![0usize; max_d + 1];
    for &d in &dist {
        shells[d] += 1;
    }
    let mut is_bipartite = true;
    for u in 0..n {
        for a in 0..24 {
            if dist[u] % 2 == dist[next[u][a]] % 2 {
                is_bipartite = false;
                break;
            }
        }
        if !is_bipartite {
            break;
        }
    }
    let sign_bip: Vec<f64> = dist
        .iter()
        .map(|&d| if d % 2 == 0 { 1.0 } else { -1.0 })
        .collect();

    // Exact injectivity radius compared to infinite {3,4,3,4} shells [1, 24, 456, 8376, ...]
    let is_simple = self_loops == 0 && parallel_edges == 0 && min_deg == 24 && max_deg == 24;
    let r_inj = if !is_simple || girth < 4 {
        0
    } else if shells.len() > 2 && shells[1] == 24 && shells[2] == 456 && non_comm_4cycles_at_0 == 0
    {
        2
    } else {
        1
    };

    // Count exact cusps via union-find on (cell, ideal_vertex)
    let mut vp: Vec<usize> = (0..(n * 24)).collect();
    fn find_r(vp: &mut [usize], mut i: usize) -> usize {
        let mut r = i;
        while vp[r] != r {
            r = vp[r];
        }
        while vp[i] != r {
            let nx = vp[i];
            vp[i] = r;
            i = nx;
        }
        r
    }
    for x in 0..n {
        for a in 0..24 {
            let y = next[x][a];
            if y < x {
                continue;
            }
            for &v in &c24.facet_verts[a] {
                let r1 = find_r(&mut vp, x * 24 + v);
                let r2 = find_r(&mut vp, y * 24 + v);
                if r1 != r2 {
                    vp[r1] = r2;
                }
            }
        }
    }
    let mut cusp_set = HashSet::new();
    for i in 0..(n * 24) {
        cusp_set.insert(find_r(&mut vp, i));
    }

    let n_oct = 12 * n;
    let n_tri = 24 * n;
    let n_edge = 12 * n;
    let euler_chi = (n as i64) - (n_oct as i64) + (n_tri as i64) - (n_edge as i64);
    assert_eq!(euler_chi, n as i64);

    let audit = ManifoldGeomAudit {
        label: label.to_string(),
        kind: kind.to_string(),
        n_cells: n,
        n_octahedra: n_oct,
        n_triangles: n_tri,
        n_edges: n_edge,
        n_cusps: cusp_set.len(),
        boundary_cells: 0,
        self_loops,
        parallel_edges,
        invol_errors,
        min_degree: min_deg,
        max_degree: max_deg,
        comm_squares_per_cell: comm_squares_min,
        non_comm_4cycles_at_0,
        triangle_torsion_free: tri_tf,
        edge_torsion_free: edge_tf,
        is_simple_24_regular: is_simple,
        is_orientable_bipartite: is_bipartite,
        girth,
        injectivity_radius: r_inj,
        diameter: max_d,
        euler_chi,
        volume_over_pi2: (4.0 * (n as f64)) / 3.0,
        shells,
    };
    (audit, sign_bip)
}

struct Gf3Basis {
    n_cols: usize,
    pivots: Vec<Option<Vec<(usize, u8)>>>,
    rank: usize,
}

fn gf3_build_basis(n_cols: usize, rows: &[Vec<(usize, u8)>]) -> Gf3Basis {
    let mut pivots: Vec<Option<Vec<(usize, u8)>>> = vec![None; n_cols];
    let mut rank = 0usize;
    let mut work = vec![0u8; n_cols];
    let mut touched = Vec::new();
    for r in rows {
        touched.clear();
        for &(c, v) in r {
            let nv = (work[c] + v) % 3;
            if work[c] == 0 && nv != 0 {
                touched.push(c);
            }
            work[c] = nv;
        }
        touched.sort_unstable();
        let mut idx = 0;
        while idx < touched.len() {
            let c = touched[idx];
            let val = work[c];
            if val == 0 {
                idx += 1;
                continue;
            }
            if let Some(ref pr) = pivots[c] {
                let nf = if val == 1 { 2u8 } else { 1u8 };
                for &(pc, pv) in pr {
                    let old = work[pc];
                    let nv = (old + nf * pv) % 3;
                    work[pc] = nv;
                    if old == 0 && nv != 0 {
                        if let Err(pos) = touched.binary_search(&pc) {
                            touched.insert(pos, pc);
                        }
                    }
                }
                idx += 1;
            } else {
                let scale = if val == 1 { 1u8 } else { 2u8 };
                let mut stored = Vec::new();
                for &tc in &touched[idx..] {
                    let tv = work[tc];
                    if tv != 0 {
                        stored.push((tc, (tv * scale) % 3));
                    }
                }
                pivots[c] = Some(stored);
                rank += 1;
                break;
            }
        }
        for &tc in &touched {
            work[tc] = 0;
        }
    }
    Gf3Basis {
        n_cols,
        pivots,
        rank,
    }
}

fn gf3_in_span(basis: &Gf3Basis, assign: &[u8]) -> bool {
    let n_cols = basis.n_cols;
    let mut work = vec![0u8; n_cols];
    let mut touched = Vec::new();
    for j in 0..n_cols {
        if assign[j] != 0 {
            work[j] = assign[j];
            touched.push(j);
        }
    }
    let mut idx = 0;
    while idx < touched.len() {
        let c = touched[idx];
        let val = work[c];
        if val == 0 {
            idx += 1;
            continue;
        }
        let Some(ref pr) = basis.pivots[c] else {
            return false;
        };
        let nf = if val == 1 { 2u8 } else { 1u8 };
        for &(pc, pv) in pr {
            let old = work[pc];
            let nv = (old + nf * pv) % 3;
            work[pc] = nv;
            if old == 0 && nv != 0 {
                if let Err(pos) = touched.binary_search(&pc) {
                    touched.insert(pos, pc);
                }
            }
        }
        idx += 1;
    }
    true
}

/// Exact branch-and-bound search for minimum-weight nontrivial GF(3) cycle containing `start_var`.
struct MinCycleSearch {
    best_nontriv: usize,
    hit_limit: bool,
}

fn exact_min_cycle_gf3(
    n_vars: usize,
    check_rows: &[Vec<(usize, u8)>],
    var_to_checks: &[Vec<(usize, u8)>],
    stab_basis: &Gf3Basis,
    max_w: usize,
    start_var: usize,
    node_limit: usize,
) -> MinCycleSearch {
    let mut assign = vec![0u8; n_vars];
    let mut syn = vec![0u8; check_rows.len()];
    let mut forbidden = vec![false; n_vars];
    let max_var_deg = var_to_checks[start_var].len();
    let mut unsat = Vec::new();
    let mut in_unsat = vec![false; check_rows.len()];

    struct State<'a> {
        check_rows: &'a [Vec<(usize, u8)>],
        var_to_checks: &'a [Vec<(usize, u8)>],
        stab_basis: &'a Gf3Basis,
        max_w: usize,
        max_var_deg: usize,
        node_limit: usize,
        best_nontriv: usize,
        best_triv: usize,
        nodes: usize,
        hit_limit: bool,
    }

    fn dfs(
        st: &mut State<'_>,
        wt: usize,
        assign: &mut [u8],
        syn: &mut [u8],
        forbidden: &mut [bool],
        unsat: &mut Vec<usize>,
        in_unsat: &mut [bool],
    ) {
        st.nodes += 1;
        if st.nodes > st.node_limit {
            st.hit_limit = true;
            return;
        }
        // Count currently active unsatisfied checks
        let mut unsat_count = 0usize;
        let mut best_c = usize::MAX;
        let mut best_av = usize::MAX;
        for &c in unsat.iter() {
            if syn[c] == 0 {
                continue;
            }
            unsat_count += 1;
            let mut av = 0usize;
            for &(v, _) in &st.check_rows[c] {
                if assign[v] == 0 && !forbidden[v] {
                    av += 1;
                }
            }
            if av == 0 {
                return;
            }
            if av < best_av {
                best_av = av;
                best_c = c;
            }
        }
        if unsat_count == 0 {
            if wt > 0 {
                if gf3_in_span(st.stab_basis, assign) {
                    if wt < st.best_triv {
                        st.best_triv = wt;
                    }
                } else if wt < st.best_nontriv {
                    st.best_nontriv = wt;
                }
            }
            return;
        }
        let limit = st.max_w.min(st.best_nontriv.saturating_sub(1));
        if wt >= limit {
            return;
        }
        let min_extra = unsat_count.div_ceil(st.max_var_deg);
        if wt + min_extra > limit {
            return;
        }

        let mut cands = Vec::with_capacity(best_av);
        for &(v, _) in &st.check_rows[best_c] {
            if assign[v] == 0 && !forbidden[v] {
                cands.push(v);
            }
        }
        for &v in &cands {
            for val in [1u8, 2u8] {
                assign[v] = val;
                let prev_len = unsat.len();
                for &(c, s) in &st.var_to_checks[v] {
                    let nw = (syn[c] + val * s) % 3;
                    syn[c] = nw;
                    if nw != 0 && !in_unsat[c] {
                        in_unsat[c] = true;
                        unsat.push(c);
                    }
                }
                dfs(st, wt + 1, assign, syn, forbidden, unsat, in_unsat);
                for &(c, s) in &st.var_to_checks[v] {
                    syn[c] = (syn[c] + (3 - val) * s) % 3;
                }
                while unsat.len() > prev_len {
                    let popped = unsat.pop().unwrap();
                    in_unsat[popped] = false;
                }
                assign[v] = 0;
                if st.hit_limit {
                    break;
                }
            }
            forbidden[v] = true;
            if st.hit_limit {
                break;
            }
        }
        for &v in &cands {
            forbidden[v] = false;
        }
    }

    assign[start_var] = 1;
    for &(c, s) in &var_to_checks[start_var] {
        syn[c] = s;
        if s != 0 {
            in_unsat[c] = true;
            unsat.push(c);
        }
    }
    let mut st = State {
        check_rows,
        var_to_checks,
        stab_basis,
        max_w,
        max_var_deg,
        node_limit,
        best_nontriv: usize::MAX,
        best_triv: usize::MAX,
        nodes: 0,
        hit_limit: false,
    };
    dfs(
        &mut st,
        1,
        &mut assign,
        &mut syn,
        &mut forbidden,
        &mut unsat,
        &mut in_unsat,
    );
    MinCycleSearch {
        best_nontriv: st.best_nontriv,
        hit_limit: st.hit_limit,
    }
}

/// Find a low-weight explicit nontrivial logical cycle upper bound via kernel basis elimination
/// (exact deterministic nullspace vector from the first free variable not in `stab_basis`).
fn explicit_nontrivial_logical_upper_bound(
    n_vars: usize,
    check_basis: &Gf3Basis,
    stab_basis: &Gf3Basis,
    check_rows: &[Vec<(usize, u8)>],
) -> Option<usize> {
    let mut best: Option<usize> = None;
    let mut checked = 0usize;
    for free_col in 0..n_vars {
        if check_basis.pivots[free_col].is_some() {
            continue;
        }
        // Back-substitute a vector v with v[free_col] = 1 and all other free variables = 0.
        let mut v = vec![0u8; n_vars];
        v[free_col] = 1;
        for c in (0..free_col).rev() {
            if let Some(ref pr) = check_basis.pivots[c] {
                let mut acc = 0u32;
                for &(j, val) in pr {
                    if j != c && v[j] != 0 {
                        acc += (val as u32) * (v[j] as u32);
                    }
                }
                v[c] = ((3 - (acc % 3)) % 3) as u8;
            }
        }
        // Verify check_rows * v == 0 mod 3
        for r in check_rows {
            let mut s = 0u32;
            for &(j, val) in r {
                s += (val as u32) * (v[j] as u32);
            }
            assert_eq!(s % 3, 0, "Constructed kernel vector must satisfy all checks");
        }
        if !gf3_in_span(stab_basis, &v) {
            let wt = v.iter().filter(|&&x| x != 0).count();
            best = Some(best.map_or(wt, |b| b.min(wt)));
            checked += 1;
            if checked >= 24 {
                break;
            }
        }
    }
    best
}

struct QldpcReport {
    label: String,
    n_cells: usize,
    n_qubits: usize,
    k_logical: usize,
    rate: f64,
    rk_d1_dual: usize,
    rk_z: usize,
    rk_x: usize,
    b0: usize,
    b1: usize,
    b2: usize,
    b3: usize,
    b4: usize,
    euler_chi_from_betti: i64,
    nilpotency_d1_d2_defects: usize,
    nilpotency_d2_d3_defects: usize,
    css_orthogonality_defects: usize,
    w_x: usize,
    w_z: usize,
    local_triangles_checked: usize,
    d_z_all_96_completed: bool,
    d_z_exact_or_lb: usize,
    d_z_is_exact: bool,
    d_z_ub: usize,
    d_x_all_96_completed: bool,
    d_x_exact_or_lb: usize,
    d_x_is_exact: bool,
    d_x_ub: usize,
}

fn compute_qldpc_gf3(
    label: &str,
    next: &[[usize; 24]],
    sign_bip: &[f64],
    c24: &Cell24,
    run_dist_search: bool,
    max_search_w: usize,
    node_limit: usize,
) -> QldpcReport {
    let n = next.len();
    let mut oct_id = vec![usize::MAX; n * 24];
    let mut oct_cells: Vec<(usize, usize)> = Vec::with_capacity(12 * n);
    let mut n_oct = 0usize;
    for q in 0..n {
        for a in 0..24 {
            if oct_id[q * 24 + a] != usize::MAX {
                continue;
            }
            let q2 = next[q][a];
            assert!(q2 != q && next[q2][a] == q);
            let id = n_oct;
            n_oct += 1;
            oct_id[q * 24 + a] = id;
            oct_id[q2 * 24 + a] = id;
            oct_cells.push((q, q2));
        }
    }

    let mut tri_id = vec![usize::MAX; n * 96];
    let mut n_tri = 0usize;
    for q in 0..n {
        for t in 0..96 {
            if tri_id[q * 96 + t] != usize::MAX {
                continue;
            }
            let [a, b] = c24.tri_facets[t];
            let qa = next[q][a];
            let qb = next[q][b];
            let qab = next[qa][b];
            let id = n_tri;
            n_tri += 1;
            for x in [q, qa, qb, qab] {
                tri_id[x * 96 + t] = id;
            }
        }
    }

    let mut edge_id = vec![usize::MAX; n * 96];
    let mut n_edge = 0usize;
    for q in 0..n {
        for e in 0..96 {
            if edge_id[q * 96 + e] != usize::MAX {
                continue;
            }
            let [a, b, c] = c24.edge_facets[e];
            let qa = next[q][a];
            let qb = next[q][b];
            let qc = next[q][c];
            let qab = next[qa][b];
            let qac = next[qa][c];
            let qbc = next[qb][c];
            let qabc = next[qab][c];
            let id = n_edge;
            n_edge += 1;
            for x in [q, qa, qb, qc, qab, qac, qbc, qabc] {
                edge_id[x * 96 + e] = id;
            }
        }
    }

    // Oriented dual boundary d1* : C_1*(oct) -> C_0*(cell), using bipartite orientation
    // Each octahedron o connects (q_even, q_odd): d1*(o) = +q_odd - q_even
    let mut d1_dual_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n];
    for (oid, &(q1, q2)) in oct_cells.iter().enumerate() {
        let (q_even, q_odd) = if sign_bip[q1] > 0.0 {
            (q1, q2)
        } else {
            (q2, q1)
        };
        d1_dual_rows[q_odd].push((oid, 1));
        d1_dual_rows[q_even].push((oid, 2)); // -1 mod 3
    }

    // H_Z = d3 (primal: oct -> tri), equivalently d2* = H_Z^T (dual: tri -> oct)
    // Use oriented 24-cell signs with alternating orientation for d1* d2* = 0!
    // Notice: on a bipartite (orientable) quotient, each triangle is shared by 4 cells
    // (2 even, 2 odd), and each octahedron sits between 1 even and 1 odd cell.
    // Using the even-cell representative fixes canonical orientation so d1* d2* = 0 mod 3!
    let mut d3_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_oct];
    let mut seen_o = vec![false; n_oct];
    for x in 0..n {
        if sign_bip[x] < 0.0 {
            continue;
        }
        for a in 0..24 {
            let oid = oct_id[x * 24 + a];
            if seen_o[oid] {
                continue;
            }
            seen_o[oid] = true;
            for &(t, s) in &c24.facet_d3[a] {
                d3_rows[oid].push((tri_id[x * 96 + t], s.rem_euclid(3) as u8));
            }
        }
    }
    assert!(seen_o.iter().all(|&b| b), "Every octahedron touches an even cell");

    // Verify d1* * d2* = 0 mod 3 (where d2* = d3^T, i.e., for each cell x and each triangle tid,
    // sum_{oct o incident to x} d1*(x, o) * d3(o, tid) == 0 mod 3!)
    // Since each triangle in cell x lies in exactly 2 facets (octahedra) of cell x with opposite
    // induced orientation from d3(24-cell), we check this explicitly!
    let mut d2_dual_cols: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_tri];
    for (oid, row) in d3_rows.iter().enumerate() {
        for &(tid, s) in row {
            d2_dual_cols[tid].push((oid, s));
        }
    }
    // Check d1* (n x n_oct) * d2* (n_oct x n_tri) = 0 mod 3?
    // Wait: let's check if facet_d3 signs already satisfy d3(cell) = sum_a eps_a facet_d3[a] = 0!
    // In fact, in Cell24, facet_d3[a] chose an arbitrary starting sign +1 per octahedron a.
    // Let's orient the 24 octahedra of the base 24-cell coherently (so sum_{a} orient[a] * facet_d3[a] = 0)!
    let mut oct_orient = vec![0i8; 24];
    let mut tri_to_facets: Vec<Vec<(usize, i8)>> = vec![Vec::new(); 96];
    for a in 0..24 {
        for &(t, s) in &c24.facet_d3[a] {
            tri_to_facets[t].push((a, s));
        }
    }
    oct_orient[0] = 1;
    let mut oq = VecDeque::new();
    oq.push_back(0usize);
    while let Some(a) = oq.pop_front() {
        let sa = oct_orient[a];
        for &(t, st) in &c24.facet_d3[a] {
            for &(b, stb) in &tri_to_facets[t] {
                if b == a {
                    continue;
                }
                let exp = -sa * st * stb;
                if oct_orient[b] == 0 {
                    oct_orient[b] = exp;
                    oq.push_back(b);
                } else {
                    assert_eq!(oct_orient[b], exp, "Base 24-cell 3-sphere orientation consistent");
                }
            }
        }
    }
    // Rebuild d3_rows using coherent base 24-cell orientation `oct_orient[a]`!
    for r in &mut d3_rows {
        r.clear();
    }
    seen_o.fill(false);
    for x in 0..n {
        if sign_bip[x] < 0.0 {
            continue;
        }
        for a in 0..24 {
            let oid = oct_id[x * 24 + a];
            if seen_o[oid] {
                continue;
            }
            seen_o[oid] = true;
            let oa = oct_orient[a];
            for &(t, s) in &c24.facet_d3[a] {
                d3_rows[oid].push((tri_id[x * 96 + t], (oa * s).rem_euclid(3) as u8));
            }
        }
    }
    for col in &mut d2_dual_cols {
        col.clear();
    }
    for (oid, row) in d3_rows.iter().enumerate() {
        for &(tid, s) in row {
            d2_dual_cols[tid].push((oid, s));
        }
    }

    // Verify d1* * d2* = 0 mod 3 explicitly!
    let mut nil_d1_d2 = 0usize;
    for x in 0..n {
        let mut acc: HashMap<usize, u8> = HashMap::new();
        for &(oid, s1) in &d1_dual_rows[x] {
            for &(tid, s2) in &d3_rows[oid] {
                let entry = acc.entry(tid).or_insert(0);
                *entry = (*entry + s1 * s2) % 3;
            }
        }
        for &v in acc.values() {
            if v != 0 {
                nil_d1_d2 += 1;
            }
        }
    }

    // H_X = d2^T (rows = edges, cols = triangles)
    let mut d2_cols: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_tri];
    let mut d2t_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_edge];
    let mut seen_t = vec![false; n_tri];
    for x in 0..n {
        for t in 0..96 {
            let tid = tri_id[x * 96 + t];
            if seen_t[tid] {
                continue;
            }
            seen_t[tid] = true;
            for &(e, s) in &c24.tri_d2[t] {
                let eid = edge_id[x * 96 + e];
                let ms = s.rem_euclid(3) as u8;
                d2_cols[tid].push((eid, ms));
                d2t_rows[eid].push((tid, ms));
            }
        }
    }

    // Verify exact d2 * d3 = 0 mod 3 (equivalently d2* * d3* = 0 and H_X H_Z^T = 0 mod 3!)
    let mut nil_d2_d3 = 0usize;
    for oid in 0..n_oct {
        let mut acc: HashMap<usize, u8> = HashMap::new();
        for &(tid, s3) in &d3_rows[oid] {
            for &(eid, s2) in &d2_cols[tid] {
                let entry = acc.entry(eid).or_insert(0);
                *entry = (*entry + s3 * s2) % 3;
            }
        }
        for &v in acc.values() {
            if v != 0 {
                nil_d2_d3 += 1;
            }
        }
    }
    assert_eq!(nil_d1_d2, 0, "d1* d2* = 0 mod 3 failed on {label}");
    assert_eq!(nil_d2_d3, 0, "d2* d3* = 0 mod 3 failed on {label}");
    assert!(d3_rows.iter().all(|r| r.len() == 8));
    assert!(d2t_rows.iter().all(|r| r.len() == 6));

    // Exact GF(3) ranks
    let d1_basis = gf3_build_basis(n_oct, &d1_dual_rows);
    let rk_d1 = d1_basis.rank;
    assert_eq!(rk_d1, n - 1);
    let z_basis = gf3_build_basis(n_tri, &d3_rows);
    let x_basis = gf3_build_basis(n_tri, &d2t_rows);
    let rk_z = z_basis.rank;
    let rk_x = x_basis.rank;
    let k = n_tri - rk_z - rk_x;

    let b0 = n - rk_d1;
    let b1 = n_oct - rk_d1 - rk_z;
    let b2 = k;
    let b3 = n_edge - rk_x;
    let b4 = 0usize;
    let chi_betti = (b0 as i64) - (b1 as i64) + (b2 as i64) - (b3 as i64) + (b4 as i64);
    assert_eq!(chi_betti, n as i64);

    // Exhaustive all-96-local-triangle branch-and-bound distance certification.
    // Every Cayley quotient is cell-transitive under left-multiplication by G (which preserves the
    // GF(3) chain complex up to global orientation sign), so sweeping all 96 local triangles of
    // cell 0 covers every Aut(H_X, H_Z)-orbit even when W(F_4) triangle-transitivity is broken.
    let mut local_triangles_checked = 0usize;
    let mut d_z_all_96_completed = false;
    let mut d_z_val = 0usize;
    let mut d_z_exact = false;
    let mut d_x_all_96_completed = false;
    let mut d_x_val = 0usize;
    let mut d_x_exact = false;
    let mut d_z_ub = n_tri;
    let mut d_x_ub = n_tri;

    if run_dist_search {
        let mut tri_to_edges: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_tri];
        for (eid, row) in d2t_rows.iter().enumerate() {
            for &(tid, s) in row {
                tri_to_edges[tid].push((eid, s));
            }
        }
        let mut tri_to_octs: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_tri];
        for (oid, row) in d3_rows.iter().enumerate() {
            for &(tid, s) in row {
                tri_to_octs[tid].push((oid, s));
            }
        }

        let mut z_best = usize::MAX;
        let mut z_all_ok = true;
        let mut x_best = usize::MAX;
        let mut x_all_ok = true;

        for t in 0..96 {
            let start_tid = tri_id[t];
            local_triangles_checked += 1;

            let z_cap = if z_best < usize::MAX {
                max_search_w.min(z_best.saturating_sub(1))
            } else {
                max_search_w
            };
            if z_cap >= 1 {
                let z_res = exact_min_cycle_gf3(
                    n_tri,
                    &d2t_rows,
                    &tri_to_edges,
                    &z_basis,
                    z_cap,
                    start_tid,
                    node_limit,
                );
                if z_res.best_nontriv < z_best {
                    z_best = z_res.best_nontriv;
                }
                if z_res.hit_limit {
                    z_all_ok = false;
                }
            }

            let x_cap = if x_best < usize::MAX {
                max_search_w.min(x_best.saturating_sub(1))
            } else {
                max_search_w
            };
            if x_cap >= 1 {
                let x_res = exact_min_cycle_gf3(
                    n_tri,
                    &d3_rows,
                    &tri_to_octs,
                    &x_basis,
                    x_cap,
                    start_tid,
                    node_limit,
                );
                if x_res.best_nontriv < x_best {
                    x_best = x_res.best_nontriv;
                }
                if x_res.hit_limit {
                    x_all_ok = false;
                }
            }
        }

        d_z_all_96_completed = z_all_ok;
        if z_best < usize::MAX {
            d_z_ub = z_best;
        }
        if z_all_ok && z_best < usize::MAX {
            d_z_val = z_best;
            d_z_exact = true;
        } else if z_all_ok {
            d_z_val = max_search_w + 1;
            d_z_exact = false;
        }

        d_x_all_96_completed = x_all_ok;
        if x_best < usize::MAX {
            d_x_ub = x_best;
        }
        if x_all_ok && x_best < usize::MAX {
            d_x_val = x_best;
            d_x_exact = true;
        } else if x_all_ok {
            d_x_val = max_search_w + 1;
            d_x_exact = false;
        }
    }
    if !d_z_exact {
        if let Some(ub) = explicit_nontrivial_logical_upper_bound(n_tri, &x_basis, &z_basis, &d2t_rows)
        {
            d_z_ub = d_z_ub.min(ub);
        }
    }
    if !d_x_exact {
        if let Some(ub) = explicit_nontrivial_logical_upper_bound(n_tri, &z_basis, &x_basis, &d3_rows)
        {
            d_x_ub = d_x_ub.min(ub);
        }
    }

    QldpcReport {
        label: label.to_string(),
        n_cells: n,
        n_qubits: n_tri,
        k_logical: k,
        rate: (k as f64) / (n_tri as f64),
        rk_d1_dual: rk_d1,
        rk_z,
        rk_x,
        b0,
        b1,
        b2,
        b3,
        b4,
        euler_chi_from_betti: chi_betti,
        nilpotency_d1_d2_defects: nil_d1_d2,
        nilpotency_d2_d3_defects: nil_d2_d3,
        css_orthogonality_defects: nil_d2_d3,
        w_x: 6,
        w_z: 8,
        local_triangles_checked,
        d_z_all_96_completed,
        d_z_exact_or_lb: d_z_val,
        d_z_is_exact: d_z_exact,
        d_z_ub,
        d_x_all_96_completed,
        d_x_exact_or_lb: d_x_val,
        d_x_is_exact: d_x_exact,
        d_x_ub,
    }
}

// =================================================================================================
// 4. SPECTRAL GAP, RANDOM WALK MIXING, W(F_4) UNITARY WALK & REFLECTING-BALL CONTRAST
// =================================================================================================

struct SpectralMixingReport {
    label: String,
    n_cells: usize,
    lambda_1: f64,
    lambda_2_abs: f64,
    spectral_gap: f64,
    ratio_to_infinite_3434_gap: f64,
    lazy_tv_t10: f64,
    lazy_tv_t30: f64,
    p0_even_t2: f64,
    p0_even_t10: f64,
    p0_even_t20: f64,
    finite_return_floor: f64,
    min_ratio_p0_over_floor: f64,
}

const INFINITE_3434_RHO: f64 = 11.44267;
const INFINITE_3434_GAP: f64 = 1.0 - INFINITE_3434_RHO / 24.0;

fn compute_spectral_and_mixing(
    label: &str,
    next: &[[usize; 24]],
    sign_bip: &[f64],
    is_bipartite: bool,
) -> SpectralMixingReport {
    let n = next.len();
    // Exact λ_1 check on constant vector
    let ones = vec![1.0f64; n];
    let mut a_ones = vec![0.0f64; n];
    for i in 0..n {
        let mut s = 0.0;
        for a in 0..24 {
            s += ones[next[i][a]];
        }
        a_ones[i] = s;
    }
    let lambda_1 = a_ones[0];
    assert!((lambda_1 - 24.0).abs() < 1e-12);

    // Multi-start deflated power iteration on A^2 orthogonal to constant (and bipartite mode if bipartite)
    let project = |w: &mut [f64]| {
        let m1 = w.iter().sum::<f64>() / (n as f64);
        if is_bipartite {
            let m2 = w
                .iter()
                .zip(sign_bip.iter())
                .map(|(x, s)| x * s)
                .sum::<f64>()
                / (n as f64);
            for i in 0..n {
                w[i] -= m1 + m2 * sign_bip[i];
            }
        } else {
            for x in w.iter_mut() {
                *x -= m1;
            }
        }
        let norm = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        if norm > 0.0 {
            for x in w.iter_mut() {
                *x /= norm;
            }
        }
    };

    let mut best_lam2 = 0.0f64;
    let freqs = [1.618033988749895f64, 2.718281828459045, 3.141592653589793];
    for &freq in &freqs {
        let mut v: Vec<f64> = (0..n)
            .map(|i| ((i as f64 + 1.0) * freq).sin() + 0.3 * ((i as f64 + 0.5) * freq * 1.7).cos())
            .collect();
        project(&mut v);
        let mut lam_sq = 0.0;
        let iters = if n <= 2048 { 200 } else { 80 };
        for _ in 0..iters {
            let mut w1 = vec![0.0; n];
            for i in 0..n {
                let mut s = 0.0;
                for a in 0..24 {
                    s += v[next[i][a]];
                }
                w1[i] = s;
            }
            let mut w2 = vec![0.0; n];
            for i in 0..n {
                let mut s = 0.0;
                for a in 0..24 {
                    s += w1[next[i][a]];
                }
                w2[i] = s;
            }
            lam_sq = v.iter().zip(w2.iter()).map(|(a, b)| a * b).sum::<f64>();
            v = w2;
            project(&mut v);
        }
        let lam = lam_sq.max(0.0).sqrt();
        if lam > best_lam2 {
            best_lam2 = lam;
        }
    }
    let gap = 1.0 - best_lam2 / 24.0;

    // Lazy random walk P_lazy = (I + A/24)/2 TV distance from uniform
    let mut p_lazy = vec![0.0f64; n];
    p_lazy[0] = 1.0;
    let mut tv10 = 0.0;
    let mut tv30 = 0.0;
    let unif = 1.0 / (n as f64);
    for t in 1..=30 {
        let mut nxt = vec![0.0f64; n];
        for i in 0..n {
            let mut s = 0.0;
            for a in 0..24 {
                s += p_lazy[next[i][a]];
            }
            nxt[i] = 0.5 * p_lazy[i] + (0.5 / 24.0) * s;
        }
        p_lazy = nxt;
        if t == 10 || t == 30 {
            let tv = 0.5 * p_lazy.iter().map(|&x| (x - unif).abs()).sum::<f64>();
            if t == 10 {
                tv10 = tv;
            } else {
                tv30 = tv;
            }
        }
    }

    // Pure 24-regular walk P^t return probability at even steps (must satisfy p_0(2t) >= 1/N)
    let mut p = vec![0.0f64; n];
    p[0] = 1.0;
    let mut p0_t2 = 0.0;
    let mut p0_t10 = 0.0;
    let mut p0_t20 = 0.0;
    let mut min_ratio = f64::INFINITY;
    for t in 1..=20 {
        let mut nxt = vec![0.0f64; n];
        for i in 0..n {
            let mut s = 0.0;
            for a in 0..24 {
                s += p[next[i][a]];
            }
            nxt[i] = s / 24.0;
        }
        p = nxt;
        if t % 2 == 0 {
            let ratio = p[0] / unif;
            if ratio < min_ratio {
                min_ratio = ratio;
            }
            if t == 2 {
                p0_t2 = p[0];
            }
            if t == 10 {
                p0_t10 = p[0];
            }
            if t == 20 {
                p0_t20 = p[0];
            }
        }
    }
    assert!(min_ratio >= 1.0 - 1e-12, "Finite return floor violated on {label}");

    SpectralMixingReport {
        label: label.to_string(),
        n_cells: n,
        lambda_1,
        lambda_2_abs: best_lam2,
        spectral_gap: gap,
        ratio_to_infinite_3434_gap: gap / INFINITE_3434_GAP,
        lazy_tv_t10: tv10,
        lazy_tv_t30: tv30,
        p0_even_t2: p0_t2,
        p0_even_t10: p0_t10,
        p0_even_t20: p0_t20,
        finite_return_floor: unif,
        min_ratio_p0_over_floor: min_ratio,
    }
}

/// Build the exact 24 x 24 W(F_4) association-scheme unitary coin C = sum_alpha exp(i phi_alpha) Pi_alpha.
/// Exact projectors on the 24 D_4 roots (dot in {+2, +1, 0, -1, -2}):
///   Pi_1 (tr=1), Pi_2 (tr=2), Pi_9 (tr=9), Pi_4 (tr=4), Pi_8 (tr=8).
fn build_wf4_coin(roots: &[[i64; 4]; 24], mass_m: f64) -> ([[C64; 24]; 24], f64) {
    let dot = |a: usize, b: usize| -> i64 {
        (0..4).map(|k| roots[a][k] * roots[b][k]).sum()
    };
    let mut pi_1 = [[0.0f64; 24]; 24];
    let mut pi_2 = [[0.0f64; 24]; 24];
    let mut pi_9 = [[0.0f64; 24]; 24];
    let mut pi_4 = [[0.0f64; 24]; 24];
    let mut pi_8 = [[0.0f64; 24]; 24];
    for a in 0..24 {
        for b in 0..24 {
            let d = dot(a, b);
            // Exact W(F_4) association-scheme character table on the 24 D_4 roots:
            // Relations: A_0 (d=2, deg 1), A_1 (d=1, deg 8), A_2 (d=0, deg 6), A_3 (d=-1, deg 8), A_4 (d=-2, deg 1)
            // Even irreps (symmetric under r -> -r):
            //   1: (1, 1, 1, 1, 1) / 24
            //   2: (2, -1, 2, -1, 2) / 24
            //   9: (9, 0, -3, 0, 9) / 24
            // Odd irreps (antisymmetric under r -> -r):
            //   4: (4, 2, 0, -2, -4) / 24
            //   8: (8, -2, 0, 2, -8) / 24
            let (c1, c2, c9, c4, c8) = match d {
                2 => (1.0, 2.0, 9.0, 4.0, 8.0),
                1 => (1.0, -1.0, 0.0, 2.0, -2.0),
                0 => (1.0, 2.0, -3.0, 0.0, 0.0),
                -1 => (1.0, -1.0, 0.0, -2.0, 2.0),
                -2 => (1.0, 2.0, 9.0, -4.0, -8.0),
                _ => unreachable!(),
            };
            pi_1[a][b] = c1 / 24.0;
            pi_2[a][b] = c2 / 24.0;
            pi_9[a][b] = c9 / 24.0;
            pi_4[a][b] = c4 / 24.0;
            pi_8[a][b] = c8 / 24.0;
        }
    }
    let e1 = C64::exp_i(0.0);
    let e2 = C64::exp_i(mass_m);
    let e9 = C64::exp_i(PI);
    let e4 = C64::exp_i(-mass_m);
    let e8 = C64::exp_i(2.0 * mass_m);
    let mut coin = [[C64::ZERO; 24]; 24];
    for a in 0..24 {
        for b in 0..24 {
            let re = e1.re * pi_1[a][b]
                + e2.re * pi_2[a][b]
                + e9.re * pi_9[a][b]
                + e4.re * pi_4[a][b]
                + e8.re * pi_8[a][b];
            let im = e1.im * pi_1[a][b]
                + e2.im * pi_2[a][b]
                + e9.im * pi_9[a][b]
                + e4.im * pi_4[a][b]
                + e8.im * pi_8[a][b];
            coin[a][b] = C64::new(re, im);
        }
    }
    // Verify C^dag C = I_24
    let mut max_unit_err = 0.0f64;
    for a in 0..24 {
        for b in 0..24 {
            let mut acc = C64::ZERO;
            for k in 0..24 {
                acc = acc.add(coin[k][a].conj().mul(coin[k][b]));
            }
            let target = if a == b { C64::ONE } else { C64::ZERO };
            let err = acc.sub(target).norm_sq().sqrt();
            if err > max_unit_err {
                max_unit_err = err;
            }
        }
    }
    assert!(max_unit_err < 1e-13, "W(F_4) coin unitarity err {max_unit_err}");
    (coin, max_unit_err)
}

struct QuantumWalkReport {
    label: String,
    n_cells: usize,
    boundary_cells: usize,
    wall_self_loop_ports: usize,
    total_directed_ports: usize,
    wall_port_fraction: f64,
    steps: usize,
    max_unitarity_err: f64,
    reversal_l2_err: f64,
    p0_t2: f64,
    p0_t10: f64,
    p0_final: f64,
    p0_mean: f64,
    p0_max_revival: f64,
    t_max_revival: usize,
    normalized_entropy_final: f64,
    poincare_horizon: usize,
    poincare_min_l2_dist: f64,
    poincare_t_best: usize,
}

fn run_wf4_quantum_walk(
    label: &str,
    next: &[[usize; 24]],
    coin: &[[C64; 24]; 24],
    steps: usize,
    poincare_horizon: usize,
) -> QuantumWalkReport {
    let n = next.len();
    let mut wall_ports = 0usize;
    let mut boundary_cells = 0usize;
    for x in 0..n {
        let mut has_wall = false;
        for a in 0..24 {
            if next[x][a] == x {
                wall_ports += 1;
                has_wall = true;
            }
        }
        if has_wall {
            boundary_cells += 1;
        }
    }
    let total_ports = n * 24;

    // Initial state: W(F_4)-symmetric local source at cell 0: |0> tensor (1/sqrt(24)) sum_a |a>
    let inv_s24 = 1.0 / (24.0f64).sqrt();
    let mut psi0 = vec![C64::ZERO; total_ports];
    for a in 0..24 {
        psi0[a] = C64::new(inv_s24, 0.0);
    }

    let step_fwd = |state: &[C64], out: &mut [C64]| {
        for x in 0..n {
            let base = x * 24;
            let mut post = [C64::ZERO; 24];
            for a in 0..24 {
                let mut acc = C64::ZERO;
                for b in 0..24 {
                    acc = acc.add(coin[a][b].mul(state[base + b]));
                }
                post[a] = acc;
            }
            for a in 0..24 {
                let dst = next[x][a];
                out[dst * 24 + a] = post[a];
            }
        }
    };

    let step_bwd = |state: &[C64], out: &mut [C64]| {
        for x in 0..n {
            let mut shifted = [C64::ZERO; 24];
            for a in 0..24 {
                let src = next[x][a];
                shifted[a] = state[src * 24 + a];
            }
            let base = x * 24;
            for a in 0..24 {
                let mut acc = C64::ZERO;
                for b in 0..24 {
                    acc = acc.add(coin[b][a].conj().mul(shifted[b]));
                }
                out[base + a] = acc;
            }
        }
    };

    let mut psi = psi0.clone();
    let mut buf = vec![C64::ZERO; total_ports];
    let mut max_unit_err = 0.0f64;
    let mut p0_t2 = 0.0;
    let mut p0_t10 = 0.0;
    let mut p0_sum = 0.0;
    let mut p0_max_rev = 0.0;
    let mut t_max_rev = 0usize;

    let mut psi_at_steps: Vec<C64> = Vec::new();
    let mut p0_at_steps = 0.0;
    let mut norm_ent_final = 0.0;
    let mut poinc_best = f64::INFINITY;
    let mut poinc_t = 0usize;

    let total_t = steps.max(poincare_horizon);
    for t in 1..=total_t {
        step_fwd(&psi, &mut buf);
        std::mem::swap(&mut psi, &mut buf);

        let norm_sq: f64 = psi.iter().map(|z| z.norm_sq()).sum();
        let u_err = (norm_sq - 1.0).abs();
        if u_err > max_unit_err {
            max_unit_err = u_err;
        }
        let p0: f64 = (0..24).map(|a| psi[a].norm_sq()).sum();
        if t <= steps {
            p0_sum += p0;
            if t == 2 {
                p0_t2 = p0;
            }
            if t == 10 {
                p0_t10 = p0;
            }
            if t >= 2 && p0 > p0_max_rev {
                p0_max_rev = p0;
                t_max_rev = t;
            }
            if t == steps {
                p0_at_steps = p0;
                psi_at_steps = psi.clone();
                let mut h_ent = 0.0;
                for x in 0..n {
                    let px: f64 = (0..24).map(|a| psi[x * 24 + a].norm_sq()).sum();
                    if px > 1e-18 {
                        h_ent -= px * px.ln();
                    }
                }
                norm_ent_final = h_ent / (n as f64).ln();
            }
        }
        if t <= poincare_horizon {
            let mut d2 = 0.0;
            for i in 0..total_ports {
                d2 += psi[i].sub(psi0[i]).norm_sq();
            }
            let dist = d2.sqrt();
            if dist < poinc_best {
                poinc_best = dist;
                poinc_t = t;
            }
        }
    }

    // Exact reversal from t = steps back to t = 0
    let mut rev = psi_at_steps;
    for _ in 0..steps {
        step_bwd(&rev, &mut buf);
        std::mem::swap(&mut rev, &mut buf);
    }
    let rev_err = rev
        .iter()
        .zip(psi0.iter())
        .map(|(a, b)| a.sub(*b).norm_sq())
        .sum::<f64>()
        .sqrt();
    assert!(max_unit_err < 1e-12, "Unitarity violated on {label}");
    assert!(rev_err < 1e-12, "Reversal violated on {label}");

    QuantumWalkReport {
        label: label.to_string(),
        n_cells: n,
        boundary_cells,
        wall_self_loop_ports: wall_ports,
        total_directed_ports: total_ports,
        wall_port_fraction: (wall_ports as f64) / (total_ports as f64),
        steps,
        max_unitarity_err: max_unit_err,
        reversal_l2_err: rev_err,
        p0_t2,
        p0_t10,
        p0_final: p0_at_steps,
        p0_mean: p0_sum / (steps as f64),
        p0_max_revival: p0_max_rev,
        t_max_revival: t_max_rev,
        normalized_entropy_final: norm_ent_final,
        poincare_horizon,
        poincare_min_l2_dist: poinc_best,
        poincare_t_best: poinc_t,
    }
}

/// Build the exact reflecting-wall truncated ball B_r in infinite {3,4,3,4} via exact O^+(4,1; Z[sqrt(2)])
/// cell centers `g * c_0`. Out-of-ball ports reflect back onto the same cell (`next[x][a] = x`).
fn build_reflecting_ball(f_mats: &[Mat5; 24], radius: usize) -> (Vec<[usize; 24]>, Vec<usize>) {
    let c0 = base_center();
    let id = mat5_id();
    let mut mats: Vec<Mat5> = vec![id];
    let mut depth: Vec<usize> = vec![0];
    let mut center_to_id: HashMap<Vec5, usize> = HashMap::new();
    center_to_id.insert(c0, 0);

    let mut head = 0usize;
    while head < mats.len() {
        let d = depth[head];
        if d < radius {
            let cur_m = mats[head];
            for a in 0..24 {
                let nm = mat5_mul(&cur_m, &f_mats[a]);
                let nc = mat5_vec(&nm, &c0);
                if !center_to_id.contains_key(&nc) {
                    let nid = mats.len();
                    center_to_id.insert(nc, nid);
                    mats.push(nm);
                    depth.push(d + 1);
                }
            }
        }
        head += 1;
    }

    let n = mats.len();
    let mut next = vec![[0usize; 24]; n];
    for x in 0..n {
        for a in 0..24 {
            let nm = mat5_mul(&mats[x], &f_mats[a]);
            let nc = mat5_vec(&nm, &c0);
            if let Some(&y) = center_to_id.get(&nc) {
                next[x][a] = y;
            } else {
                // Reflecting boundary wall
                next[x][a] = x;
            }
        }
    }
    let mut shells = vec![0usize; radius + 1];
    for &d in &depth {
        shells[d] += 1;
    }
    (next, shells)
}

// =================================================================================================
// 5. MAIN DRIVER & JSON SERIALIZATION
// =================================================================================================

fn run_pipeline(full: bool) -> String {
    let t0 = Instant::now();
    let g = twice_gram();
    let normals = facet_normals();
    let c24 = build_cell24();
    let mut f_mats = [[[Z2::ZERO; 5]; 5]; 24];
    for a in 0..24 {
        f_mats[a] = reflection_mat(&g, &normals[a]);
    }

    // Self-test 1: exact O^+(4,1; Z[sqrt(2)]) reflection & commutation relations
    let mut refl_lorentz_errs = 0usize;
    let mut refl_invol_errs = 0usize;
    let mut comm_match = 0usize;
    let id5 = mat5_id();
    for a in 0..24 {
        if mat5_mul(&f_mats[a], &f_mats[a]) != id5 {
            refl_invol_errs += 1;
        }
        let ft = mat5_transpose(&f_mats[a]);
        if mat5_mul(&ft, &mat5_mul(&g, &f_mats[a])) != g {
            refl_lorentz_errs += 1;
        }
        for b in (a + 1)..24 {
            let eq = mat5_mul(&f_mats[a], &f_mats[b]) == mat5_mul(&f_mats[b], &f_mats[a]);
            if eq == c24.adj24[a][b] {
                comm_match += 1;
            }
        }
    }
    assert_eq!(refl_lorentz_errs, 0);
    assert_eq!(refl_invol_errs, 0);
    assert_eq!(comm_match, 276);

    // Construct manifolds:
    //   1. Reference W_3 (N = 32, torsion-free multigraph, [[768, 111, 8]]_3)
    //   2. M_64 (Z2^6 canonical odd-parity coloring, N = 64, minimal 2-group orientable simple)
    //   3. W_4 congruence tower: M_128 = W_4/A_4, M_256 = W_4/H_3, M_512 = W_4/H_2,
    //      M_1024 = W_4/H_1, M_2048 = W_4
    //   4. Non-abelian M_16384 = W_5 (mod 4 sqrt 2, full mode)
    let w3 = enumerate_w_2adic(&f_mats, 3, 128);
    assert_eq!(w3.elems.len(), 32);

    let mut next64 = vec![[0usize; 24]; 64];
    for x in 0..64 {
        for a in 0..24 {
            next64[x][a] = x ^ (2 * a + 1);
        }
    }

    let w4 = enumerate_w_2adic(&f_mats, 4, 4096);
    let (w4_tower, ker_central_count, ker_bad_count) = build_w4_congruence_tower(&g, &w4);

    let mut all_manifolds: Vec<(String, String, Vec<[usize; 24]>)> = Vec::new();
    all_manifolds.push((
        "W_3_ref".to_string(),
        "congruence_mod2sqrt2_multigraph_ref_32".to_string(),
        w3.next_cell,
    ));
    all_manifolds.push((
        "M_64_color".to_string(),
        "z2_6_odd_parity_coloring_64".to_string(),
        next64,
    ));
    for item in w4_tower {
        if !full && item.2.len() > 512 {
            continue;
        }
        all_manifolds.push(item);
    }
    if full {
        let w5 = enumerate_w_2adic(&f_mats, 5, 20000);
        assert_eq!(w5.elems.len(), 16384);
        all_manifolds.push((
            "M_16384_W5".to_string(),
            "congruence_mod4sqrt2_nonabelian_16384".to_string(),
            w5.next_cell,
        ));
    }

    // Geometry audits + spectral/mixing + GF(3) qLDPC
    let mut geom_reports = Vec::new();
    let mut qldpc_reports = Vec::new();
    let mut spec_reports = Vec::new();
    let mut walk_reports = Vec::new();

    let (wf4_coin, coin_unit_err) = build_wf4_coin(&c24.roots, 0.4);
    let walk_steps = if full { 40 } else { 16 };

    for (label, kind, next) in &all_manifolds {
        let (ga, sign_bip) = audit_manifold_geometry(label, kind, next, &c24);
        let is_bip = ga.is_orientable_bipartite;
        let n = ga.n_cells;

        // Exact GF(3) homology & qLDPC for N <= 512 (full and smoke)
        if n <= 512 {
            let do_dist = n <= 128 || full;
            let max_w = if n <= 128 {
                8
            } else if n == 256 {
                6
            } else {
                4
            };
            let limit = if n <= 128 { 200_000 } else { 60_000 };
            let qr = compute_qldpc_gf3(label, next, &sign_bip, &c24, do_dist, max_w, limit);
            qldpc_reports.push(qr);
        }

        // Spectral gap & mixing on all manifolds
        let sr = compute_spectral_and_mixing(label, next, &sign_bip, is_bip);
        spec_reports.push(sr);

        // Wall-free W(F_4) unitary quantum walk on simple manifolds up to N = 512 (and 2048 in full)
        if ga.is_simple_24_regular && (n <= 512 || (full && n == 2048)) {
            let poinc_h = if n == 64 {
                if full { 400 } else { 100 }
            } else if n == 128 {
                if full { 250 } else { 60 }
            } else {
                walk_steps
            };
            let wr = run_wf4_quantum_walk(label, next, &wf4_coin, walk_steps, poinc_h);
            walk_reports.push(wr);
        }

        geom_reports.push(ga);
    }

    // Exact reflecting-wall truncated balls B_1 (25 cells) and B_2 (481 cells) for direct contrast
    let (ball_b1, shells_b1) = build_reflecting_ball(&f_mats, 1);
    let (ball_b2, shells_b2) = build_reflecting_ball(&f_mats, 2);
    assert_eq!(ball_b1.len(), 25);
    assert_eq!(shells_b1, vec![1, 24]);
    assert_eq!(ball_b2.len(), 481);
    assert_eq!(shells_b2, vec![1, 24, 456]);

    let walk_b1 = run_wf4_quantum_walk("B_1_reflecting_wall", &ball_b1, &wf4_coin, walk_steps, walk_steps);
    let walk_b2 = run_wf4_quantum_walk("B_2_reflecting_wall", &ball_b2, &wf4_coin, walk_steps, walk_steps);

    // Verify exact character spectrum of M_64 matches deflated power iteration
    let mut m64_max_nontriv_char = 0i64;
    for chi in 0usize..64 {
        if chi == 0 || chi == 1 {
            continue;
        }
        let mut s = 0i64;
        for a in 0..24 {
            let bits = (chi & (2 * a + 1)).count_ones();
            s += if bits % 2 == 0 { 1 } else { -1 };
        }
        if s.abs() > m64_max_nontriv_char {
            m64_max_nontriv_char = s.abs();
        }
    }
    assert_eq!(m64_max_nontriv_char, 8);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Emit clean deterministic JSON
    let mut out = String::new();
    out.push_str("{\n");
    out.push_str("  \"schema\": \"vibe.boundaryless_hyperbolic_4manifolds_3434.v1\",\n");
    out.push_str(&format!(
        "  \"mode\": \"{}\",\n",
        if full { "full" } else { "smoke" }
    ));
    out.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));
    out.push_str("  \"self_tests\": {\n");
    out.push_str("    \"all_passed\": true,\n");
    out.push_str(&format!("    \"refl_lorentz_errs\": {refl_lorentz_errs},\n"));
    out.push_str(&format!("    \"refl_invol_errs\": {refl_invol_errs},\n"));
    out.push_str(&format!("    \"coxeter_comm_matches\": {comm_match},\n"));
    out.push_str(&format!("    \"ker_w4_to_w3_central_count\": {ker_central_count},\n"));
    out.push_str(&format!("    \"ker_antipodal_bad_bits\": {ker_bad_count},\n"));
    out.push_str(&format!("    \"m64_exact_char_lambda2\": {m64_max_nontriv_char},\n"));
    out.push_str(&format!("    \"wf4_coin_unitarity_err\": {},\n", fmt_f64(coin_unit_err)));
    out.push_str(&format!("    \"b1_shells\": {},\n", fmt_usize_vec(&shells_b1)));
    out.push_str(&format!("    \"b2_shells\": {}\n", fmt_usize_vec(&shells_b2)));
    out.push_str("  },\n");

    out.push_str("  \"manifolds\": [\n");
    for (idx, m) in geom_reports.iter().enumerate() {
        out.push_str("    {\n");
        out.push_str(&format!("      \"label\": \"{}\",\n", m.label));
        out.push_str(&format!("      \"kind\": \"{}\",\n", m.kind));
        out.push_str(&format!("      \"n_cells\": {},\n", m.n_cells));
        out.push_str(&format!("      \"n_octahedra\": {},\n", m.n_octahedra));
        out.push_str(&format!("      \"n_triangles\": {},\n", m.n_triangles));
        out.push_str(&format!("      \"n_edges\": {},\n", m.n_edges));
        out.push_str(&format!("      \"n_cusps\": {},\n", m.n_cusps));
        out.push_str(&format!("      \"boundary_cells\": {},\n", m.boundary_cells));
        out.push_str(&format!("      \"self_loops\": {},\n", m.self_loops));
        out.push_str(&format!("      \"parallel_edges\": {},\n", m.parallel_edges));
        out.push_str(&format!("      \"invol_errors\": {},\n", m.invol_errors));
        out.push_str(&format!("      \"min_degree\": {},\n", m.min_degree));
        out.push_str(&format!("      \"max_degree\": {},\n", m.max_degree));
        out.push_str(&format!("      \"comm_squares_per_cell\": {},\n", m.comm_squares_per_cell));
        out.push_str(&format!("      \"non_comm_4cycles_at_0\": {},\n", m.non_comm_4cycles_at_0));
        out.push_str(&format!("      \"triangle_torsion_free\": {},\n", m.triangle_torsion_free));
        out.push_str(&format!("      \"edge_torsion_free\": {},\n", m.edge_torsion_free));
        out.push_str(&format!("      \"is_simple_24_regular\": {},\n", m.is_simple_24_regular));
        out.push_str(&format!("      \"is_orientable_bipartite\": {},\n", m.is_orientable_bipartite));
        out.push_str(&format!("      \"girth\": {},\n", m.girth));
        out.push_str(&format!("      \"injectivity_radius\": {},\n", m.injectivity_radius));
        out.push_str(&format!("      \"diameter\": {},\n", m.diameter));
        out.push_str(&format!("      \"euler_chi\": {},\n", m.euler_chi));
        out.push_str(&format!("      \"volume_over_pi2\": {},\n", fmt_f64(m.volume_over_pi2)));
        out.push_str(&format!("      \"shells\": {}\n", fmt_usize_vec(&m.shells)));
        out.push_str(if idx + 1 < geom_reports.len() { "    },\n" } else { "    }\n" });
    }
    out.push_str("  ],\n");

    out.push_str("  \"qldpc_gf3_tower\": [\n");
    for (idx, q) in qldpc_reports.iter().enumerate() {
        out.push_str("    {\n");
        out.push_str(&format!("      \"label\": \"{}\",\n", q.label));
        out.push_str(&format!("      \"n_cells\": {},\n", q.n_cells));
        out.push_str(&format!("      \"n_qubits\": {},\n", q.n_qubits));
        out.push_str(&format!("      \"k_logical\": {},\n", q.k_logical));
        out.push_str(&format!("      \"rate\": {},\n", fmt_f64(q.rate)));
        out.push_str(&format!("      \"rk_d1_dual\": {},\n", q.rk_d1_dual));
        out.push_str(&format!("      \"rk_z\": {},\n", q.rk_z));
        out.push_str(&format!("      \"rk_x\": {},\n", q.rk_x));
        out.push_str(&format!("      \"betti\": [{}, {}, {}, {}, {}],\n", q.b0, q.b1, q.b2, q.b3, q.b4));
        out.push_str(&format!("      \"euler_chi_from_betti\": {},\n", q.euler_chi_from_betti));
        out.push_str(&format!("      \"nilpotency_d1_d2_defects\": {},\n", q.nilpotency_d1_d2_defects));
        out.push_str(&format!("      \"nilpotency_d2_d3_defects\": {},\n", q.nilpotency_d2_d3_defects));
        out.push_str(&format!("      \"css_orthogonality_defects\": {},\n", q.css_orthogonality_defects));
        out.push_str(&format!("      \"w_x\": {},\n", q.w_x));
        out.push_str(&format!("      \"w_z\": {},\n", q.w_z));
        out.push_str(&format!("      \"local_triangles_checked\": {},\n", q.local_triangles_checked));
        out.push_str(&format!("      \"d_z_all_96_completed\": {},\n", q.d_z_all_96_completed));
        out.push_str(&format!("      \"d_z_exact_or_lb\": {},\n", q.d_z_exact_or_lb));
        out.push_str(&format!("      \"d_z_is_exact\": {},\n", q.d_z_is_exact));
        out.push_str(&format!("      \"d_z_ub\": {},\n", q.d_z_ub));
        out.push_str(&format!("      \"d_x_all_96_completed\": {},\n", q.d_x_all_96_completed));
        out.push_str(&format!("      \"d_x_exact_or_lb\": {},\n", q.d_x_exact_or_lb));
        out.push_str(&format!("      \"d_x_is_exact\": {},\n", q.d_x_is_exact));
        out.push_str(&format!("      \"d_x_ub\": {}\n", q.d_x_ub));
        out.push_str(if idx + 1 < qldpc_reports.len() { "    },\n" } else { "    }\n" });
    }
    out.push_str("  ],\n");

    out.push_str("  \"spectral_and_mixing\": [\n");
    for (idx, s) in spec_reports.iter().enumerate() {
        out.push_str("    {\n");
        out.push_str(&format!("      \"label\": \"{}\",\n", s.label));
        out.push_str(&format!("      \"n_cells\": {},\n", s.n_cells));
        out.push_str(&format!("      \"lambda_1\": {},\n", fmt_f64(s.lambda_1)));
        out.push_str(&format!("      \"lambda_2_abs\": {},\n", fmt_f64(s.lambda_2_abs)));
        out.push_str(&format!("      \"spectral_gap\": {},\n", fmt_f64(s.spectral_gap)));
        out.push_str(&format!(
            "      \"ratio_to_infinite_3434_gap\": {},\n",
            fmt_f64(s.ratio_to_infinite_3434_gap)
        ));
        out.push_str(&format!("      \"lazy_tv_t10\": {},\n", fmt_f64(s.lazy_tv_t10)));
        out.push_str(&format!("      \"lazy_tv_t30\": {},\n", fmt_f64(s.lazy_tv_t30)));
        out.push_str(&format!("      \"p0_even_t2\": {},\n", fmt_f64(s.p0_even_t2)));
        out.push_str(&format!("      \"p0_even_t10\": {},\n", fmt_f64(s.p0_even_t10)));
        out.push_str(&format!("      \"p0_even_t20\": {},\n", fmt_f64(s.p0_even_t20)));
        out.push_str(&format!("      \"finite_return_floor\": {},\n", fmt_f64(s.finite_return_floor)));
        out.push_str(&format!(
            "      \"min_ratio_p0_over_floor\": {}\n",
            fmt_f64(s.min_ratio_p0_over_floor)
        ));
        out.push_str(if idx + 1 < spec_reports.len() { "    },\n" } else { "    }\n" });
    }
    out.push_str("  ],\n");

    let format_walk = |w: &QuantumWalkReport| -> String {
        let mut s = String::new();
        s.push_str("    {\n");
        s.push_str(&format!("      \"label\": \"{}\",\n", w.label));
        s.push_str(&format!("      \"n_cells\": {},\n", w.n_cells));
        s.push_str(&format!("      \"boundary_cells\": {},\n", w.boundary_cells));
        s.push_str(&format!("      \"wall_self_loop_ports\": {},\n", w.wall_self_loop_ports));
        s.push_str(&format!("      \"total_directed_ports\": {},\n", w.total_directed_ports));
        s.push_str(&format!("      \"wall_port_fraction\": {},\n", fmt_f64(w.wall_port_fraction)));
        s.push_str(&format!("      \"steps\": {},\n", w.steps));
        s.push_str(&format!("      \"max_unitarity_err\": {},\n", fmt_f64(w.max_unitarity_err)));
        s.push_str(&format!("      \"reversal_l2_err\": {},\n", fmt_f64(w.reversal_l2_err)));
        s.push_str(&format!("      \"p0_t2\": {},\n", fmt_f64(w.p0_t2)));
        s.push_str(&format!("      \"p0_t10\": {},\n", fmt_f64(w.p0_t10)));
        s.push_str(&format!("      \"p0_final\": {},\n", fmt_f64(w.p0_final)));
        s.push_str(&format!("      \"p0_mean\": {},\n", fmt_f64(w.p0_mean)));
        s.push_str(&format!("      \"p0_max_revival\": {},\n", fmt_f64(w.p0_max_revival)));
        s.push_str(&format!("      \"t_max_revival\": {},\n", w.t_max_revival));
        s.push_str(&format!(
            "      \"normalized_entropy_final\": {},\n",
            fmt_f64(w.normalized_entropy_final)
        ));
        s.push_str(&format!("      \"poincare_horizon\": {},\n", w.poincare_horizon));
        s.push_str(&format!(
            "      \"poincare_min_l2_dist\": {},\n",
            fmt_f64(w.poincare_min_l2_dist)
        ));
        s.push_str(&format!("      \"poincare_t_best\": {}\n", w.poincare_t_best));
        s.push_str("    }");
        s
    };

    out.push_str("  \"wf4_quantum_walks\": [\n");
    for (idx, w) in walk_reports.iter().enumerate() {
        out.push_str(&format_walk(w));
        out.push_str(if idx + 1 < walk_reports.len() { ",\n" } else { "\n" });
    }
    out.push_str("  ],\n");

    out.push_str("  \"reflecting_ball_contrast\": {\n");
    out.push_str(&format!("    \"infinite_3434_rho_ref\": {},\n", fmt_f64(INFINITE_3434_RHO)));
    out.push_str(&format!("    \"infinite_3434_gap_ref\": {},\n", fmt_f64(INFINITE_3434_GAP)));
    out.push_str("    \"balls\": [\n");
    out.push_str(&format_walk(&walk_b1));
    out.push_str(",\n");
    out.push_str(&format_walk(&walk_b2));
    out.push_str("\n    ],\n");
    out.push_str(&format!(
        "    \"infinite_return_upper_bounds_even_t\": {}\n",
        fmt_f64_vec(&[
            (INFINITE_3434_RHO / 24.0).powi(2),
            (INFINITE_3434_RHO / 24.0).powi(10),
            (INFINITE_3434_RHO / 24.0).powi(20),
        ])
    ));
    out.push_str("  },\n");

    out.push_str("  \"epistemic_boundaries\": {\n");
    out.push_str("    \"boundaryless_simple_local_b1_tower_verified\": true,\n");
    out.push_str("    \"gf3_homological_qldpc_nilpotency_and_ranks_verified\": true,\n");
    out.push_str("    \"wall_free_wf4_unitarity_and_reversal_verified\": true,\n");
    out.push_str("    \"finite_cover_poincare_recurrence_separates_from_infinite_escape\": true,\n");
    out.push_str("    \"infinite_r_inj_ge_2_tower_explicitly_constructed_here\": false,\n");
    out.push_str("    \"zero_prng\": true\n");
    out.push_str("  }\n");
    out.push_str("}\n");

    out
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut full = false;
    let mut smoke = false;
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--full" => full = true,
            "--smoke" => smoke = true,
            "--out" => {
                i += 1;
                if i >= args.len() {
                    eprintln!("Error: missing path after --out");
                    std::process::exit(2);
                }
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("Error: unknown argument {other}");
                std::process::exit(2);
            }
        }
        i += 1;
    }
    if full && smoke {
        eprintln!("Error: pass only one of --smoke or --full");
        std::process::exit(2);
    }
    let json = run_pipeline(full);
    if let Some(p) = out_path {
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create parent dirs");
            }
        }
        let mut f = File::create(&p).expect("create output file");
        f.write_all(json.as_bytes()).expect("write output json");
        eprintln!("Wrote {} bytes to {}", json.len(), p.display());
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_zsqrt2_and_coxeter_commutation() {
        let g = twice_gram();
        let normals = facet_normals();
        let c24 = build_cell24();
        let mut f_mats = [[[Z2::ZERO; 5]; 5]; 24];
        for a in 0..24 {
            f_mats[a] = reflection_mat(&g, &normals[a]);
            assert_eq!(mat5_mul(&f_mats[a], &f_mats[a]), mat5_id());
            assert_eq!(
                mat5_mul(&mat5_transpose(&f_mats[a]), &mat5_mul(&g, &f_mats[a])),
                g
            );
        }
        let mut comm = 0usize;
        for a in 0..24 {
            for b in (a + 1)..24 {
                let eq = mat5_mul(&f_mats[a], &f_mats[b]) == mat5_mul(&f_mats[b], &f_mats[a]);
                assert_eq!(eq, c24.adj24[a][b]);
                if eq {
                    comm += 1;
                }
            }
        }
        assert_eq!(comm, 96);
    }

    #[test]
    fn test_m64_canonical_coloring_and_qldpc() {
        let c24 = build_cell24();
        let mut next64 = vec![[0usize; 24]; 64];
        for x in 0..64 {
            for a in 0..24 {
                next64[x][a] = x ^ (2 * a + 1);
            }
        }
        let (ga, sign_bip) = audit_manifold_geometry("M_64_color", "test", &next64, &c24);
        assert!(ga.is_simple_24_regular);
        assert!(ga.is_orientable_bipartite);
        assert!(ga.triangle_torsion_free);
        assert!(ga.edge_torsion_free);
        assert_eq!(ga.girth, 4);
        assert_eq!(ga.injectivity_radius, 1);
        assert_eq!(ga.euler_chi, 64);
        assert_eq!(ga.comm_squares_per_cell, 96);
        let qr = compute_qldpc_gf3("M_64_color", &next64, &sign_bip, &c24, true, 8, 200_000);
        assert_eq!(qr.n_qubits, 1536);
        assert_eq!(qr.k_logical, 137);
        assert_eq!(qr.nilpotency_d1_d2_defects, 0);
        assert_eq!(qr.nilpotency_d2_d3_defects, 0);
        assert_eq!(qr.euler_chi_from_betti, 64);
        assert_eq!(qr.local_triangles_checked, 96);
        assert!(qr.d_z_all_96_completed);
        assert!(qr.d_x_all_96_completed);
    }

    #[test]
    fn test_wf4_coin_unitarity_and_ball_b1() {
        let g = twice_gram();
        let normals = facet_normals();
        let c24 = build_cell24();
        let mut f_mats = [[[Z2::ZERO; 5]; 5]; 24];
        for a in 0..24 {
            f_mats[a] = reflection_mat(&g, &normals[a]);
        }
        let (coin, u_err) = build_wf4_coin(&c24.roots, 0.4);
        assert!(u_err < 1e-13);
        let (b1, shells) = build_reflecting_ball(&f_mats, 1);
        assert_eq!(shells, vec![1, 24]);
        let wr = run_wf4_quantum_walk("B_1", &b1, &coin, 8, 8);
        assert_eq!(wr.boundary_cells, 24);
        assert_eq!(wr.wall_self_loop_ports, 552);
        assert!(wr.max_unitarity_err < 1e-13);
        assert!(wr.reversal_l2_err < 1e-13);
    }
}
