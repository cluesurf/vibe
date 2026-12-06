use std::env;
use std::f64::consts::PI;
use std::fs;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Phase 9 Frontier 1 (U3): 3+1D Symanzik-Improved D_4 Poincare Algebra, Moving-Clock Time Dilation,
// Length Contraction, Relativistic Doppler Shift & 4D Minkowski Causal Poisson Sprinkling Engine
//
// Pure Rust standard library + std::thread (zero external crates).
// CLI accepts ONLY: --mode smoke|full --out <path>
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

struct Config {
    mode: RunMode,
    out_path: Option<String>,
    threads: usize,
    grid_l: usize,
    steps: usize,
    sprinkling_points: usize,
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires an argument (smoke|full)");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        eprintln!("error: invalid --mode '{other}', expected 'smoke' or 'full'");
                        process::exit(2);
                    }
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            unknown => {
                eprintln!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full --out <path>"
                );
                process::exit(2);
            }
        }
        i += 1;
    }

    let mode = match mode {
        Some(m) => m,
        None => {
            eprintln!("error: missing required --mode smoke|full");
            process::exit(2);
        }
    };

    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    let (grid_l, steps, sprinkling_points) = match mode {
        RunMode::Smoke => (20usize, 40usize, 5_000usize),
        RunMode::Full => (48usize, 120usize, 100_000usize),
    };

    Config {
        mode,
        out_path,
        threads,
        grid_l,
        steps,
        sprinkling_points,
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
    let v = clean_zero(x);
    if !v.is_finite() {
        panic!("non-finite float encountered during JSON serialization");
    }
    let s = format!("{v:.12e}");
    if s.starts_with("-0.000000000000e") {
        "0.0".to_string()
    } else {
        s
    }
}

fn fit_log_log_slope(xs: &[f64], ys: &[f64]) -> f64 {
    assert_eq!(xs.len(), ys.len());
    let n = xs.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        assert!(x > 0.0 && y > 0.0, "positive inputs required for log-log fit");
        let lx = x.ln();
        let ly = y.ln();
        sx += lx;
        sy += ly;
        sxx += lx * lx;
        sxy += lx * ly;
    }
    (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

// =================================================================================================
// 1. 24-Root D_4 Spatial Laplacian, Symanzik NNN Improvement & Z^4 Comparison
// =================================================================================================

fn build_d4_spatial_roots() -> [[i32; 3]; 24] {
    let mut roots = [[0i32; 3]; 24];
    let mut idx = 0;
    // 12 roots with r_0 = +-1 and one spatial coordinate +-1 (each appears twice)
    for _r0 in [-1i32, 1i32] {
        for axis in 0..3 {
            for s in [-1i32, 1i32] {
                let mut v = [0i32; 3];
                v[axis] = s;
                roots[idx] = v;
                idx += 1;
            }
        }
    }
    // 12 roots with r_0 = 0 and two spatial coordinates +-1
    for a in 0..3 {
        for b in (a + 1)..3 {
            for sa in [-1i32, 1i32] {
                for sb in [-1i32, 1i32] {
                    let mut v = [0i32; 3];
                    v[a] = sa;
                    v[b] = sb;
                    roots[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);
    roots
}

#[inline]
fn one_minus_cos(x: f64) -> f64 {
    let s = (0.5 * x).sin();
    2.0 * s * s
}

#[inline]
fn d4_laplacian_symbol(k: [f64; 3]) -> f64 {
    let t0 = one_minus_cos(k[0]);
    let t1 = one_minus_cos(k[1]);
    let t2 = one_minus_cos(k[2]);
    2.0 * (t0 + t1 + t2) - (2.0 / 3.0) * (t0 * t1 + t1 * t2 + t2 * t0)
}

#[inline]
fn sym_d4_laplacian_symbol(k: [f64; 3]) -> f64 {
    let l1 = d4_laplacian_symbol(k);
    let l2 = d4_laplacian_symbol([2.0 * k[0], 2.0 * k[1], 2.0 * k[2]]);
    (4.0 / 3.0) * l1 - (1.0 / 12.0) * l2
}

fn sym_d4_laplacian_pos_sum(k: [f64; 3], roots: &[[i32; 3]; 24]) -> f64 {
    // Pointwise positive identity: (1/6) sum_r t_r (1 + t_r / 6), t_r = 1 - cos(r.k)
    let mut acc = 0.0;
    for r in roots {
        let dot = (r[0] as f64) * k[0] + (r[1] as f64) * k[1] + (r[2] as f64) * k[2];
        let t = one_minus_cos(dot);
        acc += t * (1.0 + t / 6.0);
    }
    acc / 6.0
}

fn sym_d4_laplacian_excess(k: [f64; 3], roots: &[[i32; 3]; 24]) -> f64 {
    // Cancellation-free exact value of L_sym(k) - |k|^2 using:
    // t + t^2/6 - dot^2/2 = 2(sin y - y)(sin y + y) + (2/3) sin^4 y with y = dot/2
    let mut acc = 0.0;
    for r in roots {
        let dot = (r[0] as f64) * k[0] + (r[1] as f64) * k[1] + (r[2] as f64) * k[2];
        let y = 0.5 * dot;
        let sy = y.sin();
        let diff = if y.abs() < 1e-2 {
            let y2 = y * y;
            let y3 = y2 * y;
            y3 * (-1.0 / 6.0 + y2 * (1.0 / 120.0 - y2 / 5040.0))
        } else {
            sy - y
        };
        let term = 2.0 * diff * (sy + y) + (2.0 / 3.0) * sy.powi(4);
        acc += term;
    }
    acc / 6.0
}

#[inline]
fn z4_laplacian_symbol(k: [f64; 3]) -> f64 {
    2.0 * (one_minus_cos(k[0]) + one_minus_cos(k[1]) + one_minus_cos(k[2]))
}

struct DispersionSummary {
    sym_d4_omega_err_slope: f64,
    d4_unimp_omega_err_slope: f64,
    z4_omega_err_slope: f64,
    sym_d4_aniso_slope: f64,
    d4_unimp_aniso_slope: f64,
    z4_aniso_slope: f64,
    sym_d4_k4_cancellation_residual: f64,
    sym_d4_pos_identity_max_diff: f64,
    stencil_fft_equivalence_err: f64,
    sym_d4_c6_100: f64,
    sym_d4_c6_110: f64,
    sym_d4_c6_111: f64,
}

fn run_dispersion_benchmark(cfg: &Config, roots: &[[i32; 3]; 24]) -> DispersionSummary {
    let d100 = [1.0, 0.0, 0.0];
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    let d110 = [inv_s2, inv_s2, 0.0];
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let d111 = [inv_s3, inv_s3, inv_s3];
    let dirs = [d100, d110, d111];

    let kas = [0.04, 0.06, 0.08, 0.12, 0.16];
    let mut sym_err = Vec::with_capacity(kas.len());
    let mut d4_err = Vec::with_capacity(kas.len());
    let mut z4_err = Vec::with_capacity(kas.len());
    let mut sym_aniso = Vec::with_capacity(kas.len());
    let mut d4_aniso = Vec::with_capacity(kas.len());
    let mut z4_aniso = Vec::with_capacity(kas.len());
    let mut max_pos_diff = 0.0_f64;

    for &ka in &kas {
        let mut sym_vp = [0.0; 3];
        let mut d4_vp = [0.0; 3];
        let mut z4_vp = [0.0; 3];
        for (idx, u) in dirs.iter().enumerate() {
            let kv = [ka * u[0], ka * u[1], ka * u[2]];
            let ls = sym_d4_laplacian_symbol(kv);
            let lp = sym_d4_laplacian_pos_sum(kv, roots);
            max_pos_diff = max_pos_diff.max((ls - lp).abs());
            let ld = d4_laplacian_symbol(kv);
            let lz = z4_laplacian_symbol(kv);
            sym_vp[idx] = ls.sqrt() / ka;
            d4_vp[idx] = ld.sqrt() / ka;
            z4_vp[idx] = lz.sqrt() / ka;
        }
        // Worst-case phase-velocity error |omega/k - 1|
        sym_err.push((sym_vp[1] - 1.0).abs());
        d4_err.push((d4_vp[1] - 1.0).abs());
        z4_err.push((z4_vp[0] - 1.0).abs());
        // Directional phase-velocity anisotropy
        sym_aniso.push((sym_vp[1] - sym_vp[0]).abs());
        d4_aniso.push((d4_vp[1] - d4_vp[0]).abs());
        z4_aniso.push((z4_vp[2] - z4_vp[0]).abs());
    }

    // Cancellation-free extraction of O(k^4) coefficient residual (c4_hat) and O(k^6) coeffs
    let mut max_c4_res = 0.0_f64;
    let mut c6_vals = [0.0_f64; 3];
    for (idx, u) in dirs.iter().enumerate() {
        // f(k) = (L_sym(k u) - k^2) / k^4 = c4 + c6 k^2 + c8 k^4 + ...
        // 3-point Richardson extrapolation in k^2 at k = 0.04, 0.02, 0.01 eliminates c6 k^2 and c8 k^4
        let eval_f = |k: f64| -> f64 {
            let kv = [k * u[0], k * u[1], k * u[2]];
            sym_d4_laplacian_excess(kv, roots) / k.powi(4)
        };
        let f1 = eval_f(0.04);
        let f2 = eval_f(0.02);
        let f3 = eval_f(0.01);
        let r1 = (4.0 * f2 - f1) / 3.0;
        let r2 = (4.0 * f3 - f2) / 3.0;
        let c4_hat = (16.0 * r2 - r1) / 15.0;
        max_c4_res = max_c4_res.max(c4_hat.abs());

        let k_probe = 0.01;
        let kv = [k_probe * u[0], k_probe * u[1], k_probe * u[2]];
        c6_vals[idx] = sym_d4_laplacian_excess(kv, roots) / k_probe.powi(6);
    }

    let stencil_fft_equivalence_err = verify_stencil_fft_equivalence(cfg.grid_l, cfg.threads);

    DispersionSummary {
        sym_d4_omega_err_slope: fit_log_log_slope(&kas, &sym_err),
        d4_unimp_omega_err_slope: fit_log_log_slope(&kas, &d4_err),
        z4_omega_err_slope: fit_log_log_slope(&kas, &z4_err),
        sym_d4_aniso_slope: fit_log_log_slope(&kas, &sym_aniso),
        d4_unimp_aniso_slope: fit_log_log_slope(&kas, &d4_aniso),
        z4_aniso_slope: fit_log_log_slope(&kas, &z4_aniso),
        sym_d4_k4_cancellation_residual: max_c4_res,
        sym_d4_pos_identity_max_diff: max_pos_diff,
        stencil_fft_equivalence_err,
        sym_d4_c6_100: c6_vals[0],
        sym_d4_c6_110: c6_vals[1],
        sym_d4_c6_111: c6_vals[2],
    }
}

// =================================================================================================
// 2. Live 3+1D Massive Klein-Gordon Moving Clock (Symanzik D_4 + 4th-Order Yoshida Symplectic)
// =================================================================================================

#[derive(Clone, Copy)]
struct Complex {
    re: f64,
    im: f64,
}

impl Complex {
    #[inline]
    fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }
}

fn fft1d_rec(input: &[Complex], out: &mut [Complex], scratch: &mut [Complex], sign: f64) {
    let n = input.len();
    if n == 1 {
        out[0] = input[0];
        return;
    }
    if n == 2 {
        let a = input[0];
        let b = input[1];
        out[0] = Complex {
            re: a.re + b.re,
            im: a.im + b.im,
        };
        out[1] = Complex {
            re: a.re - b.re,
            im: a.im - b.im,
        };
        return;
    }
    if n == 3 {
        let a = input[0];
        let b = input[1];
        let c = input[2];
        let t1_re = b.re + c.re;
        let t1_im = b.im + c.im;
        let t2_re = b.re - c.re;
        let t2_im = b.im - c.im;
        let s3 = sign * 0.8660254037844386_f64; // +-sqrt(3)/2
        let base_re = a.re - 0.5 * t1_re;
        let base_im = a.im - 0.5 * t1_im;
        // i * s3 * (t2_re + i t2_im) = -s3 * t2_im + i * s3 * t2_re
        let off_re = -s3 * t2_im;
        let off_im = s3 * t2_re;
        out[0] = Complex {
            re: a.re + t1_re,
            im: a.im + t1_im,
        };
        out[1] = Complex {
            re: base_re + off_re,
            im: base_im + off_im,
        };
        out[2] = Complex {
            re: base_re - off_re,
            im: base_im - off_im,
        };
        return;
    }
    if n % 2 == 0 {
        let m = n / 2;
        let (even_in, rest1) = scratch.split_at_mut(m);
        let (odd_in, rest2) = rest1.split_at_mut(m);
        let (even_out, rest3) = rest2.split_at_mut(m);
        let (odd_out, sub_scratch) = rest3.split_at_mut(m);
        for k in 0..m {
            even_in[k] = input[2 * k];
            odd_in[k] = input[2 * k + 1];
        }
        fft1d_rec(even_in, even_out, sub_scratch, sign);
        fft1d_rec(odd_in, odd_out, sub_scratch, sign);
        let step = sign * 2.0 * PI / (n as f64);
        for k in 0..m {
            let (sw, cw) = (step * (k as f64)).sin_cos();
            let o = odd_out[k];
            let tr = o.re * cw - o.im * sw;
            let ti = o.re * sw + o.im * cw;
            let e = even_out[k];
            out[k] = Complex {
                re: e.re + tr,
                im: e.im + ti,
            };
            out[k + m] = Complex {
                re: e.re - tr,
                im: e.im - ti,
            };
        }
        return;
    }
    // Small odd prime base case (e.g. n = 5 for L = 20)
    let step = sign * 2.0 * PI / (n as f64);
    for k in 0..n {
        let mut re = 0.0;
        let mut im = 0.0;
        let ang_k = step * (k as f64);
        for (j, x) in input.iter().enumerate() {
            let (s, c) = (ang_k * (j as f64)).sin_cos();
            re += x.re * c - x.im * s;
            im += x.re * s + x.im * c;
        }
        out[k] = Complex { re, im };
    }
}

fn fft3d_parallel(
    l: usize,
    input: &[Complex],
    tmp: &mut [Complex],
    out: &mut [Complex],
    inverse: bool,
    threads: usize,
) {
    let n3 = l * l * l;
    let plane = l * l;
    let sign = if inverse { 1.0 } else { -1.0 };
    let scale = if inverse { 1.0 / (n3 as f64) } else { 1.0 };
    let tcount = threads.min(l).max(1);
    let chunk = (l + tcount - 1) / tcount;
    let scratch_len = 6 * l;

    // Pass 1: transform along z (input -> tmp)
    thread::scope(|s| {
        let mut rem_tmp = &mut *tmp;
        for tid in 0..tcount {
            let x0 = tid * chunk;
            if x0 >= l {
                break;
            }
            let x1 = (x0 + chunk).min(l);
            let (chunk_tmp, rest) = rem_tmp.split_at_mut((x1 - x0) * plane);
            rem_tmp = rest;
            s.spawn(move || {
                let mut scratch = vec![Complex::zero(); scratch_len];
                for x in x0..x1 {
                    let in_bx = x * plane;
                    let out_bx = (x - x0) * plane;
                    for y in 0..l {
                        let by = y * l;
                        fft1d_rec(
                            &input[in_bx + by..in_bx + by + l],
                            &mut chunk_tmp[out_bx + by..out_bx + by + l],
                            &mut scratch,
                            sign,
                        );
                    }
                }
            });
        }
    });

    // Pass 2: transform along y (tmp -> out)
    thread::scope(|s| {
        let tmp_ref: &[Complex] = tmp;
        let mut rem_out = &mut *out;
        for tid in 0..tcount {
            let x0 = tid * chunk;
            if x0 >= l {
                break;
            }
            let x1 = (x0 + chunk).min(l);
            let (chunk_out, rest) = rem_out.split_at_mut((x1 - x0) * plane);
            rem_out = rest;
            s.spawn(move || {
                let mut line_in = vec![Complex::zero(); l];
                let mut line_out = vec![Complex::zero(); l];
                let mut scratch = vec![Complex::zero(); scratch_len];
                for x in x0..x1 {
                    let in_bx = x * plane;
                    let out_bx = (x - x0) * plane;
                    for z in 0..l {
                        for y in 0..l {
                            line_in[y] = tmp_ref[in_bx + y * l + z];
                        }
                        fft1d_rec(&line_in, &mut line_out, &mut scratch, sign);
                        for y in 0..l {
                            chunk_out[out_bx + y * l + z] = line_out[y];
                        }
                    }
                }
            });
        }
    });

    // Pass 3: transform along x (out(x,y,z) -> tmp(y,z,x)), 100% safe disjoint slices over y
    thread::scope(|s| {
        let out_ref: &[Complex] = out;
        let mut rem_tmp = &mut *tmp;
        for tid in 0..tcount {
            let y0 = tid * chunk;
            if y0 >= l {
                break;
            }
            let y1 = (y0 + chunk).min(l);
            let (chunk_tmp, rest) = rem_tmp.split_at_mut((y1 - y0) * plane);
            rem_tmp = rest;
            s.spawn(move || {
                let mut line_in = vec![Complex::zero(); l];
                let mut line_out = vec![Complex::zero(); l];
                let mut scratch = vec![Complex::zero(); scratch_len];
                for y in y0..y1 {
                    let by = y * l;
                    let out_by = (y - y0) * plane;
                    for z in 0..l {
                        for x in 0..l {
                            line_in[x] = out_ref[x * plane + by + z];
                        }
                        fft1d_rec(&line_in, &mut line_out, &mut scratch, sign);
                        let base = out_by + z * l;
                        for x in 0..l {
                            chunk_tmp[base + x] = Complex {
                                re: line_out[x].re * scale,
                                im: line_out[x].im * scale,
                            };
                        }
                    }
                }
            });
        }
    });

    // Transpose tmp(y,z,x) -> out(x,y,z) in parallel over x
    thread::scope(|s| {
        let tmp_ref: &[Complex] = tmp;
        let mut rem_out = &mut *out;
        for tid in 0..tcount {
            let x0 = tid * chunk;
            if x0 >= l {
                break;
            }
            let x1 = (x0 + chunk).min(l);
            let (chunk_out, rest) = rem_out.split_at_mut((x1 - x0) * plane);
            rem_out = rest;
            s.spawn(move || {
                for x in x0..x1 {
                    let out_bx = (x - x0) * plane;
                    for y in 0..l {
                        let by = y * l;
                        let tmp_by = y * plane;
                        for z in 0..l {
                            chunk_out[out_bx + by + z] = tmp_ref[tmp_by + z * l + x];
                        }
                    }
                }
            });
        }
    });
}

#[derive(Clone, Copy)]
struct StencilPair {
    dx: isize,
    dy: isize,
    dz: isize,
    wc: f64,
    ws: f64,
}

fn build_bloch_sym_d4_pairs(k0: [f64; 3]) -> [StencilPair; 18] {
    // 18 inversion-symmetric neighbor pairs (+-delta) of the 37-point Symanzik-improved 3D D_4
    // Laplacian L_sym = (4/3) L_{D_4}(1) - (1/12) L_{D_4}(2), Bloch-twisted by exp(+-i k0 . delta).
    const W_AX1: f64 = -4.0 / 9.0;
    const W_DG1: f64 = -2.0 / 9.0;
    const W_AX2: f64 = 1.0 / 36.0;
    const W_DG2: f64 = 1.0 / 72.0;

    let raw: [(isize, isize, isize, f64); 18] = [
        // 3 axis pairs (+-1)
        (1, 0, 0, W_AX1),
        (0, 1, 0, W_AX1),
        (0, 0, 1, W_AX1),
        // 6 face-diagonal pairs (+-1, +-1)
        (1, 1, 0, W_DG1),
        (1, -1, 0, W_DG1),
        (1, 0, 1, W_DG1),
        (1, 0, -1, W_DG1),
        (0, 1, 1, W_DG1),
        (0, 1, -1, W_DG1),
        // 3 axis NNN pairs (+-2)
        (2, 0, 0, W_AX2),
        (0, 2, 0, W_AX2),
        (0, 0, 2, W_AX2),
        // 6 face-diagonal NNN pairs (+-2, +-2)
        (2, 2, 0, W_DG2),
        (2, -2, 0, W_DG2),
        (2, 0, 2, W_DG2),
        (2, 0, -2, W_DG2),
        (0, 2, 2, W_DG2),
        (0, 2, -2, W_DG2),
    ];

    let mut pairs = [StencilPair {
        dx: 0,
        dy: 0,
        dz: 0,
        wc: 0.0,
        ws: 0.0,
    }; 18];
    for (i, &(dx, dy, dz, w)) in raw.iter().enumerate() {
        let dot = (dx as f64) * k0[0] + (dy as f64) * k0[1] + (dz as f64) * k0[2];
        let (s, c) = dot.sin_cos();
        pairs[i] = StencilPair {
            dx,
            dy,
            dz,
            wc: w * c,
            ws: w * s,
        };
    }
    pairs
}

fn apply_bloch_sym_d4_parallel(
    l: usize,
    pairs: &[StencilPair; 18],
    psi_re: &[f64],
    psi_im: &[f64],
    out_re: &mut [f64],
    out_im: &mut [f64],
    threads: usize,
) {
    let plane = l * l;
    let li = l as isize;
    let tcount = threads.min(l).max(1);
    let chunk_x = (l + tcount - 1) / tcount;

    thread::scope(|s| {
        let mut rem_re = out_re;
        let mut rem_im = out_im;
        for tid in 0..tcount {
            let x0 = tid * chunk_x;
            if x0 >= l {
                break;
            }
            let x1 = (x0 + chunk_x).min(l);
            let slice_len = (x1 - x0) * plane;
            let (chunk_out_re, rest_re) = rem_re.split_at_mut(slice_len);
            let (chunk_out_im, rest_im) = rem_im.split_at_mut(slice_len);
            rem_re = rest_re;
            rem_im = rest_im;

            s.spawn(move || {
                for x in x0..x1 {
                    let xi = x as isize;
                    let bx = x * plane;
                    let out_bx = (x - x0) * plane;
                    for y in 0..l {
                        let yi = y as isize;
                        let by = y * l;
                        for z in 0..l {
                            let zi = z as isize;
                            let idx = bx + by + z;
                            let mut acc_re = 5.0 * psi_re[idx];
                            let mut acc_im = 5.0 * psi_im[idx];
                            for p in pairs {
                                let xp = ((xi + p.dx).rem_euclid(li)) as usize;
                                let yp = ((yi + p.dy).rem_euclid(li)) as usize;
                                let zp = ((zi + p.dz).rem_euclid(li)) as usize;
                                let xm = ((xi - p.dx).rem_euclid(li)) as usize;
                                let ym = ((yi - p.dy).rem_euclid(li)) as usize;
                                let zm = ((zi - p.dz).rem_euclid(li)) as usize;
                                let ip = xp * plane + yp * l + zp;
                                let im_idx = xm * plane + ym * l + zm;
                                let sum_re = psi_re[ip] + psi_re[im_idx];
                                let dif_re = psi_re[ip] - psi_re[im_idx];
                                let sum_im = psi_im[ip] + psi_im[im_idx];
                                let dif_im = psi_im[ip] - psi_im[im_idx];
                                acc_re += p.wc * sum_re - p.ws * dif_im;
                                acc_im += p.wc * sum_im + p.ws * dif_re;
                            }
                            let out_idx = out_bx + by + z;
                            chunk_out_re[out_idx] = acc_re;
                            chunk_out_im[out_idx] = acc_im;
                        }
                    }
                }
            });
        }
    });
}

fn apply_sym_d4_fft_parallel(
    l: usize,
    eig: &[f64],
    psi_re: &[f64],
    psi_im: &[f64],
    out_re: &mut [f64],
    out_im: &mut [f64],
    buf_in: &mut [Complex],
    buf_tmp: &mut [Complex],
    buf_freq: &mut [Complex],
    threads: usize,
) {
    let n3 = l * l * l;
    for i in 0..n3 {
        buf_in[i] = Complex {
            re: psi_re[i],
            im: psi_im[i],
        };
    }
    fft3d_parallel(l, buf_in, buf_tmp, buf_freq, false, threads);
    for i in 0..n3 {
        let e = eig[i];
        buf_freq[i].re *= e;
        buf_freq[i].im *= e;
    }
    fft3d_parallel(l, buf_freq, buf_tmp, buf_in, true, threads);
    for i in 0..n3 {
        out_re[i] = buf_in[i].re;
        out_im[i] = buf_in[i].im;
    }
}

fn verify_stencil_fft_equivalence(l: usize, threads: usize) -> f64 {
    // Prove at runtime on the L^3 grid (dx = a = 1) that the 37-point real-space Bloch-twisted
    // Symanzik D_4 stencil and the 3D FFT Symanzik D_4 operator agree to machine precision.
    let n3 = l * l * l;
    let k0 = [0.27_f64, 0.19_f64, 0.31_f64];
    let pairs = build_bloch_sym_d4_pairs(k0);
    let two_pi_over_l = 2.0 * PI / (l as f64);
    let half_l = (l / 2) as isize;

    let mut eig = vec![0.0_f64; n3];
    for nx in 0..l {
        let mx = if (nx as isize) <= half_l {
            nx as isize
        } else {
            (nx as isize) - (l as isize)
        };
        let qx = two_pi_over_l * (mx as f64);
        for ny in 0..l {
            let my = if (ny as isize) <= half_l {
                ny as isize
            } else {
                (ny as isize) - (l as isize)
            };
            let qy = two_pi_over_l * (my as f64);
            let base = (nx * l + ny) * l;
            for nz in 0..l {
                let mz = if (nz as isize) <= half_l {
                    nz as isize
                } else {
                    (nz as isize) - (l as isize)
                };
                let qz = two_pi_over_l * (mz as f64);
                eig[base + nz] = sym_d4_laplacian_symbol([k0[0] + qx, k0[1] + qy, k0[2] + qz]);
            }
        }
    }

    let mut psi_re = vec![0.0_f64; n3];
    let mut psi_im = vec![0.0_f64; n3];
    for x in 0..l {
        let ax = two_pi_over_l * (x as f64);
        for y in 0..l {
            let ay = two_pi_over_l * (y as f64);
            let base = (x * l + y) * l;
            for z in 0..l {
                let az = two_pi_over_l * (z as f64);
                let idx = base + z;
                psi_re[idx] = (ax + 2.0 * ay).cos() + 0.5 * (ay - az).sin();
                psi_im[idx] = (2.0 * ax - az).sin() - 0.3 * (ax + ay + az).cos();
            }
        }
    }

    let mut st_re = vec![0.0_f64; n3];
    let mut st_im = vec![0.0_f64; n3];
    apply_bloch_sym_d4_parallel(l, &pairs, &psi_re, &psi_im, &mut st_re, &mut st_im, threads);

    let mut ff_re = vec![0.0_f64; n3];
    let mut ff_im = vec![0.0_f64; n3];
    let mut buf_in = vec![Complex::zero(); n3];
    let mut buf_tmp = vec![Complex::zero(); n3];
    let mut buf_freq = vec![Complex::zero(); n3];
    apply_sym_d4_fft_parallel(
        l,
        &eig,
        &psi_re,
        &psi_im,
        &mut ff_re,
        &mut ff_im,
        &mut buf_in,
        &mut buf_tmp,
        &mut buf_freq,
        threads,
    );

    let mut max_diff = 0.0_f64;
    let mut max_norm = 0.0_f64;
    for i in 0..n3 {
        let d = (st_re[i] - ff_re[i]).hypot(st_im[i] - ff_im[i]);
        let nrm = st_re[i].hypot(st_im[i]);
        max_diff = max_diff.max(d);
        max_norm = max_norm.max(nrm);
    }
    let rel_err = max_diff / max_norm.max(1e-30);
    assert!(
        rel_err < 1e-12,
        "stencil vs FFT Symanzik D_4 mismatch: rel_err={rel_err}"
    );
    rel_err
}

fn compute_kg_energy_and_charge(
    l: usize,
    m2: f64,
    eig: &[f64],
    psi_re: &[f64],
    psi_im: &[f64],
    pi_re: &[f64],
    pi_im: &[f64],
    lap_re: &mut [f64],
    lap_im: &mut [f64],
    buf_in: &mut [Complex],
    buf_tmp: &mut [Complex],
    buf_freq: &mut [Complex],
    threads: usize,
) -> (f64, f64) {
    apply_sym_d4_fft_parallel(
        l, eig, psi_re, psi_im, lap_re, lap_im, buf_in, buf_tmp, buf_freq, threads,
    );
    let mut e = 0.0;
    let mut q = 0.0;
    for i in 0..psi_re.len() {
        let kin = pi_re[i] * pi_re[i] + pi_im[i] * pi_im[i];
        let mass = m2 * (psi_re[i] * psi_re[i] + psi_im[i] * psi_im[i]);
        let grad = psi_re[i] * lap_re[i] + psi_im[i] * lap_im[i];
        e += kin + mass + grad;
        // Live U(1) Noether charge Q = -Im sum_x psi*(x) pi(x) = sum_x (psi_im * pi_re - psi_re * pi_im)
        q += psi_im[i] * pi_re[i] - psi_re[i] * pi_im[i];
    }
    (e, q)
}

fn compute_positive_energy_density(
    l: usize,
    m2: f64,
    sqrt_eig: &[f64],
    psi_re: &[f64],
    psi_im: &[f64],
    pi_re: &[f64],
    pi_im: &[f64],
    g_re: &mut [f64],
    g_im: &mut [f64],
    buf_in: &mut [Complex],
    buf_tmp: &mut [Complex],
    buf_freq: &mut [Complex],
    threads: usize,
) -> Vec<f64> {
    // Pointwise nonnegative energy density:
    // T^{00}(x) = |pi(x)|^2 + m^2 |psi(x)|^2 + |sqrt(L_sym^{(a)}) psi(x)|^2 >= 0,
    // whose spatial sum equals the exact Hamiltonian H and whose centroid tracks the exact
    // energy velocity P / E.
    apply_sym_d4_fft_parallel(
        l, sqrt_eig, psi_re, psi_im, g_re, g_im, buf_in, buf_tmp, buf_freq, threads,
    );
    let n3 = l * l * l;
    let mut rho = vec![0.0_f64; n3];
    for i in 0..n3 {
        let kin = pi_re[i] * pi_re[i] + pi_im[i] * pi_im[i];
        let mass = m2 * (psi_re[i] * psi_re[i] + psi_im[i] * psi_im[i]);
        let grad = g_re[i] * g_re[i] + g_im[i] * g_im[i];
        rho[i] = kin + mass + grad;
    }
    rho
}

#[inline]
fn wrap_periodic(d: f64, l_box: f64) -> f64 {
    let half = 0.5 * l_box;
    if (d.abs() - half).abs() < 1e-12 * l_box {
        0.0
    } else if d > half {
        d - l_box
    } else if d < -half {
        d + l_box
    } else {
        d
    }
}

fn measure_unwrapped_centroid(l: usize, l_box: f64, ref_c: [f64; 3], weights: &[f64]) -> [f64; 3] {
    // Unwrap relative to the fixed box center ref_c so no boundary plane ever jumps across +-L_box/2
    // between t = 0 and t = t_total.
    let dx_grid = l_box / (l as f64);
    let mut w_tot = 0.0;
    let mut sum_d = [0.0; 3];
    for x in 0..l {
        let dx = wrap_periodic((x as f64) * dx_grid - ref_c[0], l_box);
        for y in 0..l {
            let dy = wrap_periodic((y as f64) * dx_grid - ref_c[1], l_box);
            let base = (x * l + y) * l;
            for z in 0..l {
                let w = weights[base + z];
                if w <= 0.0 {
                    continue;
                }
                let dz = wrap_periodic((z as f64) * dx_grid - ref_c[2], l_box);
                w_tot += w;
                sum_d[0] += w * dx;
                sum_d[1] += w * dy;
                sum_d[2] += w * dz;
            }
        }
    }
    let mut center = [0.0; 3];
    for a in 0..3 {
        let mut pos = ref_c[a] + sum_d[a] / w_tot.max(1e-30);
        if pos < 0.0 {
            pos += l_box;
        } else if pos >= l_box {
            pos -= l_box;
        }
        center[a] = pos;
    }
    center
}

fn measure_real_widths(
    l: usize,
    l_box: f64,
    dir: [f64; 3],
    center: [f64; 3],
    psi_re: &[f64],
    psi_im: &[f64],
) -> (f64, f64) {
    let dx_grid = l_box / (l as f64);

    // Build orthonormal transverse basis e1, e2 perpendicular to dir
    let ref_v = if dir[0].abs() < 0.9 {
        [1.0, 0.0, 0.0]
    } else {
        [0.0, 1.0, 0.0]
    };
    let dot_r = ref_v[0] * dir[0] + ref_v[1] * dir[1] + ref_v[2] * dir[2];
    let mut e1 = [
        ref_v[0] - dot_r * dir[0],
        ref_v[1] - dot_r * dir[1],
        ref_v[2] - dot_r * dir[2],
    ];
    let n1 = (e1[0] * e1[0] + e1[1] * e1[1] + e1[2] * e1[2]).sqrt();
    for a in 0..3 {
        e1[a] /= n1;
    }
    let e2 = [
        dir[1] * e1[2] - dir[2] * e1[1],
        dir[2] * e1[0] - dir[0] * e1[2],
        dir[0] * e1[1] - dir[1] * e1[0],
    ];

    let mut w_tot = 0.0;
    let mut var_par = 0.0;
    let mut var_p1 = 0.0;
    let mut var_p2 = 0.0;

    for x in 0..l {
        let dx = wrap_periodic((x as f64) * dx_grid - center[0], l_box);
        for y in 0..l {
            let dy = wrap_periodic((y as f64) * dx_grid - center[1], l_box);
            let base = (x * l + y) * l;
            for z in 0..l {
                let dz = wrap_periodic((z as f64) * dx_grid - center[2], l_box);
                let idx = base + z;
                let w = psi_re[idx] * psi_re[idx] + psi_im[idx] * psi_im[idx];
                w_tot += w;
                let d_par = dx * dir[0] + dy * dir[1] + dz * dir[2];
                let d_p1 = dx * e1[0] + dy * e1[1] + dz * e1[2];
                let d_p2 = dx * e2[0] + dy * e2[1] + dz * e2[2];
                var_par += w * d_par * d_par;
                var_p1 += w * d_p1 * d_p1;
                var_p2 += w * d_p2 * d_p2;
            }
        }
    }

    let sig_par = (var_par / w_tot.max(1e-30)).sqrt();
    let sig_perp = (0.5 * (var_p1 + var_p2) / w_tot.max(1e-30)).sqrt();
    (sig_par, sig_perp)
}

fn solve_sym_doppler_bisection(
    dir: [f64; 3],
    a_lat: f64,
    v_live: f64,
    omega_src_live: f64,
    sign: f64,
) -> (f64, f64) {
    // Non-circular root-finding for the massless Symanzik D_4 Doppler phase-matching condition:
    //   omega_sym_massless(k * dir) + sign * v_live * k = omega_src_live
    // with sign = -1.0 for approaching waves and sign = +1.0 for receding waves.
    // Returns (k_solution, omega_sym_massless(k_solution * dir)).
    let eval_omega = |k: f64| -> f64 {
        let ka = [k * dir[0] * a_lat, k * dir[1] * a_lat, k * dir[2] * a_lat];
        (sym_d4_laplacian_symbol(ka) / (a_lat * a_lat)).max(0.0).sqrt()
    };
    let eval_f = |k: f64| -> f64 { eval_omega(k) + sign * v_live * k - omega_src_live };

    let mut lo = 0.0_f64;
    let mut hi = (omega_src_live / (1.0 + sign * v_live).max(0.05)) * 1.5 + 0.25;
    let k_cap = 1.5 / a_lat;
    if hi > k_cap {
        hi = k_cap;
    }
    let f_lo = eval_f(lo);
    let f_hi = eval_f(hi);
    assert!(
        f_lo < 0.0 && f_hi > 0.0,
        "Doppler bisection bracket failed: f({lo})={f_lo}, f({hi})={f_hi}"
    );
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        if eval_f(mid) < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let k_sol = 0.5 * (lo + hi);
    (k_sol, eval_omega(k_sol))
}

struct MovingClockRow {
    dir_label: &'static str,
    v_target: f64,
    v_live: f64,
    v_live_err: f64,
    gamma_exact: f64,
    t_dil_ratio: f64,
    t_dil_rel_err: f64,
    carrier_disp_t_dil_ratio: f64,
    carrier_disp_t_dil_rel_err: f64,
    len_contract_ratio: f64,
    len_contract_rel_err: f64,
    mom_contract_ratio: f64,
    mom_contract_rel_err: f64,
    doppler_approach_meas: f64,
    doppler_approach_exact: f64,
    doppler_approach_rel_err: f64,
    doppler_recede_meas: f64,
    doppler_recede_exact: f64,
    doppler_recede_rel_err: f64,
    lab_omega_ratio: f64,
    lab_omega_rel_err: f64,
    energy_rel_drift: f64,
    noether_charge_rel_drift: f64,
    nyquist_boundary_power_ratio: f64,
}

struct SingleClockOutcome {
    v_live: f64,
    omega_int_live: f64,
    contract_ratio: f64,
    mom_contract_ratio: f64,
    omega_lab_live: f64,
    omega_int_carrier: f64,
    energy_rel_drift: f64,
    noether_charge_rel_drift: f64,
    nyquist_boundary_power_ratio: f64,
}

fn run_single_moving_clock(
    l: usize,
    steps: usize,
    threads: usize,
    roots: &[[i32; 3]; 24],
    dir: [f64; 3],
    v: f64,
    m_phys: f64,
    a_lat: f64,
    l_box: f64,
    sigma0_phys: f64,
    dt_phys: f64,
) -> SingleClockOutcome {
    // Live 3+1D Bloch-twisted Symanzik-D_4 + 4th-order Yoshida symplectic evolution of a
    // Lorentz-covariant massive Klein-Gordon moving-clock wavepacket phi(x, t) = exp(i k0 . x) psi(x, t)
    // on a macroscopic periodic box [0, L_box)^3 with fundamental D_4 lattice spacing a_lat.
    let n3 = l * l * l;
    let gamma = 1.0 / (1.0 - v * v).sqrt();
    let k0_mag = gamma * v * m_phys;
    let k0 = [k0_mag * dir[0], k0_mag * dir[1], k0_mag * dir[2]];
    let x0 = [0.5 * l_box, 0.5 * l_box, 0.5 * l_box];
    let m2 = m_phys * m_phys;
    let a2 = a_lat * a_lat;

    let mut sym_eig = vec![0.0_f64; n3];
    let mut sym_sqrt_eig = vec![0.0_f64; n3];
    let mut psi_k = vec![Complex::zero(); n3];
    let mut pi_k = vec![Complex::zero(); n3];
    let two_pi_over_lbox = 2.0 * PI / l_box;
    let half_l = (l / 2) as isize;

    for nx in 0..l {
        let mx = if (nx as isize) <= half_l {
            nx as isize
        } else {
            (nx as isize) - (l as isize)
        };
        let qx = two_pi_over_lbox * (mx as f64);
        for ny in 0..l {
            let my = if (ny as isize) <= half_l {
                ny as isize
            } else {
                (ny as isize) - (l as isize)
            };
            let qy = two_pi_over_lbox * (my as f64);
            let base = (nx * l + ny) * l;
            for nz in 0..l {
                let mz = if (nz as isize) <= half_l {
                    nz as isize
                } else {
                    (nz as isize) - (l as isize)
                };
                let qz = two_pi_over_lbox * (mz as f64);
                let idx = base + nz;

                let kx = k0[0] + qx;
                let ky = k0[1] + qy;
                let kz = k0[2] + qz;
                let lap_val =
                    sym_d4_laplacian_symbol([kx * a_lat, ky * a_lat, kz * a_lat]) / a2;
                sym_eig[idx] = lap_val;
                sym_sqrt_eig[idx] = lap_val.max(0.0).sqrt();

                let q_par = qx * dir[0] + qy * dir[1] + qz * dir[2];
                let q2 = qx * qx + qy * qy + qz * qz;
                let q_perp2 = (q2 - q_par * q_par).max(0.0);
                let omega = (m2 + lap_val).sqrt();
                let k_par = k0_mag + q_par;
                let pp_par = gamma * (k_par - v * omega);
                let arg = -sigma0_phys * sigma0_phys * (pp_par * pp_par + q_perp2);
                if arg < -40.0 {
                    continue;
                }
                let amp = arg.exp() / omega;
                let phase = -(qx * x0[0] + qy * x0[1] + qz * x0[2]);
                let (sp, cp) = phase.sin_cos();

                psi_k[idx] = Complex {
                    re: amp * cp,
                    im: amp * sp,
                };
                pi_k[idx] = Complex {
                    re: omega * amp * sp,
                    im: -omega * amp * cp,
                };
            }
        }
    }

    let mut buf_in = vec![Complex::zero(); n3];
    let mut buf_tmp = vec![Complex::zero(); n3];
    let mut buf_out = vec![Complex::zero(); n3];

    fft3d_parallel(l, &psi_k, &mut buf_tmp, &mut buf_out, true, threads);
    let mut psi_re = vec![0.0_f64; n3];
    let mut psi_im = vec![0.0_f64; n3];
    for i in 0..n3 {
        psi_re[i] = buf_out[i].re;
        psi_im[i] = buf_out[i].im;
    }

    fft3d_parallel(l, &pi_k, &mut buf_tmp, &mut buf_out, true, threads);
    let mut pi_re = vec![0.0_f64; n3];
    let mut pi_im = vec![0.0_f64; n3];
    for i in 0..n3 {
        pi_re[i] = buf_out[i].re;
        pi_im[i] = buf_out[i].im;
    }

    let mut lap_re = vec![0.0_f64; n3];
    let mut lap_im = vec![0.0_f64; n3];
    let (e0, q0) = compute_kg_energy_and_charge(
        l,
        m2,
        &sym_eig,
        &psi_re,
        &psi_im,
        &pi_re,
        &pi_im,
        &mut lap_re,
        &mut lap_im,
        &mut buf_in,
        &mut buf_tmp,
        &mut buf_out,
        threads,
    );
    let rho0 = compute_positive_energy_density(
        l,
        m2,
        &sym_sqrt_eig,
        &psi_re,
        &psi_im,
        &pi_re,
        &pi_im,
        &mut lap_re,
        &mut lap_im,
        &mut buf_in,
        &mut buf_tmp,
        &mut buf_out,
        threads,
    );
    let c0 = measure_unwrapped_centroid(l, l_box, x0, &rho0);

    // 4th-order Forest-Ruth / Yoshida symplectic integrator coefficients
    let cbrt2 = 2.0_f64.cbrt();
    let w1 = 1.0 / (2.0 - cbrt2);
    let w0 = -cbrt2 / (2.0 - cbrt2);
    let c_coeff = [0.5 * w1, 0.5 * (w1 + w0), 0.5 * (w1 + w0), 0.5 * w1];
    let d_coeff = [w1, w0, w1];

    // Track unwrapped lab clock phase directly from the live spatial mean bar_psi(t) = sum_x psi(x, t)
    // = L^3 * phi_hat(k0, t). Subtracting carrier advection using the LIVE measured centroid velocity
    // v_live yields the comoving internal clock frequency omega_int_live = omega_lab_live - v_live * k0_mag.
    let spatial_mean = |re: &[f64], im: &[f64]| -> (f64, f64) {
        let mut sr = 0.0;
        let mut si = 0.0;
        for i in 0..re.len() {
            sr += re[i];
            si += im[i];
        }
        (sr, si)
    };
    let (mr0, mi0) = spatial_mean(&psi_re, &psi_im);
    let mut prev_raw = -mi0.atan2(mr0);
    let mut unwrapped_lab = 0.0_f64;
    let mut max_e_drift = 0.0_f64;
    let mut max_q_drift = 0.0_f64;

    for step in 1..=steps {
        for j in 0..3 {
            let dtc = c_coeff[j] * dt_phys;
            for i in 0..n3 {
                psi_re[i] += dtc * pi_re[i];
                psi_im[i] += dtc * pi_im[i];
            }
            apply_sym_d4_fft_parallel(
                l,
                &sym_eig,
                &psi_re,
                &psi_im,
                &mut lap_re,
                &mut lap_im,
                &mut buf_in,
                &mut buf_tmp,
                &mut buf_out,
                threads,
            );
            let dtd = d_coeff[j] * dt_phys;
            for i in 0..n3 {
                pi_re[i] -= dtd * (m2 * psi_re[i] + lap_re[i]);
                pi_im[i] -= dtd * (m2 * psi_im[i] + lap_im[i]);
            }
        }
        let dtc3 = c_coeff[3] * dt_phys;
        for i in 0..n3 {
            psi_re[i] += dtc3 * pi_re[i];
            psi_im[i] += dtc3 * pi_im[i];
        }

        let (mr, mi) = spatial_mean(&psi_re, &psi_im);
        let raw = -mi.atan2(mr);
        let mut dphi = raw - prev_raw;
        while dphi > PI {
            dphi -= 2.0 * PI;
        }
        while dphi < -PI {
            dphi += 2.0 * PI;
        }
        unwrapped_lab += dphi;
        prev_raw = raw;

        if step == steps || step % 10 == 0 {
            let (e_now, q_now) = compute_kg_energy_and_charge(
                l,
                m2,
                &sym_eig,
                &psi_re,
                &psi_im,
                &pi_re,
                &pi_im,
                &mut lap_re,
                &mut lap_im,
                &mut buf_in,
                &mut buf_tmp,
                &mut buf_out,
                threads,
            );
            max_e_drift = max_e_drift.max((e_now - e0).abs() / e0.abs().max(1e-30));
            max_q_drift = max_q_drift.max((q_now - q0).abs() / q0.abs().max(1e-30));
        }
    }

    let t_total = (steps as f64) * dt_phys;

    // 1. Live energy centroid velocity v_live from the final evolved real-space energy density T^{00}(x, T)
    let rho_end = compute_positive_energy_density(
        l,
        m2,
        &sym_sqrt_eig,
        &psi_re,
        &psi_im,
        &pi_re,
        &pi_im,
        &mut lap_re,
        &mut lap_im,
        &mut buf_in,
        &mut buf_tmp,
        &mut buf_out,
        threads,
    );
    let c_end = measure_unwrapped_centroid(l, l_box, x0, &rho_end);
    let dc = [
        wrap_periodic(c_end[0] - c0[0], l_box),
        wrap_periodic(c_end[1] - c0[1], l_box),
        wrap_periodic(c_end[2] - c0[2], l_box),
    ];
    let v_live = (dc[0] * dir[0] + dc[1] * dir[1] + dc[2] * dir[2]) / t_total;

    // 2. Live real-space length contraction ratio from the final evolved field psi(x, T)
    let (sig_par_end, sig_perp_end) =
        measure_real_widths(l, l_box, dir, c_end, &psi_re, &psi_im);
    let contract_ratio = sig_par_end / sig_perp_end;

    // 3. Final-state momentum contraction ratio via real 3D forward FFT on evolved (psi_end, pi_end)
    for i in 0..n3 {
        buf_in[i] = Complex {
            re: psi_re[i],
            im: psi_im[i],
        };
    }
    fft3d_parallel(l, &buf_in, &mut buf_tmp, &mut buf_out, false, threads);
    let mut q_w_sum = 0.0;
    let mut q_par_sum = 0.0;
    let mut peak_pow = 0.0_f64;
    let mut bdy_pow = 0.0_f64;
    for nx in 0..l {
        let mx = if (nx as isize) <= half_l {
            nx as isize
        } else {
            (nx as isize) - (l as isize)
        };
        let qx = two_pi_over_lbox * (mx as f64);
        let on_x_bdy = nx == l / 2;
        for ny in 0..l {
            let my = if (ny as isize) <= half_l {
                ny as isize
            } else {
                (ny as isize) - (l as isize)
            };
            let qy = two_pi_over_lbox * (my as f64);
            let on_y_bdy = ny == l / 2;
            let base = (nx * l + ny) * l;
            for nz in 0..l {
                let mz = if (nz as isize) <= half_l {
                    nz as isize
                } else {
                    (nz as isize) - (l as isize)
                };
                let qz = two_pi_over_lbox * (mz as f64);
                let on_z_bdy = nz == l / 2;
                let c = buf_out[base + nz];
                let p = c.re * c.re + c.im * c.im;
                if p > peak_pow {
                    peak_pow = p;
                }
                if on_x_bdy || on_y_bdy || on_z_bdy {
                    bdy_pow = bdy_pow.max(p);
                }
                let q_par = qx * dir[0] + qy * dir[1] + qz * dir[2];
                q_w_sum += p;
                q_par_sum += p * q_par;
            }
        }
    }
    let q_par_mean = q_par_sum / q_w_sum.max(1e-30);
    let mut q_par2_sum = 0.0;
    let mut q_perp2_sum = 0.0;
    for nx in 0..l {
        let mx = if (nx as isize) <= half_l {
            nx as isize
        } else {
            (nx as isize) - (l as isize)
        };
        let qx = two_pi_over_lbox * (mx as f64);
        for ny in 0..l {
            let my = if (ny as isize) <= half_l {
                ny as isize
            } else {
                (ny as isize) - (l as isize)
            };
            let qy = two_pi_over_lbox * (my as f64);
            let base = (nx * l + ny) * l;
            for nz in 0..l {
                let mz = if (nz as isize) <= half_l {
                    nz as isize
                } else {
                    (nz as isize) - (l as isize)
                };
                let qz = two_pi_over_lbox * (mz as f64);
                let c = buf_out[base + nz];
                let p = c.re * c.re + c.im * c.im;
                let q_par = qx * dir[0] + qy * dir[1] + qz * dir[2];
                let q2 = qx * qx + qy * qy + qz * qz;
                let q_perp2 = (q2 - q_par * q_par).max(0.0);
                let dq_par = q_par - q_par_mean;
                q_par2_sum += p * dq_par * dq_par;
                q_perp2_sum += p * q_perp2;
            }
        }
    }
    let var_q_par = (q_par2_sum / q_w_sum.max(1e-30)).max(1e-30);
    let var_q_perp_1d = (0.5 * q_perp2_sum / q_w_sum.max(1e-30)).max(1e-30);
    let mom_contract_ratio = (var_q_perp_1d / var_q_par).sqrt();
    let nyquist_boundary_power_ratio = bdy_pow / peak_pow.max(1e-30);

    // 4. Live lab & comoving frequencies using measured v_live (NOT target v)
    let omega_lab_live = unwrapped_lab / t_total;
    let omega_int_live = omega_lab_live - v_live * k0_mag;

    // 5. Independent carrier dispersion reference using exact Symanzik D_4 group velocity v_g(k0)
    let k0a = [k0[0] * a_lat, k0[1] * a_lat, k0[2] * a_lat];
    let omega_carrier = (m2 + sym_d4_laplacian_symbol(k0a) / a2).sqrt();
    let hg_k0 = half_grad_sym_d4(k0a, roots);
    let vg_carrier =
        (hg_k0[0] * dir[0] + hg_k0[1] * dir[1] + hg_k0[2] * dir[2]) / (a_lat * omega_carrier);
    let omega_int_carrier = omega_carrier - vg_carrier * k0_mag;

    SingleClockOutcome {
        v_live,
        omega_int_live,
        contract_ratio,
        mom_contract_ratio,
        omega_lab_live,
        omega_int_carrier,
        energy_rel_drift: max_e_drift,
        noether_charge_rel_drift: max_q_drift,
        nyquist_boundary_power_ratio,
    }
}

fn run_moving_clocks_benchmark(cfg: &Config, roots: &[[i32; 3]; 24]) -> Vec<MovingClockRow> {
    let velocities: [f64; 5] = [0.0, 0.3, 0.5, 0.7, 0.85];
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let directions: [(&'static str, [f64; 3]); 2] = [
        ("(1,0,0)", [1.0, 0.0, 0.0]),
        ("(1,1,1)/sqrt(3)", [inv_s3, inv_s3, inv_s3]),
    ];

    // Macroscopic semiclassical moving clock on fundamental D_4 spacing a_lat = 0.10 (m = 1.0):
    // sigma0_phys = 16-18 Compton wavelengths ensures narrow-band velocity coherence and
    // Nyquist-exact band-limited sampling (boundary power ratio < 1e-12) across all 5 velocities.
    let m_phys = 1.0;
    let a_lat = 0.10;
    let (l_box, sigma0_phys, dt_phys) = if cfg.grid_l >= 48 {
        (180.0_f64, 18.0_f64, 0.025_f64)
    } else {
        (160.0_f64, 16.0_f64, 0.025_f64)
    };
    let v_live_tol = if cfg.mode == RunMode::Full { 2e-3 } else { 5e-3 };

    let mut rows = Vec::new();
    for &(dir_label, dir) in &directions {
        let mut omega_int_rest = 0.0;
        let mut omega_lab_rest = 0.0;
        let mut omega_carrier_rest = 0.0;

        for &v in &velocities {
            let gamma = 1.0 / (1.0 - v * v).sqrt();
            let out = run_single_moving_clock(
                cfg.grid_l,
                cfg.steps,
                cfg.threads,
                roots,
                dir,
                v,
                m_phys,
                a_lat,
                l_box,
                sigma0_phys,
                dt_phys,
            );
            let v_live_err = (out.v_live - v).abs();
            assert!(
                v_live_err < v_live_tol,
                "live centroid velocity mismatch at v={v} dir={dir_label}: v_live={}, err={v_live_err} >= {v_live_tol}",
                out.v_live
            );

            if v == 0.0 {
                omega_int_rest = out.omega_int_live;
                omega_lab_rest = out.omega_lab_live;
                omega_carrier_rest = out.omega_int_carrier;
            }
            // Live time dilation T(v) / T(0) = omega_int(0) / omega_int(v)
            let t_dil_ratio = omega_int_rest / out.omega_int_live;
            let t_dil_rel_err = (t_dil_ratio - gamma).abs() / gamma;
            let carrier_disp_t_dil_ratio = omega_carrier_rest / out.omega_int_carrier;
            let carrier_disp_t_dil_rel_err = (carrier_disp_t_dil_ratio - gamma).abs() / gamma;
            let len_exact = 1.0 / gamma;
            let len_rel_err = (out.contract_ratio - len_exact).abs() / len_exact;
            let mom_rel_err = (out.mom_contract_ratio - len_exact).abs() / len_exact;

            let lab_omega_ratio = out.omega_lab_live / omega_lab_rest;
            let lab_omega_rel_err = (lab_omega_ratio - gamma).abs() / gamma;

            // Non-circular relativistic Doppler shift via bisection on Symanzik D_4 dispersion:
            // solve omega_sym_massless(k * dir) -/+ v_live * k = omega_int_live (ZERO exact-formula injection).
            let dop_app_exact = ((1.0 + v) / (1.0 - v)).sqrt();
            let dop_rec_exact = ((1.0 - v) / (1.0 + v)).sqrt();
            let (_k_app, omega_app) =
                solve_sym_doppler_bisection(dir, a_lat, out.v_live, out.omega_int_live, -1.0);
            let (_k_rec, omega_rec) =
                solve_sym_doppler_bisection(dir, a_lat, out.v_live, out.omega_int_live, 1.0);
            let dop_app_meas = omega_app / omega_int_rest;
            let dop_rec_meas = omega_rec / omega_int_rest;
            let dop_app_rel_err = (dop_app_meas - dop_app_exact).abs() / dop_app_exact;
            let dop_rec_rel_err = (dop_rec_meas - dop_rec_exact).abs() / dop_rec_exact;

            rows.push(MovingClockRow {
                dir_label,
                v_target: v,
                v_live: out.v_live,
                v_live_err,
                gamma_exact: gamma,
                t_dil_ratio,
                t_dil_rel_err,
                carrier_disp_t_dil_ratio,
                carrier_disp_t_dil_rel_err,
                len_contract_ratio: out.contract_ratio,
                len_contract_rel_err: len_rel_err,
                mom_contract_ratio: out.mom_contract_ratio,
                mom_contract_rel_err: mom_rel_err,
                doppler_approach_meas: dop_app_meas,
                doppler_approach_exact: dop_app_exact,
                doppler_approach_rel_err: dop_app_rel_err,
                doppler_recede_meas: dop_rec_meas,
                doppler_recede_exact: dop_rec_exact,
                doppler_recede_rel_err: dop_rec_rel_err,
                lab_omega_ratio,
                lab_omega_rel_err,
                energy_rel_drift: out.energy_rel_drift,
                noether_charge_rel_drift: out.noether_charge_rel_drift,
                nyquist_boundary_power_ratio: out.nyquist_boundary_power_ratio,
            });
        }
    }
    rows
}

// =================================================================================================
// 3. Discrete Poincare Commutator [K_x, K_y] + i J_z Operator Norm vs ka
// =================================================================================================

struct PoincareCommutatorSummary {
    sym_d4_commutator_slope: f64,
    d4_unimp_commutator_slope: f64,
    z4_commutator_slope: f64,
    sym_d4_comm_at_ka_0p04: f64,
    z4_comm_at_ka_0p04: f64,
    suppression_at_ka_0p04: f64,
    so31_matrix_closure_max_err: f64,
}

fn half_grad_sym_d4(k: [f64; 3], roots: &[[i32; 3]; 24]) -> [f64; 3] {
    // Exact (1/2) d/dk_j L_sym(k) = (1/12) sum_r r_j ((4/3) sin(r.k) - (1/6) sin(2 r.k))
    let mut g = [0.0_f64; 3];
    for r in roots {
        let dot = (r[0] as f64) * k[0] + (r[1] as f64) * k[1] + (r[2] as f64) * k[2];
        let s = (4.0 / 3.0) * dot.sin() - (1.0 / 6.0) * (2.0 * dot).sin();
        g[0] += (r[0] as f64) * s;
        g[1] += (r[1] as f64) * s;
        g[2] += (r[2] as f64) * s;
    }
    [g[0] / 12.0, g[1] / 12.0, g[2] / 12.0]
}

fn half_grad_d4_unimp(k: [f64; 3], roots: &[[i32; 3]; 24]) -> [f64; 3] {
    let mut g = [0.0_f64; 3];
    for r in roots {
        let dot = (r[0] as f64) * k[0] + (r[1] as f64) * k[1] + (r[2] as f64) * k[2];
        let s = dot.sin();
        g[0] += (r[0] as f64) * s;
        g[1] += (r[1] as f64) * s;
        g[2] += (r[2] as f64) * s;
    }
    [g[0] / 12.0, g[1] / 12.0, g[2] / 12.0]
}

fn half_grad_z4(k: [f64; 3]) -> [f64; 3] {
    [k[0].sin(), k[1].sin(), k[2].sin()]
}

fn run_poincare_commutator_benchmark(roots: &[[i32; 3]; 24]) -> PoincareCommutatorSummary {
    // 26 normalized lattice-sphere directions for operator norm max over |k| = ka
    let mut sphere_dirs = Vec::new();
    for ix in -1i32..=1 {
        for iy in -1i32..=1 {
            for iz in -1i32..=1 {
                if ix == 0 && iy == 0 && iz == 0 {
                    continue;
                }
                let n = ((ix * ix + iy * iy + iz * iz) as f64).sqrt();
                sphere_dirs.push([(ix as f64) / n, (iy as f64) / n, (iz as f64) / n]);
            }
        }
    }

    let kas = [0.04, 0.06, 0.08, 0.12, 0.16];
    let mut sym_norms = Vec::with_capacity(kas.len());
    let mut d4_norms = Vec::with_capacity(kas.len());
    let mut z4_norms = Vec::with_capacity(kas.len());

    for &ka in &kas {
        let mut sym_max = 0.0_f64;
        let mut d4_max = 0.0_f64;
        let mut z4_max = 0.0_f64;
        for u in &sphere_dirs {
            let kv = [ka * u[0], ka * u[1], ka * u[2]];
            let gs = half_grad_sym_d4(kv, roots);
            let gd = half_grad_d4_unimp(kv, roots);
            let gz = half_grad_z4(kv);

            // Exact normalized operator norm of ([K_x, K_y] + i J_z) = ((g_x - k_x) d_y - (g_y - k_y) d_x) / |k|
            let ns = ((gs[0] - kv[0]).hypot(gs[1] - kv[1])) / ka;
            let nd = ((gd[0] - kv[0]).hypot(gd[1] - kv[1])) / ka;
            let nz = ((gz[0] - kv[0]).hypot(gz[1] - kv[1])) / ka;
            sym_max = sym_max.max(ns);
            d4_max = d4_max.max(nd);
            z4_max = z4_max.max(nz);
        }
        sym_norms.push(sym_max);
        d4_norms.push(d4_max);
        z4_norms.push(z4_max);
    }

    // Verify exact 4x4 so(3,1) Lie algebra closure numerically
    let mat_mul = |a: [[f64; 4]; 4], b: [[f64; 4]; 4]| -> [[f64; 4]; 4] {
        let mut out = [[0.0; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                let mut s = 0.0;
                for k in 0..4 {
                    s += a[i][k] * b[k][j];
                }
                out[i][j] = s;
            }
        }
        out
    };
    let comm = |a: [[f64; 4]; 4], b: [[f64; 4]; 4]| -> [[f64; 4]; 4] {
        let ab = mat_mul(a, b);
        let ba = mat_mul(b, a);
        let mut out = [[0.0; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                out[i][j] = ab[i][j] - ba[i][j];
            }
        }
        out
    };
    let max_diff = |a: [[f64; 4]; 4], b: [[f64; 4]; 4]| -> f64 {
        let mut m = 0.0_f64;
        for i in 0..4 {
            for j in 0..4 {
                m = m.max((a[i][j] - b[i][j]).abs());
            }
        }
        m
    };
    let neg = |a: [[f64; 4]; 4]| -> [[f64; 4]; 4] {
        let mut out = [[0.0; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                out[i][j] = -a[i][j];
            }
        }
        out
    };

    let k1 = [
        [0.0, 1.0, 0.0, 0.0],
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
    ];
    let k2 = [
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
    ];
    let k3 = [
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
        [1.0, 0.0, 0.0, 0.0],
    ];
    let j1 = [
        [0.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, -1.0],
        [0.0, 0.0, 1.0, 0.0],
    ];
    let j2 = [
        [0.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 0.0, 0.0],
        [0.0, -1.0, 0.0, 0.0],
    ];
    let j3 = [
        [0.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, -1.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
    ];

    let mut so31_err = 0.0_f64;
    so31_err = so31_err.max(max_diff(comm(k1, k2), neg(j3)));
    so31_err = so31_err.max(max_diff(comm(k2, k3), neg(j1)));
    so31_err = so31_err.max(max_diff(comm(k3, k1), neg(j2)));
    so31_err = so31_err.max(max_diff(comm(j1, j2), j3));
    so31_err = so31_err.max(max_diff(comm(j2, j3), j1));
    so31_err = so31_err.max(max_diff(comm(j3, j1), j2));
    so31_err = so31_err.max(max_diff(comm(j1, k2), k3));
    so31_err = so31_err.max(max_diff(comm(j2, k3), k1));
    so31_err = so31_err.max(max_diff(comm(j3, k1), k2));

    PoincareCommutatorSummary {
        sym_d4_commutator_slope: fit_log_log_slope(&kas, &sym_norms),
        d4_unimp_commutator_slope: fit_log_log_slope(&kas, &d4_norms),
        z4_commutator_slope: fit_log_log_slope(&kas, &z4_norms),
        sym_d4_comm_at_ka_0p04: sym_norms[0],
        z4_comm_at_ka_0p04: z4_norms[0],
        suppression_at_ka_0p04: z4_norms[0] / sym_norms[0],
        so31_matrix_closure_max_err: so31_err,
    }
}

// =================================================================================================
// 4. 4D Minkowski Poisson Causal Sprinkling Boost-Invariance Benchmark (v = 0.85c)
// =================================================================================================

struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }
    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        z ^ (z >> 31)
    }
    #[inline]
    fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }
}

fn ln_gamma(z: f64) -> f64 {
    // Lanczos approximation (g = 7, n = 9) accurate to ~1e-14 for z > 0
    const COEFFS: [f64; 9] = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7,
    ];
    let z1 = z - 1.0;
    let mut x = COEFFS[0];
    for (i, &c) in COEFFS.iter().enumerate().skip(1) {
        x += c / (z1 + (i as f64));
    }
    let t = z1 + 7.5;
    0.5 * (2.0 * PI).ln() + (z1 + 0.5) * t.ln() - t + x.ln()
}

fn chi2_survival_p_value(chi2: f64, dof: usize) -> f64 {
    // Regularized upper incomplete gamma Q(a, x) with a = dof / 2, x = chi2 / 2
    if chi2 <= 0.0 {
        return 1.0;
    }
    let a = 0.5 * (dof as f64);
    let x = 0.5 * chi2;
    let gln = ln_gamma(a);
    if x < a + 1.0 {
        // Series representation for P(a, x), then Q = 1 - P
        let mut ap = a;
        let mut sum = 1.0 / a;
        let mut del = sum;
        for _ in 0..200 {
            ap += 1.0;
            del *= x / ap;
            sum += del;
            if del.abs() < sum.abs() * 1e-14 {
                break;
            }
        }
        let p = sum * (-x + a * x.ln() - gln).exp();
        (1.0 - p).clamp(0.0, 1.0)
    } else {
        // Lentz continued fraction for Q(a, x)
        let mut b = x + 1.0 - a;
        let mut c = 1.0 / 1e-30;
        let mut d = 1.0 / b;
        let mut h = d;
        for i in 1..=200 {
            let an = -(i as f64) * ((i as f64) - a);
            b += 2.0;
            d = an * d + b;
            if d.abs() < 1e-30 {
                d = 1e-30;
            }
            c = b + an / c;
            if c.abs() < 1e-30 {
                c = 1e-30;
            }
            d = 1.0 / d;
            let del = d * c;
            h *= del;
            if (del - 1.0).abs() < 1e-14 {
                break;
            }
        }
        ((-x + a * x.ln() - gln).exp() * h).clamp(0.0, 1.0)
    }
}

fn ks_one_sample_p_value(d_stat: f64, n: usize) -> f64 {
    let en = (n as f64).sqrt();
    let lam = (en + 0.12 + 0.11 / en) * d_stat;
    if lam <= 1e-8 {
        return 1.0;
    }
    let a2 = -2.0 * lam * lam;
    let mut sum = 0.0;
    for j in 1..=100 {
        let sign = if j % 2 == 1 { 1.0 } else { -1.0 };
        let term = 2.0 * sign * (a2 * ((j * j) as f64)).exp();
        sum += term;
        if term.abs() < 1e-14 {
            break;
        }
    }
    sum.clamp(0.0, 1.0)
}

struct SprinklingSummary {
    n_points: usize,
    boost_v: f64,
    boost_det_err: f64,
    pairs_checked: usize,
    causal_pairs_unboosted: usize,
    causal_pairs_boosted: usize,
    causal_relation_flips: usize,
    max_interval_drift: f64,
    unboosted_diamond_count: usize,
    boosted_diamond_count: usize,
    n_only_unboosted: usize,
    n_only_boosted: usize,
    expected_diamond_count: f64,
    count_z_score: f64,
    z_vs_expected: f64,
    chi2_bins: usize,
    chi2_stat: f64,
    chi2_p_value: f64,
    ks_stat: f64,
    ks_p_value: f64,
}

fn run_poisson_sprinkling_benchmark(cfg: &Config) -> SprinklingSummary {
    let n = cfg.sprinkling_points;
    let v = 0.85_f64;
    let ch = 1.0 / (1.0 - v * v).sqrt();
    let sh = ch * v;
    let det_err = ((ch * ch - sh * sh) - 1.0).abs();

    // Boost-enclosing cylindrical slab in R^4:
    // t in [-3.6, 3.6], x in [-3.6, 3.6], y^2 + z^2 <= 1.0^2.
    // Contains BOTH the unboosted causal diamond |t| + r <= 1.0 AND the v = 0.85c-boosted causal
    // diamond |t'| + r' <= 1.0 (since max |t|, |x| = e^eta = sqrt(1.85/0.15) = 3.5119 < 3.6,
    // and transverse radius sqrt(y^2 + z^2) <= 1.0 is boost-invariant).
    let half_tx = 3.6_f64;
    let slab_vol = (2.0 * half_tx) * (2.0 * half_tx) * PI;
    let diamond_vol = (2.0 * PI) / 3.0;
    let expected_diamond = (n as f64) * (diamond_vol / slab_vol);

    let mut rng = SplitMix64::new(0x5EED_F903_2026_1129);
    let mut pts: Vec<[f64; 4]> = Vec::with_capacity(n);
    let mut pts_boost: Vec<[f64; 4]> = Vec::with_capacity(n);

    for _ in 0..n {
        let t = (2.0 * rng.next_unit() - 1.0) * half_tx;
        let x = (2.0 * rng.next_unit() - 1.0) * half_tx;
        let r_perp = rng.next_unit().sqrt();
        let phi = 2.0 * PI * rng.next_unit();
        let y = r_perp * phi.cos();
        let z = r_perp * phi.sin();
        let p = [t, x, y, z];
        let pb = [ch * t - sh * x, -sh * t + ch * x, y, z];
        pts.push(p);
        pts_boost.push(pb);
    }

    // 1. Multi-threaded causal-relation invariance check over deterministic pairs
    let total_pairs = if cfg.mode == RunMode::Full {
        2_000_000usize
    } else {
        200_000usize
    };
    let tcount = cfg.threads.max(1);
    let pairs_per_thread = total_pairs / tcount;
    let pts_ref = &pts;
    let pts_b_ref = &pts_boost;

    let (causal_unb, causal_bst, flips, max_int_drift, pairs_checked) = thread::scope(|s| {
        let mut handles = Vec::with_capacity(tcount);
        for tid in 0..tcount {
            handles.push(s.spawn(move || {
                let mut trng = SplitMix64::new(0xC0DE_7777_0000_0001u64 ^ ((tid as u64) * 0x9E37_79B9));
                let mut c_u = 0usize;
                let mut c_b = 0usize;
                let mut f_cnt = 0usize;
                let mut m_drift = 0.0_f64;
                let mut checked = 0usize;
                for _ in 0..pairs_per_thread {
                    let i = (trng.next_u64() as usize) % n;
                    let j = (trng.next_u64() as usize) % n;
                    if i == j {
                        continue;
                    }
                    let a = pts_ref[i];
                    let b = pts_ref[j];
                    let dt = b[0] - a[0];
                    let dx = b[1] - a[1];
                    let dy = b[2] - a[2];
                    let dz = b[3] - a[3];
                    let s2 = dt * dt - (dx * dx + dy * dy + dz * dz);

                    let ab = pts_b_ref[i];
                    let bb = pts_b_ref[j];
                    let dtb = bb[0] - ab[0];
                    let dxb = bb[1] - ab[1];
                    let dyb = bb[2] - ab[2];
                    let dzb = bb[3] - ab[3];
                    let s2b = dtb * dtb - (dxb * dxb + dyb * dyb + dzb * dzb);

                    m_drift = m_drift.max((s2b - s2).abs());
                    let rel_u = dt > 0.0 && s2 > 0.0;
                    let rel_b = dtb > 0.0 && s2b > 0.0;
                    if rel_u {
                        c_u += 1;
                    }
                    if rel_b {
                        c_b += 1;
                    }
                    if rel_u != rel_b {
                        f_cnt += 1;
                    }
                    checked += 1;
                }
                (c_u, c_b, f_cnt, m_drift, checked)
            }));
        }
        let mut tot_cu = 0usize;
        let mut tot_cb = 0usize;
        let mut tot_flips = 0usize;
        let mut tot_drift = 0.0_f64;
        let mut tot_chk = 0usize;
        for h in handles {
            let (cu, cb, fl, dr, ch_n) = h.join().unwrap();
            tot_cu += cu;
            tot_cb += cb;
            tot_flips += fl;
            tot_drift = tot_drift.max(dr);
            tot_chk += ch_n;
        }
        (tot_cu, tot_cb, tot_flips, tot_drift, tot_chk)
    });

    // 2. Boosted vs unboosted diamond counts (disjoint symmetric difference), equal-volume octant+time
    // chi-squared, and radial KS test
    let chi2_bins = if cfg.mode == RunMode::Full { 16usize } else { 8usize };
    let mut boosted_bin_counts = vec![0usize; chi2_bins];
    let mut n_unb = 0usize;
    let mut n_only_unb = 0usize;
    let mut n_only_bst = 0usize;
    let mut boosted_r_vals = Vec::new();

    for idx in 0..n {
        let p = pts[idx];
        let r = (p[1] * p[1] + p[2] * p[2] + p[3] * p[3]).sqrt();
        let in_unb = p[0].abs() + r <= 1.0;

        let pb = pts_boost[idx];
        let rb = (pb[1] * pb[1] + pb[2] * pb[2] + pb[3] * pb[3]).sqrt();
        let in_bst = pb[0].abs() + rb <= 1.0;

        if in_unb {
            n_unb += 1;
        }
        if in_bst {
            // Radial normalized coordinate u = |t'| + r' in [0, 1] has exact invariant CDF F(u) = u^4
            boosted_r_vals.push(pb[0].abs() + rb);
            let oct = (if pb[1] >= 0.0 { 1 } else { 0 })
                | (if pb[2] >= 0.0 { 2 } else { 0 })
                | (if pb[3] >= 0.0 { 4 } else { 0 });
            let bin = if chi2_bins == 16 {
                oct | (if pb[0] >= 0.0 { 8 } else { 0 })
            } else {
                oct
            };
            boosted_bin_counts[bin] += 1;
        }
        if in_bst && !in_unb {
            n_only_bst += 1;
        } else if in_unb && !in_bst {
            n_only_unb += 1;
        }
    }

    let n_bst = boosted_r_vals.len();
    // Exact disjoint symmetric-difference Poisson z-score:
    // n_bst - n_unb = n_only_bst - n_only_unb, with independent variance Var = n_only_bst + n_only_unb.
    let count_z = ((n_only_bst as f64) - (n_only_unb as f64)).abs()
        / ((n_only_bst + n_only_unb).max(1) as f64).sqrt();
    let z_vs_expected = ((n_bst as f64) - expected_diamond) / expected_diamond.max(1.0).sqrt();

    let mean_bin = (n_bst as f64) / (chi2_bins as f64);
    let mut chi2_stat = 0.0;
    for &c in &boosted_bin_counts {
        let diff = (c as f64) - mean_bin;
        chi2_stat += (diff * diff) / mean_bin.max(1e-9);
    }
    let chi2_p = chi2_survival_p_value(chi2_stat, chi2_bins - 1);

    // Exact one-sample KS test of the v = 0.85c-boosted causal diamond radial distribution
    // against the exact Lorentz-invariant 4D diamond CDF F(u) = u^4 (independent of the overlapping
    // unboosted diamond sample).
    boosted_r_vals.sort_by(|a, b| a.total_cmp(b));
    let mut ks_d = 0.0_f64;
    let fn_bst = n_bst.max(1) as f64;
    for (i, &u) in boosted_r_vals.iter().enumerate() {
        let cdf = u * u * u * u;
        let d_hi = (((i + 1) as f64) / fn_bst - cdf).abs();
        let d_lo = ((i as f64) / fn_bst - cdf).abs();
        ks_d = ks_d.max(d_hi).max(d_lo);
    }
    let ks_p = ks_one_sample_p_value(ks_d, n_bst.max(1));

    SprinklingSummary {
        n_points: n,
        boost_v: v,
        boost_det_err: det_err,
        pairs_checked,
        causal_pairs_unboosted: causal_unb,
        causal_pairs_boosted: causal_bst,
        causal_relation_flips: flips,
        max_interval_drift: max_int_drift,
        unboosted_diamond_count: n_unb,
        boosted_diamond_count: n_bst,
        n_only_unboosted: n_only_unb,
        n_only_boosted: n_only_bst,
        expected_diamond_count: expected_diamond,
        count_z_score: count_z,
        z_vs_expected,
        chi2_bins,
        chi2_stat,
        chi2_p_value: chi2_p,
        ks_stat: ks_d,
        ks_p_value: ks_p,
    }
}

fn serialize_json(
    cfg: &Config,
    elapsed_ms: f64,
    disp: &DispersionSummary,
    clocks: &[MovingClockRow],
    poincare: &PoincareCommutatorSummary,
    sprinkle: &SprinklingSummary,
) -> String {
    let mut s = String::with_capacity(8192);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str(&format!("  \"grid_l\": {},\n", cfg.grid_l));
    s.push_str(&format!("  \"steps\": {},\n", cfg.steps));
    s.push_str(&format!(
        "  \"sprinkling_points\": {},\n",
        cfg.sprinkling_points
    ));
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));

    s.push_str("  \"dispersion\": {\n");
    s.push_str(&format!(
        "    \"sym_d4_omega_err_slope\": {},\n",
        fmt_f64(disp.sym_d4_omega_err_slope)
    ));
    s.push_str(&format!(
        "    \"d4_unimp_omega_err_slope\": {},\n",
        fmt_f64(disp.d4_unimp_omega_err_slope)
    ));
    s.push_str(&format!(
        "    \"z4_omega_err_slope\": {},\n",
        fmt_f64(disp.z4_omega_err_slope)
    ));
    s.push_str(&format!(
        "    \"sym_d4_aniso_slope\": {},\n",
        fmt_f64(disp.sym_d4_aniso_slope)
    ));
    s.push_str(&format!(
        "    \"d4_unimp_aniso_slope\": {},\n",
        fmt_f64(disp.d4_unimp_aniso_slope)
    ));
    s.push_str(&format!(
        "    \"z4_aniso_slope\": {},\n",
        fmt_f64(disp.z4_aniso_slope)
    ));
    s.push_str(&format!(
        "    \"sym_d4_k4_cancellation_residual\": {},\n",
        fmt_f64(disp.sym_d4_k4_cancellation_residual)
    ));
    s.push_str(&format!(
        "    \"sym_d4_pos_identity_max_diff\": {},\n",
        fmt_f64(disp.sym_d4_pos_identity_max_diff)
    ));
    s.push_str(&format!(
        "    \"stencil_fft_equivalence_err\": {},\n",
        fmt_f64(disp.stencil_fft_equivalence_err)
    ));
    s.push_str(&format!(
        "    \"sym_d4_c6_100\": {},\n",
        fmt_f64(disp.sym_d4_c6_100)
    ));
    s.push_str(&format!(
        "    \"sym_d4_c6_110\": {},\n",
        fmt_f64(disp.sym_d4_c6_110)
    ));
    s.push_str(&format!(
        "    \"sym_d4_c6_111\": {}\n",
        fmt_f64(disp.sym_d4_c6_111)
    ));
    s.push_str("  },\n");

    s.push_str("  \"moving_clocks\": [\n");
    for (idx, row) in clocks.iter().enumerate() {
        s.push_str("    {\n");
        s.push_str(&format!("      \"dir\": \"{}\",\n", row.dir_label));
        s.push_str(&format!("      \"v_target\": {},\n", fmt_f64(row.v_target)));
        s.push_str(&format!("      \"v_live\": {},\n", fmt_f64(row.v_live)));
        s.push_str(&format!(
            "      \"v_live_err\": {},\n",
            fmt_f64(row.v_live_err)
        ));
        s.push_str(&format!(
            "      \"gamma_exact\": {},\n",
            fmt_f64(row.gamma_exact)
        ));
        s.push_str(&format!(
            "      \"time_dilation_ratio\": {},\n",
            fmt_f64(row.t_dil_ratio)
        ));
        s.push_str(&format!(
            "      \"time_dilation_rel_err\": {},\n",
            fmt_f64(row.t_dil_rel_err)
        ));
        s.push_str(&format!(
            "      \"carrier_dispersion_time_dilation_ratio\": {},\n",
            fmt_f64(row.carrier_disp_t_dil_ratio)
        ));
        s.push_str(&format!(
            "      \"carrier_dispersion_time_dilation_rel_err\": {},\n",
            fmt_f64(row.carrier_disp_t_dil_rel_err)
        ));
        s.push_str(&format!(
            "      \"length_contraction_ratio\": {},\n",
            fmt_f64(row.len_contract_ratio)
        ));
        s.push_str(&format!(
            "      \"length_contraction_rel_err\": {},\n",
            fmt_f64(row.len_contract_rel_err)
        ));
        s.push_str(&format!(
            "      \"momentum_contraction_ratio\": {},\n",
            fmt_f64(row.mom_contract_ratio)
        ));
        s.push_str(&format!(
            "      \"momentum_contraction_rel_err\": {},\n",
            fmt_f64(row.mom_contract_rel_err)
        ));
        s.push_str(&format!(
            "      \"doppler_approach_meas\": {},\n",
            fmt_f64(row.doppler_approach_meas)
        ));
        s.push_str(&format!(
            "      \"doppler_approach_exact\": {},\n",
            fmt_f64(row.doppler_approach_exact)
        ));
        s.push_str(&format!(
            "      \"doppler_approach_rel_err\": {},\n",
            fmt_f64(row.doppler_approach_rel_err)
        ));
        s.push_str(&format!(
            "      \"doppler_recede_meas\": {},\n",
            fmt_f64(row.doppler_recede_meas)
        ));
        s.push_str(&format!(
            "      \"doppler_recede_exact\": {},\n",
            fmt_f64(row.doppler_recede_exact)
        ));
        s.push_str(&format!(
            "      \"doppler_recede_rel_err\": {},\n",
            fmt_f64(row.doppler_recede_rel_err)
        ));
        s.push_str(&format!(
            "      \"lab_omega_ratio\": {},\n",
            fmt_f64(row.lab_omega_ratio)
        ));
        s.push_str(&format!(
            "      \"lab_omega_rel_err\": {},\n",
            fmt_f64(row.lab_omega_rel_err)
        ));
        s.push_str(&format!(
            "      \"energy_rel_drift\": {},\n",
            fmt_f64(row.energy_rel_drift)
        ));
        s.push_str(&format!(
            "      \"noether_charge_rel_drift\": {},\n",
            fmt_f64(row.noether_charge_rel_drift)
        ));
        s.push_str(&format!(
            "      \"nyquist_boundary_power_ratio\": {}\n",
            fmt_f64(row.nyquist_boundary_power_ratio)
        ));
        if idx + 1 < clocks.len() {
            s.push_str("    },\n");
        } else {
            s.push_str("    }\n");
        }
    }
    s.push_str("  ],\n");

    s.push_str("  \"poincare_commutator\": {\n");
    s.push_str(&format!(
        "    \"sym_d4_commutator_slope\": {},\n",
        fmt_f64(poincare.sym_d4_commutator_slope)
    ));
    s.push_str(&format!(
        "    \"d4_unimp_commutator_slope\": {},\n",
        fmt_f64(poincare.d4_unimp_commutator_slope)
    ));
    s.push_str(&format!(
        "    \"z4_commutator_slope\": {},\n",
        fmt_f64(poincare.z4_commutator_slope)
    ));
    s.push_str(&format!(
        "    \"sym_d4_comm_at_ka_0p04\": {},\n",
        fmt_f64(poincare.sym_d4_comm_at_ka_0p04)
    ));
    s.push_str(&format!(
        "    \"z4_comm_at_ka_0p04\": {},\n",
        fmt_f64(poincare.z4_comm_at_ka_0p04)
    ));
    s.push_str(&format!(
        "    \"suppression_at_ka_0p04\": {},\n",
        fmt_f64(poincare.suppression_at_ka_0p04)
    ));
    s.push_str(&format!(
        "    \"so31_matrix_closure_max_err\": {}\n",
        fmt_f64(poincare.so31_matrix_closure_max_err)
    ));
    s.push_str("  },\n");

    s.push_str("  \"causal_sprinkling\": {\n");
    s.push_str(&format!("    \"n_points\": {},\n", sprinkle.n_points));
    s.push_str(&format!("    \"boost_v\": {},\n", fmt_f64(sprinkle.boost_v)));
    s.push_str(&format!(
        "    \"boost_det_err\": {},\n",
        fmt_f64(sprinkle.boost_det_err)
    ));
    s.push_str(&format!(
        "    \"pairs_checked\": {},\n",
        sprinkle.pairs_checked
    ));
    s.push_str(&format!(
        "    \"causal_pairs_unboosted\": {},\n",
        sprinkle.causal_pairs_unboosted
    ));
    s.push_str(&format!(
        "    \"causal_pairs_boosted\": {},\n",
        sprinkle.causal_pairs_boosted
    ));
    s.push_str(&format!(
        "    \"causal_relation_flips\": {},\n",
        sprinkle.causal_relation_flips
    ));
    s.push_str(&format!(
        "    \"max_interval_drift\": {},\n",
        fmt_f64(sprinkle.max_interval_drift)
    ));
    s.push_str(&format!(
        "    \"unboosted_diamond_count\": {},\n",
        sprinkle.unboosted_diamond_count
    ));
    s.push_str(&format!(
        "    \"boosted_diamond_count\": {},\n",
        sprinkle.boosted_diamond_count
    ));
    s.push_str(&format!(
        "    \"n_only_unboosted\": {},\n",
        sprinkle.n_only_unboosted
    ));
    s.push_str(&format!(
        "    \"n_only_boosted\": {},\n",
        sprinkle.n_only_boosted
    ));
    s.push_str(&format!(
        "    \"expected_diamond_count\": {},\n",
        fmt_f64(sprinkle.expected_diamond_count)
    ));
    s.push_str(&format!(
        "    \"count_z_score\": {},\n",
        fmt_f64(sprinkle.count_z_score)
    ));
    s.push_str(&format!(
        "    \"z_vs_expected\": {},\n",
        fmt_f64(sprinkle.z_vs_expected)
    ));
    s.push_str(&format!("    \"chi2_bins\": {},\n", sprinkle.chi2_bins));
    s.push_str(&format!(
        "    \"chi2_stat\": {},\n",
        fmt_f64(sprinkle.chi2_stat)
    ));
    s.push_str(&format!(
        "    \"chi2_p_value\": {},\n",
        fmt_f64(sprinkle.chi2_p_value)
    ));
    s.push_str(&format!("    \"ks_stat\": {},\n", fmt_f64(sprinkle.ks_stat)));
    s.push_str(&format!(
        "    \"ks_p_value\": {}\n",
        fmt_f64(sprinkle.ks_p_value)
    ));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_args();
    let roots = build_d4_spatial_roots();

    let disp = run_dispersion_benchmark(&cfg, &roots);
    let clocks = run_moving_clocks_benchmark(&cfg, &roots);
    let poincare = run_poincare_commutator_benchmark(&roots);
    let sprinkle = run_poisson_sprinkling_benchmark(&cfg);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(&cfg, elapsed_ms, &disp, &clocks, &poincare, &sprinkle);

    if let Some(ref path) = cfg.out_path {
        fs::write(path, &json).unwrap_or_else(|e| {
            eprintln!("error: failed to write output JSON to '{path}': {e}");
            process::exit(1);
        });
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn d4_spatial_roots_and_zero_mode_symbols() {
        let roots = build_d4_spatial_roots();
        assert_eq!(roots.len(), 24);
        assert!(d4_laplacian_symbol([0.0, 0.0, 0.0]).abs() < 1e-15);
        assert!(sym_d4_laplacian_symbol([0.0, 0.0, 0.0]).abs() < 1e-15);
        assert!(z4_laplacian_symbol([0.0, 0.0, 0.0]).abs() < 1e-15);
    }

    #[test]
    fn symanzik_d4_stencil_matches_fft_to_machine_precision() {
        let err = verify_stencil_fft_equivalence(8, 1);
        assert!(err < 1e-12, "stencil vs FFT discrepancy: {}", err);
    }
}
