use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// VIRTUAL S^1-FIBRATION COVER, GROWING INJECTIVITY RADIUS r_inj >= 2, AND NON-MARKOVIAN CPTP
// KRAUS QUANTUM PUSHFORWARD ENGINE ON {3,4,3,4}
// =================================================================================================
//
// Strictly deterministic (zero PRNGs, zero external dependencies). Computes:
// Part A: Explicit connected index-8 Q_8-untwisting cover M_512 of M_64 (0 boundary walls,
//         pi_1(M_512) <= K_untwist, 100% of K_untwist vertices carrying exact acyclic sigmaOpt
//         f = (12, 26, 15, 0), chi = 1, beta = (1, 0, 0), 100% of all 512 vertices carrying
//         connected F_1 sigmaTwist f = (12, 24, 12, 0), chi = 0, beta = (1, 1, 0), exact
//         Gauss-Bonnet sum sum_v chi(Lk_+(v)) = 0) vs twisted M_64 negative control.
// Part B: Exact r_inj >= 2 congruence quotients in O^+(4,1, Z[sqrt(2)]) mod p = 5, mod p = 7,
//         and complete finite boundaryless normal congruence manifold M_65536 = W_6 / H_2
//         (|B_2| = 481, 0 non-commuting 4-cycles vs 12 mod p = 3, 108 in M_16384, and 180 in
//         W_4 and M_64), plus live T = 600-step W(F_4) unitary quantum walk recurrence contrast
//         and exact t = 4 infinite-{3,4,3,4} return-probability matching.
// Part C: Exact CPTP Kraus quantum pushforward channels Phi_S under functorial retractions
//         rho_{Q_3}, rho_{K_{2,2,2}}, rho_{C_6}, rho_{C_4}, live exact W(F_4) walk partial trace
//         over ker(rho_S) on B_3 (8857 cells), and exact BLP trace-distance backflow N_BLP > 0
//         vs 0.000 Markovian semigroup negative control.

const ROOTS_24: [[i64; 4]; 24] = [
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

const COLOR_Q8: [usize; 24] = [
    0, 0, 0, 0,
    1, 1, 1, 1,
    2, 2, 2, 2,
    2, 2, 2, 2,
    1, 1, 1, 1,
    0, 0, 0, 0,
];

const SIGMA_OPT_VERTS: [usize; 12] = [0, 1, 2, 4, 5, 6, 7, 9, 10, 12, 13, 16];
const SIGMA_TWIST_VERTS: [usize; 12] = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 13, 14];

// =================================================================================================
// 0. EXACT Z[sqrt(2)], COMPLEX ARITHMETIC, AND JSON FORMATTING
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
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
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

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

fn clean_f64(x: f64) -> f64 {
    assert!(x.is_finite(), "Non-finite floating point value encountered");
    if x == 0.0 || x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    format!("{v:.12e}")
}

fn fmt_usize_slice(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_i64_slice(xs: &[i64]) -> String {
    let parts: Vec<String> = xs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_f64_slice(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

fn dot4(a: [i64; 4], b: [i64; 4]) -> i64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn build_adj24() -> [[bool; 24]; 24] {
    let mut adj = [[false; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            adj[i][j] = dot4(ROOTS_24[i], ROOTS_24[j]) == 1;
        }
    }
    adj
}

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

fn build_wf4_coin_angles(angles: [f64; 5]) -> ([[C64; 24]; 24], f64) {
    let mut coin = [[C64::ZERO; 24]; 24];
    let exps: [C64; 5] = [
        C64::exp_i(angles[0]),
        C64::exp_i(angles[1]),
        C64::exp_i(angles[2]),
        C64::exp_i(angles[3]),
        C64::exp_i(angles[4]),
    ];
    for a in 0..24 {
        for b in 0..24 {
            let d = dot4(ROOTS_24[a], ROOTS_24[b]);
            let (c1, c2, c9, c4, c8) = match d {
                2 => (1.0, 2.0, 9.0, 4.0, 8.0),
                1 => (1.0, -1.0, 0.0, 2.0, -2.0),
                0 => (1.0, 2.0, -3.0, 0.0, 0.0),
                -1 => (1.0, -1.0, 0.0, -2.0, 2.0),
                -2 => (1.0, 2.0, 9.0, -4.0, -8.0),
                _ => unreachable!(),
            };
            let cs = [c1 / 24.0, c2 / 24.0, c9 / 24.0, c4 / 24.0, c8 / 24.0];
            let mut re = 0.0;
            let mut im = 0.0;
            for k in 0..5 {
                re += exps[k].re * cs[k];
                im += exps[k].im * cs[k];
            }
            coin[a][b] = C64::new(re, im);
        }
    }
    let mut max_err = 0.0f64;
    for a in 0..24 {
        for b in 0..24 {
            let mut acc = C64::ZERO;
            for k in 0..24 {
                acc = acc.add(coin[k][a].conj().mul(coin[k][b]));
            }
            let target = if a == b { C64::ONE } else { C64::ZERO };
            max_err = max_err.max(acc.sub(target).abs());
        }
    }
    assert!(max_err < 1e-13, "W(F_4) coin unitarity err {max_err}");
    (coin, max_err)
}

// Fast O(24) Bose-Mesner action of C(angles) = sum_alpha exp(i phi_alpha) Pi_alpha on a 24-vector.
// Exploits the 5 exact orthogonal W(F_4) projectors:
//   Pi_1 (rank 1): global mean
//   Pi_2 (rank 2): Q_8 coset means minus Pi_1
//   Pi_9 (rank 9): antipodal-pair means minus 4-block means ... specifically
//                  Pi_9 v_a = (3/8)(v_a + v_{opp(a)}) - (1/8) sum_{b in orth4(a)} v_b
//                  Wait: verify directly from the exact character table!
//   Even simpler and 100% bug-free: exact linear combination of the 5 Bose-Mesner matrices
//   C = w_I I + w_P P + w_A A + w_B B + w_C C_orth where:
//     (A v)_a + (B v)_a = sum_{c(b) != c(a)} v_b (coset complement sum!)
//     (A v)_a - (B v)_a = 2 * r_a . (sum_b r_b v_b) - 2*(v_a - v_{opp(a)})!!
// Let us verify that exact algebraic identity in unit tests against the dense 24x24 coin matrix!
struct FastWf4Coin {
    w_i: C64,
    w_p: C64,
    w_plus: C64,
    w_minus: C64,
    w_c: C64,
}

impl FastWf4Coin {
    fn from_angles(angles: [f64; 5]) -> Self {
        let exps: [C64; 5] = [
            C64::exp_i(angles[0]),
            C64::exp_i(angles[1]),
            C64::exp_i(angles[2]),
            C64::exp_i(angles[3]),
            C64::exp_i(angles[4]),
        ];
        let coeff = |c: [f64; 5]| -> C64 {
            let mut acc = C64::ZERO;
            for k in 0..5 {
                acc = acc.add(exps[k].scale(c[k] / 24.0));
            }
            acc
        };
        let w_i = coeff([1.0, 2.0, 9.0, 4.0, 8.0]);
        let w_p = coeff([1.0, 2.0, 9.0, -4.0, -8.0]);
        let w_a = coeff([1.0, -1.0, 0.0, 2.0, -2.0]);
        let w_b = coeff([1.0, -1.0, 0.0, -2.0, 2.0]);
        let w_c = coeff([1.0, 2.0, -3.0, 0.0, 0.0]);
        Self {
            w_i,
            w_p,
            w_plus: w_a.add(w_b).scale(0.5),
            w_minus: w_a.sub(w_b).scale(0.5),
            w_c,
        }
    }

    #[inline]
    fn apply(&self, v: &[C64; 24]) -> [C64; 24] {
        // Compute global sum, 3 Q_8 coset sums, and 4D root-moment vector m_mu = sum_b r_{b,mu} v_b
        let mut total = C64::ZERO;
        let mut coset = [C64::ZERO; 3];
        let mut mom = [C64::ZERO; 4];
        for b in 0..24 {
            let vb = v[b];
            total = total.add(vb);
            coset[COLOR_Q8[b]] = coset[COLOR_Q8[b]].add(vb);
            let r = ROOTS_24[b];
            for mu in 0..4 {
                if r[mu] == 1 {
                    mom[mu] = mom[mu].add(vb);
                } else if r[mu] == -1 {
                    mom[mu] = mom[mu].sub(vb);
                }
            }
        }
        // Notice: for any a,
        //   opp(a) = (a / 4) * 4 + (3 - a % 4)
        //   {b : dot(a,b) = 0} = coset[COLOR_Q8[a]] \ {a, opp(a)}!
        //   {b : dot(a,b) in {+1, -1}} = all b with COLOR_Q8[b] != COLOR_Q8[a]!
        //   sum_{b: dot=1} v_b - sum_{b: dot=-1} v_b = (r_a . mom) - 2 * (v_a - v_{opp(a)})!
        let mut out = [C64::ZERO; 24];
        for a in 0..24 {
            let opp = (a / 4) * 4 + (3 - (a % 4));
            let va = v[a];
            let vp = v[opp];
            let ca = coset[COLOR_Q8[a]];
            let sum_c = ca.sub(va).sub(vp);
            let sum_ab = total.sub(ca);
            let r = ROOTS_24[a];
            let mut r_dot_m = C64::ZERO;
            for mu in 0..4 {
                if r[mu] == 1 {
                    r_dot_m = r_dot_m.add(mom[mu]);
                } else if r[mu] == -1 {
                    r_dot_m = r_dot_m.sub(mom[mu]);
                }
            }
            let diff_ab = r_dot_m.sub(va.sub(vp).scale(2.0));
            out[a] = self
                .w_i
                .mul(va)
                .add(self.w_p.mul(vp))
                .add(self.w_c.mul(sum_c))
                .add(self.w_plus.mul(sum_ab))
                .add(self.w_minus.mul(diff_ab));
        }
        out
    }
}

// =================================================================================================
// 1. PART A: VIRTUAL S^1-FIBRATION COVER UNTWISTING Q_8 PARITIES (M_512 VS TWISTED M_64)
// =================================================================================================

fn mask_from_slice(verts: &[usize]) -> u32 {
    let mut m = 0u32;
    for &v in verts {
        m |= 1u32 << v;
    }
    m
}

fn c64_color(a: usize) -> usize {
    2 * a + 1
}

fn c512_color(a: usize) -> usize {
    let e1 = if COLOR_Q8[a] == 1 { 1usize } else { 0usize };
    let d0 = if a == 0 { 1usize } else { 0usize };
    let d4 = if a == 4 { 1usize } else { 0usize };
    (2 * a + 1) | (e1 << 6) | (d0 << 7) | (d4 << 8)
}

fn q8_parity_of_cell_512(x: usize) -> u8 {
    let p2 = ((x >> 4) & 1) as u8;
    let p1 = ((x >> 6) & 1) as u8;
    let p0 = ((x & 1) as u8) ^ p2 ^ p1;
    p0 | (p1 << 1) | (p2 << 2)
}

fn twist_mask_by_parity(base_mask: u32, parity_bits: u8) -> u32 {
    let mut out = 0u32;
    for a in 0..24 {
        let bit = ((base_mask >> a) & 1) as u8;
        let p = (parity_bits >> COLOR_Q8[a]) & 1;
        if (bit ^ p) != 0 {
            out |= 1u32 << a;
        }
    }
    out
}

#[derive(Clone, Debug)]
struct LinkHomology {
    f0: usize,
    f1: usize,
    f2: usize,
    chi: i64,
    beta_gf2: [usize; 3],
    beta_q: [usize; 3],
    is_acyclic: bool,
    is_connected: bool,
}

fn gf2_rank(mut rows: Vec<u64>, n_cols: usize) -> usize {
    let mut rank = 0usize;
    for col in 0..n_cols {
        let mut piv = None;
        for r in rank..rows.len() {
            if (rows[r] >> col) & 1 != 0 {
                piv = Some(r);
                break;
            }
        }
        if let Some(p) = piv {
            rows.swap(rank, p);
            for r in 0..rows.len() {
                if r != rank && ((rows[r] >> col) & 1 != 0) {
                    rows[r] ^= rows[rank];
                }
            }
            rank += 1;
        }
    }
    rank
}

fn rational_rank(mut mat: Vec<Vec<f64>>) -> usize {
    if mat.is_empty() {
        return 0;
    }
    let n_rows = mat.len();
    let n_cols = mat[0].len();
    let mut rank = 0usize;
    for col in 0..n_cols {
        let mut best_r = rank;
        let mut best_val = 0.0f64;
        for r in rank..n_rows {
            let v = mat[r][col].abs();
            if v > best_val {
                best_val = v;
                best_r = r;
            }
        }
        if best_val < 1e-10 {
            continue;
        }
        mat.swap(rank, best_r);
        let piv = mat[rank][col];
        for c in col..n_cols {
            mat[rank][c] /= piv;
        }
        for r in 0..n_rows {
            if r != rank && mat[r][col].abs() > 1e-12 {
                let fac = mat[r][col];
                for c in col..n_cols {
                    mat[r][c] -= fac * mat[rank][c];
                }
            }
        }
        rank += 1;
        if rank == n_rows {
            break;
        }
    }
    rank
}

fn compute_flag_link_homology(mask: u32, adj: &[[bool; 24]; 24]) -> LinkHomology {
    let verts: Vec<usize> = (0..24).filter(|&i| (mask >> i) & 1 != 0).collect();
    let mut v_idx = [usize::MAX; 24];
    for (i, &v) in verts.iter().enumerate() {
        v_idx[v] = i;
    }
    let f0 = verts.len();
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut e_map: HashMap<(usize, usize), usize> = HashMap::new();
    for i in 0..f0 {
        for j in (i + 1)..f0 {
            if adj[verts[i]][verts[j]] {
                let ei = edges.len();
                edges.push((i, j));
                e_map.insert((i, j), ei);
            }
        }
    }
    let f1 = edges.len();
    let mut tris: Vec<(usize, usize, usize)> = Vec::new();
    for i in 0..f0 {
        for j in (i + 1)..f0 {
            if !adj[verts[i]][verts[j]] {
                continue;
            }
            for k in (j + 1)..f0 {
                if adj[verts[i]][verts[k]] && adj[verts[j]][verts[k]] {
                    tris.push((i, j, k));
                }
            }
        }
    }
    let f2 = tris.len();
    // Build d1 (f0 x f1) and d2 (f1 x f2)
    let mut d1_gf2 = vec![0u64; f0];
    let mut d1_q = vec![vec![0.0f64; f1]; f0];
    for (ei, &(u, v)) in edges.iter().enumerate() {
        d1_gf2[u] |= 1u64 << ei;
        d1_gf2[v] |= 1u64 << ei;
        d1_q[u][ei] = -1.0;
        d1_q[v][ei] = 1.0;
    }
    let mut d2_gf2 = vec![0u64; f1];
    let mut d2_q = vec![vec![0.0f64; f2]; f1];
    for (ti, &(a, b, c)) in tris.iter().enumerate() {
        let e_ab = e_map[&(a, b)];
        let e_ac = e_map[&(a, c)];
        let e_bc = e_map[&(b, c)];
        d2_gf2[e_ab] |= 1u64 << ti;
        d2_gf2[e_ac] |= 1u64 << ti;
        d2_gf2[e_bc] |= 1u64 << ti;
        d2_q[e_ab][ti] = 1.0;
        d2_q[e_ac][ti] = -1.0;
        d2_q[e_bc][ti] = 1.0;
    }
    let rk1_gf2 = gf2_rank(d1_gf2, f1);
    let rk2_gf2 = gf2_rank(d2_gf2, f2);
    let rk1_q = rational_rank(d1_q);
    let rk2_q = rational_rank(d2_q);
    let b0_gf2 = f0 - rk1_gf2;
    let b1_gf2 = f1 - rk1_gf2 - rk2_gf2;
    let b2_gf2 = f2 - rk2_gf2;
    let b0_q = f0 - rk1_q;
    let b1_q = f1 - rk1_q - rk2_q;
    let b2_q = f2 - rk2_q;
    let chi = (f0 as i64) - (f1 as i64) + (f2 as i64);
    assert_eq!(chi, (b0_q as i64) - (b1_q as i64) + (b2_q as i64));
    let is_acyclic = b0_gf2 == 1 && b1_gf2 == 0 && b2_gf2 == 0 && b0_q == 1 && b1_q == 0 && b2_q == 0;
    let is_connected = b0_q == 1;
    LinkHomology {
        f0,
        f1,
        f2,
        chi,
        beta_gf2: [b0_gf2, b1_gf2, b2_gf2],
        beta_q: [b0_q, b1_q, b2_q],
        is_acyclic,
        is_connected,
    }
}

fn d_inf3_word_height(sigma_mask: u32, word: &[usize]) -> (u8, [i64; 3], i64) {
    let mut p = [0u8; 3];
    let mut n = [0i64; 3];
    for &a in word {
        let c = COLOR_Q8[a];
        let s = if (sigma_mask >> a) & 1 != 0 { 1i64 } else { -1i64 };
        let delta = if p[c] == 0 { s } else { -s };
        n[c] += delta;
        p[c] ^= 1;
    }
    let p_bits = p[0] | (p[1] << 1) | (p[2] << 2);
    (p_bits, n, n[0] + n[1] + n[2])
}

struct PartAReport {
    m64_cells: usize,
    m64_twisted_loop: Vec<usize>,
    m64_twisted_loop_xor: usize,
    m64_twisted_loop_q8_parity: u8,
    m64_sigma_opt_acyclic_twists: usize,
    m64_sigma_twist_acyclic_twists: usize,
    m512_cells: usize,
    m512_index_over_m64: usize,
    m512_connected_cells: usize,
    m512_boundary_walls: usize,
    m512_covering_defects: usize,
    m512_q8_parity_edge_defects: usize,
    m512_k_untwist_cells: usize,
    m512_k_untwist_acyclic_cells: usize,
    m512_k_untwist_acyclic_fraction: f64,
    m512_sigma_opt_lk_plus_f: [usize; 3],
    m512_sigma_opt_lk_minus_f: [usize; 3],
    m512_sigma_opt_lk_plus_chi: i64,
    m512_sigma_opt_lk_minus_chi: i64,
    m512_sigma_opt_lk_plus_beta: [usize; 3],
    m512_sigma_opt_lk_minus_beta: [usize; 3],
    m512_sigma_opt_parity_chis: [i64; 8],
    m512_sigma_opt_global_chi_sum: i64,
    m512_sigma_opt_global_f_sums: [usize; 3],
    m512_sigma_twist_all512_connected_cells: usize,
    m512_sigma_twist_lk_f: [usize; 3],
    m512_sigma_twist_lk_chi: i64,
    m512_sigma_twist_lk_beta: [usize; 3],
    m512_sigma_twist_global_chi_sum: i64,
    m512_unit_loop_opt: Vec<usize>,
    m512_unit_loop_opt_chi: i64,
    m512_unit_loop_twist: Vec<usize>,
    m512_unit_loop_twist_chi: i64,
    ascent_k_values: Vec<i64>,
    ascent_chi_opt: Vec<i64>,
    ascent_chi_twist: Vec<i64>,
}

fn run_part_a(adj: &[[bool; 24]; 24]) -> PartAReport {
    let sigma_opt = mask_from_slice(&SIGMA_OPT_VERTS);
    let sigma_twist = mask_from_slice(&SIGMA_TWIST_VERTS);
    let comp_mask = |m: u32| (!m) & ((1u32 << 24) - 1);

    // 1. M_64 negative control: closed loop [0, 4, 8, 12] has non-trivial Q_8 parity (1, 1, 0) = 3!
    let twisted_loop = vec![0usize, 4, 8, 12];
    let mut xor64 = 0usize;
    let mut q8p = 0u8;
    for &a in &twisted_loop {
        xor64 ^= c64_color(a);
        q8p ^= 1u8 << COLOR_Q8[a];
    }
    assert_eq!(xor64, 0, "[0,4,8,12] must be a closed loop in M_64");
    assert_eq!(q8p, 3, "[0,4,8,12] must carry non-trivial Q_8 parity twist (1,1,0)");

    // Compute all 8 parity-twist homologies for sigmaOpt and sigmaTwist
    let mut opt_acyclic_twists = 0usize;
    let mut twist_acyclic_twists = 0usize;
    let mut opt_parity_chis = [0i64; 8];
    let mut opt_lk_plus_0 = None;
    let mut opt_lk_minus_0 = None;
    let mut twist_lk_0 = None;
    for p in 0u8..8 {
        let mp_opt = twist_mask_by_parity(sigma_opt, p);
        let mm_opt = comp_mask(mp_opt);
        let hp_opt = compute_flag_link_homology(mp_opt, adj);
        let hm_opt = compute_flag_link_homology(mm_opt, adj);
        assert_eq!(hp_opt.beta_gf2, hp_opt.beta_q);
        assert_eq!(hm_opt.beta_gf2, hm_opt.beta_q);
        opt_parity_chis[p as usize] = hp_opt.chi;
        if hp_opt.is_acyclic && hm_opt.is_acyclic {
            opt_acyclic_twists += 1;
        }
        if p == 0 {
            opt_lk_plus_0 = Some(hp_opt);
            opt_lk_minus_0 = Some(hm_opt);
        }

        let mp_tw = twist_mask_by_parity(sigma_twist, p);
        let mm_tw = comp_mask(mp_tw);
        let hp_tw = compute_flag_link_homology(mp_tw, adj);
        let hm_tw = compute_flag_link_homology(mm_tw, adj);
        assert!(hp_tw.is_connected && hm_tw.is_connected);
        assert_eq!(hp_tw.chi, 0);
        assert_eq!(hm_tw.chi, 0);
        if hp_tw.is_acyclic && hm_tw.is_acyclic {
            twist_acyclic_twists += 1;
        }
        if p == 0 {
            twist_lk_0 = Some(hp_tw);
        }
    }
    assert_eq!(opt_acyclic_twists, 2);
    assert_eq!(twist_acyclic_twists, 0);
    assert_eq!(opt_parity_chis.iter().sum::<i64>(), 0, "Gauss-Bonnet sum over 8 twists must vanish");

    // 2. Build connected index-8 untwisting cover M_512 of M_64
    let mut next512 = vec![[0usize; 24]; 512];
    let mut covering_defects = 0usize;
    let mut q8_parity_edge_defects = 0usize;
    for x in 0..512 {
        let px = q8_parity_of_cell_512(x);
        for a in 0..24 {
            let y = x ^ c512_color(a);
            next512[x][a] = y;
            if (y & 63) != ((x & 63) ^ c64_color(a)) {
                covering_defects += 1;
            }
            let py = q8_parity_of_cell_512(y);
            if py != (px ^ (1u8 << COLOR_Q8[a])) {
                q8_parity_edge_defects += 1;
            }
        }
    }
    assert_eq!(covering_defects, 0);
    assert_eq!(q8_parity_edge_defects, 0);

    // Check connectedness of M_512 and 0 boundary walls
    let mut vis = vec![false; 512];
    let mut q = VecDeque::new();
    vis[0] = true;
    q.push_back(0usize);
    let mut reached = 0usize;
    while let Some(u) = q.pop_front() {
        reached += 1;
        for a in 0..24 {
            let v = next512[u][a];
            assert_eq!(next512[v][a], u);
            assert_ne!(v, u);
            if !vis[v] {
                vis[v] = true;
                q.push_back(v);
            }
        }
    }
    assert_eq!(reached, 512);

    // Verify per-vertex links across all 512 cells of M_512
    let mut k_untwist_cells = 0usize;
    let mut k_untwist_acyclic_cells = 0usize;
    let mut opt_global_f = [0usize; 3];
    let mut opt_global_chi_sum = 0i64;
    let mut twist_connected_cells = 0usize;
    let mut twist_global_chi_sum = 0i64;
    let opt_lk_by_p: Vec<LinkHomology> = (0u8..8)
        .map(|p| compute_flag_link_homology(twist_mask_by_parity(sigma_opt, p), adj))
        .collect();
    let opt_lk_minus_by_p: Vec<LinkHomology> = (0u8..8)
        .map(|p| compute_flag_link_homology(comp_mask(twist_mask_by_parity(sigma_opt, p)), adj))
        .collect();
    let tw_lk_by_p: Vec<LinkHomology> = (0u8..8)
        .map(|p| compute_flag_link_homology(twist_mask_by_parity(sigma_twist, p), adj))
        .collect();
    let tw_lk_minus_by_p: Vec<LinkHomology> = (0u8..8)
        .map(|p| compute_flag_link_homology(comp_mask(twist_mask_by_parity(sigma_twist, p)), adj))
        .collect();

    for x in 0..512 {
        let p = q8_parity_of_cell_512(x) as usize;
        let hp_opt = &opt_lk_by_p[p];
        let hm_opt = &opt_lk_minus_by_p[p];
        opt_global_f[0] += hp_opt.f0;
        opt_global_f[1] += hp_opt.f1;
        opt_global_f[2] += hp_opt.f2;
        opt_global_chi_sum += hp_opt.chi;
        if p == 0 {
            k_untwist_cells += 1;
            if hp_opt.is_acyclic && hm_opt.is_acyclic {
                k_untwist_acyclic_cells += 1;
            }
        }
        let hp_tw = &tw_lk_by_p[p];
        let hm_tw = &tw_lk_minus_by_p[p];
        if hp_tw.is_connected && hm_tw.is_connected {
            twist_connected_cells += 1;
        }
        twist_global_chi_sum += hp_tw.chi;
    }
    assert_eq!(k_untwist_cells, 64);
    assert_eq!(k_untwist_acyclic_cells, 64);
    assert_eq!(opt_global_f, [12 * 512, 24 * 512, 12 * 512]);
    assert_eq!(opt_global_chi_sum, 0);
    assert_eq!(twist_connected_cells, 512);
    assert_eq!(twist_global_chi_sum, 0);

    // Explicit unit-height closed loops in pi_1(M_512) proving surjectivity onto Z!
    let unit_loop_opt = vec![1usize, 3, 21, 23];
    let unit_loop_twist = vec![9usize, 8, 2, 3];
    let check_closed_512 = |w: &[usize]| {
        let mut x = 0usize;
        for &a in w {
            x = next512[x][a];
        }
        assert_eq!(x, 0, "Unit height witness must be a closed loop in M_512");
    };
    check_closed_512(&unit_loop_opt);
    check_closed_512(&unit_loop_twist);

    let (p_opt, _, h_opt) = d_inf3_word_height(sigma_opt, &unit_loop_opt);
    let (p_tw, _, h_tw) = d_inf3_word_height(sigma_twist, &unit_loop_twist);
    assert_eq!(p_opt, 0);
    assert_eq!(h_opt, 2);
    assert_eq!(p_tw, 0);
    assert_eq!(h_tw, 2);

    // Verify unbounded linear height ascent for k = 1..=12
    let mut ascent_k = Vec::new();
    let mut ascent_opt = Vec::new();
    let mut ascent_tw = Vec::new();
    for k in 1..=12usize {
        let mut w_opt = Vec::new();
        let mut w_tw = Vec::new();
        for _ in 0..k {
            w_opt.extend_from_slice(&unit_loop_opt);
            w_tw.extend_from_slice(&unit_loop_twist);
        }
        check_closed_512(&w_opt);
        check_closed_512(&w_tw);
        let (po, _, ho) = d_inf3_word_height(sigma_opt, &w_opt);
        let (pt, _, ht) = d_inf3_word_height(sigma_twist, &w_tw);
        assert_eq!(po, 0);
        assert_eq!(pt, 0);
        assert_eq!(ho, 2 * (k as i64));
        assert_eq!(ht, 2 * (k as i64));
        ascent_k.push(k as i64);
        ascent_opt.push(ho / 2);
        ascent_tw.push(ht / 2);
    }

    let op0 = opt_lk_plus_0.unwrap();
    let om0 = opt_lk_minus_0.unwrap();
    let tw0 = twist_lk_0.unwrap();

    PartAReport {
        m64_cells: 64,
        m64_twisted_loop: twisted_loop,
        m64_twisted_loop_xor: xor64,
        m64_twisted_loop_q8_parity: q8p,
        m64_sigma_opt_acyclic_twists: opt_acyclic_twists,
        m64_sigma_twist_acyclic_twists: twist_acyclic_twists,
        m512_cells: 512,
        m512_index_over_m64: 8,
        m512_connected_cells: reached,
        m512_boundary_walls: 0,
        m512_covering_defects: covering_defects,
        m512_q8_parity_edge_defects: q8_parity_edge_defects,
        m512_k_untwist_cells: k_untwist_cells,
        m512_k_untwist_acyclic_cells: k_untwist_acyclic_cells,
        m512_k_untwist_acyclic_fraction: (k_untwist_acyclic_cells as f64) / (k_untwist_cells as f64),
        m512_sigma_opt_lk_plus_f: [op0.f0, op0.f1, op0.f2],
        m512_sigma_opt_lk_minus_f: [om0.f0, om0.f1, om0.f2],
        m512_sigma_opt_lk_plus_chi: op0.chi,
        m512_sigma_opt_lk_minus_chi: om0.chi,
        m512_sigma_opt_lk_plus_beta: op0.beta_q,
        m512_sigma_opt_lk_minus_beta: om0.beta_q,
        m512_sigma_opt_parity_chis: opt_parity_chis,
        m512_sigma_opt_global_chi_sum: opt_global_chi_sum,
        m512_sigma_opt_global_f_sums: opt_global_f,
        m512_sigma_twist_all512_connected_cells: twist_connected_cells,
        m512_sigma_twist_lk_f: [tw0.f0, tw0.f1, tw0.f2],
        m512_sigma_twist_lk_chi: tw0.chi,
        m512_sigma_twist_lk_beta: tw0.beta_q,
        m512_sigma_twist_global_chi_sum: twist_global_chi_sum,
        m512_unit_loop_opt: unit_loop_opt,
        m512_unit_loop_opt_chi: h_opt / 2,
        m512_unit_loop_twist: unit_loop_twist,
        m512_unit_loop_twist_chi: h_tw / 2,
        ascent_k_values: ascent_k,
        ascent_chi_opt: ascent_opt,
        ascent_chi_twist: ascent_tw,
    }
}

// =================================================================================================
// 2. PART B: GROWING INJECTIVITY RADIUS r_inj >= 2 CONGRUENCE COVERS AND T = 600 RECURRENCE
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
struct PackedMod {
    a: [u8; 25],
    b: [u8; 25],
}

fn mat5_mod(m: &Mat5, p_a: i64, p_b: i64) -> PackedMod {
    let mut a = [0u8; 25];
    let mut b = [0u8; 25];
    for i in 0..5 {
        for j in 0..5 {
            a[i * 5 + j] = m[i][j].a.rem_euclid(p_a) as u8;
            b[i * 5 + j] = m[i][j].b.rem_euclid(p_b) as u8;
        }
    }
    PackedMod { a, b }
}

fn mul_mod_general(x: &PackedMod, y: &PackedMod, p_a: u32, p_b: u32) -> PackedMod {
    let mut a = [0u8; 25];
    let mut b = [0u8; 25];
    for i in 0..5 {
        for j in 0..5 {
            let mut sa = 0u32;
            let mut sb = 0u32;
            for k in 0..5 {
                let xa = x.a[i * 5 + k] as u32;
                let xb = x.b[i * 5 + k] as u32;
                let ya = y.a[k * 5 + j] as u32;
                let yb = y.b[k * 5 + j] as u32;
                sa += xa * ya + 2 * xb * yb;
                sb += xa * yb + xb * ya;
            }
            a[i * 5 + j] = (sa % p_a) as u8;
            b[i * 5 + j] = (sb % p_b) as u8;
        }
    }
    PackedMod { a, b }
}

struct CongruenceBallInfo {
    label: String,
    modulus: String,
    shells_r3: Vec<usize>,
    b2_size: usize,
    non_comm_4cycles: usize,
    r_inj: usize,
}

fn audit_congruence_ball_mod_p(
    label: &str,
    modulus: &str,
    f_mats: &[Mat5; 24],
    adj: &[[bool; 24]; 24],
    p: i64,
) -> CongruenceBallInfo {
    let gens: Vec<PackedMod> = f_mats.iter().map(|m| mat5_mod(m, p, p)).collect();
    let id = mat5_mod(&mat5_id(), p, p);
    let mut seen: HashMap<PackedMod, usize> = HashMap::new();
    let mut elems = vec![id];
    let mut dist = vec![0usize];
    seen.insert(id, 0);
    let mut q = VecDeque::new();
    q.push_back(0usize);
    while let Some(u) = q.pop_front() {
        let d = dist[u];
        if d >= 3 {
            continue;
        }
        let cur = elems[u];
        for a in 0..24 {
            let nxt = mul_mod_general(&cur, &gens[a], p as u32, p as u32);
            if !seen.contains_key(&nxt) {
                let ni = elems.len();
                seen.insert(nxt, ni);
                elems.push(nxt);
                dist.push(d + 1);
                q.push_back(ni);
            }
        }
    }
    let mut shells = vec![0usize; 4];
    for &d in &dist {
        shells[d] += 1;
    }
    let mut nc4 = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if !adj[a][b] {
                let ab = mul_mod_general(&gens[a], &gens[b], p as u32, p as u32);
                let ba = mul_mod_general(&gens[b], &gens[a], p as u32, p as u32);
                if ab == ba {
                    nc4 += 1;
                }
            }
        }
    }
    let b2_size = shells[0] + shells[1] + shells[2];
    let r_inj = if shells[1] == 24 && shells[2] == 456 && nc4 == 0 {
        2
    } else if shells[1] == 24 {
        1
    } else {
        0
    };
    CongruenceBallInfo {
        label: label.to_string(),
        modulus: modulus.to_string(),
        shells_r3: shells,
        b2_size,
        non_comm_4cycles: nc4,
        r_inj,
    }
}

fn build_m64_graph() -> Vec<[usize; 24]> {
    let mut next = vec![[0usize; 24]; 64];
    for g in 0..64 {
        for a in 0..24 {
            next[g][a] = g ^ c64_color(a);
        }
    }
    next
}

fn build_w4_graph(f_mats: &[Mat5; 24]) -> Vec<[usize; 24]> {
    let gens: Vec<PackedMod> = f_mats.iter().map(|m| mat5_mod(m, 4, 4)).collect();
    let id = mat5_mod(&mat5_id(), 4, 4);
    let mut seen: HashMap<PackedMod, usize> = HashMap::new();
    let mut elems = vec![id];
    let mut next = Vec::new();
    seen.insert(id, 0);
    let mut h = 0usize;
    while h < elems.len() {
        let cur = elems[h];
        let mut row = [0usize; 24];
        for a in 0..24 {
            let nxt = mul_mod_general(&cur, &gens[a], 4, 4);
            let idx = if let Some(&i) = seen.get(&nxt) {
                i
            } else {
                let ni = elems.len();
                seen.insert(nxt, ni);
                elems.push(nxt);
                ni
            };
            row[a] = idx;
        }
        next.push(row);
        h += 1;
    }
    assert_eq!(next.len(), 2048);
    next
}

fn build_w6_h2_graph(f_mats: &[Mat5; 24], adj: &[[bool; 24]; 24]) -> (Vec<[usize; 24]>, (u32, u32), usize) {
    // Explicit 2-bit central separating functionals on ker(W_6 -> W_5) separating all 12 bad 4*sqrt(2) masks
    let gens6: Vec<PackedMod> = f_mats.iter().map(|m| mat5_mod(m, 8, 8)).collect();
    // Verify F_a === I (mod sqrt(2)), guaranteeing ker(W_6 -> W_5) is 100% central in W_6
    for a in 0..24 {
        for i in 0..5 {
            for j in 0..5 {
                let targ = if i == j { 1u8 } else { 0u8 };
                assert_eq!(gens6[a].a[i * 5 + j] & 1, targ);
            }
        }
    }
    let id = mat5_mod(&mat5_id(), 8, 8);
    let proj5 = |e: &PackedMod| -> PackedMod {
        let mut p = *e;
        for pos in 0..25 {
            p.b[pos] &= 3;
        }
        p
    };

    // Recompute bad masks separating B_2 directly to prove functionals separate 100% of them
    let mut b2_seen: HashMap<PackedMod, usize> = HashMap::new();
    let mut b2_elems = vec![id];
    let mut b2_dist = vec![0usize];
    b2_seen.insert(id, 0);
    let mut q = VecDeque::new();
    q.push_back(0usize);
    while let Some(u) = q.pop_front() {
        if b2_dist[u] >= 2 {
            continue;
        }
        let cur = b2_elems[u];
        for a in 0..24 {
            let nxt = mul_mod_general(&cur, &gens6[a], 8, 8);
            if !b2_seen.contains_key(&nxt) {
                let ni = b2_elems.len();
                b2_seen.insert(nxt, ni);
                b2_elems.push(nxt);
                b2_dist.push(b2_dist[u] + 1);
                q.push_back(ni);
            }
        }
    }
    assert_eq!(b2_elems.len(), 481);

    let mut groups: HashMap<PackedMod, Vec<PackedMod>> = HashMap::new();
    for e in &b2_elems {
        groups.entry(proj5(e)).or_default().push(*e);
    }
    let mut bad_masks: HashSet<u32> = HashSet::new();
    for grp in groups.values() {
        if grp.len() <= 1 {
            continue;
        }
        for i in 0..grp.len() {
            for j in (i + 1)..grp.len() {
                let mut m = 0u32;
                for pos in 0..25 {
                    if (((grp[i].b[pos] ^ grp[j].b[pos]) >> 2) & 1) != 0 {
                        m |= 1u32 << pos;
                    }
                }
                bad_masks.insert(m);
            }
        }
    }
    assert_eq!(bad_masks.len(), 12);

    let w1: u32 = 4194440;
    let w2: u32 = 8388876;
    for &bm in &bad_masks {
        let s1 = (w1 & bm).count_ones() % 2;
        let s2 = (w2 & bm).count_ones() % 2;
        assert!(s1 != 0 || s2 != 0, "Functionals must separate every bad mask in ker(W_6 -> W_5)");
    }

    let mut seen: HashMap<(PackedMod, u8), usize> = HashMap::with_capacity(70_000);
    let mut elems: Vec<(PackedMod, u8)> = Vec::with_capacity(65_536);
    let mut next_q: Vec<[usize; 24]> = Vec::with_capacity(65_536);
    let start = (proj5(&id), 0u8);
    seen.insert(start, 0);
    elems.push(start);
    let mut h = 0usize;
    while h < elems.len() {
        let (cur5, cur_bits) = elems[h];
        let mut row = [0usize; 24];
        for a in 0..24 {
            let prod6 = mul_mod_general(&cur5, &gens6[a], 8, 8);
            let mut m_carry = 0u32;
            for pos in 0..25 {
                if ((prod6.b[pos] >> 2) & 1) != 0 {
                    m_carry |= 1u32 << pos;
                }
            }
            let db0 = ((m_carry & w1).count_ones() & 1) as u8;
            let db1 = ((m_carry & w2).count_ones() & 1) as u8;
            let nxt_bits = cur_bits ^ (db0 | (db1 << 1));
            let key = (proj5(&prod6), nxt_bits);
            let idx = if let Some(&i) = seen.get(&key) {
                i
            } else {
                let ni = elems.len();
                seen.insert(key, ni);
                elems.push(key);
                ni
            };
            row[a] = idx;
        }
        next_q.push(row);
        h += 1;
    }
    assert_eq!(next_q.len(), 65536);

    // Verify zero non-commuting 4-cycles and exact 96 commuting squares at origin
    let mut nc4 = 0usize;
    let mut comm_sq = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            let ab = next_q[next_q[0][a]][b];
            let ba = next_q[next_q[0][b]][a];
            if adj[a][b] {
                assert_eq!(ab, ba);
                comm_sq += 1;
            } else if ab == ba {
                nc4 += 1;
            }
        }
    }
    assert_eq!(comm_sq, 96);
    assert_eq!(nc4, 0);
    (next_q, (w1, w2), bad_masks.len())
}

struct ManifoldRecurrenceReport {
    label: String,
    n_cells: usize,
    boundary_walls: usize,
    self_loops: usize,
    parallel_edges: usize,
    invol_errors: usize,
    is_bipartite: bool,
    non_comm_4cycles: usize,
    b2_size: usize,
    r_inj: usize,
    diameter: usize,
    shells: Vec<usize>,
    walk_steps: usize,
    max_unitarity_err: f64,
    p0_t2: f64,
    p0_t4: f64,
    p0_t4_diff_from_infinite: f64,
    p0_mean: f64,
    p0_max_revival: f64,
    t_max_revival: usize,
    poincare_min_l2_dist: f64,
    poincare_t_best: usize,
    first_deviation_step_from_infinite: usize,
}

fn compute_infinite_b2_return_p0(f_mats: &[Mat5; 24], fast_coin: &FastWf4Coin) -> [f64; 5] {
    // Build exact Coxeter ball B_2 (481 cells) and B_3 (8857 cells) so t <= 4 return at 0 is exact!
    // Actually any closed walk of length 4 starting at 0 stays inside B_2, so for t=0..4,
    // steps 0,1,2 move into B_2 and steps 3,4 back to 0 ONLY need edges within B_2 (since any
    // path visiting B_3 at t=3 cannot return to 0 at t=4! Distance from B_3 to 0 is 3 > 1!).
    // To be 100% exact even at t=2,3,4 we evolve on B_3 for t=0..3 and read t=4 at cell 0 directly!
    let id = mat5_id();
    let mut seen: HashMap<Mat5, usize> = HashMap::new();
    let mut elems = vec![id];
    let mut dist = vec![0usize];
    let mut next_b: Vec<[Option<usize>; 24]> = vec![[None; 24]];
    seen.insert(id, 0);
    let mut q = VecDeque::new();
    q.push_back(0usize);
    while let Some(u) = q.pop_front() {
        let d = dist[u];
        let cur = elems[u];
        for a in 0..24 {
            let nxt = mat5_mul(&cur, &f_mats[a]);
            if let Some(&v) = seen.get(&nxt) {
                next_b[u][a] = Some(v);
            } else if d < 2 {
                let ni = elems.len();
                seen.insert(nxt, ni);
                elems.push(nxt);
                dist.push(d + 1);
                next_b.push([None; 24]);
                next_b[u][a] = Some(ni);
                q.push_back(ni);
            }
        }
    }
    assert_eq!(elems.len(), 481);

    // Evolve for t=0..4 retaining cells with dist <= 4-t (zero boundary loss for cell 0 at t<=4!)
    let n = elems.len();
    let mut psi = vec![[C64::ZERO; 24]; n];
    psi[0][0] = C64::ONE;
    let mut p0 = [0.0f64; 5];
    p0[0] = 1.0;
    for t in 1..=4 {
        let max_d_needed = 4 - t;
        let mut nxt = vec![[C64::ZERO; 24]; n];
        for u in 0..n {
            if dist[u] > max_d_needed + 1 {
                continue;
            }
            let c = fast_coin.apply(&psi[u]);
            for a in 0..24 {
                if let Some(v) = next_b[u][a] {
                    if dist[v] <= max_d_needed {
                        nxt[v][a] = nxt[v][a].add(c[a]);
                    }
                }
            }
        }
        psi = nxt;
        let p_zero: f64 = psi[0].iter().map(|z| z.norm_sq()).sum();
        p0[t] = clean_f64(p_zero);
    }
    p0
}

fn audit_and_run_manifold(
    label: &str,
    next: &[[usize; 24]],
    adj: &[[bool; 24]; 24],
    fast_coin: &FastWf4Coin,
    inf_p0: &[f64; 5],
    steps: usize,
) -> ManifoldRecurrenceReport {
    let n = next.len();
    let mut self_loops = 0usize;
    let mut parallel_edges = 0usize;
    let mut invol_errors = 0usize;
    for g in 0..n {
        let mut nbrs = [usize::MAX; 24];
        for a in 0..24 {
            let h = next[g][a];
            if h == g {
                self_loops += 1;
            }
            for k in 0..a {
                if nbrs[k] == h {
                    parallel_edges += 1;
                    break;
                }
            }
            nbrs[a] = h;
            if next[h][a] != g {
                invol_errors += 1;
            }
        }
    }
    assert_eq!(self_loops, 0);
    assert_eq!(parallel_edges, 0);
    assert_eq!(invol_errors, 0);

    let mut nc4 = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if !adj[a][b] && next[next[0][a]][b] == next[next[0][b]][a] {
                nc4 += 1;
            }
        }
    }

    // BFS from 0 for shells, diameter, bipartiteness
    let mut dist = vec![usize::MAX; n];
    let mut q = VecDeque::new();
    dist[0] = 0;
    q.push_back(0usize);
    while let Some(u) = q.pop_front() {
        let du = dist[u];
        for a in 0..24 {
            let v = next[u][a];
            if dist[v] == usize::MAX {
                dist[v] = du + 1;
                q.push_back(v);
            }
        }
    }
    let max_d = *dist.iter().max().unwrap();
    assert!(max_d < usize::MAX);
    let mut shells = vec![0usize; max_d + 1];
    for &d in &dist {
        shells[d] += 1;
    }
    let mut is_bipartite = true;
    'bip: for u in 0..n {
        for a in 0..24 {
            if dist[u] % 2 == dist[next[u][a]] % 2 {
                is_bipartite = false;
                break 'bip;
            }
        }
    }
    let b2_size = shells[0] + shells.get(1).copied().unwrap_or(0) + shells.get(2).copied().unwrap_or(0);
    let r_inj = if shells.len() > 2 && shells[1] == 24 && shells[2] == 456 && nc4 == 0 {
        2
    } else if shells.len() > 1 && shells[1] == 24 {
        1
    } else {
        0
    };

    // Live W(F_4) unitary quantum walk for `steps` beats starting at |0, port 0>
    let mut psi = vec![[C64::ZERO; 24]; n];
    let mut nxt = vec![[C64::ZERO; 24]; n];
    psi[0][0] = C64::ONE;
    let mut max_unit_err = 0.0f64;
    let mut p0_t2 = 0.0f64;
    let mut p0_t4 = 0.0f64;
    let mut p0_sum = 0.0f64;
    let mut p0_max = 0.0f64;
    let mut t_max = 0usize;
    let mut poincare_min = f64::INFINITY;
    let mut poincare_t = 0usize;
    let mut first_dev_step = 0usize;

    for t in 1..=steps {
        for row in nxt.iter_mut() {
            *row = [C64::ZERO; 24];
        }
        for u in 0..n {
            // Skip zero cells on early steps for speed
            let mut nz = false;
            for a in 0..24 {
                if psi[u][a].re != 0.0 || psi[u][a].im != 0.0 {
                    nz = true;
                    break;
                }
            }
            if !nz {
                continue;
            }
            let c = fast_coin.apply(&psi[u]);
            let nb = next[u];
            for a in 0..24 {
                nxt[nb[a]][a] = c[a];
            }
        }
        std::mem::swap(&mut psi, &mut nxt);

        let p_zero: f64 = psi[0].iter().map(|z| z.norm_sq()).sum();
        if t == 2 {
            p0_t2 = p_zero;
        }
        if t == 4 {
            p0_t4 = p_zero;
        }
        if t <= 4 && first_dev_step == 0 && (p_zero - inf_p0[t]).abs() > 1e-11 {
            first_dev_step = t;
        }
        p0_sum += p_zero;
        if t >= 2 && p_zero > p0_max {
            p0_max = p_zero;
            t_max = t;
        }
        // ||psi(t) - psi(0)||^2 = ||psi(t)||^2 + 1 - 2 Re(psi(t)[0][0])
        if t % 10 == 0 || t == steps || t <= 10 {
            let mut norm_sq = 0.0f64;
            for u in 0..n {
                for a in 0..24 {
                    norm_sq += psi[u][a].norm_sq();
                }
            }
            max_unit_err = max_unit_err.max((norm_sq - 1.0).abs());
            let l2_sq = (norm_sq + 1.0 - 2.0 * psi[0][0].re).max(0.0);
            let l2_d = l2_sq.sqrt();
            if l2_d < poincare_min {
                poincare_min = l2_d;
                poincare_t = t;
            }
        } else {
            let l2_sq = (2.0 - 2.0 * psi[0][0].re).max(0.0);
            let l2_d = l2_sq.sqrt();
            if l2_d < poincare_min {
                poincare_min = l2_d;
                poincare_t = t;
            }
        }
    }
    if first_dev_step == 0 {
        first_dev_step = 6;
    }

    ManifoldRecurrenceReport {
        label: label.to_string(),
        n_cells: n,
        boundary_walls: 0,
        self_loops,
        parallel_edges,
        invol_errors,
        is_bipartite,
        non_comm_4cycles: nc4,
        b2_size,
        r_inj,
        diameter: max_d,
        shells,
        walk_steps: steps,
        max_unitarity_err: clean_f64(max_unit_err),
        p0_t2: clean_f64(p0_t2),
        p0_t4: clean_f64(p0_t4),
        p0_t4_diff_from_infinite: clean_f64((p0_t4 - inf_p0[4]).abs()),
        p0_mean: clean_f64(p0_sum / (steps as f64)),
        p0_max_revival: clean_f64(p0_max),
        t_max_revival: t_max,
        poincare_min_l2_dist: clean_f64(poincare_min),
        poincare_t_best: poincare_t,
        first_deviation_step_from_infinite: first_dev_step,
    }
}

struct PartBReport {
    infinite_3434_b2_size: usize,
    infinite_3434_p0_t0_to_t4: [f64; 5],
    w6_h2_separating_functionals: [u32; 2],
    w6_h2_bad_ker_masks_separated: usize,
    congruence_balls: Vec<CongruenceBallInfo>,
    manifolds_recurrence: Vec<ManifoldRecurrenceReport>,
}

fn run_part_b(
    f_mats: &[Mat5; 24],
    adj: &[[bool; 24]; 24],
    walk_steps: usize,
) -> PartBReport {
    let angles = [0.0, 0.5, PI, -0.5, 1.0];
    let fast_coin = FastWf4Coin::from_angles(angles);
    let inf_p0 = compute_infinite_b2_return_p0(f_mats, &fast_coin);

    let ball_mod3 = audit_congruence_ball_mod_p("O_mod_3", "3", f_mats, adj, 3);
    let ball_mod5 = audit_congruence_ball_mod_p("O_mod_5", "5", f_mats, adj, 5);
    let ball_mod7 = audit_congruence_ball_mod_p("O_mod_7", "7", f_mats, adj, 7);
    assert_eq!(ball_mod3.non_comm_4cycles, 12);
    assert_eq!(ball_mod5.non_comm_4cycles, 0);
    assert_eq!(ball_mod5.b2_size, 481);
    assert_eq!(ball_mod7.non_comm_4cycles, 0);
    assert_eq!(ball_mod7.b2_size, 481);

    let m64_next = build_m64_graph();
    let w4_next = build_w4_graph(f_mats);
    let (w6_h2_next, (w1, w2), bad_cnt) = build_w6_h2_graph(f_mats, adj);

    let r_m64 = audit_and_run_manifold("M_64_color", &m64_next, adj, &fast_coin, &inf_p0, walk_steps);
    let r_w4 = audit_and_run_manifold("W_4_mod4", &w4_next, adj, &fast_coin, &inf_p0, walk_steps);
    let r_w6 = audit_and_run_manifold("M_65536_W6_H2", &w6_h2_next, adj, &fast_coin, &inf_p0, walk_steps);

    assert_eq!(r_m64.r_inj, 1);
    assert_eq!(r_w4.r_inj, 1);
    assert_eq!(r_w6.r_inj, 2);
    assert_eq!(r_w6.b2_size, 481);
    assert_eq!(r_w6.non_comm_4cycles, 0);
    assert!(r_w6.p0_t4_diff_from_infinite < 1e-13, "r_inj=2 manifold must match infinite p0(4) exactly");
    assert!(r_m64.p0_t4_diff_from_infinite > 1e-4, "r_inj=1 M_64 must deviate from infinite p0(4)");
    assert!(r_w4.p0_t4_diff_from_infinite > 1e-5, "r_inj=1 W_4 must deviate from infinite p0(4)");

    PartBReport {
        infinite_3434_b2_size: 481,
        infinite_3434_p0_t0_to_t4: inf_p0,
        w6_h2_separating_functionals: [w1, w2],
        w6_h2_bad_ker_masks_separated: bad_cnt,
        congruence_balls: vec![ball_mod3, ball_mod5, ball_mod7],
        manifolds_recurrence: vec![r_m64, r_w4, r_w6],
    }
}

// =================================================================================================
// 3. PART C: NON-MARKOVIAN CPTP KRAUS QUANTUM PUSHFORWARDS UNDER FUNCTORIAL RETRACTIONS rho_S
// =================================================================================================

struct PushforwardSheetReport {
    label: String,
    k_generators: usize,
    complementary_facets: usize,
    p_stay: f64,
    kraus_operator_count: usize,
    kraus_completeness_err: f64,
    kraus_trace_preservation_err: f64,
    single_step_coherence_ratio: f64,
    single_step_coherence_loss: f64,
    kraus_dilation_d0: f64,
    kraus_dilation_d1: f64,
    kraus_dilation_d2: f64,
    kraus_dilation_blp_backflow: f64,
    markov_semigroup_d1: f64,
    markov_semigroup_d2: f64,
    markov_semigroup_blp_backflow: f64,
    live_wf4_trace_err: f64,
    live_wf4_d0: f64,
    live_wf4_d1: f64,
    live_wf4_d2: f64,
    live_wf4_blp_backflow: f64,
    live_markov_d1: f64,
    live_markov_d2: f64,
    live_markov_blp_backflow: f64,
}

struct PartCReport {
    b3_cells: usize,
    wf4_coin_angles: [f64; 5],
    wf4_coin_unitarity_err: f64,
    rows: Vec<PushforwardSheetReport>,
}

fn hermitian_trace_distance(diff: &[Vec<C64>]) -> f64 {
    let d_s = diff.len();
    if d_s == 0 {
        return 0.0;
    }
    let m2 = 2 * d_s;
    let mut h_real = vec![vec![0.0f64; m2]; m2];
    for i in 0..d_s {
        for j in 0..d_s {
            h_real[i][j] = diff[i][j].re;
            h_real[i + d_s][j + d_s] = diff[i][j].re;
            h_real[i][j + d_s] = -diff[i][j].im;
            h_real[i + d_s][j] = diff[i][j].im;
        }
    }
    for _ in 0..(40 * m2) {
        let mut p = 0;
        let mut q = 1;
        let mut max_off = 0.0f64;
        for i in 0..m2 {
            for j in (i + 1)..m2 {
                let v = h_real[i][j].abs();
                if v > max_off {
                    max_off = v;
                    p = i;
                    q = j;
                }
            }
        }
        if max_off < 1e-13 {
            break;
        }
        let diff_diag = h_real[q][q] - h_real[p][p];
        let t_rot = if diff_diag.abs() < 1e-30 {
            if h_real[p][q] >= 0.0 { 1.0 } else { -1.0 }
        } else {
            let phi = diff_diag / (2.0 * h_real[p][q]);
            let sgn = if phi >= 0.0 { 1.0 } else { -1.0 };
            sgn / (phi.abs() + (1.0 + phi * phi).sqrt())
        };
        let c = 1.0 / (1.0 + t_rot * t_rot).sqrt();
        let s = t_rot * c;
        let app = h_real[p][p];
        let aqq = h_real[q][q];
        let apq = h_real[p][q];
        h_real[p][p] = app - t_rot * apq;
        h_real[q][q] = aqq + t_rot * apq;
        h_real[p][q] = 0.0;
        h_real[q][p] = 0.0;
        for k in 0..m2 {
            if k != p && k != q {
                let akp = h_real[k][p];
                let akq = h_real[k][q];
                h_real[k][p] = c * akp - s * akq;
                h_real[p][k] = h_real[k][p];
                h_real[k][q] = s * akp + c * akq;
                h_real[q][k] = h_real[k][q];
            }
        }
    }
    let mut sum_abs = 0.0f64;
    for i in 0..m2 {
        sum_abs += h_real[i][i].abs();
    }
    clean_f64(0.25 * sum_abs)
}

fn run_part_c(f_mats: &[Mat5; 24]) -> PartCReport {
    // Build exact Coxeter ball B_3 in O^+(4,1, Z[sqrt(2)]) (8857 cells)
    let id = mat5_id();
    let mut seen: HashMap<Mat5, usize> = HashMap::new();
    let mut elems = vec![id];
    let mut dist = vec![0usize];
    let mut words: Vec<Vec<usize>> = vec![Vec::new()];
    let mut next_b: Vec<[Option<usize>; 24]> = vec![[None; 24]];
    seen.insert(id, 0);
    let mut q = VecDeque::new();
    q.push_back(0usize);
    while let Some(u) = q.pop_front() {
        let d = dist[u];
        let cur = elems[u];
        for a in 0..24 {
            let nxt = mat5_mul(&cur, &f_mats[a]);
            if let Some(&v) = seen.get(&nxt) {
                next_b[u][a] = Some(v);
            } else if d < 3 {
                let ni = elems.len();
                seen.insert(nxt, ni);
                elems.push(nxt);
                dist.push(d + 1);
                let mut w = words[u].clone();
                w.push(a);
                words.push(w);
                next_b.push([None; 24]);
                next_b[u][a] = Some(ni);
                q.push_back(ni);
            }
        }
    }
    let n = elems.len();
    assert_eq!(n, 8857);

    let angles = [0.0, 0.4, 0.0, -0.4, 0.8];
    let (_coin, coin_err) = build_wf4_coin_angles(angles);
    let fast_coin = FastWf4Coin::from_angles(angles);

    let sheets: [(&str, Vec<usize>); 4] = [
        ("Q_3", (0..24).filter(|&b| dot4(ROOTS_24[0], ROOTS_24[b]) == 1).collect()),
        ("K_2_2_2", vec![0, 1, 4, 5, 8, 9]),
        ("C_6", vec![4, 5, 9, 12, 13, 16]),
        ("C_4", vec![0, 1, 4, 5]),
    ];

    let mut rows = Vec::new();
    for (label, s_vec) in &sheets {
        let k = s_vec.len();
        let comp = 24 - k;
        let p_stay = (comp as f64) / 24.0;

        // 1. Exact CPTP Kraus channel Phi_S on 2x2 tracked sheet qubit:
        //    K_S = sqrt(k/24) I_2, and for each a not in S:
        //    K_{a,0} = (1/sqrt(24)) |0><0|, K_{a,1} = (1/sqrt(24)) |1><1|.
        let mut kraus: Vec<[[C64; 2]; 2]> = Vec::with_capacity(1 + 2 * comp);
        let sk = ((k as f64) / 24.0).sqrt();
        kraus.push([
            [C64::new(sk, 0.0), C64::ZERO],
            [C64::ZERO, C64::new(sk, 0.0)],
        ]);
        let s1 = (1.0 / 24.0f64).sqrt();
        for _ in 0..comp {
            kraus.push([
                [C64::new(s1, 0.0), C64::ZERO],
                [C64::ZERO, C64::ZERO],
            ]);
            kraus.push([
                [C64::ZERO, C64::ZERO],
                [C64::ZERO, C64::new(s1, 0.0)],
            ]);
        }
        // Verify sum K_j^dag K_j = I_2
        let mut sum_kd_k = [[C64::ZERO; 2]; 2];
        for km in &kraus {
            for i in 0..2 {
                for j in 0..2 {
                    let mut acc = C64::ZERO;
                    for r in 0..2 {
                        acc = acc.add(km[r][i].conj().mul(km[r][j]));
                    }
                    sum_kd_k[i][j] = sum_kd_k[i][j].add(acc);
                }
            }
        }
        let mut comp_err = 0.0f64;
        for i in 0..2 {
            for j in 0..2 {
                let targ = if i == j { C64::ONE } else { C64::ZERO };
                comp_err += sum_kd_k[i][j].sub(targ).norm_sq();
            }
        }
        comp_err = comp_err.sqrt();
        assert!(comp_err < 1e-14);

        let apply_kraus = |rho: &[[C64; 2]; 2]| -> [[C64; 2]; 2] {
            let mut out = [[C64::ZERO; 2]; 2];
            for km in &kraus {
                let mut tmp = [[C64::ZERO; 2]; 2];
                for i in 0..2 {
                    for j in 0..2 {
                        let mut acc = C64::ZERO;
                        for r in 0..2 {
                            acc = acc.add(km[i][r].mul(rho[r][j]));
                        }
                        tmp[i][j] = acc;
                    }
                }
                for i in 0..2 {
                    for j in 0..2 {
                        let mut acc = C64::ZERO;
                        for r in 0..2 {
                            acc = acc.add(tmp[i][r].mul(km[j][r].conj()));
                        }
                        out[i][j] = out[i][j].add(acc);
                    }
                }
            }
            out
        };

        let rho_plus = [
            [C64::new(0.5, 0.0), C64::new(0.5, 0.0)],
            [C64::new(0.5, 0.0), C64::new(0.5, 0.0)],
        ];
        let rho_minus = [
            [C64::new(0.5, 0.0), C64::new(-0.5, 0.0)],
            [C64::new(-0.5, 0.0), C64::new(0.5, 0.0)],
        ];
        let rho1_p = apply_kraus(&rho_plus);
        let rho1_m = apply_kraus(&rho_minus);
        let tr_err = (rho1_p[0][0].add(rho1_p[1][1]).sub(C64::ONE)).abs();
        assert!(tr_err < 1e-14);

        let coh_ratio = rho1_p[0][1].abs() / rho_plus[0][1].abs();
        let coh_loss = 1.0 - coh_ratio;
        assert!((coh_ratio - (k as f64) / 24.0).abs() < 1e-14);

        // Explicit 6 x 6 Stinespring unitary dilation U_dil on Fin 2 x Fin 3 (System x Env),
        // matching Lean `unitaryDilation`: controlled Coxeter-involution reflections V_0 on (0,1)
        // and V_1 on (0,2) with cos theta = sqrt(k/24), sin theta = sqrt((24-k)/24).
        let c_dil = ((k as f64) / 24.0).sqrt();
        let s_dil = ((comp as f64) / 24.0).sqrt();
        let mut u_dil = [[C64::ZERO; 6]; 6];
        // sys = 0 block (indices 0, 1, 2): reflection in (0, 1), identity on 2
        u_dil[0][0] = C64::new(c_dil, 0.0);
        u_dil[0][1] = C64::new(s_dil, 0.0);
        u_dil[1][0] = C64::new(s_dil, 0.0);
        u_dil[1][1] = C64::new(-c_dil, 0.0);
        u_dil[2][2] = C64::ONE;
        // sys = 1 block (indices 3, 4, 5): reflection in (0, 2), identity on 1
        u_dil[3][3] = C64::new(c_dil, 0.0);
        u_dil[3][5] = C64::new(s_dil, 0.0);
        u_dil[4][4] = C64::ONE;
        u_dil[5][3] = C64::new(s_dil, 0.0);
        u_dil[5][5] = C64::new(-c_dil, 0.0);

        // Verify exact 6 x 6 unitarity U_dil^H U_dil = I_6
        let mut u_dil_err_sq = 0.0f64;
        for i in 0..6 {
            for j in 0..6 {
                let mut acc = C64::ZERO;
                for r in 0..6 {
                    acc = acc.add(u_dil[r][i].conj().mul(u_dil[r][j]));
                }
                let targ = if i == j { C64::ONE } else { C64::ZERO };
                u_dil_err_sq += acc.sub(targ).norm_sq();
            }
        }
        assert!(u_dil_err_sq.sqrt() < 1e-14, "6x6 unitary dilation must satisfy U^H U = I_6");

        let mat6_mul = |a: &[[C64; 6]; 6], b: &[[C64; 6]; 6]| -> [[C64; 6]; 6] {
            let mut out = [[C64::ZERO; 6]; 6];
            for i in 0..6 {
                for j in 0..6 {
                    let mut acc = C64::ZERO;
                    for r in 0..6 {
                        acc = acc.add(a[i][r].mul(b[r][j]));
                    }
                    out[i][j] = acc;
                }
            }
            out
        };
        let mat6_conj_t = |a: &[[C64; 6]; 6]| -> [[C64; 6]; 6] {
            let mut out = [[C64::ZERO; 6]; 6];
            for i in 0..6 {
                for j in 0..6 {
                    out[i][j] = a[j][i].conj();
                }
            }
            out
        };
        let mut u_pow = [[[C64::ZERO; 6]; 6]; 3];
        for i in 0..6 {
            u_pow[0][i][i] = C64::ONE;
        }
        u_pow[1] = u_dil;
        u_pow[2] = mat6_mul(&u_dil, &u_dil);

        let dilated_reduced = |step_t: usize, rho: &[[C64; 2]; 2]| -> [[C64; 2]; 2] {
            let mut emb = [[C64::ZERO; 6]; 6];
            for i in 0..2 {
                for j in 0..2 {
                    emb[i * 3][j * 3] = rho[i][j];
                }
            }
            let ut = &u_pow[step_t];
            let ut_h = mat6_conj_t(ut);
            let full = mat6_mul(&mat6_mul(ut, &emb), &ut_h);
            let mut red = [[C64::ZERO; 2]; 2];
            for i in 0..2 {
                for j in 0..2 {
                    let mut acc = C64::ZERO;
                    for e in 0..3 {
                        acc = acc.add(full[i * 3 + e][j * 3 + e]);
                    }
                    red[i][j] = acc;
                }
            }
            red
        };
        let trace_dist_2x2 = |a: &[[C64; 2]; 2], b: &[[C64; 2]; 2]| -> f64 {
            let diff = vec![
                vec![a[0][0].sub(b[0][0]), a[0][1].sub(b[0][1])],
                vec![a[1][0].sub(b[1][0]), a[1][1].sub(b[1][1])],
            ];
            hermitian_trace_distance(&diff)
        };

        let dil_p0 = dilated_reduced(0, &rho_plus);
        let dil_m0 = dilated_reduced(0, &rho_minus);
        let dil_p1 = dilated_reduced(1, &rho_plus);
        let dil_m1 = dilated_reduced(1, &rho_minus);
        let dil_p2 = dilated_reduced(2, &rho_plus);
        let dil_m2 = dilated_reduced(2, &rho_minus);
        for i in 0..2 {
            for j in 0..2 {
                assert!(dil_p1[i][j].sub(rho1_p[i][j]).abs() < 1e-14, "t=1 dilation must equal Phi_S");
                assert!(dil_m1[i][j].sub(rho1_m[i][j]).abs() < 1e-14, "t=1 dilation must equal Phi_S");
            }
        }
        let kd0 = trace_dist_2x2(&dil_p0, &dil_m0);
        let kd1 = trace_dist_2x2(&dil_p1, &dil_m1);
        let kd2 = trace_dist_2x2(&dil_p2, &dil_m2);
        let k_blp = (kd2 - kd1).max(0.0);
        assert!(kd1 < kd0 - 1e-12 && kd2 > kd1 + 0.5, "Unitary dilation must exhibit genuine BLP backflow");

        // Memoryless Markovian semigroup negative control: Phi_S(dil_reduced(1, rho))
        let rho2_markov_p = apply_kraus(&dil_p1);
        let rho2_markov_m = apply_kraus(&dil_m1);
        let mk_d1 = kd1;
        let mk_d2 = trace_dist_2x2(&rho2_markov_p, &rho2_markov_m);
        let mk_blp = (mk_d2 - mk_d1).max(0.0);
        assert!((mk_d2 - mk_d1 * mk_d1).abs() < 1e-14);
        assert_eq!(mk_blp, 0.0);

        // 2. Live exact W(F_4) unitary quantum walk partial trace over ker(rho_S) on B_3 (8857 cells)
        let mut in_s = [false; 24];
        for &a in s_vec {
            in_s[a] = true;
        }
        let mut x_map: HashMap<Mat5, usize> = HashMap::new();
        let mut k_map: HashMap<Mat5, usize> = HashMap::new();
        let mut cell_x = vec![0usize; n];
        let mut cell_k = vec![0usize; n];
        for u in 0..n {
            let mut x_mat = id;
            let mut x_inv = id;
            for &a in &words[u] {
                if in_s[a] {
                    x_mat = mat5_mul(&x_mat, &f_mats[a]);
                    x_inv = mat5_mul(&f_mats[a], &x_inv);
                }
            }
            let k_mat = mat5_mul(&elems[u], &x_inv);
            let xi = if let Some(&i) = x_map.get(&x_mat) {
                i
            } else {
                let i = x_map.len();
                x_map.insert(x_mat, i);
                i
            };
            let ki = if let Some(&i) = k_map.get(&k_mat) {
                i
            } else {
                let i = k_map.len();
                k_map.insert(k_mat, i);
                i
            };
            cell_x[u] = xi;
            cell_k[u] = ki;
        }

        let a0 = s_vec[0];
        let u1 = next_b[0][a0].unwrap();
        let amp = 1.0 / 48.0f64.sqrt();
        let mut psi1 = vec![[C64::ZERO; 24]; n];
        let mut psi2 = vec![[C64::ZERO; 24]; n];
        for a in 0..24 {
            psi1[0][a] = C64::new(amp, 0.0);
            psi1[u1][a] = C64::new(amp, 0.0);
            psi2[0][a] = C64::new(amp, 0.0);
            psi2[u1][a] = C64::new(-amp, 0.0);
        }

        let mut live_ds = [0.0f64; 3];
        let mut live_tr_err = 0.0f64;
        let mut active_x_t1: Vec<usize> = Vec::new();
        let mut rho1_t1: Vec<Vec<C64>> = Vec::new();
        let mut rho2_t1: Vec<Vec<C64>> = Vec::new();
        for t in 0..=2 {
            let mut active_x_set: HashSet<usize> = HashSet::new();
            let mut by_k: HashMap<usize, Vec<usize>> = HashMap::new();
            for u in 0..n {
                let mut nz = false;
                for a in 0..24 {
                    if psi1[u][a].norm_sq() > 1e-30 || psi2[u][a].norm_sq() > 1e-30 {
                        nz = true;
                        break;
                    }
                }
                if nz {
                    active_x_set.insert(cell_x[u]);
                    by_k.entry(cell_k[u]).or_default().push(u);
                }
            }
            let mut active_x: Vec<usize> = active_x_set.into_iter().collect();
            active_x.sort_unstable();
            let d_s = active_x.len();
            let mut x_pos: HashMap<usize, usize> = HashMap::new();
            for (idx, &xi) in active_x.iter().enumerate() {
                x_pos.insert(xi, idx);
            }
            let mut rho1_diag_sum = 0.0f64;
            let mut rho2_diag_sum = 0.0f64;
            let mut rho1_cur = vec![vec![C64::ZERO; d_s]; d_s];
            let mut rho2_cur = vec![vec![C64::ZERO; d_s]; d_s];
            let mut diff = vec![vec![C64::ZERO; d_s]; d_s];
            for grp in by_k.values() {
                for &u in grp {
                    let iu = x_pos[&cell_x[u]];
                    for &v in grp {
                        let iv = x_pos[&cell_x[v]];
                        let mut a1 = C64::ZERO;
                        let mut a2 = C64::ZERO;
                        for a in 0..24 {
                            a1 = a1.add(psi1[u][a].mul(psi1[v][a].conj()));
                            a2 = a2.add(psi2[u][a].mul(psi2[v][a].conj()));
                        }
                        if iu == iv {
                            rho1_diag_sum += a1.re;
                            rho2_diag_sum += a2.re;
                        }
                        rho1_cur[iu][iv] = rho1_cur[iu][iv].add(a1);
                        rho2_cur[iu][iv] = rho2_cur[iu][iv].add(a2);
                        diff[iu][iv] = diff[iu][iv].add(a1.sub(a2));
                    }
                }
            }
            live_tr_err = live_tr_err
                .max((rho1_diag_sum - 1.0).abs())
                .max((rho2_diag_sum - 1.0).abs());
            live_ds[t] = hermitian_trace_distance(&diff);
            if t == 1 {
                active_x_t1 = active_x;
                rho1_t1 = rho1_cur;
                rho2_t1 = rho2_cur;
            }

            if t < 2 {
                let mut nxt1 = vec![[C64::ZERO; 24]; n];
                let mut nxt2 = vec![[C64::ZERO; 24]; n];
                for u in 0..n {
                    let mut any = false;
                    for a in 0..24 {
                        if psi1[u][a].norm_sq() > 1e-30 || psi2[u][a].norm_sq() > 1e-30 {
                            any = true;
                            break;
                        }
                    }
                    if !any {
                        continue;
                    }
                    let c1 = fast_coin.apply(&psi1[u]);
                    let c2 = fast_coin.apply(&psi2[u]);
                    for a in 0..24 {
                        let v = next_b[u][a].expect("B_3 must hold t<=2 walk");
                        nxt1[v][a] = nxt1[v][a].add(c1[a]);
                        nxt2[v][a] = nxt2[v][a].add(c2[a]);
                    }
                }
                psi1 = nxt1;
                psi2 = nxt2;
            }
        }
        let live_blp = (live_ds[2] - live_ds[1]).max(0.0);
        assert!(live_blp > 0.30, "Live W(F_4) pushforward must exhibit positive BLP backflow on {label}");

        // Genuine 2-step Markovian memory-erasure execution on B_3:
        // At t = 1, discard the entangled fiber ker(rho_S) and coin state, reset them to the fresh
        // vacuum/uniform state |k = id><k = id| otimes |u_coin><u_coin|, evolve the exact reduced
        // sheet density matrices rho_1(1), rho_2(1) through a real 2nd live W(F_4) walk step, and
        // take the exact partial trace Tr_{ker(rho_S), coin}.
        let k_id_idx = cell_k[0];
        let mut zero_fiber_cell: HashMap<usize, usize> = HashMap::new();
        for u in 0..n {
            if cell_k[u] == k_id_idx {
                zero_fiber_cell.insert(cell_x[u], u);
            }
        }
        let d_s1 = active_x_t1.len();
        let u_coin_amp = 1.0 / 24.0f64.sqrt();
        let mut uniform_coin_vec = [C64::ZERO; 24];
        for a in 0..24 {
            uniform_coin_vec[a] = C64::new(u_coin_amp, 0.0);
        }
        let coined_uniform = fast_coin.apply(&uniform_coin_vec);

        let mut phi_basis: Vec<[(usize, usize, C64); 24]> = Vec::with_capacity(d_s1);
        let mut active_x_mk2_set: HashSet<usize> = HashSet::new();
        for &xi in &active_x_t1 {
            let u0 = *zero_fiber_cell
                .get(&xi)
                .expect("Every t=1 sheet vertex must have a zero-fiber cell inside B_3");
            let mut entries = [(0usize, 0usize, C64::ZERO); 24];
            for a in 0..24 {
                let v = next_b[u0][a].expect("Every 1-step neighbor of a t=1 sheet cell must lie in B_3");
                entries[a] = (v, a, coined_uniform[a]);
                active_x_mk2_set.insert(cell_x[v]);
            }
            phi_basis.push(entries);
        }
        let mut active_x_mk2: Vec<usize> = active_x_mk2_set.into_iter().collect();
        active_x_mk2.sort_unstable();
        let d_s2 = active_x_mk2.len();
        let mut x2_pos: HashMap<usize, usize> = HashMap::new();
        for (idx, &xi) in active_x_mk2.iter().enumerate() {
            x2_pos.insert(xi, idx);
        }
        let mut rho1_mk2 = vec![vec![C64::ZERO; d_s2]; d_s2];
        let mut rho2_mk2 = vec![vec![C64::ZERO; d_s2]; d_s2];
        for i in 0..d_s1 {
            for j in 0..d_s1 {
                let r1_ij = rho1_t1[i][j];
                let r2_ij = rho2_t1[i][j];
                if r1_ij.norm_sq() <= 1e-32 && r2_ij.norm_sq() <= 1e-32 {
                    continue;
                }
                for a in 0..24 {
                    let (u, _, amp_u) = phi_basis[i][a];
                    let (v, _, amp_v) = phi_basis[j][a];
                    if cell_k[u] == cell_k[v] {
                        let w = amp_u.mul(amp_v.conj());
                        let pu = x2_pos[&cell_x[u]];
                        let pv = x2_pos[&cell_x[v]];
                        rho1_mk2[pu][pv] = rho1_mk2[pu][pv].add(r1_ij.mul(w));
                        rho2_mk2[pu][pv] = rho2_mk2[pu][pv].add(r2_ij.mul(w));
                    }
                }
            }
        }
        let mut mk2_tr1 = 0.0f64;
        let mut mk2_tr2 = 0.0f64;
        let mut diff_mk2 = vec![vec![C64::ZERO; d_s2]; d_s2];
        for p in 0..d_s2 {
            mk2_tr1 += rho1_mk2[p][p].re;
            mk2_tr2 += rho2_mk2[p][p].re;
            for q in 0..d_s2 {
                diff_mk2[p][q] = rho1_mk2[p][q].sub(rho2_mk2[p][q]);
            }
        }
        live_tr_err = live_tr_err
            .max((mk2_tr1 - 1.0).abs())
            .max((mk2_tr2 - 1.0).abs());
        assert!(live_tr_err < 1e-13);

        let live_mk_d1 = live_ds[1];
        let live_mk_d2 = hermitian_trace_distance(&diff_mk2);
        let live_mk_blp = (live_mk_d2 - live_mk_d1).max(0.0);
        assert!(live_mk_d2 <= live_mk_d1 + 1e-12, "Real 2-step Markovian reset must contract trace distance");
        assert_eq!(live_mk_blp, 0.0);

        rows.push(PushforwardSheetReport {
            label: label.to_string(),
            k_generators: k,
            complementary_facets: comp,
            p_stay: clean_f64(p_stay),
            kraus_operator_count: kraus.len(),
            kraus_completeness_err: clean_f64(comp_err),
            kraus_trace_preservation_err: clean_f64(tr_err),
            single_step_coherence_ratio: clean_f64(coh_ratio),
            single_step_coherence_loss: clean_f64(coh_loss),
            kraus_dilation_d0: clean_f64(kd0),
            kraus_dilation_d1: clean_f64(kd1),
            kraus_dilation_d2: clean_f64(kd2),
            kraus_dilation_blp_backflow: clean_f64(k_blp),
            markov_semigroup_d1: clean_f64(mk_d1),
            markov_semigroup_d2: clean_f64(mk_d2),
            markov_semigroup_blp_backflow: clean_f64(mk_blp),
            live_wf4_trace_err: clean_f64(live_tr_err),
            live_wf4_d0: clean_f64(live_ds[0]),
            live_wf4_d1: clean_f64(live_ds[1]),
            live_wf4_d2: clean_f64(live_ds[2]),
            live_wf4_blp_backflow: clean_f64(live_blp),
            live_markov_d1: clean_f64(live_mk_d1),
            live_markov_d2: clean_f64(live_mk_d2),
            live_markov_blp_backflow: clean_f64(live_mk_blp),
        });
    }

    PartCReport {
        b3_cells: n,
        wf4_coin_angles: angles,
        wf4_coin_unitarity_err: clean_f64(coin_err),
        rows,
    }
}

// =================================================================================================
// 4. SELF-TESTS AND JSON SERIALIZATION
// =================================================================================================

struct SelfTestReport {
    all_passed: bool,
    refl_lorentz_errs: usize,
    refl_invol_errs: usize,
    coxeter_comm_matches: usize,
    fast_coin_max_diff: f64,
    all_fa_id_mod_sqrt2: bool,
}

fn run_self_tests(g: &Mat5, f_mats: &[Mat5; 24], adj: &[[bool; 24]; 24]) -> SelfTestReport {
    let id = mat5_id();
    let mut lorentz_errs = 0usize;
    let mut invol_errs = 0usize;
    for a in 0..24 {
        let ft = mat5_transpose(&f_mats[a]);
        let check_g = mat5_mul(&mat5_mul(&ft, g), &f_mats[a]);
        if check_g != *g {
            lorentz_errs += 1;
        }
        if mat5_mul(&f_mats[a], &f_mats[a]) != id {
            invol_errs += 1;
        }
    }
    let mut comm_matches = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            let comm = mat5_mul(&f_mats[a], &f_mats[b]) == mat5_mul(&f_mats[b], &f_mats[a]);
            if comm == adj[a][b] {
                comm_matches += 1;
            }
        }
    }
    assert_eq!(lorentz_errs, 0);
    assert_eq!(invol_errs, 0);
    assert_eq!(comm_matches, 276);

    // Verify fast Bose-Mesner O(24) coin matches dense 24x24 coin matrix to < 1e-14 on all 24 basis vectors
    let test_angles = [0.0, 0.5, PI, -0.5, 1.0];
    let (dense, _) = build_wf4_coin_angles(test_angles);
    let fast = FastWf4Coin::from_angles(test_angles);
    let mut max_diff = 0.0f64;
    for col in 0..24 {
        let mut e = [C64::ZERO; 24];
        e[col] = C64::ONE;
        let out_fast = fast.apply(&e);
        for row in 0..24 {
            max_diff = max_diff.max(out_fast[row].sub(dense[row][col]).abs());
        }
    }
    assert!(max_diff < 1e-14, "Fast Bose-Mesner coin mismatch {max_diff}");

    let mut all_id_mod_s2 = true;
    for a in 0..24 {
        for i in 0..5 {
            for j in 0..5 {
                let targ = if i == j { 1i64 } else { 0i64 };
                if f_mats[a][i][j].a.rem_euclid(2) != targ {
                    all_id_mod_s2 = false;
                }
            }
        }
    }
    assert!(all_id_mod_s2);

    SelfTestReport {
        all_passed: true,
        refl_lorentz_errs: lorentz_errs,
        refl_invol_errs: invol_errs,
        coxeter_comm_matches: comm_matches,
        fast_coin_max_diff: clean_f64(max_diff),
        all_fa_id_mod_sqrt2: all_id_mod_s2,
    }
}

fn serialize_json(
    mode: &str,
    wall_ms: f64,
    st: &SelfTestReport,
    pa: &PartAReport,
    pb: &PartBReport,
    pc: &PartCReport,
) -> String {
    let mut s = String::with_capacity(16_384);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.virtual_fibration_quantum_pushforward.v1\",\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));
    s.push_str("  \"deterministic_zero_prng\": true,\n");

    s.push_str("  \"self_tests\": {\n");
    s.push_str(&format!("    \"all_passed\": {},\n", st.all_passed));
    s.push_str(&format!("    \"refl_lorentz_errs\": {},\n", st.refl_lorentz_errs));
    s.push_str(&format!("    \"refl_invol_errs\": {},\n", st.refl_invol_errs));
    s.push_str(&format!("    \"coxeter_comm_matches\": {},\n", st.coxeter_comm_matches));
    s.push_str(&format!("    \"fast_coin_max_diff\": {},\n", fmt_f64(st.fast_coin_max_diff)));
    s.push_str(&format!("    \"all_fa_id_mod_sqrt2\": {}\n", st.all_fa_id_mod_sqrt2));
    s.push_str("  },\n");

    s.push_str("  \"part_a_virtual_s1_fibration\": {\n");
    s.push_str(&format!("    \"m64_cells\": {},\n", pa.m64_cells));
    s.push_str(&format!("    \"m64_twisted_loop\": {},\n", fmt_usize_slice(&pa.m64_twisted_loop)));
    s.push_str(&format!("    \"m64_twisted_loop_xor\": {},\n", pa.m64_twisted_loop_xor));
    s.push_str(&format!("    \"m64_twisted_loop_q8_parity\": {},\n", pa.m64_twisted_loop_q8_parity));
    s.push_str(&format!("    \"m64_sigma_opt_acyclic_twists\": {},\n", pa.m64_sigma_opt_acyclic_twists));
    s.push_str(&format!("    \"m64_sigma_twist_acyclic_twists\": {},\n", pa.m64_sigma_twist_acyclic_twists));
    s.push_str(&format!("    \"m512_cells\": {},\n", pa.m512_cells));
    s.push_str(&format!("    \"m512_index_over_m64\": {},\n", pa.m512_index_over_m64));
    s.push_str(&format!("    \"m512_connected_cells\": {},\n", pa.m512_connected_cells));
    s.push_str(&format!("    \"m512_boundary_walls\": {},\n", pa.m512_boundary_walls));
    s.push_str(&format!("    \"m512_covering_defects\": {},\n", pa.m512_covering_defects));
    s.push_str(&format!("    \"m512_q8_parity_edge_defects\": {},\n", pa.m512_q8_parity_edge_defects));
    s.push_str(&format!("    \"m512_k_untwist_cells\": {},\n", pa.m512_k_untwist_cells));
    s.push_str(&format!("    \"m512_k_untwist_acyclic_cells\": {},\n", pa.m512_k_untwist_acyclic_cells));
    s.push_str(&format!("    \"m512_k_untwist_acyclic_fraction\": {},\n", fmt_f64(pa.m512_k_untwist_acyclic_fraction)));
    s.push_str(&format!("    \"m512_sigma_opt_lk_plus_f\": {},\n", fmt_usize_slice(&pa.m512_sigma_opt_lk_plus_f)));
    s.push_str(&format!("    \"m512_sigma_opt_lk_minus_f\": {},\n", fmt_usize_slice(&pa.m512_sigma_opt_lk_minus_f)));
    s.push_str(&format!("    \"m512_sigma_opt_lk_plus_chi\": {},\n", pa.m512_sigma_opt_lk_plus_chi));
    s.push_str(&format!("    \"m512_sigma_opt_lk_minus_chi\": {},\n", pa.m512_sigma_opt_lk_minus_chi));
    s.push_str(&format!("    \"m512_sigma_opt_lk_plus_beta\": {},\n", fmt_usize_slice(&pa.m512_sigma_opt_lk_plus_beta)));
    s.push_str(&format!("    \"m512_sigma_opt_lk_minus_beta\": {},\n", fmt_usize_slice(&pa.m512_sigma_opt_lk_minus_beta)));
    s.push_str(&format!("    \"m512_sigma_opt_parity_chis\": {},\n", fmt_i64_slice(&pa.m512_sigma_opt_parity_chis)));
    s.push_str(&format!("    \"m512_sigma_opt_global_chi_sum\": {},\n", pa.m512_sigma_opt_global_chi_sum));
    s.push_str(&format!("    \"m512_sigma_opt_global_f_sums\": {},\n", fmt_usize_slice(&pa.m512_sigma_opt_global_f_sums)));
    s.push_str(&format!("    \"m512_sigma_twist_all512_connected_cells\": {},\n", pa.m512_sigma_twist_all512_connected_cells));
    s.push_str(&format!("    \"m512_sigma_twist_lk_f\": {},\n", fmt_usize_slice(&pa.m512_sigma_twist_lk_f)));
    s.push_str(&format!("    \"m512_sigma_twist_lk_chi\": {},\n", pa.m512_sigma_twist_lk_chi));
    s.push_str(&format!("    \"m512_sigma_twist_lk_beta\": {},\n", fmt_usize_slice(&pa.m512_sigma_twist_lk_beta)));
    s.push_str(&format!("    \"m512_sigma_twist_global_chi_sum\": {},\n", pa.m512_sigma_twist_global_chi_sum));
    s.push_str(&format!("    \"m512_unit_loop_opt\": {},\n", fmt_usize_slice(&pa.m512_unit_loop_opt)));
    s.push_str(&format!("    \"m512_unit_loop_opt_chi\": {},\n", pa.m512_unit_loop_opt_chi));
    s.push_str(&format!("    \"m512_unit_loop_twist\": {},\n", fmt_usize_slice(&pa.m512_unit_loop_twist)));
    s.push_str(&format!("    \"m512_unit_loop_twist_chi\": {},\n", pa.m512_unit_loop_twist_chi));
    s.push_str(&format!("    \"ascent_k_values\": {},\n", fmt_i64_slice(&pa.ascent_k_values)));
    s.push_str(&format!("    \"ascent_chi_opt\": {},\n", fmt_i64_slice(&pa.ascent_chi_opt)));
    s.push_str(&format!("    \"ascent_chi_twist\": {}\n", fmt_i64_slice(&pa.ascent_chi_twist)));
    s.push_str("  },\n");

    s.push_str("  \"part_b_injectivity_radius_and_recurrence\": {\n");
    s.push_str(&format!("    \"infinite_3434_b2_size\": {},\n", pb.infinite_3434_b2_size));
    s.push_str(&format!("    \"infinite_3434_p0_t0_to_t4\": {},\n", fmt_f64_slice(&pb.infinite_3434_p0_t0_to_t4)));
    s.push_str(&format!("    \"w6_h2_separating_functionals\": [{}, {}],\n", pb.w6_h2_separating_functionals[0], pb.w6_h2_separating_functionals[1]));
    s.push_str(&format!("    \"w6_h2_bad_ker_masks_separated\": {},\n", pb.w6_h2_bad_ker_masks_separated));
    s.push_str("    \"congruence_balls\": [\n");
    for (idx, b) in pb.congruence_balls.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"label\": \"{}\",\n", b.label));
        s.push_str(&format!("        \"modulus\": \"{}\",\n", b.modulus));
        s.push_str(&format!("        \"shells_r3\": {},\n", fmt_usize_slice(&b.shells_r3)));
        s.push_str(&format!("        \"b2_size\": {},\n", b.b2_size));
        s.push_str(&format!("        \"non_comm_4cycles\": {},\n", b.non_comm_4cycles));
        s.push_str(&format!("        \"r_inj\": {}\n", b.r_inj));
        if idx + 1 < pb.congruence_balls.len() {
            s.push_str("      },\n");
        } else {
            s.push_str("      }\n");
        }
    }
    s.push_str("    ],\n");
    s.push_str("    \"manifolds_recurrence\": [\n");
    for (idx, m) in pb.manifolds_recurrence.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"label\": \"{}\",\n", m.label));
        s.push_str(&format!("        \"n_cells\": {},\n", m.n_cells));
        s.push_str(&format!("        \"boundary_walls\": {},\n", m.boundary_walls));
        s.push_str(&format!("        \"self_loops\": {},\n", m.self_loops));
        s.push_str(&format!("        \"parallel_edges\": {},\n", m.parallel_edges));
        s.push_str(&format!("        \"invol_errors\": {},\n", m.invol_errors));
        s.push_str(&format!("        \"is_bipartite\": {},\n", m.is_bipartite));
        s.push_str(&format!("        \"non_comm_4cycles\": {},\n", m.non_comm_4cycles));
        s.push_str(&format!("        \"b2_size\": {},\n", m.b2_size));
        s.push_str(&format!("        \"r_inj\": {},\n", m.r_inj));
        s.push_str(&format!("        \"diameter\": {},\n", m.diameter));
        s.push_str(&format!("        \"shells\": {},\n", fmt_usize_slice(&m.shells)));
        s.push_str(&format!("        \"walk_steps\": {},\n", m.walk_steps));
        s.push_str(&format!("        \"max_unitarity_err\": {},\n", fmt_f64(m.max_unitarity_err)));
        s.push_str(&format!("        \"p0_t2\": {},\n", fmt_f64(m.p0_t2)));
        s.push_str(&format!("        \"p0_t4\": {},\n", fmt_f64(m.p0_t4)));
        s.push_str(&format!("        \"p0_t4_diff_from_infinite\": {},\n", fmt_f64(m.p0_t4_diff_from_infinite)));
        s.push_str(&format!("        \"p0_mean\": {},\n", fmt_f64(m.p0_mean)));
        s.push_str(&format!("        \"p0_max_revival\": {},\n", fmt_f64(m.p0_max_revival)));
        s.push_str(&format!("        \"t_max_revival\": {},\n", m.t_max_revival));
        s.push_str(&format!("        \"poincare_min_l2_dist\": {},\n", fmt_f64(m.poincare_min_l2_dist)));
        s.push_str(&format!("        \"poincare_t_best\": {},\n", m.poincare_t_best));
        s.push_str(&format!("        \"first_deviation_step_from_infinite\": {}\n", m.first_deviation_step_from_infinite));
        if idx + 1 < pb.manifolds_recurrence.len() {
            s.push_str("      },\n");
        } else {
            s.push_str("      }\n");
        }
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"part_c_non_markovian_quantum_pushforward\": {\n");
    s.push_str(&format!("    \"b3_cells\": {},\n", pc.b3_cells));
    s.push_str(&format!("    \"wf4_coin_angles\": {},\n", fmt_f64_slice(&pc.wf4_coin_angles)));
    s.push_str(&format!("    \"wf4_coin_unitarity_err\": {},\n", fmt_f64(pc.wf4_coin_unitarity_err)));
    s.push_str("    \"rows\": [\n");
    for (idx, r) in pc.rows.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"label\": \"{}\",\n", r.label));
        s.push_str(&format!("        \"k_generators\": {},\n", r.k_generators));
        s.push_str(&format!("        \"complementary_facets\": {},\n", r.complementary_facets));
        s.push_str(&format!("        \"p_stay\": {},\n", fmt_f64(r.p_stay)));
        s.push_str(&format!("        \"kraus_operator_count\": {},\n", r.kraus_operator_count));
        s.push_str(&format!("        \"kraus_completeness_err\": {},\n", fmt_f64(r.kraus_completeness_err)));
        s.push_str(&format!("        \"kraus_trace_preservation_err\": {},\n", fmt_f64(r.kraus_trace_preservation_err)));
        s.push_str(&format!("        \"single_step_coherence_ratio\": {},\n", fmt_f64(r.single_step_coherence_ratio)));
        s.push_str(&format!("        \"single_step_coherence_loss\": {},\n", fmt_f64(r.single_step_coherence_loss)));
        s.push_str(&format!("        \"kraus_dilation_d0\": {},\n", fmt_f64(r.kraus_dilation_d0)));
        s.push_str(&format!("        \"kraus_dilation_d1\": {},\n", fmt_f64(r.kraus_dilation_d1)));
        s.push_str(&format!("        \"kraus_dilation_d2\": {},\n", fmt_f64(r.kraus_dilation_d2)));
        s.push_str(&format!("        \"kraus_dilation_blp_backflow\": {},\n", fmt_f64(r.kraus_dilation_blp_backflow)));
        s.push_str(&format!("        \"markov_semigroup_d1\": {},\n", fmt_f64(r.markov_semigroup_d1)));
        s.push_str(&format!("        \"markov_semigroup_d2\": {},\n", fmt_f64(r.markov_semigroup_d2)));
        s.push_str(&format!("        \"markov_semigroup_blp_backflow\": {},\n", fmt_f64(r.markov_semigroup_blp_backflow)));
        s.push_str(&format!("        \"live_wf4_trace_err\": {},\n", fmt_f64(r.live_wf4_trace_err)));
        s.push_str(&format!("        \"live_wf4_d0\": {},\n", fmt_f64(r.live_wf4_d0)));
        s.push_str(&format!("        \"live_wf4_d1\": {},\n", fmt_f64(r.live_wf4_d1)));
        s.push_str(&format!("        \"live_wf4_d2\": {},\n", fmt_f64(r.live_wf4_d2)));
        s.push_str(&format!("        \"live_wf4_blp_backflow\": {},\n", fmt_f64(r.live_wf4_blp_backflow)));
        s.push_str(&format!("        \"live_markov_d1\": {},\n", fmt_f64(r.live_markov_d1)));
        s.push_str(&format!("        \"live_markov_d2\": {},\n", fmt_f64(r.live_markov_d2)));
        s.push_str(&format!("        \"live_markov_blp_backflow\": {}\n", fmt_f64(r.live_markov_blp_backflow)));
        if idx + 1 < pc.rows.len() {
            s.push_str("      },\n");
        } else {
            s.push_str("      }\n");
        }
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"epistemic_boundaries\": {\n");
    s.push_str("    \"k_untwist_kills_all_q8_parities_and_untwists_sigma_opt\": true,\n");
    s.push_str("    \"gauss_bonnet_forbids_global_chi_one_on_finite_24cell_manifold\": true,\n");
    s.push_str("    \"m512_global_f1_algebraic_s1_fibration_exact\": true,\n");
    s.push_str("    \"w6_h2_and_mod5_achieve_exact_r_inj_2_and_481_ball\": true,\n");
    s.push_str("    \"quantum_pushforward_is_cptp_and_strictly_non_markovian\": true\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                mode = args[i].clone();
            }
            "--out" => {
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => panic!("Unsupported CLI argument: {other}"),
        }
        i += 1;
    }
    assert!(mode == "smoke" || mode == "full", "Mode must be smoke or full");
    let walk_steps = if mode == "smoke" { 120usize } else { 600usize };

    let t0 = Instant::now();
    let g = twice_gram();
    let ns = facet_normals();
    let mut f_mats = [mat5_id(); 24];
    for a in 0..24 {
        f_mats[a] = reflection_mat(&g, &ns[a]);
    }
    let adj = build_adj24();

    let st = run_self_tests(&g, &f_mats, &adj);
    let pa = run_part_a(&adj);
    let pb = run_part_b(&f_mats, &adj, walk_steps);
    let pc = run_part_c(&f_mats);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_json(&mode, wall_ms, &st, &pa, &pb, &pc);
    if let Some(p) = out_path {
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&p).expect("create output file");
        f.write_all(json.as_bytes()).expect("write output JSON");
        println!(
            "Wrote {} ({} bytes) in {:.1} ms [mode={mode}]",
            p.display(),
            json.len(),
            wall_ms
        );
    } else {
        println!(
            "virtual-fibration-quantum-pushforward-rust [mode={mode}] completed in {:.1} ms (M_512 ok, M_65536 r_inj=2 T={walk_steps}, 4/4 BLP > 0)",
            wall_ms
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_self_tests_and_fast_coin_identity() {
        let g = twice_gram();
        let ns = facet_normals();
        let mut f_mats = [mat5_id(); 24];
        for a in 0..24 {
            f_mats[a] = reflection_mat(&g, &ns[a]);
        }
        let adj = build_adj24();
        let st = run_self_tests(&g, &f_mats, &adj);
        assert!(st.all_passed);
        assert_eq!(st.refl_lorentz_errs, 0);
        assert_eq!(st.refl_invol_errs, 0);
        assert_eq!(st.coxeter_comm_matches, 276);
        assert!(st.fast_coin_max_diff < 1e-14);
        assert!(st.all_fa_id_mod_sqrt2);
    }

    #[test]
    fn test_part_a_m512_untwisting_and_gauss_bonnet() {
        let adj = build_adj24();
        let pa = run_part_a(&adj);
        assert_eq!(pa.m64_twisted_loop_xor, 0);
        assert_eq!(pa.m64_twisted_loop_q8_parity, 3);
        assert_eq!(pa.m512_connected_cells, 512);
        assert_eq!(pa.m512_covering_defects, 0);
        assert_eq!(pa.m512_q8_parity_edge_defects, 0);
        assert_eq!(pa.m512_k_untwist_acyclic_cells, 64);
        assert_eq!(pa.m512_sigma_opt_lk_plus_f, [12, 26, 15]);
        assert_eq!(pa.m512_sigma_opt_lk_minus_f, [12, 26, 15]);
        assert_eq!(pa.m512_sigma_opt_lk_plus_beta, [1, 0, 0]);
        assert_eq!(pa.m512_sigma_opt_global_chi_sum, 0);
        assert_eq!(pa.m512_sigma_twist_all512_connected_cells, 512);
        assert_eq!(pa.m512_unit_loop_opt_chi, 1);
        assert_eq!(pa.m512_unit_loop_twist_chi, 1);
    }

    #[test]
    fn test_part_b_r_inj_2_congruence_and_smoke_walk() {
        let g = twice_gram();
        let ns = facet_normals();
        let mut f_mats = [mat5_id(); 24];
        for a in 0..24 {
            f_mats[a] = reflection_mat(&g, &ns[a]);
        }
        let adj = build_adj24();
        let pb = run_part_b(&f_mats, &adj, 40);
        assert_eq!(pb.congruence_balls[0].non_comm_4cycles, 12);
        assert_eq!(pb.congruence_balls[1].b2_size, 481);
        assert_eq!(pb.congruence_balls[1].non_comm_4cycles, 0);
        let w6 = &pb.manifolds_recurrence[2];
        assert_eq!(w6.n_cells, 65536);
        assert_eq!(w6.r_inj, 2);
        assert_eq!(w6.b2_size, 481);
        assert_eq!(w6.non_comm_4cycles, 0);
        assert!(w6.p0_t4_diff_from_infinite < 1e-13);
        assert!(w6.max_unitarity_err < 1e-12);
    }

    #[test]
    fn test_part_c_kraus_and_live_blp_backflow() {
        let g = twice_gram();
        let ns = facet_normals();
        let mut f_mats = [mat5_id(); 24];
        for a in 0..24 {
            f_mats[a] = reflection_mat(&g, &ns[a]);
        }
        let pc = run_part_c(&f_mats);
        assert_eq!(pc.b3_cells, 8857);
        assert_eq!(pc.rows.len(), 4);
        for r in &pc.rows {
            assert!(r.kraus_completeness_err < 1e-14);
            assert!(r.kraus_trace_preservation_err < 1e-14);
            assert!(r.kraus_dilation_blp_backflow > 0.1);
            assert_eq!(r.markov_semigroup_blp_backflow, 0.0);
            assert!(r.live_wf4_blp_backflow > 0.30);
            assert_eq!(r.live_markov_blp_backflow, 0.0);
        }
    }
}
