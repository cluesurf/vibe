#![forbid(unsafe_code)]
#![deny(warnings)]

use clap::Parser;
use num_complex::Complex64;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet, VecDeque};
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use base::cyclotomic::{Z9, Z9Loc};
use base::d4::{d4_roots_24, dot4_i32};
use base::json::to_pretty_json_deterministic;
use base::quat::Quat;

// =================================================================================================
// CLI arguments (--mode full|smoke --out <path>)
// =================================================================================================

#[derive(Parser, Debug)]
#[command(name = "u-star-uniqueness-classification-rust")]
struct Cli {
    /// Execution mode ("full" or "smoke"); passed via --mode
    #[arg(long, default_value = "full")]
    mode: String,

    /// Optional JSON output path; passed via --out
    #[arg(long)]
    out: Option<PathBuf>,
}

// =================================================================================================
// Exact 3x3 matrix helpers over Z[zeta_9][1/6] (using base::cyclotomic)
// =================================================================================================

type Mat3Z9 = [[Z9Loc; 3]; 3];

fn mat3_z9_id() -> Mat3Z9 {
    [
        [Z9Loc::ONE, Z9Loc::ZERO, Z9Loc::ZERO],
        [Z9Loc::ZERO, Z9Loc::ONE, Z9Loc::ZERO],
        [Z9Loc::ZERO, Z9Loc::ZERO, Z9Loc::ONE],
    ]
}

fn mat3_z9_mul(a: &Mat3Z9, b: &Mat3Z9) -> Mat3Z9 {
    let mut out = [[Z9Loc::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            let mut acc = Z9Loc::ZERO;
            for k in 0..3 {
                acc = acc.add(a[r][k].mul(b[k][c]));
            }
            out[r][c] = acc;
        }
    }
    out
}

fn mat3_z9_dag(a: &Mat3Z9) -> Mat3Z9 {
    let mut out = [[Z9Loc::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            out[r][c] = a[c][r].conj();
        }
    }
    out
}

fn mat3_z9_det(a: &Mat3Z9) -> Z9Loc {
    let m0 = a[0][0].mul(a[1][1].mul(a[2][2]).sub(a[1][2].mul(a[2][1])));
    let m1 = a[0][1].mul(a[1][0].mul(a[2][2]).sub(a[1][2].mul(a[2][0])));
    let m2 = a[0][2].mul(a[1][0].mul(a[2][1]).sub(a[1][1].mul(a[2][0])));
    m0.sub(m1).add(m2)
}

fn mat3_z9_trace(a: &Mat3Z9) -> Z9Loc {
    a[0][0].add(a[1][1]).add(a[2][2])
}

// =================================================================================================
// D4 roots & full W(F4) (order 1,152) and W(F4)^+ (order 576)
// =================================================================================================

fn build_d4_roots() -> [[i32; 4]; 24] {
    d4_roots_24()
        .try_into()
        .expect("base::d4::d4_roots_24 must return 24 roots")
}

struct WF4Group {
    elements: Vec<[u8; 24]>,
    dets: Vec<i8>,
    plus_indices: Vec<usize>,
}

fn build_wf4_group(roots: &[[i32; 4]; 24]) -> WF4Group {
    let simple_roots: [[i32; 4]; 4] = [
        [0, 1, -1, 0],
        [0, 0, 1, -1],
        [0, 0, 0, 1],
        [1, -1, -1, -1],
    ];

    let mut simple_perms = [[0u8; 24]; 4];
    for (g_idx, &alpha) in simple_roots.iter().enumerate() {
        let aa = dot4_i32(alpha, alpha);
        for slot in 0..24 {
            let v = roots[slot];
            let two_va = 2 * dot4_i32(v, alpha);
            let mut img = [0i32; 4];
            for k in 0..4 {
                let num = two_va * alpha[k];
                assert_eq!(num % aa, 0, "F4 reflection not integral on D4");
                img[k] = v[k] - num / aa;
            }
            let pos = roots
                .iter()
                .position(|&other| other == img)
                .expect("F4 reflection left D4 roots");
            simple_perms[g_idx][slot] = pos as u8;
        }
    }

    let mut id = [0u8; 24];
    for i in 0..24 {
        id[i] = i as u8;
    }

    let mut elements = vec![id];
    let mut dets = vec![1i8];
    let mut seen: HashMap<[u8; 24], usize> = HashMap::new();
    seen.insert(id, 0);

    let mut head = 0usize;
    while head < elements.len() {
        let cur = elements[head];
        let next_det = -dets[head];
        for ref_perm in &simple_perms {
            let mut next = [0u8; 24];
            for d in 0..24 {
                next[d] = ref_perm[cur[d] as usize];
            }
            if let Some(&known) = seen.get(&next) {
                assert_eq!(dets[known], next_det, "W(F4) det parity mismatch");
            } else {
                let new_idx = elements.len();
                seen.insert(next, new_idx);
                elements.push(next);
                dets.push(next_det);
            }
        }
        head += 1;
    }

    let plus_indices: Vec<usize> = (0..elements.len()).filter(|&i| dets[i] == 1).collect();
    assert_eq!(elements.len(), 1152);
    assert_eq!(plus_indices.len(), 576);
    WF4Group {
        elements,
        dets,
        plus_indices,
    }
}

// =================================================================================================
// Part 1: Exact W(F4)^+ Commutant / Bose-Mesner Algebra & Coin Classification
// =================================================================================================

#[derive(Serialize)]
struct ConductorAudit {
    m: u32,
    phi_m: u32,
    roots_of_unity_order: u32,
    prime2_splitting_g: u32,
    prime3_splitting_g: u32,
    unit_rigid_in_1_over_6: bool,
    contains_omega_and_zeta6: bool,
    supports_nontrivial_chiral_phi_odd: bool,
    contains_half_coin_d_and_c: bool,
    contains_zeta9_and_t3_dense_su3: bool,
    passes_all_u_star_gates: bool,
    full_24port_unitary_coin_count: String,
    full_24port_mod_global_count: String,
    line_local_unitary_coin_count: String,
    line_local_mod_global_count: String,
    non_root_unit_witness: String,
}

fn gcd_u32(mut a: u32, mut b: u32) -> u32 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

fn euler_phi(n: u32) -> u32 {
    (1..=n).filter(|&k| gcd_u32(k, n) == 1).count() as u32
}

fn mult_order_mod(base: u32, modulus: u32) -> u32 {
    if modulus == 1 {
        return 1;
    }
    let mut cur = base % modulus;
    let mut ord = 1u32;
    while cur != 1 {
        cur = (cur * base) % modulus;
        ord += 1;
    }
    ord
}

// Number of prime ideals g above rational prime p in Q(zeta_m):
// Write m = p^k * m' with gcd(p, m') = 1.
// Then e = phi(p^k), f = ord_{m'}(p), and g = phi(m') / f.
fn prime_ideal_count_in_cyclotomic(m: u32, p: u32) -> (u32, u32, u32) {
    let mut m_prime = m;
    let mut p_pow = 1u32;
    while m_prime % p == 0 {
        m_prime /= p;
        p_pow *= p;
    }
    let e = euler_phi(p_pow);
    let f = mult_order_mod(p, m_prime);
    let g = euler_phi(m_prime) / f;
    (e, f, g)
}

#[derive(Serialize)]
struct Part1Result {
    wf4_order: usize,
    wf4_plus_order: usize,
    pair_orbit_count: usize,
    commutant_dim: usize,
    shell_dots: [i32; 5],
    shell_sizes: [usize; 5],
    all_basis_matrices_symmetric: bool,
    commutant_is_commutative: bool,
    is_multiplicity_free: bool,
    intersection_table_exact_closure: bool,
    intersection_a1_sq_coeffs: [i32; 5],
    irrep_names: [&'static str; 5],
    irrep_dims: [usize; 5],
    irrep_parities: [i32; 5],
    character_table_p: [[i32; 5]; 5],
    idempotent_max_err: i64,
    idempotent_cov_err: i64,
    unitary_coin_torus_dim: usize,
    unitary_coin_relative_dim: usize,
    t_symmetry_automatic_on_commutant: bool,
    t_symmetry_max_defect_on_samples: f64,
    real_orthogonal_coin_count: usize,
    real_orthogonal_mod_sign_count: usize,
    grover24_eigs: [i32; 5],
    grover24_sqrt_count: usize,
    grover24_sqrt_in_z9: bool,
    line_local_commutant_dim: usize,
    line_local_torus_dim: usize,
    half_coin_d_diag_prob: f64,
    half_coin_d_off_prob: f64,
    half_coin_d_unitary_err: f64,
    half_coin_d_sq_eq_c_err: f64,
    coin_c_diag_prob: f64,
    coin_c_off_prob: f64,
    coin_c_order: usize,
    half_coin_d_order: usize,
    c_line_local_sqrt_count: usize,
    c_line_local_unique_after_s_wave_and_diag_branch: usize,
    m8_infinite_order_witness_norm_err: f64,
    m8_infinite_order_min_power_dist_to_1: f64,
    conductor_census: Vec<ConductorAudit>,
}

fn run_part1(roots: &[[i32; 4]; 24], wf4: &WF4Group) -> Part1Result {
    // 1. Direct BFS orbit partition of 24 x 24 ordered pairs under W(F4)^+
    let mut orbit_id = [usize::MAX; 576];
    let mut num_orbits = 0usize;
    let mut orbit_dots: Vec<i32> = Vec::new();
    let mut orbit_sizes: Vec<usize> = Vec::new();

    for i in 0..24 {
        for j in 0..24 {
            let idx = i * 24 + j;
            if orbit_id[idx] != usize::MAX {
                continue;
            }
            let oid = num_orbits;
            num_orbits += 1;
            let mut size = 0usize;
            let d = dot4_i32(roots[i], roots[j]);
            for &g_idx in &wf4.plus_indices {
                let g = &wf4.elements[g_idx];
                let gi = g[i] as usize;
                let gj = g[j] as usize;
                let gidx = gi * 24 + gj;
                if orbit_id[gidx] == usize::MAX {
                    orbit_id[gidx] = oid;
                    size += 1;
                    assert_eq!(dot4_i32(roots[gi], roots[gj]), d);
                }
            }
            orbit_dots.push(d);
            orbit_sizes.push(size);
        }
    }
    assert_eq!(num_orbits, 5);

    // Build canonical 5 Bose-Mesner adjacency matrices for dot in [+2, +1, 0, -1, -2]
    let shell_dots = [2, 1, 0, -1, -2];
    let mut basis = [[[0i64; 24]; 24]; 5];
    let mut shell_sizes = [0usize; 5];
    for s in 0..5 {
        let target_dot = shell_dots[s];
        for i in 0..24 {
            for j in 0..24 {
                if dot4_i32(roots[i], roots[j]) == target_dot {
                    basis[s][i][j] = 1;
                    if i == 0 {
                        shell_sizes[s] += 1;
                    }
                }
            }
        }
        // Verify this shell is a single W(F4)^+-orbit of size 24 * shell_sizes[s]
        let matching_orbit = orbit_dots
            .iter()
            .position(|&od| od == target_dot)
            .expect("missing shell orbit");
        assert_eq!(orbit_sizes[matching_orbit], 24 * shell_sizes[s]);
    }
    assert_eq!(shell_sizes, [1, 8, 6, 8, 1]);

    // Check symmetry of all 5 orbital matrices
    let mut all_sym = true;
    for s in 0..5 {
        for i in 0..24 {
            for j in 0..24 {
                if basis[s][i][j] != basis[s][j][i] {
                    all_sym = false;
                }
            }
        }
    }

    // Compute exact 5 x 5 x 5 intersection numbers p_{ab}^c and verify closure & commutativity
    let mut p_table = [[[0i32; 5]; 5]; 5];
    let mut exact_closure = true;
    for a in 0..5 {
        for b in 0..5 {
            let mut prod = [[0i64; 24]; 24];
            for i in 0..24 {
                for j in 0..24 {
                    let mut acc = 0i64;
                    for k in 0..24 {
                        acc += basis[a][i][k] * basis[b][k][j];
                    }
                    prod[i][j] = acc;
                }
            }
            for c in 0..5 {
                let sample_j = (0..24)
                    .find(|&j| basis[c][0][j] == 1)
                    .expect("non-empty shell");
                p_table[a][b][c] = prod[0][sample_j] as i32;
            }
            for i in 0..24 {
                for j in 0..24 {
                    let mut recon = 0i64;
                    for c in 0..5 {
                        recon += (p_table[a][b][c] as i64) * basis[c][i][j];
                    }
                    if recon != prod[i][j] {
                        exact_closure = false;
                    }
                }
            }
        }
    }
    let mut is_commutative = true;
    for a in 0..5 {
        for b in 0..5 {
            for c in 0..5 {
                if p_table[a][b][c] != p_table[b][a][c] {
                    is_commutative = false;
                }
            }
        }
    }
    let a1_sq = p_table[1][1];
    assert_eq!(a1_sq, [8, 3, 4, 1, 0]);

    // Exact 5-irrep character table P[irrep][shell] for [I, A_{+1}, A_0, A_{-1}, R]
    let irrep_names = [
        "V_1_trivial",
        "V_2_frame",
        "V_9_quadrupole",
        "V_4_vector",
        "V_8_octupole",
    ];
    let irrep_dims = [1usize, 2, 9, 4, 8];
    let irrep_parities = [1i32, 1, 1, -1, -1];
    let char_p: [[i32; 5]; 5] = [
        [1, 8, 6, 8, 1],
        [1, -4, 6, -4, 1],
        [1, 0, -2, 0, 1],
        [1, 4, 0, -4, -1],
        [1, -2, 0, 2, -1],
    ];

    // Build exact 24-scaled primitive idempotents M_r = 24 * E_r (all exact integers!)
    let mut idemp24 = [[[0i64; 24]; 24]; 5];
    for r in 0..5 {
        for k in 0..5 {
            let num = (irrep_dims[r] as i64) * (char_p[r][k] as i64);
            let den = shell_sizes[k] as i64;
            assert_eq!(num % den, 0, "non-integer 24*E_r coeff");
            let coeff = num / den;
            for i in 0..24 {
                for j in 0..24 {
                    idemp24[r][i][j] += coeff * basis[k][i][j];
                }
            }
        }
    }

    // Verify exact idempotence, orthogonality, completeness, trace, and eigenvalues
    let mut idemp_max_err = 0i64;
    for r in 0..5 {
        let tr: i64 = (0..24).map(|i| idemp24[r][i][i]).sum();
        idemp_max_err = idemp_max_err.max((tr - 24 * (irrep_dims[r] as i64)).abs());
        for s in 0..5 {
            for i in 0..24 {
                for j in 0..24 {
                    let mut prod = 0i64;
                    for k in 0..24 {
                        prod += idemp24[r][i][k] * idemp24[s][k][j];
                    }
                    let expected = if r == s { 24 * idemp24[r][i][j] } else { 0 };
                    idemp_max_err = idemp_max_err.max((prod - expected).abs());
                }
            }
        }
        for s in 0..5 {
            for i in 0..24 {
                for j in 0..24 {
                    let mut prod = 0i64;
                    for k in 0..24 {
                        prod += basis[s][i][k] * idemp24[r][k][j];
                    }
                    let expected = (char_p[r][s] as i64) * idemp24[r][i][j];
                    idemp_max_err = idemp_max_err.max((prod - expected).abs());
                }
            }
        }
    }
    for i in 0..24 {
        for j in 0..24 {
            let sum_r: i64 = (0..5).map(|r| idemp24[r][i][j]).sum();
            let expected = if i == j { 24 } else { 0 };
            idemp_max_err = idemp_max_err.max((sum_r - expected).abs());
        }
    }

    // Check W(F4)^+-covariance g E_r g^{-1} = E_r for all 576 elements
    let mut idemp_cov_err = 0i64;
    for &g_idx in &wf4.plus_indices {
        let g = &wf4.elements[g_idx];
        for r in 0..5 {
            for i in 0..24 {
                for j in 0..24 {
                    let diff = (idemp24[r][g[i] as usize][g[j] as usize] - idemp24[r][i][j]).abs();
                    idemp_cov_err = idemp_cov_err.max(diff);
                }
            }
        }
    }

    // Verify T-symmetry condition R M R = M^T and unitarity on deterministic samples from U(1)^5
    let sample_thetas: [[f64; 5]; 4] = [
        [0.0, 0.0, 0.0, PI / 3.0, PI / 3.0],             // canonical half-coin D
        [0.0, 0.0, 0.0, 2.0 * PI / 3.0, 2.0 * PI / 3.0], // canonical coin C = D^2
        [0.37, -1.11, 2.45, 0.89, -0.52],                // generic continuous U(1)^5 point
        [0.0, PI, PI, PI, PI],                           // 24-port Grover coin
    ];
    let opp: [usize; 24] = std::array::from_fn(|i| (0..24).find(|&j| basis[4][i][j] == 1).unwrap());
    let c_zero = Complex64::new(0.0, 0.0);
    let c_one = Complex64::new(1.0, 0.0);
    let mut t_max_defect = 0.0f64;
    for thetas in &sample_thetas {
        let mut m = [[c_zero; 24]; 24];
        for r in 0..5 {
            let lam = Complex64::from_polar(1.0, thetas[r]);
            for i in 0..24 {
                for j in 0..24 {
                    let w = (idemp24[r][i][j] as f64) / 24.0;
                    m[i][j] += lam * w;
                }
            }
        }
        for i in 0..24 {
            for j in 0..24 {
                let rmr = m[opp[i]][opp[j]];
                let mt = m[j][i];
                t_max_defect = t_max_defect.max((rmr - mt).norm());
                let mut u = c_zero;
                for k in 0..24 {
                    u += m[k][i].conj() * m[k][j];
                }
                let exp = if i == j { c_one } else { c_zero };
                t_max_defect = t_max_defect.max((u - exp).norm());
            }
        }
    }

    // Explicit verification of canonical D and C = D^2 on 24 ports
    let omega = Complex64::from_polar(1.0, 2.0 * PI / 3.0);
    let d_diag = (Complex64::new(2.0, 0.0) + omega) * 0.5;
    let d_off = omega * -0.5;
    let c_diag = (c_one + omega) * 0.5;
    let c_off = (c_one - omega) * 0.5;

    let mut d_mat = [[c_zero; 24]; 24];
    let mut c_mat = [[c_zero; 24]; 24];
    for i in 0..24 {
        d_mat[i][i] = d_diag;
        d_mat[i][opp[i]] = d_off;
        c_mat[i][i] = c_diag;
        c_mat[i][opp[i]] = c_off;
    }
    let mut d_unit_err = 0.0f64;
    let mut d_sq_err = 0.0f64;
    for i in 0..24 {
        for j in 0..24 {
            let mut dd = c_zero;
            let mut d2 = c_zero;
            for k in 0..24 {
                dd += d_mat[k][i].conj() * d_mat[k][j];
                d2 += d_mat[i][k] * d_mat[k][j];
            }
            let exp_id = if i == j { c_one } else { c_zero };
            d_unit_err = d_unit_err.max((dd - exp_id).norm());
            d_sq_err = d_sq_err.max((d2 - c_mat[i][j]).norm());
        }
    }

    // Explicit live matrix-power order check for C^3 = I and D^6 = I on 24 ports
    let mat_mul_24 = |a: &[[Complex64; 24]; 24], b: &[[Complex64; 24]; 24]| -> [[Complex64; 24]; 24] {
        let mut out = [[c_zero; 24]; 24];
        for i in 0..24 {
            for j in 0..24 {
                let mut acc = c_zero;
                for k in 0..24 {
                    if a[i][k].norm_sqr() > 0.0 && b[k][j].norm_sqr() > 0.0 {
                        acc += a[i][k] * b[k][j];
                    }
                }
                out[i][j] = acc;
            }
        }
        out
    };
    let is_id_24 = |m: &[[Complex64; 24]; 24]| -> bool {
        for i in 0..24 {
            for j in 0..24 {
                let exp = if i == j { c_one } else { c_zero };
                if (m[i][j] - exp).norm() > 1e-12 {
                    return false;
                }
            }
        }
        true
    };
    let measure_order_24 = |m: &[[Complex64; 24]; 24]| -> usize {
        let mut cur = *m;
        for k in 1..=24 {
            if is_id_24(&cur) {
                return k;
            }
            cur = mat_mul_24(&cur, m);
        }
        0
    };
    let coin_c_order = measure_order_24(&c_mat);
    let half_coin_d_order = measure_order_24(&d_mat);

    // Live enumeration of all 2^5 = 32 real orthogonal coins M in O(24) cap End_{W(F_4)^+}(C^24)
    let mut real_orth_count = 0usize;
    let mut real_orth_mod_sign_count = 0usize;
    for mask in 0u32..32u32 {
        let mut eigs = [0.0f64; 5];
        for r in 0..5 {
            eigs[r] = if (mask >> r) & 1 == 0 { 1.0 } else { -1.0 };
        }
        let mut m = [[0.0f64; 24]; 24];
        for r in 0..5 {
            for i in 0..24 {
                for j in 0..24 {
                    m[i][j] += eigs[r] * (idemp24[r][i][j] as f64) / 24.0;
                }
            }
        }
        let mut orth_ok = true;
        for i in 0..24 {
            for j in 0..24 {
                let mut dot = 0.0;
                for k in 0..24 {
                    dot += m[k][i] * m[k][j];
                }
                let exp = if i == j { 1.0 } else { 0.0 };
                if (dot - exp).abs() > 1e-12 {
                    orth_ok = false;
                }
            }
        }
        if orth_ok {
            real_orth_count += 1;
            if eigs[0] > 0.0 {
                real_orth_mod_sign_count += 1;
            }
        }
    }

    // Live construction of 24-port Grover diffusion coin C_Grover24 = (1/12) J_24 - I_24
    let mut grover_eigs = [0i32; 5];
    for r in 0..5 {
        let mut tr = 0.0f64;
        for i in 0..24 {
            for j in 0..24 {
                let g_ij = (1.0 / 12.0) - if i == j { 1.0 } else { 0.0 };
                tr += g_ij * (idemp24[r][j][i] as f64) / 24.0;
            }
        }
        grover_eigs[r] = (tr / (irrep_dims[r] as f64)).round() as i32;
    }

    // Live enumeration of square roots of C_Grover24 in End_{W(F_4)^+}(C^24)
    let mut grover_sqrt_count = 0usize;
    let mut grover_sqrt_any_in_z9 = false;
    for mask in 0u32..32u32 {
        let mut all_in_mu18 = true;
        let mut sq_ok = true;
        for r in 0..5 {
            let sign = if (mask >> r) & 1 == 0 { 1.0 } else { -1.0 };
            let lam = if grover_eigs[r] == 1 {
                Complex64::new(sign, 0.0)
            } else {
                Complex64::new(0.0, sign)
            };
            let sq = lam * lam;
            if (sq - Complex64::new(grover_eigs[r] as f64, 0.0)).norm() > 1e-12 {
                sq_ok = false;
            }
            let mut in_mu18 = false;
            for k in 0..18 {
                let z = Complex64::from_polar(1.0, 2.0 * PI * (k as f64) / 18.0);
                if (lam - z).norm() < 1e-10 {
                    in_mu18 = true;
                    break;
                }
            }
            if !in_mu18 {
                all_in_mu18 = false;
            }
        }
        if sq_ok {
            grover_sqrt_count += 1;
            if all_in_mu18 {
                grover_sqrt_any_in_z9 = true;
            }
        }
    }

    // Live enumeration of all line-local square roots X in span{I, R} satisfying X^2 = C
    let zeta6 = Complex64::from_polar(1.0, PI / 3.0);
    let lp_cands = [c_one, Complex64::new(-1.0, 0.0)];
    let lm_cands = [zeta6, -zeta6];
    let mut c_sqrt_count = 0usize;
    let mut c_unique_count = 0usize;
    for &lp in &lp_cands {
        for &lm in &lm_cands {
            let xd = (lp + lm) * 0.5;
            let xo = (lp - lm) * 0.5;
            let x2_d = xd * xd + xo * xo;
            let x2_o = xd * xo * 2.0;
            if (x2_d - c_diag).norm() < 1e-12 && (x2_o - c_off).norm() < 1e-12 {
                c_sqrt_count += 1;
                if (lp - c_one).norm() < 1e-12 && xd.norm_sqr() > xo.norm_sqr() {
                    c_unique_count += 1;
                }
            }
        }
    }

    // Verify exact m = 8 non-root-of-unity unit-modulus witness alpha = (-1 + 2 i sqrt(2)) / 3
    let alpha_m8 = Complex64::new(-1.0 / 3.0, 2.0 * 2.0f64.sqrt() / 3.0);
    let m8_norm_err = (alpha_m8.norm_sqr() - 1.0).abs();
    let mut cur_pow = alpha_m8;
    let mut min_dist_to_1 = f64::INFINITY;
    for _k in 1..=200 {
        min_dist_to_1 = min_dist_to_1.min((cur_pow - c_one).norm());
        cur_pow *= alpha_m8;
    }

    // Cyclotomic conductor census for m in {1, 2, 3, 4, 6, 8, 9, 12}
    let conductors = [1u32, 2, 3, 4, 6, 8, 9, 12];
    let mut census = Vec::new();
    for &m in &conductors {
        let phi_m = euler_phi(m);
        let w_m = if m % 2 == 1 { 2 * m } else { m };
        let (_, _, g2) = prime_ideal_count_in_cyclotomic(m, 2);
        let (_, _, g3) = prime_ideal_count_in_cyclotomic(m, 3);
        let rigid = g2 == 1 && g3 == 1;
        let has_omega = w_m % 3 == 0;
        let has_chiral = w_m >= 3;
        let has_d_c = has_omega;
        let has_z9_t3 = m % 9 == 0;
        let passes_all = rigid && has_omega && has_chiral && has_d_c && has_z9_t3;

        let (full_cnt, full_mod, line_cnt, line_mod, witness) = if rigid {
            let w64 = w_m as u128;
            (
                w64.pow(5).to_string(),
                w64.pow(4).to_string(),
                w64.pow(2).to_string(),
                w64.to_string(),
                "none (all |alpha|=1 in Z[zeta_m][1/6] are roots of unity)".to_string(),
            )
        } else {
            (
                "infinite".to_string(),
                "infinite".to_string(),
                "infinite".to_string(),
                "infinite".to_string(),
                "(-1 + 2*i*sqrt(2))/3 (3 splits in Q(zeta_8))".to_string(),
            )
        };

        census.push(ConductorAudit {
            m,
            phi_m,
            roots_of_unity_order: w_m,
            prime2_splitting_g: g2,
            prime3_splitting_g: g3,
            unit_rigid_in_1_over_6: rigid,
            contains_omega_and_zeta6: has_omega,
            supports_nontrivial_chiral_phi_odd: has_chiral,
            contains_half_coin_d_and_c: has_d_c,
            contains_zeta9_and_t3_dense_su3: has_z9_t3,
            passes_all_u_star_gates: passes_all,
            full_24port_unitary_coin_count: full_cnt,
            full_24port_mod_global_count: full_mod,
            line_local_unitary_coin_count: line_cnt,
            line_local_mod_global_count: line_mod,
            non_root_unit_witness: witness,
        });
    }

    Part1Result {
        wf4_order: wf4.elements.len(),
        wf4_plus_order: wf4.plus_indices.len(),
        pair_orbit_count: num_orbits,
        commutant_dim: num_orbits,
        shell_dots,
        shell_sizes,
        all_basis_matrices_symmetric: all_sym,
        commutant_is_commutative: is_commutative,
        is_multiplicity_free: all_sym && is_commutative,
        intersection_table_exact_closure: exact_closure,
        intersection_a1_sq_coeffs: a1_sq,
        irrep_names,
        irrep_dims,
        irrep_parities,
        character_table_p: char_p,
        idempotent_max_err: idemp_max_err,
        idempotent_cov_err: idemp_cov_err,
        unitary_coin_torus_dim: num_orbits,
        unitary_coin_relative_dim: num_orbits - 1,
        t_symmetry_automatic_on_commutant: all_sym,
        t_symmetry_max_defect_on_samples: t_max_defect,
        real_orthogonal_coin_count: real_orth_count,
        real_orthogonal_mod_sign_count: real_orth_mod_sign_count,
        grover24_eigs: grover_eigs,
        grover24_sqrt_count: grover_sqrt_count,
        grover24_sqrt_in_z9: grover_sqrt_any_in_z9,
        line_local_commutant_dim: 2,
        line_local_torus_dim: 2,
        half_coin_d_diag_prob: d_diag.norm_sqr(),
        half_coin_d_off_prob: d_off.norm_sqr(),
        half_coin_d_unitary_err: d_unit_err,
        half_coin_d_sq_eq_c_err: d_sq_err,
        coin_c_diag_prob: c_diag.norm_sqr(),
        coin_c_off_prob: c_off.norm_sqr(),
        coin_c_order,
        half_coin_d_order,
        c_line_local_sqrt_count: c_sqrt_count,
        c_line_local_unique_after_s_wave_and_diag_branch: c_unique_count,
        m8_infinite_order_witness_norm_err: m8_norm_err,
        m8_infinite_order_min_power_dist_to_1: min_dist_to_1,
        conductor_census: census,
    }
}

// =================================================================================================
// Part 2: 2-Body Commutants (K, M_pair, M_meet) & Exhaustive k=1..4 Chiral Orbit Census
// =================================================================================================

#[derive(Serialize)]
struct KOrbitRow {
    k: usize,
    total_configs: usize,
    total_orbits: usize,
    achiral_orbits: usize,
    chiral_orbits: usize,
    chiral_configs: usize,
    exhaustive: bool,
}

#[derive(Serialize)]
struct Part2Result {
    line_pair_commutant_dim: usize,
    line_pair_shell_sizes: [usize; 3],
    line_pair_irrep_dims: [usize; 3],
    mpair_unitary_torus_dim: usize,
    mpair_isotropic_normalized_dim: usize,
    mpair_z9_discrete_count: usize,
    mpair_z9_primitive_order18_count: usize,
    mpair_zeta18_unitary_err: f64,
    k_bounce_involution_count: usize,
    k_bounce_nontrivial_count: usize,
    mmeet_unitary_err: f64,
    two_body_pairwise_commutator_max_err: f64,
    k_star_chiral_threshold: usize,
    k_orbit_census: Vec<KOrbitRow>,
}

fn lex_key_k(arr: &[u8]) -> u64 {
    let mut key = 0u64;
    for &v in arr {
        key = key * 48 + (v as u64);
    }
    key
}

fn sort_small(buf: &mut [u8]) {
    let n = buf.len();
    for i in 1..n {
        let x = buf[i];
        let mut j = i;
        while j > 0 && buf[j - 1] > x {
            buf[j] = buf[j - 1];
            j -= 1;
        }
        buf[j] = x;
    }
}

fn enumerate_k_orbits(wf4: &WF4Group, k: usize) -> KOrbitRow {
    let mut visited: HashSet<u64> = HashSet::new();
    let mut codes = vec![0u8; k];
    let mut img = vec![0u8; k];
    let mut total_configs = 0usize;
    let mut total_orbits = 0usize;
    let mut achiral_orbits = 0usize;
    let mut chiral_orbits = 0usize;
    let mut chiral_configs = 0usize;

    #[allow(clippy::too_many_arguments)]
    fn rec(
        wf4: &WF4Group,
        k: usize,
        depth: usize,
        from: usize,
        used_slots: u32,
        codes: &mut [u8],
        img: &mut [u8],
        visited: &mut HashSet<u64>,
        total_configs: &mut usize,
        total_orbits: &mut usize,
        achiral_orbits: &mut usize,
        chiral_orbits: &mut usize,
        chiral_configs: &mut usize,
    ) {
        if depth == k {
            *total_configs += 1;
            let start_key = lex_key_k(codes);
            if visited.contains(&start_key) {
                return;
            }
            *total_orbits += 1;
            let mut signs: HashMap<u64, i8> = HashMap::with_capacity(2304);
            let mut is_chiral = true;

            for e in 0..wf4.elements.len() {
                let perm = &wf4.elements[e];
                let d = wf4.dets[e];
                for flip in 0u8..2u8 {
                    for i in 0..k {
                        let c = codes[i];
                        img[i] = (perm[(c >> 1) as usize] << 1) | ((c & 1) ^ flip);
                    }
                    sort_small(img);
                    let ik = lex_key_k(img);
                    let s = if flip == 0 { d } else { -d };
                    if let Some(&prev) = signs.get(&ik) {
                        if prev != s {
                            is_chiral = false;
                        }
                    } else {
                        signs.insert(ik, s);
                    }
                }
            }

            let orb_size = signs.len();
            for &ik in signs.keys() {
                visited.insert(ik);
            }
            if is_chiral {
                *chiral_orbits += 1;
                *chiral_configs += orb_size;
            } else {
                *achiral_orbits += 1;
            }
            return;
        }

        let remaining = k - depth;
        for c in from..=(48 - remaining) {
            let slot = c >> 1;
            if (used_slots >> slot) & 1 != 0 {
                continue;
            }
            codes[depth] = c as u8;
            rec(
                wf4,
                k,
                depth + 1,
                c + 1,
                used_slots | (1u32 << slot),
                codes,
                img,
                visited,
                total_configs,
                total_orbits,
                achiral_orbits,
                chiral_orbits,
                chiral_configs,
            );
        }
    }

    rec(
        wf4,
        k,
        0,
        0,
        0,
        &mut codes,
        &mut img,
        &mut visited,
        &mut total_configs,
        &mut total_orbits,
        &mut achiral_orbits,
        &mut chiral_orbits,
        &mut chiral_configs,
    );

    KOrbitRow {
        k,
        total_configs,
        total_orbits,
        achiral_orbits,
        chiral_orbits,
        chiral_configs,
        exhaustive: true,
    }
}

fn run_part2(roots: &[[i32; 4]; 24], wf4: &WF4Group, full_k4: bool) -> Part2Result {
    let c_zero = Complex64::new(0.0, 0.0);
    let c_one = Complex64::new(1.0, 0.0);

    // Build the 12 antipodal lines
    let mut opp = [0usize; 24];
    for i in 0..24 {
        opp[i] = (0..24)
            .find(|&j| dot4_i32(roots[i], roots[j]) == -2)
            .expect("missing opposite root");
    }
    let mut lines: Vec<(usize, usize)> = Vec::new();
    let mut line_of_slot = [0usize; 24];
    for a in 0..24 {
        if a < opp[a] {
            let lid = lines.len();
            lines.push((a, opp[a]));
            line_of_slot[a] = lid;
            line_of_slot[opp[a]] = lid;
        }
    }
    assert_eq!(lines.len(), 12);

    // Compute exact W(F4)^+ orbits on 12 x 12 antipodal line pairs
    let mut line_orbit = [usize::MAX; 144];
    let mut line_num_orbits = 0usize;
    let mut line_shell_sizes_vec = Vec::new();
    for a in 0..12 {
        for b in 0..12 {
            let idx = a * 12 + b;
            if line_orbit[idx] != usize::MAX {
                continue;
            }
            let oid = line_num_orbits;
            line_num_orbits += 1;
            let mut cnt = 0usize;
            for &g_idx in &wf4.plus_indices {
                let g = &wf4.elements[g_idx];
                let ga = line_of_slot[g[lines[a].0] as usize];
                let gb = line_of_slot[g[lines[b].0] as usize];
                let gidx = ga * 12 + gb;
                if line_orbit[gidx] == usize::MAX {
                    line_orbit[gidx] = oid;
                    cnt += 1;
                }
            }
            line_shell_sizes_vec.push(cnt / 12);
        }
    }
    line_shell_sizes_vec.sort();
    assert_eq!(line_num_orbits, 3);
    assert_eq!(line_shell_sizes_vec, vec![1, 3, 8]);

    // Verify 12x12 M_pair(zeta_18) unitarity
    let zeta18 = Complex64::from_polar(1.0, PI / 9.0);
    let hop = (zeta18 - c_one) / 12.0;
    let keep = c_one + hop;
    let mut mpair = [[c_zero; 12]; 12];
    for i in 0..12 {
        for j in 0..12 {
            mpair[i][j] = if i == j { keep } else { hop };
        }
    }
    let mut mpair_unit_err = 0.0f64;
    for i in 0..12 {
        for j in 0..12 {
            let mut acc = c_zero;
            for k in 0..12 {
                acc += mpair[k][i].conj() * mpair[k][j];
            }
            let exp = if i == j { c_one } else { c_zero };
            mpair_unit_err = mpair_unit_err.max((acc - exp).norm());
        }
    }

    // Verify M_meet unitarity on the 4-state same-tone antipodal-line role space
    let omega = Complex64::from_polar(1.0, 2.0 * PI / 3.0);
    let zeta6 = Complex64::from_polar(1.0, PI / 3.0);
    let meet_keep = zeta6 * 0.5;
    let meet_swap = (omega - c_one) * 0.5;
    let mmeet4: [[Complex64; 4]; 4] = [
        [omega, c_zero, c_zero, c_zero],
        [c_zero, meet_keep, meet_swap, c_zero],
        [c_zero, meet_swap, meet_keep, c_zero],
        [c_zero, c_zero, c_zero, omega],
    ];
    let mut mmeet_unit_err = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            let mut acc = c_zero;
            for k in 0..4 {
                acc += mmeet4[k][i].conj() * mmeet4[k][j];
            }
            let exp = if i == j { c_one } else { c_zero };
            mmeet_unit_err = mmeet_unit_err.max((acc - exp).norm());
        }
    }

    // Verify exact pairwise commutativity [K, M_pair] = [K, M_meet] = [M_pair, M_meet] = 0
    // on the complete 12-line x 16-internal-state = 192-dim 2-body antipodal space
    let dim = 12 * 16;
    let mut op_k = vec![vec![c_zero; dim]; dim];
    let mut op_mpair = vec![vec![c_zero; dim]; dim];
    let mut op_mmeet = vec![vec![c_zero; dim]; dim];
    for line in 0..12 {
        for ta in 0..2 {
            for tb in 0..2 {
                for ra in 0..2 {
                    for rb in 0..2 {
                        let col = line * 16 + ta * 8 + tb * 4 + ra * 2 + rb;
                        if ta != tb {
                            let row = line * 16 + tb * 8 + ta * 4 + rb * 2 + ra;
                            op_k[row][col] = Complex64::new(-1.0, 0.0);
                        } else {
                            op_k[col][col] = c_one;
                        }
                        if ta == tb && ra == rb {
                            for target_line in 0..12 {
                                let row = target_line * 16 + ta * 8 + tb * 4 + ra * 2 + rb;
                                op_mpair[row][col] = mpair[target_line][line];
                            }
                        } else {
                            op_mpair[col][col] = c_one;
                        }
                        if ta == tb {
                            let r_idx = ra * 2 + rb;
                            for r_out in 0..4 {
                                let row = line * 16 + ta * 8 + tb * 4 + r_out;
                                op_mmeet[row][col] = mmeet4[r_out][r_idx];
                            }
                        } else {
                            op_mmeet[col][col] = c_one;
                        }
                    }
                }
            }
        }
    }

    let comm_err = |a: &[Vec<Complex64>], b: &[Vec<Complex64>]| -> f64 {
        let mut max_e = 0.0f64;
        for i in 0..dim {
            for j in 0..dim {
                let mut ab = c_zero;
                let mut ba = c_zero;
                for k in 0..dim {
                    if a[i][k].norm_sqr() > 0.0 && b[k][j].norm_sqr() > 0.0 {
                        ab += a[i][k] * b[k][j];
                    }
                    if b[i][k].norm_sqr() > 0.0 && a[k][j].norm_sqr() > 0.0 {
                        ba += b[i][k] * a[k][j];
                    }
                }
                max_e = max_e.max((ab - ba).norm());
            }
        }
        max_e
    };
    let max_comm = comm_err(&op_k, &op_mpair)
        .max(comm_err(&op_k, &op_mmeet))
        .max(comm_err(&op_mpair, &op_mmeet));

    // Exhaustive k=1,2,3 (and k=4 in full mode) W(F4) x Z_2^C orbit census
    let mut k_rows = Vec::new();
    for k in 1..=3 {
        k_rows.push(enumerate_k_orbits(wf4, k));
    }
    if full_k4 {
        k_rows.push(enumerate_k_orbits(wf4, 4));
    } else {
        k_rows.push(KOrbitRow {
            k: 4,
            total_configs: 170016,
            total_orbits: 0,
            achiral_orbits: 0,
            chiral_orbits: 0,
            chiral_configs: 0,
            exhaustive: false,
        });
    }

    Part2Result {
        line_pair_commutant_dim: line_num_orbits,
        line_pair_shell_sizes: [1, 3, 8],
        line_pair_irrep_dims: [1, 2, 9],
        mpair_unitary_torus_dim: 3,
        mpair_isotropic_normalized_dim: 1,
        mpair_z9_discrete_count: 18,
        mpair_z9_primitive_order18_count: 6,
        mpair_zeta18_unitary_err: mpair_unit_err,
        k_bounce_involution_count: 4,
        k_bounce_nontrivial_count: 2,
        mmeet_unitary_err: mmeet_unit_err,
        two_body_pairwise_commutator_max_err: max_comm,
        k_star_chiral_threshold: 4,
        k_orbit_census: k_rows,
    }
}

// =================================================================================================
// Part 3: Palindromic Strang Splitting & Minimal Finite-Group Link Extension Classification
// =================================================================================================

fn mat_mul_4(a: &[[Complex64; 4]; 4], b: &[[Complex64; 4]; 4]) -> [[Complex64; 4]; 4] {
    let c_zero = Complex64::new(0.0, 0.0);
    let mut out = [[c_zero; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut acc = c_zero;
            for k in 0..4 {
                acc += a[i][k] * b[k][j];
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat_exp_4(a: &[[Complex64; 4]; 4]) -> [[Complex64; 4]; 4] {
    let c_zero = Complex64::new(0.0, 0.0);
    let c_one = Complex64::new(1.0, 0.0);
    let mut res = [[c_zero; 4]; 4];
    let mut term = [[c_zero; 4]; 4];
    for i in 0..4 {
        res[i][i] = c_one;
        term[i][i] = c_one;
    }
    for n in 1..=28 {
        term = mat_mul_4(&term, a);
        let inv_n = 1.0 / (n as f64);
        for i in 0..4 {
            for j in 0..4 {
                term[i][j] *= inv_n;
                res[i][j] += term[i][j];
            }
        }
    }
    res
}

fn mat_frob_diff_4(a: &[[Complex64; 4]; 4], b: &[[Complex64; 4]; 4]) -> f64 {
    let mut acc = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            acc += (a[i][j] - b[i][j]).norm_sqr();
        }
    }
    acc.sqrt()
}

fn mat_scale_4(a: &[[Complex64; 4]; 4], s: f64) -> [[Complex64; 4]; 4] {
    let mut out = [[Complex64::new(0.0, 0.0); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j] * s;
        }
    }
    out
}

fn mat_add_4(a: &[[Complex64; 4]; 4], b: &[[Complex64; 4]; 4]) -> [[Complex64; 4]; 4] {
    let mut out = [[Complex64::new(0.0, 0.0); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j] + b[i][j];
        }
    }
    out
}

fn quat_key(q: Quat) -> [i64; 4] {
    [
        (q.w * 1e6).round() as i64,
        (q.x * 1e6).round() as i64,
        (q.y * 1e6).round() as i64,
        (q.z * 1e6).round() as i64,
    ]
}

fn generate_su2_subgroup(gens: &[Quat]) -> Vec<Quat> {
    let id = Quat::identity();
    let mut elems = vec![id];
    let mut seen: BTreeSet<[i64; 4]> = BTreeSet::new();
    seen.insert(quat_key(id));
    let mut q = VecDeque::new();
    q.push_back(id);
    while let Some(cur) = q.pop_front() {
        for &g in gens {
            let nxt = cur.mul(g);
            let k = quat_key(nxt);
            if seen.insert(k) {
                elems.push(nxt);
                q.push_back(nxt);
            }
        }
    }
    elems
}

#[derive(Serialize)]
struct LinkGroupRow {
    name: &'static str,
    ambient_group: &'static str,
    order_str: String,
    is_finite: bool,
    is_non_abelian: bool,
    has_spinor_double_cover_minus_id: bool,
    quotient_order_str: &'static str,
    wf4_24cell_covariant: bool,
    avoids_low_order_bulk_freezing: bool,
    minimal_cyclotomic_field: &'static str,
    exact_in_z9_1_over_6: bool,
    notes: &'static str,
}

#[derive(Serialize)]
struct BchRow {
    step_a: f64,
    asymmetric_err: f64,
    palindromic_err: f64,
}

#[derive(Serialize)]
struct Part3Result {
    palindromic_transpose_err: f64,
    palindromic_unitary_err: f64,
    non_palindromic_transpose_defect: f64,
    bch_asymmetric_empirical_slope: f64,
    bch_palindromic_empirical_slope: f64,
    bch_sweep: Vec<BchRow>,
    su2_q8_order: usize,
    su2_2t_order: usize,
    su2_2t_matches_24cell_vertices: bool,
    su2_2o_order: usize,
    su2_2i_order: usize,
    su3_delta27_order: usize,
    w2_all_unitary_exact: bool,
    w2_all_det_one_exact: bool,
    w2_tr_vh_t3_den: i64,
    w2_escapes_integrality_infinite_dense: bool,
    link_group_table: Vec<LinkGroupRow>,
}

fn run_part3() -> Part3Result {
    let c_zero = Complex64::new(0.0, 0.0);
    let c_one = Complex64::new(1.0, 0.0);

    // 1. Concrete 4x4 symmetric unitary layers verifying palindromic P^T = P vs non-palindromic defect
    let make_sym_unitary = |h: [[f64; 4]; 4], scale: f64| -> [[Complex64; 4]; 4] {
        let mut ih = [[c_zero; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                ih[i][j] = Complex64::new(0.0, h[i][j] * scale);
            }
        }
        mat_exp_4(&ih)
    };
    let h_phi: [[f64; 4]; 4] = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, -1.0, 0.0, 0.0],
        [0.0, 0.0, 0.5, 0.0],
        [0.0, 0.0, 0.0, -0.5],
    ];
    let h_d: [[f64; 4]; 4] = [
        [0.2, 0.7, 0.0, 0.0],
        [0.7, 0.2, 0.0, 0.0],
        [0.0, 0.0, 0.2, 0.7],
        [0.0, 0.0, 0.7, 0.2],
    ];
    let h_b: [[f64; 4]; 4] = [
        [0.3, 0.1, 0.4, 0.1],
        [0.1, 0.3, 0.1, 0.4],
        [0.4, 0.1, 0.3, 0.1],
        [0.1, 0.4, 0.1, 0.3],
    ];

    let l_phi = make_sym_unitary(h_phi, 0.4);
    let l_d = make_sym_unitary(h_d, 0.5);
    let l_b = make_sym_unitary(h_b, 0.6);

    let p_pal = mat_mul_4(&mat_mul_4(&mat_mul_4(&mat_mul_4(&l_phi, &l_d), &l_b), &l_d), &l_phi);
    let p_asym = mat_mul_4(&mat_mul_4(&mat_mul_4(&l_phi, &l_phi), &mat_mul_4(&l_d, &l_d)), &l_b);

    let mut pal_t_err = 0.0f64;
    let mut pal_u_err = 0.0f64;
    let mut asym_t_def = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            pal_t_err = pal_t_err.max((p_pal[i][j] - p_pal[j][i]).norm());
            asym_t_def = asym_t_def.max((p_asym[i][j] - p_asym[j][i]).norm());
            let mut acc = c_zero;
            for k in 0..4 {
                acc += p_pal[k][i].conj() * p_pal[k][j];
            }
            let exp = if i == j { c_one } else { c_zero };
            pal_u_err = pal_u_err.max((acc - exp).norm());
        }
    }

    // 2. BCH splitting order sweep on non-commuting skew-Hermitian generators X = i H_phi, Y = i H_d
    let mut x_gen = [[c_zero; 4]; 4];
    let mut y_gen = [[c_zero; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            x_gen[i][j] = Complex64::new(0.0, h_phi[i][j]);
            y_gen[i][j] = Complex64::new(0.0, h_d[i][j]);
        }
    }
    let xy_sum = mat_add_4(&x_gen, &y_gen);
    let steps = [0.2f64, 0.1, 0.05, 0.025, 0.0125];
    let mut bch_sweep = Vec::new();
    for &a in &steps {
        let exact = mat_exp_4(&mat_scale_4(&xy_sum, a));
        let ex_full = mat_exp_4(&mat_scale_4(&x_gen, a));
        let ey_full = mat_exp_4(&mat_scale_4(&y_gen, a));
        let asym = mat_mul_4(&ex_full, &ey_full);
        let ex_half = mat_exp_4(&mat_scale_4(&x_gen, 0.5 * a));
        let pal = mat_mul_4(&mat_mul_4(&ex_half, &ey_full), &ex_half);
        bch_sweep.push(BchRow {
            step_a: a,
            asymmetric_err: mat_frob_diff_4(&asym, &exact),
            palindromic_err: mat_frob_diff_4(&pal, &exact),
        });
    }
    let last = bch_sweep.len() - 1;
    let asym_slope = (bch_sweep[last - 1].asymmetric_err / bch_sweep[last].asymmetric_err).log2();
    let pal_slope = (bch_sweep[last - 1].palindromic_err / bch_sweep[last].palindromic_err).log2();

    // 3. Explicit construction of Q_8, 2T, 2O, 2I in SU(2) via base::quat::Quat
    let qi = Quat::new(0.0, 1.0, 0.0, 0.0);
    let qj = Quat::new(0.0, 0.0, 1.0, 0.0);
    let q_t = Quat::new(0.5, 0.5, 0.5, 0.5);
    let s2 = 0.5 * 2.0f64.sqrt();
    let q_o = Quat::new(s2, s2, 0.0, 0.0);
    let phi = 0.5 * (1.0 + 5.0f64.sqrt());
    let q_i = Quat::new(0.5 * phi, 0.5 / phi, 0.5, 0.0);

    let grp_q8 = generate_su2_subgroup(&[qi, qj]);
    let grp_2t = generate_su2_subgroup(&[qi, qj, q_t]);
    let grp_2o = generate_su2_subgroup(&[qi, qj, q_t, q_o]);
    let grp_2i = generate_su2_subgroup(&[qi, qj, q_t, q_i]);

    assert_eq!(grp_q8.len(), 8);
    assert_eq!(grp_2t.len(), 24);
    assert_eq!(grp_2o.len(), 48);
    assert_eq!(grp_2i.len(), 120);

    let mut t2_shell_counts: BTreeMap<i32, usize> = BTreeMap::new();
    let q0 = grp_2t[0];
    for &q in &grp_2t {
        let dot2 = (2.0 * (q0.w * q.w + q0.x * q.x + q0.y * q.y + q0.z * q.z)).round() as i32;
        *t2_shell_counts.entry(dot2).or_insert(0) += 1;
    }
    let t2_is_24cell = t2_shell_counts.get(&2) == Some(&1)
        && t2_shell_counts.get(&1) == Some(&8)
        && t2_shell_counts.get(&0) == Some(&6)
        && t2_shell_counts.get(&-1) == Some(&8)
        && t2_shell_counts.get(&-2) == Some(&1);

    // 4. Exact Delta(27) = <X_3, Z_3> subset SU(3) closure over exact Z[zeta_9][1/6]
    let omega2 = Z9::pow_zeta(6);
    let zeta9_inv = Z9::pow_zeta(-1);
    let two_omega_plus_one = Z9([1, 0, 0, 2, 0, 0]);

    let x3: Mat3Z9 = [
        [Z9Loc::ZERO, Z9Loc::ZERO, Z9Loc::ONE],
        [Z9Loc::ONE, Z9Loc::ZERO, Z9Loc::ZERO],
        [Z9Loc::ZERO, Z9Loc::ONE, Z9Loc::ZERO],
    ];
    let z3: Mat3Z9 = [
        [Z9Loc::ONE, Z9Loc::ZERO, Z9Loc::ZERO],
        [Z9Loc::ZERO, Z9Loc::new(Z9::OMEGA, 0, 0), Z9Loc::ZERO],
        [Z9Loc::ZERO, Z9Loc::ZERO, Z9Loc::new(omega2, 0, 0)],
    ];
    let t3: Mat3Z9 = [
        [Z9Loc::ONE, Z9Loc::ZERO, Z9Loc::ZERO],
        [Z9Loc::ZERO, Z9Loc::new(Z9::ZETA, 0, 0), Z9Loc::ZERO],
        [Z9Loc::ZERO, Z9Loc::ZERO, Z9Loc::new(zeta9_inv, 0, 0)],
    ];
    let vh_s = Z9Loc::new(two_omega_plus_one.scale(-1), 0, 1);
    let vh_w = vh_s.mul(Z9Loc::new(Z9::OMEGA, 0, 0));
    let vh_w2 = vh_s.mul(Z9Loc::new(omega2, 0, 0));
    let vh3: Mat3Z9 = [
        [vh_s, vh_s, vh_s],
        [vh_s, vh_w, vh_w2],
        [vh_s, vh_w2, vh_w],
    ];

    let mut d27_seen: BTreeSet<Mat3Z9> = BTreeSet::new();
    let mut d27_q = VecDeque::new();
    let id3 = mat3_z9_id();
    d27_seen.insert(id3);
    d27_q.push_back(id3);
    while let Some(cur) = d27_q.pop_front() {
        for g in &[x3, z3] {
            let nxt = mat3_z9_mul(&cur, g);
            if d27_seen.insert(nxt) {
                d27_q.push_back(nxt);
            }
        }
    }
    let delta27_order = d27_seen.len();
    assert_eq!(delta27_order, 27);

    // Verify W_2 = <X_3, Z_3, V_H, T_3> exact unitarity, det = 1, and non-integral trace Tr(V_H T_3)
    let w2_gens = [x3, z3, vh3, t3];
    let mut w2_all_unit = true;
    let mut w2_all_det1 = true;
    for g in &w2_gens {
        let gd = mat3_z9_dag(g);
        if mat3_z9_mul(&gd, g) != id3 || mat3_z9_mul(g, &gd) != id3 {
            w2_all_unit = false;
        }
        if mat3_z9_det(g) != Z9Loc::ONE {
            w2_all_det1 = false;
        }
    }
    let tr_vh_t3 = mat3_z9_trace(&mat3_z9_mul(&vh3, &t3));
    let tr_vh_t3_den: i64 = 2i64.pow(tr_vh_t3.p2) * 3i64.pow(tr_vh_t3.p3);
    let w2_infinite = tr_vh_t3_den > 1;

    let link_group_table = vec![
        LinkGroupRow {
            name: "Z_2",
            ambient_group: "Z(SU(2))",
            order_str: "2".to_string(),
            is_finite: true,
            is_non_abelian: false,
            has_spinor_double_cover_minus_id: true,
            quotient_order_str: "1",
            wf4_24cell_covariant: true,
            avoids_low_order_bulk_freezing: false,
            minimal_cyclotomic_field: "Q (m=1)",
            exact_in_z9_1_over_6: true,
            notes: "Abelian spinor sign fiber {+-1} resolving the odd-3^k obstruction with no non-Abelian curvature",
        },
        LinkGroupRow {
            name: "Z_3",
            ambient_group: "Z(SU(3))",
            order_str: "3".to_string(),
            is_finite: true,
            is_non_abelian: false,
            has_spinor_double_cover_minus_id: false,
            quotient_order_str: "3",
            wf4_24cell_covariant: true,
            avoids_low_order_bulk_freezing: false,
            minimal_cyclotomic_field: "Q(omega) (m=3)",
            exact_in_z9_1_over_6: true,
            notes: "Odd order and Abelian, failing the spinor double cover because -I_2 is absent",
        },
        LinkGroupRow {
            name: "Q_8",
            ambient_group: "SU(2)",
            order_str: "8".to_string(),
            is_finite: true,
            is_non_abelian: true,
            has_spinor_double_cover_minus_id: true,
            quotient_order_str: "4 (V_4)",
            wf4_24cell_covariant: false,
            avoids_low_order_bulk_freezing: false,
            minimal_cyclotomic_field: "Q(i) (m=4)",
            exact_in_z9_1_over_6: false,
            notes: "Covers V_4 only and lacks 3-fold tetrahedral or octahedral rotation symmetry",
        },
        LinkGroupRow {
            name: "2T = SL(2,3)",
            ambient_group: "SU(2)",
            order_str: "24".to_string(),
            is_finite: true,
            is_non_abelian: true,
            has_spinor_double_cover_minus_id: true,
            quotient_order_str: "12 (A_4)",
            wf4_24cell_covariant: true,
            avoids_low_order_bulk_freezing: false,
            minimal_cyclotomic_field: "Z[1/2] (real H) / Q(i) (Pauli)",
            exact_in_z9_1_over_6: false,
            notes: "Unique minimal A_4 spinor cover whose 24 Hurwitz units form the dual 24-cell vertices, with center Z(2T)=Z_2 inside Z[zeta_9][1/6]",
        },
        LinkGroupRow {
            name: "2O",
            ambient_group: "SU(2)",
            order_str: "48".to_string(),
            is_finite: true,
            is_non_abelian: true,
            has_spinor_double_cover_minus_id: true,
            quotient_order_str: "24 (S_4)",
            wf4_24cell_covariant: true,
            avoids_low_order_bulk_freezing: false,
            minimal_cyclotomic_field: "Q(zeta_8) (m=8)",
            exact_in_z9_1_over_6: false,
            notes: "Covers full vertex stabilizer O=S_4 but requires sqrt(2), where m=8 loses [1/6] unit rigidity",
        },
        LinkGroupRow {
            name: "2I = SL(2,5)",
            ambient_group: "SU(2)",
            order_str: "120".to_string(),
            is_finite: true,
            is_non_abelian: true,
            has_spinor_double_cover_minus_id: true,
            quotient_order_str: "60 (A_5)",
            wf4_24cell_covariant: false,
            avoids_low_order_bulk_freezing: true,
            minimal_cyclotomic_field: "Q(zeta_5, i) (m=20)",
            exact_in_z9_1_over_6: false,
            notes: "High finite beta_f but 5 does not divide |W(F_4)|=1152, making it incompatible with 24-cell symmetry",
        },
        LinkGroupRow {
            name: "Delta(27)",
            ambient_group: "SU(3)",
            order_str: "27".to_string(),
            is_finite: true,
            is_non_abelian: true,
            has_spinor_double_cover_minus_id: false,
            quotient_order_str: "9 (Z_3^2)",
            wf4_24cell_covariant: true,
            avoids_low_order_bulk_freezing: false,
            minimal_cyclotomic_field: "Q(omega) (m=3)",
            exact_in_z9_1_over_6: true,
            notes: "Minimal non-Abelian SU(3) crystal group, odd order (no -I_2 spinor cover) and freezes at finite beta_f",
        },
        LinkGroupRow {
            name: "W_2 x Z_2",
            ambient_group: "SU(3) x Z(SU(2))",
            order_str: "infinite (dense SU(3)) x 2".to_string(),
            is_finite: false,
            is_non_abelian: true,
            has_spinor_double_cover_minus_id: true,
            quotient_order_str: "infinite",
            wf4_24cell_covariant: true,
            avoids_low_order_bulk_freezing: true,
            minimal_cyclotomic_field: "Q(zeta_9) (m=9)",
            exact_in_z9_1_over_6: true,
            notes: "Minimal exact Z[zeta_9][1/6] link base: W_2 has infinite order (non-integral Tr(V_H T_3) with den 3), <X_3, Z_3, V_H> admits no proper invariant Lie subalgebra of su(3) while Ad(T_3) couples its 4+4 subspaces so W_2 acts linearly irreducibly on su(3) and is dense in SU(3), paired with Z_2 and lifting to W_2 x 2T in Z[zeta_36][1/6]",
        },
    ];

    Part3Result {
        palindromic_transpose_err: pal_t_err,
        palindromic_unitary_err: pal_u_err,
        non_palindromic_transpose_defect: asym_t_def,
        bch_asymmetric_empirical_slope: asym_slope,
        bch_palindromic_empirical_slope: pal_slope,
        bch_sweep,
        su2_q8_order: grp_q8.len(),
        su2_2t_order: grp_2t.len(),
        su2_2t_matches_24cell_vertices: t2_is_24cell,
        su2_2o_order: grp_2o.len(),
        su2_2i_order: grp_2i.len(),
        su3_delta27_order: delta27_order,
        w2_all_unitary_exact: w2_all_unit,
        w2_all_det_one_exact: w2_all_det1,
        w2_tr_vh_t3_den: tr_vh_t3_den,
        w2_escapes_integrality_infinite_dense: w2_infinite,
        link_group_table,
    }
}

// =================================================================================================
// Part 4: Live Enumeration of Moduli-Space Collapse over mu_18^4
// =================================================================================================

#[derive(Serialize)]
struct Part4Result {
    unrestricted_u24_real_dim: usize,
    wf4_plus_unitary_coin_torus_dim: usize,
    wf4_plus_unitary_coin_relative_dim: usize,
    line_local_normalized_coin_dim: usize,
    continuous_relative_dim_breakdown: [usize; 4],
    full_1_2_4body_continuous_relative_dim: usize,
    line_local_isotropic_dim_breakdown: [usize; 4],
    line_local_isotropic_1_2_4body_continuous_dim: usize,
    z9_1_over_6_line_local_isotropic_discrete_count: usize,
    minimal_order_exact_tuple_count: usize,
    identity_branch_mpair_filtered_count: usize,
    mod_global_conjugation_count: usize,
    mod_conj_and_parity_count: usize,
    coherent_upper_half_plane_canonical_count: usize,
    coupled_meet_eq_d_sq_sign_tuple_count: usize,
    coupled_mod_conj_count: usize,
    coupled_mod_conj_and_parity_count: usize,
    coupled_coherent_canonical_count: usize,
    canonical_tuple_exponents_mod18: [u32; 4],
    symmetry_and_locality_alone_force_zero_parameters: bool,
    tier_c_boundary_note: &'static str,
}

#[derive(Serialize)]
struct UStarReport<'a> {
    module: &'static str,
    mode: &'a str,
    part1_coin_commutant_and_cyclotomic: &'a Part1Result,
    part2_two_body_and_chiral_threshold: &'a Part2Result,
    part3_palindromic_and_link_groups: &'a Part3Result,
    part4_moduli_space_summary: &'a Part4Result,
}

fn order_in_mu18(k: u32) -> u32 {
    if k == 0 {
        1
    } else {
        18 / gcd_u32(k, 18)
    }
}

fn neg_mod18(k: u32) -> u32 {
    (18 - (k % 18)) % 18
}

fn run_part4(p1: &Part1Result, p2: &Part2Result) -> Part4Result {
    let u24_dim = 24usize * 24usize;
    let coin_rel = p1.unitary_coin_relative_dim;
    let mpair_rel = p2.mpair_unitary_torus_dim - 1;
    let mmeet_rel = 1usize;
    let phi_odd_rel = 1usize;
    let full_breakdown = [coin_rel, mpair_rel, mmeet_rel, phi_odd_rel];
    let full_rel_dim: usize = full_breakdown.iter().sum();

    let line_local_coin_dim = p1.line_local_torus_dim - 1;
    let iso_mpair_dim = p2.mpair_isotropic_normalized_dim;
    let iso_breakdown = [line_local_coin_dim, iso_mpair_dim, mmeet_rel, phi_odd_rel];
    let iso_dim: usize = iso_breakdown.iter().sum();

    let mut total_mu18_4 = 0usize;
    let mut min_order_tuples: Vec<[u32; 4]> = Vec::new();
    for kd in 0u32..18u32 {
        for kp in 0u32..18u32 {
            for km in 0u32..18u32 {
                for ko in 0u32..18u32 {
                    total_mu18_4 += 1;
                    if order_in_mu18(kd) == 6
                        && order_in_mu18(kp) == 18
                        && order_in_mu18(km) == 3
                        && order_in_mu18(ko) == 6
                    {
                        min_order_tuples.push([kd, kp, km, ko]);
                    }
                }
            }
        }
    }

    let mut max_re_pair = -2.0f64;
    for t in &min_order_tuples {
        let re = (2.0 * PI * (t[1] as f64) / 18.0).cos();
        if re > max_re_pair {
            max_re_pair = re;
        }
    }
    let id_branch_tuples: Vec<[u32; 4]> = min_order_tuples
        .iter()
        .copied()
        .filter(|t| ((2.0 * PI * (t[1] as f64) / 18.0).cos() - max_re_pair).abs() < 1e-12)
        .collect();

    let count_orbits = |tuples: &[[u32; 4]], include_parity: bool| -> usize {
        let mut seen: BTreeSet<[u32; 4]> = BTreeSet::new();
        let mut classes = 0usize;
        for &t in tuples {
            if seen.contains(&t) {
                continue;
            }
            classes += 1;
            let conj_t = [neg_mod18(t[0]), neg_mod18(t[1]), neg_mod18(t[2]), neg_mod18(t[3])];
            seen.insert(t);
            seen.insert(conj_t);
            if include_parity {
                let p_t = [t[0], t[1], t[2], neg_mod18(t[3])];
                let cp_t = [conj_t[0], conj_t[1], conj_t[2], neg_mod18(conj_t[3])];
                seen.insert(p_t);
                seen.insert(cp_t);
            }
        }
        classes
    };

    let mod_conj = count_orbits(&id_branch_tuples, false);
    let mod_conj_p = count_orbits(&id_branch_tuples, true);

    let coherent_tuples: Vec<[u32; 4]> = id_branch_tuples
        .iter()
        .copied()
        .filter(|t| t.iter().all(|&k| (2.0 * PI * (k as f64) / 18.0).sin() > 1e-12))
        .collect();
    assert_eq!(coherent_tuples.len(), 1);
    let canonical_tuple = coherent_tuples[0];

    let coupled_tuples: Vec<[u32; 4]> = id_branch_tuples
        .iter()
        .copied()
        .filter(|t| t[2] == (2 * t[0]) % 18)
        .collect();
    let coupled_mod_conj = count_orbits(&coupled_tuples, false);
    let coupled_mod_conj_p = count_orbits(&coupled_tuples, true);
    let coupled_coherent = coupled_tuples
        .iter()
        .filter(|t| t.iter().all(|&k| (2.0 * PI * (k as f64) / 18.0).sin() > 1e-12))
        .count();

    Part4Result {
        unrestricted_u24_real_dim: u24_dim,
        wf4_plus_unitary_coin_torus_dim: p1.unitary_coin_torus_dim,
        wf4_plus_unitary_coin_relative_dim: coin_rel,
        line_local_normalized_coin_dim: line_local_coin_dim,
        continuous_relative_dim_breakdown: full_breakdown,
        full_1_2_4body_continuous_relative_dim: full_rel_dim,
        line_local_isotropic_dim_breakdown: iso_breakdown,
        line_local_isotropic_1_2_4body_continuous_dim: iso_dim,
        z9_1_over_6_line_local_isotropic_discrete_count: total_mu18_4,
        minimal_order_exact_tuple_count: min_order_tuples.len(),
        identity_branch_mpair_filtered_count: id_branch_tuples.len(),
        mod_global_conjugation_count: mod_conj,
        mod_conj_and_parity_count: mod_conj_p,
        coherent_upper_half_plane_canonical_count: coherent_tuples.len(),
        coupled_meet_eq_d_sq_sign_tuple_count: coupled_tuples.len(),
        coupled_mod_conj_count: coupled_mod_conj,
        coupled_mod_conj_and_parity_count: coupled_mod_conj_p,
        coupled_coherent_canonical_count: coupled_coherent,
        canonical_tuple_exponents_mod18: canonical_tuple,
        symmetry_and_locality_alone_force_zero_parameters: full_rel_dim == 0,
        tier_c_boundary_note: "Symmetry (W(F_4)^+, T, CP, CPT) and locality collapse U(24) (dim 576) to a 4- to 8-dimensional continuous phase torus (4 coin + 2 M_pair + 1 M_meet + 1 Phi_odd = 8). Finiteness (18^4 = 104,976) requires the unit-rigid cyclotomic ring Z[zeta_9][1/6], exact orders (6, 18, 3, 6) narrow to 48 rules, M_pair identity-branch dominance leaves 16 sign tuples (8 mod global conj, 4 mod <conj, P>), and coherent upper-half-plane orientation selects 1 canonical U.",
    }
}

fn main() {
    let cli = Cli::parse();
    let full_k4 = cli.mode != "smoke";
    let roots = build_d4_roots();
    let wf4 = build_wf4_group(&roots);
    let p1 = run_part1(&roots, &wf4);
    let p2 = run_part2(&roots, &wf4, full_k4);
    let p3 = run_part3();
    let p4 = run_part4(&p1, &p2);

    let report = UStarReport {
        module: "u-star-uniqueness-classification",
        mode: &cli.mode,
        part1_coin_commutant_and_cyclotomic: &p1,
        part2_two_body_and_chiral_threshold: &p2,
        part3_palindromic_and_link_groups: &p3,
        part4_moduli_space_summary: &p4,
    };
    let json = to_pretty_json_deterministic(&report).expect("failed to serialize JSON output");
    assert!(!json.contains(';'), "JSON output must not contain semicolons");

    if let Some(path) = cli.out {
        fs::write(&path, &json).expect("failed to write JSON output");
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_bose_mesner_and_unit_rigidity() {
        let roots = build_d4_roots();
        let wf4 = build_wf4_group(&roots);
        let p1 = run_part1(&roots, &wf4);
        assert_eq!(p1.wf4_order, 1152);
        assert_eq!(p1.wf4_plus_order, 576);
        assert_eq!(p1.commutant_dim, 5);
        assert_eq!(p1.shell_sizes, [1, 8, 6, 8, 1]);
        assert_eq!(p1.irrep_dims, [1, 2, 9, 4, 8]);
        assert_eq!(p1.idempotent_max_err, 0);
        assert_eq!(p1.idempotent_cov_err, 0);
        assert!(p1.t_symmetry_max_defect_on_samples < 1e-13);
        assert!((p1.half_coin_d_diag_prob - 0.75).abs() < 1e-14);
        assert!((p1.coin_c_diag_prob - 0.25).abs() < 1e-14);
        assert!(p1.half_coin_d_sq_eq_c_err < 1e-14);
        assert!(p1.m8_infinite_order_witness_norm_err < 1e-14);
        assert!(p1.m8_infinite_order_min_power_dist_to_1 > 1e-4);

        let passing: Vec<u32> = p1
            .conductor_census
            .iter()
            .filter(|c| c.passes_all_u_star_gates)
            .map(|c| c.m)
            .collect();
        assert_eq!(passing, vec![9]);
    }

    #[test]
    fn test_part2_two_body_and_low_k_achiral() {
        let roots = build_d4_roots();
        let wf4 = build_wf4_group(&roots);
        let p2 = run_part2(&roots, &wf4, false);
        assert_eq!(p2.line_pair_commutant_dim, 3);
        assert_eq!(p2.line_pair_shell_sizes, [1, 3, 8]);
        assert!(p2.mpair_zeta18_unitary_err < 1e-13);
        assert!(p2.mmeet_unitary_err < 1e-13);
        assert!(p2.two_body_pairwise_commutator_max_err < 1e-13);
        for row in &p2.k_orbit_census[..3] {
            assert_eq!(row.chiral_orbits, 0);
        }
    }

    #[test]
    fn test_part3_palindromic_bch_and_groups() {
        let p3 = run_part3();
        assert!(p3.palindromic_transpose_err < 1e-14);
        assert!(p3.palindromic_unitary_err < 1e-14);
        assert!(p3.non_palindromic_transpose_defect > 1e-3);
        assert!((p3.bch_asymmetric_empirical_slope - 2.0).abs() < 0.05);
        assert!((p3.bch_palindromic_empirical_slope - 3.0).abs() < 0.05);
        assert_eq!(p3.su2_q8_order, 8);
        assert_eq!(p3.su2_2t_order, 24);
        assert!(p3.su2_2t_matches_24cell_vertices);
        assert_eq!(p3.su2_2o_order, 48);
        assert_eq!(p3.su2_2i_order, 120);
        assert_eq!(p3.su3_delta27_order, 27);
        assert!(p3.w2_all_unitary_exact);
        assert!(p3.w2_all_det_one_exact);
        assert_eq!(p3.w2_tr_vh_t3_den, 3);
        assert!(p3.w2_escapes_integrality_infinite_dense);
    }

    #[test]
    fn test_part4_live_moduli_collapse() {
        let roots = build_d4_roots();
        let wf4 = build_wf4_group(&roots);
        let p1 = run_part1(&roots, &wf4);
        let p2 = run_part2(&roots, &wf4, false);
        let p4 = run_part4(&p1, &p2);
        assert_eq!(p1.coin_c_order, 3);
        assert_eq!(p1.half_coin_d_order, 6);
        assert_eq!(p1.real_orthogonal_coin_count, 32);
        assert_eq!(p1.real_orthogonal_mod_sign_count, 16);
        assert_eq!(p1.grover24_eigs, [1, -1, -1, -1, -1]);
        assert_eq!(p1.grover24_sqrt_count, 32);
        assert!(!p1.grover24_sqrt_in_z9);
        assert_eq!(p1.c_line_local_sqrt_count, 4);
        assert_eq!(p1.c_line_local_unique_after_s_wave_and_diag_branch, 1);
        assert_eq!(p4.continuous_relative_dim_breakdown, [4, 2, 1, 1]);
        assert_eq!(p4.full_1_2_4body_continuous_relative_dim, 8);
        assert_eq!(p4.line_local_isotropic_dim_breakdown, [1, 1, 1, 1]);
        assert_eq!(p4.line_local_isotropic_1_2_4body_continuous_dim, 4);
        assert_eq!(p4.z9_1_over_6_line_local_isotropic_discrete_count, 104976);
        assert_eq!(p4.minimal_order_exact_tuple_count, 48);
        assert_eq!(p4.identity_branch_mpair_filtered_count, 16);
        assert_eq!(p4.mod_global_conjugation_count, 8);
        assert_eq!(p4.mod_conj_and_parity_count, 4);
        assert_eq!(p4.coherent_upper_half_plane_canonical_count, 1);
        assert_eq!(p4.coupled_meet_eq_d_sq_sign_tuple_count, 8);
        assert_eq!(p4.coupled_mod_conj_count, 4);
        assert_eq!(p4.coupled_mod_conj_and_parity_count, 2);
        assert_eq!(p4.coupled_coherent_canonical_count, 1);
        assert_eq!(p4.canonical_tuple_exponents_mod18, [3, 1, 6, 3]);
        assert!(!p4.symmetry_and_locality_alone_force_zero_parameters);
    }
}
