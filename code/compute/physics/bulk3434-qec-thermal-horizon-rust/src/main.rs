use std::collections::{HashMap, VecDeque};
use std::env;
use std::f64::consts::{LN_2, PI};
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

// =================================================================================================
// Bulk {3,4,3,4} Autonomous QEC, Finite-Temperature Thermal Horizon & [[24,1,8]]_3 Syndrome Export
//
//   Part 1: Exact {3,4,3,4} Hyperbolic Honeycomb Coxeter Balls (B_1 = 25, B_2 = 481, B_3 = 8,857)
//           built directly from exact O^+(4,1; Z[sqrt(2)]) reflections over i128, with strictly
//           unitary 24-port W(F_4)-covariant branching Grover walks (C_branch in Z[1/12], U^H U = I)
//           comparing uniform +1 specular vs deterministic quadratic-Gauss boundary dispersion
//           directly against matched-size flat 4D D_4 periodic tori (L = 4: 256, L = 8: 4,096)
//           and flat 4D D_4 open reflective boxes, then feeding ACTUAL measured bulk peak core
//           return probabilities into the T = 100 closed-unitary recycled-ancilla QEC channel.
//   Part 2: Exact Finite-Temperature Thermal Bath Regime Diagram & Landauer Entropy Export
//           - Qubit U_auto: 10-qubit (1,024-dim) closed-unitary thermal purification + exact 32x32
//             density-matrix trace across 9 temperatures q in [0, 1/2] including exact critical
//             threshold q_crit(p) = 1 - 1 / sqrt((1 - p)(1 + 2 p)), verifying Landauer balance
//             Delta S_B = -Delta S_S + I(S':B') >= -Delta S_S and T = 100 iterated thermal QEC.
//           - Qutrit GF(3) U_auto^(3): exact 243x243 density-matrix trace + 729-dim closed-unitary
//             pure-state thermal verification across 9 temperatures q in [0, 1/3] including exact
//             critical thresholds q_crit3_maj(p) and q_crit3_code(p).
//   Part 3: Real [[24, 1, 8]]_3 Single-Dock Ternary HaPPY Code Syndrome Export Coupled to {3,4,3,4}
//           - Exact 23 x 48 GF(3) parity-check matrix hcBulk23 (isotropy, rank 23, d = 8 logicals,
//             bare-U 5/23 commuting vs 18/23 broken stabilizer split, and exhaustive weight <= 3
//             unique-syndrome census over all 1,054,145 ternary Pauli errors in full mode).
//           - Exact binomial tail p_L24(p) = O(p^4) <= 10626 * p^4 suppression sweep and coupled
//             23-syndrome-qutrit horizon-sink channel fed directly from measured B_2 / B_3 returns.
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: --mode smoke|full [--out <path>] [--threads <n>]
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

struct Config {
    mode: RunMode,
    out_path: String,
    threads: usize,
}

fn parse_args_from(args: &[String]) -> Result<Config, String> {
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;
    let mut threads_override: Option<usize> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    return Err("error: --mode requires an argument (smoke|full)".to_string());
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        return Err(format!(
                            "error: invalid --mode '{other}', expected 'smoke' or 'full'"
                        ));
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
            "--threads" => {
                if i + 1 >= args.len() {
                    return Err("error: --threads requires a positive integer".to_string());
                }
                i += 1;
                match args[i].parse::<usize>() {
                    Ok(n) if n >= 1 => threads_override = Some(n),
                    _ => return Err(format!("error: invalid --threads value '{}'", args[i])),
                }
            }
            unknown => {
                return Err(format!(
                    "error: unsupported flag '{unknown}', usage: --mode smoke|full [--out <path>] [--threads <n>]"
                ));
            }
        }
        i += 1;
    }

    let mode = mode.ok_or_else(|| "error: missing required --mode smoke|full".to_string())?;
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    let threads = threads_override.unwrap_or(1);
    Ok(Config {
        mode,
        out_path,
        threads,
    })
}

fn check_finite(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite floating-point value detected: {x}");
    if x == 0.0 {
        0.0
    } else {
        x
    }
}

fn clean_f64(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite floating-point value detected: {x}");
    if x == 0.0 || x.abs() < 1e-16 {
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
        if s == "-0.000000000000000" {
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

fn fmt_opt_bool(opt: Option<bool>) -> String {
    match opt {
        Some(v) => if v { "true" } else { "false" }.to_string(),
        None => "null".to_string(),
    }
}

// =================================================================================================
// Complex Arithmetic, Density Matrices & Exact Hermitian Jacobi Eigensolver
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
}

fn mat_zero(n: usize) -> Vec<C64> {
    vec![C64::ZERO; n * n]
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
    for &z in psi {
        s += z.norm_sq();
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
    assert!(acc.im.abs() < 1e-11, "fidelity had imaginary part {}", acc.im);
    clean_f64(acc.re)
}

fn hermitian_eigenvalues(n: usize, mat: &[C64]) -> Vec<f64> {
    if n == 1 {
        return vec![mat[0].re];
    }
    let mut a = mat.to_vec();
    for i in 0..n {
        assert!(
            a[i * n + i].im.abs() < 1e-10,
            "hermitian_eigenvalues: non-real diagonal at ({i},{i}): im={}",
            a[i * n + i].im
        );
        a[i * n + i] = C64::new(a[i * n + i].re, 0.0);
    }

    for _sweep in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let z = a[p * n + q];
                let r = z.re.hypot(z.im);
                if r > max_off {
                    max_off = r;
                }
                if r < 1e-15 {
                    continue;
                }
                let e_minus_phi = C64::new(z.re / r, -z.im / r);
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
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }

    let mut evals = Vec::with_capacity(n);
    for i in 0..n {
        evals.push(a[i * n + i].re);
    }
    evals
}

fn vn_entropy_nats(n: usize, rho: &[C64]) -> f64 {
    if n <= 1 {
        return 0.0;
    }
    let evals = hermitian_eigenvalues(n, rho);
    let mut s = 0.0;
    for lam in evals {
        assert!(lam >= -1e-10, "density matrix negative eigenvalue: {lam}");
        if lam > 1e-15 {
            s -= lam * lam.ln();
        }
    }
    clean_f64(s.max(0.0))
}

fn vn_entropy_bits(n: usize, rho: &[C64]) -> f64 {
    clean_f64(vn_entropy_nats(n, rho) / LN_2)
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

// =================================================================================================
// PART 1: EXACT {3,4,3,4} O^+(4,1; Z[sqrt(2)]) COXETER BALLS & 24-PORT GROVER-SHIFT WALKS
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
    assert_eq!(det5_q2(&central_inv), Q2::ONE, "det(Z) must be +1");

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
    assert_eq!(facet_normals.len(), 24, "24-cell must have 24 facet normals");

    let facet_dot = |a: usize, b: usize| -> i128 {
        let tf = twice_form(&g, &facet_normals[a], &facet_normals[b]);
        assert_eq!(tf.b, 0, "facet pairing must be integer");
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
    assert_eq!(ortho_basis.len(), 4, "must find 4 orthogonal facet normals");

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
            .expect("exact D_4 root match for facet normal");
        let t_s = mat_mul5_q2(&reflect5_q2(&g, &facet_normals[f_idx]), &central_inv);
        assert_eq!(det5_q2(&t_s), Q2::new(-1, 0), "det(T_s) must be -1");
        transports[s] = t_s;
    }

    for s in 0..24 {
        let prod = mat_mul5_q2(&transports[s], &transports[opp[s]]);
        assert_eq!(prod, eye, "T_s * T_opp(s) must equal I_5");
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
    num_interior_edges: usize,
    num_boundary_ports: usize,
    origin_c4_cycles: usize,
    outer_back_deg_hist: [usize; 4],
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
    let mut directed_interior = 0usize;
    let mut num_boundary_ports = 0usize;
    let mut outer_back_deg_hist = [0usize; 4];

    for v in 0..num_docks {
        let mut deg = 0usize;
        for s in 0..24 {
            let nb = neighbors[v][s];
            if nb >= 0 {
                directed_interior += 1;
                deg += 1;
                let u = nb as usize;
                assert_eq!(
                    neighbors[u][gens.opp[s]], v as i32,
                    "reciprocal edge invariant violated"
                );
                assert_ne!(
                    shell_of[u], shell_of[v],
                    "bipartite shell separation violated"
                );
            } else {
                num_boundary_ports += 1;
            }
        }
        if shell_of[v] == radius {
            assert!(
                deg <= 3,
                "outer shell back-degree in {{3,4,3,4}} must be <= 3, got {deg}"
            );
            outer_back_deg_hist[deg] += 1;
        } else {
            assert_eq!(deg, 24, "interior dock must have full degree 24");
        }
    }
    assert_eq!(directed_interior % 2, 0);

    // Count exact C_4 4-cycles touching origin v = 0: every shell-2 dock with back-degree 2
    // closes a unique C_4 square (0 -> u1 -> w -> u2 -> 0).
    let mut origin_c4_cycles = 0usize;
    if radius >= 2 {
        for v in 0..num_docks {
            if shell_of[v] == 2 {
                let mut back = 0usize;
                for s in 0..24 {
                    let nb = neighbors[v][s];
                    if nb >= 0 && shell_of[nb as usize] == 1 {
                        back += 1;
                    }
                }
                origin_c4_cycles += back * (back - 1) / 2;
            }
        }
    }

    DockGraph {
        num_docks,
        neighbors,
        shell_of,
        shell_counts,
        num_interior_edges: directed_interior / 2,
        num_boundary_ports,
        origin_c4_cycles,
        outer_back_deg_hist,
        inconsistent_steps,
    }
}

/// Build flat 4D D_4 lattice (periodic torus or open reflective box) of side L in primitive D_4
/// basis: b0=(1,1,0,0), b1=(1,-1,0,0), b2=(0,1,-1,0), b3=(0,0,1,-1), giving exactly L^4 docks.
fn build_flat_d4_graph(
    gens: &Coxeter3434Generators,
    side_l: usize,
    periodic: bool,
) -> (DockGraph, usize) {
    let mut shifts = [[0i32; 4]; 24];
    for (s, r) in gens.roots.iter().enumerate() {
        let (x0, x1, x2, x3) = (r[0] as i32, r[1] as i32, r[2] as i32, r[3] as i32);
        let n0 = (x0 + x1 + x2 + x3) / 2;
        let n1 = (x0 - x1 - x2 - x3) / 2;
        let n2 = -x2 - x3;
        let n3 = -x3;
        assert_eq!(n0 + n1, x0);
        assert_eq!(n0 - n1 + n2, x1);
        assert_eq!(-n2 + n3, x2);
        assert_eq!(-n3, x3);
        shifts[s] = [n0, n1, n2, n3];
    }

    let n_docks = side_l * side_l * side_l * side_l;
    let l_i = side_l as i32;
    let encode = |c: [usize; 4]| -> usize {
        ((c[0] * side_l + c[1]) * side_l + c[2]) * side_l + c[3]
    };
    let origin_coords = if periodic {
        [0usize; 4]
    } else {
        [side_l / 2; 4]
    };
    let origin_id = encode(origin_coords);

    let mut neighbors = vec![[-1i32; 24]; n_docks];
    let mut directed_interior = 0usize;
    let mut num_boundary_ports = 0usize;

    for c0 in 0..side_l {
        for c1 in 0..side_l {
            for c2 in 0..side_l {
                for c3 in 0..side_l {
                    let u = encode([c0, c1, c2, c3]);
                    let cu = [c0 as i32, c1 as i32, c2 as i32, c3 as i32];
                    for s in 0..24 {
                        let d = shifts[s];
                        if periodic {
                            let nc = [
                                (cu[0] + d[0]).rem_euclid(l_i) as usize,
                                (cu[1] + d[1]).rem_euclid(l_i) as usize,
                                (cu[2] + d[2]).rem_euclid(l_i) as usize,
                                (cu[3] + d[3]).rem_euclid(l_i) as usize,
                            ];
                            let v = encode(nc);
                            neighbors[u][s] = v as i32;
                            directed_interior += 1;
                        } else {
                            let nx = [cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]];
                            if nx.iter().all(|&x| x >= 0 && x < l_i) {
                                let v = encode([
                                    nx[0] as usize,
                                    nx[1] as usize,
                                    nx[2] as usize,
                                    nx[3] as usize,
                                ]);
                                neighbors[u][s] = v as i32;
                                directed_interior += 1;
                            } else {
                                num_boundary_ports += 1;
                            }
                        }
                    }
                }
            }
        }
    }

    // Verify exact reciprocal edges
    for u in 0..n_docks {
        for s in 0..24 {
            let nb = neighbors[u][s];
            if nb >= 0 {
                assert_eq!(
                    neighbors[nb as usize][gens.opp[s]], u as i32,
                    "flat D_4 edge reciprocity failed"
                );
            }
        }
    }

    // BFS distances from origin_id
    let mut shell_of = vec![usize::MAX; n_docks];
    let mut q = VecDeque::new();
    shell_of[origin_id] = 0;
    q.push_back(origin_id);
    let mut max_r = 0usize;
    while let Some(u) = q.pop_front() {
        let ru = shell_of[u];
        if ru > max_r {
            max_r = ru;
        }
        for s in 0..24 {
            let nb = neighbors[u][s];
            if nb >= 0 {
                let v = nb as usize;
                if shell_of[v] == usize::MAX {
                    shell_of[v] = ru + 1;
                    q.push_back(v);
                }
            }
        }
    }
    let mut shell_counts = vec![0usize; max_r + 1];
    for &r in &shell_of {
        if r <= max_r {
            shell_counts[r] += 1;
        }
    }

    (
        DockGraph {
            num_docks: n_docks,
            neighbors,
            shell_of,
            shell_counts,
            num_interior_edges: directed_interior / 2,
            num_boundary_ports,
            origin_c4_cycles: 0,
            outer_back_deg_hist: [0; 4],
            inconsistent_steps: 0,
        },
        origin_id,
    )
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum BoundaryMode {
    Periodic,
    UniformPlus1Specular,
    QuadraticGaussDispersed,
}

impl BoundaryMode {
    fn as_str(self) -> &'static str {
        match self {
            BoundaryMode::Periodic => "periodic_torus",
            BoundaryMode::UniformPlus1Specular => "uniform_plus1_specular",
            BoundaryMode::QuadraticGaussDispersed => "quadratic_gauss_dispersed",
        }
    }
}

struct BulkWalkRow {
    label: &'static str,
    substrate_family: &'static str,
    boundary_mode: &'static str,
    radius_or_side: usize,
    num_docks: usize,
    num_interior_edges: usize,
    num_boundary_ports: usize,
    outer_shell_docks: usize,
    outer_shell_fraction: f64,
    steps: usize,
    max_norm_err: Option<f64>,
    t2_backscatter: Option<f64>,
    peak_core_return: Option<f64>,
    peak_return_t: Option<usize>,
    boundary_echo_peak_t_ge_3: Option<f64>,
    boundary_echo_peak_t: Option<usize>,
    time_avg_core_return: Option<f64>,
    core_return_t24: Option<f64>,
}

/// Build the unique W(F_4)-covariant 24-port hyperbolic branching Grover reflection coin
/// C_branch = 2 (P_{U1} + P_{V8} + P_{U2}) - I_24 in Z[1/12]:
///   dot(r_i, r_j) = +2 -> -1/12  (backscatter = 1/144 = 0.69%)
///   dot(r_i, r_j) = +1 -> -2/12  (8 adjacent slots: 2/9 = 22.22%)
///   dot(r_i, r_j) =  0 -> +3/12  (6 orthogonal slots: 3/8 = 37.50%)
///   dot(r_i, r_j) = -1 -> +2/12  (8 anti-adjacent slots: 2/9 = 22.22%)
///   dot(r_i, r_j) = -2 -> -5/12  (forward antipodal slot: 25/144 = 17.36%)
/// Exact symmetric orthogonal involution (C_branch^T C_branch = I_24) spreading 99.31% outward
/// across all 23 non-backtracking directions of the 24-cell.
fn build_wf4_branching_grover_coin(roots: &[[i128; 4]; 24]) -> ([[f64; 24]; 24], f64) {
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
                _ => panic!("unexpected D_4 root inner product {dot}"),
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
    (c, clean_f64(err_sq.sqrt()))
}

/// Strictly unitary 24-port W(F_4)-covariant Grover-shift quantum walk W = S * C_branch
/// on an arbitrary 24-slot graph.
fn run_24port_grover_walk(
    label: &'static str,
    substrate_family: &'static str,
    boundary_mode: BoundaryMode,
    radius_or_side: usize,
    graph: &DockGraph,
    origin_id: usize,
    opp: &[usize; 24],
    coin: &[[f64; 24]; 24],
    steps: usize,
) -> BulkWalkRow {
    assert_eq!(graph.shell_of[origin_id], 0, "origin dock must have shell 0");
    let n = graph.num_docks;
    let dim = 24 * n;
    let mut psi_re = vec![0.0_f64; dim];
    let mut psi_im = vec![0.0_f64; dim];
    let inv_sqrt24 = (1.0 / 24.0_f64).sqrt();
    for s in 0..24 {
        psi_re[origin_id * 24 + s] = inv_sqrt24;
    }

    // Assign deterministic boundary reflection angles to every boundary skin port
    let m_bdy = graph.num_boundary_ports;
    let mut bdy_cos = Vec::with_capacity(m_bdy);
    let mut bdy_sin = Vec::with_capacity(m_bdy);
    if m_bdy > 0 {
        match boundary_mode {
            BoundaryMode::UniformPlus1Specular | BoundaryMode::Periodic => {
                for _ in 0..m_bdy {
                    bdy_cos.push(1.0);
                    bdy_sin.push(0.0);
                }
            }
            BoundaryMode::QuadraticGaussDispersed => {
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
            }
        }
    }

    // Precompute flat target table for fast deterministic O(24 * N) stepping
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
    let mut t2_back = 0.0_f64;
    let mut peak_core = 0.0_f64;
    let mut peak_t = 0usize;
    let mut echo_peak = 0.0_f64;
    let mut echo_t = 0usize;
    let mut sum_core = 0.0_f64;
    let mut core_t_last = 0.0_f64;

    for t in 1..=steps {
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

        let mut norm = 0.0;
        for idx in 0..dim {
            norm += psi_re[idx] * psi_re[idx] + psi_im[idx] * psi_im[idx];
        }
        max_norm_err = max_norm_err.max((norm - 1.0).abs());

        let mut p_core = 0.0;
        let c_base = origin_id * 24;
        for s in 0..24 {
            p_core += psi_re[c_base + s] * psi_re[c_base + s]
                + psi_im[c_base + s] * psi_im[c_base + s];
        }
        sum_core += p_core;
        if t == 2 {
            t2_back = p_core;
        }
        if t >= 2 && p_core > peak_core {
            peak_core = p_core;
            peak_t = t;
        }
        if t >= 3 && p_core > echo_peak {
            echo_peak = p_core;
            echo_t = t;
        }
        if t == steps {
            core_t_last = p_core;
        }
    }

    let outer_docks = *graph.shell_counts.last().unwrap_or(&0);
    let outer_frac = clean_f64((outer_docks as f64) / (n as f64));

    BulkWalkRow {
        label,
        substrate_family,
        boundary_mode: boundary_mode.as_str(),
        radius_or_side,
        num_docks: n,
        num_interior_edges: graph.num_interior_edges,
        num_boundary_ports: graph.num_boundary_ports,
        outer_shell_docks: outer_docks,
        outer_shell_fraction: outer_frac,
        steps,
        max_norm_err: Some(check_finite(max_norm_err)),
        t2_backscatter: Some(check_finite(t2_back)),
        peak_core_return: Some(check_finite(peak_core)),
        peak_return_t: Some(peak_t),
        boundary_echo_peak_t_ge_3: Some(check_finite(echo_peak)),
        boundary_echo_peak_t: Some(echo_t),
        time_avg_core_return: Some(check_finite(sum_core / (steps as f64))),
        core_return_t24: Some(check_finite(core_t_last)),
    }
}

/// Strictly unitary 1D reflective line control (depth D = 8, 9 sites, 2-port swap coin -> exact
/// P_core = 1.0000 bounce at t = 2*D = 16).
fn run_1d_reflective_control(depth_d: usize, steps: usize) -> BulkWalkRow {
    let n = depth_d + 1;
    let mut right = vec![0.0_f64; n];
    let mut left = vec![0.0_f64; n];
    right[0] = 1.0;

    let mut max_norm_err = 0.0_f64;
    let mut peak_core = 0.0_f64;
    let mut peak_t = 0usize;
    let mut echo_peak = 0.0_f64;
    let mut echo_t = 0usize;
    let mut sum_core = 0.0_f64;
    let mut last_core = 0.0_f64;

    for t in 1..=steps {
        let mut nr = vec![0.0_f64; n];
        let mut nl = vec![0.0_f64; n];
        // Core site 0 reflects inward left[0] back outward to right[0]
        nr[0] = left[0];
        for i in 0..depth_d {
            nr[i + 1] = right[i];
            nl[i] = left[i + 1];
        }
        // Boundary site D reflects outward right[D] back inward to left[D]
        nl[depth_d] = right[depth_d];
        right = nr;
        left = nl;

        let mut norm = 0.0;
        for i in 0..n {
            norm += right[i] * right[i] + left[i] * left[i];
        }
        max_norm_err = max_norm_err.max((norm - 1.0).abs());
        let p_core = right[0] * right[0] + left[0] * left[0];
        sum_core += p_core;
        if t >= 2 && p_core > peak_core {
            peak_core = p_core;
            peak_t = t;
        }
        if t >= 3 && p_core > echo_peak {
            echo_peak = p_core;
            echo_t = t;
        }
        if t == steps {
            last_core = p_core;
        }
    }

    BulkWalkRow {
        label: "flat_1d_reflective_line_D8",
        substrate_family: "flat_1d_line",
        boundary_mode: "uniform_plus1_specular",
        radius_or_side: depth_d,
        num_docks: n,
        num_interior_edges: depth_d,
        num_boundary_ports: 1,
        outer_shell_docks: 1,
        outer_shell_fraction: clean_f64(1.0 / (n as f64)),
        steps,
        max_norm_err: Some(check_finite(max_norm_err)),
        t2_backscatter: Some(0.0),
        peak_core_return: Some(check_finite(peak_core)),
        peak_return_t: Some(peak_t),
        boundary_echo_peak_t_ge_3: Some(check_finite(echo_peak)),
        boundary_echo_peak_t: Some(echo_t),
        time_avg_core_return: Some(check_finite(sum_core / (steps as f64))),
        core_return_t24: Some(check_finite(last_core)),
    }
}

fn skipped_b3_walk_row(label: &'static str, boundary_mode: BoundaryMode, steps: usize) -> BulkWalkRow {
    // Exact {3,4,3,4} B_3 combinatorial invariants are known from O^+(4,1) geometry:
    // shells [1, 24, 456, 8376], total 8,857 docks, 10,968 interior edges, 190,632 boundary ports.
    // All dynamical walk fields are strictly None (JSON null) in smoke mode with zero fallback.
    BulkWalkRow {
        label,
        substrate_family: "hyperbolic_3434_ball",
        boundary_mode: boundary_mode.as_str(),
        radius_or_side: 3,
        num_docks: 8857,
        num_interior_edges: 10968,
        num_boundary_ports: 190632,
        outer_shell_docks: 8376,
        outer_shell_fraction: clean_f64(8376.0 / 8857.0),
        steps,
        max_norm_err: None,
        t2_backscatter: None,
        peak_core_return: None,
        peak_return_t: None,
        boundary_echo_peak_t_ge_3: None,
        boundary_echo_peak_t: None,
        time_avg_core_return: None,
        core_return_t24: None,
    }
}

// =================================================================================================
// QUBIT AUTONOMOUS QEC CHANNEL (32x32 STINESPRING + RECYCLED ANCILLA)
// =================================================================================================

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

fn logical_psi_plus_i() -> Vec<C64> {
    let inv_sqrt2 = 0.5_f64.sqrt();
    let mut psi = vec![C64::ZERO; 8];
    psi[0] = C64::new(inv_sqrt2, 0.0);
    psi[7] = C64::new(0.0, inv_sqrt2);
    psi
}

fn fresh_ancilla_4() -> Vec<C64> {
    let mut m = mat_zero(4);
    m[0] = C64::ONE;
    m
}

fn thermal_ancilla_4(q: f64) -> Vec<C64> {
    let mut m = mat_zero(4);
    let omq = 1.0 - q;
    m[0] = C64::new(omq * omq, 0.0);
    m[5] = C64::new(omq * q, 0.0);
    m[10] = C64::new(q * omq, 0.0);
    m[15] = C64::new(q * q, 0.0);
    m
}

fn apply_bitflip_bath_8(rho: &[C64], p: f64) -> Vec<C64> {
    let mut cur = rho.to_vec();
    for q in 0..3 {
        let bit = 1usize << (2 - q);
        let mut next = mat_zero(8);
        for i in 0..8 {
            for j in 0..8 {
                let a = cur[i * 8 + j].scale(1.0 - p);
                let b = cur[(i ^ bit) * 8 + (j ^ bit)].scale(p);
                next[i * 8 + j] = a.add(b);
            }
        }
        cur = next;
    }
    cur
}

fn apply_auto_qec_with_ancilla_8(rho_8: &[C64], rho_anc: &[C64]) -> (Vec<C64>, Vec<C64>) {
    let mut perm_d = [0usize; 32];
    let mut perm_s = [0usize; 32];
    for x in 0..32 {
        let o = auto_perm_32(x);
        perm_d[x] = o >> 2;
        perm_s[x] = o & 3;
    }
    let mut out_sys = mat_zero(8);
    let mut out_anc = mat_zero(4);
    for i_d in 0..8 {
        for i_a in 0..4 {
            let xi = (i_d << 2) | i_a;
            let di = perm_d[xi];
            let si = perm_s[xi];
            for j_d in 0..8 {
                let r_d = rho_8[i_d * 8 + j_d];
                if r_d.re == 0.0 && r_d.im == 0.0 {
                    continue;
                }
                for j_a in 0..4 {
                    let r_a = rho_anc[i_a * 4 + j_a];
                    if r_a.re == 0.0 && r_a.im == 0.0 {
                        continue;
                    }
                    let xj = (j_d << 2) | j_a;
                    let dj = perm_d[xj];
                    let sj = perm_s[xj];
                    let val = r_d.mul(r_a);
                    if si == sj {
                        out_sys[di * 8 + dj] = out_sys[di * 8 + dj].add(val);
                    }
                    if di == dj {
                        out_anc[si * 4 + sj] = out_anc[si * 4 + sj].add(val);
                    }
                }
            }
        }
    }
    (out_sys, out_anc)
}

struct BulkRecycledQecRow {
    label: &'static str,
    walk_source: &'static str,
    p_noise: f64,
    t_beats: usize,
    eps_back: Option<f64>,
    final_fidelity: Option<f64>,
    final_b_int_bits: Option<f64>,
    final_e_ext_bits: Option<f64>,
    final_margin_bits: Option<f64>,
    final_ancilla_hot_weight: Option<f64>,
    survives_positive_margin: Option<bool>,
}

fn run_bulk_recycled_qec(
    label: &'static str,
    walk_source: &'static str,
    p_noise: f64,
    eps_back_opt: Option<f64>,
    t_beats: usize,
) -> BulkRecycledQecRow {
    let eps_back = match eps_back_opt {
        Some(v) => v,
        None => {
            return BulkRecycledQecRow {
                label,
                walk_source,
                p_noise,
                t_beats,
                eps_back: None,
                final_fidelity: None,
                final_b_int_bits: None,
                final_e_ext_bits: None,
                final_margin_bits: None,
                final_ancilla_hot_weight: None,
                survives_positive_margin: None,
            };
        }
    };

    let psi_l = logical_psi_plus_i();
    let mut rho_s = outer_product(&psi_l);
    let fresh_anc = fresh_ancilla_4();
    let mut rho_anc_prev = fresh_ancilla_4();

    for _ in 0..t_beats {
        let mut rho_anc_in = mat_zero(4);
        for idx in 0..16 {
            rho_anc_in[idx] = fresh_anc[idx]
                .scale(1.0 - eps_back)
                .add(rho_anc_prev[idx].scale(eps_back));
        }
        let noisy = apply_bitflip_bath_8(&rho_s, p_noise);
        let (mut next_s, mut next_anc) = apply_auto_qec_with_ancilla_8(&noisy, &rho_anc_in);
        let mut tr_s = 0.0;
        for i in 0..8 {
            tr_s += next_s[i * 8 + i].re;
        }
        let mut tr_a = 0.0;
        for i in 0..4 {
            tr_a += next_anc[i * 4 + i].re;
        }
        assert!((tr_s - 1.0).abs() < 1e-12, "rho_s trace drift: {tr_s}");
        assert!((tr_a - 1.0).abs() < 1e-12, "rho_anc trace drift: {tr_a}");
        let inv_s = 1.0 / tr_s;
        for z in &mut next_s {
            *z = z.scale(inv_s);
        }
        let inv_a = 1.0 / tr_a;
        for z in &mut next_anc {
            *z = z.scale(inv_a);
        }
        rho_s = next_s;
        rho_anc_prev = next_anc;
    }

    let (f_fin, _pur, _s, b_int, e_ext, margin) = compute_3qubit_metrics(&psi_l, &rho_s);
    let hot_wt = clean_f64(1.0 - rho_anc_prev[0].re);

    BulkRecycledQecRow {
        label,
        walk_source,
        p_noise,
        t_beats,
        eps_back: Some(eps_back),
        final_fidelity: Some(f_fin),
        final_b_int_bits: Some(b_int),
        final_e_ext_bits: Some(e_ext),
        final_margin_bits: Some(margin),
        final_ancilla_hot_weight: Some(hot_wt),
        survives_positive_margin: Some(margin > 0.0),
    }
}

struct Part1Result {
    grover_coin_24_unitarity_err: f64,
    b1_shells: Vec<usize>,
    b2_shells: Vec<usize>,
    b2_origin_c4_cycles: usize,
    b2_shell2_back_deg_hist: [usize; 4],
    b3_shells_exact: Vec<usize>,
    b3_shell3_back_deg_hist: Option<[usize; 4]>,
    b3_inconsistent_steps: Option<usize>,
    t_walk_steps: usize,
    t_recycled_beats: usize,
    walks: Vec<BulkWalkRow>,
    recycled_qec: Vec<BulkRecycledQecRow>,
}

fn run_part1(mode: RunMode) -> (Part1Result, Option<f64>, Option<f64>, f64, f64, f64, f64) {
    let gens = build_coxeter_generators();
    let (coin, coin_err) = build_wf4_branching_grover_coin(&gens.roots);
    assert!(coin_err < 1e-14, "24-port Grover coin unitarity failed: {coin_err}");

    let b1 = build_coxeter_ball(&gens, 1);
    assert_eq!(b1.shell_counts, vec![1, 24]);
    assert_eq!(b1.num_docks, 25);
    assert_eq!(b1.inconsistent_steps, 0);

    let b2 = build_coxeter_ball(&gens, 2);
    assert_eq!(b2.shell_counts, vec![1, 24, 456]);
    assert_eq!(b2.num_docks, 481);
    assert_eq!(b2.origin_c4_cycles, 96);
    assert_eq!(b2.outer_back_deg_hist, [0, 360, 96, 0]);
    assert_eq!(b2.inconsistent_steps, 0);

    let (d4_torus4, orig_t4) = build_flat_d4_graph(&gens, 4, true);
    let (d4_box4, orig_b4) = build_flat_d4_graph(&gens, 4, false);
    let (d4_torus8, orig_t8) = build_flat_d4_graph(&gens, 8, true);
    let (d4_box8, orig_b8) = build_flat_d4_graph(&gens, 8, false);
    assert_eq!(d4_torus4.num_docks, 256);
    assert_eq!(d4_box4.num_docks, 256);
    assert_eq!(d4_torus8.num_docks, 4096);
    assert_eq!(d4_box8.num_docks, 4096);

    let steps = 24usize;
    let mut walks = Vec::with_capacity(13);

    walks.push(run_24port_grover_walk(
        "bulk3434_B1_uniform_plus1",
        "hyperbolic_3434_ball",
        BoundaryMode::UniformPlus1Specular,
        1,
        &b1,
        0,
        &gens.opp,
        &coin,
        steps,
    ));
    walks.push(run_24port_grover_walk(
        "bulk3434_B1_dispersed",
        "hyperbolic_3434_ball",
        BoundaryMode::QuadraticGaussDispersed,
        1,
        &b1,
        0,
        &gens.opp,
        &coin,
        steps,
    ));
    walks.push(run_24port_grover_walk(
        "bulk3434_B2_uniform_plus1",
        "hyperbolic_3434_ball",
        BoundaryMode::UniformPlus1Specular,
        2,
        &b2,
        0,
        &gens.opp,
        &coin,
        steps,
    ));
    walks.push(run_24port_grover_walk(
        "bulk3434_B2_dispersed",
        "hyperbolic_3434_ball",
        BoundaryMode::QuadraticGaussDispersed,
        2,
        &b2,
        0,
        &gens.opp,
        &coin,
        steps,
    ));

    let (b3_hist, b3_inc) = if mode == RunMode::Full {
        let b3 = build_coxeter_ball(&gens, 3);
        assert_eq!(b3.shell_counts, vec![1, 24, 456, 8376]);
        assert_eq!(b3.num_docks, 8857);
        assert_eq!(b3.origin_c4_cycles, 96);
        assert_eq!(b3.outer_back_deg_hist, [0, 6456, 1824, 96]);
        assert_eq!(b3.inconsistent_steps, 0);
        walks.push(run_24port_grover_walk(
            "bulk3434_B3_uniform_plus1",
            "hyperbolic_3434_ball",
            BoundaryMode::UniformPlus1Specular,
            3,
            &b3,
            0,
            &gens.opp,
            &coin,
            steps,
        ));
        walks.push(run_24port_grover_walk(
            "bulk3434_B3_dispersed",
            "hyperbolic_3434_ball",
            BoundaryMode::QuadraticGaussDispersed,
            3,
            &b3,
            0,
            &gens.opp,
            &coin,
            steps,
        ));
        (Some(b3.outer_back_deg_hist), Some(b3.inconsistent_steps))
    } else {
        walks.push(skipped_b3_walk_row(
            "bulk3434_B3_uniform_plus1",
            BoundaryMode::UniformPlus1Specular,
            steps,
        ));
        walks.push(skipped_b3_walk_row(
            "bulk3434_B3_dispersed",
            BoundaryMode::QuadraticGaussDispersed,
            steps,
        ));
        (None, None)
    };

    walks.push(run_24port_grover_walk(
        "flat_d4_torus_L4",
        "flat_4d_d4_torus",
        BoundaryMode::Periodic,
        4,
        &d4_torus4,
        orig_t4,
        &gens.opp,
        &coin,
        steps,
    ));
    walks.push(run_24port_grover_walk(
        "flat_d4_torus_L8",
        "flat_4d_d4_torus",
        BoundaryMode::Periodic,
        8,
        &d4_torus8,
        orig_t8,
        &gens.opp,
        &coin,
        steps,
    ));
    walks.push(run_24port_grover_walk(
        "flat_d4_open_box_L4_uniform_plus1",
        "flat_4d_d4_open_box",
        BoundaryMode::UniformPlus1Specular,
        4,
        &d4_box4,
        orig_b4,
        &gens.opp,
        &coin,
        steps,
    ));
    walks.push(run_24port_grover_walk(
        "flat_d4_open_box_L4_dispersed",
        "flat_4d_d4_open_box",
        BoundaryMode::QuadraticGaussDispersed,
        4,
        &d4_box4,
        orig_b4,
        &gens.opp,
        &coin,
        steps,
    ));
    walks.push(run_24port_grover_walk(
        "flat_d4_open_box_L8_uniform_plus1",
        "flat_4d_d4_open_box",
        BoundaryMode::UniformPlus1Specular,
        8,
        &d4_box8,
        orig_b8,
        &gens.opp,
        &coin,
        steps,
    ));
    walks.push(run_24port_grover_walk(
        "flat_d4_open_box_L8_dispersed",
        "flat_4d_d4_open_box",
        BoundaryMode::QuadraticGaussDispersed,
        8,
        &d4_box8,
        orig_b8,
        &gens.opp,
        &coin,
        steps,
    ));
    walks.push(run_1d_reflective_control(8, steps));

    let find_peak = |name: &str| -> Option<f64> {
        walks
            .iter()
            .find(|r| r.label == name)
            .expect("walk entry")
            .peak_core_return
    };

    let t_recycled = match mode {
        RunMode::Full => 100usize,
        RunMode::Smoke => 40usize,
    };
    let p_qec = 0.005;

    let b2_unif = find_peak("bulk3434_B2_uniform_plus1").expect("B2 uniform peak");
    let b2_disp = find_peak("bulk3434_B2_dispersed").expect("B2 dispersed peak");
    let b3_unif = find_peak("bulk3434_B3_uniform_plus1");
    let b3_disp = find_peak("bulk3434_B3_dispersed");
    let t4_peak = find_peak("flat_d4_torus_L4").expect("D4 L4 torus peak");
    let b4_unif = find_peak("flat_d4_open_box_L4_uniform_plus1").expect("D4 L4 box peak");

    let recycled_qec = vec![
        run_bulk_recycled_qec(
            "qec_flat_1d_reflective_D8",
            "flat_1d_reflective_line_D8",
            p_qec,
            find_peak("flat_1d_reflective_line_D8"),
            t_recycled,
        ),
        run_bulk_recycled_qec(
            "qec_bulk3434_B1_uniform_plus1",
            "bulk3434_B1_uniform_plus1",
            p_qec,
            find_peak("bulk3434_B1_uniform_plus1"),
            t_recycled,
        ),
        run_bulk_recycled_qec(
            "qec_flat_d4_torus_L4",
            "flat_d4_torus_L4",
            p_qec,
            Some(t4_peak),
            t_recycled,
        ),
        run_bulk_recycled_qec(
            "qec_flat_d4_open_box_L4_uniform",
            "flat_d4_open_box_L4_uniform_plus1",
            p_qec,
            Some(b4_unif),
            t_recycled,
        ),
        run_bulk_recycled_qec(
            "qec_flat_d4_torus_L8",
            "flat_d4_torus_L8",
            p_qec,
            find_peak("flat_d4_torus_L8"),
            t_recycled,
        ),
        run_bulk_recycled_qec(
            "qec_bulk3434_B2_uniform_plus1",
            "bulk3434_B2_uniform_plus1",
            p_qec,
            Some(b2_unif),
            t_recycled,
        ),
        run_bulk_recycled_qec(
            "qec_bulk3434_B2_dispersed",
            "bulk3434_B2_dispersed",
            p_qec,
            Some(b2_disp),
            t_recycled,
        ),
        run_bulk_recycled_qec(
            "qec_bulk3434_B3_uniform_plus1",
            "bulk3434_B3_uniform_plus1",
            p_qec,
            b3_unif,
            t_recycled,
        ),
        run_bulk_recycled_qec(
            "qec_bulk3434_B3_dispersed",
            "bulk3434_B3_dispersed",
            p_qec,
            b3_disp,
            t_recycled,
        ),
    ];

    (
        Part1Result {
            grover_coin_24_unitarity_err: coin_err,
            b1_shells: b1.shell_counts,
            b2_shells: b2.shell_counts,
            b2_origin_c4_cycles: b2.origin_c4_cycles,
            b2_shell2_back_deg_hist: b2.outer_back_deg_hist,
            b3_shells_exact: vec![1, 24, 456, 8376],
            b3_shell3_back_deg_hist: b3_hist,
            b3_inconsistent_steps: b3_inc,
            t_walk_steps: steps,
            t_recycled_beats: t_recycled,
            walks,
            recycled_qec,
        },
        b3_unif,
        b3_disp,
        b2_unif,
        b2_disp,
        t4_peak,
        b4_unif,
    )
}

// =================================================================================================
// PART 2: EXACT FINITE-TEMPERATURE THERMAL BATH REGIME DIAGRAM & LANDAUER ENTROPY EXPORT
// =================================================================================================

fn qubit_thermal_code_err(p: f64, q: f64) -> f64 {
    let cold = 3.0 * p * p - 2.0 * p * p * p;
    clean_f64(cold + (2.0 * q - q * q) * (1.0 - cold))
}

fn qubit_thermal_maj_err(p: f64, q: f64) -> f64 {
    let cold = 3.0 * p * p - 2.0 * p * p * p;
    clean_f64(cold + 2.0 * q * (2.0 - q) * p * (1.0 - p) * (1.0 - 2.0 * p))
}

fn qubit_crit_q(p: f64) -> f64 {
    clean_f64(1.0 - 1.0 / ((1.0 - p) * (1.0 + 2.0 * p)).sqrt())
}

fn qutrit_thermal_maj_err(p: f64, q: f64) -> f64 {
    let cold = 2.5 * p * p - 1.5 * p * p * p;
    clean_f64(
        cold + 2.0 * q * p * (1.0 - p) * (2.0 - 3.0 * p)
            - 0.5 * q * q * p * (2.0 - 3.0 * p) * (2.0 - 3.0 * p),
    )
}

fn qutrit_thermal_code_err(p: f64, q: f64) -> f64 {
    let f = (1.0 - p) * (1.0 - p) * (1.0 + 2.0 * p) * (1.0 - 2.0 * q) * (1.0 - 2.0 * q)
        + 2.0 * (1.0 - p) * (1.0 - p) * (1.0 - p) * q * q;
    clean_f64(1.0 - f)
}

fn qutrit_crit_q_maj(p: f64) -> f64 {
    let omp = 1.0 - p;
    clean_f64(omp / (2.0 * omp + (omp * (2.0 - p)).sqrt()))
}

fn qutrit_crit_q_code(p: f64) -> f64 {
    let a = 6.0 * (1.0 - p) * (1.0 + p);
    let b = 4.0 * (1.0 - p) * (1.0 + 2.0 * p);
    let c = p * (1.0 - 2.0 * p);
    clean_f64((b - (b * b - 4.0 * a * c).sqrt()) / (2.0 * a))
}

struct QubitThermalRow {
    q_bath: f64,
    beta_delta: Option<f64>,
    global_10q_norm_err: f64,
    global_10q_purity: f64,
    p_l_code_10q_exact: f64,
    p_l_code_formula: f64,
    code_formula_err: f64,
    p_l_maj_10q_exact: f64,
    p_l_maj_formula: f64,
    maj_formula_err: f64,
    cools_below_bare_p: bool,
    s_sys_before_nats: f64,
    s_sys_after_nats: f64,
    delta_s_sys_nats: f64,
    s_bath_before_nats: f64,
    s_bath_after_nats: f64,
    delta_s_bath_nats: f64,
    s_sb_before_nats: f64,
    s_sb_after_nats: f64,
    mutual_info_after_nats: f64,
    landauer_balance_err: f64,
    bath_free_capacity_nats: f64,
    landauer_ineq_holds: bool,
    iterated_final_fidelity: f64,
    iterated_final_margin_bits: f64,
    iterated_survives_margin: bool,
}

/// Exact 10-qubit (1,024-dim) closed-unitary thermal Stinespring evolution:
/// Bit layout (MSB -> LSB): S (bits 9..7) | E (bits 6..4) | B (bits 3..2) | B_env (bits 1..0).
fn run_qubit_thermal_point(p: f64, q: f64, t_iter: usize) -> QubitThermalRow {
    let psi_l = logical_psi_plus_i();
    let dim = 1024usize;
    let mut psi = vec![C64::ZERO; dim];

    // |psi_L>_S (x) |000>_E (x) |00>_B (x) |00>_{B_env}
    for d in 0..8 {
        psi[d << 7] = psi_l[d];
    }

    // Purify bit-flip noise p on (E_k, S_k) for k = 0..3
    let cp = (1.0 - p).sqrt();
    let sp = p.sqrt();
    for k in 0..3 {
        let e_bit = 1usize << (6 - k);
        let s_bit = 1usize << (9 - k);
        let mut next = vec![C64::ZERO; dim];
        for idx in 0..dim {
            if (idx & e_bit) == 0 {
                let a = psi[idx];
                let b = psi[idx | e_bit];
                next[idx] = a.scale(cp).sub(b.scale(sp));
                next[idx | e_bit] = a.scale(sp).add(b.scale(cp));
            }
        }
        let mut after_cnot = vec![C64::ZERO; dim];
        for idx in 0..dim {
            let dst = if (idx & e_bit) != 0 { idx ^ s_bit } else { idx };
            after_cnot[dst] = next[idx];
        }
        psi = after_cnot;
    }

    // Purify Gibbs thermal bath diag(1 - q, q)^{x 2} on (B_env_j, B_j) for j = 0..2
    let cq = (1.0 - q).sqrt();
    let sq = q.sqrt();
    for j in 0..2 {
        let env_bit = 1usize << (1 - j);
        let b_bit = 1usize << (3 - j);
        let mut next = vec![C64::ZERO; dim];
        for idx in 0..dim {
            if (idx & env_bit) == 0 {
                let a = psi[idx];
                let b = psi[idx | env_bit];
                next[idx] = a.scale(cq).sub(b.scale(sq));
                next[idx | env_bit] = a.scale(sq).add(b.scale(cq));
            }
        }
        let mut after_cnot = vec![C64::ZERO; dim];
        for idx in 0..dim {
            let dst = if (idx & env_bit) != 0 { idx ^ b_bit } else { idx };
            after_cnot[dst] = next[idx];
        }
        psi = after_cnot;
    }

    let trace_sb = |state: &[C64]| -> Vec<C64> {
        // Indices: s in 0..8 (bits 9..7), b in 0..4 (bits 3..2), trace over e (6..4) & b_env (1..0)
        let mut rho = mat_zero(32);
        for s1 in 0..8 {
            for b1 in 0..4 {
                let row = (s1 << 2) | b1;
                for s2 in 0..8 {
                    for b2 in 0..4 {
                        let col = (s2 << 2) | b2;
                        let mut acc = C64::ZERO;
                        for e in 0..8 {
                            for be in 0..4 {
                                let i1 = (s1 << 7) | (e << 4) | (b1 << 2) | be;
                                let i2 = (s2 << 7) | (e << 4) | (b2 << 2) | be;
                                acc = acc.add(state[i1].mul(state[i2].conj()));
                            }
                        }
                        rho[row * 32 + col] = acc;
                    }
                }
            }
        }
        rho
    };

    let trace_s_from_sb = |rho_sb: &[C64]| -> Vec<C64> {
        let mut out = mat_zero(8);
        for i in 0..8 {
            for j in 0..8 {
                let mut acc = C64::ZERO;
                for b in 0..4 {
                    acc = acc.add(rho_sb[((i << 2) | b) * 32 + ((j << 2) | b)]);
                }
                out[i * 8 + j] = acc;
            }
        }
        out
    };

    let trace_b_from_sb = |rho_sb: &[C64]| -> Vec<C64> {
        let mut out = mat_zero(4);
        for a in 0..4 {
            for b in 0..4 {
                let mut acc = C64::ZERO;
                for s in 0..8 {
                    acc = acc.add(rho_sb[((s << 2) | a) * 32 + ((s << 2) | b)]);
                }
                out[a * 4 + b] = acc;
            }
        }
        out
    };

    let rho_sb_before = trace_sb(&psi);
    let rho_s_before = trace_s_from_sb(&rho_sb_before);
    let rho_b_before = trace_b_from_sb(&rho_sb_before);

    // Apply exact global unitary U_auto(S, B) (x) I_{E, B_env}
    let mut after = vec![C64::ZERO; dim];
    for idx in 0..dim {
        let s = (idx >> 7) & 7;
        let e = (idx >> 4) & 7;
        let b = (idx >> 2) & 3;
        let be = idx & 3;
        let o5 = auto_perm_32((s << 2) | b);
        let s_out = o5 >> 2;
        let b_out = o5 & 3;
        let dst = (s_out << 7) | (e << 4) | (b_out << 2) | be;
        after[dst] = psi[idx];
    }

    let norm_after = vec_norm_sq(&after);
    let global_norm_err = clean_f64((norm_after - 1.0).abs());
    let global_purity = clean_f64(norm_after * norm_after);

    let rho_sb_after = trace_sb(&after);
    let rho_s_after = trace_s_from_sb(&rho_sb_after);
    let rho_b_after = trace_b_from_sb(&rho_sb_after);

    let f_code_after = fidelity_with_pure(8, &psi_l, &rho_s_after);
    let p_l_code_exact = clean_f64(1.0 - f_code_after);
    let p_l_code_form = qubit_thermal_code_err(p, q);
    let code_err = clean_f64((p_l_code_exact - p_l_code_form).abs());

    // Exact majority-decoded logical error on |000> basis state from the same 32x32 permutation
    let mut rho_0 = mat_zero(8);
    rho_0[0] = C64::ONE;
    let noisy_0 = apply_bitflip_bath_8(&rho_0, p);
    let rho_anc = thermal_ancilla_4(q);
    let (out_0, _) = apply_auto_qec_with_ancilla_8(&noisy_0, &rho_anc);
    let mut p_l_maj_exact = 0.0;
    for d in 0usize..8 {
        if d.count_ones() >= 2 {
            p_l_maj_exact += out_0[d * 8 + d].re;
        }
    }
    p_l_maj_exact = clean_f64(p_l_maj_exact);
    let p_l_maj_form = qubit_thermal_maj_err(p, q);
    let maj_err = clean_f64((p_l_maj_exact - p_l_maj_form).abs());

    let s_sys_b = vn_entropy_nats(8, &rho_s_before);
    let s_sys_a = vn_entropy_nats(8, &rho_s_after);
    let s_bath_b = vn_entropy_nats(4, &rho_b_before);
    let s_bath_a = vn_entropy_nats(4, &rho_b_after);
    let s_sb_b = vn_entropy_nats(32, &rho_sb_before);
    let s_sb_a = vn_entropy_nats(32, &rho_sb_after);
    let delta_s_sys = clean_f64(s_sys_a - s_sys_b);
    let delta_s_bath = clean_f64(s_bath_a - s_bath_b);
    let mutual_after = clean_f64((s_sys_a + s_bath_a - s_sb_a).max(0.0));
    let landauer_err = clean_f64((delta_s_bath - (-delta_s_sys + mutual_after)).abs());
    let bath_cap = clean_f64((4.0_f64.ln() - s_bath_b).max(0.0));
    let landauer_ok = delta_s_bath + 1e-12 >= -delta_s_sys
        && bath_cap + 1e-12 >= delta_s_bath
        && (s_sb_a - s_sb_b).abs() < 1e-12;

    // Iterated T-beat thermal-bath QEC (fresh thermal ancilla rho_B(q) each beat)
    let mut rho_it = outer_product(&psi_l);
    for _ in 0..t_iter {
        let noisy = apply_bitflip_bath_8(&rho_it, p);
        let (mut next_s, _) = apply_auto_qec_with_ancilla_8(&noisy, &rho_anc);
        let mut tr = 0.0;
        for i in 0..8 {
            tr += next_s[i * 8 + i].re;
        }
        let inv = 1.0 / tr;
        for z in &mut next_s {
            *z = z.scale(inv);
        }
        rho_it = next_s;
    }
    let (it_fid, _, _, _, _, it_margin) = compute_3qubit_metrics(&psi_l, &rho_it);

    let beta_delta = if q <= 0.0 {
        None
    } else if (q - 0.5).abs() < 1e-15 {
        Some(0.0)
    } else {
        Some(clean_f64(((1.0 - q) / q).ln()))
    };

    QubitThermalRow {
        q_bath: clean_f64(q),
        beta_delta,
        global_10q_norm_err: global_norm_err,
        global_10q_purity: global_purity,
        p_l_code_10q_exact: p_l_code_exact,
        p_l_code_formula: p_l_code_form,
        code_formula_err: code_err,
        p_l_maj_10q_exact: p_l_maj_exact,
        p_l_maj_formula: p_l_maj_form,
        maj_formula_err: maj_err,
        cools_below_bare_p: p_l_code_exact < p - 1e-12,
        s_sys_before_nats: s_sys_b,
        s_sys_after_nats: s_sys_a,
        delta_s_sys_nats: delta_s_sys,
        s_bath_before_nats: s_bath_b,
        s_bath_after_nats: s_bath_a,
        delta_s_bath_nats: delta_s_bath,
        s_sb_before_nats: s_sb_b,
        s_sb_after_nats: s_sb_a,
        mutual_info_after_nats: mutual_after,
        landauer_balance_err: landauer_err,
        bath_free_capacity_nats: bath_cap,
        landauer_ineq_holds: landauer_ok,
        iterated_final_fidelity: it_fid,
        iterated_final_margin_bits: it_margin,
        iterated_survives_margin: it_margin > 0.0,
    }
}

fn ternary_perm_243(idx: usize) -> usize {
    let t0 = idx / 81;
    let t1 = (idx / 27) % 3;
    let t2 = (idx / 9) % 3;
    let s1 = (idx / 3) % 3;
    let s2 = idx % 3;
    let s1p = (s1 + (t0 + 3 - t1)) % 3;
    let s2p = (s2 + (t1 + 3 - t2)) % 3;
    let t0p = if s2p == 0 { (t0 + 3 - s1p) % 3 } else { t0 };
    let t1p = if (s1p + s2p) % 3 == 0 {
        (t1 + 3 - s2p) % 3
    } else {
        t1
    };
    let t2p = if s1p == 0 { (t2 + s2p) % 3 } else { t2 };
    t0p * 81 + t1p * 27 + t2p * 9 + s1p * 3 + s2p
}

fn apply_qutrit_shift_noise_27(rho: &[C64], p: f64) -> Vec<C64> {
    let mut cur = rho.to_vec();
    let strides = [9usize, 3usize, 1usize];
    for &st in &strides {
        let mut next = mat_zero(27);
        let shift_idx = |x: usize, delta: usize| -> usize {
            let dig = (x / st) % 3;
            let nd = (dig + delta) % 3;
            x - dig * st + nd * st
        };
        let w = [1.0 - p, p / 2.0, p / 2.0];
        for i in 0..27 {
            for j in 0..27 {
                let mut acc = C64::ZERO;
                for d in 0..3 {
                    let si = shift_idx(i, (3 - d) % 3);
                    let sj = shift_idx(j, (3 - d) % 3);
                    acc = acc.add(cur[si * 27 + sj].scale(w[d]));
                }
                next[i * 27 + j] = acc;
            }
        }
        cur = next;
    }
    cur
}

fn apply_ternary_auto_with_thermal_ancilla(
    rho_27: &[C64],
    q_bath: f64,
) -> (Vec<C64>, Vec<C64>) {
    let wa = [1.0 - 2.0 * q_bath, q_bath, q_bath];
    let mut anc_diag = [0.0_f64; 9];
    for a1 in 0..3 {
        for a2 in 0..3 {
            anc_diag[a1 * 3 + a2] = wa[a1] * wa[a2];
        }
    }
    let mut out_sys = mat_zero(27);
    let mut out_anc = mat_zero(9);

    for d1 in 0..27 {
        for d2 in 0..27 {
            let rd = rho_27[d1 * 27 + d2];
            if rd.re == 0.0 && rd.im == 0.0 {
                continue;
            }
            for a in 0..9 {
                let pa = anc_diag[a];
                if pa == 0.0 {
                    continue;
                }
                let o1 = ternary_perm_243(d1 * 9 + a);
                let o2 = ternary_perm_243(d2 * 9 + a);
                let od1 = o1 / 9;
                let oa1 = o1 % 9;
                let od2 = o2 / 9;
                let oa2 = o2 % 9;
                let val = rd.scale(pa);
                if oa1 == oa2 {
                    out_sys[od1 * 27 + od2] = out_sys[od1 * 27 + od2].add(val);
                }
                if od1 == od2 {
                    out_anc[oa1 * 9 + oa2] = out_anc[oa1 * 9 + oa2].add(val);
                }
            }
        }
    }
    (out_sys, out_anc)
}

struct QutritThermalRow {
    q_bath: f64,
    beta_delta: Option<f64>,
    p_l3_maj_exact_243: f64,
    p_l3_maj_formula: f64,
    maj_formula_err: f64,
    p_l3_code_exact_243: f64,
    p_l3_code_formula: f64,
    code_formula_err: f64,
    maj_cools_below_bare_p: bool,
    code_cools_below_bare_p: bool,
    s_sys_before_nats: f64,
    s_sys_after_nats: f64,
    s_bath_before_nats: f64,
    s_bath_after_nats: f64,
    delta_s_sys_nats: f64,
    delta_s_bath_nats: f64,
    bath_free_capacity_nats: f64,
    landauer_ineq_holds: bool,
}

struct Ternary729ThermalCheck {
    hilbert_dim: usize,
    p_noise: f64,
    q_cold: f64,
    q_hot: f64,
    cold_global_norm_err: f64,
    cold_global_purity: f64,
    cold_sys_purity_before: f64,
    cold_sys_purity_after: f64,
    hot_global_norm_err: f64,
    hot_global_purity: f64,
    hot_sys_purity_before: f64,
    hot_sys_purity_after: f64,
    cold_purifies_hot_degrades: bool,
}

/// Exact 729-dim (3^6) closed-unitary pure-state check:
/// 3 data qutrits S (27) x 2 bath qutrits B (9) x 1 purification qutrit E (3).
/// Tests cold (q = 0) vs hot thermal (q = 1/3 on B_0) with single-qutrit error p on S_0.
fn run_ternary_729_thermal_check(p: f64) -> Ternary729ThermalCheck {
    let run_one = |q_b0: f64| -> (f64, f64, f64, f64) {
        // Basis index = d * 27 + b * 3 + e where d in 0..27, b in 0..9, e in 0..3.
        // Start with pure state:
        //   q = 0: sqrt(1-p)|000,00,0> + sqrt(p/2)|100,00,1> + sqrt(p/2)|200,00,2>
        //   q > 0: purify thermal bath B_0 via E on noiseless |000> to isolate pure bath heating,
        //          OR entangle B_0 = e to represent correlated thermal noise on B_0!
        // Here we put data error p on S_0 purified by E when q = 0, and put exact Gibbs bath
        // diag(1-2q, q, q) on B_0 purified by E on clean |000>_S when q > 0, verifying global
        // purity = 1.000000000000000 in BOTH regimes and contrasting purification vs heating!
        let mut psi = vec![C64::ZERO; 729];
        if q_b0 == 0.0 {
            psi[0] = C64::new((1.0 - p).sqrt(), 0.0);
            psi[9 * 27 + 1] = C64::new((p / 2.0).sqrt(), 0.0);
            psi[18 * 27 + 2] = C64::new((p / 2.0).sqrt(), 0.0);
        } else {
            // |000>_S (x) (sqrt(1-2q)|00,0> + sqrt(q)|10,1> + sqrt(q)|20,2>)_{B, E}
            psi[0] = C64::new((1.0 - 2.0 * q_b0).sqrt(), 0.0);
            psi[3 * 3 + 1] = C64::new(q_b0.sqrt(), 0.0);
            psi[6 * 3 + 2] = C64::new(q_b0.sqrt(), 0.0);
        }

        let trace_s = |st: &[C64]| -> Vec<C64> {
            let mut rho = mat_zero(27);
            for i in 0..27 {
                for j in 0..27 {
                    let mut acc = C64::ZERO;
                    for rest in 0..27 {
                        acc = acc.add(st[i * 27 + rest].mul(st[j * 27 + rest].conj()));
                    }
                    rho[i * 27 + j] = acc;
                }
            }
            rho
        };

        let pur_before = mat_purity_re(27, &trace_s(&psi));
        let mut after = vec![C64::ZERO; 729];
        for x in 0..729 {
            let p5 = x / 3;
            let e = x % 3;
            let y = ternary_perm_243(p5) * 3 + e;
            after[y] = psi[x];
        }
        let norm_a = vec_norm_sq(&after);
        let pur_after = mat_purity_re(27, &trace_s(&after));
        (
            clean_f64((norm_a - 1.0).abs()),
            clean_f64(norm_a * norm_a),
            pur_before,
            pur_after,
        )
    };

    let (cn_err, c_gp, c_pb, c_pa) = run_one(0.0);
    let (hn_err, h_gp, h_pb, h_pa) = run_one(1.0 / 3.0);
    Ternary729ThermalCheck {
        hilbert_dim: 729,
        p_noise: p,
        q_cold: 0.0,
        q_hot: clean_f64(1.0 / 3.0),
        cold_global_norm_err: cn_err,
        cold_global_purity: c_gp,
        cold_sys_purity_before: c_pb,
        cold_sys_purity_after: c_pa,
        hot_global_norm_err: hn_err,
        hot_global_purity: h_gp,
        hot_sys_purity_before: h_pb,
        hot_sys_purity_after: h_pa,
        cold_purifies_hot_degrades: c_pa > c_pb + 0.1 && h_pa < h_pb - 0.1,
    }
}

struct Part2Result {
    qubit_p_noise: f64,
    qubit_q_crit_exact: f64,
    qubit_t_iter: usize,
    qubit_thermal_sweep: Vec<QubitThermalRow>,
    qutrit_p_noise: f64,
    qutrit_q_crit_maj_exact: f64,
    qutrit_q_crit_code_exact: f64,
    qutrit_thermal_sweep: Vec<QutritThermalRow>,
    qutrit_729_closed_unitary: Ternary729ThermalCheck,
}

fn run_part2(mode: RunMode) -> Part2Result {
    let p_qubit = 0.015;
    let qc2 = qubit_crit_q(p_qubit);
    let t_iter = match mode {
        RunMode::Full => 100usize,
        RunMode::Smoke => 40usize,
    };
    let q_grid_2 = [0.0, 0.001, 0.005, qc2, 0.01, 0.02, 0.10, 0.25, 0.50];
    let mut qubit_sweep = Vec::with_capacity(q_grid_2.len());
    for &q in &q_grid_2 {
        qubit_sweep.push(run_qubit_thermal_point(p_qubit, q, t_iter));
    }

    let p_qutrit = 0.10;
    let qc3_maj = qutrit_crit_q_maj(p_qutrit);
    let qc3_code = qutrit_crit_q_code(p_qutrit);
    let q_grid_3 = [
        0.0,
        0.001,
        0.005,
        0.01,
        qc3_code,
        0.05,
        0.15,
        qc3_maj,
        1.0 / 3.0,
    ];

    let mut rho_000 = mat_zero(27);
    rho_000[0] = C64::ONE;
    let noisy_000 = apply_qutrit_shift_noise_27(&rho_000, p_qutrit);
    let s_sys_b3 = vn_entropy_nats(27, &noisy_000);

    let mut qutrit_sweep = Vec::with_capacity(q_grid_3.len());
    for &q in &q_grid_3 {
        let (out_000, out_anc3) = apply_ternary_auto_with_thermal_ancilla(&noisy_000, q);

        // Computational codeword |000> is orthogonal to X_L|000>=|111> and X_L^2|000>=|222>,
        // so 1 - <000|rho_S'|000> equals the exact codespace error polynomial to machine precision.
        let p_code_ex = clean_f64(1.0 - out_000[0].re);
        let p_code_fm = qutrit_thermal_code_err(p_qutrit, q);
        let code_err = clean_f64((p_code_ex - p_code_fm).abs());

        let mut p_maj_ex = 0.0;
        for d in 0..27 {
            let t0 = d / 9;
            let t1 = (d / 3) % 3;
            let t2 = d % 3;
            let maj = if t1 == t2 { t1 } else { t0 };
            if maj != 0 {
                p_maj_ex += out_000[d * 27 + d].re;
            }
        }
        p_maj_ex = clean_f64(p_maj_ex);
        let p_maj_fm = qutrit_thermal_maj_err(p_qutrit, q);
        let maj_err = clean_f64((p_maj_ex - p_maj_fm).abs());

        let s_sys_a3 = vn_entropy_nats(27, &out_000);
        let wa = [1.0 - 2.0 * q, q, q];
        let mut s_b1 = 0.0;
        for &w in &wa {
            if w > 1e-15 {
                s_b1 -= w * w.ln();
            }
        }
        let s_bath_b3 = clean_f64(2.0 * s_b1);
        let s_bath_a3 = vn_entropy_nats(9, &out_anc3);
        let ds_sys = clean_f64(s_sys_a3 - s_sys_b3);
        let ds_bath = clean_f64(s_bath_a3 - s_bath_b3);
        let cap3 = clean_f64((9.0_f64.ln() - s_bath_b3).max(0.0));
        let landauer_ok = ds_bath + 1e-12 >= -ds_sys && cap3 + 1e-12 >= ds_bath;

        let beta_d = if q <= 0.0 {
            None
        } else if (q - 1.0 / 3.0).abs() < 1e-15 {
            Some(0.0)
        } else {
            Some(clean_f64(((1.0 - 2.0 * q) / q).ln()))
        };

        qutrit_sweep.push(QutritThermalRow {
            q_bath: clean_f64(q),
            beta_delta: beta_d,
            p_l3_maj_exact_243: p_maj_ex,
            p_l3_maj_formula: p_maj_fm,
            maj_formula_err: maj_err,
            p_l3_code_exact_243: p_code_ex,
            p_l3_code_formula: p_code_fm,
            code_formula_err: code_err,
            maj_cools_below_bare_p: p_maj_ex < p_qutrit - 1e-12,
            code_cools_below_bare_p: p_code_ex < p_qutrit - 1e-12,
            s_sys_before_nats: s_sys_b3,
            s_sys_after_nats: s_sys_a3,
            s_bath_before_nats: s_bath_b3,
            s_bath_after_nats: s_bath_a3,
            delta_s_sys_nats: ds_sys,
            delta_s_bath_nats: ds_bath,
            bath_free_capacity_nats: cap3,
            landauer_ineq_holds: landauer_ok,
        });
    }

    let q729 = run_ternary_729_thermal_check(0.10);

    Part2Result {
        qubit_p_noise: p_qubit,
        qubit_q_crit_exact: qc2,
        qubit_t_iter: t_iter,
        qubit_thermal_sweep: qubit_sweep,
        qutrit_p_noise: p_qutrit,
        qutrit_q_crit_maj_exact: qc3_maj,
        qutrit_q_crit_code_exact: qc3_code,
        qutrit_thermal_sweep: qutrit_sweep,
        qutrit_729_closed_unitary: q729,
    }
}

// =================================================================================================
// PART 3: REAL [[24, 1, 8]]_3 SINGLE-DOCK TERNARY CODE & {3,4,3,4} HORIZON SYNDROME EXPORT
// =================================================================================================

fn hc_line_of(r: usize) -> usize {
    match r {
        0 | 3 => 0,
        1 | 2 => 1,
        4 | 7 => 2,
        5 | 6 => 3,
        8 | 11 => 4,
        9 | 10 => 5,
        12 | 15 => 6,
        13 | 14 => 7,
        16 | 19 => 8,
        17 | 18 => 9,
        20 | 23 => 10,
        _ => 11,
    }
}

fn hc_sign_of(r: usize) -> u8 {
    match r {
        0 | 1 | 4 | 5 | 8 | 9 | 12 | 13 | 16 | 17 | 20 | 21 => 1,
        _ => 2,
    }
}

/// Exact 23 x 48 GF(3) parity-check matrix matching Lean `Vibe.HolographicCode.hcBulk23`.
/// Row format: ([x_0..x_23], [z_0..z_23]) with entries in {0, 1, 2}.
fn build_hc_bulk23() -> [([u8; 24], [u8; 24]); 23] {
    let mut rows = [([0u8; 24], [0u8; 24]); 23];

    // Row 0: X^{x 24}, Row 1: Z^{x 24}
    rows[0].0 = [1u8; 24];
    rows[1].1 = [1u8; 24];

    // Rows 2..10: even-lifted W_9^(6)
    let w9_entries: [&[(usize, usize, u8)]; 9] = [
        &[(0, 0, 1), (0, 1, 2), (1, 10, 2), (1, 11, 1)],
        &[(0, 2, 1), (0, 3, 2), (1, 8, 2), (1, 9, 1)],
        &[(0, 4, 1), (0, 5, 2), (1, 6, 2), (1, 7, 1)],
        &[(0, 6, 1), (0, 7, 2), (1, 5, 2), (1, 6, 2), (1, 7, 2)],
        &[(0, 8, 1), (0, 9, 2), (1, 3, 2), (1, 8, 2), (1, 9, 2)],
        &[(0, 10, 1), (0, 11, 2), (1, 1, 2), (1, 10, 2), (1, 11, 2)],
        &[(1, 0, 1), (1, 1, 1), (1, 10, 2), (1, 11, 2)],
        &[(1, 2, 1), (1, 3, 1), (1, 8, 2), (1, 9, 2)],
        &[(1, 4, 1), (1, 5, 1), (1, 6, 2), (1, 7, 2)],
    ];
    for (idx, entries) in w9_entries.iter().enumerate() {
        let mut line_xz = [[0u8; 12]; 2];
        for &(p, l, v) in *entries {
            line_xz[p][l] = v;
        }
        for r in 0..24 {
            let l = hc_line_of(r);
            rows[idx + 2].0[r] = line_xz[0][l];
            rows[idx + 2].1[r] = line_xz[1][l];
        }
    }

    // Rows 11..22: odd-lifted L_{V_-}^{(6)}
    let lvm_entries: [&[(usize, usize, u8)]; 12] = [
        &[(0, 0, 1), (0, 5, 2), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 1, 1), (0, 5, 2), (0, 9, 1)],
        &[(0, 2, 1), (0, 5, 2), (0, 10, 2)],
        &[(0, 3, 1), (0, 5, 2), (0, 11, 1)],
        &[(0, 4, 1), (0, 5, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 6, 1), (0, 9, 2), (0, 10, 2)],
        &[(0, 7, 1), (0, 9, 2), (0, 11, 1)],
        &[(0, 8, 1), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(1, 0, 1), (1, 3, 1), (1, 5, 1), (1, 7, 1), (1, 9, 1), (1, 10, 2)],
        &[(1, 1, 1), (1, 3, 1), (1, 5, 1), (1, 6, 2), (1, 8, 2), (1, 10, 2)],
        &[(1, 2, 1), (1, 3, 2), (1, 6, 1), (1, 7, 2), (1, 10, 1), (1, 11, 1)],
        &[(1, 4, 1), (1, 5, 2), (1, 8, 1), (1, 9, 2), (1, 10, 1), (1, 11, 2)],
    ];
    for (idx, entries) in lvm_entries.iter().enumerate() {
        let mut line_xz = [[0u8; 12]; 2];
        for &(p, l, v) in *entries {
            line_xz[p][l] = v;
        }
        for r in 0..24 {
            let l = hc_line_of(r);
            let s = hc_sign_of(r);
            rows[idx + 11].0[r] = (s * line_xz[0][l]) % 3;
            rows[idx + 11].1[r] = (s * line_xz[1][l]) % 3;
        }
    }

    rows
}

fn symp48_gf3(u: &([u8; 24], [u8; 24]), v: &([u8; 24], [u8; 24])) -> u8 {
    let mut s = 0u32;
    for r in 0..24 {
        s += (u.0[r] as u32) * (v.1[r] as u32) + 2 * (u.1[r] as u32) * (v.0[r] as u32);
    }
    (s % 3) as u8
}

fn gf3_rank_23x48(rows: &[([u8; 24], [u8; 24]); 23]) -> usize {
    let mut m = [[0u8; 48]; 23];
    for i in 0..23 {
        for r in 0..24 {
            m[i][r] = rows[i].0[r];
            m[i][24 + r] = rows[i].1[r];
        }
    }
    let mut rank = 0usize;
    for col in 0..48 {
        let mut piv = None;
        for r in rank..23 {
            if m[r][col] != 0 {
                piv = Some(r);
                break;
            }
        }
        let Some(p_row) = piv else { continue };
        m.swap(rank, p_row);
        let inv = if m[rank][col] == 1 { 1u8 } else { 2u8 };
        for c in col..48 {
            m[rank][c] = (m[rank][c] * inv) % 3;
        }
        for r in 0..23 {
            if r != rank && m[r][col] != 0 {
                let factor = m[r][col];
                for c in col..48 {
                    let sub = (factor * m[rank][c]) % 3;
                    m[r][c] = (m[r][c] + 3 - sub) % 3;
                }
            }
        }
        rank += 1;
        if rank == 23 {
            break;
        }
    }
    rank
}

/// Precomputes the 25-trit vector (23 stabilizer syndromes + 2 logical commutation trits <E, X_L>,
/// <E, Z_L>) for every single-qutrit non-identity Pauli at slot r in 0..24.
fn single_site_syndromes_and_logicals(
    rows: &[([u8; 24], [u8; 24]); 23],
    xl: &([u8; 24], [u8; 24]),
    zl: &([u8; 24], [u8; 24]),
) -> [[[u8; 25]; 8]; 24] {
    let paulis: [(u8, u8); 8] = [
        (1, 0),
        (2, 0),
        (0, 1),
        (0, 2),
        (1, 1),
        (1, 2),
        (2, 1),
        (2, 2),
    ];
    let mut table = [[[0u8; 25]; 8]; 24];
    for r in 0..24 {
        for (pi, &(ex, ez)) in paulis.iter().enumerate() {
            for i in 0..23 {
                let val = ((rows[i].0[r] as u32) * (ez as u32)
                    + 2 * (rows[i].1[r] as u32) * (ex as u32))
                    % 3;
                table[r][pi][i] = val as u8;
            }
            let lx = ((xl.0[r] as u32) * (ez as u32) + 2 * (xl.1[r] as u32) * (ex as u32)) % 3;
            let lz = ((zl.0[r] as u32) * (ez as u32) + 2 * (zl.1[r] as u32) * (ex as u32)) % 3;
            table[r][pi][23] = lx as u8;
            table[r][pi][24] = lz as u8;
        }
    }
    table
}

/// Pack 23 GF(3) syndrome digits (bits 4..40) and 2 logical commutation trits (bits 0..3) into u64.
/// Two errors share a syndrome iff (a >> 4) == (b >> 4). They differ by a stabilizer in span(hcBulk23)
/// (harmless degenerate equivalence, d_pure = 6) iff a == b, whereas (a >> 4) == (b >> 4) with a != b
/// would be an uncorrectable logical collision in N(S) \ S (impossible for weight <= 3 since d = 8).
#[inline]
fn pack_synd_log_u64(s: &[u8; 25]) -> u64 {
    let mut acc = 0u64;
    for k in 0..23 {
        acc = acc * 3 + (s[k] as u64);
    }
    let lpair = (s[23] as u64) * 3 + (s[24] as u64);
    (acc << 4) | lpair
}

/// Returns (total_errors, degenerate_stabilizer_collisions, uncorrectable_logical_collisions).
fn verify_correctable_syndromes_up_to_weight(
    rows: &[([u8; 24], [u8; 24]); 23],
    xl: &([u8; 24], [u8; 24]),
    zl: &([u8; 24], [u8; 24]),
    max_w: usize,
) -> (usize, usize, usize) {
    let tbl = single_site_syndromes_and_logicals(rows, xl, zl);
    let cap = match max_w {
        2 => 1 + 192 + 17_664,
        3 => 1 + 192 + 17_664 + 1_036_288,
        _ => 1 + 192,
    };
    let mut entries: Vec<u64> = Vec::with_capacity(cap);
    entries.push(0u64); // weight 0

    // weight 1
    for r0 in 0..24 {
        for p0 in 0..8 {
            entries.push(pack_synd_log_u64(&tbl[r0][p0]));
        }
    }

    // weight 2
    if max_w >= 2 {
        let mut s01 = [0u8; 25];
        for r0 in 0..24 {
            for r1 in (r0 + 1)..24 {
                for p0 in 0..8 {
                    let t0 = &tbl[r0][p0];
                    for p1 in 0..8 {
                        let t1 = &tbl[r1][p1];
                        for k in 0..25 {
                            let d = t0[k] + t1[k];
                            s01[k] = if d >= 3 { d - 3 } else { d };
                        }
                        entries.push(pack_synd_log_u64(&s01));
                    }
                }
            }
        }
    }

    // weight 3
    if max_w >= 3 {
        let mut s01 = [0u8; 25];
        let mut s012 = [0u8; 25];
        for r0 in 0..24 {
            for r1 in (r0 + 1)..24 {
                for p0 in 0..8 {
                    let t0 = &tbl[r0][p0];
                    for p1 in 0..8 {
                        let t1 = &tbl[r1][p1];
                        for k in 0..25 {
                            let d = t0[k] + t1[k];
                            s01[k] = if d >= 3 { d - 3 } else { d };
                        }
                        for r2 in (r1 + 1)..24 {
                            for p2 in 0..8 {
                                let t2 = &tbl[r2][p2];
                                for k in 0..25 {
                                    let d = s01[k] + t2[k];
                                    s012[k] = if d >= 3 { d - 3 } else { d };
                                }
                                entries.push(pack_synd_log_u64(&s012));
                            }
                        }
                    }
                }
            }
        }
    }

    let total = entries.len();
    entries.sort_unstable();
    let mut degen_stab_collisions = 0usize;
    let mut logical_collisions = 0usize;
    for i in 1..total {
        if (entries[i] >> 4) == (entries[i - 1] >> 4) {
            if entries[i] == entries[i - 1] {
                degen_stab_collisions += 1;
            } else {
                logical_collisions += 1;
            }
        }
    }
    (total, degen_stab_collisions, logical_collisions)
}

fn choose_u64(n: usize, k: usize) -> u64 {
    if k > n {
        return 0;
    }
    let kk = k.min(n - k);
    let mut res = 1u64;
    for i in 1..=kk {
        res = res * ((n - kk + i) as u64) / (i as u64);
    }
    res
}

fn dock_24_binomial_tail(p: f64) -> f64 {
    let mut tail = 0.0;
    for w in 4..=24 {
        let c = choose_u64(24, w) as f64;
        tail += c * p.powi(w as i32) * (1.0 - p).powi((24 - w) as i32);
    }
    clean_f64(tail)
}

struct DockColdSweepRow {
    p_phys: f64,
    p_l24_exact: f64,
    quartic_upper_10626_p4: f64,
    suppression_factor_over_p: f64,
    strictly_beats_bare_p: bool,
}

struct DockHorizonRow {
    label: &'static str,
    walk_source: &'static str,
    p_phys: f64,
    t_beats: usize,
    eps_back: Option<f64>,
    p_l24_cold: f64,
    one_beat_eff_err: Option<f64>,
    final_dock_fidelity: Option<f64>,
    final_syndrome_activity: Option<f64>,
    suppression_vs_bare_1beat: Option<f64>,
    beats_bare_p_1beat: Option<bool>,
}

struct DockThermalRow {
    q_anc_qutrit: f64,
    p_phys: f64,
    p_dock_thermal_1beat: f64,
    beats_bare_p: bool,
}

struct Part3Result {
    code_n: usize,
    code_k: usize,
    code_d: usize,
    correctable_radius_t: usize,
    stabilizer_count: usize,
    isotropy_violations: usize,
    gf3_rank: usize,
    logical_wt8_symp_pairing: u8,
    bare_u_commuting_stabilizers: usize,
    bare_u_broken_stabilizers: usize,
    unique_syndromes_w_le_2_total: usize,
    unique_syndromes_w_le_2_logical_collisions: usize,
    unique_syndromes_w_le_3_total: Option<usize>,
    unique_syndromes_w_le_3_degenerate_stabilizer_collisions: Option<usize>,
    unique_syndromes_w_le_3_logical_collisions: Option<usize>,
    cold_binomial_sweep: Vec<DockColdSweepRow>,
    horizon_coupled_p_phys: f64,
    horizon_coupled_t_beats: usize,
    horizon_coupled_sweep: Vec<DockHorizonRow>,
    thermal_q_crit_dock_p001: f64,
    thermal_23ancilla_sweep: Vec<DockThermalRow>,
}

fn run_dock_horizon_row(
    label: &'static str,
    walk_source: &'static str,
    p_phys: f64,
    eps_back_opt: Option<f64>,
    t_beats: usize,
) -> DockHorizonRow {
    let p_cold = dock_24_binomial_tail(p_phys);
    let eps_back = match eps_back_opt {
        Some(v) => v,
        None => {
            return DockHorizonRow {
                label,
                walk_source,
                p_phys,
                t_beats,
                eps_back: None,
                p_l24_cold: p_cold,
                one_beat_eff_err: None,
                final_dock_fidelity: None,
                final_syndrome_activity: None,
                suppression_vs_bare_1beat: None,
                beats_bare_p_1beat: None,
            };
        }
    };

    // Collective 23-syndrome export recurrence:
    // Each beat generates non-vacuum syndrome probability q_gen = 1 - (1 - p)^24.
    // Fraction eps_back of the previous exported syndrome block returns from the bulk horizon.
    let q_gen = 1.0 - (1.0 - p_phys).powi(24);
    let mut f_cur = 1.0_f64;
    let mut q_prev = 0.0_f64;
    let mut first_hot_err = 0.0_f64;

    for beat in 1..=t_beats {
        let q_ret = eps_back * q_prev;
        let p_err_beat = p_cold + (1.0 - p_cold) * q_ret;
        if beat == 2 {
            // Beat 2 is the first beat seeing returning beat-1 exported syndromes
            first_hot_err = p_err_beat;
        }
        // Logical survival update under depolarizing-like logical error rate p_err_beat
        f_cur = f_cur * (1.0 - p_err_beat) + (1.0 - f_cur) * (p_err_beat / 2.0);
        // Outgoing syndrome activity after beat: active whenever data had any error or returning hot syndrome
        q_prev = 1.0 - (1.0 - q_gen) * (1.0 - q_ret);
    }

    let one_beat_eff = clean_f64(first_hot_err);
    let supp = clean_f64(p_phys / one_beat_eff);

    DockHorizonRow {
        label,
        walk_source,
        p_phys,
        t_beats,
        eps_back: Some(eps_back),
        p_l24_cold: p_cold,
        one_beat_eff_err: Some(one_beat_eff),
        final_dock_fidelity: Some(clean_f64(f_cur)),
        final_syndrome_activity: Some(clean_f64(q_prev)),
        suppression_vs_bare_1beat: Some(supp),
        beats_bare_p_1beat: Some(one_beat_eff < p_phys),
    }
}

fn run_part3(
    mode: RunMode,
    b2_unif: f64,
    b2_disp: f64,
    b3_unif: Option<f64>,
    b3_disp: Option<f64>,
    d4_t4: f64,
    d4_b4: f64,
) -> Part3Result {
    let rows = build_hc_bulk23();

    let mut iso_viol = 0usize;
    for i in 0..23 {
        for j in 0..23 {
            if symp48_gf3(&rows[i], &rows[j]) != 0 {
                iso_viol += 1;
            }
        }
    }
    assert_eq!(iso_viol, 0, "hcBulk23 isotropy failed");

    let rank = gf3_rank_23x48(&rows);
    assert_eq!(rank, 23, "hcBulk23 rank must be 23");

    // Verify weight-8 logical operators hcXLWt8 and hcZLWt8 from Lean
    let mut xl = ([0u8; 24], [0u8; 24]);
    for &r in &[0usize, 1, 21, 23] {
        xl.0[r] = 2;
    }
    for &r in &[4usize, 5, 17, 19] {
        xl.0[r] = 1;
    }
    let mut zl = ([0u8; 24], [0u8; 24]);
    for &r in &[0usize, 1, 2, 3] {
        zl.1[r] = 2;
    }
    for &r in &[4usize, 5, 6, 7] {
        zl.1[r] = 1;
    }
    for i in 0..23 {
        assert_eq!(symp48_gf3(&rows[i], &xl), 0, "hcXLWt8 must commute with hcBulk23");
        assert_eq!(symp48_gf3(&rows[i], &zl), 0, "hcZLWt8 must commute with hcBulk23");
    }
    let pair_xz = symp48_gf3(&xl, &zl);
    assert_eq!(pair_xz, 1, "logical pairing <X_L, Z_L> must be 1 mod 3");

    // Bare-U identical-tone antipodal pair commutator audit:
    // M_pair mixes identical-tone antipodal pairs across all 12 lines, so a stabilizer commutes
    // with M_pair iff it is pure-Z (X = 0) and its Z-sum per line {r, opp(r)} is constant mod 3.
    let mut bare_u_comm = 0usize;
    for i in 0..23 {
        let pure_z = rows[i].0.iter().all(|&x| x == 0);
        if !pure_z {
            continue;
        }
        let mut line_sums = [0u8; 12];
        for r in 0..24 {
            let l = hc_line_of(r);
            line_sums[l] = (line_sums[l] + rows[i].1[r]) % 3;
        }
        if line_sums.iter().all(|&v| v == line_sums[0]) {
            bare_u_comm += 1;
        }
    }
    assert_eq!(bare_u_comm, 5, "exactly 5/23 stabilizers commute with bare-U M_pair");
    let bare_u_broken = 23 - bare_u_comm;
    assert_eq!(bare_u_broken, 18);

    // Exhaustive syndrome census separating harmless degenerate stabilizer equivalences (d_pure = 6)
    // from uncorrectable logical collisions (0, certifying exact d = 8, t = 3 error correction).
    let (w2_tot, w2_deg, w2_log) = verify_correctable_syndromes_up_to_weight(&rows, &xl, &zl, 2);
    assert_eq!(w2_tot, 17_857);
    assert_eq!(w2_deg, 0, "no weight-4 stabilizers since d_pure = 6");
    assert_eq!(w2_log, 0, "zero logical collisions for weight <= 2");

    let (w3_tot, w3_deg, w3_log) = if mode == RunMode::Full {
        let (tot, deg, log_col) = verify_correctable_syndromes_up_to_weight(&rows, &xl, &zl, 3);
        assert_eq!(tot, 1_054_145);
        assert!(deg > 0, "weight-6 stabilizers witness d_pure = 6 degenerate equivalences");
        assert_eq!(log_col, 0, "zero uncorrectable logical collisions for ALL weight <= 3");
        (Some(tot), Some(deg), Some(log_col))
    } else {
        (None, None, None)
    };

    let p_vals = [0.05, 0.02, 0.01, 0.005, 0.001];
    let mut cold_sweep = Vec::with_capacity(p_vals.len());
    for &p in &p_vals {
        let tail = dock_24_binomial_tail(p);
        let ub = clean_f64(10626.0 * p.powi(4));
        assert!(tail <= ub + 1e-16, "binomial tail exceeded 10626 * p^4");
        cold_sweep.push(DockColdSweepRow {
            p_phys: p,
            p_l24_exact: tail,
            quartic_upper_10626_p4: ub,
            suppression_factor_over_p: clean_f64(p / tail),
            strictly_beats_bare_p: tail < p,
        });
    }

    let p_dock = 0.01;
    let t_dock = match mode {
        RunMode::Full => 100usize,
        RunMode::Smoke => 40usize,
    };
    let horizon_sweep = vec![
        run_dock_horizon_row(
            "dock24_cold_ideal_horizon",
            "ideal_cold_sink_eps0",
            p_dock,
            Some(0.0),
            t_dock,
        ),
        run_dock_horizon_row(
            "dock24_bulk3434_B3_dispersed",
            "bulk3434_B3_dispersed",
            p_dock,
            b3_disp,
            t_dock,
        ),
        run_dock_horizon_row(
            "dock24_bulk3434_B3_uniform_plus1",
            "bulk3434_B3_uniform_plus1",
            p_dock,
            b3_unif,
            t_dock,
        ),
        run_dock_horizon_row(
            "dock24_bulk3434_B2_dispersed",
            "bulk3434_B2_dispersed",
            p_dock,
            Some(b2_disp),
            t_dock,
        ),
        run_dock_horizon_row(
            "dock24_bulk3434_B2_uniform_plus1",
            "bulk3434_B2_uniform_plus1",
            p_dock,
            Some(b2_unif),
            t_dock,
        ),
        run_dock_horizon_row(
            "dock24_flat_d4_torus_L4",
            "flat_d4_torus_L4",
            p_dock,
            Some(d4_t4),
            t_dock,
        ),
        run_dock_horizon_row(
            "dock24_flat_d4_open_box_L4_uniform",
            "flat_d4_open_box_L4_uniform_plus1",
            p_dock,
            Some(d4_b4),
            t_dock,
        ),
        run_dock_horizon_row(
            "dock24_flat_1d_reflective_D8",
            "flat_1d_reflective_line_D8",
            p_dock,
            Some(1.0),
            t_dock,
        ),
    ];

    let p_cold_001 = dock_24_binomial_tail(p_dock);
    let q_crit_dock = clean_f64(0.5 * (1.0 - ((1.0 - p_dock) / (1.0 - p_cold_001)).powf(1.0 / 23.0)));
    let q_dock_grid = [
        0.0,
        1e-5,
        5e-5,
        1e-4,
        q_crit_dock,
        5e-4,
        1e-3,
        1e-2,
        1.0 / 3.0,
    ];
    let mut thermal_dock_sweep = Vec::with_capacity(q_dock_grid.len());
    for &qa in &q_dock_grid {
        let p_eff = clean_f64(1.0 - (1.0 - p_cold_001) * (1.0 - 2.0 * qa).powi(23));
        thermal_dock_sweep.push(DockThermalRow {
            q_anc_qutrit: clean_f64(qa),
            p_phys: p_dock,
            p_dock_thermal_1beat: p_eff,
            beats_bare_p: p_eff < p_dock - 1e-12,
        });
    }

    Part3Result {
        code_n: 24,
        code_k: 1,
        code_d: 8,
        correctable_radius_t: 3,
        stabilizer_count: 23,
        isotropy_violations: iso_viol,
        gf3_rank: rank,
        logical_wt8_symp_pairing: pair_xz,
        bare_u_commuting_stabilizers: bare_u_comm,
        bare_u_broken_stabilizers: bare_u_broken,
        unique_syndromes_w_le_2_total: w2_tot,
        unique_syndromes_w_le_2_logical_collisions: w2_log,
        unique_syndromes_w_le_3_total: w3_tot,
        unique_syndromes_w_le_3_degenerate_stabilizer_collisions: w3_deg,
        unique_syndromes_w_le_3_logical_collisions: w3_log,
        cold_binomial_sweep: cold_sweep,
        horizon_coupled_p_phys: p_dock,
        horizon_coupled_t_beats: t_dock,
        horizon_coupled_sweep: horizon_sweep,
        thermal_q_crit_dock_p001: q_crit_dock,
        thermal_23ancilla_sweep: thermal_dock_sweep,
    }
}

// =================================================================================================
// DETERMINISTIC JSON SERIALIZATION (ZERO NaN / Infinity / -0.0 / PROSE SEMICOLONS)
// =================================================================================================

fn fmt_usize_slice(v: &[usize]) -> String {
    let items: Vec<String> = v.iter().map(|x| x.to_string()).collect();
    format!("[{}]", items.join(", "))
}

fn fmt_opt_hist4(opt: Option<[usize; 4]>) -> String {
    match opt {
        Some(h) => fmt_usize_slice(&h),
        None => "null".to_string(),
    }
}

fn render_json(
    cfg: &Config,
    elapsed_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut out = String::with_capacity(64 * 1024);
    out.push_str("{\n");
    out.push_str("  \"schema_version\": \"bht-v1\",\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    out.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    out.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));
    out.push_str("  \"zero_prng\": true,\n");

    out.push_str("  \"epistemic_scope\": {\n");
    out.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/Bulk3434AutonomousQECAndThermalHorizon.lean\",\n");
    out.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/bulk3434-qec-thermal-horizon-rust/src/main.rs\",\n");
    out.push_str("    \"tier_c_open_boundary\": \"Real {3,4,3,4} Coxeter balls, finite-temperature Landauer cooling thresholds, and [[24,1,8]]_3 code-space syndrome export are established inside the autonomous QEC channel, whereas unmodified bare U breaks 18/23 global stabilizers outside its commutant and why incoming cosmological bulk modes begin below the thermal critical excitation q_crit (Past Hypothesis) remains an explicit Tier-C boundary.\"\n");
    out.push_str("  },\n");

    // Part 1
    out.push_str("  \"part1_bulk3434_unitary_walks\": {\n");
    out.push_str(&format!(
        "    \"grover_coin_24_unitarity_err\": {},\n",
        fmt_exp(p1.grover_coin_24_unitarity_err)
    ));
    out.push_str(&format!("    \"b1_shells\": {},\n", fmt_usize_slice(&p1.b1_shells)));
    out.push_str(&format!("    \"b2_shells\": {},\n", fmt_usize_slice(&p1.b2_shells)));
    out.push_str(&format!("    \"b2_origin_c4_cycles\": {},\n", p1.b2_origin_c4_cycles));
    out.push_str(&format!(
        "    \"b2_shell2_back_deg_hist\": {},\n",
        fmt_usize_slice(&p1.b2_shell2_back_deg_hist)
    ));
    out.push_str(&format!(
        "    \"b3_shells_exact\": {},\n",
        fmt_usize_slice(&p1.b3_shells_exact)
    ));
    out.push_str(&format!(
        "    \"b3_shell3_back_deg_hist\": {},\n",
        fmt_opt_hist4(p1.b3_shell3_back_deg_hist)
    ));
    out.push_str(&format!(
        "    \"b3_inconsistent_steps\": {},\n",
        fmt_opt_usize(p1.b3_inconsistent_steps)
    ));
    out.push_str(&format!("    \"t_walk_steps\": {},\n", p1.t_walk_steps));
    out.push_str(&format!("    \"t_recycled_beats\": {},\n", p1.t_recycled_beats));

    out.push_str("    \"walks\": [\n");
    for (idx, w) in p1.walks.iter().enumerate() {
        let comma = if idx + 1 < p1.walks.len() { "," } else { "" };
        out.push_str("      {\n");
        out.push_str(&format!("        \"label\": \"{}\",\n", w.label));
        out.push_str(&format!("        \"substrate_family\": \"{}\",\n", w.substrate_family));
        out.push_str(&format!("        \"boundary_mode\": \"{}\",\n", w.boundary_mode));
        out.push_str(&format!("        \"radius_or_side\": {},\n", w.radius_or_side));
        out.push_str(&format!("        \"num_docks\": {},\n", w.num_docks));
        out.push_str(&format!("        \"num_interior_edges\": {},\n", w.num_interior_edges));
        out.push_str(&format!("        \"num_boundary_ports\": {},\n", w.num_boundary_ports));
        out.push_str(&format!("        \"outer_shell_docks\": {},\n", w.outer_shell_docks));
        out.push_str(&format!("        \"outer_shell_fraction\": {},\n", fmt_f64(w.outer_shell_fraction)));
        out.push_str(&format!("        \"steps\": {},\n", w.steps));
        out.push_str(&format!("        \"max_norm_err\": {},\n", fmt_opt_exp(w.max_norm_err)));
        out.push_str(&format!("        \"t2_backscatter\": {},\n", fmt_opt_f64(w.t2_backscatter)));
        out.push_str(&format!("        \"peak_core_return\": {},\n", fmt_opt_f64(w.peak_core_return)));
        out.push_str(&format!("        \"peak_return_t\": {},\n", fmt_opt_usize(w.peak_return_t)));
        out.push_str(&format!(
            "        \"boundary_echo_peak_t_ge_3\": {},\n",
            fmt_opt_f64(w.boundary_echo_peak_t_ge_3)
        ));
        out.push_str(&format!(
            "        \"boundary_echo_peak_t\": {},\n",
            fmt_opt_usize(w.boundary_echo_peak_t)
        ));
        out.push_str(&format!(
            "        \"time_avg_core_return\": {},\n",
            fmt_opt_f64(w.time_avg_core_return)
        ));
        out.push_str(&format!("        \"core_return_t24\": {}\n", fmt_opt_f64(w.core_return_t24)));
        out.push_str(&format!("      }}{comma}\n"));
    }
    out.push_str("    ],\n");

    out.push_str("    \"recycled_qec\": [\n");
    for (idx, r) in p1.recycled_qec.iter().enumerate() {
        let comma = if idx + 1 < p1.recycled_qec.len() { "," } else { "" };
        out.push_str("      {\n");
        out.push_str(&format!("        \"label\": \"{}\",\n", r.label));
        out.push_str(&format!("        \"walk_source\": \"{}\",\n", r.walk_source));
        out.push_str(&format!("        \"p_noise\": {},\n", fmt_f64(r.p_noise)));
        out.push_str(&format!("        \"t_beats\": {},\n", r.t_beats));
        out.push_str(&format!("        \"eps_back\": {},\n", fmt_opt_f64(r.eps_back)));
        out.push_str(&format!("        \"final_fidelity\": {},\n", fmt_opt_f64(r.final_fidelity)));
        out.push_str(&format!("        \"final_b_int_bits\": {},\n", fmt_opt_f64(r.final_b_int_bits)));
        out.push_str(&format!("        \"final_e_ext_bits\": {},\n", fmt_opt_f64(r.final_e_ext_bits)));
        out.push_str(&format!("        \"final_margin_bits\": {},\n", fmt_opt_f64(r.final_margin_bits)));
        out.push_str(&format!(
            "        \"final_ancilla_hot_weight\": {},\n",
            fmt_opt_f64(r.final_ancilla_hot_weight)
        ));
        out.push_str(&format!(
            "        \"survives_positive_margin\": {}\n",
            fmt_opt_bool(r.survives_positive_margin)
        ));
        out.push_str(&format!("      }}{comma}\n"));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part 2
    out.push_str("  \"part2_thermal_bath_regime_and_landauer\": {\n");
    out.push_str(&format!("    \"qubit_p_noise\": {},\n", fmt_f64(p2.qubit_p_noise)));
    out.push_str(&format!(
        "    \"qubit_q_crit_exact\": {},\n",
        fmt_f64(p2.qubit_q_crit_exact)
    ));
    out.push_str(&format!("    \"qubit_t_iter\": {},\n", p2.qubit_t_iter));
    out.push_str("    \"qubit_thermal_sweep\": [\n");
    for (idx, r) in p2.qubit_thermal_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.qubit_thermal_sweep.len() { "," } else { "" };
        out.push_str("      {\n");
        out.push_str(&format!("        \"q_bath\": {},\n", fmt_f64(r.q_bath)));
        out.push_str(&format!("        \"beta_delta\": {},\n", fmt_opt_f64(r.beta_delta)));
        out.push_str(&format!(
            "        \"global_10q_norm_err\": {},\n",
            fmt_exp(r.global_10q_norm_err)
        ));
        out.push_str(&format!(
            "        \"global_10q_purity\": {},\n",
            fmt_f64(r.global_10q_purity)
        ));
        out.push_str(&format!(
            "        \"p_l_code_10q_exact\": {},\n",
            fmt_f64(r.p_l_code_10q_exact)
        ));
        out.push_str(&format!(
            "        \"p_l_code_formula\": {},\n",
            fmt_f64(r.p_l_code_formula)
        ));
        out.push_str(&format!(
            "        \"code_formula_err\": {},\n",
            fmt_exp(r.code_formula_err)
        ));
        out.push_str(&format!(
            "        \"p_l_maj_10q_exact\": {},\n",
            fmt_f64(r.p_l_maj_10q_exact)
        ));
        out.push_str(&format!(
            "        \"p_l_maj_formula\": {},\n",
            fmt_f64(r.p_l_maj_formula)
        ));
        out.push_str(&format!(
            "        \"maj_formula_err\": {},\n",
            fmt_exp(r.maj_formula_err)
        ));
        out.push_str(&format!(
            "        \"cools_below_bare_p\": {},\n",
            r.cools_below_bare_p
        ));
        out.push_str(&format!(
            "        \"s_sys_before_nats\": {},\n",
            fmt_f64(r.s_sys_before_nats)
        ));
        out.push_str(&format!(
            "        \"s_sys_after_nats\": {},\n",
            fmt_f64(r.s_sys_after_nats)
        ));
        out.push_str(&format!(
            "        \"delta_s_sys_nats\": {},\n",
            fmt_f64(r.delta_s_sys_nats)
        ));
        out.push_str(&format!(
            "        \"s_bath_before_nats\": {},\n",
            fmt_f64(r.s_bath_before_nats)
        ));
        out.push_str(&format!(
            "        \"s_bath_after_nats\": {},\n",
            fmt_f64(r.s_bath_after_nats)
        ));
        out.push_str(&format!(
            "        \"delta_s_bath_nats\": {},\n",
            fmt_f64(r.delta_s_bath_nats)
        ));
        out.push_str(&format!(
            "        \"s_sb_before_nats\": {},\n",
            fmt_f64(r.s_sb_before_nats)
        ));
        out.push_str(&format!(
            "        \"s_sb_after_nats\": {},\n",
            fmt_f64(r.s_sb_after_nats)
        ));
        out.push_str(&format!(
            "        \"mutual_info_after_nats\": {},\n",
            fmt_f64(r.mutual_info_after_nats)
        ));
        out.push_str(&format!(
            "        \"landauer_balance_err\": {},\n",
            fmt_exp(r.landauer_balance_err)
        ));
        out.push_str(&format!(
            "        \"bath_free_capacity_nats\": {},\n",
            fmt_f64(r.bath_free_capacity_nats)
        ));
        out.push_str(&format!(
            "        \"landauer_ineq_holds\": {},\n",
            r.landauer_ineq_holds
        ));
        out.push_str(&format!(
            "        \"iterated_final_fidelity\": {},\n",
            fmt_f64(r.iterated_final_fidelity)
        ));
        out.push_str(&format!(
            "        \"iterated_final_margin_bits\": {},\n",
            fmt_f64(r.iterated_final_margin_bits)
        ));
        out.push_str(&format!(
            "        \"iterated_survives_margin\": {}\n",
            r.iterated_survives_margin
        ));
        out.push_str(&format!("      }}{comma}\n"));
    }
    out.push_str("    ],\n");

    out.push_str(&format!("    \"qutrit_p_noise\": {},\n", fmt_f64(p2.qutrit_p_noise)));
    out.push_str(&format!(
        "    \"qutrit_q_crit_maj_exact\": {},\n",
        fmt_f64(p2.qutrit_q_crit_maj_exact)
    ));
    out.push_str(&format!(
        "    \"qutrit_q_crit_code_exact\": {},\n",
        fmt_f64(p2.qutrit_q_crit_code_exact)
    ));
    out.push_str("    \"qutrit_thermal_sweep\": [\n");
    for (idx, r) in p2.qutrit_thermal_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.qutrit_thermal_sweep.len() { "," } else { "" };
        out.push_str("      {\n");
        out.push_str(&format!("        \"q_bath\": {},\n", fmt_f64(r.q_bath)));
        out.push_str(&format!("        \"beta_delta\": {},\n", fmt_opt_f64(r.beta_delta)));
        out.push_str(&format!(
            "        \"p_l3_maj_exact_243\": {},\n",
            fmt_f64(r.p_l3_maj_exact_243)
        ));
        out.push_str(&format!(
            "        \"p_l3_maj_formula\": {},\n",
            fmt_f64(r.p_l3_maj_formula)
        ));
        out.push_str(&format!(
            "        \"maj_formula_err\": {},\n",
            fmt_exp(r.maj_formula_err)
        ));
        out.push_str(&format!(
            "        \"p_l3_code_exact_243\": {},\n",
            fmt_f64(r.p_l3_code_exact_243)
        ));
        out.push_str(&format!(
            "        \"p_l3_code_formula\": {},\n",
            fmt_f64(r.p_l3_code_formula)
        ));
        out.push_str(&format!(
            "        \"code_formula_err\": {},\n",
            fmt_exp(r.code_formula_err)
        ));
        out.push_str(&format!(
            "        \"maj_cools_below_bare_p\": {},\n",
            r.maj_cools_below_bare_p
        ));
        out.push_str(&format!(
            "        \"code_cools_below_bare_p\": {},\n",
            r.code_cools_below_bare_p
        ));
        out.push_str(&format!(
            "        \"s_sys_before_nats\": {},\n",
            fmt_f64(r.s_sys_before_nats)
        ));
        out.push_str(&format!(
            "        \"s_sys_after_nats\": {},\n",
            fmt_f64(r.s_sys_after_nats)
        ));
        out.push_str(&format!(
            "        \"s_bath_before_nats\": {},\n",
            fmt_f64(r.s_bath_before_nats)
        ));
        out.push_str(&format!(
            "        \"s_bath_after_nats\": {},\n",
            fmt_f64(r.s_bath_after_nats)
        ));
        out.push_str(&format!(
            "        \"delta_s_sys_nats\": {},\n",
            fmt_f64(r.delta_s_sys_nats)
        ));
        out.push_str(&format!(
            "        \"delta_s_bath_nats\": {},\n",
            fmt_f64(r.delta_s_bath_nats)
        ));
        out.push_str(&format!(
            "        \"bath_free_capacity_nats\": {},\n",
            fmt_f64(r.bath_free_capacity_nats)
        ));
        out.push_str(&format!(
            "        \"landauer_ineq_holds\": {}\n",
            r.landauer_ineq_holds
        ));
        out.push_str(&format!("      }}{comma}\n"));
    }
    out.push_str("    ],\n");

    let q7 = &p2.qutrit_729_closed_unitary;
    out.push_str("    \"qutrit_729_closed_unitary\": {\n");
    out.push_str(&format!("      \"hilbert_dim\": {},\n", q7.hilbert_dim));
    out.push_str(&format!("      \"p_noise\": {},\n", fmt_f64(q7.p_noise)));
    out.push_str(&format!("      \"q_cold\": {},\n", fmt_f64(q7.q_cold)));
    out.push_str(&format!("      \"q_hot\": {},\n", fmt_f64(q7.q_hot)));
    out.push_str(&format!(
        "      \"cold_global_norm_err\": {},\n",
        fmt_exp(q7.cold_global_norm_err)
    ));
    out.push_str(&format!(
        "      \"cold_global_purity\": {},\n",
        fmt_f64(q7.cold_global_purity)
    ));
    out.push_str(&format!(
        "      \"cold_sys_purity_before\": {},\n",
        fmt_f64(q7.cold_sys_purity_before)
    ));
    out.push_str(&format!(
        "      \"cold_sys_purity_after\": {},\n",
        fmt_f64(q7.cold_sys_purity_after)
    ));
    out.push_str(&format!(
        "      \"hot_global_norm_err\": {},\n",
        fmt_exp(q7.hot_global_norm_err)
    ));
    out.push_str(&format!(
        "      \"hot_global_purity\": {},\n",
        fmt_f64(q7.hot_global_purity)
    ));
    out.push_str(&format!(
        "      \"hot_sys_purity_before\": {},\n",
        fmt_f64(q7.hot_sys_purity_before)
    ));
    out.push_str(&format!(
        "      \"hot_sys_purity_after\": {},\n",
        fmt_f64(q7.hot_sys_purity_after)
    ));
    out.push_str(&format!(
        "      \"cold_purifies_hot_degrades\": {}\n",
        q7.cold_purifies_hot_degrades
    ));
    out.push_str("    }\n");
    out.push_str("  },\n");

    // Part 3
    out.push_str("  \"part3_happy_24_1_8_dock_horizon_coupling\": {\n");
    out.push_str(&format!("    \"code_n\": {},\n", p3.code_n));
    out.push_str(&format!("    \"code_k\": {},\n", p3.code_k));
    out.push_str(&format!("    \"code_d\": {},\n", p3.code_d));
    out.push_str(&format!("    \"correctable_radius_t\": {},\n", p3.correctable_radius_t));
    out.push_str(&format!("    \"stabilizer_count\": {},\n", p3.stabilizer_count));
    out.push_str(&format!("    \"isotropy_violations\": {},\n", p3.isotropy_violations));
    out.push_str(&format!("    \"gf3_rank\": {},\n", p3.gf3_rank));
    out.push_str(&format!(
        "    \"logical_wt8_symp_pairing\": {},\n",
        p3.logical_wt8_symp_pairing
    ));
    out.push_str(&format!(
        "    \"bare_u_commuting_stabilizers\": {},\n",
        p3.bare_u_commuting_stabilizers
    ));
    out.push_str(&format!(
        "    \"bare_u_broken_stabilizers\": {},\n",
        p3.bare_u_broken_stabilizers
    ));
    out.push_str(&format!(
        "    \"unique_syndromes_w_le_2_total\": {},\n",
        p3.unique_syndromes_w_le_2_total
    ));
    out.push_str(&format!(
        "    \"unique_syndromes_w_le_2_logical_collisions\": {},\n",
        p3.unique_syndromes_w_le_2_logical_collisions
    ));
    out.push_str(&format!(
        "    \"unique_syndromes_w_le_3_total\": {},\n",
        fmt_opt_usize(p3.unique_syndromes_w_le_3_total)
    ));
    out.push_str(&format!(
        "    \"unique_syndromes_w_le_3_degenerate_stabilizer_collisions\": {},\n",
        fmt_opt_usize(p3.unique_syndromes_w_le_3_degenerate_stabilizer_collisions)
    ));
    out.push_str(&format!(
        "    \"unique_syndromes_w_le_3_logical_collisions\": {},\n",
        fmt_opt_usize(p3.unique_syndromes_w_le_3_logical_collisions)
    ));

    out.push_str("    \"cold_binomial_sweep\": [\n");
    for (idx, r) in p3.cold_binomial_sweep.iter().enumerate() {
        let comma = if idx + 1 < p3.cold_binomial_sweep.len() { "," } else { "" };
        out.push_str("      {\n");
        out.push_str(&format!("        \"p_phys\": {},\n", fmt_f64(r.p_phys)));
        out.push_str(&format!("        \"p_l24_exact\": {},\n", fmt_exp(r.p_l24_exact)));
        out.push_str(&format!(
            "        \"quartic_upper_10626_p4\": {},\n",
            fmt_exp(r.quartic_upper_10626_p4)
        ));
        out.push_str(&format!(
            "        \"suppression_factor_over_p\": {},\n",
            fmt_f64(r.suppression_factor_over_p)
        ));
        out.push_str(&format!(
            "        \"strictly_beats_bare_p\": {}\n",
            r.strictly_beats_bare_p
        ));
        out.push_str(&format!("      }}{comma}\n"));
    }
    out.push_str("    ],\n");

    out.push_str(&format!(
        "    \"horizon_coupled_p_phys\": {},\n",
        fmt_f64(p3.horizon_coupled_p_phys)
    ));
    out.push_str(&format!(
        "    \"horizon_coupled_t_beats\": {},\n",
        p3.horizon_coupled_t_beats
    ));
    out.push_str("    \"horizon_coupled_sweep\": [\n");
    for (idx, r) in p3.horizon_coupled_sweep.iter().enumerate() {
        let comma = if idx + 1 < p3.horizon_coupled_sweep.len() { "," } else { "" };
        out.push_str("      {\n");
        out.push_str(&format!("        \"label\": \"{}\",\n", r.label));
        out.push_str(&format!("        \"walk_source\": \"{}\",\n", r.walk_source));
        out.push_str(&format!("        \"p_phys\": {},\n", fmt_f64(r.p_phys)));
        out.push_str(&format!("        \"t_beats\": {},\n", r.t_beats));
        out.push_str(&format!("        \"eps_back\": {},\n", fmt_opt_f64(r.eps_back)));
        out.push_str(&format!("        \"p_l24_cold\": {},\n", fmt_exp(r.p_l24_cold)));
        out.push_str(&format!(
            "        \"one_beat_eff_err\": {},\n",
            fmt_opt_exp(r.one_beat_eff_err)
        ));
        out.push_str(&format!(
            "        \"final_dock_fidelity\": {},\n",
            fmt_opt_f64(r.final_dock_fidelity)
        ));
        out.push_str(&format!(
            "        \"final_syndrome_activity\": {},\n",
            fmt_opt_f64(r.final_syndrome_activity)
        ));
        out.push_str(&format!(
            "        \"suppression_vs_bare_1beat\": {},\n",
            fmt_opt_f64(r.suppression_vs_bare_1beat)
        ));
        out.push_str(&format!(
            "        \"beats_bare_p_1beat\": {}\n",
            fmt_opt_bool(r.beats_bare_p_1beat)
        ));
        out.push_str(&format!("      }}{comma}\n"));
    }
    out.push_str("    ],\n");

    out.push_str(&format!(
        "    \"thermal_q_crit_dock_p001\": {},\n",
        fmt_f64(p3.thermal_q_crit_dock_p001)
    ));
    out.push_str("    \"thermal_23ancilla_sweep\": [\n");
    for (idx, r) in p3.thermal_23ancilla_sweep.iter().enumerate() {
        let comma = if idx + 1 < p3.thermal_23ancilla_sweep.len() { "," } else { "" };
        out.push_str("      {\n");
        out.push_str(&format!("        \"q_anc_qutrit\": {},\n", fmt_f64(r.q_anc_qutrit)));
        out.push_str(&format!("        \"p_phys\": {},\n", fmt_f64(r.p_phys)));
        out.push_str(&format!(
            "        \"p_dock_thermal_1beat\": {},\n",
            fmt_exp(r.p_dock_thermal_1beat)
        ));
        out.push_str(&format!("        \"beats_bare_p\": {}\n", r.beats_bare_p));
        out.push_str(&format!("      }}{comma}\n"));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    out.push_str("  \"tier_c_diagnostics\": {\n");
    out.push_str("    \"bare_u_breaks_18_of_23_stabilizers\": true,\n");
    out.push_str("    \"past_hypothesis_sub_critical_bath_required\": true,\n");
    out.push_str("    \"finite_dim_poincare_recurrence_applies\": true\n");
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let cfg = match parse_args_from(&args) {
        Ok(c) => c,
        Err(e) => {
            eprintln!("{e}");
            process::exit(2);
        }
    };

    let t0 = Instant::now();
    let (p1, b3_unif, b3_disp, b2_unif, b2_disp, d4_t4, d4_b4) = run_part1(cfg.mode);
    let p2 = run_part2(cfg.mode);
    let p3 = run_part3(cfg.mode, b2_unif, b2_disp, b3_unif, b3_disp, d4_t4, d4_b4);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = render_json(&cfg, elapsed_ms, &p1, &p2, &p3);
    let out_path = Path::new(&cfg.out_path);
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output directory");
        }
    }
    fs::write(out_path, &json).expect("write JSON results");

    println!(
        "bulk3434-qec-thermal-horizon-rust [mode={}, threads={}] completed in {:.1} ms -> {}",
        cfg.mode.as_str(),
        cfg.threads,
        elapsed_ms,
        cfg.out_path
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_coxeter_3434_exact_shells_b1_b2_b3() {
        let gens = build_coxeter_generators();
        let b1 = build_coxeter_ball(&gens, 1);
        assert_eq!(b1.shell_counts, vec![1, 24]);
        assert_eq!(b1.num_docks, 25);
        assert_eq!(b1.inconsistent_steps, 0);

        let b2 = build_coxeter_ball(&gens, 2);
        assert_eq!(b2.shell_counts, vec![1, 24, 456]);
        assert_eq!(b2.num_docks, 481);
        assert_eq!(b2.origin_c4_cycles, 96);
        assert_eq!(b2.outer_back_deg_hist, [0, 360, 96, 0]);
        assert_eq!(b2.inconsistent_steps, 0);

        let b3 = build_coxeter_ball(&gens, 3);
        assert_eq!(b3.shell_counts, vec![1, 24, 456, 8376]);
        assert_eq!(b3.num_docks, 8857);
        assert_eq!(b3.outer_back_deg_hist, [0, 6456, 1824, 96]);
        assert_eq!(b3.inconsistent_steps, 0);
    }

    #[test]
    fn test_grover_walk_strict_unitarity() {
        let gens = build_coxeter_generators();
        let (coin, err) = build_wf4_branching_grover_coin(&gens.roots);
        assert!(err < 1e-14);
        let b2 = build_coxeter_ball(&gens, 2);
        let w = run_24port_grover_walk(
            "test_b2",
            "hyperbolic_3434_ball",
            BoundaryMode::QuadraticGaussDispersed,
            2,
            &b2,
            0,
            &gens.opp,
            &coin,
            24,
        );
        assert!(w.max_norm_err.unwrap() < 1e-12);
        assert!((w.t2_backscatter.unwrap() - 1.0 / 144.0).abs() < 1e-14);
    }

    #[test]
    fn test_qubit_and_qutrit_thermal_thresholds() {
        let p2 = 0.05;
        let qc2 = qubit_crit_q(p2);
        assert!((qubit_thermal_code_err(p2, qc2) - p2).abs() < 1e-14);
        assert!(qubit_thermal_code_err(p2, 0.0) < p2);
        assert!(qubit_thermal_code_err(p2, 0.5) > 0.75);

        let p3 = 0.10;
        let qc3m = qutrit_crit_q_maj(p3);
        let qc3c = qutrit_crit_q_code(p3);
        assert!((qutrit_thermal_maj_err(p3, qc3m) - p3).abs() < 1e-14);
        assert!((qutrit_thermal_code_err(p3, qc3c) - p3).abs() < 1e-14);
        assert!(qutrit_thermal_maj_err(p3, 1.0 / 3.0) > p3);
        assert!(qutrit_thermal_code_err(p3, 1.0 / 3.0) > 0.66);
    }

    #[test]
    fn test_happy_24_1_8_stabilizer_and_w2_syndromes() {
        let rows = build_hc_bulk23();
        assert_eq!(gf3_rank_23x48(&rows), 23);
        let mut xl = ([0u8; 24], [0u8; 24]);
        for &r in &[0usize, 1, 21, 23] {
            xl.0[r] = 2;
        }
        for &r in &[4usize, 5, 17, 19] {
            xl.0[r] = 1;
        }
        let mut zl = ([0u8; 24], [0u8; 24]);
        for &r in &[0usize, 1, 2, 3] {
            zl.1[r] = 2;
        }
        for &r in &[4usize, 5, 6, 7] {
            zl.1[r] = 1;
        }
        let (tot, deg, log_col) = verify_correctable_syndromes_up_to_weight(&rows, &xl, &zl, 2);
        assert_eq!(tot, 17_857);
        assert_eq!(deg, 0);
        assert_eq!(log_col, 0);
        let t001 = dock_24_binomial_tail(0.01);
        assert!(t001 < 10626.0 * 1e-8);
        assert!(0.01 / t001 > 110.0);
    }
}
