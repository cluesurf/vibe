#![forbid(unsafe_code)]
#![deny(warnings)]

//! Reversible Non-Amenable Quantum Necessity (`Vibe.ReversibleNonAmenableQuantumNecessity`).
//!
//! Strictly deterministic (`zero rand`, `zero HashMap/HashSet`, `#![forbid(unsafe_code)]`,
//! `#![deny(warnings)]`) Rust cross-verification engine for Vibe Theory's `Z[zeta_9][1/6]`
//! `24`-port qutrit automaton and `{3,4,3,4}` hyperbolic honeycomb:
//!   1. `lp_born_uniqueness`: Exact `24x24` `M_24 = G_3 \otimes H_4 \otimes U_2` unitary check
//!      and `l^p` norm defect across `p in {1, 1.5, 2, 3, 4}` (`0` at `p = 2` vs `> 0.4` for
//!      all `p != 2`), contrasted against a `24x24` signed-permutation negative control.
//!   2. `complex_field_and_renou`: Division-algebra local tomography (`R`, `C`, `H`) for
//!      `n = 2..=10` and `n = 24`, plus full 4-qubit `(A, B1, B2, C)` Renou et al. (Nature 2021)
//!      entanglement-swapping simulation achieving `T_C = 6*sqrt(2) = 8.485281... > 7.6605`.
//!   3. `kochen_specker_minimality`: Sharp `d = 2` vs `d = 3` threshold: explicit `S^2`
//!      non-contextual binary valuation (`1000/1000` antipodal pairs) versus exact `Z[sqrt(2)]^3`
//!      Peres-33 exhaustive search proving `0` non-contextual `{0, 1}` colorings.
//!   4. `nonamenable_pointer_selection`: Exact `{3,4,3,4}` cusp shell growth (`cusp_shell(D) >= 18^D`)
//!      and doubly-exponential pointer contraction versus amenable `Z^4` (`(2D+1)^4`) for `D >= 3`,
//!      plus exact `M_24` global unitary trace and purity conservation (`Tr(rho^2)` drift `< 1e-13`).
//!   5. `negative_controls` & `scope_boundaries`: Explicit controls and candid input-postulate
//!      boundaries.

use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::DMatrix;
use num_complex::Complex64;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

// =================================================================================================
// CLI
// =================================================================================================

#[derive(Debug, Parser)]
#[command(name = "reversible-nonamenable-quantum-necessity-rust")]
struct CliArgs {
    /// Emit JSON report to stdout (default when --out is omitted).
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
    #[arg(long)]
    out: Option<String>,
}

// =================================================================================================
// Exact Z[sqrt(2)] Arithmetic for Peres-33
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct ZSqrt2 {
    pub a: i64,
    pub b: i64,
}

impl ZSqrt2 {
    pub const ZERO: Self = Self { a: 0, b: 0 };
    pub const ONE: Self = Self { a: 1, b: 0 };
    pub const NEG_ONE: Self = Self { a: -1, b: 0 };
    pub const SQRT2: Self = Self { a: 0, b: 1 };
    pub const NEG_SQRT2: Self = Self { a: 0, b: -1 };

    pub fn add(self, rhs: Self) -> Self {
        Self {
            a: self.a + rhs.a,
            b: self.b + rhs.b,
        }
    }

    pub fn mul(self, rhs: Self) -> Self {
        Self {
            a: self.a * rhs.a + 2 * self.b * rhs.b,
            b: self.a * rhs.b + self.b * rhs.a,
        }
    }

    pub fn is_zero(self) -> bool {
        self.a == 0 && self.b == 0
    }
}

// =================================================================================================
// Audit 1: M_24 Exact Z[zeta_9][1/6] Unitary & l^p Born-Rule Uniqueness
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct LpDefectRow {
    pub p: f64,
    pub hadamard_2x2_max_defect: f64,
    pub cyclotomic_24x24_max_defect: f64,
    pub signed_perm_24x24_max_defect: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct LpBornUniquenessAudit {
    pub m24_unitarity_frob_err: f64,
    pub m24_is_non_permutation: bool,
    pub defect_rows: Vec<LpDefectRow>,
    pub m24_defect_at_p2: f64,
    pub m24_min_defect_p_ne_2: f64,
    pub passed: bool,
}

pub fn hadamard_2x2() -> DMatrix<Complex64> {
    let s = Complex64::new(std::f64::consts::FRAC_1_SQRT_2, 0.0);
    DMatrix::from_row_slice(2, 2, &[s, s, s, -s])
}

/// Exact `24x24` non-permutation unitary `M_24 = G_3 \otimes H_4 \otimes U_2` over `Z[zeta_9][1/6]`.
pub fn cyclotomic_mixer_24x24() -> DMatrix<Complex64> {
    let g3 = DMatrix::from_row_slice(
        3,
        3,
        &[
            Complex64::new(-1.0 / 3.0, 0.0),
            Complex64::new(2.0 / 3.0, 0.0),
            Complex64::new(2.0 / 3.0, 0.0),
            Complex64::new(2.0 / 3.0, 0.0),
            Complex64::new(-1.0 / 3.0, 0.0),
            Complex64::new(2.0 / 3.0, 0.0),
            Complex64::new(2.0 / 3.0, 0.0),
            Complex64::new(2.0 / 3.0, 0.0),
            Complex64::new(-1.0 / 3.0, 0.0),
        ],
    );
    let half = Complex64::new(0.5, 0.0);
    let h4 = DMatrix::from_row_slice(
        4,
        4,
        &[
            half, half, half, half,
            half, -half, half, -half,
            half, half, -half, -half,
            half, -half, -half, half,
        ],
    );
    let i_sqrt3_half = Complex64::new(0.0, 3.0_f64.sqrt() * 0.5);
    let u2 = DMatrix::from_row_slice(2, 2, &[half, i_sqrt3_half, i_sqrt3_half, half]);
    g3.kronecker(&h4).kronecker(&u2)
}

/// Negative control: `24x24` signed permutation matrix (preserves `l^p` for every `p > 0`).
pub fn signed_permutation_24x24() -> DMatrix<Complex64> {
    let mut m = DMatrix::<Complex64>::zeros(24, 24);
    for j in 0..24 {
        let row = (j * 7 + 5) % 24;
        let sign = if j % 2 == 0 { 1.0 } else { -1.0 };
        m[(row, j)] = Complex64::new(sign, 0.0);
    }
    m
}

pub fn lp_norm(v: &[Complex64], p: f64) -> f64 {
    let sum: f64 = v.iter().map(|z| z.norm().powf(p)).sum();
    sum.powf(1.0 / p)
}

pub fn max_lp_isometry_defect(m: &DMatrix<Complex64>, p: f64) -> f64 {
    let n = m.nrows();
    assert_eq!(n, m.ncols());
    let mut max_err: f64 = 0.0;

    for j in 0..n {
        let mut v = vec![Complex64::new(0.0, 0.0); n];
        v[j] = Complex64::new(1.0, 0.0);
        let mv: Vec<Complex64> = (0..n).map(|i| m[(i, j)]).collect();
        let err = (lp_norm(&mv, p) - lp_norm(&v, p)).abs();
        if err > max_err {
            max_err = err;
        }
    }

    for j in 0..n {
        for k in (j + 1)..n {
            for sign in [1.0_f64, -1.0_f64] {
                let mut v = vec![Complex64::new(0.0, 0.0); n];
                v[j] = Complex64::new(1.0, 0.0);
                v[k] = Complex64::new(sign, 0.0);
                let mv: Vec<Complex64> = (0..n)
                    .map(|i| m[(i, j)] + Complex64::new(sign, 0.0) * m[(i, k)])
                    .collect();
                let err = (lp_norm(&mv, p) - lp_norm(&v, p)).abs();
                if err > max_err {
                    max_err = err;
                }
            }
        }
    }
    max_err
}

pub fn run_lp_born_uniqueness_audit() -> LpBornUniquenessAudit {
    let h2 = hadamard_2x2();
    let m24 = cyclotomic_mixer_24x24();
    let p24 = signed_permutation_24x24();

    let id24 = DMatrix::<Complex64>::identity(24, 24);
    let m24_unitarity_frob_err = (m24.adjoint() * &m24 - id24).norm();
    let m24_is_non_permutation = m24[(0, 0)].norm() > 1e-6 && m24[(0, 1)].norm() > 1e-6;

    let ps = [1.0_f64, 1.5, 2.0, 3.0, 4.0];
    let defect_rows: Vec<LpDefectRow> = ps
        .iter()
        .map(|&p| LpDefectRow {
            p,
            hadamard_2x2_max_defect: max_lp_isometry_defect(&h2, p),
            cyclotomic_24x24_max_defect: max_lp_isometry_defect(&m24, p),
            signed_perm_24x24_max_defect: max_lp_isometry_defect(&p24, p),
        })
        .collect();

    let m24_defect_at_p2 = defect_rows
        .iter()
        .find(|r| (r.p - 2.0).abs() < 1e-12)
        .expect("p=2 row")
        .cyclotomic_24x24_max_defect;

    let m24_min_defect_p_ne_2 = defect_rows
        .iter()
        .filter(|r| (r.p - 2.0).abs() > 1e-12)
        .map(|r| r.cyclotomic_24x24_max_defect)
        .fold(f64::INFINITY, f64::min);

    let passed = m24_unitarity_frob_err < 1e-13
        && m24_is_non_permutation
        && m24_defect_at_p2 < 1e-13
        && m24_min_defect_p_ne_2 > 0.4
        && defect_rows
            .iter()
            .all(|r| r.signed_perm_24x24_max_defect < 1e-13);

    LpBornUniquenessAudit {
        m24_unitarity_frob_err,
        m24_is_non_permutation,
        defect_rows,
        m24_defect_at_p2,
        m24_min_defect_p_ne_2,
        passed,
    }
}

// =================================================================================================
// Audit 2: Local Tomography (R vs C vs H) & Full 4-Qubit Renou et al. (Nature 2021) Witness
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct LocalTomographyRow {
    pub n: usize,
    pub dim_r_n2: usize,
    pub dim_r_sq: usize,
    pub dim_c_n2: usize,
    pub dim_c_sq: usize,
    pub dim_h_n2: usize,
    pub dim_h_sq: usize,
}

#[derive(Clone, Debug, Serialize)]
pub struct ComplexFieldAndRenouAudit {
    pub local_tomography_rows: Vec<LocalTomographyRow>,
    pub bell_outcome_probabilities: [f64; 4],
    pub per_outcome_chsh_xz: [f64; 4],
    pub per_outcome_chsh_xy: [f64; 4],
    pub per_outcome_chsh_yz: [f64; 4],
    pub complex_score: f64,
    pub exact_six_sqrt_two: f64,
    pub real_qm_upper_bound: f64,
    pub strict_gap: f64,
    pub passed: bool,
}

pub fn run_complex_field_and_renou_audit() -> ComplexFieldAndRenouAudit {
    let dims: Vec<usize> = (2..=10).chain(std::iter::once(24)).collect();
    let local_tomography_rows: Vec<LocalTomographyRow> = dims
        .into_iter()
        .map(|n| {
            let n2 = n * n;
            let dim_r = n * (n + 1) / 2;
            let dim_r_n2 = n2 * (n2 + 1) / 2;
            let dim_c = n * n;
            let dim_c_n2 = n2 * n2;
            let dim_h = n * (2 * n - 1);
            let dim_h_n2 = n2 * (2 * n2 - 1);
            LocalTomographyRow {
                n,
                dim_r_n2,
                dim_r_sq: dim_r * dim_r,
                dim_c_n2,
                dim_c_sq: dim_c * dim_c,
                dim_h_n2,
                dim_h_sq: dim_h * dim_h,
            }
        })
        .collect();

    let zero = Complex64::new(0.0, 0.0);
    let one = Complex64::new(1.0, 0.0);
    let im = Complex64::new(0.0, 1.0);
    let inv_sqrt2 = Complex64::new(std::f64::consts::FRAC_1_SQRT_2, 0.0);

    let sx = DMatrix::from_row_slice(2, 2, &[zero, one, one, zero]);
    let sy = DMatrix::from_row_slice(2, 2, &[zero, -im, im, zero]);
    let sz = DMatrix::from_row_slice(2, 2, &[one, zero, zero, -one]);

    let alice = [&sz, &sx, &sy];
    let charlie = [
        (&sz + &sx) * inv_sqrt2,
        (&sz - &sx) * inv_sqrt2,
        (&sz + &sy) * inv_sqrt2,
        (&sz - &sy) * inv_sqrt2,
        (&sx + &sy) * inv_sqrt2,
        (&sx - &sy) * inv_sqrt2,
    ];

    let mut psi = vec![zero; 16];
    for a in 0..2 {
        for c in 0..2 {
            let idx = (a << 3) | (a << 2) | (c << 1) | c;
            psi[idx] = Complex64::new(0.5, 0.0);
        }
    }

    let bell_b: [[Complex64; 4]; 4] = [
        [inv_sqrt2, zero, zero, inv_sqrt2],
        [inv_sqrt2, zero, zero, -inv_sqrt2],
        [zero, inv_sqrt2, inv_sqrt2, zero],
        [zero, inv_sqrt2, -inv_sqrt2, zero],
    ];

    let axis_signs: [[f64; 3]; 4] = [
        [1.0, 1.0, -1.0],
        [1.0, -1.0, 1.0],
        [-1.0, 1.0, 1.0],
        [-1.0, -1.0, -1.0],
    ];

    let mut probs = [0.0; 4];
    let mut s_xz = [0.0; 4];
    let mut s_xy = [0.0; 4];
    let mut s_yz = [0.0; 4];
    let mut total_score = 0.0;

    for b in 0..4 {
        let mut phi_ac = vec![zero; 4];
        for a in 0..2 {
            for c in 0..2 {
                let mut amp = zero;
                for b1 in 0..2 {
                    for b2 in 0..2 {
                        let b_idx = (b1 << 1) | b2;
                        let full_idx = (a << 3) | (b1 << 2) | (b2 << 1) | c;
                        amp += bell_b[b][b_idx].conj() * psi[full_idx];
                    }
                }
                phi_ac[(a << 1) | c] = amp;
            }
        }
        let p_b: f64 = phi_ac.iter().map(|z| z.norm_sqr()).sum();
        probs[b] = p_b;
        let norm_factor = 1.0 / p_b.sqrt();
        for z in &mut phi_ac {
            *z *= norm_factor;
        }

        let exp_val = |ax: &DMatrix<Complex64>, cy: &DMatrix<Complex64>| -> f64 {
            let op = ax.kronecker(cy);
            let mut sum = zero;
            for i in 0..4 {
                for j in 0..4 {
                    sum += phi_ac[i].conj() * op[(i, j)] * phi_ac[j];
                }
            }
            assert!(sum.im.abs() < 1e-12, "Hermitian expectation must be real");
            sum.re
        };

        let [sz_s, sx_s, sy_s] = axis_signs[b];
        let xz = sz_s * (exp_val(alice[0], &charlie[0]) + exp_val(alice[0], &charlie[1]))
            + sx_s * (exp_val(alice[1], &charlie[0]) - exp_val(alice[1], &charlie[1]));
        let zy = sz_s * (exp_val(alice[0], &charlie[2]) + exp_val(alice[0], &charlie[3]))
            + sy_s * (exp_val(alice[2], &charlie[2]) - exp_val(alice[2], &charlie[3]));
        let xy = sx_s * (exp_val(alice[1], &charlie[4]) + exp_val(alice[1], &charlie[5]))
            + sy_s * (exp_val(alice[2], &charlie[4]) - exp_val(alice[2], &charlie[5]));

        s_xz[b] = xz;
        s_xy[b] = xy;
        s_yz[b] = zy;
        total_score += p_b * (xz + xy + zy);
    }

    let exact_six_sqrt_two = 6.0 * 2.0_f64.sqrt();
    let real_qm_upper_bound = 7.6605;
    let strict_gap = total_score - real_qm_upper_bound;

    let tomo_ok = local_tomography_rows
        .iter()
        .all(|r| r.dim_r_n2 > r.dim_r_sq && r.dim_c_n2 == r.dim_c_sq && r.dim_h_n2 < r.dim_h_sq);
    let probs_ok = probs.iter().all(|&p| (p - 0.25).abs() < 1e-13);
    let score_ok = (total_score - exact_six_sqrt_two).abs() < 1e-12 && strict_gap > 0.824;

    ComplexFieldAndRenouAudit {
        local_tomography_rows,
        bell_outcome_probabilities: probs,
        per_outcome_chsh_xz: s_xz,
        per_outcome_chsh_xy: s_xy,
        per_outcome_chsh_yz: s_yz,
        complex_score: total_score,
        exact_six_sqrt_two,
        real_qm_upper_bound,
        strict_gap,
        passed: tomo_ok && probs_ok && score_ok,
    }
}

// =================================================================================================
// Audit 3: Sharp d = 2 vs d = 3 Qutrit Kochen-Specker / Gleason Minimality
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct KochenSpeckerMinimalityAudit {
    pub d2_tested_antipodal_pairs: usize,
    pub d2_valid_binary_pairs: usize,
    pub d3_ray_count: usize,
    pub d3_orthogonal_pairs: usize,
    pub d3_orthogonal_triads: usize,
    pub d3_noncontextual_colorings: usize,
    pub passed: bool,
}

pub fn peres_33_rays() -> Vec<[ZSqrt2; 3]> {
    let z = ZSqrt2::ZERO;
    let p1 = ZSqrt2::ONE;
    let m1 = ZSqrt2::NEG_ONE;
    let ps = ZSqrt2::SQRT2;
    let ms = ZSqrt2::NEG_SQRT2;

    vec![
        [p1, z, z],
        [z, p1, z],
        [z, z, p1],
        [z, p1, p1],
        [z, p1, m1],
        [p1, z, p1],
        [p1, z, m1],
        [p1, p1, z],
        [p1, m1, z],
        [z, p1, ps],
        [z, p1, ms],
        [z, ps, p1],
        [z, ps, m1],
        [p1, z, ps],
        [p1, z, ms],
        [ps, z, p1],
        [ps, z, m1],
        [p1, ps, z],
        [p1, ms, z],
        [ps, p1, z],
        [ps, m1, z],
        [p1, p1, ps],
        [p1, p1, ms],
        [p1, m1, ps],
        [p1, m1, ms],
        [p1, ps, p1],
        [p1, ps, m1],
        [p1, ms, p1],
        [p1, ms, m1],
        [ps, p1, p1],
        [ps, p1, m1],
        [ps, m1, p1],
        [ps, m1, m1],
    ]
}

pub fn rays_orthogonal(u: &[ZSqrt2; 3], v: &[ZSqrt2; 3]) -> bool {
    u[0].mul(v[0])
        .add(u[1].mul(v[1]))
        .add(u[2].mul(v[2]))
        .is_zero()
}

pub fn d2_hemisphere_valuation(x: f64, y: f64, z: f64) -> u8 {
    if z > 0.0 || (z == 0.0 && y > 0.0) || (z == 0.0 && y == 0.0 && x > 0.0) {
        1
    } else {
        0
    }
}

pub fn run_kochen_specker_minimality_audit() -> KochenSpeckerMinimalityAudit {
    let d2_total = 1000usize;
    let mut d2_valid = 0usize;
    for k in 0..d2_total {
        let t = (k as f64 + 0.5) / (d2_total as f64);
        let z = 1.0 - 2.0 * t;
        let r = (1.0 - z * z).max(0.0).sqrt();
        let phi = 2.0 * std::f64::consts::PI * (k as f64) * 0.6180339887498949;
        let x = r * phi.cos();
        let y = r * phi.sin();
        if d2_hemisphere_valuation(x, y, z) + d2_hemisphere_valuation(-x, -y, -z) == 1 {
            d2_valid += 1;
        }
    }

    let rays = peres_33_rays();
    let n = rays.len();
    let mut adj = vec![Vec::new(); n];
    let mut pair_count = 0usize;
    for i in 0..n {
        for j in (i + 1)..n {
            if rays_orthogonal(&rays[i], &rays[j]) {
                adj[i].push(j);
                adj[j].push(i);
                pair_count += 1;
            }
        }
    }

    let mut triads = Vec::new();
    for i in 0..n {
        for j in (i + 1)..n {
            if !rays_orthogonal(&rays[i], &rays[j]) {
                continue;
            }
            for k in (j + 1)..n {
                if rays_orthogonal(&rays[i], &rays[k]) && rays_orthogonal(&rays[j], &rays[k]) {
                    triads.push([i, j, k]);
                }
            }
        }
    }

    fn search(
        assign: &mut [Option<bool>],
        adj: &[Vec<usize>],
        triads: &[[usize; 3]],
    ) -> usize {
        let mut changed = true;
        let mut trail = Vec::new();
        while changed {
            changed = false;
            for u in 0..assign.len() {
                if assign[u] == Some(true) {
                    for &v in &adj[u] {
                        match assign[v] {
                            Some(true) => {
                                for idx in trail {
                                    assign[idx] = None;
                                }
                                return 0;
                            }
                            None => {
                                assign[v] = Some(false);
                                trail.push(v);
                                changed = true;
                            }
                            Some(false) => {}
                        }
                    }
                }
            }
            for &[a, b, c] in triads {
                let vals = [assign[a], assign[b], assign[c]];
                let trues = vals.iter().filter(|&&v| v == Some(true)).count();
                let falses = vals.iter().filter(|&&v| v == Some(false)).count();
                if trues > 1 || falses == 3 {
                    for idx in trail {
                        assign[idx] = None;
                    }
                    return 0;
                }
                if trues == 0 && falses == 2 {
                    for &idx in &[a, b, c] {
                        if assign[idx].is_none() {
                            assign[idx] = Some(true);
                            trail.push(idx);
                            changed = true;
                        }
                    }
                }
            }
        }

        let next = assign.iter().position(|v| v.is_none());
        let count = match next {
            None => 1,
            Some(idx) => {
                let mut total = 0;
                assign[idx] = Some(true);
                total += search(assign, adj, triads);
                assign[idx] = Some(false);
                total += search(assign, adj, triads);
                assign[idx] = None;
                total
            }
        };

        for idx in trail {
            assign[idx] = None;
        }
        count
    }

    let mut assign = vec![None; n];
    let colorings = search(&mut assign, &adj, &triads);

    let passed = d2_valid == d2_total && n == 33 && triads.len() >= 16 && colorings == 0;
    KochenSpeckerMinimalityAudit {
        d2_tested_antipodal_pairs: d2_total,
        d2_valid_binary_pairs: d2_valid,
        d3_ray_count: n,
        d3_orthogonal_pairs: pair_count,
        d3_orthogonal_triads: triads.len(),
        d3_noncontextual_colorings: colorings,
        passed,
    }
}

// =================================================================================================
// Audit 4: {3,4,3,4} Non-Amenable Pointer Contraction vs Z^4 & M_24 Global Unitary Purity
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct PointerScalingRow {
    pub depth: u32,
    pub exact_cusp_shell_volume: u64,
    pub lower_bound_18_pow_d: u64,
    pub amenable_z4_volume: u64,
    pub nonamenable_cusp_coherence_log10: f64,
    pub nonamenable_18pow_coherence_log10: f64,
    pub amenable_z4_coherence_log10: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct NonAmenablePointerAudit {
    pub delta: f64,
    pub scaling_rows: Vec<PointerScalingRow>,
    pub m24_evolution_steps: usize,
    pub m24_max_trace_drift: f64,
    pub m24_max_purity_drift: f64,
    pub passed: bool,
}

/// Exact `{3,4,3,4}` cusp shell recurrence from `Vibe.CuspGrowth`:
/// `N_0 = 1, N_1 = 18, N_2 = 330, N_3 = 6034`, and `N_{n+3} = 21 N_{n+2} - 51 N_{n+1} + 23 N_n`.
pub fn exact_cusp_shell(d: u32) -> u64 {
    match d {
        0 => 1,
        1 => 18,
        2 => 330,
        3 => 6034,
        _ => {
            let mut n0: u64 = 18;
            let mut n1: u64 = 330;
            let mut n2: u64 = 6034;
            for _ in 4..=d {
                let next = 21 * n2 + 23 * n0 - 51 * n1;
                n0 = n1;
                n1 = n2;
                n2 = next;
            }
            n2
        }
    }
}

pub fn run_nonamenable_pointer_audit(smoke: bool) -> NonAmenablePointerAudit {
    let delta = 0.2_f64;
    let max_depth = 6_u32;
    let log10_factor = (1.0 - delta).log10();

    let scaling_rows: Vec<PointerScalingRow> = (1..=max_depth)
        .map(|d| {
            let v_cusp = exact_cusp_shell(d);
            let v_18 = 18_u64.pow(d);
            let side = 2 * (d as u64) + 1;
            let v_z4 = side * side * side * side;
            PointerScalingRow {
                depth: d,
                exact_cusp_shell_volume: v_cusp,
                lower_bound_18_pow_d: v_18,
                amenable_z4_volume: v_z4,
                nonamenable_cusp_coherence_log10: (v_cusp as f64) * log10_factor,
                nonamenable_18pow_coherence_log10: (v_18 as f64) * log10_factor,
                amenable_z4_coherence_log10: (v_z4 as f64) * log10_factor,
            }
        })
        .collect();

    let u = cyclotomic_mixer_24x24();
    let u_dag = u.adjoint();
    let mut rho = DMatrix::<Complex64>::zeros(24, 24);
    rho[(0, 0)] = Complex64::new(0.6, 0.0);
    rho[(1, 1)] = Complex64::new(0.4, 0.0);
    rho[(0, 1)] = Complex64::new(0.3, 0.2);
    rho[(1, 0)] = Complex64::new(0.3, -0.2);

    let trace_0 = rho.trace().re;
    let purity_0 = (&rho * &rho).trace().re;
    let steps = if smoke { 10 } else { 20 };
    let mut cur = rho;
    let mut max_trace_drift: f64 = 0.0;
    let mut max_purity_drift: f64 = 0.0;

    for _ in 0..steps {
        cur = &u * &cur * &u_dag;
        let tr_t = cur.trace().re;
        let pur_t = (&cur * &cur).trace().re;
        let td = (tr_t - trace_0).abs();
        let pd = (pur_t - purity_0).abs();
        if td > max_trace_drift {
            max_trace_drift = td;
        }
        if pd > max_purity_drift {
            max_purity_drift = pd;
        }
    }

    let scaling_ok = scaling_rows.iter().all(|r| {
        let cusp_ge = r.exact_cusp_shell_volume >= r.lower_bound_18_pow_d;
        if r.depth >= 3 {
            cusp_ge
                && r.lower_bound_18_pow_d > r.amenable_z4_volume
                && r.nonamenable_cusp_coherence_log10 <= r.nonamenable_18pow_coherence_log10
                && r.nonamenable_18pow_coherence_log10 < r.amenable_z4_coherence_log10
        } else {
            cusp_ge
        }
    });

    let passed = scaling_ok && max_trace_drift < 1e-13 && max_purity_drift < 1e-13;
    NonAmenablePointerAudit {
        delta,
        scaling_rows,
        m24_evolution_steps: steps,
        m24_max_trace_drift: max_trace_drift,
        m24_max_purity_drift: max_purity_drift,
        passed,
    }
}

// =================================================================================================
// Negative Controls & Top-Level Report
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct NegativeControlsAudit {
    pub signed_perm_24x24_max_defect_all_p: f64,
    pub real_local_tomography_excess_n3: usize,
    pub quat_local_tomography_deficit_n3: usize,
    pub d2_admits_noncontextual_valuation: bool,
    pub z4_exceeds_18pow_at_d2: bool,
    pub all_negative_controls_verified: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct QuantumNecessityPayload {
    pub crate_name: String,
    pub mode: String,
    pub lp_born_uniqueness: LpBornUniquenessAudit,
    pub complex_field_and_renou: ComplexFieldAndRenouAudit,
    pub kochen_specker_minimality: KochenSpeckerMinimalityAudit,
    pub nonamenable_pointer_selection: NonAmenablePointerAudit,
    pub negative_controls: NegativeControlsAudit,
    pub scope_boundaries: Vec<String>,
    pub all_checks_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct QuantumNecessityReport {
    pub payload_sha256: String,
    pub payload: QuantumNecessityPayload,
}

pub fn run_suite(smoke: bool) -> QuantumNecessityReport {
    let a1 = run_lp_born_uniqueness_audit();
    let a2 = run_complex_field_and_renou_audit();
    let a3 = run_kochen_specker_minimality_audit();
    let a4 = run_nonamenable_pointer_audit(smoke);

    let signed_perm_24x24_max_defect_all_p = a1
        .defect_rows
        .iter()
        .map(|r| r.signed_perm_24x24_max_defect)
        .fold(0.0_f64, f64::max);

    let row_n3 = a2
        .local_tomography_rows
        .iter()
        .find(|r| r.n == 3)
        .expect("n=3 tomography row");
    let real_local_tomography_excess_n3 = row_n3.dim_r_n2 - row_n3.dim_r_sq;
    let quat_local_tomography_deficit_n3 = row_n3.dim_h_sq - row_n3.dim_h_n2;

    let d2_admits_noncontextual_valuation =
        a3.d2_valid_binary_pairs == a3.d2_tested_antipodal_pairs;
    let row_d2 = a4
        .scaling_rows
        .iter()
        .find(|r| r.depth == 2)
        .expect("D=2 pointer row");
    let z4_exceeds_18pow_at_d2 = row_d2.amenable_z4_volume > row_d2.lower_bound_18_pow_d;

    let all_negative_controls_verified = signed_perm_24x24_max_defect_all_p < 1e-13
        && real_local_tomography_excess_n3 == 9
        && quat_local_tomography_deficit_n3 == 72
        && d2_admits_noncontextual_valuation
        && z4_exceeds_18pow_at_d2;

    let negative_controls = NegativeControlsAudit {
        signed_perm_24x24_max_defect_all_p,
        real_local_tomography_excess_n3,
        quat_local_tomography_deficit_n3,
        d2_admits_noncontextual_valuation,
        z4_exceeds_18pow_at_d2,
        all_negative_controls_verified,
    };

    let scope_boundaries = vec![
        "Linear state-space structure and operational local tomography are explicit input postulates; the theorems prove what is uniquely forced given those postulates".to_string(),
        "The real-QM SDP ceiling T_R <= 7.6605 is cited from Renou et al. (Nature 2021) rather than re-proved inside Lean; Lean and Rust prove exact complex achievability T_C = 6*sqrt(2) > 7.6605".to_string(),
        "Global unitary evolution U rho U^dagger preserves exact trace and purity Tr(rho^2) identically; single-shot stochastic outcome actualization (collapse) is not derived from global unitarity alone".to_string(),
        "Non-amenable {3,4,3,4} pointer-basis selection proves doubly-exponential off-diagonal coherence contraction in reduced subsystems relative to amenable Z^4 while keeping global dynamics strictly reversible".to_string(),
    ];

    let all_checks_passed = a1.passed
        && a2.passed
        && a3.passed
        && a4.passed
        && negative_controls.all_negative_controls_verified
        && scope_boundaries.len() == 4;

    let payload = QuantumNecessityPayload {
        crate_name: "reversible-nonamenable-quantum-necessity-rust".to_string(),
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        lp_born_uniqueness: a1,
        complex_field_and_renou: a2,
        kochen_specker_minimality: a3,
        nonamenable_pointer_selection: a4,
        negative_controls,
        scope_boundaries,
        all_checks_passed,
    };

    let canonical = to_pretty_json_deterministic(&payload).expect("serialize deterministic payload");
    let mut hasher = Sha256::new();
    hasher.update(canonical.as_bytes());
    let payload_sha256 = hasher
        .finalize()
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect::<String>();

    QuantumNecessityReport {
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
    let _emit_json = args.json || args.out.is_none();
    let report = run_suite(smoke);
    assert!(
        report.payload.all_checks_passed,
        "reversible-nonamenable-quantum-necessity-rust failed internal audit checks: a1={} a2={} a3={} a4={} neg={}",
        report.payload.lp_born_uniqueness.passed,
        report.payload.complex_field_and_renou.passed,
        report.payload.kochen_specker_minimality.passed,
        report.payload.nonamenable_pointer_selection.passed,
        report.payload.negative_controls.all_negative_controls_verified,
    );

    let json = to_pretty_json_deterministic(&report).expect("serialize deterministic report");
    if let Some(out_path) = args.out {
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
    fn test_lp_born_uniqueness() {
        let a = run_lp_born_uniqueness_audit();
        assert!(a.passed, "lp born audit failed: {:?}", a);
        assert!(a.m24_unitarity_frob_err < 1e-13);
        assert!(a.m24_defect_at_p2 < 1e-13);
        assert!(a.m24_min_defect_p_ne_2 > 0.4);
    }

    #[test]
    fn test_complex_field_and_renou() {
        let a = run_complex_field_and_renou_audit();
        assert!(a.passed, "complex field & renou audit failed: {:?}", a);
        assert!((a.complex_score - a.exact_six_sqrt_two).abs() < 1e-12);
        assert!(a.strict_gap > 0.824);
    }

    #[test]
    fn test_kochen_specker_minimality() {
        let a = run_kochen_specker_minimality_audit();
        assert!(a.passed, "kochen-specker audit failed: {:?}", a);
        assert_eq!(a.d2_valid_binary_pairs, 1000);
        assert_eq!(a.d3_ray_count, 33);
        assert_eq!(a.d3_noncontextual_colorings, 0);
    }

    #[test]
    fn test_nonamenable_pointer_selection() {
        let a = run_nonamenable_pointer_audit(true);
        assert!(a.passed, "pointer selection audit failed: {:?}", a);
        assert!(a.m24_max_trace_drift < 1e-13);
        assert!(a.m24_max_purity_drift < 1e-13);
    }

    #[test]
    fn test_bit_exact_determinism() {
        let r1 = run_suite(true);
        let r2 = run_suite(true);
        assert!(r1.payload.all_checks_passed);
        assert_eq!(r1.payload_sha256, r2.payload_sha256);
    }
}
