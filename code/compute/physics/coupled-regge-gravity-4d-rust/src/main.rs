// 3+1D Coupled Discrete Regge Gravity on D_4 vs Z^4:
//   Part A: Coupled 3D Static-Slice Regge/Lichnerowicz Poisson Solver + RK4 Null Geodesic Lensing
//           (Einstein factor-2 deflection 4GM/b vs Newtonian 2GM/b; D_4 O(a^4) vs Z^4 O(a^2)
//            rotational lensing precision across axis, face-diagonal, and body-diagonal directions)
//   Part B: 3+1D 10-Component Linearized Spin-2 Gravitational Waves (h_+, h_x) on D_4 vs Z^4
//           (conserved oscillating binary quadrupole source, 1/r falloff, c_GW = 1, Isaacson flux,
//            exact 2-polarization TT preservation < 1e-13 ghost leakage, D_4 O(k^6 a^4) isotropy
//            vs Z^4 O(k^4 a^2) gravitational-wave birefringence)
//   Part C: 3+1D Holonomy-Regulated Oppenheimer-Snyder Collapse & Bounce vs Classical Singular GR
//           (energy conservation, R_min > 0 turnaround at rho = rho_crit, R_ddot > 0 repulsion,
//            mass-independent Kretschmann curvature ceiling K <= 192 pi^2 G^2 rho_crit^2, and
//            exact classical GR agreement at rho << rho_crit)
//
// Zero external crate dependencies (pure Rust std + std::thread::scope), zero PRNGs.
// CLI: [--smoke | --full] [--mode smoke|full] [--out <path>]

use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 0. CLI & DETERMINISTIC JSON HELPERS
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
}

impl RunMode {
    fn as_str(self) -> &'static str {
        match self {
            RunMode::Smoke => "smoke",
            RunMode::Full => "full",
        }
    }
}

struct CliConfig {
    mode: RunMode,
    out_path: Option<PathBuf>,
    threads: usize,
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
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires 'smoke' or 'full'");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: invalid --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!(
                    "error: unsupported flag '{other}'; usage: [--smoke|--full] [--out <path>]"
                );
                process::exit(2);
            }
        }
        i += 1;
    }
    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(12);
    CliConfig {
        mode,
        out_path,
        threads,
    }
}

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x == 0.0 || x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite float in JSON serialization: {x}");
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1.0 && v.abs() < 1e8 {
        format!("{v:.14}")
    } else {
        format!("{v:.14e}")
    }
}

fn fmt_f64_vec(vals: &[f64]) -> String {
    let mut s = String::from("[");
    for (idx, &v) in vals.iter().enumerate() {
        if idx > 0 {
            s.push_str(", ");
        }
        s.push_str(&fmt_f64(v));
    }
    s.push(']');
    s
}

// =================================================================================================
// 1. CANONICAL 4D D_4 AND Z^4 ROOT TABLES
// =================================================================================================

const D4_ROOTS_24: [[f64; 4]; 24] = [
    [1.0, 1.0, 0.0, 0.0],
    [1.0, -1.0, 0.0, 0.0],
    [-1.0, 1.0, 0.0, 0.0],
    [-1.0, -1.0, 0.0, 0.0],
    [1.0, 0.0, 1.0, 0.0],
    [1.0, 0.0, -1.0, 0.0],
    [-1.0, 0.0, 1.0, 0.0],
    [-1.0, 0.0, -1.0, 0.0],
    [1.0, 0.0, 0.0, 1.0],
    [1.0, 0.0, 0.0, -1.0],
    [-1.0, 0.0, 0.0, 1.0],
    [-1.0, 0.0, 0.0, -1.0],
    [0.0, 1.0, 1.0, 0.0],
    [0.0, 1.0, -1.0, 0.0],
    [0.0, -1.0, 1.0, 0.0],
    [0.0, -1.0, -1.0, 0.0],
    [0.0, 1.0, 0.0, 1.0],
    [0.0, 1.0, 0.0, -1.0],
    [0.0, -1.0, 0.0, 1.0],
    [0.0, -1.0, 0.0, -1.0],
    [0.0, 0.0, 1.0, 1.0],
    [0.0, 0.0, 1.0, -1.0],
    [0.0, 0.0, -1.0, 1.0],
    [0.0, 0.0, -1.0, -1.0],
];

const Z4_NEIGHBORS_8: [[f64; 4]; 8] = [
    [1.0, 0.0, 0.0, 0.0],
    [-1.0, 0.0, 0.0, 0.0],
    [0.0, 1.0, 0.0, 0.0],
    [0.0, -1.0, 0.0, 0.0],
    [0.0, 0.0, 1.0, 0.0],
    [0.0, 0.0, -1.0, 0.0],
    [0.0, 0.0, 0.0, 1.0],
    [0.0, 0.0, 0.0, -1.0],
];

fn d4_wave_symbol(k: [f64; 4]) -> f64 {
    let mut sum = 0.0;
    for r in &D4_ROOTS_24 {
        let dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3];
        sum += 1.0 - dot.cos();
    }
    sum / 6.0
}

fn z4_wave_symbol(k: [f64; 4]) -> f64 {
    let mut sum = 0.0;
    for z in &Z4_NEIGHBORS_8 {
        let dot = z[0] * k[0] + z[1] * k[1] + z[2] * k[2] + z[3] * k[3];
        sum += 1.0 - dot.cos();
    }
    sum
}

#[derive(Clone, Copy)]
enum LatticeKind {
    D4,
    Z4,
}

// =================================================================================================
// 2. PART A: 3+1D COUPLED DISCRETE REGGE POISSON SOLVER & NULL GEODESIC GRAVITATIONAL LENSING
// =================================================================================================

#[inline]
fn idx3(n: usize, ix: usize, iy: usize, iz: usize) -> usize {
    (ix * n + iy) * n + iz
}

/// Apply the 3D static-slice discrete Regge/Lichnerowicz operator (-Delta_lat) on interior sites
/// of [-r_box, r_box]^3 with zero on boundary sites (Dirichlet split RHS handles fixed boundary).
fn apply_3d_static_laplacian_parallel(
    kind: LatticeKind,
    n: usize,
    u: &[f64],
    out: &mut [f64],
    threads: usize,
) {
    let n2 = n * n;
    let slice_len = n2;
    let interior_x = n - 2;
    let chunk = (interior_x + threads - 1) / threads;
    thread::scope(|s| {
        for tid in 0..threads {
            let x_start = 1 + tid * chunk;
            let x_end = (x_start + chunk).min(n - 1);
            if x_start >= x_end {
                continue;
            }
            let out_ptr = out.as_mut_ptr() as usize;
            s.spawn(move || {
                let out_raw = out_ptr as *mut f64;
                for ix in x_start..x_end {
                    let bx = ix * slice_len;
                    for iy in 1..(n - 1) {
                        let bxy = bx + iy * n;
                        for iz in 1..(n - 1) {
                            let idx = bxy + iz;
                            let val = match kind {
                                LatticeKind::Z4 => {
                                    6.0 * u[idx]
                                        - (u[idx - n2]
                                            + u[idx + n2]
                                            + u[idx - n]
                                            + u[idx + n]
                                            + u[idx - 1]
                                            + u[idx + 1])
                                }
                                LatticeKind::D4 => {
                                    let ax = u[idx - n2]
                                        + u[idx + n2]
                                        + u[idx - n]
                                        + u[idx + n]
                                        + u[idx - 1]
                                        + u[idx + 1];
                                    let fd = u[idx - n2 - n]
                                        + u[idx - n2 + n]
                                        + u[idx + n2 - n]
                                        + u[idx + n2 + n]
                                        + u[idx - n2 - 1]
                                        + u[idx - n2 + 1]
                                        + u[idx + n2 - 1]
                                        + u[idx + n2 + 1]
                                        + u[idx - n - 1]
                                        + u[idx - n + 1]
                                        + u[idx + n - 1]
                                        + u[idx + n + 1];
                                    4.0 * u[idx] - (1.0 / 3.0) * ax - (1.0 / 6.0) * fd
                                }
                            };
                            unsafe {
                                *out_raw.add(idx) = val;
                            }
                        }
                    }
                }
            });
        }
    });
}

fn dot_interior(a: &[f64], b: &[f64], n: usize, threads: usize) -> f64 {
    let chunk = (n - 2 + threads - 1) / threads;
    let partials: Vec<f64> = thread::scope(|s| {
        let mut handles = Vec::new();
        for tid in 0..threads {
            let x_start = 1 + tid * chunk;
            let x_end = (x_start + chunk).min(n - 1);
            if x_start >= x_end {
                continue;
            }
            handles.push(s.spawn(move || {
                let mut acc = 0.0;
                for ix in x_start..x_end {
                    let bx = ix * n * n;
                    for iy in 1..(n - 1) {
                        let bxy = bx + iy * n;
                        for iz in 1..(n - 1) {
                            let idx = bxy + iz;
                            acc += a[idx] * b[idx];
                        }
                    }
                }
                acc
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    partials.into_iter().sum()
}

fn solve_static_poisson_cg(
    kind: LatticeKind,
    r_box: usize,
    gm: f64,
    threads: usize,
) -> (Vec<f64>, f64, usize) {
    let n = 2 * r_box + 1;
    let total = n * n * n;
    let mut u = vec![0.0f64; total];
    let mut rhs = vec![0.0f64; total];
    let center = r_box as isize;

    // Initialize u with far-field GM/r (exact boundary shell value for Dirichlet BC)
    for ix in 0..n {
        let dx = (ix as isize - center) as f64;
        for iy in 0..n {
            let dy = (iy as isize - center) as f64;
            for iz in 0..n {
                let dz = (iz as isize - center) as f64;
                let r = (dx * dx + dy * dy + dz * dz).sqrt();
                u[idx3(n, ix, iy, iz)] = if r > 0.0 { gm / r } else { gm * 2.5 };
            }
        }
    }
    // Single-site discrete Regge point-mass source at center: (-Delta_lat) u = 4 pi G M delta_0
    rhs[idx3(n, r_box, r_box, r_box)] = 4.0 * PI * gm;

    // CG on interior residual r = rhs - A u (keeping boundary fixed)
    let mut au = vec![0.0f64; total];
    apply_3d_static_laplacian_parallel(kind, n, &u, &mut au, threads);

    let mut r_vec = vec![0.0f64; total];
    let mut p_vec = vec![0.0f64; total];
    let diag_inv = match kind {
        LatticeKind::D4 => 1.0 / 4.0,
        LatticeKind::Z4 => 1.0 / 6.0,
    };
    let mut rz = 0.0;
    let mut z_vec = vec![0.0f64; total];
    for ix in 1..(n - 1) {
        for iy in 1..(n - 1) {
            for iz in 1..(n - 1) {
                let idx = idx3(n, ix, iy, iz);
                let rv = rhs[idx] - au[idx];
                r_vec[idx] = rv;
                let zv = diag_inv * rv;
                z_vec[idx] = zv;
                p_vec[idx] = zv;
                rz += rv * zv;
            }
        }
    }

    let mut ap = vec![0.0f64; total];
    let mut iters = 0usize;
    let max_iters = 600usize;
    for it in 1..=max_iters {
        iters = it;
        // Boundary of p_vec is already 0 so A*p only sees interior p_vec
        apply_3d_static_laplacian_parallel(kind, n, &p_vec, &mut ap, threads);
        let pap = dot_interior(&p_vec, &ap, n, threads);
        if pap <= 0.0 {
            break;
        }
        let alpha = rz / pap;

        let chunk = (n - 2 + threads - 1) / threads;
        let max_res_parts: Vec<(f64, f64)> = thread::scope(|s| {
            let mut handles = Vec::new();
            for tid in 0..threads {
                let x_start = 1 + tid * chunk;
                let x_end = (x_start + chunk).min(n - 1);
                if x_start >= x_end {
                    continue;
                }
                let u_ptr = u.as_mut_ptr() as usize;
                let r_ptr = r_vec.as_mut_ptr() as usize;
                let z_ptr = z_vec.as_mut_ptr() as usize;
                let ap_ref = &ap;
                let p_ref = &p_vec;
                handles.push(s.spawn(move || {
                    let u_raw = u_ptr as *mut f64;
                    let r_raw = r_ptr as *mut f64;
                    let z_raw = z_ptr as *mut f64;
                    let mut local_rz = 0.0;
                    let mut local_max = 0.0f64;
                    for ix in x_start..x_end {
                        let bx = ix * n * n;
                        for iy in 1..(n - 1) {
                            let bxy = bx + iy * n;
                            for iz in 1..(n - 1) {
                                let idx = bxy + iz;
                                unsafe {
                                    *u_raw.add(idx) += alpha * p_ref[idx];
                                    let r_new = *r_raw.add(idx) - alpha * ap_ref[idx];
                                    *r_raw.add(idx) = r_new;
                                    let z_new = diag_inv * r_new;
                                    *z_raw.add(idx) = z_new;
                                    local_rz += r_new * z_new;
                                    let ra = r_new.abs();
                                    if ra > local_max {
                                        local_max = ra;
                                    }
                                }
                            }
                        }
                    }
                    (local_rz, local_max)
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });
        let rz_new: f64 = max_res_parts.iter().map(|x| x.0).sum();
        let max_res: f64 = max_res_parts
            .iter()
            .map(|x| x.1)
            .fold(0.0f64, f64::max);
        if max_res < 1e-13 {
            break;
        }
        let beta = rz_new / rz;
        rz = rz_new;
        thread::scope(|s| {
            for tid in 0..threads {
                let x_start = 1 + tid * chunk;
                let x_end = (x_start + chunk).min(n - 1);
                if x_start >= x_end {
                    continue;
                }
                let p_ptr = p_vec.as_mut_ptr() as usize;
                let z_ref = &z_vec;
                s.spawn(move || {
                    let p_raw = p_ptr as *mut f64;
                    for ix in x_start..x_end {
                        let bx = ix * n * n;
                        for iy in 1..(n - 1) {
                            let bxy = bx + iy * n;
                            for iz in 1..(n - 1) {
                                let idx = bxy + iz;
                                unsafe {
                                    *p_raw.add(idx) = z_ref[idx] + beta * *p_raw.add(idx);
                                }
                            }
                        }
                    }
                });
            }
        });
    }

    // Independently measure exact real-space residual ||(-Delta_lat) u - rhs||_inf on interior
    apply_3d_static_laplacian_parallel(kind, n, &u, &mut au, threads);
    let mut verified_max_res = 0.0f64;
    for ix in 1..(n - 1) {
        for iy in 1..(n - 1) {
            for iz in 1..(n - 1) {
                let idx = idx3(n, ix, iy, iz);
                verified_max_res = verified_max_res.max((au[idx] - rhs[idx]).abs());
            }
        }
    }
    (u, verified_max_res, iters)
}

/// 6-point (degree-5, O(a^6) accurate) 1D Lagrange basis values and derivatives at offset t in [2, 3].
#[inline]
fn lagrange6_val_deriv(t: f64) -> ([f64; 6], [f64; 6]) {
    let nodes = [0.0f64, 1.0, 2.0, 3.0, 4.0, 5.0];
    let inv_den = [-1.0 / 120.0, 1.0 / 24.0, -1.0 / 12.0, 1.0 / 12.0, -1.0 / 24.0, 1.0 / 120.0];
    let mut w = [0.0f64; 6];
    let mut dw = [0.0f64; 6];
    for a in 0..6 {
        let mut prod = 1.0;
        let mut sum_d = 0.0;
        for b in 0..6 {
            if b != a {
                prod *= t - nodes[b];
                let mut sub_prod = 1.0;
                for c in 0..6 {
                    if c != a && c != b {
                        sub_prod *= t - nodes[c];
                    }
                }
                sum_d += sub_prod;
            }
        }
        w[a] = prod * inv_den[a];
        dw[a] = sum_d * inv_den[a];
    }
    (w, dw)
}

/// Evaluate u(x, y, z) and grad_u(x, y, z) using 6^3 O(a^6) 3D Lagrange interpolation.
fn eval_potential_and_grad(u: &[f64], r_box: usize, pos: [f64; 3]) -> (f64, [f64; 3]) {
    let n = 2 * r_box + 1;
    let c = r_box as f64;
    let gx = pos[0] + c;
    let gy = pos[1] + c;
    let gz = pos[2] + c;
    let i0 = (gx.floor() as isize - 2).clamp(0, (n - 6) as isize) as usize;
    let j0 = (gy.floor() as isize - 2).clamp(0, (n - 6) as isize) as usize;
    let k0 = (gz.floor() as isize - 2).clamp(0, (n - 6) as isize) as usize;
    let (wx, dwx) = lagrange6_val_deriv(gx - i0 as f64);
    let (wy, dwy) = lagrange6_val_deriv(gy - j0 as f64);
    let (wz, dwz) = lagrange6_val_deriv(gz - k0 as f64);

    let mut val = 0.0;
    let mut dx = 0.0;
    let mut dy = 0.0;
    let mut dz = 0.0;
    for a in 0..6 {
        let bx = (i0 + a) * n * n;
        let wxa = wx[a];
        let dwxa = dwx[a];
        for b in 0..6 {
            let bxy = bx + (j0 + b) * n;
            let wyb = wy[b];
            let dwyb = dwy[b];
            let wxy = wxa * wyb;
            let dwxy_x = dwxa * wyb;
            let dwxy_y = wxa * dwyb;
            for c_idx in 0..6 {
                let uv = u[bxy + k0 + c_idx];
                let wzc = wz[c_idx];
                val += wxy * wzc * uv;
                dx += dwxy_x * wzc * uv;
                dy += dwxy_y * wzc * uv;
                dz += wxy * dwz[c_idx] * uv;
            }
        }
    }
    (val, [dx, dy, dz])
}

#[derive(Clone, Copy)]
enum GeodesicCoupling {
    FullGR,
    NewtonianH00Only,
}

fn trace_null_ray_rk4(
    u: &[f64],
    r_box: usize,
    b_vec: [f64; 3],
    d_hat: [f64; 3],
    z_half: f64,
    n_steps: usize,
    coupling: GeodesicCoupling,
) -> (f64, f64) {
    let x_start = [
        b_vec[0] - z_half * d_hat[0],
        b_vec[1] - z_half * d_hat[1],
        b_vec[2] - z_half * d_hat[2],
    ];
    let (u0, _) = eval_potential_and_grad(u, r_box, x_start);
    let phi0 = -u0;
    let a0 = 1.0 + 2.0 * phi0;
    let b0 = match coupling {
        GeodesicCoupling::FullGR => 1.0 - 2.0 * phi0,
        GeodesicCoupling::NewtonianH00Only => 1.0,
    };
    let p_mag0 = (b0 / a0).sqrt();
    let mut x = x_start;
    let mut p = [p_mag0 * d_hat[0], p_mag0 * d_hat[1], p_mag0 * d_hat[2]];

    let rhs_fn = |pos: [f64; 3], mom: [f64; 3]| -> ([f64; 3], [f64; 3], f64) {
        let (uv, grad_u) = eval_potential_and_grad(u, r_box, pos);
        let phi = -uv;
        let grad_phi = [-grad_u[0], -grad_u[1], -grad_u[2]];
        let a_met = 1.0 + 2.0 * phi;
        let b_met = match coupling {
            GeodesicCoupling::FullGR => 1.0 - 2.0 * phi,
            GeodesicCoupling::NewtonianH00Only => 1.0,
        };
        let p2 = mom[0] * mom[0] + mom[1] * mom[1] + mom[2] * mom[2];
        let h_val = 0.5 * (p2 / b_met - 1.0 / a_met);
        let dx = [mom[0] / b_met, mom[1] / b_met, mom[2] / b_met];
        let force_fac = match coupling {
            GeodesicCoupling::FullGR => -(p2 / (b_met * b_met) + 1.0 / (a_met * a_met)),
            GeodesicCoupling::NewtonianH00Only => -(1.0 / (a_met * a_met)),
        };
        let dp = [
            force_fac * grad_phi[0],
            force_fac * grad_phi[1],
            force_fac * grad_phi[2],
        ];
        (dx, dp, h_val)
    };

    let mut v_in = [0.0f64; 3];
    let mut max_ham_err = 0.0f64;
    let h_step = (2.0 * z_half) / (n_steps as f64);

    for step in 0..n_steps {
        let (dx1, dp1, ham1) = rhs_fn(x, p);
        if step == 0 {
            let n1 = (dx1[0] * dx1[0] + dx1[1] * dx1[1] + dx1[2] * dx1[2]).sqrt();
            v_in = [dx1[0] / n1, dx1[1] / n1, dx1[2] / n1];
        }
        max_ham_err = max_ham_err.max(ham1.abs());

        let x2 = [
            x[0] + 0.5 * h_step * dx1[0],
            x[1] + 0.5 * h_step * dx1[1],
            x[2] + 0.5 * h_step * dx1[2],
        ];
        let p2 = [
            p[0] + 0.5 * h_step * dp1[0],
            p[1] + 0.5 * h_step * dp1[1],
            p[2] + 0.5 * h_step * dp1[2],
        ];
        let (dx2, dp2, _) = rhs_fn(x2, p2);

        let x3 = [
            x[0] + 0.5 * h_step * dx2[0],
            x[1] + 0.5 * h_step * dx2[1],
            x[2] + 0.5 * h_step * dx2[2],
        ];
        let p3 = [
            p[0] + 0.5 * h_step * dp2[0],
            p[1] + 0.5 * h_step * dp2[1],
            p[2] + 0.5 * h_step * dp2[2],
        ];
        let (dx3, dp3, _) = rhs_fn(x3, p3);

        let x4 = [
            x[0] + h_step * dx3[0],
            x[1] + h_step * dx3[1],
            x[2] + h_step * dx3[2],
        ];
        let p4 = [
            p[0] + h_step * dp3[0],
            p[1] + h_step * dp3[1],
            p[2] + h_step * dp3[2],
        ];
        let (dx4, dp4, _) = rhs_fn(x4, p4);

        for c in 0..3 {
            x[c] += (h_step / 6.0) * (dx1[c] + 2.0 * dx2[c] + 2.0 * dx3[c] + dx4[c]);
            p[c] += (h_step / 6.0) * (dp1[c] + 2.0 * dp2[c] + 2.0 * dp3[c] + dp4[c]);
        }
    }

    let (dx_out, _, ham_out) = rhs_fn(x, p);
    max_ham_err = max_ham_err.max(ham_out.abs());
    let n_out = (dx_out[0] * dx_out[0] + dx_out[1] * dx_out[1] + dx_out[2] * dx_out[2]).sqrt();
    let v_out = [dx_out[0] / n_out, dx_out[1] / n_out, dx_out[2] / n_out];
    let cx = v_in[1] * v_out[2] - v_in[2] * v_out[1];
    let cy = v_in[2] * v_out[0] - v_in[0] * v_out[2];
    let cz = v_in[0] * v_out[1] - v_in[1] * v_out[0];
    let cross_norm = (cx * cx + cy * cy + cz * cz).sqrt();
    let dot_v = (v_in[0] * v_out[0] + v_in[1] * v_out[1] + v_in[2] * v_out[2]).clamp(-1.0, 1.0);
    let theta = cross_norm.atan2(dot_v);
    (theta, max_ham_err)
}

#[derive(Clone)]
struct LensingImpactReport {
    impact_b: f64,
    theta_analytic_gr: f64,
    theta_d4_axis_gr: f64,
    theta_d4_face_gr: f64,
    theta_d4_body_gr: f64,
    theta_d4_axis_newt: f64,
    einstein_factor_d4: f64,
    rel_err_d4_vs_4gm_b: f64,
    theta_z4_axis_gr: f64,
    theta_z4_face_gr: f64,
    theta_z4_body_gr: f64,
    d4_rotational_anisotropy: f64,
    z4_rotational_anisotropy: f64,
    z4_over_d4_anisotropy_ratio: f64,
}

struct PartAReport {
    r_box: usize,
    grid_n: usize,
    n_sites: usize,
    gm: f64,
    z_half: f64,
    d4_poisson_residual_inf: f64,
    z4_poisson_residual_inf: f64,
    d4_cg_iters: usize,
    z4_cg_iters: usize,
    max_null_hamiltonian_err: f64,
    d4_potential_aniso_r2_36: f64,
    z4_potential_aniso_r2_36: f64,
    d4_potential_aniso_r2_144: f64,
    z4_potential_aniso_r2_144: f64,
    impact_reports: Vec<LensingImpactReport>,
    d4_aniso_halving_ratio_b4_to_b8: f64,
    z4_aniso_halving_ratio_b4_to_b8: f64,
}

fn run_part_a_lensing(mode: RunMode, threads: usize) -> PartAReport {
    let r_box = match mode {
        RunMode::Smoke => 36usize,
        RunMode::Full => 48usize,
    };
    let n = 2 * r_box + 1;
    let gm = 5.0e-4f64;
    let z_half = match mode {
        RunMode::Smoke => 28.0f64,
        RunMode::Full => 36.0f64,
    };
    let n_ray_steps = match mode {
        RunMode::Smoke => 160usize,
        RunMode::Full => 240usize,
    };

    let (u_d4, d4_poisson_residual_inf, d4_cg_iters) =
        solve_static_poisson_cg(LatticeKind::D4, r_box, gm, threads);
    let (u_z4, z4_poisson_residual_inf, z4_cg_iters) =
        solve_static_poisson_cg(LatticeKind::Z4, r_box, gm, threads);

    let sample = |u: &[f64], dx: isize, dy: isize, dz: isize| -> f64 {
        let ix = (r_box as isize + dx) as usize;
        let iy = (r_box as isize + dy) as usize;
        let iz = (r_box as isize + dz) as usize;
        u[idx3(n, ix, iy, iz)]
    };
    let pot_aniso = |u: &[f64], a: [isize; 3], b: [isize; 3]| -> f64 {
        let va = sample(u, a[0], a[1], a[2]);
        let vb = sample(u, b[0], b[1], b[2]);
        (va - vb).abs() / va.abs()
    };
    let d4_potential_aniso_r2_36 = pot_aniso(&u_d4, [6, 0, 0], [4, 4, 2]);
    let z4_potential_aniso_r2_36 = pot_aniso(&u_z4, [6, 0, 0], [4, 4, 2]);
    let d4_potential_aniso_r2_144 = pot_aniso(&u_d4, [12, 0, 0], [8, 8, 4]);
    let z4_potential_aniso_r2_144 = pot_aniso(&u_z4, [12, 0, 0], [8, 8, 4]);

    let s2 = 0.5f64.sqrt();
    let s3 = (1.0 / 3.0f64).sqrt();
    let s6 = (1.0 / 6.0f64).sqrt();
    // Three inequivalent orthonormal (impact_hat, ray_hat) pairs:
    //   1. Axis:          b_hat = (1, 0, 0),              ray = (0, 0, 1)
    //   2. Face-diagonal: b_hat = (1/sqrt2, 1/sqrt2, 0),  ray = (1/sqrt2, -1/sqrt2, 0)
    //   3. Body-diagonal: b_hat = (1/sqrt3, 1/sqrt3, 1/sqrt3), ray = (1/sqrt6, 1/sqrt6, -2/sqrt6)
    let b_ax = [1.0, 0.0, 0.0];
    let d_ax = [0.0, 0.0, 1.0];
    let b_fc = [s2, s2, 0.0];
    let d_fc = [s2, -s2, 0.0];
    let b_bd = [s3, s3, s3];
    let d_bd = [s6, s6, -2.0 * s6];

    let impacts = [4.0f64, 6.0, 8.0, 12.0];
    let mut impact_reports = Vec::new();
    let mut max_null_hamiltonian_err = 0.0f64;

    for &b in &impacts {
        let theta_analytic_gr = (4.0 * gm / b) * (z_half / (b * b + z_half * z_half).sqrt());
        let (theta_d4_axis_gr, h1) = trace_null_ray_rk4(
            &u_d4,
            r_box,
            [b * b_ax[0], b * b_ax[1], b * b_ax[2]],
            d_ax,
            z_half,
            n_ray_steps,
            GeodesicCoupling::FullGR,
        );
        let (theta_d4_face_gr, h2) = trace_null_ray_rk4(
            &u_d4,
            r_box,
            [b * b_fc[0], b * b_fc[1], b * b_fc[2]],
            d_fc,
            z_half,
            n_ray_steps,
            GeodesicCoupling::FullGR,
        );
        let (theta_d4_body_gr, h3) = trace_null_ray_rk4(
            &u_d4,
            r_box,
            [b * b_bd[0], b * b_bd[1], b * b_bd[2]],
            d_bd,
            z_half,
            n_ray_steps,
            GeodesicCoupling::FullGR,
        );
        let (theta_d4_axis_newt, h4) = trace_null_ray_rk4(
            &u_d4,
            r_box,
            [b * b_ax[0], b * b_ax[1], b * b_ax[2]],
            d_ax,
            z_half,
            n_ray_steps,
            GeodesicCoupling::NewtonianH00Only,
        );

        let (theta_z4_axis_gr, h5) = trace_null_ray_rk4(
            &u_z4,
            r_box,
            [b * b_ax[0], b * b_ax[1], b * b_ax[2]],
            d_ax,
            z_half,
            n_ray_steps,
            GeodesicCoupling::FullGR,
        );
        let (theta_z4_face_gr, h6) = trace_null_ray_rk4(
            &u_z4,
            r_box,
            [b * b_fc[0], b * b_fc[1], b * b_fc[2]],
            d_fc,
            z_half,
            n_ray_steps,
            GeodesicCoupling::FullGR,
        );
        let (theta_z4_body_gr, h7) = trace_null_ray_rk4(
            &u_z4,
            r_box,
            [b * b_bd[0], b * b_bd[1], b * b_bd[2]],
            d_bd,
            z_half,
            n_ray_steps,
            GeodesicCoupling::FullGR,
        );
        for h in [h1, h2, h3, h4, h5, h6, h7] {
            max_null_hamiltonian_err = max_null_hamiltonian_err.max(h);
        }

        let einstein_factor_d4 = theta_d4_axis_gr / theta_d4_axis_newt;
        let rel_err_d4_vs_4gm_b = (theta_d4_axis_gr - theta_analytic_gr).abs() / theta_analytic_gr;
        let d4_rotational_anisotropy = (theta_d4_axis_gr - theta_d4_face_gr)
            .abs()
            .max((theta_d4_axis_gr - theta_d4_body_gr).abs())
            / theta_d4_axis_gr;
        let z4_rotational_anisotropy = (theta_z4_axis_gr - theta_z4_face_gr)
            .abs()
            .max((theta_z4_axis_gr - theta_z4_body_gr).abs())
            / theta_z4_axis_gr;
        let z4_over_d4_anisotropy_ratio =
            z4_rotational_anisotropy / d4_rotational_anisotropy.max(1e-16);

        impact_reports.push(LensingImpactReport {
            impact_b: b,
            theta_analytic_gr,
            theta_d4_axis_gr,
            theta_d4_face_gr,
            theta_d4_body_gr,
            theta_d4_axis_newt,
            einstein_factor_d4,
            rel_err_d4_vs_4gm_b,
            theta_z4_axis_gr,
            theta_z4_face_gr,
            theta_z4_body_gr,
            d4_rotational_anisotropy,
            z4_rotational_anisotropy,
            z4_over_d4_anisotropy_ratio,
        });
    }

    let d4_aniso_halving_ratio_b4_to_b8 =
        impact_reports[0].d4_rotational_anisotropy / impact_reports[2].d4_rotational_anisotropy;
    let z4_aniso_halving_ratio_b4_to_b8 =
        impact_reports[0].z4_rotational_anisotropy / impact_reports[2].z4_rotational_anisotropy;

    PartAReport {
        r_box,
        grid_n: n,
        n_sites: n * n * n,
        gm,
        z_half,
        d4_poisson_residual_inf,
        z4_poisson_residual_inf,
        d4_cg_iters,
        z4_cg_iters,
        max_null_hamiltonian_err,
        d4_potential_aniso_r2_36,
        z4_potential_aniso_r2_36,
        d4_potential_aniso_r2_144,
        z4_potential_aniso_r2_144,
        impact_reports,
        d4_aniso_halving_ratio_b4_to_b8,
        z4_aniso_halving_ratio_b4_to_b8,
    }
}

// =================================================================================================
// 3. PART B: 3+1D 10-COMPONENT LINEARIZED SPIN-2 GRAVITATIONAL WAVES ON D_4 VS Z^4
// =================================================================================================

/// Symmetric 10-component index order:
/// 0: (0,0), 1: (0,1), 2: (0,2), 3: (0,3), 4: (1,1), 5: (1,2), 6: (1,3), 7: (2,2), 8: (2,3), 9: (3,3)
#[inline]
fn periodic_laplacian_10_range(
    kind: LatticeKind,
    l: usize,
    field: &[[f64; 10]],
    lap_raw: *mut [f64; 10],
    x_start: usize,
    x_end: usize,
) {
    for ix in x_start..x_end {
        let xm = if ix == 0 { l - 1 } else { ix - 1 };
        let xp = if ix + 1 == l { 0 } else { ix + 1 };
        for iy in 0..l {
            let ym = if iy == 0 { l - 1 } else { iy - 1 };
            let yp = if iy + 1 == l { 0 } else { iy + 1 };
            for iz in 0..l {
                let zm = if iz == 0 { l - 1 } else { iz - 1 };
                let zp = if iz + 1 == l { 0 } else { iz + 1 };
                let idx = (ix * l + iy) * l + iz;
                let c0 = field[idx];
                let n_xm = field[(xm * l + iy) * l + iz];
                let n_xp = field[(xp * l + iy) * l + iz];
                let n_ym = field[(ix * l + ym) * l + iz];
                let n_yp = field[(ix * l + yp) * l + iz];
                let n_zm = field[(ix * l + iy) * l + zm];
                let n_zp = field[(ix * l + iy) * l + zp];
                let mut out = [0.0f64; 10];
                match kind {
                    LatticeKind::Z4 => {
                        for c in 0..10 {
                            out[c] = (n_xm[c]
                                + n_xp[c]
                                + n_ym[c]
                                + n_yp[c]
                                + n_zm[c]
                                + n_zp[c])
                                - 6.0 * c0[c];
                        }
                    }
                    LatticeKind::D4 => {
                        let d01mm = field[(xm * l + ym) * l + iz];
                        let d01mp = field[(xm * l + yp) * l + iz];
                        let d01pm = field[(xp * l + ym) * l + iz];
                        let d01pp = field[(xp * l + yp) * l + iz];
                        let d02mm = field[(xm * l + iy) * l + zm];
                        let d02mp = field[(xm * l + iy) * l + zp];
                        let d02pm = field[(xp * l + iy) * l + zm];
                        let d02pp = field[(xp * l + iy) * l + zp];
                        let d12mm = field[(ix * l + ym) * l + zm];
                        let d12mp = field[(ix * l + ym) * l + zp];
                        let d12pm = field[(ix * l + yp) * l + zm];
                        let d12pp = field[(ix * l + yp) * l + zp];
                        for c in 0..10 {
                            let ax = n_xm[c]
                                + n_xp[c]
                                + n_ym[c]
                                + n_yp[c]
                                + n_zm[c]
                                + n_zp[c];
                            let fd = d01mm[c]
                                + d01mp[c]
                                + d01pm[c]
                                + d01pp[c]
                                + d02mm[c]
                                + d02mp[c]
                                + d02pm[c]
                                + d02pp[c]
                                + d12mm[c]
                                + d12mp[c]
                                + d12pm[c]
                                + d12pp[c];
                            out[c] = (1.0 / 3.0) * ax + (1.0 / 6.0) * fd - 4.0 * c0[c];
                        }
                    }
                }
                unsafe {
                    *lap_raw.add(idx) = out;
                }
            }
        }
    }
}

fn periodic_laplacian_10_step(
    kind: LatticeKind,
    l: usize,
    field: &[[f64; 10]],
    lap: &mut [[f64; 10]],
    threads: usize,
) {
    if threads <= 1 {
        periodic_laplacian_10_range(kind, l, field, lap.as_mut_ptr(), 0, l);
        return;
    }
    let chunk = (l + threads - 1) / threads;
    thread::scope(|s| {
        for tid in 0..threads {
            let x_start = tid * chunk;
            let x_end = (x_start + chunk).min(l);
            if x_start >= x_end {
                continue;
            }
            let lap_ptr = lap.as_mut_ptr() as usize;
            s.spawn(move || {
                periodic_laplacian_10_range(kind, l, field, lap_ptr as *mut [f64; 10], x_start, x_end);
            });
        }
    });
}

/// Apply 3D spatial TT projector Lambda_{ij,kl}(n_hat) to spatial block (h_11, h_12, h_13, h_22, h_23, h_33).
fn apply_tt_projector_3d(h3: [[f64; 3]; 3], n_hat: [f64; 3]) -> [[f64; 3]; 3] {
    let mut p = [[0.0f64; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            p[a][b] = (if a == b { 1.0 } else { 0.0 }) - n_hat[a] * n_hat[b];
        }
    }
    let mut ph = [[0.0f64; 3]; 3];
    let mut php = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = 0.0;
            for k in 0..3 {
                s += p[i][k] * h3[k][j];
            }
            ph[i][j] = s;
        }
    }
    for i in 0..3 {
        for j in 0..3 {
            let mut s = 0.0;
            for k in 0..3 {
                s += ph[i][k] * p[k][j];
            }
            php[i][j] = s;
        }
    }
    let tr_ph = php[0][0] + php[1][1] + php[2][2];
    let mut out = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = php[i][j] - 0.5 * p[i][j] * tr_ph;
        }
    }
    out
}

#[inline]
fn sym10_to_spatial3(c: &[f64; 10]) -> [[f64; 3]; 3] {
    // Convert trace-reversed hbar_{mu nu} -> metric h_{mu nu} = hbar_{mu nu} - (1/2) eta_{mu nu} hbar
    // where hbar = -hbar_{00} + hbar_{11} + hbar_{22} + hbar_{33}.
    let hbar_tr = -c[0] + c[4] + c[7] + c[9];
    [
        [c[4] - 0.5 * hbar_tr, c[5], c[6]],
        [c[5], c[7] - 0.5 * hbar_tr, c[8]],
        [c[6], c[8], c[9] - 0.5 * hbar_tr],
    ]
}

#[inline]
fn sym10_to_h4(c: &[f64; 10]) -> [[f64; 4]; 4] {
    let hbar_tr = -c[0] + c[4] + c[7] + c[9];
    let h00 = c[0] + 0.5 * hbar_tr;
    let h11 = c[4] - 0.5 * hbar_tr;
    let h22 = c[7] - 0.5 * hbar_tr;
    let h33 = c[9] - 0.5 * hbar_tr;
    [
        [h00, c[1], c[2], c[3]],
        [c[1], h11, c[5], c[6]],
        [c[2], c[5], h22, c[8]],
        [c[3], c[6], c[8], h33],
    ]
}

#[inline]
fn grid_idx3(l: usize, ix: usize, iy: usize, iz: usize) -> usize {
    (ix * l + iy) * l + iz
}

/// 4th-order centered first spatial derivative along axis `axis` (`0=x, 1=y, 2=z`) of scalar extracted from `[f64; 10]`.
#[inline]
fn spatial_diff1_o4<F: Fn(&[f64; 10]) -> f64>(
    arr: &[[f64; 10]],
    l: usize,
    ix: usize,
    iy: usize,
    iz: usize,
    axis: usize,
    extract: F,
) -> f64 {
    let mut coords_m2 = [ix, iy, iz];
    let mut coords_m1 = [ix, iy, iz];
    let mut coords_p1 = [ix, iy, iz];
    let mut coords_p2 = [ix, iy, iz];
    coords_m2[axis] -= 2;
    coords_m1[axis] -= 1;
    coords_p1[axis] += 1;
    coords_p2[axis] += 2;
    let fm2 = extract(&arr[grid_idx3(l, coords_m2[0], coords_m2[1], coords_m2[2])]);
    let fm1 = extract(&arr[grid_idx3(l, coords_m1[0], coords_m1[1], coords_m1[2])]);
    let fp1 = extract(&arr[grid_idx3(l, coords_p1[0], coords_p1[1], coords_p1[2])]);
    let fp2 = extract(&arr[grid_idx3(l, coords_p2[0], coords_p2[1], coords_p2[2])]);
    (-fp2 + 8.0 * fp1 - 8.0 * fm1 + fm2) / 12.0
}

/// 4th-order centered spatial Hessian `d_i d_j` of `h_{00}` at `(ix, iy, iz)`.
fn spatial_hessian_h00_o4(arr: &[[f64; 10]], l: usize, ix: usize, iy: usize, iz: usize) -> [[f64; 3]; 3] {
    let get_h00 = |row: &[f64; 10]| -> f64 { 0.5 * (row[0] + row[4] + row[7] + row[9]) };
    let mut hess = [[0.0f64; 3]; 3];
    let f0 = get_h00(&arr[grid_idx3(l, ix, iy, iz)]);
    for a in 0..3 {
        let mut cm2 = [ix, iy, iz];
        let mut cm1 = [ix, iy, iz];
        let mut cp1 = [ix, iy, iz];
        let mut cp2 = [ix, iy, iz];
        cm2[a] -= 2;
        cm1[a] -= 1;
        cp1[a] += 1;
        cp2[a] += 2;
        let fm2 = get_h00(&arr[grid_idx3(l, cm2[0], cm2[1], cm2[2])]);
        let fm1 = get_h00(&arr[grid_idx3(l, cm1[0], cm1[1], cm1[2])]);
        let fp1 = get_h00(&arr[grid_idx3(l, cp1[0], cp1[1], cp1[2])]);
        let fp2 = get_h00(&arr[grid_idx3(l, cp2[0], cp2[1], cp2[2])]);
        hess[a][a] = (-fp2 + 16.0 * fp1 - 30.0 * f0 + 16.0 * fm1 - fm2) / 12.0;
    }
    for a in 0..3 {
        for b in (a + 1)..3 {
            let mut gx = [0.0f64; 4]; // offsets along b: -2, -1, +1, +2
            let offs = [-2isize, -1, 1, 2];
            for (oi, &ob) in offs.iter().enumerate() {
                let mut pt = [ix as isize, iy as isize, iz as isize];
                pt[b] += ob;
                gx[oi] = spatial_diff1_o4(
                    arr,
                    l,
                    pt[0] as usize,
                    pt[1] as usize,
                    pt[2] as usize,
                    a,
                    get_h00,
                );
            }
            let d2 = (-gx[3] + 8.0 * gx[2] - 8.0 * gx[1] + gx[0]) / 12.0;
            hess[a][b] = d2;
            hess[b][a] = d2;
        }
    }
    hess
}

struct Spin2EigenmodeMeasurement {
    label: &'static str,
    m_vec: [isize; 3],
    kappa: f64,
    v_ph_d4: f64,
    v_ph_z4: f64,
    max_ghost_leakage_d4: f64,
    max_ghost_leakage_z4: f64,
}

struct PartBReport {
    grid_l: usize,
    n_sites: usize,
    binary_omega: f64,
    max_dedonder_div_residual_d4: f64,
    probe_radii: Vec<usize>,
    amp_plus_d4: Vec<f64>,
    amp_cross_d4: Vec<f64>,
    r_times_amp_plus_d4: Vec<f64>,
    plus_cross_orthogonality_cos: f64,
    measured_c_gw_d4: f64,
    isaacson_flux_ratio_vs_quadrupole: f64,
    binary_wave_ghost_on_axis_max: f64,
    binary_wave_ghost_off_axis_ricci_max: f64,
    binary_wave_off_axis_gauge_amp_ratio: f64,
    binary_wave_off_axis_raw_trace_ratio: f64,
    binary_wave_ghost_ratio_far: f64,
    eigenmode_ghost_leakage_max: f64,
    v_ph_ratio_d4_m3_vs_m6_aniso_drop: f64,
    v_ph_ratio_z4_m3_vs_m6_aniso_drop: f64,
    eigenmodes: Vec<Spin2EigenmodeMeasurement>,
    bz_kappas: Vec<f64>,
    bz_d4_anisotropies: Vec<f64>,
    bz_z4_anisotropies: Vec<f64>,
    bz_z4_over_d4_at_k04: f64,
    bz_d4_halving_ratio: f64,
    bz_z4_halving_ratio: f64,
}

fn measure_spin2_eigenmode_on_lattice(
    kind: LatticeKind,
    l: usize,
    m_vec: [isize; 3],
    threads: usize,
) -> (f64, f64) {
    let n_sites = l * l * l;
    let k0 = 2.0 * PI / (l as f64);
    let kx = (m_vec[0] as f64) * k0;
    let ky = (m_vec[1] as f64) * k0;
    let kz = (m_vec[2] as f64) * k0;
    let kappa = (kx * kx + ky * ky + kz * kz).sqrt();
    let k_hat = [kx / kappa, ky / kappa, kz / kappa];

    // Construct an exact orthonormal polarization pair (e_+, e_x) perpendicular to k_hat!
    let ref_v = if k_hat[0].abs() < 0.9 {
        [1.0, 0.0, 0.0]
    } else {
        [0.0, 1.0, 0.0]
    };
    let u_raw = [
        ref_v[1] * k_hat[2] - ref_v[2] * k_hat[1],
        ref_v[2] * k_hat[0] - ref_v[0] * k_hat[2],
        ref_v[0] * k_hat[1] - ref_v[1] * k_hat[0],
    ];
    let u_norm = (u_raw[0] * u_raw[0] + u_raw[1] * u_raw[1] + u_raw[2] * u_raw[2]).sqrt();
    let u1 = [u_raw[0] / u_norm, u_raw[1] / u_norm, u_raw[2] / u_norm];
    let u2 = [
        k_hat[1] * u1[2] - k_hat[2] * u1[1],
        k_hat[2] * u1[0] - k_hat[0] * u1[2],
        k_hat[0] * u1[1] - k_hat[1] * u1[0],
    ];

    let mut e_plus = [[0.0f64; 3]; 3];
    let mut e_cross = [[0.0f64; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            e_plus[a][b] = u1[a] * u1[b] - u2[a] * u2[b];
            e_cross[a][b] = u1[a] * u2[b] + u2[a] * u1[b];
        }
    }

    let c_p = 0.8f64;
    let c_x = 0.6f64;
    let mut amp_tt = [0.0f64; 10];
    amp_tt[4] = c_p * e_plus[0][0] + c_x * e_cross[0][0];
    amp_tt[5] = c_p * e_plus[0][1] + c_x * e_cross[0][1];
    amp_tt[6] = c_p * e_plus[0][2] + c_x * e_cross[0][2];
    amp_tt[7] = c_p * e_plus[1][1] + c_x * e_cross[1][1];
    amp_tt[8] = c_p * e_plus[1][2] + c_x * e_cross[1][2];
    amp_tt[9] = c_p * e_plus[2][2] + c_x * e_cross[2][2];

    let mut h = vec![[0.0f64; 10]; n_sites];
    let mut v = vec![[0.0f64; 10]; n_sites];
    for ix in 0..l {
        for iy in 0..l {
            for iz in 0..l {
                let phase = kx * (ix as f64) + ky * (iy as f64) + kz * (iz as f64);
                let cs = phase.cos();
                let idx = (ix * l + iy) * l + iz;
                for c in 0..10 {
                    h[idx][c] = amp_tt[c] * cs;
                }
            }
        }
    }

    // Evolve full 10-component 3+1D wave equation by RK4 for T = 6.4 (80 steps, dt = 0.08)
    let dt = 0.08f64;
    let n_steps = 80usize;
    let mut k1_h = vec![[0.0f64; 10]; n_sites];
    let mut k1_v = vec![[0.0f64; 10]; n_sites];
    let mut k2_v = vec![[0.0f64; 10]; n_sites];
    let mut k3_v = vec![[0.0f64; 10]; n_sites];
    let mut k4_v = vec![[0.0f64; 10]; n_sites];
    let mut tmp = vec![[0.0f64; 10]; n_sites];

    let mut trace_h0: Vec<(f64, f64)> = Vec::new();
    let mut max_ghost_leakage = 0.0f64;

    let measure_ghost = |arr: &[[f64; 10]]| -> f64 {
        let mut g_sq = 0.0;
        let mut tot_sq = 0.0;
        for row in arr {
            let mut row_tot = 0.0;
            for c in 0..10 {
                row_tot += row[c] * row[c];
            }
            tot_sq += row_tot;
            let h3 = sym10_to_spatial3(row);
            let h_tt = apply_tt_projector_3d(h3, k_hat);
            let mut g_row = row[0] * row[0] + 2.0 * (row[1] * row[1] + row[2] * row[2] + row[3] * row[3]);
            for a in 0..3 {
                for b in 0..3 {
                    let d = h3[a][b] - h_tt[a][b];
                    g_row += d * d;
                }
            }
            g_sq += g_row;
        }
        (g_sq / tot_sq.max(1e-30)).sqrt()
    };

    max_ghost_leakage = max_ghost_leakage.max(measure_ghost(&h));
    // Project onto cos(k . x) * amp_tt spatial/tensor inner product (guaranteed nonzero for any k_hat)
    let dot_cos_mode = |arr: &[[f64; 10]]| -> f64 {
        let mut num = 0.0;
        let mut den = 0.0;
        let mult: [f64; 10] = [1.0, 2.0, 2.0, 2.0, 1.0, 2.0, 2.0, 1.0, 2.0, 1.0];
        let mut tt_norm = 0.0;
        for c in 4..10 {
            tt_norm += mult[c] * amp_tt[c] * amp_tt[c];
        }
        for ix in 0..l {
            for iy in 0..l {
                for iz in 0..l {
                    let cs = (kx * (ix as f64) + ky * (iy as f64) + kz * (iz as f64)).cos();
                    let idx = (ix * l + iy) * l + iz;
                    let mut proj = 0.0;
                    for c in 4..10 {
                        proj += mult[c] * amp_tt[c] * arr[idx][c];
                    }
                    num += proj * cs;
                    den += tt_norm * cs * cs;
                }
            }
        }
        num / den
    };
    trace_h0.push((0.0, dot_cos_mode(&h)));

    for step in 0..n_steps {
        periodic_laplacian_10_step(kind, l, &h, &mut k1_v, 1);
        for i in 0..n_sites {
            for c in 0..10 {
                k1_h[i][c] = v[i][c];
                tmp[i][c] = h[i][c] + 0.5 * dt * k1_h[i][c];
            }
        }
        periodic_laplacian_10_step(kind, l, &tmp, &mut k2_v, 1);
        for i in 0..n_sites {
            for c in 0..10 {
                let k2h = v[i][c] + 0.5 * dt * k1_v[i][c];
                tmp[i][c] = h[i][c] + 0.5 * dt * k2h;
            }
        }
        periodic_laplacian_10_step(kind, l, &tmp, &mut k3_v, 1);
        for i in 0..n_sites {
            for c in 0..10 {
                let k3h = v[i][c] + 0.5 * dt * k2_v[i][c];
                tmp[i][c] = h[i][c] + dt * k3h;
            }
        }
        periodic_laplacian_10_step(kind, l, &tmp, &mut k4_v, 1);
        for i in 0..n_sites {
            for c in 0..10 {
                let k2h = v[i][c] + 0.5 * dt * k1_v[i][c];
                let k3h = v[i][c] + 0.5 * dt * k2_v[i][c];
                let k4h = v[i][c] + dt * k3_v[i][c];
                h[i][c] += (dt / 6.0) * (k1_h[i][c] + 2.0 * k2h + 2.0 * k3h + k4h);
                v[i][c] += (dt / 6.0) * (k1_v[i][c] + 2.0 * k2_v[i][c] + 2.0 * k3_v[i][c] + k4_v[i][c]);
            }
        }
        if (step + 1) % 2 == 0 {
            trace_h0.push((((step + 1) as f64) * dt, dot_cos_mode(&h)));
        }
        if step + 1 == n_steps / 2 {
            max_ghost_leakage = max_ghost_leakage.max(measure_ghost(&h));
        }
    }
    let _ = threads;
    max_ghost_leakage = max_ghost_leakage.max(measure_ghost(&h));

    // Extract exact angular frequency omega from cos(omega t) via Gauss-Newton refinement
    let a0 = trace_h0[0].1;
    let mut omega_est = kappa;
    for &(t, val) in trace_h0.iter().skip(1) {
        let r = (val / a0).clamp(-1.0, 1.0);
        if r < 0.7 && t * kappa < 2.8 {
            omega_est = r.acos() / t;
            break;
        }
    }
    for _ in 0..12 {
        let mut num = 0.0;
        let mut den = 0.0;
        for &(t, val) in trace_h0.iter().skip(1) {
            let y = val / a0;
            let wt = omega_est * t;
            let res = wt.cos() - y;
            let jac = -t * wt.sin();
            num += res * jac;
            den += jac * jac;
        }
        if den > 1e-20 {
            omega_est -= num / den;
        }
    }
    (omega_est / kappa, max_ghost_leakage)
}

fn run_part_b_spin2_waves(mode: RunMode, threads: usize) -> PartBReport {
    let l = match mode {
        RunMode::Smoke => 48usize,
        RunMode::Full => 64usize,
    };
    let n_sites = l * l * l;
    let center = (l / 2) as isize;
    let g_newton = 1.0f64;
    let sigma = 1.6f64;
    let inv_norm = 1.0 / (2.0 * PI * sigma * sigma).powf(1.5);

    // Precompute compact source profile W(x), grad W(x), and Hessian d_a d_b W(x) inside core r <= 8
    let mut src_indices = Vec::new();
    let mut src_w = Vec::new();
    let mut src_dw = Vec::new();
    let mut src_ddw = Vec::new();
    let mut w_sum = 0.0;

    for ix in 0..l {
        let dx = (ix as isize - center) as f64;
        if dx.abs() > 8.0 {
            continue;
        }
        for iy in 0..l {
            let dy = (iy as isize - center) as f64;
            if dy.abs() > 8.0 {
                continue;
            }
            for iz in 0..l {
                let dz = (iz as isize - center) as f64;
                let r2 = dx * dx + dy * dy + dz * dz;
                if r2 <= 64.0 {
                    let w = inv_norm * (-r2 / (2.0 * sigma * sigma)).exp();
                    w_sum += w;
                    let idx = (ix * l + iy) * l + iz;
                    src_indices.push(idx);
                    src_w.push(w);
                    src_dw.push([dx, dy, dz]);
                    src_ddw.push(r2);
                }
            }
        }
    }
    // Normalize exact discrete sum(W) = 1 and derive exact gradient/Hessian arrays
    let s2_inv = 1.0 / (sigma * sigma);
    let mut w_vals = Vec::with_capacity(src_indices.len());
    let mut dw_vals = Vec::with_capacity(src_indices.len());
    let mut ddw_vals = Vec::with_capacity(src_indices.len());
    for i in 0..src_indices.len() {
        let w = src_w[i] / w_sum;
        let d = src_dw[i];
        w_vals.push(w);
        dw_vals.push([-d[0] * s2_inv * w, -d[1] * s2_inv * w, -d[2] * s2_inv * w]);
        let mut h6 = [0.0f64; 6]; // (xx, xy, xz, yy, yz, zz)
        h6[0] = (d[0] * d[0] * s2_inv * s2_inv - s2_inv) * w;
        h6[1] = (d[0] * d[1] * s2_inv * s2_inv) * w;
        h6[2] = (d[0] * d[2] * s2_inv * s2_inv) * w;
        h6[3] = (d[1] * d[1] * s2_inv * s2_inv - s2_inv) * w;
        h6[4] = (d[1] * d[2] * s2_inv * s2_inv) * w;
        h6[5] = (d[2] * d[2] * s2_inv * s2_inv - s2_inv) * w;
        ddw_vals.push(h6);
    }

    // Oscillating circular binary quadrupole I_xx = I0 cos(w t), I_yy = -I0 cos(w t), I_xy = I0 sin(w t)
    // Smoothly ramped from t = 0 over t_ramp = 4.0 so initial h = 0, v = 0 launches clean outgoing waves!
    let omega = 0.70f64;
    let i0 = 1.0e-3f64;
    let t_ramp = 2.0f64;
    let ramp = |t: f64| -> (f64, f64, f64) {
        if t >= t_ramp {
            (1.0, 0.0, 0.0)
        } else if t <= 0.0 {
            (0.0, 0.0, 0.0)
        } else {
            let s = t / t_ramp;
            let s2 = s * s;
            let s3 = s2 * s;
            let f = s3 * (10.0 - 15.0 * s + 6.0 * s2);
            let df = (30.0 * s2 * (1.0 - s) * (1.0 - s)) / t_ramp;
            let ddf = (60.0 * s * (1.0 - s) * (1.0 - 2.0 * s)) / (t_ramp * t_ramp);
            (f, df, ddf)
        }
    };
    let source_ten = |t: f64, k_src: usize| -> [f64; 10] {
        let (f, df, ddf) = ramp(t);
        let cw = (omega * t).cos();
        let sw = (omega * t).sin();
        let ixx = i0 * f * cw;
        let ixy = i0 * f * sw;
        let dixx = i0 * (df * cw - f * omega * sw);
        let dixy = i0 * (df * sw + f * omega * cw);
        let ddixx = i0 * ((ddf - f * omega * omega) * cw - 2.0 * df * omega * sw);
        let ddixy = i0 * ((ddf - f * omega * omega) * sw + 2.0 * df * omega * cw);

        let w = w_vals[k_src];
        let dw = dw_vals[k_src];
        let h6 = ddw_vals[k_src];
        let mut out = [0.0f64; 10];
        let pref = 16.0 * PI * g_newton;
        out[0] = pref * 0.5 * (ixx * (h6[0] - h6[3]) + 2.0 * ixy * h6[1]);
        out[1] = pref * 0.5 * (dixx * dw[0] + dixy * dw[1]);
        out[2] = pref * 0.5 * (dixy * dw[0] - dixx * dw[1]);
        out[3] = 0.0;
        out[4] = pref * 0.5 * ddixx * w;
        out[5] = pref * 0.5 * ddixy * w;
        out[6] = 0.0;
        out[7] = pref * 0.5 * (-ddixx) * w;
        out[8] = 0.0;
        out[9] = 0.0;
        out
    };

    let mut h = vec![[0.0f64; 10]; n_sites];
    let mut v = vec![[0.0f64; 10]; n_sites];
    let mut k1_v = vec![[0.0f64; 10]; n_sites];
    let mut k2_v = vec![[0.0f64; 10]; n_sites];
    let mut k3_v = vec![[0.0f64; 10]; n_sites];
    let mut k4_v = vec![[0.0f64; 10]; n_sites];
    let mut tmp_h = vec![[0.0f64; 10]; n_sites];

    let probe_radii: Vec<usize> = match mode {
        RunMode::Smoke => vec![8, 10, 12],
        RunMode::Full => vec![10, 13, 16, 19],
    };
    let t_max = match mode {
        RunMode::Smoke => 25.0f64,
        RunMode::Full => 33.0f64,
    };
    let dt = 0.125f64;
    let n_steps = (t_max / dt).round() as usize;

    let mut hp_series: Vec<Vec<f64>> = vec![Vec::new(); probe_radii.len()];
    let mut hx_series: Vec<Vec<f64>> = vec![Vec::new(); probe_radii.len()];
    let mut ghost_series: Vec<f64> = Vec::new();
    let mut times = Vec::new();

    // Off-axis radiation-zone probe (zero parity cancellation): r = 14 (full) / sqrt(106) (smoke)
    let off_offset: [usize; 3] = match mode {
        RunMode::Smoke => [4, 3, 9],
        RunMode::Full => [6, 4, 12],
    };
    let off_ix = (center as usize) + off_offset[0];
    let off_iy = (center as usize) + off_offset[1];
    let off_iz = (center as usize) + off_offset[2];
    let off_idx = grid_idx3(l, off_ix, off_iy, off_iz);
    let off_r = ((off_offset[0] * off_offset[0]
        + off_offset[1] * off_offset[1]
        + off_offset[2] * off_offset[2]) as f64)
        .sqrt();
    let off_nhat = [
        (off_offset[0] as f64) / off_r,
        (off_offset[1] as f64) / off_r,
        (off_offset[2] as f64) / off_r,
    ];
    let mut off_v_hij_series: Vec<[[f64; 3]; 3]> = Vec::with_capacity(n_steps);
    let mut off_dt_grad_h0_series: Vec<[[f64; 3]; 3]> = Vec::with_capacity(n_steps);
    let mut off_hess_h00_series: Vec<[[f64; 3]; 3]> = Vec::with_capacity(n_steps);
    let mut off_gauge_amp_series: Vec<f64> = Vec::with_capacity(n_steps);

    let chunk = (n_sites + threads - 1) / threads;
    for step in 0..n_steps {
        let t = (step as f64) * dt;
        // Step 1
        periodic_laplacian_10_step(LatticeKind::D4, l, &h, &mut k1_v, threads);
        for (ks, &idx) in src_indices.iter().enumerate() {
            let st = source_ten(t, ks);
            for c in 0..10 {
                k1_v[idx][c] += st[c];
            }
        }
        let h_ref = &h;
        let v_ref = &v;
        let tmp_ptr = tmp_h.as_mut_ptr() as usize;
        thread::scope(|s| {
            for tid in 0..threads {
                let start = tid * chunk;
                let end = (start + chunk).min(n_sites);
                if start >= end { continue; }
                s.spawn(move || {
                    let tmp_raw = tmp_ptr as *mut [f64; 10];
                    for i in start..end {
                        for c in 0..10 {
                            unsafe { (*tmp_raw.add(i))[c] = h_ref[i][c] + 0.5 * dt * v_ref[i][c]; }
                        }
                    }
                });
            }
        });
        // Step 2
        periodic_laplacian_10_step(LatticeKind::D4, l, &tmp_h, &mut k2_v, threads);
        for (ks, &idx) in src_indices.iter().enumerate() {
            let st = source_ten(t + 0.5 * dt, ks);
            for c in 0..10 {
                k2_v[idx][c] += st[c];
            }
        }
        let k1v_ref = &k1_v;
        thread::scope(|s| {
            for tid in 0..threads {
                let start = tid * chunk;
                let end = (start + chunk).min(n_sites);
                if start >= end { continue; }
                s.spawn(move || {
                    let tmp_raw = tmp_ptr as *mut [f64; 10];
                    for i in start..end {
                        for c in 0..10 {
                            unsafe {
                                (*tmp_raw.add(i))[c] = h_ref[i][c] + 0.5 * dt * (v_ref[i][c] + 0.5 * dt * k1v_ref[i][c]);
                            }
                        }
                    }
                });
            }
        });
        // Step 3
        periodic_laplacian_10_step(LatticeKind::D4, l, &tmp_h, &mut k3_v, threads);
        for (ks, &idx) in src_indices.iter().enumerate() {
            let st = source_ten(t + 0.5 * dt, ks);
            for c in 0..10 {
                k3_v[idx][c] += st[c];
            }
        }
        let k2v_ref = &k2_v;
        thread::scope(|s| {
            for tid in 0..threads {
                let start = tid * chunk;
                let end = (start + chunk).min(n_sites);
                if start >= end { continue; }
                s.spawn(move || {
                    let tmp_raw = tmp_ptr as *mut [f64; 10];
                    for i in start..end {
                        for c in 0..10 {
                            unsafe {
                                (*tmp_raw.add(i))[c] = h_ref[i][c] + dt * (v_ref[i][c] + 0.5 * dt * k2v_ref[i][c]);
                            }
                        }
                    }
                });
            }
        });
        // Step 4
        periodic_laplacian_10_step(LatticeKind::D4, l, &tmp_h, &mut k4_v, threads);
        for (ks, &idx) in src_indices.iter().enumerate() {
            let st = source_ten(t + dt, ks);
            for c in 0..10 {
                k4_v[idx][c] += st[c];
            }
        }
        let h_ptr = h.as_mut_ptr() as usize;
        let v_ptr = v.as_mut_ptr() as usize;
        let k3v_ref = &k3_v;
        let k4v_ref = &k4_v;
        thread::scope(|s| {
            for tid in 0..threads {
                let start = tid * chunk;
                let end = (start + chunk).min(n_sites);
                if start >= end { continue; }
                s.spawn(move || {
                    let h_raw = h_ptr as *mut [f64; 10];
                    let v_raw = v_ptr as *mut [f64; 10];
                    for i in start..end {
                        for c in 0..10 {
                            let vc = unsafe { (*v_raw.add(i))[c] };
                            let k2h = vc + 0.5 * dt * k1v_ref[i][c];
                            let k3h = vc + 0.5 * dt * k2v_ref[i][c];
                            let k4h = vc + dt * k3v_ref[i][c];
                            unsafe {
                                (*h_raw.add(i))[c] += (dt / 6.0) * (vc + 2.0 * k2h + 2.0 * k3h + k4h);
                                (*v_raw.add(i))[c] += (dt / 6.0) * (k1v_ref[i][c] + 2.0 * k2v_ref[i][c] + 2.0 * k3v_ref[i][c] + k4v_ref[i][c]);
                            }
                        }
                    }
                });
            }
        });

        let t_next = ((step + 1) as f64) * dt;
        times.push(t_next);
        for (ri, &r_probe) in probe_radii.iter().enumerate() {
            let iz = (center + r_probe as isize) as usize;
            let idx = (center as usize * l + center as usize) * l + iz;
            let row = h[idx];
            let hp = 0.5 * (row[4] - row[7]);
            let hx = row[5];
            hp_series[ri].push(hp);
            hx_series[ri].push(hx);
            if ri == 1 {
                let h3 = sym10_to_spatial3(&row);
                let htt = apply_tt_projector_3d(h3, [0.0, 0.0, 1.0]);
                let mut g2 = 0.0;
                let mut t2 = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        let d = h3[a][b] - htt[a][b];
                        g2 += d * d;
                        t2 += htt[a][b] * htt[a][b];
                    }
                }
                let ratio = if t2 > 1e-30 { (g2 / t2).sqrt() } else { 0.0 };
                ghost_series.push(ratio);
            }
        }

        // Sample off-axis field gradients and metric velocities for gauge-invariant Riemann E_{ij} = R_{0i0j}
        let v_off4 = sym10_to_h4(&v[off_idx]);
        let mut v_hij = [[0.0f64; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                v_hij[i][j] = v_off4[i + 1][j + 1];
            }
        }
        off_v_hij_series.push(v_hij);

        let mut dt_grad_h0 = [[0.0f64; 3]; 3];
        for axis in 0..3 {
            for j in 0..3 {
                dt_grad_h0[axis][j] =
                    spatial_diff1_o4(&v, l, off_ix, off_iy, off_iz, axis, |row| row[j + 1]);
            }
        }
        off_dt_grad_h0_series.push(dt_grad_h0);
        off_hess_h00_series.push(spatial_hessian_h00_o4(&h, l, off_ix, off_iy, off_iz));

        let row_off = h[off_idx];
        let temporal_mag = row_off[0].abs()
            + (row_off[1] * row_off[1] + row_off[2] * row_off[2] + row_off[3] * row_off[3]).sqrt();
        let spatial_norm = (row_off[4] * row_off[4]
            + 2.0 * row_off[5] * row_off[5]
            + 2.0 * row_off[6] * row_off[6]
            + row_off[7] * row_off[7]
            + 2.0 * row_off[8] * row_off[8]
            + row_off[9] * row_off[9])
            .sqrt();
        let g_amp = if spatial_norm > 1e-24 {
            temporal_mag / spatial_norm
        } else {
            0.0
        };
        off_gauge_amp_series.push(g_amp);
    }

    // Measure de Donder divergence residual d^mu hbar_{mu nu} off-axis in the wave zone (x=3, y=2, z=r_check)
    let mut max_dedonder_div_residual_d4 = 0.0f64;
    let c_idx = center as usize;
    let r_check = probe_radii[0];
    for dz_off in [r_check, r_check + 1] {
        let ix = c_idx + 3;
        let iy = c_idx + 2;
        let iz = c_idx + dz_off;
        let idx = (ix * l + iy) * l + iz;
        let mut div_0 = -v[idx][0];
        let mut div_1 = -v[idx][1];
        let mut div_2 = -v[idx][2];
        let mut div_3 = -v[idx][3];
        div_0 += spatial_diff1_o4(&h, l, ix, iy, iz, 0, |r| r[1])
            + spatial_diff1_o4(&h, l, ix, iy, iz, 1, |r| r[2])
            + spatial_diff1_o4(&h, l, ix, iy, iz, 2, |r| r[3]);
        div_1 += spatial_diff1_o4(&h, l, ix, iy, iz, 0, |r| r[4])
            + spatial_diff1_o4(&h, l, ix, iy, iz, 1, |r| r[5])
            + spatial_diff1_o4(&h, l, ix, iy, iz, 2, |r| r[6]);
        div_2 += spatial_diff1_o4(&h, l, ix, iy, iz, 0, |r| r[5])
            + spatial_diff1_o4(&h, l, ix, iy, iz, 1, |r| r[7])
            + spatial_diff1_o4(&h, l, ix, iy, iz, 2, |r| r[8]);
        div_3 += spatial_diff1_o4(&h, l, ix, iy, iz, 0, |r| r[6])
            + spatial_diff1_o4(&h, l, ix, iy, iz, 1, |r| r[8])
            + spatial_diff1_o4(&h, l, ix, iy, iz, 2, |r| r[9]);
        let mag = (div_0 * div_0 + div_1 * div_1 + div_2 * div_2 + div_3 * div_3).sqrt();
        let ref_scale = (v[idx][4].powi(2) + v[idx][5].powi(2) + v[idx][0].powi(2)).sqrt().max(1e-12);
        max_dedonder_div_residual_d4 = max_dedonder_div_residual_d4.max(mag / ref_scale);
    }

    // Measure steady-state amplitudes, phase velocity c_GW, orthogonality, Isaacson flux, and
    // steady-state MAXIMUM on-axis + off-axis ghost ratios over exact 1 period [t_max - period, t_max].
    let period = 2.0 * PI / omega;
    let t_win_end = t_max;
    let t_win_start = t_win_end - period;
    let mut amp_plus_d4 = Vec::new();
    let mut amp_cross_d4 = Vec::new();
    let mut r_times_amp_plus_d4 = Vec::new();
    let mut phases = Vec::new();

    let mut dot_px = 0.0;
    let mut norm_p2 = 0.0;
    let mut norm_x2 = 0.0;
    let mut flux_sum = 0.0;
    let mut flux_cnt = 0usize;
    let mut binary_wave_ghost_on_axis_max = 0.0f64;
    let mut binary_wave_ghost_off_axis_ricci_max = 0.0f64;
    let mut binary_wave_off_axis_gauge_amp_ratio = 0.0f64;
    let mut binary_wave_off_axis_raw_trace_ratio = 0.0f64;

    for ri in 0..probe_radii.len() {
        let mut s_c = 0.0;
        let mut s_s = 0.0;
        let mut s_xc = 0.0;
        let mut s_xs = 0.0;
        let mut cnt = 0.0;
        let r_val = probe_radii[ri] as f64;
        for si in 1..(times.len() - 1) {
            let t = times[si];
            if t > t_win_start && t <= t_win_end {
                let hp = hp_series[ri][si];
                let hx = hx_series[ri][si];
                s_c += hp * (omega * t).cos();
                s_s += hp * (omega * t).sin();
                s_xc += hx * (omega * t).cos();
                s_xs += hx * (omega * t).sin();
                cnt += 1.0;
                if ri == 1 {
                    dot_px += hp * hx;
                    norm_p2 += hp * hp;
                    norm_x2 += hx * hx;
                    let dhp = (hp_series[ri][si + 1] - hp_series[ri][si - 1]) / (2.0 * dt);
                    let dhx = (hx_series[ri][si + 1] - hx_series[ri][si - 1]) / (2.0 * dt);
                    flux_sum += (r_val * r_val / (32.0 * PI * g_newton)) * 2.0 * (dhp * dhp + dhx * dhx);
                    flux_cnt += 1;
                    binary_wave_ghost_on_axis_max =
                        binary_wave_ghost_on_axis_max.max(ghost_series[si]);

                    if si >= 2 && si + 2 < times.len() {
                        let mut e_riem = [[0.0f64; 3]; 3];
                        let mut e_raw = [[0.0f64; 3]; 3];
                        for i in 0..3 {
                            for j in 0..3 {
                                let d2t_hij = (-off_v_hij_series[si + 2][i][j]
                                    + 8.0 * off_v_hij_series[si + 1][i][j]
                                    - 8.0 * off_v_hij_series[si - 1][i][j]
                                    + off_v_hij_series[si - 2][i][j])
                                    / (12.0 * dt);
                                e_raw[i][j] = -0.5 * d2t_hij;
                                e_riem[i][j] = -0.5
                                    * (d2t_hij
                                        - off_dt_grad_h0_series[si][i][j]
                                        - off_dt_grad_h0_series[si][j][i]
                                        + off_hess_h00_series[si][i][j]);
                            }
                        }
                        let e_tt = apply_tt_projector_3d(e_riem, off_nhat);
                        let mut norm_ett_sq = 0.0;
                        for i in 0..3 {
                            for j in 0..3 {
                                norm_ett_sq += e_tt[i][j] * e_tt[i][j];
                            }
                        }
                        let norm_ett = norm_ett_sq.sqrt();
                        if norm_ett > 1e-18 {
                            let tr_e = (e_riem[0][0] + e_riem[1][1] + e_riem[2][2]).abs();
                            let tr_raw = (e_raw[0][0] + e_raw[1][1] + e_raw[2][2]).abs();
                            binary_wave_ghost_off_axis_ricci_max =
                                binary_wave_ghost_off_axis_ricci_max.max(tr_e / norm_ett);
                            binary_wave_off_axis_raw_trace_ratio =
                                binary_wave_off_axis_raw_trace_ratio.max(tr_raw / norm_ett);
                        }
                        binary_wave_off_axis_gauge_amp_ratio =
                            binary_wave_off_axis_gauge_amp_ratio.max(off_gauge_amp_series[si]);
                    }
                }
            }
        }
        let a_p = 2.0 * (s_c * s_c + s_s * s_s).sqrt() / cnt;
        let a_x = 2.0 * (s_xc * s_xc + s_xs * s_xs).sqrt() / cnt;
        amp_plus_d4.push(a_p);
        amp_cross_d4.push(a_x);
        r_times_amp_plus_d4.push(r_val * a_p);
        phases.push(s_s.atan2(s_c));
    }

    let plus_cross_orthogonality_cos = dot_px / (norm_p2 * norm_x2).sqrt().max(1e-30);
    let mut dphi = phases[1] - phases[0];
    while dphi < 0.0 {
        dphi += 2.0 * PI;
    }
    while dphi > PI {
        dphi -= 2.0 * PI;
    }
    let dr = (probe_radii[1] - probe_radii[0]) as f64;
    let measured_c_gw_d4 = (omega * dr) / dphi;
    let isaacson_flux_avg = flux_sum / (flux_cnt as f64);
    let analytic_flux_plus_z =
        (g_newton * omega.powi(6) * i0 * i0 / (4.0 * PI)) * (-omega * omega * sigma * sigma).exp();
    let isaacson_flux_ratio_vs_quadrupole = isaacson_flux_avg / analytic_flux_plus_z;
    let binary_wave_ghost_ratio_far =
        binary_wave_ghost_on_axis_max.max(binary_wave_ghost_off_axis_ricci_max);

    // 2. Direct 3+1D 10-component spin-2 TT eigenmode time evolution on D_4 vs Z^4
    //    using exact equal-norm Pythagorean lattice wavevectors (3,0,0) vs (2,2,1) (|m|=3)
    //    and (6,0,0) vs (4,4,2) (|m|=6)!
    let eigenmode_specs: [(&'static str, [isize; 3]); 4] = [
        ("m3_axis_(3,0,0)", [3, 0, 0]),
        ("m3_oblique_(2,2,1)", [2, 2, 1]),
        ("m6_axis_(6,0,0)", [6, 0, 0]),
        ("m6_oblique_(4,4,2)", [4, 4, 2]),
    ];
    let eig_results: Vec<(f64, f64, f64, f64)> = thread::scope(|s| {
        let handles: Vec<_> = eigenmode_specs
            .iter()
            .map(|&(_label, m_vec)| {
                let h_d4 = s.spawn(move || measure_spin2_eigenmode_on_lattice(LatticeKind::D4, l, m_vec, 1));
                let h_z4 = s.spawn(move || measure_spin2_eigenmode_on_lattice(LatticeKind::Z4, l, m_vec, 1));
                (h_d4, h_z4)
            })
            .collect();
        handles
            .into_iter()
            .map(|(hd, hz)| {
                let (vp_d4, gl_d4) = hd.join().unwrap();
                let (vp_z4, gl_z4) = hz.join().unwrap();
                (vp_d4, gl_d4, vp_z4, gl_z4)
            })
            .collect()
    });
    let mut eigenmodes = Vec::new();
    let mut eigenmode_ghost_leakage_max = 0.0f64;
    for (idx, &(label, m_vec)) in eigenmode_specs.iter().enumerate() {
        let (v_ph_d4, gl_d4, v_ph_z4, gl_z4) = eig_results[idx];
        eigenmode_ghost_leakage_max = eigenmode_ghost_leakage_max.max(gl_d4).max(gl_z4);
        let kappa = 2.0 * PI * ((m_vec[0].pow(2) + m_vec[1].pow(2) + m_vec[2].pow(2)) as f64).sqrt()
            / (l as f64);
        eigenmodes.push(Spin2EigenmodeMeasurement {
            label,
            m_vec,
            kappa,
            v_ph_d4,
            v_ph_z4,
            max_ghost_leakage_d4: gl_d4,
            max_ghost_leakage_z4: gl_z4,
        });
    }

    let d4_m3_aniso = (eigenmodes[0].v_ph_d4 - eigenmodes[1].v_ph_d4).abs();
    let d4_m6_aniso = (eigenmodes[2].v_ph_d4 - eigenmodes[3].v_ph_d4).abs();
    let z4_m3_aniso = (eigenmodes[0].v_ph_z4 - eigenmodes[1].v_ph_z4).abs();
    let z4_m6_aniso = (eigenmodes[2].v_ph_z4 - eigenmodes[3].v_ph_z4).abs();
    let v_ph_ratio_d4_m3_vs_m6_aniso_drop = d4_m6_aniso / d4_m3_aniso.max(1e-18);
    let v_ph_ratio_z4_m3_vs_m6_aniso_drop = z4_m6_aniso / z4_m3_aniso.max(1e-18);

    // 3. Full 4D D_4 vs Z^4 wave dispersion phase-velocity anisotropy sweep across kappa = 0.1..0.8
    let s2_4d = 0.5f64.sqrt();
    let s4_4d = 0.5f64;
    let dirs_4d: [[f64; 4]; 3] = [
        [1.0, 0.0, 0.0, 0.0],
        [s2_4d, s2_4d, 0.0, 0.0],
        [s4_4d, s4_4d, s4_4d, s4_4d],
    ];
    let bz_kappas = vec![0.1, 0.2, 0.4, 0.8];
    let mut bz_d4_anisotropies = Vec::new();
    let mut bz_z4_anisotropies = Vec::new();
    for &kap in &bz_kappas {
        let mut d4_vs = [0.0f64; 3];
        let mut z4_vs = [0.0f64; 3];
        for di in 0..3 {
            let kv = [
                kap * dirs_4d[di][0],
                kap * dirs_4d[di][1],
                kap * dirs_4d[di][2],
                kap * dirs_4d[di][3],
            ];
            d4_vs[di] = d4_wave_symbol(kv).sqrt() / kap;
            z4_vs[di] = z4_wave_symbol(kv).sqrt() / kap;
        }
        bz_d4_anisotropies.push((d4_vs[0] - d4_vs[1]).abs().max((d4_vs[0] - d4_vs[2]).abs()));
        bz_z4_anisotropies.push((z4_vs[0] - z4_vs[1]).abs().max((z4_vs[0] - z4_vs[2]).abs()));
    }
    let bz_z4_over_d4_at_k04 = bz_z4_anisotropies[2] / bz_d4_anisotropies[2];
    let bz_d4_halving_ratio = bz_d4_anisotropies[2] / bz_d4_anisotropies[1];
    let bz_z4_halving_ratio = bz_z4_anisotropies[2] / bz_z4_anisotropies[1];

    PartBReport {
        grid_l: l,
        n_sites,
        binary_omega: omega,
        max_dedonder_div_residual_d4,
        probe_radii,
        amp_plus_d4,
        amp_cross_d4,
        r_times_amp_plus_d4,
        plus_cross_orthogonality_cos,
        measured_c_gw_d4,
        isaacson_flux_ratio_vs_quadrupole,
        binary_wave_ghost_on_axis_max,
        binary_wave_ghost_off_axis_ricci_max,
        binary_wave_off_axis_gauge_amp_ratio,
        binary_wave_off_axis_raw_trace_ratio,
        binary_wave_ghost_ratio_far,
        eigenmode_ghost_leakage_max,
        v_ph_ratio_d4_m3_vs_m6_aniso_drop,
        v_ph_ratio_z4_m3_vs_m6_aniso_drop,
        eigenmodes,
        bz_kappas,
        bz_d4_anisotropies,
        bz_z4_anisotropies,
        bz_z4_over_d4_at_k04,
        bz_d4_halving_ratio,
        bz_z4_halving_ratio,
    }
}

// =================================================================================================
// 4. PART C: 3+1D SPHERICALLY SYMMETRIC HOLONOMY OPPENHEIMER-SNYDER COLLAPSE & 3D MASS RECONSTRUCTION
// =================================================================================================

struct BounceMassRun {
    mass: f64,
    box_half_3d: f64,
    r_min_analytic: f64,
    r_min_observed: f64,
    r_bounce_rel_err: f64,
    rho_peak_over_crit: f64,
    v_at_bounce_abs: f64,
    r_ddot_at_bounce: f64,
    r_ddot_analytic: f64,
    max_energy_drift: f64,
    misner_sharp_mass_drift: f64,
    kretschmann_peak_observed: f64,
    kretschmann_ceiling_analytic: f64,
    kretschmann_ext_at_bounce: f64,
    time_symmetry_rel_err: f64,
    trajectory_radii_3d: [f64; 4],
    adm_mass_errs_trajectory_3d: [f64; 4],
    adm_mass_conservation_err_3d: f64,
}

struct PartCReport {
    reduction_model: &'static str,
    grid_n_3d: usize,
    g_newton: f64,
    rho_crit: f64,
    kretschmann_ceiling_analytic: f64,
    mass_runs: Vec<BounceMassRun>,
    classical_gr_r_ratio_min: f64,
    classical_gr_kretschmann_blowup_factor: f64,
    low_density_ratios: Vec<f64>,
    low_density_h2_rel_errs: Vec<f64>,
    low_density_r_rel_errs: Vec<f64>,
}

fn integrate_3d_dust_ball_adm_mass(
    half: f64,
    r_ball: f64,
    rho_val: f64,
    grid_n: usize,
    threads: usize,
) -> f64 {
    // Fixed Eulerian 3D box [-half, half]^3 quadrature using fixed grid smoothing eps = 1.25 * dx
    // and smooth cosine taper w(r) = 0.5 * (1 + cos(pi * (r - (R - eps)) / (2 * eps))) in [R-eps, R+eps].
    let dx = (2.0 * half) / (grid_n as f64);
    let dv = dx * dx * dx;
    let eps = 1.25 * dx;
    let r_in = (r_ball - eps).max(0.0);
    let r_out = r_ball + eps;
    let r_in_sq = r_in * r_in;
    let r_out_sq = r_out * r_out;

    let n_workers = threads.max(1).min(grid_n);
    let chunk = (grid_n + n_workers - 1) / n_workers;
    let partial_sums: Vec<f64> = thread::scope(|s| {
        let mut handles = Vec::new();
        for tid in 0..n_workers {
            let x_start = tid * chunk;
            let x_end = (x_start + chunk).min(grid_n);
            if x_start >= x_end {
                continue;
            }
            handles.push(s.spawn(move || {
                let mut local_vol = 0.0f64;
                for ix in x_start..x_end {
                    let x = -half + ((ix as f64) + 0.5) * dx;
                    let x2 = x * x;
                    if x2 >= r_out_sq {
                        continue;
                    }
                    for iy in 0..grid_n {
                        let y = -half + ((iy as f64) + 0.5) * dx;
                        let xy2 = x2 + y * y;
                        if xy2 >= r_out_sq {
                            continue;
                        }
                        for iz in 0..grid_n {
                            let z = -half + ((iz as f64) + 0.5) * dx;
                            let r2 = xy2 + z * z;
                            if r2 <= r_in_sq {
                                local_vol += 1.0;
                            } else if r2 < r_out_sq {
                                let r = r2.sqrt();
                                let t = (r - r_in) / (r_out - r_in);
                                local_vol += 0.5 * (1.0 + (PI * t).cos());
                            }
                        }
                    }
                }
                local_vol
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let total_cells: f64 = partial_sums.into_iter().sum();
    rho_val * total_cells * dv
}

fn run_part_c_holonomy_bounce(mode: RunMode, threads: usize) -> PartCReport {
    let g = 1.0f64;
    let rho_crit = 1.0f64;
    let kretschmann_ceiling_analytic = 192.0 * PI * PI * g * g * rho_crit * rho_crit;
    // Fixed per-mass Eulerian cubic box half-widths covering full R_0 -> R_min collapse
    let mass_boxes: [(f64, f64); 3] = [(1.0, 5.5), (4.0, 9.0), (16.0, 14.0)];
    let (n_steps_half, grid_n_3d) = match mode {
        RunMode::Smoke => (20000usize, 96usize),
        RunMode::Full => (40000usize, 160usize),
    };

    let mut mass_runs = Vec::new();
    for &(mass, box_half_3d) in &mass_boxes {
        let r_min_analytic = (3.0 * mass / (4.0 * PI * rho_crit)).powf(1.0 / 3.0);
        let r0 = 8.0 * r_min_analytic;
        let rho0 = 3.0 * mass / (4.0 * PI * r0.powi(3));
        let v0 = -((2.0 * g * mass / r0) * (1.0 - rho0 / rho_crit)).sqrt();

        let t_bounce = (r_min_analytic.powi(3) / (2.0 * g * mass)).sqrt()
            * (2.0 / 3.0)
            * ((r0 / r_min_analytic).powi(3) - 1.0).sqrt();
        let total_steps = 2 * n_steps_half;
        let dt = (2.0 * t_bounce) / (total_steps as f64);

        // Coupled 3-component spherically symmetric Oppenheimer-Snyder ODE: (r, v, rho)
        // dr/dt = v, dv/dt = -(4 pi G / 3) rho r (1 - 4 rho / rho_crit), drho/dt = -3 (v / r) rho
        let os_rhs = |r: f64, v: f64, rho: f64| -> (f64, f64, f64) {
            let dr = v;
            let dv = -(4.0 * PI * g / 3.0) * rho * r * (1.0 - 4.0 * rho / rho_crit);
            let drho = -3.0 * (v / r) * rho;
            (dr, dv, drho)
        };
        let eff_energy = |r: f64, v: f64, rho: f64| -> f64 {
            0.5 * v * v - (4.0 * PI * g / 3.0) * rho * r * r * (1.0 - rho / rho_crit)
        };
        let misner_sharp = |r: f64, rho: f64| -> f64 { (4.0 * PI / 3.0) * rho * r.powi(3) };
        let kretschmann_state = |rho: f64| -> f64 {
            let x = rho / rho_crit;
            let h2 = (8.0 * PI * g / 3.0) * rho * (1.0 - x);
            let h_dot_plus_h2 = (4.0 * PI * g * rho_crit / 3.0) * x * (4.0 * x - 1.0);
            12.0 * (h2 * h2 + h_dot_plus_h2 * h_dot_plus_h2)
        };

        let mut r = r0;
        let mut v = v0;
        let mut rho = rho0;
        let mut r_min_observed = r0;
        let mut rho_peak_observed = rho0;
        let mut max_energy_drift = eff_energy(r, v, rho).abs();
        let mut misner_sharp_mass_drift = (misner_sharp(r, rho) - mass).abs() / mass;
        let mut kretschmann_peak_observed = kretschmann_state(rho0);
        let mut v_at_bounce = v0;
        let mut r_ddot_at_bounce = os_rhs(r0, v0, rho0).1;

        let mut r_mid_obs = r0;
        let mut rho_mid_obs = rho0;
        let mut r_bounce_obs = r0;
        let mut rho_bounce_obs = rho0;

        for step in 0..total_steps {
            let (k1r, k1v, k1d) = os_rhs(r, v, rho);
            let (k2r, k2v, k2d) = os_rhs(r + 0.5 * dt * k1r, v + 0.5 * dt * k1v, rho + 0.5 * dt * k1d);
            let (k3r, k3v, k3d) = os_rhs(r + 0.5 * dt * k2r, v + 0.5 * dt * k2v, rho + 0.5 * dt * k2d);
            let (k4r, k4v, k4d) = os_rhs(r + dt * k3r, v + dt * k3v, rho + dt * k3d);
            r += (dt / 6.0) * (k1r + 2.0 * k2r + 2.0 * k3r + k4r);
            v += (dt / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v);
            rho += (dt / 6.0) * (k1d + 2.0 * k2d + 2.0 * k3d + k4d);

            if r < r_min_observed {
                r_min_observed = r;
            }
            if rho > rho_peak_observed {
                rho_peak_observed = rho;
            }
            max_energy_drift = max_energy_drift.max(eff_energy(r, v, rho).abs());
            misner_sharp_mass_drift =
                misner_sharp_mass_drift.max((misner_sharp(r, rho) - mass).abs() / mass);
            kretschmann_peak_observed = kretschmann_peak_observed.max(kretschmann_state(rho));

            if step + 1 == n_steps_half / 2 {
                r_mid_obs = r;
                rho_mid_obs = rho;
            }
            if step + 1 == n_steps_half {
                v_at_bounce = v;
                r_ddot_at_bounce = os_rhs(r, v, rho).1;
                r_bounce_obs = r;
                rho_bounce_obs = rho;
            }
        }
        let r_final_obs = r;
        let rho_final_obs = rho;

        let r_bounce_rel_err = (r_min_observed - r_min_analytic).abs() / r_min_analytic;
        let rho_peak_over_crit = rho_peak_observed / rho_crit;
        let r_ddot_analytic = 4.0 * PI * g * rho_crit * r_min_analytic;
        let m_ms_bounce = misner_sharp(r_bounce_obs, rho_bounce_obs);
        let kretschmann_ext_at_bounce =
            48.0 * g * g * m_ms_bounce * m_ms_bounce / r_bounce_obs.powi(6);
        let time_symmetry_rel_err = (r_final_obs - r0).abs() / r0;

        // 3D fixed Eulerian box mass quadrature evaluated directly on actual RK4 trajectory states:
        // [initial r0, mid-infall r_mid, bounce r_min, post-bounce r_final]
        let traj_states = [
            (r0, rho0),
            (r_mid_obs, rho_mid_obs),
            (r_bounce_obs, rho_bounce_obs),
            (r_final_obs, rho_final_obs),
        ];
        let mut trajectory_radii_3d = [0.0f64; 4];
        let mut adm_mass_errs_trajectory_3d = [0.0f64; 4];
        let mut adm_mass_conservation_err_3d = 0.0f64;
        for (idx, &(rt, rhot)) in traj_states.iter().enumerate() {
            let m_3d =
                integrate_3d_dust_ball_adm_mass(box_half_3d, rt, rhot, grid_n_3d, threads);
            let rel_err = (m_3d - mass).abs() / mass;
            trajectory_radii_3d[idx] = rt;
            adm_mass_errs_trajectory_3d[idx] = rel_err;
            adm_mass_conservation_err_3d = adm_mass_conservation_err_3d.max(rel_err);
        }

        mass_runs.push(BounceMassRun {
            mass,
            box_half_3d,
            r_min_analytic,
            r_min_observed,
            r_bounce_rel_err,
            rho_peak_over_crit,
            v_at_bounce_abs: v_at_bounce.abs(),
            r_ddot_at_bounce,
            r_ddot_analytic,
            max_energy_drift,
            misner_sharp_mass_drift,
            kretschmann_peak_observed,
            kretschmann_ceiling_analytic,
            kretschmann_ext_at_bounce,
            time_symmetry_rel_err,
            trajectory_radii_3d,
            adm_mass_errs_trajectory_3d,
            adm_mass_conservation_err_3d,
        });
    }

    // Classical GR singular collapse contrast for M = 1.0 (rho_crit -> infinity)
    let m1 = 1.0f64;
    let r_min1 = (3.0 * m1 / (4.0 * PI * rho_crit)).powf(1.0 / 3.0);
    let r0_cl = 8.0 * r_min1;
    let k0_cl = {
        let rho = 3.0 * m1 / (4.0 * PI * r0_cl.powi(3));
        let h2 = (8.0 * PI * g / 3.0) * rho;
        let hd_p_h2 = -(4.0 * PI * g / 3.0) * rho;
        12.0 * (h2 * h2 + hd_p_h2 * hd_p_h2)
    };
    let mut r_cl = r0_cl;
    let mut v_cl = -(2.0 * g * m1 / r_cl).sqrt();
    let t_sing = (r0_cl.powi(3) / (2.0 * g * m1)).sqrt() * (2.0 / 3.0);
    // Integrate with 20000 substeps up to 0.9999 * t_sing
    let cl_steps = 20000usize;
    let dt_cl = (0.9999 * t_sing) / (cl_steps as f64);
    for _ in 0..cl_steps {
        let a1 = -(g * m1 / (r_cl * r_cl));
        let k1r = v_cl;
        let k2r = v_cl + 0.5 * dt_cl * a1;
        let r2 = r_cl + 0.5 * dt_cl * k1r;
        let a2 = -(g * m1 / (r2 * r2));
        let k3r = v_cl + 0.5 * dt_cl * a2;
        let r3 = r_cl + 0.5 * dt_cl * k2r;
        let a3 = -(g * m1 / (r3 * r3));
        let k4r = v_cl + dt_cl * a3;
        let r4 = r_cl + dt_cl * k3r;
        let a4 = -(g * m1 / (r4 * r4));
        r_cl += (dt_cl / 6.0) * (k1r + 2.0 * k2r + 2.0 * k3r + k4r);
        v_cl += (dt_cl / 6.0) * (a1 + 2.0 * a2 + 2.0 * a3 + a4);
    }
    let k_final_cl = {
        let rho = 3.0 * m1 / (4.0 * PI * r_cl.powi(3));
        let h2 = (8.0 * PI * g / 3.0) * rho;
        let hd_p_h2 = -(4.0 * PI * g / 3.0) * rho;
        12.0 * (h2 * h2 + hd_p_h2 * hd_p_h2)
    };
    let classical_gr_r_ratio_min = r_cl / r0_cl;
    let classical_gr_kretschmann_blowup_factor = k_final_cl / k0_cl;

    // Low-density agreement measured from paired dynamical RK4 trajectories (holonomy vs classical GR)
    // evolved across the same freefall fraction Delta t = 0.15 * sqrt(R_start^3 / (2GM)).
    let low_density_ratios: Vec<f64> = vec![1.0e-2, 1.0e-3, 1.0e-4];
    let mut low_density_h2_rel_errs = Vec::new();
    let mut low_density_r_rel_errs = Vec::new();
    for &eps in &low_density_ratios {
        let r_start = r_min1 / eps.powf(1.0 / 3.0);
        let rho_start = 3.0 * m1 / (4.0 * PI * r_start.powi(3));
        let dt_dyn = 0.15 * (r_start.powi(3) / (2.0 * g * m1)).sqrt();
        let probe_steps = 1000usize;
        let dt_p = dt_dyn / (probe_steps as f64);

        let mut rh = r_start;
        let mut vh = -((2.0 * g * m1 / r_start) * (1.0 - rho_start / rho_crit)).sqrt();
        let mut rhoh = rho_start;
        let rhs_hol = |r: f64, v: f64, rho: f64| -> (f64, f64, f64) {
            (
                v,
                -(4.0 * PI * g / 3.0) * rho * r * (1.0 - 4.0 * rho / rho_crit),
                -3.0 * (v / r) * rho,
            )
        };

        let mut rc = r_start;
        let mut vc = -(2.0 * g * m1 / r_start).sqrt();
        let mut rhoc = rho_start;
        let rhs_cl = |r: f64, v: f64, rho: f64| -> (f64, f64, f64) {
            (v, -(4.0 * PI * g / 3.0) * rho * r, -3.0 * (v / r) * rho)
        };

        for _ in 0..probe_steps {
            let (k1r, k1v, k1d) = rhs_hol(rh, vh, rhoh);
            let (k2r, k2v, k2d) = rhs_hol(rh + 0.5 * dt_p * k1r, vh + 0.5 * dt_p * k1v, rhoh + 0.5 * dt_p * k1d);
            let (k3r, k3v, k3d) = rhs_hol(rh + 0.5 * dt_p * k2r, vh + 0.5 * dt_p * k2v, rhoh + 0.5 * dt_p * k2d);
            let (k4r, k4v, k4d) = rhs_hol(rh + dt_p * k3r, vh + dt_p * k3v, rhoh + dt_p * k3d);
            rh += (dt_p / 6.0) * (k1r + 2.0 * k2r + 2.0 * k3r + k4r);
            vh += (dt_p / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v);
            rhoh += (dt_p / 6.0) * (k1d + 2.0 * k2d + 2.0 * k3d + k4d);

            let (c1r, c1v, c1d) = rhs_cl(rc, vc, rhoc);
            let (c2r, c2v, c2d) = rhs_cl(rc + 0.5 * dt_p * c1r, vc + 0.5 * dt_p * c1v, rhoc + 0.5 * dt_p * c1d);
            let (c3r, c3v, c3d) = rhs_cl(rc + 0.5 * dt_p * c2r, vc + 0.5 * dt_p * c2v, rhoc + 0.5 * dt_p * c2d);
            let (c4r, c4v, c4d) = rhs_cl(rc + dt_p * c3r, vc + dt_p * c3v, rhoc + dt_p * c3d);
            rc += (dt_p / 6.0) * (c1r + 2.0 * c2r + 2.0 * c3r + c4r);
            vc += (dt_p / 6.0) * (c1v + 2.0 * c2v + 2.0 * c3v + c4v);
            rhoc += (dt_p / 6.0) * (c1d + 2.0 * c2d + 2.0 * c3d + c4d);
        }

        let h2_hol_end = (vh / rh).powi(2);
        let h2_cl_end = (vc / rc).powi(2);
        low_density_h2_rel_errs.push((h2_hol_end - h2_cl_end).abs() / h2_cl_end);
        low_density_r_rel_errs.push((rh - rc).abs() / rc);
    }

    PartCReport {
        reduction_model: "spherically_symmetric_oppenheimer_snyder_rk4_coupled_to_3d_eulerian_mass_reconstruction",
        grid_n_3d,
        g_newton: g,
        rho_crit,
        kretschmann_ceiling_analytic,
        mass_runs,
        classical_gr_r_ratio_min,
        classical_gr_kretschmann_blowup_factor,
        low_density_ratios,
        low_density_h2_rel_errs,
        low_density_r_rel_errs,
    }
}

// =================================================================================================
// 5. JSON SERIALIZATION & UNIT TESTS
// =================================================================================================

fn format_json(
    mode: RunMode,
    wall_ms: f64,
    threads: usize,
    a: &PartAReport,
    b: &PartBReport,
    c: &PartCReport,
) -> String {
    let mut s = String::from("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"threads\": {},\n", threads));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part A
    s.push_str("  \"part_a_lensing\": {\n");
    s.push_str(&format!("    \"r_box\": {},\n", a.r_box));
    s.push_str(&format!("    \"grid_n\": {},\n", a.grid_n));
    s.push_str(&format!("    \"n_sites\": {},\n", a.n_sites));
    s.push_str(&format!("    \"gm\": {},\n", fmt_f64(a.gm)));
    s.push_str(&format!("    \"z_half\": {},\n", fmt_f64(a.z_half)));
    s.push_str(&format!(
        "    \"d4_poisson_residual_inf\": {},\n",
        fmt_f64(a.d4_poisson_residual_inf)
    ));
    s.push_str(&format!(
        "    \"z4_poisson_residual_inf\": {},\n",
        fmt_f64(a.z4_poisson_residual_inf)
    ));
    s.push_str(&format!("    \"d4_cg_iters\": {},\n", a.d4_cg_iters));
    s.push_str(&format!("    \"z4_cg_iters\": {},\n", a.z4_cg_iters));
    s.push_str(&format!(
        "    \"max_null_hamiltonian_err\": {},\n",
        fmt_f64(a.max_null_hamiltonian_err)
    ));
    s.push_str(&format!(
        "    \"d4_potential_aniso_r2_36\": {},\n",
        fmt_f64(a.d4_potential_aniso_r2_36)
    ));
    s.push_str(&format!(
        "    \"z4_potential_aniso_r2_36\": {},\n",
        fmt_f64(a.z4_potential_aniso_r2_36)
    ));
    s.push_str(&format!(
        "    \"d4_potential_aniso_r2_144\": {},\n",
        fmt_f64(a.d4_potential_aniso_r2_144)
    ));
    s.push_str(&format!(
        "    \"z4_potential_aniso_r2_144\": {},\n",
        fmt_f64(a.z4_potential_aniso_r2_144)
    ));
    s.push_str(&format!(
        "    \"d4_aniso_halving_ratio_b4_to_b8\": {},\n",
        fmt_f64(a.d4_aniso_halving_ratio_b4_to_b8)
    ));
    s.push_str(&format!(
        "    \"z4_aniso_halving_ratio_b4_to_b8\": {},\n",
        fmt_f64(a.z4_aniso_halving_ratio_b4_to_b8)
    ));
    s.push_str("    \"impact_reports\": [\n");
    for (idx, r) in a.impact_reports.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"impact_b\": {},\n", fmt_f64(r.impact_b)));
        s.push_str(&format!(
            "        \"theta_analytic_gr\": {},\n",
            fmt_f64(r.theta_analytic_gr)
        ));
        s.push_str(&format!(
            "        \"theta_d4_axis_gr\": {},\n",
            fmt_f64(r.theta_d4_axis_gr)
        ));
        s.push_str(&format!(
            "        \"theta_d4_face_gr\": {},\n",
            fmt_f64(r.theta_d4_face_gr)
        ));
        s.push_str(&format!(
            "        \"theta_d4_body_gr\": {},\n",
            fmt_f64(r.theta_d4_body_gr)
        ));
        s.push_str(&format!(
            "        \"theta_d4_axis_newt\": {},\n",
            fmt_f64(r.theta_d4_axis_newt)
        ));
        s.push_str(&format!(
            "        \"einstein_factor_d4\": {},\n",
            fmt_f64(r.einstein_factor_d4)
        ));
        s.push_str(&format!(
            "        \"rel_err_d4_vs_4gm_b\": {},\n",
            fmt_f64(r.rel_err_d4_vs_4gm_b)
        ));
        s.push_str(&format!(
            "        \"theta_z4_axis_gr\": {},\n",
            fmt_f64(r.theta_z4_axis_gr)
        ));
        s.push_str(&format!(
            "        \"theta_z4_face_gr\": {},\n",
            fmt_f64(r.theta_z4_face_gr)
        ));
        s.push_str(&format!(
            "        \"theta_z4_body_gr\": {},\n",
            fmt_f64(r.theta_z4_body_gr)
        ));
        s.push_str(&format!(
            "        \"d4_rotational_anisotropy\": {},\n",
            fmt_f64(r.d4_rotational_anisotropy)
        ));
        s.push_str(&format!(
            "        \"z4_rotational_anisotropy\": {},\n",
            fmt_f64(r.z4_rotational_anisotropy)
        ));
        s.push_str(&format!(
            "        \"z4_over_d4_anisotropy_ratio\": {}\n",
            fmt_f64(r.z4_over_d4_anisotropy_ratio)
        ));
        s.push_str(if idx + 1 < a.impact_reports.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part B
    s.push_str("  \"part_b_spin2_waves\": {\n");
    s.push_str(&format!("    \"grid_l\": {},\n", b.grid_l));
    s.push_str(&format!("    \"n_sites\": {},\n", b.n_sites));
    s.push_str(&format!("    \"binary_omega\": {},\n", fmt_f64(b.binary_omega)));
    s.push_str(&format!(
        "    \"max_dedonder_div_residual_d4\": {},\n",
        fmt_f64(b.max_dedonder_div_residual_d4)
    ));
    s.push_str(&format!(
        "    \"probe_radii\": [{}],\n",
        b.probe_radii
            .iter()
            .map(|v| v.to_string())
            .collect::<Vec<_>>()
            .join(", ")
    ));
    s.push_str(&format!(
        "    \"amp_plus_d4\": {},\n",
        fmt_f64_vec(&b.amp_plus_d4)
    ));
    s.push_str(&format!(
        "    \"amp_cross_d4\": {},\n",
        fmt_f64_vec(&b.amp_cross_d4)
    ));
    s.push_str(&format!(
        "    \"r_times_amp_plus_d4\": {},\n",
        fmt_f64_vec(&b.r_times_amp_plus_d4)
    ));
    s.push_str(&format!(
        "    \"plus_cross_orthogonality_cos\": {},\n",
        fmt_f64(b.plus_cross_orthogonality_cos)
    ));
    s.push_str(&format!(
        "    \"measured_c_gw_d4\": {},\n",
        fmt_f64(b.measured_c_gw_d4)
    ));
    s.push_str(&format!(
        "    \"isaacson_flux_ratio_vs_quadrupole\": {},\n",
        fmt_f64(b.isaacson_flux_ratio_vs_quadrupole)
    ));
    s.push_str(&format!(
        "    \"binary_wave_ghost_on_axis_max\": {},\n",
        fmt_f64(b.binary_wave_ghost_on_axis_max)
    ));
    s.push_str(&format!(
        "    \"binary_wave_ghost_off_axis_ricci_max\": {},\n",
        fmt_f64(b.binary_wave_ghost_off_axis_ricci_max)
    ));
    s.push_str(&format!(
        "    \"binary_wave_off_axis_gauge_amp_ratio\": {},\n",
        fmt_f64(b.binary_wave_off_axis_gauge_amp_ratio)
    ));
    s.push_str(&format!(
        "    \"binary_wave_off_axis_raw_trace_ratio\": {},\n",
        fmt_f64(b.binary_wave_off_axis_raw_trace_ratio)
    ));
    s.push_str(&format!(
        "    \"binary_wave_ghost_ratio_far\": {},\n",
        fmt_f64(b.binary_wave_ghost_ratio_far)
    ));
    s.push_str(&format!(
        "    \"eigenmode_ghost_leakage_max\": {},\n",
        fmt_f64(b.eigenmode_ghost_leakage_max)
    ));
    s.push_str(&format!(
        "    \"v_ph_ratio_d4_m3_vs_m6_aniso_drop\": {},\n",
        fmt_f64(b.v_ph_ratio_d4_m3_vs_m6_aniso_drop)
    ));
    s.push_str(&format!(
        "    \"v_ph_ratio_z4_m3_vs_m6_aniso_drop\": {},\n",
        fmt_f64(b.v_ph_ratio_z4_m3_vs_m6_aniso_drop)
    ));
    s.push_str("    \"eigenmodes\": [\n");
    for (idx, em) in b.eigenmodes.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"label\": \"{}\",\n", em.label));
        s.push_str(&format!(
            "        \"m_vec\": [{}, {}, {}],\n",
            em.m_vec[0], em.m_vec[1], em.m_vec[2]
        ));
        s.push_str(&format!("        \"kappa\": {},\n", fmt_f64(em.kappa)));
        s.push_str(&format!("        \"v_ph_d4\": {},\n", fmt_f64(em.v_ph_d4)));
        s.push_str(&format!("        \"v_ph_z4\": {},\n", fmt_f64(em.v_ph_z4)));
        s.push_str(&format!(
            "        \"max_ghost_leakage_d4\": {},\n",
            fmt_f64(em.max_ghost_leakage_d4)
        ));
        s.push_str(&format!(
            "        \"max_ghost_leakage_z4\": {}\n",
            fmt_f64(em.max_ghost_leakage_z4)
        ));
        s.push_str(if idx + 1 < b.eigenmodes.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"bz_kappas\": {},\n",
        fmt_f64_vec(&b.bz_kappas)
    ));
    s.push_str(&format!(
        "    \"bz_d4_anisotropies\": {},\n",
        fmt_f64_vec(&b.bz_d4_anisotropies)
    ));
    s.push_str(&format!(
        "    \"bz_z4_anisotropies\": {},\n",
        fmt_f64_vec(&b.bz_z4_anisotropies)
    ));
    s.push_str(&format!(
        "    \"bz_z4_over_d4_at_k04\": {},\n",
        fmt_f64(b.bz_z4_over_d4_at_k04)
    ));
    s.push_str(&format!(
        "    \"bz_d4_halving_ratio\": {},\n",
        fmt_f64(b.bz_d4_halving_ratio)
    ));
    s.push_str(&format!(
        "    \"bz_z4_halving_ratio\": {}\n",
        fmt_f64(b.bz_z4_halving_ratio)
    ));
    s.push_str("  },\n");

    // Part C
    s.push_str("  \"part_c_holonomy_bounce\": {\n");
    s.push_str(&format!(
        "    \"reduction_model\": \"{}\",\n",
        c.reduction_model
    ));
    s.push_str(&format!("    \"grid_n_3d\": {},\n", c.grid_n_3d));
    s.push_str(&format!("    \"g_newton\": {},\n", fmt_f64(c.g_newton)));
    s.push_str(&format!("    \"rho_crit\": {},\n", fmt_f64(c.rho_crit)));
    s.push_str(&format!(
        "    \"kretschmann_ceiling_analytic\": {},\n",
        fmt_f64(c.kretschmann_ceiling_analytic)
    ));
    s.push_str(&format!(
        "    \"classical_gr_r_ratio_min\": {},\n",
        fmt_f64(c.classical_gr_r_ratio_min)
    ));
    s.push_str(&format!(
        "    \"classical_gr_kretschmann_blowup_factor\": {},\n",
        fmt_f64(c.classical_gr_kretschmann_blowup_factor)
    ));
    s.push_str(&format!(
        "    \"low_density_ratios\": {},\n",
        fmt_f64_vec(&c.low_density_ratios)
    ));
    s.push_str(&format!(
        "    \"low_density_h2_rel_errs\": {},\n",
        fmt_f64_vec(&c.low_density_h2_rel_errs)
    ));
    s.push_str(&format!(
        "    \"low_density_r_rel_errs\": {},\n",
        fmt_f64_vec(&c.low_density_r_rel_errs)
    ));
    s.push_str("    \"mass_runs\": [\n");
    for (idx, m) in c.mass_runs.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"mass\": {},\n", fmt_f64(m.mass)));
        s.push_str(&format!("        \"box_half_3d\": {},\n", fmt_f64(m.box_half_3d)));
        s.push_str(&format!(
            "        \"r_min_analytic\": {},\n",
            fmt_f64(m.r_min_analytic)
        ));
        s.push_str(&format!(
            "        \"r_min_observed\": {},\n",
            fmt_f64(m.r_min_observed)
        ));
        s.push_str(&format!(
            "        \"r_bounce_rel_err\": {},\n",
            fmt_f64(m.r_bounce_rel_err)
        ));
        s.push_str(&format!(
            "        \"rho_peak_over_crit\": {},\n",
            fmt_f64(m.rho_peak_over_crit)
        ));
        s.push_str(&format!(
            "        \"v_at_bounce_abs\": {},\n",
            fmt_f64(m.v_at_bounce_abs)
        ));
        s.push_str(&format!(
            "        \"r_ddot_at_bounce\": {},\n",
            fmt_f64(m.r_ddot_at_bounce)
        ));
        s.push_str(&format!(
            "        \"r_ddot_analytic\": {},\n",
            fmt_f64(m.r_ddot_analytic)
        ));
        s.push_str(&format!(
            "        \"max_energy_drift\": {},\n",
            fmt_f64(m.max_energy_drift)
        ));
        s.push_str(&format!(
            "        \"misner_sharp_mass_drift\": {},\n",
            fmt_f64(m.misner_sharp_mass_drift)
        ));
        s.push_str(&format!(
            "        \"kretschmann_peak_observed\": {},\n",
            fmt_f64(m.kretschmann_peak_observed)
        ));
        s.push_str(&format!(
            "        \"kretschmann_ceiling_analytic\": {},\n",
            fmt_f64(m.kretschmann_ceiling_analytic)
        ));
        s.push_str(&format!(
            "        \"kretschmann_ext_at_bounce\": {},\n",
            fmt_f64(m.kretschmann_ext_at_bounce)
        ));
        s.push_str(&format!(
            "        \"time_symmetry_rel_err\": {},\n",
            fmt_f64(m.time_symmetry_rel_err)
        ));
        s.push_str(&format!(
            "        \"trajectory_radii_3d\": {},\n",
            fmt_f64_vec(&m.trajectory_radii_3d)
        ));
        s.push_str(&format!(
            "        \"adm_mass_errs_trajectory_3d\": {},\n",
            fmt_f64_vec(&m.adm_mass_errs_trajectory_3d)
        ));
        s.push_str(&format!(
            "        \"adm_mass_conservation_err_3d\": {}\n",
            fmt_f64(m.adm_mass_conservation_err_3d)
        ));
        s.push_str(if idx + 1 < c.mass_runs.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();

    let part_a = run_part_a_lensing(cfg.mode, cfg.threads);
    let part_b = run_part_b_spin2_waves(cfg.mode, cfg.threads);
    let part_c = run_part_c_holonomy_bounce(cfg.mode, cfg.threads);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = format_json(cfg.mode, wall_ms, cfg.threads, &part_a, &part_b, &part_c);

    if let Some(ref out_path) = cfg.out_path {
        if let Some(parent) = out_path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut file = File::create(out_path).expect("failed to create JSON output file");
        file.write_all(json.as_bytes())
            .expect("failed to write JSON output");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_d4_vs_z4_wave_symbol_isotropy() {
        let k = 0.25f64;
        let s4 = 0.5f64;
        let s_ax = d4_wave_symbol([k, 0.0, 0.0, 0.0]);
        let s_dg = d4_wave_symbol([k * s4, k * s4, k * s4, k * s4]);
        let iso = k * k - k.powi(4) / 12.0;
        assert!((s_ax - iso).abs() < 1e-6);
        assert!((s_dg - iso).abs() < 1e-6);
        assert!((s_ax - s_dg).abs() < 1e-7);

        let z_ax = z4_wave_symbol([k, 0.0, 0.0, 0.0]);
        let z_dg = z4_wave_symbol([k * s4, k * s4, k * s4, k * s4]);
        let expected_split = (1.0 / 16.0) * k.powi(4);
        assert!(((z_dg - z_ax) - expected_split).abs() < 1e-6);
    }

    #[test]
    fn test_tt_projector_idempotence_and_tracelessness() {
        let k_hat = [0.0, 0.0, 1.0];
        let raw = [[1.5, 0.4, -0.3], [0.4, -0.7, 0.8], [-0.3, 0.8, 2.2]];
        let tt = apply_tt_projector_3d(raw, k_hat);
        let tt2 = apply_tt_projector_3d(tt, k_hat);
        for i in 0..3 {
            for j in 0..3 {
                assert!((tt[i][j] - tt2[i][j]).abs() < 1e-14);
            }
        }
        assert!((tt[0][0] + tt[1][1] + tt[2][2]).abs() < 1e-14);
        assert!(tt[2][0].abs() < 1e-14 && tt[2][1].abs() < 1e-14 && tt[2][2].abs() < 1e-14);
    }

    #[test]
    fn test_smoke_coupled_solvers() {
        let a = run_part_a_lensing(RunMode::Smoke, 4);
        assert!(a.d4_poisson_residual_inf < 1e-11);
        assert!(a.z4_poisson_residual_inf < 1e-11);
        assert!(a.max_null_hamiltonian_err < 1e-6);
        assert!((a.impact_reports[1].einstein_factor_d4 - 2.0).abs() < 5e-3);
        assert!(a.impact_reports[1].z4_over_d4_anisotropy_ratio > 5.0);

        let b = run_part_b_spin2_waves(RunMode::Smoke, 4);
        assert!(b.eigenmode_ghost_leakage_max < 1e-13);
        assert!(b.binary_wave_ghost_on_axis_max < 1e-12);
        assert!(b.binary_wave_off_axis_gauge_amp_ratio > 0.02);
        assert!(b.binary_wave_ghost_off_axis_ricci_max < 0.05);
        assert!((b.measured_c_gw_d4 - 1.0).abs() < 0.05);
        assert!(b.bz_z4_over_d4_at_k04 > 200.0);

        let c = run_part_c_holonomy_bounce(RunMode::Smoke, 4);
        for run in &c.mass_runs {
            assert!(run.r_bounce_rel_err < 1e-9);
            assert!(run.max_energy_drift < 1e-10);
            assert!(run.misner_sharp_mass_drift < 1e-10);
            assert!(run.r_ddot_at_bounce > 0.0);
            assert!(run.adm_mass_conservation_err_3d < 0.05);
            assert!(run.kretschmann_peak_observed <= run.kretschmann_ceiling_analytic * (1.0 + 1e-12));
        }
        assert!(c.low_density_h2_rel_errs[0] > 0.005 && c.low_density_h2_rel_errs[0] < 0.04);
        assert!(c.low_density_h2_rel_errs[2] < 4.0e-4);
    }
}
