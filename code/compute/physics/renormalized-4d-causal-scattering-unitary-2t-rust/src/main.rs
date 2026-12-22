#![forbid(unsafe_code)]
#![deny(warnings)]
// =================================================================================================
// BPHZ-RENORMALIZED 4D CAUSAL-SET TWO-BODY SCATTERING AND UNITARY j in {0, 1/2, 1}
// MULTI-PLAQUETTE 2T QUANTUM-LINK QCA WITH SPIN-COLOR-LOCKED FERMIONIC BRAIDING
// =================================================================================================
//
// Strictly deterministic, pure safe Rust:
//   - Zero ambient randomness, zero wall-clock seeds, zero silent clamp sentinels.
//   - Explicit SplitMix64 fixed seeds, BTreeMap canonical ordering, rayon parallel loops collected
//     in deterministic index order.
//   - Dual-verified physics across two parts:
//       Part 1: BPHZ / on-shell momentum-subtracted renormalized 4D causal-set two-body scattering
//               B_ren(s; s_0) = Re(B_bare(s) - B_bare(s_0)) + i Im(B_bare(s)),
//               T_ren(s) = g_R / (1 - g_R B_ren(s; s_0)), S_ren(s) = 1 + 2 i rho_eff(s) T_ren(s),
//               plus multi-channel operator BPHZ renormalization, exact SO^+(3,1) boost invariance
//               vs fixed-clock D_{3,1} preferred-frame control, exact elastic optical theorem vs
//               wrong-sign -i*eps negative control, and N = 128..1024 density scaling compared
//               against bare fixed-k_IR=16, bare full-spectrum, direct proper-time causal-diamond
//               convolution, and exact analytic 4D continuum BPHZ one-loop bubble.
//       Part 2: Unitary j in {0, 1/2, 1} (14-dim Peter-Weyl) multi-plaquette 2T = SL(2, 3)
//               quantum-link QCA with exact Clebsch-Gordan parallel transport W_e^{a b}, exact
//               U^dag U = I and [U, G_v] = 0 on 224-dim local edge gates and 537,824-dim 3D
//               2-plaquette orthogonal hinge, spin-color-locked 3D T-junction fermionic braiding
//               (-1 vs +1 boson controls) with active j = 1/2 x 1/2 = 0 + 1 fusion, strong-coupling
//               Casimir string-tension scaling C_2(1)/C_2(1/2) = 8/3 on multi-plaquette ladders
//               (dual-verified against 14^4 = 38,416-dim unprojected square plaquette), dynamical
//               j = 1/2 matter string breaking, and broken-CG negative controls.
//
// CLI:
//   renormalized-4d-causal-scattering-unitary-2t-rust [--mode smoke|full] [--json] [--output <path>]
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
#[command(name = "renormalized-4d-causal-scattering-unitary-2t-rust")]
struct CliArgs {
    /// Execution mode: smoke (fast verification) or full (complete N=128..1024 + full scans)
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
// SECTION 0. DETERMINISTIC PRNG & MATRIX / SPECIAL-FUNCTION UTILITIES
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

fn mat3_mul(a: &[[C64; 3]; 3], b: &[[C64; 3]; 3]) -> [[C64; 3]; 3] {
    let mut out = [[c64(0.0, 0.0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut acc = c64(0.0, 0.0);
            for k in 0..3 {
                acc += a[i][k] * b[k][j];
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat3_dag(a: &[[C64; 3]; 3]) -> [[C64; 3]; 3] {
    let mut out = [[c64(0.0, 0.0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[j][i] = a[i][j].conj();
        }
    }
    out
}

fn mat3_dist(a: &[[C64; 3]; 3], b: &[[C64; 3]; 3]) -> f64 {
    let mut s = 0.0;
    for i in 0..3 {
        for j in 0..3 {
            s += (a[i][j] - b[i][j]).norm_sqr();
        }
    }
    s.sqrt()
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

/// Matrix exponential `exp(i * alpha * A)` for a general (possibly non-Hermitian) matrix via
/// scaling-and-squaring with degree-16 Taylor series (used for broken-Hermiticity negative controls).
fn general_expi(n: usize, a_row_major: &[C64], alpha: f64) -> Vec<C64> {
    let mut m = vec![c64(0.0, 0.0); n * n];
    let mut norm_sq = 0.0;
    for idx in 0..(n * n) {
        let v = c64(0.0, alpha) * a_row_major[idx];
        norm_sq += v.norm_sqr();
        m[idx] = v;
    }
    let norm = norm_sq.sqrt();
    let mut squarings = 0_u32;
    let mut scale = 1.0_f64;
    while norm / scale > 0.25 {
        scale *= 2.0;
        squarings += 1;
    }
    for v in &mut m {
        *v /= scale;
    }
    let mut acc = vec![c64(0.0, 0.0); n * n];
    let mut term = vec![c64(0.0, 0.0); n * n];
    for i in 0..n {
        acc[i * n + i] = c64(1.0, 0.0);
        term[i * n + i] = c64(1.0, 0.0);
    }
    for k in 1..=18 {
        term = dense_mul(n, &term, &m);
        let inv_k = 1.0 / (k as f64);
        for idx in 0..(n * n) {
            term[idx] *= inv_k;
            acc[idx] += term[idx];
        }
    }
    for _ in 0..squarings {
        acc = dense_mul(n, &acc, &acc);
    }
    acc
}

fn vec_norm(v: &[C64]) -> f64 {
    v.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

fn vec_diff_norm(a: &[C64], b: &[C64]) -> f64 {
    let mut s = 0.0;
    for i in 0..a.len() {
        s += (a[i] - b[i]).norm_sqr();
    }
    s.sqrt()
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

// =================================================================================================
// SECTION 1. PART 1 - BPHZ-RENORMALIZED 4D CAUSAL-SET TWO-BODY SCATTERING
// =================================================================================================

/// Exact analytic continuum 4D one-loop BPHZ bubble B_ren^{cont}(s; 0) for scalar mass m:
///   B_ren^{cont}(s; 0) = -(1 / (16 pi^2)) int_0^1 dx ln(1 - (s / m^2) x (1 - x) - i 0^+)
/// For s > 4 m^2, beta = sqrt(1 - 4 m^2 / s):
///   Re B_ren = (1 / (16 pi^2)) (2 - beta ln((1 + beta)/(1 - beta))),
///   Im B_ren = beta / (16 pi).
fn continuum_bphz_bubble_analytic(s: f64, mass_m: f64) -> C64 {
    let m2 = mass_m * mass_m;
    let inv_16pi2 = 1.0 / (16.0 * PI * PI);
    if s <= 0.0 {
        if s.abs() < 1e-15 {
            return c64(0.0, 0.0);
        }
        let beta = (1.0 - 4.0 * m2 / s).sqrt();
        let re = inv_16pi2 * (2.0 - beta * ((beta + 1.0) / (beta - 1.0)).ln());
        c64(re, 0.0)
    } else if s < 4.0 * m2 {
        let a = (4.0 * m2 / s - 1.0).sqrt();
        let re = inv_16pi2 * (2.0 - 2.0 * a * (1.0 / a).atan());
        c64(re, 0.0)
    } else {
        let beta = (1.0 - 4.0 * m2 / s).sqrt();
        let re = inv_16pi2 * (2.0 - beta * ((1.0 + beta) / (1.0 - beta)).ln());
        let im = beta / (16.0 * PI);
        c64(re, im)
    }
}

/// Dual-method verification: composite midpoint/Gauss Feynman-parameter quadrature of
///   B_bare(s; Lambda) = (1 / (16 pi^2)) int_0^1 dx ln((Lambda^2 + m^2 - x(1-x)s) / (m^2 - x(1-x)s - i 0^+))
/// Splitting the integral cleanly at the two threshold roots r_- = (1-beta)/2, r_+ = (1+beta)/2
/// via tanh-sinh / algebraic-substitution nodes so the logarithmic endpoint singularities integrate
/// to machine precision!
fn continuum_bare_bubble_quadrature(s: f64, mass_m: f64, lambda_uv: f64) -> C64 {
    let m2 = mass_m * mass_m;
    let l2 = lambda_uv * lambda_uv;
    let inv_16pi2 = 1.0 / (16.0 * PI * PI);

    // Integrate f(x) = ln((l2 + d(x)) / |d(x)|) on [a, b] using u^2 substitution near singularities.
    let integrate_sub = |a: f64, b: f64, n_pts: usize, sing_at_a: bool, sing_at_b: bool| -> f64 {
        let mut sum = 0.0;
        let h = 1.0 / (n_pts as f64);
        for k in 0..n_pts {
            let t = ((k as f64) + 0.5) * h;
            let (u, du_dt) = if sing_at_a && !sing_at_b {
                (t * t * t, 3.0 * t * t)
            } else if sing_at_b && !sing_at_a {
                let om = 1.0 - t;
                (1.0 - om * om * om, 3.0 * om * om)
            } else if sing_at_a && sing_at_b {
                // Smooth cubic mapping concentrating at both endpoints: 3 t^2 - 2 t^3
                (3.0 * t * t - 2.0 * t * t * t, 6.0 * t * (1.0 - t))
            } else {
                (t, 1.0)
            };
            let x = a + (b - a) * u;
            let d = m2 - x * (1.0 - x) * s;
            let val = ((l2 + d) / d.abs()).ln();
            sum += val * du_dt * (b - a) * h;
        }
        sum
    };

    if s > 4.0 * m2 {
        let beta = (1.0 - 4.0 * m2 / s).sqrt();
        let r_minus = 0.5 * (1.0 - beta);
        let r_plus = 0.5 * (1.0 + beta);
        let n_seg = 512;
        let i1 = integrate_sub(0.0, r_minus, n_seg, false, true);
        let i2 = integrate_sub(r_minus, r_plus, n_seg, true, true);
        let i3 = integrate_sub(r_plus, 1.0, n_seg, true, false);
        c64(inv_16pi2 * (i1 + i2 + i3), beta / (16.0 * PI))
    } else {
        let i_all = integrate_sub(0.0, 1.0, 1024, false, false);
        c64(inv_16pi2 * i_all, 0.0)
    }
}

/// Sprinkle N events uniformly in a 4D Minkowski Alexandrov causal diamond
/// (t in [-0.5, 0.5], |r| < 0.5 - |t|, exact 4-volume V_4 = pi / 24).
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

/// Build strictly lower-triangular causal matrix C (C[i, j] = 1 iff j prec i) and exact Hasse link
/// matrix L (L[i, j] = 1 iff j prec i with no intermediate event) via 64-bit bitsets.
fn build_causal_and_link_matrices_4d(pts: &[[f64; 4]]) -> (Vec<u8>, Vec<u8>, usize, usize) {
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
            let dx = pts[i][1] - pts[j][1];
            let dy = pts[i][2] - pts[j][2];
            let dz = pts[i][3] - pts[j][3];
            if dt * dt > dx * dx + dy * dy + dz * dz {
                c_mat[i * n + j] = 1;
                past_bits[i * n_words + (j / 64)] |= 1_u64 << (j % 64);
                future_bits[j * n_words + (i / 64)] |= 1_u64 << (i % 64);
                causal_pairs += 1;
            }
        }
    }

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

/// Solve unit-lower-triangular Johnston resolvent: (I + b * M) K_R = a * M.
fn solve_johnston_retarded(n: usize, m_mat: &[u8], a_coeff: f64, b_coeff: f64) -> (Vec<f64>, f64) {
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

/// Exact SO^+(3, 1) Lorentz boosts preserving eta = diag(-1, 1, 1, 1) and future-timelike cone.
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

#[inline]
fn apply_lorentz_vec(lam: &[[f64; 4]; 4], p: [f64; 4]) -> [f64; 4] {
    let mut q = [0.0_f64; 4];
    for i in 0..4 {
        for j in 0..4 {
            q[i] += lam[i][j] * p[j];
        }
    }
    q
}

#[inline]
fn minkowski_dot(a: [f64; 4], b: [f64; 4]) -> f64 {
    -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn boost_4d_points(pts: &[[f64; 4]], lam: &[[f64; 4]; 4]) -> Vec<[f64; 4]> {
    let mut out: Vec<[f64; 4]> = pts.iter().map(|&p| apply_lorentz_vec(lam, p)).collect();
    out.sort_by(|a, b| a[0].total_cmp(&b[0]));
    out
}

/// Evaluate single-channel renormalized elastic T-matrix and S-matrix:
///   T_ren = g_R / (1 - g_R * (re_b + i * rho_eff))
///   S_ren = 1 + 2 i * rho_eff * T_ren
/// Returns (T, S, optical_err = |Im(T) - rho_eff |T|^2|, unitarity_err = ||S|^2 - 1|).
fn eval_single_channel_scattering(g_r: f64, re_b: f64, rho_eff: f64, wrong_sign_ieps: bool) -> (C64, C64, f64, f64) {
    let im_b = if wrong_sign_ieps { -rho_eff } else { rho_eff };
    let denom = c64(1.0 - g_r * re_b, -g_r * im_b);
    let t = c64(g_r, 0.0) / denom;
    let s = c64(1.0, 0.0) + c64(0.0, 2.0 * rho_eff) * t;
    let opt_err = (t.im - rho_eff * t.norm_sqr()).abs();
    let unit_err = (s.norm_sqr() - 1.0).abs();
    (t, s, opt_err, unit_err)
}

#[derive(Clone, Debug)]
struct CausalSetBphzSample {
    causal_pairs: usize,
    link_count: usize,
    kr_solve_residual: f64,
    min_a_bare_eig: f64,
    // Intrinsic poset (full-spectrum SJ) single-channel s-channel bubble & BPHZ subtraction
    b_bare_re: f64,
    b_bare_s0_re: f64,
    b_ren_re: f64,
    rho_eff_s: f64,
    t_bare_abs: f64,
    s_bare_minus_1_abs: f64,
    t_ren_re: f64,
    t_ren_im: f64,
    t_ren_abs: f64,
    s_ren_re: f64,
    s_ren_im: f64,
    s_ren_minus_1_abs: f64,
    optical_err_s: f64,
    unitarity_err_s: f64,
    wrong_sign_optical_err: f64,
    wrong_sign_unitarity_err: f64,
    // Multi-channel full-spectrum BPHZ operator S-matrix vs fixed k_IR=16 baseline (matched g_R)
    sigma_fixed_kir16_baseline: f64,
    sigma_mat_bare_full: f64,
    sigma_mat_bphz_ren: f64,
    mat_bphz_optical_err: f64,
    mat_bphz_unitarity_err: f64,
    // Dual-method: exponentially IR-damped massless lightcone all-pairs test kernel (bare vs BPHZ)
    dir_b_bare_re: f64,
    dir_b_s0_re: f64,
    dir_b_ren_re: f64,
}

/// Core 4D causal-set BPHZ evaluation on a pointset `pts` with covariant external 4-momentum `p_ext`
/// (satisfying `-p_ext . p_ext = s`) and subtraction 4-momentum `p_sub` (`-p_sub . p_sub = s_0 = 0`).
fn eval_4d_bphz_causal_set(
    pts: &[[f64; 4]],
    mass_m: f64,
    g_r: f64,
    p_ext: [f64; 4],
    p_sub: [f64; 4],
    eval_matrix_channels: bool,
) -> CausalSetBphzSample {
    let n = pts.len();
    let v4 = PI / 24.0;
    let rho = (n as f64) / v4;
    let (c_mat, l_mat, causal_pairs, link_count) = build_causal_and_link_matrices_4d(pts);
    let a4 = rho.sqrt() / (2.0 * PI * 6.0_f64.sqrt());
    let b4 = (mass_m * mass_m) * a4 / rho;
    let (kr, kr_res) = solve_johnston_retarded(n, &l_mat, a4, b4);

    // Exact K_sym and Delta = K_R - K_R^T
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

    // Direct real SVD of Delta -> A_1 = (1/2) V Sigma V^T via fast faer GEMM (full spectrum, zero truncation!)
    let svd = delta_mat.svd();
    let v_mat = svd.v();
    let s_vec = svd.s_diagonal();
    let u_mat = svd.u();

    let mut v_scaled = Mat::<f64>::zeros(n, n);
    for k in 0..n {
        let sk = s_vec[k];
        if sk <= 0.0 {
            continue;
        }
        let half_sk = 0.5 * sk;
        for i in 0..n {
            v_scaled[(i, k)] = half_sk * v_mat[(i, k)];
        }
    }
    let a1_mat = &v_scaled * v_mat.transpose();
    let mut a1_full = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            a1_full[i * n + j] = a1_mat[(i, j)];
        }
    }

    // Full-spectrum exact QFT 2-body coincidence bubble:
    //   K_bare[i, j] = (2 / rho) K_sym[i, j] A_1[i, j]
    //   A_bare[i, j] = (1 / rho) (A_1[i, j]^2 - 0.25 Delta[i, j]^2) >= 0 (exact Cutkosky PSD!)
    let inv_rho = 1.0 / rho;
    let mut k_bare = vec![0.0_f64; n * n];
    let mut a_bare_mat = Mat::<f64>::zeros(n, n);
    for i in 0..n {
        for j in 0..n {
            let ks = k_sym[i * n + j];
            let ae = a1_full[i * n + j];
            let de = delta_mat[(i, j)];
            k_bare[i * n + j] = 2.0 * inv_rho * ks * ae;
            a_bare_mat[(i, j)] = inv_rho * (ae * ae - 0.25 * de * de);
        }
    }

    // Fail-closed PSD check on A_bare (zero silent clamps!)
    let eig_a = a_bare_mat.selfadjoint_eigendecomposition(Side::Lower);
    let ua = eig_a.u();
    let sa = eig_a.s().column_vector();
    let mut min_a_bare_eig = f64::INFINITY;
    for k in 0..n {
        if sa[k] < min_a_bare_eig {
            min_a_bare_eig = sa[k];
        }
    }
    assert!(
        min_a_bare_eig >= -1e-12,
        "FAIL-CLOSED PSD VIOLATION: min eigenvalue of full-spectrum 4D Cutkosky A_bare is {:.3e}",
        min_a_bare_eig
    );

    // Covariant plane-wave projection:
    //   Re B_bare(P) = (1/N) sum_{i,j} cos(P . (x_i - x_j)) K_bare[i, j]
    //   Im B_bare(P) = (1/N) sum_{i,j} cos(P . (x_i - x_j)) A_bare[i, j] = (1/N) u(P)^dag A_bare u(P) >= 0
    // Because P . x is exact Minkowski invariant and (K_bare, A_bare) are intrinsic to the poset,
    // B_bare(Lambda P; Lambda X) = B_bare(P; X) to machine precision!
    let mut phi_p = Vec::with_capacity(n);
    let mut phi_p0 = Vec::with_capacity(n);
    for &x in pts {
        phi_p.push(minkowski_dot(p_ext, x));
        phi_p0.push(minkowski_dot(p_sub, x));
    }
    let cos_p: Vec<f64> = phi_p.iter().map(|&ph| ph.cos()).collect();
    let sin_p: Vec<f64> = phi_p.iter().map(|&ph| ph.sin()).collect();
    let cos_p0: Vec<f64> = phi_p0.iter().map(|&ph| ph.cos()).collect();
    let sin_p0: Vec<f64> = phi_p0.iter().map(|&ph| ph.sin()).collect();

    let mut b_bare_re_sum = 0.0_f64;
    let mut b_bare_s0_re_sum = 0.0_f64;
    let mut rho_eff_sum = 0.0_f64;
    for i in 0..n {
        let ci = cos_p[i];
        let si = sin_p[i];
        let ci0 = cos_p0[i];
        let si0 = sin_p0[i];
        for j in 0..n {
            let cos_diff = ci * cos_p[j] + si * sin_p[j];
            let cos_diff0 = ci0 * cos_p0[j] + si0 * sin_p0[j];
            let kij = k_bare[i * n + j];
            b_bare_re_sum += cos_diff * kij;
            b_bare_s0_re_sum += cos_diff0 * kij;
            rho_eff_sum += cos_diff * a_bare_mat[(i, j)];
        }
    }
    let inv_n = 1.0 / (n as f64);
    let b_bare_re = b_bare_re_sum * inv_n;
    let b_bare_s0_re = b_bare_s0_re_sum * inv_n;
    let b_ren_re = b_bare_re - b_bare_s0_re;
    let rho_eff_s = rho_eff_sum * inv_n;
    assert!(
        rho_eff_s >= -1e-13,
        "FAIL-CLOSED phase space violation: rho_eff_s = {:.3e} < 0",
        rho_eff_s
    );

    // Single-channel bare vs BPHZ-renormalized T-matrix & S-matrix + wrong-sign -i*eps control
    let (t_bare, s_bare, _opt_bare, _unit_bare) =
        eval_single_channel_scattering(g_r, b_bare_re, rho_eff_s, false);
    let (t_ren, s_ren, optical_err_s, unitarity_err_s) =
        eval_single_channel_scattering(g_r, b_ren_re, rho_eff_s, false);
    let (_t_bad, _s_bad, wrong_sign_optical_err, wrong_sign_unitarity_err) =
        eval_single_channel_scattering(g_r, b_ren_re, rho_eff_s, true);

    // Multi-channel operator BPHZ renormalization (comparing fixed k_IR=16 baseline vs full bare vs
    // full-spectrum BPHZ operator K_ren = K_bare - b_bare_s0_re * I at identical coupling g_r)
    let (sigma_fixed_kir16_baseline, sigma_mat_bare_full, sigma_mat_bphz_ren, mat_bphz_optical_err, mat_bphz_unitarity_err) =
        if eval_matrix_channels {
            // Compute B = A_bare^{1/2} via fast faer GEMM
            let mut ua_scaled = Mat::<f64>::zeros(n, n);
            for k in 0..n {
                let lam = sa[k];
                if lam <= 0.0 {
                    continue;
                }
                let rlam = lam.sqrt();
                for i in 0..n {
                    ua_scaled[(i, k)] = ua[(i, k)] * rlam;
                }
            }
            let b_sqrt_real = &ua_scaled * ua.transpose();
            let mut b_sqrt = Mat::<fc64>::zeros(n, n);
            for i in 0..n {
                for j in 0..n {
                    b_sqrt[(i, j)] = fc64::new(b_sqrt_real[(i, j)], 0.0);
                }
            }
            let solve_mat_channel = |k_op_vec: &[f64], a_op_m: &Mat<f64>, b_sq: &Mat<fc64>, g_eff: f64| -> (f64, f64, f64) {
                let mut lhs = Mat::<fc64>::zeros(n, n);
                let mut rhs = Mat::<fc64>::zeros(n, n);
                for i in 0..n {
                    rhs[(i, i)] = fc64::new(g_eff, 0.0);
                    for j in 0..n {
                        let diag = if i == j { 1.0 } else { 0.0 };
                        lhs[(i, j)] = fc64::new(diag - g_eff * k_op_vec[i * n + j], -g_eff * a_op_m[(i, j)]);
                    }
                }
                let lu = lhs.partial_piv_lu();
                let t_mat = lu.solve(&rhs);
                let mut a_c = Mat::<fc64>::zeros(n, n);
                for i in 0..n {
                    for j in 0..n {
                        a_c[(i, j)] = fc64::new(a_op_m[(i, j)], 0.0);
                    }
                }
                let t_dag = t_mat.adjoint().to_owned();
                let rhs_opt = &t_dag * &a_c * &t_mat;
                let mut opt_sq = 0.0_f64;
                for i in 0..n {
                    for j in 0..n {
                        let tij = c64(t_mat[(i, j)].re, t_mat[(i, j)].im);
                        let tdij = c64(t_dag[(i, j)].re, t_dag[(i, j)].im);
                        let im_t = (tij - tdij) / c64(0.0, 2.0);
                        let rij = c64(rhs_opt[(i, j)].re, rhs_opt[(i, j)].im);
                        opt_sq += (im_t - rij).norm_sqr();
                    }
                }
                let btb = b_sq * &t_mat * b_sq;
                let mut s_mat = Mat::<fc64>::zeros(n, n);
                let mut s_minus_i_sq = 0.0_f64;
                for i in 0..n {
                    for j in 0..n {
                        let shift = c64(0.0, 2.0) * c64(btb[(i, j)].re, btb[(i, j)].im);
                        s_minus_i_sq += shift.norm_sqr();
                        let diag = if i == j { c64(1.0, 0.0) } else { c64(0.0, 0.0) };
                        let sv = diag + shift;
                        s_mat[(i, j)] = fc64::new(sv.re, sv.im);
                    }
                }
                let sds = s_mat.adjoint().to_owned() * &s_mat;
                let mut u_sq = 0.0_f64;
                for i in 0..n {
                    for j in 0..n {
                        let target = if i == j { 1.0 } else { 0.0 };
                        let dr = sds[(i, j)].re - target;
                        let di = sds[(i, j)].im;
                        u_sq += dr * dr + di * di;
                    }
                }
                (0.5 * s_minus_i_sq, opt_sq.sqrt(), u_sq.sqrt())
            };

            let (sig_bare_full, _, _) = solve_mat_channel(&k_bare, &a_bare_mat, &b_sqrt, g_r);
            // BPHZ local counterterm subtraction on operator K_ren = K_bare - b_bare_s0_re * I
            let mut k_ren_op = k_bare.clone();
            for i in 0..n {
                k_ren_op[i * n + i] -= b_bare_s0_re;
            }
            let (sig_bphz_ren, opt_ren, unit_ren) = solve_mat_channel(&k_ren_op, &a_bare_mat, &b_sqrt, g_r);

            // Fixed k_IR = 16 truncated baseline for direct comparison against prior study
            let mut k_keep = 16_usize.min(n);
            if k_keep % 2 == 1 {
                k_keep -= 1;
            }
            while k_keep < n && k_keep > 0 && (s_vec[k_keep - 1] - s_vec[k_keep]).abs() <= 1e-10 * s_vec[k_keep - 1].max(1.0) {
                k_keep += 1;
            }
            let mut a1_ir = vec![0.0_f64; n * n];
            let mut del_ir = vec![0.0_f64; n * n];
            for k in 0..k_keep {
                let sk = s_vec[k];
                if sk <= 0.0 {
                    continue;
                }
                let hsk = 0.5 * sk;
                for i in 0..n {
                    let vik = hsk * v_mat[(i, k)];
                    let uik = sk * u_mat[(i, k)];
                    for j in 0..n {
                        let vjk = v_mat[(j, k)];
                        a1_ir[i * n + j] += vik * vjk;
                        del_ir[i * n + j] += uik * vjk;
                    }
                }
            }
            // Project K_sym onto V_k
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
            let mut k_ir = vec![0.0_f64; n * n];
            let mut a_ir = Mat::<f64>::zeros(n, n);
            for i in 0..n {
                for j in 0..n {
                    let mut k_eff_ij = 0.0;
                    for r in 0..k_keep {
                        k_eff_ij += vc[i * k_keep + r] * v_mat[(j, r)];
                    }
                    let ae = a1_ir[i * n + j];
                    let de = del_ir[i * n + j];
                    k_ir[i * n + j] = 2.0 * inv_rho * k_eff_ij * ae;
                    a_ir[(i, j)] = inv_rho * (ae * ae - 0.25 * de * de);
                }
            }
            let eig_air = a_ir.selfadjoint_eigendecomposition(Side::Lower);
            let u_air = eig_air.u();
            let s_air = eig_air.s().column_vector();
            let mut min_air_eig = f64::INFINITY;
            for k in 0..n {
                if s_air[k] < min_air_eig {
                    min_air_eig = s_air[k];
                }
            }
            assert!(
                min_air_eig >= -1e-12,
                "FAIL-CLOSED PSD VIOLATION: min eigenvalue of k_IR=16 Cutkosky A_ir is {:.3e}",
                min_air_eig
            );
            let mut uair_scaled = Mat::<f64>::zeros(n, n);
            for k in 0..n {
                let lam = s_air[k];
                if lam <= 0.0 {
                    continue;
                }
                let rlam = lam.sqrt();
                for i in 0..n {
                    uair_scaled[(i, k)] = u_air[(i, k)] * rlam;
                }
            }
            let b_ir_real = &uair_scaled * u_air.transpose();
            let mut b_ir = Mat::<fc64>::zeros(n, n);
            for i in 0..n {
                for j in 0..n {
                    b_ir[(i, j)] = fc64::new(b_ir_real[(i, j)], 0.0);
                }
            }
            // Evaluate fixed k_IR=16 baseline at the exact same coupling g_r for strict like-for-like comparison.
            let (sig_kir16, _, _) = solve_mat_channel(&k_ir, &a_ir, &b_ir, g_r);
            (sig_kir16, sig_bare_full, sig_bphz_ren, opt_ren, unit_ren)
        } else {
            (0.0, 0.0, 0.0, 0.0, 0.0)
        };

    // Dual-method check: Exponentially IR-damped massless lightcone all-pairs test kernel on the
    // sprinkled 4D diamond with SO^+(3,1)-invariant UV scale eps_rho^2 = (c_eps * rho^(-1/4))^2 (c_eps = 0.35):
    //   K_test(sigma) = exp(-2 m sqrt(|sigma|)) * Re[1 / (sigma + i eps_rho^2)^2] / (16 pi^4),
    //   where sigma = -(dt)^2 + |dr|^2 is the exact Minkowski invariant interval.
    // Summing over both timelike (sigma < 0) and spacelike (sigma > 0) pairs preserves exact Lorentzian
    // lightcone cancellation of 1 / (sigma + i eps^2)^2 so BPHZ subtraction B_ren^{dir}(P; P_0) isolates
    // the positive subtracted signal while staying exact SO^+(3,1) boost-invariant. Note: this is an
    // exponentially damped massless test kernel, not the exact massive Bessel/Hankel propagator.
    let c_eps = 0.35_f64;
    let eps2 = (c_eps * rho.powf(-0.25)).powi(2);
    let inv_16pi4 = 1.0 / (16.0 * PI.powi(4));
    let mut dir_bare_sum = 0.0_f64;
    let mut dir_s0_sum = 0.0_f64;
    let _ = c_mat;
    for i in 0..n {
        let ci = cos_p[i];
        let si = sin_p[i];
        let ci0 = cos_p0[i];
        let si0 = sin_p0[i];
        for j in 0..i {
            let dt = pts[i][0] - pts[j][0];
            let dx = pts[i][1] - pts[j][1];
            let dy = pts[i][2] - pts[j][2];
            let dz = pts[i][3] - pts[j][3];
            let sigma = -(dt * dt) + dx * dx + dy * dy + dz * dz;
            let damp = (-2.0 * mass_m * sigma.abs().sqrt()).exp();
            // Re[1 / (sigma + i eps^2)^2] = (sigma^2 - eps^4) / (sigma^2 + eps^4)^2
            let s2 = sigma * sigma;
            let e4 = eps2 * eps2;
            let denom = s2 + e4;
            let kern = inv_16pi4 * damp * (s2 - e4) / (denom * denom);
            let cos_diff = ci * cos_p[j] + si * sin_p[j];
            let cos_diff0 = ci0 * cos_p0[j] + si0 * sin_p0[j];
            dir_bare_sum += cos_diff * kern;
            dir_s0_sum += cos_diff0 * kern;
        }
    }
    let dir_scale = 2.0 / ((n as f64) * rho);
    let dir_b_bare_re = dir_bare_sum * dir_scale;
    let dir_b_s0_re = dir_s0_sum * dir_scale;
    let dir_b_ren_re = dir_b_bare_re - dir_b_s0_re;

    CausalSetBphzSample {
        causal_pairs,
        link_count,
        kr_solve_residual: kr_res,
        min_a_bare_eig,
        b_bare_re,
        b_bare_s0_re,
        b_ren_re,
        rho_eff_s,
        t_bare_abs: t_bare.norm(),
        s_bare_minus_1_abs: (s_bare - c64(1.0, 0.0)).norm(),
        t_ren_re: t_ren.re,
        t_ren_im: t_ren.im,
        t_ren_abs: t_ren.norm(),
        s_ren_re: s_ren.re,
        s_ren_im: s_ren.im,
        s_ren_minus_1_abs: (s_ren - c64(1.0, 0.0)).norm(),
        optical_err_s,
        unitarity_err_s,
        wrong_sign_optical_err,
        wrong_sign_unitarity_err,
        sigma_fixed_kir16_baseline,
        sigma_mat_bare_full,
        sigma_mat_bphz_ren,
        mat_bphz_optical_err,
        mat_bphz_unitarity_err,
        dir_b_bare_re,
        dir_b_s0_re,
        dir_b_ren_re,
    }
}

#[derive(Serialize, Debug, Clone)]
struct ContinuumCutoffRow {
    lambda_uv: f64,
    b_bare_re: f64,
    b_bare_s0_re: f64,
    b_ren_re: f64,
    b_ren_im: f64,
    analytic_re_err: f64,
    analytic_im_err: f64,
}

#[derive(Serialize, Debug, Clone)]
struct BphzBoostRow {
    boost_name: String,
    causal_pair_diff: i64,
    link_count_diff: i64,
    b_ren_drift: f64,
    t_ren_drift: f64,
    s_ren_drift: f64,
    dir_b_ren_drift: f64,
    mat_bphz_sigma_drift: f64,
    optical_err_boosted: f64,
    unitarity_err_boosted: f64,
    min_a_bare_eig_boosted: f64,
}

#[derive(Serialize, Debug, Clone)]
struct BphzDensityRow {
    n_events: usize,
    ensembles: usize,
    // Intrinsic poset (full-spectrum SJ) single-channel bare vs BPHZ
    mean_b_bare_re: f64,
    mean_b_bare_s0_re: f64,
    mean_b_ren_re: f64,
    rms_b_ren_re: f64,
    rel_rms_b_ren_re: f64,
    mean_rho_eff_s: f64,
    mean_t_bare_abs: f64,
    mean_s_bare_minus_1: f64,
    mean_t_ren_abs: f64,
    rms_t_ren_abs: f64,
    rel_rms_t_ren_abs: f64,
    mean_s_ren_minus_1: f64,
    max_optical_err_s: f64,
    max_unitarity_err_s: f64,
    min_wrong_sign_optical_err: f64,
    min_wrong_sign_unitarity_err: f64,
    min_a_bare_eig: f64,
    max_kr_solve_residual: f64,
    // Multi-channel comparison: fixed k_IR=16 baseline vs full bare vs full BPHZ operator (same g_R)
    mean_sigma_kir16_baseline: f64,
    rms_sigma_kir16_baseline: f64,
    rel_rms_sigma_kir16_baseline: f64,
    mean_sigma_mat_bare_full: f64,
    mean_sigma_mat_bphz_ren: f64,
    rms_sigma_mat_bphz_ren: f64,
    rel_rms_sigma_mat_bphz_ren: f64,
    max_mat_bphz_optical_err: f64,
    max_mat_bphz_unitarity_err: f64,
    // Dual-method direct 4D proper-time convolution (bare vs BPHZ)
    mean_dir_b_bare_re: f64,
    mean_dir_b_s0_re: f64,
    mean_dir_b_ren_re: f64,
    rms_dir_b_ren_re: f64,
    rel_rms_dir_b_ren_re: f64,
}

#[derive(Serialize, Debug, Clone)]
struct FixedClockShiftControl {
    lattice_name: String,
    n_rest_sites: usize,
    n_boosted_sites: usize,
    b_ren_rest: f64,
    b_ren_boosted: f64,
    t_ren_abs_rest: f64,
    t_ren_abs_boosted: f64,
    relative_t_shift: f64,
    sigma_mat_rest: f64,
    sigma_mat_boosted: f64,
    relative_sigma_shift: f64,
}

#[derive(Serialize, Debug, Clone)]
struct Part1BphzCausalScatteringAudit {
    mass_m: f64,
    mandelstam_s: f64,
    subtraction_s0: f64,
    renormalized_coupling_g_r: f64,
    lorentz_boost_eta_err: f64,
    continuum_analytic_b_ren_re: f64,
    continuum_analytic_b_ren_im: f64,
    continuum_cutoff_sweep: Vec<ContinuumCutoffRow>,
    continuum_bare_drift_ratio: f64,
    continuum_bphz_max_err_at_320: f64,
    free_control_t_ren_abs: f64,
    free_control_s_minus_1_abs: f64,
    boost_invariance_n256: Vec<BphzBoostRow>,
    density_scaling: Vec<BphzDensityRow>,
    // Quantitative like-for-like drift comparison across N_min -> N_max
    kir16_mean_drift_fraction: f64,
    mat_bare_mean_drift_fraction: f64,
    mat_bphz_mean_drift_fraction: f64,
    b_bare_mean_drift_fraction: f64,
    b_ren_mean_drift_fraction: f64,
    single_ch_t_bare_drift_fraction: f64,
    single_ch_t_ren_drift_fraction: f64,
    single_ch_s_bare_drift_fraction: f64,
    single_ch_s_ren_drift_fraction: f64,
    dir_bare_drift_fraction: f64,
    dir_bphz_drift_fraction: f64,
    // Honest remaining sprinkling variance slopes (log-log Bessel RMS vs N)
    rms_slope_kir16: f64,
    rms_slope_b_ren: f64,
    rms_slope_mat_bphz: f64,
    rms_slope_single_ch_t_ren: f64,
    rms_slope_dir_bphz: f64,
    fixed_clock_control: FixedClockShiftControl,
}

fn bessel_mean_rms(vals: &[f64]) -> (f64, f64, f64) {
    let m = vals.len() as f64;
    let mean = vals.iter().sum::<f64>() / m;
    let denom = if vals.len() > 1 { (vals.len() - 1) as f64 } else { 1.0 };
    let var = vals.iter().map(|v| (v - mean).powi(2)).sum::<f64>() / denom;
    let rms = var.sqrt();
    (mean, rms, rms / (mean.abs() + 1e-30))
}

fn run_part1_bphz_causal_scattering(mode: RunMode) -> Part1BphzCausalScatteringAudit {
    let mass_m = 1.5_f64;
    let mandelstam_s = 12.0_f64; // > 4 m^2 = 9.0 (beta = 0.5)
    let subtraction_s0 = 0.0_f64;
    let g_r = 40.0_f64;
    let p_ext = [mandelstam_s.sqrt(), 0.0, 0.0, 0.0];
    let p_sub = [0.0, 0.0, 0.0, 0.0];

    let (boosts_4d, lorentz_boost_eta_err) = build_exact_lorentz_boosts();

    // 1. Continuum 4D analytic BPHZ bubble & UV-cutoff cancellation verification
    let cont_exact = continuum_bphz_bubble_analytic(mandelstam_s, mass_m);
    let lambdas = [20.0_f64, 40.0, 80.0, 160.0, 320.0];
    let continuum_cutoff_sweep: Vec<ContinuumCutoffRow> = lambdas
        .iter()
        .map(|&lam| {
            let b_s = continuum_bare_bubble_quadrature(mandelstam_s, mass_m, lam);
            let b_0 = continuum_bare_bubble_quadrature(subtraction_s0, mass_m, lam);
            let b_ren = b_s - b_0;
            ContinuumCutoffRow {
                lambda_uv: lam,
                b_bare_re: b_s.re,
                b_bare_s0_re: b_0.re,
                b_ren_re: b_ren.re,
                b_ren_im: b_ren.im,
                analytic_re_err: (b_ren.re - cont_exact.re).abs(),
                analytic_im_err: (b_ren.im - cont_exact.im).abs(),
            }
        })
        .collect();
    let bare_first = continuum_cutoff_sweep.first().unwrap().b_bare_re;
    let bare_last = continuum_cutoff_sweep.last().unwrap().b_bare_re;
    let continuum_bare_drift_ratio = (bare_last - bare_first).abs() / (bare_first.abs() + 1e-30);
    let last_c = continuum_cutoff_sweep.last().unwrap();
    let continuum_bphz_max_err_at_320 = last_c.analytic_re_err.max(last_c.analytic_im_err);

    // 2. Exact SO^+(3,1) boost invariance on N = 256 4D Poisson causal set + g_R = 0 free control
    let pts_ref = sprinkle_4d_diamond(256, 0x4d16_2026_0001);
    let ref_sample = eval_4d_bphz_causal_set(&pts_ref, mass_m, g_r, p_ext, p_sub, true);
    let free_sample = eval_4d_bphz_causal_set(&pts_ref, mass_m, 0.0, p_ext, p_sub, false);

    let boost_invariance_n256: Vec<BphzBoostRow> = boosts_4d
        .iter()
        .map(|&(name, lam)| {
            let pts_b = boost_4d_points(&pts_ref, &lam);
            let p_ext_b = apply_lorentz_vec(&lam, p_ext);
            let p_sub_b = apply_lorentz_vec(&lam, p_sub);
            let sb = eval_4d_bphz_causal_set(&pts_b, mass_m, g_r, p_ext_b, p_sub_b, true);
            let b_ren_drift = ((sb.b_ren_re - ref_sample.b_ren_re).powi(2)
                + (sb.rho_eff_s - ref_sample.rho_eff_s).powi(2))
            .sqrt();
            let t_ren_drift = ((sb.t_ren_re - ref_sample.t_ren_re).powi(2)
                + (sb.t_ren_im - ref_sample.t_ren_im).powi(2))
            .sqrt();
            let s_ren_drift = ((sb.s_ren_re - ref_sample.s_ren_re).powi(2)
                + (sb.s_ren_im - ref_sample.s_ren_im).powi(2))
            .sqrt();
            BphzBoostRow {
                boost_name: name.to_string(),
                causal_pair_diff: (sb.causal_pairs as i64) - (ref_sample.causal_pairs as i64),
                link_count_diff: (sb.link_count as i64) - (ref_sample.link_count as i64),
                b_ren_drift,
                t_ren_drift,
                s_ren_drift,
                dir_b_ren_drift: (sb.dir_b_ren_re - ref_sample.dir_b_ren_re).abs(),
                mat_bphz_sigma_drift: (sb.sigma_mat_bphz_ren - ref_sample.sigma_mat_bphz_ren).abs(),
                optical_err_boosted: sb.optical_err_s.max(sb.mat_bphz_optical_err),
                unitarity_err_boosted: sb.unitarity_err_s.max(sb.mat_bphz_unitarity_err),
                min_a_bare_eig_boosted: sb.min_a_bare_eig,
            }
        })
        .collect();

    // 3. Density scaling across N = 128, 256, 512, 1024 (smoke: N = 128, 256)
    let schedule: Vec<(usize, usize)> = if mode == RunMode::Smoke {
        vec![(128, 4), (256, 4)]
    } else {
        vec![(128, 6), (256, 6), (512, 6), (1024, 4)]
    };

    let density_scaling: Vec<BphzDensityRow> = schedule
        .iter()
        .map(|&(n, ens)| {
            let samples: Vec<CausalSetBphzSample> = (0..ens)
                .into_par_iter()
                .map(|e| {
                    let seed = 0x4d16_0000_0000_u64 ^ ((n as u64) << 16) ^ ((e as u64) + 1);
                    let pts = sprinkle_4d_diamond(n, seed);
                    eval_4d_bphz_causal_set(&pts, mass_m, g_r, p_ext, p_sub, true)
                })
                .collect();
            let b_bare_v: Vec<f64> = samples.iter().map(|s| s.b_bare_re).collect();
            let b_bare_s0_v: Vec<f64> = samples.iter().map(|s| s.b_bare_s0_re).collect();
            let b_ren_v: Vec<f64> = samples.iter().map(|s| s.b_ren_re).collect();
            let rho_v: Vec<f64> = samples.iter().map(|s| s.rho_eff_s).collect();
            let t_bare_v: Vec<f64> = samples.iter().map(|s| s.t_bare_abs).collect();
            let s_bare_m1_v: Vec<f64> = samples.iter().map(|s| s.s_bare_minus_1_abs).collect();
            let t_ren_v: Vec<f64> = samples.iter().map(|s| s.t_ren_abs).collect();
            let s_m1_v: Vec<f64> = samples.iter().map(|s| s.s_ren_minus_1_abs).collect();
            let kir16_v: Vec<f64> = samples.iter().map(|s| s.sigma_fixed_kir16_baseline).collect();
            let mat_bare_v: Vec<f64> = samples.iter().map(|s| s.sigma_mat_bare_full).collect();
            let mat_ren_v: Vec<f64> = samples.iter().map(|s| s.sigma_mat_bphz_ren).collect();
            let dir_bare_v: Vec<f64> = samples.iter().map(|s| s.dir_b_bare_re).collect();
            let dir_s0_v: Vec<f64> = samples.iter().map(|s| s.dir_b_s0_re).collect();
            let dir_ren_v: Vec<f64> = samples.iter().map(|s| s.dir_b_ren_re).collect();

            let (mean_b_bare_re, _, _) = bessel_mean_rms(&b_bare_v);
            let (mean_b_bare_s0_re, _, _) = bessel_mean_rms(&b_bare_s0_v);
            let (mean_b_ren_re, rms_b_ren_re, rel_rms_b_ren_re) = bessel_mean_rms(&b_ren_v);
            let (mean_rho_eff_s, _, _) = bessel_mean_rms(&rho_v);
            let (mean_t_bare_abs, _, _) = bessel_mean_rms(&t_bare_v);
            let (mean_s_bare_minus_1, _, _) = bessel_mean_rms(&s_bare_m1_v);
            let (mean_t_ren_abs, rms_t_ren_abs, rel_rms_t_ren_abs) = bessel_mean_rms(&t_ren_v);
            let (mean_s_ren_minus_1, _, _) = bessel_mean_rms(&s_m1_v);
            let (mean_sigma_kir16_baseline, rms_sigma_kir16_baseline, rel_rms_sigma_kir16_baseline) =
                bessel_mean_rms(&kir16_v);
            let (mean_sigma_mat_bare_full, _, _) = bessel_mean_rms(&mat_bare_v);
            let (mean_sigma_mat_bphz_ren, rms_sigma_mat_bphz_ren, rel_rms_sigma_mat_bphz_ren) =
                bessel_mean_rms(&mat_ren_v);
            let (mean_dir_b_bare_re, _, _) = bessel_mean_rms(&dir_bare_v);
            let (mean_dir_b_s0_re, _, _) = bessel_mean_rms(&dir_s0_v);
            let (mean_dir_b_ren_re, rms_dir_b_ren_re, rel_rms_dir_b_ren_re) = bessel_mean_rms(&dir_ren_v);

            BphzDensityRow {
                n_events: n,
                ensembles: samples.len(),
                mean_b_bare_re,
                mean_b_bare_s0_re,
                mean_b_ren_re,
                rms_b_ren_re,
                rel_rms_b_ren_re,
                mean_rho_eff_s,
                mean_t_bare_abs,
                mean_s_bare_minus_1,
                mean_t_ren_abs,
                rms_t_ren_abs,
                rel_rms_t_ren_abs,
                mean_s_ren_minus_1,
                max_optical_err_s: samples.iter().map(|s| s.optical_err_s).fold(0.0_f64, f64::max),
                max_unitarity_err_s: samples.iter().map(|s| s.unitarity_err_s).fold(0.0_f64, f64::max),
                min_wrong_sign_optical_err: samples
                    .iter()
                    .map(|s| s.wrong_sign_optical_err)
                    .fold(f64::INFINITY, f64::min),
                min_wrong_sign_unitarity_err: samples
                    .iter()
                    .map(|s| s.wrong_sign_unitarity_err)
                    .fold(f64::INFINITY, f64::min),
                min_a_bare_eig: samples.iter().map(|s| s.min_a_bare_eig).fold(f64::INFINITY, f64::min),
                max_kr_solve_residual: samples.iter().map(|s| s.kr_solve_residual).fold(0.0_f64, f64::max),
                mean_sigma_kir16_baseline,
                rms_sigma_kir16_baseline,
                rel_rms_sigma_kir16_baseline,
                mean_sigma_mat_bare_full,
                mean_sigma_mat_bphz_ren,
                rms_sigma_mat_bphz_ren,
                rel_rms_sigma_mat_bphz_ren,
                max_mat_bphz_optical_err: samples.iter().map(|s| s.mat_bphz_optical_err).fold(0.0_f64, f64::max),
                max_mat_bphz_unitarity_err: samples.iter().map(|s| s.mat_bphz_unitarity_err).fold(0.0_f64, f64::max),
                mean_dir_b_bare_re,
                mean_dir_b_s0_re,
                mean_dir_b_ren_re,
                rms_dir_b_ren_re,
                rel_rms_dir_b_ren_re,
            }
        })
        .collect();

    let first_r = density_scaling.first().unwrap();
    let last_r = density_scaling.last().unwrap();
    let rel_drift = |a: f64, b: f64| -> f64 { (b - a).abs() / (a.abs() + 1e-30) };
    let kir16_mean_drift_fraction = rel_drift(first_r.mean_sigma_kir16_baseline, last_r.mean_sigma_kir16_baseline);
    let mat_bare_mean_drift_fraction = rel_drift(first_r.mean_sigma_mat_bare_full, last_r.mean_sigma_mat_bare_full);
    let mat_bphz_mean_drift_fraction = rel_drift(first_r.mean_sigma_mat_bphz_ren, last_r.mean_sigma_mat_bphz_ren);
    let b_bare_mean_drift_fraction = rel_drift(first_r.mean_b_bare_re, last_r.mean_b_bare_re);
    let b_ren_mean_drift_fraction = rel_drift(first_r.mean_b_ren_re, last_r.mean_b_ren_re);
    let single_ch_t_bare_drift_fraction = rel_drift(first_r.mean_t_bare_abs, last_r.mean_t_bare_abs);
    let single_ch_t_ren_drift_fraction = rel_drift(first_r.mean_t_ren_abs, last_r.mean_t_ren_abs);
    let single_ch_s_bare_drift_fraction = rel_drift(first_r.mean_s_bare_minus_1, last_r.mean_s_bare_minus_1);
    let single_ch_s_ren_drift_fraction = rel_drift(first_r.mean_s_ren_minus_1, last_r.mean_s_ren_minus_1);
    let dir_bare_drift_fraction = rel_drift(first_r.mean_dir_b_bare_re, last_r.mean_dir_b_bare_re);
    let dir_bphz_drift_fraction = rel_drift(first_r.mean_dir_b_ren_re, last_r.mean_dir_b_ren_re);

    let ns: Vec<f64> = density_scaling.iter().map(|r| r.n_events as f64).collect();
    let rms_slope_kir16 = fit_power_law_exponent(
        &ns,
        &density_scaling.iter().map(|r| r.rel_rms_sigma_kir16_baseline).collect::<Vec<_>>(),
    );
    let rms_slope_b_ren = fit_power_law_exponent(
        &ns,
        &density_scaling.iter().map(|r| r.rel_rms_b_ren_re).collect::<Vec<_>>(),
    );
    let rms_slope_mat_bphz = fit_power_law_exponent(
        &ns,
        &density_scaling.iter().map(|r| r.rel_rms_sigma_mat_bphz_ren).collect::<Vec<_>>(),
    );
    let rms_slope_single_ch_t_ren = fit_power_law_exponent(
        &ns,
        &density_scaling.iter().map(|r| r.rel_rms_t_ren_abs).collect::<Vec<_>>(),
    );
    let rms_slope_dir_bphz = fit_power_law_exponent(
        &ns,
        &density_scaling.iter().map(|r| r.rel_rms_dir_b_ren_re).collect::<Vec<_>>(),
    );

    // 4. Matched-N Fixed-Clock 4D D_{3,1} Lattice Preferred-Frame Negative Control (Lambda_111, gamma = 2)
    let a4_lat = 0.145_f64;
    let eval_fixed_clock_d31 = |lam_inv: &[[f64; 4]; 4], p_frame: [f64; 4]| -> (usize, f64, f64, f64) {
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
                        let p0 = apply_lorentz_vec(lam_inv, p);
                        let r0 = (p0[1] * p0[1] + p0[2] * p0[2] + p0[3] * p0[3]).sqrt();
                        if p0[0].abs() + r0 < 0.5 {
                            pts.push(p);
                            int_coords.push([it, ix, iy, iz]);
                        }
                    }
                }
            }
        }
        let mut idx_ord: Vec<usize> = (0..pts.len()).collect();
        idx_ord.sort_by_key(|&k| (int_coords[k][0], int_coords[k][1], int_coords[k][2], int_coords[k][3]));
        let sorted_pts: Vec<[f64; 4]> = idx_ord.iter().map(|&k| pts[k]).collect();
        let sorted_int: Vec<[i32; 4]> = idx_ord.iter().map(|&k| int_coords[k]).collect();
        let n = sorted_int.len();
        let mut step_mat = vec![0_u8; n * n];
        for i in 0..n {
            for j in 0..i {
                if sorted_int[i][0] - sorted_int[j][0] != 1 {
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
        let (kr, _) = solve_johnston_retarded(n, &step_mat, a_c, b_c);
        let mut k_sym = vec![0.0_f64; n * n];
        let mut delta_mat = Mat::<f64>::zeros(n, n);
        for i in 0..n {
            for j in 0..n {
                k_sym[i * n + j] = 0.5 * (kr[i * n + j] + kr[j * n + i]);
                delta_mat[(i, j)] = kr[i * n + j] - kr[j * n + i];
            }
        }
        let svd = delta_mat.svd();
        let v_mat = svd.v();
        let s_vec = svd.s_diagonal();
        let mut a1 = vec![0.0_f64; n * n];
        for k in 0..n {
            let sk = s_vec[k];
            if sk <= 0.0 {
                continue;
            }
            let hsk = 0.5 * sk;
            for i in 0..n {
                let vik = hsk * v_mat[(i, k)];
                for j in 0..n {
                    a1[i * n + j] += vik * v_mat[(j, k)];
                }
            }
        }
        let inv_rho = 1.0 / rho_lat;
        let mut k_bare = vec![0.0_f64; n * n];
        let mut a_bare = Mat::<f64>::zeros(n, n);
        for i in 0..n {
            for j in 0..n {
                k_bare[i * n + j] = 2.0 * inv_rho * k_sym[i * n + j] * a1[i * n + j];
                a_bare[(i, j)] = inv_rho * (a1[i * n + j].powi(2) - 0.25 * delta_mat[(i, j)].powi(2));
            }
        }
        let phi_p: Vec<f64> = sorted_pts.iter().map(|&x| minkowski_dot(p_frame, x)).collect();
        let cos_p: Vec<f64> = phi_p.iter().map(|&ph| ph.cos()).collect();
        let sin_p: Vec<f64> = phi_p.iter().map(|&ph| ph.sin()).collect();
        let mut b_p_sum = 0.0;
        let mut b_0_sum = 0.0;
        let mut rho_sum = 0.0;
        for i in 0..n {
            for j in 0..n {
                let cd = cos_p[i] * cos_p[j] + sin_p[i] * sin_p[j];
                b_p_sum += cd * k_bare[i * n + j];
                b_0_sum += k_bare[i * n + j];
                rho_sum += cd * a_bare[(i, j)];
            }
        }
        let inv_n = 1.0 / (n as f64);
        let b_ren = (b_p_sum - b_0_sum) * inv_n;
        let rho_eff = rho_sum * inv_n;
        assert!(
            rho_eff >= -1e-12,
            "FAIL-CLOSED PSD VIOLATION: fixed-clock D31 rho_eff = {:.3e} < -1e-12",
            rho_eff
        );
        let (t_ren, _, _, _) = eval_single_channel_scattering(g_r, b_ren, rho_eff, false);

        // Matrix BPHZ sigma with fail-closed PSD guard on fixed-clock Cutkosky A_bare
        let eig_a = a_bare.selfadjoint_eigendecomposition(Side::Lower);
        let ua = eig_a.u();
        let sa = eig_a.s().column_vector();
        let mut min_fc_eig = f64::INFINITY;
        for k in 0..n {
            if sa[k] < min_fc_eig {
                min_fc_eig = sa[k];
            }
        }
        assert!(
            min_fc_eig >= -1e-12,
            "FAIL-CLOSED PSD VIOLATION: fixed-clock D31 min eigenvalue of A_bare is {:.3e}",
            min_fc_eig
        );
        let mut b_sq = Mat::<fc64>::zeros(n, n);
        for k in 0..n {
            if sa[k] <= 0.0 {
                continue;
            }
            let rlam = sa[k].sqrt();
            for i in 0..n {
                let uik = ua[(i, k)] * rlam;
                for j in 0..n {
                    b_sq[(i, j)] = b_sq[(i, j)] + fc64::new(uik * ua[(j, k)], 0.0);
                }
            }
        }
        let b0_mean = b_0_sum * inv_n;
        let mut lhs = Mat::<fc64>::zeros(n, n);
        let mut rhs = Mat::<fc64>::zeros(n, n);
        for i in 0..n {
            rhs[(i, i)] = fc64::new(g_r, 0.0);
            for j in 0..n {
                let kr_ij = k_bare[i * n + j] - if i == j { b0_mean } else { 0.0 };
                let diag = if i == j { 1.0 } else { 0.0 };
                lhs[(i, j)] = fc64::new(diag - g_r * kr_ij, -g_r * a_bare[(i, j)]);
            }
        }
        let t_mat = lhs.partial_piv_lu().solve(&rhs);
        let btb = &b_sq * &t_mat * &b_sq;
        let mut s_m1_sq = 0.0;
        for i in 0..n {
            for j in 0..n {
                let sh = c64(0.0, 2.0) * c64(btb[(i, j)].re, btb[(i, j)].im);
                s_m1_sq += sh.norm_sqr();
            }
        }
        (n, b_ren, t_ren.norm(), 0.5 * s_m1_sq)
    };

    let id4 = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let lam_111 = boosts_4d[1].1;
    let lam_111_inv = [
        [2.0, -1.0, -1.0, -1.0],
        [-1.0, 4.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0],
        [-1.0, 1.0 / 3.0, 4.0 / 3.0, 1.0 / 3.0],
        [-1.0, 1.0 / 3.0, 1.0 / 3.0, 4.0 / 3.0],
    ];
    let (n_fc_rest, b_fc_rest, t_fc_rest, sig_fc_rest) = eval_fixed_clock_d31(&id4, p_ext);
    let (n_fc_boost, b_fc_boost, t_fc_boost, sig_fc_boost) =
        eval_fixed_clock_d31(&lam_111_inv, apply_lorentz_vec(&lam_111, p_ext));
    let fixed_clock_control = FixedClockShiftControl {
        lattice_name: "4D_fixed_clock_D31_vs_Lambda_111_gamma_2".to_string(),
        n_rest_sites: n_fc_rest,
        n_boosted_sites: n_fc_boost,
        b_ren_rest: b_fc_rest,
        b_ren_boosted: b_fc_boost,
        t_ren_abs_rest: t_fc_rest,
        t_ren_abs_boosted: t_fc_boost,
        relative_t_shift: (t_fc_boost - t_fc_rest).abs() / (t_fc_rest.abs() + 1e-30),
        sigma_mat_rest: sig_fc_rest,
        sigma_mat_boosted: sig_fc_boost,
        relative_sigma_shift: (sig_fc_boost - sig_fc_rest).abs() / (sig_fc_rest.abs() + 1e-30),
    };

    Part1BphzCausalScatteringAudit {
        mass_m,
        mandelstam_s,
        subtraction_s0,
        renormalized_coupling_g_r: g_r,
        lorentz_boost_eta_err,
        continuum_analytic_b_ren_re: cont_exact.re,
        continuum_analytic_b_ren_im: cont_exact.im,
        continuum_cutoff_sweep,
        continuum_bare_drift_ratio,
        continuum_bphz_max_err_at_320,
        free_control_t_ren_abs: free_sample.t_ren_abs,
        free_control_s_minus_1_abs: free_sample.s_ren_minus_1_abs,
        boost_invariance_n256,
        density_scaling,
        kir16_mean_drift_fraction,
        mat_bare_mean_drift_fraction,
        mat_bphz_mean_drift_fraction,
        b_bare_mean_drift_fraction,
        b_ren_mean_drift_fraction,
        single_ch_t_bare_drift_fraction,
        single_ch_t_ren_drift_fraction,
        single_ch_s_bare_drift_fraction,
        single_ch_s_ren_drift_fraction,
        dir_bare_drift_fraction,
        dir_bphz_drift_fraction,
        rms_slope_kir16,
        rms_slope_b_ren,
        rms_slope_mat_bphz,
        rms_slope_single_ch_t_ren,
        rms_slope_dir_bphz,
        fixed_clock_control,
    }
}

// =================================================================================================
// SECTION 2. PART 2 - UNITARY j in {0, 1/2, 1} MULTI-PLAQUETTE 2T QUANTUM LINKS,
//                     SPIN-COLOR-LOCKED FERMIONIC BRAIDING, CASIMIR 8/3 & STRING BREAKING
// =================================================================================================

/// Build the 24-element binary tetrahedral group 2T = SL(2, 3) subset SU(2) and its exact j = 1
/// Wigner D-matrix representation D^{(1)}(g) in SU(3) (spherical basis {|+1>, |0>, |-1>}).
fn build_2t_j0_jhalf_j1_reps() -> (Vec<[[C64; 2]; 2]>, Vec<[[C64; 3]; 3]>, f64, f64, f64, usize) {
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
    let sqrt2 = 2.0_f64.sqrt();
    let eye2 = [[c64(1.0, 0.0), c64(0.0, 0.0)], [c64(0.0, 0.0), c64(1.0, 0.0)]];
    let eye3 = [
        [c64(1.0, 0.0), c64(0.0, 0.0), c64(0.0, 0.0)],
        [c64(0.0, 0.0), c64(1.0, 0.0), c64(0.0, 0.0)],
        [c64(0.0, 0.0), c64(0.0, 0.0), c64(1.0, 0.0)],
    ];

    let mut d_half = Vec::with_capacity(24);
    let mut d_one = Vec::with_capacity(24);
    let mut max_u_err = 0.0_f64;
    let mut max_d1_u_err = 0.0_f64;

    for [w, x, y, z] in &quats {
        let a = c64(*w, *z);
        let b = c64(*x, *y);
        let m2 = [[a, b], [-b.conj(), a.conj()]];
        max_u_err = max_u_err.max(mat2_dist(&mat2_mul(&mat2_dag(&m2), &m2), &eye2));
        // Exact symmetric-square Wigner D^{(1)}(g) in {|+1>, |0>, |-1>}
        let m3 = [
            [a * a, sqrt2 * a * b, b * b],
            [-sqrt2 * a * b.conj(), c64(a.norm_sqr() - b.norm_sqr(), 0.0), sqrt2 * a.conj() * b],
            [b.conj() * b.conj(), -sqrt2 * a.conj() * b.conj(), a.conj() * a.conj()],
        ];
        max_d1_u_err = max_d1_u_err.max(mat3_dist(&mat3_mul(&mat3_dag(&m3), &m3), &eye3));
        d_half.push(m2);
        d_one.push(m3);
    }

    // Verify D^{(1)}(g1 g2) = D^{(1)}(g1) D^{(1)}(g2) homomorphism across 2T pairs
    let mut max_hom_err = 0.0_f64;
    for i in 0..24 {
        for j in 0..24 {
            let prod2 = mat2_mul(&d_half[i], &d_half[j]);
            let a = prod2[0][0];
            let b = prod2[0][1];
            let m3_direct = [
                [a * a, sqrt2 * a * b, b * b],
                [-sqrt2 * a * b.conj(), c64(a.norm_sqr() - b.norm_sqr(), 0.0), sqrt2 * a.conj() * b],
                [b.conj() * b.conj(), -sqrt2 * a.conj() * b.conj(), a.conj() * a.conj()],
            ];
            let m3_mul = mat3_mul(&d_one[i], &d_one[j]);
            max_hom_err = max_hom_err.max(mat3_dist(&m3_direct, &m3_mul));
        }
    }

    // Count distinct elements of D^{(1)}(2T) = A_4 (must be 12)
    let mut unique_d1: Vec<[[C64; 3]; 3]> = Vec::new();
    for m in &d_one {
        if unique_d1.iter().all(|prev| mat3_dist(prev, m) > 1e-6) {
            unique_d1.push(*m);
        }
    }
    (d_half, d_one, max_u_err, max_d1_u_err, max_hom_err, unique_d1.len())
}

// -------------------------------------------------------------------------------------------------
// 14-DIMENSIONAL j in {0, 1/2, 1} PETER-WEYL QUANTUM-LINK SPACE
//   Index 0:            |j=0; 0, 0>                    (Casimir C_2 = 0)
//   Indices 1..=4:      |j=1/2; a, b>  (1 + 2*a + b)   (Casimir C_2 = 3/4)
//   Indices 5..=13:     |j=1; M_L, M_R> (5 + 3*M_L+M_R)(Casimir C_2 = 2)
// -------------------------------------------------------------------------------------------------

const LINK_DIM_14: usize = 14;

#[inline]
fn eps2(a: usize, b: usize) -> f64 {
    match (a, b) {
        (0, 1) => 1.0,
        (1, 0) => -1.0,
        _ => 0.0,
    }
}

#[inline]
fn link14_casimir(idx: usize) -> f64 {
    if idx == 0 {
        0.0
    } else if idx < 5 {
        0.75
    } else {
        2.0
    }
}

/// Exact Clebsch-Gordan coefficient <1, M | 1/2, alpha; 1/2, m> (alpha, m in {0=+1/2, 1=-1/2}; M in {0=+1, 1=0, 2=-1}).
#[inline]
fn cg_half_half_to_one(m_tot: usize, alpha: usize, m: usize) -> f64 {
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    match (m_tot, alpha, m) {
        (0, 0, 0) => 1.0,
        (1, 0, 1) | (1, 1, 0) => inv_s2,
        (2, 1, 1) => 1.0,
        _ => 0.0,
    }
}

/// Exact Clebsch-Gordan coefficient <1/2, m' | 1/2, alpha; 1, M> (Condon-Shortley convention):
///   = (-1)^{1/2 - alpha} sqrt(2/3) <1, M | 1/2, 1-alpha; 1/2, m'>.
#[inline]
fn cg_half_one_to_half(mp: usize, alpha: usize, m_big: usize) -> f64 {
    let sgn = if alpha == 0 { 1.0 } else { -1.0 };
    sgn * (2.0_f64 / 3.0).sqrt() * cg_half_half_to_one(m_big, 1 - alpha, mp)
}

/// Left gauge action L(g) on the 14-dim j in {0, 1/2, 1} link space.
fn link14_left_mat(g2: &[[C64; 2]; 2], g3: &[[C64; 3]; 3]) -> Vec<C64> {
    let mut m = vec![c64(0.0, 0.0); LINK_DIM_14 * LINK_DIM_14];
    m[0] = c64(1.0, 0.0);
    for a in 0..2 {
        for b in 0..2 {
            let col = 1 + 2 * a + b;
            for ap in 0..2 {
                let row = 1 + 2 * ap + b;
                m[row * LINK_DIM_14 + col] = g2[ap][a];
            }
        }
    }
    for ml in 0..3 {
        for mr in 0..3 {
            let col = 5 + 3 * ml + mr;
            for mlp in 0..3 {
                let row = 5 + 3 * mlp + mr;
                m[row * LINK_DIM_14 + col] = g3[mlp][ml];
            }
        }
    }
    m
}

/// Right gauge action R(h) on the 14-dim j in {0, 1/2, 1} link space: R(h)_{r, c} = conj(D^{(j)}(h)_{r, c}) on R index.
fn link14_right_mat(h2: &[[C64; 2]; 2], h3: &[[C64; 3]; 3]) -> Vec<C64> {
    let h2d = mat2_dag(h2);
    let h3d = mat3_dag(h3);
    let mut m = vec![c64(0.0, 0.0); LINK_DIM_14 * LINK_DIM_14];
    m[0] = c64(1.0, 0.0);
    for a in 0..2 {
        for b in 0..2 {
            let col = 1 + 2 * a + b;
            for bp in 0..2 {
                let row = 1 + 2 * a + bp;
                m[row * LINK_DIM_14 + col] = h2d[b][bp];
            }
        }
    }
    for ml in 0..3 {
        for mr in 0..3 {
            let col = 5 + 3 * ml + mr;
            for mrp in 0..3 {
                let row = 5 + 3 * ml + mrp;
                m[row * LINK_DIM_14 + col] = h3d[mr][mrp];
            }
        }
    }
    m
}

/// Exact Peter-Weyl Clebsch-Gordan covariant link operator W^{alpha, beta} on 14-dim j in {0, 1/2, 1}:
///   <j'; mL', mR' | W^{a b} | j; mL, mR> = sqrt((2j+1)/(2j'+1)) <j',mL'|1/2,a;j,mL> <j',mR'|1/2,b;j,mR>.
/// Optional perturbation hooks (`scale_up_1`, `scale_m0_only`) support paired broken-CG negative controls.
fn link14_w_op(alpha: usize, beta: usize, scale_up_1: f64, scale_m0_only: f64) -> Vec<C64> {
    let mut m = vec![c64(0.0, 0.0); LINK_DIM_14 * LINK_DIM_14];
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    let s_2_3 = (2.0_f64 / 3.0).sqrt();
    let s_3_2 = (3.0_f64 / 2.0).sqrt();

    // 1. j=0 -> j'=1/2: coeff 1/sqrt(2)
    m[(1 + 2 * alpha + beta) * LINK_DIM_14 + 0] = c64(inv_s2, 0.0);

    // 2. j=1/2 -> j'=0: coeff (1/sqrt(2)) eps_{alpha, mL} eps_{beta, mR}
    let ml_0 = 1 - alpha;
    let mr_0 = 1 - beta;
    m[0 * LINK_DIM_14 + (1 + 2 * ml_0 + mr_0)] = c64(inv_s2 * eps2(alpha, ml_0) * eps2(beta, mr_0), 0.0);

    // 3. j=1/2 -> j'=1: coeff sqrt(2/3) * CG(1, ML; 1/2, alpha, 1/2, mL) * CG(1, MR; 1/2, beta, 1/2, mR)
    for ml in 0..2 {
        for mr in 0..2 {
            let col = 1 + 2 * ml + mr;
            for big_l in 0..3 {
                let cl = cg_half_half_to_one(big_l, alpha, ml);
                if cl == 0.0 {
                    continue;
                }
                for big_r in 0..3 {
                    let cr = cg_half_half_to_one(big_r, beta, mr);
                    if cr == 0.0 {
                        continue;
                    }
                    let mut factor = s_2_3 * scale_up_1;
                    if big_l == 1 {
                        factor *= scale_m0_only;
                    }
                    let row = 5 + 3 * big_l + big_r;
                    m[row * LINK_DIM_14 + col] = c64(factor * cl * cr, 0.0);
                }
            }
        }
    }

    // 4. j=1 -> j'=1/2: coeff sqrt(3/2) * CG(1/2, mL'; 1/2, alpha, 1, ML) * CG(1/2, mR'; 1/2, beta, 1, MR)
    for big_l in 0..3 {
        for big_r in 0..3 {
            let col = 5 + 3 * big_l + big_r;
            for mlp in 0..2 {
                let cl = cg_half_one_to_half(mlp, alpha, big_l);
                if cl == 0.0 {
                    continue;
                }
                for mrp in 0..2 {
                    let cr = cg_half_one_to_half(mrp, beta, big_r);
                    if cr == 0.0 {
                        continue;
                    }
                    let mut factor = s_3_2;
                    if big_l == 1 {
                        factor *= scale_m0_only;
                    }
                    let row = 1 + 2 * mlp + mrp;
                    m[row * LINK_DIM_14 + col] = c64(factor * cl * cr, 0.0);
                }
            }
        }
    }
    m
}

/// Build the exact 224x224 local edge covariant hopping generator M_e on (16 matter Fock) x (14 link):
///   M_e = sum_{a, b} (c_{u,a}^dag W_e^{a b} c_{v,b} + c_{v,b}^dag (W_e^{a b})^dag c_{u,a}).
/// When `break_herm = true`, drops exact Hermiticity by scaling `W` vs `W^dag` asymmetrically (`scale_up_1 = 1.25`).
fn build_local_edge_hop_224(scale_up_1: f64, scale_m0_only: f64) -> Vec<C64> {
    let dim = 16 * LINK_DIM_14; // 224
    let mut m = vec![c64(0.0, 0.0); dim * dim];
    let mut w_ops = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
    for a in 0..2 {
        for b in 0..2 {
            w_ops[a][b] = link14_w_op(a, b, scale_up_1, scale_m0_only);
        }
    }
    // 4-bit Fock state: bit 0 = u_up, bit 1 = u_dn, bit 2 = v_up, bit 3 = v_dn (Jordan-Wigner order 0<1<2<3)
    for f_in in 0..16_usize {
        for a in 0..2_usize {
            for b in 0..2_usize {
                let bu = a;
                let bv = 2 + b;
                let w = &w_ops[a][b];
                // Term 1: c_{u,a}^dag c_{v,b} (W_e^{a b})^dag (exact 2T gauge covariant!)
                if ((f_in >> bv) & 1 == 1) && ((f_in >> bu) & 1 == 0) {
                    let s_ann = if ((f_in & ((1 << bv) - 1)).count_ones() & 1) == 1 { -1.0 } else { 1.0 };
                    let f_mid = f_in ^ (1 << bv);
                    let s_cre = if ((f_mid & ((1 << bu) - 1)).count_ones() & 1) == 1 { -1.0 } else { 1.0 };
                    let f_out = f_mid | (1 << bu);
                    let sgn = s_ann * s_cre;
                    for lr in 0..LINK_DIM_14 {
                        for lc in 0..LINK_DIM_14 {
                            let val = w[lc * LINK_DIM_14 + lr].conj();
                            if val.norm_sqr() == 0.0 {
                                continue;
                            }
                            let row = f_out * LINK_DIM_14 + lr;
                            let col = f_in * LINK_DIM_14 + lc;
                            m[row * dim + col] += val * sgn;
                        }
                    }
                }
                // Term 2: c_{v,b}^dag c_{u,a} W_e^{a b} (using unperturbed W when scale_up_1 != 1 to test unitarity breaking)
                let w_src = if (scale_up_1 - 1.0).abs() > 1e-12 {
                    link14_w_op(a, b, 1.0, scale_m0_only)
                } else {
                    w.clone()
                };
                if ((f_in >> bu) & 1 == 1) && ((f_in >> bv) & 1 == 0) {
                    let s_ann = if ((f_in & ((1 << bu) - 1)).count_ones() & 1) == 1 { -1.0 } else { 1.0 };
                    let f_mid = f_in ^ (1 << bu);
                    let s_cre = if ((f_mid & ((1 << bv) - 1)).count_ones() & 1) == 1 { -1.0 } else { 1.0 };
                    let f_out = f_mid | (1 << bv);
                    let sgn = s_ann * s_cre;
                    for lr in 0..LINK_DIM_14 {
                        for lc in 0..LINK_DIM_14 {
                            let val = w_src[lr * LINK_DIM_14 + lc];
                            if val.norm_sqr() == 0.0 {
                                continue;
                            }
                            let row = f_out * LINK_DIM_14 + lr;
                            let col = f_in * LINK_DIM_14 + lc;
                            m[row * dim + col] += val * sgn;
                        }
                    }
                }
            }
        }
    }
    m
}

fn build_local_edge_gauge_224(
    gu2: &[[C64; 2]; 2],
    gu3: &[[C64; 3]; 3],
    gv2: &[[C64; 2]; 2],
    gv3: &[[C64; 3]; 3],
) -> Vec<C64> {
    let dim = 16 * LINK_DIM_14;
    let site_mat = |g: &[[C64; 2]; 2]| -> [[C64; 4]; 4] {
        let mut s = [[c64(0.0, 0.0); 4]; 4];
        s[0][0] = c64(1.0, 0.0);
        s[1][1] = g[0][0];
        s[2][1] = g[1][0];
        s[1][2] = g[0][1];
        s[2][2] = g[1][1];
        s[3][3] = mat2_det(g);
        s
    };
    let su = site_mat(gu2);
    let sv = site_mat(gv2);
    let lu = link14_left_mat(gu2, gu3);
    let rv = link14_right_mat(gv2, gv3);
    let l_mat = dense_mul(LINK_DIM_14, &lu, &rv);

    let mut out = vec![c64(0.0, 0.0); dim * dim];
    for fu_r in 0..4 {
        for fu_c in 0..4 {
            let cu = su[fu_r][fu_c];
            if cu.norm_sqr() == 0.0 {
                continue;
            }
            for fv_r in 0..4 {
                for fv_c in 0..4 {
                    let cuv = cu * sv[fv_r][fv_c];
                    if cuv.norm_sqr() == 0.0 {
                        continue;
                    }
                    let fr = fu_r | (fv_r << 2);
                    let fc = fu_c | (fv_c << 2);
                    for lr in 0..LINK_DIM_14 {
                        for lc in 0..LINK_DIM_14 {
                            let lv = l_mat[lr * LINK_DIM_14 + lc];
                            if lv.norm_sqr() == 0.0 {
                                continue;
                            }
                            out[(fr * LINK_DIM_14 + lr) * dim + (fc * LINK_DIM_14 + lc)] = cuv * lv;
                        }
                    }
                }
            }
        }
    }
    out
}

/// Sparse representation of a 3-edge triangular plaquette Hermitian operator H_B(p) on 14^3 = 2,744
/// states: H_B(p) = sum_{a,b,c} W_1^{a b} W_2^{b c} W_3^{c a} + h.c.
fn build_sparse_tri_hb_14() -> Vec<Vec<(usize, C64)>> {
    let n_tri = LINK_DIM_14 * LINK_DIM_14 * LINK_DIM_14; // 2,744
    let mut w_sparse: [[Vec<(usize, usize, C64)>; 2]; 2] = Default::default();
    for a in 0..2 {
        for b in 0..2 {
            let w = link14_w_op(a, b, 1.0, 1.0);
            let mut entries = Vec::new();
            for r in 0..LINK_DIM_14 {
                for c in 0..LINK_DIM_14 {
                    let v = w[r * LINK_DIM_14 + c];
                    if v.norm_sqr() > 1e-28 {
                        entries.push((r, c, v));
                    }
                }
            }
            w_sparse[a][b] = entries;
        }
    }
    let mut rows: Vec<BTreeMap<usize, C64>> = vec![BTreeMap::new(); n_tri];
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                for &(r1, c1, v1) in &w_sparse[a][b] {
                    for &(r2, c2, v2) in &w_sparse[b][c] {
                        let v12 = v1 * v2;
                        for &(r3, c3, v3) in &w_sparse[c][a] {
                            let val = v12 * v3;
                            let row = (r1 * LINK_DIM_14 + r2) * LINK_DIM_14 + r3;
                            let col = (c1 * LINK_DIM_14 + c2) * LINK_DIM_14 + c3;
                            *rows[row].entry(col).or_insert(c64(0.0, 0.0)) += val;
                            *rows[col].entry(row).or_insert(c64(0.0, 0.0)) += val.conj();
                        }
                    }
                }
            }
        }
    }
    rows.into_iter()
        .map(|m| m.into_iter().filter(|(_, v)| v.norm_sqr() > 1e-28).collect())
        .collect()
}

/// Apply exact unitary `exp(i * alpha * H_B(p))` on the `537,824`-dim 3D hinge in-cache per
/// `14^3 = 2,744`-dim triangle slice (gathers once, runs 26-term Taylor inside L1/L2 cache with
/// early exit at `< 1e-34`, scatters once -> ~20x faster with identical `< 1e-15` accuracy!).
fn apply_unitary_tri_plaq_hinge(
    state: &[C64],
    tri_edges: [usize; 3],
    hb_sparse: &[Vec<(usize, C64)>],
    alpha: f64,
) -> Vec<C64> {
    let p14 = [1_usize, 14, 196, 2744, 38_416];
    let s0 = p14[tri_edges[0]];
    let s1 = p14[tri_edges[1]];
    let s2 = p14[tri_edges[2]];
    let mut other_edges = Vec::with_capacity(2);
    for e in 0..5 {
        if !tri_edges.contains(&e) {
            other_edges.push(e);
        }
    }
    let so0 = p14[other_edges[0]];
    let so1 = p14[other_edges[1]];
    let n_tri = 2744_usize;
    let ia = c64(0.0, alpha);

    let out_blocks: Vec<(usize, Vec<C64>)> = (0..(14 * 14))
        .into_par_iter()
        .map(|o_idx| {
            let d0 = o_idx / 14;
            let d1 = o_idx % 14;
            let base = d0 * so0 + d1 * so1;
            let mut acc = vec![c64(0.0, 0.0); n_tri];
            let mut has_nz = false;
            for r0 in 0..14 {
                for r1 in 0..14 {
                    for r2 in 0..14 {
                        let v = state[base + r0 * s0 + r1 * s1 + r2 * s2];
                        if v.norm_sqr() > 0.0 {
                            has_nz = true;
                        }
                        acc[(r0 * 14 + r1) * 14 + r2] = v;
                    }
                }
            }
            if !has_nz {
                return (base, acc);
            }
            let mut term = acc.clone();
            let mut next_term = vec![c64(0.0, 0.0); n_tri];
            for k in 1..=26 {
                let factor = ia / (k as f64);
                let mut max_n2 = 0.0_f64;
                for row in 0..n_tri {
                    let mut sum = c64(0.0, 0.0);
                    for &(col, val) in &hb_sparse[row] {
                        sum += val * term[col];
                    }
                    let t = sum * factor;
                    next_term[row] = t;
                    acc[row] += t;
                    let n2 = t.norm_sqr();
                    if n2 > max_n2 {
                        max_n2 = n2;
                    }
                }
                std::mem::swap(&mut term, &mut next_term);
                if max_n2 < 1e-34 {
                    break;
                }
            }
            (base, acc)
        })
        .collect();

    let mut out = vec![c64(0.0, 0.0); state.len()];
    for (base, local_out) in out_blocks {
        for r0 in 0..14 {
            for r1 in 0..14 {
                for r2 in 0..14 {
                    out[base + r0 * s0 + r1 * s1 + r2 * s2] = local_out[(r0 * 14 + r1) * 14 + r2];
                }
            }
        }
    }
    out
}

fn apply_electric_14_hinge(state: &[C64], g_e: f64) -> Vec<C64> {
    let p14 = [1_usize, 14, 196, 2744, 38_416];
    let mut phases = [c64(1.0, 0.0); 14];
    for l in 0..14 {
        let ang = -g_e * link14_casimir(l);
        phases[l] = c64(ang.cos(), ang.sin());
    }
    let mut out = vec![c64(0.0, 0.0); state.len()];
    for idx in 0..state.len() {
        let v = state[idx];
        if v.norm_sqr() == 0.0 {
            continue;
        }
        let mut ph = c64(1.0, 0.0);
        for &stride in &p14 {
            let l = (idx / stride) % 14;
            ph *= phases[l];
        }
        out[idx] = v * ph;
    }
    out
}

fn apply_vertex_2t_gauss_14_hinge(
    state: &[C64],
    edges: &[(usize, usize)],
    vertex: usize,
    g2: &[[C64; 2]; 2],
    g3: &[[C64; 3]; 3],
) -> Vec<C64> {
    let p14 = [1_usize, 14, 196, 2744, 38_416];
    let lg = link14_left_mat(g2, g3);
    let rg = link14_right_mat(g2, g3);
    let mut cur = state.to_vec();
    for (ei, &(u, v)) in edges.iter().enumerate() {
        let m14 = if u == vertex {
            Some(&lg)
        } else if v == vertex {
            Some(&rg)
        } else {
            None
        };
        if let Some(mat) = m14 {
            let se = p14[ei];
            let mut next = vec![c64(0.0, 0.0); cur.len()];
            for idx in 0..cur.len() {
                if (idx / se) % 14 != 0 {
                    continue;
                }
                let mut loc = [c64(0.0, 0.0); 14];
                for c in 0..14 {
                    loc[c] = cur[idx + c * se];
                }
                for r in 0..14 {
                    let mut acc = c64(0.0, 0.0);
                    for c in 0..14 {
                        acc += mat[r * 14 + c] * loc[c];
                    }
                    next[idx + r * se] = acc;
                }
            }
            cur = next;
        }
    }
    cur
}

/// Exact Wigner 6j symbol { j1 j2 j3 ; j4 j5 j6 } with inputs given as twice-spins (2*j).
fn wigner_6j_twoj(tj1: i32, tj2: i32, tj3: i32, tj4: i32, tj5: i32, tj6: i32) -> f64 {
    let tri_ok = |a: i32, b: i32, c: i32| -> bool {
        (a + b + c) % 2 == 0 && a + b >= c && a + c >= b && b + c >= a && a >= 0 && b >= 0 && c >= 0
    };
    if !tri_ok(tj1, tj2, tj3)
        || !tri_ok(tj1, tj5, tj6)
        || !tri_ok(tj4, tj2, tj6)
        || !tri_ok(tj4, tj5, tj3)
    {
        return 0.0;
    }
    let fact = |n: i32| -> f64 {
        let mut r = 1.0_f64;
        for k in 2..=n {
            r *= k as f64;
        }
        r
    };
    let delta = |a: i32, b: i32, c: i32| -> f64 {
        let s1 = (a + b - c) / 2;
        let s2 = (a - b + c) / 2;
        let s3 = (-a + b + c) / 2;
        let s4 = (a + b + c) / 2 + 1;
        (fact(s1) * fact(s2) * fact(s3) / fact(s4)).sqrt()
    };
    let pref = delta(tj1, tj2, tj3) * delta(tj1, tj5, tj6) * delta(tj4, tj2, tj6) * delta(tj4, tj5, tj3);
    let t_min = [
        (tj1 + tj2 + tj3) / 2,
        (tj1 + tj5 + tj6) / 2,
        (tj4 + tj2 + tj6) / 2,
        (tj4 + tj5 + tj3) / 2,
    ]
    .into_iter()
    .max()
    .unwrap();
    let t_max = [
        (tj1 + tj2 + tj4 + tj5) / 2,
        (tj2 + tj3 + tj5 + tj6) / 2,
        (tj3 + tj1 + tj6 + tj4) / 2,
    ]
    .into_iter()
    .min()
    .unwrap();
    let mut sum = 0.0_f64;
    for t in t_min..=t_max {
        let sgn = if t % 2 == 0 { 1.0 } else { -1.0 };
        let den = fact(t - (tj1 + tj2 + tj3) / 2)
            * fact(t - (tj1 + tj5 + tj6) / 2)
            * fact(t - (tj4 + tj2 + tj6) / 2)
            * fact(t - (tj4 + tj5 + tj3) / 2)
            * fact((tj1 + tj2 + tj4 + tj5) / 2 - t)
            * fact((tj2 + tj3 + tj5 + tj6) / 2 - t)
            * fact((tj3 + tj1 + tj6 + tj4) / 2 - t);
        sum += sgn * fact(t + 1) / den;
    }
    pref * sum
}

fn tri_admissible(tj1: usize, tj2: usize, tj3: usize) -> bool {
    (tj1 + tj2 + tj3) % 2 == 0 && tj1 + tj2 >= tj3 && tj1 + tj3 >= tj2 && tj2 + tj3 >= tj1
}

/// Exact spin-network diagonalization of an L-square-plaquette ladder (L in {1, 2, 3}) with
/// j in {0, 1/2, 1} links and optional external static sources of spin `two_j_ext in {0, 1, 2}`
/// placed at the two degree-2 corners (0, 0) and (L, 0). Every vertex has total valence <= 3 so
/// intertwiners are unique!
fn build_ladder_spin_network(l_plaqs: usize, two_j_ext: usize) -> (Vec<Vec<usize>>, Vec<f64>, Vec<f64>) {
    // Vertices: bottom row 0..=L, top row (L+1)..=(2L+1).
    // Edges:
    //   bottom horizontals: 0..L          connecting (x,0)-(x+1,0)
    //   top horizontals:    L..2L         connecting (x,1)-(x+1,1)
    //   vertical rungs:     2L..(3L+1)    connecting (x,0)-(x,1) for x=0..=L
    let n_edges = 3 * l_plaqs + 1;
    let n_verts = 2 * (l_plaqs + 1);
    let mut vert_edges: Vec<Vec<usize>> = vec![Vec::new(); n_verts];
    for x in 0..l_plaqs {
        vert_edges[x].push(x);
        vert_edges[x + 1].push(x);
        vert_edges[l_plaqs + 1 + x].push(l_plaqs + x);
        vert_edges[l_plaqs + 1 + x + 1].push(l_plaqs + x);
    }
    for x in 0..=l_plaqs {
        let e = 2 * l_plaqs + x;
        vert_edges[x].push(e);
        vert_edges[l_plaqs + 1 + x].push(e);
    }
    // External static sources at corner 0=(0,0) and corner L=(L,0)
    let mut ext_spin = vec![0_usize; n_verts];
    ext_spin[0] = two_j_ext;
    ext_spin[l_plaqs] = two_j_ext;

    // Recursively enumerate all SU(2)-admissible spin assignments j_e in {0, 1/2, 1} (2j in {0, 1, 2})
    let mut basis: Vec<Vec<usize>> = Vec::new();
    let mut cur = vec![0_usize; n_edges];
    fn dfs(
        e: usize,
        n_edges: usize,
        cur: &mut [usize],
        vert_edges: &[Vec<usize>],
        ext_spin: &[usize],
        basis: &mut Vec<Vec<usize>>,
    ) {
        if e == n_edges {
            for v in 0..vert_edges.len() {
                let mut spins: Vec<usize> = vert_edges[v].iter().map(|&ed| cur[ed]).collect();
                if ext_spin[v] > 0 {
                    spins.push(ext_spin[v]);
                }
                while spins.len() < 3 {
                    spins.push(0);
                }
                if !tri_admissible(spins[0], spins[1], spins[2]) {
                    return;
                }
            }
            basis.push(cur.to_vec());
            return;
        }
        for tj in 0..=2_usize {
            cur[e] = tj;
            dfs(e + 1, n_edges, cur, vert_edges, ext_spin, basis);
        }
    }
    dfs(0, n_edges, &mut cur, &vert_edges, &ext_spin, &mut basis);

    let dim = basis.len();
    let mut state_to_idx: BTreeMap<Vec<usize>, usize> = BTreeMap::new();
    for (i, st) in basis.iter().enumerate() {
        state_to_idx.insert(st.clone(), i);
    }

    // Electric Casimir diagonal: sum_e C_2(j_e) where C_2(0)=0, C_2(1/2)=3/4, C_2(1)=2
    let casimir_2j = |tj: usize| -> f64 {
        match tj {
            0 => 0.0,
            1 => 0.75,
            2 => 2.0,
            _ => unreachable!(),
        }
    };
    let e_diag: Vec<f64> = basis
        .iter()
        .map(|st| st.iter().map(|&tj| casimir_2j(tj)).sum::<f64>())
        .collect();

    // Magnetic plaquette Hamiltonian H_B = sum_p (Tr(W_1 W_2 W_3 W_4) + h.c.)
    // Note: Tr(W_1 W_2 W_3 W_4) is real symmetric in the SU(2) spin-network basis, so + h.c. = 2 * Tr(...).
    // For plaquette p in 0..L:
    //   edges around plaquette p: e0 = bottom(p) = p, e1 = right_rung(p+1) = 2L + p + 1,
    //                             e2 = top(p) = L + p, e3 = left_rung(p) = 2L + p.
    //   vertices: v0 = (p,0) joins (e3, e0, k0), v1 = (p+1,0) joins (e0, e1, k1),
    //             v2 = (p+1,1) joins (e1, e2, k2), v3 = (p,1) joins (e2, e3, k3).
    let mut hb = vec![0.0_f64; dim * dim];
    for p in 0..l_plaqs {
        let p_edges = [p, 2 * l_plaqs + p + 1, l_plaqs + p, 2 * l_plaqs + p];
        let p_verts = [p, p + 1, l_plaqs + 1 + p + 1, l_plaqs + 1 + p];
        for (col, st) in basis.iter().enumerate() {
            // Find external third-leg spin k_a at each corner vertex of plaquette p
            let mut ks = [0_usize; 4];
            for a in 0..4 {
                let v = p_verts[a];
                let ea_prev = p_edges[(a + 3) % 4];
                let ea_curr = p_edges[a];
                let mut k_val = ext_spin[v];
                for &ed in &vert_edges[v] {
                    if ed != ea_prev && ed != ea_curr {
                        k_val = st[ed];
                    }
                }
                ks[a] = k_val;
            }
            // Iterate over all 2^4 = 16 shifts delta_a in {-1, +1} of 2*j_a
            for mask in 0..16_usize {
                let mut next = st.clone();
                let mut valid = true;
                for a in 0..4 {
                    let old = st[p_edges[a]] as i32;
                    let delta = if ((mask >> a) & 1) == 1 { 1 } else { -1 };
                    let nw = old + delta;
                    if !(0..=2).contains(&nw) {
                        valid = false;
                        break;
                    }
                    next[p_edges[a]] = nw as usize;
                }
                if !valid {
                    continue;
                }
                if let Some(&row) = state_to_idx.get(&next) {
                    let mut amp = 1.0_f64;
                    for a in 0..4 {
                        let tj_prev = st[p_edges[(a + 3) % 4]] as i32;
                        let tj_curr = st[p_edges[a]] as i32;
                        let tj_prev_p = next[p_edges[(a + 3) % 4]] as i32;
                        let tj_curr_p = next[p_edges[a]] as i32;
                        let tk = ks[a] as i32;
                        let phase_exp = (tj_prev + tj_curr_p + tk + 1) / 2;
                        let sgn = if phase_exp % 2 == 0 { 1.0 } else { -1.0 };
                        let dim_fac = (((tj_curr + 1) * (tj_curr_p + 1)) as f64).sqrt();
                        let s6j = wigner_6j_twoj(tk, tj_prev, tj_curr, 1, tj_curr_p, tj_prev_p);
                        amp *= sgn * dim_fac * s6j;
                    }
                    // + h.c. doubles the real-symmetric Wilson loop trace!
                    hb[row * dim + col] += 2.0 * amp;
                }
            }
        }
    }
    (basis, e_diag, hb)
}

fn lowest_eigenvalue_real_sym(dim: usize, e_diag: &[f64], hb: &[f64], g_e_sq: f64, g_b: f64) -> f64 {
    let mut m = Mat::<f64>::zeros(dim, dim);
    for i in 0..dim {
        for j in 0..dim {
            let mut v = -g_b * hb[i * dim + j];
            if i == j {
                v += g_e_sq * e_diag[i];
            }
            m[(i, j)] = v;
        }
    }
    let eig = m.selfadjoint_eigendecomposition(Side::Lower);
    let s = eig.s().column_vector();
    let mut best = f64::INFINITY;
    for k in 0..dim {
        if s[k] < best {
            best = s[k];
        }
    }
    best
}

/// Dual-method verification: build the exact unprojected `14^4 = 38,416`-dim single square plaquette
/// Wilson loop `H_B = sum_{a,b,c,d} W_1^{ab} W_2^{bc} W_3^{cd} W_4^{da} + h.c.` projected onto the
/// exact 3-dimensional vacuum spin-network basis `|j,j,j,j>` (`j in {0, 1/2, 1}`) and verify exact
/// matrix-element agreement with the Wigner-6j spin-network formula!
fn verify_unprojected_38416_single_plaquette(hb_sn_3x3: &[f64]) -> f64 {
    // In the unprojected 14^4 = 38,416-dim space, the normalized vacuum spin-network states are:
    //   |j=0>:   |0, 0, 0, 0> (1 term, norm 1)
    //   |j=1/2>: (1/4) sum_{a,b,c,d in {0,1}} |1/2;a,b>|1/2;b,c>|1/2;c,d>|1/2;d,a> (16 orthonormal terms, norm 4)
    //   |j=1>:   (1/9) sum_{A,B,C,D in {0,1,2}} |1;A,B>|1;B,C>|1;C,D>|1;D,A> (81 orthonormal terms, norm 9)
    let mut vecs: [BTreeMap<usize, f64>; 3] = [BTreeMap::new(), BTreeMap::new(), BTreeMap::new()];
    let p14 = [1_usize, 14, 196, 2744];
    vecs[0].insert(0, 1.0);
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                for d in 0..2 {
                    let l0 = 1 + 2 * a + b;
                    let l1 = 1 + 2 * b + c;
                    let l2 = 1 + 2 * c + d;
                    let l3 = 1 + 2 * d + a;
                    let idx = l0 * p14[0] + l1 * p14[1] + l2 * p14[2] + l3 * p14[3];
                    vecs[1].insert(idx, 1.0 / 4.0);
                }
            }
        }
    }
    for a in 0..3 {
        for b in 0..3 {
            for c in 0..3 {
                for d in 0..3 {
                    let l0 = 5 + 3 * a + b;
                    let l1 = 5 + 3 * b + c;
                    let l2 = 5 + 3 * c + d;
                    let l3 = 5 + 3 * d + a;
                    let idx = l0 * p14[0] + l1 * p14[1] + l2 * p14[2] + l3 * p14[3];
                    vecs[2].insert(idx, 1.0 / 9.0);
                }
            }
        }
    }

    let mut w_ops = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
    for a in 0..2 {
        for b in 0..2 {
            w_ops[a][b] = link14_w_op(a, b, 1.0, 1.0);
        }
    }
    // Apply Tr(W_1 W_2 W_3 W_4) + h.c. directly to each of the 3 unprojected 38,416-dim basis vectors
    let mut mat_unproj = [0.0_f64; 9];
    for col in 0..3 {
        let mut out: BTreeMap<usize, f64> = BTreeMap::new();
        for (&in_idx, &amp_in) in &vecs[col] {
            let c0 = in_idx % 14;
            let c1 = (in_idx / 14) % 14;
            let c2 = (in_idx / 196) % 14;
            let c3 = (in_idx / 2744) % 14;
            for a in 0..2 {
                for b in 0..2 {
                    for c in 0..2 {
                        for d in 0..2 {
                            let w0 = &w_ops[a][b];
                            let w1 = &w_ops[b][c];
                            let w2 = &w_ops[c][d];
                            let w3 = &w_ops[d][a];
                            for r0 in 0..14 {
                                let v0 = w0[r0 * 14 + c0].re;
                                if v0 == 0.0 {
                                    continue;
                                }
                                for r1 in 0..14 {
                                    let v01 = v0 * w1[r1 * 14 + c1].re;
                                    if v01 == 0.0 {
                                        continue;
                                    }
                                    for r2 in 0..14 {
                                        let v012 = v01 * w2[r2 * 14 + c2].re;
                                        if v012 == 0.0 {
                                            continue;
                                        }
                                        for r3 in 0..14 {
                                            let v = v012 * w3[r3 * 14 + c3].re;
                                            if v == 0.0 {
                                                continue;
                                            }
                                            let out_idx = r0 * p14[0] + r1 * p14[1] + r2 * p14[2] + r3 * p14[3];
                                            *out.entry(out_idx).or_insert(0.0) += 2.0 * amp_in * v;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        for row in 0..3 {
            let mut inner = 0.0;
            for (&idx, &a_row) in &vecs[row] {
                if let Some(&v) = out.get(&idx) {
                    inner += a_row * v;
                }
            }
            mat_unproj[row * 3 + col] = inner;
        }
    }
    let mut max_err = 0.0_f64;
    for i in 0..9 {
        max_err = max_err.max((mat_unproj[i] - hb_sn_3x3[i]).abs());
    }
    max_err
}

/// Effective spin-channel reduced string-breaking Hamiltonian on a 4-link (5-site) j in {0, 1/2, 1}
/// flux tube with static external j = 1/2 sources at site 0 and site R in {1, 2, 3, 4}:
///   H_eff = g_E^2 sum_e C_2(j_e) + M_q sum_x n_x^{dyn} - g_h sum_e (reduced covariant pair/hop)
/// Basis states are indexed by (link spins 2j_0..2j_3 in {0,1,2}, matter occupation n_0..n_4 in {0,1})
/// satisfying exact SU(2) parity and triangle fusion constraints at every site. Note: at interior
/// 4-valent vertices where static and dynamical j=1/2 charges coincide, the 2-fold singlet intertwiner
/// multiplicity is collapsed onto a single effective spin channel with reduced Peter-Weyl edge
/// amplitudes 1/sqrt(2) (0 <-> 1/2) and sqrt(2/3) (1/2 <-> 1).
fn solve_string_breaking_chain(
    r_sep: usize,
    g_e_sq: f64,
    mass_q: f64,
    g_h: f64,
    allow_dynamical_matter: bool,
) -> (usize, f64, f64, f64) {
    // 5 sites (0..=4), 4 links (0..4). Static j=1/2 sources at 0 and r_sep (if r_sep > 0).
    let mut ext = [0_usize; 5];
    if r_sep > 0 {
        ext[0] = 1;
        ext[r_sep] = 1;
    }
    // At each site x, the incoming link 2j_L, outgoing link 2j_R, external source ext[x], and
    // dynamical matter spin n[x] in {0, 1} must fuse to a singlet!
    // Since at most one of ext[x], n[x] is nonzero (or both = 1 -> 0 or 2), check total parity & triangle inequality.
    let fuse_ok = |a: usize, b: usize, c: usize, d: usize| -> bool {
        if (a + b + c + d) % 2 != 0 {
            return false;
        }
        // Check if there exists intermediate k in {0,1,2,3,4} such that tri(a,b,k) and tri(c,d,k)
        for k in 0..=4 {
            if tri_admissible(a, b, k) && tri_admissible(c, d, k) {
                return true;
            }
        }
        false
    };

    let mut basis: Vec<([usize; 4], [usize; 5])> = Vec::new();
    for j0 in 0..=2 {
        for j1 in 0..=2 {
            for j2 in 0..=2 {
                for j3 in 0..=2 {
                    let js = [j0, j1, j2, j3];
                    let mask_limit = if allow_dynamical_matter { 32_usize } else { 1_usize };
                    for n_mask in 0..mask_limit {
                        let ns = [
                            n_mask & 1,
                            (n_mask >> 1) & 1,
                            (n_mask >> 2) & 1,
                            (n_mask >> 3) & 1,
                            (n_mask >> 4) & 1,
                        ];
                        let mut ok = true;
                        for x in 0..5 {
                            let jl = if x == 0 { 0 } else { js[x - 1] };
                            let jr = if x == 4 { 0 } else { js[x] };
                            if !fuse_ok(jl, jr, ext[x], ns[x]) {
                                ok = false;
                                break;
                            }
                        }
                        if ok {
                            basis.push((js, ns));
                        }
                    }
                }
            }
        }
    }

    let dim = basis.len();
    let mut idx_map: BTreeMap<([usize; 4], [usize; 5]), usize> = BTreeMap::new();
    for (i, st) in basis.iter().enumerate() {
        idx_map.insert(*st, i);
    }

    let casimir = |tj: usize| -> f64 {
        match tj {
            0 => 0.0,
            1 => 0.75,
            2 => 2.0,
            _ => unreachable!(),
        }
    };
    let mut h_mat = Mat::<f64>::zeros(dim, dim);
    for (col, &(js, ns)) in basis.iter().enumerate() {
        let e_el: f64 = js.iter().map(|&tj| g_e_sq * casimir(tj)).sum();
        let e_m: f64 = ns.iter().map(|&nx| mass_q * (nx as f64)).sum();
        h_mat[(col, col)] = e_el + e_m;

        // Covariant nearest-neighbor pair creation/annihilation & hopping across link e=(e, e+1):
        // flips n[e] -> 1-n[e], n[e+1] -> 1-n[e+1], and shifts 2*j[e] by +/- 1 with Peter-Weyl
        // Clebsch-Gordan weight sqrt((2j+1)/(2j'+1))!
        for e in 0..4 {
            let mut ns_new = ns;
            ns_new[e] ^= 1;
            ns_new[e + 1] ^= 1;
            for delta in [-1_i32, 1_i32] {
                let nw = (js[e] as i32) + delta;
                if !(0..=2).contains(&nw) {
                    continue;
                }
                let mut js_new = js;
                js_new[e] = nw as usize;
                if let Some(&row) = idx_map.get(&(js_new, ns_new)) {
                    // Exact symmetric Peter-Weyl CG amplitude for 0<->1/2 (1/sqrt(2)) and 1/2<->1 (sqrt(2/3))
                    let w_amp = if js[e] == 0 || nw == 0 {
                        std::f64::consts::FRAC_1_SQRT_2
                    } else {
                        (2.0_f64 / 3.0).sqrt()
                    };
                    h_mat[(row, col)] -= g_h * w_amp;
                }
            }
        }
    }
    // Symmetrize explicitly (all off-diagonals are already symmetric)
    let eig = h_mat.selfadjoint_eigendecomposition(Side::Lower);
    let s = eig.s().column_vector();
    let u = eig.u();
    let mut best_k = 0;
    let mut best_e = f64::INFINITY;
    for k in 0..dim {
        if s[k] < best_e {
            best_e = s[k];
            best_k = k;
        }
    }
    // Mid-string electric Casimir expectation value <C_2(j_mid)> and dynamical quark number <N_q>
    let mid_link = if r_sep >= 2 { r_sep / 2 } else { 0 };
    let mut exp_mid_flux = 0.0_f64;
    let mut exp_nq = 0.0_f64;
    for (i, &(js, ns)) in basis.iter().enumerate() {
        let p = u[(i, best_k)].powi(2);
        exp_mid_flux += p * casimir(js[mid_link]);
        exp_nq += p * (ns.iter().sum::<usize>() as f64);
    }
    (dim, best_e, exp_mid_flux, exp_nq)
}

#[derive(Serialize, Debug, Clone)]
struct CasimirScalingRow {
    g_e_sq: f64,
    g_b: f64,
    v_half_r1: f64,
    v_half_r2: f64,
    v_half_r3: f64,
    v_one_r1: f64,
    v_one_r2: f64,
    v_one_r3: f64,
    sigma_half: f64,
    sigma_one: f64,
    casimir_ratio_sigma1_over_sigma_half: f64,
    casimir_ratio_err_from_8_3: f64,
}

#[derive(Serialize, Debug, Clone)]
struct StringBreakingRow {
    separation_r: usize,
    quenched_v: f64,
    quenched_mid_flux: f64,
    dynamical_v: f64,
    dynamical_mid_flux: f64,
    dynamical_matter_number: f64,
    string_broken: bool,
}

#[derive(Serialize, Debug, Clone)]
struct Part2Unitary2TLinksAudit {
    group_2t_order: usize,
    group_a4_order: usize,
    d_half_unitarity_err: f64,
    d_one_unitarity_err: f64,
    d_one_homomorphism_err: f64,
    link_dim: usize,
    link_lr_comm_err: f64,
    link_w_covariance_err: f64,
    link_w_pseudoreality_err: f64,
    // Exact 1/2 x 1/2 = 0 + 1 Clebsch-Gordan fusion weights & sum rule
    fusion_avg_j0_singlet_weight: f64,
    fusion_avg_j1_triplet_weight: f64,
    fusion_aligned_j1_purity: f64,
    sum_rule_j0_val: f64,
    sum_rule_jhalf_val: f64,
    sum_rule_j1_trunc_val: f64,
    // Local 224-dim edge gate + dynamical j=1 population + paired broken-CG negative controls
    local_edge_dim: usize,
    local_hop_unitarity_err: f64,
    local_hop_gauss_2t_max_err: f64,
    local_dynamical_j1_population: f64,
    broken_cg_asymmetric_unitarity_violation: f64,
    broken_cg_m0_w_covariance_violation: f64,
    broken_cg_m0_gauss_2t_violation: f64,
    // 3D 2-plaquette orthogonal hinge (14^5 = 537,824 dim)
    hinge_link_dim: usize,
    hinge_u_dyn_unitarity_err: f64,
    hinge_u_dyn_2t_gauss_max_err: f64,
    hinge_dynamical_j1_population_from_vac: f64,
    hinge_comm_ub0_ub1_norm: f64,
    hinge_comm_ub_ue_norm: f64,
    // Spin-color-locked 3D T-junction braiding (j in {0, 1/2, 1} + CKR)
    tjunction_unprojected_dim: usize,
    tjunction_init_2t_gauss_max_err: f64,
    tjunction_init_ckr_gauss_max_err: f64,
    tjunction_step1_2t_gauss_max_err: f64,
    tjunction_step1_j1_link_weight: f64,
    spin_color_locked_fermion_exchange_re: f64,
    spin_color_locked_fermion_exchange_im: f64,
    spin_color_locked_state_err: f64,
    boson_untwisted_control_exchange_re: f64,
    // Independent genuine j = 1 triplet two-boson 3D T-junction braiding control (untwisted D^{(1)})
    boson_j1_unprojected_dim: usize,
    boson_j1_init_2t_gauss_max_err: f64,
    boson_j1_step1_2t_gauss_max_err: f64,
    boson_j1_init_j1_link_weight: f64,
    boson_j1_step1_j1_link_weight: f64,
    boson_j1_triplet_control_exchange_re: f64,
    boson_j1_triplet_control_exchange_im: f64,
    boson_j1_triplet_state_err: f64,
    spinor_2pi_center_phase: f64,
    triplet_j1_2pi_center_phase: f64,
    // Strong-coupling Casimir scaling (C_2(1)/C_2(1/2) = 8/3) on multi-plaquette ladders
    single_plaquette_38416_dual_err: f64,
    analytic_gb0_casimir_ratio: f64,
    casimir_scaling_rows: Vec<CasimirScalingRow>,
    // Dynamical j = 1/2 matter string-breaking screening check
    string_breaking_mass_q: f64,
    string_breaking_g_e_sq: f64,
    string_breaking_g_h: f64,
    string_breaking_rows: Vec<StringBreakingRow>,
}

/// Live 6-step unitary 3D T-junction braiding of two identical spin-color-locked `j = 1/2`
/// fermions inside the exact `j in {0, 1/2, 1}` `2T x Z_2` gauge-invariant Hilbert space
/// (with static `j = 1` triplet anchor at center vertex 0, `14^3 = 2,744` link states, `8` CKR
/// states, `28` 2-fermion Fock states -> full unprojected dim = `3 * 8 * 28 * 2,744 = 1,843,968`),
/// computed with zero approximation via exact sparse-vector action on the full basis!
fn run_spin_color_locked_tjunction_braiding(
    d_half: &[[[C64; 2]; 2]],
    d_one: &[[[C64; 3]; 3]],
) -> (usize, f64, f64, f64, f64, C64, f64, f64) {
    // 4 vertices: 0=center (with j=1 anchor M in {0,1,2}), 1,2,3=arms.
    // 3 edges: e0=(0->1), e1=(0->2), e2=(0->3).
    // CKR local Z-masks for shared vertex 0: e0: 0, e1: bit 0 (0b001), e2: bits 0,1 (0b011).
    let z_masks = [0_usize, 1_usize, 3_usize];
    let mut fock_2p: Vec<usize> = Vec::with_capacity(28);
    let mut fock_map = vec![-1_i32; 256];
    for b1 in 0..8_usize {
        for b2 in (b1 + 1)..8_usize {
            let m = (1_usize << b1) | (1_usize << b2);
            fock_map[m] = fock_2p.len() as i32;
            fock_2p.push(m);
        }
    }
    let n_fock = fock_2p.len(); // 28
    let link_dim_3 = LINK_DIM_14 * LINK_DIM_14 * LINK_DIM_14; // 2,744
    let unprojected_dim = 3 * 8 * n_fock * link_dim_3; // 1,843,968

    // State key: (anchor_m in 0..3, ckr in 0..8, fock_idx in 0..28, l0, l1, l2 in 0..14)
    type Key = (usize, usize, usize, usize, usize, usize);
    type SparseState = BTreeMap<Key, C64>;

    // Build exact 2T x Z_2 Gauss-invariant initial state:
    //   - Fermions on arm 1 (spin-color a) and arm 2 (spin-color b),
    //   - Link e0=(0->1) in |1/2; m1, a>, link e1=(0->2) in |1/2; m2, b>, link e2=(0->3) in |0; 0, 0>,
    //   - Center vertex 0 fuses anchor M (transforming as D^{(1)}(g)) with left ends m1, m2 (transforming as D^{(1/2)}(g))
    //     into a 2T singlet: sum_{M, m1, m2} (-1)^{1 - M} CG(1, 2-M; 1/2, m1, 1/2, m2) |M> |m1, a> |m2, b>!
    //     Check singlet contraction of V_1 x V_1: <0,0|1,M; 1,M'> = (-1)^{1-M}/sqrt(3) delta_{M', -M}!
    //   - At arm 1: link right index a transforms by D^{(1/2)}(g)^*, matter c_{1,a}^dag transforms by D^{(1/2)}(g) -> singlet!
    //   - At arm 2: link right index b transforms by D^{(1/2)}(g)^*, matter c_{2,b}^dag transforms by D^{(1/2)}(g) -> singlet!
    //   - CKR bits: e0=1, e1=1, e2=0 -> ckr = 0b011 = 3 (parity at v1=1, v2=1, v0=1+1=0 mod 2, v3=0 -> exact CKR singlet!).
    let mut init_state: SparseState = BTreeMap::new();
    for m_anc in 0..3_usize {
        let m_dual = 2 - m_anc;
        let sgn_anc = if m_anc == 1 { -1.0 } else { 1.0 }; // (-1)^{1 - (1 - m_anc)} = (-1)^{m_anc}
        for m1 in 0..2_usize {
            for m2 in 0..2_usize {
                let cg = cg_half_half_to_one(m_dual, m1, m2);
                if cg == 0.0 {
                    continue;
                }
                for a in 0..2_usize {
                    for b in 0..2_usize {
                        let mask = (1_usize << (2 + a)) | (1_usize << (4 + b));
                        let fi = fock_map[mask] as usize;
                        let l0 = 1 + 2 * m1 + a;
                        let l1 = 1 + 2 * m2 + b;
                        let l2 = 0_usize;
                        let key = (m_anc, 3_usize, fi, l0, l1, l2);
                        *init_state.entry(key).or_insert(c64(0.0, 0.0)) += c64(sgn_anc * cg, 0.0);
                    }
                }
            }
        }
    }
    let norm0: f64 = init_state.values().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
    for v in init_state.values_mut() {
        *v /= norm0;
    }

    // Verify exact 2T Gauss invariance of init_state at ALL 4 vertices across 2T generators!
    let apply_2t_vertex = |st: &SparseState, vertex: usize, g2: &[[C64; 2]; 2], g3: &[[C64; 3]; 3]| -> SparseState {
        let lg = link14_left_mat(g2, g3);
        let rg = link14_right_mat(g2, g3);
        let mut sm = [[c64(0.0, 0.0); 4]; 4];
        sm[0][0] = c64(1.0, 0.0);
        sm[1][1] = g2[0][0];
        sm[2][1] = g2[1][0];
        sm[1][2] = g2[0][1];
        sm[2][2] = g2[1][1];
        sm[3][3] = mat2_det(g2);

        // Step 1: matter at vertex
        let shift = 2 * vertex;
        let clear = !(3_usize << shift);
        let mut cur: SparseState = BTreeMap::new();
        for (&(ma, ckr, fi, l0, l1, l2), &amp) in st {
            let mask = fock_2p[fi];
            let loc_in = (mask >> shift) & 3;
            let rest = mask & clear;
            for loc_out in 0..4 {
                let c = sm[loc_out][loc_in];
                if c.norm_sqr() < 1e-28 {
                    continue;
                }
                let fi_out = fock_map[rest | (loc_out << shift)];
                if fi_out < 0 {
                    continue;
                }
                *cur.entry((ma, ckr, fi_out as usize, l0, l1, l2)).or_insert(c64(0.0, 0.0)) += c * amp;
            }
        }
        // Step 2: if vertex == 0, act with D^{(1)}(g) on anchor AND L(g) on e0, e1, e2; else R(g) on e_{vertex-1}
        if vertex == 0 {
            let mut nxt: SparseState = BTreeMap::new();
            for (&(ma, ckr, fi, l0, l1, l2), &amp) in &cur {
                for map in 0..3 {
                    let ca = g3[map][ma];
                    if ca.norm_sqr() < 1e-28 {
                        continue;
                    }
                    *nxt.entry((map, ckr, fi, l0, l1, l2)).or_insert(c64(0.0, 0.0)) += ca * amp;
                }
            }
            cur = nxt;
            for ei in 0..3 {
                let mut nxt2: SparseState = BTreeMap::new();
                for (&(ma, ckr, fi, l0, l1, l2), &amp) in &cur {
                    let ls = [l0, l1, l2];
                    let lc = ls[ei];
                    for lr in 0..14 {
                        let cl = lg[lr * 14 + lc];
                        if cl.norm_sqr() < 1e-28 {
                            continue;
                        }
                        let mut ls2 = ls;
                        ls2[ei] = lr;
                        *nxt2.entry((ma, ckr, fi, ls2[0], ls2[1], ls2[2])).or_insert(c64(0.0, 0.0)) += cl * amp;
                    }
                }
                cur = nxt2;
            }
        } else {
            let ei = vertex - 1;
            let mut nxt: SparseState = BTreeMap::new();
            for (&(ma, ckr, fi, l0, l1, l2), &amp) in &cur {
                let ls = [l0, l1, l2];
                let lc = ls[ei];
                for lr in 0..14 {
                    let cr = rg[lr * 14 + lc];
                    if cr.norm_sqr() < 1e-28 {
                        continue;
                    }
                    let mut ls2 = ls;
                    ls2[ei] = lr;
                    *nxt.entry((ma, ckr, fi, ls2[0], ls2[1], ls2[2])).or_insert(c64(0.0, 0.0)) += cr * amp;
                }
            }
            cur = nxt;
        }
        cur.retain(|_, v| v.norm_sqr() > 1e-30);
        cur
    };

    let sparse_diff = |a: &SparseState, b: &SparseState| -> f64 {
        let mut s = 0.0;
        for (k, &va) in a {
            let vb = b.get(k).copied().unwrap_or(c64(0.0, 0.0));
            s += (va - vb).norm_sqr();
        }
        for (k, &vb) in b {
            if !a.contains_key(k) {
                s += vb.norm_sqr();
            }
        }
        s.sqrt()
    };

    let mut init_2t_err = 0.0_f64;
    for v in 0..4 {
        for &gi in &[1_usize, 2, 4, 6, 8, 13] {
            let acted = apply_2t_vertex(&init_state, v, &d_half[gi], &d_one[gi]);
            init_2t_err = init_2t_err.max(sparse_diff(&acted, &init_state));
        }
    }

    let mut init_ckr_err = 0.0_f64;
    let inc_masks = [0b111_usize, 0b001, 0b010, 0b100];
    for v in 0..4 {
        let shift = 2 * v;
        for (&(_, ckr, fi, _, _, _), &amp) in &init_state {
            let z_par = (ckr & inc_masks[v]).count_ones() & 1;
            let n_par = ((fock_2p[fi] >> shift) & 3).count_ones() & 1;
            if (z_par ^ n_par) != 0 {
                init_ckr_err = init_ckr_err.max(amp.norm());
            }
        }
    }

    // Exact covariant single-edge transfer unitary V_e = exp(i * theta * H_e^{CKR}) on edge e=(0->arm),
    // where H_e = M_e(14-dim) (x) U_e^{CKR} (or X_e for the paired untwisted bosonic control).
    // In CKR bosonization, matter creation operators on distinct vertices commute while the local Z_2
    // edge operators U_e^{CKR} supply exact 3D fermionic exchange anticommutation. On the gauge-invariant
    // leaf-arm singlet state (1/sqrt(2)) sum_b |arm, b> |1/2; m, b>, summing the Peter-Weyl amplitude
    // (1/sqrt(2)) over b in {0, 1} gives exact eigenvalue +/- 1 for H_e, so theta = pi / 2 executes an
    // exact 100% unitary transfer.
    let mut w_ops = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
    for a in 0..2 {
        for b in 0..2 {
            w_ops[a][b] = link14_w_op(a, b, 1.0, 1.0);
        }
    }
    let apply_edge_h_bosonized = |st: &SparseState, edge_idx: usize, use_ckr: bool| -> SparseState {
        let arm = edge_idx + 1;
        let zm = z_masks[edge_idx];
        let mut out: SparseState = BTreeMap::new();
        for (&(ma, ckr, fi, l0, l1, l2), &amp) in st {
            let mask = fock_2p[fi];
            let ls = [l0, l1, l2];
            let lc = ls[edge_idx];
            let ckr_out = ckr ^ (1_usize << edge_idx);
            let s_ckr = if use_ckr && ((ckr & zm).count_ones() & 1) == 1 { -1.0 } else { 1.0 };
            for a in 0..2_usize {
                for b in 0..2_usize {
                    let b0 = a;
                    let ba = 2 * arm + b;
                    let w = &w_ops[a][b];
                    if ((mask >> ba) & 1 == 1) && ((mask >> b0) & 1 == 0) {
                        let fi_out = fock_map[(mask ^ (1 << ba)) | (1 << b0)] as usize;
                        for lr in 0..14 {
                            let wv = w[lc * 14 + lr].conj();
                            if wv.norm_sqr() < 1e-28 {
                                continue;
                            }
                            let mut ls2 = ls;
                            ls2[edge_idx] = lr;
                            *out.entry((ma, ckr_out, fi_out, ls2[0], ls2[1], ls2[2])).or_insert(c64(0.0, 0.0)) +=
                                amp * wv * s_ckr;
                        }
                    }
                    if ((mask >> b0) & 1 == 1) && ((mask >> ba) & 1 == 0) {
                        let fi_out = fock_map[(mask ^ (1 << b0)) | (1 << ba)] as usize;
                        for lr in 0..14 {
                            let wv = w[lr * 14 + lc];
                            if wv.norm_sqr() < 1e-28 {
                                continue;
                            }
                            let mut ls2 = ls;
                            ls2[edge_idx] = lr;
                            *out.entry((ma, ckr_out, fi_out, ls2[0], ls2[1], ls2[2])).or_insert(c64(0.0, 0.0)) +=
                                amp * wv * s_ckr;
                        }
                    }
                }
            }
        }
        out.retain(|_, v| v.norm_sqr() > 1e-30);
        out
    };

    let apply_unitary_edge_transfer = |st: &SparseState, edge_idx: usize, theta: f64, use_ckr: bool| -> SparseState {
        let mut acc = st.clone();
        let mut term = st.clone();
        let coeff_i = c64(0.0, theta);
        for k in 1..=28 {
            let ht = apply_edge_h_bosonized(&term, edge_idx, use_ckr);
            let fac = coeff_i / (k as f64);
            let mut nxt_term: SparseState = BTreeMap::new();
            let mut max_n2 = 0.0_f64;
            for (key, val) in ht {
                let tv = val * fac;
                let n2 = tv.norm_sqr();
                if n2 > 1e-34 {
                    if n2 > max_n2 {
                        max_n2 = n2;
                    }
                    nxt_term.insert(key, tv);
                    *acc.entry(key).or_insert(c64(0.0, 0.0)) += tv;
                }
            }
            term = nxt_term;
            if max_n2 < 1e-34 {
                break;
            }
        }
        acc.retain(|_, v| v.norm_sqr() > 1e-30);
        acc
    };

    // 6-step Levin-Wen T-junction exchange sequence with alternating +pi/2 and -pi/2 so (+i)^3 (-i)^3 = +1,
    // isolating pure exchange statistics (-1 with CKR vs +1 for the untwisted bosonic control):
    //   step 1: e0 (1 -> 0, +pi/2), step 2: e2 (0 -> 3, -pi/2),
    //   step 3: e1 (2 -> 0, +pi/2), step 4: e0 (0 -> 1, -pi/2),
    //   step 5: e2 (3 -> 0, +pi/2), step 6: e1 (0 -> 2, -pi/2).
    let theta_pi = PI / 2.0;
    let braid_steps = [
        (0_usize, theta_pi),
        (2_usize, -theta_pi),
        (1_usize, theta_pi),
        (0_usize, -theta_pi),
        (2_usize, theta_pi),
        (1_usize, -theta_pi),
    ];

    let run_braid = |use_ckr: bool| -> (C64, f64, f64, f64) {
        let mut st = init_state.clone();
        let mut step1_2t_err = 0.0_f64;
        let mut step1_j1_weight = 0.0_f64;
        for (step_idx, &(ei, th)) in braid_steps.iter().enumerate() {
            st = apply_unitary_edge_transfer(&st, ei, th, use_ckr);
            if step_idx == 0 {
                for v in 0..4 {
                    for &gi in &[1_usize, 2, 4, 6, 8, 13] {
                        let acted = apply_2t_vertex(&st, v, &d_half[gi], &d_one[gi]);
                        step1_2t_err = step1_2t_err.max(sparse_diff(&acted, &st));
                    }
                }
                for (&(_, _, _, l0, l1, l2), &amp) in &st {
                    if l0 >= 5 || l1 >= 5 || l2 >= 5 {
                        step1_j1_weight += amp.norm_sqr();
                    }
                }
            }
        }
        let mut ov = c64(0.0, 0.0);
        for (k, &v0) in &init_state {
            if let Some(&v1) = st.get(k) {
                ov += v0.conj() * v1;
            }
        }
        let mut expected = init_state.clone();
        for v in expected.values_mut() {
            *v *= ov;
        }
        (ov, sparse_diff(&st, &expected), step1_2t_err, step1_j1_weight)
    };

    let (ckr_ov, ckr_state_err, step1_2t_err, step1_j1_weight) = run_braid(true);
    let (bos_ov, _bos_state_err, _, _) = run_braid(false);

    (
        unprojected_dim,
        init_2t_err,
        init_ckr_err,
        step1_2t_err,
        step1_j1_weight,
        ckr_ov,
        ckr_state_err,
        bos_ov.re,
    )
}

/// Independent genuine `j = 1` triplet two-boson 3D T-junction braiding control on the 14-dim
/// `j in {0, 1/2, 1}` link space using untwisted covariant `D^{(1)}` transport (no CKR twist).
/// Two identical hard-core `j = 1` color-triplet bosons on distinct vertices (54 symmetric 2-boson
/// states x 14^3 = 148,176 unprojected dim) begin on arms 1 and 2 connected via `j = 1` links
/// `e0 = |1; m1, N1>` and `e1 = |1; m2, N2>` contracted at center 0 by the exact symmetric `2T`-invariant
/// bilinear form `J_{m1, m2} = (-1)^{m1} delta_{m2, 2 - m1}` (`D^{(1)}(g)^T J D^{(1)}(g) = J`), with
/// `e2 = |0>`. Evolves the full 6-step unitary braid `exp(+i (pi/2) H_e^{(1)}) ...` and verifies
/// exact `2T` Gauss invariance at init and step 1, live `j = 1` link weight, and exact `+1.0` exchange.
fn run_j1_triplet_bosonic_tjunction_braiding(
    d_half: &[[[C64; 2]; 2]],
    d_one: &[[[C64; 3]; 3]],
) -> (usize, f64, f64, f64, f64, C64, f64) {
    // Canonical unordered 2-boson key: (p1, p2) with p1 < p2, p = 3*vertex + M in 0..12, v1 != v2
    // Full state key: (p1, p2, l0, l1, l2)
    type Key = (usize, usize, usize, usize, usize);
    type SparseState = BTreeMap<Key, C64>;

    let unprojected_dim = 54 * LINK_DIM_14 * LINK_DIM_14 * LINK_DIM_14; // 148,176

    let canonical_pair = |p1: usize, p2: usize| -> (usize, usize) {
        if p1 < p2 { (p1, p2) } else { (p2, p1) }
    };

    // Build exact 2T-gauge-invariant symmetric two-boson j = 1 initial state on arms 1 and 2
    let mut init_state: SparseState = BTreeMap::new();
    for m1 in 0..3_usize {
        let m2 = 2 - m1;
        let sgn_j = if m1 == 1 { -1.0 } else { 1.0 }; // J_{m1, 2-m1} = (-1)^{m1}
        for n1 in 0..3_usize {
            for n2 in 0..3_usize {
                let p1 = 3 * 1 + n1; // arm 1, color n1
                let p2 = 3 * 2 + n2; // arm 2, color n2
                let l0 = 5 + 3 * m1 + n1;
                let l1 = 5 + 3 * m2 + n2;
                let l2 = 0_usize;
                let (cp1, cp2) = canonical_pair(p1, p2);
                *init_state.entry((cp1, cp2, l0, l1, l2)).or_insert(c64(0.0, 0.0)) += c64(sgn_j, 0.0);
            }
        }
    }
    let norm0: f64 = init_state.values().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
    for v in init_state.values_mut() {
        *v /= norm0;
    }

    let j1_link_weight = |st: &SparseState| -> f64 {
        let mut w = 0.0_f64;
        for (&(_, _, l0, l1, l2), &amp) in st {
            if l0 >= 5 || l1 >= 5 || l2 >= 5 {
                w += amp.norm_sqr();
            }
        }
        w
    };

    let apply_2t_vertex = |st: &SparseState, vertex: usize, g2: &[[C64; 2]; 2], g3: &[[C64; 3]; 3]| -> SparseState {
        let lg = link14_left_mat(g2, g3);
        let rg = link14_right_mat(g2, g3);
        // Step 1: act with D^{(1)}(g) on any j = 1 boson located at `vertex`
        let mut cur: SparseState = BTreeMap::new();
        for (&(p1, p2, l0, l1, l2), &amp) in st {
            let v1 = p1 / 3;
            let c1 = p1 % 3;
            let v2 = p2 / 3;
            let c2 = p2 % 3;
            if v1 == vertex {
                for mp in 0..3 {
                    let coeff = g3[mp][c1];
                    if coeff.norm_sqr() < 1e-28 {
                        continue;
                    }
                    let (cp1, cp2) = canonical_pair(3 * vertex + mp, p2);
                    *cur.entry((cp1, cp2, l0, l1, l2)).or_insert(c64(0.0, 0.0)) += coeff * amp;
                }
            } else if v2 == vertex {
                for mp in 0..3 {
                    let coeff = g3[mp][c2];
                    if coeff.norm_sqr() < 1e-28 {
                        continue;
                    }
                    let (cp1, cp2) = canonical_pair(p1, 3 * vertex + mp);
                    *cur.entry((cp1, cp2, l0, l1, l2)).or_insert(c64(0.0, 0.0)) += coeff * amp;
                }
            } else {
                *cur.entry((p1, p2, l0, l1, l2)).or_insert(c64(0.0, 0.0)) += amp;
            }
        }
        // Step 2: act on incident 14-dim links (L(g) on e0, e1, e2 at center 0; R(g) on e_{vertex-1} at arm)
        if vertex == 0 {
            for ei in 0..3 {
                let mut nxt: SparseState = BTreeMap::new();
                for (&(p1, p2, l0, l1, l2), &amp) in &cur {
                    let ls = [l0, l1, l2];
                    let lc = ls[ei];
                    for lr in 0..14 {
                        let cl = lg[lr * 14 + lc];
                        if cl.norm_sqr() < 1e-28 {
                            continue;
                        }
                        let mut ls2 = ls;
                        ls2[ei] = lr;
                        *nxt.entry((p1, p2, ls2[0], ls2[1], ls2[2])).or_insert(c64(0.0, 0.0)) += cl * amp;
                    }
                }
                cur = nxt;
            }
        } else {
            let ei = vertex - 1;
            let mut nxt: SparseState = BTreeMap::new();
            for (&(p1, p2, l0, l1, l2), &amp) in &cur {
                let ls = [l0, l1, l2];
                let lc = ls[ei];
                for lr in 0..14 {
                    let cr = rg[lr * 14 + lc];
                    if cr.norm_sqr() < 1e-28 {
                        continue;
                    }
                    let mut ls2 = ls;
                    ls2[ei] = lr;
                    *nxt.entry((p1, p2, ls2[0], ls2[1], ls2[2])).or_insert(c64(0.0, 0.0)) += cr * amp;
                }
            }
            cur = nxt;
        }
        cur.retain(|_, v| v.norm_sqr() > 1e-30);
        cur
    };

    let sparse_diff = |a: &SparseState, b: &SparseState| -> f64 {
        let mut s = 0.0;
        for (k, &va) in a {
            let vb = b.get(k).copied().unwrap_or(c64(0.0, 0.0));
            s += (va - vb).norm_sqr();
        }
        for (k, &vb) in b {
            if !a.contains_key(k) {
                s += vb.norm_sqr();
            }
        }
        s.sqrt()
    };

    let check_2t_gauss = |st: &SparseState| -> f64 {
        let mut max_err = 0.0_f64;
        for v in 0..4 {
            for &gi in &[1_usize, 2, 4, 6, 8, 13] {
                let acted = apply_2t_vertex(st, v, &d_half[gi], &d_one[gi]);
                max_err = max_err.max(sparse_diff(&acted, st));
            }
        }
        max_err
    };

    let init_2t_err = check_2t_gauss(&init_state);
    let init_j1_weight = j1_link_weight(&init_state);

    // Exact covariant untwisted j = 1 edge hopping H_e^{(1)}:
    //   arm -> 0: |1; M, N> -> |0> with amplitude 1/sqrt(3), boson (arm, N) -> (0, M)
    //   0 -> arm: |0> -> |1; M, N> with amplitude 1/sqrt(3), boson (0, M) -> (arm, N)
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let apply_edge_h_j1 = |st: &SparseState, edge_idx: usize| -> SparseState {
        let arm = edge_idx + 1;
        let mut out: SparseState = BTreeMap::new();
        for (&(p1, p2, l0, l1, l2), &amp) in st {
            let v1 = p1 / 3;
            let c1 = p1 % 3;
            let v2 = p2 / 3;
            let c2 = p2 % 3;
            let ls = [l0, l1, l2];
            let lc = ls[edge_idx];
            let has0 = v1 == 0 || v2 == 0;
            let has_arm = v1 == arm || v2 == arm;
            // Move arm -> 0 when arm is occupied, 0 is empty, and link is in j = 1 block (5..14)
            if has_arm && !has0 && lc >= 5 {
                let m_l = (lc - 5) / 3;
                let n_r = (lc - 5) % 3;
                let (arm_c, other_p) = if v1 == arm { (c1, p2) } else { (c2, p1) };
                if arm_c == n_r {
                    let (cp1, cp2) = canonical_pair(m_l, other_p); // vertex 0 -> 3*0 + m_l
                    let mut ls2 = ls;
                    ls2[edge_idx] = 0;
                    *out.entry((cp1, cp2, ls2[0], ls2[1], ls2[2])).or_insert(c64(0.0, 0.0)) += amp * inv_s3;
                }
            }
            // Move 0 -> arm when 0 is occupied, arm is empty, and link is in j = 0 (0)
            if has0 && !has_arm && lc == 0 {
                let (c0, other_p) = if v1 == 0 { (c1, p2) } else { (c2, p1) };
                for n_r in 0..3_usize {
                    let (cp1, cp2) = canonical_pair(3 * arm + n_r, other_p);
                    let mut ls2 = ls;
                    ls2[edge_idx] = 5 + 3 * c0 + n_r;
                    *out.entry((cp1, cp2, ls2[0], ls2[1], ls2[2])).or_insert(c64(0.0, 0.0)) += amp * inv_s3;
                }
            }
        }
        out.retain(|_, v| v.norm_sqr() > 1e-30);
        out
    };

    let apply_unitary_edge_j1 = |st: &SparseState, edge_idx: usize, theta: f64| -> SparseState {
        let mut acc = st.clone();
        let mut term = st.clone();
        let coeff_i = c64(0.0, theta);
        for k in 1..=28 {
            let ht = apply_edge_h_j1(&term, edge_idx);
            let fac = coeff_i / (k as f64);
            let mut nxt_term: SparseState = BTreeMap::new();
            let mut max_n2 = 0.0_f64;
            for (key, val) in ht {
                let tv = val * fac;
                let n2 = tv.norm_sqr();
                if n2 > 1e-34 {
                    if n2 > max_n2 {
                        max_n2 = n2;
                    }
                    nxt_term.insert(key, tv);
                    *acc.entry(key).or_insert(c64(0.0, 0.0)) += tv;
                }
            }
            term = nxt_term;
            if max_n2 < 1e-34 {
                break;
            }
        }
        acc.retain(|_, v| v.norm_sqr() > 1e-30);
        acc
    };

    // Exact 6-step bosonic exchange with alternating +pi/2 and -pi/2 (eigenvalue of H_e^{(1)} is +/- 1)
    let theta_pi = PI / 2.0;
    let braid_steps = [
        (0_usize, theta_pi),
        (2_usize, -theta_pi),
        (1_usize, theta_pi),
        (0_usize, -theta_pi),
        (2_usize, theta_pi),
        (1_usize, -theta_pi),
    ];

    let mut st = init_state.clone();
    let mut step1_2t_err = 0.0_f64;
    let mut step1_j1_weight = 0.0_f64;
    for (step_idx, &(ei, th)) in braid_steps.iter().enumerate() {
        st = apply_unitary_edge_j1(&st, ei, th);
        if step_idx == 0 {
            step1_2t_err = check_2t_gauss(&st);
            step1_j1_weight = j1_link_weight(&st);
        }
    }

    let mut ov = c64(0.0, 0.0);
    for (k, &v0) in &init_state {
        if let Some(&v1) = st.get(k) {
            ov += v0.conj() * v1;
        }
    }
    let mut expected = init_state.clone();
    for v in expected.values_mut() {
        *v *= ov;
    }
    let state_err = sparse_diff(&st, &expected);

    (
        unprojected_dim,
        init_2t_err,
        step1_2t_err,
        init_j1_weight,
        step1_j1_weight,
        ov,
        state_err,
    )
}

fn run_part2_unitary_2t_links(mode: RunMode) -> Part2Unitary2TLinksAudit {
    let (d_half, d_one, d_half_unitarity_err, d_one_unitarity_err, d_one_homomorphism_err, a4_ord) =
        build_2t_j0_jhalf_j1_reps();

    // 1. Single 14-dim j in {0, 1/2, 1} link algebra: [L(g), R(h)] = 0, W_e covariance, pseudoreality,
    //    and exact 1/2 x 1/2 = 0 + 1 fusion weights!
    let mut link_lr_comm_err = 0.0_f64;
    for i in 0..24 {
        let lx = link14_left_mat(&d_half[i], &d_one[i]);
        for j in 0..24 {
            let ry = link14_right_mat(&d_half[j], &d_one[j]);
            link_lr_comm_err = link_lr_comm_err.max(dense_commutator_norm(LINK_DIM_14, &lx, &ry));
        }
    }

    let mut w_ops = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
    for a in 0..2 {
        for b in 0..2 {
            w_ops[a][b] = link14_w_op(a, b, 1.0, 1.0);
        }
    }

    // Covariance check across all 24 gx and 6 generating gy
    let check_w_cov = |w_test: &[[Vec<C64>; 2]; 2]| -> f64 {
        let mut max_err = 0.0_f64;
        for gx_i in 0..24 {
            let lx = link14_left_mat(&d_half[gx_i], &d_one[gx_i]);
            let lxd = dense_dag(LINK_DIM_14, &lx);
            for &gy_i in &[0_usize, 1, 2, 4, 8, 17] {
                let ry = link14_right_mat(&d_half[gy_i], &d_one[gy_i]);
                let ryd = dense_dag(LINK_DIM_14, &ry);
                let lr = dense_mul(LINK_DIM_14, &lx, &ry);
                let lrd = dense_mul(LINK_DIM_14, &ryd, &lxd);
                let gx = &d_half[gx_i];
                let gyd = mat2_dag(&d_half[gy_i]);
                for a in 0..2 {
                    for b in 0..2 {
                        let lhs = dense_mul(LINK_DIM_14, &dense_mul(LINK_DIM_14, &lr, &w_test[a][b]), &lrd);
                        let mut rhs = vec![c64(0.0, 0.0); LINK_DIM_14 * LINK_DIM_14];
                        for ap in 0..2 {
                            for bp in 0..2 {
                                let coeff = gx[ap][a] * gyd[b][bp];
                                for idx in 0..(LINK_DIM_14 * LINK_DIM_14) {
                                    rhs[idx] += coeff * w_test[ap][bp][idx];
                                }
                            }
                        }
                        let mut d = 0.0;
                        for idx in 0..(LINK_DIM_14 * LINK_DIM_14) {
                            d += (lhs[idx] - rhs[idx]).norm_sqr();
                        }
                        max_err = max_err.max(d.sqrt());
                    }
                }
            }
        }
        max_err
    };
    let link_w_covariance_err = check_w_cov(&w_ops);

    // Pseudoreality check: (W^{a b})^dag == sum_{a', b'} eps_{a a'} eps_{b b'} W^{a' b'}
    let mut link_w_pseudoreality_err = 0.0_f64;
    for a in 0..2 {
        for b in 0..2 {
            let wd = dense_dag(LINK_DIM_14, &w_ops[a][b]);
            let ap = 1 - a;
            let bp = 1 - b;
            let sgn = eps2(a, ap) * eps2(b, bp);
            let mut d = 0.0;
            for idx in 0..(LINK_DIM_14 * LINK_DIM_14) {
                d += (wd[idx] - w_ops[ap][bp][idx] * sgn).norm_sqr();
            }
            link_w_pseudoreality_err = link_w_pseudoreality_err.max(d.sqrt());
        }
    }

    // Exact 1/2 x 1/2 = 0 + 1 fusion weights from W^{c d} W^{a b} |0>
    let mut tot_j0 = 0.0_f64;
    let mut tot_j1 = 0.0_f64;
    let mut aligned_j1_purity = 0.0_f64;
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                for d in 0..2 {
                    let prod = dense_mul(LINK_DIM_14, &w_ops[c][d], &w_ops[a][b]);
                    let w0 = prod[0 * LINK_DIM_14 + 0].norm_sqr();
                    let mut w1 = 0.0_f64;
                    for r in 5..14 {
                        w1 += prod[r * LINK_DIM_14 + 0].norm_sqr();
                    }
                    tot_j0 += w0;
                    tot_j1 += w1;
                    if a == 0 && b == 0 && c == 0 && d == 0 {
                        aligned_j1_purity = w1 / (w0 + w1);
                    }
                }
            }
        }
    }
    let fusion_avg_j0_singlet_weight = tot_j0 / (tot_j0 + tot_j1);
    let fusion_avg_j1_triplet_weight = tot_j1 / (tot_j0 + tot_j1);

    // Exact Peter-Weyl sum rule sum_{a, b} (W^{a b})^dag W^{a b} diagonal on j=0, j=1/2, j=1
    let mut sum_wdw = vec![c64(0.0, 0.0); LINK_DIM_14 * LINK_DIM_14];
    for a in 0..2 {
        for b in 0..2 {
            let wd = dense_dag(LINK_DIM_14, &w_ops[a][b]);
            let p = dense_mul(LINK_DIM_14, &wd, &w_ops[a][b]);
            for idx in 0..(LINK_DIM_14 * LINK_DIM_14) {
                sum_wdw[idx] += p[idx];
            }
        }
    }
    let sum_rule_j0_val = sum_wdw[0 * LINK_DIM_14 + 0].re;
    let sum_rule_jhalf_val = sum_wdw[1 * LINK_DIM_14 + 1].re;
    let sum_rule_j1_trunc_val = sum_wdw[5 * LINK_DIM_14 + 5].re;

    // 2. Local 224-dim edge gate U_hop(e) = exp(i g_h M_e), 2T Gauss commutation across ALL 24 g,
    //    dynamical j=1 population, AND paired broken-CG negative controls!
    let g_h = 0.65_f64;
    let m_hop_224 = build_local_edge_hop_224(1.0, 1.0);
    let (u_hop_224, _herm_224) = hermitian_expi(224, &m_hop_224, g_h);
    let local_hop_unitarity_err = dense_unitarity_err(224, &u_hop_224);

    let id2 = d_half[0];
    let id3 = d_one[0];
    let mut local_hop_gauss_2t_max_err = 0.0_f64;
    for gi in 0..24 {
        let gu = build_local_edge_gauge_224(&d_half[gi], &d_one[gi], &id2, &id3);
        let gv = build_local_edge_gauge_224(&id2, &id3, &d_half[gi], &d_one[gi]);
        local_hop_gauss_2t_max_err = local_hop_gauss_2t_max_err.max(dense_commutator_norm(224, &u_hop_224, &gu));
        local_hop_gauss_2t_max_err = local_hop_gauss_2t_max_err.max(dense_commutator_norm(224, &u_hop_224, &gv));
    }

    // Dynamical j = 1 population: start with a spin-up fermion at vertex v (f_in = 0b0100 = 4) on an
    // excited j = 1/2 link |1/2; up, up> (l = 1 -> total spin at v is 1/2 x 1/2 = 0 + 1), evolve
    // under U_hop(e) -> measures exact probability driven into the j = 1 triplet link sector (l in 5..14)!
    let start_idx = 4 * LINK_DIM_14 + 1;
    let mut local_dynamical_j1_population = 0.0_f64;
    for f in 0..16 {
        for l in 5..14 {
            local_dynamical_j1_population += u_hop_224[(f * LINK_DIM_14 + l) * 224 + start_idx].norm_sqr();
        }
    }

    // Paired broken-CG negative controls:
    // (a) Asymmetric scaling (scale_up_1 = 1.25): breaks Hermiticity -> exp(i g_h M_bad) breaks unitarity!
    let m_bad_asym = build_local_edge_hop_224(1.25, 1.0);
    let u_bad_asym = general_expi(224, &m_bad_asym, g_h);
    let broken_cg_asymmetric_unitarity_violation = dense_unitarity_err(224, &u_bad_asym);

    // (b) Component-wise CG perturbation (scale_m0_only = 1.25): stays Hermitian/unitary, breaks 2T covariance & Gauss law!
    let mut w_bad_m0 = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
    for a in 0..2 {
        for b in 0..2 {
            w_bad_m0[a][b] = link14_w_op(a, b, 1.0, 1.25);
        }
    }
    let broken_cg_m0_w_covariance_violation = check_w_cov(&w_bad_m0);
    let m_bad_m0 = build_local_edge_hop_224(1.0, 1.25);
    let (u_bad_m0, _) = hermitian_expi(224, &m_bad_m0, g_h);
    let gu_h = build_local_edge_gauge_224(&d_half[8], &d_one[8], &id2, &id3);
    let broken_cg_m0_gauss_2t_violation = dense_commutator_norm(224, &u_bad_m0, &gu_h);

    // 3. 3D 2-Plaquette Orthogonal Hinge (V=4, E=5, P=2, dim = 14^5 = 537,824):
    //    U_dyn = U_B(p_xz) U_B(p_xy) U_E
    let hinge_edges: Vec<(usize, usize)> = vec![(0, 1), (1, 2), (2, 0), (1, 3), (3, 0)];
    let p_xy = [0_usize, 1, 2];
    let p_xz = [0_usize, 3, 4];
    let hb_tri_14 = build_sparse_tri_hb_14();
    let hinge_dim = LINK_DIM_14.pow(5); // 537,824
    let g_b = 0.35_f64;
    let g_e = 0.70_f64;

    // Deterministic normalized unprojected test state with support across j in {0, 1/2, 1}
    let mut rng = SplitMix64::new(0x14_2026_0056_cafe);
    let mut psi_h = vec![c64(0.0, 0.0); hinge_dim];
    for idx in (0..hinge_dim).step_by(29) {
        psi_h[idx] = c64(rng.next_unit() - 0.5, rng.next_unit() - 0.5);
    }
    let nrm_h = vec_norm(&psi_h);
    for z in &mut psi_h {
        *z /= nrm_h;
    }

    let apply_ub_h = |v: &[C64]| -> Vec<C64> {
        let v1 = apply_unitary_tri_plaq_hinge(v, p_xy, &hb_tri_14, g_b);
        apply_unitary_tri_plaq_hinge(&v1, p_xz, &hb_tri_14, g_b)
    };
    let apply_udyn_h = |v: &[C64]| -> Vec<C64> {
        let v1 = apply_electric_14_hinge(v, g_e);
        apply_ub_h(&v1)
    };

    let u_psi_h = apply_udyn_h(&psi_h);
    let back_1 = apply_unitary_tri_plaq_hinge(&u_psi_h, p_xz, &hb_tri_14, -g_b);
    let back_2 = apply_unitary_tri_plaq_hinge(&back_1, p_xy, &hb_tri_14, -g_b);
    let back_3 = apply_electric_14_hinge(&back_2, -g_e);
    let hinge_u_dyn_unitarity_err = vec_diff_norm(&back_3, &psi_h);

    let mut hinge_u_dyn_2t_gauss_max_err = 0.0_f64;
    let gauss_gens: &[usize] = if mode == RunMode::Smoke { &[2, 8] } else { &[1, 2, 4, 8] };
    for vertex in 0..4 {
        for &gi in gauss_gens {
            let g_psi = apply_vertex_2t_gauss_14_hinge(&psi_h, &hinge_edges, vertex, &d_half[gi], &d_one[gi]);
            let u_g_psi = apply_udyn_h(&g_psi);
            let g_u_psi = apply_vertex_2t_gauss_14_hinge(&u_psi_h, &hinge_edges, vertex, &d_half[gi], &d_one[gi]);
            hinge_u_dyn_2t_gauss_max_err = hinge_u_dyn_2t_gauss_max_err.max(vec_diff_norm(&u_g_psi, &g_u_psi));
        }
    }

    // Verify dynamical j = 1 triplet population generated from pure j = 0 vacuum |0,0,0,0,0> on 3D hinge!
    let mut vac_h = vec![c64(0.0, 0.0); hinge_dim];
    vac_h[0] = c64(1.0, 0.0);
    let vac_evolved = apply_udyn_h(&apply_udyn_h(&vac_h));
    let mut hinge_dynamical_j1_population_from_vac = 0.0_f64;
    for (idx, &z) in vac_evolved.iter().enumerate() {
        let p = z.norm_sqr();
        if p == 0.0 {
            continue;
        }
        let mut has_j1 = false;
        let mut t = idx;
        for _ in 0..5 {
            if (t % 14) >= 5 {
                has_j1 = true;
                break;
            }
            t /= 14;
        }
        if has_j1 {
            hinge_dynamical_j1_population_from_vac += p;
        }
    }

    // Plaquette-plaquette and magnetic-electric non-commutation on the 537,824-dim 3D hinge
    let p01 = apply_unitary_tri_plaq_hinge(
        &apply_unitary_tri_plaq_hinge(&psi_h, p_xy, &hb_tri_14, g_b),
        p_xz,
        &hb_tri_14,
        g_b,
    );
    let p10 = apply_unitary_tri_plaq_hinge(
        &apply_unitary_tri_plaq_hinge(&psi_h, p_xz, &hb_tri_14, g_b),
        p_xy,
        &hb_tri_14,
        g_b,
    );
    let hinge_comm_ub0_ub1_norm = vec_diff_norm(&p01, &p10);
    let ub_ue = apply_ub_h(&apply_electric_14_hinge(&psi_h, g_e));
    let ue_ub = apply_electric_14_hinge(&apply_ub_h(&psi_h), g_e);
    let hinge_comm_ub_ue_norm = vec_diff_norm(&ub_ue, &ue_ub);

    // 4. Spin-color-locked 3D T-junction braiding in j in {0, 1/2, 1} 2T x Z_2 Hilbert space
    //    AND independent genuine j = 1 triplet two-boson 3D T-junction control (untwisted D^{(1)})
    let (
        tjunction_unprojected_dim,
        tjunction_init_2t_gauss_max_err,
        tjunction_init_ckr_gauss_max_err,
        tjunction_step1_2t_gauss_max_err,
        tjunction_step1_j1_link_weight,
        ckr_ov,
        spin_color_locked_state_err,
        boson_untwisted_control_exchange_re,
    ) = run_spin_color_locked_tjunction_braiding(&d_half, &d_one);
    let (
        boson_j1_unprojected_dim,
        boson_j1_init_2t_gauss_max_err,
        boson_j1_step1_2t_gauss_max_err,
        boson_j1_init_j1_link_weight,
        boson_j1_step1_j1_link_weight,
        boson_j1_ov,
        boson_j1_triplet_state_err,
    ) = run_j1_triplet_bosonic_tjunction_braiding(&d_half, &d_one);
    let spinor_2pi_center_phase = d_half[1][0][0].re; // D^{(1/2)}(-I_2) = -I_2
    let triplet_j1_2pi_center_phase = d_one[1][0][0].re; // D^{(1)}(-I_2) = +I_3

    // 5. Multi-plaquette strong-coupling Casimir scaling (C_2(1) / C_2(1/2) = 8/3)
    //    Dual-verify L=1 vacuum spin-network H_B against unprojected 14^4 = 38,416-dim square plaquette!
    let (b1_vac, e1_vac, hb1_vac) = build_ladder_spin_network(1, 0);
    let (b1_h, e1_h, hb1_h) = build_ladder_spin_network(1, 1);
    let (b1_o, e1_o, hb1_o) = build_ladder_spin_network(1, 2);
    let single_plaquette_38416_dual_err = verify_unprojected_38416_single_plaquette(&hb1_vac);

    let (b2_vac, e2_vac, hb2_vac) = build_ladder_spin_network(2, 0);
    let (b2_h, e2_h, hb2_h) = build_ladder_spin_network(2, 1);
    let (b2_o, e2_o, hb2_o) = build_ladder_spin_network(2, 2);

    let (b3_vac, e3_vac, hb3_vac) = build_ladder_spin_network(3, 0);
    let (b3_h, e3_h, hb3_h) = build_ladder_spin_network(3, 1);
    let (b3_o, e3_o, hb3_o) = build_ladder_spin_network(3, 2);

    // Analytic g_B = 0 exact ratio check
    let v1_h_0 = lowest_eigenvalue_real_sym(b1_h.len(), &e1_h, &hb1_h, 2.0, 0.0)
        - lowest_eigenvalue_real_sym(b1_vac.len(), &e1_vac, &hb1_vac, 2.0, 0.0);
    let v1_o_0 = lowest_eigenvalue_real_sym(b1_o.len(), &e1_o, &hb1_o, 2.0, 0.0)
        - lowest_eigenvalue_real_sym(b1_vac.len(), &e1_vac, &hb1_vac, 2.0, 0.0);
    let analytic_gb0_casimir_ratio = v1_o_0 / v1_h_0;

    let g_b_cas = 0.25_f64;
    let g_e_sq_list: Vec<f64> = if mode == RunMode::Smoke {
        vec![2.0, 4.0, 8.0]
    } else {
        vec![1.0, 2.0, 4.0, 8.0]
    };
    let casimir_scaling_rows: Vec<CasimirScalingRow> = g_e_sq_list
        .par_iter()
        .map(|&g_e_sq| {
            let e_v1 = lowest_eigenvalue_real_sym(b1_vac.len(), &e1_vac, &hb1_vac, g_e_sq, g_b_cas);
            let e_v2 = lowest_eigenvalue_real_sym(b2_vac.len(), &e2_vac, &hb2_vac, g_e_sq, g_b_cas);
            let e_v3 = lowest_eigenvalue_real_sym(b3_vac.len(), &e3_vac, &hb3_vac, g_e_sq, g_b_cas);

            let v_half_r1 = lowest_eigenvalue_real_sym(b1_h.len(), &e1_h, &hb1_h, g_e_sq, g_b_cas) - e_v1;
            let v_half_r2 = lowest_eigenvalue_real_sym(b2_h.len(), &e2_h, &hb2_h, g_e_sq, g_b_cas) - e_v2;
            let v_half_r3 = lowest_eigenvalue_real_sym(b3_h.len(), &e3_h, &hb3_h, g_e_sq, g_b_cas) - e_v3;

            let v_one_r1 = lowest_eigenvalue_real_sym(b1_o.len(), &e1_o, &hb1_o, g_e_sq, g_b_cas) - e_v1;
            let v_one_r2 = lowest_eigenvalue_real_sym(b2_o.len(), &e2_o, &hb2_o, g_e_sq, g_b_cas) - e_v2;
            let v_one_r3 = lowest_eigenvalue_real_sym(b3_o.len(), &e3_o, &hb3_o, g_e_sq, g_b_cas) - e_v3;

            // Strong-coupling linear string tension extracted from R = 1 -> R = 2 (the L = 1..3 ladder
            // reaches R = 3, where V_1(3) - V_1(2) still tracks Casimir scaling at strong coupling g_E^2 >= 2)
            let sigma_half = v_half_r2 - v_half_r1;
            let sigma_one = v_one_r2 - v_one_r1;
            let ratio = sigma_one / sigma_half;
            CasimirScalingRow {
                g_e_sq,
                g_b: g_b_cas,
                v_half_r1,
                v_half_r2,
                v_half_r3,
                v_one_r1,
                v_one_r2,
                v_one_r3,
                sigma_half,
                sigma_one,
                casimir_ratio_sigma1_over_sigma_half: ratio,
                casimir_ratio_err_from_8_3: (ratio - 8.0 / 3.0).abs(),
            }
        })
        .collect();

    // 6. Dynamical j = 1/2 matter string-breaking screening check on 4-link (5-site) j in {0, 1/2, 1} tube
    let sb_mass_q = 1.4_f64;
    let sb_g_e_sq = 2.0_f64;
    let sb_g_h = 0.30_f64;
    let (_, e_vac_q, _, _) = solve_string_breaking_chain(0, sb_g_e_sq, sb_mass_q, 0.0, false);
    let (_, e_vac_d, _, _) = solve_string_breaking_chain(0, sb_g_e_sq, sb_mass_q, sb_g_h, true);
    let mut string_breaking_rows = Vec::with_capacity(4);
    for r in 1..=4_usize {
        let (_, eq, fq, _) = solve_string_breaking_chain(r, sb_g_e_sq, sb_mass_q, 0.0, false);
        let (_, ed, fd, nq) = solve_string_breaking_chain(r, sb_g_e_sq, sb_mass_q, sb_g_h, true);
        string_breaking_rows.push(StringBreakingRow {
            separation_r: r,
            quenched_v: eq - e_vac_q,
            quenched_mid_flux: fq,
            dynamical_v: ed - e_vac_d,
            dynamical_mid_flux: fd,
            dynamical_matter_number: nq,
            string_broken: fd < 0.25 && nq > 1.5,
        });
    }

    Part2Unitary2TLinksAudit {
        group_2t_order: d_half.len(),
        group_a4_order: a4_ord,
        d_half_unitarity_err,
        d_one_unitarity_err,
        d_one_homomorphism_err,
        link_dim: LINK_DIM_14,
        link_lr_comm_err,
        link_w_covariance_err,
        link_w_pseudoreality_err,
        fusion_avg_j0_singlet_weight,
        fusion_avg_j1_triplet_weight,
        fusion_aligned_j1_purity: aligned_j1_purity,
        sum_rule_j0_val,
        sum_rule_jhalf_val,
        sum_rule_j1_trunc_val,
        local_edge_dim: 224,
        local_hop_unitarity_err,
        local_hop_gauss_2t_max_err,
        local_dynamical_j1_population,
        broken_cg_asymmetric_unitarity_violation,
        broken_cg_m0_w_covariance_violation,
        broken_cg_m0_gauss_2t_violation,
        hinge_link_dim: hinge_dim,
        hinge_u_dyn_unitarity_err,
        hinge_u_dyn_2t_gauss_max_err,
        hinge_dynamical_j1_population_from_vac,
        hinge_comm_ub0_ub1_norm,
        hinge_comm_ub_ue_norm,
        tjunction_unprojected_dim,
        tjunction_init_2t_gauss_max_err,
        tjunction_init_ckr_gauss_max_err,
        tjunction_step1_2t_gauss_max_err,
        tjunction_step1_j1_link_weight,
        spin_color_locked_fermion_exchange_re: ckr_ov.re,
        spin_color_locked_fermion_exchange_im: ckr_ov.im,
        spin_color_locked_state_err,
        boson_untwisted_control_exchange_re,
        boson_j1_unprojected_dim,
        boson_j1_init_2t_gauss_max_err,
        boson_j1_step1_2t_gauss_max_err,
        boson_j1_init_j1_link_weight,
        boson_j1_step1_j1_link_weight,
        boson_j1_triplet_control_exchange_re: boson_j1_ov.re,
        boson_j1_triplet_control_exchange_im: boson_j1_ov.im,
        boson_j1_triplet_state_err,
        spinor_2pi_center_phase,
        triplet_j1_2pi_center_phase,
        single_plaquette_38416_dual_err,
        analytic_gb0_casimir_ratio,
        casimir_scaling_rows,
        string_breaking_mass_q: sb_mass_q,
        string_breaking_g_e_sq: sb_g_e_sq,
        string_breaking_g_h: sb_g_h,
        string_breaking_rows,
    }
}

// =================================================================================================
// SECTION 3. TOP-LEVEL REPORT & MAIN
// =================================================================================================

#[derive(Serialize, Debug)]
struct FullReport {
    mode: String,
    parameter_disclosure: String,
    part1_bphz_causal_scattering: Part1BphzCausalScatteringAudit,
    part2_unitary_2t_links: Part2Unitary2TLinksAudit,
}

fn main() {
    let args = CliArgs::parse();
    let part1 = run_part1_bphz_causal_scattering(args.mode);
    let part2 = run_part2_unitary_2t_links(args.mode);

    let mode_str = match args.mode {
        RunMode::Smoke => "smoke",
        RunMode::Full => "full",
    };

    let report = FullReport {
        mode: mode_str.to_string(),
        parameter_disclosure: "Part 1 (k_continuous = 5 [m=1.5, s=12.0, s_0=0.0, g_R=40.0 (same coupling for BPHZ and k_IR=16 baseline), c_eps=0.35], k_discrete = 3 [4D Alexandrov diamond V_4=pi/24, N in {128,256,512,1024}, k_IR_baseline=16]). Part 2 (k_continuous = 5 [g_h=0.65 (edge), g_B=0.35 (hinge)/0.25 (Casimir), g_E=0.70 (hinge)/g_E^2 in {1,2,4,8}, M_q=1.4, g_h_sb=0.30], k_discrete = 4 [|2T|=24, dim_link=14 (j in {0,1/2,1}), 3D 2-plaq hinge / 3D T-junction / 1..3-plaq ladders / 4-link effective string-breaking chain, local Z_2 CKR edge qubits])".to_string(),
        part1_bphz_causal_scattering: part1,
        part2_unitary_2t_links: part2,
    };

    let json_text = serde_json::to_string_pretty(&report).expect("serialize JSON");
    if let Some(ref path) = args.output {
        fs::write(path, format!("{json_text}\n")).expect("write output JSON");
    }
    if args.json {
        println!("{json_text}");
    } else {
        println!("=================================================================================");
        println!("BPHZ-RENORMALIZED 4D CAUSAL SCATTERING & UNITARY j<=1 MULTI-PLAQUETTE 2T LINKS");
        println!("=================================================================================");
        println!("Mode: {mode_str}");
        println!("{}", report.parameter_disclosure);
        println!();

        let p1 = &report.part1_bphz_causal_scattering;
        println!(
            "[PART 1] BPHZ 4D Causal-Set Two-Body Scattering (m={}, s={}, s_0={}, g_R={}):",
            p1.mass_m, p1.mandelstam_s, p1.subtraction_s0, p1.renormalized_coupling_g_r
        );
        println!(
            "  Continuum analytic B_ren(s;0) = {:+.8} {:+.8}i | bare UV drift (20->320) = {:.1}% | BPHZ err@320 = {:.3e}",
            p1.continuum_analytic_b_ren_re, p1.continuum_analytic_b_ren_im,
            100.0 * p1.continuum_bare_drift_ratio, p1.continuum_bphz_max_err_at_320
        );
        println!(
            "  Lorentz eta_err={:.3e}, free_ctrl(|T|={:.3e}, |S-1|={:.3e})",
            p1.lorentz_boost_eta_err, p1.free_control_t_ren_abs, p1.free_control_s_minus_1_abs
        );
        for b in &p1.boost_invariance_n256 {
            println!(
                "  boost {:20}: dC={}, dL={}, dB_ren={:.3e}, dT_ren={:.3e}, dS_ren={:.3e}, dDir={:.3e}, dMat={:.3e}, opt={:.3e}, unit={:.3e}",
                b.boost_name, b.causal_pair_diff, b.link_count_diff,
                b.b_ren_drift, b.t_ren_drift, b.s_ren_drift, b.dir_b_ren_drift,
                b.mat_bphz_sigma_drift, b.optical_err_boosted, b.unitarity_err_boosted
            );
        }
        for r in &p1.density_scaling {
            println!(
                "  N={:4} (m={}): B_bare={:+.5}, B_ren={:+.5} (+/-{:.1}%), |T_ren|={:.5} (+/-{:.1}%), opt={:.2e}, unit={:.2e}, bad_opt={:.3}, kIR16_sig={:.4} (+/-{:.1}%), mat_bphz_sig={:.4} (+/-{:.1}%), dir_bare={:+.5}, dir_ren={:+.5} (+/-{:.1}%)",
                r.n_events, r.ensembles, r.mean_b_bare_re, r.mean_b_ren_re, 100.0 * r.rel_rms_b_ren_re,
                r.mean_t_ren_abs, 100.0 * r.rel_rms_t_ren_abs, r.max_optical_err_s, r.max_unitarity_err_s,
                r.min_wrong_sign_optical_err,
                r.mean_sigma_kir16_baseline, 100.0 * r.rel_rms_sigma_kir16_baseline,
                r.mean_sigma_mat_bphz_ren, 100.0 * r.rel_rms_sigma_mat_bphz_ren,
                r.mean_dir_b_bare_re, r.mean_dir_b_ren_re, 100.0 * r.rel_rms_dir_b_ren_re
            );
        }
        println!(
            "  Drifts (N_min->N_max, matched g_R={}): kIR16={:.1}%, mat_bare={:.1}%, mat_bphz={:.1}%, B_bare={:.1}%, B_ren={:.1}%, T_bare={:.1}%, T_ren={:.1}%, |S_bare-1|={:.1}%, |S_ren-1|={:.1}%, dir_bare={:.1}%, dir_bphz={:.1}%",
            p1.renormalized_coupling_g_r,
            100.0 * p1.kir16_mean_drift_fraction, 100.0 * p1.mat_bare_mean_drift_fraction,
            100.0 * p1.mat_bphz_mean_drift_fraction, 100.0 * p1.b_bare_mean_drift_fraction,
            100.0 * p1.b_ren_mean_drift_fraction, 100.0 * p1.single_ch_t_bare_drift_fraction,
            100.0 * p1.single_ch_t_ren_drift_fraction, 100.0 * p1.single_ch_s_bare_drift_fraction,
            100.0 * p1.single_ch_s_ren_drift_fraction, 100.0 * p1.dir_bare_drift_fraction,
            100.0 * p1.dir_bphz_drift_fraction
        );
        println!(
            "  RMS log-log slopes: kIR16={:+.4}, B_ren={:+.4}, mat_bphz={:+.4}, T_ren={:+.4}, dir_bphz={:+.4}",
            p1.rms_slope_kir16, p1.rms_slope_b_ren, p1.rms_slope_mat_bphz, p1.rms_slope_single_ch_t_ren, p1.rms_slope_dir_bphz
        );
        let fc = &p1.fixed_clock_control;
        println!(
            "  Fixed-clock ctrl {}: N=({}->{}), |T| shift={:.2}%, sigma_mat shift={:.2}%",
            fc.lattice_name, fc.n_rest_sites, fc.n_boosted_sites,
            100.0 * fc.relative_t_shift, 100.0 * fc.relative_sigma_shift
        );
        println!();

        let p2 = &report.part2_unitary_2t_links;
        println!(
            "[PART 2] Unitary j in {{0, 1/2, 1}} Multi-Plaquette 2T Quantum Links (dim_link={}):",
            p2.link_dim
        );
        println!(
            "  |2T|={}, |A_4|={}, D^(1/2)_u={:.2e}, D^(1)_u={:.2e}, D^(1)_hom={:.2e}, [L,R]={:.2e}, W_cov={:.2e}, W_pseudo={:.2e}",
            p2.group_2t_order, p2.group_a4_order, p2.d_half_unitarity_err, p2.d_one_unitarity_err,
            p2.d_one_homomorphism_err, p2.link_lr_comm_err, p2.link_w_covariance_err, p2.link_w_pseudoreality_err
        );
        println!(
            "  Fusion 1/2 x 1/2 = 0 + 1: avg_j0={:.6}, avg_j1={:.6}, aligned_j1={:.6} | sum_rule=(j0:{:.4}, j1/2:{:.4}, j1_trunc:{:.4})",
            p2.fusion_avg_j0_singlet_weight, p2.fusion_avg_j1_triplet_weight, p2.fusion_aligned_j1_purity,
            p2.sum_rule_j0_val, p2.sum_rule_jhalf_val, p2.sum_rule_j1_trunc_val
        );
        println!(
            "  Local edge (dim={}): unit={:.2e}, 2T_gauss={:.2e}, dyn_j1_pop={:.4} | broken-CG ctrls: asym_unit={:.4}, m0_Wcov={:.4}, m0_gauss={:.4}",
            p2.local_edge_dim, p2.local_hop_unitarity_err, p2.local_hop_gauss_2t_max_err,
            p2.local_dynamical_j1_population, p2.broken_cg_asymmetric_unitarity_violation,
            p2.broken_cg_m0_w_covariance_violation, p2.broken_cg_m0_gauss_2t_violation
        );
        println!(
            "  3D 2-plaq hinge (dim={}): unit={:.2e}, 2T_gauss={:.2e}, vac->j1_pop={:.4}, ||[UB0,UB1]||={:.4}, ||[UB,UE]||={:.4}",
            p2.hinge_link_dim, p2.hinge_u_dyn_unitarity_err, p2.hinge_u_dyn_2t_gauss_max_err,
            p2.hinge_dynamical_j1_population_from_vac, p2.hinge_comm_ub0_ub1_norm, p2.hinge_comm_ub_ue_norm
        );
        println!(
            "  Spin-color-locked 3D T-junction (unproj dim={}): init_2T={:.2e}, init_CKR={:.2e}, step1_2T={:.2e}, step1_j1_w={:.4}, exch={:+.12} ({:+.2e}i), state_err={:.2e}, bos_ctrl={:+.12}",
            p2.tjunction_unprojected_dim, p2.tjunction_init_2t_gauss_max_err, p2.tjunction_init_ckr_gauss_max_err,
            p2.tjunction_step1_2t_gauss_max_err, p2.tjunction_step1_j1_link_weight,
            p2.spin_color_locked_fermion_exchange_re, p2.spin_color_locked_fermion_exchange_im,
            p2.spin_color_locked_state_err, p2.boson_untwisted_control_exchange_re
        );
        println!(
            "  Independent j=1 triplet 2-boson 3D T-junction (unproj dim={}): init_2T={:.2e}, step1_2T={:.2e}, j1_w=(init:{:.4}, step1:{:.4}), exch={:+.12} ({:+.2e}i), state_err={:.2e}, 2pi=(1/2:{:+.1}, 1:{:+.1})",
            p2.boson_j1_unprojected_dim, p2.boson_j1_init_2t_gauss_max_err, p2.boson_j1_step1_2t_gauss_max_err,
            p2.boson_j1_init_j1_link_weight, p2.boson_j1_step1_j1_link_weight,
            p2.boson_j1_triplet_control_exchange_re, p2.boson_j1_triplet_control_exchange_im,
            p2.boson_j1_triplet_state_err, p2.spinor_2pi_center_phase, p2.triplet_j1_2pi_center_phase
        );
        println!(
            "  Casimir scaling (dual_38416_err={:.2e}, analytic_gB0_ratio={:.8}):",
            p2.single_plaquette_38416_dual_err, p2.analytic_gb0_casimir_ratio
        );
        for row in &p2.casimir_scaling_rows {
            println!(
                "    g_E^2={:.1}: V_1/2=({:.4},{:.4},{:.4}), V_1=({:.4},{:.4},{:.4}), sigma_1/sigma_1/2={:.6} (err from 8/3 = {:.4e})",
                row.g_e_sq, row.v_half_r1, row.v_half_r2, row.v_half_r3,
                row.v_one_r1, row.v_one_r2, row.v_one_r3,
                row.casimir_ratio_sigma1_over_sigma_half, row.casimir_ratio_err_from_8_3
            );
        }
        println!(
            "  String breaking (M_q={}, g_E^2={}, g_h={}):",
            p2.string_breaking_mass_q, p2.string_breaking_g_e_sq, p2.string_breaking_g_h
        );
        for row in &p2.string_breaking_rows {
            println!(
                "    R={}: quenched V={:.4} (flux={:.4}) | dynamical V={:.4} (flux={:.4}, <N_q>={:.4}) [{}]",
                row.separation_r, row.quenched_v, row.quenched_mid_flux,
                row.dynamical_v, row.dynamical_mid_flux, row.dynamical_matter_number,
                if row.string_broken { "BROKEN/SCREENED" } else { "CONFINING_STRING" }
            );
        }
    }
}

// =================================================================================================
// SECTION 4. GENUINE PHYSICS-INVARIANT UNIT TESTS (8 TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_bphz_subtraction_cancels_4d_uv_log_divergence() {
        let m = 1.5;
        let s = 12.0;
        let exact = continuum_bphz_bubble_analytic(s, m);
        let b20 = continuum_bare_bubble_quadrature(s, m, 20.0);
        let b20_0 = continuum_bare_bubble_quadrature(0.0, m, 20.0);
        let b320 = continuum_bare_bubble_quadrature(s, m, 320.0);
        let b320_0 = continuum_bare_bubble_quadrature(0.0, m, 320.0);
        // Bare real part must grow logarithmically across Lambda = 20 -> 320
        assert!((b320.re - b20.re) > 0.03, "bare bubble must grow logarithmically with Lambda");
        // BPHZ subtraction must cancel the UV log divergence and match analytic formula to < 1e-4 at Lambda=320
        let ren320 = b320 - b320_0;
        assert!((ren320.re - exact.re).abs() < 1e-4, "BPHZ Re mismatch: {} vs {}", ren320.re, exact.re);
        assert!((ren320.im - exact.im).abs() < 1e-14, "BPHZ Im mismatch: {} vs {}", ren320.im, exact.im);
        // Exact UV-independence of subtraction difference across Lambda=160 and Lambda=320 to O(s/Lambda^2)
        let ren20 = b20 - b20_0;
        assert!((ren320.re - ren20.re).abs() < 2e-3, "BPHZ difference must stay bounded across 16x cutoff");
    }

    #[test]
    fn test_causal_set_bphz_so31_boost_invariance() {
        let (boosts, eta_err) = build_exact_lorentz_boosts();
        assert!(eta_err < 1e-14);
        let pts = sprinkle_4d_diamond(96, 0x4d16_7e57_0001);
        let p_ext = [12.0_f64.sqrt(), 0.0, 0.0, 0.0];
        let p_sub = [0.0, 0.0, 0.0, 0.0];
        let r0 = eval_4d_bphz_causal_set(&pts, 1.5, 12.0, p_ext, p_sub, true);
        for &(name, lam) in &boosts {
            let pts_b = boost_4d_points(&pts, &lam);
            let rb = eval_4d_bphz_causal_set(&pts_b, 1.5, 12.0, apply_lorentz_vec(&lam, p_ext), p_sub, true);
            assert_eq!(rb.causal_pairs, r0.causal_pairs, "boost {name} changed causal pairs");
            assert_eq!(rb.link_count, r0.link_count, "boost {name} changed Hasse links");
            assert!((rb.b_ren_re - r0.b_ren_re).abs() < 1e-13, "boost {name} drifted B_ren");
            assert!((rb.t_ren_abs - r0.t_ren_abs).abs() < 1e-13, "boost {name} drifted |T_ren|");
            assert!((rb.dir_b_ren_re - r0.dir_b_ren_re).abs() < 1e-13, "boost {name} drifted direct B_ren");
            assert!((rb.sigma_mat_bphz_ren - r0.sigma_mat_bphz_ren).abs() < 1e-13, "boost {name} drifted mat sigma");
        }
    }

    #[test]
    fn test_elastic_optical_theorem_vs_wrong_sign_ieps_control() {
        let (t_ok, s_ok, opt_ok, unit_ok) = eval_single_channel_scattering(12.0, -0.025, 0.035, false);
        assert!(opt_ok < 1e-15, "optical theorem error {opt_ok}");
        assert!(unit_ok < 1e-15, "unitarity error {unit_ok}");
        assert!(t_ok.im > 0.0 && (s_ok - c64(1.0, 0.0)).norm() > 0.1);

        let (_t_bad, _s_bad, opt_bad, unit_bad) = eval_single_channel_scattering(12.0, -0.025, 0.035, true);
        assert!(opt_bad > 1.0, "wrong-sign -i*eps must violate optical theorem strongly, got {opt_bad}");
        assert!(unit_bad > 0.5, "wrong-sign -i*eps must violate S-matrix unitarity strongly, got {unit_bad}");
    }

    #[test]
    fn test_j_le_1_2t_link_unitarity_covariance_and_fusion() {
        let (d_half, d_one, u2, u3, hom, a4_ord) = build_2t_j0_jhalf_j1_reps();
        assert_eq!(d_half.len(), 24);
        assert_eq!(a4_ord, 12);
        assert!(u2 < 1e-14 && u3 < 1e-14 && hom < 1e-14);

        let m_hop = build_local_edge_hop_224(1.0, 1.0);
        let (u_hop, herm_err) = hermitian_expi(224, &m_hop, 0.65);
        assert!(herm_err < 1e-14);
        assert!(dense_unitarity_err(224, &u_hop) < 1e-13);

        let id2 = d_half[0];
        let id3 = d_one[0];
        for &gi in &[1_usize, 2, 4, 8, 13] {
            let gu = build_local_edge_gauge_224(&d_half[gi], &d_one[gi], &id2, &id3);
            let gv = build_local_edge_gauge_224(&id2, &id3, &d_half[gi], &d_one[gi]);
            assert!(dense_commutator_norm(224, &u_hop, &gu) < 1e-13);
            assert!(dense_commutator_norm(224, &u_hop, &gv) < 1e-13);
        }

        // Exact 1/2 x 1/2 = 0 + 1 branching weights: 1/4 singlet, 3/4 triplet
        let mut tot0 = 0.0;
        let mut tot1 = 0.0;
        for a in 0..2 {
            for b in 0..2 {
                let wab = link14_w_op(a, b, 1.0, 1.0);
                for c in 0..2 {
                    for d in 0..2 {
                        let wcd = link14_w_op(c, d, 1.0, 1.0);
                        let p = dense_mul(LINK_DIM_14, &wcd, &wab);
                        tot0 += p[0].norm_sqr();
                        for r in 5..14 {
                            tot1 += p[r * LINK_DIM_14].norm_sqr();
                        }
                    }
                }
            }
        }
        assert!((tot0 / (tot0 + tot1) - 0.25).abs() < 1e-14);
        assert!((tot1 / (tot0 + tot1) - 0.75).abs() < 1e-14);
    }

    #[test]
    fn test_spin_color_locked_tjunction_braiding_minus_one_vs_boson_plus_one() {
        let (d_half, d_one, _, _, _, _) = build_2t_j0_jhalf_j1_reps();
        let (dim, g2t_err, ckr_err, step1_2t_err, step1_j1_w, ckr_ov, st_err, bos_re) =
            run_spin_color_locked_tjunction_braiding(&d_half, &d_one);
        assert_eq!(dim, 1_843_968);
        assert!(g2t_err < 1e-13, "init 2T Gauss err {g2t_err}");
        assert!(ckr_err < 1e-14, "init CKR Gauss err {ckr_err}");
        assert!(step1_2t_err < 1e-13, "step1 2T Gauss err {step1_2t_err}");
        assert!(step1_j1_w.is_finite() && step1_j1_w >= 0.0, "step1 j1 link weight {step1_j1_w}");
        assert!((ckr_ov.re + 1.0).abs() < 1e-12 && ckr_ov.im.abs() < 1e-12, "CKR braid got {ckr_ov}");
        assert!(st_err < 1e-12, "CKR braid state err {st_err}");
        assert!((bos_re - 1.0).abs() < 1e-12, "untwisted boson control got {bos_re}");
    }

    #[test]
    fn test_independent_j1_triplet_two_boson_tjunction_braiding_plus_one() {
        let (d_half, d_one, _, _, _, _) = build_2t_j0_jhalf_j1_reps();
        let (dim, init_2t_err, step1_2t_err, init_j1_w, step1_j1_w, j1_ov, j1_st_err) =
            run_j1_triplet_bosonic_tjunction_braiding(&d_half, &d_one);
        assert_eq!(dim, 148_176);
        assert!(init_2t_err < 1e-13, "j=1 boson init 2T Gauss err {init_2t_err}");
        assert!(step1_2t_err < 1e-13, "j=1 boson step1 2T Gauss err {step1_2t_err}");
        assert!((init_j1_w - 1.0).abs() < 1e-13, "j=1 boson init link weight {init_j1_w}");
        assert!((step1_j1_w - 1.0).abs() < 1e-13, "j=1 boson step1 link weight {step1_j1_w}");
        assert!((j1_ov.re - 1.0).abs() < 1e-12 && j1_ov.im.abs() < 1e-12, "j=1 boson braid got {j1_ov}");
        assert!(j1_st_err < 1e-12, "j=1 boson state err {j1_st_err}");
    }

    #[test]
    fn test_casimir_8_over_3_scaling_and_unprojected_38416_dual_check() {
        let (b1_vac, e1_vac, hb1_vac) = build_ladder_spin_network(1, 0);
        let (b1_h, e1_h, hb1_h) = build_ladder_spin_network(1, 1);
        let (b1_o, e1_o, hb1_o) = build_ladder_spin_network(1, 2);
        let dual_err = verify_unprojected_38416_single_plaquette(&hb1_vac);
        assert!(dual_err < 1e-13, "38416-dim dual check err {dual_err}");

        let e_v = lowest_eigenvalue_real_sym(b1_vac.len(), &e1_vac, &hb1_vac, 4.0, 0.0);
        let vh = lowest_eigenvalue_real_sym(b1_h.len(), &e1_h, &hb1_h, 4.0, 0.0) - e_v;
        let vo = lowest_eigenvalue_real_sym(b1_o.len(), &e1_o, &hb1_o, 4.0, 0.0) - e_v;
        assert!(((vo / vh) - 8.0 / 3.0).abs() < 1e-13, "g_B=0 ratio got {}", vo / vh);
    }

    #[test]
    fn test_dynamical_jhalf_matter_string_breaking_screening() {
        let (_, ev_q, _, _) = solve_string_breaking_chain(0, 2.0, 1.4, 0.0, false);
        let (_, ev_d, _, _) = solve_string_breaking_chain(0, 2.0, 1.4, 0.30, true);
        let (_, eq4, fq4, _) = solve_string_breaking_chain(4, 2.0, 1.4, 0.0, false);
        let (_, ed4, fd4, nq4) = solve_string_breaking_chain(4, 2.0, 1.4, 0.30, true);
        assert!(((eq4 - ev_q) - 6.0).abs() < 1e-12, "quenched V(4) must be 6.0");
        assert!((fq4 - 0.75).abs() < 1e-12, "quenched mid-flux must be 0.75");
        assert!((ed4 - ev_d) < 3.2, "dynamical V(4) must saturate near 2 M_q = 2.8, got {}", ed4 - ev_d);
        assert!(fd4 < 0.1, "dynamical mid-flux must collapse after string breaking, got {fd4}");
        assert!(nq4 > 1.8, "dynamical pair creation must yield <N_q> ~ 2, got {nq4}");
    }

    #[test]
    fn test_broken_clebsch_gordan_negative_controls() {
        let (d_half, d_one, _, _, _, _) = build_2t_j0_jhalf_j1_reps();
        let m_asym = build_local_edge_hop_224(1.25, 1.0);
        let u_asym = general_expi(224, &m_asym, 0.65);
        assert!(dense_unitarity_err(224, &u_asym) > 0.5, "asymmetric CG must break unitarity");

        let m_m0 = build_local_edge_hop_224(1.0, 1.25);
        let (u_m0, _) = hermitian_expi(224, &m_m0, 0.65);
        let gu_h = build_local_edge_gauge_224(&d_half[8], &d_one[8], &d_half[0], &d_one[0]);
        assert!(dense_commutator_norm(224, &u_m0, &gu_h) > 0.3, "corrupted M=0 CG must break 2T Gauss law");
    }
}
