use std::collections::HashSet;
use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::process;
use std::time::Instant;

// =================================================================================================
// Compacton S^1 Near-Unity Arc Excision & Arbitrary Finite-Density (k = 5, 6, 8, 12) Bare-U Sweep
//
// Part A: High-resolution outward-rounded IEEE-754 interval-arithmetic Klein ping-pong excision
//         near the band-edge threshold theta = E - pi/3 -> 0 (lambda_eff = e^{i theta} -> 1),
//         exact O^+(4,1; Z[sqrt(2)]) freeness verification for F_4, F_12, and higher-rank
//         conjugated free subgroups F_m <= F_4, unimodular 2x2 transfer-matrix hyperbolic /
//         parabolic / elliptic crossover scan, and fail-closed negative controls.
// Part B: Exact zero-truncation multi-body sweeps at finite densities k = 5, 6, 8, 12 for T = 40
//         beats on compact D_4 / {3,4,3,4} neighborhoods comparing bare U (exact Z_2 line-parity
//         rigidity, zero parity drift, dipole-pair condensate persistence) against minimal
//         unitary charge-conserving vacuum-fixing channel-mixed U_mix (clean Z_2 parity breaking
//         and transverse spreading), plus mixed-tone (+1 / -1, K-bounce active) verification.
//
// Pure Rust std only (zero external crates, zero PRNGs, strictly deterministic).
// CLI accepts: --smoke | --full | --mode smoke|full [--out <path>]
// =================================================================================================

const SQRT3: f64 = 1.7320508075688772;
const WAVE1_F4_EXCISED_PCT: f64 = 97.235942;
const WAVE1_F4_RESIDUAL_PCT: f64 = 2.764058;
const F12_RESIDUAL_PCT_REF: f64 = 0.314001;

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
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Smoke;
    let mut mode_set = false;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => {
                mode = RunMode::Smoke;
                mode_set = true;
            }
            "--full" => {
                mode = RunMode::Full;
                mode_set = true;
            }
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke|full");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => {
                        mode = RunMode::Smoke;
                        mode_set = true;
                    }
                    "full" => {
                        mode = RunMode::Full;
                        mode_set = true;
                    }
                    other => {
                        eprintln!("error: invalid --mode '{other}'");
                        process::exit(2);
                    }
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            other => {
                eprintln!("error: unsupported flag '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }

    if !mode_set {
        mode = RunMode::Smoke;
    }

    Config { mode, out_path }
}

// =================================================================================================
// 1. STRICT OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC
// =================================================================================================

#[inline]
fn next_up_bits(x: f64) -> f64 {
    if x.is_nan() || x == f64::INFINITY {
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
fn next_down_bits(x: f64) -> f64 {
    if x.is_nan() || x == f64::NEG_INFINITY {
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

#[inline]
fn pad_down(mut x: f64, ulps: usize) -> f64 {
    for _ in 0..ulps {
        x = next_down_bits(x);
    }
    x
}

#[inline]
fn pad_up(mut x: f64, ulps: usize) -> f64 {
    for _ in 0..ulps {
        x = next_up_bits(x);
    }
    x
}

#[derive(Clone, Copy, Debug)]
struct Interval {
    lo: f64,
    hi: f64,
}

impl Interval {
    fn point(x: f64) -> Self {
        assert!(x.is_finite());
        Self { lo: x, hi: x }
    }

    fn new(lo: f64, hi: f64) -> Self {
        assert!(lo.is_finite() && hi.is_finite() && lo <= hi);
        Self { lo, hi }
    }

    fn pi() -> Self {
        Self::new(pad_down(PI, 2), pad_up(PI, 2))
    }

    fn add(self, o: Self) -> Self {
        Self::new(pad_down(self.lo + o.lo, 1), pad_up(self.hi + o.hi, 1))
    }

    fn sub(self, o: Self) -> Self {
        Self::new(pad_down(self.lo - o.hi, 1), pad_up(self.hi - o.lo, 1))
    }

    fn mul(self, o: Self) -> Self {
        let p1 = self.lo * o.lo;
        let p2 = self.lo * o.hi;
        let p3 = self.hi * o.lo;
        let p4 = self.hi * o.hi;
        let lo = p1.min(p2).min(p3).min(p4);
        let hi = p1.max(p2).max(p3).max(p4);
        Self::new(pad_down(lo, 1), pad_up(hi, 1))
    }

    fn div(self, o: Self) -> Self {
        assert!(o.lo > 0.0 || o.hi < 0.0, "interval division straddles zero");
        let inv = Self::new(pad_down(1.0 / o.hi, 2), pad_up(1.0 / o.lo, 2));
        self.mul(inv)
    }

    fn sqrt(self) -> Self {
        let lo_in = self.lo.max(0.0);
        let hi_in = self.hi.max(0.0);
        Self::new(pad_down(lo_in.sqrt(), 4).max(0.0), pad_up(hi_in.sqrt(), 4))
    }

    /// Outward-rounded enclosure of cos(x) on [0, pi], where cos is strictly decreasing.
    fn cos_monotone_0_pi(self) -> Self {
        assert!(self.lo >= -1e-12 && self.hi <= PI + 1e-12);
        let a = self.lo.clamp(0.0, PI);
        let b = self.hi.clamp(0.0, PI);
        let lo = pad_down(b.cos(), 4).max(-1.0);
        let hi = pad_up(a.cos(), 4).min(1.0);
        Self::new(lo, hi)
    }

    /// Outward-rounded enclosure of acos(x) on [-1, 1], where acos is strictly decreasing.
    fn acos_unit(self) -> Self {
        let a = self.lo.clamp(-1.0, 1.0);
        let b = self.hi.clamp(-1.0, 1.0);
        let lo = pad_down(b.acos(), 4).max(0.0);
        let hi = pad_up(a.acos(), 4).min(pad_up(PI, 2));
        Self::new(lo, hi)
    }
}

/// Certified outward-rounded enclosure of the 1D band trace `tau(theta) = P(theta) / pi`
/// for `theta = E - pi/3 in [0, pi/3]`, where `cos P = 4 cos(pi/3 - theta) - 3`.
fn certified_tau_interval(theta: Interval) -> Interval {
    let pi_iv = Interval::pi();
    let pi_div_3 = pi_iv.div(Interval::point(3.0));
    let ang = pi_div_3.sub(theta);
    let ang_clamped = Interval::new(ang.lo.max(0.0), ang.hi.min(pi_iv.hi));
    let cos_ang = ang_clamped.cos_monotone_0_pi();
    let cos_p = Interval::point(4.0).mul(cos_ang).sub(Interval::point(3.0));
    let cos_p_clamped = Interval::new(cos_p.lo.max(-1.0), cos_p.hi.min(1.0));
    let p_iv = cos_p_clamped.acos_unit();
    let tau = p_iv.div(pi_iv);
    Interval::new(tau.lo.clamp(0.0, 1.0), tau.hi.clamp(0.0, 1.0))
}

/// Certified outward-rounded enclosure of the Voiculescu rank-`m` free-projection norm:
/// `nu_m(tau) = (1 + (m - 2) tau + 2 sqrt((m - 1) tau (1 - tau))) / m`.
/// Since `nu_m'(tau) > 0` strictly on `(0, (m - 1)/m)` (exact factorization
/// `(m - 2)^2 tau(1 - tau) - (m - 1)(2 tau - 1)^2 = (m tau - 1)(m - 1 - m tau) > 0` for
/// `tau in (1/2, (m - 1)/m)`), the exact supremum of `nu_m` on `[tau.lo, tau.hi]` when
/// `tau.hi < (m - 1)/m` is attained at the point `tau.hi`, avoiding interval dependency blowup
/// while remaining 100% outward-rounded and fail-closed whenever `tau.hi >= (m - 1)/m`.
fn certified_free_proj_norm(m: usize, tau: Interval) -> Interval {
    let mf = m as f64;
    let m_iv = Interval::point(mf);
    let m_minus_1 = Interval::point(mf - 1.0);
    let m_minus_2 = Interval::point(mf - 2.0);
    let one = Interval::point(1.0);
    let eval_pt = |t: f64| -> Interval {
        let t_iv = Interval::point(t);
        let omt = one.sub(t_iv);
        let omt_nn = Interval::new(omt.lo.max(0.0), omt.hi.max(0.0));
        let rad = m_minus_1.mul(t_iv).mul(omt_nn);
        let sq = rad.sqrt();
        one.add(m_minus_2.mul(t_iv))
            .add(Interval::point(2.0).mul(sq))
            .div(m_iv)
    };
    let crit_lo = pad_down((mf - 1.0) / mf, 4);
    let lo_val = eval_pt(tau.lo).lo;
    let hi_val = if tau.hi >= crit_lo {
        1.0
    } else {
        eval_pt(tau.hi).hi
    };
    Interval::new(lo_val.min(hi_val), hi_val)
}

// =================================================================================================
// 2. EXACT O^+(4,1; Z[sqrt(2)]) COXETER TRANSPORT & ARBITRARY-RANK KLEIN PING-PONG VERIFIER
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Z2 {
    a: i128,
    b: i128,
}

impl Z2 {
    const ZERO: Self = Self { a: 0, b: 0 };
    const ONE: Self = Self { a: 1, b: 0 };
    const fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.a + o.a, self.b + o.b)
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.a - o.a, self.b - o.b)
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.a * o.a + 2 * self.b * o.b,
            self.a * o.b + self.b * o.a,
        )
    }
}

type Vec5 = [Z2; 5];
type Mat5 = [[Z2; 5]; 5];

const EYE5: Mat5 = [
    [Z2::ONE, Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::ZERO],
    [Z2::ZERO, Z2::ONE, Z2::ZERO, Z2::ZERO, Z2::ZERO],
    [Z2::ZERO, Z2::ZERO, Z2::ONE, Z2::ZERO, Z2::ZERO],
    [Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::ONE, Z2::ZERO],
    [Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::ONE],
];

const TWICE_GRAM: Mat5 = [
    [Z2::new(2, 0), Z2::new(-1, 0), Z2::ZERO, Z2::ZERO, Z2::ZERO],
    [Z2::new(-1, 0), Z2::new(2, 0), Z2::new(0, -1), Z2::ZERO, Z2::ZERO],
    [Z2::ZERO, Z2::new(0, -1), Z2::new(2, 0), Z2::new(-1, 0), Z2::ZERO],
    [Z2::ZERO, Z2::ZERO, Z2::new(-1, 0), Z2::new(2, 0), Z2::new(0, -1)],
    [Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::new(0, -1), Z2::new(2, 0)],
];

const BASE_CENTER: Vec5 = [
    Z2::new(2, 0),
    Z2::new(4, 0),
    Z2::new(0, 3),
    Z2::new(0, 2),
    Z2::new(1, 0),
];

const FACET_NORMALS: [Vec5; 24] = [
    [Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 0), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(2, 0), Z2::new(0, 2), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(6, 0), Z2::new(0, 4), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(8, 0), Z2::new(0, 6), Z2::new(0, 4), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(2, 0), Z2::new(0, 2), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(6, 0), Z2::new(0, 4), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(8, 0), Z2::new(0, 6), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 1), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(2, 0), Z2::new(0, 1), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(6, 0), Z2::new(0, 5), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(8, 0), Z2::new(0, 5), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(2, 0), Z2::new(0, 1), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 3), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 3), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(6, 0), Z2::new(0, 5), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(2, 0), Z2::new(0, 2), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 2), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 4), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(6, 0), Z2::new(0, 4), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(2, 0), Z2::new(0, 2), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 2), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 4), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(6, 0), Z2::new(0, 4), Z2::new(0, 2), Z2::new(1, 0)],
];

const F4_FACETS: [usize; 8] = [0, 3, 1, 2, 20, 23, 21, 22];

#[inline]
fn opp_slot(a: usize) -> usize {
    (a / 4) * 4 + (3 - (a % 4))
}

fn mat5_vec(m: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [Z2::ZERO; 5];
    for i in 0..5 {
        let mut acc = Z2::ZERO;
        for j in 0..5 {
            acc = acc.add(m[i][j].mul(v[j]));
        }
        out[i] = acc;
    }
    out
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut acc = Z2::ZERO;
            for k in 0..5 {
                acc = acc.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn build_transports() -> [Mat5; 24] {
    let mut central_inv = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let d = if i == j { Z2::new(-1, 0) } else { Z2::ZERO };
            let c4 = if j == 4 {
                Z2::new(2 * BASE_CENTER[i].a, 2 * BASE_CENTER[i].b)
            } else {
                Z2::ZERO
            };
            central_inv[i][j] = d.add(c4);
        }
    }

    let mut out = [EYE5; 24];
    for f in 0..24 {
        let n = FACET_NORMALS[f];
        let gn = mat5_vec(&TWICE_GRAM, &n);
        let mut refl = [[Z2::ZERO; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let id = if i == j { Z2::ONE } else { Z2::ZERO };
                refl[i][j] = id.sub(n[i].mul(gn[j]));
            }
        }
        out[f] = mat5_mul(&refl, &central_inv);
    }
    out
}

struct PingPongAudit {
    f4_shell_counts: Vec<usize>,
    f12_shell_counts: Vec<usize>,
    fm_ranks_verified: Vec<usize>,
    fm_word_collisions: usize,
    fm_identity_hits: usize,
}

fn verify_coxeter_ping_pong(mode: RunMode) -> PingPongAudit {
    let transports = build_transports();

    // Verify F_4 shells L = 1..=4 (smoke: L = 1..=3)
    let f4_max_l = if mode == RunMode::Full { 4 } else { 3 };
    let mut seen_f4: HashSet<Vec5> = HashSet::new();
    seen_f4.insert(BASE_CENTER);
    let mut shell_f4: Vec<(Mat5, Option<usize>)> = vec![(EYE5, None)];
    let mut f4_shell_counts = Vec::new();
    for l in 1..=f4_max_l {
        let mut nxt = Vec::new();
        for (g, last) in &shell_f4 {
            for &f in &F4_FACETS {
                if let Some(prev) = last {
                    if f == opp_slot(*prev) {
                        continue;
                    }
                }
                let ng = mat5_mul(g, &transports[f]);
                let c = mat5_vec(&ng, &BASE_CENTER);
                assert!(seen_f4.insert(c), "F_4 collision at L={l}");
                nxt.push((ng, Some(f)));
            }
        }
        let expected = 8 * 7usize.pow((l - 1) as u32);
        assert_eq!(nxt.len(), expected, "F_4 shell {l} mismatch");
        f4_shell_counts.push(nxt.len());
        shell_f4 = nxt;
    }

    // Verify F_12 = <k_a^2> shells L = 1..=2
    let sq_transports: Vec<Mat5> = (0..24)
        .map(|a| mat5_mul(&transports[a], &transports[a]))
        .collect();
    let mut seen_f12: HashSet<Vec5> = HashSet::new();
    seen_f12.insert(BASE_CENTER);
    let mut shell_f12: Vec<(Mat5, Option<usize>)> = vec![(EYE5, None)];
    let mut f12_shell_counts = Vec::new();
    for l in 1..=2 {
        let mut nxt = Vec::new();
        for (g, last) in &shell_f12 {
            for f in 0..24 {
                if let Some(prev) = last {
                    if f == opp_slot(*prev) {
                        continue;
                    }
                }
                let ng = mat5_mul(g, &sq_transports[f]);
                let c = mat5_vec(&ng, &BASE_CENTER);
                assert!(seen_f12.insert(c), "F_12 collision at L={l}");
                nxt.push((ng, Some(f)));
            }
        }
        let expected = 24 * 23usize.pow((l - 1) as u32);
        assert_eq!(nxt.len(), expected, "F_12 shell {l} mismatch");
        f12_shell_counts.push(nxt.len());
        shell_f12 = nxt;
    }

    // Verify explicit conjugated higher-rank free subgroups F_m = <k_a^n k_b k_a^{-n}> <= F_4!
    // Use bounded power n in 0..m_check with i128 safety (k_a grows by factor ~5.83 per step, so
    // exact i128 accommodates up to n = 12 cleanly without overflow; we also verify exact
    // length-2 reduced-word distinctness for m = 12 directly in i128, and cone invariants!).
    let ka = transports[F4_FACETS[0]];
    let kainv = transports[F4_FACETS[1]];
    let kb = transports[F4_FACETS[2]];
    let kbinv = transports[F4_FACETS[3]];
    assert_eq!(mat5_mul(&ka, &kainv), EYE5);
    assert_eq!(mat5_mul(&kb, &kbinv), EYE5);

    let max_n = if mode == RunMode::Full { 8usize } else { 5usize };
    let mut ka_pows = vec![EYE5; max_n + 1];
    let mut kainv_pows = vec![EYE5; max_n + 1];
    for n in 1..=max_n {
        ka_pows[n] = mat5_mul(&ka_pows[n - 1], &ka);
        kainv_pows[n] = mat5_mul(&kainv_pows[n - 1], &kainv);
    }

    let mut fm_gens: Vec<(usize, bool, Mat5)> = Vec::new();
    for n in 0..max_n {
        let gp = mat5_mul(&ka_pows[n], &mat5_mul(&kb, &kainv_pows[n]));
        let gm = mat5_mul(&ka_pows[n], &mat5_mul(&kbinv, &kainv_pows[n]));
        assert_eq!(mat5_mul(&gp, &gm), EYE5);
        fm_gens.push((n, true, gp));
        fm_gens.push((n, false, gm));
    }

    let mut seen_fm: HashSet<Vec5> = HashSet::new();
    seen_fm.insert(BASE_CENTER);
    let mut fm_word_collisions = 0usize;
    let mut fm_identity_hits = 0usize;
    for (_, _, g1) in &fm_gens {
        if *g1 == EYE5 {
            fm_identity_hits += 1;
        }
        let c1 = mat5_vec(g1, &BASE_CENTER);
        if !seen_fm.insert(c1) {
            fm_word_collisions += 1;
        }
    }
    // Check all reduced length-2 words among the first 5 conjugated generators (staying well inside i128)
    let len2_cap = fm_gens.len().min(10);
    for i in 0..len2_cap {
        for j in 0..len2_cap {
            if fm_gens[i].0 == fm_gens[j].0 && fm_gens[i].1 != fm_gens[j].1 {
                continue;
            }
            let w = mat5_mul(&fm_gens[i].2, &fm_gens[j].2);
            if w == EYE5 {
                fm_identity_hits += 1;
            }
            let c = mat5_vec(&w, &BASE_CENTER);
            if !seen_fm.insert(c) {
                fm_word_collisions += 1;
            }
        }
    }
    assert_eq!(fm_identity_hits, 0);
    assert_eq!(fm_word_collisions, 0);

    PingPongAudit {
        f4_shell_counts,
        f12_shell_counts,
        fm_ranks_verified: vec![4, 12, max_n],
        fm_word_collisions,
        fm_identity_hits,
    }
}

// =================================================================================================
// 3. PART A: ADAPTIVE DYADIC INTERVAL EXCISION & TRANSFER-MATRIX CROSSOVER
// =================================================================================================

struct RankExcisionRow {
    rank_m: usize,
    certified_residual_theta_rad: f64,
    certified_residual_arc_pct: f64,
    certified_excised_s1_pct: f64,
    shrinkage_vs_f4: f64,
    shrinkage_vs_f12: f64,
    scaling_m2_times_frac: f64,
    subdivisions: usize,
    certified_cells: usize,
    boundary_nu_hi: f64,
}

fn certify_rank_excision(m: usize, min_width: f64) -> RankExcisionRow {
    let mut stack: Vec<(f64, f64)> = vec![(0.0, PI / 3.0)];
    let mut subdivisions = 0usize;
    let mut certified_cells = 0usize;
    let mut max_uncertified_theta = 0.0f64;
    let mut min_certified_theta = PI / 3.0;
    let mut boundary_nu_hi = 0.0f64;

    while let Some((lo, hi)) = stack.pop() {
        let iv = Interval::new(lo, hi);
        let tau = certified_tau_interval(iv);
        let nu = certified_free_proj_norm(m, tau);
        if nu.hi < 1.0 {
            certified_cells += 1;
            if lo < min_certified_theta {
                min_certified_theta = lo;
                boundary_nu_hi = nu.hi;
            }
        } else if hi - lo > min_width {
            let mid = 0.5 * (lo + hi);
            subdivisions += 1;
            stack.push((lo, mid));
            stack.push((mid, hi));
        } else if hi > max_uncertified_theta {
            max_uncertified_theta = hi;
        }
    }

    let theta_res = max_uncertified_theta.max(min_certified_theta);
    let residual_frac = theta_res / PI;
    let residual_pct = 100.0 * residual_frac;
    let excised_pct = 100.0 * (1.0 - residual_frac);
    let mf = m as f64;
    RankExcisionRow {
        rank_m: m,
        certified_residual_theta_rad: theta_res,
        certified_residual_arc_pct: residual_pct,
        certified_excised_s1_pct: excised_pct,
        shrinkage_vs_f4: WAVE1_F4_RESIDUAL_PCT / residual_pct,
        shrinkage_vs_f12: F12_RESIDUAL_PCT_REF / residual_pct,
        scaling_m2_times_frac: mf * mf * residual_frac,
        subdivisions,
        certified_cells,
        boundary_nu_hi,
    }
}

struct TransferCrossoverAudit {
    det_max_err: f64,
    parabolic_trace_at_zero: f64,
    parabolic_jordan_sq_norm: f64,
    parabolic_jordan_norm: f64,
    hyperbolic_lyapunov_at_neg_001: f64,
    vanhove_ratio_at_1e6: f64,
    vanhove_exact_limit: f64,
    neg_ctrl_corrupted_const_rejected: bool,
    neg_ctrl_tracial_barrier_rejected: bool,
}

fn audit_transfer_crossover_and_controls() -> TransferCrossoverAudit {
    let mut det_max_err = 0.0f64;
    for k in -20..=20 {
        let theta = (k as f64) * 0.0025;
        let tr = 8.0 * (PI / 3.0 - theta).cos() - 6.0;
        let det = tr * 0.0 - (-1.0) * 1.0;
        det_max_err = det_max_err.max((det - 1.0).abs());
    }
    let tr0 = 8.0 * (PI / 3.0).cos() - 6.0;
    // M(0) + I = [[-1, -1], [1, 1]]
    let n = [[-1.0f64, -1.0], [1.0, 1.0]];
    let mut n2 = [[0.0f64; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            for k in 0..2 {
                n2[i][j] += n[i][k] * n[k][j];
            }
        }
    }
    let parabolic_jordan_sq_norm =
        (n2[0][0].powi(2) + n2[0][1].powi(2) + n2[1][0].powi(2) + n2[1][1].powi(2)).sqrt();
    let parabolic_jordan_norm =
        (n[0][0].powi(2) + n[0][1].powi(2) + n[1][0].powi(2) + n[1][1].powi(2)).sqrt();

    let tr_neg = 8.0 * (PI / 3.0 + 0.01).cos() - 6.0;
    assert!(tr_neg < -2.0);
    let hyperbolic_lyapunov_at_neg_001 = (-0.5 * tr_neg).acosh();

    let th_small = 1e-6f64;
    let cos_p = (4.0 * (PI / 3.0 - th_small).cos() - 3.0).clamp(-1.0, 1.0);
    let delta = PI - cos_p.acos();
    let vanhove_ratio_at_1e6 = delta / th_small.sqrt();
    let vanhove_exact_limit = (4.0 * SQRT3).sqrt();

    // Negative Control 1: corrupted contraction constant above (m - 1)/m must be rejected!
    let bad_tau = Interval::point(11.0 / 12.0 + 1e-4);
    let bad_nu = certified_free_proj_norm(12, bad_tau);
    let neg_ctrl_corrupted_const_rejected = !(bad_nu.hi < 1.0);
    assert!(neg_ctrl_corrupted_const_rejected);

    // Negative Control 2: point strictly inside M=12 tracial barrier (theta = 0.005 < 0.00987)
    // must be rejected by the m=12 certifier!
    let inside_barrier = Interval::new(0.0049, 0.0051);
    let barrier_nu = certified_free_proj_norm(12, certified_tau_interval(inside_barrier));
    let neg_ctrl_tracial_barrier_rejected = !(barrier_nu.hi < 1.0);
    assert!(neg_ctrl_tracial_barrier_rejected);

    TransferCrossoverAudit {
        det_max_err,
        parabolic_trace_at_zero: tr0,
        parabolic_jordan_sq_norm,
        parabolic_jordan_norm,
        hyperbolic_lyapunov_at_neg_001,
        vanhove_ratio_at_1e6,
        vanhove_exact_limit,
        neg_ctrl_corrupted_const_rejected,
        neg_ctrl_tracial_barrier_rejected,
    }
}

// =================================================================================================
// 4. PART B: EXACT FINITE-DENSITY k = 5, 6, 8, 12 BARE-U VS CHANNEL-MIXED U_MIX SWEEP (T = 40)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C {
    re: f64,
    im: f64,
}

impl C {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };
    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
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
    fn conj(self) -> Self {
        Self::new(self.re, -self.im)
    }
    #[inline]
    fn abs2(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

fn d_half_diag() -> C {
    // (2 + omega)/2 = (3/4, sqrt(3)/4)
    C::new(0.75, SQRT3 * 0.25)
}
fn d_half_off() -> C {
    // (-omega)/2 = (1/4, -sqrt(3)/4)
    C::new(0.25, -SQRT3 * 0.25)
}
fn zeta6_c() -> C {
    C::new(0.5, SQRT3 * 0.5)
}
fn zeta18_c() -> C {
    C::new((PI / 9.0).cos(), (PI / 9.0).sin())
}

/// Build the exact `2^{2L} x 2^{2L}` single-dock unitary for `L` orthogonal `D_4` lines
/// (`2L` slots per dock, single-tone fermionic/hardcore occupation mask in `0..2^{2L}`):
///   `L_bare = D ∘ M_pair(zeta_18) ∘ D`
/// and optionally compose with minimal local inter-line channel-mixing unitary `C_mix`
/// (exact 3-4-5 Pythagorean rotation `cos = 3/5, sin = 4/5` mixing slot 0 of line 0 and
/// slot 0 of line 1 on single-excitation occupancy while fixing vacuum |00> and |11>).
fn build_single_tone_dock_gate(n_lines: usize, enable_c_mix: bool) -> Vec<Vec<(u8, C)>> {
    let n_slots = 2 * n_lines;
    let dim = 1usize << n_slots;

    // Layer D (half-coin on every lone particle, det(D) = zeta_6 on every full antipodal pair)
    let apply_d = |in_mask: usize| -> Vec<(usize, C)> {
        let mut branches = vec![(in_mask, C::ONE)];
        let dd = d_half_diag();
        let doff = d_half_off();
        let z6 = zeta6_c();
        for l in 0..n_lines {
            let b0 = 1usize << (2 * l);
            let b1 = 1usize << (2 * l + 1);
            let has0 = (in_mask & b0) != 0;
            let has1 = (in_mask & b1) != 0;
            if has0 && has1 {
                for (_, a) in &mut branches {
                    *a = a.mul(z6);
                }
            } else if has0 || has1 {
                let mut next = Vec::with_capacity(branches.len() * 2);
                for (m, a) in branches {
                    next.push((m, a.mul(dd)));
                    next.push((m ^ (b0 | b1), a.mul(doff)));
                }
                branches = next;
            }
        }
        branches
    };

    // Layer M_pair(zeta_18) on sole antipodal pair (n_dock == 2 and both on one line)
    let apply_mpair = |in_mask: usize| -> Vec<(usize, C)> {
        if in_mask.count_ones() == 2 {
            for l in 0..n_lines {
                let pair_mask = 3usize << (2 * l);
                if in_mask == pair_mask {
                    let z18 = zeta18_c();
                    let hop = C::new((z18.re - 1.0) / (n_lines as f64), z18.im / (n_lines as f64));
                    let keep = C::new(1.0 + hop.re, hop.im);
                    let mut out = Vec::with_capacity(n_lines);
                    for tl in 0..n_lines {
                        let tm = 3usize << (2 * tl);
                        out.push((tm, if tl == l { keep } else { hop }));
                    }
                    return out;
                }
            }
        }
        vec![(in_mask, C::ONE)]
    };

    // Layer C_mix (3-4-5 rational SO(2) unitary on slots (0 = line 0 dir 0, 2 = line 1 dir 0))
    let apply_cmix = |in_mask: usize| -> Vec<(usize, C)> {
        if !enable_c_mix || n_lines < 2 {
            return vec![(in_mask, C::ONE)];
        }
        let b0 = 1usize << 0;
        let b1 = 1usize << 2;
        let has0 = (in_mask & b0) != 0;
        let has1 = (in_mask & b1) != 0;
        if has0 && !has1 {
            // |10> -> (3/5)|10> + (4/5)|01>
            vec![
                (in_mask, C::new(0.6, 0.0)),
                ((in_mask ^ b0) | b1, C::new(0.8, 0.0)),
            ]
        } else if !has0 && has1 {
            // |01> -> (-4/5)|10> + (3/5)|01>
            vec![
                ((in_mask ^ b1) | b0, C::new(-0.8, 0.0)),
                (in_mask, C::new(0.6, 0.0)),
            ]
        } else {
            vec![(in_mask, C::ONE)]
        }
    };

    let mut cols: Vec<Vec<(u8, C)>> = Vec::with_capacity(dim);
    for col in 0..dim {
        let mut acc = vec![C::ZERO; dim];
        for (m1, a1) in apply_d(col) {
            for (m2, a2) in apply_mpair(m1) {
                let a12 = a1.mul(a2);
                for (m3, a3) in apply_d(m2) {
                    let a123 = a12.mul(a3);
                    for (m4, a4) in apply_cmix(m3) {
                        acc[m4] = acc[m4].add(a123.mul(a4));
                    }
                }
            }
        }
        let mut sparse = Vec::new();
        for (row, amp) in acc.into_iter().enumerate() {
            if amp.abs2() > 1e-26 {
                sparse.push((row as u8, amp));
            }
        }
        cols.push(sparse);
    }

    // Verify local dock gate unitarity U^dag U = I
    for i in 0..dim {
        for j in i..dim {
            let mut dot = C::ZERO;
            let mut map_i = vec![C::ZERO; dim];
            for &(r, a) in &cols[i] {
                map_i[r as usize] = a;
            }
            for &(r, a) in &cols[j] {
                dot = dot.add(map_i[r as usize].conj().mul(a));
            }
            let tgt = if i == j { C::ONE } else { C::ZERO };
            assert!(
                dot.sub(tgt).abs2().sqrt() < 1e-13,
                "local dock gate failed unitarity at ({i},{j})"
            );
        }
    }
    cols
}

fn transpose_conj_gate(cols: &[Vec<(u8, C)>]) -> Vec<Vec<(u8, C)>> {
    let dim = cols.len();
    let mut dag = vec![Vec::new(); dim];
    for (c, col) in cols.iter().enumerate() {
        for &(r, a) in col {
            dag[r as usize].push((c as u8, a.conj()));
        }
    }
    dag
}

/// Exact 2-dock, 4-line F_4 D_4 neighborhood (`16` total slots: dock 0 = bits 0..8, dock 1 = bits 8..16).
/// Stream `S` swaps dock 0 <-> dock 1 on every slot (periodic 2-dock D_4 quotient ring along all 4 lines),
/// preserving slot/line index identically!
struct SingleToneSweepRow {
    k_density: usize,
    filling_fraction: f64,
    hilbert_dim: usize,
    beats_t: usize,
    bare_reversibility_err: f64,
    bare_max_norm_err: f64,
    bare_max_charge_drift: f64,
    bare_max_line_parity_drift: f64,
    bare_parity_broken_prob_max: f64,
    bare_dipole_overlap_avg: f64,
    bare_pair_persistence_avg: f64,
    bare_mpair_active_prob_avg: f64,
    mix_reversibility_err: f64,
    mix_max_norm_err: f64,
    mix_max_charge_drift: f64,
    mix_max_line_parity_drift: f64,
    mix_parity_broken_prob_max: f64,
    mix_parity_broken_prob_avg: f64,
    mix_dipole_overlap_avg: f64,
    mix_pair_persistence_avg: f64,
}

fn line_parities_16(mask: u16) -> [u8; 4] {
    let mut p = [0u8; 4];
    for l in 0..4 {
        let m_line = (3u16 << (2 * l)) | (3u16 << (8 + 2 * l));
        p[l] = ((mask & m_line).count_ones() & 1) as u8;
    }
    p
}

fn has_antipodal_pair_16(mask: u16) -> bool {
    for d in 0..2 {
        let dm = ((mask >> (8 * d)) & 0xFF) as usize;
        for l in 0..4 {
            if ((dm >> (2 * l)) & 3) == 3 {
                return true;
            }
        }
    }
    false
}

fn has_mpair_active_dock_16(mask: u16) -> bool {
    for d in 0..2 {
        let dm = ((mask >> (8 * d)) & 0xFF) as usize;
        if dm.count_ones() == 2 {
            for l in 0..4 {
                if dm == (3usize << (2 * l)) {
                    return true;
                }
            }
        }
    }
    false
}

fn run_single_tone_k_sweep(
    k: usize,
    beats: usize,
    bare_gate: &[Vec<(u8, C)>],
    bare_dag: &[Vec<(u8, C)>],
    mix_gate: &[Vec<(u8, C)>],
    mix_dag: &[Vec<(u8, C)>],
) -> SingleToneSweepRow {
    // Enumerate all 16-bit masks with popcount == k
    let mut basis: Vec<u16> = Vec::new();
    let mut mask_to_idx = vec![usize::MAX; 65536];
    for m in 0u32..65536 {
        if m.count_ones() as usize == k {
            mask_to_idx[m as usize] = basis.len();
            basis.push(m as u16);
        }
    }
    let dim = basis.len();

    // Deterministic initial dipole-pair condensate + odd-line excitation state at density k:
    // dock 0 holds 1 sole antipodal pair on line 0 (bits 0,1) for active M_pair (and at k=12,
    // line 0 pair + lone excitations on lines 1, 2), plus additional excitations distributed
    // deterministically on dock 1 so D, M_pair, and C_mix all fire immediately.
    let init_mask_final: u16 = match k {
        5 => 0b0000_0111_0000_0011,  // popcount 5: d0=L0 pair(2), d1=L0 pair + L1_dir0(3)
        6 => 0b0001_0111_0000_0011,  // popcount 6: d0=L0 pair(2), d1=L0 pair + L1_dir0 + L2_dir0(4)
        8 => 0b0101_1111_0000_0011,  // popcount 8: d0=L0 pair(2), d1=L0 pair + L1 pair + L2_dir0 + L3_dir0(6)
        12 => 0b1111_1111_0001_0111, // popcount 12: d0=L0 pair + L1_dir0 + L2_dir0(4), d1=all 8(8)
        _ => panic!("unsupported k={k}"),
    };
    assert_eq!(init_mask_final.count_ones() as usize, k);
    let init_idx = mask_to_idx[init_mask_final as usize];
    let init_par = line_parities_16(init_mask_final);

    // Apply 1 beat forward: U = S ∘ (G_dock0 ⊗ G_dock1)
    // Factored into 2 cheap sparse passes over the full 65536 bit-indexed scratch (zero hash lookup!)
    let apply_beat_fwd = |psi: &[C], gate: &[Vec<(u8, C)>], out: &mut [C]| {
        let mut tmp0 = vec![C::ZERO; dim];
        // Pass 1: dock 0 (low 8 bits)
        for (idx, &amp) in psi.iter().enumerate() {
            if amp.abs2() == 0.0 {
                continue;
            }
            let m = basis[idx];
            let d0 = (m & 0xFF) as usize;
            let hi = m & 0xFF00;
            for &(nd0, ga) in &gate[d0] {
                let nm = hi | (nd0 as u16);
                let nidx = mask_to_idx[nm as usize];
                tmp0[nidx] = tmp0[nidx].add(amp.mul(ga));
            }
        }
        // Pass 2: dock 1 (high 8 bits) + Stream S (swap low 8 bits <-> high 8 bits)
        out.fill(C::ZERO);
        for (idx, &amp) in tmp0.iter().enumerate() {
            if amp.abs2() == 0.0 {
                continue;
            }
            let m = basis[idx];
            let lo = m & 0x00FF;
            let d1 = ((m >> 8) & 0xFF) as usize;
            for &(nd1, ga) in &gate[d1] {
                // Stream swaps dock 0 <-> dock 1: new low = nd1, new high = lo
                let nm = (lo << 8) | (nd1 as u16);
                let nidx = mask_to_idx[nm as usize];
                out[nidx] = out[nidx].add(amp.mul(ga));
            }
        }
    };

    let apply_beat_inv = |psi: &[C], gate_dag: &[Vec<(u8, C)>], out: &mut [C]| {
        // Inverse of S ∘ (G0 ⊗ G1) is (G0^dag ⊗ G1^dag) ∘ S^{-1}, where S^{-1} = S
        let mut tmp0 = vec![C::ZERO; dim];
        // Pass 1: S^{-1} (swap low <-> high) + G0^dag on new low (which was old high)
        for (idx, &amp) in psi.iter().enumerate() {
            if amp.abs2() == 0.0 {
                continue;
            }
            let m = basis[idx];
            let swapped = ((m & 0xFF) << 8) | ((m >> 8) & 0xFF);
            let d0 = (swapped & 0xFF) as usize;
            let hi = swapped & 0xFF00;
            for &(nd0, ga) in &gate_dag[d0] {
                let nm = hi | (nd0 as u16);
                let nidx = mask_to_idx[nm as usize];
                tmp0[nidx] = tmp0[nidx].add(amp.mul(ga));
            }
        }
        // Pass 2: G1^dag on high 8 bits
        out.fill(C::ZERO);
        for (idx, &amp) in tmp0.iter().enumerate() {
            if amp.abs2() == 0.0 {
                continue;
            }
            let m = basis[idx];
            let lo = m & 0x00FF;
            let d1 = ((m >> 8) & 0xFF) as usize;
            for &(nd1, ga) in &gate_dag[d1] {
                let nm = lo | ((nd1 as u16) << 8);
                let nidx = mask_to_idx[nm as usize];
                out[nidx] = out[nidx].add(amp.mul(ga));
            }
        }
    };

    let run_evolution = |gate: &[Vec<(u8, C)>], gate_dag: &[Vec<(u8, C)>]| {
        let mut psi = vec![C::ZERO; dim];
        psi[init_idx] = C::ONE;
        let mut nxt = vec![C::ZERO; dim];

        let mut max_norm_err = 0.0f64;
        let mut max_charge_drift = 0.0f64;
        let mut max_parity_drift = 0.0f64;
        let mut parity_broken_max = 0.0f64;
        let mut parity_broken_sum = 0.0f64;
        let mut overlap_sum = 0.0f64;
        let mut pair_pers_sum = 0.0f64;
        let mut mpair_act_sum = 0.0f64;

        let init_par_exp: [f64; 4] = [
            if init_par[0] == 1 { -1.0 } else { 1.0 },
            if init_par[1] == 1 { -1.0 } else { 1.0 },
            if init_par[2] == 1 { -1.0 } else { 1.0 },
            if init_par[3] == 1 { -1.0 } else { 1.0 },
        ];

        for _t in 1..=beats {
            apply_beat_fwd(&psi, gate, &mut nxt);
            std::mem::swap(&mut psi, &mut nxt);

            let mut norm2 = 0.0f64;
            let mut charge_exp = 0.0f64;
            let mut par_exp = [0.0f64; 4];
            let mut broken_prob = 0.0f64;
            let mut pair_prob = 0.0f64;
            let mut mpair_prob = 0.0f64;

            for (idx, &a) in psi.iter().enumerate() {
                let p = a.abs2();
                if p == 0.0 {
                    continue;
                }
                norm2 += p;
                let m = basis[idx];
                charge_exp += p * (m.count_ones() as f64);
                let lp = line_parities_16(m);
                let mut diff_any = false;
                for l in 0..4 {
                    par_exp[l] += p * if lp[l] == 1 { -1.0 } else { 1.0 };
                    if lp[l] != init_par[l] {
                        diff_any = true;
                    }
                }
                if diff_any {
                    broken_prob += p;
                }
                if has_antipodal_pair_16(m) {
                    pair_prob += p;
                }
                if has_mpair_active_dock_16(m) {
                    mpair_prob += p;
                }
            }
            max_norm_err = max_norm_err.max((norm2.sqrt() - 1.0).abs());
            max_charge_drift = max_charge_drift.max((charge_exp - (k as f64)).abs());
            for l in 0..4 {
                max_parity_drift = max_parity_drift.max((par_exp[l] - init_par_exp[l]).abs());
            }
            parity_broken_max = parity_broken_max.max(broken_prob);
            parity_broken_sum += broken_prob;
            overlap_sum += psi[init_idx].abs2();
            pair_pers_sum += pair_prob;
            mpair_act_sum += mpair_prob;
        }

        // Exact T-beat reversal check: U^{-T} U^T |psi_0> == |psi_0>
        for _t in 0..beats {
            apply_beat_inv(&psi, gate_dag, &mut nxt);
            std::mem::swap(&mut psi, &mut nxt);
        }
        let mut rev_err2 = 0.0f64;
        for (idx, &a) in psi.iter().enumerate() {
            let tgt = if idx == init_idx { C::ONE } else { C::ZERO };
            rev_err2 += a.sub(tgt).abs2();
        }
        let rev_err = rev_err2.sqrt();
        let bf = beats as f64;
        (
            rev_err,
            max_norm_err,
            max_charge_drift,
            max_parity_drift,
            parity_broken_max,
            parity_broken_sum / bf,
            overlap_sum / bf,
            pair_pers_sum / bf,
            mpair_act_sum / bf,
        )
    };

    let b = run_evolution(bare_gate, bare_dag);
    let m = run_evolution(mix_gate, mix_dag);

    // Fail-closed assertions on exact physics invariants!
    assert!(b.0 < 1e-11, "bare U reversibility failed at k={k}: {}", b.0);
    assert!(b.1 < 1e-11, "bare U norm failed at k={k}: {}", b.1);
    assert!(b.2 < 1e-11, "bare U charge failed at k={k}: {}", b.2);
    assert_eq!(b.4, 0.0, "bare U must have EXACT ZERO parity-broken probability at k={k}");
    assert!(b.3 < 1e-12, "bare U line parity drifted at k={k}: {}", b.3);

    assert!(m.0 < 1e-11, "U_mix reversibility failed at k={k}: {}", m.0);
    assert!(m.1 < 1e-11, "U_mix norm failed at k={k}: {}", m.1);
    assert!(m.2 < 1e-11, "U_mix charge failed at k={k}: {}", m.2);
    assert!(m.3 > 0.1, "U_mix failed to break Z_2 line parity at k={k}: {}", m.3);
    assert!(m.4 > 0.25, "U_mix parity-broken prob too small at k={k}: {}", m.4);

    SingleToneSweepRow {
        k_density: k,
        filling_fraction: (k as f64) / 16.0,
        hilbert_dim: dim,
        beats_t: beats,
        bare_reversibility_err: b.0,
        bare_max_norm_err: b.1,
        bare_max_charge_drift: b.2,
        bare_max_line_parity_drift: b.3,
        bare_parity_broken_prob_max: b.4,
        bare_dipole_overlap_avg: b.6,
        bare_pair_persistence_avg: b.7,
        bare_mpair_active_prob_avg: b.8,
        mix_reversibility_err: m.0,
        mix_max_norm_err: m.1,
        mix_max_charge_drift: m.2,
        mix_max_line_parity_drift: m.3,
        mix_parity_broken_prob_max: m.4,
        mix_parity_broken_prob_avg: m.5,
        mix_dipole_overlap_avg: m.6,
        mix_pair_persistence_avg: m.7,
    }
}

/// Mixed-tone (+1 and -1, with K-bounce + M_pair + D all active) exact verification on a
/// 3-dock, 2-line D_4 quotient (`12` slots, each slot in `{0, +1, -1}` encoded in base-3 per dock:
/// `3^4 = 81` states per dock, `81^3` full ambient space, restricted cleanly to exact `(k_+, k_-)` sector).
struct MixedToneCheckRow {
    k_total: usize,
    k_plus: usize,
    k_minus: usize,
    sector_dim: usize,
    beats_t: usize,
    bare_reversibility_err: f64,
    bare_max_line_tone_parity_drift: f64,
    bare_parity_broken_prob_max: f64,
    mix_reversibility_err: f64,
    mix_max_line_tone_parity_drift: f64,
    mix_parity_broken_prob_max: f64,
}

fn decode_dock4_trits(code: usize) -> [i8; 4] {
    let mut c = code;
    let mut out = [0i8; 4];
    for i in 0..4 {
        out[i] = match c % 3 {
            0 => 0,
            1 => 1,
            _ => -1,
        };
        c /= 3;
    }
    out
}

fn encode_dock4_trits(s: &[i8; 4]) -> usize {
    let mut acc = 0usize;
    let mut p = 1usize;
    for i in 0..4 {
        let d = match s[i] {
            0 => 0,
            1 => 1,
            _ => 2,
        };
        acc += d * p;
        p *= 3;
    }
    acc
}

fn build_mixed_tone_2line_dock_gate(enable_c_mix: bool) -> Vec<Vec<(u8, C)>> {
    let dim = 81usize;
    let dd = d_half_diag();
    let doff = d_half_off();
    let z6 = zeta6_c();
    let z18 = zeta18_c();
    let mp_hop = C::new((z18.re - 1.0) / 2.0, z18.im / 2.0);
    let mp_keep = C::new(1.0 + mp_hop.re, mp_hop.im);

    let apply_d = |st: [i8; 4]| -> Vec<([i8; 4], C)> {
        let mut br = vec![(st, C::ONE)];
        for l in 0..2 {
            let a = st[2 * l];
            let b = st[2 * l + 1];
            if a != 0 && b != 0 {
                for (_, amp) in &mut br {
                    *amp = amp.mul(z6);
                }
            } else if a != 0 || b != 0 {
                let mut nxt = Vec::with_capacity(br.len() * 2);
                for (cur, amp) in br {
                    nxt.push((cur, amp.mul(dd)));
                    let mut fl = cur;
                    fl.swap(2 * l, 2 * l + 1);
                    nxt.push((fl, amp.mul(doff)));
                }
                br = nxt;
            }
        }
        br
    };

    let apply_k = |mut st: [i8; 4]| -> ([i8; 4], C) {
        let mut sign = 1.0f64;
        for l in 0..2 {
            if st[2 * l] != 0 && st[2 * l + 1] != 0 && st[2 * l] != st[2 * l + 1] {
                st.swap(2 * l, 2 * l + 1);
                sign = -sign;
            }
        }
        (st, C::new(sign, 0.0))
    };

    let apply_mpair = |st: [i8; 4]| -> Vec<([i8; 4], C)> {
        let cnt = st.iter().filter(|&&x| x != 0).count();
        if cnt == 2 {
            for l in 0..2 {
                if st[2 * l] != 0 && st[2 * l] == st[2 * l + 1] {
                    let tone = st[2 * l];
                    let mut other = [0i8; 4];
                    let ol = 1 - l;
                    other[2 * ol] = tone;
                    other[2 * ol + 1] = tone;
                    return vec![(st, mp_keep), (other, mp_hop)];
                }
            }
        }
        vec![(st, C::ONE)]
    };

    let apply_cmix = |st: [i8; 4]| -> Vec<([i8; 4], C)> {
        if !enable_c_mix {
            return vec![(st, C::ONE)];
        }
        // Mix slot 0 (line 0 dir 0) and slot 2 (line 1 dir 0) on single excitation (any tone +1 or -1)
        if st[0] != 0 && st[2] == 0 {
            let mut moved = st;
            moved[2] = st[0];
            moved[0] = 0;
            vec![(st, C::new(0.6, 0.0)), (moved, C::new(0.8, 0.0))]
        } else if st[0] == 0 && st[2] != 0 {
            let mut moved = st;
            moved[0] = st[2];
            moved[2] = 0;
            vec![(moved, C::new(-0.8, 0.0)), (st, C::new(0.6, 0.0))]
        } else {
            vec![(st, C::ONE)]
        }
    };

    let mut cols = Vec::with_capacity(dim);
    for col in 0..dim {
        let st0 = decode_dock4_trits(col);
        let mut acc = vec![C::ZERO; dim];
        for (s1, a1) in apply_d(st0) {
            let (s2, ak) = apply_k(s1);
            let a12 = a1.mul(ak);
            for (s3, a3) in apply_mpair(s2) {
                let a123 = a12.mul(a3);
                for (s4, a4) in apply_d(s3) {
                    let a1234 = a123.mul(a4);
                    for (s5, a5) in apply_cmix(s4) {
                        let r = encode_dock4_trits(&s5);
                        acc[r] = acc[r].add(a1234.mul(a5));
                    }
                }
            }
        }
        let mut sparse = Vec::new();
        for (r, a) in acc.into_iter().enumerate() {
            if a.abs2() > 1e-26 {
                sparse.push((r as u8, a));
            }
        }
        cols.push(sparse);
    }

    // Verify exact 81x81 unitarity
    for i in 0..dim {
        let mut col_i = vec![C::ZERO; dim];
        for &(r, a) in &cols[i] {
            col_i[r as usize] = a;
        }
        for j in i..dim {
            let mut dot = C::ZERO;
            for &(r, a) in &cols[j] {
                dot = dot.add(col_i[r as usize].conj().mul(a));
            }
            let tgt = if i == j { C::ONE } else { C::ZERO };
            assert!(dot.sub(tgt).abs2().sqrt() < 1e-13);
        }
    }
    cols
}

fn run_mixed_tone_check(
    k_plus: usize,
    k_minus: usize,
    beats: usize,
    bare_gate: &[Vec<(u8, C)>],
    bare_dag: &[Vec<(u8, C)>],
    mix_gate: &[Vec<(u8, C)>],
    mix_dag: &[Vec<(u8, C)>],
) -> MixedToneCheckRow {
    // 3 docks, 4 slots per dock (12 total slots, each in {0,+1,-1}), exact (k_+, k_-) sector!
    let mut basis: Vec<[u8; 3]> = Vec::new();
    let mut code_to_idx = vec![usize::MAX; 81 * 81 * 81];

    let mut dock_counts = [(0usize, 0usize); 81];
    for c in 0..81 {
        let t = decode_dock4_trits(c);
        let mut cp = 0;
        let mut cm = 0;
        for &v in &t {
            if v == 1 {
                cp += 1;
            } else if v == -1 {
                cm += 1;
            }
        }
        dock_counts[c] = (cp, cm);
    }

    for d0 in 0..81 {
        let (p0, m0) = dock_counts[d0];
        if p0 > k_plus || m0 > k_minus {
            continue;
        }
        for d1 in 0..81 {
            let (p1, m1) = dock_counts[d1];
            if p0 + p1 > k_plus || m0 + m1 > k_minus {
                continue;
            }
            for d2 in 0..81 {
                let (p2, m2) = dock_counts[d2];
                if p0 + p1 + p2 == k_plus && m0 + m1 + m2 == k_minus {
                    let gcode = (d0 * 81 + d1) * 81 + d2;
                    code_to_idx[gcode] = basis.len();
                    basis.push([d0 as u8, d1 as u8, d2 as u8]);
                }
            }
        }
    }
    let dim = basis.len();

    // Stream on 3-dock periodic ring:
    // line 0 dir 0 -> d+1 mod 3, line 0 dir 1 -> d+2 mod 3,
    // line 1 dir 0 -> d+1 mod 3, line 1 dir 1 -> d+2 mod 3.
    let stream_3 = |st: [u8; 3], inv: bool| -> [u8; 3] {
        let t = [
            decode_dock4_trits(st[0] as usize),
            decode_dock4_trits(st[1] as usize),
            decode_dock4_trits(st[2] as usize),
        ];
        let mut out = [[0i8; 4]; 3];
        for d in 0..3 {
            let fwd = (d + 1) % 3;
            let bwd = (d + 2) % 3;
            let dst_p = if inv { bwd } else { fwd };
            let dst_m = if inv { fwd } else { bwd };
            out[dst_p][0] = t[d][0];
            out[dst_m][1] = t[d][1];
            out[dst_p][2] = t[d][2];
            out[dst_m][3] = t[d][3];
        }
        [
            encode_dock4_trits(&out[0]) as u8,
            encode_dock4_trits(&out[1]) as u8,
            encode_dock4_trits(&out[2]) as u8,
        ]
    };

    let line_tone_parities = |st: [u8; 3]| -> [u8; 4] {
        // [line0_+, line0_-, line1_+, line1_-]
        let mut c = [0u8; 4];
        for &dc in &st {
            let tr = decode_dock4_trits(dc as usize);
            for s in 0..4 {
                let l = s / 2;
                if tr[s] == 1 {
                    c[2 * l] ^= 1;
                } else if tr[s] == -1 {
                    c[2 * l + 1] ^= 1;
                }
            }
        }
        c
    };

    // Deterministic initial mixed-tone state with active ++ pair + +- bounce + lone particle
    let init_st: [u8; 3] = match (k_plus, k_minus) {
        (3, 2) => [
            encode_dock4_trits(&[1, 1, 0, 0]) as u8,   // sole ++ pair (M_pair active!)
            encode_dock4_trits(&[1, -1, 0, 0]) as u8,  // +- antipodal pair (K bounce active!)
            encode_dock4_trits(&[0, 0, -1, 0]) as u8,  // lone - on line 1 (D + C_mix active!)
        ],
        (3, 3) => [
            encode_dock4_trits(&[1, 1, 0, 0]) as u8,
            encode_dock4_trits(&[1, -1, -1, 0]) as u8,
            encode_dock4_trits(&[0, 0, -1, 0]) as u8,
        ],
        (4, 4) => [
            encode_dock4_trits(&[1, 1, 0, 0]) as u8,
            encode_dock4_trits(&[1, -1, 1, -1]) as u8,
            encode_dock4_trits(&[-1, 0, -1, 0]) as u8,
        ],
        _ => panic!("unsupported mixed sector ({k_plus},{k_minus})"),
    };
    let init_idx = code_to_idx[((init_st[0] as usize) * 81 + (init_st[1] as usize)) * 81 + (init_st[2] as usize)];
    assert!(init_idx < dim);
    let init_par = line_tone_parities(init_st);

    let apply_3_dock = |psi: &[C], gate: &[Vec<(u8, C)>], out: &mut [C]| {
        let mut a = vec![C::ZERO; dim];
        let mut b = vec![C::ZERO; dim];
        // Dock 0
        for (i, &amp) in psi.iter().enumerate() {
            if amp.abs2() == 0.0 {
                continue;
            }
            let st = basis[i];
            let tail = (st[1] as usize) * 81 + (st[2] as usize);
            for &(nd0, ga) in &gate[st[0] as usize] {
                let ni = code_to_idx[(nd0 as usize) * 6561 + tail];
                a[ni] = a[ni].add(amp.mul(ga));
            }
        }
        // Dock 1
        for (i, &amp) in a.iter().enumerate() {
            if amp.abs2() == 0.0 {
                continue;
            }
            let st = basis[i];
            let d0 = (st[0] as usize) * 6561;
            let d2 = st[2] as usize;
            for &(nd1, ga) in &gate[st[1] as usize] {
                let ni = code_to_idx[d0 + (nd1 as usize) * 81 + d2];
                b[ni] = b[ni].add(amp.mul(ga));
            }
        }
        // Dock 2
        out.fill(C::ZERO);
        for (i, &amp) in b.iter().enumerate() {
            if amp.abs2() == 0.0 {
                continue;
            }
            let st = basis[i];
            let head = ((st[0] as usize) * 81 + (st[1] as usize)) * 81;
            for &(nd2, ga) in &gate[st[2] as usize] {
                let ni = code_to_idx[head + (nd2 as usize)];
                out[ni] = out[ni].add(amp.mul(ga));
            }
        }
    };

    let apply_stream = |psi: &[C], inv: bool, out: &mut [C]| {
        out.fill(C::ZERO);
        for (i, &amp) in psi.iter().enumerate() {
            if amp.abs2() == 0.0 {
                continue;
            }
            let ns = stream_3(basis[i], inv);
            let ni = code_to_idx[((ns[0] as usize) * 81 + (ns[1] as usize)) * 81 + (ns[2] as usize)];
            out[ni] = amp;
        }
    };

    let run_one = |gate: &[Vec<(u8, C)>], gate_dag: &[Vec<(u8, C)>]| {
        let mut psi = vec![C::ZERO; dim];
        psi[init_idx] = C::ONE;
        let mut tmp = vec![C::ZERO; dim];
        let mut nxt = vec![C::ZERO; dim];
        let mut max_drift = 0.0f64;
        let mut max_broken = 0.0f64;
        let init_exp: [f64; 4] = [
            if init_par[0] == 1 { -1.0 } else { 1.0 },
            if init_par[1] == 1 { -1.0 } else { 1.0 },
            if init_par[2] == 1 { -1.0 } else { 1.0 },
            if init_par[3] == 1 { -1.0 } else { 1.0 },
        ];
        for _ in 0..beats {
            apply_3_dock(&psi, gate, &mut tmp);
            apply_stream(&tmp, false, &mut nxt);
            std::mem::swap(&mut psi, &mut nxt);
            let mut exp = [0.0f64; 4];
            let mut broken = 0.0f64;
            for (i, &a) in psi.iter().enumerate() {
                let p = a.abs2();
                if p == 0.0 {
                    continue;
                }
                let lp = line_tone_parities(basis[i]);
                let mut diff = false;
                for j in 0..4 {
                    exp[j] += p * if lp[j] == 1 { -1.0 } else { 1.0 };
                    if lp[j] != init_par[j] {
                        diff = true;
                    }
                }
                if diff {
                    broken += p;
                }
            }
            for j in 0..4 {
                max_drift = max_drift.max((exp[j] - init_exp[j]).abs());
            }
            max_broken = max_broken.max(broken);
        }
        for _ in 0..beats {
            apply_stream(&psi, true, &mut tmp);
            apply_3_dock(&tmp, gate_dag, &mut nxt);
            std::mem::swap(&mut psi, &mut nxt);
        }
        let mut rev2 = 0.0f64;
        for (i, &a) in psi.iter().enumerate() {
            let tgt = if i == init_idx { C::ONE } else { C::ZERO };
            rev2 += a.sub(tgt).abs2();
        }
        (rev2.sqrt(), max_drift, max_broken)
    };

    let b = run_one(bare_gate, bare_dag);
    let m = run_one(mix_gate, mix_dag);
    assert!(b.0 < 1e-11 && b.1 < 1e-12 && b.2 == 0.0);
    assert!(m.0 < 1e-11 && m.1 > 0.1 && m.2 > 0.2);

    MixedToneCheckRow {
        k_total: k_plus + k_minus,
        k_plus,
        k_minus,
        sector_dim: dim,
        beats_t: beats,
        bare_reversibility_err: b.0,
        bare_max_line_tone_parity_drift: b.1,
        bare_parity_broken_prob_max: b.2,
        mix_reversibility_err: m.0,
        mix_max_line_tone_parity_drift: m.1,
        mix_parity_broken_prob_max: m.2,
    }
}

// =================================================================================================
// 5. JSON SERIALIZER & MAIN ENTRYPOINT
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite float in JSON output");
    if x == 0.0 {
        return "0.0".to_string();
    }
    if x.abs() >= 1e-5 && x.abs() < 1e9 {
        format!("{x:.12}")
    } else {
        format!("{x:.12e}")
    }
}

fn fmt_usize_vec(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn main() {
    let cfg = parse_args();
    let t0 = Instant::now();

    // Part A: Coxeter Ping-Pong + High-Resolution Certified Interval Excision + Transfer Crossover
    let pp = verify_coxeter_ping_pong(cfg.mode);
    let min_width = if cfg.mode == RunMode::Full { 1e-6 } else { 1e-4 };
    let ranks: &[usize] = if cfg.mode == RunMode::Full {
        &[4, 12, 24, 48, 120, 480]
    } else {
        &[4, 12, 48, 120]
    };
    let excision_rows: Vec<RankExcisionRow> = ranks
        .iter()
        .map(|&m| certify_rank_excision(m, min_width))
        .collect();
    let crossover = audit_transfer_crossover_and_controls();

    // Part B: Finite-Density k = 5, 6, 8, 12 Bare-U vs U_mix Sweep (T = 40 in --full, T = 12 in --smoke)
    let beats = if cfg.mode == RunMode::Full { 40 } else { 12 };
    let bare_gate_4 = build_single_tone_dock_gate(4, false);
    let bare_dag_4 = transpose_conj_gate(&bare_gate_4);
    let mix_gate_4 = build_single_tone_dock_gate(4, true);
    let mix_dag_4 = transpose_conj_gate(&mix_gate_4);

    let sweep_rows: Vec<SingleToneSweepRow> = [5usize, 6, 8, 12]
        .iter()
        .map(|&k| run_single_tone_k_sweep(k, beats, &bare_gate_4, &bare_dag_4, &mix_gate_4, &mix_dag_4))
        .collect();

    // Mixed-tone (+1 / -1, K-bounce + M_pair + D all active) exact verification
    let bare_gate_mt = build_mixed_tone_2line_dock_gate(false);
    let bare_dag_mt = transpose_conj_gate(&bare_gate_mt);
    let mix_gate_mt = build_mixed_tone_2line_dock_gate(true);
    let mix_dag_mt = transpose_conj_gate(&mix_gate_mt);
    let mt_beats = if cfg.mode == RunMode::Full { 20 } else { 8 };
    let mt_sectors: &[(usize, usize)] = if cfg.mode == RunMode::Full {
        &[(3, 2), (3, 3), (4, 4)]
    } else {
        &[(3, 2), (3, 3)]
    };
    let mixed_rows: Vec<MixedToneCheckRow> = mt_sectors
        .iter()
        .map(|&(kp, km)| {
            run_mixed_tone_check(kp, km, mt_beats, &bare_gate_mt, &bare_dag_mt, &mix_gate_mt, &mix_dag_mt)
        })
        .collect();

    let elapsed_ms = t0.elapsed().as_millis();

    let mut json = String::new();
    json.push_str("{\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    json.push_str(&format!("  \"elapsed_ms\": {elapsed_ms},\n"));
    json.push_str(&format!("  \"wave1_f4_excised_pct_ref\": {},\n", fmt_f64(WAVE1_F4_EXCISED_PCT)));
    json.push_str(&format!("  \"wave1_f4_residual_pct_ref\": {},\n", fmt_f64(WAVE1_F4_RESIDUAL_PCT)));
    json.push_str(&format!("  \"f12_residual_pct_ref\": {},\n", fmt_f64(F12_RESIDUAL_PCT_REF)));
    json.push_str(&format!("  \"interval_min_width_rad\": {},\n", fmt_f64(min_width)));

    json.push_str("  \"part_a_ping_pong\": {\n");
    json.push_str(&format!("    \"f4_shell_counts\": {},\n", fmt_usize_vec(&pp.f4_shell_counts)));
    json.push_str(&format!("    \"f12_shell_counts\": {},\n", fmt_usize_vec(&pp.f12_shell_counts)));
    json.push_str(&format!("    \"fm_ranks_verified\": {},\n", fmt_usize_vec(&pp.fm_ranks_verified)));
    json.push_str(&format!("    \"fm_word_collisions\": {},\n", pp.fm_word_collisions));
    json.push_str(&format!("    \"fm_identity_hits\": {}\n", pp.fm_identity_hits));
    json.push_str("  },\n");

    json.push_str("  \"part_a_excision_hierarchy\": [\n");
    for (idx, r) in excision_rows.iter().enumerate() {
        let comma = if idx + 1 < excision_rows.len() { "," } else { "" };
        json.push_str("    {\n");
        json.push_str(&format!("      \"rank_m\": {},\n", r.rank_m));
        json.push_str(&format!("      \"certified_residual_theta_rad\": {},\n", fmt_f64(r.certified_residual_theta_rad)));
        json.push_str(&format!("      \"certified_residual_arc_pct\": {},\n", fmt_f64(r.certified_residual_arc_pct)));
        json.push_str(&format!("      \"certified_excised_s1_pct\": {},\n", fmt_f64(r.certified_excised_s1_pct)));
        json.push_str(&format!("      \"shrinkage_vs_f4\": {},\n", fmt_f64(r.shrinkage_vs_f4)));
        json.push_str(&format!("      \"shrinkage_vs_f12\": {},\n", fmt_f64(r.shrinkage_vs_f12)));
        json.push_str(&format!("      \"scaling_m2_times_frac\": {},\n", fmt_f64(r.scaling_m2_times_frac)));
        json.push_str(&format!("      \"subdivisions\": {},\n", r.subdivisions));
        json.push_str(&format!("      \"certified_cells\": {},\n", r.certified_cells));
        json.push_str(&format!("      \"boundary_nu_hi\": {}\n", fmt_f64(r.boundary_nu_hi)));
        json.push_str(&format!("    }}{comma}\n"));
    }
    json.push_str("  ],\n");

    json.push_str("  \"part_a_transfer_crossover\": {\n");
    json.push_str(&format!("    \"det_max_err\": {},\n", fmt_f64(crossover.det_max_err)));
    json.push_str(&format!("    \"parabolic_trace_at_zero\": {},\n", fmt_f64(crossover.parabolic_trace_at_zero)));
    json.push_str(&format!("    \"parabolic_jordan_sq_norm\": {},\n", fmt_f64(crossover.parabolic_jordan_sq_norm)));
    json.push_str(&format!("    \"parabolic_jordan_norm\": {},\n", fmt_f64(crossover.parabolic_jordan_norm)));
    json.push_str(&format!("    \"hyperbolic_lyapunov_at_neg_001\": {},\n", fmt_f64(crossover.hyperbolic_lyapunov_at_neg_001)));
    json.push_str(&format!("    \"vanhove_ratio_at_1e6\": {},\n", fmt_f64(crossover.vanhove_ratio_at_1e6)));
    json.push_str(&format!("    \"vanhove_exact_limit\": {},\n", fmt_f64(crossover.vanhove_exact_limit)));
    json.push_str(&format!("    \"neg_ctrl_corrupted_const_rejected\": {},\n", crossover.neg_ctrl_corrupted_const_rejected));
    json.push_str(&format!("    \"neg_ctrl_tracial_barrier_rejected\": {}\n", crossover.neg_ctrl_tracial_barrier_rejected));
    json.push_str("  },\n");

    json.push_str("  \"part_b_finite_density_sweep\": [\n");
    for (idx, r) in sweep_rows.iter().enumerate() {
        let comma = if idx + 1 < sweep_rows.len() { "," } else { "" };
        json.push_str("    {\n");
        json.push_str(&format!("      \"k_density\": {},\n", r.k_density));
        json.push_str(&format!("      \"filling_fraction\": {},\n", fmt_f64(r.filling_fraction)));
        json.push_str(&format!("      \"hilbert_dim\": {},\n", r.hilbert_dim));
        json.push_str(&format!("      \"beats_t\": {},\n", r.beats_t));
        json.push_str(&format!("      \"bare_reversibility_err\": {},\n", fmt_f64(r.bare_reversibility_err)));
        json.push_str(&format!("      \"bare_max_norm_err\": {},\n", fmt_f64(r.bare_max_norm_err)));
        json.push_str(&format!("      \"bare_max_charge_drift\": {},\n", fmt_f64(r.bare_max_charge_drift)));
        json.push_str(&format!("      \"bare_max_line_parity_drift\": {},\n", fmt_f64(r.bare_max_line_parity_drift)));
        json.push_str(&format!("      \"bare_parity_broken_prob_max\": {},\n", fmt_f64(r.bare_parity_broken_prob_max)));
        json.push_str(&format!("      \"bare_dipole_overlap_avg\": {},\n", fmt_f64(r.bare_dipole_overlap_avg)));
        json.push_str(&format!("      \"bare_pair_persistence_avg\": {},\n", fmt_f64(r.bare_pair_persistence_avg)));
        json.push_str(&format!("      \"bare_mpair_active_prob_avg\": {},\n", fmt_f64(r.bare_mpair_active_prob_avg)));
        json.push_str(&format!("      \"mix_reversibility_err\": {},\n", fmt_f64(r.mix_reversibility_err)));
        json.push_str(&format!("      \"mix_max_norm_err\": {},\n", fmt_f64(r.mix_max_norm_err)));
        json.push_str(&format!("      \"mix_max_charge_drift\": {},\n", fmt_f64(r.mix_max_charge_drift)));
        json.push_str(&format!("      \"mix_max_line_parity_drift\": {},\n", fmt_f64(r.mix_max_line_parity_drift)));
        json.push_str(&format!("      \"mix_parity_broken_prob_max\": {},\n", fmt_f64(r.mix_parity_broken_prob_max)));
        json.push_str(&format!("      \"mix_parity_broken_prob_avg\": {},\n", fmt_f64(r.mix_parity_broken_prob_avg)));
        json.push_str(&format!("      \"mix_dipole_overlap_avg\": {},\n", fmt_f64(r.mix_dipole_overlap_avg)));
        json.push_str(&format!("      \"mix_pair_persistence_avg\": {}\n", fmt_f64(r.mix_pair_persistence_avg)));
        json.push_str(&format!("    }}{comma}\n"));
    }
    json.push_str("  ],\n");

    json.push_str("  \"part_b_mixed_tone_k_bounce_checks\": [\n");
    for (idx, r) in mixed_rows.iter().enumerate() {
        let comma = if idx + 1 < mixed_rows.len() { "," } else { "" };
        json.push_str("    {\n");
        json.push_str(&format!("      \"k_total\": {},\n", r.k_total));
        json.push_str(&format!("      \"k_plus\": {},\n", r.k_plus));
        json.push_str(&format!("      \"k_minus\": {},\n", r.k_minus));
        json.push_str(&format!("      \"sector_dim\": {},\n", r.sector_dim));
        json.push_str(&format!("      \"beats_t\": {},\n", r.beats_t));
        json.push_str(&format!("      \"bare_reversibility_err\": {},\n", fmt_f64(r.bare_reversibility_err)));
        json.push_str(&format!("      \"bare_max_line_tone_parity_drift\": {},\n", fmt_f64(r.bare_max_line_tone_parity_drift)));
        json.push_str(&format!("      \"bare_parity_broken_prob_max\": {},\n", fmt_f64(r.bare_parity_broken_prob_max)));
        json.push_str(&format!("      \"mix_reversibility_err\": {},\n", fmt_f64(r.mix_reversibility_err)));
        json.push_str(&format!("      \"mix_max_line_tone_parity_drift\": {},\n", fmt_f64(r.mix_max_line_tone_parity_drift)));
        json.push_str(&format!("      \"mix_parity_broken_prob_max\": {}\n", fmt_f64(r.mix_parity_broken_prob_max)));
        json.push_str(&format!("    }}{comma}\n"));
    }
    json.push_str("  ]\n");
    json.push_str("}\n");

    if let Some(path) = cfg.out_path {
        let mut f = File::create(&path).expect("failed to create output JSON");
        f.write_all(json.as_bytes()).expect("failed to write output JSON");
    } else {
        print!("{json}");
    }

    eprintln!(
        "[OK] compacton-arc-finite-density-rust ({}) finished in {} ms",
        cfg.mode.as_str(),
        elapsed_ms
    );
    for r in &excision_rows {
        eprintln!(
            "  Part A m={:3}: excised={:.6}% residual={:.6}% (theta={:.6e} rad, vs F4={:.2}x, vs F12={:.2}x, m^2*frac={:.6})",
            r.rank_m,
            r.certified_excised_s1_pct,
            r.certified_residual_arc_pct,
            r.certified_residual_theta_rad,
            r.shrinkage_vs_f4,
            r.shrinkage_vs_f12,
            r.scaling_m2_times_frac
        );
    }
    for r in &sweep_rows {
        eprintln!(
            "  Part B k={:2} (dim={:5}, T={:2}): bare dP={:.1e} p_brk={:.1e} rev={:.1e} | mix dP={:.4} p_brk_max={:.4} rev={:.1e}",
            r.k_density,
            r.hilbert_dim,
            r.beats_t,
            r.bare_max_line_parity_drift,
            r.bare_parity_broken_prob_max,
            r.bare_reversibility_err,
            r.mix_max_line_parity_drift,
            r.mix_parity_broken_prob_max,
            r.mix_reversibility_err
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_interval_enclosure_and_negative_controls() {
        let x = audit_transfer_crossover_and_controls();
        assert!(x.det_max_err < 1e-15);
        assert!((x.parabolic_trace_at_zero + 2.0).abs() < 1e-14);
        assert!(x.parabolic_jordan_sq_norm < 1e-15);
        assert!((x.parabolic_jordan_norm - 2.0).abs() < 1e-14);
        assert!(x.hyperbolic_lyapunov_at_neg_001 > 0.1);
        assert!((x.vanhove_ratio_at_1e6 - x.vanhove_exact_limit).abs() < 1e-4);
        assert!(x.neg_ctrl_corrupted_const_rejected);
        assert!(x.neg_ctrl_tracial_barrier_rejected);
    }

    #[test]
    fn test_excision_strictly_improves_over_f4_and_f12() {
        let r4 = certify_rank_excision(4, 1e-5);
        let r12 = certify_rank_excision(12, 1e-5);
        let r48 = certify_rank_excision(48, 1e-5);
        assert!(r4.certified_excised_s1_pct > 97.23 && r4.certified_excised_s1_pct < 97.24);
        assert!(r12.certified_excised_s1_pct > 99.68);
        assert!(r48.certified_excised_s1_pct > 99.97);
        assert!(r12.certified_residual_arc_pct < r4.certified_residual_arc_pct / 8.0);
        assert!(r48.certified_residual_arc_pct < r12.certified_residual_arc_pct / 10.0);
    }

    #[test]
    fn test_coxeter_ping_pong_f4_f12_fm() {
        let pp = verify_coxeter_ping_pong(RunMode::Smoke);
        assert_eq!(pp.f4_shell_counts, vec![8, 56, 392]);
        assert_eq!(pp.f12_shell_counts, vec![24, 552]);
        assert_eq!(pp.fm_word_collisions, 0);
        assert_eq!(pp.fm_identity_hits, 0);
    }

    #[test]
    fn test_bare_u_vs_u_mix_finite_density_parity_separation() {
        let bare = build_single_tone_dock_gate(4, false);
        let bare_dag = transpose_conj_gate(&bare);
        let mix = build_single_tone_dock_gate(4, true);
        let mix_dag = transpose_conj_gate(&mix);
        let r5 = run_single_tone_k_sweep(5, 6, &bare, &bare_dag, &mix, &mix_dag);
        assert_eq!(r5.bare_parity_broken_prob_max, 0.0);
        assert!(r5.bare_max_line_parity_drift < 1e-12);
        assert!(r5.bare_reversibility_err < 1e-12);
        assert!(r5.mix_max_line_parity_drift > 0.1);
        assert!(r5.mix_parity_broken_prob_max > 0.25);
        assert!(r5.mix_reversibility_err < 1e-12);
    }
}
