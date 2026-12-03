use std::env;
use std::f64::consts::{LN_2, PI};
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

// =================================================================================================
// Dynamical Horizon Entropy Sink Engine (Closed-Unitary Subsystem Purification & Hyperbolic Escape)
//
//   Part 1: Exact Full-Hilbert-Space Closed-Unitary Subsystem + Shift-Bath Evolution
//           - 10-qubit (1,024-dim) exact pure-state Stinespring purification: 3 data qubits S +
//             3 noise-purification qubits E + 4 shift-bath ancilla qubits B. Verifies global
//             norm = 1 and global purity Tr(rho_total^2) = 1.0 exact conservation while local
//             subsystem purity Tr(rho_S^2) strictly increases and entropy S(rho_S) strictly drops.
//           - 11-qubit (2,048-dim) exact pure-state multi-beat shift-bath evolution: 3 data qubits
//             + 2 * D syndrome ancillas (D = 4 pairs = 8 ancilla qubits). Compares:
//               (a) Closed 11-qubit cyclic reflective flat ring (fresh vacuum for t = 1..D, exact
//                   wraparound recurrence wall at t = D + 1 = 5 crashing F_L and margin M(t)),
//               (b) Open outward hyperbolic-sink reference (fresh |00> vacuum at every beat,
//                   matching the 11-qubit closed pure state to < 1e-14 on t = 1..4 and sustaining
//                   F_L > 0.92, M(t) > 0 through t = 8, specifically F_L(8) = 0.9230,
//                   M(8) = +0.9878 bits),
//               (c) Maximally-mixed bath Past-Hypothesis negative control (exact deterministic
//                   average over all 256 bath computational basis states of the 11-qubit unitary:
//                   F_L collapses immediately on beat 1 to ~0.25, M(1) < 0).
//   Part 2: Exact Unitary Coined Quantum Walks on Branching Hyperbolic Trees vs Flat Ring
//           - Single-geodesic open-branching transmission check: local (b + 1)-port zero-
//             backtracking orthogonal matrix V_b projected onto (|parent>, |primary_child>,
//             |sibling_sum>) across b in {1, 2, 3, 11} and D in {4, 6, 8, 12}, routing sibling
//             subbranches into a one-way unitary delay buffer (sub_len = steps + 2 > steps, so
//             incoming sibling amplitude x2 = 0 throughout, modeling non-returning infinite sibling
//             subtrees along one geodesic branch rather than a finite specularly closed tree).
//             Separates single-geodesic echo b^{-2(D-1)}, incoherent leaf sum L^{-1} = b^{-(D-1)}
//             (L = b^(D-1) leaves), and analytical discrete-harmonic dilution b^{-D} (ratio b).
//           - Full vertex-by-vertex explicit finite b-ary tree unitary walk with (b + 1) x (b + 1)
//             V_b at every interior vertex comparing:
//               (i) Uniform +1 specular leaf reflection controls on (b = 2, D = 4, 5), which
//                   preserve tree-automorphism symmetry and coherently refocus to P_core = 1.0000
//                   at t = 2D - 1,
//               (ii) Boundary angle-dispersed reflection (deterministic quadratic-Gauss leaf angles
//                   e^{i phi_j}) breaking tree-automorphism symmetry and suppressing peak return to
//                   O(1/L) across (b = 1, D = 8), (b = 2, D = 4, 6, 8), (b = 3, D = 4, 5), and
//                   (b = 11, D = 4, steps = 20).
//           - Exact recycled-ancilla autonomous QEC channel sweep (T = 100 full / 40 smoke):
//             feeds actual measured full-tree walk peak_core_return values into walk-fed QEC rows
//             (emitting null in smoke mode whenever the (11, 4) walk is skipped, with zero fallback)
//             alongside a clearly labeled analytical_volume_dilution_b_neg_d row at (b = 11, D = 8),
//             plus exact hot-ancilla polynomials p_L_maj(p, q) and p_L_code(p, q).
//   Part 3: Native GF(3) Ternary Qutrit Global Unitary Sink Verification
//           - Exact 243-state (3^5) measurement-free bijection U_auto^(3) and 9-Kraus completeness,
//           - Exact 729-dim (3^6) pure-state purification (global purity = 1.0 while local 27x27
//             qutrit purity increases from 0.815 to 1.000 and F_L = 1.000),
//           - Exact 2,187-dim (3^7 = 3 data + 4 bath qutrits, D = 2 shift bath) globally unitary
//             evolution under exact 3x3 unitary circulant shift noise matching (5/2) p^2 - (3/2) p^3
//             to < 1e-13 across p in {0.005..0.75} with fresh-horizon survival vs t = 3 wraparound.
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

fn mat_eye(n: usize) -> Vec<C64> {
    let mut out = mat_zero(n);
    for i in 0..n {
        out[i * n + i] = C64::ONE;
    }
    out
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

fn vn_entropy_bits(n: usize, rho: &[C64]) -> f64 {
    if n <= 1 {
        return 0.0;
    }
    let evals = hermitian_eigenvalues(n, rho);
    let mut s = 0.0;
    for lam in evals {
        assert!(lam >= -1e-10, "density matrix negative eigenvalue: {lam}");
        if lam > 1e-15 {
            s -= lam * lam.log2();
        }
    }
    clean_f64(s.max(0.0))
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

/// Exact bijection on Fin 32 matching Lean `dheAutoPerm`:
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

/// Logical state |psi_L> = (|000> + i |111>) / sqrt(2).
fn logical_psi_plus_i() -> Vec<C64> {
    let inv_sqrt2 = 0.5_f64.sqrt();
    let mut psi = vec![C64::ZERO; 8];
    psi[0] = C64::new(inv_sqrt2, 0.0);
    psi[7] = C64::new(0.0, inv_sqrt2);
    psi
}

// =================================================================================================
// PART 1: EXACT 10-QUBIT (1,024-DIM) PURIFICATION & 11-QUBIT (2,048-DIM) SHIFT-BATH EVOLUTION
// =================================================================================================

struct Purification10QResult {
    n_qubits: usize,
    hilbert_dim: usize,
    p_noise: f64,
    global_norm_before: f64,
    global_norm_after: f64,
    global_purity_before: f64,
    global_purity_after: f64,
    sys_purity_before: f64,
    sys_purity_after: f64,
    sys_entropy_bits_before: f64,
    sys_entropy_bits_after: f64,
    sys_fidelity_before: f64,
    sys_fidelity_after: f64,
    sys_margin_bits_before: f64,
    sys_margin_bits_after: f64,
    exported_ancilla_purity_before: f64,
    exported_ancilla_purity_after: f64,
    local_purity_strictly_increased: bool,
}

/// 10-qubit (1,024-dim) closed-unitary Stinespring purification:
/// Bit layout (MSB -> LSB): 3 data qubits S (bits 9..7) | 3 noise-purification qubits E (bits 6..4)
/// | 2 active ancilla qubits B_0 (bits 3..2) | 2 shifted-out ancilla qubits B_1 (bits 1..0).
fn run_part1_10q_purification(p: f64) -> Purification10QResult {
    let psi_l = logical_psi_plus_i();
    let dim = 1024usize;
    let mut psi = vec![C64::ZERO; dim];

    // Initialize |psi_L>_S (x) |000>_E (x) |00>_B0 (x) |00>_B1
    for d in 0..8 {
        psi[d << 7] = psi_l[d];
    }

    // Apply exact coherent Stinespring bit-flip purification on (E_q, S_q) for q = 0, 1, 2:
    // R_y(2 arcsin(sqrt(p))) on E_q followed by CNOT(E_q -> S_q).
    let c = (1.0 - p).sqrt();
    let s = p.sqrt();
    for q in 0..3 {
        let e_bit = 1usize << (6 - q);
        let s_bit = 1usize << (9 - q);
        // 1. R_y on E_q
        let mut next = vec![C64::ZERO; dim];
        for idx in 0..dim {
            if (idx & e_bit) == 0 {
                let a = psi[idx];
                let b = psi[idx | e_bit];
                next[idx] = a.scale(c).sub(b.scale(s));
                next[idx | e_bit] = a.scale(s).add(b.scale(c));
            }
        }
        // 2. CNOT(E_q -> S_q)
        let mut after_cnot = vec![C64::ZERO; dim];
        for idx in 0..dim {
            let dst = if (idx & e_bit) != 0 { idx ^ s_bit } else { idx };
            after_cnot[dst] = next[idx];
        }
        psi = after_cnot;
    }

    let global_norm_before = vec_norm_sq(&psi);
    let global_purity_before = clean_f64(global_norm_before * global_norm_before);

    // Partial trace over (E, B_0, B_1) -> 8x8 rho_S(0)
    let trace_rho_s = |state: &[C64]| -> Vec<C64> {
        let mut rho = mat_zero(8);
        for i in 0..8 {
            for j in 0..8 {
                let mut acc = C64::ZERO;
                for rest in 0..128 {
                    acc = acc.add(state[(i << 7) | rest].mul(state[(j << 7) | rest].conj()));
                }
                rho[i * 8 + j] = acc;
            }
        }
        rho
    };
    let trace_rho_b1 = |state: &[C64]| -> Vec<C64> {
        let mut rho = mat_zero(4);
        for a in 0..4 {
            for b in 0..4 {
                let mut acc = C64::ZERO;
                for high in 0..256 {
                    acc = acc.add(state[(high << 2) | a].mul(state[(high << 2) | b].conj()));
                }
                rho[a * 4 + b] = acc;
            }
        }
        rho
    };

    let rho_s_before = trace_rho_s(&psi);
    let rho_b1_before = trace_rho_b1(&psi);
    let (f_before, pur_before, s_before, _b_before, _e_before, m_before) =
        compute_3qubit_metrics(&psi_l, &rho_s_before);
    let anc_pur_before = mat_purity_re(4, &rho_b1_before);

    // Apply exact global unitary U_shift_B * (U_auto(S, B_0) (x) I_E (x) I_{B_1})
    let mut after_auto = vec![C64::ZERO; dim];
    for idx in 0..dim {
        let d = (idx >> 7) & 7;
        let e = (idx >> 4) & 7;
        let b0 = (idx >> 2) & 3;
        let b1 = idx & 3;
        let o5 = auto_perm_32((d << 2) | b0);
        let d_out = o5 >> 2;
        let b0_out = o5 & 3;
        // Shift hot syndrome B_0 -> B_1, pulling fresh vacuum B_1 -> B_0
        let dst = (d_out << 7) | (e << 4) | (b1 << 2) | b0_out;
        after_auto[dst] = psi[idx];
    }

    let global_norm_after = vec_norm_sq(&after_auto);
    let global_purity_after = clean_f64(global_norm_after * global_norm_after);
    let rho_s_after = trace_rho_s(&after_auto);
    let rho_b1_after = trace_rho_b1(&after_auto);
    let (f_after, pur_after, s_after, _b_after, _e_after, m_after) =
        compute_3qubit_metrics(&psi_l, &rho_s_after);
    let anc_pur_after = mat_purity_re(4, &rho_b1_after);

    Purification10QResult {
        n_qubits: 10,
        hilbert_dim: dim,
        p_noise: p,
        global_norm_before,
        global_norm_after,
        global_purity_before,
        global_purity_after,
        sys_purity_before: pur_before,
        sys_purity_after: pur_after,
        sys_entropy_bits_before: s_before,
        sys_entropy_bits_after: s_after,
        sys_fidelity_before: f_before,
        sys_fidelity_after: f_after,
        sys_margin_bits_before: m_before,
        sys_margin_bits_after: m_after,
        exported_ancilla_purity_before: anc_pur_before,
        exported_ancilla_purity_after: anc_pur_after,
        local_purity_strictly_increased: pur_after > pur_before + 0.1,
    }
}

/// Apply coherent R_x(theta)^⊗3 on the 3 data qubits (bits 10..8) of an 11-qubit (2,048-dim) state,
/// where theta = 2 * arcsin(sqrt(p)), R_x(theta) = cos(theta/2) I - i sin(theta/2) X.
fn apply_rx3_data_11q(psi: &[C64], p: f64) -> Vec<C64> {
    let c = (1.0 - p).sqrt();
    let s = p.sqrt();
    let mut cur = psi.to_vec();
    let dim = cur.len();
    for q in 0..3 {
        let bit = 1usize << (10 - q);
        let mut next = vec![C64::ZERO; dim];
        for idx in 0..dim {
            if (idx & bit) == 0 {
                let a = cur[idx];
                let b = cur[idx | bit];
                // c * a - i s * b = (c a.re + s b.im, c a.im - s b.re)
                next[idx] = C64::new(c * a.re + s * b.im, c * a.im - s * b.re);
                next[idx | bit] = C64::new(c * b.re + s * a.im, c * b.im - s * a.re);
            }
        }
        cur = next;
    }
    cur
}

/// Apply exact 11-qubit closed global unitary S_bath * (U_auto(S, B_0) (x) I_{B_1..B_3}):
/// Bit layout (MSB -> LSB): S (3 bits: 10..8) | B_0 (bits 7..6) | B_1 (bits 5..4)
/// | B_2 (bits 3..2) | B_3 (bits 1..0).
/// Cyclic shift sends B_0 -> B_1, B_1 -> B_2, B_2 -> B_3, B_3 -> B_0.
fn apply_auto_and_cyclic_shift_11q(psi: &[C64]) -> Vec<C64> {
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
        // New slots: B_0' = b3, B_1' = b0_out, B_2' = b1, B_3' = b2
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

/// Apply coherent R_x(theta)^⊗3 directly to an 8x8 data density matrix: U rho U^H.
fn apply_rx3_density_8(rho: &[C64], p: f64) -> Vec<C64> {
    let c = (1.0 - p).sqrt();
    let s = p.sqrt();
    let mut u = mat_eye(8);
    for q in 0..3 {
        let bit = 1usize << (2 - q);
        let mut gate = mat_zero(8);
        for i in 0..8 {
            gate[i * 8 + i] = C64::new(c, 0.0);
            gate[i * 8 + (i ^ bit)] = C64::new(0.0, -s);
        }
        u = mat_mul(8, &gate, &u);
    }
    let ud = mat_dag(8, &u);
    mat_mul(8, &mat_mul(8, &u, rho), &ud)
}

/// Apply 1-beat autonomous QEC channel with arbitrary 4x4 incoming ancilla density matrix rho_anc:
/// Tr_anc(U_auto (rho_8 (x) rho_anc) U_auto^H), returning (rho_sys_out, rho_anc_out).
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

fn fresh_ancilla_4() -> Vec<C64> {
    let mut m = mat_zero(4);
    m[0] = C64::ONE;
    m
}

struct Beat11QRow {
    t: usize,
    global_norm_sq: f64,
    global_norm_err: f64,
    global_purity: f64,
    reflective_fidelity: f64,
    reflective_purity: f64,
    reflective_entropy_bits: f64,
    reflective_b_int_bits: f64,
    reflective_e_ext_bits: f64,
    reflective_margin_bits: f64,
    fresh_sink_fidelity: f64,
    fresh_sink_purity: f64,
    fresh_sink_entropy_bits: f64,
    fresh_sink_b_int_bits: f64,
    fresh_sink_e_ext_bits: f64,
    fresh_sink_margin_bits: f64,
    hot_past_hyp_fidelity: f64,
    hot_past_hyp_margin_bits: f64,
    closed_vs_fresh_rho_frob_diff: f64,
}

struct ShiftBath11QResult {
    n_qubits: usize,
    hilbert_dim: usize,
    bath_depth_d: usize,
    p_noise: f64,
    t_max: usize,
    max_global_norm_err: f64,
    max_horizon_match_err_t_le_d: f64,
    wraparound_fidelity_drop_at_d_plus_1: f64,
    wraparound_margin_drop_at_d_plus_1: f64,
    past_hypothesis_beat1_fidelity: f64,
    past_hypothesis_beat1_margin_bits: f64,
    beats: Vec<Beat11QRow>,
}

struct Part1Result {
    purification_10q: Purification10QResult,
    shift_bath_11q: ShiftBath11QResult,
}

fn run_part1(mode: RunMode) -> Part1Result {
    let p_noise = 0.05;
    let pur10 = run_part1_10q_purification(p_noise);

    let bath_depth_d = 4usize;
    let t_max = match mode {
        RunMode::Full => 8usize,
        RunMode::Smoke => 6usize,
    };
    let psi_l = logical_psi_plus_i();
    let rho_l = outer_product(&psi_l);
    let rho_anc_fresh = fresh_ancilla_4();

    // 1. Initialize 11-qubit (2,048-dim) pure state: |psi_L>_S (x) |00000000>_B
    let mut psi_11q = vec![C64::ZERO; 2048];
    for d in 0..8 {
        psi_11q[d << 8] = psi_l[d];
    }

    // 2. Open outward hyperbolic-sink reference (fresh vacuum |00> at every beat)
    let mut rho_fresh = rho_l.clone();

    // 3. Maximally-mixed bath Past-Hypothesis negative control:
    //    Exact deterministic average over all 256 computational basis states |b> of the 8-qubit bath
    //    in the exact 11-qubit unitary simulator (zero PRNG, zero approximation!).
    let mut psi_hot_ensemble: Vec<Vec<C64>> = Vec::with_capacity(256);
    for b in 0..256 {
        let mut st = vec![C64::ZERO; 2048];
        for d in 0..8 {
            st[(d << 8) | b] = psi_l[d];
        }
        psi_hot_ensemble.push(st);
    }

    let mut max_global_norm_err = 0.0_f64;
    let mut max_horizon_match_err = 0.0_f64;
    let mut beats = Vec::with_capacity(t_max + 1);

    // Record t = 0
    {
        let nsq0 = vec_norm_sq(&psi_11q);
        let nerr0 = check_finite((nsq0 - 1.0).abs());
        let rho_ref0 = partial_trace_bath_11q(&psi_11q);
        let (rf, rp, rs, rb, re, rm) = compute_3qubit_metrics(&psi_l, &rho_ref0);
        let (ff, fp, fs, fb, fe, fm) = compute_3qubit_metrics(&psi_l, &rho_fresh);
        let frob0 = mat_frob_diff(8, &rho_ref0, &rho_fresh);
        beats.push(Beat11QRow {
            t: 0,
            global_norm_sq: nsq0,
            global_norm_err: nerr0,
            global_purity: clean_f64(nsq0 * nsq0),
            reflective_fidelity: rf,
            reflective_purity: rp,
            reflective_entropy_bits: rs,
            reflective_b_int_bits: rb,
            reflective_e_ext_bits: re,
            reflective_margin_bits: rm,
            fresh_sink_fidelity: ff,
            fresh_sink_purity: fp,
            fresh_sink_entropy_bits: fs,
            fresh_sink_b_int_bits: fb,
            fresh_sink_e_ext_bits: fe,
            fresh_sink_margin_bits: fm,
            hot_past_hyp_fidelity: ff,
            hot_past_hyp_margin_bits: fm,
            closed_vs_fresh_rho_frob_diff: frob0,
        });
    }

    for t in 1..=t_max {
        // Exact 11-qubit closed unitary step
        psi_11q = apply_rx3_data_11q(&psi_11q, p_noise);
        psi_11q = apply_auto_and_cyclic_shift_11q(&psi_11q);

        let nsq = vec_norm_sq(&psi_11q);
        let nerr = check_finite((nsq - 1.0).abs());
        if nerr > max_global_norm_err {
            max_global_norm_err = nerr;
        }
        let rho_refl = partial_trace_bath_11q(&psi_11q);

        // Open fresh-vacuum hyperbolic-sink reference
        let noisy_fresh = apply_rx3_density_8(&rho_fresh, p_noise);
        let (next_fresh, _anc) = apply_auto_qec_with_ancilla_8(&noisy_fresh, &rho_anc_fresh);
        rho_fresh = next_fresh;

        // Past-hypothesis negative control: advance all 256 basis states unitarily and average Tr_B
        let mut rho_hot = mat_zero(8);
        let inv256 = 1.0 / 256.0;
        for st in &mut psi_hot_ensemble {
            *st = apply_rx3_data_11q(st, p_noise);
            *st = apply_auto_and_cyclic_shift_11q(st);
            let r_b = partial_trace_bath_11q(st);
            for idx in 0..64 {
                rho_hot[idx] = rho_hot[idx].add(r_b[idx].scale(inv256));
            }
        }

        let frob_diff = mat_frob_diff(8, &rho_refl, &rho_fresh);
        if t <= bath_depth_d && frob_diff > max_horizon_match_err {
            max_horizon_match_err = frob_diff;
        }

        let (rf, rp, rs, rb, re, rm) = compute_3qubit_metrics(&psi_l, &rho_refl);
        let (ff, fp, fs, fb, fe, fm) = compute_3qubit_metrics(&psi_l, &rho_fresh);
        let (hf, _hp, _hs, _hb, _he, hm) = compute_3qubit_metrics(&psi_l, &rho_hot);

        beats.push(Beat11QRow {
            t,
            global_norm_sq: nsq,
            global_norm_err: nerr,
            global_purity: clean_f64(nsq * nsq),
            reflective_fidelity: rf,
            reflective_purity: rp,
            reflective_entropy_bits: rs,
            reflective_b_int_bits: rb,
            reflective_e_ext_bits: re,
            reflective_margin_bits: rm,
            fresh_sink_fidelity: ff,
            fresh_sink_purity: fp,
            fresh_sink_entropy_bits: fs,
            fresh_sink_b_int_bits: fb,
            fresh_sink_e_ext_bits: fe,
            fresh_sink_margin_bits: fm,
            hot_past_hyp_fidelity: hf,
            hot_past_hyp_margin_bits: hm,
            closed_vs_fresh_rho_frob_diff: frob_diff,
        });
    }

    let b5 = &beats[bath_depth_d + 1];
    let b1 = &beats[1];
    let wrap_f_drop = clean_f64(b5.fresh_sink_fidelity - b5.reflective_fidelity);
    let wrap_m_drop = clean_f64(b5.fresh_sink_margin_bits - b5.reflective_margin_bits);

    Part1Result {
        purification_10q: pur10,
        shift_bath_11q: ShiftBath11QResult {
            n_qubits: 11,
            hilbert_dim: 2048,
            bath_depth_d,
            p_noise,
            t_max,
            max_global_norm_err: check_finite(max_global_norm_err),
            max_horizon_match_err_t_le_d: check_finite(max_horizon_match_err),
            wraparound_fidelity_drop_at_d_plus_1: wrap_f_drop,
            wraparound_margin_drop_at_d_plus_1: wrap_m_drop,
            past_hypothesis_beat1_fidelity: b1.hot_past_hyp_fidelity,
            past_hypothesis_beat1_margin_bits: b1.hot_past_hyp_margin_bits,
            beats,
        },
    }
}

// =================================================================================================
// PART 2: HYPERBOLIC BRANCHING-TREE UNITARY QUANTUM WALKS VS FLAT RING & RECYCLED-ANCILLA QEC
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum LeafBoundaryMode {
    QuadraticGaussDispersed,
    UniformPlus1SpecularControl,
}

impl LeafBoundaryMode {
    fn as_str(self) -> &'static str {
        match self {
            LeafBoundaryMode::QuadraticGaussDispersed => "quadratic_gauss_dispersed",
            LeafBoundaryMode::UniformPlus1SpecularControl => "uniform_plus1_specular_control",
        }
    }
}

struct SingleGeodesicOpenBranchRow {
    b: usize,
    depth_d: usize,
    leaf_count_b_pow_d_minus_1: u64,
    p_esc_exact: f64,
    local_vb_orth_err: f64,
    walk_max_norm_err: f64,
    single_geodesic_peak_return: f64,
    single_geodesic_peak_t: usize,
    incoherent_leaf_sum_b_neg_d_minus_1: f64,
    analytical_volume_dilution_b_neg_d: f64,
    ratio_leaf_sum_to_volume_dilution: f64,
}

struct FullTreeRow {
    leaf_boundary_mode: &'static str,
    b: usize,
    depth_d: usize,
    steps: usize,
    num_vertices: usize,
    num_leaves: usize,
    max_norm_err: Option<f64>,
    peak_core_return: Option<f64>,
    peak_return_t: Option<usize>,
    incoherent_leaf_sum_1_over_leaves: f64,
}

struct RecycledQecRow {
    label: &'static str,
    eps_back_source: &'static str,
    b: usize,
    depth_d: usize,
    p_noise: f64,
    eps_back: Option<f64>,
    p_l_fresh: f64,
    p_l_hot_maj_1beat: Option<f64>,
    p_l_hot_code_1beat: Option<f64>,
    final_fidelity: Option<f64>,
    final_b_int_bits: Option<f64>,
    final_e_ext_bits: Option<f64>,
    final_margin_bits: Option<f64>,
    final_ancilla_hot_weight: Option<f64>,
    survives_positive_margin: Option<bool>,
}

struct Part2Result {
    t_recycled_beats: usize,
    single_geodesic_model_note: &'static str,
    full_tree_mechanism_note: &'static str,
    single_geodesic_open_branch_sweep: Vec<SingleGeodesicOpenBranchRow>,
    full_tree_explicit_sweep: Vec<FullTreeRow>,
    recycled_ancilla_qec_sweep: Vec<RecycledQecRow>,
}

/// Single-geodesic open-branching transmission check: applies the local (b + 1)-port
/// zero-backtracking orthogonal branching matrix V_b projected onto
/// (|parent>, |primary_child>, |sibling_sum>) at interior shells r = 1..D-1, while routing
/// outgoing sibling amplitude y2 into a one-way unitary delay buffer (sub_len = steps + 2 > steps)
/// so incoming sibling amplitude x2 = 0 throughout the run. This models non-returning infinite
/// sibling subtrees along a single geodesic branch (not a finite specularly closed tree).
fn run_single_geodesic_open_branch_walk(
    b: usize,
    depth_d: usize,
    steps: usize,
) -> SingleGeodesicOpenBranchRow {
    let bf = b as f64;
    let s_inv = 1.0 / bf.sqrt();
    let s_sib = ((bf - 1.0) / bf).sqrt();
    let v11 = -(bf - 1.0) / bf;
    let v12 = (bf - 1.0).sqrt() / bf;
    let v22 = -1.0 / bf;
    let m = [[0.0, s_inv, s_sib], [s_inv, v11, v12], [s_sib, v12, v22]];

    let mut orth_err = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            let mut dot = 0.0;
            for k in 0..3 {
                dot += m[k][i] * m[k][j];
            }
            let target = if i == j { 1.0 } else { 0.0 };
            orth_err = orth_err.max((dot - target).abs());
        }
    }

    let n_rad = 2 * (depth_d + 1);
    let sub_len = steps + 2;
    let n_sub_shells = depth_d - 1;
    let n_total = n_rad + n_sub_shells * sub_len;
    let mut psi = vec![0.0_f64; n_total];
    // Eject excitation outward from core r = 0 into shell r = 1
    psi[0] = 1.0;

    let mut max_core = 0.0_f64;
    let mut peak_t = 0usize;
    let mut max_norm_err = 0.0_f64;

    for t in 1..=steps {
        let mut arr_parent = vec![0.0_f64; depth_d + 1];
        let mut arr_child = vec![0.0_f64; depth_d + 1];
        for r in 0..depth_d {
            arr_parent[r + 1] = psi[r];
        }
        for r in 1..=depth_d {
            arr_child[r - 1] = psi[depth_d + 1 + r];
        }
        let core_prev = psi[depth_d + 1];
        let wall_prev = psi[depth_d];

        let mut next = vec![0.0_f64; n_total];
        next[depth_d + 1] = arr_child[0];
        next[0] = core_prev;
        next[2 * depth_d + 1] = arr_parent[depth_d];
        next[depth_d] = wall_prev;

        for r in 1..depth_d {
            let sub_base = n_rad + (r - 1) * sub_len;
            let x0 = arr_parent[r];
            let x1 = arr_child[r];
            let x2 = psi[sub_base];
            let y0 = m[0][0] * x0 + m[0][1] * x1 + m[0][2] * x2;
            let y1 = m[1][0] * x0 + m[1][1] * x1 + m[1][2] * x2;
            let y2 = m[2][0] * x0 + m[2][1] * x1 + m[2][2] * x2;
            next[depth_d + 1 + r] = y0;
            next[r] = y1;
            next[sub_base + 1] = y2;
            for k in 1..sub_len {
                next[sub_base + ((k + 1) % sub_len)] = psi[sub_base + k];
            }
        }

        psi = next;
        let mut norm = 0.0;
        for &x in &psi {
            norm += x * x;
        }
        max_norm_err = max_norm_err.max((norm - 1.0).abs());
        let p_core = psi[depth_d + 1] * psi[depth_d + 1];
        if t >= 2 && p_core > max_core {
            max_core = p_core;
            peak_t = t;
        }
    }

    let leaf_count = (b as u64).pow((depth_d - 1) as u32);
    let n_leaves_f = leaf_count as f64;
    let incoherent_leaf_sum = check_finite(n_leaves_f * max_core);
    let eps_vol = check_finite(bf.powi(-(depth_d as i32)));
    let ratio = check_finite(incoherent_leaf_sum / eps_vol);
    let p_esc = clean_f64((bf - 1.0) / bf);

    SingleGeodesicOpenBranchRow {
        b,
        depth_d,
        leaf_count_b_pow_d_minus_1: leaf_count,
        p_esc_exact: p_esc,
        local_vb_orth_err: check_finite(orth_err),
        walk_max_norm_err: check_finite(max_norm_err),
        single_geodesic_peak_return: check_finite(max_core),
        single_geodesic_peak_t: peak_t,
        incoherent_leaf_sum_b_neg_d_minus_1: incoherent_leaf_sum,
        analytical_volume_dilution_b_neg_d: eps_vol,
        ratio_leaf_sum_to_volume_dilution: ratio,
    }
}

/// Full vertex-by-vertex explicit finite b-ary tree unitary walk with exact (b + 1) x (b + 1) V_b
/// at every interior vertex. Supports both uniform +1 specular leaf reflection (which preserves
/// tree-automorphism symmetry and refocuses coherently to P_core = 1.0 at t = 2D - 1) and
/// boundary angle-dispersed reflection (deterministic quadratic-Gauss leaf angles e^{i phi_j},
/// breaking automorphism symmetry and suppressing peak return to O(1/L)).
fn run_full_tree_explicit_walk(
    boundary_mode: LeafBoundaryMode,
    b: usize,
    depth_d: usize,
    steps: usize,
    run_walk: bool,
) -> FullTreeRow {
    let mut offsets = vec![0usize, 1usize];
    let mut total = 2usize;
    for r in 2..=depth_d {
        offsets.push(total);
        total += b.pow((r - 1) as u32);
    }
    let n_leaves = b.pow((depth_d - 1) as u32);
    let leaf_sum_inv = check_finite(1.0 / (n_leaves as f64));

    if !run_walk {
        return FullTreeRow {
            leaf_boundary_mode: boundary_mode.as_str(),
            b,
            depth_d,
            steps,
            num_vertices: total,
            num_leaves: n_leaves,
            max_norm_err: None,
            peak_core_return: None,
            peak_return_t: None,
            incoherent_leaf_sum_1_over_leaves: leaf_sum_inv,
        };
    }

    let mut out_re = vec![0.0_f64; total];
    let mut out_im = vec![0.0_f64; total];
    let mut in_re = vec![0.0_f64; total];
    let mut in_im = vec![0.0_f64; total];
    out_re[1] = 1.0;

    let inv_sqrt_b = 1.0 / (b as f64).sqrt();
    let inv_b = 1.0 / (b as f64);
    let leaf_start = offsets[depth_d];
    let mut leaf_cos = Vec::with_capacity(n_leaves);
    let mut leaf_sin = Vec::with_capacity(n_leaves);
    match boundary_mode {
        LeafBoundaryMode::UniformPlus1SpecularControl => {
            for _ in 0..n_leaves {
                leaf_cos.push(1.0);
                leaf_sin.push(0.0);
            }
        }
        LeafBoundaryMode::QuadraticGaussDispersed => {
            let angle_scale = if n_leaves % 2 == 0 {
                PI / (n_leaves as f64)
            } else {
                2.0 * PI / (n_leaves as f64)
            };
            let mod_val = 2 * n_leaves;
            for j in 0..n_leaves {
                let j2 = (j * j) % mod_val;
                let phi = angle_scale * (j2 as f64);
                leaf_cos.push(phi.cos());
                leaf_sin.push(phi.sin());
            }
        }
    }

    let mut max_core = 0.0_f64;
    let mut peak_t = 0usize;
    let mut max_norm_err = 0.0_f64;

    for t in 1..=steps {
        let mut n_out_re = vec![0.0_f64; total];
        let mut n_out_im = vec![0.0_f64; total];
        let mut n_in_re = vec![0.0_f64; total];
        let mut n_in_im = vec![0.0_f64; total];

        // Core r = 0 reflects inward arrival back outward
        n_out_re[1] = in_re[1];
        n_out_im[1] = in_im[1];

        // Interior vertices r = 1..D-1 apply exact (b + 1) x (b + 1) V_b
        for r in 1..depth_d {
            let start = offsets[r];
            let count = b.pow((r - 1) as u32);
            let child_base = offsets[r + 1];
            for i in 0..count {
                let v = start + i;
                let c0 = child_base + i * b;
                let pr = out_re[v];
                let pi = out_im[v];
                let mut sum_cr = 0.0;
                let mut sum_ci = 0.0;
                for c in 0..b {
                    sum_cr += in_re[c0 + c];
                    sum_ci += in_im[c0 + c];
                }
                n_in_re[v] = inv_sqrt_b * sum_cr;
                n_in_im[v] = inv_sqrt_b * sum_ci;
                let base_r = inv_sqrt_b * pr + inv_b * sum_cr;
                let base_i = inv_sqrt_b * pi + inv_b * sum_ci;
                for c in 0..b {
                    n_out_re[c0 + c] = base_r - in_re[c0 + c];
                    n_out_im[c0 + c] = base_i - in_im[c0 + c];
                }
            }
        }

        // Leaf vertices at depth D reflect according to boundary_mode
        for j in 0..n_leaves {
            let v = leaf_start + j;
            let cp = leaf_cos[j];
            let sp = leaf_sin[j];
            n_in_re[v] = cp * out_re[v] - sp * out_im[v];
            n_in_im[v] = sp * out_re[v] + cp * out_im[v];
        }

        out_re = n_out_re;
        out_im = n_out_im;
        in_re = n_in_re;
        in_im = n_in_im;

        let mut norm = 0.0;
        for v in 1..total {
            norm += out_re[v] * out_re[v]
                + out_im[v] * out_im[v]
                + in_re[v] * in_re[v]
                + in_im[v] * in_im[v];
        }
        max_norm_err = max_norm_err.max((norm - 1.0).abs());
        let p_core = in_re[1] * in_re[1] + in_im[1] * in_im[1];
        if t >= 2 && p_core > max_core {
            max_core = p_core;
            peak_t = t;
        }
    }

    FullTreeRow {
        leaf_boundary_mode: boundary_mode.as_str(),
        b,
        depth_d,
        steps,
        num_vertices: total,
        num_leaves: n_leaves,
        max_norm_err: Some(check_finite(max_norm_err)),
        peak_core_return: Some(check_finite(max_core)),
        peak_return_t: Some(peak_t),
        incoherent_leaf_sum_1_over_leaves: leaf_sum_inv,
    }
}

/// Exact 3-qubit independent bit-flip channel on 8x8 density matrix.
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

fn hot_maj_err_poly(p: f64, q: f64) -> f64 {
    let fresh = 3.0 * p * p - 2.0 * p * p * p;
    clean_f64(fresh + 2.0 * q * p * (1.0 - p) * (1.0 - 2.0 * p))
}

fn hot_code_err_poly(p: f64, q: f64) -> f64 {
    let fresh = 3.0 * p * p - 2.0 * p * p * p;
    clean_f64(fresh + q * (1.0 - fresh))
}

fn run_recycled_ancilla_channel_opt(
    label: &'static str,
    eps_back_source: &'static str,
    b: usize,
    depth_d: usize,
    p_noise: f64,
    eps_back_opt: Option<f64>,
    t_beats: usize,
) -> RecycledQecRow {
    let p_l_fresh = clean_f64(3.0 * p_noise * p_noise - 2.0 * p_noise * p_noise * p_noise);
    let eps_back = match eps_back_opt {
        Some(v) => v,
        None => {
            return RecycledQecRow {
                label,
                eps_back_source,
                b,
                depth_d,
                p_noise,
                eps_back: None,
                p_l_fresh,
                p_l_hot_maj_1beat: None,
                p_l_hot_code_1beat: None,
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
    let mut rho_anc_prev = fresh_ancilla_4();
    let fresh_anc = fresh_ancilla_4();

    for _ in 0..t_beats {
        let mut rho_anc_in = mat_zero(4);
        for idx in 0..16 {
            rho_anc_in[idx] = fresh_anc[idx]
                .scale(1.0 - eps_back)
                .add(rho_anc_prev[idx].scale(eps_back));
        }
        let noisy = apply_bitflip_bath_8(&rho_s, p_noise);
        let (mut next_s, mut next_anc) = apply_auto_qec_with_ancilla_8(&noisy, &rho_anc_in);
        // Guard against 1-ULP rounding drift under quadratic product feedback Tr(next) = Tr(s)*Tr(a).
        let mut tr_s = 0.0;
        for i in 0..8 {
            tr_s += next_s[i * 8 + i].re;
        }
        let mut tr_a = 0.0;
        for i in 0..4 {
            tr_a += next_anc[i * 4 + i].re;
        }
        assert!((tr_s - 1.0).abs() < 1e-12, "recycled channel rho_s trace drift: {tr_s}");
        assert!((tr_a - 1.0).abs() < 1e-12, "recycled channel rho_anc trace drift: {tr_a}");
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
    let q_hot_1beat = 3.0 * p_noise * (1.0 - p_noise);
    let q_in_1beat = eps_back * q_hot_1beat;
    let final_hot_weight = clean_f64(1.0 - rho_anc_prev[0].re);

    RecycledQecRow {
        label,
        eps_back_source,
        b,
        depth_d,
        p_noise,
        eps_back: Some(eps_back),
        p_l_fresh,
        p_l_hot_maj_1beat: Some(hot_maj_err_poly(p_noise, q_in_1beat)),
        p_l_hot_code_1beat: Some(hot_code_err_poly(p_noise, q_in_1beat)),
        final_fidelity: Some(f_fin),
        final_b_int_bits: Some(b_int),
        final_e_ext_bits: Some(e_ext),
        final_margin_bits: Some(margin),
        final_ancilla_hot_weight: Some(final_hot_weight),
        survives_positive_margin: Some(margin > 0.0),
    }
}

fn run_part2(mode: RunMode) -> Part2Result {
    let bs = [1usize, 2, 3, 11];
    let ds = [4usize, 6, 8, 12];
    let mut single_geodesic_open_branch_sweep = Vec::with_capacity(bs.len() * ds.len());
    for &b in &bs {
        for &d in &ds {
            let steps = 2 * d + 6;
            single_geodesic_open_branch_sweep
                .push(run_single_geodesic_open_branch_walk(b, d, steps));
        }
    }

    let is_full = mode == RunMode::Full;
    let full_tree_specs: [(LeafBoundaryMode, usize, usize, usize, bool); 9] = [
        (LeafBoundaryMode::UniformPlus1SpecularControl, 2, 4, 16, true),
        (LeafBoundaryMode::UniformPlus1SpecularControl, 2, 5, 20, true),
        (LeafBoundaryMode::QuadraticGaussDispersed, 1, 8, 24, true),
        (LeafBoundaryMode::QuadraticGaussDispersed, 2, 4, 16, true),
        (LeafBoundaryMode::QuadraticGaussDispersed, 2, 6, 20, true),
        (LeafBoundaryMode::QuadraticGaussDispersed, 2, 8, 24, true),
        (LeafBoundaryMode::QuadraticGaussDispersed, 3, 4, 16, true),
        (LeafBoundaryMode::QuadraticGaussDispersed, 3, 5, 16, true),
        (LeafBoundaryMode::QuadraticGaussDispersed, 11, 4, 20, is_full),
    ];
    let mut full_tree_explicit_sweep = Vec::with_capacity(full_tree_specs.len());
    for &(bmode, b, d, st, run_flag) in &full_tree_specs {
        full_tree_explicit_sweep.push(run_full_tree_explicit_walk(bmode, b, d, st, run_flag));
    }

    let t_recycled = match mode {
        RunMode::Full => 100usize,
        RunMode::Smoke => 40usize,
    };
    let p_qec = 0.005;

    let find_full_peak = |bmode: LeafBoundaryMode, b: usize, d: usize| -> Option<f64> {
        full_tree_explicit_sweep
            .iter()
            .find(|r| r.leaf_boundary_mode == bmode.as_str() && r.b == b && r.depth_d == d)
            .expect("full_tree_explicit_sweep entry")
            .peak_core_return
    };
    let find_analytical_vol = |b: usize, d: usize| -> f64 {
        single_geodesic_open_branch_sweep
            .iter()
            .find(|r| r.b == b && r.depth_d == d)
            .expect("single_geodesic_open_branch_sweep entry")
            .analytical_volume_dilution_b_neg_d
    };

    let recycled_ancilla_qec_sweep = vec![
        run_recycled_ancilla_channel_opt(
            "flat_b1_D8_fulltree",
            "full_tree_unitary_walk_peak_return",
            1,
            8,
            p_qec,
            find_full_peak(LeafBoundaryMode::QuadraticGaussDispersed, 1, 8),
            t_recycled,
        ),
        run_recycled_ancilla_channel_opt(
            "uniform_plus1_b2_D4_control_fulltree",
            "full_tree_unitary_walk_peak_return",
            2,
            4,
            p_qec,
            find_full_peak(LeafBoundaryMode::UniformPlus1SpecularControl, 2, 4),
            t_recycled,
        ),
        run_recycled_ancilla_channel_opt(
            "binary_tree_b2_D4_fulltree",
            "full_tree_unitary_walk_peak_return",
            2,
            4,
            p_qec,
            find_full_peak(LeafBoundaryMode::QuadraticGaussDispersed, 2, 4),
            t_recycled,
        ),
        run_recycled_ancilla_channel_opt(
            "binary_tree_b2_D8_fulltree",
            "full_tree_unitary_walk_peak_return",
            2,
            8,
            p_qec,
            find_full_peak(LeafBoundaryMode::QuadraticGaussDispersed, 2, 8),
            t_recycled,
        ),
        run_recycled_ancilla_channel_opt(
            "ternary_tree_b3_D5_fulltree",
            "full_tree_unitary_walk_peak_return",
            3,
            5,
            p_qec,
            find_full_peak(LeafBoundaryMode::QuadraticGaussDispersed, 3, 5),
            t_recycled,
        ),
        run_recycled_ancilla_channel_opt(
            "honeycomb_b11_D4_fulltree",
            "full_tree_unitary_walk_peak_return",
            11,
            4,
            p_qec,
            find_full_peak(LeafBoundaryMode::QuadraticGaussDispersed, 11, 4),
            t_recycled,
        ),
        run_recycled_ancilla_channel_opt(
            "honeycomb_b11_D8_analytical_b_neg_d",
            "analytical_volume_dilution_b_neg_d",
            11,
            8,
            p_qec,
            Some(find_analytical_vol(11, 8)),
            t_recycled,
        ),
    ];

    Part2Result {
        t_recycled_beats: t_recycled,
        single_geodesic_model_note: "Single-geodesic open-branching transmission check: routes outgoing sibling amplitude y2 into a one-way unitary delay buffer (sub_len = steps + 2 > steps, so incoming x2 = 0 throughout) to model non-returning infinite sibling subtrees along one geodesic branch, separating single_geodesic_peak_return = b^{-2(D-1)}, incoherent_leaf_sum = b^{-(D-1)} (L = b^(D-1) leaves), and analytical_volume_dilution = b^{-D} (exact ratio b).",
        full_tree_mechanism_note: "On a symmetric finite b-ary tree with uniform +1 specular leaf reflection, V_b preserves tree-automorphism symmetry and coherently refocuses 100% of amplitude back to the core (peak_core_return = 1.0 at t = 2D - 1 for every b >= 1). Suppressing return on a finite hyperbolic tree to O(1/L) requires breaking automorphism symmetry via boundary angle dispersion (here deterministic quadratic-Gauss leaf reflection angles e^{i phi_j}).",
        single_geodesic_open_branch_sweep,
        full_tree_explicit_sweep,
        recycled_ancilla_qec_sweep,
    }
}

// =================================================================================================
// PART 3: NATIVE GF(3) TERNARY QUTRIT GLOBAL UNITARY SINK (243-STATE + 729-DIM + 2,187-DIM)
// =================================================================================================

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

/// Exact logical qutrit state |psi_L^(3)> = (|000> + omega |111> + omega^2 |222>) / sqrt(3).
fn logical_qutrit_state_27() -> Vec<C64> {
    let inv_s3 = (1.0 / 3.0_f64).sqrt();
    let w1 = C64::new(-0.5, 0.75_f64.sqrt());
    let w2 = C64::new(-0.5, -0.75_f64.sqrt());
    let mut psi = vec![C64::ZERO; 27];
    psi[0] = C64::new(inv_s3, 0.0);
    psi[13] = w1.scale(inv_s3);
    psi[26] = w2.scale(inv_s3);
    psi
}

/// Exact 3x3 unitary circulant U_3(alpha) = F^H diag(1, e^{i alpha}, e^{i alpha}) F
/// with cos(alpha) = 1 - (9/4) p so |u_0|^2 = 1 - p, |u_1|^2 = |u_2|^2 = p / 2.
fn build_qutrit_circulant_unitary(p: f64) -> ([C64; 3], f64) {
    let cos_a = 1.0 - 2.25 * p;
    assert!(
        cos_a >= -1.0 && cos_a <= 1.0,
        "qutrit circulant requires 0 <= p <= 8/9, got p={p}"
    );
    let sin_a = (1.0 - cos_a * cos_a).max(0.0).sqrt();
    let ea = C64::new(cos_a, sin_a);
    let u0 = C64::ONE.add(ea.scale(2.0)).scale(1.0 / 3.0);
    let u1 = C64::ONE.sub(ea).scale(1.0 / 3.0);
    let coeffs = [u0, u1, u1];
    // Verify exact unitarity U^H U = I_3
    let mut u = mat_zero(3);
    for i in 0..3 {
        for j in 0..3 {
            u[i * 3 + j] = coeffs[(i + 3 - j) % 3];
        }
    }
    let err = mat_frob_diff(3, &mat_mul(3, &mat_dag(3, &u), &u), &mat_eye(3));
    (coeffs, err)
}

/// Apply U_3(alpha)^⊗3 to the 3 data qutrits of a 2,187-dim (3^7 = 27 * 81) pure state.
fn apply_u3_data_2187(psi: &[C64], coeffs: &[C64; 3]) -> Vec<C64> {
    let mut cur = psi.to_vec();
    let strides = [729usize, 243usize, 81usize]; // qutrit 0, 1, 2 inside 3^7 = 2187
    for &st in &strides {
        let mut next = vec![C64::ZERO; 2187];
        for base in 0..2187 {
            if (base / st) % 3 != 0 {
                continue;
            }
            let x0 = cur[base];
            let x1 = cur[base + st];
            let x2 = cur[base + 2 * st];
            for out_t in 0..3 {
                let c0 = coeffs[out_t];
                let c1 = coeffs[(out_t + 2) % 3];
                let c2 = coeffs[(out_t + 1) % 3];
                next[base + out_t * st] = c0.mul(x0).add(c1.mul(x1)).add(c2.mul(x2));
            }
        }
        cur = next;
    }
    cur
}

/// Apply exact 2,187-state global permutation S_bath(B_0 <-> B_1) * (U_auto^(3)(S, B_0) (x) I_{B_1}).
/// Index = d * 81 + b0 * 9 + b1  (d in 0..27, b0 in 0..9, b1 in 0..9).
fn apply_ternary_auto_and_shift_2187(psi: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; 2187];
    for idx in 0..2187 {
        let d = idx / 81;
        let rem = idx % 81;
        let b0 = rem / 9;
        let b1 = rem % 9;
        let o243 = ternary_perm_243(d * 9 + b0);
        let d_out = o243 / 9;
        let b0_out = o243 % 9;
        // Shift B_0 -> B_1, pulling B_1 -> B_0
        let dst = d_out * 81 + b1 * 9 + b0_out;
        out[dst] = psi[idx];
    }
    out
}

fn partial_trace_bath_2187(psi: &[C64]) -> Vec<C64> {
    let mut rho = mat_zero(27);
    for i in 0..27 {
        for j in 0..27 {
            let mut acc = C64::ZERO;
            for b in 0..81 {
                acc = acc.add(psi[i * 81 + b].mul(psi[j * 81 + b].conj()));
            }
            rho[i * 27 + j] = acc;
        }
    }
    rho
}

struct TernaryPurification729 {
    hilbert_dim: usize,
    p_noise: f64,
    global_norm_before: f64,
    global_norm_after: f64,
    global_purity_before: f64,
    global_purity_after: f64,
    local_purity_before: f64,
    local_purity_after: f64,
    local_fidelity_before: f64,
    local_fidelity_after: f64,
    exported_bath_purity_after: f64,
}

struct Ternary2187SweepRow {
    p: f64,
    circulant_unitarity_err: f64,
    beat1_global_norm_err: f64,
    beat1_p_logical_exact_2187: f64,
    beat1_p_logical_formula: f64,
    formula_err: f64,
    beats_bare_p: bool,
    beat2_fresh_code_fidelity: f64,
    beat3_wraparound_code_fidelity: f64,
}

struct Part3Result {
    perm_dim: usize,
    bijection_verified: bool,
    kraus_completeness_err: f64,
    purification_729: TernaryPurification729,
    shift_bath_2187_dim: usize,
    shift_bath_2187_depth_d: usize,
    shift_bath_2187_sweep: Vec<Ternary2187SweepRow>,
}

fn run_part3() -> Part3Result {
    // 1. Verify 243-state bijection and 9-Kraus completeness
    let mut seen = [false; 243];
    for x in 0..243 {
        let y = ternary_perm_243(x);
        seen[y] = true;
    }
    let bijection_verified = seen.iter().all(|&b| b);

    let mut ks: Vec<Vec<C64>> = (0..9).map(|_| mat_zero(27)).collect();
    for d_in in 0..27 {
        let o = ternary_perm_243(d_in * 9);
        ks[o % 9][(o / 9) * 27 + d_in] = C64::ONE;
    }
    let mut k_sum = mat_zero(27);
    for k in &ks {
        let prod = mat_mul(27, &mat_dag(27, k), k);
        for idx in 0..(27 * 27) {
            k_sum[idx] = k_sum[idx].add(prod[idx]);
        }
    }
    let kraus_completeness_err = mat_frob_diff(27, &k_sum, &mat_eye(27));

    // 2. Exact 729-dim (3^6 = 27 data x 3 env x 9 bath) global pure-state purification
    let p729: f64 = 0.10;
    let psi_l = logical_qutrit_state_27();
    let mut psi_729 = vec![C64::ZERO; 729];
    let w0 = (1.0 - p729).sqrt();
    let w1 = (p729 / 2.0).sqrt();
    for d in 0..27 {
        let amp = psi_l[d];
        if amp.norm_sq() == 0.0 {
            continue;
        }
        let t0 = d / 9;
        let t1 = (d / 3) % 3;
        let t2 = d % 3;
        // e = 0: no shift, e = 1: X_0^1, e = 2: X_0^2, bath initialized at |00> (0)
        let d0 = d;
        let d1 = ((t0 + 1) % 3) * 9 + t1 * 3 + t2;
        let d2 = ((t0 + 2) % 3) * 9 + t1 * 3 + t2;
        psi_729[d0 * 27 + 0 * 9 + 0] = psi_729[d0 * 27 + 0].add(amp.scale(w0));
        psi_729[d1 * 27 + 1 * 9 + 0] = psi_729[d1 * 27 + 9].add(amp.scale(w1));
        psi_729[d2 * 27 + 2 * 9 + 0] = psi_729[d2 * 27 + 18].add(amp.scale(w1));
    }

    let gnorm_b = vec_norm_sq(&psi_729);
    let trace_s_729 = |st: &[C64]| -> Vec<C64> {
        let mut rho = mat_zero(27);
        for i in 0..27 {
            for j in 0..27 {
                let mut acc = C64::ZERO;
                for eb in 0..27 {
                    acc = acc.add(st[i * 27 + eb].mul(st[j * 27 + eb].conj()));
                }
                rho[i * 27 + j] = acc;
            }
        }
        rho
    };
    let trace_b_729 = |st: &[C64]| -> Vec<C64> {
        let mut rho = mat_zero(9);
        for a in 0..9 {
            for b in 0..9 {
                let mut acc = C64::ZERO;
                for de in 0..81 {
                    acc = acc.add(st[de * 9 + a].mul(st[de * 9 + b].conj()));
                }
                rho[a * 9 + b] = acc;
            }
        }
        rho
    };

    let rho_s_b = trace_s_729(&psi_729);
    let pur_s_b = mat_purity_re(27, &rho_s_b);
    let fid_s_b = fidelity_with_pure(27, &psi_l, &rho_s_b);

    let mut psi_729_after = vec![C64::ZERO; 729];
    for idx in 0..729 {
        let d = idx / 27;
        let rem = idx % 27;
        let e = rem / 9;
        let b = rem % 9;
        let o243 = ternary_perm_243(d * 9 + b);
        let d_out = o243 / 9;
        let b_out = o243 % 9;
        psi_729_after[d_out * 27 + e * 9 + b_out] = psi_729[idx];
    }
    let gnorm_a = vec_norm_sq(&psi_729_after);
    let rho_s_a = trace_s_729(&psi_729_after);
    let rho_b_a = trace_b_729(&psi_729_after);
    let pur_s_a = mat_purity_re(27, &rho_s_a);
    let fid_s_a = fidelity_with_pure(27, &psi_l, &rho_s_a);
    let pur_b_a = mat_purity_re(9, &rho_b_a);

    let purification_729 = TernaryPurification729 {
        hilbert_dim: 729,
        p_noise: p729,
        global_norm_before: gnorm_b,
        global_norm_after: gnorm_a,
        global_purity_before: clean_f64(gnorm_b * gnorm_b),
        global_purity_after: clean_f64(gnorm_a * gnorm_a),
        local_purity_before: pur_s_b,
        local_purity_after: pur_s_a,
        local_fidelity_before: fid_s_b,
        local_fidelity_after: fid_s_a,
        exported_bath_purity_after: pur_b_a,
    };

    // 3. Exact 2,187-dim (3^7) D = 2 shift-bath unitary evolution sweep
    let p_vals = [0.005, 0.01, 0.05, 0.10, 0.25, 0.50, 2.0 / 3.0, 0.75];
    let mut shift_bath_2187_sweep = Vec::with_capacity(p_vals.len());
    for &p in &p_vals {
        let (coeffs, u_err) = build_qutrit_circulant_unitary(p);
        let mut psi = vec![C64::ZERO; 2187];
        // Start in codeword |000>_S (x) |00>_{B_0} (x) |00>_{B_1}
        psi[0] = C64::ONE;

        // Beat 1 (fresh B_0)
        psi = apply_u3_data_2187(&psi, &coeffs);
        psi = apply_ternary_auto_and_shift_2187(&psi);
        let nerr1 = check_finite((vec_norm_sq(&psi) - 1.0).abs());
        let rho1 = partial_trace_bath_2187(&psi);
        let mut p_ok = 0.0;
        for d in 0..27 {
            if d / 9 == 0 {
                p_ok += rho1[d * 27 + d].re;
            }
        }
        let p_l_exact = clean_f64(1.0 - p_ok);
        let p_l_formula = clean_f64(2.5 * p * p - 1.5 * p * p * p);
        let formula_err = check_finite((p_l_exact - p_l_formula).abs());

        // Beat 2 (fresh B_1 shifted into B_0)
        psi = apply_u3_data_2187(&psi, &coeffs);
        psi = apply_ternary_auto_and_shift_2187(&psi);
        let rho2 = partial_trace_bath_2187(&psi);
        let f2 = clean_f64(rho2[0].re);

        // Beat 3 (wrapped-around hot B_0 from beat 1 returns!)
        psi = apply_u3_data_2187(&psi, &coeffs);
        psi = apply_ternary_auto_and_shift_2187(&psi);
        let rho3 = partial_trace_bath_2187(&psi);
        let f3 = clean_f64(rho3[0].re);

        shift_bath_2187_sweep.push(Ternary2187SweepRow {
            p,
            circulant_unitarity_err: check_finite(u_err),
            beat1_global_norm_err: nerr1,
            beat1_p_logical_exact_2187: p_l_exact,
            beat1_p_logical_formula: p_l_formula,
            formula_err,
            beats_bare_p: p_l_exact < p - 1e-12,
            beat2_fresh_code_fidelity: f2,
            beat3_wraparound_code_fidelity: f3,
        });
    }

    Part3Result {
        perm_dim: 243,
        bijection_verified,
        kraus_completeness_err: check_finite(kraus_completeness_err),
        purification_729,
        shift_bath_2187_dim: 2187,
        shift_bath_2187_depth_d: 2,
        shift_bath_2187_sweep,
    }
}

// =================================================================================================
// JSON Serialization
// =================================================================================================

fn render_json(
    cfg: &Config,
    elapsed_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut s = String::with_capacity(32768);
    s.push_str("{\n");
    s.push_str("  \"schema_version\": \"dhe-v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));
    s.push_str("  \"zero_prng\": true,\n");
    s.push_str("  \"epistemic_scope\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/DynamicalHorizonEntropySink.lean\",\n");
    s.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/dynamical-horizon-entropy-sink-rust/src/main.rs\",\n");
    s.push_str("    \"tier_c_open_boundary\": \"In any finite-dimensional closed unitary system, quantum Poincare recurrence guarantees arbitrarily close return to initial states (so eternal non-recurrent cooling requires an infinite {3,4,3,4} hyperbolic bulk or cosmological horizon expansion), and deriving the Past Hypothesis (why incoming bulk modes start in low-entropy vacuum |0> rather than maximally mixed I/2) remains an explicit cosmological initial condition.\"\n");
    s.push_str("  },\n");

    // Part 1
    let u10 = &p1.purification_10q;
    let u11 = &p1.shift_bath_11q;
    s.push_str("  \"part1_closed_unitary_shift_bath\": {\n");
    s.push_str("    \"purification_10q\": {\n");
    s.push_str(&format!("      \"n_qubits\": {},\n", u10.n_qubits));
    s.push_str(&format!("      \"hilbert_dim\": {},\n", u10.hilbert_dim));
    s.push_str(&format!("      \"p_noise\": {},\n", fmt_f64(u10.p_noise)));
    s.push_str(&format!("      \"global_norm_before\": {},\n", fmt_f64(u10.global_norm_before)));
    s.push_str(&format!("      \"global_norm_after\": {},\n", fmt_f64(u10.global_norm_after)));
    s.push_str(&format!("      \"global_purity_before\": {},\n", fmt_f64(u10.global_purity_before)));
    s.push_str(&format!("      \"global_purity_after\": {},\n", fmt_f64(u10.global_purity_after)));
    s.push_str(&format!("      \"sys_purity_before\": {},\n", fmt_f64(u10.sys_purity_before)));
    s.push_str(&format!("      \"sys_purity_after\": {},\n", fmt_f64(u10.sys_purity_after)));
    s.push_str(&format!("      \"sys_entropy_bits_before\": {},\n", fmt_f64(u10.sys_entropy_bits_before)));
    s.push_str(&format!("      \"sys_entropy_bits_after\": {},\n", fmt_f64(u10.sys_entropy_bits_after)));
    s.push_str(&format!("      \"sys_fidelity_before\": {},\n", fmt_f64(u10.sys_fidelity_before)));
    s.push_str(&format!("      \"sys_fidelity_after\": {},\n", fmt_f64(u10.sys_fidelity_after)));
    s.push_str(&format!("      \"sys_margin_bits_before\": {},\n", fmt_f64(u10.sys_margin_bits_before)));
    s.push_str(&format!("      \"sys_margin_bits_after\": {},\n", fmt_f64(u10.sys_margin_bits_after)));
    s.push_str(&format!("      \"exported_ancilla_purity_before\": {},\n", fmt_f64(u10.exported_ancilla_purity_before)));
    s.push_str(&format!("      \"exported_ancilla_purity_after\": {},\n", fmt_f64(u10.exported_ancilla_purity_after)));
    s.push_str(&format!("      \"local_purity_strictly_increased\": {}\n", u10.local_purity_strictly_increased));
    s.push_str("    },\n");

    s.push_str("    \"shift_bath_11q\": {\n");
    s.push_str(&format!("      \"n_qubits\": {},\n", u11.n_qubits));
    s.push_str(&format!("      \"hilbert_dim\": {},\n", u11.hilbert_dim));
    s.push_str(&format!("      \"bath_depth_d\": {},\n", u11.bath_depth_d));
    s.push_str(&format!("      \"p_noise\": {},\n", fmt_f64(u11.p_noise)));
    s.push_str(&format!("      \"t_max\": {},\n", u11.t_max));
    s.push_str(&format!("      \"max_global_norm_err\": {},\n", fmt_exp(u11.max_global_norm_err)));
    s.push_str(&format!("      \"max_horizon_match_err_t_le_d\": {},\n", fmt_exp(u11.max_horizon_match_err_t_le_d)));
    s.push_str(&format!("      \"wraparound_fidelity_drop_at_d_plus_1\": {},\n", fmt_f64(u11.wraparound_fidelity_drop_at_d_plus_1)));
    s.push_str(&format!("      \"wraparound_margin_drop_at_d_plus_1\": {},\n", fmt_f64(u11.wraparound_margin_drop_at_d_plus_1)));
    s.push_str(&format!("      \"past_hypothesis_beat1_fidelity\": {},\n", fmt_f64(u11.past_hypothesis_beat1_fidelity)));
    s.push_str(&format!("      \"past_hypothesis_beat1_margin_bits\": {},\n", fmt_f64(u11.past_hypothesis_beat1_margin_bits)));
    s.push_str("      \"beats\": [\n");
    for (i, b) in u11.beats.iter().enumerate() {
        let comma = if i + 1 < u11.beats.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"t\": {}, \"global_norm_sq\": {}, \"global_norm_err\": {}, \"global_purity\": {}, \"reflective_fidelity\": {}, \"reflective_purity\": {}, \"reflective_entropy_bits\": {}, \"reflective_b_int_bits\": {}, \"reflective_e_ext_bits\": {}, \"reflective_margin_bits\": {}, \"fresh_sink_fidelity\": {}, \"fresh_sink_purity\": {}, \"fresh_sink_entropy_bits\": {}, \"fresh_sink_b_int_bits\": {}, \"fresh_sink_e_ext_bits\": {}, \"fresh_sink_margin_bits\": {}, \"hot_past_hyp_fidelity\": {}, \"hot_past_hyp_margin_bits\": {}, \"closed_vs_fresh_rho_frob_diff\": {}}}{}\n",
            b.t,
            fmt_f64(b.global_norm_sq),
            fmt_exp(b.global_norm_err),
            fmt_f64(b.global_purity),
            fmt_f64(b.reflective_fidelity),
            fmt_f64(b.reflective_purity),
            fmt_f64(b.reflective_entropy_bits),
            fmt_f64(b.reflective_b_int_bits),
            fmt_f64(b.reflective_e_ext_bits),
            fmt_f64(b.reflective_margin_bits),
            fmt_f64(b.fresh_sink_fidelity),
            fmt_f64(b.fresh_sink_purity),
            fmt_f64(b.fresh_sink_entropy_bits),
            fmt_f64(b.fresh_sink_b_int_bits),
            fmt_f64(b.fresh_sink_e_ext_bits),
            fmt_f64(b.fresh_sink_margin_bits),
            fmt_f64(b.hot_past_hyp_fidelity),
            fmt_f64(b.hot_past_hyp_margin_bits),
            fmt_exp(b.closed_vs_fresh_rho_frob_diff),
            comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_hyperbolic_tree_walks_and_recycled_qec\": {\n");
    s.push_str(&format!("    \"t_recycled_beats\": {},\n", p2.t_recycled_beats));
    s.push_str(&format!(
        "    \"single_geodesic_model_note\": \"{}\",\n",
        p2.single_geodesic_model_note
    ));
    s.push_str(&format!(
        "    \"full_tree_mechanism_note\": \"{}\",\n",
        p2.full_tree_mechanism_note
    ));
    s.push_str("    \"single_geodesic_open_branch_sweep\": [\n");
    for (i, r) in p2.single_geodesic_open_branch_sweep.iter().enumerate() {
        let comma = if i + 1 < p2.single_geodesic_open_branch_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"b\": {}, \"depth_d\": {}, \"leaf_count_b_pow_d_minus_1\": {}, \"p_esc_exact\": {}, \"local_vb_orth_err\": {}, \"walk_max_norm_err\": {}, \"single_geodesic_peak_return\": {}, \"single_geodesic_peak_t\": {}, \"incoherent_leaf_sum_b_neg_d_minus_1\": {}, \"analytical_volume_dilution_b_neg_d\": {}, \"ratio_leaf_sum_to_volume_dilution\": {}}}{}\n",
            r.b,
            r.depth_d,
            r.leaf_count_b_pow_d_minus_1,
            fmt_f64(r.p_esc_exact),
            fmt_exp(r.local_vb_orth_err),
            fmt_exp(r.walk_max_norm_err),
            fmt_exp(r.single_geodesic_peak_return),
            r.single_geodesic_peak_t,
            fmt_exp(r.incoherent_leaf_sum_b_neg_d_minus_1),
            fmt_exp(r.analytical_volume_dilution_b_neg_d),
            fmt_f64(r.ratio_leaf_sum_to_volume_dilution),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"full_tree_explicit_sweep\": [\n");
    for (i, r) in p2.full_tree_explicit_sweep.iter().enumerate() {
        let comma = if i + 1 < p2.full_tree_explicit_sweep.len() { "," } else { "" };
        let pt_str = match r.peak_return_t {
            Some(v) => v.to_string(),
            None => "null".to_string(),
        };
        s.push_str(&format!(
            "      {{\"leaf_boundary_mode\": \"{}\", \"b\": {}, \"depth_d\": {}, \"steps\": {}, \"num_vertices\": {}, \"num_leaves\": {}, \"max_norm_err\": {}, \"peak_core_return\": {}, \"peak_return_t\": {}, \"incoherent_leaf_sum_1_over_leaves\": {}}}{}\n",
            r.leaf_boundary_mode,
            r.b,
            r.depth_d,
            r.steps,
            r.num_vertices,
            r.num_leaves,
            fmt_opt_exp(r.max_norm_err),
            fmt_opt_exp(r.peak_core_return),
            pt_str,
            fmt_exp(r.incoherent_leaf_sum_1_over_leaves),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"recycled_ancilla_qec_sweep\": [\n");
    for (i, r) in p2.recycled_ancilla_qec_sweep.iter().enumerate() {
        let comma = if i + 1 < p2.recycled_ancilla_qec_sweep.len() { "," } else { "" };
        let surv_str = match r.survives_positive_margin {
            Some(v) => v.to_string(),
            None => "null".to_string(),
        };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"eps_back_source\": \"{}\", \"b\": {}, \"depth_d\": {}, \"p_noise\": {}, \"eps_back\": {}, \"p_l_fresh\": {}, \"p_l_hot_maj_1beat\": {}, \"p_l_hot_code_1beat\": {}, \"final_fidelity\": {}, \"final_b_int_bits\": {}, \"final_e_ext_bits\": {}, \"final_margin_bits\": {}, \"final_ancilla_hot_weight\": {}, \"survives_positive_margin\": {}}}{}\n",
            r.label,
            r.eps_back_source,
            r.b,
            r.depth_d,
            fmt_f64(r.p_noise),
            fmt_opt_exp(r.eps_back),
            fmt_exp(r.p_l_fresh),
            fmt_opt_exp(r.p_l_hot_maj_1beat),
            fmt_opt_exp(r.p_l_hot_code_1beat),
            fmt_opt_f64(r.final_fidelity),
            fmt_opt_f64(r.final_b_int_bits),
            fmt_opt_f64(r.final_e_ext_bits),
            fmt_opt_f64(r.final_margin_bits),
            fmt_opt_f64(r.final_ancilla_hot_weight),
            surv_str,
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 3
    let q7 = &p3.purification_729;
    s.push_str("  \"part3_gf3_ternary_unitary_sink\": {\n");
    s.push_str(&format!("    \"perm_dim\": {},\n", p3.perm_dim));
    s.push_str(&format!("    \"bijection_verified\": {},\n", p3.bijection_verified));
    s.push_str(&format!("    \"kraus_completeness_err\": {},\n", fmt_exp(p3.kraus_completeness_err)));
    s.push_str("    \"purification_729\": {\n");
    s.push_str(&format!("      \"hilbert_dim\": {},\n", q7.hilbert_dim));
    s.push_str(&format!("      \"p_noise\": {},\n", fmt_f64(q7.p_noise)));
    s.push_str(&format!("      \"global_norm_before\": {},\n", fmt_f64(q7.global_norm_before)));
    s.push_str(&format!("      \"global_norm_after\": {},\n", fmt_f64(q7.global_norm_after)));
    s.push_str(&format!("      \"global_purity_before\": {},\n", fmt_f64(q7.global_purity_before)));
    s.push_str(&format!("      \"global_purity_after\": {},\n", fmt_f64(q7.global_purity_after)));
    s.push_str(&format!("      \"local_purity_before\": {},\n", fmt_f64(q7.local_purity_before)));
    s.push_str(&format!("      \"local_purity_after\": {},\n", fmt_f64(q7.local_purity_after)));
    s.push_str(&format!("      \"local_fidelity_before\": {},\n", fmt_f64(q7.local_fidelity_before)));
    s.push_str(&format!("      \"local_fidelity_after\": {},\n", fmt_f64(q7.local_fidelity_after)));
    s.push_str(&format!("      \"exported_bath_purity_after\": {}\n", fmt_f64(q7.exported_bath_purity_after)));
    s.push_str("    },\n");
    s.push_str(&format!("    \"shift_bath_2187_dim\": {},\n", p3.shift_bath_2187_dim));
    s.push_str(&format!("    \"shift_bath_2187_depth_d\": {},\n", p3.shift_bath_2187_depth_d));
    s.push_str("    \"shift_bath_2187_sweep\": [\n");
    for (i, r) in p3.shift_bath_2187_sweep.iter().enumerate() {
        let comma = if i + 1 < p3.shift_bath_2187_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"p\": {}, \"circulant_unitarity_err\": {}, \"beat1_global_norm_err\": {}, \"beat1_p_logical_exact_2187\": {}, \"beat1_p_logical_formula\": {}, \"formula_err\": {}, \"beats_bare_p\": {}, \"beat2_fresh_code_fidelity\": {}, \"beat3_wraparound_code_fidelity\": {}}}{}\n",
            fmt_f64(r.p),
            fmt_exp(r.circulant_unitarity_err),
            fmt_exp(r.beat1_global_norm_err),
            fmt_exp(r.beat1_p_logical_exact_2187),
            fmt_exp(r.beat1_p_logical_formula),
            fmt_exp(r.formula_err),
            r.beats_bare_p,
            fmt_f64(r.beat2_fresh_code_fidelity),
            fmt_f64(r.beat3_wraparound_code_fidelity),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    let petz_b11_d8 = p2
        .recycled_ancilla_qec_sweep
        .iter()
        .find(|r| r.b == 11 && r.depth_d == 8)
        .and_then(|r| r.final_e_ext_bits)
        .map(|e_ext| clean_f64((-0.5 * e_ext * LN_2).exp()));
    s.push_str("  \"tier_c_diagnostics\": {\n");
    s.push_str(&format!("    \"honeycomb_b11_d8_petz_bound\": {},\n", fmt_opt_f64(petz_b11_d8)));
    s.push_str("    \"finite_dim_poincare_recurrence_required\": true,\n");
    s.push_str("    \"past_hypothesis_required_initial_condition\": true\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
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

    let t0 = Instant::now();
    let p1 = run_part1(cfg.mode);
    let p2 = run_part2(cfg.mode);
    let p3 = run_part3();
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = render_json(&cfg, elapsed_ms, &p1, &p2, &p3);
    if let Some(parent) = Path::new(&cfg.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output parent directory");
        }
    }
    fs::write(&cfg.out_path, &json).expect("write JSON results");

    println!(
        "dynamical-horizon-entropy-sink-rust [mode={}, {:.1} ms] -> {}",
        cfg.mode.as_str(),
        elapsed_ms,
        cfg.out_path
    );
    println!(
        "  Part 1 (10q purif): global purity {:.12} -> {:.12} | local Tr(rho_S^2) {:.6} -> {:.6}, F_L {:.6} -> {:.6}",
        p1.purification_10q.global_purity_before,
        p1.purification_10q.global_purity_after,
        p1.purification_10q.sys_purity_before,
        p1.purification_10q.sys_purity_after,
        p1.purification_10q.sys_fidelity_before,
        p1.purification_10q.sys_fidelity_after,
    );
    println!(
        "  Part 1 (11q shift): max norm err {:.2e}, t<=4 closed-vs-fresh err {:.2e}, t=5 wrap drop dF={:.4}, dM={:.4} bits, hot-bath F(1)={:.4}",
        p1.shift_bath_11q.max_global_norm_err,
        p1.shift_bath_11q.max_horizon_match_err_t_le_d,
        p1.shift_bath_11q.wraparound_fidelity_drop_at_d_plus_1,
        p1.shift_bath_11q.wraparound_margin_drop_at_d_plus_1,
        p1.shift_bath_11q.past_hypothesis_beat1_fidelity,
    );
    let r_b1 = p2.recycled_ancilla_qec_sweep.iter().find(|r| r.b == 1).unwrap();
    let r_b11 = p2
        .recycled_ancilla_qec_sweep
        .iter()
        .find(|r| r.b == 11 && r.depth_d == 8)
        .unwrap();
    println!(
        "  Part 2 (tree QEC, T={}): flat b=1 M={:.4} (survives={}) vs honeycomb b=11 D=8 M={:.4} (survives={})",
        p2.t_recycled_beats,
        r_b1.final_margin_bits.unwrap(),
        r_b1.survives_positive_margin.unwrap(),
        r_b11.final_margin_bits.unwrap(),
        r_b11.survives_positive_margin.unwrap(),
    );
    let max_gf3_err = p3
        .shift_bath_2187_sweep
        .iter()
        .map(|r| r.formula_err)
        .fold(0.0_f64, f64::max);
    println!(
        "  Part 3 (GF(3) 729/2187): 729 purif {:.4} -> {:.4} (F_L={:.6}), 2187 max formula err {:.2e}",
        p3.purification_729.local_purity_before,
        p3.purification_729.local_purity_after,
        p3.purification_729.local_fidelity_after,
        max_gf3_err,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_10q_global_purity_conserved_local_purifies() {
        let r = run_part1_10q_purification(0.05);
        assert!((r.global_norm_before - 1.0).abs() < 1e-14);
        assert!((r.global_norm_after - 1.0).abs() < 1e-14);
        assert!((r.global_purity_before - 1.0).abs() < 1e-14);
        assert!((r.global_purity_after - 1.0).abs() < 1e-14);
        assert!(r.sys_purity_after > r.sys_purity_before + 0.2);
        assert!(r.sys_entropy_bits_after < r.sys_entropy_bits_before - 0.5);
        assert!(r.sys_fidelity_after > 0.99);
        assert!(r.exported_ancilla_purity_after < 0.85);
    }

    #[test]
    fn test_11q_horizon_matches_fresh_then_collapses_at_wraparound() {
        let p1 = run_part1(RunMode::Smoke);
        let s11 = &p1.shift_bath_11q;
        assert!(s11.max_global_norm_err < 1e-13);
        assert!(s11.max_horizon_match_err_t_le_d < 1e-13);
        assert!(s11.beats[4].reflective_fidelity > 0.96);
        assert!(s11.beats[4].reflective_margin_bits > 1.3);
        assert!(s11.wraparound_fidelity_drop_at_d_plus_1 > 0.10);
        assert!(s11.wraparound_margin_drop_at_d_plus_1 > 0.5);
        assert!(s11.past_hypothesis_beat1_fidelity < 0.30);
        assert!(s11.past_hypothesis_beat1_margin_bits < 0.0);
    }

    #[test]
    fn test_open_branch_and_full_tree_with_uniform_control() {
        let r1 = run_single_geodesic_open_branch_walk(1, 8, 22);
        let r2 = run_single_geodesic_open_branch_walk(2, 8, 22);
        let r11 = run_single_geodesic_open_branch_walk(11, 8, 22);
        assert!(r1.walk_max_norm_err < 1e-13);
        assert!(r2.walk_max_norm_err < 1e-13);
        assert!(r11.walk_max_norm_err < 1e-13);
        assert!((r1.incoherent_leaf_sum_b_neg_d_minus_1 - 1.0).abs() < 1e-12);
        assert!((r2.ratio_leaf_sum_to_volume_dilution - 2.0).abs() < 1e-12);
        assert!((r11.ratio_leaf_sum_to_volume_dilution - 11.0).abs() < 1e-11);
        assert!(r2.incoherent_leaf_sum_b_neg_d_minus_1 < 0.01);
        assert!(r11.incoherent_leaf_sum_b_neg_d_minus_1 < 1e-6);

        // Explicit uniform +1 specular reflection control coherently refocuses to 1.0 at t = 2D - 1
        let ctrl4 = run_full_tree_explicit_walk(
            LeafBoundaryMode::UniformPlus1SpecularControl,
            2,
            4,
            16,
            true,
        );
        let ctrl5 = run_full_tree_explicit_walk(
            LeafBoundaryMode::UniformPlus1SpecularControl,
            2,
            5,
            20,
            true,
        );
        assert!((ctrl4.peak_core_return.unwrap() - 1.0).abs() < 1e-13);
        assert_eq!(ctrl4.peak_return_t.unwrap(), 7);
        assert!((ctrl5.peak_core_return.unwrap() - 1.0).abs() < 1e-13);
        assert_eq!(ctrl5.peak_return_t.unwrap(), 9);

        let f1 = run_full_tree_explicit_walk(
            LeafBoundaryMode::QuadraticGaussDispersed,
            1,
            8,
            24,
            true,
        );
        let f2 = run_full_tree_explicit_walk(
            LeafBoundaryMode::QuadraticGaussDispersed,
            2,
            8,
            24,
            true,
        );
        let f11 = run_full_tree_explicit_walk(
            LeafBoundaryMode::QuadraticGaussDispersed,
            11,
            4,
            20,
            true,
        );
        assert!(
            f1.max_norm_err.unwrap() < 1e-13
                && f2.max_norm_err.unwrap() < 1e-13
                && f11.max_norm_err.unwrap() < 1e-13
        );
        let f11_skip = run_full_tree_explicit_walk(
            LeafBoundaryMode::QuadraticGaussDispersed,
            11,
            4,
            20,
            false,
        );
        assert!(f11_skip.max_norm_err.is_none() && f11_skip.peak_core_return.is_none());
        assert!(f1.peak_core_return.unwrap() > 0.99);
        assert!(f2.peak_core_return.unwrap() < 0.05);
        assert!(f11.peak_core_return.unwrap() < 0.01);
    }

    #[test]
    fn test_recycled_qec_smoke_null_and_walk_fed_contrast() {
        let p = 0.005;
        let flat = run_recycled_ancilla_channel_opt(
            "flat",
            "full_tree_unitary_walk_peak_return",
            1,
            8,
            p,
            Some(1.0),
            50,
        );
        let hyp = run_recycled_ancilla_channel_opt(
            "hyp",
            "analytical_volume_dilution_b_neg_d",
            11,
            8,
            p,
            Some(11.0_f64.powi(-8)),
            50,
        );
        let skipped = run_recycled_ancilla_channel_opt(
            "skipped",
            "full_tree_unitary_walk_peak_return",
            11,
            4,
            p,
            None,
            40,
        );
        assert_eq!(flat.survives_positive_margin, Some(false));
        assert!(flat.final_margin_bits.unwrap() < 0.0);
        assert_eq!(hyp.survives_positive_margin, Some(true));
        assert!(hyp.final_margin_bits.unwrap() > 1.8);
        assert!(skipped.eps_back.is_none() && skipped.final_margin_bits.is_none() && skipped.survives_positive_margin.is_none());

        // Smoke mode must propagate None (no silent fallback) for honeycomb_b11_D4_fulltree
        let p2_smoke = run_part2(RunMode::Smoke);
        let row_b11_d4 = p2_smoke
            .recycled_ancilla_qec_sweep
            .iter()
            .find(|r| r.label == "honeycomb_b11_D4_fulltree")
            .unwrap();
        assert!(row_b11_d4.eps_back.is_none());
        assert!(row_b11_d4.final_fidelity.is_none());
        assert!(row_b11_d4.survives_positive_margin.is_none());
    }

    #[test]
    fn test_gf3_ternary_unitary_sink_729_and_2187() {
        let p3 = run_part3();
        assert!(p3.bijection_verified);
        assert!(p3.kraus_completeness_err < 1e-14);
        assert!((p3.purification_729.global_purity_after - 1.0).abs() < 1e-14);
        assert!((p3.purification_729.local_fidelity_after - 1.0).abs() < 1e-14);
        assert!((p3.purification_729.local_purity_after - 1.0).abs() < 1e-14);
        for row in &p3.shift_bath_2187_sweep {
            assert!(row.circulant_unitarity_err < 1e-14);
            assert!(row.beat1_global_norm_err < 1e-13);
            assert!(row.formula_err < 1e-13);
        }
    }

    #[test]
    fn test_hot_ancilla_polynomials_match_exact_stinespring() {
        let p = 0.08;
        let q = 0.30;
        let mut psi000 = vec![C64::ZERO; 8];
        psi000[0] = C64::ONE;
        let noisy = apply_bitflip_bath_8(&outer_product(&psi000), p);
        let mut rho_anc = mat_zero(4);
        rho_anc[0] = C64::new(1.0 - q, 0.0);
        for s in 1..4 {
            rho_anc[s * 4 + s] = C64::new(q / 3.0, 0.0);
        }
        let (rho_out, _anc_out) = apply_auto_qec_with_ancilla_8(&noisy, &rho_anc);
        let code_err = 1.0 - rho_out[0].re;
        let mut maj_err = 0.0;
        for d in 0..8 {
            let pop = ((d >> 2) & 1) + ((d >> 1) & 1) + (d & 1);
            if pop >= 2 {
                maj_err += rho_out[d * 8 + d].re;
            }
        }
        assert!((code_err - hot_code_err_poly(p, q)).abs() < 1e-14);
        assert!((maj_err - hot_maj_err_poly(p, q)).abs() < 1e-14);
    }

    #[test]
    fn test_cli_arg_validation() {
        let ok = parse_args_from(&[
            "bin".to_string(),
            "--mode".to_string(),
            "smoke".to_string(),
            "--out".to_string(),
            "out.json".to_string(),
        ]);
        assert!(ok.is_ok());
        let bad = parse_args_from(&["bin".to_string(), "--mode".to_string(), "invalid".to_string()]);
        assert!(bad.is_err());
    }
}
