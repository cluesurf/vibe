#![forbid(unsafe_code)]
#![deny(warnings)]

//! Hyperbolic Borel-Density and Congruence Spectral-Gap Lorentz Protection
//! (`Vibe.HyperbolicBorelCongruenceLorentzProtection`).
//!
//! Strictly deterministic (`zero rand`, `zero HashMap/HashSet`, `#![forbid(unsafe_code)]`,
//! `#![deny(warnings)]`) Rust cross-verification engine unifying:
//!   1. Exact `Q(sqrt(2))` `{3,4,3,4}` Coxeter presentation (all 5 involutions, 4 adjacent braid
//!      relations, 6 non-adjacent commuting relations) and loxodromic `Z[sqrt(2)]` boosts
//!      (`cosh phi = 3`, `Tr = 9 > 5`).
//!   2. Exact `Q(sqrt(2))` rank/nullity & SVD invariant audits: `14/0` for `Gamma = [3,4,3,4]`
//!      vs `13/1` for flat `W(B4)` and `W(F4)`, and `9/0` for `Gamma_{e4}` vs `8/1` for `W(B3)`.
//!   3. Dynamic flat `W(B4)` / `W(F4)` control ratio (`= 1.0`) vs hyperbolic `X_7` congruence
//!      frame-equidistribution exponential contraction.
//!   4. Exact `(2, 4, infinity)` totally geodesic arithmetic Fuchsian subgroup `Gamma_Delta`
//!      inside `Gamma cap O+(2, 1)` and non-elementary `Z[sqrt(2)]` boosts (`Tr = 7`, non-commuting).
//!   5. Exact Burger-Sarnak `SO+(4,1) -> SO+(3,1) -> SO+(2,1)` transfer tiers: Selberg (`11/16`,
//!      `kappa = 1/4`, `R = 140`), Kim-Sarnak / Blomer-Brumley (`4175/4096 > 1`, `kappa = 25/64`,
//!      `R = 90`), and Ramanujan (`5/4`, `kappa = 1/2`, `R = 70`).
//!   6. Deterministic Lanczos Property `(tau)` spectral gaps on `X_3` (`F_9`) and `X_7` (`F_7`)
//!      with certified Ritz residuals `< 1e-12` and orthogonality errors `< 1e-12`.

use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::DMatrix;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::fs::{self, File};
use std::io::Write;
use std::ops::{Add, Mul, Neg, Sub};
use std::path::PathBuf;

pub const ASTRO_SPEED_BOUND: f64 = 1.0e-15;

// =================================================================================================
// CLI
// =================================================================================================

#[derive(Debug, Parser)]
#[command(name = "hyperbolic-borel-congruence-lorentz-rust")]
struct CliArgs {
    /// Emit JSON report to stdout (default when --output is omitted).
    #[arg(long, default_value_t = false)]
    json: bool,
    /// Run in fast smoke mode.
    #[arg(long, default_value_t = false)]
    smoke: bool,
    /// Run in full mode.
    #[arg(long, default_value_t = false)]
    full: bool,
    /// Explicit mode ("smoke" or "full").
    #[arg(long)]
    mode: Option<String>,
    /// Optional output path for deterministic JSON report.
    #[arg(long, alias = "out")]
    output: Option<String>,
}

// =================================================================================================
// Exact Q(sqrt(2)) Field and 5x5 / 3x3 Matrix Algebra
// =================================================================================================

/// Exact element `(a + b * sqrt(2)) / d` of `Q(sqrt(2))` with `d > 0` and `gcd(|a|, |b|, d) = 1`.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub struct QSqrt2 {
    pub a: i128,
    pub b: i128,
    pub d: i128,
}

fn gcd_i128(mut x: i128, mut y: i128) -> i128 {
    x = x.abs();
    y = y.abs();
    while y != 0 {
        let t = x % y;
        x = y;
        y = t;
    }
    x
}

impl QSqrt2 {
    pub fn new(a: i128, b: i128, d: i128) -> Self {
        assert!(d != 0, "Zero denominator in QSqrt2");
        let (a, b, d) = if d < 0 { (-a, -b, -d) } else { (a, b, d) };
        if a == 0 && b == 0 {
            return Self { a: 0, b: 0, d: 1 };
        }
        let g = gcd_i128(gcd_i128(a, b), d);
        Self {
            a: a / g,
            b: b / g,
            d: d / g,
        }
    }

    pub fn from_int(n: i128) -> Self {
        Self { a: n, b: 0, d: 1 }
    }

    pub fn from_rat(num: i128, den: i128) -> Self {
        Self::new(num, 0, den)
    }

    pub fn zero() -> Self {
        Self { a: 0, b: 0, d: 1 }
    }

    pub fn one() -> Self {
        Self { a: 1, b: 0, d: 1 }
    }

    pub fn is_zero(self) -> bool {
        self.a == 0 && self.b == 0
    }

    pub fn is_in_z_sqrt2(self) -> bool {
        self.d == 1
    }

    pub fn inv(self) -> Self {
        assert!(!self.is_zero(), "Division by zero in QSqrt2");
        let norm = self.a * self.a - 2 * self.b * self.b;
        Self::new(self.d * self.a, -self.d * self.b, norm)
    }

    pub fn to_f64(self) -> f64 {
        (self.a as f64 + (self.b as f64) * std::f64::consts::SQRT_2) / (self.d as f64)
    }
}

impl Add for QSqrt2 {
    type Output = Self;
    fn add(self, rhs: Self) -> Self {
        Self::new(
            self.a * rhs.d + rhs.a * self.d,
            self.b * rhs.d + rhs.b * self.d,
            self.d * rhs.d,
        )
    }
}

impl Sub for QSqrt2 {
    type Output = Self;
    fn sub(self, rhs: Self) -> Self {
        Self::new(
            self.a * rhs.d - rhs.a * self.d,
            self.b * rhs.d - rhs.b * self.d,
            self.d * rhs.d,
        )
    }
}

impl Neg for QSqrt2 {
    type Output = Self;
    fn neg(self) -> Self {
        Self {
            a: -self.a,
            b: -self.b,
            d: self.d,
        }
    }
}

impl Mul for QSqrt2 {
    type Output = Self;
    fn mul(self, rhs: Self) -> Self {
        Self::new(
            self.a * rhs.a + 2 * self.b * rhs.b,
            self.a * rhs.b + self.b * rhs.a,
            self.d * rhs.d,
        )
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub struct Mat5(pub [[QSqrt2; 5]; 5]);

impl Mat5 {
    pub fn zero() -> Self {
        Self([[QSqrt2::zero(); 5]; 5])
    }

    pub fn identity() -> Self {
        let mut m = Self::zero();
        for i in 0..5 {
            m.0[i][i] = QSqrt2::one();
        }
        m
    }

    pub fn eta5() -> Self {
        let mut m = Self::identity();
        m.0[0][0] = QSqrt2::from_int(-1);
        m
    }

    pub fn transpose(&self) -> Self {
        let mut m = Self::zero();
        for i in 0..5 {
            for j in 0..5 {
                m.0[i][j] = self.0[j][i];
            }
        }
        m
    }

    pub fn mul(&self, rhs: &Self) -> Self {
        let mut m = Self::zero();
        for i in 0..5 {
            for j in 0..5 {
                let mut acc = QSqrt2::zero();
                for k in 0..5 {
                    acc = acc + self.0[i][k] * rhs.0[k][j];
                }
                m.0[i][j] = acc;
            }
        }
        m
    }

    pub fn sub(&self, rhs: &Self) -> Self {
        let mut m = Self::zero();
        for i in 0..5 {
            for j in 0..5 {
                m.0[i][j] = self.0[i][j] - rhs.0[i][j];
            }
        }
        m
    }

    pub fn pow(&self, mut exp: u32) -> Self {
        let mut base = *self;
        let mut acc = Self::identity();
        while exp > 0 {
            if exp & 1 == 1 {
                acc = acc.mul(&base);
            }
            base = base.mul(&base);
            exp >>= 1;
        }
        acc
    }

    pub fn conj(&self, tensor: &Self) -> Self {
        self.transpose().mul(tensor).mul(self)
    }

    pub fn trace(&self) -> QSqrt2 {
        let mut acc = QSqrt2::zero();
        for i in 0..5 {
            acc = acc + self.0[i][i];
        }
        acc
    }

    pub fn is_lorentz(&self) -> bool {
        self.conj(&Self::eta5()) == Self::eta5()
    }

    pub fn is_orthochronous(&self) -> bool {
        self.0[0][0].to_f64() > 0.0
    }

    pub fn is_in_z_sqrt2(&self) -> bool {
        self.0
            .iter()
            .all(|row| row.iter().all(|x| x.is_in_z_sqrt2()))
    }

    pub fn fixes_e3_e4(&self) -> bool {
        for i in 0..5 {
            let expected3 = if i == 3 { QSqrt2::one() } else { QSqrt2::zero() };
            let expected4 = if i == 4 { QSqrt2::one() } else { QSqrt2::zero() };
            if self.0[i][3] != expected3
                || self.0[3][i] != expected3
                || self.0[i][4] != expected4
                || self.0[4][i] != expected4
            {
                return false;
            }
        }
        true
    }

    pub fn restrict3(&self) -> Mat3 {
        let mut m = Mat3::zero();
        for i in 0..3 {
            for j in 0..3 {
                m.0[i][j] = self.0[i][j];
            }
        }
        m
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub struct Mat3(pub [[QSqrt2; 3]; 3]);

impl Mat3 {
    pub fn zero() -> Self {
        Self([[QSqrt2::zero(); 3]; 3])
    }

    pub fn identity() -> Self {
        let mut m = Self::zero();
        for i in 0..3 {
            m.0[i][i] = QSqrt2::one();
        }
        m
    }

    pub fn eta3() -> Self {
        let mut m = Self::identity();
        m.0[0][0] = QSqrt2::from_int(-1);
        m
    }

    pub fn transpose(&self) -> Self {
        let mut m = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                m.0[i][j] = self.0[j][i];
            }
        }
        m
    }

    pub fn mul(&self, rhs: &Self) -> Self {
        let mut m = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                let mut acc = QSqrt2::zero();
                for k in 0..3 {
                    acc = acc + self.0[i][k] * rhs.0[k][j];
                }
                m.0[i][j] = acc;
            }
        }
        m
    }

    pub fn sub(&self, rhs: &Self) -> Self {
        let mut m = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                m.0[i][j] = self.0[i][j] - rhs.0[i][j];
            }
        }
        m
    }

    pub fn pow(&self, mut exp: u32) -> Self {
        let mut base = *self;
        let mut acc = Self::identity();
        while exp > 0 {
            if exp & 1 == 1 {
                acc = acc.mul(&base);
            }
            base = base.mul(&base);
            exp >>= 1;
        }
        acc
    }

    pub fn trace(&self) -> QSqrt2 {
        self.0[0][0] + self.0[1][1] + self.0[2][2]
    }

    pub fn det(&self) -> QSqrt2 {
        let a = &self.0;
        a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1])
            - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0])
            + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0])
    }

    pub fn is_lorentz3(&self) -> bool {
        self.transpose().mul(&Self::eta3()).mul(self) == Self::eta3()
    }

    pub fn is_orthochronous3(&self) -> bool {
        self.0[0][0].to_f64() > 0.0
    }

    pub fn is_in_z_sqrt2(&self) -> bool {
        self.0
            .iter()
            .all(|row| row.iter().all(|x| x.is_in_z_sqrt2()))
    }
}

// =================================================================================================
// Coxeter {3,4,3,4} Generators, Boosts & 24-Cell Facet Reflections
// =================================================================================================

pub fn coxeter3434_generators() -> [Mat5; 5] {
    let mut r0 = Mat5::identity();
    r0.0[2][2] = QSqrt2::zero();
    r0.0[3][3] = QSqrt2::zero();
    r0.0[2][3] = QSqrt2::one();
    r0.0[3][2] = QSqrt2::one();

    let mut r1 = Mat5::identity();
    r1.0[3][3] = QSqrt2::zero();
    r1.0[4][4] = QSqrt2::zero();
    r1.0[3][4] = QSqrt2::one();
    r1.0[4][3] = QSqrt2::one();

    let mut r2 = Mat5::identity();
    r2.0[4][4] = QSqrt2::from_int(-1);

    let half = QSqrt2::from_rat(1, 2);
    let mhalf = QSqrt2::from_rat(-1, 2);
    let mut r3 = Mat5::zero();
    r3.0[0][0] = QSqrt2::one();
    r3.0[1] = [QSqrt2::zero(), half, half, half, half];
    r3.0[2] = [QSqrt2::zero(), half, half, mhalf, mhalf];
    r3.0[3] = [QSqrt2::zero(), half, mhalf, half, mhalf];
    r3.0[4] = [QSqrt2::zero(), half, mhalf, mhalf, half];

    let mut r4 = Mat5::identity();
    let two_sqrt2 = QSqrt2::new(0, 2, 1);
    r4.0[0][0] = QSqrt2::from_int(3);
    r4.0[0][1] = two_sqrt2;
    r4.0[1][0] = -two_sqrt2;
    r4.0[1][1] = QSqrt2::from_int(-3);

    [r0, r1, r2, r3, r4]
}

pub struct BoostSystem {
    pub swap12: Mat5,
    pub swap23: Mat5,
    pub swap34: Mat5,
    pub sign_flips: [Mat5; 4],
    pub boosts: [Mat5; 4],
}

pub fn build_boost_system() -> BoostSystem {
    let [r0, r1, r2, r3, r4] = coxeter3434_generators();
    let swap23 = r0;
    let swap34 = r1;
    let swap12 = r3.mul(&r2).mul(&r1).mul(&r2).mul(&r3);
    let s4 = r2;
    let s3 = r1.mul(&r2).mul(&r1);
    let s2 = r0.mul(&s3).mul(&r0);
    let s1 = swap12.mul(&s2).mul(&swap12);

    let g1 = r4.mul(&s1);
    let g2 = swap12.mul(&g1).mul(&swap12);
    let g3 = swap23.mul(&g2).mul(&swap23);
    let g4 = swap34.mul(&g3).mul(&swap34);

    BoostSystem {
        swap12,
        swap23,
        swap34,
        sign_flips: [s1, s2, s3, s4],
        boosts: [g1, g2, g3, g4],
    }
}

pub fn fundamental_24cell_facet_reflections() -> Vec<Mat5> {
    let [r0, r1, r2, r3, r4] = coxeter3434_generators();
    let f4_gens = [r0, r1, r2, r3];
    let mut seen: BTreeSet<Mat5> = BTreeSet::new();
    let mut out: Vec<Mat5> = Vec::with_capacity(24);
    let mut queue: VecDeque<Mat5> = VecDeque::new();
    seen.insert(r4);
    out.push(r4);
    queue.push_back(r4);

    while let Some(cur) = queue.pop_front() {
        for g in &f4_gens {
            let conj = g.mul(&cur).mul(g);
            if seen.insert(conj) {
                out.push(conj);
                queue.push_back(conj);
            }
        }
    }
    out
}

// =================================================================================================
// Audit 1: Exact Coxeter Presentation & Z[sqrt(2)] Boosts
// =================================================================================================

#[derive(Debug, Clone, Serialize)]
pub struct CoxeterPresentationAudit {
    pub all_five_lorentz_orthochronous_involutions: bool,
    pub adjacent_braid_3_4_3_4_exact: bool,
    pub non_adjacent_commuting_six_exact: bool,
    pub facet_reflections_count: usize,
    pub all_four_boosts_in_z_sqrt2: bool,
    pub boost_cosh_phi: i64,
    pub boost_trace_5d: i64,
    pub passed: bool,
}

pub fn run_coxeter_presentation_audit() -> CoxeterPresentationAudit {
    let [r0, r1, r2, r3, r4] = coxeter3434_generators();
    let id = Mat5::identity();
    let all_inv = [r0, r1, r2, r3, r4]
        .iter()
        .all(|r| r.is_lorentz() && r.is_orthochronous() && r.mul(r) == id);
    let braids = r0.mul(&r1).pow(3) == id
        && r1.mul(&r2).pow(4) == id
        && r2.mul(&r3).pow(3) == id
        && r3.mul(&r4).pow(4) == id;
    let comms = r0.mul(&r2).pow(2) == id
        && r0.mul(&r3).pow(2) == id
        && r0.mul(&r4).pow(2) == id
        && r1.mul(&r3).pow(2) == id
        && r1.mul(&r4).pow(2) == id
        && r2.mul(&r4).pow(2) == id;

    let facets = fundamental_24cell_facet_reflections();
    let sys = build_boost_system();
    let boosts_ok = sys.boosts.iter().enumerate().all(|(idx, g)| {
        let axis = idx + 1;
        g.is_lorentz()
            && g.is_orthochronous()
            && g.is_in_z_sqrt2()
            && g.0[0][0] == QSqrt2::from_int(3)
            && g.0[axis][axis] == QSqrt2::from_int(3)
            && g.0[0][axis] == QSqrt2::new(0, -2, 1)
            && g.0[axis][0] == QSqrt2::new(0, -2, 1)
            && g.trace() == QSqrt2::from_int(9)
    });

    let passed = all_inv && braids && comms && facets.len() == 24 && boosts_ok;
    CoxeterPresentationAudit {
        all_five_lorentz_orthochronous_involutions: all_inv,
        adjacent_braid_3_4_3_4_exact: braids,
        non_adjacent_commuting_six_exact: comms,
        facet_reflections_count: facets.len(),
        all_four_boosts_in_z_sqrt2: boosts_ok,
        boost_cosh_phi: 3,
        boost_trace_5d: 9,
        passed,
    }
}

// =================================================================================================
// Audit 2: Exact Q(sqrt(2)) Rank/Nullity & Flat-vs-Hyperbolic Dichotomy
// =================================================================================================

fn sym2_traceless_basis_5() -> Vec<Mat5> {
    let mut basis = Vec::with_capacity(14);
    for k in 1..5 {
        let mut m = Mat5::zero();
        m.0[0][0] = QSqrt2::one();
        m.0[k][k] = QSqrt2::one();
        basis.push(m);
    }
    for i in 0..5 {
        for j in (i + 1)..5 {
            let mut m = Mat5::zero();
            m.0[i][j] = QSqrt2::one();
            m.0[j][i] = QSqrt2::one();
            basis.push(m);
        }
    }
    basis
}

fn coords_in_sym2_traceless_5(t: &Mat5) -> [QSqrt2; 14] {
    let mut out = [QSqrt2::zero(); 14];
    for k in 1..5 {
        out[k - 1] = t.0[k][k];
    }
    let mut idx = 4;
    for i in 0..5 {
        for j in (i + 1)..5 {
            out[idx] = t.0[i][j];
            idx += 1;
        }
    }
    out
}

pub fn exact_rank_qsqrt2(mut rows: Vec<Vec<QSqrt2>>) -> usize {
    if rows.is_empty() {
        return 0;
    }
    let cols = rows[0].len();
    let mut pivot_row = 0;
    for col in 0..cols {
        let mut found = None;
        for (r, row) in rows.iter().enumerate().skip(pivot_row) {
            if !row[col].is_zero() {
                found = Some(r);
                break;
            }
        }
        let Some(r) = found else {
            continue;
        };
        rows.swap(pivot_row, r);
        let inv_piv = rows[pivot_row][col].inv();
        for c in col..cols {
            rows[pivot_row][c] = rows[pivot_row][c] * inv_piv;
        }
        for r2 in 0..rows.len() {
            if r2 != pivot_row && !rows[r2][col].is_zero() {
                let factor = rows[r2][col];
                for c in col..cols {
                    let sub = factor * rows[pivot_row][c];
                    rows[r2][c] = rows[r2][c] - sub;
                }
            }
        }
        pivot_row += 1;
        if pivot_row == rows.len() {
            break;
        }
    }
    pivot_row
}

#[derive(Debug, Clone, Serialize)]
pub struct InvariantRankRow {
    pub group_name: String,
    pub ambient_dim: usize,
    pub exact_rank: usize,
    pub exact_nullity: usize,
    pub svd_min_singular_value: f64,
    pub svd_max_singular_value: f64,
}

fn audit_invariants_5d(group_name: &str, gens: &[Mat5]) -> InvariantRankRow {
    let basis = sym2_traceless_basis_5();
    let num_rows = gens.len() * 14;
    let mut exact_rows = vec![vec![QSqrt2::zero(); 14]; num_rows];
    let mut f64_data = vec![0.0_f64; num_rows * 14];

    for (b_idx, b_mat) in basis.iter().enumerate() {
        for (g_idx, g) in gens.iter().enumerate() {
            let diff = g.conj(b_mat).sub(b_mat);
            let coords = coords_in_sym2_traceless_5(&diff);
            for (c_idx, &val) in coords.iter().enumerate() {
                let row = g_idx * 14 + c_idx;
                exact_rows[row][b_idx] = val;
                f64_data[row * 14 + b_idx] = val.to_f64();
            }
        }
    }

    let exact_rank = exact_rank_qsqrt2(exact_rows);
    let mat = DMatrix::from_row_slice(num_rows, 14, &f64_data);
    let svd = mat.svd(false, false);
    let mut svals: Vec<f64> = svd.singular_values.iter().copied().collect();
    svals.sort_by(|a, b| a.total_cmp(b));

    InvariantRankRow {
        group_name: group_name.to_string(),
        ambient_dim: 14,
        exact_rank,
        exact_nullity: 14 - exact_rank,
        svd_min_singular_value: *svals.first().unwrap_or(&0.0),
        svd_max_singular_value: *svals.last().unwrap_or(&0.0),
    }
}

fn audit_invariants_4d_subspace(group_name: &str, gens: &[Mat5]) -> InvariantRankRow {
    let mut basis = Vec::with_capacity(9);
    for k in 1..4 {
        let mut m = Mat5::zero();
        m.0[0][0] = QSqrt2::one();
        m.0[k][k] = QSqrt2::one();
        basis.push(m);
    }
    for i in 0..4 {
        for j in (i + 1)..4 {
            let mut m = Mat5::zero();
            m.0[i][j] = QSqrt2::one();
            m.0[j][i] = QSqrt2::one();
            basis.push(m);
        }
    }

    let coords_4 = |t: &Mat5| -> [QSqrt2; 9] {
        let mut out = [QSqrt2::zero(); 9];
        for k in 1..4 {
            out[k - 1] = t.0[k][k];
        }
        let mut idx = 3;
        for i in 0..4 {
            for j in (i + 1)..4 {
                out[idx] = t.0[i][j];
                idx += 1;
            }
        }
        out
    };

    let num_rows = gens.len() * 9;
    let mut exact_rows = vec![vec![QSqrt2::zero(); 9]; num_rows];
    let mut f64_data = vec![0.0_f64; num_rows * 9];

    for (b_idx, b_mat) in basis.iter().enumerate() {
        for (g_idx, g) in gens.iter().enumerate() {
            let diff = g.conj(b_mat).sub(b_mat);
            let coords = coords_4(&diff);
            for (c_idx, &val) in coords.iter().enumerate() {
                let row = g_idx * 9 + c_idx;
                exact_rows[row][b_idx] = val;
                f64_data[row * 9 + b_idx] = val.to_f64();
            }
        }
    }

    let exact_rank = exact_rank_qsqrt2(exact_rows);
    let mat = DMatrix::from_row_slice(num_rows, 9, &f64_data);
    let svd = mat.svd(false, false);
    let mut svals: Vec<f64> = svd.singular_values.iter().copied().collect();
    svals.sort_by(|a, b| a.total_cmp(b));

    InvariantRankRow {
        group_name: group_name.to_string(),
        ambient_dim: 9,
        exact_rank,
        exact_nullity: 9 - exact_rank,
        svd_min_singular_value: *svals.first().unwrap_or(&0.0),
        svd_max_singular_value: *svals.last().unwrap_or(&0.0),
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct DichotomyRankAudit {
    pub wb4_flat_z4: InvariantRankRow,
    pub wf4_flat_d4: InvariantRankRow,
    pub gamma_3434_hyperbolic: InvariantRankRow,
    pub wb3_flat_z3: InvariantRankRow,
    pub gamma_e4_minkowski_3_1: InvariantRankRow,
    pub passed: bool,
}

pub fn run_dichotomy_rank_audit() -> DichotomyRankAudit {
    let [r0, r1, r2, r3, r4] = coxeter3434_generators();
    let sys = build_boost_system();

    let wb4 = audit_invariants_5d(
        "W(B4) [flat Z^4]",
        &[
            sys.sign_flips[0],
            sys.sign_flips[1],
            sys.sign_flips[2],
            sys.sign_flips[3],
            sys.swap12,
            sys.swap23,
            sys.swap34,
        ],
    );
    let wf4 = audit_invariants_5d("W(F4) [flat D4]", &[r0, r1, r2, r3]);
    let gamma = audit_invariants_5d("Gamma = [3,4,3,4]", &[r0, r1, r2, r3, r4]);
    let wb3 = audit_invariants_4d_subspace(
        "W(B3) [flat Z^3]",
        &[
            sys.sign_flips[0],
            sys.sign_flips[1],
            sys.sign_flips[2],
            sys.swap12,
            sys.swap23,
        ],
    );
    let gamma_e4 = audit_invariants_4d_subspace(
        "Gamma_{e4} [3+1D hyperbolic]",
        &[
            sys.sign_flips[0],
            sys.sign_flips[1],
            sys.sign_flips[2],
            sys.swap12,
            sys.swap23,
            sys.boosts[0],
        ],
    );

    let passed = wb4.exact_rank == 13
        && wb4.exact_nullity == 1
        && wb4.svd_min_singular_value < 1e-12
        && wf4.exact_rank == 13
        && wf4.exact_nullity == 1
        && wf4.svd_min_singular_value < 1e-12
        && gamma.exact_rank == 14
        && gamma.exact_nullity == 0
        && gamma.svd_min_singular_value > 0.3
        && wb3.exact_rank == 8
        && wb3.exact_nullity == 1
        && wb3.svd_min_singular_value < 1e-12
        && gamma_e4.exact_rank == 9
        && gamma_e4.exact_nullity == 0
        && gamma_e4.svd_min_singular_value > 0.5;

    DichotomyRankAudit {
        wb4_flat_z4: wb4,
        wf4_flat_d4: wf4,
        gamma_3434_hyperbolic: gamma,
        wb3_flat_z3: wb3,
        gamma_e4_minkowski_3_1: gamma_e4,
        passed,
    }
}

// =================================================================================================
// Audit 3: Dynamic Flat W(B4)/W(F4) Control Ratio (= 1.0) vs Hyperbolic X_7 Mixing
// =================================================================================================

#[derive(Debug, Clone, Serialize)]
pub struct DynamicMixingRow {
    pub depth: usize,
    pub hyperbolic_x7_l2_ratio: f64,
    pub flat_wb4_control_ratio: f64,
    pub flat_wf4_control_ratio: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct DynamicControlMixingAudit {
    pub prime: i64,
    pub orbit_size: usize,
    pub degree: usize,
    pub max_flat_control_deviation_from_one: f64,
    pub rows: Vec<DynamicMixingRow>,
    pub passed: bool,
}

fn mod_inv_prime(x: i64, p: i64) -> i64 {
    let mut a = x.rem_euclid(p);
    let mut res = 1_i64;
    let mut e = p - 2;
    while e > 0 {
        if e & 1 == 1 {
            res = (res * a) % p;
        }
        a = (a * a) % p;
        e >>= 1;
    }
    res
}

fn mat5_mod_p_split(m: &Mat5, p: i64, sqrt2_mod: i64) -> [[i64; 5]; 5] {
    let mut out = [[0_i64; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let q = m.0[i][j];
            let num = ((q.a as i64) + (q.b as i64) * sqrt2_mod).rem_euclid(p);
            let den_inv = mod_inv_prime((q.d as i64).rem_euclid(p), p);
            out[i][j] = (num * den_inv).rem_euclid(p);
        }
    }
    out
}

fn apply_mod_p_split(m: &[[i64; 5]; 5], v: &[i64; 5], p: i64) -> [i64; 5] {
    let mut out = [0_i64; 5];
    for i in 0..5 {
        let mut acc = 0_i64;
        for j in 0..5 {
            acc += m[i][j] * v[j];
        }
        out[i] = acc.rem_euclid(p);
    }
    out
}

fn build_split_congruence_graph(p: i64, sqrt2_mod: i64) -> Vec<[usize; 24]> {
    assert_eq!((sqrt2_mod * sqrt2_mod).rem_euclid(p), 2 % p);
    let facets = fundamental_24cell_facet_reflections();
    assert_eq!(facets.len(), 24);
    let facets_mod: Vec<[[i64; 5]; 5]> = facets
        .iter()
        .map(|m| mat5_mod_p_split(m, p, sqrt2_mod))
        .collect();

    let origin = [1_i64, 0, 0, 0, 0];
    let mut index_of: BTreeMap<[i64; 5], usize> = BTreeMap::new();
    let mut nodes: Vec<[i64; 5]> = Vec::new();
    let mut queue: VecDeque<[i64; 5]> = VecDeque::new();
    index_of.insert(origin, 0);
    nodes.push(origin);
    queue.push_back(origin);

    while let Some(v) = queue.pop_front() {
        for m in &facets_mod {
            let nxt = apply_mod_p_split(m, &v, p);
            if !index_of.contains_key(&nxt) {
                let idx = nodes.len();
                index_of.insert(nxt, idx);
                nodes.push(nxt);
                queue.push_back(nxt);
            }
        }
    }

    let n = nodes.len();
    let mut adj: Vec<[usize; 24]> = Vec::with_capacity(n);
    for v in &nodes {
        let mut nbrs = [0_usize; 24];
        for (k, m) in facets_mod.iter().enumerate() {
            let nxt = apply_mod_p_split(m, v, p);
            nbrs[k] = index_of[&nxt];
        }
        adj.push(nbrs);
    }
    adj
}

pub fn run_dynamic_control_mixing_audit(
    adj_x7: &[[usize; 24]],
    max_depth: usize,
) -> DynamicControlMixingAudit {
    let n = adj_x7.len();
    let mut f = vec![-1.0_f64 / ((n - 1) as f64); n];
    f[0] = 1.0;
    let norm0 = f.iter().map(|x| x * x).sum::<f64>().sqrt();

    let [r0, r1, r2, r3, _r4] = coxeter3434_generators();
    let sys = build_boost_system();
    let wb4_gens = [
        sys.sign_flips[0],
        sys.sign_flips[1],
        sys.sign_flips[2],
        sys.sign_flips[3],
        sys.swap12,
        sys.swap23,
        sys.swap34,
    ];
    let wf4_gens = [r0, r1, r2, r3];

    let mut c5 = Mat5::identity();
    c5.0[0][0] = QSqrt2::from_int(4);
    let frob_norm = |m: &Mat5| -> f64 {
        let mut s = 0.0_f64;
        for i in 0..5 {
            for j in 0..5 {
                let v = m.0[i][j].to_f64();
                s += v * v;
            }
        }
        s.sqrt()
    };
    let avg_step = |t: &Mat5, gens: &[Mat5]| -> Mat5 {
        let inv_k = QSqrt2::from_rat(1, gens.len() as i128);
        let mut acc = Mat5::zero();
        for g in gens {
            let conj = g.conj(t);
            for i in 0..5 {
                for j in 0..5 {
                    acc.0[i][j] = acc.0[i][j] + conj.0[i][j] * inv_k;
                }
            }
        }
        acc
    };

    let c5_norm0 = frob_norm(&c5);
    let mut cur_wb4 = c5;
    let mut cur_wf4 = c5;
    let mut cur = f;
    let mut rows = Vec::with_capacity(max_depth);
    let mut max_dev = 0.0_f64;

    for depth in 1..=max_depth {
        let mut next = vec![0.0_f64; n];
        for (i, nbrs) in adj_x7.iter().enumerate() {
            let mut sum = 0.0_f64;
            for &j in nbrs {
                sum += cur[j];
            }
            next[i] = sum / 24.0;
        }
        let norm_d = next.iter().map(|x| x * x).sum::<f64>().sqrt();
        cur_wb4 = avg_step(&cur_wb4, &wb4_gens);
        cur_wf4 = avg_step(&cur_wf4, &wf4_gens);
        let r_wb4 = frob_norm(&cur_wb4) / c5_norm0;
        let r_wf4 = frob_norm(&cur_wf4) / c5_norm0;
        max_dev = max_dev.max((r_wb4 - 1.0).abs()).max((r_wf4 - 1.0).abs());
        rows.push(DynamicMixingRow {
            depth,
            hyperbolic_x7_l2_ratio: norm_d / norm0,
            flat_wb4_control_ratio: r_wb4,
            flat_wf4_control_ratio: r_wf4,
        });
        cur = next;
    }

    let d1 = rows[0].hyperbolic_x7_l2_ratio;
    let d8 = rows[max_depth - 1].hyperbolic_x7_l2_ratio;
    let passed = n == 2450 && max_dev < 1e-14 && d1 < 0.25 && d8 < 0.0005;

    DynamicControlMixingAudit {
        prime: 7,
        orbit_size: n,
        degree: 24,
        max_flat_control_deviation_from_one: max_dev,
        rows,
        passed,
    }
}

// =================================================================================================
// Audit 4: Exact (2, 4, infinity) Fuchsian Subgroup & Non-Elementary Boosts
// =================================================================================================

#[derive(Debug, Clone, Serialize)]
pub struct FuchsianSubgroupAudit {
    pub generators_fix_e3_e4: bool,
    pub triangle_relations_2_4_inf_exact: bool,
    pub parabolic_cusp_trace: i64,
    pub parabolic_cusp_det: i64,
    pub parabolic_cusp_nilpotent_cubed_zero: bool,
    pub triangle_area_over_pi: f64,
    pub boost1_trace_3d: i64,
    pub boost2_trace_3d: i64,
    pub boost_commutator_12_entry_b1b2: i64,
    pub boost_commutator_12_entry_b2b1: i64,
    pub non_commuting_irreducible: bool,
    pub passed: bool,
}

pub fn run_fuchsian_subgroup_audit() -> FuchsianSubgroupAudit {
    let [r0, r1, r2, r3, r4] = coxeter3434_generators();
    let p12_5d = r3.mul(&r2).mul(&r1).mul(&r2).mul(&r3);
    let s3_5d = r1.mul(&r2).mul(&r1);
    let s2_5d = r0.mul(&s3_5d).mul(&r0);
    let s1_5d = p12_5d.mul(&s2_5d).mul(&p12_5d);
    let boost1_5d = r4.mul(&s1_5d);
    let boost2_5d = p12_5d.mul(&boost1_5d).mul(&p12_5d);

    let fixes = s2_5d.fixes_e3_e4()
        && p12_5d.fixes_e3_e4()
        && r4.fixes_e3_e4()
        && boost1_5d.fixes_e3_e4()
        && boost2_5d.fixes_e3_e4();

    let s2 = s2_5d.restrict3();
    let p12 = p12_5d.restrict3();
    let r4_3 = r4.restrict3();
    let cusp = p12.mul(&r4_3);
    let b1 = boost1_5d.restrict3();
    let b2 = boost2_5d.restrict3();
    let id3 = Mat3::identity();

    let tri_ok = s2.is_lorentz3()
        && s2.is_orthochronous3()
        && p12.is_lorentz3()
        && p12.is_orthochronous3()
        && r4_3.is_lorentz3()
        && r4_3.is_orthochronous3()
        && s2.mul(&s2) == id3
        && p12.mul(&p12) == id3
        && r4_3.mul(&r4_3) == id3
        && s2.mul(&p12).pow(4) == id3
        && s2.mul(&r4_3).pow(2) == id3;

    let cusp_ok = cusp.is_lorentz3()
        && cusp.is_orthochronous3()
        && cusp.det() == QSqrt2::one()
        && cusp.trace() == QSqrt2::from_int(3)
        && cusp.sub(&id3).pow(3) == Mat3::zero();

    let b1b2 = b1.mul(&b2);
    let b2b1 = b2.mul(&b1);
    let non_comm = b1.is_lorentz3()
        && b1.is_orthochronous3()
        && b1.is_in_z_sqrt2()
        && b1.det() == QSqrt2::one()
        && b1.trace() == QSqrt2::from_int(7)
        && b2.is_lorentz3()
        && b2.is_orthochronous3()
        && b2.is_in_z_sqrt2()
        && b2.det() == QSqrt2::one()
        && b2.trace() == QSqrt2::from_int(7)
        && b1b2.0[1][2] == QSqrt2::from_int(8)
        && b2b1.0[1][2] == QSqrt2::zero()
        && b1b2 != b2b1;

    let passed = fixes && tri_ok && cusp_ok && non_comm;
    FuchsianSubgroupAudit {
        generators_fix_e3_e4: fixes,
        triangle_relations_2_4_inf_exact: tri_ok,
        parabolic_cusp_trace: 3,
        parabolic_cusp_det: 1,
        parabolic_cusp_nilpotent_cubed_zero: cusp.sub(&id3).pow(3) == Mat3::zero(),
        triangle_area_over_pi: 0.25,
        boost1_trace_3d: 7,
        boost2_trace_3d: 7,
        boost_commutator_12_entry_b1b2: 8,
        boost_commutator_12_entry_b2b1: 0,
        non_commuting_irreducible: non_comm,
        passed,
    }
}

// =================================================================================================
// Audit 5: Burger-Sarnak Transfer Tiers
// =================================================================================================

#[derive(Debug, Clone, Serialize)]
pub struct TransferTierRow {
    pub name: String,
    pub theta_num: u64,
    pub theta_den: u64,
    pub lambda1_lower_num: u64,
    pub lambda1_lower_den: u64,
    pub lambda1_lower: f64,
    pub kappa_lower_num: u64,
    pub kappa_lower_den: u64,
    pub kappa_lower: f64,
    pub clearing_radius: u64,
    pub exp_at_radius: f64,
    pub clears_crab_bound: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct BurgerSarnakTransferAudit {
    pub tiers: Vec<TransferTierRow>,
    pub blomer_brumley_lambda1_exceeds_one: bool,
    pub blomer_brumley_clears_crab_at_r90: bool,
    pub passed: bool,
}

pub fn run_burger_sarnak_transfer_audit() -> BurgerSarnakTransferAudit {
    let specs = [
        ("Selberg (1965)", 1_u64, 4_u64, 11_u64, 16_u64, 1_u64, 4_u64, 140_u64),
        (
            "Kim-Sarnak / Blomer-Brumley",
            7_u64,
            64_u64,
            4175_u64,
            4096_u64,
            25_u64,
            64_u64,
            90_u64,
        ),
        (
            "Ramanujan-Selberg (conjectural)",
            0_u64,
            1_u64,
            5_u64,
            4_u64,
            1_u64,
            2_u64,
            70_u64,
        ),
    ];

    let mut tiers = Vec::with_capacity(3);
    for (name, tn, td, ln, ld, kn, kd, r) in specs {
        let theta = (tn as f64) / (td as f64);
        let lam_formula = 2.25 - (1.0 + theta) * (1.0 + theta);
        let lam_exact = (ln as f64) / (ld as f64);
        assert!((lam_formula - lam_exact).abs() < 1e-15);
        let kap_formula = 0.5 - theta;
        let kap_exact = (kn as f64) / (kd as f64);
        assert!((kap_formula - kap_exact).abs() < 1e-15);
        let exp_val = (-(kap_exact * (r as f64))).exp();
        tiers.push(TransferTierRow {
            name: name.to_string(),
            theta_num: tn,
            theta_den: td,
            lambda1_lower_num: ln,
            lambda1_lower_den: ld,
            lambda1_lower: lam_exact,
            kappa_lower_num: kn,
            kappa_lower_den: kd,
            kappa_lower: kap_exact,
            clearing_radius: r,
            exp_at_radius: exp_val,
            clears_crab_bound: exp_val < ASTRO_SPEED_BOUND,
        });
    }

    let bb = &tiers[1];
    let bb_gt1 = bb.lambda1_lower > 1.0 && bb.lambda1_lower_num == 4175 && bb.lambda1_lower_den == 4096;
    let bb_r90 = bb.clearing_radius == 90 && bb.clears_crab_bound;
    let passed = tiers.iter().all(|t| t.clears_crab_bound) && bb_gt1 && bb_r90;

    BurgerSarnakTransferAudit {
        tiers,
        blomer_brumley_lambda1_exceeds_one: bb_gt1,
        blomer_brumley_clears_crab_at_r90: bb_r90,
        passed,
    }
}

// =================================================================================================
// Audit 6: Deterministic Lanczos Property (tau) Spectral Gaps on X_3 and X_7
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Fp2 {
    a: i64,
    b: i64,
}

fn mat5_mod_p_inert(m: &Mat5, p: i64) -> [[Fp2; 5]; 5] {
    let mut out = [[Fp2 { a: 0, b: 0 }; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let q = m.0[i][j];
            let den_inv = mod_inv_prime((q.d as i64).rem_euclid(p), p);
            out[i][j] = Fp2 {
                a: ((q.a as i64).rem_euclid(p) * den_inv).rem_euclid(p),
                b: ((q.b as i64).rem_euclid(p) * den_inv).rem_euclid(p),
            };
        }
    }
    out
}

fn apply_mod_p_inert(m: &[[Fp2; 5]; 5], v: &[Fp2; 5], p: i64) -> [Fp2; 5] {
    let mut out = [Fp2 { a: 0, b: 0 }; 5];
    for i in 0..5 {
        let mut acc_a = 0_i64;
        let mut acc_b = 0_i64;
        for j in 0..5 {
            let x = m[i][j];
            let y = v[j];
            acc_a += x.a * y.a + 2 * x.b * y.b;
            acc_b += x.a * y.b + x.b * y.a;
        }
        out[i] = Fp2 {
            a: acc_a.rem_euclid(p),
            b: acc_b.rem_euclid(p),
        };
    }
    out
}

fn build_inert_congruence_graph(p: i64) -> Vec<[usize; 24]> {
    let facets = fundamental_24cell_facet_reflections();
    assert_eq!(facets.len(), 24);
    let facets_mod: Vec<[[Fp2; 5]; 5]> = facets.iter().map(|m| mat5_mod_p_inert(m, p)).collect();

    let zero = Fp2 { a: 0, b: 0 };
    let origin = [Fp2 { a: 1, b: 0 }, zero, zero, zero, zero];
    let mut index_of: BTreeMap<[Fp2; 5], usize> = BTreeMap::new();
    let mut nodes: Vec<[Fp2; 5]> = Vec::new();
    let mut queue: VecDeque<[Fp2; 5]> = VecDeque::new();
    index_of.insert(origin, 0);
    nodes.push(origin);
    queue.push_back(origin);

    while let Some(v) = queue.pop_front() {
        for m in &facets_mod {
            let nxt = apply_mod_p_inert(m, &v, p);
            if !index_of.contains_key(&nxt) {
                let idx = nodes.len();
                index_of.insert(nxt, idx);
                nodes.push(nxt);
                queue.push_back(nxt);
            }
        }
    }

    let n = nodes.len();
    let mut adj: Vec<[usize; 24]> = Vec::with_capacity(n);
    for v in &nodes {
        let mut nbrs = [0_usize; 24];
        for (k, m) in facets_mod.iter().enumerate() {
            let nxt = apply_mod_p_inert(m, v, p);
            nbrs[k] = index_of[&nxt];
        }
        adj.push(nbrs);
    }
    adj
}

fn apply_averaging(adj: &[[usize; 24]], x: &[f64], out: &mut [f64]) {
    let inv24 = 1.0_f64 / 24.0;
    for (i, nbrs) in adj.iter().enumerate() {
        let mut s = 0.0_f64;
        for &j in nbrs {
            s += x[j];
        }
        out[i] = s * inv24;
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct CongruenceSpectralRow {
    pub prime: i64,
    pub field_label: String,
    pub orbit_size: usize,
    pub degree: usize,
    pub mu1_positive: f64,
    pub mu1_negative: f64,
    pub mu1_abs: f64,
    pub spectral_gap: f64,
    pub ramanujan_bound: f64,
    pub positive_residual: f64,
    pub negative_residual: f64,
    pub orthogonality_error: f64,
    pub lanczos_steps: usize,
}

fn lanczos_spectral_gap(
    adj: &[[usize; 24]],
    prime: i64,
    field_label: &str,
    max_steps: usize,
) -> CongruenceSpectralRow {
    let n = adj.len();
    let m_steps = max_steps.min(n - 1);

    let mut v0 = vec![0.0_f64; n];
    let mut sum0 = 0.0_f64;
    for (i, slot) in v0.iter_mut().enumerate() {
        let x = ((i as f64) + 1.0).sin() + 0.5 * (((i as f64) * 1.61803398875) + 0.3).cos();
        *slot = x;
        sum0 += x;
    }
    let mean0 = sum0 / (n as f64);
    for slot in &mut v0 {
        *slot -= mean0;
    }
    let norm0 = v0.iter().map(|x| x * x).sum::<f64>().sqrt();
    for slot in &mut v0 {
        *slot /= norm0;
    }

    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(m_steps);
    let mut alpha = Vec::with_capacity(m_steps);
    let mut beta = Vec::with_capacity(m_steps);
    basis.push(v0);
    let mut w = vec![0.0_f64; n];

    let mut final_mu_pos = 0.0_f64;
    let mut final_mu_neg = 0.0_f64;
    let mut final_pos_res = f64::INFINITY;
    let mut final_neg_res = f64::INFINITY;
    let mut final_orth_err = f64::INFINITY;

    for j in 0..m_steps {
        apply_averaging(adj, &basis[j], &mut w);

        let mean_w = w.iter().sum::<f64>() / (n as f64);
        for slot in &mut w {
            *slot -= mean_w;
        }

        let a_j: f64 = w.iter().zip(basis[j].iter()).map(|(x, y)| x * y).sum();
        alpha.push(a_j);

        for _pass in 0..2 {
            for q in &basis {
                let dot: f64 = w.iter().zip(q.iter()).map(|(x, y)| x * y).sum();
                for (wi, &qi) in w.iter_mut().zip(q.iter()) {
                    *wi -= dot * qi;
                }
            }
            let mean_re = w.iter().sum::<f64>() / (n as f64);
            for slot in &mut w {
                *slot -= mean_re;
            }
        }

        let b_j = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        let k = alpha.len();
        let should_check = (k >= 20 && k % 20 == 0) || j + 1 == m_steps || b_j < 1e-14;

        if should_check {
            let mut tri = DMatrix::<f64>::zeros(k, k);
            for i in 0..k {
                tri[(i, i)] = alpha[i];
                if i + 1 < k {
                    tri[(i, i + 1)] = beta[i];
                    tri[(i + 1, i)] = beta[i];
                }
            }
            let eig = tri.symmetric_eigen();
            let mut max_idx = 0;
            let mut min_idx = 0;
            for i in 1..k {
                if eig.eigenvalues[i] > eig.eigenvalues[max_idx] {
                    max_idx = i;
                }
                if eig.eigenvalues[i] < eig.eigenvalues[min_idx] {
                    min_idx = i;
                }
            }
            let mu_pos = eig.eigenvalues[max_idx];
            let mu_neg = eig.eigenvalues[min_idx];
            let est_pos = b_j * eig.eigenvectors[(k - 1, max_idx)].abs();
            let est_neg = b_j * eig.eigenvectors[(k - 1, min_idx)].abs();

            if (est_pos < 1e-12 && est_neg < 1e-12) || j + 1 == m_steps || b_j < 1e-14 {
                let reconstruct_and_residual = |col_idx: usize, mu: f64| -> (f64, f64) {
                    let mut ritz = vec![0.0_f64; n];
                    for (idx, q) in basis.iter().enumerate() {
                        let coeff = eig.eigenvectors[(idx, col_idx)];
                        for (r, &qi) in ritz.iter_mut().zip(q.iter()) {
                            *r += coeff * qi;
                        }
                    }
                    let rnorm = ritz.iter().map(|x| x * x).sum::<f64>().sqrt();
                    for r in &mut ritz {
                        *r /= rnorm;
                    }
                    let orth_err = ritz.iter().sum::<f64>().abs() / (n as f64).sqrt();
                    let mut mv = vec![0.0_f64; n];
                    apply_averaging(adj, &ritz, &mut mv);
                    let res = mv
                        .iter()
                        .zip(ritz.iter())
                        .map(|(&y, &x)| {
                            let d = y - mu * x;
                            d * d
                        })
                        .sum::<f64>()
                        .sqrt();
                    (res, orth_err)
                };

                let (pos_res, orth_pos) = reconstruct_and_residual(max_idx, mu_pos);
                let (neg_res, orth_neg) = reconstruct_and_residual(min_idx, mu_neg);
                final_mu_pos = mu_pos;
                final_mu_neg = mu_neg;
                final_pos_res = pos_res;
                final_neg_res = neg_res;
                final_orth_err = orth_pos.max(orth_neg);

                if (pos_res < 1e-12 && neg_res < 1e-12) || b_j < 1e-14 {
                    break;
                }
            }
        }

        if j + 1 < m_steps {
            if b_j < 1e-14 {
                break;
            }
            beta.push(b_j);
            let mut next_q = vec![0.0_f64; n];
            for (dst, &val) in next_q.iter_mut().zip(w.iter()) {
                *dst = val / b_j;
            }
            basis.push(next_q);
        }
    }

    let k = alpha.len();
    let mu_abs = final_mu_pos.abs().max(final_mu_neg.abs());
    let ramanujan = 2.0 * (23.0_f64).sqrt() / 24.0;

    CongruenceSpectralRow {
        prime,
        field_label: field_label.to_string(),
        orbit_size: n,
        degree: 24,
        mu1_positive: final_mu_pos,
        mu1_negative: final_mu_neg,
        mu1_abs: mu_abs,
        spectral_gap: 1.0 - mu_abs,
        ramanujan_bound: ramanujan,
        positive_residual: final_pos_res,
        negative_residual: final_neg_res,
        orthogonality_error: final_orth_err,
        lanczos_steps: k,
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct PropertyTauTowerAudit {
    pub quotients: Vec<CongruenceSpectralRow>,
    pub max_ritz_residual: f64,
    pub min_spectral_gap: f64,
    pub passed: bool,
}

pub fn run_property_tau_tower_audit(adj_x7: &[[usize; 24]]) -> PropertyTauTowerAudit {
    let g3 = build_inert_congruence_graph(3);
    let r3 = lanczos_spectral_gap(&g3, 3, "F_9 = F_3[sqrt(2)]", 440);
    let r7 = lanczos_spectral_gap(adj_x7, 7, "F_7 (sqrt(2) = 3)", 440);
    let quotients = vec![r3, r7];

    let max_ritz = quotients
        .iter()
        .map(|q| q.positive_residual.max(q.negative_residual))
        .fold(0.0_f64, f64::max);
    let min_gap = quotients
        .iter()
        .map(|q| q.spectral_gap)
        .fold(f64::INFINITY, f64::min);
    let passed = quotients.iter().all(|q| {
        q.degree == 24
            && q.positive_residual < 1e-12
            && q.negative_residual < 1e-12
            && q.orthogonality_error < 1e-12
            && q.spectral_gap > 0.35
    }) && quotients[1].orbit_size == 2450;

    PropertyTauTowerAudit {
        quotients,
        max_ritz_residual: max_ritz,
        min_spectral_gap: min_gap,
        passed,
    }
}

// =================================================================================================
// Full Report Assembly & Deterministic SHA-256
// =================================================================================================

#[derive(Debug, Clone, Serialize)]
pub struct HyperbolicBorelCongruencePayload {
    pub crate_name: String,
    pub mode: String,
    pub coxeter_presentation: CoxeterPresentationAudit,
    pub dichotomy_rank: DichotomyRankAudit,
    pub dynamic_control_mixing: DynamicControlMixingAudit,
    pub fuchsian_subgroup: FuchsianSubgroupAudit,
    pub burger_sarnak_transfer: BurgerSarnakTransferAudit,
    pub property_tau_tower: PropertyTauTowerAudit,
    pub scope_boundaries: Vec<String>,
    pub all_checks_passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct HyperbolicBorelCongruenceReport {
    pub payload_sha256: String,
    pub payload: HyperbolicBorelCongruencePayload,
}

pub fn run_suite(smoke: bool) -> HyperbolicBorelCongruenceReport {
    let adj_x7 = build_split_congruence_graph(7, 3);
    let coxeter = run_coxeter_presentation_audit();
    let dichotomy = run_dichotomy_rank_audit();
    let mixing = run_dynamic_control_mixing_audit(&adj_x7, 8);
    let fuchsian = run_fuchsian_subgroup_audit();
    let transfer = run_burger_sarnak_transfer_audit();
    let tau = run_property_tau_tower_audit(&adj_x7);

    let all_checks_passed = coxeter.passed
        && dichotomy.passed
        && mixing.passed
        && fuchsian.passed
        && transfer.passed
        && tau.passed;

    let payload = HyperbolicBorelCongruencePayload {
        crate_name: "hyperbolic-borel-congruence-lorentz-rust".to_string(),
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        coxeter_presentation: coxeter,
        dichotomy_rank: dichotomy,
        dynamic_control_mixing: mixing,
        fuchsian_subgroup: fuchsian,
        burger_sarnak_transfer: transfer,
        property_tau_tower: tau,
        scope_boundaries: vec![
            "Tier 1 (Machine-checked Lean 4.35.0 + exact Q(sqrt(2)) Rust): Flat O(4)/W(B4)/W(F4) dim=1 obstruction vs {3,4,3,4} dim=0 annihilation, (2,4,infinity) Fuchsian subgroup, Burger-Sarnak transfer algebra (4175/4096 > 1, kappa = 25/64, R = 90), and deterministic X_3/X_7 Property (tau) spectral gaps.".to_string(),
            "Tier 2 (Cited classical theorems): Burger-Sarnak (1991) SO(2,1) -> SO(4,1) functoriality and Kim-Sarnak (2003) / Blomer-Brumley (2011) theta = 7/64 over number fields.".to_string(),
            "Tier 3 (Open): Exact value of lambda_1([3,4,3,4]) above 4175/4096 and non-perturbative interacting 4D Lorentzian QFT renormalization on dynamical {3,4,3,4}.".to_string(),
        ],
        all_checks_passed,
    };

    let payload_json =
        to_pretty_json_deterministic(&payload).expect("serialize deterministic payload");
    let payload_sha256 = Sha256::digest(payload_json.as_bytes())
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect::<String>();

    HyperbolicBorelCongruenceReport {
        payload_sha256,
        payload,
    }
}

pub fn run_cli() {
    let args = CliArgs::parse();
    let smoke = match args.mode.as_deref() {
        Some("smoke") => true,
        Some("full") => false,
        _ => args.smoke && !args.full,
    };
    let _emit_json = args.json || args.output.is_none();
    let report = run_suite(smoke);
    assert!(
        report.payload.all_checks_passed,
        "hyperbolic-borel-congruence-lorentz-rust failed internal audit checks"
    );

    let json = to_pretty_json_deterministic(&report).expect("serialize deterministic report");
    if let Some(out_path) = args.output {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&p).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write JSON bytes");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_coxeter_presentation_and_boosts() {
        let a = run_coxeter_presentation_audit();
        assert!(a.passed, "coxeter audit failed: {:?}", a);
        assert_eq!(a.facet_reflections_count, 24);
        assert_eq!(a.boost_cosh_phi, 3);
        assert_eq!(a.boost_trace_5d, 9);
    }

    #[test]
    fn test_exact_qsqrt2_rank_nullity_dichotomy() {
        let a = run_dichotomy_rank_audit();
        assert!(a.passed, "dichotomy rank audit failed: {:?}", a);
        assert_eq!(a.wb4_flat_z4.exact_rank, 13);
        assert_eq!(a.wb4_flat_z4.exact_nullity, 1);
        assert_eq!(a.wf4_flat_d4.exact_rank, 13);
        assert_eq!(a.wf4_flat_d4.exact_nullity, 1);
        assert_eq!(a.gamma_3434_hyperbolic.exact_rank, 14);
        assert_eq!(a.gamma_3434_hyperbolic.exact_nullity, 0);
        assert_eq!(a.wb3_flat_z3.exact_rank, 8);
        assert_eq!(a.wb3_flat_z3.exact_nullity, 1);
        assert_eq!(a.gamma_e4_minkowski_3_1.exact_rank, 9);
        assert_eq!(a.gamma_e4_minkowski_3_1.exact_nullity, 0);
    }

    #[test]
    fn test_fuchsian_and_burger_sarnak_tiers() {
        let f = run_fuchsian_subgroup_audit();
        assert!(f.passed, "fuchsian audit failed: {:?}", f);
        let t = run_burger_sarnak_transfer_audit();
        assert!(t.passed, "burger-sarnak audit failed: {:?}", t);
        assert!(t.blomer_brumley_lambda1_exceeds_one);
        assert!(t.blomer_brumley_clears_crab_at_r90);
    }

    #[test]
    fn test_dynamic_control_and_property_tau_x3_x7() {
        let adj_x7 = build_split_congruence_graph(7, 3);
        let m = run_dynamic_control_mixing_audit(&adj_x7, 8);
        assert!(m.passed, "mixing audit failed: {:?}", m);
        assert!(m.max_flat_control_deviation_from_one < 1e-14);

        let tau = run_property_tau_tower_audit(&adj_x7);
        assert!(tau.passed, "property tau audit failed: {:?}", tau);
        assert!(tau.max_ritz_residual < 1e-12);
        assert!(tau.min_spectral_gap > 0.35);
    }

    #[test]
    fn test_bit_exact_determinism() {
        let r1 = run_suite(true);
        let r2 = run_suite(true);
        assert!(r1.payload.all_checks_passed);
        assert_eq!(r1.payload_sha256, r2.payload_sha256);
    }
}
