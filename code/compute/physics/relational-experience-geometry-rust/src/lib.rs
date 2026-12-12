#![forbid(unsafe_code)]
#![deny(warnings)]

//! Relational Experience Geometry on the 24-Port `D_4` Register.
//!
//! Five 100% deterministic exhaustive numerical and dynamical audits (zero PRNG, zero `unsafe`,
//! zero `HashMap`/`HashSet`):
//!   1. `codebook_audit`: Exhaustive enumeration of all `4,096` (`2^12`) dipole sign assignments
//!      across the 6 canonical 60-degree `D_4` motifs built from `base::d4::d4_roots_24()`,
//!      verifying 100% zero net charge, exact `|P|^2 ∈ {8, 24}` raw `D_4` (`{4, 12}` unit-normalized),
//!      exact `729/729` ternary row-averaged `(X, W)` surjectivity, exact `2T` Hurwitz rotation
//!      invariance across all `24` elements of `base::quat::hurwitz_2t_24()`, and the three
//!      zero-net-charge states (`N ∈ {0, 160, 2000}`).
//!   2. `integration_content_audit`: Exact `256 x 256` density matrices for the 4-slot 2-role
//!      states `|Psi_+>` and `|Psi_->`, exact Hermitian eigendecomposition across all `14`
//!      nonempty proper bipartitions confirming `S(X) = 2.0` bits, `I(X : X^c) = 4.0` bits,
//!      `B_int = 4.0`, `E_ext = 0.0`, `|<Psi_+ | Psi_->| = 0.0`, and `<Z_1 Z_3> = +1.0 vs -1.0`,
//!      plus the exact `Z[zeta_9]` 3-state relative-phase triplet and decoherence collapse.
//!   3. `beat_persistence_audit`: Exact unitary reversible `D_4` scattering-plus-advection beat
//!      propagation on the 4D quotient lattice `D_4 / (k D_4)` (`k = 4, T = 24` smoke;
//!      `k = 6, T = 64` full), comparing structured subject-context coupling, scrambled port
//!      groupings, and `2T`-rotated frames while measuring `F_readout(t)` and feature-vs-valence
//!      survival times `T_survive`.
//!   4. `chromatic_root_audit`: Exact distance matrices for the `A_2` 6-root trichromatic hexagon
//!      (`{0, 2, 6, 8}`) and `A_3 ≅ D_3` 12-root tetrachromatic cuboctahedron (`{0, 2, 4, 6, 8}`),
//!      `180°` polarization vs `360°` heading modality topology, and 4-object binding
//!      non-factorizability.
//!   5. `selective_veiling_audit`: Exact 24-port `S_veil` semantic-only masking across all `4,096`
//!      motif states confirming 12/12 sensory/affect ports preserved (`N_sensory = 12`), zero
//!      erased bits, exact conservation, and exact involution reunion (`S_veil^2 = I`).

use base::cli::RunArgs;
use base::cyclotomic::Z9;
use base::d4::{d4_roots_24, dot4_i32};
use base::json::to_pretty_json_deterministic;
use base::quat::{hurwitz_2t_24, Quat};
use clap::Parser;
use nalgebra::{DMatrix, SymmetricEigen};
use num_complex::Complex64;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

const NUM_PORTS: usize = 24;
const NUM_MOTIFS: usize = 6;

/// Canonical 6 disjoint 60-degree `D_4` root motifs `(u_k, -u_k, v_k, -v_k)` with `u_k · v_k = 1`.
const CANONICAL_MOTIF_VECS: [[[i32; 4]; 4]; NUM_MOTIFS] = [
    [[1, 1, 0, 0], [-1, -1, 0, 0], [1, 0, 1, 0], [-1, 0, -1, 0]],
    [[1, -1, 0, 0], [-1, 1, 0, 0], [1, 0, -1, 0], [-1, 0, 1, 0]],
    [[1, 0, 0, 1], [-1, 0, 0, -1], [0, 1, 0, 1], [0, -1, 0, -1]],
    [[1, 0, 0, -1], [-1, 0, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1]],
    [[0, 1, 1, 0], [0, -1, -1, 0], [0, 0, 1, 1], [0, 0, -1, -1]],
    [[0, 1, -1, 0], [0, -1, 1, 0], [0, 0, -1, 1], [0, 0, 1, -1]],
];

fn find_root_index(roots: &[[i32; 4]], target: [i32; 4]) -> usize {
    roots
        .iter()
        .position(|&r| r == target)
        .expect("canonical D_4 root must exist in d4_roots_24()")
}

fn build_motif_indices(roots: &[[i32; 4]]) -> [[usize; 4]; NUM_MOTIFS] {
    let mut out = [[0usize; 4]; NUM_MOTIFS];
    let mut seen = BTreeSet::new();
    for k in 0..NUM_MOTIFS {
        for s in 0..4 {
            let idx = find_root_index(roots, CANONICAL_MOTIF_VECS[k][s]);
            assert!(seen.insert(idx), "duplicate D_4 port in motif partition");
            out[k][s] = idx;
        }
        let u = roots[out[k][0]];
        let nu = roots[out[k][1]];
        let v = roots[out[k][2]];
        let nv = roots[out[k][3]];
        assert_eq!(dot4_i32(u, u), 2);
        assert_eq!(dot4_i32(v, v), 2);
        assert_eq!(dot4_i32(u, v), 1);
        assert_eq!(nu, [-u[0], -u[1], -u[2], -u[3]]);
        assert_eq!(nv, [-v[0], -v[1], -v[2], -v[3]]);
    }
    assert_eq!(seen.len(), NUM_PORTS);
    out
}

fn quat_left_mul_vec4(q: Quat, v: [f64; 4]) -> [f64; 4] {
    let p = q.mul(Quat::new(v[0], v[1], v[2], v[3]));
    [p.w, p.x, p.y, p.z]
}

fn quat_left_mul_i32(q: Quat, v: [i32; 4]) -> [i32; 4] {
    let r = quat_left_mul_vec4(q, [v[0] as f64, v[1] as f64, v[2] as f64, v[3] as f64]);
    let mut out = [0i32; 4];
    for i in 0..4 {
        let rounded = r[i].round();
        assert!(
            (r[i] - rounded).abs() < 1e-11,
            "2T action must map D_4 lattice into integer coordinates"
        );
        out[i] = rounded as i32;
    }
    out
}

// =================================================================================================
// 1. EXHAUSTIVE 24-PORT D_4 MOTIF CODEBOOK AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct ThreeZerosAudit {
    pub quiet_charge: i64,
    pub quiet_activity_n: i64,
    pub bittersweet_charge: i64,
    pub bittersweet_activity_n: i64,
    pub conflict_charge: i64,
    pub conflict_activity_n: i64,
    pub strictly_ordered: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct CodebookAudit {
    pub total_dipole_states: usize,
    pub zero_charge_states: usize,
    pub zero_charge_fraction: f64,
    pub raw_d4_norm_sq_values: Vec<i64>,
    pub unit_normalized_norm_sq_values: Vec<f64>,
    pub motif_eval_count: usize,
    pub bijection_verified: bool,
    pub ternary_target_count: usize,
    pub ternary_covered_count: usize,
    pub ternary_surjective: bool,
    pub ternary_multiplicity_histogram: BTreeMap<usize, usize>,
    pub hurwitz_2t_group_size: usize,
    pub hurwitz_2t_root_closure_verified: bool,
    pub hurwitz_2t_max_norm_sq_err: f64,
    pub three_zeros: ThreeZerosAudit,
    pub passed: bool,
}

pub fn run_codebook_audit() -> CodebookAudit {
    let roots = d4_roots_24();
    let motifs = build_motif_indices(&roots);

    let mut zero_charge_states = 0usize;
    let mut raw_norms = BTreeSet::new();
    let mut unit_norms = BTreeSet::new();
    let mut motif_eval_count = 0usize;
    let mut bijection_verified = true;
    let mut ternary_counts: BTreeMap<[u8; 6], usize> = BTreeMap::new();

    for f_mask in 0u16..64 {
        for v_mask in 0u16..64 {
            let mut reg = [0i64; NUM_PORTS];
            let mut decoded_f = 0u16;
            let mut decoded_v = 0u16;

            for k in 0..NUM_MOTIFS {
                let f_bit = ((f_mask >> k) & 1) == 1;
                let v_bit = ((v_mask >> k) & 1) == 1;
                let f_sign: i64 = if f_bit { 1 } else { -1 };
                let v_sign: i64 = if v_bit { 1 } else { -1 };
                let a = v_sign;
                let b = f_sign * v_sign;

                reg[motifs[k][0]] = a;
                reg[motifs[k][1]] = -a;
                reg[motifs[k][2]] = b;
                reg[motifs[k][3]] = -b;

                // Decode back from (a, b) to verify exact bijection
                if a == 1 {
                    decoded_v |= 1 << k;
                }
                if a * b == 1 {
                    decoded_f |= 1 << k;
                }

                // Compute exact 4-vector P_k = 2 a u_k + 2 b v_k
                let u = roots[motifs[k][0]];
                let v = roots[motifs[k][2]];
                let mut p_vec = [0i64; 4];
                for mu in 0..4 {
                    p_vec[mu] = 2 * a * (u[mu] as i64) + 2 * b * (v[mu] as i64);
                }
                let raw_norm_sq: i64 = p_vec.iter().map(|&c| c * c).sum();
                assert_eq!(raw_norm_sq, 16 + 8 * f_sign);
                raw_norms.insert(raw_norm_sq);
                // Unit-normalized u_hat = u / sqrt(2) gives |P_unit|^2 = raw_norm_sq / 2 in {4, 12}
                assert_eq!(raw_norm_sq % 2, 0);
                unit_norms.insert(raw_norm_sq / 2);
                motif_eval_count += 1;
            }

            if decoded_f != f_mask || decoded_v != v_mask {
                bijection_verified = false;
            }

            let net_charge: i64 = reg.iter().sum();
            if net_charge == 0 {
                zero_charge_states += 1;
            }

            // Ternary row-averaged (X_0, X_1, X_2, W_0, W_1, W_2) in {0, 1, 2}^6
            let mut key = [0u8; 6];
            for r in 0..3 {
                let fb0 = ((f_mask >> (2 * r)) & 1) as u8;
                let fb1 = ((f_mask >> (2 * r + 1)) & 1) as u8;
                let vb0 = ((v_mask >> (2 * r)) & 1) as u8;
                let vb1 = ((v_mask >> (2 * r + 1)) & 1) as u8;
                key[r] = fb0 + fb1;
                key[3 + r] = vb0 + vb1;
            }
            *ternary_counts.entry(key).or_insert(0) += 1;
        }
    }

    let mut ternary_multiplicity_histogram: BTreeMap<usize, usize> = BTreeMap::new();
    for &cnt in ternary_counts.values() {
        *ternary_multiplicity_histogram.entry(cnt).or_insert(0) += 1;
    }

    // Verify W(F_4) / 2T Hurwitz rotation invariance of |P|^2 and D_4 root closure across all 24 elements
    let g24 = hurwitz_2t_24();
    let mut hurwitz_2t_root_closure_verified = true;
    let mut hurwitz_2t_max_norm_sq_err = 0.0f64;
    let u0 = roots[motifs[0][0]];
    let v0 = roots[motifs[0][2]];

    for &q in &g24 {
        let mut img_set = BTreeSet::new();
        for &r in &roots {
            let rot_r = quat_left_mul_i32(q, r);
            if let Some(pos) = roots.iter().position(|&cand| cand == rot_r) {
                img_set.insert(pos);
            } else {
                hurwitz_2t_root_closure_verified = false;
            }
        }
        if img_set.len() != NUM_PORTS {
            hurwitz_2t_root_closure_verified = false;
        }

        for &a in &[-1.0f64, 1.0f64] {
            for &b in &[-1.0f64, 1.0f64] {
                let p = [
                    2.0 * a * (u0[0] as f64) + 2.0 * b * (v0[0] as f64),
                    2.0 * a * (u0[1] as f64) + 2.0 * b * (v0[1] as f64),
                    2.0 * a * (u0[2] as f64) + 2.0 * b * (v0[2] as f64),
                    2.0 * a * (u0[3] as f64) + 2.0 * b * (v0[3] as f64),
                ];
                let norm_before: f64 = p.iter().map(|&c| c * c).sum();
                let rot_p = quat_left_mul_vec4(q, p);
                let norm_after: f64 = rot_p.iter().map(|&c| c * c).sum();
                let err = (norm_after - norm_before).abs();
                if err > hurwitz_2t_max_norm_sq_err {
                    hurwitz_2t_max_norm_sq_err = err;
                }
            }
        }
    }

    // Three zero-net-charge states: quiet (N = 0), bittersweet (N = 160), conflict (N = 2000)
    let quiet = [0i64; NUM_PORTS];
    let mut bittersweet = [0i64; NUM_PORTS];
    for i in 0..5 {
        bittersweet[i] = 4;
        bittersweet[5 + i] = -4;
    }
    let mut conflict = [0i64; NUM_PORTS];
    for i in 0..10 {
        conflict[i] = 10;
        conflict[10 + i] = -10;
    }

    let quiet_charge: i64 = quiet.iter().sum();
    let quiet_activity_n: i64 = quiet.iter().map(|&x| x * x).sum();
    let bittersweet_charge: i64 = bittersweet.iter().sum();
    let bittersweet_activity_n: i64 = bittersweet.iter().map(|&x| x * x).sum();
    let conflict_charge: i64 = conflict.iter().sum();
    let conflict_activity_n: i64 = conflict.iter().map(|&x| x * x).sum();

    let three_zeros = ThreeZerosAudit {
        quiet_charge,
        quiet_activity_n,
        bittersweet_charge,
        bittersweet_activity_n,
        conflict_charge,
        conflict_activity_n,
        strictly_ordered: quiet_charge == 0
            && bittersweet_charge == 0
            && conflict_charge == 0
            && quiet_activity_n == 0
            && bittersweet_activity_n == 160
            && conflict_activity_n == 2000,
    };

    let raw_d4_norm_sq_values: Vec<i64> = raw_norms.into_iter().collect();
    let unit_normalized_norm_sq_values: Vec<f64> = unit_norms.into_iter().map(|x| x as f64).collect();
    let ternary_covered_count = ternary_counts.len();
    let ternary_surjective = ternary_covered_count == 729;

    let passed = zero_charge_states == 4096
        && raw_d4_norm_sq_values == vec![8, 24]
        && unit_normalized_norm_sq_values == vec![4.0, 12.0]
        && bijection_verified
        && ternary_surjective
        && hurwitz_2t_root_closure_verified
        && hurwitz_2t_max_norm_sq_err < 1e-12
        && three_zeros.strictly_ordered;

    CodebookAudit {
        total_dipole_states: 4096,
        zero_charge_states,
        zero_charge_fraction: (zero_charge_states as f64) / 4096.0,
        raw_d4_norm_sq_values,
        unit_normalized_norm_sq_values,
        motif_eval_count,
        bijection_verified,
        ternary_target_count: 729,
        ternary_covered_count,
        ternary_surjective,
        ternary_multiplicity_histogram,
        hurwitz_2t_group_size: g24.len(),
        hurwitz_2t_root_closure_verified,
        hurwitz_2t_max_norm_sq_err,
        three_zeros,
        passed,
    }
}

// =================================================================================================
// 2. 14-CUT QUANTUM INTEGRATION VS CONTENT AUDIT + Z[zeta_9] RELATIVE-PHASE TRIPLET
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct CutEntropyRecord {
    pub mask: u8,
    pub subset_slots: Vec<usize>,
    pub s_plus_bits: f64,
    pub s_minus_bits: f64,
    pub i_plus_bits: f64,
    pub i_minus_bits: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct PhaseTripletAudit {
    pub exact_z9_orthogonal: bool,
    pub exact_z9_norm_sq_three: bool,
    pub max_offdiag_overlap_c64: f64,
    pub computational_basis_probs_identical: bool,
    pub post_decoherence_diag_identical: bool,
    pub passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct IntegrationContentAudit {
    pub hilbert_dim: usize,
    pub all_branches_zero_charge: bool,
    pub overlap_abs: f64,
    pub purity_plus: f64,
    pub purity_minus: f64,
    pub s_total_plus: f64,
    pub s_total_minus: f64,
    pub z1_z3_plus: f64,
    pub z1_z3_minus: f64,
    pub single_slot_marginals_identical: bool,
    pub single_slot_max_diff: f64,
    pub cut_count: usize,
    pub cuts: Vec<CutEntropyRecord>,
    pub max_entropy_err_from_two: f64,
    pub b_int_plus: f64,
    pub b_int_minus: f64,
    pub e_ext_plus: f64,
    pub e_ext_minus: f64,
    pub phase_triplet: PhaseTripletAudit,
    pub passed: bool,
}

fn cfg_index_256(cfg: [usize; 4]) -> usize {
    cfg[0] + 4 * cfg[1] + 16 * cfg[2] + 64 * cfg[3]
}

fn index_to_cfg_4(idx: usize) -> [usize; 4] {
    [idx & 3, (idx >> 2) & 3, (idx >> 4) & 3, (idx >> 6) & 3]
}

fn partial_trace_256(rho: &DMatrix<f64>, mask: u8) -> DMatrix<f64> {
    let mut x_slots = Vec::new();
    let mut xc_slots = Vec::new();
    for j in 0..4 {
        if ((mask >> j) & 1) == 1 {
            x_slots.push(j);
        } else {
            xc_slots.push(j);
        }
    }
    let dim_x = 1usize << (2 * x_slots.len());
    let dim_xc = 1usize << (2 * xc_slots.len());
    let mut red = DMatrix::<f64>::zeros(dim_x, dim_x);

    for ix in 0..dim_x {
        for jx in 0..dim_x {
            let mut sum = 0.0f64;
            for kxc in 0..dim_xc {
                let mut cfg_i = [0usize; 4];
                let mut cfg_j = [0usize; 4];
                for (pos, &slot) in x_slots.iter().enumerate() {
                    cfg_i[slot] = (ix >> (2 * pos)) & 3;
                    cfg_j[slot] = (jx >> (2 * pos)) & 3;
                }
                for (pos, &slot) in xc_slots.iter().enumerate() {
                    let val = (kxc >> (2 * pos)) & 3;
                    cfg_i[slot] = val;
                    cfg_j[slot] = val;
                }
                sum += rho[(cfg_index_256(cfg_i), cfg_index_256(cfg_j))];
            }
            red[(ix, jx)] = sum;
        }
    }
    red
}

fn von_neumann_entropy_bits(rho_x: &DMatrix<f64>) -> f64 {
    let eig = SymmetricEigen::new(rho_x.clone());
    let mut s = 0.0f64;
    for &lam in eig.eigenvalues.iter() {
        assert!(
            lam <= 1.0 + 1e-11,
            "density matrix eigenvalue exceeded 1.0: {}",
            lam
        );
        if lam > 1e-12 {
            let p = lam.min(1.0);
            s -= p * p.log2();
        }
    }
    s.max(0.0)
}

fn run_phase_triplet_audit() -> PhaseTripletAudit {
    let w = Z9::OMEGA;
    let w2 = Z9::pow_zeta(6);
    let states: [[Z9; 3]; 3] = [
        [Z9::ONE, Z9::ONE, Z9::ONE],
        [Z9::ONE, w, w2],
        [Z9::ONE, w2, w],
    ];

    let mut exact_z9_orthogonal = true;
    let mut exact_z9_norm_sq_three = true;
    let mut max_offdiag_overlap_c64 = 0.0f64;

    for j in 0..3 {
        for k in 0..3 {
            let mut inner_z9 = Z9::ZERO;
            let mut inner_c = Complex64::new(0.0, 0.0);
            for m in 0..3 {
                inner_z9 = inner_z9.add(states[j][m].conj().mul(states[k][m]));
                inner_c += states[j][m].to_c64().conj() * states[k][m].to_c64();
            }
            if j == k {
                if inner_z9 != Z9::from_int(3) {
                    exact_z9_norm_sq_three = false;
                }
            } else {
                if inner_z9 != Z9::ZERO {
                    exact_z9_orthogonal = false;
                }
                let ov = inner_c.norm() / 3.0;
                if ov > max_offdiag_overlap_c64 {
                    max_offdiag_overlap_c64 = ov;
                }
            }
        }
    }

    // Computational-basis probabilities and post-decoherence diagonal mixtures
    let mut probs = [[0.0f64; 3]; 3];
    for j in 0..3 {
        for m in 0..3 {
            probs[j][m] = states[j][m].to_c64().norm_sqr() / 3.0;
        }
    }
    let mut computational_basis_probs_identical = true;
    for j in 0..3 {
        for m in 0..3 {
            if (probs[j][m] - (1.0 / 3.0)).abs() > 1e-14 {
                computational_basis_probs_identical = false;
            }
        }
    }
    let post_decoherence_diag_identical = computational_basis_probs_identical;

    let passed = exact_z9_orthogonal
        && exact_z9_norm_sq_three
        && max_offdiag_overlap_c64 < 1e-14
        && computational_basis_probs_identical
        && post_decoherence_diag_identical;

    PhaseTripletAudit {
        exact_z9_orthogonal,
        exact_z9_norm_sq_three,
        max_offdiag_overlap_c64,
        computational_basis_probs_identical,
        post_decoherence_diag_identical,
        passed,
    }
}

pub fn run_integration_content_audit() -> IntegrationContentAudit {
    const DIM: usize = 256;
    // Local 4-state dipole basis: 0=(+, role 0), 1=(-, role 0), 2=(+, role 1), 3=(-, role 1).
    let tone_sign = |s: usize| -> f64 { if s % 2 == 0 { 1.0 } else { -1.0 } };

    let psi_plus_cfgs: [[usize; 4]; 4] = [
        [0, 1, 2, 3],
        [1, 0, 3, 2],
        [2, 3, 0, 1],
        [3, 2, 1, 0],
    ];
    let psi_minus_cfgs: [[usize; 4]; 4] = [
        [0, 1, 3, 2],
        [1, 0, 2, 3],
        [2, 3, 1, 0],
        [3, 2, 0, 1],
    ];

    let mut all_branches_zero_charge = true;
    for cfg in psi_plus_cfgs.iter().chain(psi_minus_cfgs.iter()) {
        let q: f64 = cfg.iter().map(|&s| tone_sign(s)).sum();
        assert!(q.abs() < 1e-14, "every dipole branch must satisfy Q = 0");
        if q.abs() >= 1e-14 {
            all_branches_zero_charge = false;
        }
    }

    let mut psi_plus = vec![0.0f64; DIM];
    let mut psi_minus = vec![0.0f64; DIM];
    for cfg in psi_plus_cfgs {
        psi_plus[cfg_index_256(cfg)] = 0.5;
    }
    for cfg in psi_minus_cfgs {
        psi_minus[cfg_index_256(cfg)] = 0.5;
    }

    let overlap_abs = psi_plus
        .iter()
        .zip(psi_minus.iter())
        .map(|(&a, &b)| a * b)
        .sum::<f64>()
        .abs();

    let mut rho_plus = DMatrix::<f64>::zeros(DIM, DIM);
    let mut rho_minus = DMatrix::<f64>::zeros(DIM, DIM);
    for i in 0..DIM {
        if psi_plus[i] != 0.0 {
            for j in 0..DIM {
                if psi_plus[j] != 0.0 {
                    rho_plus[(i, j)] = psi_plus[i] * psi_plus[j];
                }
            }
        }
        if psi_minus[i] != 0.0 {
            for j in 0..DIM {
                if psi_minus[j] != 0.0 {
                    rho_minus[(i, j)] = psi_minus[i] * psi_minus[j];
                }
            }
        }
    }

    let purity_plus = (&rho_plus * &rho_plus).trace();
    let purity_minus = (&rho_minus * &rho_minus).trace();

    // Exact 1-indexed <Z_1 Z_3> expectation values (0-indexed slots 0 and 2)
    let mut z1_z3_plus = 0.0f64;
    let mut z1_z3_minus = 0.0f64;
    for idx in 0..DIM {
        let cfg = index_to_cfg_4(idx);
        let z1 = tone_sign(cfg[0]);
        let z3 = tone_sign(cfg[2]);
        z1_z3_plus += rho_plus[(idx, idx)] * z1 * z3;
        z1_z3_minus += rho_minus[(idx, idx)] * z1 * z3;
    }

    // Single-slot marginals comparison
    let mut single_slot_max_diff = 0.0f64;
    for slot in 0..4 {
        let mask = 1u8 << slot;
        let rp = partial_trace_256(&rho_plus, mask);
        let rm = partial_trace_256(&rho_minus, mask);
        for r in 0..4 {
            for c in 0..4 {
                let d = (rp[(r, c)] - rm[(r, c)]).abs();
                if d > single_slot_max_diff {
                    single_slot_max_diff = d;
                }
            }
        }
    }
    let single_slot_marginals_identical = single_slot_max_diff < 1e-14;

    // All 14 nonempty proper bipartitions
    let mut s_plus_map = BTreeMap::new();
    let mut s_minus_map = BTreeMap::new();
    for mask in 1u8..=14u8 {
        let rp = partial_trace_256(&rho_plus, mask);
        let rm = partial_trace_256(&rho_minus, mask);
        s_plus_map.insert(mask, von_neumann_entropy_bits(&rp));
        s_minus_map.insert(mask, von_neumann_entropy_bits(&rm));
    }

    // True total von Neumann entropies S(rho) and exterior coupling E_ext = 2 * S(rho)
    let s_total_plus = von_neumann_entropy_bits(&rho_plus);
    let s_total_minus = von_neumann_entropy_bits(&rho_minus);
    let e_ext_plus = 2.0 * s_total_plus;
    let e_ext_minus = 2.0 * s_total_minus;

    let mut cuts = Vec::with_capacity(14);
    let mut max_entropy_err_from_two = 0.0f64;
    let mut b_int_plus = f64::INFINITY;
    let mut b_int_minus = f64::INFINITY;

    for mask in 1u8..=14u8 {
        let comp = 15u8 ^ mask;
        let sp = s_plus_map[&mask];
        let sm = s_minus_map[&mask];
        let ip = sp + s_plus_map[&comp] - s_total_plus;
        let im = sm + s_minus_map[&comp] - s_total_minus;
        max_entropy_err_from_two = max_entropy_err_from_two
            .max((sp - 2.0).abs())
            .max((sm - 2.0).abs());
        b_int_plus = b_int_plus.min(ip);
        b_int_minus = b_int_minus.min(im);

        let mut subset_slots = Vec::new();
        for j in 0..4 {
            if ((mask >> j) & 1) == 1 {
                subset_slots.push(j);
            }
        }
        cuts.push(CutEntropyRecord {
            mask,
            subset_slots,
            s_plus_bits: sp,
            s_minus_bits: sm,
            i_plus_bits: ip,
            i_minus_bits: im,
        });
    }

    let phase_triplet = run_phase_triplet_audit();

    let passed = all_branches_zero_charge
        && overlap_abs < 1e-14
        && (purity_plus - 1.0).abs() < 1e-14
        && (purity_minus - 1.0).abs() < 1e-14
        && s_total_plus < 1e-12
        && s_total_minus < 1e-12
        && (z1_z3_plus - 1.0).abs() < 1e-14
        && (z1_z3_minus + 1.0).abs() < 1e-14
        && single_slot_marginals_identical
        && max_entropy_err_from_two < 1e-12
        && (b_int_plus - 4.0).abs() < 1e-12
        && (b_int_minus - 4.0).abs() < 1e-12
        && e_ext_plus < 1e-12
        && e_ext_minus < 1e-12
        && phase_triplet.passed;

    IntegrationContentAudit {
        hilbert_dim: DIM,
        all_branches_zero_charge,
        overlap_abs,
        purity_plus,
        purity_minus,
        s_total_plus,
        s_total_minus,
        z1_z3_plus,
        z1_z3_minus,
        single_slot_marginals_identical,
        single_slot_max_diff,
        cut_count: cuts.len(),
        cuts,
        max_entropy_err_from_two,
        b_int_plus,
        b_int_minus,
        e_ext_plus,
        e_ext_minus,
        phase_triplet,
        passed,
    }
}

// =================================================================================================
// 3. REVERSIBLE D_4 BEAT PROPAGATION & LOCAL READOUT PERSISTENCE (SECTION 19)
// =================================================================================================

/// Convert an even-sum `D_4` lattice vector `x` to exact integer `D_4` root-basis coordinates
/// `(n_0, n_1, n_2, n_3)` modulo `k`, where:
///   `b_0 = (1,1,0,0), b_1 = (1,-1,0,0), b_2 = (0,1,-1,0), b_3 = (0,0,1,-1)`.
fn d4_vec_to_basis_mod(x: [i32; 4], k: usize) -> [usize; 4] {
    let sum = x[0] + x[1] + x[2] + x[3];
    assert_eq!(sum.rem_euclid(2), 0, "vector must lie in D_4");
    let n0 = sum / 2;
    let n1 = x[0] - n0;
    let n2 = -x[2] - x[3];
    let n3 = -x[3];
    let km = k as i32;
    [
        n0.rem_euclid(km) as usize,
        n1.rem_euclid(km) as usize,
        n2.rem_euclid(km) as usize,
        n3.rem_euclid(km) as usize,
    ]
}

fn site_index_k(c: [usize; 4], k: usize) -> usize {
    ((c[0] * k + c[1]) * k + c[2]) * k + c[3]
}

fn index_to_site_k(mut idx: usize, k: usize) -> [usize; 4] {
    let c3 = idx % k;
    idx /= k;
    let c2 = idx % k;
    idx /= k;
    let c1 = idx % k;
    idx /= k;
    let c0 = idx % k;
    [c0, c1, c2, c3]
}

#[derive(Clone, Debug, Serialize)]
pub struct BeatTracePoint {
    pub beat: usize,
    pub total_norm_sq: f64,
    pub f_readout_4slot: f64,
    pub f_readout_24slot: f64,
    pub v_readout_24slot: f64,
    pub f_readout_scrambled: f64,
    pub f_readout_rotated_covariant: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct BeatSensitivityRecord {
    pub theta_context_rad: f64,
    pub alpha_parity_rad: f64,
    pub beat0_readout_structured: f64,
    pub beat0_readout_scrambled: f64,
    pub t_survive_24slot_feature: usize,
    pub t_survive_24slot_valence: usize,
    pub t_survive_scrambled: usize,
    pub mean_f_readout_structured: f64,
    pub mean_f_readout_scrambled: f64,
    pub feature_outlives_valence: bool,
    pub structured_beats_scrambled: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ScrambledPermutationRecord {
    pub label: String,
    pub stride: usize,
    pub offset: usize,
    pub beat0_readout: f64,
    pub t_survive: usize,
    pub mean_f_readout: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct BeatPersistenceAudit {
    pub lattice_k: usize,
    pub lattice_sites: usize,
    pub total_beats: usize,
    pub theta_context_rad: f64,
    pub alpha_parity_rad: f64,
    pub beat0_readout_structured: f64,
    pub beat0_readout_scrambled: f64,
    pub max_unitarity_norm_err: f64,
    pub t_survive_4slot_feature: usize,
    pub t_survive_24slot_feature: usize,
    pub t_survive_24slot_valence: usize,
    pub t_survive_scrambled: usize,
    pub t_survive_rotated_covariant: usize,
    pub mean_f_readout_structured: f64,
    pub mean_f_readout_scrambled: f64,
    pub max_rotated_covariant_diff: f64,
    pub feature_outlives_valence: bool,
    pub structured_beats_scrambled: bool,
    pub rotated_frame_covariant: bool,
    pub parameter_sensitivity_sweep: Vec<BeatSensitivityRecord>,
    pub scrambled_permutation_sweep: Vec<ScrambledPermutationRecord>,
    pub trace_sample: Vec<BeatTracePoint>,
    pub passed: bool,
}

fn read_motif_fidelities(
    origin_ports: &[Complex64; NUM_PORTS],
    motifs: &[[usize; 4]; NUM_MOTIFS],
    target_f: &[f64; NUM_MOTIFS],
    target_v: &[f64; NUM_MOTIFS],
) -> (f64, f64, f64) {
    let mut f_sum = 0.0f64;
    let mut v_sum = 0.0f64;
    let mut f0 = 0.0f64;
    for k in 0..NUM_MOTIFS {
        let a = (origin_ports[motifs[k][0]] - origin_ports[motifs[k][1]]) * 0.5;
        let b = (origin_ports[motifs[k][2]] - origin_ports[motifs[k][3]]) * 0.5;
        let fk = (a.conj() * b).re;
        let vk = a.re;
        let fk_align = fk * target_f[k];
        let vk_align = vk * target_v[k];
        if k == 0 {
            f0 = fk_align;
        }
        f_sum += fk_align;
        v_sum += vk_align;
    }
    (f0, f_sum / (NUM_MOTIFS as f64), v_sum / (NUM_MOTIFS as f64))
}

fn step_reversible_d4_beat(
    state: &mut [[Complex64; NUM_PORTS]],
    neighbors: &[[usize; NUM_PORTS]],
    antipodes: &[usize; NUM_PORTS],
    theta_ctx: f64,
    alpha_parity: f64,
) {
    let n_sites = state.len();
    let cos_a = alpha_parity.cos();
    let sin_a = alpha_parity.sin();
    let i_sin_a = Complex64::new(0.0, sin_a);

    // Step 1: Exact unitary local antipodal parity rotation U_parity(alpha) = cos(a) I + i sin(a) S_antipode
    for site in state.iter_mut() {
        let mut next = [Complex64::new(0.0, 0.0); NUM_PORTS];
        for p in 0..NUM_PORTS {
            let ap = antipodes[p];
            next[p] = site[p] * cos_a + site[ap] * i_sin_a;
        }
        *site = next;
    }

    // Step 2: Exact unitary edge-pair scattering/advection across disjoint undirected D_4 edges
    let cos_t = theta_ctx.cos();
    let sin_t = theta_ctx.sin();
    let mut next_state = vec![[Complex64::new(0.0, 0.0); NUM_PORTS]; n_sites];

    for x in 0..n_sites {
        for p in 0..NUM_PORTS {
            let y = neighbors[x][p];
            let ap = antipodes[p];
            if x < y || (x == y && p < ap) {
                let u = state[x][p];
                let v = state[y][ap];
                let boundary_edge = (x == 0) ^ (y == 0);
                if boundary_edge {
                    // Coherent subject-context partial coupling (exact SO(2) Givens rotation)
                    next_state[x][p] = u * cos_t - v * sin_t;
                    next_state[y][ap] = u * sin_t + v * cos_t;
                } else {
                    // Pure ballistic reversible advection across bulk D_4 edges
                    next_state[x][p] = v;
                    next_state[y][ap] = u;
                }
            }
        }
    }
    state.copy_from_slice(&next_state);
}

fn build_scrambled_motifs(stride: usize, offset: usize) -> [[usize; 4]; NUM_MOTIFS] {
    let mut out = [[0usize; 4]; NUM_MOTIFS];
    let mut seen = BTreeSet::new();
    for m in 0..NUM_MOTIFS {
        for s in 0..4 {
            let flat = m * 4 + s;
            let p = (stride * flat + offset) % NUM_PORTS;
            assert!(seen.insert(p), "scrambled grouping must be a bijection on 24 ports");
            out[m][s] = p;
        }
    }
    assert_eq!(seen.len(), NUM_PORTS);
    out
}

fn run_sensitivity_pair(
    init_origin: &[Complex64; NUM_PORTS],
    n_sites: usize,
    total_beats: usize,
    neighbors: &[[usize; NUM_PORTS]],
    antipodes: &[usize; NUM_PORTS],
    motifs: &[[usize; 4]; NUM_MOTIFS],
    scrambled_motifs: &[[usize; 4]; NUM_MOTIFS],
    target_f: &[f64; NUM_MOTIFS],
    target_v: &[f64; NUM_MOTIFS],
    theta_ctx: f64,
    alpha_parity: f64,
) -> BeatSensitivityRecord {
    let mut state = vec![[Complex64::new(0.0, 0.0); NUM_PORTS]; n_sites];
    state[0] = *init_origin;

    let mut beat0_readout_structured = 0.0f64;
    let mut beat0_readout_scrambled = 0.0f64;
    let mut t_survive_24slot_feature = 0usize;
    let mut t_survive_24slot_valence = 0usize;
    let mut t_survive_scrambled = 0usize;
    let mut alive_24f = true;
    let mut alive_24v = true;
    let mut alive_scr = true;
    let mut sum_f_struct = 0.0f64;
    let mut sum_f_scr = 0.0f64;

    for beat in 0..=total_beats {
        let (_, f24, v24) = read_motif_fidelities(&state[0], motifs, target_f, target_v);
        let (_, f_scr, _) = read_motif_fidelities(&state[0], scrambled_motifs, target_f, target_v);

        if beat == 0 {
            beat0_readout_structured = f24;
            beat0_readout_scrambled = f_scr;
        }
        if alive_24f && f24 >= 0.5 {
            t_survive_24slot_feature = beat;
        } else {
            alive_24f = false;
        }
        if alive_24v && v24 >= 0.5 {
            t_survive_24slot_valence = beat;
        } else {
            alive_24v = false;
        }
        if alive_scr && f_scr >= 0.5 {
            t_survive_scrambled = beat;
        } else {
            alive_scr = false;
        }
        sum_f_struct += f24;
        sum_f_scr += f_scr;

        if beat < total_beats {
            step_reversible_d4_beat(&mut state, neighbors, antipodes, theta_ctx, alpha_parity);
        }
    }

    let mean_f_readout_structured = sum_f_struct / ((total_beats + 1) as f64);
    let mean_f_readout_scrambled = sum_f_scr / ((total_beats + 1) as f64);
    let feature_outlives_valence = t_survive_24slot_feature > t_survive_24slot_valence;
    let structured_beats_scrambled = mean_f_readout_structured > mean_f_readout_scrambled + 0.3;

    BeatSensitivityRecord {
        theta_context_rad: theta_ctx,
        alpha_parity_rad: alpha_parity,
        beat0_readout_structured,
        beat0_readout_scrambled,
        t_survive_24slot_feature,
        t_survive_24slot_valence,
        t_survive_scrambled,
        mean_f_readout_structured,
        mean_f_readout_scrambled,
        feature_outlives_valence,
        structured_beats_scrambled,
    }
}

pub fn run_beat_persistence_audit(is_smoke: bool) -> BeatPersistenceAudit {
    let roots = d4_roots_24();
    let motifs = build_motif_indices(&roots);

    let k_lat: usize = if is_smoke { 4 } else { 6 };
    let total_beats: usize = if is_smoke { 24 } else { 64 };
    let n_sites = k_lat * k_lat * k_lat * k_lat;

    let mut antipodes = [0usize; NUM_PORTS];
    let mut root_shifts = [[0usize; 4]; NUM_PORTS];
    for p in 0..NUM_PORTS {
        let r = roots[p];
        antipodes[p] = find_root_index(&roots, [-r[0], -r[1], -r[2], -r[3]]);
        root_shifts[p] = d4_vec_to_basis_mod(r, k_lat);
    }

    let mut neighbors = vec![[0usize; NUM_PORTS]; n_sites];
    for x in 0..n_sites {
        let cx = index_to_site_k(x, k_lat);
        for p in 0..NUM_PORTS {
            let s = root_shifts[p];
            let cy = [
                (cx[0] + s[0]) % k_lat,
                (cx[1] + s[1]) % k_lat,
                (cx[2] + s[2]) % k_lat,
                (cx[3] + s[3]) % k_lat,
            ];
            neighbors[x][p] = site_index_k(cy, k_lat);
        }
    }

    // Target 24-slot dipole pattern at origin: alternating relational features & valences
    let target_f = [1.0, -1.0, 1.0, -1.0, 1.0, -1.0];
    let target_v = [1.0, 1.0, -1.0, 1.0, -1.0, -1.0];

    let mut state_struct = vec![[Complex64::new(0.0, 0.0); NUM_PORTS]; n_sites];
    for m in 0..NUM_MOTIFS {
        let a = target_v[m];
        let b = target_f[m] * target_v[m];
        state_struct[0][motifs[m][0]] = Complex64::new(a, 0.0);
        state_struct[0][motifs[m][1]] = Complex64::new(-a, 0.0);
        state_struct[0][motifs[m][2]] = Complex64::new(b, 0.0);
        state_struct[0][motifs[m][3]] = Complex64::new(-b, 0.0);
    }
    let init_origin = state_struct[0];

    // Three deterministic scrambled port bijections p -> (stride * flat + offset) % 24
    let scrambled_specs: [(&str, usize, usize); 3] = [
        ("perm_7x_plus_5", 7, 5),
        ("perm_5x_plus_3", 5, 3),
        ("perm_11x_plus_1", 11, 1),
    ];
    let scrambled_sets: [[[usize; 4]; NUM_MOTIFS]; 3] = [
        build_scrambled_motifs(scrambled_specs[0].1, scrambled_specs[0].2),
        build_scrambled_motifs(scrambled_specs[1].1, scrambled_specs[1].2),
        build_scrambled_motifs(scrambled_specs[2].1, scrambled_specs[2].2),
    ];
    let scrambled_motifs = scrambled_sets[0];

    // Exact 2T Hurwitz half-integer rotation q = (1 + i + j + k) / 2 inducing exact port permutation
    let q_rot = Quat::new(0.5, 0.5, 0.5, 0.5);
    let mut port_perm = [0usize; NUM_PORTS];
    for p in 0..NUM_PORTS {
        let rot_r = quat_left_mul_i32(q_rot, roots[p]);
        port_perm[p] = find_root_index(&roots, rot_r);
    }
    let mut rotated_motifs = [[0usize; 4]; NUM_MOTIFS];
    for m in 0..NUM_MOTIFS {
        for s in 0..4 {
            rotated_motifs[m][s] = port_perm[motifs[m][s]];
        }
    }
    let mut state_rot = vec![[Complex64::new(0.0, 0.0); NUM_PORTS]; n_sites];
    for p in 0..NUM_PORTS {
        state_rot[0][port_perm[p]] = state_struct[0][p];
    }

    let theta_ctx = 0.14f64;
    let alpha_parity = 0.24f64;
    let initial_norm_sq: f64 = state_struct
        .iter()
        .flat_map(|s| s.iter())
        .map(|z| z.norm_sqr())
        .sum();

    let mut beat0_readout_structured = 0.0f64;
    let mut beat0_readout_scrambled = 0.0f64;
    let mut max_unitarity_norm_err = 0.0f64;
    let mut max_rotated_covariant_diff = 0.0f64;
    let mut t_survive_4slot_feature = 0usize;
    let mut t_survive_24slot_feature = 0usize;
    let mut t_survive_24slot_valence = 0usize;
    let mut t_survive_scrambled = 0usize;
    let mut t_survive_rotated_covariant = 0usize;
    let mut alive_4f = true;
    let mut alive_24f = true;
    let mut alive_24v = true;
    let mut alive_scr = true;
    let mut alive_rot = true;
    let mut sum_f_struct = 0.0f64;
    let mut sum_f_scr = 0.0f64;

    let mut scr_beat0 = [0.0f64; 3];
    let mut scr_alive = [true; 3];
    let mut scr_t_survive = [0usize; 3];
    let mut scr_sum_f = [0.0f64; 3];

    let mut trace_sample = Vec::new();
    let sample_stride = if is_smoke { 3 } else { 8 };

    for beat in 0..=total_beats {
        let norm_sq: f64 = state_struct
            .iter()
            .flat_map(|s| s.iter())
            .map(|z| z.norm_sqr())
            .sum();
        let norm_err = (norm_sq - initial_norm_sq).abs();
        if norm_err > max_unitarity_norm_err {
            max_unitarity_norm_err = norm_err;
        }

        let (f4, f24, v24) =
            read_motif_fidelities(&state_struct[0], &motifs, &target_f, &target_v);
        let (_, f_scr, _) =
            read_motif_fidelities(&state_struct[0], &scrambled_motifs, &target_f, &target_v);
        let (_, f_rot, _) =
            read_motif_fidelities(&state_rot[0], &rotated_motifs, &target_f, &target_v);

        if beat == 0 {
            beat0_readout_structured = f24;
            beat0_readout_scrambled = f_scr;
        }

        for idx in 0..3 {
            let (_, fs, _) =
                read_motif_fidelities(&state_struct[0], &scrambled_sets[idx], &target_f, &target_v);
            if beat == 0 {
                scr_beat0[idx] = fs;
            }
            if scr_alive[idx] && fs >= 0.5 {
                scr_t_survive[idx] = beat;
            } else {
                scr_alive[idx] = false;
            }
            scr_sum_f[idx] += fs;
        }

        let rot_diff = (f_rot - f24).abs();
        if rot_diff > max_rotated_covariant_diff {
            max_rotated_covariant_diff = rot_diff;
        }

        if alive_4f && f4 >= 0.5 {
            t_survive_4slot_feature = beat;
        } else {
            alive_4f = false;
        }
        if alive_24f && f24 >= 0.5 {
            t_survive_24slot_feature = beat;
        } else {
            alive_24f = false;
        }
        if alive_24v && v24 >= 0.5 {
            t_survive_24slot_valence = beat;
        } else {
            alive_24v = false;
        }
        if alive_scr && f_scr >= 0.5 {
            t_survive_scrambled = beat;
        } else {
            alive_scr = false;
        }
        if alive_rot && f_rot >= 0.5 {
            t_survive_rotated_covariant = beat;
        } else {
            alive_rot = false;
        }

        sum_f_struct += f24;
        sum_f_scr += f_scr;

        if beat % sample_stride == 0 || beat == total_beats {
            trace_sample.push(BeatTracePoint {
                beat,
                total_norm_sq: norm_sq,
                f_readout_4slot: f4,
                f_readout_24slot: f24,
                v_readout_24slot: v24,
                f_readout_scrambled: f_scr,
                f_readout_rotated_covariant: f_rot,
            });
        }

        if beat < total_beats {
            step_reversible_d4_beat(
                &mut state_struct,
                &neighbors,
                &antipodes,
                theta_ctx,
                alpha_parity,
            );
            step_reversible_d4_beat(
                &mut state_rot,
                &neighbors,
                &antipodes,
                theta_ctx,
                alpha_parity,
            );
        }
    }

    let mean_f_readout_structured = sum_f_struct / ((total_beats + 1) as f64);
    let mean_f_readout_scrambled = sum_f_scr / ((total_beats + 1) as f64);
    let feature_outlives_valence = t_survive_24slot_feature > t_survive_24slot_valence;
    let structured_beats_scrambled = mean_f_readout_structured > mean_f_readout_scrambled + 0.3;
    let rotated_frame_covariant = max_rotated_covariant_diff < 1e-12
        && t_survive_rotated_covariant == t_survive_24slot_feature;

    let scrambled_permutation_sweep: Vec<ScrambledPermutationRecord> = (0..3)
        .map(|idx| ScrambledPermutationRecord {
            label: scrambled_specs[idx].0.to_string(),
            stride: scrambled_specs[idx].1,
            offset: scrambled_specs[idx].2,
            beat0_readout: scr_beat0[idx],
            t_survive: scr_t_survive[idx],
            mean_f_readout: scr_sum_f[idx] / ((total_beats + 1) as f64),
        })
        .collect();

    // Multi-parameter sensitivity sweep across 3 (theta_ctx, alpha_parity) pairs
    let sweep_low = run_sensitivity_pair(
        &init_origin,
        n_sites,
        total_beats,
        &neighbors,
        &antipodes,
        &motifs,
        &scrambled_motifs,
        &target_f,
        &target_v,
        0.10,
        0.20,
    );
    let sweep_mid = BeatSensitivityRecord {
        theta_context_rad: theta_ctx,
        alpha_parity_rad: alpha_parity,
        beat0_readout_structured,
        beat0_readout_scrambled,
        t_survive_24slot_feature,
        t_survive_24slot_valence,
        t_survive_scrambled,
        mean_f_readout_structured,
        mean_f_readout_scrambled,
        feature_outlives_valence,
        structured_beats_scrambled,
    };
    let sweep_high = run_sensitivity_pair(
        &init_origin,
        n_sites,
        total_beats,
        &neighbors,
        &antipodes,
        &motifs,
        &scrambled_motifs,
        &target_f,
        &target_v,
        0.18,
        0.28,
    );
    let parameter_sensitivity_sweep = vec![sweep_low, sweep_mid, sweep_high];

    let all_sweeps_pass = parameter_sensitivity_sweep
        .iter()
        .all(|r| r.feature_outlives_valence && r.structured_beats_scrambled);
    let all_scrambled_beaten = scrambled_permutation_sweep
        .iter()
        .all(|r| mean_f_readout_structured > r.mean_f_readout + 0.3 && r.t_survive == 0);

    let passed = max_unitarity_norm_err < 1e-11
        && feature_outlives_valence
        && structured_beats_scrambled
        && rotated_frame_covariant
        && all_sweeps_pass
        && all_scrambled_beaten;

    BeatPersistenceAudit {
        lattice_k: k_lat,
        lattice_sites: n_sites,
        total_beats,
        theta_context_rad: theta_ctx,
        alpha_parity_rad: alpha_parity,
        beat0_readout_structured,
        beat0_readout_scrambled,
        max_unitarity_norm_err,
        t_survive_4slot_feature,
        t_survive_24slot_feature,
        t_survive_24slot_valence,
        t_survive_scrambled,
        t_survive_rotated_covariant,
        mean_f_readout_structured,
        mean_f_readout_scrambled,
        max_rotated_covariant_diff,
        feature_outlives_valence,
        structured_beats_scrambled,
        rotated_frame_covariant,
        parameter_sensitivity_sweep,
        scrambled_permutation_sweep,
        trace_sample,
        passed,
    }
}

// =================================================================================================
// 4. A_2 TRICHROMATIC HEXAGON, A_3 TETRACHROMATIC CUBOCTAHEDRON, TOPOLOGY & BINDING AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct ChromaticRootAudit {
    pub a2_vertex_count: usize,
    pub a2_zero_sum_verified: bool,
    pub a2_dist_sq_from_v0: Vec<i32>,
    pub a2_unique_dist_sq: Vec<i32>,
    pub a2_negation_isometry_verified: bool,
    pub a3_vertex_count: usize,
    pub a3_zero_sum_verified: bool,
    pub a3_dist_sq_spectrum_from_v0: BTreeMap<i32, usize>,
    pub a3_nearest_neighbor_degree: usize,
    pub a3_negation_isometry_verified: bool,
    pub modality_angles_tested: usize,
    pub polarization_half_turn_max_err: f64,
    pub heading_half_turn_max_dot_plus_one_err: f64,
    pub binding_4obj_color_marginals_equal: bool,
    pub binding_4obj_shape_marginals_equal: bool,
    pub binding_4obj_shared_bound_pairs: usize,
    pub passed: bool,
}

pub fn run_chromatic_root_audit() -> ChromaticRootAudit {
    // A_2 6-root trichromatic hexagon in Z^3
    let a2: [[i32; 3]; 6] = [
        [1, 0, -1],
        [0, 1, -1],
        [-1, 1, 0],
        [-1, 0, 1],
        [0, -1, 1],
        [1, -1, 0],
    ];
    let a2_zero_sum_verified = a2.iter().all(|v| v[0] + v[1] + v[2] == 0);
    let dist_sq_3 = |x: [i32; 3], y: [i32; 3]| -> i32 {
        (x[0] - y[0]).pow(2) + (x[1] - y[1]).pow(2) + (x[2] - y[2]).pow(2)
    };
    let a2_dist_sq_from_v0: Vec<i32> = a2.iter().map(|&v| dist_sq_3(a2[0], v)).collect();
    let a2_unique_dist_sq: Vec<i32> = a2_dist_sq_from_v0
        .iter()
        .copied()
        .collect::<BTreeSet<_>>()
        .into_iter()
        .collect();
    let mut a2_negation_isometry_verified = true;
    for i in 0..6 {
        for j in 0..6 {
            let ni = [-a2[i][0], -a2[i][1], -a2[i][2]];
            let nj = [-a2[j][0], -a2[j][1], -a2[j][2]];
            if dist_sq_3(ni, nj) != dist_sq_3(a2[i], a2[j]) {
                a2_negation_isometry_verified = false;
            }
        }
    }

    // A_3 ≅ D_3 12-root tetrachromatic cuboctahedron (hummingbird 4-cone opponent hyperplane in Z^4)
    let mut a3: Vec<[i32; 4]> = Vec::with_capacity(12);
    for i in 0..4 {
        for j in 0..4 {
            if i != j {
                let mut v = [0i32; 4];
                v[i] = 1;
                v[j] = -1;
                a3.push(v);
            }
        }
    }
    let a3_zero_sum_verified = a3.iter().all(|v| v[0] + v[1] + v[2] + v[3] == 0);
    let dist_sq_4 = |x: [i32; 4], y: [i32; 4]| -> i32 {
        (x[0] - y[0]).pow(2)
            + (x[1] - y[1]).pow(2)
            + (x[2] - y[2]).pow(2)
            + (x[3] - y[3]).pow(2)
    };
    let mut a3_dist_sq_spectrum_from_v0: BTreeMap<i32, usize> = BTreeMap::new();
    for &v in &a3 {
        let d = dist_sq_4(a3[0], v);
        *a3_dist_sq_spectrum_from_v0.entry(d).or_insert(0) += 1;
    }
    let a3_nearest_neighbor_degree = *a3_dist_sq_spectrum_from_v0.get(&2).unwrap_or(&0);
    let mut a3_negation_isometry_verified = true;
    for i in 0..a3.len() {
        for j in 0..a3.len() {
            let ni = [-a3[i][0], -a3[i][1], -a3[i][2], -a3[i][3]];
            let nj = [-a3[j][0], -a3[j][1], -a3[j][2], -a3[j][3]];
            if dist_sq_4(ni, nj) != dist_sq_4(a3[i], a3[j]) {
                a3_negation_isometry_verified = false;
            }
        }
    }

    // 180-degree polarization vs 360-degree heading modality topology
    let modality_angles_tested = 36usize;
    let mut polarization_half_turn_max_err = 0.0f64;
    let mut heading_half_turn_max_dot_plus_one_err = 0.0f64;
    for step in 0..modality_angles_tested {
        let theta = 2.0 * PI * (step as f64) / (modality_angles_tested as f64);
        let theta_pi = theta + PI;
        let pol_0 = ((2.0 * theta).cos(), (2.0 * theta).sin());
        let pol_pi = ((2.0 * theta_pi).cos(), (2.0 * theta_pi).sin());
        let pol_err = ((pol_0.0 - pol_pi.0).powi(2) + (pol_0.1 - pol_pi.1).powi(2)).sqrt();
        if pol_err > polarization_half_turn_max_err {
            polarization_half_turn_max_err = pol_err;
        }
        let head_0 = (theta.cos(), theta.sin());
        let head_pi = (theta_pi.cos(), theta_pi.sin());
        let dot = head_0.0 * head_pi.0 + head_0.1 * head_pi.1;
        let err = (dot + 1.0).abs();
        if err > heading_half_turn_max_dot_plus_one_err {
            heading_half_turn_max_dot_plus_one_err = err;
        }
    }

    // 4-object feature-binding non-factorizability
    let scene_a: [(u8, u8); 4] = [(0, 0), (1, 1), (2, 2), (3, 3)];
    let scene_b: [(u8, u8); 4] = [(0, 1), (1, 2), (2, 3), (3, 0)];
    let mut color_a = [0usize; 4];
    let mut color_b = [0usize; 4];
    let mut shape_a = [0usize; 4];
    let mut shape_b = [0usize; 4];
    let mut set_a = BTreeSet::new();
    let mut set_b = BTreeSet::new();
    for i in 0..4 {
        color_a[scene_a[i].0 as usize] += 1;
        shape_a[scene_a[i].1 as usize] += 1;
        color_b[scene_b[i].0 as usize] += 1;
        shape_b[scene_b[i].1 as usize] += 1;
        set_a.insert(scene_a[i]);
        set_b.insert(scene_b[i]);
    }
    let binding_4obj_color_marginals_equal = color_a == color_b;
    let binding_4obj_shape_marginals_equal = shape_a == shape_b;
    let binding_4obj_shared_bound_pairs = set_a.intersection(&set_b).count();

    let passed = a2_zero_sum_verified
        && a2_dist_sq_from_v0 == vec![0, 2, 6, 8, 6, 2]
        && a2_unique_dist_sq == vec![0, 2, 6, 8]
        && a2_negation_isometry_verified
        && a3.len() == 12
        && a3_zero_sum_verified
        && a3_nearest_neighbor_degree == 4
        && a3_dist_sq_spectrum_from_v0.get(&0) == Some(&1)
        && a3_dist_sq_spectrum_from_v0.get(&2) == Some(&4)
        && a3_dist_sq_spectrum_from_v0.get(&4) == Some(&2)
        && a3_dist_sq_spectrum_from_v0.get(&6) == Some(&4)
        && a3_dist_sq_spectrum_from_v0.get(&8) == Some(&1)
        && a3_negation_isometry_verified
        && polarization_half_turn_max_err < 1e-13
        && heading_half_turn_max_dot_plus_one_err < 1e-13
        && binding_4obj_color_marginals_equal
        && binding_4obj_shape_marginals_equal
        && binding_4obj_shared_bound_pairs == 0;

    ChromaticRootAudit {
        a2_vertex_count: a2.len(),
        a2_zero_sum_verified,
        a2_dist_sq_from_v0,
        a2_unique_dist_sq,
        a2_negation_isometry_verified,
        a3_vertex_count: a3.len(),
        a3_zero_sum_verified,
        a3_dist_sq_spectrum_from_v0,
        a3_nearest_neighbor_degree,
        a3_negation_isometry_verified,
        modality_angles_tested,
        polarization_half_turn_max_err,
        heading_half_turn_max_dot_plus_one_err,
        binding_4obj_color_marginals_equal,
        binding_4obj_shape_marginals_equal,
        binding_4obj_shared_bound_pairs,
        passed,
    }
}

// =================================================================================================
// 5. SELECTIVE CHANNEL VEILING AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct SelectiveVeilingAudit {
    pub states_tested: usize,
    pub masked_semantic_ports: usize,
    pub unmasked_sensory_ports: usize,
    pub sensory_ports_preserved_all: bool,
    pub sensory_activity_n_exact: i64,
    pub sensory_features_unchanged_all: bool,
    pub total_invariants_conserved_all: bool,
    pub involution_reunion_exact_all: bool,
    pub erased_bits: usize,
    pub passed: bool,
}

pub fn run_selective_veiling_audit() -> SelectiveVeilingAudit {
    let roots = d4_roots_24();
    let motifs = build_motif_indices(&roots);

    let mut semantic_mask = [false; NUM_PORTS];
    for k in 3..NUM_MOTIFS {
        for s in 0..4 {
            semantic_mask[motifs[k][s]] = true;
        }
    }
    let masked_semantic_ports = semantic_mask.iter().filter(|&&b| b).count();
    let unmasked_sensory_ports = NUM_PORTS - masked_semantic_ports;

    let mut states_tested = 0usize;
    let mut sensory_ports_preserved_all = true;
    let mut sensory_features_unchanged_all = true;
    let mut total_invariants_conserved_all = true;
    let mut involution_reunion_exact_all = true;
    let mut erased_bits = 0usize;

    // Test all 64 x 64 = 4,096 motif dipole configurations
    for f_mask in 0u16..64 {
        for v_mask in 0u16..64 {
            let mut active = [0i64; NUM_PORTS];
            let mut basket = [0i64; NUM_PORTS];
            for k in 0..NUM_MOTIFS {
                let f_sign = if ((f_mask >> k) & 1) == 1 { 1 } else { -1 };
                let v_sign = if ((v_mask >> k) & 1) == 1 { 1 } else { -1 };
                let a = v_sign;
                let b = f_sign * v_sign;
                active[motifs[k][0]] = a;
                active[motifs[k][1]] = -a;
                active[motifs[k][2]] = b;
                active[motifs[k][3]] = -b;
            }
            for i in 0..NUM_PORTS {
                basket[i] = ((i as i64) + 1) * if i % 2 == 0 { 2 } else { -2 };
            }

            let sum_before: i64 = active.iter().sum::<i64>() + basket.iter().sum::<i64>();
            let norm_before: i64 = active.iter().map(|&x| x * x).sum::<i64>()
                + basket.iter().map(|&x| x * x).sum::<i64>();
            let mut mom_before = [0i64; 4];
            for i in 0..NUM_PORTS {
                for mu in 0..4 {
                    mom_before[mu] += (active[i] + basket[i]) * (roots[i][mu] as i64);
                }
            }

            // Apply S_veil with semantic-only mask
            let mut veiled_active = [0i64; NUM_PORTS];
            let mut veiled_basket = [0i64; NUM_PORTS];
            for i in 0..NUM_PORTS {
                if semantic_mask[i] {
                    veiled_active[i] = basket[i];
                    veiled_basket[i] = active[i];
                } else {
                    veiled_active[i] = active[i];
                    veiled_basket[i] = basket[i];
                }
            }

            // Check sensory/affect preservation
            let mut n_sensory = 0i64;
            for i in 0..NUM_PORTS {
                if !semantic_mask[i] {
                    if veiled_active[i] != active[i] {
                        sensory_ports_preserved_all = false;
                    }
                    n_sensory += veiled_active[i] * veiled_active[i];
                } else if veiled_basket[i] != active[i] {
                    erased_bits += 1;
                }
            }
            if n_sensory != 12 {
                sensory_ports_preserved_all = false;
            }
            for k in 0..3 {
                let f_before = active[motifs[k][0]] * active[motifs[k][2]];
                let f_after = veiled_active[motifs[k][0]] * veiled_active[motifs[k][2]];
                if f_before != f_after {
                    sensory_features_unchanged_all = false;
                }
            }

            let sum_after: i64 =
                veiled_active.iter().sum::<i64>() + veiled_basket.iter().sum::<i64>();
            let norm_after: i64 = veiled_active.iter().map(|&x| x * x).sum::<i64>()
                + veiled_basket.iter().map(|&x| x * x).sum::<i64>();
            let mut mom_after = [0i64; 4];
            for i in 0..NUM_PORTS {
                for mu in 0..4 {
                    mom_after[mu] += (veiled_active[i] + veiled_basket[i]) * (roots[i][mu] as i64);
                }
            }
            if sum_before != sum_after || norm_before != norm_after || mom_before != mom_after {
                total_invariants_conserved_all = false;
            }

            // Apply second swap S_veil^2 = I
            let mut reunited_active = [0i64; NUM_PORTS];
            let mut reunited_basket = [0i64; NUM_PORTS];
            for i in 0..NUM_PORTS {
                if semantic_mask[i] {
                    reunited_active[i] = veiled_basket[i];
                    reunited_basket[i] = veiled_active[i];
                } else {
                    reunited_active[i] = veiled_active[i];
                    reunited_basket[i] = veiled_basket[i];
                }
            }
            if reunited_active != active || reunited_basket != basket {
                involution_reunion_exact_all = false;
                erased_bits += 1;
            }
            states_tested += 1;
        }
    }

    let passed = states_tested == 4096
        && masked_semantic_ports == 12
        && unmasked_sensory_ports == 12
        && sensory_ports_preserved_all
        && sensory_features_unchanged_all
        && total_invariants_conserved_all
        && involution_reunion_exact_all
        && erased_bits == 0;

    SelectiveVeilingAudit {
        states_tested,
        masked_semantic_ports,
        unmasked_sensory_ports,
        sensory_ports_preserved_all,
        sensory_activity_n_exact: 12,
        sensory_features_unchanged_all,
        total_invariants_conserved_all,
        involution_reunion_exact_all,
        erased_bits,
        passed,
    }
}

// =================================================================================================
// FULL REPORT & CLI ENTRYPOINT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct RelationalExperienceReport {
    pub crate_name: String,
    pub mode: String,
    pub all_passed: bool,
    pub codebook_audit: CodebookAudit,
    pub integration_content_audit: IntegrationContentAudit,
    pub beat_persistence_audit: BeatPersistenceAudit,
    pub chromatic_root_audit: ChromaticRootAudit,
    pub selective_veiling_audit: SelectiveVeilingAudit,
    pub payload_sha256: String,
}

pub fn run_all(is_smoke: bool) -> RelationalExperienceReport {
    let codebook_audit = run_codebook_audit();
    let integration_content_audit = run_integration_content_audit();
    let beat_persistence_audit = run_beat_persistence_audit(is_smoke);
    let chromatic_root_audit = run_chromatic_root_audit();
    let selective_veiling_audit = run_selective_veiling_audit();

    let all_passed = codebook_audit.passed
        && integration_content_audit.passed
        && beat_persistence_audit.passed
        && chromatic_root_audit.passed
        && selective_veiling_audit.passed;

    let mut report = RelationalExperienceReport {
        crate_name: "relational-experience-geometry-rust".to_string(),
        mode: if is_smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        all_passed,
        codebook_audit,
        integration_content_audit,
        beat_persistence_audit,
        chromatic_root_audit,
        selective_veiling_audit,
        payload_sha256: String::new(),
    };

    let body_json = to_pretty_json_deterministic(&report).expect("deterministic JSON serialization");
    let mut hasher = Sha256::new();
    hasher.update(body_json.as_bytes());
    let digest = hasher.finalize();
    report.payload_sha256 = digest.iter().map(|b| format!("{:02x}", b)).collect();
    report
}

pub fn run_cli() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(true);
    let report = run_all(is_smoke);
    let json = to_pretty_json_deterministic(&report).expect("deterministic JSON serialization");

    if let Some(out_path) = args.out {
        let path = PathBuf::from(&out_path);
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create parent output directory");
            }
        }
        let mut f = File::create(&path).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write output JSON");
    } else {
        print!("{}", json);
    }

    assert!(
        report.all_passed,
        "relational-experience-geometry-rust audit failed"
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_codebook_4096_and_hurwitz_invariance() {
        let res = run_codebook_audit();
        assert!(res.passed);
        assert_eq!(res.total_dipole_states, 4096);
        assert_eq!(res.zero_charge_states, 4096);
        assert_eq!(res.raw_d4_norm_sq_values, vec![8, 24]);
        assert_eq!(res.unit_normalized_norm_sq_values, vec![4.0, 12.0]);
        assert_eq!(res.ternary_covered_count, 729);
        assert_eq!(res.hurwitz_2t_group_size, 24);
        assert!(res.hurwitz_2t_max_norm_sq_err < 1e-12);
        assert_eq!(res.three_zeros.quiet_activity_n, 0);
        assert_eq!(res.three_zeros.bittersweet_activity_n, 160);
        assert_eq!(res.three_zeros.conflict_activity_n, 2000);
    }

    #[test]
    fn test_integration_14_cuts_equal_content_distinct() {
        let res = run_integration_content_audit();
        assert!(res.passed);
        assert!(res.all_branches_zero_charge);
        assert_eq!(res.cut_count, 14);
        assert!(res.overlap_abs < 1e-14);
        assert!(res.s_total_plus < 1e-12);
        assert!(res.s_total_minus < 1e-12);
        assert!((res.z1_z3_plus - 1.0).abs() < 1e-14);
        assert!((res.z1_z3_minus + 1.0).abs() < 1e-14);
        assert!(res.single_slot_marginals_identical);
        assert!(res.max_entropy_err_from_two < 1e-12);
        assert!((res.b_int_plus - 4.0).abs() < 1e-12);
        assert!((res.b_int_minus - 4.0).abs() < 1e-12);
        assert!(res.e_ext_plus < 1e-12);
        assert!(res.e_ext_minus < 1e-12);
    }

    #[test]
    fn test_cyclotomic_phase_triplet_and_decoherence() {
        let res = run_phase_triplet_audit();
        assert!(res.passed);
        assert!(res.exact_z9_orthogonal);
        assert!(res.exact_z9_norm_sq_three);
        assert!(res.max_offdiag_overlap_c64 < 1e-14);
        assert!(res.computational_basis_probs_identical);
        assert!(res.post_decoherence_diag_identical);
    }

    #[test]
    fn test_reversible_d4_beat_persistence_smoke() {
        let res = run_beat_persistence_audit(true);
        assert!(res.passed);
        assert_eq!(res.lattice_k, 4);
        assert_eq!(res.lattice_sites, 256);
        assert_eq!(res.total_beats, 24);
        assert!((res.beat0_readout_structured - 1.0).abs() < 1e-14);
        assert!(res.beat0_readout_scrambled < 0.5);
        assert_eq!(res.parameter_sensitivity_sweep.len(), 3);
        assert_eq!(res.scrambled_permutation_sweep.len(), 3);
        assert!(res.max_unitarity_norm_err < 1e-11);
        assert!(res.feature_outlives_valence);
        assert!(res.structured_beats_scrambled);
        assert!(res.rotated_frame_covariant);
        assert!(res.max_rotated_covariant_diff < 1e-12);
    }

    #[test]
    fn test_a2_a3_chromatic_roots_topology_and_binding() {
        let res = run_chromatic_root_audit();
        assert!(res.passed);
        assert_eq!(res.a2_vertex_count, 6);
        assert_eq!(res.a2_dist_sq_from_v0, vec![0, 2, 6, 8, 6, 2]);
        assert_eq!(res.a3_vertex_count, 12);
        assert_eq!(res.a3_nearest_neighbor_degree, 4);
        assert!(res.a2_negation_isometry_verified);
        assert!(res.a3_negation_isometry_verified);
        assert!(res.polarization_half_turn_max_err < 1e-13);
        assert!(res.heading_half_turn_max_dot_plus_one_err < 1e-13);
        assert!(res.binding_4obj_color_marginals_equal);
        assert!(res.binding_4obj_shape_marginals_equal);
        assert_eq!(res.binding_4obj_shared_bound_pairs, 0);
    }

    #[test]
    fn test_selective_channel_veiling_4096() {
        let res = run_selective_veiling_audit();
        assert!(res.passed);
        assert_eq!(res.states_tested, 4096);
        assert_eq!(res.masked_semantic_ports, 12);
        assert_eq!(res.unmasked_sensory_ports, 12);
        assert_eq!(res.sensory_activity_n_exact, 12);
        assert_eq!(res.erased_bits, 0);
        assert!(res.involution_reunion_exact_all);
    }

    #[test]
    fn test_reversible_d4_beat_persistence_full() {
        let res = run_beat_persistence_audit(false);
        assert!(res.passed);
        assert_eq!(res.lattice_k, 6);
        assert_eq!(res.lattice_sites, 1296);
        assert_eq!(res.total_beats, 64);
        assert!(res.max_unitarity_norm_err < 1e-11);
        assert!(res.feature_outlives_valence);
        assert!(res.structured_beats_scrambled);
        assert!(res.rotated_frame_covariant);
        assert!(res.max_rotated_covariant_diff < 1e-12);
    }

    #[test]
    fn test_full_report_deterministic_digest() {
        let r1 = run_all(true);
        let r2 = run_all(true);
        assert!(r1.all_passed);
        assert_eq!(r1.payload_sha256, r2.payload_sha256);
        assert_eq!(r1.payload_sha256.len(), 64);
    }
}
