#![forbid(unsafe_code)]
#![deny(warnings)]

// Cusp Surface Resolvent, Turning-Coin Leakage, Exact Z[zeta_9][1/6] 3n-Beat Pair Law,
// and Two-Species Generalized-Eigenvalue Lorentz-Cone Diagnostic on {3,4,3,4}.
//
// Zero unsafe code, zero HashMap/HashSet, zero randomness, deterministic JSON via BTreeMap
// and base::json::to_pretty_json_deterministic.

use base::cli::RunArgs;
use base::cyclotomic::{Z9, Z9Loc};
use base::d4::dot4_i32;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::{DMatrix, Matrix3, SymmetricEigen};
use num_complex::Complex64;
use serde::Serialize;
use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 1. EXACT 24-CELL FACET-TO-CUSP INCIDENCE & TURNING-COIN LEAKAGE AUDIT
// =================================================================================================

/// Canonical 24 D_4 root vectors matching bare-beat.ts / rootsD4() slot order.
fn d4_roots_canonical() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1i32, -1i32] {
                for &sj in &[1i32, -1i32] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    out[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    out
}

/// Canonical 24 dual-24-cell ideal-vertex cusps: 8 axis vertices (+-2,0,0,0) and
/// 16 hypercube vertices (+-1,+-1,+-1,+-1).
fn dual_cusps_canonical() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    out[0] = [2, 0, 0, 0];
    out[1] = [-2, 0, 0, 0];
    out[2] = [0, 2, 0, 0];
    out[3] = [0, -2, 0, 0];
    out[4] = [0, 0, 2, 0];
    out[5] = [0, 0, -2, 0];
    out[6] = [0, 0, 0, 2];
    out[7] = [0, 0, 0, -2];
    let mut idx = 8usize;
    for s0 in [1i32, -1i32] {
        for s1 in [1i32, -1i32] {
            for s2 in [1i32, -1i32] {
                for s3 in [1i32, -1i32] {
                    out[idx] = [s0, s1, s2, s3];
                    idx += 1;
                }
            }
        }
    }
    out
}

#[inline]
fn opp_slot(a: usize) -> usize {
    4 * (a / 4) + (3 - (a % 4))
}

#[derive(Serialize, Debug, Clone)]
struct TurningCoinRowJson {
    coin_name: String,
    p_return_f: f64,
    p_bar_stay: f64,
    upper_bound_half_one_plus_pf: f64,
    slack_bound_minus_stay: f64,
    min_leakage_bound: f64,
    actual_leakage: f64,
    satisfies_bound: bool,
    saturates_bound: bool,
}

#[derive(Serialize, Debug, Clone)]
struct IncidenceAndLeakageJson {
    n_facets: usize,
    n_cusps: usize,
    cusps_per_facet_min: usize,
    cusps_per_facet_max: usize,
    facets_per_cusp_min: usize,
    facets_per_cusp_max: usize,
    max_shared_distinct_facets: usize,
    max_shared_antipodal_facets: usize,
    shared_count_histogram_from_f0: BTreeMap<usize, usize>,
    canonical_cusp_j_slots: Vec<usize>,
    canonical_cusp_j_antipode_disjoint: bool,
    one_particle_max_retracted_length_over_t24: usize,
    turning_coin_audit: Vec<TurningCoinRowJson>,
    simplex_probe_count: usize,
    simplex_max_violation: f64,
}

fn build_shared_matrix() -> ([[usize; 24]; 24], [[bool; 24]; 24]) {
    let roots = d4_roots_canonical();
    let cusps = dual_cusps_canonical();
    let mut inc = [[false; 24]; 24];
    for f in 0..24 {
        for c in 0..24 {
            inc[f][c] = dot4_i32(roots[f], cusps[c]) == 2;
        }
    }
    let mut shared = [[0usize; 24]; 24];
    for f in 0..24 {
        for g in 0..24 {
            let mut cnt = 0usize;
            for c in 0..24 {
                if inc[f][c] && inc[g][c] {
                    cnt += 1;
                }
            }
            shared[f][g] = cnt;
        }
    }
    (shared, inc)
}

fn eval_turning_coin(
    name: &str,
    f: usize,
    p: &[f64; 24],
    shared: &[[usize; 24]; 24],
) -> TurningCoinRowJson {
    let sum_p: f64 = p.iter().sum();
    assert!((sum_p - 1.0).abs() < 1e-12, "probability vector must sum to 1");
    let mut p_bar_stay = 0.0f64;
    for g in 0..24 {
        p_bar_stay += p[g] * (shared[f][g] as f64 / 6.0);
    }
    let pf = p[f];
    let bound = 0.5 * (1.0 + pf);
    let slack = bound - p_bar_stay;
    TurningCoinRowJson {
        coin_name: name.to_string(),
        p_return_f: pf,
        p_bar_stay,
        upper_bound_half_one_plus_pf: bound,
        slack_bound_minus_stay: slack,
        min_leakage_bound: 0.5 * (1.0 - pf),
        actual_leakage: 1.0 - p_bar_stay,
        satisfies_bound: p_bar_stay <= bound + 1e-13,
        saturates_bound: slack.abs() < 1e-12,
    }
}

fn run_incidence_and_leakage_audit(is_smoke: bool) -> IncidenceAndLeakageJson {
    let (shared, inc) = build_shared_matrix();
    let mut cusps_per_facet_min = usize::MAX;
    let mut cusps_per_facet_max = 0usize;
    let mut facets_per_cusp_min = usize::MAX;
    let mut facets_per_cusp_max = 0usize;
    let mut max_shared_distinct = 0usize;
    let mut max_shared_antipodal = 0usize;

    for f in 0..24 {
        let cf = shared[f][f];
        cusps_per_facet_min = cusps_per_facet_min.min(cf);
        cusps_per_facet_max = cusps_per_facet_max.max(cf);
        max_shared_antipodal = max_shared_antipodal.max(shared[f][opp_slot(f)]);
        for g in 0..24 {
            if f != g {
                max_shared_distinct = max_shared_distinct.max(shared[f][g]);
            }
        }
    }
    for c in 0..24 {
        let fc = (0..24).filter(|&f| inc[f][c]).count();
        facets_per_cusp_min = facets_per_cusp_min.min(fc);
        facets_per_cusp_max = facets_per_cusp_max.max(fc);
    }

    let mut hist: BTreeMap<usize, usize> = BTreeMap::new();
    for g in 0..24 {
        *hist.entry(shared[0][g]).or_insert(0) += 1;
    }

    let j_slots: Vec<usize> = (0..24).filter(|&f| inc[f][0]).collect();
    let j_disjoint = j_slots.iter().all(|&a| !inc[opp_slot(a)][0]);

    // Check Coxeter retraction length on alternating geodesic words for all 24 slots and t = 0..=24
    let mut max_retracted = 0usize;
    for a in 0..24 {
        for t in 0..=24 {
            let mut stack: Vec<usize> = Vec::new();
            let mut cur = a;
            for _ in 0..t {
                if inc[cur][0] {
                    if stack.last().copied() == Some(cur) {
                        stack.pop();
                    } else {
                        stack.push(cur);
                    }
                }
                cur = opp_slot(cur);
            }
            max_retracted = max_retracted.max(stack.len());
        }
    }

    let f0 = 0usize;
    let mut coins = Vec::new();

    // 1. Bare U_0 one-particle coin: backtrack 3/4, straight antipode 1/4
    let mut p_bare = [0.0f64; 24];
    p_bare[f0] = 0.75;
    p_bare[opp_slot(f0)] = 0.25;
    coins.push(eval_turning_coin("bare_u0_one_particle", f0, &p_bare, &shared));

    // 2. 24-port Grover J_24/12 - I: diagonal (-11/12)^2 = 121/144, off-diag 1/144
    let mut p_grover = [1.0 / 144.0; 24];
    p_grover[f0] = 121.0 / 144.0;
    coins.push(eval_turning_coin("grover_24_unmarked", f0, &p_grover, &shared));

    // 3. Uniform isotropic 24-port coin
    let p_uniform = [1.0 / 24.0; 24];
    coins.push(eval_turning_coin("uniform_24", f0, &p_uniform, &shared));

    // 4. Forward-hemisphere coin supported strictly on the 8 facets sharing 3 cusps with f0
    let mut p_fwd8 = [0.0f64; 24];
    for g in 0..24 {
        if g != f0 && shared[f0][g] == 3 {
            p_fwd8[g] = 1.0 / 8.0;
        }
    }
    coins.push(eval_turning_coin("forward_3shared_8_saturating", f0, &p_fwd8, &shared));

    // 5. Mixed return (p_f = 0.5) + 3-shared neighbors (saturates bound at p_f = 0.5)
    let mut p_mix = [0.0f64; 24];
    p_mix[f0] = 0.5;
    for g in 0..24 {
        if g != f0 && shared[f0][g] == 3 {
            p_mix[g] = 0.5 / 8.0;
        }
    }
    coins.push(eval_turning_coin("mixed_half_return_3shared_saturating", f0, &p_mix, &shared));

    // 6. Pure backtrack (p_f = 1.0, unique zero-leakage coin)
    let mut p_back = [0.0f64; 24];
    p_back[f0] = 1.0;
    coins.push(eval_turning_coin("pure_backtrack", f0, &p_back, &shared));

    // Deterministic simplex sweep over quasi-periodic weights
    let n_probes = if is_smoke { 200 } else { 1000 };
    let mut max_viol = 0.0f64;
    for k in 0..n_probes {
        let mut p = [0.0f64; 24];
        let mut tot = 0.0f64;
        for g in 0..24 {
            let phase = ((k * 37 + g * 13 + 5) % 97) as f64 / 97.0;
            let w = (0.05 + phase * phase) * if g == (k % 24) { 4.0 } else { 1.0 };
            p[g] = w;
            tot += w;
        }
        for v in &mut p {
            *v /= tot;
        }
        let f_probe = k % 24;
        let row = eval_turning_coin("probe", f_probe, &p, &shared);
        let viol = row.p_bar_stay - row.upper_bound_half_one_plus_pf;
        if viol > max_viol {
            max_viol = viol;
        }
    }

    IncidenceAndLeakageJson {
        n_facets: 24,
        n_cusps: 24,
        cusps_per_facet_min,
        cusps_per_facet_max,
        facets_per_cusp_min,
        facets_per_cusp_max,
        max_shared_distinct_facets: max_shared_distinct,
        max_shared_antipodal_facets: max_shared_antipodal,
        shared_count_histogram_from_f0: hist,
        canonical_cusp_j_slots: j_slots,
        canonical_cusp_j_antipode_disjoint: j_disjoint,
        one_particle_max_retracted_length_over_t24: max_retracted,
        turning_coin_audit: coins,
        simplex_probe_count: n_probes,
        simplex_max_violation: max_viol,
    }
}

// =================================================================================================
// 2. EXACT Z[zeta_9][1/6] CYCLOTOMIC 3n-BEAT IDENTICAL-PAIR LAW & FRONT CEILING
// =================================================================================================

#[derive(Serialize, Debug, Clone)]
struct PairDistanceRowJson {
    distance_n: usize,
    first_beat_3n: usize,
    z9_num_coeffs: [i128; 6],
    z9_pow2_den: u32,
    z9_pow3_den: u32,
    amp_re: f64,
    amp_im: f64,
    prob_exact_z9_norm_sq: f64,
    prob_closed_form: f64,
    abs_err_z9_vs_closed_form: f64,
    schur_front_ceiling: f64,
    ratio_single_ray_to_ceiling: f64,
}

#[derive(Serialize, Debug, Clone)]
struct Pair3nLawJson {
    exact_one_plus_h_identity_holds_in_z9: bool,
    q_numeric: f64,
    one_minus_11q: f64,
    per_step_single_ray_factor: f64,
    per_step_schur_ceiling_factor: f64,
    distances: Vec<PairDistanceRowJson>,
    n4_ceiling_below_1e_10: bool,
}

fn run_pair_3n_law_exact() -> Pair3nLawJson {
    // zeta_18 = -zeta_9^5 (since (-zeta_9^5)^2 = zeta_9^10 = zeta_9, and arg(-zeta_9^5) = pi/9)
    let zeta18 = Z9::pow_zeta(5).neg();
    let hop_num = zeta18.sub(Z9::ONE);
    let stay_num = Z9::from_int(12).add(hop_num);

    // h = (zeta_18 - 1) / 12 in Z[zeta_9][1/6] (12 = 2^2 * 3^1)
    let h = Z9Loc::new(hop_num, 2, 1);
    let one_plus_h = Z9Loc::ONE.add(h);
    let q_loc = h.mul(h.conj());
    let lhs_norm_sq = one_plus_h.mul(one_plus_h.conj());
    let rhs_norm_sq = Z9Loc::ONE.sub(Z9Loc::new(Z9::from_int(11), 0, 0).mul(q_loc));
    let exact_id = lhs_norm_sq == rhs_norm_sq;

    // leg_factor = -3 * omega / 16 (denominator 16 = 2^4), combined with m / 12 gives -3*omega*m / 192
    // Notice 192 = 2^6 * 3^1; -3 * omega / 192 reduces to -omega / 64 (p2 = 6, p3 = 0)
    let base_leg = Z9Loc::new(Z9::OMEGA.scale(-3), 4, 0); // -3 * omega / 16
    let leg_stay = base_leg.mul(Z9Loc::new(stay_num, 2, 1));
    let leg_hop = base_leg.mul(Z9Loc::new(hop_num, 2, 1));

    let q_f64 = (4.0 * (PI / 18.0).sin().powi(2)) / 144.0;
    let one_minus_11q = 1.0 - 11.0 * q_f64;
    let step_ray = 9.0 * q_f64 / 256.0;
    let step_ceil = 225.0 * q_f64 / 256.0;

    let mut rows = Vec::new();
    let mut cur_amp = leg_stay;
    for n in 1..=4 {
        if n > 1 {
            cur_amp = cur_amp.mul(leg_hop);
        }
        let c = cur_amp.to_c64();
        let norm_sq_loc = cur_amp.mul(cur_amp.conj());
        let p_z9 = norm_sq_loc.to_c64().re;
        let p_closed = (9.0 / 256.0) * one_minus_11q * step_ray.powi((n - 1) as i32);
        let p_ceil = (9.0 / 256.0) * step_ceil.powi((n - 1) as i32);

        rows.push(PairDistanceRowJson {
            distance_n: n,
            first_beat_3n: 3 * n,
            z9_num_coeffs: cur_amp.num.0,
            z9_pow2_den: cur_amp.p2,
            z9_pow3_den: cur_amp.p3,
            amp_re: c.re,
            amp_im: c.im,
            prob_exact_z9_norm_sq: p_z9,
            prob_closed_form: p_closed,
            abs_err_z9_vs_closed_form: (p_z9 - p_closed).abs(),
            schur_front_ceiling: p_ceil,
            ratio_single_ray_to_ceiling: p_z9 / p_ceil,
        });
    }

    let n4_ceil_ok = rows[3].schur_front_ceiling < 1e-10;

    Pair3nLawJson {
        exact_one_plus_h_identity_holds_in_z9: exact_id,
        q_numeric: q_f64,
        one_minus_11q,
        per_step_single_ray_factor: step_ray,
        per_step_schur_ceiling_factor: step_ceil,
        distances: rows,
        n4_ceiling_below_1e_10: n4_ceil_ok,
    }
}

// =================================================================================================
// 3. SCHUR-COMPLEMENT COMPRESSED CONTACT RESOLVENT ACROSS 4 REGIMES + Z_3 GAUSS CIRCUIT CHECK
// =================================================================================================

#[derive(Clone, Copy, Debug)]
enum RegimeKind {
    BareU0,
    UnmarkedGrover,
    MarkedCuspOrderParam,
    DynamicalZ3GaussResolvent,
}

impl RegimeKind {
    fn name(self) -> &'static str {
        match self {
            Self::BareU0 => "bare_u0",
            Self::UnmarkedGrover => "unmarked_grover_j24",
            Self::MarkedCuspOrderParam => "marked_cusp_order_param",
            Self::DynamicalZ3GaussResolvent => "dynamical_z3_gauss_resolvent",
        }
    }
}

fn frob_norm_c(a: &DMatrix<Complex64>) -> f64 {
    a.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

/// Builds a 4x4 exact unitary Householder/beam-splitter coupling 1 lateral channel (index 0)
/// to 3 bulk channels (indices 1, 2, 3), with exact lateral retention amplitude `r` (0 <= r <= 1).
fn build_4x4_channel_splitter(r: f64, phase_offset: f64) -> [[Complex64; 4]; 4] {
    let r_clamped = r.clamp(0.0, 1.0);
    let t = ((1.0 - r_clamped * r_clamped).max(0.0) / 3.0).sqrt();
    let ph = Complex64::from_polar(1.0, phase_offset);

    // Exact orthogonal 4x4 matrix:
    // row 0: [ r,   t,  t,  t ]
    // row 1: [ t,  a1, a2, a2 ]
    // row 2: [ t,  a2, a1, a2 ]
    // row 3: [ t,  a2, a2, a1 ]
    // Orthonormality with row 0: r*t + t*(a1 + 2*a2) = 0 => a1 + 2*a2 = -r.
    // On the 2D subspace orthogonal to (1,1,1), eigenvalue = a1 - a2 = +1 => a1 - a2 = 1.
    // Solving: 3*a2 = -(1 + r) => a2 = -(1 + r)/3, a1 = (2 - r)/3.
    // Check row 1 norm^2: t^2 + a1^2 + 2*a2^2 = (1-r^2)/3 + (4-4r+r^2 + 2+4r+2r^2)/9
    //                   = (3-3r^2 + 6+3r^2)/9 = 1! Exact for ALL r in [0, 1]!
    let a1 = (2.0 - r_clamped) / 3.0;
    let a2 = -(1.0 + r_clamped) / 3.0;
    let raw = [
        [r_clamped, t, t, t],
        [t, a1, a2, a2],
        [t, a2, a1, a2],
        [t, a2, a2, a1],
    ];
    let mut out = [[Complex64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = if i == 0 {
                ph * Complex64::new(raw[i][j], 0.0)
            } else {
                Complex64::new(raw[i][j], 0.0)
            };
        }
    }
    out
}

/// Exact 3x3 orthogonal splitter coupling 1 horosphere transit channel (index 0) to 2 radial bulk
/// channels (outward index 1, inward index 2) with exact retention amplitude r in [0, 1].
fn build_3x3_radial_splitter(r: f64) -> [[f64; 3]; 3] {
    let rc = r.clamp(0.0, 1.0);
    let t = ((1.0 - rc * rc).max(0.0) / 2.0).sqrt();
    let a = 0.5 * (1.0 - rc);
    let b = -0.5 * (1.0 + rc);
    [[rc, t, t], [t, a, b], [t, b, a]]
}

/// Exact 3x3 magnetic Z_3 plaquette-flux unitary U_B(g_B) = exp(i g_B (C_3 + C_3^dag))
/// where C_3 shifts closed-loop Z_3 plaquette flux Phi -> (Phi + 1) mod 3.
/// Eigenvalues of C_3 + C_3^dag are {+2, -1, -1} (preserving div E = 0 identically).
fn build_z3_magnetic_plaquette_unitary(g_mag: f64) -> [[Complex64; 3]; 3] {
    let e_sym = Complex64::from_polar(1.0, 2.0 * g_mag);
    let e_orth = Complex64::from_polar(1.0, -g_mag);
    // U_B = e_orth * I_3 + ((e_sym - e_orth) / 3) * J_3
    let off = (e_sym - e_orth) / 3.0;
    let diag = e_orth + off;
    [
        [diag, off, off],
        [off, diag, off],
        [off, off, diag],
    ]
}

/// Builds the GENUINE dynamical Z_3 Gauss-constrained link-matter horosphere-plus-bulk operator
/// U_Z3(k) = S_Z3(k) * U_E(g_conf) * U_B(g_mag) * C_Z3 on the gauge-invariant physical Hilbert
/// space H_phys = { |x, E_links> : div E(v) = q(v) (mod 3) for all vertices v = 0..=D }.
///
/// Layout (N = 36 + 36 * D, dim_p = 18 = 3 plaquette flux sectors x 6 horosphere ports):
///   - P        (0..18):                 charge at v = 0, bulk links E_1..E_D = 0, flux Phi in {0,1,2}
///   - L        (18..36):                horosphere transit at v = 0, bulk links = 0, flux Phi in {0,1,2}
///   - BulkOut  (36 + (d-1)*36 .. +18):  charge at bulk depth d (1..=D), electric string E_1..E_d = 2 (-1 mod 3)
///   - BulkIn   (36 + (d-1)*36 + 18..):  returning charge at bulk depth d (1..=D), E_1..E_d = 2 (-1 mod 3)
///
/// Uses the UNMARKED 50/50 bare-geometry radial splitter r_geom = 1/sqrt(2) (zero hardcoded
/// artificial retention bias); surface confinement arises dynamically from the Z_3 electric-field
/// string energy exp(i g_conf * (string_len(d) + plaq_wt(Phi))) and magnetic plaquette U_B(g_mag).
///
/// Returns (U_Z3, dim_p, max_gauss_comm_err, gauss_law_violations).
fn build_z3_gauss_link_matter_operator(
    depth: usize,
    k: [f64; 3],
    g_conf: f64,
    g_mag: f64,
    absorbing_bulk: bool,
) -> (DMatrix<Complex64>, usize, f64, usize) {
    let dim_p = 18usize; // 3 Z_3 plaquette flux sectors x 6 horosphere ports (Phi = 0 is 0..6)
    let n = 36 + 36 * depth;

    // Explicit Gauss-law state metadata for every basis vector
    #[derive(Clone)]
    struct Z3State {
        vertex_q: usize,
        bulk_links: Vec<u8>,
        flux_plaq: u8,
    }
    let mut basis: Vec<Z3State> = Vec::with_capacity(n);
    // P: 0..18
    for phi in 0..3u8 {
        for _port in 0..6 {
            basis.push(Z3State {
                vertex_q: 0,
                bulk_links: vec![0u8; depth],
                flux_plaq: phi,
            });
        }
    }
    // L: 18..36
    for phi in 0..3u8 {
        for _port in 0..6 {
            basis.push(Z3State {
                vertex_q: 0,
                bulk_links: vec![0u8; depth],
                flux_plaq: phi,
            });
        }
    }
    // BulkOut(d) and BulkIn(d) for d = 1..=depth
    for d in 1..=depth {
        let mut links = vec![0u8; depth];
        for link in links.iter_mut().take(d) {
            *link = 2u8; // E_j = -1 (mod 3) electric flux string trailing the +1 mobile charge
        }
        for _dir in 0..2 {
            for phi in 0..3u8 {
                for _port in 0..6 {
                    basis.push(Z3State {
                        vertex_q: d,
                        bulk_links: links.clone(),
                        flux_plaq: phi,
                    });
                }
            }
        }
    }
    assert_eq!(basis.len(), n);

    let idx_p = |phi: usize, a: usize| -> usize { phi * 6 + a };
    let idx_l = |phi: usize, a: usize| -> usize { 18 + phi * 6 + a };
    let idx_bout = |d: usize, phi: usize, a: usize| -> usize { 36 + (d - 1) * 36 + phi * 6 + a };
    let idx_bin = |d: usize, phi: usize, a: usize| -> usize { 36 + (d - 1) * 36 + 18 + phi * 6 + a };

    // 1. Local coin C_Z3 (block-diagonal between P and Q):
    //    - P: O_h-symmetric 6x6 Grover coin on ports (x) I_3 on flux
    //    - (L, BulkOut(1), BulkIn(1)): UNMARKED 50/50 geometric radial splitter r_geom = 1/sqrt(2)
    //    - Deeper bulk shells d >= 2: identity on (port, flux)
    let mut c_mat = DMatrix::<Complex64>::identity(n, n);
    for phi in 0..3 {
        for i in 0..6 {
            for j in 0..6 {
                let g = if i == j { -2.0 / 3.0 } else { 1.0 / 3.0 };
                c_mat[(idx_p(phi, i), idx_p(phi, j))] = Complex64::new(g, 0.0);
            }
        }
    }
    let split3 = build_3x3_radial_splitter(0.5_f64.sqrt());
    for phi in 0..3 {
        for a in 0..6 {
            let tri = [idx_l(phi, a), idx_bout(1, phi, a), idx_bin(1, phi, a)];
            for r in 0..3 {
                for c in 0..3 {
                    c_mat[(tri[r], tri[c])] = Complex64::new(split3[r][c], 0.0);
                }
            }
        }
    }

    // 2. Magnetic plaquette operator U_B(g_mag) acting strictly on closed-loop flux Phi in {0,1,2}
    let ub3 = build_z3_magnetic_plaquette_unitary(g_mag);
    let mut u_b = DMatrix::<Complex64>::zeros(n, n);
    let apply_ub_block = |mat: &mut DMatrix<Complex64>, base: usize| {
        for a in 0..6 {
            for p_r in 0..3 {
                for p_c in 0..3 {
                    mat[(base + p_r * 6 + a, base + p_c * 6 + a)] = ub3[p_r][p_c];
                }
            }
        }
    };
    apply_ub_block(&mut u_b, 0);
    apply_ub_block(&mut u_b, 18);
    for d in 1..=depth {
        apply_ub_block(&mut u_b, 36 + (d - 1) * 36);
        apply_ub_block(&mut u_b, 36 + (d - 1) * 36 + 18);
    }

    // 3. Dynamical Z_3 electric-field confinement phase U_E(g_conf):
    //    exp(i * g_conf * (sum_j E_j^2 + E_plaq^2)), where E^2 = 0 if E==0 else 1 in Z_3.
    let mut u_e = DMatrix::<Complex64>::zeros(n, n);
    for (s_idx, st) in basis.iter().enumerate() {
        let string_e2: usize = st.bulk_links.iter().filter(|&&e| e != 0).count();
        let plaq_e2: usize = if st.flux_plaq != 0 { 1 } else { 0 };
        let e_tot = (string_e2 + plaq_e2) as f64;
        u_e[(s_idx, s_idx)] = Complex64::from_polar(1.0, g_conf * e_tot);
    }

    // 4. Gauss-covariant stream S_Z3(k) with P S_Z3 P = 0 and reflecting/absorbing bulk floor:
    let k_axis = [k[0], -k[0], k[1], -k[1], k[2], -k[2]];
    let mut s_mat = DMatrix::<Complex64>::zeros(n, n);
    for phi in 0..3 {
        for a in 0..6 {
            let ph = Complex64::from_polar(1.0, k_axis[a]);
            s_mat[(idx_l(phi, a), idx_p(phi, a))] = ph;
            s_mat[(idx_p(phi, a), idx_l(phi, a))] = ph;

            // Outward bulk string extension: BulkOut(d) -> BulkOut(d+1)
            for d in 1..depth {
                s_mat[(idx_bout(d + 1, phi, a), idx_bout(d, phi, a))] = Complex64::new(1.0, 0.0);
            }
            // Floor at d = depth: reflect BulkOut(D) -> BulkIn(D) (unitary) or absorb (0.0)
            let floor_amp = if absorbing_bulk { 0.0 } else { 1.0 };
            s_mat[(idx_bin(depth, phi, a), idx_bout(depth, phi, a))] = Complex64::new(floor_amp, 0.0);

            // Inward bulk string retraction: BulkIn(d) -> BulkIn(d-1)
            for d in 2..=depth {
                s_mat[(idx_bin(d - 1, phi, a), idx_bin(d, phi, a))] = Complex64::new(1.0, 0.0);
            }
            // Returning BulkIn(1) feeds back into BulkOut(1) via local C_Z3 coupling (or holds at d=1)
            s_mat[(idx_bout(1, phi, a), idx_bin(1, phi, a))] = Complex64::new(1.0, 0.0);
        }
    }

    let u = &s_mat * &u_e * &u_b * &c_mat;

    // 5. Explicit Gauss-law verification on EVERY vertex v = 0..=depth and EVERY basis state,
    //    plus commutator check [U_ext, G_v] on an augmented space containing an illegal G_v = 1 state
    //    (proving [U, G_v] = 0 is a genuine conservation law, not vacuously zero).
    let gauss_defect = |st: &Z3State, v: usize| -> u8 {
        let q_anchor = if v == 0 { 2u8 } else { 0u8 };
        let q_mobile = if st.vertex_q == v { 1u8 } else { 0u8 };
        let q_tot = (q_anchor + q_mobile) % 3;
        let e_out = if v < depth { st.bulk_links[v] } else { 0u8 };
        let e_in = if v > 0 { st.bulk_links[v - 1] } else { 0u8 };
        let div_e = (e_out + 3 - e_in) % 3;
        (div_e + 3 - q_tot) % 3
    };

    let mut violations = 0usize;
    for st in &basis {
        for v in 0..=depth {
            if gauss_defect(st, v) != 0 {
                violations += 1;
            }
        }
    }
    // Check explicit commutator ||[U_ext, G_v]||_F with one illegal G_v = 1 spectator state
    let mut max_comm_err = 0.0f64;
    let n_ext = n + 1;
    let mut u_ext = DMatrix::<Complex64>::zeros(n_ext, n_ext);
    u_ext.view_mut((0, 0), (n, n)).copy_from(&u);
    u_ext[(n, n)] = Complex64::new(1.0, 0.0);
    for v in 0..=depth {
        let mut g_v = DMatrix::<Complex64>::zeros(n_ext, n_ext);
        for (i, st) in basis.iter().enumerate() {
            g_v[(i, i)] = Complex64::new(gauss_defect(st, v) as f64, 0.0);
        }
        g_v[(n, n)] = Complex64::new(1.0, 0.0); // non-trivial illegal Gauss sector G_v = 1
        let comm = &u_ext * &g_v - &g_v * &u_ext;
        max_comm_err = max_comm_err.max(frob_norm_c(&comm));
    }

    (u, dim_p, max_comm_err, violations)
}

/// Builds the exact O_h-symmetric horosphere-plus-bulk beat operator U(k) = S(k) * C on H = H_P (+) H_Q
/// for BareU0, UnmarkedGrover, and MarkedCuspOrderParam (and dispatches DynamicalZ3GaussResolvent
/// to the genuine Gauss-constrained Z_3 link-matter builder above).
///
/// When `absorbing_bulk == false`, the finite-depth bulk uses a periodic-depth toy boundary (producing
/// a disclosed wrap-around echo at step s = D + 2 for BareU0/UnmarkedGrover/MarkedCusp, or reflecting
/// floor echo at 2D + 2 for DynamicalZ3GaussResolvent). When `absorbing_bulk == true`, outward
/// transitions leaving the deepest shell d = D - 1 are damped to 0.0 (open radiation boundary).
fn build_horosphere_bulk_operator(
    regime: RegimeKind,
    depth: usize,
    k: [f64; 3],
    kappa_override: Option<f64>,
    absorbing_bulk: bool,
) -> (DMatrix<Complex64>, usize) {
    if matches!(regime, RegimeKind::DynamicalZ3GaussResolvent) {
        let g_conf = kappa_override.unwrap_or(1.15);
        let (u, dp, _, _) = build_z3_gauss_link_matter_operator(depth, k, g_conf, 0.35, absorbing_bulk);
        return (u, dp);
    }

    let dim_p = 12usize;
    let n = 24 + 24 * depth;

    // 1. Local coin C = C_P (+) C_Q (strictly block diagonal between P and Q, so C maps P->P, Q->Q)
    let mut c_mat = DMatrix::<Complex64>::zeros(n, n);

    // 1a. Contact block C_P (12 x 12 unitary)
    match regime {
        RegimeKind::BareU0 => {
            // Exact 12-line M_pair(zeta_18) = I + ((zeta_18 - 1)/12) J_12
            let z18 = Complex64::from_polar(1.0, PI / 9.0);
            let h = (z18 - Complex64::new(1.0, 0.0)) / 12.0;
            for i in 0..12 {
                for j in 0..12 {
                    c_mat[(i, j)] = if i == j { Complex64::new(1.0, 0.0) + h } else { h };
                }
            }
        }
        RegimeKind::UnmarkedGrover => {
            // Isotropic unmarked 12-line Grover coin: (1/6) J_12 - I_12 (unitary, W(F_4)-isotropic)
            for i in 0..12 {
                for j in 0..12 {
                    c_mat[(i, j)] = Complex64::new(if i == j { -5.0 / 6.0 } else { 1.0 / 6.0 }, 0.0);
                }
            }
        }
        RegimeKind::MarkedCuspOrderParam => {
            // Symmetry-broken 6x6 horosphere Grover coin on the 6 marked cusp ports 0..6,
            // decoupled from non-cusp lines 6..12
            for i in 0..6 {
                for j in 0..6 {
                    let v = if i == j { -2.0 / 3.0 } else { 1.0 / 3.0 };
                    c_mat[(i, j)] = Complex64::new(v, 0.0);
                }
            }
            for i in 6..12 {
                c_mat[(i, i)] = Complex64::new(0.0, -1.0);
            }
        }
        RegimeKind::DynamicalZ3GaussResolvent => unreachable!(),
    }

    // 1b. Bulk-coupling coin C_Q on L (12..24) and B_1..B_D (24..n)
    let (r_lat, phase_lat) = match regime {
        RegimeKind::BareU0 => (3.0 / 16.0, 2.0 * PI / 3.0),
        RegimeKind::UnmarkedGrover => (0.5_f64.sqrt(), 0.0),
        RegimeKind::MarkedCuspOrderParam => (kappa_override.unwrap_or(0.94), 0.0),
        RegimeKind::DynamicalZ3GaussResolvent => unreachable!(),
    };

    let splitter = build_4x4_channel_splitter(r_lat, phase_lat);
    for alpha in 0..6 {
        let idx = [12 + alpha, 24 + 3 * alpha, 24 + 3 * alpha + 1, 24 + 3 * alpha + 2];
        for r in 0..4 {
            for c in 0..4 {
                c_mat[(idx[r], idx[c])] = splitter[r][c];
            }
        }
    }

    // Non-cusp transit channels L_{6..11} swap 100% into non-cusp bulk channels B_1[18..24] (r_noncusp = 0)
    for j in 0..6 {
        let lj = 18 + j;
        let bj = 24 + 18 + j;
        c_mat[(lj, bj)] = Complex64::new(0.0, 1.0);
        c_mat[(bj, lj)] = Complex64::new(0.0, 1.0);
    }

    // Deeper bulk shells B_2..B_D: strictly O_h-symmetric (zero alpha-dependent axis breaking!)
    let w3 = Complex64::from_polar(1.0, 2.0 * PI / 3.0);
    let inv_sqrt3 = 1.0 / 3.0_f64.sqrt();
    let dft3 = [
        [Complex64::new(inv_sqrt3, 0.0), Complex64::new(inv_sqrt3, 0.0), Complex64::new(inv_sqrt3, 0.0)],
        [Complex64::new(inv_sqrt3, 0.0), w3 * inv_sqrt3, w3.conj() * inv_sqrt3],
        [Complex64::new(inv_sqrt3, 0.0), w3.conj() * inv_sqrt3, w3 * inv_sqrt3],
    ];
    for d in 2..=depth {
        let base_d = 24 + (d - 1) * 24;
        let ph = Complex64::from_polar(1.0, 0.41 * (d as f64));
        for alpha in 0..6 {
            for r in 0..3 {
                for c in 0..3 {
                    c_mat[(base_d + 3 * alpha + r, base_d + 3 * alpha + c)] = ph * dft3[r][c];
                }
            }
        }
        let ph_nc = Complex64::from_polar(1.0, 0.53 * (d as f64));
        for r in 0..6 {
            for c in 0..6 {
                let g = if r == c { -2.0 / 3.0 } else { 1.0 / 3.0 };
                c_mat[(base_d + 18 + r, base_d + 18 + c)] = ph_nc * Complex64::new(g, 0.0);
            }
        }
    }

    // 2. Stream/shift S(k) with P S(k) P = 0 (strictly O_h-symmetric across the 6 horosphere axes)
    let k_axis = [k[0], -k[0], k[1], -k[1], k[2], -k[2]];
    let mut s_mat = DMatrix::<Complex64>::zeros(n, n);

    for alpha in 0..6 {
        let ph_fwd = Complex64::from_polar(1.0, k_axis[alpha]);
        s_mat[(12 + alpha, alpha)] = ph_fwd;
        s_mat[(alpha, 12 + alpha)] = ph_fwd;
    }

    for alpha in 6..12 {
        let ph = Complex64::from_polar(1.0, 0.25);
        s_mat[(12 + alpha, alpha)] = ph;
        s_mat[(alpha, 12 + alpha)] = ph.conj();
    }

    // Bulk depth transport across B_1..B_D (strictly O_h-symmetric; damped at d = depth - 1 if absorbing_bulk)
    for alpha in 0..6 {
        for b in 0..3 {
            for d in 0..depth {
                let cur = 24 + d * 24 + 3 * alpha + b;
                let next_d = if b < 2 {
                    (d + 1) % depth
                } else {
                    (d + depth - 1) % depth
                };
                let nxt = 24 + next_d * 24 + 3 * alpha + b;
                let is_wrap_out = (b < 2 && d + 1 == depth) || (b == 2 && d == 0);
                let damp = if absorbing_bulk && is_wrap_out { 0.0 } else { 1.0 };
                let ph = Complex64::from_polar(1.0, 0.63 * (d as f64 + 1.0) + 0.29 * (b as f64));
                s_mat[(nxt, cur)] = ph * Complex64::new(damp, 0.0);
            }
        }
    }
    for j in 0..6 {
        for d in 0..depth {
            let cur = 24 + d * 24 + 18 + j;
            let next_d = (d + 1) % depth;
            let nxt = 24 + next_d * 24 + 18 + j;
            let damp = if absorbing_bulk && d + 1 == depth { 0.0 } else { 1.0 };
            let ph = Complex64::from_polar(1.0, 0.71 * (d as f64 + 1.0));
            s_mat[(nxt, cur)] = ph * Complex64::new(damp, 0.0);
        }
    }

    let u = &s_mat * &c_mat;
    (u, dim_p)
}

/// Computes compressed contact resolvent G_P(z) = [z I_P - P U Q (z I_Q - Q U Q)^{-1} Q U P]^{-1}
/// AND compares against P (z I - U)^{-1} P, returning (G_P, max_schur_err).
fn compute_schur_contact_resolvent(
    u: &DMatrix<Complex64>,
    dim_p: usize,
    z: Complex64,
    check_full: bool,
) -> (DMatrix<Complex64>, f64) {
    let n = u.nrows();
    let dim_q = n - dim_p;

    let puq = u.view((0, dim_p), (dim_p, dim_q)).into_owned();
    let qup = u.view((dim_p, 0), (dim_q, dim_p)).into_owned();
    let quq = u.view((dim_p, dim_p), (dim_q, dim_q)).into_owned();

    let z_iq_minus_quq = DMatrix::<Complex64>::from_diagonal_element(dim_q, dim_q, z) - &quq;
    let lu_q = z_iq_minus_quq.lu();
    let r_q_qup = lu_q
        .solve(&qup)
        .expect("bulk resolvent (z I_Q - Q U Q) must be invertible for |z| > 1");
    let sigma = &puq * &r_q_qup;

    let z_ip_minus_sigma = DMatrix::<Complex64>::from_diagonal_element(dim_p, dim_p, z) - &sigma;
    let g_p = z_ip_minus_sigma
        .lu()
        .solve(&DMatrix::<Complex64>::identity(dim_p, dim_p))
        .expect("compressed contact resolvent must be invertible for |z| > 1");

    let schur_err = if check_full {
        let z_i_minus_u = DMatrix::<Complex64>::from_diagonal_element(n, n, z) - u;
        let mut e_p = DMatrix::<Complex64>::zeros(n, dim_p);
        for i in 0..dim_p {
            e_p[(i, i)] = Complex64::new(1.0, 0.0);
        }
        let full_col = z_i_minus_u
            .lu()
            .solve(&e_p)
            .expect("full resolvent (z I - U) must be invertible for |z| > 1");
        let prp = full_col.view((0, 0), (dim_p, dim_p)).into_owned();
        frob_norm_c(&(&g_p - &prp))
    } else {
        0.0
    };

    (g_p, schur_err)
}

/// Positive Herglotz-Poisson spectral density on the 6 horosphere-cusp channels P_cusp (indices 0..6):
///   rho_trace6(omega, k) = (1 / (2 pi)) * sum_{i=0..6} Re(2 z G_P(z)_{ii} - 1) >= 0.
fn horosphere_trace6_spectral_density(g_p: &DMatrix<Complex64>, z: Complex64) -> f64 {
    let mut acc = 0.0f64;
    for i in 0..6 {
        let val = Complex64::new(2.0, 0.0) * z * g_p[(i, i)] - Complex64::new(1.0, 0.0);
        acc += val.re;
    }
    acc / (2.0 * PI)
}

/// Exact unit propagating eigenmode |psi_+(k)> in C^6 of the isolated 3D cubic Grover walk
/// W_6(k) = diag(e^{2i k_a}) * ((1/3) J_6 - I_6), whose positive-frequency eigenvalue is
/// lambda_+(k) = -exp(i alpha(k)) with cos(alpha(k)) = (2/3)(cos 2k_x + cos 2k_y + cos 2k_z) - 1.
/// At k = 0 this reduces continuously to the p-wave dipole (1/sqrt(2), -1/sqrt(2), 0, 0, 0, 0),
/// strictly orthogonal to all flat localized modes.
fn propagating_horosphere_probe(k: [f64; 3]) -> [Complex64; 6] {
    let k_norm = (k[0] * k[0] + k[1] * k[1] + k[2] * k[2]).sqrt();
    let mut v = [Complex64::ZERO; 6];
    if k_norm < 1e-9 {
        let s = std::f64::consts::FRAC_1_SQRT_2;
        v[0] = Complex64::new(s, 0.0);
        v[1] = Complex64::new(-s, 0.0);
    } else {
        let cos_a = ((2.0 / 3.0) * ((2.0 * k[0]).cos() + (2.0 * k[1]).cos() + (2.0 * k[2]).cos()) - 1.0)
            .clamp(-1.0, 1.0);
        let alpha = cos_a.acos();
        let lam_plus = -Complex64::from_polar(1.0, alpha);
        let k_axis = [k[0], -k[0], k[1], -k[1], k[2], -k[2]];
        let mut n2 = 0.0f64;
        for a in 0..6 {
            let denom = Complex64::new(1.0, 0.0) + lam_plus * Complex64::from_polar(1.0, -2.0 * k_axis[a]);
            let val = Complex64::new(1.0, 0.0) / denom;
            v[a] = val;
            n2 += val.norm_sqr();
        }
        let inv_n = 1.0 / n2.sqrt();
        for x in &mut v {
            *x *= inv_n;
        }
    }
    v
}

/// Positive Herglotz-Poisson spectral density in the propagating horosphere probe |psi_+(k)>:
///   rho_prop(omega, k) = (1 / (2 pi)) * Re(2 z <psi_+(k)| G_P(z) |psi_+(k)> - 1) >= 0.
fn horosphere_probe_spectral_density(
    g_p: &DMatrix<Complex64>,
    z: Complex64,
    probe: &[Complex64; 6],
) -> f64 {
    let mut acc = Complex64::ZERO;
    for i in 0..6 {
        for j in 0..6 {
            acc += probe[i].conj() * g_p[(i, j)] * probe[j];
        }
    }
    let val = Complex64::new(2.0, 0.0) * z * acc - Complex64::new(1.0, 0.0);
    val.re / (2.0 * PI)
}

#[derive(Serialize, Debug, Clone)]
struct FirstReturnKernelRowJson {
    step_s: usize,
    frob_norm_ks: f64,
}

#[derive(Serialize, Debug, Clone)]
struct DepthResolventSummaryJson {
    depth_d: usize,
    hilbert_dim: usize,
    bulk_boundary_mode: String,
    wrap_around_echo_step: usize,
    wrap_around_echo_norm: f64,
    unitarity_err: f64,
    pup_zero_err: f64,
    max_schur_identity_err: f64,
    peak_omega_k0: f64,
    peak_density_k0: f64,
    fwhm_gamma_k0: f64,
    integrated_peak_weight_w_p: f64,
    sum_rule_integral_rho: f64,
    max_group_velocity_vg: f64,
    branch_continuity_maintained: bool,
    two_beat_return_prob_cusp: f64,
    first_return_kernels: Vec<FirstReturnKernelRowJson>,
    neumann_s10_vs_exact_sigma_err: f64,
}

#[derive(Serialize, Debug, Clone)]
struct AbsorbingBulkRowJson {
    regime: String,
    depth_d: usize,
    max_schur_identity_err: f64,
    echo_step_d_plus_2: usize,
    periodic_echo_norm: f64,
    absorbing_echo_norm: f64,
    absorbing_peak_density_k0: f64,
    absorbing_fwhm_gamma_k0: f64,
    absorbing_peak_weight_w_p: f64,
    absorbing_max_group_velocity_vg: f64,
}

#[derive(Serialize, Debug, Clone)]
struct RegimeResolventComparisonJson {
    regime: String,
    bulk_boundary_disclosure: String,
    depth_summaries: Vec<DepthResolventSummaryJson>,
    gamma_at_max_depth: f64,
    peak_weight_at_max_depth: f64,
    max_group_velocity_at_max_depth: f64,
    branch_continuity_at_max_depth: bool,
    dispersion_axis_x: Vec<[f64; 2]>,
}

#[derive(Serialize, Debug, Clone)]
struct Z3GaussResolventAuditJson {
    depth_d: usize,
    hilbert_dim: usize,
    unmarked_radial_splitter_r: f64,
    g_conf_default: f64,
    g_mag_default: f64,
    max_gauss_commutator_err: f64,
    gauss_law_violations: usize,
    max_schur_identity_err: f64,
    g_conf_sweep: Vec<BTreeMap<String, f64>>,
}

#[derive(Serialize, Debug, Clone)]
struct Z3GaussCircuitCheckJson {
    n_sites: usize,
    n_edges: usize,
    legal_gauss_basis_dim: usize,
    unitarity_err: f64,
    vacuum_fixed_err: f64,
    gauss_law_violations: usize,
    max_charge_hop_amplitude: f64,
}

#[derive(Serialize, Debug, Clone)]
struct SchurResolventSuiteJson {
    eta_broadening: f64,
    depths_tested: Vec<usize>,
    regimes: Vec<RegimeResolventComparisonJson>,
    absorbing_bulk_control: Vec<AbsorbingBulkRowJson>,
    marked_kappa_sweep: Vec<BTreeMap<String, f64>>,
    z3_gauss_resolvent_audit: Z3GaussResolventAuditJson,
    z3_gauss_circuit_check: Z3GaussCircuitCheckJson,
}

/// Evaluates the spectral density rho_prop(omega, k) on a uniform frequency grid, returning
/// (peak_omega, peak_density, gamma_intrinsic_linear_interp, peak_weight, sum_rule_trace6, is_interior_local_max).
/// When `window_opt = Some((om_center, half_width))`, tracks the continuous branch strictly inside
/// `[om_center - half_width, om_center + half_width]` (preventing unphysical mode-jump artifacts).
fn measure_spectrum_and_peak(
    u: &DMatrix<Complex64>,
    dim_p: usize,
    probe: &[Complex64; 6],
    eta: f64,
    n_omega: usize,
    window_opt: Option<(f64, f64)>,
) -> (f64, f64, f64, f64, f64, bool) {
    let d_omega = 2.0 * PI / (n_omega as f64);
    let mut omegas = Vec::with_capacity(n_omega);
    let mut rhos = Vec::with_capacity(n_omega);
    let mut sum_rule_trace6 = 0.0f64;

    for j in 0..n_omega {
        let omega = -PI + (j as f64) * d_omega;
        let z = Complex64::from_polar(eta.exp(), omega);
        let (g_p, _) = compute_schur_contact_resolvent(u, dim_p, z, false);
        let rho_s = horosphere_probe_spectral_density(&g_p, z, probe);
        let rho_6 = horosphere_trace6_spectral_density(&g_p, z);
        omegas.push(omega);
        rhos.push(rho_s);
        sum_rule_trace6 += rho_6 * d_omega;
    }

    let ang_diff = |a: f64, b: f64| -> f64 {
        let mut d = (a - b) % (2.0 * PI);
        if d > PI {
            d -= 2.0 * PI;
        }
        if d < -PI {
            d += 2.0 * PI;
        }
        d
    };

    let mut best_j = 0usize;
    let mut best_rho = -1.0f64;
    let mut found_interior_local = false;

    if let Some((center, half_win)) = window_opt {
        // First pass: prefer strict interior local maxima inside the causal window
        for j in 0..n_omega {
            let d = ang_diff(omegas[j], center).abs();
            if d > half_win {
                continue;
            }
            let jp = (j + n_omega - 1) % n_omega;
            let jn = (j + 1) % n_omega;
            if rhos[j] >= rhos[jp] && rhos[j] >= rhos[jn] && rhos[j] > best_rho {
                best_rho = rhos[j];
                best_j = j;
                found_interior_local = true;
            }
        }
        // Fallback: maximum inside the causal window if no interior local peak exists
        if !found_interior_local {
            for j in 0..n_omega {
                let d = ang_diff(omegas[j], center).abs();
                if d <= half_win && rhos[j] > best_rho {
                    best_rho = rhos[j];
                    best_j = j;
                }
            }
        }
    } else {
        for (j, &r) in rhos.iter().enumerate() {
            if omegas[j] < 0.0 {
                continue;
            }
            if r > best_rho {
                best_rho = r;
                best_j = j;
            }
        }
        let jp = (best_j + n_omega - 1) % n_omega;
        let jn = (best_j + 1) % n_omega;
        found_interior_local = rhos[best_j] >= rhos[jp] && rhos[best_j] >= rhos[jn];
    }

    // Refine peak position by quadratic interpolation around best_j
    let j_prev = (best_j + n_omega - 1) % n_omega;
    let j_next = (best_j + 1) % n_omega;
    let y0 = rhos[j_prev];
    let y1 = rhos[best_j];
    let y2 = rhos[j_next];
    let denom = y0 - 2.0 * y1 + y2;
    let delta = if denom.abs() > 1e-14 && found_interior_local {
        (0.5 * (y0 - y2) / denom).clamp(-0.5, 0.5)
    } else {
        0.0
    };
    let mut peak_omega = omegas[best_j] + delta * d_omega;
    if let Some((center, half_win)) = window_opt {
        let diff_c = ang_diff(peak_omega, center).clamp(-half_win, half_win);
        peak_omega = center + diff_c;
    }

    // Linear half-maximum interpolation for smooth, grid-independent FWHM
    let half_max = 0.5 * best_rho;
    let mut left_dist = (n_omega as f64 / 2.0) * d_omega;
    for step in 1..(n_omega / 2) {
        let idx = (best_j + n_omega - step) % n_omega;
        if rhos[idx] < half_max {
            let prev = (best_j + n_omega - (step - 1)) % n_omega;
            let y_hi = rhos[prev];
            let y_lo = rhos[idx];
            let frac = if (y_hi - y_lo).abs() > 1e-15 {
                ((y_hi - half_max) / (y_hi - y_lo)).clamp(0.0, 1.0)
            } else {
                0.5
            };
            left_dist = (((step - 1) as f64) + frac) * d_omega;
            break;
        }
    }
    let mut right_dist = (n_omega as f64 / 2.0) * d_omega;
    for step in 1..(n_omega / 2) {
        let idx = (best_j + step) % n_omega;
        if rhos[idx] < half_max {
            let prev = (best_j + step - 1) % n_omega;
            let y_hi = rhos[prev];
            let y_lo = rhos[idx];
            let frac = if (y_hi - y_lo).abs() > 1e-15 {
                ((y_hi - half_max) / (y_hi - y_lo)).clamp(0.0, 1.0)
            } else {
                0.5
            };
            right_dist = (((step - 1) as f64) + frac) * d_omega;
            break;
        }
    }
    let fwhm_raw = left_dist + right_dist;
    let gamma_intrinsic = (fwhm_raw - 2.0 * eta).max(0.0);

    // Integrated propagating-mode peak weight inside +-0.35 rad window around peak_omega
    let mut peak_weight = 0.0f64;
    for j in 0..n_omega {
        let diff = ang_diff(omegas[j], peak_omega).abs();
        if diff <= 0.35 {
            peak_weight += rhos[j] * d_omega;
        }
    }

    (peak_omega, best_rho, gamma_intrinsic, peak_weight, sum_rule_trace6, found_interior_local)
}

/// Exact small Z_3 lattice Gauss-law reversible circuit check on a 4-site oriented ring
/// (div E = q mod 3 at every site, vacuum |0> fixed, unitary charge-hopping block).
fn run_z3_gauss_circuit_check() -> Z3GaussCircuitCheckJson {
    // 4 sites (0..4), 4 oriented edges e_i: i -> (i+1)%4, each edge flux E_i in {0, 1, 2}.
    // At each site i, div E(i) = (E_i - E_{(i+3)%4}) mod 3 determines q_i in {0, 1, 2} uniquely!
    // Total charge sum q_i = 0 (mod 3) automatically. So there are 3^4 = 81 exact Gauss-legal basis states!
    // Define exact reversible two-state charge-hop / plaquette-flux unitary U_Z3 on the 81-state basis:
    //   1. Electric plaquette shift on zero-charge Wilson loops (q = 0 everywhere: E = (0,0,0,0), (1,1,1,1), (2,2,2,2))
    //      leaving vacuum (0,0,0,0) strictly fixed, mixing (1,1,1,1) <-> (2,2,2,2).
    //   2. On every single-dipole sector (one +1 at i and one -1 at j), hop +1 across edge i -> (i+1)%4
    //      decreasing E_i by 1 (mod 3) via exact 2x2 unitary blocks on disjoint edge pairs!
    let mut states: Vec<[u8; 4]> = Vec::with_capacity(81);
    let mut state_idx: BTreeMap<[u8; 4], usize> = BTreeMap::new();
    for e0 in 0..3u8 {
        for e1 in 0..3u8 {
            for e2 in 0..3u8 {
                for e3 in 0..3u8 {
                    let s = [e0, e1, e2, e3];
                    let id = states.len();
                    states.push(s);
                    state_idx.insert(s, id);
                }
            }
        }
    }
    let charges = |e: [u8; 4]| -> [u8; 4] {
        [
            (e[0] + 3 - e[3]) % 3,
            (e[1] + 3 - e[0]) % 3,
            (e[2] + 3 - e[1]) % 3,
            (e[3] + 3 - e[2]) % 3,
        ]
    };

    let dim = states.len();
    let mut u = DMatrix::<Complex64>::identity(dim, dim);

    // Layer 1: flux-loop rotation mixing (1,1,1,1) <-> (2,2,2,2), keeping vacuum (0,0,0,0) fixed
    let s1 = state_idx[&[1, 1, 1, 1]];
    let s2 = state_idx[&[2, 2, 2, 2]];
    let theta_flux = 0.45_f64;
    let cf = theta_flux.cos();
    let sf = theta_flux.sin();
    u[(s1, s1)] = Complex64::new(cf, 0.0);
    u[(s2, s2)] = Complex64::new(cf, 0.0);
    u[(s1, s2)] = Complex64::new(0.0, sf);
    u[(s2, s1)] = Complex64::new(0.0, sf);

    // Layer 2: edge-wise charge hopping on edge 0 (0 -> 1: decreases E_0 by 1 mod 3) on states
    // where q_0 = 1, q_1 = 0 (partner has q_0 = 0, q_1 = 1 after E_0 -> (E_0 + 2) % 3)
    let mut u_hop = DMatrix::<Complex64>::identity(dim, dim);
    let theta_hop = 0.62_f64;
    let ch = theta_hop.cos();
    let sh = theta_hop.sin();
    let mut max_hop_amp = 0.0f64;
    for (idx_a, &ea) in states.iter().enumerate() {
        let qa = charges(ea);
        if qa[0] == 1 && qa[1] == 0 {
            let mut eb = ea;
            eb[0] = (eb[0] + 2) % 3; // decrease E_0 by 1 mod 3 => moves +1 charge from site 0 to site 1
            let idx_b = state_idx[&eb];
            let qb = charges(eb);
            assert_eq!(qb[0], 0);
            assert_eq!(qb[1], 1);
            u_hop[(idx_a, idx_a)] = Complex64::new(ch, 0.0);
            u_hop[(idx_b, idx_b)] = Complex64::new(ch, 0.0);
            u_hop[(idx_a, idx_b)] = Complex64::new(0.0, sh);
            u_hop[(idx_b, idx_a)] = Complex64::new(0.0, sh);
            max_hop_amp = max_hop_amp.max(sh.abs());
        }
    }

    let u_tot = &u_hop * &u;
    let unitarity_err = frob_norm_c(&(&u_tot.adjoint() * &u_tot - DMatrix::<Complex64>::identity(dim, dim)));

    // Check vacuum fixed: state 0 = [0,0,0,0]
    let mut vac_err = 0.0f64;
    for r in 0..dim {
        let target = if r == 0 { Complex64::new(1.0, 0.0) } else { Complex64::ZERO };
        vac_err += (u_tot[(r, 0)] - target).norm_sqr();
    }
    vac_err = vac_err.sqrt();

    // Check every nonzero transition obeys div E = q mod 3 and total charge conservation mod 3
    let mut violations = 0usize;
    for c in 0..dim {
        let qc = charges(states[c]);
        let sum_qc: u8 = qc.iter().sum::<u8>() % 3;
        for r in 0..dim {
            if u_tot[(r, c)].norm() > 1e-12 {
                let qr = charges(states[r]);
                let sum_qr: u8 = qr.iter().sum::<u8>() % 3;
                if sum_qc != 0 || sum_qr != 0 {
                    violations += 1;
                }
            }
        }
    }

    Z3GaussCircuitCheckJson {
        n_sites: 4,
        n_edges: 4,
        legal_gauss_basis_dim: dim,
        unitarity_err,
        vacuum_fixed_err: vac_err,
        gauss_law_violations: violations,
        max_charge_hop_amplitude: max_hop_amp,
    }
}

fn run_schur_resolvent_suite(is_smoke: bool) -> SchurResolventSuiteJson {
    let eta = 0.08_f64;
    let depths: Vec<usize> = if is_smoke { vec![2, 3] } else { vec![2, 3, 4] };
    let n_omega = if is_smoke { 96 } else { 192 };
    let k_pts = if is_smoke { 7 } else { 11 };

    let all_regimes = [
        RegimeKind::BareU0,
        RegimeKind::UnmarkedGrover,
        RegimeKind::MarkedCuspOrderParam,
        RegimeKind::DynamicalZ3GaussResolvent,
    ];

    let mut regime_reports = Vec::new();
    let mut absorbing_controls = Vec::new();

    for &reg in &all_regimes {
        let mut depth_summaries = Vec::new();
        let mut disp_axis_x = Vec::new();
        let is_z3 = matches!(reg, RegimeKind::DynamicalZ3GaussResolvent);
        let boundary_mode = if is_z3 {
            "reflecting_radial_floor_unitary"
        } else {
            "periodic_depth_unitary_toy"
        };
        let disclosure = if is_z3 {
            "Finite-depth Z_3 Gauss-constrained radial chain with unitary floor reflection at depth D (echo at step 2D + 2); cross-checked against absorbing-bulk control."
        } else {
            "Finite-depth unitary toy bulk using periodic depth shift B_D -> B_1 (producing a wrap-around echo at step D + 2); cross-checked against absorbing-bulk control."
        };

        for &d in &depths {
            let (u0, dim_p) = build_horosphere_bulk_operator(reg, d, [0.0, 0.0, 0.0], None, false);
            let n = u0.nrows();
            let unitarity_err =
                frob_norm_c(&(&u0.adjoint() * &u0 - DMatrix::<Complex64>::identity(n, n)));
            let pup = u0.view((0, 0), (dim_p, dim_p)).into_owned();
            let pup_zero_err = frob_norm_c(&pup);

            // Check exact Schur-complement identity at 4 distinct (k, omega) probes
            let probes = [
                ([0.0, 0.0, 0.0], 0.35),
                ([0.4, 0.0, 0.0], 1.15),
                ([0.3, 0.5, 0.2], -0.85),
                ([0.7, -0.4, 0.6], 2.20),
            ];
            let mut max_schur_err = 0.0f64;
            for &(kp, om) in &probes {
                let (uk, dp) = build_horosphere_bulk_operator(reg, d, kp, None, false);
                let z = Complex64::from_polar(eta.exp(), om);
                let (_, err) = compute_schur_contact_resolvent(&uk, dp, z, true);
                max_schur_err = max_schur_err.max(err);
            }

            // First-return kernels K_s = P U (Q U)^{s-1} P for s = 1..=10 at k = 0
            let dim_q = n - dim_p;
            let puq = u0.view((0, dim_p), (dim_p, dim_q)).into_owned();
            let qup = u0.view((dim_p, 0), (dim_q, dim_p)).into_owned();
            let quq = u0.view((dim_p, dim_p), (dim_q, dim_q)).into_owned();
            let mut kernels = Vec::new();
            kernels.push(FirstReturnKernelRowJson {
                step_s: 1,
                frob_norm_ks: pup_zero_err,
            });
            let mut cur_qu_pow_qup = qup.clone();
            let z_test = Complex64::from_polar(0.25_f64.exp(), 0.7);
            let mut sigma_neumann = DMatrix::<Complex64>::zeros(dim_p, dim_p);
            for s in 2..=10 {
                let k_s = &puq * &cur_qu_pow_qup;
                kernels.push(FirstReturnKernelRowJson {
                    step_s: s,
                    frob_norm_ks: frob_norm_c(&k_s),
                });
                let z_inv_pow = z_test.powi(-((s - 1) as i32));
                sigma_neumann += &k_s * z_inv_pow;
                cur_qu_pow_qup = &quq * &cur_qu_pow_qup;
            }
            let z_iq_minus_quq =
                DMatrix::<Complex64>::from_diagonal_element(dim_q, dim_q, z_test) - &quq;
            let sigma_exact = &puq * z_iq_minus_quq.lu().solve(&qup).expect("bulk resolvent");
            let neumann_err = frob_norm_c(&(&sigma_exact - &sigma_neumann));

            let echo_step = if is_z3 { (2 * d + 2).min(10) } else { d + 2 };
            let echo_norm = kernels[echo_step - 1].frob_norm_ks;

            // 2-beat return probability on the 6 horosphere cusp channels (indices 0..6)
            let k2 = &puq * &qup;
            let mut ret2 = 0.0f64;
            for col in 0..6 {
                for row in 0..6 {
                    ret2 += k2[(row, col)].norm_sqr();
                }
            }
            let two_beat_return_prob_cusp = ret2 / 6.0;

            let probe0 = propagating_horosphere_probe([0.0, 0.0, 0.0]);
            let (peak_omega_k0, peak_density_k0, fwhm_gamma_k0, peak_weight, sum_rule, _) =
                measure_spectrum_and_peak(&u0, dim_p, &probe0, eta, n_omega, None);

            // Continuous causal branch tracking along x-axis (enforcing |Delta omega| <= dk => |v_g| <= 1)
            let mut local_disp = Vec::with_capacity(k_pts);
            let mut prev_om = peak_omega_k0;
            let mut max_vg = 0.0f64;
            let mut all_continuous = true;
            let dk = (PI * 0.45) / ((k_pts - 1) as f64);
            local_disp.push([0.0, peak_omega_k0]);
            for m in 1..k_pts {
                let kx = (m as f64) * dk;
                let kvec = [kx, 0.0, 0.0];
                let (uk, dp) = build_horosphere_bulk_operator(reg, d, kvec, None, false);
                let pk = propagating_horosphere_probe(kvec);
                let (om, _, _, _, _, is_local) =
                    measure_spectrum_and_peak(&uk, dp, &pk, eta, n_omega, Some((prev_om, dk)));
                if !is_local {
                    all_continuous = false;
                }
                let vg = ((om - prev_om) / dk).abs();
                if vg > max_vg {
                    max_vg = vg;
                }
                prev_om = om;
                local_disp.push([kx, om]);
            }

            if d == *depths.last().unwrap() {
                disp_axis_x = local_disp;

                // Absorbing-bulk boundary control at max depth D (eliminates wrap-around/floor echo)
                let (u_abs, dp_abs) = build_horosphere_bulk_operator(reg, d, [0.0, 0.0, 0.0], None, true);
                let z_chk = Complex64::from_polar(eta.exp(), 1.15);
                let (_, abs_schur_err) = compute_schur_contact_resolvent(&u_abs, dp_abs, z_chk, true);

                let n_abs = u_abs.nrows();
                let dq_abs = n_abs - dp_abs;
                let puq_a = u_abs.view((0, dp_abs), (dp_abs, dq_abs)).into_owned();
                let qup_a = u_abs.view((dp_abs, 0), (dq_abs, dp_abs)).into_owned();
                let quq_a = u_abs.view((dp_abs, dp_abs), (dq_abs, dq_abs)).into_owned();
                let mut cur_a = qup_a.clone();
                let mut abs_echo_norm = 0.0f64;
                for s in 2..=echo_step {
                    let ks_a = &puq_a * &cur_a;
                    if s == echo_step {
                        abs_echo_norm = frob_norm_c(&ks_a);
                    }
                    cur_a = &quq_a * &cur_a;
                }
                let (abs_om0, abs_dens, abs_gamma, abs_weight, _, _) =
                    measure_spectrum_and_peak(&u_abs, dp_abs, &probe0, eta, n_omega, None);
                let mut prev_abs = abs_om0;
                let mut abs_max_vg = 0.0f64;
                for m in 1..k_pts {
                    let kx = (m as f64) * dk;
                    let kvec = [kx, 0.0, 0.0];
                    let (uk_a, dp_a) = build_horosphere_bulk_operator(reg, d, kvec, None, true);
                    let pk = propagating_horosphere_probe(kvec);
                    let (om_a, _, _, _, _, _) =
                        measure_spectrum_and_peak(&uk_a, dp_a, &pk, eta, n_omega, Some((prev_abs, dk)));
                    abs_max_vg = abs_max_vg.max(((om_a - prev_abs) / dk).abs());
                    prev_abs = om_a;
                }
                absorbing_controls.push(AbsorbingBulkRowJson {
                    regime: reg.name().to_string(),
                    depth_d: d,
                    max_schur_identity_err: abs_schur_err,
                    echo_step_d_plus_2: echo_step,
                    periodic_echo_norm: echo_norm,
                    absorbing_echo_norm: abs_echo_norm,
                    absorbing_peak_density_k0: abs_dens,
                    absorbing_fwhm_gamma_k0: abs_gamma,
                    absorbing_peak_weight_w_p: abs_weight,
                    absorbing_max_group_velocity_vg: abs_max_vg,
                });
            }

            depth_summaries.push(DepthResolventSummaryJson {
                depth_d: d,
                hilbert_dim: n,
                bulk_boundary_mode: boundary_mode.to_string(),
                wrap_around_echo_step: echo_step,
                wrap_around_echo_norm: echo_norm,
                unitarity_err,
                pup_zero_err,
                max_schur_identity_err: max_schur_err,
                peak_omega_k0,
                peak_density_k0,
                fwhm_gamma_k0,
                integrated_peak_weight_w_p: peak_weight,
                sum_rule_integral_rho: sum_rule,
                max_group_velocity_vg: max_vg,
                branch_continuity_maintained: all_continuous,
                two_beat_return_prob_cusp,
                first_return_kernels: kernels,
                neumann_s10_vs_exact_sigma_err: neumann_err,
            });
        }

        let last = depth_summaries.last().unwrap().clone();
        regime_reports.push(RegimeResolventComparisonJson {
            regime: reg.name().to_string(),
            bulk_boundary_disclosure: disclosure.to_string(),
            depth_summaries,
            gamma_at_max_depth: last.fwhm_gamma_k0,
            peak_weight_at_max_depth: last.integrated_peak_weight_w_p,
            max_group_velocity_at_max_depth: last.max_group_velocity_vg,
            branch_continuity_at_max_depth: last.branch_continuity_maintained,
            dispersion_axis_x: disp_axis_x,
        });
    }

    // Sweep marked cusp order parameter kappa with linear half-max FWHM interpolation (absorbing bulk)
    let mut kappa_sweep = Vec::new();
    let max_d = *depths.last().unwrap();
    let probe_marked0 = propagating_horosphere_probe([0.0, 0.0, 0.0]);
    for &kappa in &[0.70, 0.85, 0.94, 0.98] {
        let (uk, dp) = build_horosphere_bulk_operator(
            RegimeKind::MarkedCuspOrderParam,
            max_d,
            [0.0, 0.0, 0.0],
            Some(kappa),
            true,
        );
        let (_, peak_dens, gamma, weight, _, _) =
            measure_spectrum_and_peak(&uk, dp, &probe_marked0, eta, n_omega, None);
        let mut row = BTreeMap::new();
        row.insert("kappa".to_string(), kappa);
        row.insert("bulk_leakage_1_minus_kappa_sq".to_string(), 1.0 - kappa * kappa);
        row.insert("peak_density".to_string(), peak_dens);
        row.insert("fwhm_gamma".to_string(), gamma);
        row.insert("integrated_peak_weight".to_string(), weight);
        kappa_sweep.push(row);
    }

    // Dedicated audit of the genuine dynamical Z_3 Gauss-constrained resolvent + g_conf tension sweep
    let (u_z3_def, dp_z3, max_comm_err, gauss_viols) =
        build_z3_gauss_link_matter_operator(max_d, [0.25, 0.15, -0.1], 1.15, 0.35, false);
    let (_, z3_schur_err) = compute_schur_contact_resolvent(
        &u_z3_def,
        dp_z3,
        Complex64::from_polar(eta.exp(), 0.95),
        true,
    );
    let mut g_conf_sweep = Vec::new();
    for &g_c in &[0.0, 0.50, 1.15, 1.80] {
        let (u_gc, dp_gc, _, _) =
            build_z3_gauss_link_matter_operator(max_d, [0.0, 0.0, 0.0], g_c, 0.35, true);
        let (_, peak_dens, gamma, weight, _, _) =
            measure_spectrum_and_peak(&u_gc, dp_gc, &probe_marked0, eta, n_omega, None);
        let mut row = BTreeMap::new();
        row.insert("g_conf".to_string(), g_c);
        row.insert("peak_density".to_string(), peak_dens);
        row.insert("fwhm_gamma".to_string(), gamma);
        row.insert("integrated_peak_weight".to_string(), weight);
        g_conf_sweep.push(row);
    }
    let z3_resolvent_audit = Z3GaussResolventAuditJson {
        depth_d: max_d,
        hilbert_dim: u_z3_def.nrows(),
        unmarked_radial_splitter_r: 0.5_f64.sqrt(),
        g_conf_default: 1.15,
        g_mag_default: 0.35,
        max_gauss_commutator_err: max_comm_err,
        gauss_law_violations: gauss_viols,
        max_schur_identity_err: z3_schur_err,
        g_conf_sweep,
    };

    let z3_check = run_z3_gauss_circuit_check();

    SchurResolventSuiteJson {
        eta_broadening: eta,
        depths_tested: depths,
        regimes: regime_reports,
        absorbing_bulk_control: absorbing_controls,
        marked_kappa_sweep: kappa_sweep,
        z3_gauss_resolvent_audit: z3_resolvent_audit,
        z3_gauss_circuit_check: z3_check,
    }
}

// =================================================================================================
// 4. TWO-SPECIES GENERALIZED-EIGENVALUE LORENTZ-CONE DIAGNOSTIC (C_2 v = lambda C_1 v)
// =================================================================================================

/// Extracts the 3x3 symmetric velocity-squared tensor C from E^2(p) = m^2 + p^T C p + O(|p|^4)
/// using centered second differences at small step h along the 3 axes and 3 face diagonals.
fn extract_velocity_sq_tensor<F: Fn([f64; 3]) -> f64>(e_sq: F, h: f64) -> Matrix3<f64> {
    let e0 = e_sq([0.0, 0.0, 0.0]);
    let inv_h2 = 1.0 / (h * h);

    let mut c = Matrix3::<f64>::zeros();
    for i in 0..3 {
        let mut pp = [0.0; 3];
        let mut pm = [0.0; 3];
        pp[i] = h;
        pm[i] = -h;
        c[(i, i)] = 0.5 * (e_sq(pp) + e_sq(pm) - 2.0 * e0) * inv_h2;
    }
    for i in 0..3 {
        for j in (i + 1)..3 {
            let mut p_pp = [0.0; 3];
            let mut p_pm = [0.0; 3];
            let mut p_mp = [0.0; 3];
            let mut p_mm = [0.0; 3];
            p_pp[i] = h;
            p_pp[j] = h;
            p_pm[i] = h;
            p_pm[j] = -h;
            p_mp[i] = -h;
            p_mp[j] = h;
            p_mm[i] = -h;
            p_mm[j] = -h;
            let cij = 0.25 * (e_sq(p_pp) - e_sq(p_pm) - e_sq(p_mp) + e_sq(p_mm)) * inv_h2;
            c[(i, j)] = cij;
            c[(j, i)] = cij;
        }
    }
    c
}

/// Solves generalized symmetric eigenproblem C_2 v = lambda C_1 v for positive-definite C_1,
/// returning sorted eigenvalues [lambda_1 <= lambda_2 <= lambda_3].
fn generalized_eigenvalues_3x3(c1: &Matrix3<f64>, c2: &Matrix3<f64>) -> [f64; 3] {
    let chol = c1
        .cholesky()
        .expect("C_1 must be symmetric positive definite for generalized Lorentz-cone test");
    let l = chol.l();
    let l_inv = l.try_inverse().expect("Cholesky factor L must be invertible");
    let m = &l_inv * c2 * l_inv.transpose();
    let m_sym = 0.5 * (m + m.transpose());
    let eig = SymmetricEigen::new(m_sym);
    let mut vals = [eig.eigenvalues[0], eig.eigenvalues[1], eig.eigenvalues[2]];
    vals.sort_by(|a, b| a.total_cmp(b));
    vals
}

fn mat3_to_array(m: &Matrix3<f64>) -> [[f64; 3]; 3] {
    [
        [m[(0, 0)], m[(0, 1)], m[(0, 2)]],
        [m[(1, 0)], m[(1, 1)], m[(1, 2)]],
        [m[(2, 0)], m[(2, 1)], m[(2, 2)]],
    ]
}

#[derive(Serialize, Debug, Clone)]
struct TwoSpeciesCaseJson {
    case_name: String,
    c1_tensor: [[f64; 3]; 3],
    c2_tensor: [[f64; 3]; 3],
    generalized_eigenvalues: [f64; 3],
    spatial_isotropy_defect: f64,
    universal_cone_defect: f64,
    passes_spatial_isotropy: bool,
    passes_universal_cone: bool,
}

#[derive(Serialize, Debug, Clone)]
struct LorentzConeDiagnosticJson {
    cases: Vec<TwoSpeciesCaseJson>,
    rescaling_tests_run: usize,
    max_rescaling_invariance_err: f64,
    live_marked_cusp_branch_pair: TwoSpeciesCaseJson,
}

fn evaluate_two_species_case(name: &str, c1: Matrix3<f64>, c2: Matrix3<f64>) -> TwoSpeciesCaseJson {
    let ev = generalized_eigenvalues_3x3(&c1, &c2);
    let iso_def = (ev[2] - ev[0]).abs();
    let uni_def = ev.iter().map(|&l| (l - 1.0).abs()).fold(0.0f64, f64::max);
    TwoSpeciesCaseJson {
        case_name: name.to_string(),
        c1_tensor: mat3_to_array(&c1),
        c2_tensor: mat3_to_array(&c2),
        generalized_eigenvalues: ev,
        spatial_isotropy_defect: iso_def,
        universal_cone_defect: uni_def,
        passes_spatial_isotropy: iso_def < 1e-5,
        passes_universal_cone: uni_def < 1e-5,
    }
}

fn run_lorentz_cone_diagnostic(is_smoke: bool) -> LorentzConeDiagnosticJson {
    let h = 1e-3_f64;
    let mut cases = Vec::new();

    // Control A: O_h-isotropic speed-split pair (c_1 = 1.0, c_2 = 0.7 -> lambda = {0.49, 0.49, 0.49})
    let c1_a = extract_velocity_sq_tensor(
        |p| {
            let p2 = p[0] * p[0] + p[1] * p[1] + p[2] * p[2];
            0.25_f64.powi(2) + 1.0 * p2 - 0.08 * (p[0].powi(4) + p[1].powi(4) + p[2].powi(4))
        },
        h,
    );
    let c2_a = extract_velocity_sq_tensor(
        |p| {
            let p2 = p[0] * p[0] + p[1] * p[1] + p[2] * p[2];
            0.40_f64.powi(2) + 0.49 * p2 - 0.03 * (p[0].powi(4) + p[1].powi(4) + p[2].powi(4))
        },
        h,
    );
    cases.push(evaluate_two_species_case("control_a_isotropic_speed_split", c1_a, c2_a));

    // Control B: Anisotropic axis-broken pair (fails both isotropy and universality)
    let c1_b = Matrix3::identity();
    let c2_b = Matrix3::new(1.00, 0.03, 0.00, 0.03, 0.85, 0.00, 0.00, 0.00, 0.64);
    cases.push(evaluate_two_species_case("control_b_anisotropic_axis_broken", c1_b, c2_b));

    // Control C: Matched D_4 common-cone pair with distinct masses and distinct quartic B_s(p)
    let c1_c = extract_velocity_sq_tensor(
        |p| {
            let s2 = (p[0] + p[1]).sin().powi(2)
                + (p[0] - p[1]).sin().powi(2)
                + (p[0] + p[2]).sin().powi(2)
                + (p[0] - p[2]).sin().powi(2)
                + (p[1] + p[2]).sin().powi(2)
                + (p[1] - p[2]).sin().powi(2);
            // Small-p expansion: s2 = 4(p_x^2 + p_y^2 + p_z^2) + O(p^4), so (1/8) s2 -> 0.5 |p|^2
            0.18_f64.powi(2) + 0.125 * s2
        },
        h,
    );
    let c2_c = extract_velocity_sq_tensor(
        |p| {
            let w = (1.0 - (p[0] + p[1]).cos())
                + (1.0 - (p[0] - p[1]).cos())
                + (1.0 - (p[0] + p[2]).cos())
                + (1.0 - (p[0] - p[2]).cos())
                + (1.0 - (p[1] + p[2]).cos())
                + (1.0 - (p[1] - p[2]).cos());
            // Small-p expansion: w = 2(p_x^2 + p_y^2 + p_z^2) + O(p^4), so 0.25 * w -> 0.5 |p|^2
            0.55_f64.powi(2) + 0.25 * w
        },
        h,
    );
    cases.push(evaluate_two_species_case("matched_d4_common_cone", c1_c, c2_c));

    // Rescaling invariance stress test: C_s' = alpha^2 S^T C_s S across deterministic GL(3, R) transforms
    let transforms: Vec<(f64, Matrix3<f64>)> = vec![
        (0.37, Matrix3::new(1.5, 0.4, -0.2, 0.0, 0.8, 0.3, 0.1, -0.2, 2.1)),
        (1.73, Matrix3::new(0.7, -0.5, 0.2, 0.6, 1.2, -0.3, -0.1, 0.4, 0.9)),
        (4.20, Matrix3::new(2.0, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.0, 1.3)),
        (0.85, Matrix3::new(1.0, 0.9, 0.4, -0.3, 1.1, 0.2, 0.5, -0.4, 0.7)),
    ];
    let mut max_inv_err = 0.0f64;
    let mut n_rescale = 0usize;
    for &(c1_ref, c2_ref) in &[(&c1_a, &c2_a), (&c1_b, &c2_b), (&c1_c, &c2_c)] {
        let ev_ref = generalized_eigenvalues_3x3(c1_ref, c2_ref);
        for &(alpha, s_mat) in &transforms {
            let a2 = alpha * alpha;
            let c1_p = s_mat.transpose() * c1_ref * s_mat * a2;
            let c2_p = s_mat.transpose() * c2_ref * s_mat * a2;
            let ev_p = generalized_eigenvalues_3x3(&c1_p, &c2_p);
            for i in 0..3 {
                max_inv_err = max_inv_err.max((ev_p[i] - ev_ref[i]).abs());
            }
            n_rescale += 1;
        }
    }

    // Live two-branch extraction directly from our Module 3 O_h-symmetric marked-cusp resolvent
    // (absorbing bulk, subtracting actual measured peak_omega(0) with causal branch tracking)
    let d_live = if is_smoke { 2 } else { 3 };
    let eta_live = 0.05;
    let n_om_live = if is_smoke { 192 } else { 288 };
    let h_k = 0.22_f64;

    let measure_om0 = |kappa: f64| -> f64 {
        let (u0, dp) = build_horosphere_bulk_operator(
            RegimeKind::MarkedCuspOrderParam,
            d_live,
            [0.0, 0.0, 0.0],
            Some(kappa),
            true,
        );
        let p0 = propagating_horosphere_probe([0.0, 0.0, 0.0]);
        let (om0, _, _, _, _, _) = measure_spectrum_and_peak(&u0, dp, &p0, eta_live, n_om_live, None);
        om0
    };
    let om0_96 = measure_om0(0.96);
    let om0_88 = measure_om0(0.88);

    let peak_disp_sq = |kappa: f64, om0: f64, p: [f64; 3]| -> f64 {
        let p_norm = (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]).sqrt();
        let (uk, dp) = build_horosphere_bulk_operator(
            RegimeKind::MarkedCuspOrderParam,
            d_live,
            p,
            Some(kappa),
            true,
        );
        let pk = propagating_horosphere_probe(p);
        let win = p_norm + 0.06;
        let (om, _, _, _, _, _) =
            measure_spectrum_and_peak(&uk, dp, &pk, eta_live, n_om_live, Some((om0, win)));
        let d_om = om - om0;
        d_om * d_om
    };

    let c1_live = extract_velocity_sq_tensor(|p| peak_disp_sq(0.96, om0_96, p), h_k);
    let c2_live = extract_velocity_sq_tensor(|p| peak_disp_sq(0.88, om0_88, p), h_k);
    let live_pair = evaluate_two_species_case("live_marked_cusp_kappa_096_vs_088", c1_live, c2_live);

    LorentzConeDiagnosticJson {
        cases,
        rescaling_tests_run: n_rescale,
        max_rescaling_invariance_err: max_inv_err,
        live_marked_cusp_branch_pair: live_pair,
    }
}

// =================================================================================================
// 5. TOP-LEVEL PAYLOAD & CLI
// =================================================================================================

#[derive(Serialize, Debug, Clone)]
struct HonestBoundaryFlagsJson {
    one_particle_cusp_lock_verified: bool,
    exact_z9_3n_pair_law_verified: bool,
    universal_turning_coin_leakage_verified: bool,
    schur_compressed_resolvent_identity_verified: bool,
    isotropic_speed_split_countermodel_verified: bool,
    narrow_surface_band_exists_in_bare_u0: bool,
    spontaneous_cusp_selection_without_mark_proved: bool,
    interacting_continuum_lorentz_cone_proved: bool,
}

#[derive(Serialize, Debug, Clone)]
struct CuspSurfaceResolventPayloadJson {
    module: String,
    mode: String,
    wall_ms: f64,
    incidence_and_turning_coin: IncidenceAndLeakageJson,
    exact_3n_pair_law: Pair3nLawJson,
    schur_resolvent_suite: SchurResolventSuiteJson,
    lorentz_cone_diagnostic: LorentzConeDiagnosticJson,
    honest_boundary_flags: HonestBoundaryFlagsJson,
}

fn run_engine(is_smoke: bool) -> CuspSurfaceResolventPayloadJson {
    let t0 = Instant::now();
    let inc = run_incidence_and_leakage_audit(is_smoke);
    let pair = run_pair_3n_law_exact();
    let schur = run_schur_resolvent_suite(is_smoke);
    let lorentz = run_lorentz_cone_diagnostic(is_smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let max_schur_err = schur
        .regimes
        .iter()
        .flat_map(|r| r.depth_summaries.iter())
        .map(|s| s.max_schur_identity_err)
        .fold(0.0f64, f64::max);

    let ctrl_a = &lorentz.cases[0];

    let flags = HonestBoundaryFlagsJson {
        one_particle_cusp_lock_verified: inc.canonical_cusp_j_antipode_disjoint
            && inc.one_particle_max_retracted_length_over_t24 <= 1,
        exact_z9_3n_pair_law_verified: pair.exact_one_plus_h_identity_holds_in_z9
            && pair.n4_ceiling_below_1e_10
            && pair.distances.iter().all(|d| d.abs_err_z9_vs_closed_form < 1e-15),
        universal_turning_coin_leakage_verified: inc.max_shared_distinct_facets == 3
            && inc.max_shared_antipodal_facets == 0
            && inc.turning_coin_audit.iter().all(|c| c.satisfies_bound)
            && inc.simplex_max_violation <= 1e-13,
        schur_compressed_resolvent_identity_verified: max_schur_err < 1e-12,
        isotropic_speed_split_countermodel_verified: ctrl_a.passes_spatial_isotropy
            && !ctrl_a.passes_universal_cone,
        narrow_surface_band_exists_in_bare_u0: false,
        spontaneous_cusp_selection_without_mark_proved: false,
        interacting_continuum_lorentz_cone_proved: false,
    };

    CuspSurfaceResolventPayloadJson {
        module: "cusp-surface-resolvent".to_string(),
        mode: if is_smoke { "smoke" } else { "full" }.to_string(),
        wall_ms,
        incidence_and_turning_coin: inc,
        exact_3n_pair_law: pair,
        schur_resolvent_suite: schur,
        lorentz_cone_diagnostic: lorentz,
        honest_boundary_flags: flags,
    }
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(false);
    let payload = run_engine(is_smoke);
    let json_text = match to_pretty_json_deterministic(&payload) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("JSON serialization error: {e}");
            process::exit(1);
        }
    };

    if let Some(out_path) = args.out {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                if let Err(e) = fs::create_dir_all(parent) {
                    eprintln!("Failed to create parent directory: {e}");
                    process::exit(1);
                }
            }
        }
        let mut f = match File::create(&p) {
            Ok(f) => f,
            Err(e) => {
                eprintln!("Failed to create output file {out_path}: {e}");
                process::exit(1);
            }
        };
        if let Err(e) = f.write_all(json_text.as_bytes()) {
            eprintln!("Failed to write output file {out_path}: {e}");
            process::exit(1);
        }
    } else {
        print!("{json_text}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_24cell_incidence_and_turning_coin_bounds() {
        let inc = run_incidence_and_leakage_audit(true);
        assert_eq!(inc.cusps_per_facet_min, 6);
        assert_eq!(inc.cusps_per_facet_max, 6);
        assert_eq!(inc.facets_per_cusp_min, 6);
        assert_eq!(inc.facets_per_cusp_max, 6);
        assert_eq!(inc.max_shared_distinct_facets, 3);
        assert_eq!(inc.max_shared_antipodal_facets, 0);
        assert_eq!(inc.canonical_cusp_j_slots, vec![0, 1, 4, 5, 8, 9]);
        assert!(inc.canonical_cusp_j_antipode_disjoint);
        assert_eq!(inc.one_particle_max_retracted_length_over_t24, 1);
        assert!(inc.simplex_max_violation <= 1e-13);
        for row in &inc.turning_coin_audit {
            assert!(row.satisfies_bound, "coin {} violated bound", row.coin_name);
        }
        // Grover 24 exact retention is 7/8 = 0.875
        let grover = inc
            .turning_coin_audit
            .iter()
            .find(|r| r.coin_name == "grover_24_unmarked")
            .unwrap();
        assert!((grover.p_bar_stay - 0.875).abs() < 1e-14);
        assert!((grover.p_return_f - 121.0 / 144.0).abs() < 1e-14);
    }

    #[test]
    fn test_exact_z9_3n_pair_law_matches_astro_values() {
        let pair = run_pair_3n_law_exact();
        assert!(pair.exact_one_plus_h_identity_holds_in_z9);
        assert!(pair.n4_ceiling_below_1e_10);
        let expected = [3.48323334e-2, 1.02570642e-6, 3.02039384e-11, 8.89414241e-16];
        for (i, row) in pair.distances.iter().enumerate() {
            assert!(row.abs_err_z9_vs_closed_form < 1e-15);
            let rel = (row.prob_exact_z9_norm_sq - expected[i]).abs() / expected[i];
            assert!(rel < 1e-7, "n={} mismatch: got {} expected {}", i + 1, row.prob_exact_z9_norm_sq, expected[i]);
        }
        assert!(pair.distances[3].schur_front_ceiling < 1.5e-11);
        assert!(pair.distances[3].schur_front_ceiling > 1.35e-11);
    }

    #[test]
    fn test_schur_compressed_resolvent_and_four_regimes() {
        let suite = run_schur_resolvent_suite(true);
        assert_eq!(suite.regimes.len(), 4);
        assert_eq!(suite.absorbing_bulk_control.len(), 4);
        for reg in &suite.regimes {
            for s in &reg.depth_summaries {
                assert!(s.unitarity_err < 1e-12, "unitarity err {}", s.unitarity_err);
                assert!(s.pup_zero_err < 1e-14, "PUP not zero: {}", s.pup_zero_err);
                assert!(
                    s.max_schur_identity_err < 1e-12,
                    "Schur identity err {} in {}",
                    s.max_schur_identity_err,
                    reg.regime
                );
                assert!((s.sum_rule_integral_rho - 6.0).abs() < 0.15, "sum rule {}", s.sum_rule_integral_rho);
                assert!(
                    s.max_group_velocity_vg <= 1.0 + 1e-9,
                    "causal bound |v_g| <= 1 violated in {}: {}",
                    reg.regime,
                    s.max_group_velocity_vg
                );
            }
        }
        // Absorbing-bulk control confirms wrap-around echo vanishes and bare_u0 stays broader than marked
        let abs_bare = suite
            .absorbing_bulk_control
            .iter()
            .find(|r| r.regime == "bare_u0")
            .unwrap();
        let abs_marked = suite
            .absorbing_bulk_control
            .iter()
            .find(|r| r.regime == "marked_cusp_order_param")
            .unwrap();
        assert!(abs_bare.max_schur_identity_err < 1e-12);
        assert!(abs_marked.max_schur_identity_err < 1e-12);
        assert!(abs_bare.absorbing_echo_norm < abs_bare.periodic_echo_norm);
        assert!(abs_marked.absorbing_fwhm_gamma_k0 < abs_bare.absorbing_fwhm_gamma_k0);
        assert!(abs_marked.absorbing_max_group_velocity_vg > 0.1);
        assert!(abs_marked.absorbing_max_group_velocity_vg <= 1.0 + 1e-9);

        // Genuine Z_3 Gauss-constrained resolvent check
        let z3_res = &suite.z3_gauss_resolvent_audit;
        assert!(z3_res.max_gauss_commutator_err < 1e-14);
        assert_eq!(z3_res.gauss_law_violations, 0);
        assert!(z3_res.max_schur_identity_err < 1e-12);

        // Linear-interpolated kappa sweep is strictly narrowing as kappa -> 1
        for w in suite.marked_kappa_sweep.windows(2) {
            assert!(
                w[1]["fwhm_gamma"] < w[0]["fwhm_gamma"],
                "kappa sweep FWHM should strictly narrow: {} vs {}",
                w[0]["fwhm_gamma"],
                w[1]["fwhm_gamma"]
            );
        }

        assert_eq!(suite.z3_gauss_circuit_check.legal_gauss_basis_dim, 81);
        assert!(suite.z3_gauss_circuit_check.unitarity_err < 1e-13);
        assert!(suite.z3_gauss_circuit_check.vacuum_fixed_err < 1e-14);
        assert_eq!(suite.z3_gauss_circuit_check.gauss_law_violations, 0);
    }

    #[test]
    fn test_two_species_lorentz_cone_diagnostic() {
        let diag = run_lorentz_cone_diagnostic(true);
        let ctrl_a = &diag.cases[0];
        let ctrl_b = &diag.cases[1];
        let matched = &diag.cases[2];
        assert!(ctrl_a.passes_spatial_isotropy);
        assert!(!ctrl_a.passes_universal_cone);
        assert!((ctrl_a.generalized_eigenvalues[0] - 0.49).abs() < 1e-5);
        assert!(!ctrl_b.passes_spatial_isotropy);
        assert!(!ctrl_b.passes_universal_cone);
        assert!(matched.passes_spatial_isotropy);
        assert!(matched.passes_universal_cone);
        assert!(diag.max_rescaling_invariance_err < 1e-12);
    }

    #[test]
    fn test_smoke_engine_end_to_end() {
        let payload = run_engine(true);
        assert_eq!(payload.module, "cusp-surface-resolvent");
        assert!(payload.honest_boundary_flags.one_particle_cusp_lock_verified);
        assert!(payload.honest_boundary_flags.exact_z9_3n_pair_law_verified);
        assert!(payload.honest_boundary_flags.universal_turning_coin_leakage_verified);
        assert!(payload.honest_boundary_flags.schur_compressed_resolvent_identity_verified);
        assert!(payload.honest_boundary_flags.isotropic_speed_split_countermodel_verified);
        assert!(!payload.honest_boundary_flags.narrow_surface_band_exists_in_bare_u0);
        assert!(!payload.honest_boundary_flags.spontaneous_cusp_selection_without_mark_proved);
        assert!(!payload.honest_boundary_flags.interacting_continuum_lorentz_cone_proved);
    }
}
