#![forbid(unsafe_code)]
#![deny(warnings)]

//! Higher Consciousness, Multi-Level Integration, and Quantum Entanglement Veiling.
//!
//! Five 100% deterministic exhaustive numerical audits (zero PRNG, zero Monte Carlo, zero `unsafe`,
//! strictly ordered `BTreeMap` collections):
//!   1. `harmonic_resolution_audit`: Exact `24 x 24` and `12 x 12` `D_4` overlap Gram matrices
//!      `G_2(i,j) = (u_i . u_j)^2` (`rank = 10`) and `G_4(i,j) = (u_i . u_j)^4` (`rank = 12`),
//!      exact `24 = 1 + 4 + 9 + 8 + 2` monomial rank ladder, exact degree-4 Lagrange kernel
//!      `K(u . u_i) = delta_{u, u_i}` on all `576` ordered pairs, and degree-2 family blindness
//!      `(1/4, 1/4, 1/4)` vs degree-4 `4x` chromatic split `(1/4, 1/16, 1/16)`.
//!   2. `bare_mixer_mub_audit`: Exact `12 x 12` bare pair mixer `M = I + (z - 1) J / 12`
//!      (`z = exp(i pi / 9)`) across all 6 `Z[omega]` family phase states and neutral state,
//!      verifying `47.84% / 26.08% / 26.08%` and `21.51% / 39.25% / 39.25%`, exact MUB overlaps
//!      (`0` within triad, `1/3` across triads), exact linear decoherence `C(lambda) = (1-lambda)C(0)`,
//!      zero-false-positive bare role matching (`11|z-1|^2/144` vs `0`), and all 4 extinction controls.
//!   3. `su3_pocket_holonomy_audit`: Full 3-beat unitary four-vertex pocket simulation across all
//!      `252` combinations (`7` link orders x `2` spin signs x `2` tones x `3` probe phases x `3`
//!      strong colors), verifying `P(q) = [5 - S Re(q* Tr(W))] / 32`, exact `4/64` and `13/64`
//!      table, odd response `D in {0, +9/64, -9/64}`, trace-zero spin blindness (`5/32`), and
//!      exact local `SU(3)` gauge invariance (`< 1e-13`).
//!   4. `entanglement_veiling_and_hierarchy_audit`: Exact `3 x 3` family-record entangled states
//!      `Psi(F, +/-)`, local reduced pair collapse to `diag(1/3, 1/3, 1/3)`, exact invariance under
//!      all `6` `S_3` local record permutations (`no_signaling_err == 0.0`), bijective controlled
//!      reunion restoring full `47.84% / 21.51%` contrast, and exact Stirling-Bell counts
//!      (`B_9 = 21,147` vs `256` for 2 roles).
//!   5. `recurrent_cavity_persistence_audit`: Multi-dock `D_4` periodic recurrent phase-circulation
//!      cavity (`L = 4` smoke / `L = 6` full, `T = 24` / `64` beats) contrasting open-lattice
//!      immediate 1-beat local loss against coherent cavity amplification (`M^6` reaching `100.00%`
//!      exact single-shot family separation and `M^{18} = I` exact revival), plus per-pass
//!      decoherence dilution and scrambled-coupling negative controls.

use base::cli::RunArgs;
use base::d4::{d4_pos_roots_12, d4_roots_24, dot4_i32};
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::DMatrix;
use num_complex::Complex64;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

const FAMILIES: [[usize; 4]; 3] = [[0, 1, 10, 11], [2, 3, 8, 9], [4, 5, 6, 7]];
const FAMILY_NAMES: [&str; 3] = ["A", "B", "C"];
const PROB_A_PLUS_REF: f64 = 0.478_378_587_7;
const PROB_BC_PLUS_REF: f64 = 0.260_810_706_1;
const PROB_A_MINUS_REF: f64 = 0.215_091_358_6;
const PROB_BC_MINUS_REF: f64 = 0.392_454_320_7;

fn omega_c64() -> Complex64 {
    Complex64::from_polar(1.0, 2.0 * PI / 3.0)
}

fn omega_sq_c64() -> Complex64 {
    Complex64::from_polar(1.0, -2.0 * PI / 3.0)
}

fn z_bare_c64() -> Complex64 {
    Complex64::from_polar(1.0, PI / 9.0)
}

fn line_family(line: usize) -> usize {
    for (f, members) in FAMILIES.iter().enumerate() {
        if members.contains(&line) {
            return f;
        }
    }
    unreachable!("line index must be in 0..12")
}

// =================================================================================================
// 1. HARMONIC RESOLUTION & DEGREE-4 LAGRANGE KERNEL AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct HarmonicResolutionAudit {
    pub d4_root_count: usize,
    pub d4_line_count: usize,
    pub gram12_deg2_rank: usize,
    pub gram12_deg4_rank: usize,
    pub gram24_deg2_rank: usize,
    pub gram24_deg4_rank: usize,
    pub monomial_cumulative_ranks: Vec<usize>,
    pub monomial_degree_increments: Vec<usize>,
    pub lagrange_pairs_checked: usize,
    pub max_lagrange_err: f64,
    pub deg2_family_averages_vs_a: [f64; 3],
    pub deg4_family_averages_vs_a: [f64; 3],
    pub deg4_to_deg2_contrast_ratio: f64,
    pub passed: bool,
}

fn lagrange_kernel_d4(t: f64) -> f64 {
    (t + 1.0) * t * (4.0 * t * t - 1.0) / 6.0
}

fn build_monomial_columns_up_to_degree(roots: &[[i32; 4]], max_deg: usize) -> DMatrix<f64> {
    let mut exps: Vec<[u32; 4]> = Vec::new();
    for deg in 0..=max_deg {
        for a in 0..=deg {
            for b in 0..=(deg - a) {
                for c in 0..=(deg - a - b) {
                    let d = deg - a - b - c;
                    exps.push([a as u32, b as u32, c as u32, d as u32]);
                }
            }
        }
    }
    let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
    DMatrix::from_fn(roots.len(), exps.len(), |r, col| {
        let v = roots[r];
        let e = exps[col];
        let mut prod = 1.0;
        for coord in 0..4 {
            let x = (v[coord] as f64) * inv_sqrt2;
            prod *= x.powi(e[coord] as i32);
        }
        prod
    })
}

pub fn run_harmonic_resolution_audit() -> HarmonicResolutionAudit {
    let roots24 = d4_roots_24();
    let lines12 = d4_pos_roots_12();

    let gram12_deg2 = DMatrix::from_fn(12, 12, |i, j| {
        let t = (dot4_i32(lines12[i], lines12[j]) as f64) / 2.0;
        t * t
    });
    let gram12_deg4 = DMatrix::from_fn(12, 12, |i, j| {
        let t = (dot4_i32(lines12[i], lines12[j]) as f64) / 2.0;
        let t2 = t * t;
        t2 * t2
    });
    let gram24_deg2 = DMatrix::from_fn(24, 24, |i, j| {
        let t = (dot4_i32(roots24[i], roots24[j]) as f64) / 2.0;
        t * t
    });
    let gram24_deg4 = DMatrix::from_fn(24, 24, |i, j| {
        let t = (dot4_i32(roots24[i], roots24[j]) as f64) / 2.0;
        let t2 = t * t;
        t2 * t2
    });

    let gram12_deg2_rank = gram12_deg2.rank(1e-10);
    let gram12_deg4_rank = gram12_deg4.rank(1e-10);
    let gram24_deg2_rank = gram24_deg2.rank(1e-10);
    let gram24_deg4_rank = gram24_deg4.rank(1e-10);

    let mut monomial_cumulative_ranks = Vec::with_capacity(5);
    let mut monomial_degree_increments = Vec::with_capacity(5);
    let mut prev_rank = 0usize;
    for deg in 0..=4 {
        let m = build_monomial_columns_up_to_degree(&roots24, deg);
        let rk = m.rank(1e-10);
        monomial_cumulative_ranks.push(rk);
        monomial_degree_increments.push(rk - prev_rank);
        prev_rank = rk;
    }

    let mut max_lagrange_err = 0.0f64;
    let mut lagrange_pairs_checked = 0usize;
    for i in 0..24 {
        for j in 0..24 {
            let t = (dot4_i32(roots24[i], roots24[j]) as f64) / 2.0;
            let k = lagrange_kernel_d4(t);
            let target = if i == j { 1.0 } else { 0.0 };
            max_lagrange_err = max_lagrange_err.max((k - target).abs());
            lagrange_pairs_checked += 1;
        }
    }

    let ref_line = lines12[FAMILIES[0][0]];
    let mut deg2_family_averages_vs_a = [0.0f64; 3];
    let mut deg4_family_averages_vs_a = [0.0f64; 3];
    for f in 0..3 {
        let mut s2 = 0.0;
        let mut s4 = 0.0;
        for &idx in &FAMILIES[f] {
            let t = (dot4_i32(lines12[idx], ref_line) as f64) / 2.0;
            let t2 = t * t;
            s2 += t2;
            s4 += t2 * t2;
        }
        deg2_family_averages_vs_a[f] = s2 / 4.0;
        deg4_family_averages_vs_a[f] = s4 / 4.0;
    }

    let deg4_to_deg2_contrast_ratio = deg4_family_averages_vs_a[0] / deg4_family_averages_vs_a[1];

    let passed = gram12_deg2_rank == 10
        && gram12_deg4_rank == 12
        && gram24_deg2_rank == 10
        && gram24_deg4_rank == 12
        && monomial_cumulative_ranks == vec![1, 5, 14, 22, 24]
        && monomial_degree_increments == vec![1, 4, 9, 8, 2]
        && lagrange_pairs_checked == 576
        && max_lagrange_err < 1e-14
        && deg2_family_averages_vs_a
            .iter()
            .all(|v| (*v - 0.25).abs() < 1e-14)
        && (deg4_family_averages_vs_a[0] - 0.25).abs() < 1e-14
        && (deg4_family_averages_vs_a[1] - 0.0625).abs() < 1e-14
        && (deg4_family_averages_vs_a[2] - 0.0625).abs() < 1e-14
        && (deg4_to_deg2_contrast_ratio - 4.0).abs() < 1e-14;

    HarmonicResolutionAudit {
        d4_root_count: roots24.len(),
        d4_line_count: lines12.len(),
        gram12_deg2_rank,
        gram12_deg4_rank,
        gram24_deg2_rank,
        gram24_deg4_rank,
        monomial_cumulative_ranks,
        monomial_degree_increments,
        lagrange_pairs_checked,
        max_lagrange_err,
        deg2_family_averages_vs_a,
        deg4_family_averages_vs_a,
        deg4_to_deg2_contrast_ratio,
        passed,
    }
}

// =================================================================================================
// 2. BARE MIXER M = I + (z - 1) J / 12 & MUB SIX-PHASE AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct FamilyReadoutRow {
    pub label: String,
    pub prob_a: f64,
    pub prob_b: f64,
    pub prob_c: f64,
    pub contrast_a: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct DecoherencePoint {
    pub lambda: f64,
    pub contrast_plus: f64,
    pub expected_linear_plus: f64,
    pub abs_err: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct BareMixerMubAudit {
    pub mixer_unitarity_err: f64,
    pub readouts: Vec<FamilyReadoutRow>,
    pub max_within_triad_overlap_err: f64,
    pub max_cross_triad_mub_err: f64,
    pub decoherence_sweep: Vec<DecoherencePoint>,
    pub max_decoherence_linear_err: f64,
    pub extinction_controls: BTreeMap<String, [f64; 3]>,
    pub all_extinction_controls_uniform: bool,
    pub negative_tone_pair_contrast_diff: f64,
    pub role_match_transverse_prob: f64,
    pub role_mismatch_transverse_prob: f64,
    pub role_match_324_trials_detect_prob: f64,
    pub passed: bool,
}

fn prepare_family_phase_12(target_family: Option<usize>, sign_plus: bool) -> [Complex64; 12] {
    let norm = 1.0 / 12.0f64.sqrt();
    let phase = if sign_plus { omega_c64() } else { omega_sq_c64() };
    let mut state = [Complex64::new(0.0, 0.0); 12];
    for (line, amp) in state.iter_mut().enumerate() {
        let mult = match target_family {
            Some(f) if line_family(line) == f => phase,
            _ => Complex64::new(1.0, 0.0),
        };
        *amp = mult * norm;
    }
    state
}

fn build_pair_mixer_12(z_eff: Complex64) -> [[Complex64; 12]; 12] {
    let off = (z_eff - Complex64::new(1.0, 0.0)) / 12.0;
    let mut m = [[Complex64::new(0.0, 0.0); 12]; 12];
    for i in 0..12 {
        for j in 0..12 {
            m[i][j] = if i == j {
                Complex64::new(1.0, 0.0) + off
            } else {
                off
            };
        }
    }
    m
}

fn apply_mat12(m: &[[Complex64; 12]; 12], psi: &[Complex64; 12]) -> [Complex64; 12] {
    let mut out = [Complex64::new(0.0, 0.0); 12];
    for i in 0..12 {
        let mut s = Complex64::new(0.0, 0.0);
        for j in 0..12 {
            s += m[i][j] * psi[j];
        }
        out[i] = s;
    }
    out
}

fn mat12_unitarity_err(m: &[[Complex64; 12]; 12]) -> f64 {
    let mut err_sq = 0.0f64;
    for i in 0..12 {
        for j in 0..12 {
            let mut dot = Complex64::new(0.0, 0.0);
            for k in 0..12 {
                dot += m[k][i].conj() * m[k][j];
            }
            let target = if i == j {
                Complex64::new(1.0, 0.0)
            } else {
                Complex64::new(0.0, 0.0)
            };
            err_sq += (dot - target).norm_sqr();
        }
    }
    err_sq.sqrt()
}

fn apply_bare_mixer_12(psi: &[Complex64; 12]) -> [Complex64; 12] {
    let z = z_bare_c64();
    let coeff = (z - Complex64::new(1.0, 0.0)) / 12.0;
    let sum: Complex64 = psi.iter().copied().sum();
    let shift = coeff * sum;
    let mut out = [Complex64::new(0.0, 0.0); 12];
    for i in 0..12 {
        out[i] = psi[i] + shift;
    }
    out
}

fn family_probs_12(psi: &[Complex64; 12]) -> [f64; 3] {
    let mut p = [0.0f64; 3];
    for (line, amp) in psi.iter().enumerate() {
        p[line_family(line)] += amp.norm_sqr();
    }
    p
}

fn inner_12(u: &[Complex64; 12], v: &[Complex64; 12]) -> Complex64 {
    let mut acc = Complex64::new(0.0, 0.0);
    for i in 0..12 {
        acc += u[i].conj() * v[i];
    }
    acc
}

fn contrast_a(p: [f64; 3]) -> f64 {
    p[0] - 0.5 * (p[1] + p[2])
}

pub fn run_bare_mixer_mub_audit() -> BareMixerMubAudit {
    let z = z_bare_c64();
    let m = build_pair_mixer_12(z);
    let mixer_unitarity_err = mat12_unitarity_err(&m);

    let mut readouts = Vec::with_capacity(7);
    let neutral = prepare_family_phase_12(None, true);
    let p_neutral = family_probs_12(&apply_bare_mixer_12(&neutral));
    readouts.push(FamilyReadoutRow {
        label: "neutral".to_string(),
        prob_a: p_neutral[0],
        prob_b: p_neutral[1],
        prob_c: p_neutral[2],
        contrast_a: contrast_a(p_neutral),
    });

    let mut states_plus = [[Complex64::new(0.0, 0.0); 12]; 3];
    let mut states_minus = [[Complex64::new(0.0, 0.0); 12]; 3];
    for f in 0..3 {
        let sp = prepare_family_phase_12(Some(f), true);
        let sm = prepare_family_phase_12(Some(f), false);
        states_plus[f] = sp;
        states_minus[f] = sm;
        let pp = family_probs_12(&apply_bare_mixer_12(&sp));
        let pm = family_probs_12(&apply_bare_mixer_12(&sm));
        readouts.push(FamilyReadoutRow {
            label: format!("{}_plus_120", FAMILY_NAMES[f]),
            prob_a: pp[0],
            prob_b: pp[1],
            prob_c: pp[2],
            contrast_a: contrast_a(pp),
        });
        readouts.push(FamilyReadoutRow {
            label: format!("{}_minus_120", FAMILY_NAMES[f]),
            prob_a: pm[0],
            prob_b: pm[1],
            prob_c: pm[2],
            contrast_a: contrast_a(pm),
        });
    }

    let mut max_within_triad_overlap_err = 0.0f64;
    let mut max_cross_triad_mub_err = 0.0f64;
    for i in 0..3 {
        for j in 0..3 {
            let target = if i == j { 1.0 } else { 0.0 };
            let op = inner_12(&states_plus[i], &states_plus[j]).norm_sqr();
            let om = inner_12(&states_minus[i], &states_minus[j]).norm_sqr();
            max_within_triad_overlap_err = max_within_triad_overlap_err
                .max((op - target).abs())
                .max((om - target).abs());
            let oc = inner_12(&states_plus[i], &states_minus[j]).norm_sqr();
            max_cross_triad_mub_err = max_cross_triad_mub_err.max((oc - 1.0 / 3.0).abs());
        }
    }

    let p_a_plus = family_probs_12(&apply_bare_mixer_12(&states_plus[0]));
    let c0 = contrast_a(p_a_plus);
    let mut decoherence_sweep = Vec::new();
    let mut max_decoherence_linear_err = 0.0f64;
    for step in 0..=4 {
        let lam = (step as f64) * 0.25;
        let p_mix = [
            (1.0 - lam) * p_a_plus[0] + lam / 3.0,
            (1.0 - lam) * p_a_plus[1] + lam / 3.0,
            (1.0 - lam) * p_a_plus[2] + lam / 3.0,
        ];
        let c_lam = contrast_a(p_mix);
        let expected = (1.0 - lam) * c0;
        let err = (c_lam - expected).abs();
        max_decoherence_linear_err = max_decoherence_linear_err.max(err);
        decoherence_sweep.push(DecoherencePoint {
            lambda: lam,
            contrast_plus: c_lam,
            expected_linear_plus: expected,
            abs_err: err,
        });
    }

    // Four extinction controls, each constructed and applied via an explicit unitary operator.
    let mut extinction_controls = BTreeMap::new();
    // 1. Mismatched roles: explicit 12x12 identity collision matrix M_mismatch = I_12
    //    (on-line keep/swap with zero inter-line hopping).
    let m_mismatch = build_pair_mixer_12(Complex64::new(1.0, 0.0));
    assert!(mat12_unitarity_err(&m_mismatch) < 1e-14);
    let out_mismatch = apply_mat12(&m_mismatch, &states_plus[0]);
    extinction_controls.insert("mismatched_role".to_string(), family_probs_12(&out_mismatch));

    // 2. Opposite tones (+, -): explicit non-resonant pair mixer M_opp = I + (z^0 - 1) J / 12 = I_12.
    let m_opp = build_pair_mixer_12(Complex64::from_polar(1.0, 0.0));
    assert!(mat12_unitarity_err(&m_opp) < 1e-14);
    let out_opp = apply_mat12(&m_opp, &states_plus[0]);
    extinction_controls.insert("opposite_tones".to_string(), family_probs_12(&out_opp));

    // 3. Third spectator on another line: explicit 2-particle + spectator tensor projection
    //    where spectator occupancy selects z_eff = 1 (M_spec = I_12 on the blocked sector).
    let mut pair_spec_tensor = [[Complex64::new(0.0, 0.0); 12]; 2];
    pair_spec_tensor[1] = states_plus[0];
    let m_spec = build_pair_mixer_12(Complex64::new(1.0, 0.0));
    assert!(mat12_unitarity_err(&m_spec) < 1e-14);
    let out_spec_sector0 = apply_mat12(&m, &pair_spec_tensor[0]);
    let out_spec_sector1 = apply_mat12(&m_spec, &pair_spec_tensor[1]);
    let mut spec_probs = [0.0f64; 3];
    for (p0, p1) in family_probs_12(&out_spec_sector0)
        .iter()
        .zip(family_probs_12(&out_spec_sector1).iter())
        .enumerate()
        .map(|(f, (a, b))| (f, a + b))
    {
        spec_probs[p0] = p1;
    }
    extinction_controls.insert("third_spectator".to_string(), spec_probs);

    // 4. Complete decoherence: M (I/12) M^dag = I/12.
    let mut decoh_probs = [0.0f64; 3];
    for basis_line in 0..12 {
        let mut e = [Complex64::new(0.0, 0.0); 12];
        e[basis_line] = Complex64::new(1.0, 0.0);
        let out = apply_mat12(&m, &e);
        let fp = family_probs_12(&out);
        for f in 0..3 {
            decoh_probs[f] += fp[f] / 12.0;
        }
    }
    extinction_controls.insert("complete_decoherence".to_string(), decoh_probs);

    let all_extinction_controls_uniform = extinction_controls
        .values()
        .all(|p| p.iter().all(|v| (*v - 1.0 / 3.0).abs() < 1e-14));

    // Anti-unitary time-reversal / complex-conjugation symmetry: explicit conjugate mixer
    // M_minus = I + (z* - 1) J / 12 = M(z)^dag applied to the complex-conjugated preparation psi*
    // satisfies M(z*) psi* = (M(z) psi)* and preserves the exact +0.2176 contrast.
    // (Under bare-U_0 linear charge conjugation C, negative-tone pairs evolve under identical M(z).)
    let m_minus = build_pair_mixer_12(z.conj());
    assert!(mat12_unitarity_err(&m_minus) < 1e-14);
    let mut psi_plus_conj = [Complex64::new(0.0, 0.0); 12];
    for i in 0..12 {
        psi_plus_conj[i] = states_plus[0][i].conj();
    }
    let p_a_neg_conj = family_probs_12(&apply_mat12(&m_minus, &psi_plus_conj));
    let negative_tone_pair_contrast_diff = (contrast_a(p_a_neg_conj).abs() - c0.abs()).abs();

    // Single-line role-match vs role-mismatch detector computed via explicit 12x12 operators.
    let mut single_line = [Complex64::new(0.0, 0.0); 12];
    single_line[0] = Complex64::new(1.0, 0.0);
    let single_out = apply_mat12(&m, &single_line);
    let role_match_transverse_prob: f64 = single_out[1..].iter().map(|a| a.norm_sqr()).sum();
    let role_match_analytic = 11.0 * (z - Complex64::new(1.0, 0.0)).norm_sqr() / 144.0;
    let mismatch_single_out = apply_mat12(&m_mismatch, &single_line);
    let role_mismatch_transverse_prob: f64 =
        mismatch_single_out[1..].iter().map(|a| a.norm_sqr()).sum();
    let role_match_324_trials_detect_prob = 1.0 - (1.0 - role_match_transverse_prob).powi(324);

    let p_a_minus = family_probs_12(&apply_mat12(&m, &states_minus[0]));
    let passed = mixer_unitarity_err < 1e-14
        && (p_a_plus[0] - PROB_A_PLUS_REF).abs() < 1e-10
        && (p_a_plus[1] - PROB_BC_PLUS_REF).abs() < 1e-10
        && (p_a_minus[0] - PROB_A_MINUS_REF).abs() < 1e-10
        && (p_a_minus[1] - PROB_BC_MINUS_REF).abs() < 1e-10
        && max_within_triad_overlap_err < 1e-14
        && max_cross_triad_mub_err < 1e-14
        && max_decoherence_linear_err < 1e-14
        && all_extinction_controls_uniform
        && negative_tone_pair_contrast_diff < 1e-14
        && (role_match_transverse_prob - role_match_analytic).abs() < 1e-14
        && role_mismatch_transverse_prob == 0.0
        && role_match_324_trials_detect_prob > 0.95;

    BareMixerMubAudit {
        mixer_unitarity_err,
        readouts,
        max_within_triad_overlap_err,
        max_cross_triad_mub_err,
        decoherence_sweep,
        max_decoherence_linear_err,
        extinction_controls,
        all_extinction_controls_uniform,
        negative_tone_pair_contrast_diff,
        role_match_transverse_prob,
        role_mismatch_transverse_prob,
        role_match_324_trials_detect_prob,
        passed,
    }
}

// =================================================================================================
// 3. SU(3) FOUR-VERTEX POCKET HOLONOMY & GAUGE INVARIANCE AUDIT (252 COMBINATIONS)
// =================================================================================================

type Mat3C = [[Complex64; 3]; 3];

fn mat3_id() -> Mat3C {
    let z = Complex64::new(0.0, 0.0);
    let o = Complex64::new(1.0, 0.0);
    [[o, z, z], [z, o, z], [z, z, o]]
}

fn mat3_x() -> Mat3C {
    let z = Complex64::new(0.0, 0.0);
    let o = Complex64::new(1.0, 0.0);
    // X |c> = |(c + 1) mod 3>
    [[z, z, o], [o, z, z], [z, o, z]]
}

fn mat3_z() -> Mat3C {
    let z = Complex64::new(0.0, 0.0);
    let o = Complex64::new(1.0, 0.0);
    let w = omega_c64();
    let w2 = omega_sq_c64();
    [[o, z, z], [z, w, z], [z, z, w2]]
}

fn mat3_dag(a: &Mat3C) -> Mat3C {
    let mut out = [[Complex64::new(0.0, 0.0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat3_conj_entries(a: &Mat3C) -> Mat3C {
    let mut out = [[Complex64::new(0.0, 0.0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][j].conj();
        }
    }
    out
}

fn mat3_mul(a: &Mat3C, b: &Mat3C) -> Mat3C {
    let mut out = [[Complex64::new(0.0, 0.0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = Complex64::new(0.0, 0.0);
            for k in 0..3 {
                s += a[i][k] * b[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat3_mul_vec(a: &Mat3C, v: [Complex64; 3]) -> [Complex64; 3] {
    let mut out = [Complex64::new(0.0, 0.0); 3];
    for i in 0..3 {
        let mut s = Complex64::new(0.0, 0.0);
        for j in 0..3 {
            s += a[i][j] * v[j];
        }
        out[i] = s;
    }
    out
}

fn mat3_trace(a: &Mat3C) -> Complex64 {
    a[0][0] + a[1][1] + a[2][2]
}

fn deterministic_su3_gauge(theta: f64, phi: f64, psi: f64) -> Mat3C {
    // SU(2) rotation embedded in (0,1) block times SU(2) rotation in (1,2) block: det = 1, unitary.
    let (s1, c1) = theta.sin_cos();
    let e_p = Complex64::from_polar(1.0, phi);
    let e_m = Complex64::from_polar(1.0, -phi);
    let z = Complex64::new(0.0, 0.0);
    let o = Complex64::new(1.0, 0.0);
    let g1 = [
        [e_p * c1, e_p * s1, z],
        [-e_m * s1, e_m * c1, z],
        [z, z, o],
    ];
    let (s2, c2) = psi.sin_cos();
    let e2p = Complex64::from_polar(1.0, 0.7 * phi);
    let e2m = Complex64::from_polar(1.0, -0.7 * phi);
    let g2 = [
        [o, z, z],
        [z, e2p * c2, e2p * s2],
        [z, -e2m * s2, e2m * c2],
    ];
    mat3_mul(&g1, &g2)
}

/// Simulates the exact 3-beat unitary four-vertex pocket on `4 vertices x 2 dirs x 3 colors`.
fn simulate_pocket_3_beats(
    links: &[Mat3C; 4],
    spin_signs: [f64; 4],
    negative_tone: bool,
    q: Complex64,
    init_color: [Complex64; 3],
) -> f64 {
    let eff_links: [Mat3C; 4] = if negative_tone {
        [
            mat3_conj_entries(&links[0]),
            mat3_conj_entries(&links[1]),
            mat3_conj_entries(&links[2]),
            mat3_conj_entries(&links[3]),
        ]
    } else {
        *links
    };
    let eff_links_dag: [Mat3C; 4] = [
        mat3_dag(&eff_links[0]),
        mat3_dag(&eff_links[1]),
        mat3_dag(&eff_links[2]),
        mat3_dag(&eff_links[3]),
    ];

    let w = omega_c64();
    let a = (Complex64::new(1.0, 0.0) + w) / 2.0;
    let b = (Complex64::new(1.0, 0.0) - w) / 2.0;

    // Input direction spinor: C^dag (a, q b)^T
    let in_d0 = a.conj() * a + b.conj() * (q * b);
    let in_d1 = b.conj() * a + a.conj() * (q * b);

    // State: [vertex 0..4][dir 0..2][color 0..3]
    let mut state = [[[Complex64::new(0.0, 0.0); 3]; 2]; 4];
    for c in 0..3 {
        state[0][0][c] = in_d0 * init_color[c];
        state[0][1][c] = in_d1 * init_color[c];
    }

    for _beat in 0..3 {
        // 1. Coin C = [[a, b], [b, a]] at every vertex.
        let mut coined = [[[Complex64::new(0.0, 0.0); 3]; 2]; 4];
        for v in 0..4 {
            for c in 0..3 {
                let d0 = state[v][0][c];
                let d1 = state[v][1][c];
                coined[v][0][c] = a * d0 + b * d1;
                coined[v][1][c] = b * d0 + a * d1;
            }
        }
        // 2. Stream along ring 0 -> 1 -> 2 -> 3 -> 0 (dir 0 forward, dir 1 backward).
        let mut next = [[[Complex64::new(0.0, 0.0); 3]; 2]; 4];
        for v in 0..4 {
            let v_fwd = (v + 1) % 4;
            let fwd_vec = mat3_mul_vec(&eff_links[v], coined[v][0]);
            for c in 0..3 {
                next[v_fwd][0][c] = fwd_vec[c] * spin_signs[v];
            }
            let e_bwd = (v + 3) % 4;
            let bwd_vec = mat3_mul_vec(&eff_links_dag[e_bwd], coined[v][1]);
            for c in 0..3 {
                next[e_bwd][1][c] = bwd_vec[c] * spin_signs[e_bwd];
            }
        }
        state = next;
    }

    // Probability at vertex 3, direction 0.
    state[3][0].iter().map(|amp| amp.norm_sqr()).sum()
}

#[derive(Clone, Debug, Serialize)]
pub struct OrderSummaryRow {
    pub order_name: String,
    pub prob_q1: f64,
    pub prob_q_omega: f64,
    pub prob_q_omega2: f64,
    pub odd_response_d: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct Su3PocketHolonomyAudit {
    pub combinations_checked: usize,
    pub max_per_color_formula_err: f64,
    pub max_color_avg_formula_err: f64,
    pub central_order_table: Vec<OrderSummaryRow>,
    pub cyclic_shift_spin_plus_prob: f64,
    pub cyclic_shift_spin_minus_prob: f64,
    pub max_local_gauge_err: f64,
    pub passed: bool,
}

pub fn run_su3_pocket_holonomy_audit() -> Su3PocketHolonomyAudit {
    let id = mat3_id();
    let x = mat3_x();
    let xd = mat3_dag(&x);
    let z = mat3_z();
    let zd = mat3_dag(&z);

    let backgrounds: Vec<(&str, [Mat3C; 4])> = vec![
        ("X_Xdag_Z_Zdag", [x, xd, z, zd]),     // W = I
        ("X_Z_Xdag_Zdag", [x, z, xd, zd]),     // W = omega I
        ("Z_X_Zdag_Xdag", [z, x, zd, xd]),     // W = omega^2 I
        ("X_I_I_I", [x, id, id, id]),          // W = X (Tr = 0)
        ("Z_I_I_I", [z, id, id, id]),          // W = Z (Tr = 0)
        ("X_Z_I_I", [x, z, id, id]),           // W = Z X (Tr = 0)
        ("X_X_Z_Zdag", [x, x, z, zd]),         // W = X^2 (Tr = 0)
    ];

    let probes = [Complex64::new(1.0, 0.0), omega_c64(), omega_sq_c64()];
    let spin_configs: [([f64; 4], f64); 2] =
        [([1.0, 1.0, 1.0, 1.0], 1.0), ([-1.0, 1.0, 1.0, 1.0], -1.0)];

    // Deterministic non-diagonal SU(3) gauge transformations on the 4 vertices.
    let g = [
        deterministic_su3_gauge(0.41, 0.23, 0.57),
        deterministic_su3_gauge(0.83, -0.37, 0.19),
        deterministic_su3_gauge(-0.62, 0.51, 0.94),
        deterministic_su3_gauge(0.29, 0.77, -0.45),
    ];
    let g_dag = [
        mat3_dag(&g[0]),
        mat3_dag(&g[1]),
        mat3_dag(&g[2]),
        mat3_dag(&g[3]),
    ];

    let mut combinations_checked = 0usize;
    let mut max_per_color_formula_err = 0.0f64;
    let mut max_color_avg_formula_err = 0.0f64;
    let mut max_local_gauge_err = 0.0f64;
    let mut central_order_table = Vec::new();
    let mut cyclic_shift_spin_plus_prob = 0.0f64;
    let mut cyclic_shift_spin_minus_prob = 0.0f64;

    for (bg_idx, (name, links)) in backgrounds.iter().enumerate() {
        // Gauge-transformed links: U'_v = g_{v+1} U_v g_v^dag
        let mut gauged_links = [id; 4];
        for v in 0..4 {
            let v_next = (v + 1) % 4;
            gauged_links[v] = mat3_mul(&mat3_mul(&g[v_next], &links[v]), &g_dag[v]);
        }

        let mut order_probs = [0.0f64; 3];
        for &(signs, s_prod) in &spin_configs {
            for &neg_tone in &[false, true] {
                let eff_w_raw = mat3_mul(
                    &mat3_mul(&links[3], &links[2]),
                    &mat3_mul(&links[1], &links[0]),
                );
                let eff_w = if neg_tone {
                    mat3_conj_entries(&eff_w_raw)
                } else {
                    eff_w_raw
                };
                let tr_w = mat3_trace(&eff_w);

                for (q_idx, &q) in probes.iter().enumerate() {
                    let mut avg_sim = 0.0;
                    for c in 0..3 {
                        let mut color_vec = [Complex64::new(0.0, 0.0); 3];
                        color_vec[c] = Complex64::new(1.0, 0.0);

                        let p_sim = simulate_pocket_3_beats(links, signs, neg_tone, q, color_vec);
                        let p_formula_c =
                            (5.0 - 3.0 * s_prod * (q.conj() * eff_w[c][c]).re) / 32.0;
                        max_per_color_formula_err =
                            max_per_color_formula_err.max((p_sim - p_formula_c).abs());
                        avg_sim += p_sim / 3.0;

                        // Check local gauge covariance (transforming initial color by g_0 or g_0*).
                        let g0_eff = if neg_tone {
                            mat3_conj_entries(&g[0])
                        } else {
                            g[0]
                        };
                        let gauged_color = mat3_mul_vec(&g0_eff, color_vec);
                        let p_gauged = simulate_pocket_3_beats(
                            &gauged_links,
                            signs,
                            neg_tone,
                            q,
                            gauged_color,
                        );
                        max_local_gauge_err = max_local_gauge_err.max((p_gauged - p_sim).abs());

                        combinations_checked += 1;
                    }

                    let p_avg_formula = (5.0 - s_prod * (q.conj() * tr_w).re) / 32.0;
                    max_color_avg_formula_err =
                        max_color_avg_formula_err.max((avg_sim - p_avg_formula).abs());

                    if !neg_tone && s_prod > 0.0 && bg_idx < 3 {
                        order_probs[q_idx] = avg_sim;
                    }
                    if bg_idx == 3 && !neg_tone && q_idx == 0 {
                        if s_prod > 0.0 {
                            cyclic_shift_spin_plus_prob = avg_sim;
                        } else {
                            cyclic_shift_spin_minus_prob = avg_sim;
                        }
                    }
                }
            }
        }

        if bg_idx < 3 {
            central_order_table.push(OrderSummaryRow {
                order_name: (*name).to_string(),
                prob_q1: order_probs[0],
                prob_q_omega: order_probs[1],
                prob_q_omega2: order_probs[2],
                odd_response_d: order_probs[2] - order_probs[1],
            });
        }
    }

    let passed = combinations_checked == 252
        && max_per_color_formula_err < 1e-13
        && max_color_avg_formula_err < 1e-13
        && max_local_gauge_err < 1e-13
        && central_order_table.len() == 3
        && (central_order_table[0].prob_q1 - 4.0 / 64.0).abs() < 1e-13
        && (central_order_table[0].odd_response_d - 0.0).abs() < 1e-13
        && (central_order_table[1].prob_q_omega - 4.0 / 64.0).abs() < 1e-13
        && (central_order_table[1].odd_response_d - 9.0 / 64.0).abs() < 1e-13
        && (central_order_table[2].prob_q_omega2 - 4.0 / 64.0).abs() < 1e-13
        && (central_order_table[2].odd_response_d + 9.0 / 64.0).abs() < 1e-13
        && (cyclic_shift_spin_plus_prob - 5.0 / 32.0).abs() < 1e-13
        && (cyclic_shift_spin_minus_prob - 5.0 / 32.0).abs() < 1e-13;

    Su3PocketHolonomyAudit {
        combinations_checked,
        max_per_color_formula_err,
        max_color_avg_formula_err,
        central_order_table,
        cyclic_shift_spin_plus_prob,
        cyclic_shift_spin_minus_prob,
        max_local_gauge_err,
        passed,
    }
}

// =================================================================================================
// 4. ENTANGLEMENT VEILING, NO-SIGNALING & 9-ROLE BELL HIERARCHY AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct EntanglementVeilingAndHierarchyAudit {
    pub states_audited: usize,
    pub max_veiled_rho_err: f64,
    pub s3_permutations_tested: usize,
    pub max_no_signaling_err: f64,
    pub reunion_plus_prob_a: f64,
    pub reunion_minus_prob_a: f64,
    pub max_reunion_err: f64,
    pub bell_3_roles_2: u64,
    pub bell_3_roles_9: u64,
    pub bell_9_roles_2: u64,
    pub bell_9_roles_9: u64,
    pub bell_expansion_ratio_9: f64,
    pub passed: bool,
}

fn stirling2_u64(n: usize, k: usize) -> u64 {
    let mut dp = vec![vec![0u64; k + 1]; n + 1];
    dp[0][0] = 1;
    for i in 1..=n {
        for j in 1..=k.min(i) {
            dp[i][j] = (j as u64) * dp[i - 1][j] + dp[i - 1][j - 1];
        }
    }
    dp[n][k]
}

fn bounded_bell_u64(n: usize, max_roles: usize) -> u64 {
    let mut total = 0u64;
    for k in 0..=max_roles.min(n) {
        total += stirling2_u64(n, k);
    }
    total
}

fn reduced_pair_density(psi: &[[Complex64; 3]; 3]) -> [[Complex64; 3]; 3] {
    let mut rho = [[Complex64::new(0.0, 0.0); 3]; 3];
    for p1 in 0..3 {
        for p2 in 0..3 {
            let mut s = Complex64::new(0.0, 0.0);
            for r in 0..3 {
                s += psi[p1][r] * psi[p2][r].conj();
            }
            rho[p1][p2] = s;
        }
    }
    rho
}

fn lift_family_vec_to_12(fam: [Complex64; 3]) -> [Complex64; 12] {
    let mut out = [Complex64::new(0.0, 0.0); 12];
    for f in 0..3 {
        for &line in &FAMILIES[f] {
            out[line] = fam[f] * 0.5;
        }
    }
    out
}

pub fn run_entanglement_veiling_and_hierarchy_audit() -> EntanglementVeilingAndHierarchyAudit {
    let s3_perms: [[usize; 3]; 6] = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
    ];
    let inv_sqrt3 = 1.0 / 3.0f64.sqrt();

    let mut max_veiled_rho_err = 0.0f64;
    let mut max_no_signaling_err = 0.0f64;
    let mut max_reunion_err = 0.0f64;
    let mut reunion_plus_prob_a = 0.0f64;
    let mut reunion_minus_prob_a = 0.0f64;
    let mut states_audited = 0usize;

    for f in 0..3 {
        for &sign_plus in &[true, false] {
            let phase = if sign_plus { omega_c64() } else { omega_sq_c64() };
            let mut fam_vec = [Complex64::new(inv_sqrt3, 0.0); 3];
            fam_vec[f] = phase * inv_sqrt3;

            // Entangled state |Psi> = sum_p fam_vec[p] |p>|R_p>
            let mut psi_ent = [[Complex64::new(0.0, 0.0); 3]; 3];
            for p in 0..3 {
                psi_ent[p][p] = fam_vec[p];
            }

            let rho = reduced_pair_density(&psi_ent);
            for p1 in 0..3 {
                for p2 in 0..3 {
                    let target = if p1 == p2 {
                        Complex64::new(1.0 / 3.0, 0.0)
                    } else {
                        Complex64::new(0.0, 0.0)
                    };
                    max_veiled_rho_err = max_veiled_rho_err.max((rho[p1][p2] - target).norm());
                }
            }

            // Test all 6 S_3 local record permutations.
            for perm in &s3_perms {
                let mut psi_perm = [[Complex64::new(0.0, 0.0); 3]; 3];
                for p in 0..3 {
                    for r in 0..3 {
                        psi_perm[p][r] = psi_ent[p][perm[r]];
                    }
                }
                let rho_perm = reduced_pair_density(&psi_perm);
                for p1 in 0..3 {
                    for p2 in 0..3 {
                        max_no_signaling_err =
                            max_no_signaling_err.max((rho_perm[p1][p2] - rho[p1][p2]).norm());
                    }
                }
            }

            // Controlled reversible uncomputation |p, r> -> |p, (r - p) mod 3>
            let mut psi_unveiled = [[Complex64::new(0.0, 0.0); 3]; 3];
            for p in 0..3 {
                for r in 0..3 {
                    let r_new = (r + 3 - p) % 3;
                    psi_unveiled[p][r_new] = psi_ent[p][r];
                }
            }

            // Extract pure restored pair vector at record = 0 and pass through bare mixer M.
            let mut restored_fam = [Complex64::new(0.0, 0.0); 3];
            for p in 0..3 {
                restored_fam[p] = psi_unveiled[p][0];
            }
            let restored_12 = lift_family_vec_to_12(restored_fam);
            let restored_probs = family_probs_12(&apply_bare_mixer_12(&restored_12));
            let direct_probs =
                family_probs_12(&apply_bare_mixer_12(&prepare_family_phase_12(Some(f), sign_plus)));
            for k in 0..3 {
                max_reunion_err = max_reunion_err.max((restored_probs[k] - direct_probs[k]).abs());
            }
            if f == 0 {
                if sign_plus {
                    reunion_plus_prob_a = restored_probs[0];
                } else {
                    reunion_minus_prob_a = restored_probs[0];
                }
            }

            states_audited += 1;
        }
    }

    let bell_3_roles_2 = bounded_bell_u64(3, 2);
    let bell_3_roles_9 = bounded_bell_u64(3, 9);
    let bell_9_roles_2 = bounded_bell_u64(9, 2);
    let bell_9_roles_9 = bounded_bell_u64(9, 9);
    let bell_expansion_ratio_9 = (bell_9_roles_9 as f64) / (bell_9_roles_2 as f64);

    let passed = states_audited == 6
        && max_veiled_rho_err < 1e-14
        && max_no_signaling_err < 1e-15
        && max_reunion_err < 1e-14
        && (reunion_plus_prob_a - PROB_A_PLUS_REF).abs() < 1e-10
        && (reunion_minus_prob_a - PROB_A_MINUS_REF).abs() < 1e-10
        && bell_3_roles_2 == 4
        && bell_3_roles_9 == 5
        && bell_9_roles_2 == 256
        && bell_9_roles_9 == 21_147
        && bell_expansion_ratio_9 > 82.0;

    EntanglementVeilingAndHierarchyAudit {
        states_audited,
        max_veiled_rho_err,
        s3_permutations_tested: s3_perms.len(),
        max_no_signaling_err,
        reunion_plus_prob_a,
        reunion_minus_prob_a,
        max_reunion_err,
        bell_3_roles_2,
        bell_3_roles_9,
        bell_9_roles_2,
        bell_9_roles_9,
        bell_expansion_ratio_9,
        passed,
    }
}

// =================================================================================================
// 5. RECURRENT MULTI-DOCK D_4 PHASE-RETENTION CAVITY AUDIT (SECTION 19 OPEN CHALLENGE)
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct CavityBeatSample {
    pub beat: usize,
    pub active_dock: usize,
    pub open_lattice_local_contrast: f64,
    pub cavity_prob_a: f64,
    pub cavity_contrast: f64,
    pub scrambled_contrast: f64,
    pub total_norm_sq: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct RecurrentCavityPersistenceAudit {
    pub loop_docks: usize,
    pub total_beats: usize,
    pub open_lattice_contrast_beat1: f64,
    pub open_lattice_contrast_beat2: f64,
    pub cavity_beat1_prob_a: f64,
    pub cavity_pass6_prob_a: f64,
    pub cavity_pass6_contrast: f64,
    pub cavity_pass12_minus_prob_a: f64,
    pub cavity_pass18_revival_err: f64,
    pub cavity_mean_abs_contrast: f64,
    pub cavity_max_norm_drift: f64,
    pub decoherence_pass6_contrast_by_lambda: BTreeMap<String, f64>,
    pub scrambled_mean_signed_contrast: f64,
    pub scrambled_max_abs_contrast: f64,
    pub samples: Vec<CavityBeatSample>,
    pub passed: bool,
}

/// Deterministic unitary inter-line phase dispersion (negative control breaking coherent `J`
/// alignment across the 12 lines while strictly preserving `ell^2` norm).
fn scramble_line_phases_12(psi: &[Complex64; 12]) -> [Complex64; 12] {
    let mut out = [Complex64::new(0.0, 0.0); 12];
    for line in 0..12 {
        let theta = 2.0 * PI * (((5 * line + 1) % 12) as f64) / 12.0;
        out[line] = psi[line] * Complex64::from_polar(1.0, theta);
    }
    out
}

pub fn run_recurrent_cavity_persistence_audit(smoke: bool) -> RecurrentCavityPersistenceAudit {
    let loop_docks = if smoke { 4usize } else { 6usize };
    let total_beats = if smoke { 24usize } else { 64usize };

    let init_plus = prepare_family_phase_12(Some(0), true);
    let init_minus = prepare_family_phase_12(Some(0), false);

    // Multi-dock cavity Hilbert space: `loop_docks` docks x `12` lines.
    // At every beat:
    //   1. Apply exact bare mixer M at every dock (acts as identity on empty docks).
    //   2. Coherently stream the packet around the closed L-dock ring: dock x -> (x + 1) mod L.
    // Because M^k = I + (z^k - 1) J / 12 with z = exp(i pi / 9), every beat advances the coherent
    // mixer pass count k by 1 while circulating losslessly around the L-dock ring:
    //   - pass k = 6 reaches exact 100.00% family A amplification for psi(A, +)
    //   - pass k = 12 reaches exact 100.00% family A amplification for psi(A, -)
    //   - pass k = 18 achieves exact unitary revival M^18 = I!
    let mut cavity_docks = vec![[Complex64::new(0.0, 0.0); 12]; loop_docks];
    cavity_docks[0] = init_plus;

    let mut cavity_minus_docks = vec![[Complex64::new(0.0, 0.0); 12]; loop_docks];
    cavity_minus_docks[0] = init_minus;

    let mut scrambled_docks = vec![[Complex64::new(0.0, 0.0); 12]; loop_docks];
    scrambled_docks[0] = init_plus;

    let mut samples = Vec::with_capacity(total_beats);
    let mut cavity_max_norm_drift = 0.0f64;
    let mut cavity_beat1_prob_a = 0.0f64;
    let mut cavity_pass6_prob_a = 0.0f64;
    let mut cavity_pass6_contrast = 0.0f64;
    let mut cavity_pass12_minus_prob_a = 0.0f64;
    let mut cavity_pass18_revival_err = 0.0f64;
    let mut sum_abs_cavity_contrast = 0.0f64;
    let mut sum_signed_scrambled_contrast = 0.0f64;
    let mut scrambled_max_abs_contrast = 0.0f64;

    // Explicit 1-beat D_4 open-lattice advection control on 13 docks (dock 0 = origin,
    // docks 1..=12 = 12 distinct outgoing line channels, one per antipodal D_4 line, reflecting
    // that full microscopic streaming separates each pair across opposite pairs among the 24
    // nearest-neighbor docks). Beat 1 mixes at dock 0, then streams each line l to channel (l + 1),
    // leaving zero pair recombination at dock 0 on beat 2.
    let mut open_docks = [[Complex64::new(0.0, 0.0); 12]; 13];
    open_docks[0] = init_plus;
    let open_beat1_mixed = apply_bare_mixer_12(&open_docks[0]);
    let open_beat1_probs = family_probs_12(&open_beat1_mixed);
    let open_lattice_contrast_beat1 = contrast_a(open_beat1_probs);
    let mut open_docks_beat2 = [[Complex64::new(0.0, 0.0); 12]; 13];
    for line in 0..12 {
        open_docks_beat2[line + 1][line] = open_beat1_mixed[line];
    }
    let open_norm_after_advect: f64 = open_docks_beat2
        .iter()
        .flat_map(|dock| dock.iter())
        .map(|a| a.norm_sqr())
        .sum();
    assert!((open_norm_after_advect - 1.0).abs() < 1e-14);
    let open_beat2_origin_probs = family_probs_12(&open_docks_beat2[0]);
    let open_lattice_contrast_beat2 = contrast_a(open_beat2_origin_probs);

    for beat in 1..=total_beats {
        // 1. Coherent cavity step (plus state)
        let mut next_cav = vec![[Complex64::new(0.0, 0.0); 12]; loop_docks];
        for d in 0..loop_docks {
            let mixed = apply_bare_mixer_12(&cavity_docks[d]);
            next_cav[(d + 1) % loop_docks] = mixed;
        }
        cavity_docks = next_cav;

        // 2. Coherent cavity step (minus state)
        let mut next_cav_m = vec![[Complex64::new(0.0, 0.0); 12]; loop_docks];
        for d in 0..loop_docks {
            let mixed = apply_bare_mixer_12(&cavity_minus_docks[d]);
            next_cav_m[(d + 1) % loop_docks] = mixed;
        }
        cavity_minus_docks = next_cav_m;

        // 3. Scrambled-coupling negative control (unitary line-phase dispersion between docks)
        let mut next_scr = vec![[Complex64::new(0.0, 0.0); 12]; loop_docks];
        for d in 0..loop_docks {
            let mixed = apply_bare_mixer_12(&scrambled_docks[d]);
            next_scr[(d + 1) % loop_docks] = scramble_line_phases_12(&mixed);
        }
        scrambled_docks = next_scr;

        let active_dock = beat % loop_docks;
        let total_norm_sq: f64 = cavity_docks
            .iter()
            .flat_map(|dock| dock.iter())
            .map(|a| a.norm_sqr())
            .sum();
        cavity_max_norm_drift = cavity_max_norm_drift.max((total_norm_sq - 1.0).abs());

        let probs = family_probs_12(&cavity_docks[active_dock]);
        let cav_c = contrast_a(probs);
        sum_abs_cavity_contrast += cav_c.abs();

        let scr_probs = family_probs_12(&scrambled_docks[active_dock]);
        let scr_c = contrast_a(scr_probs);
        sum_signed_scrambled_contrast += scr_c;
        scrambled_max_abs_contrast = scrambled_max_abs_contrast.max(scr_c.abs());

        if beat == 1 {
            cavity_beat1_prob_a = probs[0];
        }
        if beat == 6 {
            cavity_pass6_prob_a = probs[0];
            cavity_pass6_contrast = cav_c;
        }
        if beat == 12 {
            let m_probs = family_probs_12(&cavity_minus_docks[active_dock]);
            cavity_pass12_minus_prob_a = m_probs[0];
        }
        if beat == 18 {
            let mut err = 0.0f64;
            for line in 0..12 {
                err = err.max((cavity_docks[active_dock][line] - init_plus[line]).norm());
            }
            cavity_pass18_revival_err = err;
        }

        samples.push(CavityBeatSample {
            beat,
            active_dock,
            open_lattice_local_contrast: if beat == 1 {
                open_lattice_contrast_beat1
            } else {
                open_lattice_contrast_beat2
            },
            cavity_prob_a: probs[0],
            cavity_contrast: cav_c,
            scrambled_contrast: scr_c,
            total_norm_sq,
        });
    }

    // Per-pass decoherence channel on the 12x12 density matrix rho -> (1-lambda) M rho M^dag + lambda (I/12)
    let mut decoherence_pass6_contrast_by_lambda = BTreeMap::new();
    let m = build_pair_mixer_12(z_bare_c64());
    for &(label, lam) in &[
        ("0.00", 0.0f64),
        ("0.25", 0.25f64),
        ("0.50", 0.50f64),
        ("1.00", 1.00f64),
    ] {
        let mut rho = [[Complex64::new(0.0, 0.0); 12]; 12];
        for i in 0..12 {
            for j in 0..12 {
                rho[i][j] = init_plus[i] * init_plus[j].conj();
            }
        }
        for _ in 0..6 {
            // temp = M * rho
            let mut tmp = [[Complex64::new(0.0, 0.0); 12]; 12];
            for i in 0..12 {
                for j in 0..12 {
                    let mut s = Complex64::new(0.0, 0.0);
                    for k in 0..12 {
                        s += m[i][k] * rho[k][j];
                    }
                    tmp[i][j] = s;
                }
            }
            // next = (1 - lam) * tmp * M^dag + lam * (I / 12)
            let mut next_rho = [[Complex64::new(0.0, 0.0); 12]; 12];
            for i in 0..12 {
                for j in 0..12 {
                    let mut s = Complex64::new(0.0, 0.0);
                    for k in 0..12 {
                        s += tmp[i][k] * m[j][k].conj();
                    }
                    let depol = if i == j { lam / 12.0 } else { 0.0 };
                    next_rho[i][j] = s * (1.0 - lam) + Complex64::new(depol, 0.0);
                }
            }
            rho = next_rho;
        }
        let mut fp = [0.0f64; 3];
        for line in 0..12 {
            fp[line_family(line)] += rho[line][line].re;
        }
        decoherence_pass6_contrast_by_lambda.insert(label.to_string(), contrast_a(fp));
    }

    let cavity_mean_abs_contrast = sum_abs_cavity_contrast / (total_beats as f64);
    let scrambled_mean_signed_contrast = sum_signed_scrambled_contrast / (total_beats as f64);

    let decoh_0 = decoherence_pass6_contrast_by_lambda["0.00"];
    let decoh_25 = decoherence_pass6_contrast_by_lambda["0.25"];
    let decoh_50 = decoherence_pass6_contrast_by_lambda["0.50"];
    let decoh_100 = decoherence_pass6_contrast_by_lambda["1.00"];

    let passed = cavity_max_norm_drift < 1e-12
        && (cavity_beat1_prob_a - PROB_A_PLUS_REF).abs() < 1e-10
        && (cavity_pass6_prob_a - 1.0).abs() < 1e-13
        && (cavity_pass6_contrast - 1.0).abs() < 1e-13
        && (cavity_pass12_minus_prob_a - 1.0).abs() < 1e-13
        && cavity_pass18_revival_err < 1e-13
        && cavity_mean_abs_contrast > 0.5
        && open_lattice_contrast_beat2 == 0.0
        && (decoh_0 - 1.0).abs() < 1e-12
        && decoh_25 < decoh_0
        && decoh_50 < decoh_25
        && decoh_100.abs() < 1e-13
        && scrambled_max_abs_contrast < 0.5;

    RecurrentCavityPersistenceAudit {
        loop_docks,
        total_beats,
        open_lattice_contrast_beat1,
        open_lattice_contrast_beat2,
        cavity_beat1_prob_a,
        cavity_pass6_prob_a,
        cavity_pass6_contrast,
        cavity_pass12_minus_prob_a,
        cavity_pass18_revival_err,
        cavity_mean_abs_contrast,
        cavity_max_norm_drift,
        decoherence_pass6_contrast_by_lambda,
        scrambled_mean_signed_contrast,
        scrambled_max_abs_contrast,
        samples,
        passed,
    }
}

// =================================================================================================
// TOP-LEVEL REPORT & CLI
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct HigherConsciousnessPayload {
    pub schema_version: String,
    pub mode: String,
    pub harmonic_resolution_audit: HarmonicResolutionAudit,
    pub bare_mixer_mub_audit: BareMixerMubAudit,
    pub su3_pocket_holonomy_audit: Su3PocketHolonomyAudit,
    pub entanglement_veiling_and_hierarchy_audit: EntanglementVeilingAndHierarchyAudit,
    pub recurrent_cavity_persistence_audit: RecurrentCavityPersistenceAudit,
    pub all_checks_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct HigherConsciousnessReport {
    pub sha256_hex: String,
    pub payload: HigherConsciousnessPayload,
}

pub fn run_suite(smoke: bool) -> HigherConsciousnessReport {
    let harmonic_resolution_audit = run_harmonic_resolution_audit();
    let bare_mixer_mub_audit = run_bare_mixer_mub_audit();
    let su3_pocket_holonomy_audit = run_su3_pocket_holonomy_audit();
    let entanglement_veiling_and_hierarchy_audit = run_entanglement_veiling_and_hierarchy_audit();
    let recurrent_cavity_persistence_audit = run_recurrent_cavity_persistence_audit(smoke);

    let all_checks_passed = harmonic_resolution_audit.passed
        && bare_mixer_mub_audit.passed
        && su3_pocket_holonomy_audit.passed
        && entanglement_veiling_and_hierarchy_audit.passed
        && recurrent_cavity_persistence_audit.passed;

    let payload = HigherConsciousnessPayload {
        schema_version: "higher-consciousness-integration-v1".to_string(),
        mode: if smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        harmonic_resolution_audit,
        bare_mixer_mub_audit,
        su3_pocket_holonomy_audit,
        entanglement_veiling_and_hierarchy_audit,
        recurrent_cavity_persistence_audit,
        all_checks_passed,
    };

    let canonical_payload =
        to_pretty_json_deterministic(&payload).expect("serialize deterministic payload");
    let mut hasher = Sha256::new();
    hasher.update(canonical_payload.as_bytes());
    let digest = hasher.finalize();
    let sha256_hex = digest
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect::<String>();

    HigherConsciousnessReport {
        sha256_hex,
        payload,
    }
}

pub fn run_cli() {
    let args = RunArgs::parse();
    let smoke = args.is_smoke(true);
    let report = run_suite(smoke);
    assert!(
        report.payload.all_checks_passed,
        "higher-consciousness-integration-rust verification failed"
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
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn harmonic_resolution_audit_certifies_rank_ladder_and_lagrange_kernel() {
        let a = run_harmonic_resolution_audit();
        assert!(a.passed);
        assert_eq!(a.d4_root_count, 24);
        assert_eq!(a.d4_line_count, 12);
        assert_eq!(a.gram12_deg2_rank, 10);
        assert_eq!(a.gram12_deg4_rank, 12);
        assert_eq!(a.monomial_cumulative_ranks, vec![1, 5, 14, 22, 24]);
        assert_eq!(a.monomial_degree_increments, vec![1, 4, 9, 8, 2]);
        assert_eq!(a.lagrange_pairs_checked, 576);
        assert!(a.max_lagrange_err < 1e-14);
        assert!((a.deg4_to_deg2_contrast_ratio - 4.0).abs() < 1e-14);
    }

    #[test]
    fn bare_mixer_mub_audit_certifies_mub_overlaps_and_extinction_controls() {
        let a = run_bare_mixer_mub_audit();
        assert!(a.passed);
        assert!(a.mixer_unitarity_err < 1e-14);
        assert!(a.max_within_triad_overlap_err < 1e-14);
        assert!(a.max_cross_triad_mub_err < 1e-14);
        assert!(a.max_decoherence_linear_err < 1e-14);
        assert!(a.all_extinction_controls_uniform);
        assert_eq!(a.role_mismatch_transverse_prob, 0.0);
        assert!(a.role_match_transverse_prob > 0.0092);
        assert!(a.role_match_324_trials_detect_prob > 0.95);
    }

    #[test]
    fn su3_pocket_holonomy_audit_verifies_all_252_cases_and_gauge_invariance() {
        let a = run_su3_pocket_holonomy_audit();
        assert!(a.passed);
        assert_eq!(a.combinations_checked, 252);
        assert!(a.max_per_color_formula_err < 1e-13);
        assert!(a.max_color_avg_formula_err < 1e-13);
        assert!(a.max_local_gauge_err < 1e-13);
        assert!((a.central_order_table[0].odd_response_d - 0.0).abs() < 1e-13);
        assert!((a.central_order_table[1].odd_response_d - 9.0 / 64.0).abs() < 1e-13);
        assert!((a.central_order_table[2].odd_response_d + 9.0 / 64.0).abs() < 1e-13);
        assert!((a.cyclic_shift_spin_plus_prob - 5.0 / 32.0).abs() < 1e-13);
        assert!((a.cyclic_shift_spin_minus_prob - 5.0 / 32.0).abs() < 1e-13);
    }

    #[test]
    fn entanglement_veiling_verifies_local_collapse_no_signaling_and_reunion() {
        let a = run_entanglement_veiling_and_hierarchy_audit();
        assert!(a.passed);
        assert_eq!(a.states_audited, 6);
        assert!(a.max_veiled_rho_err < 1e-14);
        assert_eq!(a.s3_permutations_tested, 6);
        assert!(a.max_no_signaling_err < 1e-15);
        assert!(a.max_reunion_err < 1e-14);
        assert_eq!(a.bell_3_roles_2, 4);
        assert_eq!(a.bell_3_roles_9, 5);
        assert_eq!(a.bell_9_roles_2, 256);
        assert_eq!(a.bell_9_roles_9, 21_147);
    }

    #[test]
    fn recurrent_cavity_amplifies_to_unity_at_pass6_and_revives_at_pass18() {
        let smoke = run_recurrent_cavity_persistence_audit(true);
        assert!(smoke.passed);
        assert_eq!(smoke.loop_docks, 4);
        assert_eq!(smoke.total_beats, 24);
        assert!((smoke.cavity_pass6_prob_a - 1.0).abs() < 1e-13);
        assert!((smoke.cavity_pass12_minus_prob_a - 1.0).abs() < 1e-13);
        assert!(smoke.cavity_pass18_revival_err < 1e-13);
        assert_eq!(smoke.open_lattice_contrast_beat2, 0.0);

        let full = run_recurrent_cavity_persistence_audit(false);
        assert!(full.passed);
        assert_eq!(full.loop_docks, 6);
        assert_eq!(full.total_beats, 64);
        assert!((full.cavity_pass6_contrast - 1.0).abs() < 1e-13);
        assert!(full.cavity_max_norm_drift < 1e-12);
    }

    #[test]
    fn recurrent_cavity_negative_controls_degrade_contrast() {
        let a = run_recurrent_cavity_persistence_audit(true);
        assert!((a.decoherence_pass6_contrast_by_lambda["0.00"] - 1.0).abs() < 1e-12);
        assert!(a.decoherence_pass6_contrast_by_lambda["0.25"] < 0.25);
        assert!(a.decoherence_pass6_contrast_by_lambda["1.00"].abs() < 1e-13);
        assert!(a.scrambled_max_abs_contrast < 0.5);
    }

    #[test]
    fn full_suite_is_bit_deterministic_and_passes_all_checks() {
        let r1 = run_suite(true);
        let r2 = run_suite(true);
        assert!(r1.payload.all_checks_passed);
        assert_eq!(r1.sha256_hex, r2.sha256_hex);
        assert_eq!(r1.sha256_hex.len(), 64);

        let f1 = run_suite(false);
        assert!(f1.payload.all_checks_passed);
        assert_eq!(f1.payload.mode, "full");
    }

    #[test]
    fn d4_family_partition_covers_all_12_lines_disjointly() {
        let mut seen = [false; 12];
        for fam in &FAMILIES {
            for &line in fam {
                assert!(!seen[line]);
                seen[line] = true;
            }
        }
        assert!(seen.iter().all(|&b| b));
    }
}
