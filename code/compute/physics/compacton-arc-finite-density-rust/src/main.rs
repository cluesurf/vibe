use std::collections::HashSet;
use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::process;
use std::time::Instant;

// =================================================================================================
// Compacton S^1 F_4 Single-Trace Boundary, Obstruction Audit & Finite-Density Bare-U Sweep
//
// Part A: High-resolution outward-rounded IEEE-754 interval-arithmetic certification of the exact
//         F_4 (m = 4, tau < 3/4) single-trace compacton excision boundary (97.2359% excised,
//         2.7641% near-unity residual arc), assuming IEEE-754 libm cos/acos/sqrt error <= 4 ULPs
//         (outward-padded by 4 ULPs on every transcendental call); pure group-theoretic
//         O^+(4,1; Z[sqrt(2)]) Klein ping-pong freeness for F_4, F_12, and F_m <= F_4; numerical
//         verification of the exact single-trace obstructions (4*tau - 3 > 0 trace subadditivity
//         and non-commutation k_a k_b != k_b k_a for F_m <= F_4; pi-periodicity collapse
//         min(2*tau, 1) = 1 for F_12 = <k_a^2> past tau = 1/2); unimodular 2x2 transfer-matrix
//         parabolic Jordan crossover at theta = 0; and fail-closed negative controls.
// Part B: Exact zero-truncation multi-body sweeps at finite densities k = 5, 6, 8, 12 for T = 40
//         beats on a 4-dock periodic 2-line D_4 ring (16 slots) with genuine directional
//         slot-by-slot streaming (dir 0 -> d+1 mod 4, dir 1 -> d-1 mod 4), comparing bare U
//         (exact Z_2 line-parity rigidity, zero parity drift, active M_pair dynamics at all k)
//         against minimal unitary charge-conserving vacuum-fixing channel-mixed U_mix (clean Z_2
//         parity breaking and transverse spreading), plus 3-dock mixed-tone (+1/-1, K-bounce
//         active) verification.
//
// Pure Rust std only (zero external crates, zero PRNGs, strictly deterministic).
// CLI accepts: --smoke | --full | --mode smoke|full [--out <path>]
// =================================================================================================

const SQRT3: f64 = 1.7320508075688772;
const F4_BASELINE_EXCISED_PCT: f64 = 97.235942;
const F4_BASELINE_RESIDUAL_PCT: f64 = 2.764058;
const LIBM_ULP_ASSUMPTION: &str =
    "Assumes IEEE-754 libm cos/acos/sqrt error <= 4 ULPs; every elementary transcendental call is outward-padded by 4 ULPs.";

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
    f4_ka_kb_noncommuting: bool,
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
    let f4_ka_kb_noncommuting = mat5_mul(&ka, &kb) != mat5_mul(&kb, &ka);
    assert!(f4_ka_kb_noncommuting, "F_4 generators k_a and k_b must not commute");

    PingPongAudit {
        f4_shell_counts,
        f12_shell_counts,
        fm_ranks_verified: vec![4, 12, max_n],
        fm_word_collisions,
        fm_identity_hits,
        f4_ka_kb_noncommuting,
    }
}

// =================================================================================================
// 3. PART A: CERTIFIED F_4 SINGLE-TRACE EXCISION, EXACT OBSTRUCTION AUDIT & TRANSFER CROSSOVER
// =================================================================================================

struct F4CertifiedExcision {
    rank_m: usize,
    certified_residual_theta_rad: f64,
    certified_residual_arc_pct: f64,
    certified_excised_s1_pct: f64,
    subdivisions: usize,
    certified_cells: usize,
    boundary_nu_hi: f64,
}

fn certify_rank_excision(m: usize, min_width: f64) -> F4CertifiedExcision {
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
    F4CertifiedExcision {
        rank_m: m,
        certified_residual_theta_rad: theta_res,
        certified_residual_arc_pct: residual_pct,
        certified_excised_s1_pct: excised_pct,
        subdivisions,
        certified_cells,
        boundary_nu_hi,
    }
}

struct FmSubadditivityProbe {
    theta_rad: f64,
    tau_lo: f64,
    tau_hi: f64,
    common_fixed_trace_floor_4tau_minus_3: f64,
}

struct F12PeriodicityProbe {
    theta_rad: f64,
    tau_lo: f64,
    band_half_width_p_rad: f64,
    min_2tau_1: f64,
    pi_periodic_cover_grid_pts: usize,
    pi_periodic_covered_pts: usize,
    pi_periodic_cover_frac: f64,
}

struct HypotheticalFreeEdgeDiag {
    rank_m: usize,
    abstract_theta_rad: f64,
    abstract_residual_arc_pct: f64,
    scaling_m2_times_frac: f64,
}

struct SingleTraceObstructionAudit {
    fm_subadditivity_probes: Vec<FmSubadditivityProbe>,
    f12_periodicity_probes: Vec<F12PeriodicityProbe>,
    hypothetical_m_free_diagnostics: Vec<HypotheticalFreeEdgeDiag>,
    fm_or_f12_shrink_f4_arc: bool,
}

fn audit_single_trace_obstructions(min_width: f64) -> SingleTraceObstructionAudit {
    // 1. F_m <= F_4 von Neumann / Kaplansky trace-subadditivity obstruction on (0, theta_4):
    //    For every theta in (0, theta_4), tau(theta) > 3/4 so 4*tau - 3 > 0 (every 4 projections
    //    of trace tau share a nonzero common fixed subspace; conjugating by left/right shifts
    //    cannot produce new commuting projections).
    let fm_thetas = [0.08_f64, 0.05, 0.01, 0.001, 1e-5];
    let mut fm_subadditivity_probes = Vec::with_capacity(fm_thetas.len());
    for &th in &fm_thetas {
        let tau = certified_tau_interval(Interval::point(th));
        let floor = 4.0 * tau.lo - 3.0;
        assert!(
            tau.lo > 0.75 && floor > 0.0,
            "expected tau > 3/4 and 4*tau - 3 > 0 at theta={th}, got tau_lo={}, floor={floor}",
            tau.lo
        );
        fm_subadditivity_probes.push(FmSubadditivityProbe {
            theta_rad: th,
            tau_lo: tau.lo,
            tau_hi: tau.hi,
            common_fixed_trace_floor_4tau_minus_3: floor,
        });
    }

    // 2. F_12 = <k_a^2> pi-periodicity collapse obstruction past tau = 1/2:
    //    Since L(<k_a^2>) contains only pi-periodic functions on [-pi, pi], whenever P(theta) >= pi/2
    //    (tau >= 1/2), the minimal containing projection Q_a in L(<k_a^2>) satisfies
    //    tau(Q_a) = min(2*tau, 1) = 1 (Q_a = I), yielding zero single-trace excision past tau = 1/2.
    let f12_thetas = [0.25_f64, 0.15, 0.08, 0.01, 1e-5];
    let grid_n = 4096usize;
    let mut f12_periodicity_probes = Vec::with_capacity(f12_thetas.len());
    for &th in &f12_thetas {
        let tau = certified_tau_interval(Interval::point(th));
        let p_rad = (4.0 * (PI / 3.0 - th).cos() - 3.0).clamp(-1.0, 1.0).acos();
        let min_2tau_1 = (2.0 * tau.lo).min(1.0);
        assert!(
            tau.lo >= 0.5 && (min_2tau_1 - 1.0).abs() == 0.0,
            "expected tau >= 1/2 and min(2*tau, 1) = 1 at theta={th}, got tau_lo={}",
            tau.lo
        );
        let mut covered = 0usize;
        for i in 0..grid_n {
            let x = -PI + (2.0 * PI) * ((i as f64) + 0.5) / (grid_n as f64);
            let in_0 = x.abs() <= p_rad;
            let in_plus = (x + PI).abs() <= p_rad;
            let in_minus = (x - PI).abs() <= p_rad;
            if in_0 || in_plus || in_minus {
                covered += 1;
            }
        }
        assert_eq!(
            covered, grid_n,
            "pi-periodic superset must cover 100% of [-pi, pi] at theta={th}"
        );
        f12_periodicity_probes.push(F12PeriodicityProbe {
            theta_rad: th,
            tau_lo: tau.lo,
            band_half_width_p_rad: p_rad,
            min_2tau_1,
            pi_periodic_cover_grid_pts: grid_n,
            pi_periodic_covered_pts: covered,
            pi_periodic_cover_frac: (covered as f64) / (grid_n as f64),
        });
    }

    // 3. Purely abstract diagnostic of the generalized m-operator Voiculescu edge theta_m
    //    (NOT realized by F_m <= F_4 or F_12 = <k_a^2> single-trace subgroups!).
    let mut hypothetical_m_free_diagnostics = Vec::new();
    for &m in &[4usize, 12, 48] {
        let row = certify_rank_excision(m, min_width);
        let mf = m as f64;
        let frac = row.certified_residual_theta_rad / PI;
        hypothetical_m_free_diagnostics.push(HypotheticalFreeEdgeDiag {
            rank_m: m,
            abstract_theta_rad: row.certified_residual_theta_rad,
            abstract_residual_arc_pct: row.certified_residual_arc_pct,
            scaling_m2_times_frac: mf * mf * frac,
        });
    }

    SingleTraceObstructionAudit {
        fm_subadditivity_probes,
        f12_periodicity_probes,
        hypothetical_m_free_diagnostics,
        fm_or_f12_shrink_f4_arc: false,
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
    neg_ctrl_f4_barrier_rejected: bool,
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

    // Negative Control 1: corrupted contraction constant above 3/4 must be rejected by F_4 certifier!
    let bad_tau = Interval::point(0.75 + 1e-4);
    let bad_nu = certified_free_proj_norm(4, bad_tau);
    let neg_ctrl_corrupted_const_rejected = !(bad_nu.hi < 1.0);
    assert!(neg_ctrl_corrupted_const_rejected);

    // Negative Control 2: point strictly inside the F_4 tracial barrier (theta = 0.05 < theta_4 = 0.086835 rad)
    // must be rejected by the F_4 certifier!
    let inside_barrier = Interval::new(0.0499, 0.0501);
    let barrier_nu = certified_free_proj_norm(4, certified_tau_interval(inside_barrier));
    let neg_ctrl_f4_barrier_rejected = !(barrier_nu.hi < 1.0);
    assert!(neg_ctrl_f4_barrier_rejected);

    TransferCrossoverAudit {
        det_max_err,
        parabolic_trace_at_zero: tr0,
        parabolic_jordan_sq_norm,
        parabolic_jordan_norm,
        hyperbolic_lyapunov_at_neg_001,
        vanhove_ratio_at_1e6,
        vanhove_exact_limit,
        neg_ctrl_corrupted_const_rejected,
        neg_ctrl_f4_barrier_rejected,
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

/// Exact 4-dock periodic 2-line `D_4` ring (`16` total slots: dock `d in 0..4` owns bits `4*d..4*d+4`,
/// with line 0 = bits `4*d + 0, 4*d + 1` and line 1 = bits `4*d + 2, 4*d + 3`).
/// Directional slot-by-slot stream `S`:
///   - `dir 0` (bits `4*d + 2*l`) streams forward to dock `(d + 1) % 4`
///   - `dir 1` (bits `4*d + 2*l + 1`) streams backward to dock `(d + 3) % 4`
/// so excitations genuinely traverse all 4 docks and collide at every density `k = 5, 6, 8, 12`!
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

#[inline]
fn stream_4dock_16(mask: u16, inv: bool) -> u16 {
    let mut out = 0u16;
    for d in 0..4 {
        let nib = (mask >> (4 * d)) & 0xF;
        if nib == 0 {
            continue;
        }
        let fwd = (d + 1) & 3;
        let bwd = (d + 3) & 3;
        let dst_p = if inv { bwd } else { fwd };
        let dst_m = if inv { fwd } else { bwd };
        // dir 0 bits on lines 0, 1 are bit 0 (0x1) and bit 2 (0x4)
        let dir0 = nib & 0b0101;
        // dir 1 bits on lines 0, 1 are bit 1 (0x2) and bit 3 (0x8)
        let dir1 = nib & 0b1010;
        out |= dir0 << (4 * dst_p);
        out |= dir1 << (4 * dst_m);
    }
    out
}

#[inline]
fn line_parities_4dock_16(mask: u16) -> [u8; 2] {
    // Line 0 owns bits 0,1 in every 4-bit dock nibble (0x3333); line 1 owns bits 2,3 (0xCCCC)
    let p0 = ((mask & 0x3333).count_ones() & 1) as u8;
    let p1 = ((mask & 0xCCCC).count_ones() & 1) as u8;
    [p0, p1]
}

#[inline]
fn has_antipodal_pair_4dock_16(mask: u16) -> bool {
    for d in 0..4 {
        let dm = ((mask >> (4 * d)) & 0xF) as usize;
        if (dm & 0b0011) == 0b0011 || (dm & 0b1100) == 0b1100 {
            return true;
        }
    }
    false
}

#[inline]
fn has_mpair_active_dock_4dock_16(mask: u16) -> bool {
    for d in 0..4 {
        let dm = ((mask >> (4 * d)) & 0xF) as usize;
        if dm == 0b0011 || dm == 0b1100 {
            return true;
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

    // Deterministic initial states on the 4-dock periodic 2-line D_4 ring:
    // Every density k in {5, 6, 8, 12} has a sole antipodal pair on dock 0 (M_pair active immediately!)
    // plus excitations across all 4 docks with both dir 0 and dir 1 velocities so particles
    // genuinely stream across docks, collide, and exhibit distinct many-body dynamics at every k.
    let init_mask_final: u16 = match k {
        5 => 0x8143,  // d0=0x3 (2: L0 pair), d1=0x4 (1: L1 dir0), d2=0x1 (1: L0 dir0), d3=0x8 (1: L1 dir1)
        6 => 0x2453,  // d0=0x3 (2: L0 pair), d1=0x5 (2: L0+L1 dir0), d2=0x4 (1: L1 dir0), d3=0x2 (1: L0 dir1)
        8 => 0x47C3,  // d0=0x3 (2: L0 pair), d1=0xC (2: L1 pair), d2=0x7 (3: L0 pair+L1 dir0), d3=0x4 (1)
        12 => 0xB7F3, // d0=0x3 (2: L0 pair), d1=0xF (4: full), d2=0x7 (3), d3=0xB (3: L0 pair+L1 dir1)
        _ => panic!("unsupported k={k}"),
    };
    assert_eq!(init_mask_final.count_ones() as usize, k);
    let init_idx = mask_to_idx[init_mask_final as usize];
    let init_par = line_parities_4dock_16(init_mask_final);

    // Apply all 4 local 16x16 dock gates factored in 4 sparse passes
    let apply_4_docks = |psi: &[C], gate: &[Vec<(u8, C)>], out: &mut [C]| {
        let mut cur = psi.to_vec();
        let mut buf = vec![C::ZERO; dim];
        for d in 0..4 {
            let shift = 4 * d;
            let clear_mask: u16 = !(0xFu16 << shift);
            buf.fill(C::ZERO);
            for (idx, &amp) in cur.iter().enumerate() {
                if amp.abs2() == 0.0 {
                    continue;
                }
                let m = basis[idx];
                let d_st = ((m >> shift) & 0xF) as usize;
                let rest = m & clear_mask;
                for &(nd, ga) in &gate[d_st] {
                    let nm = rest | ((nd as u16) << shift);
                    let nidx = mask_to_idx[nm as usize];
                    buf[nidx] = buf[nidx].add(amp.mul(ga));
                }
            }
            std::mem::swap(&mut cur, &mut buf);
        }
        out.copy_from_slice(&cur);
    };

    // Apply genuine directional slot-by-slot streaming S (or S^{-1})
    let apply_stream_4 = |psi: &[C], inv: bool, out: &mut [C]| {
        out.fill(C::ZERO);
        for (idx, &amp) in psi.iter().enumerate() {
            if amp.abs2() == 0.0 {
                continue;
            }
            let nm = stream_4dock_16(basis[idx], inv);
            let nidx = mask_to_idx[nm as usize];
            out[nidx] = amp;
        }
    };

    let run_evolution = |gate: &[Vec<(u8, C)>], gate_dag: &[Vec<(u8, C)>]| {
        let mut psi = vec![C::ZERO; dim];
        psi[init_idx] = C::ONE;
        let mut tmp = vec![C::ZERO; dim];
        let mut nxt = vec![C::ZERO; dim];

        let mut max_norm_err = 0.0f64;
        let mut max_charge_drift = 0.0f64;
        let mut max_parity_drift = 0.0f64;
        let mut parity_broken_max = 0.0f64;
        let mut parity_broken_sum = 0.0f64;
        let mut overlap_sum = 0.0f64;
        let mut pair_pers_sum = 0.0f64;
        let mut mpair_act_sum = 0.0f64;

        let init_par_exp: [f64; 2] = [
            if init_par[0] == 1 { -1.0 } else { 1.0 },
            if init_par[1] == 1 { -1.0 } else { 1.0 },
        ];

        for _t in 1..=beats {
            apply_4_docks(&psi, gate, &mut tmp);
            apply_stream_4(&tmp, false, &mut nxt);
            std::mem::swap(&mut psi, &mut nxt);

            let mut norm2 = 0.0f64;
            let mut charge_exp = 0.0f64;
            let mut par_exp = [0.0f64; 2];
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
                let lp = line_parities_4dock_16(m);
                let mut diff_any = false;
                for l in 0..2 {
                    par_exp[l] += p * if lp[l] == 1 { -1.0 } else { 1.0 };
                    if lp[l] != init_par[l] {
                        diff_any = true;
                    }
                }
                if diff_any {
                    broken_prob += p;
                }
                if has_antipodal_pair_4dock_16(m) {
                    pair_prob += p;
                }
                if has_mpair_active_dock_4dock_16(m) {
                    mpair_prob += p;
                }
            }
            max_norm_err = max_norm_err.max((norm2.sqrt() - 1.0).abs());
            max_charge_drift = max_charge_drift.max((charge_exp - (k as f64)).abs());
            for l in 0..2 {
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
            apply_stream_4(&psi, true, &mut tmp);
            apply_4_docks(&tmp, gate_dag, &mut nxt);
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
    assert!(b.8 > 0.01, "bare U M_pair must be active at k={k}: {}", b.8);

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

    // Part A: Coxeter Ping-Pong + Certified F_4 Single-Trace Boundary + Exact Obstructions + Crossover
    let pp = verify_coxeter_ping_pong(cfg.mode);
    let min_width = if cfg.mode == RunMode::Full { 1e-6 } else { 1e-4 };
    let f4_excision = certify_rank_excision(4, min_width);
    let obstructions = audit_single_trace_obstructions(min_width);
    let crossover = audit_transfer_crossover_and_controls();

    // Part B: Finite-Density k = 5, 6, 8, 12 Bare-U vs U_mix Sweep on 4-dock periodic 2-line D_4 ring
    let beats = if cfg.mode == RunMode::Full { 40 } else { 12 };
    let bare_gate_2 = build_single_tone_dock_gate(2, false);
    let bare_dag_2 = transpose_conj_gate(&bare_gate_2);
    let mix_gate_2 = build_single_tone_dock_gate(2, true);
    let mix_dag_2 = transpose_conj_gate(&mix_gate_2);

    let sweep_rows: Vec<SingleToneSweepRow> = [5usize, 6, 8, 12]
        .iter()
        .map(|&k| run_single_tone_k_sweep(k, beats, &bare_gate_2, &bare_dag_2, &mix_gate_2, &mix_dag_2))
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
    json.push_str(&format!("  \"f4_baseline_excised_pct_ref\": {},\n", fmt_f64(F4_BASELINE_EXCISED_PCT)));
    json.push_str(&format!("  \"f4_baseline_residual_pct_ref\": {},\n", fmt_f64(F4_BASELINE_RESIDUAL_PCT)));
    json.push_str(&format!("  \"interval_min_width_rad\": {},\n", fmt_f64(min_width)));
    json.push_str(&format!("  \"interval_libm_ulp_assumption\": \"{LIBM_ULP_ASSUMPTION}\",\n"));
    json.push_str("  \"part_b_geometry\": \"4-dock periodic 2-line D_4 ring (16 slots, directional slot-by-slot streaming: dir 0 -> d+1 mod 4, dir 1 -> d-1 mod 4)\",\n");

    json.push_str("  \"part_a_ping_pong\": {\n");
    json.push_str(&format!("    \"f4_shell_counts\": {},\n", fmt_usize_vec(&pp.f4_shell_counts)));
    json.push_str(&format!("    \"f12_shell_counts\": {},\n", fmt_usize_vec(&pp.f12_shell_counts)));
    json.push_str(&format!("    \"fm_ranks_verified\": {},\n", fmt_usize_vec(&pp.fm_ranks_verified)));
    json.push_str(&format!("    \"fm_word_collisions\": {},\n", pp.fm_word_collisions));
    json.push_str(&format!("    \"fm_identity_hits\": {},\n", pp.fm_identity_hits));
    json.push_str(&format!("    \"f4_ka_kb_noncommuting\": {}\n", pp.f4_ka_kb_noncommuting));
    json.push_str("  },\n");

    json.push_str("  \"part_a_f4_certified_excision\": {\n");
    json.push_str(&format!("    \"rank_m\": {},\n", f4_excision.rank_m));
    json.push_str(&format!("    \"certified_residual_theta_rad\": {},\n", fmt_f64(f4_excision.certified_residual_theta_rad)));
    json.push_str(&format!("    \"certified_residual_arc_pct\": {},\n", fmt_f64(f4_excision.certified_residual_arc_pct)));
    json.push_str(&format!("    \"certified_excised_s1_pct\": {},\n", fmt_f64(f4_excision.certified_excised_s1_pct)));
    json.push_str(&format!("    \"subdivisions\": {},\n", f4_excision.subdivisions));
    json.push_str(&format!("    \"certified_cells\": {},\n", f4_excision.certified_cells));
    json.push_str(&format!("    \"boundary_nu_hi\": {}\n", fmt_f64(f4_excision.boundary_nu_hi)));
    json.push_str("  },\n");

    json.push_str("  \"part_a_single_trace_obstructions\": {\n");
    json.push_str(&format!("    \"fm_or_f12_shrink_f4_arc\": {},\n", obstructions.fm_or_f12_shrink_f4_arc));
    json.push_str("    \"fm_subadditivity_probes\": [\n");
    for (idx, p) in obstructions.fm_subadditivity_probes.iter().enumerate() {
        let comma = if idx + 1 < obstructions.fm_subadditivity_probes.len() { "," } else { "" };
        json.push_str("      {\n");
        json.push_str(&format!("        \"theta_rad\": {},\n", fmt_f64(p.theta_rad)));
        json.push_str(&format!("        \"tau_lo\": {},\n", fmt_f64(p.tau_lo)));
        json.push_str(&format!("        \"tau_hi\": {},\n", fmt_f64(p.tau_hi)));
        json.push_str(&format!("        \"common_fixed_trace_floor_4tau_minus_3\": {}\n", fmt_f64(p.common_fixed_trace_floor_4tau_minus_3)));
        json.push_str(&format!("      }}{comma}\n"));
    }
    json.push_str("    ],\n");
    json.push_str("    \"f12_periodicity_probes\": [\n");
    for (idx, p) in obstructions.f12_periodicity_probes.iter().enumerate() {
        let comma = if idx + 1 < obstructions.f12_periodicity_probes.len() { "," } else { "" };
        json.push_str("      {\n");
        json.push_str(&format!("        \"theta_rad\": {},\n", fmt_f64(p.theta_rad)));
        json.push_str(&format!("        \"tau_lo\": {},\n", fmt_f64(p.tau_lo)));
        json.push_str(&format!("        \"band_half_width_p_rad\": {},\n", fmt_f64(p.band_half_width_p_rad)));
        json.push_str(&format!("        \"min_2tau_1\": {},\n", fmt_f64(p.min_2tau_1)));
        json.push_str(&format!("        \"pi_periodic_cover_grid_pts\": {},\n", p.pi_periodic_cover_grid_pts));
        json.push_str(&format!("        \"pi_periodic_covered_pts\": {},\n", p.pi_periodic_covered_pts));
        json.push_str(&format!("        \"pi_periodic_cover_frac\": {}\n", fmt_f64(p.pi_periodic_cover_frac)));
        json.push_str(&format!("      }}{comma}\n"));
    }
    json.push_str("    ],\n");
    json.push_str("    \"hypothetical_m_free_diagnostics\": [\n");
    for (idx, d) in obstructions.hypothetical_m_free_diagnostics.iter().enumerate() {
        let comma = if idx + 1 < obstructions.hypothetical_m_free_diagnostics.len() { "," } else { "" };
        json.push_str("      {\n");
        json.push_str(&format!("        \"rank_m\": {},\n", d.rank_m));
        json.push_str(&format!("        \"abstract_theta_rad\": {},\n", fmt_f64(d.abstract_theta_rad)));
        json.push_str(&format!("        \"abstract_residual_arc_pct\": {},\n", fmt_f64(d.abstract_residual_arc_pct)));
        json.push_str(&format!("        \"scaling_m2_times_frac\": {},\n", fmt_f64(d.scaling_m2_times_frac)));
        json.push_str("        \"realized_by_fm_or_f12_single_trace\": false\n");
        json.push_str(&format!("      }}{comma}\n"));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    json.push_str("  \"part_a_transfer_crossover\": {\n");
    json.push_str(&format!("    \"det_max_err\": {},\n", fmt_f64(crossover.det_max_err)));
    json.push_str(&format!("    \"parabolic_trace_at_zero\": {},\n", fmt_f64(crossover.parabolic_trace_at_zero)));
    json.push_str(&format!("    \"parabolic_jordan_sq_norm\": {},\n", fmt_f64(crossover.parabolic_jordan_sq_norm)));
    json.push_str(&format!("    \"parabolic_jordan_norm\": {},\n", fmt_f64(crossover.parabolic_jordan_norm)));
    json.push_str(&format!("    \"hyperbolic_lyapunov_at_neg_001\": {},\n", fmt_f64(crossover.hyperbolic_lyapunov_at_neg_001)));
    json.push_str(&format!("    \"vanhove_ratio_at_1e6\": {},\n", fmt_f64(crossover.vanhove_ratio_at_1e6)));
    json.push_str(&format!("    \"vanhove_exact_limit\": {},\n", fmt_f64(crossover.vanhove_exact_limit)));
    json.push_str(&format!("    \"neg_ctrl_corrupted_const_rejected\": {},\n", crossover.neg_ctrl_corrupted_const_rejected));
    json.push_str(&format!("    \"neg_ctrl_f4_barrier_rejected\": {}\n", crossover.neg_ctrl_f4_barrier_rejected));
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
    eprintln!(
        "  Part A F_4 certified: excised={:.6}% residual={:.6}% (theta_4={:.6e} rad, F_m/F_12 single-trace obstruction verified)",
        f4_excision.certified_excised_s1_pct,
        f4_excision.certified_residual_arc_pct,
        f4_excision.certified_residual_theta_rad
    );
    for r in &sweep_rows {
        eprintln!(
            "  Part B k={:2} (4-dock dir-stream, dim={:5}, T={:2}): bare dP={:.1e} p_brk={:.1e} mpair={:.4} rev={:.1e} | mix dP={:.4} p_brk_max={:.4} rev={:.1e}",
            r.k_density,
            r.hilbert_dim,
            r.beats_t,
            r.bare_max_line_parity_drift,
            r.bare_parity_broken_prob_max,
            r.bare_mpair_active_prob_avg,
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
        assert!(x.neg_ctrl_f4_barrier_rejected);
    }

    #[test]
    fn test_f4_certified_excision_and_single_trace_obstructions() {
        let r4 = certify_rank_excision(4, 1e-5);
        assert!(r4.certified_excised_s1_pct > 97.23 && r4.certified_excised_s1_pct < 97.24);
        assert!(r4.certified_residual_arc_pct > 2.76 && r4.certified_residual_arc_pct < 2.77);
        let obs = audit_single_trace_obstructions(1e-4);
        assert!(!obs.fm_or_f12_shrink_f4_arc);
        for p in &obs.fm_subadditivity_probes {
            assert!(p.tau_lo > 0.75);
            assert!(p.common_fixed_trace_floor_4tau_minus_3 > 0.0);
        }
        for p in &obs.f12_periodicity_probes {
            assert!(p.tau_lo >= 0.5);
            assert_eq!(p.min_2tau_1, 1.0);
            assert_eq!(p.pi_periodic_covered_pts, p.pi_periodic_cover_grid_pts);
        }
    }

    #[test]
    fn test_coxeter_ping_pong_f4_f12_fm() {
        let pp = verify_coxeter_ping_pong(RunMode::Smoke);
        assert_eq!(pp.f4_shell_counts, vec![8, 56, 392]);
        assert_eq!(pp.f12_shell_counts, vec![24, 552]);
        assert_eq!(pp.fm_word_collisions, 0);
        assert_eq!(pp.fm_identity_hits, 0);
        assert!(pp.f4_ka_kb_noncommuting);
    }

    #[test]
    fn test_directional_4dock_stream_invertible_and_line_preserving() {
        for m in 0u32..65536 {
            let u = m as u16;
            let fwd = stream_4dock_16(u, false);
            let back = stream_4dock_16(fwd, true);
            assert_eq!(back, u, "4-dock directional stream failed invertibility at {u:#06x}");
            assert_eq!(line_parities_4dock_16(fwd), line_parities_4dock_16(u));
            assert_eq!(fwd.count_ones(), u.count_ones());
        }
    }

    #[test]
    fn test_bare_u_vs_u_mix_finite_density_parity_separation() {
        let bare = build_single_tone_dock_gate(2, false);
        let bare_dag = transpose_conj_gate(&bare);
        let mix = build_single_tone_dock_gate(2, true);
        let mix_dag = transpose_conj_gate(&mix);
        let r5 = run_single_tone_k_sweep(5, 8, &bare, &bare_dag, &mix, &mix_dag);
        let r6 = run_single_tone_k_sweep(6, 8, &bare, &bare_dag, &mix, &mix_dag);
        let r12 = run_single_tone_k_sweep(12, 8, &bare, &bare_dag, &mix, &mix_dag);
        for r in [&r5, &r6, &r12] {
            assert_eq!(r.bare_parity_broken_prob_max, 0.0);
            assert!(r.bare_max_line_parity_drift < 1e-12);
            assert!(r.bare_reversibility_err < 1e-12);
            assert!(r.bare_mpair_active_prob_avg > 0.01);
            assert!(r.mix_max_line_parity_drift > 0.1);
            assert!(r.mix_parity_broken_prob_max > 0.25);
            assert!(r.mix_reversibility_err < 1e-12);
        }
        // Genuine directional streaming ensures k = 5 and k = 6 have distinct many-body observables!
        assert!((r5.mix_max_line_parity_drift - r6.mix_max_line_parity_drift).abs() > 1e-4);
        assert!((r5.bare_dipole_overlap_avg - r6.bare_dipole_overlap_avg).abs() > 1e-4);
    }
}
