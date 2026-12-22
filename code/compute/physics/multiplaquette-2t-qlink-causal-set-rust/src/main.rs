#![forbid(unsafe_code)]
#![deny(warnings)]
// =================================================================================================
// MULTI-PLAQUETTE 3D 2T NON-ABELIAN QUANTUM-LINK QCA WITH LOCAL Z_2 CKR FERMIONIC EXCHANGE (B-45),
// CONFINING STRING TENSION, AND INTERACTING 2-BODY CAUSAL-SET LIPPMANN-SCHWINGER SCATTERING
// =================================================================================================
//
// Strictly deterministic, pure safe Rust:
//   - Zero ambient randomness, zero wall-clock seeds, zero silent clamp sentinels.
//   - Explicit SplitMix64 fixed seeds, rayon parallel loops collected in deterministic index order.
//   - Dual-verified physics across two independent parts:
//       Part 1: Multi-plaquette 3D 2T quantum-link + local Z_2 CKR bosonized fermionic matter QCA
//               (U_dyn = U_B U_E U_hop), live 2-defect 3D T-junction braiding (-1 vs +1 boson
//               control, Pauli exclusion, single-defect 2pi monodromy), and 3x2x2 (11-plaquette)
//               3D dynamical confining electric-flux string potential V(R) across g_E^2.
//       Part 2: Interacting 2-body contact Lippmann-Schwinger scattering T = V (I - G_0 V)^{-1}
//               and unitary Sorkin-Johnston S-matrix on 2D and 4D Poisson causal sets embedded in
//               L_{4,2} Minkowski diamonds, exact SO^+(3,1) boost invariance (<= 1e-14) vs fixed-
//               clock D_{3,1}/cubic preferred-frame control, and N = 128..1024 density convergence.
//
// CLI:
//   multiplaquette-2t-qlink-causal-set-rust [--mode smoke|full] [--json] [--output <path>]
// =================================================================================================

use clap::{Parser, ValueEnum};
use faer::complex_native::c64 as fc64;
use faer::prelude::SpSolver;
use faer::{Mat, Side};
use num_complex::Complex64;
use rayon::prelude::*;
use serde::Serialize;
use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;

type C64 = Complex64;

#[derive(Copy, Clone, Debug, Eq, PartialEq, ValueEnum)]
enum RunMode {
    Smoke,
    Full,
}

#[derive(Parser, Debug)]
#[command(name = "multiplaquette-2t-qlink-causal-set-rust")]
struct CliArgs {
    /// Execution mode: smoke (fast check) or full (complete N=128..1024 + full 3D grids)
    #[arg(long, value_enum, default_value_t = RunMode::Full)]
    mode: RunMode,
    /// Print complete deterministic JSON payload to stdout
    #[arg(long)]
    json: bool,
    /// Optional path to write deterministic JSON output
    #[arg(long, alias = "out")]
    output: Option<PathBuf>,
}

// =================================================================================================
// SECTION 0. DETERMINISTIC PRNG & SMALL COMPLEX MATRIX UTILITIES
// =================================================================================================

#[derive(Clone, Debug)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_unit(&mut self) -> f64 {
        (((self.next_u64() >> 11) as f64) + 0.5) * (1.0 / 9_007_199_254_740_992.0)
    }
}

#[inline]
fn c64(re: f64, im: f64) -> C64 {
    C64::new(re, im)
}

#[inline]
fn mat2_mul(a: &[[C64; 2]; 2], b: &[[C64; 2]; 2]) -> [[C64; 2]; 2] {
    let mut out = [[c64(0.0, 0.0); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j];
        }
    }
    out
}

#[inline]
fn mat2_dag(a: &[[C64; 2]; 2]) -> [[C64; 2]; 2] {
    [
        [a[0][0].conj(), a[1][0].conj()],
        [a[0][1].conj(), a[1][1].conj()],
    ]
}

#[inline]
fn mat2_det(a: &[[C64; 2]; 2]) -> C64 {
    a[0][0] * a[1][1] - a[0][1] * a[1][0]
}

fn mat2_dist(a: &[[C64; 2]; 2], b: &[[C64; 2]; 2]) -> f64 {
    let mut s = 0.0;
    for i in 0..2 {
        for j in 0..2 {
            s += (a[i][j] - b[i][j]).norm_sqr();
        }
    }
    s.sqrt()
}

/// Convert dense row-major C64 matrix to `faer::Mat<fc64>` and compute `exp(i * alpha * H)`
/// for Hermitian `H` via exact eigendecomposition (`faer` selfadjoint eigensolver).
fn hermitian_expi(n: usize, h_row_major: &[C64], alpha: f64) -> (Vec<C64>, f64) {
    let mut mat = Mat::<fc64>::zeros(n, n);
    let mut herm_err_sq = 0.0;
    for i in 0..n {
        for j in 0..n {
            let v = h_row_major[i * n + j];
            let vt = h_row_major[j * n + i].conj();
            herm_err_sq += (v - vt).norm_sqr();
            let avg = 0.5 * (v + vt);
            mat[(i, j)] = fc64::new(avg.re, avg.im);
        }
    }
    let eig = mat.selfadjoint_eigendecomposition(Side::Lower);
    let u = eig.u();
    let s = eig.s().column_vector();
    let mut out = vec![c64(0.0, 0.0); n * n];
    for k in 0..n {
        let lam = s[k].re;
        let phase = c64((alpha * lam).cos(), (alpha * lam).sin());
        for i in 0..n {
            let uik = c64(u[(i, k)].re, u[(i, k)].im) * phase;
            for j in 0..n {
                let ujk_conj = c64(u[(j, k)].re, -u[(j, k)].im);
                out[i * n + j] += uik * ujk_conj;
            }
        }
    }
    (out, herm_err_sq.sqrt())
}

/// Compute `cos(alpha * H)` and `sin(alpha * H)` for Hermitian `H` via exact eigendecomposition.
fn hermitian_cos_sin(n: usize, h_row_major: &[C64], alpha: f64) -> (Vec<C64>, Vec<C64>, f64) {
    let mut mat = Mat::<fc64>::zeros(n, n);
    let mut herm_err_sq = 0.0;
    for i in 0..n {
        for j in 0..n {
            let v = h_row_major[i * n + j];
            let vt = h_row_major[j * n + i].conj();
            herm_err_sq += (v - vt).norm_sqr();
            let avg = 0.5 * (v + vt);
            mat[(i, j)] = fc64::new(avg.re, avg.im);
        }
    }
    let eig = mat.selfadjoint_eigendecomposition(Side::Lower);
    let u = eig.u();
    let s = eig.s().column_vector();
    let mut cos_m = vec![c64(0.0, 0.0); n * n];
    let mut sin_m = vec![c64(0.0, 0.0); n * n];
    for k in 0..n {
        let lam = s[k].re;
        let cv = (alpha * lam).cos();
        let sv = (alpha * lam).sin();
        for i in 0..n {
            let ui = c64(u[(i, k)].re, u[(i, k)].im);
            let uic = ui * cv;
            let uis = ui * sv;
            for j in 0..n {
                let ujc = c64(u[(j, k)].re, -u[(j, k)].im);
                cos_m[i * n + j] += uic * ujc;
                sin_m[i * n + j] += uis * ujc;
            }
        }
    }
    (cos_m, sin_m, herm_err_sq.sqrt())
}

fn dense_mul(n: usize, a: &[C64], b: &[C64]) -> Vec<C64> {
    let mut c = vec![c64(0.0, 0.0); n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik.norm_sqr() == 0.0 {
                continue;
            }
            for j in 0..n {
                c[i * n + j] += aik * b[k * n + j];
            }
        }
    }
    c
}

fn dense_dag(n: usize, a: &[C64]) -> Vec<C64> {
    let mut out = vec![c64(0.0, 0.0); n * n];
    for i in 0..n {
        for j in 0..n {
            out[j * n + i] = a[i * n + j].conj();
        }
    }
    out
}

fn dense_unitarity_err(n: usize, u: &[C64]) -> f64 {
    let ud = dense_dag(n, u);
    let prod = dense_mul(n, &ud, u);
    let mut err_sq = 0.0;
    for i in 0..n {
        for j in 0..n {
            let target = if i == j { c64(1.0, 0.0) } else { c64(0.0, 0.0) };
            err_sq += (prod[i * n + j] - target).norm_sqr();
        }
    }
    err_sq.sqrt()
}

fn dense_commutator_norm(n: usize, a: &[C64], b: &[C64]) -> f64 {
    let ab = dense_mul(n, a, b);
    let ba = dense_mul(n, b, a);
    let mut s = 0.0;
    for idx in 0..(n * n) {
        s += (ab[idx] - ba[idx]).norm_sqr();
    }
    s.sqrt()
}

fn vec_norm(v: &[C64]) -> f64 {
    v.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

fn vec_inner(a: &[C64], b: &[C64]) -> C64 {
    let mut s = c64(0.0, 0.0);
    for i in 0..a.len() {
        s += a[i].conj() * b[i];
    }
    s
}

fn vec_diff_norm(a: &[C64], b: &[C64]) -> f64 {
    let mut s = 0.0;
    for i in 0..a.len() {
        s += (a[i] - b[i]).norm_sqr();
    }
    s.sqrt()
}

// =================================================================================================
// SECTION 1. PART 1 - MULTI-PLAQUETTE 3D 2T QUANTUM-LINK + LOCAL Z_2 CKR QCA,
//                     LIVE 2-DEFECT 3D T-JUNCTION BRAIDING (B-45), AND 3x2x2 STRING TENSION
// =================================================================================================

/// Build the exact 24-element binary tetrahedral group 2T = SL(2, 3) subset SU(2).
fn build_2t_group() -> (Vec<[[C64; 2]; 2]>, f64, f64, usize) {
    // 2T elements as unit Hurwitz quaternions q = w + x i + y j + z k -> [[w + i z, x + i y], [-x + i y, w - i z]]
    // Specifically: 8 elements {±1, ±i, ±j, ±k} + 16 elements {(±1 ± i ± j ± k)/2}.
    let mut quats: Vec<[f64; 4]> = Vec::with_capacity(24);
    for axis in 0..4 {
        for &sgn in &[1.0, -1.0] {
            let mut q = [0.0; 4];
            q[axis] = sgn;
            quats.push(q);
        }
    }
    for &s0 in &[0.5, -0.5] {
        for &s1 in &[0.5, -0.5] {
            for &s2 in &[0.5, -0.5] {
                for &s3 in &[0.5, -0.5] {
                    quats.push([s0, s1, s2, s3]);
                }
            }
        }
    }
    let mut mats = Vec::with_capacity(24);
    let mut max_unit_err = 0.0_f64;
    let mut max_det_err = 0.0_f64;
    for [w, x, y, z] in &quats {
        let m = [
            [c64(*w, *z), c64(*x, *y)],
            [c64(-*x, *y), c64(*w, -*z)],
        ];
        let ud = mat2_dag(&m);
        let prod = mat2_mul(&ud, &m);
        let eye = [[c64(1.0, 0.0), c64(0.0, 0.0)], [c64(0.0, 0.0), c64(1.0, 0.0)]];
        max_unit_err = max_unit_err.max(mat2_dist(&prod, &eye));
        max_det_err = max_det_err.max((mat2_det(&m) - c64(1.0, 0.0)).norm());
        mats.push(m);
    }

    // Verify adjoint SO(3) cover A_4 has 12 distinct elements.
    let paulis: [[[C64; 2]; 2]; 3] = [
        [[c64(0.0, 0.0), c64(1.0, 0.0)], [c64(1.0, 0.0), c64(0.0, 0.0)]],
        [[c64(0.0, 0.0), c64(0.0, -1.0)], [c64(0.0, 1.0), c64(0.0, 0.0)]],
        [[c64(1.0, 0.0), c64(0.0, 0.0)], [c64(0.0, 0.0), c64(-1.0, 0.0)]],
    ];
    let mut adj_unique: Vec<[[f64; 3]; 3]> = Vec::new();
    for g in &mats {
        let gd = mat2_dag(g);
        let mut r = [[0.0_f64; 3]; 3];
        for b in 0..3 {
            let conj = mat2_mul(&mat2_mul(g, &paulis[b]), &gd);
            for a in 0..3 {
                let prod = mat2_mul(&paulis[a], &conj);
                r[a][b] = 0.5 * (prod[0][0] + prod[1][1]).re;
            }
        }
        let is_new = adj_unique.iter().all(|prev| {
            let mut d = 0.0;
            for i in 0..3 {
                for j in 0..3 {
                    d += (prev[i][j] - r[i][j]).powi(2);
                }
            }
            d.sqrt() > 1e-6
        });
        if is_new {
            adj_unique.push(r);
        }
    }
    (mats, max_unit_err, max_det_err, adj_unique.len())
}

/// 5-dim quantum-link space H_link = V_{j=0} (+) (V_{1/2}^L (x) V_{1/2}^R):
///   state 0 = |0> (singlet)
///   state 1 + 2*a + b = |a, b> (a in {0,1} tail index, b in {0,1} head index).
#[inline]
fn eps2(a: usize, b: usize) -> f64 {
    match (a, b) {
        (0, 1) => 1.0,
        (1, 0) => -1.0,
        _ => 0.0,
    }
}

/// Left gauge action L(g) on 5-dim link space: L(g)|0>=|0>, L(g)|a,b> = sum_{a'} U_{a' a} |a', b>.
fn link_left_mat(g: &[[C64; 2]; 2]) -> [C64; 25] {
    let mut m = [c64(0.0, 0.0); 25];
    m[0] = c64(1.0, 0.0);
    for a in 0..2 {
        for b in 0..2 {
            let col = 1 + 2 * a + b;
            for ap in 0..2 {
                let row = 1 + 2 * ap + b;
                m[row * 5 + col] = g[ap][a];
            }
        }
    }
    m
}

/// Right gauge action R(g) on 5-dim link space: R(g)|0>=|0>, R(g)|a,b> = sum_{b'} U^dag_{b b'} |a, b'>.
fn link_right_mat(g: &[[C64; 2]; 2]) -> [C64; 25] {
    let gd = mat2_dag(g);
    let mut m = [c64(0.0, 0.0); 25];
    m[0] = c64(1.0, 0.0);
    for a in 0..2 {
        for b in 0..2 {
            let col = 1 + 2 * a + b;
            for bp in 0..2 {
                let row = 1 + 2 * a + bp;
                m[row * 5 + col] = gd[b][bp];
            }
        }
    }
    m
}

/// Exact covariant link matrix operator W^{a b} = |a,b><0| + sum_{a',b'} eps_{a a'} eps_{b b'} |0><a',b'|.
fn link_w_op(a: usize, b: usize) -> [C64; 25] {
    let mut m = [c64(0.0, 0.0); 25];
    // |a, b><0|
    m[(1 + 2 * a + b) * 5 + 0] = c64(1.0, 0.0);
    // sum_{a', b'} eps_{a a'} eps_{b b'} |0><a', b'|
    let ap = 1 - a;
    let bp = 1 - b;
    let coeff = eps2(a, ap) * eps2(b, bp);
    m[0 * 5 + (1 + 2 * ap + bp)] = c64(coeff, 0.0);
    m
}

/// Build the exact 125x125 Hermitian 3-link triangular plaquette operator:
///   H_B(p) = sum_{a,b,c} W_{e1}^{a b} W_{e2}^{b c} W_{e3}^{c a} + h.c.
/// where edges (e1, e2, e3) form a directed triangle v0 -> v1 -> v2 -> v0.
fn build_triangle_plaquette_hb() -> Vec<C64> {
    let n = 125;
    let mut hb = vec![c64(0.0, 0.0); n * n];
    let mut w_ops = [[[c64(0.0, 0.0); 25]; 2]; 2];
    for a in 0..2 {
        for b in 0..2 {
            w_ops[a][b] = link_w_op(a, b);
        }
    }
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                let w1 = &w_ops[a][b];
                let w2 = &w_ops[b][c];
                let w3 = &w_ops[c][a];
                for r1 in 0..5 {
                    for c1 in 0..5 {
                        let v1 = w1[r1 * 5 + c1];
                        if v1.norm_sqr() == 0.0 {
                            continue;
                        }
                        for r2 in 0..5 {
                            for c2 in 0..5 {
                                let v12 = v1 * w2[r2 * 5 + c2];
                                if v12.norm_sqr() == 0.0 {
                                    continue;
                                }
                                for r3 in 0..5 {
                                    for c3 in 0..5 {
                                        let v123 = v12 * w3[r3 * 5 + c3];
                                        if v123.norm_sqr() == 0.0 {
                                            continue;
                                        }
                                        let row = (r1 * 5 + r2) * 5 + r3;
                                        let col = (c1 * 5 + c2) * 5 + c3;
                                        hb[row * n + col] += v123;
                                        hb[col * n + row] += v123.conj();
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    hb
}

/// Build the exact 625x625 Hermitian 4-link square plaquette operator:
///   H_B(sq) = sum_{a,b,c,d} W_{e1}^{a b} W_{e2}^{b c} W_{e3}^{c d} W_{e4}^{d a}
/// (already Hermitian because W^{a b} is self-conjugate under eps-flip around a 4-cycle!).
fn build_square_plaquette_hb_625() -> Vec<C64> {
    let n = 625;
    let mut hb = vec![c64(0.0, 0.0); n * n];
    let mut w_ops = [[[c64(0.0, 0.0); 25]; 2]; 2];
    for a in 0..2 {
        for b in 0..2 {
            w_ops[a][b] = link_w_op(a, b);
        }
    }
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                for d in 0..2 {
                    let w1 = &w_ops[a][b];
                    let w2 = &w_ops[b][c];
                    let w3 = &w_ops[c][d];
                    let w4 = &w_ops[d][a];
                    for r1 in 0..5 {
                        for c1 in 0..5 {
                            let v1 = w1[r1 * 5 + c1];
                            if v1.norm_sqr() == 0.0 {
                                continue;
                            }
                            for r2 in 0..5 {
                                for c2 in 0..5 {
                                    let v12 = v1 * w2[r2 * 5 + c2];
                                    if v12.norm_sqr() == 0.0 {
                                        continue;
                                    }
                                    for r3 in 0..5 {
                                        for c3 in 0..5 {
                                            let v123 = v12 * w3[r3 * 5 + c3];
                                            if v123.norm_sqr() == 0.0 {
                                                continue;
                                            }
                                            for r4 in 0..5 {
                                                for c4 in 0..5 {
                                                    let v = v123 * w4[r4 * 5 + c4];
                                                    if v.norm_sqr() == 0.0 {
                                                        continue;
                                                    }
                                                    let row = ((r1 * 5 + r2) * 5 + r3) * 5 + r4;
                                                    let col = ((c1 * 5 + c2) * 5 + c3) * 5 + c4;
                                                    hb[row * n + col] += v;
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    hb
}

/// Local edge hopping operator M_e on (2-site fermion Fock space 2^4=16) (x) (5-dim link) = 80x80.
/// Fock bits at endpoints u, v: bit0=(u,0), bit1=(u,1), bit2=(v,0), bit3=(v,1).
/// On-site Jordan-Wigner ordering: bit0 < bit1 < bit2 < bit3, giving exact on-site anticommutation
/// {b_{u,0}^dag, b_{u,1}^dag} = 0 and Pauli exclusion (b^dag)^2 = 0.
/// NOTE: For cross-site statistics, local Z_2 CKR operators U_e^{CKR} attach to M_e; here M_e acts
/// as hard-core spinor hopping at (u, v) preserving on-site fermion anticommutation while being
/// strictly local on edge e.
fn build_local_edge_hop_80(skew_for_swap: bool) -> Vec<C64> {
    let dim = 80; // 16 Fock x 5 link
    let mut h = vec![c64(0.0, 0.0); dim * dim];
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    let mut w_ops = [[[c64(0.0, 0.0); 25]; 2]; 2];
    for a in 0..2 {
        for b in 0..2 {
            w_ops[a][b] = link_w_op(a, b);
        }
    }

    // Apply b_{u,a}^dag (W^{a b})^dag b_{v,b} and its Hermitian conjugate.
    // On-site parity sign at u (only bit0 precedes bit1) and at v (only bit2 precedes bit3);
    // cross-site sign is handled purely by the local Z_2 CKR edge operator U_e^{CKR}!
    let apply_annihilate_local = |fock: usize, site_is_v: bool, color: usize| -> Option<(usize, f64)> {
        let bit = if site_is_v { 2 + color } else { color };
        if (fock >> bit) & 1 == 0 {
            return None;
        }
        let sgn = if color == 1 {
            let lower_bit = if site_is_v { 2 } else { 0 };
            if (fock >> lower_bit) & 1 == 1 { -1.0 } else { 1.0 }
        } else {
            1.0
        };
        Some((fock ^ (1 << bit), sgn))
    };
    let apply_create_local = |fock: usize, site_is_v: bool, color: usize| -> Option<(usize, f64)> {
        let bit = if site_is_v { 2 + color } else { color };
        if (fock >> bit) & 1 == 1 {
            return None;
        }
        let sgn = if color == 1 {
            let lower_bit = if site_is_v { 2 } else { 0 };
            if (fock >> lower_bit) & 1 == 1 { -1.0 } else { 1.0 }
        } else {
            1.0
        };
        Some((fock | (1 << bit), sgn))
    };

    for f_in in 0..16 {
        for l_in in 0..5 {
            let col = f_in * 5 + l_in;
            for a in 0..2 {
                for b in 0..2 {
                    let w = &w_ops[a][b];
                    // Term 1 (v -> u): h_vu = (1/sqrt(2)) b_{u,a}^dag (W^{a b})^dag b_{v,b}
                    if let Some((f_mid, s1)) = apply_annihilate_local(f_in, true, b) {
                        if let Some((f_out, s2)) = apply_create_local(f_mid, false, a) {
                            let pref = if skew_for_swap {
                                c64(0.0, -inv_sqrt2 * s1 * s2)
                            } else {
                                c64(inv_sqrt2 * s1 * s2, 0.0)
                            };
                            for l_out in 0..5 {
                                // (W^{a b})^dag_{l_out, l_in} = conj(W^{a b}_{l_in, l_out})
                                let wdag = w[l_in * 5 + l_out].conj();
                                if wdag.norm_sqr() > 0.0 {
                                    let row = f_out * 5 + l_out;
                                    h[row * dim + col] += pref * wdag;
                                }
                            }
                        }
                    }
                    // Term 2 (u -> v): Hermitian conjugate
                    if let Some((f_mid, s1)) = apply_annihilate_local(f_in, false, a) {
                        if let Some((f_out, s2)) = apply_create_local(f_mid, true, b) {
                            let pref = if skew_for_swap {
                                c64(0.0, inv_sqrt2 * s1 * s2)
                            } else {
                                c64(inv_sqrt2 * s1 * s2, 0.0)
                            };
                            for l_out in 0..5 {
                                let wval = w[l_out * 5 + l_in];
                                if wval.norm_sqr() > 0.0 {
                                    let row = f_out * 5 + l_out;
                                    h[row * dim + col] += pref * wval;
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    h
}

/// Build the 80x80 gauge transformation on (u, v, link_e) for (g_u, g_v) in 2T x 2T.
fn build_local_edge_gauge_80(g_u: &[[C64; 2]; 2], g_v: &[[C64; 2]; 2]) -> Vec<C64> {
    // On a single 2-color site, 4-dim Fock space: |00>, |10>=b_0^dag|0>, |01>=b_1^dag|0>, |11>=b_0^dag b_1^dag|0>.
    // Under G(g): |00> -> |00>, b_a^dag -> sum_{a'} g_{a' a} b_{a'}^dag, |11> -> det(g) |11> = |11>.
    let site_mat = |g: &[[C64; 2]; 2]| -> [[C64; 4]; 4] {
        let mut m = [[c64(0.0, 0.0); 4]; 4];
        m[0][0] = c64(1.0, 0.0);
        // bit0 = color 0 -> state 1; bit1 = color 1 -> state 2
        m[1][1] = g[0][0];
        m[2][1] = g[1][0];
        m[1][2] = g[0][1];
        m[2][2] = g[1][1];
        m[3][3] = mat2_det(g);
        m
    };
    let mu = site_mat(g_u);
    let mv = site_mat(g_v);
    let lu = link_left_mat(g_u);
    let rv = link_right_mat(g_v);
    // Combined link action L(g_u) R(g_v)
    let mut lr = [c64(0.0, 0.0); 25];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = c64(0.0, 0.0);
            for k in 0..5 {
                s += lu[i * 5 + k] * rv[k * 5 + j];
            }
            lr[i * 5 + j] = s;
        }
    }

    let dim = 80;
    let mut out = vec![c64(0.0, 0.0); dim * dim];
    for fu_r in 0..4 {
        for fu_c in 0..4 {
            let vu = mu[fu_r][fu_c];
            if vu.norm_sqr() == 0.0 {
                continue;
            }
            for fv_r in 0..4 {
                for fv_c in 0..4 {
                    let vuv = vu * mv[fv_r][fv_c];
                    if vuv.norm_sqr() == 0.0 {
                        continue;
                    }
                    let f_r = fu_r | (fv_r << 2);
                    let f_c = fu_c | (fv_c << 2);
                    for l_r in 0..5 {
                        for l_c in 0..5 {
                            let val = vuv * lr[l_r * 5 + l_c];
                            if val.norm_sqr() > 0.0 {
                                out[(f_r * 5 + l_r) * dim + (f_c * 5 + l_c)] = val;
                            }
                        }
                    }
                }
            }
        }
    }
    out
}

/// Apply a local 125x125 plaquette gate on 3 edges (e0, e1, e2) of a 5^n_edges link state vector
/// (strided over external matter x CKR slices).
fn apply_plaquette_gate_3edges(
    state: &[C64],
    n_edges: usize,
    n_outer: usize,
    edges: [usize; 3],
    gate_125: &[C64],
) -> Vec<C64> {
    let link_dim = 5_usize.pow(n_edges as u32);
    let mut p5 = [1_usize; 8];
    for k in 1..=n_edges {
        p5[k] = p5[k - 1] * 5;
    }
    let s0 = p5[edges[0]];
    let s1 = p5[edges[1]];
    let s2 = p5[edges[2]];
    let out_slices: Vec<Vec<C64>> = (0..n_outer)
        .into_par_iter()
        .map(|outer| {
            let base_in = &state[outer * link_dim..(outer + 1) * link_dim];
            let mut slice_out = vec![c64(0.0, 0.0); link_dim];
            for idx in 0..link_dim {
                let d0 = (idx / s0) % 5;
                let d1 = (idx / s1) % 5;
                let d2 = (idx / s2) % 5;
                if d0 != 0 || d1 != 0 || d2 != 0 {
                    continue;
                }
                let base_idx = idx;
                let mut local_in = [c64(0.0, 0.0); 125];
                for a in 0..5 {
                    for b in 0..5 {
                        for c in 0..5 {
                            local_in[(a * 5 + b) * 5 + c] =
                                base_in[base_idx + a * s0 + b * s1 + c * s2];
                        }
                    }
                }
                for r in 0..125 {
                    let mut acc = c64(0.0, 0.0);
                    let row = &gate_125[r * 125..(r + 1) * 125];
                    for c in 0..125 {
                        acc += row[c] * local_in[c];
                    }
                    let ra = r / 25;
                    let rb = (r / 5) % 5;
                    let rc = r % 5;
                    slice_out[base_idx + ra * s0 + rb * s1 + rc * s2] = acc;
                }
            }
            slice_out
        })
        .collect();
    let mut out = Vec::with_capacity(n_outer * link_dim);
    for sl in out_slices {
        out.extend_from_slice(&sl);
    }
    out
}

/// Apply electric Casimir gate U_E = exp(i g_E sum_e H_E(e)) on all links (diagonal).
fn apply_electric_gate_all_links(
    state: &[C64],
    n_edges: usize,
    n_outer: usize,
    g_e: f64,
) -> Vec<C64> {
    let link_dim = 5_usize.pow(n_edges as u32);
    let phases: Vec<C64> = (0..link_dim)
        .map(|idx| {
            let mut x = idx;
            let mut active = 0_usize;
            for _ in 0..n_edges {
                if x % 5 != 0 {
                    active += 1;
                }
                x /= 5;
            }
            let ang = g_e * 0.75 * (active as f64);
            c64(ang.cos(), ang.sin())
        })
        .collect();
    let mut out = vec![c64(0.0, 0.0); n_outer * link_dim];
    for outer in 0..n_outer {
        let off = outer * link_dim;
        for l in 0..link_dim {
            out[off + l] = state[off + l] * phases[l];
        }
    }
    out
}

/// Apply single-edge gauge-covariant CKR hopping gate:
///   U_hop(e) = exp(i g_h M_e (x) U_e^{CKR}) = cos(g_h M_e) (x) I + i sin(g_h M_e) (x) U_e^{CKR}
/// State indexing: `(ckr_bits * n_fock + fock_idx) * link_dim + link_idx`,
/// where `fock_list` gives the allowed matter Fock bitmasks (e.g. N_f = 1 or N_f = 2 on n_verts sites)
/// and `fock_to_idx` maps a bitmask to its index in `0..n_fock`.
fn apply_edge_ckr_hop_gate(
    state: &[C64],
    n_edges: usize,
    edge_idx: usize,
    u_vert: usize,
    v_vert: usize,
    ckr_z_mask: usize,
    fock_list: &[usize],
    fock_to_idx: &[i32],
    cos_80: &[C64],
    sin_80: &[C64],
    use_ckr: bool,
) -> Vec<C64> {
    let n_ckr = 1_usize << n_edges;
    let n_fock = fock_list.len();
    let link_dim = 5_usize.pow(n_edges as u32);
    let mut p5 = [1_usize; 8];
    for k in 1..=n_edges {
        p5[k] = p5[k - 1] * 5;
    }
    let se = p5[edge_idx];
    let u_shift = 2 * u_vert;
    let v_shift = 2 * v_vert;
    let uv_clear_mask = !((3_usize << u_shift) | (3_usize << v_shift));

    // Precompute for each fock_in: (other_mask, local_4bit) and valid transitions
    let valid_outs: Vec<(usize, Vec<(usize, usize)>)> = fock_list
        .iter()
        .map(|&mask_in| {
            let loc_u = (mask_in >> u_shift) & 3;
            let loc_v = (mask_in >> v_shift) & 3;
            let loc_in = loc_u | (loc_v << 2);
            let rest_mask = mask_in & uv_clear_mask;
            let mut valid_out: Vec<(usize, usize)> = Vec::with_capacity(6);
            for loc_out in 0..16 {
                let m_out = rest_mask | ((loc_out & 3) << u_shift) | (((loc_out >> 2) & 3) << v_shift);
                let fi_out = fock_to_idx[m_out];
                if fi_out >= 0 {
                    valid_out.push((loc_out, fi_out as usize));
                }
            }
            (loc_in, valid_out)
        })
        .collect();

    // Parallelize over destination ckr_out slice!
    // For each ckr_out, contributions come ONLY from ckr_in == ckr_out (cos) and ckr_in == ckr_src_flip (sin)!
    let ckr_slices: Vec<Vec<C64>> = (0..n_ckr)
        .into_par_iter()
        .map(|ckr_out| {
            let mut slice_out = vec![c64(0.0, 0.0); n_fock * link_dim];
            // 1. Diagonal (cos) contribution from ckr_in = ckr_out
            for (fi_in, (loc_in, valid_out)) in valid_outs.iter().enumerate() {
                let in_slice = &state[(ckr_out * n_fock + fi_in) * link_dim..(ckr_out * n_fock + fi_in + 1) * link_dim];
                for link_in in 0..link_dim {
                    let amp = in_slice[link_in];
                    if amp.norm_sqr() == 0.0 {
                        continue;
                    }
                    let le_in = (link_in / se) % 5;
                    let link_base = link_in - le_in * se;
                    let col = loc_in * 5 + le_in;
                    for &(loc_out, fi_out) in valid_out {
                        let out_base = fi_out * link_dim + link_base;
                        for le_out in 0..5 {
                            let cv = cos_80[(loc_out * 5 + le_out) * 80 + col];
                            if cv.norm_sqr() > 0.0 {
                                slice_out[out_base + le_out * se] += cv * amp;
                            }
                        }
                    }
                }
            }
            // 2. Off-diagonal (i * sin * U_e^{CKR}) contribution from ckr_in = ckr_out ^ (1 << edge_idx)
            let (ckr_src, ckr_sgn) = if use_ckr {
                let src = ckr_out ^ (1_usize << edge_idx);
                let parity = (src & ckr_z_mask).count_ones() & 1;
                let sgn = if parity == 1 { -1.0 } else { 1.0 };
                (src, sgn)
            } else {
                (ckr_out, 1.0)
            };
            let i_sgn = c64(0.0, ckr_sgn);
            for (fi_in, (loc_in, valid_out)) in valid_outs.iter().enumerate() {
                let in_slice = &state[(ckr_src * n_fock + fi_in) * link_dim..(ckr_src * n_fock + fi_in + 1) * link_dim];
                for link_in in 0..link_dim {
                    let amp = in_slice[link_in];
                    if amp.norm_sqr() == 0.0 {
                        continue;
                    }
                    let le_in = (link_in / se) % 5;
                    let link_base = link_in - le_in * se;
                    let col = loc_in * 5 + le_in;
                    for &(loc_out, fi_out) in valid_out {
                        let out_base = fi_out * link_dim + link_base;
                        for le_out in 0..5 {
                            let sv = sin_80[(loc_out * 5 + le_out) * 80 + col];
                            if sv.norm_sqr() > 0.0 {
                                slice_out[out_base + le_out * se] += i_sgn * sv * amp;
                            }
                        }
                    }
                }
            }
            slice_out
        })
        .collect();
    let mut out = Vec::with_capacity(n_ckr * n_fock * link_dim);
    for sl in ckr_slices {
        out.extend_from_slice(&sl);
    }
    out
}

/// Apply vertex 2T Gauss-law operator G_x(g) on the full unprojected Hilbert space
/// (acts on matter at vertex x AND all links incident to x: L(g) on outgoing, R(g) on incoming).
fn apply_vertex_2t_gauss(
    state: &[C64],
    n_edges: usize,
    edges: &[(usize, usize)],
    vertex: usize,
    g: &[[C64; 2]; 2],
    fock_list: &[usize],
    fock_to_idx: &[i32],
    n_ckr: usize,
) -> Vec<C64> {
    let n_fock = fock_list.len();
    let link_dim = 5_usize.pow(n_edges as u32);
    let mut p5 = [1_usize; 8];
    for k in 1..=n_edges {
        p5[k] = p5[k - 1] * 5;
    }

    // Step 1: act on matter at `vertex`
    let shift = 2 * vertex;
    let clear_mask = !(3_usize << shift);
    let mut sm = [[c64(0.0, 0.0); 4]; 4];
    sm[0][0] = c64(1.0, 0.0);
    sm[1][1] = g[0][0];
    sm[2][1] = g[1][0];
    sm[1][2] = g[0][1];
    sm[2][2] = g[1][1];
    sm[3][3] = mat2_det(g);

    let mut cur = vec![c64(0.0, 0.0); state.len()];
    for ckr in 0..n_ckr {
        for (fi_in, &mask_in) in fock_list.iter().enumerate() {
            let loc_in = (mask_in >> shift) & 3;
            let rest = mask_in & clear_mask;
            let in_off = (ckr * n_fock + fi_in) * link_dim;
            for loc_out in 0..4 {
                let coeff = sm[loc_out][loc_in];
                if coeff.norm_sqr() == 0.0 {
                    continue;
                }
                let fi_out = fock_to_idx[rest | (loc_out << shift)];
                if fi_out < 0 {
                    continue;
                }
                let out_off = (ckr * n_fock + (fi_out as usize)) * link_dim;
                for l in 0..link_dim {
                    cur[out_off + l] += coeff * state[in_off + l];
                }
            }
        }
    }

    // Step 2: act on each incident link
    let lg = link_left_mat(g);
    let rg = link_right_mat(g);
    let n_outer = n_ckr * n_fock;
    for (ei, &(u, v)) in edges.iter().enumerate() {
        let act_mat = if u == vertex {
            Some(&lg)
        } else if v == vertex {
            Some(&rg)
        } else {
            None
        };
        if let Some(m5) = act_mat {
            let se = p5[ei];
            let mut next = vec![c64(0.0, 0.0); cur.len()];
            for outer in 0..n_outer {
                let off = outer * link_dim;
                for idx in 0..link_dim {
                    if (idx / se) % 5 != 0 {
                        continue;
                    }
                    let mut loc = [c64(0.0, 0.0); 5];
                    for c in 0..5 {
                        loc[c] = cur[off + idx + c * se];
                    }
                    for r in 0..5 {
                        let mut acc = c64(0.0, 0.0);
                        for c in 0..5 {
                            acc += m5[r * 5 + c] * loc[c];
                        }
                        next[off + idx + r * se] = acc;
                    }
                }
            }
            cur = next;
        }
    }
    cur
}

/// Apply vertex Z_2 CKR Gauss-law operator G_x^{CKR} = (-1)^{n_x} prod_{e incident x} Z_e.
fn apply_vertex_ckr_gauss(
    state: &[C64],
    n_edges: usize,
    edges: &[(usize, usize)],
    vertex: usize,
    fock_list: &[usize],
) -> Vec<C64> {
    let n_ckr = 1_usize << n_edges;
    let n_fock = fock_list.len();
    let link_dim = 5_usize.pow(n_edges as u32);
    let mut inc_mask = 0_usize;
    for (ei, &(u, v)) in edges.iter().enumerate() {
        if u == vertex || v == vertex {
            inc_mask |= 1_usize << ei;
        }
    }
    let shift = 2 * vertex;
    let mut out = vec![c64(0.0, 0.0); state.len()];
    for ckr in 0..n_ckr {
        let z_par = (ckr & inc_mask).count_ones() & 1;
        for (fi, &mask) in fock_list.iter().enumerate() {
            let n_par = ((mask >> shift) & 3).count_ones() & 1;
            let sgn = if (z_par ^ n_par) == 1 { -1.0 } else { 1.0 };
            let off = (ckr * n_fock + fi) * link_dim;
            for l in 0..link_dim {
                out[off + l] = state[off + l] * sgn;
            }
        }
    }
    out
}

#[derive(Serialize, Debug, Clone)]
struct MultiPlaquetteQcaAudit {
    group_2t_order: usize,
    group_a4_order: usize,
    group_2t_unitarity_err: f64,
    group_2t_det_err: f64,
    link_lr_comm_err: f64,
    link_w_covariance_err: f64,
    // Local 80-dim edge gate audit
    local_hop_unitarity_err: f64,
    local_hop_gauss_2t_err: f64,
    local_electric_hop_noncomm_norm: f64,
    local_zero_link_gauss_violation: f64,
    // 3D 2-plaquette orthogonal hinge (V=4, E=5, P=2, full unprojected dim = 800,000 for N_f=1)
    hinge_vertices: usize,
    hinge_edges: usize,
    hinge_plaquettes: usize,
    hinge_full_unprojected_dim: usize,
    hinge_u_dyn_unitarity_err: f64,
    hinge_u_dyn_2t_gauss_max_err: f64,
    hinge_u_dyn_ckr_gauss_max_err: f64,
    hinge_ckr_plaquette_comm_max_err: f64,
    hinge_comm_ue_uhop_norm: f64,
    hinge_comm_ub_ue_norm: f64,
    hinge_comm_ub_uhop_norm: f64,
    hinge_zero_link_gauss_violation: f64,
    // 3D 4-plaquette tetrahedron (V=4, E=6, P=4, pure-link dim = 15,625)
    tet_plaquettes: usize,
    tet_link_dim: usize,
    tet_ub_ue_unitarity_err: f64,
    tet_ub_ue_2t_gauss_max_err: f64,
    tet_comm_ub_ue_norm: f64,
    tet_comm_p0_p1_norm: f64,
    // CKR 3D edge algebra audit on the 4-plaquette tetrahedron
    ckr_shared_vertex_anticomm_err: f64,
    ckr_disjoint_edge_comm_err: f64,
}

fn run_part1a_multiplaquette_qca(g2t: &[[[C64; 2]; 2]], u2t_err: f64, d2t_err: f64, a4_ord: usize) -> MultiPlaquetteQcaAudit {
    // 1. Verify [L(g), R(h)] = 0 and W covariance on the 5-dim 2T quantum link
    let mut link_lr_comm_err = 0.0_f64;
    let mut link_w_cov_err = 0.0_f64;
    let mut w_ops = [[[c64(0.0, 0.0); 25]; 2]; 2];
    for a in 0..2 {
        for b in 0..2 {
            w_ops[a][b] = link_w_op(a, b);
        }
    }
    for gx in g2t.iter() {
        let lx = link_left_mat(gx);
        for gy in g2t.iter() {
            let ry = link_right_mat(gy);
            link_lr_comm_err = link_lr_comm_err.max(dense_commutator_norm(5, &lx, &ry));
        }
    }
    // Check W covariance across a representative grid of 2T pairs (all 24 x 6 generators)
    for gx in g2t.iter() {
        let lx = link_left_mat(gx);
        let lxd = dense_dag(5, &lx);
        for &gy_idx in &[0_usize, 1, 2, 4, 8, 17] {
            let gy = &g2t[gy_idx];
            let gyd = mat2_dag(gy);
            let ry = link_right_mat(gy);
            let ryd = dense_dag(5, &ry);
            let lr = dense_mul(5, &lx, &ry);
            let lrd = dense_mul(5, &ryd, &lxd);
            for a in 0..2 {
                for b in 0..2 {
                    let lhs = dense_mul(5, &dense_mul(5, &lr, &w_ops[a][b]), &lrd);
                    let mut rhs = [c64(0.0, 0.0); 25];
                    for ap in 0..2 {
                        for bp in 0..2 {
                            let coeff = gx[ap][a] * gyd[b][bp];
                            for idx in 0..25 {
                                rhs[idx] += coeff * w_ops[ap][bp][idx];
                            }
                        }
                    }
                    let mut d = 0.0;
                    for idx in 0..25 {
                        d += (lhs[idx] - rhs[idx]).norm_sqr();
                    }
                    link_w_cov_err = link_w_cov_err.max(d.sqrt());
                }
            }
        }
    }

    // 2. Local 80x80 edge gate audit (U_hop(e) = exp(i g_h M_e), exact 2T Gauss covariance, [U_E, U_hop] != 0)
    let g_h = 0.55_f64;
    let g_e = 0.70_f64;
    let g_b = 0.35_f64;
    let m_hop_80 = build_local_edge_hop_80(false);
    let (u_hop_80, _herm_err_hop) = hermitian_expi(80, &m_hop_80, g_h);
    let (cos_hop_80, sin_hop_80, _) = hermitian_cos_sin(80, &m_hop_80, g_h);
    let local_hop_unitarity_err = dense_unitarity_err(80, &u_hop_80);

    // Local electric gate on 80-dim edge
    let mut u_e_80 = vec![c64(0.0, 0.0); 80 * 80];
    for f in 0..16 {
        for l in 0..5 {
            let idx = f * 5 + l;
            let ang = if l == 0 { 0.0 } else { g_e * 0.75 };
            u_e_80[idx * 80 + idx] = c64(ang.cos(), ang.sin());
        }
    }
    let local_electric_hop_noncomm_norm = dense_commutator_norm(80, &u_e_80, &u_hop_80);

    // Check [U_hop(e), G_u(g_u) G_v(g_v)] = 0 across all 24 elements of 2T
    let id2 = [[c64(1.0, 0.0), c64(0.0, 0.0)], [c64(0.0, 0.0), c64(1.0, 0.0)]];
    let mut local_hop_gauss_2t_err = 0.0_f64;
    for g in g2t.iter() {
        let gu = build_local_edge_gauge_80(g, &id2);
        let gv = build_local_edge_gauge_80(&id2, g);
        local_hop_gauss_2t_err = local_hop_gauss_2t_err.max(dense_commutator_norm(80, &u_hop_80, &gu));
        local_hop_gauss_2t_err = local_hop_gauss_2t_err.max(dense_commutator_norm(80, &u_hop_80, &gv));
    }

    // Frozen 0-link negative control on 16-dim matter space: b_u^dag I_2 b_v + h.c. fails G_u(Q_i)
    let mut m_frozen_16 = vec![c64(0.0, 0.0); 16 * 16];
    for f_in in 0..16 {
        for a in 0..2 {
            // move color a from v to u
            let bv = 2 + a;
            let bu = a;
            if ((f_in >> bv) & 1 == 1) && ((f_in >> bu) & 1 == 0) {
                let f_out = (f_in ^ (1 << bv)) | (1 << bu);
                m_frozen_16[f_out * 16 + f_in] += c64(1.0, 0.0);
                m_frozen_16[f_in * 16 + f_out] += c64(1.0, 0.0);
            }
        }
    }
    let (u_frozen_16, _) = hermitian_expi(16, &m_frozen_16, g_h);
    let qi = &g2t[2]; // i = [[0, 1], [-1, 0]]
    let mut gu_16 = vec![c64(0.0, 0.0); 16 * 16];
    let mut sm = [[c64(0.0, 0.0); 4]; 4];
    sm[0][0] = c64(1.0, 0.0);
    sm[1][1] = qi[0][0];
    sm[2][1] = qi[1][0];
    sm[1][2] = qi[0][1];
    sm[2][2] = qi[1][1];
    sm[3][3] = mat2_det(qi);
    for fu_r in 0..4 {
        for fu_c in 0..4 {
            for fv in 0..4 {
                gu_16[(fu_r | (fv << 2)) * 16 + (fu_c | (fv << 2))] = sm[fu_r][fu_c];
            }
        }
    }
    let local_zero_link_gauss_violation = dense_commutator_norm(16, &u_frozen_16, &gu_16);

    // 3. Exact 125x125 triangular plaquette unitary gate U_B(p) = exp(i g_B H_B(p))
    let hb_tri = build_triangle_plaquette_hb();
    let (ub_tri_125, _hb_herm_err) = hermitian_expi(125, &hb_tri, g_b);

    // 4. 3D 2-Plaquette Orthogonal Hinge (V=4, E=5, P=2: xy-plaquette and xz-plaquette sharing e0=(0->1))
    //    Vertices: 0=(0,0,0), 1=(1,0,0), 2=(0,1,0), 3=(0,0,1)
    //    Edges: e0=(0->1), e1=(1->2), e2=(2->0), e3=(1->3), e4=(3->0)
    //    Plaquettes: p_xy=(e0, e1, e2), p_xz=(e0, e3, e4)
    let hinge_edges: Vec<(usize, usize)> = vec![(0, 1), (1, 2), (2, 0), (1, 3), (3, 0)];
    let hinge_plaqs: Vec<[usize; 3]> = vec![[0, 1, 2], [0, 3, 4]];
    let n_edges_h = 5;
    let n_ckr_h = 1_usize << n_edges_h; // 32
    let link_dim_h = 5_usize.pow(n_edges_h as u32); // 3,125

    // CKR local Z-masks: edge e multiplies Z_{e'} for all e' < e sharing a vertex with e.
    let build_ckr_z_masks = |edges: &[(usize, usize)]| -> Vec<usize> {
        let mut masks = vec![0_usize; edges.len()];
        for e in 0..edges.len() {
            let (u, v) = edges[e];
            for ep in 0..e {
                let (up, vp) = edges[ep];
                if u == up || u == vp || v == up || v == vp {
                    masks[e] |= 1_usize << ep;
                }
            }
        }
        masks
    };
    let hinge_z_masks = build_ckr_z_masks(&hinge_edges);

    // 1-fermion Fock basis on 4 vertices (8 states -> full unprojected dim = 32 * 8 * 3,125 = 800,000!)
    let mut fock_1p: Vec<usize> = Vec::with_capacity(8);
    let mut fock_1p_map = vec![-1_i32; 256];
    for bit in 0..8 {
        let m = 1_usize << bit;
        fock_1p_map[m] = fock_1p.len() as i32;
        fock_1p.push(m);
    }
    let hinge_dim = n_ckr_h * fock_1p.len() * link_dim_h;

    // Deterministic normalized unprojected test vector with non-zero support across all sectors
    let mut rng = SplitMix64::new(0x51a7_2026_2701_cafe);
    let mut psi = vec![c64(0.0, 0.0); hinge_dim];
    for ckr in 0..n_ckr_h {
        for fi in 0..fock_1p.len() {
            for l in (0..link_dim_h).step_by(7) {
                let re = rng.next_unit() - 0.5;
                let im = rng.next_unit() - 0.5;
                psi[(ckr * fock_1p.len() + fi) * link_dim_h + l] = c64(re, im);
            }
        }
    }
    let nrm = vec_norm(&psi);
    for z in &mut psi {
        *z /= nrm;
    }

    let apply_ub_h = |v: &[C64]| -> Vec<C64> {
        let v1 = apply_plaquette_gate_3edges(v, n_edges_h, n_ckr_h * fock_1p.len(), hinge_plaqs[0], &ub_tri_125);
        apply_plaquette_gate_3edges(&v1, n_edges_h, n_ckr_h * fock_1p.len(), hinge_plaqs[1], &ub_tri_125)
    };
    let apply_ue_h = |v: &[C64]| -> Vec<C64> {
        apply_electric_gate_all_links(v, n_edges_h, n_ckr_h * fock_1p.len(), g_e)
    };
    let apply_uhop_h = |v: &[C64]| -> Vec<C64> {
        let mut cur = v.to_vec();
        for (ei, &(u, w)) in hinge_edges.iter().enumerate() {
            cur = apply_edge_ckr_hop_gate(
                &cur, n_edges_h, ei, u, w, hinge_z_masks[ei], &fock_1p, &fock_1p_map, &cos_hop_80, &sin_hop_80, true,
            );
        }
        cur
    };
    let apply_udyn_h = |v: &[C64]| -> Vec<C64> {
        let v1 = apply_uhop_h(v);
        let v2 = apply_ue_h(&v1);
        apply_ub_h(&v2)
    };

    // Unitarity on full 800,000-dim state: ||U_dyn^dag U_dyn |psi> - |psi>||
    let (ub_tri_inv, _) = hermitian_expi(125, &hb_tri, -g_b);
    let (cos_hop_inv, sin_hop_inv, _) = hermitian_cos_sin(80, &m_hop_80, -g_h);
    let u_psi = apply_udyn_h(&psi);
    let mut back = apply_plaquette_gate_3edges(&u_psi, n_edges_h, n_ckr_h * fock_1p.len(), hinge_plaqs[1], &ub_tri_inv);
    back = apply_plaquette_gate_3edges(&back, n_edges_h, n_ckr_h * fock_1p.len(), hinge_plaqs[0], &ub_tri_inv);
    back = apply_electric_gate_all_links(&back, n_edges_h, n_ckr_h * fock_1p.len(), -g_e);
    for ei in (0..hinge_edges.len()).rev() {
        let (u, w) = hinge_edges[ei];
        back = apply_edge_ckr_hop_gate(
            &back, n_edges_h, ei, u, w, hinge_z_masks[ei], &fock_1p, &fock_1p_map, &cos_hop_inv, &sin_hop_inv, true,
        );
    }
    let hinge_u_dyn_unitarity_err = vec_diff_norm(&back, &psi);

    // Exact 2T Gauss-law commutation at ALL 4 vertices across a generating + conjugacy-class cover of 2T
    // (indices 1=-1, 2=Q_i, 4=Q_j, 6=Q_k, 8=H, 13=H^2, 19=-Q_i H: generates the entire 24-element 2T!)
    let mut hinge_u_dyn_2t_gauss_max_err = 0.0_f64;
    for vertex in 0..4 {
        for &g_idx in &[1_usize, 2, 4, 6, 8, 13] {
            let g = &g2t[g_idx];
            let g_psi = apply_vertex_2t_gauss(&psi, n_edges_h, &hinge_edges, vertex, g, &fock_1p, &fock_1p_map, n_ckr_h);
            let u_g_psi = apply_udyn_h(&g_psi);
            let g_u_psi = apply_vertex_2t_gauss(&u_psi, n_edges_h, &hinge_edges, vertex, g, &fock_1p, &fock_1p_map, n_ckr_h);
            hinge_u_dyn_2t_gauss_max_err = hinge_u_dyn_2t_gauss_max_err.max(vec_diff_norm(&u_g_psi, &g_u_psi));
        }
    }

    // Exact Z_2 CKR Gauss-law commutation at ALL 4 vertices simultaneously!
    let mut hinge_u_dyn_ckr_gauss_max_err = 0.0_f64;
    for vertex in 0..4 {
        let gc_psi = apply_vertex_ckr_gauss(&psi, n_edges_h, &hinge_edges, vertex, &fock_1p);
        let u_gc_psi = apply_udyn_h(&gc_psi);
        let gc_u_psi = apply_vertex_ckr_gauss(&u_psi, n_edges_h, &hinge_edges, vertex, &fock_1p);
        hinge_u_dyn_ckr_gauss_max_err = hinge_u_dyn_ckr_gauss_max_err.max(vec_diff_norm(&u_gc_psi, &gc_u_psi));
    }

    // Exact 2-form CKR plaquette loop conservation: [U_dyn, W_p^{CKR}] = 0 on both 3D hinge plaquettes
    // where W_p^{CKR} = U_{e_a}^{CKR} U_{e_b}^{CKR} U_{e_c}^{CKR} around p_xy=(0,1,2) and p_xz=(0,3,4).
    let apply_ckr_edge_on_hinge = |state: &[C64], edge_idx: usize| -> Vec<C64> {
        let zm = hinge_z_masks[edge_idx];
        let slice_len = fock_1p.len() * link_dim_h;
        let mut out = vec![c64(0.0, 0.0); state.len()];
        for ckr_in in 0..n_ckr_h {
            let ckr_out = ckr_in ^ (1_usize << edge_idx);
            let sgn = if ((ckr_in & zm).count_ones() & 1) == 1 { -1.0 } else { 1.0 };
            let in_sl = &state[ckr_in * slice_len..(ckr_in + 1) * slice_len];
            let out_sl = &mut out[ckr_out * slice_len..(ckr_out + 1) * slice_len];
            for i in 0..slice_len {
                out_sl[i] = in_sl[i] * sgn;
            }
        }
        out
    };
    let mut hinge_ckr_plaquette_comm_max_err = 0.0_f64;
    for &[ea, eb, ec] in &hinge_plaqs {
        let wp_psi = apply_ckr_edge_on_hinge(
            &apply_ckr_edge_on_hinge(&apply_ckr_edge_on_hinge(&psi, ec), eb),
            ea,
        );
        let u_wp_psi = apply_udyn_h(&wp_psi);
        let wp_u_psi = apply_ckr_edge_on_hinge(
            &apply_ckr_edge_on_hinge(&apply_ckr_edge_on_hinge(&u_psi, ec), eb),
            ea,
        );
        hinge_ckr_plaquette_comm_max_err =
            hinge_ckr_plaquette_comm_max_err.max(vec_diff_norm(&u_wp_psi, &wp_u_psi));
    }

    // Direct 800,000-dim hinge 0-link frozen negative control:
    // Apply frozen-link hopping (W_e -> I_2 on link space) on edge e0=(0->1) directly to |psi>
    // and measure ||[U_hop^{frozen}(e0), G_0(Q_i)] |psi>||!
    let mut cos_froz_80 = vec![c64(0.0, 0.0); 80 * 80];
    let mut sin_froz_80 = vec![c64(0.0, 0.0); 80 * 80];
    let (cos_f16, sin_f16, _) = hermitian_cos_sin(16, &m_frozen_16, g_h);
    for fr in 0..16 {
        for fc in 0..16 {
            let cv = cos_f16[fr * 16 + fc];
            let sv = sin_f16[fr * 16 + fc];
            for l in 0..5 {
                cos_froz_80[(fr * 5 + l) * 80 + (fc * 5 + l)] = cv;
                sin_froz_80[(fr * 5 + l) * 80 + (fc * 5 + l)] = sv;
            }
        }
    }
    let g0_qi_psi = apply_vertex_2t_gauss(&psi, n_edges_h, &hinge_edges, 0, qi, &fock_1p, &fock_1p_map, n_ckr_h);
    let froz_g0 = apply_edge_ckr_hop_gate(
        &g0_qi_psi, n_edges_h, 0, 0, 1, hinge_z_masks[0], &fock_1p, &fock_1p_map, &cos_froz_80, &sin_froz_80, true,
    );
    let froz_psi = apply_edge_ckr_hop_gate(
        &psi, n_edges_h, 0, 0, 1, hinge_z_masks[0], &fock_1p, &fock_1p_map, &cos_froz_80, &sin_froz_80, true,
    );
    let g0_froz = apply_vertex_2t_gauss(&froz_psi, n_edges_h, &hinge_edges, 0, qi, &fock_1p, &fock_1p_map, n_ckr_h);
    let hinge_zero_link_gauss_violation = vec_diff_norm(&froz_g0, &g0_froz);

    // Strict non-commutation witnesses on the full 3D hinge Hilbert space:
    //   ||[U_E, U_hop] |psi>||, ||[U_B, U_E] |psi>||, ||[U_B, U_hop] |psi>||
    let ue_uhop = apply_ue_h(&apply_uhop_h(&psi));
    let uhop_ue = apply_uhop_h(&apply_ue_h(&psi));
    let hinge_comm_ue_uhop_norm = vec_diff_norm(&ue_uhop, &uhop_ue);

    let ub_ue = apply_ub_h(&apply_ue_h(&psi));
    let ue_ub = apply_ue_h(&apply_ub_h(&psi));
    let hinge_comm_ub_ue_norm = vec_diff_norm(&ub_ue, &ue_ub);

    let ub_uhop = apply_ub_h(&apply_uhop_h(&psi));
    let uhop_ub = apply_uhop_h(&apply_ub_h(&psi));
    let hinge_comm_ub_uhop_norm = vec_diff_norm(&ub_uhop, &uhop_ub);

    // 5. 3D 4-Plaquette Tetrahedron (V=4, E=6, P=4, pure-link dim = 5^6 = 15,625)
    //    Edges: e0=(0->1), e1=(1->2), e2=(2->0), e3=(1->3), e4=(3->0), e5=(2->3)
    //    4 non-coplanar 3D plaquettes: (e0,e1,e2), (e0,e3,e4), (e1,e5,e3_rev)->orient cleanly:
    //    Let's orient the 4 triangular faces consistently:
    //    For e5=(2->3), face (0,2,3) has 0->2 (rev e2), 2->3 (e5), 3->0 (e4)!
    //    To use the exact oriented U_B(p) on all 4 faces, flip link reversal R<->L via transpose/swap
    //    on reversed edges. Even cleaner: define a helper for directed edge reversal on 5-dim link!
    let tet_edges: Vec<(usize, usize)> = vec![(0, 1), (1, 2), (2, 0), (1, 3), (3, 0), (2, 3)];
    let tet_z_masks = build_ckr_z_masks(&tet_edges);

    // Verify exact CKR algebra on the 6 edges of the 3D tetrahedron (2^6 = 64 dim):
    // Shared-vertex edges anticommute ({U_a, U_b} = 0), disjoint opposite edges commute ([U_a, U_b] = 0)!
    let n_ckr_t = 64_usize;
    let apply_ckr_u = |e: usize, v: &[f64]| -> Vec<f64> {
        let mut out = vec![0.0_f64; n_ckr_t];
        let zm = tet_z_masks[e];
        for c in 0..n_ckr_t {
            let sgn = if ((c & zm).count_ones() & 1) == 1 { -1.0 } else { 1.0 };
            out[c ^ (1 << e)] += sgn * v[c];
        }
        out
    };
    let mut ckr_anticomm_err = 0.0_f64;
    let mut ckr_comm_err = 0.0_f64;
    for e1 in 0..6 {
        for e2 in (e1 + 1)..6 {
            let (u1, v1) = tet_edges[e1];
            let (u2, v2) = tet_edges[e2];
            let shared = u1 == u2 || u1 == v2 || v1 == u2 || v1 == v2;
            for basis in 0..n_ckr_t {
                let mut evec = vec![0.0_f64; n_ckr_t];
                evec[basis] = 1.0;
                let ab = apply_ckr_u(e1, &apply_ckr_u(e2, &evec));
                let ba = apply_ckr_u(e2, &apply_ckr_u(e1, &evec));
                let mut d = 0.0;
                for i in 0..n_ckr_t {
                    let diff = if shared { ab[i] + ba[i] } else { ab[i] - ba[i] };
                    d += diff * diff;
                }
                if shared {
                    ckr_anticomm_err = ckr_anticomm_err.max(d.sqrt());
                } else {
                    ckr_comm_err = ckr_comm_err.max(d.sqrt());
                }
            }
        }
    }

    // Build oriented plaquette gate with optional edge-orientation reversal flag per edge.
    // Reversing edge e=(u->v) to (v->u) replaces W_e^{a b} by (W_e^{b a})^dag = |0><b,a| + eps_{b b'} eps_{a a'} |b',a'><0|!
    // Check: under L_e(g_u) R_e(g_v), (W_e^{b a})^dag transforms as U(g_v)_{a' a} (W^{b' a'})^dag U(g_u)^dag_{b b'},
    // which is the EXACT reversed link operator from v -> u!
    let build_oriented_tri_hb = |rev: [bool; 3]| -> Vec<C64> {
        let n = 125;
        let mut hb = vec![c64(0.0, 0.0); n * n];
        let mut w_for_slot = [[[[c64(0.0, 0.0); 25]; 2]; 2]; 3];
        for s in 0..3 {
            for a in 0..2 {
                for b in 0..2 {
                    if !rev[s] {
                        w_for_slot[s][a][b] = w_ops[a][b];
                    } else {
                        // (W^{b a})^dag
                        let wba = &w_ops[b][a];
                        let mut m = [c64(0.0, 0.0); 25];
                        for r in 0..5 {
                            for c in 0..5 {
                                m[r * 5 + c] = wba[c * 5 + r].conj();
                            }
                        }
                        w_for_slot[s][a][b] = m;
                    }
                }
            }
        }
        for a in 0..2 {
            for b in 0..2 {
                for c in 0..2 {
                    let w1 = &w_for_slot[0][a][b];
                    let w2 = &w_for_slot[1][b][c];
                    let w3 = &w_for_slot[2][c][a];
                    for r1 in 0..5 {
                        for c1 in 0..5 {
                            let v1 = w1[r1 * 5 + c1];
                            if v1.norm_sqr() == 0.0 { continue; }
                            for r2 in 0..5 {
                                for c2 in 0..5 {
                                    let v12 = v1 * w2[r2 * 5 + c2];
                                    if v12.norm_sqr() == 0.0 { continue; }
                                    for r3 in 0..5 {
                                        for c3 in 0..5 {
                                            let v = v12 * w3[r3 * 5 + c3];
                                            if v.norm_sqr() == 0.0 { continue; }
                                            let row = (r1 * 5 + r2) * 5 + r3;
                                            let col = (c1 * 5 + c2) * 5 + c3;
                                            hb[row * n + col] += v;
                                            hb[col * n + row] += v.conj();
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        hb
    };

    // 4 faces of the 3D tetrahedron:
    //   p0: 0->1 (e0, F), 1->2 (e1, F), 2->0 (e2, F)
    //   p1: 0->1 (e0, F), 1->3 (e3, F), 3->0 (e4, F)
    //   p2: 0->2 (e2, T), 2->3 (e5, F), 3->0 (e4, F)
    //   p3: 1->2 (e1, F), 2->3 (e5, F), 3->1 (e3, T)
    let tet_faces: [([usize; 3], [bool; 3]); 4] = [
        ([0, 1, 2], [false, false, false]),
        ([0, 3, 4], [false, false, false]),
        ([2, 5, 4], [true, false, false]),
        ([1, 5, 3], [false, false, true]),
    ];
    let tet_gates: Vec<Vec<C64>> = tet_faces
        .iter()
        .map(|(_, rev)| hermitian_expi(125, &build_oriented_tri_hb(*rev), g_b).0)
        .collect();
    let tet_gates_inv: Vec<Vec<C64>> = tet_faces
        .iter()
        .map(|(_, rev)| hermitian_expi(125, &build_oriented_tri_hb(*rev), -g_b).0)
        .collect();

    let tet_dim = 5_usize.pow(6); // 15,625
    let mut psi_tet = vec![c64(0.0, 0.0); tet_dim];
    for i in 0..tet_dim {
        psi_tet[i] = c64(rng.next_unit() - 0.5, rng.next_unit() - 0.5);
    }
    let tnrm = vec_norm(&psi_tet);
    for z in &mut psi_tet {
        *z /= tnrm;
    }

    let apply_tet_ub = |v: &[C64]| -> Vec<C64> {
        let mut cur = v.to_vec();
        for f in 0..4 {
            cur = apply_plaquette_gate_3edges(&cur, 6, 1, tet_faces[f].0, &tet_gates[f]);
        }
        cur
    };
    let apply_tet_ub_ue = |v: &[C64]| -> Vec<C64> {
        let ve = apply_electric_gate_all_links(v, 6, 1, g_e);
        apply_tet_ub(&ve)
    };
    let u_tet = apply_tet_ub_ue(&psi_tet);
    let mut back_tet = u_tet.clone();
    for f in (0..4).rev() {
        back_tet = apply_plaquette_gate_3edges(&back_tet, 6, 1, tet_faces[f].0, &tet_gates_inv[f]);
    }
    back_tet = apply_electric_gate_all_links(&back_tet, 6, 1, -g_e);
    let tet_ub_ue_unitarity_err = vec_diff_norm(&back_tet, &psi_tet);

    let fock_0p = vec![0_usize];
    let mut fock_0p_map = vec![-1_i32; 256];
    fock_0p_map[0] = 0;
    let mut tet_ub_ue_2t_gauss_max_err = 0.0_f64;
    for vertex in 0..4 {
        for g in g2t.iter() {
            let g_psi = apply_vertex_2t_gauss(&psi_tet, 6, &tet_edges, vertex, g, &fock_0p, &fock_0p_map, 1);
            let u_g = apply_tet_ub_ue(&g_psi);
            let g_u = apply_vertex_2t_gauss(&u_tet, 6, &tet_edges, vertex, g, &fock_0p, &fock_0p_map, 1);
            tet_ub_ue_2t_gauss_max_err = tet_ub_ue_2t_gauss_max_err.max(vec_diff_norm(&u_g, &g_u));
        }
    }
    let tet_ub_ue_v = apply_tet_ub(&apply_electric_gate_all_links(&psi_tet, 6, 1, g_e));
    let tet_ue_ub_v = apply_electric_gate_all_links(&apply_tet_ub(&psi_tet), 6, 1, g_e);
    let tet_comm_ub_ue_norm = vec_diff_norm(&tet_ub_ue_v, &tet_ue_ub_v);

    let p0_p1 = apply_plaquette_gate_3edges(
        &apply_plaquette_gate_3edges(&psi_tet, 6, 1, tet_faces[1].0, &tet_gates[1]),
        6, 1, tet_faces[0].0, &tet_gates[0],
    );
    let p1_p0 = apply_plaquette_gate_3edges(
        &apply_plaquette_gate_3edges(&psi_tet, 6, 1, tet_faces[0].0, &tet_gates[0]),
        6, 1, tet_faces[1].0, &tet_gates[1],
    );
    let tet_comm_p0_p1_norm = vec_diff_norm(&p0_p1, &p1_p0);

    MultiPlaquetteQcaAudit {
        group_2t_order: g2t.len(),
        group_a4_order: a4_ord,
        group_2t_unitarity_err: u2t_err,
        group_2t_det_err: d2t_err,
        link_lr_comm_err,
        link_w_covariance_err: link_w_cov_err,
        local_hop_unitarity_err,
        local_hop_gauss_2t_err,
        local_electric_hop_noncomm_norm,
        local_zero_link_gauss_violation,
        hinge_vertices: 4,
        hinge_edges: 5,
        hinge_plaquettes: 2,
        hinge_full_unprojected_dim: hinge_dim,
        hinge_u_dyn_unitarity_err,
        hinge_u_dyn_2t_gauss_max_err,
        hinge_u_dyn_ckr_gauss_max_err,
        hinge_ckr_plaquette_comm_max_err,
        hinge_comm_ue_uhop_norm,
        hinge_comm_ub_ue_norm,
        hinge_comm_ub_uhop_norm,
        hinge_zero_link_gauss_violation,
        tet_plaquettes: 4,
        tet_link_dim: tet_dim,
        tet_ub_ue_unitarity_err,
        tet_ub_ue_2t_gauss_max_err,
        tet_comm_ub_ue_norm,
        tet_comm_p0_p1_norm,
        ckr_shared_vertex_anticomm_err: ckr_anticomm_err,
        ckr_disjoint_edge_comm_err: ckr_comm_err,
    }
}

// =================================================================================================
// SECTION 1B. LIVE 2-DEFECT 3D T-JUNCTION BRAIDING (B-45), PAULI EXCLUSION, AND 2pi MONODROMY
// =================================================================================================

#[derive(Serialize, Debug, Clone)]
struct TwoDefectBraidingAudit {
    tjunction_hilbert_dim: usize,
    initial_state_norm: f64,
    initial_state_2t_gauss_max_err: f64,
    initial_state_ckr_gauss_max_err: f64,
    // Identical spin-color symmetric (j=1) 2-defect exchange (fermionic = -1, bosonic control = +1)
    algebraic_ckr_exchange_re: f64,
    algebraic_ckr_exchange_im: f64,
    live_unitary_ckr_exchange_re: f64,
    live_unitary_ckr_exchange_im: f64,
    trotter32_ckr_exchange_re: f64,
    trotter32_ckr_exchange_im: f64,
    live_ckr_exchange_state_err: f64,
    // Paired bosonic control (Z_2 CKR flux attachment removed -> +1)
    bosonic_control_exchange_re: f64,
    bosonic_control_exchange_im: f64,
    bosonic_control_state_err: f64,
    // Antisymmetric color-singlet (j=0) 2-defect cross-check: (-1)_CKR * (-1)_color = +1 (fermion) vs -1 (boson)
    singlet_ckr_exchange_re: f64,
    singlet_boson_exchange_re: f64,
    // Exact Pauli exclusion (same spin-color double occupancy = 0 vs opposite spin-color = 1)
    pauli_same_color_double_occ_amp: f64,
    pauli_opposite_color_double_occ_amp: f64,
    // Separate bare 2x2 fundamental 2T vs 3x3 adjoint A_4 2pi center monodromy check (-1 vs +1)
    single_defect_2pi_monodromy_re: f64,
    single_defect_32step_su2_monodromy_re: f64,
    adjoint_a4_2pi_boson_control_re: f64,
}

fn run_part1b_live_two_defect_braiding(g2t: &[[[C64; 2]; 2]]) -> TwoDefectBraidingAudit {
    // 3D T-junction: hub 0=(0,0,0), arm 1=(1,0,0), arm 2=(0,1,0), arm 3=(0,0,1)
    // Edges: e0=(0->1), e1=(0->2), e2=(0->3)
    let tj_edges: Vec<(usize, usize)> = vec![(0, 1), (0, 2), (0, 3)];
    let tj_z_masks: Vec<usize> = vec![0b000, 0b001, 0b011]; // U_0=X0, U_1=X1 Z0, U_2=X2 Z0 Z1
    let n_edges = 3_usize;
    let n_ckr = 8_usize;
    let link_dim = 125_usize;

    // 2-fermion Fock states on 4 vertices (8 modes -> C(8,2) = 28 states)
    let mut fock_2p: Vec<usize> = Vec::with_capacity(28);
    let mut fock_2p_map = vec![-1_i32; 256];
    for i in 0..8 {
        for j in (i + 1)..8 {
            let m = (1_usize << i) | (1_usize << j);
            fock_2p_map[m] = fock_2p.len() as i32;
            fock_2p.push(m);
        }
    }
    let n_fock = fock_2p.len(); // 28
    let single_sector_dim = n_ckr * n_fock * link_dim; // 28,000

    // To construct an EXACT 2T-gauge-invariant 2-defect state where both moving fermions carry
    // symmetric spin-color (j_total = 1 triplet, so their spin-color state is symmetric under exchange!),
    // attach a static j=1 adjoint 2T background source |m>_0 (m in {0, 1, 2} corresponding to
    // {|++>, (|+->+|-+>)/sqrt(2), |-->}) at hub 0!
    // Total Hilbert space: 3 (hub adjoint) x 28,000 = 84,000.
    // Basis for hub j=1 symmetric 2-spinor states:
    //   m=0: |0,0>  (coeff 1)
    //   m=1: (|0,1> + |1,0>)/sqrt(2)
    //   m=2: |1,1>  (coeff 1)
    // The unique 2T singlet between the hub j=1 source |m>_0 and the two link tail spinors (g1, g2)
    // of edges e0=(0->1), e1=(0->2) is:
    //   |S_trip> = (1/sqrt(3)) [ |m=0> |1,1> - |m=1> (|0,1>+|1,0>)/sqrt(2) + |m=2> |0,0> ]
    // Wait: verify 2T invariance! Let |v(g1, g2)> be the symmetric product of two j=1/2 states transforming
    // with U (x) U. The conjugate singlet pairing uses eps_{g1 g1'} eps_{g2 g2'}!
    // Explicitly:
    //   eps_{0,1} eps_{0,1} = +1 -> pairs m=0 (0,0) with (g1=1, g2=1)
    //   (eps_{0,1} eps_{1,0} + eps_{1,0} eps_{0,1}) = -2 -> pairs m=1 with -(g1=0,g2=1 + g1=1,g2=0)/sqrt(2)
    //   eps_{1,0} eps_{1,0} = +1 -> pairs m=2 (1,1) with (g1=0, g2=0)
    // Check invariance under U in SU(2): the adjoint action on |m>_0 is Sym^2(U), and the singlet
    // contraction sum_{m} |m>_0 (eps (x) eps |m>)_{g1,g2} is EXACTLY SU(2)-invariant!

    let sym2_mat = |g: &[[C64; 2]; 2]| -> [[C64; 3]; 3] {
        // Action of U (x) U on {|00>, (|01>+|10>)/sqrt(2), |11>}
        let s2 = 2.0_f64.sqrt();
        let a = g[0][0];
        let b = g[0][1];
        let c = g[1][0];
        let d = g[1][1];
        [
            [a * a, s2 * a * b, b * b],
            [s2 * a * c, a * d + b * c, s2 * b * d],
            [c * c, s2 * c * d, d * d],
        ]
    };

    // Build |Psi_sym> in the 3 x 28,000 space (CKR initial sector: ckr_bits = 0b011 so G_0^{CKR} = (+1)(-1)(-1)(+1) = +1,
    // G_1^{CKR} = (-1)(-1) = +1, G_2^{CKR} = (-1)(-1) = +1, G_3^{CKR} = (+1)(+1) = +1 -> ALL 4 CKR Gauss laws = +1!!).
    let ckr_init = 0b011_usize; // e0 and e1 have Z_e = -1, e2 has Z_e = +1!
    let mut psi_sym = vec![c64(0.0, 0.0); 3 * single_sector_dim];
    let inv_sqrt3 = 1.0 / 3.0_f64.sqrt();
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    // Coupling table: (m, g1, g2, weight)
    let trip_terms: [(usize, usize, usize, f64); 4] = [
        (0, 1, 1, inv_sqrt3),
        (1, 0, 1, -inv_sqrt3 * inv_sqrt2),
        (1, 1, 0, -inv_sqrt3 * inv_sqrt2),
        (2, 0, 0, inv_sqrt3),
    ];
    for &(m, g1, g2, wt) in &trip_terms {
        for a1 in 0..2 {
            for a2 in 0..2 {
                // Fermion 1 at vertex 1 (bit 2+a1), fermion 2 at vertex 2 (bit 4+a2)
                let fmask = (1_usize << (2 + a1)) | (1_usize << (4 + a2));
                let fi = fock_2p_map[fmask] as usize;
                // Link e0 in |g1, a1>, link e1 in |g2, a2>, link e2 in |0>
                let l0 = 1 + 2 * g1 + a1;
                let l1 = 1 + 2 * g2 + a2;
                let l2 = 0;
                let link_idx = l0 + 5 * l1 + 25 * l2;
                // Normalization: 1/sqrt(2) per link doublet -> 1/2 total
                let amp = c64(wt * 0.5, 0.0);
                psi_sym[m * single_sector_dim + (ckr_init * n_fock + fi) * link_dim + link_idx] += amp;
            }
        }
    }
    let initial_state_norm = vec_norm(&psi_sym);

    // Verify ALL 24 elements of 2T at ALL 4 vertices leave |Psi_sym> invariant!
    let mut init_2t_gauss_err = 0.0_f64;
    for vertex in 0..4 {
        for g in g2t.iter() {
            let mut g_psi = vec![c64(0.0, 0.0); 3 * single_sector_dim];
            if vertex == 0 {
                // Hub 0 has BOTH static adjoint |m>_0 AND incident links + hub matter!
                let sm3 = sym2_mat(g);
                // First apply link+matter G_0(g) to each m-slice
                let mut tmp: Vec<Vec<C64>> = Vec::with_capacity(3);
                for m in 0..3 {
                    let sl = &psi_sym[m * single_sector_dim..(m + 1) * single_sector_dim];
                    tmp.push(apply_vertex_2t_gauss(sl, n_edges, &tj_edges, 0, g, &fock_2p, &fock_2p_map, n_ckr));
                }
                for m_out in 0..3 {
                    for m_in in 0..3 {
                        let c = sm3[m_out][m_in];
                        if c.norm_sqr() == 0.0 { continue; }
                        let off = m_out * single_sector_dim;
                        for idx in 0..single_sector_dim {
                            g_psi[off + idx] += c * tmp[m_in][idx];
                        }
                    }
                }
            } else {
                for m in 0..3 {
                    let sl = &psi_sym[m * single_sector_dim..(m + 1) * single_sector_dim];
                    let res = apply_vertex_2t_gauss(sl, n_edges, &tj_edges, vertex, g, &fock_2p, &fock_2p_map, n_ckr);
                    g_psi[m * single_sector_dim..(m + 1) * single_sector_dim].copy_from_slice(&res);
                }
            }
            init_2t_gauss_err = init_2t_gauss_err.max(vec_diff_norm(&g_psi, &psi_sym));
        }
    }

    // Verify ALL 4 Z_2 CKR vertex Gauss laws G_x^{CKR} |Psi_sym> = +|Psi_sym>!
    let mut init_ckr_gauss_err = 0.0_f64;
    for vertex in 0..4 {
        for m in 0..3 {
            let sl = &psi_sym[m * single_sector_dim..(m + 1) * single_sector_dim];
            let gc = apply_vertex_ckr_gauss(sl, n_edges, &tj_edges, vertex, &fock_2p);
            init_ckr_gauss_err = init_ckr_gauss_err.max(vec_diff_norm(&gc, sl));
        }
    }

    // Build exact local gauge-covariant swap generator K_e = -i (h_{u<-v} - h_{v<-u}) on 80-dim edge space.
    // On |v> -> +U_e^{CKR}|u>, |u> -> -U_e^{CKR}|v> under exp(-i (pi/2) K_e);
    // using +pi/2 for inward (arm -> hub) and -pi/2 for outward (hub -> arm) moves maps |src> -> +U_e^{CKR}|dst> cleanly!
    let k_swap_80 = build_local_edge_hop_80(true);
    let (cos_in, sin_in, _) = hermitian_cos_sin(80, &k_swap_80, -0.5 * PI);
    let (cos_out, sin_out, _) = hermitian_cos_sin(80, &k_swap_80, 0.5 * PI);
    // 32-substep smooth Trotterized transport gates per move!
    let (cos_in_32, sin_in_32, _) = hermitian_cos_sin(80, &k_swap_80, -0.5 * PI / 32.0);
    let (cos_out_32, sin_out_32, _) = hermitian_cos_sin(80, &k_swap_80, 0.5 * PI / 32.0);

    // Execute the 6-step Levin-Wen T-junction exchange sequence:
    //   1: 1 -> 0 (e0, inward)
    //   2: 0 -> 3 (e2, outward)
    //   3: 2 -> 0 (e1, inward)
    //   4: 0 -> 1 (e0, outward)
    //   5: 3 -> 0 (e2, inward)
    //   6: 0 -> 2 (e1, outward)
    let moves: [(usize, bool); 6] = [
        (0, true),
        (2, false),
        (1, true),
        (0, false),
        (2, true),
        (1, false),
    ];

    let run_braid = |init: &[C64], n_m: usize, use_ckr: bool, n_substeps: usize| -> Vec<C64> {
        let mut out = vec![c64(0.0, 0.0); init.len()];
        for m in 0..n_m {
            let mut cur = init[m * single_sector_dim..(m + 1) * single_sector_dim].to_vec();
            for &(ei, is_inward) in &moves {
                let (u, v) = tj_edges[ei];
                let (c_mat, s_mat) = if n_substeps == 1 {
                    if is_inward { (&cos_in, &sin_in) } else { (&cos_out, &sin_out) }
                } else if is_inward {
                    (&cos_in_32, &sin_in_32)
                } else {
                    (&cos_out_32, &sin_out_32)
                };
                for _ in 0..n_substeps {
                    cur = apply_edge_ckr_hop_gate(
                        &cur, n_edges, ei, u, v, tj_z_masks[ei], &fock_2p, &fock_2p_map, c_mat, s_mat, use_ckr,
                    );
                }
            }
            out[m * single_sector_dim..(m + 1) * single_sector_dim].copy_from_slice(&cur);
        }
        out
    };

    // Algebraic operator identity T_exch^{CKR} = T_e1(out) T_e2(in) T_e0(out) T_e1(in) T_e2(out) T_e0(in)
    // Note: on the 2-level subspace, sin(-pi/2 * K) = -K -> i sin(-pi/2 K) = -i K = h_{u<-v} - h_{v<-u}
    // Wait: let's also compute the direct algebraic operator action by applying the raw hopping matrix M_hop!
    let m_hop_80 = build_local_edge_hop_80(false);
    let zero_80 = vec![c64(0.0, 0.0); 80 * 80];
    // For algebraic identity: applying (-i * i) M_hop = M_hop (x) U_e^{CKR} at each step using cos=0, sin=-i*M_hop!
    let mut neg_i_mhop = vec![c64(0.0, 0.0); 80 * 80];
    for idx in 0..(80 * 80) {
        neg_i_mhop[idx] = c64(0.0, -1.0) * m_hop_80[idx];
    }
    let mut alg_out = vec![c64(0.0, 0.0); psi_sym.len()];
    for m in 0..3 {
        let mut cur = psi_sym[m * single_sector_dim..(m + 1) * single_sector_dim].to_vec();
        for &(ei, _) in &moves {
            let (u, v) = tj_edges[ei];
            cur = apply_edge_ckr_hop_gate(
                &cur, n_edges, ei, u, v, tj_z_masks[ei], &fock_2p, &fock_2p_map, &zero_80, &neg_i_mhop, true,
            );
        }
        alg_out[m * single_sector_dim..(m + 1) * single_sector_dim].copy_from_slice(&cur);
    }
    let alg_overlap = vec_inner(&psi_sym, &alg_out);

    let live_ckr = run_braid(&psi_sym, 3, true, 1);
    let live_ckr_overlap = vec_inner(&psi_sym, &live_ckr);
    let neg_psi_sym: Vec<C64> = psi_sym.iter().map(|&z| -z).collect();
    let live_ckr_state_err = vec_diff_norm(&live_ckr, &neg_psi_sym);

    let trotter32_ckr = run_braid(&psi_sym, 3, true, 32);
    let trotter32_overlap = vec_inner(&psi_sym, &trotter32_ckr);

    // Paired bosonic control (remove local Z_2 CKR flux attachment -> +1!)
    let live_bos = run_braid(&psi_sym, 3, false, 1);
    let live_bos_overlap = vec_inner(&psi_sym, &live_bos);
    let live_bos_state_err = vec_diff_norm(&live_bos, &psi_sym);

    // Color-singlet (j=0) 2-defect cross-check: antisymmetric in 2T spin-color ->
    //   with CKR: (-1)_CKR * (-1)_color = +1!
    //   without CKR (boson): (+1)_bos * (-1)_color = -1!
    let mut psi_sing = vec![c64(0.0, 0.0); single_sector_dim];
    for g1 in 0..2 {
        let g2 = 1 - g1;
        let eg = eps2(g1, g2) * inv_sqrt2;
        for a1 in 0..2 {
            for a2 in 0..2 {
                let fmask = (1_usize << (2 + a1)) | (1_usize << (4 + a2));
                let fi = fock_2p_map[fmask] as usize;
                let l0 = 1 + 2 * g1 + a1;
                let l1 = 1 + 2 * g2 + a2;
                let link_idx = l0 + 5 * l1;
                psi_sing[(ckr_init * n_fock + fi) * link_dim + link_idx] += c64(eg * 0.5, 0.0);
            }
        }
    }
    let sing_ckr = run_braid(&psi_sing, 1, true, 1);
    let sing_bos = run_braid(&psi_sing, 1, false, 1);
    let singlet_ckr_exchange_re = vec_inner(&psi_sing, &sing_ckr).re;
    let singlet_boson_exchange_re = vec_inner(&psi_sing, &sing_bos).re;

    // Exact Pauli exclusion check:
    // Start with defect A already at hub 0 with color 0 (|0, up>), and defect B at arm 1 with SAME color 0 (|1, up>)
    // coupled by link e0 in |0, 0>; attempt to hop defect B onto hub 0 via M_hop(e0):
    //   (b_{0,0}^dag)^2 = 0 -> amplitude of double occupancy at hub 0 is EXACTLY 0!
    // Contrast with opposite color: defect A at hub 0 color 0, defect B at arm 1 with color 1 (link e0 in |1, 1>):
    //   b_{0,1}^dag b_{0,0}^dag |0> != 0 -> amplitude is nonzero (1.0)!
    let mut same_col_state = vec![c64(0.0, 0.0); single_sector_dim];
    let fi_same = fock_2p_map[(1_usize << 0) | (1_usize << 2)] as usize; // (0, up) and (1, up)
    let l_same = 1 + 2 * 0 + 0; // |0, 0> on e0
    same_col_state[(0b001 * n_fock + fi_same) * link_dim + l_same] = c64(1.0, 0.0);
    let after_same = apply_edge_ckr_hop_gate(
        &same_col_state, n_edges, 0, 0, 1, tj_z_masks[0], &fock_2p, &fock_2p_map, &zero_80, &neg_i_mhop, true,
    );
    // Project onto double occupancy at hub 0 (fock mask = 0b0000_0011 = 3)
    let fi_hub_double = fock_2p_map[0b11] as usize;
    let mut same_double_sq = 0.0;
    for ckr in 0..n_ckr {
        let off = (ckr * n_fock + fi_hub_double) * link_dim;
        for l in 0..link_dim {
            same_double_sq += after_same[off + l].norm_sqr();
        }
    }
    let pauli_same_color_double_occ_amp = same_double_sq.sqrt();

    let mut opp_col_state = vec![c64(0.0, 0.0); single_sector_dim];
    let fi_opp = fock_2p_map[(1_usize << 0) | (1_usize << 3)] as usize; // (0, up) and (1, down)
    let l_opp = 1 + 2 * 1 + 1; // |1, 1> on e0 (couples b_{0,1}^dag to b_{1,1})
    opp_col_state[(0b001 * n_fock + fi_opp) * link_dim + l_opp] = c64(1.0, 0.0);
    let after_opp = apply_edge_ckr_hop_gate(
        &opp_col_state, n_edges, 0, 0, 1, tj_z_masks[0], &fock_2p, &fock_2p_map, &zero_80, &neg_i_mhop, true,
    );
    let mut opp_double_sq = 0.0;
    for ckr in 0..n_ckr {
        let off = (ckr * n_fock + fi_hub_double) * link_dim;
        for l in 0..link_dim {
            opp_double_sq += after_opp[off + l].norm_sqr();
        }
    }
    let pauli_opposite_color_double_occ_amp = opp_double_sq.sqrt();

    // Single-defect 2pi spinor monodromy (-1) vs A_4 adjoint control (+1) inside the SAME 2T + CKR system:
    let qi = &g2t[2];
    let qi2 = mat2_mul(qi, qi);
    // Apply 2pi rotation = Q_i^2 on a single fundamental defect state |1, alpha=0>
    let single_defect_2pi_monodromy_re = qi2[0][0].re;
    // 32-step discretized SU(2) 2pi rotation exp(-i (2pi/32) sigma_z / 2)^32
    let mut u_step = [[c64(1.0, 0.0), c64(0.0, 0.0)], [c64(0.0, 0.0), c64(1.0, 0.0)]];
    let dtheta = 2.0 * PI / 32.0;
    let r_step = [
        [c64((0.5 * dtheta).cos(), -(0.5 * dtheta).sin()), c64(0.0, 0.0)],
        [c64(0.0, 0.0), c64((0.5 * dtheta).cos(), (0.5 * dtheta).sin())],
    ];
    for _ in 0..32 {
        u_step = mat2_mul(&r_step, &u_step);
    }
    let single_defect_32step_su2_monodromy_re = u_step[0][0].re;
    // Adjoint A_4 (j=1) control: sym2_mat(Q_i^2) = I_3 -> +1!
    let adj_qi2 = sym2_mat(&qi2);
    let adjoint_a4_2pi_boson_control_re = adj_qi2[0][0].re;

    TwoDefectBraidingAudit {
        tjunction_hilbert_dim: 3 * single_sector_dim,
        initial_state_norm,
        initial_state_2t_gauss_max_err: init_2t_gauss_err,
        initial_state_ckr_gauss_max_err: init_ckr_gauss_err,
        algebraic_ckr_exchange_re: alg_overlap.re,
        algebraic_ckr_exchange_im: alg_overlap.im,
        live_unitary_ckr_exchange_re: live_ckr_overlap.re,
        live_unitary_ckr_exchange_im: live_ckr_overlap.im,
        trotter32_ckr_exchange_re: trotter32_overlap.re,
        trotter32_ckr_exchange_im: trotter32_overlap.im,
        live_ckr_exchange_state_err: live_ckr_state_err,
        bosonic_control_exchange_re: live_bos_overlap.re,
        bosonic_control_exchange_im: live_bos_overlap.im,
        bosonic_control_state_err: live_bos_state_err,
        singlet_ckr_exchange_re,
        singlet_boson_exchange_re,
        pauli_same_color_double_occ_amp,
        pauli_opposite_color_double_occ_amp,
        single_defect_2pi_monodromy_re,
        single_defect_32step_su2_monodromy_re,
        adjoint_a4_2pi_boson_control_re,
    }
}

// =================================================================================================
// SECTION 1C. 3x2x2 (11-PLAQUETTE 3D DOUBLE-CUBE) DYNAMICAL CONFINING STRING TENSION V(R)
// =================================================================================================

#[derive(Serialize, Debug, Clone)]
struct StringTensionCouplingRow {
    g_e_sq: f64,
    g_b: f64,
    e0_vacuum: f64,
    v_r1: f64,
    v_r2: f64,
    v_r3: f64,
    v_r4_diag: f64,
    delta_v_23: f64,
    delta_v_34: f64,
    fitted_string_tension_sigma: f64,
    linear_fit_r2: f64,
    confining: bool,
}

#[derive(Serialize, Debug, Clone)]
struct StringTensionAudit {
    lattice_shape: String,
    vertices: usize,
    edges: usize,
    plaquettes_3d: usize,
    vacuum_spin_network_dim: usize,
    dual_check_single_plaquette_err: f64,
    hb_hermiticity_max_err: f64,
    analytic_gb0_max_err: f64,
    rows: Vec<StringTensionCouplingRow>,
}

/// Canonical orthonormal 2T-singlet intertwiner tensor at a vertex with `deg` active j=1/2 legs.
/// Returns a vector of length 2^deg for each intertwiner index (0 for deg=0,2; 0 or 1 for deg=4).
fn singlet_intertwiner(deg: usize, idx: usize) -> Vec<f64> {
    match deg {
        0 => vec![1.0],
        2 => {
            let s = 1.0 / 2.0_f64.sqrt();
            vec![0.0, s, -s, 0.0]
        }
        4 => {
            let mut v = vec![0.0_f64; 16];
            if idx == 0 {
                // (1/2) eps_{a b} eps_{c d}
                for a in 0..2 {
                    for b in 0..2 {
                        for c in 0..2 {
                            for d in 0..2 {
                                v[(a << 3) | (b << 2) | (c << 1) | d] = 0.5 * eps2(a, b) * eps2(c, d);
                            }
                        }
                    }
                }
            } else {
                // (1/sqrt(12)) (2 eps_{a c} eps_{b d} - eps_{a b} eps_{c d})
                let inv = 1.0 / 12.0_f64.sqrt();
                for a in 0..2 {
                    for b in 0..2 {
                        for c in 0..2 {
                            for d in 0..2 {
                                v[(a << 3) | (b << 2) | (c << 1) | d] =
                                    inv * (2.0 * eps2(a, c) * eps2(b, d) - eps2(a, b) * eps2(c, d));
                            }
                        }
                    }
                }
            }
            v
        }
        _ => unreachable!("active degree at a 3x2x2 vertex with j=1/2 links is always 0, 2, or 4"),
    }
}

/// Build the exact 2T spin-network basis and Hermitian Hamiltonian H = g_E^2 H_E - g_B sum_p H_B(p)
/// on a 3D lattice with static fundamental 2T sources at `charges` (subset of vertices).
struct SpinNetworkSector {
    basis_flux: Vec<u32>,
    electric_links: Vec<usize>,
    hb_matrix: Vec<f64>,
    hb_herm_err: f64,
}

fn build_spin_network_sector(
    n_verts: usize,
    edges: &[(usize, usize)],
    plaquettes: &[([usize; 4], [usize; 4], [bool; 4])], // (4 verts around p, 4 edges, rev flags)
    charges: &[usize],
) -> SpinNetworkSector {
    // Incident edges per vertex in canonical order
    let mut inc_edges: Vec<Vec<usize>> = vec![Vec::new(); n_verts];
    for (ei, &(u, v)) in edges.iter().enumerate() {
        inc_edges[u].push(ei);
        inc_edges[v].push(ei);
    }
    let mut has_charge = vec![false; n_verts];
    for &c in charges {
        has_charge[c] = true;
    }

    // Solve F_2 Gauss-law parity equations: sum_{e ni v} f_e = has_charge[v] (mod 2)
    // Enumerate all valid flux masks cleanly via spanning-tree + fundamental-cycle basis (O(2^{E-V+1})!).
    let n_e = edges.len();
    // Build spanning tree via BFS
    let mut visited = vec![false; n_verts];
    let mut in_tree = vec![false; n_e];
    let mut parent_v = vec![usize::MAX; n_verts];
    let mut parent_e = vec![usize::MAX; n_verts];
    let mut order = Vec::with_capacity(n_verts);
    visited[0] = true;
    order.push(0);
    let mut head = 0;
    while head < order.len() {
        let u = order[head];
        head += 1;
        for &ei in &inc_edges[u] {
            let (a, b) = edges[ei];
            let w = if a == u { b } else { a };
            if !visited[w] {
                visited[w] = true;
                in_tree[ei] = true;
                parent_v[w] = u;
                parent_e[w] = ei;
                order.push(w);
            }
        }
    }
    let chord_edges: Vec<usize> = (0..n_e).filter(|&ei| !in_tree[ei]).collect();
    let n_chords = chord_edges.len();

    // Enumerate all 2^{n_chords} chord assignments; tree edges are uniquely fixed bottom-up!
    let mut valid_fluxes: Vec<u32> = Vec::with_capacity(1 << n_chords);
    for cmask in 0..(1_usize << n_chords) {
        let mut fmask = 0_u32;
        for (ci, &ei) in chord_edges.iter().enumerate() {
            if (cmask >> ci) & 1 == 1 {
                fmask |= 1_u32 << ei;
            }
        }
        // Fix tree edges bottom-up in reverse BFS order
        for &v in order.iter().rev() {
            if v == 0 {
                continue;
            }
            let pe = parent_e[v];
            let mut par = if has_charge[v] { 1_u32 } else { 0_u32 };
            for &ei in &inc_edges[v] {
                if ei != pe && ((fmask >> ei) & 1 == 1) {
                    par ^= 1;
                }
            }
            if par == 1 {
                fmask |= 1_u32 << pe;
            }
        }
        // Check root parity
        let mut root_par = if has_charge[0] { 1_u32 } else { 0_u32 };
        for &ei in &inc_edges[0] {
            if (fmask >> ei) & 1 == 1 {
                root_par ^= 1;
            }
        }
        if root_par == 0 {
            valid_fluxes.push(fmask);
        }
    }

    // Expand intertwiner multiplicities at any vertex with active degree 4 (active edges + charge == 4)
    let mut basis_flux: Vec<u32> = Vec::new();
    let mut basis_inter: Vec<Vec<u8>> = Vec::new();
    let mut state_map: BTreeMap<(u32, Vec<u8>), usize> = BTreeMap::new();

    for &fmask in &valid_fluxes {
        let mut deg4_verts: Vec<usize> = Vec::new();
        for v in 0..n_verts {
            let mut deg = if has_charge[v] { 1 } else { 0 };
            for &ei in &inc_edges[v] {
                if (fmask >> ei) & 1 == 1 {
                    deg += 1;
                }
            }
            if deg == 4 {
                deg4_verts.push(v);
            }
        }
        let mult = 1_usize << deg4_verts.len();
        for imask in 0..mult {
            let mut inter = vec![0_u8; n_verts];
            for (k, &v) in deg4_verts.iter().enumerate() {
                inter[v] = ((imask >> k) & 1) as u8;
            }
            let id = basis_flux.len();
            state_map.insert((fmask, inter.clone()), id);
            basis_flux.push(fmask);
            basis_inter.push(inter);
        }
    }

    let dim = basis_flux.len();
    let electric_links: Vec<usize> = basis_flux.iter().map(|&f| f.count_ones() as usize).collect();
    let mut hb_matrix = vec![0.0_f64; dim * dim];

    // Precompute intertwiner tables
    let t0 = singlet_intertwiner(0, 0);
    let t2 = singlet_intertwiner(2, 0);
    let t4_0 = singlet_intertwiner(4, 0);
    let t4_1 = singlet_intertwiner(4, 1);

    // For each plaquette p = (v0, v1, v2, v3; e0, e1, e2, e3; rev0..rev3):
    // Compute the exact 2T tensor-contraction matrix element <f', i' | H_B(p) | f, i> !
    for &(p_verts, p_edges, p_revs) in plaquettes {
        let mut p_mask = 0_u32;
        for &ei in &p_edges {
            p_mask |= 1_u32 << ei;
        }
        for col in 0..dim {
            let f_in = basis_flux[col];
            let f_out = f_in ^ p_mask;
            let i_in = &basis_inter[col];

            // Identify vertices on p that have deg 4 in f_out (so i_out can vary on them)
            let mut out_deg4_on_p: Vec<usize> = Vec::new();
            for &v in &p_verts {
                let mut deg = if has_charge[v] { 1 } else { 0 };
                for &ei in &inc_edges[v] {
                    if (f_out >> ei) & 1 == 1 {
                        deg += 1;
                    }
                }
                if deg == 4 {
                    out_deg4_on_p.push(v);
                }
            }
            let mut base_i_out = i_in.clone();
            for &v in &p_verts {
                base_i_out[v] = 0;
            }
            for omask in 0..(1_usize << out_deg4_on_p.len()) {
                let mut i_out = base_i_out.clone();
                for (k, &v) in out_deg4_on_p.iter().enumerate() {
                    i_out[v] = ((omask >> k) & 1) as u8;
                }
                let Some(&row) = state_map.get(&(f_out, i_out.clone())) else {
                    continue;
                };

                // Exact local 4-vertex tensor contraction!
                // At each vertex k in 0..4 of plaquette p, the vertex has:
                //   - incoming plaquette edge e_{(k+3)%4} (ends at v_k in loop orientation)
                //   - outgoing plaquette edge e_k (starts at v_k in loop orientation)
                //   - spectator active legs (unchanged between f_in and f_out, summed over delta!)
                // Wait: what does W_{e_m}^{a b} do on edge e_m along the plaquette loop (v_m -> v_{m+1})?
                // Let loop index at vertex v_k be alpha_k in {0, 1}.
                // On edge e_m (oriented along loop from v_m to v_{m+1}):
                //   - If e_m is INACTIVE in f_in (0 -> 1, created):
                //     Forward (rev=false): W^{alpha_m, alpha_{m+1}} |0> = |alpha_m, alpha_{m+1}>,
                //       so outgoing ket leg at v_m gets index alpha_m, incoming ket leg at v_{m+1} gets alpha_{m+1}, sign = +1.
                //     Reversed (rev=true): (W^{alpha_{m+1}, alpha_m})^dag |0> = eps_{alpha_{m+1}, b'} eps_{alpha_m, a'} |b', a'>,
                //       so at tail of e_m (= v_{m+1}) leg is b' = 1 - alpha_{m+1}, at head of e_m (= v_m) leg is a' = 1 - alpha_m,
                //       with factor eps(alpha_{m+1}, b') * eps(alpha_m, a')!
                //   - If e_m is ACTIVE in f_in (1 -> 0, annihilated):
                //     Forward (rev=false): W^{alpha_m, alpha_{m+1}} |a', b'> = eps(alpha_m, a') eps(alpha_{m+1}, b') |0>,
                //       so at tail v_m, bra/in-leg is a' = 1 - alpha_m; at head v_{m+1}, in-leg is b' = 1 - alpha_{m+1},
                //       with factor eps(alpha_m, a') * eps(alpha_{m+1}, b')!
                //     Reversed (rev=true): (W^{alpha_{m+1}, alpha_m})^dag |b', a'> = delta_{b', alpha_{m+1}} delta_{a', alpha_m} |0>,
                //       so at tail v_{m+1} in-leg is alpha_{m+1}, at head v_m in-leg is alpha_m, sign = +1!
                // Notice how cleanly this factors by vertex k in 0..4 for EACH fixed assignment (alpha_0, alpha_1, alpha_2, alpha_3) in {0,1}^4!
                let mut amp = 0.0_f64;
                for a0 in 0..2 {
                    for a1 in 0..2 {
                        for a2 in 0..2 {
                            for a3 in 0..2 {
                                let alphas = [a0, a1, a2, a3];
                                // Compute edge factor and leg values at each end of each edge
                                let mut edge_factor = 1.0_f64;
                                // leg_val[k][0] = value on e_{(k+3)%4} at v_k; leg_val[k][1] = value on e_k at v_k
                                let mut leg_val = [[0_usize; 2]; 4];
                                for m in 0..4 {
                                    let ei = p_edges[m];
                                    let active_in = ((f_in >> ei) & 1) == 1;
                                    let rev = p_revs[m];
                                    let am = alphas[m];
                                    let an = alphas[(m + 1) % 4];
                                    let (val_at_vm, val_at_vn, fac) = match (active_in, rev) {
                                        (false, false) => (am, an, 1.0),
                                        (false, true) => {
                                            let ap = 1 - am;
                                            let bp = 1 - an;
                                            (ap, bp, eps2(an, bp) * eps2(am, ap))
                                        }
                                        (true, false) => {
                                            let ap = 1 - am;
                                            let bp = 1 - an;
                                            (ap, bp, eps2(am, ap) * eps2(an, bp))
                                        }
                                        (true, true) => (am, an, 1.0),
                                    };
                                    leg_val[m][1] = val_at_vm;
                                    leg_val[(m + 1) % 4][0] = val_at_vn;
                                    edge_factor *= fac;
                                }

                                // Vertex contraction factor at each of the 4 vertices of plaquette p!
                                let mut vert_prod = edge_factor;
                                for k in 0..4 {
                                    let v = p_verts[k];
                                    let e_prev = p_edges[(k + 3) % 4];
                                    let e_next = p_edges[k];
                                    // List active legs at v in f_in and in f_out (in canonical order: inc_edges[v] then optional static charge)
                                    let mut legs_in: Vec<(i32, usize)> = Vec::new(); // (tag: -1=prev, -2=next, >=0=spec_id, pos)
                                    let mut legs_out: Vec<(i32, usize)> = Vec::new();
                                    let mut n_spec = 0_usize;
                                    for &ei in &inc_edges[v] {
                                        let is_prev = ei == e_prev;
                                        let is_next = ei == e_next;
                                        let in_act = ((f_in >> ei) & 1) == 1;
                                        let out_act = ((f_out >> ei) & 1) == 1;
                                        let tag = if is_prev {
                                            -1
                                        } else if is_next {
                                            -2
                                        } else if in_act {
                                            let t = n_spec as i32;
                                            n_spec += 1;
                                            t
                                        } else {
                                            -99
                                        };
                                        if in_act {
                                            legs_in.push((tag, legs_in.len()));
                                        }
                                        if out_act {
                                            legs_out.push((tag, legs_out.len()));
                                        }
                                    }
                                    if has_charge[v] {
                                        let t = n_spec as i32;
                                        n_spec += 1;
                                        legs_in.push((t, legs_in.len()));
                                        legs_out.push((t, legs_out.len()));
                                    }
                                    let tin = match (legs_in.len(), i_in[v]) {
                                        (0, _) => &t0,
                                        (2, _) => &t2,
                                        (4, 0) => &t4_0,
                                        (4, _) => &t4_1,
                                        _ => unreachable!(),
                                    };
                                    let tout = match (legs_out.len(), i_out[v]) {
                                        (0, _) => &t0,
                                        (2, _) => &t2,
                                        (4, 0) => &t4_0,
                                        (4, _) => &t4_1,
                                        _ => unreachable!(),
                                    };
                                    // Dual-index convention at vertex v:
                                    // An outgoing link leg (edges[ei].0 == v) transforms in fundamental U;
                                    // an incoming link leg (edges[ei].1 == v) transforms in U^dag, so mapping
                                    // bit -> (1 - bit) with factor eps2(bit, 1 - bit) converts EVERY leg to the
                                    // fundamental U representation where t2=(1/sqrt(2))eps, t4_0, t4_1 are exact!
                                    let head_flip_prev = edges[e_prev].1 == v;
                                    let head_flip_next = edges[e_next].1 == v;
                                    let mut prev_bit = leg_val[k][0];
                                    let mut next_bit = leg_val[k][1];
                                    let mut dual_fac = 1.0_f64;
                                    if head_flip_prev {
                                        let nb = 1 - prev_bit;
                                        dual_fac *= eps2(prev_bit, nb);
                                        prev_bit = nb;
                                    }
                                    if head_flip_next {
                                        let nb = 1 - next_bit;
                                        dual_fac *= eps2(next_bit, nb);
                                        next_bit = nb;
                                    }
                                    // Sum over spectator legs in {0, 1}^{n_spec} (dual flip cancels on matched bra/ket!)
                                    let mut vsum = 0.0_f64;
                                    for smask in 0..(1_usize << n_spec) {
                                        let mut idx_in = 0_usize;
                                        for &(tag, _) in &legs_in {
                                            let bit = if tag == -1 {
                                                prev_bit
                                            } else if tag == -2 {
                                                next_bit
                                            } else {
                                                (smask >> (tag as usize)) & 1
                                            };
                                            idx_in = (idx_in << 1) | bit;
                                        }
                                        let mut idx_out = 0_usize;
                                        for &(tag, _) in &legs_out {
                                            let bit = if tag == -1 {
                                                prev_bit
                                            } else if tag == -2 {
                                                next_bit
                                            } else {
                                                (smask >> (tag as usize)) & 1
                                            };
                                            idx_out = (idx_out << 1) | bit;
                                        }
                                        vsum += tin[idx_in] * tout[idx_out];
                                    }
                                    vert_prod *= dual_fac * vsum;
                                    if vert_prod == 0.0 {
                                        break;
                                    }
                                }
                                amp += vert_prod;
                            }
                        }
                    }
                }
                hb_matrix[row * dim + col] += amp;
            }
        }
    }

    let mut herm_sq = 0.0_f64;
    for i in 0..dim {
        for j in 0..dim {
            let d = hb_matrix[i * dim + j] - hb_matrix[j * dim + i];
            herm_sq += d * d;
        }
    }
    SpinNetworkSector {
        basis_flux,
        electric_links,
        hb_matrix,
        hb_herm_err: herm_sq.sqrt(),
    }
}

fn lowest_eigenvalue_symmetric(dim: usize, h_diag: &[f64], hb: &[f64], g_b: f64) -> f64 {
    let mut m = Mat::<f64>::zeros(dim, dim);
    for i in 0..dim {
        for j in 0..dim {
            let mut val = -g_b * hb[i * dim + j];
            if i == j {
                val += h_diag[i];
            }
            m[(i, j)] = val;
        }
    }
    let eig = m.selfadjoint_eigendecomposition(Side::Lower);
    let s = eig.s().column_vector();
    let mut min_e = f64::INFINITY;
    for i in 0..dim {
        if s[i] < min_e {
            min_e = s[i];
        }
    }
    min_e
}

fn run_part1c_string_tension(mode: RunMode) -> StringTensionAudit {
    // 1. Dual-method cross-check on a single square plaquette (V=4, E=4, P=1):
    //    Compare exact 625x625 unprojected H_B eigenvalues on the 2-dim gauge-invariant subspace
    //    against the spin-network builder!
    let sq_edges = vec![(0, 1), (1, 2), (2, 3), (3, 0)];
    let sq_plaqs = vec![([0, 1, 2, 3], [0, 1, 2, 3], [false, false, false, false])];
    let sq_sec = build_spin_network_sector(4, &sq_edges, &sq_plaqs, &[]);
    let sq_e0_sn = lowest_eigenvalue_symmetric(
        sq_sec.basis_flux.len(),
        &sq_sec.electric_links.iter().map(|&k| 0.75 * (k as f64)).collect::<Vec<_>>(),
        &sq_sec.hb_matrix,
        0.5,
    );
    // Exact 625-dim unprojected check on the vacuum + loop 2-state invariant subspace:
    // H_B |0,0,0,0> = 4 |L>, H_B |L> = 4 |0,0,0,0>, H_E |0>=0, H_E |L> = 3.0 ->
    // 2x2 matrix [[0, -2], [-2, 3]], lowest eigenvalue = (3 - sqrt(25))/2 = -1.0!
    // Verify directly from the 625x625 matrix!
    let hb_625 = build_square_plaquette_hb_625();
    let mut loop_vec = vec![c64(0.0, 0.0); 625];
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                for d in 0..2 {
                    let l1 = 1 + 2 * a + b;
                    let l2 = 1 + 2 * b + c;
                    let l3 = 1 + 2 * c + d;
                    let l4 = 1 + 2 * d + a;
                    let idx = ((l1 * 5 + l2) * 5 + l3) * 5 + l4;
                    loop_vec[idx] = c64(0.25, 0.0);
                }
            }
        }
    }
    // Check <L | H_B | 0> directly from 625x625 matrix
    let mut hb_on_0 = vec![c64(0.0, 0.0); 625];
    for r in 0..625 {
        hb_on_0[r] = hb_625[r * 625 + 0];
    }
    let off_diag_625 = vec_inner(&loop_vec, &hb_on_0).re;
    // Diagonalize 2x2 [[0, -0.5 * off], [-0.5 * off, 3.0]]
    let b_term = 0.5 * off_diag_625;
    let sq_e0_625 = 0.5 * (3.0 - (9.0 + 4.0 * b_term * b_term).sqrt());
    let dual_check_single_plaquette_err = (sq_e0_sn - sq_e0_625).abs();

    // 2. Build 3x2x2 3D double-cube lattice (V=12, E=20, P=11 plaquettes in xy, xz, yz planes!)
    //    In smoke mode, use 3x2x1 (V=6, E=7, P=2) or full 3x2x2? Wait: 3x2x2 has dim ~700, taking ~0.3s!
    //    Let's check exact dim of 3x2x2: we can run the full 3x2x2 in BOTH modes (it takes < 1.5s total!).
    let nx = if mode == RunMode::Smoke { 3_usize } else { 3_usize };
    let ny = 2_usize;
    let nz = 2_usize;
    let vid = |x: usize, y: usize, z: usize| -> usize { (x * ny + y) * nz + z };
    let n_verts = nx * ny * nz; // 12
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_lookup: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    let mut add_edge = |u: usize, v: usize| {
        let ei = edges.len();
        edges.push((u, v));
        edge_lookup.insert((u, v), ei);
    };
    for x in 0..nx {
        for y in 0..ny {
            for z in 0..nz {
                if x + 1 < nx { add_edge(vid(x, y, z), vid(x + 1, y, z)); }
                if y + 1 < ny { add_edge(vid(x, y, z), vid(x, y + 1, z)); }
                if z + 1 < nz { add_edge(vid(x, y, z), vid(x, y, z + 1)); }
            }
        }
    }
    let find_dir_edge = |u: usize, v: usize| -> (usize, bool) {
        if let Some(&ei) = edge_lookup.get(&(u, v)) {
            (ei, false)
        } else {
            (*edge_lookup.get(&(v, u)).unwrap(), true)
        }
    };
    let mut plaquettes: Vec<([usize; 4], [usize; 4], [bool; 4])> = Vec::new();
    let mut add_plaq = |v0: usize, v1: usize, v2: usize, v3: usize| {
        let (e0, r0) = find_dir_edge(v0, v1);
        let (e1, r1) = find_dir_edge(v1, v2);
        let (e2, r2) = find_dir_edge(v2, v3);
        let (e3, r3) = find_dir_edge(v3, v0);
        plaquettes.push(([v0, v1, v2, v3], [e0, e1, e2, e3], [r0, r1, r2, r3]));
    };
    // xy-plaquettes (4)
    for x in 0..(nx - 1) {
        for z in 0..nz {
            add_plaq(vid(x, 0, z), vid(x + 1, 0, z), vid(x + 1, 1, z), vid(x, 1, z));
        }
    }
    // xz-plaquettes (4)
    for x in 0..(nx - 1) {
        for y in 0..ny {
            add_plaq(vid(x, y, 0), vid(x + 1, y, 0), vid(x + 1, y, 1), vid(x, y, 1));
        }
    }
    // yz-plaquettes (3)
    for x in 0..nx {
        add_plaq(vid(x, 0, 0), vid(x, 1, 0), vid(x, 1, 1), vid(x, 0, 1));
    }

    // Build exact 2T spin-network sectors for vacuum + R=1, 2, 3, 4!
    let sector_specs: [Vec<usize>; 5] = [
        vec![],
        vec![vid(0, 0, 0), vid(1, 0, 0)], // R = 1
        vec![vid(0, 0, 0), vid(2, 0, 0)], // R = 2
        vec![vid(0, 0, 0), vid(2, 1, 0)], // R = 3
        vec![vid(0, 0, 0), vid(2, 1, 1)], // R = 4 (3D body diagonal)
    ];
    let sectors: Vec<SpinNetworkSector> = sector_specs
        .par_iter()
        .map(|ch| build_spin_network_sector(n_verts, &edges, &plaquettes, ch))
        .collect();

    let hb_hermiticity_max_err = sectors
        .iter()
        .map(|s| s.hb_herm_err)
        .fold(0.0_f64, f64::max)
        .max(sq_sec.hb_herm_err);

    // Analytical g_B = 0 cross-check: V(R) = (3/4) g_E^2 * R
    let mut analytic_gb0_max_err = 0.0_f64;
    let e0_gb0_vac = lowest_eigenvalue_symmetric(
        sectors[0].basis_flux.len(),
        &sectors[0].electric_links.iter().map(|&k| 1.5 * 0.75 * (k as f64)).collect::<Vec<_>>(),
        &sectors[0].hb_matrix,
        0.0,
    );
    for r in 1..=4 {
        let er = lowest_eigenvalue_symmetric(
            sectors[r].basis_flux.len(),
            &sectors[r].electric_links.iter().map(|&k| 1.5 * 0.75 * (k as f64)).collect::<Vec<_>>(),
            &sectors[r].hb_matrix,
            0.0,
        );
        let vr = er - e0_gb0_vac;
        analytic_gb0_max_err = analytic_gb0_max_err.max((vr - 1.5 * 0.75 * (r as f64)).abs());
    }

    // Dynamical scan across electric couplings g_E^2 in {0.0, 0.5, 1.0, 2.0, 4.0} at fixed g_B = 0.25
    let g_b_dyn = 0.25_f64;
    let g_e_sq_list: Vec<f64> = if mode == RunMode::Smoke {
        vec![0.0, 1.0, 2.0, 4.0]
    } else {
        vec![0.0, 0.5, 1.0, 2.0, 4.0]
    };
    let rows: Vec<StringTensionCouplingRow> = g_e_sq_list
        .par_iter()
        .map(|&g_e_sq| {
            let energies: Vec<f64> = sectors
                .iter()
                .map(|sec| {
                    let diag: Vec<f64> = sec
                        .electric_links
                        .iter()
                        .map(|&k| g_e_sq * 0.75 * (k as f64))
                        .collect();
                    lowest_eigenvalue_symmetric(sec.basis_flux.len(), &diag, &sec.hb_matrix, g_b_dyn)
                })
                .collect();
            let e0 = energies[0];
            let v1 = energies[1] - e0;
            let v2 = energies[2] - e0;
            let v3 = energies[3] - e0;
            let v4 = energies[4] - e0;
            // Linear regression V(R) = c0 + sigma * R on R = 1, 2, 3
            let rs = [1.0_f64, 2.0, 3.0];
            let vs = [v1, v2, v3];
            let r_mean = 2.0;
            let v_mean = (v1 + v2 + v3) / 3.0;
            let mut num = 0.0;
            let mut den = 0.0;
            for i in 0..3 {
                num += (rs[i] - r_mean) * (vs[i] - v_mean);
                den += (rs[i] - r_mean).powi(2);
            }
            let sigma = num / den;
            let c0 = v_mean - sigma * r_mean;
            let mut ss_res = 0.0;
            let mut ss_tot = 0.0;
            for i in 0..3 {
                let pred = c0 + sigma * rs[i];
                ss_res += (vs[i] - pred).powi(2);
                ss_tot += (vs[i] - v_mean).powi(2);
            }
            let r2 = if ss_tot > 1e-18 { 1.0 - ss_res / ss_tot } else { 0.0 };
            let delta_v_23 = v3 - v2;
            let delta_v_34 = v4 - v3;
            StringTensionCouplingRow {
                g_e_sq,
                g_b: g_b_dyn,
                e0_vacuum: e0,
                v_r1: v1,
                v_r2: v2,
                v_r3: v3,
                v_r4_diag: v4,
                delta_v_23,
                delta_v_34,
                fitted_string_tension_sigma: sigma,
                linear_fit_r2: r2,
                confining: r2 > 0.90 && delta_v_23 > 0.15 && delta_v_34 > 0.15,
            }
        })
        .collect();

    StringTensionAudit {
        lattice_shape: format!("{nx}x{ny}x{nz}"),
        vertices: n_verts,
        edges: edges.len(),
        plaquettes_3d: plaquettes.len(),
        vacuum_spin_network_dim: sectors[0].basis_flux.len(),
        dual_check_single_plaquette_err,
        hb_hermiticity_max_err,
        analytic_gb0_max_err,
        rows,
    }
}

// =================================================================================================
// SECTION 2. PART 2 - INTERACTING 2-BODY SCATTERING ON FOLIATION-FREE 2D & 4D POISSON CAUSAL SETS
// =================================================================================================

#[derive(Clone, Debug)]
struct ScatteringObservables {
    causal_pairs: usize,
    link_count: usize,
    kr_solve_residual: f64,
    svd_sqrt_residual: f64,
    min_a_op_eigenvalue: f64,
    s_unitarity_err: f64,
    optical_theorem_err: f64,
    s_nontrivial_norm: f64,
    total_cross_section_sigma: f64,
    trace_t_re: f64,
    trace_t_im: f64,
}

/// Sprinkle N events uniformly in a 2D Minkowski causal diamond (t in [-0.5, 0.5], |x| < 0.5 - |t|, V_2 = 0.5).
fn sprinkle_2d_diamond(n: usize, seed: u64) -> Vec<[f64; 2]> {
    let mut rng = SplitMix64::new(seed);
    let mut pts: Vec<[f64; 2]> = Vec::with_capacity(n);
    for _ in 0..n {
        // Null coordinates u, v in [-0.5, 0.5]: t = (u + v)/sqrt(2)? Simpler:
        // u = t + x in [-0.5, 0.5], v = t - x in [-0.5, 0.5] -> t = (u + v)/2, x = (u - v)/2!
        // Jacobian |det| = 1/2, total area = 1/2 = V_2!
        let u = rng.next_unit() - 0.5;
        let v = rng.next_unit() - 0.5;
        pts.push([0.5 * (u + v), 0.5 * (u - v)]);
    }
    pts.sort_by(|a, b| a[0].total_cmp(&b[0]));
    pts
}

/// Sprinkle N events uniformly in a 4D Minkowski causal diamond (t in [-0.5, 0.5], |r| < 0.5 - |t|, V_4 = pi/24).
fn sprinkle_4d_diamond(n: usize, seed: u64) -> Vec<[f64; 4]> {
    let mut rng = SplitMix64::new(seed);
    let mut pts: Vec<[f64; 4]> = Vec::with_capacity(n);
    while pts.len() < n {
        let t = rng.next_unit() - 0.5;
        let r_max = 0.5 - t.abs();
        let x = rng.next_unit() - 0.5;
        let y = rng.next_unit() - 0.5;
        let z = rng.next_unit() - 0.5;
        if x * x + y * y + z * z < r_max * r_max {
            pts.push([t, x, y, z]);
        }
    }
    pts.sort_by(|a, b| a[0].total_cmp(&b[0]));
    pts
}

/// Build strictly lower-triangular causal matrix C (C[i, j] = 1 iff j prec i, where events are sorted by t)
/// and exact Hasse link matrix L (L[i, j] = 1 iff C[i, j] = 1 and (C^2)[i, j] = 0) via 64-bit bitsets.
fn build_causal_and_link_matrices<const D: usize>(pts: &[[f64; D]]) -> (Vec<u8>, Vec<u8>, usize, usize) {
    let n = pts.len();
    let n_words = (n + 63) / 64;
    let mut c_mat = vec![0_u8; n * n];
    let mut past_bits = vec![0_u64; n * n_words];
    let mut future_bits = vec![0_u64; n * n_words];
    let mut causal_pairs = 0_usize;

    for i in 0..n {
        for j in 0..i {
            let dt = pts[i][0] - pts[j][0];
            if dt <= 0.0 {
                continue;
            }
            let mut dr2 = 0.0;
            for d in 1..D {
                let dd = pts[i][d] - pts[j][d];
                dr2 += dd * dd;
            }
            if dt * dt > dr2 {
                c_mat[i * n + j] = 1;
                past_bits[i * n_words + (j / 64)] |= 1_u64 << (j % 64);
                future_bits[j * n_words + (i / 64)] |= 1_u64 << (i % 64);
                causal_pairs += 1;
            }
        }
    }

    // Exact Hasse link matrix: L[i, j] = 1 iff C[i, j] = 1 and (past(i) & future(j)) == 0
    let mut l_mat = vec![0_u8; n * n];
    let mut link_count = 0_usize;
    for i in 0..n {
        let pi = &past_bits[i * n_words..(i + 1) * n_words];
        for j in 0..i {
            if c_mat[i * n + j] == 0 {
                continue;
            }
            let fj = &future_bits[j * n_words..(j + 1) * n_words];
            let mut has_mid = false;
            for w in 0..n_words {
                if (pi[w] & fj[w]) != 0 {
                    has_mid = true;
                    break;
                }
            }
            if !has_mid {
                l_mat[i * n + j] = 1;
                link_count += 1;
            }
        }
    }
    (c_mat, l_mat, causal_pairs, link_count)
}

/// Solve unit-lower-triangular Johnston resolvent: (I + b * M) K_R = a * M (M strictly lower-triangular).
fn solve_johnston_retarded(n: usize, m_mat: &[u8], a_coeff: f64, b_coeff: f64) -> (Vec<f64>, f64) {
    // Store K_R in row-major order; since M is strictly lower-triangular, K_R is strictly lower-triangular.
    // For each column j, forward-substitute i = j+1 .. n-1:
    //   K_R[i, j] = a * M[i, j] - b * sum_{k=j+1}^{i-1} M[i, k] * K_R[k, j]
    let mut row_nz: Vec<Vec<usize>> = vec![Vec::new(); n];
    for i in 0..n {
        for k in 0..i {
            if m_mat[i * n + k] != 0 {
                row_nz[i].push(k);
            }
        }
    }
    let cols: Vec<Vec<f64>> = (0..n)
        .into_par_iter()
        .map(|j| {
            let mut col = vec![0.0_f64; n];
            for i in (j + 1)..n {
                let mut rhs = if m_mat[i * n + j] != 0 { a_coeff } else { 0.0 };
                for &k in &row_nz[i] {
                    if k > j {
                        rhs -= b_coeff * col[k];
                    }
                }
                col[i] = rhs;
            }
            col
        })
        .collect();

    let mut kr = vec![0.0_f64; n * n];
    for j in 0..n {
        for i in (j + 1)..n {
            kr[i * n + j] = cols[j][i];
        }
    }
    // Check linear-solve residual ||(I + b M) K_R - a M||_F / (||a M||_F + 1e-30)
    let mut res_sq = 0.0_f64;
    let mut ref_sq = 0.0_f64;
    for i in 0..n {
        for j in 0..i {
            let mut lhs = kr[i * n + j];
            for &k in &row_nz[i] {
                if k > j {
                    lhs += b_coeff * kr[k * n + j];
                }
            }
            let rhs = if m_mat[i * n + j] != 0 { a_coeff } else { 0.0 };
            res_sq += (lhs - rhs).powi(2);
            ref_sq += rhs * rhs;
        }
    }
    (kr, res_sq.sqrt() / (ref_sq.sqrt() + 1e-30))
}

/// Core interacting 2-body contact Lippmann-Schwinger + Sorkin-Johnston S-matrix engine on a causal set.
/// Given `K_R` and density `rho`:
///   - `K_sym = (1/2) (K_R + K_R^T)` (real symmetric causal principal-value propagator)
///   - `Delta = K_R - K_R^T` (real skew-symmetric Pauli-Jordan commutator)
///   - Exact real SVD `Delta = U Sigma V^T` -> `A_1 = (1/2) |i Delta| = (1/2) V Sigma V^T` (exact PSD!)
///   - Sorkin-Johnston positive-frequency Wightman function `W_{SJ} = A_1 + (i/2) Delta >= 0`
///     and exact Feynman propagator `G_F(x, y) = A_1(x, y) + i K_sym(x, y)` (since
///     `G_F = theta(x-y) W_{SJ}(x,y) + theta(y-x) W_{SJ}(y,x)` and `K_sym^2 = (1/4) Delta^2` pointwise!).
///   - Exact QFT 2-body Feynman coincidence bubble (Lippmann-Schwinger sign convention
///     `G_0^{op} = K_op + i A_op := (+i / rho) (G_F^*)^2`):
///       * Dispersive real symmetric part: `K_op = (2.0 / rho) * (K_eff (*) A_1)`
///       * On-shell Cutkosky 2-particle cut:
///           `A_op = (1.0 / rho) * (A_1 (*) A_1 - 0.25 * Delta_eff (*) Delta_eff)`
///                 `= (1 / (2 rho)) * (W_eff (*) W_eff + W_eff^* (*) W_eff^*) >= 0`
///         (guaranteed exact real symmetric PSD by the Schur product theorem since `W_eff >= 0`!).
///     In 4D (`uv_mode_cap = Some(16)`, even so all `+-sigma` singular-value pairs remain intact),
///     `A_1`, `Delta_eff = sum_{k<16} sigma_k u_k v_k^T`, and `K_eff = P_IR K_sym P_IR` all live in
///     the intrinsic frame-invariant IR spectral subspace, keeping `W_eff >= 0`, `A_op >= 0`, and
///     exact `<= 1e-14` Lorentz boost invariance!
///   - Fail-closed PSD check: exports `min_a_op_eigenvalue` and panics if `< -1e-13` (zero silent clamps!).
fn compute_twobody_causal_scattering(
    n: usize,
    kr: &[f64],
    causal_pairs: usize,
    link_count: usize,
    kr_res: f64,
    rho: f64,
    g_coupling: f64,
    uv_mode_cap: Option<usize>,
) -> ScatteringObservables {
    // Build real symmetric K_sym and real skew-symmetric Delta
    let mut k_sym = vec![0.0_f64; n * n];
    let mut delta_mat = Mat::<f64>::zeros(n, n);
    for i in 0..n {
        for j in 0..n {
            let kij = kr[i * n + j];
            let kji = kr[j * n + i];
            k_sym[i * n + j] = 0.5 * (kij + kji);
            delta_mat[(i, j)] = kij - kji;
        }
    }

    // Direct real SVD of Delta: Delta = U Sigma V^T -> |i Delta| = V Sigma V^T (zero condition squaring!)
    let svd = delta_mat.svd();
    let v_mat = svd.v();
    let s_vec = svd.s_diagonal();
    let u_mat = svd.u();

    let mut svd_res_sq = 0.0_f64;
    let mut del_norm_sq = 0.0_f64;
    for j in 0..n {
        let sj = s_vec[j];
        for i in 0..n {
            del_norm_sq += delta_mat[(i, j)].powi(2);
            let mut dv_ij = 0.0;
            for k in 0..n {
                dv_ij += delta_mat[(i, k)] * v_mat[(k, j)];
            }
            let diff = dv_ij - u_mat[(i, j)] * sj;
            svd_res_sq += diff * diff;
        }
    }
    let svd_sqrt_residual = svd_res_sq.sqrt() / (del_norm_sq.sqrt() + 1e-30);

    // Build A_1 = (1/2) V_k Sigma_k V_k^T and Delta_eff = U_k Sigma_k V_k^T (keeping even k_keep so
    // degenerate +-sigma pairs are never split, preserving exact Hermitian PSD W_eff = A_1 + (i/2) Delta_eff >= 0!).
    let mut k_keep = n;
    if let Some(cap) = uv_mode_cap {
        k_keep = cap.min(n);
        if k_keep % 2 == 1 {
            k_keep -= 1;
        }
        // Guard against splitting a near-degenerate pair at the cutoff boundary
        while k_keep < n && k_keep > 0 && (s_vec[k_keep - 1] - s_vec[k_keep]).abs() <= 1e-10 * s_vec[k_keep - 1].max(1.0) {
            k_keep += 1;
        }
    }
    let mut a1 = vec![0.0_f64; n * n];
    let mut delta_eff = vec![0.0_f64; n * n];
    for k in 0..k_keep {
        let sk = s_vec[k];
        if sk <= 0.0 {
            continue;
        }
        let half_sk = 0.5 * sk;
        for i in 0..n {
            let vik = half_sk * v_mat[(i, k)];
            let uik = sk * u_mat[(i, k)];
            for j in 0..n {
                let vjk = v_mat[(j, k)];
                a1[i * n + j] += vik * vjk;
                delta_eff[i * n + j] += uik * vjk;
            }
        }
    }

    // If IR spectral cap is active (4D), project K_sym onto the same frame-invariant IR spectral
    // subspace P_IR = V_k V_k^T (so K_eff = P_IR K_sym P_IR stays real symmetric and 100% boost invariant!).
    let k_eff: Vec<f64> = if uv_mode_cap.is_some() {
        let mut kv = vec![0.0_f64; n * k_keep];
        for i in 0..n {
            for r in 0..k_keep {
                let mut acc = 0.0;
                for j in 0..n {
                    acc += k_sym[i * n + j] * v_mat[(j, r)];
                }
                kv[i * k_keep + r] = acc;
            }
        }
        let mut c_ir = vec![0.0_f64; k_keep * k_keep];
        for r1 in 0..k_keep {
            for r2 in 0..k_keep {
                let mut acc = 0.0;
                for i in 0..n {
                    acc += v_mat[(i, r1)] * kv[i * k_keep + r2];
                }
                c_ir[r1 * k_keep + r2] = acc;
            }
        }
        let mut vc = vec![0.0_f64; n * k_keep];
        for i in 0..n {
            for r2 in 0..k_keep {
                let mut acc = 0.0;
                for r1 in 0..k_keep {
                    acc += v_mat[(i, r1)] * c_ir[r1 * k_keep + r2];
                }
                vc[i * k_keep + r2] = acc;
            }
        }
        let mut k_out = vec![0.0_f64; n * n];
        for i in 0..n {
            for j in 0..n {
                let mut acc = 0.0;
                for r in 0..k_keep {
                    acc += vc[i * k_keep + r] * v_mat[(j, r)];
                }
                k_out[i * n + j] = acc;
            }
        }
        k_out
    } else {
        k_sym
    };

    // Exact QFT 2-body Feynman coincidence bubble integral operator G_0^{op} = K_op + i A_op:
    //   K_op[i, j] = (2.0 / rho) * K_eff[i, j] * A_1[i, j]                   (exact real symmetric dispersive part)
    //   A_op[i, j] = (1.0 / rho) * (A_1[i, j]^2 - 0.25 * Delta_eff[i, j]^2)  (exact Cutkosky 2-particle cut >= 0)
    let inv_rho = 1.0 / rho;
    let mut k_op = vec![0.0_f64; n * n];
    let mut a_op_mat = Mat::<f64>::zeros(n, n);
    for i in 0..n {
        for j in 0..n {
            let ke = k_eff[i * n + j];
            let ae = a1[i * n + j];
            let de = delta_eff[i * n + j];
            k_op[i * n + j] = 2.0 * inv_rho * ke * ae;
            a_op_mat[(i, j)] = inv_rho * (ae * ae - 0.25 * de * de);
        }
    }

    // Eigendecompose real symmetric PSD A_op to get exact square root B = A_op^{1/2};
    // FAIL-CLOSED PSD guard: no silent clamp of negative eigenvalues below -1e-13!
    let eig_a = a_op_mat.selfadjoint_eigendecomposition(Side::Lower);
    let ua = eig_a.u();
    let sa = eig_a.s().column_vector();
    let mut min_a_op_eigenvalue = f64::INFINITY;
    for k in 0..n {
        if sa[k] < min_a_op_eigenvalue {
            min_a_op_eigenvalue = sa[k];
        }
    }
    assert!(
        min_a_op_eigenvalue >= -1e-13,
        "FAIL-CLOSED PSD VIOLATION: min eigenvalue of exact Cutkosky A_op is {:.3e} < -1e-13",
        min_a_op_eigenvalue
    );
    let mut b_sqrt = Mat::<fc64>::zeros(n, n);
    for k in 0..n {
        let lam = sa[k];
        if lam <= 0.0 {
            continue;
        }
        let rlam = lam.sqrt();
        for i in 0..n {
            let uik = ua[(i, k)] * rlam;
            for j in 0..n {
                b_sqrt[(i, j)] = b_sqrt[(i, j)] + fc64::new(uik * ua[(j, k)], 0.0);
            }
        }
    }

    // Solve Lippmann-Schwinger (I - g * G_0^{op}) T = g * I via complex LU in faer
    let mut lhs = Mat::<fc64>::zeros(n, n);
    let mut rhs = Mat::<fc64>::zeros(n, n);
    for i in 0..n {
        rhs[(i, i)] = fc64::new(g_coupling, 0.0);
        for j in 0..n {
            let g0_re = k_op[i * n + j];
            let g0_im = a_op_mat[(i, j)];
            let diag = if i == j { 1.0 } else { 0.0 };
            lhs[(i, j)] = fc64::new(diag - g_coupling * g0_re, -g_coupling * g0_im);
        }
    }
    let lu = lhs.partial_piv_lu();
    let t_mat = lu.solve(&rhs);

    // Exact optical theorem check: Im(T) = (T - T^dag) / (2 i) == T^dag A_op T
    let mut a_op_c = Mat::<fc64>::zeros(n, n);
    for i in 0..n {
        for j in 0..n {
            a_op_c[(i, j)] = fc64::new(a_op_mat[(i, j)], 0.0);
        }
    }
    let t_dag = t_mat.adjoint().to_owned();
    let rhs_opt = &t_dag * &a_op_c * &t_mat;
    let mut opt_err_sq = 0.0_f64;
    let mut tr_t_re = 0.0_f64;
    let mut tr_t_im = 0.0_f64;
    for i in 0..n {
        tr_t_re += t_mat[(i, i)].re;
        tr_t_im += t_mat[(i, i)].im;
        for j in 0..n {
            let t_ij = c64(t_mat[(i, j)].re, t_mat[(i, j)].im);
            let td_ij = c64(t_dag[(i, j)].re, t_dag[(i, j)].im);
            let im_t = (t_ij - td_ij) / c64(0.0, 2.0);
            let r_ij = c64(rhs_opt[(i, j)].re, rhs_opt[(i, j)].im);
            opt_err_sq += (im_t - r_ij).norm_sqr();
        }
    }
    let optical_theorem_err = opt_err_sq.sqrt();

    // Exact on-shell S-matrix: S = I + 2 i B T B
    let btb = &b_sqrt * &t_mat * &b_sqrt;
    let mut s_mat = Mat::<fc64>::zeros(n, n);
    let mut s_minus_i_sq = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let v = c64(btb[(i, j)].re, btb[(i, j)].im);
            let shift = c64(0.0, 2.0) * v;
            s_minus_i_sq += shift.norm_sqr();
            let diag = if i == j { c64(1.0, 0.0) } else { c64(0.0, 0.0) };
            let sv = diag + shift;
            s_mat[(i, j)] = fc64::new(sv.re, sv.im);
        }
    }
    let s_nontrivial_norm = s_minus_i_sq.sqrt();
    let total_cross_section_sigma = 0.5 * s_minus_i_sq;

    // Exact unitarity ||S^dag S - I||_F
    let sds = s_mat.adjoint().to_owned() * &s_mat;
    let mut s_unit_sq = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let target = if i == j { 1.0 } else { 0.0 };
            let dr = sds[(i, j)].re - target;
            let di = sds[(i, j)].im;
            s_unit_sq += dr * dr + di * di;
        }
    }
    let s_unitarity_err = s_unit_sq.sqrt();

    ScatteringObservables {
        causal_pairs,
        link_count,
        kr_solve_residual: kr_res,
        svd_sqrt_residual,
        min_a_op_eigenvalue,
        s_unitarity_err,
        optical_theorem_err,
        s_nontrivial_norm,
        total_cross_section_sigma,
        trace_t_re: tr_t_re,
        trace_t_im: tr_t_im,
    }
}

fn boost_2d(pts: &[[f64; 2]], gamma: f64, gamma_beta: f64) -> Vec<[f64; 2]> {
    let mut out: Vec<[f64; 2]> = pts
        .iter()
        .map(|&[t, x]| [gamma * t + gamma_beta * x, gamma_beta * t + gamma * x])
        .collect();
    out.sort_by(|a, b| a[0].total_cmp(&b[0]));
    out
}

fn boost_4d_matrix(pts: &[[f64; 4]], lam: &[[f64; 4]; 4]) -> Vec<[f64; 4]> {
    let mut out: Vec<[f64; 4]> = pts
        .iter()
        .map(|p| {
            let mut q = [0.0_f64; 4];
            for i in 0..4 {
                for j in 0..4 {
                    q[i] += lam[i][j] * p[j];
                }
            }
            q
        })
        .collect();
    out.sort_by(|a, b| a[0].total_cmp(&b[0]));
    out
}

/// Exact SO^+(3,1) boost matrices:
///   1. Lambda_x   (gamma = 5/3, beta = 4/5, exact rational SO^+(3,1; Q))
///   2. Lambda_111 (gamma = 2, beta = sqrt(3)/2 along (1,1,1)/sqrt(3), exact rational SO^+(3,1; Q))
///   3. Lambda_xy_Z (gamma = 3, exact integer SO^+(3,1; Z))
///   4. Lambda_111_Z (gamma = 7, exact integer SO^+(3,1; Z))
fn build_exact_lorentz_boosts() -> ([(&'static str, [[f64; 4]; 4]); 4], f64) {
    let lam_x_5_3: [[f64; 4]; 4] = [
        [5.0 / 3.0, 4.0 / 3.0, 0.0, 0.0],
        [4.0 / 3.0, 5.0 / 3.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let lam_111_2: [[f64; 4]; 4] = [
        [2.0, 1.0, 1.0, 1.0],
        [1.0, 4.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0],
        [1.0, 1.0 / 3.0, 4.0 / 3.0, 1.0 / 3.0],
        [1.0, 1.0 / 3.0, 1.0 / 3.0, 4.0 / 3.0],
    ];
    let lam_xy_z3: [[f64; 4]; 4] = [
        [3.0, 2.0, 2.0, 0.0],
        [2.0, 2.0, 1.0, 0.0],
        [2.0, 1.0, 2.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let lam_111_z7: [[f64; 4]; 4] = [
        [7.0, 4.0, 4.0, 4.0],
        [4.0, 3.0, 2.0, 2.0],
        [4.0, 2.0, 3.0, 2.0],
        [4.0, 2.0, 2.0, 3.0],
    ];
    let boosts = [
        ("Lambda_x_gamma_5_3", lam_x_5_3),
        ("Lambda_111_gamma_2", lam_111_2),
        ("Lambda_xy_Z_gamma_3", lam_xy_z3),
        ("Lambda_111_Z_gamma_7", lam_111_z7),
    ];
    let eta = [-1.0_f64, 1.0, 1.0, 1.0];
    let mut max_eta_err = 0.0_f64;
    for &(_, lam) in &boosts {
        for i in 0..4 {
            for j in 0..4 {
                let mut s = 0.0;
                for k in 0..4 {
                    s += lam[k][i] * eta[k] * lam[k][j];
                }
                let target = if i == j { eta[i] } else { 0.0 };
                max_eta_err = max_eta_err.max((s - target).abs());
            }
        }
    }
    (boosts, max_eta_err)
}

#[derive(Serialize, Debug, Clone)]
struct BoostInvarianceRow {
    boost_name: String,
    causal_pair_diff: i64,
    link_count_diff: i64,
    sigma_drift: f64,
    s_norm_drift: f64,
    trace_t_drift: f64,
    optical_err_boosted: f64,
    s_unitarity_err_boosted: f64,
    min_a_op_eigenvalue_boosted: f64,
}

#[derive(Serialize, Debug, Clone)]
struct DensityConvergenceRow {
    dimension: usize,
    n_events: usize,
    ensembles: usize,
    mean_sigma_tot: f64,
    rms_sigma_tot: f64,
    rel_rms_sigma_tot: f64,
    mean_s_nontrivial_norm: f64,
    max_s_unitarity_err: f64,
    max_optical_theorem_err: f64,
    max_kr_solve_residual: f64,
    max_svd_residual: f64,
    min_a_op_eigenvalue: f64,
}

#[derive(Serialize, Debug, Clone)]
struct FixedClockControlRow {
    lattice_name: String,
    n_rest_sites: usize,
    n_boosted_sites: usize,
    sigma_rest: f64,
    sigma_boosted: f64,
    relative_frame_shift: f64,
}

#[derive(Serialize, Debug, Clone)]
struct CausalSetScatteringAudit {
    lorentz_boost_eta_err: f64,
    mass_m: f64,
    coupling_g_2d: f64,
    coupling_g_4d: f64,
    ir_mode_cap_4d: usize,
    // Exact boost invariance on the SAME sprinkled causal set (2D & 4D)
    boost_2d_n256: Vec<BoostInvarianceRow>,
    boost_4d_n256: Vec<BoostInvarianceRow>,
    // Free control (g = 0) explicit verification
    free_control_2d_s_minus_i: f64,
    free_control_4d_s_minus_i: f64,
    // Sprinkling-density convergence across N = 128, 256, 512, 1024
    convergence_2d: Vec<DensityConvergenceRow>,
    convergence_4d: Vec<DensityConvergenceRow>,
    fitted_rms_exponent_2d: f64,
    fitted_rms_exponent_4d: f64,
    // Fixed-clock regular cubic / D_{3,1} lattice negative control (preferred-frame O(10^-1) shift!)
    fixed_clock_controls: Vec<FixedClockControlRow>,
}

fn fit_power_law_exponent(xs: &[f64], ys: &[f64]) -> f64 {
    let m = xs.len() as f64;
    let lx: Vec<f64> = xs.iter().map(|x| x.ln()).collect();
    let ly: Vec<f64> = ys.iter().map(|y| y.ln()).collect();
    let mx = lx.iter().sum::<f64>() / m;
    let my = ly.iter().sum::<f64>() / m;
    let mut num = 0.0;
    let mut den = 0.0;
    for i in 0..xs.len() {
        num += (lx[i] - mx) * (ly[i] - my);
        den += (lx[i] - mx).powi(2);
    }
    num / den
}

fn eval_2d_pointset(pts: &[[f64; 2]], mass_m: f64, g_2d: f64) -> ScatteringObservables {
    let n = pts.len();
    let v2 = 0.5_f64;
    let rho = (n as f64) / v2;
    let (c_mat, l_mat, c_pairs, l_cnt) = build_causal_and_link_matrices(pts);
    let _ = l_mat;
    let a = 0.5;
    let b = (mass_m * mass_m) / (2.0 * rho);
    let (kr, kr_res) = solve_johnston_retarded(n, &c_mat, a, b);
    compute_twobody_causal_scattering(n, &kr, c_pairs, l_cnt, kr_res, rho, g_2d, None)
}

fn eval_4d_pointset(pts: &[[f64; 4]], mass_m: f64, g_4d: f64, ir_cap: usize) -> ScatteringObservables {
    let n = pts.len();
    let v4 = PI / 24.0;
    let rho = (n as f64) / v4;
    let (_c_mat, l_mat, c_pairs, l_cnt) = build_causal_and_link_matrices(pts);
    let a4 = rho.sqrt() / (2.0 * PI * 6.0_f64.sqrt());
    let b4 = (mass_m * mass_m) * a4 / rho;
    let (kr, kr_res) = solve_johnston_retarded(n, &l_mat, a4, b4);
    compute_twobody_causal_scattering(n, &kr, c_pairs, l_cnt, kr_res, rho, g_4d, Some(ir_cap))
}

fn run_part2_causal_set_scattering(mode: RunMode) -> CausalSetScatteringAudit {
    let (boosts_4d, lorentz_boost_eta_err) = build_exact_lorentz_boosts();
    let mass_m = 1.5_f64;
    let coupling_g_2d = 14.0_f64;
    let coupling_g_4d = 10.0_f64;
    let ir_mode_cap_4d = 16_usize;

    // 1. Exact boost invariance on the SAME sprinkled causal set (N = 256, 2D and 4D)
    let pts_2d_ref = sprinkle_2d_diamond(256, 0x2d00_2026_0001);
    let obs_2d_ref = eval_2d_pointset(&pts_2d_ref, mass_m, coupling_g_2d);
    let obs_2d_free = eval_2d_pointset(&pts_2d_ref, mass_m, 0.0);

    let boosts_2d: [(&str, f64, f64); 2] = [
        ("Lambda_2D_gamma_5_3", 5.0 / 3.0, 4.0 / 3.0),
        ("Lambda_2D_gamma_2", 2.0, 3.0_f64.sqrt()),
    ];
    let boost_2d_n256: Vec<BoostInvarianceRow> = boosts_2d
        .iter()
        .map(|&(name, gam, gb)| {
            let pts_b = boost_2d(&pts_2d_ref, gam, gb);
            let obs_b = eval_2d_pointset(&pts_b, mass_m, coupling_g_2d);
            BoostInvarianceRow {
                boost_name: name.to_string(),
                causal_pair_diff: (obs_b.causal_pairs as i64) - (obs_2d_ref.causal_pairs as i64),
                link_count_diff: (obs_b.link_count as i64) - (obs_2d_ref.link_count as i64),
                sigma_drift: (obs_b.total_cross_section_sigma - obs_2d_ref.total_cross_section_sigma).abs(),
                s_norm_drift: (obs_b.s_nontrivial_norm - obs_2d_ref.s_nontrivial_norm).abs(),
                trace_t_drift: ((obs_b.trace_t_re - obs_2d_ref.trace_t_re).powi(2)
                    + (obs_b.trace_t_im - obs_2d_ref.trace_t_im).powi(2))
                .sqrt(),
                optical_err_boosted: obs_b.optical_theorem_err,
                s_unitarity_err_boosted: obs_b.s_unitarity_err,
                min_a_op_eigenvalue_boosted: obs_b.min_a_op_eigenvalue,
            }
        })
        .collect();

    let pts_4d_ref = sprinkle_4d_diamond(256, 0x4d00_2026_0001);
    let obs_4d_ref = eval_4d_pointset(&pts_4d_ref, mass_m, coupling_g_4d, ir_mode_cap_4d);
    let obs_4d_free = eval_4d_pointset(&pts_4d_ref, mass_m, 0.0, ir_mode_cap_4d);

    let boost_4d_n256: Vec<BoostInvarianceRow> = boosts_4d
        .iter()
        .map(|&(name, lam)| {
            let pts_b = boost_4d_matrix(&pts_4d_ref, &lam);
            let obs_b = eval_4d_pointset(&pts_b, mass_m, coupling_g_4d, ir_mode_cap_4d);
            BoostInvarianceRow {
                boost_name: name.to_string(),
                causal_pair_diff: (obs_b.causal_pairs as i64) - (obs_4d_ref.causal_pairs as i64),
                link_count_diff: (obs_b.link_count as i64) - (obs_4d_ref.link_count as i64),
                sigma_drift: (obs_b.total_cross_section_sigma - obs_4d_ref.total_cross_section_sigma).abs(),
                s_norm_drift: (obs_b.s_nontrivial_norm - obs_4d_ref.s_nontrivial_norm).abs(),
                trace_t_drift: ((obs_b.trace_t_re - obs_4d_ref.trace_t_re).powi(2)
                    + (obs_b.trace_t_im - obs_4d_ref.trace_t_im).powi(2))
                .sqrt(),
                optical_err_boosted: obs_b.optical_theorem_err,
                s_unitarity_err_boosted: obs_b.s_unitarity_err,
                min_a_op_eigenvalue_boosted: obs_b.min_a_op_eigenvalue,
            }
        })
        .collect();

    // 2. Sprinkling-density convergence across N = 128, 256, 512, 1024 (smoke: N = 128, 256)
    //    Consistent ensemble counts: m = 6 across N = 128, 256, 512 and m = 4 at N = 1024,
    //    with Bessel-corrected 1 / (m - 1) sample standard deviation!
    let schedule_2d: Vec<(usize, usize)> = if mode == RunMode::Smoke {
        vec![(128, 4), (256, 4)]
    } else {
        vec![(128, 6), (256, 6), (512, 6), (1024, 4)]
    };
    let schedule_4d: Vec<(usize, usize)> = if mode == RunMode::Smoke {
        vec![(128, 4), (256, 4)]
    } else {
        vec![(128, 6), (256, 6), (512, 6), (1024, 4)]
    };

    let summarize = |dim: usize, n: usize, obs_list: &[ScatteringObservables]| -> DensityConvergenceRow {
        let m = obs_list.len() as f64;
        let mean_sig = obs_list.iter().map(|o| o.total_cross_section_sigma).sum::<f64>() / m;
        let denom = if obs_list.len() > 1 { (obs_list.len() - 1) as f64 } else { 1.0 };
        let var_sig = obs_list
            .iter()
            .map(|o| (o.total_cross_section_sigma - mean_sig).powi(2))
            .sum::<f64>()
            / denom;
        let rms_sig = var_sig.sqrt();
        let mean_s_norm = obs_list.iter().map(|o| o.s_nontrivial_norm).sum::<f64>() / m;
        let max_su = obs_list.iter().map(|o| o.s_unitarity_err).fold(0.0_f64, f64::max);
        let max_opt = obs_list.iter().map(|o| o.optical_theorem_err).fold(0.0_f64, f64::max);
        let max_kr = obs_list.iter().map(|o| o.kr_solve_residual).fold(0.0_f64, f64::max);
        let max_svd = obs_list.iter().map(|o| o.svd_sqrt_residual).fold(0.0_f64, f64::max);
        let min_eig = obs_list.iter().map(|o| o.min_a_op_eigenvalue).fold(f64::INFINITY, f64::min);
        DensityConvergenceRow {
            dimension: dim,
            n_events: n,
            ensembles: obs_list.len(),
            mean_sigma_tot: mean_sig,
            rms_sigma_tot: rms_sig,
            rel_rms_sigma_tot: rms_sig / (mean_sig.abs() + 1e-30),
            mean_s_nontrivial_norm: mean_s_norm,
            max_s_unitarity_err: max_su,
            max_optical_theorem_err: max_opt,
            max_kr_solve_residual: max_kr,
            max_svd_residual: max_svd,
            min_a_op_eigenvalue: min_eig,
        }
    };

    let convergence_2d: Vec<DensityConvergenceRow> = schedule_2d
        .iter()
        .map(|&(n, ens)| {
            let obs_list: Vec<ScatteringObservables> = (0..ens)
                .into_par_iter()
                .map(|e| {
                    let seed = 0x2d00_0000_0000_u64 ^ ((n as u64) << 16) ^ ((e as u64) + 1);
                    let pts = sprinkle_2d_diamond(n, seed);
                    eval_2d_pointset(&pts, mass_m, coupling_g_2d)
                })
                .collect();
            summarize(2, n, &obs_list)
        })
        .collect();

    let convergence_4d: Vec<DensityConvergenceRow> = schedule_4d
        .iter()
        .map(|&(n, ens)| {
            let obs_list: Vec<ScatteringObservables> = (0..ens)
                .into_par_iter()
                .map(|e| {
                    let seed = 0x4d00_0000_0000_u64 ^ ((n as u64) << 16) ^ ((e as u64) + 1);
                    let pts = sprinkle_4d_diamond(n, seed);
                    eval_4d_pointset(&pts, mass_m, coupling_g_4d, ir_mode_cap_4d)
                })
                .collect();
            summarize(4, n, &obs_list)
        })
        .collect();

    let ns_2d: Vec<f64> = convergence_2d.iter().map(|r| r.n_events as f64).collect();
    let rms_2d: Vec<f64> = convergence_2d.iter().map(|r| r.rel_rms_sigma_tot).collect();
    let fitted_rms_exponent_2d = fit_power_law_exponent(&ns_2d, &rms_2d);

    let ns_4d: Vec<f64> = convergence_4d.iter().map(|r| r.n_events as f64).collect();
    let rms_4d: Vec<f64> = convergence_4d.iter().map(|r| r.rel_rms_sigma_tot).collect();
    let fitted_rms_exponent_4d = fit_power_law_exponent(&ns_4d, &rms_4d);

    // 3. Fixed-clock regular cubic / D_{3,1} lattice negative controls!
    //    Place a fixed-clock lattice in the lab frame and intersect with rest diamond D vs boosted diamond Lambda(D)
    //    using a fixed-clock time-stepped causal stencil (t_y - t_x >= dt_clock and |x_y - x_x| <= c_lat (t_y - t_x)
    //    with preferred-frame clock step truncation): because the fixed-clock lattice breaks boost invariance,
    //    boosting the diamond tilts the lattice slices and shifts the 2-body scattering cross section by O(10^-1)!
    let mut fixed_clock_controls: Vec<FixedClockControlRow> = Vec::new();

    // Control A: 2D fixed-clock square lattice, MATCHED N_rest == N_boost, evaluated via the EXACT
    // SAME full causal matrix C (`eval_2d_pointset`) as 2D Poisson causal sets!
    // Intersecting the lab-frame square lattice a Z^2 with the rest diamond D vs the Lambda_x(gamma=5/3)
    // boosted diamond Lambda_x(D) (9:1 null aspect ratio) breaks boost invariance even with full C!
    let sample_square_2d = |a_step: f64, ox: f64, ot: f64, gam: f64, gb: f64| -> Vec<[f64; 2]> {
        let mut pts: Vec<[f64; 2]> = Vec::new();
        let bound = (0.5 * (gam + gb) / a_step).ceil() as i32 + 2;
        for it in -bound..=bound {
            for ix in -bound..=bound {
                let t = ((it as f64) + ot) * a_step;
                let x = ((ix as f64) + ox) * a_step;
                let t0 = gam * t - gb * x;
                let x0 = -gb * t + gam * x;
                if t0.abs() + x0.abs() < 0.5 {
                    pts.push([t, x]);
                }
            }
        }
        pts.sort_by(|p, q| p[0].total_cmp(&q[0]).then_with(|| p[1].total_cmp(&q[1])));
        pts
    };
    // Exact number-theoretic matched-N 2D square lattice:
    // At a = 1/24 with offset (ox = 0.25, ot = 0.5), u/a = it + ix + 0.75 and v/a = it - ix + 0.25:
    //   Rest diamond |u/a|<12, |v/a|<12 gives EXACTLY (24*24)/2 = 288 sites;
    //   Boosted diamond Lambda_x(gamma=5/3) |u/a|<36, |v/a|<4 gives EXACTLY (72*8)/2 = 288 sites!
    // Identical lattice spacing, identical offset, identical site count (288 == 288), full causal matrix C!
    let a2_lat = 1.0_f64 / 24.0_f64;
    let pts2_rest = sample_square_2d(a2_lat, 0.25, 0.5, 1.0, 0.0);
    let pts2_boost = sample_square_2d(a2_lat, 0.25, 0.5, 5.0 / 3.0, 4.0 / 3.0);
    let n2_rest = pts2_rest.len();
    let n2_boost = pts2_boost.len();
    assert_eq!(
        n2_rest, n2_boost,
        "2D fixed-clock control must match N_rest == N_boost exactly (got {n2_rest} vs {n2_boost})"
    );
    let sig2_rest = eval_2d_pointset(&pts2_rest, mass_m, coupling_g_2d).total_cross_section_sigma;
    let sig2_boost = eval_2d_pointset(&pts2_boost, mass_m, coupling_g_2d).total_cross_section_sigma;
    fixed_clock_controls.push(FixedClockControlRow {
        lattice_name: "2D_fixed_clock_square_fullC_vs_Lambda_x_gamma_5_3".to_string(),
        n_rest_sites: n2_rest,
        n_boosted_sites: n2_boost,
        sigma_rest: sig2_rest,
        sigma_boosted: sig2_boost,
        relative_frame_shift: (sig2_boost - sig2_rest).abs() / (sig2_rest.abs() + 1e-30),
    });

    // Control B: 4D fixed-clock D_{3,1} lattice (checkerboard parity t+x+y+z even, 6 future null rays dt=1)
    // inside rest diamond D vs boosted diamond Lambda_111(D) (gamma = 2)
    let a4_lat = 0.145_f64;
    let build_fixed_clock_d31 = |lam_inv: &[[f64; 4]; 4]| -> (usize, f64) {
        let mut pts: Vec<[f64; 4]> = Vec::new();
        let mut int_coords: Vec<[i32; 4]> = Vec::new();
        let bound = (1.1 / a4_lat).ceil() as i32;
        for it in -bound..=bound {
            for ix in -bound..=bound {
                for iy in -bound..=bound {
                    for iz in -bound..=bound {
                        if (it + ix + iy + iz).rem_euclid(2) != 0 {
                            continue;
                        }
                        let p = [
                            (it as f64) * a4_lat,
                            (ix as f64) * a4_lat,
                            (iy as f64) * a4_lat,
                            (iz as f64) * a4_lat,
                        ];
                        let mut p0 = [0.0_f64; 4];
                        for i in 0..4 {
                            for j in 0..4 {
                                p0[i] += lam_inv[i][j] * p[j];
                            }
                        }
                        let r0 = (p0[1] * p0[1] + p0[2] * p0[2] + p0[3] * p0[3]).sqrt();
                        if p0[0].abs() + r0 < 0.5 {
                            pts.push(p);
                            int_coords.push([it, ix, iy, iz]);
                        }
                    }
                }
            }
        }
        // Sort by integer time it
        let mut idx_ord: Vec<usize> = (0..pts.len()).collect();
        idx_ord.sort_by_key(|&k| (int_coords[k][0], int_coords[k][1], int_coords[k][2], int_coords[k][3]));
        let sorted_int: Vec<[i32; 4]> = idx_ord.iter().map(|&k| int_coords[k]).collect();
        let n = sorted_int.len();
        // Fixed-clock 6-future-null-ray D_{3,1} step matrix (dt=1, |dx|+|dy|+|dz|=1)
        let mut step_mat = vec![0_u8; n * n];
        for i in 0..n {
            for j in 0..i {
                let dt = sorted_int[i][0] - sorted_int[j][0];
                if dt != 1 {
                    continue;
                }
                let manh = (sorted_int[i][1] - sorted_int[j][1]).abs()
                    + (sorted_int[i][2] - sorted_int[j][2]).abs()
                    + (sorted_int[i][3] - sorted_int[j][3]).abs();
                if manh == 1 {
                    step_mat[i * n + j] = 1;
                }
            }
        }
        let rho_lat = 0.5 / a4_lat.powi(4);
        let a_c = rho_lat.sqrt() / (2.0 * PI * 6.0_f64.sqrt());
        let b_c = (mass_m * mass_m) * a_c / rho_lat;
        let (kr, kr_res) = solve_johnston_retarded(n, &step_mat, a_c, b_c);
        let obs = compute_twobody_causal_scattering(
            n,
            &kr,
            0,
            0,
            kr_res,
            rho_lat,
            coupling_g_4d,
            Some(ir_mode_cap_4d),
        );
        (n, obs.total_cross_section_sigma)
    };
    let id4 = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let lam_111_inv = [
        [2.0, -1.0, -1.0, -1.0],
        [-1.0, 4.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0],
        [-1.0, 1.0 / 3.0, 4.0 / 3.0, 1.0 / 3.0],
        [-1.0, 1.0 / 3.0, 1.0 / 3.0, 4.0 / 3.0],
    ];
    let (n4_rest, sig4_rest) = build_fixed_clock_d31(&id4);
    let (n4_boost, sig4_boost) = build_fixed_clock_d31(&lam_111_inv);
    fixed_clock_controls.push(FixedClockControlRow {
        lattice_name: "4D_fixed_clock_D31_vs_Lambda_111_gamma_2".to_string(),
        n_rest_sites: n4_rest,
        n_boosted_sites: n4_boost,
        sigma_rest: sig4_rest,
        sigma_boosted: sig4_boost,
        relative_frame_shift: (sig4_boost - sig4_rest).abs() / (sig4_rest.abs() + 1e-30),
    });

    CausalSetScatteringAudit {
        lorentz_boost_eta_err,
        mass_m,
        coupling_g_2d,
        coupling_g_4d,
        ir_mode_cap_4d,
        boost_2d_n256,
        boost_4d_n256,
        free_control_2d_s_minus_i: obs_2d_free.s_nontrivial_norm,
        free_control_4d_s_minus_i: obs_4d_free.s_nontrivial_norm,
        convergence_2d,
        convergence_4d,
        fitted_rms_exponent_2d,
        fitted_rms_exponent_4d,
        fixed_clock_controls,
    }
}

// =================================================================================================
// SECTION 3. TOP-LEVEL REPORT & MAIN
// =================================================================================================

#[derive(Serialize, Debug)]
struct FullReport {
    mode: String,
    parameter_disclosure: String,
    part1a_multiplaquette_qca: MultiPlaquetteQcaAudit,
    part1b_live_two_defect_braiding: TwoDefectBraidingAudit,
    part1c_string_tension: StringTensionAudit,
    part2_causal_set_scattering: CausalSetScatteringAudit,
}

fn main() {
    let args = CliArgs::parse();
    let (g2t, u2t_err, d2t_err, a4_ord) = build_2t_group();

    let part1a = run_part1a_multiplaquette_qca(&g2t, u2t_err, d2t_err, a4_ord);
    let part1b = run_part1b_live_two_defect_braiding(&g2t);
    let part1c = run_part1c_string_tension(args.mode);
    let part2 = run_part2_causal_set_scattering(args.mode);

    let mode_str = match args.mode {
        RunMode::Smoke => "smoke",
        RunMode::Full => "full",
    };

    let report = FullReport {
        mode: mode_str.to_string(),
        parameter_disclosure: "Part 1 (k_continuous = 3 [g_B=0.35 (QCA)/0.25 (string), g_E=0.70 (QCA)/g_E^2 in {0,0.5,1,2,4}, g_h=0.55], k_discrete = 4 [|2T|=24, dim_link=5 (j in {0,1/2}), 3D 2-plaq hinge / 4-plaq tet / 11-plaq 3x2x2 double-cube, CKR Z_2 edge qubits]). Part 2 (k_continuous = 3 [m=1.5, g_2D=14.0, g_4D=10.0], k_discrete = 3 [2D & 4D diamonds, N=128..1024, 4D IR SJ spectral cap=16])".to_string(),
        part1a_multiplaquette_qca: part1a,
        part1b_live_two_defect_braiding: part1b,
        part1c_string_tension: part1c,
        part2_causal_set_scattering: part2,
    };

    let json_text = serde_json::to_string_pretty(&report).expect("serialize JSON");
    if let Some(ref path) = args.output {
        fs::write(path, format!("{json_text}\n")).expect("write output JSON");
    }
    if args.json {
        println!("{json_text}");
    } else {
        println!("=================================================================================");
        println!("MULTI-PLAQUETTE 3D 2T QLM + CKR BRAIDING (B-45) & CAUSAL-SET 2-BODY SCATTERING");
        println!("=================================================================================");
        println!("Mode: {mode_str}");
        println!("{}", report.parameter_disclosure);
        println!();
        let p1a = &report.part1a_multiplaquette_qca;
        println!(
            "[PART 1A] 3D Multi-Plaquette 2T QLM + Local Z_2 CKR QCA (dim={}):",
            p1a.hinge_full_unprojected_dim
        );
        println!(
            "  |2T|={}, |A_4|={}, [L,R]={:.3e}, W_cov={:.3e}, local_hop_2T_err={:.3e}, local_comm_UE_Uhop={:.4}, local_0link={:.4}",
            p1a.group_2t_order, p1a.group_a4_order, p1a.link_lr_comm_err, p1a.link_w_covariance_err,
            p1a.local_hop_gauss_2t_err, p1a.local_electric_hop_noncomm_norm, p1a.local_zero_link_gauss_violation
        );
        println!(
            "  hinge U_dyn: unit={:.3e}, 2T_gauss={:.3e}, CKR_gauss={:.3e}, CKR_plaq={:.3e}, hinge_0link_viol={:.4}",
            p1a.hinge_u_dyn_unitarity_err, p1a.hinge_u_dyn_2t_gauss_max_err,
            p1a.hinge_u_dyn_ckr_gauss_max_err, p1a.hinge_ckr_plaquette_comm_max_err, p1a.hinge_zero_link_gauss_violation
        );
        println!(
            "  non-comm: ||[U_E,U_hop]||={:.4}, ||[U_B,U_E]||={:.4}, ||[U_B,U_hop]||={:.4}",
            p1a.hinge_comm_ue_uhop_norm, p1a.hinge_comm_ub_ue_norm, p1a.hinge_comm_ub_uhop_norm
        );
        println!(
            "  4-plaq 3D tet (dim={}): unit={:.3e}, 2T_gauss={:.3e}, ||[U_B,U_E]||={:.4}, ||[U_B0,U_B1]||={:.4}",
            p1a.tet_link_dim, p1a.tet_ub_ue_unitarity_err, p1a.tet_ub_ue_2t_gauss_max_err, p1a.tet_comm_ub_ue_norm, p1a.tet_comm_p0_p1_norm
        );
        println!(
            "  CKR 3D tet algebra: shared_anticomm={:.3e}, disjoint_comm={:.3e}",
            p1a.ckr_shared_vertex_anticomm_err, p1a.ckr_disjoint_edge_comm_err
        );
        println!();

        let p1b = &report.part1b_live_two_defect_braiding;
        println!(
            "[PART 1B] Live 2-Defect 3D T-Junction Braiding (B-45, dim={}):",
            p1b.tjunction_hilbert_dim
        );
        println!(
            "  init_norm={:.12}, 2T_gauss={:.3e}, CKR_gauss={:.3e}",
            p1b.initial_state_norm, p1b.initial_state_2t_gauss_max_err, p1b.initial_state_ckr_gauss_max_err
        );
        println!(
            "  CKR exchange: alg={:.12} ({:+.2e}i), live_U={:.12} ({:+.2e}i), trotter32={:.12}, state_err={:.3e}",
            p1b.algebraic_ckr_exchange_re, p1b.algebraic_ckr_exchange_im,
            p1b.live_unitary_ckr_exchange_re, p1b.live_unitary_ckr_exchange_im,
            p1b.trotter32_ckr_exchange_re, p1b.live_ckr_exchange_state_err
        );
        println!(
            "  Boson control (no CKR): live_U={:+.12}, state_err={:.3e} | singlet cross-check: CKR={:+.6}, boson={:+.6}",
            p1b.bosonic_control_exchange_re, p1b.bosonic_control_state_err,
            p1b.singlet_ckr_exchange_re, p1b.singlet_boson_exchange_re
        );
        println!(
            "  Pauli: same_color_double_occ={:.3e}, opp_color_double_occ={:.6} | 2pi_monodromy: 2T={:+.12} (32step={:+.12}), A4_ctrl={:+.12}",
            p1b.pauli_same_color_double_occ_amp, p1b.pauli_opposite_color_double_occ_amp,
            p1b.single_defect_2pi_monodromy_re, p1b.single_defect_32step_su2_monodromy_re, p1b.adjoint_a4_2pi_boson_control_re
        );
        println!();

        let p1c = &report.part1c_string_tension;
        println!(
            "[PART 1C] 3D {} ({}V, {}E, {}P) Dynamical Confining String Tension V(R) (vac_dim={}):",
            p1c.lattice_shape, p1c.vertices, p1c.edges, p1c.plaquettes_3d, p1c.vacuum_spin_network_dim
        );
        println!(
            "  dual_625_err={:.3e}, hb_herm={:.3e}, analytic_gB0_err={:.3e}",
            p1c.dual_check_single_plaquette_err, p1c.hb_hermiticity_max_err, p1c.analytic_gb0_max_err
        );
        for row in &p1c.rows {
            println!(
                "  g_E^2={:.2} (g_B={:.2}): V(1)={:+.6}, V(2)={:+.6}, V(3)={:+.6}, V(4)={:+.6}, dV23={:+.4}, dV34={:+.4}, sigma_E={:+.6}, R^2={:.6} [{}]",
                row.g_e_sq, row.g_b, row.v_r1, row.v_r2, row.v_r3, row.v_r4_diag,
                row.delta_v_23, row.delta_v_34,
                row.fitted_string_tension_sigma, row.linear_fit_r2,
                if row.confining { "CONFINING" } else { "DECONFINED_CTRL" }
            );
        }
        println!();

        let p2 = &report.part2_causal_set_scattering;
        println!(
            "[PART 2] Interacting 2-Body Causal-Set Scattering (eta_err={:.3e}, free_2D={:.3e}, free_4D={:.3e}):",
            p2.lorentz_boost_eta_err, p2.free_control_2d_s_minus_i, p2.free_control_4d_s_minus_i
        );
        for row in &p2.boost_2d_n256 {
            println!(
                "  2D boost {:20}: dC={}, dL={}, d_sigma={:.3e}, d_S={:.3e}, d_TrT={:.3e}, opt={:.3e}, unit={:.3e}",
                row.boost_name, row.causal_pair_diff, row.link_count_diff,
                row.sigma_drift, row.s_norm_drift, row.trace_t_drift, row.optical_err_boosted, row.s_unitarity_err_boosted
            );
        }
        for row in &p2.boost_4d_n256 {
            println!(
                "  4D boost {:20}: dC={}, dL={}, d_sigma={:.3e}, d_S={:.3e}, d_TrT={:.3e}, opt={:.3e}, unit={:.3e}",
                row.boost_name, row.causal_pair_diff, row.link_count_diff,
                row.sigma_drift, row.s_norm_drift, row.trace_t_drift, row.optical_err_boosted, row.s_unitarity_err_boosted
            );
        }
        for row in &p2.convergence_2d {
            println!(
                "  2D N={:4} (ens={}): sigma={:.6} +/- {:.6} (rel={:.2}%), ||S-I||={:.4}, unit={:.3e}, opt={:.3e}",
                row.n_events, row.ensembles, row.mean_sigma_tot, row.rms_sigma_tot, 100.0 * row.rel_rms_sigma_tot,
                row.mean_s_nontrivial_norm, row.max_s_unitarity_err, row.max_optical_theorem_err
            );
        }
        println!("  2D fitted RMS scaling exponent: {:.4}", p2.fitted_rms_exponent_2d);
        for row in &p2.convergence_4d {
            println!(
                "  4D N={:4} (ens={}): sigma={:.6} +/- {:.6} (rel={:.2}%), ||S-I||={:.4}, unit={:.3e}, opt={:.3e}",
                row.n_events, row.ensembles, row.mean_sigma_tot, row.rms_sigma_tot, 100.0 * row.rel_rms_sigma_tot,
                row.mean_s_nontrivial_norm, row.max_s_unitarity_err, row.max_optical_theorem_err
            );
        }
        println!("  4D fitted RMS scaling exponent: {:.4}", p2.fitted_rms_exponent_4d);
        for ctrl in &p2.fixed_clock_controls {
            println!(
                "  Fixed-clock ctrl {:42}: N=({}->{}), sigma=({:.6}->{:.6}), shift={:.2}%",
                ctrl.lattice_name, ctrl.n_rest_sites, ctrl.n_boosted_sites,
                ctrl.sigma_rest, ctrl.sigma_boosted, 100.0 * ctrl.relative_frame_shift
            );
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_2t_group_order_unitarity_and_closure() {
        let (g2t, unit_err, det_err, a4_ord) = build_2t_group();
        assert_eq!(g2t.len(), 24);
        assert_eq!(a4_ord, 12);
        assert!(unit_err < 1e-14, "2T unitarity err={unit_err}");
        assert!(det_err < 1e-14, "2T det err={det_err}");

        // Verify exact group closure on all 24 x 24 = 576 products
        for a in &g2t {
            for b in &g2t {
                let prod = mat2_mul(a, b);
                let min_dist = g2t
                    .iter()
                    .map(|c| mat2_dist(&prod, c))
                    .fold(f64::INFINITY, f64::min);
                assert!(min_dist < 1e-12, "2T group closure violated: min_dist={min_dist}");
            }
        }
    }

    #[test]
    fn test_quantum_link_lr_commutation_and_unitarity() {
        let (g2t, _, _, _) = build_2t_group();
        for &idx_l in &[0usize, 3, 9, 17] {
            let l_mat = link_left_mat(&g2t[idx_l]);
            assert!(dense_unitarity_err(5, &l_mat) < 1e-14);
            for &idx_r in &[1usize, 5, 11, 22] {
                let r_mat = link_right_mat(&g2t[idx_r]);
                assert!(dense_unitarity_err(5, &r_mat) < 1e-14);
                let comm = dense_commutator_norm(5, &l_mat, &r_mat);
                assert!(comm < 1e-14, "L(g) and R(h) must commute on H_link, err={comm}");
            }
        }
    }

    #[test]
    fn test_triangle_plaquette_hb_hermitian_and_unitary_gate() {
        let hb = build_triangle_plaquette_hb();
        assert_eq!(hb.len(), 125 * 125);
        let (u_b, herm_err) = hermitian_expi(125, &hb, 0.35);
        assert!(herm_err < 1e-14, "triangle plaquette H_B must be Hermitian, err={herm_err}");
        let unit_err = dense_unitarity_err(125, &u_b);
        assert!(unit_err < 1e-12, "exp(i g_B H_B) must be unitary, err={unit_err}");
        // Verify nontrivial dynamics (U_B != I)
        let mut diff_i_sq = 0.0;
        for i in 0..125 {
            for j in 0..125 {
                let target = if i == j { c64(1.0, 0.0) } else { c64(0.0, 0.0) };
                diff_i_sq += (u_b[i * 125 + j] - target).norm_sqr();
            }
        }
        assert!(diff_i_sq.sqrt() > 1.0, "plaquette unitary gate must be nontrivial");
    }

    #[test]
    fn test_local_edge_hop_2t_gauge_commutation() {
        let (g2t, _, _, _) = build_2t_group();
        let m_e = build_local_edge_hop_80(false);
        let m_dag = dense_dag(80, &m_e);
        let herm_err: f64 = m_e
            .iter()
            .zip(m_dag.iter())
            .map(|(a, b)| (*a - *b).norm_sqr())
            .sum::<f64>()
            .sqrt();
        assert!(herm_err < 1e-14, "local edge hop M_e must be Hermitian");

        for &(iu, iv) in &[(2usize, 9usize), (11, 20), (4, 15)] {
            let gauge = build_local_edge_gauge_80(&g2t[iu], &g2t[iv]);
            assert!(dense_unitarity_err(80, &gauge) < 1e-13);
            let comm = dense_commutator_norm(80, &gauge, &m_e);
            assert!(comm < 1e-13, "M_e must commute with 2T local gauge G(g_u, g_v), err={comm}");
        }
    }

    #[test]
    fn test_exact_lorentz_boosts_preserve_minkowski_metric_and_causal_cone() {
        let (boosts, eta_err) = build_exact_lorentz_boosts();
        assert!(eta_err < 1e-14, "exact Lorentz boosts must preserve eta, err={eta_err}");

        let future_vec = [2.5_f64, 0.7, -0.4, 0.9];
        let s2_orig = -future_vec[0].powi(2)
            + future_vec[1].powi(2)
            + future_vec[2].powi(2)
            + future_vec[3].powi(2);
        assert!(s2_orig < 0.0);

        for (name, lam) in &boosts {
            let boosted = boost_4d_matrix(&[future_vec], lam)[0];
            let s2_boost = -boosted[0].powi(2)
                + boosted[1].powi(2)
                + boosted[2].powi(2)
                + boosted[3].powi(2);
            assert!(boosted[0] > 0.0, "{name} must preserve future orientation");
            assert!(
                (s2_boost - s2_orig).abs() < 1e-12,
                "{name} violated Minkowski interval: {s2_boost} vs {s2_orig}"
            );
        }
    }
}
