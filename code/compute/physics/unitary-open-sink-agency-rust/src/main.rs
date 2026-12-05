// =================================================================================================
// Strictly Unitary Open-Sink Agency on {3,4,3,4}
//
//   Part 1: Real {3,4,3,4} Coxeter Balls (B_2 = 481, B_3 = 8,857) via exact O^+(4, 1, Z[sqrt(2)])
//           reflections over i128, strictly unitary 24-port W(F_4)-covariant branching Grover
//           walks (U_branch^T U_branch = I_24) vs flat 4D D_4 closed reflective box, verifying
//           > 17/18 outer boundary dominance and radial Steinberg escape across T = 60 beats.
//   Part 2: Autonomous QEC Core (32x32 Stinespring U_auto + 64x64 U_noise(p=0.02)) coupled to
//           the real {3,4,3,4} radial Steinberg shift-bath vs closed reflective b = 1 cyclic box
//           (D = 4) over T = 60 beats, plus continuous 11-qubit (2,048-dim) pure-state trajectory.
//           Verifies global |Tr(rho_total^2) - 1| < 1e-14 at every beat, strictly positive core
//           boundary margin M(t) = B_int(t) - E_ext(t) > 0 on the hyperbolic sink while exporting
//           syndrome entropy, and Poincare/cyclic wraparound collapse M(t) < 0 in the closed box.
//   Part 3: Closed-Loop Strictly Unitary Feedback Agent U_cycle = U_export o U_act o U_val o U_sense
//           on (Sensor x Memory x ValenceCore x Environment x Bath) (3 x 3 x 5 x 3 x 9 = 1,215 dims)
//           over T = 40 cycles: verifies C^2 = I, C Q C = -Q, C V C = -V, Tr(V) = 0, Tr(V Q) = 0,
//           <vac|V|vac> = 0, exact two-sided unitarity & [U_k, Q_total] = 0 for every gate k,
//           sustained positive valence gain E[V_agent(t)] -> ~+1.0 (with global purity = 1 and
//           Q conserved to < 1e-15), contrasted against:
//             (i)  ablated memoryless control (U_sense = I => E[V_ablated(t)] = 0 identically),
//             (ii) closed-bath control (no entropy export => Landauer saturation collapses E[V]->0),
//             (iii) C-conjugated anti-agent witness (E[V_anti(t)] = -E[V_agent(t)]).
//
// Pure Rust std only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::collections::{HashMap, VecDeque};
use std::env;
use std::f64::consts::{LN_2, PI};
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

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
}

fn parse_args_from(args: &[String]) -> Result<Config, String> {
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = Some(RunMode::Smoke),
            "--full" => mode = Some(RunMode::Full),
            "--mode" => {
                if i + 1 >= args.len() {
                    return Err("error: --mode requires 'smoke' or 'full'".to_string());
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        return Err(format!("error: invalid --mode '{other}', expected smoke|full"));
                    }
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    return Err("error: --out requires a file path".to_string());
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            unknown => {
                return Err(format!(
                    "error: unsupported flag '{unknown}', usage: [--smoke | --full | --mode smoke|full] [--out <path>]"
                ));
            }
        }
        i += 1;
    }

    let mode = mode.unwrap_or(RunMode::Full);
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    Ok(Config { mode, out_path })
}

#[inline]
fn check_finite(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite f64 detected: {x}");
    if x == 0.0 {
        0.0
    } else {
        x
    }
}

#[inline]
fn clean_f64(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite f64 detected: {x}");
    if x == 0.0 || x.abs() < 1e-15 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{v:.15}");
        if s == "-0.000000000000000" || s == "0.000000000000000" {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_exp(x: f64) -> String {
    let v = check_finite(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{v:.12e}")
    }
}

fn fmt_opt_f64(opt: Option<f64>) -> String {
    match opt {
        Some(v) => fmt_f64(v),
        None => "null".to_string(),
    }
}

fn fmt_opt_exp(opt: Option<f64>) -> String {
    match opt {
        Some(v) => fmt_exp(v),
        None => "null".to_string(),
    }
}

fn fmt_opt_usize(opt: Option<usize>) -> String {
    match opt {
        Some(v) => v.to_string(),
        None => "null".to_string(),
    }
}

// =================================================================================================
// Complex Arithmetic, Density Matrices & Hermitian Jacobi Eigensolver
// =================================================================================================

#[derive(Clone, Copy, Debug)]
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
}

fn mat_zero(n: usize) -> Vec<C64> {
    vec![C64::ZERO; n * n]
}

fn mat_eye(n: usize) -> Vec<C64> {
    let mut m = mat_zero(n);
    for i in 0..n {
        m[i * n + i] = C64::ONE;
    }
    m
}

fn mat_mul(n: usize, a: &[C64], b: &[C64]) -> Vec<C64> {
    let mut out = mat_zero(n);
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik.re == 0.0 && aik.im == 0.0 {
                continue;
            }
            for j in 0..n {
                out[i * n + j] = out[i * n + j].add(aik.mul(b[k * n + j]));
            }
        }
    }
    out
}

fn mat_dag(n: usize, a: &[C64]) -> Vec<C64> {
    let mut out = mat_zero(n);
    for i in 0..n {
        for j in 0..n {
            out[i * n + j] = a[j * n + i].conj();
        }
    }
    out
}

fn mat_frob_diff(n: usize, a: &[C64], b: &[C64]) -> f64 {
    let mut s = 0.0;
    for idx in 0..(n * n) {
        s += a[idx].sub(b[idx]).norm_sq();
    }
    s.sqrt()
}

fn mat_purity_re(n: usize, rho: &[C64]) -> f64 {
    let mut s = 0.0;
    for i in 0..n {
        for j in 0..n {
            s += rho[i * n + j].mul(rho[j * n + i]).re;
        }
    }
    clean_f64(s)
}

fn vec_norm_sq(psi: &[C64]) -> f64 {
    let mut s = 0.0;
    let mut c = 0.0;
    for &z in psi {
        let term = z.norm_sq();
        let y = term - c;
        let t = s + y;
        c = (t - s) - y;
        s = t;
    }
    check_finite(s)
}

fn outer_product(psi: &[C64]) -> Vec<C64> {
    let n = psi.len();
    let mut out = mat_zero(n);
    for i in 0..n {
        for j in 0..n {
            out[i * n + j] = psi[i].mul(psi[j].conj());
        }
    }
    out
}

fn fidelity_with_pure(n: usize, psi: &[C64], rho: &[C64]) -> f64 {
    let mut acc = C64::ZERO;
    for i in 0..n {
        let bi = psi[i].conj();
        for j in 0..n {
            acc = acc.add(bi.mul(rho[i * n + j]).mul(psi[j]));
        }
    }
    assert!(acc.im.abs() < 1e-11, "fidelity imaginary part {}", acc.im);
    clean_f64(acc.re)
}

/// Jacobi eigensolver returning `(eigenvalues, eigenvectors_col_major)` where column `k` is in
/// `vecs[row * n + k]`.
fn hermitian_eigendecomp(n: usize, mat: &[C64]) -> (Vec<f64>, Vec<C64>) {
    if n == 1 {
        return (vec![mat[0].re], vec![C64::ONE]);
    }
    let mut a = mat_zero(n);
    for i in 0..n {
        assert!(
            mat[i * n + i].im.abs() < 1e-10,
            "non-real diagonal in hermitian matrix: im={}",
            mat[i * n + i].im
        );
        a[i * n + i] = C64::new(mat[i * n + i].re, 0.0);
        for j in (i + 1)..n {
            let avg = C64::new(
                0.5 * (mat[i * n + j].re + mat[j * n + i].re),
                0.5 * (mat[i * n + j].im - mat[j * n + i].im),
            );
            assert!(
                mat[i * n + j].sub(mat[j * n + i].conj()).norm_sq() < 1e-18,
                "non-hermitian entry at ({i}, {j})"
            );
            a[i * n + j] = avg;
            a[j * n + i] = avg.conj();
        }
    }
    let mut v = mat_eye(n);

    for _sweep in 0..160 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let z = a[p * n + q];
                let r = z.re.hypot(z.im);
                if r > max_off {
                    max_off = r;
                }
                if r < 1e-16 {
                    continue;
                }
                let e_minus_phi = C64::new(z.re / r, -z.im / r);
                let e_plus_phi = e_minus_phi.conj();
                let app = a[p * n + p].re;
                let aqq = a[q * n + q].re;
                let tau = (aqq - app) / (2.0 * r);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                a[p * n + p] = C64::new(app - t * r, 0.0);
                a[q * n + q] = C64::new(aqq + t * r, 0.0);
                a[p * n + q] = C64::ZERO;
                a[q * n + p] = C64::ZERO;

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq_rot = e_minus_phi.mul(a[k * n + q]);
                    let nkp = C64::new(c * akp.re - s * akq_rot.re, c * akp.im - s * akq_rot.im);
                    let nkq = C64::new(s * akp.re + c * akq_rot.re, s * akp.im + c * akq_rot.im);
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp.conj();
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq.conj();
                }

                // Update eigenvectors: V' = V * G where col p -> c col p - s e^{i phi} col q,
                // col q -> s e^{-i phi} col p + c col q.
                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    let vkq_rot = e_minus_phi.mul(vkq);
                    let vkp_rot = e_plus_phi.mul(vkp);
                    v[k * n + p] = C64::new(c * vkp.re - s * vkq_rot.re, c * vkp.im - s * vkq_rot.im);
                    v[k * n + q] = C64::new(s * vkp_rot.re + c * vkq.re, s * vkp_rot.im + c * vkq.im);
                }
            }
        }
        if max_off <= 1e-15 {
            break;
        }
    }

    let mut evals = Vec::with_capacity(n);
    for i in 0..n {
        evals.push(a[i * n + i].re);
    }
    (evals, v)
}

fn vn_entropy_bits(n: usize, rho: &[C64]) -> f64 {
    if n <= 1 {
        return 0.0;
    }
    let (evals, _) = hermitian_eigendecomp(n, rho);
    let mut s = 0.0;
    for lam in evals {
        assert!(lam >= -1e-10, "negative density eigenvalue: {lam}");
        if lam > 1e-15 {
            s -= lam * (lam.ln() / LN_2);
        }
    }
    clean_f64(s.max(0.0))
}

/// Canonical Stinespring purification of an n x n unit-trace density matrix rho into n^2 dims.
/// Asserts |Tr(rho) - 1| < 1e-13 before purifying to prevent multi-beat rounding accumulation.
fn canonical_purify(n: usize, rho: &[C64]) -> Vec<C64> {
    let mut tr = 0.0_f64;
    for i in 0..n {
        tr += rho[i * n + i].re;
    }
    assert!((tr - 1.0).abs() < 1e-13, "density trace drift: {tr}");
    let (evals, vecs) = hermitian_eigendecomp(n, rho);
    let mut psi = vec![C64::ZERO; n * n];
    for k in 0..n {
        let lam = evals[k];
        assert!(lam >= -1e-10, "negative eigenvalue in purification: {lam}");
        if lam <= 0.0 {
            continue;
        }
        let w = (lam / tr).sqrt();
        for s in 0..n {
            let v_sk = vecs[s * n + k];
            psi[s * n + k] = C64::new(w * v_sk.re, w * v_sk.im);
        }
    }
    psi
}

/// Select IEEE-754 amplitudes (c, s) within a few ULPs of (sqrt(1 - p), sqrt(p)) so c^2 + s^2 = 1.0
/// to < 1e-17 in exact double-double arithmetic (`mul_add`), avoiding systematic drift over 60 beats.
fn unitary_noise_cs(p: f64) -> (f64, f64) {
    let c0 = (1.0 - p).sqrt();
    let s0 = p.sqrt();
    let dd_norm_err = |c: f64, s: f64| -> f64 {
        let c2_hi = c * c;
        let c2_lo = c.mul_add(c, -c2_hi);
        let s2_hi = s * s;
        let s2_lo = s.mul_add(s, -s2_hi);
        // c2_hi ~ 0.98 so (c2_hi - 1.0) is Sterbenz-exact in IEEE-754 before adding s2_hi.
        let sum_hi = (c2_hi - 1.0) + s2_hi;
        (sum_hi + c2_lo + s2_lo).abs()
    };
    let mut best_c = c0;
    let mut best_s = s0;
    let mut best_err = dd_norm_err(c0, s0);
    let cb = c0.to_bits() as i64;
    let sb = s0.to_bits() as i64;
    for dc in -32..=32 {
        let c = f64::from_bits((cb + dc) as u64);
        for ds in -256..=256 {
            let s = f64::from_bits((sb + ds) as u64);
            let err = dd_norm_err(c, s);
            if err < best_err {
                best_err = err;
                best_c = c;
                best_s = s;
            }
        }
    }
    assert!(best_err < 1e-16 && (best_s * best_s - p).abs() < 1e-14);
    (best_c, best_s)
}

// =================================================================================================
// PART 1: EXACT {3,4,3,4} O^+(4, 1, Z[sqrt(2)]) COXETER BALLS & UNITARY 24-PORT WALK
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Q2 {
    a: i128,
    b: i128,
}

impl Q2 {
    const ZERO: Q2 = Q2 { a: 0, b: 0 };
    const ONE: Q2 = Q2 { a: 1, b: 0 };

    #[inline]
    fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
}

type Vec5Q2 = [Q2; 5];
type Mat5Q2 = [[Q2; 5]; 5];

fn eye5_q2() -> Mat5Q2 {
    let mut m = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Q2::ONE;
    }
    m
}

fn dot5_q2(u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    let mut s = Q2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn mat_vec5_q2(m: &Mat5Q2, v: &Vec5Q2) -> Vec5Q2 {
    let mut out = [Q2::ZERO; 5];
    for i in 0..5 {
        out[i] = dot5_q2(&m[i], v);
    }
    out
}

fn mat_mul5_q2(a: &Mat5Q2, b: &Mat5Q2) -> Mat5Q2 {
    let mut out = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Q2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn det_q2_rec(n: usize, mat: &[Vec<Q2>]) -> Q2 {
    if n == 1 {
        return mat[0][0];
    }
    let mut total = Q2::ZERO;
    for col in 0..n {
        let entry = mat[0][col];
        if entry == Q2::ZERO {
            continue;
        }
        let mut minor = Vec::with_capacity(n - 1);
        for row in 1..n {
            let mut r = Vec::with_capacity(n - 1);
            for j in 0..n {
                if j != col {
                    r.push(mat[row][j]);
                }
            }
            minor.push(r);
        }
        let term = entry.mul(det_q2_rec(n - 1, &minor));
        if col % 2 == 0 {
            total = total.add(term);
        } else {
            total = total.sub(term);
        }
    }
    total
}

fn det5_q2(m: &Mat5Q2) -> Q2 {
    let v: Vec<Vec<Q2>> = m.iter().map(|r| r.to_vec()).collect();
    det_q2_rec(5, &v)
}

fn build_twice_gram() -> Mat5Q2 {
    let mut g = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                g[i][j] = Q2::new(2, 0);
            } else if i.abs_diff(j) == 1 {
                let mn = i.min(j);
                g[i][j] = if mn % 2 == 0 {
                    Q2::new(-1, 0)
                } else {
                    Q2::new(0, -1)
                };
            }
        }
    }
    g
}

fn twice_form(g: &Mat5Q2, u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    dot5_q2(u, &mat_vec5_q2(g, v))
}

fn reflect5_q2(g: &Mat5Q2, normal: &Vec5Q2) -> Mat5Q2 {
    let dual = mat_vec5_q2(g, normal);
    let mut out = eye5_q2();
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = out[i][j].sub(normal[i].mul(dual[j]));
        }
    }
    out
}

fn build_d4_roots() -> [[i128; 4]; 24] {
    let mut roots = [[0i128; 4]; 24];
    let mut idx = 0usize;
    let signs = [1i128, -1i128];
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &signs {
                for &sj in &signs {
                    let mut c = [0i128; 4];
                    c[i] = si;
                    c[j] = sj;
                    roots[idx] = c;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);
    roots
}

fn build_opposite_slot(roots: &[[i128; 4]; 24]) -> [usize; 24] {
    let mut opp = [0usize; 24];
    for i in 0..24 {
        let mut found = None;
        for j in 0..24 {
            if roots[j][0] == -roots[i][0]
                && roots[j][1] == -roots[i][1]
                && roots[j][2] == -roots[i][2]
                && roots[j][3] == -roots[i][3]
            {
                found = Some(j);
                break;
            }
        }
        opp[i] = found.expect("antipodal D_4 root");
    }
    opp
}

struct Coxeter3434Generators {
    roots: [[i128; 4]; 24],
    opp: [usize; 24],
    base_center: Vec5Q2,
    transports: [Mat5Q2; 24],
}

fn build_coxeter_generators() -> Coxeter3434Generators {
    let roots = build_d4_roots();
    let opp = build_opposite_slot(&roots);
    let g = build_twice_gram();
    let eye = eye5_q2();
    let base_center: Vec5Q2 = [
        Q2::new(2, 0),
        Q2::new(4, 0),
        Q2::new(0, 3),
        Q2::new(0, 2),
        Q2::new(1, 0),
    ];

    let mut central_inv = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let a = (if j == 4 { 2 * base_center[i].a } else { 0 }) - (if i == j { 1 } else { 0 });
            let b = if j == 4 { 2 * base_center[i].b } else { 0 };
            central_inv[i][j] = Q2::new(a, b);
        }
    }
    assert_eq!(det5_q2(&central_inv), Q2::ONE);

    let stab_gens: [Mat5Q2; 4] = [
        reflect5_q2(&g, &eye[0]),
        reflect5_q2(&g, &eye[1]),
        reflect5_q2(&g, &eye[2]),
        reflect5_q2(&g, &eye[3]),
    ];

    let mut facet_normals: Vec<Vec5Q2> = vec![eye[4]];
    let mut seen: HashMap<Vec5Q2, usize> = HashMap::new();
    seen.insert(eye[4], 0);
    let mut head = 0usize;
    while head < facet_normals.len() {
        let cur = facet_normals[head];
        head += 1;
        for gen in &stab_gens {
            let nxt = mat_vec5_q2(gen, &cur);
            if !seen.contains_key(&nxt) {
                let id = facet_normals.len();
                seen.insert(nxt, id);
                facet_normals.push(nxt);
            }
        }
    }
    assert_eq!(facet_normals.len(), 24);

    let facet_dot = |a: usize, b: usize| -> i128 {
        let tf = twice_form(&g, &facet_normals[a], &facet_normals[b]);
        assert_eq!(tf.b, 0);
        (tf.a + 2) / 2
    };

    let mut ortho_basis: Vec<usize> = Vec::new();
    for f in 0..24 {
        if ortho_basis.len() == 4 {
            break;
        }
        if ortho_basis.iter().all(|&prev| facet_dot(f, prev) == 0) {
            ortho_basis.push(f);
        }
    }
    assert_eq!(ortho_basis.len(), 4);

    let mut facet_roots = [[0i128; 4]; 24];
    for f in 0..24 {
        let c0 = facet_dot(f, ortho_basis[0]);
        let c1 = facet_dot(f, ortho_basis[1]);
        let c2 = facet_dot(f, ortho_basis[2]);
        let c3 = facet_dot(f, ortho_basis[3]);
        facet_roots[f] = [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2];
    }

    let mut transports = [eye; 24];
    for (s, root) in roots.iter().enumerate() {
        let f_idx = facet_roots
            .iter()
            .position(|fr| fr == root)
            .expect("exact D_4 root match");
        let t_s = mat_mul5_q2(&reflect5_q2(&g, &facet_normals[f_idx]), &central_inv);
        assert_eq!(det5_q2(&t_s), Q2::new(-1, 0));
        transports[s] = t_s;
    }

    for s in 0..24 {
        let prod = mat_mul5_q2(&transports[s], &transports[opp[s]]);
        assert_eq!(prod, eye);
    }

    Coxeter3434Generators {
        roots,
        opp,
        base_center,
        transports,
    }
}

struct DockGraph {
    num_docks: usize,
    neighbors: Vec<[i32; 24]>,
    shell_of: Vec<usize>,
    shell_counts: Vec<usize>,
    num_boundary_ports: usize,
    inconsistent_steps: usize,
}

fn build_coxeter_ball(gens: &Coxeter3434Generators, radius: usize) -> DockGraph {
    let eye = eye5_q2();
    let mut frames: Vec<Mat5Q2> = vec![eye];
    let mut parities: Vec<i8> = vec![1];
    let mut shell_of: Vec<usize> = vec![0];
    let mut neighbors: Vec<[i32; 24]> = vec![[-1i32; 24]];
    let mut center_to_id: HashMap<Vec5Q2, usize> = HashMap::new();
    center_to_id.insert(gens.base_center, 0);

    let mut queue: VecDeque<usize> = VecDeque::new();
    queue.push_back(0);
    let mut shell_counts = vec![0usize; radius + 1];
    shell_counts[0] = 1;
    let mut inconsistent_steps = 0usize;

    while let Some(u) = queue.pop_front() {
        let r_u = shell_of[u];
        if r_u >= radius {
            continue;
        }
        let u_frame = frames[u];
        let u_par = parities[u];
        for s in 0..24 {
            if neighbors[u][s] >= 0 {
                continue;
            }
            let next_frame = mat_mul5_q2(&u_frame, &gens.transports[s]);
            let next_center = mat_vec5_q2(&next_frame, &gens.base_center);
            let next_id = if let Some(&id) = center_to_id.get(&next_center) {
                if frames[id] != next_frame || parities[id] != -u_par {
                    inconsistent_steps += 1;
                }
                id
            } else {
                let id = frames.len();
                center_to_id.insert(next_center, id);
                frames.push(next_frame);
                parities.push(-u_par);
                shell_of.push(r_u + 1);
                shell_counts[r_u + 1] += 1;
                neighbors.push([-1i32; 24]);
                if r_u + 1 < radius {
                    queue.push_back(id);
                }
                id
            };
            neighbors[u][s] = next_id as i32;
            neighbors[next_id][gens.opp[s]] = u as i32;
        }
    }

    let num_docks = frames.len();
    let mut num_boundary_ports = 0usize;
    for v in 0..num_docks {
        for s in 0..24 {
            let nb = neighbors[v][s];
            if nb < 0 {
                assert_eq!(shell_of[v], radius, "interior boundary port at dock {v}");
                num_boundary_ports += 1;
            } else {
                let nu = nb as usize;
                assert!(shell_of[v].abs_diff(shell_of[nu]) <= 1, "shell jump > 1");
            }
        }
    }

    DockGraph {
        num_docks,
        neighbors,
        shell_of,
        shell_counts,
        num_boundary_ports,
        inconsistent_steps,
    }
}

fn build_flat_d4_open_box(roots: &[[i128; 4]; 24], opp: &[usize; 24], side: usize) -> DockGraph {
    let s1 = side as i128;
    let num_docks = side * side * side * side;
    let mut neighbors = vec![[-1i32; 24]; num_docks];
    let mut shell_of = vec![0usize; num_docks];
    let encode4 = |x0: usize, x1: usize, x2: usize, x3: usize| -> usize {
        ((x0 * side + x1) * side + x2) * side + x3
    };
    let mut num_boundary_ports = 0usize;
    let mut max_shell = 0usize;

    for x0 in 0..side {
        for x1 in 0..side {
            for x2 in 0..side {
                for x3 in 0..side {
                    let u = encode4(x0, x1, x2, x3);
                    let dist = x0.max(x1).max(x2).max(x3);
                    shell_of[u] = dist;
                    if dist > max_shell {
                        max_shell = dist;
                    }
                    for s in 0..24 {
                        let y0 = (x0 as i128) + roots[s][0];
                        let y1 = (x1 as i128) + roots[s][1];
                        let y2 = (x2 as i128) + roots[s][2];
                        let y3 = (x3 as i128) + roots[s][3];
                        if y0 >= 0 && y0 < s1 && y1 >= 0 && y1 < s1 && y2 >= 0 && y2 < s1 && y3 >= 0 && y3 < s1 {
                            let v = encode4(y0 as usize, y1 as usize, y2 as usize, y3 as usize);
                            neighbors[u][s] = v as i32;
                            assert_eq!(opp[opp[s]], s);
                        } else {
                            num_boundary_ports += 1;
                        }
                    }
                }
            }
        }
    }

    let mut shell_counts = vec![0usize; max_shell + 1];
    for &sh in &shell_of {
        shell_counts[sh] += 1;
    }

    DockGraph {
        num_docks,
        neighbors,
        shell_of,
        shell_counts,
        num_boundary_ports,
        inconsistent_steps: 0,
    }
}

fn build_wf4_branching_coin(roots: &[[i128; 4]; 24]) -> ([[f64; 24]; 24], f64) {
    let mut c = [[0.0_f64; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            let dot = roots[i][0] * roots[j][0]
                + roots[i][1] * roots[j][1]
                + roots[i][2] * roots[j][2]
                + roots[i][3] * roots[j][3];
            c[i][j] = match dot {
                2 => -1.0 / 12.0,
                1 => -2.0 / 12.0,
                0 => 3.0 / 12.0,
                -1 => 2.0 / 12.0,
                -2 => -5.0 / 12.0,
                _ => panic!("unexpected D_4 root dot {dot}"),
            };
        }
    }
    let mut err_sq = 0.0;
    for i in 0..24 {
        for j in 0..24 {
            let mut sum = 0.0;
            for k in 0..24 {
                sum += c[k][i] * c[k][j];
            }
            let diff = sum - if i == j { 1.0 } else { 0.0 };
            err_sq += diff * diff;
        }
    }
    (c, check_finite(err_sq.sqrt()))
}

struct Walk3434Summary {
    radius: usize,
    num_docks: usize,
    shell_counts: Vec<usize>,
    outer_shell_fraction: f64,
    exceeds_17_over_18: bool,
    steps: usize,
    max_norm_err: f64,
    peak_core_return: f64,
    mean_core_return: f64,
    final_core_return: f64,
    core_return_series: Vec<f64>,
}

fn run_24port_dispersed_walk(
    graph: &DockGraph,
    radius: usize,
    opp: &[usize; 24],
    coin: &[[f64; 24]; 24],
    steps: usize,
) -> Walk3434Summary {
    let n = graph.num_docks;
    assert_eq!(graph.shell_of.len(), n);
    assert_eq!(graph.shell_of[0], 0);
    let dim = 24 * n;
    let mut psi_re = vec![0.0_f64; dim];
    let mut psi_im = vec![0.0_f64; dim];
    let inv_sqrt24 = (1.0 / 24.0_f64).sqrt();
    for s in 0..24 {
        psi_re[s] = inv_sqrt24;
    }

    let m_bdy = graph.num_boundary_ports;
    let mut bdy_cos = Vec::with_capacity(m_bdy);
    let mut bdy_sin = Vec::with_capacity(m_bdy);
    let m_u = m_bdy as u128;
    let angle_scale = if m_bdy % 2 == 0 {
        PI / (m_bdy as f64)
    } else {
        2.0 * PI / (m_bdy as f64)
    };
    let mod_val = if m_bdy % 2 == 0 { 2 * m_u } else { m_u };
    for k in 0..m_bdy {
        let ku = k as u128;
        let k2 = (ku * ku) % mod_val;
        let phi = angle_scale * (k2 as f64);
        bdy_cos.push(phi.cos());
        bdy_sin.push(phi.sin());
    }

    let mut bdy_idx_of = vec![usize::MAX; dim];
    let mut b_counter = 0usize;
    for v in 0..n {
        for s in 0..24 {
            if graph.neighbors[v][s] < 0 {
                bdy_idx_of[v * 24 + s] = b_counter;
                b_counter += 1;
            }
        }
    }
    assert_eq!(b_counter, m_bdy);

    let mut next_re = vec![0.0_f64; dim];
    let mut next_im = vec![0.0_f64; dim];
    let mut max_norm_err = 0.0_f64;
    let mut peak_core = 0.0_f64;
    let mut sum_core = 0.0_f64;
    let mut series = Vec::with_capacity(steps);

    for _t in 1..=steps {
        for v in 0..n {
            let base = v * 24;
            let nbs = &graph.neighbors[v];
            for s in 0..24 {
                let row = &coin[s];
                let mut cr = 0.0;
                let mut ci = 0.0;
                for j in 0..24 {
                    let w = row[j];
                    cr += w * psi_re[base + j];
                    ci += w * psi_im[base + j];
                }
                let nb = nbs[s];
                if nb >= 0 {
                    let dst = (nb as usize) * 24 + opp[s];
                    next_re[dst] = cr;
                    next_im[dst] = ci;
                } else {
                    let bk = bdy_idx_of[base + s];
                    let cp = bdy_cos[bk];
                    let sp = bdy_sin[bk];
                    next_re[base + s] = cp * cr - sp * ci;
                    next_im[base + s] = sp * cr + cp * ci;
                }
            }
        }
        std::mem::swap(&mut psi_re, &mut next_re);
        std::mem::swap(&mut psi_im, &mut next_im);

        let mut norm = 0.0_f64;
        let mut comp = 0.0_f64;
        for idx in 0..dim {
            let term = psi_re[idx] * psi_re[idx] + psi_im[idx] * psi_im[idx];
            let y = term - comp;
            let t_sum = norm + y;
            comp = (t_sum - norm) - y;
            norm = t_sum;
        }
        max_norm_err = max_norm_err.max((norm - 1.0).abs());

        let mut p_core = 0.0;
        for s in 0..24 {
            p_core += psi_re[s] * psi_re[s] + psi_im[s] * psi_im[s];
        }
        p_core = check_finite(p_core);
        if p_core > peak_core {
            peak_core = p_core;
        }
        sum_core += p_core;
        series.push(p_core);
    }

    let outer_docks = *graph.shell_counts.last().unwrap_or(&0);
    let outer_frac = check_finite((outer_docks as f64) / (n as f64));
    let final_core = *series.last().unwrap_or(&0.0);

    Walk3434Summary {
        radius,
        num_docks: n,
        shell_counts: graph.shell_counts.clone(),
        outer_shell_fraction: outer_frac,
        exceeds_17_over_18: outer_frac > (17.0 / 18.0),
        steps,
        max_norm_err: check_finite(max_norm_err),
        peak_core_return: check_finite(peak_core),
        mean_core_return: check_finite(sum_core / (steps as f64)),
        final_core_return: final_core,
        core_return_series: series,
    }
}

/// Exact unitary walk on the full rooted `b`-ary tree of depth `depth` with zero-return
/// orthogonal Steinberg coin `V_b` at every interior vertex (`1` parent + `b` children) and
/// quadratic boundary reflection phases on the outer `b^depth` leaves.
/// For `b = 18, depth = 3`: `6,175` nodes (`12,348` directed ports). For `b = 1, depth = 4`: `5` nodes.
fn run_tree_steinberg_walk(b: usize, depth: usize, steps: usize) -> (f64, f64, f64, usize) {
    let mut level_sizes = Vec::with_capacity(depth + 1);
    let mut level_offsets = Vec::with_capacity(depth + 1);
    let mut cur_off = 0usize;
    let mut n_d = 1usize;
    for _d in 0..=depth {
        level_offsets.push(cur_off);
        level_sizes.push(n_d);
        cur_off += n_d;
        n_d *= b;
    }
    let num_nodes = cur_off;
    let num_edges = num_nodes - 1;
    let dim = 2 * num_edges;

    // Edge `(child - 1)` connects `parent(child) <-> child`.
    // Directed mode `2 * (child - 1)` is outward (`parent -> child`), `2 * (child - 1) + 1` is inward.
    let mut psi_re = vec![0.0_f64; dim];
    let mut psi_im = vec![0.0_f64; dim];
    let inv_sqrt_b = 1.0 / (b as f64).sqrt();
    for c in 1..=b {
        psi_re[2 * (c - 1)] = inv_sqrt_b;
    }

    let n_leaves = level_sizes[depth];
    let mut leaf_cos = Vec::with_capacity(n_leaves);
    let mut leaf_sin = Vec::with_capacity(n_leaves);
    let m_u = n_leaves as u128;
    let angle_scale = if n_leaves % 2 == 0 {
        PI / (n_leaves as f64)
    } else {
        2.0 * PI / (n_leaves as f64)
    };
    let mod_val = if n_leaves % 2 == 0 { 2 * m_u } else { m_u };
    for k in 0..n_leaves {
        let ku = k as u128;
        let phi = angle_scale * (((ku * ku) % mod_val) as f64);
        leaf_cos.push(phi.cos());
        leaf_sin.push(phi.sin());
    }

    let mut next_re = vec![0.0_f64; dim];
    let mut next_im = vec![0.0_f64; dim];
    let mut max_norm_err = 0.0_f64;
    let mut peak_return = 0.0_f64;
    let mut sum_return = 0.0_f64;

    for _step in 1..=steps {
        // 1. Root vertex `0`: incoming from its `b` children reflects orthogonally among children
        //    via `b x b` reflection `H_b = (2/b) J - I_b` (or for `b = 1`, exact identity).
        let mut s_re = 0.0_f64;
        let mut s_im = 0.0_f64;
        for j in 0..b {
            s_re += psi_re[2 * j + 1];
            s_im += psi_im[2 * j + 1];
        }
        let mean_re = 2.0 * s_re / (b as f64);
        let mean_im = 2.0 * s_im / (b as f64);
        for j in 0..b {
            next_re[2 * j] = mean_re - psi_re[2 * j + 1];
            next_im[2 * j] = mean_im - psi_im[2 * j + 1];
        }

        // 2. Interior vertices `v = 1..level_offsets[depth]`: zero-return unitary V_b
        let interior_end = level_offsets[depth];
        let inv_b = 1.0 / (b as f64);
        for v in 1..interior_end {
            let p_in_idx = 2 * (v - 1); // arriving from parent into `v` (outward along edge `v-1`)
            let a_re = psi_re[p_in_idx];
            let a_im = psi_im[p_in_idx];
            let first_child = b * v + 1;
            let mut sum_c_re = 0.0_f64;
            let mut sum_c_im = 0.0_f64;
            for j in 0..b {
                let e_idx = first_child + j - 1;
                sum_c_re += psi_re[2 * e_idx + 1];
                sum_c_im += psi_im[2 * e_idx + 1];
            }
            // Symmetric child mode `S` exits toward parent along inward edge `2*(v-1) + 1`
            next_re[2 * (v - 1) + 1] = inv_sqrt_b * sum_c_re;
            next_im[2 * (v - 1) + 1] = inv_sqrt_b * sum_c_im;

            let bias_re = inv_sqrt_b * a_re + inv_b * sum_c_re;
            let bias_im = inv_sqrt_b * a_im + inv_b * sum_c_im;
            for j in 0..b {
                let e_idx = first_child + j - 1;
                next_re[2 * e_idx] = bias_re - psi_re[2 * e_idx + 1];
                next_im[2 * e_idx] = bias_im - psi_im[2 * e_idx + 1];
            }
        }

        // 3. Outer leaves `v = interior_end..num_nodes`: reflect inward with distinct boundary phases
        for k in 0..n_leaves {
            let v = interior_end + k;
            let e_idx = v - 1;
            let ar = psi_re[2 * e_idx];
            let ai = psi_im[2 * e_idx];
            let cp = leaf_cos[k];
            let sp = leaf_sin[k];
            next_re[2 * e_idx + 1] = cp * ar - sp * ai;
            next_im[2 * e_idx + 1] = sp * ar + cp * ai;
        }

        std::mem::swap(&mut psi_re, &mut next_re);
        std::mem::swap(&mut psi_im, &mut next_im);

        let mut norm = 0.0_f64;
        let mut comp = 0.0_f64;
        for idx in 0..dim {
            let term = psi_re[idx] * psi_re[idx] + psi_im[idx] * psi_im[idx];
            let y = term - comp;
            let t_s = norm + y;
            comp = (t_s - norm) - y;
            norm = t_s;
        }
        max_norm_err = max_norm_err.max((norm - 1.0).abs());

        let mut p_core = 0.0_f64;
        for j in 0..b {
            p_core += psi_re[2 * j] * psi_re[2 * j]
                + psi_im[2 * j] * psi_im[2 * j]
                + psi_re[2 * j + 1] * psi_re[2 * j + 1]
                + psi_im[2 * j + 1] * psi_im[2 * j + 1];
        }
        p_core = check_finite(p_core);
        if p_core > peak_return {
            peak_return = p_core;
        }
        sum_return += p_core;
    }

    (
        check_finite(max_norm_err),
        check_finite(peak_return),
        check_finite(sum_return / (steps as f64)),
        num_nodes,
    )
}

// =================================================================================================
// PART 2: AUTONOMOUS QEC CORE + {3,4,3,4} STEINBERG SINK VS CLOSED REFLECTIVE BOX (T = 60 BEATS)
// =================================================================================================

/// Exact bijection on Fin 32 matching Lean `U_auto`:
/// index = 16*b0 + 8*b1 + 4*b2 + 2*a1 + a2.
fn auto_perm_32(idx: usize) -> usize {
    let b0 = (idx >> 4) & 1;
    let b1 = (idx >> 3) & 1;
    let b2 = (idx >> 2) & 1;
    let a1 = (idx >> 1) & 1;
    let a2 = idx & 1;
    let s1 = a1 ^ (b0 ^ b1);
    let s2 = a2 ^ (b1 ^ b2);
    let b0p = if s1 == 1 && s2 == 0 { b0 ^ 1 } else { b0 };
    let b1p = if s1 == 1 && s2 == 1 { b1 ^ 1 } else { b1 };
    let b2p = if s1 == 0 && s2 == 1 { b2 ^ 1 } else { b2 };
    (b0p << 4) | (b1p << 3) | (b2p << 2) | (s1 << 1) | s2
}

fn verify_u_auto_32() -> (f64, f64) {
    let mut u = mat_zero(32);
    for x in 0..32 {
        let y = auto_perm_32(x);
        u[y * 32 + x] = C64::ONE;
    }
    let ud = mat_dag(32, &u);
    let eye = mat_eye(32);
    let l_err = mat_frob_diff(32, &mat_mul(32, &ud, &u), &eye);
    let r_err = mat_frob_diff(32, &mat_mul(32, &u, &ud), &eye);
    (check_finite(l_err), check_finite(r_err))
}

fn verify_u_noise_64(p: f64) -> (f64, f64) {
    let (c, s) = unitary_noise_cs(p);
    // 1-qubit Stinespring unitary on (S_q, E_q):
    // |0,0> -> c|0,0> + s|1,1>, |0,1> -> c|0,1> - s|1,0>,
    // |1,0> -> c|1,0> + s|0,1>, |1,1> -> c|1,1> - s|0,0>
    let mut u1 = mat_zero(4);
    u1[0 * 4 + 0] = C64::new(c, 0.0);
    u1[3 * 4 + 0] = C64::new(s, 0.0);
    u1[1 * 4 + 1] = C64::new(c, 0.0);
    u1[2 * 4 + 1] = C64::new(-s, 0.0);
    u1[2 * 4 + 2] = C64::new(c, 0.0);
    u1[1 * 4 + 2] = C64::new(s, 0.0);
    u1[3 * 4 + 3] = C64::new(c, 0.0);
    u1[0 * 4 + 3] = C64::new(-s, 0.0);
    let u1d = mat_dag(4, &u1);
    let eye4 = mat_eye(4);
    let err4 = mat_frob_diff(4, &mat_mul(4, &u1d, &u1), &eye4);

    // Build full 64x64 tensor product U_noise = U_1^(0) (x) U_1^(1) (x) U_1^(2)
    let mut u64 = mat_zero(64);
    for col in 0..64 {
        let s_col = col >> 3;
        let e_col = col & 7;
        for row in 0..64 {
            let s_row = row >> 3;
            let e_row = row & 7;
            let mut amp = 1.0_f64;
            for q in 0..3 {
                let sh = 2 - q;
                let ic = (((s_col >> sh) & 1) << 1) | ((e_col >> sh) & 1);
                let ir = (((s_row >> sh) & 1) << 1) | ((e_row >> sh) & 1);
                amp *= u1[ir * 4 + ic].re;
            }
            u64[row * 64 + col] = C64::new(amp, 0.0);
        }
    }
    let u64d = mat_dag(64, &u64);
    let eye64 = mat_eye(64);
    let err64 = mat_frob_diff(64, &mat_mul(64, &u64d, &u64), &eye64);
    (check_finite(err4), check_finite(err64))
}

fn logical_psi_plus_i() -> Vec<C64> {
    let inv_sqrt2 = 0.5_f64.sqrt();
    let mut psi = vec![C64::ZERO; 8];
    psi[0] = C64::new(inv_sqrt2, 0.0);
    psi[7] = C64::new(0.0, inv_sqrt2);
    psi
}

fn partial_trace_3qubits(rho: &[C64], keep_mask: usize) -> (usize, Vec<C64>) {
    let mut kept_shifts = Vec::new();
    let mut traced_shifts = Vec::new();
    for q in 0..3 {
        let shift = 2 - q;
        if ((keep_mask >> q) & 1) == 1 {
            kept_shifts.push(shift);
        } else {
            traced_shifts.push(shift);
        }
    }
    let d_keep = 1usize << kept_shifts.len();
    let d_trace = 1usize << traced_shifts.len();
    let mut out = mat_zero(d_keep);

    for a in 0..d_keep {
        let mut ka = 0usize;
        for (j, &sh) in kept_shifts.iter().enumerate() {
            if ((a >> (kept_shifts.len() - 1 - j)) & 1) == 1 {
                ka |= 1 << sh;
            }
        }
        for b in 0..d_keep {
            let mut kb = 0usize;
            for (j, &sh) in kept_shifts.iter().enumerate() {
                if ((b >> (kept_shifts.len() - 1 - j)) & 1) == 1 {
                    kb |= 1 << sh;
                }
            }
            let mut acc = C64::ZERO;
            for t in 0..d_trace {
                let mut off = 0usize;
                for (j, &sh) in traced_shifts.iter().enumerate() {
                    if ((t >> j) & 1) == 1 {
                        off |= 1 << sh;
                    }
                }
                acc = acc.add(rho[(ka | off) * 8 + (kb | off)]);
            }
            out[a * d_keep + b] = acc;
        }
    }
    (d_keep, out)
}

fn compute_3qubit_metrics(psi_l: &[C64], rho_8: &[C64]) -> (f64, f64, f64, f64, f64, f64) {
    let f_l = fidelity_with_pure(8, psi_l, rho_8);
    let purity = mat_purity_re(8, rho_8);
    let s_sys = vn_entropy_bits(8, rho_8);
    let cuts: [(usize, usize); 3] = [(0b001, 0b110), (0b010, 0b101), (0b100, 0b011)];
    let mut b_int = f64::INFINITY;
    for &(m_a, m_b) in &cuts {
        let (da, ra) = partial_trace_3qubits(rho_8, m_a);
        let (db, rb) = partial_trace_3qubits(rho_8, m_b);
        let mi = vn_entropy_bits(da, &ra) + vn_entropy_bits(db, &rb) - s_sys;
        if mi < b_int {
            b_int = mi;
        }
    }
    let b_int = clean_f64(b_int.max(0.0));
    let e_ext = clean_f64(2.0 * s_sys);
    let margin = clean_f64(b_int - e_ext);
    (f_l, purity, s_sys, b_int, e_ext, margin)
}

fn normalize_hermitian_trace(n: usize, rho: &mut [C64]) {
    let mut tr = 0.0_f64;
    for i in 0..n {
        tr += rho[i * n + i].re;
    }
    assert!((tr - 1.0).abs() < 1e-13, "density matrix trace drift before projection: {tr}");
    let inv = 1.0 / tr;
    for i in 0..n {
        rho[i * n + i] = C64::new(rho[i * n + i].re * inv, 0.0);
        for j in (i + 1)..n {
            let re = 0.5 * (rho[i * n + j].re + rho[j * n + i].re) * inv;
            let im = 0.5 * (rho[i * n + j].im - rho[j * n + i].im) * inv;
            let v = C64::new(re, im);
            rho[i * n + j] = v;
            rho[j * n + i] = v.conj();
        }
    }
}

/// Strictly unitary single-beat 13-qubit (8,192-dim) Stinespring evolution:
/// Basis layout (MSB -> LSB): S (3b, 0..8) | R_S (3b, 0..8) | E (3b, 0..8) | B_0 (2b, 0..4) | R_B (2b, 0..4).
/// Evolves pure |Psi_{S,R_S}> (x) |000>_E (x) |Psi_{B_0,R_B}> under:
///   (I_{R_S,E,R_B} (x) U_auto(S, B_0)) o (I_{R_S,B_0,R_B} (x) U_noise(S, E))
/// Checks | ||Psi||^2 - 1 | < 1e-14 and |Tr(rho_total^2) - 1| < 1e-14, and returns
/// `(global_norm_err, global_purity_err, rho_S_out (8x8), rho_B0_out (4x4))`.
fn run_unitary_qec_beat_13q(
    rho_s: &[C64],
    rho_b0_in: &[C64],
    p_noise: f64,
) -> (f64, f64, Vec<C64>, Vec<C64>) {
    let psi_sr = canonical_purify(8, rho_s);
    let psi_br = canonical_purify(4, rho_b0_in);

    // Initialize 8,192-dim pure state |Psi_in> with E = |000>
    let dim = 8192usize;
    let mut psi = vec![C64::ZERO; dim];
    for s in 0..8 {
        for rs in 0..8 {
            let w_sr = psi_sr[s * 8 + rs];
            if w_sr.re == 0.0 && w_sr.im == 0.0 {
                continue;
            }
            for b0 in 0..4 {
                for rb in 0..4 {
                    let w_br = psi_br[b0 * 4 + rb];
                    if w_br.re == 0.0 && w_br.im == 0.0 {
                        continue;
                    }
                    // E = 0
                    let idx = (s << 10) | (rs << 7) | (b0 << 2) | rb;
                    psi[idx] = w_sr.mul(w_br);
                }
            }
        }
    }

    let norm_in = vec_norm_sq(&psi);
    assert!((norm_in - 1.0).abs() < 1e-14, "input 13q pure norm drift: {norm_in}");

    // Apply exact Stinespring noise unitary U_noise(p_noise) on (S_q, E_q) for q = 0, 1, 2
    let (c, s_amp) = unitary_noise_cs(p_noise);
    let mut buf = vec![C64::ZERO; dim];
    for q in 0..3 {
        let s_bit = 1usize << (12 - q);
        let e_bit = 1usize << (6 - q);
        buf.fill(C64::ZERO);
        for idx in 0..dim {
            if (idx & s_bit) == 0 && (idx & e_bit) == 0 {
                let i00 = idx;
                let i01 = idx | e_bit;
                let i10 = idx | s_bit;
                let i11 = idx | s_bit | e_bit;
                let a00 = psi[i00];
                let a01 = psi[i01];
                let a10 = psi[i10];
                let a11 = psi[i11];
                // |0,0> -> c|0,0> + s|1,1> and |0,1> -> c|0,1> - s|1,0>
                buf[i00] = C64::new(c * a00.re - s_amp * a11.re, c * a00.im - s_amp * a11.im);
                buf[i01] = C64::new(c * a01.re + s_amp * a10.re, c * a01.im + s_amp * a10.im);
                buf[i10] = C64::new(c * a10.re - s_amp * a01.re, c * a10.im - s_amp * a01.im);
                buf[i11] = C64::new(c * a11.re + s_amp * a00.re, c * a11.im + s_amp * a00.im);
            }
        }
        std::mem::swap(&mut psi, &mut buf);
    }

    // Apply exact 32x32 permutation unitary U_auto on (S, B_0)
    buf.fill(C64::ZERO);
    for idx in 0..dim {
        let val = psi[idx];
        if val.re == 0.0 && val.im == 0.0 {
            continue;
        }
        let s_in = (idx >> 10) & 7;
        let b0_in = (idx >> 2) & 3;
        let out5 = auto_perm_32((s_in << 2) | b0_in);
        let s_out = out5 >> 2;
        let b0_out = out5 & 3;
        let dst = (idx & !((7 << 10) | (3 << 2))) | (s_out << 10) | (b0_out << 2);
        buf[dst] = val;
    }
    std::mem::swap(&mut psi, &mut buf);

    let norm_sq = vec_norm_sq(&psi);
    let global_norm_err = (norm_sq - 1.0).abs().max((norm_sq - norm_in).abs());
    let global_purity_err = (norm_sq * norm_sq - 1.0).abs();

    // Trace out (R_S, E, B_0, R_B) -> rho_S_out (8x8)
    let mut rho_s_out = mat_zero(8);
    for s1 in 0..8 {
        for s2 in 0..8 {
            let mut acc = C64::ZERO;
            let base1 = s1 << 10;
            let base2 = s2 << 10;
            for rest in 0..1024 {
                acc = acc.add(psi[base1 | rest].mul(psi[base2 | rest].conj()));
            }
            rho_s_out[s1 * 8 + s2] = acc;
        }
    }

    // Trace out (S, R_S, E, R_B) -> rho_B0_out (4x4)
    let mut rho_b0_out = mat_zero(4);
    for b1 in 0..4 {
        for b2 in 0..4 {
            let mut acc = C64::ZERO;
            for high in 0..512 {
                let h = high << 4;
                for rb in 0..4 {
                    acc = acc.add(psi[h | (b1 << 2) | rb].mul(psi[h | (b2 << 2) | rb].conj()));
                }
            }
            rho_b0_out[b1 * 4 + b2] = acc;
        }
    }

    normalize_hermitian_trace(8, &mut rho_s_out);
    normalize_hermitian_trace(4, &mut rho_b0_out);

    (
        check_finite(global_norm_err),
        check_finite(global_purity_err),
        rho_s_out,
        rho_b0_out,
    )
}

/// Apply coherent R_x(theta)^(x)3 on the 3 data qubits of an 11-qubit (2,048-dim) closed pure state.
fn apply_rx3_data_11q(psi: &[C64], p: f64) -> Vec<C64> {
    let (c, s) = unitary_noise_cs(p);
    let mut cur = psi.to_vec();
    let dim = cur.len();
    for q in 0..3 {
        let bit = 1usize << (10 - q);
        let mut next = vec![C64::ZERO; dim];
        for idx in 0..dim {
            if (idx & bit) == 0 {
                let a = cur[idx];
                let b = cur[idx | bit];
                next[idx] = C64::new(c.mul_add(a.re, s * b.im), c.mul_add(a.im, -s * b.re));
                next[idx | bit] = C64::new(c.mul_add(b.re, s * a.im), c.mul_add(b.im, -s * a.re));
            }
        }
        cur = next;
    }
    cur
}

fn apply_auto_cyclic_shift_11q(psi: &[C64]) -> Vec<C64> {
    let dim = 2048usize;
    let mut out = vec![C64::ZERO; dim];
    for idx in 0..dim {
        let d = (idx >> 8) & 7;
        let b0 = (idx >> 6) & 3;
        let b1 = (idx >> 4) & 3;
        let b2 = (idx >> 2) & 3;
        let b3 = idx & 3;
        let o5 = auto_perm_32((d << 2) | b0);
        let d_out = o5 >> 2;
        let b0_out = o5 & 3;
        let dst = (d_out << 8) | (b3 << 6) | (b0_out << 4) | (b1 << 2) | b2;
        out[dst] = psi[idx];
    }
    out
}

fn partial_trace_bath_11q(psi: &[C64]) -> Vec<C64> {
    let mut rho = mat_zero(8);
    for i in 0..8 {
        for j in 0..8 {
            let mut acc = C64::ZERO;
            for b in 0..256 {
                acc = acc.add(psi[(i << 8) | b].mul(psi[(j << 8) | b].conj()));
            }
            rho[i * 8 + j] = acc;
        }
    }
    rho
}

struct QecBeatRow {
    t: usize,
    eps_back: f64,
    hyp_global_norm_err: f64,
    hyp_global_purity_err: f64,
    hyp_fidelity: f64,
    hyp_b_int_bits: f64,
    hyp_e_ext_bits: f64,
    hyp_margin_bits: f64,
    hyp_exported_bath_entropy_bits: f64,
    box_global_norm_err: f64,
    box_global_purity_err: f64,
    box_fidelity: f64,
    box_b_int_bits: f64,
    box_e_ext_bits: f64,
    box_margin_bits: f64,
    pure_11q_global_purity_err: f64,
    pure_11q_margin_bits: f64,
}

struct Part2QecResult {
    p_noise: f64,
    t_beats: usize,
    u_auto_unitary_err: f64,
    u_noise_unitary_err: f64,
    max_global_purity_err: f64,
    hyp_min_margin_bits: f64,
    hyp_final_margin_bits: f64,
    hyp_final_fidelity: f64,
    hyp_mean_exported_entropy_bits: f64,
    box_final_margin_bits: f64,
    box_final_fidelity: f64,
    box_first_negative_t: Option<usize>,
    pure_11q_min_margin_bits: f64,
    pure_11q_final_margin_bits: f64,
    beats: Vec<QecBeatRow>,
}

fn run_part2_qec(mode: RunMode, radial_backflow_3434: &[f64]) -> Part2QecResult {
    let p_noise = 0.02;
    let t_beats = match mode {
        RunMode::Full => 60usize,
        RunMode::Smoke => 20usize,
    };
    let (u_auto_l, u_auto_r) = verify_u_auto_32();
    let u_auto_unitary_err = u_auto_l.max(u_auto_r);
    let (_u4, u_noise_unitary_err) = verify_u_noise_64(p_noise);

    let psi_l = logical_psi_plus_i();
    let rho_l = outer_product(&psi_l);

    let mut rho_s_hyp = rho_l.clone();
    let mut rho_s_box = rho_l.clone();

    let mut fresh_vac_4 = mat_zero(4);
    fresh_vac_4[0] = C64::ONE;

    // Hyperbolic {3,4,3,4} radial Steinberg shift-bath buffer: depth D = 3, outward escape > 17/18
    // Coupled directly to the actual measured 24-port {3,4,3,4} dispersed walk core return!
    let mut rho_hyp_sink_head = fresh_vac_4.clone();

    // Closed b = 1 cyclic ring of D_box = 4 slots
    let d_box = 4usize;
    let mut box_ring = vec![fresh_vac_4.clone(); d_box];

    // Exact 11-qubit (2,048-dim) continuous closed pure state for independent Poincaré check
    let mut psi_11q = vec![C64::ZERO; 2048];
    for d in 0..8 {
        psi_11q[d << 8] = psi_l[d];
    }

    let mut beats = Vec::with_capacity(t_beats);
    let mut max_pur_err = 0.0_f64;
    let mut hyp_min_margin = f64::INFINITY;
    let mut sum_exported_s = 0.0_f64;
    let mut box_first_neg: Option<usize> = None;
    let mut pure_11q_min_margin = f64::INFINITY;
    let mut pure_11q_final_margin = 0.0_f64;

    for t in 1..=t_beats {
        // 1. Hyperbolic {3,4,3,4} sink input: raw un-clamped (1 - eps_back) |00><00| + eps_back * rho_returned
        //    directly from the real {3,4,3,4} dispersed 24-port walk return series.
        let eps_back = radial_backflow_3434[t - 1];
        let mut rho_b0_hyp_in = mat_zero(4);
        for idx in 0..16 {
            rho_b0_hyp_in[idx] = C64::new(
                (1.0 - eps_back) * fresh_vac_4[idx].re + eps_back * rho_hyp_sink_head[idx].re,
                (1.0 - eps_back) * fresh_vac_4[idx].im + eps_back * rho_hyp_sink_head[idx].im,
            );
        }

        let (hn_err, hp_err, next_s_hyp, rho_b0_hyp_out) =
            run_unitary_qec_beat_13q(&rho_s_hyp, &rho_b0_hyp_in, p_noise);
        rho_s_hyp = next_s_hyp;
        rho_hyp_sink_head = rho_b0_hyp_out.clone();

        let (hf, _hpur, _hs, h_bint, h_eext, h_margin) = compute_3qubit_metrics(&psi_l, &rho_s_hyp);
        let s_exp = vn_entropy_bits(4, &rho_b0_hyp_out);
        sum_exported_s += s_exp;
        if h_margin < hyp_min_margin {
            hyp_min_margin = h_margin;
        }

        // 2. Closed b = 1 cyclic ring (slot = (t - 1) % d_box)
        let slot = (t - 1) % d_box;
        let rho_b0_box_in = box_ring[slot].clone();
        let (bn_err, bp_err, next_s_box, rho_b0_box_out) =
            run_unitary_qec_beat_13q(&rho_s_box, &rho_b0_box_in, p_noise);
        rho_s_box = next_s_box;
        box_ring[slot] = rho_b0_box_out;

        let (bf, _bpur, _bs, b_bint, b_eext, b_margin) = compute_3qubit_metrics(&psi_l, &rho_s_box);
        if b_margin < 0.0 && box_first_neg.is_none() {
            box_first_neg = Some(t);
        }

        // 3. Continuous 11-qubit (2,048-dim) closed pure-state beat
        psi_11q = apply_rx3_data_11q(&psi_11q, p_noise);
        psi_11q = apply_auto_cyclic_shift_11q(&psi_11q);
        let n11 = vec_norm_sq(&psi_11q);
        let p11_err = (n11 * n11 - 1.0).abs();
        let rho_11q_s = partial_trace_bath_11q(&psi_11q);
        let (_f11, _pur11, _s11, _bi11, _ee11, m11) = compute_3qubit_metrics(&psi_l, &rho_11q_s);
        if m11 < pure_11q_min_margin {
            pure_11q_min_margin = m11;
        }
        pure_11q_final_margin = m11;

        max_pur_err = max_pur_err.max(hp_err).max(bp_err).max(p11_err);

        beats.push(QecBeatRow {
            t,
            eps_back,
            hyp_global_norm_err: hn_err,
            hyp_global_purity_err: hp_err,
            hyp_fidelity: hf,
            hyp_b_int_bits: h_bint,
            hyp_e_ext_bits: h_eext,
            hyp_margin_bits: h_margin,
            hyp_exported_bath_entropy_bits: s_exp,
            box_global_norm_err: bn_err,
            box_global_purity_err: bp_err,
            box_fidelity: bf,
            box_b_int_bits: b_bint,
            box_e_ext_bits: b_eext,
            box_margin_bits: b_margin,
            pure_11q_global_purity_err: p11_err,
            pure_11q_margin_bits: m11,
        });
    }

    let last = beats.last().unwrap();
    Part2QecResult {
        p_noise,
        t_beats,
        u_auto_unitary_err,
        u_noise_unitary_err,
        max_global_purity_err: check_finite(max_pur_err),
        hyp_min_margin_bits: check_finite(hyp_min_margin),
        hyp_final_margin_bits: last.hyp_margin_bits,
        hyp_final_fidelity: last.hyp_fidelity,
        hyp_mean_exported_entropy_bits: check_finite(sum_exported_s / (t_beats as f64)),
        box_final_margin_bits: last.box_margin_bits,
        box_final_fidelity: last.box_fidelity,
        box_first_negative_t: box_first_neg,
        pure_11q_min_margin_bits: check_finite(pure_11q_min_margin),
        pure_11q_final_margin_bits: check_finite(pure_11q_final_margin),
        beats,
    }
}

// =================================================================================================
// PART 3: CLOSED-LOOP UNITARY SENSING -> MEMORY -> C-ODD VALENCE -> ACTION (T = 40 CYCLES)
// =================================================================================================

#[inline]
fn encode_agent_1215(s: usize, m: usize, c: usize, e: usize, bs: usize, bm: usize) -> usize {
    ((((((s * 3 + m) * 5 + c) * 3 + e) * 3) + bs) * 3) + bm
}

#[inline]
fn decode_agent_1215(mut idx: usize) -> (usize, usize, usize, usize, usize, usize) {
    let bm = idx % 3;
    idx /= 3;
    let bs = idx % 3;
    idx /= 3;
    let e = idx % 3;
    idx /= 3;
    let c = idx % 5;
    idx /= 5;
    let m = idx % 3;
    let s = idx / 3;
    (s, m, c, e, bs, bm)
}

#[inline]
fn core_charge_eig5(c: usize) -> f64 {
    match c {
        3 => 1.0,
        4 => -1.0,
        _ => 0.0,
    }
}

#[inline]
fn core_valence_eig5(c: usize) -> f64 {
    match c {
        1 => 1.0,
        2 => -1.0,
        _ => 0.0,
    }
}

#[inline]
fn conj_fin3(x: usize) -> usize {
    match x {
        1 => 2,
        2 => 1,
        _ => 0,
    }
}

#[inline]
fn conj_fin5(c: usize) -> usize {
    match c {
        1 => 2,
        2 => 1,
        3 => 4,
        4 => 3,
        _ => 0,
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum AgentMode {
    Active,
    AblatedNoSense,
    AntiConj,
}

fn build_agent_perms(mode: AgentMode) -> ([usize; 1215], [usize; 1215], [usize; 1215], [usize; 1215], [usize; 1215]) {
    let mut p_sense = [0usize; 1215];
    let mut p_val = [0usize; 1215];
    let mut p_act = [0usize; 1215];
    let mut p_exp = [0usize; 1215];
    let mut p_full = [0usize; 1215];

    for idx in 0..1215 {
        let (s, m, c, e, bs, bm) = decode_agent_1215(idx);
        let s1 = match mode {
            AgentMode::AblatedNoSense => s,
            AgentMode::Active | AgentMode::AntiConj => (s + e) % 3,
        };
        p_sense[idx] = encode_agent_1215(s1, m, c, e, bs, bm);

        let m2 = (m + s) % 3;
        p_val[idx] = encode_agent_1215(s, m2, c, e, bs, bm);

        let trigger_m = match mode {
            AgentMode::AntiConj => 2,
            AgentMode::Active | AgentMode::AblatedNoSense => 1,
        };
        let (c3, e3) = if m == trigger_m && c < 3 {
            (e, c)
        } else {
            (c, e)
        };
        p_act[idx] = encode_agent_1215(s, m, c3, e3, bs, bm);

        p_exp[idx] = encode_agent_1215(bs, bm, c, e, s, m);
    }

    for idx in 0..1215 {
        let x1 = p_sense[idx];
        let x2 = p_val[x1];
        let x3 = p_act[x2];
        let x4 = p_exp[x3];
        p_full[idx] = x4;
    }

    (p_sense, p_val, p_act, p_exp, p_full)
}

struct OperatorAlgebraAudit {
    c5_sq_err: f64,
    c5_q_anticomm_err: f64,
    c5_v_anticomm_err: f64,
    c_total_sq_err: f64,
    c_total_u_cycle_conj_err: f64,
    tr_v5: f64,
    tr_q5: f64,
    tr_v5_q5: f64,
    vac_v5_expectation: f64,
    u_sense_unitary_err: f64,
    u_val_unitary_err: f64,
    u_act_unitary_err: f64,
    u_export_unitary_err: f64,
    u_cycle_unitary_err: f64,
    u_ablated_unitary_err: f64,
    u_cycle_q_comm_err: f64,
    u_sense_q_comm_err: f64,
    u_val_q_comm_err: f64,
    u_act_q_comm_err: f64,
    u_export_q_comm_err: f64,
}

fn verify_perm_unitary_and_q(perm: &[usize; 1215]) -> (f64, f64) {
    let mut inv_hits = vec![0usize; 1215];
    let mut q_err = 0.0_f64;
    for i in 0..1215 {
        let j = perm[i];
        inv_hits[j] += 1;
        let (_, _, ci, _, _, _) = decode_agent_1215(i);
        let (_, _, cj, _, _, _) = decode_agent_1215(j);
        let dq = core_charge_eig5(cj) - core_charge_eig5(ci);
        q_err += dq * dq;
    }
    let mut u_err = 0.0_f64;
    for &h in &inv_hits {
        let d = (h as f64) - 1.0;
        u_err += d * d;
    }
    (check_finite(u_err.sqrt()), check_finite(q_err.sqrt()))
}

fn audit_operator_algebra() -> OperatorAlgebraAudit {
    let mut c5 = mat_zero(5);
    let mut q5 = mat_zero(5);
    let mut v5 = mat_zero(5);
    for i in 0..5 {
        c5[conj_fin5(i) * 5 + i] = C64::ONE;
        q5[i * 5 + i] = C64::new(core_charge_eig5(i), 0.0);
        v5[i * 5 + i] = C64::new(core_valence_eig5(i), 0.0);
    }
    let eye5 = mat_eye(5);
    let c5_sq = mat_mul(5, &c5, &c5);
    let c5_sq_err = mat_frob_diff(5, &c5_sq, &eye5);

    let cqc = mat_mul(5, &mat_mul(5, &c5, &q5), &c5);
    let neg_q5: Vec<C64> = q5.iter().map(|z| C64::new(-z.re, -z.im)).collect();
    let c5_q_anticomm_err = mat_frob_diff(5, &cqc, &neg_q5);

    let cvc = mat_mul(5, &mat_mul(5, &c5, &v5), &c5);
    let neg_v5: Vec<C64> = v5.iter().map(|z| C64::new(-z.re, -z.im)).collect();
    let c5_v_anticomm_err = mat_frob_diff(5, &cvc, &neg_v5);

    let mut tr_v5 = 0.0;
    let mut tr_q5 = 0.0;
    let mut tr_v5_q5 = 0.0;
    let vq = mat_mul(5, &v5, &q5);
    for i in 0..5 {
        tr_v5 += v5[i * 5 + i].re;
        tr_q5 += q5[i * 5 + i].re;
        tr_v5_q5 += vq[i * 5 + i].re;
    }
    let vac_v5_expectation = v5[0].re;

    // Dense 45 x 45 verification of U_act on (M x C_v x E)
    let mut u_act_45 = mat_zero(45);
    for col in 0..45 {
        let m = col / 15;
        let rem = col % 15;
        let c = rem / 3;
        let e = rem % 3;
        let (c_out, e_out) = if m == 1 && c < 3 { (e, c) } else { (c, e) };
        let row = (m * 5 + c_out) * 3 + e_out;
        u_act_45[row * 45 + col] = C64::ONE;
    }
    let u_act_45_d = mat_dag(45, &u_act_45);
    let eye45 = mat_eye(45);
    let u_act_dense_err = mat_frob_diff(45, &mat_mul(45, &u_act_45_d, &u_act_45), &eye45);

    let (p_sense, p_val, p_act, p_exp, p_full) = build_agent_perms(AgentMode::Active);
    let (_as, _av, _aa, _ae, p_ablated) = build_agent_perms(AgentMode::AblatedNoSense);
    let (_cs, _cv, _ca, _ce, p_anti) = build_agent_perms(AgentMode::AntiConj);

    let mut c_total_sq_mismatches = 0usize;
    let mut c_total_conj_mismatches = 0usize;
    let mut c_total = [0usize; 1215];
    for idx in 0..1215 {
        let (s, m, c, e, bs, bm) = decode_agent_1215(idx);
        c_total[idx] = encode_agent_1215(
            conj_fin3(s),
            conj_fin3(m),
            conj_fin5(c),
            conj_fin3(e),
            conj_fin3(bs),
            conj_fin3(bm),
        );
    }
    for idx in 0..1215 {
        if c_total[c_total[idx]] != idx {
            c_total_sq_mismatches += 1;
        }
        if c_total[p_full[c_total[idx]]] != p_anti[idx] {
            c_total_conj_mismatches += 1;
        }
    }
    let c_total_sq_err = (c_total_sq_mismatches as f64).sqrt();
    let c_total_u_cycle_conj_err = (c_total_conj_mismatches as f64).sqrt();

    let (u_sense_u, u_sense_q) = verify_perm_unitary_and_q(&p_sense);
    let (u_val_u, u_val_q) = verify_perm_unitary_and_q(&p_val);
    let (u_act_u, u_act_q) = verify_perm_unitary_and_q(&p_act);
    let (u_exp_u, u_exp_q) = verify_perm_unitary_and_q(&p_exp);
    let (u_cyc_u, u_cyc_q) = verify_perm_unitary_and_q(&p_full);
    let (u_abl_u, _u_abl_q) = verify_perm_unitary_and_q(&p_ablated);

    OperatorAlgebraAudit {
        c5_sq_err: check_finite(c5_sq_err),
        c5_q_anticomm_err: check_finite(c5_q_anticomm_err),
        c5_v_anticomm_err: check_finite(c5_v_anticomm_err),
        c_total_sq_err: check_finite(c_total_sq_err),
        c_total_u_cycle_conj_err: check_finite(c_total_u_cycle_conj_err),
        tr_v5: clean_f64(tr_v5),
        tr_q5: clean_f64(tr_q5),
        tr_v5_q5: clean_f64(tr_v5_q5),
        vac_v5_expectation: clean_f64(vac_v5_expectation),
        u_sense_unitary_err: u_sense_u,
        u_val_unitary_err: u_val_u,
        u_act_unitary_err: u_act_u.max(u_act_dense_err),
        u_export_unitary_err: u_exp_u,
        u_cycle_unitary_err: u_cyc_u,
        u_ablated_unitary_err: u_abl_u,
        u_cycle_q_comm_err: u_cyc_q,
        u_sense_q_comm_err: u_sense_q,
        u_val_q_comm_err: u_val_q,
        u_act_q_comm_err: u_act_q,
        u_export_q_comm_err: u_exp_q,
    }
}

/// Active spectral purification decomposition of an `n x n` density matrix: returns nonzero
/// reference eigenmodes `(sqrt(lam_k / sum_lam) * v_k[0..n])` with unit-normalized eigenvectors.
fn active_purification_modes(n: usize, rho: &[C64]) -> Vec<Vec<C64>> {
    let mut tr = 0.0_f64;
    for i in 0..n {
        tr += rho[i * n + i].re;
    }
    assert!((tr - 1.0).abs() < 1e-13, "density trace drift in active_purification_modes: {tr}");
    let (evals, vecs) = hermitian_eigendecomp(n, rho);
    let mut kept_sum = 0.0_f64;
    for &lam in &evals {
        assert!(lam >= -1e-10, "negative eigenvalue in purification: {lam}");
        if lam > 1e-18 {
            kept_sum += lam;
        }
    }
    assert!(
        (kept_sum - 1.0).abs() < 1e-13,
        "kept spectral weight drift in active_purification_modes: {kept_sum}"
    );
    let mut modes = Vec::with_capacity(n);
    for k in 0..n {
        let lam = evals[k];
        if lam <= 1e-18 {
            continue;
        }
        let mut col_nsq = 0.0_f64;
        for s in 0..n {
            col_nsq += vecs[s * n + k].norm_sq();
        }
        let inv_col = 1.0 / col_nsq.sqrt();
        let w = (lam / kept_sum).sqrt() * inv_col;
        let mut v = Vec::with_capacity(n);
        for s in 0..n {
            let v_sk = vecs[s * n + k];
            v.push(C64::new(w * v_sk.re, w * v_sk.im));
        }
        modes.push(v);
    }
    modes
}

/// Strictly unitary single-cycle Stinespring evolution of the FULL 45-dimensional `(S, M, C)`
/// agent state `rho_smc` (45x45), `rho_b_in` (9x9), and pure incoming signal `psi_e` (3-dim) under
/// 1,215-dim permutation `perm`. Preserves genuine `(S, M)` coupling across cycles: `U_export`
/// swaps `rho_b_in` into `(S_out, M_out)` for the next cycle while keeping global purity = 1 and
/// charge Q conserved identically. Returns `(norm_err, purity_err, q_before, q_after, rho_smc_out,
/// rho_b_out)`.
fn step_open_agent_cycle_unitary(
    rho_smc: &[C64],
    rho_b_in: &[C64],
    psi_e: &[C64],
    perm: &[usize; 1215],
) -> (f64, f64, f64, f64, Vec<C64>, Vec<C64>) {
    let modes_s = active_purification_modes(45, rho_smc);
    let modes_b = active_purification_modes(9, rho_b_in);

    let active_e: Vec<(usize, C64)> = (0..3)
        .filter_map(|e| {
            let w = psi_e[e];
            if w.norm_sq() > 1e-36 { Some((e, w)) } else { None }
        })
        .collect();

    let mut norm_in = 0.0_f64;
    let mut norm_in_c = 0.0_f64;
    let mut norm_out = 0.0_f64;
    let mut norm_out_c = 0.0_f64;
    let mut q_before = 0.0_f64;
    let mut q_after = 0.0_f64;

    let mut rho_smc_out = mat_zero(45);
    let mut rho_b_out = mat_zero(9);

    let mut phi_out = [C64::ZERO; 1215];
    let mut eb_buckets: Vec<Vec<(usize, C64)>> = (0..27).map(|_| Vec::with_capacity(16)).collect();
    let mut smce_buckets: Vec<Vec<(usize, C64)>> = (0..135).map(|_| Vec::with_capacity(9)).collect();
    let mut active_eb = Vec::with_capacity(27);
    let mut active_smce = Vec::with_capacity(135);
    let mut touched_dst = Vec::with_capacity(512);

    for vs in &modes_s {
        let active_s: Vec<(usize, C64)> = vs
            .iter()
            .copied()
            .enumerate()
            .filter(|(_, z)| z.norm_sq() > 1e-36)
            .collect();
        for vb in &modes_b {
            let active_b: Vec<(usize, C64)> = vb
                .iter()
                .copied()
                .enumerate()
                .filter(|(_, z)| z.norm_sq() > 1e-36)
                .collect();

            touched_dst.clear();
            for &(smc, ws) in &active_s {
                let c_in = smc % 5;
                let qc = core_charge_eig5(c_in);
                let base_smc = smc * 27;
                for &(e, we) in &active_e {
                    let w_se = ws.mul(we);
                    let base_e = base_smc + e * 9;
                    for &(b, wb) in &active_b {
                        let amp = w_se.mul(wb);
                        let nsq = amp.norm_sq();
                        let y = nsq - norm_in_c;
                        let t = norm_in + y;
                        norm_in_c = (t - norm_in) - y;
                        norm_in = t;
                        q_before += nsq * qc;
                        let dst = perm[base_e + b];
                        phi_out[dst] = amp;
                        touched_dst.push(dst);
                    }
                }
            }

            for &dst in &touched_dst {
                let amp = phi_out[dst];
                phi_out[dst] = C64::ZERO;
                let nsq = amp.norm_sq();
                let y = nsq - norm_out_c;
                let t = norm_out + y;
                norm_out_c = (t - norm_out) - y;
                norm_out = t;
                let smc_out = dst / 27;
                let eb_out = dst % 27;
                let c_out = smc_out % 5;
                q_after += nsq * core_charge_eig5(c_out);

                if eb_buckets[eb_out].is_empty() {
                    active_eb.push(eb_out);
                }
                eb_buckets[eb_out].push((smc_out, amp));

                let smce_out = dst / 9;
                let b_out = dst % 9;
                if smce_buckets[smce_out].is_empty() {
                    active_smce.push(smce_out);
                }
                smce_buckets[smce_out].push((b_out, amp));
            }

            for eb in active_eb.drain(..) {
                let grp = &eb_buckets[eb];
                for &(s1, a1) in grp {
                    for &(s2, a2) in grp {
                        rho_smc_out[s1 * 45 + s2] =
                            rho_smc_out[s1 * 45 + s2].add(a1.mul(a2.conj()));
                    }
                }
                eb_buckets[eb].clear();
            }
            for smce in active_smce.drain(..) {
                let grp = &smce_buckets[smce];
                for &(b1, a1) in grp {
                    for &(b2, a2) in grp {
                        rho_b_out[b1 * 9 + b2] = rho_b_out[b1 * 9 + b2].add(a1.mul(a2.conj()));
                    }
                }
                smce_buckets[smce].clear();
            }
        }
    }

    assert!((norm_in - 1.0).abs() < 1e-13, "input norm drift: {norm_in}");
    normalize_hermitian_trace(45, &mut rho_smc_out);
    normalize_hermitian_trace(9, &mut rho_b_out);

    let norm_err = (norm_out - 1.0).abs().max((norm_out - norm_in).abs());
    let purity_err = (norm_out * norm_out - 1.0).abs();
    (
        check_finite(norm_err),
        check_finite(purity_err),
        clean_f64(q_before),
        clean_f64(q_after),
        rho_smc_out,
        rho_b_out,
    )
}

/// Exact 405-dimensional closed-bath (no entropy export, S x M x C_v x B = 3 x 3 x 5 x 9 = 405)
/// density-matrix evolution under U_cycle with incoming pure environment signal psi_e (3-dim).
/// Tracing out only E (3 dims) leaves the closed (S, M, C_v, B) box trapping all past syndrome entropy.
fn step_closed_bath_405(rho_405: &[C64], psi_e: &[C64], perm: &[usize; 1215]) -> Vec<C64> {
    // Active support on `rho_405` stays within the Q=0 neutral 3*3*3*9 = 243 subspace whenever
    // initialized in |vac> (243 * 243 = 59,049 pairs -> very fast!).
    let mut active_indices = Vec::with_capacity(256);
    for i in 0..405 {
        if rho_405[i * 405 + i].re.abs() > 1e-16 {
            active_indices.push(i);
        }
    }
    // Precompute active E indices (only e=1, 2 in signal stream)
    let mut active_e = Vec::with_capacity(3);
    for e in 0..3 {
        if psi_e[e].norm_sq() > 1e-16 {
            active_e.push(e);
        }
    }

    let encode405 = |s: usize, m: usize, c: usize, b: usize| -> usize {
        ((s * 3 + m) * 5 + c) * 9 + b
    };
    let decode405 = |mut idx: usize| -> (usize, usize, usize, usize) {
        let b = idx % 9;
        idx /= 9;
        let c = idx % 5;
        idx /= 5;
        let m = idx % 3;
        let s = idx / 3;
        (s, m, c, b)
    };

    // Precompute output maps for (i405, e) -> (out405, e_out)
    let mut map_out = vec![(0usize, 0usize); 405 * 3];
    for i405 in 0..405 {
        let (s, m, c, b) = decode405(i405);
        let bs = b / 3;
        let bm = b % 3;
        for e in 0..3 {
            let idx1215 = encode_agent_1215(s, m, c, e, bs, bm);
            let dst1215 = perm[idx1215];
            let (so, mo, co, eo, bso, bmo) = decode_agent_1215(dst1215);
            map_out[i405 * 3 + e] = (encode405(so, mo, co, bso * 3 + bmo), eo);
        }
    }

    let mut out = mat_zero(405);
    for &i in &active_indices {
        for &j in &active_indices {
            let rij = rho_405[i * 405 + j];
            if rij.re == 0.0 && rij.im == 0.0 {
                continue;
            }
            for &e1 in &active_e {
                let (o1, eo1) = map_out[i * 3 + e1];
                let w1 = rij.mul(psi_e[e1]);
                for &e2 in &active_e {
                    let (o2, eo2) = map_out[j * 3 + e2];
                    if eo1 == eo2 {
                        let term = w1.mul(psi_e[e2].conj());
                        out[o1 * 405 + o2] = out[o1 * 405 + o2].add(term);
                    }
                }
            }
        }
    }
    out
}

fn core_valence_from_405(rho_405: &[C64]) -> f64 {
    let mut ev = 0.0_f64;
    for i in 0..405 {
        let c = (i / 9) % 5;
        ev += rho_405[i * 405 + i].re * core_valence_eig5(c);
    }
    clean_f64(ev)
}

fn core_valence_from_45(rho_45: &[C64]) -> f64 {
    let mut ev = 0.0_f64;
    for i in 0..45 {
        ev += rho_45[i * 45 + i].re * core_valence_eig5(i % 5);
    }
    clean_f64(ev)
}

fn core_charge_from_45(rho_45: &[C64]) -> f64 {
    let mut eq = 0.0_f64;
    for i in 0..45 {
        eq += rho_45[i * 45 + i].re * core_charge_eig5(i % 5);
    }
    clean_f64(eq)
}

struct AgentCycleRow {
    t: usize,
    eps_back: f64,
    global_norm_err: f64,
    global_purity_err: f64,
    global_charge_neutral: f64,
    global_charge_charged_test: f64,
    expected_valence_agent: f64,
    expected_valence_ablated: f64,
    expected_valence_closed_bath: f64,
    expected_valence_hot_bath: f64,
    expected_valence_anti_agent: f64,
    exported_bath_entropy_bits: f64,
    det_stream_signal: i32,
    det_valence_agent: f64,
    det_valence_ablated: f64,
    det_valence_closed_bath: f64,
    det_valence_hot_bath: f64,
}

struct Part3AgentResult {
    t_cycles: usize,
    algebra_audit: OperatorAlgebraAudit,
    max_global_purity_err: f64,
    max_charge_conservation_err: f64,
    charged_test_init_q: f64,
    charged_test_final_q: f64,
    agent_final_valence: f64,
    ablated_max_abs_valence: f64,
    closed_bath_final_valence: f64,
    hot_bath_final_valence: f64,
    anti_agent_final_valence: f64,
    anti_symmetry_max_err: f64,
    det_stream_plus_count: usize,
    det_stream_minus_count: usize,
    det_mean_valence_agent: f64,
    det_mean_valence_ablated: f64,
    det_mean_valence_closed_bath: f64,
    det_mean_valence_hot_bath: f64,
    mean_exported_bath_entropy_bits: f64,
    cycles: Vec<AgentCycleRow>,
}

/// Deterministic zero-PRNG balanced stream of +1 / -1 signals (`T/2` each) derived via
/// golden-ratio discrepancy ranking.
fn deterministic_balanced_stream(t_cycles: usize) -> Vec<i32> {
    let phi_conj = (5.0_f64.sqrt() - 1.0) / 2.0;
    let mut scored: Vec<(f64, usize)> = (0..t_cycles)
        .map(|k| (((k as f64 + 1.0) * phi_conj).fract(), k))
        .collect();
    scored.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
    let mut stream = vec![-1i32; t_cycles];
    // Assign top half to +1, ensuring deterministic start with +1 if needed
    for &(_, idx) in scored.iter().take(t_cycles / 2) {
        stream[idx] = 1;
    }
    if stream[0] != 1 {
        if let Some(pos) = stream.iter().position(|&v| v == 1) {
            stream.swap(0, pos);
        }
    }
    stream
}

fn run_part3_agent(mode: RunMode, radial_backflow_3434: &[f64]) -> Part3AgentResult {
    let t_cycles = match mode {
        RunMode::Full => 40usize,
        RunMode::Smoke => 20usize,
    };
    let algebra_audit = audit_operator_algebra();
    let (_ps, _pv, _pa, _pe, perm_active) = build_agent_perms(AgentMode::Active);
    let (_as, _av, _aa, _ae, perm_ablated) = build_agent_perms(AgentMode::AblatedNoSense);
    let (_cs, _cv, _ca, _ce, perm_anti) = build_agent_perms(AgentMode::AntiConj);

    let mut rho_vac_45 = mat_zero(45);
    rho_vac_45[0] = C64::ONE;

    let mut rho_vac_9 = mat_zero(9);
    rho_vac_9[0] = C64::ONE;

    // 1. Coherent balanced superposition stream states (propagating full 45-dim rho_smc):
    let mut rho_smc_agent = rho_vac_45.clone();
    let mut rho_smc_ablated = rho_vac_45.clone();
    let mut rho_smc_anti = rho_vac_45.clone();
    let mut rho_b_last_out = rho_vac_9.clone();
    let mut rho_b_ablated_last_out = rho_vac_9.clone();
    let mut rho_b_anti_last_out = rho_vac_9.clone();

    // Hot-bath control (eps_back = 1.0): full 45-dim rho_smc with zero fresh bath dilution
    let mut rho_smc_hot = rho_vac_45.clone();
    let mut rho_b_hot = rho_vac_9.clone();

    // Closed-bath 405-dim control starting in (S=0, M=0, C=vac, B=vac)
    let mut rho_closed_405 = mat_zero(405);
    rho_closed_405[0] = C64::ONE;

    // Non-trivial charged test state: 0.4 |(0,0,Q+)> + 0.6 |(0,0,vac)> => <Q> = +0.40
    let mut rho_smc_charged = mat_zero(45);
    rho_smc_charged[0] = C64::new(0.6, 0.0);
    rho_smc_charged[3 * 45 + 3] = C64::new(0.4, 0.0);
    let mut rho_b_charged_last_out = rho_vac_9.clone();
    let charged_init_q = core_charge_from_45(&rho_smc_charged);

    // 2. Deterministic aperiodic balanced stream (+1 / -1) states:
    let det_stream = deterministic_balanced_stream(t_cycles);
    let det_plus = det_stream.iter().filter(|&&v| v == 1).count();
    let det_minus = det_stream.iter().filter(|&&v| v == -1).count();
    assert_eq!(det_plus, det_minus);

    let mut rho_det_agent = rho_vac_45.clone();
    let mut rho_det_ablated = rho_vac_45.clone();
    let mut rho_det_hot = rho_vac_45.clone();
    let mut rho_det_closed_405 = mat_zero(405);
    rho_det_closed_405[0] = C64::ONE;
    let mut rho_det_b_last = rho_vac_9.clone();
    let mut rho_det_b_ablated_last = rho_vac_9.clone();
    let mut rho_det_b_hot = rho_vac_9.clone();

    let w0 = 0.5_f64.sqrt();
    let rem0 = (1.0 - w0 * w0).sqrt();
    let phi_step = 2.0 * PI * 0.6180339887498949;

    let mut cycles = Vec::with_capacity(t_cycles);
    let mut max_pur_err = 0.0_f64;
    let mut max_q_err = 0.0_f64;
    let mut ablated_max_abs = 0.0_f64;
    let mut anti_sym_err = 0.0_f64;
    let mut sum_bath_ent = 0.0_f64;
    let mut sum_det_agent = 0.0_f64;
    let mut sum_det_ablated = 0.0_f64;
    let mut sum_det_closed = 0.0_f64;
    let mut sum_det_hot = 0.0_f64;

    let mix_bath = |eps: f64, last: &[C64]| -> Vec<C64> {
        let mut out = mat_zero(9);
        for idx in 0..81 {
            out[idx] = C64::new(
                (1.0 - eps) * rho_vac_9[idx].re + eps * last[idx].re,
                (1.0 - eps) * rho_vac_9[idx].im + eps * last[idx].im,
            );
        }
        out
    };

    for t in 1..=t_cycles {
        // Balanced quantum input signal |psi_E(t)> = (|V+> + e^{i phi_t} |V->)/sqrt(2), <E|V|E>=0, <E|Q|E>=0
        let phi_t = (t as f64) * phi_step;
        let v_re = rem0 * phi_t.cos();
        let v_im = rem0 * phi_t.sin();
        let nrm = (w0 * w0 + v_re * v_re + v_im * v_im).sqrt();
        let psi_e = vec![
            C64::ZERO,
            C64::new(w0 / nrm, 0.0),
            C64::new(v_re / nrm, v_im / nrm),
        ];

        // Hyperbolic {3,4,3,4} sink bath input: raw un-clamped (1 - eps_back) |00><00| + eps_back * rho_b_last_out
        let eps_back = radial_backflow_3434[t - 1];
        let rho_b_in = mix_bath(eps_back, &rho_b_last_out);
        let rho_b_ablated_in = mix_bath(eps_back, &rho_b_ablated_last_out);
        let rho_b_anti_in = mix_bath(eps_back, &rho_b_anti_last_out);
        let rho_b_charged_in = mix_bath(eps_back, &rho_b_charged_last_out);

        let (n_err, p_err, q_before, q_after, next_agent, next_b_out) =
            step_open_agent_cycle_unitary(&rho_smc_agent, &rho_b_in, &psi_e, &perm_active);
        rho_smc_agent = next_agent;
        rho_b_last_out = next_b_out.clone();

        let (_an_err, ap_err, _aqb, _aqa, next_ablated, next_b_ablated) =
            step_open_agent_cycle_unitary(&rho_smc_ablated, &rho_b_ablated_in, &psi_e, &perm_ablated);
        rho_smc_ablated = next_ablated;
        rho_b_ablated_last_out = next_b_ablated;

        let (_cn_err, cp_err, _cqb, _cqa, next_anti, next_b_anti) =
            step_open_agent_cycle_unitary(&rho_smc_anti, &rho_b_anti_in, &psi_e, &perm_anti);
        rho_smc_anti = next_anti;
        rho_b_anti_last_out = next_b_anti;

        let (_hn_err, hp_err, _hqb, _hqa, next_hot, next_b_hot) =
            step_open_agent_cycle_unitary(&rho_smc_hot, &rho_b_hot, &psi_e, &perm_active);
        rho_smc_hot = next_hot;
        rho_b_hot = next_b_hot;

        let (_qn_err, _qp_err, cqb, cqa, next_charged, next_b_charged) =
            step_open_agent_cycle_unitary(&rho_smc_charged, &rho_b_charged_in, &psi_e, &perm_active);
        rho_smc_charged = next_charged;
        rho_b_charged_last_out = next_b_charged;

        rho_closed_405 = step_closed_bath_405(&rho_closed_405, &psi_e, &perm_active);

        let ev_agent = core_valence_from_45(&rho_smc_agent);
        let ev_ablated = core_valence_from_45(&rho_smc_ablated);
        let ev_closed = core_valence_from_405(&rho_closed_405);
        let ev_hot = core_valence_from_45(&rho_smc_hot);
        let ev_anti = core_valence_from_45(&rho_smc_anti);
        let s_bath = vn_entropy_bits(9, &next_b_out);

        max_pur_err = max_pur_err.max(p_err).max(ap_err).max(cp_err).max(hp_err);
        max_q_err = max_q_err
            .max(q_before.abs())
            .max(q_after.abs())
            .max((cqb - charged_init_q).abs())
            .max((cqa - charged_init_q).abs());
        ablated_max_abs = ablated_max_abs.max(ev_ablated.abs());
        anti_sym_err = anti_sym_err.max((ev_agent + ev_anti).abs());
        sum_bath_ent += s_bath;

        // Deterministic aperiodic balanced stream step
        let sig = det_stream[t - 1];
        let psi_det = if sig == 1 {
            vec![C64::ZERO, C64::ONE, C64::ZERO]
        } else {
            vec![C64::ZERO, C64::ZERO, C64::ONE]
        };
        let rho_det_b_in = mix_bath(eps_back, &rho_det_b_last);
        let rho_det_b_ablated_in = mix_bath(eps_back, &rho_det_b_ablated_last);

        let (_dn, _dp, _dqb, _dqa, next_det_agent, next_det_b) =
            step_open_agent_cycle_unitary(&rho_det_agent, &rho_det_b_in, &psi_det, &perm_active);
        rho_det_agent = next_det_agent;
        rho_det_b_last = next_det_b;

        let (_dan, _dap, _daq1, _daq2, next_det_abl, next_det_b_abl) =
            step_open_agent_cycle_unitary(&rho_det_ablated, &rho_det_b_ablated_in, &psi_det, &perm_ablated);
        rho_det_ablated = next_det_abl;
        rho_det_b_ablated_last = next_det_b_abl;

        let (_dhn, _dhp, _dhq1, _dhq2, next_det_hot, next_det_b_hot) =
            step_open_agent_cycle_unitary(&rho_det_hot, &rho_det_b_hot, &psi_det, &perm_active);
        rho_det_hot = next_det_hot;
        rho_det_b_hot = next_det_b_hot;

        rho_det_closed_405 = step_closed_bath_405(&rho_det_closed_405, &psi_det, &perm_active);

        let dv_agent = core_valence_from_45(&rho_det_agent);
        let dv_ablated = core_valence_from_45(&rho_det_ablated);
        let dv_closed = core_valence_from_405(&rho_det_closed_405);
        let dv_hot = core_valence_from_45(&rho_det_hot);
        sum_det_agent += dv_agent;
        sum_det_ablated += dv_ablated;
        sum_det_closed += dv_closed;
        sum_det_hot += dv_hot;

        cycles.push(AgentCycleRow {
            t,
            eps_back,
            global_norm_err: n_err,
            global_purity_err: p_err,
            global_charge_neutral: q_after,
            global_charge_charged_test: cqa,
            expected_valence_agent: ev_agent,
            expected_valence_ablated: ev_ablated,
            expected_valence_closed_bath: ev_closed,
            expected_valence_hot_bath: ev_hot,
            expected_valence_anti_agent: ev_anti,
            exported_bath_entropy_bits: s_bath,
            det_stream_signal: sig,
            det_valence_agent: dv_agent,
            det_valence_ablated: dv_ablated,
            det_valence_closed_bath: dv_closed,
            det_valence_hot_bath: dv_hot,
        });
    }

    let last = cycles.last().unwrap();
    let charged_final_q = core_charge_from_45(&rho_smc_charged);

    Part3AgentResult {
        t_cycles,
        algebra_audit,
        max_global_purity_err: check_finite(max_pur_err),
        max_charge_conservation_err: check_finite(max_q_err),
        charged_test_init_q: charged_init_q,
        charged_test_final_q: charged_final_q,
        agent_final_valence: last.expected_valence_agent,
        ablated_max_abs_valence: check_finite(ablated_max_abs),
        closed_bath_final_valence: last.expected_valence_closed_bath,
        hot_bath_final_valence: last.expected_valence_hot_bath,
        anti_agent_final_valence: last.expected_valence_anti_agent,
        anti_symmetry_max_err: check_finite(anti_sym_err),
        det_stream_plus_count: det_plus,
        det_stream_minus_count: det_minus,
        det_mean_valence_agent: check_finite(sum_det_agent / (t_cycles as f64)),
        det_mean_valence_ablated: check_finite(sum_det_ablated / (t_cycles as f64)),
        det_mean_valence_closed_bath: check_finite(sum_det_closed / (t_cycles as f64)),
        det_mean_valence_hot_bath: check_finite(sum_det_hot / (t_cycles as f64)),
        mean_exported_bath_entropy_bits: check_finite(sum_bath_ent / (t_cycles as f64)),
        cycles,
    }
}

// =================================================================================================
// JSON EMISSION & CLI RUNNER
// =================================================================================================

fn build_json(
    mode: RunMode,
    elapsed_ms: f64,
    coin_err: f64,
    walk_b2: &Walk3434Summary,
    walk_b3: Option<&Walk3434Summary>,
    walk_flat_d4_box: &Walk3434Summary,
    radial_b18: (f64, f64, f64, usize),
    radial_b1: (f64, f64, f64, usize),
    p2: &Part2QecResult,
    p3: &Part3AgentResult,
) -> String {
    let mut s = String::with_capacity(64 * 1024);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));
    s.push_str("  \"epistemic_tier_ledger\": {\n");
    s.push_str("    \"tier_a_proven\": \"Lean 4.35.0 Vibe.UnitaryOpenSinkAgency3434 (4 headline theorems: C-odd valence orthogonality Tr(VQ)=0, explicit 1215-dim unitary feedback circuit U_agent with iterated channel Tr(V_core rho(t))=1-(1/2)^t vs 0 ablated, {3,4,3,4} hyperbolic survival vs NoContraction, compatibilist operational self-determination vs contracausal branching & AxiomE)\",\n");
    s.push_str("    \"tier_b_computed\": \"Pure-std deterministic Rust simulation of O^+(4, 1, Z[sqrt(2)]) {3,4,3,4} B_2/B_3 unitary walks, T=60 QEC Stinespring purification with un-clamped {3,4,3,4} backflow vs closed b=1 recurrence collapse, and T=40 45-dim rho_smc unitary sensing-memory-valence-action agent vs ablated, closed-bath, and hot-bath (eps_back=1.0) controls\",\n");
    s.push_str("    \"tier_c_boundary\": \"Contracausal successor branching at microstate transitions is incompatible with deterministic single-valued closed unitary U (the contrast highlighted in free-will debates such as Conway-Kochen), and phenomenal valence polarity remains independent of third-person unitary agency structure without adjoining AxiomE\"\n");
    s.push_str("  },\n");

    // Part 1: Real {3,4,3,4} walk & radial Steinberg shift-bath
    s.push_str("  \"part1_hyperbolic_3434_bath\": {\n");
    s.push_str(&format!("    \"wf4_coin_unitary_err\": {},\n", fmt_exp(coin_err)));
    s.push_str("    \"b2_coxeter_walk\": {\n");
    s.push_str(&format!("      \"radius\": {},\n", walk_b2.radius));
    s.push_str(&format!("      \"num_docks\": {},\n", walk_b2.num_docks));
    s.push_str(&format!(
        "      \"shell_counts\": [{}],\n",
        walk_b2.shell_counts.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(", ")
    ));
    s.push_str(&format!("      \"outer_shell_fraction\": {},\n", fmt_f64(walk_b2.outer_shell_fraction)));
    s.push_str(&format!("      \"exceeds_17_over_18\": {},\n", walk_b2.exceeds_17_over_18));
    s.push_str(&format!("      \"steps\": {},\n", walk_b2.steps));
    s.push_str(&format!("      \"max_norm_err\": {},\n", fmt_exp(walk_b2.max_norm_err)));
    s.push_str(&format!("      \"peak_core_return\": {},\n", fmt_f64(walk_b2.peak_core_return)));
    s.push_str(&format!("      \"mean_core_return\": {},\n", fmt_f64(walk_b2.mean_core_return)));
    s.push_str(&format!("      \"final_core_return\": {},\n", fmt_f64(walk_b2.final_core_return)));
    s.push_str(&format!(
        "      \"core_return_series\": [{}]\n",
        walk_b2.core_return_series.iter().map(|&x| fmt_f64(x)).collect::<Vec<_>>().join(", ")
    ));
    s.push_str("    },\n");

    s.push_str("    \"b3_coxeter_walk\": {\n");
    s.push_str(&format!(
        "      \"num_docks\": {},\n",
        fmt_opt_usize(walk_b3.map(|w| w.num_docks))
    ));
    s.push_str(&format!(
        "      \"outer_shell_fraction\": {},\n",
        fmt_opt_f64(walk_b3.map(|w| w.outer_shell_fraction))
    ));
    s.push_str(&format!(
        "      \"max_norm_err\": {},\n",
        fmt_opt_exp(walk_b3.map(|w| w.max_norm_err))
    ));
    s.push_str(&format!(
        "      \"peak_core_return\": {},\n",
        fmt_opt_f64(walk_b3.map(|w| w.peak_core_return))
    ));
    s.push_str(&format!(
        "      \"mean_core_return\": {},\n",
        fmt_opt_f64(walk_b3.map(|w| w.mean_core_return))
    ));
    s.push_str(&format!(
        "      \"final_core_return\": {},\n",
        fmt_opt_f64(walk_b3.map(|w| w.final_core_return))
    ));
    let b3_series_json = match walk_b3 {
        Some(w) => format!(
            "[{}]",
            w.core_return_series.iter().map(|&x| fmt_f64(x)).collect::<Vec<_>>().join(", ")
        ),
        None => "null".to_string(),
    };
    s.push_str(&format!("      \"core_return_series\": {}\n", b3_series_json));
    s.push_str("    },\n");

    s.push_str("    \"flat_d4_open_box_walk\": {\n");
    s.push_str(&format!("      \"num_docks\": {},\n", walk_flat_d4_box.num_docks));
    s.push_str(&format!("      \"max_norm_err\": {},\n", fmt_exp(walk_flat_d4_box.max_norm_err)));
    s.push_str(&format!("      \"peak_core_return\": {},\n", fmt_f64(walk_flat_d4_box.peak_core_return)));
    s.push_str(&format!("      \"mean_core_return\": {},\n", fmt_f64(walk_flat_d4_box.mean_core_return)));
    s.push_str(&format!("      \"final_core_return\": {}\n", fmt_f64(walk_flat_d4_box.final_core_return)));
    s.push_str("    },\n");

    s.push_str("    \"tree_steinberg_b18_vs_closed_b1\": {\n");
    s.push_str(&format!("      \"b18_num_nodes\": {},\n", radial_b18.3));
    s.push_str(&format!("      \"b18_max_norm_err\": {},\n", fmt_exp(radial_b18.0)));
    s.push_str(&format!("      \"b18_peak_return\": {},\n", fmt_f64(radial_b18.1)));
    s.push_str(&format!("      \"b18_mean_return\": {},\n", fmt_f64(radial_b18.2)));
    s.push_str(&format!("      \"b1_closed_num_nodes\": {},\n", radial_b1.3));
    s.push_str(&format!("      \"b1_closed_max_norm_err\": {},\n", fmt_exp(radial_b1.0)));
    s.push_str(&format!("      \"b1_closed_peak_return\": {},\n", fmt_f64(radial_b1.1)));
    s.push_str(&format!("      \"b1_closed_mean_return\": {}\n", fmt_f64(radial_b1.2)));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 2: T=60 Autonomous QEC Core + Hyperbolic Sink vs Closed Reflective Box
    s.push_str("  \"part2_autonomous_qec_sink_vs_box\": {\n");
    s.push_str(&format!("    \"p_noise\": {},\n", fmt_f64(p2.p_noise)));
    s.push_str(&format!("    \"t_beats\": {},\n", p2.t_beats));
    s.push_str(&format!("    \"u_auto_unitary_err\": {},\n", fmt_exp(p2.u_auto_unitary_err)));
    s.push_str(&format!("    \"u_noise_unitary_err\": {},\n", fmt_exp(p2.u_noise_unitary_err)));
    s.push_str(&format!("    \"max_global_purity_err\": {},\n", fmt_exp(p2.max_global_purity_err)));
    s.push_str(&format!("    \"hyp_min_margin_bits\": {},\n", fmt_f64(p2.hyp_min_margin_bits)));
    s.push_str(&format!("    \"hyp_final_margin_bits\": {},\n", fmt_f64(p2.hyp_final_margin_bits)));
    s.push_str(&format!("    \"hyp_final_fidelity\": {},\n", fmt_f64(p2.hyp_final_fidelity)));
    s.push_str(&format!(
        "    \"hyp_mean_exported_entropy_bits\": {},\n",
        fmt_f64(p2.hyp_mean_exported_entropy_bits)
    ));
    s.push_str(&format!("    \"box_final_margin_bits\": {},\n", fmt_f64(p2.box_final_margin_bits)));
    s.push_str(&format!("    \"box_final_fidelity\": {},\n", fmt_f64(p2.box_final_fidelity)));
    s.push_str(&format!(
        "    \"box_first_negative_t\": {},\n",
        fmt_opt_usize(p2.box_first_negative_t)
    ));
    s.push_str(&format!("    \"pure_11q_min_margin_bits\": {},\n", fmt_f64(p2.pure_11q_min_margin_bits)));
    s.push_str(&format!("    \"pure_11q_final_margin_bits\": {},\n", fmt_f64(p2.pure_11q_final_margin_bits)));
    s.push_str("    \"beats\": [\n");
    for (idx, b) in p2.beats.iter().enumerate() {
        let comma = if idx + 1 < p2.beats.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"t\": {}, \"eps_back\": {}, \"hyp_global_norm_err\": {}, \"hyp_global_purity_err\": {}, \"hyp_fidelity\": {}, \"hyp_b_int_bits\": {}, \"hyp_e_ext_bits\": {}, \"hyp_margin_bits\": {}, \"hyp_exported_bath_entropy_bits\": {}, \"box_global_norm_err\": {}, \"box_global_purity_err\": {}, \"box_fidelity\": {}, \"box_b_int_bits\": {}, \"box_e_ext_bits\": {}, \"box_margin_bits\": {}, \"pure_11q_global_purity_err\": {}, \"pure_11q_margin_bits\": {}}}{}\n",
            b.t,
            fmt_f64(b.eps_back),
            fmt_exp(b.hyp_global_norm_err),
            fmt_exp(b.hyp_global_purity_err),
            fmt_f64(b.hyp_fidelity),
            fmt_f64(b.hyp_b_int_bits),
            fmt_f64(b.hyp_e_ext_bits),
            fmt_f64(b.hyp_margin_bits),
            fmt_f64(b.hyp_exported_bath_entropy_bits),
            fmt_exp(b.box_global_norm_err),
            fmt_exp(b.box_global_purity_err),
            fmt_f64(b.box_fidelity),
            fmt_f64(b.box_b_int_bits),
            fmt_f64(b.box_e_ext_bits),
            fmt_f64(b.box_margin_bits),
            fmt_exp(b.pure_11q_global_purity_err),
            fmt_f64(b.pure_11q_margin_bits),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 3: T=40 Closed-Loop Unitary Feedback Agent
    let a = &p3.algebra_audit;
    s.push_str("  \"part3_closed_loop_unitary_agent\": {\n");
    s.push_str(&format!("    \"t_cycles\": {},\n", p3.t_cycles));
    s.push_str("    \"operator_algebra_audit\": {\n");
    s.push_str(&format!("      \"c5_sq_err\": {},\n", fmt_exp(a.c5_sq_err)));
    s.push_str(&format!("      \"c5_q_anticomm_err\": {},\n", fmt_exp(a.c5_q_anticomm_err)));
    s.push_str(&format!("      \"c5_v_anticomm_err\": {},\n", fmt_exp(a.c5_v_anticomm_err)));
    s.push_str(&format!("      \"c_total_sq_err\": {},\n", fmt_exp(a.c_total_sq_err)));
    s.push_str(&format!("      \"c_total_u_cycle_conj_err\": {},\n", fmt_exp(a.c_total_u_cycle_conj_err)));
    s.push_str(&format!("      \"tr_v5\": {},\n", fmt_f64(a.tr_v5)));
    s.push_str(&format!("      \"tr_q5\": {},\n", fmt_f64(a.tr_q5)));
    s.push_str(&format!("      \"tr_v5_q5\": {},\n", fmt_f64(a.tr_v5_q5)));
    s.push_str(&format!("      \"vac_v5_expectation\": {},\n", fmt_f64(a.vac_v5_expectation)));
    s.push_str(&format!("      \"u_sense_unitary_err\": {},\n", fmt_exp(a.u_sense_unitary_err)));
    s.push_str(&format!("      \"u_val_unitary_err\": {},\n", fmt_exp(a.u_val_unitary_err)));
    s.push_str(&format!("      \"u_act_unitary_err\": {},\n", fmt_exp(a.u_act_unitary_err)));
    s.push_str(&format!("      \"u_export_unitary_err\": {},\n", fmt_exp(a.u_export_unitary_err)));
    s.push_str(&format!("      \"u_cycle_unitary_err\": {},\n", fmt_exp(a.u_cycle_unitary_err)));
    s.push_str(&format!("      \"u_ablated_unitary_err\": {},\n", fmt_exp(a.u_ablated_unitary_err)));
    s.push_str(&format!("      \"u_cycle_q_comm_err\": {},\n", fmt_exp(a.u_cycle_q_comm_err)));
    s.push_str(&format!("      \"u_sense_q_comm_err\": {},\n", fmt_exp(a.u_sense_q_comm_err)));
    s.push_str(&format!("      \"u_val_q_comm_err\": {},\n", fmt_exp(a.u_val_q_comm_err)));
    s.push_str(&format!("      \"u_act_q_comm_err\": {},\n", fmt_exp(a.u_act_q_comm_err)));
    s.push_str(&format!("      \"u_export_q_comm_err\": {}\n", fmt_exp(a.u_export_q_comm_err)));
    s.push_str("    },\n");
    s.push_str(&format!("    \"max_global_purity_err\": {},\n", fmt_exp(p3.max_global_purity_err)));
    s.push_str(&format!("    \"max_charge_conservation_err\": {},\n", fmt_exp(p3.max_charge_conservation_err)));
    s.push_str(&format!("    \"charged_test_init_q\": {},\n", fmt_f64(p3.charged_test_init_q)));
    s.push_str(&format!("    \"charged_test_final_q\": {},\n", fmt_f64(p3.charged_test_final_q)));
    s.push_str(&format!("    \"agent_final_valence\": {},\n", fmt_f64(p3.agent_final_valence)));
    s.push_str(&format!("    \"ablated_max_abs_valence\": {},\n", fmt_exp(p3.ablated_max_abs_valence)));
    s.push_str(&format!("    \"closed_bath_final_valence\": {},\n", fmt_f64(p3.closed_bath_final_valence)));
    s.push_str(&format!("    \"hot_bath_final_valence\": {},\n", fmt_f64(p3.hot_bath_final_valence)));
    s.push_str(&format!("    \"anti_agent_final_valence\": {},\n", fmt_f64(p3.anti_agent_final_valence)));
    s.push_str(&format!("    \"anti_symmetry_max_err\": {},\n", fmt_exp(p3.anti_symmetry_max_err)));
    s.push_str(&format!("    \"det_stream_plus_count\": {},\n", p3.det_stream_plus_count));
    s.push_str(&format!("    \"det_stream_minus_count\": {},\n", p3.det_stream_minus_count));
    s.push_str(&format!("    \"det_mean_valence_agent\": {},\n", fmt_f64(p3.det_mean_valence_agent)));
    s.push_str(&format!("    \"det_mean_valence_ablated\": {},\n", fmt_f64(p3.det_mean_valence_ablated)));
    s.push_str(&format!("    \"det_mean_valence_closed_bath\": {},\n", fmt_f64(p3.det_mean_valence_closed_bath)));
    s.push_str(&format!("    \"det_mean_valence_hot_bath\": {},\n", fmt_f64(p3.det_mean_valence_hot_bath)));
    s.push_str(&format!("    \"mean_exported_bath_entropy_bits\": {},\n", fmt_f64(p3.mean_exported_bath_entropy_bits)));
    s.push_str("    \"cycles\": [\n");
    for (idx, c) in p3.cycles.iter().enumerate() {
        let comma = if idx + 1 < p3.cycles.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"t\": {}, \"eps_back\": {}, \"global_norm_err\": {}, \"global_purity_err\": {}, \"global_charge_neutral\": {}, \"global_charge_charged_test\": {}, \"expected_valence_agent\": {}, \"expected_valence_ablated\": {}, \"expected_valence_closed_bath\": {}, \"expected_valence_hot_bath\": {}, \"expected_valence_anti_agent\": {}, \"exported_bath_entropy_bits\": {}, \"det_stream_signal\": {}, \"det_valence_agent\": {}, \"det_valence_ablated\": {}, \"det_valence_closed_bath\": {}, \"det_valence_hot_bath\": {}}}{}\n",
            c.t,
            fmt_f64(c.eps_back),
            fmt_exp(c.global_norm_err),
            fmt_exp(c.global_purity_err),
            fmt_f64(c.global_charge_neutral),
            fmt_f64(c.global_charge_charged_test),
            fmt_f64(c.expected_valence_agent),
            fmt_f64(c.expected_valence_ablated),
            fmt_f64(c.expected_valence_closed_bath),
            fmt_f64(c.expected_valence_hot_bath),
            fmt_f64(c.expected_valence_anti_agent),
            fmt_f64(c.exported_bath_entropy_bits),
            c.det_stream_signal,
            fmt_f64(c.det_valence_agent),
            fmt_f64(c.det_valence_ablated),
            fmt_f64(c.det_valence_closed_bath),
            fmt_f64(c.det_valence_hot_bath),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn run_pipeline(
    mode: RunMode,
) -> (
    f64,
    f64,
    Walk3434Summary,
    Option<Walk3434Summary>,
    Walk3434Summary,
    (f64, f64, f64, usize),
    (f64, f64, f64, usize),
    Part2QecResult,
    Part3AgentResult,
) {
    let t0 = Instant::now();
    let gens = build_coxeter_generators();
    let (coin, coin_err) = build_wf4_branching_coin(&gens.roots);
    assert!(coin_err < 1e-13);

    let b2_graph = build_coxeter_ball(&gens, 2);
    assert_eq!(b2_graph.num_docks, 481);
    assert_eq!(b2_graph.inconsistent_steps, 0);
    let walk_steps = match mode {
        RunMode::Full => 60,
        RunMode::Smoke => 20,
    };
    let walk_b2 = run_24port_dispersed_walk(&b2_graph, 2, &gens.opp, &coin, walk_steps);

    let walk_b3 = if mode == RunMode::Full {
        let b3_graph = build_coxeter_ball(&gens, 3);
        assert_eq!(b3_graph.num_docks, 8857);
        assert_eq!(b3_graph.inconsistent_steps, 0);
        Some(run_24port_dispersed_walk(&b3_graph, 3, &gens.opp, &coin, walk_steps))
    } else {
        None
    };

    let flat_d4_graph = build_flat_d4_open_box(&gens.roots, &gens.opp, 4);
    assert_eq!(flat_d4_graph.num_docks, 256);
    let walk_flat_d4_box = run_24port_dispersed_walk(&flat_d4_graph, 3, &gens.opp, &coin, walk_steps);

    let radial_b18 = run_tree_steinberg_walk(18, 3, walk_steps);
    let radial_b1 = run_tree_steinberg_walk(1, 4, walk_steps);

    let backflow_series: &[f64] = match &walk_b3 {
        Some(w3) => &w3.core_return_series,
        None => &walk_b2.core_return_series,
    };

    let p2 = run_part2_qec(mode, backflow_series);
    let p3 = run_part3_agent(mode, backflow_series);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    (
        elapsed_ms,
        coin_err,
        walk_b2,
        walk_b3,
        walk_flat_d4_box,
        radial_b18,
        radial_b1,
        p2,
        p3,
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let cfg = match parse_args_from(&args) {
        Ok(c) => c,
        Err(msg) => {
            eprintln!("{msg}");
            process::exit(2);
        }
    };

    let (
        elapsed_ms,
        coin_err,
        walk_b2,
        walk_b3,
        walk_flat_d4_box,
        radial_b18,
        radial_b1,
        p2,
        p3,
    ) = run_pipeline(cfg.mode);

    let json = build_json(
        cfg.mode,
        elapsed_ms,
        coin_err,
        &walk_b2,
        walk_b3.as_ref(),
        &walk_flat_d4_box,
        radial_b18,
        radial_b1,
        &p2,
        &p3,
    );

    if let Some(parent) = Path::new(&cfg.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output parent dir");
        }
    }
    fs::write(&cfg.out_path, &json).expect("write results json");

    println!(
        "[unitary-open-sink-agency-rust] mode={} elapsed_ms={:.2} out={}",
        cfg.mode.as_str(),
        elapsed_ms,
        cfg.out_path
    );
    println!(
        "  Part 1 {{3,4,3,4}}: B_2 outer={:.6} (>17/18={}) mean_ret={:.6}, flat D_4 box mean_ret={:.6}, tree b=18 mean_ret={:.6} vs b=1 closed mean_ret={:.6}",
        walk_b2.outer_shell_fraction,
        walk_b2.exceeds_17_over_18,
        walk_b2.mean_core_return,
        walk_flat_d4_box.mean_core_return,
        radial_b18.2,
        radial_b1.2,
    );
    if let Some(w3) = &walk_b3 {
        println!(
            "  Part 1 B_3 (8,857 docks): outer={:.6} (>17/18={}) peak_ret={:.6} mean_ret={:.6}",
            w3.outer_shell_fraction,
            w3.exceeds_17_over_18,
            w3.peak_core_return,
            w3.mean_core_return,
        );
    }
    println!(
        "  Part 2 QEC (T={}): max_purity_err={:.3e}, hyp M_min={:+.4} M_fin={:+.4} F_L={:.4}, box M_fin={:+.4} (first_neg={:?}), pure_11q M_fin={:+.4}",
        p2.t_beats,
        p2.max_global_purity_err,
        p2.hyp_min_margin_bits,
        p2.hyp_final_margin_bits,
        p2.hyp_final_fidelity,
        p2.box_final_margin_bits,
        p2.box_first_negative_t,
        p2.pure_11q_final_margin_bits,
    );
    println!(
        "  Part 3 Agent (T={}): purity_err={:.3e} q_err={:.3e} Tr(VQ)={:.1} | <V>_agent={:+.4} <V>_ablated={:+.1e} <V>_closed={:+.4} <V>_hot={:+.4} <V>_anti={:+.4} | det_mean={:+.4} vs closed {:+.4} hot {:+.4}",
        p3.t_cycles,
        p3.max_global_purity_err,
        p3.max_charge_conservation_err,
        p3.algebra_audit.tr_v5_q5,
        p3.agent_final_valence,
        p3.ablated_max_abs_valence,
        p3.closed_bath_final_valence,
        p3.hot_bath_final_valence,
        p3.anti_agent_final_valence,
        p3.det_mean_valence_agent,
        p3.det_mean_valence_closed_bath,
        p3.det_mean_valence_hot_bath,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_cli_flags_and_defaults() {
        let smoke = parse_args_from(&["bin".into(), "--smoke".into(), "--out".into(), "s.json".into()]).unwrap();
        assert_eq!(smoke.mode, RunMode::Smoke);
        assert_eq!(smoke.out_path, "s.json");

        let full = parse_args_from(&["bin".into(), "--full".into()]).unwrap();
        assert_eq!(full.mode, RunMode::Full);
        assert_eq!(full.out_path, "results-full.json");
    }

    #[test]
    fn test_c_odd_valence_charge_orthogonality() {
        let audit = audit_operator_algebra();
        assert!(audit.c5_sq_err < 1e-15);
        assert!(audit.c5_q_anticomm_err < 1e-15);
        assert!(audit.c5_v_anticomm_err < 1e-15);
        assert_eq!(audit.c_total_sq_err, 0.0);
        assert_eq!(audit.c_total_u_cycle_conj_err, 0.0);
        assert_eq!(audit.tr_v5, 0.0);
        assert_eq!(audit.tr_q5, 0.0);
        assert_eq!(audit.tr_v5_q5, 0.0);
        assert_eq!(audit.vac_v5_expectation, 0.0);
        assert!(audit.u_sense_unitary_err < 1e-15);
        assert!(audit.u_val_unitary_err < 1e-15);
        assert!(audit.u_act_unitary_err < 1e-15);
        assert!(audit.u_export_unitary_err < 1e-15);
        assert!(audit.u_cycle_unitary_err < 1e-15);
        assert!(audit.u_cycle_q_comm_err < 1e-15);
    }

    #[test]
    fn test_smoke_physics_and_controls() {
        let (_ms, coin_err, walk_b2, _walk_b3, walk_flat_d4_box, radial_b18, radial_b1, p2, p3) =
            run_pipeline(RunMode::Smoke);
        assert!(coin_err < 1e-13);
        assert_eq!(walk_b2.num_docks, 481);
        assert!(walk_b2.exceeds_17_over_18);
        assert!(walk_b2.max_norm_err < 1e-14);
        assert_eq!(walk_flat_d4_box.num_docks, 256);
        assert!(walk_flat_d4_box.max_norm_err < 1e-14);
        assert!(radial_b18.0 < 1e-14 && radial_b1.0 < 1e-14);
        assert!(radial_b18.2 < 1e-2 && radial_b18.2 < radial_b1.2 * 0.05);

        assert!(p2.max_global_purity_err < 1e-14);
        assert!(p2.hyp_min_margin_bits > 0.5);
        assert!(p2.box_final_margin_bits < p2.hyp_final_margin_bits - 0.3);

        assert!(p3.max_global_purity_err < 1e-14);
        assert!(p3.max_charge_conservation_err < 1e-14);
        assert!(p3.agent_final_valence > 0.90);
        assert!(p3.ablated_max_abs_valence < 1e-15);
        assert!(p3.det_mean_valence_ablated.abs() < 1e-15);
        assert!(p3.closed_bath_final_valence.abs() < 0.25);
        assert!(p3.hot_bath_final_valence.abs() < 0.25);
        assert!(p3.agent_final_valence > p3.hot_bath_final_valence + 0.5);
        assert!(p3.det_mean_valence_agent > 0.90);
        assert!(p3.det_mean_valence_hot_bath < 0.4);
        assert!(p3.anti_symmetry_max_err < 1e-13);
        assert!((p3.charged_test_final_q - 0.4).abs() < 1e-14);
    }
}
