use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet, VecDeque};
use std::env;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. EXACT Z[sqrt(2)] ARITHMETIC AND JSON FORMATTING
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

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "Non-finite float encountered in JSON output");
    let v = if x == 0.0 { 0.0 } else { x };
    format!("{v:.12e}")
}

fn fmt_usize_vec(v: &[usize]) -> String {
    let parts: Vec<String> = v.iter().map(|x| x.to_string()).collect();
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

fn mat5_zero() -> Mat5 {
    [[Z2::ZERO; 5]; 5]
}

fn mat5_sub(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = a[i][j].sub(b[i][j]);
        }
    }
    out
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
    adj24: [[bool; 24]; 24],
    facet_verts: Vec<Vec<usize>>,
    vert_facets: Vec<[usize; 6]>,
    vert_axis_pairs: Vec<[[usize; 2]; 3]>,
    edge_facets: Vec<[usize; 3]>,
    tri_facets: Vec<[usize; 2]>,
    tri_by_facets: [[Option<usize>; 24]; 24],
    tri_d2: Vec<[(usize, i8); 3]>,
    facet_d3: Vec<Vec<(usize, i8)>>,
    oct_orient: [i8; 24],
    wf4_gens_facet: Vec<[usize; 24]>,
    wf4_gens_tri: Vec<[usize; 96]>,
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
    let vert_facets: Vec<[usize; 6]> = (0..24)
        .map(|i| {
            let fs: Vec<usize> = (0..24).filter(|&a| dot(roots[a], verts[i]) == 2).collect();
            assert_eq!(fs.len(), 6);
            [fs[0], fs[1], fs[2], fs[3], fs[4], fs[5]]
        })
        .collect();

    // For each ideal vertex v, pair its 6 incident facets into the 3 parallel opposite cube-face pairs
    // characterized by dot(r_a, r_b) == 0 (parallel horospherical planes; different pairs have dot == 1).
    let mut vert_axis_pairs = Vec::with_capacity(24);
    for v in 0..24 {
        let fs = vert_facets[v];
        let mut used = [false; 6];
        let mut pairs = [[0usize; 2]; 3];
        let mut p_idx = 0usize;
        for i in 0..6 {
            if used[i] {
                continue;
            }
            let mut found = None;
            for j in (i + 1)..6 {
                if !used[j] && dot(roots[fs[i]], roots[fs[j]]) == 0 {
                    found = Some(j);
                    break;
                }
            }
            let j = found.expect("Every cube face at an ideal vertex has a unique opposite face");
            used[i] = true;
            used[j] = true;
            pairs[p_idx] = [fs[i], fs[j]];
            p_idx += 1;
        }
        assert_eq!(p_idx, 3);
        for p1 in 0..3 {
            for p2 in (p1 + 1)..3 {
                for &a in &pairs[p1] {
                    for &b in &pairs[p2] {
                        assert_eq!(dot(roots[a], roots[b]), 1);
                    }
                }
            }
        }
        vert_axis_pairs.push(pairs);
    }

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

    let mut tri_by_facets = [[None; 24]; 24];
    for (t, &[a, b]) in tri_facets.iter().enumerate() {
        tri_by_facets[a][b] = Some(t);
        tri_by_facets[b][a] = Some(t);
    }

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

    let mut facet_d3: Vec<Vec<(usize, i8)>> = Vec::with_capacity(24);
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

    // Coherent 3-sphere orientation of the 24 octahedral facets
    let mut oct_orient = [0i8; 24];
    let mut tri_to_facets: Vec<Vec<(usize, i8)>> = vec![Vec::new(); 96];
    for a in 0..24 {
        for &(t, s) in &facet_d3[a] {
            tri_to_facets[t].push((a, s));
        }
    }
    oct_orient[0] = 1;
    let mut oq = VecDeque::new();
    oq.push_back(0usize);
    while let Some(a) = oq.pop_front() {
        let sa = oct_orient[a];
        for &(t, st) in &facet_d3[a] {
            for &(b, stb) in &tri_to_facets[t] {
                if b == a {
                    continue;
                }
                let exp = -sa * st * stb;
                if oct_orient[b] == 0 {
                    oct_orient[b] = exp;
                    oq.push_back(b);
                } else {
                    assert_eq!(oct_orient[b], exp);
                }
            }
        }
    }

    // Build the 5 Coxeter generators of W(F_4) acting on the 24 roots and 96 triangles
    let root_map: HashMap<[i64; 4], usize> =
        roots.iter().enumerate().map(|(i, &r)| (r, i)).collect();
    let apply_gen = |f: &dyn Fn([i64; 4]) -> [i64; 4]| -> ([usize; 24], [usize; 96]) {
        let mut pf = [0usize; 24];
        for a in 0..24 {
            pf[a] = root_map[&f(roots[a])];
        }
        let mut pt = [0usize; 96];
        for t in 0..96 {
            let [a, b] = tri_facets[t];
            pt[t] = tri_by_facets[pf[a]][pf[b]].expect("Triangle image must exist");
        }
        (pf, pt)
    };
    let mut wf4_gens_facet = Vec::new();
    let mut wf4_gens_tri = Vec::new();
    let gen_fns: Vec<Box<dyn Fn([i64; 4]) -> [i64; 4]>> = vec![
        Box::new(|v| [v[1], v[0], v[2], v[3]]),
        Box::new(|v| [v[0], v[2], v[1], v[3]]),
        Box::new(|v| [v[0], v[1], v[3], v[2]]),
        Box::new(|v| [v[0], v[1], v[2], -v[3]]),
        Box::new(|v| {
            let h = (v[0] + v[1] + v[2] + v[3]) / 2;
            [v[0] - h, v[1] - h, v[2] - h, v[3] - h]
        }),
    ];
    for gf in &gen_fns {
        let (pf, pt) = apply_gen(gf.as_ref());
        wf4_gens_facet.push(pf);
        wf4_gens_tri.push(pt);
    }

    Cell24 {
        adj24,
        facet_verts,
        vert_facets,
        vert_axis_pairs,
        edge_facets,
        tri_facets,
        tri_by_facets,
        tri_d2,
        facet_d3,
        oct_orient,
        wf4_gens_facet,
        wf4_gens_tri,
    }
}

/// Enumerate all 1152 elements of W(F_4) as facet permutations, together with triangle permutations.
fn enumerate_wf4(c24: &Cell24) -> Vec<([usize; 24], [usize; 96])> {
    let mut id_f = [0usize; 24];
    let mut id_t = [0usize; 96];
    for i in 0..24 {
        id_f[i] = i;
    }
    for i in 0..96 {
        id_t[i] = i;
    }
    let mut elems = vec![(id_f, id_t)];
    let mut seen: HashSet<[usize; 24]> = HashSet::from([id_f]);
    let mut h = 0usize;
    while h < elems.len() {
        let (cf, ct) = elems[h];
        h += 1;
        for g in 0..c24.wf4_gens_facet.len() {
            let gf = &c24.wf4_gens_facet[g];
            let gt = &c24.wf4_gens_tri[g];
            let mut nf = [0usize; 24];
            for i in 0..24 {
                nf[i] = gf[cf[i]];
            }
            if seen.insert(nf) {
                let mut nt = [0usize; 96];
                for i in 0..96 {
                    nt[i] = gt[ct[i]];
                }
                elems.push((nf, nt));
            }
        }
    }
    assert_eq!(elems.len(), 1152, "W(F_4) must have order 1152");
    elems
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

fn build_w4_congruence_tower(
    g: &Mat5,
    w4: &Group2Adic,
) -> Vec<(String, String, Vec<[usize; 24]>)> {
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
            assert!(bad_bits.iter().all(|b| !span.contains(b)));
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
    tower
}

// =================================================================================================
// 3. EXACT GF(3) LINEAR ALGEBRA
// =================================================================================================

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

// =================================================================================================
// 4. EXACT LOCAL BALL ACYCLICITY AUDIT: H_2(K*(B_r); GF(3)) = 0 AND H_2(dC_0; GF(3)) = 0
// =================================================================================================

struct LocalBallAudit {
    label: String,
    radius: usize,
    shells: Vec<usize>,
    f0_dual: usize,
    f1_dual: usize,
    f2_dual: usize,
    f3_dual: usize,
    nil_d1_d2_defects: usize,
    nil_d2_d3_defects: usize,
    rk_d1_dual: usize,
    rk_d2_dual: usize,
    rk_d3_dual: usize,
    b0: usize,
    b1: usize,
    b2: usize,
    b3: usize,
    h2_is_zero: bool,
}

fn audit_local_ball_acyclicity(f_mats: &[Mat5; 24], c24: &Cell24, radius: usize) -> LocalBallAudit {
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
    let mut shells = vec![0usize; radius + 1];
    for &d in &depth {
        shells[d] += 1;
    }
    let mut next_opt: Vec<[Option<usize>; 24]> = vec![[None; 24]; n];
    for x in 0..n {
        for a in 0..24 {
            let nm = mat5_mul(&mats[x], &f_mats[a]);
            let nc = mat5_vec(&nm, &c0);
            if let Some(&y) = center_to_id.get(&nc) {
                next_opt[x][a] = Some(y);
            }
        }
    }
    // Verify exact bipartiteness inside B_r
    for x in 0..n {
        for a in 0..24 {
            if let Some(y) = next_opt[x][a] {
                assert_ne!(depth[x] % 2, depth[y] % 2, "B_r must be bipartite");
                assert_eq!(next_opt[y][a], Some(x), "B_r adjacency must be involutive");
            }
        }
    }

    // Dual 1-cells (interior octahedra connecting two cells in B_r)
    let mut oct_id: Vec<Option<usize>> = vec![None; n * 24];
    let mut oct_cells: Vec<(usize, usize)> = Vec::new();
    for x in 0..n {
        for a in 0..24 {
            if oct_id[x * 24 + a].is_some() {
                continue;
            }
            if let Some(y) = next_opt[x][a] {
                let id = oct_cells.len();
                oct_id[x * 24 + a] = Some(id);
                oct_id[y * 24 + a] = Some(id);
                oct_cells.push((x, y));
            }
        }
    }
    let n_oct = oct_cells.len();

    // Dual 2-cells (interior triangles whose all 4 cells lie in B_r)
    let mut tri_id: Vec<Option<usize>> = vec![None; n * 96];
    let mut tri_rep: Vec<(usize, usize)> = Vec::new();
    for q in 0..n {
        for t in 0..96 {
            if tri_id[q * 96 + t].is_some() {
                continue;
            }
            let [a, b] = c24.tri_facets[t];
            let (Some(qa), Some(qb)) = (next_opt[q][a], next_opt[q][b]) else {
                continue;
            };
            let Some(qab) = next_opt[qa][b] else {
                continue;
            };
            assert_eq!(next_opt[qb][a], Some(qab));
            let id = tri_rep.len();
            tri_rep.push((q, t));
            for x in [q, qa, qb, qab] {
                tri_id[x * 96 + t] = Some(id);
            }
        }
    }
    let n_tri = tri_rep.len();

    // Dual 3-cells (interior edges whose all 8 cells lie in B_r)
    let mut edge_id: Vec<Option<usize>> = vec![None; n * 96];
    let mut edge_rep: Vec<(usize, usize)> = Vec::new();
    for q in 0..n {
        for e in 0..96 {
            if edge_id[q * 96 + e].is_some() {
                continue;
            }
            let [a, b, c] = c24.edge_facets[e];
            let (Some(qa), Some(qb), Some(qc)) = (next_opt[q][a], next_opt[q][b], next_opt[q][c])
            else {
                continue;
            };
            let (Some(qab), Some(qac), Some(qbc)) =
                (next_opt[qa][b], next_opt[qa][c], next_opt[qb][c])
            else {
                continue;
            };
            let Some(qabc) = next_opt[qab][c] else {
                continue;
            };
            let id = edge_rep.len();
            edge_rep.push((q, e));
            for x in [q, qa, qb, qc, qab, qac, qbc, qabc] {
                edge_id[x * 96 + e] = Some(id);
            }
        }
    }
    let n_edge = edge_rep.len();

    // Build exact dual boundary matrices d1* (n x n_oct), d2* (n_oct x n_tri), d3* (n_tri x n_edge)
    let mut d1_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n];
    for (oid, &(q1, q2)) in oct_cells.iter().enumerate() {
        let (q_even, q_odd) = if depth[q1] % 2 == 0 {
            (q1, q2)
        } else {
            (q2, q1)
        };
        d1_rows[q_odd].push((oid, 1));
        d1_rows[q_even].push((oid, 2));
    }

    let mut d2_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_oct];
    let mut seen_o = vec![false; n_oct];
    for x in 0..n {
        if depth[x] % 2 != 0 {
            continue;
        }
        for a in 0..24 {
            let Some(oid) = oct_id[x * 24 + a] else {
                continue;
            };
            if seen_o[oid] {
                continue;
            }
            seen_o[oid] = true;
            let oa = c24.oct_orient[a];
            for &(t, s) in &c24.facet_d3[a] {
                if let Some(tid) = tri_id[x * 96 + t] {
                    d2_rows[oid].push((tid, (oa * s).rem_euclid(3) as u8));
                }
            }
        }
    }

    let mut d3_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_edge];
    for (tid, &(x, t)) in tri_rep.iter().enumerate() {
        for &(e, s) in &c24.tri_d2[t] {
            if let Some(eid) = edge_id[x * 96 + e] {
                d3_rows[eid].push((tid, s.rem_euclid(3) as u8));
            }
        }
    }

    // Verify nilpotency d1* d2* = 0 and d2* d3* = 0 (transposed: d3_rows * d2_rows^T = 0)
    let mut nil12 = 0usize;
    for x in 0..n {
        let mut acc: HashMap<usize, u8> = HashMap::new();
        for &(oid, s1) in &d1_rows[x] {
            for &(tid, s2) in &d2_rows[oid] {
                let e = acc.entry(tid).or_insert(0);
                *e = (*e + s1 * s2) % 3;
            }
        }
        for &v in acc.values() {
            if v != 0 {
                nil12 += 1;
            }
        }
    }
    let mut tri_to_edges: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_tri];
    for (eid, row) in d3_rows.iter().enumerate() {
        for &(tid, s) in row {
            tri_to_edges[tid].push((eid, s));
        }
    }
    let mut nil23 = 0usize;
    for oid in 0..n_oct {
        let mut acc: HashMap<usize, u8> = HashMap::new();
        for &(tid, s2) in &d2_rows[oid] {
            for &(eid, s3) in &tri_to_edges[tid] {
                let e = acc.entry(eid).or_insert(0);
                *e = (*e + s2 * s3) % 3;
            }
        }
        for &v in acc.values() {
            if v != 0 {
                nil23 += 1;
            }
        }
    }
    assert_eq!(nil12, 0, "d1* d2* = 0 failed on B_{radius}");
    assert_eq!(nil23, 0, "d2* d3* = 0 failed on B_{radius}");

    let rk1 = gf3_build_basis(n_oct, &d1_rows).rank;
    let rk2 = gf3_build_basis(n_tri, &d2_rows).rank;
    let rk3 = gf3_build_basis(n_tri, &d3_rows).rank;
    let b0 = n - rk1;
    let b1 = n_oct - rk1 - rk2;
    let b2 = n_tri - rk2 - rk3;
    let b3 = n_edge - rk3;

    LocalBallAudit {
        label: format!("K*(B_{radius})"),
        radius,
        shells,
        f0_dual: n,
        f1_dual: n_oct,
        f2_dual: n_tri,
        f3_dual: n_edge,
        nil_d1_d2_defects: nil12,
        nil_d2_d3_defects: nil23,
        rk_d1_dual: rk1,
        rk_d2_dual: rk2,
        rk_d3_dual: rk3,
        b0,
        b1,
        b2,
        b3,
        h2_is_zero: b2 == 0,
    }
}

/// Exact GF(3) homology of the boundary 3-sphere dC_0 of a single 24-cell (verifies H_2(dC_0; F_3) = 0).
fn audit_single_24cell_boundary(c24: &Cell24) -> (usize, usize, usize, usize) {
    // Vertices: 24, Edges: 96, Tris: 96, Octs: 24
    // Build d2 (96 edges x 96 tris) and d3 (24 octs x 96 tris)
    let mut d2_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); 96];
    for t in 0..96 {
        for &(e, s) in &c24.tri_d2[t] {
            d2_rows[e].push((t, s.rem_euclid(3) as u8));
        }
    }
    let mut d3_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); 24];
    for a in 0..24 {
        let oa = c24.oct_orient[a];
        for &(t, s) in &c24.facet_d3[a] {
            d3_rows[a].push((t, (oa * s).rem_euclid(3) as u8));
        }
    }
    let rk_d2 = gf3_build_basis(96, &d2_rows).rank;
    let rk_d3 = gf3_build_basis(96, &d3_rows).rank;
    // Also d1 (24 verts x 96 edges): connected 24-cell skeleton has rk_d1 = 23
    let b0 = 1usize;
    let b1 = 96 - 23 - rk_d2;
    let b2 = 96 - rk_d2 - rk_d3;
    let b3 = 24 - rk_d3;
    assert_eq!((b0, b1, b2, b3), (1, 0, 0, 1));
    (b0, b1, b2, b3)
}

// =================================================================================================
// 5. PRINCIPAL CONGRUENCE CUSP PARABOLIC SCALING IN O^+(4,1; Z[sqrt(2)])
// =================================================================================================

struct ParabolicWitness {
    vertex_idx: usize,
    axis_facets: [usize; 2],
    nilpotent_n3_zero_all_72: bool,
    n2_nonzero_all_72: bool,
    axis_commute_all_24: bool,
    witness_entry_row: usize,
    witness_entry_col: usize,
    witness_n2_a: i64,
    witness_n2_b: i64,
}

struct PrimeCongruenceCuspRow {
    modulus_label: String,
    prime_p: u64,
    is_split_prime_ideal: bool,
    residue_field_size: u64,
    translation_order: u64,
    cusp_loop_length_cubes: u64,
    cusp_2torus_area_squares: u64,
    no_reflection_in_kernel: bool,
    so41_group_order_approx_log10: f64,
    cusp_area_exponent_alpha: f64,
}

struct TwoAdicCuspRow {
    level_m: u32,
    modulus_label: String,
    translation_order: u64,
    cusp_loop_length_cubes: u64,
    cusp_2torus_area_squares: u64,
    no_reflection_in_kernel: bool,
}

fn mat5_mod_p_z2(m: &Mat5, p: i64) -> [[(i64, i64); 5]; 5] {
    let mut out = [[(0i64, 0i64); 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = (m[i][j].a.rem_euclid(p), m[i][j].b.rem_euclid(p));
        }
    }
    out
}

fn mat5_mul_mod_p_z2(
    x: &[[(i64, i64); 5]; 5],
    y: &[[(i64, i64); 5]; 5],
    p: i64,
) -> [[(i64, i64); 5]; 5] {
    let mut out = [[(0i64, 0i64); 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut sa = 0i64;
            let mut sb = 0i64;
            for k in 0..5 {
                let (xa, xb) = x[i][k];
                let (ya, yb) = y[k][j];
                sa += xa * ya + 2 * xb * yb;
                sb += xa * yb + xb * ya;
            }
            out[i][j] = (sa.rem_euclid(p), sb.rem_euclid(p));
        }
    }
    out
}

fn mat5_is_id_mod_p_z2(x: &[[(i64, i64); 5]; 5], p: i64) -> bool {
    let one = 1i64.rem_euclid(p);
    for i in 0..5 {
        for j in 0..5 {
            let want = if i == j { (one, 0) } else { (0, 0) };
            if x[i][j] != want {
                return false;
            }
        }
    }
    true
}

fn mat5_mod_split_fp(m: &Mat5, p: i64, sqrt2_mod_p: i64) -> [[i64; 5]; 5] {
    let mut out = [[0i64; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = (m[i][j].a + m[i][j].b * sqrt2_mod_p).rem_euclid(p);
        }
    }
    out
}

fn mat5_mul_fp(x: &[[i64; 5]; 5], y: &[[i64; 5]; 5], p: i64) -> [[i64; 5]; 5] {
    let mut out = [[0i64; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = 0i64;
            for k in 0..5 {
                s += x[i][k] * y[k][j];
            }
            out[i][j] = s.rem_euclid(p);
        }
    }
    out
}

fn mat5_is_id_fp(x: &[[i64; 5]; 5]) -> bool {
    for i in 0..5 {
        for j in 0..5 {
            if x[i][j] != if i == j { 1 } else { 0 } {
                return false;
            }
        }
    }
    true
}

fn mat5_mod_2adic(m: &Mat5, level_m: u32) -> [[(i64, i64); 5]; 5] {
    let mod_a: i64 = 1i64 << ((level_m + 1) / 2);
    let mod_b: i64 = 1i64 << (level_m / 2);
    let mut out = [[(0i64, 0i64); 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = (m[i][j].a.rem_euclid(mod_a), m[i][j].b.rem_euclid(mod_b));
        }
    }
    out
}

fn mat5_mul_2adic(
    x: &[[(i64, i64); 5]; 5],
    y: &[[(i64, i64); 5]; 5],
    level_m: u32,
) -> [[(i64, i64); 5]; 5] {
    let mod_a: i64 = 1i64 << ((level_m + 1) / 2);
    let mod_b: i64 = 1i64 << (level_m / 2);
    let mut out = [[(0i64, 0i64); 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut sa = 0i64;
            let mut sb = 0i64;
            for k in 0..5 {
                let (xa, xb) = x[i][k];
                let (ya, yb) = y[k][j];
                sa += xa * ya + 2 * xb * yb;
                sb += xa * yb + xb * ya;
            }
            out[i][j] = (sa.rem_euclid(mod_a), sb.rem_euclid(mod_b));
        }
    }
    out
}

fn mat5_is_id_2adic(x: &[[(i64, i64); 5]; 5], level_m: u32) -> bool {
    let mod_a: i64 = 1i64 << ((level_m + 1) / 2);
    let one = 1i64.rem_euclid(mod_a);
    for i in 0..5 {
        for j in 0..5 {
            let want = if i == j { (one, 0) } else { (0, 0) };
            if x[i][j] != want {
                return false;
            }
        }
    }
    true
}

fn audit_principal_congruence_parabolic_scaling(
    f_mats: &[Mat5; 24],
    c24: &Cell24,
) -> (ParabolicWitness, Vec<PrimeCongruenceCuspRow>, Vec<TwoAdicCuspRow>) {
    let id5 = mat5_id();
    let zero5 = mat5_zero();

    // Verify all 24 ideal vertices x 3 parabolic translation axes = 72 unipotent parabolics
    let mut all_n3_zero = true;
    let mut all_n2_nonzero = true;
    let mut all_commute = true;
    let mut sample_t: Option<Mat5> = None;
    let mut sample_fa: Option<Mat5> = None;
    let mut witness = ParabolicWitness {
        vertex_idx: 0,
        axis_facets: [0, 0],
        nilpotent_n3_zero_all_72: false,
        n2_nonzero_all_72: false,
        axis_commute_all_24: false,
        witness_entry_row: 0,
        witness_entry_col: 0,
        witness_n2_a: 0,
        witness_n2_b: 0,
    };

    for v in 0..24 {
        let pairs = c24.vert_axis_pairs[v];
        let mut ts = [id5; 3];
        for axis in 0..3 {
            let [a, b] = pairs[axis];
            let t = mat5_mul(&f_mats[a], &f_mats[b]);
            ts[axis] = t;
            let n = mat5_sub(&t, &id5);
            let n2 = mat5_mul(&n, &n);
            let n3 = mat5_mul(&n2, &n);
            if n3 != zero5 {
                all_n3_zero = false;
            }
            if n2 == zero5 {
                all_n2_nonzero = false;
            }
            if v == 0 && axis == 0 {
                sample_t = Some(t);
                sample_fa = Some(f_mats[a]);
                // Pick the smallest-index pure-integer nonzero entry of N^2 as Lean witness
                let mut found = false;
                for i in 0..5 {
                    for j in 0..5 {
                        if n2[i][j].a != 0 && n2[i][j].b == 0 && !found {
                            witness.vertex_idx = v;
                            witness.axis_facets = [a, b];
                            witness.witness_entry_row = i;
                            witness.witness_entry_col = j;
                            witness.witness_n2_a = n2[i][j].a;
                            witness.witness_n2_b = n2[i][j].b;
                            found = true;
                        }
                    }
                }
                assert!(found, "N^2 must have a pure-integer nonzero entry");
            }
        }
        for i in 0..3 {
            for j in (i + 1)..3 {
                if mat5_mul(&ts[i], &ts[j]) != mat5_mul(&ts[j], &ts[i]) {
                    all_commute = false;
                }
            }
        }
    }
    witness.nilpotent_n3_zero_all_72 = all_n3_zero;
    witness.n2_nonzero_all_72 = all_n2_nonzero;
    witness.axis_commute_all_24 = all_commute;
    assert!(all_n3_zero && all_n2_nonzero && all_commute);

    let t0 = sample_t.unwrap();
    let fa0 = sample_fa.unwrap();

    // Verify all 72 parabolic translations have identical order mod p for each tested prime p
    let mut prime_rows = Vec::new();
    let primes_principal: &[u64] = &[2, 3, 5, 7, 11, 13, 17, 19, 23];
    for &p in primes_principal {
        let p_i = p as i64;
        let t_mod = mat5_mod_p_z2(&t0, p_i);
        let fa_mod = mat5_mod_p_z2(&fa0, p_i);
        let mut cur = t_mod;
        let mut ord = 1u64;
        let mut no_refl = !mat5_is_id_mod_p_z2(&fa_mod, p_i);
        while !mat5_is_id_mod_p_z2(&cur, p_i) {
            let fa_cur = mat5_mul_mod_p_z2(&fa_mod, &cur, p_i);
            if mat5_is_id_mod_p_z2(&fa_cur, p_i) {
                no_refl = false;
            }
            cur = mat5_mul_mod_p_z2(&cur, &t_mod, p_i);
            ord += 1;
            assert!(ord <= 4 * p + 4, "Unexpected parabolic order mod {p}");
        }
        // Also check all 72 parabolics share this exact order for p <= 11
        if p <= 11 {
            for v in 0..24 {
                for axis in 0..3 {
                    let [a, b] = c24.vert_axis_pairs[v][axis];
                    let tv = mat5_mod_p_z2(&mat5_mul(&f_mats[a], &f_mats[b]), p_i);
                    let mut c = tv;
                    let mut o = 1u64;
                    while !mat5_is_id_mod_p_z2(&c, p_i) {
                        c = mat5_mul_mod_p_z2(&c, &tv, p_i);
                        o += 1;
                    }
                    assert_eq!(o, ord, "All 72 parabolics must share order mod {p}");
                }
            }
        }
        let l_cusp = 2 * ord;
        let a_cusp = l_cusp * l_cusp;
        // O_K / (p) has size p^2; |SO(4,1; O_K/(p))| = Theta((p^2)^10) = Theta(p^20) for inert p,
        // or |SO(4,1; F_p)|^2 = Theta(p^20) for split p when reducing by full (p).
        let q = (p as f64) * (p as f64);
        let log10_ord = if p == 2 {
            (2048.0f64).log10()
        } else {
            // Exact |SO(5, F_q)| = q^4 (q^2 - 1)(q^4 - 1) for inert, or (p^4(p^2-1)(p^4-1))^2 for split
            if p % 8 == 1 || p % 8 == 7 {
                let pf = p as f64;
                2.0 * (4.0 * pf.log10() + (pf * pf - 1.0).log10() + (pf.powi(4) - 1.0).log10())
            } else {
                4.0 * q.log10() + (q * q - 1.0).log10() + (q.powi(4) - 1.0).log10()
            }
        };
        let alpha = if p == 2 { 0.0 } else { 0.1 }; // p^2 vs p^20 -> N^{1/10} for full (p)
        prime_rows.push(PrimeCongruenceCuspRow {
            modulus_label: format!("Z[sqrt(2)]/({p})"),
            prime_p: p,
            is_split_prime_ideal: false,
            residue_field_size: p * p,
            translation_order: ord,
            cusp_loop_length_cubes: l_cusp,
            cusp_2torus_area_squares: a_cusp,
            no_reflection_in_kernel: no_refl,
            so41_group_order_approx_log10: log10_ord,
            cusp_area_exponent_alpha: alpha,
        });
    }

    // Split prime ideals p_ideal | (p) for p == +/-1 (mod 8): O_K / p_ideal ~= F_p, |SO(4,1; F_p)| = Theta(p^10),
    // giving the sharp Guth-Lubotzky / cusp-area exponent alpha = 2/10 = 1/5!
    let split_specs: &[(u64, i64)] = &[(7, 3), (17, 6), (23, 5), (31, 8)];
    for &(p, r_sqrt2) in split_specs {
        let p_i = p as i64;
        assert_eq!((r_sqrt2 * r_sqrt2).rem_euclid(p_i), 2);
        let t_fp = mat5_mod_split_fp(&t0, p_i, r_sqrt2);
        let fa_fp = mat5_mod_split_fp(&fa0, p_i, r_sqrt2);
        let mut cur = t_fp;
        let mut ord = 1u64;
        let mut no_refl = !mat5_is_id_fp(&fa_fp);
        while !mat5_is_id_fp(&cur) {
            let fa_cur = mat5_mul_fp(&fa_fp, &cur, p_i);
            if mat5_is_id_fp(&fa_cur) {
                no_refl = false;
            }
            cur = mat5_mul_fp(&cur, &t_fp, p_i);
            ord += 1;
            assert!(ord <= 2 * p + 2);
        }
        assert_eq!(ord, p, "Split prime ideal order must equal p");
        let l_cusp = 2 * ord;
        let a_cusp = l_cusp * l_cusp;
        let pf = p as f64;
        let log10_ord = 4.0 * pf.log10() + (pf * pf - 1.0).log10() + (pf.powi(4) - 1.0).log10();
        prime_rows.push(PrimeCongruenceCuspRow {
            modulus_label: format!("F_{p} (split ideal sqrt(2)={r_sqrt2})"),
            prime_p: p,
            is_split_prime_ideal: true,
            residue_field_size: p,
            translation_order: ord,
            cusp_loop_length_cubes: l_cusp,
            cusp_2torus_area_squares: a_cusp,
            no_reflection_in_kernel: no_refl,
            so41_group_order_approx_log10: log10_ord,
            cusp_area_exponent_alpha: 0.2, // p^2 vs p^10 -> N^{1/5}
        });
    }

    // 2-adic tower mod (sqrt(2))^m for m = 2..=8 showing exact step-function cusp expansion
    let mut two_adic_rows = Vec::new();
    for m in 2..=8u32 {
        let t_2 = mat5_mod_2adic(&t0, m);
        let fa_2 = mat5_mod_2adic(&fa0, m);
        let mut cur = t_2;
        let mut ord = 1u64;
        let mut no_refl = !mat5_is_id_2adic(&fa_2, m);
        while !mat5_is_id_2adic(&cur, m) {
            let fa_cur = mat5_mul_2adic(&fa_2, &cur, m);
            if mat5_is_id_2adic(&fa_cur, m) {
                no_refl = false;
            }
            cur = mat5_mul_2adic(&cur, &t_2, m);
            ord += 1;
            assert!(ord <= 256);
        }
        let l_cusp = 2 * ord;
        let a_cusp = l_cusp * l_cusp;
        two_adic_rows.push(TwoAdicCuspRow {
            level_m: m,
            modulus_label: format!("Z[sqrt(2)]/(sqrt(2))^{m}"),
            translation_order: ord,
            cusp_loop_length_cubes: l_cusp,
            cusp_2torus_area_squares: a_cusp,
            no_reflection_in_kernel: no_refl,
        });
    }

    (witness, prime_rows, two_adic_rows)
}

// =================================================================================================
// 6. CUSP 3-TORUS DECOMPOSITION, CUSP 2-TORUS X-CYCLES, SYMMETRY ORBITS & TIGHTENED DISTANCE BOUNDS
// =================================================================================================

struct MinCycleSearch {
    best_nontriv: usize,
    best_vec: Option<Vec<u8>>,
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
        best_vec: Option<Vec<u8>>,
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
            if wt > 0 && !gf3_in_span(st.stab_basis, assign) && wt < st.best_nontriv {
                st.best_nontriv = wt;
                st.best_vec = Some(assign.to_vec());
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
        best_vec: None,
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
        best_vec: st.best_vec,
        hit_limit: st.hit_limit,
    }
}

/// Deterministic BFS-ordered low-weight nullspace upper bound: searches multiple deterministic
/// BFS variable orderings (rooted at different local triangles) to find compact nontrivial logicals.
fn deterministic_low_weight_logical_ub(
    n_vars: usize,
    check_rows: &[Vec<(usize, u8)>],
    var_to_checks: &[Vec<(usize, u8)>],
    stab_basis: &Gf3Basis,
    seed_vars: &[usize],
) -> Option<usize> {
    let mut best: Option<usize> = None;
    for &seed in seed_vars {
        // Order variables by BFS distance from `seed` in the Tanner graph so free variables
        // are placed near `seed` and back-substitution yields localized cycles.
        let mut order = Vec::with_capacity(n_vars);
        let mut seen = vec![false; n_vars];
        let mut q = VecDeque::new();
        seen[seed] = true;
        q.push_back(seed);
        while let Some(v) = q.pop_front() {
            order.push(v);
            for &(c, _) in &var_to_checks[v] {
                for &(u, _) in &check_rows[c] {
                    if !seen[u] {
                        seen[u] = true;
                        q.push_back(u);
                    }
                }
            }
        }
        for v in 0..n_vars {
            if !seen[v] {
                order.push(v);
            }
        }
        // Reverse order so variables closest to `seed` get the largest column indices (preferred as free vars!)
        order.reverse();
        let mut pos_of = vec![0usize; n_vars];
        for (idx, &v) in order.iter().enumerate() {
            pos_of[v] = idx;
        }
        let perm_rows: Vec<Vec<(usize, u8)>> = check_rows
            .iter()
            .map(|r| r.iter().map(|&(v, s)| (pos_of[v], s)).collect())
            .collect();
        let basis = gf3_build_basis(n_vars, &perm_rows);

        let mut checked = 0usize;
        for free_col in (0..n_vars).rev() {
            if basis.pivots[free_col].is_some() {
                continue;
            }
            let mut vp = vec![0u8; n_vars];
            vp[free_col] = 1;
            for c in (0..free_col).rev() {
                if let Some(ref pr) = basis.pivots[c] {
                    let mut acc = 0u32;
                    for &(j, val) in pr {
                        if j != c && vp[j] != 0 {
                            acc += (val as u32) * (vp[j] as u32);
                        }
                    }
                    vp[c] = ((3 - (acc % 3)) % 3) as u8;
                }
            }
            let mut v = vec![0u8; n_vars];
            for (idx, &orig) in order.iter().enumerate() {
                v[orig] = vp[idx];
            }
            if !gf3_in_span(stab_basis, &v) {
                let wt = v.iter().filter(|&&x| x != 0).count();
                best = Some(best.map_or(wt, |b| b.min(wt)));
                checked += 1;
                if checked >= 12 {
                    break;
                }
            }
        }
    }
    best
}

/// Compute exact stabilizer orbits of the 96 triangles of cell 0 under Aut_0(M) <= W(F_4).
/// Verified by exact BFS graph-automorphism check on `next`.
fn compute_tri_aut_orbits(
    next: &[[usize; 24]],
    wf4: &[([usize; 24], [usize; 96])],
) -> (usize, Vec<usize>) {
    let n = next.len();
    let mut aut_tris: Vec<[usize; 96]> = Vec::new();
    let mut phi = vec![usize::MAX; n];
    let mut used_img = vec![false; n];
    let mut q = VecDeque::with_capacity(n);

    for (pf, pt) in wf4 {
        phi.fill(usize::MAX);
        used_img.fill(false);
        q.clear();
        phi[0] = 0;
        used_img[0] = true;
        q.push_back(0);
        let mut ok = true;
        while let Some(u) = q.pop_front() {
            let pu = phi[u];
            for a in 0..24 {
                let v = next[u][a];
                let pv = next[pu][pf[a]];
                if phi[v] == usize::MAX {
                    if used_img[pv] {
                        ok = false;
                        break;
                    }
                    phi[v] = pv;
                    used_img[pv] = true;
                    q.push_back(v);
                } else if phi[v] != pv {
                    ok = false;
                    break;
                }
            }
            if !ok {
                break;
            }
        }
        if ok {
            aut_tris.push(*pt);
        }
    }

    // Partition 0..96 into orbits under aut_tris
    let mut visited = [false; 96];
    let mut reps = Vec::new();
    for t in 0..96 {
        if visited[t] {
            continue;
        }
        reps.push(t);
        for pt in &aut_tris {
            visited[pt[t]] = true;
        }
    }
    (aut_tris.len(), reps)
}

struct CuspAndDistanceReport {
    label: String,
    kind: String,
    homology_computed: bool,
    n_cells: usize,
    n_qubits: usize,
    k_logical: usize,
    rate: f64,
    betti: [usize; 5],
    n_cusps: usize,
    cusp_min_cubes: usize,
    cusp_max_cubes: usize,
    cusp_min_axis_loop: usize,
    cusp_max_axis_loop: usize,
    cusp_2torus_slices_tested: usize,
    cusp_2torus_syndrome_defects: usize,
    cusp_2torus_nontrivial_count: usize,
    cusp_2torus_min_area: usize,
    cusp_2torus_nontrivial_min_area: usize,
    aut0_order: usize,
    tri_orbit_count: usize,
    d_z_lb: usize,
    d_z_ub: usize,
    d_z_is_exact: bool,
    d_x_lb: usize,
    d_x_ub: usize,
    d_x_is_exact: bool,
    d_cert_lb: usize,
    d_cert_ub: usize,
    k_d2_over_n_lb: f64,
    k_d2_over_n_ub: f64,
    min_z_witness_cells: usize,
    min_z_witness_cusps: usize,
    min_x_witness_cells: usize,
    min_x_witness_cusps: usize,
}

fn analyze_manifold_cusps_and_distances(
    label: &str,
    kind: &str,
    next: &[[usize; 24]],
    c24: &Cell24,
    wf4: &[([usize; 24], [usize; 96])],
    run_homology: bool,
    max_w_z: usize,
    max_w_x: usize,
    node_limit: usize,
) -> CuspAndDistanceReport {
    let n = next.len();
    // BFS bipartition
    let mut dist = vec![usize::MAX; n];
    let mut q = VecDeque::new();
    dist[0] = 0;
    q.push_back(0);
    while let Some(u) = q.pop_front() {
        for a in 0..24 {
            let v = next[u][a];
            if dist[v] == usize::MAX {
                dist[v] = dist[u] + 1;
                q.push_back(v);
            }
        }
    }

    // Exact cusp decomposition: each cusp is a connected component of (g, v) under the 6 facets at v.
    // Because every reflection F_a at v fixes ideal vertex v, each cusp lives at a single vertex label v.
    let mut cusp_of = vec![usize::MAX; n * 24];
    let mut cusps: Vec<(usize, Vec<usize>)> = Vec::new(); // (v, list of cells g)
    for v in 0..24 {
        let fs = c24.vert_facets[v];
        for g0 in 0..n {
            if cusp_of[g0 * 24 + v] != usize::MAX {
                continue;
            }
            let cid = cusps.len();
            let mut cells = Vec::new();
            let mut cq = VecDeque::new();
            cusp_of[g0 * 24 + v] = cid;
            cq.push_back(g0);
            while let Some(u) = cq.pop_front() {
                cells.push(u);
                for &a in &fs {
                    let w = next[u][a];
                    if cusp_of[w * 24 + v] == usize::MAX {
                        cusp_of[w * 24 + v] = cid;
                        cq.push_back(w);
                    }
                }
            }
            cusps.push((v, cells));
        }
    }
    let n_cusps = cusps.len();
    let cusp_min_cubes = cusps.iter().map(|c| c.1.len()).min().unwrap();
    let cusp_max_cubes = cusps.iter().map(|c| c.1.len()).max().unwrap();

    // Exact axis loop lengths inside every cusp (alternating opposite facets a+, a-)
    let mut cusp_min_axis_loop = usize::MAX;
    let mut cusp_max_axis_loop = 0usize;
    let mut cusp_2torus_min_area = usize::MAX;
    for &(v, ref cells) in &cusps {
        let g0 = cells[0];
        let pairs = c24.vert_axis_pairs[v];
        let mut lens = [0usize; 3];
        for axis in 0..3 {
            let [ap, am] = pairs[axis];
            let mut cur = g0;
            let mut steps = 0usize;
            loop {
                cur = next[cur][ap];
                steps += 1;
                if cur == g0 {
                    break;
                }
                cur = next[cur][am];
                steps += 1;
                if cur == g0 {
                    break;
                }
                assert!(steps <= 2 * cells.len() + 2);
            }
            lens[axis] = steps;
            cusp_min_axis_loop = cusp_min_axis_loop.min(steps);
            cusp_max_axis_loop = cusp_max_axis_loop.max(steps);
        }
        // Compute exact 2-plane orbit size for each of the 3 coordinate planes (0,1), (0,2), (1,2)
        for &(ax1, ax2) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let moves = [
                pairs[ax1][0],
                pairs[ax1][1],
                pairs[ax2][0],
                pairs[ax2][1],
            ];
            let mut plane = HashSet::new();
            let mut pq = VecDeque::new();
            plane.insert(g0);
            pq.push_back(g0);
            while let Some(u) = pq.pop_front() {
                for &a in &moves {
                    let w = next[u][a];
                    if plane.insert(w) {
                        pq.push_back(w);
                    }
                }
            }
            cusp_2torus_min_area = cusp_2torus_min_area.min(plane.len());
        }
    }

    if !run_homology {
        return CuspAndDistanceReport {
            label: label.to_string(),
            kind: kind.to_string(),
            homology_computed: false,
            n_cells: n,
            n_qubits: 24 * n,
            k_logical: 0,
            rate: 0.0,
            betti: [1, 0, 0, 0, 0],
            n_cusps,
            cusp_min_cubes,
            cusp_max_cubes,
            cusp_min_axis_loop,
            cusp_max_axis_loop,
            cusp_2torus_slices_tested: 0,
            cusp_2torus_syndrome_defects: 0,
            cusp_2torus_nontrivial_count: 0,
            cusp_2torus_min_area,
            cusp_2torus_nontrivial_min_area: 0,
            aut0_order: 0,
            tri_orbit_count: 0,
            d_z_lb: 0,
            d_z_ub: 0,
            d_z_is_exact: false,
            d_x_lb: 0,
            d_x_ub: 0,
            d_x_is_exact: false,
            d_cert_lb: 0,
            d_cert_ub: 0,
            k_d2_over_n_lb: 0.0,
            k_d2_over_n_ub: 0.0,
            min_z_witness_cells: 0,
            min_z_witness_cusps: 0,
            min_x_witness_cells: 0,
            min_x_witness_cusps: 0,
        };
    }

    // Build exact GF(3) chain complex (octahedra, triangles, edges)
    let mut oct_id = vec![usize::MAX; n * 24];
    let mut n_oct = 0usize;
    for q in 0..n {
        for a in 0..24 {
            if oct_id[q * 24 + a] != usize::MAX {
                continue;
            }
            let q2 = next[q][a];
            let id = n_oct;
            n_oct += 1;
            oct_id[q * 24 + a] = id;
            oct_id[q2 * 24 + a] = id;
        }
    }

    let mut tri_id = vec![usize::MAX; n * 96];
    let mut tri_cells: Vec<[usize; 4]> = Vec::with_capacity(24 * n);
    let mut tri_local_t: Vec<usize> = Vec::with_capacity(24 * n);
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
            tri_cells.push([q, qa, qb, qab]);
            tri_local_t.push(t);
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

    // H_Z = d3_rows (n_oct x n_tri)
    let mut d3_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_oct];
    let mut seen_o = vec![false; n_oct];
    for x in 0..n {
        if dist[x] % 2 != 0 {
            continue;
        }
        for a in 0..24 {
            let oid = oct_id[x * 24 + a];
            if seen_o[oid] {
                continue;
            }
            seen_o[oid] = true;
            let oa = c24.oct_orient[a];
            for &(t, s) in &c24.facet_d3[a] {
                d3_rows[oid].push((tri_id[x * 96 + t], (oa * s).rem_euclid(3) as u8));
            }
        }
    }

    // H_X = d2t_rows (n_edge x n_tri)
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
                d2t_rows[eid].push((tid, s.rem_euclid(3) as u8));
            }
        }
    }

    let z_basis = gf3_build_basis(n_tri, &d3_rows);
    let x_basis = gf3_build_basis(n_tri, &d2t_rows);
    let rk_z = z_basis.rank;
    let rk_x = x_basis.rank;
    let k = n_tri - rk_z - rk_x;
    let b0 = 1usize;
    let b1 = n_oct - (n - 1) - rk_z;
    let b2 = k;
    let b3 = n_edge - rk_x;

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

    // EXPLICIT CUSP 2-TORUS DUAL 2-CYCLE AUDIT:
    // For every cusp and every coordinate plane (ax1, ax2), construct the exact dual 2-torus chain
    // in C_2*(M; GF(3)), verify H_Z * x == 0 mod 3, and test homological nontriviality (x notin im(H_X^T)).
    let mut slices_tested = 0usize;
    let mut slice_syn_defects = 0usize;
    let mut slice_nontriv_count = 0usize;
    let mut slice_nontriv_min_area = usize::MAX;
    let mut best_x_vec_from_cusp: Option<Vec<u8>> = None;

    for &(v, ref cells) in &cusps {
        let g0 = cells[0];
        let pairs = c24.vert_axis_pairs[v];
        for &(ax1, ax2) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let moves = [
                pairs[ax1][0],
                pairs[ax1][1],
                pairs[ax2][0],
                pairs[ax2][1],
            ];
            let mut plane = BTreeSet::new();
            let mut pq = VecDeque::new();
            plane.insert(g0);
            pq.push_back(g0);
            while let Some(u) = pq.pop_front() {
                for &a in &moves {
                    let w = next[u][a];
                    if plane.insert(w) {
                        pq.push_back(w);
                    }
                }
            }
            // Collect all dual 2-squares (triangles) formed by pairs (a1 in ax1, a2 in ax2) inside `plane`
            let mut sq_set: BTreeSet<usize> = BTreeSet::new();
            for &u in &plane {
                for &a1 in &pairs[ax1] {
                    for &a2 in &pairs[ax2] {
                        let t = c24.tri_by_facets[a1][a2].expect("Perpendicular cube faces meet in a triangle");
                        sq_set.insert(tri_id[u * 96 + t]);
                    }
                }
            }
            let sq_list: Vec<usize> = sq_set.iter().copied().collect();
            // Build adjacency of squares in sq_set via shared octahedra in d3_rows
            let mut oct_to_sq: BTreeMap<usize, Vec<(usize, u8)>> = BTreeMap::new();
            for &tid in &sq_list {
                for &(oid, s) in &tri_to_octs[tid] {
                    oct_to_sq.entry(oid).or_default().push((tid, s));
                }
            }
            // Coherently orient the 2-torus over GF(3)
            let mut sq_sign: HashMap<usize, u8> = HashMap::new();
            let first_sq = sq_list[0];
            sq_sign.insert(first_sq, 1u8);
            let mut sq_q = VecDeque::new();
            sq_q.push_back(first_sq);
            let mut orient_ok = true;
            while let Some(tid) = sq_q.pop_front() {
                let st = sq_sign[&tid];
                for &(oid, s1) in &tri_to_octs[tid] {
                    let inc = &oct_to_sq[&oid];
                    if inc.len() != 2 {
                        orient_ok = false;
                        continue;
                    }
                    let (t2, s2) = if inc[0].0 == tid { inc[1] } else { inc[0] };
                    // Want st * s1 + st2 * s2 == 0 mod 3  =>  st2 = (-st * s1 * s2) mod 3 (since s2^2 == 1 mod 3)
                    let want = ((3 - ((st * s1 * s2) % 3)) % 3) as u8;
                    if let Some(&prev) = sq_sign.get(&t2) {
                        if prev != want {
                            orient_ok = false;
                        }
                    } else {
                        sq_sign.insert(t2, want);
                        sq_q.push_back(t2);
                    }
                }
            }
            assert!(orient_ok && sq_sign.len() == sq_list.len(), "Cusp 2-torus orientation must close cleanly on {label}");

            let mut x_vec = vec![0u8; n_tri];
            for (&tid, &val) in &sq_sign {
                x_vec[tid] = val;
            }
            // Verify H_Z * x_vec == 0 mod 3 across ALL octahedra
            let mut syn_err = 0usize;
            for row in &d3_rows {
                let mut acc = 0u32;
                for &(tid, s) in row {
                    acc += (s as u32) * (x_vec[tid] as u32);
                }
                if acc % 3 != 0 {
                    syn_err += 1;
                }
            }
            slices_tested += 1;
            slice_syn_defects += syn_err;
            if syn_err == 0 && !gf3_in_span(&x_basis, &x_vec) {
                slice_nontriv_count += 1;
                let area = sq_list.len();
                if area < slice_nontriv_min_area {
                    slice_nontriv_min_area = area;
                    best_x_vec_from_cusp = Some(x_vec);
                }
            }
        }
    }
    assert_eq!(slice_syn_defects, 0, "Every cusp 2-torus must be an exact X-cycle");

    // Symmetry-orbit-reduced exact iterative-deepening branch-and-bound distance certification.
    // Iterative deepening guarantees that even if weight `w` exceeds `node_limit`, all weights `< w`
    // remain strictly certified as lower bounds.
    let (aut0_order, tri_reps) = compute_tri_aut_orbits(next, wf4);

    let mut z_best = usize::MAX;
    let mut z_best_vec: Option<Vec<u8>> = None;
    let mut z_certified_absent_up_to = 0usize;
    for target_w in 1..=max_w_z {
        if z_best <= target_w {
            break;
        }
        let mut w_ok = true;
        for &t in &tri_reps {
            let start_tid = tri_id[t];
            let cap = target_w.min(z_best.saturating_sub(1));
            if cap < 1 {
                break;
            }
            let res = exact_min_cycle_gf3(
                n_tri,
                &d2t_rows,
                &tri_to_edges,
                &z_basis,
                cap,
                start_tid,
                node_limit,
            );
            if res.best_nontriv < z_best {
                z_best = res.best_nontriv;
                z_best_vec = res.best_vec;
            }
            if res.hit_limit {
                w_ok = false;
                break;
            }
        }
        if w_ok {
            if z_best <= target_w {
                z_certified_absent_up_to = z_best - 1;
                break;
            }
            z_certified_absent_up_to = target_w;
        } else {
            break;
        }
    }

    let mut x_best = if slice_nontriv_min_area < usize::MAX {
        slice_nontriv_min_area
    } else {
        usize::MAX
    };
    let mut x_best_vec: Option<Vec<u8>> = best_x_vec_from_cusp;
    let mut x_certified_absent_up_to = 0usize;
    for target_w in 1..=max_w_x {
        if x_best <= target_w {
            break;
        }
        let mut w_ok = true;
        for &t in &tri_reps {
            let start_tid = tri_id[t];
            let cap = target_w.min(x_best.saturating_sub(1));
            if cap < 1 {
                break;
            }
            let res = exact_min_cycle_gf3(
                n_tri,
                &d3_rows,
                &tri_to_octs,
                &x_basis,
                cap,
                start_tid,
                node_limit,
            );
            if res.best_nontriv < x_best {
                x_best = res.best_nontriv;
                x_best_vec = res.best_vec;
            }
            if res.hit_limit {
                w_ok = false;
                break;
            }
        }
        if w_ok {
            if x_best <= target_w {
                x_certified_absent_up_to = x_best - 1;
                break;
            }
            x_certified_absent_up_to = target_w;
        } else {
            break;
        }
    }

    let d_z_lb = z_certified_absent_up_to + 1;
    let mut d_z_ub = z_best;
    let d_z_is_exact = d_z_ub < usize::MAX && d_z_lb == d_z_ub;
    if !d_z_is_exact {
        let seeds: Vec<usize> = tri_reps.iter().take(4).map(|&t| tri_id[t]).collect();
        if let Some(ub) = deterministic_low_weight_logical_ub(n_tri, &d2t_rows, &tri_to_edges, &z_basis, &seeds) {
            d_z_ub = d_z_ub.min(ub);
        }
    }

    let d_x_lb = x_certified_absent_up_to + 1;
    let mut d_x_ub = x_best;
    let d_x_is_exact = d_x_ub < usize::MAX && d_x_lb == d_x_ub;
    if !d_x_is_exact && d_x_ub == usize::MAX {
        let seeds: Vec<usize> = tri_reps.iter().take(4).map(|&t| tri_id[t]).collect();
        if let Some(ub) = deterministic_low_weight_logical_ub(n_tri, &d3_rows, &tri_to_octs, &x_basis, &seeds) {
            d_x_ub = d_x_ub.min(ub);
        }
    }

    // Measure witness support geometry (how many distinct cells and cusps each minimal logical touches)
    let witness_geometry = |vec_opt: &Option<Vec<u8>>| -> (usize, usize) {
        let Some(ref v) = vec_opt else {
            return (0, 0);
        };
        let mut cell_set = HashSet::new();
        let mut cusp_set = HashSet::new();
        for (tid, &val) in v.iter().enumerate() {
            if val == 0 {
                continue;
            }
            let cells4 = tri_cells[tid];
            let lt = tri_local_t[tid];
            let [a, b] = c24.tri_facets[lt];
            // Ideal vertices of triangle lt are the 3 vertices shared by facets a and b
            for &cell in &cells4 {
                cell_set.insert(cell);
                for &vert in &c24.facet_verts[a] {
                    if c24.facet_verts[b].contains(&vert) {
                        cusp_set.insert(cusp_of[cell * 24 + vert]);
                    }
                }
            }
        }
        (cell_set.len(), cusp_set.len())
    };
    let (min_z_cells, min_z_cusps) = witness_geometry(&z_best_vec);
    let (min_x_cells, min_x_cusps) = witness_geometry(&x_best_vec);

    let d_cert_lb = d_z_lb.min(d_x_lb);
    let d_cert_ub = d_z_ub.min(d_x_ub);
    let k_d2_over_n_lb = ((k as f64) * (d_cert_lb as f64) * (d_cert_lb as f64)) / (n_tri as f64);
    let k_d2_over_n_ub = ((k as f64) * (d_cert_ub as f64) * (d_cert_ub as f64)) / (n_tri as f64);

    CuspAndDistanceReport {
        label: label.to_string(),
        kind: kind.to_string(),
        homology_computed: true,
        n_cells: n,
        n_qubits: n_tri,
        k_logical: k,
        rate: (k as f64) / (n_tri as f64),
        betti: [b0, b1, b2, b3, 0],
        n_cusps,
        cusp_min_cubes,
        cusp_max_cubes,
        cusp_min_axis_loop,
        cusp_max_axis_loop,
        cusp_2torus_slices_tested: slices_tested,
        cusp_2torus_syndrome_defects: slice_syn_defects,
        cusp_2torus_nontrivial_count: slice_nontriv_count,
        cusp_2torus_min_area,
        cusp_2torus_nontrivial_min_area: if slice_nontriv_min_area == usize::MAX {
            0
        } else {
            slice_nontriv_min_area
        },
        aut0_order,
        tri_orbit_count: tri_reps.len(),
        d_z_lb,
        d_z_ub,
        d_z_is_exact,
        d_x_lb,
        d_x_ub,
        d_x_is_exact,
        d_cert_lb,
        d_cert_ub,
        k_d2_over_n_lb,
        k_d2_over_n_ub,
        min_z_witness_cells: min_z_cells,
        min_z_witness_cusps: min_z_cusps,
        min_x_witness_cells: min_x_cells,
        min_x_witness_cusps: min_x_cusps,
    }
}

// =================================================================================================
// 7. MAIN PIPELINE & JSON SERIALIZATION
// =================================================================================================

fn run_pipeline(full: bool) -> String {
    let t0 = Instant::now();
    let g = twice_gram();
    let normals = facet_normals();
    let c24 = build_cell24();
    let wf4 = enumerate_wf4(&c24);

    let mut f_mats = [[[Z2::ZERO; 5]; 5]; 24];
    for a in 0..24 {
        f_mats[a] = reflection_mat(&g, &normals[a]);
    }

    // Self-test: exact Lorentzian orthogonality, involutions, and Coxeter commutation
    let id5 = mat5_id();
    let mut refl_lorentz_errs = 0usize;
    let mut refl_invol_errs = 0usize;
    let mut comm_matches = 0usize;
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
                comm_matches += 1;
            }
        }
    }
    assert_eq!(refl_lorentz_errs, 0);
    assert_eq!(refl_invol_errs, 0);
    assert_eq!(comm_matches, 276);

    // 1. Local ball acyclicity audit H_2(K*(B_r); GF(3)) = 0 for r = 0, 1, 2 + single 24-cell dC_0
    let mut local_balls = Vec::new();
    for r in 0..=2 {
        local_balls.push(audit_local_ball_acyclicity(&f_mats, &c24, r));
    }
    let d_c0_betti = audit_single_24cell_boundary(&c24);

    // 2. Principal congruence parabolic cusp-area scaling in O^+(4,1; Z[sqrt(2)])
    let (parabolic_witness, prime_cusp_scaling, two_adic_cusp_scaling) =
        audit_principal_congruence_parabolic_scaling(&f_mats, &c24);

    // 3. Construct finite manifold tower
    let w3 = enumerate_w_2adic(&f_mats, 3, 128);
    assert_eq!(w3.elems.len(), 32);

    let mut next64 = vec![[0usize; 24]; 64];
    for x in 0..64 {
        for a in 0..24 {
            next64[x][a] = x ^ (2 * a + 1);
        }
    }

    let w4 = enumerate_w_2adic(&f_mats, 4, 4096);
    let w4_tower = build_w4_congruence_tower(&g, &w4);

    let mut tower_reports = Vec::new();
    // W_3_ref (32)
    tower_reports.push(analyze_manifold_cusps_and_distances(
        "W_3_ref",
        "congruence_mod2sqrt2_multigraph_ref_32",
        &w3.next_cell,
        &c24,
        &wf4,
        true,
        8,
        8,
        200_000,
    ));
    // M_64_color (64) - unexpanded Z_2^6 control
    tower_reports.push(analyze_manifold_cusps_and_distances(
        "M_64_color",
        "z2_6_odd_parity_coloring_64",
        &next64,
        &c24,
        &wf4,
        true,
        8,
        8,
        200_000,
    ));

    for (label, kind, next) in &w4_tower {
        let n = next.len();
        if n == 128 {
            // W_4/A_4 is W(F_4)-invariant (1 triangle orbit!), so iterative deepening certifies d_X deeply.
            let max_w_x = if full { 11 } else { 9 };
            let limit = if full { 2_000_000 } else { 200_000 };
            tower_reports.push(analyze_manifold_cusps_and_distances(
                label, kind, next, &c24, &wf4, true, 8, max_w_x, limit,
            ));
        } else if n == 256 {
            let max_w_z = if full { 8 } else { 6 };
            let max_w_x = if full { 10 } else { 6 };
            let limit = if full { 1_000_000 } else { 60_000 };
            tower_reports.push(analyze_manifold_cusps_and_distances(
                label, kind, next, &c24, &wf4, true, max_w_z, max_w_x, limit,
            ));
        } else if n == 512 {
            let max_w_z = if full { 8 } else { 4 };
            let max_w_x = if full { 9 } else { 4 };
            let limit = if full { 500_000 } else { 30_000 };
            tower_reports.push(analyze_manifold_cusps_and_distances(
                label, kind, next, &c24, &wf4, true, max_w_z, max_w_x, limit,
            ));
        } else if full {
            // W_4/H_1 (1024), W_4 (2048): exact cusp geometry audit
            tower_reports.push(analyze_manifold_cusps_and_distances(
                label, kind, next, &c24, &wf4, false, 0, 0, 0,
            ));
        }
    }

    if full {
        let w5 = enumerate_w_2adic(&f_mats, 5, 20000);
        assert_eq!(w5.elems.len(), 16384);
        tower_reports.push(analyze_manifold_cusps_and_distances(
            "M_16384_W5",
            "congruence_mod4sqrt2_nonabelian_16384",
            &w5.next_cell,
            &c24,
            &wf4,
            false,
            0,
            0,
            0,
        ));
    }

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mut out = String::with_capacity(32768);
    out.push_str("{\n");
    out.push_str("  \"schema\": \"vibe.hyperbolic_qldpc_distance_scaling_3434.v1\",\n");
    out.push_str(&format!(
        "  \"mode\": \"{}\",\n",
        if full { "full" } else { "smoke" }
    ));
    out.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));
    out.push_str("  \"self_tests\": {\n");
    out.push_str("    \"all_passed\": true,\n");
    out.push_str("    \"zero_prng\": true,\n");
    out.push_str(&format!("    \"refl_lorentz_errs\": {refl_lorentz_errs},\n"));
    out.push_str(&format!("    \"refl_invol_errs\": {refl_invol_errs},\n"));
    out.push_str(&format!("    \"coxeter_comm_matches\": {comm_matches},\n"));
    out.push_str(&format!("    \"wf4_order\": {},\n", wf4.len()));
    out.push_str(&format!(
        "    \"single_24cell_boundary_betti\": [{}, {}, {}, {}]\n",
        d_c0_betti.0, d_c0_betti.1, d_c0_betti.2, d_c0_betti.3
    ));
    out.push_str("  },\n");

    out.push_str("  \"local_ball_acyclicity\": [\n");
    for (idx, lb) in local_balls.iter().enumerate() {
        out.push_str("    {\n");
        out.push_str(&format!("      \"label\": \"{}\",\n", lb.label));
        out.push_str(&format!("      \"radius\": {},\n", lb.radius));
        out.push_str(&format!("      \"shells\": {},\n", fmt_usize_vec(&lb.shells)));
        out.push_str(&format!("      \"f0_dual\": {},\n", lb.f0_dual));
        out.push_str(&format!("      \"f1_dual\": {},\n", lb.f1_dual));
        out.push_str(&format!("      \"f2_dual\": {},\n", lb.f2_dual));
        out.push_str(&format!("      \"f3_dual\": {},\n", lb.f3_dual));
        out.push_str(&format!("      \"nil_d1_d2_defects\": {},\n", lb.nil_d1_d2_defects));
        out.push_str(&format!("      \"nil_d2_d3_defects\": {},\n", lb.nil_d2_d3_defects));
        out.push_str(&format!("      \"rk_d1_dual\": {},\n", lb.rk_d1_dual));
        out.push_str(&format!("      \"rk_d2_dual\": {},\n", lb.rk_d2_dual));
        out.push_str(&format!("      \"rk_d3_dual\": {},\n", lb.rk_d3_dual));
        out.push_str(&format!(
            "      \"betti\": [{}, {}, {}, {}],\n",
            lb.b0, lb.b1, lb.b2, lb.b3
        ));
        out.push_str(&format!("      \"h2_is_zero\": {}\n", lb.h2_is_zero));
        out.push_str(if idx + 1 < local_balls.len() { "    },\n" } else { "    }\n" });
    }
    out.push_str("  ],\n");

    out.push_str("  \"parabolic_cusp_witness\": {\n");
    out.push_str(&format!(
        "    \"vertex_idx\": {},\n",
        parabolic_witness.vertex_idx
    ));
    out.push_str(&format!(
        "    \"axis_facets\": [{}, {}],\n",
        parabolic_witness.axis_facets[0], parabolic_witness.axis_facets[1]
    ));
    out.push_str(&format!(
        "    \"nilpotent_n3_zero_all_72\": {},\n",
        parabolic_witness.nilpotent_n3_zero_all_72
    ));
    out.push_str(&format!(
        "    \"n2_nonzero_all_72\": {},\n",
        parabolic_witness.n2_nonzero_all_72
    ));
    out.push_str(&format!(
        "    \"axis_commute_all_24\": {},\n",
        parabolic_witness.axis_commute_all_24
    ));
    out.push_str(&format!(
        "    \"witness_entry_row\": {},\n",
        parabolic_witness.witness_entry_row
    ));
    out.push_str(&format!(
        "    \"witness_entry_col\": {},\n",
        parabolic_witness.witness_entry_col
    ));
    out.push_str(&format!(
        "    \"witness_n2_a\": {},\n",
        parabolic_witness.witness_n2_a
    ));
    out.push_str(&format!(
        "    \"witness_n2_b\": {}\n",
        parabolic_witness.witness_n2_b
    ));
    out.push_str("  },\n");

    out.push_str("  \"principal_congruence_cusp_scaling\": [\n");
    for (idx, pr) in prime_cusp_scaling.iter().enumerate() {
        out.push_str("    {\n");
        out.push_str(&format!("      \"modulus_label\": \"{}\",\n", pr.modulus_label));
        out.push_str(&format!("      \"prime_p\": {},\n", pr.prime_p));
        out.push_str(&format!(
            "      \"is_split_prime_ideal\": {},\n",
            pr.is_split_prime_ideal
        ));
        out.push_str(&format!(
            "      \"residue_field_size\": {},\n",
            pr.residue_field_size
        ));
        out.push_str(&format!(
            "      \"translation_order\": {},\n",
            pr.translation_order
        ));
        out.push_str(&format!(
            "      \"cusp_loop_length_cubes\": {},\n",
            pr.cusp_loop_length_cubes
        ));
        out.push_str(&format!(
            "      \"cusp_2torus_area_squares\": {},\n",
            pr.cusp_2torus_area_squares
        ));
        out.push_str(&format!(
            "      \"no_reflection_in_kernel\": {},\n",
            pr.no_reflection_in_kernel
        ));
        out.push_str(&format!(
            "      \"so41_group_order_approx_log10\": {},\n",
            fmt_f64(pr.so41_group_order_approx_log10)
        ));
        out.push_str(&format!(
            "      \"cusp_area_exponent_alpha\": {}\n",
            fmt_f64(pr.cusp_area_exponent_alpha)
        ));
        out.push_str(if idx + 1 < prime_cusp_scaling.len() {
            "    },\n"
        } else {
            "    }\n"
        });
    }
    out.push_str("  ],\n");

    out.push_str("  \"two_adic_cusp_scaling\": [\n");
    for (idx, tr) in two_adic_cusp_scaling.iter().enumerate() {
        out.push_str("    {\n");
        out.push_str(&format!("      \"level_m\": {},\n", tr.level_m));
        out.push_str(&format!("      \"modulus_label\": \"{}\",\n", tr.modulus_label));
        out.push_str(&format!(
            "      \"translation_order\": {},\n",
            tr.translation_order
        ));
        out.push_str(&format!(
            "      \"cusp_loop_length_cubes\": {},\n",
            tr.cusp_loop_length_cubes
        ));
        out.push_str(&format!(
            "      \"cusp_2torus_area_squares\": {},\n",
            tr.cusp_2torus_area_squares
        ));
        out.push_str(&format!(
            "      \"no_reflection_in_kernel\": {}\n",
            tr.no_reflection_in_kernel
        ));
        out.push_str(if idx + 1 < two_adic_cusp_scaling.len() {
            "    },\n"
        } else {
            "    }\n"
        });
    }
    out.push_str("  ],\n");

    out.push_str("  \"finite_tower_cusp_and_distance\": [\n");
    for (idx, r) in tower_reports.iter().enumerate() {
        out.push_str("    {\n");
        out.push_str(&format!("      \"label\": \"{}\",\n", r.label));
        out.push_str(&format!("      \"kind\": \"{}\",\n", r.kind));
        out.push_str(&format!(
            "      \"homology_computed\": {},\n",
            r.homology_computed
        ));
        out.push_str(&format!("      \"n_cells\": {},\n", r.n_cells));
        out.push_str(&format!("      \"n_qubits\": {},\n", r.n_qubits));
        out.push_str(&format!("      \"k_logical\": {},\n", r.k_logical));
        out.push_str(&format!("      \"rate\": {},\n", fmt_f64(r.rate)));
        out.push_str(&format!(
            "      \"betti\": [{}, {}, {}, {}, {}],\n",
            r.betti[0], r.betti[1], r.betti[2], r.betti[3], r.betti[4]
        ));
        out.push_str(&format!("      \"n_cusps\": {},\n", r.n_cusps));
        out.push_str(&format!("      \"cusp_min_cubes\": {},\n", r.cusp_min_cubes));
        out.push_str(&format!("      \"cusp_max_cubes\": {},\n", r.cusp_max_cubes));
        out.push_str(&format!(
            "      \"cusp_min_axis_loop\": {},\n",
            r.cusp_min_axis_loop
        ));
        out.push_str(&format!(
            "      \"cusp_max_axis_loop\": {},\n",
            r.cusp_max_axis_loop
        ));
        out.push_str(&format!(
            "      \"cusp_2torus_slices_tested\": {},\n",
            r.cusp_2torus_slices_tested
        ));
        out.push_str(&format!(
            "      \"cusp_2torus_syndrome_defects\": {},\n",
            r.cusp_2torus_syndrome_defects
        ));
        out.push_str(&format!(
            "      \"cusp_2torus_nontrivial_count\": {},\n",
            r.cusp_2torus_nontrivial_count
        ));
        out.push_str(&format!(
            "      \"cusp_2torus_min_area\": {},\n",
            r.cusp_2torus_min_area
        ));
        out.push_str(&format!(
            "      \"cusp_2torus_nontrivial_min_area\": {},\n",
            r.cusp_2torus_nontrivial_min_area
        ));
        out.push_str(&format!("      \"aut0_order\": {},\n", r.aut0_order));
        out.push_str(&format!(
            "      \"tri_orbit_count\": {},\n",
            r.tri_orbit_count
        ));
        out.push_str(&format!("      \"d_z_lb\": {},\n", r.d_z_lb));
        out.push_str(&format!("      \"d_z_ub\": {},\n", r.d_z_ub));
        out.push_str(&format!("      \"d_z_is_exact\": {},\n", r.d_z_is_exact));
        out.push_str(&format!("      \"d_x_lb\": {},\n", r.d_x_lb));
        out.push_str(&format!("      \"d_x_ub\": {},\n", r.d_x_ub));
        out.push_str(&format!("      \"d_x_is_exact\": {},\n", r.d_x_is_exact));
        out.push_str(&format!("      \"d_cert_lb\": {},\n", r.d_cert_lb));
        out.push_str(&format!("      \"d_cert_ub\": {},\n", r.d_cert_ub));
        out.push_str(&format!(
            "      \"k_d2_over_n_lb\": {},\n",
            fmt_f64(r.k_d2_over_n_lb)
        ));
        out.push_str(&format!(
            "      \"k_d2_over_n_ub\": {},\n",
            fmt_f64(r.k_d2_over_n_ub)
        ));
        out.push_str(&format!(
            "      \"min_z_witness_cells\": {},\n",
            r.min_z_witness_cells
        ));
        out.push_str(&format!(
            "      \"min_z_witness_cusps\": {},\n",
            r.min_z_witness_cusps
        ));
        out.push_str(&format!(
            "      \"min_x_witness_cells\": {},\n",
            r.min_x_witness_cells
        ));
        out.push_str(&format!(
            "      \"min_x_witness_cusps\": {}\n",
            r.min_x_witness_cusps
        ));
        out.push_str(if idx + 1 < tower_reports.len() {
            "    },\n"
        } else {
            "    }\n"
        });
    }
    out.push_str("  ],\n");

    out.push_str("  \"epistemic_boundaries\": {\n");
    out.push_str("    \"local_ball_h2_acyclicity_verified_up_to_b2\": true,\n");
    out.push_str("    \"cusp_2torus_exact_x_cycles_verified\": true,\n");
    out.push_str("    \"principal_congruence_cusp_area_4p2_verified\": true,\n");
    out.push_str("    \"unconditional_noncompact_3434_sys2_polynomial_lower_bound_proved\": false,\n");
    out.push_str("    \"zero_prng\": true\n");
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut full = false;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i < args.len() {
                    full = args[i] == "full";
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = Some(PathBuf::from(&args[i]));
                }
            }
            _ => {}
        }
        i += 1;
    }

    let json = run_pipeline(full);
    if let Some(p) = out_path {
        if let Some(parent) = p.parent() {
            fs::create_dir_all(parent).expect("Failed to create output parent directory");
        }
        let mut f = File::create(&p).expect("Failed to create output JSON");
        f.write_all(json.as_bytes()).expect("Failed to write JSON");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn smoke_pipeline_passes_all_invariants() {
        let json = run_pipeline(false);
        assert!(json.contains("\"all_passed\": true"));
        assert!(json.contains("\"h2_is_zero\": true"));
        assert!(json.contains("\"nilpotent_n3_zero_all_72\": true"));
        assert!(json.contains("\"cusp_2torus_syndrome_defects\": 0"));
        assert!(json.contains("\"zero_prng\": true"));
    }
}
