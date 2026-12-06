use std::collections::{HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Phase 8 Frontier 1 (U3): Live 3+1D Lorentz Dispersion, Boost Invariance & W(F_4) Foliation Engine
//
// Pure Rust standard library + std::thread (zero external dependencies for offline portability).
// Compares 4D D_4 (24 nearest neighbors; exact O(k^2) + O(k^4) isotropy) against hypercubic Z^4
// (8 nearest neighbors; O(k^2) anisotropy) across:
//   1. Exact 3+1D discrete dispersion (4D Wick-rotated + 3D D_4-slice + Cayley vs Yoshida-4 time)
//   2. Live 3+1D boosted relativistic Klein-Gordon wavepackets across v in {0, 0.2, 0.4, 0.6, 0.8}
//      and directions (1,0,0), (1,1,0)/sqrt(2), (1,1,1)/sqrt(3)
//   3. Exact 1,152-element W(F_4) random-foliation ensemble variance & Collins-Perez suppression
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum LatticeKind {
    D4,
    Z4,
}

impl LatticeKind {
    fn label(self) -> &'static str {
        match self {
            LatticeKind::D4 => "D4",
            LatticeKind::Z4 => "Z4",
        }
    }
}

struct Config {
    smoke: bool,
    out_path: Option<String>,
    threads: usize,
    grid_l: usize,
    steps: usize,
    wf4_trials: usize,
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut smoke = false;
    let mut out_path: Option<String> = None;
    let mut threads_override: Option<usize> = None;
    let mut grid_override: Option<usize> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => smoke = true,
            "--out" => {
                if i + 1 < args.len() {
                    out_path = Some(args[i + 1].clone());
                    i += 1;
                }
            }
            "--threads" => {
                if i + 1 < args.len() {
                    if let Ok(t) = args[i + 1].parse::<usize>() {
                        threads_override = Some(t.max(1));
                    }
                    i += 1;
                }
            }
            "--grid" => {
                if i + 1 < args.len() {
                    if let Ok(g) = args[i + 1].parse::<usize>() {
                        grid_override = Some(g.max(12));
                    }
                    i += 1;
                }
            }
            _ => {}
        }
        i += 1;
    }

    let avail = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    let threads = threads_override.unwrap_or(avail.min(16));
    let grid_l = grid_override.unwrap_or(if smoke { 16 } else { 32 });
    let steps = if smoke { 40 } else { 100 };
    let wf4_trials = if smoke { 64 } else { 512 };

    Config {
        smoke,
        out_path,
        threads,
        grid_l,
        steps,
        wf4_trials,
    }
}

// =================================================================================================
// 1. Exact 3+1D Dispersion & Temporal Integrator Benchmarks (D_4 vs Z^4, Cayley vs Yoshida-4)
// =================================================================================================

#[inline]
fn one_minus_cos(x: f64) -> f64 {
    let s = (0.5 * x).sin();
    2.0 * s * s
}

fn d4_spatial_laplacian_symbol(k: [f64; 3]) -> f64 {
    // Cancellation-free exact p_0 = 0 spatial projection of the 24-root 4D D_4 Laplacian:
    // t_j = 1 - cos(k_j) = 2 sin^2(k_j / 2)
    // L_{D_4}(0, k) = 2(t0 + t1 + t2) - (2/3)(t0*t1 + t1*t2 + t2*t0)
    let t0 = one_minus_cos(k[0]);
    let t1 = one_minus_cos(k[1]);
    let t2 = one_minus_cos(k[2]);
    2.0 * (t0 + t1 + t2) - (2.0 / 3.0) * (t0 * t1 + t1 * t2 + t2 * t0)
}

fn d4_spatial_group_speed(dir: [f64; 3], ka: f64) -> f64 {
    let k = [dir[0] * ka, dir[1] * ka, dir[2] * ka];
    let t0 = one_minus_cos(k[0]);
    let t1 = one_minus_cos(k[1]);
    let t2 = one_minus_cos(k[2]);
    let lap = 2.0 * (t0 + t1 + t2) - (2.0 / 3.0) * (t0 * t1 + t1 * t2 + t2 * t0);
    let dl = dir[0] * k[0].sin() * (2.0 - (2.0 / 3.0) * (t1 + t2))
        + dir[1] * k[1].sin() * (2.0 - (2.0 / 3.0) * (t2 + t0))
        + dir[2] * k[2].sin() * (2.0 - (2.0 / 3.0) * (t0 + t1));
    dl / (2.0 * lap.sqrt())
}

fn z4_spatial_laplacian_symbol(k: [f64; 3]) -> f64 {
    2.0 * (one_minus_cos(k[0]) + one_minus_cos(k[1]) + one_minus_cos(k[2]))
}

fn z4_spatial_group_speed(dir: [f64; 3], ka: f64) -> f64 {
    let k = [dir[0] * ka, dir[1] * ka, dir[2] * ka];
    let lap = z4_spatial_laplacian_symbol(k);
    let dl = 2.0 * (dir[0] * k[0].sin() + dir[1] * k[1].sin() + dir[2] * k[2].sin());
    dl / (2.0 * lap.sqrt())
}

fn d4_wick_group_speed(dir: [f64; 3], ka: f64) -> f64 {
    // cosh(omega) - 1 = N / D where:
    //   N = 3(t0 + t1 + t2) - (t0*t1 + t1*t2 + t2*t0)
    //   D = 3 - (t0 + t1 + t2)
    let k = [dir[0] * ka, dir[1] * ka, dir[2] * ka];
    let t0 = one_minus_cos(k[0]);
    let t1 = one_minus_cos(k[1]);
    let t2 = one_minus_cos(k[2]);
    let sum_t = t0 + t1 + t2;
    let num = 3.0 * sum_t - (t0 * t1 + t1 * t2 + t2 * t0);
    let den = 3.0 - sum_t;
    let ch_m1 = num / den;
    let omega = 2.0 * (0.5 * ch_m1).sqrt().asinh();
    let dn = dir[0] * k[0].sin() * (3.0 - (t1 + t2))
        + dir[1] * k[1].sin() * (3.0 - (t2 + t0))
        + dir[2] * k[2].sin() * (3.0 - (t0 + t1));
    let dd = -(dir[0] * k[0].sin() + dir[1] * k[1].sin() + dir[2] * k[2].sin());
    let dch = (dn * den - num * dd) / (den * den);
    dch / omega.sinh()
}

fn z4_wick_group_speed(dir: [f64; 3], ka: f64) -> f64 {
    // cosh(omega) - 1 = t0 + t1 + t2
    let k = [dir[0] * ka, dir[1] * ka, dir[2] * ka];
    let sum_t = one_minus_cos(k[0]) + one_minus_cos(k[1]) + one_minus_cos(k[2]);
    let omega = 2.0 * (0.5 * sum_t).sqrt().asinh();
    let dch = dir[0] * k[0].sin() + dir[1] * k[1].sin() + dir[2] * k[2].sin();
    dch / omega.sinh()
}

fn yoshida_weights() -> (f64, f64) {
    let cbrt2 = 2.0_f64.cbrt();
    let w1 = 1.0 / (2.0 - cbrt2);
    let w0 = -cbrt2 / (2.0 - cbrt2);
    (w1, w0)
}

fn cayley_omega(dt: f64, energy: f64) -> f64 {
    (2.0 / dt) * (0.5 * dt * energy).atan()
}

fn yoshida_cayley_omega(dt: f64, energy: f64) -> f64 {
    let (w1, w0) = yoshida_weights();
    let x = 0.5 * dt * energy;
    (2.0 / dt) * (2.0 * (w1 * x).atan() + (w0 * x).atan())
}

struct DispersionRow {
    ka: f64,
    d4_spatial_vg_aniso: f64,
    z4_spatial_vg_aniso: f64,
    d4_wick_vg_aniso: f64,
    z4_wick_vg_aniso: f64,
    suppression_spatial: f64,
    suppression_wick: f64,
}

struct TemporalRow {
    dt: f64,
    cayley_err: f64,
    yoshida_err: f64,
    cayley_unitarity_err: f64,
    yoshida_unitarity_err: f64,
}

struct DispersionSummary {
    rows: Vec<DispersionRow>,
    d4_spatial_slope: f64,
    z4_spatial_slope: f64,
    d4_wick_slope: f64,
    z4_wick_slope: f64,
    temporal_rows: Vec<TemporalRow>,
    cayley_slope: f64,
    yoshida_slope: f64,
}

fn fit_log_log_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let lx = x.ln();
        let ly = y.ln();
        sx += lx;
        sy += ly;
        sxx += lx * lx;
        sxy += lx * ly;
    }
    (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

fn benchmark_dispersion() -> DispersionSummary {
    let d100 = [1.0, 0.0, 0.0];
    let d110 = [1.0 / 2.0_f64.sqrt(), 1.0 / 2.0_f64.sqrt(), 0.0];
    let d111 = [1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt()];

    let kas = [
        0.5, 0.25, 0.125, 0.0625, 0.03125, 0.015625, 0.0078125, 0.00390625, 0.001,
    ];
    let mut rows = Vec::with_capacity(kas.len());

    for &ka in &kas {
        let vg_d4_100 = d4_spatial_group_speed(d100, ka);
        let vg_d4_110 = d4_spatial_group_speed(d110, ka);
        let vg_d4_111 = d4_spatial_group_speed(d111, ka);
        let d4_sp_aniso = (vg_d4_110 - vg_d4_100)
            .abs()
            .max((vg_d4_111 - vg_d4_100).abs());

        let vg_z4_100 = z4_spatial_group_speed(d100, ka);
        let vg_z4_110 = z4_spatial_group_speed(d110, ka);
        let vg_z4_111 = z4_spatial_group_speed(d111, ka);
        let z4_sp_aniso = (vg_z4_110 - vg_z4_100)
            .abs()
            .max((vg_z4_111 - vg_z4_100).abs());

        let w_d4_100 = d4_wick_group_speed(d100, ka);
        let w_d4_110 = d4_wick_group_speed(d110, ka);
        let w_d4_111 = d4_wick_group_speed(d111, ka);
        let d4_wk_aniso = (w_d4_110 - w_d4_100)
            .abs()
            .max((w_d4_111 - w_d4_100).abs());

        let w_z4_100 = z4_wick_group_speed(d100, ka);
        let w_z4_110 = z4_wick_group_speed(d110, ka);
        let w_z4_111 = z4_wick_group_speed(d111, ka);
        let z4_wk_aniso = (w_z4_110 - w_z4_100)
            .abs()
            .max((w_z4_111 - w_z4_100).abs());

        rows.push(DispersionRow {
            ka,
            d4_spatial_vg_aniso: d4_sp_aniso,
            z4_spatial_vg_aniso: z4_sp_aniso,
            d4_wick_vg_aniso: d4_wk_aniso,
            z4_wick_vg_aniso: z4_wk_aniso,
            suppression_spatial: z4_sp_aniso / d4_sp_aniso.max(1e-30),
            suppression_wick: z4_wk_aniso / d4_wk_aniso.max(1e-30),
        });
    }

    // Fit log-log slopes on clean midrange ka in [0.0078125, 0.25] (well above f64 floor)
    let fit_slice = &rows[1..7];
    let xs: Vec<f64> = fit_slice.iter().map(|r| r.ka).collect();
    let d4_sp_ys: Vec<f64> = fit_slice.iter().map(|r| r.d4_spatial_vg_aniso).collect();
    let z4_sp_ys: Vec<f64> = fit_slice.iter().map(|r| r.z4_spatial_vg_aniso).collect();
    let d4_wk_ys: Vec<f64> = fit_slice.iter().map(|r| r.d4_wick_vg_aniso).collect();
    let z4_wk_ys: Vec<f64> = fit_slice.iter().map(|r| r.z4_wick_vg_aniso).collect();

    let d4_spatial_slope = fit_log_log_slope(&xs, &d4_sp_ys);
    let z4_spatial_slope = fit_log_log_slope(&xs, &z4_sp_ys);
    let d4_wick_slope = fit_log_log_slope(&xs, &d4_wk_ys);
    let z4_wick_slope = fit_log_log_slope(&xs, &z4_wk_ys);

    // Temporal Cayley vs Yoshida-4 sweep at E = 1.0
    let energy = 1.0_f64;
    let dts = [0.2, 0.1, 0.05, 0.025, 0.0125];
    let (w1, w0) = yoshida_weights();
    let mut temporal_rows = Vec::with_capacity(dts.len());
    for &dt in &dts {
        let wc = cayley_omega(dt, energy);
        let wy = yoshida_cayley_omega(dt, energy);

        // Complex unitary modulus check: u(tau) = (1 - i tau E / 2) / (1 + i tau E / 2)
        let cayley_mod_sq = |tau: f64| -> f64 {
            let x = 0.5 * tau * energy;
            let denom = 1.0 + x * x;
            let re = (1.0 - x * x) / denom;
            let im = (-2.0 * x) / denom;
            re * re + im * im
        };
        let u_c_err = (cayley_mod_sq(dt) - 1.0).abs();
        let u_y_mod_sq = cayley_mod_sq(w1 * dt) * cayley_mod_sq(w0 * dt) * cayley_mod_sq(w1 * dt);
        let u_y_err = (u_y_mod_sq - 1.0).abs();

        temporal_rows.push(TemporalRow {
            dt,
            cayley_err: (wc - energy).abs(),
            yoshida_err: (wy - energy).abs(),
            cayley_unitarity_err: u_c_err,
            yoshida_unitarity_err: u_y_err,
        });
    }
    let dt_xs: Vec<f64> = temporal_rows.iter().map(|r| r.dt).collect();
    let c_ys: Vec<f64> = temporal_rows.iter().map(|r| r.cayley_err).collect();
    let y_ys: Vec<f64> = temporal_rows.iter().map(|r| r.yoshida_err).collect();
    let cayley_slope = fit_log_log_slope(&dt_xs, &c_ys);
    let yoshida_slope = fit_log_log_slope(&dt_xs, &y_ys);

    DispersionSummary {
        rows,
        d4_spatial_slope,
        z4_spatial_slope,
        d4_wick_slope,
        z4_wick_slope,
        temporal_rows,
        cayley_slope,
        yoshida_slope,
    }
}

// =================================================================================================
// 2. Live 3+1D Relativistic Wavepacket Boost & Time-Dilation / Contraction Simulator
// =================================================================================================

#[derive(Clone, Debug)]
struct BoostRunResult {
    lattice: LatticeKind,
    dir_label: &'static str,
    v_target: f64,
    gamma_target: f64,
    v_measured: f64,
    gamma_clock_measured: f64,
    gamma_lab_measured: f64,
    contraction_ratio: f64,
    contraction_target: f64,
    mass_shell_rel_residual: f64,
    energy_rel_drift: f64,
}

#[inline]
fn idx3(x: usize, y: usize, z: usize, l: usize) -> usize {
    (x * l + y) * l + z
}

#[inline]
fn wrap_delta(d: f64, l: f64) -> f64 {
    let mut r = d % l;
    if r > 0.5 * l {
        r -= l;
    } else if r < -0.5 * l {
        r += l;
    }
    r
}

fn compute_force(
    kind: LatticeKind,
    l: usize,
    m2: f64,
    psi_re: &[f64],
    psi_im: &[f64],
    acc_re: &mut [f64],
    acc_im: &mut [f64],
) {
    // Computes d^2 psi / dt^2 = (-L_lat - m^2) psi
    // where L_{Z^3} = 2 sum_axes (1 - cos k_a) => (-L_{Z^3}) psi = sum_{6 axes} (psi_nb - psi)
    // and   L_{D_4}(0,k) = (2/3)(3 - sum c_a) + (2/3)(3 - sum_{a<b} c_a c_b)
    //       => (-L_{D_4}(0,k)) psi = (1/3) sum_{6 axes} (psi_nb - psi)
    //                              + (1/6) sum_{12 face-diags} (psi_nb - psi)
    for x in 0..l {
        let xm = if x == 0 { l - 1 } else { x - 1 };
        let xp = if x + 1 == l { 0 } else { x + 1 };
        for y in 0..l {
            let ym = if y == 0 { l - 1 } else { y - 1 };
            let yp = if y + 1 == l { 0 } else { y + 1 };
            for z in 0..l {
                let zm = if z == 0 { l - 1 } else { z - 1 };
                let zp = if z + 1 == l { 0 } else { z + 1 };

                let c = idx3(x, y, z, l);
                let pr = psi_re[c];
                let pi = psi_im[c];

                let ax_re = psi_re[idx3(xp, y, z, l)]
                    + psi_re[idx3(xm, y, z, l)]
                    + psi_re[idx3(x, yp, z, l)]
                    + psi_re[idx3(x, ym, z, l)]
                    + psi_re[idx3(x, y, zp, l)]
                    + psi_re[idx3(x, y, zm, l)]
                    - 6.0 * pr;
                let ax_im = psi_im[idx3(xp, y, z, l)]
                    + psi_im[idx3(xm, y, z, l)]
                    + psi_im[idx3(x, yp, z, l)]
                    + psi_im[idx3(x, ym, z, l)]
                    + psi_im[idx3(x, y, zp, l)]
                    + psi_im[idx3(x, y, zm, l)]
                    - 6.0 * pi;

                match kind {
                    LatticeKind::Z4 => {
                        acc_re[c] = ax_re - m2 * pr;
                        acc_im[c] = ax_im - m2 * pi;
                    }
                    LatticeKind::D4 => {
                        let fd_re = psi_re[idx3(xp, yp, z, l)]
                            + psi_re[idx3(xp, ym, z, l)]
                            + psi_re[idx3(xm, yp, z, l)]
                            + psi_re[idx3(xm, ym, z, l)]
                            + psi_re[idx3(xp, y, zp, l)]
                            + psi_re[idx3(xp, y, zm, l)]
                            + psi_re[idx3(xm, y, zp, l)]
                            + psi_re[idx3(xm, y, zm, l)]
                            + psi_re[idx3(x, yp, zp, l)]
                            + psi_re[idx3(x, yp, zm, l)]
                            + psi_re[idx3(x, ym, zp, l)]
                            + psi_re[idx3(x, ym, zm, l)]
                            - 12.0 * pr;
                        let fd_im = psi_im[idx3(xp, yp, z, l)]
                            + psi_im[idx3(xp, ym, z, l)]
                            + psi_im[idx3(xm, yp, z, l)]
                            + psi_im[idx3(xm, ym, z, l)]
                            + psi_im[idx3(xp, y, zp, l)]
                            + psi_im[idx3(xp, y, zm, l)]
                            + psi_im[idx3(xm, y, zp, l)]
                            + psi_im[idx3(xm, y, zm, l)]
                            + psi_im[idx3(x, yp, zp, l)]
                            + psi_im[idx3(x, yp, zm, l)]
                            + psi_im[idx3(x, ym, zp, l)]
                            + psi_im[idx3(x, ym, zm, l)]
                            - 12.0 * pi;
                        acc_re[c] = (ax_re / 3.0) + (fd_re / 6.0) - m2 * pr;
                        acc_im[c] = (ax_im / 3.0) + (fd_im / 6.0) - m2 * pi;
                    }
                }
            }
        }
    }
}

fn total_energy(
    kind: LatticeKind,
    l: usize,
    m2: f64,
    psi_re: &[f64],
    psi_im: &[f64],
    pi_re: &[f64],
    pi_im: &[f64],
    tmp_re: &mut [f64],
    tmp_im: &mut [f64],
) -> f64 {
    compute_force(kind, l, m2, psi_re, psi_im, tmp_re, tmp_im);
    let mut e = 0.0;
    for i in 0..psi_re.len() {
        // H = 0.5 * sum ( |pi|^2 - Re(psi* * acc) ) since acc = (-L - m^2) psi
        let kin = pi_re[i] * pi_re[i] + pi_im[i] * pi_im[i];
        let pot = -(psi_re[i] * tmp_re[i] + psi_im[i] * tmp_im[i]);
        e += 0.5 * (kin + pot);
    }
    e
}

fn measure_centroid_and_widths(
    l: usize,
    psi_re: &[f64],
    psi_im: &[f64],
    dir: [f64; 3],
) -> ([f64; 3], f64, f64) {
    let lf = l as f64;
    let two_pi_over_l = 2.0 * PI / lf;
    let mut sx_c = [0.0_f64; 3];
    let mut sx_s = [0.0_f64; 3];
    let mut w_tot = 0.0_f64;

    for x in 0..l {
        let ax = two_pi_over_l * (x as f64);
        let (sx, cx) = ax.sin_cos();
        for y in 0..l {
            let ay = two_pi_over_l * (y as f64);
            let (sy, cy) = ay.sin_cos();
            for z in 0..l {
                let az = two_pi_over_l * (z as f64);
                let (sz, cz) = az.sin_cos();
                let c = idx3(x, y, z, l);
                let w = psi_re[c] * psi_re[c] + psi_im[c] * psi_im[c];
                w_tot += w;
                sx_c[0] += w * cx;
                sx_s[0] += w * sx;
                sx_c[1] += w * cy;
                sx_s[1] += w * sy;
                sx_c[2] += w * cz;
                sx_s[2] += w * sz;
            }
        }
    }

    let mut cm = [0.0_f64; 3];
    for a in 0..3 {
        let mut ang = sx_s[a].atan2(sx_c[a]);
        if ang < 0.0 {
            ang += 2.0 * PI;
        }
        cm[a] = ang / two_pi_over_l;
    }

    // Measure longitudinal (along dir) and transverse second moments around cm
    let mut var_par = 0.0_f64;
    let mut var_perp = 0.0_f64;
    for x in 0..l {
        let dx = wrap_delta((x as f64) - cm[0], lf);
        for y in 0..l {
            let dy = wrap_delta((y as f64) - cm[1], lf);
            for z in 0..l {
                let dz = wrap_delta((z as f64) - cm[2], lf);
                let c = idx3(x, y, z, l);
                let w = psi_re[c] * psi_re[c] + psi_im[c] * psi_im[c];
                let r_par = dx * dir[0] + dy * dir[1] + dz * dir[2];
                let r2 = dx * dx + dy * dy + dz * dz;
                let r_perp2 = (r2 - r_par * r_par).max(0.0);
                var_par += w * r_par * r_par;
                var_perp += w * r_perp2;
            }
        }
    }
    let sigma_par = (var_par / w_tot).sqrt();
    // var_perp sums 2 transverse axes, so per-axis transverse width is sqrt(var_perp / (2 * w_tot))
    let sigma_perp = (var_perp / (2.0 * w_tot)).sqrt();
    (cm, sigma_par, sigma_perp)
}

fn measure_comoving_phase(
    l: usize,
    psi_re: &[f64],
    psi_im: &[f64],
    cm: [f64; 3],
    k0: [f64; 3],
    window_sigma: f64,
) -> f64 {
    let lf = l as f64;
    let inv_2s2 = 1.0 / (2.0 * window_sigma * window_sigma);
    let mut z_re = 0.0_f64;
    let mut z_im = 0.0_f64;

    for x in 0..l {
        let dx = wrap_delta((x as f64) - cm[0], lf);
        for y in 0..l {
            let dy = wrap_delta((y as f64) - cm[1], lf);
            for z in 0..l {
                let dz = wrap_delta((z as f64) - cm[2], lf);
                let r2 = dx * dx + dy * dy + dz * dz;
                let env = (-r2 * inv_2s2).exp();
                let phase = -(k0[0] * dx + k0[1] * dy + k0[2] * dz);
                let (s, c_cos) = phase.sin_cos();
                let idx = idx3(x, y, z, l);
                let pr = psi_re[idx];
                let pi = psi_im[idx];
                z_re += env * (pr * c_cos - pi * s);
                z_im += env * (pr * s + pi * c_cos);
            }
        }
    }
    z_im.atan2(z_re)
}

fn run_single_boost_sim(
    kind: LatticeKind,
    l: usize,
    steps: usize,
    dt: f64,
    mass: f64,
    dir: [f64; 3],
    dir_label: &'static str,
    v_target: f64,
) -> BoostRunResult {
    let n = l * l * l;
    let lf = l as f64;
    let m2 = mass * mass;
    let gamma = 1.0 / (1.0 - v_target * v_target).sqrt();
    let k_mag = gamma * mass * v_target;
    let k0 = [k_mag * dir[0], k_mag * dir[1], k_mag * dir[2]];

    // Exact lattice frequency and group speed at carrier wavevector k0
    let (lap_k0, vg_init) = if k_mag > 1e-12 {
        match kind {
            LatticeKind::D4 => {
                let lap = d4_spatial_laplacian_symbol(k0);
                let om = (lap + m2).sqrt();
                let vg = d4_spatial_group_speed(dir, k_mag) * lap.sqrt() / om;
                (lap, vg)
            }
            LatticeKind::Z4 => {
                let lap = z4_spatial_laplacian_symbol(k0);
                let om = (lap + m2).sqrt();
                let vg = z4_spatial_group_speed(dir, k_mag) * lap.sqrt() / om;
                (lap, vg)
            }
        }
    } else {
        (0.0, 0.0)
    };
    let omega_init = (lap_k0 + m2).sqrt();

    let sigma0 = (lf / 7.0).max(2.2);
    let x0 = [0.5 * lf, 0.5 * lf, 0.5 * lf];

    let mut psi_re = vec![0.0_f64; n];
    let mut psi_im = vec![0.0_f64; n];
    let mut pi_re = vec![0.0_f64; n];
    let mut pi_im = vec![0.0_f64; n];
    let mut acc_re = vec![0.0_f64; n];
    let mut acc_im = vec![0.0_f64; n];

    // Initialize Lorentz-contracted boosted forward-moving Gaussian wavepacket
    let inv_2s2 = 1.0 / (2.0 * sigma0 * sigma0);
    for x in 0..l {
        let dx = wrap_delta((x as f64) - x0[0], lf);
        for y in 0..l {
            let dy = wrap_delta((y as f64) - x0[1], lf);
            for z in 0..l {
                let dz = wrap_delta((z as f64) - x0[2], lf);
                let r_par = dx * dir[0] + dy * dir[1] + dz * dir[2];
                let r2 = dx * dx + dy * dy + dz * dz;
                let r_perp2 = (r2 - r_par * r_par).max(0.0);
                let arg = (gamma * gamma * r_par * r_par + r_perp2) * inv_2s2;
                let env = (-arg).exp();
                let phase = k0[0] * dx + k0[1] * dy + k0[2] * dz;
                let (s, c_cos) = phase.sin_cos();
                let pr = env * c_cos;
                let pi_v = env * s;
                let idx = idx3(x, y, z, l);
                psi_re[idx] = pr;
                psi_im[idx] = pi_v;

                // d_t psi|_{t=0} = (gamma^2 * vg_init * r_par / sigma0^2 - i * omega_init) * psi
                let drift = (gamma * gamma * vg_init * r_par) / (sigma0 * sigma0);
                pi_re[idx] = drift * pr + omega_init * pi_v;
                pi_im[idx] = drift * pi_v - omega_init * pr;
            }
        }
    }

    let e0 = total_energy(
        kind,
        l,
        m2,
        &psi_re,
        &psi_im,
        &pi_re,
        &pi_im,
        &mut acc_re,
        &mut acc_im,
    );

    // 4th-order Forest-Ruth / Yoshida symplectic integrator coefficients
    let (w1, w0) = yoshida_weights();
    let c_coeff = [0.5 * w1, 0.5 * (w1 + w0), 0.5 * (w1 + w0), 0.5 * w1];
    let d_coeff = [w1, w0, w1];

    let (mut prev_cm, _, _) = measure_centroid_and_widths(l, &psi_re, &psi_im, dir);
    let mut prev_phi = measure_comoving_phase(l, &psi_re, &psi_im, prev_cm, k0, sigma0);
    let mut unwrapped_disp = 0.0_f64;
    let mut unwrapped_phi = 0.0_f64;

    // Sample interval for smooth phase unwrapping
    let sample_every = 2usize;

    for step in 1..=steps {
        // Yoshida-4 drift-kick-drift-kick-drift-kick-drift
        for i in 0..n {
            psi_re[i] += c_coeff[0] * dt * pi_re[i];
            psi_im[i] += c_coeff[0] * dt * pi_im[i];
        }
        for s in 0..3 {
            compute_force(kind, l, m2, &psi_re, &psi_im, &mut acc_re, &mut acc_im);
            let kdt = d_coeff[s] * dt;
            let cdt = c_coeff[s + 1] * dt;
            for i in 0..n {
                pi_re[i] += kdt * acc_re[i];
                pi_im[i] += kdt * acc_im[i];
                psi_re[i] += cdt * pi_re[i];
                psi_im[i] += cdt * pi_im[i];
            }
        }

        if step % sample_every == 0 || step == steps {
            let (cm, _, _) = measure_centroid_and_widths(l, &psi_re, &psi_im, dir);
            let d0 = wrap_delta(cm[0] - prev_cm[0], lf);
            let d1 = wrap_delta(cm[1] - prev_cm[1], lf);
            let d2 = wrap_delta(cm[2] - prev_cm[2], lf);
            unwrapped_disp += d0 * dir[0] + d1 * dir[1] + d2 * dir[2];
            prev_cm = cm;

            let phi = measure_comoving_phase(l, &psi_re, &psi_im, cm, k0, sigma0);
            let mut dphi = phi - prev_phi;
            while dphi > PI {
                dphi -= 2.0 * PI;
            }
            while dphi < -PI {
                dphi += 2.0 * PI;
            }
            unwrapped_phi += dphi;
            prev_phi = phi;
        }
    }

    let total_t = (steps as f64) * dt;
    let v_measured = unwrapped_disp / total_t;
    let dphi_dt = unwrapped_phi / total_t; // Theoretical: -omega_rest / gamma
    let proper_rate = (-dphi_dt).max(1e-12);
    let omega_lab_measured = k_mag * v_measured - dphi_dt; // Theoretical: gamma * omega_rest
    let gamma_clock_measured = mass / proper_rate;
    let gamma_lab_measured = omega_lab_measured / mass;

    let (_, sigma_par, sigma_perp) = measure_centroid_and_widths(l, &psi_re, &psi_im, dir);
    let contraction_ratio = sigma_par / sigma_perp.max(1e-12);
    let contraction_target = 1.0 / gamma;

    let mass_shell_rel_residual =
        (omega_lab_measured * omega_lab_measured - k_mag * k_mag - m2).abs() / m2;

    let e1 = total_energy(
        kind,
        l,
        m2,
        &psi_re,
        &psi_im,
        &pi_re,
        &pi_im,
        &mut acc_re,
        &mut acc_im,
    );
    let energy_rel_drift = (e1 - e0).abs() / e0.max(1e-15);

    BoostRunResult {
        lattice: kind,
        dir_label,
        v_target,
        gamma_target: gamma,
        v_measured,
        gamma_clock_measured,
        gamma_lab_measured,
        contraction_ratio,
        contraction_target,
        mass_shell_rel_residual,
        energy_rel_drift,
    }
}

fn benchmark_boosted_wavepackets(cfg: &Config) -> Vec<BoostRunResult> {
    let dirs: [([f64; 3], &'static str); 3] = [
        ([1.0, 0.0, 0.0], "100"),
        ([1.0 / 2.0_f64.sqrt(), 1.0 / 2.0_f64.sqrt(), 0.0], "110"),
        (
            [1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt()],
            "111",
        ),
    ];
    let vs = [0.0, 0.2, 0.4, 0.6, 0.8];
    let mass = 0.45_f64;
    let dt = 0.08_f64;

    let mut tasks = Vec::with_capacity(30);
    for &kind in &[LatticeKind::D4, LatticeKind::Z4] {
        for &(dir, label) in &dirs {
            for &v in &vs {
                tasks.push((kind, dir, label, v));
            }
        }
    }

    let n_threads = cfg.threads.min(tasks.len()).max(1);
    let chunk_size = (tasks.len() + n_threads - 1) / n_threads;
    let l = cfg.grid_l;
    let steps = cfg.steps;

    let mut all_results: Vec<BoostRunResult> = Vec::with_capacity(tasks.len());
    thread::scope(|scope| {
        let mut handles = Vec::with_capacity(n_threads);
        for chunk in tasks.chunks(chunk_size) {
            let handle = scope.spawn(move || {
                let mut local = Vec::with_capacity(chunk.len());
                for &(kind, dir, label, v) in chunk {
                    local.push(run_single_boost_sim(
                        kind, l, steps, dt, mass, dir, label, v,
                    ));
                }
                local
            });
            handles.push(handle);
        }
        for h in handles {
            all_results.extend(h.join().expect("boost worker thread panicked"));
        }
    });

    // Normalize gamma_clock and gamma_lab by each (lattice, dir) v = 0 rest-frame clock rate
    // so 3D Gaussian zero-point confinement energy cancels cleanly in the time-dilation ratio.
    let mut rest_rates: Vec<(LatticeKind, &'static str, f64)> = Vec::new();
    for r in &all_results {
        if r.v_target.abs() < 1e-12 {
            // gamma_clock_measured currently holds mass / proper_rate_rest
            let omega_rest = mass / r.gamma_clock_measured.max(1e-12);
            rest_rates.push((r.lattice, r.dir_label, omega_rest));
        }
    }
    for r in &mut all_results {
        if let Some(&(_, _, omega_rest)) = rest_rates
            .iter()
            .find(|&&(k, d, _)| k == r.lattice && d == r.dir_label)
        {
            let proper_rate = mass / r.gamma_clock_measured.max(1e-12);
            let omega_lab = r.gamma_lab_measured * mass;
            r.gamma_clock_measured = omega_rest / proper_rate;
            r.gamma_lab_measured = omega_lab / omega_rest;
            let k_mag = r.gamma_target * mass * r.v_target;
            r.mass_shell_rel_residual =
                (omega_lab * omega_lab - k_mag * k_mag - omega_rest * omega_rest).abs()
                    / (omega_rest * omega_rest);
        }
    }

    all_results
}

// =================================================================================================
// 3. Exact W(F_4) Group Generation (1,152 Elements) & Random-Foliation Collins-Perez Ensemble
// =================================================================================================

type Mat4x4I = [[i32; 4]; 4]; // Stores 2 * R in exact integer arithmetic

fn mat_mul_2(a: &Mat4x4I, b: &Mat4x4I) -> Mat4x4I {
    // (2 A) * (2 B) / 2 = 2 (A B)
    let mut out = [[0_i32; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0_i32;
            for k in 0..4 {
                s += a[i][k] * b[k][j];
            }
            debug_assert!(s % 2 == 0);
            out[i][j] = s / 2;
        }
    }
    out
}

fn generate_wf4_group() -> Vec<Mat4x4I> {
    // 4 simple Coxeter reflection generators of W(F_4) stored as 2 * R:
    // alpha_1 = e_0 - e_1               -> r1: swap coords 0 <-> 1
    // alpha_2 = e_1 - e_2               -> r2: swap coords 1 <-> 2
    // alpha_3 = e_2                     -> r3: negate coord 2
    // alpha_4 = (-e_0 - e_1 - e_2 + e_3)/2 -> r4: 2 R = 2 I - s s^T, s = (-1, -1, -1, 1)
    let r1: Mat4x4I = [
        [0, 2, 0, 0],
        [2, 0, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
    ];
    let r2: Mat4x4I = [
        [2, 0, 0, 0],
        [0, 0, 2, 0],
        [0, 2, 0, 0],
        [0, 0, 0, 2],
    ];
    let r3: Mat4x4I = [
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, -2, 0],
        [0, 0, 0, 2],
    ];
    let r4: Mat4x4I = [
        [1, -1, -1, 1],
        [-1, 1, -1, 1],
        [-1, -1, 1, 1],
        [1, 1, 1, 1],
    ];
    let gens = [r1, r2, r3, r4];
    let id: Mat4x4I = [
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
    ];

    let mut seen: HashSet<Mat4x4I> = HashSet::with_capacity(1200);
    let mut queue: VecDeque<Mat4x4I> = VecDeque::with_capacity(1200);
    let mut group: Vec<Mat4x4I> = Vec::with_capacity(1152);
    seen.insert(id);
    queue.push_back(id);
    group.push(id);

    while let Some(cur) = queue.pop_front() {
        for g in &gens {
            let nxt = mat_mul_2(&cur, g);
            if seen.insert(nxt) {
                queue.push_back(nxt);
                group.push(nxt);
            }
        }
    }
    group
}

fn collins_perez_tensor(n: [f64; 4]) -> [[f64; 4]; 4] {
    let norm2 = n[0] * n[0] + n[1] * n[1] + n[2] * n[2] + n[3] * n[3];
    let mut t = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            t[i][j] = 4.0 * n[i] * n[j] - if i == j { norm2 } else { 0.0 };
        }
    }
    t
}

fn frob_norm(m: &[[f64; 4]; 4]) -> f64 {
    let mut s = 0.0;
    for row in m {
        for &v in row {
            s += v * v;
        }
    }
    s.sqrt()
}

struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        z ^ (z >> 31)
    }
}

struct FoliationRow {
    horizon_n: usize,
    rms_frob: f64,
    theory_rms: f64,
    fixed_floor: f64,
    suppression_vs_fixed: f64,
}

struct FoliationSummary {
    wf4_order: usize,
    exact_orbit_mean_frob: f64,
    single_slice_frob: f64,
    ensemble_slope: f64,
    rows: Vec<FoliationRow>,
}

fn benchmark_wf4_foliation(cfg: &Config) -> FoliationSummary {
    let group = generate_wf4_group();
    assert_eq!(group.len(), 1152, "W(F_4) order must be 1152");

    // Precompute the 1,152 rotated unit normals R * e_0 and their T_CP tensors
    let tensors: Vec<[[f64; 4]; 4]> = group
        .iter()
        .map(|m| {
            let n = [
                (m[0][0] as f64) * 0.5,
                (m[1][0] as f64) * 0.5,
                (m[2][0] as f64) * 0.5,
                (m[3][0] as f64) * 0.5,
            ];
            collins_perez_tensor(n)
        })
        .collect();

    let mut mean = [[0.0_f64; 4]; 4];
    for t in &tensors {
        for i in 0..4 {
            for j in 0..4 {
                mean[i][j] += t[i][j] / (tensors.len() as f64);
            }
        }
    }
    let exact_orbit_mean_frob = frob_norm(&mean);
    let single_slice_frob = frob_norm(&tensors[0]);

    let horizons: &[usize] = if cfg.smoke {
        &[16, 64, 256, 1024]
    } else {
        &[16, 64, 256, 1024, 4096, 16384]
    };

    let trials = cfg.wf4_trials;
    let n_threads = cfg.threads.min(trials).max(1);
    let mut rows = Vec::with_capacity(horizons.len());

    for &h_n in horizons {
        let mut sum_sq = 0.0_f64;
        thread::scope(|scope| {
            let chunk = (trials + n_threads - 1) / n_threads;
            let mut handles = Vec::with_capacity(n_threads);
            let t_ref = &tensors;
            for tid in 0..n_threads {
                let start = tid * chunk;
                let end = (start + chunk).min(trials);
                if start >= end {
                    continue;
                }
                handles.push(scope.spawn(move || {
                    let mut local_sq = 0.0_f64;
                    for tr in start..end {
                        let seed = ((h_n as u64) << 32) ^ ((tr as u64).wrapping_mul(0x517cc1b727220a95)) ^ 0x123456789abcdef0;
                        let mut rng = SplitMix64::new(seed);
                        let mut acc = [[0.0_f64; 4]; 4];
                        for _ in 0..h_n {
                            let idx = (rng.next_u64() as usize) % t_ref.len();
                            let t = &t_ref[idx];
                            for i in 0..4 {
                                for j in 0..4 {
                                    acc[i][j] += t[i][j];
                                }
                            }
                        }
                        let inv_n = 1.0 / (h_n as f64);
                        let mut f2 = 0.0_f64;
                        for row in &acc {
                            for &v in row {
                                let av = v * inv_n;
                                f2 += av * av;
                            }
                        }
                        local_sq += f2;
                    }
                    local_sq
                }));
            }
            for h in handles {
                sum_sq += h.join().expect("foliation worker thread panicked");
            }
        });

        let rms_frob = (sum_sq / (trials as f64)).sqrt();
        let theory_rms = (12.0 / (h_n as f64)).sqrt();
        rows.push(FoliationRow {
            horizon_n: h_n,
            rms_frob,
            theory_rms,
            fixed_floor: single_slice_frob,
            suppression_vs_fixed: single_slice_frob / rms_frob,
        });
    }

    let ns: Vec<f64> = rows.iter().map(|r| r.horizon_n as f64).collect();
    let rms_ys: Vec<f64> = rows.iter().map(|r| r.rms_frob).collect();
    let ensemble_slope = fit_log_log_slope(&ns, &rms_ys);

    FoliationSummary {
        wf4_order: group.len(),
        exact_orbit_mean_frob,
        single_slice_frob,
        ensemble_slope,
        rows,
    }
}

// =================================================================================================
// 4. Deterministic JSON Serialization & CLI Entrypoint
// =================================================================================================

#[inline]
fn clean_zero(v: f64) -> f64 {
    if v.abs() < 1e-15 {
        0.0
    } else {
        v
    }
}

#[inline]
fn clean_neg_zero(v: f64) -> f64 {
    if v == 0.0 {
        0.0
    } else {
        v
    }
}

fn format_json(
    cfg: &Config,
    elapsed_ms: f64,
    disp: &DispersionSummary,
    boosts: &[BoostRunResult],
    fol: &FoliationSummary,
) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", if cfg.smoke { "smoke" } else { "full" }));
    s.push_str(&format!("  \"grid_l\": {},\n", cfg.grid_l));
    s.push_str(&format!("  \"steps\": {},\n", cfg.steps));
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"elapsed_ms\": {:.2},\n", clean_zero(elapsed_ms)));

    s.push_str("  \"dispersion\": {\n");
    s.push_str(&format!("    \"d4_spatial_slope\": {:.6},\n", clean_zero(disp.d4_spatial_slope)));
    s.push_str(&format!("    \"z4_spatial_slope\": {:.6},\n", clean_zero(disp.z4_spatial_slope)));
    s.push_str(&format!("    \"d4_wick_slope\": {:.6},\n", clean_zero(disp.d4_wick_slope)));
    s.push_str(&format!("    \"z4_wick_slope\": {:.6},\n", clean_zero(disp.z4_wick_slope)));
    s.push_str(&format!("    \"cayley_temporal_slope\": {:.6},\n", clean_zero(disp.cayley_slope)));
    s.push_str(&format!("    \"yoshida4_temporal_slope\": {:.6},\n", clean_zero(disp.yoshida_slope)));
    s.push_str("    \"anisotropy_rows\": [\n");
    for (idx, r) in disp.rows.iter().enumerate() {
        let comma = if idx + 1 < disp.rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"ka\": {:.8e}, \"d4_spatial_vg_aniso\": {:.8e}, \"z4_spatial_vg_aniso\": {:.8e}, \"d4_wick_vg_aniso\": {:.8e}, \"z4_wick_vg_aniso\": {:.8e}, \"suppression_spatial\": {:.6e}, \"suppression_wick\": {:.6e}}}{}\n",
            clean_neg_zero(r.ka),
            clean_neg_zero(r.d4_spatial_vg_aniso),
            clean_neg_zero(r.z4_spatial_vg_aniso),
            clean_neg_zero(r.d4_wick_vg_aniso),
            clean_neg_zero(r.z4_wick_vg_aniso),
            clean_neg_zero(r.suppression_spatial),
            clean_neg_zero(r.suppression_wick),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"temporal_rows\": [\n");
    for (idx, r) in disp.temporal_rows.iter().enumerate() {
        let comma = if idx + 1 < disp.temporal_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"dt\": {:.6}, \"cayley_err\": {:.8e}, \"yoshida_err\": {:.8e}, \"cayley_unitarity_err\": {:.3e}, \"yoshida_unitarity_err\": {:.3e}}}{}\n",
            clean_zero(r.dt),
            clean_neg_zero(r.cayley_err),
            clean_neg_zero(r.yoshida_err),
            clean_neg_zero(r.cayley_unitarity_err),
            clean_neg_zero(r.yoshida_unitarity_err),
            comma
        ));
    }
    s.push_str("    ]\n  },\n");

    s.push_str("  \"boost_wavepackets\": [\n");
    for (idx, r) in boosts.iter().enumerate() {
        let comma = if idx + 1 < boosts.len() { "," } else { "" };
        s.push_str(&format!(
            "    {{\"lattice\": \"{}\", \"dir\": \"{}\", \"v_target\": {:.2}, \"gamma_target\": {:.6}, \"v_measured\": {:.6}, \"gamma_clock_measured\": {:.6}, \"gamma_lab_measured\": {:.6}, \"contraction_ratio\": {:.6}, \"contraction_target\": {:.6}, \"mass_shell_rel_residual\": {:.6e}, \"energy_rel_drift\": {:.6e}}}{}\n",
            r.lattice.label(),
            r.dir_label,
            clean_zero(r.v_target),
            clean_zero(r.gamma_target),
            clean_zero(r.v_measured),
            clean_zero(r.gamma_clock_measured),
            clean_zero(r.gamma_lab_measured),
            clean_zero(r.contraction_ratio),
            clean_zero(r.contraction_target),
            clean_neg_zero(r.mass_shell_rel_residual),
            clean_neg_zero(r.energy_rel_drift),
            comma
        ));
    }
    s.push_str("  ],\n");

    s.push_str("  \"wf4_foliation\": {\n");
    s.push_str(&format!("    \"wf4_order\": {},\n", fol.wf4_order));
    s.push_str(&format!("    \"exact_orbit_mean_frob\": {:.6e},\n", clean_neg_zero(fol.exact_orbit_mean_frob)));
    s.push_str(&format!("    \"single_slice_frob\": {:.6},\n", clean_zero(fol.single_slice_frob)));
    s.push_str(&format!("    \"ensemble_slope\": {:.6},\n", clean_zero(fol.ensemble_slope)));
    s.push_str("    \"rows\": [\n");
    for (idx, r) in fol.rows.iter().enumerate() {
        let comma = if idx + 1 < fol.rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"horizon_n\": {}, \"rms_frob\": {:.6}, \"theory_rms\": {:.6}, \"fixed_floor\": {:.6}, \"suppression_vs_fixed\": {:.4}}}{}\n",
            r.horizon_n,
            clean_zero(r.rms_frob),
            clean_zero(r.theory_rms),
            clean_zero(r.fixed_floor),
            clean_zero(r.suppression_vs_fixed),
            comma
        ));
    }
    s.push_str("    ]\n  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_args();

    println!(
        "=== 3+1D D_4 vs Z^4 Lorentz Dispersion, Boost & W(F_4) Foliation Engine ({}) ===",
        if cfg.smoke { "smoke" } else { "full" }
    );
    println!(
        "Config: grid_l={}, steps={}, threads={}, wf4_trials={}",
        cfg.grid_l, cfg.steps, cfg.threads, cfg.wf4_trials
    );

    let disp = benchmark_dispersion();
    println!(
        "[1/3] Dispersion slopes: D4_spatial={:.4} (target 4.0), Z4_spatial={:.4} (target 2.0), D4_wick={:.4}, Z4_wick={:.4}",
        disp.d4_spatial_slope, disp.z4_spatial_slope, disp.d4_wick_slope, disp.z4_wick_slope
    );
    println!(
        "      Temporal slopes:   Cayley={:.4} (target 2.0), Yoshida-4={:.4} (target 4.0)",
        disp.cayley_slope, disp.yoshida_slope
    );
    if let Some(last) = disp.rows.last() {
        println!(
            "      At ka={:.1e}: D4_sp_aniso={:.3e} vs Z4_sp_aniso={:.3e} (suppression {:.2e}x)",
            last.ka, last.d4_spatial_vg_aniso, last.z4_spatial_vg_aniso, last.suppression_spatial
        );
    }

    let boosts = benchmark_boosted_wavepackets(&cfg);
    // Compute directional velocity spread at v = 0.8 for D4 vs Z4
    let v_spread = |kind: LatticeKind, v_sel: f64| -> f64 {
        let vals: Vec<f64> = boosts
            .iter()
            .filter(|r| r.lattice == kind && (r.v_target - v_sel).abs() < 1e-9)
            .map(|r| r.v_measured)
            .collect();
        let min_v = vals.iter().copied().fold(f64::INFINITY, f64::min);
        let max_v = vals.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        max_v - min_v
    };
    let d4_spread_08 = v_spread(LatticeKind::D4, 0.8);
    let z4_spread_08 = v_spread(LatticeKind::Z4, 0.8);
    let max_energy_drift = boosts
        .iter()
        .map(|r| r.energy_rel_drift)
        .fold(0.0_f64, f64::max);
    println!(
        "[2/3] Live 3+1D boosted wavepackets ({} runs, L={}): v=0.8 directional spread D4={:.3e} vs Z4={:.3e} ({:.1}x lower), max energy drift={:.3e}",
        boosts.len(),
        cfg.grid_l,
        d4_spread_08,
        z4_spread_08,
        z4_spread_08 / d4_spread_08.max(1e-15),
        max_energy_drift
    );

    let fol = benchmark_wf4_foliation(&cfg);
    println!(
        "[3/3] W(F_4) foliation: |W(F_4)|={}, exact_orbit_mean={:.3e}, single_slice={:.4}, ensemble_slope={:.4} (target -0.50)",
        fol.wf4_order, fol.exact_orbit_mean_frob, fol.single_slice_frob, fol.ensemble_slope
    );

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    println!("Completed in {:.1} ms.", elapsed_ms);

    if let Some(ref out_path) = cfg.out_path {
        let json = format_json(&cfg, elapsed_ms, &disp, &boosts, &fol);
        fs::write(out_path, json).expect("failed to write JSON report");
        println!("Wrote JSON report to {}", out_path);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn wf4_order_and_yoshida_fourth_order_weights() {
        let g = generate_wf4_group();
        assert_eq!(g.len(), 1152);
        let (w1, w0) = yoshida_weights();
        assert!((2.0 * w1 + w0 - 1.0).abs() < 1e-14);
        assert!((2.0 * w1.powi(3) + w0.powi(3)).abs() < 1e-14);
    }

    #[test]
    fn d4_dispersion_beats_z4_isotropy_at_small_ka() {
        assert_eq!(d4_spatial_laplacian_symbol([0.0, 0.0, 0.0]), 0.0);
        let ka = 0.25;
        let s_inv = 1.0 / 3.0_f64.sqrt();
        let d4_spread = (d4_spatial_group_speed([1.0, 0.0, 0.0], ka)
            - d4_spatial_group_speed([s_inv, s_inv, s_inv], ka))
        .abs();
        let z4_spread = (z4_spatial_group_speed([1.0, 0.0, 0.0], ka)
            - z4_spatial_group_speed([s_inv, s_inv, s_inv], ka))
        .abs();
        assert!(d4_spread < z4_spread * 0.25, "d4={} z4={}", d4_spread, z4_spread);
    }
}
