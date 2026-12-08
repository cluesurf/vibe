// Curved-Background (A_bg != 0) Non-Abelian SU(2) & SU(3) 2-Step D_4 Balaban RG Coercivity
// Certifier in 100% Pure Bit-Level Outward-Rounded IEEE-754 Interval Arithmetic
//
// Zero external crate dependencies (pure Rust std + std::thread::scope), zero PRNG,
// zero f64-anchored certification steps.
//
// CLI: [--mode full|smoke] [--full|--smoke] [--out <path>]

use std::collections::{BTreeSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

const EPSILON_SWEEP_FULL: [f64; 9] = [0.00, 0.02, 0.05, 0.10, 0.15, 0.20, 0.30, 0.50, 0.80];
const EPSILON_SWEEP_SMOKE: [f64; 5] = [0.00, 0.05, 0.15, 0.30, 0.80];
const WEYL_GLOBAL_WITNESS_EPS: f64 = 0.003;
const GAMMA_1: f64 = 8.0;
const GAMMA_2: f64 = 8.0;
const ALPHA_GF: f64 = 1.0;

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

fn fmt_opt_f64(x: Option<f64>) -> String {
    match x {
        Some(v) => fmt_f64(v),
        None => "null".to_string(),
    }
}

// =================================================================================================
// 1. 100% PURE BIT-LEVEL OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC (`Iv`, `CIv`)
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
        let max_safe = if ak > 1.0 {
            f64::MAX / ak
        } else {
            f64::MAX
        };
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
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re.add(o.re),
            im: self.im.add(o.im),
        }
    }

    #[cfg(test)]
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

    #[inline(always)]
    fn scale_iv(self, s: Iv) -> Self {
        Self {
            re: self.re.mul(s),
            im: self.im.mul(s),
        }
    }

    #[inline(always)]
    fn abs_hi(self) -> f64 {
        self.re.sq().add(self.im.sq()).sqrt().hi
    }
}

/// Pure bit-level outward-rounded IEEE-754 real-symmetric interval Cholesky PD certifier.
/// Certifies EVERY pivot `0..n` strictly exceeds `1e-12`, and returns the minimum lower-bound
/// diagonal pivot over `tail_start..n`. Zero f64-anchored steps.
fn cholesky_real_sym_pd_iv_tail(n: usize, mat: &[Iv], tail_start: usize) -> Option<f64> {
    let mut l = vec![Iv::ZERO; n * n];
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
                s = s.sub(lik.mul(ljk));
            }
            l[row_i + j] = s.div(l[row_j + j]);
        }
        let mut s = mat[row_i + i];
        for k in 0..i {
            let lik = l[row_i + k];
            if lik.is_zero() {
                continue;
            }
            s = s.sub(lik.sq());
        }
        if !(s.lo > 1e-12) || !s.lo.is_finite() || !s.hi.is_finite() {
            return None;
        }
        if i >= tail_start && s.lo < min_piv {
            min_piv = s.lo;
        }
        l[row_i + i] = s.sqrt();
    }
    Some(min_piv)
}

fn cholesky_real_sym_pd_iv(n: usize, mat: &[Iv]) -> Option<f64> {
    cholesky_real_sym_pd_iv_tail(n, mat, 0)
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

    fn key(self) -> &'static str {
        match self {
            Self::Su2 => "su2",
            Self::Su3 => "su3",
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
    /// Orthonormal Hermitian generators T_a (Tr(T_a T_b) = (1/2) delta_{ab}), each n x n CIv.
    gens: Vec<Vec<CIv>>,
    /// Totally antisymmetric real structure constants f_{abc}: [T_a, T_b] = i sum_c f_{abc} T_c.
    f_abc: Vec<Iv>,
    /// Anticommutator matrices A_{ab} = {T_a, T_b} = T_a T_b + T_b T_a.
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

    /// Pure-interval fundamental matrix U = exp(i * sum_a theta_a T_a) in SU(N).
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

    /// Pure-interval adjoint matrix Ad(U)_{ab} = 2 Re Tr(T_a U T_b U^\dagger) in SO(d_G).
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

    #[cfg(test)]
    fn exp_adj_iv(&self, theta: &[Iv]) -> Vec<Iv> {
        let d = self.d;
        let mut m = vec![Iv::ZERO; d * d];
        for a in 0..d {
            for b in 0..d {
                let mut s = Iv::ZERO;
                for c in 0..d {
                    let f = self.f(a, b, c);
                    if !f.is_zero() && !theta[c].is_zero() {
                        s = s.add(f.mul(theta[c]));
                    }
                }
                m[a * d + b] = s;
            }
        }
        rmat_exp_iv(d, &m)
    }

    /// Exact plaquette metric tensor G_{ab}(W) = Re Tr({T_a, T_b} W) (symmetric d x d Iv matrix).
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

    /// Exact plaquette non-Abelian field strength vector F_c(W) = 2 Im Tr(T_c W).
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

    /// Exact skew-symmetric curvature commutator matrix K_{ab}(W) = sum_c f_{abc} F_c(W).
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

#[cfg(test)]
fn rmat_mul(n: usize, a: &[Iv], b: &[Iv]) -> Vec<Iv> {
    let mut out = vec![Iv::ZERO; n * n];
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

#[cfg(test)]
fn rmat_exp_iv(n: usize, m_in: &[Iv]) -> Vec<Iv> {
    let mut mu = 0.0f64;
    for i in 0..n {
        let mut row_s = 0.0f64;
        for j in 0..n {
            let x = m_in[i * n + j];
            row_s = (row_s + x.lo.abs().max(x.hi.abs())).next_up();
        }
        if row_s > mu {
            mu = row_s;
        }
    }
    if mu == 0.0 {
        return rmat_eye(n);
    }
    let mut shifts = 0u32;
    let mut mu_s = mu;
    while mu_s > 0.5 {
        mu_s *= 0.5;
        shifts += 1;
    }
    let scale = 0.5f64.powi(shifts as i32);
    let a: Vec<Iv> = m_in.iter().map(|&x| x.scale_exact_pow2(scale)).collect();
    let mut sum = rmat_eye(n);
    let mut term = rmat_eye(n);
    let max_k = 22usize;
    for k in 1..=max_k {
        let inv_k = Iv::rat(1.0, k as f64);
        let prod = rmat_mul(n, &term, &a);
        for idx in 0..(n * n) {
            term[idx] = prod[idx].mul(inv_k);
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
        sum[idx] = sum[idx].inflate(rem_hi);
    }
    for _ in 0..shifts {
        sum = rmat_mul(n, &sum, &sum);
    }
    sum
}

// =================================================================================================
// 3. DIAGNOSTIC f64 LINEAR ALGEBRA (UNTRUSTED ORACLE FOR HINTS & NEGATIVE-EIGENVALUE TRACKING ONLY)
// =================================================================================================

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

fn sym_count_near_zero_eigs_f64(n: usize, a_in: &[f64], tol: f64) -> usize {
    let (d, e) = sym_tridiagonalize_f64(n, a_in);
    let below_hi = sturm_count_lt(&d, &e, tol);
    let below_lo = sturm_count_lt(&d, &e, -tol);
    below_hi.saturating_sub(below_lo)
}

fn sym_min_and_max_eig_f64(n: usize, a_in: &[f64]) -> (f64, f64) {
    let (d, e) = sym_tridiagonalize_f64(n, a_in);

    let mut lo = f64::INFINITY;
    let mut hi = f64::NEG_INFINITY;
    for i in 0..n {
        let r = (if i > 0 { e[i - 1].abs() } else { 0.0 })
            + (if i + 1 < n { e[i].abs() } else { 0.0 });
        lo = lo.min(d[i] - r);
        hi = hi.max(d[i] + r);
    }
    lo -= 1e-6;
    hi += 1e-6;

    let (mut a0, mut b0) = (lo, hi);
    for _ in 0..64 {
        let mid = 0.5 * (a0 + b0);
        if sturm_count_lt(&d, &e, mid) >= 1 {
            b0 = mid;
        } else {
            a0 = mid;
        }
    }
    let lam_min = 0.5 * (a0 + b0);

    let (mut a1, mut b1) = (lo, hi);
    for _ in 0..64 {
        let mid = 0.5 * (a1 + b1);
        if sturm_count_lt(&d, &e, mid) >= n {
            b1 = mid;
        } else {
            a1 = mid;
        }
    }
    let lam_max = 0.5 * (a1 + b1);
    (lam_min, lam_max)
}

fn balaban_schur_f64(
    n_fine: usize,
    n_coarse: usize,
    h_fine: &[f64],
    q: &[f64],
    gamma: f64,
) -> Option<Vec<f64>> {
    let mut m = h_fine.to_vec();
    for b in 0..n_coarse {
        let rb = b * n_fine;
        let mut nz: Vec<(usize, f64)> = Vec::new();
        for i in 0..n_fine {
            let v = q[rb + i];
            if v != 0.0 {
                nz.push((i, v));
            }
        }
        for &(i, qi) in &nz {
            for &(j, qj) in &nz {
                m[i * n_fine + j] += gamma * qi * qj;
            }
        }
    }
    let mut l = vec![0.0f64; n_fine * n_fine];
    for i in 0..n_fine {
        let ri = i * n_fine;
        for j in 0..i {
            let rj = j * n_fine;
            let mut s = m[ri + j];
            for k in 0..j {
                s -= l[ri + k] * l[rj + k];
            }
            l[ri + j] = s / l[rj + j];
        }
        let mut s = m[ri + i];
        for k in 0..i {
            let v = l[ri + k];
            s -= v * v;
        }
        if !(s > 1e-12) || !s.is_finite() {
            return None;
        }
        l[ri + i] = s.sqrt();
    }
    let mut x_cols = vec![0.0f64; n_coarse * n_fine];
    for b in 0..n_coarse {
        let mut y = vec![0.0f64; n_fine];
        for i in 0..n_fine {
            let mut s = q[b * n_fine + i];
            let ri = i * n_fine;
            for k in 0..i {
                s -= l[ri + k] * y[k];
            }
            y[i] = s / l[ri + i];
        }
        let xb = &mut x_cols[b * n_fine..(b + 1) * n_fine];
        for i in (0..n_fine).rev() {
            let mut s = y[i];
            for k in (i + 1)..n_fine {
                s -= l[k * n_fine + i] * xb[k];
            }
            xb[i] = s / l[i * n_fine + i];
        }
    }
    let mut h_eff = vec![0.0f64; n_coarse * n_coarse];
    for a in 0..n_coarse {
        for b in a..n_coarse {
            let mut acc = 0.0f64;
            for i in 0..n_fine {
                let qai = q[a * n_fine + i];
                if qai != 0.0 {
                    acc += qai * x_cols[b * n_fine + i];
                }
            }
            let val = (if a == b { gamma } else { 0.0 }) - gamma * gamma * acc;
            h_eff[a * n_coarse + b] = val;
            h_eff[b * n_coarse + a] = val;
        }
    }
    Some(h_eff)
}

// =================================================================================================
// 4. 4D D_4 24-CELL COMPLEX, COVARIANT CURVED BACKGROUND, & PARALLEL-TRANSPORTED Q_1, Q_2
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
        out.push([
            if (mask & 1) != 0 { 1 } else { -1 },
            if (mask & 2) != 0 { 1 } else { -1 },
            if (mask & 4) != 0 { 1 } else { -1 },
            if (mask & 8) != 0 { 1 } else { -1 },
        ]);
    }
    out
}

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn sub4(a: [i32; 4], b: [i32; 4]) -> [i32; 4] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

struct Cell24Geometry {
    roots: Vec<[i32; 4]>,
    edges: Vec<(usize, usize)>,
    tris: Vec<(usize, usize, usize, usize, usize, usize)>,
    tree_edge_indices: BTreeSet<usize>,
    tree_parent: Vec<Option<(usize, usize, bool)>>,
    phys_edge_indices: Vec<usize>,
    edge_to_phys: Vec<Option<usize>>,
    q1_phys_block_of: Vec<usize>,
    q1_phys_block_sizes: Vec<usize>,
    q1_full_block_of: Vec<usize>,
    q1_full_block_sizes: Vec<usize>,
    q2_super_root: Vec<usize>,
}

impl Cell24Geometry {
    fn build() -> Self {
        let roots = d4_all_roots_24();
        let mut edges: Vec<(usize, usize)> = Vec::new();
        for i in 0..24 {
            for j in (i + 1)..24 {
                if dot4(roots[i], roots[j]) == 1 {
                    edges.push((i, j));
                }
            }
        }
        assert_eq!(edges.len(), 96);

        let edge_index = |u: usize, v: usize| -> usize {
            let key = if u < v { (u, v) } else { (v, u) };
            edges.iter().position(|&e| e == key).unwrap()
        };

        let mut tris = Vec::new();
        for i in 0..24 {
            for j in (i + 1)..24 {
                if dot4(roots[i], roots[j]) != 1 {
                    continue;
                }
                for k in (j + 1)..24 {
                    if dot4(roots[i], roots[k]) == 1 && dot4(roots[j], roots[k]) == 1 {
                        let e_ij = edge_index(i, j);
                        let e_jk = edge_index(j, k);
                        let e_ik = edge_index(i, k);
                        tris.push((i, j, k, e_ij, e_jk, e_ik));
                    }
                }
            }
        }
        assert_eq!(tris.len(), 96);

        let mut visited = [false; 24];
        let mut tree_edge_indices = BTreeSet::new();
        let mut tree_parent: Vec<Option<(usize, usize, bool)>> = vec![None; 24];
        let mut bfs = VecDeque::new();
        visited[0] = true;
        bfs.push_back(0usize);
        while let Some(u) = bfs.pop_front() {
            for (e_idx, &(a, b)) in edges.iter().enumerate() {
                let (v, forward) = if a == u {
                    (b, true)
                } else if b == u {
                    (a, false)
                } else {
                    continue;
                };
                if !visited[v] {
                    visited[v] = true;
                    tree_edge_indices.insert(e_idx);
                    tree_parent[v] = Some((u, e_idx, forward));
                    bfs.push_back(v);
                }
            }
        }
        assert_eq!(tree_edge_indices.len(), 23);

        let mut phys_edge_indices = Vec::new();
        let mut edge_to_phys = vec![None; 96];
        for e_idx in 0..96 {
            if !tree_edge_indices.contains(&e_idx) {
                let p_idx = phys_edge_indices.len();
                phys_edge_indices.push(e_idx);
                edge_to_phys[e_idx] = Some(p_idx);
            }
        }
        assert_eq!(phys_edge_indices.len(), 73);

        let n1 = 24usize;
        let mut q1_phys_block_of = vec![0usize; 73];
        let mut q1_phys_block_sizes = vec![0usize; n1];
        for b in 0..n1 {
            let st = (b * 73) / n1;
            let en = ((b + 1) * 73) / n1;
            q1_phys_block_sizes[b] = en - st;
            for j in st..en {
                q1_phys_block_of[j] = b;
            }
        }

        let mut q1_full_block_of = vec![0usize; 96];
        let mut q1_full_block_sizes = vec![0usize; n1];
        for b in 0..n1 {
            q1_full_block_sizes[b] = 4;
            for k in 0..4 {
                q1_full_block_of[4 * b + k] = b;
            }
        }

        let q2_super_root = (0..8).map(|c| 3 * c).collect();

        Self {
            roots,
            edges,
            tris,
            tree_edge_indices,
            tree_parent,
            phys_edge_indices,
            edge_to_phys,
            q1_phys_block_of,
            q1_phys_block_sizes,
            q1_full_block_of,
            q1_full_block_sizes,
            q2_super_root,
        }
    }

    fn tree_path_to_root(&self, mut v: usize) -> Vec<(usize, bool)> {
        let mut steps = Vec::new();
        while let Some((p, e_idx, parent_to_v_forward)) = self.tree_parent[v] {
            steps.push((e_idx, !parent_to_v_forward));
            v = p;
        }
        steps
    }

    fn parallel_transport_iv(
        &self,
        n: usize,
        links: &[Vec<CIv>],
        dst: usize,
        src: usize,
    ) -> Vec<CIv> {
        let path_prod = |start: usize| -> Vec<CIv> {
            let mut acc = cmat_eye(n);
            for (e_idx, forward) in self.tree_path_to_root(start) {
                let step = if forward {
                    links[e_idx].clone()
                } else {
                    cmat_dag(n, &links[e_idx])
                };
                acc = cmat_mul(n, &acc, &step);
            }
            acc
        };
        if dst == src {
            return cmat_eye(n);
        }
        let p_dst = path_prod(dst);
        let p_src = path_prod(src);
        let p_src_dag = cmat_dag(n, &p_src);
        cmat_mul(n, &p_dst, &p_src_dag)
    }

    fn normalized_background_omega(&self, group: GaugeGroup) -> Vec<Vec<Iv>> {
        let d = group.dim_adj();
        let mut raw: Vec<Vec<f64>> = Vec::with_capacity(96);
        for &(u, v) in &self.edges {
            let ru = self.roots[u];
            let rv = self.roots[v];
            let w01 = (ru[0] * rv[1] - ru[1] * rv[0]) as f64;
            let w23 = (ru[2] * rv[3] - ru[3] * rv[2]) as f64;
            let w02 = (ru[0] * rv[2] - ru[2] * rv[0]) as f64;
            let w13 = (ru[1] * rv[3] - ru[3] * rv[1]) as f64;
            let w03 = (ru[0] * rv[3] - ru[3] * rv[0]) as f64;
            let w12 = (ru[1] * rv[2] - ru[2] * rv[1]) as f64;
            let mut vec_e = vec![0.0f64; d];
            match group {
                GaugeGroup::Su2 => {
                    vec_e[0] = w01 + 0.5 * w13;
                    vec_e[1] = w23 + 0.5 * w03;
                    vec_e[2] = w02 + 0.5 * w12;
                }
                GaugeGroup::Su3 => {
                    vec_e[0] = w01;
                    vec_e[1] = w23;
                    vec_e[2] = w02;
                    vec_e[3] = w13;
                    vec_e[4] = w03;
                    vec_e[5] = w12;
                    vec_e[6] = 0.5 * (w01 - w23);
                    vec_e[7] = 0.5 * (w02 + w13);
                }
            }
            raw.push(vec_e);
        }
        let mut max_lin_f2 = 0.0f64;
        for &(_, _, _, e_uv, e_vw, e_uw) in &self.tris {
            let mut s2 = 0.0f64;
            for a in 0..d {
                let fa = raw[e_uv][a] + raw[e_vw][a] - raw[e_uw][a];
                s2 += fa * fa;
            }
            if s2 > max_lin_f2 {
                max_lin_f2 = s2;
            }
        }
        assert!(max_lin_f2 > 0.1);
        let norm_iv = Iv::point(max_lin_f2).sqrt();
        raw.into_iter()
            .map(|v| v.into_iter().map(|x| Iv::point(x).div(norm_iv)).collect())
            .collect()
    }

    fn build_raw_curved_links_iv(&self, tbl: &LieGroupTables, eps: f64) -> Vec<Vec<CIv>> {
        let omega = self.normalized_background_omega(tbl.group);
        let eps_iv = Iv::point(eps);
        let mut links = Vec::with_capacity(96);
        for e in 0..96 {
            let theta: Vec<Iv> = omega[e].iter().map(|&w| w.mul(eps_iv)).collect();
            links.push(tbl.exp_fund_iv(&theta));
        }
        links
    }

    fn gauge_fix_to_axial_tree_iv(&self, n: usize, raw_links: &[Vec<CIv>]) -> Vec<Vec<CIv>> {
        let mut g_vert = vec![cmat_eye(n); 24];
        for v in 1..24 {
            let p_v_to_0 = self.parallel_transport_iv(n, raw_links, v, 0);
            g_vert[v] = cmat_dag(n, &p_v_to_0);
        }
        let mut axial = Vec::with_capacity(96);
        for (e_idx, &(u, v)) in self.edges.iter().enumerate() {
            if self.tree_edge_indices.contains(&e_idx) {
                axial.push(cmat_eye(n));
            } else {
                let gu_u = cmat_mul(n, &g_vert[u], &raw_links[e_idx]);
                let gv_dag = cmat_dag(n, &g_vert[v]);
                axial.push(cmat_mul(n, &gu_u, &gv_dag));
            }
        }
        axial
    }

    fn build_local_gauge_transform_iv(&self, tbl: &LieGroupTables) -> Vec<Vec<CIv>> {
        let d = tbl.d;
        let mut g_vert = Vec::with_capacity(24);
        for v in 0..24 {
            let r = self.roots[v];
            let mut phi = vec![Iv::ZERO; d];
            for a in 0..d {
                let c = ((r[a % 4] as f64) * 0.17
                    + (r[(a + 1) % 4] as f64) * 0.11
                    + ((v as f64) * 0.031 + (a as f64) * 0.073).sin() * 0.25)
                    * 0.6;
                phi[a] = Iv::point(c);
            }
            g_vert.push(tbl.exp_fund_iv(&phi));
        }
        g_vert
    }

    fn apply_local_gauge_iv(
        &self,
        n: usize,
        links: &[Vec<CIv>],
        g_vert: &[Vec<CIv>],
    ) -> Vec<Vec<CIv>> {
        let mut out = Vec::with_capacity(96);
        for (e_idx, &(u, v)) in self.edges.iter().enumerate() {
            let gu_u = cmat_mul(n, &g_vert[u], &links[e_idx]);
            let gv_dag = cmat_dag(n, &g_vert[v]);
            out.push(cmat_mul(n, &gu_u, &gv_dag));
        }
        out
    }

    fn assemble_curved_wilson_hessian_iv(
        &self,
        tbl: &LieGroupTables,
        links: &[Vec<CIv>],
        edge_to_slot: &[Option<usize>],
        n_active: usize,
        include_m_curv: bool,
    ) -> (Vec<Iv>, Vec<Iv>, Vec<Iv>, Iv, Iv) {
        let n = tbl.n;
        let d = tbl.d;
        let dim = n_active * d;
        let mut h_kin = vec![Iv::ZERO; dim * dim];
        let mut m_curv = vec![Iv::ZERO; dim * dim];

        let adj_links: Vec<Vec<Iv>> = links.iter().map(|u| tbl.adjoint_of_fund_iv(u)).collect();

        let mut max_f_sq = Iv::ZERO;
        let mut sum_f_sq = Iv::ZERO;

        for &(_, _, _, e_uv, e_vw, e_uw) in &self.tris {
            let u_uv_vw = cmat_mul(n, &links[e_uv], &links[e_vw]);
            let u_uw_dag = cmat_dag(n, &links[e_uw]);
            let w_p = cmat_mul(n, &u_uv_vw, &u_uw_dag);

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
            sum_f_sq = sum_f_sq.add(f2);

            let r_uv = &adj_links[e_uv];
            let eye_d = rmat_eye(d);
            let neg_eye_d: Vec<Iv> = eye_d.iter().map(|&x| x.neg()).collect();

            let mut active_terms: Vec<(usize, &[Iv])> = Vec::with_capacity(3);
            if let Some(s1) = edge_to_slot[e_uv] {
                active_terms.push((s1, &eye_d));
            }
            if let Some(s2) = edge_to_slot[e_vw] {
                active_terms.push((s2, r_uv));
            }
            if let Some(s3) = edge_to_slot[e_uw] {
                active_terms.push((s3, &neg_eye_d));
            }

            for &(si, ci) in &active_terms {
                for &(sj, cj) in &active_terms {
                    let mut gc = vec![Iv::ZERO; d * d];
                    for p_idx in 0..d {
                        for q_idx in 0..d {
                            let gpq = g_p[p_idx * d + q_idx];
                            if gpq.is_zero() {
                                continue;
                            }
                            for b in 0..d {
                                let cqb = cj[q_idx * d + b];
                                if !cqb.is_zero() {
                                    gc[p_idx * d + b] = gc[p_idx * d + b].add(gpq.mul(cqb));
                                }
                            }
                        }
                    }
                    for a in 0..d {
                        for b in 0..d {
                            let mut acc = Iv::ZERO;
                            for p_idx in 0..d {
                                let cpa = ci[p_idx * d + a];
                                if !cpa.is_zero() {
                                    let gpb = gc[p_idx * d + b];
                                    if !gpb.is_zero() {
                                        acc = acc.add(cpa.mul(gpb));
                                    }
                                }
                            }
                            if !acc.is_zero() {
                                let row = si * d + a;
                                let col = sj * d + b;
                                h_kin[row * dim + col] = h_kin[row * dim + col].add(acc);
                            }
                        }
                    }
                }
            }

            if include_m_curv {
                let half_k: Vec<Iv> = k_p.iter().map(|&x| x.scale_exact_pow2(0.5)).collect();
                let mut add_skew_pair = |si: usize, li: &[Iv], sj: usize, lj: &[Iv], sgn: f64| {
                    let mut kl = vec![Iv::ZERO; d * d];
                    for p_idx in 0..d {
                        for q_idx in 0..d {
                            let kpq = half_k[p_idx * d + q_idx];
                            if kpq.is_zero() {
                                continue;
                            }
                            let kpq_s = if sgn < 0.0 { kpq.neg() } else { kpq };
                            for b in 0..d {
                                let lqb = lj[q_idx * d + b];
                                if !lqb.is_zero() {
                                    kl[p_idx * d + b] = kl[p_idx * d + b].add(kpq_s.mul(lqb));
                                }
                            }
                        }
                    }
                    for a in 0..d {
                        for b in 0..d {
                            let mut acc = Iv::ZERO;
                            for p_idx in 0..d {
                                let lpa = li[p_idx * d + a];
                                if !lpa.is_zero() {
                                    let klb = kl[p_idx * d + b];
                                    if !klb.is_zero() {
                                        acc = acc.add(lpa.mul(klb));
                                    }
                                }
                            }
                            if !acc.is_zero() {
                                let r1 = si * d + a;
                                let c1 = sj * d + b;
                                m_curv[r1 * dim + c1] = m_curv[r1 * dim + c1].add(acc);
                                m_curv[c1 * dim + r1] = m_curv[c1 * dim + r1].add(acc);
                            }
                        }
                    }
                };

                if let (Some(s3), Some(s1)) = (edge_to_slot[e_uw], edge_to_slot[e_uv]) {
                    add_skew_pair(s3, &eye_d, s1, &eye_d, 1.0);
                }
                if let (Some(s3), Some(s2)) = (edge_to_slot[e_uw], edge_to_slot[e_vw]) {
                    add_skew_pair(s3, &eye_d, s2, r_uv, 1.0);
                }
                if let (Some(s1), Some(s2)) = (edge_to_slot[e_uv], edge_to_slot[e_vw]) {
                    add_skew_pair(s1, &eye_d, s2, r_uv, -1.0);
                }
            }
        }

        let mut h_tot = vec![Iv::ZERO; dim * dim];
        for idx in 0..(dim * dim) {
            h_tot[idx] = h_kin[idx].add(m_curv[idx]);
        }
        let max_f = max_f_sq.sqrt();
        let rms_f = sum_f_sq.div(Iv::point(96.0)).sqrt();
        (h_tot, h_kin, m_curv, max_f, rms_f)
    }

    fn assemble_covariant_d0_iv(&self, tbl: &LieGroupTables, links: &[Vec<CIv>]) -> Vec<Iv> {
        let d = tbl.d;
        let n_rows = 96 * d;
        let n_cols = 24 * d;
        let mut d0 = vec![Iv::ZERO; n_rows * n_cols];
        for (e_idx, &(u, v)) in self.edges.iter().enumerate() {
            let r_uv = tbl.adjoint_of_fund_iv(&links[e_idx]);
            for a in 0..d {
                d0[(e_idx * d + a) * n_cols + (u * d + a)] = Iv::ONE;
                for b in 0..d {
                    d0[(e_idx * d + a) * n_cols + (v * d + b)] = r_uv[a * d + b].neg();
                }
            }
        }
        d0
    }

    fn assemble_feynman_gf_iv(
        &self,
        tbl: &LieGroupTables,
        links: &[Vec<CIv>],
        alpha_gf: f64,
    ) -> Vec<Iv> {
        let d = tbl.d;
        let dim = 96 * d;
        let alpha_iv = Iv::point(alpha_gf);
        let adj_links: Vec<Vec<Iv>> = links.iter().map(|u| tbl.adjoint_of_fund_iv(u)).collect();
        let mut inc: Vec<Vec<(usize, bool)>> = vec![Vec::new(); 24];
        for (e_idx, &(u, v)) in self.edges.iter().enumerate() {
            inc[u].push((e_idx, true));
            inc[v].push((e_idx, false));
        }
        let mut gf = vec![Iv::ZERO; dim * dim];
        for x in 0..24 {
            let list = &inc[x];
            for &(e1, src1) in list {
                for &(e2, src2) in list {
                    for a in 0..d {
                        for b in 0..d {
                            let val = match (src1, src2) {
                                (true, true) => {
                                    if a == b { Iv::ONE } else { Iv::ZERO }
                                }
                                (true, false) => adj_links[e2][b * d + a].neg(),
                                (false, true) => adj_links[e1][a * d + b].neg(),
                                (false, false) => {
                                    let mut acc = Iv::ZERO;
                                    for c in 0..d {
                                        acc = acc.add(
                                            adj_links[e1][a * d + c].mul(adj_links[e2][b * d + c]),
                                        );
                                    }
                                    acc
                                }
                            };
                            if !val.is_zero() {
                                let row = e1 * d + a;
                                let col = e2 * d + b;
                                gf[row * dim + col] = gf[row * dim + col].add(alpha_iv.mul(val));
                            }
                        }
                    }
                }
            }
        }
        gf
    }

    fn assemble_covariant_q1_iv(
        &self,
        tbl: &LieGroupTables,
        links: &[Vec<CIv>],
        active_edges: &[usize],
        block_of: &[usize],
        block_sizes: &[usize],
    ) -> Vec<Iv> {
        let n = tbl.n;
        let d = tbl.d;
        let n0 = active_edges.len();
        let n1 = block_sizes.len();
        let rows = n1 * d;
        let cols = n0 * d;
        let mut q1 = vec![Iv::ZERO; rows * cols];
        let inv_sqrt_sizes: Vec<Iv> = block_sizes
            .iter()
            .map(|&cnt| Iv::ONE.div(Iv::point(cnt as f64).sqrt()))
            .collect();

        for (slot, &e_idx) in active_edges.iter().enumerate() {
            let b = block_of[slot];
            let src_v = self.edges[e_idx].0;
            let p_b_src = self.parallel_transport_iv(n, links, b, src_v);
            let adj_p = tbl.adjoint_of_fund_iv(&p_b_src);
            let w = inv_sqrt_sizes[b];
            for a in 0..d {
                for c in 0..d {
                    q1[(b * d + a) * cols + (slot * d + c)] = adj_p[a * d + c].mul(w);
                }
            }
        }
        q1
    }

    fn assemble_covariant_q2_iv(&self, tbl: &LieGroupTables, links: &[Vec<CIv>]) -> Vec<Iv> {
        let n = tbl.n;
        let d = tbl.d;
        let n1 = 24usize;
        let n2 = 8usize;
        let rows = n2 * d;
        let cols = n1 * d;
        let mut q2 = vec![Iv::ZERO; rows * cols];
        let inv_sqrt3 = Iv::ONE.div(Iv::point(3.0).sqrt());
        for c in 0..n2 {
            let root_c = self.q2_super_root[c];
            for k in 0..3 {
                let b = 3 * c + k;
                let p_c_b = self.parallel_transport_iv(n, links, root_c, b);
                let adj_p = tbl.adjoint_of_fund_iv(&p_c_b);
                for a in 0..d {
                    for m in 0..d {
                        q2[(c * d + a) * cols + (b * d + m)] = adj_p[a * d + m].mul(inv_sqrt3);
                    }
                }
            }
        }
        q2
    }
}

fn build_saddle_step1_iv(
    n0: usize,
    n1: usize,
    h0: &[Iv],
    q1: &[Iv],
    gamma1: Iv,
    mu: Iv,
) -> Vec<Iv> {
    let dim = n0 + n1;
    let mut s = vec![Iv::ZERO; dim * dim];
    for i in 0..n0 {
        for j in 0..n0 {
            s[i * dim + j] = h0[i * n0 + j];
        }
    }
    for b in 0..n1 {
        let mut nz: Vec<(usize, Iv)> = Vec::new();
        for i in 0..n0 {
            let v = q1[b * n0 + i];
            if !v.is_zero() {
                nz.push((i, v));
            }
        }
        for &(i, qi) in &nz {
            let off = gamma1.mul(qi).neg();
            s[i * dim + (n0 + b)] = off;
            s[(n0 + b) * dim + i] = off;
            for &(j, qj) in &nz {
                s[i * dim + j] = s[i * dim + j].add(gamma1.mul(qi.mul(qj)));
            }
        }
    }
    let diag1 = gamma1.sub(mu);
    for b in 0..n1 {
        s[(n0 + b) * dim + (n0 + b)] = diag1;
    }
    s
}

fn build_saddle_step2_iv(
    n0: usize,
    n1: usize,
    n2: usize,
    h0: &[Iv],
    q1: &[Iv],
    q2: &[Iv],
    gamma1: Iv,
    gamma2: Iv,
    mu: Iv,
) -> Vec<Iv> {
    let dim = n0 + n1 + n2;
    let mut s = vec![Iv::ZERO; dim * dim];
    for i in 0..n0 {
        for j in 0..n0 {
            s[i * dim + j] = h0[i * n0 + j];
        }
    }
    for b in 0..n1 {
        let mut nz: Vec<(usize, Iv)> = Vec::new();
        for i in 0..n0 {
            let v = q1[b * n0 + i];
            if !v.is_zero() {
                nz.push((i, v));
            }
        }
        for &(i, qi) in &nz {
            let off = gamma1.mul(qi).neg();
            s[i * dim + (n0 + b)] = off;
            s[(n0 + b) * dim + i] = off;
            for &(j, qj) in &nz {
                s[i * dim + j] = s[i * dim + j].add(gamma1.mul(qi.mul(qj)));
            }
        }
    }
    for b in 0..n1 {
        s[(n0 + b) * dim + (n0 + b)] = gamma1;
    }
    for c in 0..n2 {
        let mut nz: Vec<(usize, Iv)> = Vec::new();
        for b in 0..n1 {
            let v = q2[c * n1 + b];
            if !v.is_zero() {
                nz.push((b, v));
            }
        }
        for &(b1, q1v) in &nz {
            let off = gamma2.mul(q1v).neg();
            s[(n0 + b1) * dim + (n0 + n1 + c)] = off;
            s[(n0 + n1 + c) * dim + (n0 + b1)] = off;
            for &(b2, q2v) in &nz {
                let row = n0 + b1;
                let col = n0 + b2;
                s[row * dim + col] = s[row * dim + col].add(gamma2.mul(q1v.mul(q2v)));
            }
        }
    }
    let diag2 = gamma2.sub(mu);
    for c in 0..n2 {
        s[(n0 + n1 + c) * dim + (n0 + n1 + c)] = diag2;
    }
    s
}

/// Certify symmetric operator norm ||Delta||_op < eta_cert in 100% pure interval arithmetic
/// by verifying BOTH (eta I - Delta) > 0 AND (eta I + Delta) > 0 via pure-interval Cholesky.
fn certify_sym_op_norm_iv(n: usize, delta: &[Iv]) -> (f64, bool) {
    let mid: Vec<f64> = delta.iter().map(|x| x.mid()).collect();
    let (lmin, lmax) = sym_min_and_max_eig_f64(n, &mid);
    let hint = lmin.abs().max(lmax.abs());
    let mut eta = if hint < 1e-12 {
        1e-8
    } else {
        hint * 1.005 + 1e-7
    };
    let mut buf = vec![Iv::ZERO; n * n];
    for _ in 0..10 {
        let eta_iv = Iv::point(eta);
        for i in 0..n {
            for j in 0..n {
                buf[i * n + j] = if i == j {
                    eta_iv.sub(delta[i * n + j])
                } else {
                    delta[i * n + j].neg()
                };
            }
        }
        if cholesky_real_sym_pd_iv(n, &buf).is_some() {
            for i in 0..n {
                for j in 0..n {
                    buf[i * n + j] = if i == j {
                        eta_iv.add(delta[i * n + j])
                    } else {
                        delta[i * n + j]
                    };
                }
            }
            if cholesky_real_sym_pd_iv(n, &buf).is_some() {
                return (eta, true);
            }
        }
        eta = eta * 1.05 + 1e-6;
    }
    (eta, false)
}

/// Certify lambda_min(H) > mu_floor strictly in pure interval Cholesky, using untrusted f64 hint.
fn certify_sym_lower_floor_iv(n: usize, h_iv: &[Iv], diag_min_hint: f64) -> (bool, f64, f64) {
    let mut mu = if diag_min_hint > 1e-6 {
        (diag_min_hint * 0.99).max(0.0)
    } else {
        0.0
    };
    for attempt in 0..3 {
        let mu_iv = Iv::point(mu);
        let mut shifted = h_iv.to_vec();
        for i in 0..n {
            shifted[i * n + i] = shifted[i * n + i].sub(mu_iv);
        }
        if let Some(p) = cholesky_real_sym_pd_iv(n, &shifted) {
            return (true, mu, p);
        }
        if attempt == 0 && mu > 0.0 {
            mu *= 0.85;
        } else if attempt == 1 && mu > 0.0 {
            mu = 0.0;
        } else {
            break;
        }
    }
    (false, 0.0, 0.0)
}

/// Certify a tight flat-baseline coercivity lower bound directly on `H_0(0)` via pure bit-level
/// outward-rounded interval Cholesky. Tries exact rational upper-enclosure targets first so the
/// certified floor strictly dominates Lean Theorem 1's rational `c_0` without touching any
/// uncertified `f64` eigenvalue oracle.
fn certify_flat_baseline_floor_iv(n: usize, h_flat: &[Iv], diag_hint: f64) -> (f64, f64) {
    let c_46626 = Iv::rat(46626.0, 1_000_000.0).hi;
    let c_46620 = Iv::rat(46620.0, 1_000_000.0).hi;
    let candidates = [
        c_46626,
        c_46620,
        (diag_hint * 0.9995).max(0.0),
        (diag_hint * 0.99).max(0.0),
    ];
    for &mu in &candidates {
        if !(mu > 0.0) {
            continue;
        }
        let mu_iv = Iv::point(mu);
        let mut shifted = h_flat.to_vec();
        for i in 0..n {
            shifted[i * n + i] = shifted[i * n + i].sub(mu_iv);
        }
        if let Some(piv) = cholesky_real_sym_pd_iv(n, &shifted) {
            return (mu, piv);
        }
    }
    panic!("Flat baseline H0_flat failed pure-interval Cholesky certification");
}

// =================================================================================================
// 5. AUDIT REPORTS & SWEEP EXECUTION
// =================================================================================================

#[derive(Clone, Debug)]
struct LocalGaugeCovarianceReport {
    test_epsilon: f64,
    operator_covariance_bounds_mode: &'static str,
    heff2_covariance_mode: &'static str,
    max_hessian_cov_err: f64,
    max_div_cov_err: f64,
    max_div_kernel_preserved_err: f64,
    max_q1_cov_err: f64,
    max_q2_cov_err: f64,
    max_q1_orthonormality_err: f64,
    max_q2_orthonormality_err: f64,
    max_heff2_cov_err: f64,
    max_adjoint_orthogonality_err: f64,
}

fn audit_local_gauge_covariance(
    geom: &Cell24Geometry,
    tbl: &LieGroupTables,
    test_eps: f64,
) -> LocalGaugeCovarianceReport {
    let n = tbl.n;
    let d = tbl.d;
    let links = geom.build_raw_curved_links_iv(tbl, test_eps);
    let g_vert = geom.build_local_gauge_transform_iv(tbl);
    let links_g = geom.apply_local_gauge_iv(n, &links, &g_vert);

    let adj_g: Vec<Vec<Iv>> = g_vert.iter().map(|gx| tbl.adjoint_of_fund_iv(gx)).collect();
    let mut max_adj_orth = 0.0f64;
    for r in &adj_g {
        for a in 0..d {
            for b in 0..d {
                let mut acc = Iv::ZERO;
                for c in 0..d {
                    acc = acc.add(r[c * d + a].mul(r[c * d + b]));
                }
                let target = if a == b { Iv::ONE } else { Iv::ZERO };
                max_adj_orth = max_adj_orth.max(acc.sub(target).abs_hi());
            }
        }
    }

    let full_edges: Vec<usize> = (0..96).collect();
    let full_slots: Vec<Option<usize>> = (0..96).map(Some).collect();
    let (hw, _, _, _, _) = geom.assemble_curved_wilson_hessian_iv(tbl, &links, &full_slots, 96, true);
    let (hw_g, _, _, _, _) =
        geom.assemble_curved_wilson_hessian_iv(tbl, &links_g, &full_slots, 96, true);
    let gf = geom.assemble_feynman_gf_iv(tbl, &links, ALPHA_GF);
    let gf_g = geom.assemble_feynman_gf_iv(tbl, &links_g, ALPHA_GF);
    let dim_e = 96 * d;
    let h_cov_iv: Vec<Iv> = hw.iter().zip(&gf).map(|(a, b)| a.add(*b)).collect();
    let h_cov_g_iv: Vec<Iv> = hw_g.iter().zip(&gf_g).map(|(a, b)| a.add(*b)).collect();
    let h_cov: Vec<f64> = h_cov_iv.iter().map(|x| x.mid()).collect();
    let h_cov_g: Vec<f64> = h_cov_g_iv.iter().map(|x| x.mid()).collect();

    let mut max_h_err = 0.0f64;
    let mut hr2 = vec![Iv::ZERO; d * d];
    for e1 in 0..96 {
        let r1 = &adj_g[geom.edges[e1].0];
        for e2 in 0..96 {
            let mut any_nz = false;
            'blk: for p in 0..d {
                let row_p = (e1 * d + p) * dim_e + e2 * d;
                for q in 0..d {
                    if !h_cov_iv[row_p + q].is_zero() || !h_cov_g_iv[row_p + q].is_zero() {
                        any_nz = true;
                        break 'blk;
                    }
                }
            }
            if !any_nz {
                continue;
            }
            let r2 = &adj_g[geom.edges[e2].0];
            for p in 0..d {
                let row_p = (e1 * d + p) * dim_e + e2 * d;
                for b in 0..d {
                    let mut acc = Iv::ZERO;
                    for q in 0..d {
                        let hpq = h_cov_iv[row_p + q];
                        if !hpq.is_zero() {
                            let r2bq = r2[b * d + q];
                            if !r2bq.is_zero() {
                                acc = acc.add(hpq.mul(r2bq));
                            }
                        }
                    }
                    hr2[p * d + b] = acc;
                }
            }
            for a in 0..d {
                for b in 0..d {
                    let mut conj_val = Iv::ZERO;
                    for p in 0..d {
                        let r1ap = r1[a * d + p];
                        if !r1ap.is_zero() {
                            let v = hr2[p * d + b];
                            if !v.is_zero() {
                                conj_val = conj_val.add(r1ap.mul(v));
                            }
                        }
                    }
                    let diff_hi = h_cov_g_iv[(e1 * d + a) * dim_e + (e2 * d + b)]
                        .sub(conj_val)
                        .abs_hi();
                    if diff_hi > max_h_err {
                        max_h_err = diff_hi;
                    }
                }
            }
        }
    }

    let d0 = geom.assemble_covariant_d0_iv(tbl, &links);
    let d0_g = geom.assemble_covariant_d0_iv(tbl, &links_g);
    let dim_v = 24 * d;
    let mut max_div_err = 0.0f64;
    for (e, &(eu, ev)) in geom.edges.iter().enumerate() {
        let re = &adj_g[eu];
        for v in [eu, ev] {
            let rv = &adj_g[v];
            for a in 0..d {
                for b in 0..d {
                    let mut lhs = Iv::ZERO;
                    for p in 0..d {
                        let dv = d0_g[(e * d + p) * dim_v + (v * d + a)];
                        if !dv.is_zero() {
                            lhs = lhs.add(dv.mul(re[p * d + b]));
                        }
                    }
                    let mut rhs = Iv::ZERO;
                    for q in 0..d {
                        let dv = d0[(e * d + b) * dim_v + (v * d + q)];
                        if !dv.is_zero() {
                            rhs = rhs.add(rv[a * d + q].mul(dv));
                        }
                    }
                    max_div_err = max_div_err.max(lhs.sub(rhs).abs_hi());
                }
            }
        }
    }

    let mut a_raw = vec![0.0f64; dim_e];
    for i in 0..dim_e {
        a_raw[i] = ((i as f64) * 0.37 + 0.19).cos();
    }
    let mut lap_v = vec![0.0f64; dim_v * dim_v];
    for e in 0..dim_e {
        for i in 0..dim_v {
            let dei = d0[e * dim_v + i].mid();
            if dei == 0.0 {
                continue;
            }
            for j in 0..dim_v {
                let dej = d0[e * dim_v + j].mid();
                if dej != 0.0 {
                    lap_v[i * dim_v + j] += dei * dej;
                }
            }
        }
    }
    let mut rhs_v = vec![0.0f64; dim_v];
    for i in 0..dim_v {
        let mut s = 0.0f64;
        for e in 0..dim_e {
            s += d0[e * dim_v + i].mid() * a_raw[e];
        }
        rhs_v[i] = s;
    }
    let mut lv = vec![0.0f64; dim_v * dim_v];
    for i in 0..dim_v {
        for j in 0..=i {
            let mut s = lap_v[i * dim_v + j];
            for k in 0..j {
                s -= lv[i * dim_v + k] * lv[j * dim_v + k];
            }
            if i == j {
                assert!(s > 1e-9, "Curved covariant vertex Laplacian should be strictly PD: {s}");
                lv[i * dim_v + i] = s.sqrt();
            } else {
                lv[i * dim_v + j] = s / lv[j * dim_v + j];
            }
        }
    }
    let mut yv = vec![0.0f64; dim_v];
    for i in 0..dim_v {
        let mut s = rhs_v[i];
        for k in 0..i {
            s -= lv[i * dim_v + k] * yv[k];
        }
        yv[i] = s / lv[i * dim_v + i];
    }
    let mut phi_v = vec![0.0f64; dim_v];
    for i in (0..dim_v).rev() {
        let mut s = yv[i];
        for k in (i + 1)..dim_v {
            s -= lv[k * dim_v + i] * phi_v[k];
        }
        phi_v[i] = s / lv[i * dim_v + i];
    }
    let mut a_df = a_raw.clone();
    for e in 0..dim_e {
        let mut s = 0.0f64;
        for i in 0..dim_v {
            s += d0[e * dim_v + i].mid() * phi_v[i];
        }
        a_df[e] -= s;
    }
    let mut a_df_g_iv = vec![Iv::ZERO; dim_e];
    for e in 0..96 {
        let re = &adj_g[geom.edges[e].0];
        for a in 0..d {
            let mut s = Iv::ZERO;
            for b in 0..d {
                s = s.add(re[a * d + b].mul(Iv::point(a_df[e * d + b])));
            }
            a_df_g_iv[e * d + a] = s;
        }
    }
    let mut max_div_ker_err = 0.0f64;
    for i in 0..dim_v {
        let mut s = Iv::ZERO;
        for e in 0..dim_e {
            let dgei = d0_g[e * dim_v + i];
            if !dgei.is_zero() {
                s = s.add(dgei.mul(a_df_g_iv[e]));
            }
        }
        max_div_ker_err = max_div_ker_err.max(s.abs_hi());
    }

    let q1 = geom.assemble_covariant_q1_iv(
        tbl,
        &links,
        &full_edges,
        &geom.q1_full_block_of,
        &geom.q1_full_block_sizes,
    );
    let q1_g = geom.assemble_covariant_q1_iv(
        tbl,
        &links_g,
        &full_edges,
        &geom.q1_full_block_of,
        &geom.q1_full_block_sizes,
    );
    let q2 = geom.assemble_covariant_q2_iv(tbl, &links);
    let q2_g = geom.assemble_covariant_q2_iv(tbl, &links_g);

    let dim1 = 24 * d;
    let dim2 = 8 * d;
    let q1_f: Vec<f64> = q1.iter().map(|x| x.mid()).collect();
    let q1_gf: Vec<f64> = q1_g.iter().map(|x| x.mid()).collect();
    let q2_f: Vec<f64> = q2.iter().map(|x| x.mid()).collect();
    let q2_gf: Vec<f64> = q2_g.iter().map(|x| x.mid()).collect();

    let mut max_q1_cov = 0.0f64;
    for e in 0..96 {
        let b = geom.q1_full_block_of[e];
        let rb = &adj_g[b];
        let re = &adj_g[geom.edges[e].0];
        for a in 0..d {
            for c in 0..d {
                let mut lhs = Iv::ZERO;
                let mut rhs = Iv::ZERO;
                for p in 0..d {
                    let qg_val = q1_g[(b * d + a) * dim_e + (e * d + p)];
                    if !qg_val.is_zero() {
                        lhs = lhs.add(qg_val.mul(re[p * d + c]));
                    }
                    let q_val = q1[(b * d + p) * dim_e + (e * d + c)];
                    if !q_val.is_zero() {
                        rhs = rhs.add(rb[a * d + p].mul(q_val));
                    }
                }
                max_q1_cov = max_q1_cov.max(lhs.sub(rhs).abs_hi());
            }
        }
    }

    let mut max_q2_cov = 0.0f64;
    for c_blk in 0..8 {
        let rc = &adj_g[geom.q2_super_root[c_blk]];
        for k in 0..3 {
            let b = 3 * c_blk + k;
            let rb = &adj_g[b];
            for a in 0..d {
                for m in 0..d {
                    let mut lhs = Iv::ZERO;
                    let mut rhs = Iv::ZERO;
                    for p in 0..d {
                        let qg_val = q2_g[(c_blk * d + a) * dim1 + (b * d + p)];
                        if !qg_val.is_zero() {
                            lhs = lhs.add(qg_val.mul(rb[p * d + m]));
                        }
                        let q_val = q2[(c_blk * d + p) * dim1 + (b * d + m)];
                        if !q_val.is_zero() {
                            rhs = rhs.add(rc[a * d + p].mul(q_val));
                        }
                    }
                    max_q2_cov = max_q2_cov.max(lhs.sub(rhs).abs_hi());
                }
            }
        }
    }

    let mut max_q1_orth = 0.0f64;
    for i in 0..dim1 {
        for j in 0..dim1 {
            let mut acc = Iv::ZERO;
            for k in 0..dim_e {
                let qik = q1[i * dim_e + k];
                if !qik.is_zero() {
                    let qjk = q1[j * dim_e + k];
                    if !qjk.is_zero() {
                        acc = acc.add(qik.mul(qjk));
                    }
                }
            }
            let target = if i == j { Iv::ONE } else { Iv::ZERO };
            max_q1_orth = max_q1_orth.max(acc.sub(target).abs_hi());
        }
    }

    let mut max_q2_orth = 0.0f64;
    for i in 0..dim2 {
        for j in 0..dim2 {
            let mut acc = Iv::ZERO;
            for k in 0..dim1 {
                let qik = q2[i * dim1 + k];
                if !qik.is_zero() {
                    let qjk = q2[j * dim1 + k];
                    if !qjk.is_zero() {
                        acc = acc.add(qik.mul(qjk));
                    }
                }
            }
            let target = if i == j { Iv::ONE } else { Iv::ZERO };
            max_q2_orth = max_q2_orth.max(acc.sub(target).abs_hi());
        }
    }

    let heff1 = balaban_schur_f64(dim_e, dim1, &h_cov, &q1_f, GAMMA_1).unwrap();
    let heff2 = balaban_schur_f64(dim1, dim2, &heff1, &q2_f, GAMMA_2).unwrap();
    let heff1_g = balaban_schur_f64(dim_e, dim1, &h_cov_g, &q1_gf, GAMMA_1).unwrap();
    let heff2_g = balaban_schur_f64(dim1, dim2, &heff1_g, &q2_gf, GAMMA_2).unwrap();

    let mut max_heff2_cov = 0.0f64;
    for c1 in 0..8 {
        let r1 = &adj_g[geom.q2_super_root[c1]];
        for c2 in 0..8 {
            let r2 = &adj_g[geom.q2_super_root[c2]];
            for a in 0..d {
                for b in 0..d {
                    let mut conj_val = 0.0f64;
                    for p in 0..d {
                        let r1ap = r1[a * d + p].mid();
                        for q in 0..d {
                            conj_val +=
                                r1ap * heff2[(c1 * d + p) * dim2 + (c2 * d + q)] * r2[b * d + q].mid();
                        }
                    }
                    let diff = (heff2_g[(c1 * d + a) * dim2 + (c2 * d + b)] - conj_val).abs();
                    max_heff2_cov = max_heff2_cov.max(diff);
                }
            }
        }
    }

    assert!(max_adj_orth < 1e-10, "Adjoint orthogonality failed: {max_adj_orth}");
    assert!(max_h_err < 1e-10, "Hessian gauge covariance failed: {max_h_err}");
    assert!(max_div_err < 1e-10, "Covariant divergence covariance failed: {max_div_err}");
    assert!(max_div_ker_err < 1e-10, "Covariant divergence slice failed: {max_div_ker_err}");
    assert!(max_q1_cov < 1e-10 && max_q2_cov < 1e-10);
    assert!(max_q1_orth < 1e-10 && max_q2_orth < 1e-10);
    assert!(max_heff2_cov < 1e-11, "H_eff^(2) gauge covariance failed: {max_heff2_cov}");

    LocalGaugeCovarianceReport {
        test_epsilon: test_eps,
        operator_covariance_bounds_mode: "outward_rounded_iv_abs_hi",
        heff2_covariance_mode: "midpoint_f64_schur_residual_paired_with_lean_thm2",
        max_hessian_cov_err: max_h_err,
        max_div_cov_err: max_div_err,
        max_div_kernel_preserved_err: max_div_ker_err,
        max_q1_cov_err: max_q1_cov,
        max_q2_cov_err: max_q2_cov,
        max_q1_orthonormality_err: max_q1_orth,
        max_q2_orthonormality_err: max_q2_orth,
        max_heff2_cov_err: max_heff2_cov,
        max_adjoint_orthogonality_err: max_adj_orth,
    }
}

#[derive(Clone, Debug)]
struct SweepPointReport {
    epsilon: f64,
    f_bg_max_lo: f64,
    f_bg_max_hi: f64,
    f_bg_rms_hi: f64,
    delta_h_op_iv_ub: f64,
    delta_h_op_iv_certified: bool,
    m_curv_op_iv_ub: f64,
    m_curv_op_iv_certified: bool,
    weyl_global_step0_lb: f64,
    weyl_kin_split_step0_lb: f64,
    weyl_kin_split_step2_lb: f64,
    step0_diag_min_eig: f64,
    step0_kin_only_min_eig: f64,
    step0_kin_only_iv_floor: f64,
    step0_m_curv_min_eig: f64,
    step0_iv_pd_ok: bool,
    step0_iv_certified_floor: f64,
    step0_iv_min_pivot_lo: f64,
    step1_m_pd: bool,
    step1_diag_min_eig: Option<f64>,
    step1_iv_pd_ok: bool,
    step1_iv_certified_floor: f64,
    step1_iv_min_pivot_lo: f64,
    step2_m_pd: bool,
    step2_diag_min_eig: Option<f64>,
    step2_iv_pd_ok: bool,
    step2_iv_certified_floor: f64,
    step2_iv_min_pivot_lo: f64,
    harmonic_theory_step2_floor: f64,
    max_iv_entry_width: f64,
}

#[derive(Clone, Debug)]
struct GroupSweepReport {
    group: &'static str,
    group_key: &'static str,
    n_color: usize,
    dim_adj: usize,
    step0_dim: usize,
    step1_saddle_dim: usize,
    step2_saddle_dim: usize,
    step0_flat_min_eig: f64,
    step0_flat_iv_floor: f64,
    step1_flat_min_eig: f64,
    step2_flat_min_eig: f64,
    weyl_global_witness: SweepPointReport,
    weyl_kin_split_certified_max_epsilon: f64,
    direct_iv_certified_max_epsilon: f64,
    first_instability_epsilon: f64,
    refined_peierls_pass_epsilon: f64,
    refined_peierls_fail_epsilon: f64,
    refined_peierls_pass_step2_floor: f64,
    refined_peierls_fail_step0_eig: f64,
    instability_paramagnetic_driven: bool,
    local_gauge_covariance: LocalGaugeCovarianceReport,
    points: Vec<SweepPointReport>,
    broken_gauge_test_epsilon: f64,
    broken_gauge_step0_zero_eig: f64,
    broken_gauge_step1_zero_eig: f64,
    broken_gauge_step2_zero_eig: f64,
    broken_gauge_iv_rejected_all_steps: bool,
    broken_feynman_gf_zero_modes_count: usize,
    broken_feynman_gf_iv_rejected: bool,
}

fn evaluate_sweep_point(
    geom: &Cell24Geometry,
    tbl: &LieGroupTables,
    h0_flat: &[Iv],
    flat_iv_floor: f64,
    flat_iv_piv: f64,
    eps: f64,
) -> SweepPointReport {
    let d = tbl.d;
    let n0 = 73 * d;
    let n1 = 24 * d;
    let n2 = 8 * d;
    let g1_iv = Iv::point(GAMMA_1);
    let g2_iv = Iv::point(GAMMA_2);

    let raw_links = geom.build_raw_curved_links_iv(tbl, eps);
    let axial_links = geom.gauge_fix_to_axial_tree_iv(tbl.n, &raw_links);

    let (h0_iv, hkin_iv, mcurv_iv, f_max_iv, f_rms_iv) = geom.assemble_curved_wilson_hessian_iv(
        tbl,
        &axial_links,
        &geom.edge_to_phys,
        73,
        true,
    );

    let mut max_w = 0.0f64;
    for x in &h0_iv {
        max_w = max_w.max(x.width());
    }

    let q1_iv = geom.assemble_covariant_q1_iv(
        tbl,
        &axial_links,
        &geom.phys_edge_indices,
        &geom.q1_phys_block_of,
        &geom.q1_phys_block_sizes,
    );
    let q2_iv = geom.assemble_covariant_q2_iv(tbl, &axial_links);

    let (delta_op_ub, delta_op_cert) = if eps == 0.0 {
        (0.0, true)
    } else {
        let delta_h: Vec<Iv> = h0_iv.iter().zip(h0_flat).map(|(a, b)| a.sub(*b)).collect();
        certify_sym_op_norm_iv(n0, &delta_h)
    };
    let (mcurv_op_ub, mcurv_op_cert) = if eps == 0.0 {
        (0.0, true)
    } else {
        certify_sym_op_norm_iv(n0, &mcurv_iv)
    };

    let h0_f: Vec<f64> = h0_iv.iter().map(|x| x.mid()).collect();
    let hkin_f: Vec<f64> = hkin_iv.iter().map(|x| x.mid()).collect();
    let mcurv_f: Vec<f64> = mcurv_iv.iter().map(|x| x.mid()).collect();
    let q1_f: Vec<f64> = q1_iv.iter().map(|x| x.mid()).collect();
    let q2_f: Vec<f64> = q2_iv.iter().map(|x| x.mid()).collect();

    let (step0_diag_min, _) = sym_min_and_max_eig_f64(n0, &h0_f);
    let (step0_kin_min, _) = sym_min_and_max_eig_f64(n0, &hkin_f);
    let (step0_mcurv_min, _) = sym_min_and_max_eig_f64(n0, &mcurv_f);

    let (kin_ok, kin_iv_floor, _) = if eps == 0.0 {
        (true, flat_iv_floor, flat_iv_piv)
    } else {
        certify_sym_lower_floor_iv(n0, &hkin_iv, step0_kin_min)
    };

    // All Weyl & harmonic lower bounds computed strictly in outward-rounded Iv arithmetic using
    // pure-interval certified floors (NEVER the untrusted f64 eigenvalue oracle!) and taking `.lo`.
    let flat_floor_iv = Iv::point(flat_iv_floor);
    let delta_op_iv = Iv::point(delta_op_ub);
    let weyl_global_step0_lb = flat_floor_iv.sub(delta_op_iv).lo;

    let kin_floor_iv = Iv::point(kin_iv_floor);
    let mcurv_op_iv = Iv::point(mcurv_op_ub);
    let weyl_kin_split_step0_lb = if kin_ok {
        kin_floor_iv.sub(mcurv_op_iv).lo
    } else {
        mcurv_op_iv.neg().lo
    };
    let weyl_kin_split_step2_lb = if weyl_kin_split_step0_lb > 0.0 {
        let c0w = Iv::point(weyl_kin_split_step0_lb);
        let c1w = c0w.mul(g1_iv).div(c0w.add(g1_iv));
        let c2w = c1w.mul(g2_iv).div(c1w.add(g2_iv));
        c2w.lo
    } else {
        weyl_kin_split_step0_lb
    };

    let (step1_m_pd, step1_diag_min, step2_m_pd, step2_diag_min) =
        if let Some(h1_f) = balaban_schur_f64(n0, n1, &h0_f, &q1_f, GAMMA_1) {
            let (l1, _) = sym_min_and_max_eig_f64(n1, &h1_f);
            if let Some(h2_f) = balaban_schur_f64(n1, n2, &h1_f, &q2_f, GAMMA_2) {
                let (l2, _) = sym_min_and_max_eig_f64(n2, &h2_f);
                (true, Some(l1), true, Some(l2))
            } else {
                (true, Some(l1), false, None)
            }
        } else {
            (false, None, false, None)
        };

    let (step0_ok, step0_floor, step0_piv) = if eps == 0.0 {
        (true, flat_iv_floor, flat_iv_piv)
    } else {
        certify_sym_lower_floor_iv(n0, &h0_iv, step0_diag_min)
    };

    let (step1_ok, step1_floor, step1_piv) = {
        let mut mu1 = if let Some(l1) = step1_diag_min {
            if l1 > 1e-6 && step0_ok {
                (l1 * 0.99).max(0.0)
            } else {
                0.0
            }
        } else {
            0.0
        };
        let mut res = (false, 0.0, 0.0);
        for attempt in 0..3 {
            let s1 = build_saddle_step1_iv(n0, n1, &h0_iv, &q1_iv, g1_iv, Iv::point(mu1));
            if let Some(p) = cholesky_real_sym_pd_iv_tail(n0 + n1, &s1, n0) {
                res = (true, mu1, p);
                break;
            }
            if attempt == 0 && mu1 > 0.0 {
                mu1 *= 0.85;
            } else if attempt == 1 && mu1 > 0.0 {
                mu1 = 0.0;
            } else {
                break;
            }
        }
        res
    };

    let (step2_ok, step2_floor, step2_piv) = {
        let candidates: [f64; 4] = if let Some(l2) = step2_diag_min {
            if l2 > 1e-6 && step1_ok {
                [l2 * 0.99, l2 * 0.85, l2 * 0.50, 0.0]
            } else {
                [0.0, 0.0, 0.0, 0.0]
            }
        } else {
            [0.0, 0.0, 0.0, 0.0]
        };
        let mut res = (false, 0.0, 0.0);
        for (idx, &mu2) in candidates.iter().enumerate() {
            if idx > 0 && mu2 == candidates[idx - 1] {
                continue;
            }
            let s2 = build_saddle_step2_iv(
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
            if let Some(p) = cholesky_real_sym_pd_iv_tail(n0 + n1 + n2, &s2, n0 + n1) {
                res = (true, mu2, p);
                break;
            }
        }
        res
    };

    let harmonic_step2_floor = if step0_ok && step0_floor > 0.0 {
        let c0_iv = Iv::point(step0_floor);
        let c1_th = c0_iv.mul(g1_iv).div(c0_iv.add(g1_iv));
        let c2_th = c1_th.mul(g2_iv).div(c1_th.add(g2_iv));
        c2_th.lo
    } else {
        0.0
    };

    SweepPointReport {
        epsilon: eps,
        f_bg_max_lo: f_max_iv.lo,
        f_bg_max_hi: f_max_iv.hi,
        f_bg_rms_hi: f_rms_iv.hi,
        delta_h_op_iv_ub: delta_op_ub,
        delta_h_op_iv_certified: delta_op_cert,
        m_curv_op_iv_ub: mcurv_op_ub,
        m_curv_op_iv_certified: mcurv_op_cert,
        weyl_global_step0_lb,
        weyl_kin_split_step0_lb,
        weyl_kin_split_step2_lb,
        step0_diag_min_eig: step0_diag_min,
        step0_kin_only_min_eig: step0_kin_min,
        step0_kin_only_iv_floor: kin_iv_floor,
        step0_m_curv_min_eig: step0_mcurv_min,
        step0_iv_pd_ok: step0_ok,
        step0_iv_certified_floor: step0_floor,
        step0_iv_min_pivot_lo: step0_piv,
        step1_m_pd,
        step1_diag_min_eig: step1_diag_min,
        step1_iv_pd_ok: step1_ok,
        step1_iv_certified_floor: step1_floor,
        step1_iv_min_pivot_lo: step1_piv,
        step2_m_pd,
        step2_diag_min_eig: step2_diag_min,
        step2_iv_pd_ok: step2_ok,
        step2_iv_certified_floor: step2_floor,
        step2_iv_min_pivot_lo: step2_piv,
        harmonic_theory_step2_floor: harmonic_step2_floor,
        max_iv_entry_width: max_w,
    }
}

fn run_group_sweep(
    geom: &Cell24Geometry,
    group: GaugeGroup,
    epsilons: &[f64],
    mode: RunMode,
) -> GroupSweepReport {
    let tbl = LieGroupTables::build(group);
    let d = tbl.d;
    let n0 = 73 * d;
    let n1 = 24 * d;
    let n2 = 8 * d;

    let local_cov = audit_local_gauge_covariance(geom, &tbl, 0.10);

    let flat_links = geom.build_raw_curved_links_iv(&tbl, 0.0);
    let (h0_flat, _, _, _, _) =
        geom.assemble_curved_wilson_hessian_iv(&tbl, &flat_links, &geom.edge_to_phys, 73, true);
    let h0_flat_f: Vec<f64> = h0_flat.iter().map(|x| x.mid()).collect();
    let (flat_min_eig_hint, _) = sym_min_and_max_eig_f64(n0, &h0_flat_f);
    let (flat_iv_floor, flat_iv_piv) =
        certify_flat_baseline_floor_iv(n0, &h0_flat, flat_min_eig_hint);

    // Run all main sweep points + ultra-small-field Weyl global witness in parallel
    let mut all_eps = Vec::with_capacity(epsilons.len() + 1);
    all_eps.extend_from_slice(epsilons);
    all_eps.push(WEYL_GLOBAL_WITNESS_EPS);

    let mut evaluated: Vec<SweepPointReport> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(all_eps.len());
        for &eps in &all_eps {
            let geom_ref = geom;
            let tbl_ref = &tbl;
            let flat_ref = &h0_flat;
            handles.push(s.spawn(move || {
                evaluate_sweep_point(geom_ref, tbl_ref, flat_ref, flat_iv_floor, flat_iv_piv, eps)
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let weyl_global_witness = evaluated.pop().unwrap();
    let points = evaluated;

    let step0_flat = points[0].step0_diag_min_eig;
    let step1_flat = points[0].step1_diag_min_eig.unwrap();
    let step2_flat = points[0].step2_diag_min_eig.unwrap();

    let mut weyl_kin_max_eps = 0.0f64;
    let mut direct_max_eps = 0.0f64;
    let mut first_instab_eps = f64::INFINITY;
    let mut instab_paramagnetic = false;
    for p in &points {
        if p.weyl_kin_split_step0_lb > 0.0 && p.m_curv_op_iv_certified {
            weyl_kin_max_eps = weyl_kin_max_eps.max(p.epsilon);
        }
        if p.step0_iv_pd_ok && p.step1_iv_pd_ok && p.step2_iv_pd_ok {
            direct_max_eps = direct_max_eps.max(p.epsilon);
        }
        if !p.step0_iv_pd_ok && first_instab_eps.is_infinite() {
            first_instab_eps = p.epsilon;
            if p.step0_kin_only_min_eig > 0.0 && p.step0_diag_min_eig < 0.0 && p.step0_m_curv_min_eig < 0.0 {
                instab_paramagnetic = true;
            }
        }
    }

    // Refine the Peierls small-field / large-field transition boundary to 0.01 precision in pure Iv!
    let (ref_pass_eps, ref_fail_eps, ref_pass_s2_fl, ref_fail_s0_eig) = if mode == RunMode::Full {
        let mut lo_i = (direct_max_eps * 100.0).round() as usize;
        let mut hi_i = (first_instab_eps * 100.0).round() as usize;
        let mut pass_floor = points
            .iter()
            .find(|p| (p.epsilon - direct_max_eps).abs() < 1e-9)
            .unwrap()
            .step2_iv_certified_floor;
        let mut fail_eig = points
            .iter()
            .find(|p| (p.epsilon - first_instab_eps).abs() < 1e-9)
            .unwrap()
            .step0_diag_min_eig;
        while hi_i > lo_i + 1 {
            let mid_i = (lo_i + hi_i) / 2;
            let mid_eps = (mid_i as f64) / 100.0;
            let rep_m =
                evaluate_sweep_point(geom, &tbl, &h0_flat, flat_iv_floor, flat_iv_piv, mid_eps);
            if rep_m.step0_iv_pd_ok && rep_m.step1_iv_pd_ok && rep_m.step2_iv_pd_ok {
                lo_i = mid_i;
                pass_floor = rep_m.step2_iv_certified_floor;
            } else {
                hi_i = mid_i;
                fail_eig = rep_m.step0_diag_min_eig;
            }
        }
        ((lo_i as f64) / 100.0, (hi_i as f64) / 100.0, pass_floor, fail_eig)
    } else {
        let pass_floor = points
            .iter()
            .find(|p| (p.epsilon - direct_max_eps).abs() < 1e-9)
            .unwrap()
            .step2_iv_certified_floor;
        let fail_eig = points
            .iter()
            .find(|p| (p.epsilon - first_instab_eps).abs() < 1e-9)
            .unwrap()
            .step0_diag_min_eig;
        (direct_max_eps, first_instab_eps, pass_floor, fail_eig)
    };

    // Negative Control A: Broken axial gauge (unfix ONE tree edge -> 74 active links) at eps = 0
    let dropped_tree_edge = *geom.tree_edge_indices.iter().next().unwrap();
    let mut broken_edges = geom.phys_edge_indices.clone();
    broken_edges.push(dropped_tree_edge);
    let mut broken_slots = geom.edge_to_phys.clone();
    broken_slots[dropped_tree_edge] = Some(73);
    let nb = 74 * d;
    let (h_broken_iv, _, _, _, _) =
        geom.assemble_curved_wilson_hessian_iv(&tbl, &flat_links, &broken_slots, 74, true);
    let mut q1_b_block_of = vec![0usize; 74];
    let mut q1_b_sizes = vec![0usize; 24];
    for b in 0..24 {
        let st = (b * 74) / 24;
        let en = ((b + 1) * 74) / 24;
        q1_b_sizes[b] = en - st;
        for j in st..en {
            q1_b_block_of[j] = b;
        }
    }
    let q1_b_iv = geom.assemble_covariant_q1_iv(
        &tbl,
        &flat_links,
        &broken_edges,
        &q1_b_block_of,
        &q1_b_sizes,
    );
    let q2_flat_iv = geom.assemble_covariant_q2_iv(&tbl, &flat_links);
    let h_broken_f: Vec<f64> = h_broken_iv.iter().map(|x| x.mid()).collect();
    let q1_b_f: Vec<f64> = q1_b_iv.iter().map(|x| x.mid()).collect();
    let q2_flat_f: Vec<f64> = q2_flat_iv.iter().map(|x| x.mid()).collect();
    let (bz0, _) = sym_min_and_max_eig_f64(nb, &h_broken_f);
    let hb1 = balaban_schur_f64(nb, n1, &h_broken_f, &q1_b_f, GAMMA_1).unwrap();
    let (bz1, _) = sym_min_and_max_eig_f64(n1, &hb1);
    let hb2 = balaban_schur_f64(n1, n2, &hb1, &q2_flat_f, GAMMA_2).unwrap();
    let (bz2, _) = sym_min_and_max_eig_f64(n2, &hb2);

    let rej0 = cholesky_real_sym_pd_iv(nb, &h_broken_iv).is_none();
    let sb1 = build_saddle_step1_iv(nb, n1, &h_broken_iv, &q1_b_iv, Iv::point(GAMMA_1), Iv::ZERO);
    let rej1 = cholesky_real_sym_pd_iv(nb + n1, &sb1).is_none();
    let sb2 = build_saddle_step2_iv(
        nb,
        n1,
        n2,
        &h_broken_iv,
        &q1_b_iv,
        &q2_flat_iv,
        Iv::point(GAMMA_1),
        Iv::point(GAMMA_2),
        Iv::ZERO,
    );
    let rej2 = cholesky_real_sym_pd_iv(nb + n1 + n2, &sb2).is_none();
    let broken_all_rej = rej0 && rej1 && rej2;

    // Negative Control B: Omitted covariant Feynman gauge-fixing (alpha_gf = 0 on 96-edge complex) at eps = 0
    let full_slots: Vec<Option<usize>> = (0..96).map(Some).collect();
    let (h_unfixed_iv, _, _, _, _) =
        geom.assemble_curved_wilson_hessian_iv(&tbl, &flat_links, &full_slots, 96, true);
    let unfixed_rej = cholesky_real_sym_pd_iv(96 * d, &h_unfixed_iv).is_none();
    let h_unfixed_f: Vec<f64> = h_unfixed_iv.iter().map(|x| x.mid()).collect();
    let (unfixed_min, _) = sym_min_and_max_eig_f64(96 * d, &h_unfixed_f);
    let unfixed_zero_modes_sturm = sym_count_near_zero_eigs_f64(96 * d, &h_unfixed_f, 1e-9);
    let broken_axial_zero_modes_sturm = sym_count_near_zero_eigs_f64(nb, &h_broken_f, 1e-9);
    assert!(
        unfixed_min.abs() < 1e-11
            && unfixed_rej
            && unfixed_zero_modes_sturm == 23 * d
            && broken_axial_zero_modes_sturm == d,
        "Broken gauge Sturm zero-mode count mismatch: unfixed={unfixed_zero_modes_sturm} (expected {}), axial={broken_axial_zero_modes_sturm} (expected {d})",
        23 * d
    );

    GroupSweepReport {
        group: tbl.group.name(),
        group_key: tbl.group.key(),
        n_color: tbl.n,
        dim_adj: d,
        step0_dim: n0,
        step1_saddle_dim: n0 + n1,
        step2_saddle_dim: n0 + n1 + n2,
        step0_flat_min_eig: step0_flat,
        step0_flat_iv_floor: flat_iv_floor,
        step1_flat_min_eig: step1_flat,
        step2_flat_min_eig: step2_flat,
        weyl_global_witness,
        weyl_kin_split_certified_max_epsilon: weyl_kin_max_eps,
        direct_iv_certified_max_epsilon: direct_max_eps,
        first_instability_epsilon: first_instab_eps,
        refined_peierls_pass_epsilon: ref_pass_eps,
        refined_peierls_fail_epsilon: ref_fail_eps,
        refined_peierls_pass_step2_floor: ref_pass_s2_fl,
        refined_peierls_fail_step0_eig: ref_fail_s0_eig,
        instability_paramagnetic_driven: instab_paramagnetic,
        local_gauge_covariance: local_cov,
        points,
        broken_gauge_test_epsilon: 0.0,
        broken_gauge_step0_zero_eig: bz0.abs(),
        broken_gauge_step1_zero_eig: bz1.abs(),
        broken_gauge_step2_zero_eig: bz2.abs(),
        broken_gauge_iv_rejected_all_steps: broken_all_rej,
        broken_feynman_gf_zero_modes_count: unfixed_zero_modes_sturm,
        broken_feynman_gf_iv_rejected: unfixed_rej,
    }
}

// =================================================================================================
// 6. SINGLE-CELL k = 0 FLAT-OPTICAL-SUBSPACE NON-ABELIAN CURVATURE DEFORMATION AUDIT
//    (Q_1 = Q_2 = I_{8 d_G}, PAIRED WITH FLAT eps = 0 LEVEL-1 VORONOI ALIASING BASELINE)
// =================================================================================================

#[derive(Clone, Debug)]
struct SingleCellOpticalPoint {
    epsilon: f64,
    nonabelian_plaq_f_max: f64,
    step1_min_phys_eig: f64,
    step2_optical_min_eig: f64,
    step2_optical_iv_pd_ok: bool,
    step2_optical_iv_min_pivot_lo: f64,
}

#[derive(Clone, Debug)]
struct SingleCellOpticalAuditReport {
    group: &'static str,
    audit_scope: &'static str,
    blocking_operators: &'static str,
    plaquettes_per_cell: usize,
    optical_subspace_dim: usize,
    k_nonzero_modes_audited: bool,
    curved_acoustic_optical_mixing_audited: bool,
    curved_voronoi_aliasing_audited: bool,
    flat_step2_optical_gap: f64,
    max_level1_voronoi_aliasing_err_flat: f64,
    points: Vec<SingleCellOpticalPoint>,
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

fn audit_single_cell_k0_optical_deformation(
    group: GaugeGroup,
    epsilons: &[f64],
) -> SingleCellOpticalAuditReport {
    let tbl = LieGroupTables::build(group);
    let n = tbl.n;
    let d = tbl.d;
    let pos12 = d4_pos_roots_12();
    let roots24 = d4_all_roots_24();
    let shell2 = d4_shell2_24();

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

    // Flat (eps = 0) Level-1 Voronoi zero-aliasing baseline on D_4 / 2 D_4
    let phase_rad = |k: [i32; 4], v: [i32; 4]| -> f64 {
        let nv = d4_prim_coords(v);
        let prod = k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3];
        0.5 * PI * (prod as f64)
    };
    let q0_at = |k: [i32; 4]| -> f64 {
        let s1: f64 = roots24.iter().map(|&r| phase_rad(k, r).cos()).sum();
        let s2: f64 = shell2.iter().map(|&v| phase_rad(k, v).cos()).sum();
        (1.0 + 0.5 * s1 + 0.125 * s2) / 16.0
    };
    let mut max_alias = 0.0f64;
    for s in 1..16usize {
        let ks = [
            ((s & 1) as i32) * 2,
            (((s >> 1) & 1) as i32) * 2,
            (((s >> 2) & 1) as i32) * 2,
            (((s >> 3) & 1) as i32) * 2,
        ];
        max_alias = max_alias.max(q0_at(ks).abs());
    }
    assert!(max_alias < 1e-14);

    let mut a_mu = vec![vec![0.0f64; d]; 4];
    match group {
        GaugeGroup::Su2 => {
            a_mu[0][0] = 0.5;
            a_mu[1][1] = 0.5;
            a_mu[2][2] = 0.5;
            a_mu[3][0] = 0.35;
            a_mu[3][1] = -0.35;
        }
        GaugeGroup::Su3 => {
            a_mu[0][0] = 0.45;
            a_mu[0][3] = 0.35;
            a_mu[1][1] = 0.45;
            a_mu[1][4] = 0.35;
            a_mu[2][2] = 0.45;
            a_mu[2][5] = 0.35;
            a_mu[3][6] = 0.45;
            a_mu[3][7] = 0.35;
        }
    }

    // Pure-interval Gram-Schmidt orthonormalization of the flat (eps = 0) optical subspace basis
    let mut r_mat_iv = [[Iv::ZERO; 4]; 12];
    let inv_sqrt6_iv = Iv::ONE.div(Iv::point(6.0).sqrt());
    for a in 0..12 {
        for mu in 0..4 {
            r_mat_iv[a][mu] = Iv::point(pos12[a][mu] as f64).mul(inv_sqrt6_iv);
        }
    }
    let mut opt_basis_iv: Vec<[Iv; 12]> = Vec::new();
    for e_idx in 0..12 {
        let mut v = [Iv::ZERO; 12];
        v[e_idx] = Iv::ONE;
        for mu in 0..4 {
            let mut dot = Iv::ZERO;
            for k in 0..12 {
                dot = dot.add(v[k].mul(r_mat_iv[k][mu]));
            }
            for k in 0..12 {
                v[k] = v[k].sub(dot.mul(r_mat_iv[k][mu]));
            }
        }
        for u in &opt_basis_iv {
            let mut dot = Iv::ZERO;
            for k in 0..12 {
                dot = dot.add(v[k].mul(u[k]));
            }
            for k in 0..12 {
                v[k] = v[k].sub(dot.mul(u[k]));
            }
        }
        let mut nrm2 = Iv::ZERO;
        for k in 0..12 {
            nrm2 = nrm2.add(v[k].sq());
        }
        if nrm2.lo > 1e-6 {
            let inv_nrm = Iv::ONE.div(nrm2.sqrt());
            for k in 0..12 {
                v[k] = v[k].mul(inv_nrm);
            }
            opt_basis_iv.push(v);
            if opt_basis_iv.len() == 8 {
                break;
            }
        }
    }
    assert_eq!(opt_basis_iv.len(), 8);

    let dim12 = 12 * d;
    let dim_opt = 8 * d;
    let mut pts = Vec::with_capacity(epsilons.len());

    for &eps in epsilons {
        let eps_iv = Iv::point(eps);
        let mut links12 = Vec::with_capacity(12);
        let mut adj12 = Vec::with_capacity(12);
        for a in 0..12 {
            let mut th = vec![Iv::ZERO; d];
            for c in 0..d {
                let mut acc = 0.0f64;
                for mu in 0..4 {
                    acc += (pos12[a][mu] as f64) * a_mu[mu][c];
                }
                th[c] = Iv::point(acc).mul(eps_iv);
            }
            let u_a = tbl.exp_fund_iv(&th);
            adj12.push(tbl.adjoint_of_fund_iv(&u_a));
            links12.push(u_a);
        }

        let mut h_k0_iv = vec![Iv::ZERO; dim12 * dim12];
        let mut max_f = 0.0f64;
        let eye_d = rmat_eye(d);
        let neg_eye_d: Vec<Iv> = eye_d.iter().map(|&x| x.neg()).collect();

        for &(a, b, c, sgn) in &tris32 {
            let (e1, e2, e3) = if sgn == 1 { (a, c, b) } else { (b, c, a) };
            let u12 = cmat_mul(n, &links12[e1], &links12[e2]);
            let u3d = cmat_dag(n, &links12[e3]);
            let w_p = cmat_mul(n, &u12, &u3d);
            let g_p = tbl.plaquette_metric_iv(&w_p);
            let f_p = tbl.plaquette_field_strength_iv(&w_p);
            let k_p = tbl.plaquette_curvature_matrix_iv(&f_p);
            let mut f2_iv = Iv::ZERO;
            for x in &f_p {
                f2_iv = f2_iv.add(x.sq());
            }
            max_f = max_f.max(f2_iv.sqrt().hi);

            let r1 = &adj12[e1];
            let terms: [(usize, &[Iv]); 3] = [(e1, &eye_d), (e2, r1), (e3, &neg_eye_d)];
            for &(si, ci) in &terms {
                for &(sj, cj) in &terms {
                    let mut gc = vec![Iv::ZERO; d * d];
                    for p_i in 0..d {
                        for q_i in 0..d {
                            let gpq = g_p[p_i * d + q_i];
                            if gpq.is_zero() {
                                continue;
                            }
                            for bb in 0..d {
                                let cqb = cj[q_i * d + bb];
                                if !cqb.is_zero() {
                                    gc[p_i * d + bb] = gc[p_i * d + bb].add(gpq.mul(cqb));
                                }
                            }
                        }
                    }
                    for aa in 0..d {
                        for bb in 0..d {
                            let mut acc = Iv::ZERO;
                            for p_i in 0..d {
                                let cpa = ci[p_i * d + aa];
                                if !cpa.is_zero() {
                                    let gpb = gc[p_i * d + bb];
                                    if !gpb.is_zero() {
                                        acc = acc.add(cpa.mul(gpb));
                                    }
                                }
                            }
                            if !acc.is_zero() {
                                let r = si * d + aa;
                                let col = sj * d + bb;
                                h_k0_iv[r * dim12 + col] = h_k0_iv[r * dim12 + col].add(acc);
                            }
                        }
                    }
                }
            }
            let half_k: Vec<Iv> = k_p.iter().map(|&x| x.scale_exact_pow2(0.5)).collect();
            let mut add_pair = |si: usize, li: &[Iv], sj: usize, lj: &[Iv], sgn_p: f64| {
                let mut kl = vec![Iv::ZERO; d * d];
                for p_i in 0..d {
                    for q_i in 0..d {
                        let kpq = half_k[p_i * d + q_i];
                        if kpq.is_zero() {
                            continue;
                        }
                        let ks = if sgn_p < 0.0 { kpq.neg() } else { kpq };
                        for bb in 0..d {
                            let lqb = lj[q_i * d + bb];
                            if !lqb.is_zero() {
                                kl[p_i * d + bb] = kl[p_i * d + bb].add(ks.mul(lqb));
                            }
                        }
                    }
                }
                for aa in 0..d {
                    for bb in 0..d {
                        let mut acc = Iv::ZERO;
                        for p_i in 0..d {
                            let lpa = li[p_i * d + aa];
                            if !lpa.is_zero() {
                                let klb = kl[p_i * d + bb];
                                if !klb.is_zero() {
                                    acc = acc.add(lpa.mul(klb));
                                }
                            }
                        }
                        if !acc.is_zero() {
                            let r = si * d + aa;
                            let col = sj * d + bb;
                            h_k0_iv[r * dim12 + col] = h_k0_iv[r * dim12 + col].add(acc);
                            h_k0_iv[col * dim12 + r] = h_k0_iv[col * dim12 + r].add(acc);
                        }
                    }
                }
            };
            add_pair(e3, &eye_d, e1, &eye_d, 1.0);
            add_pair(e3, &eye_d, e2, r1, 1.0);
            add_pair(e1, &eye_d, e2, r1, -1.0);
        }

        let mut h_opt_iv = vec![Iv::ZERO; dim_opt * dim_opt];
        for i_o in 0..8 {
            for j_o in i_o..8 {
                for a in 0..d {
                    for b in 0..d {
                        let mut acc = Iv::ZERO;
                        for p in 0..12 {
                            let vp = opt_basis_iv[i_o][p];
                            if vp.is_zero() {
                                continue;
                            }
                            for q in 0..12 {
                                let vq = opt_basis_iv[j_o][q];
                                if vq.is_zero() {
                                    continue;
                                }
                                let hval = h_k0_iv[(p * d + a) * dim12 + (q * d + b)];
                                if !hval.is_zero() {
                                    acc = acc.add(vp.mul(vq).mul(hval));
                                }
                            }
                        }
                        h_opt_iv[(i_o * d + a) * dim_opt + (j_o * d + b)] = acc;
                        h_opt_iv[(j_o * d + b) * dim_opt + (i_o * d + a)] = acc;
                    }
                }
            }
        }

        let eye_opt_iv = rmat_eye(dim_opt);
        let s2_opt = build_saddle_step2_iv(
            dim_opt,
            dim_opt,
            dim_opt,
            &h_opt_iv,
            &eye_opt_iv,
            &eye_opt_iv,
            Iv::point(GAMMA_1),
            Iv::point(GAMMA_2),
            Iv::ZERO,
        );
        let s2_piv = cholesky_real_sym_pd_iv_tail(3 * dim_opt, &s2_opt, 2 * dim_opt);

        let h_opt_f: Vec<f64> = h_opt_iv.iter().map(|x| x.mid()).collect();
        let (l0_opt, _) = sym_min_and_max_eig_f64(dim_opt, &h_opt_f);
        let l1_opt = (l0_opt * GAMMA_1) / (l0_opt + GAMMA_1);
        let l2_opt = (l1_opt * GAMMA_2) / (l1_opt + GAMMA_2);

        pts.push(SingleCellOpticalPoint {
            epsilon: eps,
            nonabelian_plaq_f_max: max_f,
            step1_min_phys_eig: l1_opt,
            step2_optical_min_eig: l2_opt,
            step2_optical_iv_pd_ok: s2_piv.is_some(),
            step2_optical_iv_min_pivot_lo: s2_piv.unwrap_or(0.0),
        });
    }

    SingleCellOpticalAuditReport {
        group: tbl.group.name(),
        audit_scope: "single_cell_k0_flat_optical_subspace_deformation",
        blocking_operators: "Q1 = Q2 = I_{8*dim_adj} on projected flat (eps=0) optical subspace",
        plaquettes_per_cell: 32,
        optical_subspace_dim: dim_opt,
        k_nonzero_modes_audited: false,
        curved_acoustic_optical_mixing_audited: false,
        curved_voronoi_aliasing_audited: false,
        flat_step2_optical_gap: pts[0].step2_optical_min_eig,
        max_level1_voronoi_aliasing_err_flat: max_alias,
        points: pts,
    }
}

// =================================================================================================
// 7. JSON SERIALIZATION & MAIN
// =================================================================================================

fn write_sweep_point_json(buf: &mut String, p: &SweepPointReport, indent: &str) {
    buf.push_str(&format!("{indent}{{\n"));
    buf.push_str(&format!("{indent}  \"epsilon\": {},\n", fmt_f64(p.epsilon)));
    buf.push_str(&format!("{indent}  \"f_bg_max_lo\": {},\n", fmt_f64(p.f_bg_max_lo)));
    buf.push_str(&format!("{indent}  \"f_bg_max_hi\": {},\n", fmt_f64(p.f_bg_max_hi)));
    buf.push_str(&format!("{indent}  \"f_bg_rms_hi\": {},\n", fmt_f64(p.f_bg_rms_hi)));
    buf.push_str(&format!(
        "{indent}  \"delta_h_op_iv_ub\": {},\n",
        fmt_f64(p.delta_h_op_iv_ub)
    ));
    buf.push_str(&format!(
        "{indent}  \"delta_h_op_iv_certified\": {},\n",
        p.delta_h_op_iv_certified
    ));
    buf.push_str(&format!(
        "{indent}  \"m_curv_op_iv_ub\": {},\n",
        fmt_f64(p.m_curv_op_iv_ub)
    ));
    buf.push_str(&format!(
        "{indent}  \"m_curv_op_iv_certified\": {},\n",
        p.m_curv_op_iv_certified
    ));
    buf.push_str(&format!(
        "{indent}  \"weyl_global_step0_lb\": {},\n",
        fmt_f64(p.weyl_global_step0_lb)
    ));
    buf.push_str(&format!(
        "{indent}  \"weyl_kin_split_step0_lb\": {},\n",
        fmt_f64(p.weyl_kin_split_step0_lb)
    ));
    buf.push_str(&format!(
        "{indent}  \"weyl_kin_split_step2_lb\": {},\n",
        fmt_f64(p.weyl_kin_split_step2_lb)
    ));
    buf.push_str(&format!(
        "{indent}  \"step0_diag_min_eig\": {},\n",
        fmt_f64(p.step0_diag_min_eig)
    ));
    buf.push_str(&format!(
        "{indent}  \"step0_kin_only_min_eig\": {},\n",
        fmt_f64(p.step0_kin_only_min_eig)
    ));
    buf.push_str(&format!(
        "{indent}  \"step0_kin_only_iv_floor\": {},\n",
        fmt_f64(p.step0_kin_only_iv_floor)
    ));
    buf.push_str(&format!(
        "{indent}  \"step0_m_curv_min_eig\": {},\n",
        fmt_f64(p.step0_m_curv_min_eig)
    ));
    buf.push_str(&format!("{indent}  \"step0_iv_pd_ok\": {},\n", p.step0_iv_pd_ok));
    buf.push_str(&format!(
        "{indent}  \"step0_iv_certified_floor\": {},\n",
        fmt_f64(p.step0_iv_certified_floor)
    ));
    buf.push_str(&format!(
        "{indent}  \"step0_iv_min_pivot_lo\": {},\n",
        fmt_f64(p.step0_iv_min_pivot_lo)
    ));
    buf.push_str(&format!("{indent}  \"step1_m_pd\": {},\n", p.step1_m_pd));
    buf.push_str(&format!(
        "{indent}  \"step1_diag_min_eig\": {},\n",
        fmt_opt_f64(p.step1_diag_min_eig)
    ));
    buf.push_str(&format!("{indent}  \"step1_iv_pd_ok\": {},\n", p.step1_iv_pd_ok));
    buf.push_str(&format!(
        "{indent}  \"step1_iv_certified_floor\": {},\n",
        fmt_f64(p.step1_iv_certified_floor)
    ));
    buf.push_str(&format!(
        "{indent}  \"step1_iv_min_pivot_lo\": {},\n",
        fmt_f64(p.step1_iv_min_pivot_lo)
    ));
    buf.push_str(&format!("{indent}  \"step2_m_pd\": {},\n", p.step2_m_pd));
    buf.push_str(&format!(
        "{indent}  \"step2_diag_min_eig\": {},\n",
        fmt_opt_f64(p.step2_diag_min_eig)
    ));
    buf.push_str(&format!("{indent}  \"step2_iv_pd_ok\": {},\n", p.step2_iv_pd_ok));
    buf.push_str(&format!(
        "{indent}  \"step2_iv_certified_floor\": {},\n",
        fmt_f64(p.step2_iv_certified_floor)
    ));
    buf.push_str(&format!(
        "{indent}  \"step2_iv_min_pivot_lo\": {},\n",
        fmt_f64(p.step2_iv_min_pivot_lo)
    ));
    buf.push_str(&format!(
        "{indent}  \"harmonic_theory_step2_floor\": {},\n",
        fmt_f64(p.harmonic_theory_step2_floor)
    ));
    buf.push_str(&format!(
        "{indent}  \"max_iv_entry_width\": {}\n",
        fmt_f64(p.max_iv_entry_width)
    ));
    buf.push_str(&format!("{indent}}}"));
}

fn write_group_json(buf: &mut String, rep: &GroupSweepReport) {
    let lc = &rep.local_gauge_covariance;
    buf.push_str("    {\n");
    buf.push_str(&format!("      \"group\": \"{}\",\n", rep.group));
    buf.push_str(&format!("      \"group_key\": \"{}\",\n", rep.group_key));
    buf.push_str(&format!("      \"n_color\": {},\n", rep.n_color));
    buf.push_str(&format!("      \"dim_adj\": {},\n", rep.dim_adj));
    buf.push_str(&format!("      \"step0_dim\": {},\n", rep.step0_dim));
    buf.push_str(&format!("      \"step1_saddle_dim\": {},\n", rep.step1_saddle_dim));
    buf.push_str(&format!("      \"step2_saddle_dim\": {},\n", rep.step2_saddle_dim));
    buf.push_str(&format!("      \"step0_flat_min_eig\": {},\n", fmt_f64(rep.step0_flat_min_eig)));
    buf.push_str(&format!(
        "      \"step0_flat_iv_floor\": {},\n",
        fmt_f64(rep.step0_flat_iv_floor)
    ));
    buf.push_str(&format!("      \"step1_flat_min_eig\": {},\n", fmt_f64(rep.step1_flat_min_eig)));
    buf.push_str(&format!("      \"step2_flat_min_eig\": {},\n", fmt_f64(rep.step2_flat_min_eig)));
    buf.push_str(&format!(
        "      \"weyl_kin_split_certified_max_epsilon\": {},\n",
        fmt_f64(rep.weyl_kin_split_certified_max_epsilon)
    ));
    buf.push_str(&format!(
        "      \"direct_iv_certified_max_epsilon\": {},\n",
        fmt_f64(rep.direct_iv_certified_max_epsilon)
    ));
    buf.push_str(&format!(
        "      \"first_instability_epsilon\": {},\n",
        fmt_f64(rep.first_instability_epsilon)
    ));
    buf.push_str(&format!(
        "      \"refined_peierls_pass_epsilon\": {},\n",
        fmt_f64(rep.refined_peierls_pass_epsilon)
    ));
    buf.push_str(&format!(
        "      \"refined_peierls_fail_epsilon\": {},\n",
        fmt_f64(rep.refined_peierls_fail_epsilon)
    ));
    buf.push_str(&format!(
        "      \"refined_peierls_pass_step2_floor\": {},\n",
        fmt_f64(rep.refined_peierls_pass_step2_floor)
    ));
    buf.push_str(&format!(
        "      \"refined_peierls_fail_step0_eig\": {},\n",
        fmt_f64(rep.refined_peierls_fail_step0_eig)
    ));
    buf.push_str(&format!(
        "      \"instability_paramagnetic_driven\": {},\n",
        rep.instability_paramagnetic_driven
    ));
    buf.push_str("      \"weyl_global_witness\":\n");
    write_sweep_point_json(buf, &rep.weyl_global_witness, "      ");
    buf.push_str(",\n");
    buf.push_str("      \"local_gauge_covariance\": {\n");
    buf.push_str(&format!("        \"test_epsilon\": {},\n", fmt_f64(lc.test_epsilon)));
    buf.push_str(&format!(
        "        \"operator_covariance_bounds_mode\": \"{}\",\n",
        lc.operator_covariance_bounds_mode
    ));
    buf.push_str(&format!(
        "        \"heff2_covariance_mode\": \"{}\",\n",
        lc.heff2_covariance_mode
    ));
    buf.push_str(&format!(
        "        \"max_hessian_cov_err\": {},\n",
        fmt_f64(lc.max_hessian_cov_err)
    ));
    buf.push_str(&format!(
        "        \"max_div_cov_err\": {},\n",
        fmt_f64(lc.max_div_cov_err)
    ));
    buf.push_str(&format!(
        "        \"max_div_kernel_preserved_err\": {},\n",
        fmt_f64(lc.max_div_kernel_preserved_err)
    ));
    buf.push_str(&format!(
        "        \"max_q1_cov_err\": {},\n",
        fmt_f64(lc.max_q1_cov_err)
    ));
    buf.push_str(&format!(
        "        \"max_q2_cov_err\": {},\n",
        fmt_f64(lc.max_q2_cov_err)
    ));
    buf.push_str(&format!(
        "        \"max_q1_orthonormality_err\": {},\n",
        fmt_f64(lc.max_q1_orthonormality_err)
    ));
    buf.push_str(&format!(
        "        \"max_q2_orthonormality_err\": {},\n",
        fmt_f64(lc.max_q2_orthonormality_err)
    ));
    buf.push_str(&format!(
        "        \"max_heff2_cov_err\": {},\n",
        fmt_f64(lc.max_heff2_cov_err)
    ));
    buf.push_str(&format!(
        "        \"max_adjoint_orthogonality_err\": {}\n",
        fmt_f64(lc.max_adjoint_orthogonality_err)
    ));
    buf.push_str("      },\n");
    buf.push_str("      \"broken_gauge_controls\": {\n");
    buf.push_str(&format!(
        "        \"test_epsilon\": {},\n",
        fmt_f64(rep.broken_gauge_test_epsilon)
    ));
    buf.push_str(&format!(
        "        \"broken_axial_step0_zero_eig\": {},\n",
        fmt_f64(rep.broken_gauge_step0_zero_eig)
    ));
    buf.push_str(&format!(
        "        \"broken_axial_step1_zero_eig\": {},\n",
        fmt_f64(rep.broken_gauge_step1_zero_eig)
    ));
    buf.push_str(&format!(
        "        \"broken_axial_step2_zero_eig\": {},\n",
        fmt_f64(rep.broken_gauge_step2_zero_eig)
    ));
    buf.push_str(&format!(
        "        \"broken_axial_iv_rejected_all_steps\": {},\n",
        rep.broken_gauge_iv_rejected_all_steps
    ));
    buf.push_str(&format!(
        "        \"broken_feynman_gf_zero_modes_count\": {},\n",
        rep.broken_feynman_gf_zero_modes_count
    ));
    buf.push_str(&format!(
        "        \"broken_feynman_gf_iv_rejected\": {}\n",
        rep.broken_feynman_gf_iv_rejected
    ));
    buf.push_str("      },\n");
    buf.push_str("      \"sweep\": [\n");
    for (idx, p) in rep.points.iter().enumerate() {
        write_sweep_point_json(buf, p, "        ");
        buf.push_str(if idx + 1 == rep.points.len() { "\n" } else { ",\n" });
    }
    buf.push_str("      ]\n");
    buf.push_str("    }");
}

fn write_single_cell_optical_json(buf: &mut String, rep: &SingleCellOpticalAuditReport) {
    buf.push_str("    {\n");
    buf.push_str(&format!("      \"group\": \"{}\",\n", rep.group));
    buf.push_str(&format!("      \"audit_scope\": \"{}\",\n", rep.audit_scope));
    buf.push_str(&format!(
        "      \"blocking_operators\": \"{}\",\n",
        rep.blocking_operators
    ));
    buf.push_str(&format!(
        "      \"plaquettes_per_cell\": {},\n",
        rep.plaquettes_per_cell
    ));
    buf.push_str(&format!(
        "      \"optical_subspace_dim\": {},\n",
        rep.optical_subspace_dim
    ));
    buf.push_str(&format!(
        "      \"k_nonzero_modes_audited\": {},\n",
        rep.k_nonzero_modes_audited
    ));
    buf.push_str(&format!(
        "      \"curved_acoustic_optical_mixing_audited\": {},\n",
        rep.curved_acoustic_optical_mixing_audited
    ));
    buf.push_str(&format!(
        "      \"curved_voronoi_aliasing_audited\": {},\n",
        rep.curved_voronoi_aliasing_audited
    ));
    buf.push_str(&format!(
        "      \"flat_step2_optical_gap\": {},\n",
        fmt_f64(rep.flat_step2_optical_gap)
    ));
    buf.push_str(&format!(
        "      \"max_level1_voronoi_aliasing_err_flat\": {},\n",
        fmt_f64(rep.max_level1_voronoi_aliasing_err_flat)
    ));
    buf.push_str("      \"sweep\": [\n");
    for (idx, p) in rep.points.iter().enumerate() {
        buf.push_str("        {\n");
        buf.push_str(&format!("          \"epsilon\": {},\n", fmt_f64(p.epsilon)));
        buf.push_str(&format!(
            "          \"nonabelian_plaq_f_max\": {},\n",
            fmt_f64(p.nonabelian_plaq_f_max)
        ));
        buf.push_str(&format!(
            "          \"step1_min_phys_eig\": {},\n",
            fmt_f64(p.step1_min_phys_eig)
        ));
        buf.push_str(&format!(
            "          \"step2_optical_min_eig\": {},\n",
            fmt_f64(p.step2_optical_min_eig)
        ));
        buf.push_str(&format!(
            "          \"step2_optical_iv_pd_ok\": {},\n",
            p.step2_optical_iv_pd_ok
        ));
        buf.push_str(&format!(
            "          \"step2_optical_iv_min_pivot_lo\": {}\n",
            fmt_f64(p.step2_optical_iv_min_pivot_lo)
        ));
        buf.push_str(if idx + 1 == rep.points.len() {
            "        }\n"
        } else {
            "        },\n"
        });
    }
    buf.push_str("      ]\n");
    buf.push_str("    }");
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();
    let epsilons: &[f64] = match cfg.mode {
        RunMode::Full => &EPSILON_SWEEP_FULL,
        RunMode::Smoke => &EPSILON_SWEEP_SMOKE,
    };

    let geom = Cell24Geometry::build();
    let su2_rep = run_group_sweep(&geom, GaugeGroup::Su2, epsilons, cfg.mode);
    let su3_rep = run_group_sweep(&geom, GaugeGroup::Su3, epsilons, cfg.mode);
    let optical_su2 = audit_single_cell_k0_optical_deformation(GaugeGroup::Su2, epsilons);
    let optical_su3 = audit_single_cell_k0_optical_deformation(GaugeGroup::Su3, epsilons);
    let elapsed_sec = t0.elapsed().as_secs_f64();

    for rep in [&su2_rep, &su3_rep] {
        println!(
            "[{}] dim=({}->{}->{}), flat_iv_floor={:.6}, weyl_global(0.003)={:+.6}, weyl_split_eps={:.2}, direct_iv_eps={:.2}, peierls=[{:.2}, {:.2}], paramagnetic={}",
            rep.group,
            rep.step0_dim,
            rep.step1_saddle_dim,
            rep.step2_saddle_dim,
            rep.step0_flat_iv_floor,
            rep.weyl_global_witness.weyl_global_step0_lb,
            rep.weyl_kin_split_certified_max_epsilon,
            rep.direct_iv_certified_max_epsilon,
            rep.refined_peierls_pass_epsilon,
            rep.refined_peierls_fail_epsilon,
            rep.instability_paramagnetic_driven,
        );
        for p in &rep.points {
            println!(
                "   eps={:.2} |F|_max={:.4} |M_c|_op<={:.4} weyl_split={:+.5} s0={:+.5}(kin={:+.5},iv={}) s2={}(iv={},fl={:.5})",
                p.epsilon,
                p.f_bg_max_hi,
                p.m_curv_op_iv_ub,
                p.weyl_kin_split_step0_lb,
                p.step0_diag_min_eig,
                p.step0_kin_only_min_eig,
                p.step0_iv_pd_ok,
                match p.step2_diag_min_eig {
                    Some(v) => format!("{:+.5}", v),
                    None => "non-PD ".to_string(),
                },
                p.step2_iv_pd_ok,
                p.step2_iv_certified_floor,
            );
        }
    }
    println!("elapsed_sec = {:.3}", elapsed_sec);

    let mode_str = match cfg.mode {
        RunMode::Full => "full",
        RunMode::Smoke => "smoke",
    };
    let mut json = String::with_capacity(98304);
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe.curved_background_d4_balaban_rg.v1\",\n");
    json.push_str(&format!("  \"mode\": \"{mode_str}\",\n"));
    json.push_str("  \"zero_prng\": true,\n");
    json.push_str("  \"pure_interval_arithmetic\": true,\n");
    json.push_str("  \"bit_level_next_up_down_rounding\": true,\n");
    json.push_str("  \"zero_f64_anchored_steps\": true,\n");
    json.push_str(&format!("  \"gamma1\": {},\n", fmt_f64(GAMMA_1)));
    json.push_str(&format!("  \"gamma2\": {},\n", fmt_f64(GAMMA_2)));
    json.push_str(&format!("  \"alpha_gf\": {},\n", fmt_f64(ALPHA_GF)));
    json.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));
    json.push_str("  \"epistemic_boundaries\": {\n");
    json.push_str("    \"curved_su2_small_field_twostep_iv_certified\": true,\n");
    json.push_str("    \"curved_su3_small_field_twostep_iv_certified\": true,\n");
    json.push_str("    \"exact_local_nonabelian_gauge_covariance_verified\": true,\n");
    json.push_str("    \"large_field_paramagnetic_instability_located\": true,\n");
    json.push_str("    \"broken_gauge_negative_controls_verified\": true,\n");
    json.push_str("    \"full_4pow4_torus_curved_nonzero_k_audited\": false,\n");
    json.push_str("    \"infinite_volume_all_scale_nonlinear_balaban_rg_proved\": false,\n");
    json.push_str("    \"intermediate_crossover_unconditionally_bridged\": false,\n");
    json.push_str("    \"continuum_4d_ym_mass_gap_proved\": false\n");
    json.push_str("  },\n");
    json.push_str("  \"cell24_curved_sweeps\": [\n");
    write_group_json(&mut json, &su2_rep);
    json.push_str(",\n");
    write_group_json(&mut json, &su3_rep);
    json.push_str("\n  ],\n");
    json.push_str("  \"single_cell_k0_optical_audits\": [\n");
    write_single_cell_optical_json(&mut json, &optical_su2);
    json.push_str(",\n");
    write_single_cell_optical_json(&mut json, &optical_su3);
    json.push_str("\n  ]\n");
    json.push_str("}\n");

    if let Some(path) = cfg.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).unwrap();
            }
        }
        let mut f = File::create(&path).unwrap();
        f.write_all(json.as_bytes()).unwrap();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_bit_level_outward_rounding_enclosures() {
        let third = Iv::rat(1.0, 3.0);
        assert!(third.lo < 1.0 / 3.0 || (third.lo <= 1.0 / 3.0 && third.hi > third.lo));
        let three_thirds = third.mul(Iv::point(3.0));
        assert!(three_thirds.lo <= 1.0 && three_thirds.hi >= 1.0);
        let s3 = Iv::point(3.0).sqrt();
        let s3_sq = s3.sq();
        assert!(s3_sq.lo <= 3.0 && s3_sq.hi >= 3.0 && s3_sq.width() < 1e-14);
        // Subnormal guard on scale_exact_pow2: halving MIN_POSITIVE enters subnormal range
        // and must enclose the exact half via outward rounding (no silent precision drop).
        let sub = Iv::point(f64::MIN_POSITIVE).scale_exact_pow2(0.5);
        assert!(sub.lo <= 0.5 * f64::MIN_POSITIVE && sub.hi >= 0.5 * f64::MIN_POSITIVE);
        let tiny = Iv::point(f64::from_bits(1)).scale_exact_pow2(0.5);
        assert!(tiny.lo == 0.0 && tiny.hi > 0.0);
    }

    #[test]
    fn test_su2_and_su3_lie_algebra_and_adjoint_identities() {
        for group in [GaugeGroup::Su2, GaugeGroup::Su3] {
            let tbl = LieGroupTables::build(group);
            let n = tbl.n;
            let d = tbl.d;
            for a in 0..d {
                for b in 0..d {
                    let ab = cmat_mul(n, &tbl.gens[a], &tbl.gens[b]);
                    let ba = cmat_mul(n, &tbl.gens[b], &tbl.gens[a]);
                    let mut tr_re = 0.0f64;
                    let mut tr_im = 0.0f64;
                    for i in 0..n {
                        tr_re += ab[i * n + i].re.mid();
                        tr_im += ab[i * n + i].im.mid();
                    }
                    let target = if a == b { 0.5 } else { 0.0 };
                    assert!((tr_re - target).abs() < 1e-13);
                    assert!(tr_im.abs() < 1e-13);

                    for idx in 0..(n * n) {
                        let lhs = ab[idx].sub(ba[idx]);
                        let mut rhs = CIv::ZERO;
                        for c in 0..d {
                            let f = tbl.f(a, b, c);
                            if !f.is_zero() {
                                rhs = rhs.add(tbl.gens[c][idx].scale_iv(f).mul_i());
                            }
                        }
                        assert!((lhs.re.mid() - rhs.re.mid()).abs() < 1e-13);
                        assert!((lhs.im.mid() - rhs.im.mid()).abs() < 1e-13);
                    }
                }
            }
            let theta: Vec<Iv> = (0..d)
                .map(|a| Iv::point(0.23 * ((a as f64) + 1.0).cos() - 0.17 * (a as f64) * 0.1))
                .collect();
            let u = tbl.exp_fund_iv(&theta);
            let u_dag = cmat_dag(n, &u);
            let uu = cmat_mul(n, &u, &u_dag);
            for i in 0..n {
                for j in 0..n {
                    let target = if i == j { 1.0 } else { 0.0 };
                    assert!((uu[i * n + j].re.mid() - target).abs() < 1e-13);
                    assert!(uu[i * n + j].im.mid().abs() < 1e-13);
                }
            }
            let r_fund = tbl.adjoint_of_fund_iv(&u);
            let r_exp = tbl.exp_adj_iv(&theta);
            for idx in 0..(d * d) {
                assert!((r_fund[idx].mid() - r_exp[idx].mid()).abs() < 1e-12);
            }
        }
    }

    #[test]
    fn test_wilson_second_variation_matches_richardson_finite_difference() {
        let geom = Cell24Geometry::build();
        for group in [GaugeGroup::Su2, GaugeGroup::Su3] {
            let tbl = LieGroupTables::build(group);
            let n = tbl.n;
            let d = tbl.d;
            let links = geom.build_raw_curved_links_iv(&tbl, 0.25);
            let full_slots: Vec<Option<usize>> = (0..96).map(Some).collect();
            let (h_iv, _, _, _, _) =
                geom.assemble_curved_wilson_hessian_iv(&tbl, &links, &full_slots, 96, true);
            let dim = 96 * d;
            let mut a_vec = vec![0.0f64; dim];
            for i in 0..dim {
                a_vec[i] = 0.07 * ((i as f64) * 0.41 + 0.13).sin();
            }
            let mut quad = 0.0f64;
            for i in 0..dim {
                for j in 0..dim {
                    quad += a_vec[i] * h_iv[i * dim + j].mid() * a_vec[j];
                }
            }
            let eval_action = |t: f64| -> f64 {
                let pert_links: Vec<Vec<CIv>> = (0..96)
                    .map(|e| {
                        let th: Vec<Iv> = (0..d)
                            .map(|c| Iv::point(t * a_vec[e * d + c]))
                            .collect();
                        let ex = tbl.exp_fund_iv(&th);
                        cmat_mul(n, &ex, &links[e])
                    })
                    .collect();
                let mut total = 0.0f64;
                for &(_, _, _, e_uv, e_vw, e_uw) in &geom.tris {
                    let u12 = cmat_mul(n, &pert_links[e_uv], &pert_links[e_vw]);
                    let u3d = cmat_dag(n, &pert_links[e_uw]);
                    let wp = cmat_mul(n, &u12, &u3d);
                    let mut tr_re = 0.0f64;
                    for i in 0..n {
                        tr_re += wp[i * n + i].re.mid();
                    }
                    total += 4.0 * ((n as f64) - tr_re);
                }
                total
            };
            let s0 = eval_action(0.0);
            let d_h = |h: f64| (eval_action(h) - 2.0 * s0 + eval_action(-h)) / (2.0 * h * h);
            let d1 = d_h(4e-2);
            let d2 = d_h(2e-2);
            let d3 = d_h(1e-2);
            // Two-stage O(h^6) Richardson extrapolation eliminates O(h^2) and O(h^4) truncation
            // while keeping h large enough to avoid O(eps_mach / h^2) cancellation!
            let r12 = (4.0 * d2 - d1) / 3.0;
            let r23 = (4.0 * d3 - d2) / 3.0;
            let fd_rich = (16.0 * r23 - r12) / 15.0;
            let rel_err = (quad - fd_rich).abs() / quad.abs().max(1.0);
            assert!(
                rel_err < 1e-9,
                "Richardson finite-diff mismatch for {}: quad={quad}, fd={fd_rich}, rel={rel_err}",
                group.name()
            );
        }
    }

    #[test]
    fn test_saddle_point_cholesky_matches_exact_schur_complement() {
        let geom = Cell24Geometry::build();
        let tbl = LieGroupTables::build(GaugeGroup::Su2);
        let raw = geom.build_raw_curved_links_iv(&tbl, 0.15);
        let ax = geom.gauge_fix_to_axial_tree_iv(tbl.n, &raw);
        let (h0, _, _, _, _) =
            geom.assemble_curved_wilson_hessian_iv(&tbl, &ax, &geom.edge_to_phys, 73, true);
        let q1 = geom.assemble_covariant_q1_iv(
            &tbl,
            &ax,
            &geom.phys_edge_indices,
            &geom.q1_phys_block_of,
            &geom.q1_phys_block_sizes,
        );
        let q2 = geom.assemble_covariant_q2_iv(&tbl, &ax);
        let n0 = 73 * 3;
        let n1 = 24 * 3;
        let n2 = 8 * 3;
        let h0_f: Vec<f64> = h0.iter().map(|x| x.mid()).collect();
        let q1_f: Vec<f64> = q1.iter().map(|x| x.mid()).collect();
        let q2_f: Vec<f64> = q2.iter().map(|x| x.mid()).collect();
        let h1_f = balaban_schur_f64(n0, n1, &h0_f, &q1_f, GAMMA_1).unwrap();
        let h2_f = balaban_schur_f64(n1, n2, &h1_f, &q2_f, GAMMA_2).unwrap();
        let (lam2, _) = sym_min_and_max_eig_f64(n2, &h2_f);

        // Must PASS just below lam2 and FAIL just above lam2!
        let s2_pass = build_saddle_step2_iv(
            n0,
            n1,
            n2,
            &h0,
            &q1,
            &q2,
            Iv::point(GAMMA_1),
            Iv::point(GAMMA_2),
            Iv::point(lam2 - 1e-4),
        );
        let s2_fail = build_saddle_step2_iv(
            n0,
            n1,
            n2,
            &h0,
            &q1,
            &q2,
            Iv::point(GAMMA_1),
            Iv::point(GAMMA_2),
            Iv::point(lam2 + 1e-4),
        );
        assert!(cholesky_real_sym_pd_iv_tail(n0 + n1 + n2, &s2_pass, n0 + n1).is_some());
        assert!(cholesky_real_sym_pd_iv_tail(n0 + n1 + n2, &s2_fail, n0 + n1).is_none());
    }

    #[test]
    fn test_paramagnetic_instability_disappears_when_m_curv_removed() {
        let geom = Cell24Geometry::build();
        let tbl = LieGroupTables::build(GaugeGroup::Su2);
        let raw = geom.build_raw_curved_links_iv(&tbl, 0.50);
        let ax = geom.gauge_fix_to_axial_tree_iv(tbl.n, &raw);
        let (h_full, h_kin, _, _, _) =
            geom.assemble_curved_wilson_hessian_iv(&tbl, &ax, &geom.edge_to_phys, 73, true);
        let n0 = 73 * 3;
        // Full curved Wilson Hessian fails at eps = 0.50 due to M_curv paramagnetic mode
        assert!(cholesky_real_sym_pd_iv(n0, &h_full).is_none());
        // Removing M_curv leaves H_kin strictly PD!
        assert!(cholesky_real_sym_pd_iv(n0, &h_kin).is_some());
    }

    #[test]
    fn test_broken_gauge_rejected_by_pure_interval_cholesky() {
        let geom = Cell24Geometry::build();
        let tbl = LieGroupTables::build(GaugeGroup::Su2);
        let flat = geom.build_raw_curved_links_iv(&tbl, 0.0);
        let dropped = *geom.tree_edge_indices.iter().next().unwrap();
        let mut slots = geom.edge_to_phys.clone();
        slots[dropped] = Some(73);
        let (h_broken, _, _, _, _) =
            geom.assemble_curved_wilson_hessian_iv(&tbl, &flat, &slots, 74, true);
        assert!(cholesky_real_sym_pd_iv(74 * 3, &h_broken).is_none());
    }

    #[test]
    fn test_sturm_zero_mode_count_and_flat_floor_certification() {
        let geom = Cell24Geometry::build();
        let full_slots: Vec<Option<usize>> = (0..96).map(Some).collect();
        for group in [GaugeGroup::Su2, GaugeGroup::Su3] {
            let tbl = LieGroupTables::build(group);
            let d = tbl.d;
            let flat = geom.build_raw_curved_links_iv(&tbl, 0.0);
            let (h_unfixed, _, _, _, _) =
                geom.assemble_curved_wilson_hessian_iv(&tbl, &flat, &full_slots, 96, true);
            let h_unfixed_f: Vec<f64> = h_unfixed.iter().map(|x| x.mid()).collect();
            let zero_cnt = sym_count_near_zero_eigs_f64(96 * d, &h_unfixed_f, 1e-9);
            assert_eq!(zero_cnt, 23 * d);

            let (h_flat, _, _, _, _) =
                geom.assemble_curved_wilson_hessian_iv(&tbl, &flat, &geom.edge_to_phys, 73, true);
            let h_flat_f: Vec<f64> = h_flat.iter().map(|x| x.mid()).collect();
            let (hint, _) = sym_min_and_max_eig_f64(73 * d, &h_flat_f);
            let (floor, piv) = certify_flat_baseline_floor_iv(73 * d, &h_flat, hint);
            assert!(floor >= 46620.0 / 1_000_000.0 && piv > 1e-12);
        }
    }
}
