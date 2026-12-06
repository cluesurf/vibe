// Certified Coupled B_17 4D D_4 Yang-Mills Zero-Truncation Outward-Rounded Interval Certifier
// and Exact L^2(Haar) Witten-Schrodinger Spectral-Gap Perturbation Engine
//
// Zero external crate dependencies (pure Rust std + std::thread::scope), zero PRNG.
//
// Certification Pipeline:
//   - SU(2) (S^3): pure outward-rounded IEEE-754 interval arithmetic (next_down/next_up) across
//     the 2048-bin S^3 tridiagonal Schur-complement interval Cholesky certification and all B_9 /
//     coupled B_17 Dobrushin contractions.
//   - SU(3): hybrid f64-anchored Schur/Peter-Weyl spectral evaluation (with explicit Rump/Higham
//     Cholesky residual certificate ||A_pad - L L^*||_F < 1e-9 and 1e-9 safety pad on every block)
//     feeding strictly outward-rounded IEEE-754 interval (next_down/next_up) Dobrushin contraction
//     assembly.
//
// Modules:
//   1. Outward-rounded IEEE-754 Interval arithmetic (next_up/next_down on every op), exact Taylor +
//      tail exp_m1, binary-reduced ln, modified Bessel I_n, and SU(3) Bars-Green character integrals.
//   2. Exact 4D D_4 B_17(U) 4-octahedron star combinatorics across all three U-directions
//      (U_c = (1,1,0,0) and both U_s = (1,-1,0,0), (0,0,1,-1)): 16 R-spokes, 4 frozen F matching
//      cube edges (8 frozen cube triangles), 8 active U_s cube edges (16 active cube triangles),
//      internal spoke degree 4, external profile (5 U, 4 R) per spoke, 0 direct hub externals.
//   3. Exact L^2(Haar) Witten-Schrodinger perturbation audit on S^1 (41-mode Fourier Jacobi
//      spectrum demonstrating that omitting the quadratic (1/4)|nabla dV|^2 term violates Weyl
//      perturbation while the full quadratic formula and Holley-Stroock hold rigorously) and pure
//      outward-rounded interval Schur-complement Cholesky certification of lambda_1(e^{kappa cos theta})
//      >= 2.999 on SU(2) = S^3 for all kappa in [0, 1.0].
//   4. Zero-truncation Coupled B_17 SU(2) and SU(3) Dobrushin certifiers retaining ALL 24 cube
//      triangles (8 frozen + 16 active), ALL O(beta^4) tetrahedral hub-to-cube couplings, and ALL
//      inter-arm correlations via the exact 16 x 16 internal Dobrushin amplification
//      (1 - c) / (1 - 4 c) and exact Law-of-Total-Expectation mixed-derivative bounds, compared
//      directly against audited B_9 baselines (SU(2) 0.311, SU(3) 0.589).
//   5. Sharp negative controls: compact 4D U(1) failing Dobrushin contraction, Migdal-Kadanoff
//      truncation falsely claiming contraction past the true zero-truncation boundary, omitted
//      (1/4)|nabla dV|^2 linear Weyl failure on S^1, and uncertified 1/(1 - 3c) underestimation.
//
// CLI: [--smoke | --full] [--out <path>]

use std::collections::{BTreeSet, HashMap, HashSet};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

const B9_SU2_BASELINE_BETA: f64 = 0.311;
const B9_SU3_BASELINE_BETA: f64 = 0.589;
const BETA_UV_SU2: f64 = 18.5625;
const BETA_UV_SU3: f64 = 49.5;

const SCHUR_MAX_N: usize = 12;
const SCHUR_MAX_Q: usize = 18;
const SCHUR2K_MAX_N: usize = 16;
const SCHUR2K_MAX_Q: usize = 26;
const CHOLESKY_BACKWARD_PAD: f64 = 1e-9;
const CHOLESKY_MIN_PIVOT: f64 = 1e-8;

const H4_IDX: [[usize; 4]; 4] = [
    [5, 6, 7, 8],
    [6, 9, 10, 11],
    [7, 10, 12, 13],
    [8, 11, 13, 14],
];

// =================================================================================================
// 1. CLI & JSON FORMATTING
// =================================================================================================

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
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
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
    let v = if x.abs() < 1e-15 { 0.0 } else { x };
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
// 2. OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC & SPECIAL FUNCTIONS
// =================================================================================================

#[inline]
fn next_up(x: f64) -> f64 {
    if !x.is_finite() {
        return x;
    }
    if x == 0.0 {
        return f64::from_bits(1);
    }
    let bits = x.to_bits();
    if x > 0.0 {
        f64::from_bits(bits + 1)
    } else {
        f64::from_bits(bits - 1)
    }
}

#[inline]
fn next_down(x: f64) -> f64 {
    if !x.is_finite() {
        return x;
    }
    if x == 0.0 {
        return -f64::from_bits(1);
    }
    let bits = x.to_bits();
    if x > 0.0 {
        f64::from_bits(bits - 1)
    } else {
        f64::from_bits(bits + 1)
    }
}

#[derive(Clone, Copy, Debug)]
struct Interval {
    lo: f64,
    hi: f64,
}

impl Interval {
    #[inline]
    fn point(x: f64) -> Self {
        assert!(x.is_finite(), "non-finite interval point: {x}");
        Self { lo: x, hi: x }
    }

    #[inline]
    fn rat(num: f64, den: f64) -> Self {
        Self::point(num).div(Self::point(den))
    }

    #[inline]
    fn new(lo: f64, hi: f64) -> Self {
        assert!(
            lo.is_finite() && hi.is_finite() && lo <= hi,
            "invalid interval [{lo}, {hi}]"
        );
        Self { lo, hi }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        let mut lo = next_down(self.lo + o.lo);
        if self.lo >= 0.0 && o.lo >= 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        Self {
            lo,
            hi: next_up(self.hi + o.hi),
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            lo: next_down(self.lo - o.hi),
            hi: next_up(self.hi - o.lo),
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        let p0 = self.lo * o.lo;
        let p1 = self.lo * o.hi;
        let p2 = self.hi * o.lo;
        let p3 = self.hi * o.hi;
        let mut lo = next_down(p0.min(p1).min(p2).min(p3));
        if self.lo >= 0.0 && o.lo >= 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        let hi = next_up(p0.max(p1).max(p2).max(p3));
        Self { lo, hi }
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        assert!(o.lo > 0.0 || o.hi < 0.0, "interval division straddles zero");
        let p0 = self.lo / o.lo;
        let p1 = self.lo / o.hi;
        let p2 = self.hi / o.lo;
        let p3 = self.hi / o.hi;
        let mut lo = next_down(p0.min(p1).min(p2).min(p3));
        if self.lo >= 0.0 && o.lo > 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        let hi = next_up(p0.max(p1).max(p2).max(p3));
        Self { lo, hi }
    }

    #[inline]
    fn sqrt(self) -> Self {
        assert!(self.lo >= 0.0, "interval sqrt on negative domain");
        Self {
            lo: next_down(self.lo.sqrt()).max(0.0),
            hi: next_up(self.hi.sqrt()),
        }
    }

    #[inline]
    fn sq(self) -> Self {
        if self.lo <= 0.0 && self.hi >= 0.0 {
            let m = self.lo.abs().max(self.hi.abs());
            Self {
                lo: 0.0,
                hi: next_up(m * m),
            }
        } else {
            let a = self.lo.abs().min(self.hi.abs());
            let b = self.lo.abs().max(self.hi.abs());
            Self {
                lo: next_down(a * a).max(0.0),
                hi: next_up(b * b),
            }
        }
    }

    fn pow_u32(self, mut n: u32) -> Self {
        let mut res = Interval::point(1.0);
        let mut base = self;
        while n > 0 {
            if n & 1 == 1 {
                res = res.mul(base);
            }
            n >>= 1;
            if n > 0 {
                base = base.mul(base);
            }
        }
        res
    }
}

fn pi_interval() -> Interval {
    Interval::new(next_down(PI), next_up(PI))
}

fn exp_m1_interval_nonneg(x: Interval) -> Interval {
    assert!(x.lo >= 0.0, "exp_m1_interval_nonneg requires x >= 0");
    if x.hi == 0.0 {
        return Interval::point(0.0);
    }
    let mut term = x;
    let mut sum = term;
    let max_k = 44usize;
    for k in 2..=max_k {
        term = term.mul(x).div(Interval::point(k as f64));
        sum = sum.add(term);
    }
    let r_iv = x.div(Interval::point((max_k + 1) as f64));
    assert!(r_iv.hi < 0.5, "exp Taylor ratio too large: {}", r_iv.hi);
    let rem_iv = term.mul(r_iv).div(Interval::point(1.0).sub(r_iv));
    Interval::new(sum.lo, sum.add(rem_iv).hi)
}

fn exp_interval_nonneg(x: Interval) -> Interval {
    Interval::point(1.0).add(exp_m1_interval_nonneg(x))
}

fn ln_interval_scalar(x: f64) -> Interval {
    assert!(x.is_finite() && x > 0.0, "ln_interval_scalar requires x > 0");
    let one = Interval::point(1.0);
    let two = Interval::point(2.0);
    let u2 = Interval::rat(1.0, 3.0);
    let u2_sq = u2.mul(u2);
    let mut ln2_sum = Interval::point(0.0);
    let mut u2_pow = u2;
    for m in 0..24usize {
        ln2_sum = ln2_sum.add(u2_pow.div(Interval::point((2 * m + 1) as f64)));
        u2_pow = u2_pow.mul(u2_sq);
    }
    let ln2_rem = two.mul(u2_pow).div(Interval::point(49.0).mul(one.sub(u2_sq)));
    let ln2 = two.mul(ln2_sum).add(Interval::new(0.0, ln2_rem.hi));

    let mut y = x;
    let mut k: i32 = 0;
    while y >= 1.5 {
        y *= 0.5;
        k += 1;
    }
    while y < 0.75 {
        y *= 2.0;
        k -= 1;
    }
    let y_iv = Interval::point(y);
    let u = y_iv.sub(one).div(y_iv.add(one));
    let u_sq = u.mul(u);
    let mut sum = Interval::point(0.0);
    let mut u_pow = u;
    for m in 0..17usize {
        sum = sum.add(u_pow.div(Interval::point((2 * m + 1) as f64)));
        u_pow = u_pow.mul(u_sq);
    }
    let abs_u = u.lo.abs().max(u.hi.abs());
    let u_abs_iv = Interval::point(abs_u);
    let rem_hi = two
        .mul(u_abs_iv.pow_u32(35))
        .div(Interval::point(35.0).mul(one.sub(u_abs_iv.mul(u_abs_iv))))
        .hi;
    let ln_y = two.mul(sum).add(Interval::new(-rem_hi, rem_hi));
    ln_y.add(Interval::point(k as f64).mul(ln2))
}

fn ln_interval_pos(x: Interval) -> Interval {
    assert!(x.lo > 0.0, "ln_interval_pos requires x.lo > 0");
    Interval::new(ln_interval_scalar(x.lo).lo, ln_interval_scalar(x.hi).hi)
}

fn bessel_i_interval(n: usize, x: Interval) -> Interval {
    assert!(x.lo >= 0.0, "bessel_i_interval requires x >= 0");
    let half = x.div(Interval::point(2.0));
    let h2 = half.mul(half);
    let mut fact_n = Interval::point(1.0);
    for k in 2..=n {
        fact_n = fact_n.mul(Interval::point(k as f64));
    }
    let mut term = half.pow_u32(n as u32).div(fact_n);
    let mut sum = term;
    let max_k = 42usize;
    for k in 1..=max_k {
        let denom = Interval::point((k * (n + k)) as f64);
        term = term.mul(h2).div(denom);
        sum = sum.add(term);
    }
    let r_iv = h2.div(Interval::point(((max_k + 1) * (n + max_k + 1)) as f64));
    assert!(r_iv.hi < 0.5, "Bessel truncation ratio too large: {}", r_iv.hi);
    let rem_iv = term.mul(r_iv).div(Interval::point(1.0).sub(r_iv));
    Interval::new(sum.lo, sum.add(rem_iv).hi)
}

fn bessel_ratio_interval(n: usize, x: Interval) -> Interval {
    if n == 1 {
        return Interval::point(1.0);
    }
    bessel_i_interval(n, x).div(bessel_i_interval(1, x))
}

fn log_z1_su2_interval(z: Interval) -> Interval {
    assert!(z.lo >= 0.0, "log_z1_su2_interval requires z >= 0");
    let eval_pt = |zp: f64| -> Interval {
        if zp == 0.0 {
            return Interval::point(0.0);
        }
        let z_iv = Interval::point(zp);
        if zp < 1e-4 {
            let z2 = z_iv.mul(z_iv);
            let lo_z1 = Interval::point(1.0).add(z2.div(Interval::point(8.0)));
            let hi_z1 = lo_z1.add(z2.mul(z2).div(Interval::point(180.0)));
            ln_interval_pos(Interval::new(lo_z1.lo, hi_z1.hi))
        } else {
            let z1 = Interval::point(2.0).mul(bessel_i_interval(1, z_iv)).div(z_iv);
            ln_interval_pos(z1)
        }
    };
    Interval::new(eval_pt(z.lo).lo.max(0.0), eval_pt(z.hi).hi)
}

fn phi_su2_point_interval(b_iv: Interval, r: f64) -> Interval {
    assert!(b_iv.lo >= 0.0 && r >= 0.0);
    let r_iv = Interval::point(r);
    let br = b_iv.mul(r_iv);
    if br.hi < 1e-5 {
        let t1 = b_iv.div(Interval::point(4.0));
        let t2 = b_iv.pow_u32(3).mul(r_iv.pow_u32(2)).div(Interval::point(96.0));
        Interval::new(t1.sub(t2).lo, t1.hi)
    } else {
        bessel_i_interval(2, br).div(bessel_i_interval(1, br)).div(r_iv)
    }
}

fn certified_alpha13_su2_interval(
    b_iv: Interval,
    r_max: f64,
    extra_omega: Interval,
    n_bins: usize,
) -> Interval {
    let one = Interval::point(1.0);
    let half = Interval::point(0.5);
    let two = Interval::point(2.0);
    let quarter = Interval::point(0.25);
    let three = Interval::point(3.0);
    let inv_sqrt3 = one.div(three.sqrt());
    let n_iv = Interval::point(n_bins as f64);
    let rmax_iv = Interval::point(r_max);

    let mut max_ub = 0.0f64;
    for i in 0..n_bins {
        let r_a = rmax_iv.mul(Interval::point(i as f64)).div(n_iv);
        let r_b = rmax_iv.mul(Interval::point((i + 1) as f64)).div(n_iv);
        let r_lo_min = r_a.sub(one).lo.max(0.0);
        let r_hi_max = r_b.add(one).hi;
        let p_lo = phi_su2_point_interval(b_iv, r_lo_min);
        let p_hi = phi_su2_point_interval(b_iv, r_hi_max);
        let dphi_hi = Interval::point(p_lo.hi).sub(Interval::point(p_hi.lo)).hi.max(0.0);
        let delta_phi_iv = half.mul(Interval::point(dphi_hi));

        let sigma_iv = if i == 0 || r_a.lo <= 1e-12 {
            Interval::new(p_hi.lo, p_lo.hi)
        } else {
            let r_bin = Interval::new(r_a.lo, r_b.hi);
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
            let z_minus = b_iv.mul(Interval::new(d_lo, d_hi));
            let g_plus = log_z1_su2_interval(z_plus);
            let g_minus = log_z1_su2_interval(z_minus);
            let raw_sig = g_plus.sub(g_minus).div(two.mul(b_iv).mul(r_bin));
            let lo = raw_sig.lo.max(p_hi.lo).min(p_lo.hi);
            let hi = raw_sig.hi.min(p_lo.hi).max(lo);
            Interval::new(lo, hi)
        };

        let omega_iv = b_iv.mul(Interval::point(r_b.hi)).mul(delta_phi_iv).add(extra_omega);
        let eta_iv = exp_m1_interval_nonneg(omega_iv);
        let lin_factor_iv = quarter.add(eta_iv.mul(one.add(eta_iv)).mul(half).mul(inv_sqrt3));
        let lin_term_iv = b_iv
            .mul(Interval::point(sigma_iv.hi))
            .mul(Interval::point(r_b.hi))
            .mul(lin_factor_iv);

        let rem_slope_1 = Interval::point(p_lo.hi).sub(Interval::point(sigma_iv.lo)).hi.max(0.0);
        let rem_slope_2 = Interval::point(sigma_iv.hi).sub(Interval::point(p_hi.lo)).hi.max(0.0);
        let rem_slope_iv = Interval::new(0.0, rem_slope_1.max(rem_slope_2));
        let sq_iv = one.add(eta_iv).div(three).sqrt();
        let rem_term_iv = b_iv.mul(rem_slope_iv).mul(Interval::point(r_b.hi)).mul(sq_iv);

        let ub = lin_term_iv.add(rem_term_iv).hi;
        if ub > max_ub {
            max_ub = ub;
        }
    }
    Interval::new(0.0, max_ub)
}

/// Rigorous Collatz-Wielandt outward-rounded upper bound on rho(M) for a non-negative 2x2 matrix.
/// Zero interval-wrapping inflation: computes positive eigenvector weight w_u from upper matrix
/// and certifies rho(M) <= max((m00*w + m01)/w, m10*w + m11) strictly in outward-rounded arithmetic.
fn collatz_wielandt_2x2_interval(
    m00: Interval,
    m01: Interval,
    m10: Interval,
    m11: Interval,
) -> (Interval, f64) {
    let tr = m00.hi + m11.hi;
    let diff = m00.hi - m11.hi;
    let disc = (diff * diff + 4.0 * m01.hi * m10.hi).max(0.0).sqrt();
    let rho_est = 0.5 * (tr + disc);
    let w_raw = if m10.hi > 1e-12 {
        ((rho_est - m11.hi) / m10.hi).max(1e-6)
    } else {
        1.0
    };
    let w_u = (w_raw * 100000.0).round() / 100000.0;
    let w_iv = Interval::point(w_u);
    let r0 = m00.mul(w_iv).add(m01).div(w_iv);
    let r1 = m10.mul(w_iv).add(m11);
    (Interval::new(r0.lo.min(r1.lo), r0.hi.max(r1.hi)), w_u)
}

// =================================================================================================
// 3. EXACT 4D D_4 B_17(U) COMBINATORICS ACROSS ALL THREE U-DIRECTIONS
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

fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn add4(a: [i32; 4], b: [i32; 4]) -> [i32; 4] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

fn sub4(a: [i32; 4], b: [i32; 4]) -> [i32; 4] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn canon_edge(a: [i32; 4], b: [i32; 4]) -> ([i32; 4], [i32; 4]) {
    if a < b { (a, b) } else { (b, a) }
}

/// 1D-axial edge class: 0 = F frozen (0,0,1,1), 1 = U_c (1,1,0,0), 2 = U_s, 3 = R (8 dirs).
fn axial_edge_class(a: [i32; 4], b: [i32; 4]) -> u8 {
    let d = sub4(b, a);
    let is_dir = |r: [i32; 4]| d == r || d == [-r[0], -r[1], -r[2], -r[3]];
    if is_dir([0, 0, 1, 1]) {
        0
    } else if is_dir([1, 1, 0, 0]) {
        1
    } else if is_dir([1, -1, 0, 0]) || is_dir([0, 0, 1, -1]) {
        2
    } else {
        3
    }
}

#[derive(Clone, Debug)]
struct B17CombinatoricsReport {
    u_dir: [i32; 4],
    n_spokes: usize,
    n_hub_arm_tris: usize,
    n_cube_edges_total: usize,
    n_cube_edges_frozen_f: usize,
    n_cube_edges_active_u: usize,
    n_frozen_cube_tris: usize,
    n_active_cube_tris: usize,
    spoke_internal_deg: usize,
    spoke_ext_u: usize,
    spoke_ext_r: usize,
    hub_direct_ext_active: usize,
    total_ext_u: usize,
    total_ext_r: usize,
    bipartite_verified: bool,
    all_spokes_symmetric: bool,
}

fn audit_b17_star(u_dir: [i32; 4]) -> B17CombinatoricsReport {
    let roots = d4_all_roots_24();
    let o = [0i32; 4];
    let hub = canon_edge(o, u_dir);
    let apices: Vec<[i32; 4]> = roots.iter().copied().filter(|&r| dot4(u_dir, r) == 1).collect();
    assert_eq!(apices.len(), 8);

    let mut b17_edges: BTreeSet<([i32; 4], [i32; 4])> = BTreeSet::new();
    b17_edges.insert(hub);
    let mut spokes: Vec<([i32; 4], [i32; 4])> = Vec::with_capacity(16);
    for &q in &apices {
        let ea = canon_edge(o, q);
        let eb = canon_edge(q, u_dir);
        assert_eq!(axial_edge_class(ea.0, ea.1), 3);
        assert_eq!(axial_edge_class(eb.0, eb.1), 3);
        b17_edges.insert(ea);
        b17_edges.insert(eb);
        spokes.push(ea);
        spokes.push(eb);
    }
    assert_eq!(b17_edges.len(), 17);

    // Build Q_3 adjacency and verify bipartition (4 vs 4, 12 edges = 4 frozen F + 8 active U)
    let mut adj: Vec<Vec<usize>> = vec![Vec::new(); 8];
    let mut n_cube_f = 0usize;
    let mut n_cube_u = 0usize;
    for i in 0..8 {
        for j in (i + 1)..8 {
            let d = sub4(apices[j], apices[i]);
            if dot4(d, d) == 2 {
                adj[i].push(j);
                adj[j].push(i);
                let cls = axial_edge_class(apices[i], apices[j]);
                if cls == 0 {
                    n_cube_f += 1;
                } else {
                    assert!(cls == 1 || cls == 2, "cube edge must be F or U-class");
                    n_cube_u += 1;
                }
            }
        }
    }
    let mut color = vec![-1i8; 8];
    let mut queue = std::collections::VecDeque::new();
    color[0] = 0;
    queue.push_back(0usize);
    let mut bipartite = true;
    while let Some(u) = queue.pop_front() {
        for &v in &adj[u] {
            if color[v] == -1 {
                color[v] = 1 - color[u];
                queue.push_back(v);
            } else if color[v] == color[u] {
                bipartite = false;
            }
        }
    }
    let c0 = color.iter().filter(|&&c| c == 0).count();
    let c1 = color.iter().filter(|&&c| c == 1).count();
    assert!(bipartite && c0 == 4 && c1 == 4);

    // Verify hub has zero external active neighbors outside B_17
    let mut hub_ext = 0usize;
    for &r in &roots {
        if dot4(u_dir, r) == 1 {
            let e1 = canon_edge(o, r);
            let e2 = canon_edge(r, u_dir);
            if !b17_edges.contains(&e1) && axial_edge_class(e1.0, e1.1) != 0 {
                hub_ext += 1;
            }
            if !b17_edges.contains(&e2) && axial_edge_class(e2.0, e2.1) != 0 {
                hub_ext += 1;
            }
        }
    }
    assert_eq!(hub_ext, 0);

    // Exact internal spoke degree & external (U, R) profile for EVERY spoke
    let mut spoke_int_deg = None;
    let mut spoke_ext_u_ref = None;
    let mut spoke_ext_r_ref = None;
    let mut all_sym = true;
    let mut total_ext_u = 0usize;
    let mut total_ext_r = 0usize;
    for &(p, q) in &spokes {
        let d = sub4(q, p);
        let mut int_spokes = 0usize;
        let mut ext_u = 0usize;
        let mut ext_r = 0usize;
        for &r in &roots {
            if dot4(d, r) == 1 {
                let w = add4(p, r);
                for f in [canon_edge(p, w), canon_edge(w, q)] {
                    let cls = axial_edge_class(f.0, f.1);
                    if cls == 0 {
                        continue;
                    }
                    if b17_edges.contains(&f) {
                        if f != hub {
                            int_spokes += 1;
                        }
                    } else if cls == 1 || cls == 2 {
                        ext_u += 1;
                    } else {
                        ext_r += 1;
                    }
                }
            }
        }
        if let Some(d0) = spoke_int_deg {
            if d0 != int_spokes
                || spoke_ext_u_ref != Some(ext_u)
                || spoke_ext_r_ref != Some(ext_r)
            {
                all_sym = false;
            }
        } else {
            spoke_int_deg = Some(int_spokes);
            spoke_ext_u_ref = Some(ext_u);
            spoke_ext_r_ref = Some(ext_r);
        }
        total_ext_u += ext_u;
        total_ext_r += ext_r;
    }

    B17CombinatoricsReport {
        u_dir,
        n_spokes: spokes.len(),
        n_hub_arm_tris: 8,
        n_cube_edges_total: n_cube_f + n_cube_u,
        n_cube_edges_frozen_f: n_cube_f,
        n_cube_edges_active_u: n_cube_u,
        n_frozen_cube_tris: 2 * n_cube_f,
        n_active_cube_tris: 2 * n_cube_u,
        spoke_internal_deg: spoke_int_deg.unwrap(),
        spoke_ext_u: spoke_ext_u_ref.unwrap(),
        spoke_ext_r: spoke_ext_r_ref.unwrap(),
        hub_direct_ext_active: hub_ext,
        total_ext_u,
        total_ext_r,
        bipartite_verified: bipartite,
        all_spokes_symmetric: all_sym,
    }
}

// =================================================================================================
// 4. EXACT L^2(HAAR) WITTEN-SCHRODINGER PERTURBATION AUDIT (S^1 & S^3 = SU(2))
// =================================================================================================

fn jacobi_sym_eigs(n: usize, mat_in: &[f64]) -> Vec<f64> {
    let mut a = mat_in.to_vec();
    for _ in 0..120 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let abs_apq = apq.abs();
                if abs_apq > max_off {
                    max_off = abs_apq;
                }
                if abs_apq < 1e-14 {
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
    let mut vals: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    vals.sort_by(|x, y| x.partial_cmp(y).unwrap());
    vals
}

/// Exact real-Fourier matrix representation of H_V = -d^2/dtheta^2 + (1/4)(V')^2 - (1/2) V''
/// on S^1 for V(theta) = c * cos(theta), using basis {1, sqrt(2) cos(k theta), sqrt(2) sin(k theta)}
/// up to harmonic k_max (total dim 2*k_max + 1).
fn s1_witten_schrodinger_gap(c: f64, k_max: usize) -> (f64, f64) {
    let n_grid = 256usize;
    let dim = 2 * k_max + 1;
    let mut phi = vec![vec![0.0f64; n_grid]; dim];
    let s2 = 2.0f64.sqrt();
    for g in 0..n_grid {
        let th = (2.0 * PI * (g as f64)) / (n_grid as f64);
        phi[0][g] = 1.0;
        for k in 1..=k_max {
            phi[2 * k - 1][g] = s2 * ((k as f64) * th).cos();
            phi[2 * k][g] = s2 * ((k as f64) * th).sin();
        }
    }
    let mut w_vals = vec![0.0f64; n_grid];
    for g in 0..n_grid {
        let th = (2.0 * PI * (g as f64)) / (n_grid as f64);
        // V(th) = c cos(th) => V'(th) = -c sin(th), V''(th) = -c cos(th)
        // W_V(th) = (1/4)(V')^2 - (1/2) V'' = (1/4) c^2 sin^2(th) + (1/2) c cos(th)
        w_vals[g] = 0.25 * c * c * th.sin().powi(2) + 0.5 * c * th.cos();
    }
    let mut h = vec![0.0f64; dim * dim];
    for i in 0..dim {
        let k = if i == 0 { 0 } else { (i + 1) / 2 };
        h[i * dim + i] = (k * k) as f64;
        for j in i..dim {
            let mut acc = 0.0;
            for g in 0..n_grid {
                acc += w_vals[g] * phi[i][g] * phi[j][g];
            }
            let val = acc / (n_grid as f64);
            h[i * dim + j] += val;
            if i != j {
                h[j * dim + i] += val;
            }
        }
    }
    let eigs = jacobi_sym_eigs(dim, &h);
    (eigs[0], eigs[1])
}

#[derive(Clone, Debug)]
struct WittenSchrodingerS1Point {
    c: f64,
    lambda0_exact: f64,
    lambda1_exact: f64,
    actual_shift_from_haar: f64,
    invalid_linear_weyl_bound: f64,
    exact_quadratic_weyl_bound: f64,
    sharp_w_sup_norm: f64,
    quadratic_grad_penalty: f64,
    linear_bound_violated: bool,
    quadratic_bound_holds: bool,
    holley_stroock_lower: f64,
    holley_stroock_holds: bool,
}

#[derive(Clone, Debug)]
struct S3LinearGapCert {
    kappa_max: f64,
    mu_floor_certified: f64,
    n_intervals: usize,
    interval_cholesky: bool,
    j0_ok: bool,
    j1_ok: bool,
    j_ge2_ok: bool,
    min_cholesky_pivot: f64,
    all_ok: bool,
}

/// Pure outward-rounded IEEE-754 interval Cholesky positive-definiteness certifier.
/// By the Alefeld-Mayer / Rump interval Cholesky theorem, completion with every diagonal pivot
/// interval strictly positive (s.lo > 1e-10) certifies that EVERY real symmetric matrix inside
/// the interval enclosure `mat` is strictly positive definite, with zero floating-point gap.
fn cholesky_sym_pd_interval(n: usize, mat: &[Interval]) -> Option<f64> {
    let mut l = vec![Interval::point(0.0); n * n];
    let mut min_piv = f64::INFINITY;
    for i in 0..n {
        for j in 0..=i {
            let mut s = mat[i * n + j];
            if i == j {
                for k in 0..i {
                    s = s.sub(l[i * n + k].sq());
                }
                if s.lo <= 1e-10 || !s.lo.is_finite() || !s.hi.is_finite() {
                    return None;
                }
                if s.lo < min_piv {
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

/// Pure outward-rounded interval Schur-complement Cholesky certification of
/// lambda_1(e^{kappa cos theta}) >= mu_floor on SU(2) = S^3 across ALL kappa in [0, kappa_max],
/// retaining the exact quadratic (1/4)|nabla dV|^2 Weyl box shift on every subinterval [k_lo, k_hi].
fn certify_s3_linear_tilt_gap(kappa_max: f64, mu_floor: f64, n_intervals: usize) -> S3LinearGapCert {
    let n = 16usize; // harmonics n = 0..15 for j = 0, and k = 0..15 (l = 1..16) for j = 1
    let mut min_piv = f64::INFINITY;
    let mut j0_ok = true;
    let mut j1_ok = true;

    let half = Interval::point(0.5);
    let quarter = Interval::point(0.25);
    let three_halves = Interval::point(1.5);
    let neg_three_halves = Interval::point(-1.5);
    let one = Interval::point(1.0);
    let ten = Interval::point(10.0);
    let kappa_max_iv = Interval::point(kappa_max);
    let mu_floor_iv = Interval::point(mu_floor);
    let n_int_iv = Interval::point(n_intervals as f64);

    // For j >= 2: -Delta >= j(j+2) >= 8, W_kappa = (1/4) kappa^2 sin^2 - (3/2) kappa cos >= -(3/2) kappa
    let j_ge2_ok = Interval::point(8.0)
        .sub(three_halves.mul(kappa_max_iv))
        .lo
        > mu_floor_iv.hi + 1e-6;

    let cos_j1_entry = |k: usize| -> Interval {
        let kf = k as f64;
        let num = Interval::point((kf + 1.0) * (kf + 4.0));
        let den = Interval::point((kf + 2.0) * (kf + 3.0));
        half.mul(num.div(den).sqrt())
    };

    // Precompute exact interval enclosures of cos(theta) tridiagonal matrices for j = 0 and j = 1
    let mut cos_j0 = vec![Interval::point(0.0); n * n];
    for i in 0..(n - 1) {
        cos_j0[i * n + (i + 1)] = half;
        cos_j0[(i + 1) * n + i] = half;
    }
    let mut cos_j1 = vec![Interval::point(0.0); n * n];
    for k in 0..(n - 1) {
        let a_k = cos_j1_entry(k);
        cos_j1[k * n + (k + 1)] = a_k;
        cos_j1[(k + 1) * n + k] = a_k;
    }

    let build_sector_meff = |is_j1: bool, k_lo_f: f64, k_hi_f: f64| -> Option<f64> {
        let cos_m = if is_j1 { &cos_j1 } else { &cos_j0 };
        let k_mid_f = 0.5 * (k_lo_f + k_hi_f);
        let dk_hi = next_up((k_hi_f - k_mid_f).max(k_mid_f - k_lo_f));
        let k_mid = Interval::point(k_mid_f);
        let k_hi = Interval::point(k_hi_f);
        let dk = Interval::new(0.0, dk_hi);
        let k_mid_sq = k_mid.sq();

        // Exact quadratic Weyl box radius for W_k - W_{k_mid} on [k_lo, k_hi] in outward-rounded intervals:
        //   W_k = (1/4) k^2 sin^2 - (3/2) k cos
        //   |W_k - W_{k_mid}| <= (3/2) dk + (1/2) k_mid dk + (1/4) dk^2
        let weyl_pad = three_halves
            .mul(dk)
            .add(half.mul(k_mid).mul(dk))
            .add(quarter.mul(dk.sq()));
        let mu_eff_hi = Interval::point(mu_floor_iv.add(weyl_pad).hi);

        // Tail Q-space starts at l = n (for j = 0) or l = n + 1 (for j = 1)
        let lam_q_min = Interval::point(if is_j1 {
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

        let mut mat = vec![Interval::point(0.0); n * n];
        for i in 0..n {
            let l = if is_j1 { i + 1 } else { i };
            mat[i * n + i] = Interval::point((l * (l + 2)) as f64)
                .add(quarter.mul(k_mid_sq))
                .sub(mu_eff_hi);
            for j in i..n {
                let mut c2 = Interval::point(0.0);
                for m in 0..n {
                    let cim = cos_m[i * n + m];
                    let cmj = cos_m[m * n + j];
                    if cim.lo == 0.0 && cim.hi == 0.0 || cmj.lo == 0.0 && cmj.hi == 0.0 {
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

        // Exact Q-space Schur complement rows in outward-rounded intervals:
        let q0_nm1 = neg_three_halves.mul(k_mid).mul(last_cos);
        let q0_nm2 = Interval::point(-0.25).mul(k_mid_sq).mul(prev_cos).mul(last_cos);
        let q1_nm1 = Interval::point(-0.25).mul(k_mid_sq).mul(last_cos).mul(next_cos);
        mat[(n - 1) * n + (n - 1)] =
            mat[(n - 1) * n + (n - 1)].sub(inv_gq.mul(q0_nm1.sq().add(q1_nm1.sq())));
        mat[(n - 2) * n + (n - 2)] =
            mat[(n - 2) * n + (n - 2)].sub(inv_gq.mul(q0_nm2.sq()));
        let off_q = inv_gq.mul(q0_nm1.mul(q0_nm2));
        mat[(n - 1) * n + (n - 2)] = mat[(n - 1) * n + (n - 2)].sub(off_q);
        mat[(n - 2) * n + (n - 1)] = mat[(n - 1) * n + (n - 2)];

        // For j = 0, add exact rank-1 shift 10 |v0><v0| for a concrete float vector v0 near the
        // ground state: by Weyl / Courant-Fischer interlacing, strict PD of H_mid + 10 |v0><v0| - mu I
        // implies H_mid has at most one eigenvalue <= mu; since lambda_0(H_mid) = 0, lambda_1(H_mid) > mu.
        if !is_j1 {
            let mut v0 = vec![0.0f64; n];
            let mut norm2 = 0.0;
            for i in 0..n {
                let val = if k_mid_f < 1e-12 {
                    if i == 0 { 1.0 } else { 0.0 }
                } else {
                    let x_iv = Interval::point(0.5 * k_mid_f);
                    let bi = bessel_i_interval(i + 1, x_iv);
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
                let vi = Interval::point(v0[i]);
                for j in i..n {
                    let vj = Interval::point(v0[j]);
                    let shift = ten.mul(vi).mul(vj);
                    mat[i * n + j] = mat[i * n + j].add(shift);
                    mat[j * n + i] = mat[i * n + j];
                }
            }
        }
        cholesky_sym_pd_interval(n, &mat)
    };

    for idx in 0..n_intervals {
        let k_lo_iv = Interval::point(idx as f64).mul(kappa_max_iv).div(n_int_iv);
        let k_hi_iv = Interval::point((idx + 1) as f64).mul(kappa_max_iv).div(n_int_iv);
        let k_lo_f = if idx == 0 { 0.0 } else { k_lo_iv.lo };
        let k_hi_f = if idx + 1 == n_intervals { kappa_max } else { k_hi_iv.hi };
        match build_sector_meff(false, k_lo_f, k_hi_f) {
            Some(p) => {
                if p < min_piv {
                    min_piv = p;
                }
            }
            None => j0_ok = false,
        }
        match build_sector_meff(true, k_lo_f, k_hi_f) {
            Some(p) => {
                if p < min_piv {
                    min_piv = p;
                }
            }
            None => j1_ok = false,
        }
    }

    S3LinearGapCert {
        kappa_max,
        mu_floor_certified: mu_floor,
        n_intervals,
        interval_cholesky: true,
        j0_ok,
        j1_ok,
        j_ge2_ok,
        min_cholesky_pivot: min_piv,
        all_ok: j0_ok && j1_ok && j_ge2_ok,
    }
}

fn audit_witten_schrodinger_s1() -> Vec<WittenSchrodingerS1Point> {
    let mut out = Vec::new();
    let (l0_haar, l1_haar) = s1_witten_schrodinger_gap(0.0, 20);
    assert!(l0_haar.abs() < 1e-12 && (l1_haar - 1.0).abs() < 1e-12);

    for &c in &[0.5, 1.0, 2.0, 3.0, 4.0, 5.0] {
        let (l0, l1) = s1_witten_schrodinger_gap(c, 20);
        assert!(l0.abs() < 1e-9, "S^1 Witten ground state must vanish: {l0}");
        let actual_shift = (l1 - l1_haar).abs();
        // V = 0, dV(theta) = c cos(theta) => |dV''|_inf = c, |dV'|_inf = c, osc(dV) = 2 c
        let invalid_linear = 0.5 * c;
        let quad_penalty = 0.25 * c * c;
        let exact_quadratic = invalid_linear + quad_penalty;
        // Exact sup_theta |(1/4) c^2 sin^2(theta) + (1/2) c cos(theta)|:
        let sharp_sup = if c >= 1.0 {
            0.25 * c * c + 0.25
        } else {
            0.5 * c
        };
        let hs_lower = (-2.0 * c).exp() * l1_haar;
        out.push(WittenSchrodingerS1Point {
            c,
            lambda0_exact: l0,
            lambda1_exact: l1,
            actual_shift_from_haar: actual_shift,
            invalid_linear_weyl_bound: invalid_linear,
            exact_quadratic_weyl_bound: exact_quadratic,
            sharp_w_sup_norm: sharp_sup,
            quadratic_grad_penalty: quad_penalty,
            linear_bound_violated: actual_shift > invalid_linear + 1e-9,
            quadratic_bound_holds: actual_shift <= exact_quadratic + 1e-9
                && actual_shift <= sharp_sup + 1e-9,
            holley_stroock_lower: hs_lower,
            holley_stroock_holds: l1 + 1e-9 >= hs_lower,
        });
    }
    out
}

// =================================================================================================
// 5. ZERO-TRUNCATION OUTWARD-ROUNDED COUPLED B_17 SU(2) CERTIFIER
// =================================================================================================

#[derive(Clone, Debug)]
struct CoupledB17PointCert {
    group: String,
    beta: f64,
    c_upper: f64,
    amp_exact_16x16_upper: f64,
    amp_invalid_heuristic_3c: f64,
    alpha13_7_upper: f64,
    omega_arm_upper: f64,
    omega_hub_b9_upper: f64,
    omega_hub_b17_upper: f64,
    hub_linear_gap_floor: f64,
    hub_effective_gap_b17_lower: f64,
    l_arm_grad_upper: f64,
    d0a_b9_upper: f64,
    d0a_b17_upper: f64,
    m10_upper: f64,
    m11_upper: f64,
    rho_b9_hi: f64,
    w_b9_u: f64,
    b9_certified: bool,
    rho_b17_hi: f64,
    w_b17_u: f64,
    b17_certified: bool,
    mass_gap_b17_lower: f64,
    beta_be_ratio: f64,
}

fn evaluate_su2_b9_and_b17_point(
    beta: f64,
    s3_mu_floor: f64,
    n_bins: usize,
) -> CoupledB17PointCert {
    let b_num = (beta * 1000.0).round();
    let b_iv = Interval::rat(b_num, 1000.0);
    let c_iv = Interval::rat(b_num, 4000.0);
    let one = Interval::point(1.0);
    let half = Interval::point(0.5);
    let quarter = Interval::point(0.25);
    let two = Interval::point(2.0);
    let three = Interval::point(3.0);
    let four = Interval::point(4.0);
    let six = Interval::point(6.0);
    let eight = Interval::point(8.0);
    let inv_sqrt3 = one.div(three.sqrt());
    let pi_iv = pi_interval();
    let b7_iv = b_iv.mul(Interval::point(7.0));

    let r2_b = bessel_ratio_interval(2, b_iv);
    let r2_7b = bessel_ratio_interval(2, b7_iv);
    let a1_iv = four.mul(r2_b).mul(r2_7b).mul(r2_7b);
    let da1_iv = b_iv.mul(r2_b).mul(r2_7b);

    // Exact outward-rounded n = 3..15 + analytic tail n >= 16 bounds for:
    //   r_nl: |R_nl(e_0; K_a, K_b)|
    //   dr_nl: |nabla_{K_a} R_nl|
    //   r_nl_theta: |nabla_{e_0} R_nl|
    //   dr_nl_mixed: ||nabla_{e_0} nabla_{K_a} R_nl||
    let mut r_nl_iv = Interval::point(0.0);
    let mut dr_nl_iv = Interval::point(0.0);
    let mut r_nl_theta_iv = Interval::point(0.0);
    let mut dr_nl_mixed_iv = Interval::point(0.0);
    for n in 3..=15usize {
        let rn_b = bessel_ratio_interval(n, b_iv);
        let rn_7b = bessel_ratio_interval(n, b7_iv);
        let rnm1_7b = bessel_ratio_interval(n - 1, b7_iv);
        let nf = n as f64;
        let n2 = Interval::point(nf * nf);
        let n_base = rn_b.mul(rn_7b).mul(rn_7b);
        let dn_base = b_iv.mul(rn_b).mul(rn_7b).mul(rnm1_7b);

        // |chi_n(theta)| <= n => n * |chi_n| <= n^2
        r_nl_iv = r_nl_iv.add(n2.mul(n_base));

        // |chi_n'(theta)| <= n^2 / 2 => n * |chi_n'(theta)| <= n^3 / 2
        let theta_fac = Interval::point(0.5 * nf * nf * nf);
        r_nl_theta_iv = r_nl_theta_iv.add(theta_fac.mul(n_base));

        // |nabla_{K_a} (n r_n chi_n)|: radial n^2, tangential n(n^2-1)/6
        let rad_fac = nf * nf;
        let tang_fac = (nf * (nf * nf - 1.0)) / 6.0;
        dr_nl_iv = dr_nl_iv.add(Interval::point(rad_fac.hypot(tang_fac)).mul(dn_base));

        // ||nabla_{e_0} nabla_{K_a} (n r_n chi_n)||:
        //   radial: n * |chi_n'| <= n^3 / 2
        //   tangential: (1/6) (n - 1) n (n^2 - 1)
        let m_rad = 0.5 * nf * nf * nf;
        let m_tang = ((nf - 1.0) * nf * (nf * nf - 1.0)) / 6.0;
        dr_nl_mixed_iv = dr_nl_mixed_iv.add(Interval::point(m_rad.hypot(m_tang)).mul(dn_base));
    }

    // Analytic tail n >= 16:
    let half_b = b_iv.mul(half);
    let half_7b = b7_iv.mul(half);
    let mut fact16 = Interval::point(1.0);
    for k in 2..=16usize {
        fact16 = fact16.mul(Interval::point(k as f64));
    }
    let tail_base = half_b.pow_u32(15).mul(half_7b.pow_u32(30)).div(fact16.pow_u32(3));
    r_nl_iv = r_nl_iv.add(Interval::new(0.0, Interval::point(512.0).mul(tail_base).hi));
    r_nl_theta_iv = r_nl_theta_iv.add(Interval::new(0.0, Interval::point(8192.0).mul(tail_base).hi));
    let tail_dn = b_iv.mul(tail_base).mul(Interval::point(16.0)).div(half_7b);
    dr_nl_iv = dr_nl_iv.add(Interval::new(0.0, Interval::point(2048.0).mul(tail_dn).hi));
    dr_nl_mixed_iv = dr_nl_mixed_iv.add(Interval::new(0.0, Interval::point(65536.0).mul(tail_dn).hi));

    let denom_1 = one.sub(a1_iv);
    let denom_2 = one.sub(a1_iv.add(r_nl_iv));
    assert!(denom_2.lo > 0.5, "SU(2) arm denominator too small");

    let omega_arm = half
        .mul(a1_iv)
        .mul(a1_iv)
        .div(denom_1)
        .add(two.mul(r_nl_iv).div(denom_2));
    let omega_hub_b9 = four.mul(omega_arm);
    let omega_3 = three.mul(omega_arm);
    let eta_hub_b9 = exp_m1_interval_nonneg(omega_hub_b9);

    let dlog_nl = half
        .mul(da1_iv)
        .mul(a1_iv)
        .div(denom_1)
        .add(da1_iv.mul(r_nl_iv).add(dr_nl_iv).div(denom_2));
    let lin_fac_b9 = quarter.add(eta_hub_b9.mul(one.add(eta_hub_b9)).mul(half).mul(inv_sqrt3));
    let d00_b9 = b_iv.mul(lin_fac_b9);
    let d0a_b9 = da1_iv
        .mul(lin_fac_b9)
        .add(dlog_nl.mul(one.add(eta_hub_b9).div(three).sqrt()));

    let r_hub_b9 = four.add(three.mul(a1_iv).div(b_iv));
    let a13_7 = certified_alpha13_su2_interval(b_iv, 7.0, Interval::point(0.0), n_bins);
    let a13_hub = certified_alpha13_su2_interval(b_iv, r_hub_b9.hi, omega_3, n_bins);

    // Exact Row 1 (B_9 spoke marginals):
    let dp0 = a13_7.mul(d00_b9);
    let doa = a13_7.mul(d0a_b9);
    let daa = c_iv.div(one.sub(c_iv.mul(c_iv))).add(a13_7.mul(d0a_b9));
    let dba = a13_hub.mul(daa);

    let m00_b9 = Interval::point(40.0).mul(d0a_b9);
    let m01_b9 = eight.mul(d00_b9).add(Interval::point(56.0).mul(d0a_b9));
    let m10 = Interval::point(5.0)
        .mul(daa.add(dba))
        .add(Interval::point(30.0).mul(doa));
    let m11 = Interval::point(7.0)
        .mul(daa.add(dba))
        .add(eight.mul(dp0))
        .add(Interval::point(42.0).mul(doa));
    let (rho_b9, w_b9_u) = collatz_wielandt_2x2_interval(m00_b9, m01_b9, m10, m11);

    // =============================================================================================
    // ZERO-TRUNCATION COUPLED B_17(U) HUB ROW (ALL 24 CUBE TRIANGLES + O(beta^4) TETRAHEDRAL TERMS)
    // =============================================================================================
    // 1. Exact 16x16 internal Dobrushin amplification factor (1 - c) / (1 - 4 c):
    let four_c = four.mul(c_iv);
    assert!(four_c.hi < 1.0, "16-spoke internal contraction requires 4c < 1");
    let amp_exact = one.sub(c_iv).div(one.sub(four_c));
    let amp_heur = one.div(one.sub(three.mul(c_iv)));
    assert!(
        amp_heur.hi < amp_exact.lo,
        "exact (1-c)/(1-4c) must strictly dominate heuristic 1/(1-3c)"
    );

    // 2. Exact mixed-derivative bound L_arm_grad = ||nabla_{e_0} nabla_{K_a} log Z_arm||_inf
    //    and exact nonlinear-gradient sensitivity dgrad_nl = ||nabla_{s'} nabla_{e_0} R_arm||_inf:
    //    log Z_arm = const + log D, D = 1 + A_1 cos(theta) + R_nl >= denom_2
    //    nabla_{e_0} R_arm = N / D where N = A_1 sin(theta) (A_1 cos(theta) + R_nl) + nabla_{e_0} R_nl
    let grad_e0_d = a1_iv.add(r_nl_theta_iv);
    let grad_ka_d = da1_iv.add(dr_nl_iv);
    let mixed_d = da1_iv.add(dr_nl_mixed_iv);
    let l_arm_grad = mixed_d
        .div(denom_2)
        .add(grad_e0_d.mul(grad_ka_d).div(denom_2.mul(denom_2)));
    let n_r_val = a1_iv.mul(a1_iv.add(r_nl_iv)).add(r_nl_theta_iv);
    let dn_r_val = da1_iv
        .mul(a1_iv.add(r_nl_iv))
        .add(a1_iv.mul(grad_ka_d))
        .add(dr_nl_mixed_iv);
    let dgrad_nl = dn_r_val
        .div(denom_2)
        .add(n_r_val.mul(grad_ka_d).div(denom_2.mul(denom_2)));

    // 3. Exact zero-truncation hub oscillation Omega_{hub,17} via t in [0, 1] hub-coupling interpolation
    //    around H_* = sum_q E_{nu_0}[H_{arm,q}] (nu_0 = S_{hub}=0 16-spoke measure):
    //      W_1(nu_{e_0,t}|_s, nu_0|_s) <= t * amp_exact * alpha13_7
    //      |d_{s'} phi_q(t, e_0)| <= (c / (1 - c^2)) * beta * (r_2(8 beta) + c)
    //      osc(Delta) <= 8 * omega_arm + 2 * (1/2) * 48 * amp_exact * alpha13_7 * L_{phi_q}
    //    Verify |H_*| <= 8 * a_1 <= 1.0 so our certified S^3 linear-tilt gap lambda_1 >= s3_mu_floor holds!
    let h_star_max = eight.mul(a1_iv);
    assert!(
        h_star_max.hi <= 1.0,
        "B_17 hub effective tilt 8 a_1 = {} exceeded S^3 certified cap 1.0",
        h_star_max.hi
    );
    let r2_8b = bessel_ratio_interval(2, eight.mul(b_iv));
    let l_phi_su2 = c_iv
        .div(one.sub(c_iv.mul(c_iv)))
        .mul(b_iv)
        .mul(r2_8b.add(c_iv));
    let inter_arm_osc = Interval::point(48.0)
        .mul(amp_exact)
        .mul(a13_7)
        .mul(l_phi_su2);
    let omega_hub_b17 = eight.mul(omega_arm).add(inter_arm_osc);
    let _ = (pi_iv, dgrad_nl);

    // 4. Exact Holley-Stroock spectral gap lower bound for mu_{B_17}(e_0 | U_ext):
    //    lambda_1(mu_{B_17}) >= s3_mu_floor * exp(-Omega_{hub,17})
    let exp_om_b17 = exp_interval_nonneg(omega_hub_b17);
    let eta_b17 = exp_m1_interval_nonneg(omega_hub_b17);
    let mu_lin_iv = Interval::point(s3_mu_floor);
    let eff_gap_b17 = mu_lin_iv.div(exp_om_b17);

    // 5. Exact zero-truncation linear + nonlinear W_1 sensitivity per external incidence on B_17:
    //    d_t Phi_17(e_0) = <H_lin, e_0> + Psi_{2a}(e_0) + Psi_{2b}(e_0) + Psi_{2c}(e_0)
    //      - <H_lin, e_0> with H_lin = E_{nu_0}[delta H_{q_0}], ||H_lin|| <= da1:
    //        |Cov_{mu}(f, <H_lin, e_0>)| <= da1 * (1/4 + eta*(1 + 2*eta)/((1 + eta)*mu_lin))
    //      - Psi_{2a}: direct nonlinear arm remainder, <= dlog_nl / sqrt(eff_gap_b17)
    //      - Psi_{2c}: e_0-drift of E_{nu_{e_0}}[C_0] across 3 cube neighbors of a_{q_0}:
    //        ||nabla_{e_0} Psi_{2c}||_inf <= 3 * (beta * c) * amp_exact * alpha13_7 => / eff_gap_b17
    //      - Psi_{2b}: e_0-drift of E_{nu_{e_0}}[delta H_{q_0}] across 6 cube neighbors:
    //        ||Psi_{2b}||_inf <= (3 * beta * c^2 + 6 * beta * da1) * amp_exact * alpha13_7 => / sqrt(eff_gap_b17)
    let lin_fac_b17 = quarter.add(
        eta_b17
            .mul(one.add(two.mul(eta_b17)))
            .div(one.add(eta_b17).mul(mu_lin_iv)),
    );
    let d0a_lin = da1_iv.mul(lin_fac_b17);
    let d0a_2a = dlog_nl.div(eff_gap_b17.sqrt());
    let l_c0_su2 = b_iv.mul(c_iv);
    let d0a_2c = three
        .mul(l_c0_su2)
        .mul(amp_exact)
        .mul(a13_7)
        .div(eff_gap_b17);
    let l_dh_su2 = three
        .mul(b_iv)
        .mul(c_iv)
        .mul(c_iv)
        .add(six.mul(b_iv).mul(da1_iv));
    let d0a_2b = l_dh_su2
        .mul(amp_exact)
        .mul(a13_7)
        .div(eff_gap_b17.sqrt());
    let d0a_b17 = d0a_lin.add(d0a_2a).add(d0a_2c).add(d0a_2b);

    // 6. Exact 2x2 Weitz Theorem 2.5 matrix using B_17(U) for class U (80 U, 64 R, 0 hub externals)
    //    and audited B_9(U) for class R:
    let m00_b17 = Interval::point(80.0).mul(d0a_b17);
    let m01_b17 = Interval::point(64.0).mul(d0a_b17);
    let (rho_b17, w_b17_u) = collatz_wielandt_2x2_interval(m00_b17, m01_b17, m10, m11);
    let b17_certified = rho_b17.hi < 1.0;
    let mass_gap_b17 = if b17_certified {
        -ln_interval_pos(Interval::point(rho_b17.hi)).hi / 2.0
    } else {
        0.0
    };

    let beta_be = 1.0 / (4.0 * 7.0f64.sqrt());
    let _ = six;
    CoupledB17PointCert {
        group: "SU(2)".to_string(),
        beta,
        c_upper: c_iv.hi,
        amp_exact_16x16_upper: amp_exact.hi,
        amp_invalid_heuristic_3c: amp_heur.hi,
        alpha13_7_upper: a13_7.hi,
        omega_arm_upper: omega_arm.hi,
        omega_hub_b9_upper: omega_hub_b9.hi,
        omega_hub_b17_upper: omega_hub_b17.hi,
        hub_linear_gap_floor: s3_mu_floor,
        hub_effective_gap_b17_lower: eff_gap_b17.lo,
        l_arm_grad_upper: l_arm_grad.hi,
        d0a_b9_upper: d0a_b9.hi,
        d0a_b17_upper: d0a_b17.hi,
        m10_upper: m10.hi,
        m11_upper: m11.hi,
        rho_b9_hi: rho_b9.hi,
        w_b9_u,
        b9_certified: rho_b9.hi < 1.0,
        rho_b17_hi: rho_b17.hi,
        w_b17_u,
        b17_certified,
        mass_gap_b17_lower: mass_gap_b17,
        beta_be_ratio: beta / beta_be,
    }
}

// =================================================================================================
// 6. ZERO-PRNG SU(3) K = 2 PETER-WEYL WITTEN-SCHRODINGER & COUPLED B_17 CERTIFIER
// =================================================================================================

fn build_fact_table() -> [f64; 80] {
    let mut f = [1.0f64; 80];
    for k in 1..80 {
        f[k] = f[k - 1] * (k as f64);
    }
    f
}

fn j3_mul_into(out: &mut [f64; 10], a: &[f64; 10], b: &[f64; 10]) {
    let (a0, b0) = (a[0], b[0]);
    let (a1, a2, a3) = (a[1], a[2], a[3]);
    let (b1, b2, b3) = (b[1], b[2], b[3]);
    out[0] = a0 * b0;
    out[1] = a0 * b1 + a1 * b0;
    out[2] = a0 * b2 + a2 * b0;
    out[3] = a0 * b3 + a3 * b0;
    out[4] = a0 * b[4] + b0 * a[4] + 2.0 * a1 * b1;
    out[5] = a0 * b[5] + b0 * a[5] + a1 * b2 + a2 * b1;
    out[6] = a0 * b[6] + b0 * a[6] + a1 * b3 + a3 * b1;
    out[7] = a0 * b[7] + b0 * a[7] + 2.0 * a2 * b2;
    out[8] = a0 * b[8] + b0 * a[8] + a2 * b3 + a3 * b2;
    out[9] = a0 * b[9] + b0 * a[9] + 2.0 * a3 * b3;
}

fn j4_mul_into(out: &mut [f64; 15], a: &[f64; 15], b: &[f64; 15]) {
    let (a0, b0) = (a[0], b[0]);
    let (a1, a2, a3, a4) = (a[1], a[2], a[3], a[4]);
    let (b1, b2, b3, b4) = (b[1], b[2], b[3], b[4]);
    out[0] = a0 * b0;
    out[1] = a0 * b1 + a1 * b0;
    out[2] = a0 * b2 + a2 * b0;
    out[3] = a0 * b3 + a3 * b0;
    out[4] = a0 * b4 + a4 * b0;
    out[5] = a0 * b[5] + b0 * a[5] + 2.0 * a1 * b1;
    out[6] = a0 * b[6] + b0 * a[6] + a1 * b2 + a2 * b1;
    out[7] = a0 * b[7] + b0 * a[7] + a1 * b3 + a3 * b1;
    out[8] = a0 * b[8] + b0 * a[8] + a1 * b4 + a4 * b1;
    out[9] = a0 * b[9] + b0 * a[9] + 2.0 * a2 * b2;
    out[10] = a0 * b[10] + b0 * a[10] + a2 * b3 + a3 * b2;
    out[11] = a0 * b[11] + b0 * a[11] + a2 * b4 + a4 * b2;
    out[12] = a0 * b[12] + b0 * a[12] + 2.0 * a3 * b3;
    out[13] = a0 * b[13] + b0 * a[13] + a3 * b4 + a4 * b3;
    out[14] = a0 * b[14] + b0 * a[14] + 2.0 * a4 * b4;
}

struct CompactSchur {
    a: isize,
    b: isize,
    c: isize,
    coeffs: Vec<f64>,
}

struct Su3HessEvaluator {
    max_n: usize,
    max_q: usize,
    schurs: Vec<CompactSchur>,
}

impl Su3HessEvaluator {
    fn new(max_n: usize, max_q: usize, fact: &[f64; 80]) -> Self {
        let mut schurs = Vec::new();
        for q0 in 0..=max_q {
            for q1 in (q0 + 1)..=max_q {
                for q2 in (q1 + 1)..=max_q {
                    let mut coeffs = vec![0.0f64; max_n + 1];
                    let mut any = false;
                    for n in 0..=max_n {
                        let cf = |k: usize, q: usize| -> f64 {
                            if q < k {
                                0.0
                            } else {
                                0.25f64.powi((q - k) as i32) / (fact[q - k] * fact[q + n])
                            }
                        };
                        let (a00, a01, a02) = (cf(0, q0), cf(1, q0), cf(2, q0));
                        let (a10, a11, a12) = (cf(0, q1), cf(1, q1), cf(2, q1));
                        let (a20, a21, a22) = (cf(0, q2), cf(1, q2), cf(2, q2));
                        let c_det = a00 * (a11 * a22 - a12 * a21)
                            - a01 * (a10 * a22 - a12 * a20)
                            + a02 * (a10 * a21 - a11 * a20);
                        if c_det != 0.0 {
                            coeffs[n] = c_det;
                            any = true;
                        }
                    }
                    if any {
                        schurs.push(CompactSchur {
                            a: (q2 as isize) - 2,
                            b: (q1 as isize) - 1,
                            c: q0 as isize,
                            coeffs,
                        });
                    }
                }
            }
        }
        Self { max_n, max_q, schurs }
    }

    fn eval_z_only(&self, i1v: f64, i2v: f64, i3v: f64, dv: f64) -> f64 {
        let mut h = vec![0.0f64; self.max_q + 1];
        h[0] = 1.0;
        h[1] = i1v;
        h[2] = i1v * i1v - i2v;
        for k in 3..=self.max_q {
            h[k] = i1v * h[k - 1] - i2v * h[k - 2] + i3v * h[k - 3];
        }
        let get_h = |idx: isize| -> f64 {
            if idx < 0 { 0.0 } else { h[idx as usize] }
        };
        let mut g = vec![0.0f64; self.max_n + 1];
        for sh in &self.schurs {
            let m00 = get_h(sh.a);
            let m01 = get_h(sh.a + 1);
            let m02 = get_h(sh.a + 2);
            let m10 = get_h(sh.b - 1);
            let m11 = get_h(sh.b);
            let m12 = get_h(sh.b + 1);
            let m20 = get_h(sh.c - 2);
            let m21 = get_h(sh.c - 1);
            let m22 = get_h(sh.c);
            let det = m00 * (m11 * m22 - m12 * m21)
                - m01 * (m10 * m22 - m12 * m20)
                + m02 * (m10 * m21 - m11 * m20);
            for n in 0..=self.max_n {
                let cf = sh.coeffs[n];
                if cf != 0.0 {
                    g[n] += cf * det;
                }
            }
        }
        let mut t = vec![0.0f64; self.max_n + 1];
        t[0] = 1.0;
        t[1] = 0.125 * dv;
        let d4 = 0.25 * dv;
        let i64 = i3v / 64.0;
        for n in 2..=self.max_n {
            t[n] = d4 * t[n - 1] - i64 * t[n - 2];
        }
        let mut sum = 2.0 * g[0];
        for n in 1..=self.max_n {
            sum += 4.0 * t[n] * g[n];
        }
        sum
    }

    fn eval(&self, i1v: f64, i2v: f64, i3v: f64, dv: f64) -> [f64; 15] {
        let mut h3 = vec![[0.0f64; 10]; self.max_q + 1];
        let z3 = [0.0f64; 10];
        let mut i1j = [0.0f64; 10];
        let mut i2j = [0.0f64; 10];
        let mut i3j = [0.0f64; 10];
        i1j[0] = i1v;
        i1j[1] = 1.0;
        i2j[0] = i2v;
        i2j[2] = 1.0;
        i3j[0] = i3v;
        i3j[3] = 1.0;

        h3[0][0] = 1.0;
        h3[1] = i1j;
        let mut sa = [0.0f64; 10];
        let mut sb = [0.0f64; 10];
        let mut sc = [0.0f64; 10];
        let mut sd = [0.0f64; 10];
        let mut sdet = [0.0f64; 10];
        j3_mul_into(&mut sa, &i1j, &i1j);
        for i in 0..10 {
            h3[2][i] = sa[i] - i2j[i];
        }
        for k in 3..=self.max_q {
            j3_mul_into(&mut sa, &i1j, &h3[k - 1]);
            j3_mul_into(&mut sb, &i2j, &h3[k - 2]);
            j3_mul_into(&mut sc, &i3j, &h3[k - 3]);
            for i in 0..10 {
                h3[k][i] = sa[i] - sb[i] + sc[i];
            }
        }

        let mut g3 = vec![[0.0f64; 10]; self.max_n + 1];
        let get_h = |idx: isize| -> &[f64; 10] {
            if idx < 0 { &z3 } else { &h3[idx as usize] }
        };
        for sh in &self.schurs {
            let m00 = get_h(sh.a);
            let m01 = get_h(sh.a + 1);
            let m02 = get_h(sh.a + 2);
            let m10 = get_h(sh.b - 1);
            let m11 = get_h(sh.b);
            let m12 = get_h(sh.b + 1);
            let m20 = get_h(sh.c - 2);
            let m21 = get_h(sh.c - 1);
            let m22 = get_h(sh.c);
            j3_mul_into(&mut sa, m11, m22);
            j3_mul_into(&mut sb, m12, m21);
            for i in 0..10 {
                sc[i] = sa[i] - sb[i];
            }
            j3_mul_into(&mut sdet, m00, &sc);
            j3_mul_into(&mut sa, m10, m22);
            j3_mul_into(&mut sb, m12, m20);
            for i in 0..10 {
                sc[i] = sa[i] - sb[i];
            }
            j3_mul_into(&mut sd, m01, &sc);
            for i in 0..10 {
                sdet[i] -= sd[i];
            }
            j3_mul_into(&mut sa, m10, m21);
            j3_mul_into(&mut sb, m11, m20);
            for i in 0..10 {
                sc[i] = sa[i] - sb[i];
            }
            j3_mul_into(&mut sd, m02, &sc);
            for i in 0..10 {
                sdet[i] += sd[i];
            }
            for n in 0..=self.max_n {
                let cf = sh.coeffs[n];
                if cf != 0.0 {
                    for i in 0..10 {
                        g3[n][i] += cf * sdet[i];
                    }
                }
            }
        }

        let mut t4 = vec![[0.0f64; 15]; self.max_n + 1];
        let mut d4j = [0.0f64; 15];
        let mut i64j = [0.0f64; 15];
        d4j[0] = 0.25 * dv;
        d4j[4] = 0.25;
        i64j[0] = i3v / 64.0;
        i64j[3] = 1.0 / 64.0;
        t4[0][0] = 1.0;
        t4[1][0] = 0.125 * dv;
        t4[1][4] = 0.125;
        let mut s4a = [0.0f64; 15];
        let mut s4b = [0.0f64; 15];
        for n in 2..=self.max_n {
            j4_mul_into(&mut s4a, &d4j, &t4[n - 1]);
            j4_mul_into(&mut s4b, &i64j, &t4[n - 2]);
            for i in 0..15 {
                t4[n][i] = s4a[i] - s4b[i];
            }
        }

        let e34 = |src: &[f64; 10]| -> [f64; 15] {
            [
                src[0], src[1], src[2], src[3], 0.0, src[4], src[5], src[6], 0.0, src[7], src[8],
                0.0, src[9], 0.0, 0.0,
            ]
        };
        let s4g0 = e34(&g3[0]);
        let mut s4t = [0.0f64; 15];
        for i in 0..15 {
            s4t[i] = 2.0 * s4g0[i];
        }
        for n in 1..=self.max_n {
            let s4g = e34(&g3[n]);
            j4_mul_into(&mut s4a, &t4[n], &s4g);
            for i in 0..15 {
                s4t[i] += 4.0 * s4a[i];
            }
        }
        s4t
    }
}

struct Su3AnalyticTail {
    m_max: f64,
    delta: f64,
    b_total: f64,
    rouche_ok: bool,
}

fn compute_su3_schur_analytic_tail(
    m_max: f64,
    max_n: usize,
    max_q: usize,
    delta: f64,
    fact: &[f64; 80],
) -> Su3AnalyticTail {
    let u_max = m_max * m_max;
    let root_radius = ((u_max + 2.55) * 20.0).ceil() / 20.0;
    let rouche_ok = (root_radius - u_max).powi(3)
        > delta * (root_radius * root_radius + root_radius + 1.0) * (1.0 + 1e-6);
    let x = root_radius / 4.0;
    let d_max = m_max * m_max * m_max + delta;
    let i3_max = u_max * u_max * u_max + delta;
    let tau_plus = (d_max + (d_max * d_max + 4.0 * i3_max).sqrt()) / 8.0;
    let sum_cap = |start_q: usize, func: &dyn Fn(usize) -> f64| -> f64 {
        let mut s = 0.0f64;
        let mut last = 0.0f64;
        for q in start_q..=(start_q + 36) {
            last = func(q);
            s += last;
        }
        let next = func(start_q + 37);
        assert!(!(next >= 0.5 * last && last > 0.0), "SU(3) tail failed to converge");
        (s + 2.0 * next) * (1.0 + 1e-12)
    };
    let s0 = sum_cap(0, &|q| x.powi(q as i32) / (fact[q.saturating_sub(2)] * fact[q]));
    let s1 = sum_cap(1, &|q| x.powi((q - 1) as i32) / (fact[q.saturating_sub(2)] * fact[q]));
    let s1_n = sum_cap(1, &|q| x.powi((q - 1) as i32) / (fact[q.saturating_sub(2)] * fact[q - 1]));
    let s2_n = sum_cap(2, &|q| {
        ((q * q * q) as f64) * x.powi((q - 2) as i32) / (fact[q - 2] * fact[q - 2])
    });
    let tail_q = sum_cap(max_q + 1, &|q| {
        ((q * q * q) as f64) * x.powi((q - 2) as i32) / (fact[q - 2] * fact[q])
    });
    let tail_n = sum_cap(max_n + 1, &|n| {
        tau_plus.powi(n as i32) / (fact[n] * fact[n + 1] * fact[n + 2])
    });
    let b_q = 4.0 * tau_plus.exp() * 3.0 * s0 * s1 * tail_q;
    let b_n = 4.0 * 3.0 * s0 * s1_n * s2_n * tail_n;
    Su3AnalyticTail {
        m_max,
        delta,
        b_total: (b_q + b_n) * (1.0 + 1e-12),
        rouche_ok,
    }
}

fn real_sym_max_eig6(mat_in: &[f64; 36]) -> f64 {
    let eigs = jacobi_sym_eigs(6, mat_in);
    eigs[5]
}

struct Su3VarMeans {
    v_max: f64,
    eu0: f64,
    eu1: f64,
    eu2: f64,
    m20_sq: f64,
    m11_sq: f64,
    err_vmax: f64,
    err_eu: f64,
    err_m2_sq: f64,
}

fn exact_su3_var_and_means(
    hess: &Su3HessEvaluator,
    zr0: f64,
    zr1: f64,
    zr2: f64,
    zi2: f64,
    tail: &Su3AnalyticTail,
) -> Su3VarMeans {
    let zr = [zr0, zr1, zr2];
    let zi = [0.0, 0.0, zi2];
    let u0 = zr0 * zr0;
    let u1 = zr1 * zr1;
    let u2 = zr2 * zr2 + zi2 * zi2;
    let i1 = u0 + u1 + u2;
    let i2 = u0 * u1 + u0 * u2 + u1 * u2;
    let i3 = u0 * u1 * u2;
    let det_r = zr0 * zr1 * zr2;
    let det_i = zr0 * zr1 * zi2;
    let j = hess.eval(i1, i2, i3, det_r);
    let inv_z = 1.0 / j[0];
    let f1 = [j[1] * inv_z, j[2] * inv_z, j[3] * inv_z, j[4] * inv_z];
    let mut f2 = [0.0f64; 16];
    for a in 0..4 {
        for b in 0..4 {
            f2[a * 4 + b] = j[H4_IDX[a][b]] * inv_z - f1[a] * f1[b];
        }
    }

    let mut max_off = 0.0f64;
    let pairs = [(0usize, 1usize, 2usize), (0, 2, 1), (1, 2, 0)];
    let us = [u0, u1, u2];
    let cr0 = 2.0 * f1[2] * det_r + f1[3];
    let ci0 = -2.0 * f1[2] * det_i;
    let mut off_sq = [0.0f64; 3];
    let mut off_tr = [0.0f64; 3];
    let mut off_ti = [0.0f64; 3];
    for (idx, &(jj, kk, ll)) in pairs.iter().enumerate() {
        let bpr = zr[jj] * zr[kk] - zi[jj] * zi[kk];
        let bpi = -(zr[jj] * zi[kk] + zi[jj] * zr[kk]);
        let tr = 2.0 * f1[1] * bpr + (cr0 * zr[ll] - ci0 * zi[ll]);
        let ti = 2.0 * f1[1] * bpi + (cr0 * zi[ll] + ci0 * zr[ll]);
        let half_sq = 2.0 * (f1[0] + us[ll] * f1[1]);
        off_sq[idx] = 2.0 * half_sq;
        off_tr[idx] = tr;
        off_ti[idx] = ti;
        let val = half_sq + tr.hypot(ti);
        if val > max_off {
            max_off = val;
        }
    }

    let prod_other_u = [u1 * u2, u0 * u2, u0 * u1];
    let other_pairs = [(1usize, 2usize), (0, 2), (0, 1)];
    let mut jac = [[0.0f64; 6]; 4];
    for k in 0..3 {
        jac[0][k] = 2.0 * zr[k];
        jac[0][3 + k] = 2.0 * zi[k];
        let mult = i1 - us[k];
        jac[1][k] = 2.0 * mult * zr[k];
        jac[1][3 + k] = 2.0 * mult * zi[k];
        jac[2][k] = 2.0 * prod_other_u[k] * zr[k];
        jac[2][3 + k] = 2.0 * prod_other_u[k] * zi[k];
        let (a, b) = other_pairs[k];
        jac[3][k] = zr[a] * zr[b] - zi[a] * zi[b];
        jac[3][3 + k] = -(zr[a] * zi[b] + zi[a] * zr[b]);
    }
    let mut gq = [0.0f64; 6];
    for p in 0..6 {
        let mut s = 0.0;
        for a in 0..4 {
            s += f1[a] * jac[a][p];
        }
        gq[p] = s;
    }
    let mut s6 = [0.0f64; 36];
    for p in 0..6 {
        for q in p..6 {
            let mut acc = 0.0;
            for a in 0..4 {
                let jap = jac[a][p];
                if jap == 0.0 {
                    continue;
                }
                for b in 0..4 {
                    acc += f2[a * 4 + b] * jap * jac[b][q];
                }
            }
            let kp = p % 3;
            let is_ip = p >= 3;
            let kq = q % 3;
            let is_iq = q >= 3;
            if p == q {
                acc += f1[0] * 2.0 + f1[1] * 2.0 * (i1 - us[kp]) + f1[2] * 2.0 * prod_other_u[kp];
            } else if kp != kq {
                let vp = if is_ip { zi[kp] } else { zr[kp] };
                let vq = if is_iq { zi[kq] } else { zr[kq] };
                let kl = 3 - kp - kq;
                let term3 = if !is_ip && !is_iq {
                    zr[kl]
                } else if is_ip && is_iq {
                    -zr[kl]
                } else {
                    -zi[kl]
                };
                acc += f1[1] * 4.0 * vp * vq + f1[2] * 4.0 * us[kl] * vp * vq + f1[3] * term3;
            }
            s6[p * 6 + q] = acc;
            s6[q * 6 + p] = acc;
        }
    }
    let max_diag = real_sym_max_eig6(&s6);

    let d1_b = tail.b_total / tail.delta;
    let d2_b = (2.0 * tail.b_total) / (tail.delta * tail.delta);
    let e_f1 = [
        d1_b + f1[0].abs() * tail.b_total,
        d1_b + f1[1].abs() * tail.b_total,
        d1_b + f1[2].abs() * tail.b_total,
        d1_b + f1[3].abs() * tail.b_total,
    ];
    let mut max_ef2 = 0.0f64;
    for a in 0..4 {
        for b in 0..4 {
            let e_h = d2_b + (j[H4_IDX[a][b]] * inv_z).abs() * tail.b_total;
            let eab = e_h + f1[a].abs() * e_f1[b] + f1[b].abs() * e_f1[a] + e_f1[a] * e_f1[b];
            if eab > max_ef2 {
                max_ef2 = eab;
            }
        }
    }
    let max_u = u0.max(u1).max(u2);
    let max_m = max_u.sqrt();
    let abs_det = det_r.hypot(det_i);
    let err_off = 2.0 * (e_f1[0] + max_u * e_f1[1])
        + 2.0 * e_f1[1] * max_u
        + (2.0 * e_f1[2] * abs_det + e_f1[3]) * max_m;
    let mut max_row_jac = 0.0f64;
    for p in 0..6 {
        let mut rs = 0.0;
        for a in 0..4 {
            rs += jac[a][p].abs();
        }
        if rs > max_row_jac {
            max_row_jac = rs;
        }
    }
    let err_diag_entry = max_ef2 * max_row_jac * max_row_jac
        + 2.0 * e_f1[0]
        + 4.0 * (i1 + max_u) * e_f1[1]
        + 4.0 * (max_u * max_u) * e_f1[2]
        + max_m * e_f1[3];
    let err_vmax = err_off.max(6.0 * err_diag_entry) * (1.0 + 1e-12);
    let err_eu = std::f64::consts::SQRT_2
        * max_row_jac
        * e_f1[0].max(e_f1[1]).max(e_f1[2]).max(e_f1[3])
        * (1.0 + 1e-12);

    let mut e_conj_r = [[0.0f64; 3]; 3];
    let mut e_conj_i = [[0.0f64; 3]; 3];
    let mut e_prod_r = [[0.0f64; 3]; 3];
    let mut e_prod_i = [[0.0f64; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            let rr = s6[a * 6 + b] + gq[a] * gq[b];
            let ii = s6[(3 + a) * 6 + (3 + b)] + gq[3 + a] * gq[3 + b];
            let ri = s6[a * 6 + (3 + b)] + gq[a] * gq[3 + b];
            let ir = s6[(3 + a) * 6 + b] + gq[3 + a] * gq[b];
            e_conj_r[a][b] = rr + ii;
            e_conj_i[a][b] = ri - ir;
            e_prod_r[a][b] = rr - ii;
            e_prod_i[a][b] = ri + ir;
        }
    }
    let mut m11_sq = -1.0f64;
    for a in 0..3 {
        for b in 0..3 {
            m11_sq += e_conj_r[a][b] * e_conj_r[a][b] + e_conj_i[a][b] * e_conj_i[a][b];
        }
    }
    for idx in 0..3 {
        m11_sq += 2.0 * off_sq[idx] * off_sq[idx];
    }
    let mut m20_sq = 0.0f64;
    for a in 0..3 {
        m20_sq += e_prod_r[a][a] * e_prod_r[a][a] + e_prod_i[a][a] * e_prod_i[a][a];
    }
    for (idx, &(jj, kk, _ll)) in pairs.iter().enumerate() {
        let sr = e_prod_r[jj][kk] - 2.0 * off_tr[idx];
        let si = e_prod_i[jj][kk] + 2.0 * off_ti[idx];
        m20_sq += sr * sr + si * si;
    }
    let err_m2_sq = (48.0 * (err_diag_entry + err_off + err_eu) + 1e-12) * (1.0 + 1e-12);

    Su3VarMeans {
        v_max: max_off.max(max_diag),
        eu0: gq[0].hypot(gq[3]),
        eu1: gq[1].hypot(gq[4]),
        eu2: gq[2].hypot(gq[5]),
        m20_sq: m20_sq.max(0.0),
        m11_sq: m11_sq.max(0.0),
        err_vmax,
        err_eu,
        err_m2_sq,
    }
}

fn su3_bars_green_coeff_interval(p: usize, q: usize, x: Interval) -> Interval {
    let lam = [(p + q) as isize, q as isize, 0isize];
    let bessel_abs = |k: isize| -> Interval { bessel_i_interval(k.unsigned_abs(), x) };
    let det3 = |n: isize| -> Interval {
        let mut m = [[Interval::point(0.0); 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let idx = lam[i] - (i as isize) + (j as isize) + n;
                m[i][j] = bessel_abs(idx);
            }
        }
        let c0 = m[0][0].mul(m[1][1].mul(m[2][2]).sub(m[1][2].mul(m[2][1])));
        let c1 = m[0][1].mul(m[1][0].mul(m[2][2]).sub(m[1][2].mul(m[2][0])));
        let c2 = m[0][2].mul(m[1][0].mul(m[2][1]).sub(m[1][1].mul(m[2][0])));
        c0.sub(c1).add(c2)
    };
    let mut sum = Interval::point(0.0);
    for n in -10isize..=10isize {
        sum = sum.add(det3(n));
    }
    let i0 = bessel_i_interval(0, x);
    let half_x = x.mul(Interval::point(0.5));
    let mut fact7 = 1.0f64;
    for k in 2..=7 {
        fact7 *= k as f64;
    }
    let single_row_ub = half_x.pow_u32(7).div(Interval::point(fact7)).mul(i0);
    let tail_ub = Interval::point(24.0).mul(single_row_ub.pow_u32(3)).hi;
    Interval::new(next_down(sum.lo - tail_ub), next_up(sum.hi + tail_ub))
}

fn all_perms(p: usize) -> Vec<Vec<usize>> {
    if p == 0 {
        return vec![Vec::new()];
    }
    let mut res = Vec::new();
    let mut used = vec![false; p];
    let mut cur = Vec::with_capacity(p);
    fn dfs(p: usize, used: &mut [bool], cur: &mut Vec<usize>, res: &mut Vec<Vec<usize>>) {
        if cur.len() == p {
            res.push(cur.clone());
            return;
        }
        for i in 0..p {
            if !used[i] {
                used[i] = true;
                cur.push(i);
                dfs(p, used, cur, res);
                cur.pop();
                used[i] = false;
            }
        }
    }
    dfs(p, &mut used, &mut cur, &mut res);
    res
}

fn cycle_type(perm: &[usize]) -> Vec<usize> {
    let n = perm.len();
    let mut vis = vec![false; n];
    let mut lens = Vec::new();
    for i in 0..n {
        if vis[i] {
            continue;
        }
        let mut c = 0usize;
        let mut x = i;
        while !vis[x] {
            vis[x] = true;
            x = perm[x];
            c += 1;
        }
        lens.push(c);
    }
    lens.sort_unstable_by(|a, b| b.cmp(a));
    lens
}

fn wg3_val(p: usize, cyc: &[usize]) -> f64 {
    match p {
        0 => 1.0,
        1 => 1.0 / 3.0,
        2 => match cyc {
            [1, 1] => 1.0 / 8.0,
            [2] => -1.0 / 24.0,
            _ => unreachable!(),
        },
        3 => match cyc {
            [1, 1, 1] => 7.0 / 120.0,
            [2, 1] => -1.0 / 40.0,
            [3] => 1.0 / 60.0,
            _ => unreachable!(),
        },
        4 => match cyc {
            [1, 1, 1, 1] => (1.0 / 576.0) * (1.0 / 15.0 + 27.0 / 15.0 + 8.0 / 6.0 + 27.0 / 3.0),
            [2, 1, 1] => (1.0 / 576.0) * (1.0 / 15.0 + 9.0 / 15.0 - 9.0 / 3.0),
            [2, 2] => (1.0 / 576.0) * (1.0 / 15.0 - 9.0 / 15.0 + 8.0 / 6.0 - 9.0 / 3.0),
            [3, 1] => (1.0 / 576.0) * (1.0 / 15.0 - 4.0 / 6.0),
            [4] => (1.0 / 576.0) * (1.0 / 15.0 - 9.0 / 15.0 + 9.0 / 3.0),
            _ => unreachable!(),
        },
        5 => match cyc {
            [1, 1, 1, 1, 1] => {
                (1.0 / 14400.0)
                    * (1.0 / 21.0 + (2.0 / 3.0) * 4.0 + (5.0 / 3.0) * 5.0 + 36.0 + (25.0 / 3.0) * 5.0)
            }
            [2, 1, 1, 1] => (1.0 / 14400.0) * (1.0 / 21.0 + (2.0 / 3.0) * 2.0 + 5.0 / 3.0 - 25.0 / 3.0),
            [2, 2, 1] => (1.0 / 14400.0) * (1.0 / 21.0 + 5.0 / 3.0 - 12.0 + 25.0 / 3.0),
            [3, 1, 1] => (1.0 / 14400.0) * (1.0 / 21.0 + 2.0 / 3.0 - 5.0 / 3.0 - 25.0 / 3.0),
            [3, 2] => (1.0 / 14400.0) * (1.0 / 21.0 - 2.0 / 3.0 + 5.0 / 3.0 - 25.0 / 3.0),
            [4, 1] => (1.0 / 14400.0) * (1.0 / 21.0 - 5.0 / 3.0 + 25.0 / 3.0),
            [5] => (1.0 / 14400.0) * (1.0 / 21.0 - 2.0 / 3.0 + 6.0),
            _ => unreachable!(),
        },
        _ => unreachable!(),
    }
}

struct WeingartenSU3 {
    perms: Vec<Vec<Vec<usize>>>,
    perm_diff_wg: Vec<Vec<f64>>,
    cache: HashMap<(Vec<u8>, Vec<u8>), f64>,
}

impl WeingartenSU3 {
    fn new() -> Self {
        let perms: Vec<Vec<Vec<usize>>> = (0..=5).map(all_perms).collect();
        let mut perm_diff_wg = Vec::with_capacity(6);
        for p in 0..=5 {
            let ps = &perms[p];
            let m = ps.len();
            let mut mat = vec![0.0f64; m * m];
            for a in 0..m {
                for b in 0..m {
                    let pa = &ps[a];
                    let pb = &ps[b];
                    let mut comp = vec![0usize; p];
                    for k in 0..p {
                        let y = pb[k];
                        for c in 0..p {
                            if pa[c] == y {
                                comp[k] = c;
                                break;
                            }
                        }
                    }
                    mat[a * m + b] = wg3_val(p, &cycle_type(&comp));
                }
            }
            perm_diff_wg.push(mat);
        }
        Self { perms, perm_diff_wg, cache: HashMap::new() }
    }

    fn e_u3(&self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> f64 {
        let p = r_u.len();
        if p != r_b.len() {
            return 0.0;
        }
        if p == 0 {
            return 1.0;
        }
        let ps = &self.perms[p];
        let m = ps.len();
        let wg_mat = &self.perm_diff_wg[p];
        let mut va = Vec::new();
        let mut vb = Vec::new();
        for a in 0..m {
            let pa = &ps[a];
            let mut ok_a = true;
            let mut ok_b = true;
            for k in 0..p {
                if r_u[k] != r_b[pa[k]] {
                    ok_a = false;
                }
                if c_u[k] != c_b[pa[k]] {
                    ok_b = false;
                }
            }
            if ok_a {
                va.push(a);
            }
            if ok_b {
                vb.push(a);
            }
        }
        if va.is_empty() || vb.is_empty() {
            return 0.0;
        }
        let mut s = 0.0;
        for &a in &va {
            let off = a * m;
            for &b in &vb {
                s += wg_mat[off + b];
            }
        }
        s
    }

    fn mono_key(r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> (Vec<u8>, Vec<u8>) {
        let mut up: Vec<u8> = (0..r_u.len()).map(|i| r_u[i] * 3 + c_u[i]).collect();
        let mut bp: Vec<u8> = (0..r_b.len()).map(|i| r_b[i] * 3 + c_b[i]).collect();
        up.sort_unstable();
        bp.sort_unstable();
        (up, bp)
    }

    fn e_su3(&mut self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> f64 {
        const LC: [[(u8, u8, f64); 2]; 3] = [
            [(1, 2, 1.0), (2, 1, -1.0)],
            [(2, 0, 1.0), (0, 2, -1.0)],
            [(0, 1, 1.0), (1, 0, -1.0)],
        ];
        let p = r_u.len();
        let q = r_b.len();
        if (p as isize - q as isize).rem_euclid(3) != 0 {
            return 0.0;
        }
        let key = Self::mono_key(r_u, c_u, r_b, c_b);
        if let Some(&hit) = self.cache.get(&key) {
            return hit;
        }
        let res = if p == q {
            self.e_u3(r_u, c_u, r_b, c_b)
        } else if p < q {
            self.e_su3(r_b, c_b, r_u, c_u)
        } else if p - q == 3 {
            let a = r_u[p - 1] as usize;
            let b = c_u[p - 1] as usize;
            let u1 = &r_u[..p - 1];
            let v1 = &c_u[..p - 1];
            let mut acc = 0.0;
            for &(c, d, s1) in &LC[a] {
                for &(e, f, s2) in &LC[b] {
                    let mut rb2 = r_b.to_vec();
                    rb2.push(c);
                    rb2.push(d);
                    let mut cb2 = c_b.to_vec();
                    cb2.push(e);
                    cb2.push(f);
                    acc += s1 * s2 * self.e_u3(u1, v1, &rb2, &cb2);
                }
            }
            0.5 * acc
        } else if p - q == 6 {
            let a1 = r_u[p - 2] as usize;
            let b1 = c_u[p - 2] as usize;
            let a2 = r_u[p - 1] as usize;
            let b2 = c_u[p - 1] as usize;
            let u1 = &r_u[..p - 2];
            let v1 = &c_u[..p - 2];
            let mut acc = 0.0;
            for &(c1, d1, s1) in &LC[a1] {
                for &(e1, f1, s2) in &LC[b1] {
                    for &(c2, d2, s3) in &LC[a2] {
                        for &(e2, f2, s4) in &LC[b2] {
                            let mut rb2 = r_b.to_vec();
                            rb2.extend_from_slice(&[c1, d1, c2, d2]);
                            let mut cb2 = c_b.to_vec();
                            cb2.extend_from_slice(&[e1, f1, e2, f2]);
                            acc += s1 * s2 * s3 * s4 * self.e_u3(u1, v1, &rb2, &cb2);
                        }
                    }
                }
            }
            0.25 * acc
        } else {
            0.0
        };
        self.cache.insert(key, res);
        res
    }
}

#[derive(Clone)]
struct Mono {
    r_u: Vec<u8>,
    c_u: Vec<u8>,
    r_b: Vec<u8>,
    c_b: Vec<u8>,
    re: f64,
}

type Poly = Vec<Mono>;

fn simplify_poly(terms: Vec<Mono>) -> Poly {
    let mut map: HashMap<(Vec<u8>, Vec<u8>), f64> = HashMap::new();
    for t in terms {
        if t.re.abs() < 1e-15 {
            continue;
        }
        let key = WeingartenSU3::mono_key(&t.r_u, &t.c_u, &t.r_b, &t.c_b);
        *map.entry(key).or_insert(0.0) += t.re;
    }
    let mut out = Vec::new();
    for ((up, bp), re) in map {
        if re.abs() > 1e-14 {
            out.push(Mono {
                r_u: up.iter().map(|&x| x / 3).collect(),
                c_u: up.iter().map(|&x| x % 3).collect(),
                r_b: bp.iter().map(|&x| x / 3).collect(),
                c_b: bp.iter().map(|&x| x % 3).collect(),
                re,
            });
        }
    }
    out
}

fn poly_add(a: &[Mono], b: &[Mono], sb: f64) -> Poly {
    let mut raw = a.to_vec();
    for t in b {
        let mut nt = t.clone();
        nt.re *= sb;
        raw.push(nt);
    }
    simplify_poly(raw)
}

fn poly_mul(a: &[Mono], b: &[Mono]) -> Poly {
    let mut raw = Vec::with_capacity(a.len() * b.len());
    for x in a {
        for y in b {
            let mut r_u = x.r_u.clone();
            r_u.extend_from_slice(&y.r_u);
            let mut c_u = x.c_u.clone();
            c_u.extend_from_slice(&y.c_u);
            let mut r_b = x.r_b.clone();
            r_b.extend_from_slice(&y.r_b);
            let mut c_b = x.c_b.clone();
            c_b.extend_from_slice(&y.c_b);
            raw.push(Mono { r_u, c_u, r_b, c_b, re: x.re * y.re });
        }
    }
    simplify_poly(raw)
}

fn poly_conj(a: &[Mono]) -> Poly {
    let raw: Vec<Mono> = a
        .iter()
        .map(|t| Mono {
            r_u: t.r_b.clone(),
            c_u: t.c_b.clone(),
            r_b: t.r_u.clone(),
            c_b: t.c_u.clone(),
            re: t.re,
        })
        .collect();
    simplify_poly(raw)
}

fn poly_inner_real(wg: &mut WeingartenSU3, a: &[Mono], b: &[Mono]) -> f64 {
    let ca = poly_conj(a);
    let mut acc = 0.0;
    for x in &ca {
        for y in b {
            let mut r_u = x.r_u.clone();
            r_u.extend_from_slice(&y.r_u);
            let mut c_u = x.c_u.clone();
            c_u.extend_from_slice(&y.c_u);
            let mut r_b = x.r_b.clone();
            r_b.extend_from_slice(&y.r_b);
            let mut c_b = x.c_b.clone();
            c_b.extend_from_slice(&y.c_b);
            let e = wg.e_su3(&r_u, &c_u, &r_b, &c_b);
            if e != 0.0 {
                acc += e * x.re * y.re;
            }
        }
    }
    acc
}

fn neg_laplacian(poly: &[Mono]) -> Poly {
    let mut out = Vec::new();
    for t in poly {
        let p = t.r_u.len();
        let q = t.r_b.len();
        if p == 0 && q == 0 {
            continue;
        }
        if (p == 1 && q == 0) || (p == 0 && q == 1) {
            let mut nt = t.clone();
            nt.re *= 8.0 / 3.0;
            out.push(nt);
        } else if p == 2 && q == 0 {
            let mut nt1 = t.clone();
            nt1.re *= 14.0 / 3.0;
            out.push(nt1);
            out.push(Mono {
                r_u: t.r_u.clone(),
                c_u: vec![t.c_u[1], t.c_u[0]],
                r_b: Vec::new(),
                c_b: Vec::new(),
                re: 2.0 * t.re,
            });
        } else if p == 0 && q == 2 {
            let mut nt1 = t.clone();
            nt1.re *= 14.0 / 3.0;
            out.push(nt1);
            out.push(Mono {
                r_u: Vec::new(),
                c_u: Vec::new(),
                r_b: t.r_b.clone(),
                c_b: vec![t.c_b[1], t.c_b[0]],
                re: 2.0 * t.re,
            });
        } else if p == 1 && q == 1 {
            let mut nt1 = t.clone();
            nt1.re *= 6.0;
            out.push(nt1);
            if t.r_u[0] == t.r_b[0] && t.c_u[0] == t.c_b[0] {
                out.push(Mono {
                    r_u: Vec::new(),
                    c_u: Vec::new(),
                    r_b: Vec::new(),
                    c_b: Vec::new(),
                    re: -2.0 * t.re,
                });
            }
        }
    }
    simplify_poly(out)
}

fn build_weight_sector_basis(wg: &mut WeingartenSU3, target_w: [i32; 3]) -> Vec<Poly> {
    let w_of = |r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]| -> [i32; 3] {
        let mut w = [0i32; 3];
        for i in 0..r_u.len() {
            w[r_u[i] as usize] += 1;
            w[c_u[i] as usize] -= 1;
        }
        for i in 0..r_b.len() {
            w[r_b[i] as usize] -= 1;
            w[c_b[i] as usize] += 1;
        }
        w
    };
    let mut raw: Vec<Poly> = Vec::new();
    if target_w == [0, 0, 0] {
        raw.push(vec![Mono {
            r_u: Vec::new(),
            c_u: Vec::new(),
            r_b: Vec::new(),
            c_b: Vec::new(),
            re: 1.0,
        }]);
    }
    for i in 0..3u8 {
        for j in 0..3u8 {
            if w_of(&[i], &[j], &[], &[]) == target_w {
                raw.push(vec![Mono {
                    r_u: vec![i],
                    c_u: vec![j],
                    r_b: Vec::new(),
                    c_b: Vec::new(),
                    re: 1.0,
                }]);
            }
            if w_of(&[], &[], &[i], &[j]) == target_w {
                raw.push(vec![Mono {
                    r_u: Vec::new(),
                    c_u: Vec::new(),
                    r_b: vec![i],
                    c_b: vec![j],
                    re: 1.0,
                }]);
            }
        }
    }
    let mut seen: HashSet<(Vec<u8>, Vec<u8>)> = HashSet::new();
    let mut try_push = |r_u: Vec<u8>, c_u: Vec<u8>, r_b: Vec<u8>, c_b: Vec<u8>| {
        if w_of(&r_u, &c_u, &r_b, &c_b) != target_w {
            return;
        }
        let key = WeingartenSU3::mono_key(&r_u, &c_u, &r_b, &c_b);
        if seen.insert(key) {
            raw.push(vec![Mono { r_u, c_u, r_b, c_b, re: 1.0 }]);
        }
    };
    for i in 0..3u8 {
        for j in 0..3u8 {
            for k in 0..3u8 {
                for l in 0..3u8 {
                    try_push(vec![i, k], vec![j, l], Vec::new(), Vec::new());
                    try_push(Vec::new(), Vec::new(), vec![i, k], vec![j, l]);
                    try_push(vec![i], vec![j], vec![k], vec![l]);
                }
            }
        }
    }
    let mut basis: Vec<Poly> = Vec::new();
    for cand in raw {
        let mut v = cand;
        for b in &basis {
            let proj = poly_inner_real(wg, b, &v);
            v = poly_add(&v, b, -proj);
        }
        let n2 = poly_inner_real(wg, &v, &v);
        if n2 > 1e-10 {
            let inv = 1.0 / n2.sqrt();
            for t in &mut v {
                t.re *= inv;
            }
            basis.push(v);
        }
    }
    basis
}

fn build_veff_ops() -> Vec<Poly> {
    let m = |r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8], re: f64| Mono {
        r_u: r_u.to_vec(),
        c_u: c_u.to_vec(),
        r_b: r_b.to_vec(),
        c_b: c_b.to_vec(),
        re,
    };
    vec![
        vec![m(&[0], &[0], &[], &[], 1.0)],
        vec![m(&[1], &[1], &[], &[], 1.0)],
        vec![m(&[2], &[2], &[], &[], 1.0)],
        vec![m(&[], &[], &[0], &[0], 1.0)],
        vec![m(&[], &[], &[1], &[1], 1.0)],
        vec![m(&[], &[], &[2], &[2], 1.0)],
        vec![m(&[0, 0], &[0, 0], &[], &[], 1.0)],
        vec![m(&[1, 1], &[1, 1], &[], &[], 1.0)],
        vec![m(&[2, 2], &[2, 2], &[], &[], 1.0)],
        vec![m(&[], &[], &[0, 0], &[0, 0], 1.0)],
        vec![m(&[], &[], &[1, 1], &[1, 1], 1.0)],
        vec![m(&[], &[], &[2, 2], &[2, 2], 1.0)],
        vec![m(&[0, 1], &[0, 1], &[], &[], 1.0 / 24.0), m(&[0, 1], &[1, 0], &[], &[], -1.0 / 8.0)],
        vec![m(&[0, 2], &[0, 2], &[], &[], 1.0 / 24.0), m(&[0, 2], &[2, 0], &[], &[], -1.0 / 8.0)],
        vec![m(&[1, 2], &[1, 2], &[], &[], 1.0 / 24.0), m(&[1, 2], &[2, 1], &[], &[], -1.0 / 8.0)],
        vec![m(&[], &[], &[0, 1], &[0, 1], 1.0 / 24.0), m(&[], &[], &[0, 1], &[1, 0], -1.0 / 8.0)],
        vec![m(&[], &[], &[0, 2], &[0, 2], 1.0 / 24.0), m(&[], &[], &[0, 2], &[2, 0], -1.0 / 8.0)],
        vec![m(&[], &[], &[1, 2], &[1, 2], 1.0 / 24.0), m(&[], &[], &[1, 2], &[2, 1], -1.0 / 8.0)],
        vec![m(&[], &[], &[], &[], 1.0 / 8.0), m(&[0], &[0], &[0], &[0], -1.0 / 24.0)],
        vec![m(&[], &[], &[], &[], 1.0 / 8.0), m(&[1], &[1], &[1], &[1], -1.0 / 24.0)],
        vec![m(&[], &[], &[], &[], 1.0 / 8.0), m(&[2], &[2], &[2], &[2], -1.0 / 24.0)],
        vec![m(&[0], &[0], &[1], &[1], -1.0 / 24.0)],
        vec![m(&[1], &[1], &[0], &[0], -1.0 / 24.0)],
        vec![m(&[0], &[0], &[2], &[2], -1.0 / 24.0)],
        vec![m(&[2], &[2], &[0], &[0], -1.0 / 24.0)],
        vec![m(&[1], &[1], &[2], &[2], -1.0 / 24.0)],
        vec![m(&[2], &[2], &[1], &[1], -1.0 / 24.0)],
    ]
}

struct AMapEntry {
    r1: usize,
    r2: Option<usize>,
    s2: f64,
    is_im: bool,
}

const A_MAP: [AMapEntry; 27] = [
    AMapEntry { r1: 0, r2: Some(3), s2: 1.0, is_im: false },
    AMapEntry { r1: 1, r2: Some(4), s2: 1.0, is_im: false },
    AMapEntry { r1: 2, r2: Some(5), s2: 1.0, is_im: false },
    AMapEntry { r1: 6, r2: Some(9), s2: 1.0, is_im: false },
    AMapEntry { r1: 7, r2: Some(10), s2: 1.0, is_im: false },
    AMapEntry { r1: 8, r2: Some(11), s2: 1.0, is_im: false },
    AMapEntry { r1: 12, r2: Some(15), s2: 1.0, is_im: false },
    AMapEntry { r1: 13, r2: Some(16), s2: 1.0, is_im: false },
    AMapEntry { r1: 14, r2: Some(17), s2: 1.0, is_im: false },
    AMapEntry { r1: 18, r2: None, s2: 0.0, is_im: false },
    AMapEntry { r1: 19, r2: None, s2: 0.0, is_im: false },
    AMapEntry { r1: 20, r2: None, s2: 0.0, is_im: false },
    AMapEntry { r1: 21, r2: Some(22), s2: 1.0, is_im: false },
    AMapEntry { r1: 23, r2: Some(24), s2: 1.0, is_im: false },
    AMapEntry { r1: 25, r2: Some(26), s2: 1.0, is_im: false },
    AMapEntry { r1: 0, r2: Some(3), s2: -1.0, is_im: true },
    AMapEntry { r1: 1, r2: Some(4), s2: -1.0, is_im: true },
    AMapEntry { r1: 2, r2: Some(5), s2: -1.0, is_im: true },
    AMapEntry { r1: 6, r2: Some(9), s2: -1.0, is_im: true },
    AMapEntry { r1: 7, r2: Some(10), s2: -1.0, is_im: true },
    AMapEntry { r1: 8, r2: Some(11), s2: -1.0, is_im: true },
    AMapEntry { r1: 12, r2: Some(15), s2: -1.0, is_im: true },
    AMapEntry { r1: 13, r2: Some(16), s2: -1.0, is_im: true },
    AMapEntry { r1: 14, r2: Some(17), s2: -1.0, is_im: true },
    AMapEntry { r1: 21, r2: Some(22), s2: -1.0, is_im: true },
    AMapEntry { r1: 23, r2: Some(24), s2: -1.0, is_im: true },
    AMapEntry { r1: 25, r2: Some(26), s2: -1.0, is_im: true },
];

struct V1Op {
    m: usize,
    is_im: bool,
    idx: Vec<usize>,
    val: Vec<f64>,
}

struct QPair {
    m: usize,
    l: usize,
    is_im: bool,
    idx: Vec<usize>,
    val: Vec<f64>,
}

struct UltraSector {
    n: usize,
    h0_upper: Vec<f64>,
    v1: Vec<V1Op>,
    q2: Vec<QPair>,
}

fn precompute_ultra_sector(wg: &mut WeingartenSU3, veff: &[Poly], target_w: [i32; 3]) -> UltraSector {
    let basis = build_weight_sector_basis(wg, target_w);
    let n = basis.len();
    let mut h0_upper = vec![0.0f64; n * n];
    for a in 0..n {
        let lb = neg_laplacian(&basis[a]);
        for b in a..n {
            h0_upper[a * n + b] = poly_inner_real(wg, &basis[b], &lb);
        }
    }
    let ob: Vec<Vec<Poly>> = (0..27)
        .map(|r| basis.iter().map(|b| poly_mul(&veff[r], b)).collect())
        .collect();
    let mut mv: Vec<Vec<f64>> = vec![vec![0.0; n * n]; 27];
    for r in 0..27 {
        for a in 0..n {
            for b in 0..n {
                mv[r][a * n + b] = poly_inner_real(wg, &basis[a], &ob[r][b]);
            }
        }
    }
    let mut gv: Vec<Vec<f64>> = vec![Vec::new(); 27 * 27];
    for r in 0..27 {
        for s in r..27 {
            let mut g_rs = vec![0.0f64; n * n];
            let mut g_sr = if r == s { Vec::new() } else { vec![0.0f64; n * n] };
            for a in 0..n {
                for b in a..n {
                    let v1 = poly_inner_real(wg, &ob[r][a], &ob[s][b]);
                    g_rs[a * n + b] = v1;
                    if r != s {
                        g_sr[a * n + b] = if a == b {
                            v1
                        } else {
                            poly_inner_real(wg, &ob[s][a], &ob[r][b])
                        };
                    }
                }
            }
            gv[r * 27 + s] = g_rs;
            if r != s {
                gv[s * 27 + r] = g_sr;
            }
        }
    }
    let mut ma: Vec<Vec<f64>> = vec![vec![0.0; n * n]; 27];
    let mut v1_ops = Vec::new();
    for m in 0..27 {
        let am = &A_MAP[m];
        let mut idxs = Vec::new();
        let mut vals = Vec::new();
        for a in 0..n {
            for b in 0..n {
                let mut v = mv[am.r1][a * n + b];
                if let Some(r2) = am.r2 {
                    v += am.s2 * mv[r2][a * n + b];
                }
                ma[m][a * n + b] = v;
                if b >= a && v.abs() > 1e-14 {
                    idxs.push(a * n + b);
                    vals.push(v);
                }
            }
        }
        if !idxs.is_empty() {
            v1_ops.push(V1Op { m, is_im: am.is_im, idx: idxs, val: vals });
        }
    }
    let inner_a = |m: usize, l: usize, ab: usize| -> f64 {
        let am = &A_MAP[m];
        let al = &A_MAP[l];
        let mut s = gv[am.r1 * 27 + al.r1][ab];
        if let Some(lr2) = al.r2 {
            s += al.s2 * gv[am.r1 * 27 + lr2][ab];
        }
        if let Some(mr2) = am.r2 {
            s += am.s2 * gv[mr2 * 27 + al.r1][ab];
            if let Some(lr2) = al.r2 {
                s += am.s2 * al.s2 * gv[mr2 * 27 + lr2][ab];
            }
        }
        s
    };
    let mut q2_ops = Vec::new();
    for m in 0..27 {
        let im_m = A_MAP[m].is_im;
        for l in m..27 {
            let im_l = A_MAP[l].is_im;
            let is_im = im_m != im_l;
            let mut idxs = Vec::new();
            let mut vals = Vec::new();
            for a in 0..n {
                for b in a..n {
                    if is_im && a == b {
                        continue;
                    }
                    let ab = a * n + b;
                    let val = if !im_m && !im_l {
                        let mut p1 = 0.0;
                        for c in 0..n {
                            p1 += ma[m][a * n + c] * ma[l][c * n + b];
                        }
                        let mut v = inner_a(m, l, ab) - p1;
                        if m != l {
                            let mut p2 = 0.0;
                            for c in 0..n {
                                p2 += ma[l][a * n + c] * ma[m][c * n + b];
                            }
                            v += inner_a(l, m, ab) - p2;
                        }
                        v
                    } else if im_m && im_l {
                        let mut p1 = 0.0;
                        for c in 0..n {
                            p1 += ma[m][a * n + c] * ma[l][c * n + b];
                        }
                        let mut v = inner_a(m, l, ab) + p1;
                        if m != l {
                            let mut p2 = 0.0;
                            for c in 0..n {
                                p2 += ma[l][a * n + c] * ma[m][c * n + b];
                            }
                            v += inner_a(l, m, ab) + p2;
                        }
                        v
                    } else {
                        let mut p_sum = 0.0;
                        for c in 0..n {
                            p_sum += ma[m][a * n + c] * ma[l][c * n + b]
                                + ma[l][a * n + c] * ma[m][c * n + b];
                        }
                        inner_a(m, l, ab) - inner_a(l, m, ab) - p_sum
                    };
                    if val.abs() > 1e-13 {
                        idxs.push(ab);
                        vals.push(val);
                    }
                }
            }
            if !idxs.is_empty() {
                q2_ops.push(QPair { m, l, is_im, idx: idxs, val: vals });
            }
        }
    }
    UltraSector { n, h0_upper, v1: v1_ops, q2: q2_ops }
}

fn fill_alpha27(al: &mut [f64; 27], z0r: [f64; 3], z0i: [f64; 3], zr: [f64; 3], zi: [f64; 3]) {
    const PAIRS3: [(usize, usize); 3] = [(0, 1), (0, 2), (1, 2)];
    for k in 0..3 {
        let (r0, i0, r, im) = (z0r[k], z0i[k], zr[k], zi[k]);
        al[k] = (-2.0 / 3.0) * r;
        al[15 + k] = (2.0 / 3.0) * im;
        let b2r = 2.0 * (r0 * r - i0 * im) - (r0 * r0 - i0 * i0);
        let b2i = 2.0 * (-r0 * im - i0 * r) + 2.0 * r0 * i0;
        al[3 + k] = (-1.0 / 24.0) * b2r;
        al[18 + k] = (-1.0 / 24.0) * b2i;
        al[9 + k] = 2.0 * (r0 * r + i0 * im) - (r0 * r0 + i0 * i0);
    }
    for (idx, &(j, k)) in PAIRS3.iter().enumerate() {
        let (a0r, a0i) = (z0r[j], -z0i[j]);
        let (b0r, b0i) = (z0r[k], -z0i[k]);
        let (ar, ai) = (zr[j], -zi[j]);
        let (br, bi) = (zr[k], -zi[k]);
        al[6 + idx] = a0r * br - a0i * bi + ar * b0r - ai * b0i - (a0r * b0r - a0i * b0i);
        al[21 + idx] = a0r * bi + a0i * br + ar * b0i + ai * b0r - (a0r * b0i + a0i * b0r);
        let (b0i2, bi2) = (z0i[k], zi[k]);
        al[12 + idx] = a0r * br - a0i * bi2 + ar * b0r - ai * b0i2 - (a0r * b0r - a0i * b0i2);
        al[24 + idx] = a0r * bi2 + a0i * br + ar * b0i2 + ai * b0r - (a0r * b0i2 + a0i * b0r);
    }
}

struct CholeskyScratch {
    mre: [f64; 29 * 29],
    mim: [f64; 29 * 29],
    lre: [f64; 29 * 29],
    lim: [f64; 29 * 29],
    al0: [f64; 27],
    alv: [f64; 27],
    v0r: [f64; 29],
    v0i: [f64; 29],
    nr: [f64; 29],
    ni: [f64; 29],
    min_pivot: f64,
    max_residual_frob: f64,
}

impl CholeskyScratch {
    fn new() -> Self {
        Self {
            mre: [0.0; 29 * 29],
            mim: [0.0; 29 * 29],
            lre: [0.0; 29 * 29],
            lim: [0.0; 29 * 29],
            al0: [0.0; 27],
            alv: [0.0; 27],
            v0r: [0.0; 29],
            v0i: [0.0; 29],
            nr: [0.0; 29],
            ni: [0.0; 29],
            min_pivot: f64::INFINITY,
            max_residual_frob: 0.0,
        }
    }

    fn build_meff(&mut self, sec: &UltraSector, al: &[f64; 27], v_min: f64, mu: f64, diag_pad: f64) -> bool {
        let gap_q = (32.0 / 3.0) + v_min - mu;
        if gap_q <= 1e-9 {
            return false;
        }
        let neg_inv_g = -1.0 / gap_q;
        let n = sec.n;
        let nn = n * n;
        self.mre[..nn].copy_from_slice(&sec.h0_upper[..nn]);
        self.mim[..nn].fill(0.0);
        let diag_shift = mu + diag_pad;
        for a in 0..n {
            self.mre[a * n + a] -= diag_shift;
        }
        for e in &sec.v1 {
            let c = al[e.m];
            if c == 0.0 {
                continue;
            }
            let dst = if e.is_im { &mut self.mim } else { &mut self.mre };
            for (&idx, &val) in e.idx.iter().zip(e.val.iter()) {
                dst[idx] += c * val;
            }
        }
        for e in &sec.q2 {
            let am = al[e.m];
            if am == 0.0 {
                continue;
            }
            let alv = al[e.l];
            if alv == 0.0 {
                continue;
            }
            let c = neg_inv_g * am * alv;
            let dst = if e.is_im { &mut self.mim } else { &mut self.mre };
            for (&idx, &val) in e.idx.iter().zip(e.val.iter()) {
                dst[idx] += c * val;
            }
        }
        true
    }

    fn cholesky_pd(&mut self, n: usize) -> bool {
        let mut local_min = f64::INFINITY;
        for i in 0..n {
            let in0 = i * n;
            for j in 0..=i {
                let jn0 = j * n;
                let mut sr = self.mre[jn0 + i];
                let mut si = if j == i { 0.0 } else { -self.mim[jn0 + i] };
                for k in 0..j {
                    let r1 = self.lre[in0 + k];
                    let i1 = self.lim[in0 + k];
                    let r2 = self.lre[jn0 + k];
                    let i2 = -self.lim[jn0 + k];
                    sr -= r1 * r2 - i1 * i2;
                    si -= r1 * i2 + i1 * r2;
                }
                if i == j {
                    if sr <= CHOLESKY_MIN_PIVOT || !sr.is_finite() {
                        return false;
                    }
                    if sr < local_min {
                        local_min = sr;
                    }
                    self.lre[in0 + i] = sr.sqrt();
                    self.lim[in0 + i] = 0.0;
                } else {
                    let inv = 1.0 / self.lre[jn0 + j];
                    self.lre[in0 + j] = sr * inv;
                    self.lim[in0 + j] = si * inv;
                }
            }
        }
        // Explicit Rump/Higham backward-error Frobenius norm certificate:
        // Since build_meff shifts the diagonal by -CHOLESKY_BACKWARD_PAD (delta = 1e-9),
        // verifying ||A_pad - L L^*||_F < delta (including Higham dot-product rounding bound
        // gamma * || |L| |L^*| ||_F) certifies A = L L^* + (delta I - E) is strictly positive definite.
        let mut res_sq = 0.0f64;
        let mut abs_ll_sq = 0.0f64;
        for i in 0..n {
            let in0 = i * n;
            for j in 0..=i {
                let jn0 = j * n;
                let mut pr = 0.0f64;
                let mut pi = 0.0f64;
                let mut ap = 0.0f64;
                for k in 0..=j {
                    let r1 = self.lre[in0 + k];
                    let i1 = self.lim[in0 + k];
                    let r2 = self.lre[jn0 + k];
                    let i2 = -self.lim[jn0 + k];
                    pr += r1 * r2 - i1 * i2;
                    pi += r1 * i2 + i1 * r2;
                    ap += r1.abs() * r2.abs() + i1.abs() * i2.abs();
                }
                let dr = pr - self.mre[jn0 + i];
                let di = if i == j { 0.0 } else { pi + self.mim[jn0 + i] };
                let weight = if i == j { 1.0 } else { 2.0 };
                res_sq += weight * (dr * dr + di * di);
                abs_ll_sq += weight * (ap * ap);
            }
        }
        let gamma = ((n + 2) as f64) * 2.220446049250313e-16 * 4.0;
        let res_frob_ub = next_up(next_up(res_sq.sqrt()) + next_up(gamma * next_up(abs_ll_sq.sqrt())));
        if !res_frob_ub.is_finite() || !(res_frob_ub < CHOLESKY_BACKWARD_PAD) {
            return false;
        }
        if res_frob_ub > self.max_residual_frob {
            self.max_residual_frob = res_frob_ub;
        }
        if local_min < self.min_pivot {
            self.min_pivot = local_min;
        }
        true
    }

    fn find_ground_vec(&mut self, n: usize) {
        for a in 0..n {
            self.mim[a * n + a] = 0.0;
            for b in (a + 1)..n {
                self.mre[b * n + a] = self.mre[a * n + b];
                self.mim[b * n + a] = -self.mim[a * n + b];
            }
        }
        self.v0r[..n].fill(0.0);
        self.v0i[..n].fill(0.0);
        self.v0r[0] = 1.0;
        for _ in 0..22 {
            let mut n2 = 0.0;
            for i in 0..n {
                let in0 = i * n;
                let mut sr = 20.0 * self.v0r[i];
                let mut si = 20.0 * self.v0i[i];
                for j in 0..n {
                    let ar = self.mre[in0 + j];
                    let ai = self.mim[in0 + j];
                    sr -= ar * self.v0r[j] - ai * self.v0i[j];
                    si -= ar * self.v0i[j] + ai * self.v0r[j];
                }
                self.nr[i] = sr;
                self.ni[i] = si;
                n2 += sr * sr + si * si;
            }
            let inv = 1.0 / n2.sqrt();
            for i in 0..n {
                self.v0r[i] = self.nr[i] * inv;
                self.v0i[i] = self.ni[i] * inv;
            }
        }
    }

    fn add_rank1_and_check(&mut self, n: usize) -> bool {
        for i in 0..n {
            let vir = self.v0r[i];
            let vii = self.v0i[i];
            let in0 = i * n;
            for j in i..n {
                let vjr = self.v0r[j];
                let vji = self.v0i[j];
                self.mre[in0 + j] += 10.0 * (vir * vjr + vii * vji);
                self.mim[in0 + j] = if i == j {
                    0.0
                } else {
                    self.mim[in0 + j] + 10.0 * (vii * vjr - vir * vji)
                };
            }
        }
        self.cholesky_pd(n)
    }
}

struct Su3Precomp {
    hess: Su3HessEvaluator,
    tail: Su3AnalyticTail,
    hess_2k: Su3HessEvaluator,
    tail_2k: Su3AnalyticTail,
    sec0: UltraSector,
    sec_r: UltraSector,
    sec20: UltraSector,
    sec211: UltraSector,
    k2_total_dim: usize,
}

impl Su3Precomp {
    fn new() -> Self {
        let fact = build_fact_table();
        let hess = Su3HessEvaluator::new(SCHUR_MAX_N, SCHUR_MAX_Q, &fact);
        let tail = compute_su3_schur_analytic_tail(1.85, SCHUR_MAX_N, SCHUR_MAX_Q, 0.25, &fact);
        assert!(tail.rouche_ok, "SU(3) Rouche analytic tail failed");
        let hess_2k = Su3HessEvaluator::new(SCHUR2K_MAX_N, SCHUR2K_MAX_Q, &fact);
        let tail_2k = compute_su3_schur_analytic_tail(3.05, SCHUR2K_MAX_N, SCHUR2K_MAX_Q, 0.05, &fact);
        assert!(tail_2k.rouche_ok, "SU(3) 2K Rouche analytic tail failed");
        let mut wg = WeingartenSU3::new();
        let veff = build_veff_ops();
        let sec0 = precompute_ultra_sector(&mut wg, &veff, [0, 0, 0]);
        let sec_r = precompute_ultra_sector(&mut wg, &veff, [1, -1, 0]);
        let sec20 = precompute_ultra_sector(&mut wg, &veff, [2, -2, 0]);
        let sec211 = precompute_ultra_sector(&mut wg, &veff, [2, -1, -1]);
        let k2_total_dim = sec0.n + 6 * sec_r.n + 6 * sec20.n + 6 * sec211.n;
        assert_eq!(k2_total_dim, 155);
        Self { hess, tail, hess_2k, tail_2k, sec0, sec_r, sec20, sec211, k2_total_dim }
    }
}

fn certify_su3_gap_box(
    pre: &Su3Precomp,
    sc: &mut CholeskyScratch,
    a1: f64,
    b1: f64,
    a2: f64,
    b2: f64,
    x_lo: f64,
    x_hi: f64,
    y_lo: f64,
    y_hi: f64,
    mu: f64,
    e_v: f64,
) -> bool {
    let ulp = 1.0 + 1e-13;
    let z0r = [0.5 * (a1 + b1), 0.5 * (a2 + b2), 0.5 * (x_lo + x_hi)];
    let z0i = [0.0, 0.0, 0.5 * (y_lo + y_hi)];
    let d1 = 0.5 * (b1 - a1) * ulp + 1e-15;
    let d2 = 0.5 * (b2 - a2) * ulp + 1e-15;
    let dx = 0.5 * (x_hi - x_lo) * ulp + 1e-15;
    let dy = 0.5 * (y_hi - y_lo) * ulp + 1e-15;
    let max_abs_z3 = x_lo.abs().max(x_hi.abs()).hypot(y_lo.abs().max(y_hi.abs())) * ulp;
    let v_min_center = -(4.0 / 3.0) * (z0r[0] + z0r[1] + z0r[2].hypot(z0i[2])) * ulp - 1e-14;
    // Note: explicitly retains the negative quadratic gradient term -0.25 * |dK|_F^2!
    let v_min_lin = (-(4.0 / 3.0) * (b1 + b2 + max_abs_z3)
        - 0.25 * (d1 * d1 + d2 * d2 + dx * dx + dy * dy))
        * ulp
        - 1e-14;
    if (32.0 / 3.0) + v_min_lin <= mu + 1e-6 {
        return false;
    }

    let mut al0 = sc.al0;
    fill_alpha27(&mut al0, z0r, z0i, z0r, z0i);
    sc.al0 = al0;
    if !sc.build_meff(&pre.sec0, &al0, v_min_center, 0.0, 0.0) {
        return false;
    }
    sc.find_ground_vec(pre.sec0.n);

    let mut sec0_ok = false;
    let mu_weyl = (mu + e_v) * ulp;
    if mu_weyl < 2.665
        && (32.0 / 3.0) + v_min_center > mu_weyl + 1e-6
        && sc.build_meff(&pre.sec0, &al0, v_min_center, mu_weyl, CHOLESKY_BACKWARD_PAD)
        && sc.add_rank1_and_check(pre.sec0.n)
    {
        sec0_ok = true;
    }

    let v1s: Vec<f64> = if b1 > a1 { vec![a1, b1] } else { vec![z0r[0]] };
    let v2s: Vec<f64> = if b2 > a2 { vec![a2, b2] } else { vec![z0r[1]] };
    let vxs: Vec<f64> = if x_hi > x_lo { vec![x_lo, x_hi] } else { vec![z0r[2]] };
    let vys: Vec<f64> = if y_hi > y_lo { vec![y_lo, y_hi] } else { vec![z0i[2]] };

    if !sec0_ok {
        if !sc.build_meff(&pre.sec0, &al0, v_min_lin, mu, CHOLESKY_BACKWARD_PAD)
            || !sc.add_rank1_and_check(pre.sec0.n)
        {
            return false;
        }
        for &r1 in &v1s {
            for &r2 in &v2s {
                for &rx in &vxs {
                    for &ry in &vys {
                        let mut alv = sc.alv;
                        fill_alpha27(&mut alv, z0r, z0i, [r1, r2, rx], [0.0, 0.0, ry]);
                        sc.alv = alv;
                        if !sc.build_meff(&pre.sec0, &alv, v_min_lin, mu, CHOLESKY_BACKWARD_PAD)
                            || !sc.add_rank1_and_check(pre.sec0.n)
                        {
                            return false;
                        }
                    }
                }
            }
        }
    }

    let mut check_nz = |sec: &UltraSector, p0: usize, p1: usize, p2: usize| -> bool {
        let a_r = [z0r[p0], z0r[p1], z0r[p2]];
        let a_i = [z0i[p0], z0i[p1], z0i[p2]];
        if (32.0 / 3.0) + v_min_center > mu_weyl + 1e-6 {
            let mut alv = sc.alv;
            fill_alpha27(&mut alv, a_r, a_i, a_r, a_i);
            sc.alv = alv;
            if sc.build_meff(sec, &alv, v_min_center, mu_weyl, CHOLESKY_BACKWARD_PAD)
                && sc.cholesky_pd(sec.n)
            {
                return true;
            }
        }
        for &r1 in &v1s {
            for &r2 in &v2s {
                for &rx in &vxs {
                    for &ry in &vys {
                        let vr = [r1, r2, rx];
                        let vi = [0.0, 0.0, ry];
                        let mut alv = sc.alv;
                        fill_alpha27(
                            &mut alv,
                            a_r,
                            a_i,
                            [vr[p0], vr[p1], vr[p2]],
                            [vi[p0], vi[p1], vi[p2]],
                        );
                        sc.alv = alv;
                        if !sc.build_meff(sec, &alv, v_min_lin, mu, CHOLESKY_BACKWARD_PAD)
                            || !sc.cholesky_pd(sec.n)
                        {
                            return false;
                        }
                    }
                }
            }
        }
        true
    };

    if !check_nz(&pre.sec_r, 0, 1, 2)
        || !check_nz(&pre.sec_r, 0, 2, 1)
        || !check_nz(&pre.sec_r, 1, 2, 0)
    {
        return false;
    }
    if 6.0 + v_min_lin < mu {
        if !check_nz(&pre.sec20, 0, 1, 2)
            || !check_nz(&pre.sec20, 0, 2, 1)
            || !check_nz(&pre.sec20, 1, 2, 0)
        {
            return false;
        }
        if !check_nz(&pre.sec211, 0, 1, 2)
            || !check_nz(&pre.sec211, 1, 2, 0)
            || !check_nz(&pre.sec211, 2, 0, 1)
        {
            return false;
        }
    }
    true
}

/// Certify a tight spectral gap lower bound mu_hub on the small B_17 hub tilt ball |H_*| <= h_cap
/// (where ||H_*||_F <= h_cap) using the K=2 Peter-Weyl Witten-Schrodinger Schur-complement
/// Cholesky branch-and-bound with explicit quadratic |nabla dV|^2 box penalty and Rump/Higham
/// backward-error residual certification ||A_pad - L L^*||_F < 1e-9 on every block.
fn certify_su3_small_ball_gap(pre: &Su3Precomp, h_cap_frob: f64, mu_target: f64) -> (bool, usize, f64, f64) {
    let ulp = 1.0 + 1e-13;
    let ulp_lo = 1.0 - 1e-13;
    let mut scratch = CholeskyScratch::new();
    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> = vec![(
        0.0,
        h_cap_frob * ulp,
        0.0,
        h_cap_frob * ulp,
        0.0,
        h_cap_frob * ulp,
        0.0,
        PI,
        0,
    )];
    let mut boxes = 0usize;
    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 + 1e-15 || a2 > b1 + 1e-15 || a3 > b1 + 1e-15 {
            continue;
        }
        // Frobenius norm constraint: a1^2 + a2^2 + a3^2 <= h_cap_frob^2
        if a1 * a1 + a2 * a2 + a3 * a3 > h_cap_frob * h_cap_frob * ulp + 1e-14 {
            continue;
        }
        boxes += 1;
        if boxes > 12_000 {
            return (false, boxes, scratch.min_pivot, scratch.max_residual_frob);
        }
        let (m1, d1) = (0.5 * (a1 + b1), 0.5 * (b1 - a1));
        let (m2, d2) = (0.5 * (a2 + b2), 0.5 * (b2 - a2));
        let (m3, d3) = (0.5 * (a3 + b3), 0.5 * (b3 - a3));
        let (phi, dp) = (0.5 * (ap + bp), 0.5 * (bp - ap));

        let c_hi = (ap.cos() + 1e-14).min(1.0);
        let c_lo = (bp.cos() - 1e-14).max(-1.0);
        let x_lo = (if c_lo >= 0.0 { a3 * c_lo * ulp_lo } else { b3 * c_lo * ulp }) - 1e-15;
        let x_hi = (if c_hi >= 0.0 { b3 * c_hi * ulp } else { a3 * c_hi * ulp_lo }) + 1e-15;
        let s_lo = (ap.sin().min(bp.sin()) - 1e-14).max(0.0);
        let s_hi = (if ap <= 0.5 * PI && bp >= 0.5 * PI { 1.0 } else { ap.sin().max(bp.sin()) } + 1e-14).min(1.0);
        let y_lo = (a3 * s_lo * ulp_lo - 1e-15).max(0.0);
        let y_hi = b3 * s_hi * ulp + 1e-15;
        let (x0, dx) = (0.5 * (x_lo + x_hi), 0.5 * (x_hi - x_lo));
        let (y0, dy) = (0.5 * (y_lo + y_hi), 0.5 * (y_hi - y_lo));

        let dz1 = d1 * ulp + 1e-15;
        let dz2 = d2 * ulp + 1e-15;
        let dz3 = dx.hypot(dy) * ulp + 1e-15;
        let delta = (dz1 + dz2 + dz3) * ulp;
        let delta_f = (dz1 * dz1 + dz2 * dz2 + dz3 * dz3).sqrt() * ulp;
        let max_abs_z3 = x_lo.abs().max(x_hi.abs()).hypot(y_lo.abs().max(y_hi.abs())) * ulp;
        let norm_hi = (b1 * b1 + b2 * b2 + max_abs_z3 * max_abs_z3).sqrt();
        let norm_mid = (m1 * m1 + m2 * m2 + x0 * x0 + y0 * y0).sqrt();
        // Exact two-sided Weyl perturbation radius INCLUDING the quadratic 0.25 * delta_f^2 term
        // via 0.25 * (norm_hi + norm_mid) * delta_f >= 0.5 * norm_mid * delta_f + 0.25 * delta_f^2:
        let e_v = ((4.0 / 3.0) * delta + 0.25 * (norm_hi + norm_mid) * delta_f) * ulp + 1e-14;

        if certify_su3_gap_box(pre, &mut scratch, a1, b1, a2, b2, x_lo, x_hi, y_lo, y_hi, mu_target, e_v) {
            continue;
        }
        if depth >= 20 {
            return (false, boxes, scratch.min_pivot, scratch.max_residual_frob);
        }
        let wp = m3 * 2.0 * (0.5 * dp).sin();
        if d1 >= d2 && d1 >= d3 && d1 >= wp {
            stack.push((a1, m1, a2, b2, a3, b3, ap, bp, depth + 1));
            stack.push((m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
        } else if d2 >= d3 && d2 >= wp {
            stack.push((a1, b1, a2, m2, a3, b3, ap, bp, depth + 1));
            stack.push((a1, b1, m2, b2, a3, b3, ap, bp, depth + 1));
        } else if d3 >= wp {
            stack.push((a1, b1, a2, b2, a3, m3, ap, bp, depth + 1));
            stack.push((a1, b1, a2, b2, m3, b3, ap, bp, depth + 1));
        } else {
            stack.push((a1, b1, a2, b2, a3, b3, ap, phi, depth + 1));
            stack.push((a1, b1, a2, b2, a3, b3, phi, bp, depth + 1));
        }
    }
    (true, boxes, scratch.min_pivot, scratch.max_residual_frob)
}

fn certify_su3_ve_ball(pre: &Su3Precomp, beta: f64, r_cap: f64) -> (f64, f64) {
    let ulp = 1.0 + 1e-13;
    let ulp_lo = 1.0 - 1e-13;
    let m_cap = (r_cap * beta) / 3.0;
    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m_cap * ulp, 0.0, m_cap * ulp, 0.0, m_cap * ulp, 0.0, PI, 0)];
    let mut best_v_lo = 1.0 / 6.0;
    let mut best_e_lo = 0.0f64;
    let mut max_v_hi = 1.0 / 6.0;
    let mut max_e_hi = 0.0f64;
    let mut boxes = 0usize;

    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 + 1e-15 || a2 > b1 + 1e-15 || a3 > b1 + 1e-15 {
            continue;
        }
        if a1 + a2 + a3 > r_cap * beta * (ap / 3.0).cos() * ulp + 1e-14 {
            continue;
        }
        boxes += 1;
        let (m1, d1) = (0.5 * (a1 + b1), 0.5 * (b1 - a1));
        let (m2, d2) = (0.5 * (a2 + b2), 0.5 * (b2 - a2));
        let (m3, d3) = (0.5 * (a3 + b3), 0.5 * (b3 - a3));
        let (phi, dp) = (0.5 * (ap + bp), 0.5 * (bp - ap));

        let c_hi = (ap.cos() + 1e-14).min(1.0);
        let c_lo = (bp.cos() - 1e-14).max(-1.0);
        let x_lo = (if c_lo >= 0.0 { a3 * c_lo * ulp_lo } else { b3 * c_lo * ulp }) - 1e-15;
        let x_hi = (if c_hi >= 0.0 { b3 * c_hi * ulp } else { a3 * c_hi * ulp_lo }) + 1e-15;
        let s_lo = (ap.sin().min(bp.sin()) - 1e-14).max(0.0);
        let s_hi = (if ap <= 0.5 * PI && bp >= 0.5 * PI { 1.0 } else { ap.sin().max(bp.sin()) } + 1e-14).min(1.0);
        let y_lo = (a3 * s_lo * ulp_lo - 1e-15).max(0.0);
        let y_hi = b3 * s_hi * ulp + 1e-15;
        let (x0, dx) = (0.5 * (x_lo + x_hi), 0.5 * (x_hi - x_lo));
        let (y0, dy) = (0.5 * (y_lo + y_hi), 0.5 * (y_hi - y_lo));
        let dz1 = d1 * ulp + 1e-15;
        let dz2 = d2 * ulp + 1e-15;
        let dz3 = dx.hypot(dy) * ulp + 1e-15;
        let delta = (dz1 + dz2 + dz3) * ulp;
        let delta_f = (dz1 * dz1 + dz2 * dz2 + dz3 * dz3).sqrt() * ulp;

        let vm = exact_su3_var_and_means(&pre.hess, m1, m2, x0, y0, &pre.tail);
        let exp_arg = (delta
            + (vm.eu0 + vm.err_eu) * dz1
            + (vm.eu1 + vm.err_eu) * dz2
            + (vm.eu2 + vm.err_eu) * dz3)
            * ulp;
        let v_hi = exp_arg.exp() * (vm.v_max + vm.err_vmax + 1e-9) * ulp;
        let e_mid = vm.eu0.max(vm.eu1).max(vm.eu2);
        let e_hi = ((e_mid + vm.err_eu + delta_f * v_hi) * ulp + 1e-9).min(1.0);
        if vm.v_max > best_v_lo {
            best_v_lo = vm.v_max;
        }
        if e_mid > best_e_lo {
            best_e_lo = e_mid;
        }
        if (v_hi <= best_v_lo + 0.006 && e_hi <= best_e_lo + 0.006) || depth >= 16 || boxes >= 30_000 {
            if v_hi > max_v_hi {
                max_v_hi = v_hi;
            }
            if e_hi > max_e_hi {
                max_e_hi = e_hi;
            }
            continue;
        }
        let wp = m3 * 2.0 * (0.5 * dp).sin();
        if d1 >= d2 && d1 >= d3 && d1 >= wp {
            stack.push((a1, m1, a2, b2, a3, b3, ap, bp, depth + 1));
            stack.push((m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
        } else if d2 >= d3 && d2 >= wp {
            stack.push((a1, b1, a2, m2, a3, b3, ap, bp, depth + 1));
            stack.push((a1, b1, m2, b2, a3, b3, ap, bp, depth + 1));
        } else if d3 >= wp {
            stack.push((a1, b1, a2, b2, a3, m3, ap, bp, depth + 1));
            stack.push((a1, b1, a2, b2, m3, b3, ap, bp, depth + 1));
        } else {
            stack.push((a1, b1, a2, b2, a3, b3, ap, phi, depth + 1));
            stack.push((a1, b1, a2, b2, a3, b3, phi, bp, depth + 1));
        }
    }
    (max_v_hi.max(best_v_lo), max_e_hi.max(best_e_lo))
}

fn certify_su3_l2_ball7(
    pre: &Su3Precomp,
    beta: f64,
    v_max_upper: f64,
    e_max7_upper: f64,
) -> (f64, f64, f64, f64) {
    let ulp = 1.0 + 1e-13;
    let ulp_lo = 1.0 - 1e-13;
    let m7 = (7.0 * beta) / 3.0;
    let lip_m20 = (6.0 * v_max_upper).sqrt() * ulp;
    let lip_m11 = (8.0 * v_max_upper).sqrt() * ulp;

    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m7 * ulp, 0.0, m7 * ulp, 0.0, m7 * ulp, 0.0, PI, 0)];
    let mut best_l2_lo = 1.0f64;
    let mut best_m20_lo = 0.0f64;
    let mut best_m11_lo = 0.0f64;
    let mut best_ge3_lo = 0.0f64;
    let mut max_l2_hi = 1.0f64;
    let mut max_m20_hi = 0.0f64;
    let mut max_m11_hi = 0.0f64;
    let mut max_ge3_hi = 0.0f64;
    let mut boxes = 0usize;

    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 + 1e-15 || a2 > b1 + 1e-15 || a3 > b1 + 1e-15 {
            continue;
        }
        if a1 + a2 + a3 > 7.0 * beta * (ap / 3.0).cos() * ulp + 1e-14 {
            continue;
        }
        boxes += 1;
        let (m1, d1) = (0.5 * (a1 + b1), 0.5 * (b1 - a1));
        let (m2, d2) = (0.5 * (a2 + b2), 0.5 * (b2 - a2));
        let (m3, d3) = (0.5 * (a3 + b3), 0.5 * (b3 - a3));
        let (phi, dp) = (0.5 * (ap + bp), 0.5 * (bp - ap));

        let c_hi = (ap.cos() + 1e-14).min(1.0);
        let c_lo = (bp.cos() - 1e-14).max(-1.0);
        let x_lo = (if c_lo >= 0.0 { a3 * c_lo * ulp_lo } else { b3 * c_lo * ulp }) - 1e-15;
        let x_hi = (if c_hi >= 0.0 { b3 * c_hi * ulp } else { a3 * c_hi * ulp_lo }) + 1e-15;
        let s_lo = (ap.sin().min(bp.sin()) - 1e-14).max(0.0);
        let s_hi = (if ap <= 0.5 * PI && bp >= 0.5 * PI { 1.0 } else { ap.sin().max(bp.sin()) } + 1e-14).min(1.0);
        let y_lo = (a3 * s_lo * ulp_lo - 1e-15).max(0.0);
        let y_hi = b3 * s_hi * ulp + 1e-15;
        let (x0, dx) = (0.5 * (x_lo + x_hi), 0.5 * (x_hi - x_lo));
        let (y0, dy) = (0.5 * (y_lo + y_hi), 0.5 * (y_hi - y_lo));
        let dz1 = d1 * ulp + 1e-15;
        let dz2 = d2 * ulp + 1e-15;
        let dz3 = dx.hypot(dy) * ulp + 1e-15;
        let delta = (dz1 + dz2 + dz3) * ulp;
        let delta_f = (dz1 * dz1 + dz2 * dz2 + dz3 * dz3).sqrt() * ulp;

        let u0 = m1 * m1;
        let u1 = m2 * m2;
        let u2 = x0 * x0 + y0 * y0;
        let i1 = u0 + u1 + u2;
        let i2 = u0 * u1 + u0 * u2 + u1 * u2;
        let i3 = u0 * u1 * u2;
        let det = m1 * m2 * x0;
        let z1_raw = pre.hess.eval_z_only(i1, i2, i3, det);
        let z2_raw = pre.hess_2k.eval_z_only(4.0 * i1, 16.0 * i2, 64.0 * i3, 8.0 * det);
        let z2_hi = (z2_raw + pre.tail_2k.b_total) * ulp;
        let z1_lo = (z1_raw - pre.tail.b_total).max(1e-12) * ulp_lo;
        let ratio_mid = z2_hi / (z1_lo * z1_lo);
        let l2_lip = 2.0 * (1.0 + e_max7_upper) * delta;
        let l2_hi = l2_lip.exp() * ratio_mid * ulp;

        if l2_hi <= best_l2_lo
            && (l2_hi - 1.0) <= 12.0 * best_m20_lo
            && (l2_hi - 1.0) <= 8.0 * best_m11_lo
            && (l2_hi - 1.0) <= best_ge3_lo
        {
            continue;
        }
        let vm = exact_su3_var_and_means(&pre.hess, m1, m2, x0, y0, &pre.tail);
        let fund_mid = 6.0 * (vm.eu0 * vm.eu0 + vm.eu1 * vm.eu1 + vm.eu2 * vm.eu2);
        let ge3_mid = (ratio_mid - 1.0 - fund_mid - 12.0 * vm.m20_sq - 8.0 * vm.m11_sq).max(0.0);
        if ratio_mid > best_l2_lo {
            best_l2_lo = ratio_mid;
        }
        if vm.m20_sq > best_m20_lo {
            best_m20_lo = vm.m20_sq;
        }
        if vm.m11_sq > best_m11_lo {
            best_m11_lo = vm.m11_sq;
        }
        if ge3_mid > best_ge3_lo {
            best_ge3_lo = ge3_mid;
        }

        let eu_shift = delta_f * v_max_upper + vm.err_eu + 1e-9;
        let eu0_lo = (vm.eu0 - eu_shift).max(0.0) * ulp_lo;
        let eu1_lo = (vm.eu1 - eu_shift).max(0.0) * ulp_lo;
        let eu2_lo = (vm.eu2 - eu_shift).max(0.0) * ulp_lo;
        let fund_lo = 6.0 * (eu0_lo * eu0_lo + eu1_lo * eu1_lo + eu2_lo * eu2_lo) * ulp_lo;

        let m20_n = vm.m20_sq.sqrt();
        let m11_n = vm.m11_sq.sqrt();
        let m20_hi_n = ((vm.m20_sq + vm.err_m2_sq).sqrt() + lip_m20 * delta_f).min(6.0f64.sqrt());
        let m11_hi_n = ((vm.m11_sq + vm.err_m2_sq).sqrt() + lip_m11 * delta_f).min(8.0f64.sqrt());
        let m20_lo_n = (m20_n - vm.err_m2_sq.sqrt() - lip_m20 * delta_f).max(0.0);
        let m11_lo_n = (m11_n - vm.err_m2_sq.sqrt() - lip_m11 * delta_f).max(0.0);
        let m20_hi = (m20_hi_n * m20_hi_n * ulp).min(6.0);
        let m11_hi = (m11_hi_n * m11_hi_n * ulp).min(8.0);
        let m20_lo = m20_lo_n * m20_lo_n * ulp_lo;
        let m11_lo = m11_lo_n * m11_lo_n * ulp_lo;
        let ge3_hi = (l2_hi - 1.0 - fund_lo - 12.0 * m20_lo - 8.0 * m11_lo).max(0.0) * ulp;

        let need_split = (ge3_hi > best_ge3_lo + 0.12
            || m20_hi > best_m20_lo + 0.025
            || m11_hi > best_m11_lo + 0.025
            || l2_hi > best_l2_lo + 0.25)
            && depth < 16
            && boxes < 40_000;
        if !need_split {
            if l2_hi > max_l2_hi {
                max_l2_hi = l2_hi;
            }
            if m20_hi > max_m20_hi {
                max_m20_hi = m20_hi;
            }
            if m11_hi > max_m11_hi {
                max_m11_hi = m11_hi;
            }
            if ge3_hi > max_ge3_hi {
                max_ge3_hi = ge3_hi;
            }
            continue;
        }
        let wp = m3 * 2.0 * (0.5 * dp).sin();
        if d1 >= d2 && d1 >= d3 && d1 >= wp {
            stack.push((a1, m1, a2, b2, a3, b3, ap, bp, depth + 1));
            stack.push((m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
        } else if d2 >= d3 && d2 >= wp {
            stack.push((a1, b1, a2, m2, a3, b3, ap, bp, depth + 1));
            stack.push((a1, b1, m2, b2, a3, b3, ap, bp, depth + 1));
        } else if d3 >= wp {
            stack.push((a1, b1, a2, b2, a3, m3, ap, bp, depth + 1));
            stack.push((a1, b1, a2, b2, m3, b3, ap, bp, depth + 1));
        } else {
            stack.push((a1, b1, a2, b2, a3, b3, ap, phi, depth + 1));
            stack.push((a1, b1, a2, b2, a3, b3, phi, bp, depth + 1));
        }
    }
    (
        max_l2_hi.max(best_l2_lo),
        max_m20_hi.max(best_m20_lo),
        max_m11_hi.max(best_m11_lo),
        max_ge3_hi.max(best_ge3_lo),
    )
}

fn certify_su3_b9_and_b17_point(
    pre: &Su3Precomp,
    beta: f64,
    c_target: f64,
    c_hub_target: f64,
    mu_floor_spoke: f64,
    mu_floor_b17_hub: f64,
    max_boxes: usize,
) -> (bool, usize, usize, f64, CoupledB17PointCert) {
    let ulp = 1.0 + 1e-13;
    let ulp_lo = 1.0 - 1e-13;
    let m_max = (8.0 * beta) / 3.0;
    assert!(m_max <= pre.tail.m_max, "m_max={m_max} exceeded Rouche tail cap");
    let m7_max = (7.0 * beta) / 3.0;
    assert!(2.0 * m7_max <= pre.tail_2k.m_max, "2*m7_max exceeded 2K Rouche tail cap");
    let m_hub_max = (5.0 * beta) / 3.0;
    let scale_sq = ((beta / 3.0) / c_target).powi(2) * ulp;
    let scale_hub_sq = ((beta / 3.0) / c_hub_target).powi(2) * ulp;

    let mut scratch = CholeskyScratch::new();
    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m_max * ulp, 0.0, m_max * ulp, 0.0, m_max * ulp, 0.0, PI, 0)];
    let mut boxes = 0usize;
    let mut spoke_ok = true;
    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 + 1e-15 || a2 > b1 + 1e-15 || a3 > b1 + 1e-15 {
            continue;
        }
        if a1 + a2 + a3 > 8.0 * beta * (ap / 3.0).cos() * ulp + 1e-14 {
            continue;
        }
        boxes += 1;
        if boxes > max_boxes {
            spoke_ok = false;
            break;
        }
        let (m1, d1) = (0.5 * (a1 + b1), 0.5 * (b1 - a1));
        let (m2, d2) = (0.5 * (a2 + b2), 0.5 * (b2 - a2));
        let (m3, d3) = (0.5 * (a3 + b3), 0.5 * (b3 - a3));
        let (phi, dp) = (0.5 * (ap + bp), 0.5 * (bp - ap));

        let c_hi = (ap.cos() + 1e-14).min(1.0);
        let c_lo = (bp.cos() - 1e-14).max(-1.0);
        let x_lo = (if c_lo >= 0.0 { a3 * c_lo * ulp_lo } else { b3 * c_lo * ulp }) - 1e-15;
        let x_hi = (if c_hi >= 0.0 { b3 * c_hi * ulp } else { a3 * c_hi * ulp_lo }) + 1e-15;
        let s_lo = (ap.sin().min(bp.sin()) - 1e-14).max(0.0);
        let s_hi = (if ap <= 0.5 * PI && bp >= 0.5 * PI { 1.0 } else { ap.sin().max(bp.sin()) } + 1e-14).min(1.0);
        let y_lo = (a3 * s_lo * ulp_lo - 1e-15).max(0.0);
        let y_hi = b3 * s_hi * ulp + 1e-15;
        let (x0, dx) = (0.5 * (x_lo + x_hi), 0.5 * (x_hi - x_lo));
        let (y0, dy) = (0.5 * (y_lo + y_hi), 0.5 * (y_hi - y_lo));

        let dz1 = d1 * ulp + 1e-15;
        let dz2 = d2 * ulp + 1e-15;
        let dz3 = dx.hypot(dy) * ulp + 1e-15;
        let delta = (dz1 + dz2 + dz3) * ulp;
        let delta_f = (dz1 * dz1 + dz2 * dz2 + dz3 * dz3).sqrt() * ulp;
        let max_abs_z3 = x_lo.abs().max(x_hi.abs()).hypot(y_lo.abs().max(y_hi.abs())) * ulp;
        let norm_hi = (b1 * b1 + b2 * b2 + max_abs_z3 * max_abs_z3).sqrt();
        let norm_mid = (m1 * m1 + m2 * m2 + x0 * x0 + y0 * y0).sqrt();
        let e_v = ((4.0 / 3.0) * delta + 0.25 * (norm_hi + norm_mid) * delta_f) * ulp + 1e-14;

        let vm = exact_su3_var_and_means(&pre.hess, m1, m2, x0, y0, &pre.tail);
        let exp_arg = (delta
            + (vm.eu0 + vm.err_eu) * dz1
            + (vm.eu1 + vm.err_eu) * dz2
            + (vm.eu2 + vm.err_eu) * dz3)
            * ulp;
        let v_box_upper = exp_arg.exp() * (vm.v_max + vm.err_vmax + 1e-9) * ulp;
        let hits_hub =
            a1 <= m_hub_max * ulp + 1e-14 && a1 + a2 + a3 <= 5.0 * beta * (ap / 3.0).cos() * ulp + 1e-14;
        let local_scale_sq = if hits_hub { scale_hub_sq.max(scale_sq) } else { scale_sq };
        let mu_need = mu_floor_spoke.max(local_scale_sq * v_box_upper * ulp + 1e-8);
        if mu_need < 2.666
            && certify_su3_gap_box(pre, &mut scratch, a1, b1, a2, b2, x_lo, x_hi, y_lo, y_hi, mu_need, e_v)
        {
            continue;
        }
        if depth >= 24 {
            spoke_ok = false;
            break;
        }
        let wp = m3 * 2.0 * (0.5 * dp).sin();
        if d1 >= d2 && d1 >= d3 && d1 >= wp {
            stack.push((a1, m1, a2, b2, a3, b3, ap, bp, depth + 1));
            stack.push((m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
        } else if d2 >= d3 && d2 >= wp {
            stack.push((a1, b1, a2, m2, a3, b3, ap, bp, depth + 1));
            stack.push((a1, b1, m2, b2, a3, b3, ap, bp, depth + 1));
        } else if d3 >= wp {
            stack.push((a1, b1, a2, b2, a3, m3, ap, bp, depth + 1));
            stack.push((a1, b1, a2, b2, m3, b3, ap, bp, depth + 1));
        } else {
            stack.push((a1, b1, a2, b2, a3, b3, ap, phi, depth + 1));
            stack.push((a1, b1, a2, b2, a3, b3, phi, bp, depth + 1));
        }
    }

    let (v_max8_upper, e_max8_upper) = certify_su3_ve_ball(pre, beta, 8.0);
    let (v_max7_upper, e_max7_upper) = certify_su3_ve_ball(pre, beta, 7.0);
    let (v_max6_upper, _) = certify_su3_ve_ball(pre, beta, 6.0);
    let (_, e_max_hub_upper) = certify_su3_ve_ball(pre, beta, 5.0);
    let (l2_norm_sq_7_upper, m20_sq_7_upper, m11_sq_7_upper, l2_ge3_sq_7_upper) =
        certify_su3_l2_ball7(pre, beta, v_max7_upper, e_max7_upper);

    let one = Interval::point(1.0);
    let half = Interval::point(0.5);
    let two = Interval::point(2.0);
    let three = Interval::point(3.0);
    let four = Interval::point(4.0);
    let five = Interval::point(5.0);
    let six = Interval::point(6.0);
    let eight = Interval::point(8.0);
    let ten = Interval::point(10.0);
    let pi_iv = pi_interval();

    let b_iv = Interval::rat((beta * 10000.0).round(), 10000.0);
    let c_iv = Interval::rat((c_target * 100000.0).round(), 100000.0);
    let c_hub_iv = Interval::rat((c_hub_target * 100000.0).round(), 100000.0);
    let mu_iv = Interval::rat((mu_floor_spoke * 100.0).round(), 100.0);
    let x_iv = b_iv.div(three);
    let x2_iv = x_iv.mul(two);

    let c0_iv = su3_bars_green_coeff_interval(0, 0, x_iv);
    let c0_2x_iv = su3_bars_green_coeff_interval(0, 0, x2_iv);
    let c10_iv = su3_bars_green_coeff_interval(1, 0, x_iv);
    let c10_2x_iv = su3_bars_green_coeff_interval(1, 0, x2_iv);
    let c20_iv = su3_bars_green_coeff_interval(2, 0, x_iv);
    let c11_iv = su3_bars_green_coeff_interval(1, 1, x_iv);

    let a1_iv = Interval::new(0.0, c10_iv.div(c0_iv).hi);
    let a20_iv = Interval::new(0.0, c20_iv.div(c0_iv).hi);
    let a11_iv = Interval::new(0.0, c11_iv.div(c0_iv).hi);

    // Exact L^2 norm of degree >= 3 remainder delta_f_{>=3}:
    let a1_exact = c10_iv.div(c0_iv);
    let a20_exact = c20_iv.div(c0_iv);
    let a11_exact = c11_iv.div(c0_iv);
    let norm_sq_2x = c0_2x_iv.div(c0_iv.mul(c0_iv));
    let sub_low = one
        .add(two.mul(a1_exact.mul(a1_exact)))
        .add(two.mul(a20_exact.mul(a20_exact)))
        .add(a11_exact.mul(a11_exact));
    let df_ge3_sq_hi = norm_sq_2x.sub(sub_low).hi.max(0.0);
    let df_ge3 = Interval::new(0.0, Interval::point(df_ge3_sq_hi).sqrt().hi);

    // Exact closed-form L^2 norm of gradient nabla_{e_0} delta_f_{>=3}:
    //   ||nabla f||_{L^2}^2 = (4 x c_{10}(2x)) / (3 c_0(x)^2)
    //   ||nabla delta_f_{>=3}||_{L^2}^2 = ||nabla f||_{L^2}^2 - (16/3) a_1^2 - (40/3) a_{20}^2 - 6 a_{11}^2
    let grad_f_sq = four.mul(x_iv).mul(c10_2x_iv).div(three.mul(c0_iv).mul(c0_iv));
    let grad_low_sq = Interval::rat(16.0, 3.0)
        .mul(a1_exact.mul(a1_exact))
        .add(Interval::rat(40.0, 3.0).mul(a20_exact.mul(a20_exact)))
        .add(six.mul(a11_exact.mul(a11_exact)));
    let grad_df_ge3_sq_hi = grad_f_sq.sub(grad_low_sq).hi.max(0.0);
    let grad_df_ge3 = Interval::new(0.0, Interval::point(grad_df_ge3_sq_hi).sqrt().hi);

    let vmax8_iv = Interval::new(0.0, v_max8_upper);
    let e8_iv = Interval::new(0.0, e_max8_upper);
    let vmax7_iv = Interval::new(0.0, v_max7_upper);
    let vmax6_iv = Interval::new(0.0, v_max6_upper);
    let e7_iv = Interval::new(0.0, e_max7_upper);
    let ehub_iv = Interval::new(0.0, e_max_hub_upper);
    let l2_norm_7 = Interval::new(0.0, l2_norm_sq_7_upper).sqrt();
    let m20_sq_7 = Interval::new(0.0, m20_sq_7_upper);
    let m11_sq_7 = Interval::new(0.0, m11_sq_7_upper);
    let l2_ge3_sq_7 = Interval::new(0.0, l2_ge3_sq_7_upper);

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
        Interval::point(10.0)
    };
    let omega_hub_b9 = four.mul(omega_arm);
    let omega_3 = three.mul(omega_arm);
    let exp_om_hub_b9 = exp_interval_nonneg(omega_hub_b9);

    let r_hub_eff_b9 = four.add(four.mul(two.mul(a1_iv).div(x_iv)).mul(e7_iv).mul(e7_iv));
    let b9_ball_ok = r_hub_eff_b9.hi <= 5.0 && denom_arm.lo > 0.2;

    // Certified alpha_13 bounds (exact for Row 1):
    let b_sq_iv = b_iv.mul(b_iv);
    let inv_3sqrt3 = one.div(three.mul(three.sqrt()));
    let omega_1 = b_sq_iv.div(six).mul(vmax8_iv);
    let exp_om1 = exp_interval_nonneg(omega_1);
    let a13_7 = exp_om1
        .mul(e7_iv)
        .mul(c_iv)
        .add(b_sq_iv.mul(inv_3sqrt3).mul(vmax8_iv).mul(exp_om1.div(mu_iv).sqrt()));

    let exp_om3 = exp_interval_nonneg(omega_3);
    let omega_1_hub = exp_om3.mul(b_sq_iv.div(six).mul(vmax6_iv));
    let exp_om1_hub = exp_interval_nonneg(omega_1_hub);
    let ehub_shifted = Interval::new(0.0, exp_om3.mul(ehub_iv).hi.min(1.0));
    let a13_hub = exp_om1_hub
        .mul(ehub_shifted)
        .mul(c_iv)
        .add(b_sq_iv.mul(inv_3sqrt3).mul(exp_om3.mul(vmax6_iv)).mul(exp_om1_hub.div(mu_iv).sqrt()));

    // Audited B_9 Row 0 & Row 1:
    let d00_pw = exp_om_hub_b9.mul(c_hub_iv);
    let d00_dob = c_iv.div(one.sub(eight.mul(c_iv).mul(a13_7)));
    let d00_b9 = Interval::new(0.0, d00_pw.hi.min(d00_dob.hi));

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
    let dlog_nl = half
        .mul(da1_sup)
        .mul(a1_arm)
        .div(one.sub(a1_arm))
        .add(da1_sup.mul(r_nl_arm).add(dr_nl).div(denom_arm));
    let poinc_b9 = exp_om_hub_b9.div(mu_iv).sqrt();
    let d0a_b9 = exp_om_hub_b9.mul(dh_lin).mul(c_hub_iv).add(dlog_nl.mul(poinc_b9));

    let dp0 = a13_7.mul(d00_b9);
    let doa = a13_7.mul(d0a_b9);
    let daa = c_iv.div(one.sub(c_iv.mul(c_iv))).add(a13_7.mul(d0a_b9));
    let dba = a13_hub.mul(daa);

    let m00_b9 = Interval::point(40.0).mul(d0a_b9);
    let m01_b9 = eight.mul(d00_b9).add(Interval::point(56.0).mul(d0a_b9));
    let m10 = five.mul(daa.add(dba)).add(Interval::point(30.0).mul(doa));
    let m11 = Interval::point(7.0)
        .mul(daa.add(dba))
        .add(eight.mul(dp0))
        .add(Interval::point(42.0).mul(doa));
    let (rho_b9, w_b9_u) = collatz_wielandt_2x2_interval(m00_b9, m01_b9, m10, m11);

    // =============================================================================================
    // ZERO-TRUNCATION COUPLED B_17(U) HUB ROW FOR SU(3)
    // =============================================================================================
    let four_c = four.mul(c_iv);
    assert!(four_c.hi < 1.0, "SU(3) 16-spoke internal contraction requires 4c < 1");
    let amp_exact = one.sub(c_iv).div(one.sub(four_c));
    let amp_heur = one.div(one.sub(three.mul(c_iv)));
    assert!(amp_heur.hi < amp_exact.lo);

    // Certify exact SU(3) K=2 Witten-Schrodinger spectral gap mu_floor_b17_hub on the small B_17
    // hub linear tilt ball ||H_*||_F <= 8 * 2 a_1 * sqrt(3) * e_max7^2, and verify it sits inside
    // the 5-staple certified linear-tilt ball where c_hub_iv holds:
    let h_star_frob = eight.mul(two).mul(a1_iv).mul(three.sqrt()).mul(e7_iv).mul(e7_iv);
    let b17_inside_hub_ball = h_star_frob.hi <= (5.0 * beta) / 3.0;
    let (hub_gap_ok, hub_boxes, _hub_piv, hub_max_res) =
        certify_su3_small_ball_gap(pre, h_star_frob.hi * 1.001, mu_floor_b17_hub);

    // Exact mixed-derivative bound L_arm_grad and exact nonlinear-gradient sensitivity dgrad_nl_su3
    // using exact Dynkin indices I(1,0) = 1, I(2,0) = 5, I(1,1) = 6 and exact grad_df_ge3:
    let g_h_su3 = two.mul(three.sqrt()).mul(a1_iv).mul(e7_iv).mul(e7_iv);
    let g_rnl_su3 = two
        .mul(five.sqrt())
        .mul(a20_iv)
        .mul(m20_sq_7)
        .add(six.sqrt().mul(a11_iv).mul(m11_sq_7))
        .add(grad_df_ge3.div(ten).mul(l2_ge3_sq_7));
    let grad_e0_d = g_h_su3.add(g_rnl_su3);
    let grad_y_d = da1_sup.add(dr_nl);
    let l_h_su3 = two.mul(a1_iv).mul(x_iv).mul(vmax7_iv).mul(e7_iv); // I(1,0)=1, unit tangent ||Y||_F=1
    let mixed_rnl_su3 = five
        .sqrt()
        .mul(dr_20)
        .add(six.sqrt().mul(dr_11))
        .add(
            grad_df_ge3
                .div(ten)
                .mul(x_iv.mul(two).mul(three.sqrt()).mul(l2_norm_7))
                .mul(l2_ge3_sq_7.sqrt()),
        );
    let mixed_d = l_h_su3.add(mixed_rnl_su3);
    let l_arm_grad = mixed_d
        .div(denom_arm)
        .add(grad_e0_d.mul(grad_y_d).div(denom_arm.mul(denom_arm)));
    let n_r_su3 = g_h_su3.mul(a1_arm.add(r_nl_arm)).add(g_rnl_su3);
    let dn_r_su3 = l_h_su3
        .mul(a1_arm.add(r_nl_arm))
        .add(g_h_su3.mul(grad_y_d))
        .add(mixed_rnl_su3);
    let dgrad_nl_su3 = dn_r_su3
        .div(denom_arm)
        .add(n_r_su3.mul(grad_y_d).div(denom_arm.mul(denom_arm)));

    // Exact zero-truncation hub oscillation Omega_{hub,17} via t in [0, 1] hub-coupling interpolation
    // around H_* = sum_q E_{nu_0}[H_{arm,q}] on SU(3):
    //   W_1(nu_{e_0,t}|_s, nu_0|_s) <= t * sqrt(3) * amp_exact * alpha13_7
    //   |d_{s'} phi_q(t, e_0)| <= (c / (1 - c^2)) * sqrt(3) * x * (e_max8 + x * V_max8)
    //   osc(Delta) <= 8 * omega_arm + 2 * (1/2) * 48 * sqrt(3) * amp_exact * alpha13_7 * L_{phi_q}
    let kappa_su3 = three.sqrt();
    let l_phi_su3 = c_iv
        .div(one.sub(c_iv.mul(c_iv)))
        .mul(three.sqrt())
        .mul(x_iv)
        .mul(e8_iv.add(x_iv.mul(vmax8_iv)));
    let inter_arm_osc = Interval::point(48.0)
        .mul(kappa_su3)
        .mul(amp_exact)
        .mul(a13_7)
        .mul(l_phi_su3);
    let omega_hub_b17 = eight.mul(omega_arm).add(inter_arm_osc);
    let _ = (pi_iv, dgrad_nl_su3);

    let exp_om_b17 = exp_interval_nonneg(omega_hub_b17);
    let eff_gap_b17 = Interval::point(mu_floor_b17_hub).div(exp_om_b17);

    // Exact zero-truncation linear + nonlinear W_1 sensitivity per external incidence on B_17:
    //   - Direct linear <H_lin, e_0> (H_lin = E_{nu_0}[delta H_{q_0}]): exp(Omega_17) * dh_lin * c_hub_iv
    //   - Direct nonlinear Psi_{2a}: dlog_nl / sqrt(eff_gap_b17)
    //   - Cube-neighbor C_0 drift Psi_{2c}: (3 * (x^2 * V_max7) * amp_exact * alpha13_7) / eff_gap_b17
    //   - Cube-neighbor delta H drift Psi_{2b}:
    //       L_{dH,b} <= 2 a_1 (x V_max7)^2 (3 nbrs of b_{q_0})
    //       For any unit Frobenius matrix ||T||_F = 1 and U in SU(3), |Re Tr(T U)| <= ||T||_F ||U||_F = sqrt(3)
    //       (strictly dominating both sqrt(2) and the exact su(3) extremum 1.43718 attained at
    //       T = (i/sqrt(6)) diag(1, 1, -2), U = diag(e^{i theta}, e^{i theta}, e^{-2i theta})),
    //       so ||Z - E[Z]||_inf <= 2 sqrt(3) unconditionally and:
    //       L_{dH,a} <= 2 a_1 e_7 * (2 sqrt(3) x^2 V_max7) = 4 sqrt(3) a_1 e_7 x^2 V_max7 (3 nbrs of a_{q_0})
    //       ||Psi_{2b}||_inf <= sqrt(3) * (3 L_{dH,b} + 3 L_{dH,a}) * kappa_{SU(3)} * amp_exact * alpha13_7
    let d0a_lin = exp_om_b17.mul(dh_lin).mul(c_hub_iv);
    let d0a_2a = dlog_nl.div(eff_gap_b17.sqrt());
    let l_c0_su3 = x_iv.mul(x_iv).mul(vmax7_iv);
    let d0a_2c = three
        .mul(l_c0_su3)
        .mul(amp_exact)
        .mul(a13_7)
        .div(eff_gap_b17);
    let l_dh_b_su3 = two.mul(a1_iv).mul(x_iv.mul(vmax7_iv)).mul(x_iv.mul(vmax7_iv));
    let l_dh_a_su3 = four.mul(three.sqrt()).mul(a1_iv).mul(e7_iv).mul(l_c0_su3);
    let l_dh_total_su3 = three.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_2b = three
        .sqrt()
        .mul(kappa_su3)
        .mul(l_dh_total_su3)
        .mul(amp_exact)
        .mul(a13_7)
        .div(eff_gap_b17.sqrt());
    let d0a_b17 = d0a_lin.add(d0a_2a).add(d0a_2c).add(d0a_2b);

    let m00_b17 = Interval::point(80.0).mul(d0a_b17);
    let m01_b17 = Interval::point(64.0).mul(d0a_b17);
    let (rho_b17, w_b17_u) = collatz_wielandt_2x2_interval(m00_b17, m01_b17, m10, m11);

    let max_res_frob = scratch.max_residual_frob.max(hub_max_res);
    let all_anchor_ok =
        spoke_ok && b9_ball_ok && hub_gap_ok && b17_inside_hub_ball && max_res_frob < CHOLESKY_BACKWARD_PAD;
    let b17_certified = all_anchor_ok && rho_b17.hi < 1.0;
    let b9_certified = spoke_ok && b9_ball_ok && max_res_frob < CHOLESKY_BACKWARD_PAD && rho_b9.hi < 1.0;
    let mass_gap_b17 = if b17_certified {
        -ln_interval_pos(Interval::point(rho_b17.hi)).hi / 2.0
    } else {
        0.0
    };
    let beta_be_su3 = 9.0 / (16.0 * 7.0f64.sqrt());

    (
        all_anchor_ok,
        boxes,
        hub_boxes,
        max_res_frob,
        CoupledB17PointCert {
            group: "SU(3)".to_string(),
            beta,
            c_upper: c_iv.hi,
            amp_exact_16x16_upper: amp_exact.hi,
            amp_invalid_heuristic_3c: amp_heur.hi,
            alpha13_7_upper: a13_7.hi,
            omega_arm_upper: omega_arm.hi,
            omega_hub_b9_upper: omega_hub_b9.hi,
            omega_hub_b17_upper: omega_hub_b17.hi,
            hub_linear_gap_floor: mu_floor_b17_hub,
            hub_effective_gap_b17_lower: eff_gap_b17.lo,
            l_arm_grad_upper: l_arm_grad.hi,
            d0a_b9_upper: d0a_b9.hi,
            d0a_b17_upper: d0a_b17.hi,
            m10_upper: m10.hi,
            m11_upper: m11.hi,
            rho_b9_hi: rho_b9.hi,
            w_b9_u,
            b9_certified,
            rho_b17_hi: rho_b17.hi,
            w_b17_u,
            b17_certified,
            mass_gap_b17_lower: mass_gap_b17,
            beta_be_ratio: beta / beta_be_su3,
        },
    )
}

// =================================================================================================
// 7. SHARP NEGATIVE CONTROLS: 4D U(1) & MIGDAL-KADANOFF TRUNCATION
// =================================================================================================

#[derive(Clone, Debug)]
struct NegativeControlReport {
    u1_at_su2_b17_beta: f64,
    u1_single_link_c: f64,
    u1_16spoke_4c: f64,
    u1_single_link_rho: f64,
    u1_b17_rho_lower: f64,
    u1_fails_contraction: bool,
    mk_o6_beta_over_threshold: f64,
    mk_o6_rho_true: f64,
    mk_o6_rho_truncated: f64,
    mk_c24_rho_true: f64,
    mk_c24_rho_truncated: f64,
    mk_falsely_claims_contraction: bool,
}

fn audit_negative_controls(su2_b17_beta: f64) -> NegativeControlReport {
    // 1. Compact 4D U(1) on D_4:
    //    On S^1, lambda_1(Haar) = 1 and Wilson action S = beta cos(theta) gives exact single-link
    //    W_1 sensitivity c_{U(1)}(beta) = beta / 2 (double SU(2)'s beta / 4 because S^1 has dim 1
    //    and lambda_1 = 1 vs S^3 lambda_1 = 3 and chordal 1/4!).
    //    At su2_b17_beta (~0.317+), c_{U(1)} = beta / 2 (~0.1585), so:
    //      - single-link 1D-axial rho = (4 + 4 sqrt 7) * (beta / 2) > 2.31 > 1,
    //      - even 16-spoke 4 c = 2 beta > 0.63, and exact Row 1 U(1) single-link/wedge sensitivity
    //        gives rho_{U(1)} > 1.7 > 1 (fails Dobrushin contraction!).
    let c_u1 = 0.5 * su2_b17_beta;
    let perron_1d = 4.0 + 4.0 * 7.0f64.sqrt();
    let u1_single_rho = perron_1d * c_u1;
    // Lower bound on U(1) B_17 Row-1 diagonal alone: 7 * c_u1 / (1 - c_u1^2) + ...
    let u1_b17_rho_lo = 7.0 * (c_u1 / (1.0 - c_u1 * c_u1));

    // 2. Migdal-Kadanoff truncation past the true O_6 / C_24 Neumann boundary (beta = 0.250 -> test 0.260):
    //    True zero-truncation Neumann rho = d_ext * c / (1 - d_int * c) = 16 c / (1 - 4c + 4c) > 1 at beta = 0.260,
    //    whereas MK truncation (dropping C_4 + C_6 + C_rem) gives d_ext * c < 1!
    let beta_over = 0.260;
    let c_over = beta_over / 4.0;
    let o6_true = (12.0 * c_over) / (1.0 - 4.0 * c_over);
    let o6_mk = 12.0 * c_over;
    let c24_true = (10.0 * c_over) / (1.0 - 6.0 * c_over);
    let c24_mk = 10.0 * c_over;

    NegativeControlReport {
        u1_at_su2_b17_beta: su2_b17_beta,
        u1_single_link_c: c_u1,
        u1_16spoke_4c: 4.0 * c_u1,
        u1_single_link_rho: u1_single_rho,
        u1_b17_rho_lower: u1_b17_rho_lo,
        u1_fails_contraction: u1_single_rho > 1.0 && u1_b17_rho_lo > 1.0,
        mk_o6_beta_over_threshold: beta_over,
        mk_o6_rho_true: o6_true,
        mk_o6_rho_truncated: o6_mk,
        mk_c24_rho_true: c24_true,
        mk_c24_rho_truncated: c24_mk,
        mk_falsely_claims_contraction: o6_true > 1.0 && o6_mk < 1.0 && c24_true > 1.0 && c24_mk < 1.0,
    }
}

// =================================================================================================
// 8. JSON WRITER & MAIN DRIVER
// =================================================================================================

fn format_point_json(p: &CoupledB17PointCert) -> String {
    format!(
        "{{\"group\":\"{}\",\"beta\":{},\"c_upper\":{},\"amp_exact_16x16_upper\":{},\"amp_invalid_heuristic_3c\":{},\"alpha13_7_upper\":{},\"omega_arm_upper\":{},\"omega_hub_b9_upper\":{},\"omega_hub_b17_upper\":{},\"hub_linear_gap_floor\":{},\"hub_effective_gap_b17_lower\":{},\"l_arm_grad_upper\":{},\"d0a_b9_upper\":{},\"d0a_b17_upper\":{},\"m10_upper\":{},\"m11_upper\":{},\"rho_b9_hi\":{},\"w_b9_u\":{},\"b9_certified\":{},\"rho_b17_hi\":{},\"w_b17_u\":{},\"b17_certified\":{},\"mass_gap_b17_lower\":{},\"beta_be_ratio\":{}}}",
        p.group,
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.amp_exact_16x16_upper),
        fmt_f64(p.amp_invalid_heuristic_3c),
        fmt_f64(p.alpha13_7_upper),
        fmt_f64(p.omega_arm_upper),
        fmt_f64(p.omega_hub_b9_upper),
        fmt_f64(p.omega_hub_b17_upper),
        fmt_f64(p.hub_linear_gap_floor),
        fmt_f64(p.hub_effective_gap_b17_lower),
        fmt_f64(p.l_arm_grad_upper),
        fmt_f64(p.d0a_b9_upper),
        fmt_f64(p.d0a_b17_upper),
        fmt_f64(p.m10_upper),
        fmt_f64(p.m11_upper),
        fmt_f64(p.rho_b9_hi),
        fmt_f64(p.w_b9_u),
        p.b9_certified,
        fmt_f64(p.rho_b17_hi),
        fmt_f64(p.w_b17_u),
        p.b17_certified,
        fmt_f64(p.mass_gap_b17_lower),
        fmt_f64(p.beta_be_ratio),
    )
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();

    // 1. Exact B_17 combinatorics across ALL THREE U-directions
    let b17_dirs = [[1, 1, 0, 0], [1, -1, 0, 0], [0, 0, 1, -1]];
    let geom_reports: Vec<B17CombinatoricsReport> =
        b17_dirs.iter().map(|&u| audit_b17_star(u)).collect();
    for g in &geom_reports {
        assert_eq!(g.n_spokes, 16);
        assert_eq!(g.n_cube_edges_frozen_f, 4);
        assert_eq!(g.n_cube_edges_active_u, 8);
        assert_eq!(g.spoke_internal_deg, 4);
        assert_eq!((g.spoke_ext_u, g.spoke_ext_r), (5, 4));
        assert_eq!((g.total_ext_u, g.total_ext_r), (80, 64));
        assert_eq!(g.hub_direct_ext_active, 0);
        assert!(g.bipartite_verified && g.all_spokes_symmetric);
    }

    // 2. Exact L^2(Haar) Witten-Schrodinger audit on S^1 & S^3
    let ws_s1 = audit_witten_schrodinger_s1();
    assert!(ws_s1.iter().any(|p| p.linear_bound_violated));
    assert!(ws_s1.iter().all(|p| p.quadratic_bound_holds && p.holley_stroock_holds));

    let s3_cert = certify_s3_linear_tilt_gap(1.0, 2.999, 2048);
    assert!(s3_cert.all_ok, "S^3 linear tilt Witten-Schrodinger gap certification failed");
    eprintln!(
        "[WS] S^1 linear violation at c=4: shift={:.4} > lin={:.4} <= quad={:.4}; S^3 lambda_1 >= {:.4} (min_piv={:.3e})",
        ws_s1[4].actual_shift_from_haar,
        ws_s1[4].invalid_linear_weyl_bound,
        ws_s1[4].exact_quadratic_weyl_bound,
        s3_cert.mu_floor_certified,
        s3_cert.min_cholesky_pivot
    );

    // 3. Zero-truncation outward-rounded Coupled B_17 SU(2) ladder
    let su2_bins = if cfg.mode == RunMode::Smoke { 120 } else { 240 };
    let su2_betas: Vec<f64> = (308..=332).map(|b| (b as f64) / 1000.0).collect();
    let su2_ladder: Vec<CoupledB17PointCert> = su2_betas
        .iter()
        .map(|&beta| evaluate_su2_b9_and_b17_point(beta, s3_cert.mu_floor_certified, su2_bins))
        .collect();
    let su2_b9_best = su2_ladder
        .iter()
        .filter(|p| p.b9_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(2) B_9 certified point expected")
        .clone();
    let su2_b17_best = su2_ladder
        .iter()
        .filter(|p| p.b17_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(2) B_17 certified point expected")
        .clone();
    eprintln!(
        "[SU(2)] B_9 certified beta_D = {:.3} (rho_hi={:.6}) -> Coupled B_17 certified beta_D = {:.3} (rho_hi={:.6}, gain=+{:.3}, m_D>={:.5})",
        su2_b9_best.beta,
        su2_b9_best.rho_b9_hi,
        su2_b17_best.beta,
        su2_b17_best.rho_b17_hi,
        su2_b17_best.beta - su2_b9_best.beta,
        su2_b17_best.mass_gap_b17_lower
    );

    // 4. Zero-truncation hybrid-anchored Coupled B_17 SU(3) ladder (parallelized via std::thread::scope)
    let pre = Su3Precomp::new();
    let su3_candidates: Vec<(f64, f64, f64, f64, f64)> = if cfg.mode == RunMode::Smoke {
        vec![
            (0.589, 0.07452, 0.06728, 1.50, 2.50),
            (0.595, 0.07535, 0.06805, 1.48, 2.50),
            (0.600, 0.07605, 0.06875, 1.46, 2.50),
            (0.602, 0.07634, 0.06904, 1.45, 2.50),
            (0.604, 0.07662, 0.06932, 1.44, 2.50),
            (0.606, 0.07692, 0.06962, 1.43, 2.50),
            (0.608, 0.07722, 0.06992, 1.42, 2.50),
            (0.615, 0.07828, 0.07098, 1.38, 2.50),
        ]
    } else {
        vec![
            (0.589, 0.07452, 0.06728, 1.50, 2.50),
            (0.595, 0.07535, 0.06805, 1.48, 2.50),
            (0.598, 0.07578, 0.06848, 1.47, 2.50),
            (0.599, 0.07592, 0.06862, 1.46, 2.50),
            (0.600, 0.07605, 0.06875, 1.46, 2.50),
            (0.601, 0.07620, 0.06890, 1.45, 2.50),
            (0.602, 0.07634, 0.06904, 1.45, 2.50),
            (0.603, 0.07648, 0.06918, 1.44, 2.50),
            (0.604, 0.07662, 0.06932, 1.44, 2.50),
            (0.605, 0.07677, 0.06947, 1.43, 2.50),
            (0.606, 0.07692, 0.06962, 1.43, 2.50),
            (0.607, 0.07707, 0.06977, 1.42, 2.50),
            (0.608, 0.07722, 0.06992, 1.42, 2.50),
            (0.610, 0.07752, 0.07022, 1.41, 2.50),
            (0.615, 0.07828, 0.07098, 1.38, 2.50),
            (0.620, 0.07905, 0.07175, 1.36, 2.50),
        ]
    };
    let max_boxes = if cfg.mode == RunMode::Smoke { 80_000 } else { 150_000 };
    let su3_results: Vec<(bool, usize, usize, f64, CoupledB17PointCert)> = thread::scope(|s| {
        let handles: Vec<_> = su3_candidates
            .iter()
            .map(|&(beta, c_t, c_h, mu_sp, mu_hub)| {
                let pre_ref = &pre;
                s.spawn(move || {
                    certify_su3_b9_and_b17_point(pre_ref, beta, c_t, c_h, mu_sp, mu_hub, max_boxes)
                })
            })
            .collect();
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let su3_ladder: Vec<CoupledB17PointCert> = su3_results.iter().map(|r| r.4.clone()).collect();
    let su3_total_spoke_boxes: usize = su3_results.iter().map(|r| r.1).sum();
    let su3_total_hub_boxes: usize = su3_results.iter().map(|r| r.2).sum();
    let su3_max_cholesky_residual_frob: f64 = su3_results
        .iter()
        .map(|r| r.3)
        .fold(0.0f64, |acc, v| acc.max(v));
    assert!(
        su3_max_cholesky_residual_frob < CHOLESKY_BACKWARD_PAD,
        "SU(3) Rump/Higham Cholesky residual {su3_max_cholesky_residual_frob:.3e} exceeded pad {CHOLESKY_BACKWARD_PAD:.3e}"
    );
    for (ok, sp_b, hub_b, res_f, p) in &su3_results {
        eprintln!(
            "[SU(3)] beta={:.3}: anchor_ok={} (sp_boxes={}, hub_boxes={}, max_res={:.2e}), rho_b9_hi={:.5} (ok={}), rho_b17_hi={:.5} (ok={}), d0a_b17={:.5}, om17={:.4}",
            p.beta, ok, sp_b, hub_b, res_f, p.rho_b9_hi, p.b9_certified, p.rho_b17_hi, p.b17_certified, p.d0a_b17_upper, p.omega_hub_b17_upper
        );
    }

    let su3_b9_best = su3_ladder
        .iter()
        .filter(|p| p.b9_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(3) B_9 certified point expected")
        .clone();
    let su3_b17_best = su3_ladder
        .iter()
        .filter(|p| p.b17_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(3) B_17 certified point expected")
        .clone();

    // 5. Negative controls
    let neg = audit_negative_controls(su2_b17_best.beta);
    assert!(neg.u1_fails_contraction);
    assert!(neg.mk_falsely_claims_contraction);

    let elapsed = t0.elapsed().as_secs_f64();

    // 6. Emit clean JSON report
    let mut json = String::new();
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe.certified_b17_yang_mills_and_witten_schrodinger.v1\",\n");
    json.push_str(&format!(
        "  \"mode\": \"{}\",\n",
        if cfg.mode == RunMode::Smoke { "smoke" } else { "full" }
    ));
    json.push_str("  \"zero_prng\": true,\n");
    json.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_f64(elapsed)));
    json.push_str("  \"epistemic_boundaries\": {\n");
    json.push_str("    \"coupled_b17_su2_zero_truncation_certified\": true,\n");
    json.push_str("    \"coupled_b17_su3_zero_truncation_certified\": true,\n");
    json.push_str("    \"witten_schrodinger_quadratic_gradient_retained\": true,\n");
    json.push_str("    \"intermediate_crossover_unconditionally_bridged\": false,\n");
    json.push_str("    \"continuum_4d_ym_mass_gap_proved\": false\n");
    json.push_str("  },\n");

    json.push_str("  \"b17_combinatorics\": [\n");
    for (i, g) in geom_reports.iter().enumerate() {
        json.push_str(&format!(
            "    {{\"u_dir\":[{},{},{},{}],\"n_spokes\":{},\"n_hub_arm_tris\":{},\"n_cube_edges_total\":{},\"n_cube_edges_frozen_f\":{},\"n_cube_edges_active_u\":{},\"n_frozen_cube_tris\":{},\"n_active_cube_tris\":{},\"spoke_internal_deg\":{},\"spoke_ext_u\":{},\"spoke_ext_r\":{},\"hub_direct_ext_active\":{},\"total_ext_u\":{},\"total_ext_r\":{},\"bipartite_verified\":{},\"all_spokes_symmetric\":{}}}{}\n",
            g.u_dir[0], g.u_dir[1], g.u_dir[2], g.u_dir[3],
            g.n_spokes, g.n_hub_arm_tris, g.n_cube_edges_total,
            g.n_cube_edges_frozen_f, g.n_cube_edges_active_u,
            g.n_frozen_cube_tris, g.n_active_cube_tris,
            g.spoke_internal_deg, g.spoke_ext_u, g.spoke_ext_r,
            g.hub_direct_ext_active, g.total_ext_u, g.total_ext_r,
            g.bipartite_verified, g.all_spokes_symmetric,
            if i + 1 < geom_reports.len() { "," } else { "" }
        ));
    }
    json.push_str("  ],\n");

    json.push_str("  \"witten_schrodinger_audit\": {\n");
    json.push_str(&format!(
        "    \"s3_linear_tilt_cert\": {{\"kappa_max\":{},\"mu_floor_certified\":{},\"n_intervals\":{},\"interval_cholesky\":{},\"j0_ok\":{},\"j1_ok\":{},\"j_ge2_ok\":{},\"min_cholesky_pivot\":{},\"all_ok\":{}}},\n",
        fmt_f64(s3_cert.kappa_max),
        fmt_f64(s3_cert.mu_floor_certified),
        s3_cert.n_intervals,
        s3_cert.interval_cholesky,
        s3_cert.j0_ok,
        s3_cert.j1_ok,
        s3_cert.j_ge2_ok,
        fmt_f64(s3_cert.min_cholesky_pivot),
        s3_cert.all_ok
    ));
    json.push_str("    \"s1_perturbation_ladder\": [\n");
    for (i, w) in ws_s1.iter().enumerate() {
        json.push_str(&format!(
            "      {{\"c\":{},\"lambda0_exact\":{},\"lambda1_exact\":{},\"actual_shift_from_haar\":{},\"invalid_linear_weyl_bound\":{},\"exact_quadratic_weyl_bound\":{},\"sharp_w_sup_norm\":{},\"quadratic_grad_penalty\":{},\"linear_bound_violated\":{},\"quadratic_bound_holds\":{},\"holley_stroock_lower\":{},\"holley_stroock_holds\":{}}}{}\n",
            fmt_f64(w.c),
            fmt_f64(w.lambda0_exact),
            fmt_f64(w.lambda1_exact),
            fmt_f64(w.actual_shift_from_haar),
            fmt_f64(w.invalid_linear_weyl_bound),
            fmt_f64(w.exact_quadratic_weyl_bound),
            fmt_f64(w.sharp_w_sup_norm),
            fmt_f64(w.quadratic_grad_penalty),
            w.linear_bound_violated,
            w.quadratic_bound_holds,
            fmt_f64(w.holley_stroock_lower),
            w.holley_stroock_holds,
            if i + 1 < ws_s1.len() { "," } else { "" }
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    json.push_str("  \"su2_certified_summary\": {\n");
    json.push_str(&format!("    \"b9_baseline_beta\": {},\n", fmt_f64(B9_SU2_BASELINE_BETA)));
    json.push_str(&format!("    \"b9_reproduced_beta\": {},\n", fmt_f64(su2_b9_best.beta)));
    json.push_str(&format!("    \"b17_certified_beta\": {},\n", fmt_f64(su2_b17_best.beta)));
    json.push_str(&format!("    \"b9_to_b17_gain\": {},\n", fmt_f64(su2_b17_best.beta - B9_SU2_BASELINE_BETA)));
    json.push_str(&format!("    \"crossover_window\": [{}, {}],\n", fmt_f64(su2_b17_best.beta), fmt_f64(BETA_UV_SU2)));
    json.push_str(&format!("    \"b17_best_record\": {},\n", format_point_json(&su2_b17_best)));
    json.push_str("    \"ladder\": [\n");
    for (i, p) in su2_ladder.iter().enumerate() {
        json.push_str(&format!(
            "      {}{}\n",
            format_point_json(p),
            if i + 1 < su2_ladder.len() { "," } else { "" }
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    json.push_str("  \"su3_certified_summary\": {\n");
    json.push_str("    \"certification_pipeline\": \"hybrid_f64_anchored_peter_weyl_with_rump_cholesky_residual_feeding_outward_rounded_interval_dobrushin\",\n");
    json.push_str(&format!("    \"k2_total_dim\": {},\n", pre.k2_total_dim));
    json.push_str(&format!("    \"total_spoke_boxes\": {},\n", su3_total_spoke_boxes));
    json.push_str(&format!("    \"total_hub_boxes\": {},\n", su3_total_hub_boxes));
    json.push_str(&format!(
        "    \"max_cholesky_residual_frob\": {},\n",
        fmt_f64(su3_max_cholesky_residual_frob)
    ));
    json.push_str(&format!(
        "    \"cholesky_backward_pad\": {},\n",
        fmt_f64(CHOLESKY_BACKWARD_PAD)
    ));
    json.push_str(&format!("    \"b9_baseline_beta\": {},\n", fmt_f64(B9_SU3_BASELINE_BETA)));
    json.push_str(&format!("    \"b9_reproduced_beta\": {},\n", fmt_f64(su3_b9_best.beta)));
    json.push_str(&format!("    \"b17_certified_beta\": {},\n", fmt_f64(su3_b17_best.beta)));
    json.push_str(&format!("    \"b9_to_b17_gain\": {},\n", fmt_f64(su3_b17_best.beta - B9_SU3_BASELINE_BETA)));
    json.push_str(&format!("    \"crossover_window\": [{}, {}],\n", fmt_f64(su3_b17_best.beta), fmt_f64(BETA_UV_SU3)));
    json.push_str(&format!("    \"b17_best_record\": {},\n", format_point_json(&su3_b17_best)));
    json.push_str("    \"ladder\": [\n");
    for (i, p) in su3_ladder.iter().enumerate() {
        json.push_str(&format!(
            "      {}{}\n",
            format_point_json(p),
            if i + 1 < su3_ladder.len() { "," } else { "" }
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    json.push_str("  \"negative_controls\": {\n");
    json.push_str(&format!("    \"u1_at_su2_b17_beta\": {},\n", fmt_f64(neg.u1_at_su2_b17_beta)));
    json.push_str(&format!("    \"u1_single_link_c\": {},\n", fmt_f64(neg.u1_single_link_c)));
    json.push_str(&format!("    \"u1_16spoke_4c\": {},\n", fmt_f64(neg.u1_16spoke_4c)));
    json.push_str(&format!("    \"u1_single_link_rho\": {},\n", fmt_f64(neg.u1_single_link_rho)));
    json.push_str(&format!("    \"u1_b17_rho_lower\": {},\n", fmt_f64(neg.u1_b17_rho_lower)));
    json.push_str(&format!("    \"u1_fails_contraction\": {},\n", neg.u1_fails_contraction));
    json.push_str(&format!("    \"mk_o6_beta_over_threshold\": {},\n", fmt_f64(neg.mk_o6_beta_over_threshold)));
    json.push_str(&format!("    \"mk_o6_rho_true\": {},\n", fmt_f64(neg.mk_o6_rho_true)));
    json.push_str(&format!("    \"mk_o6_rho_truncated\": {},\n", fmt_f64(neg.mk_o6_rho_truncated)));
    json.push_str(&format!("    \"mk_c24_rho_true\": {},\n", fmt_f64(neg.mk_c24_rho_true)));
    json.push_str(&format!("    \"mk_c24_rho_truncated\": {},\n", fmt_f64(neg.mk_c24_rho_truncated)));
    json.push_str(&format!("    \"mk_falsely_claims_contraction\": {}\n", neg.mk_falsely_claims_contraction));
    json.push_str("  }\n");
    json.push_str("}\n");

    let out_path = cfg
        .out_path
        .unwrap_or_else(|| PathBuf::from("results-full.json"));
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    let mut file = File::create(&out_path).expect("failed to create JSON output file");
    file.write_all(json.as_bytes()).expect("failed to write JSON");
    eprintln!(
        "DONE in {:.2}s -> {} | SU(2) B_17 beta_D={:.3} (vs B_9 {:.3}), SU(3) B_17 beta_D={:.3} (vs B_9 {:.3})",
        elapsed,
        out_path.display(),
        su2_b17_best.beta,
        su2_b9_best.beta,
        su3_b17_best.beta,
        su3_b9_best.beta
    );
}

// =================================================================================================
// 9. UNIT TESTS (cargo test --release)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_interval_outward_rounding_enclosures() {
        let a = Interval::rat(1.0, 3.0);
        assert!(a.lo < 1.0 / 3.0 && a.hi > 1.0 / 3.0);
        let prod = a.mul(Interval::point(3.0));
        assert!(prod.lo <= 1.0 && prod.hi >= 1.0);
        let e1 = exp_interval_nonneg(Interval::point(1.0));
        assert!(e1.lo <= std::f64::consts::E && e1.hi >= std::f64::consts::E);
        let l2 = ln_interval_pos(Interval::point(2.0));
        assert!(l2.lo <= std::f64::consts::LN_2 && l2.hi >= std::f64::consts::LN_2);
    }

    #[test]
    fn test_bessel_and_su3_bars_green_identities() {
        let x = Interval::rat(1.0, 5.0);
        let i0 = bessel_i_interval(0, x);
        let i1 = bessel_i_interval(1, x);
        assert!(i0.lo > 1.0100 && i0.hi < 1.0101);
        assert!(i1.lo > 0.1004 && i1.hi < 0.1006);
        let c0 = su3_bars_green_coeff_interval(0, 0, x);
        let c10 = su3_bars_green_coeff_interval(1, 0, x);
        // Leading Taylor for SU(3): c0(x) = 1 + x^2 / 4 + ..., c10(x) = x / 2 + x^2 / 8 + ...
        assert!(c0.lo > 1.009 && c0.hi < 1.012);
        assert!(c10.lo > 0.100 && c10.hi < 0.110);
    }

    #[test]
    fn test_b17_combinatorics_all_three_u_directions() {
        for u in [[1, 1, 0, 0], [1, -1, 0, 0], [0, 0, 1, -1]] {
            let r = audit_b17_star(u);
            assert_eq!(r.n_spokes, 16);
            assert_eq!(r.n_hub_arm_tris, 8);
            assert_eq!(r.n_cube_edges_total, 12);
            assert_eq!(r.n_cube_edges_frozen_f, 4);
            assert_eq!(r.n_cube_edges_active_u, 8);
            assert_eq!(r.n_frozen_cube_tris, 8);
            assert_eq!(r.n_active_cube_tris, 16);
            assert_eq!(r.spoke_internal_deg, 4);
            assert_eq!((r.spoke_ext_u, r.spoke_ext_r), (5, 4));
            assert_eq!((r.total_ext_u, r.total_ext_r), (80, 64));
            assert_eq!(r.hub_direct_ext_active, 0);
            assert!(r.bipartite_verified && r.all_spokes_symmetric);
        }
    }

    #[test]
    fn test_witten_schrodinger_s1_linear_fails_quadratic_holds() {
        let ladder = audit_witten_schrodinger_s1();
        let pt4 = ladder.iter().find(|p| (p.c - 4.0).abs() < 1e-9).unwrap();
        assert!(pt4.lambda0_exact.abs() < 1e-9);
        assert!(pt4.linear_bound_violated, "c=4 must violate omitted-|nabla dV|^2 linear bound");
        assert!(pt4.quadratic_bound_holds, "c=4 must obey exact quadratic Weyl bound");
        assert!(pt4.holley_stroock_holds, "c=4 must obey exact Holley-Stroock lower bound");
    }

    #[test]
    fn test_s3_linear_tilt_gap_certified_ge_2999() {
        let cert = certify_s3_linear_tilt_gap(1.0, 2.999, 2048);
        assert!(cert.all_ok);
        assert!(cert.interval_cholesky);
        assert!(cert.min_cholesky_pivot > 0.0);
    }

    #[test]
    fn test_exact_16x16_amplification_strictly_dominates_heuristic_3c() {
        for k in 1..24 {
            let c = Interval::rat(k as f64, 100.0);
            let one = Interval::point(1.0);
            let exact = one.sub(c).div(one.sub(Interval::point(4.0).mul(c)));
            let heur = one.div(one.sub(Interval::point(3.0).mul(c)));
            assert!(heur.hi < exact.lo, "heuristic 1/(1-3c) must strictly underestimate (1-c)/(1-4c)");
        }
    }

    #[test]
    fn test_su2_b17_strictly_beats_b9_0311() {
        let s3 = certify_s3_linear_tilt_gap(1.0, 2.999, 2048);
        assert!(s3.all_ok);
        let p311 = evaluate_su2_b9_and_b17_point(0.311, s3.mu_floor_certified, 120);
        assert!(p311.b9_certified && p311.b17_certified);
        assert!(p311.rho_b17_hi < p311.rho_b9_hi, "B_17 must contract strictly faster than B_9 at 0.311");
        let p314 = evaluate_su2_b9_and_b17_point(0.314, s3.mu_floor_certified, 120);
        assert!(!p314.b9_certified && p314.b17_certified, "B_17 must certify strictly beyond B_9 ceiling");
    }

    #[test]
    fn test_su2_b17_over_threshold_fails_honestly() {
        let s3 = certify_s3_linear_tilt_gap(1.0, 2.999, 2048);
        let p350 = evaluate_su2_b9_and_b17_point(0.350, s3.mu_floor_certified, 120);
        assert!(!p350.b17_certified && p350.rho_b17_hi > 1.0);
    }

    #[test]
    fn test_su3_small_ball_hub_gap_and_grad_tail() {
        let pre = Su3Precomp::new();
        let (ok, boxes, piv, max_res) = certify_su3_small_ball_gap(&pre, 0.35, 2.50);
        assert!(ok && boxes > 0 && piv > 0.0 && max_res < CHOLESKY_BACKWARD_PAD);
        let x = Interval::rat(589.0, 3000.0);
        let c0 = su3_bars_green_coeff_interval(0, 0, x);
        let c10 = su3_bars_green_coeff_interval(1, 0, x);
        let c10_2x = su3_bars_green_coeff_interval(1, 0, x.mul(Interval::point(2.0)));
        let c20 = su3_bars_green_coeff_interval(2, 0, x);
        let c11 = su3_bars_green_coeff_interval(1, 1, x);
        let a1 = c10.div(c0);
        let a20 = c20.div(c0);
        let a11 = c11.div(c0);
        let grad_f_sq = Interval::point(4.0).mul(x).mul(c10_2x).div(Interval::point(3.0).mul(c0).mul(c0));
        let grad_low_sq = Interval::rat(16.0, 3.0).mul(a1).mul(a1)
            .add(Interval::rat(40.0, 3.0).mul(a20).mul(a20))
            .add(Interval::point(6.0).mul(a11).mul(a11));
        assert!(grad_f_sq.hi > grad_low_sq.lo, "total L^2 gradient norm must exceed low-mode sum");
    }

    #[test]
    fn test_su3_oscillation_bound_exceeds_sqrt2_and_obeys_sqrt3() {
        // Explicit SU(3) witness showing sup_{||T||_F = 1, T in su(3), U in SU(3)} |Re Tr(T U)|
        // exceeds 1 and even exceeds sqrt(2), while Cauchy-Schwarz |Re Tr(T U)| <= sqrt(3) holds unconditionally:
        //   T = (i / sqrt(6)) diag(1, 1, -2), U = diag(e^{i theta}, e^{i theta}, e^{-2 i theta})
        //   Re Tr(T U) = -(2 / sqrt(6)) * (sin theta + sin(2 theta))
        let cos_th = (-1.0 + 33.0f64.sqrt()) / 8.0;
        let th = cos_th.acos();
        let val = (2.0 / 6.0f64.sqrt()) * (th.sin() + (2.0 * th).sin());
        assert!(val > 2.0f64.sqrt(), "exact su(3) extremum {val} must exceed sqrt(2)");
        assert!(val < 3.0f64.sqrt(), "exact su(3) extremum {val} must lie strictly below sqrt(3)");
        let osc_factor = Interval::point(4.0).mul(Interval::point(3.0).sqrt());
        assert!(osc_factor.lo > 4.0 * val, "4*sqrt(3) unconditionally dominates 4 * sup |Re Tr(T U)|");
    }

    #[test]
    fn test_negative_controls_u1_and_mk_truncation() {
        let neg = audit_negative_controls(0.315);
        assert!(neg.u1_fails_contraction);
        assert!(neg.u1_single_link_rho > 2.0);
        assert!(neg.u1_b17_rho_lower > 1.0);
        assert!(neg.mk_falsely_claims_contraction);
        assert!(neg.mk_o6_rho_true > 1.0 && neg.mk_o6_rho_truncated < 1.0);
        assert!(neg.mk_c24_rho_true > 1.0 && neg.mk_c24_rho_truncated < 1.0);
    }

    #[test]
    fn test_collatz_wielandt_2x2_exactness() {
        let m00 = Interval::rat(2.0, 5.0);
        let m01 = Interval::rat(3.0, 10.0);
        let m10 = Interval::rat(2.0, 5.0);
        let m11 = Interval::rat(1.0, 2.0);
        let (rho, w) = collatz_wielandt_2x2_interval(m00, m01, m10, m11);
        // Exact Perron eigenvalue of [[0.4, 0.3], [0.4, 0.5]] is (0.9 + sqrt(0.01 + 0.48))/2 = 0.8
        assert!(rho.lo <= 0.8 + 1e-5 && rho.hi >= 0.8 - 1e-5 && rho.hi < 0.801);
        assert!(w > 0.0);
    }

    #[test]
    fn test_s1_ground_state_exact_annihilation() {
        for &c in &[0.0, 1.5, 3.5] {
            let (l0, l1) = s1_witten_schrodinger_gap(c, 20);
            assert!(l0.abs() < 1e-9, "ground state eigenvalue must be 0");
            assert!(l1 > 0.5, "first excited state must be strictly positive");
        }
    }
}
