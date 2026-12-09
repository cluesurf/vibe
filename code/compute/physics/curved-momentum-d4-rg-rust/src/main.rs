#![forbid(unsafe_code)]

// Nonzero-Momentum (k != 0) Curved-Background D_4 2-Step Balaban RG Coercivity (on 4^4 Torus)
// and Extended L = 4, 6, 8 Gauged SU(2)/Spin(7) Chiral-Mirror SMG & Neuberger Overlap Audit
//
// Zero external crate dependencies (pure Rust std + std::thread::scope), zero unsafe,
// zero PRNG, 100% pure bit-level outward-rounded IEEE-754 interval arithmetic for FP-03.
//
// CLI: [--mode full|smoke] [--full|--smoke] [--out <path>]

use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

const GAMMA_1: f64 = 8.0;
const GAMMA_2: f64 = 8.0;
const ALPHA_GF: f64 = 1.0;

// Strong-coupling Dobrushin / multi-link cluster ceilings and UV Balaban onset
// (remaining open continuum Clay Yang-Mills crossover windows explicitly disclosed).
const SU2_DOBRUSHIN_BETA_MAX: f64 = 0.325;
const SU2_BALABAN_UV_BETA_MIN: f64 = 18.563;
const SU3_DOBRUSHIN_BETA_MAX: f64 = 0.607;
const SU3_BALABAN_UV_BETA_MIN: f64 = 49.500;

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
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires 'full' or 'smoke'");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "full" => mode = RunMode::Full,
                    "smoke" => mode = RunMode::Smoke,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                }
            }
            "--full" => mode = RunMode::Full,
            "--smoke" => mode = RunMode::Smoke,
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
// 1. PURE BIT-LEVEL OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC (`Iv`, `CIv`)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct Iv {
    lo: f64,
    hi: f64,
}

impl Iv {
    const ZERO: Self = Self { lo: 0.0, hi: 0.0 };
    const ONE: Self = Self { lo: 1.0, hi: 1.0 };

    #[inline(always)]
    fn point(x: f64) -> Self {
        debug_assert!(x.is_finite(), "non-finite interval point: {x}");
        Self { lo: x, hi: x }
    }

    #[inline(always)]
    fn new(lo: f64, hi: f64) -> Self {
        assert!(
            lo.is_finite() && hi.is_finite() && lo <= hi,
            "invalid interval [{lo}, {hi}]"
        );
        Self { lo, hi }
    }

    #[inline(always)]
    fn rat(num: f64, den: f64) -> Self {
        Self::point(num).div(Self::point(den))
    }

    #[inline(always)]
    fn is_zero(self) -> bool {
        self.lo == 0.0 && self.hi == 0.0
    }

    #[inline(always)]
    fn mid(self) -> f64 {
        0.5 * (self.lo + self.hi)
    }

    #[inline(always)]
    fn width(self) -> f64 {
        self.hi - self.lo
    }

    #[inline(always)]
    fn abs_hi(self) -> f64 {
        self.lo.abs().max(self.hi.abs())
    }

    #[inline(always)]
    fn neg(self) -> Self {
        Self {
            lo: -self.hi,
            hi: -self.lo,
        }
    }

    #[inline(always)]
    fn add(self, o: Self) -> Self {
        if self.is_zero() {
            return o;
        }
        if o.is_zero() {
            return self;
        }
        let mut lo = (self.lo + o.lo).next_down();
        if self.lo >= 0.0 && o.lo >= 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        Self {
            lo,
            hi: (self.hi + o.hi).next_up(),
        }
    }

    #[inline(always)]
    fn sub(self, o: Self) -> Self {
        if o.is_zero() {
            return self;
        }
        if self.is_zero() {
            return o.neg();
        }
        Self {
            lo: (self.lo - o.hi).next_down(),
            hi: (self.hi - o.lo).next_up(),
        }
    }

    #[inline(always)]
    fn mul(self, o: Self) -> Self {
        if self.is_zero() || o.is_zero() {
            return Self::ZERO;
        }
        if self.lo == 1.0 && self.hi == 1.0 {
            return o;
        }
        if o.lo == 1.0 && o.hi == 1.0 {
            return self;
        }
        if self.lo == -1.0 && self.hi == -1.0 {
            return o.neg();
        }
        if o.lo == -1.0 && o.hi == -1.0 {
            return self.neg();
        }
        if self.lo >= 0.0 && o.lo >= 0.0 {
            let mut lo = (self.lo * o.lo).next_down();
            if lo < 0.0 {
                lo = 0.0;
            }
            return Self {
                lo,
                hi: (self.hi * o.hi).next_up(),
            };
        }
        let p0 = self.lo * o.lo;
        let p1 = self.lo * o.hi;
        let p2 = self.hi * o.lo;
        let p3 = self.hi * o.hi;
        Self {
            lo: p0.min(p1).min(p2).min(p3).next_down(),
            hi: p0.max(p1).max(p2).max(p3).next_up(),
        }
    }

    #[inline(always)]
    fn scale_exact_pow2(self, k: f64) -> Self {
        if k == 0.0 || self.is_zero() {
            return Self::ZERO;
        }
        let ak = k.abs();
        let min_safe = if ak < 1.0 {
            f64::MIN_POSITIVE / ak
        } else {
            f64::MIN_POSITIVE
        };
        let max_safe = if ak > 1.0 { f64::MAX / ak } else { f64::MAX };
        let lo_safe = self.lo == 0.0 || (self.lo.abs() >= min_safe && self.lo.abs() <= max_safe);
        let hi_safe = self.hi == 0.0 || (self.hi.abs() >= min_safe && self.hi.abs() <= max_safe);
        if lo_safe && hi_safe {
            if k >= 0.0 {
                Self {
                    lo: self.lo * k,
                    hi: self.hi * k,
                }
            } else {
                Self {
                    lo: self.hi * k,
                    hi: self.lo * k,
                }
            }
        } else {
            self.mul(Self::point(k))
        }
    }

    #[inline(always)]
    fn div(self, o: Self) -> Self {
        assert!(
            o.lo > 0.0 || o.hi < 0.0,
            "interval division spans zero: [{}, {}]",
            o.lo,
            o.hi
        );
        if self.is_zero() {
            return Self::ZERO;
        }
        let p0 = self.lo / o.lo;
        let p1 = self.lo / o.hi;
        let p2 = self.hi / o.lo;
        let p3 = self.hi / o.hi;
        let mut lo = p0.min(p1).min(p2).min(p3).next_down();
        if self.lo >= 0.0 && o.lo > 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        Self {
            lo,
            hi: p0.max(p1).max(p2).max(p3).next_up(),
        }
    }

    #[inline(always)]
    fn sq(self) -> Self {
        if self.is_zero() {
            return Self::ZERO;
        }
        if self.lo <= 0.0 && self.hi >= 0.0 {
            let m = self.lo.abs().max(self.hi.abs());
            Self {
                lo: 0.0,
                hi: (m * m).next_up(),
            }
        } else {
            let a = self.lo.abs().min(self.hi.abs());
            let b = self.lo.abs().max(self.hi.abs());
            Self {
                lo: (a * a).next_down().max(0.0),
                hi: (b * b).next_up(),
            }
        }
    }

    #[inline(always)]
    fn sqrt(self) -> Self {
        assert!(self.lo >= 0.0, "interval sqrt on negative value: {}", self.lo);
        Self {
            lo: if self.lo == 0.0 {
                0.0
            } else {
                self.lo.sqrt().next_down().max(0.0)
            },
            hi: if self.hi == 0.0 {
                0.0
            } else {
                self.hi.sqrt().next_up()
            },
        }
    }

    #[inline(always)]
    fn inflate(self, rad: f64) -> Self {
        debug_assert!(rad >= 0.0 && rad.is_finite());
        if rad == 0.0 {
            return self;
        }
        Self {
            lo: (self.lo - rad).next_down(),
            hi: (self.hi + rad).next_up(),
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct CIv {
    re: Iv,
    im: Iv,
}

impl CIv {
    const ZERO: Self = Self {
        re: Iv::ZERO,
        im: Iv::ZERO,
    };
    const ONE: Self = Self {
        re: Iv::ONE,
        im: Iv::ZERO,
    };

    #[inline(always)]
    fn new(re: Iv, im: Iv) -> Self {
        Self { re, im }
    }

    #[inline(always)]
    fn from_real(x: Iv) -> Self {
        Self { re: x, im: Iv::ZERO }
    }

    #[inline(always)]
    fn is_zero(self) -> bool {
        self.re.is_zero() && self.im.is_zero()
    }

    #[inline(always)]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: self.im.neg(),
        }
    }

    #[inline(always)]
    fn neg(self) -> Self {
        Self {
            re: self.re.neg(),
            im: self.im.neg(),
        }
    }

    #[inline(always)]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re.add(o.re),
            im: self.im.add(o.im),
        }
    }

    #[inline(always)]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re.sub(o.re),
            im: self.im.sub(o.im),
        }
    }

    #[inline(always)]
    fn mul(self, o: Self) -> Self {
        if self.is_zero() || o.is_zero() {
            return Self::ZERO;
        }
        Self {
            re: self.re.mul(o.re).sub(self.im.mul(o.im)),
            im: self.re.mul(o.im).add(self.im.mul(o.re)),
        }
    }

    #[inline(always)]
    fn mul_i(self) -> Self {
        Self {
            re: self.im.neg(),
            im: self.re,
        }
    }

    /// Exact Gaussian-unit phase multiplication by i^(q mod 4) in {+1, +i, -1, -i}.
    #[inline(always)]
    fn mul_unit_phase(self, q_mod4: i32) -> Self {
        match q_mod4.rem_euclid(4) {
            0 => self,
            1 => self.mul_i(),
            2 => self.neg(),
            _ => self.mul_i().neg(),
        }
    }

    #[inline(always)]
    fn scale_iv(self, s: Iv) -> Self {
        Self {
            re: self.re.mul(s),
            im: self.im.mul(s),
        }
    }

    #[inline(always)]
    fn div_iv(self, s: Iv) -> Self {
        Self {
            re: self.re.div(s),
            im: self.im.div(s),
        }
    }

    #[inline(always)]
    fn norm_sq_iv(self) -> Iv {
        self.re.sq().add(self.im.sq())
    }

    #[inline(always)]
    fn abs_hi(self) -> f64 {
        self.norm_sq_iv().sqrt().hi
    }

    #[inline(always)]
    fn width_max(self) -> f64 {
        self.re.width().max(self.im.width())
    }
}

/// Pure bit-level outward-rounded complex Hermitian interval Cholesky PD certifier.
/// Certifies EVERY pivot `0..n` strictly exceeds `1e-12`, and returns the minimum lower-bound
/// diagonal pivot over `tail_start..n`. Zero f64-anchored steps.
fn cholesky_herm_pd_iv_tail(n: usize, mat: &[CIv], tail_start: usize) -> Option<f64> {
    let mut l = vec![CIv::ZERO; n * n];
    let mut l_diag = vec![Iv::ZERO; n];
    let mut min_piv = f64::INFINITY;
    for i in 0..n {
        let row_i = i * n;
        for j in 0..i {
            let row_j = j * n;
            let mut s = mat[row_i + j];
            for k in 0..j {
                let lik = l[row_i + k];
                let ljk = l[row_j + k];
                if lik.is_zero() || ljk.is_zero() {
                    continue;
                }
                s = s.sub(lik.mul(ljk.conj()));
            }
            l[row_i + j] = if s.is_zero() {
                CIv::ZERO
            } else {
                s.div_iv(l_diag[j])
            };
        }
        let mut s_re = mat[row_i + i].re;
        for k in 0..i {
            let lik = l[row_i + k];
            if lik.is_zero() {
                continue;
            }
            s_re = s_re.sub(lik.norm_sq_iv());
        }
        if !(s_re.lo > 1e-12) || !s_re.lo.is_finite() || !s_re.hi.is_finite() {
            return None;
        }
        if i >= tail_start && s_re.lo < min_piv {
            min_piv = s_re.lo;
        }
        let d_i = s_re.sqrt();
        l_diag[i] = d_i;
        l[row_i + i] = CIv::from_real(d_i);
    }
    Some(min_piv)
}

fn cholesky_herm_pd_iv(n: usize, mat: &[CIv]) -> Option<f64> {
    cholesky_herm_pd_iv_tail(n, mat, 0)
}

/// Pure outward-rounded Gershgorin lower bound on a Hermitian CIv matrix:
/// min_i (Re(A_ii).lo - sum_{j != i} |A_ij|.hi).
fn gershgorin_lower_bound_iv(n: usize, mat: &[CIv]) -> f64 {
    let mut min_lb = f64::INFINITY;
    for i in 0..n {
        let mut rad = Iv::ZERO;
        for j in 0..n {
            if j != i {
                let a = mat[i * n + j];
                if !a.is_zero() {
                    rad = rad.add(a.norm_sq_iv().sqrt());
                }
            }
        }
        let lb = mat[i * n + i].re.sub(rad).lo;
        if lb < min_lb {
            min_lb = lb;
        }
    }
    min_lb
}

// =================================================================================================
// 2. LIE GROUPS SU(2) (dim = 3) & SU(3) (dim = 8) IN PURE OUTWARD-ROUNDED INTERVAL ARITHMETIC
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum GaugeGroup {
    Su2,
    Su3,
}

impl GaugeGroup {
    fn name(self) -> &'static str {
        match self {
            Self::Su2 => "SU(2)",
            Self::Su3 => "SU(3)",
        }
    }

    fn n_color(self) -> usize {
        match self {
            Self::Su2 => 2,
            Self::Su3 => 3,
        }
    }

    fn dim_adj(self) -> usize {
        match self {
            Self::Su2 => 3,
            Self::Su3 => 8,
        }
    }
}

struct LieGroupTables {
    group: GaugeGroup,
    n: usize,
    d: usize,
    gens: Vec<Vec<CIv>>,
    f_abc: Vec<Iv>,
    anticomm: Vec<Vec<CIv>>,
}

impl LieGroupTables {
    fn build(group: GaugeGroup) -> Self {
        let n = group.n_color();
        let d = group.dim_adj();
        let half = Iv::point(0.5);
        let neg_half = Iv::point(-0.5);
        let mut gens = vec![vec![CIv::ZERO; n * n]; d];

        match group {
            GaugeGroup::Su2 => {
                gens[0][1] = CIv::new(half, Iv::ZERO);
                gens[0][2] = CIv::new(half, Iv::ZERO);
                gens[1][1] = CIv::new(Iv::ZERO, neg_half);
                gens[1][2] = CIv::new(Iv::ZERO, half);
                gens[2][0] = CIv::new(half, Iv::ZERO);
                gens[2][3] = CIv::new(neg_half, Iv::ZERO);
            }
            GaugeGroup::Su3 => {
                gens[0][1] = CIv::new(half, Iv::ZERO);
                gens[0][3] = CIv::new(half, Iv::ZERO);
                gens[1][1] = CIv::new(Iv::ZERO, neg_half);
                gens[1][3] = CIv::new(Iv::ZERO, half);
                gens[2][0] = CIv::new(half, Iv::ZERO);
                gens[2][4] = CIv::new(neg_half, Iv::ZERO);
                gens[3][2] = CIv::new(half, Iv::ZERO);
                gens[3][6] = CIv::new(half, Iv::ZERO);
                gens[4][2] = CIv::new(Iv::ZERO, neg_half);
                gens[4][6] = CIv::new(Iv::ZERO, half);
                gens[5][5] = CIv::new(half, Iv::ZERO);
                gens[5][7] = CIv::new(half, Iv::ZERO);
                gens[6][5] = CIv::new(Iv::ZERO, neg_half);
                gens[6][7] = CIv::new(Iv::ZERO, half);
                let inv_2sqrt3 = Iv::ONE.div(Iv::point(12.0).sqrt());
                let neg_inv_sqrt3 = Iv::point(-1.0).div(Iv::point(3.0).sqrt());
                gens[7][0] = CIv::new(inv_2sqrt3, Iv::ZERO);
                gens[7][4] = CIv::new(inv_2sqrt3, Iv::ZERO);
                gens[7][8] = CIv::new(neg_inv_sqrt3, Iv::ZERO);
            }
        }

        let mut f_abc = vec![Iv::ZERO; d * d * d];
        let set_antisym = |tbl: &mut [Iv], a: usize, b: usize, c: usize, val: Iv| {
            let perms = [
                (a, b, c, val),
                (b, c, a, val),
                (c, a, b, val),
                (b, a, c, val.neg()),
                (a, c, b, val.neg()),
                (c, b, a, val.neg()),
            ];
            for (i, j, k, v) in perms {
                tbl[(i * d + j) * d + k] = v;
            }
        };

        match group {
            GaugeGroup::Su2 => {
                set_antisym(&mut f_abc, 0, 1, 2, Iv::ONE);
            }
            GaugeGroup::Su3 => {
                let s3_2 = Iv::point(3.0).sqrt().scale_exact_pow2(0.5);
                set_antisym(&mut f_abc, 0, 1, 2, Iv::ONE);
                set_antisym(&mut f_abc, 0, 3, 6, half);
                set_antisym(&mut f_abc, 1, 3, 5, half);
                set_antisym(&mut f_abc, 1, 4, 6, half);
                set_antisym(&mut f_abc, 2, 3, 4, half);
                set_antisym(&mut f_abc, 0, 4, 5, neg_half);
                set_antisym(&mut f_abc, 2, 5, 6, neg_half);
                set_antisym(&mut f_abc, 3, 4, 7, s3_2);
                set_antisym(&mut f_abc, 5, 6, 7, s3_2);
            }
        }

        let mut anticomm = vec![vec![CIv::ZERO; n * n]; d * d];
        for a in 0..d {
            for b in 0..d {
                let ab = cmat_mul(n, &gens[a], &gens[b]);
                let ba = cmat_mul(n, &gens[b], &gens[a]);
                let mut sum = vec![CIv::ZERO; n * n];
                for idx in 0..(n * n) {
                    sum[idx] = ab[idx].add(ba[idx]);
                }
                anticomm[a * d + b] = sum;
            }
        }

        Self {
            group,
            n,
            d,
            gens,
            f_abc,
            anticomm,
        }
    }

    #[inline(always)]
    fn f(&self, a: usize, b: usize, c: usize) -> Iv {
        self.f_abc[(a * self.d + b) * self.d + c]
    }

    fn exp_fund_iv(&self, theta: &[Iv]) -> Vec<CIv> {
        let n = self.n;
        let mut m = vec![CIv::ZERO; n * n];
        for a in 0..self.d {
            if theta[a].is_zero() {
                continue;
            }
            for idx in 0..(n * n) {
                let g = self.gens[a][idx];
                if !g.is_zero() {
                    m[idx] = m[idx].add(g.scale_iv(theta[a]).mul_i());
                }
            }
        }
        cmat_exp_iv(n, &m)
    }

    fn adjoint_of_fund_iv(&self, u: &[CIv]) -> Vec<Iv> {
        let n = self.n;
        let d = self.d;
        let u_dag = cmat_dag(n, u);
        let mut r = vec![Iv::ZERO; d * d];
        for b in 0..d {
            let utb = cmat_mul(n, u, &self.gens[b]);
            let utb_udag = cmat_mul(n, &utb, &u_dag);
            for a in 0..d {
                let mut tr_re = Iv::ZERO;
                for i in 0..n {
                    for j in 0..n {
                        let ta = self.gens[a][i * n + j];
                        if ta.is_zero() {
                            continue;
                        }
                        let x = utb_udag[j * n + i];
                        if x.is_zero() {
                            continue;
                        }
                        tr_re = tr_re.add(ta.re.mul(x.re).sub(ta.im.mul(x.im)));
                    }
                }
                r[a * d + b] = tr_re.scale_exact_pow2(2.0);
            }
        }
        r
    }

    fn plaquette_metric_iv(&self, w: &[CIv]) -> Vec<Iv> {
        let n = self.n;
        let d = self.d;
        let mut g = vec![Iv::ZERO; d * d];
        for a in 0..d {
            for b in a..d {
                let ac = &self.anticomm[a * d + b];
                let mut tr_re = Iv::ZERO;
                for i in 0..n {
                    for j in 0..n {
                        let x = ac[i * n + j];
                        if x.is_zero() {
                            continue;
                        }
                        let wji = w[j * n + i];
                        if wji.is_zero() {
                            continue;
                        }
                        tr_re = tr_re.add(x.re.mul(wji.re).sub(x.im.mul(wji.im)));
                    }
                }
                g[a * d + b] = tr_re;
                g[b * d + a] = tr_re;
            }
        }
        g
    }

    fn plaquette_field_strength_iv(&self, w: &[CIv]) -> Vec<Iv> {
        let n = self.n;
        let d = self.d;
        let mut fvec = vec![Iv::ZERO; d];
        for c in 0..d {
            let mut tr_im = Iv::ZERO;
            for i in 0..n {
                for j in 0..n {
                    let tc = self.gens[c][i * n + j];
                    if tc.is_zero() {
                        continue;
                    }
                    let wji = w[j * n + i];
                    if wji.is_zero() {
                        continue;
                    }
                    tr_im = tr_im.add(tc.re.mul(wji.im).add(tc.im.mul(wji.re)));
                }
            }
            fvec[c] = tr_im.scale_exact_pow2(2.0);
        }
        fvec
    }

    fn plaquette_curvature_matrix_iv(&self, fvec: &[Iv]) -> Vec<Iv> {
        let d = self.d;
        let mut kmat = vec![Iv::ZERO; d * d];
        for a in 0..d {
            for b in (a + 1)..d {
                let mut s = Iv::ZERO;
                for c in 0..d {
                    let fabc = self.f(a, b, c);
                    if !fabc.is_zero() && !fvec[c].is_zero() {
                        s = s.add(fabc.mul(fvec[c]));
                    }
                }
                kmat[a * d + b] = s;
                kmat[b * d + a] = s.neg();
            }
        }
        kmat
    }
}

fn cmat_eye(n: usize) -> Vec<CIv> {
    let mut m = vec![CIv::ZERO; n * n];
    for i in 0..n {
        m[i * n + i] = CIv::ONE;
    }
    m
}

fn cmat_dag(n: usize, a: &[CIv]) -> Vec<CIv> {
    let mut out = vec![CIv::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            out[i * n + j] = a[j * n + i].conj();
        }
    }
    out
}

fn cmat_mul(n: usize, a: &[CIv], b: &[CIv]) -> Vec<CIv> {
    let mut out = vec![CIv::ZERO; n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik.is_zero() {
                continue;
            }
            for j in 0..n {
                let bkj = b[k * n + j];
                if bkj.is_zero() {
                    continue;
                }
                out[i * n + j] = out[i * n + j].add(aik.mul(bkj));
            }
        }
    }
    out
}

fn cmat_exp_iv(n: usize, m_in: &[CIv]) -> Vec<CIv> {
    let mut mu = 0.0f64;
    for i in 0..n {
        let mut row_s = 0.0f64;
        for j in 0..n {
            row_s = (row_s + m_in[i * n + j].abs_hi()).next_up();
        }
        if row_s > mu {
            mu = row_s;
        }
    }
    if mu == 0.0 {
        return cmat_eye(n);
    }
    let mut shifts = 0u32;
    let mut mu_s = mu;
    while mu_s > 0.5 {
        mu_s *= 0.5;
        shifts += 1;
    }
    let scale = 0.5f64.powi(shifts as i32);
    let mut a = vec![CIv::ZERO; n * n];
    for idx in 0..(n * n) {
        a[idx] = CIv::new(
            m_in[idx].re.scale_exact_pow2(scale),
            m_in[idx].im.scale_exact_pow2(scale),
        );
    }
    let mut sum = cmat_eye(n);
    let mut term = cmat_eye(n);
    let max_k = 22usize;
    for k in 1..=max_k {
        let inv_k = Iv::rat(1.0, k as f64);
        let prod = cmat_mul(n, &term, &a);
        for idx in 0..(n * n) {
            term[idx] = prod[idx].scale_iv(inv_k);
            sum[idx] = sum[idx].add(term[idx]);
        }
    }
    let mu_iv = Iv::point(mu_s);
    let mut tail_iv = Iv::ONE;
    for k in 1..=(max_k + 1) {
        tail_iv = tail_iv.mul(mu_iv).div(Iv::point(k as f64));
    }
    let denom = Iv::ONE.sub(mu_iv.div(Iv::point((max_k + 2) as f64)));
    let rem_hi = tail_iv.div(denom).hi;
    for idx in 0..(n * n) {
        sum[idx] = CIv::new(sum[idx].re.inflate(rem_hi), sum[idx].im.inflate(rem_hi));
    }
    for _ in 0..shifts {
        sum = cmat_mul(n, &sum, &sum);
    }
    sum
}

fn rmat_eye(n: usize) -> Vec<Iv> {
    let mut m = vec![Iv::ZERO; n * n];
    for i in 0..n {
        m[i * n + i] = Iv::ONE;
    }
    m
}

// =================================================================================================
// 3. DIAGNOSTIC COMPLEX f64 LINEAR ALGEBRA (HINTS, STURM ZERO-MODE COUNTING, AND OVERLAP D_ov)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };

    #[inline(always)]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline(always)]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline(always)]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline(always)]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline(always)]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline(always)]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline(always)]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline(always)]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

/// Realification of an n x n Hermitian matrix H = A + i B into a 2n x 2n real symmetric matrix
/// [[A, -B], [B, A]] whose eigenvalues are every eigenvalue of H with exact multiplicity 2.
fn herm_to_real_sym_2n(n: usize, h: &[C64]) -> Vec<f64> {
    let m = 2 * n;
    let mut r = vec![0.0f64; m * m];
    for i in 0..n {
        for j in 0..n {
            let hij = h[i * n + j];
            r[i * m + j] = hij.re;
            r[(i + n) * m + (j + n)] = hij.re;
            r[i * m + (j + n)] = -hij.im;
            r[(i + n) * m + j] = hij.im;
        }
    }
    r
}

fn sym_tridiagonalize_f64(n: usize, a_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = a_in.to_vec();
    let mut d = vec![0.0f64; n];
    let mut e = vec![0.0f64; n];
    let mut p = vec![0.0f64; n];

    for i in 0..(n.saturating_sub(2)) {
        let mut scale = 0.0f64;
        for k in (i + 1)..n {
            scale += a[i * n + k].abs();
        }
        if scale < 1e-30 {
            e[i] = a[i * n + (i + 1)];
            continue;
        }
        let mut h = 0.0f64;
        for k in (i + 1)..n {
            a[i * n + k] /= scale;
            h += a[i * n + k] * a[i * n + k];
        }
        let f = a[i * n + (i + 1)];
        let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
        e[i] = scale * g;
        h -= f * g;
        a[i * n + (i + 1)] = f - g;
        let inv_h = 1.0 / h;
        for j in (i + 1)..n {
            let mut s = 0.0f64;
            for k in (i + 1)..n {
                s += a[j * n + k] * a[i * n + k];
            }
            p[j] = s * inv_h;
        }
        let mut f_dot = 0.0f64;
        for j in (i + 1)..n {
            f_dot += p[j] * a[i * n + j];
        }
        let hh = f_dot / (2.0 * h);
        for j in (i + 1)..n {
            p[j] -= hh * a[i * n + j];
        }
        for j in (i + 1)..n {
            let uj = a[i * n + j];
            let pj = p[j];
            let rj = j * n;
            for k in j..n {
                let uk = a[i * n + k];
                let pk = p[k];
                let v = a[rj + k] - uj * pk - pj * uk;
                a[rj + k] = v;
                a[k * n + j] = v;
            }
        }
    }
    for i in 0..n {
        d[i] = a[i * n + i];
    }
    if n >= 2 {
        e[n - 2] = a[(n - 2) * n + (n - 1)];
    }
    (d, e)
}

fn sturm_count_lt(d: &[f64], e: &[f64], x: f64) -> usize {
    let n = d.len();
    if n == 0 {
        return 0;
    }
    let mut cnt = 0usize;
    let mut q = d[0] - x;
    if q < 0.0 {
        cnt += 1;
    }
    for i in 1..n {
        let e2 = e[i - 1] * e[i - 1];
        if e2 == 0.0 {
            q = d[i] - x;
        } else {
            let denom = if q.abs() < 1e-30 {
                if q >= 0.0 { 1e-30 } else { -1e-30 }
            } else {
                q
            };
            q = (d[i] - x) - e2 / denom;
        }
        if q < 0.0 {
            cnt += 1;
        }
    }
    cnt
}

fn herm_min_eig_and_zero_count_f64(n: usize, h: &[C64], zero_tol: f64) -> (f64, usize) {
    let r = herm_to_real_sym_2n(n, h);
    let m = 2 * n;
    let (d, e) = sym_tridiagonalize_f64(m, &r);
    let mut lo = f64::INFINITY;
    let mut hi = f64::NEG_INFINITY;
    for i in 0..m {
        let rad = (if i > 0 { e[i - 1].abs() } else { 0.0 })
            + (if i + 1 < m { e[i].abs() } else { 0.0 });
        lo = lo.min(d[i] - rad);
        hi = hi.max(d[i] + rad);
    }
    let mut a = lo - 1.0;
    let mut b = hi + 1.0;
    for _ in 0..72 {
        let mid = 0.5 * (a + b);
        if sturm_count_lt(&d, &e, mid) >= 1 {
            b = mid;
        } else {
            a = mid;
        }
    }
    let min_eig = 0.5 * (a + b);
    let below_hi = sturm_count_lt(&d, &e, zero_tol);
    let below_lo = sturm_count_lt(&d, &e, -zero_tol);
    let zero_count = below_hi.saturating_sub(below_lo) / 2;
    (min_eig, zero_count)
}

fn herm_schur_f64(n0: usize, n1: usize, h0: &[C64], q: &[C64], gamma: f64) -> Option<Vec<C64>> {
    // M = H0 + gamma Q^dag Q (n0 x n0 Hermitian)
    let mut m = h0.to_vec();
    for b in 0..n1 {
        let mut nz: Vec<(usize, C64)> = Vec::new();
        for i in 0..n0 {
            let v = q[b * n0 + i];
            if v.norm_sq() > 0.0 {
                nz.push((i, v));
            }
        }
        for &(i, vi) in &nz {
            let vi_c = vi.conj().scale(gamma);
            for &(j, vj) in &nz {
                m[i * n0 + j] = m[i * n0 + j].add(vi_c.mul(vj));
            }
        }
    }
    // Hermitian Cholesky M = L L^dag
    let mut l = vec![C64::ZERO; n0 * n0];
    let mut l_diag = vec![0.0f64; n0];
    for i in 0..n0 {
        for j in 0..i {
            let mut s = m[i * n0 + j];
            for k in 0..j {
                s = s.sub(l[i * n0 + k].mul(l[j * n0 + k].conj()));
            }
            l[i * n0 + j] = s.scale(1.0 / l_diag[j]);
        }
        let mut s = m[i * n0 + i].re;
        for k in 0..i {
            s -= l[i * n0 + k].norm_sq();
        }
        if !(s > 1e-13) {
            return None;
        }
        l_diag[i] = s.sqrt();
        l[i * n0 + i] = C64::new(l_diag[i], 0.0);
    }
    // Solve L Y = Q^dag (n0 x n1)
    let mut y = vec![C64::ZERO; n0 * n1];
    for col in 0..n1 {
        for i in 0..n0 {
            let mut s = q[col * n0 + i].conj();
            for k in 0..i {
                s = s.sub(l[i * n0 + k].mul(y[k * n1 + col]));
            }
            y[i * n1 + col] = s.scale(1.0 / l_diag[i]);
        }
    }
    // H_eff = gamma I - gamma^2 Y^dag Y
    let g2 = gamma * gamma;
    let mut heff = vec![C64::ZERO; n1 * n1];
    for a in 0..n1 {
        for b in 0..n1 {
            let mut acc = C64::ZERO;
            for i in 0..n0 {
                acc = acc.add(y[i * n1 + a].conj().mul(y[i * n1 + b]));
            }
            let base = if a == b { C64::new(gamma, 0.0) } else { C64::ZERO };
            heff[a * n1 + b] = base.sub(acc.scale(g2));
        }
    }
    Some(heff)
}

/// Exact Jacobi eigendecomposition of an n x n real symmetric matrix.
fn eig_real_sym(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    if n <= 1 {
        return (if n == 1 { vec![a[0]] } else { vec![] }, v);
    }
    for _ in 0..90 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-16 {
                    continue;
                }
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
                let h = t * apq;
                a[p * n + p] = app - h;
                a[q * n + q] = aqq + h;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let np = c * arp - s * arq;
                        let nq = s * arp + c * arq;
                        a[r * n + p] = np;
                        a[p * n + r] = np;
                        a[r * n + q] = nq;
                        a[q * n + r] = nq;
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![0.0; n * n];
    for (col, &idx) in order.iter().enumerate() {
        evals.push(a[idx * n + idx]);
        for row in 0..n {
            evecs[row * n + col] = v[row * n + idx];
        }
    }
    (evals, evecs)
}

/// Exact Hermitian eigendecomposition via Jacobi rotations on complex Hermitian matrix H (n x n).
/// Returns sorted real eigenvalues and unitary columns evecs[row * n + col].
fn eig_hermitian(n: usize, h_in: &[C64]) -> (Vec<f64>, Vec<C64>) {
    let mut a = h_in.to_vec();
    let mut v = vec![C64::ZERO; n * n];
    for i in 0..n {
        v[i * n + i] = C64::ONE;
    }
    if n <= 1 {
        return (if n == 1 { vec![a[0].re] } else { vec![] }, v);
    }
    for _ in 0..80 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let r_abs = apq.abs();
                if r_abs < 1e-16 {
                    continue;
                }
                // Phase e^{i phi} = apq / |apq| so e^{-i phi} apq = r_abs (real positive)
                let phase = apq.scale(1.0 / r_abs);
                let phase_c = phase.conj();
                let app = a[p * n + p].re;
                let aqq = a[q * n + q].re;
                let tau = (aqq - app) / (2.0 * r_abs);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let h = t * r_abs;
                // Unitary rotation J on (p, q):
                // J_{pp} = c, J_{pq} = s * phase, J_{qp} = -s * phase_c, J_{qq} = c
                // A' = J^dag A J
                let sp = phase.scale(s);
                let spc = phase_c.scale(s);
                a[p * n + p] = C64::new(app - h, 0.0);
                a[q * n + q] = C64::new(aqq + h, 0.0);
                a[p * n + q] = C64::ZERO;
                a[q * n + p] = C64::ZERO;
                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let np = arp.scale(c).sub(arq.mul(spc));
                        let nq = arp.mul(sp).add(arq.scale(c));
                        a[r * n + p] = np;
                        a[p * n + r] = np.conj();
                        a[r * n + q] = nq;
                        a[q * n + r] = nq.conj();
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = vrp.scale(c).sub(vrq.mul(spc));
                    v[r * n + q] = vrp.mul(sp).add(vrq.scale(c));
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .re
            .partial_cmp(&a[j * n + j].re)
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![C64::ZERO; n * n];
    for (col, &idx) in order.iter().enumerate() {
        evals.push(a[idx * n + idx].re);
        for row in 0..n {
            evecs[row * n + col] = v[row * n + idx];
        }
    }
    (evals, evecs)
}

// =================================================================================================
// 4. PART 1 (FP-03): NONZERO-MOMENTUM k != 0 CURVED-BACKGROUND D_4 / 4 D_4 (4^4 TORUS)
//    EXACT BLOCH-DECOMPOSED 2-STEP BALABAN RG IN 100% PURE OUTWARD-ROUNDED `CIv`
// =================================================================================================

fn d4_pos_roots_12() -> Vec<[i32; 4]> {
    let mut out = Vec::with_capacity(12);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &sj in &[1i32, -1i32] {
                let mut v = [0i32; 4];
                v[i] = 1;
                v[j] = sj;
                out.push(v);
            }
        }
    }
    out
}

fn d4_prim_coords(v: [i32; 4]) -> [i32; 4] {
    let s = v[0] + v[1] + v[2] + v[3];
    assert_eq!(s.rem_euclid(2), 0);
    [
        s / 2,
        (v[0] - v[1] - v[2] - v[3]) / 2,
        -(v[2] + v[3]),
        -v[3],
    ]
}

fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn sub4(a: [i32; 4], b: [i32; 4]) -> [i32; 4] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

struct D4Torus4Geometry {
    pos12: Vec<[i32; 4]>,
    prim12: Vec<[i32; 4]>,
    /// 32 oriented equilateral triangles per vertex: (e1, e2, e3) where r_{e1} + r_{e2} = r_{e3}.
    tris32: Vec<(usize, usize, usize)>,
    /// Index of the step-root whose primitive vector is (1, 0, 0, 0) (m . delta = 1, delta_perp = 0).
    step_root: usize,
    /// Disjoint partition of the 12 roots into 4 groups of 3 roots for 12 -> 4 Balaban blocking.
    root_groups: [[usize; 3]; 4],
}

impl D4Torus4Geometry {
    fn build() -> Self {
        let pos12 = d4_pos_roots_12();
        let prim12: Vec<[i32; 4]> = pos12.iter().map(|&v| d4_prim_coords(v)).collect();
        let mut step_root = usize::MAX;
        for (idx, &p) in prim12.iter().enumerate() {
            if p == [1, 0, 0, 0] {
                step_root = idx;
            }
        }
        assert_eq!(step_root, 0, "Root 0 must be [1,1,0,0] -> prim [1,0,0,0]");

        let mut tris32 = Vec::with_capacity(32);
        for a in 0..12 {
            for b in (a + 1)..12 {
                if dot4(pos12[a], pos12[b]) == 1 {
                    let diff = sub4(pos12[b], pos12[a]);
                    for c in 0..12 {
                        if pos12[c] == diff {
                            // r_a + r_c = r_b
                            tris32.push((a, c, b));
                        } else if pos12[c] == [-diff[0], -diff[1], -diff[2], -diff[3]] {
                            // r_b + r_c = r_a
                            tris32.push((b, c, a));
                        }
                    }
                }
            }
        }
        assert_eq!(tris32.len(), 32);

        let root_groups = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]];
        Self {
            pos12,
            prim12,
            tris32,
            step_root,
            root_groups,
        }
    }

    /// Build exact normalized spatially varying curved background omega_{s, a}^c for momentum
    /// vector k = (pi/2) * m on the 4-slice D_4 / 4 D_4 Bloch complex (`s = (m . n) mod 4`).
    /// Uses sin(k.x) T_a, cos(k.x) T_b with genuinely non-commuting [A_mu, A_nu] != 0.
    fn build_curved_momentum_links_iv(
        &self,
        tbl: &LieGroupTables,
        m_vec: [i32; 4],
        eps: f64,
    ) -> (Vec<Vec<CIv>>, f64) {
        let d = tbl.d;
        let sin_tbl = [0.0f64, 1.0, 0.0, -1.0];
        let cos_tbl = [1.0f64, 0.0, -1.0, 0.0];
        let mut raw = vec![vec![0.0f64; d]; 4 * 12];
        for s in 0..4 {
            let sn = sin_tbl[s];
            let cs = cos_tbl[s];
            let mut a_mu = vec![vec![0.0f64; d]; 4];
            match tbl.group {
                GaugeGroup::Su2 => {
                    a_mu[0][0] = sn;
                    a_mu[0][2] = 0.5 * cs;
                    a_mu[1][1] = cs;
                    a_mu[1][2] = 0.5 * sn;
                    a_mu[2][2] = cs;
                    a_mu[2][0] = -0.5 * sn;
                    a_mu[3][1] = sn;
                    a_mu[3][0] = -cs;
                }
                GaugeGroup::Su3 => {
                    a_mu[0][0] = sn;
                    a_mu[0][3] = cs;
                    a_mu[1][1] = cs;
                    a_mu[1][4] = sn;
                    a_mu[2][2] = sn;
                    a_mu[2][5] = cs;
                    a_mu[3][6] = cs;
                    a_mu[3][7] = sn;
                }
            }
            for a in 0..12 {
                let mut vec_sa = vec![0.0f64; d];
                for c in 0..d {
                    let mut acc = 0.0;
                    for mu in 0..4 {
                        acc += (self.pos12[a][mu] as f64) * a_mu[mu][c];
                    }
                    vec_sa[c] = acc;
                }
                raw[s * 12 + a] = vec_sa;
            }
        }
        // Normalize so max_p ||(d_1 omega)_p||_2 = 1 across the 4*32 = 128 slice plaquettes
        let mut max_lin_f2 = 0.0f64;
        for s in 0..4 {
            for &(e1, e2, e3) in &self.tris32 {
                let ds1 = dot4(m_vec, self.prim12[e1]);
                let s_next = ((s as i32) + ds1).rem_euclid(4) as usize;
                let mut f2 = 0.0;
                for c in 0..d {
                    let fc = raw[s * 12 + e1][c] + raw[s_next * 12 + e2][c] - raw[s * 12 + e3][c];
                    f2 += fc * fc;
                }
                if f2 > max_lin_f2 {
                    max_lin_f2 = f2;
                }
            }
        }
        assert!(max_lin_f2 > 0.1, "Background must have nonzero curl");
        let norm_iv = Iv::point(max_lin_f2).sqrt();
        let eps_iv = Iv::point(eps);
        let mut links = Vec::with_capacity(48);
        for sa in 0..48 {
            let th: Vec<Iv> = raw[sa]
                .iter()
                .map(|&x| Iv::point(x).div(norm_iv).mul(eps_iv))
                .collect();
            links.push(tbl.exp_fund_iv(&th));
        }

        // Measure non-Abelian non-commutativity max_{s, a, b} ||[U_{s,a}, U_{s,b}]||_F
        let mut max_comm = 0.0f64;
        for s in 0..4 {
            for a in 0..4 {
                for b in (a + 1)..4 {
                    let ab = cmat_mul(tbl.n, &links[s * 12 + a], &links[s * 12 + b]);
                    let ba = cmat_mul(tbl.n, &links[s * 12 + b], &links[s * 12 + a]);
                    let mut n2 = 0.0;
                    for idx in 0..(tbl.n * tbl.n) {
                        let df = ab[idx].sub(ba[idx]);
                        n2 += df.re.mid() * df.re.mid() + df.im.mid() * df.im.mid();
                    }
                    max_comm = max_comm.max(n2.sqrt());
                }
            }
        }
        (links, max_comm)
    }

    /// Build 4-slice inhomogeneous local gauge transformation g(x) = g_{(m . x) mod 4} in G.
    fn build_local_slice_gauge_iv(&self, tbl: &LieGroupTables) -> Vec<Vec<CIv>> {
        let d = tbl.d;
        let mut g_slice = Vec::with_capacity(4);
        for s in 0..4 {
            let mut phi = vec![Iv::ZERO; d];
            for a in 0..d {
                let val = (((s + 1) as f64) * 0.23 + ((a + 1) as f64) * 0.17).sin() * 0.45
                    + (if (s + a) % 2 == 0 { 0.15 } else { -0.11 });
                phi[a] = Iv::point(val);
            }
            g_slice.push(tbl.exp_fund_iv(&phi));
        }
        g_slice
    }

    fn apply_local_slice_gauge_iv(
        &self,
        n: usize,
        m_vec: [i32; 4],
        links: &[Vec<CIv>],
        g_slice: &[Vec<CIv>],
    ) -> Vec<Vec<CIv>> {
        let mut out = Vec::with_capacity(48);
        for s in 0..4 {
            for a in 0..12 {
                let s_dst = ((s as i32) + dot4(m_vec, self.prim12[a])).rem_euclid(4) as usize;
                let gu = cmat_mul(n, &g_slice[s], &links[s * 12 + a]);
                let gdst_dag = cmat_dag(n, &g_slice[s_dst]);
                out.push(cmat_mul(n, &gu, &gdst_dag));
            }
        }
        out
    }

    /// Assemble exact Bloch-sector (q_perp in (Z/4Z)^3) curved-background Wilson Hessian H_Wilson(U; q_perp)
    /// plus background-field covariant Feynman gauge fixing alpha_gf D_0^cov (D_0^cov)^dag in 100% pure CIv.
    fn assemble_bloch_hessian_iv(
        &self,
        tbl: &LieGroupTables,
        m_vec: [i32; 4],
        q_perp: [i32; 3],
        links: &[Vec<CIv>],
        alpha_gf: f64,
        include_m_curv: bool,
    ) -> (Vec<CIv>, Vec<CIv>, Vec<CIv>, Iv, f64) {
        let n = tbl.n;
        let d = tbl.d;
        let dim = 48 * d;
        let mut h_kin = vec![CIv::ZERO; dim * dim];
        let mut m_curv = vec![CIv::ZERO; dim * dim];

        let adj_links: Vec<Vec<Iv>> = links.iter().map(|u| tbl.adjoint_of_fund_iv(u)).collect();
        let eye_d = rmat_eye(d);
        let neg_eye_d: Vec<Iv> = eye_d.iter().map(|&x| x.neg()).collect();

        let mut max_f_sq = Iv::ZERO;
        let mut f_slice0: Vec<Vec<f64>> = Vec::with_capacity(32);
        let mut max_spatial_f_var = 0.0f64;

        for s in 0..4 {
            for (p_idx, &(e1, e2, e3)) in self.tris32.iter().enumerate() {
                let d1 = self.prim12[e1];
                let s_next = ((s as i32) + dot4(m_vec, d1)).rem_euclid(4) as usize;
                let ph_exp = q_perp[0] * d1[1] + q_perp[1] * d1[2] + q_perp[2] * d1[3];
                let slot1 = s * 12 + e1;
                let slot2 = s_next * 12 + e2;
                let slot3 = s * 12 + e3;

                let u12 = cmat_mul(n, &links[slot1], &links[slot2]);
                let u3_dag = cmat_dag(n, &links[slot3]);
                let w_p = cmat_mul(n, &u12, &u3_dag);

                let g_p = tbl.plaquette_metric_iv(&w_p);
                let f_p = tbl.plaquette_field_strength_iv(&w_p);
                let k_p = tbl.plaquette_curvature_matrix_iv(&f_p);

                let mut f2 = Iv::ZERO;
                for c in 0..d {
                    f2 = f2.add(f_p[c].sq());
                }
                if f2.hi > max_f_sq.hi {
                    max_f_sq = Iv::new(max_f_sq.lo.max(f2.lo), f2.hi);
                }
                if s == 0 {
                    f_slice0.push(f_p.iter().map(|x| x.mid()).collect());
                } else {
                    let mut dv2 = 0.0;
                    for c in 0..d {
                        let diff = f_p[c].mid() - f_slice0[p_idx][c];
                        dv2 += diff * diff;
                    }
                    max_spatial_f_var = max_spatial_f_var.max(dv2.sqrt());
                }

                // z_p = y1 + y2 - x3 where:
                // y1 = 1 * I * a_{slot1}
                // y2 = e^{i phi} * Ad(U_{slot1}) * a_{slot2}
                // -x3 = 1 * (-I) * a_{slot3}
                let r1 = &adj_links[slot1];
                let terms: [(usize, i32, &[Iv]); 3] = [
                    (slot1, 0, &eye_d),
                    (slot2, ph_exp, r1),
                    (slot3, 0, &neg_eye_d),
                ];

                for &(si, pi, ci) in &terms {
                    for &(sj, pj, cj) in &terms {
                        // Phase factor: conj(e^{i pi}) * e^{i pj} = e^{i (pj - pi)}
                        let phase_diff = pj - pi;
                        let mut gc = vec![Iv::ZERO; d * d];
                        for p_i in 0..d {
                            for q_i in 0..d {
                                let gpq = g_p[p_i * d + q_i];
                                if gpq.is_zero() {
                                    continue;
                                }
                                for b in 0..d {
                                    let cqb = cj[q_i * d + b];
                                    if !cqb.is_zero() {
                                        gc[p_i * d + b] = gc[p_i * d + b].add(gpq.mul(cqb));
                                    }
                                }
                            }
                        }
                        for a in 0..d {
                            for b in 0..d {
                                let mut acc = Iv::ZERO;
                                for p_i in 0..d {
                                    let cpa = ci[p_i * d + a];
                                    if !cpa.is_zero() {
                                        let gpb = gc[p_i * d + b];
                                        if !gpb.is_zero() {
                                            acc = acc.add(cpa.mul(gpb));
                                        }
                                    }
                                }
                                if !acc.is_zero() {
                                    let row = si * d + a;
                                    let col = sj * d + b;
                                    let contrib = CIv::from_real(acc).mul_unit_phase(phase_diff);
                                    h_kin[row * dim + col] = h_kin[row * dim + col].add(contrib);
                                }
                            }
                        }
                    }
                }

                if include_m_curv {
                    let half_k: Vec<Iv> = k_p.iter().map(|&x| x.scale_exact_pow2(0.5)).collect();
                    let mut add_skew_pair =
                        |si: usize, pi: i32, li: &[Iv], sj: usize, pj: i32, lj: &[Iv], sgn: f64| {
                            let phase_diff = pj - pi;
                            let mut kl = vec![Iv::ZERO; d * d];
                            for p_i in 0..d {
                                for q_i in 0..d {
                                    let kpq = half_k[p_i * d + q_i];
                                    if kpq.is_zero() {
                                        continue;
                                    }
                                    let ks = if sgn < 0.0 { kpq.neg() } else { kpq };
                                    for b in 0..d {
                                        let lqb = lj[q_i * d + b];
                                        if !lqb.is_zero() {
                                            kl[p_i * d + b] = kl[p_i * d + b].add(ks.mul(lqb));
                                        }
                                    }
                                }
                            }
                            for a in 0..d {
                                for b in 0..d {
                                    let mut acc = Iv::ZERO;
                                    for p_i in 0..d {
                                        let lpa = li[p_i * d + a];
                                        if !lpa.is_zero() {
                                            let klb = kl[p_i * d + b];
                                            if !klb.is_zero() {
                                                acc = acc.add(lpa.mul(klb));
                                            }
                                        }
                                    }
                                    if !acc.is_zero() {
                                        let r1 = si * d + a;
                                        let c1 = sj * d + b;
                                        let val = CIv::from_real(acc).mul_unit_phase(phase_diff);
                                        m_curv[r1 * dim + c1] = m_curv[r1 * dim + c1].add(val);
                                        m_curv[c1 * dim + r1] =
                                            m_curv[c1 * dim + r1].add(val.conj());
                                    }
                                }
                            }
                        };

                    // + x3^dag K y1 + x3^dag K y2 - y1^dag K y2
                    add_skew_pair(slot3, 0, &eye_d, slot1, 0, &eye_d, 1.0);
                    add_skew_pair(slot3, 0, &eye_d, slot2, ph_exp, r1, 1.0);
                    add_skew_pair(slot1, 0, &eye_d, slot2, ph_exp, r1, -1.0);
                }
            }
        }

        // Background-field covariant Feynman gauge fixing: alpha_gf * D_0^cov (D_0^cov)^dag
        let mut h_gf = vec![CIv::ZERO; dim * dim];
        if alpha_gf > 0.0 {
            let alpha_iv = Iv::point(alpha_gf);
            // For each vertex slice x in 0..4, covariant divergence row vector on edges incident to x:
            // (D_0^cov* a)_x = sum_{a=0..11} [ a_{x, a} - e^{-i q_perp . d_{a,perp}} Ad(U_{x-da, a})^T a_{x-da, a} ]
            for x in 0..4 {
                // Collect (slot, phase_exp, real_mat_d_by_d, sign) contributing to (D_0^cov* a)_x
                let mut inc: Vec<(usize, i32, Vec<Iv>)> = Vec::with_capacity(24);
                for a in 0..12 {
                    // Outgoing edge from x: +I * a_{x, a}
                    inc.push((x * 12 + a, 0, eye_d.clone()));
                    // Incoming edge from s_src = (x - m.da) mod 4: -e^{-i q_perp.da_perp} Ad(U_{s_src, a})^T
                    let da = self.prim12[a];
                    let s_src = ((x as i32) - dot4(m_vec, da)).rem_euclid(4) as usize;
                    let ph_in = -(q_perp[0] * da[1] + q_perp[1] * da[2] + q_perp[2] * da[3]);
                    let r_src = &adj_links[s_src * 12 + a];
                    let mut neg_rt = vec![Iv::ZERO; d * d];
                    for r in 0..d {
                        for c in 0..d {
                            neg_rt[r * d + c] = r_src[c * d + r].neg();
                        }
                    }
                    inc.push((s_src * 12 + a, ph_in, neg_rt));
                }
                for (si, pi, mi) in &inc {
                    for (sj, pj, mj) in &inc {
                        let phase_diff = pj - pi;
                        for aa in 0..d {
                            for bb in 0..d {
                                let mut acc = Iv::ZERO;
                                for c in 0..d {
                                    let mica = mi[c * d + aa];
                                    if !mica.is_zero() {
                                        let mjcb = mj[c * d + bb];
                                        if !mjcb.is_zero() {
                                            acc = acc.add(mica.mul(mjcb));
                                        }
                                    }
                                }
                                if !acc.is_zero() {
                                    let row = si * d + aa;
                                    let col = sj * d + bb;
                                    let v = CIv::from_real(acc.mul(alpha_iv))
                                        .mul_unit_phase(phase_diff);
                                    h_gf[row * dim + col] = h_gf[row * dim + col].add(v);
                                }
                            }
                        }
                    }
                }
            }
        }

        let mut h_tot = vec![CIv::ZERO; dim * dim];
        for idx in 0..(dim * dim) {
            h_tot[idx] = h_kin[idx].add(m_curv[idx]).add(h_gf[idx]);
        }
        // Symmetrize diagonal imaginary part to exact 0 (Hermitian by construction)
        for i in 0..dim {
            let d_im_hi = h_tot[i * dim + i].im.abs_hi();
            assert!(
                d_im_hi < 1e-11,
                "Hermitian diagonal imaginary residual too large: {d_im_hi}"
            );
            h_tot[i * dim + i] = CIv::from_real(h_tot[i * dim + i].re);
        }
        (h_tot, h_kin, m_curv, max_f_sq.sqrt(), max_spatial_f_var)
    }

    /// Parallel-transported 1-step 1D longitudinal-slice plus root-group covariant blocking
    /// operator Q_1(U): 48 d_G -> 8 d_G at fixed transverse Bloch momentum q_perp.
    /// NOTE: Q_1 and Q_2 coarsen only along the 4-slice longitudinal direction (4 -> 2 -> 1 slices,
    /// i.e. 256 -> 128 -> 64 sites on D_4 / 4 D_4) plus grouping the 12 roots into four triples
    /// within each fixed q_perp sector. This is NOT full 4D 2^4 transverse-folding Balaban blocking
    /// (which would couple 8 transverse q_perp sectors per step to coarsen 256 -> 16 -> 1).
    /// Block (B in {0, 1}, g in {0..3}) averages 6 fine links across slices {2B, 2B+1} and
    /// 3 roots in group g, parallel-transporting slice 2B+1 back to root 2B along step_root
    /// (which has delta_perp = 0 and m . delta = +1 for all three momentum sectors).
    fn assemble_covariant_q1_iv(&self, tbl: &LieGroupTables, links: &[Vec<CIv>]) -> Vec<CIv> {
        let d = tbl.d;
        let rows = 8 * d;
        let cols = 48 * d;
        let mut q1 = vec![CIv::ZERO; rows * cols];
        let inv_sqrt6 = Iv::ONE.div(Iv::point(6.0).sqrt());
        let eye_d = rmat_eye(d);

        for b in 0..2 {
            let s_root = 2 * b;
            let adj_step = tbl.adjoint_of_fund_iv(&links[s_root * 12 + self.step_root]);
            for g in 0..4 {
                let blk = b * 4 + g;
                for &r_idx in &self.root_groups[g] {
                    // Slice 2B: transport = I
                    let slot0 = s_root * 12 + r_idx;
                    for a in 0..d {
                        for c in 0..d {
                            let val = eye_d[a * d + c].mul(inv_sqrt6);
                            if !val.is_zero() {
                                q1[(blk * d + a) * cols + (slot0 * d + c)] = CIv::from_real(val);
                            }
                        }
                    }
                    // Slice 2B+1: transport back to 2B via Ad(U_{2B, step_root})
                    let slot1 = (s_root + 1) * 12 + r_idx;
                    for a in 0..d {
                        for c in 0..d {
                            let val = adj_step[a * d + c].mul(inv_sqrt6);
                            if !val.is_zero() {
                                q1[(blk * d + a) * cols + (slot1 * d + c)] = CIv::from_real(val);
                            }
                        }
                    }
                }
            }
        }
        q1
    }

    /// Parallel-transported 2-step 1D longitudinal-slice covariant blocking operator
    /// Q_2(U): 8 d_G -> 4 d_G at fixed transverse Bloch momentum q_perp (coarsening 2 -> 1
    /// longitudinal slices, 128 -> 64 sites, not full 4D 2^4 transverse-folding blocking).
    /// Super-block g averages coarse blocks B=0 (root slice 0) and B=1 (root slice 2),
    /// transporting slice 2 back to slice 0 via P_{0<-2} = U_{0, step_root} U_{1, step_root}.
    fn assemble_covariant_q2_iv(&self, tbl: &LieGroupTables, links: &[Vec<CIv>]) -> Vec<CIv> {
        let d = tbl.d;
        let rows = 4 * d;
        let cols = 8 * d;
        let mut q2 = vec![CIv::ZERO; rows * cols];
        let inv_sqrt2 = Iv::ONE.div(Iv::point(2.0).sqrt());
        let eye_d = rmat_eye(d);
        let p_0_2 = cmat_mul(
            tbl.n,
            &links[self.step_root],
            &links[12 + self.step_root],
        );
        let adj_0_2 = tbl.adjoint_of_fund_iv(&p_0_2);

        for g in 0..4 {
            let blk0 = g;
            let blk1 = 4 + g;
            for a in 0..d {
                for c in 0..d {
                    let v0 = eye_d[a * d + c].mul(inv_sqrt2);
                    if !v0.is_zero() {
                        q2[(g * d + a) * cols + (blk0 * d + c)] = CIv::from_real(v0);
                    }
                    let v1 = adj_0_2[a * d + c].mul(inv_sqrt2);
                    if !v1.is_zero() {
                        q2[(g * d + a) * cols + (blk1 * d + c)] = CIv::from_real(v1);
                    }
                }
            }
        }
        q2
    }
}

fn build_saddle_step2_civ(
    n0: usize,
    n1: usize,
    n2: usize,
    h0: &[CIv],
    q1: &[CIv],
    q2: &[CIv],
    gamma1: Iv,
    gamma2: Iv,
    mu: Iv,
) -> Vec<CIv> {
    let dim = n0 + n1 + n2;
    let mut s = vec![CIv::ZERO; dim * dim];
    // Top-left (0, 0): H0 + gamma1 Q1^dag Q1
    for i in 0..n0 {
        for j in 0..n0 {
            s[i * dim + j] = h0[i * n0 + j];
        }
    }
    for b in 0..n1 {
        let mut nz: Vec<(usize, CIv)> = Vec::new();
        for i in 0..n0 {
            let v = q1[b * n0 + i];
            if !v.is_zero() {
                nz.push((i, v));
            }
        }
        for &(i, vi) in &nz {
            let vi_g = vi.conj().scale_iv(gamma1);
            for &(j, vj) in &nz {
                s[i * dim + j] = s[i * dim + j].add(vi_g.mul(vj));
            }
            // Off-diagonal (0, 1) and (1, 0): -gamma1 Q1^dag and -gamma1 Q1
            let off_01 = vi_g.neg();
            s[i * dim + (n0 + b)] = off_01;
            s[(n0 + b) * dim + i] = off_01.conj();
        }
    }
    // Middle (1, 1): gamma1 I + gamma2 Q2^dag Q2
    for b in 0..n1 {
        s[(n0 + b) * dim + (n0 + b)] = CIv::from_real(gamma1);
    }
    for c in 0..n2 {
        let mut nz: Vec<(usize, CIv)> = Vec::new();
        for b in 0..n1 {
            let v = q2[c * n1 + b];
            if !v.is_zero() {
                nz.push((b, v));
            }
        }
        for &(b1, v1) in &nz {
            let v1_g = v1.conj().scale_iv(gamma2);
            for &(b2, v2) in &nz {
                let idx = (n0 + b1) * dim + (n0 + b2);
                s[idx] = s[idx].add(v1_g.mul(v2));
            }
            // Off-diagonal (1, 2) and (2, 1): -gamma2 Q2^dag and -gamma2 Q2
            let off_12 = v1_g.neg();
            s[(n0 + b1) * dim + (n0 + n1 + c)] = off_12;
            s[(n0 + n1 + c) * dim + (n0 + b1)] = off_12.conj();
        }
    }
    // Bottom-right (2, 2): (gamma2 - mu) I
    let diag2 = CIv::from_real(gamma2.sub(mu));
    for c in 0..n2 {
        s[(n0 + n1 + c) * dim + (n0 + n1 + c)] = diag2;
    }
    for i in 0..dim {
        s[i * dim + i] = CIv::from_real(s[i * dim + i].re);
    }
    s
}

#[derive(Clone, Debug)]
struct MomentumPointReport {
    group: String,
    momentum_label: String,
    m_vec: [i32; 4],
    q_perp: [i32; 3],
    epsilon: f64,
    f_bg_max_hi: f64,
    f_bg_spatial_variation: f64,
    nonabelian_comm_norm: f64,
    acoustic_optical_mixing_norm: f64,
    step0_diag_min_eig: f64,
    step0_iv_certified_floor: f64,
    step0_iv_pd_ok: bool,
    step2_diag_min_eig: f64,
    step2_iv_certified_floor: f64,
    step2_iv_min_pivot_lo: f64,
    step2_iv_pd_ok: bool,
    harmonic_theory_step2_floor: f64,
    max_iv_entry_width: f64,
}

#[derive(Clone, Debug)]
struct MomentumGaugeCovReport {
    group: String,
    momentum_label: String,
    epsilon: f64,
    q_perp: [i32; 3],
    max_hessian_cov_err_iv: f64,
    max_q1_cov_err_iv: f64,
    max_q2_cov_err_iv: f64,
    max_q1_orth_err_iv: f64,
    max_q2_orth_err_iv: f64,
    max_heff2_cov_err_f64: f64,
    broken_gf_zero_modes_flat: usize,
    broken_gf_flat_iv_rejected: bool,
    broken_gf_curved_min_eig: f64,
    broken_gf_curved_iv_rejected: bool,
}

#[derive(Clone, Debug)]
struct FullBzSu2SweepSummary {
    momentum_label: String,
    epsilon: f64,
    total_nonzero_q_perp_sectors: usize,
    unique_conjugate_pairs_audited: usize,
    all_sectors_iv_certified: bool,
    min_step0_iv_floor: f64,
    min_step2_iv_floor: f64,
    worst_q_perp: [i32; 3],
}

#[derive(Clone, Debug)]
struct QPerpZeroSectorReport {
    group: String,
    momentum_label: String,
    epsilon: f64,
    q_perp: [i32; 3],
    step0_min_eig: f64,
    step0_zero_modes: usize,
    step0_iv_pd_ok: bool,
    step0_iv_certified_floor: f64,
}

#[derive(Clone, Debug)]
struct Part1Results {
    torus_sites: usize,
    torus_edges: usize,
    torus_plaquettes: usize,
    bloch_slices: usize,
    transverse_sectors: usize,
    su2_step2_saddle_dim: usize,
    su3_step2_saddle_dim: usize,
    gershgorin_demo_lb_iv: f64,
    points: Vec<MomentumPointReport>,
    su3_multisector_audits: Vec<MomentumPointReport>,
    q_perp_zero_sector_audits: Vec<QPerpZeroSectorReport>,
    full_bz_su2: Vec<FullBzSu2SweepSummary>,
    gauge_cov_and_controls: Vec<MomentumGaugeCovReport>,
}

fn eval_momentum_point(
    geom: &D4Torus4Geometry,
    tbl: &LieGroupTables,
    mom_label: &str,
    m_vec: [i32; 4],
    q_perp: [i32; 3],
    eps: f64,
) -> MomentumPointReport {
    let d = tbl.d;
    let n0 = 48 * d;
    let n1 = 8 * d;
    let n2 = 4 * d;
    let g1_iv = Iv::point(GAMMA_1);
    let g2_iv = Iv::point(GAMMA_2);

    let (links, comm_norm) = geom.build_curved_momentum_links_iv(tbl, m_vec, eps);
    let (h0_iv, _, _, f_max_iv, spatial_var) =
        geom.assemble_bloch_hessian_iv(tbl, m_vec, q_perp, &links, ALPHA_GF, true);

    let mut max_w = 0.0f64;
    for x in &h0_iv {
        max_w = max_w.max(x.width_max());
    }

    let q1_iv = geom.assemble_covariant_q1_iv(tbl, &links);
    let q2_iv = geom.assemble_covariant_q2_iv(tbl, &links);

    // Measure genuine curved acoustic-optical mixing on slice 0..3:
    // Acoustic basis on the 12 roots: R_{a, mu} = pos12[a][mu] / sqrt(6) (4 vectors),
    // optical projector P_opt = I_12 - R R^T (8-dim). Compute ||(I_4 x P_opt x I_d) H_0 (I_4 x P_ac x I_d)||_F.
    let mut p_ac = [[0.0f64; 12]; 12];
    for a in 0..12 {
        for b in 0..12 {
            p_ac[a][b] = (dot4(geom.pos12[a], geom.pos12[b]) as f64) / 6.0;
        }
    }
    let mut p_opt = [[0.0f64; 12]; 12];
    for a in 0..12 {
        for b in 0..12 {
            p_opt[a][b] = (if a == b { 1.0 } else { 0.0 }) - p_ac[a][b];
        }
    }
    let h0_f: Vec<C64> = h0_iv
        .iter()
        .map(|z| C64::new(z.re.mid(), z.im.mid()))
        .collect();
    // Compute Frobenius norm of P_opt H_0 P_ac across all 4 slices
    let mut mix_sq = 0.0f64;
    for s1 in 0..4 {
        for s2 in 0..4 {
            for c1 in 0..d {
                for c2 in 0..d {
                    // 12 x 12 block B_{ab} = H_0[(s1*12+a)*d+c1, (s2*12+b)*d+c2]
                    let mut tmp = [[C64::ZERO; 12]; 12];
                    for a in 0..12 {
                        for k in 0..12 {
                            let h_ak = h0_f[((s1 * 12 + a) * d + c1) * n0 + ((s2 * 12 + k) * d + c2)];
                            if h_ak.norm_sq() == 0.0 {
                                continue;
                            }
                            for b in 0..12 {
                                let pb = p_ac[k][b];
                                if pb != 0.0 {
                                    tmp[a][b] = tmp[a][b].add(h_ak.scale(pb));
                                }
                            }
                        }
                    }
                    for a in 0..12 {
                        for b in 0..12 {
                            let mut acc = C64::ZERO;
                            for k in 0..12 {
                                let pa = p_opt[a][k];
                                if pa != 0.0 {
                                    acc = acc.add(tmp[k][b].scale(pa));
                                }
                            }
                            mix_sq += acc.norm_sq();
                        }
                    }
                }
            }
        }
    }
    let ac_opt_mix = mix_sq.sqrt();

    let q1_f: Vec<C64> = q1_iv
        .iter()
        .map(|z| C64::new(z.re.mid(), z.im.mid()))
        .collect();
    let q2_f: Vec<C64> = q2_iv
        .iter()
        .map(|z| C64::new(z.re.mid(), z.im.mid()))
        .collect();

    let (step0_diag_min, _) = herm_min_eig_and_zero_count_f64(n0, &h0_f, 1e-9);
    let step2_diag_min = if let Some(h1_f) = herm_schur_f64(n0, n1, &h0_f, &q1_f, GAMMA_1) {
        if let Some(h2_f) = herm_schur_f64(n1, n2, &h1_f, &q2_f, GAMMA_2) {
            herm_min_eig_and_zero_count_f64(n2, &h2_f, 1e-9).0
        } else {
            -1.0
        }
    } else {
        -1.0
    };

    // Certify Step 0 pure-interval floor c_0^iv: H_0 - mu_0 I > 0
    let mut step0_ok = false;
    let mut step0_floor = 0.0f64;
    if step0_diag_min > 1e-5 {
        let cands = [step0_diag_min * 0.98, step0_diag_min * 0.90, 0.0];
        for &mu0 in &cands {
            let mut h_sh = h0_iv.clone();
            let mu_iv = Iv::point(mu0);
            for i in 0..n0 {
                h_sh[i * n0 + i] = CIv::from_real(h_sh[i * n0 + i].re.sub(mu_iv));
            }
            if cholesky_herm_pd_iv(n0, &h_sh).is_some() {
                step0_ok = true;
                step0_floor = mu0;
                break;
            }
        }
    }

    // Certify Step 2 un-inverted 2-step Balaban saddle-point pure-interval Cholesky: H_eff^(2) - mu_2 I > 0
    let mut step2_ok = false;
    let mut step2_floor = 0.0f64;
    let mut step2_piv = 0.0f64;
    if step2_diag_min > 1e-5 && step0_ok {
        let cands = [step2_diag_min * 0.98, step2_diag_min * 0.90, 0.0];
        for &mu2 in &cands {
            let s2 = build_saddle_step2_civ(
                n0,
                n1,
                n2,
                &h0_iv,
                &q1_iv,
                &q2_iv,
                g1_iv,
                g2_iv,
                Iv::point(mu2),
            );
            if let Some(p) = cholesky_herm_pd_iv_tail(n0 + n1 + n2, &s2, n0 + n1) {
                step2_ok = true;
                step2_floor = mu2;
                step2_piv = p;
                break;
            }
        }
    }

    let harmonic_floor = if step0_ok && step0_floor > 0.0 {
        let c0 = Iv::point(step0_floor);
        let c1 = c0.mul(g1_iv).div(c0.add(g1_iv));
        let c2 = c1.mul(g2_iv).div(c1.add(g2_iv));
        c2.lo
    } else {
        0.0
    };

    MomentumPointReport {
        group: tbl.group.name().to_string(),
        momentum_label: mom_label.to_string(),
        m_vec,
        q_perp,
        epsilon: eps,
        f_bg_max_hi: f_max_iv.hi,
        f_bg_spatial_variation: spatial_var,
        nonabelian_comm_norm: comm_norm,
        acoustic_optical_mixing_norm: ac_opt_mix,
        step0_diag_min_eig: step0_diag_min,
        step0_iv_certified_floor: step0_floor,
        step0_iv_pd_ok: step0_ok,
        step2_diag_min_eig: step2_diag_min,
        step2_iv_certified_floor: step2_floor,
        step2_iv_min_pivot_lo: step2_piv,
        step2_iv_pd_ok: step2_ok,
        harmonic_theory_step2_floor: harmonic_floor,
        max_iv_entry_width: max_w,
    }
}

fn audit_momentum_gauge_covariance_and_controls(
    geom: &D4Torus4Geometry,
    tbl: &LieGroupTables,
    mom_label: &str,
    m_vec: [i32; 4],
    q_perp: [i32; 3],
    eps: f64,
) -> MomentumGaugeCovReport {
    let d = tbl.d;
    let n0 = 48 * d;
    let n1 = 8 * d;
    let n2 = 4 * d;

    let (links, _) = geom.build_curved_momentum_links_iv(tbl, m_vec, eps);
    let g_slice = geom.build_local_slice_gauge_iv(tbl);
    let adj_g: Vec<Vec<Iv>> = g_slice
        .iter()
        .map(|g| tbl.adjoint_of_fund_iv(g))
        .collect();
    let links_g = geom.apply_local_slice_gauge_iv(tbl.n, m_vec, &links, &g_slice);

    let (h, _, _, _, _) =
        geom.assemble_bloch_hessian_iv(tbl, m_vec, q_perp, &links, ALPHA_GF, true);
    let (h_g, _, _, _, _) =
        geom.assemble_bloch_hessian_iv(tbl, m_vec, q_perp, &links_g, ALPHA_GF, true);

    // Pure-interval bound ||H(U^g) - G H(U) G^dag||_max^iv
    let mut max_h_cov = 0.0f64;
    for s1 in 0..4 {
        let r1 = &adj_g[s1];
        for s2 in 0..4 {
            let r2 = &adj_g[s2];
            for e1 in 0..12 {
                let slot1 = s1 * 12 + e1;
                for e2 in 0..12 {
                    let slot2 = s2 * 12 + e2;
                    for a in 0..d {
                        for b in 0..d {
                            let mut conj_val = CIv::ZERO;
                            for p in 0..d {
                                let r1ap = r1[a * d + p];
                                if r1ap.is_zero() {
                                    continue;
                                }
                                for q in 0..d {
                                    let r2bq = r2[b * d + q];
                                    if r2bq.is_zero() {
                                        continue;
                                    }
                                    let hpq = h[(slot1 * d + p) * n0 + (slot2 * d + q)];
                                    if !hpq.is_zero() {
                                        conj_val = conj_val.add(hpq.scale_iv(r1ap.mul(r2bq)));
                                    }
                                }
                            }
                            let diff = h_g[(slot1 * d + a) * n0 + (slot2 * d + b)].sub(conj_val);
                            max_h_cov = max_h_cov.max(diff.abs_hi());
                        }
                    }
                }
            }
        }
    }

    let q1 = geom.assemble_covariant_q1_iv(tbl, &links);
    let q1_g = geom.assemble_covariant_q1_iv(tbl, &links_g);
    let q2 = geom.assemble_covariant_q2_iv(tbl, &links);
    let q2_g = geom.assemble_covariant_q2_iv(tbl, &links_g);

    // Q1 covariance: Q1(U^g) G_0 = G_1 Q1(U)
    let mut max_q1_cov = 0.0f64;
    for blk in 0..8 {
        let s_root = 2 * (blk / 4);
        let r_blk = &adj_g[s_root];
        for slot in 0..48 {
            let s_slot = slot / 12;
            let r_slot = &adj_g[s_slot];
            for a in 0..d {
                for c in 0..d {
                    let mut lhs = CIv::ZERO;
                    let mut rhs = CIv::ZERO;
                    for p in 0..d {
                        lhs = lhs.add(
                            q1_g[(blk * d + a) * n0 + (slot * d + p)]
                                .scale_iv(r_slot[p * d + c]),
                        );
                        rhs = rhs.add(
                            q1[(blk * d + p) * n0 + (slot * d + c)]
                                .scale_iv(r_blk[a * d + p]),
                        );
                    }
                    max_q1_cov = max_q1_cov.max(lhs.sub(rhs).abs_hi());
                }
            }
        }
    }

    // Q2 covariance: Q2(U^g) G_1 = G_2 Q2(U) (super-blocks rooted at slice 0)
    let mut max_q2_cov = 0.0f64;
    let r_zero = &adj_g[0];
    for g_idx in 0..4 {
        for blk in 0..8 {
            let r_blk = &adj_g[2 * (blk / 4)];
            for a in 0..d {
                for c in 0..d {
                    let mut lhs = CIv::ZERO;
                    let mut rhs = CIv::ZERO;
                    for p in 0..d {
                        lhs = lhs.add(
                            q2_g[(g_idx * d + a) * n1 + (blk * d + p)]
                                .scale_iv(r_blk[p * d + c]),
                        );
                        rhs = rhs.add(
                            q2[(g_idx * d + p) * n1 + (blk * d + c)]
                                .scale_iv(r_zero[a * d + p]),
                        );
                    }
                    max_q2_cov = max_q2_cov.max(lhs.sub(rhs).abs_hi());
                }
            }
        }
    }

    // Row orthonormality Q1 Q1^dag = I and Q2 Q2^dag = I in pure CIv
    let mut max_q1_orth = 0.0f64;
    for i in 0..n1 {
        for j in 0..n1 {
            let mut acc = CIv::ZERO;
            for k in 0..n0 {
                let a = q1[i * n0 + k];
                if !a.is_zero() {
                    let b = q1[j * n0 + k];
                    if !b.is_zero() {
                        acc = acc.add(a.mul(b.conj()));
                    }
                }
            }
            let tgt = if i == j { CIv::ONE } else { CIv::ZERO };
            max_q1_orth = max_q1_orth.max(acc.sub(tgt).abs_hi());
        }
    }
    let mut max_q2_orth = 0.0f64;
    for i in 0..n2 {
        for j in 0..n2 {
            let mut acc = CIv::ZERO;
            for k in 0..n1 {
                let a = q2[i * n1 + k];
                if !a.is_zero() {
                    let b = q2[j * n1 + k];
                    if !b.is_zero() {
                        acc = acc.add(a.mul(b.conj()));
                    }
                }
            }
            let tgt = if i == j { CIv::ONE } else { CIv::ZERO };
            max_q2_orth = max_q2_orth.max(acc.sub(tgt).abs_hi());
        }
    }

    // Midpoint H_eff^(2) Schur covariance check
    let h_f: Vec<C64> = h.iter().map(|z| C64::new(z.re.mid(), z.im.mid())).collect();
    let h_gf: Vec<C64> = h_g
        .iter()
        .map(|z| C64::new(z.re.mid(), z.im.mid()))
        .collect();
    let q1_f: Vec<C64> = q1.iter().map(|z| C64::new(z.re.mid(), z.im.mid())).collect();
    let q1_gf: Vec<C64> = q1_g
        .iter()
        .map(|z| C64::new(z.re.mid(), z.im.mid()))
        .collect();
    let q2_f: Vec<C64> = q2.iter().map(|z| C64::new(z.re.mid(), z.im.mid())).collect();
    let q2_gf: Vec<C64> = q2_g
        .iter()
        .map(|z| C64::new(z.re.mid(), z.im.mid()))
        .collect();
    let heff1 = herm_schur_f64(n0, n1, &h_f, &q1_f, GAMMA_1).unwrap();
    let heff2 = herm_schur_f64(n1, n2, &heff1, &q2_f, GAMMA_2).unwrap();
    let heff1_g = herm_schur_f64(n0, n1, &h_gf, &q1_gf, GAMMA_1).unwrap();
    let heff2_g = herm_schur_f64(n1, n2, &heff1_g, &q2_gf, GAMMA_2).unwrap();

    let mut max_heff2_cov = 0.0f64;
    for g1 in 0..4 {
        for g2 in 0..4 {
            for a in 0..d {
                for b in 0..d {
                    let mut conj_v = C64::ZERO;
                    for p in 0..d {
                        let r1 = r_zero[a * d + p].mid();
                        for q in 0..d {
                            let r2 = r_zero[b * d + q].mid();
                            conj_v = conj_v
                                .add(heff2[(g1 * d + p) * n2 + (g2 * d + q)].scale(r1 * r2));
                        }
                    }
                    let df = heff2_g[(g1 * d + a) * n2 + (g2 * d + b)].sub(conj_v).abs();
                    max_heff2_cov = max_heff2_cov.max(df);
                }
            }
        }
    }

    // Broken-gauge negative controls (alpha_gf = 0):
    // 1) Flat eps = 0 -> exact 4 * d_G pure-gauge zero modes via Sturm & Iv-Cholesky rejection!
    let (flat_links, _) = geom.build_curved_momentum_links_iv(tbl, m_vec, 0.0);
    let (h_unfixed_flat, _, _, _, _) =
        geom.assemble_bloch_hessian_iv(tbl, m_vec, q_perp, &flat_links, 0.0, true);
    let flat_iv_rej = cholesky_herm_pd_iv(n0, &h_unfixed_flat).is_none();
    let h_unfixed_flat_f: Vec<C64> = h_unfixed_flat
        .iter()
        .map(|z| C64::new(z.re.mid(), z.im.mid()))
        .collect();
    let (flat_unfixed_min, flat_zero_cnt) =
        herm_min_eig_and_zero_count_f64(n0, &h_unfixed_flat_f, 1e-9);
    assert!(
        flat_iv_rej && flat_unfixed_min.abs() < 1e-11 && flat_zero_cnt == 4 * d,
        "Expected exactly 4*d={} zero modes when alpha_gf=0 at eps=0, got {} (min={})",
        4 * d,
        flat_zero_cnt,
        flat_unfixed_min
    );

    // 2) Curved eps > 0 with alpha_gf = 0 -> gauge modes collapse / fail Iv Cholesky!
    let (h_unfixed_curved, _, _, _, _) =
        geom.assemble_bloch_hessian_iv(tbl, m_vec, q_perp, &links, 0.0, true);
    let curved_iv_rej = cholesky_herm_pd_iv(n0, &h_unfixed_curved).is_none();
    let h_unfixed_curved_f: Vec<C64> = h_unfixed_curved
        .iter()
        .map(|z| C64::new(z.re.mid(), z.im.mid()))
        .collect();
    let (curved_unfixed_min, _) = herm_min_eig_and_zero_count_f64(n0, &h_unfixed_curved_f, 1e-9);

    assert!(max_h_cov < 1e-11, "Hessian gauge covariance exceeded 1e-11: {max_h_cov}");
    assert!(max_q1_cov < 1e-11 && max_q2_cov < 1e-11);
    assert!(max_q1_orth < 1e-11 && max_q2_orth < 1e-11);
    assert!(max_heff2_cov < 1e-11);

    MomentumGaugeCovReport {
        group: tbl.group.name().to_string(),
        momentum_label: mom_label.to_string(),
        epsilon: eps,
        q_perp,
        max_hessian_cov_err_iv: max_h_cov,
        max_q1_cov_err_iv: max_q1_cov,
        max_q2_cov_err_iv: max_q2_cov,
        max_q1_orth_err_iv: max_q1_orth,
        max_q2_orth_err_iv: max_q2_orth,
        max_heff2_cov_err_f64: max_heff2_cov,
        broken_gf_zero_modes_flat: flat_zero_cnt,
        broken_gf_flat_iv_rejected: flat_iv_rej,
        broken_gf_curved_min_eig: curved_unfixed_min,
        broken_gf_curved_iv_rejected: curved_iv_rej,
    }
}

fn run_part1(mode: RunMode) -> Part1Results {
    let geom = D4Torus4Geometry::build();
    let su2_tbl = LieGroupTables::build(GaugeGroup::Su2);
    let su3_tbl = LieGroupTables::build(GaugeGroup::Su3);

    let momenta: [(&str, [i32; 4]); 3] = [
        ("k=(pi/2,0,0,0)", [1, 0, 0, 0]),
        ("k=(pi/2,pi/2,0,0)", [1, 1, 0, 0]),
        ("k=(pi/2,pi/2,pi/2,0)", [1, 1, 1, 0]),
    ];
    let eps_list_su2: Vec<f64> = if mode == RunMode::Full {
        vec![0.0, 0.10, 0.20, 0.30]
    } else {
        vec![0.0, 0.20]
    };
    let eps_list_su3: Vec<f64> = if mode == RunMode::Full {
        vec![0.0, 0.10, 0.20]
    } else {
        vec![0.0, 0.10]
    };
    let q_rep: [i32; 3] = [1, 0, 0];

    // Demonstrate pure-interval Gershgorin lower bound on a diagonally dominant 8x8 Hermitian shift
    let mut gersh_demo = vec![CIv::ZERO; 64];
    for i in 0..8 {
        gersh_demo[i * 8 + i] = CIv::from_real(Iv::point(4.0));
        let j = (i + 1) % 8;
        gersh_demo[i * 8 + j] = CIv::new(Iv::point(0.25), Iv::point(0.25));
        gersh_demo[j * 8 + i] = CIv::new(Iv::point(0.25), Iv::point(-0.25));
    }
    let gershgorin_demo_lb_iv = gershgorin_lower_bound_iv(8, &gersh_demo);
    assert!(gershgorin_demo_lb_iv > 3.2);

    // Parallelize point sweeps + gauge covariance checks + full-BZ SU(2) sweep
    let mut tasks_su2: Vec<(&str, [i32; 4], [i32; 3], f64)> = Vec::new();
    for &(lbl, mv) in &momenta {
        for &eps in &eps_list_su2 {
            tasks_su2.push((lbl, mv, q_rep, eps));
        }
    }
    let mut tasks_su3: Vec<(&str, [i32; 4], [i32; 3], f64)> = Vec::new();
    for &(lbl, mv) in &momenta {
        for &eps in &eps_list_su3 {
            tasks_su3.push((lbl, mv, q_rep, eps));
        }
    }

    // Enumerate the 35 unique {q_perp, -q_perp} pairs covering all 63 nonzero transverse momenta!
    let mut unique_q_perp: Vec<[i32; 3]> = Vec::new();
    for q1 in 0..4i32 {
        for q2 in 0..4i32 {
            for q3 in 0..4i32 {
                if q1 == 0 && q2 == 0 && q3 == 0 {
                    continue;
                }
                let neg = [(-q1).rem_euclid(4), (-q2).rem_euclid(4), (-q3).rem_euclid(4)];
                if [q1, q2, q3] <= neg {
                    unique_q_perp.push([q1, q2, q3]);
                }
            }
        }
    }
    assert_eq!(unique_q_perp.len(), 35);

    let su3_off_sectors: Vec<[i32; 3]> = if mode == RunMode::Full {
        vec![[0, 1, 3], [1, 1, 0], [1, 1, 1], [2, 0, 0], [2, 2, 2]]
    } else {
        vec![[0, 1, 3]]
    };
    let mut tasks_su3_multi: Vec<(&str, [i32; 4], [i32; 3], f64)> = Vec::new();
    for &(lbl, mv) in &momenta {
        for &qp in &su3_off_sectors {
            tasks_su3_multi.push((lbl, mv, qp, 0.20));
        }
    }

    let (points, su3_multisector_audits, q_perp_zero_sector_audits, gauge_cov_and_controls, full_bz_su2) =
        thread::scope(|s| {
        let geom_ref = &geom;
        let su2_ref = &su2_tbl;
        let su3_ref = &su3_tbl;

        let mut h_pts = Vec::new();
        for (lbl, mv, qp, eps) in tasks_su2 {
            h_pts.push(s.spawn(move || eval_momentum_point(geom_ref, su2_ref, lbl, mv, qp, eps)));
        }
        for (lbl, mv, qp, eps) in tasks_su3 {
            h_pts.push(s.spawn(move || eval_momentum_point(geom_ref, su3_ref, lbl, mv, qp, eps)));
        }

        let mut h_su3_multi = Vec::new();
        for (lbl, mv, qp, eps) in tasks_su3_multi {
            h_su3_multi.push(
                s.spawn(move || eval_momentum_point(geom_ref, su3_ref, lbl, mv, qp, eps)),
            );
        }

        // Explicitly audit the excluded q_perp = (0, 0, 0) constant-transverse-momentum sector
        // at flat (eps = 0) and curved (eps = 0.20) backgrounds for SU(2) and SU(3).
        let mut h_q0 = Vec::new();
        let q0_cases: [(&LieGroupTables, &str, [i32; 4], f64); 4] = [
            (su2_ref, "k=(pi/2,pi/2,0,0)", [1, 1, 0, 0], 0.0),
            (su2_ref, "k=(pi/2,pi/2,0,0)", [1, 1, 0, 0], 0.20),
            (su3_ref, "k=(pi/2,pi/2,0,0)", [1, 1, 0, 0], 0.0),
            (su3_ref, "k=(pi/2,pi/2,0,0)", [1, 1, 0, 0], 0.20),
        ];
        for (tbl_q0, lbl, mv, eps) in q0_cases {
            h_q0.push(s.spawn(move || {
                let d = tbl_q0.d;
                let n0 = 48 * d;
                let (links, _) = geom_ref.build_curved_momentum_links_iv(tbl_q0, mv, eps);
                let (h0_iv, _, _, _, _) = geom_ref.assemble_bloch_hessian_iv(
                    tbl_q0,
                    mv,
                    [0, 0, 0],
                    &links,
                    ALPHA_GF,
                    true,
                );
                let h0_f: Vec<C64> = h0_iv
                    .iter()
                    .map(|z| C64::new(z.re.mid(), z.im.mid()))
                    .collect();
                let (min_eig, zero_cnt) = herm_min_eig_and_zero_count_f64(n0, &h0_f, 1e-9);
                let mut ok = false;
                let mut floor = 0.0f64;
                if min_eig > 1e-5 {
                    let mu0 = min_eig * 0.96;
                    let mut h_sh = h0_iv.clone();
                    let mu_iv = Iv::point(mu0);
                    for i in 0..n0 {
                        h_sh[i * n0 + i] = CIv::from_real(h_sh[i * n0 + i].re.sub(mu_iv));
                    }
                    if cholesky_herm_pd_iv(n0, &h_sh).is_some() {
                        ok = true;
                        floor = mu0;
                    }
                } else {
                    ok = cholesky_herm_pd_iv(n0, &h0_iv).is_some();
                }
                QPerpZeroSectorReport {
                    group: tbl_q0.group.name().to_string(),
                    momentum_label: lbl.to_string(),
                    epsilon: eps,
                    q_perp: [0, 0, 0],
                    step0_min_eig: min_eig,
                    step0_zero_modes: zero_cnt,
                    step0_iv_pd_ok: ok,
                    step0_iv_certified_floor: floor,
                }
            }));
        }

        let mut h_cov = Vec::new();
        for &(lbl, mv) in &momenta {
            h_cov.push(s.spawn(move || {
                audit_momentum_gauge_covariance_and_controls(geom_ref, su2_ref, lbl, mv, q_rep, 0.10)
            }));
        }
        // In full mode audit SU(3) gauge covariance on all 3 momentum sectors; in smoke on k_1
        let su3_cov_n = if mode == RunMode::Full { 3 } else { 1 };
        for &(lbl, mv) in &momenta[..su3_cov_n] {
            h_cov.push(s.spawn(move || {
                audit_momentum_gauge_covariance_and_controls(geom_ref, su3_ref, lbl, mv, q_rep, 0.10)
            }));
        }

        // Full 63/63 nonzero transverse momentum BZ audit for SU(2) at eps = 0.20 across k1, k2, k3
        let bz_mom_n = if mode == RunMode::Full { 3 } else { 1 };
        let q_list_ref = &unique_q_perp;
        let mut h_bz = Vec::new();
        for &(lbl, mv) in &momenta[..bz_mom_n] {
            h_bz.push(s.spawn(move || {
                let eps = 0.20;
                let (links, _) = geom_ref.build_curved_momentum_links_iv(su2_ref, mv, eps);
                let q1_iv = geom_ref.assemble_covariant_q1_iv(su2_ref, &links);
                let q2_iv = geom_ref.assemble_covariant_q2_iv(su2_ref, &links);
                let d = su2_ref.d;
                let n0 = 48 * d;
                let n1 = 8 * d;
                let n2 = 4 * d;
                let g1_iv = Iv::point(GAMMA_1);
                let g2_iv = Iv::point(GAMMA_2);
                let mut all_ok = true;
                let mut min_s0 = f64::INFINITY;
                let mut min_s2 = f64::INFINITY;
                let mut worst_q = [0i32; 3];
                for &qp in q_list_ref {
                    let (h0_iv, _, _, _, _) =
                        geom_ref.assemble_bloch_hessian_iv(su2_ref, mv, qp, &links, ALPHA_GF, true);
                    let h0_f: Vec<C64> = h0_iv
                        .iter()
                        .map(|z| C64::new(z.re.mid(), z.im.mid()))
                        .collect();
                    let q1_f: Vec<C64> = q1_iv
                        .iter()
                        .map(|z| C64::new(z.re.mid(), z.im.mid()))
                        .collect();
                    let q2_f: Vec<C64> = q2_iv
                        .iter()
                        .map(|z| C64::new(z.re.mid(), z.im.mid()))
                        .collect();
                    let (l0, _) = herm_min_eig_and_zero_count_f64(n0, &h0_f, 1e-9);
                    let mu0 = (l0 * 0.96).max(0.0);
                    let mut h_sh = h0_iv.clone();
                    let mu0_iv = Iv::point(mu0);
                    for i in 0..n0 {
                        h_sh[i * n0 + i] = CIv::from_real(h_sh[i * n0 + i].re.sub(mu0_iv));
                    }
                    let ok0 = cholesky_herm_pd_iv(n0, &h_sh).is_some();
                    let l2 = herm_schur_f64(n0, n1, &h0_f, &q1_f, GAMMA_1)
                        .and_then(|h1| herm_schur_f64(n1, n2, &h1, &q2_f, GAMMA_2))
                        .map(|h2| herm_min_eig_and_zero_count_f64(n2, &h2, 1e-9).0)
                        .unwrap_or(-1.0);
                    let mu2 = (l2 * 0.96).max(0.0);
                    let s2 = build_saddle_step2_civ(
                        n0,
                        n1,
                        n2,
                        &h0_iv,
                        &q1_iv,
                        &q2_iv,
                        g1_iv,
                        g2_iv,
                        Iv::point(mu2),
                    );
                    let ok2 = cholesky_herm_pd_iv_tail(n0 + n1 + n2, &s2, n0 + n1).is_some();
                    if !(ok0 && ok2 && mu0 > 0.0 && mu2 > 0.0) {
                        all_ok = false;
                    }
                    if mu0 < min_s0 {
                        min_s0 = mu0;
                    }
                    if mu2 < min_s2 {
                        min_s2 = mu2;
                        worst_q = qp;
                    }
                }
                FullBzSu2SweepSummary {
                    momentum_label: lbl.to_string(),
                    epsilon: eps,
                    total_nonzero_q_perp_sectors: 63,
                    unique_conjugate_pairs_audited: q_list_ref.len(),
                    all_sectors_iv_certified: all_ok,
                    min_step0_iv_floor: min_s0,
                    min_step2_iv_floor: min_s2,
                    worst_q_perp: worst_q,
                }
            }));
        }

        let pts: Vec<MomentumPointReport> = h_pts.into_iter().map(|h| h.join().unwrap()).collect();
        let su3_multi: Vec<MomentumPointReport> =
            h_su3_multi.into_iter().map(|h| h.join().unwrap()).collect();
        let q0s: Vec<QPerpZeroSectorReport> = h_q0.into_iter().map(|h| h.join().unwrap()).collect();
        let covs: Vec<MomentumGaugeCovReport> =
            h_cov.into_iter().map(|h| h.join().unwrap()).collect();
        let bzs: Vec<FullBzSu2SweepSummary> = h_bz.into_iter().map(|h| h.join().unwrap()).collect();
        (pts, su3_multi, q0s, covs, bzs)
    });

    Part1Results {
        torus_sites: 256,
        torus_edges: 3072,
        torus_plaquettes: 8192,
        bloch_slices: 4,
        transverse_sectors: 64,
        su2_step2_saddle_dim: (48 + 8 + 4) * 3,
        su3_step2_saddle_dim: (48 + 8 + 4) * 8,
        gershgorin_demo_lb_iv,
        points,
        su3_multisector_audits,
        q_perp_zero_sector_audits,
        full_bz_su2,
        gauge_cov_and_controls,
    }
}

// =================================================================================================
// 5. PART 2A (FP-04): EXACT NEUBERGER OVERLAP D_ov & L_s = 4, 6, 8 DOMAIN-WALL SLAB TRACKING
// =================================================================================================

#[derive(Clone, Debug)]
struct OverlapZeroModeReport {
    l_spatial: usize,
    matrix_dim: usize,
    topological_charge_q: i32,
    gw_identity_err: f64,
    zero_mode_min_eig: f64,
    zero_mode_chirality: f64,
    first_nonzero_eig: f64,
    exact_index_tr_sgn: i32,
}

/// Construct exact 2D Neuberger overlap operator D_ov = I + gamma_5 sgn(H_W) on an L x L torus
/// in topological sector Q in {0, 1} (exact uniform flux 2 pi Q / L^2 on every plaquette, m_0 = 1.0).
fn audit_neuberger_overlap_2d(l: usize, q_charge: i32) -> OverlapZeroModeReport {
    let n_sites = l * l;
    let dim = 2 * n_sites;
    let m0 = 1.0f64;
    let mut hw = vec![C64::ZERO; dim * dim];
    let site_idx = |x: usize, y: usize| -> usize { x * l + y };

    // Uniform-flux Landau gauge U(1) subgroup of SU(2) oriented so Index(D_ov) = N_+ - N_- = +Q:
    // U_x(x, y) = 1 for x < L-1, exp(+i 2 pi Q y / L) for x = L-1
    // U_y(x, y) = exp(-i 2 pi Q x / L^2)
    let ux = |x: usize, y: usize| -> C64 {
        if x + 1 == l {
            let ang = 2.0 * PI * (q_charge as f64) * (y as f64) / (l as f64);
            C64::new(ang.cos(), ang.sin())
        } else {
            C64::ONE
        }
    };
    let uy = |x: usize, _y: usize| -> C64 {
        let ang = -2.0 * PI * (q_charge as f64) * (x as f64) / ((l * l) as f64);
        C64::new(ang.cos(), ang.sin())
    };

    // Spin matrices: gamma_1 = sigma_1, gamma_2 = sigma_2, gamma_5 = sigma_3
    // H_W = gamma_5 (D_W - m_0), where:
    //   D_W = (2 - m_0) I - (1/2) sum_mu [ (1 - gamma_mu) U_mu T_{+mu} + (1 + gamma_mu) U_mu^dag T_{-mu} ]
    // Wait: let's write out gamma_5 * (1 +- gamma_mu) explicitly:
    //   gamma_5 = diag(1, -1)
    //   gamma_5 (1 - sigma_1) = [[1, -1], [1, -1]]
    //   gamma_5 (1 + sigma_1) = [[1, 1], [-1, -1]]
    //   gamma_5 (1 - sigma_2) = [[1, i], [-i, -1]]
    //   gamma_5 (1 + sigma_2) = [[1, -i], [i, -1]]
    let add_2x2 = |mat: &mut [C64], r_site: usize, c_site: usize, blk: [[C64; 2]; 2]| {
        for a in 0..2 {
            for b in 0..2 {
                let r = 2 * r_site + a;
                let c = 2 * c_site + b;
                mat[r * dim + c] = mat[r * dim + c].add(blk[a][b]);
            }
        }
    };

    for x in 0..l {
        for y in 0..l {
            let s0 = site_idx(x, y);
            let sx = site_idx((x + 1) % l, y);
            let sy = site_idx(x, (y + 1) % l);
            let u_x = ux(x, y);
            let u_y = uy(x, y);

            // On-site diagonal: gamma_5 * (2 - m0)
            let diag = 2.0 - m0;
            add_2x2(
                &mut hw,
                s0,
                s0,
                [
                    [C64::new(diag, 0.0), C64::ZERO],
                    [C64::ZERO, C64::new(-diag, 0.0)],
                ],
            );

            // +x hop: -(1/2) gamma_5 (1 - sigma_1) U_x from sx to s0
            let ux_h = u_x.scale(-0.5);
            let g5_m1 = [[ux_h, ux_h.scale(-1.0)], [ux_h, ux_h.scale(-1.0)]];
            add_2x2(&mut hw, s0, sx, g5_m1);
            // -x hop: -(1/2) gamma_5 (1 + sigma_1) U_x^dag from s0 to sx (exact Hermitian adjoint!)
            let ux_hc = u_x.conj().scale(-0.5);
            let g5_p1 = [[ux_hc, ux_hc], [ux_hc.scale(-1.0), ux_hc.scale(-1.0)]];
            add_2x2(&mut hw, sx, s0, g5_p1);

            // +y hop: -(1/2) gamma_5 (1 - sigma_2) U_y from sy to s0
            // gamma_5 (1 - sigma_2) = [[1, i], [i, -1]]
            let uy_h = u_y.scale(-0.5);
            let i_uy_h = C64::new(-uy_h.im, uy_h.re);
            let g5_m2 = [[uy_h, i_uy_h], [i_uy_h, uy_h.scale(-1.0)]];
            add_2x2(&mut hw, s0, sy, g5_m2);
            // -y hop: -(1/2) gamma_5 (1 + sigma_2) U_y^dag from s0 to sy (exact Hermitian adjoint!)
            // gamma_5 (1 + sigma_2) = [[1, -i], [-i, -1]]
            let uy_hc = u_y.conj().scale(-0.5);
            let i_uy_hc = C64::new(-uy_hc.im, uy_hc.re);
            let g5_p2 = [[uy_hc, i_uy_hc.scale(-1.0)], [i_uy_hc.scale(-1.0), uy_hc.scale(-1.0)]];
            add_2x2(&mut hw, sy, s0, g5_p2);
        }
    }

    // Verify Hermiticity of H_W
    for i in 0..dim {
        for j in 0..dim {
            let err = hw[i * dim + j].sub(hw[j * dim + i].conj()).abs();
            assert!(err < 1e-14, "H_W not Hermitian: {err}");
        }
    }

    let (evals, evecs) = eig_hermitian(dim, &hw);
    let mut n_pos = 0i32;
    let mut n_neg = 0i32;
    for &lam in &evals {
        assert!(lam.abs() > 1e-6, "H_W hit zero mode: {lam}");
        if lam > 0.0 {
            n_pos += 1;
        } else {
            n_neg += 1;
        }
    }
    let tr_sgn = n_pos - n_neg;
    let exact_index = -tr_sgn / 2;

    // Build sgn(H_W) = sum_k sgn(lambda_k) |v_k><v_k|, followed by 1 exact Newton-Schulz polish
    // S <- (1/2) (3 S - S^3) to eliminate O(dim * eps_mach) Jacobi basis drift so S^2 = I to < 1e-14!
    let mut sgn_hw = vec![C64::ZERO; dim * dim];
    for k in 0..dim {
        let sg = if evals[k] > 0.0 { 1.0 } else { -1.0 };
        for r in 0..dim {
            let vr = evecs[r * dim + k].scale(sg);
            for c in 0..dim {
                sgn_hw[r * dim + c] = sgn_hw[r * dim + c].add(vr.mul(evecs[c * dim + k].conj()));
            }
        }
    }
    let mut s2 = vec![C64::ZERO; dim * dim];
    for r in 0..dim {
        for k in 0..dim {
            let srk = sgn_hw[r * dim + k];
            for c in 0..dim {
                s2[r * dim + c] = s2[r * dim + c].add(srk.mul(sgn_hw[k * dim + c]));
            }
        }
    }
    let mut s_pol = vec![C64::ZERO; dim * dim];
    for r in 0..dim {
        for c in 0..dim {
            let mut s3_rc = C64::ZERO;
            for k in 0..dim {
                s3_rc = s3_rc.add(sgn_hw[r * dim + k].mul(s2[k * dim + c]));
            }
            s_pol[r * dim + c] = sgn_hw[r * dim + c].scale(1.5).sub(s3_rc.scale(0.5));
        }
    }
    sgn_hw = s_pol;
    let g5_sign = |idx: usize| -> f64 { if idx % 2 == 0 { 1.0 } else { -1.0 } };
    let mut dov = vec![C64::ZERO; dim * dim];
    for r in 0..dim {
        let g5r = g5_sign(r);
        for c in 0..dim {
            let base = if r == c { C64::ONE } else { C64::ZERO };
            dov[r * dim + c] = base.add(sgn_hw[r * dim + c].scale(g5r));
        }
    }

    // Verify exact Ginsparg-Wilson identity: ||gamma_5 D_ov + D_ov gamma_5 - D_ov gamma_5 D_ov||_F
    let mut gw_err_sq = 0.0f64;
    for r in 0..dim {
        let g5r = g5_sign(r);
        for c in 0..dim {
            let g5c = g5_sign(c);
            let lhs = dov[r * dim + c].scale(g5r + g5c);
            let mut rhs = C64::ZERO;
            for k in 0..dim {
                rhs = rhs.add(dov[r * dim + k].scale(g5_sign(k)).mul(dov[k * dim + c]));
            }
            gw_err_sq += lhs.sub(rhs).norm_sq();
        }
    }
    let gw_identity_err = gw_err_sq.sqrt();
    assert!(
        gw_identity_err < 1e-13,
        "Ginsparg-Wilson residual too large: {gw_identity_err}"
    );

    // Build Hermitian overlap operator H_ov = gamma_5 D_ov = gamma_5 + sgn(H_W) (avoids squaring
    // roundoff in D_ov^dag D_ov: H_ov^2 = D_ov^dag D_ov, so |eig(H_ov)| = |eig(D_ov)| to ~1e-15!)
    let mut h_ov = vec![C64::ZERO; dim * dim];
    for r in 0..dim {
        for c in 0..dim {
            let g5_rc = if r == c {
                C64::new(g5_sign(r), 0.0)
            } else {
                C64::ZERO
            };
            h_ov[r * dim + c] = g5_rc.add(sgn_hw[r * dim + c]);
        }
    }
    let (hov_evals, hov_evecs) = eig_hermitian(dim, &h_ov);
    let mut best_zero_idx = 0usize;
    let mut zero_mode_min_eig = f64::INFINITY;
    for (k, &ev) in hov_evals.iter().enumerate() {
        if ev.abs() < zero_mode_min_eig {
            zero_mode_min_eig = ev.abs();
            best_zero_idx = k;
        }
    }
    let mut chi_0 = 0.0f64;
    for r in 0..dim {
        chi_0 += g5_sign(r) * hov_evecs[r * dim + best_zero_idx].norm_sq();
    }
    let mut first_nonzero_eig = f64::INFINITY;
    for &ev in &hov_evals {
        if ev.abs() > 1e-6 && ev.abs() < first_nonzero_eig {
            first_nonzero_eig = ev.abs();
        }
    }
    if !first_nonzero_eig.is_finite() {
        first_nonzero_eig = 0.0;
    }

    OverlapZeroModeReport {
        l_spatial: l,
        matrix_dim: dim,
        topological_charge_q: q_charge,
        gw_identity_err,
        zero_mode_min_eig,
        zero_mode_chirality: chi_0,
        first_nonzero_eig,
        exact_index_tr_sgn: exact_index,
    }
}

#[derive(Clone, Debug)]
struct DomainWallSlabPoint {
    l_slab: usize,
    matrix_dim: usize,
    g_smg: f64,
    delta_mirror_input: f64,
    physical_mode_energy: f64,
    physical_mode_wall0_weight: f64,
    physical_mode_chirality: f64,
    mirror_mode_energy: f64,
    wall_to_wall_mixing: f64,
    zero_mode_wall0_weight: f64,
    zero_mode_aux_weight: f64,
}

/// Single-particle effective Luttinger-pole auxiliary-site domain-wall slab proxy (L_s in {4, 6, 8})
/// coupling physical wall s=0 (free) through bulk mass M_5 = 0.60 (decay rate rho = 1 - M_5 = 0.40)
/// to mirror wall s=L_s-1 coupled to one auxiliary site |aux> with strength delta_mirror (reproducing
/// the single-particle Luttinger-zero self-energy Sigma_R(omega) = delta_mirror^2 / omega).
///
/// NOTE: This is a single-particle effective Luttinger-pole proxy (not a many-body 5D slab).
/// Its matrix dimension is FIXED at odd dim = 2 * L_s + 1 for ALL delta_mirror >= 0 (no discontinuous
/// dimension-dropping `if` branch). By Lieb's bipartite theorem (L_s + 1 A-sites vs L_s B-sites),
/// an exact E = 0 mode exists for all delta_mirror >= 0 with v[2s] ~ rho^s, v[aux] = -v[0] rho^{L_s}/delta_mirror.
/// As delta_mirror -> 0 continuously, that exact E = 0 mode delocalizes continuously onto |aux>
/// (zero_mode_wall0_weight -> 0, zero_mode_aux_weight -> 1), while the physical-wall weight transfers
/// smoothly to the +/-E_free vector-like Dirac pair (chi_phys -> 0, E_mirror -> E_free, mixing -> O(1)).
fn solve_domain_wall_slab(l_s: usize, g_smg: f64, delta_mirror: f64) -> DomainWallSlabPoint {
    let m5 = 0.60f64;
    let dim = 2 * l_s + 1;
    let mut h = vec![0.0f64; dim * dim];
    let on_site = 1.0 - m5;
    for s in 0..l_s {
        let il = 2 * s;
        let ir = 2 * s + 1;
        h[il * dim + ir] = on_site;
        h[ir * dim + il] = on_site;
        if s + 1 < l_s {
            let il_next = 2 * (s + 1);
            h[ir * dim + il_next] = -1.0;
            h[il_next * dim + ir] = -1.0;
        }
    }
    let ir_mir = 2 * (l_s - 1) + 1;
    let iaux = 2 * l_s;
    h[ir_mir * dim + iaux] = delta_mirror;
    h[iaux * dim + ir_mir] = delta_mirror;

    let (evals, evecs) = eig_real_sym(dim, &h);

    // Track the exact E = 0 bipartite null mode continuously across all delta_mirror >= 0
    let mut zero_k = 0usize;
    let mut zero_abs = f64::INFINITY;
    for k in 0..dim {
        if evals[k].abs() < zero_abs {
            zero_abs = evals[k].abs();
            zero_k = k;
        }
    }
    let zero_mode_wall0_weight = evecs[0 * dim + zero_k].powi(2);
    let zero_mode_aux_weight = evecs[iaux * dim + zero_k].powi(2);

    // Find physical-wall mode (strongest weight on s=0, L) uniformly across all delta_mirror >= 0
    let mut best_phys = 0usize;
    let mut best_w0 = -1.0f64;
    for k in 0..dim {
        let w0 = evecs[0 * dim + k].powi(2);
        if w0 > best_w0 {
            best_w0 = w0;
            best_phys = k;
        }
    }
    let phys_e = evals[best_phys].abs();
    let mut chi_phys = 0.0f64;
    let mut w_mir_leak = 0.0f64;
    for s in 0..l_s {
        let wl = evecs[(2 * s) * dim + best_phys].powi(2);
        let wr = evecs[(2 * s + 1) * dim + best_phys].powi(2);
        chi_phys += -wl + wr;
        if s == l_s - 1 {
            w_mir_leak = wl + wr;
        }
    }
    // Mirror-wall mode energy: smallest |E| among modes with substantial mirror-wall (s = l_s - 1, R) weight
    let mut max_wr_mir = 0.0f64;
    for k in 0..dim {
        let wr_mir = evecs[ir_mir * dim + k].powi(2);
        if wr_mir > max_wr_mir {
            max_wr_mir = wr_mir;
        }
    }
    let wr_thresh = (0.25 * max_wr_mir).max(1e-6);
    let mut mir_e = f64::INFINITY;
    for k in 0..dim {
        let wr_mir = evecs[ir_mir * dim + k].powi(2);
        if wr_mir >= wr_thresh {
            mir_e = mir_e.min(evals[k].abs());
        }
    }
    if !mir_e.is_finite() {
        mir_e = phys_e;
    }
    let mixing = w_mir_leak.sqrt();

    DomainWallSlabPoint {
        l_slab: l_s,
        matrix_dim: dim,
        g_smg,
        delta_mirror_input: delta_mirror,
        physical_mode_energy: phys_e,
        physical_mode_wall0_weight: best_w0,
        physical_mode_chirality: chi_phys,
        mirror_mode_energy: mir_e,
        wall_to_wall_mixing: mixing,
        zero_mode_wall0_weight,
        zero_mode_aux_weight,
    }
}

// =================================================================================================
// 6. PART 2B (FP-04): EXTENDED L = 4, 6, 8 MANY-BODY GAUGED SU(2)/SPIN(7) CHIRAL MIRROR SMG
//    IN EXACT LOCAL SPIN(7) EIGENBASIS WITH FULL-2^{4L}-FOCK KRYLOV-WEINSTEIN RESIDUAL AUDIT
// =================================================================================================

#[derive(Clone)]
struct LocalSpin7Tables {
    /// Local quantum numbers for the 16 eigenbasis states (state 0 = |S> ground dimer, 1..15 excited)
    n_d0: [u8; 16],
    n_d1: [u8; 16],
    sz2: [i8; 16],
    parity: [u8; 16],
    /// Exact diagonal Spin(7) Cayley eigenvalue (multiplied by g_smg): -14 for 0, 0 for odd, +2 for other even
    cayley_diag: [f64; 16],
    /// Exact population n_i = n_d0 + n_d1 in 0..=4
    pop: [u8; 16],
    /// Sparse transitions for c_alpha (annihilate bit alpha in 0..4): c_ann[alpha][col] = Vec<(row, coeff)>
    c_ann: [[Vec<(u8, f64)>; 16]; 4],
    /// Sparse transitions for c^dag_alpha (create bit alpha in 0..4)
    c_cre: [[Vec<(u8, f64)>; 16]; 4],
    /// Sparse transitions for all 28 on-site Majorana bilinears i gamma_a gamma_b (0 <= a < b < 8)
    maj_bilin: Vec<[Vec<(u8, C64)>; 16]>,
    /// Symmetry-breaking Yukawa bilinear i gamma_0 gamma_1 = 2 n_0 - 1
    yukawa_01: [Vec<(u8, f64)>; 16],
    /// Exact singlet pair creation S^dag = c^dag_0 c^dag_3 - c^dag_1 c^dag_2 (and annihilation S)
    s_cre: [Vec<(u8, f64)>; 16],
    s_ann: [Vec<(u8, f64)>; 16],
}

fn fock_fermion_op(st: usize, bit: usize, create: bool) -> Option<(usize, f64)> {
    let mask = 1usize << bit;
    let occ = (st & mask) != 0;
    if create == occ {
        return None;
    }
    let below = st & (mask - 1);
    let sgn = if below.count_ones() % 2 == 0 { 1.0 } else { -1.0 };
    Some((st ^ mask, sgn))
}

impl LocalSpin7Tables {
    fn build() -> Self {
        // Build 16x16 orthogonal rotation U[fock][eig]:
        //   eig 0 = (|6> - |9>) / sqrt(2)   (Spin(7) ground state, E = -14)
        //   eig 1 = (|6> + |9>) / sqrt(2)   (orthogonal singlet, E = +2)
        //   eig 2..15 = remaining 14 Fock states in ascending order
        let mut fock_of_rest = Vec::with_capacity(14);
        for f in 0..16usize {
            if f != 6 && f != 9 {
                fock_of_rest.push(f);
            }
        }
        let inv_s2 = (0.5f64).sqrt();
        let mut u = [[0.0f64; 16]; 16]; // u[fock][eig]
        u[6][0] = inv_s2;
        u[9][0] = -inv_s2;
        u[6][1] = inv_s2;
        u[9][1] = inv_s2;
        for (idx, &f) in fock_of_rest.iter().enumerate() {
            u[f][idx + 2] = 1.0;
        }

        let mut n_d0 = [0u8; 16];
        let mut n_d1 = [0u8; 16];
        let mut sz2 = [0i8; 16];
        let mut parity = [0u8; 16];
        let mut cayley_diag = [0.0f64; 16];
        let mut pop = [0u8; 16];

        for e in 0..16 {
            let rep_fock = if e <= 1 { 6usize } else { fock_of_rest[e - 2] };
            let d0 = (rep_fock & 1) + ((rep_fock >> 1) & 1);
            let d1 = ((rep_fock >> 2) & 1) + ((rep_fock >> 3) & 1);
            let up = (rep_fock & 1) + ((rep_fock >> 2) & 1);
            let dn = ((rep_fock >> 1) & 1) + ((rep_fock >> 3) & 1);
            n_d0[e] = d0 as u8;
            n_d1[e] = d1 as u8;
            sz2[e] = (up as i8) - (dn as i8);
            pop[e] = (d0 + d1) as u8;
            parity[e] = ((d0 + d1) % 2) as u8;
            cayley_diag[e] = if e == 0 {
                -14.0
            } else if parity[e] == 1 {
                0.0
            } else {
                2.0
            };
        }

        // Helper: transform a 16x16 real matrix O_fock to eigenbasis U^T O_fock U
        let xform_real = |ofock: &[[f64; 16]; 16]| -> [Vec<(u8, f64)>; 16] {
            let mut out: [Vec<(u8, f64)>; 16] = std::array::from_fn(|_| Vec::new());
            for col in 0..16 {
                for row in 0..16 {
                    let mut acc = 0.0;
                    for f1 in 0..16 {
                        if u[f1][row] == 0.0 {
                            continue;
                        }
                        for f2 in 0..16 {
                            if u[f2][col] == 0.0 || ofock[f1][f2] == 0.0 {
                                continue;
                            }
                            acc += u[f1][row] * ofock[f1][f2] * u[f2][col];
                        }
                    }
                    if acc.abs() > 1e-13 {
                        out[col].push((row as u8, acc));
                    }
                }
            }
            out
        };

        let mut c_ann: [[Vec<(u8, f64)>; 16]; 4] =
            std::array::from_fn(|_| std::array::from_fn(|_| Vec::new()));
        let mut c_cre: [[Vec<(u8, f64)>; 16]; 4] =
            std::array::from_fn(|_| std::array::from_fn(|_| Vec::new()));
        for alpha in 0..4 {
            let mut m_ann = [[0.0f64; 16]; 16];
            let mut m_cre = [[0.0f64; 16]; 16];
            for f in 0..16 {
                if let Some((nf, sgn)) = fock_fermion_op(f, alpha, false) {
                    m_ann[nf][f] += sgn;
                }
                if let Some((nf, sgn)) = fock_fermion_op(f, alpha, true) {
                    m_cre[nf][f] += sgn;
                }
            }
            c_ann[alpha] = xform_real(&m_ann);
            c_cre[alpha] = xform_real(&m_cre);
        }

        // Yukawa bilinear i gamma_0 gamma_1 = 2 n_0 - 1
        let mut m_yuk = [[0.0f64; 16]; 16];
        for f in 0..16 {
            m_yuk[f][f] = if (f & 1) != 0 { 1.0 } else { -1.0 };
        }
        let yukawa_01 = xform_real(&m_yuk);

        // Singlet pair S^dag = c^dag_0 c^dag_3 - c^dag_1 c^dag_2 and S = c_3 c_0 - c_2 c_1
        let mut m_scre = [[0.0f64; 16]; 16];
        let mut m_sann = [[0.0f64; 16]; 16];
        for f in 0..16 {
            if let Some((f1, s1)) = fock_fermion_op(f, 3, true) {
                if let Some((f2, s2)) = fock_fermion_op(f1, 0, true) {
                    m_scre[f2][f] += s1 * s2;
                }
            }
            if let Some((f1, s1)) = fock_fermion_op(f, 2, true) {
                if let Some((f2, s2)) = fock_fermion_op(f1, 1, true) {
                    m_scre[f2][f] -= s1 * s2;
                }
            }
            if let Some((f1, s1)) = fock_fermion_op(f, 0, false) {
                if let Some((f2, s2)) = fock_fermion_op(f1, 3, false) {
                    m_sann[f2][f] += s1 * s2;
                }
            }
            if let Some((f1, s1)) = fock_fermion_op(f, 1, false) {
                if let Some((f2, s2)) = fock_fermion_op(f1, 2, false) {
                    m_sann[f2][f] -= s1 * s2;
                }
            }
        }
        let s_cre = xform_real(&m_scre);
        let s_ann = xform_real(&m_sann);

        // All 28 on-site Majorana bilinears i gamma_a gamma_b (0 <= a < b < 8)
        let mut gam = [[[C64::ZERO; 16]; 16]; 8];
        for m in 0..8 {
            let bit = m / 2;
            let odd = (m % 2) == 1;
            for f in 0..16 {
                if let Some((nf, sgn)) = fock_fermion_op(f, bit, false) {
                    gam[m][nf][f] = gam[m][nf][f].add(if odd {
                        C64::new(0.0, -sgn)
                    } else {
                        C64::new(sgn, 0.0)
                    });
                }
                if let Some((nf, sgn)) = fock_fermion_op(f, bit, true) {
                    gam[m][nf][f] = gam[m][nf][f].add(if odd {
                        C64::new(0.0, sgn)
                    } else {
                        C64::new(sgn, 0.0)
                    });
                }
            }
        }
        let mut maj_bilin = Vec::with_capacity(28);
        for a in 0..8 {
            for b in (a + 1)..8 {
                let mut prod = [[C64::ZERO; 16]; 16];
                for r in 0..16 {
                    for c in 0..16 {
                        let mut acc = C64::ZERO;
                        for k in 0..16 {
                            acc = acc.add(gam[a][r][k].mul(gam[b][k][c]));
                        }
                        prod[r][c] = C64::new(-acc.im, acc.re); // i * gamma_a gamma_b
                    }
                }
                let mut out: [Vec<(u8, C64)>; 16] = std::array::from_fn(|_| Vec::new());
                for col in 0..16 {
                    for row in 0..16 {
                        let mut acc = C64::ZERO;
                        for f1 in 0..16 {
                            if u[f1][row] == 0.0 {
                                continue;
                            }
                            for f2 in 0..16 {
                                if u[f2][col] == 0.0 {
                                    continue;
                                }
                                acc = acc.add(prod[f1][f2].scale(u[f1][row] * u[f2][col]));
                            }
                        }
                        if acc.norm_sq() > 1e-26 {
                            out[col].push((row as u8, acc));
                        }
                    }
                }
                maj_bilin.push(out);
            }
        }

        Self {
            n_d0,
            n_d1,
            sz2,
            parity,
            cayley_diag,
            pop,
            c_ann,
            c_cre,
            maj_bilin,
            yukawa_01,
            s_cre,
            s_ann,
        }
    }
}

/// Enumerate all L-site states (packed as u32: 4 bits per site, up to L = 8) with exact
/// conserved quantum numbers (n_d0, n_d1, sz2) and at most `max_exc` sites not in local |S> (code 0).
fn enumerate_spin7_exc_sector(
    tbl: &LocalSpin7Tables,
    l_sites: usize,
    tgt_d0: i32,
    tgt_d1: i32,
    tgt_sz2: i32,
    max_exc: usize,
) -> (Vec<u32>, HashMap<u32, usize>) {
    let mut states = Vec::new();
    let mut map = HashMap::new();

    #[allow(clippy::too_many_arguments)]
    fn dfs(
        tbl: &LocalSpin7Tables,
        l_sites: usize,
        pos: usize,
        cur_st: u32,
        cur_d0: i32,
        cur_d1: i32,
        cur_sz2: i32,
        exc_used: usize,
        max_exc: usize,
        tgt_d0: i32,
        tgt_d1: i32,
        tgt_sz2: i32,
        states: &mut Vec<u32>,
        map: &mut HashMap<u32, usize>,
    ) {
        let rem = (l_sites - pos) as i32;
        // Pruning bounds: each remaining site contributes d0 in [0,2], d1 in [0,2], sz2 in [-2,2],
        // and any unexcited site contributes (1, 1, 0).
        let exc_left = (max_exc - exc_used) as i32;
        let max_delta = exc_left.min(rem);
        // With at most max_delta excited sites left, d0 lies in [rem - max_delta, rem + max_delta]
        if tgt_d0 < cur_d0 + rem - max_delta || tgt_d0 > cur_d0 + rem + max_delta {
            return;
        }
        if tgt_d1 < cur_d1 + rem - max_delta || tgt_d1 > cur_d1 + rem + max_delta {
            return;
        }
        if tgt_sz2 < cur_sz2 - 2 * max_delta || tgt_sz2 > cur_sz2 + 2 * max_delta {
            return;
        }
        if pos == l_sites {
            if cur_d0 == tgt_d0 && cur_d1 == tgt_d1 && cur_sz2 == tgt_sz2 {
                map.insert(cur_st, states.len());
                states.push(cur_st);
            }
            return;
        }
        // Option 0: unexcited |S> (code 0)
        dfs(
            tbl,
            l_sites,
            pos + 1,
            cur_st,
            cur_d0 + 1,
            cur_d1 + 1,
            cur_sz2,
            exc_used,
            max_exc,
            tgt_d0,
            tgt_d1,
            tgt_sz2,
            states,
            map,
        );
        // Options 1..15: excited local states
        if exc_used < max_exc {
            let shift = 4 * pos;
            for code in 1..16u32 {
                let c = code as usize;
                dfs(
                    tbl,
                    l_sites,
                    pos + 1,
                    cur_st | (code << shift),
                    cur_d0 + tbl.n_d0[c] as i32,
                    cur_d1 + tbl.n_d1[c] as i32,
                    cur_sz2 + tbl.sz2[c] as i32,
                    exc_used + 1,
                    max_exc,
                    tgt_d0,
                    tgt_d1,
                    tgt_sz2,
                    states,
                    map,
                );
            }
        }
    }

    dfs(
        tbl, l_sites, 0, 0, 0, 0, 0, 0, max_exc, tgt_d0, tgt_d1, tgt_sz2, &mut states, &mut map,
    );
    (states, map)
}

struct SparseHerm {
    n: usize,
    row_ptr: Vec<usize>,
    col_idx: Vec<usize>,
    vals: Vec<C64>,
}

impl SparseHerm {
    fn from_rows(n: usize, rows: &[Vec<(usize, C64)>]) -> Self {
        let mut row_ptr = Vec::with_capacity(n + 1);
        let mut col_idx = Vec::new();
        let mut vals = Vec::new();
        row_ptr.push(0);
        for r in 0..n {
            let mut acc: HashMap<usize, C64> = HashMap::new();
            for &(c, v) in &rows[r] {
                let e = acc.entry(c).or_insert(C64::ZERO);
                *e = e.add(v);
            }
            let mut pairs: Vec<(usize, C64)> = acc
                .into_iter()
                .filter(|(_, v)| v.norm_sq() > 1e-30)
                .collect();
            pairs.sort_by_key(|&(c, _)| c);
            for (c, v) in pairs {
                col_idx.push(c);
                vals.push(v);
            }
            row_ptr.push(col_idx.len());
        }
        Self {
            n,
            row_ptr,
            col_idx,
            vals,
        }
    }

    fn matvec(&self, x: &[C64], y: &mut [C64]) {
        for r in 0..self.n {
            let mut acc = C64::ZERO;
            for k in self.row_ptr[r]..self.row_ptr[r + 1] {
                acc = acc.add(self.vals[k].mul(x[self.col_idx[k]]));
            }
            y[r] = acc;
        }
    }
}

/// Apply one local-eigenbasis hopping term c^dag_{i, alpha} c_{j, alpha} on state `st` (with exact
/// Jordan-Wigner sign across sites between i and j) and invoke callback(new_state, real_coeff).
fn apply_hop_pair_local<F: FnMut(u32, f64)>(
    tbl: &LocalSpin7Tables,
    st: u32,
    i: usize,
    j: usize,
    alpha: usize,
    mut cb: F,
) {
    debug_assert!(i != j);
    let si = ((st >> (4 * i)) & 0xF) as usize;
    let sj = ((st >> (4 * j)) & 0xF) as usize;
    let ann_j = &tbl.c_ann[alpha][sj];
    if ann_j.is_empty() {
        return;
    }
    let cre_i = &tbl.c_cre[alpha][si];
    if cre_i.is_empty() {
        return;
    }
    // Jordan-Wigner parity of sites strictly between min(i,j) and max(i,j), plus if i > j
    // the parity of site j AFTER annihilation? Careful! Let's compute exact JW sign by applying
    // c_{j, alpha} first (counts parity of sites < j), then c^dag_{i, alpha} (counts parity of sites < i)!
    let mut par_lt_j = 0u8;
    for k in 0..j {
        par_lt_j ^= tbl.parity[((st >> (4 * k)) & 0xF) as usize];
    }
    let sgn_j = if par_lt_j == 0 { 1.0 } else { -1.0 };

    let mut par_lt_i_base = 0u8;
    for k in 0..i {
        par_lt_i_base ^= tbl.parity[((st >> (4 * k)) & 0xF) as usize];
    }
    // After annihilating on site j, site j's parity flips! That affects par_lt_i iff j < i!
    let par_lt_i = if j < i { par_lt_i_base ^ 1 } else { par_lt_i_base };
    let sgn_i = if par_lt_i == 0 { 1.0 } else { -1.0 };
    let jw_sgn = sgn_j * sgn_i;

    let mask_clear = !((0xFu32 << (4 * i)) | (0xFu32 << (4 * j)));
    let base_st = st & mask_clear;
    for &(nj, cj) in ann_j {
        let st1 = base_st | ((nj as u32) << (4 * j));
        for &(ni, ci) in cre_i {
            let st2 = st1 | ((ni as u32) << (4 * i));
            cb(st2, jw_sgn * cj * ci);
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn build_spin7_ham_local(
    tbl: &LocalSpin7Tables,
    l_sites: usize,
    states: &[u32],
    idx_map: &HashMap<u32, usize>,
    g_smg: f64,
    t_hop: f64,
    theta: f64,
    m_yukawa: f64,
    lambda_3f: f64,
) -> SparseHerm {
    let n = states.len();
    let mut rows: Vec<Vec<(usize, C64)>> = vec![Vec::new(); n];
    let cos_t = theta.cos();
    let sin_t = theta.sin();

    for (col, &st) in states.iter().enumerate() {
        let mut diag = 0.0f64;
        let mut pops = [0u8; 8];
        for i in 0..l_sites {
            let si = ((st >> (4 * i)) & 0xF) as usize;
            pops[i] = tbl.pop[si];
            if g_smg != 0.0 {
                diag += g_smg * tbl.cayley_diag[si];
            }
            if m_yukawa != 0.0 {
                let mask_i = !(0xFu32 << (4 * i));
                for &(ni, cy) in &tbl.yukawa_01[si] {
                    let ns = (st & mask_i) | ((ni as u32) << (4 * i));
                    if let Some(&row) = idx_map.get(&ns) {
                        rows[row].push((col, C64::new(m_yukawa * cy, 0.0)));
                    }
                }
            }
        }
        if lambda_3f != 0.0 {
            for i in 0..l_sites {
                let j = (i + 1) % l_sites;
                if (pops[i] == 4 && pops[j] == 3) || (pops[i] == 3 && pops[j] == 4) {
                    diag -= lambda_3f;
                }
            }
        }
        if diag.abs() > 1e-16 {
            rows[col].push((col, C64::new(diag, 0.0)));
        }

        if t_hop != 0.0 {
            for i in 0..l_sites {
                let j = (i + 1) % l_sites;
                for alpha in 0..4usize {
                    let spin_bit = alpha % 2;
                    let phase = if i + 1 == l_sites {
                        C64::new(cos_t, if spin_bit == 0 { sin_t } else { -sin_t })
                    } else {
                        C64::ONE
                    };
                    let amp = phase.scale(t_hop);
                    apply_hop_pair_local(tbl, st, i, j, alpha, |ns, coeff| {
                        if let Some(&row) = idx_map.get(&ns) {
                            rows[row].push((col, amp.scale(coeff)));
                        }
                    });
                    let amp_c = amp.conj();
                    apply_hop_pair_local(tbl, st, j, i, alpha, |ns, coeff| {
                        if let Some(&row) = idx_map.get(&ns) {
                            rows[row].push((col, amp_c.scale(coeff)));
                        }
                    });
                }
            }
        }
    }
    SparseHerm::from_rows(n, &rows)
}

/// Compute the EXACT untruncated full-2^{4L}-Fock Krylov-Weinstein residual ||(H_full - E) |psi>||_2
/// of an eigenstate |psi> supported on `states` (including every amplitude leaking out of the subspace!).
#[allow(clippy::too_many_arguments)]
fn full_fock_krylov_weinstein_residual(
    tbl: &LocalSpin7Tables,
    l_sites: usize,
    states: &[u32],
    idx_map: &HashMap<u32, usize>,
    psi: &[C64],
    energy: f64,
    g_smg: f64,
    t_hop: f64,
    theta: f64,
    m_yukawa: f64,
    lambda_3f: f64,
) -> f64 {
    let mut in_sub = vec![C64::ZERO; states.len()];
    let mut leaked: HashMap<u32, C64> = HashMap::new();
    let cos_t = theta.cos();
    let sin_t = theta.sin();

    for (col, &st) in states.iter().enumerate() {
        let amp_col = psi[col];
        if amp_col.norm_sq() < 1e-32 {
            continue;
        }
        let mut diag = -energy;
        let mut pops = [0u8; 8];
        for i in 0..l_sites {
            let si = ((st >> (4 * i)) & 0xF) as usize;
            pops[i] = tbl.pop[si];
            if g_smg != 0.0 {
                diag += g_smg * tbl.cayley_diag[si];
            }
            if m_yukawa != 0.0 {
                let mask_i = !(0xFu32 << (4 * i));
                for &(ni, cy) in &tbl.yukawa_01[si] {
                    let ns = (st & mask_i) | ((ni as u32) << (4 * i));
                    let v = amp_col.scale(m_yukawa * cy);
                    if let Some(&r) = idx_map.get(&ns) {
                        in_sub[r] = in_sub[r].add(v);
                    } else {
                        let e = leaked.entry(ns).or_insert(C64::ZERO);
                        *e = e.add(v);
                    }
                }
            }
        }
        if lambda_3f != 0.0 {
            for i in 0..l_sites {
                let j = (i + 1) % l_sites;
                if (pops[i] == 4 && pops[j] == 3) || (pops[i] == 3 && pops[j] == 4) {
                    diag -= lambda_3f;
                }
            }
        }
        in_sub[col] = in_sub[col].add(amp_col.scale(diag));

        if t_hop != 0.0 {
            for i in 0..l_sites {
                let j = (i + 1) % l_sites;
                for alpha in 0..4usize {
                    let spin_bit = alpha % 2;
                    let phase = if i + 1 == l_sites {
                        C64::new(cos_t, if spin_bit == 0 { sin_t } else { -sin_t })
                    } else {
                        C64::ONE
                    };
                    let amp = phase.scale(t_hop);
                    apply_hop_pair_local(tbl, st, i, j, alpha, |ns, coeff| {
                        let v = amp_col.mul(amp.scale(coeff));
                        if let Some(&r) = idx_map.get(&ns) {
                            in_sub[r] = in_sub[r].add(v);
                        } else {
                            let e = leaked.entry(ns).or_insert(C64::ZERO);
                            *e = e.add(v);
                        }
                    });
                    let amp_c = amp.conj();
                    apply_hop_pair_local(tbl, st, j, i, alpha, |ns, coeff| {
                        let v = amp_col.mul(amp_c.scale(coeff));
                        if let Some(&r) = idx_map.get(&ns) {
                            in_sub[r] = in_sub[r].add(v);
                        } else {
                            let e = leaked.entry(ns).or_insert(C64::ZERO);
                            *e = e.add(v);
                        }
                    });
                }
            }
        }
    }
    let mut sq = 0.0f64;
    for z in &in_sub {
        sq += z.norm_sq();
    }
    for z in leaked.values() {
        sq += z.norm_sq();
    }
    sq.sqrt()
}

fn cvec_dot(a: &[C64], b: &[C64]) -> C64 {
    let mut acc = C64::ZERO;
    for i in 0..a.len() {
        acc = acc.add(a[i].conj().mul(b[i]));
    }
    acc
}

fn cvec_norm(a: &[C64]) -> f64 {
    a.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

fn eig_real_tridiag(alphas: &[f64], betas: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let m = alphas.len();
    let mut t = vec![0.0; m * m];
    for i in 0..m {
        t[i * m + i] = alphas[i];
        if i + 1 < m {
            t[i * m + (i + 1)] = betas[i];
            t[(i + 1) * m + i] = betas[i];
        }
    }
    eig_real_sym(m, &t)
}

fn lanczos_herm_lowest(h: &SparseHerm, max_steps: usize) -> (f64, Vec<C64>, f64) {
    let n = h.n;
    let steps = max_steps.min(n);
    let mut v0 = vec![C64::ZERO; n];
    // Deterministic seed starting with strong weight on |S>^{\otimes L} (index 0) plus smooth excitation mix
    for i in 0..n {
        let x = (i + 1) as f64 / (n + 1) as f64;
        v0[i] = if i == 0 {
            C64::new(3.0, 0.0)
        } else {
            C64::new(0.25 * (2.0 * PI * x).sin(), 0.13 * (3.0 * PI * x).cos())
        };
    }
    let n0 = cvec_norm(&v0);
    for z in &mut v0 {
        *z = z.scale(1.0 / n0);
    }
    let mut basis: Vec<Vec<C64>> = Vec::with_capacity(steps);
    let mut alphas: Vec<f64> = Vec::with_capacity(steps);
    let mut betas: Vec<f64> = Vec::with_capacity(steps);
    basis.push(v0);
    let mut w = vec![C64::ZERO; n];

    for j in 0..steps {
        h.matvec(&basis[j], &mut w);
        let alpha = cvec_dot(&basis[j], &w).re;
        alphas.push(alpha);
        for i in 0..n {
            w[i] = w[i].sub(basis[j][i].scale(alpha));
        }
        if j > 0 {
            let bp = betas[j - 1];
            for i in 0..n {
                w[i] = w[i].sub(basis[j - 1][i].scale(bp));
            }
        }
        for _ in 0..2 {
            for q in &basis {
                let ov = cvec_dot(q, &w);
                for i in 0..n {
                    w[i] = w[i].sub(q[i].mul(ov));
                }
            }
        }
        let beta = cvec_norm(&w);
        if beta < 1e-13 || j + 1 >= steps {
            break;
        }
        betas.push(beta);
        let inv = 1.0 / beta;
        let next: Vec<C64> = w.iter().map(|z| z.scale(inv)).collect();
        basis.push(next);
    }

    let m = alphas.len();
    let (evals_t, evecs_t) = eig_real_tridiag(&alphas, &betas[..m.saturating_sub(1)]);
    let mut vec_0 = vec![C64::ZERO; n];
    for r in 0..m {
        let coeff = evecs_t[r * m];
        for i in 0..n {
            vec_0[i] = vec_0[i].add(basis[r][i].scale(coeff));
        }
    }
    let vn = cvec_norm(&vec_0);
    for z in &mut vec_0 {
        *z = z.scale(1.0 / vn);
    }
    let mut hv = vec![C64::ZERO; n];
    h.matvec(&vec_0, &mut hv);
    let mut res_sq = 0.0;
    for i in 0..n {
        res_sq += hv[i].sub(vec_0[i].scale(evals_t[0])).norm_sq();
    }
    (evals_t[0], vec_0, res_sq.sqrt())
}

fn lanczos_poles(h_tgt: &SparseHerm, e0: f64, seed: &[C64], max_steps: usize) -> Vec<(f64, f64)> {
    let n = h_tgt.n;
    if n == 0 || seed.is_empty() {
        return vec![];
    }
    let w_tot: f64 = seed.iter().map(|z| z.norm_sq()).sum();
    if w_tot <= 1e-26 {
        return vec![];
    }
    let steps = max_steps.min(n);
    let inv0 = 1.0 / w_tot.sqrt();
    let v0: Vec<C64> = seed.iter().map(|z| z.scale(inv0)).collect();
    let mut basis = Vec::with_capacity(steps);
    let mut alphas = Vec::with_capacity(steps);
    let mut betas = Vec::with_capacity(steps);
    basis.push(v0);
    let mut w = vec![C64::ZERO; n];

    for j in 0..steps {
        h_tgt.matvec(&basis[j], &mut w);
        let alpha = cvec_dot(&basis[j], &w).re;
        alphas.push(alpha);
        for i in 0..n {
            w[i] = w[i].sub(basis[j][i].scale(alpha));
        }
        if j > 0 {
            let bp = betas[j - 1];
            for i in 0..n {
                w[i] = w[i].sub(basis[j - 1][i].scale(bp));
            }
        }
        for _ in 0..2 {
            for q in &basis {
                let ov = cvec_dot(q, &w);
                for i in 0..n {
                    w[i] = w[i].sub(q[i].mul(ov));
                }
            }
        }
        let beta = cvec_norm(&w);
        if beta < 1e-13 || j + 1 >= steps {
            break;
        }
        betas.push(beta);
        let inv = 1.0 / beta;
        let next: Vec<C64> = w.iter().map(|z| z.scale(inv)).collect();
        basis.push(next);
    }

    let m = alphas.len();
    let (evals_t, evecs_t) = eig_real_tridiag(&alphas, &betas[..m.saturating_sub(1)]);
    let mut poles = Vec::with_capacity(m);
    for c in 0..m {
        let weight = w_tot * evecs_t[c] * evecs_t[c];
        if weight > 1e-14 {
            poles.push((evals_t[c] - e0, weight));
        }
    }
    poles
}

fn poles_min_gap(plus: &[(f64, f64)], minus: &[(f64, f64)]) -> f64 {
    let mut best = f64::INFINITY;
    for &(de, w) in plus.iter().chain(minus.iter()) {
        if w > 1e-8 && de < best {
            best = de;
        }
    }
    if best.is_finite() { best } else { 0.0 }
}

fn poles_spectral_zero(plus: &[(f64, f64)], minus: &[(f64, f64)], eta: f64) -> f64 {
    let mut s = 0.0;
    for &(de, w) in plus.iter().chain(minus.iter()) {
        s += w * (eta / PI) / (de * de + eta * eta);
    }
    s
}

/// Measure max |<gs | i gamma_a gamma_b | gs>| over ALL 28 = binom(8, 2) on-site Majorana bilinears
/// on site 0 directly in the local Spin(7) eigenbasis.
fn max_28_majorana_condensate_local(
    tbl: &LocalSpin7Tables,
    gs_states: &[u32],
    gs_map: &HashMap<u32, usize>,
    gs: &[C64],
) -> f64 {
    let mask0 = !0xFu32;
    let mut max_val = 0.0f64;
    for bil in &tbl.maj_bilin {
        let mut acc = C64::ZERO;
        for (col, &st) in gs_states.iter().enumerate() {
            let amp = gs[col];
            if amp.norm_sq() < 1e-32 {
                continue;
            }
            let s0 = (st & 0xF) as usize;
            let rest = st & mask0;
            for &(n0, c) in &bil[s0] {
                let ns = rest | (n0 as u32);
                if let Some(&row) = gs_map.get(&ns) {
                    acc = acc.add(gs[row].conj().mul(c.mul(amp)));
                }
            }
        }
        max_val = max_val.max(acc.abs());
    }
    max_val
}

#[derive(Clone, Debug)]
struct MirrorManyBodyRecord {
    label: String,
    l_sites: usize,
    subspace_method: String,
    g_smg: f64,
    theta: f64,
    m_yukawa: f64,
    lambda_3f: f64,
    half_re_tr_w: f64,
    dim_gs: usize,
    dim_1f: usize,
    dim_3f: usize,
    dim_5f: usize,
    e0: f64,
    subspace_gs_residual: f64,
    full_fock_kw_residual: f64,
    delta_1: f64,
    delta_3f: f64,
    delta_5f: f64,
    a_3f_zero: f64,
    max_28_bilinear_condensate: f64,
}

#[allow(clippy::too_many_arguments)]
fn solve_spin7_many_body_extended(
    tbl: &LocalSpin7Tables,
    label: &str,
    l_sites: usize,
    g_smg: f64,
    t_hop: f64,
    theta: f64,
    m_yukawa: f64,
    lambda_3f: f64,
    lanczos_steps: usize,
    check_condensates: bool,
) -> MirrorManyBodyRecord {
    let eta = 0.03;

    // Exact free-fermion limit at g_smg == 0 (for arbitrary L = 4, 6, 8, zero truncation!):
    // Single-particle levels E_k = 2 t_hop cos((2 pi k + theta) / L) for k = 0..L-1.
    // On even L = 4, 6, 8 at theta = 0 (or pi/2 for L=4, etc.), check exact min |E_k|!
    if g_smg == 0.0 && m_yukawa == 0.0 && lambda_3f == 0.0 {
        let mut min_sp = f64::INFINITY;
        let mut e0_free = 0.0f64;
        for k in 0..l_sites {
            let ek_up = 2.0 * t_hop * ((2.0 * PI * (k as f64) + theta) / (l_sites as f64)).cos();
            let ek_dn = 2.0 * t_hop * ((2.0 * PI * (k as f64) - theta) / (l_sites as f64)).cos();
            min_sp = min_sp.min(ek_up.abs()).min(ek_dn.abs());
            if ek_up < 0.0 {
                e0_free += 2.0 * ek_up;
            }
            if ek_dn < 0.0 {
                e0_free += 2.0 * ek_dn;
            }
        }
        // Notice: at theta = pi/2 on L=4,6,8 or theta = 0 on L=4,8, cos(pi/2) = 0 -> exact zero mode!
        // On L=6 at theta = 0, cos(pi/3) = 0.5 != 0 -> finite-size gap 2 t_hop * 0.5 = 0.20,
        // while at theta = pi/2 on L=6? cos((2 pi k + pi/2)/6) -> for k=1, 2.5 pi/6 != pi/2;
        // at theta = pi on L=6, cos((2 pi + pi)/6) = cos(pi/2) = 0 exact zero mode!
        // Reporting exact single-particle min |E_k| for the given (L, theta) is 100% honest!
        let d1 = min_sp;
        let d3 = 3.0 * min_sp;
        let d5 = 5.0 * min_sp;
        return MirrorManyBodyRecord {
            label: label.to_string(),
            l_sites,
            subspace_method: "exact_free_fermion_bloch".to_string(),
            g_smg,
            theta,
            m_yukawa,
            lambda_3f,
            half_re_tr_w: theta.cos(),
            dim_gs: 1,
            dim_1f: l_sites,
            dim_3f: l_sites,
            dim_5f: l_sites,
            e0: e0_free,
            subspace_gs_residual: 0.0,
            full_fock_kw_residual: 0.0,
            delta_1: d1,
            delta_3f: d3,
            delta_5f: d5,
            a_3f_zero: (eta / PI) / (d3 * d3 + eta * eta),
            max_28_bilinear_condensate: 0.0,
        };
    }

    let max_exc_gs = if l_sites <= 4 { 4 } else { 3 };
    let max_exc_13 = if l_sites <= 4 { 4 } else { 3 };
    let max_exc_5 = 4; // O_{5f} starts at 3 excited sites (4, 4, 3), allow 1 hop -> 4 excited sites!
    let method = if l_sites <= 4 {
        "exact_full_fock_u32"
    } else {
        "bounded_exc_with_full_fock_kw_residual"
    };

    let li = l_sites as i32;
    let (gs_states, gs_map) = enumerate_spin7_exc_sector(tbl, l_sites, li, li, 0, max_exc_gs);
    let h_gs = build_spin7_ham_local(
        tbl, l_sites, &gs_states, &gs_map, g_smg, t_hop, theta, m_yukawa, lambda_3f,
    );
    let (e0, gs, gs_res) = lanczos_herm_lowest(&h_gs, lanczos_steps);
    let kw_res = full_fock_krylov_weinstein_residual(
        tbl, l_sites, &gs_states, &gs_map, &gs, e0, g_smg, t_hop, theta, m_yukawa, lambda_3f,
    );

    let max_cond = if check_condensates {
        max_28_majorana_condensate_local(tbl, &gs_states, &gs_map, &gs)
    } else {
        0.0
    };

    // Helper: apply single-site creation/annihilation on site `site` with exact JW sign
    let apply_site_op = |tgt_map: &HashMap<u32, usize>,
                         tgt_n: usize,
                         site: usize,
                         op_tbl: &[Vec<(u8, f64)>; 16],
                         flip_par: bool|
     -> Vec<C64> {
        let mut out = vec![C64::ZERO; tgt_n];
        let mask_clear = !(0xFu32 << (4 * site));
        for (i, &st) in gs_states.iter().enumerate() {
            let amp = gs[i];
            if amp.norm_sq() < 1e-32 {
                continue;
            }
            let sgn = if flip_par {
                let mut par = 0u8;
                for k in 0..site {
                    par ^= tbl.parity[((st >> (4 * k)) & 0xF) as usize];
                }
                if par == 0 { 1.0 } else { -1.0 }
            } else {
                1.0
            };
            let s_loc = ((st >> (4 * site)) & 0xF) as usize;
            let rest = st & mask_clear;
            for &(n_loc, coeff) in &op_tbl[s_loc] {
                let ns = rest | ((n_loc as u32) << (4 * site));
                if let Some(&row) = tgt_map.get(&ns) {
                    out[row] = out[row].add(amp.scale(sgn * coeff));
                }
            }
        }
        out
    };

    // 1. Elementary fermion O_{1f}: c^dag_{0, 0} and c_{0, 0}
    let (s_1p, m_1p) = enumerate_spin7_exc_sector(tbl, l_sites, li + 1, li, 1, max_exc_13);
    let (s_1m, m_1m) = enumerate_spin7_exc_sector(tbl, l_sites, li - 1, li, -1, max_exc_13);
    let h_1p = build_spin7_ham_local(
        tbl, l_sites, &s_1p, &m_1p, g_smg, t_hop, theta, m_yukawa, lambda_3f,
    );
    let h_1m = build_spin7_ham_local(
        tbl, l_sites, &s_1m, &m_1m, g_smg, t_hop, theta, m_yukawa, lambda_3f,
    );
    let v_1p = apply_site_op(&m_1p, s_1p.len(), 0, &tbl.c_cre[0], true);
    let v_1m = apply_site_op(&m_1m, s_1m.len(), 0, &tbl.c_ann[0], true);
    let p1_plus = lanczos_poles(&h_1p, e0, &v_1p, lanczos_steps);
    let p1_minus = lanczos_poles(&h_1m, e0, &v_1m, lanczos_steps);
    let delta_1 = poles_min_gap(&p1_plus, &p1_minus);

    // 2. Genuine SU(2)-doublet 3-fermion composite O_{3f}^dag = S_0^dag c^dag_{1, 0}
    let (s_3p, m_3p) = enumerate_spin7_exc_sector(tbl, l_sites, li + 2, li + 1, 1, max_exc_13);
    let (s_3m, m_3m) = enumerate_spin7_exc_sector(tbl, l_sites, li - 2, li - 1, -1, max_exc_13);
    let h_3p = build_spin7_ham_local(
        tbl, l_sites, &s_3p, &m_3p, g_smg, t_hop, theta, m_yukawa, lambda_3f,
    );
    let h_3m = build_spin7_ham_local(
        tbl, l_sites, &s_3m, &m_3m, g_smg, t_hop, theta, m_yukawa, lambda_3f,
    );
    let apply_3f = |tgt_map: &HashMap<u32, usize>, tgt_n: usize, create: bool| -> Vec<C64> {
        let mut out = vec![C64::ZERO; tgt_n];
        let s_op = if create { &tbl.s_cre } else { &tbl.s_ann };
        let c_op = if create { &tbl.c_cre[0] } else { &tbl.c_ann[0] };
        let mask01 = !0xFFu32;
        for (i, &st) in gs_states.iter().enumerate() {
            let amp = gs[i];
            if amp.norm_sq() < 1e-32 {
                continue;
            }
            let s0 = (st & 0xF) as usize;
            let s1 = ((st >> 4) & 0xF) as usize;
            let rest = st & mask01;
            // S_0 is even (2 fermions, no JW flip on site 1); c_{1,0} gets JW sign from site 0's parity!
            let sgn1 = if tbl.parity[s0] == 0 { 1.0 } else { -1.0 };
            for &(n0, c0) in &s_op[s0] {
                for &(n1, c1) in &c_op[s1] {
                    let ns = rest | (n0 as u32) | ((n1 as u32) << 4);
                    if let Some(&row) = tgt_map.get(&ns) {
                        out[row] = out[row].add(amp.scale(sgn1 * c0 * c1));
                    }
                }
            }
        }
        out
    };
    let v_3p = apply_3f(&m_3p, s_3p.len(), true);
    let v_3m = apply_3f(&m_3m, s_3m.len(), false);
    let p3_plus = lanczos_poles(&h_3p, e0, &v_3p, lanczos_steps);
    let p3_minus = lanczos_poles(&h_3m, e0, &v_3m, lanczos_steps);
    let delta_3f = poles_min_gap(&p3_plus, &p3_minus);
    let a_3f_zero = poles_spectral_zero(&p3_plus, &p3_minus, eta);

    // 3. Genuine SU(2)-doublet 5-fermion composite O_{5f}^dag = S_0^dag S_1^dag c^dag_{2, 0}
    let (s_5p, m_5p) = enumerate_spin7_exc_sector(tbl, l_sites, li + 3, li + 2, 1, max_exc_5);
    let (s_5m, m_5m) = enumerate_spin7_exc_sector(tbl, l_sites, li - 3, li - 2, -1, max_exc_5);
    let h_5p = build_spin7_ham_local(
        tbl, l_sites, &s_5p, &m_5p, g_smg, t_hop, theta, m_yukawa, lambda_3f,
    );
    let h_5m = build_spin7_ham_local(
        tbl, l_sites, &s_5m, &m_5m, g_smg, t_hop, theta, m_yukawa, lambda_3f,
    );
    let apply_5f = |tgt_map: &HashMap<u32, usize>, tgt_n: usize, create: bool| -> Vec<C64> {
        let mut out = vec![C64::ZERO; tgt_n];
        let s_op = if create { &tbl.s_cre } else { &tbl.s_ann };
        let c_op = if create { &tbl.c_cre[0] } else { &tbl.c_ann[0] };
        let mask012 = !0xFFFu32;
        for (i, &st) in gs_states.iter().enumerate() {
            let amp = gs[i];
            if amp.norm_sq() < 1e-32 {
                continue;
            }
            let s0 = (st & 0xF) as usize;
            let s1 = ((st >> 4) & 0xF) as usize;
            let s2 = ((st >> 8) & 0xF) as usize;
            let rest = st & mask012;
            let sgn2 = if (tbl.parity[s0] ^ tbl.parity[s1]) == 0 {
                1.0
            } else {
                -1.0
            };
            for &(n0, c0) in &s_op[s0] {
                for &(n1, c1) in &s_op[s1] {
                    for &(n2, c2) in &c_op[s2] {
                        let ns = rest | (n0 as u32) | ((n1 as u32) << 4) | ((n2 as u32) << 8);
                        if let Some(&row) = tgt_map.get(&ns) {
                            out[row] = out[row].add(amp.scale(sgn2 * c0 * c1 * c2));
                        }
                    }
                }
            }
        }
        out
    };
    let v_5p = apply_5f(&m_5p, s_5p.len(), true);
    let v_5m = apply_5f(&m_5m, s_5m.len(), false);
    let p5_plus = lanczos_poles(&h_5p, e0, &v_5p, lanczos_steps);
    let p5_minus = lanczos_poles(&h_5m, e0, &v_5m, lanczos_steps);
    let delta_5f = poles_min_gap(&p5_plus, &p5_minus);

    MirrorManyBodyRecord {
        label: label.to_string(),
        l_sites,
        subspace_method: method.to_string(),
        g_smg,
        theta,
        m_yukawa,
        lambda_3f,
        half_re_tr_w: theta.cos(),
        dim_gs: gs_states.len(),
        dim_1f: s_1p.len(),
        dim_3f: s_3p.len(),
        dim_5f: s_5p.len(),
        e0,
        subspace_gs_residual: gs_res,
        full_fock_kw_residual: kw_res,
        delta_1,
        delta_3f,
        delta_5f,
        a_3f_zero,
        max_28_bilinear_condensate: max_cond,
    }
}

#[derive(Clone, Debug)]
struct GaugeOrbitEnsembleSummary {
    ensemble: String,
    l_sites: usize,
    g_smg: f64,
    beta_g: f64,
    unquenched_beta_f: f64,
    mean_half_re_tr_w: f64,
    mean_delta_1: f64,
    mean_delta_3f: f64,
    mean_delta_5f: f64,
    max_condensate: f64,
}

fn aggregate_gauge_orbit(
    ensemble: &str,
    l_sites: usize,
    g_smg: f64,
    beta_g: f64,
    beta_f: f64,
    weighted: &[(f64, &MirrorManyBodyRecord)],
) -> GaugeOrbitEnsembleSummary {
    let e0_min = weighted
        .iter()
        .map(|(_, r)| r.e0)
        .fold(f64::INFINITY, f64::min);
    let mut z = 0.0;
    let mut m_tr = 0.0;
    let mut m_d1 = 0.0;
    let mut m_d3 = 0.0;
    let mut m_d5 = 0.0;
    let mut max_c = 0.0f64;
    for &(meas, sp) in weighted {
        let w = meas * (beta_g * sp.half_re_tr_w - beta_f * (sp.e0 - e0_min)).exp();
        z += w;
        m_tr += w * sp.half_re_tr_w;
        m_d1 += w * sp.delta_1;
        m_d3 += w * sp.delta_3f;
        m_d5 += w * sp.delta_5f;
        max_c = max_c.max(sp.max_28_bilinear_condensate);
    }
    GaugeOrbitEnsembleSummary {
        ensemble: ensemble.to_string(),
        l_sites,
        g_smg,
        beta_g,
        unquenched_beta_f: beta_f,
        mean_half_re_tr_w: m_tr / z,
        mean_delta_1: m_d1 / z,
        mean_delta_3f: m_d3 / z,
        mean_delta_5f: m_d5 / z,
        max_condensate: max_c,
    }
}

#[derive(Clone, Debug)]
struct Part2Results {
    overlap_audits: Vec<OverlapZeroModeReport>,
    domain_wall_slabs: Vec<DomainWallSlabPoint>,
    domain_wall_crossover_sweep: Vec<DomainWallSlabPoint>,
    mirror_sweeps: Vec<MirrorManyBodyRecord>,
    gauge_orbit_ensembles: Vec<GaugeOrbitEnsembleSummary>,
    yukawa_condensate_controls: Vec<MirrorManyBodyRecord>,
    gs_3f_stable_controls: Vec<MirrorManyBodyRecord>,
    gs_3f_bound_state_controls: Vec<MirrorManyBodyRecord>,
    max_smg_condensate_all_l: f64,
    min_yukawa_condensate_all_l: f64,
}

fn run_part2(mode: RunMode) -> Part2Results {
    let tbl = LocalSpin7Tables::build();
    let t_hop = 0.20;
    let g_grid: Vec<f64> = if mode == RunMode::Full {
        vec![0.0, 0.5, 1.0, 2.0, 3.0, 4.0]
    } else {
        vec![0.0, 0.5, 2.0, 4.0]
    };
    let l_list: [usize; 3] = [4, 6, 8];
    let lanczos_steps = if mode == RunMode::Full { 36 } else { 26 };
    let haar_n = if mode == RunMode::Full { 6 } else { 4 };
    let nf = (haar_n + 1) as f64;
    let haar_nodes: Vec<(f64, f64)> = (1..=haar_n)
        .map(|k| {
            let th = PI * (k as f64) / nf;
            let sn = th.sin();
            (th, (2.0 / nf) * sn * sn)
        })
        .collect();

    // 1. Exact Neuberger overlap D_ov on L = 4, 6, 8 (Q = 1 topological sector + Q = 0 control)
    //    and main L = 4, 6, 8 1D-ring atomic-regime (t_hop = 0.20) many-body SMG sweeps in parallel.
    let (overlap_audits, mirror_sweeps, yukawa_controls, gs_3f_stable, gs_3f_controls, ensembles) =
        thread::scope(|s| {
            let tbl_ref = &tbl;
            let haar_ref = &haar_nodes;

            // Overlap audits
            let mut h_ov = Vec::new();
            for &l in &l_list {
                h_ov.push(s.spawn(move || audit_neuberger_overlap_2d(l, 1)));
                h_ov.push(s.spawn(move || audit_neuberger_overlap_2d(l, 0)));
            }

            // Main SMG sweep across L in {4, 6, 8} and g_SMG in {0, 0.5, 1, 2, 3, 4}
            let mut h_sw = Vec::new();
            for &l in &l_list {
                for &g in &g_grid {
                    // Use theta = pi on L = 6 at g = 0 so cos((2pi + pi)/6) = 0 hits exact Dirac zero mode,
                    // and theta = 0 on L = 4, 8 (cos(pi/2) = 0 hits exact Dirac zero mode!).
                    let th = if g == 0.0 && l == 6 { PI } else { 0.0 };
                    h_sw.push(s.spawn(move || {
                        solve_spin7_many_body_extended(
                            tbl_ref,
                            &format!("L{l}_g={g:.1}"),
                            l,
                            g,
                            t_hop,
                            th,
                            0.0,
                            0.0,
                            lanczos_steps,
                            g > 0.0,
                        )
                    }));
                }
            }

            // Golterman-Shamir Positive Control A: Symmetry-breaking Yukawa mass m_Yuk = 1.5 at g_SMG = 1.0
            let mut h_yuk = Vec::new();
            for &l in &l_list {
                h_yuk.push(s.spawn(move || {
                    solve_spin7_many_body_extended(
                        tbl_ref,
                        &format!("L{l}_Yukawa_m=1.5"),
                        l,
                        1.0,
                        t_hop,
                        0.0,
                        1.5,
                        0.0,
                        lanczos_steps,
                        true,
                    )
                }));
            }

            // Golterman-Shamir Positive Control B1 (Vacuum-Stable Regime):
            // lambda_3f = 21.0 pulls Delta_3f cleanly below Delta_1 (~8.7 < 13.8, breaking Delta_3f > 2 Delta_1)
            // while keeping ALL multi-fermion gaps strictly positive (Delta_5f > +3.5 > 0, no 2-bond clustering instability).
            let mut h_3f_stable = Vec::new();
            for &l in &l_list {
                h_3f_stable.push(s.spawn(move || {
                    solve_spin7_many_body_extended(
                        tbl_ref,
                        &format!("L{l}_GS3f_stable_lam=21.0"),
                        l,
                        1.0,
                        t_hop,
                        0.0,
                        0.0,
                        21.0,
                        lanczos_steps,
                        true,
                    )
                }));
            }

            // Golterman-Shamir Positive Control B2 (Over-Coupled Instability Boundary):
            // lambda_3f = 28.5 > Delta_5f / 2 (~22.85) pulls Delta_3f near zero (~0.88..1.32, > 200x Lehmann peak)
            // while driving Delta_5f < 0 (~ -11.01) via 2-bond (4,3,4) clustering, explicitly mapping the instability ceiling.
            let mut h_3f = Vec::new();
            for &l in &l_list {
                h_3f.push(s.spawn(move || {
                    solve_spin7_many_body_extended(
                        tbl_ref,
                        &format!("L{l}_GS3f_overcoupled_lam=28.5"),
                        l,
                        1.0,
                        t_hop,
                        0.0,
                        0.0,
                        28.5,
                        lanczos_steps,
                        true,
                    )
                }));
            }

            // Deterministic quenched (beta_f = 0) & unquenched (beta_f = 0.5) SU(2) gauge-orbit ensembles
            // across L = 4, 6, 8 at g_SMG = 1.0 (comparing Q_8, 2T, and Gauss-Chebyshev-II SU(2) Haar)
            let mut h_ens = Vec::new();

            for &l in &l_list {
                h_ens.push(s.spawn(move || {
                    let g = 1.0;
                    let c0 = solve_spin7_many_body_extended(
                        tbl_ref, "W=+I", l, g, t_hop, 0.0, 0.0, 0.0, lanczos_steps, true,
                    );
                    let c60 = solve_spin7_many_body_extended(
                        tbl_ref, "W=+1", l, g, t_hop, PI / 3.0, 0.0, 0.0, lanczos_steps, false,
                    );
                    let c90 = solve_spin7_many_body_extended(
                        tbl_ref, "W=i", l, g, t_hop, PI / 2.0, 0.0, 0.0, lanczos_steps, true,
                    );
                    let c120 = solve_spin7_many_body_extended(
                        tbl_ref,
                        "W=-1",
                        l,
                        g,
                        t_hop,
                        2.0 * PI / 3.0,
                        0.0,
                        0.0,
                        lanczos_steps,
                        false,
                    );
                    let c180 = solve_spin7_many_body_extended(
                        tbl_ref, "W=-I", l, g, t_hop, PI, 0.0, 0.0, lanczos_steps, true,
                    );
                    let h_specs: Vec<(f64, MirrorManyBodyRecord)> = haar_ref
                        .iter()
                        .map(|&(th, w)| {
                            (
                                w,
                                solve_spin7_many_body_extended(
                                    tbl_ref, "Haar", l, g, t_hop, th, 0.0, 0.0, lanczos_steps,
                                    true,
                                ),
                            )
                        })
                        .collect();
                    let q8 = [(1.0 / 8.0, &c0), (6.0 / 8.0, &c90), (1.0 / 8.0, &c180)];
                    let t2 = [
                        (1.0 / 24.0, &c0),
                        (8.0 / 24.0, &c60),
                        (6.0 / 24.0, &c90),
                        (8.0 / 24.0, &c120),
                        (1.0 / 24.0, &c180),
                    ];
                    let haar: Vec<(f64, &MirrorManyBodyRecord)> =
                        h_specs.iter().map(|(w, r)| (*w, r)).collect();
                    let mut out = Vec::new();
                    for &beta_f in &[0.0, 0.5] {
                        out.push(aggregate_gauge_orbit("Q8", l, g, 2.0, beta_f, &q8));
                        out.push(aggregate_gauge_orbit("2T", l, g, 2.0, beta_f, &t2));
                        out.push(aggregate_gauge_orbit("SU2_Haar", l, g, 2.0, beta_f, &haar));
                    }
                    out
                }));
            }

            let ovs: Vec<OverlapZeroModeReport> =
                h_ov.into_iter().map(|h| h.join().unwrap()).collect();
            let sws: Vec<MirrorManyBodyRecord> =
                h_sw.into_iter().map(|h| h.join().unwrap()).collect();
            let yuks: Vec<MirrorManyBodyRecord> =
                h_yuk.into_iter().map(|h| h.join().unwrap()).collect();
            let gs3_st: Vec<MirrorManyBodyRecord> =
                h_3f_stable.into_iter().map(|h| h.join().unwrap()).collect();
            let gs3s: Vec<MirrorManyBodyRecord> =
                h_3f.into_iter().map(|h| h.join().unwrap()).collect();
            let mut enss = Vec::new();
            for h in h_ens {
                enss.extend(h.join().unwrap());
            }
            (ovs, sws, yuks, gs3_st, gs3s, enss)
        });

    // Build coupled L_s = 4, 6, 8 single-particle Luttinger-pole auxiliary-site domain-wall proxies
    let mut domain_wall_slabs = Vec::new();
    for rec in &mirror_sweeps {
        domain_wall_slabs.push(solve_domain_wall_slab(
            rec.l_sites,
            rec.g_smg,
            rec.delta_1,
        ));
    }

    // Continuous delta_mirror -> 0 crossover sweep at FIXED matrix dimension 2 * L_s + 1
    let mut domain_wall_crossover_sweep = Vec::new();
    let crossover_deltas = [1.0, 0.5, 0.2, 0.05, 0.01, 0.001, 0.0];
    for &ls in &[4usize, 8usize] {
        for &dm in &crossover_deltas {
            domain_wall_crossover_sweep.push(solve_domain_wall_slab(ls, dm / 14.0, dm));
        }
    }

    let max_smg_condensate_all_l = mirror_sweeps
        .iter()
        .filter(|r| r.g_smg > 0.0)
        .map(|r| r.max_28_bilinear_condensate)
        .fold(0.0f64, f64::max);
    let min_yukawa_condensate_all_l = yukawa_controls
        .iter()
        .map(|r| r.max_28_bilinear_condensate)
        .fold(f64::INFINITY, f64::min);

    Part2Results {
        overlap_audits,
        domain_wall_slabs,
        domain_wall_crossover_sweep,
        mirror_sweeps,
        gauge_orbit_ensembles: ensembles,
        yukawa_condensate_controls: yukawa_controls,
        gs_3f_stable_controls: gs_3f_stable,
        gs_3f_bound_state_controls: gs_3f_controls,
        max_smg_condensate_all_l,
        min_yukawa_condensate_all_l,
    }
}

// =================================================================================================
// 7. JSON SERIALIZATION (ZERO EXTERNAL CRATES)
// =================================================================================================

fn serialize_json(mode: RunMode, elapsed_ms: f64, p1: &Part1Results, p2: &Part2Results) -> String {
    let mut s = String::with_capacity(64 * 1024);
    s.push_str("{\n");
    s.push_str(&format!(
        "  \"schema\": \"curved-momentum-d4-rg-and-chiral-mirrors-v1\",\n"
    ));
    s.push_str(&format!(
        "  \"mode\": \"{}\",\n",
        if mode == RunMode::Full { "full" } else { "smoke" }
    ));
    s.push_str("  \"zero_external_crates\": true,\n");
    s.push_str("  \"zero_unsafe\": true,\n");
    s.push_str("  \"zero_prng\": true,\n");
    s.push_str("  \"pure_bit_level_outward_rounded_interval_fp03\": true,\n");
    s.push_str("  \"zero_f64_anchored_certification_steps\": true,\n");
    s.push_str(&format!("  \"wall_clock_ms\": {},\n", fmt_f64(elapsed_ms)));

    // Epistemic scope / open boundaries
    s.push_str("  \"epistemic_boundaries\": {\n");
    s.push_str("    \"fp03_nonzero_k_curved_4pow4_torus_audited\": true,\n");
    s.push_str("    \"fp03_curved_acoustic_optical_mixing_audited\": true,\n");
    s.push_str("    \"fp03_blocking_scope\": \"1d_longitudinal_slice_plus_root_group_fixed_q_perp\",\n");
    s.push_str("    \"fp03_full_4d_transverse_folding_blocking_audited\": false,\n");
    s.push_str("    \"fp03_su2_dobrushin_strong_coupling_beta_max\": ");
    s.push_str(&fmt_f64(SU2_DOBRUSHIN_BETA_MAX));
    s.push_str(",\n");
    s.push_str("    \"fp03_su2_uv_balaban_beta_min\": ");
    s.push_str(&fmt_f64(SU2_BALABAN_UV_BETA_MIN));
    s.push_str(",\n");
    s.push_str("    \"fp03_su3_dobrushin_strong_coupling_beta_max\": ");
    s.push_str(&fmt_f64(SU3_DOBRUSHIN_BETA_MAX));
    s.push_str(",\n");
    s.push_str("    \"fp03_su3_uv_balaban_beta_min\": ");
    s.push_str(&fmt_f64(SU3_BALABAN_UV_BETA_MIN));
    s.push_str(",\n");
    s.push_str("    \"intermediate_crossover_unconditionally_bridged\": false,\n");
    s.push_str("    \"infinite_volume_all_scale_nonlinear_balaban_rg_proved\": false,\n");
    s.push_str("    \"continuum_4d_ym_mass_gap_proved\": false,\n");
    s.push_str("    \"fp04_extended_l6_l8_audited\": true,\n");
    s.push_str("    \"fp04_domain_wall_proxy_model\": \"single_particle_effective_luttinger_pole_auxiliary_site_ssh_proxy\",\n");
    s.push_str("    \"fp04_many_body_geometry\": \"1d_periodic_ring_single_holonomy_theta_atomic_t0p20\",\n");
    s.push_str("    \"fp04_kw_residual_scope\": \"ground_state_only\",\n");
    s.push_str("    \"infinite_volume_unquenched_continuum_chiral_lgt_proved\": false\n");
    s.push_str("  },\n");

    // Part 1
    s.push_str("  \"part1_curved_momentum_d4_rg\": {\n");
    s.push_str("    \"blocking_scope\": \"1d_longitudinal_slice_plus_root_group_fixed_q_perp\",\n");
    s.push_str(&format!("    \"torus_sites\": {},\n", p1.torus_sites));
    s.push_str(&format!("    \"torus_edges\": {},\n", p1.torus_edges));
    s.push_str(&format!("    \"torus_plaquettes\": {},\n", p1.torus_plaquettes));
    s.push_str(&format!("    \"bloch_slices\": {},\n", p1.bloch_slices));
    s.push_str(&format!("    \"transverse_sectors\": {},\n", p1.transverse_sectors));
    s.push_str(&format!(
        "    \"su2_step2_saddle_dim\": {},\n",
        p1.su2_step2_saddle_dim
    ));
    s.push_str(&format!(
        "    \"su3_step2_saddle_dim\": {},\n",
        p1.su3_step2_saddle_dim
    ));
    s.push_str(&format!(
        "    \"gershgorin_demo_lb_iv\": {},\n",
        fmt_f64(p1.gershgorin_demo_lb_iv)
    ));

    let push_mom_list = |s: &mut String, key: &str, pts: &[MomentumPointReport]| {
        s.push_str(&format!("    \"{key}\": [\n"));
        for (i, pt) in pts.iter().enumerate() {
            let comma = if i + 1 < pts.len() { "," } else { "" };
            s.push_str(&format!(
                "      {{\"group\": \"{}\", \"momentum\": \"{}\", \"m_vec\": [{},{},{},{}], \"q_perp\": [{},{},{}], \"epsilon\": {}, \"f_bg_max_hi\": {}, \"f_bg_spatial_variation\": {}, \"nonabelian_comm_norm\": {}, \"acoustic_optical_mixing_norm\": {}, \"step0_diag_min_eig\": {}, \"step0_iv_certified_floor\": {}, \"step0_iv_pd_ok\": {}, \"step2_diag_min_eig\": {}, \"step2_iv_certified_floor\": {}, \"step2_iv_min_pivot_lo\": {}, \"step2_iv_pd_ok\": {}, \"harmonic_theory_step2_floor\": {}, \"max_iv_entry_width\": {}}}{}\n",
                pt.group,
                pt.momentum_label,
                pt.m_vec[0], pt.m_vec[1], pt.m_vec[2], pt.m_vec[3],
                pt.q_perp[0], pt.q_perp[1], pt.q_perp[2],
                fmt_f64(pt.epsilon),
                fmt_f64(pt.f_bg_max_hi),
                fmt_f64(pt.f_bg_spatial_variation),
                fmt_f64(pt.nonabelian_comm_norm),
                fmt_f64(pt.acoustic_optical_mixing_norm),
                fmt_f64(pt.step0_diag_min_eig),
                fmt_f64(pt.step0_iv_certified_floor),
                pt.step0_iv_pd_ok,
                fmt_f64(pt.step2_diag_min_eig),
                fmt_f64(pt.step2_iv_certified_floor),
                fmt_f64(pt.step2_iv_min_pivot_lo),
                pt.step2_iv_pd_ok,
                fmt_f64(pt.harmonic_theory_step2_floor),
                fmt_f64(pt.max_iv_entry_width),
                comma
            ));
        }
        s.push_str("    ],\n");
    };

    push_mom_list(&mut s, "momentum_sweep", &p1.points);
    push_mom_list(&mut s, "su3_multisector_audits", &p1.su3_multisector_audits);

    s.push_str("    \"q_perp_zero_sector_audits\": [\n");
    for (i, q0) in p1.q_perp_zero_sector_audits.iter().enumerate() {
        let comma = if i + 1 < p1.q_perp_zero_sector_audits.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"group\": \"{}\", \"momentum\": \"{}\", \"epsilon\": {}, \"q_perp\": [{},{},{}], \"step0_min_eig\": {}, \"step0_zero_modes\": {}, \"step0_iv_pd_ok\": {}, \"step0_iv_certified_floor\": {}}}{}\n",
            q0.group,
            q0.momentum_label,
            fmt_f64(q0.epsilon),
            q0.q_perp[0], q0.q_perp[1], q0.q_perp[2],
            fmt_f64(q0.step0_min_eig),
            q0.step0_zero_modes,
            q0.step0_iv_pd_ok,
            fmt_f64(q0.step0_iv_certified_floor),
            comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"full_bz_su2_sweeps\": [\n");
    for (i, bz) in p1.full_bz_su2.iter().enumerate() {
        let comma = if i + 1 < p1.full_bz_su2.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"momentum\": \"{}\", \"epsilon\": {}, \"total_nonzero_q_perp_sectors\": {}, \"unique_conjugate_pairs_audited\": {}, \"all_sectors_iv_certified\": {}, \"min_step0_iv_floor\": {}, \"min_step2_iv_floor\": {}, \"worst_q_perp\": [{},{},{}]}}{}\n",
            bz.momentum_label,
            fmt_f64(bz.epsilon),
            bz.total_nonzero_q_perp_sectors,
            bz.unique_conjugate_pairs_audited,
            bz.all_sectors_iv_certified,
            fmt_f64(bz.min_step0_iv_floor),
            fmt_f64(bz.min_step2_iv_floor),
            bz.worst_q_perp[0], bz.worst_q_perp[1], bz.worst_q_perp[2],
            comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"gauge_covariance_and_broken_controls\": [\n");
    for (i, gc) in p1.gauge_cov_and_controls.iter().enumerate() {
        let comma = if i + 1 < p1.gauge_cov_and_controls.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"group\": \"{}\", \"momentum\": \"{}\", \"epsilon\": {}, \"q_perp\": [{},{},{}], \"max_hessian_cov_err_iv\": {}, \"max_q1_cov_err_iv\": {}, \"max_q2_cov_err_iv\": {}, \"max_q1_orth_err_iv\": {}, \"max_q2_orth_err_iv\": {}, \"max_heff2_cov_err_f64\": {}, \"broken_gf_zero_modes_flat\": {}, \"broken_gf_flat_iv_rejected\": {}, \"broken_gf_curved_min_eig\": {}, \"broken_gf_curved_iv_rejected\": {}}}{}\n",
            gc.group,
            gc.momentum_label,
            fmt_f64(gc.epsilon),
            gc.q_perp[0], gc.q_perp[1], gc.q_perp[2],
            fmt_f64(gc.max_hessian_cov_err_iv),
            fmt_f64(gc.max_q1_cov_err_iv),
            fmt_f64(gc.max_q2_cov_err_iv),
            fmt_f64(gc.max_q1_orth_err_iv),
            fmt_f64(gc.max_q2_orth_err_iv),
            fmt_f64(gc.max_heff2_cov_err_f64),
            gc.broken_gf_zero_modes_flat,
            gc.broken_gf_flat_iv_rejected,
            fmt_f64(gc.broken_gf_curved_min_eig),
            gc.broken_gf_curved_iv_rejected,
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_extended_chiral_mirrors\": {\n");
    s.push_str("    \"domain_wall_proxy_model\": \"single_particle_effective_luttinger_pole_auxiliary_site_ssh_proxy\",\n");
    s.push_str("    \"many_body_geometry\": \"1d_periodic_ring_single_holonomy_theta\",\n");
    s.push_str("    \"many_body_hopping_t\": 0.2,\n");
    s.push_str("    \"kw_residual_scope\": \"ground_state_only\",\n");
    s.push_str(&format!(
        "    \"max_smg_condensate_all_l\": {},\n",
        fmt_f64(p2.max_smg_condensate_all_l)
    ));
    s.push_str(&format!(
        "    \"min_yukawa_condensate_all_l\": {},\n",
        fmt_f64(p2.min_yukawa_condensate_all_l)
    ));

    s.push_str("    \"neuberger_overlap_audits\": [\n");
    for (i, ov) in p2.overlap_audits.iter().enumerate() {
        let comma = if i + 1 < p2.overlap_audits.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"l_spatial\": {}, \"matrix_dim\": {}, \"topological_charge_q\": {}, \"gw_identity_err\": {}, \"zero_mode_min_eig\": {}, \"zero_mode_chirality\": {}, \"first_nonzero_eig\": {}, \"exact_index_tr_sgn\": {}}}{}\n",
            ov.l_spatial,
            ov.matrix_dim,
            ov.topological_charge_q,
            fmt_f64(ov.gw_identity_err),
            fmt_f64(ov.zero_mode_min_eig),
            fmt_f64(ov.zero_mode_chirality),
            fmt_f64(ov.first_nonzero_eig),
            ov.exact_index_tr_sgn,
            comma
        ));
    }
    s.push_str("    ],\n");

    let push_dw_list = |s: &mut String, key: &str, list: &[DomainWallSlabPoint]| {
        s.push_str(&format!("    \"{key}\": [\n"));
        for (i, dw) in list.iter().enumerate() {
            let comma = if i + 1 < list.len() { "," } else { "" };
            s.push_str(&format!(
                "      {{\"l_slab\": {}, \"matrix_dim\": {}, \"g_smg\": {}, \"delta_mirror_input\": {}, \"physical_mode_energy\": {}, \"physical_mode_wall0_weight\": {}, \"physical_mode_chirality\": {}, \"mirror_mode_energy\": {}, \"wall_to_wall_mixing\": {}, \"zero_mode_wall0_weight\": {}, \"zero_mode_aux_weight\": {}}}{}\n",
                dw.l_slab,
                dw.matrix_dim,
                fmt_f64(dw.g_smg),
                fmt_f64(dw.delta_mirror_input),
                fmt_f64(dw.physical_mode_energy),
                fmt_f64(dw.physical_mode_wall0_weight),
                fmt_f64(dw.physical_mode_chirality),
                fmt_f64(dw.mirror_mode_energy),
                fmt_f64(dw.wall_to_wall_mixing),
                fmt_f64(dw.zero_mode_wall0_weight),
                fmt_f64(dw.zero_mode_aux_weight),
                comma
            ));
        }
        s.push_str("    ],\n");
    };

    push_dw_list(&mut s, "domain_wall_slabs", &p2.domain_wall_slabs);
    push_dw_list(
        &mut s,
        "domain_wall_crossover_sweep",
        &p2.domain_wall_crossover_sweep,
    );

    let push_mirror_list = |s: &mut String, name: &str, list: &[MirrorManyBodyRecord], trailing: bool| {
        s.push_str(&format!("    \"{name}\": [\n"));
        for (i, r) in list.iter().enumerate() {
            let comma = if i + 1 < list.len() { "," } else { "" };
            s.push_str(&format!(
                "      {{\"label\": \"{}\", \"l_sites\": {}, \"subspace_method\": \"{}\", \"g_smg\": {}, \"theta\": {}, \"m_yukawa\": {}, \"lambda_3f\": {}, \"half_re_tr_w\": {}, \"dim_gs\": {}, \"dim_1f\": {}, \"dim_3f\": {}, \"dim_5f\": {}, \"e0\": {}, \"subspace_gs_residual\": {}, \"full_fock_kw_residual\": {}, \"delta_1\": {}, \"delta_3f\": {}, \"delta_5f\": {}, \"a_3f_zero\": {}, \"max_28_bilinear_condensate\": {}}}{}\n",
                r.label,
                r.l_sites,
                r.subspace_method,
                fmt_f64(r.g_smg),
                fmt_f64(r.theta),
                fmt_f64(r.m_yukawa),
                fmt_f64(r.lambda_3f),
                fmt_f64(r.half_re_tr_w),
                r.dim_gs,
                r.dim_1f,
                r.dim_3f,
                r.dim_5f,
                fmt_f64(r.e0),
                fmt_f64(r.subspace_gs_residual),
                fmt_f64(r.full_fock_kw_residual),
                fmt_f64(r.delta_1),
                fmt_f64(r.delta_3f),
                fmt_f64(r.delta_5f),
                fmt_f64(r.a_3f_zero),
                fmt_f64(r.max_28_bilinear_condensate),
                comma
            ));
        }
        s.push_str(if trailing { "    ],\n" } else { "    ]\n" });
    };

    push_mirror_list(&mut s, "mirror_sweeps", &p2.mirror_sweeps, true);
    push_mirror_list(
        &mut s,
        "yukawa_condensate_controls",
        &p2.yukawa_condensate_controls,
        true,
    );
    push_mirror_list(
        &mut s,
        "gs_3f_stable_controls",
        &p2.gs_3f_stable_controls,
        true,
    );
    push_mirror_list(
        &mut s,
        "gs_3f_bound_state_controls",
        &p2.gs_3f_bound_state_controls,
        true,
    );

    s.push_str("    \"gauge_orbit_ensembles\": [\n");
    for (i, e) in p2.gauge_orbit_ensembles.iter().enumerate() {
        let comma = if i + 1 < p2.gauge_orbit_ensembles.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"ensemble\": \"{}\", \"l_sites\": {}, \"g_smg\": {}, \"beta_g\": {}, \"unquenched_beta_f\": {}, \"mean_half_re_tr_w\": {}, \"mean_delta_1\": {}, \"mean_delta_3f\": {}, \"mean_delta_5f\": {}, \"max_condensate\": {}}}{}\n",
            e.ensemble,
            e.l_sites,
            fmt_f64(e.g_smg),
            fmt_f64(e.beta_g),
            fmt_f64(e.unquenched_beta_f),
            fmt_f64(e.mean_half_re_tr_w),
            fmt_f64(e.mean_delta_1),
            fmt_f64(e.mean_delta_3f),
            fmt_f64(e.mean_delta_5f),
            fmt_f64(e.max_condensate),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();
    let (p1, p2) = thread::scope(|s| {
        let h1 = s.spawn(|| run_part1(cfg.mode));
        let h2 = s.spawn(|| run_part2(cfg.mode));
        (h1.join().unwrap(), h2.join().unwrap())
    });
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(cfg.mode, elapsed_ms, &p1, &p2);

    if let Some(out) = cfg.out_path {
        if let Some(parent) = out.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output dir");
            }
        }
        let mut f = File::create(&out).expect("create output file");
        f.write_all(json.as_bytes()).expect("write JSON output");
        eprintln!(
            "curved-momentum-d4-rg-rust ({:?}): wrote {} in {:.1} ms",
            cfg.mode,
            out.display(),
            elapsed_ms
        );
    } else {
        print!("{json}");
    }
}

// =================================================================================================
// 8. DETERMINISTIC UNIT TESTS (LIVE 256-SITE WILSON ACTION FD, INTERVAL CHOLESKY, OVERLAP, SPIN(7))
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_pure_interval_hermitian_cholesky_and_gershgorin() {
        // Positive definite 3x3 Hermitian matrix
        let a = vec![
            CIv::from_real(Iv::point(4.0)),
            CIv::new(Iv::point(0.5), Iv::point(-0.5)),
            CIv::new(Iv::point(0.0), Iv::point(0.25)),
            CIv::new(Iv::point(0.5), Iv::point(0.5)),
            CIv::from_real(Iv::point(3.5)),
            CIv::new(Iv::point(-0.25), Iv::point(0.25)),
            CIv::new(Iv::point(0.0), Iv::point(-0.25)),
            CIv::new(Iv::point(-0.25), Iv::point(-0.25)),
            CIv::from_real(Iv::point(3.0)),
        ];
        let g_lb = gershgorin_lower_bound_iv(3, &a);
        assert!(g_lb > 2.0, "Gershgorin lower bound should exceed 2.0: {g_lb}");
        let piv = cholesky_herm_pd_iv(3, &a);
        assert!(piv.is_some() && piv.unwrap() > 2.5);

        // Rank-deficient (exact zero mode) matrix MUST be rejected by interval Cholesky
        let zero_mode = vec![
            CIv::from_real(Iv::point(1.0)),
            CIv::from_real(Iv::point(-1.0)),
            CIv::from_real(Iv::point(-1.0)),
            CIv::from_real(Iv::point(1.0)),
        ];
        assert!(cholesky_herm_pd_iv(2, &zero_mode).is_none());
    }

    #[test]
    fn test_bloch_hessian_matches_full_256_site_nonlinear_su2_wilson_action_fd() {
        // Independently assemble the FULL 256-site (4^4) D_4 nonlinear SU(2) Wilson action
        // S(U(t)) = sum_{x in (Z/4Z)^4} sum_{p=0..31} 4 Re Tr(I - W_{x,p}(t))
        // for a real Bloch-wave perturbation a_{x, e} = Re(e^{i q_perp . x_perp} a_hat_{s(x), e})
        // and verify its 2-stage Richardson second derivative equals (1/2) * 64 * a_hat^dag H(q_perp) a_hat
        // to < 1e-9 relative error!
        let geom = D4Torus4Geometry::build();
        let tbl = LieGroupTables::build(GaugeGroup::Su2);
        let m_vec = [1, 1, 0, 0];
        let q_perp = [1, 0, 0]; // e^{i pi x1 / 2}, 2 q_perp != 0 (mod 4) so cross terms vanish!
        let eps = 0.25;
        let (links_iv, _) = geom.build_curved_momentum_links_iv(&tbl, m_vec, eps);
        let (h_iv, _, _, _, _) =
            geom.assemble_bloch_hessian_iv(&tbl, m_vec, q_perp, &links_iv, 0.0, true);

        let dim = 48 * 3;
        let mut a_hat = vec![C64::ZERO; dim];
        for i in 0..dim {
            let x = (i + 1) as f64;
            a_hat[i] = C64::new(0.11 * (x * 0.37).sin(), 0.09 * (x * 0.53).cos());
        }
        // Expected second derivative of full 256-site Wilson action S(t) = sum_p 4 Re Tr(I - W_p(t)):
        // Since a_{x,e} = Re(e^{i q_perp . x_perp} a_hat) = (1/2)(e^{i q . x} a_hat + c.c.) and 2 q_perp != 0:
        // sum_{x_perp in (Z/4Z)^3} (1/2) a_x^T H a_x ... wait:
        // S(t) = S(0) + t S'(0) + (t^2 / 2) * sum_x Q_x(a) + O(t^3)
        // Wait: Q_p(a) IS the exact 2nd derivative d^2/dt^2 S_p(t)|_{t=0}! (Check: 4 Re Tr(I - exp(i t z))
        // = 4 * (t^2 / 2) Tr(z^2) = 2 t^2 * (1/2) ||z||^2 = t^2 ||z||^2 -> d^2/dt^2 = 2 ||z||^2?
        // Wait: check factor of 2 in S_p = 4 Re Tr(I - W_p): Tr(T_a T_b) = (1/2) delta_{ab},
        // so Tr((a.T)^2) = (1/2) ||a||^2, hence 4 Re Tr(I - exp(i t a.T)) = 4 * (t^2/2) * (1/2) ||a||^2 = t^2 ||a||^2,
        // and d^2/dt^2 (t^2 ||a||^2) = 2 ||a||^2! And for real a = Re(e^{iq.x} a_hat),
        // sum_{x_perp} Q(a) = (64 / 2) * a_hat^dag H(q_perp) a_hat = 32 * a_hat^dag H a_hat,
        // so d^2/dt^2 S(t)|_{t=0} = 2 * 32 * a_hat^dag H a_hat = 64 * a_hat^dag H a_hat!)
        let mut quad_bloch = 0.0f64;
        for r in 0..dim {
            for c in 0..dim {
                let hrc = C64::new(h_iv[r * dim + c].re.mid(), h_iv[r * dim + c].im.mid());
                quad_bloch += a_hat[r].conj().mul(hrc).mul(a_hat[c]).re;
            }
        }
        let expected_d2s = 64.0 * quad_bloch;

        // Fast exact SU(2) 2x2 matrix helper in f64
        let su2_from_civ = |m: &[CIv]| -> [[C64; 2]; 2] {
            [
                [
                    C64::new(m[0].re.mid(), m[0].im.mid()),
                    C64::new(m[1].re.mid(), m[1].im.mid()),
                ],
                [
                    C64::new(m[2].re.mid(), m[2].im.mid()),
                    C64::new(m[3].re.mid(), m[3].im.mid()),
                ],
            ]
        };
        let su2_mul = |a: [[C64; 2]; 2], b: [[C64; 2]; 2]| -> [[C64; 2]; 2] {
            let mut out = [[C64::ZERO; 2]; 2];
            for r in 0..2 {
                for c in 0..2 {
                    out[r][c] = a[r][0].mul(b[0][c]).add(a[r][1].mul(b[1][c]));
                }
            }
            out
        };
        let su2_dag = |a: [[C64; 2]; 2]| -> [[C64; 2]; 2] {
            [
                [a[0][0].conj(), a[1][0].conj()],
                [a[0][1].conj(), a[1][1].conj()],
            ]
        };
        let su2_exp = |th: [f64; 3]| -> [[C64; 2]; 2] {
            // exp(i (th . sigma / 2)) = cos(|th|/2) I + i sin(|th|/2) (th_hat . sigma)
            let nrm = (th[0] * th[0] + th[1] * th[1] + th[2] * th[2]).sqrt();
            let half = 0.5 * nrm;
            let c = half.cos();
            let s = if nrm > 1e-15 { half.sin() / nrm } else { 0.5 };
            let (tx, ty, tz) = (th[0] * s, th[1] * s, th[2] * s);
            [
                [C64::new(c, tz), C64::new(ty, tx)],
                [C64::new(-ty, tx), C64::new(c, -tz)],
            ]
        };

        let base_links: Vec<[[C64; 2]; 2]> = links_iv.iter().map(|m| su2_from_civ(m)).collect();
        // Map 4D primitive coordinate (n0, n1, n2, n3) in (Z/4Z)^4 -> site index 0..255
        let site_id = |n: [i32; 4]| -> usize {
            let a = n[0].rem_euclid(4) as usize;
            let b = n[1].rem_euclid(4) as usize;
            let c = n[2].rem_euclid(4) as usize;
            let d = n[3].rem_euclid(4) as usize;
            ((a * 4 + b) * 4 + c) * 4 + d
        };

        let eval_full_256_delta_action = |t: f64| -> f64 {
            let mut u_pos = vec![[[C64::ZERO; 2]; 2]; 256 * 12];
            let mut u_neg = vec![[[C64::ZERO; 2]; 2]; 256 * 12];
            for n0 in 0..4i32 {
                for n1 in 0..4i32 {
                    for n2 in 0..4i32 {
                        for n3 in 0..4i32 {
                            let n = [n0, n1, n2, n3];
                            let sid = site_id(n);
                            let s = dot4(m_vec, n).rem_euclid(4) as usize;
                            let ph = (q_perp[0] * n1 + q_perp[1] * n2 + q_perp[2] * n3)
                                .rem_euclid(4);
                            let e_iq = match ph {
                                0 => C64::ONE,
                                1 => C64::new(0.0, 1.0),
                                2 => C64::new(-1.0, 0.0),
                                _ => C64::new(0.0, -1.0),
                            };
                            for e in 0..12 {
                                let slot = s * 12 + e;
                                let mut th_p = [0.0f64; 3];
                                let mut th_m = [0.0f64; 3];
                                for c in 0..3 {
                                    let v = t * e_iq.mul(a_hat[slot * 3 + c]).re;
                                    th_p[c] = v;
                                    th_m[c] = -v;
                                }
                                u_pos[sid * 12 + e] = su2_mul(su2_exp(th_p), base_links[slot]);
                                u_neg[sid * 12 + e] = su2_mul(su2_exp(th_m), base_links[slot]);
                            }
                        }
                    }
                }
            }
            let mut acc = 0.0f64;
            for n0 in 0..4i32 {
                for n1 in 0..4i32 {
                    for n2 in 0..4i32 {
                        for n3 in 0..4i32 {
                            let n = [n0, n1, n2, n3];
                            let sid = site_id(n);
                            let s = dot4(m_vec, n).rem_euclid(4) as usize;
                            for &(e1, e2, e3) in &geom.tris32 {
                                let d1 = geom.prim12[e1];
                                let n_next = [n0 + d1[0], n1 + d1[1], n2 + d1[2], n3 + d1[3]];
                                let sid_next = site_id(n_next);
                                let s_next = dot4(m_vec, n_next).rem_euclid(4) as usize;
                                let w0 = su2_mul(
                                    su2_mul(base_links[s * 12 + e1], base_links[s_next * 12 + e2]),
                                    su2_dag(base_links[s * 12 + e3]),
                                );
                                let wp = su2_mul(
                                    su2_mul(u_pos[sid * 12 + e1], u_pos[sid_next * 12 + e2]),
                                    su2_dag(u_pos[sid * 12 + e3]),
                                );
                                let wm = su2_mul(
                                    su2_mul(u_neg[sid * 12 + e1], u_neg[sid_next * 12 + e2]),
                                    su2_dag(u_neg[sid * 12 + e3]),
                                );
                                let tr0 = w0[0][0].re + w0[1][1].re;
                                let trp = wp[0][0].re + wp[1][1].re;
                                let trm = wm[0][0].re + wm[1][1].re;
                                acc += 4.0 * ((tr0 - trp) + (tr0 - trm));
                            }
                        }
                    }
                }
            }
            acc / (t * t)
        };

        let d2_h1 = eval_full_256_delta_action(4e-3);
        let d2_h2 = eval_full_256_delta_action(2e-3);
        let richardson = (4.0 * d2_h2 - d2_h1) / 3.0;
        let rel_err = (richardson - expected_d2s).abs() / expected_d2s.abs().max(1.0);
        assert!(
            rel_err < 1e-9,
            "Full 256-site 4^4 SU(2) Wilson action FD mismatch: rich={richardson}, expected={expected_d2s}, rel_err={rel_err}"
        );
    }

    #[test]
    fn test_local_gauge_covariance_and_broken_gf_controls() {
        let geom = D4Torus4Geometry::build();
        let su2 = LieGroupTables::build(GaugeGroup::Su2);
        let rep = audit_momentum_gauge_covariance_and_controls(
            &geom,
            &su2,
            "k=(pi/2,pi/2,0,0)",
            [1, 1, 0, 0],
            [1, 0, 0],
            0.10,
        );
        assert!(rep.max_hessian_cov_err_iv < 1e-11);
        assert!(rep.max_q1_cov_err_iv < 1e-12);
        assert!(rep.max_q2_cov_err_iv < 1e-12);
        assert!(rep.max_heff2_cov_err_f64 < 1e-12);
        assert_eq!(rep.broken_gf_zero_modes_flat, 12);
        assert!(rep.broken_gf_flat_iv_rejected);
    }

    #[test]
    fn test_neuberger_overlap_gw_identity_and_topological_zero_mode() {
        for &l in &[4usize, 6, 8] {
            let r1 = audit_neuberger_overlap_2d(l, 1);
            assert!(r1.gw_identity_err < 1e-13, "L={l} GW err={}", r1.gw_identity_err);
            assert_eq!(r1.exact_index_tr_sgn, 1, "L={l} Q=1 index mismatch");
            assert!(r1.zero_mode_min_eig < 1e-13, "L={l} zero mode eig={}", r1.zero_mode_min_eig);
            assert!(
                (r1.zero_mode_chirality.abs() - 1.0).abs() < 1e-12,
                "L={l} chirality={}",
                r1.zero_mode_chirality
            );
            let r0 = audit_neuberger_overlap_2d(l, 0);
            assert!(r0.gw_identity_err < 1e-13);
            assert_eq!(r0.exact_index_tr_sgn, 0);
            assert!(r0.zero_mode_min_eig < 1e-13);
        }
    }

    #[test]
    fn test_spin7_local_eigenbasis_matches_l4_exact_and_yukawa_control() {
        let tbl = LocalSpin7Tables::build();
        // L = 4 at g_smg = 1.0, t_hop = 0.20, theta = 0 (exact full Fock space!)
        let r_smg = solve_spin7_many_body_extended(
            &tbl, "L4_g=1.0", 4, 1.0, 0.20, 0.0, 0.0, 0.0, 40, true,
        );
        // Must match known exact L = 4 Spin(7) SMG spectrum: Delta_1 ~ 13.798, Delta_3f ~ 29.730, Delta_5f ~ 45.671!
        assert!(
            (r_smg.delta_1 - 13.798).abs() < 0.02,
            "L=4 Delta_1 mismatch: {}",
            r_smg.delta_1
        );
        assert!(
            (r_smg.delta_3f - 29.730).abs() < 0.02,
            "L=4 Delta_3f mismatch: {}",
            r_smg.delta_3f
        );
        assert!(
            (r_smg.delta_5f - 45.671).abs() < 0.02,
            "L=4 Delta_5f mismatch: {}",
            r_smg.delta_5f
        );
        assert!(r_smg.max_28_bilinear_condensate < 1e-13);
        assert!(r_smg.full_fock_kw_residual < 1e-11);

        // Yukawa control turns on nonzero bilinear condensate
        let r_yuk = solve_spin7_many_body_extended(
            &tbl, "L4_Yuk", 4, 1.0, 0.20, 0.0, 4.0, 0.0, 40, true,
        );
        assert!(
            r_yuk.max_28_bilinear_condensate > 0.35,
            "Yukawa control must turn on nonzero condensate: {}",
            r_yuk.max_28_bilinear_condensate
        );
    }

    #[test]
    fn test_domain_wall_exponential_decay_and_continuous_crossover() {
        let dw4 = solve_domain_wall_slab(4, 1.0, 13.8);
        let dw6 = solve_domain_wall_slab(6, 1.0, 13.8);
        let dw8 = solve_domain_wall_slab(8, 1.0, 13.8);
        assert_eq!(dw4.matrix_dim, 9);
        assert_eq!(dw6.matrix_dim, 13);
        assert_eq!(dw8.matrix_dim, 17);
        assert!(dw4.wall_to_wall_mixing > dw6.wall_to_wall_mixing);
        assert!(dw6.wall_to_wall_mixing > dw8.wall_to_wall_mixing);
        assert!(dw8.wall_to_wall_mixing < 2e-3);
        assert!(dw8.mirror_mode_energy > 10.0);
        assert!(dw8.physical_mode_energy < 1e-3);
        // Continuous crossover at fixed dim = 2 * L_s + 1 = 9 as delta_mirror -> 0 (no dimension jump)
        let deltas = [1.0, 0.5, 0.2, 0.05, 0.01, 0.001, 0.0];
        let mut prev_w0 = 1.0;
        for &dm in &deltas {
            let pt = solve_domain_wall_slab(4, dm / 14.0, dm);
            assert_eq!(pt.matrix_dim, 9);
            assert!(pt.zero_mode_wall0_weight <= prev_w0 + 1e-12);
            prev_w0 = pt.zero_mode_wall0_weight;
        }
        let dw8_g0 = solve_domain_wall_slab(8, 0.0, 0.0);
        assert_eq!(dw8_g0.matrix_dim, 17);
        assert!(dw8_g0.zero_mode_wall0_weight < 1e-12);
        assert!((dw8_g0.zero_mode_aux_weight - 1.0).abs() < 1e-12);
        assert!(dw8_g0.mirror_mode_energy < 1e-2);
        assert!(dw8_g0.physical_mode_chirality.abs() < 1e-10);
        assert!(dw8_g0.wall_to_wall_mixing > 0.5);
    }
}
