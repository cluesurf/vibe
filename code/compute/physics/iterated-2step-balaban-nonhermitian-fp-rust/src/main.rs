#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D D_4 Yang-Mills:
//   1. Non-Hermitian A_fluct != 0 Faddeev-Popov Singular-Value Floor (Ostrowski/Weyl + Fan-Hoffman)
//   2. Exact Nonlinear 16-to-1 Polar/Geodesic Block-Averaging Map Jacobian D Q_block(U)
//   3. Explicit 2-Step Iterated Balaban RG Composition (a -> 2a -> 4a) with Zero ln(beta) Double-Spending
//   4. Symanzik-Improved D_4 (Triangular + Minimal Rhombic Plaquettes) + 2-Connected Irreducible
//      Fernandez-Procacci Cluster Strong-Coupling Push (with Dual Ceilings & Negative Controls)
//
// Zero external dependencies, zero unsafe code, zero HashMap/HashSet, zero PRNGs,
// and pure outward-rounded IEEE-754 interval arithmetic (`Iv`) for all certified thresholds.
//
// CLI: [--out <path>]

#[allow(dead_code)]
mod iv;

use std::collections::{BTreeMap, BTreeSet};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

use iv::{
    exp_iv_nonneg, ln_iv_pos, pi_iv, su2_centered_linf_norm_iv, su2_centered_lp_norms_iv,
    su3_centered_linf_norm_iv, su3_centered_lp_norms_iv, Iv,
};

// Baselines from single-scale Hermitian 16-to-1 Balaban + KP benchmark
const BASE_SU2_KP_BETA_C: f64 = 0.054;
const BASE_SU3_KP_BETA_C: f64 = 0.075;
const BASE_SU2_UV_HERM_1STEP: f64 = 1626.0;
const BASE_SU3_UV_HERM_1STEP: f64 = 2595.0;
const C_ALIAS_16_ZERO_IV: f64 = 1.200;
const C_FP_ZERO_IV: f64 = 2.800;
const GAMMA_GH: f64 = 3.0;
const K_GH: f64 = 16.5; // 12 + 1.5 * gamma_gh
const C_FP_QUAD_LO_HERM_UB: f64 = 2.903945086404;

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", x)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
}

struct CliConfig {
    mode: RunMode,
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("--out requires a path argument");
                    process::exit(2);
                }
                out_path = Some(PathBuf::from(&args[i + 1]));
                i += 2;
            }
            "--smoke" | "--mode=smoke" => {
                mode = RunMode::Smoke;
                i += 1;
            }
            "--full" | "--mode=full" => {
                mode = RunMode::Full;
                i += 1;
            }
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("--mode requires smoke or full");
                    process::exit(2);
                }
                match args[i + 1].as_str() {
                    "smoke" => mode = RunMode::Smoke,
                    "full" => mode = RunMode::Full,
                    other => {
                        eprintln!("Unknown --mode: {other}");
                        process::exit(2);
                    }
                }
                i += 2;
            }
            other => {
                if let Some(p) = other.strip_prefix("--out=") {
                    out_path = Some(PathBuf::from(p));
                    i += 1;
                } else {
                    eprintln!("Unknown argument: {other}");
                    process::exit(2);
                }
            }
        }
    }
    CliConfig { mode, out_path }
}

// =================================================================================================
// 0. 4D D_4 GEOMETRY, COMPLEX/LIE LINEAR ALGEBRA, EXACT EXP/LOG/POLAR/FRECHET/LU/JACOBI/LANCZOS
// =================================================================================================

type Site4 = [i32; 4];

fn add4(a: Site4, b: Site4) -> Site4 {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

fn sub4(a: Site4, b: Site4) -> Site4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn dot4(a: Site4, b: Site4) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn d4_pos_roots_12() -> [Site4; 12] {
    let mut out = [[0i32; 4]; 12];
    let mut idx = 0usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &sj in &[-1, 1] {
                let mut v = [0i32; 4];
                v[i] = 1;
                v[j] = sj;
                out[idx] = v;
                idx += 1;
            }
        }
    }
    assert_eq!(idx, 12);
    out
}

fn d4_all_roots_24() -> [Site4; 24] {
    let pos = d4_pos_roots_12();
    let mut out = [[0i32; 4]; 24];
    for i in 0..12 {
        out[i] = pos[i];
        out[i + 12] = [-pos[i][0], -pos[i][1], -pos[i][2], -pos[i][3]];
    }
    out
}

fn d4_tris_32(pos12: &[Site4; 12]) -> Vec<(usize, usize, usize, i32)> {
    let mut tris32 = Vec::with_capacity(32);
    for a in 0..12 {
        for b in (a + 1)..12 {
            if dot4(pos12[a], pos12[b]) == 1 {
                let diff = sub4(pos12[b], pos12[a]);
                for c in 0..12 {
                    if pos12[c] == diff {
                        tris32.push((a, b, c, 1));
                    } else if pos12[c] == [-diff[0], -diff[1], -diff[2], -diff[3]] {
                        tris32.push((a, b, c, -1));
                    }
                }
            }
        }
    }
    assert_eq!(tris32.len(), 32);
    tris32
}

/// 48 minimal 60-degree / 120-degree rhombi per site: unordered pairs {a, b} of positive roots
/// with |r_a . r_b| = 1 (forming a 4-link planar rhombus of area sqrt(3) = 2 * Area(triangle)).
fn d4_rhombi_48(pos12: &[Site4; 12]) -> Vec<(usize, usize, i32)> {
    let mut rhombi = Vec::with_capacity(48);
    for a in 0..12 {
        for b in (a + 1)..12 {
            let d = dot4(pos12[a], pos12[b]);
            if d == 1 || d == -1 {
                rhombi.push((a, b, d));
            }
        }
    }
    assert_eq!(rhombi.len(), 48);
    rhombi
}

/// 18 minimal 90-degree squares per site: unordered pairs {a, b} of positive roots with r_a . r_b = 0.
fn d4_squares_18(pos12: &[Site4; 12]) -> Vec<(usize, usize)> {
    let mut sqs = Vec::with_capacity(18);
    for a in 0..12 {
        for b in (a + 1)..12 {
            if dot4(pos12[a], pos12[b]) == 0 {
                sqs.push((a, b));
            }
        }
    }
    assert_eq!(sqs.len(), 18);
    sqs
}

fn b16_block_offsets() -> [Site4; 16] {
    let pos12 = d4_pos_roots_12();
    let mut out = [[0i32; 4]; 16];
    out[0] = [0, 0, 0, 0];
    for i in 0..12 {
        out[i + 1] = pos12[i];
    }
    out[13] = [1, 1, 1, 1];
    out[14] = [1, 1, 1, -1];
    out[15] = [2, 0, 0, 0];
    out
}

#[derive(Clone, Copy, Debug)]
struct C64(f64, f64);

impl C64 {
    const ZERO: Self = Self(0.0, 0.0);
    const ONE: Self = Self(1.0, 0.0);
    #[inline]
    fn add(self, o: Self) -> Self { Self(self.0 + o.0, self.1 + o.1) }
    #[inline]
    fn sub(self, o: Self) -> Self { Self(self.0 - o.0, self.1 - o.1) }
    #[inline]
    fn mul(self, o: Self) -> Self { Self(self.0 * o.0 - self.1 * o.1, self.0 * o.1 + self.1 * o.0) }
    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.0 * o.0 + o.1 * o.1;
        Self((self.0 * o.0 + self.1 * o.1) / d, (self.1 * o.0 - self.0 * o.1) / d)
    }
    #[inline]
    fn scale(self, s: f64) -> Self { Self(self.0 * s, self.1 * s) }
    #[inline]
    fn norm_sq(self) -> f64 { self.0 * self.0 + self.1 * self.1 }
    #[inline]
    fn norm(self) -> f64 { self.norm_sq().sqrt() }
    #[inline]
    fn conj(self) -> Self { Self(self.0, -self.1) }
}

fn mat_id_c(n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        out[i * n + i] = C64::ONE;
    }
    out
}

fn mat_mul_c(n: usize, a: &[C64], b: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(a[i * n + k].mul(b[k * n + j]));
            }
            out[i * n + j] = acc;
        }
    }
    out
}

fn mat_dag_c(n: usize, a: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            out[i * n + j] = a[j * n + i].conj();
        }
    }
    out
}

fn mat_add_c(a: &[C64], b: &[C64]) -> Vec<C64> {
    a.iter().zip(b.iter()).map(|(&x, &y)| x.add(y)).collect()
}

fn mat_sub_c(a: &[C64], b: &[C64]) -> Vec<C64> {
    a.iter().zip(b.iter()).map(|(&x, &y)| x.sub(y)).collect()
}

fn mat_scale_c(a: &[C64], s: f64) -> Vec<C64> {
    a.iter().map(|&x| x.scale(s)).collect()
}

fn mat_re_tr(n: usize, a: &[C64]) -> f64 {
    (0..n).map(|i| a[i * n + i].0).sum()
}

fn mat_im_tr(n: usize, a: &[C64]) -> f64 {
    (0..n).map(|i| a[i * n + i].1).sum()
}

fn mat_frob_sq(a: &[C64]) -> f64 {
    a.iter().map(|v| v.norm_sq()).sum()
}

fn mat_det_c(n: usize, a: &[C64]) -> C64 {
    if n == 2 {
        a[0].mul(a[3]).sub(a[1].mul(a[2]))
    } else if n == 3 {
        let c0 = a[0].mul(a[4].mul(a[8]).sub(a[5].mul(a[7])));
        let c1 = a[1].mul(a[3].mul(a[8]).sub(a[5].mul(a[6])));
        let c2 = a[2].mul(a[3].mul(a[7]).sub(a[4].mul(a[6])));
        c0.sub(c1).add(c2)
    } else {
        panic!("mat_det_c supports n=2,3");
    }
}

fn mat_inv_c(n: usize, a: &[C64]) -> Vec<C64> {
    let mut aug = vec![C64::ZERO; n * 2 * n];
    for i in 0..n {
        for j in 0..n {
            aug[i * 2 * n + j] = a[i * n + j];
        }
        aug[i * 2 * n + n + i] = C64::ONE;
    }
    for col in 0..n {
        let mut piv = col;
        let mut best = aug[col * 2 * n + col].norm_sq();
        for r in (col + 1)..n {
            let v = aug[r * 2 * n + col].norm_sq();
            if v > best {
                best = v;
                piv = r;
            }
        }
        assert!(best > 1e-28, "singular complex matrix in mat_inv_c");
        if piv != col {
            for c in 0..(2 * n) {
                aug.swap(col * 2 * n + c, piv * 2 * n + c);
            }
        }
        let diag = aug[col * 2 * n + col];
        for c in col..(2 * n) {
            aug[col * 2 * n + c] = aug[col * 2 * n + c].div(diag);
        }
        for r in 0..n {
            if r != col {
                let fac = aug[r * 2 * n + col];
                for c in col..(2 * n) {
                    let sub = fac.mul(aug[col * 2 * n + c]);
                    aug[r * 2 * n + c] = aug[r * 2 * n + c].sub(sub);
                }
            }
        }
    }
    let mut inv = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            inv[i * n + j] = aug[i * 2 * n + n + j];
        }
    }
    inv
}

fn mat_exp_c(n: usize, a: &[C64]) -> Vec<C64> {
    let mut sum = mat_id_c(n);
    let mut term = mat_id_c(n);
    for k in 1..=32usize {
        term = mat_mul_c(n, &term, a);
        let inv = 1.0 / (k as f64);
        for v in &mut term {
            *v = v.scale(inv);
        }
        for i in 0..(n * n) {
            sum[i] = sum[i].add(term[i]);
        }
    }
    sum
}

/// Principal matrix square root of a matrix close to I via Denman-Beavers iteration.
fn mat_sqrt_pair_c(n: usize, a: &[C64]) -> (Vec<C64>, Vec<C64>) {
    let mut y = a.to_vec();
    let mut z = mat_id_c(n);
    for _ in 0..16 {
        let y_inv = mat_inv_c(n, &y);
        let z_inv = mat_inv_c(n, &z);
        let mut y_next = vec![C64::ZERO; n * n];
        let mut z_next = vec![C64::ZERO; n * n];
        let mut diff_sq = 0.0f64;
        for i in 0..(n * n) {
            y_next[i] = y[i].add(z_inv[i]).scale(0.5);
            z_next[i] = z[i].add(y_inv[i]).scale(0.5);
            diff_sq += y_next[i].sub(y[i]).norm_sq();
        }
        y = y_next;
        z = z_next;
        if diff_sq < 1e-30 {
            break;
        }
    }
    (y, z)
}

/// Principal matrix logarithm of U in SU(N) close to I via inverse scaling-and-squaring + Mercator.
fn mat_log_su_c(n: usize, u: &[C64]) -> Vec<C64> {
    let id = mat_id_c(n);
    let mut cur = u.to_vec();
    let mut scale = 1.0f64;
    for _ in 0..6 {
        let err = mat_frob_sq(&mat_sub_c(&cur, &id)).sqrt();
        if err < 0.08 {
            break;
        }
        let (sq, _) = mat_sqrt_pair_c(n, &cur);
        cur = sq;
        scale *= 2.0;
    }
    let x = mat_sub_c(&cur, &id);
    let mut pow = x.clone();
    let mut acc = vec![C64::ZERO; n * n];
    for k in 1..=24usize {
        let coeff = if k % 2 == 1 { 1.0 / (k as f64) } else { -1.0 / (k as f64) };
        for i in 0..(n * n) {
            acc[i] = acc[i].add(pow[i].scale(coeff));
        }
        if mat_frob_sq(&pow) < 1e-32 {
            break;
        }
        pow = mat_mul_c(n, &pow, &x);
    }
    // Enforce exact skew-Hermitian traceless projection (removes <1e-16 numerical drift)
    let mut res = mat_scale_c(&acc, scale);
    let res_dag = mat_dag_c(n, &res);
    for i in 0..(n * n) {
        res[i] = res[i].sub(res_dag[i]).scale(0.5);
    }
    let im_tr = mat_im_tr(n, &res) / (n as f64);
    for i in 0..n {
        res[i * n + i] = res[i * n + i].sub(C64(0.0, im_tr));
    }
    res
}

/// Exact polar + det=1 projection S -> Q in SU(N):
///   H = (S^dag S)^{1/2}, V = S H^{-1} in U(N), Q = (det V)^{-1/N} V in SU(N).
fn polar_su_project(n: usize, s: &[C64]) -> (Vec<C64>, Vec<C64>, Vec<C64>, Vec<C64>) {
    let s_dag = mat_dag_c(n, s);
    let h2 = mat_mul_c(n, &s_dag, s);
    let (h, h_inv) = mat_sqrt_pair_c(n, &h2);
    let v = mat_mul_c(n, s, &h_inv);
    let det_v = mat_det_c(n, &v);
    let phi = det_v.1.atan2(det_v.0);
    let phase = C64((-phi / (n as f64)).cos(), (-phi / (n as f64)).sin());
    let q: Vec<C64> = v.iter().map(|&z| z.mul(phase)).collect();
    (q, h, h_inv, v)
}

/// Solve H X + X H = R for N x N complex matrix X using exact N^2 x N^2 complex linear system.
fn solve_sylvester_hh_c(n: usize, h: &[C64], r: &[C64]) -> Vec<C64> {
    let m = n * n;
    let mut a = vec![C64::ZERO; m * m];
    let mut b = r.to_vec();
    for i in 0..n {
        for j in 0..n {
            let row = i * n + j;
            for k in 0..n {
                // H_{ik} X_{kj}
                a[row * m + (k * n + j)] = a[row * m + (k * n + j)].add(h[i * n + k]);
                // X_{ik} H_{kj}
                a[row * m + (i * n + k)] = a[row * m + (i * n + k)].add(h[k * n + j]);
            }
        }
    }
    for col in 0..m {
        let mut piv = col;
        let mut best = a[col * m + col].norm_sq();
        for row in (col + 1)..m {
            let v = a[row * m + col].norm_sq();
            if v > best {
                best = v;
                piv = row;
            }
        }
        assert!(best > 1e-28, "singular Sylvester operator");
        if piv != col {
            for c in col..m {
                a.swap(col * m + c, piv * m + c);
            }
            b.swap(col, piv);
        }
        let diag = a[col * m + col];
        for c in col..m {
            a[col * m + c] = a[col * m + c].div(diag);
        }
        b[col] = b[col].div(diag);
        for row in 0..m {
            if row != col {
                let fac = a[row * m + col];
                for c in col..m {
                    let sub = fac.mul(a[col * m + c]);
                    a[row * m + c] = a[row * m + c].sub(sub);
                }
                let sub_b = fac.mul(b[col]);
                b[row] = b[row].sub(sub_b);
            }
        }
    }
    b
}

/// Exact left-trivialized Lie algebra Frechet derivative Omega_Q = (dQ) Q^dag in su(N)
/// of the polar + det=1 projection S -> Q(S) along variation dS.
fn polar_su_frechet_omega(
    n: usize,
    s: &[C64],
    h: &[C64],
    h_inv: &[C64],
    v: &[C64],
    ds: &[C64],
) -> Vec<C64> {
    let s_dag = mat_dag_c(n, s);
    let ds_dag = mat_dag_c(n, ds);
    let rhs = mat_add_c(&mat_mul_c(n, &ds_dag, s), &mat_mul_c(n, &s_dag, ds));
    let dh = solve_sylvester_hh_c(n, h, &rhs);
    let dv = mat_mul_c(n, &mat_sub_c(ds, &mat_mul_c(n, v, &dh)), h_inv);
    let mut omega = mat_mul_c(n, &dv, &mat_dag_c(n, v));
    // Project out U(1) trace (exact derivative of (det V)^{-1/N})
    let mut tr = C64::ZERO;
    for i in 0..n {
        tr = tr.add(omega[i * n + i]);
    }
    let shift = tr.scale(1.0 / (n as f64));
    for i in 0..n {
        omega[i * n + i] = omega[i * n + i].sub(shift);
    }
    omega
}

fn herm_basis(n: usize) -> Vec<Vec<C64>> {
    if n == 2 {
        vec![
            vec![C64::ZERO, C64(0.5, 0.0), C64(0.5, 0.0), C64::ZERO],
            vec![C64::ZERO, C64(0.0, -0.5), C64(0.0, 0.5), C64::ZERO],
            vec![C64(0.5, 0.0), C64::ZERO, C64::ZERO, C64(-0.5, 0.0)],
        ]
    } else {
        let s3 = 0.5 / 3.0f64.sqrt();
        let z = C64::ZERO;
        let h = C64(0.5, 0.0);
        let mh = C64(-0.5, 0.0);
        let ih = C64(0.0, 0.5);
        let mih = C64(0.0, -0.5);
        vec![
            vec![z, h, z, h, z, z, z, z, z],
            vec![z, mih, z, ih, z, z, z, z, z],
            vec![h, z, z, z, mh, z, z, z, z],
            vec![z, z, h, z, z, z, h, z, z],
            vec![z, z, mih, z, z, z, ih, z, z],
            vec![z, z, z, z, z, h, z, h, z],
            vec![z, z, z, z, z, mih, z, ih, z],
            vec![C64(s3, 0.0), z, z, z, C64(s3, 0.0), z, z, z, C64(-2.0 * s3, 0.0)],
        ]
    }
}

fn structure_constants(n: usize, basis: &[Vec<C64>]) -> Vec<(usize, usize, usize, f64)> {
    let d = basis.len();
    let mut out = Vec::new();
    for a in 0..d {
        for b in 0..d {
            let ab = mat_mul_c(n, &basis[a], &basis[b]);
            let ba = mat_mul_c(n, &basis[b], &basis[a]);
            let comm = mat_sub_c(&ab, &ba);
            for c in 0..d {
                let prod = mat_mul_c(n, &comm, &basis[c]);
                let f = 2.0 * mat_im_tr(n, &prod);
                if f.abs() > 1e-12 {
                    out.push((a, b, c, f));
                }
            }
        }
    }
    out
}

fn adjoint_matrix(n: usize, basis: &[Vec<C64>], u: &[C64]) -> Vec<f64> {
    let d = basis.len();
    let u_dag = mat_dag_c(n, u);
    let mut ad = vec![0.0f64; d * d];
    for b in 0..d {
        let conj_b = mat_mul_c(n, &mat_mul_c(n, u, &basis[b]), &u_dag);
        for a in 0..d {
            ad[a * d + b] = 2.0 * mat_re_tr(n, &mat_mul_c(n, &basis[a], &conj_b));
        }
    }
    ad
}

fn i_lincomb(n: usize, basis: &[Vec<C64>], v: &[f64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for (a, &va) in v.iter().enumerate() {
        for k in 0..(n * n) {
            let t = basis[a][k];
            out[k] = out[k].add(C64(-va * t.1, va * t.0));
        }
    }
    out
}

/// Extract coordinate vector v in R^{d_G} of skew-Hermitian traceless A = i * sum_a v_a T^a.
fn extract_su_coords(n: usize, basis: &[Vec<C64>], a_mat: &[C64]) -> Vec<f64> {
    let d = basis.len();
    let mut out = vec![0.0f64; d];
    for a in 0..d {
        out[a] = 2.0 * mat_im_tr(n, &mat_mul_c(n, &basis[a], a_mat));
    }
    out
}

fn real_mat_mul(n: usize, a: &[f64], b: &[f64]) -> Vec<f64> {
    let mut out = vec![0.0f64; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = 0.0;
            for k in 0..n {
                acc += a[i * n + k] * b[k * n + j];
            }
            out[i * n + j] = acc;
        }
    }
    out
}

fn real_mat_inv(n: usize, a: &[f64]) -> Vec<f64> {
    let mut aug = vec![0.0f64; n * 2 * n];
    for i in 0..n {
        for j in 0..n {
            aug[i * 2 * n + j] = a[i * n + j];
        }
        aug[i * 2 * n + n + i] = 1.0;
    }
    for col in 0..n {
        let mut piv = col;
        let mut best = aug[col * 2 * n + col].abs();
        for r in (col + 1)..n {
            let v = aug[r * 2 * n + col].abs();
            if v > best {
                best = v;
                piv = r;
            }
        }
        assert!(best > 1e-28, "singular real matrix in real_mat_inv");
        if piv != col {
            for c in 0..(2 * n) {
                aug.swap(col * 2 * n + c, piv * 2 * n + c);
            }
        }
        let diag = aug[col * 2 * n + col];
        for c in col..(2 * n) {
            aug[col * 2 * n + c] /= diag;
        }
        for r in 0..n {
            if r != col {
                let fac = aug[r * 2 * n + col];
                for c in col..(2 * n) {
                    aug[r * 2 * n + c] -= fac * aug[col * 2 * n + c];
                }
            }
        }
    }
    let mut inv = vec![0.0f64; n * n];
    for i in 0..n {
        for j in 0..n {
            inv[i * n + j] = aug[i * 2 * n + n + j];
        }
    }
    inv
}

/// Exact real LU decomposition with partial pivoting returning (det_sign, log_abs_det).
fn dense_lu_det_sign(n: usize, a_in: &[f64]) -> (i32, f64) {
    let mut u = a_in.to_vec();
    let mut sign = 1i32;
    let mut log_abs = 0.0f64;
    for col in 0..n {
        let mut piv = col;
        let mut best = u[col * n + col].abs();
        for r in (col + 1)..n {
            let v = u[r * n + col].abs();
            if v > best {
                best = v;
                piv = r;
            }
        }
        if best < 1e-30 {
            return (0, f64::NEG_INFINITY);
        }
        if piv != col {
            for c in col..n {
                u.swap(col * n + c, piv * n + c);
            }
            sign = -sign;
        }
        let diag = u[col * n + col];
        if diag < 0.0 {
            sign = -sign;
        }
        log_abs += diag.abs().ln();
        for r in (col + 1)..n {
            let fac = u[r * n + col] / diag;
            for c in (col + 1)..n {
                u[r * n + c] -= fac * u[col * n + c];
            }
        }
    }
    (sign, log_abs)
}

/// Exact dense symmetric Jacobi eigensolver returning sorted ascending eigenvalues.
fn dense_sym_eigs_jacobi(n: usize, a_in: &[f64]) -> Vec<f64> {
    let mut a = a_in.to_vec();
    for _sweep in 0..100 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() > 1e-15 {
                    let app = a[p * n + p];
                    let aqq = a[q * n + q];
                    let tau = (aqq - app) / (2.0 * apq);
                    let t = if tau >= 0.0 {
                        1.0 / (tau + (1.0 + tau * tau).sqrt())
                    } else {
                        -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                    };
                    let c = 1.0 / (1.0 + t * t).sqrt();
                    let s = t * c;
                    a[p * n + p] = app - t * apq;
                    a[q * n + q] = aqq + t * apq;
                    a[p * n + q] = 0.0;
                    a[q * n + p] = 0.0;
                    for r in 0..n {
                        if r != p && r != q {
                            let arp = a[r * n + p];
                            let arq = a[r * n + q];
                            let nrp = c * arp - s * arq;
                            let nrq = s * arp + c * arq;
                            a[r * n + p] = nrp;
                            a[p * n + r] = nrp;
                            a[r * n + q] = nrq;
                            a[q * n + r] = nrq;
                        }
                    }
                }
            }
        }
        if max_off < 1e-13 {
            break;
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    eigs.sort_by(|x, y| x.partial_cmp(y).unwrap());
    eigs
}

/// Reorthogonalized Lanczos for extremal (min or max) eigenvalue of a symmetric PSD operator.
fn run_reorth_lanczos_extremal<F>(
    dim: usize,
    mut apply_h: F,
    find_max: bool,
    m_sub: usize,
    max_restarts: usize,
    tol: f64,
) -> (f64, f64, usize)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let mut v = vec![0.0f64; dim];
    for i in 0..dim {
        v[i] = ((i as f64) * 0.61803398875 + 0.13).sin()
            + 0.45 * ((i as f64) * 0.31415926535 + 0.71).cos();
    }
    let n0 = v.iter().map(|z| z * z).sum::<f64>().sqrt();
    for z in &mut v {
        *z /= n0;
    }
    let mut w = vec![0.0f64; dim];
    let mut hv = vec![0.0f64; dim];
    let mut total_steps = 0usize;
    let m_use = m_sub.min(dim);
    let mut best_lam = if find_max { f64::NEG_INFINITY } else { f64::INFINITY };
    let mut best_res = f64::INFINITY;

    for _restart in 0..max_restarts {
        let mut q_basis: Vec<Vec<f64>> = Vec::with_capacity(m_use + 1);
        q_basis.push(v.clone());
        let mut alphas = Vec::with_capacity(m_use);
        let mut betas = Vec::with_capacity(m_use);

        for j in 0..m_use {
            apply_h(&q_basis[j], &mut w);
            total_steps += 1;
            if j > 0 {
                let bp = betas[j - 1];
                let qp = &q_basis[j - 1];
                for i in 0..dim {
                    w[i] -= bp * qp[i];
                }
            }
            let qc = &q_basis[j];
            let mut al = 0.0;
            for i in 0..dim {
                al += qc[i] * w[i];
            }
            alphas.push(al);
            for i in 0..dim {
                w[i] -= al * qc[i];
            }
            for _pass in 0..2 {
                for prev in 0..=j {
                    let qp = &q_basis[prev];
                    let mut h = 0.0;
                    for i in 0..dim {
                        h += qp[i] * w[i];
                    }
                    for i in 0..dim {
                        w[i] -= h * qp[i];
                    }
                }
            }
            let bt = w.iter().map(|z| z * z).sum::<f64>().sqrt();
            if bt < 1e-13 {
                break;
            }
            if j + 1 < m_use {
                betas.push(bt);
                let inv_bt = 1.0 / bt;
                q_basis.push(w.iter().map(|&z| z * inv_bt).collect());
            }
        }
        let k = alphas.len();
        let mut t_mat = vec![0.0f64; k * k];
        for i in 0..k {
            t_mat[i * k + i] = alphas[i];
            if i + 1 < k {
                t_mat[i * k + i + 1] = betas[i];
                t_mat[(i + 1) * k + i] = betas[i];
            }
        }
        // Jacobi with eigenvectors on k x k tridiagonal T
        let mut evec = vec![0.0f64; k * k];
        for i in 0..k {
            evec[i * k + i] = 1.0;
        }
        for _sw in 0..80 {
            let mut max_off = 0.0f64;
            for p in 0..k {
                for q in (p + 1)..k {
                    let apq = t_mat[p * k + q];
                    if apq.abs() > max_off {
                        max_off = apq.abs();
                    }
                    if apq.abs() > 1e-15 {
                        let app = t_mat[p * k + p];
                        let aqq = t_mat[q * k + q];
                        let tau = (aqq - app) / (2.0 * apq);
                        let t = if tau >= 0.0 {
                            1.0 / (tau + (1.0 + tau * tau).sqrt())
                        } else {
                            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                        };
                        let c = 1.0 / (1.0 + t * t).sqrt();
                        let s = t * c;
                        t_mat[p * k + p] = app - t * apq;
                        t_mat[q * k + q] = aqq + t * apq;
                        t_mat[p * k + q] = 0.0;
                        t_mat[q * k + p] = 0.0;
                        for r in 0..k {
                            if r != p && r != q {
                                let arp = t_mat[r * k + p];
                                let arq = t_mat[r * k + q];
                                let nrp = c * arp - s * arq;
                                let nrq = s * arp + c * arq;
                                t_mat[r * k + p] = nrp;
                                t_mat[p * k + r] = nrp;
                                t_mat[r * k + q] = nrq;
                                t_mat[q * k + r] = nrq;
                            }
                            let erp = evec[r * k + p];
                            let erq = evec[r * k + q];
                            evec[r * k + p] = c * erp - s * erq;
                            evec[r * k + q] = s * erp + c * erq;
                        }
                    }
                }
            }
            if max_off < 1e-14 {
                break;
            }
        }
        let mut idx = 0usize;
        for i in 1..k {
            if find_max {
                if t_mat[i * k + i] > t_mat[idx * k + idx] {
                    idx = i;
                }
            } else if t_mat[i * k + i] < t_mat[idx * k + idx] {
                idx = i;
            }
        }
        for z in &mut v {
            *z = 0.0;
        }
        for p in 0..k {
            let coeff = evec[p * k + idx];
            let qp = &q_basis[p];
            for i in 0..dim {
                v[i] += coeff * qp[i];
            }
        }
        let vn = v.iter().map(|z| z * z).sum::<f64>().sqrt();
        for z in &mut v {
            *z /= vn;
        }
        apply_h(&v, &mut hv);
        total_steps += 1;
        let lam: f64 = (0..dim).map(|i| v[i] * hv[i]).sum();
        let res: f64 = (0..dim)
            .map(|i| (hv[i] - lam * v[i]).powi(2))
            .sum::<f64>()
            .sqrt();
        best_lam = lam;
        best_res = res;
        if res < tol {
            break;
        }
    }
    (best_lam, best_res, total_steps)
}

// =================================================================================================
// LATTICE STRUCTURES: 16-SITE D_4/(2 D_4) PERIODIC BLOCK AND L=4 128-SITE 4D D_4 TORUS
// =================================================================================================

struct D4Lattice {
    n_sites: usize,
    n_links: usize,
    n_coarse: usize,
    sites: Vec<Site4>,
    fwd: Vec<[usize; 12]>,
    block_of_site: Vec<usize>,
    coarse_origin_site: Vec<usize>,
    block_members: Vec<[usize; 16]>,
}

impl D4Lattice {
    /// 16-site single periodic coarse block D_4 / (2 D_4) with 192 directed links.
    fn periodic_block_16() -> Self {
        let pos12 = d4_pos_roots_12();
        let offsets = b16_block_offsets();
        let in_2d4 = |v: Site4| -> bool {
            v[0].rem_euclid(2) == 0
                && v[1].rem_euclid(2) == 0
                && v[2].rem_euclid(2) == 0
                && v[3].rem_euclid(2) == 0
                && (v[0] + v[1] + v[2] + v[3]).rem_euclid(4) == 0
        };
        let find_coset = |v: Site4| -> usize {
            for j in 0..16 {
                if in_2d4(sub4(v, offsets[j])) {
                    return j;
                }
            }
            panic!("vector {:?} not in D_4", v);
        };
        let mut fwd = vec![[0usize; 12]; 16];
        for s in 0..16 {
            for a in 0..12 {
                let dst = find_coset(add4(offsets[s], pos12[a]));
                fwd[s][a] = dst;
            }
        }
        let mut members = [0usize; 16];
        for j in 0..16 {
            members[j] = j;
        }
        Self {
            n_sites: 16,
            n_links: 192,
            n_coarse: 1,
            sites: offsets.to_vec(),
            fwd,
            block_of_site: vec![0; 16],
            coarse_origin_site: vec![0],
            block_members: vec![members],
        }
    }

    /// Cubic-parity 4D D_4 torus D_4 / (L Z)^4 (L=4 -> 128 sites, 1536 links, 8 coarse sites).
    fn cubic_torus(l: usize) -> Self {
        assert!(l >= 4 && l % 2 == 0);
        let pos12 = d4_pos_roots_12();
        let offsets = b16_block_offsets();
        let mut idx_map = vec![usize::MAX; l * l * l * l];
        let mut sites = Vec::with_capacity(l * l * l * l / 2);
        let flat = |x: [usize; 4]| -> usize { ((x[0] * l + x[1]) * l + x[2]) * l + x[3] };
        for x0 in 0..l {
            for x1 in 0..l {
                for x2 in 0..l {
                    for x3 in 0..l {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let id = sites.len();
                            idx_map[flat([x0, x1, x2, x3])] = id;
                            sites.push([x0 as i32, x1 as i32, x2 as i32, x3 as i32]);
                        }
                    }
                }
            }
        }
        let n_sites = sites.len();
        let li = l as i32;
        let shift = |x: Site4, r: Site4| -> usize {
            let y = [
                (x[0] + r[0]).rem_euclid(li) as usize,
                (x[1] + r[1]).rem_euclid(li) as usize,
                (x[2] + r[2]).rem_euclid(li) as usize,
                (x[3] + r[3]).rem_euclid(li) as usize,
            ];
            let id = idx_map[flat(y)];
            assert_ne!(id, usize::MAX);
            id
        };
        let mut fwd = vec![[0usize; 12]; n_sites];
        for s in 0..n_sites {
            for a in 0..12 {
                let dst = shift(sites[s], pos12[a]);
                fwd[s][a] = dst;
            }
        }
        let mut coarse_origin_site = Vec::new();
        for s in 0..n_sites {
            let x = sites[s];
            if x[0] % 2 == 0 && x[1] % 2 == 0 && x[2] % 2 == 0 && x[3] % 2 == 0 && (x[0] + x[1] + x[2] + x[3]) % 4 == 0 {
                coarse_origin_site.push(s);
            }
        }
        let n_coarse = coarse_origin_site.len();
        assert_eq!(n_coarse * 16, n_sites);
        let mut block_of_site = vec![usize::MAX; n_sites];
        let mut block_members = vec![[0usize; 16]; n_coarse];
        for (b, &orig) in coarse_origin_site.iter().enumerate() {
            let x0 = sites[orig];
            for j in 0..16 {
                let fine = shift(x0, offsets[j]);
                assert_eq!(block_of_site[fine], usize::MAX);
                block_of_site[fine] = b;
                block_members[b][j] = fine;
            }
        }
        Self {
            n_sites,
            n_links: n_sites * 12,
            n_coarse,
            sites,
            fwd,
            block_of_site,
            coarse_origin_site,
            block_members,
        }
    }
}

struct GaugeConfig {
    d_g: usize,
    basis: Vec<Vec<C64>>,
    u_links: Vec<Vec<C64>>,
    ad_links: Vec<Vec<f64>>,
    site_transport_ad: Vec<Vec<f64>>,
    max_link_norm_k: f64,
}

fn build_deterministic_config(lat: &D4Lattice, n_colors: usize, delta_target: f64, phase_seed: f64) -> (GaugeConfig, Vec<Vec<f64>>) {
    let basis = herm_basis(n_colors);
    let d_g = basis.len();
    let pos12 = d4_pos_roots_12();
    let id_c = mat_id_c(n_colors);
    let mut id_ad = vec![0.0f64; d_g * d_g];
    for i in 0..d_g {
        id_ad[i * d_g + i] = 1.0;
    }
    let mut u_links = Vec::with_capacity(lat.n_links);
    let mut ad_links = Vec::with_capacity(lat.n_links);
    let mut a_coords = Vec::with_capacity(lat.n_links);
    let mut max_link_k = 0.0f64;

    if delta_target == 0.0 {
        for _ in 0..lat.n_links {
            u_links.push(id_c.clone());
            ad_links.push(id_ad.clone());
            a_coords.push(vec![0.0f64; d_g]);
        }
    } else {
        for s in 0..lat.n_sites {
            let x = lat.sites[s];
            let ph0 = 0.5 * PI * (x[0] as f64) + phase_seed;
            let ph1 = 0.5 * PI * (x[1] as f64) - 0.7 * phase_seed;
            let ph2 = 0.5 * PI * (x[2] as f64) + 1.3 * phase_seed;
            let ph3 = 0.5 * PI * (x[3] as f64) + 0.4 * phase_seed;
            for a in 0..12 {
                let mut v = vec![0.0f64; d_g];
                for c in 0..d_g {
                    let ang = ph0 * ((c + 1) as f64)
                        + ph1 * (((a + c) % 3 + 1) as f64)
                        + ph2 * (((a * 2 + c) % 2 + 1) as f64)
                        + ph3 * (((c + 2) % 3) as f64)
                        + 0.37 * (a as f64)
                        + 0.71 * (c as f64)
                        + 0.19 * (s as f64);
                    v[c] = ang.sin();
                }
                let vn = v.iter().map(|z| z * z).sum::<f64>().sqrt().max(1e-12);
                // ||A||_K = 0.5 * ||v||_2 => scale ||v||_2 = 2 * delta_link
                let mod_fac = 0.70 + 0.28 * ((a as f64 * 0.9 + s as f64 * 0.3 + phase_seed).cos().abs());
                let scale = (2.0 * delta_target * mod_fac) / vn;
                for z in &mut v {
                    *z *= scale;
                }
                let a_mat = i_lincomb(n_colors, &basis, &v);
                let k_norm = (0.5 * mat_frob_sq(&a_mat)).sqrt();
                if k_norm > max_link_k {
                    max_link_k = k_norm;
                }
                let u = mat_exp_c(n_colors, &a_mat);
                let ad = adjoint_matrix(n_colors, &basis, &u);
                u_links.push(u);
                ad_links.push(ad);
                a_coords.push(v);
            }
        }
    }

    let find_root = |r: Site4| -> usize { pos12.iter().position(|&p| p == r).unwrap() };
    let r_1100 = find_root([1, 1, 0, 0]);
    let r_0011 = find_root([0, 0, 1, 1]);
    let r_1010 = find_root([1, 0, 1, 0]);
    let r_010m = find_root([0, 1, 0, -1]);
    let r_1001 = find_root([1, 0, 0, 1]);
    let r_100m = find_root([1, 0, 0, -1]);

    let mut site_transport_ad = vec![Vec::new(); lat.n_sites];
    for (b, &orig) in lat.coarse_origin_site.iter().enumerate() {
        for j in 0..16 {
            let s = lat.block_members[b][j];
            let u_path = if j == 0 {
                id_c.clone()
            } else if j <= 12 {
                u_links[orig * 12 + (j - 1)].clone()
            } else if j == 13 {
                let mid = lat.fwd[orig][r_1100];
                mat_mul_c(n_colors, &u_links[orig * 12 + r_1100], &u_links[mid * 12 + r_0011])
            } else if j == 14 {
                let mid = lat.fwd[orig][r_1010];
                mat_mul_c(n_colors, &u_links[orig * 12 + r_1010], &u_links[mid * 12 + r_010m])
            } else {
                let mid = lat.fwd[orig][r_1001];
                mat_mul_c(n_colors, &u_links[orig * 12 + r_1001], &u_links[mid * 12 + r_100m])
            };
            site_transport_ad[s] = adjoint_matrix(n_colors, &basis, &u_path);
        }
    }

    (
        GaugeConfig {
            d_g,
            basis,
            u_links,
            ad_links,
            site_transport_ad,
            max_link_norm_k: max_link_k,
        },
        a_coords,
    )
}

// =================================================================================================
// PART 1: NON-HERMITIAN A_fluct != 0 FADDEEV-POPOV SINGULAR-VALUE FLOOR
// =================================================================================================

/// Build the exact real d_G x d_G adjoint operator X = ad_A in the basis {i T^a}:
///   (ad_A w)_a = sum_{b,c} f_{cab} v_c w_b.
fn ad_matrix_from_coords(d_g: usize, f_abc: &[(usize, usize, usize, f64)], v: &[f64]) -> Vec<f64> {
    let mut x = vec![0.0f64; d_g * d_g];
    for &(c, a, b, fcab) in f_abc {
        x[a * d_g + b] += fcab * v[c];
    }
    x
}

/// Exact inverse-differential operators B_-(X) = X / (e^X - I) and B_+(X) = X / (I - e^{-X}) = B_-(X) + X.
fn bernoulli_b_minus_plus(d_g: usize, x: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut e_mat = vec![0.0f64; d_g * d_g];
    let mut term = vec![0.0f64; d_g * d_g];
    for i in 0..d_g {
        e_mat[i * d_g + i] = 1.0;
        term[i * d_g + i] = 1.0;
    }
    for k in 1..=22usize {
        term = real_mat_mul(d_g, &term, x);
        let inv = 1.0 / ((k + 1) as f64);
        for v in &mut term {
            *v *= inv;
        }
        for i in 0..(d_g * d_g) {
            e_mat[i] += term[i];
        }
    }
    let b_minus = real_mat_inv(d_g, &e_mat);
    let mut b_plus = b_minus.clone();
    for i in 0..(d_g * d_g) {
        b_plus[i] += x[i];
    }
    (b_minus, b_plus)
}

/// Verify analytical gauge variation delta_omega A_e = B_-(ad_A) omega(x) - B_+(ad_A) Ad(U_bg) omega(y)
/// against direct 4th-order central finite difference of log(e^{t omega(x)} e^A e^{-t Ad(U_bg) omega(y)}).
fn verify_nonhermitian_fp_link_fd(n_colors: usize, delta_bg: f64, delta_fluct: f64) -> f64 {
    let basis = herm_basis(n_colors);
    let d_g = basis.len();
    let f_abc = structure_constants(n_colors, &basis);
    let make_vec = |seed: f64, norm_k: f64| -> Vec<f64> {
        let mut v: Vec<f64> = (0..d_g).map(|c| ((c as f64) * 1.13 + seed).sin()).collect();
        let vn = v.iter().map(|z| z * z).sum::<f64>().sqrt();
        for z in &mut v {
            *z *= (2.0 * norm_k) / vn;
        }
        v
    };
    let v_bg = make_vec(0.41, delta_bg);
    let v_fl = make_vec(1.73, delta_fluct);
    let w_x = make_vec(2.29, 0.35);
    let w_y = make_vec(3.11, 0.31);

    let u_bg = mat_exp_c(n_colors, &i_lincomb(n_colors, &basis, &v_bg));
    let ad_bg = adjoint_matrix(n_colors, &basis, &u_bg);
    let a_mat = i_lincomb(n_colors, &basis, &v_fl);
    let e_a = mat_exp_c(n_colors, &a_mat);

    let mut ad_wy = vec![0.0f64; d_g];
    for i in 0..d_g {
        for j in 0..d_g {
            ad_wy[i] += ad_bg[i * d_g + j] * w_y[j];
        }
    }
    let ad_a = ad_matrix_from_coords(d_g, &f_abc, &v_fl);
    let (bm, bp) = bernoulli_b_minus_plus(d_g, &ad_a);
    let mut da_an = vec![0.0f64; d_g];
    for i in 0..d_g {
        for j in 0..d_g {
            da_an[i] += bm[i * d_g + j] * w_x[j] - bp[i * d_g + j] * ad_wy[j];
        }
    }

    let eval_a_t = |t: f64| -> Vec<f64> {
        let tx: Vec<f64> = w_x.iter().map(|&z| t * z).collect();
        let ty: Vec<f64> = ad_wy.iter().map(|&z| -t * z).collect();
        let ex = mat_exp_c(n_colors, &i_lincomb(n_colors, &basis, &tx));
        let ey = mat_exp_c(n_colors, &i_lincomb(n_colors, &basis, &ty));
        let prod = mat_mul_c(n_colors, &mat_mul_c(n_colors, &ex, &e_a), &ey);
        let lg = mat_log_su_c(n_colors, &prod);
        extract_su_coords(n_colors, &basis, &lg)
    };
    let h1 = 1e-4;
    let h2 = 5e-5;
    let p1 = eval_a_t(h1);
    let m1 = eval_a_t(-h1);
    let p2 = eval_a_t(h2);
    let m2 = eval_a_t(-h2);
    let mut err_sq = 0.0f64;
    let mut ref_sq = 0.0f64;
    for i in 0..d_g {
        let d1 = (p1[i] - m1[i]) / (2.0 * h1);
        let d2 = (p2[i] - m2[i]) / (2.0 * h2);
        let fd = (4.0 * d2 - d1) / 3.0;
        err_sq += (fd - da_an[i]).powi(2);
        ref_sq += da_an[i].powi(2);
    }
    err_sq.sqrt() / ref_sq.sqrt().max(1e-12)
}

/// Build the EXACT dense non-Hermitian lattice Faddeev-Popov matrix M_FP(U_bg, A_fluct)
/// on `lat` for arbitrary A_fluct != 0.
fn build_dense_nonhermitian_fp(
    lat: &D4Lattice,
    bg: &GaugeConfig,
    fluct_coords: &[Vec<f64>],
    f_abc: &[(usize, usize, usize, f64)],
    gamma_gh: f64,
) -> Vec<f64> {
    let d_g = bg.d_g;
    let dim = lat.n_sites * d_g;
    let mut m = vec![0.0f64; dim * dim];

    for s in 0..lat.n_sites {
        for a in 0..12 {
            let e = s * 12 + a;
            let s_next = lat.fwd[s][a];
            let ade = &bg.ad_links[e];
            let ad_a = ad_matrix_from_coords(d_g, f_abc, &fluct_coords[e]);
            let (bm, bp) = bernoulli_b_minus_plus(d_g, &ad_a);
            // G_e omega = B_-(ad_A) omega(s) - B_+(ad_A) Ad(U_bg,e) omega(s_next)
            // D_0^{cov} adds +G_e at site s and -Ad(U_bg,e)^T G_e at site s_next!
            let bp_ad = real_mat_mul(d_g, &bp, ade);
            // Ad^T B_- and Ad^T B_+ Ad
            let mut ad_t = vec![0.0f64; d_g * d_g];
            for i in 0..d_g {
                for j in 0..d_g {
                    ad_t[i * d_g + j] = ade[j * d_g + i];
                }
            }
            let adt_bm = real_mat_mul(d_g, &ad_t, &bm);
            let adt_bp_ad = real_mat_mul(d_g, &ad_t, &bp_ad);

            for i in 0..d_g {
                for j in 0..d_g {
                    m[(s * d_g + i) * dim + (s * d_g + j)] += bm[i * d_g + j];
                    m[(s * d_g + i) * dim + (s_next * d_g + j)] -= bp_ad[i * d_g + j];
                    m[(s_next * d_g + i) * dim + (s * d_g + j)] -= adt_bm[i * d_g + j];
                    m[(s_next * d_g + i) * dim + (s_next * d_g + j)] += adt_bp_ad[i * d_g + j];
                }
            }
        }
    }

    // Add Hermitian block ghost projection gamma_gh * P_gh(U_bg)
    let w_blk = gamma_gh / 16.0;
    for b in 0..lat.n_coarse {
        for j in 0..16 {
            let sj = lat.block_members[b][j];
            let adj = &bg.site_transport_ad[sj];
            for jp in 0..16 {
                let sjp = lat.block_members[b][jp];
                let adjp = &bg.site_transport_ad[sjp];
                for i in 0..d_g {
                    for k in 0..d_g {
                        let mut acc = 0.0;
                        for r in 0..d_g {
                            acc += adj[r * d_g + i] * adjp[r * d_g + k];
                        }
                        m[(sj * d_g + i) * dim + (sjp * d_g + k)] += w_blk * acc;
                    }
                }
            }
        }
    }
    m
}

/// Pure outward-rounded interval evaluation of:
///   psi(delta_f) = delta_f + delta_f^3 / 8  (upper bound on |B_+(2 i delta_f) - 1| for 0 <= delta_f <= 1),
///   eta_even(delta_f) = delta_f^2 / 2       (upper bound on 1 - delta_f / tan(delta_f) for 0 <= delta_f <= 1),
///   c_FP(delta_bg) = (sqrt(c_FP(0)) - 2 sqrt(K_gh) delta_bg)^2,
///   sigma_FH_lo = (1 - eta_even(delta_f)) * c_FP(delta_bg) - 4 sqrt(3 * c_FP(delta_bg)) * delta_f.
fn eval_nonhermitian_fp_bounds_iv(delta_bg: f64, delta_f: f64) -> (f64, f64, f64, f64) {
    let c0 = Iv::point(C_FP_ZERO_IV);
    let kgh = Iv::point(K_GH);
    let dbg = Iv::point(delta_bg);
    let df = Iv::point(delta_f);
    let margin = c0.sqrt().sub(Iv::point(2.0).mul(kgh.sqrt()).mul(dbg));
    if margin.lo <= 0.0 {
        return (-1.0, f64::INFINITY, -1.0, -1.0);
    }
    let c_fp_bg = margin.sq();
    let psi_hi = df.add(df.pow_u32(3).scale_exact_pow2(0.125)).hi;
    let ostrowski_48_pen_hi = Iv::point(48.0).mul(Iv::point(psi_hi)).hi;
    let ostrowski_an_lo = c_fp_bg.sub(Iv::point(ostrowski_48_pen_hi)).lo;
    let alpha_even = Iv::ONE.sub(df.sq().scale_exact_pow2(0.5));
    let fh_lo = alpha_even
        .mul(c_fp_bg)
        .sub(Iv::point(4.0).mul(Iv::point(3.0).mul(c_fp_bg).sqrt()).mul(df))
        .lo;
    (c_fp_bg.lo, ostrowski_48_pen_hi, ostrowski_an_lo, fh_lo)
}

/// Compute pure-Iv uniform-in-volume non-Hermitian Gribov horizon delta_Gribov^{NH}
/// where BOTH delta_bg = delta_fluct = delta simultaneously give sigma_min^{FH}(delta) > 0.
fn certify_nonhermitian_gribov_horizon_iv() -> (f64, f64) {
    let mut lo = 0.01f64;
    let mut hi = 0.20f64;
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        let (_, _, _, fh_lo) = eval_nonhermitian_fp_bounds_iv(mid, mid);
        if fh_lo > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let delta_gribov_nh = (lo * 10000.0).floor() / 10000.0;
    let (_, _, _, fh_at_nh) = eval_nonhermitian_fp_bounds_iv(delta_gribov_nh, delta_gribov_nh);
    assert!(fh_at_nh > 0.0);
    // Also certify Hermitian delta_Gribov for reference
    let d_herm = Iv::point(C_FP_ZERO_IV)
        .sqrt()
        .div(Iv::point(2.0).mul(Iv::point(K_GH).sqrt()))
        .lo;
    (delta_gribov_nh, d_herm)
}

#[derive(Clone, Debug)]
struct NonHermitianFpSweepPoint {
    n_colors: usize,
    delta_bg: f64,
    delta_fluct: f64,
    max_fluct_norm_k: f64,
    non_hermiticity_rel: f64,
    lambda_min_herm: f64,
    sigma_min_live: f64,
    sym_part_min_eig: f64,
    delta_m_op_norm: f64,
    ostrowski_live_floor: f64,
    ostrowski_an_pen_ub: f64,
    ostrowski_an_floor: f64,
    fan_hoffman_an_floor: f64,
    det_sign: i32,
    log_abs_det: f64,
    ostrowski_live_holds: bool,
    fan_hoffman_holds: bool,
}

fn run_nonhermitian_fp_block16_sweep(n_colors: usize, delta_bg: f64) -> (f64, Vec<NonHermitianFpSweepPoint>) {
    let lat16 = D4Lattice::periodic_block_16();
    let (bg, _) = build_deterministic_config(&lat16, n_colors, delta_bg, 0.31);
    let f_abc = structure_constants(n_colors, &bg.basis);
    let d_g = bg.d_g;
    let dim = lat16.n_sites * d_g;

    let fd_err = verify_nonhermitian_fp_link_fd(n_colors, delta_bg, 0.035);
    assert!(fd_err < 1e-8, "Non-Hermitian FP link FD error too large: {fd_err}");

    let zero_fluct = vec![vec![0.0f64; d_g]; lat16.n_links];
    let m0 = build_dense_nonhermitian_fp(&lat16, &bg, &zero_fluct, &f_abc, GAMMA_GH);
    let eigs0 = dense_sym_eigs_jacobi(dim, &m0);
    let lam_min_0 = eigs0[0];

    let sweep_deltas = [0.0, 0.005, 0.010, 0.020, 0.035, 0.050, 0.080];
    let mut out = Vec::with_capacity(sweep_deltas.len());

    for &df in &sweep_deltas {
        let (fl_cfg, fl_coords) = build_deterministic_config(&lat16, n_colors, df, 1.97);
        let m = build_dense_nonhermitian_fp(&lat16, &bg, &fl_coords, &f_abc, GAMMA_GH);

        // Non-Hermiticity ||M - M^T||_F / ||M||_F
        let mut skew_sq = 0.0f64;
        let mut norm_sq = 0.0f64;
        let mut m_sym = vec![0.0f64; dim * dim];
        let mut dm = vec![0.0f64; dim * dim];
        for i in 0..dim {
            for j in 0..dim {
                let mij = m[i * dim + j];
                let mji = m[j * dim + i];
                norm_sq += mij * mij;
                skew_sq += (mij - mji).powi(2);
                m_sym[i * dim + j] = 0.5 * (mij + mji);
                dm[i * dim + j] = mij - m0[i * dim + j];
            }
        }
        let non_herm_rel = skew_sq.sqrt() / norm_sq.sqrt().max(1e-12);

        // Exact M^T M and Delta M^T Delta M
        let mut mtm = vec![0.0f64; dim * dim];
        let mut dmtdm = vec![0.0f64; dim * dim];
        for i in 0..dim {
            for j in i..dim {
                let mut acc_m = 0.0;
                let mut acc_d = 0.0;
                for k in 0..dim {
                    acc_m += m[k * dim + i] * m[k * dim + j];
                    acc_d += dm[k * dim + i] * dm[k * dim + j];
                }
                mtm[i * dim + j] = acc_m;
                mtm[j * dim + i] = acc_m;
                dmtdm[i * dim + j] = acc_d;
                dmtdm[j * dim + i] = acc_d;
            }
        }
        let mtm_eigs = dense_sym_eigs_jacobi(dim, &mtm);
        let sigma_min = mtm_eigs[0].max(0.0).sqrt();
        let dmtdm_eigs = dense_sym_eigs_jacobi(dim, &dmtdm);
        let dm_op_norm = dmtdm_eigs[dim - 1].max(0.0).sqrt();
        let sym_eigs = dense_sym_eigs_jacobi(dim, &m_sym);
        let sym_min_eig = sym_eigs[0];
        let (det_sign, log_abs_det) = dense_lu_det_sign(dim, &m);

        let ostrowski_live_floor = lam_min_0 - dm_op_norm;
        let (_, ost_pen_ub, ost_an_lo, fh_an_lo) = eval_nonhermitian_fp_bounds_iv(delta_bg, df);
        let ost_live_holds = sigma_min >= ostrowski_live_floor - 1e-11 && ostrowski_live_floor > 0.0;
        let fh_holds = sigma_min >= sym_min_eig - 1e-11 && sym_min_eig >= fh_an_lo - 1e-11 && fh_an_lo > 0.0;

        assert!(ost_live_holds, "Ostrowski live bound failed for SU({n_colors}) df={df}");
        assert!(fh_holds, "Fan-Hoffman bound failed for SU({n_colors}) df={df}");
        assert_eq!(det_sign, 1, "Non-Hermitian det(M_FP) sign must remain +1 inside ball");

        out.push(NonHermitianFpSweepPoint {
            n_colors,
            delta_bg,
            delta_fluct: df,
            max_fluct_norm_k: fl_cfg.max_link_norm_k,
            non_hermiticity_rel: non_herm_rel,
            lambda_min_herm: lam_min_0,
            sigma_min_live: sigma_min,
            sym_part_min_eig: sym_min_eig,
            delta_m_op_norm: dm_op_norm,
            ostrowski_live_floor,
            ostrowski_an_pen_ub: ost_pen_ub,
            ostrowski_an_floor: ost_an_lo,
            fan_hoffman_an_floor: fh_an_lo,
            det_sign,
            log_abs_det,
            ostrowski_live_holds: ost_live_holds,
            fan_hoffman_holds: fh_holds,
        });
    }
    (fd_err, out)
}

#[derive(Clone, Debug)]
struct LiveL4NonHermitianFp {
    n_colors: usize,
    dim_ghost: usize,
    delta_bg: f64,
    delta_fluct: f64,
    non_hermiticity_probe: f64,
    lambda_min_herm_l4: f64,
    sigma_min_live_l4: f64,
    delta_m_op_norm_l4: f64,
    ostrowski_live_floor_l4: f64,
    fan_hoffman_uniform_floor_l4: f64,
    ritz_res_sigma_sq: f64,
    bounds_verified: bool,
}

fn run_live_l4_nonhermitian_fp(torus4: &D4Lattice, n_colors: usize, delta_bg: f64, delta_fluct: f64) -> LiveL4NonHermitianFp {
    let (bg, _) = build_deterministic_config(torus4, n_colors, delta_bg, 0.31);
    let (_, fl_coords) = build_deterministic_config(torus4, n_colors, delta_fluct, 1.97);
    let f_abc = structure_constants(n_colors, &bg.basis);
    let d_g = bg.d_g;
    let dim = torus4.n_sites * d_g;

    // Precompute link blocks B_-(ad_A), B_+(ad_A) Ad(U_bg), Ad^T B_-, Ad^T B_+ Ad
    let mut b_minus_links = Vec::with_capacity(torus4.n_links);
    let mut bp_ad_links = Vec::with_capacity(torus4.n_links);
    let mut adt_bm_links = Vec::with_capacity(torus4.n_links);
    let mut adt_bp_ad_links = Vec::with_capacity(torus4.n_links);
    for e in 0..torus4.n_links {
        let ade = &bg.ad_links[e];
        let ad_a = ad_matrix_from_coords(d_g, &f_abc, &fl_coords[e]);
        let (bm, bp) = bernoulli_b_minus_plus(d_g, &ad_a);
        let bp_ad = real_mat_mul(d_g, &bp, ade);
        let mut ad_t = vec![0.0f64; d_g * d_g];
        for i in 0..d_g {
            for j in 0..d_g {
                ad_t[i * d_g + j] = ade[j * d_g + i];
            }
        }
        let adt_bm = real_mat_mul(d_g, &ad_t, &bm);
        let adt_bp_ad = real_mat_mul(d_g, &ad_t, &bp_ad);
        b_minus_links.push(bm);
        bp_ad_links.push(bp_ad);
        adt_bm_links.push(adt_bm);
        adt_bp_ad_links.push(adt_bp_ad);
    }

    let apply_p_gh = |x: &[f64], y: &mut [f64], b_avg: &mut [f64]| {
        for v in b_avg.iter_mut() {
            *v = 0.0;
        }
        for s in 0..torus4.n_sites {
            let b = torus4.block_of_site[s];
            let tad = &bg.site_transport_ad[s];
            let xs = &x[(s * d_g)..((s + 1) * d_g)];
            let dst = &mut b_avg[(b * d_g)..((b + 1) * d_g)];
            for i in 0..d_g {
                let mut acc = 0.0;
                for j in 0..d_g {
                    acc += tad[i * d_g + j] * xs[j];
                }
                dst[i] += acc;
            }
        }
        let w = GAMMA_GH / 16.0;
        for s in 0..torus4.n_sites {
            let b = torus4.block_of_site[s];
            let tad = &bg.site_transport_ad[s];
            let src = &b_avg[(b * d_g)..((b + 1) * d_g)];
            for j in 0..d_g {
                let mut acc = 0.0;
                for i in 0..d_g {
                    acc += tad[i * d_g + j] * src[i];
                }
                y[s * d_g + j] += w * acc;
            }
        }
    };

    let apply_m0 = |x: &[f64], y: &mut [f64], b_avg: &mut [f64]| {
        for v in y.iter_mut() {
            *v = 0.0;
        }
        for s in 0..torus4.n_sites {
            for c in 0..d_g {
                y[s * d_g + c] += 24.0 * x[s * d_g + c];
            }
            for a in 0..12 {
                let s_next = torus4.fwd[s][a];
                let ade = &bg.ad_links[s * 12 + a];
                for i in 0..d_g {
                    for j in 0..d_g {
                        let v = ade[i * d_g + j];
                        y[s * d_g + i] -= v * x[s_next * d_g + j];
                        y[s_next * d_g + j] -= v * x[s * d_g + i];
                    }
                }
            }
        }
        apply_p_gh(x, y, b_avg);
    };

    let apply_m = |x: &[f64], y: &mut [f64], b_avg: &mut [f64]| {
        for v in y.iter_mut() {
            *v = 0.0;
        }
        for s in 0..torus4.n_sites {
            for a in 0..12 {
                let e = s * 12 + a;
                let sn = torus4.fwd[s][a];
                let bm = &b_minus_links[e];
                let bpa = &bp_ad_links[e];
                let abm = &adt_bm_links[e];
                let abpa = &adt_bp_ad_links[e];
                for i in 0..d_g {
                    let mut ys = 0.0;
                    let mut yn = 0.0;
                    for j in 0..d_g {
                        let xsj = x[s * d_g + j];
                        let xnj = x[sn * d_g + j];
                        ys += bm[i * d_g + j] * xsj - bpa[i * d_g + j] * xnj;
                        yn += -abm[i * d_g + j] * xsj + abpa[i * d_g + j] * xnj;
                    }
                    y[s * d_g + i] += ys;
                    y[sn * d_g + i] += yn;
                }
            }
        }
        apply_p_gh(x, y, b_avg);
    };

    let apply_mt = |x: &[f64], y: &mut [f64], b_avg: &mut [f64]| {
        for v in y.iter_mut() {
            *v = 0.0;
        }
        for s in 0..torus4.n_sites {
            for a in 0..12 {
                let e = s * 12 + a;
                let sn = torus4.fwd[s][a];
                let bm = &b_minus_links[e];
                let bpa = &bp_ad_links[e];
                let abm = &adt_bm_links[e];
                let abpa = &adt_bp_ad_links[e];
                for j in 0..d_g {
                    let mut ys = 0.0;
                    let mut yn = 0.0;
                    for i in 0..d_g {
                        let xsi = x[s * d_g + i];
                        let xni = x[sn * d_g + i];
                        ys += bm[i * d_g + j] * xsi - abm[i * d_g + j] * xni;
                        yn += -bpa[i * d_g + j] * xsi + abpa[i * d_g + j] * xni;
                    }
                    y[s * d_g + j] += ys;
                    y[sn * d_g + j] += yn;
                }
            }
        }
        apply_p_gh(x, y, b_avg);
    };

    // Measure non-Hermiticity probe |(M - M^T) u| / |M u|
    let mut b_tmp = vec![0.0f64; torus4.n_coarse * d_g];
    let probe: Vec<f64> = (0..dim).map(|i| ((i as f64) * 0.43 + 0.17).sin()).collect();
    let mut mp = vec![0.0f64; dim];
    let mut mtp = vec![0.0f64; dim];
    apply_m(&probe, &mut mp, &mut b_tmp);
    apply_mt(&probe, &mut mtp, &mut b_tmp);
    let non_herm_probe = (0..dim).map(|i| (mp[i] - mtp[i]).powi(2)).sum::<f64>().sqrt()
        / mp.iter().map(|z| z * z).sum::<f64>().sqrt().max(1e-12);
    assert!(non_herm_probe > 1e-4, "L=4 FP operator must be genuinely non-Hermitian");

    // 1. lambda_min(M_0)
    let mut b_avg0 = vec![0.0f64; torus4.n_coarse * d_g];
    let (lam_min_0, res0, _) = run_reorth_lanczos_extremal(
        dim,
        |x, y| apply_m0(x, y, &mut b_avg0),
        false,
        72,
        4,
        1e-9,
    );
    assert!(res0 < 1e-7);

    // 2. sigma_min(M)^2 = lambda_min(M^T M)
    let mut tmp = vec![0.0f64; dim];
    let mut b_avg1 = vec![0.0f64; torus4.n_coarse * d_g];
    let (sig_sq, res_sig, _) = run_reorth_lanczos_extremal(
        dim,
        |x, y| {
            apply_m(x, &mut tmp, &mut b_avg1);
            apply_mt(&tmp, y, &mut b_avg1);
        },
        false,
        96,
        6,
        1e-7,
    );
    let sigma_min = sig_sq.max(0.0).sqrt();

    // 3. ||Delta M||_2^2 = lambda_max((M - M_0)^T (M - M_0))
    let mut tmp_m = vec![0.0f64; dim];
    let mut tmp_0 = vec![0.0f64; dim];
    let mut tmp_d = vec![0.0f64; dim];
    let mut tmp_mt = vec![0.0f64; dim];
    let mut tmp_0t = vec![0.0f64; dim];
    let mut b_avg2 = vec![0.0f64; torus4.n_coarse * d_g];
    let (dm_sq, _, _) = run_reorth_lanczos_extremal(
        dim,
        |x, y| {
            apply_m(x, &mut tmp_m, &mut b_avg2);
            apply_m0(x, &mut tmp_0, &mut b_avg2);
            for i in 0..dim {
                tmp_d[i] = tmp_m[i] - tmp_0[i];
            }
            apply_mt(&tmp_d, &mut tmp_mt, &mut b_avg2);
            apply_m0(&tmp_d, &mut tmp_0t, &mut b_avg2);
            for i in 0..dim {
                y[i] = tmp_mt[i] - tmp_0t[i];
            }
        },
        true,
        56,
        3,
        1e-7,
    );
    let dm_op_norm = dm_sq.max(0.0).sqrt();
    let ost_live_floor = lam_min_0 - dm_op_norm;
    let (_, _, _, fh_lo) = eval_nonhermitian_fp_bounds_iv(delta_bg, delta_fluct);
    let bounds_verified = sigma_min >= ost_live_floor - 1e-7
        && ost_live_floor > 0.0
        && sigma_min >= fh_lo - 1e-7
        && fh_lo > 0.0;
    assert!(bounds_verified, "Live L=4 non-Hermitian FP bounds failed for SU({n_colors})");

    LiveL4NonHermitianFp {
        n_colors,
        dim_ghost: dim,
        delta_bg,
        delta_fluct,
        non_hermiticity_probe: non_herm_probe,
        lambda_min_herm_l4: lam_min_0,
        sigma_min_live_l4: sigma_min,
        delta_m_op_norm_l4: dm_op_norm,
        ostrowski_live_floor_l4: ost_live_floor,
        fan_hoffman_uniform_floor_l4: fh_lo,
        ritz_res_sigma_sq: res_sig,
        bounds_verified,
    }
}

// =================================================================================================
// PART 2: EXACT NONLINEAR 16-TO-1 BLOCK-AVERAGING MAP Q_block(U) & JACOBIAN D Q_block(U)
// =================================================================================================

/// Directed step along fine link `link_id` with orientation `dir` (+1 forward U_e, -1 backward U_e^dag).
#[derive(Clone, Copy, Debug)]
struct PathStep {
    link_id: usize,
    forward: bool,
}

/// Exact 16 parallel-transported fine paths P_{y, mu, j} connecting coarse site y to y + 2 r_mu.
fn build_coarse_link_paths(torus4: &D4Lattice, coarse_b: usize, mu: usize) -> [Vec<PathStep>; 16] {
    let pos12 = d4_pos_roots_12();
    let find_root = |r: Site4| -> usize { pos12.iter().position(|&p| p == r).unwrap() };
    let r_1100 = find_root([1, 1, 0, 0]);
    let r_0011 = find_root([0, 0, 1, 1]);
    let r_1010 = find_root([1, 0, 1, 0]);
    let r_010m = find_root([0, 1, 0, -1]);
    let r_1001 = find_root([1, 0, 0, 1]);
    let r_100m = find_root([1, 0, 0, -1]);

    let orig = torus4.coarse_origin_site[coarse_b];
    let orig_mid = torus4.fwd[orig][mu];
    let orig_dst = torus4.fwd[orig_mid][mu];

    let tree_steps = |root_site: usize, j: usize| -> Vec<PathStep> {
        if j == 0 {
            vec![]
        } else if j <= 12 {
            vec![PathStep {
                link_id: root_site * 12 + (j - 1),
                forward: true,
            }]
        } else if j == 13 {
            let mid = torus4.fwd[root_site][r_1100];
            vec![
                PathStep { link_id: root_site * 12 + r_1100, forward: true },
                PathStep { link_id: mid * 12 + r_0011, forward: true },
            ]
        } else if j == 14 {
            let mid = torus4.fwd[root_site][r_1010];
            vec![
                PathStep { link_id: root_site * 12 + r_1010, forward: true },
                PathStep { link_id: mid * 12 + r_010m, forward: true },
            ]
        } else {
            let mid = torus4.fwd[root_site][r_1001];
            vec![
                PathStep { link_id: root_site * 12 + r_1001, forward: true },
                PathStep { link_id: mid * 12 + r_100m, forward: true },
            ]
        }
    };

    let mut out: Vec<Vec<PathStep>> = Vec::with_capacity(16);
    for j in 0..16 {
        let mut steps = tree_steps(orig, j);
        // Current fine site after tree_steps(orig, j)
        let s_start = torus4.block_members[coarse_b][j];
        let s_mid = torus4.fwd[s_start][mu];
        steps.push(PathStep { link_id: s_start * 12 + mu, forward: true });
        steps.push(PathStep { link_id: s_mid * 12 + mu, forward: true });
        let back_tree = tree_steps(orig_dst, j);
        for st in back_tree.into_iter().rev() {
            steps.push(PathStep { link_id: st.link_id, forward: !st.forward });
        }
        out.push(steps);
    }
    out.try_into().unwrap()
}

/// Evaluate exact nonlinear polar/geodesic block average Q_block(U) and linearized Q_lin(A).
fn eval_q_block_single(
    n_colors: usize,
    paths: &[Vec<PathStep>; 16],
    u_links: &[Vec<C64>],
) -> (Vec<C64>, Vec<C64>, Vec<C64>, Vec<C64>, Vec<C64>) {
    let mut s_avg = vec![C64::ZERO; n_colors * n_colors];
    for path in paths.iter() {
        let mut p = mat_id_c(n_colors);
        for st in path {
            let factor = if st.forward {
                u_links[st.link_id].clone()
            } else {
                mat_dag_c(n_colors, &u_links[st.link_id])
            };
            p = mat_mul_c(n_colors, &p, &factor);
        }
        for i in 0..(n_colors * n_colors) {
            s_avg[i] = s_avg[i].add(p[i].scale(1.0 / 16.0));
        }
    }
    let (q, h, h_inv, v) = polar_su_project(n_colors, &s_avg);
    (q, s_avg, h, h_inv, v)
}

fn eval_q_lin_single(d_g: usize, paths: &[Vec<PathStep>; 16], a_coords: &[Vec<f64>]) -> Vec<f64> {
    let mut out = vec![0.0f64; d_g];
    for path in paths.iter() {
        for st in path {
            let sgn = if st.forward { 1.0 / 16.0 } else { -1.0 / 16.0 };
            for c in 0..d_g {
                out[c] += sgn * a_coords[st.link_id][c];
            }
        }
    }
    out
}

/// Exact analytical Jacobian J_Q(U) of shape (d_g x (active_links.len() * d_g)) for one coarse link.
fn compute_exact_q_jacobian_single(
    n_colors: usize,
    basis: &[Vec<C64>],
    paths: &[Vec<PathStep>; 16],
    u_links: &[Vec<C64>],
    active_links: &[usize],
) -> (Vec<f64>, Vec<C64>) {
    let d_g = basis.len();
    let n_in = active_links.len() * d_g;
    let (q, s_avg, h, h_inv, v) = eval_q_block_single(n_colors, paths, u_links);

    // Precompute prefixes and suffixes for each of the 16 paths
    let mut prefixes: Vec<Vec<Vec<C64>>> = Vec::with_capacity(16);
    let mut suffixes: Vec<Vec<Vec<C64>>> = Vec::with_capacity(16);
    for path in paths.iter() {
        let len = path.len();
        let mut pref = vec![mat_id_c(n_colors); len + 1];
        for idx in 0..len {
            let fac = if path[idx].forward {
                u_links[path[idx].link_id].clone()
            } else {
                mat_dag_c(n_colors, &u_links[path[idx].link_id])
            };
            pref[idx + 1] = mat_mul_c(n_colors, &pref[idx], &fac);
        }
        let mut suff = vec![mat_id_c(n_colors); len + 1];
        for idx in (0..len).rev() {
            let fac = if path[idx].forward {
                u_links[path[idx].link_id].clone()
            } else {
                mat_dag_c(n_colors, &u_links[path[idx].link_id])
            };
            suff[idx] = mat_mul_c(n_colors, &fac, &suff[idx + 1]);
        }
        prefixes.push(pref);
        suffixes.push(suff);
    }

    let i_basis: Vec<Vec<C64>> = (0..d_g)
        .map(|b| {
            let mut e = vec![0.0f64; d_g];
            e[b] = 1.0;
            i_lincomb(n_colors, basis, &e)
        })
        .collect();

    let mut jac = vec![0.0f64; d_g * n_in];
    for (li, &link_id) in active_links.iter().enumerate() {
        let u_e = &u_links[link_id];
        let u_e_dag = mat_dag_c(n_colors, u_e);
        for b in 0..d_g {
            // Left-trivialized perturbation U_e(t) = exp(t i T^b) U_e
            // => dU_e = (i T^b) U_e, d(U_e^dag) = -U_e^dag (i T^b)
            let du_fwd = mat_mul_c(n_colors, &i_basis[b], u_e);
            let du_bwd = mat_scale_c(&mat_mul_c(n_colors, &u_e_dag, &i_basis[b]), -1.0);
            let mut ds = vec![C64::ZERO; n_colors * n_colors];
            for (pj, path) in paths.iter().enumerate() {
                for (step_idx, st) in path.iter().enumerate() {
                    if st.link_id == link_id {
                        let d_fac = if st.forward { &du_fwd } else { &du_bwd };
                        let term = mat_mul_c(
                            n_colors,
                            &mat_mul_c(n_colors, &prefixes[pj][step_idx], d_fac),
                            &suffixes[pj][step_idx + 1],
                        );
                        for k in 0..(n_colors * n_colors) {
                            ds[k] = ds[k].add(term[k].scale(1.0 / 16.0));
                        }
                    }
                }
            }
            let omega = polar_su_frechet_omega(n_colors, &s_avg, &h, &h_inv, &v, &ds);
            let col_coords = extract_su_coords(n_colors, basis, &omega);
            let col = li * d_g + b;
            for a in 0..d_g {
                jac[a * n_in + col] = col_coords[a];
            }
        }
    }
    (jac, q)
}

#[derive(Clone, Debug)]
struct NonlinearBlockSweepPoint {
    n_colors: usize,
    delta: f64,
    max_link_norm_k: f64,
    unitarity_err: f64,
    det1_err: f64,
    gauge_cov_err: f64,
    jac_fd_rel_err: f64,
    sigma_min_single: f64,
    sigma_max_single: f64,
    cond_single: f64,
    delta_s_jac_single: f64,
    nl_remainder_norm_k: f64,
    nl_ratio_over_delta_sq: f64,
    c_nl_certified_ub: f64,
    nl_bound_holds: bool,
}

#[derive(Clone, Debug)]
struct NonlinearBlockSummary {
    n_colors: usize,
    n_active_links_single: usize,
    n_active_links_star12: usize,
    flat_sigma_single_exact: f64,
    flat_sigma_min_star12: f64,
    flat_sigma_max_star12: f64,
    curved_star12_delta: f64,
    curved_sigma_min_star12: f64,
    curved_sigma_max_star12: f64,
    curved_cond_star12: f64,
    c_nl_certified_ub_at_012: f64,
    max_jac_shift_per_delta_sq: f64,
    c_jac_link_ub: f64,
    c_jac_1loop_ub: f64,
    delta_jac_horizon: f64,
    sweep: Vec<NonlinearBlockSweepPoint>,
}

/// Certified pure-Iv analytical nonlinear remainder constant C_nl(N, delta_max) for
///   ||log(Q_block(e^A)) - Q_lin(A)||_K <= C_nl(N, delta_max) * ||A||_{inf,K}^2.
/// Exact real-axis unitary polar proof (zero complexification, zero D^2 F(0)=0 assumption):
///   1. On each path P_j of length L_j in {2, 4, 6}, the O(delta^2) Hermitian part (1/2) A_j^2
///      vanishes under skew(Delta) = (Delta - Delta^dag) / 2.
///   2. The surviving skew-Hermitian O(delta^2) BCH commutator sum (1/2) sum_{a<b} [X_a, X_b] has
///      Killing norm <= (L_j(L_j - 1) / 2) delta^2 (using ||ad_X||_op <= 2 ||X||_K for all SU(N)),
///      averaging over B_16 to (1/16) sum binom(L_j, 2) = 118 / 16 = 59 / 8 = 7.375.
///   3. Path-product degree >= 3 Taylor remainder averages (1/16) sum L_j^3 = 1424 / 16 = 89:
///      ||E^{(3)}||_K <= (89 / 6) r_0^2 delta^3 exp(6 r_0 delta).
///   4. Real-axis unitary polar bound for S = I + Delta with ||Delta||_2 <= s = (17/4) r_0 delta,
///      ||Delta||_K <= d_K = (17/4) delta, and H_S = -(1/32) sum (P_j - I)^dag (P_j - I) giving
///      ||H_S||_2 <= (19/2) r_0^2 delta^2:
///      S^dag S = I + E has ||E||_2 <= e = 2 ||H_S||_2 + s^2 = (593/16) r_0^2 delta^2 < 1, so
///      H_pol = (I + E)^{1/2} obeys ||H_pol^{-1} - I||_2 <= h_err = (1 - e)^{-1/2} - 1.
///      Since H_pol^{-1} - I is Hermitian, skew(V - I) = skew(Delta) + skew(Delta (H_pol^{-1} - I))
///      for V = S H_pol^{-1}, yielding ||skew(V - I) - skew(Delta)||_K <= d_K * h_err and
///      ||skew(V - I)||_K <= d_K * (1 + h_err). Every eigenangle of V obeys |theta_k| <= arcsin(s)
///      < pi/2, so |theta_k - sin(theta_k)| <= (s^2 / (6 (1 - s^2)^{3/2})) |sin(theta_k)|, hence
///      ||log V - skew(V - I)||_K <= (s^2 / (6 (1 - s^2)^{3/2})) d_K (1 + h_err). Traceless
///      projection onto su(N) is non-expansive in ||.||_K.
fn certify_c_nl_ub_iv(n_colors: usize, delta_max: f64) -> f64 {
    let r0 = if n_colors == 2 {
        Iv::ONE
    } else {
        Iv::point(2.0).div(Iv::point(3.0).sqrt())
    };
    let d_iv = Iv::point(delta_max);
    let r0_sq = r0.sq();
    let d_sq = d_iv.sq();
    let s_bar = Iv::rat(17.0, 4.0);
    let s_sq = s_bar.sq().mul(r0_sq).mul(d_sq);
    let e_coeff = Iv::rat(593.0, 16.0).mul(r0_sq);
    let e_iv = e_coeff.mul(d_sq);
    assert!(
        e_iv.hi < 1.0 && s_sq.hi < 1.0,
        "delta_max exceeds real-axis polar invertibility disk e = (593/16) r_0^2 delta^2 < 1"
    );

    let bch_lead = Iv::rat(59.0, 8.0);
    let tail_exp = Iv::rat(89.0, 6.0)
        .mul(r0_sq)
        .mul(d_iv)
        .mul(exp_iv_nonneg(Iv::point(6.0).mul(r0).mul(d_iv)));

    // Exact cancellation-free identity: h_err = (1 - e)^{-1/2} - 1 = e / (sqrt(1 - e) * (1 + sqrt(1 - e)))
    let sqrt_1_minus_e = Iv::ONE.sub(e_iv).sqrt();
    let h_err_over_d_sq = e_coeff.div(sqrt_1_minus_e.mul(Iv::ONE.add(sqrt_1_minus_e)));
    let h_err = h_err_over_d_sq.mul(d_sq);
    let polar_skew_term = s_bar.mul(h_err_over_d_sq).mul(d_iv);

    let one_minus_s_sq = Iv::ONE.sub(s_sq);
    let denom_log = Iv::point(6.0).mul(one_minus_s_sq).mul(one_minus_s_sq.sqrt());
    let log_term = s_bar
        .pow_u32(3)
        .mul(r0_sq)
        .mul(d_iv)
        .mul(Iv::ONE.add(h_err))
        .div(denom_log);

    bch_lead.add(tail_exp).add(polar_skew_term).add(log_term).hi
}

/// Pure-Iv N-dependent analytical 1-loop Jacobian coercivity shift bounds derived from
/// Lean Theorem 2 Part 4 (|log(lam / lam_0)| <= eps / (1 - eps) on d_G Gram eigenvalues of J_Q J_Q^T):
///   eps_rel(delta) = (19 / 8) r_0^2 delta^2 / (1 - (17/4) r_0 delta)^2
///   |Delta S_Jac,link| / delta^2 <= c_jac_link_ub(N, delta_max)
///                                 = (d_G / 2) * (19 / 8) r_0^2 / ((1 - s)^2 - (19 / 8) r_0^2 delta_max^2),
///   c_jac_1loop_ub(N, delta_max) = c_jac_link_ub(N, delta_max) / N (action-normalized for N / beta).
fn certify_c_jac_bounds_iv(n_colors: usize, delta_max: f64) -> (f64, f64) {
    let d_g = (n_colors * n_colors - 1) as f64;
    let n_iv = Iv::point(n_colors as f64);
    let r0 = if n_colors == 2 {
        Iv::ONE
    } else {
        Iv::point(2.0).div(Iv::point(3.0).sqrt())
    };
    let d_iv = Iv::point(delta_max);
    let s = Iv::rat(17.0, 4.0).mul(r0).mul(d_iv);
    let c_g = Iv::rat(19.0, 8.0).mul(r0.sq());
    let denom = Iv::ONE.sub(s).sq().sub(c_g.mul(d_iv.sq()));
    assert!(denom.lo > 0.0, "delta_max exceeds Jacobian Gram positivity radius");
    let c_link = Iv::point(0.5 * d_g).mul(c_g).div(denom);
    let c_1loop = c_link.div(n_iv);
    (c_link.hi, c_1loop.hi)
}

fn run_nonlinear_block_jacobian_audit(torus4: &D4Lattice, n_colors: usize) -> NonlinearBlockSummary {
    let paths0 = build_coarse_link_paths(torus4, 0, 0);
    let mut active_set = BTreeSet::new();
    for p in paths0.iter() {
        for st in p {
            active_set.insert(st.link_id);
        }
    }
    let active_single: Vec<usize> = active_set.into_iter().collect();

    // Build all 12 coarse links emanating from coarse site 0 (the 12-direction coarse star)
    let mut star_paths = Vec::with_capacity(12);
    let mut star_set = BTreeSet::new();
    for mu in 0..12 {
        let p = build_coarse_link_paths(torus4, 0, mu);
        for path in p.iter() {
            for st in path {
                star_set.insert(st.link_id);
            }
        }
        star_paths.push(p);
    }
    let active_star: Vec<usize> = star_set.into_iter().collect();

    let (flat_cfg, _) = build_deterministic_config(torus4, n_colors, 0.0, 0.0);
    let d_g = flat_cfg.d_g;
    let (j0_single, _) = compute_exact_q_jacobian_single(
        n_colors,
        &flat_cfg.basis,
        &paths0,
        &flat_cfg.u_links,
        &active_single,
    );
    let n_in_single = active_single.len() * d_g;
    let mut g0 = vec![0.0f64; d_g * d_g];
    for i in 0..d_g {
        for j in 0..d_g {
            let mut acc = 0.0;
            for k in 0..n_in_single {
                acc += j0_single[i * n_in_single + k] * j0_single[j * n_in_single + k];
            }
            g0[i * d_g + j] = acc;
        }
    }
    let g0_eigs = dense_sym_eigs_jacobi(d_g, &g0);
    let flat_sigma_single = g0_eigs[0].sqrt();
    let logdet_g0: f64 = g0_eigs.iter().map(|&e| e.ln()).sum();
    assert!((g0_eigs[d_g - 1].sqrt() - flat_sigma_single).abs() < 1e-12);

    // Helper for 12-direction coarse star Gram matrix G_star = J_star J_star^T (12 d_g x 12 d_g)
    let eval_star_svs = |cfg: &GaugeConfig| -> (f64, f64) {
        let m_out = 12 * d_g;
        let m_in = active_star.len() * d_g;
        let mut j_star = vec![0.0f64; m_out * m_in];
        for mu in 0..12 {
            let (j_mu, _) = compute_exact_q_jacobian_single(
                n_colors,
                &cfg.basis,
                &star_paths[mu],
                &cfg.u_links,
                &active_star,
            );
            for r in 0..d_g {
                for c in 0..m_in {
                    j_star[(mu * d_g + r) * m_in + c] = j_mu[r * m_in + c];
                }
            }
        }
        let mut gram = vec![0.0f64; m_out * m_out];
        for i in 0..m_out {
            for j in i..m_out {
                let mut acc = 0.0;
                for k in 0..m_in {
                    acc += j_star[i * m_in + k] * j_star[j * m_in + k];
                }
                gram[i * m_out + j] = acc;
                gram[j * m_out + i] = acc;
            }
        }
        let eigs = dense_sym_eigs_jacobi(m_out, &gram);
        (eigs[0].max(0.0).sqrt(), eigs[m_out - 1].max(0.0).sqrt())
    };
    let (flat_star_min, flat_star_max) = eval_star_svs(&flat_cfg);
    assert!(flat_star_min > 0.1, "Flat 12-link star Jacobian must have full rank");

    let star_delta = 0.035;
    let (curv_star_cfg, _) = build_deterministic_config(torus4, n_colors, star_delta, 0.77);
    let (curv_star_min, curv_star_max) = eval_star_svs(&curv_star_cfg);
    assert!(curv_star_min > 0.1);

    // Live gauge transformation g(s) for exact gauge covariance audit
    let mut g_site_u = Vec::with_capacity(torus4.n_sites);
    for s in 0..torus4.n_sites {
        let v: Vec<f64> = (0..d_g).map(|c| 0.35 * ((s as f64 * 0.67 + c as f64 * 1.29).sin())).collect();
        g_site_u.push(mat_exp_c(n_colors, &i_lincomb(n_colors, &flat_cfg.basis, &v)));
    }
    let orig0 = torus4.coarse_origin_site[0];
    let dst0 = torus4.fwd[torus4.fwd[orig0][0]][0];

    let sweep_deltas = [0.005, 0.010, 0.020, 0.050, 0.080, 0.120];
    let mut sweep = Vec::with_capacity(sweep_deltas.len());
    let mut max_jac_shift_per_delta_sq = 0.0f64;

    for &delta in &sweep_deltas {
        let (cfg, a_coords) = build_deterministic_config(torus4, n_colors, delta, 0.77);
        let (jac, q) = compute_exact_q_jacobian_single(
            n_colors,
            &cfg.basis,
            &paths0,
            &cfg.u_links,
            &active_single,
        );
        // Unitarity & det=1 checks
        let qdq = mat_mul_c(n_colors, &mat_dag_c(n_colors, &q), &q);
        let unitarity_err = mat_frob_sq(&mat_sub_c(&qdq, &mat_id_c(n_colors))).sqrt();
        let det1_err = mat_det_c(n_colors, &q).sub(C64::ONE).norm();
        assert!(unitarity_err < 1e-13 && det1_err < 1e-13);

        // Exact non-Abelian gauge covariance check Q(U^g) = g(y) Q(U) g(y + 2 r_0)^dag
        let mut u_gauge = Vec::with_capacity(torus4.n_links);
        for s in 0..torus4.n_sites {
            for a in 0..12 {
                let sn = torus4.fwd[s][a];
                let ug = mat_mul_c(
                    n_colors,
                    &mat_mul_c(n_colors, &g_site_u[s], &cfg.u_links[s * 12 + a]),
                    &mat_dag_c(n_colors, &g_site_u[sn]),
                );
                u_gauge.push(ug);
            }
        }
        let (q_g, _, _, _, _) = eval_q_block_single(n_colors, &paths0, &u_gauge);
        let q_exp = mat_mul_c(
            n_colors,
            &mat_mul_c(n_colors, &g_site_u[orig0], &q),
            &mat_dag_c(n_colors, &g_site_u[dst0]),
        );
        let gauge_cov_err = mat_frob_sq(&mat_sub_c(&q_g, &q_exp)).sqrt();
        assert!(gauge_cov_err < 1e-13, "Q_block gauge covariance violated: {gauge_cov_err}");

        // 4th-order central finite-difference verification of directional Jacobian J_Q(U)[eta]
        let eta: Vec<f64> = (0..n_in_single)
            .map(|k| 0.35 * ((k as f64) * 0.61 + 0.23).sin())
            .collect();
        let mut j_eta = vec![0.0f64; d_g];
        for i in 0..d_g {
            for k in 0..n_in_single {
                j_eta[i] += jac[i * n_in_single + k] * eta[k];
            }
        }
        let q_dag = mat_dag_c(n_colors, &q);
        let eval_dir = |t: f64| -> Vec<f64> {
            let mut u_p = cfg.u_links.clone();
            for (li, &link_id) in active_single.iter().enumerate() {
                let v: Vec<f64> = (0..d_g).map(|c| t * eta[li * d_g + c]).collect();
                let exp_v = mat_exp_c(n_colors, &i_lincomb(n_colors, &cfg.basis, &v));
                u_p[link_id] = mat_mul_c(n_colors, &exp_v, &cfg.u_links[link_id]);
            }
            let (qt, _, _, _, _) = eval_q_block_single(n_colors, &paths0, &u_p);
            let rel = mat_mul_c(n_colors, &qt, &q_dag);
            let lg = mat_log_su_c(n_colors, &rel);
            extract_su_coords(n_colors, &cfg.basis, &lg)
        };
        let h1 = 1e-4;
        let h2 = 5e-5;
        let p1 = eval_dir(h1);
        let m1 = eval_dir(-h1);
        let p2 = eval_dir(h2);
        let m2 = eval_dir(-h2);
        let mut fd_err_sq = 0.0f64;
        let mut ref_sq = 0.0f64;
        for i in 0..d_g {
            let d1 = (p1[i] - m1[i]) / (2.0 * h1);
            let d2 = (p2[i] - m2[i]) / (2.0 * h2);
            let fd = (4.0 * d2 - d1) / 3.0;
            fd_err_sq += (fd - j_eta[i]).powi(2);
            ref_sq += j_eta[i].powi(2);
        }
        let jac_fd_rel_err = fd_err_sq.sqrt() / ref_sq.sqrt().max(1e-12);
        assert!(jac_fd_rel_err < 1e-8, "Q_block Jacobian FD error too large: {jac_fd_rel_err}");

        // Singular values of J_Q(U)
        let mut g = vec![0.0f64; d_g * d_g];
        for i in 0..d_g {
            for j in 0..d_g {
                let mut acc = 0.0;
                for k in 0..n_in_single {
                    acc += jac[i * n_in_single + k] * jac[j * n_in_single + k];
                }
                g[i * d_g + j] = acc;
            }
        }
        let g_eigs = dense_sym_eigs_jacobi(d_g, &g);
        let sig_min = g_eigs[0].max(0.0).sqrt();
        let sig_max = g_eigs[d_g - 1].max(0.0).sqrt();
        let logdet_g: f64 = g_eigs.iter().map(|&e| e.ln()).sum();
        let delta_s_jac = -0.5 * (logdet_g - logdet_g0);
        let shift_ratio = delta_s_jac.abs() / (delta * delta).max(1e-12);
        if shift_ratio > max_jac_shift_per_delta_sq {
            max_jac_shift_per_delta_sq = shift_ratio;
        }

        // Exact nonlinear remainder ||log(Q_block(e^A)) - Q_lin(A)||_K
        let log_q = mat_log_su_c(n_colors, &q);
        let log_q_coords = extract_su_coords(n_colors, &cfg.basis, &log_q);
        let lin_coords = eval_q_lin_single(d_g, &paths0, &a_coords);
        let rem_coords_norm = (0..d_g)
            .map(|c| (log_q_coords[c] - lin_coords[c]).powi(2))
            .sum::<f64>()
            .sqrt();
        // Convert coordinate norm to Killing norm: ||A||_K = 0.5 * ||v||_2
        let nl_rem_k = 0.5 * rem_coords_norm;
        let d_eff = cfg.max_link_norm_k.max(1e-12);
        let nl_ratio = nl_rem_k / (d_eff * d_eff);
        let c_nl_ub = certify_c_nl_ub_iv(n_colors, delta);
        let nl_bound_holds = nl_rem_k <= c_nl_ub * d_eff * d_eff;
        assert!(nl_bound_holds, "Nonlinear block remainder bound failed for SU({n_colors}) delta={delta}");

        sweep.push(NonlinearBlockSweepPoint {
            n_colors,
            delta,
            max_link_norm_k: cfg.max_link_norm_k,
            unitarity_err,
            det1_err,
            gauge_cov_err,
            jac_fd_rel_err,
            sigma_min_single: sig_min,
            sigma_max_single: sig_max,
            cond_single: sig_max / sig_min,
            delta_s_jac_single: delta_s_jac,
            nl_remainder_norm_k: nl_rem_k,
            nl_ratio_over_delta_sq: nl_ratio,
            c_nl_certified_ub: c_nl_ub,
            nl_bound_holds,
        });
    }

    let c_nl_at_012 = certify_c_nl_ub_iv(n_colors, 0.12);
    // Real-axis polar invertibility horizon e = (593/16) r_0^2 delta^2 <= 0.90 (also implies s < 0.75)
    let r0 = if n_colors == 2 { 1.0 } else { 2.0 / 3.0f64.sqrt() };
    let delta_jac_horizon = ((0.90f64 * 16.0 / 593.0).sqrt() / r0 * 10000.0).floor() / 10000.0;
    // Rigorous N-dependent 1-loop Jacobian coercivity shift bound at operational radius delta = 0.08
    // AND hard assertion against every live measured single-link shift across the sweep up to 0.12!
    let (c_jac_link_ub_at_012, _) = certify_c_jac_bounds_iv(n_colors, 0.12);
    let (c_jac_link_ub, c_jac_1loop_ub) = certify_c_jac_bounds_iv(n_colors, 0.08);
    assert!(
        max_jac_shift_per_delta_sq <= c_jac_link_ub_at_012 && max_jac_shift_per_delta_sq <= c_jac_link_ub,
        "Live Jacobian shift {max_jac_shift_per_delta_sq} exceeded analytical bound {c_jac_link_ub} for SU({n_colors})"
    );

    NonlinearBlockSummary {
        n_colors,
        n_active_links_single: active_single.len(),
        n_active_links_star12: active_star.len(),
        flat_sigma_single_exact: flat_sigma_single,
        flat_sigma_min_star12: flat_star_min,
        flat_sigma_max_star12: flat_star_max,
        curved_star12_delta: star_delta,
        curved_sigma_min_star12: curv_star_min,
        curved_sigma_max_star12: curv_star_max,
        curved_cond_star12: curv_star_max / curv_star_min,
        c_nl_certified_ub_at_012: c_nl_at_012,
        max_jac_shift_per_delta_sq,
        c_jac_link_ub,
        c_jac_1loop_ub,
        delta_jac_horizon,
        sweep,
    }
}

// =================================================================================================
// PART 3: EXPLICIT 2-STEP ITERATED BALABAN RG COMPOSITION (a -> 2a -> 4a)
// =================================================================================================

#[derive(Clone, Debug)]
struct RgStepContract {
    step_index: usize,
    scale_label: &'static str,
    beta_in: f64,
    g_sq_in: f64,
    r_in: f64,
    r_admissible_max: f64,
    c0_nl_boson_lo: f64,
    fp_nh_shift_hi: f64,
    jac_shift_hi: f64,
    inherited_error_hi: f64,
    c_eff_lo: f64,
    coercivity_ratio_lo: f64,
    kappa_lf_killing_lo: f64,
    peierls_rate_lo: f64,
    beta_out_lo: f64,
    g_sq_out_hi: f64,
    e_out_hi: f64,
    r_out_hi: f64,
    contract_closed: bool,
}

#[derive(Clone, Debug)]
struct Iterated2StepBalabanResult {
    n_colors: usize,
    delta_gribov_herm: f64,
    delta_gribov_nh: f64,
    delta_jac_horizon: f64,
    r_in_step2_max: f64,
    c_nl_coarse_factor: f64,
    beta_uv_1step_herm_v220: f64,
    beta_uv_1step_nh: f64,
    beta_uv_2step: f64,
    beta_uv_2step_first_fail: f64,
    delta_0_opt: f64,
    step1: RgStepContract,
    step2: RgStepContract,
    contract_r1_le_rin2: bool,
    asymptotic_freedom_g0_lt_g1_lt_g2: bool,
    zero_lnbeta_double_spending: bool,
}

fn eval_bosonic_coercivity_iv(n_colors: usize, delta_iv: Iv) -> Option<(Iv, Iv, Iv)> {
    let n_iv = Iv::point(n_colors as f64);
    let lam_iv = Iv::rat((C_ALIAS_16_ZERO_IV * 1000.0).round(), 1000.0);
    let three = Iv::point(3.0);
    let r0 = if n_colors == 2 { Iv::ONE } else { Iv::point(2.0).div(three.sqrt()) };
    let x_f1 = three.mul(r0).mul(delta_iv);
    let curv_inner = Iv::ONE.sub(x_f1.sq().div(Iv::point(12.0)));
    if curv_inner.lo <= 0.0 {
        return None;
    }
    let curv_f1 = curv_inner.sqrt();
    let strang_pen = Iv::rat(5.0, 6.0).mul(delta_iv.sq());
    let eff_sqrt_lam = curv_f1.sub(strang_pen).mul(lam_iv.sqrt());
    let sqrt_m = Iv::rat(8.0, 3.0).sqrt().mul(delta_iv);
    let margin = eff_sqrt_lam.sub(sqrt_m);
    if margin.lo <= 0.0 {
        return None;
    }
    let c0_quad = lam_iv.div(n_iv);
    let c0_nl_boson = margin.sq().div(n_iv);
    let c_curv = Iv::point(if n_colors == 2 { 12.0 } else { 9.0 });
    let curv_lf = Iv::ONE.sub(delta_iv.sq().div(c_curv));
    if curv_lf.lo <= 0.0 {
        return None;
    }
    let kappa_lf = curv_lf.div(n_iv);
    Some((c0_quad, c0_nl_boson, kappa_lf))
}

fn evaluate_2step_balaban_at(
    n_colors: usize,
    beta_0: f64,
    delta_0: f64,
    delta_gribov_nh: f64,
    delta_jac_horizon: f64,
    c_jac_1loop_ub: f64,
    ln_mu_all_hi: f64,
    target_ratio: f64,
) -> Option<(RgStepContract, RgStepContract)> {
    let r_adm_max = delta_gribov_nh.min(delta_jac_horizon);
    if !(delta_0 > 0.0 && delta_0 < r_adm_max) {
        return None;
    }
    let n_iv = Iv::point(n_colors as f64);
    let pi_v = pi_iv();
    let ln2_iv = ln_iv_pos(Iv::point(2.0));
    let b0_iv = Iv::point(11.0).mul(n_iv).div(Iv::point(48.0).mul(pi_v.sq()));
    let b1_iv = Iv::point(34.0)
        .mul(n_iv.sq())
        .div(Iv::point(3.0).mul(Iv::point(16.0).mul(pi_v.sq()).sq()));
    let delta_1loop_beta = Iv::point(4.0).mul(n_iv).mul(b0_iv).mul(ln2_iv);
    // Exact 2-loop beta shift: Delta(1/g^2) = -2 b_1 g^2 ln 2 => Delta beta = -8 N^2 b_1 ln 2 / beta
    let c_rem_num = Iv::point(8.0)
        .mul(n_iv.sq())
        .mul(b1_iv)
        .mul(ln2_iv)
        .add(Iv::point(0.25).mul(n_iv));
    let theta_iv = Iv::rat((target_ratio * 1000.0).round(), 1000.0);

    // Use the EXACT certified nonlinear block-averaging remainder constant C_nl(N, delta_0)
    // proved in Part 2 (certify_c_nl_ub_iv) with zero unproved reduction factors.
    let c_nl_step1_iv = Iv::point(certify_c_nl_ub_iv(n_colors, delta_0));

    // -------------------- STEP 1: a -> 2a --------------------
    let b0_step = Iv::point(beta_0);
    let d0_iv = Iv::rat((delta_0 * 10000.0).round(), 10000.0);
    let (c0_quad, c0_nl_1, kappa_1) = eval_bosonic_coercivity_iv(n_colors, d0_iv)?;
    let (_, _, _, fh1_lo) = eval_nonhermitian_fp_bounds_iv(delta_0, delta_0);
    if !(fh1_lo > 0.0) {
        return None;
    }
    let c_fp_nh_1 = Iv::point(C_FP_QUAD_LO_HERM_UB)
        .mul(Iv::point(C_FP_ZERO_IV).div(Iv::point(fh1_lo)));
    let fp_shift_1 = c_fp_nh_1.mul(n_iv).div(b0_step);
    let (_, c_jac_1_ub) = certify_c_jac_bounds_iv(n_colors, delta_0);
    let jac_shift_1 = Iv::point(c_jac_1_ub.max(c_jac_1loop_ub)).mul(n_iv).div(b0_step);
    let c_eff_1 = c0_nl_1.sub(fp_shift_1).sub(jac_shift_1);
    let c_target = theta_iv.mul(c0_quad);
    if !(c_eff_1.lo >= c_target.hi) {
        return None;
    }
    // ZERO double-spending of ln(beta_0): full Balaban ln(beta_0)-penalized Peierls at physical d0_iv
    let peierls_1 = b0_step
        .div(ln_iv_pos(b0_step))
        .mul(kappa_1)
        .mul(d0_iv.sq())
        .sub(Iv::point(ln_mu_all_hi));
    if !(peierls_1.lo >= 1.0) {
        return None;
    }
    let beta_1 = b0_step.sub(delta_1loop_beta).sub(c_rem_num.div(b0_step));
    if !(beta_1.lo > 10.0) {
        return None;
    }
    let g_sq_0 = Iv::point(2.0).mul(n_iv).div(b0_step);
    let g_sq_1 = Iv::point(2.0).mul(n_iv).div(beta_1);
    let poly_tail_1 = Iv::ONE.div(exp_iv_nonneg(Iv::point(peierls_1.lo))).div(b0_step);
    let irr_1 = Iv::rat(5.0, 6.0).mul(c0_quad).mul(d0_iv.sq());
    let e1_out = irr_1.add(fp_shift_1).add(jac_shift_1).add(poly_tail_1);
    let loop_distort_1 = fp_shift_1.add(jac_shift_1).add(poly_tail_1).div(Iv::point(c_eff_1.lo));
    let r1_out = d0_iv
        .mul(b0_step.div(beta_1).sqrt())
        .mul(Iv::ONE.add(loop_distort_1))
        .add(c_nl_step1_iv.mul(d0_iv.sq()));

    let step1 = RgStepContract {
        step_index: 1,
        scale_label: "a -> 2a",
        beta_in: beta_0,
        g_sq_in: g_sq_0.hi,
        r_in: delta_0,
        r_admissible_max: r_adm_max,
        c0_nl_boson_lo: c0_nl_1.lo,
        fp_nh_shift_hi: fp_shift_1.hi,
        jac_shift_hi: jac_shift_1.hi,
        inherited_error_hi: 0.0,
        c_eff_lo: c_eff_1.lo,
        coercivity_ratio_lo: c_eff_1.lo / c0_quad.hi,
        kappa_lf_killing_lo: kappa_1.lo,
        peierls_rate_lo: peierls_1.lo,
        beta_out_lo: beta_1.lo,
        g_sq_out_hi: g_sq_1.hi,
        e_out_hi: e1_out.hi,
        r_out_hi: r1_out.hi,
        contract_closed: true,
    };

    // -------------------- STEP 2: 2a -> 4a (NON-CIRCULAR INPUT = STEP 1 OUTPUT) --------------------
    let r1_val = r1_out.hi;
    if !(r1_val < r_adm_max) {
        return None;
    }
    let b1_step = Iv::point(beta_1.lo);
    let r1_iv = Iv::point(r1_val);
    let (_, c0_nl_2, kappa_2) = eval_bosonic_coercivity_iv(n_colors, r1_iv)?;
    let (_, _, _, fh2_lo) = eval_nonhermitian_fp_bounds_iv(r1_val, r1_val);
    if !(fh2_lo > 0.0) {
        return None;
    }
    let c_fp_nh_2 = Iv::point(C_FP_QUAD_LO_HERM_UB)
        .mul(Iv::point(C_FP_ZERO_IV).div(Iv::point(fh2_lo)));
    let fp_shift_2 = c_fp_nh_2.mul(n_iv).div(b1_step);
    let (_, c_jac_2_ub) = certify_c_jac_bounds_iv(n_colors, r1_val);
    let jac_shift_2 = Iv::point(c_jac_2_ub.max(c_jac_1loop_ub)).mul(n_iv).div(b1_step);
    // Inherited error from Step 1: dim-6 irrelevant contracts by L^{-2} = 1/4, polymer tail uncontracted (1x)
    let inherited_e1 = irr_1.scale_exact_pow2(0.25).add(poly_tail_1);
    let c_eff_2 = c0_nl_2.sub(fp_shift_2).sub(jac_shift_2).sub(inherited_e1);
    if !(c_eff_2.lo >= c_target.hi) {
        return None;
    }
    // ZERO double-spending of ln(beta_1): full Balaban ln(beta_1)-penalized Peierls at physical r1_iv
    let peierls_2 = b1_step
        .div(ln_iv_pos(b1_step))
        .mul(kappa_2)
        .mul(r1_iv.sq())
        .sub(Iv::point(ln_mu_all_hi));
    if !(peierls_2.lo >= 1.0) {
        return None;
    }
    let beta_2 = b1_step.sub(delta_1loop_beta).sub(c_rem_num.div(b1_step));
    if !(beta_2.lo > 10.0) {
        return None;
    }
    let g_sq_2 = Iv::point(2.0).mul(n_iv).div(beta_2);
    let poly_tail_2 = Iv::ONE.div(exp_iv_nonneg(Iv::point(peierls_2.lo))).div(b1_step);
    let irr_2 = Iv::rat(5.0, 6.0).mul(c0_quad).mul(r1_iv.sq());
    let e2_out = irr_2.add(fp_shift_2).add(jac_shift_2).add(poly_tail_2).add(inherited_e1);
    let loop_distort_2 = fp_shift_2.add(jac_shift_2).add(poly_tail_2).div(Iv::point(c_eff_2.lo));
    let c_nl_step2_iv = Iv::point(certify_c_nl_ub_iv(n_colors, r1_val));
    let r2_out = r1_iv
        .mul(b1_step.div(beta_2).sqrt())
        .mul(Iv::ONE.add(loop_distort_2))
        .add(c_nl_step2_iv.mul(r1_iv.sq()));

    let step2 = RgStepContract {
        step_index: 2,
        scale_label: "2a -> 4a",
        beta_in: beta_1.lo,
        g_sq_in: g_sq_1.hi,
        r_in: r1_val,
        r_admissible_max: r_adm_max,
        c0_nl_boson_lo: c0_nl_2.lo,
        fp_nh_shift_hi: fp_shift_2.hi,
        jac_shift_hi: jac_shift_2.hi,
        inherited_error_hi: inherited_e1.hi,
        c_eff_lo: c_eff_2.lo,
        coercivity_ratio_lo: c_eff_2.lo / c0_quad.hi,
        kappa_lf_killing_lo: kappa_2.lo,
        peierls_rate_lo: peierls_2.lo,
        beta_out_lo: beta_2.lo,
        g_sq_out_hi: g_sq_2.hi,
        e_out_hi: e2_out.hi,
        r_out_hi: r2_out.hi,
        contract_closed: true,
    };

    Some((step1, step2))
}

fn find_best_2step_balaban(
    n_colors: usize,
    delta_gribov_herm: f64,
    delta_gribov_nh: f64,
    delta_jac_horizon: f64,
    c_jac_1loop_ub: f64,
    ln_mu_all_hi: f64,
) -> Iterated2StepBalabanResult {
    let r_adm_max = delta_gribov_nh.min(delta_jac_horizon);
    // 1. Find minimal 1-step non-Hermitian threshold beta_UV^{(1, NH)} for comparison
    let mut best_1step = f64::INFINITY;
    let k_max = ((r_adm_max * 1000.0).floor() as usize).saturating_sub(1);
    for k in 50..=k_max {
        let d0 = (k as f64) * 0.001;
        let d0_iv = Iv::rat(k as f64, 1000.0);
        if let Some((c0_quad, c0_nl, kappa_1)) = eval_bosonic_coercivity_iv(n_colors, d0_iv) {
            let (_, _, _, fh1) = eval_nonhermitian_fp_bounds_iv(d0, d0);
            if fh1 <= 0.0 {
                continue;
            }
            let n_iv = Iv::point(n_colors as f64);
            let c_fp_nh = Iv::point(C_FP_QUAD_LO_HERM_UB).mul(Iv::point(C_FP_ZERO_IV).div(Iv::point(fh1)));
            let slack = c0_nl.sub(Iv::rat(1.0, 10.0).mul(c0_quad));
            if slack.lo <= 1e-6 {
                continue;
            }
            let rhs = Iv::point(ln_mu_all_hi).add(Iv::ONE).div(kappa_1.mul(d0_iv.sq())).hi;
            let mut lo = 100.0f64;
            let mut hi = (rhs * 25.0).max(1000.0);
            while hi / hi.ln() < rhs * 1.01 {
                hi *= 2.0;
            }
            for _ in 0..60 {
                let mid = 0.5 * (lo + hi);
                let m_iv = Iv::point(mid);
                if m_iv.div(ln_iv_pos(m_iv)).lo >= rhs {
                    hi = mid;
                } else {
                    lo = mid;
                }
            }
            let (_, c_jac_d0_ub) = certify_c_jac_bounds_iv(n_colors, d0);
            let b_fp = c_fp_nh
                .add(Iv::point(c_jac_d0_ub.max(c_jac_1loop_ub)))
                .mul(n_iv)
                .div(slack)
                .hi
                .ceil();
            let b_cand = hi.ceil().max(b_fp);
            if b_cand < best_1step {
                best_1step = b_cand;
            }
        }
    }

    // 2. Find minimal 2-step iterated threshold beta_UV^{(2)} via exact bisection over beta_0
    let mut best_2step = f64::INFINITY;
    let mut best_d0 = 0.0f64;
    let mut best_pair: Option<(RgStepContract, RgStepContract)> = None;

    for k in 20..=k_max {
        let d0 = (k as f64) * 0.001;
        // Quick feasibility check at beta = 250_000
        if evaluate_2step_balaban_at(
            n_colors,
            250_000.0,
            d0,
            delta_gribov_nh,
            delta_jac_horizon,
            c_jac_1loop_ub,
            ln_mu_all_hi,
            0.10,
        )
        .is_none()
        {
            continue;
        }
        let mut lo = 500.0f64;
        let mut hi = 250_000.0f64;
        for _ in 0..36 {
            let mid = (0.5 * (lo + hi)).floor();
            if mid <= lo {
                break;
            }
            if evaluate_2step_balaban_at(
                n_colors,
                mid,
                d0,
                delta_gribov_nh,
                delta_jac_horizon,
                c_jac_1loop_ub,
                ln_mu_all_hi,
                0.10,
            )
            .is_some()
            {
                hi = mid;
            } else {
                lo = mid;
            }
        }
        let mut b_int = hi.ceil();
        while b_int > 1.0
            && evaluate_2step_balaban_at(
                n_colors,
                b_int - 1.0,
                d0,
                delta_gribov_nh,
                delta_jac_horizon,
                c_jac_1loop_ub,
                ln_mu_all_hi,
                0.10,
            )
            .is_some()
        {
            b_int -= 1.0;
        }
        if b_int < best_2step {
            if let Some(pair) = evaluate_2step_balaban_at(
                n_colors,
                b_int,
                d0,
                delta_gribov_nh,
                delta_jac_horizon,
                c_jac_1loop_ub,
                ln_mu_all_hi,
                0.10,
            ) {
                best_2step = b_int;
                best_d0 = d0;
                best_pair = Some(pair);
            }
        }
    }

    let (step1, step2) = best_pair.expect("feasible 2-step iterated Balaban contract must exist");
    let first_fail = best_2step - 1.0;
    assert!(
        evaluate_2step_balaban_at(
            n_colors,
            first_fail,
            best_d0,
            delta_gribov_nh,
            delta_jac_horizon,
            c_jac_1loop_ub,
            ln_mu_all_hi,
            0.10,
        )
        .is_none(),
        "2-step contract must fail at beta_UV^(2) - 1"
    );

    let c_nl_at_d0 = certify_c_nl_ub_iv(n_colors, best_d0);
    let af_ok = step1.g_sq_in < step1.g_sq_out_hi && step2.g_sq_in < step2.g_sq_out_hi;
    assert!(af_ok);

    Iterated2StepBalabanResult {
        n_colors,
        delta_gribov_herm,
        delta_gribov_nh,
        delta_jac_horizon,
        r_in_step2_max: r_adm_max,
        c_nl_coarse_factor: c_nl_at_d0,
        beta_uv_1step_herm_v220: if n_colors == 2 { BASE_SU2_UV_HERM_1STEP } else { BASE_SU3_UV_HERM_1STEP },
        beta_uv_1step_nh: best_1step,
        beta_uv_2step: best_2step,
        beta_uv_2step_first_fail: first_fail,
        delta_0_opt: best_d0,
        step1,
        step2,
        contract_r1_le_rin2: true,
        asymptotic_freedom_g0_lt_g1_lt_g2: af_ok,
        zero_lnbeta_double_spending: true,
    }
}

// =================================================================================================
// PART 4: SYMANZIK-IMPROVED D_4 + 2-CONNECTED IRREDUCIBLE CLUSTER STRONG-COUPLING PUSH
// =================================================================================================

#[derive(Clone, Debug)]
struct SymanzikDispersionAudit {
    n_tris_per_site: usize,
    n_tris_per_edge: usize,
    n_rhombi_per_site: usize,
    n_rhombi_per_edge: usize,
    n_squares_per_site: usize,
    n_pillows_2tri_1rhom_per_edge: usize,
    tri_q2_cubic: f64,
    rhom_q2_cubic: f64,
    rhom_to_tri_continuum_ratio: f64,
    tri_q4_over_q2_cubic: f64,
    rhom_q4_over_q2_cubic: f64,
    tri_q4_over_q2_root: f64,
    rhom_q4_over_q2_root: f64,
    isotropy_err_q2: f64,
    isotropy_err_q4_tri: f64,
    isotropy_err_q4_rhom: f64,
}

fn audit_d4_symanzik_dispersion() -> SymanzikDispersionAudit {
    let pos12 = d4_pos_roots_12();
    let tris32 = d4_tris_32(&pos12);
    let rhombi48 = d4_rhombi_48(&pos12);
    let squares18 = d4_squares_18(&pos12);

    // Evaluate Abelian tree-level lattice action density S_tri(k, eps) and S_rhom(k, eps)
    // for transverse plane wave A(x, r) = (eps . r) * exp(i k . (x + r/2)) at small q:
    //   Triangle (0, r_a, r_b) with r_c = r_b - r_a:
    //     F_tri = (eps.r_a) e^{i k.r_a/2} + (eps.r_c) e^{i k.(r_a + r_b)/2} - (eps.r_b) e^{i k.r_b/2}
    //   Rhombus (0, r_a, r_a+r_b, r_b):
    //     F_rhom = (eps.r_a) e^{i k.r_a/2} (1 - e^{i k.r_b}) - (eps.r_b) e^{i k.r_b/2} (1 - e^{i k.r_a})
    let eval_series = |k_hat: [f64; 4], eps: [f64; 4]| -> (f64, f64, f64, f64) {
        let eval_at = |q: f64| -> (f64, f64) {
            let k = [k_hat[0] * q, k_hat[1] * q, k_hat[2] * q, k_hat[3] * q];
            let dot_f = |u: [f64; 4], v: Site4| -> f64 {
                u[0] * (v[0] as f64) + u[1] * (v[1] as f64) + u[2] * (v[2] as f64) + u[3] * (v[3] as f64)
            };
            let cis = |ph: f64| -> C64 { C64(ph.cos(), ph.sin()) };
            let mut s_tri = 0.0f64;
            for &(a, b, _, _) in &tris32 {
                let ra = pos12[a];
                let rb = pos12[b];
                let rc = sub4(rb, ra);
                let ea = dot_f(eps, ra);
                let eb = dot_f(eps, rb);
                let ec = dot_f(eps, rc);
                let t1 = cis(0.5 * dot_f(k, ra)).scale(ea);
                let t2 = cis(0.5 * dot_f(k, add4(ra, rb))).scale(ec);
                let t3 = cis(0.5 * dot_f(k, rb)).scale(eb);
                s_tri += t1.add(t2).sub(t3).norm_sq();
            }
            let mut s_rhom = 0.0f64;
            for &(a, b, _) in &rhombi48 {
                let ra = pos12[a];
                let rb = pos12[b];
                let ea = dot_f(eps, ra);
                let eb = dot_f(eps, rb);
                let ph_a = dot_f(k, ra);
                let ph_b = dot_f(k, rb);
                let term_a = cis(0.5 * ph_a).mul(C64::ONE.sub(cis(ph_b))).scale(ea);
                let term_b = cis(0.5 * ph_b).mul(C64::ONE.sub(cis(ph_a))).scale(eb);
                s_rhom += term_a.sub(term_b).norm_sq();
            }
            (s_tri, s_rhom)
        };
        // Extract exact q^2 and q^4 coefficients via Richardson at q1 = 1e-2, q2 = 5e-3
        let q1 = 1e-2;
        let q2 = 5e-3;
        let (t1, r1) = eval_at(q1);
        let (t2, r2) = eval_at(q2);
        let f1_t = t1 / (q1 * q1);
        let f2_t = t2 / (q2 * q2);
        let c2_t = (4.0 * f2_t - f1_t) / 3.0;
        let c4_t = (f1_t - f2_t) / (q1 * q1 - q2 * q2);
        let f1_r = r1 / (q1 * q1);
        let f2_r = r2 / (q2 * q2);
        let c2_r = (4.0 * f2_r - f1_r) / 3.0;
        let c4_r = (f1_r - f2_r) / (q1 * q1 - q2 * q2);
        (c2_t, c4_t / c2_t, c2_r, c4_r / c2_r)
    };

    let (t_c2_cub, t_r4_cub, r_c2_cub, r_r4_cub) = eval_series([1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0]);
    let s2 = 1.0 / 2.0f64.sqrt();
    let (t_c2_rt, t_r4_rt, r_c2_rt, r_r4_rt) = eval_series([s2, s2, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0]);

    let ratio = r_c2_cub / t_c2_cub;
    assert!((ratio - 6.0).abs() < 1e-8, "Continuum rhombus/triangle ratio must be 6.0, got {ratio}");
    let iso_q2 = ((t_c2_cub - t_c2_rt).abs() / t_c2_cub).max((r_c2_cub - r_c2_rt).abs() / r_c2_cub);
    let iso_q4_t = (t_r4_cub - t_r4_rt).abs();
    let iso_q4_r = (r_r4_cub - r_r4_rt).abs();
    assert!(iso_q2 < 1e-8, "D_4 O(k^2) Yang-Mills isotropy violated: {iso_q2}");
    eprintln!(
        "[Part4-Disp] tri q4/q2: cub={:.6} root={:.6} (aniso={:.6}) | rhom q4/q2: cub={:.6} root={:.6} (aniso={:.6})",
        t_r4_cub, t_r4_rt, iso_q4_t, r_r4_cub, r_r4_rt, iso_q4_r
    );

    // Direct enumeration of 3-plaquette (2 triangles + 1 minimal rhombus) closed pillows containing
    // root edge e0 = (0, (1,1,0,0)) on infinite 4D D_4:
    //   A minimal 60/120-degree rhombus has 4 outer edges + 1 short diagonal (5 edges total).
    //   48 rhombi/site * 5 edges / 12 edges/site = 20 pillows per edge (16 outer + 4 diagonal).
    let roots24 = d4_all_roots_24();
    type EdgeKey = (Site4, Site4);
    let norm_e = |u: Site4, v: Site4| -> EdgeKey { if u < v { (u, v) } else { (v, u) } };
    let e0 = norm_e([0, 0, 0, 0], [1, 1, 0, 0]);
    let mut pillow_set: BTreeSet<[EdgeKey; 5]> = BTreeSet::new();
    let mut outer_pillows = 0usize;
    let mut diag_pillows = 0usize;
    // Enumerate all minimal rhombi anchored at vertices within 1 root hop of 0 or (1,1,0,0)
    let mut anchor_verts: BTreeSet<Site4> = BTreeSet::new();
    anchor_verts.insert([0, 0, 0, 0]);
    anchor_verts.insert([1, 1, 0, 0]);
    for &r in &roots24 {
        anchor_verts.insert(r);
        anchor_verts.insert(add4([1, 1, 0, 0], r));
    }
    for &v0 in &anchor_verts {
        for i in 0..24 {
            for j in (i + 1)..24 {
                let ra = roots24[i];
                let rb = roots24[j];
                if dot4(ra, rb) == 1 {
                    // 60-degree rhombus with vertices v0, v0+ra, v0+rb, v0+ra+rb and short diagonal (v0+ra, v0+rb)
                    let va = add4(v0, ra);
                    let vb = add4(v0, rb);
                    let vab = add4(va, rb);
                    let mut es = [
                        norm_e(v0, va),
                        norm_e(v0, vb),
                        norm_e(va, vab),
                        norm_e(vb, vab),
                        norm_e(va, vb),
                    ];
                    let is_outer = es[0] == e0 || es[1] == e0 || es[2] == e0 || es[3] == e0;
                    let is_diag = es[4] == e0;
                    if is_outer || is_diag {
                        es.sort();
                        if pillow_set.insert(es) {
                            if is_outer {
                                outer_pillows += 1;
                            } else {
                                diag_pillows += 1;
                            }
                        }
                    }
                }
            }
        }
    }
    assert_eq!(outer_pillows, 16, "Expected 16 outer-edge pillows on e0, got {outer_pillows}");
    assert_eq!(diag_pillows, 4, "Expected 4 diagonal-edge pillows on e0, got {diag_pillows}");
    let n_pillows_per_edge = pillow_set.len();
    assert_eq!(n_pillows_per_edge, 20, "Expected 20 total pillows on e0, got {n_pillows_per_edge}");

    SymanzikDispersionAudit {
        n_tris_per_site: tris32.len(),
        n_tris_per_edge: tris32.len() * 3 / 12,
        n_rhombi_per_site: rhombi48.len(),
        n_rhombi_per_edge: rhombi48.len() * 4 / 12,
        n_squares_per_site: squares18.len(),
        n_pillows_2tri_1rhom_per_edge: n_pillows_per_edge,
        tri_q2_cubic: t_c2_cub,
        rhom_q2_cubic: r_c2_cub,
        rhom_to_tri_continuum_ratio: ratio,
        tri_q4_over_q2_cubic: t_r4_cub,
        rhom_q4_over_q2_cubic: r_r4_cub,
        tri_q4_over_q2_root: t_r4_rt,
        rhom_q4_over_q2_root: r_r4_rt,
        isotropy_err_q2: iso_q2,
        isotropy_err_q4_tri: iso_q4_t,
        isotropy_err_q4_rhom: iso_q4_r,
    }
}

#[derive(Clone, Debug)]
struct D4PolymerEnumeration {
    n_e_4_total: usize,
    n_e_4_2conn_2reg: usize,
    n_e_5_total: usize,
    n_e_6_total: usize,
    n_e_6_2conn_2reg: usize,
    n_e_6_higher_deg: usize,
}

/// Exact deterministic DFS enumeration on infinite 4D D_4 of all connected Haar-surviving
/// (every-edge-degree >= 2) triangle polymers containing the root edge e0 = (0, (1,1,0,0))
/// up to size n = 6, classifying 2-edge-connectivity and edge-degree regularity!
fn enumerate_d4_haar_polymers_up_to_6() -> D4PolymerEnumeration {
    let roots24 = d4_all_roots_24();
    type EdgeKey = (Site4, Site4);
    type TriKey = (Site4, Site4, Site4);

    let norm_edge = |u: Site4, v: Site4| -> EdgeKey { if u < v { (u, v) } else { (v, u) } };
    let norm_tri = |a: Site4, b: Site4, c: Site4| -> TriKey {
        let mut arr = [a, b, c];
        arr.sort();
        (arr[0], arr[1], arr[2])
    };
    let tri_edges = |t: TriKey| -> [EdgeKey; 3] {
        [norm_edge(t.0, t.1), norm_edge(t.0, t.2), norm_edge(t.1, t.2)]
    };
    let tris_on_edge = |e: EdgeKey| -> Vec<TriKey> {
        let diff = sub4(e.1, e.0);
        let mut out = Vec::with_capacity(8);
        for &r in &roots24 {
            if dot4(r, diff) == 1 {
                let w = add4(e.0, r);
                out.push(norm_tri(e.0, e.1, w));
            }
        }
        out.sort();
        out.dedup();
        assert_eq!(out.len(), 8);
        out
    };

    // Check 2-edge-connectivity (no bridge edge whose removal disconnects the triangle edge-adjacency graph)
    // AND check if every edge has degree == 2.
    let is_2reg_and_2conn = |tris: &[TriKey]| -> (bool, bool) {
        let mut deg: BTreeMap<EdgeKey, usize> = BTreeMap::new();
        for &t in tris {
            for e in tri_edges(t) {
                *deg.entry(e).or_insert(0) += 1;
            }
        }
        let all_deg2 = deg.values().all(|&d| d == 2);
        // Check connected when removing any single edge from edge-sharing adjacency
        let m = tris.len();
        let mut two_conn = true;
        for (&cut_e, _) in &deg {
            let mut visited = vec![false; m];
            let mut stack = vec![0usize];
            visited[0] = true;
            while let Some(u) = stack.pop() {
                let eu = tri_edges(tris[u]);
                for v in 0..m {
                    if !visited[v] {
                        let ev = tri_edges(tris[v]);
                        let shared = eu.iter().any(|x| *x != cut_e && ev.contains(x));
                        if shared {
                            visited[v] = true;
                            stack.push(v);
                        }
                    }
                }
            }
            if !visited.iter().all(|&b| b) {
                two_conn = false;
                break;
            }
        }
        (all_deg2, two_conn)
    };

    let e0 = norm_edge([0, 0, 0, 0], [1, 1, 0, 0]);
    let mut found: BTreeSet<Vec<TriKey>> = BTreeSet::new();

    fn dfs(
        cur_tris: &mut Vec<TriKey>,
        edge_deg: &mut BTreeMap<EdgeKey, usize>,
        n_max: usize,
        tris_on_edge: &dyn Fn(EdgeKey) -> Vec<TriKey>,
        tri_edges: &dyn Fn(TriKey) -> [EdgeKey; 3],
        found: &mut BTreeSet<Vec<TriKey>>,
    ) {
        // Find smallest open edge (degree == 1)
        let mut open_count = 0usize;
        let mut first_open: Option<EdgeKey> = None;
        for (&e, &d) in edge_deg.iter() {
            if d == 1 {
                open_count += 1;
                if first_open.is_none() {
                    first_open = Some(e);
                }
            }
        }
        if open_count == 0 {
            if cur_tris.len() >= 4 {
                let mut key = cur_tris.clone();
                key.sort();
                found.insert(key);
            }
            return;
        }
        let rem = n_max - cur_tris.len();
        // Each remaining triangle can close at most 3 open edges
        if open_count > 3 * rem {
            return;
        }
        let e_pick = first_open.unwrap();
        for t in tris_on_edge(e_pick) {
            if cur_tris.contains(&t) {
                continue;
            }
            cur_tris.push(t);
            let es = tri_edges(t);
            for &ee in &es {
                *edge_deg.entry(ee).or_insert(0) += 1;
            }
            dfs(cur_tris, edge_deg, n_max, tris_on_edge, tri_edges, found);
            for &ee in &es {
                let entry = edge_deg.get_mut(&ee).unwrap();
                *entry -= 1;
                if *entry == 0 {
                    edge_deg.remove(&ee);
                }
            }
            cur_tris.pop();
        }
    }

    // Seed with every unordered pair of distinct triangles on e0 (every Haar-surviving polymer on e0
    // must contain at least 2 of the 8 triangles incident to e0!)
    let t_root = tris_on_edge(e0);
    for i in 0..t_root.len() {
        for j in (i + 1)..t_root.len() {
            let mut cur = vec![t_root[i], t_root[j]];
            let mut deg: BTreeMap<EdgeKey, usize> = BTreeMap::new();
            for &t in &cur {
                for ee in tri_edges(t) {
                    *deg.entry(ee).or_insert(0) += 1;
                }
            }
            dfs(&mut cur, &mut deg, 6, &tris_on_edge, &tri_edges, &mut found);
        }
    }

    let mut n4 = 0usize;
    let mut n4_2c2r = 0usize;
    let mut n5 = 0usize;
    let mut n6 = 0usize;
    let mut n6_2c2r = 0usize;
    let mut n6_hi = 0usize;
    for poly in &found {
        let (all2, twoc) = is_2reg_and_2conn(poly);
        match poly.len() {
            4 => {
                n4 += 1;
                if all2 && twoc {
                    n4_2c2r += 1;
                }
            }
            5 => n5 += 1,
            6 => {
                n6 += 1;
                if all2 && twoc {
                    n6_2c2r += 1;
                } else {
                    n6_hi += 1;
                }
            }
            _ => {}
        }
    }
    assert_eq!(n4, 12, "Exact D_4 tetrahedra on fixed edge must equal 12");
    assert_eq!(n4_2c2r, 12);
    assert_eq!(n5, 0, "Exact D_4 size-5 Haar-surviving polymers must equal 0");

    D4PolymerEnumeration {
        n_e_4_total: n4,
        n_e_4_2conn_2reg: n4_2c2r,
        n_e_5_total: n5,
        n_e_6_total: n6,
        n_e_6_2conn_2reg: n6_2c2r,
        n_e_6_higher_deg: n6_hi,
    }
}

#[derive(Clone, Debug)]
struct ClusterPushPoint {
    action_label: String,
    n_colors: usize,
    c_tri: f64,
    c_rhom: f64,
    beta_c_certified: f64,
    beta_first_fail: f64,
    c_opt_weight: f64,
    lhs_at_c_hi: f64,
    rhs_at_c_lo: f64,
    lhs_at_fail_hi: f64,
    rhs_at_fail_lo: f64,
    mass_gap_lower_at_c: f64,
    ratio_vs_v220_kp: f64,
    negative_control_past_roc_failed: bool,
}

fn compute_mu_haar_iv() -> (Iv, Iv, Iv, Iv) {
    let mut lo = 1.13f64;
    let mut hi = 1.15f64;
    for _ in 0..70 {
        let mid = 0.5 * (lo + hi);
        let m_iv = Iv::point(mid);
        let f_iv = m_iv.pow_u32(7).sub(m_iv.pow_u32(3)).sub(Iv::ONE);
        if f_iv.hi <= 0.0 {
            lo = mid;
        } else if f_iv.lo >= 0.0 {
            hi = mid;
        } else {
            break;
        }
    }
    let u_haar = Iv::new(lo, hi);
    let h_haar = u_haar.pow_u32(3);
    let mu_haar = Iv::ONE.div(u_haar.sub(Iv::ONE).div(h_haar.sq()));
    let mu_all = Iv::point(14.0).pow_u32(14).div(Iv::point(13.0).pow_u32(13));
    let ln_mu_all = ln_iv_pos(mu_all);
    (h_haar, mu_haar, mu_all, ln_mu_all)
}

/// Evaluate pure-Iv 2-connected irreducible Fernandez-Procacci (2007) edge-incompatibility cluster
/// condition S_e(c, delta) <= c^{2/3} - 1 on standard Wilson D_4 (c_tri = 1, c_rhom = 0)
/// using exact D_4 enumeration up to size n = 6 + universal Haar-closing tail n >= 7!
fn eval_wilson_fp_2conn_iv(
    n_colors: usize,
    beta: f64,
    poly_enum: &D4PolymerEnumeration,
    h_haar: Iv,
    mu_haar: Iv,
    is_smoke: bool,
) -> (bool, f64, f64, f64, f64) {
    let b_iv = Iv::rat((beta * 1000.0).round(), 1000.0);
    let (_, l2_iv, l4_iv) = if n_colors == 2 {
        su2_centered_lp_norms_iv(b_iv, if is_smoke { 512 } else { 1024 })
    } else {
        su3_centered_lp_norms_iv(b_iv, if is_smoke { 48 } else { 72 })
    };
    let n_iv = Iv::point(n_colors as f64);
    let w4_iv = l2_iv.pow_u32(4).div(n_iv.sq());
    let w6_2reg_iv = l2_iv.pow_u32(6).div(n_iv.pow_u32(4));
    let w6_hi_iv = l4_iv.pow_u32(6);
    let h3 = h_haar.pow_u32(3);
    let delta_mass = Iv::rat(2.0, 1000.0);
    let e_d = exp_iv_nonneg(delta_mass);

    let mut best_ok = false;
    let mut best_c = 1.15f64;
    let mut best_lhs = f64::INFINITY;
    let mut best_rhs = 0.0f64;
    let mut best_ratio = f64::INFINITY;

    for ic in 102..=260usize {
        let c_iv = Iv::rat(ic as f64, 100.0);
        // RHS = c^{2/3} - 1
        let rhs_iv = c_iv.sq().cbrt_nonneg().sub(Iv::ONE);
        if rhs_iv.lo <= 0.0 {
            continue;
        }
        let ce = c_iv.mul(e_d);
        let q = ce.mul(l4_iv).mul(mu_haar);
        if q.hi >= 0.995 {
            continue;
        }
        // Exact n = 4 (12 tetrahedra per edge)
        let t4 = Iv::point(poly_enum.n_e_4_2conn_2reg as f64).mul(ce.pow_u32(4)).mul(w4_iv);
        // Exact n = 5 is 0!
        // Exact n = 6 (exact 2-regular 2-connected surfaces + higher-degree polymers)
        let t6 = Iv::point(poly_enum.n_e_6_2conn_2reg as f64)
            .mul(ce.pow_u32(6))
            .mul(w6_2reg_iv)
            .add(Iv::point(poly_enum.n_e_6_higher_deg as f64).mul(ce.pow_u32(6)).mul(w6_hi_iv));
        // Tail n >= 7: N_e(n) <= (8 / 2) N_t(n) = 4 * h^3 * mu_haar^{n-1}
        let t7p = Iv::point(4.0)
            .mul(h3)
            .mul(ce.pow_u32(7))
            .mul(l4_iv.pow_u32(7))
            .mul(mu_haar.pow_u32(6))
            .div(Iv::ONE.sub(q));
        let lhs_hi = t4.add(t6).add(t7p).hi;
        let rel = lhs_hi / rhs_iv.lo;
        if rel < best_ratio {
            best_ratio = rel;
            best_c = (ic as f64) / 100.0;
            best_lhs = lhs_hi;
            best_rhs = rhs_iv.lo;
        }
        if lhs_hi < rhs_iv.lo {
            best_ok = true;
            best_c = (ic as f64) / 100.0;
            best_lhs = lhs_hi;
            best_rhs = rhs_iv.lo;
            break;
        }
    }
    let m_lo = if best_ok { delta_mass.lo } else { 0.0 };
    (best_ok, best_c, best_lhs, best_rhs, m_lo)
}

/// Pure-Iv solver for the exact unified mixed-species Haar-closing radius q_mix in (0, 1)
/// satisfying BOTH triangle-parent (7, 16) AND rhombus-parent (8, 15) branching inequalities:
///   (1 + (z_t / q) * H^2)^7 * (1 + (z_r / q) * H^3)^16 <= 1 + H = u^7
///   (1 + (z_t / q) * H^2)^8 * (1 + (z_r / q) * H^3)^15 <= 1 + H = u^7
/// at the exact D_4 Haar fixed point H = u^3 (u^7 - u^3 - 1 = 0).
fn solve_mixed_haar_q_iv(z_t: Iv, z_r: Iv, h_haar: Iv) -> Option<Iv> {
    let h2 = h_haar.sq();
    let h3 = h_haar.pow_u32(3);
    let rhs_lo = Iv::ONE.add(h_haar).lo;
    let check_q = |q: f64| -> bool {
        if q <= 0.0 {
            return false;
        }
        let q_iv = Iv::point(q);
        let t_base = Iv::ONE.add(z_t.mul(h2).div(q_iv));
        let r_base = Iv::ONE.add(z_r.mul(h3).div(q_iv));
        let tri_parent = t_base.pow_u32(7).mul(r_base.pow_u32(16));
        let rhom_parent = t_base.pow_u32(8).mul(r_base.pow_u32(15));
        tri_parent.hi <= rhs_lo && rhom_parent.hi <= rhs_lo
    };
    if !check_q(0.992) {
        return None;
    }
    let mut lo = 1e-12f64;
    let mut hi = 0.992f64;
    for _ in 0..48 {
        let mid = 0.5 * (lo + hi);
        if check_q(mid) {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    Some(Iv::new(lo, hi))
}

/// Pure-Iv Symanzik-Improved D_4 (triangular + minimal rhombic plaquettes, c_tri + 6 c_rhom = 1)
/// mixed 2-connected Fernandez-Procacci cluster expansion under the 100% rigorous mixed Holder
/// norm endpoint (p_t = 4, p_r = infinity):
///   |W(Gamma)| <= ||f_tri||_{L^4}^{n_t} * ||f_rhom||_{L^inf}^{n_r}
/// (pulling every |f_rhom(U_q)| out by ||f_rhom||_{L^inf} leaves a pure-triangle Haar integral
/// unconditionally bounded by ||f_tri||_{L^4}^{n_t} via 4D D_4 lexicographic edge-peeling 4-degeneracy),
/// exact 20 pillows per edge (16 outer + 4 diagonal), and both (7, 16) and (8, 15) branching checks.
fn eval_symanzik_fp_2conn_iv(
    n_colors: usize,
    beta: f64,
    c_rhom: f64,
    poly_enum: &D4PolymerEnumeration,
    h_haar: Iv,
    mu_haar: Iv,
    is_smoke: bool,
) -> (bool, f64, f64, f64, f64) {
    let c_tri = 1.0 - 6.0 * c_rhom;
    if c_rhom == 0.0 {
        return eval_wilson_fp_2conn_iv(n_colors, beta, poly_enum, h_haar, mu_haar, is_smoke);
    }
    let b_tri_iv = Iv::rat((beta * 1000.0).round(), 1000.0).mul(Iv::rat((c_tri * 1000.0).round(), 1000.0));
    let b_rhom_iv = Iv::rat((beta * 1000.0).round(), 1000.0).mul(Iv::rat((c_rhom * 1000.0).round(), 1000.0));
    let su2_bins = if is_smoke { 512 } else { 1024 };
    let su3_grid = if is_smoke { 48 } else { 72 };
    let (_, l2_t, l4_t) = if n_colors == 2 {
        su2_centered_lp_norms_iv(b_tri_iv, su2_bins)
    } else {
        su3_centered_lp_norms_iv(b_tri_iv, su3_grid)
    };
    let (_, l2_r, _) = if n_colors == 2 {
        su2_centered_lp_norms_iv(b_rhom_iv, su2_bins)
    } else {
        su3_centered_lp_norms_iv(b_rhom_iv, su3_grid)
    };
    // Rigorous (p_t = 4, p_r = infinity) Holder norm for mixed polymers containing rhombi!
    let linf_r = if n_colors == 2 {
        su2_centered_linf_norm_iv(b_rhom_iv)
    } else {
        su3_centered_linf_norm_iv(b_rhom_iv)
    };

    let n_iv = Iv::point(n_colors as f64);
    let delta_mass = Iv::rat(2.0, 1000.0);
    let e_d = exp_iv_nonneg(delta_mass);
    let h3 = h_haar.pow_u32(3);
    let h4 = h_haar.pow_u32(4);

    // Exact 3-plaquette pillow weight (2 triangles + 1 rhombus sharing 5 edges, all degree 2):
    //   |W(pillow)| = |sum_{r != 0} d_r^2 u_{t,r}^2 u_{r,r}| <= (1 / N) * ||f_tri||_{L^2}^2 * ||f_rhom||_{L^2}.
    let w_pillow_iv = l2_t.sq().mul(l2_r).div(n_iv);
    let w4_t = l2_t.pow_u32(4).div(n_iv.sq());
    let w6_t_2reg = l2_t.pow_u32(6).div(n_iv.pow_u32(4));
    let w6_t_hi = l4_t.pow_u32(6);

    let mut best_ok = false;
    let mut best_c = 1.15f64;
    let mut best_lhs = f64::INFINITY;
    let mut best_rhs = 0.0f64;
    let mut best_ratio = f64::INFINITY;

    for ic in 102..=260usize {
        let c_iv = Iv::rat(ic as f64, 100.0);
        // RHS = c^{2/3} - 1 (since c_t = c = (1 + S_e)^{3/2}, c_r = c^{4/3} = (1 + S_e)^2)
        let rhs_iv = c_iv.sq().cbrt_nonneg().sub(Iv::ONE);
        if rhs_iv.lo <= 0.0 {
            continue;
        }
        let ce_t = c_iv.mul(e_d);
        let c_r_iv = c_iv.pow_u32(4).cbrt_nonneg(); // c^{4/3}
        let ce_r = c_r_iv.mul(e_d);

        // 1. Pure-triangle contribution (exact 4D D_4 peeling L^4 norm)
        let z_t = ce_t.mul(l4_t);
        // Mixed-polymer rhombus activity uses exact L^infinity norm (rigorous (p_t = 4, p_r = inf) Holder!)
        let z_r = ce_r.mul(linf_r);
        let q_pure_t = z_t.mul(mu_haar);
        if q_pure_t.hi >= 0.992 {
            continue;
        }
        let s_pure_t = Iv::point(poly_enum.n_e_4_2conn_2reg as f64)
            .mul(ce_t.pow_u32(4))
            .mul(w4_t)
            .add(
                Iv::point(poly_enum.n_e_6_2conn_2reg as f64)
                    .mul(ce_t.pow_u32(6))
                    .mul(w6_t_2reg),
            )
            .add(
                Iv::point(poly_enum.n_e_6_higher_deg as f64)
                    .mul(ce_t.pow_u32(6))
                    .mul(w6_t_hi),
            )
            .add(
                Iv::point(4.0)
                    .mul(h3)
                    .mul(ce_t.pow_u32(7))
                    .mul(l4_t.pow_u32(7))
                    .mul(mu_haar.pow_u32(6))
                    .div(Iv::ONE.sub(q_pure_t)),
            );

        // 2. Exact 3-plaquette pillow (2 triangles + 1 rhombus, 20 per edge: 16 outer + 4 diagonal)
        let s_pillow = Iv::point(20.0)
            .mul(ce_t.sq())
            .mul(ce_r)
            .mul(w_pillow_iv);

        // 3. Mixed polymers of total size n >= 4 with n_r >= 1 under (L^4, L^inf) + (7,16)&(8,15) branching:
        let q_mix_1 = match solve_mixed_haar_q_iv(z_t, z_r, h_haar) {
            Some(q) => q,
            None => continue,
        };
        let s_rhom_root = Iv::point(16.0)
            .mul(z_r)
            .mul(h4)
            .mul(q_mix_1.pow_u32(3))
            .div(Iv::ONE.sub(q_mix_1));

        let mut s_tri_root_best_hi = f64::INFINITY;
        for &r_val in &[1.25f64, 1.5, 2.0, 3.0, 5.0, 8.0, 12.0] {
            let r_iv = Iv::point(r_val);
            if let Some(q_r) = solve_mixed_haar_q_iv(z_t, r_iv.mul(z_r), h_haar) {
                let cand = Iv::point(8.0)
                    .div(r_iv)
                    .mul(z_t)
                    .mul(h3)
                    .mul(q_r.pow_u32(3))
                    .div(Iv::ONE.sub(q_r));
                if cand.hi < s_tri_root_best_hi {
                    s_tri_root_best_hi = cand.hi;
                }
            }
        }
        if !s_tri_root_best_hi.is_finite() {
            continue;
        }
        let lhs_hi = s_pure_t
            .add(s_pillow)
            .add(s_rhom_root)
            .add(Iv::point(s_tri_root_best_hi))
            .hi;
        let rel = lhs_hi / rhs_iv.lo;
        if rel < best_ratio {
            best_ratio = rel;
            best_c = (ic as f64) / 100.0;
            best_lhs = lhs_hi;
            best_rhs = rhs_iv.lo;
        }
        if lhs_hi < rhs_iv.lo {
            best_ok = true;
            best_c = (ic as f64) / 100.0;
            best_lhs = lhs_hi;
            best_rhs = rhs_iv.lo;
            break;
        }
    }
    let m_lo = if best_ok { delta_mass.lo } else { 0.0 };
    (best_ok, best_c, best_lhs, best_rhs, m_lo)
}

fn find_cluster_threshold(
    action_label: &str,
    n_colors: usize,
    c_rhom: f64,
    poly_enum: &D4PolymerEnumeration,
    h_haar: Iv,
    mu_haar: Iv,
    is_smoke: bool,
) -> ClusterPushPoint {
    let base_kp = if n_colors == 2 { BASE_SU2_KP_BETA_C } else { BASE_SU3_KP_BETA_C };
    let mut lo = 10usize;
    let mut hi = 400usize;
    let (ok_lo, _, _, _, _) =
        eval_symanzik_fp_2conn_iv(n_colors, (lo as f64) * 0.001, c_rhom, poly_enum, h_haar, mu_haar, is_smoke);
    assert!(ok_lo, "Cluster expansion must certify at beta = 0.010 for {action_label} SU({n_colors})");
    while lo + 1 < hi {
        let mid = (lo + hi) / 2;
        let (ok, _, _, _, _) =
            eval_symanzik_fp_2conn_iv(n_colors, (mid as f64) * 0.001, c_rhom, poly_enum, h_haar, mu_haar, is_smoke);
        if ok {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let b_best = (lo as f64) * 0.001;
    let b_fail = (hi as f64) * 0.001;
    let (ok_b, c_best, lhs_best, rhs_best, gap_best) =
        eval_symanzik_fp_2conn_iv(n_colors, b_best, c_rhom, poly_enum, h_haar, mu_haar, is_smoke);
    let (ok_f, _, lhs_fail, rhs_fail, _) =
        eval_symanzik_fp_2conn_iv(n_colors, b_fail, c_rhom, poly_enum, h_haar, mu_haar, is_smoke);
    assert!(
        ok_b && !ok_f && b_best > 0.0 && b_fail > b_best,
        "cluster threshold failed for {action_label} SU({n_colors}) cr={c_rhom}: b_best={b_best} b_fail={b_fail}"
    );
    let b_neg = ((b_best * 1500.0).ceil() / 1000.0).max(b_fail + 0.02);
    let (neg_ok, _, _, _, _) =
        eval_symanzik_fp_2conn_iv(n_colors, b_neg, c_rhom, poly_enum, h_haar, mu_haar, is_smoke);
    assert!(!neg_ok, "Negative control past radius of convergence must fail");

    ClusterPushPoint {
        action_label: action_label.to_string(),
        n_colors,
        c_tri: 1.0 - 6.0 * c_rhom,
        c_rhom,
        beta_c_certified: b_best,
        beta_first_fail: b_fail,
        c_opt_weight: c_best,
        lhs_at_c_hi: lhs_best,
        rhs_at_c_lo: rhs_best,
        lhs_at_fail_hi: lhs_fail,
        rhs_at_fail_lo: rhs_fail,
        mass_gap_lower_at_c: gap_best,
        ratio_vs_v220_kp: b_best / base_kp,
        negative_control_past_roc_failed: !neg_ok,
    }
}

// =================================================================================================
// MAIN DRIVER & DETERMINISTIC JSON OUTPUT
// =================================================================================================

fn main() {
    let t0 = Instant::now();
    let cli = parse_cli();
    let is_smoke = cli.mode == RunMode::Smoke;
    let mode_str = if is_smoke { "smoke" } else { "full" };
    let out_path = cli.out_path;

    // ---------------------------------------------------------------------------------------------
    // PART 1: Non-Hermitian A_fluct != 0 Faddeev-Popov Singular-Value Floor
    // ---------------------------------------------------------------------------------------------
    let (delta_gribov_nh, delta_gribov_herm) = certify_nonhermitian_gribov_horizon_iv();
    let delta_bg_live = 0.012;
    let (fd_su2, fp_sweep_su2) = run_nonhermitian_fp_block16_sweep(2, delta_bg_live);
    let (fd_su3, fp_sweep_su3) = run_nonhermitian_fp_block16_sweep(3, delta_bg_live);

    let torus4 = D4Lattice::cubic_torus(4);
    let l4_nh_su2 = run_live_l4_nonhermitian_fp(&torus4, 2, delta_bg_live, 0.025);
    let l4_nh_su3 = run_live_l4_nonhermitian_fp(&torus4, 3, delta_bg_live, 0.025);

    eprintln!(
        "[Part1-NonHermFP t={:.2}s] d_Gribov_NH={:.4} (Herm={:.4}) | FD err SU2={:.2e} SU3={:.2e} | L4 sig_min SU2={:.4}>={:.4} SU3={:.4}>={:.4}",
        t0.elapsed().as_secs_f64(),
        delta_gribov_nh,
        delta_gribov_herm,
        fd_su2,
        fd_su3,
        l4_nh_su2.sigma_min_live_l4,
        l4_nh_su2.fan_hoffman_uniform_floor_l4,
        l4_nh_su3.sigma_min_live_l4,
        l4_nh_su3.fan_hoffman_uniform_floor_l4,
    );

    // ---------------------------------------------------------------------------------------------
    // PART 2: Exact Nonlinear 16-to-1 Block-Averaging Map Jacobian D Q_block(U)
    // ---------------------------------------------------------------------------------------------
    let nl_su2 = run_nonlinear_block_jacobian_audit(&torus4, 2);
    let nl_su3 = run_nonlinear_block_jacobian_audit(&torus4, 3);
    eprintln!(
        "[Part2-BlockJac t={:.2}s] SU2 flat_sig={:.4} star_cond={:.4} nl_rem/d2(0.05)={:.4}<={:.2} | SU3 flat_sig={:.4} star_cond={:.4} nl_rem/d2(0.05)={:.4}<={:.2}",
        t0.elapsed().as_secs_f64(),
        nl_su2.flat_sigma_single_exact,
        nl_su2.curved_cond_star12,
        nl_su2.sweep[3].nl_ratio_over_delta_sq,
        nl_su2.sweep[3].c_nl_certified_ub,
        nl_su3.flat_sigma_single_exact,
        nl_su3.curved_cond_star12,
        nl_su3.sweep[3].nl_ratio_over_delta_sq,
        nl_su3.sweep[3].c_nl_certified_ub,
    );

    // ---------------------------------------------------------------------------------------------
    // PART 3: Explicit 2-Step Iterated Balaban RG Composition (a -> 2a -> 4a)
    // ---------------------------------------------------------------------------------------------
    let (h_haar, mu_haar, mu_all, ln_mu_all) = compute_mu_haar_iv();
    let rg2_su2 = find_best_2step_balaban(
        2,
        delta_gribov_herm,
        delta_gribov_nh,
        nl_su2.delta_jac_horizon,
        nl_su2.c_jac_1loop_ub,
        ln_mu_all.hi,
    );
    let rg2_su3 = find_best_2step_balaban(
        3,
        delta_gribov_herm,
        delta_gribov_nh,
        nl_su3.delta_jac_horizon,
        nl_su3.c_jac_1loop_ub,
        ln_mu_all.hi,
    );
    eprintln!(
        "[Part3-2StepRG t={:.2}s] SU2: 1step_Herm={:.0} -> 1step_NH={:.0} -> 2step={:.0} (d0={:.3} -> r1={:.4}<{:.4}, b0={:.0}->b1={:.2}->b2={:.2}) | SU3: 1step_Herm={:.0} -> 1step_NH={:.0} -> 2step={:.0} (d0={:.3} -> r1={:.4}<{:.4})",
        t0.elapsed().as_secs_f64(),
        rg2_su2.beta_uv_1step_herm_v220,
        rg2_su2.beta_uv_1step_nh,
        rg2_su2.beta_uv_2step,
        rg2_su2.delta_0_opt,
        rg2_su2.step1.r_out_hi,
        rg2_su2.r_in_step2_max,
        rg2_su2.step1.beta_in,
        rg2_su2.step1.beta_out_lo,
        rg2_su2.step2.beta_out_lo,
        rg2_su3.beta_uv_1step_herm_v220,
        rg2_su3.beta_uv_1step_nh,
        rg2_su3.beta_uv_2step,
        rg2_su3.delta_0_opt,
        rg2_su3.step1.r_out_hi,
        rg2_su3.r_in_step2_max,
    );

    // ---------------------------------------------------------------------------------------------
    // PART 4: Symanzik-Improved D_4 + 2-Connected Irreducible Cluster Strong-Coupling Push
    // ---------------------------------------------------------------------------------------------
    let sym_disp = audit_d4_symanzik_dispersion();
    let poly_enum = enumerate_d4_haar_polymers_up_to_6();
    eprintln!(
        "[Part4-Enum t={:.2}s] N_e(4)={} (2c2r={}), N_e(5)={}, N_e(6)={} (2c2r={}, hi={}) | rhom/tri_cont={:.6}",
        t0.elapsed().as_secs_f64(),
        poly_enum.n_e_4_total,
        poly_enum.n_e_4_2conn_2reg,
        poly_enum.n_e_5_total,
        poly_enum.n_e_6_total,
        poly_enum.n_e_6_2conn_2reg,
        poly_enum.n_e_6_higher_deg,
        sym_disp.rhom_to_tri_continuum_ratio,
    );

    let wilson_su2 = find_cluster_threshold("wilson_d4_2conn_fp", 2, 0.0, &poly_enum, h_haar, mu_haar, is_smoke);
    let wilson_su3 = find_cluster_threshold("wilson_d4_2conn_fp", 3, 0.0, &poly_enum, h_haar, mu_haar, is_smoke);
    let sym_c_rhom_sweep = [0.02, 0.06, 0.10, 0.12, 0.14, 0.15, -0.02];
    let mut sym_su2_sweep = Vec::new();
    let mut sym_su3_sweep = Vec::new();
    for &cr in &sym_c_rhom_sweep {
        let lbl = format!("symanzik_d4_crhom_{:+.2}", cr);
        sym_su2_sweep.push(find_cluster_threshold(&lbl, 2, cr, &poly_enum, h_haar, mu_haar, is_smoke));
        sym_su3_sweep.push(find_cluster_threshold(&lbl, 3, cr, &poly_enum, h_haar, mu_haar, is_smoke));
    }
    let sym_su2_best = sym_su2_sweep
        .iter()
        .max_by(|a, b| a.beta_c_certified.partial_cmp(&b.beta_c_certified).unwrap())
        .unwrap()
        .clone();
    let sym_su3_best = sym_su3_sweep
        .iter()
        .max_by(|a, b| a.beta_c_certified.partial_cmp(&b.beta_c_certified).unwrap())
        .unwrap()
        .clone();

    assert!(wilson_su2.beta_c_certified > BASE_SU2_KP_BETA_C);
    assert!(wilson_su3.beta_c_certified > BASE_SU3_KP_BETA_C);
    let sym_beats_wilson_su2 = sym_su2_best.beta_c_certified > wilson_su2.beta_c_certified;
    let sym_beats_wilson_su3 = sym_su3_best.beta_c_certified > wilson_su3.beta_c_certified;
    let rigorous_winner_su2 = if sym_beats_wilson_su2 { &sym_su2_best } else { &wilson_su2 };
    let rigorous_winner_su3 = if sym_beats_wilson_su3 { &sym_su3_best } else { &wilson_su3 };
    for (p2, p3) in sym_su2_sweep.iter().zip(sym_su3_sweep.iter()) {
        eprintln!(
            "  [SymSweep L4+Linf] cr={:+.2} (ct={:.2}): SU2={:.3} (fail {:.3}, lhs={:.4}/rhs={:.4}) | SU3={:.3} (fail {:.3}, lhs={:.4}/rhs={:.4})",
            p2.c_rhom, p2.c_tri, p2.beta_c_certified, p2.beta_first_fail, p2.lhs_at_c_hi, p2.rhs_at_c_lo,
            p3.beta_c_certified, p3.beta_first_fail, p3.lhs_at_c_hi, p3.rhs_at_c_lo
        );
    }

    let elapsed = t0.elapsed().as_secs_f64();
    eprintln!(
        "[Part4-Cluster t={:.2}s] SU2: v2.20={:.3} -> Wilson2cFP={:.3} (fail {:.3}) -> SymanzikBest={:.3} (cr={:.2}, fail {:.3}) | SU3: v2.20={:.3} -> Wilson2cFP={:.3} (fail {:.3}) -> SymanzikBest={:.3} (cr={:.2}, fail {:.3})",
        elapsed,
        BASE_SU2_KP_BETA_C,
        wilson_su2.beta_c_certified,
        wilson_su2.beta_first_fail,
        sym_su2_best.beta_c_certified,
        sym_su2_best.c_rhom,
        sym_su2_best.beta_first_fail,
        BASE_SU3_KP_BETA_C,
        wilson_su3.beta_c_certified,
        wilson_su3.beta_first_fail,
        sym_su3_best.beta_c_certified,
        sym_su3_best.c_rhom,
        sym_su3_best.beta_first_fail,
    );

    // ---------------------------------------------------------------------------------------------
    // SERIALIZE DETERMINISTIC JSON
    // ---------------------------------------------------------------------------------------------
    let fmt_fp_pt = |p: &NonHermitianFpSweepPoint| -> String {
        format!(
            "{{\"n_colors\":{},\"delta_bg\":{},\"delta_fluct\":{},\"max_fluct_norm_k\":{},\"non_hermiticity_rel\":{},\"lambda_min_herm\":{},\"sigma_min_live\":{},\"sym_part_min_eig\":{},\"delta_m_op_norm\":{},\"ostrowski_live_floor\":{},\"ostrowski_an_pen_ub\":{},\"ostrowski_an_floor\":{},\"fan_hoffman_an_floor\":{},\"det_sign\":{},\"log_abs_det\":{},\"ostrowski_live_holds\":{},\"fan_hoffman_holds\":{}}}",
            p.n_colors,
            fmt_f64(p.delta_bg),
            fmt_f64(p.delta_fluct),
            fmt_f64(p.max_fluct_norm_k),
            fmt_f64(p.non_hermiticity_rel),
            fmt_f64(p.lambda_min_herm),
            fmt_f64(p.sigma_min_live),
            fmt_f64(p.sym_part_min_eig),
            fmt_f64(p.delta_m_op_norm),
            fmt_f64(p.ostrowski_live_floor),
            fmt_f64(p.ostrowski_an_pen_ub),
            fmt_f64(p.ostrowski_an_floor),
            fmt_f64(p.fan_hoffman_an_floor),
            p.det_sign,
            fmt_f64(p.log_abs_det),
            p.ostrowski_live_holds,
            p.fan_hoffman_holds
        )
    };
    let fmt_l4_nh = |p: &LiveL4NonHermitianFp| -> String {
        format!(
            "{{\"n_colors\":{},\"dim_ghost\":{},\"delta_bg\":{},\"delta_fluct\":{},\"non_hermiticity_probe\":{},\"lambda_min_herm_l4\":{},\"sigma_min_live_l4\":{},\"delta_m_op_norm_l4\":{},\"ostrowski_live_floor_l4\":{},\"fan_hoffman_uniform_floor_l4\":{},\"ritz_res_sigma_sq\":{},\"bounds_verified\":{}}}",
            p.n_colors,
            p.dim_ghost,
            fmt_f64(p.delta_bg),
            fmt_f64(p.delta_fluct),
            fmt_f64(p.non_hermiticity_probe),
            fmt_f64(p.lambda_min_herm_l4),
            fmt_f64(p.sigma_min_live_l4),
            fmt_f64(p.delta_m_op_norm_l4),
            fmt_f64(p.ostrowski_live_floor_l4),
            fmt_f64(p.fan_hoffman_uniform_floor_l4),
            fmt_f64(p.ritz_res_sigma_sq),
            p.bounds_verified
        )
    };
    let fmt_nl_pt = |p: &NonlinearBlockSweepPoint| -> String {
        format!(
            "{{\"n_colors\":{},\"delta\":{},\"max_link_norm_k\":{},\"unitarity_err\":{},\"det1_err\":{},\"gauge_cov_err\":{},\"jac_fd_rel_err\":{},\"sigma_min_single\":{},\"sigma_max_single\":{},\"cond_single\":{},\"delta_s_jac_single\":{},\"nl_remainder_norm_k\":{},\"nl_ratio_over_delta_sq\":{},\"c_nl_certified_ub\":{},\"nl_bound_holds\":{}}}",
            p.n_colors,
            fmt_f64(p.delta),
            fmt_f64(p.max_link_norm_k),
            fmt_f64(p.unitarity_err),
            fmt_f64(p.det1_err),
            fmt_f64(p.gauge_cov_err),
            fmt_f64(p.jac_fd_rel_err),
            fmt_f64(p.sigma_min_single),
            fmt_f64(p.sigma_max_single),
            fmt_f64(p.cond_single),
            fmt_f64(p.delta_s_jac_single),
            fmt_f64(p.nl_remainder_norm_k),
            fmt_f64(p.nl_ratio_over_delta_sq),
            fmt_f64(p.c_nl_certified_ub),
            p.nl_bound_holds
        )
    };
    let fmt_nl_sum = |s: &NonlinearBlockSummary| -> String {
        let sw: Vec<String> = s.sweep.iter().map(fmt_nl_pt).collect();
        format!(
            "{{\"n_colors\":{},\"n_active_links_single\":{},\"n_active_links_star12\":{},\"flat_sigma_single_exact\":{},\"flat_sigma_min_star12\":{},\"flat_sigma_max_star12\":{},\"curved_star12_delta\":{},\"curved_sigma_min_star12\":{},\"curved_sigma_max_star12\":{},\"curved_cond_star12\":{},\"c_nl_certified_ub_at_012\":{},\"max_jac_shift_per_delta_sq\":{},\"c_jac_link_ub\":{},\"c_jac_1loop_ub\":{},\"delta_jac_horizon\":{},\"sweep\":[{}]}}",
            s.n_colors,
            s.n_active_links_single,
            s.n_active_links_star12,
            fmt_f64(s.flat_sigma_single_exact),
            fmt_f64(s.flat_sigma_min_star12),
            fmt_f64(s.flat_sigma_max_star12),
            fmt_f64(s.curved_star12_delta),
            fmt_f64(s.curved_sigma_min_star12),
            fmt_f64(s.curved_sigma_max_star12),
            fmt_f64(s.curved_cond_star12),
            fmt_f64(s.c_nl_certified_ub_at_012),
            fmt_f64(s.max_jac_shift_per_delta_sq),
            fmt_f64(s.c_jac_link_ub),
            fmt_f64(s.c_jac_1loop_ub),
            fmt_f64(s.delta_jac_horizon),
            sw.join(",")
        )
    };
    let fmt_step = |st: &RgStepContract| -> String {
        format!(
            "{{\"step_index\":{},\"scale_label\":\"{}\",\"beta_in\":{},\"g_sq_in\":{},\"r_in\":{},\"r_admissible_max\":{},\"c0_nl_boson_lo\":{},\"fp_nh_shift_hi\":{},\"jac_shift_hi\":{},\"inherited_error_hi\":{},\"c_eff_lo\":{},\"coercivity_ratio_lo\":{},\"kappa_lf_killing_lo\":{},\"peierls_rate_lo\":{},\"beta_out_lo\":{},\"g_sq_out_hi\":{},\"e_out_hi\":{},\"r_out_hi\":{},\"contract_closed\":{}}}",
            st.step_index,
            st.scale_label,
            fmt_f64(st.beta_in),
            fmt_f64(st.g_sq_in),
            fmt_f64(st.r_in),
            fmt_f64(st.r_admissible_max),
            fmt_f64(st.c0_nl_boson_lo),
            fmt_f64(st.fp_nh_shift_hi),
            fmt_f64(st.jac_shift_hi),
            fmt_f64(st.inherited_error_hi),
            fmt_f64(st.c_eff_lo),
            fmt_f64(st.coercivity_ratio_lo),
            fmt_f64(st.kappa_lf_killing_lo),
            fmt_f64(st.peierls_rate_lo),
            fmt_f64(st.beta_out_lo),
            fmt_f64(st.g_sq_out_hi),
            fmt_f64(st.e_out_hi),
            fmt_f64(st.r_out_hi),
            st.contract_closed
        )
    };
    let fmt_rg2 = |r: &Iterated2StepBalabanResult| -> String {
        format!(
            "{{\"n_colors\":{},\"delta_gribov_herm\":{},\"delta_gribov_nh\":{},\"delta_jac_horizon\":{},\"r_in_step2_max\":{},\"c_nl_coarse_factor\":{},\"beta_uv_1step_herm_v220\":{},\"beta_uv_1step_nh\":{},\"beta_uv_2step\":{},\"beta_uv_2step_first_fail\":{},\"delta_0_opt\":{},\"step1\":{},\"step2\":{},\"contract_r1_le_rin2\":{},\"asymptotic_freedom_g0_lt_g1_lt_g2\":{},\"zero_lnbeta_double_spending\":{}}}",
            r.n_colors,
            fmt_f64(r.delta_gribov_herm),
            fmt_f64(r.delta_gribov_nh),
            fmt_f64(r.delta_jac_horizon),
            fmt_f64(r.r_in_step2_max),
            fmt_f64(r.c_nl_coarse_factor),
            fmt_f64(r.beta_uv_1step_herm_v220),
            fmt_f64(r.beta_uv_1step_nh),
            fmt_f64(r.beta_uv_2step),
            fmt_f64(r.beta_uv_2step_first_fail),
            fmt_f64(r.delta_0_opt),
            fmt_step(&r.step1),
            fmt_step(&r.step2),
            r.contract_r1_le_rin2,
            r.asymptotic_freedom_g0_lt_g1_lt_g2,
            r.zero_lnbeta_double_spending
        )
    };
    let fmt_cl = |c: &ClusterPushPoint| -> String {
        format!(
            "{{\"action_label\":\"{}\",\"n_colors\":{},\"c_tri\":{},\"c_rhom\":{},\"beta_c_certified\":{},\"beta_first_fail\":{},\"c_opt_weight\":{},\"lhs_at_c_hi\":{},\"rhs_at_c_lo\":{},\"lhs_at_fail_hi\":{},\"rhs_at_fail_lo\":{},\"mass_gap_lower_at_c\":{},\"ratio_vs_v220_kp\":{},\"negative_control_past_roc_failed\":{}}}",
            c.action_label,
            c.n_colors,
            fmt_f64(c.c_tri),
            fmt_f64(c.c_rhom),
            fmt_f64(c.beta_c_certified),
            fmt_f64(c.beta_first_fail),
            fmt_f64(c.c_opt_weight),
            fmt_f64(c.lhs_at_c_hi),
            fmt_f64(c.rhs_at_c_lo),
            fmt_f64(c.lhs_at_fail_hi),
            fmt_f64(c.rhs_at_fail_lo),
            fmt_f64(c.mass_gap_lower_at_c),
            fmt_f64(c.ratio_vs_v220_kp),
            c.negative_control_past_roc_failed
        )
    };

    let fp2_s: Vec<String> = fp_sweep_su2.iter().map(fmt_fp_pt).collect();
    let fp3_s: Vec<String> = fp_sweep_su3.iter().map(fmt_fp_pt).collect();
    let sym2_s: Vec<String> = sym_su2_sweep.iter().map(fmt_cl).collect();
    let sym3_s: Vec<String> = sym_su3_sweep.iter().map(fmt_cl).collect();

    let json = format!(
        r#"{{
  "schema": "vibe.iterated_2step_balaban_nonhermitian_fp_and_cluster_push.v1",
  "mode": "{mode_str}",
  "pure_interval_certifications": true,
  "zero_unsafe_code": true,
  "zero_hashmap": true,
  "zero_prng": true,
  "elapsed_sec": {elapsed},
  "metric_hygiene": {{
    "su3_frobenius_diam_sq": "8*pi^2/3",
    "su3_killing_diam_sq": "4*pi^2/3",
    "killing_norm_relation": "||A||_K^2 = (1/2)||A||_F^2",
    "zero_lnbeta_double_spending": true
  }},
  "epistemic_boundaries": {{
    "nonhermitian_fluct_fp_singular_value_floor_verified": true,
    "nonlinear_16to1_block_jacobian_and_remainder_verified": true,
    "explicit_2step_a_2a_4a_contract_closure_verified": true,
    "wilson_2conn_fp_cluster_push_beats_v220_kp": true,
    "symanzik_beats_wilson_under_rigorous_l4_linf_su2": {sym_w_su2},
    "symanzik_beats_wilson_under_rigorous_l4_linf_su3": {sym_w_su3},
    "all_scale_k_to_infinity_nonabelian_rg_proved": false,
    "intermediate_crossover_unconditionally_bridged": false,
    "continuum_4d_ym_mass_gap_proved": false
  }},
  "part1_nonhermitian_fp": {{
    "c_fp_zero_iv": {c_fp_zero},
    "gamma_gh": {gamma_gh},
    "k_gh": {k_gh},
    "delta_gribov_herm_iv": {d_gh_herm},
    "delta_gribov_nh_iv": {d_gh_nh},
    "link_fd_rel_err_su2": {fd_su2},
    "link_fd_rel_err_su3": {fd_su3},
    "block16_sweep_su2": [{fp2_arr}],
    "block16_sweep_su3": [{fp3_arr}],
    "live_l4_su2": {l4_su2},
    "live_l4_su3": {l4_su3}
  }},
  "part2_nonlinear_block_jacobian": {{
    "su2": {nl2},
    "su3": {nl3}
  }},
  "part3_iterated_2step_balaban_rg": {{
    "mu_d4_haar": [{mu_h_lo},{mu_h_hi}],
    "mu_d4_all": [{mu_a_lo},{mu_a_hi}],
    "ln_mu_d4_all": [{ln_mu_lo},{ln_mu_hi}],
    "su2": {rg2_2},
    "su3": {rg2_3}
  }},
  "part4_symanzik_2conn_cluster_push": {{
    "dispersion_audit": {{
      "n_tris_per_site": {n_tris_s},
      "n_tris_per_edge": {n_tris_e},
      "n_rhombi_per_site": {n_rhom_s},
      "n_rhombi_per_edge": {n_rhom_e},
      "n_squares_per_site": {n_sq_s},
      "n_pillows_2tri_1rhom_per_edge": {n_pil_e},
      "tri_q2_cubic": {t_q2},
      "rhom_q2_cubic": {r_q2},
      "rhom_to_tri_continuum_ratio": {r_t_ratio},
      "tri_q4_over_q2_cubic": {t_q4_c},
      "rhom_q4_over_q2_cubic": {r_q4_c},
      "tri_q4_over_q2_root": {t_q4_r},
      "rhom_q4_over_q2_root": {r_q4_r},
      "isotropy_err_q2": {iso_q2},
      "isotropy_err_q4_tri": {iso_q4t},
      "isotropy_err_q4_rhom": {iso_q4r}
    }},
    "polymer_enumeration": {{
      "n_e_4_total": {ne4},
      "n_e_4_2conn_2reg": {ne4_2},
      "n_e_5_total": {ne5},
      "n_e_6_total": {ne6},
      "n_e_6_2conn_2reg": {ne6_2},
      "n_e_6_higher_deg": {ne6_h}
    }},
    "strong_coupling_method_comparison": {{
      "note": "Analytic polymer cluster-expansion thresholds (KP/FP, ~0.06/0.09) are distinct from separate Dobrushin/Collatz-Wielandt multi-link uniqueness bounds (0.346 SU(2), 0.635 SU(3) from v2.20.0).",
      "v220_kp_cluster_su2": {base_kp2},
      "v220_kp_cluster_su3": {base_kp3},
      "v220_dobrushin_cw_uniqueness_su2": 3.460000000000e-1,
      "v220_dobrushin_cw_uniqueness_su3": 6.350000000000e-1,
      "mixed_symanzik_holder_norm": "L4_tri_x_Linf_rhom_and_7_16_plus_8_15_branching",
      "rigorous_cluster_winner_su2": "{win_su2_lbl}",
      "rigorous_cluster_winner_su2_beta": {win_su2_b},
      "rigorous_cluster_winner_su3": "{win_su3_lbl}",
      "rigorous_cluster_winner_su3_beta": {win_su3_b}
    }},
    "v220_kp_baselines": {{
      "su2_kp_beta_c": {base_kp2},
      "su3_kp_beta_c": {base_kp3}
    }},
    "wilson_2conn_fp_su2": {w2},
    "wilson_2conn_fp_su3": {w3},
    "symanzik_best_su2": {sb2},
    "symanzik_best_su3": {sb3},
    "symanzik_sweep_su2": [{sym2_arr}],
    "symanzik_sweep_su3": [{sym3_arr}]
  }}
}}
"#,
        elapsed = fmt_f64(elapsed),
        sym_w_su2 = sym_beats_wilson_su2,
        sym_w_su3 = sym_beats_wilson_su3,
        win_su2_lbl = rigorous_winner_su2.action_label,
        win_su2_b = fmt_f64(rigorous_winner_su2.beta_c_certified),
        win_su3_lbl = rigorous_winner_su3.action_label,
        win_su3_b = fmt_f64(rigorous_winner_su3.beta_c_certified),
        c_fp_zero = fmt_f64(C_FP_ZERO_IV),
        gamma_gh = fmt_f64(GAMMA_GH),
        k_gh = fmt_f64(K_GH),
        d_gh_herm = fmt_f64(delta_gribov_herm),
        d_gh_nh = fmt_f64(delta_gribov_nh),
        fd_su2 = fmt_f64(fd_su2),
        fd_su3 = fmt_f64(fd_su3),
        fp2_arr = fp2_s.join(","),
        fp3_arr = fp3_s.join(","),
        l4_su2 = fmt_l4_nh(&l4_nh_su2),
        l4_su3 = fmt_l4_nh(&l4_nh_su3),
        nl2 = fmt_nl_sum(&nl_su2),
        nl3 = fmt_nl_sum(&nl_su3),
        mu_h_lo = fmt_f64(mu_haar.lo),
        mu_h_hi = fmt_f64(mu_haar.hi),
        mu_a_lo = fmt_f64(mu_all.lo),
        mu_a_hi = fmt_f64(mu_all.hi),
        ln_mu_lo = fmt_f64(ln_mu_all.lo),
        ln_mu_hi = fmt_f64(ln_mu_all.hi),
        rg2_2 = fmt_rg2(&rg2_su2),
        rg2_3 = fmt_rg2(&rg2_su3),
        n_tris_s = sym_disp.n_tris_per_site,
        n_tris_e = sym_disp.n_tris_per_edge,
        n_rhom_s = sym_disp.n_rhombi_per_site,
        n_rhom_e = sym_disp.n_rhombi_per_edge,
        n_sq_s = sym_disp.n_squares_per_site,
        n_pil_e = sym_disp.n_pillows_2tri_1rhom_per_edge,
        t_q2 = fmt_f64(sym_disp.tri_q2_cubic),
        r_q2 = fmt_f64(sym_disp.rhom_q2_cubic),
        r_t_ratio = fmt_f64(sym_disp.rhom_to_tri_continuum_ratio),
        t_q4_c = fmt_f64(sym_disp.tri_q4_over_q2_cubic),
        r_q4_c = fmt_f64(sym_disp.rhom_q4_over_q2_cubic),
        t_q4_r = fmt_f64(sym_disp.tri_q4_over_q2_root),
        r_q4_r = fmt_f64(sym_disp.rhom_q4_over_q2_root),
        iso_q2 = fmt_f64(sym_disp.isotropy_err_q2),
        iso_q4t = fmt_f64(sym_disp.isotropy_err_q4_tri),
        iso_q4r = fmt_f64(sym_disp.isotropy_err_q4_rhom),
        ne4 = poly_enum.n_e_4_total,
        ne4_2 = poly_enum.n_e_4_2conn_2reg,
        ne5 = poly_enum.n_e_5_total,
        ne6 = poly_enum.n_e_6_total,
        ne6_2 = poly_enum.n_e_6_2conn_2reg,
        ne6_h = poly_enum.n_e_6_higher_deg,
        base_kp2 = fmt_f64(BASE_SU2_KP_BETA_C),
        base_kp3 = fmt_f64(BASE_SU3_KP_BETA_C),
        w2 = fmt_cl(&wilson_su2),
        w3 = fmt_cl(&wilson_su3),
        sb2 = fmt_cl(&sym_su2_best),
        sb3 = fmt_cl(&sym_su3_best),
        sym2_arr = sym2_s.join(","),
        sym3_arr = sym3_s.join(","),
    );

    if let Some(p) = out_path {
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create_dir_all failed");
            }
        }
        let mut f = File::create(&p).expect("create output file failed");
        f.write_all(json.as_bytes()).expect("write output file failed");
    } else {
        print!("{json}");
    }
}
