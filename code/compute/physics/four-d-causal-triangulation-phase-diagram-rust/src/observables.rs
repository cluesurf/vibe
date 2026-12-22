//! Physical observables, autocorrelation-corrected blocked jackknife statistics,
//! phase classification, matrix-free dual-graph heat diffusion spectral dimension `d_s(sigma)`,
//! emergent `S^4` volume profile fitting, and fluctuation covariance diagonalization.

use crate::seed::FlatD4Torus;
use crate::triangulation::Triangulation4D;
use base::rng::DetRng;
use nalgebra::{DMatrix, DVector, SymmetricEigen};
use serde::Serialize;
use std::f64::consts::PI;

/// Snapshot of the four standard 4D CDT order parameters plus slice concentration.
#[derive(Clone, Copy, Debug, Default, Serialize)]
pub struct OrderSample {
    pub n0: usize,
    pub n41: usize,
    pub n32: usize,
    pub n4: usize,
    /// `O_1 = N_0 / N_4` (vertex density).
    pub o1: f64,
    /// `O_2 = N_32 / N_41` (causal slab simplex ratio).
    pub o2: f64,
    /// `O_3 = sum_t (N_3(t+1) - N_3(t))^2 / N_4^2` (temporal volume-gradient squared).
    pub o3: f64,
    /// `O_4 = max_v deg_4(v) / N_4` (singular-vertex coordination fraction).
    pub o4: f64,
    /// `max_t N_3(t) / N_3^{SL}` (peak single-slice volume fraction).
    pub max_slice_frac: f64,
}

impl OrderSample {
    pub fn measure(tri: &Triangulation4D) -> Self {
        let n0 = tri.n0();
        let n41 = tri.n41();
        let n32 = tri.n32();
        let n4 = tri.n4();
        let n4_f = n4 as f64;
        let o1 = (n0 as f64) / n4_f;
        let o2 = (n32 as f64) / (n41.max(1) as f64);

        let t_len = tri.t_slices;
        let mut diff_sq = 0.0;
        let mut max_n3 = 0usize;
        let mut total_n3 = 0usize;
        for t in 0..t_len {
            let cur = tri.slice_n3[t];
            let nxt = tri.slice_n3[(t + 1) % t_len];
            let d = (nxt as f64) - (cur as f64);
            diff_sq += d * d;
            if cur > max_n3 {
                max_n3 = cur;
            }
            total_n3 += cur;
        }
        let o3 = diff_sq / (n4_f * n4_f);
        let max_slice_frac = (max_n3 as f64) / (total_n3.max(1) as f64);

        let mut max_vdeg = 0u32;
        for &v in &tri.active_verts {
            let deg = tri.vert_s4_deg[v as usize];
            if deg > max_vdeg {
                max_vdeg = deg;
            }
        }
        let o4 = (max_vdeg as f64) / n4_f;

        Self {
            n0,
            n41,
            n32,
            n4,
            o1,
            o2,
            o3,
            o4,
            max_slice_frac,
        }
    }
}

/// Mean with autocorrelation-corrected blocked jackknife standard error.
#[derive(Clone, Copy, Debug, Default, Serialize)]
pub struct Estimate {
    pub mean: f64,
    pub se: f64,
    pub tau_int: f64,
}

/// Computes integrated autocorrelation time `tau_int = 0.5 + sum_{t=1}^W rho(t)`
/// with automatic window truncation (`t >= 6 * tau_int` or `rho(t) <= 0`).
pub fn integrated_autocorrelation_time(series: &[f64]) -> f64 {
    let n = series.len();
    if n < 8 {
        return 0.5;
    }
    let mean = series.iter().sum::<f64>() / (n as f64);
    let c0: f64 = series.iter().map(|&x| (x - mean).powi(2)).sum::<f64>() / (n as f64);
    if c0 <= 1e-30 {
        return 0.5;
    }
    let max_lag = (n / 3).min(200);
    let mut tau = 0.5;
    for lag in 1..=max_lag {
        let mut sum = 0.0;
        let count = n - lag;
        for i in 0..count {
            sum += (series[i] - mean) * (series[i + lag] - mean);
        }
        let rho = (sum / (count as f64)) / c0;
        if rho <= 0.0 {
            break;
        }
        tau += rho;
        if (lag as f64) >= 6.0 * tau {
            break;
        }
    }
    tau.max(0.5)
}

/// Computes blocked jackknife mean, SE, and `tau_int`.
pub fn blocked_jackknife_mean(series: &[f64], target_blocks: usize) -> Estimate {
    let n = series.len();
    if n == 0 {
        return Estimate::default();
    }
    let tau_int = integrated_autocorrelation_time(series);
    let min_block_len = (2.0 * tau_int).ceil().max(1.0) as usize;
    let max_blocks = (n / min_block_len).max(2);
    let n_blocks = target_blocks.min(max_blocks).min(n).max(2);
    let block_len = n / n_blocks;
    let used = block_len * n_blocks;
    let slice = &series[n - used..];

    let mut block_sums = vec![0.0; n_blocks];
    let mut total_sum = 0.0;
    for b in 0..n_blocks {
        let s: f64 = slice[b * block_len..(b + 1) * block_len].iter().sum();
        block_sums[b] = s;
        total_sum += s;
    }
    let full_mean = total_sum / (used as f64);
    let denom = ((n_blocks - 1) * block_len) as f64;
    let mut jk = vec![0.0; n_blocks];
    for b in 0..n_blocks {
        jk[b] = (total_sum - block_sums[b]) / denom;
    }
    let jk_mean = jk.iter().sum::<f64>() / (n_blocks as f64);
    let var = jk.iter().map(|&v| (v - jk_mean).powi(2)).sum::<f64>()
        * ((n_blocks - 1) as f64 / (n_blocks as f64));
    Estimate {
        mean: full_mean,
        se: var.sqrt(),
        tau_int,
    }
}

/// Susceptibility `chi = volume * (<O^2> - <O>^2)` and Challa-Landau-Binder cumulant
/// `B_4 = 1 - <O^4> / (3 <O^2>^2)` with blocked jackknife SEs.
#[derive(Clone, Copy, Debug, Default, Serialize)]
pub struct FluctuationStats {
    pub mean: f64,
    pub mean_se: f64,
    pub susceptibility: f64,
    pub susceptibility_se: f64,
    pub binder_b4: f64,
    pub binder_b4_se: f64,
    pub tau_int: f64,
}

#[inline]
pub fn raw_binder_b4(samples: &[f64]) -> f64 {
    let n = samples.len() as f64;
    if n == 0.0 {
        return 0.0;
    }
    let m2 = samples.iter().map(|&x| x * x).sum::<f64>() / n;
    let m4 = samples.iter().map(|&x| x * x * x * x).sum::<f64>() / n;
    if m2 <= 1e-30 {
        return 2.0 / 3.0;
    }
    1.0 - m4 / (3.0 * m2 * m2)
}

pub fn blocked_fluctuation_stats(
    series: &[f64],
    volume: f64,
    target_blocks: usize,
) -> FluctuationStats {
    let n = series.len();
    if n < 4 {
        return FluctuationStats::default();
    }
    let tau_int = integrated_autocorrelation_time(series);
    let min_block_len = (2.0 * tau_int).ceil().max(1.0) as usize;
    let max_blocks = (n / min_block_len).max(2);
    let n_blocks = target_blocks.min(max_blocks).min(n).max(2);
    let block_len = n / n_blocks;
    let used = block_len * n_blocks;
    let slice = &series[n - used..];

    let mut b1 = vec![0.0; n_blocks];
    let mut b2 = vec![0.0; n_blocks];
    let mut b4 = vec![0.0; n_blocks];
    let (mut t1, mut t2, mut t4) = (0.0, 0.0, 0.0);

    for b in 0..n_blocks {
        let mut s1 = 0.0;
        let mut s2 = 0.0;
        let mut s4 = 0.0;
        for &x in &slice[b * block_len..(b + 1) * block_len] {
            let x2 = x * x;
            s1 += x;
            s2 += x2;
            s4 += x2 * x2;
        }
        b1[b] = s1;
        b2[b] = s2;
        b4[b] = s4;
        t1 += s1;
        t2 += s2;
        t4 += s4;
    }

    let nf = used as f64;
    let full_m1 = t1 / nf;
    let full_m2 = t2 / nf;
    let full_m4 = t4 / nf;
    let full_chi = volume * (full_m2 - full_m1 * full_m1).max(0.0);
    let full_b4 = if full_m2 > 1e-30 {
        1.0 - full_m4 / (3.0 * full_m2 * full_m2)
    } else {
        2.0 / 3.0
    };

    let denom = ((n_blocks - 1) * block_len) as f64;
    let mut jk_m1 = vec![0.0; n_blocks];
    let mut jk_chi = vec![0.0; n_blocks];
    let mut jk_b4 = vec![0.0; n_blocks];
    for b in 0..n_blocks {
        let m1 = (t1 - b1[b]) / denom;
        let m2 = (t2 - b2[b]) / denom;
        let m4 = (t4 - b4[b]) / denom;
        jk_m1[b] = m1;
        jk_chi[b] = volume * (m2 - m1 * m1).max(0.0);
        jk_b4[b] = if m2 > 1e-30 {
            1.0 - m4 / (3.0 * m2 * m2)
        } else {
            2.0 / 3.0
        };
    }

    let jk_se = |vals: &[f64]| -> f64 {
        let k = vals.len() as f64;
        let mu = vals.iter().sum::<f64>() / k;
        let ss: f64 = vals.iter().map(|&v| (v - mu).powi(2)).sum();
        (ss * (k - 1.0) / k).sqrt()
    };

    FluctuationStats {
        mean: full_m1,
        mean_se: jk_se(&jk_m1),
        susceptibility: full_chi,
        susceptibility_se: jk_se(&jk_chi),
        binder_b4: full_b4,
        binder_b4_se: jk_se(&jk_b4),
        tau_int,
    }
}

/// Ordinary linear regression `y = intercept + slope * x` with leave-one-out jackknife SE
/// and analytical OLS standard error.
#[derive(Clone, Copy, Debug, Default, Serialize)]
pub struct LinearFit {
    pub slope: f64,
    pub slope_se: f64,
    pub intercept: f64,
    pub r_squared: f64,
}

pub fn linear_fit_with_se(xs: &[f64], ys: &[f64]) -> LinearFit {
    let n = xs.len();
    assert_eq!(n, ys.len());
    if n < 2 {
        return LinearFit::default();
    }
    let nf = n as f64;
    let mx = xs.iter().sum::<f64>() / nf;
    let my = ys.iter().sum::<f64>() / nf;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut syy = 0.0;
    for i in 0..n {
        let dx = xs[i] - mx;
        let dy = ys[i] - my;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    }
    if sxx <= 1e-30 {
        return LinearFit::default();
    }
    let slope = sxy / sxx;
    let intercept = my - slope * mx;
    let mut rss = 0.0;
    for i in 0..n {
        let res = ys[i] - (intercept + slope * xs[i]);
        rss += res * res;
    }
    let r_squared = if syy > 1e-30 {
        (1.0 - rss / syy).clamp(0.0, 1.0)
    } else {
        1.0
    };
    let ols_se = if n > 2 {
        ((rss / ((n - 2) as f64)) / sxx).sqrt()
    } else {
        0.0
    };
    // Also compute leave-one-out jackknife SE when n >= 3 and take conservative max.
    let slope_se = if n >= 3 {
        let mut jk_slopes = Vec::with_capacity(n);
        for drop in 0..n {
            let mut sx = 0.0;
            let mut sy = 0.0;
            for i in 0..n {
                if i != drop {
                    sx += xs[i];
                    sy += ys[i];
                }
            }
            let k = (n - 1) as f64;
            let xbar = sx / k;
            let ybar = sy / k;
            let (mut dxx, mut dxy) = (0.0, 0.0);
            for i in 0..n {
                if i != drop {
                    let dx = xs[i] - xbar;
                    let dy = ys[i] - ybar;
                    dxx += dx * dx;
                    dxy += dx * dy;
                }
            }
            if dxx > 1e-30 {
                jk_slopes.push(dxy / dxx);
            }
        }
        if jk_slopes.len() == n {
            let jmu = jk_slopes.iter().sum::<f64>() / nf;
            let jss: f64 = jk_slopes.iter().map(|&v| (v - jmu).powi(2)).sum();
            let jse = (jss * (nf - 1.0) / nf).sqrt();
            ols_se.max(jse)
        } else {
            ols_se
        }
    } else {
        ols_se
    };

    LinearFit {
        slope,
        slope_se,
        intercept,
        r_squared,
    }
}

/// Classifies a 4D CDT point into one of the four canonical phases (`A`, `B`, `C`, `C_b`)
/// using its measured order parameters `(O_1, O_2, O_3, O_4, max_slice_frac)` calibrated to
/// strictly simplicial `S^3 x S^1` triangulations.
pub fn classify_cdt_phase(
    o1: f64,
    o2: f64,
    o3: f64,
    o4: f64,
    max_slice_frac: f64,
    t_slices: usize,
) -> &'static str {
    let uniform_slice = 1.0 / (t_slices.max(1) as f64);
    // Phase B (crumpled): single-slice collapse with macroscopic hub vertex and collapsed slabs.
    if max_slice_frac > (0.55_f64).max(3.5 * uniform_slice) && o4 > 0.22 && o2 < 0.50 {
        return "B";
    }
    // Phase A (branched polymer): high vertex density near simplicial ceiling + tiny slab ratio.
    if o1 > 0.130 && o2 < 0.38 {
        return "A";
    }
    // Phase C_b (bifurcation): extended slab content with macroscopic singular-vertex condensation
    // or pronounced multi-slice droplet localization without single-slice collapse.
    if o4 > 0.095 || (max_slice_frac > (0.25_f64).max(2.2 * uniform_slice) && o2 >= 0.45) || (o3 > 0.003 && o2 >= 0.50) {
        return "C_b";
    }
    // Phase C (de Sitter): extended, homogeneous (low O_4), smooth spatial volume evolution.
    "C"
}

/// Matrix-free batched lazy heat diffusion on the 5-regular dual graph of a 4D triangulation.
/// Uses the strictly positive-semidefinite lazy kernel `alpha = 0.5` (`M = 0.5 I + 0.5 A / 5`,
/// all eigenvalues in `[0, 1]`) so `P(sigma)` is completely monotone with zero even-odd parity
/// oscillations while leaving the continuum log-derivative `d_s(sigma) = -2 d ln P / d ln sigma`
/// invariant. Returns `P(sigma)` for `sigma = 0..=sigma_max`.
pub fn dual_graph_return_probability(
    tri: &Triangulation4D,
    sigma_max: usize,
    num_origins: usize,
    rng: &mut DetRng,
) -> Vec<f64> {
    // Pack alive 4-simplices into a dense 0..n4 adjacency table for cache-friendly diffusion.
    let n4 = tri.n4();
    let mut id_to_dense = vec![u32::MAX; tri.simplices.len()];
    let mut dense_to_id = Vec::with_capacity(n4);
    for &sid in tri
        .pool_41
        .iter()
        .chain(tri.pool_14.iter())
        .chain(tri.pool_32.iter())
        .chain(tri.pool_23.iter())
    {
        id_to_dense[sid as usize] = dense_to_id.len() as u32;
        dense_to_id.push(sid);
    }

    let mut adj = vec![[0usize; 5]; n4];
    for (d_idx, &sid) in dense_to_id.iter().enumerate() {
        let nbrs = &tri.simplices[sid as usize].nbrs;
        for k in 0..5 {
            adj[d_idx][k] = id_to_dense[nbrs[k] as usize] as usize;
        }
    }

    let mut origins = Vec::with_capacity(num_origins);
    for _ in 0..num_origins {
        origins.push(rng.gen_range_usize(n4));
    }

    const ALPHA: f64 = 0.5;
    const STAY: f64 = 1.0 - ALPHA;
    const STEP: f64 = ALPHA / 5.0;

    let mut ret_sum = vec![0.0; sigma_max + 1];
    ret_sum[0] = num_origins as f64;

    // Process origins in SIMD-friendly batches of 8.
    let mut cur = vec![[0.0f64; 8]; n4];
    let mut nxt = vec![[0.0f64; 8]; n4];

    for chunk in origins.chunks(8) {
        let b_len = chunk.len();
        for row in cur.iter_mut() {
            *row = [0.0; 8];
        }
        for (lane, &orig) in chunk.iter().enumerate() {
            cur[orig][lane] = 1.0;
        }
        for sigma in 1..=sigma_max {
            for i in 0..n4 {
                let nb = adj[i];
                let mut acc = [0.0f64; 8];
                let c0 = cur[i];
                let n0 = cur[nb[0]];
                let n1 = cur[nb[1]];
                let n2 = cur[nb[2]];
                let n3 = cur[nb[3]];
                let n4v = cur[nb[4]];
                for lane in 0..8 {
                    acc[lane] = STAY * c0[lane]
                        + STEP * (n0[lane] + n1[lane] + n2[lane] + n3[lane] + n4v[lane]);
                }
                nxt[i] = acc;
            }
            std::mem::swap(&mut cur, &mut nxt);
            for (lane, &orig) in chunk.iter().enumerate().take(b_len) {
                ret_sum[sigma] += cur[orig][lane];
            }
        }
    }

    let inv_m = 1.0 / (num_origins as f64);
    for p in &mut ret_sum {
        *p *= inv_m;
    }
    ret_sum
}

/// Exact return probability `P(sigma)` on the vertex-transitive static flat `D_4` 4-torus
/// using the exact same strictly positive-semidefinite `alpha = 0.5` lazy diffusion kernel.
pub fn flat_d4_return_probability(torus: &FlatD4Torus, sigma_max: usize) -> Vec<f64> {
    let n = torus.num_sites;
    const ALPHA: f64 = 0.5;
    const STAY: f64 = 1.0 - ALPHA;
    const STEP: f64 = ALPHA / 24.0;

    let mut cur = vec![0.0f64; n];
    let mut nxt = vec![0.0f64; n];
    cur[0] = 1.0;
    let mut ret = vec![0.0f64; sigma_max + 1];
    ret[0] = 1.0;

    for sigma in 1..=sigma_max {
        for i in 0..n {
            let mut s = 0.0;
            for &nb in &torus.neighbors[i] {
                s += cur[nb as usize];
            }
            nxt[i] = STAY * cur[i] + STEP * s;
        }
        std::mem::swap(&mut cur, &mut nxt);
        ret[sigma] = cur[0];
    }
    ret
}

/// Computes `d_s(sigma) = -2 * (ln P(sigma+1) - ln P(sigma-1)) / (ln(sigma+1) - ln(sigma-1))`
/// from a return probability curve `P(0..=sigma_max)`.
pub fn spectral_dimension_from_p(p: &[f64]) -> Vec<(usize, f64)> {
    let mut out = Vec::with_capacity(p.len().saturating_sub(2));
    for sigma in 2..(p.len() - 1) {
        let pm = p[sigma - 1];
        let pp = p[sigma + 1];
        if pm > 0.0 && pp > 0.0 {
            let num = -2.0 * (pp.ln() - pm.ln());
            let den = ((sigma + 1) as f64).ln() - ((sigma - 1) as f64).ln();
            out.push((sigma, num / den));
        }
    }
    out
}

/// Summary of a spectral dimension measurement across an ensemble of thermalized configurations.
#[derive(Clone, Debug, Serialize)]
pub struct SpectralDimensionSummary {
    pub label: String,
    pub num_configs: usize,
    pub origins_per_config: usize,
    pub sigma_max: usize,
    pub ds_uv_mean: f64,
    pub ds_uv_se: f64,
    pub ds_ir_mean: f64,
    pub ds_ir_se: f64,
    pub ds_peak: f64,
    pub sigma_at_peak: usize,
    pub fit_a: f64,
    pub fit_b: f64,
    pub fit_c: f64,
    pub fit_rms_residual: f64,
    pub curve_sampled: Vec<SpectralPoint>,
}

#[derive(Clone, Copy, Debug, Serialize)]
pub struct SpectralPoint {
    pub sigma: usize,
    pub p_return: f64,
    pub ds: f64,
    pub ds_se: f64,
}

/// Fits `d_s(sigma) = a - b / (c + sigma)` deterministically by exact closed-form `(a, b)`
/// least squares over a dense grid + golden-section refinement in `c in [0.1, 200.0]`.
pub fn fit_spectral_flow_curve(sigmas: &[usize], ds_vals: &[f64]) -> (f64, f64, f64, f64) {
    let n = sigmas.len();
    if n < 3 {
        return (0.0, 0.0, 1.0, 0.0);
    }
    let solve_ab = |c: f64| -> (f64, f64, f64) {
        let mut s00 = n as f64;
        let mut s01 = 0.0;
        let mut s11 = 0.0;
        let mut y0 = 0.0;
        let mut y1 = 0.0;
        for i in 0..n {
            let x = -1.0 / (c + (sigmas[i] as f64));
            let y = ds_vals[i];
            s01 += x;
            s11 += x * x;
            y0 += y;
            y1 += x * y;
        }
        let det = s00 * s11 - s01 * s01;
        if det.abs() < 1e-18 {
            s00 = s00.max(1.0);
            let a = y0 / s00;
            let rss: f64 = ds_vals.iter().map(|&y| (y - a).powi(2)).sum();
            return (a, 0.0, rss);
        }
        let a = (s11 * y0 - s01 * y1) / det;
        let b = (s00 * y1 - s01 * y0) / det;
        let mut rss = 0.0;
        for i in 0..n {
            let pred = a - b / (c + (sigmas[i] as f64));
            rss += (ds_vals[i] - pred).powi(2);
        }
        (a, b, rss)
    };

    // Coarse logarithmic scan over c in [0.5, 80.0].
    let mut best_c = 5.0;
    let mut best_rss = f64::INFINITY;
    let grid_n = 200usize;
    let log_lo = 0.5_f64.ln();
    let log_hi = 80.0_f64.ln();
    for k in 0..=grid_n {
        let frac = (k as f64) / (grid_n as f64);
        let c = (log_lo + frac * (log_hi - log_lo)).exp();
        let (_, _, rss) = solve_ab(c);
        if rss < best_rss {
            best_rss = rss;
            best_c = c;
        }
    }

    // Golden-section refinement around best_c.
    let mut lo = (best_c * 0.7).max(0.4);
    let mut hi = (best_c * 1.4).min(90.0);
    let phi = 0.5 * (5.0_f64.sqrt() - 1.0);
    for _ in 0..48 {
        let c1 = hi - phi * (hi - lo);
        let c2 = lo + phi * (hi - lo);
        if solve_ab(c1).2 < solve_ab(c2).2 {
            hi = c2;
        } else {
            lo = c1;
        }
    }
    let c_opt = 0.5 * (lo + hi);
    let (a_opt, b_opt, rss_opt) = solve_ab(c_opt);
    let rms = (rss_opt / (n as f64)).sqrt();
    (a_opt, b_opt, c_opt, rms)
}

/// Aggregates return probabilities across `K` independent configurations with jackknife SEs
/// for `d_s(sigma)`, UV/IR averages, and AJL curve fit.
pub fn summarize_spectral_dimension(
    label: &str,
    per_config_p: &[Vec<f64>],
    origins_per_config: usize,
    uv_range: (usize, usize),
    ir_range: (usize, usize),
) -> SpectralDimensionSummary {
    let k = per_config_p.len();
    assert!(k >= 1);
    let sigma_max = per_config_p[0].len() - 1;
    let mut mean_p = vec![0.0; sigma_max + 1];
    for p in per_config_p {
        for s in 0..=sigma_max {
            mean_p[s] += p[s];
        }
    }
    for s in 0..=sigma_max {
        mean_p[s] /= k as f64;
    }

    let full_ds = spectral_dimension_from_p(&mean_p);
    let mut jk_ds: Vec<Vec<(usize, f64)>> = Vec::with_capacity(k);
    if k >= 2 {
        for drop in 0..k {
            let mut p_loo = vec![0.0; sigma_max + 1];
            let denom = (k - 1) as f64;
            for s in 0..=sigma_max {
                p_loo[s] = (mean_p[s] * (k as f64) - per_config_p[drop][s]) / denom;
            }
            jk_ds.push(spectral_dimension_from_p(&p_loo));
        }
    }

    let mut ds_se_vec = vec![0.0; full_ds.len()];
    if k >= 2 {
        let kf = k as f64;
        for idx in 0..full_ds.len() {
            let mu = jk_ds.iter().map(|v| v[idx].1).sum::<f64>() / kf;
            let ss: f64 = jk_ds.iter().map(|v| (v[idx].1 - mu).powi(2)).sum();
            ds_se_vec[idx] = (ss * (kf - 1.0) / kf).sqrt();
        }
    }

    let range_avg = |curve: &[(usize, f64)], lo: usize, hi: usize| -> f64 {
        let mut s = 0.0;
        let mut c = 0usize;
        for &(sig, val) in curve {
            if sig >= lo && sig <= hi {
                s += val;
                c += 1;
            }
        }
        if c > 0 {
            s / (c as f64)
        } else {
            0.0
        }
    };

    let ds_uv_mean = range_avg(&full_ds, uv_range.0, uv_range.1);
    let ds_ir_mean = range_avg(&full_ds, ir_range.0, ir_range.1);

    let (ds_uv_se, ds_ir_se) = if k >= 2 {
        let kf = k as f64;
        let uvs: Vec<f64> = jk_ds
            .iter()
            .map(|c| range_avg(c, uv_range.0, uv_range.1))
            .collect();
        let irs: Vec<f64> = jk_ds
            .iter()
            .map(|c| range_avg(c, ir_range.0, ir_range.1))
            .collect();
        let mu_u = uvs.iter().sum::<f64>() / kf;
        let mu_i = irs.iter().sum::<f64>() / kf;
        let su = (uvs.iter().map(|&v| (v - mu_u).powi(2)).sum::<f64>() * (kf - 1.0) / kf).sqrt();
        let si = (irs.iter().map(|&v| (v - mu_i).powi(2)).sum::<f64>() * (kf - 1.0) / kf).sqrt();
        (su, si)
    } else {
        (0.0, 0.0)
    };

    let mut ds_peak = f64::NEG_INFINITY;
    let mut sigma_at_peak = 2usize;
    for &(sig, val) in &full_ds {
        if val > ds_peak {
            ds_peak = val;
            sigma_at_peak = sig;
        }
    }

    // Fit `a - b / (c + sigma)` cleanly over the physically meaningful scaling window:
    // for rising curves (sigma_at_peak >= 14), fit `[4, sigma_at_peak]`; for early-peaking
    // or flat curves (like Phase A branched polymers or flat D_4), fit `[6, ir_range.1]`.
    let (fit_lo, fit_hi) = if sigma_at_peak >= 14 {
        (4usize, sigma_at_peak.min(sigma_max - 1))
    } else {
        (6usize, ir_range.1.max(24).min(sigma_max - 1))
    };
    let mut fit_sigmas = Vec::new();
    let mut fit_vals = Vec::new();
    for &(sig, val) in &full_ds {
        if sig >= fit_lo && sig <= fit_hi {
            fit_sigmas.push(sig);
            fit_vals.push(val);
        }
    }
    let (fit_a, fit_b, fit_c, fit_rms_residual) = fit_spectral_flow_curve(&fit_sigmas, &fit_vals);

    // Compact representative sample of sigma points for JSON readability.
    let mut curve_sampled = Vec::new();
    for (idx, &(sig, val)) in full_ds.iter().enumerate() {
        let keep = sig <= 12 || sig % 5 == 0 || sig == sigma_max - 1;
        if keep {
            curve_sampled.push(SpectralPoint {
                sigma: sig,
                p_return: mean_p[sig],
                ds: val,
                ds_se: ds_se_vec[idx],
            });
        }
    }

    SpectralDimensionSummary {
        label: label.to_string(),
        num_configs: k,
        origins_per_config,
        sigma_max,
        ds_uv_mean,
        ds_uv_se,
        ds_ir_mean,
        ds_ir_se,
        ds_peak,
        sigma_at_peak,
        fit_a,
        fit_b,
        fit_c,
        fit_rms_residual,
        curve_sampled,
    }
}

/// Centers a periodic spatial 3-volume profile `v(0..T)` using circular center-of-mass so its
/// peak sits at `t_center = T / 2`.
pub fn center_volume_profile(profile: &[usize]) -> Vec<f64> {
    let t = profile.len();
    let tf = t as f64;
    let mut cx = 0.0;
    let mut cy = 0.0;
    for (i, &val) in profile.iter().enumerate() {
        let theta = 2.0 * PI * (i as f64) / tf;
        cx += (val as f64) * theta.cos();
        cy += (val as f64) * theta.sin();
    }
    let mut theta_cm = cy.atan2(cx);
    if theta_cm < 0.0 {
        theta_cm += 2.0 * PI;
    }
    let t_cm = ((theta_cm * tf / (2.0 * PI)).round() as usize) % t;
    let target = t / 2;
    let mut out = vec![0.0; t];
    for i in 0..t {
        let src = (i + t + t_cm - target) % t;
        out[i] = profile[src] as f64;
    }
    out
}

/// Evaluates the exact `S^4` profile model `v_stalk + amplitude * cos^3((t - t_0) / s_0)`
/// supported on `|t - t_0| < pi * s_0 / 2` (with periodic shortest distance on `S^1`).
#[inline]
pub fn evaluate_s4_profile(
    t: f64,
    t_slices: f64,
    v_stalk: f64,
    amplitude: f64,
    t_0: f64,
    s_0: f64,
) -> f64 {
    let mut dt = (t - t_0).rem_euclid(t_slices);
    if dt > 0.5 * t_slices {
        dt -= t_slices;
    }
    let arg = dt / s_0;
    if arg.abs() < 0.5 * PI {
        let c = arg.cos();
        v_stalk + amplitude * c * c * c
    } else {
        v_stalk
    }
}

/// Emergent `S^4` de Sitter volume profile fit & fluctuation covariance eigenmode comparison.
#[derive(Clone, Debug, Serialize)]
pub struct VolumeProfileAndCovariance {
    pub num_configs: usize,
    pub t_slices: usize,
    pub mean_profile: Vec<f64>,
    pub se_profile: Vec<f64>,
    pub fit_profile: Vec<f64>,
    pub fit_v_stalk: f64,
    pub fit_amplitude: f64,
    pub fit_t0: f64,
    pub fit_s0: f64,
    pub fit_r_squared: f64,
    pub fit_rms_residual: f64,
    pub top_covariance_eigenvalues: Vec<f64>,
    pub minisuperspace_leading_mode_overlap: f64,
    pub minisuperspace_top3_subspace_overlap: f64,
    pub effective_kinetic_stiffness_gamma: f64,
}

/// Fits the centered mean profile `<N_3(t)>` to `v_stalk + A * cos^3((t - t_0) / s_0)` and
/// diagonalizes the empirical fluctuation covariance `C_{tt'}`, comparing against the discrete
/// minisuperspace kinetic operator.
pub fn analyze_volume_profile_and_covariance(
    raw_profiles: &[Vec<usize>],
) -> VolumeProfileAndCovariance {
    let k = raw_profiles.len();
    assert!(k >= 2);
    let t = raw_profiles[0].len();
    let tf = t as f64;

    let centered: Vec<Vec<f64>> = raw_profiles.iter().map(|p| center_volume_profile(p)).collect();
    let mut mean_profile = vec![0.0; t];
    for p in &centered {
        for i in 0..t {
            mean_profile[i] += p[i];
        }
    }
    for v in &mut mean_profile {
        *v /= k as f64;
    }

    let mut se_profile = vec![0.0; t];
    for i in 0..t {
        let var: f64 = centered
            .iter()
            .map(|p| (p[i] - mean_profile[i]).powi(2))
            .sum::<f64>()
            / ((k - 1) as f64);
        se_profile[i] = (var / (k as f64)).sqrt();
    }

    // Exact global fit over (t_0, s_0) with closed-form linear least squares for (v_stalk, A >= 0).
    let fit_given = |t0: f64, s0: f64| -> (f64, f64, f64) {
        let mut s00 = tf;
        let mut s01 = 0.0;
        let mut s11 = 0.0;
        let mut y0 = 0.0;
        let mut y1 = 0.0;
        let mut basis = vec![0.0; t];
        for i in 0..t {
            let b = evaluate_s4_profile(i as f64, tf, 0.0, 1.0, t0, s0);
            basis[i] = b;
            s01 += b;
            s11 += b * b;
            y0 += mean_profile[i];
            y1 += b * mean_profile[i];
        }
        let det = s00 * s11 - s01 * s01;
        let (v_stalk, amp) = if det.abs() < 1e-18 {
            s00 = s00.max(1.0);
            (y0 / s00, 0.0)
        } else {
            let vs = ((s11 * y0 - s01 * y1) / det).max(0.0);
            let a = ((s00 * y1 - s01 * y0) / det).max(0.0);
            (vs, a)
        };
        let mut rss = 0.0;
        for i in 0..t {
            let pred = v_stalk + amp * basis[i];
            rss += (mean_profile[i] - pred).powi(2);
        }
        (v_stalk, amp, rss)
    };

    let mut best_t0 = 0.5 * tf;
    let mut best_s0 = 0.25 * tf;
    let mut best_vs = 0.0;
    let mut best_amp = 0.0;
    let mut best_rss = f64::INFINITY;

    for it in 0..41 {
        let t0 = (0.5 * tf) - 2.0 + 0.1 * (it as f64);
        for is in 0..80 {
            let s0 = 0.6 + ((is as f64) / 79.0) * (0.48 * tf);
            let (vs, amp, rss) = fit_given(t0, s0);
            if rss < best_rss {
                best_rss = rss;
                best_t0 = t0;
                best_s0 = s0;
                best_vs = vs;
                best_amp = amp;
            }
        }
    }
    // Fine local refinement around best (t0, s0).
    let mut step_t = 0.05;
    let mut step_s = 0.05;
    for _ in 0..24 {
        let mut improved = false;
        for dt in [-1.0, 0.0, 1.0] {
            for ds in [-1.0, 0.0, 1.0] {
                if dt == 0.0 && ds == 0.0 {
                    continue;
                }
                let t0 = best_t0 + dt * step_t;
                let s0 = (best_s0 + ds * step_s).clamp(0.4, 0.6 * tf);
                let (vs, amp, rss) = fit_given(t0, s0);
                if rss < best_rss {
                    best_rss = rss;
                    best_t0 = t0;
                    best_s0 = s0;
                    best_vs = vs;
                    best_amp = amp;
                    improved = true;
                }
            }
        }
        if !improved {
            step_t *= 0.5;
            step_s *= 0.5;
        }
    }

    let fit_profile: Vec<f64> = (0..t)
        .map(|i| evaluate_s4_profile(i as f64, tf, best_vs, best_amp, best_t0, best_s0))
        .collect();
    let y_mean = mean_profile.iter().sum::<f64>() / tf;
    let tss: f64 = mean_profile.iter().map(|&y| (y - y_mean).powi(2)).sum();
    let fit_r_squared = if tss > 1e-30 {
        (1.0 - best_rss / tss).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let fit_rms_residual = (best_rss / tf).sqrt();

    // Empirical fluctuation covariance matrix C_{tt'}.
    let mut cov = DMatrix::<f64>::zeros(t, t);
    let inv_km1 = 1.0 / ((k - 1) as f64);
    for p in &centered {
        for i in 0..t {
            let di = p[i] - mean_profile[i];
            for j in 0..t {
                let dj = p[j] - mean_profile[j];
                cov[(i, j)] += di * dj * inv_km1;
            }
        }
    }

    // Build discrete minisuperspace pure kinetic-numerator quadratic operator K_{tt'} around mean_profile:
    // S_kin = Gamma * sum_t (v(t+1) - v(t))^2 / (v(t+1) + v(t)) = (1/2) * Gamma * dv^T K dv,
    // with Gamma = 1 / (2 c_1) in the continuous action convention S_kin = int dt (dv/dt)^2 / (4 c_1 v),
    // => K_{t, t+1} = -2 / (v_bar(t) + v_bar(t+1)), K_{t,t} = -K_{t,t+1} - K_{t-1,t}.
    let mut k_op = DMatrix::<f64>::zeros(t, t);
    for i in 0..t {
        let j = (i + 1) % t;
        let w = 2.0 / (mean_profile[i] + mean_profile[j]).max(1.0);
        k_op[(i, i)] += w;
        k_op[(j, j)] += w;
        k_op[(i, j)] -= w;
        k_op[(j, i)] -= w;
    }

    // Project BOTH C and K onto the same (T - 2)-dimensional physical shape-fluctuation subspace
    // orthogonal to the total-volume mode u_0 = 1/sqrt(T) and circular-CoM translation mode
    // u_1 ~ dv_bar/dt, then compare leading fluctuation eigenmodes directly.
    let mut u0 = DVector::<f64>::from_element(t, 1.0 / tf.sqrt());
    let mut u1 = DVector::<f64>::zeros(t);
    for i in 0..t {
        let prev = (i + t - 1) % t;
        let next = (i + 1) % t;
        u1[i] = 0.5 * (mean_profile[next] - mean_profile[prev]);
    }
    let proj0 = u1.dot(&u0);
    u1 -= &u0 * proj0;
    let u1_norm = u1.norm();
    let mut proj = DMatrix::<f64>::identity(t, t) - &u0 * u0.transpose();
    if u1_norm > 1e-12 {
        u1 /= u1_norm;
        proj -= &u1 * u1.transpose();
    }
    let _ = &mut u0;

    let cov_sym = (&cov + cov.transpose()) * 0.5;
    let cov_proj = &proj * &cov_sym * &proj;
    let cov_proj_sym = (&cov_proj + cov_proj.transpose()) * 0.5;
    let eig_cov = SymmetricEigen::new(cov_proj_sym);
    let mut cov_modes: Vec<(f64, DVector<f64>)> = Vec::new();
    for idx in 0..t {
        let lam = eig_cov.eigenvalues[idx];
        if lam > 1e-10 {
            cov_modes.push((lam, eig_cov.eigenvectors.column(idx).into_owned()));
        }
    }
    cov_modes.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap_or(std::cmp::Ordering::Equal));
    let top_covariance_eigenvalues: Vec<f64> = cov_modes
        .iter()
        .take(6.min(t))
        .map(|(lam, _)| *lam)
        .collect();

    let k_proj = &proj * &k_op * &proj;
    let k_proj_sym = (&k_proj + k_proj.transpose()) * 0.5;
    let eig_k = SymmetricEigen::new(k_proj_sym);
    // Keep non-null modes (eigenvalue > 1e-10), sorted ascending (softest fluctuations first!).
    let mut k_modes: Vec<(f64, DVector<f64>)> = Vec::new();
    for idx in 0..t {
        let lam = eig_k.eigenvalues[idx];
        if lam > 1e-10 {
            k_modes.push((lam, eig_k.eigenvectors.column(idx).into_owned()));
        }
    }
    k_modes.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap_or(std::cmp::Ordering::Equal));

    // Leading shape-mode overlap |<e_1(P C P) | e_1((P K P)^+)>| and top-3 subspace overlap.
    let minisuperspace_leading_mode_overlap = if !k_modes.is_empty() && !cov_modes.is_empty() {
        cov_modes[0].1.dot(&k_modes[0].1).abs()
    } else {
        0.0
    };

    let n_sub = 3.min(k_modes.len()).min(cov_modes.len());
    let mut sub_ov = 0.0;
    for a in 0..n_sub {
        let mut norm_sq = 0.0;
        for b in 0..n_sub {
            let d = cov_modes[a].1.dot(&k_modes[b].1);
            norm_sq += d * d;
        }
        sub_ov += norm_sq;
    }
    let minisuperspace_top3_subspace_overlap = if n_sub > 0 {
        sub_ov / (n_sub as f64)
    } else {
        0.0
    };

    // Effective inverse-variance kinetic stiffness Gamma = 1 / (2 c_1) in S_kin = (1/2) Gamma dv^T K dv:
    // since C_proj ~ (1 / Gamma) * K_proj^+, we obtain Gamma = 1 / (lambda_max(C_proj) * lambda_min(K_proj)).
    let effective_kinetic_stiffness_gamma = if !k_modes.is_empty() && !cov_modes.is_empty() {
        let denom = cov_modes[0].0 * k_modes[0].0;
        if denom > 1e-18 {
            1.0 / denom
        } else {
            0.0
        }
    } else {
        0.0
    };

    VolumeProfileAndCovariance {
        num_configs: k,
        t_slices: t,
        mean_profile,
        se_profile,
        fit_profile,
        fit_v_stalk: best_vs,
        fit_amplitude: best_amp,
        fit_t0: best_t0,
        fit_s0: best_s0,
        fit_r_squared,
        fit_rms_residual,
        top_covariance_eigenvalues,
        minisuperspace_leading_mode_overlap,
        minisuperspace_top3_subspace_overlap,
        effective_kinetic_stiffness_gamma,
    }
}
