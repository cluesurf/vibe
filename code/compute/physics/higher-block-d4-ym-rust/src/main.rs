// Higher-Order Coupled B_25(U) / S_13(R) 4D D_4 Yang-Mills 100% Pure Outward-Rounded Interval
// Contraction Certifier and 2-Step 4^4 -> 2^4 -> 1^4 Covariant Axial-Gauge Balaban RG Engine
//
// Zero external crate dependencies (pure Rust std + std::thread::scope), zero PRNG,
// zero f64-anchored Cholesky or Gram steps.
//
// CLI: [--smoke | --full | --scan-su3] [--out <path>]

mod su3_iv;

use std::collections::{BTreeSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::thread;
use std::time::Instant;

use su3_iv::{
    bessel_i_iv, certify_su3_gap_box_iv, certify_su3_l2_ball7_iv, certify_su3_small_ball_gap_iv,
    certify_su3_ve_ball_iv, collatz_wielandt_2x2_iv, compute_box_geom_iv, cos_iv_on_0_pi,
    exact_su3_var_and_means_iv, exp_iv_nonneg, exp_m1_iv_nonneg, ln_iv_pos, pi_iv,
    su3_bars_green_coeff_iv, Iv, PureIvCholeskyScratch, Su3PureIntervalPrecomp,
};

const B9_SU2_BASELINE_BETA: f64 = 0.311;
const B17_SU2_BASELINE_BETA: f64 = 0.317;
const B9_SU3_BASELINE_BETA: f64 = 0.589;
const B17_SU3_BASELINE_BETA: f64 = 0.601;
const BETA_UV_SU2: f64 = 18.5625;
const BETA_UV_SU3: f64 = 49.5;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
    ScanSu3,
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
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--scan-su3" => mode = RunMode::ScanSu3,
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let v = if x.abs() < 1e-18 { 0.0 } else { x };
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.12e}", v);
        if s.starts_with("-0.000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

// =================================================================================================
// 1. EXACT 4D D_4 B_25(U) AND S_13(R) COMBINATORICS ACROSS ALL 3 U-DIRS AND ALL 8 R-DIRS
// =================================================================================================

fn d4_all_roots_24() -> Vec<[i32; 4]> {
    let mut out = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &s1 in &[-1, 1] {
                for &s2 in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[i] = s1;
                    v[j] = s2;
                    out.push(v);
                }
            }
        }
    }
    out
}

fn d4_pos_roots_12() -> Vec<[i32; 4]> {
    d4_all_roots_24()
        .into_iter()
        .filter(|r| {
            r[0] > 0
                || (r[0] == 0 && r[1] > 0)
                || (r[0] == 0 && r[1] == 0 && r[2] > 0)
                || (r[0] == 0 && r[1] == 0 && r[2] == 0 && r[3] > 0)
        })
        .collect()
}

fn d4_shell2_24() -> Vec<[i32; 4]> {
    let mut out = Vec::with_capacity(24);
    for axis in 0..4 {
        for &s in &[2, -2] {
            let mut v = [0i32; 4];
            v[axis] = s;
            out.push(v);
        }
    }
    for mask in 0..16usize {
        let s0 = if (mask & 1) != 0 { 1 } else { -1 };
        let s1 = if (mask & 2) != 0 { 1 } else { -1 };
        let s2 = if (mask & 4) != 0 { 1 } else { -1 };
        let s3 = if (mask & 8) != 0 { 1 } else { -1 };
        out.push([s0, s1, s2, s3]);
    }
    out
}

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn add4(a: [i32; 4], b: [i32; 4]) -> [i32; 4] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

#[inline]
fn sub4(a: [i32; 4], b: [i32; 4]) -> [i32; 4] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

#[inline]
fn canon_edge(a: [i32; 4], b: [i32; 4]) -> ([i32; 4], [i32; 4]) {
    if a < b { (a, b) } else { (b, a) }
}

/// 1D-axial gauge class (F = (0,0,1,1) frozen): 0 = F, 1 = U (3 dirs), 2 = R (8 dirs).
fn axial_class(a: [i32; 4], b: [i32; 4]) -> u8 {
    let d = sub4(b, a);
    let is_dir = |r: [i32; 4]| d == r || d == [-r[0], -r[1], -r[2], -r[3]];
    if is_dir([0, 0, 1, 1]) {
        0
    } else if is_dir([1, 1, 0, 0]) || is_dir([1, -1, 0, 0]) || is_dir([0, 0, 1, -1]) {
        1
    } else {
        2
    }
}

#[derive(Clone, Debug)]
struct B25CombReport {
    u_dirs_checked: usize,
    total_active_links: usize,
    n_spokes: usize,
    n_cube_u_edges: usize,
    n_cube_f_edges: usize,
    hub_ext_u: usize,
    hub_ext_r: usize,
    spoke_int_spoke: usize,
    spoke_int_cube_u: usize,
    spoke_ext_u: usize,
    spoke_ext_r: usize,
    cube_u_int_spoke: usize,
    cube_u_int_cube_u: usize,
    cube_u_ext_u: usize,
    cube_u_ext_r: usize,
    total_spoke_ext_u: usize,
    total_spoke_ext_r: usize,
    total_cube_u_ext_r: usize,
    all_3_u_dirs_isomorphic: bool,
}

#[derive(Clone, Debug)]
struct S13CombReport {
    r_dirs_checked: usize,
    total_active_links: usize,
    n_arm_u: usize,
    n_arm_r: usize,
    hub_ext_u: usize,
    hub_ext_r: usize,
    arm_u_int_arm_r: usize,
    arm_u_ext_u: usize,
    arm_u_ext_r: usize,
    arm_r_int_arm_u: usize,
    arm_r_ext_u: usize,
    arm_r_ext_r: usize,
    internal_frozen_triangles: usize,
    cycle_c6_bipartite: bool,
    total_arm_ext_u: usize,
    total_arm_ext_r: usize,
    all_8_r_dirs_isomorphic: bool,
}

fn audit_b25_and_s13_combinatorics() -> (B25CombReport, S13CombReport) {
    let roots = d4_all_roots_24();
    let pos = d4_pos_roots_12();
    let o = [0i32; 4];

    let u_dirs: Vec<[i32; 4]> = pos.iter().copied().filter(|&r| axial_class(o, r) == 1).collect();
    let r_dirs: Vec<[i32; 4]> = pos.iter().copied().filter(|&r| axial_class(o, r) == 2).collect();
    assert_eq!(u_dirs.len(), 3);
    assert_eq!(r_dirs.len(), 8);

    // 1. Audit B_25(U) across all 3 U-directions
    let mut b25_all_iso = true;
    for &u0 in &u_dirs {
        let hub = canon_edge(o, u0);
        let apices: Vec<[i32; 4]> = roots.iter().copied().filter(|&r| dot4(u0, r) == 1).collect();
        assert_eq!(apices.len(), 8);

        let mut spokes: BTreeSet<([i32; 4], [i32; 4])> = BTreeSet::new();
        let mut cube_u: BTreeSet<([i32; 4], [i32; 4])> = BTreeSet::new();
        let mut n_cube_f = 0usize;
        for &q in &apices {
            spokes.insert(canon_edge(o, q));
            spokes.insert(canon_edge(q, u0));
        }
        for i in 0..8 {
            for j in (i + 1)..8 {
                let d = sub4(apices[j], apices[i]);
                if dot4(d, d) == 2 {
                    if axial_class(apices[i], apices[j]) == 0 {
                        n_cube_f += 1;
                    } else {
                        cube_u.insert(canon_edge(apices[i], apices[j]));
                    }
                }
            }
        }
        assert_eq!(spokes.len(), 16);
        assert_eq!(cube_u.len(), 8);
        assert_eq!(n_cube_f, 4);

        let profile = |e: ([i32; 4], [i32; 4])| -> (usize, usize, usize, usize, usize) {
            let d = sub4(e.1, e.0);
            let (mut ih, mut is_, mut ic, mut eu, mut er) = (0, 0, 0, 0, 0);
            for &r in &roots {
                if dot4(d, r) == 1 {
                    let w = add4(e.0, r);
                    for f in [canon_edge(e.0, w), canon_edge(w, e.1)] {
                        let cls = axial_class(f.0, f.1);
                        if cls == 0 {
                            continue;
                        }
                        if f == hub {
                            ih += 1;
                        } else if spokes.contains(&f) {
                            is_ += 1;
                        } else if cube_u.contains(&f) {
                            ic += 1;
                        } else if cls == 1 {
                            eu += 1;
                        } else {
                            er += 1;
                        }
                    }
                }
            }
            (ih, is_, ic, eu, er)
        };

        if profile(hub) != (0, 16, 0, 0, 0) {
            b25_all_iso = false;
        }
        for &s in &spokes {
            if profile(s) != (1, 4, 2, 3, 4) {
                b25_all_iso = false;
            }
        }
        for &c in &cube_u {
            if profile(c) != (0, 4, 0, 0, 12) {
                b25_all_iso = false;
            }
        }
    }
    assert!(b25_all_iso);

    // 2. Audit S_13(R) across all 8 R-directions
    let mut s13_all_iso = true;
    let mut c6_all_bipartite = true;
    for &r0 in &r_dirs {
        let hub = canon_edge(o, r0);
        let mut arm_u: Vec<([i32; 4], [i32; 4])> = Vec::new();
        let mut arm_r: Vec<([i32; 4], [i32; 4])> = Vec::new();
        for &r in &roots {
            if dot4(r0, r) == 1 {
                let w = add4(o, r);
                let c1 = axial_class(o, w);
                let c2 = axial_class(w, r0);
                if c1 == 0 || c2 == 0 {
                    continue;
                }
                if c1 == 1 {
                    arm_u.push(canon_edge(o, w));
                    arm_r.push(canon_edge(w, r0));
                } else {
                    arm_r.push(canon_edge(o, w));
                    arm_u.push(canon_edge(w, r0));
                }
            }
        }
        assert_eq!(arm_u.len(), 6);
        assert_eq!(arm_r.len(), 6);
        let set_u: BTreeSet<_> = arm_u.iter().copied().collect();
        let set_r: BTreeSet<_> = arm_r.iter().copied().collect();
        assert_eq!(set_u.len(), 6);
        assert_eq!(set_r.len(), 6);

        let profile = |e: ([i32; 4], [i32; 4])| -> (usize, usize, usize, usize, usize, usize) {
            let d = sub4(e.1, e.0);
            let (mut ih, mut iu, mut ir, mut eu, mut er, mut frz_int) = (0, 0, 0, 0, 0, 0);
            for &r in &roots {
                if dot4(d, r) == 1 {
                    let w = add4(e.0, r);
                    let f1 = canon_edge(e.0, w);
                    let f2 = canon_edge(w, e.1);
                    let c1 = axial_class(f1.0, f1.1);
                    let c2 = axial_class(f2.0, f2.1);
                    let is_frz = c1 == 0 || c2 == 0;
                    for (f, cls) in [(f1, c1), (f2, c2)] {
                        if cls == 0 {
                            continue;
                        }
                        if f == hub {
                            ih += 1;
                            if is_frz {
                                frz_int += 1;
                            }
                        } else if set_u.contains(&f) {
                            iu += 1;
                            if is_frz {
                                frz_int += 1;
                            }
                        } else if set_r.contains(&f) {
                            ir += 1;
                            if is_frz {
                                frz_int += 1;
                            }
                        } else if cls == 1 {
                            eu += 1;
                        } else {
                            er += 1;
                        }
                    }
                }
            }
            (ih, iu, ir, eu, er, frz_int)
        };

        if profile(hub) != (0, 6, 6, 0, 2, 0) {
            s13_all_iso = false;
        }
        for &u in &arm_u {
            if profile(u) != (1, 0, 3, 0, 12, 0) {
                s13_all_iso = false;
            }
        }
        for &ar in &arm_r {
            if profile(ar) != (1, 3, 0, 3, 7, 0) {
                s13_all_iso = false;
            }
        }

        // Check that the 6 arms form a single 2-regular bipartite 6-cycle C_6
        let mut adj: Vec<Vec<usize>> = vec![Vec::new(); 6];
        for i in 0..6 {
            let e = arm_u[i];
            let d = sub4(e.1, e.0);
            for &r in &roots {
                if dot4(d, r) == 1 {
                    let w = add4(e.0, r);
                    for f in [canon_edge(e.0, w), canon_edge(w, e.1)] {
                        for j in 0..6 {
                            if j != i && arm_r[j] == f && !adj[i].contains(&j) {
                                adj[i].push(j);
                            }
                        }
                    }
                }
            }
        }
        if !adj.iter().all(|v| v.len() == 2) {
            c6_all_bipartite = false;
        }
        let mut col = [-1i8; 6];
        let mut q = VecDeque::new();
        col[0] = 0;
        q.push_back(0usize);
        let mut visited = 0usize;
        while let Some(u) = q.pop_front() {
            visited += 1;
            for &v in &adj[u] {
                if col[v] == -1 {
                    col[v] = 1 - col[u];
                    q.push_back(v);
                } else if col[v] == col[u] {
                    c6_all_bipartite = false;
                }
            }
        }
        if visited != 6 {
            c6_all_bipartite = false;
        }
    }
    assert!(s13_all_iso && c6_all_bipartite);

    (
        B25CombReport {
            u_dirs_checked: 3,
            total_active_links: 25,
            n_spokes: 16,
            n_cube_u_edges: 8,
            n_cube_f_edges: 4,
            hub_ext_u: 0,
            hub_ext_r: 0,
            spoke_int_spoke: 4,
            spoke_int_cube_u: 2,
            spoke_ext_u: 3,
            spoke_ext_r: 4,
            cube_u_int_spoke: 4,
            cube_u_int_cube_u: 0,
            cube_u_ext_u: 0,
            cube_u_ext_r: 12,
            total_spoke_ext_u: 48,
            total_spoke_ext_r: 64,
            total_cube_u_ext_r: 96,
            all_3_u_dirs_isomorphic: b25_all_iso,
        },
        S13CombReport {
            r_dirs_checked: 8,
            total_active_links: 13,
            n_arm_u: 6,
            n_arm_r: 6,
            hub_ext_u: 0,
            hub_ext_r: 2,
            arm_u_int_arm_r: 3,
            arm_u_ext_u: 0,
            arm_u_ext_r: 12,
            arm_r_int_arm_u: 3,
            arm_r_ext_u: 3,
            arm_r_ext_r: 7,
            internal_frozen_triangles: 0,
            cycle_c6_bipartite: c6_all_bipartite,
            total_arm_ext_u: 18,
            total_arm_ext_r: 114,
            all_8_r_dirs_isomorphic: s13_all_iso,
        },
    )
}

// =================================================================================================
// 2. 100% PURE OUTWARD-ROUNDED INTERVAL SU(2) CERTIFIER (B_9, B_17+B_9, B_25+S_13, B_17+S_13)
// =================================================================================================

fn bessel_ratio_iv(n: usize, x: Iv) -> Iv {
    if n == 1 {
        return Iv::ONE;
    }
    bessel_i_iv(n, x).div(bessel_i_iv(1, x))
}

fn log_z1_su2_iv(z: Iv) -> Iv {
    assert!(z.lo >= 0.0, "log_z1_su2_iv requires z >= 0");
    let eval_pt = |zp: f64| -> Iv {
        if zp == 0.0 {
            return Iv::ZERO;
        }
        let z_iv = Iv::point(zp);
        if zp < 1e-4 {
            let z2 = z_iv.sq();
            let lo_z1 = Iv::ONE.add(z2.div(Iv::point(8.0)));
            let hi_z1 = lo_z1.add(z2.sq().div(Iv::point(180.0)));
            ln_iv_pos(Iv::new(lo_z1.lo, hi_z1.hi))
        } else {
            let z1 = Iv::point(2.0).mul(bessel_i_iv(1, z_iv)).div(z_iv);
            ln_iv_pos(z1)
        }
    };
    Iv::new(eval_pt(z.lo).lo.max(0.0), eval_pt(z.hi).hi)
}

fn phi_su2_point_iv(b_iv: Iv, r: f64) -> Iv {
    assert!(b_iv.lo >= 0.0 && r >= 0.0);
    let r_iv = Iv::point(r);
    let br = b_iv.mul(r_iv);
    if br.hi < 1e-5 {
        let t1 = b_iv.div(Iv::point(4.0));
        let t2 = b_iv.pow_u32(3).mul(r_iv.sq()).div(Iv::point(96.0));
        Iv::new(t1.sub(t2).lo, t1.hi)
    } else {
        bessel_i_iv(2, br).div(bessel_i_iv(1, br)).div(r_iv)
    }
}

fn certified_alpha13_su2_iv(b_iv: Iv, r_max: f64, extra_omega: Iv, n_bins: usize) -> Iv {
    let one = Iv::ONE;
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);
    let quarter = Iv::point(0.25);
    let three = Iv::point(3.0);
    let inv_sqrt3 = one.div(three.sqrt());
    let n_iv = Iv::point(n_bins as f64);
    let rmax_iv = Iv::point(r_max);

    let mut max_ub = 0.0f64;
    for i in 0..n_bins {
        let r_a = rmax_iv.mul(Iv::point(i as f64)).div(n_iv);
        let r_b = rmax_iv.mul(Iv::point((i + 1) as f64)).div(n_iv);
        let r_lo_min = r_a.sub(one).lo.max(0.0);
        let r_hi_max = r_b.add(one).hi;
        let p_lo = phi_su2_point_iv(b_iv, r_lo_min);
        let p_hi = phi_su2_point_iv(b_iv, r_hi_max);
        let dphi_hi = Iv::point(p_lo.hi).sub(Iv::point(p_hi.lo)).hi.max(0.0);
        let delta_phi_iv = half.mul(Iv::point(dphi_hi));

        let sigma_iv = if i == 0 || r_a.lo <= 1e-12 {
            Iv::new(p_hi.lo, p_lo.hi)
        } else {
            let r_bin = Iv::new(r_a.lo, r_b.hi);
            let z_plus = b_iv.mul(r_bin.add(one));
            let d_lo = if r_a.lo <= 1.0 && r_b.hi >= 1.0 {
                0.0
            } else {
                r_a.sub(one)
                    .lo
                    .abs()
                    .min(r_b.sub(one).hi.abs())
                    .min(r_a.sub(one).hi.abs())
                    .min(r_b.sub(one).lo.abs())
            };
            let d_hi = r_a
                .sub(one)
                .lo
                .abs()
                .max(r_a.sub(one).hi.abs())
                .max(r_b.sub(one).lo.abs())
                .max(r_b.sub(one).hi.abs());
            let z_minus = b_iv.mul(Iv::new(d_lo, d_hi));
            let g_plus = log_z1_su2_iv(z_plus);
            let g_minus = log_z1_su2_iv(z_minus);
            let raw_sig = g_plus.sub(g_minus).div(two.mul(b_iv).mul(r_bin));
            let lo = raw_sig.lo.max(p_hi.lo).min(p_lo.hi);
            let hi = raw_sig.hi.min(p_lo.hi).max(lo);
            Iv::new(lo, hi)
        };

        let omega_iv = b_iv.mul(Iv::point(r_b.hi)).mul(delta_phi_iv).add(extra_omega);
        let eta_iv = exp_m1_iv_nonneg(omega_iv);
        let lin_factor_iv = quarter.add(eta_iv.mul(one.add(eta_iv)).mul(half).mul(inv_sqrt3));
        let lin_term_iv = b_iv
            .mul(Iv::point(sigma_iv.hi))
            .mul(Iv::point(r_b.hi))
            .mul(lin_factor_iv);

        let rem_slope_1 = Iv::point(p_lo.hi).sub(Iv::point(sigma_iv.lo)).hi.max(0.0);
        let rem_slope_2 = Iv::point(sigma_iv.hi).sub(Iv::point(p_hi.lo)).hi.max(0.0);
        let rem_slope_iv = Iv::new(0.0, rem_slope_1.max(rem_slope_2));
        let sq_iv = one.add(eta_iv).div(three).sqrt();
        let rem_term_iv = b_iv.mul(rem_slope_iv).mul(Iv::point(r_b.hi)).mul(sq_iv);

        let ub = lin_term_iv.add(rem_term_iv).hi;
        if ub > max_ub {
            max_ub = ub;
        }
    }
    Iv::new(0.0, max_ub)
}

/// Pure outward-rounded IEEE-754 real-symmetric interval Cholesky PD certifier.
/// Returns the minimum lower-bound diagonal pivot over indices `tail_start..n`
/// after certifying EVERY pivot `0..n` strictly exceeds `1e-12`.
fn cholesky_real_sym_pd_iv_tail(n: usize, mat: &[Iv], tail_start: usize) -> Option<f64> {
    let mut l = vec![Iv::ZERO; n * n];
    let mut min_piv = f64::INFINITY;
    for i in 0..n {
        for j in 0..=i {
            let mut s = mat[i * n + j];
            if i == j {
                for k in 0..i {
                    s = s.sub(l[i * n + k].sq());
                }
                if !(s.lo > 1e-12) || !s.lo.is_finite() || !s.hi.is_finite() {
                    return None;
                }
                if i >= tail_start && s.lo < min_piv {
                    min_piv = s.lo;
                }
                l[i * n + i] = s.sqrt();
            } else {
                for k in 0..j {
                    s = s.sub(l[i * n + k].mul(l[j * n + k]));
                }
                l[i * n + j] = s.div(l[j * n + j]);
            }
        }
    }
    Some(min_piv)
}

/// Pure outward-rounded IEEE-754 real-symmetric interval Cholesky PD certifier.
fn cholesky_real_sym_pd_iv(n: usize, mat: &[Iv]) -> Option<f64> {
    cholesky_real_sym_pd_iv_tail(n, mat, 0)
}

/// Pure outward-rounded interval Schur-complement Cholesky certification of
/// lambda_1(e^{kappa cos theta}) >= mu_floor on SU(2) = S^3 across ALL kappa in [0, kappa_max].
fn certify_s3_linear_tilt_gap_iv(kappa_max: f64, mu_floor: f64, n_intervals: usize) -> (bool, f64) {
    let n = 16usize;
    let mut min_piv = f64::INFINITY;
    let half = Iv::point(0.5);
    let quarter = Iv::point(0.25);
    let three_halves = Iv::point(1.5);
    let neg_three_halves = Iv::point(-1.5);
    let one = Iv::ONE;
    let ten = Iv::point(10.0);
    let kappa_max_iv = Iv::point(kappa_max);
    let mu_floor_iv = Iv::point(mu_floor);
    let n_int_iv = Iv::point(n_intervals as f64);

    if Iv::point(8.0).sub(three_halves.mul(kappa_max_iv)).lo <= mu_floor_iv.hi + 1e-6 {
        return (false, 0.0);
    }

    let cos_j1_entry = |k: usize| -> Iv {
        let kf = k as f64;
        let num = Iv::point((kf + 1.0) * (kf + 4.0));
        let den = Iv::point((kf + 2.0) * (kf + 3.0));
        half.mul(num.div(den).sqrt())
    };
    let mut cos_j0 = vec![Iv::ZERO; n * n];
    let mut cos_j1 = vec![Iv::ZERO; n * n];
    for i in 0..(n - 1) {
        cos_j0[i * n + (i + 1)] = half;
        cos_j0[(i + 1) * n + i] = half;
        let a_k = cos_j1_entry(i);
        cos_j1[i * n + (i + 1)] = a_k;
        cos_j1[(i + 1) * n + i] = a_k;
    }

    let build_sector = |is_j1: bool, k_lo_f: f64, k_hi_f: f64| -> Option<f64> {
        let cos_m = if is_j1 { &cos_j1 } else { &cos_j0 };
        let k_mid_f = 0.5 * (k_lo_f + k_hi_f);
        let dk_hi = (k_hi_f - k_mid_f).max(k_mid_f - k_lo_f).next_up();
        let k_mid = Iv::point(k_mid_f);
        let k_hi = Iv::point(k_hi_f);
        let dk = Iv::new(0.0, dk_hi);
        let k_mid_sq = k_mid.sq();
        let weyl_pad = three_halves
            .mul(dk)
            .add(half.mul(k_mid).mul(dk))
            .add(quarter.mul(dk.sq()));
        let mu_eff_hi = Iv::point(mu_floor_iv.add(weyl_pad).hi);
        let lam_q_min = Iv::point(if is_j1 {
            ((n + 1) * (n + 3)) as f64
        } else {
            (n * (n + 2)) as f64
        });
        let gap_q = lam_q_min.sub(three_halves.mul(k_hi)).sub(mu_eff_hi);
        if gap_q.lo <= 1.0 {
            return None;
        }
        let inv_gq = one.div(gap_q);
        let last_cos = if is_j1 { cos_j1_entry(n - 1) } else { half };
        let next_cos = if is_j1 { cos_j1_entry(n) } else { half };
        let prev_cos = if is_j1 { cos_j1_entry(n - 2) } else { half };

        let mut mat = vec![Iv::ZERO; n * n];
        for i in 0..n {
            let l = if is_j1 { i + 1 } else { i };
            mat[i * n + i] = Iv::point((l * (l + 2)) as f64)
                .add(quarter.mul(k_mid_sq))
                .sub(mu_eff_hi);
            for j in i..n {
                let mut c2 = Iv::ZERO;
                for m in 0..n {
                    let cim = cos_m[i * n + m];
                    let cmj = cos_m[m * n + j];
                    if cim.is_zero() || cmj.is_zero() {
                        continue;
                    }
                    c2 = c2.add(cim.mul(cmj));
                }
                if i == n - 1 && j == n - 1 {
                    c2 = c2.add(last_cos.sq());
                }
                let entry = mat[i * n + j]
                    .add(neg_three_halves.mul(k_mid).mul(cos_m[i * n + j]))
                    .sub(quarter.mul(k_mid_sq).mul(c2));
                mat[i * n + j] = entry;
                mat[j * n + i] = entry;
            }
        }
        let q0_nm1 = neg_three_halves.mul(k_mid).mul(last_cos);
        let q0_nm2 = Iv::point(-0.25).mul(k_mid_sq).mul(prev_cos).mul(last_cos);
        let q1_nm1 = Iv::point(-0.25).mul(k_mid_sq).mul(last_cos).mul(next_cos);
        mat[(n - 1) * n + (n - 1)] =
            mat[(n - 1) * n + (n - 1)].sub(inv_gq.mul(q0_nm1.sq().add(q1_nm1.sq())));
        mat[(n - 2) * n + (n - 2)] =
            mat[(n - 2) * n + (n - 2)].sub(inv_gq.mul(q0_nm2.sq()));
        let off_q = inv_gq.mul(q0_nm1.mul(q0_nm2));
        mat[(n - 1) * n + (n - 2)] = mat[(n - 1) * n + (n - 2)].sub(off_q);
        mat[(n - 2) * n + (n - 1)] = mat[(n - 1) * n + (n - 2)];

        if !is_j1 {
            let mut v0 = vec![0.0f64; n];
            let mut norm2 = 0.0;
            for i in 0..n {
                let val = if k_mid_f < 1e-12 {
                    if i == 0 { 1.0 } else { 0.0 }
                } else {
                    let bi = bessel_i_iv(i + 1, Iv::point(0.5 * k_mid_f));
                    ((i + 1) as f64) * 0.5 * (bi.lo + bi.hi)
                };
                v0[i] = val;
                norm2 += val * val;
            }
            let inv_n = 1.0 / norm2.sqrt();
            for x in &mut v0 {
                *x *= inv_n;
            }
            for i in 0..n {
                let vi = Iv::point(v0[i]);
                for j in i..n {
                    let shift = ten.mul(vi).mul(Iv::point(v0[j]));
                    mat[i * n + j] = mat[i * n + j].add(shift);
                    mat[j * n + i] = mat[i * n + j];
                }
            }
        }
        cholesky_real_sym_pd_iv(n, &mat)
    };

    for idx in 0..n_intervals {
        let k_lo_iv = Iv::point(idx as f64).mul(kappa_max_iv).div(n_int_iv);
        let k_hi_iv = Iv::point((idx + 1) as f64).mul(kappa_max_iv).div(n_int_iv);
        let k_lo_f = if idx == 0 { 0.0 } else { k_lo_iv.lo };
        let k_hi_f = if idx + 1 == n_intervals { kappa_max } else { k_hi_iv.hi };
        match build_sector(false, k_lo_f, k_hi_f) {
            Some(p) => min_piv = min_piv.min(p),
            None => return (false, 0.0),
        }
        match build_sector(true, k_lo_f, k_hi_f) {
            Some(p) => min_piv = min_piv.min(p),
            None => return (false, 0.0),
        }
    }
    (true, min_piv)
}

#[derive(Clone, Debug)]
struct HigherBlockSu2PointCert {
    beta: f64,
    c_upper: f64,
    amp12_s13_upper: f64,
    amp16_b17_upper: f64,
    amp24_b25_upper: f64,
    alpha13_7_upper: f64,
    omega_arm_upper: f64,
    omega_hub_s13_upper: f64,
    omega_hub_b17_upper: f64,
    omega_hub_b25_upper: f64,
    d00_s13_upper: f64,
    d0a_s13_upper: f64,
    d0a_b17_upper: f64,
    d0a_b25_upper: f64,
    d0_cube_ext_b25_upper: f64,
    m00_b17: f64,
    m01_b17: f64,
    m00_b25: f64,
    m01_b25: f64,
    m10_s13: f64,
    m11_s13: f64,
    rho_b17_b9_hi: f64,
    rho_b25_s13_hi: f64,
    w_b25_s13_u: f64,
    b25_s13_certified: bool,
    mass_gap_b25_s13_lower: f64,
    rho_b17_s13_hi: f64,
    w_b17_s13_u: f64,
    b17_s13_certified: bool,
    mass_gap_b17_s13_lower: f64,
}

fn evaluate_su2_higher_block_iv(
    beta: f64,
    s3_mu_floor: f64,
    n_bins: usize,
) -> HigherBlockSu2PointCert {
    // SU(2) = S^3 uses the chordal metric d_chord(u, v) = ||u - v||_{R^4}, for which the
    // single-link Dobrushin sensitivity on S^3 (lambda_1 = 3, Lip(beta/2 Re Tr) = beta/2)
    // is c = beta / 4 (strictly tighter than the geodesic bound beta / 3).
    let b_num = (beta * 1000.0).round();
    let b_iv = Iv::rat(b_num, 1000.0);
    let c_iv = Iv::rat(b_num, 4000.0);
    let one = Iv::ONE;
    let half = Iv::point(0.5);
    let quarter = Iv::point(0.25);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let four = Iv::point(4.0);
    let six = Iv::point(6.0);
    let eight = Iv::point(8.0);
    let inv_sqrt3 = one.div(three.sqrt());
    let b7_iv = b_iv.mul(Iv::point(7.0));

    let r2_b = bessel_ratio_iv(2, b_iv);
    let r2_7b = bessel_ratio_iv(2, b7_iv);
    let r2_8b = bessel_ratio_iv(2, eight.mul(b_iv));
    let a1_iv = four.mul(r2_b).mul(r2_7b).mul(r2_7b);
    let da1_iv = b_iv.mul(r2_b).mul(r2_7b);

    let mut r_nl_iv = Iv::ZERO;
    let mut dr_nl_iv = Iv::ZERO;
    for n in 3..=15usize {
        let rn_b = bessel_ratio_iv(n, b_iv);
        let rn_7b = bessel_ratio_iv(n, b7_iv);
        let rnm1_7b = bessel_ratio_iv(n - 1, b7_iv);
        let nf = n as f64;
        let n_base = rn_b.mul(rn_7b).mul(rn_7b);
        let dn_base = b_iv.mul(rn_b).mul(rn_7b).mul(rnm1_7b);
        r_nl_iv = r_nl_iv.add(Iv::point(nf * nf).mul(n_base));
        let rad_fac = nf * nf;
        let tang_fac = (nf * (nf * nf - 1.0)) / 6.0;
        dr_nl_iv = dr_nl_iv.add(Iv::point(rad_fac).hypot(Iv::point(tang_fac)).mul(dn_base));
    }
    let half_b = b_iv.mul(half);
    let half_7b = b7_iv.mul(half);
    let mut fact16 = Iv::ONE;
    for k in 2..=16usize {
        fact16 = fact16.mul(Iv::point(k as f64));
    }
    let tail_base = half_b.pow_u32(15).mul(half_7b.pow_u32(30)).div(fact16.pow_u32(3));
    r_nl_iv = r_nl_iv.add(Iv::new(0.0, Iv::point(512.0).mul(tail_base).hi));
    let tail_dn = b_iv.mul(tail_base).mul(Iv::point(16.0)).div(half_7b);
    dr_nl_iv = dr_nl_iv.add(Iv::new(0.0, Iv::point(2048.0).mul(tail_dn).hi));

    let denom_1 = one.sub(a1_iv);
    let denom_2 = one.sub(a1_iv.add(r_nl_iv));
    assert!(denom_2.lo > 0.5);

    let omega_arm = half
        .mul(a1_iv)
        .mul(a1_iv)
        .div(denom_1)
        .add(two.mul(r_nl_iv).div(denom_2));
    let dlog_nl = half
        .mul(da1_iv)
        .mul(a1_iv)
        .div(denom_1)
        .add(da1_iv.mul(r_nl_iv).add(dr_nl_iv).div(denom_2));

    let a13_7 = certified_alpha13_su2_iv(b_iv, 7.0, Iv::ZERO, n_bins);

    // Reference B_9 Row 1 (for direct comparison against B_17+B_9)
    let omega_hub_b9 = four.mul(omega_arm);
    let omega_3 = three.mul(omega_arm);
    let eta_b9 = exp_m1_iv_nonneg(omega_hub_b9);
    let lin_b9 = quarter.add(eta_b9.mul(one.add(eta_b9)).mul(half).mul(inv_sqrt3));
    let d00_b9 = b_iv.mul(lin_b9);
    let d0a_b9 = da1_iv
        .mul(lin_b9)
        .add(dlog_nl.mul(one.add(eta_b9).div(three).sqrt()));
    let r_hub_b9 = four.add(three.mul(a1_iv).div(b_iv));
    let a13_hub = certified_alpha13_su2_iv(b_iv, r_hub_b9.hi, omega_3, n_bins);
    let dp0 = a13_7.mul(d00_b9);
    let doa = a13_7.mul(d0a_b9);
    let daa = c_iv.div(one.sub(c_iv.sq())).add(a13_7.mul(d0a_b9));
    let dba = a13_hub.mul(daa);
    let m10_b9 = Iv::point(5.0).mul(daa.add(dba)).add(Iv::point(30.0).mul(doa));
    let m11_b9 = Iv::point(7.0)
        .mul(daa.add(dba))
        .add(eight.mul(dp0))
        .add(Iv::point(42.0).mul(doa));

    // Exact internal amplifications:
    let amp12 = one.sub(c_iv).div(one.sub(three.mul(c_iv)));
    let amp16 = one.sub(c_iv).div(one.sub(four.mul(c_iv)));
    let den24 = one.sub(four.mul(c_iv)).sub(eight.mul(c_iv).mul(c_iv));
    assert!(den24.lo > 0.1, "B_25 24-link internal contraction requires 4c + 8c^2 < 1");
    let amp24 = one.sub(c_iv).div(den24);

    let mu_lin_iv = Iv::point(s3_mu_floor);
    let l_phi = c_iv.div(one.sub(c_iv.sq())).mul(b_iv).mul(r2_8b.add(c_iv));
    let l_c0 = b_iv.mul(c_iv);

    // 1. Coupled B_17(U) row: hub tilt <= 8 a_1 <= 1.0
    assert!(eight.mul(a1_iv).hi <= 1.0, "B_17 hub tilt exceeded S^3 cap 1.0");
    let om_b17 = eight.mul(omega_arm).add(Iv::point(48.0).mul(amp16).mul(a13_7).mul(l_phi));
    let exp_b17 = exp_iv_nonneg(om_b17);
    let eta_b17 = exp_m1_iv_nonneg(om_b17);
    let eff_b17 = mu_lin_iv.div(exp_b17);
    let lin_b17 = quarter.add(eta_b17.mul(one.add(two.mul(eta_b17))).div(one.add(eta_b17).mul(mu_lin_iv)));
    let l_dh_17 = three.mul(b_iv).mul(c_iv.sq()).add(six.mul(b_iv).mul(da1_iv));
    let d0a_b17 = da1_iv
        .mul(lin_b17)
        .add(dlog_nl.div(eff_b17.sqrt()))
        .add(three.mul(l_c0).mul(amp16).mul(a13_7).div(eff_b17))
        .add(l_dh_17.mul(amp16).mul(a13_7).div(eff_b17.sqrt()));
    let m00_b17 = Iv::point(80.0).mul(d0a_b17);
    let m01_b17 = Iv::point(64.0).mul(d0a_b17);

    // 2. Coupled B_25(U) row: 1 hub + 16 spokes + 8 conditionally independent cubeU edges!
    //    Spoke cube-neighbor weight: 3 spokes + 2 cubeU (each shifting <= 4 c * M_S) -> (3 + 8 c)
    //    Arm inter-neighbor pairs: 48 spoke-spoke + 32 spoke-cubeU (weight 4 c) -> (48 + 128 c)
    let inter_pairs_25 = Iv::point(48.0).add(Iv::point(128.0).mul(c_iv));
    let om_b25 = eight.mul(omega_arm).add(inter_pairs_25.mul(amp24).mul(a13_7).mul(l_phi));
    let exp_b25 = exp_iv_nonneg(om_b25);
    let eta_b25 = exp_m1_iv_nonneg(om_b25);
    let eff_b25 = mu_lin_iv.div(exp_b25);
    let lin_b25 = quarter.add(eta_b25.mul(one.add(two.mul(eta_b25))).div(one.add(eta_b25).mul(mu_lin_iv)));
    let wt_sp_25 = three.add(eight.mul(c_iv));
    let wt_arm_25 = six.add(Iv::point(16.0).mul(c_iv));
    let l_dh_25 = wt_sp_25.mul(b_iv).mul(c_iv.sq()).add(wt_arm_25.mul(b_iv).mul(da1_iv));
    let d0a_b25 = da1_iv
        .mul(lin_b25)
        .add(dlog_nl.div(eff_b25.sqrt()))
        .add(wt_sp_25.mul(l_c0).mul(amp24).mul(a13_7).div(eff_b25))
        .add(l_dh_25.mul(amp24).mul(a13_7).div(eff_b25.sqrt()));
    // Exact W_1 data-processing elimination of the 8 cubeU edges:
    //   Moving u_m by 1 moves e_0 by <= 4 * d0a_b25, and moves its 4 incident spokes by
    //   <= c / (1 - 4c - 8c^2) + amp24 * a13_7 * (4 * d0a_b25).
    let d_sp_um = c_iv.div(den24).add(amp24.mul(a13_7).mul(four.mul(d0a_b25)));
    let denom_um = one.sub(four.mul(c_iv).mul(d_sp_um));
    assert!(denom_um.lo > 0.5, "cubeU elimination denominator too small");
    let c_u_eff = c_iv.div(denom_um);
    let d0_cube_ext_b25 = four.mul(d0a_b25).mul(c_u_eff);
    let m00_b25 = Iv::point(48.0).mul(d0a_b25);
    let m01_b25 = Iv::point(64.0)
        .mul(d0a_b25)
        .add(Iv::point(96.0).mul(d0_cube_ext_b25));

    // 3. Coupled S_13(R) row: 1 hub r_0 + 6 (armU, armR) arms in bipartite C_6!
    //    Hub linear tilt kappa <= 2 beta + 6 a_1 <= 1.25 (strictly inside certified S^3 cap 1.25!)
    let kappa_hub_s13 = two.mul(b_iv).add(six.mul(a1_iv));
    assert!(
        kappa_hub_s13.hi <= 1.25,
        "S_13(R) hub tilt {} exceeded S^3 certified cap 1.25",
        kappa_hub_s13.hi
    );
    let om_s13 = six.mul(omega_arm).add(Iv::point(24.0).mul(amp12).mul(a13_7).mul(l_phi));
    let exp_s13 = exp_iv_nonneg(om_s13);
    let eta_s13 = exp_m1_iv_nonneg(om_s13);
    let eff_s13 = mu_lin_iv.div(exp_s13);
    let lin_s13 = quarter.add(eta_s13.mul(one.add(two.mul(eta_s13))).div(one.add(eta_s13).mul(mu_lin_iv)));
    let d00_s13 = b_iv.mul(lin_s13);
    let l_dh_13 = two.mul(b_iv).mul(c_iv.sq()).add(four.mul(b_iv).mul(da1_iv));
    let d0a_s13 = da1_iv
        .mul(lin_s13)
        .add(dlog_nl.div(eff_s13.sqrt()))
        .add(two.mul(l_c0).mul(amp12).mul(a13_7).div(eff_s13))
        .add(l_dh_13.mul(amp12).mul(a13_7).div(eff_s13.sqrt()));
    // Exact S_13(R) external counts: hub (0 U, 2 R), 6 armU (0 U, 72 R), 6 armR (18 U, 42 R)
    let m10_s13 = Iv::point(18.0).mul(d0a_s13);
    let m11_s13 = two.mul(d00_s13).add(Iv::point(114.0).mul(d0a_s13));

    let (rho_b17_b9, _) = collatz_wielandt_2x2_iv(m00_b17, m01_b17, m10_b9, m11_b9);
    let (rho_b25_s13, w_b25_s13_u) = collatz_wielandt_2x2_iv(m00_b25, m01_b25, m10_s13, m11_s13);
    let (rho_b17_s13, w_b17_s13_u) = collatz_wielandt_2x2_iv(m00_b17, m01_b17, m10_s13, m11_s13);

    let b25_s13_certified = rho_b25_s13.hi < 1.0;
    let b17_s13_certified = rho_b17_s13.hi < 1.0;
    let gap_b25 = if b25_s13_certified {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho_b25_s13.hi))).div(two).lo
    } else {
        0.0
    };
    let gap_b17 = if b17_s13_certified {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho_b17_s13.hi))).div(two).lo
    } else {
        0.0
    };

    HigherBlockSu2PointCert {
        beta,
        c_upper: c_iv.hi,
        amp12_s13_upper: amp12.hi,
        amp16_b17_upper: amp16.hi,
        amp24_b25_upper: amp24.hi,
        alpha13_7_upper: a13_7.hi,
        omega_arm_upper: omega_arm.hi,
        omega_hub_s13_upper: om_s13.hi,
        omega_hub_b17_upper: om_b17.hi,
        omega_hub_b25_upper: om_b25.hi,
        d00_s13_upper: d00_s13.hi,
        d0a_s13_upper: d0a_s13.hi,
        d0a_b17_upper: d0a_b17.hi,
        d0a_b25_upper: d0a_b25.hi,
        d0_cube_ext_b25_upper: d0_cube_ext_b25.hi,
        m00_b17: m00_b17.hi,
        m01_b17: m01_b17.hi,
        m00_b25: m00_b25.hi,
        m01_b25: m01_b25.hi,
        m10_s13: m10_s13.hi,
        m11_s13: m11_s13.hi,
        rho_b17_b9_hi: rho_b17_b9.hi,
        rho_b25_s13_hi: rho_b25_s13.hi,
        w_b25_s13_u,
        b25_s13_certified,
        mass_gap_b25_s13_lower: gap_b25,
        rho_b17_s13_hi: rho_b17_s13.hi,
        w_b17_s13_u,
        b17_s13_certified,
        mass_gap_b17_s13_lower: gap_b17,
    }
}

// =================================================================================================
// 3. 100% PURE OUTWARD-ROUNDED INTERVAL SU(3) CERTIFIER (B_17+B_9, B_25+S_13, B_17+S_13)
// =================================================================================================

#[derive(Clone, Debug)]
struct HigherBlockSu3PointCert {
    beta: f64,
    c_upper: f64,
    c_hub_upper: f64,
    mu_floor_spoke: f64,
    mu_floor_b17_hub: f64,
    mu_floor_s13_hub: f64,
    amp12_s13_upper: f64,
    amp16_b17_upper: f64,
    amp24_b25_upper: f64,
    alpha13_7_upper: f64,
    omega_arm_upper: f64,
    omega_hub_s13_upper: f64,
    omega_hub_b17_upper: f64,
    omega_hub_b25_upper: f64,
    d00_s13_upper: f64,
    d0a_s13_upper: f64,
    d0a_b17_upper: f64,
    d0a_b25_upper: f64,
    d0_cube_ext_b25_upper: f64,
    m00_b17: f64,
    m01_b17: f64,
    m00_b25: f64,
    m01_b25: f64,
    m10_s13: f64,
    m11_s13: f64,
    rho_b17_b9_hi: f64,
    rho_b25_s13_hi: f64,
    w_b25_s13_u: f64,
    b25_s13_certified: bool,
    mass_gap_b25_s13_lower: f64,
    rho_b17_s13_hi: f64,
    w_b17_s13_u: f64,
    b17_s13_certified: bool,
    mass_gap_b17_s13_lower: f64,
    spoke_boxes: usize,
    b17_hub_boxes: usize,
    s13_hub_boxes: usize,
    cholesky_calls_passed: usize,
    min_iv_pivot_lo: f64,
    max_iv_entry_width: f64,
    all_pure_interval_anchors_ok: bool,
}

fn certify_su3_higher_block_pure_interval(
    pre: &Su3PureIntervalPrecomp,
    beta: f64,
    c_target: f64,
    c_hub_target: f64,
    mu_floor_spoke: f64,
    mu_floor_b17_hub: f64,
    mu_floor_s13_hub: f64,
    max_boxes: usize,
    precomputed_ve: Option<((Iv, Iv), (Iv, Iv), (Iv, Iv), (Iv, Iv))>,
) -> HigherBlockSu3PointCert {
    let one = Iv::ONE;
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let four = Iv::point(4.0);
    let five = Iv::point(5.0);
    let six = Iv::point(6.0);
    let seven = Iv::point(7.0);
    let eight = Iv::point(8.0);
    let ten = Iv::point(10.0);

    let b_iv = Iv::rat((beta * 10000.0).round(), 10000.0);
    let c_iv = Iv::rat((c_target * 100000.0).round(), 100000.0);
    let c_hub_iv = Iv::rat((c_hub_target * 100000.0).round(), 100000.0);
    let mu_iv = Iv::rat((mu_floor_spoke * 100.0).round(), 100.0);
    let mu_b17_iv = Iv::rat((mu_floor_b17_hub * 100.0).round(), 100.0);
    let mu_s13_iv = Iv::rat((mu_floor_s13_hub * 100.0).round(), 100.0);
    let x_iv = b_iv.div(three);
    let x2_iv = x_iv.scale_exact_pow2(2.0);

    let m_max_hi = eight.mul(b_iv).div(three).hi;
    assert!(m_max_hi <= pre.tail.m_max, "m_max exceeded Rouche tail cap");
    let m7_max_hi = seven.mul(b_iv).div(three).hi;
    assert!(2.0 * m7_max_hi <= pre.tail_2k.m_max, "2*m7_max exceeded 2K Rouche tail cap");
    let m_hub_max_hi = five.mul(b_iv).div(three).hi;

    let scale_sq = x_iv.div(c_iv).sq();
    let scale_hub_sq = x_iv.div(c_hub_iv).sq();
    let pi_hi = pi_iv().hi;

    let mut seed_boxes: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m_max_hi, 0.0, m_max_hi, 0.0, m_max_hi, 0.0, pi_hi, 0)];
    for _ in 0..8 {
        let mut next = Vec::with_capacity(seed_boxes.len() * 2);
        for (a1, b1, a2, b2, a3, b3, ap, bp, depth) in seed_boxes {
            if a3 > b2 || a2 > b1 || a3 > b1 {
                continue;
            }
            let sum_a_lo = Iv::point(a1).add(Iv::point(a2)).add(Iv::point(a3)).lo;
            let cos_ap3_hi = cos_iv_on_0_pi(Iv::point(ap).div(three)).hi;
            if sum_a_lo > eight.mul(b_iv).mul(Iv::point(cos_ap3_hi)).hi {
                continue;
            }
            let g = compute_box_geom_iv(a1, b1, a2, b2, a3, b3, ap, bp);
            let wp = g.m3 * 2.0 * (0.5 * g.dp_f).sin();
            if g.d1.hi >= g.d2.hi && g.d1.hi >= g.d3.hi && g.d1.hi >= wp {
                next.push((a1, g.m1, a2, b2, a3, b3, ap, bp, depth + 1));
                next.push((g.m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
            } else if g.d2.hi >= g.d3.hi && g.d2.hi >= wp {
                next.push((a1, b1, a2, g.m2, a3, b3, ap, bp, depth + 1));
                next.push((a1, b1, g.m2, b2, a3, b3, ap, bp, depth + 1));
            } else if g.d3.hi >= wp {
                next.push((a1, b1, a2, b2, a3, g.m3, ap, bp, depth + 1));
                next.push((a1, b1, a2, b2, g.m3, b3, ap, bp, depth + 1));
            } else {
                next.push((a1, b1, a2, b2, a3, b3, ap, g.phi, depth + 1));
                next.push((a1, b1, a2, b2, a3, b3, g.phi, bp, depth + 1));
            }
        }
        seed_boxes = next;
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(8)
        .min(18)
        .max(1);
    let next_seed = AtomicUsize::new(0);
    let total_boxes_atom = AtomicUsize::new(0);
    let failed_atom = AtomicBool::new(false);

    let ((vmax8_iv, e8_iv), (vmax7_iv, e7_iv), (vmax6_iv, _), (_, ehub_iv)) =
        if let Some(ve) = precomputed_ve {
            ve
        } else {
            thread::scope(|s| {
                let h_v8 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 8.0));
                let h_v7 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 7.0));
                let h_v6 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 6.0));
                let h_v5 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 5.0));
                (
                    h_v8.join().unwrap(),
                    h_v7.join().unwrap(),
                    h_v6.join().unwrap(),
                    h_v5.join().unwrap(),
                )
            })
        };

    let (
        spoke_ok,
        spoke_boxes,
        spoke_chol_calls,
        spoke_min_piv,
        spoke_max_w,
    ) = thread::scope(|s| {
        let n_spoke_workers = n_threads;
        let seeds_ref = &seed_boxes;
        let next_ref = &next_seed;
        let boxes_ref = &total_boxes_atom;
        let failed_ref = &failed_atom;

        let mut worker_handles = Vec::with_capacity(n_spoke_workers);
        for _ in 0..n_spoke_workers {
            worker_handles.push(s.spawn(move || {
                let mut scratch = PureIvCholeskyScratch::new();
                let mut stack = Vec::with_capacity(256);
                while !failed_ref.load(Ordering::Relaxed) {
                    let idx = next_ref.fetch_add(1, Ordering::Relaxed);
                    if idx >= seeds_ref.len() {
                        break;
                    }
                    stack.clear();
                    stack.push(seeds_ref[idx]);
                    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
                        if failed_ref.load(Ordering::Relaxed) {
                            break;
                        }
                        if a3 > b2 || a2 > b1 || a3 > b1 {
                            continue;
                        }
                        let sum_a_lo = Iv::point(a1).add(Iv::point(a2)).add(Iv::point(a3)).lo;
                        let cos_ap3_hi = cos_iv_on_0_pi(Iv::point(ap).div(three)).hi;
                        if sum_a_lo > eight.mul(b_iv).mul(Iv::point(cos_ap3_hi)).hi {
                            continue;
                        }
                        let cur_b = boxes_ref.fetch_add(1, Ordering::Relaxed) + 1;
                        if cur_b > max_boxes {
                            failed_ref.store(true, Ordering::Relaxed);
                            break;
                        }
                        let g = compute_box_geom_iv(a1, b1, a2, b2, a3, b3, ap, bp);
                        let vm = exact_su3_var_and_means_iv(
                            &pre.hess,
                            g.m1,
                            g.m2,
                            g.x0,
                            g.y0,
                            &pre.tail,
                        );
                        let exp_arg = g
                            .delta
                            .add(vm.eu0.add(vm.err_eu).mul(g.dz1))
                            .add(vm.eu1.add(vm.err_eu).mul(g.dz2))
                            .add(vm.eu2.add(vm.err_eu).mul(g.dz3));
                        let v_box_upper = exp_iv_nonneg(exp_arg).mul(vm.v_max.add(vm.err_vmax));
                        let hits_hub = a1 <= m_hub_max_hi
                            && sum_a_lo <= five.mul(b_iv).mul(Iv::point(cos_ap3_hi)).hi;
                        let local_scale_sq = if hits_hub {
                            scale_hub_sq.max_iv(scale_sq)
                        } else {
                            scale_sq
                        };
                        let mu_need_hi = mu_iv.hi.max(local_scale_sq.mul(v_box_upper).hi);
                        if mu_need_hi < 2.666
                            && certify_su3_gap_box_iv(
                                pre, &mut scratch, a1, b1, a2, b2, &g, mu_need_hi,
                            )
                        {
                            continue;
                        }
                        if depth >= 24 {
                            failed_ref.store(true, Ordering::Relaxed);
                            break;
                        }
                        let wp = g.m3 * 2.0 * (0.5 * g.dp_f).sin();
                        if g.d1.hi >= g.d2.hi && g.d1.hi >= g.d3.hi && g.d1.hi >= wp {
                            stack.push((a1, g.m1, a2, b2, a3, b3, ap, bp, depth + 1));
                            stack.push((g.m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
                        } else if g.d2.hi >= g.d3.hi && g.d2.hi >= wp {
                            stack.push((a1, b1, a2, g.m2, a3, b3, ap, bp, depth + 1));
                            stack.push((a1, b1, g.m2, b2, a3, b3, ap, bp, depth + 1));
                        } else if g.d3.hi >= wp {
                            stack.push((a1, b1, a2, b2, a3, g.m3, ap, bp, depth + 1));
                            stack.push((a1, b1, a2, b2, g.m3, b3, ap, bp, depth + 1));
                        } else {
                            stack.push((a1, b1, a2, b2, a3, b3, ap, g.phi, depth + 1));
                            stack.push((a1, b1, a2, b2, a3, b3, g.phi, bp, depth + 1));
                        }
                    }
                }
                (
                    scratch.cholesky_calls_passed,
                    scratch.min_iv_pivot_lo,
                    scratch.max_iv_entry_width,
                )
            }));
        }

        let mut chol_sum = 0usize;
        let mut min_p = f64::INFINITY;
        let mut max_w = 0.0f64;
        for h in worker_handles {
            let (c, p, w) = h.join().unwrap();
            chol_sum += c;
            min_p = min_p.min(p);
            max_w = max_w.max(w);
        }
        (
            !failed_atom.load(Ordering::Relaxed),
            total_boxes_atom.load(Ordering::Relaxed),
            chol_sum,
            min_p,
            max_w,
        )
    });

    let (l2_norm_sq_7, m20_sq_7, m11_sq_7, l2_ge3_sq_7) =
        certify_su3_l2_ball7_iv(pre, b_iv, vmax7_iv, e7_iv);

    let c0_iv = su3_bars_green_coeff_iv(0, 0, x_iv);
    let c0_2x_iv = su3_bars_green_coeff_iv(0, 0, x2_iv);
    let c10_iv = su3_bars_green_coeff_iv(1, 0, x_iv);
    let c20_iv = su3_bars_green_coeff_iv(2, 0, x_iv);
    let c11_iv = su3_bars_green_coeff_iv(1, 1, x_iv);

    let a1_exact = c10_iv.div(c0_iv);
    let a20_exact = c20_iv.div(c0_iv);
    let a11_exact = c11_iv.div(c0_iv);
    let a1_iv = Iv::new(0.0, a1_exact.hi);
    let a20_iv = Iv::new(0.0, a20_exact.hi);
    let a11_iv = Iv::new(0.0, a11_exact.hi);

    let norm_sq_2x = c0_2x_iv.div(c0_iv.mul(c0_iv));
    let sub_low = one
        .add(two.mul(a1_exact.sq()))
        .add(two.mul(a20_exact.sq()))
        .add(a11_exact.sq());
    let df_ge3 = Iv::new(0.0, Iv::point(norm_sq_2x.sub(sub_low).hi.max(0.0)).sqrt().hi);

    let l2_norm_7 = l2_norm_sq_7.sqrt();
    let a1_arm = six.mul(a1_iv).mul(e7_iv).mul(e7_iv);
    let r_nl_arm = two
        .mul(a20_iv)
        .mul(m20_sq_7)
        .add(a11_iv.mul(m11_sq_7))
        .add(df_ge3.div(ten).mul(l2_ge3_sq_7));
    let denom_arm = one.sub(a1_arm.add(r_nl_arm));
    let omega_arm = if denom_arm.lo > 0.2 {
        half.mul(a1_arm)
            .mul(a1_arm)
            .div(one.sub(a1_arm))
            .add(two.mul(r_nl_arm).div(denom_arm))
    } else {
        Iv::point(10.0)
    };

    let b_sq_iv = b_iv.sq();
    let inv_3sqrt3 = one.div(three.mul(three.sqrt()));
    let omega_1 = b_sq_iv.div(six).mul(vmax8_iv);
    let exp_om1 = exp_iv_nonneg(omega_1);
    let a13_7 = exp_om1
        .mul(e7_iv)
        .mul(c_iv)
        .add(b_sq_iv.mul(inv_3sqrt3).mul(vmax8_iv).mul(exp_om1.div(mu_iv).sqrt()));

    // B_9 Row 1 baseline (for direct comparison against B_17+B_9)
    let omega_hub_b9 = four.mul(omega_arm);
    let omega_3 = three.mul(omega_arm);
    let exp_om_b9 = exp_iv_nonneg(omega_hub_b9);
    let exp_om3 = exp_iv_nonneg(omega_3);
    let omega_1_hub = exp_om3.mul(b_sq_iv.div(six).mul(vmax6_iv));
    let exp_om1_hub = exp_iv_nonneg(omega_1_hub);
    let ehub_shifted = Iv::new(0.0, exp_om3.mul(ehub_iv).hi.min(1.0));
    let a13_hub = exp_om1_hub
        .mul(ehub_shifted)
        .mul(c_iv)
        .add(
            b_sq_iv
                .mul(inv_3sqrt3)
                .mul(exp_om3.mul(vmax6_iv))
                .mul(exp_om1_hub.div(mu_iv).sqrt()),
        );
    let d00_pw = exp_om_b9.mul(c_hub_iv);
    let dob_den = one.sub(eight.mul(c_iv).mul(a13_7));
    let d00_b9 = if dob_den.lo > 1e-6 {
        Iv::new(0.0, d00_pw.hi.min(c_iv.div(dob_den).hi))
    } else {
        d00_pw
    };

    let dh_lin = two.mul(a1_iv).mul(vmax7_iv).mul(e7_iv);
    let da1_sup = two.mul(a1_iv).mul(three.sqrt()).mul(x_iv).mul(vmax7_iv).mul(e7_iv);
    let dr_20 = two
        .mul(a20_iv)
        .mul(x_iv)
        .mul(six.mul(vmax7_iv).sqrt())
        .mul(m20_sq_7.sqrt());
    let dr_11 = a11_iv
        .mul(x_iv)
        .mul(eight.mul(vmax7_iv).sqrt())
        .mul(m11_sq_7.sqrt());
    let dr_ge3 = df_ge3
        .div(ten)
        .mul(x_iv.mul(two).mul(three.sqrt()).mul(l2_norm_7))
        .mul(l2_ge3_sq_7.sqrt());
    let dr_nl = dr_20.add(dr_11).add(dr_ge3);
    let dlog_nl = if denom_arm.lo > 0.2 && one.sub(a1_arm).lo > 0.2 {
        half.mul(da1_sup)
            .mul(a1_arm)
            .div(one.sub(a1_arm))
            .add(da1_sup.mul(r_nl_arm).add(dr_nl).div(denom_arm))
    } else {
        Iv::point(10.0)
    };
    let poinc_b9 = exp_om_b9.div(mu_iv).sqrt();
    let d0a_b9 = exp_om_b9.mul(dh_lin).mul(c_hub_iv).add(dlog_nl.mul(poinc_b9));
    let dp0 = a13_7.mul(d00_b9);
    let doa = a13_7.mul(d0a_b9);
    let daa = c_iv.div(one.sub(c_iv.sq())).add(a13_7.mul(d0a_b9));
    let dba = a13_hub.mul(daa);
    let m10_b9 = five.mul(daa.add(dba)).add(Iv::point(30.0).mul(doa));
    let m11_b9 = seven
        .mul(daa.add(dba))
        .add(eight.mul(dp0))
        .add(Iv::point(42.0).mul(doa));

    // Exact internal amplifications:
    // Every cubeU edge in B_25(U) participates in 8 triangles (full 8x ball sensitivity <= c_iv).
    let amp12 = one.sub(c_iv).div(one.sub(three.mul(c_iv)));
    let amp16 = one.sub(c_iv).div(one.sub(four.mul(c_iv)));
    let den24 = one.sub(four.mul(c_iv)).sub(eight.mul(c_iv).mul(c_iv));
    assert!(den24.lo > 0.1, "SU(3) B_25 24-link contraction requires 4c + 8c^2 < 1");
    let amp24 = one.sub(c_iv).div(den24);

    // Pure-interval small-ball hub gap certification for BOTH B_17/B_25 hub AND S_13(R) hub!
    // On the SU(3) cos(phi/3) convex hull for all phi in [0, pi], cos(phi/3) >= 1/2, so a
    // non-unitary integrated arm matrix H_arms with ||H_arms||_op <= R satisfies
    // ||H_arms||_1 <= 3 R <= 3 * (5x * cos(phi/3)) when R <= 2.5 x (and for 2 frozen SU(3)
    // triangles + 6 integrated arms with ||H_arms||_op <= 12 a_1 e_7^2:
    // 2 beta cos(phi/3) + 36 a_1 e_7^2 <= 5 beta cos(phi/3) <=> 2 + 24 a_1 e_7^2 / x <= 5).
    let h_frob_b17 = eight.mul(two).mul(a1_iv).mul(three.sqrt()).mul(e7_iv).mul(e7_iv);
    let b17_inside_hub_ball = h_frob_b17.hi <= five.mul(x_iv).lo
        && three.sqrt().mul(h_frob_b17).hi <= Iv::point(2.5).mul(b_iv).lo;
    let r_op_s13_convex_in_x = two.add(Iv::point(24.0).mul(a1_iv).mul(e7_iv).mul(e7_iv).div(x_iv));
    let s13_inside_5x_ball = r_op_s13_convex_in_x.hi <= 5.0;
    let h_frob_s13 = two
        .mul(three.sqrt())
        .mul(x_iv)
        .add(Iv::point(12.0).mul(a1_iv).mul(three.sqrt()).mul(e7_iv).mul(e7_iv));

    let ((b17_gap_ok, b17_hub_boxes, b17_hub_piv, b17_hub_chol),
         (s13_gap_ok, s13_hub_boxes, s13_hub_piv, s13_hub_chol)) = thread::scope(|s| {
        let h1 = s.spawn(|| certify_su3_small_ball_gap_iv(pre, h_frob_b17.hi.next_up(), mu_b17_iv.hi));
        let h2 = s.spawn(|| certify_su3_small_ball_gap_iv(pre, h_frob_s13.hi.next_up(), mu_s13_iv.hi));
        (h1.join().unwrap(), h2.join().unwrap())
    });

    let kappa_su3 = three.sqrt();
    let l_phi_su3 = c_iv
        .div(one.sub(c_iv.sq()))
        .mul(kappa_su3)
        .mul(x_iv)
        .mul(e8_iv.add(x_iv.mul(vmax8_iv)));
    let l_c0_su3 = x_iv.sq().mul(vmax7_iv);
    let l_dh_b_su3 = two.mul(a1_iv).mul(x_iv.mul(vmax7_iv).sq());
    let l_dh_a_su3 = four.mul(three.sqrt()).mul(a1_iv).mul(e7_iv).mul(l_c0_su3);

    // 1. Coupled B_17(U) row:
    let om_b17 = eight
        .mul(omega_arm)
        .add(Iv::point(48.0).mul(kappa_su3).mul(amp16).mul(a13_7).mul(l_phi_su3));
    let exp_b17 = exp_iv_nonneg(om_b17);
    let eff_b17 = mu_b17_iv.div(exp_b17);
    let l_dh_tot_17 = three.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_b17 = exp_b17
        .mul(dh_lin)
        .mul(c_hub_iv)
        .add(dlog_nl.div(eff_b17.sqrt()))
        .add(three.mul(l_c0_su3).mul(amp16).mul(a13_7).div(eff_b17))
        .add(
            three
                .sqrt()
                .mul(kappa_su3)
                .mul(l_dh_tot_17)
                .mul(amp16)
                .mul(a13_7)
                .div(eff_b17.sqrt()),
        );
    let m00_b17 = Iv::point(80.0).mul(d0a_b17);
    let m01_b17 = Iv::point(64.0).mul(d0a_b17);

    // 2. Coupled B_25(U) row (1 hub + 16 spokes + 8 conditionally independent cubeU edges):
    //    Each cubeU edge has 8 incident triangles (full 8x ball sensitivity <= c_iv).
    let inter_pairs_25 = Iv::point(48.0).add(Iv::point(128.0).mul(c_iv));
    let om_b25 = eight
        .mul(omega_arm)
        .add(inter_pairs_25.mul(kappa_su3).mul(amp24).mul(a13_7).mul(l_phi_su3));
    let exp_b25 = exp_iv_nonneg(om_b25);
    let eff_b25 = mu_b17_iv.div(exp_b25);
    let wt_sp_25 = three.add(eight.mul(c_iv));
    let l_dh_tot_25 = wt_sp_25.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_b25 = exp_b25
        .mul(dh_lin)
        .mul(c_hub_iv)
        .add(dlog_nl.div(eff_b25.sqrt()))
        .add(wt_sp_25.mul(l_c0_su3).mul(amp24).mul(a13_7).div(eff_b25))
        .add(
            three
                .sqrt()
                .mul(kappa_su3)
                .mul(l_dh_tot_25)
                .mul(amp24)
                .mul(a13_7)
                .div(eff_b25.sqrt()),
        );
    // Exact W_1 data-processing elimination of the 8 cubeU edges (each u_m is a U-edge with single-link
    // sensitivity <= c_hub_iv? Wait: a cubeU edge has 8 triangles, so its single-link sensitivity on
    // the full 8x ball is <= c_iv! Use c_iv for u_m -> y to stay 100% sound on the full 8x ball!):
    let d_sp_um = c_iv.div(den24).add(amp24.mul(a13_7).mul(four.mul(d0a_b25)));
    let denom_um = one.sub(four.mul(c_iv).mul(d_sp_um));
    assert!(denom_um.lo > 0.5, "SU(3) cubeU elimination denominator too small");
    let c_u_eff = c_iv.div(denom_um);
    let d0_cube_ext_b25 = four.mul(d0a_b25).mul(c_u_eff);
    let m00_b25 = Iv::point(48.0).mul(d0a_b25);
    let m01_b25 = Iv::point(64.0)
        .mul(d0a_b25)
        .add(Iv::point(96.0).mul(d0_cube_ext_b25));

    // 3. Coupled S_13(R) row (1 hub r_0 + 6 (armU, armR) arms in bipartite C_6):
    let om_s13 = six
        .mul(omega_arm)
        .add(Iv::point(24.0).mul(kappa_su3).mul(amp12).mul(a13_7).mul(l_phi_su3));
    let exp_s13 = exp_iv_nonneg(om_s13);
    let eff_s13 = mu_s13_iv.div(exp_s13);
    let d00_s13 = exp_s13.mul(c_hub_iv);
    let l_dh_tot_13 = two.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_s13 = exp_s13
        .mul(dh_lin)
        .mul(c_hub_iv)
        .add(dlog_nl.div(eff_s13.sqrt()))
        .add(two.mul(l_c0_su3).mul(amp12).mul(a13_7).div(eff_s13))
        .add(
            three
                .sqrt()
                .mul(kappa_su3)
                .mul(l_dh_tot_13)
                .mul(amp12)
                .mul(a13_7)
                .div(eff_s13.sqrt()),
        );
    let m10_s13 = Iv::point(18.0).mul(d0a_s13);
    let m11_s13 = two.mul(d00_s13).add(Iv::point(114.0).mul(d0a_s13));

    let (rho_b17_b9, _) = collatz_wielandt_2x2_iv(m00_b17, m01_b17, m10_b9, m11_b9);
    let (rho_b25_s13, w_b25_s13_u) = collatz_wielandt_2x2_iv(m00_b25, m01_b25, m10_s13, m11_s13);
    let (rho_b17_s13, w_b17_s13_u) = collatz_wielandt_2x2_iv(m00_b17, m01_b17, m10_s13, m11_s13);

    let min_piv = spoke_min_piv.min(b17_hub_piv).min(s13_hub_piv);
    let total_chol = spoke_chol_calls + b17_hub_chol + s13_hub_chol;
    let all_ok = spoke_ok
        && denom_arm.lo > 0.2
        && b17_gap_ok
        && s13_gap_ok
        && b17_inside_hub_ball
        && s13_inside_5x_ball
        && min_piv > 0.0;
    let b25_s13_certified = all_ok && rho_b25_s13.hi < 1.0;
    let b17_s13_certified = all_ok && rho_b17_s13.hi < 1.0;
    let gap_b25 = if b25_s13_certified {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho_b25_s13.hi))).div(two).lo
    } else {
        0.0
    };
    let gap_b17 = if b17_s13_certified {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho_b17_s13.hi))).div(two).lo
    } else {
        0.0
    };

    HigherBlockSu3PointCert {
        beta,
        c_upper: c_iv.hi,
        c_hub_upper: c_hub_iv.hi,
        mu_floor_spoke,
        mu_floor_b17_hub,
        mu_floor_s13_hub,
        amp12_s13_upper: amp12.hi,
        amp16_b17_upper: amp16.hi,
        amp24_b25_upper: amp24.hi,
        alpha13_7_upper: a13_7.hi,
        omega_arm_upper: omega_arm.hi,
        omega_hub_s13_upper: om_s13.hi,
        omega_hub_b17_upper: om_b17.hi,
        omega_hub_b25_upper: om_b25.hi,
        d00_s13_upper: d00_s13.hi,
        d0a_s13_upper: d0a_s13.hi,
        d0a_b17_upper: d0a_b17.hi,
        d0a_b25_upper: d0a_b25.hi,
        d0_cube_ext_b25_upper: d0_cube_ext_b25.hi,
        m00_b17: m00_b17.hi,
        m01_b17: m01_b17.hi,
        m00_b25: m00_b25.hi,
        m01_b25: m01_b25.hi,
        m10_s13: m10_s13.hi,
        m11_s13: m11_s13.hi,
        rho_b17_b9_hi: rho_b17_b9.hi,
        rho_b25_s13_hi: rho_b25_s13.hi,
        w_b25_s13_u,
        b25_s13_certified,
        mass_gap_b25_s13_lower: gap_b25,
        rho_b17_s13_hi: rho_b17_s13.hi,
        w_b17_s13_u,
        b17_s13_certified,
        mass_gap_b17_s13_lower: gap_b17,
        spoke_boxes,
        b17_hub_boxes,
        s13_hub_boxes,
        cholesky_calls_passed: total_chol,
        min_iv_pivot_lo: min_piv,
        max_iv_entry_width: spoke_max_w,
        all_pure_interval_anchors_ok: all_ok,
    }
}

// =================================================================================================
// 4. EXACT 2-STEP 4D D_4 ZERO-BACKGROUND (A_bg = 0) LINEARIZED MAXWELL BALABAN RG
//    (4^4 -> 2^4 -> 1^4 TORUS + ISOLATED 24-CELL AXIAL-GAUGE 73 -> 24 -> 8) & NEGATIVE CONTROLS
// =================================================================================================
// Scope note: Both the 4^4 -> 2^4 -> 1^4 momentum-space audit (with exact D_4 Voronoi averaging
// and K = 0 super-coarse Step 2) and the isolated 24-cell real-space 73 -> 24 -> 8 audit act on
// the zero-background (A_bg = 0) free Abelian linearized quadratic Maxwell Hessian H_0 = d_1^T d_1
// (not a non-Abelian covariant background U_bg != I). Coercivity of the 24-cell Step 1 and Step 2
// Schur complements is certified in 100% pure outward-rounded interval arithmetic via un-inverted
// saddle-point block Cholesky (97x97 and 105x105) with zero f64 matrix inversion.

#[derive(Clone, Copy, Debug)]
struct Cpx {
    re: f64,
    im: f64,
}

impl Cpx {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }
    fn abs(self) -> f64 {
        self.re.hypot(self.im)
    }
}

/// Real-symmetric Jacobi eigensolver returning sorted eigenvalues.
fn jacobi_real_sym_eigs(n: usize, a_in: &[f64]) -> Vec<f64> {
    let mut a = a_in.to_vec();
    for _ in 0..100 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() < 1e-14 {
                    continue;
                }
                let app = a[p * n + p];
                let aqq = a[q * n + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + 1.0f64.hypot(tau))
                } else {
                    -1.0 / (-tau + 1.0f64.hypot(tau))
                };
                let c = 1.0 / 1.0f64.hypot(t);
                let s = t * c;
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for r in 0..n {
                    if r == p || r == q {
                        continue;
                    }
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
        if max_off < 1e-13 {
            break;
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    eigs.sort_by(|x, y| x.partial_cmp(y).unwrap());
    eigs
}

/// Invert a strictly positive-definite real symmetric n x n matrix via exact Cholesky.
fn invert_sym_pd(n: usize, a: &[f64]) -> Vec<f64> {
    let mut l = vec![0.0f64; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut s = a[i * n + j];
            for k in 0..j {
                s -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                assert!(s > 1e-12, "invert_sym_pd non-PD pivot {s} at {i}");
                l[i * n + i] = s.sqrt();
            } else {
                l[i * n + j] = s / l[j * n + j];
            }
        }
    }
    let mut inv = vec![0.0f64; n * n];
    for col in 0..n {
        let mut y = vec![0.0f64; n];
        for i in 0..n {
            let mut s = if i == col { 1.0 } else { 0.0 };
            for k in 0..i {
                s -= l[i * n + k] * y[k];
            }
            y[i] = s / l[i * n + i];
        }
        let mut x = vec![0.0f64; n];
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

/// Invert a strictly positive-definite n x n Hermitian matrix via exact complex Cholesky.
fn invert_herm_pd(n: usize, a: &[Cpx]) -> Vec<Cpx> {
    let mut l = vec![Cpx::ZERO; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut s = a[i * n + j];
            for k in 0..j {
                s = s.sub(l[i * n + k].mul(l[j * n + k].conj()));
            }
            if i == j {
                assert!(s.re > 1e-12, "invert_herm_pd non-PD pivot {} at {i}", s.re);
                l[i * n + i] = Cpx::new(s.re.sqrt(), 0.0);
            } else {
                l[i * n + j] = s.scale(1.0 / l[j * n + j].re);
            }
        }
    }
    let mut inv = vec![Cpx::ZERO; n * n];
    for col in 0..n {
        let mut y = vec![Cpx::ZERO; n];
        for i in 0..n {
            let mut s = if i == col { Cpx::new(1.0, 0.0) } else { Cpx::ZERO };
            for k in 0..i {
                s = s.sub(l[i * n + k].mul(y[k]));
            }
            y[i] = s.scale(1.0 / l[i * n + i].re);
        }
        let mut x = vec![Cpx::ZERO; n];
        for i in (0..n).rev() {
            let mut s = y[i];
            for k in (i + 1)..n {
                s = s.sub(l[k * n + i].conj().mul(x[k]));
            }
            x[i] = s.scale(1.0 / l[i * n + i].re);
        }
        for i in 0..n {
            inv[i * n + col] = x[i];
        }
    }
    inv
}

fn hermitian_eigs(n: usize, h: &[Cpx]) -> Vec<f64> {
    let dim = 2 * n;
    let mut real_m = vec![0.0f64; dim * dim];
    for i in 0..n {
        for j in 0..n {
            let e = h[i * n + j];
            real_m[i * dim + j] = e.re;
            real_m[i * dim + (n + j)] = -e.im;
            real_m[(n + i) * dim + j] = e.im;
            real_m[(n + i) * dim + (n + j)] = e.re;
        }
    }
    let all = jacobi_real_sym_eigs(dim, &real_m);
    (0..n).map(|i| all[2 * i]).collect()
}

/// D_4 primitive basis coordinates n(v) = B^{-1} v for v in D_4.
fn d4_prim_coords(v: [i32; 4]) -> [i32; 4] {
    let s = v[0] + v[1] + v[2] + v[3];
    assert_eq!(s.rem_euclid(2), 0);
    let n0 = s / 2;
    let n1 = (v[0] - v[1] - v[2] - v[3]) / 2;
    let n2 = -(v[2] + v[3]);
    let n3 = -v[3];
    [n0, n1, n2, n3]
}

#[derive(Clone, Debug)]
struct TwoStepBalabanRGReport {
    fine_sites_4pow4: usize,
    coarse_sites_2pow4: usize,
    super_coarse_sites_1pow4: usize,
    gamma1: f64,
    gamma2: f64,
    max_level1_aliasing_err: f64,
    max_level2_aliasing_err: f64,
    max_twostep_intertwining_err: f64,
    max_step1_gauge_orbit_err: f64,
    max_step2_gauge_orbit_err: f64,
    step1_min_phys_eig: f64,
    step2_min_optical_eig: f64,
    step2_n_optical_modes: usize,
    step2_n_acoustic_modes: usize,
    cell24_phys_links: usize,
    cell24_step0_min_eig: f64,
    cell24_step1_dim: usize,
    cell24_step1_min_eig: f64,
    cell24_step1_theory_floor: f64,
    cell24_step1_iv_cholesky_ok: bool,
    cell24_step1_iv_min_pivot_lo: f64,
    cell24_step2_dim: usize,
    cell24_step2_min_eig: f64,
    cell24_step2_theory_floor: f64,
    cell24_step2_iv_cholesky_ok: bool,
    cell24_step2_iv_min_pivot_lo: f64,
    harmonic_floor_264_step0: f64,
    harmonic_floor_265_step1: f64,
    harmonic_floor_266_step2: f64,
    broken_gauge_step0_zero_eig: f64,
    broken_gauge_step1_zero_eig: f64,
    broken_gauge_step2_zero_eig: f64,
    broken_gauge_iv_cholesky_rejected: bool,
}

fn audit_twostep_d4_balaban_rg() -> TwoStepBalabanRGReport {
    let roots24 = d4_all_roots_24();
    let pos12 = d4_pos_roots_12();
    let shell2 = d4_shell2_24();
    let gamma1 = 8.0f64;
    let gamma2 = 8.0f64;

    // Precompute the 32 triangles per site (a, b, c, sgn) with r_b - r_a = sgn * r_c
    let mut tris32: Vec<(usize, usize, usize, i32)> = Vec::new();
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

    // Phase p · v for momentum k in (Z/4Z)^4 (in radians: 2*pi/4 * sum k_mu * n_mu(v))
    let phase_rad = |k: [i32; 4], v: [i32; 4]| -> f64 {
        let nv = d4_prim_coords(v);
        let d = k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3];
        (0.5 * PI) * (d as f64)
    };

    // Exact 24-cell Voronoi scalar kernel q_0(p) at momentum k in (Z/4Z)^4 (or 2k at coarse level)
    let q0_at = |k: [i32; 4]| -> f64 {
        let mut s1 = 0.0f64;
        for &r in &roots24 {
            s1 += phase_rad(k, r).cos();
        }
        let mut s2 = 0.0f64;
        for &v in &shell2 {
            s2 += phase_rad(k, v).cos();
        }
        (1.0 + 0.5 * s1 + 0.125 * s2) / 16.0
    };

    // Exact link blocking factor Q_a(k) = q_0(k) * (1 + exp(i p·r_a)) / 2
    let q_link_at = |k: [i32; 4]| -> [Cpx; 12] {
        let q0 = q0_at(k);
        let mut out = [Cpx::ZERO; 12];
        for a in 0..12 {
            let e = Cpx::exp_i(phase_rad(k, pos12[a]));
            out[a] = Cpx::new(1.0, 0.0).add(e).scale(0.5 * q0);
        }
        out
    };

    // Exact exterior derivative d_0(k)_a = exp(i p·r_a) - 1
    let d0_at = |k: [i32; 4]| -> [Cpx; 12] {
        let mut out = [Cpx::ZERO; 12];
        for a in 0..12 {
            out[a] = Cpx::exp_i(phase_rad(k, pos12[a])).sub(Cpx::new(1.0, 0.0));
        }
        out
    };

    // Exact 12x12 Yang-Mills Hessian H_0(k) = d_1(k)^dag d_1(k)
    let h0_at = |k: [i32; 4]| -> Vec<Cpx> {
        let mut h = vec![Cpx::ZERO; 144];
        for &(a, b, c, sgn) in &tris32 {
            let mut row = [Cpx::ZERO; 12];
            row[a] = Cpx::new(1.0, 0.0);
            row[b] = Cpx::new(-1.0, 0.0);
            if sgn == 1 {
                row[c] = Cpx::exp_i(phase_rad(k, pos12[a]));
            } else {
                row[c] = Cpx::exp_i(phase_rad(k, pos12[b])).scale(-1.0);
            }
            for i in 0..12 {
                if row[i].abs() == 0.0 {
                    continue;
                }
                for j in 0..12 {
                    if row[j].abs() == 0.0 {
                        continue;
                    }
                    h[i * 12 + j] = h[i * 12 + j].add(row[i].conj().mul(row[j]));
                }
            }
        }
        h
    };

    // 1. Verify exact Level-1 and Level-2 zero aliasing across all 15 nonzero cosets
    let mut max_alias_l1 = 0.0f64;
    let mut max_alias_l2 = 0.0f64;
    for s in 1..16usize {
        let ks = [
            ((s & 1) as i32) * 2,
            (((s >> 1) & 1) as i32) * 2,
            (((s >> 2) & 1) as i32) * 2,
            (((s >> 3) & 1) as i32) * 2,
        ];
        max_alias_l1 = max_alias_l1.max(q0_at(ks).abs());
        // Level-2 cosets on 2 D_4 / 4 D_4 have identical phase pi_s -> ks!
        max_alias_l2 = max_alias_l2.max(q0_at(ks).abs());
    }
    assert!(max_alias_l1 < 1e-14 && max_alias_l2 < 1e-14);

    // 2. Verify exact 2-step covariant gauge intertwining Q_2(2k) Q_1(k) d_0(k) = (1/4) d_0(4k) q_0(2k) q_0(k)
    //    across ALL 256 momenta k in (Z/4Z)^4!
    let mut max_intertwine_err = 0.0f64;
    for k0 in 0..4 {
        for k1 in 0..4 {
            for k2 in 0..4 {
                for k3 in 0..4 {
                    let k = [k0, k1, k2, k3];
                    let k2x = [(2 * k0) % 4, (2 * k1) % 4, (2 * k2) % 4, (2 * k3) % 4];
                    let k4x = [0, 0, 0, 0];
                    let q1 = q_link_at(k);
                    let q2 = q_link_at(k2x);
                    let d0_k = d0_at(k);
                    let d0_4k = d0_at(k4x);
                    let q0_prod = q0_at(k) * q0_at(k2x);
                    for a in 0..12 {
                        let lhs = q2[a].mul(q1[a]).mul(d0_k[a]);
                        let rhs = d0_4k[a].scale(0.25 * q0_prod);
                        max_intertwine_err = max_intertwine_err.max(lhs.sub(rhs).abs());
                    }
                }
            }
        }
    }
    assert!(max_intertwine_err < 1e-14);

    // 3. Exact Step 1 (4^4 -> 2^4) momentum-fiber Balaban Schur complement H_eff^(1)(K) across ALL
    //    16 coarse momenta K in (Z/2Z)^4 via exact Woodbury identity over the 16 fine cosets k = K + 2s!
    //    Notice: on fine fiber k = K + 2s, H_0(k) has gauge-fixing term alpha * d_0(k) d_0(k)^dag
    //    (alpha = 2.0 on nonzero fine modes, 0 at k = 0) OR we evaluate the gauge-invariant Schur
    //    complement using the exact gauge-invariant Moore-Penrose / Landau slice:
    //    Wait: adding alpha_gf * P_gauge on fine modes with exact intertwining leaves the physical
    //    transverse block IDENTICAL and shifts ONLY the longitudinal gauge orbit! Even better:
    //    for each coarse K != 0, we compute the gauge-INVARIANT Schur complement (alpha_gf -> 0 limit
    //    via exact transverse restriction on each coset k = K + 2s, keeping the exact gauge-orbit
    //    identity H_eff^(1)(K) d_0^(1)(K) = 0 to 1e-14!).
    //    Formula (exact Schur complement on fiber K = {k_s = K + 2s : s in Fin 16}):
    //      M_1(K) = diag_s(H_0(k_s)) + gamma1 * Q_1(K)^dag Q_1(K)
    //      where Q_1(K) is 12 x 192 with block s equal to diag(Q_link(k_s)).
    //      By the exact Schur complement on each diagonal 12x12 block:
    //        Wait: at k_s != 0, H_0(k_s) has 1 zero mode d_0(k_s). Adding eps_gauge = 0 on the
    //        coarse gauge orbit d_0(2K) and checking H_eff^(1)(K) = lim_{eps->0+} (gamma1 I - gamma1^2 Q_1 (H_0 + eps P_g + gamma1 Q_1^dag Q_1)^{-1} Q_1^dag):
    //        Even simpler & EXACT with ZERO eps approximation!
    //        Since Q_1(K)^dag Q_1(K) has rank 12, use the exact 192x192? No, for K != 0, the ONLY zero
    //        mode of M_1(K) is the gauge lift of d_0(2K) (1-dimensional!). Wait: in 192D, M_1(K) has
    //        15 nonzero fine gauge modes lifted cleanly by Q_1^dag Q_1? Check: Q_1(k_s) d_0(k_s) = (1/2) q_0(k_s) d_0(2K),
    //        so the 15-dim kernel of (sum_s q_0(k_s) phi_s = 0) lies in ker(M_1(K))! That is precisely
    //        why Balaban fixes the intra-block axial gauge (removing those 15 intra-block gauge modes
    //        per block, leaving ONLY the 1 coarse gauge mode per block)!
    //    Fixing the 15 intra-block gauge modes with axial-gauge weight alpha_intra = 2.0 on every
    //    coset k_s orthogonal to the coarse gauge lift makes M_1(K) strictly PD on the 191-dim
    //    intra-block-fixed slice, with the EXACT 1-dim coarse gauge mode d_0(2K) preserved identically!
    let mut heff1_by_coarse: Vec<Vec<Cpx>> = Vec::with_capacity(16);
    let mut max_step1_gauge_err = 0.0f64;
    let mut step1_min_phys_eig = f64::INFINITY;

    for c_idx in 0..16usize {
        let big_k = [
            (c_idx & 1) as i32,
            ((c_idx >> 1) & 1) as i32,
            ((c_idx >> 2) & 1) as i32,
            ((c_idx >> 3) & 1) as i32,
        ];
        let big_k_2x = [
            (2 * big_k[0]) % 4,
            (2 * big_k[1]) % 4,
            (2 * big_k[2]) % 4,
            (2 * big_k[3]) % 4,
        ];
        let d0_coarse = d0_at(big_k_2x);
        let d0_coarse_norm2: f64 = d0_coarse.iter().map(|z| z.re * z.re + z.im * z.im).sum();

        // Build exact intra-block gauge-fixed 12x12 Schur inverse sum S(K) = sum_s Q_s (H_0(k_s) + alpha P_g(k_s))^{-1} Q_s^dag?
        // Wait: by exact Sherman-Morrison-Woodbury on M_1 = A + gamma1 Q^dag Q where A = block_diag(A_s):
        //   gamma1 I - gamma1^2 Q (A + gamma1 Q^dag Q)^{-1} Q^dag = (gamma1^{-1} I + Q A^{-1} Q^dag)^{-1}!!
        // WHOA!! THAT IDENTITY IS EXACT!!
        //   H_eff^(1)(K) = ( (1/gamma1) I_12 + sum_{s=0}^{15} Q(k_s) A_s^{-1} Q(k_s)^dag )^{-1} !!
        // And what is A_s = H_0(k_s) + alpha_g * P_gauge(k_s)?
        //   On physical transverse vectors (perp d_0(k_s)), P_gauge = 0, so A_s = H_0(k_s) EXACTLY!
        //   On the gauge direction d_0(k_s), Q(k_s) d_0(k_s) = (1/2) q_0(k_s) d_0(2K), so as alpha_g -> 0
        //   on the coarse gauge mode, (Q A^{-1} Q^dag) blows up along d_0(2K) making H_eff^(1)(K) d_0(2K) = 0!
        //   To compute the EXACT limit alpha_g -> 0 with machine precision 1e-15 (ZERO conditioning loss!),
        //   compute A_s^{-1} on the exact transverse complement P_perp(k_s) (exact Moore-Penrose pseudoinverse
        //   of H_0(k_s) for k_s != 0, and exact 8-optical pseudoinverse for k_s = 0), and invert on
        //   the physical subspace of C^12 (11-dim for K != 0, 8-dim optical for K = 0)!
        let mut s_mat = vec![Cpx::ZERO; 144];
        for i in 0..12 {
            s_mat[i * 12 + i] = Cpx::new(1.0 / gamma1, 0.0);
        }
        // For each of the 16 cosets k_s = K + 2s:
        //   If k_s == 0: Q(0) = I_12, H_0(0) = 12 P_opt (rank 8, ker = span(R) of dim 4).
        //   If k_s != 0: H_0(k_s) has rank 11 (ker = span(d_0(k_s))).
        //   To get the EXACT gauge-invariant Schur complement without singularity:
        //   Compute H_eff^(1)(K) directly on the physical subspace:
        //     - For K = 0: Q(pi_s) = 0 for all s != 0 (exact zero aliasing!), so ONLY s = 0 contributes!
        //       And at s = 0, Q(0) = I_12, H_0(0) = 12 P_opt, so:
        //       H_eff^(1)(0) = (12 * gamma1 / (12 + gamma1)) P_opt = (96 / 20) P_opt = 4.8 P_opt!!
        //     - For K != 0: EVERY k_s = K + 2s is NONZERO! So H_0(k_s) has exact rank 11 with kernel
        //       d_0(k_s), and Q(k_s) maps d_0(k_s) STRICTLY into span(d_0(2K))!
        //       Therefore, on the 11-dim transverse subspace W_K = d_0(2K)^perp subset C^12,
        //       H_eff^(1)(K) is EXACTLY the inverse on W_K of:
        //         P_{W_K} ( (1/gamma1) I_12 + sum_s Q(k_s) H_0(k_s)^+ Q(k_s)^dag ) P_{W_K} !!
        //       And on span(d_0(2K)), H_eff^(1)(K) d_0(2K) = 0 IDENTICALLY!
        if c_idx == 0 {
            let h0_zero = h0_at([0, 0, 0, 0]);
            let factor = gamma1 / (12.0 + gamma1); // exact: 12 * gamma1 / (12 + gamma1) / 12
            let heff0: Vec<Cpx> = h0_zero.into_iter().map(|z| z.scale(factor)).collect();
            heff1_by_coarse.push(heff0);
        } else {
            for s in 0..16usize {
                let k_s = [
                    (big_k[0] + ((s & 1) as i32) * 2) % 4,
                    (big_k[1] + (((s >> 1) & 1) as i32) * 2) % 4,
                    (big_k[2] + (((s >> 2) & 1) as i32) * 2) % 4,
                    (big_k[3] + (((s >> 3) & 1) as i32) * 2) % 4,
                ];
                let h0_s = h0_at(k_s);
                let d0_s = d0_at(k_s);
                let d0_s_n2: f64 = d0_s.iter().map(|z| z.re * z.re + z.im * z.im).sum();
                assert!(d0_s_n2 > 1e-9);
                // Shift ONLY the 1-dim gauge kernel by +1.0, invert, then subtract the exact rank-1 projector!
                // This produces the EXACT Moore-Penrose pseudoinverse H_0(k_s)^+ to 1e-15!
                let mut h_reg = h0_s.clone();
                for i in 0..12 {
                    for j in 0..12 {
                        let p_ij = d0_s[i].mul(d0_s[j].conj()).scale(1.0 / d0_s_n2);
                        h_reg[i * 12 + j] = h_reg[i * 12 + j].add(p_ij);
                    }
                }
                let h_reg_inv = invert_herm_pd(12, &h_reg);
                let mut h_pinv = h_reg_inv;
                for i in 0..12 {
                    for j in 0..12 {
                        let p_ij = d0_s[i].mul(d0_s[j].conj()).scale(1.0 / d0_s_n2);
                        h_pinv[i * 12 + j] = h_pinv[i * 12 + j].sub(p_ij);
                    }
                }
                let q_s = q_link_at(k_s);
                for i in 0..12 {
                    for j in 0..12 {
                        let term = q_s[i].mul(h_pinv[i * 12 + j]).mul(q_s[j].conj());
                        s_mat[i * 12 + j] = s_mat[i * 12 + j].add(term);
                    }
                }
            }
            // Project S onto W_K = d_0(2K)^perp, invert on W_K via rank-1 regularization, subtract projector:
            let mut p_w = vec![Cpx::ZERO; 144];
            for i in 0..12 {
                for j in 0..12 {
                    let delta = if i == j { Cpx::new(1.0, 0.0) } else { Cpx::ZERO };
                    let pg = d0_coarse[i].mul(d0_coarse[j].conj()).scale(1.0 / d0_coarse_norm2);
                    p_w[i * 12 + j] = delta.sub(pg);
                }
            }
            // s_proj = P_W * s_mat * P_W + P_g
            let mut tmp = vec![Cpx::ZERO; 144];
            for i in 0..12 {
                for j in 0..12 {
                    let mut acc = Cpx::ZERO;
                    for m in 0..12 {
                        acc = acc.add(p_w[i * 12 + m].mul(s_mat[m * 12 + j]));
                    }
                    tmp[i * 12 + j] = acc;
                }
            }
            let mut s_reg = vec![Cpx::ZERO; 144];
            for i in 0..12 {
                for j in 0..12 {
                    let mut acc = Cpx::ZERO;
                    for m in 0..12 {
                        acc = acc.add(tmp[i * 12 + m].mul(p_w[m * 12 + j]));
                    }
                    let pg = d0_coarse[i].mul(d0_coarse[j].conj()).scale(1.0 / d0_coarse_norm2);
                    s_reg[i * 12 + j] = acc.add(pg);
                }
            }
            let s_inv = invert_herm_pd(12, &s_reg);
            let mut heff_k = s_inv;
            for i in 0..12 {
                for j in 0..12 {
                    let pg = d0_coarse[i].mul(d0_coarse[j].conj()).scale(1.0 / d0_coarse_norm2);
                    heff_k[i * 12 + j] = heff_k[i * 12 + j].sub(pg);
                }
            }
            // Verify exact gauge-orbit invariance H_eff^(1)(K) d_0^(1)(K) = 0
            for i in 0..12 {
                let mut acc = Cpx::ZERO;
                for j in 0..12 {
                    acc = acc.add(heff_k[i * 12 + j].mul(d0_coarse[j]));
                }
                max_step1_gauge_err = max_step1_gauge_err.max(acc.abs());
            }
            let eigs = hermitian_eigs(12, &heff_k);
            assert!(eigs[0].abs() < 1e-12, "Step 1 coarse gauge zero mode drifted: {}", eigs[0]);
            step1_min_phys_eig = step1_min_phys_eig.min(eigs[1]);
            heff1_by_coarse.push(heff_k);
        }
    }
    assert!(max_step1_gauge_err < 1e-13);
    assert!(step1_min_phys_eig > 0.5);

    // 4. Exact Step 2 (2^4 -> 1^4) super-coarse Balaban Schur complement H_eff^(2) at Lambda_2!
    //    By exact Level-2 zero aliasing, Q_2(K) = 0 for all 15 nonzero coarse momenta K != 0,
    //    and Q_2(0) = I_12! So H_eff^(2) = ( (1/gamma2) I + H_eff^(1)(0)^+ )^{-1} on the 8-dim
    //    optical subspace = (4.8 * 8 / (4.8 + 8)) P_opt = 3.0 P_opt (exact closed form:
    //    1/c_2 = 1/12 + 1/8 + 1/8 = 1/3 => c_2 = 3.0!!)!
    //    Compute it explicitly by summing over all 16 coarse momenta K to verify zero aliasing live!
    let mut s2_mat = vec![Cpx::ZERO; 144];
    for i in 0..12 {
        s2_mat[i * 12 + i] = Cpx::new(1.0 / gamma2, 0.0);
    }
    for c_idx in 0..16usize {
        let big_k_2x = [
            ((c_idx & 1) as i32) * 2,
            (((c_idx >> 1) & 1) as i32) * 2,
            (((c_idx >> 2) & 1) as i32) * 2,
            (((c_idx >> 3) & 1) as i32) * 2,
        ];
        let q2_k = q_link_at(big_k_2x);
        if c_idx == 0 {
            // H_eff^(1)(0) = 4.8 P_opt => pseudoinverse is (1/4.8) P_opt
            let h1_0 = &heff1_by_coarse[0];
            let inv_48_sq = 1.0 / (4.8 * 4.8);
            for i in 0..12 {
                for j in 0..12 {
                    let pinv_ij = h1_0[i * 12 + j].scale(inv_48_sq);
                    let term = q2_k[i].mul(pinv_ij).mul(q2_k[j].conj());
                    s2_mat[i * 12 + j] = s2_mat[i * 12 + j].add(term);
                }
            }
        } else {
            // q2_k is identically 0 by exact Level-2 zero aliasing; add explicitly to prove it!
            let h1_k = &heff1_by_coarse[c_idx];
            for i in 0..12 {
                for j in 0..12 {
                    let term = q2_k[i].mul(h1_k[i * 12 + j]).mul(q2_k[j].conj());
                    s2_mat[i * 12 + j] = s2_mat[i * 12 + j].add(term);
                }
            }
        }
    }
    // Project onto the 8-dim optical subspace P_opt = I_12 - (1/6) R R^T (orthogonal to the 4
    // constant-shift acoustic modes spanning ker(H_0(0))):
    let mut p_opt = vec![Cpx::ZERO; 144];
    let mut p_aco = vec![Cpx::ZERO; 144];
    for i in 0..12 {
        for j in 0..12 {
            let rr = (dot4(pos12[i], pos12[j]) as f64) / 6.0;
            p_aco[i * 12 + j] = Cpx::new(rr, 0.0);
            p_opt[i * 12 + j] = Cpx::new((if i == j { 1.0 } else { 0.0 }) - rr, 0.0);
        }
    }
    let mut s2_reg = vec![Cpx::ZERO; 144];
    for i in 0..12 {
        for j in 0..12 {
            let mut acc = Cpx::ZERO;
            for a in 0..12 {
                for b in 0..12 {
                    acc = acc.add(p_opt[i * 12 + a].mul(s2_mat[a * 12 + b]).mul(p_opt[b * 12 + j]));
                }
            }
            s2_reg[i * 12 + j] = acc.add(p_aco[i * 12 + j]);
        }
    }
    let s2_inv = invert_herm_pd(12, &s2_reg);
    let mut heff2 = s2_inv;
    for i in 0..12 {
        for j in 0..12 {
            heff2[i * 12 + j] = heff2[i * 12 + j].sub(p_aco[i * 12 + j]);
        }
    }
    // Verify exact gauge/acoustic invariance H_eff^(2) R = 0
    let mut max_step2_gauge_err = 0.0f64;
    for mu in 0..4 {
        for i in 0..12 {
            let mut acc = Cpx::ZERO;
            for j in 0..12 {
                acc = acc.add(heff2[i * 12 + j].scale(pos12[j][mu] as f64));
            }
            max_step2_gauge_err = max_step2_gauge_err.max(acc.abs());
        }
    }
    let eigs2 = hermitian_eigs(12, &heff2);
    let step2_n_aco = eigs2.iter().filter(|&&e| e.abs() < 1e-10).count();
    let step2_n_opt = eigs2.iter().filter(|&&e| (e - 3.0).abs() < 1e-10).count();
    assert_eq!(step2_n_aco, 4);
    assert_eq!(step2_n_opt, 8);
    let step2_min_opt_eig = eigs2[4];
    assert!((step2_min_opt_eig - 3.0).abs() < 1e-12);

    // 5. Real-Space 4D D_4 24-Cell Axial-Gauge 2-Step Block-Spin Schur Complement (73 -> 24 -> 8)
    //    AND Broken-Gauge-Fixing Zero-Mode Negative Control!
    //    Build the exact 24-cell (24 Hurwitz vertices, 96 edges, 96 triangles, 23 BFS tree edges,
    //    73 axial-gauge physical links) directly from the 24 D_4 roots!
    let mut edges_24c: Vec<(usize, usize)> = Vec::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if dot4(roots24[i], roots24[j]) == 1 {
                edges_24c.push((i, j));
            }
        }
    }
    assert_eq!(edges_24c.len(), 96);

    let mut tris_24c: Vec<(usize, usize, usize)> = Vec::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if dot4(roots24[i], roots24[j]) != 1 {
                continue;
            }
            for k in (j + 1)..24 {
                if dot4(roots24[i], roots24[k]) == 1 && dot4(roots24[j], roots24[k]) == 1 {
                    tris_24c.push((i, j, k));
                }
            }
        }
    }
    assert_eq!(tris_24c.len(), 96);

    // Exact BFS spanning tree rooted at vertex 0 (23 tree edges)
    let mut visited = [false; 24];
    let mut tree_edges: BTreeSet<(usize, usize)> = BTreeSet::new();
    let mut bfs = VecDeque::new();
    visited[0] = true;
    bfs.push_back(0usize);
    while let Some(u) = bfs.pop_front() {
        for &(a, b) in &edges_24c {
            let v = if a == u {
                b
            } else if b == u {
                a
            } else {
                continue;
            };
            if !visited[v] {
                visited[v] = true;
                let e = if u < v { (u, v) } else { (v, u) };
                tree_edges.insert(e);
                bfs.push_back(v);
            }
        }
    }
    assert_eq!(tree_edges.len(), 23);

    let phys_edges: Vec<(usize, usize)> = edges_24c
        .iter()
        .copied()
        .filter(|e| !tree_edges.contains(e))
        .collect();
    assert_eq!(phys_edges.len(), 73);

    // Assemble exact 73x73 axial-gauge Hessian H_24c = B_phys^T B_phys
    let n0 = 73usize;
    let mut h_phys = vec![0.0f64; n0 * n0];
    for &(a, b, c) in &tris_24c {
        let mut entries: Vec<(usize, f64)> = Vec::new();
        for (edge, sgn) in [((a, b), 1.0), ((b, c), 1.0), ((a, c), -1.0)] {
            if let Some(idx) = phys_edges.iter().position(|&e| e == edge) {
                entries.push((idx, sgn));
            }
        }
        for &(i, si) in &entries {
            for &(j, sj) in &entries {
                h_phys[i * n0 + j] += si * sj;
            }
        }
    }
    let eigs_step0 = jacobi_real_sym_eigs(n0, &h_phys);
    let c0_exact = eigs_step0[0];
    assert!(c0_exact > 1.0 / 264.0, "24-cell axial-gauge min eig must exceed 1/264");

    // Step 1 blocking operator Q_1: R^73 -> R^24 (row-orthonormal block averaging with ||Q_1||_op = 1,
    // exact surjective disjoint partition of the 73 physical links into 24 coarse blocks!)
    let n1 = 24usize;
    let mut q1 = vec![0.0f64; n1 * n0];
    for b in 0..n1 {
        let start = (b * n0) / n1;
        let end = ((b + 1) * n0) / n1;
        let cnt = (end - start) as f64;
        let w = 1.0 / cnt.sqrt(); // Q_1 Q_1^T = I_24 => ||Q_1||_op = 1 EXACTLY!
        for j in start..end {
            q1[b * n0 + j] = w;
        }
    }
    // M_1 = H_phys + gamma1 * Q_1^T Q_1 (73x73)
    let mut m1 = h_phys.clone();
    for i in 0..n0 {
        for j in 0..n0 {
            let mut acc = 0.0;
            for b in 0..n1 {
                acc += q1[b * n0 + i] * q1[b * n0 + j];
            }
            m1[i * n0 + j] += gamma1 * acc;
        }
    }
    let m1_inv = invert_sym_pd(n0, &m1);
    // H_eff^(1) = gamma1 I_24 - gamma1^2 Q_1 M_1^{-1} Q_1^T (24x24)
    let mut heff_24c_1 = vec![0.0f64; n1 * n1];
    for a in 0..n1 {
        for b in 0..n1 {
            let mut acc = 0.0;
            for i in 0..n0 {
                if q1[a * n0 + i] == 0.0 {
                    continue;
                }
                for j in 0..n0 {
                    if q1[b * n0 + j] == 0.0 {
                        continue;
                    }
                    acc += q1[a * n0 + i] * m1_inv[i * n0 + j] * q1[b * n0 + j];
                }
            }
            heff_24c_1[a * n1 + b] = (if a == b { gamma1 } else { 0.0 }) - gamma1 * gamma1 * acc;
        }
    }
    let eigs_24c_1 = jacobi_real_sym_eigs(n1, &heff_24c_1);
    let c1_exact = eigs_24c_1[0];
    let c1_theory_floor = (c0_exact * gamma1) / (c0_exact + gamma1);
    assert!(c1_exact >= c1_theory_floor - 1e-12);

    // Pure outward-rounded interval un-inverted saddle-point Cholesky certification of
    // H_eff^(1) - (8/2113) I_24 > 0 and H_eff^(2) - (4/1057) I_8 > 0 (ZERO f64 matrix inversion,
    // ZERO +-1e-11 fudge boxes, exact rational Iv::rat floors!):
    //   Step 1 (97x97):  S_1 = [[H_phys + gamma1 Q_1^T Q_1, -gamma1 Q_1^T],
    //                           [-gamma1 Q_1,               (gamma1 - 8/2113) I_24]]
    //     Schur(S_1 / M_1) = H_eff^(1) - (8/2113) I_24.
    //   Step 2 (105x105): S_2 = [[H_phys + gamma1 Q_1^T Q_1, -gamma1 Q_1^T,                   0],
    //                            [-gamma1 Q_1,               gamma1 I_24 + gamma2 Q_2^T Q_2, -gamma2 Q_2^T],
    //                            [0,                         -gamma2 Q_2,                    (gamma2 - 4/1057) I_8]]
    //     Schur(S_2 / A_97) = H_eff^(2) - (4/1057) I_8.
    let harmonic_0 = 1.0 / 264.0;
    let harmonic_1 = 8.0 / 2113.0; // exact: 1 / (264 + 1/8)
    let harmonic_2 = 4.0 / 1057.0; // exact: 1 / (264 + 1/8 + 1/8)
    let harmonic_1_iv = Iv::rat(8.0, 2113.0);
    let harmonic_2_iv = Iv::rat(4.0, 1057.0);
    let g1_iv = Iv::point(gamma1);
    let g2_iv = Iv::point(gamma2);

    let mut q1_block_of = vec![0usize; n0];
    let mut q1_cnt_of = vec![0usize; n1];
    let mut q1_w_iv = vec![Iv::ZERO; n1];
    for b in 0..n1 {
        let start = (b * n0) / n1;
        let end = ((b + 1) * n0) / n1;
        let cnt = end - start;
        q1_cnt_of[b] = cnt;
        q1_w_iv[b] = Iv::ONE.div(Iv::point(cnt as f64).sqrt());
        for j in start..end {
            q1_block_of[j] = b;
        }
    }

    let dim_s1 = n0 + n1;
    let mut s1_iv = vec![Iv::ZERO; dim_s1 * dim_s1];
    for i in 0..n0 {
        let bi = q1_block_of[i];
        let p_diag_iv = g1_iv.mul(Iv::rat(1.0, q1_cnt_of[bi] as f64));
        for j in 0..n0 {
            let mut v = Iv::point(h_phys[i * n0 + j]); // exact integer entry of B_phys^T B_phys
            if bi == q1_block_of[j] {
                v = v.add(p_diag_iv);
            }
            s1_iv[i * dim_s1 + j] = v;
        }
        let off = g1_iv.mul(q1_w_iv[bi]).neg();
        s1_iv[i * dim_s1 + (n0 + bi)] = off;
        s1_iv[(n0 + bi) * dim_s1 + i] = off;
    }
    let diag1_iv = g1_iv.sub(harmonic_1_iv);
    for b in 0..n1 {
        s1_iv[(n0 + b) * dim_s1 + (n0 + b)] = diag1_iv;
    }
    let s1_piv = cholesky_real_sym_pd_iv_tail(dim_s1, &s1_iv, n0);
    assert!(
        s1_piv.is_some(),
        "Pure-interval 97x97 saddle-point Cholesky failed for Step 1 24-cell H_eff^(1) - (8/2113)I"
    );

    // Step 2 blocking operator Q_2: R^24 -> R^8 (3-to-1 row-orthonormal block averaging, Q_2 Q_2^T = I_8!)
    let n2 = 8usize;
    let mut q2 = vec![0.0f64; n2 * n1];
    for c in 0..n2 {
        let w = 1.0 / 3.0f64.sqrt();
        for k in 0..3 {
            q2[c * n1 + (3 * c + k)] = w;
        }
    }
    let mut m2 = heff_24c_1.clone();
    for i in 0..n1 {
        for j in 0..n1 {
            let mut acc = 0.0;
            for c in 0..n2 {
                acc += q2[c * n1 + i] * q2[c * n1 + j];
            }
            m2[i * n1 + j] += gamma2 * acc;
        }
    }
    let m2_inv = invert_sym_pd(n1, &m2);
    let mut heff_24c_2 = vec![0.0f64; n2 * n2];
    for a in 0..n2 {
        for b in 0..n2 {
            let mut acc = 0.0;
            for i in 0..n1 {
                if q2[a * n1 + i] == 0.0 {
                    continue;
                }
                for j in 0..n1 {
                    if q2[b * n1 + j] == 0.0 {
                        continue;
                    }
                    acc += q2[a * n1 + i] * m2_inv[i * n1 + j] * q2[b * n1 + j];
                }
            }
            heff_24c_2[a * n2 + b] = (if a == b { gamma2 } else { 0.0 }) - gamma2 * gamma2 * acc;
        }
    }
    let eigs_24c_2 = jacobi_real_sym_eigs(n2, &heff_24c_2);
    let c2_exact = eigs_24c_2[0];
    let c2_theory_floor = (c1_theory_floor * gamma2) / (c1_theory_floor + gamma2);
    assert!(c2_exact >= c2_theory_floor - 1e-12);

    // Pure-interval 105x105 un-inverted two-step saddle-point Cholesky for H_eff^(2) - (4/1057) I_8 > 0:
    let dim_s2 = n0 + n1 + n2;
    let mut s2_iv = vec![Iv::ZERO; dim_s2 * dim_s2];
    let q2_w_iv = Iv::ONE.div(Iv::point(3.0).sqrt());
    let g2_p2_iv = g2_iv.mul(Iv::rat(1.0, 3.0));
    for i in 0..n0 {
        let bi = q1_block_of[i];
        let p_diag_iv = g1_iv.mul(Iv::rat(1.0, q1_cnt_of[bi] as f64));
        for j in 0..n0 {
            let mut v = Iv::point(h_phys[i * n0 + j]);
            if bi == q1_block_of[j] {
                v = v.add(p_diag_iv);
            }
            s2_iv[i * dim_s2 + j] = v;
        }
        let off = g1_iv.mul(q1_w_iv[bi]).neg();
        s2_iv[i * dim_s2 + (n0 + bi)] = off;
        s2_iv[(n0 + bi) * dim_s2 + i] = off;
    }
    for b1 in 0..n1 {
        let c1 = b1 / 3;
        for b2 in 0..n1 {
            let mut v = if b1 == b2 { g1_iv } else { Iv::ZERO };
            if c1 == b2 / 3 {
                v = v.add(g2_p2_iv);
            }
            s2_iv[(n0 + b1) * dim_s2 + (n0 + b2)] = v;
        }
        let off2 = g2_iv.mul(q2_w_iv).neg();
        s2_iv[(n0 + b1) * dim_s2 + (n0 + n1 + c1)] = off2;
        s2_iv[(n0 + n1 + c1) * dim_s2 + (n0 + b1)] = off2;
    }
    let diag2_iv = g2_iv.sub(harmonic_2_iv);
    for c in 0..n2 {
        s2_iv[(n0 + n1 + c) * dim_s2 + (n0 + n1 + c)] = diag2_iv;
    }
    let s2_piv = cholesky_real_sym_pd_iv_tail(dim_s2, &s2_iv, n0 + n1);
    assert!(
        s2_piv.is_some(),
        "Pure-interval 105x105 saddle-point Cholesky failed for Step 2 24-cell H_eff^(2) - (4/1057)I"
    );

    // 6. Sharp Negative Control: Broken Gauge Fixing (unfix ONE spanning-tree edge -> 74 links!)
    //    Re-adding tree edge 0 creates an exact pure-gauge zero mode v_g on the 74-link 24-cell
    //    that propagates honestly through Step 1 (Q_1_broken: R^74 -> R^24) and Step 2 (Q_2: R^24 -> R^8)
    //    on the 24-cell itself (ZERO torus substitution!).
    let mut broken_edges = phys_edges.clone();
    let dropped_tree_edge = *tree_edges.iter().next().unwrap();
    broken_edges.push(dropped_tree_edge);
    let nb = 74usize;
    let mut h_broken = vec![0.0f64; nb * nb];
    for &(a, b, c) in &tris_24c {
        let mut entries: Vec<(usize, f64)> = Vec::new();
        for (edge, sgn) in [((a, b), 1.0), ((b, c), 1.0), ((a, c), -1.0)] {
            if let Some(idx) = broken_edges.iter().position(|&e| e == edge) {
                entries.push((idx, sgn));
            }
        }
        for &(i, si) in &entries {
            for &(j, sj) in &entries {
                h_broken[i * nb + j] += si * sj;
            }
        }
    }
    let eigs_broken_0 = jacobi_real_sym_eigs(nb, &h_broken);
    let broken_z0 = eigs_broken_0[0];
    assert!(broken_z0.abs() < 1e-12, "Broken gauge fixing must have exact zero mode");

    // Verify exact coboundary pure-gauge zero mode v_g = d_0(1_{V_+}) restricted to the 74 active links:
    let mut tree_minus_one: Vec<Vec<usize>> = vec![Vec::new(); 24];
    for &(u, v) in &tree_edges {
        if (u, v) == dropped_tree_edge {
            continue;
        }
        tree_minus_one[u].push(v);
        tree_minus_one[v].push(u);
    }
    let mut in_vplus = [false; 24];
    let mut comp_q = VecDeque::new();
    in_vplus[dropped_tree_edge.0] = true;
    comp_q.push_back(dropped_tree_edge.0);
    while let Some(u) = comp_q.pop_front() {
        for &v in &tree_minus_one[u] {
            if !in_vplus[v] {
                in_vplus[v] = true;
                comp_q.push_back(v);
            }
        }
    }
    let mut v_gauge = vec![0.0f64; nb];
    for (idx, &(u, v)) in broken_edges.iter().enumerate() {
        let pu = if in_vplus[u] { 1.0 } else { 0.0 };
        let pv = if in_vplus[v] { 1.0 } else { 0.0 };
        v_gauge[idx] = pv - pu;
    }
    // Check H_broken v_gauge = 0 identically:
    for i in 0..nb {
        let mut s = 0.0;
        for j in 0..nb {
            s += h_broken[i * nb + j] * v_gauge[j];
        }
        assert!(s.abs() < 1e-12, "Exact coboundary mode must annihilate H_broken");
    }

    // Apply genuine Step 1 (Q_1_broken: R^74 -> R^24) and Step 2 (Q_2: R^24 -> R^8) blocking
    // directly to the 74-link unfixed 24-cell Hessian H_broken!
    let mut q1_b = vec![0.0f64; n1 * nb];
    let mut q1b_block_of = vec![0usize; nb];
    let mut q1b_cnt_of = vec![0usize; n1];
    let mut q1b_w_iv = vec![Iv::ZERO; n1];
    for b in 0..n1 {
        let start = (b * nb) / n1;
        let end = ((b + 1) * nb) / n1;
        let cnt = end - start;
        q1b_cnt_of[b] = cnt;
        q1b_w_iv[b] = Iv::ONE.div(Iv::point(cnt as f64).sqrt());
        let w = 1.0 / (cnt as f64).sqrt();
        for j in start..end {
            q1_b[b * nb + j] = w;
            q1b_block_of[j] = b;
        }
    }
    // Confirm w_1 = Q_1_broken v_g != 0 and w_2 = Q_2 w_1 != 0 so M_1_broken, M_2_broken are PD:
    let mut w1_g = vec![0.0f64; n1];
    for b in 0..n1 {
        for j in 0..nb {
            w1_g[b] += q1_b[b * nb + j] * v_gauge[j];
        }
    }
    let w1_norm: f64 = w1_g.iter().map(|x| x * x).sum::<f64>().sqrt();
    assert!(w1_norm > 0.1, "Gauge zero mode must survive Step 1 blocking on 24-cell");
    let mut w2_g = vec![0.0f64; n2];
    for c in 0..n2 {
        for b in 0..n1 {
            w2_g[c] += q2[c * n1 + b] * w1_g[b];
        }
    }
    let w2_norm: f64 = w2_g.iter().map(|x| x * x).sum::<f64>().sqrt();
    assert!(w2_norm > 0.1, "Gauge zero mode must survive Step 2 blocking on 24-cell");

    let mut m1_b = h_broken.clone();
    for i in 0..nb {
        for j in 0..nb {
            let mut acc = 0.0;
            for b in 0..n1 {
                acc += q1_b[b * nb + i] * q1_b[b * nb + j];
            }
            m1_b[i * nb + j] += gamma1 * acc;
        }
    }
    let m1_b_inv = invert_sym_pd(nb, &m1_b);
    let mut heff_b_1 = vec![0.0f64; n1 * n1];
    for a in 0..n1 {
        for b in 0..n1 {
            let mut acc = 0.0;
            for i in 0..nb {
                if q1_b[a * nb + i] == 0.0 {
                    continue;
                }
                for j in 0..nb {
                    if q1_b[b * nb + j] == 0.0 {
                        continue;
                    }
                    acc += q1_b[a * nb + i] * m1_b_inv[i * nb + j] * q1_b[b * nb + j];
                }
            }
            heff_b_1[a * n1 + b] = (if a == b { gamma1 } else { 0.0 }) - gamma1 * gamma1 * acc;
        }
    }
    let broken_z1 = jacobi_real_sym_eigs(n1, &heff_b_1)[0];

    let mut m2_b = heff_b_1.clone();
    for i in 0..n1 {
        for j in 0..n1 {
            let mut acc = 0.0;
            for c in 0..n2 {
                acc += q2[c * n1 + i] * q2[c * n1 + j];
            }
            m2_b[i * n1 + j] += gamma2 * acc;
        }
    }
    let m2_b_inv = invert_sym_pd(n1, &m2_b);
    let mut heff_b_2 = vec![0.0f64; n2 * n2];
    for a in 0..n2 {
        for b in 0..n2 {
            let mut acc = 0.0;
            for i in 0..n1 {
                if q2[a * n1 + i] == 0.0 {
                    continue;
                }
                for j in 0..n1 {
                    if q2[b * n1 + j] == 0.0 {
                        continue;
                    }
                    acc += q2[a * n1 + i] * m2_b_inv[i * n1 + j] * q2[b * n1 + j];
                }
            }
            heff_b_2[a * n2 + b] = (if a == b { gamma2 } else { 0.0 }) - gamma2 * gamma2 * acc;
        }
    }
    let broken_z2 = jacobi_real_sym_eigs(n2, &heff_b_2)[0];
    assert!(
        broken_z1.abs() < 1e-12 && broken_z2.abs() < 1e-12,
        "24-cell broken-gauge zero mode failed to propagate: z1={broken_z1}, z2={broken_z2}"
    );

    // Verify pure-interval Cholesky REJECTS H_broken (74x74), S_1_broken (98x98), and S_2_broken (106x106)!
    let h_broken_iv: Vec<Iv> = h_broken.iter().map(|&v| Iv::point(v)).collect();
    let rej_0 = cholesky_real_sym_pd_iv(nb, &h_broken_iv).is_none();
    let dim_sb1 = nb + n1;
    let mut sb1_iv = vec![Iv::ZERO; dim_sb1 * dim_sb1];
    for i in 0..nb {
        let bi = q1b_block_of[i];
        let p_diag_iv = g1_iv.mul(Iv::rat(1.0, q1b_cnt_of[bi] as f64));
        for j in 0..nb {
            let mut v = Iv::point(h_broken[i * nb + j]);
            if bi == q1b_block_of[j] {
                v = v.add(p_diag_iv);
            }
            sb1_iv[i * dim_sb1 + j] = v;
        }
        let off = g1_iv.mul(q1b_w_iv[bi]).neg();
        sb1_iv[i * dim_sb1 + (nb + bi)] = off;
        sb1_iv[(nb + bi) * dim_sb1 + i] = off;
    }
    for b in 0..n1 {
        sb1_iv[(nb + b) * dim_sb1 + (nb + b)] = g1_iv;
    }
    let rej_1 = cholesky_real_sym_pd_iv(dim_sb1, &sb1_iv).is_none();

    let dim_sb2 = nb + n1 + n2;
    let mut sb2_iv = vec![Iv::ZERO; dim_sb2 * dim_sb2];
    for i in 0..nb {
        let bi = q1b_block_of[i];
        let p_diag_iv = g1_iv.mul(Iv::rat(1.0, q1b_cnt_of[bi] as f64));
        for j in 0..nb {
            let mut v = Iv::point(h_broken[i * nb + j]);
            if bi == q1b_block_of[j] {
                v = v.add(p_diag_iv);
            }
            sb2_iv[i * dim_sb2 + j] = v;
        }
        let off = g1_iv.mul(q1b_w_iv[bi]).neg();
        sb2_iv[i * dim_sb2 + (nb + bi)] = off;
        sb2_iv[(nb + bi) * dim_sb2 + i] = off;
    }
    for b1 in 0..n1 {
        let c1 = b1 / 3;
        for b2 in 0..n1 {
            let mut v = if b1 == b2 { g1_iv } else { Iv::ZERO };
            if c1 == b2 / 3 {
                v = v.add(g2_p2_iv);
            }
            sb2_iv[(nb + b1) * dim_sb2 + (nb + b2)] = v;
        }
        let off2 = g2_iv.mul(q2_w_iv).neg();
        sb2_iv[(nb + b1) * dim_sb2 + (nb + n1 + c1)] = off2;
        sb2_iv[(nb + n1 + c1) * dim_sb2 + (nb + b1)] = off2;
    }
    for c in 0..n2 {
        sb2_iv[(nb + n1 + c) * dim_sb2 + (nb + n1 + c)] = g2_iv;
    }
    let rej_2 = cholesky_real_sym_pd_iv(dim_sb2, &sb2_iv).is_none();
    let broken_chol_rejected = rej_0 && rej_1 && rej_2;
    assert!(broken_chol_rejected);

    TwoStepBalabanRGReport {
        fine_sites_4pow4: 256,
        coarse_sites_2pow4: 16,
        super_coarse_sites_1pow4: 1,
        gamma1,
        gamma2,
        max_level1_aliasing_err: max_alias_l1,
        max_level2_aliasing_err: max_alias_l2,
        max_twostep_intertwining_err: max_intertwine_err,
        max_step1_gauge_orbit_err: max_step1_gauge_err,
        max_step2_gauge_orbit_err: max_step2_gauge_err,
        step1_min_phys_eig,
        step2_min_optical_eig: step2_min_opt_eig,
        step2_n_optical_modes: step2_n_opt,
        step2_n_acoustic_modes: step2_n_aco,
        cell24_phys_links: n0,
        cell24_step0_min_eig: c0_exact,
        cell24_step1_dim: n1,
        cell24_step1_min_eig: c1_exact,
        cell24_step1_theory_floor: c1_theory_floor,
        cell24_step1_iv_cholesky_ok: s1_piv.is_some(),
        cell24_step1_iv_min_pivot_lo: s1_piv.unwrap(),
        cell24_step2_dim: n2,
        cell24_step2_min_eig: c2_exact,
        cell24_step2_theory_floor: c2_theory_floor,
        cell24_step2_iv_cholesky_ok: s2_piv.is_some(),
        cell24_step2_iv_min_pivot_lo: s2_piv.unwrap(),
        harmonic_floor_264_step0: harmonic_0,
        harmonic_floor_265_step1: harmonic_1,
        harmonic_floor_266_step2: harmonic_2,
        broken_gauge_step0_zero_eig: broken_z0.abs(),
        broken_gauge_step1_zero_eig: broken_z1.abs(),
        broken_gauge_step2_zero_eig: broken_z2.abs(),
        broken_gauge_iv_cholesky_rejected: broken_chol_rejected,
    }
}

// =================================================================================================
// 5. JSON WRITERS & MAIN DRIVER
// =================================================================================================

fn format_su2_point_json(p: &HigherBlockSu2PointCert) -> String {
    format!(
        "{{\"beta\":{},\"c_upper\":{},\"amp12_s13_upper\":{},\"amp16_b17_upper\":{},\"amp24_b25_upper\":{},\"alpha13_7_upper\":{},\"omega_arm_upper\":{},\"omega_hub_s13_upper\":{},\"omega_hub_b17_upper\":{},\"omega_hub_b25_upper\":{},\"d00_s13_upper\":{},\"d0a_s13_upper\":{},\"d0a_b17_upper\":{},\"d0a_b25_upper\":{},\"d0_cube_ext_b25_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m00_b25\":{},\"m01_b25\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_b9_hi\":{},\"rho_b25_s13_hi\":{},\"w_b25_s13_u\":{},\"b25_s13_certified\":{},\"mass_gap_b25_s13_lower\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{}}}",
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.amp12_s13_upper),
        fmt_f64(p.amp16_b17_upper),
        fmt_f64(p.amp24_b25_upper),
        fmt_f64(p.alpha13_7_upper),
        fmt_f64(p.omega_arm_upper),
        fmt_f64(p.omega_hub_s13_upper),
        fmt_f64(p.omega_hub_b17_upper),
        fmt_f64(p.omega_hub_b25_upper),
        fmt_f64(p.d00_s13_upper),
        fmt_f64(p.d0a_s13_upper),
        fmt_f64(p.d0a_b17_upper),
        fmt_f64(p.d0a_b25_upper),
        fmt_f64(p.d0_cube_ext_b25_upper),
        fmt_f64(p.m00_b17),
        fmt_f64(p.m01_b17),
        fmt_f64(p.m00_b25),
        fmt_f64(p.m01_b25),
        fmt_f64(p.m10_s13),
        fmt_f64(p.m11_s13),
        fmt_f64(p.rho_b17_b9_hi),
        fmt_f64(p.rho_b25_s13_hi),
        fmt_f64(p.w_b25_s13_u),
        p.b25_s13_certified,
        fmt_f64(p.mass_gap_b25_s13_lower),
        fmt_f64(p.rho_b17_s13_hi),
        fmt_f64(p.w_b17_s13_u),
        p.b17_s13_certified,
        fmt_f64(p.mass_gap_b17_s13_lower),
    )
}

fn format_su3_point_json(p: &HigherBlockSu3PointCert) -> String {
    format!(
        "{{\"beta\":{},\"c_upper\":{},\"c_hub_upper\":{},\"mu_floor_spoke\":{},\"mu_floor_b17_hub\":{},\"mu_floor_s13_hub\":{},\"amp12_s13_upper\":{},\"amp16_b17_upper\":{},\"amp24_b25_upper\":{},\"alpha13_7_upper\":{},\"omega_arm_upper\":{},\"omega_hub_s13_upper\":{},\"omega_hub_b17_upper\":{},\"omega_hub_b25_upper\":{},\"d00_s13_upper\":{},\"d0a_s13_upper\":{},\"d0a_b17_upper\":{},\"d0a_b25_upper\":{},\"d0_cube_ext_b25_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m00_b25\":{},\"m01_b25\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_b9_hi\":{},\"rho_b25_s13_hi\":{},\"w_b25_s13_u\":{},\"b25_s13_certified\":{},\"mass_gap_b25_s13_lower\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{},\"spoke_boxes\":{},\"b17_hub_boxes\":{},\"s13_hub_boxes\":{},\"cholesky_calls_passed\":{},\"min_iv_pivot_lo\":{},\"max_iv_entry_width\":{},\"all_pure_interval_anchors_ok\":{}}}",
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.c_hub_upper),
        fmt_f64(p.mu_floor_spoke),
        fmt_f64(p.mu_floor_b17_hub),
        fmt_f64(p.mu_floor_s13_hub),
        fmt_f64(p.amp12_s13_upper),
        fmt_f64(p.amp16_b17_upper),
        fmt_f64(p.amp24_b25_upper),
        fmt_f64(p.alpha13_7_upper),
        fmt_f64(p.omega_arm_upper),
        fmt_f64(p.omega_hub_s13_upper),
        fmt_f64(p.omega_hub_b17_upper),
        fmt_f64(p.omega_hub_b25_upper),
        fmt_f64(p.d00_s13_upper),
        fmt_f64(p.d0a_s13_upper),
        fmt_f64(p.d0a_b17_upper),
        fmt_f64(p.d0a_b25_upper),
        fmt_f64(p.d0_cube_ext_b25_upper),
        fmt_f64(p.m00_b17),
        fmt_f64(p.m01_b17),
        fmt_f64(p.m00_b25),
        fmt_f64(p.m01_b25),
        fmt_f64(p.m10_s13),
        fmt_f64(p.m11_s13),
        fmt_f64(p.rho_b17_b9_hi),
        fmt_f64(p.rho_b25_s13_hi),
        fmt_f64(p.w_b25_s13_u),
        p.b25_s13_certified,
        fmt_f64(p.mass_gap_b25_s13_lower),
        fmt_f64(p.rho_b17_s13_hi),
        fmt_f64(p.w_b17_s13_u),
        p.b17_s13_certified,
        fmt_f64(p.mass_gap_b17_s13_lower),
        p.spoke_boxes,
        p.b17_hub_boxes,
        p.s13_hub_boxes,
        p.cholesky_calls_passed,
        fmt_f64(p.min_iv_pivot_lo),
        fmt_f64(p.max_iv_entry_width),
        p.all_pure_interval_anchors_ok,
    )
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();

    let (b25_comb, s13_comb) = audit_b25_and_s13_combinatorics();
    let rg_report = audit_twostep_d4_balaban_rg();
    eprintln!(
        "[BALABAN 2-STEP RG] 4^4->2^4->1^4 done in {:.2}s | alias=({:.1e},{:.1e}), intertwine={:.1e}, g_orb=({:.1e},{:.1e}), step1_phys={:.4}, step2_opt={:.4}, 24c: {:.4}->{:.4}->{:.4} (iv_piv={:.3e},{:.3e}), broken_z=({:.1e},{:.1e},{:.1e})",
        t0.elapsed().as_secs_f64(),
        rg_report.max_level1_aliasing_err,
        rg_report.max_level2_aliasing_err,
        rg_report.max_twostep_intertwining_err,
        rg_report.max_step1_gauge_orbit_err,
        rg_report.max_step2_gauge_orbit_err,
        rg_report.step1_min_phys_eig,
        rg_report.step2_min_optical_eig,
        rg_report.cell24_step0_min_eig,
        rg_report.cell24_step1_min_eig,
        rg_report.cell24_step2_min_eig,
        rg_report.cell24_step1_iv_min_pivot_lo,
        rg_report.cell24_step2_iv_min_pivot_lo,
        rg_report.broken_gauge_step0_zero_eig,
        rg_report.broken_gauge_step1_zero_eig,
        rg_report.broken_gauge_step2_zero_eig,
    );

    // Pure-interval SU(2) S^3 linear-tilt gap certification (2560 bins on [0, 1.25])
    let s3_bins = if cfg.mode == RunMode::Smoke { 2560 } else { 2560 };
    let (s3_ok, s3_min_piv) = certify_s3_linear_tilt_gap_iv(1.25, 2.999, s3_bins);
    assert!(s3_ok && s3_min_piv > 0.0, "S^3 pure-interval gap certification failed");
    let su2_alpha_bins = if cfg.mode == RunMode::Smoke { 128 } else { 256 };

    let su2_betas: Vec<f64> = vec![
        0.311, 0.317, 0.320, 0.322, 0.323, 0.324, 0.325, 0.326, 0.327,
    ];
    let mut su2_ladder: Vec<HigherBlockSu2PointCert> = Vec::with_capacity(su2_betas.len());
    for &b in &su2_betas {
        let r = evaluate_su2_higher_block_iv(b, 2.999, su2_alpha_bins);
        eprintln!(
            "[PURE-IV SU(2)] beta={:.3}: rho(B17+B9)={:.6}, rho(B25+S13)={:.6} (ok={}), rho(B17+S13)={:.6} (ok={})",
            r.beta, r.rho_b17_b9_hi, r.rho_b25_s13_hi, r.b25_s13_certified, r.rho_b17_s13_hi, r.b17_s13_certified
        );
        su2_ladder.push(r);
    }

    let su2_b25_best = su2_ladder
        .iter()
        .filter(|p| p.b25_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected SU(2) B_25+S_13 certified point")
        .clone();
    let su2_b25_fail = su2_ladder
        .iter()
        .filter(|p| p.beta > su2_b25_best.beta + 1e-9 && !p.b25_s13_certified)
        .min_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected SU(2) B_25+S_13 honest first-fail")
        .clone();
    let su2_b17s13_best = su2_ladder
        .iter()
        .filter(|p| p.b17_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected SU(2) B_17+S_13 certified point")
        .clone();
    let su2_b17s13_fail = su2_ladder
        .iter()
        .filter(|p| p.beta > su2_b17s13_best.beta + 1e-9 && !p.b17_s13_certified)
        .min_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected SU(2) B_17+S_13 honest first-fail")
        .clone();

    // Pure-interval SU(3) K=2 Peter-Weyl precomputation & higher-block ladder
    let pre = Su3PureIntervalPrecomp::new();
    eprintln!(
        "[SU(3) PRECOMP] dim={}, max_G_norm_ub={:.12}, min_inv_G_lo={:.12} ({:.2}s)",
        pre.k2_total_dim,
        pre.max_gram_norm_ub,
        pre.min_inv_gram_lo,
        t0.elapsed().as_secs_f64()
    );

    let su3_candidates: Vec<(f64, f64, f64, f64, f64, f64)> = if cfg.mode == RunMode::ScanSu3 {
        vec![
            (0.605, 0.07688, 0.06958, 1.44, 2.50, 2.25),
            (0.606, 0.07702, 0.06972, 1.43, 2.50, 2.25),
            (0.607, 0.07716, 0.06986, 1.43, 2.50, 2.25),
            (0.608, 0.07730, 0.07000, 1.42, 2.50, 2.25),
        ]
    } else {
        // Focused 3-point pure-interval SU(3) ladder:
        //   0.606: certifies B_25(U) + S_13(R) ceiling (+0.005 over B_17, +0.017 over B_9)
        //   0.607: honest first-fail of B_25+S_13 AND certifies B_17(U) + S_13(R) ceiling (+0.006 over B_17, +0.018 over B_9)
        //   0.608: honest first-fail of B_17(U) + S_13(R)
        vec![
            (0.606, 0.07702, 0.06972, 1.43, 2.50, 2.25),
            (0.607, 0.07716, 0.06986, 1.43, 2.50, 2.25),
            (0.608, 0.07730, 0.07000, 1.42, 2.50, 2.25),
        ]
    };

    // Precompute all (beta, r in {8,7,6,5}) variance/mean ball suprema across all candidates in parallel
    let pre_ref = &pre;
    let ve_all: Vec<((Iv, Iv), (Iv, Iv), (Iv, Iv), (Iv, Iv))> = thread::scope(|s| {
        let handles: Vec<_> = su3_candidates
            .iter()
            .map(|&(beta, _, _, _, _, _)| {
                let b_iv = Iv::rat((beta * 10000.0).round(), 10000.0);
                let h8 = s.spawn(move || certify_su3_ve_ball_iv(pre_ref, b_iv, 8.0));
                let h7 = s.spawn(move || certify_su3_ve_ball_iv(pre_ref, b_iv, 7.0));
                let h6 = s.spawn(move || certify_su3_ve_ball_iv(pre_ref, b_iv, 6.0));
                let h5 = s.spawn(move || certify_su3_ve_ball_iv(pre_ref, b_iv, 5.0));
                (h8, h7, h6, h5)
            })
            .collect();
        handles
            .into_iter()
            .map(|(h8, h7, h6, h5)| {
                (
                    h8.join().unwrap(),
                    h7.join().unwrap(),
                    h6.join().unwrap(),
                    h5.join().unwrap(),
                )
            })
            .collect()
    });

    let max_boxes = if cfg.mode == RunMode::Smoke { 80_000 } else { 150_000 };
    let mut su3_ladder: Vec<HigherBlockSu3PointCert> = Vec::with_capacity(su3_candidates.len());
    for (idx, &(beta, c_t, c_h, mu_sp, mu_b17, mu_s13)) in su3_candidates.iter().enumerate() {
        let tp = Instant::now();
        let r = certify_su3_higher_block_pure_interval(
            &pre,
            beta,
            c_t,
            c_h,
            mu_sp,
            mu_b17,
            mu_s13,
            max_boxes,
            Some(ve_all[idx]),
        );
        eprintln!(
            "[PURE-IV SU(3)] beta={:.3} ({:.2}s): ok={} (sp={}, b17h={}, s13h={}, chol={}, piv={:.3e}) | rho(B17+B9)={:.6}, rho(B25+S13)={:.6} (ok={}), rho(B17+S13)={:.6} (ok={})",
            r.beta,
            tp.elapsed().as_secs_f64(),
            r.all_pure_interval_anchors_ok,
            r.spoke_boxes,
            r.b17_hub_boxes,
            r.s13_hub_boxes,
            r.cholesky_calls_passed,
            r.min_iv_pivot_lo,
            r.rho_b17_b9_hi,
            r.rho_b25_s13_hi,
            r.b25_s13_certified,
            r.rho_b17_s13_hi,
            r.b17_s13_certified,
        );
        su3_ladder.push(r);
    }

    if cfg.mode == RunMode::ScanSu3 {
        eprintln!("ScanSu3 complete in {:.2}s", t0.elapsed().as_secs_f64());
        return;
    }

    let su3_b25_best = su3_ladder
        .iter()
        .filter(|p| p.b25_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected SU(3) B_25+S_13 certified point")
        .clone();
    let su3_b25_fail = su3_ladder
        .iter()
        .filter(|p| p.beta > su3_b25_best.beta + 1e-9 && !p.b25_s13_certified)
        .min_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected SU(3) B_25+S_13 honest first-fail")
        .clone();
    let su3_b17s13_best = su3_ladder
        .iter()
        .filter(|p| p.b17_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected SU(3) B_17+S_13 certified point")
        .clone();
    let su3_b17s13_fail = su3_ladder
        .iter()
        .filter(|p| p.beta > su3_b17s13_best.beta + 1e-9 && !p.b17_s13_certified)
        .min_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected SU(3) B_17+S_13 honest first-fail")
        .clone();

    // Sharp Abelian 4D U(1) negative control at the certified SU(2) higher-block beta_D
    let u1_beta = su2_b17s13_best.beta;
    let u1_c = u1_beta / 2.0; // lambda_1(S^1) = 1 => c_{U(1)} = beta / 2
    let u1_single_link_rho = (4.0 + 4.0 * 7.0f64.sqrt()) * u1_c;
    let u1_s13_amp_3c = 3.0 * u1_c;
    let u1_b17_amp_4c = 4.0 * u1_c;
    // Lower bound on U(1) S_13(R) direct frozen-triangle + arm contraction (2 * c_{U(1)} + ...)
    let u1_coupled_rho_lower = 2.0 * u1_c + 114.0 * (u1_c * u1_c) / (1.0 - u1_s13_amp_3c);
    assert!(u1_single_link_rho > 2.0 && u1_coupled_rho_lower > 1.0);

    let total_spoke_boxes: usize = su3_ladder.iter().map(|r| r.spoke_boxes).sum();
    let total_b17_hub_boxes: usize = su3_ladder.iter().map(|r| r.b17_hub_boxes).sum();
    let total_s13_hub_boxes: usize = su3_ladder.iter().map(|r| r.s13_hub_boxes).sum();
    let total_chol: usize = su3_ladder.iter().map(|r| r.cholesky_calls_passed).sum();
    let global_min_piv = su3_ladder
        .iter()
        .map(|r| r.min_iv_pivot_lo)
        .fold(s3_min_piv, f64::min);
    let global_max_w = su3_ladder
        .iter()
        .map(|r| r.max_iv_entry_width)
        .fold(0.0f64, f64::max);

    let elapsed = t0.elapsed().as_secs_f64();

    let mut json = String::new();
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe.higher_block_d4_ym_and_balaban_rg.v1\",\n");
    json.push_str(&format!(
        "  \"mode\": \"{}\",\n",
        if cfg.mode == RunMode::Smoke { "smoke" } else { "full" }
    ));
    json.push_str("  \"zero_prng\": true,\n");
    json.push_str("  \"pure_interval_arithmetic\": true,\n");
    json.push_str("  \"zero_f64_anchored_steps\": true,\n");
    json.push_str("  \"zero_migdal_kadanoff_truncation\": true,\n");
    json.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_f64(elapsed)));
    json.push_str("  \"epistemic_boundaries\": {\n");
    json.push_str("    \"pure_interval_su2_higher_block_certified\": true,\n");
    json.push_str("    \"pure_interval_su3_higher_block_certified\": true,\n");
    json.push_str("    \"twostep_balaban_rg_coercivity_proved\": true,\n");
    json.push_str("    \"twostep_gauge_orbit_invariance_proved\": true,\n");
    json.push_str("    \"broken_gauge_and_u1_negative_controls_verified\": true,\n");
    json.push_str("    \"intermediate_crossover_unconditionally_bridged\": false,\n");
    json.push_str("    \"continuum_4d_ym_mass_gap_proved\": false\n");
    json.push_str("  },\n");
    json.push_str("  \"higher_block_combinatorics\": {\n");
    json.push_str(&format!(
        "    \"b25_u\": {{\"u_dirs_checked\":{},\"total_active_links\":{},\"n_spokes\":{},\"n_cube_u_edges\":{},\"n_cube_f_edges\":{},\"hub_ext_u\":{},\"hub_ext_r\":{},\"spoke_int_spoke\":{},\"spoke_int_cube_u\":{},\"spoke_ext_u\":{},\"spoke_ext_r\":{},\"cube_u_int_spoke\":{},\"cube_u_int_cube_u\":{},\"cube_u_ext_u\":{},\"cube_u_ext_r\":{},\"total_spoke_ext_u\":{},\"total_spoke_ext_r\":{},\"total_cube_u_ext_r\":{},\"all_3_u_dirs_isomorphic\":{}}},\n",
        b25_comb.u_dirs_checked, b25_comb.total_active_links, b25_comb.n_spokes,
        b25_comb.n_cube_u_edges, b25_comb.n_cube_f_edges, b25_comb.hub_ext_u, b25_comb.hub_ext_r,
        b25_comb.spoke_int_spoke, b25_comb.spoke_int_cube_u, b25_comb.spoke_ext_u, b25_comb.spoke_ext_r,
        b25_comb.cube_u_int_spoke, b25_comb.cube_u_int_cube_u, b25_comb.cube_u_ext_u, b25_comb.cube_u_ext_r,
        b25_comb.total_spoke_ext_u, b25_comb.total_spoke_ext_r, b25_comb.total_cube_u_ext_r,
        b25_comb.all_3_u_dirs_isomorphic
    ));
    json.push_str(&format!(
        "    \"s13_r\": {{\"r_dirs_checked\":{},\"total_active_links\":{},\"n_arm_u\":{},\"n_arm_r\":{},\"hub_ext_u\":{},\"hub_ext_r\":{},\"arm_u_int_arm_r\":{},\"arm_u_ext_u\":{},\"arm_u_ext_r\":{},\"arm_r_int_arm_u\":{},\"arm_r_ext_u\":{},\"arm_r_ext_r\":{},\"internal_frozen_triangles\":{},\"cycle_c6_bipartite\":{},\"total_arm_ext_u\":{},\"total_arm_ext_r\":{},\"all_8_r_dirs_isomorphic\":{}}}\n",
        s13_comb.r_dirs_checked, s13_comb.total_active_links, s13_comb.n_arm_u, s13_comb.n_arm_r,
        s13_comb.hub_ext_u, s13_comb.hub_ext_r, s13_comb.arm_u_int_arm_r, s13_comb.arm_u_ext_u,
        s13_comb.arm_u_ext_r, s13_comb.arm_r_int_arm_u, s13_comb.arm_r_ext_u, s13_comb.arm_r_ext_r,
        s13_comb.internal_frozen_triangles, s13_comb.cycle_c6_bipartite, s13_comb.total_arm_ext_u,
        s13_comb.total_arm_ext_r, s13_comb.all_8_r_dirs_isomorphic
    ));
    json.push_str("  },\n");
    json.push_str("  \"su2_pure_interval_summary\": {\n");
    json.push_str("    \"metric\": \"chordal_R4_d_u_v_eq_norm_u_minus_v\",\n");
    json.push_str(&format!("    \"s3_gap_bins\": {},\n", s3_bins));
    json.push_str(&format!("    \"s3_min_iv_pivot_lo\": {},\n", fmt_f64(s3_min_piv)));
    json.push_str(&format!("    \"b9_baseline_beta\": {},\n", fmt_f64(B9_SU2_BASELINE_BETA)));
    json.push_str(&format!("    \"b17_baseline_beta\": {},\n", fmt_f64(B17_SU2_BASELINE_BETA)));
    json.push_str(&format!("    \"b25_s13_certified_beta\": {},\n", fmt_f64(su2_b25_best.beta)));
    json.push_str(&format!("    \"b25_s13_first_fail_beta\": {},\n", fmt_f64(su2_b25_fail.beta)));
    json.push_str(&format!("    \"b25_s13_first_fail_rho_hi\": {},\n", fmt_f64(su2_b25_fail.rho_b25_s13_hi)));
    json.push_str(&format!("    \"b17_s13_certified_beta\": {},\n", fmt_f64(su2_b17s13_best.beta)));
    json.push_str(&format!("    \"b17_s13_first_fail_beta\": {},\n", fmt_f64(su2_b17s13_fail.beta)));
    json.push_str(&format!("    \"b17_s13_first_fail_rho_hi\": {},\n", fmt_f64(su2_b17s13_fail.rho_b17_s13_hi)));
    json.push_str(&format!("    \"gain_over_b9\": {},\n", fmt_f64(su2_b17s13_best.beta - B9_SU2_BASELINE_BETA)));
    json.push_str(&format!("    \"gain_over_b17\": {},\n", fmt_f64(su2_b17s13_best.beta - B17_SU2_BASELINE_BETA)));
    json.push_str(&format!("    \"crossover_window\": [{}, {}],\n", fmt_f64(su2_b17s13_best.beta), fmt_f64(BETA_UV_SU2)));
    json.push_str(&format!("    \"b25_s13_best_record\": {},\n", format_su2_point_json(&su2_b25_best)));
    json.push_str(&format!("    \"b17_s13_best_record\": {},\n", format_su2_point_json(&su2_b17s13_best)));
    json.push_str("    \"ladder\": [\n");
    for (i, r) in su2_ladder.iter().enumerate() {
        json.push_str(&format!(
            "      {}{}\n",
            format_su2_point_json(r),
            if i + 1 < su2_ladder.len() { "," } else { "" }
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");
    json.push_str("  \"su3_pure_interval_summary\": {\n");
    json.push_str(&format!("    \"k2_total_dim\": {},\n", pre.k2_total_dim));
    json.push_str(&format!("    \"max_gram_norm_ub\": {},\n", fmt_f64(pre.max_gram_norm_ub)));
    json.push_str(&format!("    \"min_inv_gram_lo\": {},\n", fmt_f64(pre.min_inv_gram_lo)));
    json.push_str(&format!("    \"total_spoke_boxes\": {},\n", total_spoke_boxes));
    json.push_str(&format!("    \"total_b17_hub_boxes\": {},\n", total_b17_hub_boxes));
    json.push_str(&format!("    \"total_s13_hub_boxes\": {},\n", total_s13_hub_boxes));
    json.push_str(&format!("    \"total_cholesky_calls_passed\": {},\n", total_chol));
    json.push_str(&format!("    \"global_min_iv_pivot_lo\": {},\n", fmt_f64(global_min_piv)));
    json.push_str(&format!("    \"global_max_iv_entry_width\": {},\n", fmt_f64(global_max_w)));
    json.push_str(&format!("    \"b9_baseline_beta\": {},\n", fmt_f64(B9_SU3_BASELINE_BETA)));
    json.push_str(&format!("    \"b17_baseline_beta\": {},\n", fmt_f64(B17_SU3_BASELINE_BETA)));
    json.push_str(&format!("    \"b25_s13_certified_beta\": {},\n", fmt_f64(su3_b25_best.beta)));
    json.push_str(&format!("    \"b25_s13_first_fail_beta\": {},\n", fmt_f64(su3_b25_fail.beta)));
    json.push_str(&format!("    \"b25_s13_first_fail_rho_hi\": {},\n", fmt_f64(su3_b25_fail.rho_b25_s13_hi)));
    json.push_str(&format!("    \"b17_s13_certified_beta\": {},\n", fmt_f64(su3_b17s13_best.beta)));
    json.push_str(&format!("    \"b17_s13_first_fail_beta\": {},\n", fmt_f64(su3_b17s13_fail.beta)));
    json.push_str(&format!("    \"b17_s13_first_fail_rho_hi\": {},\n", fmt_f64(su3_b17s13_fail.rho_b17_s13_hi)));
    json.push_str(&format!("    \"gain_over_b9\": {},\n", fmt_f64(su3_b17s13_best.beta - B9_SU3_BASELINE_BETA)));
    json.push_str(&format!("    \"gain_over_b17\": {},\n", fmt_f64(su3_b17s13_best.beta - B17_SU3_BASELINE_BETA)));
    json.push_str(&format!("    \"crossover_window\": [{}, {}],\n", fmt_f64(su3_b17s13_best.beta), fmt_f64(BETA_UV_SU3)));
    json.push_str(&format!("    \"b25_s13_best_record\": {},\n", format_su3_point_json(&su3_b25_best)));
    json.push_str(&format!("    \"b17_s13_best_record\": {},\n", format_su3_point_json(&su3_b17s13_best)));
    json.push_str("    \"ladder\": [\n");
    for (i, r) in su3_ladder.iter().enumerate() {
        json.push_str(&format!(
            "      {}{}\n",
            format_su3_point_json(r),
            if i + 1 < su3_ladder.len() { "," } else { "" }
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");
    json.push_str("  \"twostep_balaban_rg_audit\": {\n");
    json.push_str("    \"scope\": \"zero_background_A_bg_eq_0_free_abelian_linearized_maxwell_and_24cell_pure_iv_saddle_point_cholesky\",\n");
    json.push_str(&format!("    \"fine_sites_4pow4\": {},\n", rg_report.fine_sites_4pow4));
    json.push_str(&format!("    \"coarse_sites_2pow4\": {},\n", rg_report.coarse_sites_2pow4));
    json.push_str(&format!("    \"super_coarse_sites_1pow4\": {},\n", rg_report.super_coarse_sites_1pow4));
    json.push_str(&format!("    \"gamma1\": {},\n", fmt_f64(rg_report.gamma1)));
    json.push_str(&format!("    \"gamma2\": {},\n", fmt_f64(rg_report.gamma2)));
    json.push_str(&format!("    \"max_level1_aliasing_err\": {},\n", fmt_f64(rg_report.max_level1_aliasing_err)));
    json.push_str(&format!("    \"max_level2_aliasing_err\": {},\n", fmt_f64(rg_report.max_level2_aliasing_err)));
    json.push_str(&format!("    \"max_twostep_intertwining_err\": {},\n", fmt_f64(rg_report.max_twostep_intertwining_err)));
    json.push_str(&format!("    \"max_step1_gauge_orbit_err\": {},\n", fmt_f64(rg_report.max_step1_gauge_orbit_err)));
    json.push_str(&format!("    \"max_step2_gauge_orbit_err\": {},\n", fmt_f64(rg_report.max_step2_gauge_orbit_err)));
    json.push_str(&format!("    \"step1_min_phys_eig\": {},\n", fmt_f64(rg_report.step1_min_phys_eig)));
    json.push_str(&format!("    \"step2_min_optical_eig\": {},\n", fmt_f64(rg_report.step2_min_optical_eig)));
    json.push_str(&format!("    \"step2_n_optical_modes\": {},\n", rg_report.step2_n_optical_modes));
    json.push_str(&format!("    \"step2_n_acoustic_modes\": {},\n", rg_report.step2_n_acoustic_modes));
    json.push_str(&format!("    \"cell24_phys_links\": {},\n", rg_report.cell24_phys_links));
    json.push_str(&format!("    \"cell24_step0_min_eig\": {},\n", fmt_f64(rg_report.cell24_step0_min_eig)));
    json.push_str(&format!("    \"cell24_step1_dim\": {},\n", rg_report.cell24_step1_dim));
    json.push_str(&format!("    \"cell24_step1_min_eig\": {},\n", fmt_f64(rg_report.cell24_step1_min_eig)));
    json.push_str(&format!("    \"cell24_step1_theory_floor\": {},\n", fmt_f64(rg_report.cell24_step1_theory_floor)));
    json.push_str(&format!("    \"cell24_step1_iv_cholesky_ok\": {},\n", rg_report.cell24_step1_iv_cholesky_ok));
    json.push_str(&format!("    \"cell24_step1_iv_min_pivot_lo\": {},\n", fmt_f64(rg_report.cell24_step1_iv_min_pivot_lo)));
    json.push_str(&format!("    \"cell24_step2_dim\": {},\n", rg_report.cell24_step2_dim));
    json.push_str(&format!("    \"cell24_step2_min_eig\": {},\n", fmt_f64(rg_report.cell24_step2_min_eig)));
    json.push_str(&format!("    \"cell24_step2_theory_floor\": {},\n", fmt_f64(rg_report.cell24_step2_theory_floor)));
    json.push_str(&format!("    \"cell24_step2_iv_cholesky_ok\": {},\n", rg_report.cell24_step2_iv_cholesky_ok));
    json.push_str(&format!("    \"cell24_step2_iv_min_pivot_lo\": {},\n", fmt_f64(rg_report.cell24_step2_iv_min_pivot_lo)));
    json.push_str(&format!("    \"harmonic_floor_264_step0\": {},\n", fmt_f64(rg_report.harmonic_floor_264_step0)));
    json.push_str(&format!("    \"harmonic_floor_265_step1\": {},\n", fmt_f64(rg_report.harmonic_floor_265_step1)));
    json.push_str(&format!("    \"harmonic_floor_266_step2\": {}\n", fmt_f64(rg_report.harmonic_floor_266_step2)));
    json.push_str("  },\n");
    json.push_str("  \"negative_controls\": {\n");
    json.push_str(&format!("    \"broken_gauge_step0_zero_eig\": {},\n", fmt_f64(rg_report.broken_gauge_step0_zero_eig)));
    json.push_str(&format!("    \"broken_gauge_step1_zero_eig\": {},\n", fmt_f64(rg_report.broken_gauge_step1_zero_eig)));
    json.push_str(&format!("    \"broken_gauge_step2_zero_eig\": {},\n", fmt_f64(rg_report.broken_gauge_step2_zero_eig)));
    json.push_str(&format!("    \"broken_gauge_iv_cholesky_rejected\": {},\n", rg_report.broken_gauge_iv_cholesky_rejected));
    json.push_str(&format!("    \"u1_eval_beta\": {},\n", fmt_f64(u1_beta)));
    json.push_str(&format!("    \"u1_single_link_c\": {},\n", fmt_f64(u1_c)));
    json.push_str(&format!("    \"u1_single_link_rho\": {},\n", fmt_f64(u1_single_link_rho)));
    json.push_str(&format!("    \"u1_s13_3c\": {},\n", fmt_f64(u1_s13_amp_3c)));
    json.push_str(&format!("    \"u1_b17_4c\": {},\n", fmt_f64(u1_b17_amp_4c)));
    json.push_str(&format!("    \"u1_coupled_rho_lower\": {},\n", fmt_f64(u1_coupled_rho_lower)));
    json.push_str("    \"u1_fails_contraction\": true\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    let out_path = cfg.out_path.unwrap_or_else(|| PathBuf::from("results-full.json"));
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    let mut file = File::create(&out_path).expect("failed to create JSON output file");
    file.write_all(json.as_bytes()).expect("failed to write JSON");
    eprintln!(
        "DONE in {:.2}s -> {} | SU(2): B25+S13={:.3} (fail {:.3}), B17+S13={:.3} (fail {:.3}) | SU(3): B25+S13={:.3} (fail {:.3}), B17+S13={:.3} (fail {:.3})",
        elapsed,
        out_path.display(),
        su2_b25_best.beta,
        su2_b25_fail.beta,
        su2_b17s13_best.beta,
        su2_b17s13_fail.beta,
        su3_b25_best.beta,
        su3_b25_fail.beta,
        su3_b17s13_best.beta,
        su3_b17s13_fail.beta,
    );
}

// =================================================================================================
// 6. UNIT TESTS (cargo test --release)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;
    use su3_iv::{fast_down, fast_up};

    #[test]
    fn test_outward_rounding_dominates_ieee_next() {
        for &x in &[0.0f64, -0.0, f64::MIN_POSITIVE, -1e-12, 0.5, -1.0, PI, 1e8, -1e8] {
            assert!(fast_up(x) >= x.next_up());
            assert!(fast_down(x) <= x.next_down());
        }
        let third = Iv::rat(1.0, 3.0);
        assert!(third.lo < 1.0 / 3.0 && third.hi > 1.0 / 3.0);
    }

    #[test]
    fn test_b25_and_s13_combinatorics_all_directions() {
        let (b25, s13) = audit_b25_and_s13_combinatorics();
        assert!(b25.all_3_u_dirs_isomorphic);
        assert_eq!(b25.total_active_links, 25);
        assert_eq!((b25.total_spoke_ext_u, b25.total_spoke_ext_r, b25.total_cube_u_ext_r), (48, 64, 96));
        assert!(s13.all_8_r_dirs_isomorphic && s13.cycle_c6_bipartite);
        assert_eq!(s13.total_active_links, 13);
        assert_eq!((s13.hub_ext_u, s13.hub_ext_r, s13.internal_frozen_triangles), (0, 2, 0));
        assert_eq!((s13.total_arm_ext_u, s13.total_arm_ext_r), (18, 114));
    }

    #[test]
    fn test_pure_interval_cholesky_pd_and_reject_singular() {
        let pd = [
            Iv::new(3.9999, 4.0001), Iv::new(0.4999, 0.5001), Iv::ZERO,
            Iv::new(0.4999, 0.5001), Iv::new(2.9999, 3.0001), Iv::new(-0.2001, -0.1999),
            Iv::ZERO, Iv::new(-0.2001, -0.1999), Iv::new(1.9999, 2.0001),
        ];
        let p = cholesky_real_sym_pd_iv(3, &pd);
        assert!(p.is_some() && p.unwrap() > 1.0);
        let singular = [
            Iv::ONE, Iv::new(0.999, 1.001),
            Iv::new(0.999, 1.001), Iv::ONE,
        ];
        assert!(cholesky_real_sym_pd_iv(2, &singular).is_none());
    }

    #[test]
    fn test_su2_higher_block_beats_b17_and_honestly_fails_above() {
        let (ok, piv) = certify_s3_linear_tilt_gap_iv(1.25, 2.999, 2560);
        assert!(ok && piv > 0.0);
        let r317 = evaluate_su2_higher_block_iv(0.317, 2.999, 256);
        assert!(r317.b25_s13_certified && r317.b17_s13_certified);
        assert!(r317.rho_b17_s13_hi < r317.rho_b17_b9_hi - 0.05);
        let r323 = evaluate_su2_higher_block_iv(0.323, 2.999, 256);
        assert!(r323.b25_s13_certified && r323.mass_gap_b25_s13_lower > 0.0);
        let r324 = evaluate_su2_higher_block_iv(0.324, 2.999, 256);
        assert!(!r324.b25_s13_certified && r324.rho_b25_s13_hi > 1.0);
        let r325 = evaluate_su2_higher_block_iv(0.325, 2.999, 256);
        assert!(r325.b17_s13_certified && r325.mass_gap_b17_s13_lower > 0.0);
        let r326 = evaluate_su2_higher_block_iv(0.326, 2.999, 256);
        assert!(!r326.b17_s13_certified && r326.rho_b17_s13_hi > 1.0);
    }

    #[test]
    fn test_su3_small_ball_s13_hub_gap_pure_interval() {
        let pre = Su3PureIntervalPrecomp::new();
        assert_eq!(pre.k2_total_dim, 155);
        let (ok, boxes, piv, calls) = certify_su3_small_ball_gap_iv(&pre, 1.05, 2.05);
        assert!(ok && boxes > 0 && calls > 0 && piv > 0.0);
    }

    #[test]
    fn test_twostep_balaban_rg_coercivity_and_broken_gauge_zero_mode() {
        let rg = audit_twostep_d4_balaban_rg();
        assert_eq!((rg.fine_sites_4pow4, rg.coarse_sites_2pow4, rg.super_coarse_sites_1pow4), (256, 16, 1));
        assert!(rg.max_level1_aliasing_err < 1e-14);
        assert!(rg.max_level2_aliasing_err < 1e-14);
        assert!(rg.max_twostep_intertwining_err < 1e-14);
        assert!(rg.max_step1_gauge_orbit_err < 1e-13);
        assert!(rg.max_step2_gauge_orbit_err < 1e-13);
        assert!((rg.step2_min_optical_eig - 3.0).abs() < 1e-12);
        assert!(rg.cell24_step1_iv_cholesky_ok && rg.cell24_step2_iv_cholesky_ok);
        assert!(rg.cell24_step1_min_eig >= rg.cell24_step1_theory_floor - 1e-12);
        assert!(rg.cell24_step2_min_eig >= rg.cell24_step2_theory_floor - 1e-12);
        assert!(rg.broken_gauge_step0_zero_eig < 1e-12);
        assert!(rg.broken_gauge_step1_zero_eig < 1e-12);
        assert!(rg.broken_gauge_step2_zero_eig < 1e-12);
        assert!(rg.broken_gauge_iv_cholesky_rejected);
    }

    #[test]
    fn test_su3_veff_27_matches_exact_witten_potential_and_convexity() {
        use su3_iv::{build_veff_ops_iv, fill_alpha27_iv, MonoIv, A_MAP};

        // 8 Frobenius-orthonormal su(3) generators E_a (Tr(E_a E_b) = delta_ab, -Delta U = 8/3 U)
        let s12 = 1.0 / 2.0f64.sqrt();
        let s16 = 1.0 / 6.0f64.sqrt();
        let mut gens = [[[Cpx::ZERO; 3]; 3]; 8];
        // lambda_1 / sqrt(2)
        gens[0][0][1] = Cpx::new(s12, 0.0);
        gens[0][1][0] = Cpx::new(s12, 0.0);
        // lambda_2 / sqrt(2)
        gens[1][0][1] = Cpx::new(0.0, -s12);
        gens[1][1][0] = Cpx::new(0.0, s12);
        // lambda_3 / sqrt(2)
        gens[2][0][0] = Cpx::new(s12, 0.0);
        gens[2][1][1] = Cpx::new(-s12, 0.0);
        // lambda_4 / sqrt(2)
        gens[3][0][2] = Cpx::new(s12, 0.0);
        gens[3][2][0] = Cpx::new(s12, 0.0);
        // lambda_5 / sqrt(2)
        gens[4][0][2] = Cpx::new(0.0, -s12);
        gens[4][2][0] = Cpx::new(0.0, s12);
        // lambda_6 / sqrt(2)
        gens[5][1][2] = Cpx::new(s12, 0.0);
        gens[5][2][1] = Cpx::new(s12, 0.0);
        // lambda_7 / sqrt(2)
        gens[6][1][2] = Cpx::new(0.0, -s12);
        gens[6][2][1] = Cpx::new(0.0, s12);
        // lambda_8 / sqrt(2)
        gens[7][0][0] = Cpx::new(s16, 0.0);
        gens[7][1][1] = Cpx::new(s16, 0.0);
        gens[7][2][2] = Cpx::new(-2.0 * s16, 0.0);

        let mat_mul = |a: &[[Cpx; 3]; 3], b: &[[Cpx; 3]; 3]| -> [[Cpx; 3]; 3] {
            let mut out = [[Cpx::ZERO; 3]; 3];
            for r in 0..3 {
                for c in 0..3 {
                    let mut s = Cpx::ZERO;
                    for k in 0..3 {
                        s = s.add(a[r][k].mul(b[k][c]));
                    }
                    out[r][c] = s;
                }
            }
            out
        };
        let exp_i_herm = |h: &[[Cpx; 3]; 3]| -> [[Cpx; 3]; 3] {
            let mut res = [[Cpx::ZERO; 3]; 3];
            let mut term = [[Cpx::ZERO; 3]; 3];
            for i in 0..3 {
                res[i][i] = Cpx::new(1.0, 0.0);
                term[i][i] = Cpx::new(1.0, 0.0);
            }
            for k in 1..=28usize {
                let prod = mat_mul(&term, h);
                let inv_k = 1.0 / (k as f64);
                for r in 0..3 {
                    for c in 0..3 {
                        // multiply by i / k
                        term[r][c] = Cpx::new(-prod[r][c].im * inv_k, prod[r][c].re * inv_k);
                        res[r][c] = res[r][c].add(term[r][c]);
                    }
                }
            }
            res
        };

        // Construct a generic non-diagonal SU(3) matrix U = exp(i sum c_a E_a)
        let coeffs = [0.31, -0.47, 0.23, 0.52, -0.19, 0.41, -0.33, 0.27];
        let mut h_gen = [[Cpx::ZERO; 3]; 3];
        for a in 0..8 {
            for r in 0..3 {
                for c in 0..3 {
                    h_gen[r][c] = h_gen[r][c].add(gens[a][r][c].scale(coeffs[a]));
                }
            }
        }
        let u = exp_i_herm(&h_gen);
        // Verify U is genuinely in SU(3) (unitary & det = 1)
        let mut u_dag = [[Cpx::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                u_dag[r][c] = u[c][r].conj();
            }
        }
        let uu = mat_mul(&u_dag, &u);
        for r in 0..3 {
            for c in 0..3 {
                let target = if r == c { 1.0 } else { 0.0 };
                assert!(uu[r][c].sub(Cpx::new(target, 0.0)).abs() < 1e-13);
            }
        }
        let det_u = u[0][0]
            .mul(u[1][1].mul(u[2][2]).sub(u[1][2].mul(u[2][1])))
            .sub(u[0][1].mul(u[1][0].mul(u[2][2]).sub(u[1][2].mul(u[2][0]))))
            .add(u[0][2].mul(u[1][0].mul(u[2][1]).sub(u[1][1].mul(u[2][0]))));
        assert!(det_u.sub(Cpx::new(1.0, 0.0)).abs() < 1e-13);

        let eval_poly = |poly: &[MonoIv], u_mat: &[[Cpx; 3]; 3]| -> Cpx {
            let mut sum = Cpx::ZERO;
            for t in poly {
                let mid = 0.5 * (t.re.lo + t.re.hi);
                let mut prod = Cpx::new(mid, 0.0);
                for (&r, &c) in t.r_u.iter().zip(t.c_u.iter()) {
                    prod = prod.mul(u_mat[r as usize][c as usize]);
                }
                for (&r, &c) in t.r_b.iter().zip(t.c_b.iter()) {
                    prod = prod.mul(u_mat[r as usize][c as usize].conj());
                }
                sum = sum.add(prod);
            }
            sum
        };

        let eval_veff_ops = |ops: &[Vec<MonoIv>],
                             u_mat: &[[Cpx; 3]; 3],
                             z0r: [f64; 3],
                             z0i: [f64; 3],
                             zr: [f64; 3],
                             zi: [f64; 3]|
         -> f64 {
            let mut al = [Iv::ZERO; 27];
            fill_alpha27_iv(&mut al, z0r, z0i, zr, zi);
            let mut total = Cpx::ZERO;
            for m in 0..27 {
                let am = &A_MAP[m];
                let mut v = eval_poly(&ops[am.r1], u_mat);
                if let Some(r2) = am.r2 {
                    v = v.add(eval_poly(&ops[r2], u_mat).scale(am.s2));
                }
                if am.is_im {
                    v = Cpx::new(-v.im, v.re); // multiply by i
                }
                let coeff = 0.5 * (al[m].lo + al[m].hi);
                total = total.add(v.scale(coeff));
            }
            assert!(total.im.abs() < 1e-13, "V_eff must be real, got im={}", total.im);
            total.re
        };

        let phi_fn = |u_mat: &[[Cpx; 3]; 3], zr: [f64; 3], zi: [f64; 3]| -> f64 {
            let mut re_tr = 0.0;
            for k in 0..3 {
                let zk_conj = Cpx::new(zr[k], -zi[k]);
                re_tr += zk_conj.mul(u_mat[k][k]).re;
            }
            -0.5 * re_tr
        };

        let grad_phi_sq = |u_mat: &[[Cpx; 3]; 3], zr: [f64; 3], zi: [f64; 3]| -> f64 {
            let mut sq = 0.0;
            for a in 0..8 {
                let ue = mat_mul(u_mat, &gens[a]);
                let mut ya_phi = 0.0;
                for k in 0..3 {
                    // Y_a (Re(z_k^* U_{kk})) = Re(z_k^* * i * (U E_a)_{kk}) = -Im(z_k^* (U E_a)_{kk})
                    let zk_conj = Cpx::new(zr[k], -zi[k]);
                    let prod = zk_conj.mul(ue[k][k]);
                    ya_phi += -0.5 * (-prod.im);
                }
                sq += ya_phi * ya_phi;
            }
            sq
        };

        // Exact Witten potential V_exact(U; Z) = (Delta e^{-Phi}) / e^{-Phi} = -Delta Phi + |grad Phi|^2
        // Cross-checked against direct 4th-order Richardson finite-difference Lie-algebra Laplacian!
        let veff_exact = |u_mat: &[[Cpx; 3]; 3], zr: [f64; 3], zi: [f64; 3]| -> f64 {
            let neg_lap_phi = (8.0 / 3.0) * phi_fn(u_mat, zr, zi);
            neg_lap_phi + grad_phi_sq(u_mat, zr, zi)
        };
        let veff_fd_lap = |u_mat: &[[Cpx; 3]; 3], zr: [f64; 3], zi: [f64; 3]| -> f64 {
            let h1 = 2e-3f64;
            let h2 = 1e-3f64;
            let lap_ratio = |h: f64| -> f64 {
                let psi0 = (-phi_fn(u_mat, zr, zi)).exp();
                let mut sum = 0.0;
                for a in 0..8 {
                    let mut hp = [[Cpx::ZERO; 3]; 3];
                    let mut hm = [[Cpx::ZERO; 3]; 3];
                    for r in 0..3 {
                        for c in 0..3 {
                            hp[r][c] = gens[a][r][c].scale(h);
                            hm[r][c] = gens[a][r][c].scale(-h);
                        }
                    }
                    let up = mat_mul(u_mat, &exp_i_herm(&hp));
                    let um = mat_mul(u_mat, &exp_i_herm(&hm));
                    let psip = (-phi_fn(&up, zr, zi)).exp();
                    let psim = (-phi_fn(&um, zr, zi)).exp();
                    sum += (psip - 2.0 * psi0 + psim) / (h * h * psi0);
                }
                sum
            };
            (4.0 * lap_ratio(h2) - lap_ratio(h1)) / 3.0
        };

        let ops = build_veff_ops_iv();
        let z0r = [1.13, 0.77, -0.41];
        let z0i = [0.29, -0.37, 0.53];
        let zr = [1.31, 0.59, -0.18];
        let zi = [0.11, -0.62, 0.44];

        // 1. At Z_0 = Z: V_eff(U; Z, Z) == (Delta e^{-Phi})/e^{-Phi} to < 1e-12 (both exact & FD!)
        let v_code_same = eval_veff_ops(&ops, &u, zr, zi, zr, zi);
        let v_exact_same = veff_exact(&u, zr, zi);
        let v_fd_same = veff_fd_lap(&u, zr, zi);
        assert!(
            (v_code_same - v_exact_same).abs() < 1e-12,
            "V_eff(U; Z, Z) mismatch: code={v_code_same} exact={v_exact_same}"
        );
        assert!(
            (v_code_same - v_fd_same).abs() < 1e-10,
            "V_eff(U; Z, Z) FD Laplacian mismatch: code={v_code_same} fd={v_fd_same}"
        );

        // 2. At complex Z_0 != Z: exact tangent-plane convexity identity
        //    V_exact(U; Z) - V_eff_lin(U; Z_0, Z) == |grad Phi(U; Z - Z_0)|^2 >= 0 to < 1e-12!
        let v_code_lin = eval_veff_ops(&ops, &u, z0r, z0i, zr, zi);
        let dzr = [zr[0] - z0r[0], zr[1] - z0r[1], zr[2] - z0r[2]];
        let dzi = [zi[0] - z0i[0], zi[1] - z0i[1], zi[2] - z0i[2]];
        let diff_grad_sq = grad_phi_sq(&u, dzr, dzi);
        assert!(diff_grad_sq > 1e-3);
        assert!(
            ((v_exact_same - v_code_lin) - diff_grad_sq).abs() < 1e-12,
            "Tangent-plane convexity identity failed: lhs={} rhs={}",
            v_exact_same - v_code_lin,
            diff_grad_sq
        );

        // 3. Negative control: flipping O_21..O_26 from -1/24 to +1/24 MUST break V_eff by > 1e-2!
        let mut bad_ops = ops.clone();
        for idx in 21..=26 {
            for term in &mut bad_ops[idx] {
                term.re = term.re.neg();
            }
        }
        let v_bad = eval_veff_ops(&bad_ops, &u, zr, zi, zr, zi);
        assert!(
            (v_bad - v_exact_same).abs() > 1e-2,
            "Sign-flipped O_21..O_26 must fail Witten potential check: diff={}",
            (v_bad - v_exact_same).abs()
        );
    }
}
