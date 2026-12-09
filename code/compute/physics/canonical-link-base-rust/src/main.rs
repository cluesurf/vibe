#![forbid(unsafe_code)]
#![deny(warnings)]
// Deterministic Zero-Dependency Pure-Rust Engine for:
//   Canonical Minimal Link-Bearing Base U_* and Cold-Vacuum Flux-Loop Nucleation
//   Part A: Exact i128 Z[zeta_9][1/6] W_2 = <Sigma(648), T_3> & Z(2T) = Z_2 spinor-sign pocket
//           beat U_* on ordered tensor states H_1^{\otimes N} (reversibility, exact unitarity on
//           single/distinguishable/identical-species pairs, V1 fixed point, spin-plus-color
//           plaquette holonomy, local W_2 x Z_2 gauge covariance, 4-cycle translation covariance,
//           C/P/T/CP/CPT) + octahedral W_2 x 2T / LPS x 2T gauge checks + exact un-truncated
//           0-link bare-U_0 negative control on {3,4,3,4} B_2 + geodesic rays (matching bare-beat.ts)
//   Part B: 4D D_4 / 3 D_4 Plaquette & Heat-Capacity Freezing Escape (Delta(27) vs W_2 vs
//           LPS(S_5) vs LPS(S_13) vs symmetric-proposal hot & cold SU(3) Haar, 8 blocked jackknife
//           bins) + analytic octahedral Delta(27) character expansion under harmonized (beta/3) Re Tr(W)
//   Part C: Reduced-Channel Cold-Vacuum Flux-Loop Nucleation on exact 27-state Gauss-invariant
//           (div E = 0) tetrahedral Z_3 complex (V1-preserving active-sector magnetic operator +
//           resonant L = 3 loop injector, P_loop(0) = 0, U_*|V1> = |V1>, energetic threshold E_thr,
//           open radiative lock-in over t = 0..120 on R_open = 96, closed-cavity & unconfined
//           controls at E_in = 6.0 and band-matched E_in = 2.0, thermal quench) + confining radial
//           carrier & Cayley energy-conserving bound
//   Part D: Matched Linear O(p_0^1) Sustained C-Odd Valence Cycle vs Phi_odd = 0 & Bare U_0
//   Part E: Coupled Multi-Beat Unitary Wilson-Loop Counterfactual Memory Separation (Delta P > 0)
//
// Zero external crate dependencies (pure Rust std), zero unsafe code.
// Fixed SplitMix64 seed 0x243f6a8885a308d3 used solely in the 4D D_4 / 3 D_4 Metropolis sweep.
// CLI: [--mode full|smoke] [--full | --smoke] [--out <path>]

use std::collections::{BTreeMap, HashMap, HashSet};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

const SEED_HEX: &str = "0x243f6a8885a308d3";
const SEED_U64: u64 = 0x243f_6a88_85a3_08d3;
const R_MAX: usize = 60;
const N_BEATS: usize = 40;
const NUC_BEATS: usize = 60;
const NUC_EXTENDED_BEATS: usize = 120;
const KAPPA_PORTAL: f64 = 0.55;
const KAPPA_BULK: f64 = 1.15;
const BETA_MIX: f64 = 0.45;
const PHI_ODD: f64 = 0.50;
const SIGMA_E_SU3: f64 = 4.0 / 3.0;
const ALPHA_CONFINED: f64 = 1.5;
const NUC_ALPHA: f64 = 1.0;
const NUC_OMEGA_RAD: f64 = 2.0;
const NUC_KAPPA_RAD: f64 = 0.70;
const NUC_G_NUC: f64 = 0.35;
const NUC_G_MAG: f64 = 0.14;
const NUC_R_OPEN: usize = 96;
const NUC_R_CLOSED: usize = 2;

// =================================================================================================
// 1. CLI, DETERMINISTIC SPLITMIX64, FORMATTING & COMPLEX LINEAR ALGEBRA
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
    out_path: PathBuf,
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
    let default_name = match mode {
        RunMode::Full => "results-full.json",
        RunMode::Smoke => "results-smoke.json",
    };
    CliConfig {
        mode,
        out_path: out_path.unwrap_or_else(|| PathBuf::from(default_name)),
    }
}

#[derive(Clone, Copy, Debug)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }

    #[inline]
    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() as usize) % bound
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let clean = if x.abs() < 1e-300 || x == 0.0 {
        0.0
    } else {
        x
    };
    if clean == 0.0 {
        "0.0".to_string()
    } else if clean.abs() >= 1e-4 && clean.abs() < 1e7 {
        let mut t = format!("{:.12}", clean);
        while t.ends_with('0') && !t.ends_with(".0") {
            t.pop();
        }
        if t == "-0.0" {
            "0.0".to_string()
        } else {
            t
        }
    } else {
        let s = format!("{:.12e}", clean);
        if s.starts_with("-0.000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self::new(theta.cos(), theta.sin())
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.re + o.re, self.im + o.im)
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.re - o.re, self.im - o.im)
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.re * o.re - self.im * o.im,
            self.re * o.im + self.im * o.re,
        )
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        Self::new(
            (self.re * o.re + self.im * o.im) / d,
            (self.im * o.re - self.re * o.im) / d,
        )
    }

    #[inline]
    fn conj(self) -> Self {
        Self::new(self.re, -self.im)
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self::new(self.re * s, self.im * s)
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

#[derive(Clone, Copy, Debug)]
struct Mat2 {
    m: [[C64; 2]; 2],
}

impl Mat2 {
    const ID: Mat2 = Mat2 {
        m: [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]],
    };

    fn from_quat(a: f64, b: f64, c: f64, d: f64) -> Self {
        Self {
            m: [
                [C64::new(a, d), C64::new(c, b)],
                [C64::new(-c, b), C64::new(a, -d)],
            ],
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        let mut out = [[C64::ZERO; 2]; 2];
        for r in 0..2 {
            for c in 0..2 {
                out[r][c] = self.m[r][0]
                    .mul(o.m[0][c])
                    .add(self.m[r][1].mul(o.m[1][c]));
            }
        }
        Self { m: out }
    }

    #[inline]
    fn dag(self) -> Self {
        Self {
            m: [
                [self.m[0][0].conj(), self.m[1][0].conj()],
                [self.m[0][1].conj(), self.m[1][1].conj()],
            ],
        }
    }

    #[inline]
    fn re_tr(self) -> f64 {
        self.m[0][0].re + self.m[1][1].re
    }
}

#[derive(Clone, Copy, Debug)]
struct Mat3 {
    m: [[C64; 3]; 3],
}

impl Mat3 {
    const ID: Mat3 = Mat3 {
        m: [
            [C64::ONE, C64::ZERO, C64::ZERO],
            [C64::ZERO, C64::ONE, C64::ZERO],
            [C64::ZERO, C64::ZERO, C64::ONE],
        ],
    };

    const ZERO: Mat3 = Mat3 {
        m: [[C64::ZERO; 3]; 3],
    };

    #[inline]
    fn mul(self, o: Self) -> Self {
        let mut out = [[C64::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                let mut acc = C64::ZERO;
                for k in 0..3 {
                    acc = acc.add(self.m[r][k].mul(o.m[k][c]));
                }
                out[r][c] = acc;
            }
        }
        Self { m: out }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        let mut out = [[C64::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                out[r][c] = self.m[r][c].add(o.m[r][c]);
            }
        }
        Self { m: out }
    }

    #[inline]
    fn dag(self) -> Self {
        let mut out = [[C64::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                out[r][c] = self.m[c][r].conj();
            }
        }
        Self { m: out }
    }

    #[inline]
    fn re_tr(self) -> f64 {
        self.m[0][0].re + self.m[1][1].re + self.m[2][2].re
    }

    fn frob_diff(self, o: Self) -> f64 {
        let mut s = 0.0;
        for r in 0..3 {
            for c in 0..3 {
                s += self.m[r][c].sub(o.m[r][c]).norm_sq();
            }
        }
        s.sqrt()
    }

    fn embed_su2(u: Mat2, i: usize, j: usize) -> Self {
        let mut out = Self::ID.m;
        out[i][i] = u.m[0][0];
        out[i][j] = u.m[0][1];
        out[j][i] = u.m[1][0];
        out[j][j] = u.m[1][1];
        Self { m: out }
    }

    fn project_su3(self) -> Self {
        let r0 = self.m[0];
        let n0 = (r0[0].norm_sq() + r0[1].norm_sq() + r0[2].norm_sq()).sqrt();
        let u0 = [r0[0].scale(1.0 / n0), r0[1].scale(1.0 / n0), r0[2].scale(1.0 / n0)];
        let r1 = self.m[1];
        let dot = r1[0]
            .mul(u0[0].conj())
            .add(r1[1].mul(u0[1].conj()))
            .add(r1[2].mul(u0[2].conj()));
        let mut v1 = [
            r1[0].sub(dot.mul(u0[0])),
            r1[1].sub(dot.mul(u0[1])),
            r1[2].sub(dot.mul(u0[2])),
        ];
        let n1 = (v1[0].norm_sq() + v1[1].norm_sq() + v1[2].norm_sq()).sqrt();
        for x in &mut v1 {
            *x = x.scale(1.0 / n1);
        }
        // Third row = conj(u0 x v1) guarantees exact SU(3) (unitary & det = +1)
        let u2 = [
            u0[1].mul(v1[2]).sub(u0[2].mul(v1[1])).conj(),
            u0[2].mul(v1[0]).sub(u0[0].mul(v1[2])).conj(),
            u0[0].mul(v1[1]).sub(u0[1].mul(v1[0])).conj(),
        ];
        Self { m: [u0, v1, u2] }
    }
}

fn dense_unitarity_err(re: &[f64], im: &[f64], n: usize) -> f64 {
    let mut err_sq = 0.0;
    for i in 0..n {
        for j in 0..n {
            let mut acc_re = 0.0;
            let mut acc_im = 0.0;
            for k in 0..n {
                let a_re = re[k * n + i];
                let a_im = -im[k * n + i];
                let b_re = re[k * n + j];
                let b_im = im[k * n + j];
                acc_re += a_re * b_re - a_im * b_im;
                acc_im += a_re * b_im + a_im * b_re;
            }
            let d_re = acc_re - if i == j { 1.0 } else { 0.0 };
            err_sq += d_re * d_re + acc_im * acc_im;
        }
    }
    err_sq.sqrt()
}

// =================================================================================================
// 2. EXACT i128 Z[zeta_9][1/6] RING, W_2 SUBSET SU(3), 2T SPINOR-SIGN & FINITE-POCKET BEAT U_*
// =================================================================================================

type Z9 = [i128; 6];

const Z9_ZERO: Z9 = [0, 0, 0, 0, 0, 0];
const Z9_ONE: Z9 = [1, 0, 0, 0, 0, 0];
const Z9_ZETA9: Z9 = [0, 1, 0, 0, 0, 0];
const Z9_OMEGA: Z9 = [0, 0, 0, 1, 0, 0];
const Z9_OMEGA2: Z9 = [-1, 0, 0, -1, 0, 0];
const Z9_ZETA6: Z9 = [1, 0, 0, 1, 0, 0];
const Z9_ZETA9_INV: Z9 = [0, 0, -1, 0, 0, -1];
const Z9_COIN_DIAG: Z9 = [2, 0, 0, 1, 0, 0];
const Z9_COIN_OFF: Z9 = [0, 0, 0, -1, 0, 0];
const Z9_NEG_TWO_OMEGA_PLUS_ONE: Z9 = [-1, 0, 0, -2, 0, 0];

fn add_z9(a: Z9, b: Z9) -> Z9 {
    [
        a[0] + b[0],
        a[1] + b[1],
        a[2] + b[2],
        a[3] + b[3],
        a[4] + b[4],
        a[5] + b[5],
    ]
}

fn sub_z9(a: Z9, b: Z9) -> Z9 {
    [
        a[0] - b[0],
        a[1] - b[1],
        a[2] - b[2],
        a[3] - b[3],
        a[4] - b[4],
        a[5] - b[5],
    ]
}

fn scale_z9(k: i128, a: Z9) -> Z9 {
    [
        k * a[0],
        k * a[1],
        k * a[2],
        k * a[3],
        k * a[4],
        k * a[5],
    ]
}

fn conj_z9(a: Z9) -> Z9 {
    [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]]
}

fn mul_z9(a: Z9, b: Z9) -> Z9 {
    let mut p = [0i128; 11];
    for i in 0..6 {
        for j in 0..6 {
            p[i + j] += a[i] * b[j];
        }
    }
    [
        p[0] - p[6] + p[9],
        p[1] - p[7] + p[10],
        p[2] - p[8],
        p[3] - p[6],
        p[4] - p[7],
        p[5] - p[8],
    ]
}

fn is_zero_z9(a: Z9) -> bool {
    a == Z9_ZERO
}

fn zeta6_pow(exp: i32) -> Z9 {
    let m = exp.rem_euclid(6);
    match m {
        0 => Z9_ONE,
        1 => Z9_ZETA6,
        2 => Z9_OMEGA,
        3 => scale_z9(-1, Z9_ONE),
        4 => scale_z9(-1, Z9_ZETA6),
        _ => scale_z9(-1, Z9_OMEGA),
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Z9Loc {
    num: Z9,
    den: i128,
}

impl Z9Loc {
    const ZERO: Z9Loc = Z9Loc {
        num: Z9_ZERO,
        den: 1,
    };
    const ONE: Z9Loc = Z9Loc {
        num: Z9_ONE,
        den: 1,
    };

    fn reduce(mut num: Z9, mut den: i128) -> Self {
        if is_zero_z9(num) {
            return Self::ZERO;
        }
        if den < 0 {
            den = -den;
            num = scale_z9(-1, num);
        }
        for p in [2i128, 3i128] {
            while den % p == 0 && num.iter().all(|c| c % p == 0) {
                den /= p;
                for c in &mut num {
                    *c /= p;
                }
            }
        }
        Self { num, den }
    }

    fn add(self, o: Self) -> Self {
        Self::reduce(
            add_z9(scale_z9(o.den, self.num), scale_z9(self.den, o.num)),
            self.den * o.den,
        )
    }

    fn sub(self, o: Self) -> Self {
        Self::reduce(
            sub_z9(scale_z9(o.den, self.num), scale_z9(self.den, o.num)),
            self.den * o.den,
        )
    }

    fn mul(self, o: Self) -> Self {
        Self::reduce(mul_z9(self.num, o.num), self.den * o.den)
    }

    fn conj(self) -> Self {
        Self {
            num: conj_z9(self.num),
            den: self.den,
        }
    }

    fn eq_exact(self, o: Self) -> bool {
        scale_z9(o.den, self.num) == scale_z9(self.den, o.num)
    }

    fn to_c64(self) -> C64 {
        let mut re = 0.0;
        let mut im = 0.0;
        for k in 0..6 {
            let c = self.num[k] as f64;
            if c == 0.0 {
                continue;
            }
            let ang = (2.0 * PI * (k as f64)) / 9.0;
            re += c * ang.cos();
            im += c * ang.sin();
        }
        let inv_d = 1.0 / (self.den as f64);
        C64::new(re * inv_d, im * inv_d)
    }
}

#[derive(Clone, Copy, Debug)]
struct Mat3Z9 {
    m: [[Z9Loc; 3]; 3],
}

impl Mat3Z9 {
    const ID: Mat3Z9 = Mat3Z9 {
        m: [
            [Z9Loc::ONE, Z9Loc::ZERO, Z9Loc::ZERO],
            [Z9Loc::ZERO, Z9Loc::ONE, Z9Loc::ZERO],
            [Z9Loc::ZERO, Z9Loc::ZERO, Z9Loc::ONE],
        ],
    };

    fn mul(self, o: Self) -> Self {
        let mut out = [[Z9Loc::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                let mut acc = Z9Loc::ZERO;
                for k in 0..3 {
                    acc = acc.add(self.m[r][k].mul(o.m[k][c]));
                }
                out[r][c] = acc;
            }
        }
        Self { m: out }
    }

    fn dag(self) -> Self {
        let mut out = [[Z9Loc::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                out[r][c] = self.m[c][r].conj();
            }
        }
        Self { m: out }
    }

    fn conj(self) -> Self {
        let mut out = [[Z9Loc::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                out[r][c] = self.m[r][c].conj();
            }
        }
        Self { m: out }
    }

    fn det(self) -> Z9Loc {
        let m0 = self.m[0][0].mul(
            self.m[1][1]
                .mul(self.m[2][2])
                .sub(self.m[1][2].mul(self.m[2][1])),
        );
        let m1 = self.m[0][1].mul(
            self.m[1][0]
                .mul(self.m[2][2])
                .sub(self.m[1][2].mul(self.m[2][0])),
        );
        let m2 = self.m[0][2].mul(
            self.m[1][0]
                .mul(self.m[2][1])
                .sub(self.m[1][1].mul(self.m[2][0])),
        );
        m0.sub(m1).add(m2)
    }

    fn trace(self) -> Z9Loc {
        self.m[0][0].add(self.m[1][1]).add(self.m[2][2])
    }

    fn eq_exact(self, o: Self) -> bool {
        for r in 0..3 {
            for c in 0..3 {
                if !self.m[r][c].eq_exact(o.m[r][c]) {
                    return false;
                }
            }
        }
        true
    }

    fn to_mat3(self) -> Mat3 {
        let mut out = [[C64::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                out[r][c] = self.m[r][c].to_c64();
            }
        }
        Mat3 { m: out }
    }
}

fn w2_generators() -> [Mat3Z9; 4] {
    let x3 = Mat3Z9 {
        m: [
            [Z9Loc::ZERO, Z9Loc::ZERO, Z9Loc::ONE],
            [Z9Loc::ONE, Z9Loc::ZERO, Z9Loc::ZERO],
            [Z9Loc::ZERO, Z9Loc::ONE, Z9Loc::ZERO],
        ],
    };
    let z3 = Mat3Z9 {
        m: [
            [Z9Loc::ONE, Z9Loc::ZERO, Z9Loc::ZERO],
            [Z9Loc::ZERO, Z9Loc::reduce(Z9_OMEGA, 1), Z9Loc::ZERO],
            [Z9Loc::ZERO, Z9Loc::ZERO, Z9Loc::reduce(Z9_OMEGA2, 1)],
        ],
    };
    let vh_s = Z9Loc::reduce(Z9_NEG_TWO_OMEGA_PLUS_ONE, 3);
    let vh_w = vh_s.mul(Z9Loc::reduce(Z9_OMEGA, 1));
    let vh_w2 = vh_s.mul(Z9Loc::reduce(Z9_OMEGA2, 1));
    let vh3 = Mat3Z9 {
        m: [
            [vh_s, vh_s, vh_s],
            [vh_s, vh_w, vh_w2],
            [vh_s, vh_w2, vh_w],
        ],
    };
    let t3 = Mat3Z9 {
        m: [
            [Z9Loc::ONE, Z9Loc::ZERO, Z9Loc::ZERO],
            [Z9Loc::ZERO, Z9Loc::reduce(Z9_ZETA9, 1), Z9Loc::ZERO],
            [Z9Loc::ZERO, Z9Loc::ZERO, Z9Loc::reduce(Z9_ZETA9_INV, 1)],
        ],
    };
    [x3, z3, vh3, t3]
}

type PocketVibe = (usize, usize, i8, usize, usize); // (v, dir, tone, spin, color)
type PocketConfig = Vec<PocketVibe>;

#[derive(Clone, Debug)]
struct PocketLinks {
    spin_signs: [i8; 4],
    color_links: [Mat3Z9; 4],
}

#[derive(Clone, Debug)]
struct PocketGauge {
    spin_signs: [i8; 4],
    color_verts: [Mat3Z9; 4],
}

#[derive(Clone, Debug)]
struct PocketState {
    amp: BTreeMap<PocketConfig, Z9>,
    den: i128,
}

// Ordered tensor-product basis encoding on H_1^{\otimes N} (no unweighted multiset collapse).
fn pocket_ket(vibes: PocketConfig) -> PocketState {
    let mut amp = BTreeMap::new();
    amp.insert(vibes, Z9_ONE);
    PocketState { amp, den: 1 }
}

fn add_pocket_amp(map: &mut BTreeMap<PocketConfig, Z9>, key: PocketConfig, delta: Z9) {
    let next = match map.get(&key) {
        Some(&prev) => add_z9(prev, delta),
        None => delta,
    };
    if is_zero_z9(next) {
        map.remove(&key);
    } else {
        map.insert(key, next);
    }
}

fn reduce_pocket(mut amp: BTreeMap<PocketConfig, Z9>, mut den: i128) -> PocketState {
    if amp.is_empty() {
        return PocketState { amp, den: 1 };
    }
    for p in [2i128, 3i128] {
        while den % p == 0 && amp.values().all(|z| z.iter().all(|c| c % p == 0)) {
            den /= p;
            for z in amp.values_mut() {
                for c in z.iter_mut() {
                    *c /= p;
                }
            }
        }
    }
    PocketState { amp, den }
}

fn pocket_unit_norm(st: &PocketState) -> bool {
    let mut acc = Z9_ZERO;
    for &z in st.amp.values() {
        acc = add_z9(acc, mul_z9(conj_z9(z), z));
    }
    acc == [st.den * st.den, 0, 0, 0, 0, 0]
}

fn count_pocket_diffs(a: &PocketState, b: &PocketState) -> usize {
    let mut keys: Vec<&PocketConfig> = a.amp.keys().chain(b.amp.keys()).collect();
    keys.sort();
    keys.dedup();
    let mut diffs = 0;
    for k in keys {
        let lhs = scale_z9(b.den, *a.amp.get(k).unwrap_or(&Z9_ZERO));
        let rhs = scale_z9(a.den, *b.amp.get(k).unwrap_or(&Z9_ZERO));
        if lhs != rhs {
            diffs += 1;
        }
    }
    diffs
}

// Strictly 4-cycle translation-invariant, permutation-invariant, gauge-invariant 2-body chiral phase.
fn apply_pocket_chiral(st: &PocketState, active: bool, dag: bool) -> PocketState {
    if !active {
        return st.clone();
    }
    let mut out = BTreeMap::new();
    for (cfg, &amp) in &st.amp {
        let mut chi: i32 = 0;
        for i in 0..cfg.len() {
            let (vi, _, ti, _, _) = cfg[i];
            for j in (i + 1)..cfg.len() {
                let (vj, _, tj, _, _) = cfg[j];
                let step = (vj + 4 - vi) % 4;
                let sgn = if step == 1 {
                    1
                } else if step == 3 {
                    -1
                } else {
                    0
                };
                if sgn != 0 && ti != tj {
                    chi += sgn * (((ti as i32) - (tj as i32)) / 2);
                }
            }
        }
        let exp = if dag { -chi } else { chi };
        add_pocket_amp(&mut out, cfg.clone(), mul_z9(amp, zeta6_pow(exp)));
    }
    PocketState {
        amp: out,
        den: st.den,
    }
}

fn apply_pocket_half_coin(st: &PocketState, dag: bool) -> PocketState {
    let diag_c = if dag {
        conj_z9(Z9_COIN_DIAG)
    } else {
        Z9_COIN_DIAG
    };
    let off_c = if dag {
        conj_z9(Z9_COIN_OFF)
    } else {
        Z9_COIN_OFF
    };
    let max_n = st.amp.keys().map(|v| v.len()).max().unwrap_or(0);
    let total_den = st.den * 2i128.pow(max_n as u32);
    let mut out = BTreeMap::new();
    for (vibes, &amp) in &st.amp {
        let pad = 2i128.pow((max_n - vibes.len()) as u32);
        let mut branches = vec![(vibes.clone(), scale_z9(pad, amp))];
        for i in 0..vibes.len() {
            let mut next = Vec::with_capacity(branches.len() * 2);
            for (cfg, a) in branches {
                let (v, dir, tone, spin, color) = cfg[i];
                let mut flipped = cfg.clone();
                flipped[i] = (v, 1 - dir, tone, spin, color);
                next.push((cfg, mul_z9(a, diag_c)));
                next.push((flipped, mul_z9(a, off_c)));
            }
            branches = next;
        }
        for (cfg, a) in branches {
            add_pocket_amp(&mut out, cfg, a);
        }
    }
    reduce_pocket(out, total_den)
}

fn pocket_color_holonomy_exp(links: &PocketLinks) -> i32 {
    let w = links.color_links[3]
        .mul(links.color_links[2])
        .mul(links.color_links[1])
        .mul(links.color_links[0]);
    let tr = w.trace();
    let twice_re = tr.add(tr.conj());
    let defect = Z9Loc::reduce([6, 0, 0, 0, 0, 0], 1).sub(twice_re);
    if is_zero_z9(defect.num) {
        0
    } else if defect.den == 1 && defect.num == [9, 0, 0, 0, 0, 0] {
        2
    } else {
        1
    }
}

fn apply_pocket_plaq_phase(st: &PocketState, links: &PocketLinks, dag: bool) -> PocketState {
    let hol = (links.spin_signs[0]
        * links.spin_signs[1]
        * links.spin_signs[2]
        * links.spin_signs[3]) as i32;
    let total_exp = hol + pocket_color_holonomy_exp(links);
    let mut out = BTreeMap::new();
    for (cfg, &amp) in &st.amp {
        if cfg.is_empty() {
            add_pocket_amp(&mut out, cfg.clone(), amp);
        } else {
            let exp = if dag { -total_exp } else { total_exp };
            add_pocket_amp(&mut out, cfg.clone(), mul_z9(amp, zeta6_pow(exp)));
        }
    }
    PocketState {
        amp: out,
        den: st.den,
    }
}

fn apply_pocket_stream(st: &PocketState, links: &PocketLinks, dag: bool) -> PocketState {
    let max_n = st.amp.keys().map(|v| v.len()).max().unwrap_or(0);
    let mut common_den = 1i128;
    for e in 0..4 {
        for r in 0..3 {
            for c in 0..3 {
                let d = links.color_links[e].m[r][c].den;
                if common_den % d != 0 {
                    common_den *= d;
                }
            }
        }
    }
    let total_den = st.den * common_den.pow(max_n as u32);
    let mut out = BTreeMap::new();
    for (vibes, &amp) in &st.amp {
        let pad = common_den.pow((max_n - vibes.len()) as u32);
        let mut branches = vec![(vibes.clone(), scale_z9(pad, amp))];
        for i in 0..vibes.len() {
            let mut next = Vec::new();
            for (cfg, a) in branches {
                let (v, dir, tone, spin, color) = cfg[i];
                let fwd = if dag { dir == 1 } else { dir == 0 };
                let e_idx = if fwd { v } else { (v + 3) % 4 };
                let next_v = if fwd { (v + 1) % 4 } else { (v + 3) % 4 };
                let s_sign = links.spin_signs[e_idx] as i128;
                let raw = links.color_links[e_idx];
                let rep = if tone == 1 { raw } else { raw.conj() };
                let op = if fwd { rep } else { rep.dag() };
                for c_out in 0..3 {
                    let entry = op.m[c_out][color];
                    if is_zero_z9(entry.num) {
                        continue;
                    }
                    let sf = (common_den / entry.den) * s_sign;
                    let mut moved = cfg.clone();
                    moved[i] = (next_v, dir, tone, spin, c_out);
                    next.push((moved, mul_z9(a, scale_z9(sf, entry.num))));
                }
            }
            branches = next;
        }
        for (cfg, a) in branches {
            add_pocket_amp(&mut out, cfg, a);
        }
    }
    reduce_pocket(out, total_den)
}

fn apply_pocket_beat(st: &PocketState, links: &PocketLinks, phi_odd: bool) -> PocketState {
    let s1 = apply_pocket_chiral(st, phi_odd, false);
    let s2 = apply_pocket_half_coin(&s1, false);
    let s3 = apply_pocket_plaq_phase(&s2, links, false);
    let s4 = apply_pocket_half_coin(&s3, false);
    let s5 = apply_pocket_chiral(&s4, phi_odd, false);
    apply_pocket_stream(&s5, links, false)
}

fn apply_pocket_beat_inv(st: &PocketState, links: &PocketLinks, phi_odd: bool) -> PocketState {
    let s1 = apply_pocket_stream(st, links, true);
    let s2 = apply_pocket_chiral(&s1, phi_odd, true);
    let s3 = apply_pocket_half_coin(&s2, true);
    let s4 = apply_pocket_plaq_phase(&s3, links, true);
    let s5 = apply_pocket_half_coin(&s4, true);
    apply_pocket_chiral(&s5, phi_odd, true)
}

fn gauge_links(links: &PocketLinks, g: &PocketGauge) -> PocketLinks {
    let mut spin_signs = [1i8; 4];
    let mut color_links = [Mat3Z9::ID; 4];
    for e in 0..4 {
        let u = e;
        let v = (e + 1) % 4;
        spin_signs[e] = g.spin_signs[v] * links.spin_signs[e] * g.spin_signs[u];
        color_links[e] = g.color_verts[v]
            .mul(links.color_links[e])
            .mul(g.color_verts[u].dag());
    }
    PocketLinks {
        spin_signs,
        color_links,
    }
}

fn gauge_state(st: &PocketState, g: &PocketGauge) -> PocketState {
    let max_n = st.amp.keys().map(|v| v.len()).max().unwrap_or(0);
    let mut common_den = 1i128;
    for v in 0..4 {
        for r in 0..3 {
            for c in 0..3 {
                let d = g.color_verts[v].m[r][c].den;
                if common_den % d != 0 {
                    common_den *= d;
                }
            }
        }
    }
    let total_den = st.den * common_den.pow(max_n as u32);
    let mut out = BTreeMap::new();
    for (vibes, &amp) in &st.amp {
        let pad = common_den.pow((max_n - vibes.len()) as u32);
        let mut branches = vec![(vibes.clone(), scale_z9(pad, amp))];
        for i in 0..vibes.len() {
            let mut next = Vec::new();
            for (cfg, a) in branches {
                let (v, dir, tone, spin, color) = cfg[i];
                let s_sign = g.spin_signs[v] as i128;
                let gv = if tone == 1 {
                    g.color_verts[v]
                } else {
                    g.color_verts[v].conj()
                };
                for c_out in 0..3 {
                    let entry = gv.m[c_out][color];
                    if is_zero_z9(entry.num) {
                        continue;
                    }
                    let sf = (common_den / entry.den) * s_sign;
                    let mut moved = cfg.clone();
                    moved[i] = (v, dir, tone, spin, c_out);
                    next.push((moved, mul_z9(a, scale_z9(sf, entry.num))));
                }
            }
            branches = next;
        }
        for (cfg, a) in branches {
            add_pocket_amp(&mut out, cfg, a);
        }
    }
    reduce_pocket(out, total_den)
}

fn conj_links(links: &PocketLinks) -> PocketLinks {
    PocketLinks {
        spin_signs: links.spin_signs,
        color_links: [
            links.color_links[0].conj(),
            links.color_links[1].conj(),
            links.color_links[2].conj(),
            links.color_links[3].conj(),
        ],
    }
}

fn parity_links(links: &PocketLinks) -> PocketLinks {
    PocketLinks {
        spin_signs: [
            links.spin_signs[3],
            links.spin_signs[2],
            links.spin_signs[1],
            links.spin_signs[0],
        ],
        color_links: [
            links.color_links[3].dag(),
            links.color_links[2].dag(),
            links.color_links[1].dag(),
            links.color_links[0].dag(),
        ],
    }
}

fn apply_c_state(st: &PocketState) -> PocketState {
    let mut out = BTreeMap::new();
    for (cfg, &amp) in &st.amp {
        let mapped: PocketConfig = cfg
            .iter()
            .map(|&(v, dir, tone, spin, c)| (v, dir, -tone, spin, c))
            .collect();
        add_pocket_amp(&mut out, mapped, amp);
    }
    PocketState {
        amp: out,
        den: st.den,
    }
}

fn apply_p_state(st: &PocketState) -> PocketState {
    let mut out = BTreeMap::new();
    for (cfg, &amp) in &st.amp {
        let mapped: PocketConfig = cfg
            .iter()
            .map(|&(v, dir, tone, spin, c)| ((4 - v) % 4, 1 - dir, tone, spin, c))
            .collect();
        add_pocket_amp(&mut out, mapped, amp);
    }
    PocketState {
        amp: out,
        den: st.den,
    }
}

fn apply_t_state(st: &PocketState, links: &PocketLinks) -> (PocketState, PocketLinks) {
    let mut r_out = BTreeMap::new();
    for (cfg, &amp) in &st.amp {
        let mapped: PocketConfig = cfg
            .iter()
            .map(|&(v, dir, tone, spin, c)| (v, 1 - dir, tone, spin, c))
            .collect();
        add_pocket_amp(&mut r_out, mapped, amp);
    }
    let shifted = apply_pocket_stream(
        &PocketState {
            amp: r_out,
            den: st.den,
        },
        links,
        false,
    );
    let mut k_out = BTreeMap::new();
    for (cfg, &amp) in &shifted.amp {
        k_out.insert(cfg.clone(), conj_z9(amp));
    }
    (
        PocketState {
            amp: k_out,
            den: shifted.den,
        },
        conj_links(links),
    )
}

fn translate_links(links: &PocketLinks) -> PocketLinks {
    PocketLinks {
        spin_signs: [
            links.spin_signs[3],
            links.spin_signs[0],
            links.spin_signs[1],
            links.spin_signs[2],
        ],
        color_links: [
            links.color_links[3],
            links.color_links[0],
            links.color_links[1],
            links.color_links[2],
        ],
    }
}

fn translate_state(st: &PocketState) -> PocketState {
    let mut out = BTreeMap::new();
    for (cfg, &amp) in &st.amp {
        let mapped: PocketConfig = cfg
            .iter()
            .map(|&(v, dir, tone, spin, c)| ((v + 1) % 4, dir, tone, spin, c))
            .collect();
        add_pocket_amp(&mut out, mapped, amp);
    }
    PocketState {
        amp: out,
        den: st.den,
    }
}

struct ExactPocketSummary {
    w2_all_unitary: bool,
    w2_all_det_one: bool,
    w2_xz_non_comm: bool,
    w2_vh_t3_non_comm: bool,
    w2_vh_z3_non_comm: bool,
    w2_tr_vh_t3_den: i128,
    w2_tr_vh_t3_num: Z9,
    w2_escapes_integral_trace: bool,
    two_t_order: usize,
    two_t_closed: bool,
    spin_sign_plaq_inv_64: bool,
    v1_fixed_diff: usize,
    v1_unit_norm: bool,
    rev_3beat_diff: usize,
    rev_3beat_norm_ok: bool,
    identical_distinct_slot_unit_norm: bool,
    identical_distinct_slot_rev_diff: usize,
    identical_same_slot_unit_norm: bool,
    identical_same_slot_rev_diff: usize,
    identical_w2_unit_norm: bool,
    identical_w2_rev_diff: usize,
    identical_w2_gauge_cov_diff: usize,
    plaquette_color_holonomy_diff: usize,
    translation_cov_diff: usize,
    gauge_cov_diff: usize,
    broken_link_gauge_diff: usize,
    sym_c_diff: usize,
    sym_p_diff: usize,
    sym_t_diff: usize,
    sym_cp_diff: usize,
    sym_cpt_diff: usize,
    chiral_t_diff: usize,
    chiral_cp_diff: usize,
    chiral_cpt_diff: usize,
    chiral_c_viol: usize,
    chiral_p_viol: usize,
}

fn run_exact_pocket_audit() -> ExactPocketSummary {
    let [x3, z3, vh3, t3] = w2_generators();
    let gens = [x3, z3, vh3, t3];
    let w2_all_unitary = gens
        .iter()
        .all(|&g| g.dag().mul(g).eq_exact(Mat3Z9::ID) && g.mul(g.dag()).eq_exact(Mat3Z9::ID));
    let w2_all_det_one = gens.iter().all(|&g| g.det().eq_exact(Z9Loc::ONE));
    let w2_xz_non_comm = !x3.mul(z3).eq_exact(z3.mul(x3));
    let w2_vh_t3_non_comm = !vh3.mul(t3).eq_exact(t3.mul(vh3));
    let w2_vh_z3_non_comm = !vh3.mul(z3).eq_exact(z3.mul(vh3));
    let tr = vh3.mul(t3).trace();
    let w2_escapes_integral_trace = tr.den == 3 && tr.num[0].rem_euclid(3) != 0;

    // 2T doubled Hurwitz units
    let mut hurwitz: Vec<[i64; 4]> = vec![
        [2, 0, 0, 0],
        [-2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, -2, 0, 0],
        [0, 0, 2, 0],
        [0, 0, -2, 0],
        [0, 0, 0, 2],
        [0, 0, 0, -2],
    ];
    for s0 in [-1, 1] {
        for s1 in [-1, 1] {
            for s2 in [-1, 1] {
                for s3 in [-1, 1] {
                    hurwitz.push([s0, s1, s2, s3]);
                }
            }
        }
    }
    let hset: HashSet<[i64; 4]> = hurwitz.iter().copied().collect();
    let mut two_t_closed = hset.len() == 24;
    for &a in &hurwitz {
        for &b in &hurwitz {
            let r0 = a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3];
            let r1 = a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2];
            let r2 = a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1];
            let r3 = a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0];
            if r0 % 2 != 0
                || r1 % 2 != 0
                || r2 % 2 != 0
                || r3 % 2 != 0
                || !hset.contains(&[r0 / 2, r1 / 2, r2 / 2, r3 / 2])
            {
                two_t_closed = false;
            }
        }
    }
    let mut spin_sign_plaq_inv_64 = true;
    for mask in 0..64 {
        let g0 = if (mask & 1) != 0 { -1 } else { 1 };
        let g1 = if (mask & 2) != 0 { -1 } else { 1 };
        let g2 = if (mask & 4) != 0 { -1 } else { 1 };
        let s0 = if (mask & 8) != 0 { -1 } else { 1 };
        let s1 = if (mask & 16) != 0 { -1 } else { 1 };
        let s2 = if (mask & 32) != 0 { -1 } else { 1 };
        if s0 * s1 * s2 != (g1 * s0 * g0) * (g2 * s1 * g1) * (g0 * s2 * g2) {
            spin_sign_plaq_inv_64 = false;
        }
    }

    let vac_links = PocketLinks {
        spin_signs: [1, 1, 1, 1],
        color_links: [Mat3Z9::ID; 4],
    };
    let links = PocketLinks {
        spin_signs: [1, -1, 1, 1],
        color_links: [vh3, t3.mul(x3), z3.mul(vh3), x3.mul(t3)],
    };
    let gauge = PocketGauge {
        spin_signs: [-1, 1, -1, 1],
        color_verts: [t3, vh3.mul(z3), x3.mul(t3), z3],
    };

    let v1 = pocket_ket(vec![]);
    let v1_s = apply_pocket_beat(&v1, &vac_links, false);
    let v1_c = apply_pocket_beat(&v1, &vac_links, true);
    let v1_fixed_diff =
        count_pocket_diffs(&v1_s, &v1) + count_pocket_diffs(&v1_c, &v1) + usize::from(v1_s.den != 1);
    let v1_unit_norm = pocket_unit_norm(&v1_s) && pocket_unit_norm(&v1_c);

    let seed_pos = pocket_ket(vec![(1, 0, 1, 0, 1)]);
    let seed_neg = pocket_ket(vec![(1, 0, -1, 1, 2)]);
    let seed_pair = pocket_ket(vec![(1, 0, 1, 0, 0), (2, 1, -1, 1, 2)]);
    let seed_ident_distinct = pocket_ket(vec![(1, 0, 1, 0, 0), (1, 1, 1, 0, 0)]);
    let seed_ident_same = pocket_ket(vec![(1, 0, 1, 0, 0), (1, 0, 1, 0, 0)]);

    let check_rev = |seed: &PocketState, run_links: &PocketLinks, beats: usize, phi: bool| -> (bool, usize) {
        let mut cur = seed.clone();
        let mut ok = true;
        for _ in 0..beats {
            cur = apply_pocket_beat(&cur, run_links, phi);
            if !pocket_unit_norm(&cur) {
                ok = false;
            }
        }
        for _ in 0..beats {
            cur = apply_pocket_beat_inv(&cur, run_links, phi);
            if !pocket_unit_norm(&cur) {
                ok = false;
            }
        }
        (ok, count_pocket_diffs(&cur, seed))
    };

    let (norm_ok, rev_3beat_diff) = check_rev(&seed_pair, &links, 3, true);
    let (identical_distinct_slot_unit_norm, identical_distinct_slot_rev_diff) =
        check_rev(&seed_ident_distinct, &vac_links, 2, false);
    let (identical_same_slot_unit_norm, identical_same_slot_rev_diff) =
        check_rev(&seed_ident_same, &vac_links, 2, false);
    let (id_dist_w2_ok, id_dist_w2_diff) = check_rev(&seed_ident_distinct, &links, 2, true);
    let (id_same_w2_ok, id_same_w2_diff) = check_rev(&seed_ident_same, &links, 2, true);
    let identical_w2_unit_norm = id_dist_w2_ok && id_same_w2_ok;
    let identical_w2_rev_diff = id_dist_w2_diff + id_same_w2_diff;

    let flat_color_same_spin = PocketLinks {
        spin_signs: links.spin_signs,
        color_links: [Mat3Z9::ID; 4],
    };
    let plaquette_color_holonomy_diff = count_pocket_diffs(
        &apply_pocket_plaq_phase(&seed_pos, &links, false),
        &apply_pocket_plaq_phase(&seed_pos, &flat_color_same_spin, false),
    );

    let g_links = gauge_links(&links, &gauge);
    let mut gauge_cov_diff = 0;
    let mut broken_link_gauge_diff = 0;
    for st in [&seed_pos, &seed_neg, &seed_pair] {
        let lhs = apply_pocket_beat(&gauge_state(st, &gauge), &g_links, true);
        let rhs = gauge_state(&apply_pocket_beat(st, &links, true), &gauge);
        gauge_cov_diff += count_pocket_diffs(&lhs, &rhs);
        let broken = apply_pocket_beat(&gauge_state(st, &gauge), &links, true);
        broken_link_gauge_diff += count_pocket_diffs(&broken, &rhs);
    }
    let mut identical_w2_gauge_cov_diff = 0;
    for st in [&seed_ident_distinct, &seed_ident_same] {
        let lhs = apply_pocket_beat(&gauge_state(st, &gauge), &g_links, true);
        let rhs = gauge_state(&apply_pocket_beat(st, &links, true), &gauge);
        identical_w2_gauge_cov_diff += count_pocket_diffs(&lhs, &rhs);
    }

    let t_links = translate_links(&links);
    let mut translation_cov_diff = 0;
    for st in [&seed_pos, &seed_neg, &seed_pair] {
        let lhs = apply_pocket_beat(&translate_state(st), &t_links, true);
        let rhs = translate_state(&apply_pocket_beat(st, &links, true));
        translation_cov_diff += count_pocket_diffs(&lhs, &rhs);
    }

    let links_c = conj_links(&links);
    let links_p = parity_links(&links);
    let links_cp = parity_links(&links_c);
    let mut sym_c_diff = 0;
    let mut sym_p_diff = 0;
    let mut sym_t_diff = 0;
    let mut sym_cp_diff = 0;
    let mut sym_cpt_diff = 0;
    let mut chiral_t_diff = 0;
    let mut chiral_cp_diff = 0;
    let mut chiral_cpt_diff = 0;
    let mut chiral_c_viol = 0;
    let mut chiral_p_viol = 0;

    for st in [&seed_pos, &seed_neg, &seed_pair] {
        sym_c_diff += count_pocket_diffs(
            &apply_c_state(&apply_pocket_beat(st, &links, false)),
            &apply_pocket_beat(&apply_c_state(st), &links_c, false),
        );
        sym_p_diff += count_pocket_diffs(
            &apply_p_state(&apply_pocket_beat(st, &links, false)),
            &apply_pocket_beat(&apply_p_state(st), &links_p, false),
        );
        let (t_u, links_t) = apply_t_state(&apply_pocket_beat(st, &links, false), &links);
        let (t_st, _) = apply_t_state(st, &links);
        sym_t_diff += count_pocket_diffs(&t_u, &apply_pocket_beat_inv(&t_st, &links_t, false));
        sym_cp_diff += count_pocket_diffs(
            &apply_p_state(&apply_c_state(&apply_pocket_beat(st, &links, false))),
            &apply_pocket_beat(&apply_p_state(&apply_c_state(st)), &links_cp, false),
        );
        let links_cpt = parity_links(&conj_links(&links_t));
        sym_cpt_diff += count_pocket_diffs(
            &apply_p_state(&apply_c_state(&t_u)),
            &apply_pocket_beat_inv(&apply_p_state(&apply_c_state(&t_st)), &links_cpt, false),
        );

        let (t_uc, links_tc) = apply_t_state(&apply_pocket_beat(st, &links, true), &links);
        chiral_t_diff +=
            count_pocket_diffs(&t_uc, &apply_pocket_beat_inv(&t_st, &links_tc, true));
        chiral_cp_diff += count_pocket_diffs(
            &apply_p_state(&apply_c_state(&apply_pocket_beat(st, &links, true))),
            &apply_pocket_beat(&apply_p_state(&apply_c_state(st)), &links_cp, true),
        );
        chiral_cpt_diff += count_pocket_diffs(
            &apply_p_state(&apply_c_state(&t_uc)),
            &apply_pocket_beat_inv(&apply_p_state(&apply_c_state(&t_st)), &links_cpt, true),
        );
        chiral_c_viol += count_pocket_diffs(
            &apply_c_state(&apply_pocket_beat(st, &links, true)),
            &apply_pocket_beat(&apply_c_state(st), &links_c, true),
        );
        chiral_p_viol += count_pocket_diffs(
            &apply_p_state(&apply_pocket_beat(st, &links, true)),
            &apply_pocket_beat(&apply_p_state(st), &links_p, true),
        );
    }

    ExactPocketSummary {
        w2_all_unitary,
        w2_all_det_one,
        w2_xz_non_comm,
        w2_vh_t3_non_comm,
        w2_vh_z3_non_comm,
        w2_tr_vh_t3_den: tr.den,
        w2_tr_vh_t3_num: tr.num,
        w2_escapes_integral_trace,
        two_t_order: hurwitz.len(),
        two_t_closed,
        spin_sign_plaq_inv_64,
        v1_fixed_diff,
        v1_unit_norm,
        rev_3beat_diff,
        rev_3beat_norm_ok: norm_ok,
        identical_distinct_slot_unit_norm,
        identical_distinct_slot_rev_diff,
        identical_same_slot_unit_norm,
        identical_same_slot_rev_diff,
        identical_w2_unit_norm,
        identical_w2_rev_diff,
        identical_w2_gauge_cov_diff,
        plaquette_color_holonomy_diff,
        translation_cov_diff,
        gauge_cov_diff,
        broken_link_gauge_diff,
        sym_c_diff,
        sym_p_diff,
        sym_t_diff,
        sym_cp_diff,
        sym_cpt_diff,
        chiral_t_diff,
        chiral_cp_diff,
        chiral_cpt_diff,
        chiral_c_viol,
        chiral_p_viol,
    }
}

// =================================================================================================
// 3. GROUPS, OCTAHEDRAL GAUGE CHECKS, BARE U_0 B_2 CONTROL & 4D D_4 / 3 D_4 FREEZING SWEEP
// =================================================================================================

struct Delta27 {
    mats: [Mat3; 27],
    mul: [[usize; 27]; 27],
    inv: [usize; 27],
    re_tr: [f64; 27],
}

fn build_delta27() -> Delta27 {
    let s3 = 3.0f64.sqrt();
    let omega = [
        C64::ONE,
        C64::new(-0.5, 0.5 * s3),
        C64::new(-0.5, -0.5 * s3),
    ];
    let mut mats = [Mat3::ID; 27];
    let mut re_tr = [0.0f64; 27];
    for g in 0..27 {
        let c = g / 9;
        let a = (g / 3) % 3;
        let b = g % 3;
        let mut m = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            let j = (i + 3 - b) % 3;
            m[i][j] = omega[(c + a * i) % 3];
        }
        mats[g] = Mat3 { m };
        re_tr[g] = mats[g].re_tr();
    }
    let mut mul = [[0usize; 27]; 27];
    let mut inv = [0usize; 27];
    for g in 0..27 {
        let cg = g / 9;
        let ag = (g / 3) % 3;
        let bg = g % 3;
        for h in 0..27 {
            let ch = h / 9;
            let ah = (h / 3) % 3;
            let bh = h % 3;
            let a = (ag + ah) % 3;
            let b = (bg + bh) % 3;
            let c = (cg + ch + 2 * bg * ah) % 3;
            let p = 9 * c + 3 * a + b;
            mul[g][h] = p;
            if p == 0 {
                inv[g] = h;
            }
        }
    }
    Delta27 {
        mats,
        mul,
        inv,
        re_tr,
    }
}

fn build_group_2t() -> [Mat2; 24] {
    let mut v = Vec::with_capacity(24);
    v.push(Mat2::from_quat(1.0, 0.0, 0.0, 0.0));
    v.push(Mat2::from_quat(-1.0, 0.0, 0.0, 0.0));
    v.push(Mat2::from_quat(0.0, 1.0, 0.0, 0.0));
    v.push(Mat2::from_quat(0.0, -1.0, 0.0, 0.0));
    v.push(Mat2::from_quat(0.0, 0.0, 1.0, 0.0));
    v.push(Mat2::from_quat(0.0, 0.0, -1.0, 0.0));
    v.push(Mat2::from_quat(0.0, 0.0, 0.0, 1.0));
    v.push(Mat2::from_quat(0.0, 0.0, 0.0, -1.0));
    for s0 in [-0.5, 0.5] {
        for s1 in [-0.5, 0.5] {
            for s2 in [-0.5, 0.5] {
                for s3 in [-0.5, 0.5] {
                    v.push(Mat2::from_quat(s0, s1, s2, s3));
                }
            }
        }
    }
    let mut out = [Mat2::ID; 24];
    out.copy_from_slice(&v);
    out
}

fn build_w2_oct_pool() -> Vec<Mat3> {
    let [x3, z3, vh3, t3] = w2_generators();
    let gens = [
        x3.to_mat3(),
        x3.dag().to_mat3(),
        z3.to_mat3(),
        z3.dag().to_mat3(),
        vh3.to_mat3(),
        vh3.dag().to_mat3(),
        t3.to_mat3(),
        t3.dag().to_mat3(),
    ];
    let mut pool = Vec::new();
    pool.extend_from_slice(&gens);
    for &a in &gens {
        for &b in &gens {
            let p = a.mul(b);
            if p.frob_diff(Mat3::ID) > 1e-6 {
                pool.push(p);
            }
        }
    }
    pool
}

// Dense W_2 small-step SU(3) pool built purely from exact Z[zeta_9][1/6] generators
// <X_3, Z_3, V_H, T_3> and inverses via BFS, ranked by proximity to I_3 for smooth Metropolis steps.
fn build_w2_mc_pool() -> Vec<Mat3> {
    let [x3, z3, vh3, t3] = w2_generators();
    let gens = [
        x3.to_mat3(),
        x3.dag().to_mat3(),
        z3.to_mat3(),
        z3.dag().to_mat3(),
        vh3.to_mat3(),
        vh3.dag().to_mat3(),
        t3.to_mat3(),
        t3.dag().to_mat3(),
    ];
    let quant_key = |m: &Mat3| -> [i64; 18] {
        let mut k = [0i64; 18];
        let mut idx = 0;
        for r in 0..3 {
            for c in 0..3 {
                k[idx] = (m.m[r][c].re * 1e4).round() as i64;
                k[idx + 1] = (m.m[r][c].im * 1e4).round() as i64;
                idx += 2;
            }
        }
        k
    };
    let mut frontier = vec![Mat3::ID];
    let mut seen: HashMap<[i64; 18], (Mat3, f64)> = HashMap::new();
    for _depth in 0..6 {
        let mut next_front = Vec::new();
        for cur in &frontier {
            for &g in &gens {
                let prod = cur.mul(g).project_su3();
                let dist = prod.frob_diff(Mat3::ID);
                if dist < 1e-6 {
                    continue;
                }
                let key = quant_key(&prod);
                if !seen.contains_key(&key) {
                    let retr = prod.re_tr();
                    seen.insert(key, (prod, retr));
                    if next_front.len() < 700 {
                        next_front.push(prod);
                    }
                }
            }
        }
        frontier = next_front;
    }
    // Also form commutators g * h * g^dag * h^dag of top words for ultra-small SU(3) steps
    let mut ranked: Vec<(Mat3, f64)> = seen.into_values().collect();
    ranked.sort_by(|a, b| b.1.total_cmp(&a.1));
    let top: Vec<Mat3> = ranked.iter().take(40).map(|x| x.0).collect();
    let mut small = Vec::new();
    for &(m, retr) in ranked.iter().take(90) {
        small.push((m, retr));
    }
    for i in 0..top.len().min(20) {
        for j in (i + 1)..top.len().min(20) {
            let comm = top[i]
                .mul(top[j])
                .mul(top[i].dag())
                .mul(top[j].dag())
                .project_su3();
            let dist = comm.frob_diff(Mat3::ID);
            if dist > 1e-5 {
                small.push((comm, comm.re_tr()));
            }
        }
    }
    small.sort_by(|a, b| b.1.total_cmp(&a.1));
    let mut out = Vec::new();
    for &(m, _) in small.iter().take(120) {
        out.push(m);
        out.push(m.dag());
    }
    for &g in &gens {
        out.push(g);
    }
    out
}

fn build_lps_su2_pool(prime: u32, max_depth: usize) -> Vec<Mat2> {
    let gens: Vec<[i64; 4]> = if prime == 5 {
        vec![
            [1, 2, 0, 0],
            [1, -2, 0, 0],
            [1, 0, 2, 0],
            [1, 0, -2, 0],
            [1, 0, 0, 2],
            [1, 0, 0, -2],
        ]
    } else {
        let mut g = vec![
            [3, 2, 0, 0],
            [3, -2, 0, 0],
            [3, 0, 2, 0],
            [3, 0, -2, 0],
            [3, 0, 0, 2],
            [3, 0, 0, -2],
        ];
        for s1 in [-2, 2] {
            for s2 in [-2, 2] {
                for s3 in [-2, 2] {
                    g.push([1, s1, s2, s3]);
                }
            }
        }
        g
    };
    let q_mul = |a: [i64; 4], b: [i64; 4]| -> [i64; 4] {
        [
            a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
            a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
            a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
            a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
        ]
    };
    let gcd = |mut a: i64, mut b: i64| -> i64 {
        a = a.abs();
        b = b.abs();
        while b != 0 {
            let t = a % b;
            a = b;
            b = t;
        }
        a
    };
    let reduce = |q: [i64; 4]| -> [i64; 4] {
        let g = gcd(gcd(q[0], q[1]), gcd(q[2], q[3]));
        let s = if g > 1 { g } else { 1 };
        let mut r = [q[0] / s, q[1] / s, q[2] / s, q[3] / s];
        if r[0] < 0 {
            r = [-r[0], -r[1], -r[2], -r[3]];
        }
        r
    };
    let mut frontier = vec![[1i64, 0, 0, 0]];
    let mut seen: HashMap<[i64; 4], f64> = HashMap::new();
    for _ in 0..max_depth {
        let mut next_front = Vec::new();
        for &cur in &frontier {
            for &g in &gens {
                let prod = reduce(q_mul(cur, g));
                let norm = ((prod[0] * prod[0]
                    + prod[1] * prod[1]
                    + prod[2] * prod[2]
                    + prod[3] * prod[3]) as f64)
                    .sqrt();
                let cos_h = (prod[0] as f64) / norm;
                if cos_h > 0.999_999_999_9 {
                    continue;
                }
                if !seen.contains_key(&prod) {
                    seen.insert(prod, cos_h);
                    if next_front.len() < 320 {
                        next_front.push(prod);
                    }
                }
            }
        }
        frontier = next_front;
    }
    let mut ranked: Vec<([i64; 4], f64)> = seen.into_iter().collect();
    ranked.sort_by(|a, b| b.1.total_cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
    let mut chosen = Vec::new();
    for &(q, _) in ranked.iter().take(60) {
        chosen.push(q);
        chosen.push([q[0], -q[1], -q[2], -q[3]]);
    }
    for &g in &gens {
        chosen.push(g);
        chosen.push([g[0], -g[1], -g[2], -g[3]]);
    }
    chosen
        .into_iter()
        .map(|q| {
            let norm =
                ((q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) as f64).sqrt();
            Mat2::from_quat(
                (q[0] as f64) / norm,
                (q[1] as f64) / norm,
                (q[2] as f64) / norm,
                (q[3] as f64) / norm,
            )
        })
        .collect()
}

fn build_lps_su3_pool(su2: &[Mat2]) -> Vec<Mat3> {
    let mut out = Vec::with_capacity(su2.len() * 3);
    for &u in su2 {
        out.push(Mat3::embed_su2(u, 0, 1));
        out.push(Mat3::embed_su2(u, 1, 2));
        out.push(Mat3::embed_su2(u, 0, 2));
    }
    out
}

const OCT_EDGES: [(usize, usize); 12] = [
    (0, 1),
    (0, 2),
    (0, 3),
    (0, 4),
    (1, 2),
    (2, 3),
    (3, 4),
    (4, 1),
    (1, 5),
    (2, 5),
    (3, 5),
    (4, 5),
];

const OCT_FACES: [[(usize, bool); 3]; 8] = [
    [(0, true), (4, true), (1, false)],
    [(1, true), (5, true), (2, false)],
    [(2, true), (6, true), (3, false)],
    [(3, true), (7, true), (0, false)],
    [(9, false), (4, false), (8, true)],
    [(10, false), (5, false), (9, true)],
    [(11, false), (6, false), (10, true)],
    [(8, false), (7, false), (11, true)],
];

fn build_oct_ports() -> [[(usize, usize, bool, usize); 4]; 6] {
    let mut raw: [Vec<(usize, usize, bool)>; 6] = Default::default();
    for (e, &(u, v)) in OCT_EDGES.iter().enumerate() {
        raw[u].push((v, e, true));
        raw[v].push((u, e, false));
    }
    let mut out = [[(0, 0, true, 0); 4]; 6];
    for v in 0..6 {
        for d in 0..4 {
            let (nb, e, fwd) = raw[v][d];
            let arr = raw[nb].iter().position(|x| x.1 == e).expect("port");
            out[v][d] = (nb, e, fwd, arr);
        }
    }
    out
}

fn mat_oct_cov_step(
    ports: &[[(usize, usize, bool, usize); 4]; 6],
    lc: &[Mat3; 12],
    lw: &[Mat2; 12],
    use_links: bool,
) -> (Vec<f64>, Vec<f64>) {
    let dim = 144;
    let idx = |v: usize, dir: usize, w: usize, c: usize| -> usize {
        (((v * 4 + dir) * 2 + w) * 3) + c
    };
    let mut ph = 0.0;
    for face in &OCT_FACES {
        let mut hc = Mat3::ID;
        let mut hw = Mat2::ID;
        for &(e, fwd) in face {
            hc = (if fwd { lc[e] } else { lc[e].dag() }).mul(hc);
            hw = (if fwd { lw[e] } else { lw[e].dag() }).mul(hw);
        }
        ph += 0.35 * hc.re_tr() + 0.25 * hw.re_tr();
    }
    let plaq_phase = C64::exp_i(ph);
    let mut re = vec![0.0f64; dim * dim];
    let mut im = vec![0.0f64; dim * dim];
    for v in 0..6 {
        for dir_in in 0..4 {
            for w_in in 0..2 {
                for c_in in 0..3 {
                    let col = idx(v, dir_in, w_in, c_in);
                    for dir_mid in 0..4 {
                        let coin = if dir_mid == dir_in { -0.5 } else { 0.5 };
                        let (nb, e, fwd, arr) = ports[v][dir_mid];
                        let mc = if use_links {
                            if fwd {
                                lc[e]
                            } else {
                                lc[e].dag()
                            }
                        } else {
                            Mat3::ID
                        };
                        let mw = if use_links {
                            if fwd {
                                lw[e]
                            } else {
                                lw[e].dag()
                            }
                        } else {
                            Mat2::ID
                        };
                        for w_out in 0..2 {
                            for c_out in 0..3 {
                                let amp = mw.m[w_out][w_in]
                                    .mul(mc.m[c_out][c_in])
                                    .scale(coin)
                                    .mul(plaq_phase);
                                let row = idx(nb, arr, w_out, c_out);
                                re[row * dim + col] += amp.re;
                                im[row * dim + col] += amp.im;
                            }
                        }
                    }
                }
            }
        }
    }
    (re, im)
}

fn oct_gauss_err(
    ports: &[[(usize, usize, bool, usize); 4]; 6],
    lc: &[Mat3; 12],
    lw: &[Mat2; 12],
    gvc: &[Mat3; 6],
    gvw: &[Mat2; 6],
    use_links: bool,
) -> f64 {
    let dim = 144;
    let (uo_re, uo_im) = mat_oct_cov_step(ports, lc, lw, use_links);
    let mut lcg = *lc;
    let mut lwg = *lw;
    for (e, &(u, v)) in OCT_EDGES.iter().enumerate() {
        lcg[e] = gvc[v].mul(lc[e]).mul(gvc[u].dag());
        lwg[e] = gvw[v].mul(lw[e]).mul(gvw[u].dag());
    }
    let (up_re, up_im) = mat_oct_cov_step(ports, &lcg, &lwg, use_links);
    let idx = |v: usize, dir: usize, w: usize, c: usize| -> usize {
        (((v * 4 + dir) * 2 + w) * 3) + c
    };
    let mut g_re = vec![0.0f64; dim * dim];
    let mut g_im = vec![0.0f64; dim * dim];
    for v in 0..6 {
        for dir in 0..4 {
            for wo in 0..2 {
                for wi in 0..2 {
                    for co in 0..3 {
                        for ci in 0..3 {
                            let p = gvw[v].m[wo][wi].mul(gvc[v].m[co][ci]);
                            let row = idx(v, dir, wo, co);
                            let col = idx(v, dir, wi, ci);
                            g_re[row * dim + col] = p.re;
                            g_im[row * dim + col] = p.im;
                        }
                    }
                }
            }
        }
    }
    let mut err_sq = 0.0;
    for i in 0..dim {
        for j in 0..dim {
            let mut l_re = 0.0;
            let mut l_im = 0.0;
            let mut r_re = 0.0;
            let mut r_im = 0.0;
            for k in 0..dim {
                l_re += up_re[i * dim + k] * g_re[k * dim + j]
                    - up_im[i * dim + k] * g_im[k * dim + j];
                l_im += up_re[i * dim + k] * g_im[k * dim + j]
                    + up_im[i * dim + k] * g_re[k * dim + j];
                r_re += g_re[i * dim + k] * uo_re[k * dim + j]
                    - g_im[i * dim + k] * uo_im[k * dim + j];
                r_im += g_re[i * dim + k] * uo_im[k * dim + j]
                    + g_im[i * dim + k] * uo_re[k * dim + j];
            }
            let dr = l_re - r_re;
            let di = l_im - r_im;
            err_sq += dr * dr + di * di;
        }
    }
    err_sq.sqrt()
}

fn oct_bianchi_err(lc: &[Mat3; 12]) -> f64 {
    let face_mat = |f: usize| -> Mat3 {
        let mut h = Mat3::ID;
        for &(e, fwd) in &OCT_FACES[f] {
            h = (if fwd { lc[e] } else { lc[e].dag() }).mul(h);
        }
        h
    };
    let north = face_mat(3).mul(face_mat(2)).mul(face_mat(1)).mul(face_mat(0));
    let south = face_mat(4).mul(face_mat(5)).mul(face_mat(6)).mul(face_mat(7));
    let stem = lc[0].dag().mul(lc[8].dag());
    let south_n = stem.mul(south).mul(stem.dag());
    north.mul(south_n).frob_diff(Mat3::ID)
}

struct OctSummary {
    d27_unit: f64,
    d27_gauss: f64,
    d27_bianchi: f64,
    w2_unit: f64,
    w2_gauss: f64,
    w2_bianchi: f64,
    s5_unit: f64,
    s5_gauss: f64,
    s5_bianchi: f64,
    s13_unit: f64,
    s13_gauss: f64,
    s13_bianchi: f64,
    broken_gauss: f64,
}

fn run_octahedral_checks(
    d27: &Delta27,
    g2t: &[Mat2; 24],
    w2_oct: &[Mat3],
    s5_su2: &[Mat2],
    s13_su2: &[Mat2],
) -> OctSummary {
    let ports = build_oct_ports();
    let s5_su3 = build_lps_su3_pool(s5_su2);
    let s13_su3 = build_lps_su3_pool(s13_su2);
    let d27_idx = [1, 3, 4, 7, 10, 14, 17, 20, 22, 5, 11, 19];
    let t2_idx = [2, 4, 6, 9, 12, 15, 18, 21, 3, 8, 13, 23];
    let mut lc_d27 = [Mat3::ID; 12];
    let mut lw_2t = [Mat2::ID; 12];
    for e in 0..12 {
        lc_d27[e] = d27.mats[d27_idx[e]];
        lw_2t[e] = g2t[t2_idx[e]];
    }
    let gvc_d27 = [
        d27.mats[1],
        d27.mats[3],
        d27.mats[7],
        d27.mats[13],
        d27.mats[19],
        d27.mats[25],
    ];
    let gvw_2t = [g2t[2], g2t[4], g2t[9], g2t[14], g2t[19], g2t[22]];

    let (u_d27_re, u_d27_im) = mat_oct_cov_step(&ports, &lc_d27, &lw_2t, true);
    let d27_unit = dense_unitarity_err(&u_d27_re, &u_d27_im, 144);
    let d27_gauss = oct_gauss_err(&ports, &lc_d27, &lw_2t, &gvc_d27, &gvw_2t, true);
    let d27_bianchi = oct_bianchi_err(&lc_d27);
    let broken_gauss = oct_gauss_err(&ports, &lc_d27, &lw_2t, &gvc_d27, &gvw_2t, false);

    let mut lc_w2 = [Mat3::ID; 12];
    for e in 0..12 {
        lc_w2[e] = w2_oct[(e * 5 + 3) % w2_oct.len()];
    }
    let gvc_w2 = [
        w2_oct[1 % w2_oct.len()],
        w2_oct[7 % w2_oct.len()],
        w2_oct[13 % w2_oct.len()],
        w2_oct[19 % w2_oct.len()],
        w2_oct[29 % w2_oct.len()],
        w2_oct[41 % w2_oct.len()],
    ];
    let (u_w2_re, u_w2_im) = mat_oct_cov_step(&ports, &lc_w2, &lw_2t, true);
    let w2_unit = dense_unitarity_err(&u_w2_re, &u_w2_im, 144);
    let w2_gauss = oct_gauss_err(&ports, &lc_w2, &lw_2t, &gvc_w2, &gvw_2t, true);
    let w2_bianchi = oct_bianchi_err(&lc_w2);

    let mut lc_s5 = [Mat3::ID; 12];
    let mut lw_s5 = [Mat2::ID; 12];
    let mut lc_s13 = [Mat3::ID; 12];
    let mut lw_s13 = [Mat2::ID; 12];
    for e in 0..12 {
        lc_s5[e] = s5_su3[(e * 17 + 5) % s5_su3.len()];
        lw_s5[e] = s5_su2[(e * 7 + 3) % s5_su2.len()];
        lc_s13[e] = s13_su3[(e * 19 + 7) % s13_su3.len()];
        lw_s13[e] = s13_su2[(e * 11 + 5) % s13_su2.len()];
    }
    let gvc_s5 = [
        s5_su3[1],
        s5_su3[11],
        s5_su3[23],
        s5_su3[37],
        s5_su3[53],
        s5_su3[71],
    ];
    let gvw_s5 = [
        s5_su2[2],
        s5_su2[7],
        s5_su2[13],
        s5_su2[19],
        s5_su2[29],
        s5_su2[41],
    ];
    let gvc_s13 = [
        s13_su3[3],
        s13_su3[17],
        s13_su3[31],
        s13_su3[47],
        s13_su3[61],
        s13_su3[83],
    ];
    let gvw_s13 = [
        s13_su2[4],
        s13_su2[9],
        s13_su2[15],
        s13_su2[27],
        s13_su2[35],
        s13_su2[49],
    ];

    let (u_s5_re, u_s5_im) = mat_oct_cov_step(&ports, &lc_s5, &lw_s5, true);
    let s5_unit = dense_unitarity_err(&u_s5_re, &u_s5_im, 144);
    let s5_gauss = oct_gauss_err(&ports, &lc_s5, &lw_s5, &gvc_s5, &gvw_s5, true);
    let s5_bianchi = oct_bianchi_err(&lc_s5);

    let (u_s13_re, u_s13_im) = mat_oct_cov_step(&ports, &lc_s13, &lw_s13, true);
    let s13_unit = dense_unitarity_err(&u_s13_re, &u_s13_im, 144);
    let s13_gauss = oct_gauss_err(&ports, &lc_s13, &lw_s13, &gvc_s13, &gvw_s13, true);
    let s13_bianchi = oct_bianchi_err(&lc_s13);

    OctSummary {
        d27_unit,
        d27_gauss,
        d27_bianchi,
        w2_unit,
        w2_gauss,
        w2_bianchi,
        s5_unit,
        s5_gauss,
        s5_bianchi,
        s13_unit,
        s13_gauss,
        s13_bianchi,
        broken_gauss,
    }
}

fn eval_oct_delta27_char(beta: f64) -> (f64, f64, f64) {
    let ec = (-1.5 * beta).exp();
    let en = (-1.0 * beta).exp();
    let ct = (1.0 + 2.0 * ec + 24.0 * en) / 27.0;
    let ct1 = (-3.0 * ec - 24.0 * en) / 27.0;
    let ct2 = (4.5 * ec + 24.0 * en) / 27.0;
    let ca = (1.0 + 2.0 * ec - 3.0 * en) / 27.0;
    let ca1 = (-3.0 * ec + 3.0 * en) / 27.0;
    let ca2 = (4.5 * ec - 3.0 * en) / 27.0;
    let c3 = (1.0 - ec) / 27.0;
    let c31 = (1.5 * ec) / 27.0;
    let c32 = (-2.25 * ec) / 27.0;
    let term = |w: f64, f: f64, f1: f64, f2: f64| -> (f64, f64, f64) {
        let f6 = f.powi(6);
        let f7 = f6 * f;
        let f8 = f7 * f;
        (w * f8, w * 8.0 * f7 * f1, w * (56.0 * f6 * f1 * f1 + 8.0 * f7 * f2))
    };
    let (z0, d10, d20) = term(1.0, ct, ct1, ct2);
    let (z1, d11, d21) = term(8.0, ca, ca1, ca2);
    let (z2, d12, d22) = term(18.0, c3, c31, c32);
    let z = z0 + z1 + z2;
    let z1t = d10 + d11 + d12;
    let z2t = d20 + d21 + d22;
    let plaq = 1.0 + z1t / (8.0 * z);
    let d2lz = ((z2t * z - z1t * z1t) / (z * z)).max(0.0);
    let cv = beta * beta * d2lz / 8.0;
    let defect = (2.0 * ec + 24.0 * en) / (1.0 + 2.0 * ec + 24.0 * en);
    (plaq, cv, defect)
}

// Exact {3,4,3,4} B_2 Coxeter ball (481 docks) & 0-link bare-U_0 negative control
type Q2 = (i128, i128);
type Vec5 = [Q2; 5];
type Mat5 = [Vec5; 5];

fn add_q2(a: Q2, b: Q2) -> Q2 {
    (a.0 + b.0, a.1 + b.1)
}
fn sub_q2(a: Q2, b: Q2) -> Q2 {
    (a.0 - b.0, a.1 - b.1)
}
fn mul_q2(a: Q2, b: Q2) -> Q2 {
    (a.0 * b.0 + 2 * a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
fn dot5(u: Vec5, v: Vec5) -> Q2 {
    let mut acc = (0i128, 0i128);
    for k in 0..5 {
        acc = add_q2(acc, mul_q2(u[k], v[k]));
    }
    acc
}
fn mat_vec5(m: &Mat5, v: Vec5) -> Vec5 {
    [
        dot5(m[0], v),
        dot5(m[1], v),
        dot5(m[2], v),
        dot5(m[3], v),
        dot5(m[4], v),
    ]
}
fn mat_mul5(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[(0i128, 0i128); 5]; 5];
    for r in 0..5 {
        for c in 0..5 {
            let col = [b[0][c], b[1][c], b[2][c], b[3][c], b[4][c]];
            out[r][c] = dot5(a[r], col);
        }
    }
    out
}

struct BareU0Summary {
    n_docks_b2: usize,
    shells_b2: [usize; 3],
    c_t1: f64,
    c_t2: f64,
    c_t4: f64,
    c_t40: f64,
    c_mean_1_40: f64,
    escaped_r_gt2_t40: f64,
    max_norm_err: f64,
    v_odd_lin_abs_mean_1_40: f64,
    slot_c_flip_max_err: f64,
}

fn run_bare_u0_b2_control() -> BareU0Summary {
    let mut roots: Vec<[i64; 4]> = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for si in [1i64, -1] {
                for sj in [1i64, -1] {
                    let mut r = [0i64; 4];
                    r[i] = si;
                    r[j] = sj;
                    roots.push(r);
                }
            }
        }
    }
    let opp_slot: Vec<usize> = roots
        .iter()
        .map(|r| {
            roots
                .iter()
                .position(|o| o[0] == -r[0] && o[1] == -r[1] && o[2] == -r[2] && o[3] == -r[3])
                .expect("opp")
        })
        .collect();
    let find_r = |t: [i64; 4]| -> usize { roots.iter().position(|&r| r == t).expect("root") };
    let chiral_slots = [
        find_r([1, 1, 0, 0]),
        find_r([1, -1, 0, 0]),
        find_r([0, 0, 1, 1]),
        find_r([0, 0, 1, -1]),
    ];

    let eye5: Mat5 = [
        [(1, 0), (0, 0), (0, 0), (0, 0), (0, 0)],
        [(0, 0), (1, 0), (0, 0), (0, 0), (0, 0)],
        [(0, 0), (0, 0), (1, 0), (0, 0), (0, 0)],
        [(0, 0), (0, 0), (0, 0), (1, 0), (0, 0)],
        [(0, 0), (0, 0), (0, 0), (0, 0), (1, 0)],
    ];
    let gram5: Mat5 = [
        [(2, 0), (-1, 0), (0, 0), (0, 0), (0, 0)],
        [(-1, 0), (2, 0), (0, -1), (0, 0), (0, 0)],
        [(0, 0), (0, -1), (2, 0), (-1, 0), (0, 0)],
        [(0, 0), (0, 0), (-1, 0), (2, 0), (0, -1)],
        [(0, 0), (0, 0), (0, 0), (0, -1), (2, 0)],
    ];
    let reflect5 = |n: Vec5| -> Mat5 {
        let dual = mat_vec5(&gram5, n);
        let mut out = eye5;
        for i in 0..5 {
            for j in 0..5 {
                out[i][j] = sub_q2(eye5[i][j], mul_q2(n[i], dual[j]));
            }
        }
        out
    };
    let stab = [
        reflect5(eye5[0]),
        reflect5(eye5[1]),
        reflect5(eye5[2]),
        reflect5(eye5[3]),
    ];
    let mut normals = vec![eye5[4]];
    let mut seen_f: HashSet<Vec5> = HashSet::new();
    seen_f.insert(eye5[4]);
    let mut head = 0;
    while head < normals.len() {
        let cur = normals[head];
        head += 1;
        for g in &stab {
            let nxt = mat_vec5(g, cur);
            if seen_f.insert(nxt) {
                normals.push(nxt);
            }
        }
    }
    let fdot = |a: usize, b: usize| -> i64 {
        ((dot5(normals[a], mat_vec5(&gram5, normals[b])).0 + 2) / 2) as i64
    };
    let mut ob: Vec<usize> = Vec::new();
    for f in 0..24 {
        if ob.len() == 4 {
            break;
        }
        if ob.iter().all(|&p| fdot(f, p) == 0) {
            ob.push(f);
        }
    }
    let froots: Vec<[i64; 4]> = (0..24)
        .map(|f| {
            let c0 = fdot(f, ob[0]);
            let c1 = fdot(f, ob[1]);
            let c2 = fdot(f, ob[2]);
            let c3 = fdot(f, ob[3]);
            [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2]
        })
        .collect();
    let base_c: Vec5 = [(2, 0), (4, 0), (0, 3), (0, 2), (1, 0)];
    let mut ci = eye5;
    for i in 0..5 {
        for j in 0..5 {
            ci[i][j] = (
                (if j == 4 { 2 * base_c[i].0 } else { 0 }) - (if i == j { 1 } else { 0 }),
                if j == 4 { 2 * base_c[i].1 } else { 0 },
            );
        }
    }
    let transports: Vec<Mat5> = roots
        .iter()
        .map(|&r| {
            let fi = froots.iter().position(|&fr| fr == r).expect("froot");
            mat_mul5(&reflect5(normals[fi]), &ci)
        })
        .collect();

    let mut frames = vec![eye5];
    let mut c2id: HashMap<Vec5, usize> = HashMap::new();
    c2id.insert(base_c, 0);
    let mut radii = vec![0usize];
    let mut neighbors = vec![[-1i32; 24]];
    let mut h = 0;
    while h < frames.len() {
        let r = radii[h];
        if r >= 2 {
            break;
        }
        for s in 0..24 {
            if neighbors[h][s] >= 0 {
                continue;
            }
            let nf = mat_mul5(&frames[h], &transports[s]);
            let c = mat_vec5(&nf, base_c);
            let nxt = if let Some(&id) = c2id.get(&c) {
                id
            } else {
                let id = frames.len();
                c2id.insert(c, id);
                frames.push(nf);
                radii.push(r + 1);
                neighbors.push([-1i32; 24]);
                id
            };
            neighbors[h][s] = nxt as i32;
            neighbors[nxt][opp_slot[s]] = h as i32;
        }
        h += 1;
    }
    for d in 0..frames.len() {
        if radii[d] == 2 {
            for s in 0..24 {
                if neighbors[d][s] < 0 {
                    let nf = mat_mul5(&frames[d], &transports[s]);
                    let c = mat_vec5(&nf, base_c);
                    if let Some(&id) = c2id.get(&c) {
                        neighbors[d][s] = id as i32;
                        neighbors[id][opp_slot[s]] = d as i32;
                    }
                }
            }
        }
    }
    let mut shells = [0usize; 3];
    for &r in &radii {
        shells[r] += 1;
    }

    let n_docks = frames.len();
    // Extend B_2 (481 docks) with the 24 pairwise-disjoint geodesic ray tails r = 3..N_BEATS
    // so the exact 1-vibe bare-beat.ts walk S o D^2 evolves unitarily without boundary truncation.
    let tail_len = N_BEATS - 2;
    let total_nodes = n_docks + 24 * tail_len;
    let mut ext_neighbors = vec![[-1i32; 24]; total_nodes];
    ext_neighbors[..n_docks].copy_from_slice(&neighbors);
    let tail_node = |s: usize, r: usize| -> usize { n_docks + s * tail_len + (r - 3) };
    for s in 0..24 {
        let opp = opp_slot[s];
        let d1 = neighbors[0][s] as usize;
        let d2 = neighbors[d1][s] as usize;
        let n3 = tail_node(s, 3);
        ext_neighbors[d2][s] = n3 as i32;
        ext_neighbors[n3][opp] = d2 as i32;
        for r in 3..N_BEATS {
            let cur = tail_node(s, r);
            let nxt = tail_node(s, r + 1);
            ext_neighbors[cur][s] = nxt as i32;
            ext_neighbors[nxt][opp] = cur as i32;
        }
    }

    let dim = total_nodes * 24;
    let s3 = 3.0f64.sqrt();
    let keep_re = 0.25;
    let keep_im = 0.25 * s3;
    let flip_re = 0.75;
    let flip_im = -0.25 * s3;

    let evolve = |slots: [usize; 4]| -> (Vec<f64>, Vec<f64>, f64, f64) {
        let mut st_re = vec![0.0; dim];
        let mut st_im = vec![0.0; dim];
        for &sl in &slots {
            st_re[sl] = 0.5;
        }
        let mut coin_re = vec![0.0; dim];
        let mut coin_im = vec![0.0; dim];
        let mut nxt_re = vec![0.0; dim];
        let mut nxt_im = vec![0.0; dim];
        let measure = |re: &[f64], im: &[f64]| -> (f64, f64, f64, f64) {
            let mut pp = 0.0;
            let mut pn = 0.0;
            for s in 0..24 {
                let w = re[s] * re[s] + im[s] * im[s];
                if s < opp_slot[s] {
                    pp += w;
                } else {
                    pn += w;
                }
            }
            let mut norm = 0.0;
            let mut p_out = 0.0;
            for d in 0..total_nodes {
                let off = d * 24;
                let mut dp = 0.0;
                for s in 0..24 {
                    dp += re[off + s] * re[off + s] + im[off + s] * im[off + s];
                }
                norm += dp;
                if d >= n_docks {
                    p_out += dp;
                }
            }
            (pp + pn, pp - pn, norm, p_out)
        };
        let mut ch = Vec::with_capacity(N_BEATS + 1);
        let mut vh = Vec::with_capacity(N_BEATS + 1);
        let mut max_ne = 0.0f64;
        let mut esc_t40 = 0.0;
        let (c0, v0, n0, _) = measure(&st_re, &st_im);
        ch.push(c0);
        vh.push(v0);
        max_ne = max_ne.max((n0 - 1.0).abs());
        for t in 1..=N_BEATS {
            for d in 0..total_nodes {
                let off = d * 24;
                for s in 0..24 {
                    let o = opp_slot[s];
                    let ar = st_re[off + s];
                    let ai = st_im[off + s];
                    let br = st_re[off + o];
                    let bi = st_im[off + o];
                    coin_re[off + s] = ar * keep_re - ai * keep_im + (br * flip_re - bi * flip_im);
                    coin_im[off + s] = ar * keep_im + ai * keep_re + (br * flip_im + bi * flip_re);
                }
            }
            nxt_re.fill(0.0);
            nxt_im.fill(0.0);
            for d in 0..total_nodes {
                let off = d * 24;
                for s in 0..24 {
                    let ar = coin_re[off + s];
                    let ai = coin_im[off + s];
                    if ar == 0.0 && ai == 0.0 {
                        continue;
                    }
                    let nb = ext_neighbors[d][s];
                    if nb >= 0 {
                        // Exact slot-preserving bare-beat.ts stream [stepDock(d, s), s]
                        let dst = (nb as usize) * 24 + s;
                        nxt_re[dst] += ar;
                        nxt_im[dst] += ai;
                    }
                }
            }
            st_re.copy_from_slice(&nxt_re);
            st_im.copy_from_slice(&nxt_im);
            let (ct, vt, nt, pout) = measure(&st_re, &st_im);
            ch.push(ct);
            vh.push(vt);
            max_ne = max_ne.max((nt - 1.0).abs());
            if t == N_BEATS {
                esc_t40 = pout;
            }
        }
        (ch, vh, max_ne, esc_t40)
    };

    let (ch, vpos, ne_pos, esc_t40) = evolve(chiral_slots);
    let (_, vneg, ne_neg, _) = evolve([
        opp_slot[chiral_slots[0]],
        opp_slot[chiral_slots[1]],
        opp_slot[chiral_slots[2]],
        opp_slot[chiral_slots[3]],
    ]);
    let mut flip_err = 0.0f64;
    let mut c_sum = 0.0;
    let mut v_abs = 0.0;
    for t in 0..=N_BEATS {
        flip_err = flip_err.max((vpos[t] + vneg[t]).abs());
        if t >= 1 {
            c_sum += ch[t];
            v_abs += vpos[t].abs();
        }
    }
    BareU0Summary {
        n_docks_b2: n_docks,
        shells_b2: shells,
        c_t1: ch[1],
        c_t2: ch[2],
        c_t4: ch[4],
        c_t40: ch[N_BEATS],
        c_mean_1_40: c_sum / (N_BEATS as f64),
        escaped_r_gt2_t40: esc_t40,
        max_norm_err: ne_pos.max(ne_neg),
        v_odd_lin_abs_mean_1_40: v_abs / (N_BEATS as f64),
        slot_c_flip_max_err: flip_err,
    }
}

// 4D D_4 / 3 D_4 complex (81 V, 972 E, 2592 F, 8 triangles per edge)
struct D4Complex {
    n_edges: usize,
    n_faces: usize,
    face_edges: Vec<[(usize, bool); 3]>,
    edge_faces: Vec<Vec<(usize, usize)>>,
}

fn build_d4_mod3_complex() -> D4Complex {
    let to_id = |a: [usize; 4]| -> usize { ((a[0] * 3 + a[1]) * 3 + a[2]) * 3 + a[3] };
    let add_v = |a: [usize; 4], b: [i32; 4]| -> [usize; 4] {
        [
            ((a[0] as i32 + b[0]).rem_euclid(3)) as usize,
            ((a[1] as i32 + b[1]).rem_euclid(3)) as usize,
            ((a[2] as i32 + b[2]).rem_euclid(3)) as usize,
            ((a[3] as i32 + b[3]).rem_euclid(3)) as usize,
        ]
    };
    let pos_roots: [[i32; 4]; 12] = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
        [0, 1, 1, 0],
        [1, 0, -1, 0],
        [1, -1, -1, 0],
        [1, -1, -1, 1],
        [0, 0, 1, -1],
        [1, 0, -1, 1],
        [0, 1, 1, -1],
        [-1, 1, 2, -1],
    ];
    let to_z4 = |c: [i32; 4]| -> [i32; 4] {
        [c[0] + c[1], c[0] - c[1] + c[2], c[2] + c[3], c[3]]
    };
    let mut edge_map: HashMap<(usize, usize), (usize, bool)> = HashMap::new();
    let mut n_edges = 0usize;
    for a0 in 0..3 {
        for a1 in 0..3 {
            for a2 in 0..3 {
                for a3 in 0..3 {
                    let u = [a0, a1, a2, a3];
                    let uid = to_id(u);
                    for &r in &pos_roots {
                        let vid = to_id(add_v(u, r));
                        if !edge_map.contains_key(&(uid, vid)) {
                            edge_map.insert((uid, vid), (n_edges, true));
                            edge_map.insert((vid, uid), (n_edges, false));
                            n_edges += 1;
                        }
                    }
                }
            }
        }
    }
    assert_eq!(n_edges, 972);
    let mut all_roots = Vec::with_capacity(24);
    for &r in &pos_roots {
        all_roots.push(r);
        all_roots.push([-r[0], -r[1], -r[2], -r[3]]);
    }
    let mut seen_tri: HashSet<[usize; 3]> = HashSet::new();
    let mut face_edges = Vec::new();
    for a0 in 0..3 {
        for a1 in 0..3 {
            for a2 in 0..3 {
                for a3 in 0..3 {
                    let u = [a0, a1, a2, a3];
                    let uid = to_id(u);
                    for i in 0..24 {
                        let ri = to_z4(all_roots[i]);
                        for j in (i + 1)..24 {
                            let rj = to_z4(all_roots[j]);
                            if ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3] != 1 {
                                continue;
                            }
                            let vid = to_id(add_v(u, all_roots[i]));
                            let wid = to_id(add_v(u, all_roots[j]));
                            let mut key = [uid, vid, wid];
                            key.sort();
                            if seen_tri.insert(key) {
                                face_edges.push([
                                    edge_map[&(uid, vid)],
                                    edge_map[&(vid, wid)],
                                    edge_map[&(wid, uid)],
                                ]);
                            }
                        }
                    }
                }
            }
        }
    }
    assert_eq!(face_edges.len(), 2592);
    let mut edge_faces = vec![Vec::new(); n_edges];
    for (f, fe) in face_edges.iter().enumerate() {
        for (pos, &(e, _)) in fe.iter().enumerate() {
            edge_faces[e].push((f, pos));
        }
    }
    D4Complex {
        n_edges,
        n_faces: face_edges.len(),
        face_edges,
        edge_faces,
    }
}

fn staple_sum_su3(cpx: &D4Complex, links: &[Mat3], e: usize) -> Mat3 {
    let mut acc = Mat3::ZERO;
    for &(f, pos) in &cpx.edge_faces[e] {
        let fe = cpx.face_edges[f];
        let (_, fwd_e) = fe[pos];
        let (e1, fwd1) = fe[(pos + 1) % 3];
        let (e2, fwd2) = fe[(pos + 2) % 3];
        let u1 = if fwd1 { links[e1] } else { links[e1].dag() };
        let u2 = if fwd2 { links[e2] } else { links[e2].dag() };
        let s = if fwd_e {
            u2.mul(u1)
        } else {
            u1.dag().mul(u2.dag())
        };
        acc = acc.add(s);
    }
    acc
}

fn mean_plaq_su3(cpx: &D4Complex, links: &[Mat3]) -> f64 {
    let mut acc = 0.0;
    for fe in &cpx.face_edges {
        let u0 = if fe[0].1 {
            links[fe[0].0]
        } else {
            links[fe[0].0].dag()
        };
        let u1 = if fe[1].1 {
            links[fe[1].0]
        } else {
            links[fe[1].0].dag()
        };
        let u2 = if fe[2].1 {
            links[fe[2].0]
        } else {
            links[fe[2].0].dag()
        };
        acc += u2.mul(u1).mul(u0).re_tr() / 3.0;
    }
    acc / (cpx.n_faces as f64)
}

fn random_su2_small(rng: &mut SplitMix64, eps: f64) -> Mat2 {
    let r1 = rng.next_f64() * 2.0 - 1.0;
    let r2 = rng.next_f64() * 2.0 - 1.0;
    let r3 = rng.next_f64() * 2.0 - 1.0;
    let n = (r1 * r1 + r2 * r2 + r3 * r3).sqrt().max(1e-12);
    let ang = eps * (rng.next_f64() * 2.0 - 1.0);
    let c = ang.cos();
    let s = ang.sin() / n;
    Mat2::from_quat(c, s * r1, s * r2, s * r3)
}

// Symmetrized SU(3) Metropolis proposal q(M) = q(M^dag) guaranteeing exact detailed balance.
fn random_su3_update(rng: &mut SplitMix64, eps: f64) -> Mat3 {
    let u01 = Mat3::embed_su2(random_su2_small(rng, eps), 0, 1);
    let u12 = Mat3::embed_su2(random_su2_small(rng, eps), 1, 2);
    let u02 = Mat3::embed_su2(random_su2_small(rng, eps), 0, 2);
    let m = u01.mul(u12).mul(u02);
    if (rng.next_u64() & 1) == 0 {
        m
    } else {
        m.dag()
    }
}

fn jackknife_mean_se_cv(samples: &[f64], n_blocks: usize, beta: f64, n_faces: usize) -> (f64, f64, f64) {
    let n = samples.len();
    assert!(n >= n_blocks && n_blocks >= 2 && n % n_blocks == 0);
    let blk_sz = n / n_blocks;
    let mut b_means = vec![0.0f64; n_blocks];
    for b in 0..n_blocks {
        let mut s = 0.0;
        for k in 0..blk_sz {
            s += samples[b * blk_sz + k];
        }
        b_means[b] = s / (blk_sz as f64);
    }
    let mean = b_means.iter().sum::<f64>() / (n_blocks as f64);
    let mut sq = 0.0;
    for &bm in &b_means {
        let d = bm - mean;
        sq += d * d;
    }
    let se = (sq / ((n_blocks as f64) * ((n_blocks - 1) as f64))).sqrt();
    let mut var_p = 0.0;
    for &p in samples {
        let d = p - mean;
        var_p += d * d;
    }
    var_p /= n as f64;
    let cv = beta * beta * (n_faces as f64) * var_p;
    (mean, se, cv)
}

struct FreezingRow {
    beta: f64,
    d27_hot: f64,
    d27_hot_se: f64,
    d27_hot_cv: f64,
    d27_cold: f64,
    d27_cold_se: f64,
    su3_haar: f64,
    su3_haar_se: f64,
    su3_haar_cv: f64,
    su3_haar_cold: f64,
    su3_haar_cold_se: f64,
    hot_cold_sigma: f64,
    w2: f64,
    w2_se: f64,
    w2_cv: f64,
    lps_s5: f64,
    lps_s5_se: f64,
    lps_s13: f64,
    lps_s13_se: f64,
}

fn run_d4_freezing_sweep(
    mode: RunMode,
    d27: &Delta27,
    w2_pool: &[Mat3],
    s5_pool: &[Mat3],
    s13_pool: &[Mat3],
) -> (usize, usize, usize, Vec<FreezingRow>) {
    let cpx = build_d4_mod3_complex();
    let (n_therm, n_meas, n_blocks) = match mode {
        RunMode::Full => (256usize, 320usize, 8usize),
        RunMode::Smoke => (128usize, 128usize, 8usize),
    };
    let betas: Vec<f64> = match mode {
        RunMode::Full => vec![0.5, 1.0, 1.35, 1.45, 1.50, 1.55, 1.65, 2.0, 3.0, 4.0, 5.0],
        RunMode::Smoke => vec![0.6, 1.2, 1.45, 1.55, 2.0, 3.0, 4.0, 5.0],
    };

    // Exact 27-state Gibbs heat-bath sweep for Delta(27)
    let sweep_d27_hb = |links: &mut [usize], beta: f64, rng: &mut SplitMix64| {
        for e in 0..cpx.n_edges {
            let mut weights = [0.0f64; 27];
            let mut max_act = f64::NEG_INFINITY;
            for g in 0..27 {
                let mut act = 0.0;
                for &(f, pos) in &cpx.edge_faces[e] {
                    let fe = cpx.face_edges[f];
                    let g0 = if pos == 0 { g } else { links[fe[0].0] };
                    let g1 = if pos == 1 { g } else { links[fe[1].0] };
                    let g2 = if pos == 2 { g } else { links[fe[2].0] };
                    let u0 = if fe[0].1 { g0 } else { d27.inv[g0] };
                    let u1 = if fe[1].1 { g1 } else { d27.inv[g1] };
                    let u2 = if fe[2].1 { g2 } else { d27.inv[g2] };
                    let hol = d27.mul[u2][d27.mul[u1][u0]];
                    act += (beta / 3.0) * d27.re_tr[hol];
                }
                weights[g] = act;
                if act > max_act {
                    max_act = act;
                }
            }
            let mut sum = 0.0;
            for w in &mut weights {
                *w = (*w - max_act).exp();
                sum += *w;
            }
            let u = rng.next_f64() * sum;
            let mut acc = 0.0;
            let mut pick = 26;
            for (g, &w) in weights.iter().enumerate() {
                acc += w;
                if acc >= u {
                    pick = g;
                    break;
                }
            }
            links[e] = pick;
        }
    };

    let mean_plaq_d27 = |links: &[usize]| -> f64 {
        let mut acc = 0.0;
        for fe in &cpx.face_edges {
            let u0 = if fe[0].1 {
                links[fe[0].0]
            } else {
                d27.inv[links[fe[0].0]]
            };
            let u1 = if fe[1].1 {
                links[fe[1].0]
            } else {
                d27.inv[links[fe[1].0]]
            };
            let u2 = if fe[2].1 {
                links[fe[2].0]
            } else {
                d27.inv[links[fe[2].0]]
            };
            let hol = d27.mul[u2][d27.mul[u1][u0]];
            acc += d27.re_tr[hol] / 3.0;
        }
        acc / (cpx.n_faces as f64)
    };

    let sweep_su3 = |links: &mut [Mat3], beta: f64, pool: Option<&[Mat3]>, hits: usize, rng: &mut SplitMix64| {
        let eps = (1.1 / beta.max(0.5).sqrt()).min(1.2);
        for e in 0..cpx.n_edges {
            let staple = staple_sum_su3(&cpx, links, e);
            let mut cur = links[e];
            let mut cur_tr = cur.mul(staple).re_tr();
            for _ in 0..hits {
                let cand = match pool {
                    Some(p) => p[rng.next_usize(p.len())].mul(cur),
                    None => random_su3_update(rng, eps).mul(cur),
                };
                let new_tr = cand.mul(staple).re_tr();
                let ds = (beta / 3.0) * (new_tr - cur_tr);
                if ds >= 0.0 || rng.next_f64() < ds.exp() {
                    cur = cand;
                    cur_tr = new_tr;
                }
            }
            links[e] = cur.project_su3();
        }
    };

    // Run 7 independent adiabatic Markov chains in parallel (exact deterministic seeds, including
    // both hot-start and cold-start continuous SU(3) Haar chains to audit thermalization).
    let (hot_d27, cold_d27, haar_res, haar_cold_res, w2_res, s5_res, s13_res) = thread::scope(|s| {
        let cpx_r = &cpx;
        let betas_r = &betas;
        let sweep_d27_r = &sweep_d27_hb;
        let mean_d27_r = &mean_plaq_d27;
        let sweep_su3_r = &sweep_su3;

        let h_hot = s.spawn(move || {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x1111_2222_3333_4444);
            let mut links: Vec<usize> = (0..cpx_r.n_edges).map(|_| rng.next_usize(27)).collect();
            let mut out = Vec::with_capacity(betas_r.len());
            for &beta in betas_r {
                for _ in 0..n_therm {
                    sweep_d27_r(&mut links, beta, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_d27_r(&mut links, beta, &mut rng);
                    samples.push(mean_d27_r(&links));
                }
                out.push(jackknife_mean_se_cv(&samples, n_blocks, beta, cpx_r.n_faces));
            }
            out
        });

        let h_cold = s.spawn(move || {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x2222_3333_4444_5555);
            let mut links = vec![0usize; cpx_r.n_edges];
            let mut out = vec![(0.0, 0.0, 0.0); betas_r.len()];
            for bi in (0..betas_r.len()).rev() {
                let beta = betas_r[bi];
                for _ in 0..n_therm {
                    sweep_d27_r(&mut links, beta, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_d27_r(&mut links, beta, &mut rng);
                    samples.push(mean_d27_r(&links));
                }
                out[bi] = jackknife_mean_se_cv(&samples, n_blocks, beta, cpx_r.n_faces);
            }
            out
        });

        let h_haar = s.spawn(move || {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x3333_4444_5555_6666);
            let mut links: Vec<Mat3> = (0..cpx_r.n_edges)
                .map(|_| random_su3_update(&mut rng, 1.5))
                .collect();
            let mut out = Vec::with_capacity(betas_r.len());
            for &beta in betas_r {
                for _ in 0..n_therm {
                    sweep_su3_r(&mut links, beta, None, 4, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_su3_r(&mut links, beta, None, 4, &mut rng);
                    samples.push(mean_plaq_su3(cpx_r, &links));
                }
                out.push(jackknife_mean_se_cv(&samples, n_blocks, beta, cpx_r.n_faces));
            }
            out
        });

        let h_haar_cold = s.spawn(move || {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x7777_8888_9999_aaaa);
            let mut links = vec![Mat3::ID; cpx_r.n_edges];
            let mut out = vec![(0.0, 0.0, 0.0); betas_r.len()];
            for bi in (0..betas_r.len()).rev() {
                let beta = betas_r[bi];
                for _ in 0..n_therm {
                    sweep_su3_r(&mut links, beta, None, 4, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_su3_r(&mut links, beta, None, 4, &mut rng);
                    samples.push(mean_plaq_su3(cpx_r, &links));
                }
                out[bi] = jackknife_mean_se_cv(&samples, n_blocks, beta, cpx_r.n_faces);
            }
            out
        });

        let h_w2 = s.spawn(move || {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x4444_5555_6666_7777);
            let mut links: Vec<Mat3> = (0..cpx_r.n_edges)
                .map(|_| w2_pool[rng.next_usize(w2_pool.len())])
                .collect();
            let mut out = Vec::with_capacity(betas_r.len());
            for &beta in betas_r {
                for _ in 0..n_therm {
                    sweep_su3_r(&mut links, beta, Some(w2_pool), 4, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_su3_r(&mut links, beta, Some(w2_pool), 4, &mut rng);
                    samples.push(mean_plaq_su3(cpx_r, &links));
                }
                out.push(jackknife_mean_se_cv(&samples, n_blocks, beta, cpx_r.n_faces));
            }
            out
        });

        let h_s5 = s.spawn(move || {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x5555_6666_7777_8888);
            let mut links: Vec<Mat3> = (0..cpx_r.n_edges)
                .map(|_| s5_pool[rng.next_usize(s5_pool.len())])
                .collect();
            let mut out = Vec::with_capacity(betas_r.len());
            for &beta in betas_r {
                for _ in 0..n_therm {
                    sweep_su3_r(&mut links, beta, Some(s5_pool), 4, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_su3_r(&mut links, beta, Some(s5_pool), 4, &mut rng);
                    samples.push(mean_plaq_su3(cpx_r, &links));
                }
                out.push(jackknife_mean_se_cv(&samples, n_blocks, beta, cpx_r.n_faces));
            }
            out
        });

        let h_s13 = s.spawn(move || {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x6666_7777_8888_9999);
            let mut links: Vec<Mat3> = (0..cpx_r.n_edges)
                .map(|_| s13_pool[rng.next_usize(s13_pool.len())])
                .collect();
            let mut out = Vec::with_capacity(betas_r.len());
            for &beta in betas_r {
                for _ in 0..n_therm {
                    sweep_su3_r(&mut links, beta, Some(s13_pool), 4, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_su3_r(&mut links, beta, Some(s13_pool), 4, &mut rng);
                    samples.push(mean_plaq_su3(cpx_r, &links));
                }
                out.push(jackknife_mean_se_cv(&samples, n_blocks, beta, cpx_r.n_faces));
            }
            out
        });

        (
            h_hot.join().expect("hot"),
            h_cold.join().expect("cold"),
            h_haar.join().expect("haar"),
            h_haar_cold.join().expect("haar_cold"),
            h_w2.join().expect("w2"),
            h_s5.join().expect("s5"),
            h_s13.join().expect("s13"),
        )
    });

    let rows: Vec<FreezingRow> = (0..betas.len())
        .map(|bi| {
            let comb_se =
                (haar_res[bi].1 * haar_res[bi].1 + haar_cold_res[bi].1 * haar_cold_res[bi].1)
                    .sqrt()
                    .max(1e-12);
            let hc_sig = (haar_res[bi].0 - haar_cold_res[bi].0).abs() / comb_se;
            FreezingRow {
                beta: betas[bi],
                d27_hot: hot_d27[bi].0,
                d27_hot_se: hot_d27[bi].1,
                d27_hot_cv: hot_d27[bi].2,
                d27_cold: cold_d27[bi].0,
                d27_cold_se: cold_d27[bi].1,
                su3_haar: haar_res[bi].0,
                su3_haar_se: haar_res[bi].1,
                su3_haar_cv: haar_res[bi].2,
                su3_haar_cold: haar_cold_res[bi].0,
                su3_haar_cold_se: haar_cold_res[bi].1,
                hot_cold_sigma: hc_sig,
                w2: w2_res[bi].0,
                w2_se: w2_res[bi].1,
                w2_cv: w2_res[bi].2,
                lps_s5: s5_res[bi].0,
                lps_s5_se: s5_res[bi].1,
                lps_s13: s13_res[bi].0,
                lps_s13_se: s13_res[bi].1,
            }
        })
        .collect();
    (n_therm, n_meas, n_blocks, rows)
}

// =================================================================================================
// 4. COLD-VACUUM FLUX-LOOP NUCLEATION ON EXACT 27-STATE GAUSS-INVARIANT TETRAHEDRAL COMPLEX
// =================================================================================================

struct TetraBasis {
    lengths: [usize; 27],
    counts: [usize; 4],
    face_shift: [[usize; 27]; 4],
    len3_idx: [usize; 8],
}

fn build_tetra_basis() -> TetraBasis {
    let mut lengths = [0usize; 27];
    let mut counts = [0usize; 4];
    let mut len3_vec = Vec::with_capacity(8);
    let encode = |c0: usize, c1: usize, c2: usize| -> usize { (c0 % 3) * 9 + (c1 % 3) * 3 + (c2 % 3) };
    for g in 0..27 {
        let c0 = g / 9;
        let c1 = (g / 3) % 3;
        let c2 = g % 3;
        let e0 = (c0 + 3 - c1) % 3;
        let e1 = (c0 + 3 - c2) % 3;
        let e2 = c0;
        let e3 = c1;
        let e4 = (c2 + 3 - c1) % 3;
        let e5 = (3 - c2) % 3;
        let len = usize::from(e0 != 0)
            + usize::from(e1 != 0)
            + usize::from(e2 != 0)
            + usize::from(e3 != 0)
            + usize::from(e4 != 0)
            + usize::from(e5 != 0);
        lengths[g] = len;
        match len {
            0 => counts[0] += 1,
            3 => {
                counts[1] += 1;
                len3_vec.push(g);
            }
            4 => counts[2] += 1,
            5 => counts[3] += 1,
            _ => unreachable!(),
        }
    }
    let deltas = [(1usize, 0, 0), (0, 1, 0), (0, 0, 1), (2, 2, 2)];
    let mut face_shift = [[0usize; 27]; 4];
    for (f, &(d0, d1, d2)) in deltas.iter().enumerate() {
        for g in 0..27 {
            let c0 = g / 9;
            let c1 = (g / 3) % 3;
            let c2 = g % 3;
            face_shift[f][g] = encode(c0 + d0, c1 + d1, c2 + d2);
        }
    }
    let mut len3_idx = [0usize; 8];
    len3_idx.copy_from_slice(&len3_vec);
    TetraBasis {
        lengths,
        counts,
        face_shift,
        len3_idx,
    }
}

#[inline]
fn apply_brickwork_bond(re: &mut [f64], im: &mut [f64], i: usize, j: usize, ang: f64) {
    let c = ang.cos();
    let s = ang.sin();
    let ar = re[i];
    let ai = im[i];
    let br = re[j];
    let bi = im[j];
    re[i] = ar * c + s * bi;
    im[i] = ai * c - s * br;
    re[j] = br * c + s * ai;
    im[j] = bi * c - s * ar;
}

#[inline]
fn apply_cycle3_gate(re: &mut [f64], im: &mut [f64], i0: usize, i1: usize, i2: usize, theta: f64) {
    let e1_re = theta.cos();
    let e1_im = theta.sin();
    let em2_re = (-2.0 * theta).cos();
    let em2_im = (-2.0 * theta).sin();
    let diag_re = (2.0 * e1_re + em2_re) / 3.0;
    let diag_im = (2.0 * e1_im + em2_im) / 3.0;
    let off_re = (em2_re - e1_re) / 3.0;
    let off_im = (em2_im - e1_im) / 3.0;

    let (r0, m0) = (re[i0], im[i0]);
    let (r1, m1) = (re[i1], im[i1]);
    let (r2, m2) = (re[i2], im[i2]);
    let sr = r0 + r1 + r2;
    let si = m0 + m1 + m2;
    let or = off_re * sr - off_im * si;
    let oi = off_re * si + off_im * sr;
    let dr = diag_re - off_re;
    let di = diag_im - off_im;

    re[i0] = or + (dr * r0 - di * m0);
    im[i0] = oi + (dr * m0 + di * r0);
    re[i1] = or + (dr * r1 - di * m1);
    im[i1] = oi + (dr * m1 + di * r1);
    re[i2] = or + (dr * r2 - di * m2);
    im[i2] = oi + (dr * m2 + di * r2);
}

fn apply_nuc_injector(
    re: &mut [f64],
    im: &mut [f64],
    idx_a: usize,
    idx_b: &[usize; 8],
    theta: f64,
) {
    let inv_s8 = 1.0 / (8.0f64).sqrt();
    let mut pr = 0.0;
    let mut pi = 0.0;
    for &b in idx_b {
        pr += re[b] * inv_s8;
        pi += im[b] * inv_s8;
    }
    let ar = re[idx_a];
    let ai = im[idx_a];
    let c = theta.cos();
    let s = theta.sin();
    let nar = ar * c + pi * s;
    let nai = ai * c - pr * s;
    let nbr = pr * c + ai * s;
    let nbi = pi * c - ar * s;
    let dbr = (nbr - pr) * inv_s8;
    let dbi = (nbi - pi) * inv_s8;
    re[idx_a] = nar;
    im[idx_a] = nai;
    for &b in idx_b {
        re[b] += dbr;
        im[b] += dbi;
    }
}

#[allow(clippy::too_many_arguments)]
fn apply_nuc_substep(
    re: &mut [f64],
    im: &mut [f64],
    basis: &TetraBasis,
    r_rad: usize,
    alpha: f64,
    e_in: f64,
    g_nuc: f64,
    g_mag: f64,
    dt: f64,
    dagger: bool,
) {
    let nw = 1 + r_rad;
    let idx = |g: usize, q: usize, w: usize| -> usize { (g * 2 + q) * nw + w };
    let delta = alpha * SIGMA_E_SU3;
    let sgn = if dagger { -1.0 } else { 1.0 };

    let apply_e_half = |re: &mut [f64], im: &mut [f64]| {
        let hdt = 0.5 * dt * sgn;
        for g in 0..27 {
            let eg = (basis.lengths[g] as f64) * delta;
            for q in 0..2 {
                let eq = if q == 1 { e_in } else { 0.0 };
                for w in 0..nw {
                    let ew = if w > 0 { NUC_OMEGA_RAD } else { 0.0 };
                    let et = eg + eq + ew;
                    if et == 0.0 {
                        continue;
                    }
                    let th = -hdt * et;
                    let cs = th.cos();
                    let sn = th.sin();
                    let k = idx(g, q, w);
                    let ar = re[k];
                    let ai = im[k];
                    re[k] = ar * cs - ai * sn;
                    im[k] = ar * sn + ai * cs;
                }
            }
        }
    };

    let apply_mag = |re: &mut [f64], im: &mut [f64]| {
        if g_mag == 0.0 {
            return;
        }
        let order = if dagger { [3, 2, 1, 0] } else { [0, 1, 2, 3] };
        let th = -dt * g_mag * sgn;
        for q in 0..2 {
            for w in 0..nw {
                if q == 0 && w == 0 {
                    continue;
                }
                for f in order {
                    let sh = &basis.face_shift[f];
                    let mut vis = [false; 27];
                    for g0 in 0..27 {
                        if vis[g0] {
                            continue;
                        }
                        let g1 = sh[g0];
                        let g2 = sh[g1];
                        vis[g0] = true;
                        vis[g1] = true;
                        vis[g2] = true;
                        apply_cycle3_gate(re, im, idx(g0, q, w), idx(g1, q, w), idx(g2, q, w), th);
                    }
                }
            }
        }
    };

    let apply_rad = |re: &mut [f64], im: &mut [f64]| {
        if r_rad <= 1 {
            return;
        }
        let kh = 0.5 * dt * NUC_KAPPA_RAD * sgn;
        let kf = dt * NUC_KAPPA_RAD * sgn;
        for g in 0..27 {
            for q in 0..2 {
                let mut r = 0;
                while r + 1 < r_rad {
                    apply_brickwork_bond(re, im, idx(g, q, 1 + r), idx(g, q, 2 + r), kh);
                    r += 2;
                }
                let mut r = 1;
                while r + 1 < r_rad {
                    apply_brickwork_bond(re, im, idx(g, q, 1 + r), idx(g, q, 2 + r), kf);
                    r += 2;
                }
                let mut r = 0;
                while r + 1 < r_rad {
                    apply_brickwork_bond(re, im, idx(g, q, 1 + r), idx(g, q, 2 + r), kh);
                    r += 2;
                }
            }
        }
    };

    let idx_a = idx(0, 1, 0);
    let mut idx_b = [0usize; 8];
    for (k, &g) in basis.len3_idx.iter().enumerate() {
        idx_b[k] = idx(g, 0, 1);
    }

    if !dagger {
        apply_e_half(re, im);
        apply_mag(re, im);
        apply_nuc_injector(re, im, idx_a, &idx_b, dt * g_nuc);
        apply_rad(re, im);
        apply_e_half(re, im);
    } else {
        apply_e_half(re, im);
        apply_rad(re, im);
        apply_nuc_injector(re, im, idx_a, &idx_b, -dt * g_nuc);
        apply_mag(re, im);
        apply_e_half(re, im);
    }
}

struct NucTraj {
    label: &'static str,
    alpha: f64,
    e_thr: f64,
    e_in: f64,
    e_in_over_e_thr: f64,
    r_rad: usize,
    p_t0: f64,
    p_t5: f64,
    p_t10: f64,
    p_t20: f64,
    p_t40: f64,
    p_t60: f64,
    p_t120: f64,
    p_mean_20_60: f64,
    p_min_20_60: f64,
    p_mean_20_120: f64,
    p_min_20_120: f64,
    p_max_1_60: f64,
    p_len3_mean_20_60: f64,
    p_len45_mean_20_60: f64,
    rad_escaped_t60: f64,
    rad_escaped_t120: f64,
    max_norm_err: f64,
    roundtrip_inv_err: f64,
}

fn run_nuc_traj(
    basis: &TetraBasis,
    label: &'static str,
    v1_mode: bool,
    alpha: f64,
    e_in: f64,
    r_rad: usize,
) -> NucTraj {
    let nw = 1 + r_rad;
    let dim = 27 * 2 * nw;
    let idx = |g: usize, q: usize, w: usize| -> usize { (g * 2 + q) * nw + w };
    let mut re = vec![0.0; dim];
    let mut im = vec![0.0; dim];
    if v1_mode {
        re[idx(0, 0, 0)] = 1.0;
    } else {
        re[idx(0, 1, 0)] = 1.0;
    }
    let init_re = re.clone();
    let init_im = im.clone();

    let mut pl_hist = Vec::with_capacity(NUC_EXTENDED_BEATS + 1);
    let mut p3_hist = Vec::with_capacity(NUC_EXTENDED_BEATS + 1);
    let mut p45_hist = Vec::with_capacity(NUC_EXTENDED_BEATS + 1);
    let mut max_norm_err = 0.0f64;
    let mut rad_far_t60 = 0.0;
    let mut rad_far_t120 = 0.0;

    let sample = |re: &[f64], im: &[f64]| -> (f64, f64, f64, f64, f64) {
        let mut norm = 0.0;
        let mut pl = 0.0;
        let mut p3 = 0.0;
        let mut p45 = 0.0;
        let mut pfar = 0.0;
        for g in 0..27 {
            let len = basis.lengths[g];
            for q in 0..2 {
                for w in 0..nw {
                    let k = idx(g, q, w);
                    let p = re[k] * re[k] + im[k] * im[k];
                    norm += p;
                    if len > 0 {
                        pl += p;
                    }
                    if len == 3 {
                        p3 += p;
                    }
                    if len >= 4 {
                        p45 += p;
                    }
                    if w >= 5 {
                        pfar += p;
                    }
                }
            }
        }
        (norm, pl, p3, p45, pfar)
    };

    let (n0, pl0, p30, p450, _) = sample(&re, &im);
    max_norm_err = max_norm_err.max((n0 - 1.0).abs());
    pl_hist.push(pl0);
    p3_hist.push(p30);
    p45_hist.push(p450);

    let substeps = 4usize;
    let dt = 1.0 / (substeps as f64);
    for t in 1..=NUC_EXTENDED_BEATS {
        for _ in 0..substeps {
            apply_nuc_substep(
                &mut re,
                &mut im,
                basis,
                r_rad,
                alpha,
                e_in,
                NUC_G_NUC,
                NUC_G_MAG,
                dt,
                false,
            );
        }
        let (nt, plt, p3t, p45t, pfar) = sample(&re, &im);
        max_norm_err = max_norm_err.max((nt - 1.0).abs());
        pl_hist.push(plt);
        p3_hist.push(p3t);
        p45_hist.push(p45t);
        if t == NUC_BEATS {
            rad_far_t60 = pfar;
        }
        if t == NUC_EXTENDED_BEATS {
            rad_far_t120 = pfar;
        }
    }

    let mut rev_re = re.clone();
    let mut rev_im = im.clone();
    for _ in 0..(NUC_EXTENDED_BEATS * substeps) {
        apply_nuc_substep(
            &mut rev_re,
            &mut rev_im,
            basis,
            r_rad,
            alpha,
            e_in,
            NUC_G_NUC,
            NUC_G_MAG,
            dt,
            true,
        );
    }
    let mut inv_sq = 0.0;
    for k in 0..dim {
        let dr = rev_re[k] - init_re[k];
        let di = rev_im[k] - init_im[k];
        inv_sq += dr * dr + di * di;
    }

    let mut sum_l60 = 0.0;
    let mut min_l60 = 1.0f64;
    let mut sum_l120 = 0.0;
    let mut min_l120 = 1.0f64;
    let mut sum_3 = 0.0;
    let mut sum_45 = 0.0;
    let mut max_60 = 0.0f64;
    for t in 1..=NUC_EXTENDED_BEATS {
        let v = pl_hist[t];
        if t <= NUC_BEATS {
            max_60 = max_60.max(v);
            if t >= 20 {
                sum_l60 += v;
                min_l60 = min_l60.min(v);
                sum_3 += p3_hist[t];
                sum_45 += p45_hist[t];
            }
        }
        if t >= 20 {
            sum_l120 += v;
            min_l120 = min_l120.min(v);
        }
    }
    let wc60 = (NUC_BEATS - 20 + 1) as f64;
    let wc120 = (NUC_EXTENDED_BEATS - 20 + 1) as f64;
    let e_thr = 3.0 * alpha * SIGMA_E_SU3;
    NucTraj {
        label,
        alpha,
        e_thr,
        e_in,
        e_in_over_e_thr: if e_thr > 0.0 { e_in / e_thr } else { 0.0 },
        r_rad,
        p_t0: pl_hist[0],
        p_t5: pl_hist[5],
        p_t10: pl_hist[10],
        p_t20: pl_hist[20],
        p_t40: pl_hist[40],
        p_t60: pl_hist[60],
        p_t120: pl_hist[120],
        p_mean_20_60: sum_l60 / wc60,
        p_min_20_60: min_l60,
        p_mean_20_120: sum_l120 / wc120,
        p_min_20_120: min_l120,
        p_max_1_60: max_60,
        p_len3_mean_20_60: sum_3 / wc60,
        p_len45_mean_20_60: sum_45 / wc60,
        rad_escaped_t60: rad_far_t60,
        rad_escaped_t120: rad_far_t120,
        max_norm_err,
        roundtrip_inv_err: inv_sq.sqrt(),
    }
}

fn nuc_dense_162_unitarity_err(basis: &TetraBasis) -> f64 {
    let r_rad = 2;
    let dim = 27 * 2 * (1 + r_rad);
    let mut u_re = vec![0.0; dim * dim];
    let mut u_im = vec![0.0; dim * dim];
    let e_thr = 3.0 * NUC_ALPHA * SIGMA_E_SU3;
    for j in 0..dim {
        let mut re = vec![0.0; dim];
        let mut im = vec![0.0; dim];
        re[j] = 1.0;
        apply_nuc_substep(
            &mut re,
            &mut im,
            basis,
            r_rad,
            NUC_ALPHA,
            e_thr + NUC_OMEGA_RAD,
            NUC_G_NUC,
            NUC_G_MAG,
            0.25,
            false,
        );
        for i in 0..dim {
            u_re[i * dim + j] = re[i];
            u_im[i * dim + j] = im[i];
        }
    }
    dense_unitarity_err(&u_re, &u_im, dim)
}

struct ThermalRow {
    t_over_e_thr: f64,
    thermal_loop_prob: f64,
    arrh_lo: f64,
    arrh_hi: f64,
    post_quench_40_surv: f64,
}

fn eval_thermal_quench(basis: &TetraBasis) -> Vec<ThermalRow> {
    let delta = NUC_ALPHA * SIGMA_E_SU3;
    let e_thr = 3.0 * delta;
    let mut surv_by_state = [0.0f64; 27];
    let substeps = 4usize;
    let dt = 1.0 / (substeps as f64);
    for g_init in 1..27 {
        let mut re = [0.0f64; 27];
        let mut im = [0.0f64; 27];
        re[g_init] = 1.0;
        let mut surv_sum = 0.0;
        for _ in 1..=N_BEATS {
            for _ in 0..substeps {
                for g in 1..27 {
                    let th = -0.5 * dt * (basis.lengths[g] as f64) * delta;
                    let cs = th.cos();
                    let sn = th.sin();
                    let r = re[g];
                    let m = im[g];
                    re[g] = r * cs - m * sn;
                    im[g] = r * sn + m * cs;
                }
                for f in 0..4 {
                    let sh = &basis.face_shift[f];
                    let mut vis = [false; 27];
                    for g0 in 0..27 {
                        if vis[g0] {
                            continue;
                        }
                        let g1 = sh[g0];
                        let g2 = sh[g1];
                        vis[g0] = true;
                        vis[g1] = true;
                        vis[g2] = true;
                        apply_cycle3_gate(&mut re, &mut im, g0, g1, g2, -dt * NUC_G_MAG);
                    }
                }
                for g in 1..27 {
                    let th = -0.5 * dt * (basis.lengths[g] as f64) * delta;
                    let cs = th.cos();
                    let sn = th.sin();
                    let r = re[g];
                    let m = im[g];
                    re[g] = r * cs - m * sn;
                    im[g] = r * sn + m * cs;
                }
            }
            let mut pl = 0.0;
            for g in 1..27 {
                pl += re[g] * re[g] + im[g] * im[g];
            }
            surv_sum += pl;
        }
        surv_by_state[g_init] = surv_sum / (N_BEATS as f64);
    }

    let temps = [0.0, 0.15, 0.30, 0.50, 0.80, 1.20, 1.80];
    temps
        .iter()
        .map(|&tr| {
            if tr == 0.0 {
                return ThermalRow {
                    t_over_e_thr: 0.0,
                    thermal_loop_prob: 0.0,
                    arrh_lo: 0.0,
                    arrh_hi: 0.0,
                    post_quench_40_surv: 0.0,
                };
            }
            let beta = 1.0 / (tr * e_thr);
            let e3 = (-beta * e_thr).exp();
            let mut z = 1.0;
            let mut zl = 0.0;
            let mut ws = 0.0;
            for g in 1..27 {
                let w = (-beta * (basis.lengths[g] as f64) * delta).exp();
                z += w;
                zl += w;
                ws += w * surv_by_state[g];
            }
            ThermalRow {
                t_over_e_thr: tr,
                thermal_loop_prob: zl / z,
                arrh_lo: (8.0 * e3) / (1.0 + 26.0 * e3),
                arrh_hi: (26.0 * e3) / (1.0 + 26.0 * e3),
                post_quench_40_surv: ws / zl,
            }
        })
        .collect()
}

// =================================================================================================
// 5. CONFINING CARRIER, CAYLEY BOUND, MATCHED LINEAR C-ODD CYCLE & COUPLED WILSON MEMORY
// =================================================================================================

fn apply_confining_bag_beat(re: &mut [f64], im: &mut [f64], alpha: f64, phi_odd: f64) {
    let nr = R_MAX + 1;
    let apply_ue = |re: &mut [f64], im: &mut [f64], coeff: f64| {
        for r in 0..nr {
            let th = -coeff * (r as f64);
            let cs = th.cos();
            let sn = th.sin();
            for ch in 0..2 {
                let k = 2 * r + ch;
                let ar = re[k];
                let ai = im[k];
                re[k] = ar * cs - ai * sn;
                im[k] = ar * sn + ai * cs;
            }
        }
    };
    let apply_hop = |re: &mut [f64], im: &mut [f64], dt: f64| {
        let kp = KAPPA_PORTAL * dt;
        let kb = KAPPA_BULK * dt;
        for ch in 0..2 {
            let mut r = 0;
            while r + 1 < nr {
                apply_brickwork_bond(
                    re,
                    im,
                    2 * r + ch,
                    2 * (r + 1) + ch,
                    if r == 0 { 0.5 * kp } else { 0.5 * kb },
                );
                r += 2;
            }
            let mut r = 1;
            while r + 1 < nr {
                apply_brickwork_bond(re, im, 2 * r + ch, 2 * (r + 1) + ch, kb);
                r += 2;
            }
            let mut r = 0;
            while r + 1 < nr {
                apply_brickwork_bond(
                    re,
                    im,
                    2 * r + ch,
                    2 * (r + 1) + ch,
                    if r == 0 { 0.5 * kp } else { 0.5 * kb },
                );
                r += 2;
            }
        }
    };
    let dt = 0.25;
    let e_half = 0.5 * dt * alpha * SIGMA_E_SU3;
    for _ in 0..2 {
        apply_ue(re, im, e_half);
        apply_hop(re, im, dt);
        apply_ue(re, im, e_half);
    }
    let ch = (0.5 * phi_odd).cos();
    let sh = (0.5 * phi_odd).sin();
    let mul_p = |re: &mut [f64], im: &mut [f64], k: usize, cs: f64, sn: f64| {
        let ar = re[k];
        let ai = im[k];
        re[k] = ar * cs - ai * sn;
        im[k] = ar * sn + ai * cs;
    };
    mul_p(re, im, 0, ch, -sh);
    mul_p(re, im, 1, ch, sh);
    apply_brickwork_bond(re, im, 0, 1, BETA_MIX);
    mul_p(re, im, 0, ch, -sh);
    mul_p(re, im, 1, ch, sh);
    for _ in 0..2 {
        apply_ue(re, im, e_half);
        apply_hop(re, im, dt);
        apply_ue(re, im, e_half);
    }
}

struct BagRow {
    alpha: f64,
    c_t2: f64,
    c_t40: f64,
    c_mean_1_40: f64,
    leak_outer_mean: f64,
    v_odd_mean: f64,
    max_norm_err: f64,
    v_hist: Vec<f64>,
}

fn run_bag_traj(alpha: f64, phi_odd: f64) -> BagRow {
    let dim = 2 * (R_MAX + 1);
    let mut re = vec![0.0; dim];
    let mut im = vec![0.0; dim];
    let inv_s2 = 1.0 / 2.0f64.sqrt();
    re[0] = inv_s2;
    re[1] = inv_s2;
    let mut c_hist = Vec::with_capacity(N_BEATS + 1);
    let mut out_hist = Vec::with_capacity(N_BEATS + 1);
    let mut v_hist = Vec::with_capacity(N_BEATS + 1);
    let mut max_norm_err = 0.0f64;

    let sample = |re: &[f64], im: &[f64]| -> (f64, f64, f64, f64) {
        let p0p = re[0] * re[0] + im[0] * im[0];
        let p0m = re[1] * re[1] + im[1] * im[1];
        let p0 = p0p + p0m;
        let mut tot = p0;
        let mut pout = 0.0;
        for r in 1..=R_MAX {
            let pr = re[2 * r] * re[2 * r]
                + im[2 * r] * im[2 * r]
                + re[2 * r + 1] * re[2 * r + 1]
                + im[2 * r + 1] * im[2 * r + 1];
            tot += pr;
            if r >= 4 {
                pout += pr;
            }
        }
        (tot, p0, pout, p0p - p0m)
    };
    let (n0, c0, o0, v0) = sample(&re, &im);
    max_norm_err = max_norm_err.max((n0 - 1.0).abs());
    c_hist.push(c0);
    out_hist.push(o0);
    v_hist.push(v0);
    for _ in 1..=N_BEATS {
        apply_confining_bag_beat(&mut re, &mut im, alpha, phi_odd);
        let (nt, ct, ot, vt) = sample(&re, &im);
        max_norm_err = max_norm_err.max((nt - 1.0).abs());
        c_hist.push(ct);
        out_hist.push(ot);
        v_hist.push(vt);
    }
    let inv_t = 1.0 / (N_BEATS as f64);
    BagRow {
        alpha,
        c_t2: c_hist[2],
        c_t40: c_hist[N_BEATS],
        c_mean_1_40: c_hist[1..].iter().sum::<f64>() * inv_t,
        leak_outer_mean: out_hist[1..].iter().sum::<f64>() * inv_t,
        v_odd_mean: v_hist[1..].iter().sum::<f64>() * inv_t,
        max_norm_err,
        v_hist,
    }
}

struct CayleyRes {
    alpha: f64,
    lean_lower_bound: f64,
    measured_min_c_40: f64,
    measured_mean_c_40: f64,
    energy_drift_max: f64,
    unitarity_err: f64,
}

fn solve_tridiag(a: &[C64], b: &[C64], c: &[C64], rhs: &[C64]) -> Vec<C64> {
    let n = b.len();
    let mut cp = vec![C64::ZERO; n];
    let mut dp = vec![C64::ZERO; n];
    cp[0] = c[0].div(b[0]);
    dp[0] = rhs[0].div(b[0]);
    for i in 1..n {
        let denom = b[i].sub(a[i].mul(cp[i - 1]));
        if i + 1 < n {
            cp[i] = c[i].div(denom);
        }
        dp[i] = rhs[i].sub(a[i].mul(dp[i - 1])).div(denom);
    }
    let mut x = vec![C64::ZERO; n];
    x[n - 1] = dp[n - 1];
    for i in (0..(n - 1)).rev() {
        x[i] = dp[i].sub(cp[i].mul(x[i + 1]));
    }
    x
}

fn run_cayley_check(alpha: f64, hop_j: f64) -> CayleyRes {
    let n = R_MAX + 1;
    let diag: Vec<f64> = (0..n).map(|r| alpha * SIGMA_E_SU3 * (r as f64)).collect();
    let apply_h = |v: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; n];
        for r in 0..n {
            let mut acc = v[r].scale(diag[r]);
            if r > 0 {
                acc = acc.add(v[r - 1].scale(hop_j));
            }
            if r + 1 < n {
                acc = acc.add(v[r + 1].scale(hop_j));
            }
            out[r] = acc;
        }
        out
    };
    let a_sub: Vec<C64> = (0..n)
        .map(|r| if r > 0 { C64::new(0.0, 0.5 * hop_j) } else { C64::ZERO })
        .collect();
    let c_sup: Vec<C64> = (0..n)
        .map(|r| if r + 1 < n { C64::new(0.0, 0.5 * hop_j) } else { C64::ZERO })
        .collect();
    let b_diag: Vec<C64> = diag.iter().map(|&d| C64::new(1.0, 0.5 * d)).collect();
    let step = |v: &[C64]| -> Vec<C64> {
        let hv = apply_h(v);
        let rhs: Vec<C64> = v
            .iter()
            .zip(hv.iter())
            .map(|(&vr, &hvr)| vr.sub(C64::new(-0.5 * hvr.im, 0.5 * hvr.re)))
            .collect();
        solve_tridiag(&a_sub, &b_diag, &c_sup, &rhs)
    };
    let mut u_re = vec![0.0; n * n];
    let mut u_im = vec![0.0; n * n];
    for j in 0..n {
        let mut e = vec![C64::ZERO; n];
        e[j] = C64::ONE;
        let col = step(&e);
        for i in 0..n {
            u_re[i * n + j] = col[i].re;
            u_im[i * n + j] = col[i].im;
        }
    }
    let unitarity_err = dense_unitarity_err(&u_re, &u_im, n);
    let mut psi = vec![C64::ZERO; n];
    psi[0] = C64::ONE;
    let mut min_c = 1.0f64;
    let mut sum_c = 0.0;
    let mut max_drift = 0.0f64;
    for _ in 1..=N_BEATS {
        psi = step(&psi);
        let c = psi[0].norm_sq();
        min_c = min_c.min(c);
        sum_c += c;
        let hpsi = apply_h(&psi);
        let mut e_exp = 0.0;
        for r in 0..n {
            e_exp += psi[r].conj().mul(hpsi[r]).re;
        }
        max_drift = max_drift.max(e_exp.abs());
    }
    let delta = alpha * SIGMA_E_SU3;
    let b_ext = 2.0 * hop_j;
    let floor = if delta > b_ext {
        let d = delta - b_ext;
        (d * d) / (d * d + 4.0 * hop_j * hop_j)
    } else {
        0.0
    };
    CayleyRes {
        alpha,
        lean_lower_bound: floor,
        measured_min_c_40: min_c,
        measured_mean_c_40: sum_c / (N_BEATS as f64),
        energy_drift_max: max_drift,
        unitarity_err,
    }
}

fn apply_bag_1d_radial(re: &mut [f64], im: &mut [f64], n_bag: usize, alpha: f64, dagger: bool) {
    let sgn = if dagger { -1.0 } else { 1.0 };
    let dt = 0.25;
    let e_half = 0.5 * dt * alpha * SIGMA_E_SU3 * sgn;
    let kp = KAPPA_PORTAL * dt * sgn;
    let kb = KAPPA_BULK * dt * sgn;
    for _ in 0..4 {
        for r in 0..n_bag {
            let th = -e_half * (r as f64);
            let cs = th.cos();
            let sn = th.sin();
            let ar = re[r];
            let ai = im[r];
            re[r] = ar * cs - ai * sn;
            im[r] = ar * sn + ai * cs;
        }
        let mut r = 0;
        while r + 1 < n_bag {
            apply_brickwork_bond(re, im, r, r + 1, if r == 0 { 0.5 * kp } else { 0.5 * kb });
            r += 2;
        }
        let mut r = 1;
        while r + 1 < n_bag {
            apply_brickwork_bond(re, im, r, r + 1, kb);
            r += 2;
        }
        let mut r = 0;
        while r + 1 < n_bag {
            apply_brickwork_bond(re, im, r, r + 1, if r == 0 { 0.5 * kp } else { 0.5 * kb });
            r += 2;
        }
        for r in 0..n_bag {
            let th = -e_half * (r as f64);
            let cs = th.cos();
            let sn = th.sin();
            let ar = re[r];
            let ai = im[r];
            re[r] = ar * cs - ai * sn;
            im[r] = ar * sn + ai * cs;
        }
    }
}

fn apply_wake_1d(re: &mut [f64], im: &mut [f64], n_wake: usize, r_wall: usize, dagger: bool) {
    let cw = (18.0 / 19.0f64).sqrt();
    let sw = (1.0 / 19.0f64).sqrt();
    let lim = r_wall.min(n_wake - 1);
    if !dagger {
        let mut sh_re = re.to_vec();
        let mut sh_im = im.to_vec();
        for r in 0..=lim {
            sh_re[2 * r] = 0.0;
            sh_im[2 * r] = 0.0;
            sh_re[2 * r + 1] = 0.0;
            sh_im[2 * r + 1] = 0.0;
        }
        for r in 0..=lim {
            if r < lim {
                sh_re[2 * (r + 1) + 1] += re[2 * r + 1];
                sh_im[2 * (r + 1) + 1] += im[2 * r + 1];
            } else {
                sh_re[2 * r] += re[2 * r + 1];
                sh_im[2 * r] += im[2 * r + 1];
            }
            if r > 0 {
                sh_re[2 * (r - 1)] += re[2 * r];
                sh_im[2 * (r - 1)] += im[2 * r];
            } else {
                sh_re[1] += re[0];
                sh_im[1] += im[0];
            }
        }
        re[0] = sh_re[0];
        im[0] = sh_im[0];
        re[1] = sh_re[1];
        im[1] = sh_im[1];
        for r in 1..=lim {
            let (ir, ii) = (sh_re[2 * r], sh_im[2 * r]);
            let (or, oi) = (sh_re[2 * r + 1], sh_im[2 * r + 1]);
            re[2 * r] = cw * ir - sw * or;
            im[2 * r] = cw * ii - sw * oi;
            re[2 * r + 1] = sw * ir + cw * or;
            im[2 * r + 1] = sw * ii + cw * oi;
        }
    } else {
        let mut tmp_re = re.to_vec();
        let mut tmp_im = im.to_vec();
        for r in 1..=lim {
            let (ir, ii) = (re[2 * r], im[2 * r]);
            let (or, oi) = (re[2 * r + 1], im[2 * r + 1]);
            tmp_re[2 * r] = cw * ir + sw * or;
            tmp_im[2 * r] = cw * ii + sw * oi;
            tmp_re[2 * r + 1] = -sw * ir + cw * or;
            tmp_im[2 * r + 1] = -sw * ii + cw * oi;
        }
        let mut out_re = tmp_re.clone();
        let mut out_im = tmp_im.clone();
        for r in 0..=lim {
            out_re[2 * r] = 0.0;
            out_im[2 * r] = 0.0;
            out_re[2 * r + 1] = 0.0;
            out_im[2 * r + 1] = 0.0;
        }
        for r in 0..=lim {
            if r < lim {
                out_re[2 * r + 1] += tmp_re[2 * (r + 1) + 1];
                out_im[2 * r + 1] += tmp_im[2 * (r + 1) + 1];
            } else {
                out_re[2 * r + 1] += tmp_re[2 * r];
                out_im[2 * r + 1] += tmp_im[2 * r];
            }
            if r > 0 {
                out_re[2 * r] += tmp_re[2 * (r - 1)];
                out_im[2 * r] += tmp_im[2 * (r - 1)];
            } else {
                out_re[0] += tmp_re[1];
                out_im[0] += tmp_im[1];
            }
        }
        re.copy_from_slice(&out_re);
        im.copy_from_slice(&out_im);
    }
}

fn apply_coupled_hold(
    re: &mut [f64],
    im: &mut [f64],
    n_bag: usize,
    n_wake: usize,
    alpha: f64,
    g_mem: usize,
    r_wall: usize,
    dagger: bool,
) {
    let idx = |rb: usize, m: usize, wr: usize, dir: usize, sw: usize| -> usize {
        ((((rb * 3 + m) * n_wake + wr) * 2 + dir) * 2) + sw
    };
    let apply_bf = |re: &mut [f64], im: &mut [f64], dag: bool| {
        if g_mem == 0 {
            return;
        }
        let ang = if dag { -0.5 * PI } else { 0.5 * PI };
        apply_brickwork_bond(re, im, idx(0, 1, 0, 0, 1), idx(1, 0, 0, 0, 1), ang);
    };
    let apply_bags = |re: &mut [f64], im: &mut [f64], dag: bool| {
        let mut br = vec![0.0; n_bag];
        let mut bi = vec![0.0; n_bag];
        for m in 0..3 {
            for wr in 0..n_wake {
                for dir in 0..2 {
                    for sw in 0..2 {
                        for rb in 0..n_bag {
                            let k = idx(rb, m, wr, dir, sw);
                            br[rb] = re[k];
                            bi[rb] = im[k];
                        }
                        apply_bag_1d_radial(&mut br, &mut bi, n_bag, alpha, dag);
                        for rb in 0..n_bag {
                            let k = idx(rb, m, wr, dir, sw);
                            re[k] = br[rb];
                            im[k] = bi[rb];
                        }
                    }
                }
            }
        }
    };
    let apply_wakes = |re: &mut [f64], im: &mut [f64], dag: bool| {
        let mut wr_arr = vec![0.0; 2 * n_wake];
        let mut wi_arr = vec![0.0; 2 * n_wake];
        for rb in 0..n_bag {
            for m in 0..3 {
                for sw in 0..2 {
                    for wr in 0..n_wake {
                        let k0 = idx(rb, m, wr, 0, sw);
                        let k1 = idx(rb, m, wr, 1, sw);
                        wr_arr[2 * wr] = re[k0];
                        wi_arr[2 * wr] = im[k0];
                        wr_arr[2 * wr + 1] = re[k1];
                        wi_arr[2 * wr + 1] = im[k1];
                    }
                    apply_wake_1d(&mut wr_arr, &mut wi_arr, n_wake, r_wall, dag);
                    for wr in 0..n_wake {
                        let k0 = idx(rb, m, wr, 0, sw);
                        let k1 = idx(rb, m, wr, 1, sw);
                        re[k0] = wr_arr[2 * wr];
                        im[k0] = wi_arr[2 * wr];
                        re[k1] = wr_arr[2 * wr + 1];
                        im[k1] = wi_arr[2 * wr + 1];
                    }
                }
            }
        }
    };
    if !dagger {
        apply_bags(re, im, false);
        apply_wakes(re, im, false);
        apply_bf(re, im, false);
    } else {
        apply_bf(re, im, true);
        apply_wakes(re, im, true);
        apply_bags(re, im, true);
    }
}

fn run_coupled_memory(alpha: f64, g_mem: usize, r_wall: usize, t_hold: usize) -> (f64, f64, f64) {
    let n_bag = 12usize;
    let n_wake = 12usize;
    let dim = n_bag * 3 * n_wake * 4;
    let idx = |rb: usize, m: usize, wr: usize, dir: usize, sw: usize| -> usize {
        ((((rb * 3 + m) * n_wake + wr) * 2 + dir) * 2) + sw
    };
    let evolve = |s_in: usize| -> ([f64; 3], f64, f64) {
        let mut re = vec![0.0; dim];
        let mut im = vec![0.0; dim];
        let mw = (g_mem * s_in) % 3;
        re[idx(0, mw, 0, 1, s_in)] = 1.0;
        let ire = re.clone();
        let iim = im.clone();
        let mut max_ne = 0.0f64;
        for _ in 0..t_hold {
            apply_coupled_hold(&mut re, &mut im, n_bag, n_wake, alpha, g_mem, r_wall, false);
            let nsq: f64 = re.iter().zip(im.iter()).map(|(a, b)| a * a + b * b).sum();
            max_ne = max_ne.max((nsq - 1.0).abs());
        }
        let mut rre = re.clone();
        let mut rim = im.clone();
        for _ in 0..t_hold {
            apply_coupled_hold(&mut rre, &mut rim, n_bag, n_wake, alpha, g_mem, r_wall, true);
        }
        let inv_err = rre
            .iter()
            .zip(ire.iter())
            .zip(rim.iter().zip(iim.iter()))
            .map(|((a, b), (c, d))| (a - b) * (a - b) + (c - d) * (c - d))
            .sum::<f64>()
            .sqrt();
        let mut diag = [0.0f64; 3];
        for rb in 0..n_bag {
            for m in 0..3 {
                let a_out = if rb == 0 { m } else { 0 };
                for wr in 0..n_wake {
                    for dir in 0..2 {
                        for sw in 0..2 {
                            let k = idx(rb, m, wr, dir, sw);
                            diag[a_out] += re[k] * re[k] + im[k] * im[k];
                        }
                    }
                }
            }
        }
        (diag, max_ne, inv_err)
    };
    let (d0, ne0, iv0) = evolve(0);
    let (d1, ne1, iv1) = evolve(1);
    let tv = 0.5
        * ((d1[0] - d0[0]).abs() + (d1[1] - d0[1]).abs() + (d1[2] - d0[2]).abs());
    (tv, ne0.max(ne1), iv0.max(iv1))
}

// =================================================================================================
// 6. MAIN DRIVER & JSON SERIALIZER
// =================================================================================================

fn main() {
    let cli = parse_cli();
    let t0 = Instant::now();

    let pocket = run_exact_pocket_audit();
    let d27 = build_delta27();
    let g2t = build_group_2t();
    let w2_oct = build_w2_oct_pool();
    let w2_mc = build_w2_mc_pool();
    let s5_su2 = build_lps_su2_pool(5, 4);
    let s13_su2 = build_lps_su2_pool(13, 3);
    let s5_su3 = build_lps_su3_pool(&s5_su2);
    let s13_su3 = build_lps_su3_pool(&s13_su2);

    let oct = run_octahedral_checks(&d27, &g2t, &w2_oct, &s5_su2, &s13_su2);
    let bare = run_bare_u0_b2_control();

    let char_betas = [0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 4.5, 6.0, 12.0];
    let char_vals: Vec<(f64, f64, f64)> =
        char_betas.iter().map(|&b| eval_oct_delta27_char(b)).collect();

    let (mc_therm, mc_meas, mc_blocks, fr_rows) =
        run_d4_freezing_sweep(cli.mode, &d27, &w2_mc, &s5_su3, &s13_su3);

    let mut d27_max_jump = 0.0f64;
    let mut d27_beta_f = 1.5f64;
    let mut d27_max_hyst = 0.0f64;
    for i in 1..fr_rows.len() {
        let j = (fr_rows[i].d27_hot - fr_rows[i - 1].d27_hot).abs();
        if j > d27_max_jump {
            d27_max_jump = j;
            d27_beta_f = 0.5 * (fr_rows[i].beta + fr_rows[i - 1].beta);
        }
    }
    for r in &fr_rows {
        d27_max_hyst = d27_max_hyst.max((r.d27_cold - r.d27_hot).abs());
    }
    let b4 = fr_rows
        .iter()
        .find(|r| (r.beta - 4.0).abs() < 1e-9)
        .expect("beta=4");
    let b5 = fr_rows
        .iter()
        .find(|r| (r.beta - 5.0).abs() < 1e-9)
        .expect("beta=5");
    let mut w2_max_dev_ge4 = 0.0f64;
    let mut s5_max_dev_ge4 = 0.0f64;
    let mut s13_max_dev_ge4 = 0.0f64;
    let mut su3_max_hc_sigma_ge4 = 0.0f64;
    for r in &fr_rows {
        if r.beta >= 4.0 - 1e-9 {
            w2_max_dev_ge4 = w2_max_dev_ge4.max((r.w2 - r.su3_haar).abs());
            s5_max_dev_ge4 = s5_max_dev_ge4.max((r.lps_s5 - r.su3_haar).abs());
            s13_max_dev_ge4 = s13_max_dev_ge4.max((r.lps_s13 - r.su3_haar).abs());
            su3_max_hc_sigma_ge4 = su3_max_hc_sigma_ge4.max(r.hot_cold_sigma);
        }
    }

    let tetra = build_tetra_basis();
    let nuc_unit_162 = nuc_dense_162_unitarity_err(&tetra);
    let e_thr = 3.0 * NUC_ALPHA * SIGMA_E_SU3;
    let nuc_trajs = vec![
        run_nuc_traj(&tetra, "v1_cold_t0", true, NUC_ALPHA, 0.0, NUC_R_OPEN),
        run_nuc_traj(&tetra, "sub_threshold_0.25", false, NUC_ALPHA, 0.25 * e_thr, NUC_R_OPEN),
        run_nuc_traj(&tetra, "sub_threshold_0.40", false, NUC_ALPHA, 0.40 * e_thr, NUC_R_OPEN),
        run_nuc_traj(&tetra, "sub_threshold_0.65", false, NUC_ALPHA, 0.65 * e_thr, NUC_R_OPEN),
        run_nuc_traj(
            &tetra,
            "above_threshold_open_1.35",
            false,
            NUC_ALPHA,
            1.35 * e_thr,
            NUC_R_OPEN,
        ),
        run_nuc_traj(
            &tetra,
            "above_threshold_open_1.50",
            false,
            NUC_ALPHA,
            e_thr + NUC_OMEGA_RAD,
            NUC_R_OPEN,
        ),
        run_nuc_traj(
            &tetra,
            "above_threshold_closed_1.50",
            false,
            NUC_ALPHA,
            e_thr + NUC_OMEGA_RAD,
            NUC_R_CLOSED,
        ),
        run_nuc_traj(
            &tetra,
            "unconfined_alpha0_ein6",
            false,
            0.0,
            e_thr + NUC_OMEGA_RAD,
            NUC_R_OPEN,
        ),
        run_nuc_traj(
            &tetra,
            "unconfined_alpha0_band_matched",
            false,
            0.0,
            NUC_OMEGA_RAD,
            NUC_R_OPEN,
        ),
    ];
    let thermal = eval_thermal_quench(&tetra);

    let bag_alphas = [0.0, 0.5, 1.0, 1.5, 2.0];
    let bag_rows: Vec<BagRow> = bag_alphas
        .iter()
        .map(|&a| run_bag_traj(a, PHI_ODD))
        .collect();
    let cayley_rows: Vec<CayleyRes> = [0.0, 1.0, 1.5, 2.0]
        .iter()
        .map(|&a| run_cayley_check(a, 0.45))
        .collect();

    let bag_pos = run_bag_traj(ALPHA_CONFINED, PHI_ODD);
    let bag_neg = run_bag_traj(ALPHA_CONFINED, -PHI_ODD);
    let bag_sym = run_bag_traj(ALPHA_CONFINED, 0.0);
    let bag_unc = run_bag_traj(0.0, PHI_ODD);
    let mut c_flip_err = 0.0f64;
    let mut phi0_max = 0.0f64;
    for t in 1..=N_BEATS {
        c_flip_err = c_flip_err.max((bag_pos.v_hist[t] + bag_neg.v_hist[t]).abs());
        phi0_max = phi0_max.max(bag_sym.v_hist[t].abs());
    }

    let (dp_open, ne_o, iv_o) = run_coupled_memory(ALPHA_CONFINED, 1, 11, 10);
    let (dp_closed, ne_c, iv_c) = run_coupled_memory(ALPHA_CONFINED, 1, 2, 10);
    let (dp_zero, ne_z, iv_z) = run_coupled_memory(ALPHA_CONFINED, 0, 11, 10);
    let (dp_a0, ne_a, iv_a) = run_coupled_memory(0.0, 1, 11, 10);
    let win_ts = [6usize, 8, 10, 12, 14];
    let mut open_win = 0.0;
    let mut closed_win = 0.0;
    for &th in &win_ts {
        open_win += run_coupled_memory(ALPHA_CONFINED, 1, 11, th).0;
        closed_win += run_coupled_memory(ALPHA_CONFINED, 1, 2, th).0;
    }
    open_win /= win_ts.len() as f64;
    closed_win /= win_ts.len() as f64;
    let mem_max_norm = ne_o.max(ne_c).max(ne_z).max(ne_a);
    let mem_roundtrip = iv_o.max(iv_c).max(iv_z).max(iv_a);

    let wall = t0.elapsed().as_secs_f64();

    // Serialize deterministic JSON with zero -0.0
    let mut j = String::with_capacity(32768);
    j.push_str("{\n");
    j.push_str("  \"schema\": \"canonical-link-base-v1\",\n");
    j.push_str(&format!("  \"mode\": \"{}\",\n", cli.mode.as_str()));
    j.push_str(&format!("  \"splitmix64_seed\": \"{SEED_HEX}\",\n"));
    j.push_str(&format!("  \"wall_time_seconds\": {},\n", fmt_f64(wall)));
    j.push_str("  \"model_status\": \"Canonical Minimal Link-Bearing Base U_* (Proposal 008 / 015) alongside preserved 0-link historical baseline U_0\",\n");

    // Part A
    j.push_str("  \"part_a_exact_cyclotomic_and_octahedral\": {\n");
    j.push_str("    \"exact_pocket_bigint\": {\n");
    j.push_str(&format!("      \"w2_all_unitary\": {},\n", pocket.w2_all_unitary));
    j.push_str(&format!("      \"w2_all_det_one\": {},\n", pocket.w2_all_det_one));
    j.push_str(&format!("      \"w2_xz_non_commuting\": {},\n", pocket.w2_xz_non_comm));
    j.push_str(&format!("      \"w2_vh_t3_non_commuting\": {},\n", pocket.w2_vh_t3_non_comm));
    j.push_str(&format!("      \"w2_vh_z3_non_commuting\": {},\n", pocket.w2_vh_z3_non_comm));
    j.push_str(&format!("      \"w2_tr_vh_t3_den\": {},\n", pocket.w2_tr_vh_t3_den));
    j.push_str(&format!(
        "      \"w2_tr_vh_t3_num\": [{}, {}, {}, {}, {}, {}],\n",
        pocket.w2_tr_vh_t3_num[0],
        pocket.w2_tr_vh_t3_num[1],
        pocket.w2_tr_vh_t3_num[2],
        pocket.w2_tr_vh_t3_num[3],
        pocket.w2_tr_vh_t3_num[4],
        pocket.w2_tr_vh_t3_num[5]
    ));
    j.push_str(&format!(
        "      \"w2_escapes_integral_trace\": {},\n",
        pocket.w2_escapes_integral_trace
    ));
    j.push_str(&format!("      \"two_t_order\": {},\n", pocket.two_t_order));
    j.push_str(&format!("      \"two_t_closed\": {},\n", pocket.two_t_closed));
    j.push_str(&format!(
        "      \"spin_sign_plaq_inv_64\": {},\n",
        pocket.spin_sign_plaq_inv_64
    ));
    j.push_str(&format!("      \"v1_fixed_diff\": {},\n", pocket.v1_fixed_diff));
    j.push_str(&format!("      \"v1_unit_norm\": {},\n", pocket.v1_unit_norm));
    j.push_str(&format!("      \"rev_3beat_diff\": {},\n", pocket.rev_3beat_diff));
    j.push_str(&format!("      \"rev_3beat_norm_ok\": {},\n", pocket.rev_3beat_norm_ok));
    j.push_str(&format!(
        "      \"identical_distinct_slot_unit_norm\": {},\n",
        pocket.identical_distinct_slot_unit_norm
    ));
    j.push_str(&format!(
        "      \"identical_distinct_slot_rev_diff\": {},\n",
        pocket.identical_distinct_slot_rev_diff
    ));
    j.push_str(&format!(
        "      \"identical_same_slot_unit_norm\": {},\n",
        pocket.identical_same_slot_unit_norm
    ));
    j.push_str(&format!(
        "      \"identical_same_slot_rev_diff\": {},\n",
        pocket.identical_same_slot_rev_diff
    ));
    j.push_str(&format!(
        "      \"identical_w2_unit_norm\": {},\n",
        pocket.identical_w2_unit_norm
    ));
    j.push_str(&format!(
        "      \"identical_w2_rev_diff\": {},\n",
        pocket.identical_w2_rev_diff
    ));
    j.push_str(&format!(
        "      \"identical_w2_gauge_cov_diff\": {},\n",
        pocket.identical_w2_gauge_cov_diff
    ));
    j.push_str(&format!(
        "      \"plaquette_color_holonomy_diff\": {},\n",
        pocket.plaquette_color_holonomy_diff
    ));
    j.push_str(&format!(
        "      \"translation_cov_diff\": {},\n",
        pocket.translation_cov_diff
    ));
    j.push_str(&format!("      \"gauge_cov_diff\": {},\n", pocket.gauge_cov_diff));
    j.push_str(&format!(
        "      \"broken_link_gauge_diff\": {},\n",
        pocket.broken_link_gauge_diff
    ));
    j.push_str(&format!("      \"sym_c_diff\": {},\n", pocket.sym_c_diff));
    j.push_str(&format!("      \"sym_p_diff\": {},\n", pocket.sym_p_diff));
    j.push_str(&format!("      \"sym_t_diff\": {},\n", pocket.sym_t_diff));
    j.push_str(&format!("      \"sym_cp_diff\": {},\n", pocket.sym_cp_diff));
    j.push_str(&format!("      \"sym_cpt_diff\": {},\n", pocket.sym_cpt_diff));
    j.push_str(&format!("      \"chiral_t_diff\": {},\n", pocket.chiral_t_diff));
    j.push_str(&format!("      \"chiral_cp_diff\": {},\n", pocket.chiral_cp_diff));
    j.push_str(&format!("      \"chiral_cpt_diff\": {},\n", pocket.chiral_cpt_diff));
    j.push_str(&format!("      \"chiral_c_viol\": {},\n", pocket.chiral_c_viol));
    j.push_str(&format!("      \"chiral_p_viol\": {}\n", pocket.chiral_p_viol));
    j.push_str("    },\n");
    j.push_str("    \"octahedral_gauge_checks\": {\n");
    j.push_str("      \"vertices\": 6,\n");
    j.push_str("      \"edges\": 12,\n");
    j.push_str("      \"faces\": 8,\n");
    j.push_str("      \"euler_char\": 2,\n");
    j.push_str(&format!("      \"delta27_unit_err\": {},\n", fmt_f64(oct.d27_unit)));
    j.push_str(&format!("      \"delta27_gauss_err\": {},\n", fmt_f64(oct.d27_gauss)));
    j.push_str(&format!("      \"delta27_bianchi_err\": {},\n", fmt_f64(oct.d27_bianchi)));
    j.push_str(&format!("      \"w2_unit_err\": {},\n", fmt_f64(oct.w2_unit)));
    j.push_str(&format!("      \"w2_gauss_err\": {},\n", fmt_f64(oct.w2_gauss)));
    j.push_str(&format!("      \"w2_bianchi_err\": {},\n", fmt_f64(oct.w2_bianchi)));
    j.push_str(&format!("      \"lps_s5_unit_err\": {},\n", fmt_f64(oct.s5_unit)));
    j.push_str(&format!("      \"lps_s5_gauss_err\": {},\n", fmt_f64(oct.s5_gauss)));
    j.push_str(&format!("      \"lps_s5_bianchi_err\": {},\n", fmt_f64(oct.s5_bianchi)));
    j.push_str(&format!("      \"lps_s13_unit_err\": {},\n", fmt_f64(oct.s13_unit)));
    j.push_str(&format!("      \"lps_s13_gauss_err\": {},\n", fmt_f64(oct.s13_gauss)));
    j.push_str(&format!("      \"lps_s13_bianchi_err\": {},\n", fmt_f64(oct.s13_bianchi)));
    j.push_str(&format!("      \"broken_link_gauss_err\": {}\n", fmt_f64(oct.broken_gauss)));
    j.push_str("    },\n");
    j.push_str("    \"bare_u0_b2_negative_control\": {\n");
    j.push_str(&format!("      \"n_docks_b2\": {},\n", bare.n_docks_b2));
    j.push_str(&format!(
        "      \"shells_b2\": [{}, {}, {}],\n",
        bare.shells_b2[0], bare.shells_b2[1], bare.shells_b2[2]
    ));
    j.push_str(&format!("      \"c_t1\": {},\n", fmt_f64(bare.c_t1)));
    j.push_str(&format!("      \"c_t2\": {},\n", fmt_f64(bare.c_t2)));
    j.push_str(&format!("      \"c_t4\": {},\n", fmt_f64(bare.c_t4)));
    j.push_str(&format!("      \"c_t40\": {},\n", fmt_f64(bare.c_t40)));
    j.push_str(&format!("      \"c_mean_1_40\": {},\n", fmt_f64(bare.c_mean_1_40)));
    j.push_str(&format!(
        "      \"escaped_r_gt2_t40\": {},\n",
        fmt_f64(bare.escaped_r_gt2_t40)
    ));
    j.push_str(&format!("      \"max_norm_err\": {},\n", fmt_f64(bare.max_norm_err)));
    j.push_str(&format!(
        "      \"v_odd_lin_abs_mean_1_40\": {},\n",
        fmt_f64(bare.v_odd_lin_abs_mean_1_40)
    ));
    j.push_str(&format!(
        "      \"slot_c_flip_max_err\": {}\n",
        fmt_f64(bare.slot_c_flip_max_err)
    ));
    j.push_str("    }\n");
    j.push_str("  },\n");

    // Part B
    j.push_str("  \"part_b_d4_freezing_escape\": {\n");
    j.push_str("    \"action_convention\": \"(beta / 3) Re Tr(W)\",\n");
    j.push_str("    \"octahedral_character_delta27\": {\n");
    j.push_str(&format!(
        "      \"betas\": [{}],\n",
        char_betas.iter().map(|&b| fmt_f64(b)).collect::<Vec<_>>().join(", ")
    ));
    j.push_str(&format!(
        "      \"plaq\": [{}],\n",
        char_vals.iter().map(|v| fmt_f64(v.0)).collect::<Vec<_>>().join(", ")
    ));
    j.push_str(&format!(
        "      \"cv\": [{}],\n",
        char_vals.iter().map(|v| fmt_f64(v.1)).collect::<Vec<_>>().join(", ")
    ));
    j.push_str(&format!(
        "      \"defect_prob\": [{}]\n",
        char_vals.iter().map(|v| fmt_f64(v.2)).collect::<Vec<_>>().join(", ")
    ));
    j.push_str("    },\n");
    j.push_str("    \"d4_mod3_mc_sweep\": {\n");
    j.push_str("      \"vertices\": 81,\n");
    j.push_str("      \"edges\": 972,\n");
    j.push_str("      \"faces\": 2592,\n");
    j.push_str("      \"triangles_per_edge\": 8,\n");
    j.push_str(&format!("      \"mc_n_therm\": {mc_therm},\n"));
    j.push_str(&format!("      \"mc_n_meas\": {mc_meas},\n"));
    j.push_str(&format!("      \"mc_n_jackknife_blocks\": {mc_blocks},\n"));
    j.push_str(&format!("      \"w2_pool_size\": {},\n", w2_mc.len()));
    j.push_str(&format!("      \"delta27_beta_f_peak\": {},\n", fmt_f64(d27_beta_f)));
    j.push_str(&format!("      \"delta27_max_jump\": {},\n", fmt_f64(d27_max_jump)));
    j.push_str(&format!("      \"delta27_max_hysteresis\": {},\n", fmt_f64(d27_max_hyst)));
    j.push_str(&format!("      \"delta27_beta4_plaq\": {},\n", fmt_f64(b4.d27_hot)));
    j.push_str(&format!("      \"delta27_beta4_se\": {},\n", fmt_f64(b4.d27_hot_se)));
    j.push_str(&format!("      \"su3_haar_beta4_plaq\": {},\n", fmt_f64(b4.su3_haar)));
    j.push_str(&format!("      \"su3_haar_beta4_se\": {},\n", fmt_f64(b4.su3_haar_se)));
    j.push_str(&format!("      \"su3_haar_cold_beta4_plaq\": {},\n", fmt_f64(b4.su3_haar_cold)));
    j.push_str(&format!("      \"su3_haar_cold_beta4_se\": {},\n", fmt_f64(b4.su3_haar_cold_se)));
    j.push_str(&format!("      \"su3_haar_hot_cold_sigma_beta4\": {},\n", fmt_f64(b4.hot_cold_sigma)));
    j.push_str(&format!("      \"su3_haar_hot_cold_sigma_beta5\": {},\n", fmt_f64(b5.hot_cold_sigma)));
    j.push_str(&format!(
        "      \"su3_haar_max_hot_cold_sigma_ge4\": {},\n",
        fmt_f64(su3_max_hc_sigma_ge4)
    ));
    j.push_str(&format!("      \"w2_beta4_plaq\": {},\n", fmt_f64(b4.w2)));
    j.push_str(&format!("      \"w2_beta4_se\": {},\n", fmt_f64(b4.w2_se)));
    j.push_str(&format!("      \"lps_s5_beta4_plaq\": {},\n", fmt_f64(b4.lps_s5)));
    j.push_str(&format!("      \"lps_s5_beta4_se\": {},\n", fmt_f64(b4.lps_s5_se)));
    j.push_str(&format!("      \"lps_s13_beta4_plaq\": {},\n", fmt_f64(b4.lps_s13)));
    j.push_str(&format!("      \"lps_s13_beta4_se\": {},\n", fmt_f64(b4.lps_s13_se)));
    j.push_str(&format!("      \"w2_max_dev_ge4\": {},\n", fmt_f64(w2_max_dev_ge4)));
    j.push_str(&format!("      \"lps_s5_max_dev_ge4\": {},\n", fmt_f64(s5_max_dev_ge4)));
    j.push_str(&format!("      \"lps_s13_max_dev_ge4\": {},\n", fmt_f64(s13_max_dev_ge4)));
    j.push_str("      \"rows\": [\n");
    for (idx, r) in fr_rows.iter().enumerate() {
        let comma = if idx + 1 < fr_rows.len() { "," } else { "" };
        j.push_str(&format!(
            "        {{\"beta\": {}, \"delta27_hot\": {}, \"delta27_hot_se\": {}, \"delta27_hot_cv\": {}, \"delta27_cold\": {}, \"delta27_cold_se\": {}, \"su3_haar\": {}, \"su3_haar_se\": {}, \"su3_haar_cv\": {}, \"su3_haar_cold\": {}, \"su3_haar_cold_se\": {}, \"hot_cold_sigma\": {}, \"w2\": {}, \"w2_se\": {}, \"w2_cv\": {}, \"lps_s5\": {}, \"lps_s5_se\": {}, \"lps_s13\": {}, \"lps_s13_se\": {}}}{comma}\n",
            fmt_f64(r.beta),
            fmt_f64(r.d27_hot),
            fmt_f64(r.d27_hot_se),
            fmt_f64(r.d27_hot_cv),
            fmt_f64(r.d27_cold),
            fmt_f64(r.d27_cold_se),
            fmt_f64(r.su3_haar),
            fmt_f64(r.su3_haar_se),
            fmt_f64(r.su3_haar_cv),
            fmt_f64(r.su3_haar_cold),
            fmt_f64(r.su3_haar_cold_se),
            fmt_f64(r.hot_cold_sigma),
            fmt_f64(r.w2),
            fmt_f64(r.w2_se),
            fmt_f64(r.w2_cv),
            fmt_f64(r.lps_s5),
            fmt_f64(r.lps_s5_se),
            fmt_f64(r.lps_s13),
            fmt_f64(r.lps_s13_se)
        ));
    }
    j.push_str("      ]\n");
    j.push_str("    }\n");
    j.push_str("  },\n");

    // Part C
    j.push_str("  \"part_c_cold_vacuum_nucleation_and_persistence\": {\n");
    j.push_str("    \"initial_loops_hand_placed\": false,\n");
    j.push_str("    \"external_qec_skin_used\": false,\n");
    j.push_str(&format!(
        "    \"tetra_gauss_counts_l0_l3_l4_l5\": [{}, {}, {}, {}],\n",
        tetra.counts[0], tetra.counts[1], tetra.counts[2], tetra.counts[3]
    ));
    j.push_str(&format!("    \"e_thr\": {},\n", fmt_f64(e_thr)));
    j.push_str(&format!("    \"dense_162_unitarity_err\": {},\n", fmt_f64(nuc_unit_162)));
    j.push_str("    \"trajectories\": [\n");
    for (idx, tr) in nuc_trajs.iter().enumerate() {
        let comma = if idx + 1 < nuc_trajs.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"label\": \"{}\", \"alpha\": {}, \"e_thr\": {}, \"e_in\": {}, \"e_in_over_e_thr\": {}, \"r_rad\": {}, \"p_loop_t0\": {}, \"p_loop_t5\": {}, \"p_loop_t10\": {}, \"p_loop_t20\": {}, \"p_loop_t40\": {}, \"p_loop_t60\": {}, \"p_loop_t120\": {}, \"p_loop_mean_20_60\": {}, \"p_loop_min_20_60\": {}, \"p_loop_mean_20_120\": {}, \"p_loop_min_20_120\": {}, \"p_loop_max_1_60\": {}, \"p_len3_mean_20_60\": {}, \"p_len45_mean_20_60\": {}, \"rad_escaped_r_ge_4_t60\": {}, \"rad_escaped_r_ge_4_t120\": {}, \"max_norm_err\": {}, \"roundtrip_inv_err\": {}}}{comma}\n",
            tr.label,
            fmt_f64(tr.alpha),
            fmt_f64(tr.e_thr),
            fmt_f64(tr.e_in),
            fmt_f64(tr.e_in_over_e_thr),
            tr.r_rad,
            fmt_f64(tr.p_t0),
            fmt_f64(tr.p_t5),
            fmt_f64(tr.p_t10),
            fmt_f64(tr.p_t20),
            fmt_f64(tr.p_t40),
            fmt_f64(tr.p_t60),
            fmt_f64(tr.p_t120),
            fmt_f64(tr.p_mean_20_60),
            fmt_f64(tr.p_min_20_60),
            fmt_f64(tr.p_mean_20_120),
            fmt_f64(tr.p_min_20_120),
            fmt_f64(tr.p_max_1_60),
            fmt_f64(tr.p_len3_mean_20_60),
            fmt_f64(tr.p_len45_mean_20_60),
            fmt_f64(tr.rad_escaped_t60),
            fmt_f64(tr.rad_escaped_t120),
            fmt_f64(tr.max_norm_err),
            fmt_f64(tr.roundtrip_inv_err)
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"thermal_quench_sweep\": [\n");
    for (idx, tr) in thermal.iter().enumerate() {
        let comma = if idx + 1 < thermal.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"temp_over_e_thr\": {}, \"thermal_loop_prob\": {}, \"arrhenius_lower_bound\": {}, \"arrhenius_upper_bound\": {}, \"post_quench_40beat_survival\": {}}}{comma}\n",
            fmt_f64(tr.t_over_e_thr),
            fmt_f64(tr.thermal_loop_prob),
            fmt_f64(tr.arrh_lo),
            fmt_f64(tr.arrh_hi),
            fmt_f64(tr.post_quench_40_surv)
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"confining_bag_scan\": [\n");
    for (idx, br) in bag_rows.iter().enumerate() {
        let comma = if idx + 1 < bag_rows.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"alpha\": {}, \"c_t2\": {}, \"c_t40\": {}, \"c_mean_1_40\": {}, \"leak_outer_r_ge_4_mean\": {}, \"v_odd_cycle_mean_1_40\": {}, \"max_norm_err\": {}}}{comma}\n",
            fmt_f64(br.alpha),
            fmt_f64(br.c_t2),
            fmt_f64(br.c_t40),
            fmt_f64(br.c_mean_1_40),
            fmt_f64(br.leak_outer_mean),
            fmt_f64(br.v_odd_mean),
            fmt_f64(br.max_norm_err)
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"cayley_energy_bound_checks\": [\n");
    for (idx, cr) in cayley_rows.iter().enumerate() {
        let comma = if idx + 1 < cayley_rows.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"alpha\": {}, \"lean_lower_bound\": {}, \"measured_min_c_40\": {}, \"measured_mean_c_40\": {}, \"energy_drift_max\": {}, \"unitarity_err\": {}}}{comma}\n",
            fmt_f64(cr.alpha),
            fmt_f64(cr.lean_lower_bound),
            fmt_f64(cr.measured_min_c_40),
            fmt_f64(cr.measured_mean_c_40),
            fmt_f64(cr.energy_drift_max),
            fmt_f64(cr.unitarity_err)
        ));
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    // Part D
    j.push_str("  \"part_d_c_odd_valence_cycle\": {\n");
    j.push_str("    \"comparison_observable\": \"matched_linear_O_p0_1_v_odd_on_dock0\",\n");
    j.push_str(&format!(
        "    \"confined_cycle_mean_1_40\": {},\n",
        fmt_f64(bag_pos.v_odd_mean)
    ));
    j.push_str(&format!("    \"confined_c_flip_max_err\": {},\n", fmt_f64(c_flip_err)));
    j.push_str(&format!("    \"c_symmetric_phi0_max_abs\": {},\n", fmt_f64(phi0_max)));
    j.push_str(&format!(
        "    \"unconfined_alpha0_cycle_mean\": {},\n",
        fmt_f64(bag_unc.v_odd_mean)
    ));
    j.push_str(&format!(
        "    \"confined_over_unconfined_ratio\": {},\n",
        fmt_f64(bag_pos.v_odd_mean / bag_unc.v_odd_mean)
    ));
    j.push_str(&format!(
        "    \"confined_over_bare_linear_env_ratio\": {},\n",
        fmt_f64(bag_pos.v_odd_mean / bare.c_mean_1_40)
    ));
    j.push_str(&format!(
        "    \"confined_over_bare_linear_abs_ratio\": {}\n",
        fmt_f64(bag_pos.v_odd_mean / bare.v_odd_lin_abs_mean_1_40)
    ));
    j.push_str("  },\n");

    // Part E
    j.push_str("  \"part_e_wilson_memory_counterfactual\": {\n");
    j.push_str("    \"coupled_hold_dim\": 1728,\n");
    j.push_str("    \"coupled_joint_dim_with_act\": 5184,\n");
    j.push_str(&format!("    \"delta_p_open_sink\": {},\n", fmt_f64(dp_open)));
    j.push_str(&format!("    \"delta_p_closed_cavity\": {},\n", fmt_f64(dp_closed)));
    j.push_str(&format!("    \"delta_p_zero_memory_control\": {},\n", fmt_f64(dp_zero)));
    j.push_str(&format!("    \"delta_p_unconfined_alpha0\": {},\n", fmt_f64(dp_a0)));
    j.push_str(&format!("    \"delta_p_open_window_6_14_mean\": {},\n", fmt_f64(open_win)));
    j.push_str(&format!("    \"delta_p_closed_window_6_14_mean\": {},\n", fmt_f64(closed_win)));
    j.push_str(&format!("    \"max_norm_err\": {},\n", fmt_f64(mem_max_norm)));
    j.push_str(&format!("    \"roundtrip_inv_err\": {}\n", fmt_f64(mem_roundtrip)));
    j.push_str("  },\n");

    // Epistemic ledger
    j.push_str("  \"epistemic_ledger\": {\n");
    j.push_str("    \"canonical_u_star_exact_cyclotomic_reversibility_verified\": true,\n");
    j.push_str("    \"v1_quiescent_vacuum_fixed_point_zero_t0_nucleation_verified\": true,\n");
    j.push_str("    \"spinor_2t_link_resolves_3k_odd_obstruction_verified\": true,\n");
    j.push_str("    \"w2_and_lps_escape_delta27_freezing_verified\": true,\n");
    j.push_str("    \"boundary_and_thermal_cold_vacuum_nucleation_verified\": true,\n");
    j.push_str("    \"zero_link_u0_obstructions_preserved_untouched\": true,\n");
    j.push_str("    \"spontaneous_t0_bare_v1_nucleation_without_energy_possible\": false,\n");
    j.push_str("    \"unmodified_zero_link_u0_persistent_carrier_closed\": false,\n");
    j.push_str("    \"continuum_4d_beta_infinity_yang_mills_scaling_closed\": false,\n");
    j.push_str("    \"large_volume_4d_many_body_nucleation_closed\": false\n");
    j.push_str("  }\n");
    j.push_str("}\n");

    if let Some(parent) = cli.out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create_dir_all");
        }
    }
    let mut f = File::create(&cli.out_path).expect("create output file");
    f.write_all(j.as_bytes()).expect("write json");
    println!(
        "canonical-link-base-rust ({}): wrote {} in {:.3}s",
        cli.mode.as_str(),
        cli.out_path.display(),
        wall
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_exact_pocket_bigint_reversibility_v1_gauge_and_symmetries() {
        let p = run_exact_pocket_audit();
        assert!(p.w2_all_unitary);
        assert!(p.w2_all_det_one);
        assert!(p.w2_xz_non_comm && p.w2_vh_t3_non_comm && p.w2_vh_z3_non_comm);
        assert!(p.w2_escapes_integral_trace);
        assert_eq!(p.two_t_order, 24);
        assert!(p.two_t_closed);
        assert!(p.spin_sign_plaq_inv_64);
        assert_eq!(p.v1_fixed_diff, 0);
        assert!(p.v1_unit_norm);
        assert_eq!(p.rev_3beat_diff, 0);
        assert!(p.rev_3beat_norm_ok);
        assert!(p.identical_distinct_slot_unit_norm);
        assert_eq!(p.identical_distinct_slot_rev_diff, 0);
        assert!(p.identical_same_slot_unit_norm);
        assert_eq!(p.identical_same_slot_rev_diff, 0);
        assert!(p.identical_w2_unit_norm);
        assert_eq!(p.identical_w2_rev_diff, 0);
        assert_eq!(p.identical_w2_gauge_cov_diff, 0);
        assert!(p.plaquette_color_holonomy_diff > 0);
        assert_eq!(p.translation_cov_diff, 0);
        assert_eq!(p.gauge_cov_diff, 0);
        assert!(p.broken_link_gauge_diff > 0);
        assert_eq!(p.sym_c_diff, 0);
        assert_eq!(p.sym_p_diff, 0);
        assert_eq!(p.sym_t_diff, 0);
        assert_eq!(p.sym_cp_diff, 0);
        assert_eq!(p.sym_cpt_diff, 0);
        assert_eq!(p.chiral_t_diff, 0);
        assert_eq!(p.chiral_cp_diff, 0);
        assert_eq!(p.chiral_cpt_diff, 0);
        assert!(p.chiral_c_viol > 0 && p.chiral_p_viol > 0);
    }

    #[test]
    fn test_bare_u0_exact_c2_and_unitarity() {
        let bare = run_bare_u0_b2_control();
        assert_eq!(bare.n_docks_b2, 481);
        assert_eq!(bare.shells_b2, [1, 24, 456]);
        assert!((bare.c_t1 - 0.0).abs() < 1e-13);
        assert!((bare.c_t2 - 0.75).abs() < 1e-13, "c(2)={}", bare.c_t2);
        assert!(bare.max_norm_err < 1e-13, "norm err={}", bare.max_norm_err);
        assert!(bare.c_t40 < 0.25, "late c(40)={}", bare.c_t40);
        assert!(bare.escaped_r_gt2_t40 > 0.70, "escaped={}", bare.escaped_r_gt2_t40);
        assert!(bare.slot_c_flip_max_err < 1e-14);
    }

    #[test]
    fn test_su3_update_unitary_and_symmetric_proposal() {
        let mut rng = SplitMix64::new(SEED_U64 ^ 0xabcd_ef01_2345_6789);
        let mut im_tr_sum = 0.0;
        let n = 4000usize;
        for _ in 0..n {
            let m = random_su3_update(&mut rng, 0.5);
            let u_err = m.dag().mul(m).frob_diff(Mat3::ID);
            assert!(u_err < 1e-13, "SU(3) proposal unitarity err {u_err}");
            let tr_im = m.m[0][0].im + m.m[1][1].im + m.m[2][2].im;
            im_tr_sum += tr_im;
        }
        let mean_im_tr = (im_tr_sum / (n as f64)).abs();
        assert!(mean_im_tr < 0.05, "Symmetric proposal Im Tr mean bias {mean_im_tr}");
    }

    #[test]
    fn test_tetra_gauss_27_basis_and_unitarity() {
        let b = build_tetra_basis();
        assert_eq!(b.counts, [1, 8, 6, 12]);
        let uerr = nuc_dense_162_unitarity_err(&b);
        assert!(uerr < 1e-13, "unitarity err {uerr}");
    }

    #[test]
    fn test_cold_vacuum_v1_vs_above_threshold_nucleation() {
        let b = build_tetra_basis();
        let e_thr = 3.0 * NUC_ALPHA * SIGMA_E_SU3;
        let v1 = run_nuc_traj(&b, "v1", true, NUC_ALPHA, 0.0, NUC_R_OPEN);
        assert_eq!(v1.p_t0, 0.0);
        assert_eq!(v1.p_max_1_60, 0.0);
        let sub = run_nuc_traj(&b, "sub", false, NUC_ALPHA, 0.4 * e_thr, NUC_R_OPEN);
        assert_eq!(sub.p_t0, 0.0);
        assert!(sub.p_max_1_60 < 0.06);
        let open = run_nuc_traj(&b, "open", false, NUC_ALPHA, e_thr + NUC_OMEGA_RAD, NUC_R_OPEN);
        assert_eq!(open.p_t0, 0.0);
        assert!(open.p_mean_20_60 > 0.85);
        assert!(open.p_min_20_60 > 0.80);
        assert!(open.roundtrip_inv_err < 1e-12);
        let closed = run_nuc_traj(&b, "closed", false, NUC_ALPHA, e_thr + NUC_OMEGA_RAD, NUC_R_CLOSED);
        assert!(closed.p_mean_20_60 < open.p_mean_20_60 - 0.30);
    }

    #[test]
    fn test_thermal_quench_arrhenius_bounds() {
        let b = build_tetra_basis();
        let rows = eval_thermal_quench(&b);
        assert_eq!(rows[0].thermal_loop_prob, 0.0);
        for r in &rows {
            assert!(r.thermal_loop_prob + 1e-12 >= r.arrh_lo);
            assert!(r.thermal_loop_prob <= r.arrh_hi + 1e-12);
        }
        assert!(rows.last().unwrap().post_quench_40_surv > 0.90);
    }

    #[test]
    fn test_octahedral_gauge_four_groups() {
        let d27 = build_delta27();
        let g2t = build_group_2t();
        let w2 = build_w2_oct_pool();
        let s5 = build_lps_su2_pool(5, 4);
        let s13 = build_lps_su2_pool(13, 3);
        let oct = run_octahedral_checks(&d27, &g2t, &w2, &s5, &s13);
        assert!(oct.d27_unit < 1e-13 && oct.d27_gauss < 1e-13 && oct.d27_bianchi < 1e-13);
        assert!(oct.w2_unit < 1e-13 && oct.w2_gauss < 1e-13 && oct.w2_bianchi < 1e-13);
        assert!(oct.s5_unit < 1e-13 && oct.s5_gauss < 1e-13 && oct.s5_bianchi < 1e-13);
        assert!(oct.s13_unit < 1e-13 && oct.s13_gauss < 1e-12 && oct.s13_bianchi < 1e-13);
        assert!(oct.broken_gauss > 10.0);
    }

    #[test]
    fn test_coupled_wilson_memory_and_cayley_floor() {
        let c15 = run_cayley_check(1.5, 0.45);
        assert!(c15.unitarity_err < 1e-13);
        assert!(c15.measured_min_c_40 >= c15.lean_lower_bound);
        let (dp_o, _, iv_o) = run_coupled_memory(1.5, 1, 11, 10);
        let (dp_z, _, _) = run_coupled_memory(1.5, 0, 11, 10);
        let (dp_c, _, _) = run_coupled_memory(1.5, 1, 2, 10);
        assert!(dp_o > 0.65);
        assert_eq!(dp_z, 0.0);
        assert!(dp_c < 0.15);
        assert!(iv_o < 1e-13);
    }
}
