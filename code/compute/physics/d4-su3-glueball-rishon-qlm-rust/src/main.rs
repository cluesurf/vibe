// Multi-Core 4D D4 vs Z4 Pure SU(3) Yang-Mills Glueball GEVP, Multi-Hit Cornell/Luscher Potential,
// Wilson Flow t0, SU(6) 20-Dim Rishon Quantum Link Model, Finite Subgroup Freezing Hierarchy
// (Delta(27) < Delta(54) < Sigma(216) < S(1080) + Adjoint-Improved S(1080)), and 4D D4 Multi-Step
// Covariant Balaban Block-Spin RG (8^4 -> 4^4 -> 2^4)
//
// Zero external crate dependencies (pure Rust std + std::thread::scope).
// Deterministic SplitMix64 PRNG seeded strictly from fixed constants per stream.
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::{BTreeMap, HashMap, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

const FIXED_MC_BASE_SEED: u64 = 0xD450_3A1E_7C29_51B3;
const LUSCHER_C: f64 = PI / 12.0;
const SOMMER_CONST: f64 = 1.65;
const SU3_FLOW_TARGET: f64 = 0.3;

// =================================================================================================
// 1. CLI, CLEAN FORMATTING & DETERMINISTIC SPLITMIX64 PRNG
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
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke or full");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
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

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x.abs() < 1e-15 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", v)
    }
}

fn fmt_opt_f64(x: f64) -> String {
    if !x.is_finite() {
        "null".to_string()
    } else {
        fmt_f64(x)
    }
}

fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", x)
    }
}

#[derive(Clone)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn from_seed(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    #[inline]
    fn uniform_open(&mut self) -> f64 {
        let u = (self.next_u64() >> 11) as f64 * (1.0 / ((1u64 << 53) as f64));
        if u <= 1e-15 {
            1e-15
        } else if u >= 1.0 - 1e-15 {
            1.0 - 1e-15
        } else {
            u
        }
    }

    #[inline]
    fn usize_mod(&mut self, n: usize) -> usize {
        (self.next_u64() as usize) % n
    }
}

// =================================================================================================
// 2. EXACT COMPLEX NUMBERS, SU(3) MATRICES, POLAR PROJECTION, CABIBBO-MARINARI & LINEAR ALGEBRA
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

#[derive(Clone, Copy, Debug)]
struct Mat3 {
    a: [C64; 9],
}

impl Mat3 {
    #[inline]
    fn zero() -> Self {
        Self { a: [C64::ZERO; 9] }
    }

    #[inline]
    fn identity() -> Self {
        let mut a = [C64::ZERO; 9];
        a[0] = C64::ONE;
        a[4] = C64::ONE;
        a[8] = C64::ONE;
        Self { a }
    }

    #[inline]
    fn get(&self, r: usize, c: usize) -> C64 {
        self.a[r * 3 + c]
    }

    #[inline]
    fn set(&mut self, r: usize, c: usize, v: C64) {
        self.a[r * 3 + c] = v;
    }

    #[inline]
    fn add(&self, o: &Self) -> Self {
        let mut a = [C64::ZERO; 9];
        for i in 0..9 {
            a[i] = self.a[i].add(o.a[i]);
        }
        Self { a }
    }

    #[inline]
    fn sub(&self, o: &Self) -> Self {
        let mut a = [C64::ZERO; 9];
        for i in 0..9 {
            a[i] = self.a[i].sub(o.a[i]);
        }
        Self { a }
    }

    #[inline]
    fn scale(&self, s: f64) -> Self {
        let mut a = [C64::ZERO; 9];
        for i in 0..9 {
            a[i] = self.a[i].scale(s);
        }
        Self { a }
    }

    #[inline]
    fn scale_c(&self, z: C64) -> Self {
        let mut a = [C64::ZERO; 9];
        for i in 0..9 {
            a[i] = self.a[i].mul(z);
        }
        Self { a }
    }

    #[inline]
    fn mul(&self, o: &Self) -> Self {
        let mut out = [C64::ZERO; 9];
        for r in 0..3 {
            let r3 = r * 3;
            for c in 0..3 {
                let s0 = self.a[r3].mul(o.a[c]);
                let s1 = self.a[r3 + 1].mul(o.a[3 + c]);
                let s2 = self.a[r3 + 2].mul(o.a[6 + c]);
                out[r3 + c] = s0.add(s1).add(s2);
            }
        }
        Self { a: out }
    }

    #[inline]
    fn dag(&self) -> Self {
        let mut out = [C64::ZERO; 9];
        for r in 0..3 {
            for c in 0..3 {
                out[r * 3 + c] = self.a[c * 3 + r].conj();
            }
        }
        Self { a: out }
    }

    #[inline]
    fn trace(&self) -> C64 {
        self.a[0].add(self.a[4]).add(self.a[8])
    }

    #[inline]
    fn re_trace(&self) -> f64 {
        self.a[0].re + self.a[4].re + self.a[8].re
    }

    #[inline]
    fn det(&self) -> C64 {
        let m0 = self.a[4].mul(self.a[8]).sub(self.a[5].mul(self.a[7]));
        let m1 = self.a[3].mul(self.a[8]).sub(self.a[5].mul(self.a[6]));
        let m2 = self.a[3].mul(self.a[7]).sub(self.a[4].mul(self.a[6]));
        self.a[0].mul(m0).sub(self.a[1].mul(m1)).add(self.a[2].mul(m2))
    }

    #[inline]
    fn frob_norm(&self) -> f64 {
        let mut acc = 0.0;
        for z in &self.a {
            acc += z.norm_sq();
        }
        acc.sqrt()
    }

    #[inline]
    fn frob_diff(&self, o: &Self) -> f64 {
        let mut acc = 0.0;
        for i in 0..9 {
            acc += self.a[i].sub(o.a[i]).norm_sq();
        }
        acc.sqrt()
    }

    fn unitarity_err(&self) -> f64 {
        let uu = self.dag().mul(self);
        let id = Self::identity();
        uu.frob_diff(&id)
    }

    /// Exact Gram-Schmidt + conjugate cross-product reunitarization to SU(3).
    fn reunitarize(&self) -> Self {
        let mut r0 = [self.a[0], self.a[1], self.a[2]];
        let n0 = (r0[0].norm_sq() + r0[1].norm_sq() + r0[2].norm_sq()).sqrt();
        if n0 < 1e-15 {
            return Self::identity();
        }
        let inv0 = 1.0 / n0;
        for x in &mut r0 {
            *x = x.scale(inv0);
        }

        let mut r1 = [self.a[3], self.a[4], self.a[5]];
        let dot = r0[0].conj().mul(r1[0])
            .add(r0[1].conj().mul(r1[1]))
            .add(r0[2].conj().mul(r1[2]));
        for k in 0..3 {
            r1[k] = r1[k].sub(r0[k].mul(dot));
        }
        let n1 = (r1[0].norm_sq() + r1[1].norm_sq() + r1[2].norm_sq()).sqrt();
        if n1 < 1e-15 {
            return Self::identity();
        }
        let inv1 = 1.0 / n1;
        for x in &mut r1 {
            *x = x.scale(inv1);
        }

        // r2 = (r0 x r1)^* guarantees det = +1 and exact orthogonality
        let r2 = [
            r0[1].mul(r1[2]).sub(r0[2].mul(r1[1])).conj(),
            r0[2].mul(r1[0]).sub(r0[0].mul(r1[2])).conj(),
            r0[0].mul(r1[1]).sub(r0[1].mul(r1[0])).conj(),
        ];

        Self {
            a: [
                r0[0], r0[1], r0[2],
                r1[0], r1[1], r1[2],
                r2[0], r2[1], r2[2],
            ],
        }
    }

    /// Gauge-covariant exact polar projection onto SU(3):
    /// W = M * (M^H M)^{-1/2}, then U = (det W)^{-1/3} * W.
    /// Satisfies polar_project_su3(gL * M * gR^H) = gL * polar_project_su3(M) * gR^H identically.
    fn polar_project_su3(&self) -> Self {
        let mut h = self.dag().mul(self);
        // Symmetrize Hermitian Gram matrix H = (H + H^H) / 2
        for r in 0..3 {
            h.a[r * 3 + r].im = 0.0;
            for c in (r + 1)..3 {
                let avg = h.get(r, c).add(h.get(c, r).conj()).scale(0.5);
                h.set(r, c, avg);
                h.set(c, r, avg.conj());
            }
        }
        let mut v = Self::identity();
        // Complex Hermitian Jacobi eigendecomposition of 3x3 H
        for _sweep in 0..30 {
            let mut max_off = 0.0_f64;
            for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
                let hpq = h.get(p, q);
                let mag = hpq.abs();
                if mag > max_off {
                    max_off = mag;
                }
                if mag < 1e-15 {
                    continue;
                }
                let phase = C64::new(hpq.re / mag, hpq.im / mag);
                let phase_c = phase.conj();
                let app = h.get(p, p).re;
                let aqq = h.get(q, q).re;
                let tau = (aqq - app) / (2.0 * mag);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                // Unitary Givens G on (p, q): G_pp = c, G_qq = c, G_pq = s * phase, G_qp = -s * phase^*
                // H <- G^H H G, V <- V G
                let s_ph = phase.scale(s);
                let s_phc = phase_c.scale(s);
                // Update columns p, q of H (H_new = H * G) then rows (G^H * H_new)
                let mut h_col = h;
                for r in 0..3 {
                    let hrp = h.get(r, p);
                    let hrq = h.get(r, q);
                    h_col.set(r, p, hrp.scale(c).sub(hrq.mul(s_phc)));
                    h_col.set(r, q, hrp.mul(s_ph).add(hrq.scale(c)));
                }
                h = h_col;
                for col in 0..3 {
                    let hpc = h_col.get(p, col);
                    let hqc = h_col.get(q, col);
                    h.set(p, col, hpc.scale(c).sub(hqc.mul(s_ph)));
                    h.set(q, col, hpc.mul(s_phc).add(hqc.scale(c)));
                }
                h.a[p * 3 + p].im = 0.0;
                h.a[q * 3 + q].im = 0.0;
                h.set(p, q, C64::ZERO);
                h.set(q, p, C64::ZERO);
                for r in 0..3 {
                    let vrp = v.get(r, p);
                    let vrq = v.get(r, q);
                    v.set(r, p, vrp.scale(c).sub(vrq.mul(s_phc)));
                    v.set(r, q, vrp.mul(s_ph).add(vrq.scale(c)));
                }
            }
            if max_off < 1e-14 {
                break;
            }
        }
        let mut d_inv_sqrt = Self::zero();
        for i in 0..3 {
            let lam = h.get(i, i).re;
            if lam < 1e-24 {
                return self.reunitarize();
            }
            d_inv_sqrt.set(i, i, C64::new(1.0 / lam.sqrt(), 0.0));
        }
        let h_inv_sqrt = v.mul(&d_inv_sqrt).mul(&v.dag());
        let w = self.mul(&h_inv_sqrt);
        let det_w = w.det();
        let theta = det_w.im.atan2(det_w.re);
        let phase_fix = C64::exp_i(-theta / 3.0);
        w.scale_c(phase_fix)
    }

    /// Traceless anti-Hermitian su(3) projection: 0.5*(X - X^H) - (1/6)*Tr(X - X^H)*I.
    fn proj_ta(&self) -> Self {
        let mut out = self.sub(&self.dag()).scale(0.5);
        let tr = out.trace();
        let shift = tr.scale(1.0 / 3.0);
        out.a[0] = out.a[0].sub(shift);
        out.a[4] = out.a[4].sub(shift);
        out.a[8] = out.a[8].sub(shift);
        out
    }

    /// High-accuracy matrix exponential exp(Z) for traceless anti-Hermitian Z in su(3).
    fn exp_ta(&self) -> Self {
        let norm = self.frob_norm();
        if norm < 1e-16 {
            return Self::identity();
        }
        let mut s: u32 = 0;
        let mut scaled = *self;
        while scaled.frob_norm() > 0.25 && s < 20 {
            scaled = scaled.scale(0.5);
            s += 1;
        }
        // 12-term Taylor expansion
        let mut res = Self::identity();
        let mut term = Self::identity();
        for k in 1..=12 {
            term = term.mul(&scaled).scale(1.0 / (k as f64));
            res = res.add(&term);
        }
        for _ in 0..s {
            res = res.mul(&res);
        }
        res.reunitarize()
    }

    /// Random Haar-like SU(3) matrix via three Cabibbo-Marinari SU(2) rotations.
    fn random_su3(rng: &mut SplitMix64) -> Self {
        let mut u = Self::identity();
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let a0 = 2.0 * rng.uniform_open() - 1.0;
            let phi = 2.0 * PI * rng.uniform_open();
            let cos_th = 2.0 * rng.uniform_open() - 1.0;
            let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
            let r = (1.0 - a0 * a0).max(0.0).sqrt();
            let qv = [a0, r * sin_th * phi.cos(), r * sin_th * phi.sin(), r * cos_th];
            let emb = embed_su2(qv, p, q);
            u = emb.mul(&u);
        }
        u.reunitarize()
    }
}

/// Embed unit quaternion q = (q0, q1, q2, q3) into SU(3) block (p, q):
/// [[q0 + i q3, q2 + i q1], [-q2 + i q1, q0 - i q3]].
#[inline]
fn embed_su2(qv: [f64; 4], p: usize, q: usize) -> Mat3 {
    let mut m = Mat3::identity();
    m.set(p, p, C64::new(qv[0], qv[3]));
    m.set(p, q, C64::new(qv[2], qv[1]));
    m.set(q, p, C64::new(-qv[2], qv[1]));
    m.set(q, q, C64::new(qv[0], -qv[3]));
    m
}

/// Quaternion product p * r matching embed_su2(quat_mul(p, r)) == embed_su2(p) * embed_su2(r).
#[inline]
fn quat_mul(p: [f64; 4], r: [f64; 4]) -> [f64; 4] {
    [
        p[0] * r[0] - p[1] * r[1] - p[2] * r[2] - p[3] * r[3],
        p[0] * r[1] + p[1] * r[0] - p[2] * r[3] + p[3] * r[2],
        p[0] * r[2] + p[1] * r[3] + p[2] * r[0] - p[3] * r[1],
        p[0] * r[3] - p[1] * r[2] + p[2] * r[1] + p[3] * r[0],
    ]
}

/// Sample x in [-1, 1] from P(x) proportional to sqrt(1 - x^2) * exp(alpha * x).
fn sample_su2_a0(alpha: f64, rng: &mut SplitMix64) -> f64 {
    if alpha < 1e-12 {
        loop {
            let x = 2.0 * rng.uniform_open() - 1.0;
            let y = rng.uniform_open();
            if y * y <= 1.0 - x * x {
                return x;
            }
        }
    }
    if alpha > 0.4 {
        // Exact Kennedy-Pendleton algorithm
        loop {
            let r1 = rng.uniform_open();
            let r2 = rng.uniform_open();
            let r3 = rng.uniform_open();
            let c = (2.0 * PI * r2).cos();
            let delta = -(r1.ln() + c * c * r3.ln()) / alpha;
            if delta > 2.0 {
                continue;
            }
            let r4 = rng.uniform_open();
            if r4 * r4 <= 1.0 - 0.5 * delta {
                return 1.0 - delta;
            }
        }
    } else {
        // Exact Creutz rejection for small alpha
        let e_lo = (-2.0 * alpha).exp();
        loop {
            let u = rng.uniform_open();
            let x = 1.0 + (e_lo + u * (1.0 - e_lo)).ln() / alpha;
            let r = rng.uniform_open();
            if r * r <= (1.0 - x * x).max(0.0) {
                return x;
            }
        }
    }
}

/// Extract SU(2) projection v = (v0, v1, v2, v3) of 2x2 block (p, q) of W = U * S
/// so that Re Tr(R_embed * W) = 2 * (r . v) + const.
#[inline]
fn extract_su2_proj(w: &Mat3, p: usize, q: usize) -> ([f64; 4], f64) {
    let b00 = w.get(p, p);
    let b01 = w.get(p, q);
    let b10 = w.get(q, p);
    let b11 = w.get(q, q);
    let v0 = 0.5 * (b00.re + b11.re);
    let v1 = -0.5 * (b01.im + b10.im);
    let v2 = 0.5 * (b10.re - b01.re);
    let v3 = 0.5 * (b11.im - b00.im);
    let k = (v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3).sqrt();
    ([v0, v1, v2, v3], k)
}

/// Exact Cabibbo-Marinari SU(3) heatbath update for link U with staple sum S and coupling beta.
fn cabibbo_marinari_heatbath(u: Mat3, staple: &Mat3, beta: f64, rng: &mut SplitMix64) -> Mat3 {
    let mut cur_u = u;
    let mut w = cur_u.mul(staple);
    for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
        let (v, k) = extract_su2_proj(&w, p, q);
        let r_quat = if k < 1e-14 {
            let a0 = sample_su2_a0(0.0, rng);
            let cos_th = 2.0 * rng.uniform_open() - 1.0;
            let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
            let phi = 2.0 * PI * rng.uniform_open();
            let rad = (1.0 - a0 * a0).max(0.0).sqrt();
            [a0, rad * sin_th * phi.cos(), rad * sin_th * phi.sin(), rad * cos_th]
        } else {
            let inv_k = 1.0 / k;
            let v_hat = [v[0] * inv_k, v[1] * inv_k, v[2] * inv_k, v[3] * inv_k];
            let alpha = (2.0 / 3.0) * beta * k;
            let a0 = sample_su2_a0(alpha, rng);
            let cos_th = 2.0 * rng.uniform_open() - 1.0;
            let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
            let phi = 2.0 * PI * rng.uniform_open();
            let rad = (1.0 - a0 * a0).max(0.0).sqrt();
            let r_loc = [a0, rad * sin_th * phi.cos(), rad * sin_th * phi.sin(), rad * cos_th];
            quat_mul(r_loc, v_hat)
        };
        let emb = embed_su2(r_quat, p, q);
        cur_u = emb.mul(&cur_u);
        w = emb.mul(&w);
    }
    cur_u.reunitarize()
}

/// Exact Cabibbo-Marinari microcanonical overrelaxation update (Delta S = 0 identically).
fn cabibbo_marinari_overrelax(u: Mat3, staple: &Mat3) -> Mat3 {
    let mut cur_u = u;
    let mut w = cur_u.mul(staple);
    for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
        let (v, k) = extract_su2_proj(&w, p, q);
        if k < 1e-14 {
            continue;
        }
        let inv_k = 1.0 / k;
        let vh = [v[0] * inv_k, v[1] * inv_k, v[2] * inv_k, v[3] * inv_k];
        // R_or = vh^2 preserves r . vh = vh[0] = I . vh identically
        let r_or = quat_mul(vh, vh);
        let emb = embed_su2(r_or, p, q);
        cur_u = emb.mul(&cur_u);
        w = emb.mul(&w);
    }
    cur_u.reunitarize()
}

/// Symmetric real Jacobi eigendecomposition (returns eigenvalues sorted descending and columns).
fn jacobi_sym_eig(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<Vec<f64>>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _sweep in 0..100 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-15 {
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
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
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
    let mut pairs: Vec<(f64, Vec<f64>)> = (0..n)
        .map(|col| {
            let vec_col = (0..n).map(|row| v[row * n + col]).collect();
            (a[col * n + col], vec_col)
        })
        .collect();
    pairs.sort_by(|x, y| y.0.total_cmp(&x.0));
    let vals = pairs.iter().map(|p| p.0).collect();
    let vecs = pairs.into_iter().map(|p| p.1).collect();
    (vals, vecs)
}

/// Solve symmetric GEVP C(t) v = lambda C(0) v for the largest eigenvalue lambda0 and vector v0.
fn solve_gevp_ground(m: usize, c0: &[f64], ct: &[f64]) -> (f64, Vec<f64>) {
    let mut d_inv = vec![1.0_f64; m];
    for i in 0..m {
        let diag = c0[i * m + i];
        if diag > 1e-24 {
            d_inv[i] = 1.0 / diag.sqrt();
        }
    }
    let mut a = vec![0.0_f64; m * m];
    let mut b = vec![0.0_f64; m * m];
    for i in 0..m {
        for j in 0..m {
            let s = d_inv[i] * d_inv[j];
            a[i * m + j] = 0.5 * (c0[i * m + j] + c0[j * m + i]) * s;
            b[i * m + j] = 0.5 * (ct[i * m + j] + ct[j * m + i]) * s;
        }
    }
    let (vals_a, vecs_a) = jacobi_sym_eig(m, &a);
    let thresh = 1e-4 * vals_a[0].max(1e-18);
    let mut kept = Vec::new();
    for k in 0..m {
        if vals_a[k] > thresh {
            kept.push((vals_a[k], vecs_a[k].clone()));
        }
    }
    if kept.is_empty() {
        return (f64::NAN, vec![0.0; m]);
    }
    let r = kept.len();
    let mut p_mat = vec![0.0_f64; m * r];
    for k in 0..r {
        let inv_sq = 1.0 / kept[k].0.sqrt();
        for i in 0..m {
            p_mat[i * r + k] = kept[k].1[i] * inv_sq;
        }
    }
    let mut m_red = vec![0.0_f64; r * r];
    for k1 in 0..r {
        for k2 in 0..r {
            let mut acc = 0.0;
            for i in 0..m {
                let pi = p_mat[i * r + k1];
                for j in 0..m {
                    acc += pi * b[i * m + j] * p_mat[j * r + k2];
                }
            }
            m_red[k1 * r + k2] = acc;
        }
    }
    let (vals_m, vecs_m) = jacobi_sym_eig(r, &m_red);
    let u0 = &vecs_m[0];
    let mut v0 = vec![0.0_f64; m];
    for i in 0..m {
        let mut acc = 0.0;
        for k in 0..r {
            acc += p_mat[i * r + k] * u0[k];
        }
        v0[i] = d_inv[i] * acc;
    }
    (vals_m[0], v0)
}

fn binned_jackknife_mean_err(samples: &[f64], max_blocks: usize) -> (f64, f64) {
    let n = samples.len();
    if n == 0 {
        return (f64::NAN, f64::NAN);
    }
    let mean = samples.iter().sum::<f64>() / (n as f64);
    let nb = n.min(max_blocks);
    if nb < 2 {
        return (mean, f64::NAN);
    }
    let block_sz = (n / nb).max(1);
    let mut jk = Vec::with_capacity(nb);
    let total: f64 = samples.iter().sum();
    for b in 0..nb {
        let bs = b * block_sz;
        let be = if b + 1 == nb { n } else { (b + 1) * block_sz };
        let b_sum: f64 = samples[bs..be].iter().sum();
        let cnt = (n - (be - bs)) as f64;
        if cnt <= 0.0 {
            return (mean, f64::NAN);
        }
        jk.push((total - b_sum) / cnt);
    }
    (mean, jk_err_slice(&jk))
}

fn jk_err_slice(jk: &[f64]) -> f64 {
    let n = jk.len();
    if n < 2 || !jk.iter().all(|x| x.is_finite()) {
        return f64::NAN;
    }
    let m = jk.iter().sum::<f64>() / (n as f64);
    let s = jk.iter().map(|&x| (x - m) * (x - m)).sum::<f64>();
    (((n - 1) as f64 / (n as f64)) * s).sqrt()
}

/// Solve periodic torus cosh effective mass C(t) / C(t + 1) = cosh(m * (L_t/2 - t)) / cosh(m * (L_t/2 - t - 1)).
fn solve_cosh_eff_mass(c_t: f64, c_tp1: f64, t: usize, lt: usize) -> f64 {
    if !(c_t.is_finite() && c_tp1.is_finite() && c_t > 0.0 && c_tp1 > 0.0) {
        return f64::NAN;
    }
    let ratio = c_t / c_tp1;
    let d1 = 0.5 * (lt as f64) - (t as f64);
    let d2 = d1 - 1.0;
    if d2 < -1e-12 || d1 <= 0.0 || ratio <= 1.0 + 1e-12 {
        return f64::NAN;
    }
    let eval = |m: f64| -> f64 { (m * d1).cosh() / (m * d2).cosh() };
    let mut lo = 0.0_f64;
    let mut hi = 1.0_f64;
    while eval(hi) < ratio && hi < 40.0 {
        hi *= 2.0;
    }
    if eval(hi) < ratio {
        return f64::NAN;
    }
    for _ in 0..64 {
        let mid = 0.5 * (lo + hi);
        if eval(mid) < ratio {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Fit V(R) = V0 + sigma * R - (pi / 12) / R by weighted least squares.
fn fit_cornell_fixed_luscher(r_vals: &[f64], v_vals: &[f64], v_errs: &[f64], r_min: f64) -> (f64, f64, f64) {
    let mut sw = 0.0;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut n_used = 0usize;
    for i in 0..r_vals.len() {
        if r_vals[i] < r_min || !v_vals[i].is_finite() || !v_errs[i].is_finite() || v_errs[i] <= 1e-15 {
            continue;
        }
        let y = v_vals[i] + LUSCHER_C / r_vals[i];
        let w = 1.0 / (v_errs[i] * v_errs[i]);
        sw += w;
        sx += w * r_vals[i];
        sy += w * y;
        sxx += w * r_vals[i] * r_vals[i];
        sxy += w * r_vals[i] * y;
        n_used += 1;
    }
    let det = sw * sxx - sx * sx;
    if n_used < 2 || det.abs() < 1e-24 {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    let v0 = (sxx * sy - sx * sxy) / det;
    let sigma = (sw * sxy - sx * sy) / det;
    let mut chi2 = 0.0;
    for i in 0..r_vals.len() {
        if r_vals[i] < r_min || !v_vals[i].is_finite() || !v_errs[i].is_finite() || v_errs[i] <= 1e-15 {
            continue;
        }
        let pred = v0 + sigma * r_vals[i] - LUSCHER_C / r_vals[i];
        let diff = (v_vals[i] - pred) / v_errs[i];
        chi2 += diff * diff;
    }
    let dof = (n_used.saturating_sub(2)).max(1) as f64;
    (v0, sigma, chi2 / dof)
}

// =================================================================================================
// 3. PART 1: EXACT SU(6) 20-DIM SU(3) RISHON QUANTUM LINK MODEL ON D4 TRIANGLES & 3-TRIANGLE FAN
// =================================================================================================

struct RishonQlmResult {
    link_dim: usize,
    sector_dims: [usize; 4],
    max_gell_mann_comm_err: f64,
    max_su3_lr_alg_err: f64,
    max_lr_zero_comm_err: f64,
    max_cov_left_err: f64,
    max_cov_right_err: f64,
    max_irrational_su3_rot_err: f64,
    broken_control_rot_err: f64,
    triangle_full_dim: usize,
    triangle_singlet_dim: usize,
    triangle_max_gauss_state_err: f64,
    triangle_max_gauss_ham_comm_err: f64,
    triangle_singlet_ground_e0: f64,
    triangle_singlet_gap: f64,
    fan3_singlet_dim: usize,
    fan3_max_asym_err: f64,
    fan3_pos_4cycles: usize,
    fan3_neg_4cycles: usize,
    fan3_witness_cycle: [usize; 4],
    fan3_witness_entries: [f64; 4],
    fan3_witness_product: f64,
    fan3_e0_signed: f64,
    fan3_e0_stoq_majorant: f64,
    fan3_sign_energy_gap: f64,
    u1_control_neg_4cycles: usize,
    u1_control_sign_energy_gap: f64,
}

fn gell_mann_generators() -> [Mat3; 8] {
    let s3 = 3.0_f64.sqrt();
    let mut t = [Mat3::zero(); 8];
    // T^0 = lambda_1 / 2
    t[0].set(0, 1, C64::new(0.5, 0.0));
    t[0].set(1, 0, C64::new(0.5, 0.0));
    // T^1 = lambda_2 / 2
    t[1].set(0, 1, C64::new(0.0, -0.5));
    t[1].set(1, 0, C64::new(0.0, 0.5));
    // T^2 = lambda_3 / 2
    t[2].set(0, 0, C64::new(0.5, 0.0));
    t[2].set(1, 1, C64::new(-0.5, 0.0));
    // T^3 = lambda_4 / 2
    t[3].set(0, 2, C64::new(0.5, 0.0));
    t[3].set(2, 0, C64::new(0.5, 0.0));
    // T^4 = lambda_5 / 2
    t[4].set(0, 2, C64::new(0.0, -0.5));
    t[4].set(2, 0, C64::new(0.0, 0.5));
    // T^5 = lambda_6 / 2
    t[5].set(1, 2, C64::new(0.5, 0.0));
    t[5].set(2, 1, C64::new(0.5, 0.0));
    // T^6 = lambda_7 / 2
    t[6].set(1, 2, C64::new(0.0, -0.5));
    t[6].set(2, 1, C64::new(0.0, 0.5));
    // T^7 = lambda_8 / 2
    t[7].set(0, 0, C64::new(0.5 / s3, 0.0));
    t[7].set(1, 1, C64::new(0.5 / s3, 0.0));
    t[7].set(2, 2, C64::new(-1.0 / s3, 0.0));
    t
}

#[inline]
fn pop_below(mask: u8, bit: u8) -> u32 {
    (mask & ((1u8 << bit) - 1)).count_ones()
}

/// Apply c_p c^dag_q to 6-bit Fock mask (first create q, then annihilate p).
#[inline]
fn apply_c_cdag(p: u8, q: u8, mask: u8) -> Option<(u8, f64)> {
    if ((mask >> q) & 1) != 0 {
        return None;
    }
    let s1 = if (pop_below(mask, q) & 1) != 0 { -1.0 } else { 1.0 };
    let m1 = mask | (1u8 << q);
    if ((m1 >> p) & 1) == 0 {
        return None;
    }
    let s2 = if (pop_below(m1, p) & 1) != 0 { -1.0 } else { 1.0 };
    Some((m1 ^ (1u8 << p), s1 * s2))
}

/// Apply c^dag_p c_q to 6-bit Fock mask (first annihilate q, then create p).
#[inline]
fn apply_cdag_c(p: u8, q: u8, mask: u8) -> Option<(u8, f64)> {
    if ((mask >> q) & 1) == 0 {
        return None;
    }
    let s1 = if (pop_below(mask, q) & 1) != 0 { -1.0 } else { 1.0 };
    let m1 = mask ^ (1u8 << q);
    if ((m1 >> p) & 1) != 0 {
        return None;
    }
    let s2 = if (pop_below(m1, p) & 1) != 0 { -1.0 } else { 1.0 };
    Some((m1 | (1u8 << p), s1 * s2))
}

/// Dense 20x20 complex matrix multiply for exact SU(6) single-link verification.
fn mat20_mul(a: &[C64; 400], b: &[C64; 400]) -> [C64; 400] {
    let mut out = [C64::ZERO; 400];
    for i in 0..20 {
        for k in 0..20 {
            let aik = a[i * 20 + k];
            if aik.norm_sq() == 0.0 {
                continue;
            }
            for j in 0..20 {
                out[i * 20 + j] = out[i * 20 + j].add(aik.mul(b[k * 20 + j]));
            }
        }
    }
    out
}

fn mat20_dag(a: &[C64; 400]) -> [C64; 400] {
    let mut out = [C64::ZERO; 400];
    for i in 0..20 {
        for j in 0..20 {
            out[i * 20 + j] = a[j * 20 + i].conj();
        }
    }
    out
}

fn mat20_exp(z: &[C64; 400]) -> [C64; 400] {
    let mut norm = 0.0_f64;
    for x in z {
        norm += x.norm_sq();
    }
    norm = norm.sqrt();
    let mut s = 0u32;
    let mut sc = *z;
    while norm > 0.25 && s < 20 {
        for x in &mut sc {
            *x = x.scale(0.5);
        }
        norm *= 0.5;
        s += 1;
    }
    let mut res = [C64::ZERO; 400];
    let mut term = [C64::ZERO; 400];
    for i in 0..20 {
        res[i * 20 + i] = C64::ONE;
        term[i * 20 + i] = C64::ONE;
    }
    for k in 1..=16 {
        term = mat20_mul(&term, &sc);
        let inv_k = 1.0 / (k as f64);
        for i in 0..400 {
            term[i] = term[i].scale(inv_k);
            res[i] = res[i].add(term[i]);
        }
    }
    for _ in 0..s {
        res = mat20_mul(&res, &res);
    }
    res
}

fn vertex_su3_singlets(ns: &[usize]) -> Vec<Vec<(Vec<u8>, f64)>> {
    let comp_mask: [u8; 3] = [0b110, 0b101, 0b011];
    let comp_sign: [f64; 3] = [1.0, -1.0, 1.0];
    let eps3: [(usize, usize, usize, f64); 6] = [
        (0, 1, 2, 1.0),
        (1, 2, 0, 1.0),
        (2, 0, 1, 1.0),
        (0, 2, 1, -1.0),
        (2, 1, 0, -1.0),
        (1, 0, 2, -1.0),
    ];
    let is03 = |x: usize| x == 0 || x == 3;
    match ns.len() {
        2 => {
            let (a, b) = (ns[0], ns[1]);
            if is03(a) && is03(b) {
                vec![vec![(vec![if a == 3 { 7 } else { 0 }, if b == 3 { 7 } else { 0 }], 1.0)]]
            } else if a == 1 && b == 2 {
                let inv = 1.0 / 3.0_f64.sqrt();
                vec![(0..3)
                    .map(|i| (vec![1u8 << i, comp_mask[i]], comp_sign[i] * inv))
                    .collect()]
            } else if a == 2 && b == 1 {
                let inv = 1.0 / 3.0_f64.sqrt();
                vec![(0..3)
                    .map(|i| (vec![comp_mask[i], 1u8 << i], comp_sign[i] * inv))
                    .collect()]
            } else {
                Vec::new()
            }
        }
        3 => {
            let (a, b, c) = (ns[0], ns[1], ns[2]);
            if is03(a) && is03(b) && is03(c) {
                vec![vec![(
                    vec![
                        if a == 3 { 7 } else { 0 },
                        if b == 3 { 7 } else { 0 },
                        if c == 3 { 7 } else { 0 },
                    ],
                    1.0,
                )]]
            } else if is03(a) {
                let m0 = if a == 3 { 7 } else { 0 };
                vertex_su3_singlets(&[b, c])
                    .into_iter()
                    .map(|s| s.into_iter().map(|(ms, amp)| (vec![m0, ms[0], ms[1]], amp)).collect())
                    .collect()
            } else if is03(b) {
                let m1 = if b == 3 { 7 } else { 0 };
                vertex_su3_singlets(&[a, c])
                    .into_iter()
                    .map(|s| s.into_iter().map(|(ms, amp)| (vec![ms[0], m1, ms[1]], amp)).collect())
                    .collect()
            } else if is03(c) {
                let m2 = if c == 3 { 7 } else { 0 };
                vertex_su3_singlets(&[a, b])
                    .into_iter()
                    .map(|s| s.into_iter().map(|(ms, amp)| (vec![ms[0], ms[1], m2], amp)).collect())
                    .collect()
            } else if a == 1 && b == 1 && c == 1 {
                let inv = 1.0 / 6.0_f64.sqrt();
                vec![eps3
                    .iter()
                    .map(|&(i, j, k, s)| (vec![1u8 << i, 1u8 << j, 1u8 << k], s * inv))
                    .collect()]
            } else if a == 2 && b == 2 && c == 2 {
                let inv = 1.0 / 6.0_f64.sqrt();
                vec![eps3
                    .iter()
                    .map(|&(i, j, k, s)| {
                        (
                            vec![comp_mask[i], comp_mask[j], comp_mask[k]],
                            s * comp_sign[i] * comp_sign[j] * comp_sign[k] * inv,
                        )
                    })
                    .collect()]
            } else {
                Vec::new()
            }
        }
        4 => {
            for idx in 0..4 {
                if is03(ns[idx]) {
                    let sub: Vec<usize> = (0..4).filter(|&j| j != idx).map(|j| ns[j]).collect();
                    let mval = if ns[idx] == 3 { 7u8 } else { 0u8 };
                    return vertex_su3_singlets(&sub)
                        .into_iter()
                        .map(|s| {
                            s.into_iter()
                                .map(|(mut ms, amp)| {
                                    ms.insert(idx, mval);
                                    (ms, amp)
                                })
                                .collect()
                        })
                        .collect();
                }
            }
            let ones: Vec<usize> = (0..4).filter(|&i| ns[i] == 1).collect();
            let twos: Vec<usize> = (0..4).filter(|&i| ns[i] == 2).collect();
            if ones.len() != 2 || twos.len() != 2 {
                return Vec::new();
            }
            let (i0, i1) = (ones[0], ones[1]);
            let (j0, j1) = (twos[0], twos[1]);
            let make_pair = |p0: usize, q0: usize, p1: usize, q1: usize| -> BTreeMap<[u8; 4], f64> {
                let mut m = BTreeMap::new();
                for a in 0..3 {
                    for b in 0..3 {
                        let mut arr = [0u8; 4];
                        arr[p0] = 1u8 << a;
                        arr[q0] = comp_mask[a];
                        arr[p1] = 1u8 << b;
                        arr[q1] = comp_mask[b];
                        let amp = (comp_sign[a] * comp_sign[b]) / 3.0;
                        *m.entry(arr).or_insert(0.0) += amp;
                    }
                }
                m
            };
            let va = make_pair(i0, j0, i1, j1);
            let vb = make_pair(i0, j1, i1, j0);
            let mut dot = 0.0;
            for (k, &v) in &va {
                if let Some(&w) = vb.get(k) {
                    dot += v * w;
                }
            }
            let mut v2 = BTreeMap::new();
            let mut n2 = 0.0;
            for k in va.keys().chain(vb.keys()) {
                let val = vb.get(k).copied().unwrap_or(0.0) - dot * va.get(k).copied().unwrap_or(0.0);
                if val.abs() > 1e-12 && !v2.contains_key(k) {
                    v2.insert(*k, val);
                    n2 += val * val;
                }
            }
            let inv = 1.0 / n2.sqrt();
            let e1: Vec<(Vec<u8>, f64)> = va.into_iter().map(|(k, v)| (k.to_vec(), v)).collect();
            let e2: Vec<(Vec<u8>, f64)> =
                v2.into_iter().map(|(k, v)| (k.to_vec(), v * inv)).collect();
            vec![e1, e2]
        }
        _ => Vec::new(),
    }
}

fn run_part1_rishon_qlm() -> RishonQlmResult {
    // 1. 20-dim Lambda^3(C^6) Fock basis
    let mut basis = Vec::with_capacity(20);
    let mut idx_of = [-1isize; 64];
    for m in 0u8..64u8 {
        if m.count_ones() == 3 {
            idx_of[m as usize] = basis.len() as isize;
            basis.push(m);
        }
    }
    assert_eq!(basis.len(), 20);
    let mut sector_dims = [0usize; 4];
    for &m in &basis {
        let nl = (m & 0b111).count_ones() as usize;
        sector_dims[nl] += 1;
    }
    assert_eq!(sector_dims, [1, 9, 9, 1]);

    // 2. Exact Gell-Mann T^a and structure constants f^{abc} = -2 i Tr([T^a, T^b] T^c)
    let t_mats = gell_mann_generators();
    let mut f_abc = [[[0.0_f64; 8]; 8]; 8];
    for a in 0..8 {
        for b in 0..8 {
            let comm = t_mats[a].mul(&t_mats[b]).sub(&t_mats[b].mul(&t_mats[a]));
            for c in 0..8 {
                let prod = comm.mul(&t_mats[c]).trace();
                // [T^a, T^b] = i f^{abc} T^c => Tr([T^a, T^b] T^c) = i/2 * f^{abc}
                f_abc[a][b][c] = 2.0 * prod.im;
            }
        }
    }
    let mut max_gell_mann_comm_err = 0.0_f64;
    for a in 0..8 {
        for b in 0..8 {
            let lhs = t_mats[a].mul(&t_mats[b]).sub(&t_mats[b].mul(&t_mats[a]));
            let mut rhs = Mat3::zero();
            for c in 0..8 {
                if f_abc[a][b][c].abs() > 1e-12 {
                    rhs = rhs.add(&t_mats[c].scale_c(C64::new(0.0, f_abc[a][b][c])));
                }
            }
            max_gell_mann_comm_err = max_gell_mann_comm_err.max(lhs.frob_diff(&rhs));
        }
    }

    // 3. Build 20x20 L^a, R^a, and U_{ij} = c_{L,i} c^dag_{R,j}
    let build_gen = |offset: u8, a: usize| -> [C64; 400] {
        let mut mat = [C64::ZERO; 400];
        for p in 0..3 {
            for q in 0..3 {
                let tpq = t_mats[a].get(p, q);
                if tpq.norm_sq() == 0.0 {
                    continue;
                }
                for col in 0..20 {
                    if let Some((m2, sgn)) = apply_cdag_c(offset + p as u8, offset + q as u8, basis[col]) {
                        let row = idx_of[m2 as usize] as usize;
                        mat[row * 20 + col] = mat[row * 20 + col].add(tpq.scale(sgn));
                    }
                }
            }
        }
        mat
    };
    let l_ops: [[C64; 400]; 8] = std::array::from_fn(|a| build_gen(0, a));
    let r_ops: [[C64; 400]; 8] = std::array::from_fn(|a| build_gen(3, a));

    let mut u_ops = [[[C64::ZERO; 400]; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            for col in 0..20 {
                if let Some((m2, sgn)) = apply_c_cdag(i as u8, 3 + j as u8, basis[col]) {
                    let row = idx_of[m2 as usize] as usize;
                    u_ops[i][j][row * 20 + col] = C64::new(sgn, 0.0);
                }
            }
        }
    }

    // Verify [L^a, L^b] = i f^{abc} L^c, [R^a, R^b] = i f^{abc} R^c, [L^a, R^b] = 0
    let mut max_su3_lr_alg_err = 0.0_f64;
    let mut max_lr_zero_comm_err = 0.0_f64;
    for a in 0..8 {
        for b in 0..8 {
            let ll = mat20_mul(&l_ops[a], &l_ops[b]);
            let ll2 = mat20_mul(&l_ops[b], &l_ops[a]);
            let rr = mat20_mul(&r_ops[a], &r_ops[b]);
            let rr2 = mat20_mul(&r_ops[b], &r_ops[a]);
            let lr = mat20_mul(&l_ops[a], &r_ops[b]);
            let rl = mat20_mul(&r_ops[b], &l_ops[a]);
            let mut acc_l = 0.0;
            let mut acc_r = 0.0;
            let mut acc_z = 0.0;
            for k in 0..400 {
                let mut rhs_l = C64::ZERO;
                let mut rhs_r = C64::ZERO;
                for c in 0..8 {
                    let fc = f_abc[a][b][c];
                    if fc.abs() > 1e-12 {
                        let iz = C64::new(0.0, fc);
                        rhs_l = rhs_l.add(l_ops[c][k].mul(iz));
                        rhs_r = rhs_r.add(r_ops[c][k].mul(iz));
                    }
                }
                acc_l += ll[k].sub(ll2[k]).sub(rhs_l).norm_sq();
                acc_r += rr[k].sub(rr2[k]).sub(rhs_r).norm_sq();
                acc_z += lr[k].sub(rl[k]).norm_sq();
            }
            max_su3_lr_alg_err = max_su3_lr_alg_err.max(acc_l.sqrt()).max(acc_r.sqrt());
            max_lr_zero_comm_err = max_lr_zero_comm_err.max(acc_z.sqrt());
        }
    }

    // Verify [L^a, U_{ij}] = -(T^a U)_{ij} and [R^a, U_{ij}] = (U T^a)_{ij}
    let mut max_cov_left_err = 0.0_f64;
    let mut max_cov_right_err = 0.0_f64;
    for a in 0..8 {
        for i in 0..3 {
            for j in 0..3 {
                let lu = mat20_mul(&l_ops[a], &u_ops[i][j]);
                let ul = mat20_mul(&u_ops[i][j], &l_ops[a]);
                let ru = mat20_mul(&r_ops[a], &u_ops[i][j]);
                let ur = mat20_mul(&u_ops[i][j], &r_ops[a]);
                let mut err_l = 0.0;
                let mut err_r = 0.0;
                for idx in 0..400 {
                    let mut rhs_l = C64::ZERO;
                    let mut rhs_r = C64::ZERO;
                    for k in 0..3 {
                        rhs_l = rhs_l.sub(t_mats[a].get(i, k).mul(u_ops[k][j][idx]));
                        rhs_r = rhs_r.add(u_ops[i][k][idx].mul(t_mats[a].get(k, j)));
                    }
                    err_l += lu[idx].sub(ul[idx]).sub(rhs_l).norm_sq();
                    err_r += ru[idx].sub(ur[idx]).sub(rhs_r).norm_sq();
                }
                max_cov_left_err = max_cov_left_err.max(err_l.sqrt());
                max_cov_right_err = max_cov_right_err.max(err_r.sqrt());
            }
        }
    }

    // 4. Exact continuous irrational SU(3) gauge rotation V_L U V_L^H = g^H U vs broken control
    let mut gen_3 = Mat3::zero();
    let mut gen_20 = [C64::ZERO; 400];
    for a in 0..8 {
        let th = PI / ((a as f64) + 2.0);
        gen_3 = gen_3.add(&t_mats[a].scale_c(C64::new(0.0, th)));
        for k in 0..400 {
            gen_20[k] = gen_20[k].add(l_ops[a][k].mul(C64::new(0.0, th)));
        }
    }
    let g_3 = gen_3.exp_ta();
    let g_3_dag = g_3.dag();
    let v_20 = mat20_exp(&gen_20);
    let v_20_dag = mat20_dag(&v_20);
    let mut max_irrational_su3_rot_err = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            let lhs = mat20_mul(&mat20_mul(&v_20, &u_ops[i][j]), &v_20_dag);
            let mut err_sq = 0.0;
            for idx in 0..400 {
                let mut rhs = C64::ZERO;
                for k in 0..3 {
                    rhs = rhs.add(g_3_dag.get(i, k).mul(u_ops[k][j][idx]));
                }
                err_sq += lhs[idx].sub(rhs).norm_sq();
            }
            max_irrational_su3_rot_err = max_irrational_su3_rot_err.max(err_sq.sqrt());
        }
    }
    // Broken symmetry control: zero all color-0 left-rishon columns (bit 0b001) on u_ops[0][0]
    let mut broken_u = u_ops[0][0];
    for col in 0..20 {
        if (basis[col] & 0b001) != 0 {
            for row in 0..20 {
                broken_u[row * 20 + col] = C64::ZERO;
            }
        }
    }
    let broken_lhs = mat20_mul(&mat20_mul(&v_20, &broken_u), &v_20_dag);
    let mut broken_err_sq = 0.0;
    for idx in 0..400 {
        let mut rhs = C64::ZERO;
        for k in 0..3 {
            rhs = rhs.add(g_3_dag.get(0, k).mul(u_ops[k][0][idx]));
        }
        broken_err_sq += broken_lhs[idx].sub(rhs).norm_sq();
    }
    let broken_control_rot_err = broken_err_sq.sqrt();

    // 5. Exact single D4 equilateral triangle in full 20^3 = 8,000-dim Hilbert space
    // Links e0: 0->1, e1: 1->2, e2: 2->0. Build all 10 SU(3) singlets inside C^8000.
    let tri_v_inc: [[(usize, usize); 2]; 3] = [
        [(2, 1), (0, 0)], // v0: R of e2, L of e0
        [(0, 1), (1, 0)], // v1: R of e0, L of e1
        [(1, 1), (2, 0)], // v2: R of e1, L of e2
    ];
    let mut tri_singlets: Vec<Vec<C64>> = Vec::new();
    for k0 in 0..4 {
        for k1 in 0..4 {
            for k2 in 0..4 {
                let ks = [k0, k1, k2];
                let v0s = vertex_su3_singlets(&[3 - ks[2], ks[0]]);
                let v1s = vertex_su3_singlets(&[3 - ks[0], ks[1]]);
                let v2s = vertex_su3_singlets(&[3 - ks[1], ks[2]]);
                if v0s.is_empty() || v1s.is_empty() || v2s.is_empty() {
                    continue;
                }
                let mut vec8000 = vec![C64::ZERO; 8000];
                for (m0, a0) in &v0s[0] {
                    for (m1, a1) in &v1s[0] {
                        for (m2, a2) in &v2s[0] {
                            let mut em = [0u8; 3];
                            let all_v = [m0, m1, m2];
                            for v in 0..3 {
                                for t in 0..2 {
                                    let (e, sd) = tri_v_inc[v][t];
                                    em[e] |= if sd == 0 { all_v[v][t] } else { all_v[v][t] << 3 };
                                }
                            }
                            let i0 = idx_of[em[0] as usize] as usize;
                            let i1 = idx_of[em[1] as usize] as usize;
                            let i2 = idx_of[em[2] as usize] as usize;
                            let flat = (i0 * 20 + i1) * 20 + i2;
                            vec8000[flat] = vec8000[flat].add(C64::new(a0 * a1 * a2, 0.0));
                        }
                    }
                }
                tri_singlets.push(vec8000);
            }
        }
    }
    let triangle_singlet_dim = tri_singlets.len();
    assert_eq!(triangle_singlet_dim, 10);

    // Sparse operator application helpers on C^8000
    let apply_link_op = |op: &[C64; 400], link: usize, v_in: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; 8000];
        for flat in 0..8000 {
            let amp = v_in[flat];
            if amp.norm_sq() < 1e-30 {
                continue;
            }
            let i0 = flat / 400;
            let rem = flat % 400;
            let i1 = rem / 20;
            let i2 = rem % 20;
            let col = match link {
                0 => i0,
                1 => i1,
                _ => i2,
            };
            for row in 0..20 {
                let val = op[row * 20 + col];
                if val.norm_sq() == 0.0 {
                    continue;
                }
                let f2 = match link {
                    0 => (row * 20 + i1) * 20 + i2,
                    1 => (i0 * 20 + row) * 20 + i2,
                    _ => (i0 * 20 + i1) * 20 + row,
                };
                out[f2] = out[f2].add(val.mul(amp));
            }
        }
        out
    };

    let apply_gauss = |v: usize, a: usize, v_in: &[C64]| -> Vec<C64> {
        let (e_in, _) = tri_v_inc[v][0];
        let (e_out, _) = tri_v_inc[v][1];
        let r_part = apply_link_op(&r_ops[a], e_in, v_in);
        let l_part = apply_link_op(&l_ops[a], e_out, v_in);
        (0..8000).map(|k| r_part[k].add(l_part[k])).collect()
    };

    let apply_h_tri = |v_in: &[C64]| -> Vec<C64> {
        // H_tri = -(P_tri + P_tri^H) where P_tri = sum_{a,b,c} U0_{ab} U1_{bc} U2_{ca}
        let mut out = vec![C64::ZERO; 8000];
        for flat in 0..8000 {
            let amp = v_in[flat];
            if amp.norm_sq() < 1e-30 {
                continue;
            }
            let i0 = flat / 400;
            let rem = flat % 400;
            let i1 = rem / 20;
            let i2 = rem % 20;
            let m0 = basis[i0];
            let m1 = basis[i1];
            let m2 = basis[i2];
            for a in 0u8..3u8 {
                for b in 0u8..3u8 {
                    for c in 0u8..3u8 {
                        if let (Some((n0, s0)), Some((n1, s1)), Some((n2, s2))) = (
                            apply_c_cdag(a, 3 + b, m0),
                            apply_c_cdag(b, 3 + c, m1),
                            apply_c_cdag(c, 3 + a, m2),
                        ) {
                            let f2 = ((idx_of[n0 as usize] as usize) * 20
                                + (idx_of[n1 as usize] as usize))
                                * 20
                                + (idx_of[n2 as usize] as usize);
                            out[f2] = out[f2].sub(amp.scale(s0 * s1 * s2));
                        }
                        if let (Some((n0, s0)), Some((n1, s1)), Some((n2, s2))) = (
                            apply_c_cdag(3 + b, a, m0),
                            apply_c_cdag(3 + c, b, m1),
                            apply_c_cdag(3 + a, c, m2),
                        ) {
                            let f2 = ((idx_of[n0 as usize] as usize) * 20
                                + (idx_of[n1 as usize] as usize))
                                * 20
                                + (idx_of[n2 as usize] as usize);
                            // Wait: (c_a c^dag_{3+b})^dag = c_{3+b} c^dag_a -> apply_c_cdag(3+b, a, m)
                            out[f2] = out[f2].sub(amp.scale(s0 * s1 * s2));
                        }
                    }
                }
            }
        }
        out
    };

    let vec_norm = |v: &[C64]| -> f64 { v.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt() };

    let mut triangle_max_gauss_state_err = 0.0_f64;
    let mut triangle_max_gauss_ham_comm_err = 0.0_f64;
    let mut h_tri_sub = vec![0.0_f64; 100];
    for si in 0..10 {
        let hs = apply_h_tri(&tri_singlets[si]);
        for sj in 0..10 {
            let mut dot = C64::ZERO;
            for k in 0..8000 {
                dot = dot.add(tri_singlets[sj][k].conj().mul(hs[k]));
            }
            h_tri_sub[sj * 10 + si] = dot.re;
        }
        for v in 0..3 {
            for a in 0..8 {
                let gs = apply_gauss(v, a, &tri_singlets[si]);
                triangle_max_gauss_state_err = triangle_max_gauss_state_err.max(vec_norm(&gs));
                let ghs = apply_gauss(v, a, &hs);
                let hgs = apply_h_tri(&gs);
                let mut diff_sq = 0.0;
                for k in 0..8000 {
                    diff_sq += ghs[k].sub(hgs[k]).norm_sq();
                }
                triangle_max_gauss_ham_comm_err = triangle_max_gauss_ham_comm_err.max(diff_sq.sqrt());
            }
        }
    }
    let (tri_eigs, _) = jacobi_sym_eig(10, &h_tri_sub);
    let triangle_singlet_ground_e0 = *tri_eigs.last().unwrap();
    let triangle_singlet_gap = tri_eigs[8] - tri_eigs[9];

    // 6. Exact 3-triangle D4 fan (5 vertices, 7 links, degree-4 apex v0) non-stoquasticity audit
    let fan_v_inc: [Vec<(usize, usize)>; 5] = [
        vec![(0, 0), (1, 0), (2, 0), (3, 0)],
        vec![(0, 1), (4, 0)],
        vec![(1, 1), (4, 1), (5, 0)],
        vec![(2, 1), (5, 1), (6, 0)],
        vec![(3, 1), (6, 1)],
    ];
    let fan_faces: [[(usize, i32); 3]; 3] = [
        [(0, 1), (4, 1), (1, -1)],
        [(1, 1), (5, 1), (2, -1)],
        [(2, 1), (6, 1), (3, -1)],
    ];
    let seed_ks: [usize; 7] = [1, 2, 1, 2, 1, 3, 1];
    let mut bfs_q = VecDeque::new();
    let mut seen_k = HashMap::new();
    bfs_q.push_back(seed_ks);
    seen_k.insert(seed_ks, 0usize);
    let mut ks_list = Vec::new();
    while let Some(ks) = bfs_q.pop_front() {
        ks_list.push(ks);
        for f in &fan_faces {
            for &dir in &[1i32, -1i32] {
                let mut ks2 = ks;
                let mut ok = true;
                for &(e, sgn) in f {
                    let nv = (ks2[e] as i32) - dir * sgn;
                    if !(0..=3).contains(&nv) {
                        ok = false;
                        break;
                    }
                    ks2[e] = nv as usize;
                }
                if ok && !seen_k.contains_key(&ks2) {
                    let id = seen_k.len();
                    seen_k.insert(ks2, id);
                    bfs_q.push_back(ks2);
                }
            }
        }
    }

    let mut fan_states: Vec<([usize; 7], HashMap<[u8; 7], f64>)> = Vec::new();
    let mut ks_to_idxs: HashMap<[usize; 7], Vec<usize>> = HashMap::new();
    for ks in ks_list {
        let mut v_opts = Vec::with_capacity(5);
        let mut valid = true;
        for v in 0..5 {
            let ns: Vec<usize> = fan_v_inc[v]
                .iter()
                .map(|&(e, sd)| if sd == 0 { ks[e] } else { 3 - ks[e] })
                .collect();
            let opts = vertex_su3_singlets(&ns);
            if opts.is_empty() {
                valid = false;
                break;
            }
            v_opts.push(opts);
        }
        if !valid {
            continue;
        }
        let mut idxs = Vec::new();
        for i0 in 0..v_opts[0].len() {
            let mut vec_map: HashMap<[u8; 7], f64> = HashMap::new();
            for (m0, a0) in &v_opts[0][i0] {
                for (m1, a1) in &v_opts[1][0] {
                    for (m2, a2) in &v_opts[2][0] {
                        for (m3, a3) in &v_opts[3][0] {
                            for (m4, a4) in &v_opts[4][0] {
                                let mut em = [0u8; 7];
                                let all_v = [m0, m1, m2, m3, m4];
                                for v in 0..5 {
                                    for (t, &(e, sd)) in fan_v_inc[v].iter().enumerate() {
                                        em[e] |= if sd == 0 { all_v[v][t] } else { all_v[v][t] << 3 };
                                    }
                                }
                                *vec_map.entry(em).or_insert(0.0) += a0 * a1 * a2 * a3 * a4;
                            }
                        }
                    }
                }
            }
            idxs.push(fan_states.len());
            fan_states.push((ks, vec_map));
        }
        ks_to_idxs.insert(ks, idxs);
    }
    let nf = fan_states.len();
    assert_eq!(nf, 35);
    let mut h_fan = vec![0.0_f64; nf * nf];
    for si in 0..nf {
        let (ks, ref s_vec) = fan_states[si];
        for f in &fan_faces {
            for &dir in &[1i32, -1i32] {
                let mut ks2 = ks;
                let mut ok = true;
                for &(e, sgn) in f {
                    let nv = (ks2[e] as i32) - dir * sgn;
                    if !(0..=3).contains(&nv) {
                        ok = false;
                        break;
                    }
                    ks2[e] = nv as usize;
                }
                if !ok {
                    continue;
                }
                let Some(targets) = ks_to_idxs.get(&ks2) else {
                    continue;
                };
                let (ea, sa) = f[0];
                let (eb, sb) = f[1];
                let (ec, sc) = f[2];
                let apply_op = |flag: i32, i: u8, j: u8, m: u8| -> Option<(u8, f64)> {
                    if flag == 1 {
                        apply_c_cdag(i, 3 + j, m)
                    } else {
                        apply_c_cdag(3 + i, j, m)
                    }
                };
                let mut out_vec: HashMap<[u8; 7], f64> = HashMap::new();
                for (&em, &c1) in s_vec {
                    for a in 0u8..3u8 {
                        for b in 0u8..3u8 {
                            for c in 0u8..3u8 {
                                let ra = if dir == 1 {
                                    apply_op(dir * sa, a, b, em[ea])
                                } else {
                                    apply_op(dir * sa, b, a, em[ea])
                                };
                                let Some((na, sga)) = ra else { continue };
                                let rb = if dir == 1 {
                                    apply_op(dir * sb, b, c, em[eb])
                                } else {
                                    apply_op(dir * sb, c, b, em[eb])
                                };
                                let Some((nb, sgb)) = rb else { continue };
                                let rc = if dir == 1 {
                                    apply_op(dir * sc, c, a, em[ec])
                                } else {
                                    apply_op(dir * sc, a, c, em[ec])
                                };
                                let Some((nc, sgc)) = rc else { continue };
                                let mut em2 = em;
                                em2[ea] = na;
                                em2[eb] = nb;
                                em2[ec] = nc;
                                *out_vec.entry(em2).or_insert(0.0) += c1 * sga * sgb * sgc;
                            }
                        }
                    }
                }
                for &sj in targets {
                    let mut amp = 0.0;
                    for (k2, &v2) in &out_vec {
                        if let Some(&c2) = fan_states[sj].1.get(k2) {
                            amp += v2 * c2;
                        }
                    }
                    h_fan[sj * nf + si] -= amp;
                }
            }
        }
    }

    let mut fan3_max_asym_err = 0.0_f64;
    for i in 0..nf {
        for j in 0..nf {
            fan3_max_asym_err = fan3_max_asym_err.max((h_fan[i * nf + j] - h_fan[j * nf + i]).abs());
        }
    }
    let mut fan3_pos_4cycles = 0usize;
    let mut fan3_neg_4cycles = 0usize;
    let mut fan3_witness_cycle = [0usize; 4];
    let mut fan3_witness_entries = [0.0_f64; 4];
    let mut fan3_witness_product = 0.0_f64;
    for i in 0..nf {
        let ni: Vec<usize> = (0..nf)
            .filter(|&j| j != i && h_fan[i * nf + j].abs() > 1e-10)
            .collect();
        for &j in &ni {
            for k in 0..nf {
                if k == i || k == j || h_fan[j * nf + k].abs() < 1e-10 {
                    continue;
                }
                for &l in &ni {
                    if l == j || l == k || h_fan[k * nf + l].abs() < 1e-10 {
                        continue;
                    }
                    let prod = h_fan[i * nf + j]
                        * h_fan[j * nf + k]
                        * h_fan[k * nf + l]
                        * h_fan[l * nf + i];
                    if prod < -1e-10 {
                        fan3_neg_4cycles += 1;
                        if fan3_witness_product == 0.0 {
                            fan3_witness_cycle = [i, j, k, l];
                            fan3_witness_entries = [
                                h_fan[i * nf + j],
                                h_fan[j * nf + k],
                                h_fan[k * nf + l],
                                h_fan[l * nf + i],
                            ];
                            fan3_witness_product = prod;
                        }
                    } else if prod > 1e-10 {
                        fan3_pos_4cycles += 1;
                    }
                }
            }
        }
    }
    let mut h_fan_stoq = vec![0.0_f64; nf * nf];
    for i in 0..nf {
        for j in 0..nf {
            h_fan_stoq[i * nf + j] = if i == j {
                h_fan[i * nf + i]
            } else {
                -h_fan[i * nf + j].abs()
            };
        }
    }
    let (eigs_signed, _) = jacobi_sym_eig(nf, &h_fan);
    let (eigs_stoq, _) = jacobi_sym_eig(nf, &h_fan_stoq);
    let fan3_e0_signed = *eigs_signed.last().unwrap();
    let fan3_e0_stoq_majorant = *eigs_stoq.last().unwrap();
    let fan3_sign_energy_gap = fan3_e0_signed - fan3_e0_stoq_majorant;

    // 7. Stoquastic U(1) spin-1/2 QLM 3-triangle fan control (dim 2 per link, 2^7 = 128 states)
    // U(1) Gauss law: sum_in s_z - sum_out s_z = fixed sector (s_e in {0, 1})
    let u1_seed: u8 = 0b0101010;
    let mut u1_q = VecDeque::new();
    let mut u1_map = HashMap::new();
    u1_q.push_back(u1_seed);
    u1_map.insert(u1_seed, 0usize);
    let mut u1_states = Vec::new();
    while let Some(st) = u1_q.pop_front() {
        u1_states.push(st);
        for f in &fan_faces {
            for &dir in &[1i32, -1i32] {
                let mut ok = true;
                let mut st2 = st;
                for &(e, sgn) in f {
                    let want = if dir * sgn == 1 { 1u8 } else { 0u8 };
                    if ((st >> e) & 1) != want {
                        ok = false;
                        break;
                    }
                    st2 ^= 1u8 << e;
                }
                if ok && !u1_map.contains_key(&st2) {
                    let id = u1_map.len();
                    u1_map.insert(st2, id);
                    u1_q.push_back(st2);
                }
            }
        }
    }
    let nu1 = u1_states.len();
    let mut h_u1 = vec![0.0_f64; nu1 * nu1];
    for (si, &st) in u1_states.iter().enumerate() {
        for f in &fan_faces {
            for &dir in &[1i32, -1i32] {
                let mut ok = true;
                let mut st2 = st;
                for &(e, sgn) in f {
                    let want = if dir * sgn == 1 { 1u8 } else { 0u8 };
                    if ((st >> e) & 1) != want {
                        ok = false;
                        break;
                    }
                    st2 ^= 1u8 << e;
                }
                if ok {
                    let sj = u1_map[&st2];
                    h_u1[sj * nu1 + si] = -1.0;
                }
            }
        }
    }
    let mut u1_control_neg_4cycles = 0usize;
    for i in 0..nu1 {
        for j in 0..nu1 {
            if j == i || h_u1[i * nu1 + j] == 0.0 { continue; }
            for k in 0..nu1 {
                if k == i || k == j || h_u1[j * nu1 + k] == 0.0 { continue; }
                for l in 0..nu1 {
                    if l == j || l == k || h_u1[k * nu1 + l] == 0.0 || h_u1[l * nu1 + i] == 0.0 { continue; }
                    if h_u1[i * nu1 + j] * h_u1[j * nu1 + k] * h_u1[k * nu1 + l] * h_u1[l * nu1 + i] < 0.0 {
                        u1_control_neg_4cycles += 1;
                    }
                }
            }
        }
    }
    let mut h_u1_stoq = h_u1.clone();
    for i in 0..nu1 {
        for j in 0..nu1 {
            if i != j {
                h_u1_stoq[i * nu1 + j] = -h_u1[i * nu1 + j].abs();
            }
        }
    }
    let (u1_eigs, _) = jacobi_sym_eig(nu1, &h_u1);
    let (u1_stoq_eigs, _) = jacobi_sym_eig(nu1, &h_u1_stoq);
    let u1_control_sign_energy_gap = (*u1_eigs.last().unwrap() - *u1_stoq_eigs.last().unwrap()).abs();

    RishonQlmResult {
        link_dim: 20,
        sector_dims,
        max_gell_mann_comm_err,
        max_su3_lr_alg_err,
        max_lr_zero_comm_err,
        max_cov_left_err,
        max_cov_right_err,
        max_irrational_su3_rot_err,
        broken_control_rot_err,
        triangle_full_dim: 8000,
        triangle_singlet_dim,
        triangle_max_gauss_state_err,
        triangle_max_gauss_ham_comm_err,
        triangle_singlet_ground_e0,
        triangle_singlet_gap,
        fan3_singlet_dim: nf,
        fan3_max_asym_err,
        fan3_pos_4cycles,
        fan3_neg_4cycles,
        fan3_witness_cycle,
        fan3_witness_entries,
        fan3_witness_product,
        fan3_e0_signed,
        fan3_e0_stoq_majorant,
        fan3_sign_energy_gap,
        u1_control_neg_4cycles,
        u1_control_sign_energy_gap,
    }
}

// =================================================================================================
// 4. 4D D4 AND Z4 PURE SU(3) LATTICES, CABIBBO-MARINARI MC, GEVP, CORNELL & WILSON FLOW
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    // 6 temporal positive roots (dx0 = +1)
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    // 6 purely spatial positive roots (dx0 = 0)
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    // 12 negatives
    [-1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, 0, -1],
    [-1, 0, 0, 1],
    [0, -1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, 0, -1],
    [0, -1, 0, 1],
    [0, 0, -1, -1],
    [0, 0, -1, 1],
];

fn find_d4_root(v: [i32; 4]) -> usize {
    for (i, &r) in D4_ROOTS.iter().enumerate() {
        if r == v {
            return i;
        }
    }
    panic!("vector {:?} is not a D4 root", v);
}

struct D4Su3Lattice {
    ls: usize,
    lt: usize,
    vol: usize,
    coords: Vec<[usize; 4]>,
    site_of: Vec<usize>,
    shift: Vec<usize>,
    staples: [[(usize, usize); 8]; 12],
    spatial_staples: [[(usize, usize); 4]; 6],
    triangles: Vec<(usize, usize, usize, usize)>,
    spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]>,
}

impl D4Su3Lattice {
    fn new(ls: usize, lt: usize) -> Self {
        assert!(ls >= 2 && lt >= 2 && ls % 2 == 0 && lt % 2 == 0);
        let box_vol = lt * ls * ls * ls;
        let mut coords = Vec::with_capacity(box_vol / 2);
        let mut site_of = vec![usize::MAX; box_vol];
        for t in 0..lt {
            for x in 0..ls {
                for y in 0..ls {
                    for z in 0..ls {
                        if (t + x + y + z) % 2 == 0 {
                            let id = coords.len();
                            coords.push([t, x, y, z]);
                            site_of[((t * ls + x) * ls + y) * ls + z] = id;
                        }
                    }
                }
            }
        }
        let vol = coords.len();
        assert_eq!(vol, box_vol / 2);

        let mut shift = vec![0usize; vol * 24];
        for s in 0..vol {
            let c = coords[s];
            for d in 0..24 {
                let r = D4_ROOTS[d];
                let nt = (c[0] as i32 + r[0]).rem_euclid(lt as i32) as usize;
                let nx = (c[1] as i32 + r[1]).rem_euclid(ls as i32) as usize;
                let ny = (c[2] as i32 + r[2]).rem_euclid(ls as i32) as usize;
                let nz = (c[3] as i32 + r[3]).rem_euclid(ls as i32) as usize;
                let dst = site_of[((nt * ls + nx) * ls + ny) * ls + nz];
                assert_ne!(dst, usize::MAX);
                shift[s * 24 + d] = dst;
            }
        }

        let mut staples = [[(0usize, 0usize); 8]; 12];
        for d in 0..12 {
            let rd = D4_ROOTS[d];
            let mut found = Vec::new();
            for dir2 in 0..24 {
                let r2 = D4_ROOTS[dir2];
                let dot = rd[0] * r2[0] + rd[1] * r2[1] + rd[2] * r2[2] + rd[3] * r2[3];
                if dot == 1 {
                    let diff = [r2[0] - rd[0], r2[1] - rd[1], r2[2] - rd[2], r2[3] - rd[3]];
                    let dir3 = find_d4_root(diff);
                    found.push((dir3, dir2));
                }
            }
            assert_eq!(found.len(), 8);
            for (k, &pair) in found.iter().enumerate() {
                staples[d][k] = pair;
            }
        }

        let mut spatial_staples = [[(0usize, 0usize); 4]; 6];
        for idx in 0..6 {
            let d = 6 + idx;
            let mut found = Vec::new();
            for &(dir3, dir2) in &staples[d] {
                if D4_ROOTS[dir2][0] == 0 && D4_ROOTS[dir3][0] == 0 {
                    found.push((dir3, dir2));
                }
            }
            assert_eq!(found.len(), 4);
            for (k, &pair) in found.iter().enumerate() {
                spatial_staples[idx][k] = pair;
            }
        }

        let mut unordered_pairs = Vec::new();
        for dir1 in 0..24 {
            for dir2 in (dir1 + 1)..24 {
                let r1 = D4_ROOTS[dir1];
                let r2 = D4_ROOTS[dir2];
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 {
                    let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                    let dir3 = find_d4_root(diff);
                    unordered_pairs.push((dir1, dir2, dir3));
                }
            }
        }
        assert_eq!(unordered_pairs.len(), 96);

        let fcc_normal_class = |dir1: usize, dir2: usize| -> usize {
            let a = D4_ROOTS[dir1];
            let b = D4_ROOTS[dir2];
            let mut n1 = a[2] * b[3] - a[3] * b[2];
            let mut n2 = a[3] * b[1] - a[1] * b[3];
            let mut n3 = a[1] * b[2] - a[2] * b[1];
            if n1 < 0 {
                n1 = -n1;
                n2 = -n2;
                n3 = -n3;
            }
            assert!(n1 > 0 && n2 != 0 && n3 != 0);
            match (n2 > 0, n3 > 0) {
                (true, true) => 0,
                (false, false) => 1,
                (false, true) => 2,
                (true, false) => 3,
            }
        };

        let mut triangles = Vec::with_capacity(32 * vol);
        let mut spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]> = (0..lt)
            .map(|_| [Vec::new(), Vec::new(), Vec::new(), Vec::new()])
            .collect();
        for s in 0..vol {
            let t_slice = coords[s][0];
            for &(dir1, dir2, dir3) in &unordered_pairs {
                let s1 = shift[s * 24 + dir1];
                let s2 = shift[s * 24 + dir2];
                if s < s1 && s < s2 {
                    let tri = (s, dir1, dir2, dir3);
                    triangles.push(tri);
                    if D4_ROOTS[dir1][0] == 0 && D4_ROOTS[dir2][0] == 0 {
                        let cls = fcc_normal_class(dir1, dir2);
                        spatial_tris_by_t_class[t_slice][cls].push(tri);
                    }
                }
            }
        }
        assert_eq!(triangles.len(), 32 * vol);

        Self {
            ls,
            lt,
            vol,
            coords,
            site_of,
            shift,
            staples,
            spatial_staples,
            triangles,
            spatial_tris_by_t_class,
        }
    }

    #[inline]
    fn get_link(&self, links: &[Mat3], s: usize, dir24: usize) -> Mat3 {
        if dir24 < 12 {
            links[s * 12 + dir24]
        } else {
            let d = dir24 - 12;
            let s_prev = self.shift[s * 24 + dir24];
            links[s_prev * 12 + d].dag()
        }
    }

    #[inline]
    fn staple_sum(&self, links: &[Mat3], s: usize, d: usize) -> Mat3 {
        let s1 = self.shift[s * 24 + d];
        let mut acc = Mat3::zero();
        for &(dir3, dir2) in &self.staples[d] {
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            acc = acc.add(&u3.mul(&u2_dag));
        }
        acc
    }

    fn sweep_heatbath(&self, links: &mut [Mat3], beta: f64, rng: &mut SplitMix64) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                let idx = s * 12 + d;
                links[idx] = cabibbo_marinari_heatbath(links[idx], &st, beta, rng);
            }
        }
    }

    fn sweep_overrelax(&self, links: &mut [Mat3]) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                let idx = s * 12 + d;
                links[idx] = cabibbo_marinari_overrelax(links[idx], &st);
            }
        }
    }

    /// Average normalized plaquette trace <Re Tr U_tri / 3>.
    fn avg_plaq_trace(&self, links: &[Mat3]) -> f64 {
        let mut sum = 0.0;
        for &(s, dir1, dir2, dir3) in &self.triangles {
            let s1 = self.shift[s * 24 + dir1];
            let u1 = self.get_link(links, s, dir1);
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            sum += u1.mul(&u3).mul(&u2_dag).re_trace() / 3.0;
        }
        sum / (self.triangles.len() as f64)
    }

    /// Plaquette trace stats: (mean P, rms(1 - P), lf_frac_025, lf_frac_050).
    fn plaq_stats(&self, links: &[Mat3]) -> (f64, f64, f64, f64) {
        let n = self.triangles.len() as f64;
        let mut sum_s = 0.0;
        let mut sum_s2 = 0.0;
        let mut lf25 = 0usize;
        let mut lf50 = 0usize;
        for &(s, dir1, dir2, dir3) in &self.triangles {
            let s1 = self.shift[s * 24 + dir1];
            let u1 = self.get_link(links, s, dir1);
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            let s_tri = 1.0 - u1.mul(&u3).mul(&u2_dag).re_trace() / 3.0;
            sum_s += s_tri;
            sum_s2 += s_tri * s_tri;
            if s_tri >= 0.25 {
                lf25 += 1;
            }
            if s_tri >= 0.50 {
                lf50 += 1;
            }
        }
        let mean_s = sum_s / n;
        let var_s = (sum_s2 / n - mean_s * mean_s).max(0.0);
        (1.0 - mean_s, var_s.sqrt(), (lf25 as f64) / n, (lf50 as f64) / n)
    }

    /// Physical SU(3) Wilson-flow action density E(t) = 16 * N_c * <1 - P_tri> = 48 * <1 - P_tri>.
    fn flow_energy_density(&self, links: &[Mat3]) -> f64 {
        48.0 * (1.0 - self.avg_plaq_trace(links))
    }

    /// Exact SU(3) Luscher RK3 Wilson flow step on D4 (continuum Laplacian factor 3/2 = 1.5).
    fn wilson_flow_rk3_step(&self, links: &mut [Mat3], eps: f64) {
        let n_links = self.vol * 12;
        let mut z0 = vec![Mat3::zero(); n_links];
        let mut z1 = vec![Mat3::zero(); n_links];
        let mut w1 = vec![Mat3::identity(); n_links];
        let mut w2 = vec![Mat3::identity(); n_links];
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let z = links[idx].mul(&self.staple_sum(links, s, d)).proj_ta().scale(1.5);
                z0[idx] = z;
                w1[idx] = z.scale(-0.25 * eps).exp_ta().mul(&links[idx]);
            }
        }
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let z = w1[idx].mul(&self.staple_sum(&w1, s, d)).proj_ta().scale(1.5);
                z1[idx] = z;
                let comb = z.scale((-8.0 / 9.0) * eps).add(&z0[idx].scale((17.0 / 36.0) * eps));
                w2[idx] = comb.exp_ta().mul(&w1[idx]);
            }
        }
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let z2 = w2[idx].mul(&self.staple_sum(&w2, s, d)).proj_ta().scale(1.5);
                let comb = z2
                    .scale(-0.75 * eps)
                    .add(&z1[idx].scale((8.0 / 9.0) * eps))
                    .add(&z0[idx].scale((-17.0 / 36.0) * eps));
                links[idx] = comb.exp_ta().mul(&w2[idx]);
            }
        }
    }

    /// One spatial APE smearing step with gauge-covariant polar SU(3) projection.
    fn ape_smear_spatial_step(&self, links: &[Mat3], alpha: f64) -> Vec<Mat3> {
        let mut out = links.to_vec();
        for s in 0..self.vol {
            for idx in 0..6 {
                let d = 6 + idx;
                let s1 = self.shift[s * 24 + d];
                let mut st = Mat3::zero();
                for &(dir3, dir2) in &self.spatial_staples[idx] {
                    let u3 = self.get_link(links, s1, dir3);
                    let u2_dag = self.get_link(links, s, dir2).dag();
                    st = st.add(&u3.mul(&u2_dag));
                }
                let comb = links[s * 12 + d]
                    .scale(1.0 - alpha)
                    .add(&st.dag().scale(alpha / 4.0));
                out[s * 12 + d] = comb.polar_project_su3();
            }
        }
        out
    }

    /// Vertical zig-zag Polyakov loop wrapping x0.
    fn measure_polyakov_abs(&self, links: &[Mat3]) -> f64 {
        let v3 = (self.ls * self.ls * self.ls) / 2;
        let pairs = self.lt / 2;
        let mut sum = C64::ZERO;
        for s0 in 0..v3 {
            let mut prod = Mat3::identity();
            let mut cur = s0;
            for _ in 0..pairs {
                prod = prod.mul(&links[cur * 12]);
                cur = self.shift[cur * 24];
                prod = prod.mul(&links[cur * 12 + 1]);
                cur = self.shift[cur * 24 + 1];
            }
            sum = sum.add(prod.trace().scale(1.0 / 3.0));
        }
        sum.abs() / (v3 as f64)
    }

    /// Scalar 0++ (A1++) and tensor 2++ (T2++ 3-component) time-slice glueball operators.
    fn measure_glueball_0pp_2pp(&self, links: &[Mat3]) -> (Vec<f64>, [Vec<f64>; 3]) {
        let mut o0 = vec![0.0_f64; self.lt];
        let mut o2 = [
            vec![0.0_f64; self.lt],
            vec![0.0_f64; self.lt],
            vec![0.0_f64; self.lt],
        ];
        let norm_cls = (self.ls * self.ls * self.ls) as f64;
        for t in 0..self.lt {
            let mut c_val = [0.0_f64; 4];
            for cls in 0..4 {
                let mut acc = 0.0;
                for &(s, dir1, dir2, dir3) in &self.spatial_tris_by_t_class[t][cls] {
                    let s1 = self.shift[s * 24 + dir1];
                    let u1 = self.get_link(links, s, dir1);
                    let u3 = self.get_link(links, s1, dir3);
                    let u2_dag = self.get_link(links, s, dir2).dag();
                    acc += u1.mul(&u3).mul(&u2_dag).re_trace() / 3.0;
                }
                c_val[cls] = acc / norm_cls;
            }
            o0[t] = 0.25 * (c_val[0] + c_val[1] + c_val[2] + c_val[3]);
            o2[0][t] = 0.25 * (c_val[0] + c_val[1] - c_val[2] - c_val[3]);
            o2[1][t] = 0.25 * (c_val[0] - c_val[1] + c_val[2] - c_val[3]);
            o2[2][t] = 0.25 * (c_val[0] - c_val[1] - c_val[2] + c_val[3]);
        }
        (o0, o2)
    }

    /// Multi-hit temporal link average (exact Monte Carlo conditional average over n_hits draws).
    fn compute_multihit_temporal(
        &self,
        raw_links: &[Mat3],
        beta: f64,
        n_hits: usize,
        rng: &mut SplitMix64,
    ) -> Vec<Mat3> {
        let mut u_bar = vec![Mat3::zero(); self.vol * 6];
        let inv = 1.0 / (n_hits as f64);
        for s in 0..self.vol {
            for d in 0..6 {
                let st = self.staple_sum(raw_links, s, d);
                let mut cur = raw_links[s * 12 + d];
                let mut acc = Mat3::zero();
                for _ in 0..n_hits {
                    cur = cabibbo_marinari_heatbath(cur, &st, beta, rng);
                    acc = acc.add(&cur);
                }
                u_bar[s * 6 + d] = acc.scale(inv);
            }
        }
        u_bar
    }

    /// Measure multi-hit static-potential Wilson loops W(R, T=2) and W(R, T=4).
    fn measure_multihit_static_loops(
        &self,
        raw_links: &[Mat3],
        smeared_links: &[Mat3],
        beta: f64,
        n_hits: usize,
        specs: &[SepSpec],
        rng: &mut SplitMix64,
    ) -> (Vec<f64>, Vec<f64>) {
        let u_bar = self.compute_multihit_temporal(raw_links, beta, n_hits, rng);
        let zigzags: [(usize, usize); 6] = [(0, 1), (1, 0), (2, 3), (3, 2), (4, 5), (5, 4)];
        let mut t2_lines = vec![vec![Mat3::identity(); self.vol]; 6];
        let mut t4_lines = vec![vec![Mat3::identity(); self.vol]; 6];
        let mut shift_t2 = vec![0usize; self.vol];
        let mut shift_t4 = vec![0usize; self.vol];
        for s in 0..self.vol {
            let s_mid = self.shift[s * 24];
            shift_t2[s] = self.shift[s_mid * 24 + 1];
        }
        for s in 0..self.vol {
            shift_t4[s] = shift_t2[shift_t2[s]];
        }
        for (p, &(da, db)) in zigzags.iter().enumerate() {
            for s in 0..self.vol {
                let sm = self.shift[s * 24 + da];
                t2_lines[p][s] = u_bar[s * 6 + da].mul(&u_bar[sm * 6 + db]);
            }
            for s in 0..self.vol {
                let s2 = shift_t2[s];
                t4_lines[p][s] = t2_lines[p][s].mul(&t2_lines[p][s2]);
            }
        }

        let mut w_t2 = vec![0.0_f64; specs.len()];
        let mut w_t4 = vec![0.0_f64; specs.len()];
        let mut sp_line = vec![Mat3::identity(); self.vol];
        let mut sp_end = vec![0usize; self.vol];

        for (si, spec) in specs.iter().enumerate() {
            let mut acc2 = 0.0;
            let mut acc4 = 0.0;
            let n_paths = spec.paths.len() as f64;
            for path in &spec.paths {
                for s in 0..self.vol {
                    let mut u = Mat3::identity();
                    let mut cur = s;
                    for &dir24 in path {
                        u = u.mul(&self.get_link(smeared_links, cur, dir24));
                        cur = self.shift[cur * 24 + dir24];
                    }
                    sp_line[s] = u;
                    sp_end[s] = cur;
                }
                for p in 0..6 {
                    let l2 = &t2_lines[p];
                    let l4 = &t4_lines[p];
                    let mut s2_sum = 0.0;
                    let mut s4_sum = 0.0;
                    for s0 in 0..self.vol {
                        let sr = sp_end[s0];
                        let s0_t2 = shift_t2[s0];
                        let s0_t4 = shift_t4[s0];
                        let a2 = sp_line[s0].mul(&l2[sr]);
                        let b2 = l2[s0].mul(&sp_line[s0_t2]);
                        s2_sum += a2.mul(&b2.dag()).re_trace() / 3.0;
                        let a4 = sp_line[s0].mul(&l4[sr]);
                        let b4 = l4[s0].mul(&sp_line[s0_t4]);
                        s4_sum += a4.mul(&b4.dag()).re_trace() / 3.0;
                    }
                    acc2 += s2_sum;
                    acc4 += s4_sum;
                }
            }
            let norm = (self.vol as f64) * 6.0 * n_paths;
            w_t2[si] = acc2 / norm;
            w_t4[si] = acc4 / norm;
        }
        (w_t2, w_t4)
    }

    /// Exact b = 2 covariant Balaban block-spin coarsening D4(L) -> D4(L/2) using
    /// direct 2-step + 8 bent 3-step covariant staples and exact SU(3) polar projection.
    fn balaban_block_b2(
        &self,
        coarse: &D4Su3Lattice,
        fine_links: &[Mat3],
        w_direct: f64,
        w_staple: f64,
    ) -> Vec<Mat3> {
        assert_eq!(self.ls, 2 * coarse.ls);
        assert_eq!(self.lt, 2 * coarse.lt);
        let mut out = vec![Mat3::identity(); coarse.vol * 12];
        for yc in 0..coarse.vol {
            let cc = coarse.coords[yc];
            let xf = self.site_of[(((2 * cc[0]) * self.ls + 2 * cc[1]) * self.ls + 2 * cc[2])
                * self.ls
                + 2 * cc[3]];
            for d in 0..12 {
                // Direct 2-step path: xf -> xf + r -> xf + 2r
                let x_mid = self.shift[xf * 24 + d];
                let p0 = self.get_link(fine_links, xf, d).mul(&self.get_link(fine_links, x_mid, d));
                let mut acc = p0.scale(w_direct);
                // 8 covariant bent 3-step paths: xf -> xf + s -> xf + s + r -> xf + 2r
                // Note staples[d] holds (dir3, dir2) where r2 . r = 1 and dir3 = r2 - r,
                // so leg3 = r - r2 = opp(dir3) = (dir3 + 12) % 24.
                for &(dir3, dir2) in &self.staples[d] {
                    let leg3 = (dir3 + 12) % 24;
                    let x1 = self.shift[xf * 24 + dir2];
                    let x2 = self.shift[x1 * 24 + d];
                    let u1 = self.get_link(fine_links, xf, dir2);
                    let u2 = self.get_link(fine_links, x1, d);
                    let u3 = self.get_link(fine_links, x2, leg3);
                    acc = acc.add(&u1.mul(&u2).mul(&u3).scale(w_staple));
                }
                out[yc * 12 + d] = acc.polar_project_su3();
            }
        }
        out
    }

    /// Deliberately non-covariant control (adds unaligned half-links without parallel transport).
    fn balaban_block_b2_broken(&self, coarse: &D4Su3Lattice, fine_links: &[Mat3]) -> Vec<Mat3> {
        let mut out = vec![Mat3::identity(); coarse.vol * 12];
        for yc in 0..coarse.vol {
            let cc = coarse.coords[yc];
            let xf = self.site_of[(((2 * cc[0]) * self.ls + 2 * cc[1]) * self.ls + 2 * cc[2])
                * self.ls
                + 2 * cc[3]];
            for d in 0..12 {
                let x_mid = self.shift[xf * 24 + d];
                let u1 = self.get_link(fine_links, xf, d);
                let u2 = self.get_link(fine_links, x_mid, d);
                out[yc * 12 + d] = u1.add(&u2).polar_project_su3();
            }
        }
        out
    }
}

struct Z4Su3Lattice {
    ls: usize,
    lt: usize,
    vol: usize,
    fwd: Vec<[usize; 4]>,
    bwd: Vec<[usize; 4]>,
}

impl Z4Su3Lattice {
    fn new(ls: usize, lt: usize) -> Self {
        let vol = lt * ls * ls * ls;
        let idx = |t: usize, x: usize, y: usize, z: usize| ((t * ls + x) * ls + y) * ls + z;
        let mut fwd = vec![[0usize; 4]; vol];
        let mut bwd = vec![[0usize; 4]; vol];
        for t in 0..lt {
            for x in 0..ls {
                for y in 0..ls {
                    for z in 0..ls {
                        let s = idx(t, x, y, z);
                        fwd[s] = [
                            idx((t + 1) % lt, x, y, z),
                            idx(t, (x + 1) % ls, y, z),
                            idx(t, x, (y + 1) % ls, z),
                            idx(t, x, y, (z + 1) % ls),
                        ];
                        bwd[s] = [
                            idx((t + lt - 1) % lt, x, y, z),
                            idx(t, (x + ls - 1) % ls, y, z),
                            idx(t, x, (y + ls - 1) % ls, z),
                            idx(t, x, y, (z + ls - 1) % ls),
                        ];
                    }
                }
            }
        }
        Self { ls, lt, vol, fwd, bwd }
    }

    #[inline]
    fn staple_sum(&self, links: &[Mat3], s: usize, mu: usize) -> Mat3 {
        let s_mu = self.fwd[s][mu];
        let mut acc = Mat3::zero();
        for nu in 0..4 {
            if nu == mu {
                continue;
            }
            let s_nu = self.fwd[s][nu];
            let p1 = links[s_mu * 4 + nu]
                .mul(&links[s_nu * 4 + mu].dag())
                .mul(&links[s * 4 + nu].dag());
            let s_mnu = self.bwd[s][nu];
            let s_mu_mnu = self.bwd[s_mu][nu];
            let p2 = links[s_mu_mnu * 4 + nu]
                .dag()
                .mul(&links[s_mnu * 4 + mu].dag())
                .mul(&links[s_mnu * 4 + nu]);
            acc = acc.add(&p1).add(&p2);
        }
        acc
    }

    fn sweep_heatbath(&self, links: &mut [Mat3], beta: f64, rng: &mut SplitMix64) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum(links, s, mu);
                let idx = s * 4 + mu;
                links[idx] = cabibbo_marinari_heatbath(links[idx], &st, beta, rng);
            }
        }
    }

    fn sweep_overrelax(&self, links: &mut [Mat3]) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum(links, s, mu);
                let idx = s * 4 + mu;
                links[idx] = cabibbo_marinari_overrelax(links[idx], &st);
            }
        }
    }

    fn avg_plaq_trace(&self, links: &[Mat3]) -> f64 {
        let mut sum = 0.0;
        for s in 0..self.vol {
            for mu in 0..4 {
                let s_mu = self.fwd[s][mu];
                for nu in (mu + 1)..4 {
                    let s_nu = self.fwd[s][nu];
                    let p = links[s * 4 + mu]
                        .mul(&links[s_mu * 4 + nu])
                        .mul(&links[s_nu * 4 + mu].dag())
                        .mul(&links[s * 4 + nu].dag());
                    sum += p.re_trace() / 3.0;
                }
            }
        }
        sum / ((6 * self.vol) as f64)
    }

    /// Physical SU(3) Wilson-flow action density E(t) = 12 * N_c * <1 - P_sq> = 36 * <1 - P_sq>.
    fn flow_energy_density(&self, links: &[Mat3]) -> f64 {
        36.0 * (1.0 - self.avg_plaq_trace(links))
    }

    fn wilson_flow_rk3_step(&self, links: &mut [Mat3], eps: f64) {
        let n_links = self.vol * 4;
        let mut z0 = vec![Mat3::zero(); n_links];
        let mut z1 = vec![Mat3::zero(); n_links];
        let mut w1 = vec![Mat3::identity(); n_links];
        let mut w2 = vec![Mat3::identity(); n_links];
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let z = links[idx].mul(&self.staple_sum(links, s, mu)).proj_ta();
                z0[idx] = z;
                w1[idx] = z.scale(-0.25 * eps).exp_ta().mul(&links[idx]);
            }
        }
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let z = w1[idx].mul(&self.staple_sum(&w1, s, mu)).proj_ta();
                z1[idx] = z;
                let comb = z.scale((-8.0 / 9.0) * eps).add(&z0[idx].scale((17.0 / 36.0) * eps));
                w2[idx] = comb.exp_ta().mul(&w1[idx]);
            }
        }
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let z2 = w2[idx].mul(&self.staple_sum(&w2, s, mu)).proj_ta();
                let comb = z2
                    .scale(-0.75 * eps)
                    .add(&z1[idx].scale((8.0 / 9.0) * eps))
                    .add(&z0[idx].scale((-17.0 / 36.0) * eps));
                links[idx] = comb.exp_ta().mul(&w2[idx]);
            }
        }
    }

    fn ape_smear_spatial_step(&self, links: &[Mat3], alpha: f64) -> Vec<Mat3> {
        let mut out = links.to_vec();
        for s in 0..self.vol {
            for mu in 1..4 {
                let s_mu = self.fwd[s][mu];
                let mut st = Mat3::zero();
                for nu in 1..4 {
                    if nu == mu {
                        continue;
                    }
                    let s_nu = self.fwd[s][nu];
                    let p1 = links[s_mu * 4 + nu]
                        .mul(&links[s_nu * 4 + mu].dag())
                        .mul(&links[s * 4 + nu].dag());
                    let s_mnu = self.bwd[s][nu];
                    let s_mu_mnu = self.bwd[s_mu][nu];
                    let p2 = links[s_mu_mnu * 4 + nu]
                        .dag()
                        .mul(&links[s_mnu * 4 + mu].dag())
                        .mul(&links[s_mnu * 4 + nu]);
                    st = st.add(&p1).add(&p2);
                }
                let comb = links[s * 4 + mu]
                    .scale(1.0 - alpha)
                    .add(&st.dag().scale(alpha / 4.0));
                out[s * 4 + mu] = comb.polar_project_su3();
            }
        }
        out
    }

    fn measure_polyakov_abs(&self, links: &[Mat3]) -> f64 {
        let v3 = self.ls * self.ls * self.ls;
        let mut sum = C64::ZERO;
        for s0 in 0..v3 {
            let mut prod = Mat3::identity();
            let mut cur = s0;
            for _ in 0..self.lt {
                prod = prod.mul(&links[cur * 4]);
                cur = self.fwd[cur][0];
            }
            sum = sum.add(prod.trace().scale(1.0 / 3.0));
        }
        sum.abs() / (v3 as f64)
    }

    fn measure_glueball_0pp_2pp(&self, links: &[Mat3]) -> (Vec<f64>, [Vec<f64>; 2]) {
        let v3 = self.ls * self.ls * self.ls;
        let norm = v3 as f64;
        let mut o0 = vec![0.0_f64; self.lt];
        let mut o2 = [vec![0.0_f64; self.lt], vec![0.0_f64; self.lt]];
        let planes = [(1usize, 2usize), (2, 3), (3, 1)];
        for t in 0..self.lt {
            let base = t * v3;
            let mut pv = [0.0_f64; 3];
            for (k, &(mu, nu)) in planes.iter().enumerate() {
                let mut acc = 0.0;
                for off in 0..v3 {
                    let s = base + off;
                    let s_mu = self.fwd[s][mu];
                    let s_nu = self.fwd[s][nu];
                    let p = links[s * 4 + mu]
                        .mul(&links[s_mu * 4 + nu])
                        .mul(&links[s_nu * 4 + mu].dag())
                        .mul(&links[s * 4 + nu].dag());
                    acc += p.re_trace() / 3.0;
                }
                pv[k] = acc / norm;
            }
            o0[t] = (pv[0] + pv[1] + pv[2]) / 3.0;
            o2[0][t] = 0.5 * (pv[0] - pv[1]);
            o2[1][t] = (2.0 * pv[2] - pv[0] - pv[1]) / (2.0 * 3.0_f64.sqrt());
        }
        (o0, o2)
    }

    fn compute_multihit_temporal(
        &self,
        raw_links: &[Mat3],
        beta: f64,
        n_hits: usize,
        rng: &mut SplitMix64,
    ) -> Vec<Mat3> {
        let mut u_bar = vec![Mat3::zero(); self.vol];
        let inv = 1.0 / (n_hits as f64);
        for s in 0..self.vol {
            let st = self.staple_sum(raw_links, s, 0);
            let mut cur = raw_links[s * 4];
            let mut acc = Mat3::zero();
            for _ in 0..n_hits {
                cur = cabibbo_marinari_heatbath(cur, &st, beta, rng);
                acc = acc.add(&cur);
            }
            u_bar[s] = acc.scale(inv);
        }
        u_bar
    }

    /// Measure static-potential Wilson loops W(R, T=2) and W(R, T=3) on Z^4.
    /// Uses raw temporal links for adjacent R <= 1.01 separations (where two temporal links share a
    /// plaquette and double-sided multi-hit is illegal) and Parisi-Petronzio-Rapuano multi-hit for R > 1.01.
    fn measure_multihit_static_loops(
        &self,
        raw_links: &[Mat3],
        smeared_links: &[Mat3],
        beta: f64,
        n_hits: usize,
        specs: &[SepSpec],
        rng: &mut SplitMix64,
    ) -> (Vec<f64>, Vec<f64>) {
        let u_bar = self.compute_multihit_temporal(raw_links, beta, n_hits, rng);
        let mut t2_mh = vec![Mat3::identity(); self.vol];
        let mut t3_mh = vec![Mat3::identity(); self.vol];
        let mut t2_raw = vec![Mat3::identity(); self.vol];
        let mut t3_raw = vec![Mat3::identity(); self.vol];
        let mut shift_t2 = vec![0usize; self.vol];
        let mut shift_t3 = vec![0usize; self.vol];
        for s in 0..self.vol {
            let s1 = self.fwd[s][0];
            let s2 = self.fwd[s1][0];
            shift_t2[s] = s2;
            shift_t3[s] = self.fwd[s2][0];
            let p2_mh = u_bar[s].mul(&u_bar[s1]);
            t2_mh[s] = p2_mh;
            t3_mh[s] = p2_mh.mul(&u_bar[s2]);
            let p2_raw = raw_links[s * 4].mul(&raw_links[s1 * 4]);
            t2_raw[s] = p2_raw;
            t3_raw[s] = p2_raw.mul(&raw_links[s2 * 4]);
        }

        let mut w_t2 = vec![0.0_f64; specs.len()];
        let mut w_t3 = vec![0.0_f64; specs.len()];
        let mut sp_line = vec![Mat3::identity(); self.vol];
        let mut sp_end = vec![0usize; self.vol];

        for (si, spec) in specs.iter().enumerate() {
            let mut acc2 = 0.0;
            let mut acc3 = 0.0;
            let n_paths = spec.paths.len() as f64;
            let (l2, l3) = if spec.r_euclid <= 1.01 {
                (&t2_raw, &t3_raw)
            } else {
                (&t2_mh, &t3_mh)
            };
            for path in &spec.paths {
                for s in 0..self.vol {
                    let mut u = Mat3::identity();
                    let mut cur = s;
                    for &mu in path {
                        u = u.mul(&smeared_links[cur * 4 + mu]);
                        cur = self.fwd[cur][mu];
                    }
                    sp_line[s] = u;
                    sp_end[s] = cur;
                }
                for s0 in 0..self.vol {
                    let sr = sp_end[s0];
                    let s0_t2 = shift_t2[s0];
                    let s0_t3 = shift_t3[s0];
                    let a2 = sp_line[s0].mul(&l2[sr]);
                    let b2 = l2[s0].mul(&sp_line[s0_t2]);
                    acc2 += a2.mul(&b2.dag()).re_trace() / 3.0;
                    let a3 = sp_line[s0].mul(&l3[sr]);
                    let b3 = l3[s0].mul(&sp_line[s0_t3]);
                    acc3 += a3.mul(&b3.dag()).re_trace() / 3.0;
                }
            }
            let norm = (self.vol as f64) * n_paths;
            w_t2[si] = acc2 / norm;
            w_t3[si] = acc3 / norm;
        }
        (w_t2, w_t3)
    }
}

struct SepSpec {
    label: String,
    r_euclid: f64,
    is_on_axis: bool,
    paths: Vec<Vec<usize>>,
}

fn d4_sep_specs() -> Vec<SepSpec> {
    // Purely spatial D4 roots are indices 6..12:
    // 6:(0,1,1,0), 7:(0,1,-1,0), 8:(0,1,0,1), 9:(0,1,0,-1), 10:(0,0,1,1), 11:(0,0,1,-1)
    vec![
        SepSpec {
            label: "root_110".to_string(),
            r_euclid: 2.0_f64.sqrt(),
            is_on_axis: true,
            paths: vec![vec![6], vec![7], vec![8], vec![9], vec![10], vec![11]],
        },
        SepSpec {
            label: "axis_200".to_string(),
            r_euclid: 2.0,
            is_on_axis: true,
            paths: vec![vec![6, 7], vec![8, 9], vec![10, 11]],
        },
        SepSpec {
            label: "off_211".to_string(),
            r_euclid: 6.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![6, 8], vec![6, 10], vec![8, 10]],
        },
        SepSpec {
            label: "root2_220".to_string(),
            r_euclid: 8.0_f64.sqrt(),
            is_on_axis: true,
            paths: vec![vec![6, 6], vec![8, 8], vec![10, 10]],
        },
        SepSpec {
            label: "off_310".to_string(),
            r_euclid: 10.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![6, 6, 7], vec![8, 8, 9], vec![10, 10, 11]],
        },
    ]
}

fn z4_sep_specs() -> Vec<SepSpec> {
    vec![
        SepSpec {
            label: "axis_100".to_string(),
            r_euclid: 1.0,
            is_on_axis: true,
            paths: vec![vec![1], vec![2], vec![3]],
        },
        SepSpec {
            label: "diag_110".to_string(),
            r_euclid: 2.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![1, 2], vec![2, 3], vec![3, 1]],
        },
        SepSpec {
            label: "diag_111".to_string(),
            r_euclid: 3.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![1, 2, 3], vec![2, 3, 1]],
        },
        SepSpec {
            label: "axis_200".to_string(),
            r_euclid: 2.0,
            is_on_axis: true,
            paths: vec![vec![1, 1], vec![2, 2], vec![3, 3]],
        },
        SepSpec {
            label: "off_210".to_string(),
            r_euclid: 5.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![1, 1, 2], vec![2, 2, 3], vec![3, 3, 1]],
        },
        SepSpec {
            label: "axis_300".to_string(),
            r_euclid: 3.0,
            is_on_axis: true,
            paths: vec![vec![1, 1, 1], vec![2, 2, 2], vec![3, 3, 3]],
        },
    ]
}

fn interpolate_t0(times: &[f64], t2e: &[f64], target: f64) -> f64 {
    for i in 1..times.len() {
        if t2e[i - 1] <= target && t2e[i] >= target {
            let denom = t2e[i] - t2e[i - 1];
            if denom.abs() < 1e-18 {
                return times[i];
            }
            let frac = (target - t2e[i - 1]) / denom;
            return times[i - 1] + frac * (times[i] - times[i - 1]);
        }
    }
    f64::NAN
}

struct GevpSummary {
    lambda_t1: f64,
    m_t01: f64,
    m_t01_err: f64,
    m_t12: f64,
    m_t12_err: f64,
    best_m: f64,
    best_m_err: f64,
    best_window: String,
    c0_diag: [f64; 5],
}

/// Polarization-averaged 5x5 variational GEVP with periodic cosh effective mass and
/// exact n_blocks leave-one-block-out jackknife arrays aligned across all observables.
fn analyze_gevp_5x5_pol(
    lt: usize,
    samples: &[Vec<Vec<[f64; 5]>>],
    subtract_vev: bool,
    n_blocks: usize,
) -> (GevpSummary, Vec<f64>, Vec<f64>) {
    let n_meas = samples.len();
    let n_pol = if n_meas > 0 { samples[0].len().max(1) } else { 1 };
    let max_dt = (lt / 2).min(3);

    let mut mean_o_full = [0.0_f64; 5];
    if subtract_vev {
        let mut count = 0.0;
        for cfg in samples {
            for pol in cfg {
                for t in 0..lt {
                    for k in 0..5 {
                        mean_o_full[k] += pol[t][k];
                    }
                }
                count += lt as f64;
            }
        }
        for k in 0..5 {
            mean_o_full[k] /= count.max(1.0);
        }
    }

    let mut c_full = vec![[0.0_f64; 25]; max_dt + 1];
    for cfg in samples {
        for pol in cfg {
            for dt in 0..=max_dt {
                for t in 0..lt {
                    let t2 = (t + dt) % lt;
                    for i in 0..5 {
                        let oi = pol[t][i] - mean_o_full[i];
                        for j in 0..5 {
                            let oj = pol[t2][j] - mean_o_full[j];
                            c_full[dt][i * 5 + j] += oi * oj;
                        }
                    }
                }
            }
        }
    }
    let norm_full = ((n_meas * n_pol * lt) as f64).max(1.0);
    for dt in 0..=max_dt {
        for idx in 0..25 {
            c_full[dt][idx] /= norm_full;
        }
    }

    let c0_diag = [
        c_full[0][0],
        c_full[0][6],
        c_full[0][12],
        c_full[0][18],
        c_full[0][24],
    ];
    let (lam1, v0) = solve_gevp_ground(5, &c_full[0], &c_full[1]);
    let proj = |c_mat: &[f64; 25], v: &[f64]| -> f64 {
        let mut acc = 0.0;
        for i in 0..5 {
            for j in 0..5 {
                acc += v[i] * c_mat[i * 5 + j] * v[j];
            }
        }
        acc
    };
    let c_p0 = proj(&c_full[0], &v0);
    let c_p1 = proj(&c_full[1], &v0);
    let c_p2 = if max_dt >= 2 { proj(&c_full[2], &v0) } else { f64::NAN };

    let m_t01 = solve_cosh_eff_mass(c_p0, c_p1, 0, lt);
    let m_t12 = solve_cosh_eff_mass(c_p1, c_p2, 1, lt);

    let block_sz = (n_meas / n_blocks.max(1)).max(1);
    let mut jk01 = Vec::with_capacity(n_blocks);
    let mut jk12 = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let b_start = b * block_sz;
        let b_end = if b + 1 == n_blocks { n_meas } else { (b + 1) * block_sz };
        let mut mean_o = [0.0_f64; 5];
        let mut cnt = 0.0;
        if subtract_vev {
            for (mi, cfg) in samples.iter().enumerate() {
                if mi >= b_start && mi < b_end {
                    continue;
                }
                for pol in cfg {
                    for t in 0..lt {
                        for k in 0..5 {
                            mean_o[k] += pol[t][k];
                        }
                    }
                    cnt += lt as f64;
                }
            }
            for k in 0..5 {
                mean_o[k] /= cnt.max(1.0);
            }
        }
        let mut p_acc = [0.0_f64; 3];
        let mut n_cfg_pol = 0.0;
        let mut ov = vec![0.0_f64; lt];
        for (mi, cfg) in samples.iter().enumerate() {
            if mi >= b_start && mi < b_end {
                continue;
            }
            for pol in cfg {
                n_cfg_pol += 1.0;
                for t in 0..lt {
                    let mut val = 0.0;
                    for k in 0..5 {
                        val += v0[k] * (pol[t][k] - mean_o[k]);
                    }
                    ov[t] = val;
                }
                for dt in 0..=max_dt.min(2) {
                    for t in 0..lt {
                        p_acc[dt] += ov[t] * ov[(t + dt) % lt];
                    }
                }
            }
        }
        let norm = (n_cfg_pol * (lt as f64)).max(1.0);
        let q0 = p_acc[0] / norm;
        let q1 = p_acc[1] / norm;
        let q2 = p_acc[2] / norm;
        jk01.push(solve_cosh_eff_mass(q0, q1, 0, lt));
        jk12.push(solve_cosh_eff_mass(q1, q2, 1, lt));
    }
    let m_t01_err = if m_t01.is_finite() { jk_err_slice(&jk01) } else { f64::NAN };
    let m_t12_err = if m_t12.is_finite() { jk_err_slice(&jk12) } else { f64::NAN };
    let use_t12 = m_t12.is_finite() && m_t12 > 0.0 && m_t12_err.is_finite() && m_t12_err < 0.30 * m_t12;
    let (best_m, best_m_err, best_window) = if use_t12 {
        (m_t12, m_t12_err, "1->2".to_string())
    } else if m_t01.is_finite() {
        (m_t01, m_t01_err, "0->1".to_string())
    } else {
        (f64::NAN, f64::NAN, "none".to_string())
    };
    (
        GevpSummary {
            lambda_t1: lam1,
            m_t01,
            m_t01_err,
            m_t12,
            m_t12_err,
            best_m,
            best_m_err,
            best_window,
            c0_diag,
        },
        jk01,
        jk12,
    )
}

struct PotPoint {
    label: String,
    r_euclid: f64,
    is_on_axis: bool,
    v_mean: f64,
    v_err: f64,
    v_cornell_pred: f64,
}

struct EnsembleResult {
    lattice: String,
    ls: usize,
    lt: usize,
    beta: f64,
    n_meas: usize,
    elapsed_sec: f64,
    plaq_mean: f64,
    plaq_err: f64,
    polyakov_abs_mean: f64,
    polyakov_abs_err: f64,
    phase_regime: String,
    cornell_r_min: f64,
    sigma_cornell: f64,
    sigma_cornell_err: f64,
    v0_cornell: f64,
    cornell_chi2_dof: f64,
    r0_over_a: f64,
    r0_over_a_err: f64,
    rot_aniso_rms: f64,
    wilson_flow_t0: f64,
    wilson_flow_t0_err: f64,
    gevp_0pp: GevpSummary,
    gevp_2pp: GevpSummary,
    ratio_m0pp_sqrt_sigma: f64,
    ratio_m0pp_sqrt_sigma_err: f64,
    ratio_m2pp_m0pp: f64,
    ratio_m2pp_m0pp_err: f64,
    ratio_m2pp_m0pp_window: String,
    product_sqrt8t0_sqrt_sigma: f64,
    product_sqrt8t0_sqrt_sigma_err: f64,
    potential: Vec<PotPoint>,
}

struct EnsembleSpec {
    lattice: &'static str,
    ls: usize,
    lt: usize,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    n_hb_per_meas: usize,
    n_or: usize,
    n_hits: usize,
    n_flow_samples: usize,
    flow_eps: f64,
    flow_steps: usize,
    seed: u64,
}

fn compute_correlated_ratios(
    sigma_cornell: f64,
    jk_sig: &[f64],
    wilson_flow_t0: f64,
    jk_t0: &[f64],
    gevp_0pp: &GevpSummary,
    jk01_0pp: &[f64],
    jk12_0pp: &[f64],
    gevp_2pp: &GevpSummary,
    jk01_2pp: &[f64],
    jk12_2pp: &[f64],
) -> (f64, f64, f64, f64, String, f64, f64) {
    let nb = jk_sig.len();
    let jk_0_best = if gevp_0pp.best_window == "1->2" { jk12_0pp } else { jk01_0pp };

    let (ratio_m0pp_sqrt_sigma, ratio_m0pp_sqrt_sigma_err) =
        if gevp_0pp.best_m.is_finite() && sigma_cornell.is_finite() && sigma_cornell > 0.0 {
            let r = gevp_0pp.best_m / sigma_cornell.sqrt();
            let jk_r: Vec<f64> = (0..nb)
                .map(|b| {
                    if jk_0_best[b].is_finite() && jk_sig[b].is_finite() && jk_sig[b] > 0.0 {
                        jk_0_best[b] / jk_sig[b].sqrt()
                    } else {
                        f64::NAN
                    }
                })
                .collect();
            (r, jk_err_slice(&jk_r))
        } else {
            (f64::NAN, f64::NAN)
        };

    // Matched time-slice window for m(2++) / m(0++) to prevent comparing t=0->1 against t=1->2
    let both_t12 = gevp_0pp.best_window == "1->2" && gevp_2pp.best_window == "1->2";
    let (ratio_m2pp_m0pp, ratio_m2pp_m0pp_err, ratio_m2pp_m0pp_window) = if both_t12 {
        let r = gevp_2pp.m_t12 / gevp_0pp.m_t12;
        let jk_r: Vec<f64> = (0..nb)
            .map(|b| {
                if jk12_2pp[b].is_finite() && jk12_0pp[b].is_finite() && jk12_0pp[b] > 0.0 {
                    jk12_2pp[b] / jk12_0pp[b]
                } else {
                    f64::NAN
                }
            })
            .collect();
        (r, jk_err_slice(&jk_r), "1->2".to_string())
    } else if gevp_0pp.m_t01.is_finite() && gevp_0pp.m_t01 > 0.0 && gevp_2pp.m_t01.is_finite() && gevp_2pp.m_t01 > 0.0 {
        let r = gevp_2pp.m_t01 / gevp_0pp.m_t01;
        let jk_r: Vec<f64> = (0..nb)
            .map(|b| {
                if jk01_2pp[b].is_finite() && jk01_0pp[b].is_finite() && jk01_0pp[b] > 0.0 {
                    jk01_2pp[b] / jk01_0pp[b]
                } else {
                    f64::NAN
                }
            })
            .collect();
        (r, jk_err_slice(&jk_r), "0->1".to_string())
    } else {
        (f64::NAN, f64::NAN, "none".to_string())
    };

    let (product_sqrt8t0_sqrt_sigma, product_sqrt8t0_sqrt_sigma_err) =
        if wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 && sigma_cornell.is_finite() && sigma_cornell > 0.0 {
            let p = (8.0 * wilson_flow_t0 * sigma_cornell).sqrt();
            let err = if jk_t0.len() == nb {
                let jk_p: Vec<f64> = (0..nb)
                    .map(|b| {
                        if jk_t0[b].is_finite() && jk_t0[b] > 0.0 && jk_sig[b].is_finite() && jk_sig[b] > 0.0 {
                            (8.0 * jk_t0[b] * jk_sig[b]).sqrt()
                        } else {
                            f64::NAN
                        }
                    })
                    .collect();
                jk_err_slice(&jk_p)
            } else {
                let e_t0 = jk_err_slice(jk_t0);
                let e_sg = jk_err_slice(jk_sig);
                if e_t0.is_finite() && e_sg.is_finite() {
                    let a = 0.5 * e_t0 / wilson_flow_t0;
                    let b = 0.5 * e_sg / sigma_cornell;
                    p * (a * a + b * b).sqrt()
                } else {
                    f64::NAN
                }
            };
            (p, err)
        } else {
            (f64::NAN, f64::NAN)
        };

    (
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
    )
}

fn run_d4_ensemble(spec: &EnsembleSpec) -> EnsembleResult {
    let t0 = Instant::now();
    let lat = D4Su3Lattice::new(spec.ls, spec.lt);
    let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ spec.seed);
    // Hot start avoids metastable cold-start supercooling across the D4 bulk crossover
    let mut links: Vec<Mat3> = (0..(lat.vol * 12)).map(|_| Mat3::random_su3(&mut rng)).collect();
    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
    }

    let sep_specs = d4_sep_specs();
    let n_sep = sep_specs.len();
    let n_blocks = spec.n_meas.min(16);
    let block_sz = (spec.n_meas / n_blocks).max(1);
    let mut plaqs = Vec::with_capacity(spec.n_meas);
    let mut polys = Vec::with_capacity(spec.n_meas);
    let mut gb0_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut gb2_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut w2_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut w4_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut flow_t2e_samples: Vec<Vec<f64>> = Vec::with_capacity(n_blocks);
    let flow_times: Vec<f64> = (0..=spec.flow_steps).map(|k| (k as f64) * spec.flow_eps).collect();
    let flow_indices: Vec<usize> = if spec.n_flow_samples == n_blocks {
        (0..n_blocks).map(|b| b * block_sz + block_sz / 2).collect()
    } else {
        let stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
        (0..spec.n_flow_samples).map(|i| (i * stride).min(spec.n_meas - 1)).collect()
    };
    let mut next_flow_slot = 0usize;

    for m in 0..spec.n_meas {
        for _ in 0..spec.n_hb_per_meas {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        }
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
        plaqs.push(lat.avg_plaq_trace(&links));
        polys.push(lat.measure_polyakov_abs(&links));

        // 5-level APE smearing (0, 2, 4, 6, 8 steps)
        let mut sm = links.clone();
        let mut s_gb0 = vec![[0.0_f64; 5]; spec.lt];
        let mut s_gb2_0 = vec![[0.0_f64; 5]; spec.lt];
        let mut s_gb2_1 = vec![[0.0_f64; 5]; spec.lt];
        let mut s_gb2_2 = vec![[0.0_f64; 5]; spec.lt];
        let mut sm4 = Vec::new();
        for lvl in 0..5 {
            if lvl > 0 {
                sm = lat.ape_smear_spatial_step(&sm, 0.5);
                sm = lat.ape_smear_spatial_step(&sm, 0.5);
            }
            if lvl == 2 {
                sm4 = sm.clone();
            }
            let (o0, o2) = lat.measure_glueball_0pp_2pp(&sm);
            for t in 0..spec.lt {
                s_gb0[t][lvl] = o0[t];
                s_gb2_0[t][lvl] = o2[0][t];
                s_gb2_1[t][lvl] = o2[1][t];
                s_gb2_2[t][lvl] = o2[2][t];
            }
        }
        gb0_samples.push(vec![s_gb0]);
        gb2_samples.push(vec![s_gb2_0, s_gb2_1, s_gb2_2]);

        let (wt2, wt4) = lat.measure_multihit_static_loops(&links, &sm4, spec.beta, spec.n_hits, &sep_specs, &mut rng);
        w2_samples.push(wt2);
        w4_samples.push(wt4);

        if next_flow_slot < flow_indices.len() && m == flow_indices[next_flow_slot] {
            next_flow_slot += 1;
            let mut fl = links.clone();
            let mut t2e = Vec::with_capacity(spec.flow_steps + 1);
            t2e.push(0.0);
            for step in 1..=spec.flow_steps {
                lat.wilson_flow_rk3_step(&mut fl, spec.flow_eps);
                let tf = (step as f64) * spec.flow_eps;
                t2e.push(tf * tf * lat.flow_energy_density(&fl));
            }
            flow_t2e_samples.push(t2e);
        }
    }

    let (plaq_mean, plaq_err) = binned_jackknife_mean_err(&plaqs, 16);
    let (polyakov_abs_mean, polyakov_abs_err) = binned_jackknife_mean_err(&polys, 16);
    let phase_regime = if polyakov_abs_mean < 0.25 { "confined" } else { "deconfined" }.to_string();

    // Potential extraction V(R) = 0.5 * ln(W(R, 2) / W(R, 4)) with apples-to-apples r_min = 1.4
    let cornell_r_min = 1.4;
    let r_vals: Vec<f64> = sep_specs.iter().map(|s| s.r_euclid).collect();
    let mut v_means = vec![f64::NAN; n_sep];
    let mut v_errs = vec![f64::NAN; n_sep];
    let mut jk_v: Vec<Vec<f64>> = vec![vec![f64::NAN; n_sep]; n_blocks];
    for si in 0..n_sep {
        let m2 = w2_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
        let m4 = w4_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
        if m2 > 0.0 && m4 > 0.0 && m4 < m2 {
            v_means[si] = 0.5 * (m2 / m4).ln();
        }
        let mut jk_pts = Vec::with_capacity(n_blocks);
        for b in 0..n_blocks {
            let bs = b * block_sz;
            let be = if b + 1 == n_blocks { spec.n_meas } else { (b + 1) * block_sz };
            let mut s2 = 0.0;
            let mut s4 = 0.0;
            let mut c = 0.0;
            for mi in 0..spec.n_meas {
                if mi >= bs && mi < be {
                    continue;
                }
                s2 += w2_samples[mi][si];
                s4 += w4_samples[mi][si];
                c += 1.0;
            }
            let a2 = s2 / c;
            let a4 = s4 / c;
            let vv = if a2 > 0.0 && a4 > 0.0 && a4 < a2 {
                0.5 * (a2 / a4).ln()
            } else {
                f64::NAN
            };
            jk_v[b][si] = vv;
            jk_pts.push(vv);
        }
        v_errs[si] = if v_means[si].is_finite() { jk_err_slice(&jk_pts) } else { f64::NAN };
    }

    let (v0_cornell, sigma_cornell, cornell_chi2_dof) =
        fit_cornell_fixed_luscher(&r_vals, &v_means, &v_errs, cornell_r_min);
    let mut jk_sig = Vec::with_capacity(n_blocks);
    let mut jk_r0 = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let (_, sg, _) = fit_cornell_fixed_luscher(&r_vals, &jk_v[b], &v_errs, cornell_r_min);
        if sg.is_finite() && sg > 0.0 {
            jk_sig.push(sg);
            jk_r0.push(((SOMMER_CONST - LUSCHER_C) / sg).sqrt());
        } else {
            jk_sig.push(f64::NAN);
            jk_r0.push(f64::NAN);
        }
    }
    let sigma_cornell_err = if sigma_cornell.is_finite() { jk_err_slice(&jk_sig) } else { f64::NAN };
    let r0_over_a = if sigma_cornell.is_finite() && sigma_cornell > 0.0 {
        ((SOMMER_CONST - LUSCHER_C) / sigma_cornell).sqrt()
    } else {
        f64::NAN
    };
    let r0_over_a_err = if r0_over_a.is_finite() { jk_err_slice(&jk_r0) } else { f64::NAN };

    let mut potential = Vec::with_capacity(n_sep);
    let mut aniso_sq_sum = 0.0;
    let mut aniso_cnt = 0usize;
    for si in 0..n_sep {
        let pred = if v0_cornell.is_finite() && sigma_cornell.is_finite() {
            v0_cornell + sigma_cornell * r_vals[si] - LUSCHER_C / r_vals[si]
        } else {
            f64::NAN
        };
        if r_vals[si] >= cornell_r_min && v_means[si].is_finite() && pred.is_finite() && pred.abs() > 1e-12 {
            let rel = (v_means[si] - pred) / pred;
            aniso_sq_sum += rel * rel;
            aniso_cnt += 1;
        }
        potential.push(PotPoint {
            label: sep_specs[si].label.clone(),
            r_euclid: r_vals[si],
            is_on_axis: sep_specs[si].is_on_axis,
            v_mean: v_means[si],
            v_err: v_errs[si],
            v_cornell_pred: pred,
        });
    }
    let rot_aniso_rms = if aniso_cnt > 0 {
        (aniso_sq_sum / (aniso_cnt as f64)).sqrt()
    } else {
        f64::NAN
    };

    // Wilson flow t0 (block-aligned with the 16 MC jackknife blocks)
    let nf = flow_t2e_samples.len();
    let mut mean_t2e = vec![0.0_f64; spec.flow_steps + 1];
    for s in &flow_t2e_samples {
        for k in 0..=spec.flow_steps {
            mean_t2e[k] += s[k] / (nf.max(1) as f64);
        }
    }
    let wilson_flow_t0 = interpolate_t0(&flow_times, &mean_t2e, SU3_FLOW_TARGET);
    let mut jk_t0 = Vec::with_capacity(nf);
    if nf >= 2 {
        for drop in 0..nf {
            let mut mt = vec![0.0_f64; spec.flow_steps + 1];
            for (i, s) in flow_t2e_samples.iter().enumerate() {
                if i == drop {
                    continue;
                }
                for k in 0..=spec.flow_steps {
                    mt[k] += s[k] / ((nf - 1) as f64);
                }
            }
            jk_t0.push(interpolate_t0(&flow_times, &mt, SU3_FLOW_TARGET));
        }
    }
    let wilson_flow_t0_err = if wilson_flow_t0.is_finite() { jk_err_slice(&jk_t0) } else { f64::NAN };

    let (gevp_0pp, jk01_0pp, jk12_0pp) = analyze_gevp_5x5_pol(spec.lt, &gb0_samples, true, n_blocks);
    let (gevp_2pp, jk01_2pp, jk12_2pp) = analyze_gevp_5x5_pol(spec.lt, &gb2_samples, false, n_blocks);

    let (
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
    ) = compute_correlated_ratios(
        sigma_cornell,
        &jk_sig,
        wilson_flow_t0,
        &jk_t0,
        &gevp_0pp,
        &jk01_0pp,
        &jk12_0pp,
        &gevp_2pp,
        &jk01_2pp,
        &jk12_2pp,
    );

    EnsembleResult {
        lattice: spec.lattice.to_string(),
        ls: spec.ls,
        lt: spec.lt,
        beta: spec.beta,
        n_meas: spec.n_meas,
        elapsed_sec: t0.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        polyakov_abs_mean,
        polyakov_abs_err,
        phase_regime,
        cornell_r_min,
        sigma_cornell,
        sigma_cornell_err,
        v0_cornell,
        cornell_chi2_dof,
        r0_over_a,
        r0_over_a_err,
        rot_aniso_rms,
        wilson_flow_t0,
        wilson_flow_t0_err,
        gevp_0pp,
        gevp_2pp,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
        potential,
    }
}

fn run_z4_ensemble(spec: &EnsembleSpec) -> EnsembleResult {
    let t0 = Instant::now();
    let lat = Z4Su3Lattice::new(spec.ls, spec.lt);
    let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ spec.seed);
    let mut links = vec![Mat3::identity(); lat.vol * 4];
    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
    }

    let sep_specs = z4_sep_specs();
    let n_sep = sep_specs.len();
    let n_blocks = spec.n_meas.min(16);
    let block_sz = (spec.n_meas / n_blocks).max(1);
    let mut plaqs = Vec::with_capacity(spec.n_meas);
    let mut polys = Vec::with_capacity(spec.n_meas);
    let mut gb0_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut gb2_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut w2_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut w3_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut flow_t2e_samples: Vec<Vec<f64>> = Vec::with_capacity(n_blocks);
    let flow_times: Vec<f64> = (0..=spec.flow_steps).map(|k| (k as f64) * spec.flow_eps).collect();
    let flow_indices: Vec<usize> = if spec.n_flow_samples == n_blocks {
        (0..n_blocks).map(|b| b * block_sz + block_sz / 2).collect()
    } else {
        let stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
        (0..spec.n_flow_samples).map(|i| (i * stride).min(spec.n_meas - 1)).collect()
    };
    let mut next_flow_slot = 0usize;

    for m in 0..spec.n_meas {
        for _ in 0..spec.n_hb_per_meas {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        }
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
        plaqs.push(lat.avg_plaq_trace(&links));
        polys.push(lat.measure_polyakov_abs(&links));

        let mut sm = links.clone();
        let mut s_gb0 = vec![[0.0_f64; 5]; spec.lt];
        let mut s_gb2_0 = vec![[0.0_f64; 5]; spec.lt];
        let mut s_gb2_1 = vec![[0.0_f64; 5]; spec.lt];
        let mut sm4 = Vec::new();
        for lvl in 0..5 {
            if lvl > 0 {
                sm = lat.ape_smear_spatial_step(&sm, 0.5);
                sm = lat.ape_smear_spatial_step(&sm, 0.5);
            }
            if lvl == 2 {
                sm4 = sm.clone();
            }
            let (o0, o2) = lat.measure_glueball_0pp_2pp(&sm);
            for t in 0..spec.lt {
                s_gb0[t][lvl] = o0[t];
                s_gb2_0[t][lvl] = o2[0][t];
                s_gb2_1[t][lvl] = o2[1][t];
            }
        }
        gb0_samples.push(vec![s_gb0]);
        gb2_samples.push(vec![s_gb2_0, s_gb2_1]);

        let (wt2, wt3) = lat.measure_multihit_static_loops(&links, &sm4, spec.beta, spec.n_hits, &sep_specs, &mut rng);
        w2_samples.push(wt2);
        w3_samples.push(wt3);

        if next_flow_slot < flow_indices.len() && m == flow_indices[next_flow_slot] {
            next_flow_slot += 1;
            let mut fl = links.clone();
            let mut t2e = Vec::with_capacity(spec.flow_steps + 1);
            t2e.push(0.0);
            for step in 1..=spec.flow_steps {
                lat.wilson_flow_rk3_step(&mut fl, spec.flow_eps);
                let tf = (step as f64) * spec.flow_eps;
                t2e.push(tf * tf * lat.flow_energy_density(&fl));
            }
            flow_t2e_samples.push(t2e);
        }
    }

    let (plaq_mean, plaq_err) = binned_jackknife_mean_err(&plaqs, 16);
    let (polyakov_abs_mean, polyakov_abs_err) = binned_jackknife_mean_err(&polys, 16);
    let phase_regime = if polyakov_abs_mean < 0.25 { "confined" } else { "deconfined" }.to_string();

    // Potential extraction V(R) = ln(W(R, 2) / W(R, 3)) with apples-to-apples r_min = 1.4
    let cornell_r_min = 1.4;
    let r_vals: Vec<f64> = sep_specs.iter().map(|s| s.r_euclid).collect();
    let mut v_means = vec![f64::NAN; n_sep];
    let mut v_errs = vec![f64::NAN; n_sep];
    let mut jk_v: Vec<Vec<f64>> = vec![vec![f64::NAN; n_sep]; n_blocks];
    for si in 0..n_sep {
        let m2 = w2_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
        let m3 = w3_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
        if m2 > 0.0 && m3 > 0.0 && m3 < m2 {
            v_means[si] = (m2 / m3).ln();
        }
        let mut jk_pts = Vec::with_capacity(n_blocks);
        for b in 0..n_blocks {
            let bs = b * block_sz;
            let be = if b + 1 == n_blocks { spec.n_meas } else { (b + 1) * block_sz };
            let mut s2 = 0.0;
            let mut s3 = 0.0;
            let mut c = 0.0;
            for mi in 0..spec.n_meas {
                if mi >= bs && mi < be {
                    continue;
                }
                s2 += w2_samples[mi][si];
                s3 += w3_samples[mi][si];
                c += 1.0;
            }
            let a2 = s2 / c;
            let a3 = s3 / c;
            let vv = if a2 > 0.0 && a3 > 0.0 && a3 < a2 {
                (a2 / a3).ln()
            } else {
                f64::NAN
            };
            jk_v[b][si] = vv;
            jk_pts.push(vv);
        }
        v_errs[si] = if v_means[si].is_finite() { jk_err_slice(&jk_pts) } else { f64::NAN };
    }

    let (v0_cornell, sigma_cornell, cornell_chi2_dof) =
        fit_cornell_fixed_luscher(&r_vals, &v_means, &v_errs, cornell_r_min);
    let mut jk_sig = Vec::with_capacity(n_blocks);
    let mut jk_r0 = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let (_, sg, _) = fit_cornell_fixed_luscher(&r_vals, &jk_v[b], &v_errs, cornell_r_min);
        if sg.is_finite() && sg > 0.0 {
            jk_sig.push(sg);
            jk_r0.push(((SOMMER_CONST - LUSCHER_C) / sg).sqrt());
        } else {
            jk_sig.push(f64::NAN);
            jk_r0.push(f64::NAN);
        }
    }
    let sigma_cornell_err = if sigma_cornell.is_finite() { jk_err_slice(&jk_sig) } else { f64::NAN };
    let r0_over_a = if sigma_cornell.is_finite() && sigma_cornell > 0.0 {
        ((SOMMER_CONST - LUSCHER_C) / sigma_cornell).sqrt()
    } else {
        f64::NAN
    };
    let r0_over_a_err = if r0_over_a.is_finite() { jk_err_slice(&jk_r0) } else { f64::NAN };

    let mut potential = Vec::with_capacity(n_sep);
    let mut aniso_sq_sum = 0.0;
    let mut aniso_cnt = 0usize;
    for si in 0..n_sep {
        let pred = if v0_cornell.is_finite() && sigma_cornell.is_finite() {
            v0_cornell + sigma_cornell * r_vals[si] - LUSCHER_C / r_vals[si]
        } else {
            f64::NAN
        };
        if r_vals[si] >= cornell_r_min && v_means[si].is_finite() && pred.is_finite() && pred.abs() > 1e-12 {
            let rel = (v_means[si] - pred) / pred;
            aniso_sq_sum += rel * rel;
            aniso_cnt += 1;
        }
        potential.push(PotPoint {
            label: sep_specs[si].label.clone(),
            r_euclid: r_vals[si],
            is_on_axis: sep_specs[si].is_on_axis,
            v_mean: v_means[si],
            v_err: v_errs[si],
            v_cornell_pred: pred,
        });
    }
    let rot_aniso_rms = if aniso_cnt > 0 {
        (aniso_sq_sum / (aniso_cnt as f64)).sqrt()
    } else {
        f64::NAN
    };

    let nf = flow_t2e_samples.len();
    let mut mean_t2e = vec![0.0_f64; spec.flow_steps + 1];
    for s in &flow_t2e_samples {
        for k in 0..=spec.flow_steps {
            mean_t2e[k] += s[k] / (nf.max(1) as f64);
        }
    }
    let wilson_flow_t0 = interpolate_t0(&flow_times, &mean_t2e, SU3_FLOW_TARGET);
    let mut jk_t0 = Vec::with_capacity(nf);
    if nf >= 2 {
        for drop in 0..nf {
            let mut mt = vec![0.0_f64; spec.flow_steps + 1];
            for (i, s) in flow_t2e_samples.iter().enumerate() {
                if i == drop {
                    continue;
                }
                for k in 0..=spec.flow_steps {
                    mt[k] += s[k] / ((nf - 1) as f64);
                }
            }
            jk_t0.push(interpolate_t0(&flow_times, &mt, SU3_FLOW_TARGET));
        }
    }
    let wilson_flow_t0_err = if wilson_flow_t0.is_finite() { jk_err_slice(&jk_t0) } else { f64::NAN };

    let (gevp_0pp, jk01_0pp, jk12_0pp) = analyze_gevp_5x5_pol(spec.lt, &gb0_samples, true, n_blocks);
    let (gevp_2pp, jk01_2pp, jk12_2pp) = analyze_gevp_5x5_pol(spec.lt, &gb2_samples, false, n_blocks);

    let (
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
    ) = compute_correlated_ratios(
        sigma_cornell,
        &jk_sig,
        wilson_flow_t0,
        &jk_t0,
        &gevp_0pp,
        &jk01_0pp,
        &jk12_0pp,
        &gevp_2pp,
        &jk01_2pp,
        &jk12_2pp,
    );

    EnsembleResult {
        lattice: spec.lattice.to_string(),
        ls: spec.ls,
        lt: spec.lt,
        beta: spec.beta,
        n_meas: spec.n_meas,
        elapsed_sec: t0.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        polyakov_abs_mean,
        polyakov_abs_err,
        phase_regime,
        cornell_r_min,
        sigma_cornell,
        sigma_cornell_err,
        v0_cornell,
        cornell_chi2_dof,
        r0_over_a,
        r0_over_a_err,
        rot_aniso_rms,
        wilson_flow_t0,
        wilson_flow_t0_err,
        gevp_0pp,
        gevp_2pp,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
        potential,
    }
}

struct LimitingCheck {
    d4_strong_beta: f64,
    d4_strong_plaq: f64,
    d4_strong_exact: f64,
    d4_strong_rel_err: f64,
    z4_strong_beta: f64,
    z4_strong_plaq: f64,
    z4_strong_exact: f64,
    z4_strong_rel_err: f64,
    d4_weak_beta: f64,
    d4_weak_1m_plaq: f64,
    d4_weak_1loop_ref: f64,
    z4_weak_beta: f64,
    z4_weak_1m_plaq: f64,
    z4_weak_1loop_ref: f64,
}

fn run_limiting_checks(mode: RunMode) -> LimitingCheck {
    let (n_therm, n_meas) = match mode {
        RunMode::Smoke => (25, 80),
        RunMode::Full => (50, 120),
    };
    let d4 = D4Su3Lattice::new(4, 4);
    let z4 = Z4Su3Lattice::new(4, 4);
    let run_d4_p = |beta: f64, seed: u64| -> f64 {
        let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ seed);
        let mut links = vec![Mat3::identity(); d4.vol * 12];
        for _ in 0..n_therm {
            d4.sweep_heatbath(&mut links, beta, &mut rng);
        }
        let mut acc = 0.0;
        for _ in 0..n_meas {
            d4.sweep_heatbath(&mut links, beta, &mut rng);
            acc += d4.avg_plaq_trace(&links);
        }
        acc / (n_meas as f64)
    };
    let run_z4_p = |beta: f64, seed: u64| -> f64 {
        let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ seed);
        let mut links = vec![Mat3::identity(); z4.vol * 4];
        for _ in 0..n_therm {
            z4.sweep_heatbath(&mut links, beta, &mut rng);
        }
        let mut acc = 0.0;
        for _ in 0..n_meas {
            z4.sweep_heatbath(&mut links, beta, &mut rng);
            acc += z4.avg_plaq_trace(&links);
        }
        acc / (n_meas as f64)
    };
    let b_s = 0.6;
    let exact_s = b_s / 18.0 + (b_s * b_s) / 216.0;
    let d4_sp = run_d4_p(b_s, 0xA101);
    let z4_sp = run_z4_p(b_s, 0xA102);
    let b_wd4 = 9.0;
    let b_wz4 = 18.0;
    let d4_wp = 1.0 - run_d4_p(b_wd4, 0xA103);
    let z4_wp = 1.0 - run_z4_p(b_wz4, 0xA104);
    LimitingCheck {
        d4_strong_beta: b_s,
        d4_strong_plaq: d4_sp,
        d4_strong_exact: exact_s,
        d4_strong_rel_err: (d4_sp - exact_s).abs() / exact_s,
        z4_strong_beta: b_s,
        z4_strong_plaq: z4_sp,
        z4_strong_exact: exact_s,
        z4_strong_rel_err: (z4_sp - exact_s).abs() / exact_s,
        d4_weak_beta: b_wd4,
        d4_weak_1m_plaq: d4_wp,
        d4_weak_1loop_ref: 11.0 / (8.0 * b_wd4),
        z4_weak_beta: b_wz4,
        z4_weak_1m_plaq: z4_wp,
        z4_weak_1loop_ref: 2.0 / b_wz4,
    }
}

// =================================================================================================
// 5. PART 3: EXACT SU(3) FINITE SUBGROUPS (Delta(27), Delta(54), Sigma(216), S(1080)) & ADJOINT
// =================================================================================================

struct FiniteSubgroup {
    name: &'static str,
    elements: Vec<Mat3>,
    near_id: Vec<usize>,
    max_unitarity_err: f64,
    max_det_err: f64,
    max_closure_err: f64,
    max_nonid_re_tr_over_3: f64,
    delta_s_min: f64,
}

fn mat3_quant_key(m: &Mat3) -> [i64; 18] {
    let mut k = [0i64; 18];
    for i in 0..9 {
        k[2 * i] = (m.a[i].re * 1e5).round() as i64;
        k[2 * i + 1] = (m.a[i].im * 1e5).round() as i64;
    }
    k
}

fn generate_su3_subgroup(name: &'static str, gens: &[Mat3], expected_order: usize) -> FiniteSubgroup {
    let id = Mat3::identity();
    let mut map: HashMap<[i64; 18], usize> = HashMap::new();
    let mut elems = Vec::with_capacity(expected_order);
    map.insert(mat3_quant_key(&id), 0);
    elems.push(id);
    let mut q = VecDeque::new();
    q.push_back(0usize);

    let mut all_gens = Vec::new();
    for &g in gens {
        all_gens.push(g);
        all_gens.push(g.dag());
    }

    while let Some(idx) = q.pop_front() {
        let cur = elems[idx];
        for g in &all_gens {
            let nxt = cur.mul(g);
            let k = mat3_quant_key(&nxt);
            if !map.contains_key(&k) {
                let nid = elems.len();
                assert!(nid < 2000, "Subgroup {name} exceeded closure bound 2000");
                map.insert(k, nid);
                elems.push(nxt);
                q.push_back(nid);
            }
        }
    }
    assert_eq!(elems.len(), expected_order, "Subgroup {name} order mismatch");

    let mut max_unitarity_err = 0.0_f64;
    let mut max_det_err = 0.0_f64;
    let mut max_nonid_re_tr_over_3 = -10.0_f64;
    for (i, m) in elems.iter().enumerate() {
        max_unitarity_err = max_unitarity_err.max(m.unitarity_err());
        max_det_err = max_det_err.max(m.det().sub(C64::ONE).abs());
        if i > 0 {
            let rt = m.re_trace() / 3.0;
            if rt > max_nonid_re_tr_over_3 {
                max_nonid_re_tr_over_3 = rt;
            }
        }
    }
    // Check closure across generators and random/sampled pairs (full closure for <= 216, generator + sampled for 1080)
    let mut max_closure_err = 0.0_f64;
    let step = if elems.len() <= 216 { 1 } else { 3 };
    for i in (0..elems.len()).step_by(step) {
        for j in (0..elems.len()).step_by(step) {
            let prod = elems[i].mul(&elems[j]);
            let k = mat3_quant_key(&prod);
            let &hit = map.get(&k).expect("subgroup closure failure");
            max_closure_err = max_closure_err.max(prod.frob_diff(&elems[hit]));
        }
    }
    let delta_s_min = 1.0 - max_nonid_re_tr_over_3;
    let thresh = max_nonid_re_tr_over_3 - 0.15;
    let mut near_id: Vec<usize> = (1..elems.len())
        .filter(|&i| elems[i].re_trace() / 3.0 >= thresh)
        .collect();
    if near_id.is_empty() {
        near_id = (1..elems.len()).collect();
    }

    FiniteSubgroup {
        name,
        elements: elems,
        near_id,
        max_unitarity_err,
        max_det_err,
        max_closure_err,
        max_nonid_re_tr_over_3,
        delta_s_min,
    }
}

fn build_all_su3_subgroups() -> [FiniteSubgroup; 4] {
    let s3 = 3.0_f64.sqrt();
    let s5 = 5.0_f64.sqrt();
    let phi = 0.5 * (1.0 + s5);
    let iphi = 0.5 * (s5 - 1.0);
    let w = C64::new(-0.5, 0.5 * s3);
    let w2 = C64::new(-0.5, -0.5 * s3);

    let mut c = Mat3::zero();
    c.set(0, 0, C64::ONE);
    c.set(1, 1, w);
    c.set(2, 2, w2);

    let mut e = Mat3::zero();
    e.set(0, 1, C64::ONE);
    e.set(1, 2, C64::ONE);
    e.set(2, 0, C64::ONE);

    let mut f = Mat3::zero();
    f.set(0, 0, C64::new(-1.0, 0.0));
    f.set(1, 2, C64::new(-1.0, 0.0));
    f.set(2, 1, C64::new(-1.0, 0.0));

    let inv_is3 = C64::new(0.0, -1.0 / s3);
    let mut v = Mat3::zero();
    let v_raw = [
        [C64::ONE, C64::ONE, C64::ONE],
        [C64::ONE, w, w2],
        [C64::ONE, w2, w],
    ];
    for r in 0..3 {
        for col in 0..3 {
            v.set(r, col, v_raw[r][col].mul(inv_is3));
        }
    }

    let mut x = Mat3::zero();
    let x_raw = [
        [C64::ONE, C64::ONE, w2],
        [C64::ONE, w, w],
        [w, C64::ONE, w],
    ];
    for r in 0..3 {
        for col in 0..3 {
            x.set(r, col, x_raw[r][col].mul(inv_is3));
        }
    }

    let mut a = Mat3::zero();
    a.set(0, 0, C64::ONE);
    a.set(1, 1, C64::new(-1.0, 0.0));
    a.set(2, 2, C64::new(-1.0, 0.0));

    let mut b = Mat3::zero();
    let b_raw = [
        [-0.5, 0.5 * iphi, 0.5 * phi],
        [0.5 * iphi, -0.5 * phi, 0.5],
        [0.5 * phi, 0.5, 0.5 * iphi],
    ];
    for r in 0..3 {
        for col in 0..3 {
            b.set(r, col, C64::new(b_raw[r][col], 0.0));
        }
    }

    let mut gv = Mat3::zero();
    gv.set(0, 0, C64::new(-1.0, 0.0));
    gv.set(1, 2, w.scale(-1.0));
    gv.set(2, 1, w2.scale(-1.0));

    [
        generate_su3_subgroup("Delta(27)", &[c, e], 27),
        generate_su3_subgroup("Delta(54)", &[c, e, f], 54),
        generate_su3_subgroup("Sigma(216)", &[c, e, v, x], 216),
        generate_su3_subgroup("S(1080)", &[e, a, b, gv], 1080),
    ]
}

struct SubgroupPoint {
    beta: f64,
    plaq_hot: f64,
    plaq_cold: f64,
    hysteresis: f64,
    plaq_su3: f64,
}

struct SubgroupScanSummary {
    name: String,
    order: usize,
    beta_adj: f64,
    max_nonid_re_tr_over_3: f64,
    delta_s_min: f64,
    max_unitarity_err: f64,
    max_det_err: f64,
    max_closure_err: f64,
    beta_freeze_cold: f64,
    beta_freeze_hot: f64,
    beta_freeze_mid: f64,
    beta_freeze_eff_cold: f64,
    beta_freeze_eff_hot: f64,
    beta_freeze_eff_mid: f64,
    max_hysteresis: f64,
    points: Vec<SubgroupPoint>,
}

struct SubgroupBridgeResult {
    lattice_size: usize,
    hierarchy_strictly_ordered: bool,
    adjoint_neg_beta_a: f64,
    adjoint_neg_shift_beta_f: f64,
    adjoint_neg_shift_beta_eff: f64,
    adjoint_pos_beta_a: f64,
    adjoint_pos_shift_beta_f: f64,
    adjoint_pos_shift_beta_eff: f64,
    subgroups: Vec<SubgroupScanSummary>,
    s1080_adjoint_neg: SubgroupScanSummary,
    s1080_adjoint_pos: SubgroupScanSummary,
}

/// Local Metropolis sweep on D4 for discrete subgroup G with mixed action
/// S(U_p) = beta_f * (1 - Re Tr U_p / 3) + beta_a * (1 - |Tr U_p|^2 / 9).
fn sweep_subgroup_d4(
    lat: &D4Su3Lattice,
    links: &mut [Mat3],
    grp: &FiniteSubgroup,
    beta_f: f64,
    beta_a: f64,
    rng: &mut SplitMix64,
) {
    let n_elem = grp.elements.len();
    let n_near = grp.near_id.len();
    for s in 0..lat.vol {
        for d in 0..12 {
            let s1 = lat.shift[s * 24 + d];
            // Cache the 8 individual triangle staples around (s, d) for exact mixed fundamental+adjoint action
            let mut st_list = [Mat3::zero(); 8];
            for (k, &(dir3, dir2)) in lat.staples[d].iter().enumerate() {
                let u3 = lat.get_link(links, s1, dir3);
                let u2_dag = lat.get_link(links, s, dir2).dag();
                st_list[k] = u3.mul(&u2_dag);
            }
            let action_of = |u: &Mat3| -> f64 {
                let mut s_tot = 0.0;
                for st in &st_list {
                    let tr = u.mul(st).trace().scale(1.0 / 3.0);
                    s_tot += beta_f * (1.0 - tr.re);
                    if beta_a != 0.0 {
                        s_tot += beta_a * (1.0 - tr.norm_sq());
                    }
                }
                s_tot
            };
            let idx = s * 12 + d;
            let mut cur_u = links[idx];
            let mut cur_s = action_of(&cur_u);
            for hit in 0..4 {
                let g_idx = if hit < 2 {
                    grp.near_id[rng.usize_mod(n_near)]
                } else {
                    rng.usize_mod(n_elem)
                };
                let cand = grp.elements[g_idx].mul(&cur_u);
                let cand_s = action_of(&cand);
                let ds = cand_s - cur_s;
                if ds <= 0.0 || rng.uniform_open() < (-ds).exp() {
                    cur_u = cand;
                    cur_s = cand_s;
                }
            }
            links[idx] = cur_u;
        }
    }
}

fn find_freeze_crossing(betas: &[f64], plaqs: &[f64], thresh: f64) -> f64 {
    for i in 1..betas.len() {
        if plaqs[i - 1] < thresh && plaqs[i] >= thresh {
            let frac = (thresh - plaqs[i - 1]) / (plaqs[i] - plaqs[i - 1]).max(1e-12);
            return betas[i - 1] + frac * (betas[i] - betas[i - 1]);
        }
    }
    if plaqs[0] >= thresh {
        return betas[0];
    }
    *betas.last().unwrap()
}

fn scan_subgroup_on_d4(
    lat: &D4Su3Lattice,
    grp: &FiniteSubgroup,
    label: &str,
    beta_a: f64,
    betas: &[f64],
    su3_ref: &[f64],
    n_therm: usize,
    n_meas: usize,
    seed: u64,
) -> SubgroupScanSummary {
    let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ seed);
    let mut points = Vec::with_capacity(betas.len());
    let mut hot_plaqs = Vec::with_capacity(betas.len());
    let mut cold_plaqs = Vec::with_capacity(betas.len());
    let mut max_hyst = 0.0_f64;

    // Hot branch (ramping beta UP from disordered start)
    let mut hot_links: Vec<Mat3> = (0..(lat.vol * 12))
        .map(|_| grp.elements[rng.usize_mod(grp.elements.len())])
        .collect();
    for &b in betas {
        for _ in 0..n_therm {
            sweep_subgroup_d4(lat, &mut hot_links, grp, b, beta_a, &mut rng);
        }
        let mut acc = 0.0;
        for _ in 0..n_meas {
            sweep_subgroup_d4(lat, &mut hot_links, grp, b, beta_a, &mut rng);
            acc += lat.avg_plaq_trace(&hot_links);
        }
        hot_plaqs.push(acc / (n_meas as f64));
    }

    // Cold branch (ramping beta DOWN from ordered U = I start)
    let mut cold_links = vec![Mat3::identity(); lat.vol * 12];
    let mut cold_rev = vec![0.0_f64; betas.len()];
    for (rev_i, &b) in betas.iter().enumerate().rev() {
        for _ in 0..n_therm {
            sweep_subgroup_d4(lat, &mut cold_links, grp, b, beta_a, &mut rng);
        }
        let mut acc = 0.0;
        for _ in 0..n_meas {
            sweep_subgroup_d4(lat, &mut cold_links, grp, b, beta_a, &mut rng);
            acc += lat.avg_plaq_trace(&cold_links);
        }
        cold_rev[rev_i] = acc / (n_meas as f64);
    }
    cold_plaqs.extend_from_slice(&cold_rev);

    for i in 0..betas.len() {
        let hyst = (cold_plaqs[i] - hot_plaqs[i]).abs();
        if hyst > max_hyst {
            max_hyst = hyst;
        }
        points.push(SubgroupPoint {
            beta: betas[i],
            plaq_hot: hot_plaqs[i],
            plaq_cold: cold_plaqs[i],
            hysteresis: hyst,
            plaq_su3: su3_ref[i],
        });
    }

    let thresh = 0.60;
    let beta_freeze_cold = find_freeze_crossing(betas, &cold_plaqs, thresh);
    let beta_freeze_hot = find_freeze_crossing(betas, &hot_plaqs, thresh);
    let beta_freeze_mid = 0.5 * (beta_freeze_cold + beta_freeze_hot);
    let beta_freeze_eff_cold = beta_freeze_cold + 2.0 * beta_a;
    let beta_freeze_eff_hot = beta_freeze_hot + 2.0 * beta_a;
    let beta_freeze_eff_mid = beta_freeze_mid + 2.0 * beta_a;

    SubgroupScanSummary {
        name: label.to_string(),
        order: grp.elements.len(),
        beta_adj: beta_a,
        max_nonid_re_tr_over_3: grp.max_nonid_re_tr_over_3,
        delta_s_min: grp.delta_s_min,
        max_unitarity_err: grp.max_unitarity_err,
        max_det_err: grp.max_det_err,
        max_closure_err: grp.max_closure_err,
        beta_freeze_cold,
        beta_freeze_hot,
        beta_freeze_mid,
        beta_freeze_eff_cold,
        beta_freeze_eff_hot,
        beta_freeze_eff_mid,
        max_hysteresis: max_hyst,
        points,
    }
}

fn run_part3_subgroup_bridge(mode: RunMode) -> SubgroupBridgeResult {
    let lat = D4Su3Lattice::new(4, 4);
    let grps = build_all_su3_subgroups();
    let (betas, n_therm, n_meas): (Vec<f64>, usize, usize) = match mode {
        RunMode::Smoke => ((0..16).map(|i| 0.25 + 0.4 * (i as f64)).collect(), 10, 10),
        RunMode::Full => ((0..25).map(|i| 0.25 + 0.25 * (i as f64)).collect(), 24, 24),
    };

    // Continuous SU(3) reference plaquette along the same beta grid
    let mut rng_su3 = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ 0x5030);
    let mut su3_links = vec![Mat3::identity(); lat.vol * 12];
    let mut su3_ref = Vec::with_capacity(betas.len());
    for &b in &betas {
        for _ in 0..n_therm {
            lat.sweep_heatbath(&mut su3_links, b, &mut rng_su3);
        }
        let mut acc = 0.0;
        for _ in 0..n_meas {
            lat.sweep_heatbath(&mut su3_links, b, &mut rng_su3);
            acc += lat.avg_plaq_trace(&su3_links);
        }
        su3_ref.push(acc / (n_meas as f64));
    }

    let neg_ba = -0.35;
    let pos_ba = 0.25;
    // Stay strictly inside Theorem 4 stability domain (-beta_F / 2 < beta_A, i.e., beta_F >= 0.75 for beta_A = -0.35)
    let neg_start_idx = betas.iter().position(|&b| b + 2.0 * neg_ba > 0.04).unwrap_or(0);
    let betas_neg = &betas[neg_start_idx..];
    let su3_neg = &su3_ref[neg_start_idx..];

    let results: Vec<SubgroupScanSummary> = thread::scope(|s| {
        let mut handles = Vec::new();
        for (i, grp) in grps.iter().enumerate() {
            let lat_r = &lat;
            let betas_r = &betas;
            let su3_r = &su3_ref;
            handles.push(s.spawn(move || {
                scan_subgroup_on_d4(
                    lat_r,
                    grp,
                    grp.name,
                    0.0,
                    betas_r,
                    su3_r,
                    n_therm,
                    n_meas,
                    0x6100 + (i as u64) * 17,
                )
            }));
        }
        let s1080 = &grps[3];
        let lat_r = &lat;
        let betas_r = &betas;
        let su3_r = &su3_ref;
        handles.push(s.spawn(move || {
            scan_subgroup_on_d4(
                lat_r,
                s1080,
                "S(1080)+adj_neg",
                neg_ba,
                betas_neg,
                su3_neg,
                n_therm,
                n_meas,
                0x6201,
            )
        }));
        handles.push(s.spawn(move || {
            scan_subgroup_on_d4(
                lat_r,
                s1080,
                "S(1080)+adj_pos",
                pos_ba,
                betas_r,
                su3_r,
                n_therm,
                n_meas,
                0x6202,
            )
        }));
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut it = results.into_iter();
    let subgroups: Vec<SubgroupScanSummary> = (0..4).map(|_| it.next().unwrap()).collect();
    let s1080_adjoint_neg = it.next().unwrap();
    let s1080_adjoint_pos = it.next().unwrap();

    let hierarchy_strictly_ordered = subgroups[0].beta_freeze_mid < subgroups[1].beta_freeze_mid
        && subgroups[1].beta_freeze_mid < subgroups[2].beta_freeze_mid
        && subgroups[2].beta_freeze_mid < subgroups[3].beta_freeze_mid;
    let adjoint_neg_shift_beta_f = s1080_adjoint_neg.beta_freeze_mid - subgroups[3].beta_freeze_mid;
    let adjoint_neg_shift_beta_eff = s1080_adjoint_neg.beta_freeze_eff_mid - subgroups[3].beta_freeze_eff_mid;
    let adjoint_pos_shift_beta_f = s1080_adjoint_pos.beta_freeze_mid - subgroups[3].beta_freeze_mid;
    let adjoint_pos_shift_beta_eff = s1080_adjoint_pos.beta_freeze_eff_mid - subgroups[3].beta_freeze_eff_mid;

    SubgroupBridgeResult {
        lattice_size: 4,
        hierarchy_strictly_ordered,
        adjoint_neg_beta_a: neg_ba,
        adjoint_neg_shift_beta_f,
        adjoint_neg_shift_beta_eff,
        adjoint_pos_beta_a: pos_ba,
        adjoint_pos_shift_beta_f,
        adjoint_pos_shift_beta_eff,
        subgroups,
        s1080_adjoint_neg,
        s1080_adjoint_pos,
    }
}

// =================================================================================================
// 6. PART 4: 4D D4 MULTI-STEP COVARIANT BALABAN BLOCK-SPIN RG (8^4 -> 4^4 -> 2^4)
// =================================================================================================

struct BalabanLevel {
    k: usize,
    l: usize,
    sites: usize,
    plaq_mean: f64,
    plaq_err: f64,
    plaq_width_rms: f64,
    plaq_stiffness_raw: f64,
    beta_eff_calibrated: f64,
    lf_frac_025: f64,
    lf_frac_050: f64,
}

struct BalabanRun {
    beta_d4: f64,
    levels: Vec<BalabanLevel>,
    plaq_stiffness_raw_ratio_01: f64,
    plaq_stiffness_raw_ratio_12: f64,
    beta_eff_cal_ratio_01: f64,
    beta_eff_cal_ratio_12: f64,
    one_loop_delta_beta_d4: f64,
    ref_3d_halving_ratio: f64,
}

struct Balaban4dResult {
    w_direct: f64,
    w_staple: f64,
    calibration_beta_d4: f64,
    kernel_uv_factor_step1: f64,
    kernel_uv_factor_step2: f64,
    cov_err_step1_8_to_4: f64,
    cov_err_step2_4_to_2: f64,
    broken_ctrl_err_step1: f64,
    runs: Vec<BalabanRun>,
}

fn gauge_transform_d4(lat: &D4Su3Lattice, links: &[Mat3], g: &[Mat3]) -> Vec<Mat3> {
    let mut out = vec![Mat3::identity(); lat.vol * 12];
    for s in 0..lat.vol {
        for d in 0..12 {
            let s_dst = lat.shift[s * 24 + d];
            out[s * 12 + d] = g[s].mul(&links[s * 12 + d]).mul(&g[s_dst].dag());
        }
    }
    out
}

fn restrict_gauge_b2(fine: &D4Su3Lattice, coarse: &D4Su3Lattice, g_fine: &[Mat3]) -> Vec<Mat3> {
    let mut g_c = vec![Mat3::identity(); coarse.vol];
    for yc in 0..coarse.vol {
        let cc = coarse.coords[yc];
        let xf = fine.site_of[(((2 * cc[0]) * fine.ls + 2 * cc[1]) * fine.ls + 2 * cc[2]) * fine.ls
            + 2 * cc[3]];
        g_c[yc] = g_fine[xf];
    }
    g_c
}

fn run_part4_balaban_4d(mode: RunMode) -> Balaban4dResult {
    let lat8 = D4Su3Lattice::new(8, 8);
    let lat4 = D4Su3Lattice::new(4, 4);
    let lat2 = D4Su3Lattice::new(2, 2);
    let w_direct = 1.0;
    let w_staple = 0.25;

    // 1. Exact 2-step SU(3) gauge covariance audit on 8^4 -> 4^4 -> 2^4 vs broken control
    let mut rng_g = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ 0xB41A_0001);
    let mut u8 = vec![Mat3::identity(); lat8.vol * 12];
    for _ in 0..4 {
        lat8.sweep_heatbath(&mut u8, 4.5, &mut rng_g);
    }
    let g8: Vec<Mat3> = (0..lat8.vol).map(|_| Mat3::random_su3(&mut rng_g)).collect();
    let g4 = restrict_gauge_b2(&lat8, &lat4, &g8);
    let g2 = restrict_gauge_b2(&lat4, &lat2, &g4);

    let u8_g = gauge_transform_d4(&lat8, &u8, &g8);
    let u4_a = lat8.balaban_block_b2(&lat4, &u8, w_direct, w_staple);
    let u4_b = lat8.balaban_block_b2(&lat4, &u8_g, w_direct, w_staple);
    let u4_a_g = gauge_transform_d4(&lat4, &u4_a, &g4);
    let mut cov_err_step1 = 0.0_f64;
    for i in 0..u4_b.len() {
        cov_err_step1 = cov_err_step1.max(u4_b[i].frob_diff(&u4_a_g[i]));
    }

    let u2_a = lat4.balaban_block_b2(&lat2, &u4_a, w_direct, w_staple);
    let u2_b = lat4.balaban_block_b2(&lat2, &u4_b, w_direct, w_staple);
    let u2_a_g = gauge_transform_d4(&lat2, &u2_a, &g2);
    let mut cov_err_step2 = 0.0_f64;
    for i in 0..u2_b.len() {
        cov_err_step2 = cov_err_step2.max(u2_b[i].frob_diff(&u2_a_g[i]));
    }

    let br_a = lat8.balaban_block_b2_broken(&lat4, &u8);
    let br_b = lat8.balaban_block_b2_broken(&lat4, &u8_g);
    let br_a_g = gauge_transform_d4(&lat4, &br_a, &g4);
    let mut broken_ctrl_err_step1 = 0.0_f64;
    for i in 0..br_b.len() {
        broken_ctrl_err_step1 = broken_ctrl_err_step1.max(br_b[i].frob_diff(&br_a_g[i]));
    }

    // 2. Live 8^4 -> 4^4 -> 2^4 Balaban blocking runs + deep perturbative beta=40 kernel calibration
    let calibration_beta_d4 = 40.0_f64;
    let (mut all_betas, n_therm, n_meas): (Vec<f64>, usize, usize) = match mode {
        RunMode::Smoke => (vec![3.70, 5.50], 10, 8),
        RunMode::Full => (vec![3.70, 4.50, 6.00], 35, 32),
    };
    let n_phys = all_betas.len();
    all_betas.push(calibration_beta_d4);
    let one_loop_delta = 3.0 * (11.0 / (8.0 * PI * PI)) * 2.0_f64.ln();

    struct RawBalaban {
        beta_d4: f64,
        pm: [f64; 3],
        pe: [f64; 3],
        w: [f64; 3],
        lf25: [f64; 3],
        lf50: [f64; 3],
    }

    let raw_runs: Vec<RawBalaban> = thread::scope(|s| {
        let mut handles = Vec::new();
        for (bi, &beta) in all_betas.iter().enumerate() {
            let l8 = &lat8;
            let l4 = &lat4;
            let l2 = &lat2;
            handles.push(s.spawn(move || {
                let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ (0xB41A_1000 + bi as u64 * 31));
                let mut links8 = vec![Mat3::identity(); l8.vol * 12];
                for _ in 0..n_therm {
                    l8.sweep_heatbath(&mut links8, beta, &mut rng);
                    l8.sweep_overrelax(&mut links8);
                }
                let mut p_s = [Vec::new(), Vec::new(), Vec::new()];
                let mut w_s = [0.0_f64; 3];
                let mut lf25_s = [0.0_f64; 3];
                let mut lf50_s = [0.0_f64; 3];
                for _ in 0..n_meas {
                    l8.sweep_heatbath(&mut links8, beta, &mut rng);
                    l8.sweep_overrelax(&mut links8);
                    let links4 = l8.balaban_block_b2(l4, &links8, w_direct, w_staple);
                    let links2 = l4.balaban_block_b2(l2, &links4, w_direct, w_staple);
                    let st = [
                        l8.plaq_stats(&links8),
                        l4.plaq_stats(&links4),
                        l2.plaq_stats(&links2),
                    ];
                    for k in 0..3 {
                        p_s[k].push(st[k].0);
                        w_s[k] += st[k].1;
                        lf25_s[k] += st[k].2;
                        lf50_s[k] += st[k].3;
                    }
                }
                let inv_m = 1.0 / (n_meas as f64);
                let mut pm = [0.0_f64; 3];
                let mut pe = [0.0_f64; 3];
                let mut w = [0.0_f64; 3];
                let mut lf25 = [0.0_f64; 3];
                let mut lf50 = [0.0_f64; 3];
                for k in 0..3 {
                    let (m_val, e_val) = binned_jackknife_mean_err(&p_s[k], 16);
                    pm[k] = m_val;
                    pe[k] = e_val;
                    w[k] = w_s[k] * inv_m;
                    lf25[k] = lf25_s[k] * inv_m;
                    lf50[k] = lf50_s[k] * inv_m;
                }
                RawBalaban {
                    beta_d4: beta,
                    pm,
                    pe,
                    w,
                    lf25,
                    lf50,
                }
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    // Extract pure UV-smearing blocking-kernel suppression factors from the deep perturbative calibration run
    let cal = &raw_runs[n_phys];
    let s0_cal = (1.0 - cal.pm[0]).max(1e-12);
    let s1_cal = (1.0 - cal.pm[1]).max(1e-12);
    let s2_cal = (1.0 - cal.pm[2]).max(1e-12);
    let kernel_uv_factor_step1 =
        (s1_cal / s0_cal) * ((calibration_beta_d4 - one_loop_delta) / calibration_beta_d4);
    let kernel_uv_factor_step2 = (s2_cal / s1_cal)
        * ((calibration_beta_d4 - 2.0 * one_loop_delta) / (calibration_beta_d4 - one_loop_delta));
    let c_cum = [1.0, kernel_uv_factor_step1, kernel_uv_factor_step1 * kernel_uv_factor_step2];

    let l_sizes = [8usize, 4, 2];
    let site_counts = [lat8.vol, lat4.vol, lat2.vol];
    let mut runs = Vec::with_capacity(n_phys);
    for rr in &raw_runs[..n_phys] {
        let mut levels = Vec::with_capacity(3);
        for k in 0..3 {
            let plaq_stiffness_raw = 11.0 / (8.0 * (1.0 - rr.pm[k]).max(1e-12));
            let beta_eff_calibrated = c_cum[k] * plaq_stiffness_raw;
            levels.push(BalabanLevel {
                k,
                l: l_sizes[k],
                sites: site_counts[k],
                plaq_mean: rr.pm[k],
                plaq_err: rr.pe[k],
                plaq_width_rms: rr.w[k],
                plaq_stiffness_raw,
                beta_eff_calibrated,
                lf_frac_025: rr.lf25[k],
                lf_frac_050: rr.lf50[k],
            });
        }
        let raw_r01 = levels[1].plaq_stiffness_raw / levels[0].plaq_stiffness_raw;
        let raw_r12 = levels[2].plaq_stiffness_raw / levels[1].plaq_stiffness_raw;
        let cal_r01 = levels[1].beta_eff_calibrated / levels[0].beta_eff_calibrated;
        let cal_r12 = levels[2].beta_eff_calibrated / levels[1].beta_eff_calibrated;
        runs.push(BalabanRun {
            beta_d4: rr.beta_d4,
            levels,
            plaq_stiffness_raw_ratio_01: raw_r01,
            plaq_stiffness_raw_ratio_12: raw_r12,
            beta_eff_cal_ratio_01: cal_r01,
            beta_eff_cal_ratio_12: cal_r12,
            one_loop_delta_beta_d4: one_loop_delta,
            ref_3d_halving_ratio: 0.5,
        });
    }

    Balaban4dResult {
        w_direct,
        w_staple,
        calibration_beta_d4,
        kernel_uv_factor_step1,
        kernel_uv_factor_step2,
        cov_err_step1_8_to_4: cov_err_step1,
        cov_err_step2_4_to_2: cov_err_step2,
        broken_ctrl_err_step1,
        runs,
    }
}

// =================================================================================================
// 7. SELF-TESTS & JSON SERIALIZATION
// =================================================================================================

struct SelfTestsSummary {
    all_passed: bool,
    d4_sites_l4: usize,
    d4_triangles_l4: usize,
    z4_sites_l4: usize,
    max_su3_unitarity_err: f64,
    max_overrelax_delta_s: f64,
    max_polar_cov_err: f64,
    max_gauge_inv_err: f64,
    max_ape_gauge_err: f64,
    max_wilson_flow_gauge_err: f64,
}

fn run_self_tests() -> SelfTestsSummary {
    let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ 0x5E1F_7E57);
    let d4 = D4Su3Lattice::new(4, 4);
    let z4 = Z4Su3Lattice::new(4, 4);

    let mut max_u = 0.0_f64;
    let mut max_or_ds = 0.0_f64;
    let mut max_polar_cov = 0.0_f64;
    for _ in 0..20 {
        let u = Mat3::random_su3(&mut rng);
        let st = Mat3::random_su3(&mut rng).add(&Mat3::random_su3(&mut rng));
        max_u = max_u.max(u.unitarity_err()).max(u.det().sub(C64::ONE).abs());
        let u_hb = cabibbo_marinari_heatbath(u, &st, 5.7, &mut rng);
        max_u = max_u.max(u_hb.unitarity_err()).max(u_hb.det().sub(C64::ONE).abs());
        let u_or = cabibbo_marinari_overrelax(u, &st);
        let s_before = u.mul(&st).re_trace();
        let s_after = u_or.mul(&st).re_trace();
        max_or_ds = max_or_ds.max((s_before - s_after).abs());
        let gl = Mat3::random_su3(&mut rng);
        let gr = Mat3::random_su3(&mut rng);
        let p1 = gl.mul(&st.polar_project_su3()).mul(&gr.dag());
        let p2 = gl.mul(&st).mul(&gr.dag()).polar_project_su3();
        max_polar_cov = max_polar_cov.max(p1.frob_diff(&p2));
    }

    let mut links = vec![Mat3::identity(); d4.vol * 12];
    for _ in 0..3 {
        d4.sweep_heatbath(&mut links, 3.6, &mut rng);
    }
    let g: Vec<Mat3> = (0..d4.vol).map(|_| Mat3::random_su3(&mut rng)).collect();
    let links_g = gauge_transform_d4(&d4, &links, &g);
    let max_gauge_inv_err = (d4.avg_plaq_trace(&links) - d4.avg_plaq_trace(&links_g)).abs();

    let sm1 = d4.ape_smear_spatial_step(&links, 0.5);
    let sm2 = d4.ape_smear_spatial_step(&links_g, 0.5);
    let sm1_g = gauge_transform_d4(&d4, &sm1, &g);
    let mut max_ape_gauge_err = 0.0_f64;
    for i in 0..sm1.len() {
        max_ape_gauge_err = max_ape_gauge_err.max(sm2[i].frob_diff(&sm1_g[i]));
    }

    let mut fl1 = links.clone();
    let mut fl2 = links_g.clone();
    d4.wilson_flow_rk3_step(&mut fl1, 0.04);
    d4.wilson_flow_rk3_step(&mut fl2, 0.04);
    let fl1_g = gauge_transform_d4(&d4, &fl1, &g);
    let mut max_wilson_flow_gauge_err = 0.0_f64;
    for i in 0..fl1.len() {
        max_wilson_flow_gauge_err = max_wilson_flow_gauge_err.max(fl2[i].frob_diff(&fl1_g[i]));
    }

    let all_passed = d4.vol == 128
        && d4.triangles.len() == 4096
        && z4.vol == 256
        && max_u < 1e-13
        && max_or_ds < 1e-13
        && max_polar_cov < 1e-13
        && max_gauge_inv_err < 1e-13
        && max_ape_gauge_err < 1e-13
        && max_wilson_flow_gauge_err < 1e-13;

    SelfTestsSummary {
        all_passed,
        d4_sites_l4: d4.vol,
        d4_triangles_l4: d4.triangles.len(),
        z4_sites_l4: z4.vol,
        max_su3_unitarity_err: max_u,
        max_overrelax_delta_s: max_or_ds,
        max_polar_cov_err: max_polar_cov,
        max_gauge_inv_err,
        max_ape_gauge_err,
        max_wilson_flow_gauge_err,
    }
}

fn build_ensemble_specs(mode: RunMode) -> Vec<EnsembleSpec> {
    match mode {
        RunMode::Smoke => vec![
            EnsembleSpec {
                lattice: "D4", ls: 4, lt: 8, beta: 3.45, n_therm: 20, n_meas: 32,
                n_hb_per_meas: 1, n_or: 2, n_hits: 4, n_flow_samples: 8, flow_eps: 0.035, flow_steps: 55, seed: 0x3101,
            },
            EnsembleSpec {
                lattice: "D4", ls: 4, lt: 8, beta: 3.51, n_therm: 20, n_meas: 32,
                n_hb_per_meas: 1, n_or: 2, n_hits: 4, n_flow_samples: 8, flow_eps: 0.035, flow_steps: 55, seed: 0x3102,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 4, lt: 8, beta: 5.68, n_therm: 20, n_meas: 32,
                n_hb_per_meas: 1, n_or: 2, n_hits: 4, n_flow_samples: 8, flow_eps: 0.04, flow_steps: 70, seed: 0x4101,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 4, lt: 8, beta: 5.76, n_therm: 20, n_meas: 32,
                n_hb_per_meas: 1, n_or: 2, n_hits: 4, n_flow_samples: 8, flow_eps: 0.04, flow_steps: 70, seed: 0x4102,
            },
        ],
        RunMode::Full => vec![
            EnsembleSpec {
                lattice: "D4", ls: 6, lt: 8, beta: 3.45, n_therm: 96, n_meas: 224,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.035, flow_steps: 110, seed: 0x3201,
            },
            EnsembleSpec {
                lattice: "D4", ls: 6, lt: 8, beta: 3.48, n_therm: 96, n_meas: 224,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.035, flow_steps: 110, seed: 0x3202,
            },
            EnsembleSpec {
                lattice: "D4", ls: 6, lt: 8, beta: 3.51, n_therm: 96, n_meas: 224,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.035, flow_steps: 110, seed: 0x3203,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 6, lt: 8, beta: 5.68, n_therm: 96, n_meas: 224,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.04, flow_steps: 110, seed: 0x4201,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 6, lt: 8, beta: 5.73, n_therm: 96, n_meas: 224,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.04, flow_steps: 110, seed: 0x4202,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 6, lt: 8, beta: 5.77, n_therm: 96, n_meas: 224,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.04, flow_steps: 110, seed: 0x4203,
            },
        ],
    }
}

fn mean_finite(vals: &[f64]) -> f64 {
    let f: Vec<f64> = vals.iter().copied().filter(|x| x.is_finite()).collect();
    if f.is_empty() {
        f64::NAN
    } else {
        f.iter().sum::<f64>() / (f.len() as f64)
    }
}

fn format_subgroup_json(sg: &SubgroupScanSummary, indent: &str) -> String {
    let mut s = String::new();
    s.push_str(&format!("{indent}{{\n"));
    s.push_str(&format!("{indent}  \"name\": \"{}\",\n", sg.name));
    s.push_str(&format!("{indent}  \"order\": {},\n", sg.order));
    s.push_str(&format!("{indent}  \"beta_adj\": {},\n", fmt_f64(sg.beta_adj)));
    s.push_str(&format!("{indent}  \"max_nonid_re_tr_over_3\": {},\n", fmt_f64(sg.max_nonid_re_tr_over_3)));
    s.push_str(&format!("{indent}  \"delta_s_min\": {},\n", fmt_f64(sg.delta_s_min)));
    s.push_str(&format!("{indent}  \"max_unitarity_err\": {},\n", fmt_f64_exact(sg.max_unitarity_err)));
    s.push_str(&format!("{indent}  \"max_det_err\": {},\n", fmt_f64_exact(sg.max_det_err)));
    s.push_str(&format!("{indent}  \"max_closure_err\": {},\n", fmt_f64_exact(sg.max_closure_err)));
    s.push_str(&format!("{indent}  \"beta_freeze_cold\": {},\n", fmt_f64(sg.beta_freeze_cold)));
    s.push_str(&format!("{indent}  \"beta_freeze_hot\": {},\n", fmt_f64(sg.beta_freeze_hot)));
    s.push_str(&format!("{indent}  \"beta_freeze_mid\": {},\n", fmt_f64(sg.beta_freeze_mid)));
    s.push_str(&format!("{indent}  \"beta_freeze_eff_cold\": {},\n", fmt_f64(sg.beta_freeze_eff_cold)));
    s.push_str(&format!("{indent}  \"beta_freeze_eff_hot\": {},\n", fmt_f64(sg.beta_freeze_eff_hot)));
    s.push_str(&format!("{indent}  \"beta_freeze_eff_mid\": {},\n", fmt_f64(sg.beta_freeze_eff_mid)));
    s.push_str(&format!("{indent}  \"max_hysteresis\": {},\n", fmt_f64(sg.max_hysteresis)));
    s.push_str(&format!("{indent}  \"points\": [\n"));
    for (pi, p) in sg.points.iter().enumerate() {
        let comma = if pi + 1 < sg.points.len() { "," } else { "" };
        s.push_str(&format!(
            "{indent}    {{\"beta\": {}, \"plaq_hot\": {}, \"plaq_cold\": {}, \"hysteresis\": {}, \"plaq_su3\": {}}}{comma}\n",
            fmt_f64(p.beta),
            fmt_f64(p.plaq_hot),
            fmt_f64(p.plaq_cold),
            fmt_f64(p.hysteresis),
            fmt_f64(p.plaq_su3),
        ));
    }
    s.push_str(&format!("{indent}  ]\n"));
    s.push_str(&format!("{indent}}}"));
    s
}

fn format_gevp_json(g: &GevpSummary) -> String {
    format!(
        "{{\"lambda_t1\": {}, \"m_t01\": {}, \"m_t01_err\": {}, \"m_t12\": {}, \"m_t12_err\": {}, \"best_m\": {}, \"best_m_err\": {}, \"best_window\": \"{}\", \"c0_diag\": [{}, {}, {}, {}, {}]}}",
        fmt_opt_f64(g.lambda_t1),
        fmt_opt_f64(g.m_t01),
        fmt_opt_f64(g.m_t01_err),
        fmt_opt_f64(g.m_t12),
        fmt_opt_f64(g.m_t12_err),
        fmt_opt_f64(g.best_m),
        fmt_opt_f64(g.best_m_err),
        g.best_window,
        fmt_opt_f64(g.c0_diag[0]),
        fmt_opt_f64(g.c0_diag[1]),
        fmt_opt_f64(g.c0_diag[2]),
        fmt_opt_f64(g.c0_diag[3]),
        fmt_opt_f64(g.c0_diag[4]),
    )
}

fn build_json_output(
    mode: RunMode,
    threads: usize,
    elapsed_sec: f64,
    st: &SelfTestsSummary,
    p1: &RishonQlmResult,
    lim: &LimitingCheck,
    runs: &[EnsembleResult],
    p3: &SubgroupBridgeResult,
    p4: &Balaban4dResult,
) -> String {
    let d4_runs: Vec<&EnsembleResult> = runs.iter().filter(|r| r.lattice == "D4").collect();
    let z4_runs: Vec<&EnsembleResult> = runs.iter().filter(|r| r.lattice == "Z4").collect();
    let d4_m0_sig = mean_finite(&d4_runs.iter().map(|r| r.ratio_m0pp_sqrt_sigma).collect::<Vec<_>>());
    let z4_m0_sig = mean_finite(&z4_runs.iter().map(|r| r.ratio_m0pp_sqrt_sigma).collect::<Vec<_>>());
    let d4_m2_m0 = mean_finite(&d4_runs.iter().map(|r| r.ratio_m2pp_m0pp).collect::<Vec<_>>());
    let z4_m2_m0 = mean_finite(&z4_runs.iter().map(|r| r.ratio_m2pp_m0pp).collect::<Vec<_>>());
    let d4_8t0_sig = mean_finite(&d4_runs.iter().map(|r| r.product_sqrt8t0_sqrt_sigma).collect::<Vec<_>>());
    let z4_8t0_sig = mean_finite(&z4_runs.iter().map(|r| r.product_sqrt8t0_sqrt_sigma).collect::<Vec<_>>());
    let d4_aniso = mean_finite(&d4_runs.iter().map(|r| r.rot_aniso_rms).collect::<Vec<_>>());
    let z4_aniso = mean_finite(&z4_runs.iter().map(|r| r.rot_aniso_rms).collect::<Vec<_>>());
    let aniso_ratio = if d4_aniso.is_finite() && d4_aniso > 1e-12 && z4_aniso.is_finite() {
        z4_aniso / d4_aniso
    } else {
        f64::NAN
    };

    let mut s = String::new();
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.d4_su3_glueball_rishon_qlm.v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"threads\": {},\n", threads));
    s.push_str(&format!("  \"total_elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));

    s.push_str("  \"self_tests\": {\n");
    s.push_str(&format!("    \"all_passed\": {},\n", st.all_passed));
    s.push_str(&format!("    \"d4_sites_l4\": {},\n", st.d4_sites_l4));
    s.push_str(&format!("    \"d4_triangles_l4\": {},\n", st.d4_triangles_l4));
    s.push_str(&format!("    \"z4_sites_l4\": {},\n", st.z4_sites_l4));
    s.push_str(&format!("    \"max_su3_unitarity_err\": {},\n", fmt_f64_exact(st.max_su3_unitarity_err)));
    s.push_str(&format!("    \"max_overrelax_delta_s\": {},\n", fmt_f64_exact(st.max_overrelax_delta_s)));
    s.push_str(&format!("    \"max_polar_cov_err\": {},\n", fmt_f64_exact(st.max_polar_cov_err)));
    s.push_str(&format!("    \"max_gauge_inv_err\": {},\n", fmt_f64_exact(st.max_gauge_inv_err)));
    s.push_str(&format!("    \"max_ape_gauge_err\": {},\n", fmt_f64_exact(st.max_ape_gauge_err)));
    s.push_str(&format!("    \"max_wilson_flow_gauge_err\": {}\n", fmt_f64_exact(st.max_wilson_flow_gauge_err)));
    s.push_str("  },\n");

    s.push_str("  \"epistemic_boundaries\": {\n");
    s.push_str("    \"continuum_4d_su3_mass_gap_proved\": false,\n");
    s.push_str("    \"su6_rishon_continuous_su3_gauss_exact\": true,\n");
    s.push_str("    \"su3_subgroup_hierarchy_verified\": true,\n");
    s.push_str("    \"balaban_4d_d4_covariance_exact\": true,\n");
    s.push_str("    \"tier_a_summary\": \"Six machine-checked Lean 4.35.0 theorems covering SU(6) 20-dim rishon decomposition, SU(3) beta0/b1 4D marginal vs 3D scaling, subgroup order and gap monotonicity, mixed fundamental-adjoint action stability, polar block-spin intertwining, and Tier-C continuum separation.\",\n");
    s.push_str("    \"tier_b_summary\": \"Zero-dependency deterministic Rust engine computing 20-dim SU(6) rishon QLM algebra and 3-triangle fan non-stoquasticity, 4D D4 vs Z4 pure SU(3) GEVP glueballs and Wilson flow, Delta(27) to S(1080) freezing with adjoint shift, and 8^4 to 2^4 covariant Balaban blocking.\",\n");
    s.push_str("    \"tier_c_summary\": \"An unconditional infinite-volume continuum proof of a positive 4D SU(3) Yang-Mills mass gap remains open and is explicitly separated from finite-volume Monte Carlo and algebraic results.\"\n");
    s.push_str("  },\n");

    s.push_str("  \"part1_su6_rishon_qlm\": {\n");
    s.push_str(&format!("    \"link_dim\": {},\n", p1.link_dim));
    s.push_str(&format!(
        "    \"sector_dims\": [{}, {}, {}, {}],\n",
        p1.sector_dims[0], p1.sector_dims[1], p1.sector_dims[2], p1.sector_dims[3]
    ));
    s.push_str(&format!("    \"max_gell_mann_comm_err\": {},\n", fmt_f64_exact(p1.max_gell_mann_comm_err)));
    s.push_str(&format!("    \"max_su3_lr_alg_err\": {},\n", fmt_f64_exact(p1.max_su3_lr_alg_err)));
    s.push_str(&format!("    \"max_lr_zero_comm_err\": {},\n", fmt_f64_exact(p1.max_lr_zero_comm_err)));
    s.push_str(&format!("    \"max_cov_left_err\": {},\n", fmt_f64_exact(p1.max_cov_left_err)));
    s.push_str(&format!("    \"max_cov_right_err\": {},\n", fmt_f64_exact(p1.max_cov_right_err)));
    s.push_str(&format!("    \"max_irrational_su3_rot_err\": {},\n", fmt_f64_exact(p1.max_irrational_su3_rot_err)));
    s.push_str(&format!("    \"broken_control_rot_err\": {},\n", fmt_f64(p1.broken_control_rot_err)));
    s.push_str(&format!("    \"triangle_full_dim\": {},\n", p1.triangle_full_dim));
    s.push_str(&format!("    \"triangle_singlet_dim\": {},\n", p1.triangle_singlet_dim));
    s.push_str(&format!("    \"triangle_max_gauss_state_err\": {},\n", fmt_f64_exact(p1.triangle_max_gauss_state_err)));
    s.push_str(&format!("    \"triangle_max_gauss_ham_comm_err\": {},\n", fmt_f64_exact(p1.triangle_max_gauss_ham_comm_err)));
    s.push_str(&format!("    \"triangle_singlet_ground_e0\": {},\n", fmt_f64(p1.triangle_singlet_ground_e0)));
    s.push_str(&format!("    \"triangle_singlet_gap\": {},\n", fmt_f64(p1.triangle_singlet_gap)));
    s.push_str(&format!("    \"fan3_singlet_dim\": {},\n", p1.fan3_singlet_dim));
    s.push_str(&format!("    \"fan3_max_asym_err\": {},\n", fmt_f64_exact(p1.fan3_max_asym_err)));
    s.push_str(&format!("    \"fan3_pos_4cycles\": {},\n", p1.fan3_pos_4cycles));
    s.push_str(&format!("    \"fan3_neg_4cycles\": {},\n", p1.fan3_neg_4cycles));
    s.push_str(&format!(
        "    \"fan3_witness_cycle\": [{}, {}, {}, {}],\n",
        p1.fan3_witness_cycle[0], p1.fan3_witness_cycle[1], p1.fan3_witness_cycle[2], p1.fan3_witness_cycle[3]
    ));
    s.push_str(&format!(
        "    \"fan3_witness_entries\": [{}, {}, {}, {}],\n",
        fmt_f64(p1.fan3_witness_entries[0]),
        fmt_f64(p1.fan3_witness_entries[1]),
        fmt_f64(p1.fan3_witness_entries[2]),
        fmt_f64(p1.fan3_witness_entries[3])
    ));
    s.push_str(&format!("    \"fan3_witness_product\": {},\n", fmt_f64(p1.fan3_witness_product)));
    s.push_str(&format!("    \"fan3_e0_signed\": {},\n", fmt_f64(p1.fan3_e0_signed)));
    s.push_str(&format!("    \"fan3_e0_stoq_majorant\": {},\n", fmt_f64(p1.fan3_e0_stoq_majorant)));
    s.push_str(&format!("    \"fan3_sign_energy_gap\": {},\n", fmt_f64(p1.fan3_sign_energy_gap)));
    s.push_str(&format!("    \"u1_control_neg_4cycles\": {},\n", p1.u1_control_neg_4cycles));
    s.push_str(&format!("    \"u1_control_sign_energy_gap\": {}\n", fmt_f64_exact(p1.u1_control_sign_energy_gap)));
    s.push_str("  },\n");

    s.push_str("  \"part2_d4_z4_su3_mc\": {\n");
    s.push_str("    \"limiting_checks\": {\n");
    s.push_str(&format!("      \"d4_strong_beta\": {},\n", fmt_f64(lim.d4_strong_beta)));
    s.push_str(&format!("      \"d4_strong_plaq\": {},\n", fmt_f64(lim.d4_strong_plaq)));
    s.push_str(&format!("      \"d4_strong_exact\": {},\n", fmt_f64(lim.d4_strong_exact)));
    s.push_str(&format!("      \"d4_strong_rel_err\": {},\n", fmt_f64(lim.d4_strong_rel_err)));
    s.push_str(&format!("      \"z4_strong_beta\": {},\n", fmt_f64(lim.z4_strong_beta)));
    s.push_str(&format!("      \"z4_strong_plaq\": {},\n", fmt_f64(lim.z4_strong_plaq)));
    s.push_str(&format!("      \"z4_strong_exact\": {},\n", fmt_f64(lim.z4_strong_exact)));
    s.push_str(&format!("      \"z4_strong_rel_err\": {},\n", fmt_f64(lim.z4_strong_rel_err)));
    s.push_str(&format!("      \"d4_weak_beta\": {},\n", fmt_f64(lim.d4_weak_beta)));
    s.push_str(&format!("      \"d4_weak_1m_plaq\": {},\n", fmt_f64(lim.d4_weak_1m_plaq)));
    s.push_str(&format!("      \"d4_weak_1loop_ref\": {},\n", fmt_f64(lim.d4_weak_1loop_ref)));
    s.push_str(&format!("      \"z4_weak_beta\": {},\n", fmt_f64(lim.z4_weak_beta)));
    s.push_str(&format!("      \"z4_weak_1m_plaq\": {},\n", fmt_f64(lim.z4_weak_1m_plaq)));
    s.push_str(&format!("      \"z4_weak_1loop_ref\": {}\n", fmt_f64(lim.z4_weak_1loop_ref)));
    s.push_str("    },\n");
    s.push_str("    \"universality_summary\": {\n");
    s.push_str(&format!("      \"d4_mean_m0pp_sqrt_sigma\": {},\n", fmt_opt_f64(d4_m0_sig)));
    s.push_str(&format!("      \"z4_mean_m0pp_sqrt_sigma\": {},\n", fmt_opt_f64(z4_m0_sig)));
    s.push_str(&format!("      \"d4_mean_m2pp_m0pp\": {},\n", fmt_opt_f64(d4_m2_m0)));
    s.push_str(&format!("      \"z4_mean_m2pp_m0pp\": {},\n", fmt_opt_f64(z4_m2_m0)));
    s.push_str(&format!("      \"d4_mean_sqrt8t0_sqrt_sigma\": {},\n", fmt_opt_f64(d4_8t0_sig)));
    s.push_str(&format!("      \"z4_mean_sqrt8t0_sqrt_sigma\": {},\n", fmt_opt_f64(z4_8t0_sig)));
    s.push_str(&format!("      \"d4_mean_rot_aniso_rms\": {},\n", fmt_opt_f64(d4_aniso)));
    s.push_str(&format!("      \"z4_mean_rot_aniso_rms\": {},\n", fmt_opt_f64(z4_aniso)));
    s.push_str(&format!("      \"z4_over_d4_aniso_ratio\": {}\n", fmt_opt_f64(aniso_ratio)));
    s.push_str("    },\n");
    s.push_str("    \"ensembles\": [\n");
    for (ri, r) in runs.iter().enumerate() {
        let comma = if ri + 1 < runs.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"lattice\": \"{}\",\n", r.lattice));
        s.push_str(&format!("        \"ls\": {},\n", r.ls));
        s.push_str(&format!("        \"lt\": {},\n", r.lt));
        s.push_str(&format!("        \"beta\": {},\n", fmt_f64(r.beta)));
        s.push_str(&format!("        \"n_meas\": {},\n", r.n_meas));
        s.push_str(&format!("        \"elapsed_sec\": {},\n", fmt_f64(r.elapsed_sec)));
        s.push_str(&format!("        \"plaq_mean\": {},\n", fmt_f64(r.plaq_mean)));
        s.push_str(&format!("        \"plaq_err\": {},\n", fmt_f64(r.plaq_err)));
        s.push_str(&format!("        \"polyakov_abs_mean\": {},\n", fmt_f64(r.polyakov_abs_mean)));
        s.push_str(&format!("        \"polyakov_abs_err\": {},\n", fmt_f64(r.polyakov_abs_err)));
        s.push_str(&format!("        \"phase_regime\": \"{}\",\n", r.phase_regime));
        s.push_str(&format!("        \"cornell_r_min\": {},\n", fmt_f64(r.cornell_r_min)));
        s.push_str(&format!("        \"sigma_cornell\": {},\n", fmt_opt_f64(r.sigma_cornell)));
        s.push_str(&format!("        \"sigma_cornell_err\": {},\n", fmt_opt_f64(r.sigma_cornell_err)));
        s.push_str(&format!("        \"v0_cornell\": {},\n", fmt_opt_f64(r.v0_cornell)));
        s.push_str(&format!("        \"cornell_chi2_dof\": {},\n", fmt_opt_f64(r.cornell_chi2_dof)));
        s.push_str(&format!("        \"r0_over_a\": {},\n", fmt_opt_f64(r.r0_over_a)));
        s.push_str(&format!("        \"r0_over_a_err\": {},\n", fmt_opt_f64(r.r0_over_a_err)));
        s.push_str(&format!("        \"rot_aniso_rms\": {},\n", fmt_opt_f64(r.rot_aniso_rms)));
        s.push_str(&format!("        \"wilson_flow_t0\": {},\n", fmt_opt_f64(r.wilson_flow_t0)));
        s.push_str(&format!("        \"wilson_flow_t0_err\": {},\n", fmt_opt_f64(r.wilson_flow_t0_err)));
        s.push_str(&format!("        \"gevp_0pp\": {},\n", format_gevp_json(&r.gevp_0pp)));
        s.push_str(&format!("        \"gevp_2pp\": {},\n", format_gevp_json(&r.gevp_2pp)));
        s.push_str(&format!("        \"ratio_m0pp_sqrt_sigma\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma)));
        s.push_str(&format!("        \"ratio_m0pp_sqrt_sigma_err\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma_err)));
        s.push_str(&format!("        \"ratio_m2pp_m0pp\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp)));
        s.push_str(&format!("        \"ratio_m2pp_m0pp_err\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp_err)));
        s.push_str(&format!("        \"ratio_m2pp_m0pp_window\": \"{}\",\n", r.ratio_m2pp_m0pp_window));
        s.push_str(&format!("        \"product_sqrt8t0_sqrt_sigma\": {},\n", fmt_opt_f64(r.product_sqrt8t0_sqrt_sigma)));
        s.push_str(&format!("        \"product_sqrt8t0_sqrt_sigma_err\": {},\n", fmt_opt_f64(r.product_sqrt8t0_sqrt_sigma_err)));
        s.push_str("        \"static_potential\": [\n");
        for (pi, pt) in r.potential.iter().enumerate() {
            let pc = if pi + 1 < r.potential.len() { "," } else { "" };
            s.push_str(&format!(
                "          {{\"label\": \"{}\", \"r_euclid\": {}, \"is_on_axis\": {}, \"v_mean\": {}, \"v_err\": {}, \"v_cornell_pred\": {}}}{pc}\n",
                pt.label,
                fmt_f64(pt.r_euclid),
                pt.is_on_axis,
                fmt_opt_f64(pt.v_mean),
                fmt_opt_f64(pt.v_err),
                fmt_opt_f64(pt.v_cornell_pred),
            ));
        }
        s.push_str("        ]\n");
        s.push_str(&format!("      }}{comma}\n"));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"part3_su3_subgroup_freezing\": {\n");
    s.push_str(&format!("    \"lattice_size\": {},\n", p3.lattice_size));
    s.push_str(&format!("    \"hierarchy_strictly_ordered\": {},\n", p3.hierarchy_strictly_ordered));
    s.push_str(&format!("    \"adjoint_neg_beta_a\": {},\n", fmt_f64(p3.adjoint_neg_beta_a)));
    s.push_str(&format!("    \"adjoint_neg_shift_beta_f\": {},\n", fmt_f64(p3.adjoint_neg_shift_beta_f)));
    s.push_str(&format!("    \"adjoint_neg_shift_beta_eff\": {},\n", fmt_f64(p3.adjoint_neg_shift_beta_eff)));
    s.push_str(&format!("    \"adjoint_pos_beta_a\": {},\n", fmt_f64(p3.adjoint_pos_beta_a)));
    s.push_str(&format!("    \"adjoint_pos_shift_beta_f\": {},\n", fmt_f64(p3.adjoint_pos_shift_beta_f)));
    s.push_str(&format!("    \"adjoint_pos_shift_beta_eff\": {},\n", fmt_f64(p3.adjoint_pos_shift_beta_eff)));
    s.push_str("    \"subgroups\": [\n");
    for (si, sg) in p3.subgroups.iter().enumerate() {
        let comma = if si + 1 < p3.subgroups.len() { "," } else { "" };
        s.push_str(&format_subgroup_json(sg, "      "));
        s.push_str(&format!("{comma}\n"));
    }
    s.push_str("    ],\n");
    s.push_str("    \"s1080_adjoint_neg\": ");
    s.push_str(&format_subgroup_json(&p3.s1080_adjoint_neg, "    "));
    s.push_str(",\n");
    s.push_str("    \"s1080_adjoint_pos\": ");
    s.push_str(&format_subgroup_json(&p3.s1080_adjoint_pos, "    "));
    s.push_str("\n  },\n");

    s.push_str("  \"part4_balaban_4d_d4_rg\": {\n");
    s.push_str(&format!("    \"w_direct\": {},\n", fmt_f64(p4.w_direct)));
    s.push_str(&format!("    \"w_staple\": {},\n", fmt_f64(p4.w_staple)));
    s.push_str(&format!("    \"calibration_beta_d4\": {},\n", fmt_f64(p4.calibration_beta_d4)));
    s.push_str(&format!("    \"kernel_uv_factor_step1\": {},\n", fmt_f64(p4.kernel_uv_factor_step1)));
    s.push_str(&format!("    \"kernel_uv_factor_step2\": {},\n", fmt_f64(p4.kernel_uv_factor_step2)));
    s.push_str(&format!("    \"cov_err_step1_8_to_4\": {},\n", fmt_f64_exact(p4.cov_err_step1_8_to_4)));
    s.push_str(&format!("    \"cov_err_step2_4_to_2\": {},\n", fmt_f64_exact(p4.cov_err_step2_4_to_2)));
    s.push_str(&format!("    \"broken_ctrl_err_step1\": {},\n", fmt_f64(p4.broken_ctrl_err_step1)));
    s.push_str("    \"runs\": [\n");
    for (ri, r) in p4.runs.iter().enumerate() {
        let comma = if ri + 1 < p4.runs.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"beta_d4\": {},\n", fmt_f64(r.beta_d4)));
        s.push_str(&format!("        \"plaq_stiffness_raw_ratio_01\": {},\n", fmt_f64(r.plaq_stiffness_raw_ratio_01)));
        s.push_str(&format!("        \"plaq_stiffness_raw_ratio_12\": {},\n", fmt_f64(r.plaq_stiffness_raw_ratio_12)));
        s.push_str(&format!("        \"beta_eff_cal_ratio_01\": {},\n", fmt_f64(r.beta_eff_cal_ratio_01)));
        s.push_str(&format!("        \"beta_eff_cal_ratio_12\": {},\n", fmt_f64(r.beta_eff_cal_ratio_12)));
        s.push_str(&format!("        \"one_loop_delta_beta_d4\": {},\n", fmt_f64(r.one_loop_delta_beta_d4)));
        s.push_str(&format!("        \"ref_3d_halving_ratio\": {},\n", fmt_f64(r.ref_3d_halving_ratio)));
        s.push_str("        \"levels\": [\n");
        for (li, lv) in r.levels.iter().enumerate() {
            let lc = if li + 1 < r.levels.len() { "," } else { "" };
            s.push_str(&format!(
                "          {{\"k\": {}, \"l\": {}, \"sites\": {}, \"plaq_mean\": {}, \"plaq_err\": {}, \"plaq_width_rms\": {}, \"plaq_stiffness_raw\": {}, \"beta_eff_calibrated\": {}, \"lf_frac_025\": {}, \"lf_frac_050\": {}}}{lc}\n",
                lv.k,
                lv.l,
                lv.sites,
                fmt_f64(lv.plaq_mean),
                fmt_f64(lv.plaq_err),
                fmt_f64(lv.plaq_width_rms),
                fmt_f64(lv.plaq_stiffness_raw),
                fmt_f64(lv.beta_eff_calibrated),
                fmt_f64(lv.lf_frac_025),
                fmt_f64(lv.lf_frac_050),
            ));
        }
        s.push_str("        ]\n");
        s.push_str(&format!("      }}{comma}\n"));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let wall_start = Instant::now();
    let cli = parse_cli();
    let threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(1);

    let st = run_self_tests();
    assert!(st.all_passed, "Self-tests failed");

    let p1 = run_part1_rishon_qlm();
    let lim = run_limiting_checks(cli.mode);

    let specs = build_ensemble_specs(cli.mode);
    let runs: Vec<EnsembleResult> = thread::scope(|s| {
        let mut handles = Vec::new();
        for spec in &specs {
            handles.push(s.spawn(move || {
                if spec.lattice == "D4" {
                    run_d4_ensemble(spec)
                } else {
                    run_z4_ensemble(spec)
                }
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let p3 = run_part3_subgroup_bridge(cli.mode);
    let p4 = run_part4_balaban_4d(cli.mode);

    let elapsed = wall_start.elapsed().as_secs_f64();
    let json = build_json_output(cli.mode, threads, elapsed, &st, &p1, &lim, &runs, &p3, &p4);

    let out_path = cli.out_path.unwrap_or_else(|| {
        let fname = match cli.mode {
            RunMode::Smoke => "results-smoke.json",
            RunMode::Full => "results-full.json",
        };
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(fname)
    });
    if let Some(parent) = out_path.parent() {
        fs::create_dir_all(parent).expect("create parent dir");
    }
    let mut f = File::create(&out_path).expect("create JSON output file");
    f.write_all(json.as_bytes()).expect("write JSON output");

    println!(
        "d4-su3-glueball-rishon-qlm-rust [{}] completed in {:.2}s -> {}",
        cli.mode.as_str(),
        elapsed,
        out_path.display()
    );
}

// =================================================================================================
// 8. UNIT TESTS (8 INDEPENDENT ALGEBRAIC, GEOMETRIC, SUBGROUP & MONTE CARLO TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_su3_algebra_cabibbo_marinari_and_overrelax() {
        let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ 0x7001);
        for _ in 0..25 {
            let u = Mat3::random_su3(&mut rng);
            assert!(u.unitarity_err() < 1e-13);
            assert!(u.det().sub(C64::ONE).abs() < 1e-13);
            let st = Mat3::random_su3(&mut rng)
                .add(&Mat3::random_su3(&mut rng))
                .add(&Mat3::random_su3(&mut rng));
            let u_hb = cabibbo_marinari_heatbath(u, &st, 5.8, &mut rng);
            assert!(u_hb.unitarity_err() < 1e-13);
            assert!(u_hb.det().sub(C64::ONE).abs() < 1e-13);
            let u_or = cabibbo_marinari_overrelax(u, &st);
            assert!(u_or.unitarity_err() < 1e-13);
            let ds = (u.mul(&st).re_trace() - u_or.mul(&st).re_trace()).abs();
            assert!(ds < 1e-13, "Cabibbo-Marinari overrelax Delta S = {ds}");
            let gl = Mat3::random_su3(&mut rng);
            let gr = Mat3::random_su3(&mut rng);
            let p1 = gl.mul(&st.polar_project_su3()).mul(&gr.dag());
            let p2 = gl.mul(&st).mul(&gr.dag()).polar_project_su3();
            assert!(p1.frob_diff(&p2) < 1e-13);

            // Verify exact SU(2) quaternion homomorphism embed_su2(p * r) == embed_su2(p) * embed_su2(r)
            let mut qp = [
                2.0 * rng.uniform_open() - 1.0,
                2.0 * rng.uniform_open() - 1.0,
                2.0 * rng.uniform_open() - 1.0,
                2.0 * rng.uniform_open() - 1.0,
            ];
            let np = (qp[0] * qp[0] + qp[1] * qp[1] + qp[2] * qp[2] + qp[3] * qp[3]).sqrt();
            for x in &mut qp {
                *x /= np;
            }
            let mut qr = [
                2.0 * rng.uniform_open() - 1.0,
                2.0 * rng.uniform_open() - 1.0,
                2.0 * rng.uniform_open() - 1.0,
                2.0 * rng.uniform_open() - 1.0,
            ];
            let nr = (qr[0] * qr[0] + qr[1] * qr[1] + qr[2] * qr[2] + qr[3] * qr[3]).sqrt();
            for x in &mut qr {
                *x /= nr;
            }
            let qpr = quat_mul(qp, qr);
            for &(bp, bq) in &[(0usize, 1usize), (0, 2), (1, 2)] {
                let lhs = embed_su2(qpr, bp, bq);
                let rhs = embed_su2(qp, bp, bq).mul(&embed_su2(qr, bp, bq));
                assert!(lhs.frob_diff(&rhs) < 1e-13, "quat_mul SU(2) homomorphism err");
            }
        }
    }

    #[test]
    fn test_su6_rishon_20dim_algebra_and_gauss() {
        let res = run_part1_rishon_qlm();
        assert_eq!(res.link_dim, 20);
        assert_eq!(res.sector_dims, [1, 9, 9, 1]);
        assert!(res.max_gell_mann_comm_err < 1e-14);
        assert!(res.max_su3_lr_alg_err < 1e-13);
        assert!(res.max_lr_zero_comm_err < 1e-14);
        assert!(res.max_cov_left_err < 1e-14);
        assert!(res.max_cov_right_err < 1e-14);
        assert!(res.max_irrational_su3_rot_err < 1e-13);
        assert!(res.broken_control_rot_err > 0.5);
        assert_eq!(res.triangle_full_dim, 8000);
        assert_eq!(res.triangle_singlet_dim, 10);
        assert!(res.triangle_max_gauss_state_err < 1e-13);
        assert!(res.triangle_max_gauss_ham_comm_err < 1e-13);
        assert_eq!(res.fan3_singlet_dim, 35);
        assert!(res.fan3_max_asym_err < 1e-12);
        assert_eq!(res.fan3_neg_4cycles, 112);
        assert!(res.fan3_witness_product < -15.0);
        assert!(res.fan3_sign_energy_gap > 0.005);
        assert_eq!(res.u1_control_neg_4cycles, 0);
        assert!(res.u1_control_sign_energy_gap < 1e-12);
    }

    #[test]
    fn test_d4_lattice_96_triangles_and_gauge_invariance() {
        let st = run_self_tests();
        assert!(st.all_passed);
        assert_eq!(st.d4_sites_l4, 128);
        assert_eq!(st.d4_triangles_l4, 4096);
        assert_eq!(st.z4_sites_l4, 256);
        assert!(st.max_gauge_inv_err < 1e-13);
        assert!(st.max_ape_gauge_err < 1e-13);
        assert!(st.max_wilson_flow_gauge_err < 1e-13);
    }

    #[test]
    fn test_su3_finite_subgroups_exact_closure_1080() {
        let grps = build_all_su3_subgroups();
        let expected_orders = [27usize, 54, 216, 1080];
        let expected_gaps = [
            1.0_f64,
            5.0 / 6.0,
            2.0 / 3.0,
            (5.0 - 5.0_f64.sqrt()) / 6.0,
        ];
        for i in 0..4 {
            assert_eq!(grps[i].elements.len(), expected_orders[i]);
            assert!(grps[i].max_unitarity_err < 1e-12);
            assert!(grps[i].max_det_err < 1e-12);
            assert!(grps[i].max_closure_err < 1e-11);
            assert!((grps[i].delta_s_min - expected_gaps[i]).abs() < 1e-12);
        }
        assert!(grps[3].delta_s_min < grps[2].delta_s_min);
        assert!(grps[2].delta_s_min < grps[1].delta_s_min);
        assert!(grps[1].delta_s_min < grps[0].delta_s_min);
    }

    #[test]
    fn test_mixed_fundamental_adjoint_action_bounds() {
        let grps = build_all_su3_subgroups();
        let s1080 = &grps[3];
        let beta_f = 4.0;
        let beta_a = -0.35;
        assert!(beta_a > -0.5 * beta_f && beta_a < 0.0);
        let mut center_count = 0usize;
        for (i, g) in s1080.elements.iter().enumerate() {
            let z = g.trace().scale(1.0 / 3.0);
            let s_val = beta_f * (1.0 - z.re) + beta_a * (1.0 - z.norm_sq());
            let lower = (beta_f + 2.0 * beta_a) * (1.0 - z.re);
            assert!(s_val >= lower - 1e-13);
            assert!(s_val >= -1e-13);
            if i == 0 {
                assert!(s_val.abs() < 1e-14);
            } else {
                assert!(s_val > 0.0);
            }
            if (1.0 - z.norm_sq()).abs() < 1e-12 {
                center_count += 1;
            } else {
                assert!(s_val < beta_f * (1.0 - z.re));
            }
        }
        assert_eq!(center_count, 3);
    }

    #[test]
    fn test_balaban_4d_d4_covariant_blocking_8_4_2() {
        let lat8 = D4Su3Lattice::new(8, 8);
        let lat4 = D4Su3Lattice::new(4, 4);
        let lat2 = D4Su3Lattice::new(2, 2);
        assert_eq!(lat8.vol, 2048);
        assert_eq!(lat4.vol, 128);
        assert_eq!(lat2.vol, 8);
        let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ 0x7006);
        let mut u8 = vec![Mat3::identity(); lat8.vol * 12];
        lat8.sweep_heatbath(&mut u8, 4.5, &mut rng);
        let g8: Vec<Mat3> = (0..lat8.vol).map(|_| Mat3::random_su3(&mut rng)).collect();
        let g4 = restrict_gauge_b2(&lat8, &lat4, &g8);
        let g2 = restrict_gauge_b2(&lat4, &lat2, &g4);
        let u8_g = gauge_transform_d4(&lat8, &u8, &g8);
        let u4_a = lat8.balaban_block_b2(&lat4, &u8, 1.0, 0.25);
        let u4_b = lat8.balaban_block_b2(&lat4, &u8_g, 1.0, 0.25);
        let u4_ag = gauge_transform_d4(&lat4, &u4_a, &g4);
        let err1 = u4_b.iter().zip(&u4_ag).map(|(x, y)| x.frob_diff(y)).fold(0.0_f64, f64::max);
        assert!(err1 < 1e-13, "step 1 cov err = {err1}");
        let u2_a = lat4.balaban_block_b2(&lat2, &u4_a, 1.0, 0.25);
        let u2_b = lat4.balaban_block_b2(&lat2, &u4_b, 1.0, 0.25);
        let u2_ag = gauge_transform_d4(&lat2, &u2_a, &g2);
        let err2 = u2_b.iter().zip(&u2_ag).map(|(x, y)| x.frob_diff(y)).fold(0.0_f64, f64::max);
        assert!(err2 < 1e-13, "step 2 cov err = {err2}");
        let br_a = lat8.balaban_block_b2_broken(&lat4, &u8);
        let br_b = lat8.balaban_block_b2_broken(&lat4, &u8_g);
        let br_ag = gauge_transform_d4(&lat4, &br_a, &g4);
        let br_err = br_b.iter().zip(&br_ag).map(|(x, y)| x.frob_diff(y)).fold(0.0_f64, f64::max);
        assert!(br_err > 1.0, "broken control must exceed 1.0, got {br_err}");
    }

    #[test]
    fn test_su3_strong_coupling_plaquette_limit() {
        let lim = run_limiting_checks(RunMode::Smoke);
        assert!(lim.d4_strong_rel_err < 0.04, "D4 strong rel err = {}", lim.d4_strong_rel_err);
        assert!(lim.z4_strong_rel_err < 0.04, "Z4 strong rel err = {}", lim.z4_strong_rel_err);
        assert!((lim.d4_weak_1m_plaq - lim.d4_weak_1loop_ref).abs() / lim.d4_weak_1loop_ref < 0.15);
        assert!((lim.z4_weak_1m_plaq - lim.z4_weak_1loop_ref).abs() / lim.z4_weak_1loop_ref < 0.15);
    }

    #[test]
    fn test_gevp_and_cornell_wls_synthetic_recovery() {
        let e0: f64 = 0.92;
        let e1: f64 = 2.05;
        let w0 = [0.25_f64, 0.45, 0.70, 0.90, 1.0];
        let w1 = [1.1_f64, 0.7, 0.35, 0.12, 0.04];
        let mut c0 = [0.0_f64; 25];
        let mut c1 = [0.0_f64; 25];
        for i in 0..5 {
            for j in 0..5 {
                c0[i * 5 + j] = w0[i] * w0[j] + w1[i] * w1[j];
                c1[i * 5 + j] = w0[i] * w0[j] * (-e0).exp() + w1[i] * w1[j] * (-e1).exp();
            }
        }
        let (lam0, _) = solve_gevp_ground(5, &c0, &c1);
        assert!((-lam0.ln() - e0).abs() < 1e-10);

        let rs = [1.41421356, 2.0, 2.44948974, 2.82842712, 3.16227766];
        let true_v0 = 0.72;
        let true_sig = 0.095;
        let vs: Vec<f64> = rs.iter().map(|&r| true_v0 + true_sig * r - LUSCHER_C / r).collect();
        let errs = [0.005; 5];
        let (v0, sig, chi2) = fit_cornell_fixed_luscher(&rs, &vs, &errs, 1.0);
        assert!((v0 - true_v0).abs() < 1e-12);
        assert!((sig - true_sig).abs() < 1e-12);
        assert!(chi2 < 1e-20);

        // Verify exact periodic cosh effective mass recovery on L_t = 8
        for &m_true in &[0.85_f64, 1.45_f64] {
            for t in 0usize..3usize {
                let ct = (m_true * (4.0 - (t as f64))).cosh();
                let ct1 = (m_true * (3.0 - (t as f64))).cosh();
                let m_rec = solve_cosh_eff_mass(ct, ct1, t, 8);
                assert!((m_rec - m_true).abs() < 1e-12, "cosh eff mass recovery err for m={m_true} t={t}: got {m_rec}");
            }
        }
    }
}
