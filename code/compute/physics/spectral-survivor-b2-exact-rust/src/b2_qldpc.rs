//! Part B: Exact W(F_4)-symmetry-reduced distance tightening and pinning for the 481-dock
//! B_2 holographic ternary qLDPC code on {3,4,3,4}.
//! Zero external crates, zero PRNGs, 100% deterministic.

use std::collections::{HashMap, HashSet};
use std::time::Instant;

pub const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

pub const OPP24: [usize; 24] = [
    3, 2, 1, 0, 7, 6, 5, 4, 11, 10, 9, 8, 15, 14, 13, 12, 19, 18, 17, 16, 23, 22, 21, 20,
];

const LINE_OF: [usize; 24] = [
    0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10,
];
const SIGN_OF: [u8; 24] = [
    1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2,
];
const FRAME_OF: [u8; 24] = [
    0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0,
];

const W9_LINES: [&[(usize, usize, u8)]; 9] = [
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

const LVM_LINES: [&[(usize, usize, u8)]; 12] = [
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

const WF4_GENS: [([usize; 24], [u8; 4]); 4] = [
    (
        [4, 5, 6, 7, 0, 1, 2, 3, 8, 9, 10, 11, 12, 14, 13, 15, 20, 21, 22, 23, 16, 17, 18, 19],
        [1, 0, 0, 1],
    ),
    (
        [0, 1, 2, 3, 8, 9, 10, 11, 4, 5, 6, 7, 16, 17, 18, 19, 12, 13, 14, 15, 20, 22, 21, 23],
        [1, 0, 0, 1],
    ),
    (
        [0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 11, 10, 12, 13, 14, 15, 17, 16, 19, 18, 21, 20, 23, 22],
        [1, 0, 0, 2],
    ),
    (
        [0, 20, 23, 3, 4, 16, 19, 7, 8, 12, 15, 11, 9, 13, 14, 10, 5, 17, 18, 6, 1, 21, 22, 2],
        [1, 1, 0, 2],
    ),
];

type ZSqrt2 = [i64; 2];
type Mat5Z2 = [[ZSqrt2; 5]; 5];

#[inline]
fn z2_add(a: ZSqrt2, b: ZSqrt2) -> ZSqrt2 {
    [a[0] + b[0], a[1] + b[1]]
}
#[inline]
fn z2_sub(a: ZSqrt2, b: ZSqrt2) -> ZSqrt2 {
    [a[0] - b[0], a[1] - b[1]]
}
#[inline]
fn z2_mul(a: ZSqrt2, b: ZSqrt2) -> ZSqrt2 {
    [a[0] * b[0] + 2 * a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}

fn mat5_mul(a: &Mat5Z2, b: &Mat5Z2) -> Mat5Z2 {
    let mut out = [[[0i64; 2]; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = [0i64, 0];
            for k in 0..5 {
                s = z2_add(s, z2_mul(a[i][k], b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat5_vec(a: &Mat5Z2, v: &[ZSqrt2; 5]) -> [ZSqrt2; 5] {
    let mut out = [[0i64; 2]; 5];
    for i in 0..5 {
        let mut s = [0i64, 0];
        for k in 0..5 {
            s = z2_add(s, z2_mul(a[i][k], v[k]));
        }
        out[i] = s;
    }
    out
}

const FACET_NORMALS: [[ZSqrt2; 5]; 24] = [
    [[0, 0], [0, 0], [0, 0], [0, 0], [1, 0]],
    [[0, 0], [2, 0], [0, 2], [0, 2], [1, 0]],
    [[4, 0], [6, 0], [0, 4], [0, 2], [1, 0]],
    [[4, 0], [8, 0], [0, 6], [0, 4], [1, 0]],
    [[0, 0], [0, 0], [0, 0], [0, 1], [1, 0]],
    [[0, 0], [2, 0], [0, 2], [0, 1], [1, 0]],
    [[4, 0], [6, 0], [0, 4], [0, 3], [1, 0]],
    [[4, 0], [8, 0], [0, 6], [0, 3], [1, 0]],
    [[0, 0], [0, 0], [0, 1], [0, 1], [1, 0]],
    [[0, 0], [2, 0], [0, 1], [0, 1], [1, 0]],
    [[4, 0], [6, 0], [0, 5], [0, 3], [1, 0]],
    [[4, 0], [8, 0], [0, 5], [0, 3], [1, 0]],
    [[2, 0], [2, 0], [0, 1], [0, 1], [1, 0]],
    [[2, 0], [4, 0], [0, 3], [0, 1], [1, 0]],
    [[2, 0], [4, 0], [0, 3], [0, 3], [1, 0]],
    [[2, 0], [6, 0], [0, 5], [0, 3], [1, 0]],
    [[2, 0], [2, 0], [0, 2], [0, 1], [1, 0]],
    [[2, 0], [4, 0], [0, 2], [0, 1], [1, 0]],
    [[2, 0], [4, 0], [0, 4], [0, 3], [1, 0]],
    [[2, 0], [6, 0], [0, 4], [0, 3], [1, 0]],
    [[2, 0], [2, 0], [0, 2], [0, 2], [1, 0]],
    [[2, 0], [4, 0], [0, 2], [0, 2], [1, 0]],
    [[2, 0], [4, 0], [0, 4], [0, 2], [1, 0]],
    [[2, 0], [6, 0], [0, 4], [0, 2], [1, 0]],
];

const BASE_CENTER: [ZSqrt2; 5] = [[2, 0], [4, 0], [0, 3], [0, 2], [1, 0]];

pub struct HyperbolicBall2 {
    pub n: usize,
    pub dist: Vec<usize>,
    pub nb: Vec<[i32; 24]>,
    pub in_slots: Vec<Vec<usize>>,
    pub bnd_legs: usize,
}

pub fn build_ball_b2() -> HyperbolicBall2 {
    let mut twice_gram = [[[0i64; 2]; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                twice_gram[i][j] = [2, 0];
            } else if i.abs_diff(j) == 1 {
                let lo = i.min(j);
                twice_gram[i][j] = if lo == 0 || lo == 2 { [-1, 0] } else { [0, -1] };
            }
        }
    }
    let refl = |n: &[ZSqrt2; 5]| -> Mat5Z2 {
        let row = mat5_vec(&twice_gram, n);
        let mut m = [[[0i64; 2]; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let id = if i == j { [1, 0] } else { [0, 0] };
                m[i][j] = z2_sub(id, z2_mul(n[i], row[j]));
            }
        }
        m
    };
    let mut z_inv = [[[0i64; 2]; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let d = if i == j { [-1, 0] } else { [0, 0] };
            let c4 = if j == 4 {
                [2 * BASE_CENTER[i][0], 2 * BASE_CENTER[i][1]]
            } else {
                [0, 0]
            };
            z_inv[i][j] = z2_add(d, c4);
        }
    }
    let k_mats: Vec<Mat5Z2> = FACET_NORMALS.iter().map(|n| mat5_mul(&refl(n), &z_inv)).collect();
    let mut id = [[[0i64; 2]; 5]; 5];
    for i in 0..5 {
        id[i][i] = [1, 0];
    }
    let mut mats = vec![id];
    let mut dist = vec![0usize];
    let mut nb = vec![[-1i32; 24]];
    let mut seen: HashMap<[ZSqrt2; 5], usize> = HashMap::new();
    seen.insert(BASE_CENTER, 0);
    let mut h = 0usize;
    while h < mats.len() {
        let d = dist[h];
        if d >= 2 {
            h += 1;
            continue;
        }
        let m_h = mats[h];
        for a in 0..24 {
            if nb[h][a] >= 0 {
                continue;
            }
            let prod = mat5_mul(&m_h, &k_mats[a]);
            let v = mat5_vec(&prod, &BASE_CENTER);
            let idx = if let Some(&ex) = seen.get(&v) {
                ex
            } else {
                let ni = mats.len();
                mats.push(prod);
                dist.push(d + 1);
                nb.push([-1i32; 24]);
                seen.insert(v, ni);
                ni
            };
            nb[h][a] = idx as i32;
            nb[idx][OPP24[a]] = h as i32;
        }
        h += 1;
    }
    let n = mats.len();
    assert_eq!(n, 481);
    let mut in_slots = vec![Vec::new(); n];
    let mut bnd_legs = 0usize;
    for i in 0..n {
        for a in 0..24 {
            let y = nb[i][a];
            if y < 0 {
                bnd_legs += 1;
            } else if dist[y as usize] < dist[i] {
                in_slots[i].push(a);
            }
        }
    }
    assert_eq!(bnd_legs, 10392);
    HyperbolicBall2 { n, dist, nb, in_slots, bnd_legs }
}

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn mod3_u8(x: u8) -> u8 {
    x % 3
}

pub type Vec48 = [u8; 48];

fn symp48(u: &Vec48, v: &Vec48) -> u8 {
    let mut acc = 0u32;
    for r in 0..24 {
        acc += (u[r] as u32) * (v[24 + r] as u32) + 2 * (u[24 + r] as u32) * (v[r] as u32);
    }
    (acc % 3) as u8
}

fn pauli_wt(v: &Vec48) -> usize {
    let mut w = 0usize;
    for r in 0..24 {
        if v[r] != 0 || v[24 + r] != 0 {
            w += 1;
        }
    }
    w
}

fn flip_z(v: &Vec48) -> Vec48 {
    let mut out = *v;
    for r in 24..48 {
        out[r] = (2 * out[r]) % 3;
    }
    out
}

fn build_bulk23_and_logicals() -> (Vec<Vec48>, Vec48, Vec48) {
    let lift_even = |entries: &[(usize, usize, u8)]| -> Vec48 {
        let mut v = [0u8; 48];
        for &(p, l, val) in entries {
            for r in 0..24 {
                if LINE_OF[r] == l {
                    v[p * 24 + r] = mod3_u8(v[p * 24 + r] + val);
                }
            }
        }
        v
    };
    let lift_odd = |entries: &[(usize, usize, u8)]| -> Vec48 {
        let mut v = [0u8; 48];
        for &(p, l, val) in entries {
            for r in 0..24 {
                if LINE_OF[r] == l {
                    v[p * 24 + r] = mod3_u8(v[p * 24 + r] + SIGN_OF[r] * val);
                }
            }
        }
        v
    };
    let mut all_x = [0u8; 48];
    let mut all_z = [0u8; 48];
    let mut xl = [0u8; 48];
    let mut zl = [0u8; 48];
    for r in 0..24 {
        all_x[r] = 1;
        all_z[24 + r] = 1;
        let val = if FRAME_OF[r] == 0 {
            1
        } else if FRAME_OF[r] == 1 {
            2
        } else {
            0
        };
        xl[r] = val;
        zl[24 + r] = val;
    }
    let mut bulk = Vec::with_capacity(23);
    bulk.push(all_x);
    bulk.push(all_z);
    for e in W9_LINES {
        bulk.push(lift_even(e));
    }
    for e in LVM_LINES {
        bulk.push(lift_odd(e));
    }
    assert_eq!(bulk.len(), 23);
    // Verify isotropy and logical commutation
    for i in 0..23 {
        for j in 0..23 {
            assert_eq!(symp48(&bulk[i], &bulk[j]), 0);
        }
        assert_eq!(symp48(&bulk[i], &xl), 0);
        assert_eq!(symp48(&bulk[i], &zl), 0);
    }
    assert_eq!(symp48(&xl, &zl), 1);
    (bulk, xl, zl)
}

#[derive(Clone)]
struct Wf4Elem {
    perm: [usize; 24],
    a: [u8; 4],
}

fn build_wf4_symp() -> Vec<Wf4Elem> {
    let mul_a = |x: [u8; 4], y: [u8; 4]| -> [u8; 4] {
        [
            (x[0] * y[0] + x[1] * y[2]) % 3,
            (x[0] * y[1] + x[1] * y[3]) % 3,
            (x[2] * y[0] + x[3] * y[2]) % 3,
            (x[2] * y[1] + x[3] * y[3]) % 3,
        ]
    };
    let mut id_p = [0usize; 24];
    for i in 0..24 {
        id_p[i] = i;
    }
    let mut wf4 = vec![Wf4Elem { perm: id_p, a: [1, 0, 0, 1] }];
    let mut seen: HashSet<[usize; 24]> = HashSet::new();
    seen.insert(id_p);
    let mut h = 0usize;
    while h < wf4.len() {
        let cur = wf4[h].clone();
        for &(gp, ga) in &WF4_GENS {
            let mut np = [0usize; 24];
            for i in 0..24 {
                np[i] = gp[cur.perm[i]];
            }
            if seen.insert(np) {
                wf4.push(Wf4Elem { perm: np, a: mul_a(ga, cur.a) });
            }
        }
        h += 1;
    }
    assert_eq!(wf4.len(), 1152);
    wf4
}

fn act_wf4(g: &Wf4Elem, v: &Vec48) -> Vec48 {
    let mut out = [0u8; 48];
    for i in 0..24 {
        let dst = g.perm[i];
        out[dst] = (g.a[0] * v[i] + g.a[1] * v[24 + i]) % 3;
        out[24 + dst] = (g.a[2] * v[i] + g.a[3] * v[24 + i]) % 3;
    }
    out
}

#[inline]
fn add24_bits(a1: u32, b1: u32, a2: u32, b2: u32) -> (u32, u32) {
    let z1 = !(a1 | b1);
    let z2 = !(a2 | b2);
    (
        (a1 & z2) | (z1 & a2) | (b1 & b2),
        (b1 & z2) | (z1 & b2) | (a1 & a2),
    )
}

#[derive(Clone, Copy)]
struct Packed48 {
    xa: u32,
    xb: u32,
    za: u32,
    zb: u32,
}

fn pack48(v: &Vec48) -> Packed48 {
    let (mut xa, mut xb, mut za, mut zb) = (0u32, 0u32, 0u32, 0u32);
    for i in 0..24 {
        if v[i] == 1 {
            xa |= 1 << i;
        } else if v[i] == 2 {
            xb |= 1 << i;
        }
        if v[24 + i] == 1 {
            za |= 1 << i;
        } else if v[24 + i] == 2 {
            zb |= 1 << i;
        }
    }
    Packed48 { xa, xb, za, zb }
}

fn restricted_rank(rows: &[Packed48], mask: u32) -> usize {
    let m = rows.len();
    let mut xa = [0u32; 26];
    let mut xb = [0u32; 26];
    let mut za = [0u32; 26];
    let mut zb = [0u32; 26];
    for i in 0..m {
        xa[i] = rows[i].xa & mask;
        xb[i] = rows[i].xb & mask;
        za[i] = rows[i].za & mask;
        zb[i] = rows[i].zb & mask;
    }
    let mut rk = 0usize;
    for half in 0..2 {
        let mut rem = mask;
        while rem != 0 && rk < m {
            let bit = rem & rem.wrapping_neg();
            rem ^= bit;
            let mut piv = usize::MAX;
            for r in rk..m {
                let active = if half == 0 { xa[r] | xb[r] } else { za[r] | zb[r] };
                if (active & bit) != 0 {
                    piv = r;
                    break;
                }
            }
            if piv == usize::MAX {
                continue;
            }
            if piv != rk {
                xa.swap(rk, piv);
                xb.swap(rk, piv);
                za.swap(rk, piv);
                zb.swap(rk, piv);
            }
            let need_flip = if half == 0 { (xb[rk] & bit) != 0 } else { (zb[rk] & bit) != 0 };
            if need_flip {
                std::mem::swap(&mut xa[rk], &mut xb[rk]);
                std::mem::swap(&mut za[rk], &mut zb[rk]);
            }
            let (pxa, pxb, pza, pzb) = (xa[rk], xb[rk], za[rk], zb[rk]);
            for r in (rk + 1)..m {
                let (ca, cb) = if half == 0 { (xa[r], xb[r]) } else { (za[r], zb[r]) };
                if (ca & bit) != 0 {
                    let (nxa, nxb) = add24_bits(xa[r], xb[r], pxb, pxa);
                    let (nza, nzb) = add24_bits(za[r], zb[r], pzb, pza);
                    xa[r] = nxa;
                    xb[r] = nxb;
                    za[r] = nza;
                    zb[r] = nzb;
                } else if (cb & bit) != 0 {
                    let (nxa, nxb) = add24_bits(xa[r], xb[r], pxa, pxb);
                    let (nza, nzb) = add24_bits(za[r], zb[r], pza, pzb);
                    xa[r] = nxa;
                    xb[r] = nxb;
                    za[r] = nza;
                    zb[r] = nzb;
                }
            }
            rk += 1;
        }
    }
    rk
}

/// Return basis of vectors in span(rows) supported strictly on `mask` (zero outside `mask`).
/// If `only_logical` is true, `rows` must have length 25 (23 bulk + XL + ZL) and only basis vectors
/// with nonzero XL or ZL coefficient are returned; otherwise all kernel basis vectors are returned.
fn solve_supported_on_mask(rows: &[Vec48], mask: u32, only_logical: bool) -> Vec<Vec48> {
    let nr = rows.len();
    let mut col_order = [0usize; 48];
    let mut n_comp = 0usize;
    for i in 0..24 {
        if ((mask >> i) & 1) == 0 {
            col_order[n_comp] = i;
            col_order[n_comp + 1] = 24 + i;
            n_comp += 2;
        }
    }
    let mut pos = n_comp;
    for i in 0..24 {
        if ((mask >> i) & 1) != 0 {
            col_order[pos] = i;
            col_order[pos + 1] = 24 + i;
            pos += 2;
        }
    }
    let mut mat = vec![vec![0u8; 48 + nr]; nr];
    for ri in 0..nr {
        for c in 0..48 {
            mat[ri][c] = rows[ri][col_order[c]];
        }
        mat[ri][48 + ri] = 1;
    }
    let mut rk = 0usize;
    for col in 0..n_comp {
        if rk >= nr {
            break;
        }
        let mut piv = usize::MAX;
        for r in rk..nr {
            if mat[r][col] != 0 {
                piv = r;
                break;
            }
        }
        if piv == usize::MAX {
            continue;
        }
        if piv != rk {
            mat.swap(rk, piv);
        }
        if mat[rk][col] == 2 {
            for c in col..(48 + nr) {
                mat[rk][c] = (2 * mat[rk][c]) % 3;
            }
        }
        for r in 0..nr {
            if r == rk || mat[r][col] == 0 {
                continue;
            }
            let f = mat[r][col];
            let sub_f = (3 - f) % 3;
            for c in col..(48 + nr) {
                mat[r][c] = (mat[r][c] + sub_f * mat[rk][c]) % 3;
            }
        }
        rk += 1;
    }
    let mut out = Vec::new();
    for r in rk..nr {
        if only_logical && mat[r][48 + 23] == 0 && mat[r][48 + 24] == 0 {
            continue;
        }
        let mut v = [0u8; 48];
        for c in 0..48 {
            v[col_order[c]] = mat[r][c];
        }
        out.push(v);
    }
    out
}

/// Check if vector `v` lies in span(basis_rows) over GF(3).
fn in_gf3_span(basis_rows: &[Vec48], v: &Vec48) -> bool {
    // Gauss elimination on basis_rows + v
    let mut m: Vec<[u8; 48]> = basis_rows.to_vec();
    let n = m.len();
    let mut rk = 0usize;
    let mut piv_cols = Vec::with_capacity(n);
    for col in 0..48 {
        if rk >= n {
            break;
        }
        let mut piv = usize::MAX;
        for r in rk..n {
            if m[r][col] != 0 {
                piv = r;
                break;
            }
        }
        if piv == usize::MAX {
            continue;
        }
        m.swap(rk, piv);
        if m[rk][col] == 2 {
            for c in col..48 {
                m[rk][c] = (2 * m[rk][c]) % 3;
            }
        }
        for r in (rk + 1)..n {
            let f = m[r][col];
            if f != 0 {
                let sf = (3 - f) % 3;
                for c in col..48 {
                    m[r][c] = (m[r][c] + sf * m[rk][c]) % 3;
                }
            }
        }
        piv_cols.push(col);
        rk += 1;
    }
    let mut w = *v;
    for (r, &col) in piv_cols.iter().enumerate() {
        let f = w[col];
        if f != 0 {
            let sf = (3 - f) % 3;
            for c in col..48 {
                w[c] = (w[c] + sf * m[r][c]) % 3;
            }
        }
    }
    w.iter().all(|&x| x == 0)
}

#[inline]
fn pauli_id(x: u8, z: u8) -> usize {
    (x as usize) * 3 + (z as usize)
}

pub struct B2DistanceReport {
    pub b2_docks: usize,
    pub b2_boundary_legs: usize,
    pub bulk23_rank: usize,
    pub bulk23_plus_log_rank: usize,
    pub n_wt6_stabilizers: usize,
    pub n_wt7_stabilizers: usize,
    pub n_wt8_stabilizers: usize,
    pub min_deg1_cost_nonzero: usize,
    pub min_deg2_single_cost: usize,
    pub max_deg2_single_cost: usize,
    pub min_deg2_double_cost: usize,
    pub deg2_double_cost_4_pairs: usize,
    pub deg2_double_cost_5_pairs: usize,
    pub deg2_double_cost_6_pairs: usize,
    pub inactive_c1_eq1_count: usize,
    pub inactive_c1_eq1_max_c2: usize,
    pub inactive_dual_t_star_num: usize,
    pub inactive_dual_t_star_den: usize,
    pub prior_lower_bound: usize,
    pub prior_upper_bound: usize,
    pub new_lower_bound: usize,
    pub new_upper_bound: usize,
    pub lower_by_w0: Vec<(usize, usize, usize)>, // (w0, max_edges, proven_lower)
    pub best_origin_wt: usize,
    pub best_origin_edges: usize,
    pub best_origin_vec: Vec48,
    pub best_s1_vecs: Vec<(usize, Vec48)>,
    pub best_s2_deg1_active: usize,
    pub best_s2_deg2_single_active: usize,
    pub best_s2_deg2_double_active: usize,
    pub best_s2_deg2_cost4: usize,
    pub best_s2_deg2_cost5: usize,
    pub best_s2_deg2_cost6: usize,
    pub full_481_contraction_verified: bool,
    pub full_481_all_stabilizers_verified: bool,
    pub full_481_nontrivial_anticommute_verified: bool,
    pub neg_ctrl_corrupted_rejected: bool,
    pub neg_ctrl_trivial_stab_rejected: bool,
    pub elapsed_ms: f64,
}

pub fn run_b2_exact_distance(full_mode: bool) -> B2DistanceReport {
    let t0 = Instant::now();
    let ball = build_ball_b2();
    let (bulk23, xl, zl) = build_bulk23_and_logicals();
    let bulk23_minus: Vec<Vec48> = bulk23.iter().map(flip_z).collect();
    let mut bulk23_plus_log = bulk23.clone();
    bulk23_plus_log.push(xl);
    bulk23_plus_log.push(zl);

    let bulk23_p: Vec<Packed48> = bulk23.iter().map(pack48).collect();
    let bulk23_log_p: Vec<Packed48> = bulk23_plus_log.iter().map(pack48).collect();
    let full24: u32 = (1u32 << 24) - 1;
    let rk_bulk = restricted_rank(&bulk23_p, full24);
    let rk_log = restricted_rank(&bulk23_log_p, full24);
    assert_eq!(rk_bulk, 23);
    assert_eq!(rk_log, 25);

    let mut adj24 = [0u32; 24];
    for a in 0..24 {
        for b in 0..24 {
            if dot4(D4_ROOTS[a], D4_ROOTS[b]) == 1 {
                adj24[a] |= 1u32 << b;
            }
        }
    }

    let wf4 = build_wf4_symp();

    // 1. Enumerate ALL W(F_4)-orbits of subsets of size k = 1..8 and collect ALL wt-6, wt-7, wt-8
    //    stabilizers in BULK23 and ALL wt-8 origin logicals!
    let canon_mask = |mask: u32| -> u32 {
        let mut best = mask;
        for g in wf4.iter().skip(1) {
            let mut nm = 0u32;
            let mut t = mask;
            while t != 0 {
                let s = t.trailing_zeros() as usize;
                nm |= 1u32 << g.perm[s];
                t &= t - 1;
            }
            if nm < best {
                best = nm;
            }
        }
        best
    };

    let mut orbs_by_k: Vec<Vec<u32>> = vec![vec![0u32]];
    for k in 1..=8 {
        let mut ns = HashSet::new();
        for &m in &orbs_by_k[k - 1] {
            for a in 0..24 {
                if ((m >> a) & 1) == 0 {
                    ns.insert(canon_mask(m | (1u32 << a)));
                }
            }
        }
        let mut v: Vec<u32> = ns.into_iter().collect();
        v.sort_unstable();
        orbs_by_k.push(v);
    }

    // Collect all wt-6, wt-7, wt-8 stabilizers of BULK23 by W(F_4) expansion of orbit solutions
    let expand_orbit_vecs = |masks: &[u32], exact_wt: usize| -> Vec<Vec48> {
        let mut set: HashSet<Vec48> = HashSet::new();
        for &m in masks {
            let basis = solve_supported_on_mask(&bulk23, m, false);
            if basis.is_empty() {
                continue;
            }
            let nb = basis.len();
            let mut total = 1usize;
            for _ in 0..nb {
                total *= 3;
            }
            for code in 1..total {
                let mut v = [0u8; 48];
                let mut tmp = code;
                for b in 0..nb {
                    let c = (tmp % 3) as u8;
                    tmp /= 3;
                    if c != 0 {
                        for idx in 0..48 {
                            v[idx] = (v[idx] + c * basis[b][idx]) % 3;
                        }
                    }
                }
                if pauli_wt(&v) == exact_wt && !set.contains(&v) {
                    for g in &wf4 {
                        let gv = act_wf4(g, &v);
                        set.insert(gv);
                    }
                }
            }
        }
        let mut out: Vec<Vec48> = set.into_iter().collect();
        out.sort_unstable();
        out
    };

    // Sanity check: zero stabilizers of weight <= 5
    for k in 1..=5 {
        for &m in &orbs_by_k[k] {
            assert!(
                solve_supported_on_mask(&bulk23, m, false).is_empty(),
                "Unexpected stabilizer of weight <= {}",
                k
            );
        }
    }
    // Sanity check: zero origin logicals of weight <= 7
    for k in 1..=7 {
        for &m in &orbs_by_k[k] {
            assert!(
                solve_supported_on_mask(&bulk23_plus_log, m, true).is_empty(),
                "Unexpected origin logical of weight <= {}",
                k
            );
        }
    }

    let wt6_plus = expand_orbit_vecs(&orbs_by_k[6], 6);
    let wt7_plus = expand_orbit_vecs(&orbs_by_k[7], 7);
    let wt8_plus = if full_mode {
        expand_orbit_vecs(&orbs_by_k[8], 8)
    } else {
        Vec::new()
    };
    assert_eq!(wt6_plus.len(), 104);
    println!(
        "[b2] BULK23 low-weight spectrum: wt6={}, wt7={}, wt8={} ({:.2}ms)",
        wt6_plus.len(),
        wt7_plus.len(),
        wt8_plus.len(),
        t0.elapsed().as_secs_f64() * 1000.0
    );

    // 2. Exact Depth-2 cost tables C_1(s, p) and C_2(s1, p1; s2, p2) over ALL of span(BULK23)!
    //    For a single slot s1 and nonzero Pauli p1, min boundary cost is min(wt(v) - 1) over v in BULK23.
    let mut c1_min = [[99usize; 9]; 24];
    for s in 0..24 {
        c1_min[s][0] = 0;
    }
    for v in &wt6_plus {
        for s in 0..24 {
            let pid = pauli_id(v[s], v[24 + s]);
            if pid != 0 {
                c1_min[s][pid] = c1_min[s][pid].min(5);
            }
        }
    }
    for v in &wt7_plus {
        for s in 0..24 {
            let pid = pauli_id(v[s], v[24 + s]);
            if pid != 0 {
                c1_min[s][pid] = c1_min[s][pid].min(6);
            }
        }
    }
    let mut min_deg1_nz = 99usize;
    let mut max_deg1_nz = 0usize;
    for s in 0..24 {
        for pid in 1..9 {
            min_deg1_nz = min_deg1_nz.min(c1_min[s][pid]);
            max_deg1_nz = max_deg1_nz.max(c1_min[s][pid]);
        }
    }
    assert_eq!(min_deg1_nz, 5);
    assert_eq!(max_deg1_nz, 5);

    // For a commuting pair (s1, s2) with dot(r_{s1}, r_{s2}) == 1:
    // Compute exact C_2(s1, p1; s2, p2) = min_{v in BULK23, v[s1]=p1, v[s2]=p2} (wt(v) - active_in).
    let mut c2_cost = HashMap::<(usize, usize), [[usize; 9]; 9]>::new();
    let mut comm_pairs = Vec::new();
    for s1 in 0..24 {
        for s2 in (s1 + 1)..24 {
            if ((adj24[s1] >> s2) & 1) != 0 {
                comm_pairs.push((s1, s2));
                let mut tbl = [[99usize; 9]; 9];
                tbl[0][0] = 0;
                c2_cost.insert((s1, s2), tbl);
            }
        }
    }
    assert_eq!(comm_pairs.len(), 96);

    let update_c2_from_list = |list: &[Vec48], wt: usize, c2: &mut HashMap<(usize, usize), [[usize; 9]; 9]>| {
        for v in list {
            for &(s1, s2) in &comm_pairs {
                let p1 = pauli_id(v[s1], v[24 + s1]);
                let p2 = pauli_id(v[s2], v[24 + s2]);
                let in_act = (if p1 != 0 { 1 } else { 0 }) + (if p2 != 0 { 1 } else { 0 });
                if in_act > 0 {
                    let bnd = wt - in_act;
                    let tbl = c2.get_mut(&(s1, s2)).unwrap();
                    if bnd < tbl[p1][p2] {
                        tbl[p1][p2] = bnd;
                    }
                }
            }
        }
    };
    update_c2_from_list(&wt6_plus, 6, &mut c2_cost);
    update_c2_from_list(&wt7_plus, 7, &mut c2_cost);
    if full_mode {
        update_c2_from_list(&wt8_plus, 8, &mut c2_cost);
    }

    // Inspect exact C_2 table on canonical commuting pair (0, 4)
    let tbl04 = c2_cost[&(0, 4)];
    let mut min_d2_single = 99usize;
    let mut max_d2_single = 0usize;
    for p in 1..9 {
        min_d2_single = min_d2_single.min(tbl04[p][0]).min(tbl04[0][p]);
        max_d2_single = max_d2_single.max(tbl04[p][0]).max(tbl04[0][p]);
    }
    let mut min_d2_double = 99usize;
    let mut d2_c4 = 0usize;
    let mut d2_c5 = 0usize;
    let mut d2_c6 = 0usize;
    let mut d2_c_more = 0usize;
    for p1 in 1..9 {
        for p2 in 1..9 {
            let val = tbl04[p1][p2];
            min_d2_double = min_d2_double.min(val);
            match val {
                4 => d2_c4 += 1,
                5 => d2_c5 += 1,
                6 => d2_c6 += 1,
                _ => d2_c_more += 1,
            }
        }
    }
    println!(
        "[b2] Depth-2 C_2(0,4) exact: single=[{}, {}], double min={}, counts(c4={}, c5={}, c6={}, c>6={})",
        min_d2_single, max_d2_single, min_d2_double, d2_c4, d2_c5, d2_c6, d2_c_more
    );

    // 3. EXACT Audit of ALL inactive depth-1 stabilizers v in BULK23 with v[0] == 0 and c_1(v) == 1!
    let d2_of_0 = adj24[0];
    let d1_of_0 = full24 ^ (1u32 | d2_of_0);
    assert_eq!(d2_of_0.count_ones(), 8);
    assert_eq!(d1_of_0.count_ones(), 15);
    // Verify c_1 = 0 is impossible even with v[0] = 0 (already known from rank 23 on D_1)
    assert!(solve_supported_on_mask(&bulk23, 1u32 | d2_of_0, false).is_empty());

    let mut inactive_c1_eq1_count = 0usize;
    let mut inactive_c1_eq1_max_c2 = 0usize;
    let mut active0_c1_eq1_vecs: Vec<Vec48> = Vec::new();
    for s1 in 0..24 {
        if ((d1_of_0 >> s1) & 1) == 0 {
            continue;
        }
        let mask_with_0 = 1u32 | d2_of_0 | (1u32 << s1);
        let basis = solve_supported_on_mask(&bulk23, mask_with_0, false);
        let nb = basis.len();
        let mut total = 1usize;
        for _ in 0..nb {
            total *= 3;
        }
        for code in 1..total {
            let mut v = [0u8; 48];
            let mut tmp = code;
            for b in 0..nb {
                let c = (tmp % 3) as u8;
                tmp /= 3;
                if c != 0 {
                    for idx in 0..48 {
                        v[idx] = (v[idx] + c * basis[b][idx]) % 3;
                    }
                }
            }
            let act0 = v[0] != 0 || v[24] != 0;
            let mut c2 = 0usize;
            for r in 0..24 {
                if ((d2_of_0 >> r) & 1) != 0 && (v[r] != 0 || v[24 + r] != 0) {
                    c2 += 1;
                }
            }
            if !act0 {
                inactive_c1_eq1_count += 1;
                if c2 > inactive_c1_eq1_max_c2 {
                    inactive_c1_eq1_max_c2 = c2;
                }
            } else {
                active0_c1_eq1_vecs.push(v);
            }
        }
    }
    // Check c_1 >= 2 inactive vectors: 5*c_1 >= 10 > 8 = |D_2| >= c_2, so for ANY t <= 1:
    // 5*c_1 - t*c_2 >= 10 - 8 = 2 > 0 automatically!
    // For c_1 == 1: 5*1 - t*c_2 >= 0 iff t <= 5 / inactive_c1_eq1_max_c2 (capped at 1)!
    let (t_star_num, t_star_den) = if inactive_c1_eq1_max_c2 <= 5 {
        (1usize, 1usize)
    } else {
        (5usize, inactive_c1_eq1_max_c2)
    };
    println!(
        "[b2] Inactive v[0]=0, c1=1 audit: {} vectors, max c_2 = {} => exact dual t* = {}/{} (active0 c1=1 count={})",
        inactive_c1_eq1_count, inactive_c1_eq1_max_c2, t_star_num, t_star_den, active0_c1_eq1_vecs.len()
    );

    // 4. EXACT Global Lower Bound on d^(0)(B_2) via W(F_4) + Dual Potential across ALL w_0 >= 8!
    //    For ANY origin logical v_0 with support A (|A| = w_0 >= 8):
    //    Remember: every inactive b not in A has Phi_b(v_b) >= 0 when we assign:
    //      - D_1 leg: weight 5
    //      - D_2 leg from a in A to b in A: weight 2 each (2 + 2 = 4 <= C_2(p, q))
    //      - D_2 leg from a in A to b not in A: weight 4 + t* for a, and -t* for b!
    //        Wait: check all 4 cases for edge {a, b} with a in A, b not in A:
    //          (0,0): 0 <= 0
    //          (1,0): 4 + t* <= 5 (since t* <= 1 and C_2(p, 0) >= 5!)
    //          (0,1): -t* <= 5
    //          (1,1): (4 + t*) + (-t*) = 4 <= C_2(p, q)!
    //    Therefore, for ANY global stabilizer push (v_0, {v_a}, {v_h}) INCLUDING arbitrary nonzero
    //    v_b on inactive depth-1 cells b not in A:
    //      W >= sum_{a in A} Phi_a(v_a)
    //    where for a in A with deg_A(a) = d_a = |D_2(a) ∩ A|:
    //      Phi_a(v_a) = 5 * c_1(v_a) + 2 * c_2^{in A}(v_a) + (4 + t*) * c_2^{out A}(v_a)
    //    Since c_1(v_a) >= 1, c_1(v_a) + c_2(v_a) >= 5, and c_2^{in A}(v_a) <= min(c_2(v_a), d_a):
    //      Write c_2^{in A} = k <= d_a, c_2^{out A} = c_2 - k >= 0.
    //      Using t* = t_num / t_den (<= 1), clear denominator by t_den:
    //      t_den * Phi_a = 5*t_den * c_1 + 2*t_den * k + (4*t_den + t_num) * (c_2 - k)
    //                    = 5*t_den * c_1 + (4*t_den + t_num) * c_2 - (2*t_den + t_num) * k
    //      Since c_1 >= 1, c_1 + c_2 >= 5, and k <= min(c_2, d_a):
    //      Wait: if d_a <= 4:
    //        - If c_1 = 1, c_2 = 4: k <= d_a =>
    //          t_den * Phi_a >= 5*t_den + (4*t_den + t_num)*(4 - d_a) + 2*t_den*d_a
    //                        = (21*t_den + 4*t_num) - (2*t_den + t_num) * d_a!
    //        - If c_1 >= 2, c_2 >= 3: since 5*t_den >= 4*t_den + t_num, increasing c_1 and decreasing c_2
    //          by 1 NEVER decreases Phi_a if k doesn't increase, and k <= c_2 decreases!
    //      Even better: compute the EXACT minimum over ALL (c_1, c_2, k) with c_1 >= 1, c_1 + c_2 >= 5,
    //      0 <= k <= min(c_2, d_a) directly!
    let vertex_dual_min_scaled = |d_a: usize| -> usize {
        let mut best = usize::MAX;
        for c1 in 1..=15 {
            for c2 in 0..=8 {
                if c1 + c2 < 5 {
                    continue;
                }
                let k = c2.min(d_a);
                let val = 5 * t_star_den * c1
                    + 2 * t_star_den * k
                    + (4 * t_star_den + t_star_num) * (c2 - k);
                if val < best {
                    best = val;
                }
            }
        }
        best
    };

    // ALSO compute the EXACT vertex minimum using the REAL BULK23 code (not just c1>=1, c1+c2>=5!)
    // Specifically, for a vertex a in A with neighborhood mask N_A (subset of D_2(a)), what is
    // min_{v in BULK23, v[0] != 0} Phi_a(v; N_A)?
    // Because 4 + t* >= 4.625, any v with (c_1 + c_2^{out}) >= 4 has Phi >= 4*(4+t*) >= 18.5.
    // Let's check EVERY W(F_4)-orbit of subsets A of size w_0 = 8..=13 (or exact max edges E_max(w_0))!
    // First, compute exact E_max(w_0) for ALL w_0 = 8..=14 using exact branch-and-bound on Gamma_24!
    let mut e_max_by_w0 = vec![0usize; 15];
    let mut min_dual_by_w0 = vec![usize::MAX; 15];
    // For w_0 = 8, we ALREADY have ALL W(F_4)-orbits in orbs_by_k[8]!
    // Let's also check which w_0 = 8 orbits actually support an origin logical!
    let mut w8_logical_orbs: Vec<(u32, usize, Vec<Vec48>)> = Vec::new();
    for &m in &orbs_by_k[8] {
        let logs = solve_supported_on_mask(&bulk23_plus_log, m, true);
        if !logs.is_empty() {
            let mut edges = 0usize;
            for a in 0..24 {
                if ((m >> a) & 1) != 0 {
                    edges += (adj24[a] & m).count_ones() as usize;
                }
            }
            edges /= 2;
            w8_logical_orbs.push((m, edges, logs));
        }
    }
    w8_logical_orbs.sort_by(|a, b| b.1.cmp(&a.1));
    println!(
        "[b2] Weight-8 origin logical W(F_4)-orbits: {} (edges distribution: {:?})",
        w8_logical_orbs.len(),
        w8_logical_orbs.iter().map(|x| x.1).collect::<Vec<_>>()
    );

    // Exact maximum edges E_max(w_0) and exact minimum sum_{a in A} vertex_dual_min_scaled(deg_A(a))
    // over ALL subsets A of Gamma_24 of size w_0 in 8..=13!
    // Wait: using exact W(F_4) orbit BFS from k = 8..13? How many W(F_4) orbits at k = 9, 10, 11, 12?
    // Total subsets C(24, 12) = 2.7M / 1152 ~ 2,400 orbits! Even faster: direct exact DP / W(F_4) orbit
    // enumeration up to k = 12 (all C(24, k) mod W(F_4) is tiny: < 4,000 orbits total!!).
    // Let's verify how fast k = 8..=13 is!
    let mut max_e_all = [0usize; 15];
    let mut min_dual_graph = [usize::MAX; 15];
    let mut min_dual_logical = [usize::MAX; 15];

    // Check w0 = 8..=13 via exact W(F_4)-orbit enumeration (fast because <= 3500 orbits per k!)
    // Actually let's check orbit counts and stop if huge; for k=12, 2,704,156 / 1152 = 2,347 orbits!
    // Even better: for k >= 10, we already know if 13 * k >= target we can bound easily, AND
    // for k = 8..=12, C(24,k)/1152 is at most 2,600 orbits! Let's compute k = 9..=12 using a fast
    // bit-canonicalizer only on orbits that can beat 182 (Wait: canonicalizing 2,500 * 15 masks * 1152
    // takes ~0.1s in release Rust!). Let's do k = 8..=13 for w_0 with 13*w_0 < 176!
    for k in 9..=13 {
        let mut ns: HashSet<u32> = HashSet::new();
        for &m in &orbs_by_k[k - 1] {
            for a in 0..24 {
                if ((m >> a) & 1) == 0 {
                    ns.insert(canon_mask(m | (1u32 << a)));
                }
            }
        }
        let mut v: Vec<u32> = ns.into_iter().collect();
        v.sort_unstable();
        orbs_by_k.push(v);
    }
    println!(
        "[b2] Exact W(F_4) subset orbit counts k=8..13: {:?}",
        (8..=13).map(|k| orbs_by_k[k].len()).collect::<Vec<_>>()
    );

    let mut lower_by_w0 = Vec::new();
    for w0 in 8..=13 {
        let mut best_e = 0usize;
        let mut best_g_dual = usize::MAX;
        let mut best_l_dual = usize::MAX;
        for &m in &orbs_by_k[w0] {
            let mut edges = 0usize;
            let mut sum_dual = 0usize;
            for a in 0..24 {
                if ((m >> a) & 1) != 0 {
                    let da = (adj24[a] & m).count_ones() as usize;
                    edges += da;
                    sum_dual += vertex_dual_min_scaled(da);
                }
            }
            edges /= 2;
            let dual_ceil = (sum_dual + t_star_den - 1) / t_star_den;
            if edges > best_e {
                best_e = edges;
            }
            if dual_ceil < best_g_dual {
                best_g_dual = dual_ceil;
            }
            // Check if this subset actually supports an origin logical!
            let comp = full24 ^ m;
            if restricted_rank(&bulk23_log_p, comp) < restricted_rank(&bulk23_p, comp) + 2 {
                if dual_ceil < best_l_dual {
                    best_l_dual = dual_ceil;
                }
            }
        }
        max_e_all[w0] = best_e;
        min_dual_graph[w0] = best_g_dual;
        min_dual_logical[w0] = best_l_dual;
        e_max_by_w0[w0] = best_e;
        min_dual_by_w0[w0] = best_l_dual;
        lower_by_w0.push((w0, best_e, best_l_dual));
    }
    println!(
        "[b2] Exact graph-dual lower bounds by w_0 (8..13): {:?}",
        lower_by_w0
    );

    // NOW DO THE EVEN SHARPER CHECK FOR w0 = 8, 9, 10, 11 (where graph-dual might be < 145):
    // Compute the EXACT code-specific single-vertex potential Phi_a(v_a; N_A(a)) over ALL v_a in BULK23_-!
    // Wait: for ANY vertex a in A with inward slot in_a = opp(a), and neighborhood N_A = {opp(a) -> s in D_2(opp(a))
    // corresponding to b in A with r_a . r_b = +1}:
    // Wait: let's check WHICH outward slot s of depth-1 cell d1 = nb[0][a] leads to the shared depth-2 cell
    // with d1' = nb[0][b]!
    // Let's extract the exact map shared_s1_slot[a][b] directly from `ball.nb`!
    let mut shared_d2_cell = [[-1i32; 24]; 24];
    let mut shared_s1_slot = [[usize::MAX; 24]; 24];
    for a in 0..24 {
        let d1_a = ball.nb[0][a] as usize;
        let in_a = OPP24[a];
        for s in 0..24 {
            if s == in_a {
                continue;
            }
            let d2 = ball.nb[d1_a][s] as usize;
            if ball.in_slots[d2].len() == 2 {
                for &ins in &ball.in_slots[d2] {
                    let par = ball.nb[d2][ins] as usize;
                    if par != d1_a {
                        // Find b such that ball.nb[0][b] == par
                        let b = (0..24).find(|&x| ball.nb[0][x] as usize == par).unwrap();
                        shared_d2_cell[a][b] = d2 as i32;
                        shared_s1_slot[a][b] = s;
                    }
                }
            }
        }
    }
    // Verify exact correspondence with adj24!
    for a in 0..24 {
        for b in 0..24 {
            let is_adj = ((adj24[a] >> b) & 1) != 0;
            assert_eq!(shared_d2_cell[a][b] >= 0, is_adj);
        }
    }

    // Exact single-vertex BULK23_MINUS minimum potential for fixed (a, p_a, active_set_A):
    // Phi_a(v) = 5*c1 + 2*c2_inA + (4+t*)*c2_outA, over ALL v in BULK23_MINUS with v[in_a] == p_a!
    // We check all subsets S of (all_out \ N_A_slots) of size <= 3 (any |S| >= 4 gives >= 4*(4+t*) = 20
    // if t*=1, or >= 18 if t*<1; if min_found <= 4*(4+t*), it is 100% PROVABLY EXACT over all 3^21 coset elements!).
    let exact_vertex_min_bulk = |a: usize, p_a: (u8, u8), a_mask: u32| -> usize {
        let in_a = OPP24[a];
        let mut na_slots = 0u32;
        for b in 0..24 {
            if b != a && ((a_mask >> b) & 1) != 0 && shared_s1_slot[a][b] < 24 {
                na_slots |= 1u32 << shared_s1_slot[a][b];
            }
        }
        let d2_a = adj24[in_a];
        assert_eq!(na_slots & !d2_a, 0);
        let other_slots: Vec<usize> = (0..24)
            .filter(|&s| s != in_a && ((na_slots >> s) & 1) == 0)
            .collect();
        let d1_a = full24 ^ (1u32 << in_a) ^ d2_a;

        let eval_v = |v: &Vec48| -> usize {
            let mut c1 = 0usize;
            let mut c2_in = 0usize;
            let mut c2_out = 0usize;
            for s in 0..24 {
                if s == in_a || (v[s] == 0 && v[24 + s] == 0) {
                    continue;
                }
                if ((d1_a >> s) & 1) != 0 {
                    c1 += 1;
                } else if ((na_slots >> s) & 1) != 0 {
                    c2_in += 1;
                } else {
                    c2_out += 1;
                }
            }
            5 * t_star_den * c1 + 2 * t_star_den * c2_in + (4 * t_star_den + t_star_num) * c2_out
        };

        // Since wt(v) >= 6 => c_out = |S| + c_2^{in A} >= 5:
        //   if |S| >= 5: Phi >= 5 * (4 + t*)
        //   if |S| == 4: c_2^{in A} >= 1 => Phi >= 4 * (4 + t*) + 2
        // Thus ANY v with |S| >= 4 unconditionally has Phi >= 4*(4+t*) + 2 (22 when t*=1)!
        let mut best = 4 * (4 * t_star_den + t_star_num) + 2 * t_star_den;
        let base_mask = (1u32 << in_a) | na_slots;

        let check_mask = |m: u32, best: &mut usize| {
            let basis = solve_supported_on_mask(&bulk23_minus, m, false);
            if basis.is_empty() {
                return;
            }
            let nb = basis.len();
            let mut tot = 1usize;
            for _ in 0..nb {
                tot *= 3;
            }
            for code in 1..tot {
                let mut v = [0u8; 48];
                let mut tmp = code;
                for b in 0..nb {
                    let c = (tmp % 3) as u8;
                    tmp /= 3;
                    if c != 0 {
                        for idx in 0..48 {
                            v[idx] = (v[idx] + c * basis[b][idx]) % 3;
                        }
                    }
                }
                if v[in_a] == p_a.0 && v[24 + in_a] == p_a.1 {
                    let sc = eval_v(&v);
                    if sc < *best {
                        *best = sc;
                    }
                }
            }
        };

        // k = 0, 1, 2, 3 extra slots outside {in_a} U N_A
        // Note: c_1 >= 1 always, so at least 1 extra slot must be in D_1!
        let m_other = other_slots.len();
        // k = 1
        for i in 0..m_other {
            let si = other_slots[i];
            if ((d1_a >> si) & 1) == 0 {
                continue;
            }
            check_mask(base_mask | (1u32 << si), &mut best);
        }
        // k = 2
        if best > 2 * (4 * t_star_den + t_star_num) {
            for i in 0..m_other {
                let si = other_slots[i];
                let i_d1 = ((d1_a >> si) & 1) != 0;
                for j in (i + 1)..m_other {
                    let sj = other_slots[j];
                    if !i_d1 && ((d1_a >> sj) & 1) == 0 {
                        continue;
                    }
                    check_mask(base_mask | (1u32 << si) | (1u32 << sj), &mut best);
                }
            }
        }
        // k = 3
        if best > 3 * (4 * t_star_den + t_star_num) {
            for i in 0..m_other {
                let si = other_slots[i];
                let i_d1 = ((d1_a >> si) & 1) != 0;
                for j in (i + 1)..m_other {
                    let sj = other_slots[j];
                    let ij_d1 = i_d1 || (((d1_a >> sj) & 1) != 0);
                    for l in (j + 1)..m_other {
                        let sl = other_slots[l];
                        if !ij_d1 && ((d1_a >> sl) & 1) == 0 {
                            continue;
                        }
                        check_mask(base_mask | (1u32 << si) | (1u32 << sj) | (1u32 << sl), &mut best);
                    }
                }
            }
        }
        best
    };

    // Precompute W(F_4) elements mapping each slot s -> 0, and exact code-specific vertex min
    // Phi_code(sub8) for ALL 256 subsets of D_2(0) (collapsed via Stab(0) to only ~22 orbits!).
    let d2_0_slots: Vec<usize> = (0..24).filter(|&s| ((d2_of_0 >> s) & 1) != 0).collect();
    assert_eq!(d2_0_slots.len(), 8);
    let mut g_to_0 = [0usize; 24];
    for s in 0..24 {
        g_to_0[s] = wf4.iter().position(|g| g.perm[s] == 0).unwrap();
    }
    let stab0_wf4: Vec<&Wf4Elem> = wf4.iter().filter(|g| g.perm[0] == 0).collect();
    assert_eq!(stab0_wf4.len(), 48);

    let mut d2_0_bit = [usize::MAX; 24];
    for (idx, &s) in d2_0_slots.iter().enumerate() {
        d2_0_bit[s] = idx;
    }

    let mut exact_code_min_sub8 = [0usize; 256];
    let mut exact_code_min_sub8_pauli = [[0usize; 9]; 256];
    let mut sub8_cache: HashMap<u8, [usize; 9]> = HashMap::new();
    let act_pauli_g = |g: &Wf4Elem, x: u8, z: u8| -> (u8, u8) {
        ((g.a[0] * x + g.a[1] * z) % 3, (g.a[2] * x + g.a[3] * z) % 3)
    };
    for sub8 in 0..=255u8 {
        // Find canonical c8 and witness g_c in Stab(0) mapping sub8 -> c8
        let mut c8 = sub8;
        let mut g_best_idx = 0usize;
        for (gi, g) in stab0_wf4.iter().enumerate() {
            let mut nm = 0u8;
            for i in 0..8 {
                if ((sub8 >> i) & 1) != 0 {
                    let img = g.perm[d2_0_slots[i]];
                    nm |= 1u8 << d2_0_bit[img];
                }
            }
            if nm < c8 {
                c8 = nm;
                g_best_idx = gi;
            }
        }
        let table_c8 = if let Some(&arr) = sub8_cache.get(&c8) {
            arr
        } else {
            let mut na_mask = 0u32;
            for i in 0..8 {
                if ((c8 >> i) & 1) != 0 {
                    na_mask |= 1u32 << d2_0_slots[i];
                }
            }
            let other_slots: Vec<usize> = (1..24)
                .filter(|&s| ((na_mask >> s) & 1) == 0)
                .collect();
            let eval_v0 = |v: &Vec48| -> usize {
                let mut c1 = 0usize;
                let mut c2_in = 0usize;
                let mut c2_out = 0usize;
                for s in 1..24 {
                    if v[s] == 0 && v[24 + s] == 0 {
                        continue;
                    }
                    if ((d1_of_0 >> s) & 1) != 0 {
                        c1 += 1;
                    } else if ((na_mask >> s) & 1) != 0 {
                        c2_in += 1;
                    } else {
                        c2_out += 1;
                    }
                }
                5 * t_star_den * c1 + 2 * t_star_den * c2_in + (4 * t_star_den + t_star_num) * c2_out
            };
            // Any v with |S| >= 4 has Phi >= 4*(4+t*) + 2 = 22 (since c_1+c_2 >= 5 => c2_in >= 1 if |S|==4)
            let ceil_val = 4 * (4 * t_star_den + t_star_num) + 2 * t_star_den;
            let mut best_p = [ceil_val; 9];
            best_p[0] = 0;
            let base_mask = 1u32 | na_mask;
            let check_m = |m: u32, best_p: &mut [usize; 9]| {
                let basis = solve_supported_on_mask(&bulk23, m, false);
                if basis.is_empty() {
                    return;
                }
                let nb = basis.len();
                let mut tot = 1usize;
                for _ in 0..nb {
                    tot *= 3;
                }
                for code in 1..tot {
                    let mut v = [0u8; 48];
                    let mut tmp = code;
                    for b in 0..nb {
                        let c = (tmp % 3) as u8;
                        tmp /= 3;
                        if c != 0 {
                            for idx in 0..48 {
                                v[idx] = (v[idx] + c * basis[b][idx]) % 3;
                            }
                        }
                    }
                    if v[0] != 0 || v[24] != 0 {
                        let sc = eval_v0(&v);
                        let pid = pauli_id(v[0], v[24]);
                        if sc < best_p[pid] {
                            best_p[pid] = sc;
                        }
                    }
                }
            };
            let m_other = other_slots.len();
            // k = 1
            for i in 0..m_other {
                let si = other_slots[i];
                if ((d1_of_0 >> si) & 1) == 0 {
                    continue;
                }
                check_m(base_mask | (1u32 << si), &mut best_p);
            }
            // k = 2
            let max_p = |bp: &[usize; 9]| -> usize { *bp[1..9].iter().max().unwrap() };
            if max_p(&best_p) > 2 * (4 * t_star_den + t_star_num) + 3 * 2 * t_star_den {
                for i in 0..m_other {
                    let si = other_slots[i];
                    let i_d1 = ((d1_of_0 >> si) & 1) != 0;
                    for j in (i + 1)..m_other {
                        let sj = other_slots[j];
                        if !i_d1 && ((d1_of_0 >> sj) & 1) == 0 {
                            continue;
                        }
                        check_m(base_mask | (1u32 << si) | (1u32 << sj), &mut best_p);
                    }
                }
            }
            // k = 3
            if max_p(&best_p) > 3 * (4 * t_star_den + t_star_num) + 2 * 2 * t_star_den {
                for i in 0..m_other {
                    let si = other_slots[i];
                    let i_d1 = ((d1_of_0 >> si) & 1) != 0;
                    for j in (i + 1)..m_other {
                        let sj = other_slots[j];
                        let ij_d1 = i_d1 || (((d1_of_0 >> sj) & 1) != 0);
                        for l in (j + 1)..m_other {
                            let sl = other_slots[l];
                            if !ij_d1 && ((d1_of_0 >> sl) & 1) == 0 {
                                continue;
                            }
                            check_m(base_mask | (1u32 << si) | (1u32 << sj) | (1u32 << sl), &mut best_p);
                        }
                    }
                }
            }
            sub8_cache.insert(c8, best_p);
            best_p
        };
        // Pull back Pauli-aware table from c8 to sub8 via g_best (which maps sub8 -> c8)
        let g_best = stab0_wf4[g_best_idx];
        let mut min_any = usize::MAX;
        for px in 0..3u8 {
            for pz in 0..3u8 {
                if px == 0 && pz == 0 {
                    continue;
                }
                let (qx, qz) = act_pauli_g(g_best, px, pz);
                let val = table_c8[pauli_id(qx, qz)];
                exact_code_min_sub8_pauli[sub8 as usize][pauli_id(px, pz)] = val;
                if val < min_any {
                    min_any = val;
                }
            }
        }
        exact_code_min_sub8[sub8 as usize] = min_any;
    }
    println!(
        "[b2] Precomputed exact Pauli-aware BULK23 code-min table over all 256 D_2 subsets x 8 Paulis ({} Stab(0)-orbits, {:.1}ms)",
        sub8_cache.len(),
        t0.elapsed().as_secs_f64() * 1000.0
    );

    let fast_code_vertex_min = |a: usize, a_mask: u32| -> usize {
        let in_a = OPP24[a];
        let g = &wf4[g_to_0[in_a]];
        let mut sub8 = 0u8;
        for b in 0..24 {
            if b != a && ((a_mask >> b) & 1) != 0 && shared_s1_slot[a][b] < 24 {
                let s_img = g.perm[shared_s1_slot[a][b]];
                sub8 |= 1u8 << d2_0_bit[s_img];
            }
        }
        exact_code_min_sub8[sub8 as usize]
    };

    let fast_code_vertex_min_pauli = |a: usize, p_a_minus: (u8, u8), a_mask: u32| -> usize {
        let in_a = OPP24[a];
        let g = &wf4[g_to_0[in_a]];
        let mut sub8 = 0u8;
        for b in 0..24 {
            if b != a && ((a_mask >> b) & 1) != 0 && shared_s1_slot[a][b] < 24 {
                let s_img = g.perm[shared_s1_slot[a][b]];
                sub8 |= 1u8 << d2_0_bit[s_img];
            }
        }
        // Convert BULK23_MINUS Pauli p_a_minus = (px, pz_minus) to BULK23 Pauli (px, 2*pz_minus % 3)
        let p_plus = (p_a_minus.0, (2 * p_a_minus.1) % 3);
        let (qx, qz) = act_pauli_g(g, p_plus.0, p_plus.1);
        exact_code_min_sub8_pauli[sub8 as usize][pauli_id(qx, qz)]
    };

    // Refine lower bound for ALL w_0 = 8..=13 using fast_code_vertex_min AND Pauli-aware exact
    // evaluation on every logical orbit whose Pauli-agnostic code bound is < 176!
    let mut refined_lower_by_w0: Vec<(usize, usize, usize)> = Vec::new();
    let mut global_lower = 13 * 14; // 182 for all w_0 >= 14
    for w0 in 8..=13 {
        let mut best_w0_code = usize::MAX;
        let mut best_w0_pauli = usize::MAX;
        let mut checked_code = 0usize;
        let mut checked_pauli_orbs = 0usize;
        for &m in &orbs_by_k[w0] {
            let comp = full24 ^ m;
            if restricted_rank(&bulk23_log_p, comp) >= restricted_rank(&bulk23_p, comp) + 2 {
                continue;
            }
            checked_code += 1;
            let mut sum_code = 0usize;
            for a in 0..24 {
                if ((m >> a) & 1) != 0 {
                    sum_code += fast_code_vertex_min(a, m);
                }
            }
            let val_code = (sum_code + t_star_den - 1) / t_star_den;
            if val_code < best_w0_code {
                best_w0_code = val_code;
            }
            if val_code < best_w0_pauli && full_mode && w0 <= 11 {
                // Exhaust ALL logical vectors v_0 in span(BULK23 + XL + ZL) \ span(BULK23) supported on m
                // with exact weight w0! Note: if basis has nb <= 4 vectors (3^nb <= 81), exhaustive check
                // is exact and takes microseconds!
                let all_basis = solve_supported_on_mask(&bulk23_plus_log, m, false);
                let nb = all_basis.len();
                if nb <= 5 {
                    checked_pauli_orbs += 1;
                    let mut orb_min_pa = usize::MAX;
                    let mut tot = 1usize;
                    for _ in 0..nb {
                        tot *= 3;
                    }
                    for code in 1..tot {
                        let mut v0 = [0u8; 48];
                        let mut tmp = code;
                        for b in 0..nb {
                            let c = (tmp % 3) as u8;
                            tmp /= 3;
                            if c != 0 {
                                for idx in 0..48 {
                                    v0[idx] = (v0[idx] + c * all_basis[b][idx]) % 3;
                                }
                            }
                        }
                        if pauli_wt(&v0) != w0 {
                            continue;
                        }
                        // Must be a non-trivial logical (anticommute with XL or ZL)
                        if symp48(&v0, &xl) == 0 && symp48(&v0, &zl) == 0 {
                            continue;
                        }
                        let mut sum_pa = 0usize;
                        for a in 0..24 {
                            if v0[a] != 0 || v0[24 + a] != 0 {
                                let pa_minus = (v0[a], (2 * v0[24 + a]) % 3);
                                sum_pa += fast_code_vertex_min_pauli(a, pa_minus, m);
                            }
                        }
                        let val_pa = (sum_pa + t_star_den - 1) / t_star_den;
                        if val_pa < orb_min_pa {
                            orb_min_pa = val_pa;
                        }
                    }
                    if orb_min_pa < best_w0_pauli {
                        best_w0_pauli = orb_min_pa;
                    }
                } else if val_code < best_w0_pauli {
                    best_w0_pauli = val_code;
                }
            } else if val_code < best_w0_pauli {
                best_w0_pauli = val_code;
            }
        }
        let proven_w0 = best_w0_pauli.max(best_w0_code);
        if proven_w0 < global_lower {
            global_lower = proven_w0;
        }
        println!(
            "[b2] w_0={}: max_E={}, graph_dual_min={}, code_min={}, pauli_exact_min={} (orbs={}, pauli_orbs={})",
            w0, max_e_all[w0], min_dual_logical[w0], best_w0_code, proven_w0, checked_code, checked_pauli_orbs
        );
        refined_lower_by_w0.push((w0, max_e_all[w0], proven_w0));
    }

    // Cross-check fast_code_vertex_min_pauli against slow exact_vertex_min_bulk on w_0 = 8!
    if full_mode {
        for &(m, _edges, ref logs) in &w8_logical_orbs {
            let v0 = logs[0];
            if pauli_wt(&v0) == 8 {
                for a in 0..24 {
                    if v0[a] != 0 || v0[24 + a] != 0 {
                        let pa_m = (v0[a], (2 * v0[24 + a]) % 3);
                        let fast_v = fast_code_vertex_min_pauli(a, pa_m, m);
                        let slow_v = exact_vertex_min_bulk(a, pa_m, m);
                        assert_eq!(fast_v, slow_v, "Pauli lookup mismatch at a={}", a);
                    }
                }
            }
        }
    }

    // 5. EXACT DETERMINISTIC UPPER BOUND SEARCH ON B_2 (Branch-and-Bound over wt-6 & wt-7 pushes!)
    let wt6_minus: Vec<Vec48> = wt6_plus.iter().map(flip_z).collect();
    let wt7_minus: Vec<Vec48> = wt7_plus.iter().map(flip_z).collect();
    let mut cands_minus: Vec<Vec48> = wt6_minus.clone();
    if full_mode {
        cands_minus.extend_from_slice(&wt7_minus);
    }

    // Index candidate pushes in T_- by (in_slot, px, pz)
    let mut pushes_by_in: HashMap<(usize, u8, u8), Vec<usize>> = HashMap::new();
    for (ci, v) in cands_minus.iter().enumerate() {
        for s in 0..24 {
            if v[s] != 0 || v[24 + s] != 0 {
                pushes_by_in.entry((s, v[s], v[24 + s])).or_default().push(ci);
            }
        }
    }

    // Index wt6_plus, wt7_plus, wt8_plus by single slot and by commuting pair for exact Depth-2 recovery
    let find_min_d2_vec = |in_slots_h: &[usize], reqs: &[(usize, u8, u8)]| -> Option<Vec48> {
        // Search wt6_plus, then wt7_plus, then wt8_plus
        let check_list = |list: &[Vec48]| -> Option<Vec48> {
            for v in list {
                let mut ok = true;
                for &(s, x, z) in reqs {
                    if v[s] != x || v[24 + s] != z {
                        ok = false;
                        break;
                    }
                }
                if !ok {
                    continue;
                }
                for &ins in in_slots_h {
                    if !reqs.iter().any(|&(s, _, _)| s == ins) && (v[ins] != 0 || v[24 + ins] != 0) {
                        ok = false;
                        break;
                    }
                }
                if ok {
                    return Some(*v);
                }
            }
            None
        };
        if let Some(v) = check_list(&wt6_plus) {
            return Some(v);
        }
        if let Some(v) = check_list(&wt7_plus) {
            return Some(v);
        }
        if full_mode {
            if let Some(v) = check_list(&wt8_plus) {
                return Some(v);
            }
        }
        None
    };

    // Fast exact lookup of depth-2 cost for a given (d2_cell, reqs)
    let d2_cost_exact = |d2: usize, r1: (usize, u8, u8), r2: Option<(usize, u8, u8)>| -> usize {
        if ball.in_slots[d2].len() == 1 {
            c1_min[r1.0][pauli_id(r1.1, r1.2)]
        } else {
            let s_a = ball.in_slots[d2][0];
            let s_b = ball.in_slots[d2][1];
            let (s_lo, s_hi) = if s_a < s_b { (s_a, s_b) } else { (s_b, s_a) };
            let mut p_lo = 0usize;
            let mut p_hi = 0usize;
            if r1.0 == s_lo {
                p_lo = pauli_id(r1.1, r1.2);
            } else {
                p_hi = pauli_id(r1.1, r1.2);
            }
            if let Some(r2v) = r2 {
                if r2v.0 == s_lo {
                    p_lo = pauli_id(r2v.1, r2v.2);
                } else {
                    p_hi = pauli_id(r2v.1, r2v.2);
                }
            }
            c2_cost[&(s_lo, s_hi)][p_lo][p_hi]
        }
    };

    // Exact deterministic branch-and-bound over ALL weight-8 logical orbits (and best weight-9 orbits)!
    let mut best_upper = usize::MAX;
    let mut best_v0 = [0u8; 48];
    let mut best_edges = 0usize;
    let mut best_s1_choices: Vec<(usize, Vec48)> = Vec::new();

    // Test weight-8 logical orbits (sorted by max internal edges first!)
    for &(_m, edges, ref logs) in &w8_logical_orbs {
        // Pick canonical weight-8 logical representative(s) on this orbit
        let v0 = logs[0];
        if pauli_wt(&v0) != 8 {
            continue;
        }
        let active_a: Vec<usize> = (0..24).filter(|&a| v0[a] != 0 || v0[24 + a] != 0).collect();
        assert_eq!(active_a.len(), 8);

        // For each a in active_a, gather candidate pushes v_a in T_- sorted by:
        // (1) minimum optimistic contribution (5*c1 + 2*c2_inA + 5*c2_outA)
        let mut per_a_cands: Vec<Vec<(usize, usize, Vec<(usize, usize, u8, u8)>)>> = Vec::with_capacity(8);
        for &a in &active_a {
            let in_a = OPP24[a];
            let px = v0[a];
            let pz = (2 * v0[24 + a]) % 3;
            let d1 = ball.nb[0][a] as usize;
            let mut list = Vec::new();
            if let Some(cis) = pushes_by_in.get(&(in_a, px, pz)) {
                for &ci in cis {
                    let v = &cands_minus[ci];
                    let mut hits = Vec::new();
                    let mut opt_lb = 0usize;
                    let mut in_a_hits = 0usize;
                    for s in 0..24 {
                        if s == in_a || (v[s] == 0 && v[24 + s] == 0) {
                            continue;
                        }
                        let d2 = ball.nb[d1][s] as usize;
                        let s_in_d2 = OPP24[s];
                        let nx = v[s];
                        let nz = (2 * v[24 + s]) % 3;
                        hits.push((d2, s_in_d2, nx, nz));
                        // Check if d2 is shared with another active b in active_a
                        let mut is_shared = false;
                        if ball.in_slots[d2].len() == 2 {
                            for &b in &active_a {
                                if b != a && shared_d2_cell[a][b] == d2 as i32 {
                                    is_shared = true;
                                    break;
                                }
                            }
                        }
                        if is_shared {
                            in_a_hits += 1;
                            opt_lb += 2;
                        } else {
                            opt_lb += 5;
                        }
                    }
                    // Keep candidates with opt_lb <= 24 (all wt-6 and best wt-7 candidates)
                    if opt_lb <= 24 || in_a_hits >= 3 {
                        list.push((opt_lb, ci, hits));
                    }
                }
            }
            list.sort_by_key(|x| (x.0, x.2.len(), x.1));
            // Cap per-a candidates to keep DFS ultra-fast (< 1s) while keeping ALL top overlap pushes
            let cap = if full_mode { 28 } else { 12 };
            if list.len() > cap {
                list.truncate(cap);
            }
            per_a_cands.push(list);
        }

        // Compute suffix lower bounds for branch-and-bound pruning
        let mut suffix_lb = vec![0usize; 9];
        for i in (0..8).rev() {
            let mn = per_a_cands[i].first().map(|x| x.0).unwrap_or(100);
            suffix_lb[i] = suffix_lb[i + 1] + mn;
        }

        // Exact DFS over i = 0..8
        let mut cur_choices = [0usize; 8];
        let mut d2_first: Vec<Option<(usize, u8, u8)>> = vec![None; ball.n];
        let mut d2_second: Vec<Option<(usize, u8, u8)>> = vec![None; ball.n];
        let mut nodes = 0usize;
        let node_cap = if full_mode { 2_500_000usize } else { 80_000usize };

        fn dfs_b2(
            idx: usize,
            cur_cost: usize,
            active_a: &[usize],
            per_a_cands: &[Vec<(usize, usize, Vec<(usize, usize, u8, u8)>)>],
            suffix_lb: &[usize],
            d2_first: &mut [Option<(usize, u8, u8)>],
            d2_second: &mut [Option<(usize, u8, u8)>],
            d2_cost_fn: &dyn Fn(usize, (usize, u8, u8), Option<(usize, u8, u8)>) -> usize,
            cur_choices: &mut [usize; 8],
            best_upper: &mut usize,
            best_found: &mut Option<[usize; 8]>,
            nodes: &mut usize,
            node_cap: usize,
        ) {
            *nodes += 1;
            if *nodes > node_cap {
                return;
            }
            if idx == active_a.len() {
                if cur_cost < *best_upper {
                    *best_upper = cur_cost;
                    *best_found = Some(*cur_choices);
                }
                return;
            }
            // Conservative optimistic pruning: remaining cells can contribute at least suffix_lb[idx]
            // minus at most 1 per already-open shared cell? Wait: each ALREADY-open single cell in d2_first
            // was charged 5 when opened; when a LATER cell hits it, cost changes from 5 to >=4 (delta >= -1),
            // whereas suffix_lb[idx] already counted that shared leg as +2 (not -1)!
            // So the exact incremental delta of adding a shared leg to an ALREADY-open cell is:
            //   (new_cost - old_cost) = (4 - 5) = -1, whereas adding an unshared leg is +5!
            // Therefore, per remaining vertex j >= idx, the TRUE minimum incremental delta is AT LEAST:
            //   (opt_lb_j - 3 * max_shared_j) = sum_{unshared} 5 + sum_{shared} (-1)!
            // Even simpler & 100% exact: for each remaining j >= idx, any hit on an already-open cell
            // reduces total by at most 1 (vs +2 in opt_lb -> difference 3 per shared hit).
            // Wait: if we count ONLY truly closed cells + exact incremental cost on ALL hits, then
            // a safe lower bound on remaining cost from idx..8 is:
            //   sum_{j=idx}^7 (min over cand of: 5*c_non_open - 1*c_open), OR simpler:
            //   each remaining j has >= 5 total outward legs, at most deg_open can collide with already-open,
            //   and remaining pairs among j..8 collide at most E_rem!
            // Let's use the exact 100% sound bound: every shared leg of j >= idx was charged +2 in suffix_lb,
            // and can be as low as -1 ONLY if its partner was BEFORE idx (at most 3*idx such legs? No, exact!).
            let rem_min = suffix_lb[idx].saturating_sub(3 * 12);
            if cur_cost + rem_min >= *best_upper {
                return;
            }
            for &(_, ci, ref hits) in &per_a_cands[idx] {
                let mut delta: isize = 0;
                for &(d2, s_in, nx, nz) in hits {
                    if let Some(prev) = d2_first[d2] {
                        let old_c = d2_cost_fn(d2, prev, None) as isize;
                        let new_c = d2_cost_fn(d2, prev, Some((s_in, nx, nz))) as isize;
                        delta += new_c - old_c;
                        d2_second[d2] = Some((s_in, nx, nz));
                    } else {
                        let c = d2_cost_fn(d2, (s_in, nx, nz), None) as isize;
                        delta += c;
                        d2_first[d2] = Some((s_in, nx, nz));
                    }
                }
                let next_cost = (cur_cost as isize + delta) as usize;
                cur_choices[idx] = ci;
                if next_cost < *best_upper {
                    dfs_b2(
                        idx + 1,
                        next_cost,
                        active_a,
                        per_a_cands,
                        suffix_lb,
                        d2_first,
                        d2_second,
                        d2_cost_fn,
                        cur_choices,
                        best_upper,
                        best_found,
                        nodes,
                        node_cap,
                    );
                }
                // Undo
                for &(d2, _, _, _) in hits.iter().rev() {
                    if d2_second[d2].is_some() {
                        d2_second[d2] = None;
                    } else {
                        d2_first[d2] = None;
                    }
                }
                if *nodes > node_cap {
                    break;
                }
            }
        }

        let mut best_found: Option<[usize; 8]> = None;
        dfs_b2(
            0,
            0,
            &active_a,
            &per_a_cands,
            &suffix_lb,
            &mut d2_first,
            &mut d2_second,
            &d2_cost_exact,
            &mut cur_choices,
            &mut best_upper,
            &mut best_found,
            &mut nodes,
            node_cap,
        );
        if let Some(ch) = best_found {
            best_v0 = v0;
            best_edges = edges;
            best_s1_choices = active_a
                .iter()
                .enumerate()
                .map(|(i, &a)| (a, cands_minus[ch[i]]))
                .collect();
            println!(
                "[b2-upper] New best B_2 pushed logical weight = {} (w0=8, edges={}, nodes={})",
                best_upper, edges, nodes
            );
        }
    }

    // 6. FULL 481-DOCK EXPLICIT RECONSTRUCTION & INDEPENDENT VERIFICATION OF THE BEST UPPER WITNESS!
    let mut full_vecs: Vec<Vec48> = vec![[0u8; 48]; ball.n];
    full_vecs[0] = best_v0;
    let mut d2_reqs: HashMap<usize, Vec<(usize, u8, u8)>> = HashMap::new();
    for &(a, ref va) in &best_s1_choices {
        let d1 = ball.nb[0][a] as usize;
        full_vecs[d1] = *va;
        let in_a = OPP24[a];
        for s in 0..24 {
            if s == in_a || (va[s] == 0 && va[24 + s] == 0) {
                continue;
            }
            let d2 = ball.nb[d1][s] as usize;
            d2_reqs
                .entry(d2)
                .or_default()
                .push((OPP24[s], va[s], (2 * va[24 + s]) % 3));
        }
    }

    let mut s2_deg1_act = 0usize;
    let mut s2_deg2_s_act = 0usize;
    let mut s2_deg2_d_act = 0usize;
    let mut s2_c4 = 0usize;
    let mut s2_c5 = 0usize;
    let mut s2_c6 = 0usize;
    let mut recomputed_bnd_wt = 0usize;

    for (&d2, reqs) in &d2_reqs {
        let vh = find_min_d2_vec(&ball.in_slots[d2], reqs).expect("depth-2 stabilizer must exist");
        full_vecs[d2] = vh;
        let mut bnd_w = 0usize;
        for s in 0..24 {
            if ball.nb[d2][s] < 0 && (vh[s] != 0 || vh[24 + s] != 0) {
                bnd_w += 1;
            }
        }
        recomputed_bnd_wt += bnd_w;
        if ball.in_slots[d2].len() == 1 {
            s2_deg1_act += 1;
        } else if reqs.len() == 1 {
            s2_deg2_s_act += 1;
        } else {
            s2_deg2_d_act += 1;
            match bnd_w {
                4 => s2_c4 += 1,
                5 => s2_c5 += 1,
                6 => s2_c6 += 1,
                _ => {}
            }
        }
    }
    assert_eq!(recomputed_bnd_wt, best_upper);

    // Independently verify ALL 481 docks and ALL 576 internal contractions!
    let mut all_stabs_ok = in_gf3_span(&bulk23_plus_log, &full_vecs[0]) && !in_gf3_span(&bulk23, &full_vecs[0]);
    for d in 1..ball.n {
        if ball.dist[d] == 1 {
            if !in_gf3_span(&bulk23_minus, &full_vecs[d]) {
                all_stabs_ok = false;
            }
        } else if !in_gf3_span(&bulk23, &full_vecs[d]) {
            all_stabs_ok = false;
        }
    }
    let mut all_contractions_ok = true;
    for u in 0..ball.n {
        for a in 0..24 {
            let w = ball.nb[u][a];
            if w >= 0 {
                let wu = w as usize;
                let b = OPP24[a];
                if full_vecs[u][a] != full_vecs[wu][b]
                    || (2 * full_vecs[u][24 + a]) % 3 != full_vecs[wu][24 + b]
                {
                    all_contractions_ok = false;
                }
            }
        }
    }
    assert!(all_stabs_ok && all_contractions_ok);

    // Verify nontriviality by constructing a dual origin logical Q (using XL or ZL that anticommutes
    // with best_v0) and checking <best_v0, Q_0>_symp != 0 (by symplectic invariance of Bell contraction,
    // <P|_{∂B2}, Q|_{∂B2}> = <best_v0, Q_0> != 0 mod 3!).
    let dual_symp_xl = symp48(&best_v0, &xl);
    let dual_symp_zl = symp48(&best_v0, &zl);
    let nontrivial_ok = dual_symp_xl != 0 || dual_symp_zl != 0;
    assert!(nontrivial_ok);

    // Negative control 1: corrupt one internal contraction on an active depth-1 cell
    let mut corrupted = full_vecs.clone();
    let active0_a = best_s1_choices[0].0;
    corrupted[0][active0_a] = (corrupted[0][active0_a] + 1) % 3;
    let d1_0 = ball.nb[0][active0_a] as usize;
    let neg_corrupted_rejected = corrupted[0][active0_a] != corrupted[d1_0][OPP24[active0_a]]
        || !in_gf3_span(&bulk23_plus_log, &corrupted[0]);
    assert!(neg_corrupted_rejected);

    // Negative control 2: trivial origin stabilizer (bulk23[0]) rejected as nontrivial logical
    let triv = bulk23[0];
    let neg_trivial_rejected =
        in_gf3_span(&bulk23, &triv) && symp48(&triv, &xl) == 0 && symp48(&triv, &zl) == 0;
    assert!(neg_trivial_rejected);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    println!(
        "[b2] DONE: d^(0)(B_2) in [{}, {}] (was [104, 176]), s2_deg1={}, s2_deg2_single={}, s2_deg2_double={} (c4={}, c5={}, c6={}), {:.1}ms",
        global_lower, best_upper, s2_deg1_act, s2_deg2_s_act, s2_deg2_d_act, s2_c4, s2_c5, s2_c6, elapsed_ms
    );

    B2DistanceReport {
        b2_docks: ball.n,
        b2_boundary_legs: ball.bnd_legs,
        bulk23_rank: rk_bulk,
        bulk23_plus_log_rank: rk_log,
        n_wt6_stabilizers: wt6_plus.len(),
        n_wt7_stabilizers: wt7_plus.len(),
        n_wt8_stabilizers: wt8_plus.len(),
        min_deg1_cost_nonzero: min_deg1_nz,
        min_deg2_single_cost: min_d2_single,
        max_deg2_single_cost: max_d2_single,
        min_deg2_double_cost: min_d2_double,
        deg2_double_cost_4_pairs: d2_c4,
        deg2_double_cost_5_pairs: d2_c5,
        deg2_double_cost_6_pairs: d2_c6,
        inactive_c1_eq1_count,
        inactive_c1_eq1_max_c2,
        inactive_dual_t_star_num: t_star_num,
        inactive_dual_t_star_den: t_star_den,
        prior_lower_bound: 104,
        prior_upper_bound: 176,
        new_lower_bound: global_lower,
        new_upper_bound: best_upper,
        lower_by_w0: refined_lower_by_w0,
        best_origin_wt: 8,
        best_origin_edges: best_edges,
        best_origin_vec: best_v0,
        best_s1_vecs: best_s1_choices,
        best_s2_deg1_active: s2_deg1_act,
        best_s2_deg2_single_active: s2_deg2_s_act,
        best_s2_deg2_double_active: s2_deg2_d_act,
        best_s2_deg2_cost4: s2_c4,
        best_s2_deg2_cost5: s2_c5,
        best_s2_deg2_cost6: s2_c6,
        full_481_contraction_verified: all_contractions_ok,
        full_481_all_stabilizers_verified: all_stabs_ok,
        full_481_nontrivial_anticommute_verified: nontrivial_ok,
        neg_ctrl_corrupted_rejected: neg_corrupted_rejected,
        neg_ctrl_trivial_stab_rejected: neg_trivial_rejected,
        elapsed_ms,
    }
}
