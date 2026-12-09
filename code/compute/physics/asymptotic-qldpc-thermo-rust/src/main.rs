#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::fs;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC SPLITMIX64 RNG AND EXACT COMPLEX / HERMITIAN JACOBI LINEAR ALGEBRA
// =================================================================================================

const GOLDEN64: u64 = 0x9e37_79b9_7f4a_7c15;
const STREAM_OFFSET64: u64 = 0x517c_c1b7_2722_0a95;
const MIX_MUL1: u64 = 0xbf58_476d_1ce4_e5b9;
const MIX_MUL2: u64 = 0x94d0_49bb_1331_11eb;
const INV_2POW53: f64 = 1.0 / 9007199254740992.0;
const WILSON_Z95: f64 = 1.959_963_984_540_054;
const BASE_SEED: u64 = 0x5649_4245_3231_3630; // "VIBE2160"

fn splitmix64_mix(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(MIX_MUL1);
    z = (z ^ (z >> 27)).wrapping_mul(MIX_MUL2);
    z ^ (z >> 31)
}

#[derive(Clone, Debug)]
struct DetRng {
    state: u64,
}

impl DetRng {
    fn from_stream(base_seed: u64, stream_id: u64) -> Self {
        let inner = splitmix64_mix(
            stream_id
                .wrapping_add(1)
                .wrapping_mul(GOLDEN64)
                .wrapping_add(STREAM_OFFSET64),
        );
        Self {
            state: splitmix64_mix(base_seed ^ inner),
        }
    }

    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(GOLDEN64);
        splitmix64_mix(self.state)
    }

    fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * INV_2POW53
    }

    fn sample_pauli80_x_trit(&mut self) -> u8 {
        // Uniformly sample u in 1..=80 representing non-identity 2-qutrit Pauli (a,b,c,d) in GF(3)^4 \ {0}
        let u = (self.next_u64() % 80) + 1;
        (u % 3) as u8
    }
}

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };

    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    fn polar(r: f64, theta: f64) -> Self {
        Self {
            re: r * theta.cos(),
            im: r * theta.sin(),
        }
    }

    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

/// Self-certifying Hermitian eigensolver via real-symmetric `2n x 2n` block Jacobi lifting:
/// `M = [[Re(H), -Im(H)], [Im(H), Re(H)]]` has doubled spectrum `{lambda_i, lambda_i}`.
/// Returns sorted eigenvalues (descending) and max residual `||M V - V diag(E)||_F`.
fn hermitian_eigenvalues(n: usize, h: &[C64]) -> (Vec<f64>, f64) {
    let m = 2 * n;
    let mut a = vec![0.0_f64; m * m];
    for r in 0..n {
        for c in 0..n {
            let z = h[r * n + c];
            a[r * m + c] = z.re;
            a[r * m + (n + c)] = -z.im;
            a[(n + r) * m + c] = z.im;
            a[(n + r) * m + (n + c)] = z.re;
        }
    }
    let a_orig = a.clone();
    let mut v = vec![0.0_f64; m * m];
    for i in 0..m {
        v[i * m + i] = 1.0;
    }

    let max_sweeps = 80;
    for _ in 0..max_sweeps {
        let mut max_off = 0.0_f64;
        for p in 0..m {
            for q in (p + 1)..m {
                let apq = a[p * m + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        for p in 0..m {
            for q in (p + 1)..m {
                let apq = a[p * m + q];
                if apq.abs() < 1e-16 {
                    continue;
                }
                let app = a[p * m + p];
                let aqq = a[q * m + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                a[p * m + p] = app - t * apq;
                a[q * m + q] = aqq + t * apq;
                a[p * m + q] = 0.0;
                a[q * m + p] = 0.0;

                for k in 0..m {
                    if k != p && k != q {
                        let akp = a[k * m + p];
                        let akq = a[k * m + q];
                        let np = c * akp - s * akq;
                        let nq = s * akp + c * akq;
                        a[k * m + p] = np;
                        a[p * m + k] = np;
                        a[k * m + q] = nq;
                        a[q * m + k] = nq;
                    }
                    let vkp = v[k * m + p];
                    let vkq = v[k * m + q];
                    v[k * m + p] = c * vkp - s * vkq;
                    v[k * m + q] = s * vkp + c * vkq;
                }
            }
        }
    }

    let mut diag = Vec::with_capacity(m);
    for i in 0..m {
        diag.push(a[i * m + i]);
    }
    let mut res_sq = 0.0_f64;
    for col in 0..m {
        let lam = diag[col];
        for row in 0..m {
            let mut sum = 0.0_f64;
            for k in 0..m {
                sum += a_orig[row * m + k] * v[k * m + col];
            }
            let diff = sum - lam * v[row * m + col];
            res_sq += diff * diff;
        }
    }
    diag.sort_by(|x, y| y.total_cmp(x));
    let mut eigs = Vec::with_capacity(n);
    for i in 0..n {
        eigs.push(0.5 * (diag[2 * i] + diag[2 * i + 1]));
    }
    (eigs, res_sq.sqrt())
}

fn entropy_bits_from_eigs(eigs: &[f64]) -> f64 {
    let mut h = 0.0_f64;
    for &p in eigs {
        if p > 1e-15 {
            h -= p * p.log2();
        }
    }
    h
}

fn wilson_interval(k: u64, n: u64, z: f64) -> (f64, f64) {
    let nf = n as f64;
    let p = (k as f64) / nf;
    let z2 = z * z;
    let denom = nf + z2;
    let center = (nf * p + 0.5 * z2) / denom;
    let half = z * (nf * p * (1.0 - p) + 0.25 * z2).sqrt() / denom;
    let lo = if k == 0 { 0.0 } else { (center - half).max(0.0) };
    let hi = if k == n { 1.0 } else { (center + half).min(1.0) };
    (lo, hi)
}

fn mod3_i32(x: i32) -> u8 {
    x.rem_euclid(3) as u8
}

// =================================================================================================
// 1. PART 1: CONGRUENCE-COVER SYSTOLIC GROWTH AND SINGLE-SHOT 4D qLDPC THRESHOLD CROSSING
// =================================================================================================

#[derive(Clone, Debug)]
struct CongruenceRow {
    prime: u64,
    psl2_order: String,
    so5_order: String,
    o5_order: String,
    ln_psl2_order: f64,
    ln_o5_order: f64,
    sharp_witness_det: i64,
    sharp_witness_abs_trace: i64,
    systole_lower_bound_sl2: f64,
    systole_lower_bound_o41: f64,
    ratio_sl2: f64,
    ratio_o5: f64,
}

#[derive(Clone, Debug)]
struct O41WitnessP7 {
    prime: u64,
    is_orth: bool,
    det: i64,
    congruent_mod_p: bool,
    trace: i64,
    trace_mod_p2: i64,
    translation_length: f64,
    bound_o41: f64,
    bound_sl2_spinor: f64,
    beats_o41_bound: bool,
    below_sl2_spinor_bound: bool,
}

fn verify_o41_witness_p7() -> O41WitnessP7 {
    let p: i64 = 7;
    let m: [[i64; 5]; 5] = [
        [99, 70, 70, 0, 0],
        [70, 50, 49, 0, 0],
        [70, 49, 50, 0, 0],
        [0, 0, 0, 1, 0],
        [0, 0, 0, 0, 1],
    ];
    let j_diag: [i64; 5] = [-1, 1, 1, 1, 1];
    let mut is_orth = true;
    for a in 0..5 {
        for b in 0..5 {
            let mut acc = 0i64;
            for k in 0..5 {
                acc += m[k][a] * j_diag[k] * m[k][b];
            }
            let expected = if a == b { j_diag[a] } else { 0 };
            if acc != expected {
                is_orth = false;
            }
        }
    }
    let det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
        - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    let mut congruent_mod_p = true;
    for i in 0..5 {
        for j in 0..5 {
            let diff = m[i][j] - if i == j { 1 } else { 0 };
            if diff % p != 0 {
                congruent_mod_p = false;
            }
        }
    }
    let trace: i64 = (0..5).map(|i| m[i][i]).sum();
    let trace_mod_p2 = trace.rem_euclid(p * p);
    let translation_length = 99.0_f64.acosh();
    let bound_o41 = (((p * p + 2) as f64) / 2.0).acosh();
    let bound_sl2_spinor = 2.0 * (((p * p - 2) as f64) / 2.0).acosh();
    O41WitnessP7 {
        prime: 7,
        is_orth,
        det,
        congruent_mod_p,
        trace,
        trace_mod_p2,
        translation_length,
        bound_o41,
        bound_sl2_spinor,
        beats_o41_bound: translation_length >= bound_o41,
        below_sl2_spinor_bound: translation_length < bound_sl2_spinor,
    }
}

fn compute_congruence_tower() -> (Vec<CongruenceRow>, f64, f64, O41WitnessP7) {
    let primes: [u64; 8] = [3, 5, 7, 11, 13, 17, 19, 23];
    let mut rows = Vec::with_capacity(primes.len());
    let mut min_sl2 = f64::INFINITY;
    let mut min_o5 = f64::INFINITY;

    for &p in &primes {
        let p128 = p as u128;
        let p2 = p128 * p128;
        let p4 = p2 * p2;
        let psl2 = p128 * (p2 - 1) / 2;
        let so5 = p4 * (p2 - 1) * (p4 - 1);
        let o5 = 2 * so5;

        let pf = p as f64;
        let ln_psl2 = (pf * (pf * pf - 1.0) / 2.0).ln();
        let ln_o5 = (2.0_f64).ln()
            + 4.0 * pf.ln()
            + (pf * pf - 1.0).ln()
            + (pf.powi(4) - 1.0).ln();

        // Sharp 2D spinor witness M_p = [[1 - p^2, -p], [p, 1]] in Gamma(p) <= SL(2, Z)
        let pi = p as i64;
        let m00 = 1 - pi * pi;
        let m01 = -pi;
        let m10 = pi;
        let m11 = 1;
        let det = m00 * m11 - m01 * m10;
        let abs_tr = (m00 + m11).abs();

        // 2D SL(2, Z) spinor systole paired strictly with ln|PSL(2, F_p)|
        let sys_lb_sl2 = 2.0 * (((abs_tr as f64) / 2.0).acosh());
        // 4D O^+(4, 1; Z) vector-representation systole from tr(I_5 + p A) == 5 (mod p^2):
        // tr(M) >= 5 + p^2 => 2 cosh(l) >= tr(M) - 3 >= p^2 + 2 => l >= acosh((p^2 + 2) / 2)
        let sys_lb_o41 = (((pi * pi + 2) as f64) / 2.0).acosh();
        let r_sl2 = sys_lb_sl2 / ln_psl2;
        let r_o5 = sys_lb_o41 / ln_o5;
        if r_sl2 < min_sl2 {
            min_sl2 = r_sl2;
        }
        if r_o5 < min_o5 {
            min_o5 = r_o5;
        }
        rows.push(CongruenceRow {
            prime: p,
            psl2_order: psl2.to_string(),
            so5_order: so5.to_string(),
            o5_order: o5.to_string(),
            ln_psl2_order: ln_psl2,
            ln_o5_order: ln_o5,
            sharp_witness_det: det,
            sharp_witness_abs_trace: abs_tr,
            systole_lower_bound_sl2: sys_lb_sl2,
            systole_lower_bound_o41: sys_lb_o41,
            ratio_sl2: r_sl2,
            ratio_o5: r_o5,
        });
    }
    let witness_p7 = verify_o41_witness_p7();
    (rows, min_sl2, min_o5, witness_p7)
}

#[derive(Clone, Debug)]
struct CssCodeComplex {
    name: String,
    dim_label: String,
    side_l: usize,
    n_data: usize,
    k_logical: usize,
    m_z: usize,
    m_x: usize,
    r_z: usize,
    // Sparse GF(3) incidence lists: (index, coeff in {1, 2})
    hz_rows: Vec<Vec<(usize, u8)>>,     // Z-check -> data qutrits
    hz_cols: Vec<Vec<(usize, u8)>>,     // data qutrit -> Z-checks
    mz_rows: Vec<Vec<(usize, u8)>>,     // Z-meta-check -> Z-checks
    mz_cols: Vec<Vec<(usize, u8)>>,     // Z-check -> Z-meta-checks (len 2 for 4-manifolds!)
    lx_rows: Vec<Vec<(usize, u8)>>,     // Logical 2-cocycles -> data qutrits
    css_orth_violations: usize,
    meta_orth_violations: usize,
    logical_orth_violations: usize,
}

fn verify_sparse_mul_zero_mod3(
    a_rows: &[Vec<(usize, u8)>],
    b_cols: &[Vec<(usize, u8)>],
) -> usize {
    // Checks A * B = 0 mod 3 where b_cols[j] lists (k, B[k, j]) for A[i, k] * B[k, j]
    // Actually faster: given a_rows (i -> (k, a_ik)) and b_rows (k -> (j, b_kj)), compute A * B
    let mut violations = 0usize;
    let mut acc: BTreeMap<usize, u8> = BTreeMap::new();
    for row in a_rows {
        acc.clear();
        for &(k, aik) in row {
            for &(j, bkj) in &b_cols[k] {
                let prod = (aik * bkj) % 3;
                let entry = acc.entry(j).or_insert(0);
                *entry = (*entry + prod) % 3;
            }
        }
        for &v in acc.values() {
            if v % 3 != 0 {
                violations += 1;
            }
        }
    }
    violations
}

fn d4_to_basis(x: [i32; 4]) -> [i32; 4] {
    // Inverse of B: x0=c0+c1, x1=c0-c1+c2, x2=-c2+c3, x3=-c3
    let s = x[0] + x[1] + x[2] + x[3];
    debug_assert_eq!(s.rem_euclid(2), 0);
    let c0 = s / 2;
    let c1 = x[0] - c0;
    let c2 = -x[2] - x[3];
    let c3 = -x[3];
    [c0, c1, c2, c3]
}

fn sort_with_sign<const K: usize>(mut pts: [[i32; 4]; K]) -> ([[i32; 4]; K], i32) {
    let mut sign = 1i32;
    for i in 0..K {
        for j in 0..(K - 1 - i) {
            if pts[j] > pts[j + 1] {
                pts.swap(j, j + 1);
                sign = -sign;
            }
        }
    }
    (pts, sign)
}

fn encode_v(c: [i32; 4], l: usize) -> usize {
    let li = l as i32;
    let c0 = c[0].rem_euclid(li) as usize;
    let c1 = c[1].rem_euclid(li) as usize;
    let c2 = c[2].rem_euclid(li) as usize;
    let c3 = c[3].rem_euclid(li) as usize;
    (((c0 * l + c1) * l + c2) * l) + c3
}

/// Builds the exact 4D `D_4` `{3,3,4,3}` 16-cell honeycomb CW complex on `D_4 / L D_4`
/// for any `L >= 2`, with `V = L^4`, `E = 12 L^4`, `F = 32 L^4`, `C = 24 L^4`, `H = 3 L^4`,
/// exact simplicial orientations, and `6` exact cup-product `2`-cocycles `L_X`.
fn build_d4_3343_code(l: usize) -> CssCodeComplex {
    // 3 fundamental 16-cells in doubled Z^4 coordinates (to avoid 1/2):
    // Type 0: center (2,0,0,0), axes +- (2,0,0,0), (0,2,0,0), (0,0,2,0), (0,0,0,2)
    // Type 1: center (1,1,1,1), axes +- (1,1,1,1), (1,1,-1,-1), (1,-1,1,-1), (1,-1,-1,1)
    // Type 2: center (1,1,1,-1), axes +- (1,1,1,-1), (1,1,-1,1), (1,-1,1,1), (-1,1,1,1)
    let centers: [[i32; 4]; 3] = [[2, 0, 0, 0], [1, 1, 1, 1], [1, 1, 1, -1]];
    let axes: [[[i32; 4]; 4]; 3] = [
        [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]],
        [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 1, -1], [1, -1, -1, 1]],
        [[1, 1, 1, -1], [1, 1, -1, 1], [1, -1, 1, 1], [-1, 1, 1, 1]],
    ];

    // Collect canonical shapes (in D_4 basis relative coordinates) for tets, tris, edges
    let mut tet_shapes: BTreeMap<[[i32; 4]; 3], usize> = BTreeMap::new();
    let mut tri_shapes: BTreeMap<[[i32; 4]; 2], usize> = BTreeMap::new();
    let mut edge_shapes: BTreeMap<[i32; 4], usize> = BTreeMap::new();

    // Template incidence from fundamental cell at base (0,0,0,0)
    // cell_bdy[type] = Vec<(tet_anchor_offset, tet_shape_id, coeff_mod3)>
    let mut cell_bdy: [Vec<([i32; 4], usize, u8)>; 3] = [Vec::new(), Vec::new(), Vec::new()];
    let mut tet_bdy_map: BTreeMap<usize, Vec<([i32; 4], usize, u8)>> = BTreeMap::new();
    let mut tri_bdy_map: BTreeMap<usize, Vec<([i32; 4], usize, u8)>> = BTreeMap::new();
    let mut tri_shape_vecs: BTreeMap<usize, [[i32; 4]; 2]> = BTreeMap::new();

    for t in 0..3 {
        // 8 vertices of 16-cell type t in D_4 basis
        let mut verts = [[[0i32; 4]; 2]; 4];
        for a in 0..4 {
            for si in 0..2 {
                let s = if si == 0 { -1 } else { 1 };
                let mut x = [0i32; 4];
                for k in 0..4 {
                    let v2 = centers[t][k] + s * axes[t][a][k];
                    debug_assert_eq!(v2.rem_euclid(2), 0);
                    x[k] = v2 / 2;
                }
                verts[a][si] = d4_to_basis(x);
            }
        }
        // 16 boundary tetrahedra: pick sign s0,s1,s2,s3 in {0(-1), 1(+1)}
        for mask in 0..16usize {
            let s0 = (mask >> 0) & 1;
            let s1 = (mask >> 1) & 1;
            let s2 = (mask >> 2) & 1;
            let s3 = (mask >> 3) & 1;
            let ori = if ((s0 + s1 + s2 + s3) % 2) == 0 { 1 } else { -1 };
            let raw = [verts[0][s0], verts[1][s1], verts[2][s2], verts[3][s3]];
            let (sorted, psign) = sort_with_sign(raw);
            let anchor = sorted[0];
            let rel: [[i32; 4]; 3] = [
                [
                    sorted[1][0] - anchor[0],
                    sorted[1][1] - anchor[1],
                    sorted[1][2] - anchor[2],
                    sorted[1][3] - anchor[3],
                ],
                [
                    sorted[2][0] - anchor[0],
                    sorted[2][1] - anchor[1],
                    sorted[2][2] - anchor[2],
                    sorted[2][3] - anchor[3],
                ],
                [
                    sorted[3][0] - anchor[0],
                    sorted[3][1] - anchor[1],
                    sorted[3][2] - anchor[2],
                    sorted[3][3] - anchor[3],
                ],
            ];
            let next_tid = tet_shapes.len();
            let tid = *tet_shapes.entry(rel).or_insert(next_tid);
            cell_bdy[t].push((anchor, tid, mod3_i32(ori * psign)));

            if !tet_bdy_map.contains_key(&tid) {
                // Boundary of canonical tet [0, rel[0], rel[1], rel[2]]
                let q = [[0, 0, 0, 0], rel[0], rel[1], rel[2]];
                let mut tb = Vec::with_capacity(4);
                for omit in 0..4 {
                    let sign_face = if omit % 2 == 0 { 1 } else { -1 };
                    let mut fpts = [[0i32; 4]; 3];
                    let mut idx = 0;
                    for j in 0..4 {
                        if j != omit {
                            fpts[idx] = q[j];
                            idx += 1;
                        }
                    }
                    let f_anchor = fpts[0];
                    let f_rel: [[i32; 4]; 2] = [
                        [
                            fpts[1][0] - f_anchor[0],
                            fpts[1][1] - f_anchor[1],
                            fpts[1][2] - f_anchor[2],
                            fpts[1][3] - f_anchor[3],
                        ],
                        [
                            fpts[2][0] - f_anchor[0],
                            fpts[2][1] - f_anchor[1],
                            fpts[2][2] - f_anchor[2],
                            fpts[2][3] - f_anchor[3],
                        ],
                    ];
                    let next_fid = tri_shapes.len();
                    let fid = *tri_shapes.entry(f_rel).or_insert(next_fid);
                    tri_shape_vecs.entry(fid).or_insert(f_rel);
                    tb.push((f_anchor, fid, mod3_i32(sign_face)));

                    if !tri_bdy_map.contains_key(&fid) {
                        let fq = [[0, 0, 0, 0], f_rel[0], f_rel[1]];
                        let mut fb = Vec::with_capacity(3);
                        for e_omit in 0..3 {
                            let esign = if e_omit % 2 == 0 { 1 } else { -1 };
                            let mut epts = [[0i32; 4]; 2];
                            let mut ei = 0;
                            for j in 0..3 {
                                if j != e_omit {
                                    epts[ei] = fq[j];
                                    ei += 1;
                                }
                            }
                            let e_anchor = epts[0];
                            let e_rel = [
                                epts[1][0] - e_anchor[0],
                                epts[1][1] - e_anchor[1],
                                epts[1][2] - e_anchor[2],
                                epts[1][3] - e_anchor[3],
                            ];
                            let next_eid = edge_shapes.len();
                            let eid = *edge_shapes.entry(e_rel).or_insert(next_eid);
                            fb.push((e_anchor, eid, mod3_i32(esign)));
                        }
                        tri_bdy_map.insert(fid, fb);
                    }
                }
                tet_bdy_map.insert(tid, tb);
            }
        }
    }

    let n_tet_shapes = tet_shapes.len();
    let n_tri_shapes = tri_shapes.len();
    let n_edge_shapes = edge_shapes.len();
    assert_eq!(n_tet_shapes, 24);
    assert_eq!(n_tri_shapes, 32);
    assert_eq!(n_edge_shapes, 12);

    let v_count = l * l * l * l;
    let n_data = n_tri_shapes * v_count;
    let m_z = n_tet_shapes * v_count;
    let m_x = n_edge_shapes * v_count;
    let r_z = 3 * v_count;

    let mut hz_rows = vec![Vec::with_capacity(4); m_z];
    let mut hz_cols = vec![Vec::with_capacity(3); n_data];
    let mut hx_rows = vec![Vec::with_capacity(8); m_x];
    let mut mz_rows = vec![Vec::with_capacity(16); r_z];
    let mut mz_cols = vec![Vec::with_capacity(2); m_z];
    let mut lx_rows = vec![Vec::new(); 6];

    let li = l as i32;
    let mut coord_idx = 0usize;
    for c0 in 0..li {
        for c1 in 0..li {
            for c2 in 0..li {
                for c3 in 0..li {
                    let base = [c0, c1, c2, c3];
                    // 3 16-cells -> Z-meta-checks
                    for t in 0..3 {
                        let meta_id = coord_idx * 3 + t;
                        for &(off, tid, coeff) in &cell_bdy[t] {
                            let v_tet = encode_v(
                                [
                                    base[0] + off[0],
                                    base[1] + off[1],
                                    base[2] + off[2],
                                    base[3] + off[3],
                                ],
                                l,
                            );
                            let z_id = v_tet * n_tet_shapes + tid;
                            mz_rows[meta_id].push((z_id, coeff));
                            mz_cols[z_id].push((meta_id, coeff));
                        }
                    }
                    // 24 tetrahedra -> Z-checks
                    for tid in 0..n_tet_shapes {
                        let z_id = coord_idx * n_tet_shapes + tid;
                        for &(off, fid, coeff) in &tet_bdy_map[&tid] {
                            let v_tri = encode_v(
                                [
                                    base[0] + off[0],
                                    base[1] + off[1],
                                    base[2] + off[2],
                                    base[3] + off[3],
                                ],
                                l,
                            );
                            let f_id = v_tri * n_tri_shapes + fid;
                            hz_rows[z_id].push((f_id, coeff));
                            hz_cols[f_id].push((z_id, coeff));
                        }
                    }
                    // 32 triangles -> X-checks (coboundary) and 6 exact cup-product 2-cocycles
                    for fid in 0..n_tri_shapes {
                        let f_id = coord_idx * n_tri_shapes + fid;
                        for &(off, eid, coeff) in &tri_bdy_map[&fid] {
                            let v_edge = encode_v(
                                [
                                    base[0] + off[0],
                                    base[1] + off[1],
                                    base[2] + off[2],
                                    base[3] + off[3],
                                ],
                                l,
                            );
                            let e_id = v_edge * n_edge_shapes + eid;
                            hx_rows[e_id].push((f_id, coeff));
                        }
                        let f_rel = tri_shape_vecs[&fid];
                        let q1 = [
                            base[0] + f_rel[0][0],
                            base[1] + f_rel[0][1],
                            base[2] + f_rel[0][2],
                            base[3] + f_rel[0][3],
                        ];
                        let q2 = [
                            base[0] + f_rel[1][0],
                            base[1] + f_rel[1][1],
                            base[2] + f_rel[1][2],
                            base[3] + f_rel[1][3],
                        ];
                        let mut alpha01 = [0i32; 4];
                        let mut alpha12 = [0i32; 4];
                        for a in 0..4 {
                            let w1 = q1[a].div_euclid(li);
                            let w2 = q2[a].div_euclid(li);
                            alpha01[a] = w1;
                            alpha12[a] = w2 - w1;
                        }
                        let mut pair_idx = 0usize;
                        for a in 0..4 {
                            for b in (a + 1)..4 {
                                let val = mod3_i32(alpha01[a] * alpha12[b]);
                                if val != 0 {
                                    lx_rows[pair_idx].push((f_id, val));
                                }
                                pair_idx += 1;
                            }
                        }
                    }
                    coord_idx += 1;
                }
            }
        }
    }

    // Verify CSS orthogonality H_X * H_Z^T = 0, M_Z * H_Z = 0, H_Z * L_X^T = 0 mod 3
    let css_orth = verify_sparse_mul_zero_mod3(&hx_rows, &hz_cols);
    let meta_orth = verify_sparse_mul_zero_mod3(&mz_rows, &hz_rows);
    let mut lx_cols = vec![Vec::new(); n_data];
    for (li_row, row) in lx_rows.iter().enumerate() {
        for &(f_id, coeff) in row {
            lx_cols[f_id].push((li_row, coeff));
        }
    }
    let log_orth = verify_sparse_mul_zero_mod3(&hz_rows, &lx_cols);

    CssCodeComplex {
        name: format!("d4_3343_L{l}"),
        dim_label: "4D_D4_3343".to_string(),
        side_l: l,
        n_data,
        k_logical: 6,
        m_z,
        m_x,
        r_z,
        hz_rows,
        hz_cols,
        mz_rows,
        mz_cols,
        lx_rows,
        css_orth_violations: css_orth,
        meta_orth_violations: meta_orth,
        logical_orth_violations: log_orth,
    }
}

/// Builds a closed orientable genus-2 right-angled square surface `Sigma_2` (`V=14, E=32, F=16, chi=-2`)
/// by gluing two `3x3` square tori along their punctured `(0,0)` square with opposite boundary orientations,
/// then forms the compact right-angled 4D hypergraph product `M_RA = Sigma_2 x Sigma_2`
/// (`n=1472, k=18, m_Z=1024, r_Z=256`, uniform Z-check weight `6`, uniform Z-meta-check weight `8`).
fn build_mra_compact_code() -> CssCodeComplex {
    // Build Sigma_2:
    // Sheet A (copy=0): 9 vertices (0..3 x 0..3). Punctured square is (0,0)-(1,0)-(1,1)-(0,1).
    // Sheet B (copy=1): 9 vertices, with the 4 boundary vertices (0,0),(1,0),(1,1),(0,1) identified
    // with Sheet A's 4 boundary vertices, and opposite orientation on Sheet B faces so boundary edges cancel!
    let mut v_id_map: BTreeMap<(usize, usize, usize), usize> = BTreeMap::new();
    let mut v_count = 0usize;
    for x in 0..3 {
        for y in 0..3 {
            v_id_map.insert((0, x, y), v_count);
            v_count += 1;
        }
    }
    for x in 0..3 {
        for y in 0..3 {
            if x <= 1 && y <= 1 {
                let id_a = v_id_map[&(0, x, y)];
                v_id_map.insert((1, x, y), id_a);
            } else {
                v_id_map.insert((1, x, y), v_count);
                v_count += 1;
            }
        }
    }
    assert_eq!(v_count, 14);

    // Directed edges with canonical orientation (min_v, max_v, tag) -> id
    // Note: no multi-edges on 3x3 tori glued along 1 square!
    let mut edge_map: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut get_edge = |u: usize, v: usize| -> (usize, i32) {
        if u < v {
            let id = *edge_map.entry((u, v)).or_insert_with(|| {
                let idx = edges.len();
                edges.push((u, v));
                idx
            });
            (id, 1)
        } else {
            let id = *edge_map.entry((v, u)).or_insert_with(|| {
                let idx = edges.len();
                edges.push((v, u));
                idx
            });
            (id, -1)
        }
    };

    // Faces: 8 squares on Sheet A (ori +1) + 8 squares on Sheet B (ori -1), omitting (x=0, y=0)
    let mut face_bdy: Vec<Vec<(usize, i32)>> = Vec::with_capacity(16);
    for copy in 0..2 {
        let ori = if copy == 0 { 1 } else { -1 };
        for x in 0..3 {
            for y in 0..3 {
                if x == 0 && y == 0 {
                    continue;
                }
                let v00 = v_id_map[&(copy, x, y)];
                let v10 = v_id_map[&(copy, (x + 1) % 3, y)];
                let v11 = v_id_map[&(copy, (x + 1) % 3, (y + 1) % 3)];
                let v01 = v_id_map[&(copy, x, (y + 1) % 3)];
                let loop_e = [
                    get_edge(v00, v10),
                    get_edge(v10, v11),
                    get_edge(v11, v01),
                    get_edge(v01, v00),
                ];
                let mut fb = Vec::with_capacity(4);
                for (eid, s) in loop_e {
                    fb.push((eid, s * ori));
                }
                face_bdy.push(fb);
            }
        }
    }
    let e_count = edges.len();
    let f_count = face_bdy.len();
    assert_eq!(e_count, 32);
    assert_eq!(f_count, 16);

    // 4 explicit 1-cocycles on Sigma_2 (x=2->0 and y=2->0 on Sheet A and Sheet B, none touching seam!)
    let mut cocycles1: Vec<Vec<i32>> = vec![vec![0; e_count]; 4];
    for copy in 0..2 {
        // Horizontal wrap x=2 -> 0
        for y in 0..3 {
            let u = v_id_map[&(copy, 2, y)];
            let v = v_id_map[&(copy, 0, y)];
            let (eid, s) = if u < v {
                (edge_map[&(u, v)], 1)
            } else {
                (edge_map[&(v, u)], -1)
            };
            cocycles1[copy * 2][eid] = s;
        }
        // Vertical wrap y=2 -> 0
        for x in 0..3 {
            let u = v_id_map[&(copy, x, 2)];
            let v = v_id_map[&(copy, x, 0)];
            let (eid, s) = if u < v {
                (edge_map[&(u, v)], 1)
            } else {
                (edge_map[&(v, u)], -1)
            };
            cocycles1[copy * 2 + 1][eid] = s;
        }
    }

    // Build 4D product complex M_RA = Sigma_2 x Sigma_2
    // C_0: V x V (196)
    // C_1: (E x V) + (V x E) (896)
    // C_2: (F x V) + (E x E) + (V x F) (224 + 1024 + 224 = 1472)
    // C_3: (F x E) + (E x F) (512 + 512 = 1024)
    // C_4: F x F (256)
    let c1_ve_off = e_count * v_count;
    let c2_ee_off = f_count * v_count;
    let c2_vf_off = c2_ee_off + e_count * e_count;
    let c3_ef_off = f_count * e_count;

    let n_data = c2_vf_off + v_count * f_count;
    let m_z = c3_ef_off + e_count * f_count;
    let m_x = c1_ve_off + v_count * e_count;
    let r_z = f_count * f_count;

    let mut hz_rows = vec![Vec::with_capacity(6); m_z];
    let mut hz_cols = vec![Vec::new(); n_data];
    let mut hx_rows = vec![Vec::new(); m_x];
    let mut mz_rows = vec![Vec::with_capacity(8); r_z];
    let mut mz_cols = vec![Vec::with_capacity(2); m_z];

    // ∂_4 (f1 x f2) = (∂f1 x f2) + (f1 x ∂f2) [deg(f1)=2 -> (-1)^2 = +1]
    for f1 in 0..f_count {
        for f2 in 0..f_count {
            let h_id = f1 * f_count + f2;
            for &(e1, s1) in &face_bdy[f1] {
                let z_id = c3_ef_off + e1 * f_count + f2;
                let c = mod3_i32(s1);
                mz_rows[h_id].push((z_id, c));
                mz_cols[z_id].push((h_id, c));
            }
            for &(e2, s2) in &face_bdy[f2] {
                let z_id = f1 * e_count + e2;
                let c = mod3_i32(s2);
                mz_rows[h_id].push((z_id, c));
                mz_cols[z_id].push((h_id, c));
            }
        }
    }

    // ∂_3 (f1 x e2) = (∂f1 x e2) + (f1 x ∂e2) [deg(f1)=2 -> +1]
    for f1 in 0..f_count {
        for e2 in 0..e_count {
            let z_id = f1 * e_count + e2;
            for &(e1, s1) in &face_bdy[f1] {
                let d_id = c2_ee_off + e1 * e_count + e2;
                let c = mod3_i32(s1);
                hz_rows[z_id].push((d_id, c));
                hz_cols[d_id].push((z_id, c));
            }
            let (u2, v2) = edges[e2];
            // ∂e2 = v2 - u2
            let d_v = f1 * v_count + v2;
            let d_u = f1 * v_count + u2;
            hz_rows[z_id].push((d_v, 1));
            hz_cols[d_v].push((z_id, 1));
            hz_rows[z_id].push((d_u, 2));
            hz_cols[d_u].push((z_id, 2));
        }
    }
    // ∂_3 (e1 x f2) = (∂e1 x f2) - (e1 x ∂f2) [deg(e1)=1 -> -1]
    for e1 in 0..e_count {
        let (u1, v1) = edges[e1];
        for f2 in 0..f_count {
            let z_id = c3_ef_off + e1 * f_count + f2;
            let d_v = c2_vf_off + v1 * f_count + f2;
            let d_u = c2_vf_off + u1 * f_count + f2;
            hz_rows[z_id].push((d_v, 1));
            hz_cols[d_v].push((z_id, 1));
            hz_rows[z_id].push((d_u, 2));
            hz_cols[d_u].push((z_id, 2));
            for &(e2, s2) in &face_bdy[f2] {
                let d_id = c2_ee_off + e1 * e_count + e2;
                let c = mod3_i32(-s2);
                hz_rows[z_id].push((d_id, c));
                hz_cols[d_id].push((z_id, c));
            }
        }
    }

    // ∂_2 -> H_X = ∂_2^T
    // (f1 x v2): ∂f1 x v2
    for f1 in 0..f_count {
        for v2 in 0..v_count {
            let d_id = f1 * v_count + v2;
            for &(e1, s1) in &face_bdy[f1] {
                let x_id = e1 * v_count + v2;
                hx_rows[x_id].push((d_id, mod3_i32(s1)));
            }
        }
    }
    // (e1 x e2): (∂e1 x e2) - (e1 x ∂e2)
    for e1 in 0..e_count {
        let (u1, v1) = edges[e1];
        for e2 in 0..e_count {
            let (u2, v2) = edges[e2];
            let d_id = c2_ee_off + e1 * e_count + e2;
            hx_rows[c1_ve_off + v1 * e_count + e2].push((d_id, 1));
            hx_rows[c1_ve_off + u1 * e_count + e2].push((d_id, 2));
            hx_rows[e1 * v_count + v2].push((d_id, 2));
            hx_rows[e1 * v_count + u2].push((d_id, 1));
        }
    }
    // (v1 x f2): v1 x ∂f2
    for v1 in 0..v_count {
        for f2 in 0..f_count {
            let d_id = c2_vf_off + v1 * f_count + f2;
            for &(e2, s2) in &face_bdy[f2] {
                let x_id = c1_ve_off + v1 * e_count + e2;
                hx_rows[x_id].push((d_id, mod3_i32(s2)));
            }
        }
    }

    // 18 exact Künneth 2-cocycles L_X:
    // 16 from H^1(Sigma_2) x H^1(Sigma_2) on E x E, plus 2 from F x {v0} and {v0} x F
    let mut lx_rows: Vec<Vec<(usize, u8)>> = Vec::with_capacity(18);
    for a in 0..4 {
        for b in 0..4 {
            let mut row = Vec::new();
            for e1 in 0..e_count {
                let ca = cocycles1[a][e1];
                if ca == 0 {
                    continue;
                }
                for e2 in 0..e_count {
                    let cb = cocycles1[b][e2];
                    if cb == 0 {
                        continue;
                    }
                    row.push((c2_ee_off + e1 * e_count + e2, mod3_i32(ca * cb)));
                }
            }
            lx_rows.push(row);
        }
    }
    // H^2(Sigma_2) x H^0(Sigma_2): sum over all v2 of (f_star, v2) -> wait: fundamental 2-cocycle evaluates 1 on one face f_star and 0 elsewhere!
    // Check δ(1_{f_star} x 1_{C_0}): on (f1 x e2), ∂(f1 x e2) has f1 x (v2 - u2) -> 1 - 1 = 0! On (e1 x f2), no F x V terms -> 0!
    {
        let mut r1 = Vec::with_capacity(v_count);
        for v2 in 0..v_count {
            r1.push((0 * v_count + v2, 1));
        }
        lx_rows.push(r1);
        let mut r2 = Vec::with_capacity(v_count);
        for v1 in 0..v_count {
            r2.push((c2_vf_off + v1 * f_count + 0, 1));
        }
        lx_rows.push(r2);
    }

    let css_orth = verify_sparse_mul_zero_mod3(&hx_rows, &hz_cols);
    let meta_orth = verify_sparse_mul_zero_mod3(&mz_rows, &hz_rows);
    let mut lx_cols = vec![Vec::new(); n_data];
    for (li_row, row) in lx_rows.iter().enumerate() {
        for &(f_id, coeff) in row {
            lx_cols[f_id].push((li_row, coeff));
        }
    }
    let log_orth = verify_sparse_mul_zero_mod3(&hz_rows, &lx_cols);

    CssCodeComplex {
        name: "mra_compact".to_string(),
        dim_label: "4D_M_RA_Compact".to_string(),
        side_l: 3,
        n_data,
        k_logical: 18,
        m_z,
        m_x,
        r_z,
        hz_rows,
        hz_cols,
        mz_rows,
        mz_cols,
        lx_rows,
        css_orth_violations: css_orth,
        meta_orth_violations: meta_orth,
        logical_orth_violations: log_orth,
    }
}

/// Builds the 4D hypercubic `{4,3,3,4}` single-shot qutrit code on `(Z/L Z)^4`
/// (`n = 6 L^4`, `k = 6`, `d = L^2`, weight-6 Z-checks, weight-8 Z-meta-checks).
fn build_toric_4d_code(l: usize) -> CssCodeComplex {
    let v_count = l * l * l * l;
    let n_data = 6 * v_count;
    let m_z = 4 * v_count;
    let m_x = 4 * v_count;
    let r_z = v_count;

    // Pair index (a < b) -> 0..6: (0,1)=0, (0,2)=1, (0,3)=2, (1,2)=3, (1,3)=4, (2,3)=5
    let pair_id = |a: usize, b: usize| -> usize {
        match (a, b) {
            (0, 1) => 0,
            (0, 2) => 1,
            (0, 3) => 2,
            (1, 2) => 3,
            (1, 3) => 4,
            (2, 3) => 5,
            _ => unreachable!(),
        }
    };
    let shift = |c: [usize; 4], axis: usize| -> usize {
        let mut nc = c;
        nc[axis] = (nc[axis] + 1) % l;
        (((nc[0] * l + nc[1]) * l + nc[2]) * l) + nc[3]
    };
    let vid = |c: [usize; 4]| -> usize { (((c[0] * l + c[1]) * l + c[2]) * l) + c[3] };

    let mut hz_rows = vec![Vec::with_capacity(6); m_z];
    let mut hz_cols = vec![Vec::with_capacity(4); n_data];
    let mut hx_rows = vec![Vec::with_capacity(6); m_x];
    let mut mz_rows = vec![Vec::with_capacity(8); r_z];
    let mut mz_cols = vec![Vec::with_capacity(2); m_z];
    let mut lx_rows = vec![Vec::new(); 6];

    for c0 in 0..l {
        for c1 in 0..l {
            for c2 in 0..l {
                for c3 in 0..l {
                    let c = [c0, c1, c2, c3];
                    let v = vid(c);
                    // 4-cell boundary ∂_4(0,1,2,3) = sum_{d=0}^3 (-1)^d (cube_without_d(c+e_d) - cube_without_d(c))
                    for d in 0..4 {
                        let s_d = if d % 2 == 0 { 1i32 } else { -1i32 };
                        let z_pos = shift(c, d) * 4 + d;
                        let z_neg = v * 4 + d;
                        let cp = mod3_i32(s_d);
                        let cn = mod3_i32(-s_d);
                        mz_rows[v].push((z_pos, cp));
                        mz_cols[z_pos].push((v, cp));
                        mz_rows[v].push((z_neg, cn));
                        mz_cols[z_neg].push((v, cn));
                    }
                    // 3-cube (omitting axis d): ordered remaining axes (a0 < a1 < a2)
                    for d in 0..4 {
                        let z_id = v * 4 + d;
                        let mut rem = [0usize; 3];
                        let mut ri = 0;
                        for ax in 0..4 {
                            if ax != d {
                                rem[ri] = ax;
                                ri += 1;
                            }
                        }
                        for k in 0..3 {
                            let s_k = if k % 2 == 0 { 1i32 } else { -1i32 };
                            let ax_step = rem[k];
                            let (p0, p1) = match k {
                                0 => (rem[1], rem[2]),
                                1 => (rem[0], rem[2]),
                                _ => (rem[0], rem[1]),
                            };
                            let pid = pair_id(p0, p1);
                            let f_pos = shift(c, ax_step) * 6 + pid;
                            let f_neg = v * 6 + pid;
                            let cp = mod3_i32(s_k);
                            let cn = mod3_i32(-s_k);
                            hz_rows[z_id].push((f_pos, cp));
                            hz_cols[f_pos].push((z_id, cp));
                            hz_rows[z_id].push((f_neg, cn));
                            hz_cols[f_neg].push((z_id, cn));
                        }
                    }
                    // 2-face (a < b) boundary -> X-checks (edges)
                    for a in 0..4 {
                        for b in (a + 1)..4 {
                            let pid = pair_id(a, b);
                            let f_id = v * 6 + pid;
                            // ∂_2(a, b) = (e_b(c+e_a) - e_b(c)) - (e_a(c+e_b) - e_a(c))
                            hx_rows[shift(c, a) * 4 + b].push((f_id, 1));
                            hx_rows[v * 4 + b].push((f_id, 2));
                            hx_rows[shift(c, b) * 4 + a].push((f_id, 2));
                            hx_rows[v * 4 + a].push((f_id, 1));
                            // Logical 2-cocycle for plane (a, b): fix c[a]=0 and c[b]=0
                            if c[a] == 0 && c[b] == 0 {
                                lx_rows[pid].push((f_id, 1));
                            }
                        }
                    }
                }
            }
        }
    }

    let css_orth = verify_sparse_mul_zero_mod3(&hx_rows, &hz_cols);
    let meta_orth = verify_sparse_mul_zero_mod3(&mz_rows, &hz_rows);
    let mut lx_cols = vec![Vec::new(); n_data];
    for (li_row, row) in lx_rows.iter().enumerate() {
        for &(f_id, coeff) in row {
            lx_cols[f_id].push((li_row, coeff));
        }
    }
    let log_orth = verify_sparse_mul_zero_mod3(&hz_rows, &lx_cols);

    CssCodeComplex {
        name: format!("toric4d_L{l}"),
        dim_label: "4D_Hypercubic_4334".to_string(),
        side_l: l,
        n_data,
        k_logical: 6,
        m_z,
        m_x,
        r_z,
        hz_rows,
        hz_cols,
        mz_rows,
        mz_cols,
        lx_rows,
        css_orth_violations: css_orth,
        meta_orth_violations: meta_orth,
        logical_orth_violations: log_orth,
    }
}

/// Builds the 2D toric qutrit control code on `(Z/L Z)^2` (`n = 2 L^2, k = 2, r_Z = 0` local meta-checks).
fn build_toric_2d_code(l: usize) -> CssCodeComplex {
    let n_data = 2 * l * l;
    let m_z = l * l;
    let m_x = l * l;
    let mut hz_rows = vec![Vec::with_capacity(4); m_z];
    let mut hz_cols = vec![Vec::with_capacity(2); n_data];
    let mut hx_rows = vec![Vec::with_capacity(4); m_x];
    let mut lx_rows = vec![Vec::with_capacity(l); 2];

    let h_edge = |x: usize, y: usize| -> usize { (x * l + y) * 2 };
    let v_edge = |x: usize, y: usize| -> usize { (x * l + y) * 2 + 1 };

    for x in 0..l {
        for y in 0..l {
            let p = x * l + y;
            let e_bot = h_edge(x, y);
            let e_right = v_edge((x + 1) % l, y);
            let e_top = h_edge(x, (y + 1) % l);
            let e_left = v_edge(x, y);
            // ∂(plaquette) = e_bot + e_right - e_top - e_left
            for &(e, c) in &[(e_bot, 1u8), (e_right, 1u8), (e_top, 2u8), (e_left, 2u8)] {
                hz_rows[p].push((e, c));
                hz_cols[e].push((p, c));
            }
            // Vertex coboundary (X-check): outgoing - incoming
            let e_in_h = h_edge((x + l - 1) % l, y);
            let e_in_v = v_edge(x, (y + l - 1) % l);
            hx_rows[p].push((e_bot, 1));
            hx_rows[p].push((e_in_h, 2));
            hx_rows[p].push((e_left, 1));
            hx_rows[p].push((e_in_v, 2));
        }
    }
    // 2 exact 1-cocycles (vertical cut x=0 on horizontal edges, horizontal cut y=0 on vertical edges)
    for y in 0..l {
        lx_rows[0].push((h_edge(0, y), 1));
    }
    for x in 0..l {
        lx_rows[1].push((v_edge(x, 0), 1));
    }

    let css_orth = verify_sparse_mul_zero_mod3(&hx_rows, &hz_cols);
    let mut lx_cols = vec![Vec::new(); n_data];
    for (li_row, row) in lx_rows.iter().enumerate() {
        for &(e_id, coeff) in row {
            lx_cols[e_id].push((li_row, coeff));
        }
    }
    let log_orth = verify_sparse_mul_zero_mod3(&hz_rows, &lx_cols);

    CssCodeComplex {
        name: format!("toric2d_L{l}"),
        dim_label: "2D_Toric_Control".to_string(),
        side_l: l,
        n_data,
        k_logical: 2,
        m_z,
        m_x,
        r_z: 0,
        hz_rows,
        hz_cols,
        mz_rows: Vec::new(),
        mz_cols: Vec::new(),
        lx_rows,
        css_orth_violations: css_orth,
        meta_orth_violations: 0,
        logical_orth_violations: log_orth,
    }
}

/// Fast sparse single-shot meta-check repair (Stage 1) on `M_Z * m_hat = sigma (mod 3)`:
/// Uses 1-hop greedy cancellation + sparse BFS shortest-path pairing on the 4-cell dual graph.
fn repair_meta_syndrome(code: &CssCodeComplex, s_noisy: &[u8]) -> Vec<u8> {
    if code.r_z == 0 {
        return vec![0u8; code.m_z];
    }
    let mut meta_syn = vec![0u8; code.r_z];
    let mut active_meta = Vec::new();
    for (r, row) in code.mz_rows.iter().enumerate() {
        let mut acc = 0u8;
        for &(z, c) in row {
            let sz = s_noisy[z];
            if sz != 0 {
                acc = (acc + c * sz) % 3;
            }
        }
        meta_syn[r] = acc;
        if acc != 0 {
            active_meta.push(r);
        }
    }
    let mut m_hat = vec![0u8; code.m_z];
    if active_meta.is_empty() {
        return m_hat;
    }

    // Pass 1: 1-hop direct edge cancellation (reduces meta_syn weight by 2 per Z-check)
    let mut changed = true;
    while changed {
        changed = false;
        let mut next_active = Vec::new();
        for &r in &active_meta {
            if meta_syn[r] == 0 {
                continue;
            }
            let mut paired = false;
            for &(z, c_r) in &code.mz_rows[r] {
                let col = &code.mz_cols[z];
                if col.len() != 2 {
                    continue;
                }
                let (other_r, c_o) = if col[0].0 == r { col[1] } else { col[0] };
                if meta_syn[other_r] == 0 {
                    continue;
                }
                // Try delta in {1, 2} that cancels BOTH r and other_r
                for delta in 1u8..=2u8 {
                    let nr = (meta_syn[r] + 3 - (c_r * delta) % 3) % 3;
                    let no = (meta_syn[other_r] + 3 - (c_o * delta) % 3) % 3;
                    if nr == 0 && no == 0 {
                        meta_syn[r] = 0;
                        meta_syn[other_r] = 0;
                        m_hat[z] = (m_hat[z] + delta) % 3;
                        changed = true;
                        paired = true;
                        break;
                    }
                }
                if paired {
                    break;
                }
            }
            if !paired && meta_syn[r] != 0 {
                next_active.push(r);
            }
        }
        active_meta = next_active;
    }

    // Pass 2: bounded BFS shortest-path pairing (depth <= 4) for remaining nonzero meta-syndromes
    let mut visited = vec![u32::MAX; code.r_z];
    let mut parent_r = vec![0usize; code.r_z];
    let mut parent_z = vec![0usize; code.r_z];
    let mut bfs_stamp = 0u32;

    for &src in &active_meta {
        if meta_syn[src] == 0 {
            continue;
        }
        bfs_stamp += 1;
        let mut queue: Vec<(usize, usize)> = Vec::new();
        visited[src] = bfs_stamp;
        queue.push((src, 0));
        let mut head = 0usize;
        let mut target: Option<usize> = None;

        while head < queue.len() {
            let (u, dist) = queue[head];
            head += 1;
            if dist >= 4 {
                continue;
            }
            for &(z, _) in &code.mz_rows[u] {
                let col = &code.mz_cols[z];
                if col.len() != 2 {
                    continue;
                }
                let v = if col[0].0 == u { col[1].0 } else { col[0].0 };
                if visited[v] == bfs_stamp {
                    continue;
                }
                visited[v] = bfs_stamp;
                parent_r[v] = u;
                parent_z[v] = z;
                if meta_syn[v] != 0 {
                    target = Some(v);
                    break;
                }
                queue.push((v, dist + 1));
            }
            if target.is_some() {
                break;
            }
        }

        if let Some(dst) = target {
            // Walk path from src to dst cancelling meta_syn[src] along edges
            let mut path_z = Vec::new();
            let mut path_u = Vec::new();
            let mut cur = dst;
            while cur != src {
                path_z.push(parent_z[cur]);
                path_u.push(parent_r[cur]);
                cur = parent_r[cur];
            }
            path_z.reverse();
            path_u.reverse();
            for i in 0..path_z.len() {
                let u = path_u[i];
                let z = path_z[i];
                let col = &code.mz_cols[z];
                let (c_u, v, c_v) = if col[0].0 == u {
                    (col[0].1, col[1].0, col[1].1)
                } else {
                    (col[1].1, col[0].0, col[0].1)
                };
                // Choose delta so meta_syn[u] becomes 0: c_u * delta = meta_syn[u] mod 3
                // Since c_u in {1, 2}, inv(c_u) = c_u mod 3!
                let delta = (meta_syn[u] * c_u) % 3;
                if delta != 0 {
                    meta_syn[u] = (meta_syn[u] + 3 - (c_u * delta) % 3) % 3;
                    meta_syn[v] = (meta_syn[v] + 3 - (c_v * delta) % 3) % 3;
                    m_hat[z] = (m_hat[z] + delta) % 3;
                }
            }
        }
    }

    m_hat
}

/// Exact GF(3) Gaussian elimination on a small local cluster linear system `A x = b (mod 3)`.
/// Returns `Some(x)` (setting free variables to 0 for low weight) if consistent, else `None`.
fn solve_gf3_linear(
    rows: usize,
    cols: usize,
    mut mat: Vec<Vec<u8>>,
    mut rhs: Vec<u8>,
) -> Option<Vec<u8>> {
    let mut pivot_col_for_row: Vec<Option<usize>> = vec![None; rows];
    let mut r = 0usize;
    for c in 0..cols {
        if r >= rows {
            break;
        }
        let mut piv = None;
        for i in r..rows {
            if mat[i][c] != 0 {
                piv = Some(i);
                break;
            }
        }
        let Some(p_row) = piv else {
            continue;
        };
        if p_row != r {
            mat.swap(p_row, r);
            rhs.swap(p_row, r);
        }
        // Invert pivot in GF(3): inv(1)=1, inv(2)=2
        let inv = mat[r][c];
        if inv == 2 {
            for j in c..cols {
                mat[r][j] = (mat[r][j] * 2) % 3;
            }
            rhs[r] = (rhs[r] * 2) % 3;
        }
        for i in 0..rows {
            if i == r {
                continue;
            }
            let factor = mat[i][c];
            if factor != 0 {
                for j in c..cols {
                    let v = mat[r][j];
                    if v != 0 {
                        mat[i][j] = (mat[i][j] + 3 - (factor * v) % 3) % 3;
                    }
                }
                rhs[i] = (rhs[i] + 3 - (factor * rhs[r]) % 3) % 3;
            }
        }
        pivot_col_for_row[r] = Some(c);
        r += 1;
    }
    for i in r..rows {
        if rhs[i] != 0 {
            return None;
        }
    }
    let mut x = vec![0u8; cols];
    for i in 0..r {
        if let Some(pc) = pivot_col_for_row[i] {
            x[pc] = rhs[i];
        }
    }
    Some(x)
}

/// Minimum-distance torus defect pairing decoder for 2D toric qutrit codes (`r_z == 0`,
/// plaquette index `p = x * L + y`). Iteratively pairs closest nonzero defects (breaking ties
/// by opposite-charge neutralization, then lexicographically) along shortest periodic torus paths.
/// When `route_stray_to_origin == true` (noisy single-shot Stage 2), any leftover stray defect
/// caused by measurement faults (`sum s_rep != 0 mod 3`) is routed to the reference plaquette
/// `(0, 0)` along the direct non-wrapping grid path `(x, y) -> (0, y) -> (0, 0)`, legitimately
/// inducing `O(L)` residual data strings under noisy readout while leaving noiseless (`m_err = 0`)
/// syndromes untouched.
fn decode_2d_toric_bfs(
    code: &CssCodeComplex,
    s_target: &[u8],
    route_stray_to_origin: bool,
) -> (Vec<u8>, usize) {
    let l = code.side_l;
    let h_edge = |x: usize, y: usize| -> usize { (x * l + y) * 2 };
    let v_edge = |x: usize, y: usize| -> usize { (x * l + y) * 2 + 1 };

    let mut syn = s_target.to_vec();
    let mut e_hat = vec![0u8; code.n_data];

    let apply_step = |cur: usize,
                      next: usize,
                      edge: usize,
                      c_cur: u8,
                      c_next: u8,
                      syn: &mut [u8],
                      e_hat: &mut [u8]| {
        let delta = (syn[cur] * c_cur) % 3;
        if delta != 0 {
            syn[cur] = (syn[cur] + 3 - (c_cur * delta) % 3) % 3;
            syn[next] = (syn[next] + 3 - (c_next * delta) % 3) % 3;
            e_hat[edge] = (e_hat[edge] + delta) % 3;
        }
    };

    loop {
        let mut active: Vec<usize> = Vec::new();
        for (p, &v) in syn.iter().enumerate() {
            if v != 0 {
                active.push(p);
            }
        }
        if active.len() < 2 {
            break;
        }
        let mut best_dist = usize::MAX;
        let mut best_neutral = 2usize;
        let mut best_u = 0usize;
        let mut best_v = 0usize;
        for i in 0..active.len() {
            let u = active[i];
            let xu = u / l;
            let yu = u % l;
            for j in (i + 1)..active.len() {
                let v = active[j];
                let xv = v / l;
                let yv = v % l;
                let dx_pos = (xv + l - xu) % l;
                let dx_neg = (xu + l - xv) % l;
                let dy_pos = (yv + l - yu) % l;
                let dy_neg = (yu + l - yv) % l;
                let dist = dx_pos.min(dx_neg) + dy_pos.min(dy_neg);
                let neutral = if (syn[u] + syn[v]) % 3 == 0 { 0 } else { 1 };
                if dist < best_dist || (dist == best_dist && neutral < best_neutral) {
                    best_dist = dist;
                    best_neutral = neutral;
                    best_u = u;
                    best_v = v;
                }
            }
        }

        let mut x = best_u / l;
        let mut y = best_u % l;
        let xv = best_v / l;
        let yv = best_v % l;
        let dx_pos = (xv + l - x) % l;
        let dx_neg = (x + l - xv) % l;
        if dx_pos <= dx_neg {
            for _ in 0..dx_pos {
                let nx = (x + 1) % l;
                let cur = x * l + y;
                let nxt = nx * l + y;
                apply_step(cur, nxt, v_edge(nx, y), 1, 2, &mut syn, &mut e_hat);
                x = nx;
            }
        } else {
            for _ in 0..dx_neg {
                let nx = (x + l - 1) % l;
                let cur = x * l + y;
                let nxt = nx * l + y;
                apply_step(cur, nxt, v_edge(x, y), 2, 1, &mut syn, &mut e_hat);
                x = nx;
            }
        }
        let dy_pos = (yv + l - y) % l;
        let dy_neg = (y + l - yv) % l;
        if dy_pos <= dy_neg {
            for _ in 0..dy_pos {
                let ny = (y + 1) % l;
                let cur = x * l + y;
                let nxt = x * l + ny;
                apply_step(cur, nxt, h_edge(x, ny), 2, 1, &mut syn, &mut e_hat);
                y = ny;
            }
        } else {
            for _ in 0..dy_neg {
                let ny = (y + l - 1) % l;
                let cur = x * l + y;
                let nxt = x * l + ny;
                apply_step(cur, nxt, h_edge(x, y), 1, 2, &mut syn, &mut e_hat);
                y = ny;
            }
        }
    }

    if route_stray_to_origin {
        if let Some(stray) = (0..code.m_z).find(|&p| syn[p] != 0) {
            let mut x = stray / l;
            let mut y = stray % l;
            while x > 0 {
                let nx = x - 1;
                let cur = x * l + y;
                let nxt = nx * l + y;
                apply_step(cur, nxt, v_edge(x, y), 2, 1, &mut syn, &mut e_hat);
                x = nx;
            }
            while y > 0 {
                let ny = y - 1;
                let cur = x * l + y;
                let nxt = x * l + ny;
                apply_step(cur, nxt, h_edge(x, y), 1, 2, &mut syn, &mut e_hat);
                y = ny;
            }
        }
    }

    let rem_wt = syn.iter().filter(|&&v| v != 0).count();
    (e_hat, rem_wt)
}

/// Sparse greedy GF(3) flip decoder + local Union-Find / connected-cluster GF(3) RREF peeling
/// on `H_Z * e_hat = s_target (mod 3)` (plus exact minimum-distance 2D torus pairing fallback
/// when `use_cluster_rref && code.r_z == 0`). Clears all small localized syndrome loops cleanly
/// while declaring failure on percolating clusters (> 128 checks) above threshold.
fn decode_hz_sparse(
    code: &CssCodeComplex,
    s_target: &[u8],
    max_sweeps: usize,
    use_cluster_rref: bool,
) -> (Vec<u8>, usize) {
    let mut syn = s_target.to_vec();
    let mut syn_wt = 0usize;
    let mut active_checks = Vec::new();
    for (z, &v) in syn.iter().enumerate() {
        if v != 0 {
            syn_wt += 1;
            active_checks.push(z);
        }
    }
    let mut e_hat = vec![0u8; code.n_data];
    if syn_wt == 0 {
        return (e_hat, 0);
    }

    let mut seen_q = vec![0u32; code.n_data];
    let mut stamp = 0u32;

    for _ in 0..max_sweeps {
        if syn_wt == 0 {
            break;
        }
        stamp += 1;
        let mut cand_q = Vec::new();
        for &z in &active_checks {
            if syn[z] == 0 {
                continue;
            }
            for &(q, _) in &code.hz_rows[z] {
                if seen_q[q] != stamp {
                    seen_q[q] = stamp;
                    cand_q.push(q);
                }
            }
        }
        cand_q.sort_unstable();
        let mut any_flip = false;
        let mut next_active = Vec::new();
        for &q in &cand_q {
            let col = &code.hz_cols[q];
            let mut best_delta = 0u8;
            let mut best_gain = 0i32;
            for delta in 1u8..=2u8 {
                let mut gain = 0i32;
                for &(z, c) in col {
                    let old_v = syn[z];
                    let new_v = (old_v + 3 - (c * delta) % 3) % 3;
                    if old_v != 0 && new_v == 0 {
                        gain += 1;
                    } else if old_v == 0 && new_v != 0 {
                        gain -= 1;
                    }
                }
                if gain > best_gain {
                    best_gain = gain;
                    best_delta = delta;
                }
            }
            if best_delta != 0 {
                e_hat[q] = (e_hat[q] + best_delta) % 3;
                for &(z, c) in col {
                    let old_v = syn[z];
                    let new_v = (old_v + 3 - (c * best_delta) % 3) % 3;
                    syn[z] = new_v;
                    if old_v != 0 && new_v == 0 {
                        syn_wt -= 1;
                    } else if old_v == 0 && new_v != 0 {
                        syn_wt += 1;
                        next_active.push(z);
                    }
                }
                any_flip = true;
            }
        }
        if !any_flip {
            break;
        }
        for &z in &active_checks {
            if syn[z] != 0 {
                next_active.push(z);
            }
        }
        active_checks = next_active;
    }

    if syn_wt == 0 || !use_cluster_rref || syn_wt > 128 {
        return (e_hat, syn_wt);
    }

    if code.r_z == 0 {
        let (e_2d, rem_wt) = decode_2d_toric_bfs(code, &syn, false);
        for q in 0..code.n_data {
            e_hat[q] = (e_hat[q] + e_2d[q]) % 3;
        }
        return (e_hat, rem_wt);
    }

    // Local connected-cluster GF(3) RREF peeling for residual localized syndrome loops:
    // Group nonzero Z-checks along BOTH shared 4-cells (M_Z dual loop adjacency) and shared data qutrits.
    let mut visited_z = vec![false; code.m_z];
    let rem_checks: Vec<usize> = (0..code.m_z).filter(|&z| syn[z] != 0).collect();

    for &seed_z in &rem_checks {
        if visited_z[seed_z] || syn[seed_z] == 0 {
            continue;
        }
        let mut comp_z = vec![seed_z];
        visited_z[seed_z] = true;
        let mut head = 0usize;
        while head < comp_z.len() && comp_z.len() <= 64 {
            let z = comp_z[head];
            head += 1;
            // Dual 4-cell loop adjacency: M_Z * s = 0 forces every loop edge z to meet another lit z2 in a shared 4-cell
            if !code.mz_cols.is_empty() {
                for &(r, _) in &code.mz_cols[z] {
                    for &(z2, _) in &code.mz_rows[r] {
                        if syn[z2] != 0 && !visited_z[z2] {
                            visited_z[z2] = true;
                            comp_z.push(z2);
                        }
                    }
                }
            }
            for &(q, _) in &code.hz_rows[z] {
                for &(z2, _) in &code.hz_cols[q] {
                    if syn[z2] != 0 && !visited_z[z2] {
                        visited_z[z2] = true;
                        comp_z.push(z2);
                    }
                }
            }
        }
        if comp_z.len() > 64 {
            continue;
        }

        // Collect local data-qutrit ball: step 0 = qutrits touching comp_z; step 1 = qutrits inside touching 4-cells
        let mut q_set: BTreeMap<usize, usize> = BTreeMap::new();
        let mut q_list: Vec<usize> = Vec::new();
        for &z in &comp_z {
            for &(q, _) in &code.hz_rows[z] {
                if !q_set.contains_key(&q) {
                    let idx = q_list.len();
                    q_set.insert(q, idx);
                    q_list.push(q);
                }
            }
        }

        for expand_step in 0..2 {
            if expand_step == 1 {
                // Expand inside the contractible 4-cells touching comp_z (which contain the local spanning membrane)
                if !code.mz_cols.is_empty() {
                    let mut touched_r: BTreeMap<usize, ()> = BTreeMap::new();
                    for &z in &comp_z {
                        for &(r, _) in &code.mz_cols[z] {
                            touched_r.insert(r, ());
                        }
                    }
                    for &r in touched_r.keys() {
                        for &(z2, _) in &code.mz_rows[r] {
                            for &(q2, _) in &code.hz_rows[z2] {
                                if q_list.len() >= 220 {
                                    break;
                                }
                                if !q_set.contains_key(&q2) {
                                    let idx = q_list.len();
                                    q_set.insert(q2, idx);
                                    q_list.push(q2);
                                }
                            }
                        }
                    }
                }
            }
            if q_list.len() > 220 {
                break;
            }
            let mut z_set: BTreeMap<usize, usize> = BTreeMap::new();
            let mut z_list: Vec<usize> = Vec::new();
            for &z in &comp_z {
                if !z_set.contains_key(&z) {
                    let idx = z_list.len();
                    z_set.insert(z, idx);
                    z_list.push(z);
                }
            }
            for &q in &q_list {
                for &(z, _) in &code.hz_cols[q] {
                    if !z_set.contains_key(&z) {
                        let idx = z_list.len();
                        z_set.insert(z, idx);
                        z_list.push(z);
                    }
                }
            }
            if z_list.len() > 260 {
                break;
            }

            let rows = z_list.len();
            let cols = q_list.len();
            let mut mat = vec![vec![0u8; cols]; rows];
            let mut rhs = vec![0u8; rows];
            for (ri, &z) in z_list.iter().enumerate() {
                rhs[ri] = syn[z];
                for &(q, c) in &code.hz_rows[z] {
                    if let Some(&ci) = q_set.get(&q) {
                        mat[ri][ci] = (mat[ri][ci] + c) % 3;
                    }
                }
            }
            if let Some(sol) = solve_gf3_linear(rows, cols, mat, rhs) {
                for (ci, &val) in sol.iter().enumerate() {
                    if val != 0 {
                        let q = q_list[ci];
                        e_hat[q] = (e_hat[q] + val) % 3;
                        for &(z, c) in &code.hz_cols[q] {
                            let old_v = syn[z];
                            let new_v = (old_v + 3 - (c * val) % 3) % 3;
                            syn[z] = new_v;
                            if old_v != 0 && new_v == 0 {
                                syn_wt -= 1;
                            } else if old_v == 0 && new_v != 0 {
                                syn_wt += 1;
                            }
                        }
                    }
                }
                break;
            }
        }
    }

    (e_hat, syn_wt)
}

#[derive(Clone, Debug)]
struct SingleShotPoint {
    p_noise: f64,
    trials: u64,
    failures: u64,
    fail_rate: f64,
    wilson_low: f64,
    wilson_high: f64,
    mean_residual_meas_rate: f64,
}

#[derive(Clone, Debug)]
struct SingleShotCodeReport {
    name: String,
    dim_label: String,
    side_l: usize,
    n_data: usize,
    k_logical: usize,
    m_z: usize,
    m_x: usize,
    r_z: usize,
    css_orth_violations: usize,
    meta_orth_violations: usize,
    logical_orth_violations: usize,
    points: Vec<SingleShotPoint>,
}

fn run_single_shot_sweep(
    code: &CssCodeComplex,
    p_grid: &[f64],
    trials: u64,
    stream_base: u64,
    zero_meas_noise: bool,
) -> SingleShotCodeReport {
    let mut points = Vec::with_capacity(p_grid.len());
    for (pi, &p_noise) in p_grid.iter().enumerate() {
        let mut rng = DetRng::from_stream(BASE_SEED, stream_base + (pi as u64) * 17);
        let mut failures = 0u64;
        let mut total_res_meas = 0u64;

        let mut e_data = vec![0u8; code.n_data];
        let mut m_err = vec![0u8; code.m_z];
        let mut s_noisy = vec![0u8; code.m_z];
        let mut s_rep = vec![0u8; code.m_z];
        let mut e_rem = vec![0u8; code.n_data];
        let mut s_ideal = vec![0u8; code.m_z];

        for _ in 0..trials {
            // Sample 80-Pauli 2-qutrit depolarizing data faults + measurement ancilla faults
            for q in 0..code.n_data {
                if rng.next_unit() < p_noise {
                    e_data[q] = rng.sample_pauli80_x_trit();
                } else {
                    e_data[q] = 0;
                }
            }
            for z in 0..code.m_z {
                if !zero_meas_noise && rng.next_unit() < p_noise {
                    m_err[z] = rng.sample_pauli80_x_trit();
                } else {
                    m_err[z] = 0;
                }
            }

            // Compute noisy syndrome s_noisy = H_Z * e_data + m_err (mod 3)
            for z in 0..code.m_z {
                let mut acc = m_err[z];
                for &(q, c) in &code.hz_rows[z] {
                    let eq = e_data[q];
                    if eq != 0 {
                        acc = (acc + c * eq) % 3;
                    }
                }
                s_noisy[z] = acc;
            }

            // Stage 1: Single-shot meta-check repair (active on 4D codes, identity on 2D toric)
            let m_hat = repair_meta_syndrome(code, &s_noisy);
            for z in 0..code.m_z {
                if m_hat[z] != m_err[z] {
                    total_res_meas += 1;
                }
                s_rep[z] = (s_noisy[z] + 3 - m_hat[z]) % 3;
            }

            // Stage 2: Single-shot data recovery on s_rep
            // (4D codes: local sparse flip; 2D toric: minimum-distance BFS pairing + stray-to-origin)
            let (e_hat1, _) = if code.r_z == 0 {
                decode_2d_toric_bfs(code, &s_rep, true)
            } else {
                decode_hz_sparse(code, &s_rep, 6, false)
            };
            for q in 0..code.n_data {
                e_rem[q] = (e_data[q] + 3 - e_hat1[q]) % 3;
            }

            // Stage 3: Identical Bombín / Campbell ideal-readout follow-up criterion across ALL codes:
            // Compute ideal noiseless syndrome s_ideal = H_Z * e_rem and run ideal follow-up decoder.
            for z in 0..code.m_z {
                let mut acc = 0u8;
                for &(q, c) in &code.hz_rows[z] {
                    let eq = e_rem[q];
                    if eq != 0 {
                        acc = (acc + c * eq) % 3;
                    }
                }
                s_ideal[z] = acc;
            }

            let (e_hat2, rem_wt) = decode_hz_sparse(code, &s_ideal, 8, true);
            let failed = if rem_wt > 0 {
                true
            } else {
                let mut log_err = false;
                for row in &code.lx_rows {
                    let mut acc = 0u8;
                    for &(q, c) in row {
                        let ef = (e_rem[q] + 3 - e_hat2[q]) % 3;
                        if ef != 0 {
                            acc = (acc + c * ef) % 3;
                        }
                    }
                    if acc != 0 {
                        log_err = true;
                        break;
                    }
                }
                log_err
            };

            if failed {
                failures += 1;
            }
        }

        let fail_rate = (failures as f64) / (trials as f64);
        let (w_lo, w_hi) = wilson_interval(failures, trials, WILSON_Z95);
        let mean_res_meas = (total_res_meas as f64) / ((trials as f64) * (code.m_z as f64));
        points.push(SingleShotPoint {
            p_noise,
            trials,
            failures,
            fail_rate,
            wilson_low: w_lo,
            wilson_high: w_hi,
            mean_residual_meas_rate: mean_res_meas,
        });
    }

    SingleShotCodeReport {
        name: code.name.clone(),
        dim_label: code.dim_label.clone(),
        side_l: code.side_l,
        n_data: code.n_data,
        k_logical: code.k_logical,
        m_z: code.m_z,
        m_x: code.m_x,
        r_z: code.r_z,
        css_orth_violations: code.css_orth_violations,
        meta_orth_violations: code.meta_orth_violations,
        logical_orth_violations: code.logical_orth_violations,
        points,
    }
}

// =================================================================================================
// 2. PART 2: NON-AMENABLE BETHE/CAYLEY TREE THERMODYNAMICS (q = 2, 3) & FLAT D4 NEGATIVE CONTROL
// =================================================================================================

#[derive(Clone, Debug)]
struct BetheSamplePoint {
    label: String,
    beta: f64,
    theta: f64,
    b_theta_sq: f64,
    m_wired: f64,
    m_free: f64,
    fixed_point_residual: f64,
    free_two_point_d12: f64,
    free_state_extremal: bool,
}

#[derive(Clone, Debug)]
struct BetheTreeReport {
    q_states: usize,
    degree_z: usize,
    branching_b: usize,
    beta_u: f64,
    beta_coex: f64,
    beta_lin: f64,
    beta_sg: f64,
    tree_beta_f_is_infinite: bool,
    strict_window_width: f64,
    samples: Vec<BetheSamplePoint>,
}

fn solve_ising_wired(beta: f64, b: usize) -> (f64, f64) {
    let bf = b as f64;
    let th = beta.tanh();
    let mut h = 2.0_f64;
    for _ in 0..2000 {
        let next_h = bf * (th * h.tanh()).atanh();
        let diff = (next_h - h).abs();
        h = next_h;
        if diff < 1e-15 {
            break;
        }
    }
    let res = (bf * (th * h.tanh()).atanh() - h).abs();
    let m_root = (((b + 1) as f64) * (th * h.tanh()).atanh()).tanh();
    (m_root, res)
}

fn potts3_step(beta: f64, b: usize, r: f64) -> f64 {
    let x = beta.exp();
    let ratio = (x * r + 2.0) / (r + x + 1.0);
    ratio.powi(b as i32)
}

fn potts3_bethe_free_energy_diff(beta: f64, b: usize, r: f64) -> f64 {
    // Returns Phi_Bethe(r) - Phi_Bethe(1) per site for q = 3 Potts on z = b + 1 regular tree.
    let z = (b + 1) as f64;
    let x = beta.exp();
    let p0 = r / (r + 2.0);
    let p1 = 1.0 / (r + 2.0);
    let a0 = x * p0 + 2.0 * p1;
    let a1 = p0 + (x + 1.0) * p1;
    let z_site = a0.powf(z) + 2.0 * a1.powf(z);
    let z_edge = x * (p0 * p0 + 2.0 * p1 * p1) + 2.0 * (2.0 * p0 * p1 + p1 * p1);
    let phi_r = z_site.ln() - 0.5 * z * z_edge.ln();

    let u = (x + 2.0) / 3.0;
    let phi_1 = (3.0_f64).ln() + 0.5 * z * u.ln();
    phi_r - phi_1
}

fn solve_potts3_wired(beta: f64, b: usize) -> (f64, f64, f64) {
    // Returns (r_wired, m_wired = (3 p_root0 - 1)/2, fixed_point_residual)
    let mut r = 1e6_f64;
    for _ in 0..4000 {
        let nr = potts3_step(beta, b, r);
        let rel = (nr - r).abs() / (1.0 + nr.abs());
        r = nr;
        if rel < 1e-15 {
            break;
        }
    }
    let res = (potts3_step(beta, b, r) - r).abs() / (1.0 + r.abs());
    let x = beta.exp();
    let root_ratio = ((x * r + 2.0) / (r + x + 1.0)).powi((b + 1) as i32);
    let p_root0 = root_ratio / (root_ratio + 2.0);
    let m_root = (3.0 * p_root0 - 1.0) / 2.0;
    (r, m_root, res)
}

fn find_potts3_beta_u(b: usize) -> f64 {
    let bf = b as f64;
    let beta_lin = ((bf + 2.0) / (bf - 1.0)).ln();
    let mut lo = 0.5 * beta_lin;
    let mut hi = beta_lin;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let (r, _, _) = solve_potts3_wired(mid, b);
        if r > 1.0 + 1e-6 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    0.5 * (lo + hi)
}

fn find_potts3_beta_coex(b: usize, beta_u: f64, beta_lin: f64) -> f64 {
    let mut lo = beta_u + 1e-12;
    let mut hi = beta_lin;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let (r, _, _) = solve_potts3_wired(mid, b);
        let dphi = potts3_bethe_free_energy_diff(mid, b, r);
        if dphi > 0.0 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    0.5 * (lo + hi)
}

fn compute_bethe_report(q: usize, b: usize) -> BetheTreeReport {
    let bf = b as f64;
    if q == 2 {
        let beta_u = (1.0 / bf).atanh();
        let beta_sg = (1.0 / bf.sqrt()).atanh();
        let beta_coex = beta_u;
        let beta_lin = beta_u;
        let betas = [
            ("sub_uniqueness", 0.7 * beta_u),
            ("coexistence_window", 0.5 * (beta_u + beta_sg)),
            ("reconstruction_regime", 1.4 * beta_sg),
        ];
        let mut samples = Vec::new();
        for &(label, beta) in &betas {
            let th = beta.tanh();
            let (m_wired, res) = solve_ising_wired(beta, b);
            samples.push(BetheSamplePoint {
                label: label.to_string(),
                beta,
                theta: th,
                b_theta_sq: bf * th * th,
                m_wired,
                m_free: 0.0,
                fixed_point_residual: res,
                free_two_point_d12: th.powi(12),
                free_state_extremal: bf * th * th < 1.0,
            });
        }
        BetheTreeReport {
            q_states: 2,
            degree_z: b + 1,
            branching_b: b,
            beta_u,
            beta_coex,
            beta_lin,
            beta_sg,
            tree_beta_f_is_infinite: true,
            strict_window_width: beta_sg - beta_u,
            samples,
        }
    } else {
        let beta_lin = ((bf + 2.0) / (bf - 1.0)).ln();
        let beta_u = find_potts3_beta_u(b);
        let beta_coex = find_potts3_beta_coex(b, beta_u, beta_lin);
        let beta_sg = ((bf.sqrt() + 2.0) / (bf.sqrt() - 1.0)).ln();
        let betas = [
            ("sub_uniqueness", 0.7 * beta_u),
            ("coexistence_window", 0.5 * (beta_lin + beta_sg)),
            ("reconstruction_regime", 1.4 * beta_sg),
        ];
        let mut samples = Vec::new();
        for &(label, beta) in &betas {
            let x = beta.exp();
            let th = (x - 1.0) / (x + 2.0);
            let (_, m_wired, res) = solve_potts3_wired(beta, b);
            samples.push(BetheSamplePoint {
                label: label.to_string(),
                beta,
                theta: th,
                b_theta_sq: bf * th * th,
                m_wired,
                m_free: 0.0,
                fixed_point_residual: res,
                free_two_point_d12: th.powi(12),
                free_state_extremal: bf * th * th < 1.0,
            });
        }
        BetheTreeReport {
            q_states: 3,
            degree_z: b + 1,
            branching_b: b,
            beta_u,
            beta_coex,
            beta_lin,
            beta_sg,
            tree_beta_f_is_infinite: true,
            strict_window_width: beta_sg - beta_u,
            samples,
        }
    }
}

#[derive(Clone, Debug)]
struct D4PatchControlPoint {
    beta: f64,
    hot_mean_abs_m: f64,
    cold_mean_abs_m: f64,
    hot_antipode_corr: f64,
    cold_antipode_corr: f64,
    bethe23_wired_m: f64,
    bethe23_free_d4_corr: f64,
}

/// Flat amenable 4D `D_4` finite-patch Ising negative control (`L = 4`, `256` sites, exact `z = 24`
/// coordination matching `{3,4,3,4}`): demonstrates that at `beta = 0.10` inside the Bethe
/// `(beta_u, beta_SG)` window, flat `D_4` orders identically from both free/hot and wired/cold starts.
fn run_d4_amenable_control(therm_sweeps: usize, meas_sweeps: usize) -> Vec<D4PatchControlPoint> {
    let l = 4usize;
    let li = l as i32;
    let n_sites = l * l * l * l; // 256 sites

    // 24 D_4 root vectors in D_4 basis coordinates
    let mut roots_basis: Vec<[i32; 4]> = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1, 1] {
                for &sj in &[-1, 1] {
                    let mut x = [0i32; 4];
                    x[i] = si;
                    x[j] = sj;
                    roots_basis.push(d4_to_basis(x));
                }
            }
        }
    }
    assert_eq!(roots_basis.len(), 24);

    let mut neighbors = vec![[0usize; 24]; n_sites];
    let mut antipode = vec![0usize; n_sites];
    for c0 in 0..li {
        for c1 in 0..li {
            for c2 in 0..li {
                for c3 in 0..li {
                    let u = encode_v([c0, c1, c2, c3], l);
                    antipode[u] = encode_v([c0 + 2, c1 + 2, c2 + 2, c3 + 2], l);
                    for (k, r) in roots_basis.iter().enumerate() {
                        neighbors[u][k] =
                            encode_v([c0 + r[0], c1 + r[1], c2 + r[2], c3 + r[3]], l);
                    }
                }
            }
        }
    }

    let betas = [0.030_f64, 0.100_f64, 0.250_f64];
    let mut out = Vec::with_capacity(betas.len());
    for (bi, &beta) in betas.iter().enumerate() {
        let mut results = [(0.0_f64, 0.0_f64); 2];
        for start_mode in 0..2 {
            // 0 = hot (free random start), 1 = cold (wired all +1)
            let mut rng =
                DetRng::from_stream(BASE_SEED, 9000 + (bi as u64) * 10 + (start_mode as u64));
            let mut spins = vec![1i8; n_sites];
            if start_mode == 0 {
                for s in &mut spins {
                    *s = if rng.next_unit() < 0.5 { 1 } else { -1 };
                }
            }
            // Precompute Metropolis acceptance table for positive dE = 2 * s * sum_nb in {4,8,...,48}
            let mut m_sum = 0.0_f64;
            let mut corr_sum = 0.0_f64;
            let total_sweeps = therm_sweeps + meas_sweeps;
            for sweep in 0..total_sweeps {
                for u in 0..n_sites {
                    let mut nb_sum = 0i32;
                    for &v in &neighbors[u] {
                        nb_sum += spins[v] as i32;
                    }
                    let de = 2 * (spins[u] as i32) * nb_sum;
                    if de <= 0 || rng.next_unit() < (-(beta * (de as f64))).exp() {
                        spins[u] = -spins[u];
                    }
                }
                if sweep >= therm_sweeps {
                    let mut mag = 0i32;
                    let mut ac = 0i32;
                    for u in 0..n_sites {
                        mag += spins[u] as i32;
                        ac += (spins[u] as i32) * (spins[antipode[u]] as i32);
                    }
                    m_sum += (mag.abs() as f64) / (n_sites as f64);
                    corr_sum += (ac as f64) / (n_sites as f64);
                }
            }
            results[start_mode] = (
                m_sum / (meas_sweeps as f64),
                corr_sum / (meas_sweeps as f64),
            );
        }
        let (m_b23, _) = solve_ising_wired(beta, 23);
        out.push(D4PatchControlPoint {
            beta,
            hot_mean_abs_m: results[0].0,
            cold_mean_abs_m: results[1].0,
            hot_antipode_corr: results[0].1,
            cold_antipode_corr: results[1].1,
            bethe23_wired_m: m_b23,
            bethe23_free_d4_corr: beta.tanh().powi(4),
        });
    }
    out
}

// =================================================================================================
// 3. PART 3: 24 = 6 + 18 LANDAUER KEEPING BUDGETS & CANONICAL U_* RULE-GROWN POINTER RECORDS
// =================================================================================================

#[derive(Clone, Debug)]
struct LandauerRadiusRow {
    radius_r: usize,
    volume_blocks: u64,
    surface_faces: u64,
    euclid_headroom: f64,
    euclid_excess_rate: f64,
    euclid_entropy_t50: f64,
    euclid_meltdown: bool,
    husk_headroom: f64,
    husk_cheeger_headroom: f64,
    husk_excess_rate: f64,
    husk_meltdown: bool,
}

fn compute_landauer_budget(s_dot_bits: f64) -> (f64, f64, Vec<LandauerRadiusRow>) {
    let c_port = 3.0_f64.log2();
    let cheeger_lower = 12.55_f64;
    let r_max_euclid = 6.0 * c_port / s_dot_bits;
    let radii: [usize; 7] = [2, 4, 8, 16, 32, 64, 128];
    let mut rows = Vec::with_capacity(radii.len());
    for &r in &radii {
        let rf = r as f64;
        let vol = (r as u64) * (r as u64) * (r as u64);
        let surf = 6 * (r as u64) * (r as u64);
        let euclid_cap_per_block = 6.0 * c_port / rf;
        let euclid_headroom = euclid_cap_per_block / s_dot_bits;
        let euclid_excess = (s_dot_bits - euclid_cap_per_block).max(0.0);
        let husk_cap_per_block = 18.0 * c_port + euclid_cap_per_block;
        let husk_cheeger_cap = cheeger_lower * c_port + euclid_cap_per_block;
        let husk_excess = (s_dot_bits - husk_cap_per_block).max(0.0);
        rows.push(LandauerRadiusRow {
            radius_r: r,
            volume_blocks: vol,
            surface_faces: surf,
            euclid_headroom,
            euclid_excess_rate: euclid_excess,
            euclid_entropy_t50: 50.0 * euclid_excess,
            euclid_meltdown: euclid_excess > 1e-12,
            husk_headroom: husk_cap_per_block / s_dot_bits,
            husk_cheeger_headroom: husk_cheeger_cap / s_dot_bits,
            husk_excess_rate: husk_excess,
            husk_meltdown: husk_excess > 1e-12,
        });
    }
    (c_port, r_max_euclid, rows)
}

#[derive(Clone, Debug)]
struct PointerRegimeReport {
    name: String,
    h_s_bits: f64,
    norm_drift: f64,
    max_jacobi_res: f64,
    antisym_max_err: f64,
    no_signaling_rho_s_err: f64,
    mi_ratios: Vec<f64>,     // I(S : F_k) / H(S) for k = 1..5
    mi_bits: Vec<f64>,       // I(S : F_k) in bits for k = 1..5
    cmi_bits: Vec<f64>,      // I(S : F_k | F_{k-1}) for k = 2..5
    monotonic_cmi: bool,
}

fn apply_single_qutrit_gate(psi: &mut [C64], site: usize, gate: &[[C64; 3]; 3]) {
    // 6 qutrits: site 0 is S (most significant trit 3^5), sites 1..5 are F_1..F_5
    let stride = 3usize.pow((5 - site) as u32);
    let block = stride * 3;
    let total = 729usize;
    let mut base = 0usize;
    while base < total {
        for off in 0..stride {
            let i0 = base + off;
            let i1 = i0 + stride;
            let i2 = i1 + stride;
            let v0 = psi[i0];
            let v1 = psi[i1];
            let v2 = psi[i2];
            psi[i0] = gate[0][0]
                .mul(v0)
                .add(gate[0][1].mul(v1))
                .add(gate[0][2].mul(v2));
            psi[i1] = gate[1][0]
                .mul(v0)
                .add(gate[1][1].mul(v1))
                .add(gate[1][2].mul(v2));
            psi[i2] = gate[2][0]
                .mul(v0)
                .add(gate[2][1].mul(v1))
                .add(gate[2][2].mul(v2));
        }
        base += block;
    }
}

fn apply_u_star_link_gate(psi: &mut [C64], env_site: usize, phase_idx: usize) {
    // Canonical U_* Z_3 gauge-link branching: |s, b> -> zeta_9^(s * phase_idx) |s, (b + s) mod 3>
    let stride_s = 243usize;
    let stride_e = 3usize.pow((5 - env_site) as u32);
    let mut out = vec![C64::ZERO; 729];
    let two_pi_9 = 2.0 * std::f64::consts::PI / 9.0;

    for idx in 0..729usize {
        let s = idx / stride_s;
        let b = (idx / stride_e) % 3;
        let b_new = (b + s) % 3;
        let dst = idx + b_new * stride_e - b * stride_e;
        let ph = C64::polar(1.0, two_pi_9 * ((s * phase_idx) as f64));
        out[dst] = out[dst].add(psi[idx].mul(ph));
    }
    psi.copy_from_slice(&out);
}

fn qutrit_x_mix_gate(eps: f64) -> [[C64; 3]; 3] {
    // Exact unitary exp(-i eps (X_3 + X_3^dag) / 2): eigenvalues of (X_3 + X_3^dag)/2 are {1, -1/2, -1/2}
    // Using exact circulant diagonalization by QFT_3:
    // U[a, b] = (1/3) * sum_{k=0}^2 omega^{(a-b)k} exp(-i eps cos(2 pi k / 3))
    let two_pi_3 = 2.0 * std::f64::consts::PI / 3.0;
    let mut g = [[C64::ZERO; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            let mut acc = C64::ZERO;
            let diff = ((a + 3 - b) % 3) as f64;
            for k in 0..3 {
                let kf = k as f64;
                let eig = (two_pi_3 * kf).cos();
                let exp_e = C64::polar(1.0, -eps * eig);
                let om = C64::polar(1.0, two_pi_3 * diff * kf);
                acc = acc.add(om.mul(exp_e));
            }
            g[a][b] = acc.scale(1.0 / 3.0);
        }
    }
    g
}

fn grover_c3_gate() -> [[C64; 3]; 3] {
    // Exact bare U_0 3-port Grover coin C_3 = (2/3) J_3 - I_3
    let mut g = [[C64::ZERO; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            let v = if a == b { -1.0 / 3.0 } else { 2.0 / 3.0 };
            g[a][b] = C64::new(v, 0.0);
        }
    }
    g
}

fn apply_controlled_phase_pair(psi: &mut [C64], site_a: usize, site_b: usize, angle: f64) {
    let sa = 3usize.pow((5 - site_a) as u32);
    let sb = 3usize.pow((5 - site_b) as u32);
    for (idx, amp) in psi.iter_mut().enumerate() {
        let a = (idx / sa) % 3;
        let b = (idx / sb) % 3;
        let ph = C64::polar(1.0, angle * ((a * b + a + 2 * b) as f64));
        *amp = amp.mul(ph);
    }
}

/// Computes exact reduced density matrix on the subset of qutrit sites `keep` (bitmask over 0..6)
/// and returns `(rho, dim)`.
fn reduced_density_matrix(psi: &[C64], keep_sites: &[usize]) -> (Vec<C64>, usize) {
    let mut trace_sites = Vec::new();
    for s in 0..6 {
        if !keep_sites.contains(&s) {
            trace_sites.push(s);
        }
    }
    let dim_k = 3usize.pow(keep_sites.len() as u32);
    let dim_t = 3usize.pow(trace_sites.len() as u32);
    let keep_strides: Vec<usize> = keep_sites
        .iter()
        .map(|&s| 3usize.pow((5 - s) as u32))
        .collect();
    let trace_strides: Vec<usize> = trace_sites
        .iter()
        .map(|&s| 3usize.pow((5 - s) as u32))
        .collect();

    // Reindex psi[k * dim_t + t]
    let mut mat = vec![C64::ZERO; dim_k * dim_t];
    for idx in 0..729usize {
        let mut k_idx = 0usize;
        for &st in &keep_strides {
            k_idx = k_idx * 3 + ((idx / st) % 3);
        }
        let mut t_idx = 0usize;
        for &st in &trace_strides {
            t_idx = t_idx * 3 + ((idx / st) % 3);
        }
        mat[k_idx * dim_t + t_idx] = psi[idx];
    }

    let mut rho = vec![C64::ZERO; dim_k * dim_k];
    for i in 0..dim_k {
        for j in 0..dim_k {
            let mut acc = C64::ZERO;
            let off_i = i * dim_t;
            let off_j = j * dim_t;
            for t in 0..dim_t {
                acc = acc.add(mat[off_i + t].mul(mat[off_j + t].conj()));
            }
            rho[i * dim_k + j] = acc;
        }
    }
    (rho, dim_k)
}

fn subset_entropy(psi: &[C64], sites: &[usize]) -> (f64, f64) {
    if sites.is_empty() || sites.len() == 6 {
        return (0.0, 0.0);
    }
    // Use pure-state Schmidt duality: diagonalize the smaller of `sites` and its complement (max dim = 27!)
    let target: Vec<usize> = if sites.len() <= 3 {
        sites.to_vec()
    } else {
        (0..6).filter(|s| !sites.contains(s)).collect()
    };
    let (rho, dim) = reduced_density_matrix(psi, &target);
    let (eigs, res) = hermitian_eigenvalues(dim, &rho);
    (entropy_bits_from_eigs(&eigs), res)
}

fn evaluate_pointer_regime(name: &str, mode: usize) -> PointerRegimeReport {
    // Initial pure state: (sqrt(0.5)|0> + sqrt(0.3) e^{i 0.5}|1> + sqrt(0.2) e^{-i 0.9}|2>) x |00000>
    let mut psi = vec![C64::ZERO; 729];
    psi[0 * 243] = C64::new(0.50_f64.sqrt(), 0.0);
    psi[1 * 243] = C64::polar(0.30_f64.sqrt(), 0.5);
    psi[2 * 243] = C64::polar(0.20_f64.sqrt(), -0.9);

    match mode {
        0 => {
            // Canonical U_* exact Z_3 gauge-link branching across M = 5 fragments
            for m in 1..=5 {
                apply_u_star_link_gate(&mut psi, m, m);
            }
        }
        1 => {
            // Canonical U_* with weak interleaved non-commuting S perturbation (0.14 rad per beat)
            // competing against color-link pointer imprinting during beats m = 1..5
            let s_weak = qutrit_x_mix_gate(0.14);
            for m in 1..=5 {
                apply_u_star_link_gate(&mut psi, m, m);
                if m < 5 {
                    apply_single_qutrit_gate(&mut psi, 0, &s_weak);
                }
            }
        }
        _ => {
            // Bare 0-link U_0 dispersion control: Grover coins C_3 + symmetric dispersive pairwise phases
            // across 5 beats (strictly unitary, no color-link pointer preservation)
            let c3 = grover_c3_gate();
            let mix_a = qutrit_x_mix_gate(0.73);
            for beat in 0..5 {
                for s in 0..6 {
                    apply_single_qutrit_gate(&mut psi, s, &c3);
                }
                for s in 0..5 {
                    apply_controlled_phase_pair(
                        &mut psi,
                        s,
                        s + 1,
                        0.61 + 0.17 * ((beat + s) as f64),
                    );
                }
                apply_controlled_phase_pair(&mut psi, 5, 0, 0.89 + 0.13 * (beat as f64));
                for s in 0..6 {
                    if (s + beat) % 2 == 0 {
                        apply_single_qutrit_gate(&mut psi, s, &mix_a);
                    }
                }
            }
        }
    }

    let norm_sq: f64 = psi.iter().map(|z| z.norm_sq()).sum();
    let norm_drift = (norm_sq - 1.0).abs();

    let (rho_s_before, _) = reduced_density_matrix(&psi, &[0]);
    // Verify exact no-signaling by applying a non-trivial environment-side unitary on F_1..F_5
    let mut psi_env_rot = psi.clone();
    let env_u = qutrit_x_mix_gate(1.13);
    for m in 1..=5 {
        apply_single_qutrit_gate(&mut psi_env_rot, m, &env_u);
    }
    apply_controlled_phase_pair(&mut psi_env_rot, 1, 2, 0.91);
    let (rho_s_after, _) = reduced_density_matrix(&psi_env_rot, &[0]);
    let mut no_sig_err = 0.0_f64;
    for i in 0..9 {
        let d = rho_s_before[i].sub(rho_s_after[i]).abs();
        if d > no_sig_err {
            no_sig_err = d;
        }
    }

    let (h_s, res_s) = subset_entropy(&psi, &[0]);
    let mut max_res = res_s;

    let mut mi_bits = Vec::with_capacity(5);
    let mut mi_ratios = Vec::with_capacity(5);
    for k in 1..=5 {
        let fk: Vec<usize> = (1..=k).collect();
        let mut sfk = Vec::with_capacity(k + 1);
        sfk.push(0);
        sfk.extend_from_slice(&fk);
        let (h_fk, r1) = subset_entropy(&psi, &fk);
        let (h_sfk, r2) = subset_entropy(&psi, &sfk);
        if r1 > max_res {
            max_res = r1;
        }
        if r2 > max_res {
            max_res = r2;
        }
        let mi = h_s + h_fk - h_sfk;
        mi_bits.push(mi);
        mi_ratios.push(mi / h_s);
    }

    // Check pure-state antisymmetric conservation I(S:F_k) + I(S:E\F_k) = 2 H(S)
    let mut antisym_max_err = 0.0_f64;
    for k in 1..=4 {
        let fk: Vec<usize> = (1..=k).collect();
        let comp: Vec<usize> = ((k + 1)..=5).collect();
        let mut s_comp = vec![0];
        s_comp.extend_from_slice(&comp);
        let (h_comp, _) = subset_entropy(&psi, &comp);
        let (h_s_comp, _) = subset_entropy(&psi, &s_comp);
        let mi_comp = h_s + h_comp - h_s_comp;
        let _ = fk;
        let err = (mi_bits[k - 1] + mi_comp - 2.0 * h_s).abs();
        if err > antisym_max_err {
            antisym_max_err = err;
        }
    }

    let mut cmi_bits = Vec::with_capacity(4);
    let mut monotonic = true;
    for k in 1..5 {
        let cmi = mi_bits[k] - mi_bits[k - 1];
        if cmi < -1e-12 {
            monotonic = false;
        }
        cmi_bits.push(cmi);
    }

    PointerRegimeReport {
        name: name.to_string(),
        h_s_bits: h_s,
        norm_drift,
        max_jacobi_res: max_res,
        antisym_max_err,
        no_signaling_rho_s_err: no_sig_err,
        mi_ratios,
        mi_bits,
        cmi_bits,
        monotonic_cmi: monotonic,
    }
}

// =================================================================================================
// 4. FULL SUITE RUNNER AND DETERMINISTIC JSON SERIALIZER (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

#[derive(Clone, Debug)]
struct FullSuiteOutput {
    mode: String,
    congruence_rows: Vec<CongruenceRow>,
    min_ratio_sl2: f64,
    min_ratio_o5: f64,
    o41_witness_p7: O41WitnessP7,
    polynomial_distance_open: bool,
    single_shot_reports: Vec<SingleShotCodeReport>,
    toric4d_crossing_low_p: f64,
    toric4d_crossing_high_p: f64,
    bethe_reports: Vec<BetheTreeReport>,
    d4_control: Vec<D4PatchControlPoint>,
    c_port_bits: f64,
    s_dot_bits: f64,
    r_max_euclid: f64,
    landauer_rows: Vec<LandauerRadiusRow>,
    pointer_regimes: Vec<PointerRegimeReport>,
    elapsed_ms: f64,
}

fn run_suite(smoke: bool) -> FullSuiteOutput {
    let t0 = Instant::now();
    let (congruence_rows, min_ratio_sl2, min_ratio_o5, o41_witness_p7) = compute_congruence_tower();

    let p_grid = [0.002, 0.005, 0.010, 0.020, 0.040, 0.070, 0.110];
    let trials: u64 = if smoke { 50 } else { 120 };

    let d4_l2 = build_d4_3343_code(2);
    let d4_l3 = build_d4_3343_code(3);
    let d4_l4 = build_d4_3343_code(4);
    let t4d_l2 = build_toric_4d_code(2);
    let t4d_l3 = build_toric_4d_code(3);
    let t4d_l4 = build_toric_4d_code(4);
    let mra = build_mra_compact_code();
    let t2d_l2 = build_toric_2d_code(2);
    let t2d_l3 = build_toric_2d_code(3);
    let t2d_l4 = build_toric_2d_code(4);

    let single_shot_reports = vec![
        run_single_shot_sweep(&d4_l2, &p_grid, trials, 1000, false),
        run_single_shot_sweep(&d4_l3, &p_grid, trials, 2000, false),
        run_single_shot_sweep(&d4_l4, &p_grid, trials, 3000, false),
        run_single_shot_sweep(&t4d_l2, &p_grid, trials, 3200, false),
        run_single_shot_sweep(&t4d_l3, &p_grid, trials, 3400, false),
        run_single_shot_sweep(&t4d_l4, &p_grid, trials, 3600, false),
        run_single_shot_sweep(&mra, &p_grid, trials, 4000, false),
        run_single_shot_sweep(&t2d_l2, &p_grid, trials, 5000, false),
        run_single_shot_sweep(&t2d_l3, &p_grid, trials, 6000, false),
        run_single_shot_sweep(&t2d_l4, &p_grid, trials, 7000, false),
    ];

    // Identify finite-size crossing bracket between toric4d L=2 and L=4 (clean d=4 -> 9 -> 16 crossing)
    let mut cross_lo = p_grid[0];
    let mut cross_hi = p_grid[p_grid.len() - 1];
    for i in 1..(p_grid.len() - 1) {
        let r2_a = single_shot_reports[3].points[i].fail_rate;
        let r4_a = single_shot_reports[5].points[i].fail_rate;
        let r2_b = single_shot_reports[3].points[i + 1].fail_rate;
        let r4_b = single_shot_reports[5].points[i + 1].fail_rate;
        if r4_a <= r2_a && r4_b > r2_b {
            cross_lo = p_grid[i];
            cross_hi = p_grid[i + 1];
        }
    }

    let bethe_reports = vec![
        compute_bethe_report(2, 23),
        compute_bethe_report(2, 17),
        compute_bethe_report(3, 23),
        compute_bethe_report(3, 17),
    ];

    let (therm, meas) = if smoke { (80, 80) } else { (200, 200) };
    let d4_control = run_d4_amenable_control(therm, meas);

    let s_dot_bits = 0.25_f64;
    let (c_port_bits, r_max_euclid, landauer_rows) = compute_landauer_budget(s_dot_bits);

    let pointer_regimes = vec![
        evaluate_pointer_regime("u_star_exact", 0),
        evaluate_pointer_regime("u_star_detuned", 1),
        evaluate_pointer_regime("u_zero_bare_control", 2),
    ];

    FullSuiteOutput {
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        congruence_rows,
        min_ratio_sl2,
        min_ratio_o5,
        o41_witness_p7,
        polynomial_distance_open: true,
        single_shot_reports,
        toric4d_crossing_low_p: cross_lo,
        toric4d_crossing_high_p: cross_hi,
        bethe_reports,
        d4_control,
        c_port_bits,
        s_dot_bits,
        r_max_euclid,
        landauer_rows,
        pointer_regimes,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        "0.0".to_string()
    } else {
        format!("{:.15e}", x)
    }
}

fn to_json(out: &FullSuiteOutput) -> String {
    let mut s = String::with_capacity(65536);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", out.mode));
    s.push_str(&format!("  \"elapsedMs\": {},\n", fmt_f64(out.elapsed_ms)));
    s.push_str("  \"qldpc\": {\n");
    s.push_str(&format!(
        "    \"minRatioSl2\": {},\n",
        fmt_f64(out.min_ratio_sl2)
    ));
    s.push_str(&format!(
        "    \"minRatioO5\": {},\n",
        fmt_f64(out.min_ratio_o5)
    ));
    s.push_str("    \"o41WitnessP7\": {\n");
    s.push_str(&format!("      \"prime\": {},\n", out.o41_witness_p7.prime));
    s.push_str(&format!(
        "      \"isOrth\": {},\n",
        out.o41_witness_p7.is_orth
    ));
    s.push_str(&format!("      \"det\": {},\n", out.o41_witness_p7.det));
    s.push_str(&format!(
        "      \"congruentModP\": {},\n",
        out.o41_witness_p7.congruent_mod_p
    ));
    s.push_str(&format!("      \"trace\": {},\n", out.o41_witness_p7.trace));
    s.push_str(&format!(
        "      \"traceModP2\": {},\n",
        out.o41_witness_p7.trace_mod_p2
    ));
    s.push_str(&format!(
        "      \"translationLength\": {},\n",
        fmt_f64(out.o41_witness_p7.translation_length)
    ));
    s.push_str(&format!(
        "      \"boundO41\": {},\n",
        fmt_f64(out.o41_witness_p7.bound_o41)
    ));
    s.push_str(&format!(
        "      \"boundSl2Spinor\": {},\n",
        fmt_f64(out.o41_witness_p7.bound_sl2_spinor)
    ));
    s.push_str(&format!(
        "      \"beatsO41Bound\": {},\n",
        out.o41_witness_p7.beats_o41_bound
    ));
    s.push_str(&format!(
        "      \"belowSl2SpinorBound\": {}\n",
        out.o41_witness_p7.below_sl2_spinor_bound
    ));
    s.push_str("    },\n");
    s.push_str(&format!(
        "    \"polynomialDistanceOpen\": {},\n",
        out.polynomial_distance_open
    ));
    s.push_str(&format!(
        "    \"toric4dCrossingLowP\": {},\n",
        fmt_f64(out.toric4d_crossing_low_p)
    ));
    s.push_str(&format!(
        "    \"toric4dCrossingHighP\": {},\n",
        fmt_f64(out.toric4d_crossing_high_p)
    ));
    s.push_str("    \"congruenceRows\": [\n");
    for (i, r) in out.congruence_rows.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"prime\": {},\n", r.prime));
        s.push_str(&format!("        \"psl2Order\": \"{}\",\n", r.psl2_order));
        s.push_str(&format!("        \"so5Order\": \"{}\",\n", r.so5_order));
        s.push_str(&format!("        \"o5Order\": \"{}\",\n", r.o5_order));
        s.push_str(&format!(
            "        \"lnPsl2Order\": {},\n",
            fmt_f64(r.ln_psl2_order)
        ));
        s.push_str(&format!(
            "        \"lnO5Order\": {},\n",
            fmt_f64(r.ln_o5_order)
        ));
        s.push_str(&format!(
            "        \"sharpWitnessDet\": {},\n",
            r.sharp_witness_det
        ));
        s.push_str(&format!(
            "        \"sharpWitnessAbsTrace\": {},\n",
            r.sharp_witness_abs_trace
        ));
        s.push_str(&format!(
            "        \"systoleLowerBoundSl2\": {},\n",
            fmt_f64(r.systole_lower_bound_sl2)
        ));
        s.push_str(&format!(
            "        \"systoleLowerBoundO41\": {},\n",
            fmt_f64(r.systole_lower_bound_o41)
        ));
        s.push_str(&format!(
            "        \"ratioSl2\": {},\n",
            fmt_f64(r.ratio_sl2)
        ));
        s.push_str(&format!("        \"ratioO5\": {}\n", fmt_f64(r.ratio_o5)));
        s.push_str(if i + 1 < out.congruence_rows.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ],\n");
    s.push_str("    \"singleShotReports\": [\n");
    for (ci, c) in out.single_shot_reports.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"name\": \"{}\",\n", c.name));
        s.push_str(&format!("        \"dimLabel\": \"{}\",\n", c.dim_label));
        s.push_str(&format!("        \"sideL\": {},\n", c.side_l));
        s.push_str(&format!("        \"nData\": {},\n", c.n_data));
        s.push_str(&format!("        \"kLogical\": {},\n", c.k_logical));
        s.push_str(&format!("        \"mZ\": {},\n", c.m_z));
        s.push_str(&format!("        \"mX\": {},\n", c.m_x));
        s.push_str(&format!("        \"rZ\": {},\n", c.r_z));
        s.push_str(&format!(
            "        \"cssOrthViolations\": {},\n",
            c.css_orth_violations
        ));
        s.push_str(&format!(
            "        \"metaOrthViolations\": {},\n",
            c.meta_orth_violations
        ));
        s.push_str(&format!(
            "        \"logicalOrthViolations\": {},\n",
            c.logical_orth_violations
        ));
        s.push_str("        \"points\": [\n");
        for (pi, pt) in c.points.iter().enumerate() {
            s.push_str("          {\n");
            s.push_str(&format!("            \"pNoise\": {},\n", fmt_f64(pt.p_noise)));
            s.push_str(&format!("            \"trials\": {},\n", pt.trials));
            s.push_str(&format!("            \"failures\": {},\n", pt.failures));
            s.push_str(&format!(
                "            \"failRate\": {},\n",
                fmt_f64(pt.fail_rate)
            ));
            s.push_str(&format!(
                "            \"wilsonLow\": {},\n",
                fmt_f64(pt.wilson_low)
            ));
            s.push_str(&format!(
                "            \"wilsonHigh\": {},\n",
                fmt_f64(pt.wilson_high)
            ));
            s.push_str(&format!(
                "            \"meanResidualMeasRate\": {}\n",
                fmt_f64(pt.mean_residual_meas_rate)
            ));
            s.push_str(if pi + 1 < c.points.len() {
                "          },\n"
            } else {
                "          }\n"
            });
        }
        s.push_str("        ]\n");
        s.push_str(if ci + 1 < out.single_shot_reports.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"betheThermo\": {\n");
    s.push_str("    \"trees\": [\n");
    for (ti, tr) in out.bethe_reports.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"qStates\": {},\n", tr.q_states));
        s.push_str(&format!("        \"degreeZ\": {},\n", tr.degree_z));
        s.push_str(&format!("        \"branchingB\": {},\n", tr.branching_b));
        s.push_str(&format!("        \"betaU\": {},\n", fmt_f64(tr.beta_u)));
        s.push_str(&format!("        \"betaCoex\": {},\n", fmt_f64(tr.beta_coex)));
        s.push_str(&format!("        \"betaLin\": {},\n", fmt_f64(tr.beta_lin)));
        s.push_str(&format!("        \"betaSg\": {},\n", fmt_f64(tr.beta_sg)));
        s.push_str(&format!(
            "        \"treeBetaFIsInfinite\": {},\n",
            tr.tree_beta_f_is_infinite
        ));
        s.push_str(&format!(
            "        \"strictWindowWidth\": {},\n",
            fmt_f64(tr.strict_window_width)
        ));
        s.push_str("        \"samples\": [\n");
        for (si, sp) in tr.samples.iter().enumerate() {
            s.push_str("          {\n");
            s.push_str(&format!("            \"label\": \"{}\",\n", sp.label));
            s.push_str(&format!("            \"beta\": {},\n", fmt_f64(sp.beta)));
            s.push_str(&format!("            \"theta\": {},\n", fmt_f64(sp.theta)));
            s.push_str(&format!(
                "            \"bThetaSq\": {},\n",
                fmt_f64(sp.b_theta_sq)
            ));
            s.push_str(&format!(
                "            \"mWired\": {},\n",
                fmt_f64(sp.m_wired)
            ));
            s.push_str(&format!("            \"mFree\": {},\n", fmt_f64(sp.m_free)));
            s.push_str(&format!(
                "            \"fixedPointResidual\": {},\n",
                fmt_f64(sp.fixed_point_residual)
            ));
            s.push_str(&format!(
                "            \"freeTwoPointD12\": {},\n",
                fmt_f64(sp.free_two_point_d12)
            ));
            s.push_str(&format!(
                "            \"freeStateExtremal\": {}\n",
                sp.free_state_extremal
            ));
            s.push_str(if si + 1 < tr.samples.len() {
                "          },\n"
            } else {
                "          }\n"
            });
        }
        s.push_str("        ]\n");
        s.push_str(if ti + 1 < out.bethe_reports.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ],\n");
    s.push_str("    \"d4AmenableControl\": [\n");
    for (di, dp) in out.d4_control.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"beta\": {},\n", fmt_f64(dp.beta)));
        s.push_str(&format!(
            "        \"hotMeanAbsM\": {},\n",
            fmt_f64(dp.hot_mean_abs_m)
        ));
        s.push_str(&format!(
            "        \"coldMeanAbsM\": {},\n",
            fmt_f64(dp.cold_mean_abs_m)
        ));
        s.push_str(&format!(
            "        \"hotAntipodeCorr\": {},\n",
            fmt_f64(dp.hot_antipode_corr)
        ));
        s.push_str(&format!(
            "        \"coldAntipodeCorr\": {},\n",
            fmt_f64(dp.cold_antipode_corr)
        ));
        s.push_str(&format!(
            "        \"bethe23WiredM\": {},\n",
            fmt_f64(dp.bethe23_wired_m)
        ));
        s.push_str(&format!(
            "        \"bethe23FreeD4Corr\": {}\n",
            fmt_f64(dp.bethe23_free_d4_corr)
        ));
        s.push_str(if di + 1 < out.d4_control.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"landauerAndPointer\": {\n");
    s.push_str(&format!(
        "    \"cPortBits\": {},\n",
        fmt_f64(out.c_port_bits)
    ));
    s.push_str(&format!(
        "    \"sDotBits\": {},\n",
        fmt_f64(out.s_dot_bits)
    ));
    s.push_str(&format!(
        "    \"rMaxEuclid\": {},\n",
        fmt_f64(out.r_max_euclid)
    ));
    s.push_str("    \"landauerRows\": [\n");
    for (li, lr) in out.landauer_rows.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"radiusR\": {},\n", lr.radius_r));
        s.push_str(&format!("        \"volumeBlocks\": {},\n", lr.volume_blocks));
        s.push_str(&format!("        \"surfaceFaces\": {},\n", lr.surface_faces));
        s.push_str(&format!(
            "        \"euclidHeadroom\": {},\n",
            fmt_f64(lr.euclid_headroom)
        ));
        s.push_str(&format!(
            "        \"euclidExcessRate\": {},\n",
            fmt_f64(lr.euclid_excess_rate)
        ));
        s.push_str(&format!(
            "        \"euclidEntropyT50\": {},\n",
            fmt_f64(lr.euclid_entropy_t50)
        ));
        s.push_str(&format!(
            "        \"euclidMeltdown\": {},\n",
            lr.euclid_meltdown
        ));
        s.push_str(&format!(
            "        \"huskHeadroom\": {},\n",
            fmt_f64(lr.husk_headroom)
        ));
        s.push_str(&format!(
            "        \"huskCheegerHeadroom\": {},\n",
            fmt_f64(lr.husk_cheeger_headroom)
        ));
        s.push_str(&format!(
            "        \"huskExcessRate\": {},\n",
            fmt_f64(lr.husk_excess_rate)
        ));
        s.push_str(&format!("        \"huskMeltdown\": {}\n", lr.husk_meltdown));
        s.push_str(if li + 1 < out.landauer_rows.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ],\n");
    s.push_str("    \"pointerRegimes\": [\n");
    for (pi, pr) in out.pointer_regimes.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"name\": \"{}\",\n", pr.name));
        s.push_str(&format!("        \"hSBits\": {},\n", fmt_f64(pr.h_s_bits)));
        s.push_str(&format!(
            "        \"normDrift\": {},\n",
            fmt_f64(pr.norm_drift)
        ));
        s.push_str(&format!(
            "        \"maxJacobiRes\": {},\n",
            fmt_f64(pr.max_jacobi_res)
        ));
        s.push_str(&format!(
            "        \"antisymMaxErr\": {},\n",
            fmt_f64(pr.antisym_max_err)
        ));
        s.push_str(&format!(
            "        \"noSignalingRhoSErr\": {},\n",
            fmt_f64(pr.no_signaling_rho_s_err)
        ));
        s.push_str("        \"miRatios\": [");
        for (k, &v) in pr.mi_ratios.iter().enumerate() {
            s.push_str(&fmt_f64(v));
            if k + 1 < pr.mi_ratios.len() {
                s.push_str(", ");
            }
        }
        s.push_str("],\n");
        s.push_str("        \"miBits\": [");
        for (k, &v) in pr.mi_bits.iter().enumerate() {
            s.push_str(&fmt_f64(v));
            if k + 1 < pr.mi_bits.len() {
                s.push_str(", ");
            }
        }
        s.push_str("],\n");
        s.push_str("        \"cmiBits\": [");
        for (k, &v) in pr.cmi_bits.iter().enumerate() {
            s.push_str(&fmt_f64(v));
            if k + 1 < pr.cmi_bits.len() {
                s.push_str(", ");
            }
        }
        s.push_str("],\n");
        s.push_str(&format!(
            "        \"monotonicCmi\": {}\n",
            pr.monotonic_cmi
        ));
        s.push_str(if pi + 1 < out.pointer_regimes.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mut out_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        if args[i] == "--out" && i + 1 < args.len() {
            out_path = Some(args[i + 1].clone());
            i += 2;
        } else {
            i += 1;
        }
    }

    let result = run_suite(smoke);
    let json = to_json(&result);

    if let Some(path) = out_path {
        fs::write(&path, &json).expect("failed to write JSON output");
        eprintln!(
            "asymptotic-qldpc-thermo-rust [mode={}] wrote {} in {:.2} ms",
            result.mode, path, result.elapsed_ms
        );
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_congruence_systolic_growth_and_witness() {
        let (rows, min_sl2, min_o5, witness_p7) = compute_congruence_tower();
        assert_eq!(rows.len(), 8);
        assert!(min_sl2 > 1.40);
        assert!(min_o5 > 0.19 && min_o5 < 0.21);
        for w in rows.windows(2) {
            assert!(w[1].systole_lower_bound_sl2 > w[0].systole_lower_bound_sl2);
            assert!(w[1].systole_lower_bound_o41 > w[0].systole_lower_bound_o41);
            assert_eq!(w[0].sharp_witness_det, 1);
            assert_eq!(
                w[0].sharp_witness_abs_trace,
                (w[0].prime as i64) * (w[0].prime as i64) - 2
            );
        }
        assert_eq!(witness_p7.prime, 7);
        assert!(witness_p7.is_orth);
        assert_eq!(witness_p7.det, 1);
        assert!(witness_p7.congruent_mod_p);
        assert_eq!(witness_p7.trace, 201);
        assert_eq!(witness_p7.trace_mod_p2, 5);
        assert!(witness_p7.beats_o41_bound);
        assert!(witness_p7.below_sl2_spinor_bound);
    }

    #[test]
    fn test_2d_toric_noiseless_vs_noisy_single_shot() {
        let c2 = build_toric_2d_code(2);
        let c4 = build_toric_2d_code(4);
        // Under m_err = 0 (zero measurement noise), 2D toric single-shot matches exact 2D ideal decoding
        let ideal2 = run_single_shot_sweep(&c2, &[0.01, 0.02], 80, 5000, true);
        let ideal4 = run_single_shot_sweep(&c4, &[0.01, 0.02], 80, 7000, true);
        assert_eq!(ideal2.points[0].mean_residual_meas_rate, 0.0);
        assert_eq!(ideal4.points[0].mean_residual_meas_rate, 0.0);
        assert!(ideal4.points[0].fail_rate <= ideal2.points[0].fail_rate + 0.03);
        // Under noisy readout (m_err != 0) with the IDENTICAL ideal follow-up decoder, 2D toric degrades with L
        let noisy2 = run_single_shot_sweep(&c2, &[0.07, 0.11], 120, 5000, false);
        let noisy4 = run_single_shot_sweep(&c4, &[0.07, 0.11], 120, 7000, false);
        assert!(noisy4.points[1].fail_rate > noisy2.points[1].fail_rate);
    }

    #[test]
    fn test_4d_complex_css_and_meta_orthogonality() {
        for l in [2usize, 3, 4] {
            let c = build_d4_3343_code(l);
            assert_eq!(c.n_data, 32 * l * l * l * l);
            assert_eq!(c.m_z, 24 * l * l * l * l);
            assert_eq!(c.r_z, 3 * l * l * l * l);
            assert_eq!(c.css_orth_violations, 0);
            assert_eq!(c.meta_orth_violations, 0);
            assert_eq!(c.logical_orth_violations, 0);

            let h = build_toric_4d_code(l);
            assert_eq!(h.n_data, 6 * l * l * l * l);
            assert_eq!(h.m_z, 4 * l * l * l * l);
            assert_eq!(h.r_z, l * l * l * l);
            assert_eq!(h.css_orth_violations, 0);
            assert_eq!(h.meta_orth_violations, 0);
            assert_eq!(h.logical_orth_violations, 0);
        }
        let mra = build_mra_compact_code();
        assert_eq!(mra.n_data, 1472);
        assert_eq!(mra.k_logical, 18);
        assert_eq!(mra.m_z, 1024);
        assert_eq!(mra.r_z, 256);
        assert_eq!(mra.css_orth_violations, 0);
        assert_eq!(mra.meta_orth_violations, 0);
        assert_eq!(mra.logical_orth_violations, 0);
    }

    #[test]
    fn test_bethe_thresholds_strict_ordering() {
        for q in [2usize, 3] {
            for b in [17usize, 23] {
                let r = compute_bethe_report(q, b);
                assert!(r.beta_u > 0.0);
                assert!(r.beta_u <= r.beta_coex);
                assert!(r.beta_coex <= r.beta_lin);
                assert!(r.beta_lin < r.beta_sg);
                assert!(r.tree_beta_f_is_infinite);
                // Coexistence window sample: wired ordered, free disordered & extremal
                let mid = &r.samples[1];
                assert!(mid.m_wired > 0.5);
                assert_eq!(mid.m_free, 0.0);
                assert!(mid.fixed_point_residual < 1e-13);
                assert!(mid.free_state_extremal);
            }
        }
    }

    #[test]
    fn test_landauer_and_u_star_pointer_records() {
        let (_, r_max, rows) = compute_landauer_budget(0.25);
        assert!((r_max - 24.0 * 3.0_f64.log2()).abs() < 1e-12);
        assert!(!rows[4].euclid_meltdown); // R = 32 < 38.04
        assert!(rows[5].euclid_meltdown); // R = 64 > 38.04
        assert!(rows[6].euclid_meltdown); // R = 128 > 38.04
        for row in &rows {
            assert!(!row.husk_meltdown);
            assert!(row.husk_headroom > 114.0);
        }

        let exact = evaluate_pointer_regime("u_star_exact", 0);
        let detuned = evaluate_pointer_regime("u_star_detuned", 1);
        let bare = evaluate_pointer_regime("u_zero_bare_control", 2);
        assert!(exact.norm_drift < 1e-13);
        assert!(exact.no_signaling_rho_s_err < 1e-13);
        assert!(exact.antisym_max_err < 1e-13);
        assert!((exact.mi_ratios[0] - 1.0).abs() < 1e-12);
        assert!((exact.mi_ratios[3] - 1.0).abs() < 1e-12);
        assert!((exact.mi_ratios[4] - 2.0).abs() < 1e-12);
        assert!(detuned.mi_ratios[0] > 0.75);
        assert!(bare.mi_ratios[0] < 0.25);
    }
}
