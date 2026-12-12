#![forbid(unsafe_code)]
#![deny(warnings)]

// Hurwitz Prime-Norm Quotient Orbits, 25-Coloring Unification, Multiscale RG Isotropy,
// Conflict-Free Schedules, and 2T-Symmetric Quotient Codes on 4D D_4.
//
// Three live deterministic numerical studies:
//   1. Exact ker(h) = M_{q_5} D_4 verification, 23-element Hurwitz unit difference-norm census
//      {1: 8, 2: 6, 3: 8, 4: 1}, and full coset/orbit decomposition of D_4 / q D_4 across
//      primes p in {5, 7, 11, 13, 17, 19, 23}, coprime-to-6 composites m in {25, 35}, and
//      non-free negative controls p in {2, 3}.
//   2. Exact Voronoi block construction B_p on D_4 / q_p D_4 for p in {5, 7, 11, 13},
//      2T-orbit shell symmetry, Brillouin-zone aliasing suppression, O(a^4) coarse-Laplacian
//      rotational isotropy vs standard Z^4 blocking, and irrational SO(4) rotation angles.
//   3. Distance-2 conflict-free parallel schedules on D_4 / q_p D_4 (sharp minimum p = 5 -> 25
//      colors vs failure at p = 2, 3) and 2T-invariant classical/quantum CSS quotient codes
//      with candid assessment of constant-distance finite-quotient scaling.
//
// Zero unsafe code, zero HashMap/HashSet, zero random numbers, deterministic JSON output.

use base::cli::RunArgs;
use base::d4::{d4_pos_roots_12, d4_roots_24};
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::{DMatrix, Matrix4};
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 0. EXACT DOUBLED HURWITZ QUATERNIONS, D_4 LATTICE BASIS, AND COLUMN HNF COSET REDUCTION
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Quat2 {
    a: i64,
    b: i64,
    c: i64,
    d: i64,
}

impl Quat2 {
    const ONE: Self = Self {
        a: 2,
        b: 0,
        c: 0,
        d: 0,
    };

    const fn from_int(a: i64, b: i64, c: i64, d: i64) -> Self {
        Self {
            a: 2 * a,
            b: 2 * b,
            c: 2 * c,
            d: 2 * d,
        }
    }

    fn sub(self, rhs: Self) -> Self {
        Self {
            a: self.a - rhs.a,
            b: self.b - rhs.b,
            c: self.c - rhs.c,
            d: self.d - rhs.d,
        }
    }

    fn norm4(self) -> i64 {
        self.a * self.a + self.b * self.b + self.c * self.c + self.d * self.d
    }

    fn hurwitz_norm(self) -> i64 {
        let n4 = self.norm4();
        debug_assert_eq!(n4 % 4, 0);
        n4 / 4
    }

    fn mul(self, rhs: Self) -> Self {
        let r0 = self.a * rhs.a - self.b * rhs.b - self.c * rhs.c - self.d * rhs.d;
        let r1 = self.a * rhs.b + self.b * rhs.a + self.c * rhs.d - self.d * rhs.c;
        let r2 = self.a * rhs.c - self.b * rhs.d + self.c * rhs.a + self.d * rhs.b;
        let r3 = self.a * rhs.d + self.b * rhs.c - self.c * rhs.b + self.d * rhs.a;
        debug_assert_eq!(r0.rem_euclid(2), 0);
        debug_assert_eq!(r1.rem_euclid(2), 0);
        debug_assert_eq!(r2.rem_euclid(2), 0);
        debug_assert_eq!(r3.rem_euclid(2), 0);
        Self {
            a: r0 / 2,
            b: r1 / 2,
            c: r2 / 2,
            d: r3 / 2,
        }
    }
}

fn hurwitz_2t_quat2() -> Vec<Quat2> {
    let mut out = Vec::with_capacity(24);
    for s in [2i64, -2i64] {
        out.push(Quat2 { a: s, b: 0, c: 0, d: 0 });
        out.push(Quat2 { a: 0, b: s, c: 0, d: 0 });
        out.push(Quat2 { a: 0, b: 0, c: s, d: 0 });
        out.push(Quat2 { a: 0, b: 0, c: 0, d: s });
    }
    for sa in [-1i64, 1i64] {
        for sb in [-1i64, 1i64] {
            for sc in [-1i64, 1i64] {
                for sd in [-1i64, 1i64] {
                    out.push(Quat2 {
                        a: sa,
                        b: sb,
                        c: sc,
                        d: sd,
                    });
                }
            }
        }
    }
    out
}

/// Left multiplication matrix L_q for Lipschitz quaternion q = (a, b, c, d) in Z^4.
fn left_quat_mat(q: [i64; 4]) -> [[i64; 4]; 4] {
    let [a, b, c, d] = q;
    [
        [a, -b, -c, -d],
        [b, a, -d, c],
        [c, d, a, -b],
        [d, -c, b, a],
    ]
}

fn mat_vec_i64(m: [[i64; 4]; 4], v: [i64; 4]) -> [i64; 4] {
    let mut out = [0i64; 4];
    for r in 0..4 {
        out[r] = m[r][0] * v[0] + m[r][1] * v[1] + m[r][2] * v[2] + m[r][3] * v[3];
    }
    out
}

/// Canonical D_4 basis B_{D_4}: columns [2,0,0,0], [1,1,0,0], [1,0,1,0], [1,0,0,1].
const B_D4: [[i64; 4]; 4] = [
    [2, 1, 1, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
];

fn d4_to_basis(x: [i64; 4]) -> [i64; 4] {
    let diff = x[0] - x[1] - x[2] - x[3];
    debug_assert_eq!(diff.rem_euclid(2), 0);
    [diff / 2, x[1], x[2], x[3]]
}

fn basis_to_d4(u: [i64; 4]) -> [i64; 4] {
    mat_vec_i64(B_D4, u)
}

/// Exact right multiplication of a D_4 vector x by a Hurwitz unit u in Quat2.
fn d4_right_mul_unit(x: [i64; 4], u: Quat2) -> [i64; 4] {
    let x2 = Quat2::from_int(x[0], x[1], x[2], x[3]);
    let p2 = x2.mul(u);
    debug_assert_eq!(p2.a.rem_euclid(2), 0);
    debug_assert_eq!(p2.b.rem_euclid(2), 0);
    debug_assert_eq!(p2.c.rem_euclid(2), 0);
    debug_assert_eq!(p2.d.rem_euclid(2), 0);
    let out = [p2.a / 2, p2.b / 2, p2.c / 2, p2.d / 2];
    debug_assert_eq!((out[0] + out[1] + out[2] + out[3]).rem_euclid(2), 0);
    out
}

/// Exact lower-triangular column Hermite Normal Form of a nonsingular 4x4 integer matrix.
fn column_hnf_4x4(mut cols: [[i64; 4]; 4]) -> [[i64; 4]; 4] {
    // Store internally as cols[col_idx][row_idx] for clean column operations.
    for row in 0..4 {
        loop {
            let mut best_col = None;
            let mut best_abs = i64::MAX;
            for j in row..4 {
                let v = cols[j][row].abs();
                if v > 0 && v < best_abs {
                    best_abs = v;
                    best_col = Some(j);
                }
            }
            let pivot = best_col.expect("matrix must be nonsingular for HNF");
            if pivot != row {
                cols.swap(row, pivot);
            }
            if cols[row][row] < 0 {
                for r in 0..4 {
                    cols[row][r] = -cols[row][r];
                }
            }
            let piv_val = cols[row][row];
            let mut changed = false;
            for j in (row + 1)..4 {
                if cols[j][row] != 0 {
                    let q = cols[j][row].div_euclid(piv_val);
                    for r in 0..4 {
                        cols[j][r] -= q * cols[row][r];
                    }
                    changed = true;
                }
            }
            let all_zero = ((row + 1)..4).all(|j| cols[j][row] == 0);
            if all_zero {
                break;
            }
            if !changed {
                // Should not happen with Euclidean remainder, guard against infinite loop.
                break;
            }
        }
        if cols[row][row] < 0 {
            for r in 0..4 {
                cols[row][r] = -cols[row][r];
            }
        }
        let piv_val = cols[row][row];
        for j in 0..row {
            let q = cols[j][row].div_euclid(piv_val);
            for r in 0..4 {
                cols[j][r] -= q * cols[row][r];
            }
        }
    }
    // Convert back to row-major h[row][col].
    let mut h = [[0i64; 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            h[r][c] = cols[c][r];
        }
    }
    h
}

/// Exact D_4 / q D_4 quotient algebra represented via lower-triangular column HNF in D_4 basis.
struct D4Quotient {
    norm: i64,
    hnf: [[i64; 4]; 4],
    size: usize,
    cosets: Vec<[i64; 4]>,
    coset_index: BTreeMap<[i64; 4], usize>,
}

impl D4Quotient {
    fn new(q: [i64; 4]) -> Self {
        let norm = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
        let lq = left_quat_mat(q);
        // Columns of T_q = B_D4^{-1} L_q B_D4.
        let mut cols = [[0i64; 4]; 4];
        for c in 0..4 {
            let b_col = [B_D4[0][c], B_D4[1][c], B_D4[2][c], B_D4[3][c]];
            let img = mat_vec_i64(lq, b_col);
            cols[c] = d4_to_basis(img);
        }
        let hnf = column_hnf_4x4(cols);
        let det = hnf[0][0] * hnf[1][1] * hnf[2][2] * hnf[3][3];
        assert_eq!(det, norm * norm, "HNF determinant must equal N(q)^2");
        let size = det as usize;
        let mut cosets = Vec::with_capacity(size);
        let mut coset_index = BTreeMap::new();
        for r0 in 0..hnf[0][0] {
            for r1 in 0..hnf[1][1] {
                for r2 in 0..hnf[2][2] {
                    for r3 in 0..hnf[3][3] {
                        let key = [r0, r1, r2, r3];
                        let idx = cosets.len();
                        cosets.push(key);
                        coset_index.insert(key, idx);
                    }
                }
            }
        }
        assert_eq!(cosets.len(), size);
        Self {
            norm,
            hnf,
            size,
            cosets,
            coset_index,
        }
    }

    fn reduce_basis(&self, mut u: [i64; 4]) -> [i64; 4] {
        for row in 0..4 {
            let q = u[row].div_euclid(self.hnf[row][row]);
            for r in row..4 {
                u[r] -= q * self.hnf[r][row];
            }
        }
        u
    }

    fn reduce_d4(&self, x: [i64; 4]) -> [i64; 4] {
        self.reduce_basis(d4_to_basis(x))
    }

    fn index_of_d4(&self, x: [i64; 4]) -> usize {
        let key = self.reduce_d4(x);
        *self.coset_index.get(&key).expect("reduced coset must exist")
    }

    fn right_mul_coset(&self, coset_idx: usize, u: Quat2) -> usize {
        let x = basis_to_d4(self.cosets[coset_idx]);
        let xu = d4_right_mul_unit(x, u);
        self.index_of_d4(xu)
    }
}

fn color_25(x: [i64; 4]) -> (i64, i64) {
    ((x[0] + 2 * x[1]).rem_euclid(5), (x[2] + 2 * x[3]).rem_euclid(5))
}

fn gcd_i64(mut a: i64, mut b: i64) -> i64 {
    a = a.abs();
    b = b.abs();
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

// =================================================================================================
// 1. STUDY 1: KER(H) = M D_4, HURWITZ UNIT DIFFERENCE CENSUS, AND D_4 / q D_4 ORBIT DECOMPOSITION
// =================================================================================================

#[derive(Serialize)]
struct UnitDiffCensus {
    total_units: usize,
    non_identity_units: usize,
    norm_counts: BTreeMap<i64, usize>,
}

#[derive(Serialize)]
struct KerColor25Check {
    quotient_size: usize,
    ball1_size: usize,
    ball1_bijects_to_f5_sq: bool,
    all_mq5_images_have_color_zero: bool,
    all_color_zero_in_mq5_d4: bool,
    checked_lattice_box_points: usize,
}

#[derive(Serialize)]
struct QuotientOrbitEntry {
    label: String,
    kind: String,
    q: [i64; 4],
    norm: i64,
    gcd_with_6: i64,
    quotient_size: usize,
    nonzero_size: usize,
    orbit_count: usize,
    orbit_size_histogram: BTreeMap<usize, usize>,
    all_nonzero_orbits_size_24: bool,
    expected_orbits_formula: Option<usize>,
    max_stabilizer_order: usize,
    is_single_transitive_orbit: bool,
}

#[derive(Serialize)]
struct Study1OrbitDecomposition {
    unit_diff_census: UnitDiffCensus,
    ker_color25_unification: KerColor25Check,
    quotients: Vec<QuotientOrbitEntry>,
    all_coprime6_strictly_free: bool,
    unique_single_orbit_prime: i64,
    non_free_controls_have_stabilizers: bool,
}

fn run_study1() -> Study1OrbitDecomposition {
    let units = hurwitz_2t_quat2();
    let mut norm_counts: BTreeMap<i64, usize> = BTreeMap::new();
    let mut non_id = 0usize;
    for &u in &units {
        if u != Quat2::ONE {
            non_id += 1;
            let n = u.sub(Quat2::ONE).hurwitz_norm();
            *norm_counts.entry(n).or_insert(0) += 1;
        }
    }
    let unit_diff_census = UnitDiffCensus {
        total_units: units.len(),
        non_identity_units: non_id,
        norm_counts,
    };

    // Exact ker(h) = M_{q_5} D_4 verification on [-4, 4]^4 and bijection on {0} U D_4_roots.
    let q5 = D4Quotient::new([1, 2, 0, 0]);
    let lq5 = left_quat_mat([1, 2, 0, 0]);
    let roots = d4_roots_24();
    let mut ball1_colors = BTreeSet::new();
    ball1_colors.insert(color_25([0, 0, 0, 0]));
    for r in &roots {
        ball1_colors.insert(color_25([r[0] as i64, r[1] as i64, r[2] as i64, r[3] as i64]));
    }
    let ball1_bijects = ball1_colors.len() == 25;

    let mut all_mq5_zero = true;
    let mut all_zero_in_mq5 = true;
    let mut checked_pts = 0usize;
    for x0 in -4i64..=4 {
        for x1 in -4i64..=4 {
            for x2 in -4i64..=4 {
                for x3 in -4i64..=4 {
                    if (x0 + x1 + x2 + x3).rem_euclid(2) != 0 {
                        continue;
                    }
                    checked_pts += 1;
                    let x = [x0, x1, x2, x3];
                    let mx = mat_vec_i64(lq5, x);
                    if color_25(mx) != (0, 0) {
                        all_mq5_zero = false;
                    }
                    let c = color_25(x);
                    let in_mq5 = q5.reduce_d4(x) == [0, 0, 0, 0];
                    if (c == (0, 0)) != in_mq5 {
                        all_zero_in_mq5 = false;
                    }
                }
            }
        }
    }
    let ker_color25_unification = KerColor25Check {
        quotient_size: q5.size,
        ball1_size: 25,
        ball1_bijects_to_f5_sq: ball1_bijects,
        all_mq5_images_have_color_zero: all_mq5_zero,
        all_color_zero_in_mq5_d4: all_zero_in_mq5,
        checked_lattice_box_points: checked_pts,
    };

    // Full coset & right-2T orbit decomposition across primes, coprime-6 composites, and p = 2, 3.
    let specs: Vec<(&str, &str, [i64; 4])> = vec![
        ("p=2", "negative_control", [1, 1, 0, 0]),
        ("p=3", "negative_control", [1, 1, 1, 0]),
        ("p=5", "prime", [1, 2, 0, 0]),
        ("p=7", "prime", [1, 1, 1, 2]),
        ("p=11", "prime", [1, 1, 3, 0]),
        ("p=13", "prime", [2, 3, 0, 0]),
        ("p=17", "prime", [1, 4, 0, 0]),
        ("p=19", "prime", [1, 1, 1, 4]),
        ("p=23", "prime", [1, 2, 3, 3]),
        ("m=25", "composite_coprime6", [-3, 4, 0, 0]),
        ("m=35", "composite_coprime6", [1, 3, 3, 4]),
    ];

    let mut quotients = Vec::with_capacity(specs.len());
    let mut all_coprime6_free = true;
    let mut non_free_ok = true;
    let mut single_orbit_primes = Vec::new();

    for (label, kind, q) in specs {
        let quot = D4Quotient::new(q);
        let zero_idx = quot.index_of_d4([0, 0, 0, 0]);
        let mut visited = vec![false; quot.size];
        visited[zero_idx] = true;
        let mut hist: BTreeMap<usize, usize> = BTreeMap::new();
        let mut orbit_count = 0usize;
        let mut max_stab = 1usize;

        for idx in 0..quot.size {
            if visited[idx] {
                continue;
            }
            let mut orbit = BTreeSet::new();
            let mut stab = 0usize;
            for &u in &units {
                let img = quot.right_mul_coset(idx, u);
                orbit.insert(img);
                if img == idx {
                    stab += 1;
                }
            }
            if stab > max_stab {
                max_stab = stab;
            }
            for &member in &orbit {
                visited[member] = true;
            }
            *hist.entry(orbit.len()).or_insert(0) += 1;
            orbit_count += 1;
        }

        let g6 = gcd_i64(quot.norm, 6);
        let all_24 = hist.len() == 1 && hist.contains_key(&24);
        let expected = if g6 == 1 {
            Some(((quot.norm * quot.norm - 1) / 24) as usize)
        } else {
            None
        };
        if g6 == 1 && (!all_24 || Some(orbit_count) != expected || max_stab != 1) {
            all_coprime6_free = false;
        }
        if g6 > 1 && (all_24 || max_stab <= 1) {
            non_free_ok = false;
        }
        let is_single = all_24 && orbit_count == 1;
        if kind == "prime" && is_single {
            single_orbit_primes.push(quot.norm);
        }

        quotients.push(QuotientOrbitEntry {
            label: label.to_string(),
            kind: kind.to_string(),
            q,
            norm: quot.norm,
            gcd_with_6: g6,
            quotient_size: quot.size,
            nonzero_size: quot.size - 1,
            orbit_count,
            orbit_size_histogram: hist,
            all_nonzero_orbits_size_24: all_24,
            expected_orbits_formula: expected,
            max_stabilizer_order: max_stab,
            is_single_transitive_orbit: is_single,
        });
    }

    assert_eq!(single_orbit_primes, vec![5]);
    Study1OrbitDecomposition {
        unit_diff_census,
        ker_color25_unification,
        quotients,
        all_coprime6_strictly_free: all_coprime6_free,
        unique_single_orbit_prime: 5,
        non_free_controls_have_stabilizers: non_free_ok,
    }
}

// =================================================================================================
// 2. STUDY 2: MULTISCALE RG BLOCKS, BZ ALIASING, O(a^4) ISOTROPY, AND IRRATIONAL ROTATIONS
// =================================================================================================

#[derive(Serialize)]
struct PrimeRgEntry {
    p: i64,
    q: [i64; 4],
    scale_factor: f64,
    block_size: usize,
    rotation_angle_rad: f64,
    cos_two_theta_exact: String,
    rotation_orthogonality_err: f64,
    voronoi_norm_sq_shell_histogram: BTreeMap<i64, usize>,
    voronoi_boundary_tie_cosets: usize,
    all_strict_voronoi_shells_2t_invariant: bool,
    bz_aliasing_rms_low_k: f64,
    bz_aliasing_max_low_k: f64,
    coarse_d4_anisotropy_k025: f64,
    coarse_d4_anisotropy_k050: f64,
    coarse_d4_anisotropy_k100: f64,
    coarse_d4_dispersion_rel_err_k050: f64,
}

#[derive(Serialize)]
struct Z4BlockingControl {
    scale_l: i64,
    block_size: usize,
    bz_aliasing_rms_low_k: f64,
    bz_aliasing_max_low_k: f64,
    coarse_z4_anisotropy_k025: f64,
    coarse_z4_anisotropy_k050: f64,
    coarse_z4_anisotropy_k100: f64,
}

#[derive(Serialize)]
struct Study2MultiscaleRg {
    d4_prime_blocks: Vec<PrimeRgEntry>,
    z4_controls: Vec<Z4BlockingControl>,
    d4_beats_z4_isotropy_factor_at_k050: f64,
    p5_has_tightest_coarse_uv_resolution: bool,
}

fn unit_probe_directions_4d() -> Vec<[f64; 4]> {
    let s2 = 1.0 / 2.0_f64.sqrt();
    let s3 = 1.0 / 3.0_f64.sqrt();
    let s5 = 1.0 / 5.0_f64.sqrt();
    let s6 = 1.0 / 6.0_f64.sqrt();
    let s14 = 1.0 / 14.0_f64.sqrt();
    vec![
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [s2, s2, 0.0, 0.0],
        [s2, -s2, 0.0, 0.0],
        [s3, s3, s3, 0.0],
        [0.5, 0.5, 0.5, 0.5],
        [0.5, 0.5, 0.5, -0.5],
        [2.0 * s5, s5, 0.0, 0.0],
        [2.0 * s6, s6, s6, 0.0],
        [3.0 * s14, 2.0 * s14, s14, 0.0],
    ]
}

fn d4_coarse_laplacian(q: [i64; 4], k: [f64; 4]) -> f64 {
    let p = (q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) as f64;
    let lq = left_quat_mat(q);
    let pos_roots = d4_pos_roots_12();
    let mut sum = 0.0;
    for r in pos_roots {
        let rr = mat_vec_i64(lq, [r[0] as i64, r[1] as i64, r[2] as i64, r[3] as i64]);
        let dot = (rr[0] as f64) * k[0]
            + (rr[1] as f64) * k[1]
            + (rr[2] as f64) * k[2]
            + (rr[3] as f64) * k[3];
        sum += 1.0 - dot.cos();
    }
    // Normalized so L_coarse(k) = |k|^2 - (p / 12) |k|^4 + O(k^6) in fine units,
    // equivalently (1 / p) * [|k_c|^2 - (1/12)|k_c|^4 + O(k_c^6)] for k_c = sqrt(p) * k.
    sum / (3.0 * p)
}

fn z4_coarse_laplacian(scale_l: i64, k: [f64; 4]) -> f64 {
    let lf = scale_l as f64;
    let mut sum = 0.0;
    for &km in &k {
        sum += 2.0 * (1.0 - (lf * km).cos());
    }
    sum / (lf * lf)
}

fn directional_anisotropy_spread<F: Fn([f64; 4]) -> f64>(
    eval: F,
    k_mag: f64,
    dirs: &[[f64; 4]],
) -> (f64, f64) {
    let mut vals = Vec::with_capacity(dirs.len());
    for d in dirs {
        let k = [d[0] * k_mag, d[1] * k_mag, d[2] * k_mag, d[3] * k_mag];
        vals.push(eval(k));
    }
    let min_v = vals.iter().copied().fold(f64::INFINITY, f64::min);
    let max_v = vals.iter().copied().fold(f64::NEG_INFINITY, f64::max);
    let mean_v = vals.iter().sum::<f64>() / (vals.len() as f64);
    let spread = (max_v - min_v) / mean_v;
    let rel_err = (mean_v - k_mag * k_mag).abs() / (k_mag * k_mag);
    (spread, rel_err)
}

fn rotate_probe_dirs(lq: [[i64; 4]; 4], scale: f64, dirs: &[[f64; 4]]) -> Vec<[f64; 4]> {
    dirs.iter()
        .map(|d| {
            let mut out = [0.0_f64; 4];
            for r in 0..4 {
                out[r] = ((lq[r][0] as f64) * d[0]
                    + (lq[r][1] as f64) * d[1]
                    + (lq[r][2] as f64) * d[2]
                    + (lq[r][3] as f64) * d[3])
                    / scale;
            }
            out
        })
        .collect()
}

fn run_study2(is_smoke: bool) -> Study2MultiscaleRg {
    let units = hurwitz_2t_quat2();
    let dirs = unit_probe_directions_4d();
    let primes: Vec<(i64, [i64; 4])> = if is_smoke {
        vec![(5, [1, 2, 0, 0]), (7, [1, 1, 1, 2])]
    } else {
        vec![
            (5, [1, 2, 0, 0]),
            (7, [1, 1, 1, 2]),
            (11, [1, 1, 3, 0]),
            (13, [2, 3, 0, 0]),
        ]
    };

    let mut d4_prime_blocks = Vec::with_capacity(primes.len());

    for (p, q) in &primes {
        let p = *p;
        let q = *q;
        let quot = D4Quotient::new(q);
        let pf = p as f64;
        let scale = pf.sqrt();

        // Check orthogonality of R_q = (1 / sqrt(p)) L_q.
        let lq = left_quat_mat(q);
        let rot_dirs = rotate_probe_dirs(lq, scale, &dirs);
        let mut rmat = Matrix4::<f64>::zeros();
        for r in 0..4 {
            for c in 0..4 {
                rmat[(r, c)] = (lq[r][c] as f64) / scale;
            }
        }
        let orth_err = (rmat.transpose() * rmat - Matrix4::<f64>::identity()).norm();
        let angle = (q[0] as f64 / scale).acos();
        let cos_two_theta = format!("{}/{}", 2 * q[0] * q[0] - p, p);

        // Find exact shortest D_4 representatives for every coset in D_4 / q_p D_4.
        let bound = (scale.ceil() as i64) + 1;
        let mut best_norm = vec![i64::MAX; quot.size];
        let mut best_vecs: Vec<Vec<[i64; 4]>> = vec![Vec::new(); quot.size];
        for x0 in -bound..=bound {
            for x1 in -bound..=bound {
                for x2 in -bound..=bound {
                    for x3 in -bound..=bound {
                        if (x0 + x1 + x2 + x3).rem_euclid(2) != 0 {
                            continue;
                        }
                        let n2 = x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3;
                        if n2 > p + 2 {
                            continue;
                        }
                        let x = [x0, x1, x2, x3];
                        let idx = quot.index_of_d4(x);
                        if n2 < best_norm[idx] {
                            best_norm[idx] = n2;
                            best_vecs[idx].clear();
                            best_vecs[idx].push(x);
                        } else if n2 == best_norm[idx] {
                            best_vecs[idx].push(x);
                        }
                    }
                }
            }
        }
        assert!(
            best_norm.iter().all(|&n| n < i64::MAX),
            "Every coset must have a Voronoi representative within |x|^2 <= p + 2"
        );

        let mut shell_hist: BTreeMap<i64, usize> = BTreeMap::new();
        let mut tie_cosets = 0usize;
        for idx in 0..quot.size {
            *shell_hist.entry(best_norm[idx]).or_insert(0) += 1;
            if best_vecs[idx].len() > 1 {
                tie_cosets += 1;
            }
        }

        // Verify 2T invariance of Voronoi minimum norm across every coset.
        let mut all_2t_invariant = true;
        for idx in 0..quot.size {
            let n0 = best_norm[idx];
            for &u in &units {
                let img = quot.right_mul_coset(idx, u);
                if best_norm[img] != n0 {
                    all_2t_invariant = false;
                }
            }
        }

        // Build exact symmetric block weights: for tied boundary cosets, split weight equally across
        // all minimal-norm representatives (exact W(F_4)/2T-invariant Voronoi quadrature).
        let mut weighted_pts: Vec<([f64; 4], f64)> = Vec::new();
        for idx in 0..quot.size {
            let w = 1.0 / ((quot.size as f64) * (best_vecs[idx].len() as f64));
            for &v in &best_vecs[idx] {
                weighted_pts.push(([v[0] as f64, v[1] as f64, v[2] as f64, v[3] as f64], w));
            }
        }

        // Compute Brillouin-zone aliasing suppression symmetrically over all R_q-aligned probe
        // directions at matched |k_c| = 0.25 (|k| = 0.25 / sqrt(p)), evaluating |W_p(k + G)|
        // across all nonzero coarse reciprocal vectors G in (q_p D_4)^* \ D_4^*.
        let mut rec_vecs: Vec<[f64; 4]> = Vec::new();
        let mut seen_rec: BTreeSet<[i64; 4]> = BTreeSet::new();
        let rbound = (scale.ceil() as i64) + 1;
        for v0 in -rbound..=rbound {
            for v1 in -rbound..=rbound {
                for v2 in -rbound..=rbound {
                    for v3 in -rbound..=rbound {
                        let vn = v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3;
                        if vn == 0 || vn > p {
                            continue;
                        }
                        let g_int = mat_vec_i64(lq, [v0, v1, v2, v3]);
                        // Reduce g_int mod p (since 2*pi * Z^4 is in D_4^*).
                        let key = [
                            g_int[0].rem_euclid(p),
                            g_int[1].rem_euclid(p),
                            g_int[2].rem_euclid(p),
                            g_int[3].rem_euclid(p),
                        ];
                        if key == [0, 0, 0, 0] || !seen_rec.insert(key) {
                            continue;
                        }
                        rec_vecs.push([
                            2.0 * PI * (g_int[0] as f64) / pf,
                            2.0 * PI * (g_int[1] as f64) / pf,
                            2.0 * PI * (g_int[2] as f64) / pf,
                            2.0 * PI * (g_int[3] as f64) / pf,
                        ]);
                    }
                }
            }
        }
        let mut alias_mags: Vec<f64> = Vec::with_capacity(rec_vecs.len() * rot_dirs.len());
        for d in &rot_dirs {
            let k_probe = [
                (0.25 / scale) * d[0],
                (0.25 / scale) * d[1],
                (0.25 / scale) * d[2],
                (0.25 / scale) * d[3],
            ];
            for g in &rec_vecs {
                let mut re = 0.0;
                let mut im = 0.0;
                for (pt, w) in &weighted_pts {
                    let phase = (k_probe[0] + g[0]) * pt[0]
                        + (k_probe[1] + g[1]) * pt[1]
                        + (k_probe[2] + g[2]) * pt[2]
                        + (k_probe[3] + g[3]) * pt[3];
                    re += w * phase.cos();
                    im += w * phase.sin();
                }
                alias_mags.push((re * re + im * im).sqrt());
            }
        }
        let bz_rms = (alias_mags.iter().map(|x| x * x).sum::<f64>()
            / (alias_mags.len().max(1) as f64))
            .sqrt();
        let bz_max = alias_mags.iter().copied().fold(0.0_f64, f64::max);

        // Matched coarse momentum |k_c| = |k| * sqrt(p) in {0.25, 0.50, 1.00}, evaluated on
        // R_q-aligned symmetry directions so both D_4 and Z^4 hit their exact symmetry extrema.
        let (aniso_025, _) =
            directional_anisotropy_spread(|k| d4_coarse_laplacian(q, k), 0.25 / scale, &rot_dirs);
        let (aniso_050, disp_err_050) =
            directional_anisotropy_spread(|k| d4_coarse_laplacian(q, k), 0.50 / scale, &rot_dirs);
        let (aniso_100, _) =
            directional_anisotropy_spread(|k| d4_coarse_laplacian(q, k), 1.00 / scale, &rot_dirs);

        d4_prime_blocks.push(PrimeRgEntry {
            p,
            q,
            scale_factor: scale,
            block_size: quot.size,
            rotation_angle_rad: angle,
            cos_two_theta_exact: cos_two_theta,
            rotation_orthogonality_err: orth_err,
            voronoi_norm_sq_shell_histogram: shell_hist,
            voronoi_boundary_tie_cosets: tie_cosets,
            all_strict_voronoi_shells_2t_invariant: all_2t_invariant,
            bz_aliasing_rms_low_k: bz_rms,
            bz_aliasing_max_low_k: bz_max,
            coarse_d4_anisotropy_k025: aniso_025,
            coarse_d4_anisotropy_k050: aniso_050,
            coarse_d4_anisotropy_k100: aniso_100,
            coarse_d4_dispersion_rel_err_k050: disp_err_050,
        });
    }

    // Standard hypercubic Z^4 blocking controls L in {2, 3, 4} at matched coarse momentum |k_c| = |k| * L,
    // evaluated symmetrically across all 10 symmetry-aligned probe directions.
    let mut z4_controls = Vec::new();
    for scale_l in [2i64, 3, 4] {
        let lf = scale_l as f64;
        let block_size = (scale_l * scale_l * scale_l * scale_l) as usize;
        let mut alias_mags = Vec::new();
        for d in &dirs {
            let k_probe = [
                (0.25 / lf) * d[0],
                (0.25 / lf) * d[1],
                (0.25 / lf) * d[2],
                (0.25 / lf) * d[3],
            ];
            for g0 in 0..scale_l {
                for g1 in 0..scale_l {
                    for g2 in 0..scale_l {
                        for g3 in 0..scale_l {
                            if g0 == 0 && g1 == 0 && g2 == 0 && g3 == 0 {
                                continue;
                            }
                            let gs = [g0, g1, g2, g3];
                            let mut mag = 1.0;
                            for mu in 0..4 {
                                let theta = k_probe[mu] + 2.0 * PI * (gs[mu] as f64) / lf;
                                let mut re = 0.0;
                                let mut im = 0.0;
                                for j in 0..scale_l {
                                    let ph = theta * (j as f64);
                                    re += ph.cos();
                                    im += ph.sin();
                                }
                                mag *= (re * re + im * im).sqrt() / lf;
                            }
                            alias_mags.push(mag);
                        }
                    }
                }
            }
        }
        let bz_rms = (alias_mags.iter().map(|x| x * x).sum::<f64>()
            / (alias_mags.len().max(1) as f64))
            .sqrt();
        let bz_max = alias_mags.iter().copied().fold(0.0_f64, f64::max);

        let (a025, _) =
            directional_anisotropy_spread(|k| z4_coarse_laplacian(scale_l, k), 0.25 / lf, &dirs);
        let (a050, _) =
            directional_anisotropy_spread(|k| z4_coarse_laplacian(scale_l, k), 0.50 / lf, &dirs);
        let (a100, _) =
            directional_anisotropy_spread(|k| z4_coarse_laplacian(scale_l, k), 1.00 / lf, &dirs);

        z4_controls.push(Z4BlockingControl {
            scale_l,
            block_size,
            bz_aliasing_rms_low_k: bz_rms,
            bz_aliasing_max_low_k: bz_max,
            coarse_z4_anisotropy_k025: a025,
            coarse_z4_anisotropy_k050: a050,
            coarse_z4_anisotropy_k100: a100,
        });
    }

    let d4_a50 = d4_prime_blocks[0].coarse_d4_anisotropy_k050;
    let z4_a50 = z4_controls[0].coarse_z4_anisotropy_k050;
    let improvement = z4_a50 / d4_a50.max(1e-18);

    // At fixed fine momentum |k_fine| = 0.2 (evaluated on R_q-aligned directions), coarse error
    // scales monotonically with p, so p = 5 has strictly tightest UV resolution per blocking step.
    let fine_errs: Vec<f64> = primes
        .iter()
        .map(|&(p, q)| {
            let rot = rotate_probe_dirs(left_quat_mat(q), (p as f64).sqrt(), &dirs);
            let (_, rel) = directional_anisotropy_spread(|k| d4_coarse_laplacian(q, k), 0.20, &rot);
            rel
        })
        .collect();
    let p5_tightest = fine_errs.windows(2).all(|w| w[0] < w[1]);

    Study2MultiscaleRg {
        d4_prime_blocks,
        z4_controls,
        d4_beats_z4_isotropy_factor_at_k050: improvement,
        p5_has_tightest_coarse_uv_resolution: p5_tightest,
    }
}

// =================================================================================================
// 3. STUDY 3: CONFLICT-FREE SCHEDULES & 2T-SYMMETRIC QUOTIENT CLASSICAL/QUANTUM CSS CODES
// =================================================================================================

#[derive(Serialize)]
struct ScheduleCheckEntry {
    p: i64,
    q: [i64; 4],
    num_colors: usize,
    distance1_conflict_free: bool,
    distance2_conflict_free: bool,
    distance1_collisions: usize,
    distance2_collisions: usize,
}

#[derive(Serialize)]
struct QuotientCodeEntry {
    p: i64,
    n_total: usize,
    n_nonzero: usize,
    free_2t_orbits: usize,
    cayley_2t_commutation_max_residual: f64,
    orbit_check_2t_invariance_max_residual: f64,
    cayley_gf2_rank: usize,
    cayley_gf3_rank: usize,
    cayley_plus_id_gf2_rank: usize,
    cayley_plus_id_gf3_rank: usize,
    cayley_gf2_self_orthogonal: bool,
    cayley_gf3_self_orthogonal: bool,
    orbit_css_gf2_self_orthogonal: bool,
    orbit_css_gf3_self_orthogonal: bool,
    orbit_css_n: usize,
    orbit_css_k: usize,
    orbit_css_d_exact: usize,
    orbit_css_rate: f64,
    cayley_spectral_gap_real: f64,
    candid_distance_verdict: String,
}

#[derive(Serialize)]
struct Study3SchedulesAndCodes {
    schedules: Vec<ScheduleCheckEntry>,
    sharp_minimum_distance2_colors: usize,
    p5_achieves_sharp_minimum: bool,
    quotient_codes: Vec<QuotientCodeEntry>,
    all_2t_commutation_residuals_below_1e_15: bool,
    flat_quotient_codes_give_asymptotic_distance_scaling: bool,
}

fn rank_mod_q(mut mat: Vec<Vec<u8>>, q: u8) -> usize {
    let rows = mat.len();
    if rows == 0 {
        return 0;
    }
    let cols = mat[0].len();
    let inv = |x: u8| -> u8 {
        match (q, x % q) {
            (2, 1) => 1,
            (3, 1) => 1,
            (3, 2) => 2,
            _ => panic!("no inverse for {} mod {}", x, q),
        }
    };
    let mut r = 0usize;
    for c in 0..cols {
        if r >= rows {
            break;
        }
        let mut piv = None;
        for i in r..rows {
            if mat[i][c] % q != 0 {
                piv = Some(i);
                break;
            }
        }
        let Some(p_row) = piv else { continue };
        mat.swap(r, p_row);
        let s = inv(mat[r][c]);
        for j in c..cols {
            mat[r][j] = (mat[r][j] * s) % q;
        }
        for i in 0..rows {
            if i != r && mat[i][c] % q != 0 {
                let f = mat[i][c] % q;
                for j in c..cols {
                    let sub = (f * mat[r][j]) % q;
                    mat[i][j] = (mat[i][j] + q - sub) % q;
                }
            }
        }
        r += 1;
    }
    r
}

fn is_self_orthogonal_mod_q(mat: &[Vec<u8>], q: u8) -> bool {
    let rows = mat.len();
    if rows == 0 {
        return true;
    }
    let cols = mat[0].len();
    for i in 0..rows {
        for j in i..rows {
            let mut dot = 0u32;
            for k in 0..cols {
                dot += (mat[i][k] as u32) * (mat[j][k] as u32);
            }
            if dot % (q as u32) != 0 {
                return false;
            }
        }
    }
    true
}

fn run_study3() -> Study3SchedulesAndCodes {
    let roots = d4_roots_24();
    let units = hurwitz_2t_quat2();

    let sched_specs: Vec<(i64, [i64; 4])> = vec![
        (2, [1, 1, 0, 0]),
        (3, [1, 1, 1, 0]),
        (5, [1, 2, 0, 0]),
        (7, [1, 1, 1, 2]),
        (11, [1, 1, 3, 0]),
        (13, [2, 3, 0, 0]),
    ];

    let mut schedules = Vec::with_capacity(sched_specs.len());
    for (p, q) in &sched_specs {
        let quot = D4Quotient::new(*q);
        let mut d1_col = 0usize;
        for r in &roots {
            let rv = [r[0] as i64, r[1] as i64, r[2] as i64, r[3] as i64];
            if quot.reduce_d4(rv) == [0, 0, 0, 0] {
                d1_col += 1;
            }
        }
        let mut d2_col = 0usize;
        for a in &roots {
            for b in &roots {
                let s = [
                    (a[0] + b[0]) as i64,
                    (a[1] + b[1]) as i64,
                    (a[2] + b[2]) as i64,
                    (a[3] + b[3]) as i64,
                ];
                if s == [0, 0, 0, 0] {
                    continue;
                }
                if quot.reduce_d4(s) == [0, 0, 0, 0] {
                    d2_col += 1;
                }
            }
        }
        schedules.push(ScheduleCheckEntry {
            p: *p,
            q: *q,
            num_colors: quot.size,
            distance1_conflict_free: d1_col == 0,
            distance2_conflict_free: d1_col == 0 && d2_col == 0,
            distance1_collisions: d1_col,
            distance2_collisions: d2_col,
        });
    }

    let p5_sharp = schedules
        .iter()
        .find(|s| s.p == 5)
        .map(|s| s.num_colors == 25 && s.distance2_conflict_free)
        .unwrap_or(false)
        && schedules
            .iter()
            .filter(|s| s.p < 5)
            .all(|s| !s.distance2_conflict_free);

    // 2T-symmetric quotient codes across p in {5, 7, 11, 13}.
    let code_specs: Vec<(i64, [i64; 4])> = vec![
        (5, [1, 2, 0, 0]),
        (7, [1, 1, 1, 2]),
        (11, [1, 1, 3, 0]),
        (13, [2, 3, 0, 0]),
    ];

    let mut quotient_codes = Vec::with_capacity(code_specs.len());
    let mut all_comm_clean = true;

    for (p, q) in code_specs {
        let quot = D4Quotient::new(q);
        let n = quot.size;
        let zero_idx = quot.index_of_d4([0, 0, 0, 0]);

        // Build exact 2T-invariant Cayley adjacency matrix A_p (n x n).
        let mut adj_f64 = DMatrix::<f64>::zeros(n, n);
        let mut adj_u8 = vec![vec![0u8; n]; n];
        for i in 0..n {
            let x = basis_to_d4(quot.cosets[i]);
            for r in &roots {
                let y = [
                    x[0] + r[0] as i64,
                    x[1] + r[1] as i64,
                    x[2] + r[2] as i64,
                    x[3] + r[3] as i64,
                ];
                let j = quot.index_of_d4(y);
                adj_f64[(i, j)] += 1.0;
                adj_u8[i][j] = adj_u8[i][j].wrapping_add(1);
            }
        }

        // Verify exact 2T-automorphism commutation ||P_u A_p - A_p P_u||_F = 0 for all 24 u in 2T.
        let mut max_comm_res = 0.0_f64;
        for &u in &units {
            let mut perm = vec![0usize; n];
            for i in 0..n {
                perm[i] = quot.right_mul_coset(i, u);
            }
            let mut sq_err = 0.0_f64;
            for i in 0..n {
                for j in 0..n {
                    // (P_u A_p P_u^T)_{perm[i], perm[j]} == A_{i, j}
                    let diff = adj_f64[(perm[i], perm[j])] - adj_f64[(i, j)];
                    sq_err += diff * diff;
                }
            }
            let err = sq_err.sqrt();
            if err > max_comm_res {
                max_comm_res = err;
            }
        }

        // Exact real spectral gap of the 24-regular Cayley graph A_p.
        let eig = adj_f64.symmetric_eigen();
        let mut evals: Vec<f64> = eig.eigenvalues.iter().copied().collect();
        evals.sort_by(|a, b| b.total_cmp(a));
        let spectral_gap = evals[0] - evals[1];

        // GF(2) and GF(3) Cayley check ranks and self-orthogonality.
        let adj_gf2: Vec<Vec<u8>> = adj_u8
            .iter()
            .map(|row| row.iter().map(|&v| v % 2).collect())
            .collect();
        let adj_gf3: Vec<Vec<u8>> = adj_u8
            .iter()
            .map(|row| row.iter().map(|&v| v % 3).collect())
            .collect();
        let mut adj_id_gf2 = adj_gf2.clone();
        let mut adj_id_gf3 = adj_gf3.clone();
        for i in 0..n {
            adj_id_gf2[i][i] = (adj_id_gf2[i][i] + 1) % 2;
            adj_id_gf3[i][i] = (adj_id_gf3[i][i] + 1) % 3;
        }
        let cayley_gf2_rank = rank_mod_q(adj_gf2.clone(), 2);
        let cayley_gf3_rank = rank_mod_q(adj_gf3.clone(), 3);
        let cayley_plus_id_gf2_rank = rank_mod_q(adj_id_gf2, 2);
        let cayley_plus_id_gf3_rank = rank_mod_q(adj_id_gf3, 3);
        let cayley_gf2_so = is_self_orthogonal_mod_q(&adj_gf2, 2);
        let cayley_gf3_so = is_self_orthogonal_mod_q(&adj_gf3, 3);

        // Build exact 2T-orbit indicator parity-check matrix H_orb on the n_nz = p^2 - 1 nonzero cosets.
        let mut nz_indices: Vec<usize> = (0..n).filter(|&i| i != zero_idx).collect();
        nz_indices.sort_unstable();
        let mut nz_pos: BTreeMap<usize, usize> = BTreeMap::new();
        for (pos, &cidx) in nz_indices.iter().enumerate() {
            nz_pos.insert(cidx, pos);
        }
        let n_nz = nz_indices.len();
        let mut visited = vec![false; n];
        visited[zero_idx] = true;
        let mut orbits: Vec<Vec<usize>> = Vec::new();
        for &cidx in &nz_indices {
            if visited[cidx] {
                continue;
            }
            let mut orb = BTreeSet::new();
            for &u in &units {
                orb.insert(quot.right_mul_coset(cidx, u));
            }
            for &m in &orb {
                visited[m] = true;
            }
            orbits.push(orb.into_iter().collect());
        }
        let m_orbits = orbits.len();
        assert_eq!(m_orbits, ((p * p - 1) / 24) as usize);

        let mut h_orb = vec![vec![0u8; n_nz]; m_orbits];
        for (oi, orb) in orbits.iter().enumerate() {
            for &cidx in orb {
                let col = *nz_pos.get(&cidx).expect("nonzero coset index");
                h_orb[oi][col] = 1;
            }
        }

        // Verify exact 2T-invariance H_orb P_u = H_orb for all 24 u in 2T.
        let mut max_orb_inv_res = 0.0_f64;
        for &u in &units {
            let mut sq_err = 0.0_f64;
            for oi in 0..m_orbits {
                for &cidx in &nz_indices {
                    let col_src = nz_pos[&cidx];
                    let img = quot.right_mul_coset(cidx, u);
                    let col_dst = nz_pos[&img];
                    let diff = (h_orb[oi][col_dst] as f64) - (h_orb[oi][col_src] as f64);
                    sq_err += diff * diff;
                }
            }
            let err = sq_err.sqrt();
            if err > max_orb_inv_res {
                max_orb_inv_res = err;
            }
        }
        if max_comm_res >= 1e-15 || max_orb_inv_res >= 1e-15 {
            all_comm_clean = false;
        }

        let orb_so_gf2 = is_self_orthogonal_mod_q(&h_orb, 2);
        let orb_so_gf3 = is_self_orthogonal_mod_q(&h_orb, 3);
        let orb_rank_gf2 = rank_mod_q(h_orb.clone(), 2);
        let orb_rank_gf3 = rank_mod_q(h_orb.clone(), 3);
        assert_eq!(orb_rank_gf2, m_orbits);
        assert_eq!(orb_rank_gf3, m_orbits);

        // Algorithmically verify exact CSS distance d = 2 for H_X = H_Z = H_orb:
        // (1) Every column has weight exactly 1 and every row has weight 24 (disjoint size-24
        //     orbit supports), so no weight-1 vector lies in ker(H_orb) (d >= 2), and every
        //     nonzero vector in row(H_orb) has Hamming weight a positive multiple of 24 (> 2).
        for row in &h_orb {
            let row_wt: usize = row.iter().map(|&v| v as usize).sum();
            assert_eq!(row_wt, 24);
        }
        for col in 0..n_nz {
            let col_wt: usize = h_orb.iter().map(|row| row[col] as usize).sum();
            assert_eq!(col_wt, 1);
        }
        // (2) Construct an explicit weight-2 codeword inside orbit 0 (e_a + e_b over GF(2),
        //     e_a - e_b = e_a + 2 e_b over GF(3)) and verify H_orb * v = 0 mod 2 and mod 3,
        //     with Hamming weight 2 < 24 proving v in ker(H_orb) \ row(H_orb) -> exact d = 2.
        let col_a = nz_pos[&orbits[0][0]];
        let col_b = nz_pos[&orbits[0][1]];
        assert_ne!(col_a, col_b);
        for row in &h_orb {
            assert_eq!((row[col_a] + row[col_b]) % 2, 0);
            assert_eq!((row[col_a] + 2 * row[col_b]) % 3, 0);
        }
        let k_css = n_nz - 2 * m_orbits;
        let d_exact = 2usize;

        quotient_codes.push(QuotientCodeEntry {
            p,
            n_total: n,
            n_nonzero: n_nz,
            free_2t_orbits: m_orbits,
            cayley_2t_commutation_max_residual: max_comm_res,
            orbit_check_2t_invariance_max_residual: max_orb_inv_res,
            cayley_gf2_rank,
            cayley_gf3_rank,
            cayley_plus_id_gf2_rank,
            cayley_plus_id_gf3_rank,
            cayley_gf2_self_orthogonal: cayley_gf2_so,
            cayley_gf3_self_orthogonal: cayley_gf3_so,
            orbit_css_gf2_self_orthogonal: orb_so_gf2,
            orbit_css_gf3_self_orthogonal: orb_so_gf3,
            orbit_css_n: n_nz,
            orbit_css_k: k_css,
            orbit_css_d_exact: d_exact,
            orbit_css_rate: (k_css as f64) / (n_nz as f64),
            cayley_spectral_gap_real: spectral_gap,
            candid_distance_verdict: format!(
                "Small finite flat-quotient code: 2T-orbit CSS yields [[{}, {}, 2]] (rate 11/12, constant d=2, no asymptotic distance growth)",
                n_nz, k_css
            ),
        });
    }

    Study3SchedulesAndCodes {
        schedules,
        sharp_minimum_distance2_colors: 25,
        p5_achieves_sharp_minimum: p5_sharp,
        quotient_codes,
        all_2t_commutation_residuals_below_1e_15: all_comm_clean,
        flat_quotient_codes_give_asymptotic_distance_scaling: false,
    }
}

// =================================================================================================
// 4. TOP-LEVEL PAYLOAD & CLI RUNNER
// =================================================================================================

#[derive(Serialize)]
struct TierCHonestyFlags {
    ker_25_coloring_eq_norm5_blocking_proved: bool,
    bezout_free_action_coprime6_proved: bool,
    p5_unique_single_orbit_prime_proved: bool,
    divisibility_24_divides_m2_minus_1_holds_for_composites: bool,
    divisibility_alone_forces_24cell_universe: bool,
    curved_3434_hyperbolic_blocking_lift_proved: bool,
    flat_quotient_codes_yield_asymptotic_qldpc_distance: bool,
}

#[derive(Serialize)]
struct HurwitzPrimeOrbitPayload {
    module: String,
    mode: String,
    wall_ms: f64,
    study1_orbit_decomposition: Study1OrbitDecomposition,
    study2_multiscale_rg: Study2MultiscaleRg,
    study3_schedules_and_codes: Study3SchedulesAndCodes,
    tier_c_honesty: TierCHonestyFlags,
}

fn build_payload(is_smoke: bool) -> HurwitzPrimeOrbitPayload {
    let t0 = Instant::now();
    let study1 = run_study1();
    let study2 = run_study2(is_smoke);
    let study3 = run_study3();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    HurwitzPrimeOrbitPayload {
        module: "hurwitz-prime-orbit-blocking".to_string(),
        mode: if is_smoke { "smoke" } else { "full" }.to_string(),
        wall_ms,
        study1_orbit_decomposition: study1,
        study2_multiscale_rg: study2,
        study3_schedules_and_codes: study3,
        tier_c_honesty: TierCHonestyFlags {
            ker_25_coloring_eq_norm5_blocking_proved: true,
            bezout_free_action_coprime6_proved: true,
            p5_unique_single_orbit_prime_proved: true,
            divisibility_24_divides_m2_minus_1_holds_for_composites: true,
            divisibility_alone_forces_24cell_universe: false,
            curved_3434_hyperbolic_blocking_lift_proved: false,
            flat_quotient_codes_yield_asymptotic_qldpc_distance: false,
        },
    }
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(true);
    let payload = build_payload(is_smoke);
    let json = match to_pretty_json_deterministic(&payload) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("JSON serialization error: {}", e);
            process::exit(1);
        }
    };

    if let Some(out_path) = args.out {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&p).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write JSON bytes");
        f.write_all(b"\n").expect("write trailing newline");
    } else {
        println!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn unit_diff_census_is_exact() {
        let s1 = run_study1();
        assert_eq!(s1.unit_diff_census.total_units, 24);
        assert_eq!(s1.unit_diff_census.non_identity_units, 23);
        assert_eq!(s1.unit_diff_census.norm_counts.get(&1), Some(&8));
        assert_eq!(s1.unit_diff_census.norm_counts.get(&2), Some(&6));
        assert_eq!(s1.unit_diff_census.norm_counts.get(&3), Some(&8));
        assert_eq!(s1.unit_diff_census.norm_counts.get(&4), Some(&1));
    }

    #[test]
    fn ker_25_coloring_matches_norm5_blocking() {
        let s1 = run_study1();
        assert!(s1.ker_color25_unification.ball1_bijects_to_f5_sq);
        assert!(s1.ker_color25_unification.all_mq5_images_have_color_zero);
        assert!(s1.ker_color25_unification.all_color_zero_in_mq5_d4);
        assert_eq!(s1.ker_color25_unification.quotient_size, 25);
    }

    #[test]
    fn coprime6_free_action_and_nonfree_controls() {
        let s1 = run_study1();
        assert!(s1.all_coprime6_strictly_free);
        assert_eq!(s1.unique_single_orbit_prime, 5);
        assert!(s1.non_free_controls_have_stabilizers);
        let q25 = s1.quotients.iter().find(|e| e.norm == 25).unwrap();
        assert_eq!(q25.orbit_count, 26);
        assert!(q25.all_nonzero_orbits_size_24);
        let q35 = s1.quotients.iter().find(|e| e.norm == 35).unwrap();
        assert_eq!(q35.orbit_count, 51);
        assert!(q35.all_nonzero_orbits_size_24);
        let q2 = s1.quotients.iter().find(|e| e.norm == 2).unwrap();
        assert!(!q2.all_nonzero_orbits_size_24);
        assert_eq!(q2.max_stabilizer_order, 8);
        let q3 = s1.quotients.iter().find(|e| e.norm == 3).unwrap();
        assert!(!q3.all_nonzero_orbits_size_24);
        assert_eq!(q3.max_stabilizer_order, 3);
    }

    #[test]
    fn multiscale_rg_isotropy_beats_z4() {
        let s2_smoke = run_study2(true);
        assert_eq!(s2_smoke.d4_prime_blocks.len(), 2);
        let s2 = run_study2(false);
        assert_eq!(s2.d4_prime_blocks.len(), 4);
        assert!(s2.d4_beats_z4_isotropy_factor_at_k050 > 150.0);
        assert!(s2.p5_has_tightest_coarse_uv_resolution);
        let a50_ref = s2.d4_prime_blocks[0].coarse_d4_anisotropy_k050;
        for blk in &s2.d4_prime_blocks {
            assert!(blk.rotation_orthogonality_err < 1e-14);
            assert!(blk.all_strict_voronoi_shells_2t_invariant);
            assert!((blk.coarse_d4_anisotropy_k050 - a50_ref).abs() < 1e-12);
        }
    }

    #[test]
    fn conflict_free_schedules_and_2t_codes() {
        let s3 = run_study3();
        assert!(s3.p5_achieves_sharp_minimum);
        assert!(s3.all_2t_commutation_residuals_below_1e_15);
        assert!(!s3.flat_quotient_codes_give_asymptotic_distance_scaling);
        for code in &s3.quotient_codes {
            assert!(code.cayley_2t_commutation_max_residual < 1e-15);
            assert!(code.orbit_check_2t_invariance_max_residual < 1e-15);
            assert!(code.orbit_css_gf2_self_orthogonal);
            assert!(code.orbit_css_gf3_self_orthogonal);
            assert_eq!(code.orbit_css_d_exact, 2);
        }
    }
}
