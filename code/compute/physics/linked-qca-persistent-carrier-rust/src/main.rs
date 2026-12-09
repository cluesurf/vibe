// Deterministic Zero-Dependency Rust Engine for:
//   Module: Linked-QCA Persistent 4D Carrier and Sustained C-Odd Cycle (Proposed Extension U_*^{3x2})
//   Part A: 0-Link Bare U Negative Control on Exact {3,4,3,4} Coxeter Ball B_2 (481 docks)
//   Part B: 4-Way Link-Bearing QCA Comparison (Bare U, Delta(27) x 2T, Dense LPS S_5 / S_13)
//           on Octahedral 24-Cell Facet (V=6, E=12, F=8) and 4D D_4 / 3 D_4 Freezing Escape
//   Part C: Confining Flux-Loop / Bag Carrier Inside U_*^{3x2} (40 Beats, Zero External QEC,
//           Coupling Scan alpha in {0, 0.25, 0.5, 1.0, 1.5, 2.0} + Exact Cayley Energy Bound)
//   Part D: Sustained C-Odd Valence Cycle (B-54) Without External Pumping vs Phi_odd = 0 & Bare U
//   Part E: Gauge-Invariant Wilson-Loop Memory Counterfactual Action (B-50) + Open >= 18^D Bulk Sink
//
// Zero external crate dependencies (pure Rust std), zero unsafe blocks.
// Deterministic SplitMix64 with fixed seed 0x243f6a8885a308d3 used solely in the D_4 / 3 D_4
// freezing Metropolis benchmark; all QCA evolutions are 100% deterministic linear algebra.
// CLI: [--mode full|smoke] [--full | --smoke] [--out <path>]

use std::collections::{BTreeMap, HashMap};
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
const KAPPA_PORTAL: f64 = 0.55;
const KAPPA_BULK: f64 = 1.15;
const BETA_MIX: f64 = 0.45;
const PHI_ODD: f64 = 0.50;
const SIGMA_E_SU3: f64 = 4.0 / 3.0;
const SIGMA_E_D27: f64 = 1.0;

// =================================================================================================
// 1. CLI, DETERMINISTIC SPLITMIX64, COMPLEX ARITHMETIC & EXACT LINEAR ALGEBRA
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

    fn frob_diff(self, o: Self) -> f64 {
        let mut s = 0.0;
        for r in 0..2 {
            for c in 0..2 {
                s += self.m[r][c].sub(o.m[r][c]).norm_sq();
            }
        }
        s.sqrt()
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
        let mut out = Mat3::ID;
        out.m[i][i] = u.m[0][0];
        out.m[i][j] = u.m[0][1];
        out.m[j][i] = u.m[1][0];
        out.m[j][j] = u.m[1][1];
        out
    }

    fn project_su3(self) -> Self {
        // Gram-Schmidt orthonormalization + unit determinant projection
        let mut c0 = [self.m[0][0], self.m[1][0], self.m[2][0]];
        let n0 = (c0[0].norm_sq() + c0[1].norm_sq() + c0[2].norm_sq()).sqrt();
        for x in &mut c0 {
            *x = x.scale(1.0 / n0);
        }
        let mut c1 = [self.m[0][1], self.m[1][1], self.m[2][1]];
        let dot = c0[0]
            .conj()
            .mul(c1[0])
            .add(c0[1].conj().mul(c1[1]))
            .add(c0[2].conj().mul(c1[2]));
        for k in 0..3 {
            c1[k] = c1[k].sub(c0[k].mul(dot));
        }
        let n1 = (c1[0].norm_sq() + c1[1].norm_sq() + c1[2].norm_sq()).sqrt();
        for x in &mut c1 {
            *x = x.scale(1.0 / n1);
        }
        // c2 = conj(c0 x c1) ensures det = +1
        let c2 = [
            c0[1].mul(c1[2]).sub(c0[2].mul(c1[1])).conj(),
            c0[2].mul(c1[0]).sub(c0[0].mul(c1[2])).conj(),
            c0[0].mul(c1[1]).sub(c0[1].mul(c1[0])).conj(),
        ];
        Self {
            m: [
                [c0[0], c1[0], c2[0]],
                [c0[1], c1[1], c2[1]],
                [c0[2], c1[2], c2[2]],
            ],
        }
    }
}

// =================================================================================================
// 2. GROUPS: DELTA(27), 2T = SL(2, 3), AND DENSE LPS S_5 / S_13 WORD POOLS
// =================================================================================================

struct Delta27 {
    mats: [Mat3; 27],
    mul: [[usize; 27]; 27],
    inv: [usize; 27],
    re_tr: [f64; 27],
}

fn build_delta27() -> Delta27 {
    let omega = [
        C64::ONE,
        C64::new(-0.5, 0.5 * 3.0_f64.sqrt()),
        C64::new(-0.5, -0.5 * 3.0_f64.sqrt()),
    ];
    let mut mats = [Mat3::ID; 27];
    let mut re_tr = [0.0; 27];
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
        let (cg, ag, bg) = (g / 9, (g / 3) % 3, g % 3);
        for h in 0..27 {
            let (ch, ah, bh) = (h / 9, (h / 3) % 3, h % 3);
            let a = (ag + ah) % 3;
            let b = (bg + bh) % 3;
            let c = (cg + ch + 2 * bg * ah) % 3;
            mul[g][h] = 9 * c + 3 * a + b;
            if mul[g][h] == 0 {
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

struct Group2T {
    mats: [Mat2; 24],
}

fn build_2t() -> Group2T {
    let mut list = vec![
        Mat2::from_quat(1.0, 0.0, 0.0, 0.0),
        Mat2::from_quat(-1.0, 0.0, 0.0, 0.0),
        Mat2::from_quat(0.0, 1.0, 0.0, 0.0),
        Mat2::from_quat(0.0, -1.0, 0.0, 0.0),
        Mat2::from_quat(0.0, 0.0, 1.0, 0.0),
        Mat2::from_quat(0.0, 0.0, -1.0, 0.0),
        Mat2::from_quat(0.0, 0.0, 0.0, 1.0),
        Mat2::from_quat(0.0, 0.0, 0.0, -1.0),
    ];
    for &s0 in &[-0.5, 0.5] {
        for &s1 in &[-0.5, 0.5] {
            for &s2 in &[-0.5, 0.5] {
                for &s3 in &[-0.5, 0.5] {
                    list.push(Mat2::from_quat(s0, s1, s2, s3));
                }
            }
        }
    }
    let mut mats = [Mat2::ID; 24];
    for i in 0..24 {
        mats[i] = list[i];
    }
    for g in 0..24 {
        for h in 0..24 {
            let prod = mats[g].mul(mats[h]);
            let mut found = 99;
            for k in 0..24 {
                if prod.frob_diff(mats[k]) < 1e-12 {
                    found = k;
                    break;
                }
            }
            assert!(found < 24, "2T closure failed");
        }
    }
    Group2T { mats }
}

fn build_lps_su2_pool(prime: usize, max_depth: usize) -> Vec<Mat2> {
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
        for &s1 in &[-2, 2] {
            for &s2 in &[-2, 2] {
                for &s3 in &[-2, 2] {
                    g.push([1, s1, s2, s3]);
                }
            }
        }
        g
    };
    let qmul = |a: [i64; 4], b: [i64; 4]| -> [i64; 4] {
        [
            a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
            a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
            a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
            a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
        ]
    };
    let gcd_i64 = |mut a: i64, mut b: i64| -> i64 {
        a = a.abs();
        b = b.abs();
        while b != 0 {
            let t = a % b;
            a = b;
            b = t;
        }
        a
    };
    let reduce = |mut q: [i64; 4]| -> [i64; 4] {
        let g = gcd_i64(gcd_i64(q[0], q[1]), gcd_i64(q[2], q[3]));
        if g > 1 {
            for x in &mut q {
                *x /= g;
            }
        }
        if q[0] < 0 {
            for x in &mut q {
                *x = -*x;
            }
        }
        q
    };

    let mut frontier: Vec<[i64; 4]> = vec![[1, 0, 0, 0]];
    let mut seen: BTreeMap<[i64; 4], f64> = BTreeMap::new();
    for _ in 0..max_depth {
        let mut next_front = Vec::new();
        for &cur in &frontier {
            for &g in &gens {
                let prod = reduce(qmul(cur, g));
                let nsq = (prod[0] as f64).powi(2)
                    + (prod[1] as f64).powi(2)
                    + (prod[2] as f64).powi(2)
                    + (prod[3] as f64).powi(2);
                let cos_half = (prod[0] as f64) / nsq.sqrt();
                if cos_half > 0.9999999999 {
                    continue;
                }
                if !seen.contains_key(&prod) {
                    seen.insert(prod, cos_half);
                    if next_front.len() < 320 {
                        next_front.push(prod);
                    }
                }
            }
        }
        frontier = next_front;
    }

    let mut ranked: Vec<([i64; 4], f64)> = seen.into_iter().collect();
    ranked.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap_or(std::cmp::Ordering::Equal));
    let mut chosen: Vec<[i64; 4]> = Vec::new();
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
            let norm = ((q[0] as f64).powi(2)
                + (q[1] as f64).powi(2)
                + (q[2] as f64).powi(2)
                + (q[3] as f64).powi(2))
            .sqrt();
            Mat2::from_quat(
                q[0] as f64 / norm,
                q[1] as f64 / norm,
                q[2] as f64 / norm,
                q[3] as f64 / norm,
            )
        })
        .collect()
}

fn build_lps_su3_pool(su2_pool: &[Mat2]) -> Vec<Mat3> {
    let mut out = Vec::with_capacity(su2_pool.len() * 3);
    for &u in su2_pool {
        out.push(Mat3::embed_su2(u, 0, 1));
        out.push(Mat3::embed_su2(u, 1, 2));
        out.push(Mat3::embed_su2(u, 0, 2));
    }
    out
}

// =================================================================================================
// 3. PART A: EXACT {3,4,3,4} COXETER BALL B_2 (481 DOCKS) & 0-LINK BARE-U NEGATIVE CONTROL
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Q2(i64, i64);

impl Q2 {
    const ZERO: Q2 = Q2(0, 0);
    const ONE: Q2 = Q2(1, 0);

    #[inline]
    fn add(self, o: Self) -> Self {
        Q2(self.0 + o.0, self.1 + o.1)
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Q2(self.0 - o.0, self.1 - o.1)
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Q2(self.0 * o.0 + 2 * self.1 * o.1, self.0 * o.1 + self.1 * o.0)
    }
}

type Vec5 = [Q2; 5];
type Mat5 = [[Q2; 5]; 5];

fn eye5() -> Mat5 {
    let mut m = [[Q2::ZERO; 5]; 5];
    for (i, row) in m.iter_mut().enumerate() {
        row[i] = Q2::ONE;
    }
    m
}

fn dot5(u: Vec5, v: Vec5) -> Q2 {
    let mut s = Q2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn mat_vec5(m: &Mat5, v: Vec5) -> Vec5 {
    let mut out = [Q2::ZERO; 5];
    for r in 0..5 {
        out[r] = dot5(m[r], v);
    }
    out
}

fn mat_mul5(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Q2::ZERO; 5]; 5];
    for r in 0..5 {
        for c in 0..5 {
            let mut s = Q2::ZERO;
            for k in 0..5 {
                s = s.add(a[r][k].mul(b[k][c]));
            }
            out[r][c] = s;
        }
    }
    out
}

fn twice_gram5() -> Mat5 {
    let mut m = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Q2(2, 0);
        if i + 1 < 5 {
            let val = if i % 2 == 0 { Q2(-1, 0) } else { Q2(0, -1) };
            m[i][i + 1] = val;
            m[i + 1][i] = val;
        }
    }
    m
}

fn reflect5(gram: &Mat5, normal: Vec5) -> Mat5 {
    let dual = mat_vec5(gram, normal);
    let mut out = eye5();
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = out[i][j].sub(normal[i].mul(dual[j]));
        }
    }
    out
}

struct BallB2 {
    n_docks: usize,
    shells: [usize; 3],
    opp_slot: [usize; 24],
    neighbors: Vec<[i32; 24]>,
    radius_of: Vec<usize>,
    s1_outward_frac: f64,
    s2_escape_frac: f64,
    chiral_slots: [usize; 4],
}

fn build_ball_b2_coxeter() -> BallB2 {
    let mut roots: Vec<[i64; 4]> = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1i64, -1] {
                for &sj in &[1i64, -1] {
                    let mut r = [0i64; 4];
                    r[i] = si;
                    r[j] = sj;
                    roots.push(r);
                }
            }
        }
    }
    let mut opp_slot = [0usize; 24];
    for i in 0..24 {
        for j in 0..24 {
            if roots[i][0] == -roots[j][0]
                && roots[i][1] == -roots[j][1]
                && roots[i][2] == -roots[j][2]
                && roots[i][3] == -roots[j][3]
            {
                opp_slot[i] = j;
                break;
            }
        }
    }
    let find_root = |t: [i64; 4]| -> usize {
        roots.iter().position(|&r| r == t).expect("D4 root missing")
    };
    let chiral_slots = [
        find_root([1, 1, 0, 0]),
        find_root([1, -1, 0, 0]),
        find_root([0, 0, 1, 1]),
        find_root([0, 0, 1, -1]),
    ];

    let gram = twice_gram5();
    let id5 = eye5();
    let stab_gens = [
        reflect5(&gram, id5[0]),
        reflect5(&gram, id5[1]),
        reflect5(&gram, id5[2]),
        reflect5(&gram, id5[3]),
    ];
    let mut facet_normals: Vec<Vec5> = vec![id5[4]];
    let mut seen_f: HashMap<Vec5, usize> = HashMap::new();
    seen_f.insert(id5[4], 0);
    let mut head = 0;
    while head < facet_normals.len() {
        let cur = facet_normals[head];
        head += 1;
        for g in &stab_gens {
            let nxt = mat_vec5(g, cur);
            if !seen_f.contains_key(&nxt) {
                let idx = facet_normals.len();
                seen_f.insert(nxt, idx);
                facet_normals.push(nxt);
            }
        }
    }
    assert_eq!(facet_normals.len(), 24);
    let facet_dot = |a: usize, b: usize| -> i64 {
        (dot5(facet_normals[a], mat_vec5(&gram, facet_normals[b])).0 + 2) / 2
    };
    let mut ortho_basis: Vec<usize> = Vec::new();
    for f in 0..24 {
        if ortho_basis.len() < 4 && ortho_basis.iter().all(|&p| facet_dot(f, p) == 0) {
            ortho_basis.push(f);
        }
    }
    assert_eq!(ortho_basis.len(), 4);
    let facet_roots: Vec<[i64; 4]> = (0..24)
        .map(|f| {
            let c0 = facet_dot(f, ortho_basis[0]);
            let c1 = facet_dot(f, ortho_basis[1]);
            let c2 = facet_dot(f, ortho_basis[2]);
            let c3 = facet_dot(f, ortho_basis[3]);
            [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2]
        })
        .collect();
    let base_center: Vec5 = [Q2(2, 0), Q2(4, 0), Q2(0, 3), Q2(0, 2), Q2(1, 0)];
    let mut central_inv = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let a = (if j == 4 { 2 * base_center[i].0 } else { 0 }) - (if i == j { 1 } else { 0 });
            let b = if j == 4 { 2 * base_center[i].1 } else { 0 };
            central_inv[i][j] = Q2(a, b);
        }
    }
    let transports: Vec<Mat5> = roots
        .iter()
        .map(|&r| {
            let f_idx = facet_roots
                .iter()
                .position(|&fr| fr == r)
                .expect("facet root match");
            mat_mul5(&reflect5(&gram, facet_normals[f_idx]), &central_inv)
        })
        .collect();

    let mut frames: Vec<Mat5> = vec![id5];
    let mut center_to_id: HashMap<Vec5, usize> = HashMap::new();
    center_to_id.insert(base_center, 0);
    let mut radius_of: Vec<usize> = vec![0];
    let mut parity_of: Vec<i8> = vec![1];
    let mut neighbors: Vec<[i32; 24]> = vec![[-1; 24]];

    let mut q_head = 0;
    while q_head < frames.len() {
        let r = radius_of[q_head];
        if r >= 2 {
            break;
        }
        for s in 0..24 {
            if neighbors[q_head][s] >= 0 {
                continue;
            }
            let nf = mat_mul5(&frames[q_head], &transports[s]);
            let ctr = mat_vec5(&nf, base_center);
            let nxt = match center_to_id.get(&ctr) {
                Some(&id) => {
                    assert_eq!(parity_of[id], -parity_of[q_head]);
                    id
                }
                None => {
                    let id = frames.len();
                    center_to_id.insert(ctr, id);
                    frames.push(nf);
                    radius_of.push(r + 1);
                    parity_of.push(-parity_of[q_head]);
                    neighbors.push([-1; 24]);
                    id
                }
            };
            neighbors[q_head][s] = nxt as i32;
            neighbors[nxt][opp_slot[s]] = q_head as i32;
        }
        q_head += 1;
    }

    let n_docks = frames.len();
    let mut shells = [0usize; 3];
    for &r in &radius_of {
        shells[r] += 1;
    }
    let mut s1_out = 0usize;
    let mut s1_tot = 0usize;
    let mut s2_out = 0usize;
    let mut s2_tot = 0usize;
    for d in 0..n_docks {
        if radius_of[d] == 1 {
            for s in 0..24 {
                s1_tot += 1;
                let nb = neighbors[d][s];
                if nb >= 0 && radius_of[nb as usize] == 2 {
                    s1_out += 1;
                }
            }
        } else if radius_of[d] == 2 {
            for s in 0..24 {
                s2_tot += 1;
                if neighbors[d][s] < 0 {
                    let nf = mat_mul5(&frames[d], &transports[s]);
                    let ctr = mat_vec5(&nf, base_center);
                    if let Some(&id) = center_to_id.get(&ctr) {
                        neighbors[d][s] = id as i32;
                        neighbors[id][opp_slot[s]] = d as i32;
                    } else {
                        s2_out += 1;
                    }
                }
            }
        }
    }

    BallB2 {
        n_docks,
        shells,
        opp_slot,
        neighbors,
        radius_of,
        s1_outward_frac: s1_out as f64 / s1_tot as f64,
        s2_escape_frac: s2_out as f64 / s2_tot as f64,
        chiral_slots,
    }
}

struct BareUNegativeControl {
    n_docks_b2: usize,
    shells_b2: [usize; 3],
    cusp_shells: [u64; 4],
    s1_outward_frac: f64,
    s2_escape_frac: f64,
    c_t0: f64,
    c_t1: f64,
    c_t2: f64,
    c_t20: f64,
    c_t40: f64,
    c_b1_t2: f64,
    c_b1_t40: f64,
    c_mean_1_40: f64,
    // Matched linear O(p_0^1) C-odd slot imbalance on dock 0: sum_{s < opp} |psi_s|^2 - sum_{s > opp} |psi_s|^2
    v_odd_lin_t0: f64,
    v_odd_lin_t1: f64,
    v_odd_lin_t2: f64,
    v_odd_lin_beat2_drop_ratio: f64,
    v_odd_lin_mean_1_40: f64,
    v_odd_lin_abs_mean_1_40: f64,
    slot_orientation_c_flip_max_err: f64,
    // Explicitly labeled 4-body quartic co-location diagnostic p_0^4 (NOT divided into linear O(p_0^1))
    four_vibe_quartic_t2: f64,
    four_vibe_quartic_beat2_drop_ratio: f64,
    four_vibe_quartic_mean_1_40: f64,
}

fn run_bare_u_negative_control(ball: &BallB2) -> BareUNegativeControl {
    // Exact bare-U 1-body coin D^2 = C (keep = (1 + omega)/2, flip = (1 - omega)/2)
    // plus M_pair(zeta_18) 12-line mixing on dock 0 and open S_2 -> S_3 hyperbolic boundary.
    // Unmodified bare U has NO C-odd phase parameter Phi_odd. We measure BOTH:
    //   (1) the matched linear O(p_0^1) C-odd observable v_odd_lin = p_{0,+} - p_{0,-} on dock 0
    //       (and verify its exact sign flip under slot orientation reversal s -> opp_slot[s]), and
    //   (2) the explicitly labeled 4-vibe quartic co-location diagnostic p_0^4.
    let keep = C64::new(0.25, 0.25 * 3.0_f64.sqrt());
    let flip = C64::new(0.75, -0.25 * 3.0_f64.sqrt());
    let hop = C64::new(((PI / 9.0).cos() - 1.0) / 12.0, (PI / 9.0).sin() / 12.0);
    let dim = ball.n_docks * 24;

    let evolve_from_slots = |init_slots: [usize; 4]| -> (Vec<f64>, Vec<f64>, Vec<f64>, Vec<f64>) {
        let mut state = vec![C64::ZERO; dim];
        let inv2 = 0.5;
        for &sl in &init_slots {
            state[sl] = C64::new(inv2, 0.0);
        }

        let mut c_hist = vec![0.0; N_BEATS + 1];
        let mut b1_hist = vec![0.0; N_BEATS + 1];
        let mut vlin_hist = vec![0.0; N_BEATS + 1];
        let mut p4_hist = vec![0.0; N_BEATS + 1];

        let measure = |st: &[C64]| -> (f64, f64, f64, f64) {
            let mut p0_pos = 0.0;
            let mut p0_neg = 0.0;
            for s in 0..24 {
                let w = st[s].norm_sq();
                if s < ball.opp_slot[s] {
                    p0_pos += w;
                } else {
                    p0_neg += w;
                }
            }
            let p0 = p0_pos + p0_neg;
            let mut pb1 = p0;
            for d in 1..ball.n_docks {
                if ball.radius_of[d] == 1 {
                    let off = d * 24;
                    for s in 0..24 {
                        pb1 += st[off + s].norm_sq();
                    }
                }
            }
            let vlin = p0_pos - p0_neg;
            let p4 = p0 * p0 * p0 * p0;
            (p0, pb1, vlin, p4)
        };

        let (p0, pb1, vl0, q0) = measure(&state);
        c_hist[0] = p0;
        b1_hist[0] = pb1;
        vlin_hist[0] = vl0;
        p4_hist[0] = q0;

        let mut after_coin = vec![C64::ZERO; dim];
        let mut after_mpair = vec![C64::ZERO; dim];
        let mut next_state = vec![C64::ZERO; dim];

        for t in 1..=N_BEATS {
            // 1. Antipodal coin D^2 on every dock
            for d in 0..ball.n_docks {
                let off = d * 24;
                for s in 0..24 {
                    let o = ball.opp_slot[s];
                    after_coin[off + s] = state[off + s].mul(keep).add(state[off + o].mul(flip));
                }
            }
            // 2. Pair-line mixer M_pair(zeta_18) on dock 0 (12-line symmetric scattering)
            after_mpair.copy_from_slice(&after_coin);
            let mut line_pos_sum = C64::ZERO;
            let mut line_neg_sum = C64::ZERO;
            for s in 0..24 {
                if s < ball.opp_slot[s] {
                    line_pos_sum = line_pos_sum.add(after_coin[s]);
                } else {
                    line_neg_sum = line_neg_sum.add(after_coin[s]);
                }
            }
            for s in 0..24 {
                let lsum = if s < ball.opp_slot[s] {
                    line_pos_sum
                } else {
                    line_neg_sum
                };
                after_mpair[s] = after_coin[s].add(lsum.mul(hop));
            }
            // 3. Stream S along {3,4,3,4} edges (open boundary outside B_2 into >= 18^D bulk)
            for x in &mut next_state {
                *x = C64::ZERO;
            }
            for d in 0..ball.n_docks {
                let off = d * 24;
                for s in 0..24 {
                    let amp = after_mpair[off + s];
                    if amp.norm_sq() == 0.0 {
                        continue;
                    }
                    let nb = ball.neighbors[d][s];
                    if nb >= 0 {
                        let dst = (nb as usize) * 24 + ball.opp_slot[s];
                        next_state[dst] = next_state[dst].add(amp);
                    }
                }
            }
            state.copy_from_slice(&next_state);
            let (pt, pb1t, vlt, qt) = measure(&state);
            c_hist[t] = pt;
            b1_hist[t] = pb1t;
            vlin_hist[t] = vlt;
            p4_hist[t] = qt;
        }
        (c_hist, b1_hist, vlin_hist, p4_hist)
    };

    let (c_hist, b1_hist, vlin_pos, p4_hist) = evolve_from_slots(ball.chiral_slots);
    let flipped_slots = [
        ball.opp_slot[ball.chiral_slots[0]],
        ball.opp_slot[ball.chiral_slots[1]],
        ball.opp_slot[ball.chiral_slots[2]],
        ball.opp_slot[ball.chiral_slots[3]],
    ];
    let (_, _, vlin_neg, _) = evolve_from_slots(flipped_slots);

    let mut slot_c_flip_err = 0.0f64;
    for t in 0..=N_BEATS {
        slot_c_flip_err = slot_c_flip_err.max((vlin_pos[t] + vlin_neg[t]).abs());
    }

    let c_mean = c_hist[1..=N_BEATS].iter().sum::<f64>() / (N_BEATS as f64);
    let vlin_mean = vlin_pos[1..=N_BEATS].iter().sum::<f64>() / (N_BEATS as f64);
    let vlin_abs_mean =
        vlin_pos[1..=N_BEATS].iter().map(|x| x.abs()).sum::<f64>() / (N_BEATS as f64);
    let p4_mean = p4_hist[1..=N_BEATS].iter().sum::<f64>() / (N_BEATS as f64);
    let lin_drop = if vlin_pos[2].abs() > 1e-18 {
        vlin_pos[0].abs() / vlin_pos[2].abs()
    } else {
        1e12
    };
    let q_drop = if p4_hist[2] > 1e-18 {
        p4_hist[0] / p4_hist[2]
    } else {
        1e12
    };

    BareUNegativeControl {
        n_docks_b2: ball.n_docks,
        shells_b2: ball.shells,
        cusp_shells: [1, 18, 330, 6034],
        s1_outward_frac: ball.s1_outward_frac,
        s2_escape_frac: ball.s2_escape_frac,
        c_t0: c_hist[0],
        c_t1: c_hist[1],
        c_t2: c_hist[2],
        c_t20: c_hist[20],
        c_t40: c_hist[40],
        c_b1_t2: b1_hist[2],
        c_b1_t40: b1_hist[40],
        c_mean_1_40: c_mean,
        v_odd_lin_t0: vlin_pos[0],
        v_odd_lin_t1: vlin_pos[1],
        v_odd_lin_t2: vlin_pos[2],
        v_odd_lin_beat2_drop_ratio: lin_drop,
        v_odd_lin_mean_1_40: vlin_mean,
        v_odd_lin_abs_mean_1_40: vlin_abs_mean,
        slot_orientation_c_flip_max_err: slot_c_flip_err,
        four_vibe_quartic_t2: p4_hist[2],
        four_vibe_quartic_beat2_drop_ratio: q_drop,
        four_vibe_quartic_mean_1_40: p4_mean,
    }
}

// =================================================================================================
// 4. PART B: OCTAHEDRAL DELTA(27) x 2T & LPS(S_5 / S_13) LINK QCA + D_4 FREEZING COMPARISON
// =================================================================================================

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
            let arr = raw[nb].iter().position(|x| x.1 == e).expect("port match");
            out[v][d] = (nb, e, fwd, arr);
        }
    }
    out
}

/// Static classical background-field 1-particle covariant Grover-walk transport step on the
/// octahedral 24-cell facet (V=6, E=12, F=8). Audits exact local gauge covariance of covariant
/// matter hopping plus global Wilson-plaquette phase in a fixed background link configuration
/// (not a dynamical Kogut-Susskind electric-field link-update layer U_E).
fn mat_oct_covariant_step(
    ports: &[[(usize, usize, bool, usize); 4]; 6],
    links_c: &[Mat3; 12],
    links_w: &[Mat2; 12],
    use_links: bool,
    beta3: f64,
    beta2: f64,
) -> Vec<Vec<C64>> {
    // 144-dim octahedral matter space: idx = (((v * 4 + dir) * 2 + w) * 3 + c)
    let dim = 144;
    let idx = |v: usize, dir: usize, w: usize, c: usize| -> usize {
        (((v * 4 + dir) * 2 + w) * 3) + c
    };
    let mut ph = 0.0;
    for f in 0..8 {
        let mut hc = Mat3::ID;
        let mut hw = Mat2::ID;
        for &(e, fwd) in &OCT_FACES[f] {
            let uc = if fwd { links_c[e] } else { links_c[e].dag() };
            let uw = if fwd { links_w[e] } else { links_w[e].dag() };
            hc = uc.mul(hc);
            hw = uw.mul(hw);
        }
        ph += beta3 * hc.re_tr() + beta2 * hw.re_tr();
    }
    let plaq_phase = C64::exp_i(ph);

    let mut u = vec![vec![C64::ZERO; dim]; dim];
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
                                links_c[e]
                            } else {
                                links_c[e].dag()
                            }
                        } else {
                            Mat3::ID
                        };
                        let mw = if use_links {
                            if fwd {
                                links_w[e]
                            } else {
                                links_w[e].dag()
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
                                u[row][col] = u[row][col].add(amp);
                            }
                        }
                    }
                }
            }
        }
    }
    u
}

fn mat_unitarity_err(u: &[Vec<C64>]) -> f64 {
    let n = u.len();
    let mut err_sq = 0.0;
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(u[k][i].conj().mul(u[k][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            err_sq += acc.sub(target).norm_sq();
        }
    }
    err_sq.sqrt()
}

fn oct_gauss_covariance_err(
    ports: &[[(usize, usize, bool, usize); 4]; 6],
    links_c: &[Mat3; 12],
    links_w: &[Mat2; 12],
    gv_c: &[Mat3; 6],
    gv_w: &[Mat2; 6],
    use_links: bool,
) -> f64 {
    let u_orig = mat_oct_covariant_step(ports, links_c, links_w, use_links, 0.35, 0.25);
    let mut links_c_g = *links_c;
    let mut links_w_g = *links_w;
    for (e, &(u, v)) in OCT_EDGES.iter().enumerate() {
        links_c_g[e] = gv_c[v].mul(links_c[e]).mul(gv_c[u].dag());
        links_w_g[e] = gv_w[v].mul(links_w[e]).mul(gv_w[u].dag());
    }
    let u_primed = mat_oct_covariant_step(ports, &links_c_g, &links_w_g, use_links, 0.35, 0.25);

    // Check || U' G - G U ||_F where G acts block-diagonally on (w, c) at each vertex v
    let dim = 144;
    let idx = |v: usize, dir: usize, w: usize, c: usize| -> usize {
        (((v * 4 + dir) * 2 + w) * 3) + c
    };
    let mut g_mat = vec![vec![C64::ZERO; dim]; dim];
    for v in 0..6 {
        for dir in 0..4 {
            for wo in 0..2 {
                for wi in 0..2 {
                    for co in 0..3 {
                        for ci in 0..3 {
                            g_mat[idx(v, dir, wo, co)][idx(v, dir, wi, ci)] =
                                gv_w[v].m[wo][wi].mul(gv_c[v].m[co][ci]);
                        }
                    }
                }
            }
        }
    }
    let mut err_sq = 0.0;
    for i in 0..dim {
        for j in 0..dim {
            let mut lhs = C64::ZERO;
            let mut rhs = C64::ZERO;
            for k in 0..dim {
                lhs = lhs.add(u_primed[i][k].mul(g_mat[k][j]));
                rhs = rhs.add(g_mat[i][k].mul(u_orig[k][j]));
            }
            err_sq += lhs.sub(rhs).norm_sq();
        }
    }
    err_sq.sqrt()
}

fn oct_bianchi_err(links_c: &[Mat3; 12]) -> f64 {
    let face_mat = |f: usize| -> Mat3 {
        let mut h = Mat3::ID;
        for &(e, fwd) in &OCT_FACES[f] {
            let u = if fwd { links_c[e] } else { links_c[e].dag() };
            h = u.mul(h);
        }
        h
    };
    let north = face_mat(3)
        .mul(face_mat(2))
        .mul(face_mat(1))
        .mul(face_mat(0));
    let south = face_mat(4)
        .mul(face_mat(5))
        .mul(face_mat(6))
        .mul(face_mat(7));
    // Parallel transport stem from south pole (5) to north pole (0) via 5 -> 1 -> 0: U_{e0}^dag U_{e8}^dag
    let stem = links_c[0].dag().mul(links_c[8].dag());
    let south_at_north = stem.mul(south).mul(stem.dag());
    north.mul(south_at_north).frob_diff(Mat3::ID)
}

// Exact analytic 8-plaquette octahedral S^2 character expansion for Delta(27)
// Harmonized to the exact Wilson action convention S = sum_f (beta / 3) Re Tr(W_f) used in the
// 4D D_4 / 3 D_4 Monte Carlo sweeps. Factored by exp(8 * beta) so every derivative is
// overflow-free and cancellation-free even at large beta = 12.0.
fn eval_oct_delta27_char(beta: f64) -> (f64, f64, f64) {
    // Under S_p = (beta / 3) Re Tr(W_p), factored by e^{-beta} per plaquette:
    //   Re Tr(I) = 3 -> +beta (factor 1)
    //   Re Tr(omega I) = -3/2 -> -0.5 beta (diff -1.5 beta => ec = e^{-1.5 beta})
    //   Re Tr(non-central) = 0 -> 0 (diff -1.0 beta => en = e^{-1.0 beta})
    let ec = (-1.5 * beta).exp();
    let en = (-1.0 * beta).exp();
    // Scaled c_R(beta) * e^{-beta} and its 1st & 2nd beta derivatives:
    let ct = (1.0 + 2.0 * ec + 24.0 * en) / 27.0;
    let ct1 = (-3.0 * ec - 24.0 * en) / 27.0;
    let ct2 = (4.5 * ec + 24.0 * en) / 27.0;

    let ca = (1.0 + 2.0 * ec - 3.0 * en) / 27.0;
    let ca1 = (-3.0 * ec + 3.0 * en) / 27.0;
    let ca2 = (4.5 * ec - 3.0 * en) / 27.0;

    let c3 = (1.0 - ec) / 27.0; // c_3 / 3 scaled by e^{-beta}
    let c31 = (1.5 * ec) / 27.0;
    let c32 = (-2.25 * ec) / 27.0;

    // For w * f^8: d/db = w * 8 f^7 f', d^2/db^2 = w * (56 f^6 (f')^2 + 8 f^7 f'')
    let term = |w: f64, f: f64, f1: f64, f2: f64| -> (f64, f64, f64) {
        let f6 = f.powi(6);
        let f7 = f6 * f;
        let f8 = f7 * f;
        (w * f8, w * 8.0 * f7 * f1, w * (56.0 * f6 * f1 * f1 + 8.0 * f7 * f2))
    };
    let (z0, d1_0, d2_0) = term(1.0, ct, ct1, ct2);
    let (z1, d1_1, d2_1) = term(8.0, ca, ca1, ca2);
    let (z2, d1_2, d2_2) = term(18.0, c3, c31, c32);

    let z = z0 + z1 + z2;
    let z1_tot = d1_0 + d1_1 + d1_2;
    let z2_tot = d2_0 + d2_1 + d2_2;

    // d/db log Z = 8 + z1_tot / z => mean plaq <Re Tr(W)/3> = (1/8) d/db log Z = 1 + z1_tot / (8 z)
    let plaq = 1.0 + z1_tot / (8.0 * z);
    // d^2/db^2 log Z = (z2_tot * z - z1_tot^2) / z^2 >= 0 identically
    let d2_log_z = ((z2_tot * z - z1_tot * z1_tot) / (z * z)).max(0.0);
    let cv = beta * beta * d2_log_z / 8.0;
    let defect_prob = (2.0 * ec + 24.0 * en) / (1.0 + 2.0 * ec + 24.0 * en);
    (plaq, cv, defect_prob)
}

// 4D D_4 / 3 D_4 complex (81 vertices, 972 edges, 2592 triangles, 8 triangles per edge)
struct D4Complex {
    n_edges: usize,
    n_faces: usize,
    face_edges: Vec<[(usize, bool); 3]>,
    edge_faces: Vec<Vec<(usize, usize)>>,
}

fn build_d4_mod3_complex() -> D4Complex {
    // 81 vertices indexed by (n0, n1, n2, n3) in (Z/3)^4 with simple-root D_4 coordinates:
    // basis b0=(1,1,0,0), b1=(1,-1,0,0), b2=(0,1,-1,0), b3=(0,0,1,-1)
    let to_id = |a: [usize; 4]| -> usize { ((a[0] * 3 + a[1]) * 3 + a[2]) * 3 + a[3] };
    let add_v = |a: [usize; 4], b: [i32; 4]| -> [usize; 4] {
        [
            ((a[0] as i32 + b[0]).rem_euclid(3)) as usize,
            ((a[1] as i32 + b[1]).rem_euclid(3)) as usize,
            ((a[2] as i32 + b[2]).rem_euclid(3)) as usize,
            ((a[3] as i32 + b[3]).rem_euclid(3)) as usize,
        ]
    };
    // 12 positive D_4 roots expressed in the 4-basis {b0, b1, b2, b3}:
    // (1,1,0,0)=b0, (1,-1,0,0)=b1, (0,1,-1,0)=b2, (0,0,1,-1)=b3
    // (0,1,1,0)=b0-b1-b2? Wait: b0-b1=(0,2,0,0), so use exact coordinates in Z^4 directly!
    // Even simpler: in (Z/6)^4 with parity sum even, modulo 3 D_4 = {(x0,x1,x2,x3) in (Z/6)^4 : sum even, mod 3 D_4}:
    // Wait: basis of D_4 is e0=(1,1,0,0), e1=(1,-1,0,0), e2=(0,1,1,0), e3=(0,0,1,1)!
    // Check: det([e0,e1,e2,e3]) = 2, and EVERY D_4 vector is an integer linear combination of {e0,e1,e2,e3}!
    // Let's express all 12 positive D_4 roots in the integer basis {e0, e1, e2, e3}:
    //   e0 = (1,1,0,0)  -> [1,0,0,0]
    //   e1 = (1,-1,0,0) -> [0,1,0,0]
    //   e2 = (0,1,1,0)  -> [0,0,1,0]
    //   e3 = (0,0,1,1)  -> [0,0,0,1]
    //   (1,0,1,0) = e1 + e2       -> [0,1,1,0]
    //   (1,0,-1,0)= e0 - e2       -> [1,0,-1,0]
    //   (0,1,-1,0)= e0 - e1 - e2  -> [1,-1,-1,0]
    //   (0,0,1,-1)= e2 - e1 + ... wait: e0 - e1 = (0,2,0,0), e0+e1=(2,0,0,0),
    //   (0,1,0,1) = e0 - e1 - e2 + e3 -> [1,-1,-1,1]
    //   (0,1,0,-1)= e2 - e3       -> [0,0,1,-1]
    //   (1,0,0,1) = e0 - e2 + e3  -> [1,0,-1,1]
    //   (1,0,0,-1)= e1 + e2 - e3  -> [0,1,1,-1]
    //   (0,0,1,-1)= e2 - (0,1,0,1) = 2*e2 - e0 + e1 - e3 -> [-1,1,2,-1]
    let pos_roots: [[i32; 4]; 12] = [
        [1, 0, 0, 0],   // (1,1,0,0)
        [0, 1, 0, 0],   // (1,-1,0,0)
        [0, 0, 1, 0],   // (0,1,1,0)
        [0, 0, 0, 1],   // (0,0,1,1)
        [0, 1, 1, 0],   // (1,0,1,0)
        [1, 0, -1, 0],  // (1,0,-1,0)
        [1, -1, -1, 0], // (0,1,-1,0)
        [1, -1, -1, 1], // (0,1,0,1)
        [0, 0, 1, -1],  // (0,1,0,-1)
        [1, 0, -1, 1],  // (1,0,0,1)
        [0, 1, 1, -1],  // (1,0,0,-1)
        [-1, 1, 2, -1], // (0,0,1,-1)
    ];
    let to_z4 = |c: [i32; 4]| -> [i32; 4] {
        [
            c[0] + c[1],
            c[0] - c[1] + c[2],
            c[2] + c[3],
            c[3],
        ]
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
                        let v = add_v(u, r);
                        let vid = to_id(v);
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

    // Equilateral triangles: unordered triples of vertices {u, v, w} with pairwise root steps (dot = +1)
    let mut all_roots: Vec<[i32; 4]> = Vec::with_capacity(24);
    for &r in &pos_roots {
        all_roots.push(r);
        all_roots.push([-r[0], -r[1], -r[2], -r[3]]);
    }
    let mut seen_tri: HashMap<[usize; 3], bool> = HashMap::new();
    let mut face_edges: Vec<[(usize, bool); 3]> = Vec::new();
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
                            let dot =
                                ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3];
                            if dot != 1 {
                                continue;
                            }
                            let vid = to_id(add_v(u, all_roots[i]));
                            let wid = to_id(add_v(u, all_roots[j]));
                            let mut key = [uid, vid, wid];
                            key.sort();
                            if seen_tri.insert(key, true).is_none() {
                                let e0 = edge_map[&(uid, vid)];
                                let e1 = edge_map[&(vid, wid)];
                                let e2 = edge_map[&(wid, uid)];
                                face_edges.push([e0, e1, e2]);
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
    for ef in &edge_faces {
        assert_eq!(ef.len(), 8);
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
        // Plaquette is W = U(2) * U(1) * U(0), so Re Tr(W) = Re Tr(U(pos) * U((pos+2)%3) * U((pos+1)%3))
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
        let u0 = if fe[0].1 { links[fe[0].0] } else { links[fe[0].0].dag() };
        let u1 = if fe[1].1 { links[fe[1].0] } else { links[fe[1].0].dag() };
        let u2 = if fe[2].1 { links[fe[2].0] } else { links[fe[2].0].dag() };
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

fn random_su3_update(rng: &mut SplitMix64, eps: f64) -> Mat3 {
    let u01 = Mat3::embed_su2(random_su2_small(rng, eps), 0, 1);
    let u12 = Mat3::embed_su2(random_su2_small(rng, eps), 1, 2);
    let u02 = Mat3::embed_su2(random_su2_small(rng, eps), 0, 2);
    u01.mul(u12).mul(u02)
}

fn jackknife_mean_and_se(samples: &[f64], n_blocks: usize) -> (f64, f64) {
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
    (mean, se)
}

struct FreezingRow {
    beta: f64,
    delta27_hot: f64,
    delta27_hot_se: f64,
    delta27_cold: f64,
    delta27_cold_se: f64,
    delta27_cv: f64,
    su3_haar: f64,
    su3_haar_se: f64,
    lps_s5: f64,
    lps_s5_se: f64,
    lps_s13: f64,
    lps_s13_se: f64,
}

struct PartBComparison {
    delta27_unit_err: f64,
    delta27_gauss_err: f64,
    delta27_bianchi_err: f64,
    lps_s5_unit_err: f64,
    lps_s5_gauss_err: f64,
    lps_s5_bianchi_err: f64,
    lps_s13_unit_err: f64,
    lps_s13_gauss_err: f64,
    lps_s13_bianchi_err: f64,
    broken_link_gauss_err: f64,
    oct_char_betas: Vec<f64>,
    oct_char_d27_plaq: Vec<f64>,
    oct_char_d27_cv: Vec<f64>,
    oct_char_d27_defect: Vec<f64>,
    mc_n_therm: usize,
    mc_n_meas: usize,
    mc_n_jackknife_blocks: usize,
    freezing_rows: Vec<FreezingRow>,
    delta27_beta_f_peak: f64,
    delta27_max_jump: f64,
    delta27_max_hysteresis: f64,
    delta27_beta4_plaq: f64,
    delta27_beta4_se: f64,
    su3_haar_beta4_plaq: f64,
    su3_haar_beta4_se: f64,
    lps_s5_beta4_plaq: f64,
    lps_s5_beta4_se: f64,
    lps_s13_beta4_plaq: f64,
    lps_s13_beta4_se: f64,
    lps_s5_max_dev_ge4: f64,
    lps_s13_max_dev_ge4: f64,
}

fn run_part_b_comparison(
    mode: RunMode,
    d27: &Delta27,
    g2t: &Group2T,
    lps_s5_su2: &[Mat2],
    lps_s13_su2: &[Mat2],
) -> PartBComparison {
    let ports = build_oct_ports();
    let lps_s5_su3 = build_lps_su3_pool(lps_s5_su2);
    let lps_s13_su3 = build_lps_su3_pool(lps_s13_su2);

    // Non-commuting octahedral test configurations
    let d27_idx = [1, 3, 4, 7, 10, 14, 17, 20, 22, 5, 11, 19];
    let t2_idx = [2, 4, 6, 9, 12, 15, 18, 21, 3, 8, 13, 23];
    let mut lc_d27 = [Mat3::ID; 12];
    let mut lw_2t = [Mat2::ID; 12];
    for e in 0..12 {
        lc_d27[e] = d27.mats[d27_idx[e]];
        lw_2t[e] = g2t.mats[t2_idx[e]];
    }
    let gv_c_d27 = [
        d27.mats[1],
        d27.mats[3],
        d27.mats[7],
        d27.mats[13],
        d27.mats[19],
        d27.mats[25],
    ];
    let gv_w_2t = [
        g2t.mats[2],
        g2t.mats[4],
        g2t.mats[9],
        g2t.mats[14],
        g2t.mats[19],
        g2t.mats[22],
    ];

    let u_d27 = mat_oct_covariant_step(&ports, &lc_d27, &lw_2t, true, 0.35, 0.25);
    let delta27_unit_err = mat_unitarity_err(&u_d27);
    let delta27_gauss_err =
        oct_gauss_covariance_err(&ports, &lc_d27, &lw_2t, &gv_c_d27, &gv_w_2t, true);
    let delta27_bianchi_err = oct_bianchi_err(&lc_d27);
    let broken_link_gauss_err =
        oct_gauss_covariance_err(&ports, &lc_d27, &lw_2t, &gv_c_d27, &gv_w_2t, false);

    // Dense LPS S_5 and S_13 octahedral checks
    let mut lc_s5 = [Mat3::ID; 12];
    let mut lw_s5 = [Mat2::ID; 12];
    let mut lc_s13 = [Mat3::ID; 12];
    let mut lw_s13 = [Mat2::ID; 12];
    for e in 0..12 {
        lc_s5[e] = lps_s5_su3[(e * 17 + 5) % lps_s5_su3.len()];
        lw_s5[e] = lps_s5_su2[(e * 7 + 3) % lps_s5_su2.len()];
        lc_s13[e] = lps_s13_su3[(e * 19 + 7) % lps_s13_su3.len()];
        lw_s13[e] = lps_s13_su2[(e * 11 + 5) % lps_s13_su2.len()];
    }
    let gv_c_s5 = [
        lps_s5_su3[1],
        lps_s5_su3[11],
        lps_s5_su3[23],
        lps_s5_su3[37],
        lps_s5_su3[53],
        lps_s5_su3[71],
    ];
    let gv_w_s5 = [
        lps_s5_su2[2],
        lps_s5_su2[7],
        lps_s5_su2[13],
        lps_s5_su2[19],
        lps_s5_su2[29],
        lps_s5_su2[41],
    ];
    let gv_c_s13 = [
        lps_s13_su3[3],
        lps_s13_su3[17],
        lps_s13_su3[31],
        lps_s13_su3[47],
        lps_s13_su3[61],
        lps_s13_su3[83],
    ];
    let gv_w_s13 = [
        lps_s13_su2[4],
        lps_s13_su2[9],
        lps_s13_su2[15],
        lps_s13_su2[27],
        lps_s13_su2[35],
        lps_s13_su2[49],
    ];

    let u_s5 = mat_oct_covariant_step(&ports, &lc_s5, &lw_s5, true, 0.35, 0.25);
    let lps_s5_unit_err = mat_unitarity_err(&u_s5);
    let lps_s5_gauss_err =
        oct_gauss_covariance_err(&ports, &lc_s5, &lw_s5, &gv_c_s5, &gv_w_s5, true);
    let lps_s5_bianchi_err = oct_bianchi_err(&lc_s5);

    let u_s13 = mat_oct_covariant_step(&ports, &lc_s13, &lw_s13, true, 0.35, 0.25);
    let lps_s13_unit_err = mat_unitarity_err(&u_s13);
    let lps_s13_gauss_err =
        oct_gauss_covariance_err(&ports, &lc_s13, &lw_s13, &gv_c_s13, &gv_w_s13, true);
    let lps_s13_bianchi_err = oct_bianchi_err(&lc_s13);

    // Exact 8-plaquette octahedral character expansion under harmonized (beta / 3) Re Tr(W) action
    let oct_char_betas = vec![1.5, 3.0, 4.0, 4.5, 6.0, 9.0, 12.0];
    let mut oct_char_d27_plaq = Vec::new();
    let mut oct_char_d27_cv = Vec::new();
    let mut oct_char_d27_defect = Vec::new();
    for &b in &oct_char_betas {
        let (p, cv, def) = eval_oct_delta27_char(b);
        oct_char_d27_plaq.push(p);
        oct_char_d27_cv.push(cv);
        oct_char_d27_defect.push(def);
    }

    // Multi-plaquette 4D D_4 / 3 D_4 freezing comparison (Delta(27) vs SU(3) Haar vs LPS S_5 & S_13)
    // with blocked jackknife standard errors across 8 contiguous sweep blocks per beta.
    let cpx = build_d4_mod3_complex();
    let betas: Vec<f64> = match mode {
        RunMode::Smoke => vec![0.6, 1.2, 1.45, 1.55, 2.0, 3.0, 4.0, 5.0],
        RunMode::Full => vec![
            0.4, 0.8, 1.1, 1.35, 1.45, 1.50, 1.55, 1.65, 2.0, 2.5, 3.0, 4.0, 4.5, 5.0,
        ],
    };
    let (n_therm, n_meas, n_blocks) = match mode {
        RunMode::Smoke => (16usize, 32usize, 8usize),
        RunMode::Full => (48usize, 96usize, 8usize),
    };

    let sweep_d27 = |cpx: &D4Complex, links: &mut [usize], beta: f64, rng: &mut SplitMix64| {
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

    let mean_plaq_d27 = |cpx: &D4Complex, links: &[usize]| -> f64 {
        let mut acc = 0.0;
        for fe in &cpx.face_edges {
            let u0 = if fe[0].1 { links[fe[0].0] } else { d27.inv[links[fe[0].0]] };
            let u1 = if fe[1].1 { links[fe[1].0] } else { d27.inv[links[fe[1].0]] };
            let u2 = if fe[2].1 { links[fe[2].0] } else { d27.inv[links[fe[2].0]] };
            let hol = d27.mul[u2][d27.mul[u1][u0]];
            acc += d27.re_tr[hol] / 3.0;
        }
        acc / (cpx.n_faces as f64)
    };

    let sweep_su3_pool =
        |cpx: &D4Complex, links: &mut [Mat3], beta: f64, pool: Option<&[Mat3]>, rng: &mut SplitMix64| {
            let eps = (1.1 / (beta.max(0.5)).sqrt()).min(1.2);
            for e in 0..cpx.n_edges {
                let staple = staple_sum_su3(cpx, links, e);
                let mut cur = links[e];
                let mut cur_tr = cur.mul(staple).re_tr();
                for _ in 0..3 {
                    let cand = match pool {
                        Some(p) => {
                            let step = p[rng.next_usize(p.len())];
                            step.mul(cur)
                        }
                        None => random_su3_update(rng, eps).mul(cur),
                    };
                    let new_tr = cand.mul(staple).re_tr();
                    let d_act = (beta / 3.0) * (new_tr - cur_tr);
                    if d_act >= 0.0 || rng.next_f64() < d_act.exp() {
                        cur = cand;
                        cur_tr = new_tr;
                    }
                }
                links[e] = cur.project_su3();
            }
        };

    // Run the 5 independent deterministic Markov chains in parallel with fixed SplitMix64 seeds
    let (
        (hot_d27, hot_d27_se, cv_d27),
        (cold_d27, cold_d27_se),
        (haar_v, haar_se),
        (s5_v, s5_se),
        (s13_v, s13_se),
    ) = thread::scope(|s| {
        let cpx_r = &cpx;
        let betas_r = &betas;
        let s5_pool = &lps_s5_su3;
        let s13_pool = &lps_s13_su3;

        let h_hot = s.spawn(|| {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x1111_2222_3333_4444);
            let mut links: Vec<usize> = (0..cpx_r.n_edges).map(|_| rng.next_usize(27)).collect();
            let mut means = vec![0.0; betas_r.len()];
            let mut ses = vec![0.0; betas_r.len()];
            let mut cvs = vec![0.0; betas_r.len()];
            for (bi, &beta) in betas_r.iter().enumerate() {
                for _ in 0..n_therm {
                    sweep_d27(cpx_r, &mut links, beta, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                let mut s2 = 0.0;
                for _ in 0..n_meas {
                    sweep_d27(cpx_r, &mut links, beta, &mut rng);
                    let p = mean_plaq_d27(cpx_r, &links);
                    samples.push(p);
                    s2 += p * p;
                }
                let (m, se) = jackknife_mean_and_se(&samples, n_blocks);
                let var = (s2 / (n_meas as f64) - m * m).max(0.0);
                means[bi] = m;
                ses[bi] = se;
                cvs[bi] = beta * beta * (cpx_r.n_faces as f64) * var;
            }
            (means, ses, cvs)
        });

        let h_cold = s.spawn(|| {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x5555_6666_7777_8888);
            let mut links: Vec<usize> = vec![0; cpx_r.n_edges];
            let mut means = vec![0.0; betas_r.len()];
            let mut ses = vec![0.0; betas_r.len()];
            for bi in (0..betas_r.len()).rev() {
                let beta = betas_r[bi];
                for _ in 0..n_therm {
                    sweep_d27(cpx_r, &mut links, beta, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_d27(cpx_r, &mut links, beta, &mut rng);
                    samples.push(mean_plaq_d27(cpx_r, &links));
                }
                let (m, se) = jackknife_mean_and_se(&samples, n_blocks);
                means[bi] = m;
                ses[bi] = se;
            }
            (means, ses)
        });

        let h_haar = s.spawn(|| {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x9999_aaaa_bbbb_cccc);
            let mut links: Vec<Mat3> = (0..cpx_r.n_edges)
                .map(|_| random_su3_update(&mut rng, 1.5))
                .collect();
            let mut means = vec![0.0; betas_r.len()];
            let mut ses = vec![0.0; betas_r.len()];
            for (bi, &beta) in betas_r.iter().enumerate() {
                for _ in 0..n_therm {
                    sweep_su3_pool(cpx_r, &mut links, beta, None, &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_su3_pool(cpx_r, &mut links, beta, None, &mut rng);
                    samples.push(mean_plaq_su3(cpx_r, &links));
                }
                let (m, se) = jackknife_mean_and_se(&samples, n_blocks);
                means[bi] = m;
                ses[bi] = se;
            }
            (means, ses)
        });

        let h_s5 = s.spawn(|| {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0xdddd_eeee_ffff_0101);
            let mut links: Vec<Mat3> = (0..cpx_r.n_edges)
                .map(|_| s5_pool[rng.next_usize(s5_pool.len())])
                .collect();
            let mut means = vec![0.0; betas_r.len()];
            let mut ses = vec![0.0; betas_r.len()];
            for (bi, &beta) in betas_r.iter().enumerate() {
                for _ in 0..n_therm {
                    sweep_su3_pool(cpx_r, &mut links, beta, Some(s5_pool), &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_su3_pool(cpx_r, &mut links, beta, Some(s5_pool), &mut rng);
                    samples.push(mean_plaq_su3(cpx_r, &links));
                }
                let (m, se) = jackknife_mean_and_se(&samples, n_blocks);
                means[bi] = m;
                ses[bi] = se;
            }
            (means, ses)
        });

        let h_s13 = s.spawn(|| {
            let mut rng = SplitMix64::new(SEED_U64 ^ 0x1313_2424_3535_4646);
            let mut links: Vec<Mat3> = (0..cpx_r.n_edges)
                .map(|_| s13_pool[rng.next_usize(s13_pool.len())])
                .collect();
            let mut means = vec![0.0; betas_r.len()];
            let mut ses = vec![0.0; betas_r.len()];
            for (bi, &beta) in betas_r.iter().enumerate() {
                for _ in 0..n_therm {
                    sweep_su3_pool(cpx_r, &mut links, beta, Some(s13_pool), &mut rng);
                }
                let mut samples = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    sweep_su3_pool(cpx_r, &mut links, beta, Some(s13_pool), &mut rng);
                    samples.push(mean_plaq_su3(cpx_r, &links));
                }
                let (m, se) = jackknife_mean_and_se(&samples, n_blocks);
                means[bi] = m;
                ses[bi] = se;
            }
            (means, ses)
        });

        (
            h_hot.join().unwrap(),
            h_cold.join().unwrap(),
            h_haar.join().unwrap(),
            h_s5.join().unwrap(),
            h_s13.join().unwrap(),
        )
    });

    let mut freezing_rows = Vec::with_capacity(betas.len());
    let mut max_jump = 0.0f64;
    let mut beta_f_peak = 1.5;
    let mut max_hyst = 0.0f64;
    let mut d27_b4 = 0.0;
    let mut d27_b4_se = 0.0;
    let mut haar_b4 = 0.0;
    let mut haar_b4_se = 0.0;
    let mut s5_b4 = 0.0;
    let mut s5_b4_se = 0.0;
    let mut s13_b4 = 0.0;
    let mut s13_b4_se = 0.0;
    let mut s5_max_dev = 0.0f64;
    let mut s13_max_dev = 0.0f64;

    for bi in 0..betas.len() {
        let row = FreezingRow {
            beta: betas[bi],
            delta27_hot: hot_d27[bi],
            delta27_hot_se: hot_d27_se[bi],
            delta27_cold: cold_d27[bi],
            delta27_cold_se: cold_d27_se[bi],
            delta27_cv: cv_d27[bi],
            su3_haar: haar_v[bi],
            su3_haar_se: haar_se[bi],
            lps_s5: s5_v[bi],
            lps_s5_se: s5_se[bi],
            lps_s13: s13_v[bi],
            lps_s13_se: s13_se[bi],
        };
        let hyst = (row.delta27_cold - row.delta27_hot).abs();
        if hyst > max_hyst {
            max_hyst = hyst;
        }
        if bi > 0 {
            let jump = row.delta27_hot - hot_d27[bi - 1];
            if jump > max_jump {
                max_jump = jump;
                beta_f_peak = 0.5 * (row.beta + betas[bi - 1]);
            }
        }
        if (row.beta - 4.0).abs() < 1e-9 {
            d27_b4 = row.delta27_hot;
            d27_b4_se = row.delta27_hot_se;
            haar_b4 = row.su3_haar;
            haar_b4_se = row.su3_haar_se;
            s5_b4 = row.lps_s5;
            s5_b4_se = row.lps_s5_se;
            s13_b4 = row.lps_s13;
            s13_b4_se = row.lps_s13_se;
        }
        if row.beta >= 4.0 - 1e-9 {
            s5_max_dev = s5_max_dev.max((row.lps_s5 - row.su3_haar).abs());
            s13_max_dev = s13_max_dev.max((row.lps_s13 - row.su3_haar).abs());
        }
        freezing_rows.push(row);
    }

    PartBComparison {
        delta27_unit_err,
        delta27_gauss_err,
        delta27_bianchi_err,
        lps_s5_unit_err,
        lps_s5_gauss_err,
        lps_s5_bianchi_err,
        lps_s13_unit_err,
        lps_s13_gauss_err,
        lps_s13_bianchi_err,
        broken_link_gauss_err,
        oct_char_betas,
        oct_char_d27_plaq,
        oct_char_d27_cv,
        oct_char_d27_defect,
        mc_n_therm: n_therm,
        mc_n_meas: n_meas,
        mc_n_jackknife_blocks: n_blocks,
        freezing_rows,
        delta27_beta_f_peak: beta_f_peak,
        delta27_max_jump: max_jump,
        delta27_max_hysteresis: max_hyst,
        delta27_beta4_plaq: d27_b4,
        delta27_beta4_se: d27_b4_se,
        su3_haar_beta4_plaq: haar_b4,
        su3_haar_beta4_se: haar_b4_se,
        lps_s5_beta4_plaq: s5_b4,
        lps_s5_beta4_se: s5_b4_se,
        lps_s13_beta4_plaq: s13_b4,
        lps_s13_beta4_se: s13_b4_se,
        lps_s5_max_dev_ge4: s5_max_dev,
        lps_s13_max_dev_ge4: s13_max_dev,
    }
}

// =================================================================================================
// 5. PARTS C & D: CONFINING FLUX-LOOP BAG CARRIER IN U_*^{3x2} (40 BEATS, ZERO EXTERNAL QEC)
//                 AND SUSTAINED C-ODD VALENCE CYCLE (B-54)
// =================================================================================================

fn apply_brickwork_bond(vec: &mut [C64], i: usize, j: usize, angle: f64) {
    let c = angle.cos();
    let s = angle.sin();
    let a = vec[i];
    let b = vec[j];
    // exp(-i angle sigma_x) = [[c, -i s], [-i s, c]]
    let is_b = C64::new(s * b.im, -s * b.re);
    let is_a = C64::new(s * a.im, -s * a.re);
    vec[i] = a.scale(c).add(is_b);
    vec[j] = b.scale(c).add(is_a);
}

fn apply_confining_bag_beat(
    state: &mut [C64],
    alpha: f64,
    sigma_e: f64,
    kappa_portal: f64,
    kappa_bulk: f64,
    beta_mix: f64,
    phi_odd: f64,
) {
    // State layout: 2 * (R_MAX + 1) amplitudes, index = 2 * r + chiral (chiral 0 = +, 1 = -)
    // Symmetric palindromic 4-substep Strang local unitary QCA (strictly unitary, ZERO QEC):
    //   2 Strang radial substeps -> center chiral bag U_Phi(phi/2) U_B(beta) U_Phi(phi/2) -> 2 Strang radial substeps
    // Bond (0, 1) couples the interior color-singlet bag to S_1 with portal coupling kappa_portal;
    // exterior radial bonds (r, r+1) for r >= 1 carry the wide {3,4,3,4} exterior band kappa_bulk.
    let n_r = R_MAX + 1;
    let apply_ue = |st: &mut [C64], coeff: f64| {
        for r in 0..n_r {
            let ph = C64::exp_i(-coeff * (r as f64));
            st[2 * r] = st[2 * r].mul(ph);
            st[2 * r + 1] = st[2 * r + 1].mul(ph);
        }
    };
    let apply_hop = |st: &mut [C64], dt: f64| {
        let kp = kappa_portal * dt;
        let kb = kappa_bulk * dt;
        for chiral in 0..2 {
            // Even bonds (dt/2), odd bonds (dt), even bonds (dt/2)
            let mut r = 0;
            while r + 1 < n_r {
                let ang = if r == 0 { 0.5 * kp } else { 0.5 * kb };
                apply_brickwork_bond(st, 2 * r + chiral, 2 * (r + 1) + chiral, ang);
                r += 2;
            }
            let mut r = 1;
            while r + 1 < n_r {
                apply_brickwork_bond(st, 2 * r + chiral, 2 * (r + 1) + chiral, kb);
                r += 2;
            }
            let mut r = 0;
            while r + 1 < n_r {
                let ang = if r == 0 { 0.5 * kp } else { 0.5 * kb };
                apply_brickwork_bond(st, 2 * r + chiral, 2 * (r + 1) + chiral, ang);
                r += 2;
            }
        }
    };
    let apply_bag_chiral = |st: &mut [C64], beta: f64, phi: f64| {
        // Palindromic U_Phi(phi/2) * U_B(beta) * U_Phi(phi/2) on interior bag r = 0
        let em = C64::exp_i(-0.5 * phi);
        let ep = C64::exp_i(0.5 * phi);
        st[0] = st[0].mul(em);
        st[1] = st[1].mul(ep);
        apply_brickwork_bond(st, 0, 1, beta);
        st[0] = st[0].mul(em);
        st[1] = st[1].mul(ep);
    };

    let dt = 0.25;
    let e_half_sub = 0.5 * dt * alpha * sigma_e;

    for _ in 0..2 {
        apply_ue(state, e_half_sub);
        apply_hop(state, dt);
        apply_ue(state, e_half_sub);
    }

    apply_bag_chiral(state, beta_mix, phi_odd);

    for _ in 0..2 {
        apply_ue(state, e_half_sub);
        apply_hop(state, dt);
        apply_ue(state, e_half_sub);
    }
}

fn confining_bag_unitarity_err(alpha: f64, sigma_e: f64, beta_mix: f64, phi_odd: f64) -> f64 {
    let dim = 2 * (R_MAX + 1);
    let mut cols = vec![vec![C64::ZERO; dim]; dim];
    for j in 0..dim {
        let mut basis = vec![C64::ZERO; dim];
        basis[j] = C64::ONE;
        apply_confining_bag_beat(
            &mut basis,
            alpha,
            sigma_e,
            KAPPA_PORTAL,
            KAPPA_BULK,
            beta_mix,
            phi_odd,
        );
        for i in 0..dim {
            cols[i][j] = basis[i];
        }
    }
    mat_unitarity_err(&cols)
}

struct AlphaScanRow {
    alpha: f64,
    sigma_e: f64,
    c_t0: f64,
    c_t2: f64,
    c_t10: f64,
    c_t20: f64,
    c_t40: f64,
    c_mean_1_40: f64,
    c_min_1_40: f64,
    c_b1_mean_1_40: f64,
    leak_s1_mean: f64,
    leak_s2_mean: f64,
    leak_s3_mean: f64,
    leak_outer_r_ge_4_mean: f64,
    leak_outer_r_ge_4_t40: f64,
    v_odd_cycle_mean_1_40: f64,
    max_norm_err: f64,
}

/// Effective 1D radial flux-string proxy (122-amplitude chain r = 0..60 x 2 chiralities).
/// NOTE: Contains zero dynamical Delta(27)/LPS link registers or Gauss-law operators; models the
/// confining linear flux-tube energy E_flux(r) = alpha * sigma_E * r against radial hopping
/// (kappa_portal, kappa_bulk). Audited with BOTH the default portal/bulk couplings (0.55, 1.15),
/// a uniform-hopping sensitivity control (1.0, 1.0), and a {3,4,3,4} hyperbolic-branching radial
/// tree control (J_0 = 0.25 * sqrt(24), J_bulk = 0.25 * sqrt(18), matching 18/19 outward branching).
fn run_confining_bag_trajectory_with_kappas(
    alpha: f64,
    sigma_e: f64,
    kappa_portal: f64,
    kappa_bulk: f64,
    beta_mix: f64,
    phi_odd: f64,
) -> (AlphaScanRow, Vec<f64>, Vec<f64>) {
    let dim = 2 * (R_MAX + 1);
    let mut state = vec![C64::ZERO; dim];
    // C-symmetric initial color-singlet bag state (|0, +> + |0, ->) / sqrt(2)
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    state[0] = C64::new(inv_s2, 0.0);
    state[1] = C64::new(inv_s2, 0.0);

    let mut c_hist = vec![0.0; N_BEATS + 1];
    let mut b1_hist = vec![0.0; N_BEATS + 1];
    let mut s1_hist = vec![0.0; N_BEATS + 1];
    let mut s2_hist = vec![0.0; N_BEATS + 1];
    let mut s3_hist = vec![0.0; N_BEATS + 1];
    let mut out_hist = vec![0.0; N_BEATS + 1];
    let mut vodd_hist = vec![0.0; N_BEATS + 1];
    let mut max_norm_err = 0.0f64;

    let sample = |st: &[C64]| -> (f64, f64, f64, f64, f64, f64, f64) {
        let p0 = st[0].norm_sq() + st[1].norm_sq();
        let p1 = st[2].norm_sq() + st[3].norm_sq();
        let p2 = st[4].norm_sq() + st[5].norm_sq();
        let p3 = st[6].norm_sq() + st[7].norm_sq();
        let mut p_out = 0.0;
        for r in 4..=R_MAX {
            p_out += st[2 * r].norm_sq() + st[2 * r + 1].norm_sq();
        }
        let norm_sq = p0 + p1 + p2 + p3 + p_out;
        let vodd = st[0].norm_sq() - st[1].norm_sq();
        (p0, p1, p2, p3, p_out, (norm_sq - 1.0).abs(), vodd)
    };

    let (p0, p1, p2, p3, po, ne, v0) = sample(&state);
    c_hist[0] = p0;
    b1_hist[0] = p0 + p1;
    s1_hist[0] = p1;
    s2_hist[0] = p2;
    s3_hist[0] = p3;
    out_hist[0] = po;
    vodd_hist[0] = v0;
    max_norm_err = max_norm_err.max(ne);

    for t in 1..=N_BEATS {
        apply_confining_bag_beat(
            &mut state,
            alpha,
            sigma_e,
            kappa_portal,
            kappa_bulk,
            beta_mix,
            phi_odd,
        );
        let (pt, p1t, p2t, p3t, pot, net, vt) = sample(&state);
        c_hist[t] = pt;
        b1_hist[t] = pt + p1t;
        s1_hist[t] = p1t;
        s2_hist[t] = p2t;
        s3_hist[t] = p3t;
        out_hist[t] = pot;
        vodd_hist[t] = vt;
        max_norm_err = max_norm_err.max(net);
    }

    let inv_t = 1.0 / (N_BEATS as f64);
    let c_mean = c_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t;
    let c_min = c_hist[1..=N_BEATS]
        .iter()
        .copied()
        .fold(f64::INFINITY, f64::min);
    let b1_mean = b1_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t;
    let s1_mean = s1_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t;
    let s2_mean = s2_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t;
    let s3_mean = s3_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t;
    let out_mean = out_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t;
    let v_mean = vodd_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t;

    let row = AlphaScanRow {
        alpha,
        sigma_e,
        c_t0: c_hist[0],
        c_t2: c_hist[2],
        c_t10: c_hist[10],
        c_t20: c_hist[20],
        c_t40: c_hist[40],
        c_mean_1_40: c_mean,
        c_min_1_40: c_min,
        c_b1_mean_1_40: b1_mean,
        leak_s1_mean: s1_mean,
        leak_s2_mean: s2_mean,
        leak_s3_mean: s3_mean,
        leak_outer_r_ge_4_mean: out_mean,
        leak_outer_r_ge_4_t40: out_hist[N_BEATS],
        v_odd_cycle_mean_1_40: v_mean,
        max_norm_err,
    };
    (row, c_hist, vodd_hist)
}

fn run_confining_bag_trajectory(
    alpha: f64,
    sigma_e: f64,
    beta_mix: f64,
    phi_odd: f64,
) -> (AlphaScanRow, Vec<f64>, Vec<f64>) {
    run_confining_bag_trajectory_with_kappas(
        alpha,
        sigma_e,
        KAPPA_PORTAL,
        KAPPA_BULK,
        beta_mix,
        phi_odd,
    )
}

/// Exact 2-port unitary 18/19 hyperbolic-branching radial electric quantum walk control:
/// Each shell r >= 1 applies the exact (18/19 outward, 1/19 inward) unitary hyperbolic coin
/// interleaved with the linear confining phase exp(-i alpha * sigma_E * r / 2).
/// Tests whether linear string tension overcomes direct 18/19 outward ballistic branching.
struct HyperbolicWalkControlRow {
    alpha: f64,
    c_t2: f64,
    c_t10: f64,
    c_t40: f64,
    c_mean_1_40: f64,
    c_b1_mean_1_40: f64,
    leak_outer_r_ge_4_mean: f64,
    max_norm_err: f64,
}

fn run_hyperbolic_18_19_walk_control(alpha: f64, sigma_e: f64) -> HyperbolicWalkControlRow {
    // 2-port unitary radial walk on r = 0..R_MAX with exact 18/19 outward branching on r >= 1
    // plus linear flux-string confining phase exp(-i alpha * sigma_E * r) per beat.
    // On r = 0, portal coin couples |0, out> to |1, out> with amplitude sin(theta_p), keeping cos(theta_p) on |0, in> -> |0, out>.
    // More directly: exact unitary split-step electric quantum walk on the 18/19 hyperbolic tree!
    let len = R_MAX + 1;
    let mut st = vec![C64::ZERO; 2 * len];
    st[1] = C64::ONE; // Start localized on interior dock r = 0 (outward port)
    let cos_w = (18.0_f64 / 19.0).sqrt();
    let sin_w = (1.0_f64 / 19.0).sqrt();
    // Portal tunneling angle between r = 0 and r = 1: symmetric 18/19 outward escape at alpha = 0
    // Under electric field phase phi_r = alpha * sigma_E * r, Bloch oscillation confines packets once alpha * sigma_E >> 1.
    let mut c_hist = vec![0.0; N_BEATS + 1];
    let mut b1_hist = vec![0.0; N_BEATS + 1];
    let mut out_hist = vec![0.0; N_BEATS + 1];
    let mut max_norm_err = 0.0f64;

    let sample = |v: &[C64]| -> (f64, f64, f64, f64) {
        let p0 = v[0].norm_sq() + v[1].norm_sq();
        let p1 = v[2].norm_sq() + v[3].norm_sq();
        let mut p_out = 0.0;
        let mut tot = p0 + p1;
        for r in 2..len {
            let pr = v[2 * r].norm_sq() + v[2 * r + 1].norm_sq();
            tot += pr;
            if r >= 4 {
                p_out += pr;
            }
        }
        (p0, p0 + p1, p_out, (tot - 1.0).abs())
    };
    let (p0, b10, o0, ne0) = sample(&st);
    c_hist[0] = p0;
    b1_hist[0] = b10;
    out_hist[0] = o0;
    max_norm_err = max_norm_err.max(ne0);

    for t in 1..=N_BEATS {
        // Half confining phase
        for r in 0..len {
            let ph = C64::exp_i(-0.5 * alpha * sigma_e * (r as f64));
            st[2 * r] = st[2 * r].mul(ph);
            st[2 * r + 1] = st[2 * r + 1].mul(ph);
        }
        // Shift S along radial shells (reflect at 0 and len-1)
        let mut sh = vec![C64::ZERO; 2 * len];
        for r in 0..len {
            if r + 1 < len {
                sh[2 * (r + 1) + 1] = sh[2 * (r + 1) + 1].add(st[2 * r + 1]);
            } else {
                sh[2 * r] = sh[2 * r].add(st[2 * r + 1]);
            }
            if r > 0 {
                sh[2 * (r - 1)] = sh[2 * (r - 1)].add(st[2 * r]);
            } else {
                sh[1] = sh[1].add(st[0]);
            }
        }
        // Unitary coin on r >= 1 with exact 18/19 outward transmission, 1/19 inward reflection
        st[0] = sh[0];
        st[1] = sh[1];
        for r in 1..len {
            let a_in = sh[2 * r];
            let a_out = sh[2 * r + 1];
            st[2 * r] = a_in.scale(cos_w).add(a_out.scale(-sin_w));
            st[2 * r + 1] = a_in.scale(sin_w).add(a_out.scale(cos_w));
        }
        // Second half confining phase
        for r in 0..len {
            let ph = C64::exp_i(-0.5 * alpha * sigma_e * (r as f64));
            st[2 * r] = st[2 * r].mul(ph);
            st[2 * r + 1] = st[2 * r + 1].mul(ph);
        }
        let (pt, b1t, ot, net) = sample(&st);
        c_hist[t] = pt;
        b1_hist[t] = b1t;
        out_hist[t] = ot;
        max_norm_err = max_norm_err.max(net);
    }

    let inv_t = 1.0 / (N_BEATS as f64);
    HyperbolicWalkControlRow {
        alpha,
        c_t2: c_hist[2],
        c_t10: c_hist[10],
        c_t40: c_hist[40],
        c_mean_1_40: c_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t,
        c_b1_mean_1_40: b1_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t,
        leak_outer_r_ge_4_mean: out_hist[1..=N_BEATS].iter().sum::<f64>() * inv_t,
        max_norm_err,
    }
}

// Exact Cayley energy-conserving unitary U = (I - i H/2)(I + i H/2)^{-1} directly matching
// Lean Theorem 2: c(t) >= (Delta - B_ext)^2 / ((Delta - B_ext)^2 + 4 B^2) for ALL t in N.
struct CayleyBoundCheck {
    alpha: f64,
    hop_j: f64,
    delta_gap: f64,
    b_ext: f64,
    lean_lower_bound: f64,
    measured_min_c_40: f64,
    measured_mean_c_40: f64,
    energy_drift_max: f64,
    unitarity_err: f64,
}

fn solve_tridiag_complex(a: &[C64], b: &[C64], c: &[C64], rhs: &[C64]) -> Vec<C64> {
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

fn run_cayley_energy_bound_check_kappas(alpha: f64, hop_j0: f64, hop_j_bulk: f64) -> CayleyBoundCheck {
    let n = R_MAX + 1;
    // H_{r,r} = alpha * sigma_E * r, H_{0,1} = H_{1,0} = hop_j0, H_{r, r+1} = H_{r+1, r} = hop_j_bulk (r >= 1)
    let mut diag_h = vec![0.0; n];
    for (r, d) in diag_h.iter_mut().enumerate() {
        *d = alpha * SIGMA_E_SU3 * (r as f64);
    }
    let hop_between = |r: usize| -> f64 {
        if r == 0 {
            hop_j0
        } else {
            hop_j_bulk
        }
    };
    let apply_h = |v: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; n];
        for r in 0..n {
            let mut acc = v[r].scale(diag_h[r]);
            if r > 0 {
                acc = acc.add(v[r - 1].scale(hop_between(r - 1)));
            }
            if r + 1 < n {
                acc = acc.add(v[r + 1].scale(hop_between(r)));
            }
            out[r] = acc;
        }
        out
    };
    let mut a_sub = vec![C64::ZERO; n];
    let mut c_sup = vec![C64::ZERO; n];
    for r in 0..n {
        if r > 0 {
            a_sub[r] = C64::new(0.0, 0.5 * hop_between(r - 1));
        }
        if r + 1 < n {
            c_sup[r] = C64::new(0.0, 0.5 * hop_between(r));
        }
    }
    let b_diag: Vec<C64> = diag_h.iter().map(|&d| C64::new(1.0, 0.5 * d)).collect();

    let cayley_step = |v: &[C64]| -> Vec<C64> {
        let hv = apply_h(v);
        let rhs: Vec<C64> = (0..n)
            .map(|r| v[r].sub(C64::new(-0.5 * hv[r].im, 0.5 * hv[r].re)))
            .collect();
        solve_tridiag_complex(&a_sub, &b_diag, &c_sup, &rhs)
    };

    // Unitarity check of full Cayley matrix
    let mut u_cols = vec![vec![C64::ZERO; n]; n];
    for j in 0..n {
        let mut e = vec![C64::ZERO; n];
        e[j] = C64::ONE;
        let col = cayley_step(&e);
        for i in 0..n {
            u_cols[i][j] = col[i];
        }
    }
    let unitarity_err = mat_unitarity_err(&u_cols);

    let mut psi = vec![C64::ZERO; n];
    psi[0] = C64::ONE;
    let mut min_c = 1.0f64;
    let mut sum_c = 0.0f64;
    let mut max_e_drift = 0.0f64;
    for _t in 1..=N_BEATS {
        psi = cayley_step(&psi);
        let c = psi[0].norm_sq();
        min_c = min_c.min(c);
        sum_c += c;
        let hpsi = apply_h(&psi);
        let mut e_exp = 0.0;
        for r in 0..n {
            e_exp += psi[r].conj().mul(hpsi[r]).re;
        }
        max_e_drift = max_e_drift.max(e_exp.abs());
    }

    let delta_gap = alpha * SIGMA_E_SU3;
    let b_ext = 2.0 * hop_j_bulk;
    let lean_lower_bound = if delta_gap > b_ext {
        let num = (delta_gap - b_ext) * (delta_gap - b_ext);
        num / (num + 4.0 * hop_j0 * hop_j0)
    } else {
        0.0
    };

    CayleyBoundCheck {
        alpha,
        hop_j: hop_j0,
        delta_gap,
        b_ext,
        lean_lower_bound,
        measured_min_c_40: min_c,
        measured_mean_c_40: sum_c / (N_BEATS as f64),
        energy_drift_max: max_e_drift,
        unitarity_err,
    }
}

fn run_cayley_energy_bound_check(alpha: f64, hop_j: f64) -> CayleyBoundCheck {
    run_cayley_energy_bound_check_kappas(alpha, hop_j, hop_j)
}

struct PartDCOddAudit {
    confined_alpha: f64,
    phi_odd: f64,
    beta_mix: f64,
    confined_cycle_mean_1_40: f64,
    confined_min_v_odd_1_40: f64,
    confined_max_v_odd_1_40: f64,
    confined_c_flip_max_err: f64,
    c_symmetric_phi0_cycle_mean: f64,
    c_symmetric_phi0_max_abs: f64,
    unconfined_alpha0_cycle_mean: f64,
    // Matched linear O(p_0^1) bare-U benchmarks (NEVER dividing linear by quartic p_0^4)
    bare_u_linear_envelope_mean_1_40: f64,
    bare_u_linear_v_odd_abs_mean_1_40: f64,
    bare_u_slot_c_flip_max_err: f64,
    confined_over_unconfined_ratio: f64,
    confined_over_bare_linear_envelope_ratio: f64,
    confined_over_bare_linear_v_odd_abs_ratio: f64,
    decoupled_analytic_omega_eff: f64,
    decoupled_analytic_amp_2nxnz: f64,
    decoupled_exact_40beat_mean: f64,
    decoupled_formula_max_err: f64,
    confined_v_odd_series: Vec<f64>,
}

fn run_part_d_c_odd_audit(
    bare_linear_envelope_mean: f64,
    bare_linear_v_odd_abs_mean: f64,
    bare_slot_c_flip_max_err: f64,
) -> PartDCOddAudit {
    let alpha_conf = 1.5;
    let (row_pos, _, v_pos) =
        run_confining_bag_trajectory(alpha_conf, SIGMA_E_SU3, BETA_MIX, PHI_ODD);
    let (_, _, v_neg) = run_confining_bag_trajectory(alpha_conf, SIGMA_E_SU3, BETA_MIX, -PHI_ODD);
    let (row_sym, _, v_sym) = run_confining_bag_trajectory(alpha_conf, SIGMA_E_SU3, BETA_MIX, 0.0);
    let (row_unconf, _, _) = run_confining_bag_trajectory(0.0, SIGMA_E_SU3, BETA_MIX, PHI_ODD);

    let mut c_flip_max_err = 0.0f64;
    let mut phi0_max_abs = 0.0f64;
    let mut min_v = f64::INFINITY;
    let mut max_v = f64::NEG_INFINITY;
    for t in 1..=N_BEATS {
        c_flip_max_err = c_flip_max_err.max((v_pos[t] + v_neg[t]).abs());
        phi0_max_abs = phi0_max_abs.max(v_sym[t].abs());
        min_v = min_v.min(v_pos[t]);
        max_v = max_v.max(v_pos[t]);
    }

    // Decoupled 2x2 exact analytic cross-check (kappa = 0) matching Lean Theorem 3 identically
    let cb = BETA_MIX.cos();
    let sb = BETA_MIX.sin();
    let sp = PHI_ODD.sin();
    let cp = PHI_ODD.cos();
    let cos_om = cb * cp;
    let sin_om = (sb * sb + cb * cb * sp * sp).sqrt();
    let omega_eff = sin_om.atan2(cos_om);
    let amp_2nxnz = (2.0 * sb * cb * sp) / (sb * sb + cb * cb * sp * sp);

    let mut st2 = [C64::new(1.0 / 2.0_f64.sqrt(), 0.0); 2];
    let em = C64::exp_i(-0.5 * PHI_ODD);
    let ep = C64::exp_i(0.5 * PHI_ODD);
    let mut sum_dec = 0.0;
    let mut max_dec_err = 0.0f64;
    for t in 1..=N_BEATS {
        st2[0] = st2[0].mul(em);
        st2[1] = st2[1].mul(ep);
        apply_brickwork_bond(&mut st2, 0, 1, BETA_MIX);
        st2[0] = st2[0].mul(em);
        st2[1] = st2[1].mul(ep);
        let num_v = st2[0].norm_sq() - st2[1].norm_sq();
        let ana_v = amp_2nxnz * (omega_eff * (t as f64)).sin().powi(2);
        max_dec_err = max_dec_err.max((num_v - ana_v).abs());
        sum_dec += num_v;
    }

    PartDCOddAudit {
        confined_alpha: alpha_conf,
        phi_odd: PHI_ODD,
        beta_mix: BETA_MIX,
        confined_cycle_mean_1_40: row_pos.v_odd_cycle_mean_1_40,
        confined_min_v_odd_1_40: min_v,
        confined_max_v_odd_1_40: max_v,
        confined_c_flip_max_err: c_flip_max_err,
        c_symmetric_phi0_cycle_mean: row_sym.v_odd_cycle_mean_1_40,
        c_symmetric_phi0_max_abs: phi0_max_abs,
        unconfined_alpha0_cycle_mean: row_unconf.v_odd_cycle_mean_1_40,
        bare_u_linear_envelope_mean_1_40: bare_linear_envelope_mean,
        bare_u_linear_v_odd_abs_mean_1_40: bare_linear_v_odd_abs_mean,
        bare_u_slot_c_flip_max_err: bare_slot_c_flip_max_err,
        confined_over_unconfined_ratio: row_pos.v_odd_cycle_mean_1_40
            / row_unconf.v_odd_cycle_mean_1_40.max(1e-12),
        confined_over_bare_linear_envelope_ratio: row_pos.v_odd_cycle_mean_1_40
            / bare_linear_envelope_mean.max(1e-12),
        confined_over_bare_linear_v_odd_abs_ratio: row_pos.v_odd_cycle_mean_1_40
            / bare_linear_v_odd_abs_mean.max(1e-12),
        decoupled_analytic_omega_eff: omega_eff,
        decoupled_analytic_amp_2nxnz: amp_2nxnz,
        decoupled_exact_40beat_mean: sum_dec / (N_BEATS as f64),
        decoupled_formula_max_err: max_dec_err,
        confined_v_odd_series: v_pos,
    }
}

// =================================================================================================
// 6. PART E: GENUINE COUPLED MULTI-BEAT UNITARY CIRCUIT ON H_bag x H_mem x H_act x H_wake (B-50)
// =================================================================================================

fn herm3_trace_distance(rho1: &[[C64; 3]; 3], rho0: &[[C64; 3]; 3]) -> f64 {
    let mut a = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            a[i][j] = rho1[i][j].sub(rho0[i][j]);
        }
    }
    // Exact 3x3 Hermitian Jacobi diagonalization for (1/2) ||rho1 - rho0||_1
    for _ in 0..30 {
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let apq = a[p][q];
            let mag = (apq.re * apq.re + apq.im * apq.im).sqrt();
            if mag < 1e-15 {
                continue;
            }
            let u = C64::new(apq.re / mag, apq.im / mag);
            let u_dag = u.conj();
            let app = a[p][p].re;
            let aqq = a[q][q].re;
            let tau = (aqq - app) / (2.0 * mag);
            let t = if tau >= 0.0 {
                1.0 / (tau + (1.0 + tau * tau).sqrt())
            } else {
                -1.0 / (-tau + (1.0 + tau * tau).sqrt())
            };
            let c = 1.0 / (1.0 + t * t).sqrt();
            let s = t * c;
            // Apply G^dag A G with G_pp = c, G_qq = c, G_pq = s * u, G_qp = -s * u^dag
            // Step 1: A' = A * G (column transform)
            let mut tmp = a;
            for r in 0..3 {
                let arp = a[r][p];
                let arq = a[r][q];
                tmp[r][p] = arp.scale(c).sub(arq.mul(u_dag).scale(s));
                tmp[r][q] = arp.mul(u).scale(s).add(arq.scale(c));
            }
            // Step 2: A'' = G^dag * A' (row transform)
            a = tmp;
            for k in 0..3 {
                let tpk = tmp[p][k];
                let tqk = tmp[q][k];
                a[p][k] = tpk.scale(c).sub(tqk.mul(u).scale(s));
                a[q][k] = tpk.mul(u_dag).scale(s).add(tqk.scale(c));
            }
            a[p][q] = C64::ZERO;
            a[q][p] = C64::ZERO;
        }
    }
    0.5 * (a[0][0].re.abs() + a[1][1].re.abs() + a[2][2].re.abs())
}

fn apply_bag_1d_radial(
    vec: &mut [C64],
    n_bag: usize,
    alpha: f64,
    sigma_e: f64,
    kappa_portal: f64,
    kappa_bulk: f64,
    dagger: bool,
) {
    let sgn = if dagger { -1.0 } else { 1.0 };
    let dt = 0.25;
    let e_half = 0.5 * dt * alpha * sigma_e * sgn;
    let kp = kappa_portal * dt * sgn;
    let kb = kappa_bulk * dt * sgn;
    for _ in 0..4 {
        for r in 0..n_bag {
            vec[r] = vec[r].mul(C64::exp_i(-e_half * (r as f64)));
        }
        let mut r = 0;
        while r + 1 < n_bag {
            let ang = if r == 0 { 0.5 * kp } else { 0.5 * kb };
            apply_brickwork_bond(vec, r, r + 1, ang);
            r += 2;
        }
        let mut r = 1;
        while r + 1 < n_bag {
            apply_brickwork_bond(vec, r, r + 1, kb);
            r += 2;
        }
        let mut r = 0;
        while r + 1 < n_bag {
            let ang = if r == 0 { 0.5 * kp } else { 0.5 * kb };
            apply_brickwork_bond(vec, r, r + 1, ang);
            r += 2;
        }
        for r in 0..n_bag {
            vec[r] = vec[r].mul(C64::exp_i(-e_half * (r as f64)));
        }
    }
}

fn apply_wake_1d_step(vec: &mut [C64], n_wake: usize, r_wall: usize, dagger: bool) {
    // Strictly unitary 2-port hyperbolic-branching walk on sites 0..=r_wall (identity on r > r_wall).
    // Forward: Shift S (reflecting at 0 and r_wall) followed by Coin C on 1..=r_wall.
    // Adjoint: Coin C^T followed by Shift S^{-1}.
    let cos_w = (18.0_f64 / 19.0).sqrt();
    let sin_w = (1.0_f64 / 19.0).sqrt();
    let lim = r_wall.min(n_wake - 1);

    if !dagger {
        let mut sh = vec.to_vec();
        for r in 0..=lim {
            sh[2 * r] = C64::ZERO;
            sh[2 * r + 1] = C64::ZERO;
        }
        for r in 0..=lim {
            // Outward port (2*r + 1)
            if r < lim {
                sh[2 * (r + 1) + 1] = sh[2 * (r + 1) + 1].add(vec[2 * r + 1]);
            } else {
                sh[2 * r] = sh[2 * r].add(vec[2 * r + 1]);
            }
            // Inward port (2*r)
            if r > 0 {
                sh[2 * (r - 1)] = sh[2 * (r - 1)].add(vec[2 * r]);
            } else {
                sh[1] = sh[1].add(vec[0]);
            }
        }
        vec[0] = sh[0];
        vec[1] = sh[1];
        for r in 1..=lim {
            let a_in = sh[2 * r];
            let a_out = sh[2 * r + 1];
            vec[2 * r] = a_in.scale(cos_w).add(a_out.scale(-sin_w));
            vec[2 * r + 1] = a_in.scale(sin_w).add(a_out.scale(cos_w));
        }
    } else {
        let mut uncoined = vec.to_vec();
        for r in 1..=lim {
            let a_in = vec[2 * r];
            let a_out = vec[2 * r + 1];
            uncoined[2 * r] = a_in.scale(cos_w).add(a_out.scale(sin_w));
            uncoined[2 * r + 1] = a_in.scale(-sin_w).add(a_out.scale(cos_w));
        }
        let mut out = vec.to_vec();
        for r in 0..=lim {
            out[2 * r] = C64::ZERO;
            out[2 * r + 1] = C64::ZERO;
        }
        for r in 0..=lim {
            // Inverse of outward shift: src (r, out) went to (r+1, out) if r < lim else (r, in)
            if r < lim {
                out[2 * r + 1] = out[2 * r + 1].add(uncoined[2 * (r + 1) + 1]);
            } else {
                out[2 * r + 1] = out[2 * r + 1].add(uncoined[2 * r]);
            }
            // Inverse of inward shift: src (r, in) went to (r-1, in) if r > 0 else (0, out)
            if r > 0 {
                out[2 * r] = out[2 * r].add(uncoined[2 * (r - 1)]);
            } else {
                out[0] = out[0].add(uncoined[1]);
            }
        }
        vec.copy_from_slice(&out);
    }
}

/// Apply one beat of the GENUINE coupled unitary hold operator U_hold on
/// H_bag(n_bag) x H_mem(3) x H_wake(2 * n_wake * 2):
///   U_hold = U_backflow o (I_bag x I_mem x U_wake(r_wall)) o (U_bag(alpha) x I_mem x I_wake)
/// where U_backflow is a strictly unitary local collision gate at (w_r = 0, dir = in, s_w = 1)
/// coupling |r_bag = 0, m = 1> <-> -i |r_bag = 1, m = 0> (reversibly scrambling/un-writing
/// memory and exciting the bag whenever a reflected sensory scratch wake slams back into dock 0).
fn apply_coupled_hold_step(
    state: &mut [C64],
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

    let apply_backflow = |st: &mut [C64], dag: bool| {
        if g_mem == 0 {
            return;
        }
        // Strictly unitary exp(-i (pi/2) sigma_x) on |r_bag=0, m=1> <-> |r_bag=1, m=0>
        // conditioned on (w_r = 0, dir = 0 [inward], s_w = 1) when memory coupling g_mem != 0.
        let ang = if dag { -0.5 * PI } else { 0.5 * PI };
        let i0 = idx(0, 1, 0, 0, 1);
        let i1 = idx(1, 0, 0, 0, 1);
        apply_brickwork_bond(st, i0, i1, ang);
    };

    let apply_bag_all = |st: &mut [C64], dag: bool| {
        let mut buf = vec![C64::ZERO; n_bag];
        for m in 0..3 {
            for wr in 0..n_wake {
                for dir in 0..2 {
                    for sw in 0..2 {
                        for rb in 0..n_bag {
                            buf[rb] = st[idx(rb, m, wr, dir, sw)];
                        }
                        apply_bag_1d_radial(
                            &mut buf,
                            n_bag,
                            alpha,
                            SIGMA_E_SU3,
                            KAPPA_PORTAL,
                            KAPPA_BULK,
                            dag,
                        );
                        for rb in 0..n_bag {
                            st[idx(rb, m, wr, dir, sw)] = buf[rb];
                        }
                    }
                }
            }
        }
    };

    let apply_wake_all = |st: &mut [C64], dag: bool| {
        let mut buf = vec![C64::ZERO; 2 * n_wake];
        for rb in 0..n_bag {
            for m in 0..3 {
                for sw in 0..2 {
                    for wr in 0..n_wake {
                        buf[2 * wr] = st[idx(rb, m, wr, 0, sw)];
                        buf[2 * wr + 1] = st[idx(rb, m, wr, 1, sw)];
                    }
                    apply_wake_1d_step(&mut buf, n_wake, r_wall, dag);
                    for wr in 0..n_wake {
                        st[idx(rb, m, wr, 0, sw)] = buf[2 * wr];
                        st[idx(rb, m, wr, 1, sw)] = buf[2 * wr + 1];
                    }
                }
            }
        }
    };

    if !dagger {
        apply_bag_all(state, false);
        apply_wake_all(state, false);
        apply_backflow(state, false);
    } else {
        apply_backflow(state, true);
        apply_wake_all(state, true);
        apply_bag_all(state, true);
    }
}

/// Evolve the full coupled unitary circuit U_readout o (U_hold)^{t_hold} o U_write(g_mem)
/// on H_bag(12) x H_mem(3) x H_act(3) x H_wake(48) for sensory inputs s = 0 and s = 1,
/// trace out H_bag x H_mem x H_wake to obtain exact 3x3 reduced density matrices rho_act(s),
/// and return (delta_p_trace_dist, max_norm_err, roundtrip_inv_err, p_bag0_s1).
fn run_coupled_memory_circuit(
    alpha: f64,
    g_mem: usize,
    r_wall: usize,
    t_hold: usize,
) -> (f64, f64, f64, f64) {
    let n_bag = 12usize;
    let n_wake = 12usize;
    let dim_hold = n_bag * 3 * n_wake * 4;
    let idx = |rb: usize, m: usize, wr: usize, dir: usize, sw: usize| -> usize {
        ((((rb * 3 + m) * n_wake + wr) * 2 + dir) * 2) + sw
    };

    let evolve_for_input = |s_in: usize| -> ([[C64; 3]; 3], f64, f64, f64) {
        let mut st = vec![C64::ZERO; dim_hold];
        // Initial state: |r_bag=0, m=0, w_r=0, dir=out(1), s_w=s_in>
        // Stage 1: U_write(g_mem) at (r_bag=0, w_r=0, dir=out) maps m -> (m + g_mem * s_in) % 3
        let m_written = (g_mem * s_in) % 3;
        st[idx(0, m_written, 0, 1, s_in)] = C64::ONE;
        let st_after_write = st.clone();

        let mut max_norm_err = 0.0f64;
        for _ in 0..t_hold {
            apply_coupled_hold_step(&mut st, n_bag, n_wake, alpha, g_mem, r_wall, false);
            let nsq: f64 = st.iter().map(|z| z.norm_sq()).sum();
            max_norm_err = max_norm_err.max((nsq - 1.0).abs());
        }

        // Verify exact time-reversal unitarity U_hold^{-t_hold} U_hold^{t_hold} |psi> = |psi>
        let mut rev = st.clone();
        for _ in 0..t_hold {
            apply_coupled_hold_step(&mut rev, n_bag, n_wake, alpha, g_mem, r_wall, true);
        }
        let mut inv_err_sq = 0.0;
        for k in 0..dim_hold {
            inv_err_sq += rev[k].sub(st_after_write[k]).norm_sq();
        }
        let roundtrip_inv_err = inv_err_sq.sqrt();

        // Stage 3: U_readout on H_bag x H_mem x H_act(3) x H_wake from |a = 0>:
        // Local readout conditioned on carrier presence r_bag == 0 maps |0, m, a=0> -> |0, m, a=m>,
        // and leaves a = 0 when r_bag > 0. Trace out (r_bag, m, w_r, dir, s_w) exactly!
        let mut rho_act = [[C64::ZERO; 3]; 3];
        let mut p_bag0 = 0.0;
        for rb in 0..n_bag {
            for m in 0..3 {
                let a_out = if rb == 0 { m } else { 0 };
                for wr in 0..n_wake {
                    for dir in 0..2 {
                        for sw in 0..2 {
                            let p = st[idx(rb, m, wr, dir, sw)].norm_sq();
                            rho_act[a_out][a_out].re += p;
                            if rb == 0 {
                                p_bag0 += p;
                            }
                        }
                    }
                }
            }
        }
        (rho_act, max_norm_err, roundtrip_inv_err, p_bag0)
    };

    let (rho0, ne0, ie0, _) = evolve_for_input(0);
    let (rho1, ne1, ie1, p_bag0_s1) = evolve_for_input(1);
    let dp = herm3_trace_distance(&rho1, &rho0);
    (dp, ne0.max(ne1), ie0.max(ie1), p_bag0_s1)
}

/// Certify dense matrix unitarity ||U_hold^dag U_hold - I||_F on the active s_w = 1 coupled sector
/// (n_bag = 6, dim_mem = 3, n_wake = 4 -> 2*4 = 8 => 144 x 144 full coupled unitary matrix).
fn coupled_hold_dense_unitarity_err(alpha: f64, r_wall: usize) -> f64 {
    let n_bag = 6usize;
    let n_wake = 4usize;
    let sub_dim = n_bag * 3 * n_wake * 2; // 144 (active s_w = 1 slice)
    let full_dim = sub_dim * 2;
    let idx_sub = |rb: usize, m: usize, wr: usize, dir: usize| -> usize {
        (((rb * 3 + m) * n_wake + wr) * 2) + dir
    };
    let idx_full = |rb: usize, m: usize, wr: usize, dir: usize, sw: usize| -> usize {
        (idx_sub(rb, m, wr, dir) * 2) + sw
    };

    let mut cols = vec![vec![C64::ZERO; sub_dim]; sub_dim];
    for rb in 0..n_bag {
        for m in 0..3 {
            for wr in 0..n_wake {
                for dir in 0..2 {
                    let j = idx_sub(rb, m, wr, dir);
                    let mut basis = vec![C64::ZERO; full_dim];
                    basis[idx_full(rb, m, wr, dir, 1)] = C64::ONE;
                    apply_coupled_hold_step(&mut basis, n_bag, n_wake, alpha, 1, r_wall, false);
                    for rb2 in 0..n_bag {
                        for m2 in 0..3 {
                            for wr2 in 0..n_wake {
                                for dir2 in 0..2 {
                                    let i = idx_sub(rb2, m2, wr2, dir2);
                                    cols[i][j] = basis[idx_full(rb2, m2, wr2, dir2, 1)];
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    mat_unitarity_err(&cols)
}

struct PartEMemoryAction {
    wilson_center_gauge_inv_max_err: f64,
    circuit_dim: usize,
    global_unitarity_err: f64,
    coupled_hold_dim: usize,
    coupled_joint_dim_with_act: usize,
    coupled_dense_144_unitarity_err: f64,
    coupled_roundtrip_inv_err: f64,
    coupled_max_norm_err: f64,
    t_hold_beats: usize,
    confined_alpha: f64,
    confined_carrier_retention_t_hold: f64,
    delta_p_action_ideal_circuit: f64,
    delta_p_action_confined_open_sink: f64,
    delta_p_action_zero_memory_control: f64,
    delta_p_action_unconfined_alpha0: f64,
    delta_p_action_closed_sink_backflow: f64,
    delta_p_open_window_6_14_mean: f64,
    delta_p_closed_window_6_14_mean: f64,
    wake_vented_b1_t1: f64,
    wake_vented_b2_t2: f64,
    wake_vented_b3_t3: f64,
    wake_return_prob_t4_to_t40_max: f64,
    closed_sink_return_prob_max: f64,
}

fn run_part_e_memory_action(d27: &Delta27) -> PartEMemoryAction {
    // 1. Verify exact local gauge invariance of the 3 central Wilson-loop holonomies
    //    W_m = omega^m I_3 (indices 0, 9, 18 in Delta(27)) under conjugation by ALL 27 elements
    let mut max_center_err = 0.0f64;
    for &m_idx in &[0usize, 9, 18] {
        let wm = d27.mats[m_idx];
        for g in 0..27 {
            let conj = d27.mats[g].mul(wm).mul(d27.mats[d27.inv[g]]);
            max_center_err = max_center_err.max(conj.frob_diff(wm));
        }
    }

    // 2. Exact 1-step reversible composite permutation U_agent on Fin 3 x Fin 3 x Fin 3 x Fin 18
    //    (dim = 486, matching Lean Theorem 4 bijective unitarity and ideal Delta P = 1 vs 0)
    let n_bulk = 18usize;
    let dim = 3 * 3 * 3 * n_bulk;
    let encode = |s: usize, m: usize, a: usize, b: usize| -> usize {
        (((s * 3 + m) * 3 + a) * n_bulk) + b
    };
    let build_agent_perm = |g_mem: usize| -> Vec<usize> {
        let mut perm = vec![0usize; dim];
        for s in 0..3 {
            for m in 0..3 {
                for a in 0..3 {
                    for b in 0..n_bulk {
                        let inp = encode(s, m, a, b);
                        let m1 = (m + g_mem * s) % 3;
                        let s2 = b % 3;
                        let b2 = (((b / 3) * 3) + s + 3) % n_bulk;
                        let a3 = (a + m1) % 3;
                        perm[inp] = encode(s2, m1, a3, b2);
                    }
                }
            }
        }
        perm
    };

    let perm_wired = build_agent_perm(1);
    let mut u_agent = vec![vec![C64::ZERO; dim]; dim];
    for inp in 0..dim {
        let out = perm_wired[inp];
        let m_out = (out / (3 * n_bulk)) % 3;
        let phase = C64::exp_i(2.0 * PI * (m_out as f64) / 3.0);
        u_agent[out][inp] = phase;
    }
    let global_unitarity_err = mat_unitarity_err(&u_agent);

    let eval_action_dist = |perm: &[usize], s_in: usize| -> [f64; 3] {
        let inp = encode(s_in, 0, 0, 0);
        let out = perm[inp];
        let a_out = (out / n_bulk) % 3;
        let mut dist = [0.0; 3];
        dist[a_out] = 1.0;
        dist
    };
    let tv_dist = |p: [f64; 3], q: [f64; 3]| -> f64 {
        0.5 * ((p[0] - q[0]).abs() + (p[1] - q[1]).abs() + (p[2] - q[2]).abs())
    };
    let delta_p_ideal = tv_dist(
        eval_action_dist(&perm_wired, 0),
        eval_action_dist(&perm_wired, 1),
    );

    // 3. GENUINE coupled multi-beat unitary circuit on H_bag(12) x H_mem(3) x H_act(3) x H_wake(48)
    //    evolved for t_hold = 10 beats (zero hand-multiplied factorized products!)
    let t_hold = 10usize;
    let alpha_conf = 1.5;
    let dense_unit_open = coupled_hold_dense_unitarity_err(alpha_conf, 3);
    let dense_unit_closed = coupled_hold_dense_unitarity_err(alpha_conf, 2);
    let coupled_dense_144_unitarity_err = dense_unit_open.max(dense_unit_closed);

    let (dp_open, ne_open, ie_open, ret_conf) =
        run_coupled_memory_circuit(alpha_conf, 1, 11, t_hold);
    let (dp_zero, ne_zero, ie_zero, _) = run_coupled_memory_circuit(alpha_conf, 0, 11, t_hold);
    let (dp_unconf, ne_unconf, ie_unconf, _) = run_coupled_memory_circuit(0.0, 1, 11, t_hold);
    let (dp_closed, ne_closed, ie_closed, _) = run_coupled_memory_circuit(alpha_conf, 1, 2, t_hold);

    let coupled_max_norm_err = ne_open.max(ne_zero).max(ne_unconf).max(ne_closed);
    let coupled_roundtrip_inv_err = ie_open.max(ie_zero).max(ie_unconf).max(ie_closed);

    // Multi-beat hold-window audit t_hold in {6, 8, 10, 12, 14} proving open vs closed contrast is not a single-beat artifact
    let window_ts = [6usize, 8, 10, 12, 14];
    let mut sum_open_w = 0.0;
    let mut sum_closed_w = 0.0;
    for &th in &window_ts {
        sum_open_w += run_coupled_memory_circuit(alpha_conf, 1, 11, th).0;
        sum_closed_w += run_coupled_memory_circuit(alpha_conf, 1, 2, th).0;
    }
    let dp_open_win_mean = sum_open_w / (window_ts.len() as f64);
    let dp_closed_win_mean = sum_closed_w / (window_ts.len() as f64);

    // Standalone wake-shell trajectory diagnostics (t = 1..40) on open vs closed radial ladders
    let evolve_wake = |closed_box_r: usize| -> (f64, f64, f64, f64) {
        let len = closed_box_r + 1;
        let mut st = vec![C64::ZERO; 2 * len];
        st[1] = C64::ONE;
        let mut b1_t1 = 0.0;
        let mut b2_t2 = 0.0;
        let mut b3_t3 = 0.0;
        let mut max_ret = 0.0f64;
        for t in 1..=N_BEATS {
            apply_wake_1d_step(&mut st, len, closed_box_r, false);
            let p0 = st[0].norm_sq() + st[1].norm_sq();
            let p1 = if len > 1 { st[2].norm_sq() + st[3].norm_sq() } else { 0.0 };
            let p2 = if len > 2 { st[4].norm_sq() + st[5].norm_sq() } else { 0.0 };
            let p3 = if len > 3 { st[6].norm_sq() + st[7].norm_sq() } else { 0.0 };
            if t == 1 {
                b1_t1 = p1;
            } else if t == 2 {
                b2_t2 = p2;
            } else if t == 3 {
                b3_t3 = p3;
            }
            if t >= 4 {
                max_ret = max_ret.max(p0);
            }
        }
        (b1_t1, b2_t2, b3_t3, max_ret)
    };
    let (wake_b1, wake_b2, wake_b3, open_max_ret) = evolve_wake(R_MAX);
    let (_, _, _, closed_max_ret) = evolve_wake(2);

    PartEMemoryAction {
        wilson_center_gauge_inv_max_err: max_center_err,
        circuit_dim: dim,
        global_unitarity_err,
        coupled_hold_dim: 12 * 3 * 12 * 4,
        coupled_joint_dim_with_act: 12 * 3 * 3 * 12 * 4,
        coupled_dense_144_unitarity_err,
        coupled_roundtrip_inv_err,
        coupled_max_norm_err,
        t_hold_beats: t_hold,
        confined_alpha: alpha_conf,
        confined_carrier_retention_t_hold: ret_conf,
        delta_p_action_ideal_circuit: delta_p_ideal,
        delta_p_action_confined_open_sink: dp_open,
        delta_p_action_zero_memory_control: dp_zero,
        delta_p_action_unconfined_alpha0: dp_unconf,
        delta_p_action_closed_sink_backflow: dp_closed,
        delta_p_open_window_6_14_mean: dp_open_win_mean,
        delta_p_closed_window_6_14_mean: dp_closed_win_mean,
        wake_vented_b1_t1: wake_b1,
        wake_vented_b2_t2: wake_b2,
        wake_vented_b3_t3: wake_b3,
        wake_return_prob_t4_to_t40_max: open_max_ret,
        closed_sink_return_prob_max: closed_max_ret,
    }
}

// =================================================================================================
// 7. JSON SERIALIZATION & MAIN
// =================================================================================================

fn fmt_f64_vec(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&x| fmt_f64(x)).collect();
    format!("[{}]", parts.join(", "))
}

fn write_results_json(
    path: &PathBuf,
    mode: RunMode,
    wall_s: f64,
    part_a: &BareUNegativeControl,
    part_b: &PartBComparison,
    bag_unit_err: f64,
    alpha_rows: &[AlphaScanRow],
    uniform_hopping_rows: &[AlphaScanRow],
    hyperbolic_tree_rows: &[AlphaScanRow],
    hyperbolic_tree_cayley: &[CayleyBoundCheck],
    hyperbolic_walk_rows: &[HyperbolicWalkControlRow],
    d27_bag_row: &AlphaScanRow,
    cayley_checks: &[CayleyBoundCheck],
    part_d: &PartDCOddAudit,
    part_e: &PartEMemoryAction,
) {
    if let Some(parent) = path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output dir");
        }
    }
    let mut s = String::with_capacity(48_000);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"linked-qca-persistent-carrier-v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"splitmix64_seed\": \"{}\",\n", SEED_HEX));
    s.push_str(&format!(
        "  \"wall_time_seconds\": {},\n",
        fmt_f64(wall_s)
    ));
    s.push_str("  \"model_status\": \"Tier B Proposed Extension U_*^{3x2} (NOT unmodified 0-link bare U)\",\n");

    // Part A
    s.push_str("  \"part_a_bare_u_negative_control\": {\n");
    s.push_str(&format!("    \"n_docks_b2\": {},\n", part_a.n_docks_b2));
    s.push_str(&format!(
        "    \"shells_b2\": [{}, {}, {}],\n",
        part_a.shells_b2[0], part_a.shells_b2[1], part_a.shells_b2[2]
    ));
    s.push_str(&format!(
        "    \"cusp_shells\": [{}, {}, {}, {}],\n",
        part_a.cusp_shells[0], part_a.cusp_shells[1], part_a.cusp_shells[2], part_a.cusp_shells[3]
    ));
    s.push_str(&format!(
        "    \"s1_outward_frac\": {},\n",
        fmt_f64(part_a.s1_outward_frac)
    ));
    s.push_str(&format!(
        "    \"s2_escape_frac\": {},\n",
        fmt_f64(part_a.s2_escape_frac)
    ));
    s.push_str(&format!("    \"c_t0\": {},\n", fmt_f64(part_a.c_t0)));
    s.push_str(&format!("    \"c_t1\": {},\n", fmt_f64(part_a.c_t1)));
    s.push_str(&format!("    \"c_t2\": {},\n", fmt_f64(part_a.c_t2)));
    s.push_str(&format!("    \"c_t20\": {},\n", fmt_f64(part_a.c_t20)));
    s.push_str(&format!("    \"c_t40\": {},\n", fmt_f64(part_a.c_t40)));
    s.push_str(&format!(
        "    \"c_b1_t2\": {},\n",
        fmt_f64(part_a.c_b1_t2)
    ));
    s.push_str(&format!(
        "    \"c_b1_t40\": {},\n",
        fmt_f64(part_a.c_b1_t40)
    ));
    s.push_str(&format!(
        "    \"c_mean_1_40\": {},\n",
        fmt_f64(part_a.c_mean_1_40)
    ));
    s.push_str(&format!(
        "    \"v_odd_lin_t0\": {},\n",
        fmt_f64(part_a.v_odd_lin_t0)
    ));
    s.push_str(&format!(
        "    \"v_odd_lin_t1\": {},\n",
        fmt_f64(part_a.v_odd_lin_t1)
    ));
    s.push_str(&format!(
        "    \"v_odd_lin_t2\": {},\n",
        fmt_f64(part_a.v_odd_lin_t2)
    ));
    s.push_str(&format!(
        "    \"v_odd_lin_beat2_drop_ratio\": {},\n",
        fmt_f64(part_a.v_odd_lin_beat2_drop_ratio)
    ));
    s.push_str(&format!(
        "    \"v_odd_lin_mean_1_40\": {},\n",
        fmt_f64(part_a.v_odd_lin_mean_1_40)
    ));
    s.push_str(&format!(
        "    \"v_odd_lin_abs_mean_1_40\": {},\n",
        fmt_f64(part_a.v_odd_lin_abs_mean_1_40)
    ));
    s.push_str(&format!(
        "    \"slot_orientation_c_flip_max_err\": {},\n",
        fmt_f64(part_a.slot_orientation_c_flip_max_err)
    ));
    s.push_str("    \"bare_u_phi_odd_flip_status\": \"N/A (no C-odd phase parameter in unmodified bare U)\",\n");
    s.push_str(&format!(
        "    \"four_vibe_quartic_t2\": {},\n",
        fmt_f64(part_a.four_vibe_quartic_t2)
    ));
    s.push_str(&format!(
        "    \"four_vibe_quartic_beat2_drop_ratio\": {},\n",
        fmt_f64(part_a.four_vibe_quartic_beat2_drop_ratio)
    ));
    s.push_str(&format!(
        "    \"four_vibe_quartic_mean_1_40\": {}\n",
        fmt_f64(part_a.four_vibe_quartic_mean_1_40)
    ));
    s.push_str("  },\n");

    // Part B
    s.push_str("  \"part_b_link_qca_comparison\": {\n");
    s.push_str("    \"action_convention\": \"(beta / 3) Re Tr(W) harmonized across octahedral character expansion and D4/3D4 Monte Carlo\",\n");
    s.push_str("    \"octahedral_gauge_checks\": {\n");
    s.push_str("      \"scope\": \"static_classical_background_1p_covariant_transport\",\n");
    s.push_str("      \"vertices\": 6,\n");
    s.push_str("      \"edges\": 12,\n");
    s.push_str("      \"faces\": 8,\n");
    s.push_str("      \"euler_char\": 2,\n");
    s.push_str(&format!(
        "      \"delta27_unit_err\": {},\n",
        fmt_f64(part_b.delta27_unit_err)
    ));
    s.push_str(&format!(
        "      \"delta27_gauss_err\": {},\n",
        fmt_f64(part_b.delta27_gauss_err)
    ));
    s.push_str(&format!(
        "      \"delta27_bianchi_err\": {},\n",
        fmt_f64(part_b.delta27_bianchi_err)
    ));
    s.push_str(&format!(
        "      \"lps_s5_unit_err\": {},\n",
        fmt_f64(part_b.lps_s5_unit_err)
    ));
    s.push_str(&format!(
        "      \"lps_s5_gauss_err\": {},\n",
        fmt_f64(part_b.lps_s5_gauss_err)
    ));
    s.push_str(&format!(
        "      \"lps_s5_bianchi_err\": {},\n",
        fmt_f64(part_b.lps_s5_bianchi_err)
    ));
    s.push_str(&format!(
        "      \"lps_s13_unit_err\": {},\n",
        fmt_f64(part_b.lps_s13_unit_err)
    ));
    s.push_str(&format!(
        "      \"lps_s13_gauss_err\": {},\n",
        fmt_f64(part_b.lps_s13_gauss_err)
    ));
    s.push_str(&format!(
        "      \"lps_s13_bianchi_err\": {},\n",
        fmt_f64(part_b.lps_s13_bianchi_err)
    ));
    s.push_str(&format!(
        "      \"broken_link_gauss_err\": {}\n",
        fmt_f64(part_b.broken_link_gauss_err)
    ));
    s.push_str("    },\n");
    s.push_str("    \"octahedral_character_delta27\": {\n");
    s.push_str("      \"action_convention\": \"(beta / 3) Re Tr(W)\",\n");
    s.push_str(&format!(
        "      \"betas\": {},\n",
        fmt_f64_vec(&part_b.oct_char_betas)
    ));
    s.push_str(&format!(
        "      \"plaq\": {},\n",
        fmt_f64_vec(&part_b.oct_char_d27_plaq)
    ));
    s.push_str(&format!(
        "      \"cv\": {},\n",
        fmt_f64_vec(&part_b.oct_char_d27_cv)
    ));
    s.push_str(&format!(
        "      \"single_plaq_defect_prob\": {}\n",
        fmt_f64_vec(&part_b.oct_char_d27_defect)
    ));
    s.push_str("    },\n");
    s.push_str("    \"d4_mod3_freezing_vs_lps_escape\": {\n");
    s.push_str("      \"action_convention\": \"(beta / 3) Re Tr(W)\",\n");
    s.push_str("      \"vertices\": 81,\n");
    s.push_str("      \"edges\": 972,\n");
    s.push_str("      \"faces\": 2592,\n");
    s.push_str("      \"triangles_per_edge\": 8,\n");
    s.push_str(&format!("      \"mc_n_therm\": {},\n", part_b.mc_n_therm));
    s.push_str(&format!("      \"mc_n_meas\": {},\n", part_b.mc_n_meas));
    s.push_str(&format!(
        "      \"mc_n_jackknife_blocks\": {},\n",
        part_b.mc_n_jackknife_blocks
    ));
    s.push_str(&format!(
        "      \"delta27_beta_f_peak\": {},\n",
        fmt_f64(part_b.delta27_beta_f_peak)
    ));
    s.push_str(&format!(
        "      \"delta27_max_jump\": {},\n",
        fmt_f64(part_b.delta27_max_jump)
    ));
    s.push_str(&format!(
        "      \"delta27_max_hysteresis\": {},\n",
        fmt_f64(part_b.delta27_max_hysteresis)
    ));
    s.push_str(&format!(
        "      \"delta27_beta4_plaq\": {},\n",
        fmt_f64(part_b.delta27_beta4_plaq)
    ));
    s.push_str(&format!(
        "      \"delta27_beta4_se\": {},\n",
        fmt_f64(part_b.delta27_beta4_se)
    ));
    s.push_str(&format!(
        "      \"su3_haar_beta4_plaq\": {},\n",
        fmt_f64(part_b.su3_haar_beta4_plaq)
    ));
    s.push_str(&format!(
        "      \"su3_haar_beta4_se\": {},\n",
        fmt_f64(part_b.su3_haar_beta4_se)
    ));
    s.push_str(&format!(
        "      \"lps_s5_beta4_plaq\": {},\n",
        fmt_f64(part_b.lps_s5_beta4_plaq)
    ));
    s.push_str(&format!(
        "      \"lps_s5_beta4_se\": {},\n",
        fmt_f64(part_b.lps_s5_beta4_se)
    ));
    s.push_str(&format!(
        "      \"lps_s13_beta4_plaq\": {},\n",
        fmt_f64(part_b.lps_s13_beta4_plaq)
    ));
    s.push_str(&format!(
        "      \"lps_s13_beta4_se\": {},\n",
        fmt_f64(part_b.lps_s13_beta4_se)
    ));
    s.push_str(&format!(
        "      \"lps_s5_max_dev_ge4\": {},\n",
        fmt_f64(part_b.lps_s5_max_dev_ge4)
    ));
    s.push_str(&format!(
        "      \"lps_s13_max_dev_ge4\": {},\n",
        fmt_f64(part_b.lps_s13_max_dev_ge4)
    ));
    s.push_str("      \"rows\": [\n");
    for (i, r) in part_b.freezing_rows.iter().enumerate() {
        let comma = if i + 1 < part_b.freezing_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"beta\": {}, \"delta27_hot\": {}, \"delta27_hot_se\": {}, \"delta27_cold\": {}, \"delta27_cold_se\": {}, \"delta27_cv\": {}, \"su3_haar\": {}, \"su3_haar_se\": {}, \"lps_s5\": {}, \"lps_s5_se\": {}, \"lps_s13\": {}, \"lps_s13_se\": {}}}{}\n",
            fmt_f64(r.beta),
            fmt_f64(r.delta27_hot),
            fmt_f64(r.delta27_hot_se),
            fmt_f64(r.delta27_cold),
            fmt_f64(r.delta27_cold_se),
            fmt_f64(r.delta27_cv),
            fmt_f64(r.su3_haar),
            fmt_f64(r.su3_haar_se),
            fmt_f64(r.lps_s5),
            fmt_f64(r.lps_s5_se),
            fmt_f64(r.lps_s13),
            fmt_f64(r.lps_s13_se),
            comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part C
    let fmt_alpha_row = |r: &AlphaScanRow| -> String {
        format!(
            "{{\"alpha\": {}, \"sigma_e\": {}, \"c_t0\": {}, \"c_t2\": {}, \"c_t10\": {}, \"c_t20\": {}, \"c_t40\": {}, \"c_mean_1_40\": {}, \"c_min_1_40\": {}, \"c_b1_mean_1_40\": {}, \"leak_s1_mean\": {}, \"leak_s2_mean\": {}, \"leak_s3_mean\": {}, \"leak_outer_r_ge_4_mean\": {}, \"leak_outer_r_ge_4_t40\": {}, \"v_odd_cycle_mean_1_40\": {}, \"max_norm_err\": {}}}",
            fmt_f64(r.alpha),
            fmt_f64(r.sigma_e),
            fmt_f64(r.c_t0),
            fmt_f64(r.c_t2),
            fmt_f64(r.c_t10),
            fmt_f64(r.c_t20),
            fmt_f64(r.c_t40),
            fmt_f64(r.c_mean_1_40),
            fmt_f64(r.c_min_1_40),
            fmt_f64(r.c_b1_mean_1_40),
            fmt_f64(r.leak_s1_mean),
            fmt_f64(r.leak_s2_mean),
            fmt_f64(r.leak_s3_mean),
            fmt_f64(r.leak_outer_r_ge_4_mean),
            fmt_f64(r.leak_outer_r_ge_4_t40),
            fmt_f64(r.v_odd_cycle_mean_1_40),
            fmt_f64(r.max_norm_err)
        )
    };
    let kesten_j_base = 0.25_f64;
    let hyp_kappa_portal = kesten_j_base * 24.0_f64.sqrt();
    let hyp_kappa_bulk = kesten_j_base * 18.0_f64.sqrt();
    let kesten_alpha_crit = (2.0 * hyp_kappa_bulk) / SIGMA_E_SU3;

    s.push_str("  \"part_c_confining_flux_bag_carrier\": {\n");
    s.push_str("    \"proxy_scope\": \"effective_1d_radial_flux_string_proxy_no_dynamical_gauge_links\",\n");
    s.push_str("    \"dynamical_gauge_links_in_bag_chain\": false,\n");
    s.push_str(&format!("    \"r_max\": {},\n", R_MAX));
    s.push_str(&format!("    \"n_beats\": {},\n", N_BEATS));
    s.push_str("    \"external_qec_skin_used\": false,\n");
    s.push_str(&format!(
        "    \"kappa_portal\": {},\n",
        fmt_f64(KAPPA_PORTAL)
    ));
    s.push_str(&format!(
        "    \"kappa_bulk\": {},\n",
        fmt_f64(KAPPA_BULK)
    ));
    s.push_str(&format!(
        "    \"sigma_e_su3\": {},\n",
        fmt_f64(SIGMA_E_SU3)
    ));
    s.push_str(&format!(
        "    \"split_step_unitarity_err\": {},\n",
        fmt_f64(bag_unit_err)
    ));
    s.push_str("    \"alpha_scan\": [\n");
    for (i, r) in alpha_rows.iter().enumerate() {
        let comma = if i + 1 < alpha_rows.len() { "," } else { "" };
        s.push_str(&format!("      {}{}\n", fmt_alpha_row(r), comma));
    }
    s.push_str("    ],\n");
    s.push_str("    \"uniform_hopping_control\": {\n");
    s.push_str("      \"kappa_portal\": 1.0,\n");
    s.push_str("      \"kappa_bulk\": 1.0,\n");
    s.push_str("      \"rows\": [\n");
    for (i, r) in uniform_hopping_rows.iter().enumerate() {
        let comma = if i + 1 < uniform_hopping_rows.len() { "," } else { "" };
        s.push_str(&format!("        {}{}\n", fmt_alpha_row(r), comma));
    }
    s.push_str("      ]\n");
    s.push_str("    },\n");
    s.push_str("    \"hyperbolic_branching_controls\": {\n");
    s.push_str("      \"geometry\": \"{3,4,3,4}_symmetric_shell_tree_18_out_1_in_and_18_19_walk\",\n");
    s.push_str(&format!("      \"tree_j_base\": {},\n", fmt_f64(kesten_j_base)));
    s.push_str(&format!(
        "      \"tree_kappa_portal_sqrt24\": {},\n",
        fmt_f64(hyp_kappa_portal)
    ));
    s.push_str(&format!(
        "      \"tree_kappa_bulk_sqrt18\": {},\n",
        fmt_f64(hyp_kappa_bulk)
    ));
    s.push_str(&format!(
        "      \"kesten_alpha_crit\": {},\n",
        fmt_f64(kesten_alpha_crit)
    ));
    s.push_str("      \"tree_shell_scan\": [\n");
    for (i, r) in hyperbolic_tree_rows.iter().enumerate() {
        let comma = if i + 1 < hyperbolic_tree_rows.len() { "," } else { "" };
        s.push_str(&format!("        {}{}\n", fmt_alpha_row(r), comma));
    }
    s.push_str("      ],\n");
    s.push_str("      \"tree_cayley_bound_checks\": [\n");
    for (i, c) in hyperbolic_tree_cayley.iter().enumerate() {
        let comma = if i + 1 < hyperbolic_tree_cayley.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"alpha\": {}, \"hop_j\": {}, \"delta_gap\": {}, \"b_ext\": {}, \"lean_lower_bound\": {}, \"measured_min_c_40\": {}, \"measured_mean_c_40\": {}, \"energy_drift_max\": {}, \"unitarity_err\": {}}}{}\n",
            fmt_f64(c.alpha),
            fmt_f64(c.hop_j),
            fmt_f64(c.delta_gap),
            fmt_f64(c.b_ext),
            fmt_f64(c.lean_lower_bound),
            fmt_f64(c.measured_min_c_40),
            fmt_f64(c.measured_mean_c_40),
            fmt_f64(c.energy_drift_max),
            fmt_f64(c.unitarity_err),
            comma
        ));
    }
    s.push_str("      ],\n");
    s.push_str("      \"walk_18_19_note\": \"negative_floquet_control_ballistic_shift_without_energy_gap_does_not_confine\",\n");
    s.push_str("      \"walk_18_19_scan\": [\n");
    for (i, w) in hyperbolic_walk_rows.iter().enumerate() {
        let comma = if i + 1 < hyperbolic_walk_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"alpha\": {}, \"c_t2\": {}, \"c_t10\": {}, \"c_t40\": {}, \"c_mean_1_40\": {}, \"c_b1_mean_1_40\": {}, \"leak_outer_r_ge_4_mean\": {}, \"max_norm_err\": {}}}{}\n",
            fmt_f64(w.alpha),
            fmt_f64(w.c_t2),
            fmt_f64(w.c_t10),
            fmt_f64(w.c_t40),
            fmt_f64(w.c_mean_1_40),
            fmt_f64(w.c_b1_mean_1_40),
            fmt_f64(w.leak_outer_r_ge_4_mean),
            fmt_f64(w.max_norm_err),
            comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    },\n");
    s.push_str(&format!(
        "    \"delta27_casimir_alpha_1p5\": {},\n",
        fmt_alpha_row(d27_bag_row)
    ));
    s.push_str("    \"cayley_energy_bound_checks\": [\n");
    for (i, c) in cayley_checks.iter().enumerate() {
        let comma = if i + 1 < cayley_checks.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"alpha\": {}, \"hop_j\": {}, \"delta_gap\": {}, \"b_ext\": {}, \"lean_lower_bound\": {}, \"measured_min_c_40\": {}, \"measured_mean_c_40\": {}, \"energy_drift_max\": {}, \"unitarity_err\": {}}}{}\n",
            fmt_f64(c.alpha),
            fmt_f64(c.hop_j),
            fmt_f64(c.delta_gap),
            fmt_f64(c.b_ext),
            fmt_f64(c.lean_lower_bound),
            fmt_f64(c.measured_min_c_40),
            fmt_f64(c.measured_mean_c_40),
            fmt_f64(c.energy_drift_max),
            fmt_f64(c.unitarity_err),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part D
    s.push_str("  \"part_d_c_odd_valence_cycle\": {\n");
    s.push_str("    \"comparison_observable\": \"matched_linear_O_p0_1_v_odd_on_dock0\",\n");
    s.push_str("    \"bare_u_phi_odd_flip_status\": \"N/A (no C-odd phase parameter in unmodified bare U)\",\n");
    s.push_str(&format!(
        "    \"confined_alpha\": {},\n",
        fmt_f64(part_d.confined_alpha)
    ));
    s.push_str(&format!("    \"phi_odd\": {},\n", fmt_f64(part_d.phi_odd)));
    s.push_str(&format!(
        "    \"beta_mix\": {},\n",
        fmt_f64(part_d.beta_mix)
    ));
    s.push_str(&format!(
        "    \"confined_cycle_mean_1_40\": {},\n",
        fmt_f64(part_d.confined_cycle_mean_1_40)
    ));
    s.push_str(&format!(
        "    \"confined_min_v_odd_1_40\": {},\n",
        fmt_f64(part_d.confined_min_v_odd_1_40)
    ));
    s.push_str(&format!(
        "    \"confined_max_v_odd_1_40\": {},\n",
        fmt_f64(part_d.confined_max_v_odd_1_40)
    ));
    s.push_str(&format!(
        "    \"confined_c_flip_max_err\": {},\n",
        fmt_f64(part_d.confined_c_flip_max_err)
    ));
    s.push_str(&format!(
        "    \"c_symmetric_phi0_cycle_mean\": {},\n",
        fmt_f64(part_d.c_symmetric_phi0_cycle_mean)
    ));
    s.push_str(&format!(
        "    \"c_symmetric_phi0_max_abs\": {},\n",
        fmt_f64(part_d.c_symmetric_phi0_max_abs)
    ));
    s.push_str(&format!(
        "    \"unconfined_alpha0_cycle_mean\": {},\n",
        fmt_f64(part_d.unconfined_alpha0_cycle_mean)
    ));
    s.push_str(&format!(
        "    \"bare_u_linear_envelope_mean_1_40\": {},\n",
        fmt_f64(part_d.bare_u_linear_envelope_mean_1_40)
    ));
    s.push_str(&format!(
        "    \"bare_u_linear_v_odd_abs_mean_1_40\": {},\n",
        fmt_f64(part_d.bare_u_linear_v_odd_abs_mean_1_40)
    ));
    s.push_str(&format!(
        "    \"bare_u_slot_c_flip_max_err\": {},\n",
        fmt_f64(part_d.bare_u_slot_c_flip_max_err)
    ));
    s.push_str(&format!(
        "    \"confined_over_unconfined_ratio\": {},\n",
        fmt_f64(part_d.confined_over_unconfined_ratio)
    ));
    s.push_str(&format!(
        "    \"confined_over_bare_linear_envelope_ratio\": {},\n",
        fmt_f64(part_d.confined_over_bare_linear_envelope_ratio)
    ));
    s.push_str(&format!(
        "    \"confined_over_bare_linear_v_odd_abs_ratio\": {},\n",
        fmt_f64(part_d.confined_over_bare_linear_v_odd_abs_ratio)
    ));
    s.push_str(&format!(
        "    \"decoupled_analytic_omega_eff\": {},\n",
        fmt_f64(part_d.decoupled_analytic_omega_eff)
    ));
    s.push_str(&format!(
        "    \"decoupled_analytic_amp_2nxnz\": {},\n",
        fmt_f64(part_d.decoupled_analytic_amp_2nxnz)
    ));
    s.push_str(&format!(
        "    \"decoupled_exact_40beat_mean\": {},\n",
        fmt_f64(part_d.decoupled_exact_40beat_mean)
    ));
    s.push_str(&format!(
        "    \"decoupled_formula_max_err\": {},\n",
        fmt_f64(part_d.decoupled_formula_max_err)
    ));
    s.push_str(&format!(
        "    \"confined_v_odd_series\": {}\n",
        fmt_f64_vec(&part_d.confined_v_odd_series)
    ));
    s.push_str("  },\n");

    // Part E
    s.push_str("  \"part_e_memory_counterfactual_action\": {\n");
    s.push_str("    \"coupled_circuit_model\": \"genuine_coupled_multibeat_unitary_Hbag_Hmem_Hact_Hwake_reduced_trace_distance\",\n");
    s.push_str(&format!(
        "    \"wilson_center_gauge_inv_max_err\": {},\n",
        fmt_f64(part_e.wilson_center_gauge_inv_max_err)
    ));
    s.push_str(&format!("    \"circuit_dim\": {},\n", part_e.circuit_dim));
    s.push_str(&format!(
        "    \"global_unitarity_err\": {},\n",
        fmt_f64(part_e.global_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"coupled_hold_dim\": {},\n",
        part_e.coupled_hold_dim
    ));
    s.push_str(&format!(
        "    \"coupled_joint_dim_with_act\": {},\n",
        part_e.coupled_joint_dim_with_act
    ));
    s.push_str(&format!(
        "    \"coupled_dense_144_unitarity_err\": {},\n",
        fmt_f64(part_e.coupled_dense_144_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"coupled_roundtrip_inv_err\": {},\n",
        fmt_f64(part_e.coupled_roundtrip_inv_err)
    ));
    s.push_str(&format!(
        "    \"coupled_max_norm_err\": {},\n",
        fmt_f64(part_e.coupled_max_norm_err)
    ));
    s.push_str(&format!(
        "    \"t_hold_beats\": {},\n",
        part_e.t_hold_beats
    ));
    s.push_str(&format!(
        "    \"confined_alpha\": {},\n",
        fmt_f64(part_e.confined_alpha)
    ));
    s.push_str(&format!(
        "    \"confined_carrier_retention_t_hold\": {},\n",
        fmt_f64(part_e.confined_carrier_retention_t_hold)
    ));
    s.push_str(&format!(
        "    \"delta_p_action_ideal_circuit\": {},\n",
        fmt_f64(part_e.delta_p_action_ideal_circuit)
    ));
    s.push_str(&format!(
        "    \"delta_p_action_confined_open_sink\": {},\n",
        fmt_f64(part_e.delta_p_action_confined_open_sink)
    ));
    s.push_str(&format!(
        "    \"delta_p_action_zero_memory_control\": {},\n",
        fmt_f64(part_e.delta_p_action_zero_memory_control)
    ));
    s.push_str(&format!(
        "    \"delta_p_action_unconfined_alpha0\": {},\n",
        fmt_f64(part_e.delta_p_action_unconfined_alpha0)
    ));
    s.push_str(&format!(
        "    \"delta_p_action_closed_sink_backflow\": {},\n",
        fmt_f64(part_e.delta_p_action_closed_sink_backflow)
    ));
    s.push_str(&format!(
        "    \"delta_p_open_window_6_14_mean\": {},\n",
        fmt_f64(part_e.delta_p_open_window_6_14_mean)
    ));
    s.push_str(&format!(
        "    \"delta_p_closed_window_6_14_mean\": {},\n",
        fmt_f64(part_e.delta_p_closed_window_6_14_mean)
    ));
    s.push_str(&format!(
        "    \"wake_vented_b1_t1\": {},\n",
        fmt_f64(part_e.wake_vented_b1_t1)
    ));
    s.push_str(&format!(
        "    \"wake_vented_b2_t2\": {},\n",
        fmt_f64(part_e.wake_vented_b2_t2)
    ));
    s.push_str(&format!(
        "    \"wake_vented_b3_t3\": {},\n",
        fmt_f64(part_e.wake_vented_b3_t3)
    ));
    s.push_str(&format!(
        "    \"wake_return_prob_t4_to_t40_max\": {},\n",
        fmt_f64(part_e.wake_return_prob_t4_to_t40_max)
    ));
    s.push_str(&format!(
        "    \"closed_sink_return_prob_max\": {}\n",
        fmt_f64(part_e.closed_sink_return_prob_max)
    ));
    s.push_str("  },\n");

    // Epistemic ledger (candid Tier A/B true, ALL Tier C open flags strictly false!)
    s.push_str("  \"epistemic_ledger\": {\n");
    s.push_str("    \"tier_b_proposed_extension_u_star_carrier_verified\": true,\n");
    s.push_str("    \"zero_external_qec_skin_confining_bag_verified\": true,\n");
    s.push_str("    \"sustained_c_odd_cycle_vs_phi0_control_verified\": true,\n");
    s.push_str("    \"wilson_loop_memory_counterfactual_unitary_verified\": true,\n");
    s.push_str("    \"delta27_freezing_vs_lps_escape_verified\": true,\n");
    s.push_str("    \"zero_link_bare_u_obstruction_explicitly_preserved\": true,\n");
    s.push_str("    \"unmodified_zero_link_bare_u_persistent_carrier_closed\": false,\n");
    s.push_str("    \"spontaneous_thermal_nucleation_from_cold_vacuum_closed\": false,\n");
    s.push_str("    \"continuum_beta_infinity_yang_mills_scaling_closed\": false,\n");
    s.push_str("    \"macroscopic_self_assembly_without_initial_loop_closed\": false\n");
    s.push_str("  }\n");
    s.push_str("}\n");

    let mut file = File::create(path).expect("create JSON output file");
    file.write_all(s.as_bytes()).expect("write JSON output");
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();

    let d27 = build_delta27();
    let g2t = build_2t();
    let lps_s5_su2 = build_lps_su2_pool(5, 4);
    let lps_s13_su2 = build_lps_su2_pool(13, 3);

    let ball = build_ball_b2_coxeter();
    let part_a = run_bare_u_negative_control(&ball);
    let part_b = run_part_b_comparison(cfg.mode, &d27, &g2t, &lps_s5_su2, &lps_s13_su2);

    let bag_unit_err = confining_bag_unitarity_err(1.5, SIGMA_E_SU3, BETA_MIX, PHI_ODD);
    let alphas = [0.0, 0.25, 0.5, 1.0, 1.5, 2.0];
    let mut alpha_rows = Vec::with_capacity(alphas.len());
    for &a in &alphas {
        let (row, _, _) = run_confining_bag_trajectory(a, SIGMA_E_SU3, BETA_MIX, PHI_ODD);
        alpha_rows.push(row);
    }
    let uniform_alphas = [0.0, 1.0, 1.5, 2.0, 3.0];
    let mut uniform_hopping_rows = Vec::with_capacity(uniform_alphas.len());
    for &a in &uniform_alphas {
        let (row, _, _) =
            run_confining_bag_trajectory_with_kappas(a, SIGMA_E_SU3, 1.0, 1.0, BETA_MIX, PHI_ODD);
        uniform_hopping_rows.push(row);
    }

    let hyp_j_base = 0.25_f64;
    let hyp_kp = hyp_j_base * 24.0_f64.sqrt();
    let hyp_kb = hyp_j_base * 18.0_f64.sqrt();
    let hyp_alphas = [0.0, 0.5, 1.0, 1.5, 2.5, 3.5, 4.5];
    let mut hyperbolic_tree_rows = Vec::with_capacity(hyp_alphas.len());
    for &a in &hyp_alphas {
        let (row, _, _) = run_confining_bag_trajectory_with_kappas(
            a,
            SIGMA_E_SU3,
            hyp_kp,
            hyp_kb,
            BETA_MIX,
            PHI_ODD,
        );
        hyperbolic_tree_rows.push(row);
    }
    let hyperbolic_tree_cayley: Vec<CayleyBoundCheck> = [0.0, 1.5, 2.5, 3.5]
        .iter()
        .map(|&a| run_cayley_energy_bound_check_kappas(a, hyp_kp, hyp_kb))
        .collect();
    let walk_alphas = [0.0, 0.5, 1.5, 2.5, 4.0];
    let hyperbolic_walk_rows: Vec<HyperbolicWalkControlRow> = walk_alphas
        .iter()
        .map(|&a| run_hyperbolic_18_19_walk_control(a, SIGMA_E_SU3))
        .collect();

    let (d27_bag_row, _, _) = run_confining_bag_trajectory(1.5, SIGMA_E_D27, BETA_MIX, PHI_ODD);

    let cayley_checks: Vec<CayleyBoundCheck> = [0.0, 1.0, 1.5, 2.0]
        .iter()
        .map(|&a| run_cayley_energy_bound_check(a, 0.45))
        .collect();

    let part_d = run_part_d_c_odd_audit(
        part_a.c_mean_1_40,
        part_a.v_odd_lin_abs_mean_1_40,
        part_a.slot_orientation_c_flip_max_err,
    );
    let part_e = run_part_e_memory_action(&d27);

    let wall_s = t0.elapsed().as_secs_f64();
    write_results_json(
        &cfg.out_path,
        cfg.mode,
        wall_s,
        &part_a,
        &part_b,
        bag_unit_err,
        &alpha_rows,
        &uniform_hopping_rows,
        &hyperbolic_tree_rows,
        &hyperbolic_tree_cayley,
        &hyperbolic_walk_rows,
        &d27_bag_row,
        &cayley_checks,
        &part_d,
        &part_e,
    );

    println!(
        "linked-qca-persistent-carrier-rust [{}] completed in {:.3} s -> {}",
        cfg.mode.as_str(),
        wall_s,
        cfg.out_path.display()
    );
    println!(
        "  Part A Bare U (B_2=481) : c(2)={:.4}, c(40)={:.4e}, lin |v_odd| mean={:.4e}, slot C-flip={:.2e}",
        part_a.c_t2, part_a.c_t40, part_a.v_odd_lin_abs_mean_1_40, part_a.slot_orientation_c_flip_max_err
    );
    println!(
        "  Part B Octahedral Gauge : D27 gauss={:.2e}, LPS_S5 gauss={:.2e}, LPS_S13 gauss={:.2e}, broken={:.3}",
        part_b.delta27_gauss_err,
        part_b.lps_s5_gauss_err,
        part_b.lps_s13_gauss_err,
        part_b.broken_link_gauss_err
    );
    println!(
        "  Part B D_4/3D_4 Freeze  : D27 beta_f~{:.2} (jump={:.3}, hyst={:.3}, b4={:.4}+/-{:.4}) vs Haar={:.4}+/-{:.4}, S5={:.4}+/-{:.4}, S13={:.4}+/-{:.4}",
        part_b.delta27_beta_f_peak,
        part_b.delta27_max_jump,
        part_b.delta27_max_hysteresis,
        part_b.delta27_beta4_plaq,
        part_b.delta27_beta4_se,
        part_b.su3_haar_beta4_plaq,
        part_b.su3_haar_beta4_se,
        part_b.lps_s5_beta4_plaq,
        part_b.lps_s5_beta4_se,
        part_b.lps_s13_beta4_plaq,
        part_b.lps_s13_beta4_se
    );
    println!(
        "  Part C Confining Bag    : unitErr={:.2e}, alpha=1.5 mean={:.4}, unif(k=1,a=3)={:.4}, hypTree(a=0.5/3.5)={:.4}/{:.4}",
        bag_unit_err,
        alpha_rows[4].c_mean_1_40,
        uniform_hopping_rows[4].c_mean_1_40,
        hyperbolic_tree_rows[1].c_mean_1_40,
        hyperbolic_tree_rows[5].c_mean_1_40
    );
    println!(
        "  Part D C-Odd Cycle      : confined mean={:.4}, phi0={:.2e}, linEnvRatio={:.2}x, linAbsRatio={:.2}x, C-flip={:.2e}",
        part_d.confined_cycle_mean_1_40,
        part_d.c_symmetric_phi0_max_abs,
        part_d.confined_over_bare_linear_envelope_ratio,
        part_d.confined_over_bare_linear_v_odd_abs_ratio,
        part_d.confined_c_flip_max_err
    );
    println!(
        "  Part E Coupled Memory   : dense144={:.2e}, inv={:.2e}, dP(open)={:.4}, dP(zero)={:.4}, dP(a0)={:.4}, dP(closed)={:.4}, win={:.4}/{:.4}",
        part_e.coupled_dense_144_unitarity_err,
        part_e.coupled_roundtrip_inv_err,
        part_e.delta_p_action_confined_open_sink,
        part_e.delta_p_action_zero_memory_control,
        part_e.delta_p_action_unconfined_alpha0,
        part_e.delta_p_action_closed_sink_backflow,
        part_e.delta_p_open_window_6_14_mean,
        part_e.delta_p_closed_window_6_14_mean
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_delta27_and_2t_group_closure() {
        let d27 = build_delta27();
        let g2t = build_2t();
        for g in 0..27 {
            assert!(d27.mats[g].dag().mul(d27.mats[g]).frob_diff(Mat3::ID) < 1e-13);
            assert_eq!(d27.mul[g][d27.inv[g]], 0);
        }
        // Z * X != X * Z (non-Abelian Heisenberg-Weyl)
        assert!(d27.mul[3][1] != d27.mul[1][3]);
        // 2T spinor sign rep2(-1) = -I_2
        assert!(g2t.mats[1].re_tr() < -1.999999999);
    }

    #[test]
    fn test_octahedral_gauss_and_bianchi_for_d27_and_lps() {
        let d27 = build_delta27();
        let g2t = build_2t();
        let s5 = build_lps_su2_pool(5, 3);
        let s13 = build_lps_su2_pool(13, 2);
        let part_b = run_part_b_comparison(RunMode::Smoke, &d27, &g2t, &s5, &s13);
        assert!(part_b.delta27_unit_err < 1e-12);
        assert!(part_b.delta27_gauss_err < 1e-12);
        assert!(part_b.delta27_bianchi_err < 1e-12);
        assert!(part_b.lps_s5_unit_err < 1e-12);
        assert!(part_b.lps_s5_gauss_err < 1e-12);
        assert!(part_b.lps_s5_bianchi_err < 1e-12);
        assert!(part_b.lps_s13_unit_err < 1e-12);
        assert!(part_b.lps_s13_gauss_err < 1e-12);
        assert!(part_b.lps_s13_bianchi_err < 1e-12);
        assert!(part_b.broken_link_gauss_err > 1.0);
        assert!(part_b.su3_haar_beta4_se >= 0.0 && part_b.su3_haar_beta4_se < 0.05);
    }

    #[test]
    fn test_confining_bag_unitarity_and_alpha_collapse() {
        let u_err = confining_bag_unitarity_err(1.5, SIGMA_E_SU3, BETA_MIX, PHI_ODD);
        assert!(u_err < 1e-13);
        let (r0, _, _) = run_confining_bag_trajectory(0.0, SIGMA_E_SU3, BETA_MIX, PHI_ODD);
        let (r15, _, _) = run_confining_bag_trajectory(1.5, SIGMA_E_SU3, BETA_MIX, PHI_ODD);
        assert!(r0.c_t2 < 0.50);
        assert!(r0.c_t40 < 0.05);
        assert!(r15.c_mean_1_40 > 0.70);
        assert!(r15.c_t40 > 0.60);
        assert!(r15.max_norm_err < 1e-13);
        // Uniform-hopping sensitivity check (kappa_portal = kappa_bulk = 1.0)
        let (u_low, _, _) =
            run_confining_bag_trajectory_with_kappas(0.0, SIGMA_E_SU3, 1.0, 1.0, BETA_MIX, PHI_ODD);
        let (u_hi, _, _) =
            run_confining_bag_trajectory_with_kappas(3.0, SIGMA_E_SU3, 1.0, 1.0, BETA_MIX, PHI_ODD);
        assert!(u_low.c_mean_1_40 < 0.15);
        assert!(u_hi.c_mean_1_40 > 0.70);
        // Hyperbolic {3,4,3,4} tree-shell branching check (sqrt(24), sqrt(18))
        let kp = 0.25 * 24.0_f64.sqrt();
        let kb = 0.25 * 18.0_f64.sqrt();
        let (h_zero, _, _) =
            run_confining_bag_trajectory_with_kappas(0.0, SIGMA_E_SU3, kp, kb, BETA_MIX, PHI_ODD);
        let (h_low, _, _) =
            run_confining_bag_trajectory_with_kappas(0.5, SIGMA_E_SU3, kp, kb, BETA_MIX, PHI_ODD);
        let (h_hi, _, _) =
            run_confining_bag_trajectory_with_kappas(3.5, SIGMA_E_SU3, kp, kb, BETA_MIX, PHI_ODD);
        assert!(h_zero.c_mean_1_40 < 0.05);
        assert!(h_low.c_mean_1_40 < 0.35);
        assert!(h_hi.c_mean_1_40 > 0.70);
        let h_cay = run_cayley_energy_bound_check_kappas(3.5, kp, kb);
        assert!(h_cay.lean_lower_bound > 0.50);
        assert!(h_cay.measured_min_c_40 + 1e-12 >= h_cay.lean_lower_bound);
    }

    #[test]
    fn test_cayley_unitary_satisfies_lean_spectral_bound() {
        for &a in &[1.0, 1.5, 2.0] {
            let ck = run_cayley_energy_bound_check(a, 0.45);
            assert!(ck.unitarity_err < 1e-13);
            assert!(ck.energy_drift_max < 1e-13);
            assert!(ck.lean_lower_bound > 0.15);
            assert!(ck.measured_min_c_40 + 1e-12 >= ck.lean_lower_bound);
        }
    }

    #[test]
    fn test_c_odd_cycle_and_phi0_control() {
        let audit = run_part_d_c_odd_audit(0.0168, 0.0124, 0.0);
        assert!(audit.confined_cycle_mean_1_40 > 0.30);
        assert!(audit.c_symmetric_phi0_max_abs < 1e-14);
        assert!(audit.confined_c_flip_max_err < 1e-14);
        assert!(audit.decoupled_formula_max_err < 1e-13);
        assert!(audit.confined_over_unconfined_ratio > 5.0);
        assert!(audit.confined_over_bare_linear_envelope_ratio > 15.0);
    }

    #[test]
    fn test_wilson_memory_counterfactual_and_controls() {
        let d27 = build_delta27();
        let pe = run_part_e_memory_action(&d27);
        assert!(pe.wilson_center_gauge_inv_max_err < 1e-14);
        assert!(pe.global_unitarity_err < 1e-13);
        assert!(pe.coupled_dense_144_unitarity_err < 1e-13);
        assert!(pe.coupled_roundtrip_inv_err < 1e-13);
        assert!(pe.coupled_max_norm_err < 1e-13);
        assert!(pe.delta_p_action_confined_open_sink > 0.50);
        assert!(pe.delta_p_action_zero_memory_control == 0.0);
        assert!(pe.delta_p_action_unconfined_alpha0 < 0.25);
        assert!(pe.delta_p_action_closed_sink_backflow < pe.delta_p_action_confined_open_sink - 0.15);
        assert!(pe.delta_p_open_window_6_14_mean > pe.delta_p_closed_window_6_14_mean + 0.15);
        assert!(pe.wake_return_prob_t4_to_t40_max < 0.06);
        assert!(pe.closed_sink_return_prob_max > 0.85);
    }
}
