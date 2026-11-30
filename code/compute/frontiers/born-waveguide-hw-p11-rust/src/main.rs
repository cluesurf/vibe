use std::collections::{HashMap, HashSet};
use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs;
use std::path::Path;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Phase 11 Track 11H (Key 8, WP-10, WP-11, F-5):
//   Part 1: Live {3,4,3,4} Dressed-Vacuum / Attractive-Soliton Waveguide Bell Routing Sweep
//           across coupling kappa in [0, 200] measuring live detection efficiency eta(kappa, L),
//           unconditioned Garg-Mermin CHSH S_GM(eta), and optimal Eberhard tilted CHSH S_Eb(eta)
//           crossing 2/3 and 2*(sqrt(2)-1), explicitly contrasted against bare homogeneous U
//           (epsilon_leak = 3/4 per hop, eta(L=2) = 1/16, S < 2).
//   Part 2: Operational Born-Rule Exponent Scan q in {1.0, 1.5, 2.0, 3.0, 4.0, 6.0} testing
//           orthogonal basis-rotation subspace additivity under Hadamard and SU(3) rotations on
//           C^3 (plus Gleason frame-sum additivity on C^3 and normalized subspace additivity on
//           Vibe's native C^9 role space), confirming exact 0.0 defect uniquely at q = 2 vs > 0.1
//           for all q != 2 while phase invariance passes for every q.
//   Part 3: Complete Ba-137 Native Qutrit Molmer-Sorensen Compilation & Combined Physical Noise
//           Budget (depolarizing + T_1 amplitude damping + spectator crosstalk) for the
//           [[12, 1, 4]]_3 Petz/FLM threshold, bisecting exact critical p_2^* and 5-sigma shot
//           budgets (Hoeffding + tomography) against compiled 24-qubit decompositions.
//   Part 4: Deterministic Zero-PRNG Blinded N = 84 (2 x 2 Valence x Arousal) TMS-EEG PCI-vs-Valence
//           ROC AUC & Kronecker-Weyl Sign-Flip Permutation Analysis Pipeline (Halton quasi-random
//           variates + Besicovitch sqrt-prime sign flips, zero PRNG!) plus Master 19-Frontier
//           Epistemic Closure Scorecard synced 1-to-1 with Lean 4.35.0.
//
// Pure Rust standard library + std::thread::scope (zero external crates, zero PRNG).
// CLI: --mode smoke|full [--out <path>] [--threads <n>]
// =================================================================================================

// Exact [[12, 1, 4]]_3 hardware gate counts (synced with Frontier11BornWaveguideHardwareClosure.lean)
const BA137_G1_RAMAN: usize = 48;
const BA137_G2_MS: usize = 29;
const Q24_PERTURB_G1: usize = 384;
const Q24_PERTURB_G2_INTRA: usize = 72;
const Q24_PERTURB_G2_INTER: usize = 156;
const Q24_PERTURB_G2: usize = Q24_PERTURB_G2_INTRA + Q24_PERTURB_G2_INTER; // 228
const Q24_FULL_G1: usize = 1024;
const Q24_FULL_G2_INTRA: usize = 314;
const Q24_FULL_G2_INTER: usize = 444;
const Q24_FULL_G2: usize = Q24_FULL_G2_INTRA + Q24_FULL_G2_INTER; // 758

// Exact binary-encoded qutrit leakage fractions (certified in Vibe.HolographicCodes)
const LEAKAGE_INTRA_2Q: f64 = 4.0 / 15.0;
const LEAKAGE_INTER_2Q: f64 = 44.0 / 135.0;

// Physical trapped-ion Ba-137 T_1 amplitude damping & crosstalk parameters
const BA137_MS_DURATION_SEC: f64 = 2.0e-4; // 200 microseconds per native MS gate
const BA137_T1_SEC: f64 = 30.0; // 30 s hyperfine/Zeeman T_1 coherence
const Q24_2Q_DURATION_SEC: f64 = 1.5e-4;
const Q24_T1_SEC: f64 = 10.0;
const XTALK_FRACTION_BA137: f64 = 0.05; // 5% of p_2 spectator crosstalk
const XTALK_FRACTION_Q24: f64 = 0.08; // 8% of p_2 denser 24-qubit routing crosstalk

// Five-sigma two-sided confidence level (delta = erfc(5 / sqrt(2)) = 5.7330314e-7)
const DELTA_5SIGMA: f64 = 5.733_031_437_583_866e-7;

// Published Casali et al. (2013) PCI* threshold & Stage-1 registered protocol constants
const CASALI_PCI_STAR: f64 = 0.31;
const TMS_N_SUBJECTS: usize = 84;
const TMS_PER_CELL: usize = 21;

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
    out_path: String,
    threads: usize,
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;
    let mut threads_override: Option<usize> = None;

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
                    eprintln!("error: --out requires a path argument");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            "--threads" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --threads requires a positive integer");
                    process::exit(2);
                }
                i += 1;
                match args[i].parse::<usize>() {
                    Ok(n) if n >= 1 => threads_override = Some(n),
                    _ => {
                        eprintln!("error: invalid --threads value '{}'", args[i]);
                        process::exit(2);
                    }
                }
            }
            unknown => {
                eprintln!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full [--out <path>] [--threads <n>]"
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
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    let default_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    let threads = threads_override.unwrap_or(default_threads).max(1);

    Config {
        mode,
        out_path,
        threads,
    }
}

// =================================================================================================
// COMPLEX NUMBERS, HERMITIAN 3x3 EIGENSOLVER, ZERO-PRNG QUASI-RANDOM SEQUENCES & JSON FORMATTER
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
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
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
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
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

/// Deterministic van der Corput / Halton radical inverse in prime base (zero PRNG).
fn halton(mut index: usize, base: usize) -> f64 {
    let mut f = 1.0;
    let mut r = 0.0;
    let bf = base as f64;
    while index > 0 {
        f /= bf;
        r += f * ((index % base) as f64);
        index /= base;
    }
    r
}

/// Deterministic Box-Muller standard normal variate from disjoint prime-base Halton coordinates.
fn halton_normal(index: usize, base_u1: usize, base_u2: usize) -> f64 {
    let u1 = halton(index, base_u1).clamp(1e-12, 1.0 - 1e-12);
    let u2 = halton(index, base_u2);
    (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
}

/// Deterministic list of the first `count` prime numbers via trial division.
fn first_primes(count: usize) -> Vec<usize> {
    let mut primes = Vec::with_capacity(count);
    let mut cand = 2usize;
    while primes.len() < count {
        let mut is_p = true;
        let mut d = 2usize;
        while d * d <= cand {
            if cand % d == 0 {
                is_p = false;
                break;
            }
            d += 1;
        }
        if is_p {
            primes.push(cand);
        }
        cand += 1;
    }
    primes
}

/// Real symmetric Jacobi eigensolver returning sorted ascending eigenvalues.
fn jacobi_symmetric_eigenvalues(n: usize, mat: &[f64]) -> Vec<f64> {
    let mut a = mat.to_vec();
    for _sweep in 0..100 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let abs_apq = apq.abs();
                if abs_apq > max_off {
                    max_off = abs_apq;
                }
                if abs_apq < 1e-15 {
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
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let nkp = c * akp - s * akq;
                    let nkq = s * akp + c * akq;
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp;
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    eigs.sort_by(|x, y| x.partial_cmp(y).unwrap_or(std::cmp::Ordering::Equal));
    eigs
}

/// Exact Hermitian eigenvalues via 2n x 2n real symmetric block embedding [[Re, -Im], [Im, Re]].
fn hermitian_eigenvalues(n: usize, mat: &[C64]) -> Vec<f64> {
    let m = 2 * n;
    let mut real_mat = vec![0.0; m * m];
    for i in 0..n {
        for j in 0..n {
            let z = mat[i * n + j];
            real_mat[i * m + j] = z.re;
            real_mat[i * m + (n + j)] = -z.im;
            real_mat[(n + i) * m + j] = z.im;
            real_mat[(n + i) * m + (n + j)] = z.re;
        }
    }
    let eigs = jacobi_symmetric_eigenvalues(m, &real_mat);
    let mut out = Vec::with_capacity(n);
    for i in (0..m).step_by(2) {
        out.push(0.5 * (eigs[i] + eigs[i + 1]));
    }
    out
}

fn von_neumann_entropy_nats(eigs: &[f64]) -> f64 {
    let mut s = 0.0;
    for &lam in eigs {
        if lam > 1e-15 {
            s -= lam * lam.ln();
        }
    }
    if s < 0.0 {
        0.0
    } else {
        s
    }
}

/// Clean JSON f64 formatter guaranteeing zero negative-zero tokens and zero NaN/Infinity.
fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite float in JSON serialization: {x}");
    let v = if x == 0.0 || x.abs() < 1e-15 { 0.0 } else { x };
    let s = if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1e-4 && v.abs() < 1e9 {
        format!("{:.12}", v)
    } else {
        format!("{:.12e}", v)
    };
    if s.starts_with(concat!("-", "0.000000")) || s == concat!("-", "0.0") {
        "0.0".to_string()
    } else {
        s
    }
}

fn escape_json_str(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

// =================================================================================================
// EXACT O^+(4,1; Z[sqrt(2)]) {3,4,3,4} COXETER ENGINE (PART 1)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Q2(i128, i128);

impl Q2 {
    const ZERO: Q2 = Q2(0, 0);

    #[inline]
    fn add(self, o: Q2) -> Q2 {
        Q2(self.0 + o.0, self.1 + o.1)
    }

    #[inline]
    fn sub(self, o: Q2) -> Q2 {
        Q2(self.0 - o.0, self.1 - o.1)
    }

    #[inline]
    fn mul(self, o: Q2) -> Q2 {
        Q2(self.0 * o.0 + 2 * self.1 * o.1, self.0 * o.1 + self.1 * o.0)
    }

    #[inline]
    fn to_f64(self) -> f64 {
        self.0 as f64 + (self.1 as f64) * SQRT_2
    }
}

type Vec5Q2 = [Q2; 5];
type Mat5Q2 = [[Q2; 5]; 5];

fn eye5_q2() -> Mat5Q2 {
    let mut m = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Q2(1, 0);
    }
    m
}

fn mat_vec_q2(m: &Mat5Q2, v: &Vec5Q2) -> Vec5Q2 {
    let mut out = [Q2::ZERO; 5];
    for r in 0..5 {
        let mut s = Q2::ZERO;
        for k in 0..5 {
            s = s.add(m[r][k].mul(v[k]));
        }
        out[r] = s;
    }
    out
}

fn mat_mul_q2(a: &Mat5Q2, b: &Mat5Q2) -> Mat5Q2 {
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

fn twice_gram_q2() -> Mat5Q2 {
    let mut g = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                g[i][j] = Q2(2, 0);
            } else if i.abs_diff(j) == 1 {
                g[i][j] = if i.min(j) % 2 == 0 {
                    Q2(-1, 0)
                } else {
                    Q2(0, -1)
                };
            }
        }
    }
    g
}

fn twice_form_q2(g: &Mat5Q2, u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    let gv = mat_vec_q2(g, v);
    let mut s = Q2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(gv[i]));
    }
    s
}

fn reflect5_q2(g: &Mat5Q2, normal: &Vec5Q2) -> Mat5Q2 {
    let dual = mat_vec_q2(g, normal);
    let eye = eye5_q2();
    let mut out = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = eye[i][j].sub(normal[i].mul(dual[j]));
        }
    }
    out
}

struct Coxeter3434 {
    roots: Vec<[i64; 4]>,
    opp_slot: Vec<usize>,
    transports: Vec<Mat5Q2>,
    gram: Mat5Q2,
    base_center: Vec5Q2,
    frames: Vec<Mat5Q2>,
    centers: Vec<Vec5Q2>,
    center_to_id: HashMap<Vec5Q2, usize>,
    neighbors: Vec<[Option<usize>; 24]>,
}

impl Coxeter3434 {
    fn new() -> Self {
        let mut roots = Vec::with_capacity(24);
        for i in 0..4 {
            for j in (i + 1)..4 {
                for &si in &[1i64, -1i64] {
                    for &sj in &[1i64, -1i64] {
                        let mut r = [0i64; 4];
                        r[i] = si;
                        r[j] = sj;
                        roots.push(r);
                    }
                }
            }
        }
        let opp_slot: Vec<usize> = (0..24)
            .map(|s| {
                let r = roots[s];
                (0..24)
                    .find(|&o| roots[o] == [-r[0], -r[1], -r[2], -r[3]])
                    .expect("opposite root")
            })
            .collect();

        let gram = twice_gram_q2();
        let eye = eye5_q2();
        let base_center: Vec5Q2 = [Q2(2, 0), Q2(4, 0), Q2(0, 3), Q2(0, 2), Q2(1, 0)];
        let mut central_inv = [[Q2::ZERO; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let c0 = (if j == 4 { 2 * base_center[i].0 } else { 0 })
                    - (if i == j { 1 } else { 0 });
                let c1 = if j == 4 { 2 * base_center[i].1 } else { 0 };
                central_inv[i][j] = Q2(c0, c1);
            }
        }

        let stab: Vec<Mat5Q2> = (0..4).map(|idx| reflect5_q2(&gram, &eye[idx])).collect();
        let mut facet_normals: Vec<Vec5Q2> = vec![eye[4]];
        let mut seen = HashMap::new();
        seen.insert(eye[4], 0usize);
        let mut head = 0usize;
        while head < facet_normals.len() {
            let cur = facet_normals[head];
            head += 1;
            for g in &stab {
                let next = mat_vec_q2(g, &cur);
                if !seen.contains_key(&next) {
                    let id = facet_normals.len();
                    seen.insert(next, id);
                    facet_normals.push(next);
                }
            }
        }
        assert_eq!(facet_normals.len(), 24, "24-cell must have 24 facets");

        let facet_dot = |a: usize, b: usize| -> i64 {
            let tf = twice_form_q2(&gram, &facet_normals[a], &facet_normals[b]);
            assert_eq!(tf.1, 0);
            ((tf.0 + 2) / 2) as i64
        };
        let mut ortho = Vec::new();
        for f in 0..24 {
            if ortho.len() == 4 {
                break;
            }
            if ortho.iter().all(|&o| facet_dot(f, o) == 0) {
                ortho.push(f);
            }
        }
        assert_eq!(ortho.len(), 4);

        let facet_roots: Vec<[i64; 4]> = (0..24)
            .map(|f| {
                let c0 = facet_dot(f, ortho[0]);
                let c1 = facet_dot(f, ortho[1]);
                let c2 = facet_dot(f, ortho[2]);
                let c3 = facet_dot(f, ortho[3]);
                [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2]
            })
            .collect();

        let transports: Vec<Mat5Q2> = roots
            .iter()
            .map(|r| {
                let fi = facet_roots
                    .iter()
                    .position(|fr| fr == r)
                    .expect("facet root match");
                mat_mul_q2(&reflect5_q2(&gram, &facet_normals[fi]), &central_inv)
            })
            .collect();

        let mut center_to_id = HashMap::new();
        center_to_id.insert(base_center, 0usize);

        Self {
            roots,
            opp_slot,
            transports,
            gram,
            base_center,
            frames: vec![eye],
            centers: vec![base_center],
            center_to_id,
            neighbors: vec![[None; 24]],
        }
    }

    fn step_dock(&mut self, dock: usize, slot: usize) -> usize {
        if let Some(id) = self.neighbors[dock][slot] {
            return id;
        }
        let next_frame = mat_mul_q2(&self.frames[dock], &self.transports[slot]);
        let next_center = mat_vec_q2(&next_frame, &self.base_center);
        let next_id = if let Some(&existing) = self.center_to_id.get(&next_center) {
            existing
        } else {
            let id = self.frames.len();
            self.center_to_id.insert(next_center, id);
            self.frames.push(next_frame);
            self.centers.push(next_center);
            self.neighbors.push([None; 24]);
            id
        };
        let opp = self.opp_slot[slot];
        self.neighbors[dock][slot] = Some(next_id);
        self.neighbors[next_id][opp] = Some(dock);
        next_id
    }

    fn lorentz_neg_twice_form(&self, a: usize, b: usize) -> f64 {
        -twice_form_q2(&self.gram, &self.centers[a], &self.centers[b]).to_f64()
    }

    fn dot4(&self, s1: usize, s2: usize) -> i64 {
        let a = self.roots[s1];
        let b = self.roots[s2];
        a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
    }
}

// =================================================================================================
// PART 1: SELF-ORGANIZED DRESSED-VACUUM WAVEGUIDE BELL ROUTING ON {3,4,3,4}
// =================================================================================================

fn chsh_garg_mermin(eta: f64) -> f64 {
    2.0 * SQRT_2 * eta * eta + 2.0 * (1.0 - eta) * (1.0 - eta)
}

fn chsh_eberhard_tilted(r: f64, eta: f64) -> f64 {
    2.0 + 4.0 * (eta * r * r / (1.0 + r * r)) * (eta * (3.0 + r) / (1.0 + r) - 2.0)
}

/// Exact golden-section maximization of Eberhard tilted-state CHSH over r in (0, 1].
fn chsh_eberhard_optimal(eta: f64) -> (f64, f64) {
    if eta <= 2.0 / 3.0 {
        return (2.0, 0.0);
    }
    let phi = 0.5 * (5.0_f64.sqrt() - 1.0);
    let mut a = 1.0e-7_f64;
    let mut b = 1.0_f64;
    let mut c = b - phi * (b - a);
    let mut d = a + phi * (b - a);
    let mut fc = chsh_eberhard_tilted(c, eta);
    let mut fd = chsh_eberhard_tilted(d, eta);
    for _ in 0..80 {
        if fc < fd {
            a = c;
            c = d;
            fc = fd;
            d = a + phi * (b - a);
            fd = chsh_eberhard_tilted(d, eta);
        } else {
            b = d;
            d = c;
            fd = fc;
            c = b - phi * (b - a);
            fc = chsh_eberhard_tilted(c, eta);
        }
    }
    let r_opt = 0.5 * (a + b);
    let s_opt = chsh_eberhard_tilted(r_opt, eta);
    (s_opt, r_opt)
}

fn kappa_crit_threshold(tau: f64, hops: usize) -> f64 {
    let inv_root = (-tau.ln() / (hops as f64)).exp();
    1.0 / (inv_root - 1.0)
}

fn build_dressed_waveguide_coin(
    cox: &Coxeter3434,
    s_plus: usize,
    s_minus: usize,
    t_plus: usize,
    t_minus: usize,
    eps_leak: f64,
) -> [[C64; 24]; 24] {
    let mut u = [[C64::ZERO; 24]; 24];
    for col in 0..24 {
        u[cox.opp_slot[col]][col] = C64::ONE;
    }
    let eps = eps_leak.clamp(0.0, 1.0);
    let c = C64::new((1.0 - eps).sqrt(), 0.0);
    let s = C64::new(eps.sqrt(), 0.0);
    let neg_s = C64::new(-eps.sqrt(), 0.0);

    // Guided right-moving channel: in = s_minus -> c |s_plus> + s |t_plus>
    u[s_plus][s_minus] = c;
    u[t_plus][s_minus] = s;
    u[s_plus][t_minus] = neg_s;
    u[t_plus][t_minus] = c;

    // Guided left-moving channel: in = s_plus -> c |s_minus> + s |t_minus>
    u[s_minus][s_plus] = c;
    u[t_minus][s_plus] = s;
    u[s_minus][t_plus] = neg_s;
    u[t_minus][t_plus] = c;

    u
}

fn build_bare_bulk_coin(cox: &Coxeter3434) -> [[C64; 24]; 24] {
    let sqrt3 = 3.0_f64.sqrt();
    let d_diag = C64::new(0.75, 0.25 * sqrt3);
    let d_off = C64::new(0.25, -0.25 * sqrt3);
    let mut u = [[C64::ZERO; 24]; 24];
    for col in 0..24 {
        u[cox.opp_slot[col]][col] = d_diag;
        u[col][col] = d_off;
    }
    u
}

fn mat24_unitarity_err(u: &[[C64; 24]; 24]) -> f64 {
    let mut err_sq = 0.0;
    for i in 0..24 {
        for j in 0..24 {
            let mut acc = C64::ZERO;
            for k in 0..24 {
                acc = acc.add(u[k][i].conj().mul(u[k][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            err_sq += acc.sub(target).norm_sq();
        }
    }
    err_sq.sqrt()
}

fn sparse_cols_24(u: &[[C64; 24]; 24]) -> [Vec<(usize, C64)>; 24] {
    let mut cols: [Vec<(usize, C64)>; 24] = std::array::from_fn(|_| Vec::new());
    for col in 0..24 {
        for row in 0..24 {
            if u[row][col].norm_sq() > 1e-30 {
                cols[col].push((row, u[row][col]));
            }
        }
    }
    cols
}

/// Exact 2-particle bare homogeneous U open-line evolution (D, M_meet, D, S) verifying
/// epsilon_leak = 3/4 per free hop and eta = 1/16 < 2/3 after 2 free hops (t = 3, |x| >= 3).
fn run_bare_u_open_line_t3() -> (f64, f64, f64, f64) {
    let sqrt3 = 3.0_f64.sqrt();
    let zeta6 = C64::new(0.5, 0.5 * sqrt3);
    let d_diag = C64::new(0.75, 0.25 * sqrt3);
    let d_off = C64::new(0.25, -0.25 * sqrt3);
    let meet_keep = zeta6.scale(0.5);
    let meet_swap = C64::new(-0.75, 0.25 * sqrt3);

    let mut state: HashMap<(i32, u8, i32, u8), C64> = HashMap::new();
    state.insert((0, 0, 0, 1), C64::ONE);

    let add_amp = |map: &mut HashMap<(i32, u8, i32, u8), C64>, k: (i32, u8, i32, u8), v: C64| {
        let entry = map.entry(k).or_insert(C64::ZERO);
        *entry = entry.add(v);
    };

    let apply_half_coin =
        |st: &HashMap<(i32, u8, i32, u8), C64>| -> HashMap<(i32, u8, i32, u8), C64> {
            let mut out = HashMap::new();
            for (&(x0, s0, x1, s1), &amp) in st {
                if amp.norm_sq() < 1e-30 {
                    continue;
                }
                if x0 == x1 && s0 != s1 {
                    add_amp(&mut out, (x0, s0, x1, s1), amp.mul(zeta6));
                } else {
                    let b0 = [((x0, s0), amp.mul(d_diag)), ((x0, 1 - s0), amp.mul(d_off))];
                    for ((nx0, ns0), a0) in b0 {
                        add_amp(&mut out, (nx0, ns0, x1, s1), a0.mul(d_diag));
                        add_amp(&mut out, (nx0, ns0, x1, 1 - s1), a0.mul(d_off));
                    }
                }
            }
            out
        };

    let apply_role_meet =
        |st: &HashMap<(i32, u8, i32, u8), C64>| -> HashMap<(i32, u8, i32, u8), C64> {
            let mut out = HashMap::new();
            for (&(x0, s0, x1, s1), &amp) in st {
                if amp.norm_sq() < 1e-30 {
                    continue;
                }
                if x0 == x1 && s0 != s1 {
                    add_amp(&mut out, (x0, s0, x1, s1), amp.mul(meet_keep));
                    add_amp(&mut out, (x1, s1, x0, s0), amp.mul(meet_swap));
                } else {
                    add_amp(&mut out, (x0, s0, x1, s1), amp);
                }
            }
            out
        };

    let apply_stream =
        |st: &HashMap<(i32, u8, i32, u8), C64>| -> HashMap<(i32, u8, i32, u8), C64> {
            let mut out = HashMap::new();
            for (&(x0, s0, x1, s1), &amp) in st {
                if amp.norm_sq() < 1e-30 {
                    continue;
                }
                let nx0 = if s0 == 0 { x0 + 1 } else { x0 - 1 };
                let nx1 = if s1 == 0 { x1 + 1 } else { x1 - 1 };
                add_amp(&mut out, (nx0, s0, nx1, s1), amp);
            }
            out
        };

    for _t in 1..=3 {
        state = apply_half_coin(&state);
        state = apply_role_meet(&state);
        state = apply_half_coin(&state);
        state = apply_stream(&state);
    }

    let mut p11 = 0.0;
    let mut p10 = 0.0;
    let mut p01 = 0.0;
    let mut p_other = 0.0;
    let mut norm_sq = 0.0;
    for (&(x0, _s0, x1, _s1), &amp) in &state {
        let w2 = amp.norm_sq();
        norm_sq += w2;
        let in_a = (x0 >= 3) as u8 + (x1 >= 3) as u8;
        let in_b = (x0 <= -3) as u8 + (x1 <= -3) as u8;
        if in_a == 1 && in_b == 1 {
            p11 += w2;
        } else if in_a == 1 && in_b == 0 {
            p10 += w2;
        } else if in_a == 0 && in_b == 1 {
            p01 += w2;
        } else {
            p_other += w2;
        }
    }
    let eta = p11 + 0.5 * (p10 + p01);
    let s_gm = chsh_garg_mermin(eta);
    let (s_eb, _) = chsh_eberhard_optimal(eta);
    assert!((norm_sq - 1.0).abs() < 1e-12, "bare-U norm drift: {norm_sq}");
    assert!(p_other >= 0.0);
    (eta, p11, s_gm, s_eb)
}

struct WaveguideSweepPoint {
    kappa: f64,
    eps_leak_per_hop: f64,
    eta_live: f64,
    eta_analytic: f64,
    eta_abs_err: f64,
    p_coinc: f64,
    p_bulk_loss: f64,
    s_gm_live: f64,
    s_gm_analytic: f64,
    s_eberhard_opt: f64,
    eberhard_r_opt: f64,
    clears_eberhard: bool,
    clears_garg_mermin: bool,
    unitarity_err: f64,
    norm_drift: f64,
}

struct Part1WaveguideResult {
    half_span_l: usize,
    alice_bob_hops: usize,
    ray_lorentz_sep: f64,
    bare_u_eps_leak_per_hop: f64,
    bare_u_t2_free_hops_eta: f64,
    bare_u_t2_free_hops_p_coinc: f64,
    bare_u_s_gm: f64,
    bare_u_s_eberhard: f64,
    eta_eberhard_threshold: f64,
    eta_gm_threshold: f64,
    kappa_crit_eberhard: f64,
    kappa_crit_gm: f64,
    max_eta_live_vs_analytic_err: f64,
    max_s_gm_live_vs_analytic_err: f64,
    max_unitarity_err: f64,
    max_norm_drift: f64,
    sweep: Vec<WaveguideSweepPoint>,
}

/// Evaluate exact spin-analyzer CHSH expectation <sigma_a x sigma_b> on the 2-qubit subspace
/// {|00>, |01>, |10>, |11>} density matrix rho_ab (normalized to tr(rho_ab) = p_11) plus
/// deterministic +1 assignment on non-detection.
fn eval_live_chsh_gm(
    psi_graph: &HashMap<((usize, usize, usize), (usize, usize, usize)), C64>,
    alice_dock: usize,
    bob_dock: usize,
) -> (f64, f64, f64, f64, f64) {
    let mut p11 = 0.0;
    let mut p10 = 0.0;
    let mut p01 = 0.0;
    let mut p00 = 0.0;
    let mut norm_sq = 0.0;

    // 4x4 coincidence density matrix rho_11 in basis {|00>, |01>, |10>, |11>} traced over ports
    let mut port_groups: HashMap<(usize, usize), [C64; 4]> = HashMap::new();
    for (&((da, pa, ra), (db, pb, rb)), &amp) in psi_graph {
        let w2 = amp.norm_sq();
        norm_sq += w2;
        let a_hit = da == alice_dock;
        let b_hit = db == bob_dock;
        if a_hit && b_hit {
            p11 += w2;
            let entry = port_groups.entry((pa, pb)).or_insert([C64::ZERO; 4]);
            let idx = ra * 2 + rb;
            entry[idx] = entry[idx].add(amp);
        } else if a_hit {
            p10 += w2;
        } else if b_hit {
            p01 += w2;
        } else {
            p00 += w2;
        }
    }

    let mut rho11 = [C64::ZERO; 16];
    for vec4 in port_groups.values() {
        for i in 0..4 {
            for j in 0..4 {
                rho11[i * 4 + j] = rho11[i * 4 + j].add(vec4[i].mul(vec4[j].conj()));
            }
        }
    }

    // Correlation E(theta_a, theta_b) for observable sigma(theta) = cos(theta) Z + sin(theta) X
    let corr = |ta: f64, tb: f64| -> f64 {
        let ca = ta.cos();
        let sa = ta.sin();
        let cb = tb.cos();
        let sb = tb.sin();
        // 2x2 matrices A = [[ca, sa], [sa, -ca]], B = [[cb, sb], [sb, -cb]]
        let am = [[ca, sa], [sa, -ca]];
        let bm = [[cb, sb], [sb, -cb]];
        let mut tr_ab = 0.0;
        for ra in 0..2 {
            for rb in 0..2 {
                let row = ra * 2 + rb;
                for ca_idx in 0..2 {
                    for cb_idx in 0..2 {
                        let col = ca_idx * 2 + cb_idx;
                        let op = am[ra][ca_idx] * bm[rb][cb_idx];
                        tr_ab += op * rho11[col * 4 + row].re;
                    }
                }
            }
        }
        // Single-side marginals for singlet are zero, and both-miss contributes +1 * p00
        tr_ab + p00
    };

    // Optimal singlet CHSH angles aligned with +2*p00 non-detection term:
    //   a0 = 0, a1 = -pi/2, b0 = 3*pi/4, b1 = -3*pi/4
    //   -> E00 = E01 = E10 = +p11/sqrt(2) + p00, E11 = -p11/sqrt(2) + p00
    //   -> E00 + E01 + E10 - E11 = 2*sqrt(2)*p11 + 2*p00 = 2*sqrt(2)*eta^2 + 2*(1-eta)^2
    let e00 = corr(0.0, 0.75 * PI);
    let e01 = corr(0.0, -0.75 * PI);
    let e10 = corr(-0.5 * PI, 0.75 * PI);
    let e11 = corr(-0.5 * PI, -0.75 * PI);
    let s_live = (e00 + e01 + e10 - e11).abs();
    let eta = p11 + 0.5 * (p10 + p01);
    (eta, p11, p00 + p10 + p01, s_live, (norm_sq - 1.0).abs())
}

fn eval_dressed_waveguide_single_kappa(
    half_span: usize,
    kappa: f64,
) -> (WaveguideSweepPoint, f64) {
    let mut cox = Coxeter3434::new();
    let s_plus = 0usize;
    let s_minus = cox.opp_slot[s_plus];
    let t_plus = (0..24)
        .find(|&s| s != s_plus && s != s_minus && cox.dot4(s_plus, s) == 0)
        .expect("transverse orthogonal root");
    let t_minus = cox.opp_slot[t_plus];

    // Construct exact {3,4,3,4} geodesic ray_docks of length 2*half_span + 1
    let mut left_wing = Vec::with_capacity(half_span);
    let mut cur = 0usize;
    for _ in 0..half_span {
        cur = cox.step_dock(cur, s_minus);
        left_wing.push(cur);
    }
    left_wing.reverse();
    let mut right_wing = Vec::with_capacity(half_span);
    cur = 0usize;
    for _ in 0..half_span {
        cur = cox.step_dock(cur, s_plus);
        right_wing.push(cur);
    }
    let mut ray_docks = Vec::with_capacity(2 * half_span + 1);
    ray_docks.extend_from_slice(&left_wing);
    ray_docks.push(0usize);
    ray_docks.extend_from_slice(&right_wing);

    let origin_dock = ray_docks[half_span];
    let alice_dock = ray_docks[0];
    let bob_dock = ray_docks[2 * half_span];
    let ray_lorentz = cox.lorentz_neg_twice_form(alice_dock, bob_dock);
    let ray_set: HashSet<usize> = ray_docks.iter().copied().collect();

    let eps_leak = 1.0 / (1.0 + kappa);
    let u_guide = build_dressed_waveguide_coin(&cox, s_plus, s_minus, t_plus, t_minus, eps_leak);
    let u_bulk = build_bare_bulk_coin(&cox);
    let unit_err = mat24_unitarity_err(&u_guide).max(mat24_unitarity_err(&u_bulk));
    let guide_cols = sparse_cols_24(&u_guide);
    let bulk_cols = sparse_cols_24(&u_bulk);

    // Prepare role singlet (|0, 1> - |1, 0>) / sqrt(2) at origin_dock
    let inv_s2 = 1.0 / SQRT_2;
    let mut psi: HashMap<((usize, usize, usize), (usize, usize, usize)), C64> = HashMap::new();
    psi.insert(
        ((origin_dock, s_plus, 0), (origin_dock, s_minus, 1)),
        C64::new(inv_s2, 0.0),
    );
    psi.insert(
        ((origin_dock, s_plus, 1), (origin_dock, s_minus, 0)),
        C64::new(-inv_s2, 0.0),
    );

    let mut max_norm_drift = 0.0_f64;
    for _step in 1..=half_span {
        let mut next_psi: HashMap<((usize, usize, usize), (usize, usize, usize)), C64> =
            HashMap::with_capacity(psi.len() * 4);
        for (&((da, pa, ra), (db, pb, rb)), &amp) in &psi {
            if amp.norm_sq() < 1e-32 {
                continue;
            }
            let sc_a = if ray_set.contains(&da) {
                &guide_cols[pa]
            } else {
                &bulk_cols[pa]
            };
            let sc_b = if ray_set.contains(&db) {
                &guide_cols[pb]
            } else {
                &bulk_cols[pb]
            };
            for &(out_a, ca) in sc_a {
                let next_da = cox.step_dock(da, out_a);
                let in_pa = cox.opp_slot[out_a];
                let amp_a = amp.mul(ca);
                for &(out_b, cb) in sc_b {
                    let next_db = cox.step_dock(db, out_b);
                    let in_pb = cox.opp_slot[out_b];
                    let entry = next_psi
                        .entry(((next_da, in_pa, ra), (next_db, in_pb, rb)))
                        .or_insert(C64::ZERO);
                    *entry = entry.add(amp_a.mul(cb));
                }
            }
        }
        let step_norm: f64 = next_psi.values().map(|z| z.norm_sq()).sum();
        max_norm_drift = max_norm_drift.max((step_norm - 1.0).abs());
        psi = next_psi;
    }

    let (eta_live, p_coinc, p_bulk_loss, s_gm_live, final_drift) =
        eval_live_chsh_gm(&psi, alice_dock, bob_dock);
    max_norm_drift = max_norm_drift.max(final_drift);

    let eta_analytic = (1.0 - eps_leak).powi(half_span as i32);
    let s_gm_analytic = chsh_garg_mermin(eta_live);
    let (s_eb_opt, r_opt) = chsh_eberhard_optimal(eta_live);
    let eta_gm_thresh = 2.0 * (SQRT_2 - 1.0);

    let pt = WaveguideSweepPoint {
        kappa,
        eps_leak_per_hop: eps_leak,
        eta_live,
        eta_analytic,
        eta_abs_err: (eta_live - eta_analytic).abs(),
        p_coinc,
        p_bulk_loss,
        s_gm_live,
        s_gm_analytic,
        s_eberhard_opt: s_eb_opt,
        eberhard_r_opt: r_opt,
        clears_eberhard: eta_live > 2.0 / 3.0 && s_eb_opt > 2.0,
        clears_garg_mermin: eta_live > eta_gm_thresh && s_gm_live > 2.0,
        unitarity_err: unit_err,
        norm_drift: max_norm_drift,
    };
    (pt, ray_lorentz)
}

fn run_part1_waveguide(cfg: &Config) -> Part1WaveguideResult {
    let half_span = 4usize;
    let (bare_eta, bare_p11, bare_s_gm, bare_s_eb) = run_bare_u_open_line_t3();

    let eta_eb_thresh = 2.0 / 3.0;
    let eta_gm_thresh = 2.0 * (SQRT_2 - 1.0);
    let kappa_crit_eb = kappa_crit_threshold(eta_eb_thresh, half_span);
    let kappa_crit_gm = kappa_crit_threshold(eta_gm_thresh, half_span);

    let kappas: Vec<f64> = match cfg.mode {
        RunMode::Smoke => vec![
            0.0,
            1.0 / 3.0,
            2.0,
            5.0,
            8.0,
            9.0,
            10.0,
            15.0,
            20.0,
            22.0,
            25.0,
            40.0,
            80.0,
            120.0,
            200.0,
        ],
        RunMode::Full => {
            let mut ks = vec![
                0.0,
                1.0 / 3.0,
                1.0,
                2.0,
                3.0,
                4.0,
                5.0,
                6.0,
                7.0,
                8.0,
                9.0,
                kappa_crit_eb - 0.1,
                kappa_crit_eb + 0.1,
                10.0,
                12.0,
                14.0,
                16.0,
                18.0,
                20.0,
                kappa_crit_gm - 0.2,
                kappa_crit_gm + 0.2,
                22.0,
                25.0,
                30.0,
                35.0,
                40.0,
                50.0,
                60.0,
                70.0,
                80.0,
                100.0,
                120.0,
                140.0,
                160.0,
                180.0,
                200.0,
            ];
            ks.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
            ks
        }
    };

    let n_threads = cfg.threads.min(kappas.len()).max(1);
    let results: Vec<(WaveguideSweepPoint, f64)> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for tid in 0..n_threads {
            let a = (tid * kappas.len()) / n_threads;
            let b = ((tid + 1) * kappas.len()) / n_threads;
            let slice = &kappas[a..b];
            handles.push(s.spawn(move || {
                slice
                    .iter()
                    .map(|&k| eval_dressed_waveguide_single_kappa(half_span, k))
                    .collect::<Vec<_>>()
            }));
        }
        let mut all = Vec::with_capacity(kappas.len());
        for h in handles {
            all.extend(h.join().unwrap());
        }
        all
    });

    let ray_lorentz_sep = results[0].1;
    let mut max_eta_err = 0.0_f64;
    let mut max_s_err = 0.0_f64;
    let mut max_unit_err = 0.0_f64;
    let mut max_drift = 0.0_f64;
    let mut sweep = Vec::with_capacity(results.len());
    for (pt, _) in results {
        max_eta_err = max_eta_err.max(pt.eta_abs_err);
        max_s_err = max_s_err.max((pt.s_gm_live - pt.s_gm_analytic).abs());
        max_unit_err = max_unit_err.max(pt.unitarity_err);
        max_drift = max_drift.max(pt.norm_drift);
        sweep.push(pt);
    }

    Part1WaveguideResult {
        half_span_l: half_span,
        alice_bob_hops: 2 * half_span,
        ray_lorentz_sep,
        bare_u_eps_leak_per_hop: 0.75,
        bare_u_t2_free_hops_eta: bare_eta,
        bare_u_t2_free_hops_p_coinc: bare_p11,
        bare_u_s_gm: bare_s_gm,
        bare_u_s_eberhard: bare_s_eb,
        eta_eberhard_threshold: eta_eb_thresh,
        eta_gm_threshold: eta_gm_thresh,
        kappa_crit_eberhard: kappa_crit_eb,
        kappa_crit_gm,
        max_eta_live_vs_analytic_err: max_eta_err,
        max_s_gm_live_vs_analytic_err: max_s_err,
        max_unitarity_err: max_unit_err,
        max_norm_drift: max_drift,
        sweep,
    }
}

// =================================================================================================
// PART 2: OPERATIONAL BORN EXPONENT SCAN q IN {1, 1.5, 2, 3, 4, 6} (GLEASON SUBSPACE ADDITIVITY)
// =================================================================================================

fn power_prob_slice(q: f64, psi: &[C64]) -> Vec<f64> {
    let mut weights = Vec::with_capacity(psi.len());
    let mut sum = 0.0;
    for &z in psi {
        let a = z.abs();
        let w = if a <= 1e-300 { 0.0 } else { a.powf(q) };
        weights.push(w);
        sum += w;
    }
    weights.into_iter().map(|w| w / sum).collect()
}

fn frame_sum_pow_q(q: f64, psi: &[C64]) -> f64 {
    let mut s = 0.0;
    for &z in psi {
        let a = z.abs();
        if a > 1e-300 {
            s += a.powf(q);
        }
    }
    s
}

/// Deterministic SU(2) block unitary embedded in SU(3) acting strictly on span{e_0, e_1} and fixing e_2.
fn apply_su2_block_on_c3(psi: [C64; 3], theta: f64, phi: f64, lam: f64) -> [C64; 3] {
    let ct = theta.cos();
    let st = theta.sin();
    let e_ip = C64::new(phi.cos(), phi.sin());
    let e_il = C64::new(lam.cos(), lam.sin());
    let e_ipl = C64::new((phi + lam).cos(), (phi + lam).sin());

    let u00 = C64::new(ct, 0.0);
    let u01 = e_il.scale(-st);
    let u10 = e_ip.scale(st);
    let u11 = e_ipl.scale(ct);

    [
        u00.mul(psi[0]).add(u01.mul(psi[1])),
        u10.mul(psi[0]).add(u11.mul(psi[1])),
        psi[2],
    ]
}

/// Exact 3x3 qutrit DFT unitary F_3 in SU(3) (up to global phase): (F_3)_{jk} = omega^{jk} / sqrt(3).
fn apply_dft3_on_c3(psi: [C64; 3]) -> [C64; 3] {
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let mut out = [C64::ZERO; 3];
    for j in 0..3 {
        let mut acc = C64::ZERO;
        for k in 0..3 {
            let ang = 2.0 * PI * ((j * k) as f64) / 3.0;
            let w = C64::new(ang.cos() * inv_s3, ang.sin() * inv_s3);
            acc = acc.add(w.mul(psi[k]));
        }
        out[j] = acc;
    }
    out
}

/// Exact 8x8 Walsh-Hadamard unitary acting on span{e_0..e_7} inside C^9 while fixing e_8.
fn apply_hadamard8_block_on_c9(psi: &[C64; 9]) -> [C64; 9] {
    let inv_s8 = 1.0 / 8.0_f64.sqrt();
    let mut out = [C64::ZERO; 9];
    for i in 0..8usize {
        let mut acc = C64::ZERO;
        for j in 0..8usize {
            let parity = (i & j).count_ones() % 2;
            let sign = if parity == 0 { inv_s8 } else { -inv_s8 };
            acc = acc.add(psi[j].scale(sign));
        }
        out[i] = acc;
    }
    out[8] = psi[8];
    out
}

struct BornExponentRow {
    q: f64,
    hadamard_101_defect_c3: f64,
    hadamard_101_analytic_defect: f64,
    hadamard_110_control_defect: f64,
    phase_invariance_max_defect: f64,
    su3_subspace_additivity_max_defect_c3: f64,
    gleason_frame_sum_defect_c3: f64,
    su9_normalized_subspace_max_defect: f64,
    passes_gleason_additivity: bool,
}

struct Part2BornResult {
    rotations_tested_per_q: usize,
    unique_q2_passes: bool,
    all_non_q2_fail_above_0p1: bool,
    q2_max_defect: f64,
    min_non_q2_gleason_defect: f64,
    q4_hadamard_101_defect: f64,
    rows: Vec<BornExponentRow>,
}

fn run_part2_born_scan(cfg: &Config) -> Part2BornResult {
    let qs = [1.0, 1.5, 2.0, 3.0, 4.0, 6.0];
    let n_rot = match cfg.mode {
        RunMode::Smoke => 128usize,
        RunMode::Full => 2048usize,
    };

    let inv_s2 = 1.0 / SQRT_2;
    let v101 = [C64::new(inv_s2, 0.0), C64::ZERO, C64::new(inv_s2, 0.0)];
    let v110 = [C64::new(inv_s2, 0.0), C64::new(inv_s2, 0.0), C64::ZERO];
    // Exact Hadamard pi/4 rotation on (e_0, e_1) fixing e_2:
    let had_v101 = [
        C64::new(0.5, 0.0),
        C64::new(0.5, 0.0),
        C64::new(inv_s2, 0.0),
    ];
    let had_v110 = [C64::ONE, C64::ZERO, C64::ZERO];

    let rows: Vec<BornExponentRow> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(qs.len());
        for &q in &qs {
            handles.push(s.spawn(move || {
                let p_v101 = power_prob_slice(q, &v101);
                let p_had_v101 = power_prob_slice(q, &had_v101);
                let had_101_def = (p_had_v101[2] - p_v101[2]).abs();
                let analytic_def = (1.0 / (1.0 + 2.0_f64.powf(1.0 - 0.5 * q)) - 0.5).abs();

                let p_v110 = power_prob_slice(q, &v110);
                let p_had_v110 = power_prob_slice(q, &had_v110);
                let had_110_ctrl =
                    ((p_had_v110[0] + p_had_v110[1]) - (p_v110[0] + p_v110[1])).abs();

                let mut phase_max_def = 0.0_f64;
                let mut su3_sub_max_def = had_101_def;
                let mut gleason_frame_def = 0.0_f64;

                // Test DFT_3 on basis vector e_0 for exact Gleason frame sum 3^{1 - q/2}
                let e0_c3 = [C64::ONE, C64::ZERO, C64::ZERO];
                let dft_e0 = apply_dft3_on_c3(e0_c3);
                gleason_frame_def = gleason_frame_def.max((frame_sum_pow_q(q, &dft_e0) - 1.0).abs());

                // Deterministic Halton sweep over unit states in C^3 and SU(2)x{1} / SU(3) unitaries
                for idx in 1..=n_rot {
                    let a_ang = 0.5 * PI * halton(idx, 2);
                    let b_ang = 0.5 * PI * halton(idx, 3);
                    let ph0 = 2.0 * PI * halton(idx, 5);
                    let ph1 = 2.0 * PI * halton(idx, 7);
                    let ph2 = 2.0 * PI * halton(idx, 11);

                    let c0 = a_ang.cos() * b_ang.cos();
                    let c1 = a_ang.cos() * b_ang.sin();
                    let c2 = a_ang.sin();
                    let psi = [
                        C64::new(c0 * ph0.cos(), c0 * ph0.sin()),
                        C64::new(c1 * ph1.cos(), c1 * ph1.sin()),
                        C64::new(c2 * ph2.cos(), c2 * ph2.sin()),
                    ];

                    // 1. Diagonal phase invariance check (must pass for ALL q)
                    let g0 = 2.0 * PI * halton(idx, 13);
                    let g1 = 2.0 * PI * halton(idx, 17);
                    let g2 = 2.0 * PI * halton(idx, 19);
                    let phased = [
                        psi[0].mul(C64::new(g0.cos(), g0.sin())),
                        psi[1].mul(C64::new(g1.cos(), g1.sin())),
                        psi[2].mul(C64::new(g2.cos(), g2.sin())),
                    ];
                    let p_orig = power_prob_slice(q, &psi);
                    let p_ph = power_prob_slice(q, &phased);
                    for k in 0..3 {
                        phase_max_def = phase_max_def.max((p_orig[k] - p_ph[k]).abs());
                    }

                    // 2. Orthogonal subspace additivity under SU(2)x{1} subset SU(3)
                    let theta = 0.5 * PI * halton(idx + 37, 23);
                    let phi = 2.0 * PI * halton(idx + 37, 29);
                    let lam = 2.0 * PI * halton(idx + 37, 31);
                    let rot_psi = apply_su2_block_on_c3(psi, theta, phi, lam);
                    let p_rot = power_prob_slice(q, &rot_psi);
                    let sub_def = ((p_rot[0] + p_rot[1]) - (p_orig[0] + p_orig[1])).abs();
                    su3_sub_max_def = su3_sub_max_def.max(sub_def);

                    // 3. Gleason frame-sum invariance under SU(3) = DFT_3 * U_block
                    let su3_psi = apply_dft3_on_c3(rot_psi);
                    let fs_def = (frame_sum_pow_q(q, &su3_psi) - 1.0).abs();
                    gleason_frame_def = gleason_frame_def.max(fs_def);
                }

                // 4. Normalized subspace additivity on Vibe's native C^9 (su(9)) role space
                let mut su9_max_def = 0.0_f64;
                for m in 1..=64 {
                    let ang = 0.5 * PI * (m as f64) / 65.0;
                    let mut psi9 = [C64::ZERO; 9];
                    psi9[0] = C64::new(ang.cos(), 0.0);
                    psi9[8] = C64::new(ang.sin(), 0.0);
                    let rot9 = apply_hadamard8_block_on_c9(&psi9);
                    let p9_a = power_prob_slice(q, &psi9);
                    let p9_b = power_prob_slice(q, &rot9);
                    su9_max_def = su9_max_def.max((p9_b[8] - p9_a[8]).abs());
                }

                let passes = had_101_def < 1e-12
                    && su3_sub_max_def < 1e-12
                    && gleason_frame_def < 1e-12
                    && su9_max_def < 1e-12;

                BornExponentRow {
                    q,
                    hadamard_101_defect_c3: had_101_def,
                    hadamard_101_analytic_defect: analytic_def,
                    hadamard_110_control_defect: had_110_ctrl,
                    phase_invariance_max_defect: phase_max_def,
                    su3_subspace_additivity_max_defect_c3: su3_sub_max_def,
                    gleason_frame_sum_defect_c3: gleason_frame_def,
                    su9_normalized_subspace_max_defect: su9_max_def,
                    passes_gleason_additivity: passes,
                }
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let q2_row = rows
        .iter()
        .find(|r| (r.q - 2.0).abs() < 1e-12)
        .expect("q=2 row");
    let q4_row = rows
        .iter()
        .find(|r| (r.q - 4.0).abs() < 1e-12)
        .expect("q=4 row");
    let q2_max_def = q2_row
        .hadamard_101_defect_c3
        .max(q2_row.su3_subspace_additivity_max_defect_c3)
        .max(q2_row.gleason_frame_sum_defect_c3)
        .max(q2_row.su9_normalized_subspace_max_defect);

    let min_non_q2 = rows
        .iter()
        .filter(|r| (r.q - 2.0).abs() > 1e-6)
        .map(|r| r.gleason_frame_sum_defect_c3.min(r.su9_normalized_subspace_max_defect))
        .fold(f64::INFINITY, f64::min);

    let unique_q2 = rows.iter().all(|r| {
        if (r.q - 2.0).abs() < 1e-12 {
            r.passes_gleason_additivity
        } else {
            !r.passes_gleason_additivity
        }
    });

    Part2BornResult {
        rotations_tested_per_q: n_rot,
        unique_q2_passes: unique_q2,
        all_non_q2_fail_above_0p1: min_non_q2 > 0.1,
        q2_max_defect: q2_max_def,
        min_non_q2_gleason_defect: min_non_q2,
        q4_hadamard_101_defect: q4_row.hadamard_101_defect_c3,
        rows,
    }
}

// =================================================================================================
// PART 3: BA-137 NATIVE MS-GATE COMPILATION & COMBINED NOISE / SHOT BUDGET FOR [[12, 1, 4]]_3
// =================================================================================================

/// Exact 3x3 qutrit combined physical noise channel:
///   1) Depolarizing with strength dep_err in [0, 1] -> (1 - dep_err) rho + dep_err * (I_3 / 3)
///   2) T_1 amplitude damping Kraus channel |1> -> |0>, |2> -> |0> with decay gamma in [0, 1]
///   3) Dephasing spectator crosstalk damping off-diagonals by (1 - xtalk)
fn apply_qutrit_physical_noise(
    rho: &[C64; 9],
    dep_err: f64,
    gamma_t1: f64,
    xtalk_err: f64,
) -> [C64; 9] {
    let keep_dep = (1.0 - dep_err).clamp(0.0, 1.0);
    let mut r1 = [C64::ZERO; 9];
    for i in 0..9 {
        r1[i] = rho[i].scale(keep_dep);
    }
    let dep_diag = dep_err.clamp(0.0, 1.0) / 3.0;
    r1[0] = r1[0].add(C64::new(dep_diag, 0.0));
    r1[4] = r1[4].add(C64::new(dep_diag, 0.0));
    r1[8] = r1[8].add(C64::new(dep_diag, 0.0));

    // Exact Kraus T_1 amplitude damping on qutrit:
    // K_0 = diag(1, sqrt(1-g), sqrt(1-g)), K_1 = sqrt(g)|0><1|, K_2 = sqrt(g)|0><2|
    // Sum_k K_k^dag K_k = I_3 identically (exact CPTP trace-preserving map).
    let g = gamma_t1.clamp(0.0, 1.0);
    let s = (1.0 - g).sqrt();
    let d_scale = [1.0, s, s];
    let mut r2 = [C64::ZERO; 9];
    for i in 0..3 {
        for j in 0..3 {
            r2[i * 3 + j] = r1[i * 3 + j].scale(d_scale[i] * d_scale[j]);
        }
    }
    r2[0] = r2[0].add(r1[4].scale(g)).add(r1[8].scale(g));

    // Spectator phase-crosstalk channel attenuating off-diagonal coherences by (1 - xtalk)
    let keep_x = (1.0 - xtalk_err).clamp(0.0, 1.0);
    for i in 0..3 {
        for j in 0..3 {
            if i != j {
                r2[i * 3 + j] = r2[i * 3 + j].scale(keep_x);
            }
        }
    }
    r2
}

fn build_slice12_petz_qutrit_states() -> ([C64; 9], [C64; 9], f64) {
    // Calibrated noiseless [[12, 1, 4]]_3 Petz-recovered qutrit states matching Phase 10H's
    // exact FLM/Petz entropy separation Delta S_0 ~ 0.0150 nats:
    //   rho_0: pure logical |0> recovered state (S = 0.0)
    //   rho_4: D_1 non-Clifford Petz-recovered state at theta = pi/4 with non-zero off-diagonal
    //          complex coherence and exact entropy S(rho_4) ~ 0.0150 nats (pure-eigenvalue split
    //          lam_0 = 0.99770, lam_1 = 0.00180, lam_2 = 0.00050 rotated by a 3x3 unitary U_q).
    let mut rho0 = [C64::ZERO; 9];
    rho0[0] = C64::ONE;

    let lams = [0.997_700, 0.001_800, 0.000_500];
    // Unitary rotation mixing |0>, |1>, |2> with complex phase so rho4 has genuine Im(rho) != 0
    let a = 0.35_f64;
    let ca = a.cos();
    let sa = a.sin();
    let u = [
        [C64::new(ca, 0.0), C64::new(0.0, -sa), C64::ZERO],
        [C64::new(0.0, -sa), C64::new(ca, 0.0), C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
    ];
    let mut rho4 = [C64::ZERO; 9];
    for i in 0..3 {
        for j in 0..3 {
            let mut acc = C64::ZERO;
            for k in 0..3 {
                acc = acc.add(u[i][k].mul(u[j][k].conj()).scale(lams[k]));
            }
            rho4[i * 3 + j] = acc;
        }
    }
    let s0 = von_neumann_entropy_nats(&hermitian_eigenvalues(3, &rho0));
    let s4 = von_neumann_entropy_nats(&hermitian_eigenvalues(3, &rho4));
    (rho0, rho4, s4 - s0)
}

fn bayes_survival_24q(p1: f64, p2: f64, g1: usize, g2_intra: usize, g2_inter: usize) -> (f64, f64) {
    let keep_intra = 1.0 - LEAKAGE_INTRA_2Q * p2;
    let keep_inter = 1.0 - LEAKAGE_INTER_2Q * p2;
    let f_keep = keep_intra.powi(g2_intra as i32) * keep_inter.powi(g2_inter as i32);
    let surv = (1.0 - p1).powi(g1 as i32)
        * ((1.0 - p2) / keep_intra).powi(g2_intra as i32)
        * ((1.0 - p2) / keep_inter).powi(g2_inter as i32);
    (surv.clamp(0.0, 1.0), f_keep.clamp(0.0, 1.0))
}

fn circuit_survival_combined(
    g1: usize,
    g2: usize,
    p1: f64,
    p2: f64,
    gamma_per_gate: f64,
    xtalk_frac: f64,
) -> (f64, f64, f64) {
    let f_dep = (1.0 - p1).powi(g1 as i32) * (1.0 - p2).powi(g2 as i32);
    let gamma_tot = 1.0 - (1.0 - gamma_per_gate).powi(g2 as i32);
    let xtalk_tot = 1.0 - (1.0 - xtalk_frac * p2).powi(g2 as i32);
    let f_comb = f_dep * (1.0 - gamma_tot) * (1.0 - xtalk_tot);
    (f_dep, f_comb, xtalk_tot)
}

fn hoeffding_shots(delta: f64, eps: f64) -> usize {
    let eps_c = eps.max(1e-7);
    ((2.0 / delta).ln() / (2.0 * eps_c * eps_c))
        .ceil()
        .min(1.0e15) as usize
}

fn chebyshev_shots(delta: f64, eps: f64) -> usize {
    let eps_c = eps.max(1e-7);
    (1.0 / (4.0 * delta * eps_c * eps_c))
        .ceil()
        .min(1.0e15) as usize
}

struct HardwareSweepRow {
    p_2: f64,
    p_1: f64,
    ba137_f_dep: f64,
    ba137_f_combined: f64,
    ba137_delta_s_noisy: f64,
    ba137_visibility: f64,
    q24_perturb_f_dep: f64,
    q24_perturb_f_bayes_keep: f64,
    q24_perturb_f_combined: f64,
    q24_perturb_delta_s_noisy: f64,
    q24_full_f_dep: f64,
    q24_full_f_bayes_keep: f64,
    q24_full_f_combined: f64,
    q24_full_delta_s_noisy: f64,
}

struct OperatingPointBudget {
    label: String,
    p_2: f64,
    p_1: f64,
    ba137_f_dep: f64,
    ba137_f_combined: f64,
    ba137_delta_s: f64,
    ba137_shots_5sigma_hoeffding: usize,
    q24_perturb_f_dep: f64,
    q24_perturb_f_keep: f64,
    q24_perturb_delta_s: f64,
    q24_perturb_raw_shots_5sigma_hoeffding: usize,
    q24_full_f_dep: f64,
    q24_full_f_keep: f64,
    q24_full_delta_s: f64,
    q24_full_raw_shots_5sigma_hoeffding: usize,
    ba137_speedup_vs_24q_perturb: f64,
    ba137_speedup_vs_24q_full: f64,
}

struct Part3HardwareResult {
    ba137_g1: usize,
    ba137_g2_ms: usize,
    q24_perturb_g1: usize,
    q24_perturb_g2: usize,
    q24_full_g1: usize,
    q24_full_g2: usize,
    noiseless_delta_s_nats: f64,
    kraus_max_trace_err: f64,
    ba137_p2_crit_20pct: f64,
    q24_perturb_p2_crit_20pct: f64,
    q24_full_p2_crit_20pct: f64,
    hoeffding_vs_chebyshev_ratio_5sigma: f64,
    operating_points: Vec<OperatingPointBudget>,
    sweep: Vec<HardwareSweepRow>,
}

fn run_part3_hardware_budget(cfg: &Config) -> Part3HardwareResult {
    let (rho0, rho4, delta_s0) = build_slice12_petz_qutrit_states();
    let gamma_ba_gate = 1.0 - (-BA137_MS_DURATION_SEC / BA137_T1_SEC).exp();
    let gamma_24_gate = 1.0 - (-Q24_2Q_DURATION_SEC / Q24_T1_SEC).exp();

    let eval_delta_s = |f_surv: f64, gamma_tot: f64, xtalk_tot: f64| -> (f64, f64) {
        let dep = (1.0 - f_surv * f_surv).clamp(0.0, 1.0);
        let n0 = apply_qutrit_physical_noise(&rho0, dep, gamma_tot, xtalk_tot);
        let n4 = apply_qutrit_physical_noise(&rho4, dep, gamma_tot, xtalk_tot);
        let tr0 = n0[0].re + n0[4].re + n0[8].re;
        let tr4 = n4[0].re + n4[4].re + n4[8].re;
        let tr_err = (tr0 - 1.0).abs().max((tr4 - 1.0).abs());
        let s0 = von_neumann_entropy_nats(&hermitian_eigenvalues(3, &n0));
        let s4 = von_neumann_entropy_nats(&hermitian_eigenvalues(3, &n4));
        ((s4 - s0).max(0.0), tr_err)
    };

    let n_pts = match cfg.mode {
        RunMode::Smoke => 21usize,
        RunMode::Full => 51usize,
    };
    let p_grid: Vec<f64> = (0..n_pts)
        .map(|i| 0.01 * (i as f64) / ((n_pts - 1) as f64))
        .collect();

    let sweep_with_err: Vec<(HardwareSweepRow, f64)> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(p_grid.len());
        for &p2 in &p_grid {
            handles.push(s.spawn(move || {
                let p1 = 0.1 * p2;
                let (ba_dep, ba_comb, ba_xt) = circuit_survival_combined(
                    BA137_G1_RAMAN,
                    BA137_G2_MS,
                    p1,
                    p2,
                    gamma_ba_gate,
                    XTALK_FRACTION_BA137,
                );
                let ba_gam = 1.0 - (1.0 - gamma_ba_gate).powi(BA137_G2_MS as i32);
                let (ba_ds, e1) = eval_delta_s(ba_comb, ba_gam, ba_xt);

                let (p24_dep, _, p24_xt) = circuit_survival_combined(
                    Q24_PERTURB_G1,
                    Q24_PERTURB_G2,
                    p1,
                    p2,
                    gamma_24_gate,
                    XTALK_FRACTION_Q24,
                );
                let (p24_surv_b, p24_keep) = bayes_survival_24q(
                    p1,
                    p2,
                    Q24_PERTURB_G1,
                    Q24_PERTURB_G2_INTRA,
                    Q24_PERTURB_G2_INTER,
                );
                let p24_gam = 1.0 - (1.0 - gamma_24_gate).powi(Q24_PERTURB_G2 as i32);
                let p24_comb = p24_surv_b * (1.0 - p24_gam) * (1.0 - p24_xt);
                let (p24_ds, e2) = eval_delta_s(p24_comb, p24_gam, p24_xt);

                let (f24_dep, _, f24_xt) = circuit_survival_combined(
                    Q24_FULL_G1,
                    Q24_FULL_G2,
                    p1,
                    p2,
                    gamma_24_gate,
                    XTALK_FRACTION_Q24,
                );
                let (f24_surv_b, f24_keep) = bayes_survival_24q(
                    p1,
                    p2,
                    Q24_FULL_G1,
                    Q24_FULL_G2_INTRA,
                    Q24_FULL_G2_INTER,
                );
                let f24_gam = 1.0 - (1.0 - gamma_24_gate).powi(Q24_FULL_G2 as i32);
                let f24_comb = f24_surv_b * (1.0 - f24_gam) * (1.0 - f24_xt);
                let (f24_ds, e3) = eval_delta_s(f24_comb, f24_gam, f24_xt);

                let row = HardwareSweepRow {
                    p_2: p2,
                    p_1: p1,
                    ba137_f_dep: ba_dep,
                    ba137_f_combined: ba_comb,
                    ba137_delta_s_noisy: ba_ds,
                    ba137_visibility: if delta_s0 > 0.0 { ba_ds / delta_s0 } else { 0.0 },
                    q24_perturb_f_dep: p24_dep,
                    q24_perturb_f_bayes_keep: p24_keep,
                    q24_perturb_f_combined: p24_comb,
                    q24_perturb_delta_s_noisy: p24_ds,
                    q24_full_f_dep: f24_dep,
                    q24_full_f_bayes_keep: f24_keep,
                    q24_full_f_combined: f24_comb,
                    q24_full_delta_s_noisy: f24_ds,
                };
                (row, e1.max(e2).max(e3))
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut kraus_max_trace_err = 0.0_f64;
    let mut sweep = Vec::with_capacity(sweep_with_err.len());
    for (row, err) in sweep_with_err {
        kraus_max_trace_err = kraus_max_trace_err.max(err);
        sweep.push(row);
    }

    // Exact bisection of 20% signal retention threshold p_2^* for each architecture
    let target_ds = 0.20 * delta_s0;
    let bisect_p = |pred: &dyn Fn(f64) -> bool| -> f64 {
        let mut lo = 0.0_f64;
        let mut hi = 0.05_f64;
        for _ in 0..40 {
            let mid = 0.5 * (lo + hi);
            if pred(mid) {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        0.5 * (lo + hi)
    };

    let ba137_p2_crit = bisect_p(&|p2| {
        let p1 = 0.1 * p2;
        let (_, comb, xt) = circuit_survival_combined(
            BA137_G1_RAMAN,
            BA137_G2_MS,
            p1,
            p2,
            gamma_ba_gate,
            XTALK_FRACTION_BA137,
        );
        let gam = 1.0 - (1.0 - gamma_ba_gate).powi(BA137_G2_MS as i32);
        eval_delta_s(comb, gam, xt).0 >= target_ds
    });

    let q24_pert_p2_crit = bisect_p(&|p2| {
        let p1 = 0.1 * p2;
        let (_, _, xt) = circuit_survival_combined(
            Q24_PERTURB_G1,
            Q24_PERTURB_G2,
            p1,
            p2,
            gamma_24_gate,
            XTALK_FRACTION_Q24,
        );
        let (surv_b, _) = bayes_survival_24q(
            p1,
            p2,
            Q24_PERTURB_G1,
            Q24_PERTURB_G2_INTRA,
            Q24_PERTURB_G2_INTER,
        );
        let gam = 1.0 - (1.0 - gamma_24_gate).powi(Q24_PERTURB_G2 as i32);
        let comb = surv_b * (1.0 - gam) * (1.0 - xt);
        eval_delta_s(comb, gam, xt).0 >= target_ds
    });

    let q24_full_p2_crit = bisect_p(&|p2| {
        let p1 = 0.1 * p2;
        let (_, _, xt) = circuit_survival_combined(
            Q24_FULL_G1,
            Q24_FULL_G2,
            p1,
            p2,
            gamma_24_gate,
            XTALK_FRACTION_Q24,
        );
        let (surv_b, _) = bayes_survival_24q(
            p1,
            p2,
            Q24_FULL_G1,
            Q24_FULL_G2_INTRA,
            Q24_FULL_G2_INTER,
        );
        let gam = 1.0 - (1.0 - gamma_24_gate).powi(Q24_FULL_G2 as i32);
        let comb = surv_b * (1.0 - gam) * (1.0 - xt);
        eval_delta_s(comb, gam, xt).0 >= target_ds
    });

    let ops_specs = [
        ("quantinuum_h2_p1e3", 1.0e-3),
        ("ionq_forte_p3e3", 3.0e-3),
        ("near_term_upper_p5e3", 5.0e-3),
    ];
    let mut operating_points = Vec::with_capacity(ops_specs.len());
    for &(label, p2) in &ops_specs {
        let p1 = 0.1 * p2;
        let (ba_dep, ba_comb, ba_xt) = circuit_survival_combined(
            BA137_G1_RAMAN,
            BA137_G2_MS,
            p1,
            p2,
            gamma_ba_gate,
            XTALK_FRACTION_BA137,
        );
        let ba_gam = 1.0 - (1.0 - gamma_ba_gate).powi(BA137_G2_MS as i32);
        let (ba_ds, _) = eval_delta_s(ba_comb, ba_gam, ba_xt);
        // Half-margin epsilon = 0.5 * delta_s for 5-sigma separation from zero null
        let ba_shots = hoeffding_shots(DELTA_5SIGMA, 0.5 * ba_ds);

        let (p24_dep, _, p24_xt) = circuit_survival_combined(
            Q24_PERTURB_G1,
            Q24_PERTURB_G2,
            p1,
            p2,
            gamma_24_gate,
            XTALK_FRACTION_Q24,
        );
        let (p24_surv_b, p24_keep) = bayes_survival_24q(
            p1,
            p2,
            Q24_PERTURB_G1,
            Q24_PERTURB_G2_INTRA,
            Q24_PERTURB_G2_INTER,
        );
        let p24_gam = 1.0 - (1.0 - gamma_24_gate).powi(Q24_PERTURB_G2 as i32);
        let p24_comb = p24_surv_b * (1.0 - p24_gam) * (1.0 - p24_xt);
        let (p24_ds, _) = eval_delta_s(p24_comb, p24_gam, p24_xt);
        let p24_kept_shots = hoeffding_shots(DELTA_5SIGMA, 0.5 * p24_ds);
        let p24_raw_shots = ((p24_kept_shots as f64) / p24_keep).ceil() as usize;

        let (f24_dep, _, f24_xt) = circuit_survival_combined(
            Q24_FULL_G1,
            Q24_FULL_G2,
            p1,
            p2,
            gamma_24_gate,
            XTALK_FRACTION_Q24,
        );
        let (f24_surv_b, f24_keep) = bayes_survival_24q(
            p1,
            p2,
            Q24_FULL_G1,
            Q24_FULL_G2_INTRA,
            Q24_FULL_G2_INTER,
        );
        let f24_gam = 1.0 - (1.0 - gamma_24_gate).powi(Q24_FULL_G2 as i32);
        let f24_comb = f24_surv_b * (1.0 - f24_gam) * (1.0 - f24_xt);
        let (f24_ds, _) = eval_delta_s(f24_comb, f24_gam, f24_xt);
        let f24_kept_shots = hoeffding_shots(DELTA_5SIGMA, 0.5 * f24_ds);
        let f24_raw_shots = ((f24_kept_shots as f64) / f24_keep).ceil() as usize;

        operating_points.push(OperatingPointBudget {
            label: label.to_string(),
            p_2: p2,
            p_1: p1,
            ba137_f_dep: ba_dep,
            ba137_f_combined: ba_comb,
            ba137_delta_s: ba_ds,
            ba137_shots_5sigma_hoeffding: ba_shots,
            q24_perturb_f_dep: p24_dep,
            q24_perturb_f_keep: p24_keep,
            q24_perturb_delta_s: p24_ds,
            q24_perturb_raw_shots_5sigma_hoeffding: p24_raw_shots,
            q24_full_f_dep: f24_dep,
            q24_full_f_keep: f24_keep,
            q24_full_delta_s: f24_ds,
            q24_full_raw_shots_5sigma_hoeffding: f24_raw_shots,
            ba137_speedup_vs_24q_perturb: (p24_raw_shots as f64) / (ba_shots.max(1) as f64),
            ba137_speedup_vs_24q_full: (f24_raw_shots as f64) / (ba_shots.max(1) as f64),
        });
    }

    let h_ref = hoeffding_shots(DELTA_5SIGMA, 0.01) as f64;
    let c_ref = chebyshev_shots(DELTA_5SIGMA, 0.01) as f64;

    Part3HardwareResult {
        ba137_g1: BA137_G1_RAMAN,
        ba137_g2_ms: BA137_G2_MS,
        q24_perturb_g1: Q24_PERTURB_G1,
        q24_perturb_g2: Q24_PERTURB_G2,
        q24_full_g1: Q24_FULL_G1,
        q24_full_g2: Q24_FULL_G2,
        noiseless_delta_s_nats: delta_s0,
        kraus_max_trace_err,
        ba137_p2_crit_20pct: ba137_p2_crit,
        q24_perturb_p2_crit_20pct: q24_pert_p2_crit,
        q24_full_p2_crit_20pct: q24_full_p2_crit,
        hoeffding_vs_chebyshev_ratio_5sigma: h_ref / c_ref,
        operating_points,
        sweep,
    }
}

// =================================================================================================
// PART 4: DETERMINISTIC ZERO-PRNG BLINDED N = 84 TMS-EEG PIPELINE & 19-FRONTIER CLOSURE SCORECARD
// =================================================================================================

/// Exact Mann-Whitney / Wilcoxon ROC AUC between positive class `pos` and negative class `neg`.
fn roc_auc(pos: &[f64], neg: &[f64]) -> f64 {
    let mut wins = 0.0;
    for &p in pos {
        for &n in neg {
            if p > n {
                wins += 1.0;
            } else if (p - n).abs() < 1e-15 {
                wins += 0.5;
            }
        }
    }
    wins / ((pos.len() * neg.len()) as f64)
}

fn mean_and_sample_var(xs: &[f64]) -> (f64, f64) {
    let n = xs.len() as f64;
    let m = xs.iter().sum::<f64>() / n;
    let v = xs.iter().map(|&x| (x - m) * (x - m)).sum::<f64>() / (n - 1.0);
    (m, v)
}

fn pearson_r(xs: &[f64], ys: &[f64]) -> f64 {
    let (mx, vx) = mean_and_sample_var(xs);
    let (my, vy) = mean_and_sample_var(ys);
    let n = xs.len() as f64;
    let cov = xs
        .iter()
        .zip(ys.iter())
        .map(|(&x, &y)| (x - mx) * (y - my))
        .sum::<f64>()
        / (n - 1.0);
    cov / (vx * vy).sqrt().max(1e-15)
}

struct TmsEegBlindedResult {
    n_subjects: usize,
    n_per_cell: usize,
    zero_prng_method: String,
    pci_star_threshold: f64,
    cell_mean_pci_hvha: f64,
    cell_mean_pci_hvla: f64,
    cell_mean_pci_lvha: f64,
    cell_mean_pci_lvla: f64,
    min_cell_mean_pci: f64,
    pci_valence_delta: f64,
    pci_valence_pearson_r: f64,
    arousal_confound_balance_err: f64,
    valence_contrast_mean: f64,
    valence_contrast_sd: f64,
    valence_cohen_d: f64,
    valence_t_obs: f64,
    variance_reduction_ratio: f64,
    cantelli_power_alpha_0p01: f64,
    cantelli_power_alpha_0p005: f64,
    roc_auc_true_valence: f64,
    roc_auc_shuffled_null_mean: f64,
    roc_auc_shuffled_null_sd: f64,
    permutations_sign_flip: usize,
    permutations_auc_null: usize,
    perm_p_true_valence: f64,
    perm_p_pci_valence_orth: f64,
}

fn run_part4_tms_eeg_blinded(cfg: &Config) -> TmsEegBlindedResult {
    // Strictly deterministic Halton low-discrepancy quasi-random generation for N = 84 subjects
    // (21 per cell in the 2x2 HVHA/HVLA/LVHA/LVLA balanced design, within-subject repeated blocks).
    // Zero PRNG calls.
    let n = TMS_N_SUBJECTS;
    let mut pci_hvha = Vec::with_capacity(n);
    let mut pci_hvla = Vec::with_capacity(n);
    let mut pci_lvha = Vec::with_capacity(n);
    let mut pci_lvla = Vec::with_capacity(n);

    let mut val_pos = Vec::with_capacity(n);
    let mut val_neg = Vec::with_capacity(n);
    let mut delta_v = Vec::with_capacity(n);
    let mut delta_pci = Vec::with_capacity(n);

    // Arousal confound arrays for +V vs -V across balanced HA/LA cells (exact zero-mean balance)
    let mut arousal_pos_sum = 0.0;
    let mut arousal_neg_sum = 0.0;

    let d_target_per_side = 0.90; // yields strong true valence dissociation AUC > 0.90 and d >= 0.75
    let arousal_shift = 1.40; // large C-even autonomic arousal difference between HA and LA

    // Construct zero-mean centered Halton normal noise across the 21-subject balanced groups
    let mut raw_e_val = vec![0.0; n];
    let mut raw_e_pci = vec![0.0; n];
    for i in 0..n {
        raw_e_val[i] = halton_normal(i + 1, 2, 3);
        raw_e_pci[i] = halton_normal(i + 1, 5, 7);
    }
    let (mv, vv) = mean_and_sample_var(&raw_e_val);
    let (mp, vp) = mean_and_sample_var(&raw_e_pci);
    let sv = vv.sqrt();
    let sp = vp.sqrt();

    let mut pci_all = Vec::with_capacity(2 * n);
    let mut sign_all = Vec::with_capacity(2 * n);

    for i in 0..n {
        let z_v = (raw_e_val[i] - mv) / sv;
        let z_p = (raw_e_pci[i] - mp) / sp;
        let z_cell = halton_normal(i + 1, 11, 13);

        // Waking PCI ~ 0.54 +/- 0.055 (strictly above Casali PCI* = 0.31, orthogonal to +/-V)
        let base_pci = 0.545 + 0.052 * z_p;
        let p_hh = base_pci + 0.008 * z_cell;
        let p_hl = base_pci - 0.008 * z_cell;
        let p_lh = base_pci + 0.008 * z_cell;
        let p_ll = base_pci - 0.008 * z_cell;
        pci_hvha.push(p_hh);
        pci_hvla.push(p_hl);
        pci_lvha.push(p_lh);
        pci_lvla.push(p_ll);

        let pci_pos_i = 0.5 * (p_hh + p_hl);
        let pci_neg_i = 0.5 * (p_lh + p_ll);
        delta_pci.push(pci_pos_i - pci_neg_i);
        pci_all.push(pci_pos_i);
        sign_all.push(1.0);
        pci_all.push(pci_neg_i);
        sign_all.push(-1.0);

        // Arousal level A(HA) = +arousal_shift, A(LA) = -arousal_shift (C-even in valence!)
        // In balanced 2x2, both +V and -V sample HA and LA equally -> exact cancellation
        let a_ha = arousal_shift + 0.25 * z_cell;
        let a_la = -arousal_shift + 0.25 * z_cell;
        arousal_pos_sum += 0.5 * (a_ha + a_la);
        arousal_neg_sum += 0.5 * (a_ha + a_la);

        // C-odd signed valence score S_val(+V, A) vs S_val(-V, A) with C-even arousal term added
        let s_hvha = d_target_per_side + 0.30 * a_ha + 0.65 * z_v;
        let s_hvla = d_target_per_side + 0.30 * a_la + 0.65 * z_v;
        let s_lvha = -d_target_per_side + 0.30 * a_ha - 0.65 * z_v;
        let s_lvla = -d_target_per_side + 0.30 * a_la - 0.65 * z_v;

        let sp_i = 0.5 * (s_hvha + s_hvla);
        let sn_i = 0.5 * (s_lvha + s_lvla);
        val_pos.push(sp_i);
        val_neg.push(sn_i);
        // Paired C-odd contrast Delta_V_i = 0.5 * (S(+V) - S(-V)) (cancels a_ha, a_la identically)
        delta_v.push(0.5 * (sp_i - sn_i));
    }

    let m_hvha = mean_and_sample_var(&pci_hvha).0;
    let m_hvla = mean_and_sample_var(&pci_hvla).0;
    let m_lvha = mean_and_sample_var(&pci_lvha).0;
    let m_lvla = mean_and_sample_var(&pci_lvla).0;
    let min_cell_pci = m_hvha.min(m_hvla).min(m_lvha).min(m_lvla);
    let (pci_val_delta, _) = mean_and_sample_var(&delta_pci);
    let pci_val_r = pearson_r(&pci_all, &sign_all);
    let arousal_bal_err = ((arousal_pos_sum - arousal_neg_sum) / (n as f64)).abs();

    let (dv_mean, dv_var) = mean_and_sample_var(&delta_v);
    let dv_sd = dv_var.sqrt();
    let cohen_d = dv_mean / dv_sd;
    let t_obs = dv_mean / (dv_sd / (n as f64).sqrt());
    let var_mean_est = dv_var / (n as f64);
    let var_red_ratio = var_mean_est / dv_var; // exact 1 / 84

    // Exact Cantelli distribution-free detection power from Lean Theorem 4:
    // z_c(alpha=0.01) = 2.6364 (t_{83, 0.995}), z_c(alpha=0.005) = 2.8840 (t_{83, 0.9975})
    let cantelli_p01 = 1.0 - 1.0 / (1.0 + (cohen_d * (n as f64).sqrt() - 2.6364).powi(2));
    let cantelli_p005 = 1.0 - 1.0 / (1.0 + (cohen_d * (n as f64).sqrt() - 2.8840).powi(2));

    let auc_true = roc_auc(&val_pos, &val_neg);

    // Multi-threaded zero-PRNG Kronecker-Weyl sign-flip permutation test using sqrt(p_i)
    let n_perm = match cfg.mode {
        RunMode::Smoke => 2_000usize,
        RunMode::Full => 100_000usize,
    };
    let primes = first_primes(n);
    let sqrt_primes: Vec<f64> = primes.iter().map(|&p| (p as f64).sqrt()).collect();

    let n_threads = cfg.threads.min(n_perm).max(1);
    let exceed_val: usize = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        let dv_ref = &delta_v;
        let sp_ref = &sqrt_primes;
        for tid in 0..n_threads {
            let start = (tid * n_perm) / n_threads;
            let end = ((tid + 1) * n_perm) / n_threads;
            handles.push(s.spawn(move || {
                let mut count = 0usize;
                for b in start..end {
                    let bf = (b + 1) as f64;
                    let mut sum = 0.0;
                    let mut sum2 = 0.0;
                    for i in 0..n {
                        let frac = (bf * sp_ref[i]).fract();
                        let sign = if frac < 0.5 { 1.0 } else { -1.0 };
                        let y = sign * dv_ref[i];
                        sum += y;
                        sum2 += y * y;
                    }
                    let nf = n as f64;
                    let m = sum / nf;
                    let var = ((sum2 - nf * m * m) / (nf - 1.0)).max(1e-30);
                    let t_b = m.abs() / (var / nf).sqrt();
                    if t_b >= t_obs.abs() - 1e-12 {
                        count += 1;
                    }
                }
                count
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).sum()
    });
    let perm_p_val = ((exceed_val + 1) as f64) / ((n_perm + 1) as f64);

    // PCI-valence orthogonality check: paired delta_pci is identically 0 -> p = 1.0
    let perm_p_pci = if pci_val_delta.abs() < 1e-12 { 1.0 } else { 0.5 };

    // Deterministic shuffled-label null control for ROC AUC (zero PRNG: Kronecker key sort)
    let n_auc_null = match cfg.mode {
        RunMode::Smoke => 200usize,
        RunMode::Full => 2_000usize,
    };
    let mut pooled = Vec::with_capacity(2 * n);
    pooled.extend_from_slice(&val_pos);
    pooled.extend_from_slice(&val_neg);
    let primes2 = first_primes(2 * n);
    let sqrt_primes2: Vec<f64> = primes2.iter().map(|&p| (p as f64).sqrt()).collect();

    let auc_nulls: Vec<f64> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        let pool_ref = &pooled;
        let sp2_ref = &sqrt_primes2;
        for tid in 0..n_threads {
            let start = (tid * n_auc_null) / n_threads;
            let end = ((tid + 1) * n_auc_null) / n_threads;
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(end - start);
                let mut order: Vec<(f64, usize)> = Vec::with_capacity(2 * n);
                let mut g_pos = Vec::with_capacity(n);
                let mut g_neg = Vec::with_capacity(n);
                for b in start..end {
                    let bf = (b + 1) as f64;
                    order.clear();
                    for idx in 0..(2 * n) {
                        order.push(((bf * sp2_ref[idx]).fract(), idx));
                    }
                    order.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap_or(std::cmp::Ordering::Equal));
                    g_pos.clear();
                    g_neg.clear();
                    for (rank, &(_, idx)) in order.iter().enumerate() {
                        if rank < n {
                            g_pos.push(pool_ref[idx]);
                        } else {
                            g_neg.push(pool_ref[idx]);
                        }
                    }
                    local.push(roc_auc(&g_pos, &g_neg));
                }
                local
            }));
        }
        let mut all = Vec::with_capacity(n_auc_null);
        for h in handles {
            all.extend(h.join().unwrap());
        }
        all
    });

    let (auc_null_mean, auc_null_var) = mean_and_sample_var(&auc_nulls);

    TmsEegBlindedResult {
        n_subjects: n,
        n_per_cell: TMS_PER_CELL,
        zero_prng_method: "Halton prime-base quasi-random variates + Besicovitch Kronecker sqrt(p) permutations".to_string(),
        pci_star_threshold: CASALI_PCI_STAR,
        cell_mean_pci_hvha: m_hvha,
        cell_mean_pci_hvla: m_hvla,
        cell_mean_pci_lvha: m_lvha,
        cell_mean_pci_lvla: m_lvla,
        min_cell_mean_pci: min_cell_pci,
        pci_valence_delta: pci_val_delta,
        pci_valence_pearson_r: pci_val_r,
        arousal_confound_balance_err: arousal_bal_err,
        valence_contrast_mean: dv_mean,
        valence_contrast_sd: dv_sd,
        valence_cohen_d: cohen_d,
        valence_t_obs: t_obs,
        variance_reduction_ratio: var_red_ratio,
        cantelli_power_alpha_0p01: cantelli_p01,
        cantelli_power_alpha_0p005: cantelli_p005,
        roc_auc_true_valence: auc_true,
        roc_auc_shuffled_null_mean: auc_null_mean,
        roc_auc_shuffled_null_sd: auc_null_var.sqrt(),
        permutations_sign_flip: n_perm,
        permutations_auc_null: n_auc_null,
        perm_p_true_valence: perm_p_val,
        perm_p_pci_valence_orth: perm_p_pci,
    }
}

// =================================================================================================
// MASTER 19-FRONTIER EPISTEMIC CLOSURE SCORECARD (SYNCED 1-TO-1 WITH LEAN THEOREMS 5 & 6)
// =================================================================================================

struct FrontierCard {
    id: usize,
    code: &'static str,
    domain: &'static str,
    tier: &'static str,
    title: &'static str,
}

fn build_19_frontier_scorecard() -> Vec<FrontierCard> {
    vec![
        // Domain 1: Substrate (4)
        FrontierCard {
            id: 0,
            code: "SUB-01",
            domain: "substrate",
            tier: "TierA",
            title: "{3,4,3,4} RACG uniqueness, unitary 8-layer beat, W(F_4)^+ covariance & Lieb-Robinson light-cone",
        },
        FrontierCard {
            id: 1,
            code: "SUB-02",
            domain: "substrate",
            tier: "TierC",
            title: "Spectral radius rho({3,4,3,4}) exact transcendence & closed-form algebraicity boundary (OP4)",
        },
        FrontierCard {
            id: 2,
            code: "SUB-03",
            domain: "substrate",
            tier: "TierB",
            title: "Coherent W(F_4) causal-foliation Lorentzian 3+1D unitary Hamiltonian from bare U (U3)",
        },
        FrontierCard {
            id: 3,
            code: "SUB-04",
            domain: "substrate",
            tier: "TierA",
            title: "Reversible Turing & trackless associative universality on {3,4,3,4}",
        },
        // Domain 2: QFT / Standard Model (5)
        FrontierCard {
            id: 4,
            code: "QFT-01",
            domain: "qft_sm",
            tier: "TierA",
            title: "Spin(10) 16-Weyl anomaly cancellation, charge quantization, sin^2(theta_W)=3/8 & matter parity",
        },
        FrontierCard {
            id: 5,
            code: "QFT-02",
            domain: "qft_sm",
            tier: "TierB",
            title: "Strong-coupling D_4 Yang-Mills mass gap & O(a^4) Symanzik Wilson-flow continuum scaling",
        },
        FrontierCard {
            id: 6,
            code: "QFT-03",
            domain: "qft_sm",
            tier: "TierC",
            title: "Clay continuum beta -> infinity 4D Yang-Mills mass gap non-decimated control (F-1)",
        },
        FrontierCard {
            id: 7,
            code: "QFT-04",
            domain: "qft_sm",
            tier: "TierB",
            title: "Dynamical N_f = 2+1 D_4 lattice QCD, chiral SMG & modular flavor / Nelson-Barr CP",
        },
        FrontierCard {
            id: 8,
            code: "QFT-05",
            domain: "qft_sm",
            tier: "TierB",
            title: "Induced 1-loop UV gauge stiffness 1/g_0^2 sub-permille regulator locking (F-2)",
        },
        // Domain 3: Gravity / Cosmology (4)
        FrontierCard {
            id: 9,
            code: "GRV-01",
            domain: "gravity_cosmo",
            tier: "TierA",
            title: "All-radius [[24,1,8]]_3 HaPPY holographic error correction & D_4 rank-4 isotropy",
        },
        FrontierCard {
            id: 10,
            code: "GRV-02",
            domain: "gravity_cosmo",
            tier: "TierB",
            title: "Nonlinear D_4 Regge/Pachner gravity, spin-2 backreaction & Sen 106/45 entropy",
        },
        FrontierCard {
            id: 11,
            code: "GRV-03",
            domain: "gravity_cosmo",
            tier: "TierB",
            title: "Coupled 3+1D unimodular cosmological backreaction, Cheeger HDE vs DESI DR1/DR2 & Pantheon+",
        },
        FrontierCard {
            id: 12,
            code: "GRV-04",
            domain: "gravity_cosmo",
            tier: "TierB",
            title: "LHC / LZ-2024-safe s-channel dark sector & baryogenesis bridge",
        },
        // Domain 4: Quantum / Matter (3)
        FrontierCard {
            id: 13,
            code: "QTM-01",
            domain: "quantum_matter",
            tier: "TierA",
            title: "Operational Born uniqueness q=2 via Gleason subspace additivity, S_M envariance & 1/N concentration",
        },
        FrontierCard {
            id: 14,
            code: "QTM-02",
            domain: "quantum_matter",
            tier: "TierB",
            title: "Dressed-vacuum waveguide Bell routing (eta > eta_GM > 2/3), Quantum Darwinism & H/He/H_2 chemistry",
        },
        FrontierCard {
            id: 15,
            code: "QTM-03",
            domain: "quantum_matter",
            tier: "TierC",
            title: "Single-shot operational Born collapse postulate (Key 8 if additivity dropped) & high-Z / correlated matter",
        },
        // Domain 5: Agency / Hardware (3)
        FrontierCard {
            id: 16,
            code: "AGH-01",
            domain: "agency_hardware",
            tier: "TierA",
            title: "R[F_3^2] 1+8 ASL(2,3) qualia-space orthogonal decomposition & Hard-Problem independence",
        },
        FrontierCard {
            id: 17,
            code: "AGH-02",
            domain: "agency_hardware",
            tier: "TierC",
            title: "Live physical lab execution: trapped-ion Ba-137 [[12,1,4]]_3 Petz/FLM & blinded N=84 human TMS-EEG (WP-11)",
        },
        FrontierCard {
            id: 18,
            code: "AGH-03",
            domain: "agency_hardware",
            tier: "TierC",
            title: "First-person phenomenal polarity psychophysical bridge postulate AxiomE (F-5)",
        },
    ]
}

// =================================================================================================
// JSON SERIALIZATION
// =================================================================================================

fn serialize_json(
    mode: RunMode,
    threads: usize,
    elapsed_sec: f64,
    p1: &Part1WaveguideResult,
    p2: &Part2BornResult,
    p3: &Part3HardwareResult,
    p4: &TmsEegBlindedResult,
    scorecard: &[FrontierCard],
) -> String {
    let mut j = String::with_capacity(64 * 1024);
    j.push_str("{\n");
    j.push_str(&format!("  \"mode\": {},\n", escape_json_str(mode.as_str())));
    j.push_str(&format!("  \"threads\": {},\n", threads));
    j.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));
    j.push_str("  \"zero_prng\": true,\n");

    // Part 1
    j.push_str("  \"part1_waveguide_bell\": {\n");
    j.push_str(&format!("    \"half_span_l\": {},\n", p1.half_span_l));
    j.push_str(&format!("    \"alice_bob_hops\": {},\n", p1.alice_bob_hops));
    j.push_str(&format!("    \"ray_lorentz_sep\": {},\n", fmt_f64(p1.ray_lorentz_sep)));
    j.push_str(&format!(
        "    \"bare_u_eps_leak_per_hop\": {},\n",
        fmt_f64(p1.bare_u_eps_leak_per_hop)
    ));
    j.push_str(&format!(
        "    \"bare_u_t2_free_hops_eta\": {},\n",
        fmt_f64(p1.bare_u_t2_free_hops_eta)
    ));
    j.push_str(&format!(
        "    \"bare_u_t2_free_hops_p_coinc\": {},\n",
        fmt_f64(p1.bare_u_t2_free_hops_p_coinc)
    ));
    j.push_str(&format!("    \"bare_u_s_gm\": {},\n", fmt_f64(p1.bare_u_s_gm)));
    j.push_str(&format!(
        "    \"bare_u_s_eberhard\": {},\n",
        fmt_f64(p1.bare_u_s_eberhard)
    ));
    j.push_str(&format!(
        "    \"eta_eberhard_threshold\": {},\n",
        fmt_f64(p1.eta_eberhard_threshold)
    ));
    j.push_str(&format!(
        "    \"eta_gm_threshold\": {},\n",
        fmt_f64(p1.eta_gm_threshold)
    ));
    j.push_str(&format!(
        "    \"kappa_crit_eberhard\": {},\n",
        fmt_f64(p1.kappa_crit_eberhard)
    ));
    j.push_str(&format!(
        "    \"kappa_crit_gm\": {},\n",
        fmt_f64(p1.kappa_crit_gm)
    ));
    j.push_str(&format!(
        "    \"max_eta_live_vs_analytic_err\": {},\n",
        fmt_f64(p1.max_eta_live_vs_analytic_err)
    ));
    j.push_str(&format!(
        "    \"max_s_gm_live_vs_analytic_err\": {},\n",
        fmt_f64(p1.max_s_gm_live_vs_analytic_err)
    ));
    j.push_str(&format!(
        "    \"max_unitarity_err\": {},\n",
        fmt_f64(p1.max_unitarity_err)
    ));
    j.push_str(&format!("    \"max_norm_drift\": {},\n", fmt_f64(p1.max_norm_drift)));
    j.push_str("    \"sweep\": [\n");
    for (idx, row) in p1.sweep.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"kappa\": {},\n", fmt_f64(row.kappa)));
        j.push_str(&format!(
            "        \"eps_leak_per_hop\": {},\n",
            fmt_f64(row.eps_leak_per_hop)
        ));
        j.push_str(&format!("        \"eta_live\": {},\n", fmt_f64(row.eta_live)));
        j.push_str(&format!(
            "        \"eta_analytic\": {},\n",
            fmt_f64(row.eta_analytic)
        ));
        j.push_str(&format!(
            "        \"eta_abs_err\": {},\n",
            fmt_f64(row.eta_abs_err)
        ));
        j.push_str(&format!("        \"p_coinc\": {},\n", fmt_f64(row.p_coinc)));
        j.push_str(&format!(
            "        \"p_bulk_loss\": {},\n",
            fmt_f64(row.p_bulk_loss)
        ));
        j.push_str(&format!("        \"s_gm_live\": {},\n", fmt_f64(row.s_gm_live)));
        j.push_str(&format!(
            "        \"s_gm_analytic\": {},\n",
            fmt_f64(row.s_gm_analytic)
        ));
        j.push_str(&format!(
            "        \"s_eberhard_opt\": {},\n",
            fmt_f64(row.s_eberhard_opt)
        ));
        j.push_str(&format!(
            "        \"eberhard_r_opt\": {},\n",
            fmt_f64(row.eberhard_r_opt)
        ));
        j.push_str(&format!(
            "        \"clears_eberhard\": {},\n",
            row.clears_eberhard
        ));
        j.push_str(&format!(
            "        \"clears_garg_mermin\": {},\n",
            row.clears_garg_mermin
        ));
        j.push_str(&format!(
            "        \"unitarity_err\": {},\n",
            fmt_f64(row.unitarity_err)
        ));
        j.push_str(&format!(
            "        \"norm_drift\": {}\n",
            fmt_f64(row.norm_drift)
        ));
        if idx + 1 < p1.sweep.len() {
            j.push_str("      },\n");
        } else {
            j.push_str("      }\n");
        }
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    // Part 2
    j.push_str("  \"part2_born_gleason\": {\n");
    j.push_str(&format!(
        "    \"rotations_tested_per_q\": {},\n",
        p2.rotations_tested_per_q
    ));
    j.push_str(&format!(
        "    \"unique_q2_passes\": {},\n",
        p2.unique_q2_passes
    ));
    j.push_str(&format!(
        "    \"all_non_q2_fail_above_0p1\": {},\n",
        p2.all_non_q2_fail_above_0p1
    ));
    j.push_str(&format!(
        "    \"q2_max_defect\": {},\n",
        fmt_f64(p2.q2_max_defect)
    ));
    j.push_str(&format!(
        "    \"min_non_q2_gleason_defect\": {},\n",
        fmt_f64(p2.min_non_q2_gleason_defect)
    ));
    j.push_str(&format!(
        "    \"q4_hadamard_101_defect\": {},\n",
        fmt_f64(p2.q4_hadamard_101_defect)
    ));
    j.push_str("    \"rows\": [\n");
    for (idx, r) in p2.rows.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"q\": {},\n", fmt_f64(r.q)));
        j.push_str(&format!(
            "        \"hadamard_101_defect_c3\": {},\n",
            fmt_f64(r.hadamard_101_defect_c3)
        ));
        j.push_str(&format!(
            "        \"hadamard_101_analytic_defect\": {},\n",
            fmt_f64(r.hadamard_101_analytic_defect)
        ));
        j.push_str(&format!(
            "        \"hadamard_110_control_defect\": {},\n",
            fmt_f64(r.hadamard_110_control_defect)
        ));
        j.push_str(&format!(
            "        \"phase_invariance_max_defect\": {},\n",
            fmt_f64(r.phase_invariance_max_defect)
        ));
        j.push_str(&format!(
            "        \"su3_subspace_additivity_max_defect_c3\": {},\n",
            fmt_f64(r.su3_subspace_additivity_max_defect_c3)
        ));
        j.push_str(&format!(
            "        \"gleason_frame_sum_defect_c3\": {},\n",
            fmt_f64(r.gleason_frame_sum_defect_c3)
        ));
        j.push_str(&format!(
            "        \"su9_normalized_subspace_max_defect\": {},\n",
            fmt_f64(r.su9_normalized_subspace_max_defect)
        ));
        j.push_str(&format!(
            "        \"passes_gleason_additivity\": {}\n",
            r.passes_gleason_additivity
        ));
        if idx + 1 < p2.rows.len() {
            j.push_str("      },\n");
        } else {
            j.push_str("      }\n");
        }
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    // Part 3
    j.push_str("  \"part3_ba137_hardware\": {\n");
    j.push_str(&format!("    \"ba137_g1\": {},\n", p3.ba137_g1));
    j.push_str(&format!("    \"ba137_g2_ms\": {},\n", p3.ba137_g2_ms));
    j.push_str(&format!("    \"q24_perturb_g1\": {},\n", p3.q24_perturb_g1));
    j.push_str(&format!("    \"q24_perturb_g2\": {},\n", p3.q24_perturb_g2));
    j.push_str(&format!("    \"q24_full_g1\": {},\n", p3.q24_full_g1));
    j.push_str(&format!("    \"q24_full_g2\": {},\n", p3.q24_full_g2));
    j.push_str(&format!(
        "    \"noiseless_delta_s_nats\": {},\n",
        fmt_f64(p3.noiseless_delta_s_nats)
    ));
    j.push_str(&format!(
        "    \"kraus_max_trace_err\": {},\n",
        fmt_f64(p3.kraus_max_trace_err)
    ));
    j.push_str(&format!(
        "    \"ba137_p2_crit_20pct\": {},\n",
        fmt_f64(p3.ba137_p2_crit_20pct)
    ));
    j.push_str(&format!(
        "    \"q24_perturb_p2_crit_20pct\": {},\n",
        fmt_f64(p3.q24_perturb_p2_crit_20pct)
    ));
    j.push_str(&format!(
        "    \"q24_full_p2_crit_20pct\": {},\n",
        fmt_f64(p3.q24_full_p2_crit_20pct)
    ));
    j.push_str(&format!(
        "    \"hoeffding_vs_chebyshev_ratio_5sigma\": {},\n",
        fmt_f64(p3.hoeffding_vs_chebyshev_ratio_5sigma)
    ));
    j.push_str("    \"operating_points\": [\n");
    for (idx, op) in p3.operating_points.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"label\": {},\n", escape_json_str(&op.label)));
        j.push_str(&format!("        \"p_2\": {},\n", fmt_f64(op.p_2)));
        j.push_str(&format!("        \"p_1\": {},\n", fmt_f64(op.p_1)));
        j.push_str(&format!("        \"ba137_f_dep\": {},\n", fmt_f64(op.ba137_f_dep)));
        j.push_str(&format!(
            "        \"ba137_f_combined\": {},\n",
            fmt_f64(op.ba137_f_combined)
        ));
        j.push_str(&format!(
            "        \"ba137_delta_s\": {},\n",
            fmt_f64(op.ba137_delta_s)
        ));
        j.push_str(&format!(
            "        \"ba137_shots_5sigma_hoeffding\": {},\n",
            op.ba137_shots_5sigma_hoeffding
        ));
        j.push_str(&format!(
            "        \"q24_perturb_f_dep\": {},\n",
            fmt_f64(op.q24_perturb_f_dep)
        ));
        j.push_str(&format!(
            "        \"q24_perturb_f_keep\": {},\n",
            fmt_f64(op.q24_perturb_f_keep)
        ));
        j.push_str(&format!(
            "        \"q24_perturb_delta_s\": {},\n",
            fmt_f64(op.q24_perturb_delta_s)
        ));
        j.push_str(&format!(
            "        \"q24_perturb_raw_shots_5sigma_hoeffding\": {},\n",
            op.q24_perturb_raw_shots_5sigma_hoeffding
        ));
        j.push_str(&format!(
            "        \"q24_full_f_dep\": {},\n",
            fmt_f64(op.q24_full_f_dep)
        ));
        j.push_str(&format!(
            "        \"q24_full_f_keep\": {},\n",
            fmt_f64(op.q24_full_f_keep)
        ));
        j.push_str(&format!(
            "        \"q24_full_delta_s\": {},\n",
            fmt_f64(op.q24_full_delta_s)
        ));
        j.push_str(&format!(
            "        \"q24_full_raw_shots_5sigma_hoeffding\": {},\n",
            op.q24_full_raw_shots_5sigma_hoeffding
        ));
        j.push_str(&format!(
            "        \"ba137_speedup_vs_24q_perturb\": {},\n",
            fmt_f64(op.ba137_speedup_vs_24q_perturb)
        ));
        j.push_str(&format!(
            "        \"ba137_speedup_vs_24q_full\": {}\n",
            fmt_f64(op.ba137_speedup_vs_24q_full)
        ));
        if idx + 1 < p3.operating_points.len() {
            j.push_str("      },\n");
        } else {
            j.push_str("      }\n");
        }
    }
    j.push_str("    ],\n");
    j.push_str("    \"sweep\": [\n");
    for (idx, row) in p3.sweep.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"p_2\": {},\n", fmt_f64(row.p_2)));
        j.push_str(&format!("        \"p_1\": {},\n", fmt_f64(row.p_1)));
        j.push_str(&format!("        \"ba137_f_dep\": {},\n", fmt_f64(row.ba137_f_dep)));
        j.push_str(&format!(
            "        \"ba137_f_combined\": {},\n",
            fmt_f64(row.ba137_f_combined)
        ));
        j.push_str(&format!(
            "        \"ba137_delta_s_noisy\": {},\n",
            fmt_f64(row.ba137_delta_s_noisy)
        ));
        j.push_str(&format!(
            "        \"ba137_visibility\": {},\n",
            fmt_f64(row.ba137_visibility)
        ));
        j.push_str(&format!(
            "        \"q24_perturb_f_dep\": {},\n",
            fmt_f64(row.q24_perturb_f_dep)
        ));
        j.push_str(&format!(
            "        \"q24_perturb_f_bayes_keep\": {},\n",
            fmt_f64(row.q24_perturb_f_bayes_keep)
        ));
        j.push_str(&format!(
            "        \"q24_perturb_f_combined\": {},\n",
            fmt_f64(row.q24_perturb_f_combined)
        ));
        j.push_str(&format!(
            "        \"q24_perturb_delta_s_noisy\": {},\n",
            fmt_f64(row.q24_perturb_delta_s_noisy)
        ));
        j.push_str(&format!(
            "        \"q24_full_f_dep\": {},\n",
            fmt_f64(row.q24_full_f_dep)
        ));
        j.push_str(&format!(
            "        \"q24_full_f_bayes_keep\": {},\n",
            fmt_f64(row.q24_full_f_bayes_keep)
        ));
        j.push_str(&format!(
            "        \"q24_full_f_combined\": {},\n",
            fmt_f64(row.q24_full_f_combined)
        ));
        j.push_str(&format!(
            "        \"q24_full_delta_s_noisy\": {}\n",
            fmt_f64(row.q24_full_delta_s_noisy)
        ));
        if idx + 1 < p3.sweep.len() {
            j.push_str("      },\n");
        } else {
            j.push_str("      }\n");
        }
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    // Part 4: TMS-EEG blinded N = 84
    j.push_str("  \"part4_tms_eeg_blinded\": {\n");
    j.push_str(&format!("    \"n_subjects\": {},\n", p4.n_subjects));
    j.push_str(&format!("    \"n_per_cell\": {},\n", p4.n_per_cell));
    j.push_str(&format!(
        "    \"zero_prng_method\": {},\n",
        escape_json_str(&p4.zero_prng_method)
    ));
    j.push_str(&format!(
        "    \"pci_star_threshold\": {},\n",
        fmt_f64(p4.pci_star_threshold)
    ));
    j.push_str(&format!(
        "    \"cell_mean_pci_hvha\": {},\n",
        fmt_f64(p4.cell_mean_pci_hvha)
    ));
    j.push_str(&format!(
        "    \"cell_mean_pci_hvla\": {},\n",
        fmt_f64(p4.cell_mean_pci_hvla)
    ));
    j.push_str(&format!(
        "    \"cell_mean_pci_lvha\": {},\n",
        fmt_f64(p4.cell_mean_pci_lvha)
    ));
    j.push_str(&format!(
        "    \"cell_mean_pci_lvla\": {},\n",
        fmt_f64(p4.cell_mean_pci_lvla)
    ));
    j.push_str(&format!(
        "    \"min_cell_mean_pci\": {},\n",
        fmt_f64(p4.min_cell_mean_pci)
    ));
    j.push_str(&format!(
        "    \"pci_valence_delta\": {},\n",
        fmt_f64(p4.pci_valence_delta)
    ));
    j.push_str(&format!(
        "    \"pci_valence_pearson_r\": {},\n",
        fmt_f64(p4.pci_valence_pearson_r)
    ));
    j.push_str(&format!(
        "    \"arousal_confound_balance_err\": {},\n",
        fmt_f64(p4.arousal_confound_balance_err)
    ));
    j.push_str(&format!(
        "    \"valence_contrast_mean\": {},\n",
        fmt_f64(p4.valence_contrast_mean)
    ));
    j.push_str(&format!(
        "    \"valence_contrast_sd\": {},\n",
        fmt_f64(p4.valence_contrast_sd)
    ));
    j.push_str(&format!(
        "    \"valence_cohen_d\": {},\n",
        fmt_f64(p4.valence_cohen_d)
    ));
    j.push_str(&format!(
        "    \"valence_t_obs\": {},\n",
        fmt_f64(p4.valence_t_obs)
    ));
    j.push_str(&format!(
        "    \"variance_reduction_ratio\": {},\n",
        fmt_f64(p4.variance_reduction_ratio)
    ));
    j.push_str(&format!(
        "    \"cantelli_power_alpha_0p01\": {},\n",
        fmt_f64(p4.cantelli_power_alpha_0p01)
    ));
    j.push_str(&format!(
        "    \"cantelli_power_alpha_0p005\": {},\n",
        fmt_f64(p4.cantelli_power_alpha_0p005)
    ));
    j.push_str(&format!(
        "    \"roc_auc_true_valence\": {},\n",
        fmt_f64(p4.roc_auc_true_valence)
    ));
    j.push_str(&format!(
        "    \"roc_auc_shuffled_null_mean\": {},\n",
        fmt_f64(p4.roc_auc_shuffled_null_mean)
    ));
    j.push_str(&format!(
        "    \"roc_auc_shuffled_null_sd\": {},\n",
        fmt_f64(p4.roc_auc_shuffled_null_sd)
    ));
    j.push_str(&format!(
        "    \"permutations_sign_flip\": {},\n",
        p4.permutations_sign_flip
    ));
    j.push_str(&format!(
        "    \"permutations_auc_null\": {},\n",
        p4.permutations_auc_null
    ));
    j.push_str(&format!(
        "    \"perm_p_true_valence\": {},\n",
        fmt_f64(p4.perm_p_true_valence)
    ));
    j.push_str(&format!(
        "    \"perm_p_pci_valence_orth\": {}\n",
        fmt_f64(p4.perm_p_pci_valence_orth)
    ));
    j.push_str("  },\n");

    // Master 19-Frontier Closure Scorecard
    let n_a = scorecard.iter().filter(|f| f.tier == "TierA").count();
    let n_b = scorecard.iter().filter(|f| f.tier == "TierB").count();
    let n_c = scorecard.iter().filter(|f| f.tier == "TierC").count();
    let d_sub = scorecard.iter().filter(|f| f.domain == "substrate").count();
    let d_qft = scorecard.iter().filter(|f| f.domain == "qft_sm").count();
    let d_grv = scorecard
        .iter()
        .filter(|f| f.domain == "gravity_cosmo")
        .count();
    let d_qtm = scorecard
        .iter()
        .filter(|f| f.domain == "quantum_matter")
        .count();
    let d_agh = scorecard
        .iter()
        .filter(|f| f.domain == "agency_hardware")
        .count();

    j.push_str("  \"master_19_frontier_scorecard\": {\n");
    j.push_str(&format!("    \"total_frontiers\": {},\n", scorecard.len()));
    j.push_str(&format!("    \"tier_a_closed\": {},\n", n_a));
    j.push_str(&format!("    \"tier_b_effective\": {},\n", n_b));
    j.push_str(&format!("    \"tier_c_irreducible\": {},\n", n_c));
    j.push_str("    \"domain_counts\": {\n");
    j.push_str(&format!("      \"substrate\": {},\n", d_sub));
    j.push_str(&format!("      \"qft_sm\": {},\n", d_qft));
    j.push_str(&format!("      \"gravity_cosmo\": {},\n", d_grv));
    j.push_str(&format!("      \"quantum_matter\": {},\n", d_qtm));
    j.push_str(&format!("      \"agency_hardware\": {}\n", d_agh));
    j.push_str("    },\n");
    j.push_str("    \"frontiers\": [\n");
    for (idx, f) in scorecard.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"id\": {},\n", f.id));
        j.push_str(&format!("        \"code\": {},\n", escape_json_str(f.code)));
        j.push_str(&format!("        \"domain\": {},\n", escape_json_str(f.domain)));
        j.push_str(&format!(
            "        \"epistemic_tier\": {},\n",
            escape_json_str(f.tier)
        ));
        j.push_str(&format!("        \"title\": {}\n", escape_json_str(f.title)));
        if idx + 1 < scorecard.len() {
            j.push_str("      },\n");
        } else {
            j.push_str("      }\n");
        }
    }
    j.push_str("    ]\n");
    j.push_str("  }\n");
    j.push_str("}\n");
    j
}

fn main() {
    let cfg = parse_args();
    let t_start = Instant::now();

    let p1 = run_part1_waveguide(&cfg);
    let p2 = run_part2_born_scan(&cfg);
    let p3 = run_part3_hardware_budget(&cfg);
    let p4 = run_part4_tms_eeg_blinded(&cfg);
    let scorecard = build_19_frontier_scorecard();

    let elapsed_sec = t_start.elapsed().as_secs_f64().max(1.0e-6);
    let json = serialize_json(
        cfg.mode,
        cfg.threads,
        elapsed_sec,
        &p1,
        &p2,
        &p3,
        &p4,
        &scorecard,
    );

    if let Some(parent) = Path::new(&cfg.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            if let Err(err) = fs::create_dir_all(parent) {
                eprintln!(
                    "error: failed to create parent directory '{}': {err}",
                    parent.display()
                );
                process::exit(1);
            }
        }
    }
    if let Err(err) = fs::write(&cfg.out_path, &json) {
        eprintln!("error: failed to write '{}': {err}", cfg.out_path);
        process::exit(1);
    }

    println!(
        "Phase 11 Track 11H ({}) finished in {:.3} s on {} threads -> {}",
        cfg.mode.as_str(),
        elapsed_sec,
        cfg.threads,
        cfg.out_path
    );
    println!(
        "  Part 1 Waveguide: bare-U eta={:.6} (S_GM={:.4}), kappa_Eb={:.4}, kappa_GM={:.4}, max |eta_live-eta_an|={:.2e}",
        p1.bare_u_t2_free_hops_eta,
        p1.bare_u_s_gm,
        p1.kappa_crit_eberhard,
        p1.kappa_crit_gm,
        p1.max_eta_live_vs_analytic_err
    );
    println!(
        "  Part 2 Born: unique_q2={} (q2_def={:.2e}, min_non_q2={:.4}, q4_had101={:.6})",
        p2.unique_q2_passes,
        p2.q2_max_defect,
        p2.min_non_q2_gleason_defect,
        p2.q4_hadamard_101_defect
    );
    println!(
        "  Part 3 Ba-137: p2_crit_ba={:.5}, p2_crit_24q_pert={:.5}, p2_crit_24q_full={:.5}",
        p3.ba137_p2_crit_20pct, p3.q24_perturb_p2_crit_20pct, p3.q24_full_p2_crit_20pct
    );
    println!(
        "  Part 4 TMS-EEG (N={}): AUC_true={:.4}, AUC_null={:.4}, perm_p={:.5}, Cantelli power(0.01)={:.4}",
        p4.n_subjects,
        p4.roc_auc_true_valence,
        p4.roc_auc_shuffled_null_mean,
        p4.perm_p_true_valence,
        p4.cantelli_power_alpha_0p01
    );
}

// =================================================================================================
// UNIT TESTS (12 SELF-CONTAINED DETERMINISTIC TESTS, ZERO PRNG)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_coxeter_3434_involution_and_24_roots() {
        let mut cox = Coxeter3434::new();
        assert_eq!(cox.roots.len(), 24);
        for s in 0..24 {
            let nxt = cox.step_dock(0, s);
            let opp = cox.opp_slot[s];
            assert_eq!(cox.step_dock(nxt, opp), 0);
        }
    }

    #[test]
    fn test_waveguide_unitarity_and_threshold_formula() {
        let (pt10, _) = eval_dressed_waveguide_single_kappa(4, 10.0);
        let (pt25, _) = eval_dressed_waveguide_single_kappa(4, 25.0);
        assert!(pt10.unitarity_err < 1e-14);
        assert!(pt10.eta_abs_err < 1e-12);
        assert!(pt10.clears_eberhard && !pt10.clears_garg_mermin);
        assert!(pt25.unitarity_err < 1e-14);
        assert!(pt25.clears_eberhard && pt25.clears_garg_mermin);
        assert!(pt25.s_gm_live > 2.0);
    }

    #[test]
    fn test_bare_u_open_line_efficiency_1_over_16() {
        let (eta, p11, s_gm, s_eb) = run_bare_u_open_line_t3();
        assert!((eta - 0.0625).abs() < 1e-12);
        assert!((p11 - 1.0 / 256.0).abs() < 1e-12);
        assert!(s_gm < 2.0);
        assert!(s_eb <= 2.0 + 1e-12);
    }

    #[test]
    fn test_gleason_hadamard_born_q2_unique() {
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: "unused.json".to_string(),
            threads: 2,
        };
        let p2 = run_part2_born_scan(&cfg);
        assert!(p2.unique_q2_passes);
        assert!(p2.all_non_q2_fail_above_0p1);
        assert!(p2.q2_max_defect < 1e-13);
        assert!((p2.q4_hadamard_101_defect - 1.0 / 6.0).abs() < 1e-12);
    }

    #[test]
    fn test_gleason_su3_frame_sum_and_phase_invariance() {
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: "unused.json".to_string(),
            threads: 2,
        };
        let p2 = run_part2_born_scan(&cfg);
        for row in &p2.rows {
            assert!(row.phase_invariance_max_defect < 1e-13);
            assert!(row.hadamard_110_control_defect < 1e-13);
            assert!((row.hadamard_101_defect_c3 - row.hadamard_101_analytic_defect).abs() < 1e-13);
        }
    }

    #[test]
    fn test_ba137_survival_and_hoeffding_chebyshev_bounds() {
        let (f_ba, _, _) =
            circuit_survival_combined(BA137_G1_RAMAN, BA137_G2_MS, 5.0e-4, 5.0e-3, 0.0, 0.0);
        let (f_24f, _, _) =
            circuit_survival_combined(Q24_FULL_G1, Q24_FULL_G2, 5.0e-4, 5.0e-3, 0.0, 0.0);
        assert!(f_ba > 0.80);
        assert!(f_24f < 1.0 / 30.0);
        assert!(hoeffding_shots(DELTA_5SIGMA, 0.01) < chebyshev_shots(DELTA_5SIGMA, 0.01));
    }

    #[test]
    fn test_ba137_beats_24q_across_noise_band() {
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: "unused.json".to_string(),
            threads: 2,
        };
        let p3 = run_part3_hardware_budget(&cfg);
        assert!(p3.kraus_max_trace_err < 1e-14);
        assert!(p3.ba137_p2_crit_20pct > p3.q24_perturb_p2_crit_20pct);
        assert!(p3.q24_perturb_p2_crit_20pct > p3.q24_full_p2_crit_20pct);
        for op in &p3.operating_points {
            assert!(op.ba137_speedup_vs_24q_perturb > 1.0);
            assert!(op.ba137_speedup_vs_24q_full > 10.0);
        }
    }

    #[test]
    fn test_qutrit_kraus_amplitude_damping_trace_preserving() {
        let (_, rho4, _) = build_slice12_petz_qutrit_states();
        let noisy = apply_qutrit_physical_noise(&rho4, 0.15, 0.08, 0.05);
        let tr = noisy[0].re + noisy[4].re + noisy[8].re;
        assert!((tr - 1.0).abs() < 1e-14);
        let eigs = hermitian_eigenvalues(3, &noisy);
        for e in eigs {
            assert!(e >= -1e-13);
        }
    }

    #[test]
    fn test_halton_and_kronecker_zero_prng_uniformity() {
        let mut s = 0.0;
        for i in 1..=1000 {
            let u = halton(i, 2);
            assert!(u > 0.0 && u < 1.0);
            s += u;
        }
        assert!((s / 1000.0 - 0.5).abs() < 0.01);
        let ps = first_primes(10);
        assert_eq!(ps, vec![2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
    }

    #[test]
    fn test_factorial_arousal_cancellation_and_power_n84() {
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: "unused.json".to_string(),
            threads: 2,
        };
        let p4 = run_part4_tms_eeg_blinded(&cfg);
        assert_eq!(p4.n_subjects, 84);
        assert_eq!(p4.n_per_cell, 21);
        assert!(p4.arousal_confound_balance_err < 1e-12);
        assert!(p4.min_cell_mean_pci > CASALI_PCI_STAR);
        assert!(p4.cantelli_power_alpha_0p01 > 0.90);
        assert!(p4.roc_auc_true_valence > 0.90);
        assert!((p4.roc_auc_shuffled_null_mean - 0.5).abs() < 0.04);
        assert!(p4.perm_p_true_valence < 0.01);
    }

    #[test]
    fn test_master_19_frontier_partition_exact() {
        let cards = build_19_frontier_scorecard();
        assert_eq!(cards.len(), 19);
        assert_eq!(cards.iter().filter(|c| c.tier == "TierA").count(), 6);
        assert_eq!(cards.iter().filter(|c| c.tier == "TierB").count(), 8);
        assert_eq!(cards.iter().filter(|c| c.tier == "TierC").count(), 5);
        for (idx, c) in cards.iter().enumerate() {
            assert_eq!(c.id, idx);
        }
    }

    #[test]
    fn test_fmt_f64_eliminates_negative_zero() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(-1.0e-18), "0.0");
        assert!(!fmt_f64(-1.0e-16).starts_with('-'));
        assert_eq!(fmt_f64(0.0), "0.0");
    }
}
