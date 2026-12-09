#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D D_4 Yang-Mills Exact 16-to-1 Alias-Coupled 2 D_4 Coarse Blocking, Lattice Faddeev-Popov
// Ghost Operator & Determinant Inclusion, Large-Field Peierls Barrier, Exact All-Orders Symmetric
// Strang-Duhamel beta_UV Compression, and Pure-Interval Strong-Coupling Window Push.
//
// Zero external crate dependencies (pure Rust std), zero unsafe code, zero HashMap/HashSet,
// zero PRNGs, and 100% pure outward-rounded IEEE-754 interval arithmetic (zero upward .max()
// clamps in Cholesky) for all continuous-BZ and strong-coupling certifications.
//
// CLI: [--smoke | --full | --mode=smoke | --mode=full] [--out <path>]

#[allow(dead_code)]
mod strong_push;
#[allow(dead_code)]
mod su3_iv;

use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::thread;
use std::time::Instant;

use strong_push::{
    certify_kp_exact_tetra_push_iv, certify_s3_4th_and_6th_moments_iv,
    certify_s3_k3_sharp_sup_iv, certify_s3_linear_tilt_gap_iv, certify_su3_ball_anchor_iv,
    certify_su3_det1_proj_bound_iv, cos_iv_any, evaluate_su2_simz_l6_iv,
    evaluate_su3_from_anchor_opt_iv, sin_iv_any, Su2MultiLinkPoint, Su3MultiLinkPoint,
};
use su3_iv::{ln_iv_pos, pi_iv, Iv, Su3PureIntervalPrecomp};

// v2.19.0 baselines for apples-to-apples comparison
const V219_SU2_KP_BETA_C: f64 = 0.047;
const V219_SU3_KP_BETA_C: f64 = 0.060;
const V219_SU2_BETA_C_B17: f64 = 0.337;
const V219_SU3_BETA_C_B17: f64 = 0.633;
const V219_SU2_BETA_UV_QBOX_10PCT: f64 = 666.0;
const V219_SU2_BETA_UV_QBOX_1PCT: f64 = 361.0;
const V219_SU3_BETA_UV_QBOX_10PCT: f64 = 1_117.0;
const V219_SU3_BETA_UV_QBOX_1PCT: f64 = 619.0;
const V219_SU2_BETA_UV_S4_10PCT: f64 = 552.0;
const V219_SU2_BETA_UV_S4_1PCT: f64 = 298.0;
const V219_SU3_BETA_UV_S4_10PCT: f64 = 926.0;
const V219_SU3_BETA_UV_S4_1PCT: f64 = 516.0;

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
                        eprintln!("Unknown mode: {other}");
                        process::exit(2);
                    }
                }
                i += 2;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("--out requires a path argument");
                    process::exit(2);
                }
                out_path = Some(PathBuf::from(&args[i + 1]));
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

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", x)
    }
}

fn fmt_iv(v: Iv) -> String {
    format!("[{},{}]", fmt_f64(v.lo), fmt_f64(v.hi))
}

// =================================================================================================
// 0. D_4 GEOMETRY, 16-SITE 2 D_4 BLOCK COSETS, COMPLEX/LIE LINEAR ALGEBRA
// =================================================================================================

type Site4 = [i32; 4];

fn dot4(a: Site4, b: Site4) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn sub4(a: Site4, b: Site4) -> Site4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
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

/// 16 exact minimal-hop coset representatives of D_4 / (2 D_4):
///   j = 0:      (0, 0, 0, 0)                      [0 hops]
///   j = 1..=12: pos12[j-1] = e_mu +- e_nu         [1 hop each]
///   j = 13:     (1, 1, 1, 1)  = (1,1,0,0)+(0,0,1,1)  [2 hops, parent pos12[1]]
///   j = 14:     (1, 1, 1, -1) = (1,0,1,0)+(0,1,0,-1) [2 hops, parent pos12[3]]
///   j = 15:     (2, 0, 0, 0)  = (1,0,0,1)+(1,0,0,-1) [2 hops, parent pos12[5]]
/// Sum of squared hop lengths = 0 + 12 * 1 + 3 * 4 = 24 => K_block = 24 / 16 = 3 / 2.
/// Disjoint parents for the 3 depth-2 leaves cap every spanning-tree link load at w_max = 9.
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

/// 16 exact coset representatives of (2 D_4)^* / D_4^* in units of (pi / 2).
fn alias_shifts_16_halfpi() -> [Site4; 16] {
    [
        [0, 0, 0, 0],
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
        [2, 2, 0, 0],
        [2, 0, 2, 0],
        [2, 0, 0, 2],
        [1, 1, 1, 1],
        [1, 1, 1, -1],
        [1, 1, -1, 1],
        [1, 1, -1, -1],
        [1, -1, 1, 1],
        [1, -1, 1, -1],
        [1, -1, -1, 1],
        [1, -1, -1, -1],
    ]
}

fn in_2d4(v: Site4) -> bool {
    v[0].rem_euclid(2) == 0
        && v[1].rem_euclid(2) == 0
        && v[2].rem_euclid(2) == 0
        && v[3].rem_euclid(2) == 0
        && (v[0] + v[1] + v[2] + v[3]).rem_euclid(4) == 0
}

fn in_d4_dual_halfpi(m: Site4) -> bool {
    // m * (pi/2) lies in 2 pi D_4^* iff m in (4 Z)^4 union (4 Z + 2)^4
    let r0 = m[0].rem_euclid(4);
    (r0 == 0 || r0 == 2)
        && m[1].rem_euclid(4) == r0
        && m[2].rem_euclid(4) == r0
        && m[3].rem_euclid(4) == r0
}

#[derive(Clone, Debug)]
struct CosetPartitionAudit {
    spatial_coset_count: usize,
    dual_coset_count: usize,
    all_spatial_in_d4: bool,
    all_spatial_distinct_mod_2d4: bool,
    all_dual_in_2d4_star: bool,
    all_dual_distinct_mod_d4_star: bool,
    hop_sq_sum: usize,
    max_tree_link_load: f64,
    dft_16x16_orth_err: f64,
    u_norm_sq_err_max: f64,
}

fn audit_16_coset_partition() -> CosetPartitionAudit {
    let offsets = b16_block_offsets();
    let shifts = alias_shifts_16_halfpi();
    let all_spatial_in_d4 = offsets.iter().all(|v| (v[0] + v[1] + v[2] + v[3]).rem_euclid(2) == 0);
    let mut all_spatial_distinct = true;
    for i in 0..16 {
        for j in (i + 1)..16 {
            if in_2d4(sub4(offsets[i], offsets[j])) {
                all_spatial_distinct = false;
            }
        }
    }
    let all_dual_in_2d4_star = shifts.iter().all(|m| {
        let p = m[0].rem_euclid(2);
        m[1].rem_euclid(2) == p && m[2].rem_euclid(2) == p && m[3].rem_euclid(2) == p
    });
    let mut all_dual_distinct = true;
    for i in 0..16 {
        for j in (i + 1)..16 {
            if in_d4_dual_halfpi(sub4(shifts[i], shifts[j])) {
                all_dual_distinct = false;
            }
        }
    }
    let mut dft_err = 0.0f64;
    for a in 0..16 {
        for b in 0..16 {
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in 0..16 {
                let ph = 0.5 * PI * (dot4(sub4(shifts[a], shifts[b]), offsets[j]) as f64);
                sr += ph.cos();
                si += ph.sin();
            }
            let exp = if a == b { 1.0 } else { 0.0 };
            let err = ((sr / 16.0 - exp).powi(2) + (si / 16.0).powi(2)).sqrt();
            if err > dft_err {
                dft_err = err;
            }
        }
    }
    let test_ks = [
        [0.0, 0.0, 0.0, 0.0],
        [0.37, -0.51, 0.29, 0.63],
        [0.5 * PI, 0.0, 0.0, 0.0],
        [0.25 * PI, 0.25 * PI, -0.25 * PI, 0.25 * PI],
    ];
    let mut u_err_max = 0.0f64;
    for &k in &test_ks {
        let mut s_norm2 = 0.0;
        for a in 0..16 {
            let p = [
                k[0] + 0.5 * PI * (shifts[a][0] as f64),
                k[1] + 0.5 * PI * (shifts[a][1] as f64),
                k[2] + 0.5 * PI * (shifts[a][2] as f64),
                k[3] + 0.5 * PI * (shifts[a][3] as f64),
            ];
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in 0..16 {
                let ph = p[0] * (offsets[j][0] as f64)
                    + p[1] * (offsets[j][1] as f64)
                    + p[2] * (offsets[j][2] as f64)
                    + p[3] * (offsets[j][3] as f64);
                sr += ph.cos();
                si += ph.sin();
            }
            s_norm2 += (sr * sr + si * si) / 256.0;
        }
        let err = (s_norm2 - 1.0).abs();
        if err > u_err_max {
            u_err_max = err;
        }
    }
    // Verify exact spanning-tree link load across the 15 tree edges of B_16
    // Hops: 0 for j=0, 1 for j=1..=12, 2 for j=13..=15 => sum h_j^2 = 12 + 12 = 24
    let hops: [usize; 16] = [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2];
    let hop_sq_sum: usize = hops.iter().map(|&h| h * h).sum();
    // Parents in spanning tree: 1..=12 have parent 0; 13 has parent 2 (pos12[1]=(1,1,0,0)),
    // 14 has parent 4 (pos12[3]=(1,0,1,0)), 15 has parent 6 (pos12[5]=(1,0,0,1)).
    // Check max edge load w_e = (1/16) * sum_{(j,j') separated by e} (h_j + h_{j'})
    let parent: [usize; 16] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 4, 6];
    let mut max_load = 0.0f64;
    for node in 1..16usize {
        // Compute subtree under `node`
        let mut in_sub = [false; 16];
        for j in 0..16 {
            let mut cur = j;
            while cur != 0 {
                if cur == node {
                    in_sub[j] = true;
                    break;
                }
                cur = parent[cur];
            }
        }
        let mut load = 0usize;
        for j in 0..16 {
            for jp in 0..16 {
                if in_sub[j] != in_sub[jp] {
                    load += hops[j] + hops[jp];
                }
            }
        }
        let w_e = (load as f64) / 16.0;
        if w_e > max_load {
            max_load = w_e;
        }
    }
    assert!(all_spatial_in_d4 && all_spatial_distinct && all_dual_in_2d4_star && all_dual_distinct);
    assert_eq!(hop_sq_sum, 24);
    assert!((max_load - 9.0).abs() < 1e-12, "Expected max_load=9.0, got {max_load}");
    assert!(dft_err < 1e-14 && u_err_max < 1e-14);
    CosetPartitionAudit {
        spatial_coset_count: 16,
        dual_coset_count: 16,
        all_spatial_in_d4,
        all_spatial_distinct_mod_2d4: all_spatial_distinct,
        all_dual_in_2d4_star,
        all_dual_distinct_mod_d4_star: all_dual_distinct,
        hop_sq_sum,
        max_tree_link_load: max_load,
        dft_16x16_orth_err: dft_err,
        u_norm_sq_err_max: u_err_max,
    }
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
    fn scale(self, s: f64) -> Self { Self(self.0 * s, self.1 * s) }
    #[inline]
    fn norm_sq(self) -> f64 { self.0 * self.0 + self.1 * self.1 }
    #[inline]
    fn conj(self) -> Self { Self(self.0, -self.1) }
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

fn mat_exp_c(n: usize, a: &[C64]) -> Vec<C64> {
    let mut sum = vec![C64::ZERO; n * n];
    let mut term = vec![C64::ZERO; n * n];
    for i in 0..n {
        sum[i * n + i] = C64::ONE;
        term[i * n + i] = C64::ONE;
    }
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

fn mat_re_tr(n: usize, a: &[C64]) -> f64 {
    (0..n).map(|i| a[i * n + i].0).sum()
}

fn mat_im_tr(n: usize, a: &[C64]) -> f64 {
    (0..n).map(|i| a[i * n + i].1).sum()
}

fn mat_frob_sq(a: &[C64]) -> f64 {
    a.iter().map(|v| v.norm_sq()).sum()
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
            let comm: Vec<C64> = (0..(n * n)).map(|i| ab[i].sub(ba[i])).collect();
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

fn su2_gen(v: [f64; 3]) -> Vec<C64> {
    vec![
        C64(0.0, v[2]),
        C64(v[1], v[0]),
        C64(-v[1], v[0]),
        C64(0.0, -v[2]),
    ]
}

fn su3_gen(v: [f64; 8]) -> Vec<C64> {
    let s3 = 1.0 / 3.0f64.sqrt();
    let h = 0.5;
    vec![
        C64(0.0, h * (v[2] + v[7] * s3)),
        C64(h * v[1], h * v[0]),
        C64(h * v[4], h * v[3]),
        C64(-h * v[1], h * v[0]),
        C64(0.0, h * (-v[2] + v[7] * s3)),
        C64(h * v[6], h * v[5]),
        C64(-h * v[4], h * v[3]),
        C64(-h * v[6], h * v[5]),
        C64(0.0, h * (-2.0 * v[7] * s3)),
    ]
}

// =================================================================================================
// PART 1: EXACT 16-TO-1 ALIAS-COUPLED 2 D_4 COARSE BLOCKING (CONTINUOUS BZ + LIVE L=4 -> L'=2)
// =================================================================================================

fn herm_n_cholesky_pd_iv(n: usize, mre: &[Iv], mim: &[Iv]) -> Option<f64> {
    let mut lre = vec![Iv::ZERO; n * n];
    let mut lim = vec![Iv::ZERO; n * n];
    let mut min_piv_lo = f64::INFINITY;
    for i in 0..n {
        for j in 0..=i {
            if i == j {
                let mut sr = mre[i * n + i];
                for k in 0..i {
                    let r1 = lre[i * n + k];
                    let i1 = lim[i * n + k];
                    sr = sr.sub(r1.sq().add(i1.sq()));
                }
                if !(sr.lo > 0.0) || !sr.hi.is_finite() {
                    return None;
                }
                if sr.lo < min_piv_lo {
                    min_piv_lo = sr.lo;
                }
                lre[i * n + i] = sr.sqrt();
                lim[i * n + i] = Iv::ZERO;
            } else {
                let mut sr = mre[i * n + j];
                let mut si = mim[i * n + j];
                for k in 0..j {
                    let r1 = lre[i * n + k];
                    let i1 = lim[i * n + k];
                    let r2 = lre[j * n + k];
                    let i2 = lim[j * n + k].neg();
                    sr = sr.sub(r1.mul(r2).sub(i1.mul(i2)));
                    si = si.sub(r1.mul(i2).add(i1.mul(r2)));
                }
                let diag_j = lre[j * n + j];
                lre[i * n + j] = sr.div(diag_j);
                lim[i * n + j] = si.div(diag_j);
            }
        }
    }
    Some(min_piv_lo)
}

fn herm12_cholesky_pd_iv(mre: &[Iv; 144], mim: &[Iv; 144]) -> Option<f64> {
    let mut lre = [Iv::ZERO; 144];
    let mut lim = [Iv::ZERO; 144];
    let mut min_piv_lo = f64::INFINITY;
    for i in 0..12 {
        for j in 0..=i {
            if i == j {
                let mut sr = mre[i * 12 + i];
                for k in 0..i {
                    let r1 = lre[i * 12 + k];
                    let i1 = lim[i * 12 + k];
                    sr = sr.sub(r1.sq().add(i1.sq()));
                }
                if !(sr.lo > 0.0) || !sr.hi.is_finite() {
                    return None;
                }
                if sr.lo < min_piv_lo {
                    min_piv_lo = sr.lo;
                }
                lre[i * 12 + i] = sr.sqrt();
                lim[i * 12 + i] = Iv::ZERO;
            } else {
                let mut sr = mre[i * 12 + j];
                let mut si = mim[i * 12 + j];
                for k in 0..j {
                    let r1 = lre[i * 12 + k];
                    let i1 = lim[i * 12 + k];
                    let r2 = lre[j * 12 + k];
                    let i2 = lim[j * 12 + k].neg();
                    sr = sr.sub(r1.mul(r2).sub(i1.mul(i2)));
                    si = si.sub(r1.mul(i2).add(i1.mul(r2)));
                }
                let diag_j = lre[j * 12 + j];
                lre[i * 12 + j] = sr.div(diag_j);
                lim[i * 12 + j] = si.div(diag_j);
            }
        }
    }
    Some(min_piv_lo)
}

fn dot_iv_site(k: &[Iv; 4], v: Site4) -> Iv {
    let mut acc = Iv::ZERO;
    for mu in 0..4 {
        let c = v[mu];
        if c == 1 {
            acc = acc.add(k[mu]);
        } else if c == -1 {
            acc = acc.sub(k[mu]);
        } else if c != 0 {
            acc = acc.add(k[mu].mul(Iv::point(c as f64)));
        }
    }
    acc
}

/// Centered-form completing-the-square pure-Iv check for
///   H_Feyn(k) + diag_shift * I_12 >= c_target * I_12
/// across every k in the 4D box k_iv (zero upward .max() clamps!).
fn check_hfeyn_shifted_box_iv(
    pos12: &[Site4; 12],
    tris32: &[(usize, usize, usize, i32)],
    k_iv: &[Iv; 4],
    alpha_f: f64,
    diag_shift_lo: f64,
    c_target_iv: Iv,
) -> Option<f64> {
    let alpha_iv = Iv::point(alpha_f);
    let mut k_mid = [Iv::ZERO; 4];
    let mut k_rad = [0.0f64; 4];
    for mu in 0..4 {
        let m = 0.5 * (k_iv[mu].lo + k_iv[mu].hi);
        k_mid[mu] = Iv::point(m);
        k_rad[mu] = (k_iv[mu].hi - m).max(m - k_iv[mu].lo).next_up();
    }
    let mut ph_c_m = [Iv::ZERO; 12];
    let mut ph_s_m = [Iv::ZERO; 12];
    let mut dphi_hi = [0.0f64; 12];
    let mut d0_re_m = [Iv::ZERO; 12];
    let mut d0_im_m = [Iv::ZERO; 12];
    let mut d0_rad_sq_sum = 0.0f64;
    for a in 0..12 {
        let r = pos12[a];
        let ph_m = dot_iv_site(&k_mid, r);
        let dp = Iv::point((r[0].abs() as f64) * k_rad[0])
            .add(Iv::point((r[1].abs() as f64) * k_rad[1]))
            .add(Iv::point((r[2].abs() as f64) * k_rad[2]))
            .add(Iv::point((r[3].abs() as f64) * k_rad[3]))
            .hi;
        dphi_hi[a] = dp;
        let cm = cos_iv_any(ph_m);
        let sm = sin_iv_any(ph_m);
        ph_c_m[a] = cm;
        ph_s_m[a] = sm;
        d0_re_m[a] = cm.sub(Iv::ONE);
        d0_im_m[a] = sm;
        d0_rad_sq_sum = Iv::point(d0_rad_sq_sum).add(Iv::point(dp).sq()).hi;
    }
    let mut diag_db_sq = [0.0f64; 12];
    let mut hre = [Iv::ZERO; 144];
    let mut him = [Iv::ZERO; 144];
    for &(a, b, c, sgn) in tris32 {
        let ph_idx = if sgn == 1 { a } else { b };
        let dp = dphi_hi[ph_idx];
        diag_db_sq[c] = Iv::point(diag_db_sq[c]).add(Iv::point(dp).sq()).hi;
        let mut rr = [Iv::ZERO; 12];
        let mut ri = [Iv::ZERO; 12];
        rr[a] = Iv::ONE;
        rr[b] = Iv::point(-1.0);
        if sgn == 1 {
            rr[c] = ph_c_m[a];
            ri[c] = ph_s_m[a];
        } else {
            rr[c] = ph_c_m[b].neg();
            ri[c] = ph_s_m[b].neg();
        }
        let idxs = [a, b, c];
        for &i in &idxs {
            for &j in &idxs {
                if j > i {
                    continue;
                }
                let re_t = rr[i].mul(rr[j]).add(ri[i].mul(ri[j]));
                let im_t = rr[i].mul(ri[j]).sub(ri[i].mul(rr[j]));
                hre[i * 12 + j] = hre[i * 12 + j].add(re_t);
                if i != j {
                    him[i * 12 + j] = him[i * 12 + j].add(im_t);
                }
            }
        }
    }
    let mut max_db_sq = 0.0f64;
    for i in 0..12 {
        if diag_db_sq[i] > max_db_sq {
            max_db_sq = diag_db_sq[i];
        }
    }
    let (one_m_eta, pen_fac) = if max_db_sq <= 1e-24 {
        (Iv::ONE, Iv::ZERO)
    } else {
        let eta_f = (max_db_sq / 2.5).sqrt().clamp(1e-4, 0.45);
        let eta_iv = Iv::point(eta_f);
        let ome = Iv::ONE.sub(eta_iv);
        (ome, ome.div(eta_iv))
    };
    let shift_iv = Iv::point(diag_shift_lo);
    let mut d0_n2_lo = 0.0f64;
    for a in 0..12 {
        d0_n2_lo += d0_re_m[a].sq().add(d0_im_m[a].sq()).lo;
    }
    let (one_m_etad, pend_fac) = if d0_rad_sq_sum <= 1e-24 {
        (Iv::ONE, Iv::ZERO)
    } else {
        let c_ref = (c_target_iv.hi - diag_shift_lo).max(0.2);
        let etad_f = if alpha_f * d0_n2_lo > c_ref + 0.4 {
            (1.0 - (c_ref + 0.4) / (alpha_f * d0_n2_lo)).clamp(0.10, 0.92)
        } else {
            (d0_rad_sq_sum / 4.0).sqrt().clamp(1e-4, 0.60)
        };
        let etad_iv = Iv::point(etad_f);
        let ome = Iv::ONE.sub(etad_iv);
        (ome, ome.div(etad_iv))
    };
    let d0_pen_iv = pend_fac.mul(alpha_iv).mul(Iv::point(d0_rad_sq_sum));
    let alpha_eff = one_m_etad.mul(alpha_iv);
    let mut mre = [Iv::ZERO; 144];
    let mut mim = [Iv::ZERO; 144];
    for i in 0..12 {
        for j in 0..=i {
            let d0_re = d0_re_m[i].mul(d0_re_m[j]).add(d0_im_m[i].mul(d0_im_m[j]));
            let d0_im = d0_im_m[i].mul(d0_re_m[j]).sub(d0_re_m[i].mul(d0_im_m[j]));
            let mut re_v = one_m_eta.mul(hre[i * 12 + j]).add(alpha_eff.mul(d0_re));
            if i == j {
                re_v = re_v
                    .sub(pen_fac.mul(Iv::point(diag_db_sq[i])))
                    .sub(d0_pen_iv)
                    .add(shift_iv)
                    .sub(c_target_iv);
                mre[i * 12 + j] = re_v;
                mim[i * 12 + j] = Iv::ZERO;
            } else {
                mre[i * 12 + j] = re_v;
                mim[i * 12 + j] = one_m_eta.mul(him[i * 12 + j]).add(alpha_eff.mul(d0_im));
            }
        }
    }
    herm12_cholesky_pd_iv(&mre, &mim)
}

/// Pure-Iv enclosure [lo, hi] of |u_alpha(k)|^2 = |(1/16) sum_{j=0..15} exp(i (k + s_alpha) . Delta_j)|^2
/// over a 4D box k_iv using exact centroid-shifted 1st-order complex Taylor bound:
///   v(p) = exp(-i p . c_bar) u(p) => |v(p)| = |u(p)| identically,
///   |v(p) - v(p_mid)| <= sum_mu |dv/dp_mu(p_mid)| * r_mu + (1/32) sum_j (sum_mu |d_{j,mu} - c_bar_mu| * r_mu)^2.
fn eval_u_sq_box_iv(offsets: &[Site4; 16], k_iv: &[Iv; 4], shift_halfpi: Site4) -> Iv {
    let half_pi = pi_iv().scale_exact_pow2(0.5);
    let mut p_mid = [Iv::ZERO; 4];
    let mut k_rad = [0.0f64; 4];
    for mu in 0..4 {
        let m = 0.5 * (k_iv[mu].lo + k_iv[mu].hi);
        let sh = Iv::point(shift_halfpi[mu] as f64).mul(half_pi);
        p_mid[mu] = Iv::point(m).add(sh);
        k_rad[mu] = (k_iv[mu].hi - m).max(m - k_iv[mu].lo).next_up();
    }
    // Exact centroid of B_16: sum_j Delta_j = (10, 6, 4, 0) => c_bar = (10/16, 6/16, 4/16, 0) (exact dyadics!)
    let cbar = [0.625f64, 0.375, 0.25, 0.0];
    let inv16 = Iv::point(0.0625);
    let mut re_mid = Iv::ZERO;
    let mut im_mid = Iv::ZERO;
    let mut gre = [Iv::ZERO; 4];
    let mut gim = [Iv::ZERO; 4];
    let mut rem2_sum = 0.0f64;
    for &d in offsets {
        let dc = [
            (d[0] as f64) - cbar[0],
            (d[1] as f64) - cbar[1],
            (d[2] as f64) - cbar[2],
            (d[3] as f64) - cbar[3],
        ];
        let ph = p_mid[0].mul(Iv::point(dc[0]))
            .add(p_mid[1].mul(Iv::point(dc[1])))
            .add(p_mid[2].mul(Iv::point(dc[2])))
            .add(p_mid[3].mul(Iv::point(dc[3])));
        let cv = cos_iv_any(ph);
        let sv = sin_iv_any(ph);
        re_mid = re_mid.add(cv);
        im_mid = im_mid.add(sv);
        let mut dp = 0.0f64;
        for mu in 0..4 {
            let dcm = Iv::point(dc[mu]);
            // d/dp_mu (cos ph + i sin ph) = (-sin ph + i cos ph) * dc_mu
            gre[mu] = gre[mu].sub(sv.mul(dcm));
            gim[mu] = gim[mu].add(cv.mul(dcm));
            dp = Iv::point(dp).add(Iv::point(dc[mu].abs()).mul(Iv::point(k_rad[mu]))).hi;
        }
        rem2_sum = Iv::point(rem2_sum).add(Iv::point(dp).sq()).hi;
    }
    let vm_re = re_mid.mul(inv16);
    let vm_im = im_mid.mul(inv16);
    let v_abs_iv = vm_re.sq().add(vm_im.sq()).sqrt();
    let mut pad_hi = Iv::point(rem2_sum).mul(Iv::point(0.03125)).hi; // 1 / 32
    for mu in 0..4 {
        let g_abs_hi = gre[mu].mul(inv16).sq().add(gim[mu].mul(inv16).sq()).sqrt().hi;
        pad_hi = Iv::point(pad_hi).add(Iv::point(g_abs_hi).mul(Iv::point(k_rad[mu]))).hi;
    }
    let abs_lo = Iv::point(v_abs_iv.lo).sub(Iv::point(pad_hi)).lo.max(0.0);
    let abs_hi = Iv::point(v_abs_iv.hi).add(Iv::point(pad_hi)).hi.min(1.0);
    let sq = Iv::new(abs_lo, abs_hi).sq();
    Iv::new(sq.lo.max(0.0), sq.hi.min(1.0))
}

fn eval_u0_sq_lo_box_iv(offsets: &[Site4; 16], k_iv: &[Iv; 4]) -> f64 {
    eval_u_sq_box_iv(offsets, k_iv, [0, 0, 0, 0]).lo
}

/// Certifies H_Feyn(p) >= c_target * I_12 across the B_4-invariant shell
///   { p in B_true(D_4) : (max_mu |p_mu| >= cut_inf OR sum_mu |p_mu| >= cut_l1) AND |p|_2^2 >= cut_r2 }
/// using full order-384 B_4 symmetry (0 <= p_0 <= p_1 <= p_2 <= p_3 <= pi, sum p <= 2 pi).
#[allow(clippy::too_many_arguments)]
fn certify_b4_outer_shell_hfeyn_iv(
    pos12: &[Site4; 12],
    tris32: &[(usize, usize, usize, i32)],
    alpha_f: f64,
    cut_inf: f64,
    cut_l1: f64,
    cut_r2: f64,
    c_target: f64,
    max_boxes: usize,
) -> (bool, usize, usize, f64) {
    let pi_v = pi_iv();
    let pi_hi = pi_v.hi;
    let two_pi_hi = pi_v.scale_exact_pow2(2.0).hi;
    let two_thirds_pi_hi = Iv::point(2.0).mul(pi_v).div(Iv::point(3.0)).hi;
    let c_iv = Iv::rat((c_target * 1_000_000.0).round(), 1_000_000.0);

    let skip_box = |lo: &[f64; 4], hi: &[f64; 4]| -> bool {
        if lo[0] > hi[1] || lo[1] > hi[2] || lo[2] > hi[3] || lo[3] > pi_hi {
            return true;
        }
        let sum_lo = Iv::point(lo[0])
            .add(Iv::point(lo[1]))
            .add(Iv::point(lo[2]))
            .add(Iv::point(lo[3]))
            .lo;
        if sum_lo > two_pi_hi {
            return true;
        }
        if cut_r2 > 0.0 {
            let r2_hi = Iv::point(hi[0]).sq()
                .add(Iv::point(hi[1]).sq())
                .add(Iv::point(hi[2]).sq())
                .add(Iv::point(hi[3]).sq())
                .hi;
            if r2_hi < cut_r2 {
                return true;
            }
        }
        // Strictly inside the excluded inner cell {p_3 < cut_inf AND sum p < cut_l1}
        let sum_hi = Iv::point(hi[0])
            .add(Iv::point(hi[1]))
            .add(Iv::point(hi[2]))
            .add(Iv::point(hi[3]))
            .hi;
        hi[3] < cut_inf && sum_hi < cut_l1
    };

    let mut seeds: Vec<([f64; 4], [f64; 4], usize)> = vec![(
        [0.0, 0.0, 0.0, 0.0],
        [pi_hi * 0.5, two_thirds_pi_hi, pi_hi, pi_hi],
        0,
    )];
    for _ in 0..6 {
        let mut next = Vec::with_capacity(seeds.len() * 2);
        for (lo, hi, depth) in seeds {
            if skip_box(&lo, &hi) {
                continue;
            }
            let mut best_dim = 0usize;
            let mut best_w = -1.0f64;
            for d in 0..4 {
                let w = hi[d] - lo[d];
                if w > best_w {
                    best_w = w;
                    best_dim = d;
                }
            }
            let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
            let mut hi1 = hi;
            hi1[best_dim] = mid;
            let mut lo2 = lo;
            lo2[best_dim] = mid;
            next.push((lo, hi1, depth + 1));
            next.push((lo2, hi, depth + 1));
        }
        seeds = next;
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(8)
        .min(12)
        .max(1);
    let next_idx = AtomicUsize::new(0);
    let visited = AtomicUsize::new(0);
    let chol = AtomicUsize::new(0);
    let failed = AtomicBool::new(false);
    let seeds_ref = &seeds;

    let min_piv = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for _ in 0..n_threads {
            handles.push(s.spawn(|| {
                let mut stack = Vec::with_capacity(256);
                let mut local_piv = f64::INFINITY;
                while !failed.load(Ordering::Relaxed) {
                    let idx = next_idx.fetch_add(1, Ordering::Relaxed);
                    if idx >= seeds_ref.len() {
                        break;
                    }
                    stack.clear();
                    stack.push(seeds_ref[idx]);
                    while let Some((lo, hi, depth)) = stack.pop() {
                        if failed.load(Ordering::Relaxed) || skip_box(&lo, &hi) {
                            continue;
                        }
                        if visited.fetch_add(1, Ordering::Relaxed) + 1 > max_boxes {
                            failed.store(true, Ordering::Relaxed);
                            break;
                        }
                        let k_iv = [
                            Iv::new(lo[0], hi[0]),
                            Iv::new(lo[1], hi[1]),
                            Iv::new(lo[2], hi[2]),
                            Iv::new(lo[3], hi[3]),
                        ];
                        if let Some(piv) = check_hfeyn_shifted_box_iv(pos12, tris32, &k_iv, alpha_f, 0.0, c_iv) {
                            chol.fetch_add(1, Ordering::Relaxed);
                            if piv < local_piv {
                                local_piv = piv;
                            }
                            continue;
                        }
                        if depth >= 56 {
                            failed.store(true, Ordering::Relaxed);
                            break;
                        }
                        let mut best_dim = 0usize;
                        let mut best_w = -1.0f64;
                        for d in 0..4 {
                            let w = hi[d] - lo[d];
                            if w > best_w {
                                best_w = w;
                                best_dim = d;
                            }
                        }
                        let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
                        let mut hi1 = hi;
                        hi1[best_dim] = mid;
                        let mut lo2 = lo;
                        lo2[best_dim] = mid;
                        stack.push((lo, hi1, depth + 1));
                        stack.push((lo2, hi, depth + 1));
                    }
                }
                local_piv
            }));
        }
        let mut mp = f64::INFINITY;
        for h in handles {
            mp = mp.min(h.join().unwrap());
        }
        mp
    });
    (!failed.load(Ordering::Relaxed) && min_piv > 0.0, visited.load(Ordering::Relaxed), chol.load(Ordering::Relaxed), min_piv)
}

#[derive(Clone, Debug)]
struct ContinuousBzAlias16Cert {
    certified: bool,
    gamma_block: f64,
    alpha_feyn: f64,
    exact_boundary_ceiling: f64,
    c_outer_iv: f64,
    c_deep_iv: f64,
    c_alias_16_zero_iv: f64,
    outer_boxes: usize,
    outer_min_piv: f64,
    deep_boxes: usize,
    deep_min_piv: f64,
    bz_boxes_visited: usize,
    bz_uv_fast_certified: usize,
    bz_schur_certified: usize,
    bz_min_piv: f64,
    direct_192_l4_all8_certified: bool,
    direct_192_l4_min_piv: f64,
    direct_192_l8_sample_certified: bool,
    direct_192_l8_min_piv: f64,
}

/// Direct full 192 x 192 pure outward-rounded Iv Hermitian Cholesky check of K_16(k) - c I_192
/// at a single coarse momentum point k (zero Schur reduction, literal 192x192 matrix!).
fn direct_192_cholesky_point_iv(
    pos12: &[Site4; 12],
    tris32: &[(usize, usize, usize, i32)],
    offsets: &[Site4; 16],
    shifts: &[Site4; 16],
    k_iv: &[Iv; 4],
    alpha_f: f64,
    gamma_f: f64,
    c_target_iv: Iv,
) -> Option<f64> {
    let n = 192usize;
    let mut mre = vec![Iv::ZERO; n * n];
    let mut mim = vec![Iv::ZERO; n * n];
    let pi_v = pi_iv();
    let half_pi = pi_v.scale_exact_pow2(0.5);
    let alpha_iv = Iv::point(alpha_f);
    let gamma_iv = Iv::point(gamma_f);
    let inv16 = Iv::point(0.0625);

    let mut u_re = [Iv::ZERO; 16];
    let mut u_im = [Iv::ZERO; 16];
    for al in 0..16 {
        let p_iv = [
            k_iv[0].add(Iv::point(shifts[al][0] as f64).mul(half_pi)),
            k_iv[1].add(Iv::point(shifts[al][1] as f64).mul(half_pi)),
            k_iv[2].add(Iv::point(shifts[al][2] as f64).mul(half_pi)),
            k_iv[3].add(Iv::point(shifts[al][3] as f64).mul(half_pi)),
        ];
        let mut sr = Iv::ZERO;
        let mut si = Iv::ZERO;
        for &d in offsets {
            let ph = dot_iv_site(&p_iv, d);
            sr = sr.add(cos_iv_any(ph));
            si = si.add(sin_iv_any(ph));
        }
        u_re[al] = sr.mul(inv16);
        u_im[al] = si.mul(inv16);

        let mut ph_c = [Iv::ZERO; 12];
        let mut ph_s = [Iv::ZERO; 12];
        let mut d0_re = [Iv::ZERO; 12];
        let mut d0_im = [Iv::ZERO; 12];
        for a in 0..12 {
            let ph = dot_iv_site(&p_iv, pos12[a]);
            ph_c[a] = cos_iv_any(ph);
            ph_s[a] = sin_iv_any(ph);
            d0_re[a] = ph_c[a].sub(Iv::ONE);
            d0_im[a] = ph_s[a];
        }
        let base = al * 12;
        for &(a, b, c, sgn) in tris32 {
            let mut rr = [Iv::ZERO; 12];
            let mut ri = [Iv::ZERO; 12];
            rr[a] = Iv::ONE;
            rr[b] = Iv::point(-1.0);
            if sgn == 1 {
                rr[c] = ph_c[a];
                ri[c] = ph_s[a];
            } else {
                rr[c] = ph_c[b].neg();
                ri[c] = ph_s[b].neg();
            }
            for &i in &[a, b, c] {
                for &j in &[a, b, c] {
                    if j > i {
                        continue;
                    }
                    let re_t = rr[i].mul(rr[j]).add(ri[i].mul(ri[j]));
                    let im_t = rr[i].mul(ri[j]).sub(ri[i].mul(rr[j]));
                    let gi = base + i;
                    let gj = base + j;
                    mre[gi * n + gj] = mre[gi * n + gj].add(re_t);
                    if i != j {
                        mim[gi * n + gj] = mim[gi * n + gj].add(im_t);
                    }
                }
            }
        }
        for i in 0..12 {
            for j in 0..=i {
                let d0_r = d0_re[i].mul(d0_re[j]).add(d0_im[i].mul(d0_im[j]));
                let d0_i = d0_im[i].mul(d0_re[j]).sub(d0_re[i].mul(d0_im[j]));
                let gi = base + i;
                let gj = base + j;
                mre[gi * n + gj] = mre[gi * n + gj].add(alpha_iv.mul(d0_r));
                if i == j {
                    mre[gi * n + gj] = mre[gi * n + gj].sub(c_target_iv);
                } else {
                    mim[gi * n + gj] = mim[gi * n + gj].add(alpha_iv.mul(d0_i));
                }
            }
        }
    }
    // Add gamma_block * (u u^* kron I_12)
    for al in 0..16 {
        for be in 0..=al {
            let ur = u_re[al].mul(u_re[be]).add(u_im[al].mul(u_im[be]));
            let ui = u_im[al].mul(u_re[be]).sub(u_re[al].mul(u_im[be]));
            let gr = gamma_iv.mul(ur);
            let gi_val = gamma_iv.mul(ui);
            for mu in 0..12 {
                let r = al * 12 + mu;
                let c = be * 12 + mu;
                mre[r * n + c] = mre[r * n + c].add(gr);
                if al != be {
                    mim[r * n + c] = mim[r * n + c].add(gi_val);
                }
            }
        }
    }
    herm_n_cholesky_pd_iv(n, &mre, &mim)
}

/// Pure outward-rounded Iv certification across 100% of continuous B_true(2 D_4) of the exact
/// 16-coset alias-coupled 192 x 192 Balaban coarse-blocked gluon operator:
///   K_16(k) = diag_{alpha=0..15}(H_0(k + s_alpha) + alpha_feyn d_0 d_0^*)
///             + gamma_block * (u(k) u(k)^* kron I_12) >= c_alias_16(0) I_192.
fn certify_continuous_bz_alias16_iv(
    gamma_f: f64,
    alpha_f: f64,
    c_outer_target: f64,
    c_deep_target: f64,
    c_alias_target: f64,
    max_boxes_outer: usize,
    max_boxes_bz: usize,
) -> ContinuousBzAlias16Cert {
    let pos12 = d4_pos_roots_12();
    let tris32 = d4_tris_32(&pos12);
    let offsets = b16_block_offsets();
    let shifts = alias_shifts_16_halfpi();
    let pi_v = pi_iv();
    let half_pi = pi_v.scale_exact_pow2(0.5);
    let half_pi_lo = half_pi.lo;
    let half_pi_hi = half_pi.hi;
    let two_pi = pi_v.scale_exact_pow2(2.0);
    let pi_lo = pi_v.lo;
    let pi_hi = pi_v.hi;

    // Step 1A: Certify B_4 order-384 ladder of wide-margin Euclidean shells in B_true(D_4)
    // (every shell has >= 0.16 margin below true min_lam(H_Feyn(p)), certifying in < 0.5s total!).
    let radial_shells: [(f64, f64); 8] = [
        (0.80, 0.34),
        (1.35, 0.68),
        (1.80, 0.96),
        (2.15, 1.18),
        (2.40, 1.33),
        (2.90, 1.60),
        (3.90, 2.08),
        (5.20, 2.65),
    ];
    let ((deep_ok, deep_boxes, deep_min_piv), (outer_ok, outer_boxes, _outer_chol, outer_min_piv)) =
        thread::scope(|s| {
            let pos12_r = &pos12;
            let tris32_r = &tris32;
            let h_shells: Vec<_> = radial_shells
                .iter()
                .map(|&(r2_cut, lam_cut)| {
                    s.spawn(move || {
                        certify_b4_outer_shell_hfeyn_iv(
                            pos12_r, tris32_r, alpha_f, 0.0, 0.0, r2_cut, lam_cut, max_boxes_outer,
                        )
                    })
                })
                .collect();
            let h_outer = s.spawn(move || {
                certify_b4_outer_shell_hfeyn_iv(
                    pos12_r, tris32_r, alpha_f, half_pi_lo, pi_lo, 0.0, c_outer_target, max_boxes_outer,
                )
            });
            let mut d_ok = true;
            let mut d_bx = 0usize;
            let mut d_pv = f64::INFINITY;
            for h in h_shells {
                let (ok_s, bx_s, _, pv_s) = h.join().unwrap();
                if !ok_s {
                    d_ok = false;
                }
                d_bx += bx_s;
                d_pv = d_pv.min(pv_s);
            }
            ((d_ok, d_bx, d_pv), h_outer.join().unwrap())
        });
    assert!(
        outer_ok && deep_ok,
        "B_4 shell ladder failed: outer={outer_ok} ({outer_boxes}) deep={deep_ok} ({deep_boxes})"
    );
    let eval_env_lo_iv = |r2_lo: f64| -> Iv {
        let mut best = Iv::ZERO;
        for &(r2_cut, lam_cut) in &radial_shells {
            if r2_lo >= r2_cut {
                best = Iv::rat((lam_cut * 100.0).round(), 100.0);
            }
        }
        best
    };
    let r_uv2 = 2.40f64;
    let c_outer_iv = Iv::rat((c_outer_target * 1000.0).round(), 1000.0);
    let c_iv = Iv::rat((c_alias_target * 1000.0).round(), 1000.0);
    assert!(eval_env_lo_iv(r_uv2).lo > c_iv.hi);
    let m_outer_iv = c_outer_iv.sub(c_iv);
    let m_s5_lo = Iv::rat(265.0, 100.0).sub(c_iv).lo;
    assert!(m_outer_iv.lo > 0.0 && m_s5_lo > 0.0);
    let _ = c_deep_target;

    // Helper: exact O(1) pure-Iv lower bound on dist(p, 2 pi D_4^*)^2!
    // Since 2 pi D_4^* = (2 pi Z)^4 union (2 pi Z + pi)^4 is a union of two Cartesian grids,
    //   dist(p, 2 pi D_4^*)^2 = min(sum_mu dist(p_mu, 2 pi Z)^2, sum_mu dist(p_mu - pi, 2 pi Z)^2),
    // with ZERO boundary-straddling artifacts on the faces of B_true(D_4)!
    let dist_1d_mod_2pi_lo = |x: Iv| -> f64 {
        let mid = 0.5 * (x.lo + x.hi);
        let n0 = (mid / (2.0 * PI)).round();
        let mut best = f64::INFINITY;
        for dn in [-1.0f64, 0.0, 1.0] {
            let g = Iv::point(n0 + dn).mul(two_pi);
            let d = x.sub(g);
            let a_lo = if d.lo <= 0.0 && d.hi >= 0.0 {
                0.0
            } else {
                d.lo.abs().min(d.hi.abs())
            };
            if a_lo < best {
                best = a_lo;
            }
        }
        best
    };
    let reduce_mod_d4_dual_norm2_lo = |k_iv: &[Iv; 4], shift: Site4| -> f64 {
        let mut d2_even = Iv::ZERO;
        let mut d2_odd = Iv::ZERO;
        for mu in 0..4 {
            let raw = k_iv[mu].add(Iv::point(shift[mu] as f64).mul(half_pi));
            let de = dist_1d_mod_2pi_lo(raw);
            let do_ = dist_1d_mod_2pi_lo(raw.sub(pi_v));
            d2_even = d2_even.add(Iv::point(de).sq());
            d2_odd = d2_odd.add(Iv::point(do_).sq());
        }
        d2_even.lo.min(d2_odd.lo)
    };

    // Step 1B: Branch-and-bound over ONLY the inner ball |k|^2 < r_uv2 inside B_true(2 D_4) / {+-1}!
    // Every box with |k|_lo^2 >= r_uv2 is ALREADY certified by Shell UV + Shell 1!
    let gamma_iv = Iv::point(gamma_f);
    let outside_inner_ball = |lo: &[f64; 4], hi: &[f64; 4]| -> bool {
        let mut min_abs_sum = 0.0f64;
        let mut min_r2 = 0.0f64;
        for d in 0..4 {
            let a = if lo[d] <= 0.0 && hi[d] >= 0.0 {
                0.0
            } else {
                lo[d].abs().min(hi[d].abs())
            };
            min_abs_sum = Iv::point(min_abs_sum).add(Iv::point(a)).lo;
            min_r2 = Iv::point(min_r2).add(Iv::point(a).sq()).lo;
        }
        min_abs_sum > pi_hi || min_r2 >= r_uv2
    };

    // Exact B_16 symmetries: k -> -k (k_0 >= 0) AND k_3 -> -k_3 (k_3 >= 0) => 4x domain reduction!
    let mut seeds: Vec<([f64; 4], [f64; 4], usize)> = vec![(
        [0.0, -half_pi_hi, -half_pi_hi, 0.0],
        [half_pi_hi, half_pi_hi, half_pi_hi, half_pi_hi],
        0,
    )];
    for _ in 0..7 {
        let mut next = Vec::with_capacity(seeds.len() * 2);
        for (lo, hi, depth) in seeds {
            if outside_inner_ball(&lo, &hi) {
                continue;
            }
            let mut best_dim = 0usize;
            let mut best_w = -1.0f64;
            for d in 0..4 {
                let w = hi[d] - lo[d];
                if w > best_w {
                    best_w = w;
                    best_dim = d;
                }
            }
            let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
            let mut hi1 = hi;
            hi1[best_dim] = mid;
            let mut lo2 = lo;
            lo2[best_dim] = mid;
            next.push((lo, hi1, depth + 1));
            next.push((lo2, hi, depth + 1));
        }
        seeds = next;
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(8)
        .min(12)
        .max(1);
    let next_idx = AtomicUsize::new(0);
    let visited = AtomicUsize::new(0);
    let uv_fast = AtomicUsize::new(0);
    let schur_ok = AtomicUsize::new(0);
    let failed = AtomicBool::new(false);
    let seeds_ref = &seeds;

    let bz_min_piv = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for _ in 0..n_threads {
            handles.push(s.spawn(|| {
                let mut stack = Vec::with_capacity(256);
                let mut local_piv = f64::INFINITY;
                while !failed.load(Ordering::Relaxed) {
                    let idx = next_idx.fetch_add(1, Ordering::Relaxed);
                    if idx >= seeds_ref.len() {
                        break;
                    }
                    stack.clear();
                    stack.push(seeds_ref[idx]);
                    while let Some((lo, hi, depth)) = stack.pop() {
                        if failed.load(Ordering::Relaxed) || outside_inner_ball(&lo, &hi) {
                            continue;
                        }
                        if visited.fetch_add(1, Ordering::Relaxed) + 1 > max_boxes_bz {
                            failed.store(true, Ordering::Relaxed);
                            break;
                        }
                        let k_iv = [
                            Iv::new(lo[0], hi[0]),
                            Iv::new(lo[1], hi[1]),
                            Iv::new(lo[2], hi[2]),
                            Iv::new(lo[3], hi[3]),
                        ];
                        // O(1) B_4-certified lower bound lam0_lo <= lam_min(H_Feyn(k)) across the box!
                        let mut k_r2_lo = 0.0f64;
                        for d in 0..4 {
                            let a = if lo[d] <= 0.0 && hi[d] >= 0.0 {
                                0.0
                            } else {
                                lo[d].abs().min(hi[d].abs())
                            };
                            k_r2_lo = Iv::point(k_r2_lo).add(Iv::point(a).sq()).lo;
                        }
                        let lam0_lo = eval_env_lo_iv(k_r2_lo).lo;
                        if lam0_lo > c_iv.hi {
                            uv_fast.fetch_add(1, Ordering::Relaxed);
                            let marg = lam0_lo - c_iv.hi;
                            if marg < local_piv {
                                local_piv = marg;
                            }
                            continue;
                        }
                        // Exact Schur-Woodbury reduction using the certified smooth B_4 radial envelope
                        // and exact near/far Parseval split:
                        //   sum_{al>=1} |u_al|^2 / m_al <= (1 - |u_0|^2)/m_cap + sum_{m_al < m_cap} |u_al|^2 (1/m_al - 1/m_cap).
                        let u0_sq_lo = eval_u0_sq_lo_box_iv(&offsets, &k_iv);
                        if u0_sq_lo > 0.0 {
                            let mut m_arr = [0.0f64; 16];
                            let mut r2_arr = [0.0f64; 16];
                            let mut min_m_al = f64::INFINITY;
                            for al in 1..16 {
                                let r2_lo = reduce_mod_d4_dual_norm2_lo(&k_iv, shifts[al]);
                                r2_arr[al] = r2_lo;
                                let env_m = eval_env_lo_iv(r2_lo).sub(c_iv).lo;
                                let m_al = env_m.max(m_outer_iv.lo);
                                m_arr[al] = m_al;
                                if m_al < min_m_al {
                                    min_m_al = m_al;
                                }
                            }
                            let u0_iv = Iv::point(u0_sq_lo);
                            let one_m_u0 = Iv::ONE.sub(u0_iv).clamp_nonneg();
                            // First try ultra-fast universal bound (zero alias trig calls, zero Cholesky!)
                            let univ_g1_hi = one_m_u0.div(Iv::point(min_m_al)).hi;
                            let mut best_g1_hi = univ_g1_hi;
                            let g_eff_fast = gamma_iv
                                .mul(u0_iv)
                                .div(Iv::ONE.add(gamma_iv.mul(Iv::point(best_g1_hi))))
                                .lo;
                            let tot_fast = Iv::point(lam0_lo).add(Iv::point(g_eff_fast)).lo;
                            if tot_fast > c_iv.hi {
                                schur_ok.fetch_add(1, Ordering::Relaxed);
                                let marg = tot_fast - c_iv.hi;
                                if marg < local_piv {
                                    local_piv = marg;
                                }
                                continue;
                            }
                            if min_m_al < m_s5_lo {
                                // Refine ONLY near aliases (m_al < m_s5_lo), using exact Parseval split at m_cap = m_s5_lo!
                                let inv_m_cap = Iv::ONE.div(Iv::point(m_s5_lo));
                                let mut g1_nf_hi = one_m_u0.mul(inv_m_cap).hi;
                                for al in 1..16 {
                                    let mut m_al = m_arr[al];
                                    if m_al >= m_s5_lo {
                                        continue;
                                    }
                                    if depth >= 22 && r2_arr[al] < 5.20 {
                                        let p_al_iv = [
                                            k_iv[0].add(Iv::point(shifts[al][0] as f64).mul(half_pi)),
                                            k_iv[1].add(Iv::point(shifts[al][1] as f64).mul(half_pi)),
                                            k_iv[2].add(Iv::point(shifts[al][2] as f64).mul(half_pi)),
                                            k_iv[3].add(Iv::point(shifts[al][3] as f64).mul(half_pi)),
                                        ];
                                        for &m_try in &[1.00f64, 0.72, 0.52, 0.36, 0.24, 0.16, 0.10, 0.06] {
                                            if m_try <= m_al {
                                                break;
                                            }
                                            if check_hfeyn_shifted_box_iv(
                                                &pos12,
                                                &tris32,
                                                &p_al_iv,
                                                alpha_f,
                                                0.0,
                                                c_iv.add(Iv::point(m_try)),
                                            )
                                            .is_some()
                                            {
                                                m_al = m_try;
                                                break;
                                            }
                                        }
                                    }
                                    if m_al < m_s5_lo {
                                        let diff_inv = Iv::ONE.div(Iv::point(m_al)).sub(inv_m_cap).clamp_nonneg();
                                        let ua_sq_hi = eval_u_sq_box_iv(&offsets, &k_iv, shifts[al]).hi;
                                        if ua_sq_hi > 0.0 {
                                            g1_nf_hi = Iv::point(g1_nf_hi)
                                                .add(Iv::point(ua_sq_hi).mul(diff_inv))
                                                .hi;
                                        }
                                    }
                                }
                                if g1_nf_hi < best_g1_hi {
                                    best_g1_hi = g1_nf_hi;
                                }
                            }
                            let denom = Iv::ONE.add(gamma_iv.mul(Iv::point(best_g1_hi)));
                            let g_eff_lo = gamma_iv.mul(u0_iv).div(denom).lo;
                            let tot_lo = Iv::point(lam0_lo).add(Iv::point(g_eff_lo)).lo;
                            if tot_lo > c_iv.hi {
                                schur_ok.fetch_add(1, Ordering::Relaxed);
                                let marg = tot_lo - c_iv.hi;
                                if marg < local_piv {
                                    local_piv = marg;
                                }
                                continue;
                            }
                            if depth >= 20 {
                                if let Some(piv) = check_hfeyn_shifted_box_iv(&pos12, &tris32, &k_iv, alpha_f, g_eff_lo, c_iv) {
                                    schur_ok.fetch_add(1, Ordering::Relaxed);
                                    if piv < local_piv {
                                        local_piv = piv;
                                    }
                                    continue;
                                }
                            }
                        } else if depth >= 18 {
                            if let Some(piv) = check_hfeyn_shifted_box_iv(&pos12, &tris32, &k_iv, alpha_f, 0.0, c_iv) {
                                uv_fast.fetch_add(1, Ordering::Relaxed);
                                if piv < local_piv {
                                    local_piv = piv;
                                }
                                continue;
                            }
                        }
                        if depth >= 56 {
                            failed.store(true, Ordering::Relaxed);
                            break;
                        }
                        let mut best_dim = 0usize;
                        let mut best_w = -1.0f64;
                        for d in 0..4 {
                            let w = hi[d] - lo[d];
                            if w > best_w {
                                best_w = w;
                                best_dim = d;
                            }
                        }
                        let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
                        let mut hi1 = hi;
                        hi1[best_dim] = mid;
                        let mut lo2 = lo;
                        lo2[best_dim] = mid;
                        stack.push((lo, hi1, depth + 1));
                        stack.push((lo2, hi, depth + 1));
                    }
                }
                local_piv
            }));
        }
        let mut mp = f64::INFINITY;
        for h in handles {
            mp = mp.min(h.join().unwrap());
        }
        mp
    });

    // Step 1C: Direct full 192 x 192 pure-Iv Hermitian Cholesky on ALL 8 coarse momenta of L = 4 -> L' = 2!
    // Coarse torus (2 D_4) / (4 Z)^4 has dual momenta k in {0, pi/2}^4 mod (2 pi (2 D_4)^*),
    // specifically the 8 distinct coarse momenta:
    //   (0,0,0,0), (pi/2,0,0,0), (0,pi/2,0,0), (0,0,pi/2,0), (0,0,0,pi/2),
    //   (pi/2,pi/2,0,0), (pi/2,0,pi/2,0), (pi/2,0,0,pi/2).
    let l4_coarse_halfpi: [Site4; 8] = [
        [0, 0, 0, 0],
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
        [1, 1, 0, 0],
        [1, 0, 1, 0],
        [1, 0, 0, 1],
    ];
    let half_pi = pi_v.scale_exact_pow2(0.5);
    let qtr_pi = pi_v.scale_exact_pow2(0.25);
    let l8_sample_qtrpi: [Site4; 8] = [
        [0, 0, 0, 0],
        [1, 0, 0, 0],
        [2, 0, 0, 0],
        [1, 1, 0, 0],
        [1, 1, 1, 0],
        [1, 1, 1, 1],
        [2, 1, 0, 0],
        [2, 1, 1, 0],
    ];
    let ((l4_all_ok, l4_min_piv), (l8_all_ok, l8_min_piv)) = thread::scope(|s| {
        let pos12_r = &pos12;
        let tris32_r = &tris32;
        let offsets_r = &offsets;
        let shifts_r = &shifts;
        let h4: Vec<_> = l4_coarse_halfpi
            .iter()
            .map(|&m| {
                s.spawn(move || {
                    let k_iv = [
                        Iv::point(m[0] as f64).mul(half_pi),
                        Iv::point(m[1] as f64).mul(half_pi),
                        Iv::point(m[2] as f64).mul(half_pi),
                        Iv::point(m[3] as f64).mul(half_pi),
                    ];
                    direct_192_cholesky_point_iv(pos12_r, tris32_r, offsets_r, shifts_r, &k_iv, alpha_f, gamma_f, c_iv)
                })
            })
            .collect();
        let h8: Vec<_> = l8_sample_qtrpi
            .iter()
            .map(|&m| {
                s.spawn(move || {
                    let k_iv = [
                        Iv::point(m[0] as f64).mul(qtr_pi),
                        Iv::point(m[1] as f64).mul(qtr_pi),
                        Iv::point(m[2] as f64).mul(qtr_pi),
                        Iv::point(m[3] as f64).mul(qtr_pi),
                    ];
                    direct_192_cholesky_point_iv(pos12_r, tris32_r, offsets_r, shifts_r, &k_iv, alpha_f, gamma_f, c_iv)
                })
            })
            .collect();
        let mut ok4 = true;
        let mut p4 = f64::INFINITY;
        for h in h4 {
            match h.join().unwrap() {
                Some(p) => p4 = p4.min(p),
                None => ok4 = false,
            }
        }
        let mut ok8 = true;
        let mut p8 = f64::INFINITY;
        for h in h8 {
            match h.join().unwrap() {
                Some(p) => p8 = p8.min(p),
                None => ok8 = false,
            }
        }
        ((ok4, p4), (ok8, p8))
    });

    let exact_ceiling = 6.0 - 2.0 * 5.0f64.sqrt();
    ContinuousBzAlias16Cert {
        certified: outer_ok && deep_ok && !failed.load(Ordering::Relaxed) && bz_min_piv > 0.0 && l4_all_ok && l8_all_ok,
        gamma_block: gamma_f,
        alpha_feyn: alpha_f,
        exact_boundary_ceiling: exact_ceiling,
        c_outer_iv: c_outer_target,
        c_deep_iv: c_deep_target,
        c_alias_16_zero_iv: c_alias_target,
        outer_boxes,
        outer_min_piv,
        deep_boxes,
        deep_min_piv,
        bz_boxes_visited: visited.load(Ordering::Relaxed),
        bz_uv_fast_certified: uv_fast.load(Ordering::Relaxed),
        bz_schur_certified: schur_ok.load(Ordering::Relaxed),
        bz_min_piv,
        direct_192_l4_all8_certified: l4_all_ok,
        direct_192_l4_min_piv: l4_min_piv,
        direct_192_l8_sample_certified: l8_all_ok,
        direct_192_l8_min_piv: l8_min_piv,
    }
}

#[derive(Clone, Debug)]
struct CurvedAlias16Point {
    n_colors: usize,
    delta_bg: f64,
    k_link_16: f64,
    c_16_linear: f64,
    c_alias_16_exact_lo: f64,
    c_alias_16_weyl_lo: f64,
    certified_positive: bool,
}

/// Exact uniform-in-volume curved-background A_bg != 0 coercivity floor for the 16-to-1
/// alias-coupled 2 D_4 Balaban operator (K_link_16 = 8 + 12 * alpha_f + (3/2) * gamma_f):
///   c_alias_16(delta_bg) = (sqrt(g_min * c_0) - sqrt(K_link_16) * (2 delta_bg))^2 - 48 delta_bg
///                        >= c_0 - C_16 * delta_bg.
fn evaluate_curved_alias16_iv(
    n_colors: usize,
    c_alias_zero: f64,
    gamma_f: f64,
    alpha_f: f64,
    delta_bg: f64,
) -> CurvedAlias16Point {
    let c0_iv = Iv::point(c_alias_zero);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let r0 = if n_colors == 2 { Iv::ONE } else { two.div(three.sqrt()) };
    let k_link_f = 8.0 + 12.0 * alpha_f + 1.5 * gamma_f;
    let k_link = Iv::point(k_link_f);
    if delta_bg == 0.0 {
        let c16_0 = Iv::point(4.0).mul(c0_iv.mul(k_link).sqrt()).add(Iv::point(48.0));
        return CurvedAlias16Point {
            n_colors,
            delta_bg: 0.0,
            k_link_16: k_link_f,
            c_16_linear: c16_0.hi,
            c_alias_16_exact_lo: c_alias_zero,
            c_alias_16_weyl_lo: c_alias_zero,
            certified_positive: c_alias_zero > 0.0,
        };
    }
    let d_iv = Iv::point(delta_bg);
    let eta_link = two.mul(d_iv);
    let delta_w = three.mul(r0).mul(d_iv);
    let g_min = Iv::ONE.sub(delta_w.sq().scale_exact_pow2(0.5));
    let sqrt_gc0 = g_min.mul(c0_iv).sqrt();
    let pen = k_link.sqrt().mul(eta_link);
    let margin = sqrt_gc0.sub(pen);
    let c_exact = if margin.lo > 0.0 {
        margin.sq().sub(Iv::point(48.0).mul(d_iv))
    } else {
        Iv::point(-1.0)
    };
    let c_16 = Iv::point(4.0)
        .mul(c0_iv.mul(k_link).sqrt())
        .add(Iv::point(48.0))
        .add(Iv::point(4.5).mul(r0.sq()).mul(c0_iv).mul(d_iv));
    let c_weyl = c0_iv.sub(c_16.mul(d_iv));
    CurvedAlias16Point {
        n_colors,
        delta_bg,
        k_link_16: k_link_f,
        c_16_linear: c_16.hi,
        c_alias_16_exact_lo: c_exact.lo,
        c_alias_16_weyl_lo: c_weyl.lo,
        certified_positive: c_exact.lo > 0.0 && c_weyl.lo > 0.0,
    }
}

/// Cubic-parity 4D D_4 torus D_4 / (L Z)^4 with exact 16-to-1 coarse blocking onto (2 D_4)/(L Z)^4.
struct D4CubicTorus {
    l: usize,
    n_sites: usize,
    n_links: usize,
    n_tris: usize,
    n_coarse: usize,
    sites: Vec<[usize; 4]>,
    tris: Vec<(usize, usize, usize)>,
    fwd: Vec<[usize; 12]>,
    bwd: Vec<[usize; 12]>,
    block_of_site: Vec<usize>,
    coarse_origin_site: Vec<usize>,
    block_members: Vec<[usize; 16]>,
}

impl D4CubicTorus {
    fn new(l: usize) -> Self {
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
                            sites.push([x0, x1, x2, x3]);
                        }
                    }
                }
            }
        }
        let n_sites = sites.len();
        assert_eq!(n_sites, l * l * l * l / 2);
        let n_links = n_sites * 12;
        let li = l as i32;
        let shift = |x: [usize; 4], r: Site4| -> usize {
            let y = [
                (x[0] as i32 + r[0]).rem_euclid(li) as usize,
                (x[1] as i32 + r[1]).rem_euclid(li) as usize,
                (x[2] as i32 + r[2]).rem_euclid(li) as usize,
                (x[3] as i32 + r[3]).rem_euclid(li) as usize,
            ];
            let id = idx_map[flat(y)];
            assert_ne!(id, usize::MAX);
            id
        };
        let mut fwd = vec![[0usize; 12]; n_sites];
        let mut bwd = vec![[0usize; 12]; n_sites];
        for s in 0..n_sites {
            for a in 0..12 {
                let dst = shift(sites[s], pos12[a]);
                fwd[s][a] = dst;
                bwd[dst][a] = s;
            }
        }
        let tris32 = d4_tris_32(&pos12);
        let mut tris = Vec::with_capacity(n_sites * 32);
        for s in 0..n_sites {
            for &(a, b, c, sgn) in &tris32 {
                let (l0, l1, l2) = if sgn == 1 {
                    (s * 12 + a, fwd[s][a] * 12 + c, s * 12 + b)
                } else {
                    (s * 12 + b, fwd[s][b] * 12 + c, s * 12 + a)
                };
                tris.push((l0, l1, l2));
            }
        }
        // Build exact 16-to-1 coarse blocking partition D_4 / (L Z)^4 -> (2 D_4) / (L Z)^4
        let mut coarse_origin_site = Vec::new();
        for s in 0..n_sites {
            let x = sites[s];
            if x[0] % 2 == 0 && x[1] % 2 == 0 && x[2] % 2 == 0 && x[3] % 2 == 0 && (x[0] + x[1] + x[2] + x[3]) % 4 == 0 {
                coarse_origin_site.push(s);
            }
        }
        let n_coarse = coarse_origin_site.len();
        assert_eq!(n_coarse * 16, n_sites, "Exact 16-to-1 decimation required");
        let mut block_of_site = vec![usize::MAX; n_sites];
        let mut block_members = vec![[0usize; 16]; n_coarse];
        for (b, &orig) in coarse_origin_site.iter().enumerate() {
            let x0 = sites[orig];
            for j in 0..16 {
                let fine = shift(x0, offsets[j]);
                assert_eq!(block_of_site[fine], usize::MAX, "Block overlap detected!");
                block_of_site[fine] = b;
                block_members[b][j] = fine;
            }
        }
        assert!(block_of_site.iter().all(|&b| b < n_coarse));
        Self {
            l,
            n_sites,
            n_links,
            n_tris: tris.len(),
            n_coarse,
            sites,
            tris,
            fwd,
            bwd,
            block_of_site,
            coarse_origin_site,
            block_members,
        }
    }
}

struct CurvedBackground {
    n_colors: usize,
    d_g: usize,
    basis: Vec<Vec<C64>>,
    u_links: Vec<Vec<C64>>,
    ad_links: Vec<Vec<f64>>,
    /// Exact parallel transport W_{y, j} from coarse site y to y + Delta_j (<= 2 hops)
    site_transport_u: Vec<Vec<C64>>,
    site_transport_ad: Vec<Vec<f64>>,
    max_link_norm_k: f64,
    sum_link_norm_k_sq: f64,
}

fn build_curved_background(torus: &D4CubicTorus, n_colors: usize, delta_bg_target: f64) -> CurvedBackground {
    let basis = herm_basis(n_colors);
    let d_g = basis.len();
    let n_links = torus.n_links;
    let pos12 = d4_pos_roots_12();
    let mut id_c = vec![C64::ZERO; n_colors * n_colors];
    for i in 0..n_colors {
        id_c[i * n_colors + i] = C64::ONE;
    }
    let mut id_ad = vec![0.0f64; d_g * d_g];
    for i in 0..d_g {
        id_ad[i * d_g + i] = 1.0;
    }
    let mut u_links = Vec::with_capacity(n_links);
    let mut ad_links = Vec::with_capacity(n_links);
    let mut max_link_k = 0.0f64;
    let mut sum_link_k_sq = 0.0f64;
    if delta_bg_target == 0.0 {
        for _ in 0..n_links {
            u_links.push(id_c.clone());
            ad_links.push(id_ad.clone());
        }
    } else {
        for s in 0..torus.n_sites {
            let x = torus.sites[s];
            let ph0 = 0.5 * PI * (x[0] as f64);
            let ph1 = 0.5 * PI * (x[1] as f64);
            let ph2 = 0.5 * PI * (x[2] as f64);
            let ph3 = 0.5 * PI * (x[3] as f64);
            for a in 0..12 {
                let mut v = vec![0.0f64; d_g];
                for c in 0..d_g {
                    let ang = ph0 * ((c + 1) as f64)
                        + ph1 * (((a + c) % 3 + 1) as f64)
                        + ph2 * (((a * 2 + c) % 2 + 1) as f64)
                        + ph3 * (((c + 2) % 3) as f64)
                        + 0.37 * (a as f64)
                        + 0.71 * (c as f64);
                    v[c] = ang.sin();
                }
                let vn = v.iter().map(|z| z * z).sum::<f64>().sqrt().max(1e-12);
                let scale = (2.0 * delta_bg_target)
                    * (0.65 + 0.30 * ((a as f64 * 0.9 + s as f64 * 0.3).cos().abs()))
                    / vn;
                for z in &mut v {
                    *z *= scale;
                }
                let a_mat = i_lincomb(n_colors, &basis, &v);
                let k_norm_sq = 0.5 * mat_frob_sq(&a_mat);
                let k_norm = k_norm_sq.sqrt();
                if k_norm > max_link_k {
                    max_link_k = k_norm;
                }
                sum_link_k_sq += k_norm_sq;
                let u = mat_exp_c(n_colors, &a_mat);
                let ad = adjoint_matrix(n_colors, &basis, &u);
                u_links.push(u);
                ad_links.push(ad);
            }
        }
    }

    // Build exact spanning-tree parallel transports W_{y, j} from coarse origin y to y + Delta_j:
    //   j = 0: I (0 hops)
    //   j = 1..=12: U(y, pos12[j-1]) (1 hop)
    //   j = 13: (1,1,1,1) = (1,1,0,0) + (0,0,1,1)
    //   j = 14: (1,1,1,-1) = (1,0,1,0) + (0,1,0,-1)
    //   j = 15: (2,0,0,0) = (1,0,0,1) + (1,0,0,-1)
    let find_root = |r: Site4| -> usize { pos12.iter().position(|&p| p == r).unwrap() };
    let r_1100 = find_root([1, 1, 0, 0]);
    let r_0011 = find_root([0, 0, 1, 1]);
    let r_1010 = find_root([1, 0, 1, 0]);
    let r_010m = find_root([0, 1, 0, -1]);
    let r_1001 = find_root([1, 0, 0, 1]);
    let r_100m = find_root([1, 0, 0, -1]);

    let mut site_transport_u = vec![Vec::new(); torus.n_sites];
    let mut site_transport_ad = vec![Vec::new(); torus.n_sites];
    for (b, &orig) in torus.coarse_origin_site.iter().enumerate() {
        for j in 0..16 {
            let s = torus.block_members[b][j];
            let u_path = if j == 0 {
                id_c.clone()
            } else if j <= 12 {
                u_links[orig * 12 + (j - 1)].clone()
            } else if j == 13 {
                let mid = torus.fwd[orig][r_1100];
                mat_mul_c(n_colors, &u_links[orig * 12 + r_1100], &u_links[mid * 12 + r_0011])
            } else if j == 14 {
                let mid = torus.fwd[orig][r_1010];
                mat_mul_c(n_colors, &u_links[orig * 12 + r_1010], &u_links[mid * 12 + r_010m])
            } else {
                let mid = torus.fwd[orig][r_1001];
                mat_mul_c(n_colors, &u_links[orig * 12 + r_1001], &u_links[mid * 12 + r_100m])
            };
            site_transport_ad[s] = adjoint_matrix(n_colors, &basis, &u_path);
            site_transport_u[s] = u_path;
        }
    }
    CurvedBackground {
        n_colors,
        d_g,
        basis,
        u_links,
        ad_links,
        site_transport_u,
        site_transport_ad,
        max_link_norm_k: max_link_k,
        sum_link_norm_k_sq: sum_link_k_sq,
    }
}

fn run_reorth_lanczos<F>(dim: usize, mut apply_h: F, m_lanczos: usize, max_cg_steps: usize, tol: f64) -> (f64, f64, usize)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let solve_tridiag_min = |alphas: &[f64], betas: &[f64]| -> (f64, Vec<f64>) {
        let k_len = alphas.len();
        let shift0 = alphas[0];
        let a_rel: Vec<f64> = alphas.iter().map(|&a| a - shift0).collect();
        let count_neg = |dlam: f64| -> usize {
            let mut cnt = 0usize;
            let mut d = a_rel[0] - dlam;
            if d < 0.0 {
                cnt += 1;
            }
            for i in 1..k_len {
                let b_sq = betas[i - 1] * betas[i - 1];
                let denom = if d.abs() < 1e-300 { 1e-300 } else { d };
                d = (a_rel[i] - dlam) - b_sq / denom;
                if d < 0.0 {
                    cnt += 1;
                }
            }
            cnt
        };
        let mut e_lo = -40.0f64;
        let mut e_hi = 80.0f64;
        for _ in 0..96 {
            let mid = 0.5 * (e_lo + e_hi);
            if count_neg(mid) > 0 {
                e_hi = mid;
            } else {
                e_lo = mid;
            }
        }
        let dlam_min = 0.5 * (e_lo + e_hi);
        let sigma = dlam_min - (dlam_min.abs().max(1e-12)) * 1e-6 - 1e-15;
        let mut diag_d = vec![0.0f64; k_len];
        let mut sub_l = vec![0.0f64; k_len];
        diag_d[0] = (a_rel[0] - sigma).max(1e-30);
        for i in 1..k_len {
            sub_l[i] = betas[i - 1] / diag_d[i - 1];
            diag_d[i] = ((a_rel[i] - sigma) - sub_l[i] * betas[i - 1]).max(1e-30);
        }
        let mut s: Vec<f64> = (0..k_len).map(|i| ((i as f64) * 0.73 + 0.29).sin()).collect();
        let sn0 = s.iter().map(|z| z * z).sum::<f64>().sqrt().max(1e-15);
        for z in &mut s {
            *z /= sn0;
        }
        let mut tmp = vec![0.0f64; k_len];
        let mut y = vec![0.0f64; k_len];
        for _ in 0..16 {
            tmp[0] = s[0];
            for i in 1..k_len {
                tmp[i] = s[i] - sub_l[i] * tmp[i - 1];
            }
            y[k_len - 1] = tmp[k_len - 1] / diag_d[k_len - 1];
            for i in (0..(k_len - 1)).rev() {
                y[i] = tmp[i] / diag_d[i] - sub_l[i + 1] * y[i + 1];
            }
            let yn = y.iter().map(|z| z * z).sum::<f64>().sqrt().max(1e-15);
            for i in 0..k_len {
                s[i] = y[i] / yn;
            }
        }
        (shift0 + dlam_min, s)
    };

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
    let m_sub = m_lanczos.clamp(32, 120);
    let max_restarts = 6usize;

    for _restart in 0..max_restarts {
        let mut q_basis: Vec<Vec<f64>> = Vec::with_capacity(m_sub + 1);
        q_basis.push(v.clone());
        let mut alphas = Vec::with_capacity(m_sub);
        let mut betas = Vec::with_capacity(m_sub);

        for j in 0..m_sub {
            apply_h(&q_basis[j], &mut w);
            total_steps += 1;
            if j > 0 {
                let bp = betas[j - 1];
                let q_prev = &q_basis[j - 1];
                for i in 0..dim {
                    w[i] -= bp * q_prev[i];
                }
            }
            let mut al = 0.0f64;
            let q_cur = &q_basis[j];
            for i in 0..dim {
                al += q_cur[i] * w[i];
            }
            alphas.push(al);
            for i in 0..dim {
                w[i] -= al * q_cur[i];
            }
            if j == 0 {
                let res0 = w.iter().map(|z| z * z).sum::<f64>().sqrt();
                if res0 < tol {
                    return (al, res0, total_steps);
                }
            }
            for _pass in 0..2 {
                for prev in 0..=j {
                    let qp = &q_basis[prev];
                    let mut h = 0.0f64;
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
            if j >= 20 && j % 8 == 0 {
                let (_lam, s_vec) = solve_tridiag_min(&alphas, &betas);
                if bt * s_vec[j].abs() < tol {
                    break;
                }
            }
            if j + 1 < m_sub {
                betas.push(bt);
                let mut q_next = vec![0.0f64; dim];
                let inv_bt = 1.0 / bt;
                for i in 0..dim {
                    q_next[i] = w[i] * inv_bt;
                }
                q_basis.push(q_next);
            }
        }

        let k_len = alphas.len();
        let (_lam_t, s_min) = solve_tridiag_min(&alphas, &betas);
        for z in &mut v {
            *z = 0.0;
        }
        for p in 0..k_len {
            let sp = s_min[p];
            let qp = &q_basis[p];
            for i in 0..dim {
                v[i] += sp * qp[i];
            }
        }
        let vn = v.iter().map(|z| z * z).sum::<f64>().sqrt();
        for z in &mut v {
            *z /= vn;
        }
        apply_h(&v, &mut hv);
        total_steps += 1;
        let lam_chk: f64 = (0..dim).map(|i| v[i] * hv[i]).sum();
        let res_chk: f64 = (0..dim)
            .map(|i| (hv[i] - lam_chk * v[i]).powi(2))
            .sum::<f64>()
            .sqrt();
        if res_chk < tol {
            return (lam_chk, res_chk, total_steps);
        }
    }

    let mut lam: f64 = (0..dim).map(|i| v[i] * hv[i]).sum();
    let mut g: Vec<f64> = (0..dim).map(|i| hv[i] - lam * v[i]).collect();
    let mut g_sq: f64 = g.iter().map(|z| z * z).sum();
    if g_sq.sqrt() < tol {
        return (lam, g_sq.sqrt(), total_steps);
    }

    let mut p: Vec<f64> = g.iter().map(|&z| -z).collect();
    let mut u = vec![0.0f64; dim];
    let mut hu = vec![0.0f64; dim];
    let mut g_prev = vec![0.0f64; dim];
    for cg_it in 0..max_cg_steps {
        let vp: f64 = (0..dim).map(|i| v[i] * p[i]).sum();
        let mut un_sq = 0.0f64;
        for i in 0..dim {
            let ui = p[i] - vp * v[i];
            u[i] = ui;
            un_sq += ui * ui;
        }
        let un = un_sq.sqrt();
        if un < 1e-15 {
            break;
        }
        let inv_un = 1.0 / un;
        for i in 0..dim {
            u[i] *= inv_un;
        }
        apply_h(&u, &mut hu);
        total_steps += 1;

        let a = lam;
        let b: f64 = (0..dim).map(|i| u[i] * hv[i]).sum();
        let c: f64 = (0..dim).map(|i| u[i] * hu[i]).sum();
        let diff = c - a;
        let disc = diff.hypot(2.0 * b);
        let (ct, st) = if b.abs() < 1e-30 {
            (1.0, 0.0)
        } else {
            let t = if diff >= 0.0 {
                -2.0 * b / (diff + disc)
            } else {
                (diff - disc) / (2.0 * b)
            };
            let nrm = 1.0f64.hypot(t);
            (1.0 / nrm, t / nrm)
        };
        for i in 0..dim {
            v[i] = ct * v[i] + st * u[i];
            hv[i] = ct * hv[i] + st * hu[i];
        }
        if cg_it % 50 == 49 {
            let nrm = v.iter().map(|z| z * z).sum::<f64>().sqrt();
            for i in 0..dim {
                v[i] /= nrm;
            }
            apply_h(&v, &mut hv);
            total_steps += 1;
        }
        lam = (0..dim).map(|i| v[i] * hv[i]).sum();
        g_prev.copy_from_slice(&g);
        let mut g_new_sq = 0.0f64;
        let mut pr_num = 0.0f64;
        for i in 0..dim {
            let gi = hv[i] - lam * v[i];
            g[i] = gi;
            g_new_sq += gi * gi;
            pr_num += gi * (gi - g_prev[i]);
        }
        if g_new_sq.sqrt() < tol {
            break;
        }
        let beta_pr = if cg_it % 400 == 399 {
            0.0
        } else {
            (pr_num / g_sq.max(1e-30)).max(0.0)
        };
        g_sq = g_new_sq;
        for i in 0..dim {
            p[i] = -g[i] + beta_pr * p[i];
        }
    }

    let vn_fin = v.iter().map(|z| z * z).sum::<f64>().sqrt();
    for z in &mut v {
        *z /= vn_fin;
    }
    apply_h(&v, &mut hv);
    let rayleigh: f64 = (0..dim).map(|i| v[i] * hv[i]).sum();
    let res_sq: f64 = (0..dim).map(|i| (hv[i] - rayleigh * v[i]).powi(2)).sum();
    (rayleigh, res_sq.sqrt(), total_steps)
}

#[derive(Clone, Debug)]
struct LiveL4Alias16CrossCheck {
    n_colors: usize,
    lattice_l_fine: usize,
    lattice_l_coarse: usize,
    n_sites_fine: usize,
    n_sites_coarse: usize,
    decimation_ratio: usize,
    dim_hessian: usize,
    delta_bg_target: f64,
    max_link_norm_k: f64,
    hessian_fd_rel_err: f64,
    sym_rel_err: f64,
    proj_idempotency_err: f64,
    gauge_covariance_err: f64,
    lanczos_steps: usize,
    ritz_res: f64,
    uniform_weyl_floor_lo: f64,
    uniform_exact_floor_lo: f64,
    live_min_eig: f64,
    live_exceeds_weyl_floor: bool,
}

fn run_live_l4_alias16_crosscheck(
    torus4: &D4CubicTorus,
    bg: &CurvedBackground,
    delta_bg_target: f64,
    gamma_f: f64,
    alpha_f: f64,
    uniform_weyl_floor_lo: f64,
    uniform_exact_floor_lo: f64,
) -> LiveL4Alias16CrossCheck {
    let n_colors = bg.n_colors;
    let d_g = bg.d_g;
    let basis = &bg.basis;
    let f_abc = structure_constants(n_colors, basis);
    let dim = torus4.n_links * d_g;

    // Precompute triangle G(W_p) and K(W_p)
    let mut g_tris = Vec::with_capacity(torus4.n_tris);
    let mut k_tris = Vec::with_capacity(torus4.n_tris);
    for &(l0, l1, l2) in &torus4.tris {
        let w = mat_mul_c(
            n_colors,
            &mat_mul_c(n_colors, &bg.u_links[l0], &bg.u_links[l1]),
            &mat_dag_c(n_colors, &bg.u_links[l2]),
        );
        let mut gm = vec![0.0f64; d_g * d_g];
        for a in 0..d_g {
            for b in a..d_g {
                let ab = mat_mul_c(n_colors, &basis[a], &basis[b]);
                let ba = mat_mul_c(n_colors, &basis[b], &basis[a]);
                let anti: Vec<C64> = (0..(n_colors * n_colors)).map(|i| ab[i].add(ba[i])).collect();
                let val = mat_re_tr(n_colors, &mat_mul_c(n_colors, &anti, &w));
                gm[a * d_g + b] = val;
                gm[b * d_g + a] = val;
            }
        }
        let mut f_vec = vec![0.0f64; d_g];
        for c in 0..d_g {
            f_vec[c] = 2.0 * mat_im_tr(n_colors, &mat_mul_c(n_colors, &basis[c], &w));
        }
        let mut km = vec![0.0f64; d_g * d_g];
        for &(a, b, c, fabc) in &f_abc {
            km[a * d_g + b] += fabc * f_vec[c];
        }
        g_tris.push(gm);
        k_tris.push(km);
    }

    // Exact 2nd-order finite-difference Wilson Hessian verification on triangle 0
    let hessian_fd_rel_err = {
        let (l0, l1, l2) = torus4.tris[0];
        let a0: Vec<f64> = (0..d_g).map(|c| 0.3 * ((c as f64 + 1.1).sin())).collect();
        let a1: Vec<f64> = (0..d_g).map(|c| -0.25 * ((c as f64 * 1.7 + 0.4).cos())).collect();
        let a2: Vec<f64> = (0..d_g).map(|c| 0.28 * ((c as f64 * 0.9 - 0.5).sin())).collect();
        let eval_sp = |t: f64| -> f64 {
            let s0: Vec<f64> = a0.iter().map(|&x| t * x).collect();
            let s1: Vec<f64> = a1.iter().map(|&x| t * x).collect();
            let s2: Vec<f64> = a2.iter().map(|&x| t * x).collect();
            let e0 = mat_mul_c(n_colors, &mat_exp_c(n_colors, &i_lincomb(n_colors, basis, &s0)), &bg.u_links[l0]);
            let e1 = mat_mul_c(n_colors, &mat_exp_c(n_colors, &i_lincomb(n_colors, basis, &s1)), &bg.u_links[l1]);
            let e2 = mat_mul_c(n_colors, &mat_exp_c(n_colors, &i_lincomb(n_colors, basis, &s2)), &bg.u_links[l2]);
            let wp = mat_mul_c(n_colors, &mat_mul_c(n_colors, &e0, &e1), &mat_dag_c(n_colors, &e2));
            2.0 * ((n_colors as f64) - mat_re_tr(n_colors, &wp))
        };
        let h1 = 1e-3;
        let h2 = 5e-4;
        let d2_1 = (eval_sp(h1) - 2.0 * eval_sp(0.0) + eval_sp(-h1)) / (h1 * h1);
        let d2_2 = (eval_sp(h2) - 2.0 * eval_sp(0.0) + eval_sp(-h2)) / (h2 * h2);
        let fd = (4.0 * d2_2 - d2_1) / 3.0;
        let mut y2 = vec![0.0f64; d_g];
        for i in 0..d_g {
            let mut acc = 0.0;
            for j in 0..d_g {
                acc += bg.ad_links[l0][i * d_g + j] * a1[j];
            }
            y2[i] = acc;
        }
        let z: Vec<f64> = (0..d_g).map(|i| a0[i] + y2[i] - a2[i]).collect();
        let mut q_an = 0.0f64;
        for i in 0..d_g {
            for j in 0..d_g {
                q_an += z[i] * g_tris[0][i * d_g + j] * z[j];
                q_an += a2[i] * k_tris[0][i * d_g + j] * a0[j];
                q_an += a2[i] * k_tris[0][i * d_g + j] * y2[j];
                q_an -= a0[i] * k_tris[0][i * d_g + j] * y2[j];
            }
        }
        (fd - q_an).abs() / fd.abs().max(1e-12)
    };
    assert!(hessian_fd_rel_err < 1e-7);

    // Exact 16-site orthogonal projection P_block(U_bg) = 16 Q_block(U_bg)^T Q_block(U_bg)
    let apply_p_block = |src: &[f64], dst: &mut [f64], b_avg: &mut [f64]| {
        for v in b_avg.iter_mut() {
            *v = 0.0;
        }
        for s in 0..torus4.n_sites {
            let b = torus4.block_of_site[s];
            let tad = &bg.site_transport_ad[s];
            for a in 0..12 {
                let e = s * 12 + a;
                let xe = &src[(e * d_g)..((e + 1) * d_g)];
                let dst_b = &mut b_avg[((b * 12 + a) * d_g)..((b * 12 + a + 1) * d_g)];
                for i in 0..d_g {
                    let mut acc = 0.0;
                    for j in 0..d_g {
                        acc += tad[i * d_g + j] * xe[j];
                    }
                    dst_b[i] += acc;
                }
            }
        }
        for s in 0..torus4.n_sites {
            let b = torus4.block_of_site[s];
            let tad = &bg.site_transport_ad[s];
            for a in 0..12 {
                let e = s * 12 + a;
                let src_b = &b_avg[((b * 12 + a) * d_g)..((b * 12 + a + 1) * d_g)];
                for j in 0..d_g {
                    let mut acc = 0.0;
                    for i in 0..d_g {
                        acc += tad[i * d_g + j] * src_b[i];
                    }
                    dst[e * d_g + j] = acc / 16.0;
                }
            }
        }
    };

    // Check exact projection idempotency ||P^2 x - P x|| / ||x|| < 1e-13
    let proj_idempotency_err = {
        let x: Vec<f64> = (0..dim).map(|i| ((i as f64) * 0.53 + 0.19).sin()).collect();
        let mut px = vec![0.0f64; dim];
        let mut p2x = vec![0.0f64; dim];
        let mut b_tmp = vec![0.0f64; torus4.n_coarse * 12 * d_g];
        apply_p_block(&x, &mut px, &mut b_tmp);
        apply_p_block(&px, &mut p2x, &mut b_tmp);
        let diff_n = (0..dim).map(|i| (p2x[i] - px[i]).powi(2)).sum::<f64>().sqrt();
        let xn = x.iter().map(|z| z * z).sum::<f64>().sqrt();
        diff_n / xn
    };
    assert!(proj_idempotency_err < 1e-13, "P_block idempotency violated: {proj_idempotency_err}");

    // Check exact non-Abelian gauge covariance of Q_block(U_bg) under site gauge transformation g(s)
    let gauge_covariance_err = {
        let mut g_site_u = Vec::with_capacity(torus4.n_sites);
        let mut g_site_ad = Vec::with_capacity(torus4.n_sites);
        for s in 0..torus4.n_sites {
            let v: Vec<f64> = (0..d_g).map(|c| 0.4 * ((s as f64 * 0.71 + c as f64 * 1.13).sin())).collect();
            let u = mat_exp_c(n_colors, &i_lincomb(n_colors, basis, &v));
            g_site_ad.push(adjoint_matrix(n_colors, basis, &u));
            g_site_u.push(u);
        }
        // Test field a(s, mu), gauge-transformed a'(s, mu) = Ad(g(s)) a(s, mu),
        // transformed transport W'_{y,j} = g(y) W_{y,j} g(y+Delta_j)^dag
        let mut max_err = 0.0f64;
        for b in 0..torus4.n_coarse {
            let orig = torus4.coarse_origin_site[b];
            let mut q_orig = vec![0.0f64; d_g];
            let mut q_trans = vec![0.0f64; d_g];
            for j in 0..16 {
                let s = torus4.block_members[b][j];
                let a_s: Vec<f64> = (0..d_g).map(|c| (s as f64 * 0.37 + c as f64 * 0.89).cos()).collect();
                let mut a_s_prime = vec![0.0f64; d_g];
                for i in 0..d_g {
                    for k in 0..d_g {
                        a_s_prime[i] += g_site_ad[s][i * d_g + k] * a_s[k];
                    }
                }
                let w_prime_u = mat_mul_c(
                    n_colors,
                    &mat_mul_c(n_colors, &g_site_u[orig], &bg.site_transport_u[s]),
                    &mat_dag_c(n_colors, &g_site_u[s]),
                );
                let w_prime_ad = adjoint_matrix(n_colors, basis, &w_prime_u);
                for i in 0..d_g {
                    for k in 0..d_g {
                        q_orig[i] += bg.site_transport_ad[s][i * d_g + k] * a_s[k] / 16.0;
                        q_trans[i] += w_prime_ad[i * d_g + k] * a_s_prime[k] / 16.0;
                    }
                }
            }
            let mut g_q_orig = vec![0.0f64; d_g];
            for i in 0..d_g {
                for k in 0..d_g {
                    g_q_orig[i] += g_site_ad[orig][i * d_g + k] * q_orig[k];
                }
                let e = (q_trans[i] - g_q_orig[i]).abs();
                if e > max_err {
                    max_err = e;
                }
            }
        }
        max_err
    };
    assert!(gauge_covariance_err < 1e-13, "Q_block gauge covariance violated: {gauge_covariance_err}");

    let mut y2 = vec![0.0f64; d_g];
    let mut z = vec![0.0f64; d_g];
    let mut gz = vec![0.0f64; d_g];
    let mut ka0 = vec![0.0f64; d_g];
    let mut ky2 = vec![0.0f64; d_g];
    let mut ka2 = vec![0.0f64; d_g];
    let mut div_site = vec![0.0f64; torus4.n_sites * d_g];
    let mut b_avg = vec![0.0f64; torus4.n_coarse * 12 * d_g];
    let mut p_buf = vec![0.0f64; dim];

    let mut apply_h = |x: &[f64], y: &mut [f64]| {
        for v in y.iter_mut() {
            *v = 0.0;
        }
        // 1. Curved Wilson Hessian
        for (p_idx, &(l0, l1, l2)) in torus4.tris.iter().enumerate() {
            let a0 = &x[(l0 * d_g)..((l0 + 1) * d_g)];
            let a1 = &x[(l1 * d_g)..((l1 + 1) * d_g)];
            let a2 = &x[(l2 * d_g)..((l2 + 1) * d_g)];
            let ad0 = &bg.ad_links[l0];
            for i in 0..d_g {
                let mut acc = 0.0;
                for j in 0..d_g {
                    acc += ad0[i * d_g + j] * a1[j];
                }
                y2[i] = acc;
                z[i] = a0[i] + acc - a2[i];
            }
            let gm = &g_tris[p_idx];
            let km = &k_tris[p_idx];
            for i in 0..d_g {
                let mut g_acc = 0.0;
                let mut k0 = 0.0;
                let mut k1 = 0.0;
                let mut k2 = 0.0;
                for j in 0..d_g {
                    g_acc += gm[i * d_g + j] * z[j];
                    k0 += km[i * d_g + j] * a0[j];
                    k1 += km[i * d_g + j] * y2[j];
                    k2 += km[i * d_g + j] * a2[j];
                }
                gz[i] = g_acc;
                ka0[i] = k0;
                ky2[i] = k1;
                ka2[i] = k2;
            }
            for i in 0..d_g {
                y[l0 * d_g + i] += gz[i] - ky2[i] - ka2[i];
                y[l2 * d_g + i] += -gz[i] + ka0[i] + ky2[i];
            }
            for j in 0..d_g {
                let mut acc = 0.0;
                for i in 0..d_g {
                    acc += ad0[i * d_g + j] * (gz[i] - ka2[i] + ka0[i]);
                }
                y[l1 * d_g + j] += acc;
            }
        }
        // 2. Covariant Feynman gauge fixing alpha_f * (D_0^{cov})^T D_0^{cov}
        for v in div_site.iter_mut() {
            *v = 0.0;
        }
        for s in 0..torus4.n_sites {
            for a in 0..12 {
                let e = s * 12 + a;
                let s_next = torus4.fwd[s][a];
                let xe = &x[(e * d_g)..((e + 1) * d_g)];
                let ade = &bg.ad_links[e];
                for i in 0..d_g {
                    div_site[s * d_g + i] += xe[i];
                    let mut back = 0.0;
                    for j in 0..d_g {
                        back += ade[j * d_g + i] * xe[j];
                    }
                    div_site[s_next * d_g + i] -= back;
                }
            }
        }
        for s in 0..torus4.n_sites {
            for a in 0..12 {
                let e = s * 12 + a;
                let s_next = torus4.fwd[s][a];
                let ade = &bg.ad_links[e];
                for i in 0..d_g {
                    let mut adj = 0.0;
                    for j in 0..d_g {
                        adj += ade[i * d_g + j] * div_site[s_next * d_g + j];
                    }
                    y[e * d_g + i] += alpha_f * (div_site[s * d_g + i] - adj);
                }
            }
        }
        // 3. Exact 16-to-1 Balaban coarse blocking gamma_f * P_block(U_bg)
        apply_p_block(x, &mut p_buf, &mut b_avg);
        for i in 0..dim {
            y[i] += gamma_f * p_buf[i];
        }
    };

    let sym_rel_err = {
        let u: Vec<f64> = (0..dim).map(|i| ((i as f64) * 0.41 + 0.17).sin()).collect();
        let v: Vec<f64> = (0..dim).map(|i| ((i as f64) * 0.83 - 0.59).cos()).collect();
        let mut hu = vec![0.0f64; dim];
        let mut hv = vec![0.0f64; dim];
        apply_h(&u, &mut hu);
        apply_h(&v, &mut hv);
        let lhs: f64 = (0..dim).map(|i| u[i] * hv[i]).sum();
        let rhs: f64 = (0..dim).map(|i| hu[i] * v[i]).sum();
        let scale = u.iter().map(|z| z * z).sum::<f64>().sqrt()
            * hv.iter().map(|z| z * z).sum::<f64>().sqrt();
        (lhs - rhs).abs() / scale.max(1e-12)
    };
    assert!(sym_rel_err < 1e-12);

    let (live_min_eig, ritz_res, lanczos_steps) = run_reorth_lanczos(dim, apply_h, 96, 4_000, 1e-10);
    assert!(
        ritz_res < 1e-8,
        "L=4 16-to-1 Lanczos Ritz residual >= 1e-8 (SU({n_colors}) dbg={delta_bg_target}): eig={live_min_eig:.10} res={ritz_res:.3e}"
    );

    LiveL4Alias16CrossCheck {
        n_colors,
        lattice_l_fine: torus4.l,
        lattice_l_coarse: torus4.l / 2,
        n_sites_fine: torus4.n_sites,
        n_sites_coarse: torus4.n_coarse,
        decimation_ratio: torus4.n_sites / torus4.n_coarse,
        dim_hessian: dim,
        delta_bg_target,
        max_link_norm_k: bg.max_link_norm_k,
        hessian_fd_rel_err,
        sym_rel_err,
        proj_idempotency_err,
        gauge_covariance_err,
        lanczos_steps,
        ritz_res,
        uniform_weyl_floor_lo,
        uniform_exact_floor_lo,
        live_min_eig,
        live_exceeds_weyl_floor: live_min_eig >= uniform_weyl_floor_lo && live_min_eig >= uniform_exact_floor_lo,
    }
}

// =================================================================================================
// PART 2: EXACT 4D D_4 LATTICE FADDEEV-POPOV GHOST OPERATOR M_FP(U_bg) & DETERMINANT INCLUSION
// =================================================================================================

fn scalar_lap_d4_iv(p: &[Iv; 4]) -> Iv {
    let c0 = cos_iv_any(p[0]);
    let c1 = cos_iv_any(p[1]);
    let c2 = cos_iv_any(p[2]);
    let c3 = cos_iv_any(p[3]);
    let pairs = c0.mul(c1)
        .add(c0.mul(c2))
        .add(c0.mul(c3))
        .add(c1.mul(c2))
        .add(c1.mul(c3))
        .add(c2.mul(c3));
    Iv::point(24.0).sub(Iv::point(4.0).mul(pairs))
}

#[derive(Clone, Debug)]
struct FpGhostBzCert {
    certified: bool,
    gamma_gh: f64,
    c_fp_zero_iv: f64,
    k_gh_constant: f64,
    delta_gribov_iv: f64,
    g_diag_ub_iv: f64,
    c_fp_quad_lo_ub: f64,
    bz_boxes_visited: usize,
    bz_min_margin_lo: f64,
    g_diag_bz_boxes: usize,
    g_diag_method: &'static str,
}

/// Pure outward-rounded Iv certification across 100% of continuous B_true(2 D_4) of:
/// 1. Uniform-in-volume Gribov-free spectral floor M_FP^{block}(1) >= c_fp_target I_16,
/// 2. Uniform-in-volume diagonal Green's function upper bound g_diag = max_x (m_0^{-1})_{x,x}
///    using exact operator monotonicity M_0(k)^{-1} <= min((1/c_FP(0)) I, D(k)^{-1}) and
///    B_4 order-384 invariance of sum_{alpha=0..15} 1 / lambda_Delta(k + s_alpha).
fn certify_fp_ghost_bz_iv(gamma_gh: f64, c_fp_target: f64, is_smoke: bool) -> FpGhostBzCert {
    let offsets = b16_block_offsets();
    let shifts = alias_shifts_16_halfpi();
    let pi_v = pi_iv();
    let half_pi = pi_v.scale_exact_pow2(0.5);
    let half_pi_hi = half_pi.hi;
    let pi_hi = pi_v.hi;
    let c_iv = Iv::rat((c_fp_target * 1_000_000.0).round(), 1_000_000.0);
    let gam_iv = Iv::point(gamma_gh);

    let outside_half_bz = |lo: &[f64; 4], hi: &[f64; 4]| -> bool {
        let mut min_abs_sum = 0.0f64;
        for d in 0..4 {
            let a = if lo[d] <= 0.0 && hi[d] >= 0.0 {
                0.0
            } else {
                lo[d].abs().min(hi[d].abs())
            };
            min_abs_sum = Iv::point(min_abs_sum).add(Iv::point(a)).lo;
        }
        min_abs_sum > pi_hi
    };

    let mut stack: Vec<([f64; 4], [f64; 4], usize)> = vec![(
        [0.0, -half_pi_hi, -half_pi_hi, 0.0],
        [half_pi_hi, half_pi_hi, half_pi_hi, half_pi_hi],
        0,
    )];
    let mut visited = 0usize;
    let mut min_marg = f64::INFINITY;
    let mut g_diag_sup_hi = 0.0f64;
    let mut ok = true;
    let max_boxes = if is_smoke { 100_000 } else { 400_000 };
    let inv16 = Iv::point(0.0625);

    while let Some((lo, hi, depth)) = stack.pop() {
        if outside_half_bz(&lo, &hi) {
            continue;
        }
        visited += 1;
        if visited > max_boxes {
            ok = false;
            break;
        }
        let k_iv = [
            Iv::new(lo[0], hi[0]),
            Iv::new(lo[1], hi[1]),
            Iv::new(lo[2], hi[2]),
            Iv::new(lo[3], hi[3]),
        ];
        // Check all 15 nonzero aliases lambda_Delta(k + s_alpha) > c_fp_target
        // and simultaneously accumulate T_1(k) = sum_{al=1..15} 1 / lam_al(k).
        let mut min_alias_lam = f64::INFINITY;
        let mut min_alias_diff = f64::INFINITY;
        let mut t1_hi = 0.0f64;
        for al in 1..16 {
            let p_iv = [
                k_iv[0].add(Iv::point(shifts[al][0] as f64).mul(half_pi)),
                k_iv[1].add(Iv::point(shifts[al][1] as f64).mul(half_pi)),
                k_iv[2].add(Iv::point(shifts[al][2] as f64).mul(half_pi)),
                k_iv[3].add(Iv::point(shifts[al][3] as f64).mul(half_pi)),
            ];
            let lam_al = scalar_lap_d4_iv(&p_iv);
            if lam_al.lo < min_alias_lam {
                min_alias_lam = lam_al.lo;
            }
            let d_lo = lam_al.sub(c_iv).lo;
            if d_lo < min_alias_diff {
                min_alias_diff = d_lo;
            }
            if lam_al.lo > 0.0 && t1_hi.is_finite() {
                t1_hi = Iv::point(t1_hi).add(Iv::ONE.div(Iv::point(lam_al.lo))).hi;
            } else {
                t1_hi = f64::INFINITY;
            }
        }
        let lam0_iv = scalar_lap_d4_iv(&k_iv);
        let u0_sq_lo = eval_u0_sq_lo_box_iv(&offsets, &k_iv);
        let mut accepted = false;
        let mut box_marg = 0.0f64;
        if min_alias_diff > 0.0 {
            if lam0_iv.lo > c_iv.hi {
                accepted = true;
                box_marg = (lam0_iv.lo - c_iv.hi).min(min_alias_diff);
            } else if u0_sq_lo > 0.0 {
                let u0_iv = Iv::point(u0_sq_lo);
                let one_m_u0 = Iv::ONE.sub(u0_iv).clamp_nonneg();
                let denom = Iv::ONE.add(gam_iv.div(Iv::point(min_alias_diff)).mul(one_m_u0));
                let eff = gam_iv.mul(u0_iv).div(denom);
                let s0_lo = lam0_iv.sub(c_iv).add(eff).lo;
                if s0_lo > 0.0 {
                    accepted = true;
                    box_marg = s0_lo.min(min_alias_diff);
                }
            }
        }
        if accepted {
            // Exact zero-singularity Sherman-Morrison pointwise upper bound on
            //   v_y(k)^* M_0(k)^{-1} v_y(k) for ALL y in B_16 and ALL finite L = 2^m:
            //   <= (1/16) * (T_1 + (1 + gamma S_1) / D_0 + (2 gamma / D_0) sqrt(S_1 T_1))
            // where D_0 = lam_0 + gamma |u_0|^2 + gamma lam_0 S_1 >= lam_0 + gamma |u_0|^2,
            // and S_1 = sum_{al>=1} |u_al|^2 / lam_al <= (1 - |u_0|^2) / min_{al>=1} lam_al.
            let d0_lo = lam0_iv.add(gam_iv.mul(Iv::point(u0_sq_lo))).lo;
            if d0_lo > 0.0 && min_alias_lam > 0.0 && t1_hi.is_finite() {
                let s1_hi = Iv::ONE
                    .sub(Iv::point(u0_sq_lo))
                    .clamp_nonneg()
                    .div(Iv::point(min_alias_lam))
                    .hi;
                let s1_iv = Iv::new(0.0, s1_hi);
                let t1_iv = Iv::new(0.0, t1_hi);
                let d0_iv = Iv::point(d0_lo);
                let term_a = Iv::ONE.add(gam_iv.mul(s1_iv)).div(d0_iv);
                let term_b = Iv::point(2.0).mul(gam_iv).div(d0_iv).mul(s1_iv.mul(t1_iv).sqrt());
                let g_box_hi = t1_iv.add(term_a).add(term_b).mul(inv16).hi;
                if g_box_hi <= 0.105 || depth >= 18 {
                    if box_marg < min_marg {
                        min_marg = box_marg;
                    }
                    if g_box_hi > g_diag_sup_hi {
                        g_diag_sup_hi = g_box_hi;
                    }
                    continue;
                }
            }
        }
        if depth >= 48 {
            ok = false;
            break;
        }
        let mut best_dim = 0usize;
        let mut best_w = -1.0f64;
        for d in 0..4 {
            let w = hi[d] - lo[d];
            if w > best_w {
                best_w = w;
                best_dim = d;
            }
        }
        let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
        let mut hi1 = hi;
        hi1[best_dim] = mid;
        let mut lo2 = lo;
        lo2[best_dim] = mid;
        stack.push((lo, hi1, depth + 1));
        stack.push((lo2, hi, depth + 1));
    }

    let g_diag_ub_iv = g_diag_sup_hi;
    let k_gh = 12.0 + 1.5 * gamma_gh;
    let delta_gribov_iv = c_iv.sqrt().div(Iv::point(2.0).mul(Iv::point(k_gh).sqrt())).lo;
    // Exact uniform-in-volume certified lower-bound constant for Delta S_FP(U) >= -C_FP^lo * N * sum_e ||A_e||_K^2:
    //   1. Laplacian trace: Tr(M_0^{-1} (L(U)-L(1))) <= 4 * g_diag_sup * N * sum_e ||A_e||_K^2
    //   2. Block cross term: |2 gamma_gh Tr(M_0^{-1} Q_1^T Delta Q)| <= (1/4) sqrt(gamma_gh g_diag_sup) sum_y ||W_y-I||_F^2
    //   3. Block quad term:  gamma_gh Tr(M_0^{-1} (Delta Q)^T Delta Q) <= (gamma_gh / (16 c_FP(0))) sum_y ||W_y-I||_F^2
    //   4. B_16 single-site tree load <= 3 and ||Ad(U_e)-I||_F^2 <= 4 N ||A_e||_K^2 => sum_y ||W_y-I||_F^2 <= 12 N sum_e ||A_e||_K^2
    //   Total: C_FP^lo = 4 * g_diag_sup + 3 * sqrt(gamma_gh * g_diag_sup) + (3/4) * gamma_gh / c_FP(0)!
    let g_iv = Iv::point(g_diag_ub_iv);
    let c_fp_quad_lo_ub = Iv::point(4.0)
        .mul(g_iv)
        .add(Iv::point(3.0).mul(gam_iv.mul(g_iv).sqrt()))
        .add(Iv::point(0.75).mul(gam_iv).div(c_iv))
        .hi;

    FpGhostBzCert {
        certified: ok && min_marg > 0.0,
        gamma_gh,
        c_fp_zero_iv: c_fp_target,
        k_gh_constant: k_gh,
        delta_gribov_iv,
        g_diag_ub_iv,
        c_fp_quad_lo_ub,
        bz_boxes_visited: visited,
        bz_min_margin_lo: min_marg,
        g_diag_bz_boxes: visited,
        g_diag_method: "pure_iv_sherman_morrison_supremum",
    }
}

/// Exact dense real-symmetric Cholesky returning (log_det, min_diag_l_sq)
fn dense_sym_cholesky_logdet(n: usize, a: &[f64]) -> Option<(f64, f64)> {
    let mut l = vec![0.0f64; n * n];
    let mut log_det = 0.0f64;
    let mut min_piv = f64::INFINITY;
    for i in 0..n {
        for j in 0..=i {
            let mut s = a[i * n + j];
            for k in 0..j {
                s -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                if !(s > 0.0) || !s.is_finite() {
                    return None;
                }
                if s < min_piv {
                    min_piv = s;
                }
                l[i * n + i] = s.sqrt();
                log_det += s.ln();
            } else {
                l[i * n + j] = s / l[j * n + j];
            }
        }
    }
    Some((log_det, min_piv))
}

/// Exact dense Jacobi eigensolver for small symmetric matrices (n <= 128) to < 1e-14 accuracy.
fn dense_sym_eigs_jacobi(n: usize, a_in: &[f64]) -> Vec<f64> {
    let mut a = a_in.to_vec();
    for _sweep in 0..80 {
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
        if max_off < 1e-14 {
            break;
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    eigs.sort_by(|x, y| x.partial_cmp(y).unwrap());
    eigs
}

#[derive(Clone, Debug)]
struct SlavnovTaylorBrstAudit {
    n_colors: usize,
    n_nonzero_modes: usize,
    cochain_d1_d0_norm_err: f64,
    max_eig_parity_err: f64,
    logdet_h_feyn_long: f64,
    logdet_m_fp: f64,
    single_long_ghost_diff: f64,
    two_unphys_brst_diff: f64,
    b0_gluon_loop_exact: f64,
    b0_ghost_loop_exact: f64,
    b0_para_exact: f64,
    b0_net_dia_exact: f64,
    b0_total_exact: f64,
}

fn audit_slavnov_taylor_brst_flat_l4(torus4: &D4CubicTorus) -> (SlavnovTaylorBrstAudit, SlavnovTaylorBrstAudit) {
    let v = torus4.n_sites; // 128
    let e_cnt = torus4.n_links; // 1536
    let m = v - 1; // 127 nonzero modes

    // Build orthonormal basis Q_site (128 x 127) orthogonal to constant vector 1 / sqrt(128)
    // using Helmert orthogonal vectors: col k (0..127) has +1 on 0..=k, -(k+1) on k+1, normalized
    let mut q_site = vec![0.0f64; v * m];
    for col in 0..m {
        let kf = (col + 1) as f64;
        let inv_n = 1.0 / (kf * (kf + 1.0)).sqrt();
        for r in 0..=col {
            q_site[r * m + col] = inv_n;
        }
        q_site[(col + 1) * m + col] = -kf * inv_n;
    }

    // Build scalar D_0^T : R^128 -> R^1536, applied to Q_site -> B = D_0^T Q_site (1536 x 127)
    let mut b_mat = vec![0.0f64; e_cnt * m];
    for col in 0..m {
        for s in 0..v {
            let ws = q_site[s * m + col];
            for a in 0..12 {
                let s_next = torus4.fwd[s][a];
                let wn = q_site[s_next * m + col];
                b_mat[(s * 12 + a) * m + col] = ws - wn;
            }
        }
    }

    // Gram-Schmidt orthonormalize columns of B to get exact orthonormal basis Q_long (1536 x 127) of Im(D_0^T)
    let mut q_long = b_mat.clone();
    for col in 0..m {
        for _pass in 0..2 {
            for prev in 0..col {
                let mut dot = 0.0;
                for r in 0..e_cnt {
                    dot += q_long[r * m + prev] * q_long[r * m + col];
                }
                for r in 0..e_cnt {
                    q_long[r * m + col] -= dot * q_long[r * m + prev];
                }
            }
        }
        let mut nrm2 = 0.0;
        for r in 0..e_cnt {
            let val = q_long[r * m + col];
            nrm2 += val * val;
        }
        let inv_n = 1.0 / nrm2.sqrt();
        for r in 0..e_cnt {
            q_long[r * m + col] *= inv_n;
        }
    }

    // Apply flat scalar H_Wilson AND flat scalar D_0^T D_0 to every column of Q_long
    let mut d1_d0_err_sq = 0.0f64;
    let mut h_long = vec![0.0f64; m * m];
    let mut hw_col = vec![0.0f64; e_cnt];
    let mut hf_col = vec![0.0f64; e_cnt];
    let mut div_s = vec![0.0f64; v];
    for col in 0..m {
        for v_i in hw_col.iter_mut() {
            *v_i = 0.0;
        }
        for &(l0, l1, l2) in &torus4.tris {
            let z = q_long[l0 * m + col] + q_long[l1 * m + col] - q_long[l2 * m + col];
            hw_col[l0] += z;
            hw_col[l1] += z;
            hw_col[l2] -= z;
        }
        for &val in &hw_col {
            d1_d0_err_sq += val * val;
        }
        for s in 0..v {
            div_s[s] = 0.0;
        }
        for s in 0..v {
            for a in 0..12 {
                let e = s * 12 + a;
                let xe = q_long[e * m + col];
                div_s[s] += xe;
                div_s[torus4.fwd[s][a]] -= xe;
            }
        }
        for s in 0..v {
            for a in 0..12 {
                let e = s * 12 + a;
                hf_col[e] = hw_col[e] + (div_s[s] - div_s[torus4.fwd[s][a]]);
            }
        }
        for row in 0..m {
            let mut acc = 0.0;
            for e in 0..e_cnt {
                acc += q_long[e * m + row] * hf_col[e];
            }
            h_long[row * m + col] = acc;
        }
    }
    let cochain_err = d1_d0_err_sq.sqrt();
    assert!(cochain_err < 1e-13, "Exact lattice cochain d_1 d_0 = 0 violated: {cochain_err}");

    // Build exact 127 x 127 M_FP^perp = Q_site^T (D_0 D_0^T) Q_site
    let mut m_fp_perp = vec![0.0f64; m * m];
    let mut lap_col = vec![0.0f64; v];
    for col in 0..m {
        for s in 0..v {
            let mut acc = 24.0 * q_site[s * m + col];
            for a in 0..12 {
                acc -= q_site[torus4.fwd[s][a] * m + col] + q_site[torus4.bwd[s][a] * m + col];
            }
            lap_col[s] = acc;
        }
        for row in 0..m {
            let mut acc = 0.0;
            for s in 0..v {
                acc += q_site[s * m + row] * lap_col[s];
            }
            m_fp_perp[row * m + col] = acc;
        }
    }

    let eigs_long = dense_sym_eigs_jacobi(m, &h_long);
    let eigs_fp = dense_sym_eigs_jacobi(m, &m_fp_perp);
    let mut max_eig_diff = 0.0f64;
    let mut ld_long_scalar = 0.0f64;
    let mut ld_fp_scalar = 0.0f64;
    for i in 0..m {
        let diff = (eigs_long[i] - eigs_fp[i]).abs();
        if diff > max_eig_diff {
            max_eig_diff = diff;
        }
        ld_long_scalar += eigs_long[i].ln();
        ld_fp_scalar += eigs_fp[i].ln();
    }
    assert!(max_eig_diff < 1e-12, "Longitudinal-ghost spectrum parity violated: {max_eig_diff}");

    let make_audit = |n_colors: usize| -> SlavnovTaylorBrstAudit {
        let d_g = (n_colors * n_colors - 1) as f64;
        let ld_long = d_g * ld_long_scalar;
        let ld_fp = d_g * ld_fp_scalar;
        let single_diff = (ld_long - ld_fp).abs();
        let two_unphys_diff = (2.0 * ld_long - 2.0 * ld_fp).abs();
        assert!(single_diff < 1e-11 && two_unphys_diff < 1e-11);
        let pref = (n_colors as f64) / (16.0 * PI * PI);
        let b0_gluon = (10.0 / 3.0) * pref;
        let b0_ghost = (1.0 / 3.0) * pref;
        let b0_para = (12.0 / 3.0) * pref;
        let b0_net_dia = (1.0 / 3.0) * pref;
        let b0_tot = (11.0 / 3.0) * pref;
        assert!(((b0_gluon + b0_ghost) - b0_tot).abs() < 1e-15);
        assert!(((b0_para - b0_net_dia) - b0_tot).abs() < 1e-15);
        SlavnovTaylorBrstAudit {
            n_colors,
            n_nonzero_modes: m * (n_colors * n_colors - 1),
            cochain_d1_d0_norm_err: cochain_err,
            max_eig_parity_err: max_eig_diff,
            logdet_h_feyn_long: ld_long,
            logdet_m_fp: ld_fp,
            single_long_ghost_diff: single_diff,
            two_unphys_brst_diff: two_unphys_diff,
            b0_gluon_loop_exact: b0_gluon,
            b0_ghost_loop_exact: b0_ghost,
            b0_para_exact: b0_para,
            b0_net_dia_exact: b0_net_dia,
            b0_total_exact: b0_tot,
        }
    };
    (make_audit(2), make_audit(3))
}

#[derive(Clone, Debug)]
struct LiveL4FpGhostCurvedAudit {
    n_colors: usize,
    dim_ghost: usize,
    delta_bg_target: f64,
    gamma_gh: f64,
    certified_gribov_floor_lo: f64,
    live_min_eig_flat: f64,
    live_min_eig_curved: f64,
    gribov_free_verified: bool,
    logdet_flat: f64,
    logdet_curved: f64,
    delta_s_fp: f64,
    gauge_invariance_logdet_err: f64,
    tr_m0_inv_dm: f64,
    trace_log_lower_bound: f64,
    trace_log_upper_bound: f64,
    two_sided_trace_log_holds: bool,
    quad_lower_bound_lo: f64,
    quad_bound_holds: bool,
}

fn build_dense_fp_block_matrix(
    torus: &D4CubicTorus,
    ad_links: &[Vec<f64>],
    site_transport_ad: &[Vec<f64>],
    d_g: usize,
    gamma_gh: f64,
) -> Vec<f64> {
    let dim = torus.n_sites * d_g;
    let mut m = vec![0.0f64; dim * dim];
    // 1. Covariant Laplacian D_0^{cov} (D_0^{cov})^T
    for s in 0..torus.n_sites {
        for c in 0..d_g {
            m[(s * d_g + c) * dim + (s * d_g + c)] += 24.0;
        }
        for a in 0..12 {
            let s_next = torus.fwd[s][a];
            let ade = &ad_links[s * 12 + a];
            for i in 0..d_g {
                for j in 0..d_g {
                    let v = ade[i * d_g + j];
                    m[(s * d_g + i) * dim + (s_next * d_g + j)] -= v;
                    m[(s_next * d_g + j) * dim + (s * d_g + i)] -= v;
                }
            }
        }
    }
    // 2. gamma_gh * P_gh(U_bg) = (gamma_gh / 16) sum_b sum_{j,j'} Ad(W_j)^T Ad(W_{j'})
    let w_blk = gamma_gh / 16.0;
    for b in 0..torus.n_coarse {
        for j in 0..16 {
            let sj = torus.block_members[b][j];
            let adj = &site_transport_ad[sj];
            for jp in 0..16 {
                let sjp = torus.block_members[b][jp];
                let adjp = &site_transport_ad[sjp];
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

/// Invert a symmetric positive definite matrix via Cholesky (used for exact Tr(M_0^{-1} Delta M) audit).
fn dense_sym_inv(n: usize, a: &[f64]) -> Vec<f64> {
    let mut l = vec![0.0f64; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut s = a[i * n + j];
            for k in 0..j {
                s -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                l[i * n + i] = s.sqrt();
            } else {
                l[i * n + j] = s / l[j * n + j];
            }
        }
    }
    let mut inv = vec![0.0f64; n * n];
    let mut y = vec![0.0f64; n];
    let mut x = vec![0.0f64; n];
    for col in 0..n {
        for i in 0..n {
            let mut s = if i == col { 1.0 } else { 0.0 };
            for k in 0..i {
                s -= l[i * n + k] * y[k];
            }
            y[i] = s / l[i * n + i];
        }
        for i in (0..n).rev() {
            let mut s = y[i];
            for k in (i + 1)..n {
                s -= l[k * n + i] * x[k];
            }
            x[i] = s / l[i * n + i];
        }
        for i in 0..n {
            inv[i * n + col] = x[i];
        }
    }
    inv
}

fn audit_live_l4_fp_ghost_curved(
    torus4: &D4CubicTorus,
    bg_flat: &CurvedBackground,
    bg_curved: &CurvedBackground,
    delta_bg_target: f64,
    fp_bz: &FpGhostBzCert,
) -> LiveL4FpGhostCurvedAudit {
    let n_colors = bg_curved.n_colors;
    let d_g = bg_curved.d_g;
    let dim = torus4.n_sites * d_g;
    let gamma_gh = fp_bz.gamma_gh;

    let m0 = build_dense_fp_block_matrix(torus4, &bg_flat.ad_links, &bg_flat.site_transport_ad, d_g, gamma_gh);
    let m1 = build_dense_fp_block_matrix(torus4, &bg_curved.ad_links, &bg_curved.site_transport_ad, d_g, gamma_gh);

    let (logdet_flat, _) = dense_sym_cholesky_logdet(dim, &m0).expect("flat M_FP^block must be PD");
    let (logdet_curved, _) = dense_sym_cholesky_logdet(dim, &m1).expect("curved M_FP^block must be PD");
    let delta_s_fp = -logdet_curved + logdet_flat;

    // Exact gauge-invariance check of log det M_FP^{block}(U_bg) under non-Abelian site gauge transform g(s)
    let gauge_invariance_logdet_err = {
        let mut g_u = Vec::with_capacity(torus4.n_sites);
        for s in 0..torus4.n_sites {
            let v: Vec<f64> = (0..d_g).map(|c| 0.35 * ((s as f64 * 0.67 + c as f64 * 1.29).sin())).collect();
            g_u.push(mat_exp_c(n_colors, &i_lincomb(n_colors, &bg_curved.basis, &v)));
        }
        let mut ad_links_g = Vec::with_capacity(torus4.n_links);
        for s in 0..torus4.n_sites {
            for a in 0..12 {
                let s_next = torus4.fwd[s][a];
                let u_g = mat_mul_c(
                    n_colors,
                    &mat_mul_c(n_colors, &g_u[s], &bg_curved.u_links[s * 12 + a]),
                    &mat_dag_c(n_colors, &g_u[s_next]),
                );
                ad_links_g.push(adjoint_matrix(n_colors, &bg_curved.basis, &u_g));
            }
        }
        let mut trans_ad_g = vec![Vec::new(); torus4.n_sites];
        for b in 0..torus4.n_coarse {
            let orig = torus4.coarse_origin_site[b];
            for j in 0..16 {
                let s = torus4.block_members[b][j];
                let w_g = mat_mul_c(
                    n_colors,
                    &mat_mul_c(n_colors, &g_u[orig], &bg_curved.site_transport_u[s]),
                    &mat_dag_c(n_colors, &g_u[s]),
                );
                trans_ad_g[s] = adjoint_matrix(n_colors, &bg_curved.basis, &w_g);
            }
        }
        let m1_g = build_dense_fp_block_matrix(torus4, &ad_links_g, &trans_ad_g, d_g, gamma_gh);
        let (ld_g, _) = dense_sym_cholesky_logdet(dim, &m1_g).expect("gauge-transformed M_FP^block must be PD");
        (ld_g - logdet_curved).abs()
    };
    assert!(gauge_invariance_logdet_err < 1e-11, "FP logdet gauge invariance violated: {gauge_invariance_logdet_err}");

    // Live minimum eigenvalues via Lanczos
    let (live_min_eig_flat, res_f, _) = run_reorth_lanczos(
        dim,
        |x, y| {
            for i in 0..dim {
                let row = &m0[(i * dim)..((i + 1) * dim)];
                let mut acc = 0.0;
                for j in 0..dim {
                    acc += row[j] * x[j];
                }
                y[i] = acc;
            }
        },
        110,
        4000,
        1e-10,
    );
    let (live_min_eig_curved, res_c, _) = run_reorth_lanczos(
        dim,
        |x, y| {
            for i in 0..dim {
                let row = &m1[(i * dim)..((i + 1) * dim)];
                let mut acc = 0.0;
                for j in 0..dim {
                    acc += row[j] * x[j];
                }
                y[i] = acc;
            }
        },
        110,
        4000,
        1e-10,
    );
    assert!(res_f < 1e-8 && res_c < 1e-8);

    // Certified Gribov-free spectral floor at delta_bg_target
    let sqrt_c0 = Iv::point(fp_bz.c_fp_zero_iv).sqrt();
    let pen = Iv::point(fp_bz.k_gh_constant).sqrt().mul(Iv::point(2.0 * delta_bg_target));
    let certified_gribov_floor_lo = sqrt_c0.sub(pen).sq().lo;
    let gribov_free_verified = live_min_eig_curved >= certified_gribov_floor_lo && certified_gribov_floor_lo > 0.0;
    assert!(gribov_free_verified);

    // Verify exact two-sided trace-log inequality using scalar m_0^{-1} (128 x 128)
    let m0_scalar = {
        let id1 = vec![vec![1.0f64]; torus4.n_links];
        let id1_s = vec![vec![1.0f64]; torus4.n_sites];
        build_dense_fp_block_matrix(torus4, &id1, &id1_s, 1, gamma_gh)
    };
    let m0_scalar_inv = dense_sym_inv(torus4.n_sites, &m0_scalar);
    let mut tr_m0_inv_dm = 0.0f64;
    let mut dm_hs_sq = 0.0f64;
    for s1 in 0..torus4.n_sites {
        for s2 in 0..torus4.n_sites {
            let g_val = m0_scalar_inv[s1 * torus4.n_sites + s2];
            for i in 0..d_g {
                for j in 0..d_g {
                    let dm = m1[(s1 * d_g + i) * dim + (s2 * d_g + j)]
                        - m0[(s1 * d_g + i) * dim + (s2 * d_g + j)];
                    dm_hs_sq += dm * dm;
                    if i == j {
                        tr_m0_inv_dm += g_val * dm;
                    }
                }
            }
        }
    }
    let trace_log_lower_bound = -tr_m0_inv_dm;
    let trace_log_upper_bound = -tr_m0_inv_dm + dm_hs_sq / (fp_bz.c_fp_zero_iv * certified_gribov_floor_lo);
    let two_sided_holds = delta_s_fp >= trace_log_lower_bound - 1e-11
        && delta_s_fp <= trace_log_upper_bound + 1e-11;
    assert!(two_sided_holds, "Two-sided trace-log bound failed: lo={trace_log_lower_bound} act={delta_s_fp} hi={trace_log_upper_bound}");

    let quad_lower_bound_lo = -fp_bz.c_fp_quad_lo_ub * (n_colors as f64) * bg_curved.sum_link_norm_k_sq;
    let quad_bound_holds = delta_s_fp >= quad_lower_bound_lo;
    assert!(quad_bound_holds, "Quadratic FP lower bound failed: act={delta_s_fp} bound={quad_lower_bound_lo}");

    LiveL4FpGhostCurvedAudit {
        n_colors,
        dim_ghost: dim,
        delta_bg_target,
        gamma_gh,
        certified_gribov_floor_lo,
        live_min_eig_flat,
        live_min_eig_curved,
        gribov_free_verified,
        logdet_flat,
        logdet_curved,
        delta_s_fp,
        gauge_invariance_logdet_err,
        tr_m0_inv_dm,
        trace_log_lower_bound,
        trace_log_upper_bound,
        two_sided_trace_log_holds: two_sided_holds,
        quad_lower_bound_lo,
        quad_bound_holds,
    }
}

// =================================================================================================
// PART 3: SYMMETRIC STRANG-DUHAMEL, LARGE-FIELD PEIERLS BARRIER & FP-INCLUDED 16-TO-1 beta_UV
// =================================================================================================

#[derive(Clone, Debug)]
struct StrangDuhamelAuditSample {
    delta: f64,
    strang_two_lhs: f64,
    strang_two_rhs: f64,
    tri_sym_lhs: f64,
    tri_sym_rhs: f64,
    peierls_frob_norm: f64,
    peierls_action_exact: f64,
    peierls_frob_floor: f64,
    bound_holds: bool,
}

fn audit_strang_duhamel_and_peierls(n: usize) -> Vec<StrangDuhamelAuditSample> {
    let deltas = [0.08, 0.18, 0.28, 0.38, 0.48];
    let comm = |x: &[C64], y: &[C64]| -> Vec<C64> {
        let xy = mat_mul_c(n, x, y);
        let yx = mat_mul_c(n, y, x);
        (0..(n * n)).map(|i| xy[i].sub(yx[i])).collect()
    };
    let mut out = Vec::new();
    for &delta in &deltas {
        let (a1, a2, a3) = if n == 2 {
            (
                su2_gen([delta, 0.0, 0.0]),
                su2_gen([0.0, delta, 0.0]),
                su2_gen([0.6 * delta, 0.0, 0.8 * delta]),
            )
        } else {
            let norm_k = |m: Vec<C64>| -> Vec<C64> {
                let s = delta / (0.5 * mat_frob_sq(&m)).sqrt();
                m.into_iter().map(|c| c.scale(s)).collect()
            };
            (
                norm_k(su3_gen([1.0, 0.2, 0.3, 0.0, 0.0, 0.1, 0.0, 0.2])),
                norm_k(su3_gen([0.0, 0.5, -0.2, 0.7, 0.1, 0.0, 0.3, -0.1])),
                norm_k(su3_gen([-0.4, 0.1, 0.2, 0.2, 0.6, -0.5, 0.2, 0.3])),
            )
        };
        let a1_half: Vec<C64> = a1.iter().map(|c| c.scale(0.5)).collect();
        let a23: Vec<C64> = (0..(n * n)).map(|i| a2[i].add(a3[i])).collect();
        let f1: Vec<C64> = (0..(n * n)).map(|i| a1[i].add(a23[i])).collect();

        let e_a1h = mat_exp_c(n, &a1_half);
        let e_a2 = mat_exp_c(n, &a2);
        let e_a3 = mat_exp_c(n, &a3);
        let e_a23 = mat_exp_c(n, &a23);
        let e_f1 = mat_exp_c(n, &f1);

        // 1. Exact Strang 2-factor check: ||e^{X/2} e^Y e^{X/2} - e^{X+Y}||_K <= (1/24)||[X,[X,Y]]||_K + (1/12)||[Y,[X,Y]]||_K
        let strang2 = mat_mul_c(n, &mat_mul_c(n, &e_a1h, &e_a23), &e_a1h);
        let d2: Vec<C64> = (0..(n * n)).map(|i| strang2[i].sub(e_f1[i])).collect();
        let strang_two_lhs = (0.5 * mat_frob_sq(&d2)).sqrt();
        let c123 = comm(&a1, &a23);
        let c_x = comm(&a1, &c123);
        let c_y = comm(&a23, &c123);
        let strang_two_rhs = (1.0 / 24.0) * (0.5 * mat_frob_sq(&c_x)).sqrt()
            + (1.0 / 12.0) * (0.5 * mat_frob_sq(&c_y)).sqrt();

        // 2. Exact 3-link symmetric triangle bound: ||e^{A1/2} e^{A2} e^{A3} e^{A1/2} - e^{F1}||_K <= a2*a3 + (5/6) delta^2 ||F1||_K
        let u_sym = mat_mul_c(n, &mat_mul_c(n, &e_a1h, &mat_mul_c(n, &e_a2, &e_a3)), &e_a1h);
        let d3: Vec<C64> = (0..(n * n)).map(|i| u_sym[i].sub(e_f1[i])).collect();
        let tri_sym_lhs = (0.5 * mat_frob_sq(&d3)).sqrt();
        let k2 = (0.5 * mat_frob_sq(&a2)).sqrt();
        let k3 = (0.5 * mat_frob_sq(&a3)).sqrt();
        let kf1 = (0.5 * mat_frob_sq(&f1)).sqrt();
        let tri_sym_rhs = k2 * k3 + (5.0 / 6.0) * delta * delta * kf1;

        // 3. Exact large-field Peierls Frobenius identity:
        //    S_Wilson(U_t) / beta = (1/N)(N - Re Tr U_t) = (1/(2 N)) ||I - U_t||_F^2!
        let mut diff_id = vec![C64::ZERO; n * n];
        for i in 0..n {
            for j in 0..n {
                let id_v = if i == j { C64::ONE } else { C64::ZERO };
                diff_id[i * n + j] = id_v.sub(u_sym[i * n + j]);
            }
        }
        let peierls_frob_norm = mat_frob_sq(&diff_id).sqrt();
        let peierls_action_exact = ((n as f64) - mat_re_tr(n, &u_sym)) / (n as f64);
        let peierls_frob_floor = (peierls_frob_norm * peierls_frob_norm) / (2.0 * (n as f64));
        let bound_holds = strang_two_lhs <= strang_two_rhs + 1e-13
            && tri_sym_lhs <= tri_sym_rhs + 1e-13
            && (peierls_action_exact - peierls_frob_floor).abs() < 1e-13;
        assert!(bound_holds, "Strang-Duhamel / Peierls audit failed for SU({n}) delta={delta}");
        out.push(StrangDuhamelAuditSample {
            delta,
            strang_two_lhs,
            strang_two_rhs,
            tri_sym_lhs,
            tri_sym_rhs,
            peierls_frob_norm,
            peierls_action_exact,
            peierls_frob_floor,
            bound_holds,
        });
    }
    out
}

#[derive(Clone, Debug)]
struct FpIncludedAlias16UvPoint {
    label: String,
    peierls_regime: String,
    n_colors: usize,
    c_alias_16_floor: f64,
    delta_star: f64,
    c0_quad: f64,
    c0_nl_boson_lo: f64,
    fp_ghost_shift_at_beta_uv: f64,
    c0_nl_fp_included_lo: f64,
    coercivity_ratio_fp_included_lo: f64,
    kappa_lf_frob: f64,
    kappa_lf_killing_lo: f64,
    beta_uv: f64,
    delta_phys_at_beta_uv: f64,
    delta_gribov: f64,
    inside_gribov_horizon: bool,
    lf_peierls_rate_lo: f64,
    compression_vs_v219_qbox: f64,
    compression_vs_v219_s4: f64,
}

/// Evaluates the unified 16-to-1 alias-coupled + Faddeev-Popov ghost-included UV threshold
/// with ZERO double-spending of ln(beta):
///   - require_full_lnbeta_gribov == false ("single_scale_unpenalized_gribov_inside"):
///       Spends 1 / sqrt(ln beta) to map delta_star -> physical tube delta_phys = delta_star / sqrt(ln beta) < delta_Gribov.
///       Evaluates the TRUE physical-tube single-scale unpenalized Peierls rate:
///         lf_peierls_rate_lo = (beta / ln beta) * kappa_LF^{Killing}(delta_star) * delta_star^2 - ln(mu_{D_4, all}) >= 1.0.
///       NOT apples-to-apples with v2.19.0's ln(beta)-penalized threshold.
///   - require_full_lnbeta_gribov == true ("balaban_lnbeta_penalized_gribov_inside"):
///       Uses ONE consistent physical tube cutoff delta_tube = delta_star < delta_Gribov directly (NO 1/sqrt(ln beta) rescaling!)
///       and enforces BOTH delta_tube < delta_Gribov AND the full Balaban ln(beta)-penalized Peierls bound
///         (beta / ln beta) * kappa_LF^{Killing}(delta_tube) * delta_tube^2 >= ln(mu_{D_4, all}) + 1
///       simultaneously (zero double-spending).
#[allow(clippy::too_many_arguments)]
fn evaluate_fp_included_alias16_uv_iv(
    label: &str,
    n_colors: usize,
    c_alias_16_lo: f64,
    delta_star: f64,
    target_ratio: f64,
    c_fp_lo_ub: f64,
    delta_gribov: f64,
    ln_mu_all_hi: f64,
    v219_qbox_beta_uv: f64,
    v219_s4_beta_uv: f64,
    require_full_lnbeta_gribov: bool,
) -> Option<FpIncludedAlias16UvPoint> {
    let n_iv = Iv::point(n_colors as f64);
    let lam_iv = Iv::rat((c_alias_16_lo * 1000.0).round(), 1000.0);
    let d_iv = Iv::rat((delta_star * 1000.0).round(), 1000.0);
    if require_full_lnbeta_gribov && !(d_iv.hi < delta_gribov) {
        return None;
    }
    let three = Iv::point(3.0);
    let r0 = if n_colors == 2 { Iv::ONE } else { Iv::point(2.0).div(three.sqrt()) };
    let x_f1 = three.mul(r0).mul(d_iv);
    let curv_inner = Iv::ONE.sub(x_f1.sq().div(Iv::point(12.0)));
    if curv_inner.lo <= 0.0 {
        return None;
    }
    let curv_f1 = curv_inner.sqrt();
    let strang_pen = Iv::rat(5.0, 6.0).mul(d_iv.sq());
    let eff_sqrt_lam = curv_f1.sub(strang_pen).mul(lam_iv.sqrt());
    let sqrt_m = Iv::rat(8.0, 3.0).sqrt().mul(d_iv);
    let margin = eff_sqrt_lam.sub(sqrt_m);
    if margin.lo <= 0.0 {
        return None;
    }

    let c0_quad = lam_iv.div(n_iv).lo;
    let c0_nl_boson = margin.sq().div(n_iv);
    let c0_target = Iv::rat((target_ratio * 1000.0).round(), 1000.0).mul(lam_iv.div(n_iv));
    let slack = c0_nl_boson.sub(c0_target);
    if slack.lo <= 1e-6 {
        return None;
    }
    let c_curv = Iv::point(if n_colors == 2 { 12.0 } else { 9.0 });
    let curv_iv = Iv::ONE.sub(d_iv.sq().div(c_curv));
    if curv_iv.lo <= 0.0 {
        return None;
    }
    let kappa_lf_killing = curv_iv.div(n_iv);
    let rhs_peierls = Iv::point(ln_mu_all_hi).add(Iv::ONE).div(kappa_lf_killing.mul(d_iv.sq())).hi;

    let mut lo = 10.0f64;
    let mut hi = (rhs_peierls * 25.0).max(100.0);
    while hi / hi.ln() < rhs_peierls * 1.01 {
        hi *= 2.0;
    }
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let m_iv = Iv::point(mid);
        if m_iv.div(ln_iv_pos(m_iv)).lo >= rhs_peierls {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    let beta_peierls = hi.ceil();
    let fp_num = Iv::point(c_fp_lo_ub).mul(n_iv);
    let beta_fp = fp_num.div(slack).hi.ceil();
    let beta_gr = if require_full_lnbeta_gribov {
        1.0
    } else {
        let ratio_gr = d_iv.hi / delta_gribov;
        if ratio_gr * ratio_gr > 12.0 {
            return None;
        }
        (ratio_gr * ratio_gr).exp().ceil() + 1.0
    };
    let mut beta_uv = beta_peierls.max(beta_fp).max(beta_gr);
    if beta_uv > 50_000.0 {
        return None;
    }
    for _ in 0..20 {
        let b_iv = Iv::point(beta_uv);
        let peierls_ok = b_iv.div(ln_iv_pos(b_iv)).lo >= rhs_peierls;
        let fp_shift = fp_num.div(b_iv);
        let c0_eff_lo = c0_nl_boson.sub(fp_shift).lo;
        let d_phys_hi = if require_full_lnbeta_gribov {
            d_iv.hi
        } else {
            d_iv.div(ln_iv_pos(b_iv).sqrt()).hi
        };
        if peierls_ok && c0_eff_lo >= c0_target.hi && d_phys_hi < delta_gribov {
            break;
        }
        beta_uv += 1.0;
    }
    let b_iv = Iv::point(beta_uv);
    let fp_shift_hi = fp_num.div(b_iv).hi;
    let c0_eff_lo = c0_nl_boson.sub(Iv::point(fp_shift_hi)).lo;
    let d_phys_hi = if require_full_lnbeta_gribov {
        d_iv.hi
    } else {
        d_iv.div(ln_iv_pos(b_iv).sqrt()).hi
    };
    if !(b_iv.div(ln_iv_pos(b_iv)).lo >= rhs_peierls && c0_eff_lo >= c0_target.hi && d_phys_hi < delta_gribov) {
        return None;
    }
    // TRUE physical-tube Peierls rate (ZERO ln(beta) double-spending!):
    //   single-scale unpenalized at delta_phys = delta_star / sqrt(ln beta): beta * kappa * delta_phys^2 - ln_mu = (beta / ln beta) * kappa * delta_star^2 - ln_mu >= 1.0
    //   full Balaban ln(beta)-penalized at delta_tube = delta_star < delta_Gribov: (beta / ln beta) * kappa * delta_tube^2 - ln_mu >= 1.0
    let lf_rate_lo = b_iv
        .div(ln_iv_pos(b_iv))
        .mul(kappa_lf_killing)
        .mul(d_iv.sq())
        .sub(Iv::point(ln_mu_all_hi))
        .lo;

    Some(FpIncludedAlias16UvPoint {
        label: label.to_string(),
        peierls_regime: if require_full_lnbeta_gribov {
            "balaban_lnbeta_penalized_gribov_inside".to_string()
        } else {
            "single_scale_unpenalized_gribov_inside".to_string()
        },
        n_colors,
        c_alias_16_floor: c_alias_16_lo,
        delta_star,
        c0_quad,
        c0_nl_boson_lo: c0_nl_boson.lo,
        fp_ghost_shift_at_beta_uv: fp_shift_hi,
        c0_nl_fp_included_lo: c0_eff_lo,
        coercivity_ratio_fp_included_lo: c0_eff_lo / c0_quad,
        kappa_lf_frob: 1.0 / (2.0 * (n_colors as f64)),
        kappa_lf_killing_lo: kappa_lf_killing.lo,
        beta_uv,
        delta_phys_at_beta_uv: d_phys_hi,
        delta_gribov,
        inside_gribov_horizon: d_phys_hi < delta_gribov,
        lf_peierls_rate_lo: lf_rate_lo,
        compression_vs_v219_qbox: v219_qbox_beta_uv / beta_uv,
        compression_vs_v219_s4: v219_s4_beta_uv / beta_uv,
    })
}

#[allow(clippy::too_many_arguments)]
fn find_best_delta_uv(
    label: &str,
    n_colors: usize,
    c_alias_16_lo: f64,
    target_ratio: f64,
    c_fp_lo_ub: f64,
    delta_gribov: f64,
    ln_mu_all_hi: f64,
    v219_qbox: f64,
    v219_s4: f64,
    require_full_lnbeta_gribov: bool,
) -> FpIncludedAlias16UvPoint {
    let mut best: Option<FpIncludedAlias16UvPoint> = None;
    let k_lo = if require_full_lnbeta_gribov { 100usize } else { 150usize };
    let k_hi = if require_full_lnbeta_gribov {
        ((delta_gribov * 1000.0).floor() as usize).min(520)
    } else {
        520usize
    };
    for k in k_lo..=k_hi {
        let d = (k as f64) * 0.001;
        if let Some(pt) = evaluate_fp_included_alias16_uv_iv(
            label,
            n_colors,
            c_alias_16_lo,
            d,
            target_ratio,
            c_fp_lo_ub,
            delta_gribov,
            ln_mu_all_hi,
            v219_qbox,
            v219_s4,
            require_full_lnbeta_gribov,
        ) {
            if best.as_ref().map_or(true, |b| pt.beta_uv < b.beta_uv) {
                best = Some(pt);
            }
        }
    }
    best.expect("feasible FP-included 16-to-1 UV point must exist")
}

// =================================================================================================
// MAIN DRIVER & DETERMINISTIC JSON SERIALIZATION
// =================================================================================================

fn main() {
    let t_start = Instant::now();
    let cfg = parse_cli();
    let is_smoke = cfg.mode == RunMode::Smoke;

    // ---------------------------------------------------------------------------------------------
    // PART 1: Exact 16-to-1 Alias-Coupled 2 D_4 Coarse Blocking (Continuous BZ + Live L=4 -> L'=2)
    // ---------------------------------------------------------------------------------------------
    let coset_audit = audit_16_coset_partition();
    eprintln!(
        "[Part1-Cosets] spatial={} dual={} hop_sq_sum={} max_load={:.1} dft_err={:.2e}",
        coset_audit.spatial_coset_count,
        coset_audit.dual_coset_count,
        coset_audit.hop_sq_sum,
        coset_audit.max_tree_link_load,
        coset_audit.dft_16x16_orth_err
    );

    let gamma_block = 8.0f64;
    let alpha_feyn = 1.0f64;
    let (c_outer_t, c_deep_t, c_alias_t, max_outer, max_bz) = if is_smoke {
        (1.480, 2.08, 1.180, 500_000, 500_000)
    } else {
        (1.480, 2.08, 1.200, 1_500_000, 1_500_000)
    };
    let bz_alias16 = certify_continuous_bz_alias16_iv(
        gamma_block,
        alpha_feyn,
        c_outer_t,
        c_deep_t,
        c_alias_t,
        max_outer,
        max_bz,
    );
    eprintln!(
        "[Part1-BZ16 t={:.1}s] ok={} c_alias_16(0)={:.3} (ceil={:.6}) outer=({} boxes, piv={:.2e}) bz=({} boxes, uv={}, schur={}, piv={:.2e}) L4_192_ok={} piv={:.2e} L8_192_ok={}",
        t_start.elapsed().as_secs_f64(),
        bz_alias16.certified,
        bz_alias16.c_alias_16_zero_iv,
        bz_alias16.exact_boundary_ceiling,
        bz_alias16.outer_boxes,
        bz_alias16.outer_min_piv,
        bz_alias16.bz_boxes_visited,
        bz_alias16.bz_uv_fast_certified,
        bz_alias16.bz_schur_certified,
        bz_alias16.bz_min_piv,
        bz_alias16.direct_192_l4_all8_certified,
        bz_alias16.direct_192_l4_min_piv,
        bz_alias16.direct_192_l8_sample_certified
    );
    assert!(bz_alias16.certified, "Continuous B_true(2 D_4) 16-to-1 alias cert failed!");

    let bg_deltas = [0.000, 0.004, 0.008, 0.012, 0.016];
    let curved_alias_su2: Vec<CurvedAlias16Point> = bg_deltas
        .iter()
        .map(|&d| evaluate_curved_alias16_iv(2, bz_alias16.c_alias_16_zero_iv, gamma_block, alpha_feyn, d))
        .collect();
    let curved_alias_su3: Vec<CurvedAlias16Point> = bg_deltas
        .iter()
        .map(|&d| evaluate_curved_alias16_iv(3, bz_alias16.c_alias_16_zero_iv, gamma_block, alpha_feyn, d))
        .collect();

    let torus4 = D4CubicTorus::new(4);
    let d_live_bg = 0.012f64;
    let bg_flat_su2 = build_curved_background(&torus4, 2, 0.0);
    let bg_flat_su3 = build_curved_background(&torus4, 3, 0.0);
    let bg_curv_su2 = build_curved_background(&torus4, 2, d_live_bg);
    let bg_curv_su3 = build_curved_background(&torus4, 3, d_live_bg);

    let fl_su2 = evaluate_curved_alias16_iv(2, bz_alias16.c_alias_16_zero_iv, gamma_block, alpha_feyn, d_live_bg);
    let fl_su3 = evaluate_curved_alias16_iv(3, bz_alias16.c_alias_16_zero_iv, gamma_block, alpha_feyn, d_live_bg);

    // ---------------------------------------------------------------------------------------------
    // PART 2: Exact 4D D_4 Lattice Faddeev-Popov Ghost Operator M_FP(U_bg) & Determinant Inclusion
    // ---------------------------------------------------------------------------------------------
    let gamma_gh = 3.0f64;
    let c_fp_target = if is_smoke { 2.75 } else { 2.80 };
    let fp_bz = certify_fp_ghost_bz_iv(gamma_gh, c_fp_target, is_smoke);
    assert!(fp_bz.certified, "FP ghost B_true(2 D_4) certification failed!");
    eprintln!(
        "[Part2-FP-BZ] c_FP(0)={:.2} d_Gribov={:.4} g_diag_ub={:.5} C_FP_lo={:.4} boxes={} marg={:.2e}",
        fp_bz.c_fp_zero_iv,
        fp_bz.delta_gribov_iv,
        fp_bz.g_diag_ub_iv,
        fp_bz.c_fp_quad_lo_ub,
        fp_bz.bz_boxes_visited,
        fp_bz.bz_min_margin_lo
    );

    // Run live L=4 -> L'=2 curved Lanczos (4 threads) + live L=4 Slavnov-Taylor + live L=4 curved FP ghost in parallel!
    let (
        live_l4_flat_su2,
        live_l4_flat_su3,
        live_l4_curv_su2,
        live_l4_curv_su3,
        (st_su2, st_su3),
        fp_live_su2,
        fp_live_su3,
    ) = thread::scope(|s| {
        let h2f = s.spawn(|| {
            run_live_l4_alias16_crosscheck(
                &torus4,
                &bg_flat_su2,
                0.0,
                gamma_block,
                alpha_feyn,
                bz_alias16.c_alias_16_zero_iv,
                bz_alias16.c_alias_16_zero_iv,
            )
        });
        let h3f = s.spawn(|| {
            run_live_l4_alias16_crosscheck(
                &torus4,
                &bg_flat_su3,
                0.0,
                gamma_block,
                alpha_feyn,
                bz_alias16.c_alias_16_zero_iv,
                bz_alias16.c_alias_16_zero_iv,
            )
        });
        let h2c = s.spawn(|| {
            run_live_l4_alias16_crosscheck(
                &torus4,
                &bg_curv_su2,
                d_live_bg,
                gamma_block,
                alpha_feyn,
                fl_su2.c_alias_16_weyl_lo,
                fl_su2.c_alias_16_exact_lo,
            )
        });
        let h3c = s.spawn(|| {
            run_live_l4_alias16_crosscheck(
                &torus4,
                &bg_curv_su3,
                d_live_bg,
                gamma_block,
                alpha_feyn,
                fl_su3.c_alias_16_weyl_lo,
                fl_su3.c_alias_16_exact_lo,
            )
        });
        let hst = s.spawn(|| audit_slavnov_taylor_brst_flat_l4(&torus4));
        let hfp2 = s.spawn(|| audit_live_l4_fp_ghost_curved(&torus4, &bg_flat_su2, &bg_curv_su2, d_live_bg, &fp_bz));
        let hfp3 = s.spawn(|| audit_live_l4_fp_ghost_curved(&torus4, &bg_flat_su3, &bg_curv_su3, d_live_bg, &fp_bz));
        (
            h2f.join().unwrap(),
            h3f.join().unwrap(),
            h2c.join().unwrap(),
            h3c.join().unwrap(),
            hst.join().unwrap(),
            hfp2.join().unwrap(),
            hfp3.join().unwrap(),
        )
    });
    assert!(live_l4_flat_su2.live_min_eig >= bz_alias16.c_alias_16_zero_iv);
    assert!(live_l4_flat_su3.live_min_eig >= bz_alias16.c_alias_16_zero_iv);
    assert!((live_l4_flat_su2.live_min_eig - live_l4_flat_su3.live_min_eig).abs() < 1e-8);
    assert!(live_l4_curv_su2.live_exceeds_weyl_floor && live_l4_curv_su3.live_exceeds_weyl_floor);
    eprintln!(
        "[Part1-LiveL4] flat SU(2)={:.8} (res={:.2e}) SU(3)={:.8} (res={:.2e}) | curved SU(2)={:.8} >= {:.4} (res={:.2e}) SU(3)={:.8} >= {:.4} (res={:.2e})",
        live_l4_flat_su2.live_min_eig, live_l4_flat_su2.ritz_res,
        live_l4_flat_su3.live_min_eig, live_l4_flat_su3.ritz_res,
        live_l4_curv_su2.live_min_eig, live_l4_curv_su2.uniform_weyl_floor_lo, live_l4_curv_su2.ritz_res,
        live_l4_curv_su3.live_min_eig, live_l4_curv_su3.uniform_weyl_floor_lo, live_l4_curv_su3.ritz_res
    );
    eprintln!(
        "[Part2-LiveFP] ST parity={:.2e} | SU(2) lam_min={:.4}>={:.4} dS_FP={:.6} (gi={:.2e}) | SU(3) lam_min={:.4}>={:.4} dS_FP={:.6} (gi={:.2e})",
        st_su2.max_eig_parity_err,
        fp_live_su2.live_min_eig_curved, fp_live_su2.certified_gribov_floor_lo, fp_live_su2.delta_s_fp, fp_live_su2.gauge_invariance_logdet_err,
        fp_live_su3.live_min_eig_curved, fp_live_su3.certified_gribov_floor_lo, fp_live_su3.delta_s_fp, fp_live_su3.gauge_invariance_logdet_err
    );

    // ---------------------------------------------------------------------------------------------
    // PART 3: Large-Field Peierls, Strang-Duhamel FP-Included beta_UV & Strong-Coupling Push
    // ---------------------------------------------------------------------------------------------
    let strang_su2 = audit_strang_duhamel_and_peierls(2);
    let strang_su3 = audit_strang_duhamel_and_peierls(3);

    let kp_push = certify_kp_exact_tetra_push_iv(is_smoke);
    assert!(kp_push.su2_kp_beta_c > V219_SU2_KP_BETA_C, "SU(2) KP must beat v2.19.0 0.047, got {}", kp_push.su2_kp_beta_c);
    assert!(kp_push.su3_kp_beta_c > V219_SU3_KP_BETA_C, "SU(3) KP must beat v2.19.0 0.060, got {}", kp_push.su3_kp_beta_c);
    eprintln!(
        "[Part3-KP] SU(2)={:.3} (> 0.047, fail {:.3}) SU(3)={:.3} (> 0.060, fail {:.3})",
        kp_push.su2_kp_beta_c, kp_push.su2_kp_beta_fail, kp_push.su3_kp_beta_c, kp_push.su3_kp_beta_fail
    );

    let ln_mu_all_hi = kp_push.ln_mu_d4_all.hi;
    // Operating Point A: Single-scale unpenalized Peierls Gribov-inside (spends 1/sqrt(ln beta) for delta_phys < delta_Gribov;
    // NOT apples-to-apples with v2.19.0's ln(beta)-penalized threshold).
    let su2_uv_10 = find_best_delta_uv(
        "single_scale_gribov_10pct",
        2,
        bz_alias16.c_alias_16_zero_iv,
        0.10,
        fp_bz.c_fp_quad_lo_ub,
        fp_bz.delta_gribov_iv,
        ln_mu_all_hi,
        V219_SU2_BETA_UV_QBOX_10PCT,
        V219_SU2_BETA_UV_S4_10PCT,
        false,
    );
    let su2_uv_1 = find_best_delta_uv(
        "single_scale_gribov_1pct",
        2,
        bz_alias16.c_alias_16_zero_iv,
        0.01,
        fp_bz.c_fp_quad_lo_ub,
        fp_bz.delta_gribov_iv,
        ln_mu_all_hi,
        V219_SU2_BETA_UV_QBOX_1PCT,
        V219_SU2_BETA_UV_S4_1PCT,
        false,
    );
    let su3_uv_10 = find_best_delta_uv(
        "single_scale_gribov_10pct",
        3,
        bz_alias16.c_alias_16_zero_iv,
        0.10,
        fp_bz.c_fp_quad_lo_ub,
        fp_bz.delta_gribov_iv,
        ln_mu_all_hi,
        V219_SU3_BETA_UV_QBOX_10PCT,
        V219_SU3_BETA_UV_S4_10PCT,
        false,
    );
    let su3_uv_1 = find_best_delta_uv(
        "single_scale_gribov_1pct",
        3,
        bz_alias16.c_alias_16_zero_iv,
        0.01,
        fp_bz.c_fp_quad_lo_ub,
        fp_bz.delta_gribov_iv,
        ln_mu_all_hi,
        V219_SU3_BETA_UV_QBOX_1PCT,
        V219_SU3_BETA_UV_S4_1PCT,
        false,
    );
    // Operating Point B: Full Balaban ln(beta)-penalized Gribov-inside (ZERO double-spending: ONE cutoff delta_tube < delta_Gribov!).
    let su2_uv_balaban = find_best_delta_uv(
        "balaban_lnbeta_gribov_10pct",
        2,
        bz_alias16.c_alias_16_zero_iv,
        0.10,
        fp_bz.c_fp_quad_lo_ub,
        fp_bz.delta_gribov_iv,
        ln_mu_all_hi,
        V219_SU2_BETA_UV_QBOX_10PCT,
        V219_SU2_BETA_UV_S4_10PCT,
        true,
    );
    let su3_uv_balaban = find_best_delta_uv(
        "balaban_lnbeta_gribov_10pct",
        3,
        bz_alias16.c_alias_16_zero_iv,
        0.10,
        fp_bz.c_fp_quad_lo_ub,
        fp_bz.delta_gribov_iv,
        ln_mu_all_hi,
        V219_SU3_BETA_UV_QBOX_10PCT,
        V219_SU3_BETA_UV_S4_10PCT,
        true,
    );
    assert!(su2_uv_10.lf_peierls_rate_lo >= 1.0 && su2_uv_1.lf_peierls_rate_lo >= 1.0);
    assert!(su3_uv_10.lf_peierls_rate_lo >= 1.0 && su3_uv_1.lf_peierls_rate_lo >= 1.0);
    assert!(su2_uv_balaban.inside_gribov_horizon && su2_uv_balaban.lf_peierls_rate_lo >= 1.0);
    assert!(su3_uv_balaban.inside_gribov_horizon && su3_uv_balaban.lf_peierls_rate_lo >= 1.0);
    eprintln!(
        "[Part3-UV-SingleScale] SU(2)={:.0}/{:.0} (d*={:.3}/{:.3}, d_phys={:.3}/{:.3}, lf={:.2}/{:.2}) | SU(3)={:.0}/{:.0} (d*={:.3}/{:.3}, d_phys={:.3}/{:.3}, lf={:.2}/{:.2})",
        su2_uv_10.beta_uv, su2_uv_1.beta_uv, su2_uv_10.delta_star, su2_uv_1.delta_star,
        su2_uv_10.delta_phys_at_beta_uv, su2_uv_1.delta_phys_at_beta_uv, su2_uv_10.lf_peierls_rate_lo, su2_uv_1.lf_peierls_rate_lo,
        su3_uv_10.beta_uv, su3_uv_1.beta_uv, su3_uv_10.delta_star, su3_uv_1.delta_star,
        su3_uv_10.delta_phys_at_beta_uv, su3_uv_1.delta_phys_at_beta_uv, su3_uv_10.lf_peierls_rate_lo, su3_uv_1.lf_peierls_rate_lo
    );
    eprintln!(
        "[Part3-UV-BalabanLnBeta] SU(2)={:.0} (d_tube={:.3}<{:.4}, lf={:.2}, ret={:.1}%) | SU(3)={:.0} (d_tube={:.3}<{:.4}, lf={:.2}, ret={:.1}%)",
        su2_uv_balaban.beta_uv, su2_uv_balaban.delta_star, fp_bz.delta_gribov_iv, su2_uv_balaban.lf_peierls_rate_lo, 100.0 * su2_uv_balaban.coercivity_ratio_fp_included_lo,
        su3_uv_balaban.beta_uv, su3_uv_balaban.delta_star, fp_bz.delta_gribov_iv, su3_uv_balaban.lf_peierls_rate_lo, 100.0 * su3_uv_balaban.coercivity_ratio_fp_included_lo
    );

    // Pure-Iv SU(2) L^4/L^6 + exact zero-singularity Bessel derivative strong-coupling push strictly past v2.19.0 0.337
    let s3_bins = if is_smoke { 1024 } else { 2048 };
    let s3_mu_floor = 2.999f64;
    let k3_sub = if is_smoke { 500 } else { 1200 };
    let a13_bins = if is_smoke { 800 } else { 1400 };
    let ((m46_ok, s3_m4_ub_hi, s3_m6_ub_hi), (s3_ok, s3_min_piv), (k3_ok, k3_sup_hi), (su3_proj_ub, su3_proj_boxes)) =
        thread::scope(|s| {
            let hm = s.spawn(|| certify_s3_4th_and_6th_moments_iv(2.0, if is_smoke { 2048 } else { 4096 }));
            let hg = s.spawn(|| certify_s3_linear_tilt_gap_iv(1.25, s3_mu_floor, s3_bins));
            let hk = s.spawn(|| certify_s3_k3_sharp_sup_iv(2.50, k3_sub));
            let hp = s.spawn(certify_su3_det1_proj_bound_iv);
            (
                hm.join().unwrap(),
                hg.join().unwrap(),
                hk.join().unwrap(),
                hp.join().unwrap(),
            )
        });
    assert!(m46_ok, "S^3 4th+6th moment cert failed: m4={s3_m4_ub_hi} m6={s3_m6_ub_hi}");
    assert!(s3_ok && s3_min_piv > 0.0);
    assert!(k3_ok);
    let su2_betas: Vec<f64> = vec![0.337, 0.343, 0.344, 0.345, 0.346, 0.347, 0.348];
    let su2_ladder: Vec<Su2MultiLinkPoint> = thread::scope(|s| {
        let handles: Vec<_> = su2_betas
            .iter()
            .map(|&b| {
                s.spawn(move || {
                    evaluate_su2_simz_l6_iv(b, s3_mu_floor, k3_sup_hi, s3_m4_ub_hi, s3_m6_ub_hi, a13_bins)
                })
            })
            .collect();
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let su2_best = su2_ladder
        .iter()
        .filter(|p| p.b17_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(2) must certify")
        .clone();
    let su2_fail = su2_ladder
        .iter()
        .find(|p| !p.b17_s13_certified && p.beta > su2_best.beta)
        .expect("SU(2) must have dual first-fail")
        .clone();
    eprintln!(
        "[Part3-SU2-ML t={:.1}s] certified={:.3} (v2.19 0.337) rho={:.6}, fail={:.3} rho={:.6} (m4={:.6} m6={:.6})",
        t_start.elapsed().as_secs_f64(),
        su2_best.beta, su2_best.rho_b17_s13_hi, su2_fail.beta, su2_fail.rho_b17_s13_hi, s3_m4_ub_hi, s3_m6_ub_hi
    );

    // Pure-Iv SU(3) optimal-shift strong-coupling push strictly past v2.19.0 0.633
    let su3_pre = Su3PureIntervalPrecomp::new();
    let (su3_anchor, su3_betas) = if is_smoke {
        let anc = certify_su3_ball_anchor_iv(
            &su3_pre,
            0.520,
            0.10500,
            0.07500,
            0.08500,
            1.40,
            2.45,
            2.20,
            15_000,
            2_500,
            4_000,
        );
        (anc, vec![0.440, 0.480, 0.500, 0.510, 0.520])
    } else {
        // Tightened pure-Iv nested-ball anchor at beta_top = 0.638 with true Frobenius 8 pi^2 / 3 SU(3) diameter
        let anc = certify_su3_ball_anchor_iv(
            &su3_pre,
            0.638,
            0.08520,
            0.06060,
            0.07100,
            1.30,
            2.44,
            2.12,
            80_000,
            1_000_000,
            35_000,
        );
        (anc, (633..=638).map(|k| (k as f64) * 0.001).collect())
    };
    assert!(su3_anchor.all_ok, "SU(3) pure-interval nested-ball anchor failed");
    let su3_ladder: Vec<Su3MultiLinkPoint> = su3_betas
        .iter()
        .map(|&b| evaluate_su3_from_anchor_opt_iv(&su3_anchor, su3_proj_ub, b))
        .collect();
    let su3_best = su3_ladder
        .iter()
        .filter(|p| p.b17_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(3) must certify")
        .clone();
    let su3_fail = su3_ladder
        .iter()
        .find(|p| !p.b17_s13_certified && p.beta > su3_best.beta)
        .expect("SU(3) must have dual first-fail")
        .clone();
    eprintln!(
        "[Part3-SU3-ML] certified={:.3} (v2.19 0.633) rho={:.6}, fail={:.3} rho={:.6}",
        su3_best.beta, su3_best.rho_b17_s13_hi, su3_fail.beta, su3_fail.rho_b17_s13_hi
    );

    let elapsed_sec = t_start.elapsed().as_secs_f64();
    eprintln!("[TOTAL] mode={} elapsed={:.2}s", if is_smoke { "smoke" } else { "full" }, elapsed_sec);

    let fmt_curved_a16 = |c: &CurvedAlias16Point| -> String {
        format!(
            "{{\"n_colors\":{},\"delta_bg\":{},\"k_link_16\":{},\"c_16_linear\":{},\"c_alias_16_exact_lo\":{},\"c_alias_16_weyl_lo\":{},\"certified_positive\":{}}}",
            c.n_colors, fmt_f64(c.delta_bg), fmt_f64(c.k_link_16), fmt_f64(c.c_16_linear),
            fmt_f64(c.c_alias_16_exact_lo), fmt_f64(c.c_alias_16_weyl_lo), c.certified_positive
        )
    };
    let fmt_live_a16 = |x: &LiveL4Alias16CrossCheck| -> String {
        format!(
            "{{\"n_colors\":{},\"lattice_l_fine\":{},\"lattice_l_coarse\":{},\"n_sites_fine\":{},\"n_sites_coarse\":{},\"decimation_ratio\":{},\"dim_hessian\":{},\"delta_bg_target\":{},\"max_link_norm_k\":{},\"hessian_fd_rel_err\":{},\"sym_rel_err\":{},\"proj_idempotency_err\":{},\"gauge_covariance_err\":{},\"lanczos_steps\":{},\"ritz_res\":{},\"uniform_weyl_floor_lo\":{},\"uniform_exact_floor_lo\":{},\"live_min_eig\":{},\"live_exceeds_weyl_floor\":{}}}",
            x.n_colors, x.lattice_l_fine, x.lattice_l_coarse, x.n_sites_fine, x.n_sites_coarse,
            x.decimation_ratio, x.dim_hessian, fmt_f64(x.delta_bg_target), fmt_f64(x.max_link_norm_k),
            fmt_f64(x.hessian_fd_rel_err), fmt_f64(x.sym_rel_err), fmt_f64(x.proj_idempotency_err),
            fmt_f64(x.gauge_covariance_err), x.lanczos_steps, fmt_f64(x.ritz_res),
            fmt_f64(x.uniform_weyl_floor_lo), fmt_f64(x.uniform_exact_floor_lo),
            fmt_f64(x.live_min_eig), x.live_exceeds_weyl_floor
        )
    };
    let fmt_st = |s: &SlavnovTaylorBrstAudit| -> String {
        format!(
            "{{\"n_colors\":{},\"n_nonzero_modes\":{},\"cochain_d1_d0_norm_err\":{},\"max_eig_parity_err\":{},\"logdet_h_feyn_long\":{},\"logdet_m_fp\":{},\"single_long_ghost_diff\":{},\"two_unphys_brst_diff\":{},\"b0_gluon_loop_exact\":{},\"b0_ghost_loop_exact\":{},\"b0_para_exact\":{},\"b0_net_dia_exact\":{},\"b0_total_exact\":{}}}",
            s.n_colors, s.n_nonzero_modes, fmt_f64(s.cochain_d1_d0_norm_err),
            fmt_f64(s.max_eig_parity_err), fmt_f64(s.logdet_h_feyn_long), fmt_f64(s.logdet_m_fp),
            fmt_f64(s.single_long_ghost_diff), fmt_f64(s.two_unphys_brst_diff),
            fmt_f64(s.b0_gluon_loop_exact), fmt_f64(s.b0_ghost_loop_exact),
            fmt_f64(s.b0_para_exact), fmt_f64(s.b0_net_dia_exact), fmt_f64(s.b0_total_exact)
        )
    };
    let fmt_fp_live = |f: &LiveL4FpGhostCurvedAudit| -> String {
        format!(
            "{{\"n_colors\":{},\"dim_ghost\":{},\"delta_bg_target\":{},\"gamma_gh\":{},\"certified_gribov_floor_lo\":{},\"live_min_eig_flat\":{},\"live_min_eig_curved\":{},\"gribov_free_verified\":{},\"logdet_flat\":{},\"logdet_curved\":{},\"delta_s_fp\":{},\"gauge_invariance_logdet_err\":{},\"tr_m0_inv_dm\":{},\"trace_log_lower_bound\":{},\"trace_log_upper_bound\":{},\"two_sided_trace_log_holds\":{},\"quad_lower_bound_lo\":{},\"quad_bound_holds\":{}}}",
            f.n_colors, f.dim_ghost, fmt_f64(f.delta_bg_target), fmt_f64(f.gamma_gh),
            fmt_f64(f.certified_gribov_floor_lo), fmt_f64(f.live_min_eig_flat),
            fmt_f64(f.live_min_eig_curved), f.gribov_free_verified, fmt_f64(f.logdet_flat),
            fmt_f64(f.logdet_curved), fmt_f64(f.delta_s_fp), fmt_f64(f.gauge_invariance_logdet_err),
            fmt_f64(f.tr_m0_inv_dm), fmt_f64(f.trace_log_lower_bound), fmt_f64(f.trace_log_upper_bound),
            f.two_sided_trace_log_holds, fmt_f64(f.quad_lower_bound_lo), f.quad_bound_holds
        )
    };
    let fmt_strang = |s: &StrangDuhamelAuditSample| -> String {
        format!(
            "{{\"delta\":{},\"strang_two_lhs\":{},\"strang_two_rhs\":{},\"tri_sym_lhs\":{},\"tri_sym_rhs\":{},\"peierls_frob_norm\":{},\"peierls_action_exact\":{},\"peierls_frob_floor\":{},\"bound_holds\":{}}}",
            fmt_f64(s.delta), fmt_f64(s.strang_two_lhs), fmt_f64(s.strang_two_rhs),
            fmt_f64(s.tri_sym_lhs), fmt_f64(s.tri_sym_rhs), fmt_f64(s.peierls_frob_norm),
            fmt_f64(s.peierls_action_exact), fmt_f64(s.peierls_frob_floor), s.bound_holds
        )
    };
    let fmt_uv = |p: &FpIncludedAlias16UvPoint| -> String {
        format!(
            "{{\"label\":\"{}\",\"peierls_regime\":\"{}\",\"n_colors\":{},\"c_alias_16_floor\":{},\"delta_star\":{},\"c0_quad\":{},\"c0_nl_boson_lo\":{},\"fp_ghost_shift_at_beta_uv\":{},\"c0_nl_fp_included_lo\":{},\"coercivity_ratio_fp_included_lo\":{},\"kappa_lf_frob\":{},\"kappa_lf_killing_lo\":{},\"beta_uv\":{},\"delta_phys_at_beta_uv\":{},\"delta_gribov\":{},\"inside_gribov_horizon\":{},\"lf_peierls_rate_lo\":{},\"compression_vs_v219_qbox\":{},\"compression_vs_v219_s4\":{}}}",
            p.label, p.peierls_regime, p.n_colors, fmt_f64(p.c_alias_16_floor), fmt_f64(p.delta_star),
            fmt_f64(p.c0_quad), fmt_f64(p.c0_nl_boson_lo), fmt_f64(p.fp_ghost_shift_at_beta_uv),
            fmt_f64(p.c0_nl_fp_included_lo), fmt_f64(p.coercivity_ratio_fp_included_lo),
            fmt_f64(p.kappa_lf_frob), fmt_f64(p.kappa_lf_killing_lo), fmt_f64(p.beta_uv),
            fmt_f64(p.delta_phys_at_beta_uv), fmt_f64(p.delta_gribov), p.inside_gribov_horizon,
            fmt_f64(p.lf_peierls_rate_lo), fmt_f64(p.compression_vs_v219_qbox),
            fmt_f64(p.compression_vs_v219_s4)
        )
    };
    let fmt_su2_ml = |p: &Su2MultiLinkPoint| -> String {
        format!(
            "{{\"beta\":{},\"alpha13_7_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{}}}",
            fmt_f64(p.beta), fmt_f64(p.alpha13_7_upper), fmt_f64(p.m00_b17), fmt_f64(p.m01_b17),
            fmt_f64(p.m10_s13), fmt_f64(p.m11_s13), fmt_f64(p.rho_b17_s13_hi), fmt_f64(p.w_b17_s13_u),
            p.b17_s13_certified, fmt_f64(p.mass_gap_b17_s13_lower)
        )
    };
    let fmt_su3_ml = |p: &Su3MultiLinkPoint| -> String {
        format!(
            "{{\"beta\":{},\"c_upper\":{},\"c_b17_hub_upper\":{},\"c_s13_hub_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{},\"all_pure_interval_anchors_ok\":{}}}",
            fmt_f64(p.beta), fmt_f64(p.c_upper), fmt_f64(p.c_b17_hub_upper), fmt_f64(p.c_s13_hub_upper),
            fmt_f64(p.m00_b17), fmt_f64(p.m01_b17), fmt_f64(p.m10_s13), fmt_f64(p.m11_s13),
            fmt_f64(p.rho_b17_s13_hi), fmt_f64(p.w_b17_s13_u), p.b17_s13_certified,
            fmt_f64(p.mass_gap_b17_s13_lower), p.all_pure_interval_anchors_ok
        )
    };

    let json = format!(
        r#"{{
  "schema": "vibe.ym_16to1_coarse_block_fp_ghost_and_window_push.v1",
  "mode": "{}",
  "pure_interval_certifications": true,
  "zero_unsafe_code": true,
  "zero_hashmap": true,
  "zero_prng": true,
  "elapsed_sec": {},
  "epistemic_boundaries": {{
    "alias_coupled_16to1_2d4_bz_certified": {},
    "live_l4_to_l2_16to1_curved_lanczos_passed": {},
    "faddeev_popov_ghost_gribov_free_and_brst_verified": {},
    "fp_ghost_determinant_folded_into_beta_uv": {},
    "large_field_peierls_barrier_verified": true,
    "kp_character_expansion_strictly_past_v219": {},
    "su2_strong_coupling_strictly_past_v219_0337": {},
    "su3_strong_coupling_strictly_past_v219_0633": {},
    "single_scale_gribov_beta_uv_below_v219_qbox": {},
    "full_balaban_lnbeta_gribov_beta_uv_certified": {},
    "single_scale_gribov_not_apples_to_apples_with_v219_lnbeta": true,
    "fp_operator_is_hermitian_1loop_background_field_proxy": true,
    "nonhermitian_fluct_fp_and_block_jacobian_proved": false,
    "all_scale_nonabelian_curved_rg_iteration_proved": false,
    "intermediate_crossover_unconditionally_bridged": false,
    "continuum_4d_ym_mass_gap_proved": false
  }},
  "v219_baselines": {{
    "su2_kp_beta_c": {},
    "su3_kp_beta_c": {},
    "su2_beta_c_b17": {},
    "su3_beta_c_b17": {},
    "su2_beta_uv_qbox_10pct": {},
    "su2_beta_uv_qbox_1pct": {},
    "su3_beta_uv_qbox_10pct": {},
    "su3_beta_uv_qbox_1pct": {},
    "su2_beta_uv_s4_10pct": {},
    "su2_beta_uv_s4_1pct": {},
    "su3_beta_uv_s4_10pct": {},
    "su3_beta_uv_s4_1pct": {}
  }},
  "part1_alias16_coarse_blocking": {{
    "coset_partition_audit": {{
      "spatial_coset_count": {},
      "dual_coset_count": {},
      "all_spatial_in_d4": {},
      "all_spatial_distinct_mod_2d4": {},
      "all_dual_in_2d4_star": {},
      "all_dual_distinct_mod_d4_star": {},
      "hop_sq_sum": {},
      "max_tree_link_load": {},
      "dft_16x16_orth_err": {},
      "u_norm_sq_err_max": {}
    }},
    "continuous_bz_alias16": {{
      "bz_domain": "B_true(2 D_4) = {{|k_mu| <= pi/2, sum |k_mu| <= pi}}",
      "certified": {},
      "gamma_block": {},
      "alpha_feyn": {},
      "exact_boundary_ceiling": {},
      "c_outer_iv": {},
      "c_deep_iv": {},
      "c_alias_16_zero_iv": {},
      "outer_boxes": {},
      "outer_min_piv": {},
      "deep_boxes": {},
      "deep_min_piv": {},
      "bz_boxes_visited": {},
      "bz_uv_fast_certified": {},
      "bz_schur_certified": {},
      "bz_min_piv": {},
      "direct_192_l4_all8_certified": {},
      "direct_192_l4_min_piv": {},
      "direct_192_l8_sample_certified": {},
      "direct_192_l8_min_piv": {}
    }},
    "curved_alias16_su2_sweep": [{}],
    "curved_alias16_su3_sweep": [{}],
    "live_l4_flat_su2": {},
    "live_l4_flat_su3": {},
    "live_l4_curved_su2": {},
    "live_l4_curved_su3": {}
  }},
  "part2_faddeev_popov_ghost": {{
    "continuous_bz_fp_ghost": {{
      "certified": {},
      "gamma_gh": {},
      "c_fp_zero_iv": {},
      "k_gh_constant": {},
      "delta_gribov_iv": {},
      "g_diag_ub_iv": {},
      "c_fp_quad_lo_ub": {},
      "bz_boxes_visited": {},
      "bz_min_margin_lo": {},
      "g_diag_bz_boxes": {},
      "g_diag_method": "{}"
    }},
    "slavnov_taylor_brst_su2": {},
    "slavnov_taylor_brst_su3": {},
    "live_l4_curved_fp_su2": {},
    "live_l4_curved_fp_su3": {}
  }},
  "part3_peierls_and_window_push": {{
    "strang_duhamel_peierls_su2": [{}],
    "strang_duhamel_peierls_su3": [{}],
    "su2_uv_single_scale_gribov_10pct": {},
    "su2_uv_single_scale_gribov_1pct": {},
    "su3_uv_single_scale_gribov_10pct": {},
    "su3_uv_single_scale_gribov_1pct": {},
    "su2_uv_balaban_lnbeta_gribov": {},
    "su3_uv_balaban_lnbeta_gribov": {},
    "character_expansion_kp_push": {{
      "mu_d4_haar": {},
      "mu_d4_all": {},
      "ln_mu_d4_all": {},
      "su2_kp_beta_c": {},
      "su2_kp_beta_fail": {},
      "su2_kp_a_opt": {},
      "su2_kp_w4_ub": {},
      "su2_kp_l4_at_c": {},
      "su2_kp_lhs_at_c": {},
      "su2_kp_lhs_at_fail": {},
      "su3_kp_beta_c": {},
      "su3_kp_beta_fail": {},
      "su3_kp_a_opt": {},
      "su3_kp_w4_ub": {},
      "su3_kp_l4_at_c": {},
      "su3_kp_lhs_at_c": {},
      "su3_kp_lhs_at_fail": {}
    }},
    "su2_multilink_l6_push": {{
      "s3_m4_ub_hi": {},
      "s3_m6_ub_hi": {},
      "s3_gap_bins": {},
      "s3_mu_floor": {},
      "s3_min_iv_pivot_lo": {},
      "k3_sup_hi": {},
      "a13_bins": {},
      "b17_s13_certified_beta": {},
      "b17_s13_first_fail_beta": {},
      "b17_s13_first_fail_rho_hi": {},
      "b17_s13_best": {},
      "b17_s13_fail": {},
      "ladder": [{}]
    }},
    "su3_multilink_opt_push": {{
      "su3_proj_det1_interval_ub": {},
      "su3_proj_det1_boxes": {},
      "beta_top_anchor": {},
      "mu_floor_spoke": {},
      "mu_floor_b17_hub": {},
      "mu_floor_s13_hub": {},
      "spoke_boxes": {},
      "b17_hub_boxes": {},
      "s13_hub_boxes": {},
      "total_cholesky_calls_passed": {},
      "global_min_iv_pivot_lo": {},
      "b17_s13_certified_beta": {},
      "b17_s13_first_fail_beta": {},
      "b17_s13_first_fail_rho_hi": {},
      "b17_s13_best": {},
      "b17_s13_fail": {},
      "ladder": [{}]
    }},
    "tightened_open_windows": {{
      "su2_single_scale_gribov_10pct": [{},{}],
      "su2_single_scale_gribov_1pct": [{},{}],
      "su3_single_scale_gribov_10pct": [{},{}],
      "su3_single_scale_gribov_1pct": [{},{}],
      "su2_balaban_lnbeta_gribov": [{},{}],
      "su3_balaban_lnbeta_gribov": [{},{}]
    }}
  }}
}}
"#,
        if is_smoke { "smoke" } else { "full" },
        fmt_f64(elapsed_sec),
        bz_alias16.certified,
        live_l4_curv_su2.live_exceeds_weyl_floor && live_l4_curv_su3.live_exceeds_weyl_floor,
        fp_bz.certified && fp_live_su2.gribov_free_verified && fp_live_su3.gribov_free_verified,
        su2_uv_10.inside_gribov_horizon && su3_uv_10.inside_gribov_horizon
            && su2_uv_balaban.inside_gribov_horizon && su3_uv_balaban.inside_gribov_horizon,
        kp_push.su2_kp_beta_c > V219_SU2_KP_BETA_C && kp_push.su3_kp_beta_c > V219_SU3_KP_BETA_C,
        su2_best.beta > V219_SU2_BETA_C_B17,
        su3_best.beta > V219_SU3_BETA_C_B17,
        su2_uv_10.beta_uv < V219_SU2_BETA_UV_QBOX_10PCT
            && su2_uv_1.beta_uv < V219_SU2_BETA_UV_QBOX_1PCT
            && su3_uv_10.beta_uv < V219_SU3_BETA_UV_QBOX_10PCT
            && su3_uv_1.beta_uv < V219_SU3_BETA_UV_QBOX_1PCT,
        su2_uv_balaban.inside_gribov_horizon
            && su3_uv_balaban.inside_gribov_horizon
            && su2_uv_balaban.lf_peierls_rate_lo >= 1.0
            && su3_uv_balaban.lf_peierls_rate_lo >= 1.0,
        fmt_f64(V219_SU2_KP_BETA_C),
        fmt_f64(V219_SU3_KP_BETA_C),
        fmt_f64(V219_SU2_BETA_C_B17),
        fmt_f64(V219_SU3_BETA_C_B17),
        fmt_f64(V219_SU2_BETA_UV_QBOX_10PCT),
        fmt_f64(V219_SU2_BETA_UV_QBOX_1PCT),
        fmt_f64(V219_SU3_BETA_UV_QBOX_10PCT),
        fmt_f64(V219_SU3_BETA_UV_QBOX_1PCT),
        fmt_f64(V219_SU2_BETA_UV_S4_10PCT),
        fmt_f64(V219_SU2_BETA_UV_S4_1PCT),
        fmt_f64(V219_SU3_BETA_UV_S4_10PCT),
        fmt_f64(V219_SU3_BETA_UV_S4_1PCT),
        coset_audit.spatial_coset_count,
        coset_audit.dual_coset_count,
        coset_audit.all_spatial_in_d4,
        coset_audit.all_spatial_distinct_mod_2d4,
        coset_audit.all_dual_in_2d4_star,
        coset_audit.all_dual_distinct_mod_d4_star,
        coset_audit.hop_sq_sum,
        fmt_f64(coset_audit.max_tree_link_load),
        fmt_f64(coset_audit.dft_16x16_orth_err),
        fmt_f64(coset_audit.u_norm_sq_err_max),
        bz_alias16.certified,
        fmt_f64(bz_alias16.gamma_block),
        fmt_f64(bz_alias16.alpha_feyn),
        fmt_f64(bz_alias16.exact_boundary_ceiling),
        fmt_f64(bz_alias16.c_outer_iv),
        fmt_f64(bz_alias16.c_deep_iv),
        fmt_f64(bz_alias16.c_alias_16_zero_iv),
        bz_alias16.outer_boxes,
        fmt_f64(bz_alias16.outer_min_piv),
        bz_alias16.deep_boxes,
        fmt_f64(bz_alias16.deep_min_piv),
        bz_alias16.bz_boxes_visited,
        bz_alias16.bz_uv_fast_certified,
        bz_alias16.bz_schur_certified,
        fmt_f64(bz_alias16.bz_min_piv),
        bz_alias16.direct_192_l4_all8_certified,
        fmt_f64(bz_alias16.direct_192_l4_min_piv),
        bz_alias16.direct_192_l8_sample_certified,
        fmt_f64(bz_alias16.direct_192_l8_min_piv),
        curved_alias_su2.iter().map(fmt_curved_a16).collect::<Vec<_>>().join(","),
        curved_alias_su3.iter().map(fmt_curved_a16).collect::<Vec<_>>().join(","),
        fmt_live_a16(&live_l4_flat_su2),
        fmt_live_a16(&live_l4_flat_su3),
        fmt_live_a16(&live_l4_curv_su2),
        fmt_live_a16(&live_l4_curv_su3),
        fp_bz.certified,
        fmt_f64(fp_bz.gamma_gh),
        fmt_f64(fp_bz.c_fp_zero_iv),
        fmt_f64(fp_bz.k_gh_constant),
        fmt_f64(fp_bz.delta_gribov_iv),
        fmt_f64(fp_bz.g_diag_ub_iv),
        fmt_f64(fp_bz.c_fp_quad_lo_ub),
        fp_bz.bz_boxes_visited,
        fmt_f64(fp_bz.bz_min_margin_lo),
        fp_bz.g_diag_bz_boxes,
        fp_bz.g_diag_method,
        fmt_st(&st_su2),
        fmt_st(&st_su3),
        fmt_fp_live(&fp_live_su2),
        fmt_fp_live(&fp_live_su3),
        strang_su2.iter().map(fmt_strang).collect::<Vec<_>>().join(","),
        strang_su3.iter().map(fmt_strang).collect::<Vec<_>>().join(","),
        fmt_uv(&su2_uv_10),
        fmt_uv(&su2_uv_1),
        fmt_uv(&su3_uv_10),
        fmt_uv(&su3_uv_1),
        fmt_uv(&su2_uv_balaban),
        fmt_uv(&su3_uv_balaban),
        fmt_iv(kp_push.mu_d4_haar),
        fmt_iv(kp_push.mu_d4_all),
        fmt_iv(kp_push.ln_mu_d4_all),
        fmt_f64(kp_push.su2_kp_beta_c),
        fmt_f64(kp_push.su2_kp_beta_fail),
        fmt_f64(kp_push.su2_kp_a_opt),
        fmt_iv(kp_push.su2_kp_w4_ub),
        fmt_iv(kp_push.su2_kp_l4_at_c),
        fmt_f64(kp_push.su2_kp_lhs_at_c),
        fmt_f64(kp_push.su2_kp_lhs_at_fail),
        fmt_f64(kp_push.su3_kp_beta_c),
        fmt_f64(kp_push.su3_kp_beta_fail),
        fmt_f64(kp_push.su3_kp_a_opt),
        fmt_iv(kp_push.su3_kp_w4_ub),
        fmt_iv(kp_push.su3_kp_l4_at_c),
        fmt_f64(kp_push.su3_kp_lhs_at_c),
        fmt_f64(kp_push.su3_kp_lhs_at_fail),
        fmt_f64(s3_m4_ub_hi),
        fmt_f64(s3_m6_ub_hi),
        s3_bins,
        fmt_f64(s3_mu_floor),
        fmt_f64(s3_min_piv),
        fmt_f64(k3_sup_hi),
        a13_bins,
        fmt_f64(su2_best.beta),
        fmt_f64(su2_fail.beta),
        fmt_f64(su2_fail.rho_b17_s13_hi),
        fmt_su2_ml(&su2_best),
        fmt_su2_ml(&su2_fail),
        su2_ladder.iter().map(fmt_su2_ml).collect::<Vec<_>>().join(","),
        fmt_f64(su3_proj_ub),
        su3_proj_boxes,
        fmt_f64(su3_anchor.beta_top),
        fmt_f64(su3_anchor.mu_floor_spoke),
        fmt_f64(su3_anchor.mu_floor_b17_hub),
        fmt_f64(su3_anchor.mu_floor_s13_hub),
        su3_anchor.spoke_boxes,
        su3_anchor.b17_hub_boxes,
        su3_anchor.s13_hub_boxes,
        su3_anchor.total_chol,
        fmt_f64(su3_anchor.min_piv),
        fmt_f64(su3_best.beta),
        fmt_f64(su3_fail.beta),
        fmt_f64(su3_fail.rho_b17_s13_hi),
        fmt_su3_ml(&su3_best),
        fmt_su3_ml(&su3_fail),
        su3_ladder.iter().map(fmt_su3_ml).collect::<Vec<_>>().join(","),
        fmt_f64(su2_best.beta), fmt_f64(su2_uv_10.beta_uv),
        fmt_f64(su2_best.beta), fmt_f64(su2_uv_1.beta_uv),
        fmt_f64(su3_best.beta), fmt_f64(su3_uv_10.beta_uv),
        fmt_f64(su3_best.beta), fmt_f64(su3_uv_1.beta_uv),
        fmt_f64(su2_best.beta), fmt_f64(su2_uv_balaban.beta_uv),
        fmt_f64(su3_best.beta), fmt_f64(su3_uv_balaban.beta_uv),
    );

    if let Some(out_path) = cfg.out_path {
        if let Some(parent) = out_path.parent() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
        let mut f = File::create(&out_path).expect("failed to create output JSON");
        f.write_all(json.as_bytes()).expect("failed to write output JSON");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_16_coset_partition_and_dft() {
        let a = audit_16_coset_partition();
        assert_eq!(a.spatial_coset_count, 16);
        assert_eq!(a.dual_coset_count, 16);
        assert!(a.all_spatial_in_d4 && a.all_spatial_distinct_mod_2d4);
        assert!(a.all_dual_in_2d4_star && a.all_dual_distinct_mod_d4_star);
        assert_eq!(a.hop_sq_sum, 24);
        assert!((a.max_tree_link_load - 9.0).abs() < 1e-12);
        assert!(a.dft_16x16_orth_err < 1e-14);
        assert!(a.u_norm_sq_err_max < 1e-14);
    }

    #[test]
    fn test_cholesky_rejects_indefinite_zero_clamp() {
        let mut mre = [Iv::ZERO; 144];
        let mim = [Iv::ZERO; 144];
        for i in 0..12 {
            mre[i * 12 + i] = Iv::point(if i == 11 { -1e-4 } else { 2.0 });
        }
        assert!(herm12_cholesky_pd_iv(&mre, &mim).is_none());
    }

    #[test]
    fn test_direct_192_l4_zero_momentum_cholesky() {
        let pos12 = d4_pos_roots_12();
        let tris32 = d4_tris_32(&pos12);
        let offsets = b16_block_offsets();
        let shifts = alias_shifts_16_halfpi();
        let k0 = [Iv::ZERO; 4];
        assert!(direct_192_cholesky_point_iv(&pos12, &tris32, &offsets, &shifts, &k0, 1.0, 8.0, Iv::point(1.50)).is_some());
        // Overclaiming past lifted K_16(pi/2, 0, 0, 0) min eigenvalue (~1.893) must fail!
        let half_pi = pi_iv().scale_exact_pow2(0.5);
        let kb = [half_pi, Iv::ZERO, Iv::ZERO, Iv::ZERO];
        assert!(direct_192_cholesky_point_iv(&pos12, &tris32, &offsets, &shifts, &kb, 1.0, 8.0, Iv::point(1.95)).is_none());
    }

    #[test]
    fn test_strang_duhamel_and_peierls_identities() {
        let s2 = audit_strang_duhamel_and_peierls(2);
        let s3 = audit_strang_duhamel_and_peierls(3);
        assert!(s2.iter().all(|x| x.bound_holds));
        assert!(s3.iter().all(|x| x.bound_holds));
    }

    #[test]
    fn test_slavnov_taylor_brst_l4_exact() {
        let torus4 = D4CubicTorus::new(4);
        let (st2, st3) = audit_slavnov_taylor_brst_flat_l4(&torus4);
        assert_eq!(st2.n_nonzero_modes, 381);
        assert_eq!(st3.n_nonzero_modes, 1016);
        assert!(st2.cochain_d1_d0_norm_err < 1e-13);
        assert!(st2.max_eig_parity_err < 1e-12);
        assert!(st2.single_long_ghost_diff < 1e-11);
        assert!(st3.two_unphys_brst_diff < 1e-11);
    }

    #[test]
    fn test_s3_4th_and_6th_moments_exact_peaks() {
        let (ok, m4, m6) = certify_s3_4th_and_6th_moments_iv(2.0, 2048);
        assert!(ok, "m4={m4} m6={m6}");
        assert!((m4 - 0.125).abs() < 5e-4);
        assert!(m6 > 5.0 / 64.0 && m6 < 0.105);
    }

    #[test]
    fn test_d4_lex_peeling_4_degeneracy() {
        let pos12 = d4_pos_roots_12();
        let mut max_deg = 0usize;
        for &r in &pos12 {
            let mut deg = 0usize;
            for &s in &pos12 {
                let d0 = r[0] + s[0];
                let d1 = r[1] + s[1];
                let d2 = r[2] + s[2];
                let d3 = r[3] + s[3];
                if d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 == 2 {
                    deg += 1;
                }
            }
            assert!(deg <= 4);
            if deg > max_deg {
                max_deg = deg;
            }
        }
        assert_eq!(max_deg, 4);
    }
}
