use std::env;
use std::f64::consts::LN_2;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

// =================================================================================================
// Measurement-Free Autonomous Local 4D Quantum Error Correction Engine
//
//   Part 1: Exact 32 x 32 reversible permutation unitary U_auto (3 data qubits + 2 syndrome ancilla
//           qubits, zero measurement, zero classical feedback), exact 8 x 8 density-matrix
//           evolution across T = 500 beats in a live bit-flip bath (p in 0.002..0.25), exact
//           von Neumann B_int, cumulative purification E_ext, autonomous boundary margin M(t),
//           Petz recovery lower bound, idealized 2-level concatenation surrogate (feeding p_l1
//           into the 8 x 8 channel assuming ideal level-1 projection / zero inter-level noise),
//           uncooled open-bath control, closed bare-unitary purity conservation control, and
//           honest isotropic X/Y/Z depolarizing diagnostic.
//   Part 2: Exact deterministic 2D (16 x 16) and 3D {4,3,4} horospheric (10 x 10 x 10) Toom NEC
//           droplet shrinking vs symmetric 5-neighbor / 7-neighbor majority traps, exact exhaustive
//           low-weight error enumeration (w = 1, 2, 3 on L = 3..6), and exact 4D Peierls Markov
//           exit-time solver (I - Q) tau = 1 across L in {3, 4, 5, 6, 8, 10, 12} (ordered vs
//           high-temperature disordered phases).
//   Part 3: Exact GF(3) 5-qutrit (3^5 = 243) reversible Stinespring autonomous QEC permutation and
//           27 x 27 density-matrix evolution under symmetric ternary shift noise across p in
//           {0.005..0.75}, verifying F_L = 1 on all 7 single-qutrit errors and exact agreement with
//           p_L^(3)(p) = (5/2) p^2 - (3/2) p^3 (threshold p_th = 2/3).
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
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full [--out <path>] [--threads <n>]"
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
        // Normalize -0.0 to +0.0 without clamping true nonzero sub-1e-16 residuals.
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
    let v = clean_f64(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{v:.12e}")
    }
}

/// Format positive error / residual metrics honestly without sub-1e-16 zero-clamping.
fn fmt_err(x: f64) -> String {
    let v = check_finite(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{v:.12e}")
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
    // For Hermitian rho, Tr(rho^2) = sum_{i,j} |rho_{i,j}|^2.
    let mut s = 0.0;
    for i in 0..n {
        for j in 0..n {
            let p = rho[i * n + j].mul(rho[j * n + i]);
            s += p.re;
        }
    }
    clean_f64(s)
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

/// Exact complex Hermitian Jacobi eigensolver returning real eigenvalues.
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
    // Qubit 0 = bit 2 (4), qubit 1 = bit 1 (2), qubit 2 = bit 0 (1).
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

fn compute_3qubit_b_int_bits(rho: &[C64]) -> (f64, f64) {
    let s_all = vn_entropy_bits(8, rho);
    // All 3 bipartitions of 3 qubits: {0}|{1,2}, {1}|{0,2}, {2}|{0,1}.
    let cuts: [(usize, usize); 3] = [(0b001, 0b110), (0b010, 0b101), (0b100, 0b011)];
    let mut b_int = f64::INFINITY;
    for &(m_a, m_b) in &cuts {
        let (da, ra) = partial_trace_3qubits(rho, m_a);
        let (db, rb) = partial_trace_3qubits(rho, m_b);
        let mi = vn_entropy_bits(da, &ra) + vn_entropy_bits(db, &rb) - s_all;
        if mi < b_int {
            b_int = mi;
        }
    }
    (clean_f64(b_int.max(0.0)), clean_f64(s_all))
}

// =================================================================================================
// PART 1: 32 x 32 Measurement-Free Autonomous Stinespring QEC in a Live Bath
// =================================================================================================

/// Exact bijection on Fin 32 matching Lean `alqAutoPerm`:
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

fn build_u_auto_32() -> Vec<C64> {
    let mut u = mat_zero(32);
    for col in 0..32 {
        let row = auto_perm_32(col);
        u[row * 32 + col] = C64::ONE;
    }
    u
}

/// Extract the 4 exact 8 x 8 Kraus operators K_s (s = 0..3) from U_auto with ancilla initialized
/// at |00>: (K_s)_{d_out, d_in} = (U_auto)_{4*d_out + s, 4*d_in + 0}.
fn build_kraus_auto_8() -> [Vec<C64>; 4] {
    let mut ks = [mat_zero(8), mat_zero(8), mat_zero(8), mat_zero(8)];
    for d_in in 0..8 {
        let out_idx = auto_perm_32(d_in << 2);
        let d_out = out_idx >> 2;
        let s = out_idx & 3;
        ks[s][d_out * 8 + d_in] = C64::ONE;
    }
    ks
}

/// Apply 1-beat autonomous QEC channel Phi_auto(rho) = sum_s K_s rho K_s^H and also return the
/// 4 x 4 reduced ancilla density matrix rho_anc after tracing out the 3 data qubits.
fn apply_auto_qec_8(rho: &[C64]) -> (Vec<C64>, Vec<C64>) {
    let mut dst_data = [0usize; 8];
    let mut dst_synd = [0usize; 8];
    for d in 0..8 {
        let o = auto_perm_32(d << 2);
        dst_data[d] = o >> 2;
        dst_synd[d] = o & 3;
    }
    let mut out_sys = mat_zero(8);
    let mut out_anc = mat_zero(4);
    for i in 0..8 {
        let di = dst_data[i];
        let si = dst_synd[i];
        for j in 0..8 {
            let dj = dst_data[j];
            let sj = dst_synd[j];
            let val = rho[i * 8 + j];
            if si == sj {
                out_sys[di * 8 + dj] = out_sys[di * 8 + dj].add(val);
            }
            if di == dj {
                out_anc[si * 4 + sj] = out_anc[si * 4 + sj].add(val);
            }
        }
    }
    (out_sys, out_anc)
}

/// Explicit 32 x 32 Stinespring dilation Tr_anc(U_auto (rho (x) |00><00|) U_auto^H) for cross-check.
fn apply_stinespring_32(u_auto: &[C64], rho_8: &[C64]) -> (Vec<C64>, Vec<C64>) {
    let mut rho_32 = mat_zero(32);
    for i in 0..8 {
        for j in 0..8 {
            rho_32[(i << 2) * 32 + (j << 2)] = rho_8[i * 8 + j];
        }
    }
    let u_dag = mat_dag(32, u_auto);
    let evolved = mat_mul(32, &mat_mul(32, u_auto, &rho_32), &u_dag);
    let mut out_sys = mat_zero(8);
    for i in 0..8 {
        for j in 0..8 {
            let mut acc = C64::ZERO;
            for s in 0..4 {
                acc = acc.add(evolved[((i << 2) | s) * 32 + ((j << 2) | s)]);
            }
            out_sys[i * 8 + j] = acc;
        }
    }
    let mut out_anc = mat_zero(4);
    for s1 in 0..4 {
        for s2 in 0..4 {
            let mut acc = C64::ZERO;
            for d in 0..8 {
                acc = acc.add(evolved[((d << 2) | s1) * 32 + ((d << 2) | s2)]);
            }
            out_anc[s1 * 4 + s2] = acc;
        }
    }
    (out_sys, out_anc)
}

/// Exact 3-qubit independent bit-flip bath channel: on each qubit q in {0, 1, 2},
/// rho -> (1 - p) rho + p X_q rho X_q.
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

/// Exact 3-qubit independent isotropic depolarizing channel (honest scope diagnostic):
/// on each qubit q, rho -> (1 - p) rho + (p/3) (X_q rho X_q + Y_q rho Y_q + Z_q rho Z_q).
fn apply_isotropic_depol_8(rho: &[C64], p: f64) -> Vec<C64> {
    let mut cur = rho.to_vec();
    let w = p / 3.0;
    for q in 0..3 {
        let bit = 1usize << (2 - q);
        let mut next = mat_zero(8);
        for i in 0..8 {
            let bi = if (i & bit) != 0 { -1.0 } else { 1.0 };
            for j in 0..8 {
                let bj = if (j & bit) != 0 { -1.0 } else { 1.0 };
                let same = cur[i * 8 + j];
                let flip = cur[(i ^ bit) * 8 + (j ^ bit)];
                // I term: (1-p)*same; Z term: w*(bi*bj)*same; X term: w*flip; Y term: w*(bi*bj)*flip
                // Wait: Y|0> = i|1>, Y|1> = -i|0>, so (Y rho Y^H)_{i,j} = (-i)^{sgn_i} (i)^{sgn_j} rho_{i^b,j^b} = (bi*bj) rho_{i^b,j^b}.
                let coeff_same = (1.0 - p) + w * (bi * bj);
                let coeff_flip = w + w * (bi * bj);
                next[i * 8 + j] = same.scale(coeff_same).add(flip.scale(coeff_flip));
            }
        }
        cur = next;
    }
    cur
}

/// Logical state |psi_L> = (|000> + i |111>) / sqrt(2).
fn logical_psi_plus_i() -> Vec<C64> {
    let inv_sqrt2 = 0.5_f64.sqrt();
    let mut psi = vec![C64::ZERO; 8];
    psi[0] = C64::new(inv_sqrt2, 0.0);
    psi[7] = C64::new(0.0, inv_sqrt2);
    psi
}

fn apply_x_qubit_vec(psi: &[C64], q: usize) -> Vec<C64> {
    let bit = 1usize << (2 - q);
    let mut out = vec![C64::ZERO; 8];
    for i in 0..8 {
        out[i ^ bit] = psi[i];
    }
    out
}

/// Exact 8 x 8 closed unitary (3-qubit Grover diffusion * Z_0 Z_1 phase) with zero ancilla reset.
fn build_closed_bare_unitary_8() -> Vec<C64> {
    let mut u = mat_zero(8);
    // H-like Grover diffusion (2/8 J - I) times diagonal phase diag(1, i, -1, -i, 1, -1, i, -i).
    let phases = [
        C64::new(1.0, 0.0),
        C64::new(0.0, 1.0),
        C64::new(-1.0, 0.0),
        C64::new(0.0, -1.0),
        C64::new(1.0, 0.0),
        C64::new(-1.0, 0.0),
        C64::new(0.0, 1.0),
        C64::new(0.0, -1.0),
    ];
    for i in 0..8 {
        for j in 0..8 {
            let g = if i == j { -0.75 } else { 0.25 };
            u[i * 8 + j] = phases[j].scale(g);
        }
    }
    u
}

struct SingleErrorRec {
    label: &'static str,
    syndrome: usize,
    logical_fidelity: f64,
    ancilla_purity: f64,
    recovered_exact: bool,
}

struct BathSweepRow {
    p: f64,
    p_logical_1beat: f64,
    p_logical_concat2: f64,
    auto_t50_fidelity: f64,
    auto_t50_b_int_bits: f64,
    auto_t50_e_ext_cum_bits: f64,
    auto_t50_margin_bits: f64,
    auto_t50_petz_bound: f64,
    auto_t50_s_anc_export_bits: f64,
    auto_final_fidelity: f64,
    auto_final_b_int_bits: f64,
    auto_final_e_ext_cum_bits: f64,
    auto_final_margin_bits: f64,
    auto_final_petz_bound: f64,
    auto_final_s_anc_export_bits: f64,
    auto_final_purity: f64,
    uncooled_final_fidelity: f64,
    uncooled_final_b_int_bits: f64,
    uncooled_final_e_ext_cum_bits: f64,
    uncooled_final_margin_bits: f64,
    uncooled_final_petz_bound: f64,
    uncooled_final_purity: f64,
    concat2_final_fidelity: f64,
    concat2_final_b_int_bits: f64,
    concat2_final_e_ext_cum_bits: f64,
    concat2_final_margin_bits: f64,
    concat2_final_petz_bound: f64,
}

struct ClosedControlResult {
    p_init: f64,
    u_closed_unitarity_err: f64,
    initial_purity: f64,
    final_purity: f64,
    max_purity_drift: f64,
    initial_fidelity: f64,
    max_fidelity_over_t: f64,
    final_fidelity: f64,
    cooling_achieved: bool,
}

struct IsoDepolDiagnostic {
    p: f64,
    t_beats: usize,
    z_population_fidelity: f64,
    phase_coherence_fidelity: f64,
    uncooled_phase_fidelity: f64,
}

struct Part1Result {
    u_auto_unitarity_left_err: f64,
    u_auto_unitarity_right_err: f64,
    kraus_completeness_err: f64,
    stinespring_vs_kraus_max_err: f64,
    concat2_model_note: &'static str,
    single_error_recovery: Vec<SingleErrorRec>,
    t_beats_full: usize,
    t_beats_crosscheck: usize,
    live_bath_sweep: Vec<BathSweepRow>,
    closed_bare_unitary_control: ClosedControlResult,
    isotropic_depolarizing_diagnostic: IsoDepolDiagnostic,
}

fn run_part1(mode: RunMode) -> Part1Result {
    let u_auto = build_u_auto_32();
    let u_dag = mat_dag(32, &u_auto);
    let eye32 = mat_eye(32);
    let u_left_err = mat_frob_diff(32, &mat_mul(32, &u_dag, &u_auto), &eye32);
    let u_right_err = mat_frob_diff(32, &mat_mul(32, &u_auto, &u_dag), &eye32);

    let ks = build_kraus_auto_8();
    let mut k_sum = mat_zero(8);
    for k in &ks {
        let kd = mat_dag(8, k);
        let prod = mat_mul(8, &kd, k);
        for idx in 0..64 {
            k_sum[idx] = k_sum[idx].add(prod[idx]);
        }
    }
    let kraus_completeness_err = mat_frob_diff(8, &k_sum, &mat_eye(8));

    let psi_l = logical_psi_plus_i();
    let rho_l = outer_product(&psi_l);

    let mut stinespring_vs_kraus_max_err = 0.0_f64;
    let err_cases: [(&'static str, Option<usize>, usize); 4] = [
        ("I", None, 0),
        ("X_0", Some(0), 2),
        ("X_1", Some(1), 3),
        ("X_2", Some(2), 1),
    ];
    let mut single_error_recovery = Vec::with_capacity(4);
    for &(label, q_opt, expected_synd) in &err_cases {
        let psi_err = match q_opt {
            None => psi_l.clone(),
            Some(q) => apply_x_qubit_vec(&psi_l, q),
        };
        let rho_err = outer_product(&psi_err);
        let (sys_stine, anc_stine) = apply_stinespring_32(&u_auto, &rho_err);
        let (sys_kraus, anc_kraus) = apply_auto_qec_8(&rho_err);
        let diff_sys = mat_frob_diff(8, &sys_stine, &sys_kraus);
        let diff_anc = mat_frob_diff(4, &anc_stine, &anc_kraus);
        stinespring_vs_kraus_max_err = stinespring_vs_kraus_max_err.max(diff_sys).max(diff_anc);
        let f_l = fidelity_with_pure(8, &psi_l, &sys_stine);
        let anc_pur = mat_purity_re(4, &anc_stine);
        assert!(
            (anc_stine[expected_synd * 4 + expected_synd].re - 1.0).abs() < 1e-14,
            "unexpected syndrome for {label}"
        );
        single_error_recovery.push(SingleErrorRec {
            label,
            syndrome: expected_synd,
            logical_fidelity: f_l,
            ancilla_purity: anc_pur,
            recovered_exact: (f_l - 1.0).abs() < 1e-13 && (anc_pur - 1.0).abs() < 1e-13,
        });
    }

    let t_beats_full = match mode {
        RunMode::Full => 500,
        RunMode::Smoke => 50,
    };
    let t_beats_crosscheck = 50;
    let p_grid = [0.002, 0.005, 0.01, 0.02, 0.05, 0.10, 0.15, 0.25];
    let mut live_bath_sweep = Vec::with_capacity(p_grid.len());

    for &p in &p_grid {
        let p_l1 = 3.0 * p * p - 2.0 * p * p * p;
        let p_l2 = 3.0 * p_l1 * p_l1 - 2.0 * p_l1 * p_l1 * p_l1;

        let mut rho_auto = rho_l.clone();
        let mut rho_unc = rho_l.clone();

        let mut auto_t50_fid = 0.0;
        let mut auto_t50_bint = 0.0;
        let mut auto_t50_eext = 0.0;
        let mut auto_t50_margin = 0.0;
        let mut auto_t50_petz = 0.0;
        let mut auto_t50_sanc = 0.0;

        let mut last_s_anc = 0.0;

        for t in 1..=t_beats_full {
            let noisy_auto = apply_bitflip_bath_8(&rho_auto, p);
            let (rec_sys, rec_anc) = apply_auto_qec_8(&noisy_auto);
            rho_auto = rec_sys;
            if t == t_beats_crosscheck || t == t_beats_full {
                last_s_anc = vn_entropy_bits(4, &rec_anc);
            }
            rho_unc = apply_bitflip_bath_8(&rho_unc, p);

            if t == t_beats_crosscheck {
                let (b_int, s_sys) = compute_3qubit_b_int_bits(&rho_auto);
                let e_ext_cum = clean_f64(2.0 * s_sys);
                let margin = clean_f64(b_int - e_ext_cum);
                let petz = clean_f64((-0.5 * e_ext_cum * LN_2).exp());
                auto_t50_fid = fidelity_with_pure(8, &psi_l, &rho_auto);
                auto_t50_bint = b_int;
                auto_t50_eext = e_ext_cum;
                auto_t50_margin = margin;
                auto_t50_petz = petz;
                auto_t50_sanc = last_s_anc;
            }
        }

        let (a_bint, a_ssys) = compute_3qubit_b_int_bits(&rho_auto);
        let a_eext = clean_f64(2.0 * a_ssys);
        let a_margin = clean_f64(a_bint - a_eext);
        let a_petz = clean_f64((-0.5 * a_eext * LN_2).exp());
        let a_fid = fidelity_with_pure(8, &psi_l, &rho_auto);
        let a_pur = mat_purity_re(8, &rho_auto);

        let (u_bint, u_ssys) = compute_3qubit_b_int_bits(&rho_unc);
        let u_eext = clean_f64(2.0 * u_ssys);
        let u_margin = clean_f64(u_bint - u_eext);
        let u_petz = clean_f64((-0.5 * u_eext * LN_2).exp());
        let u_fid = fidelity_with_pure(8, &psi_l, &rho_unc);
        let u_pur = mat_purity_re(8, &rho_unc);

        // Idealized two-level concatenation surrogate (not a 9-qubit 512-dim full-circuit sim):
        // feeds the level-1 logical bit-flip rate p_l1 = 3*p^2 - 2*p^3 directly into the 8x8
        // 3-qubit autonomous channel, assuming ideal level-1 code-space projection and zero
        // inter-level circuit noise.
        let mut rho_c2 = rho_l.clone();
        for _t in 1..=t_beats_full {
            let noisy_c2 = apply_bitflip_bath_8(&rho_c2, p_l1);
            let (rec_c2, _anc_c2) = apply_auto_qec_8(&noisy_c2);
            rho_c2 = rec_c2;
        }
        let (c2_bint, c2_ssys) = compute_3qubit_b_int_bits(&rho_c2);
        let c2_eext = clean_f64(2.0 * c2_ssys);
        let c2_margin = clean_f64(c2_bint - c2_eext);
        let c2_petz = clean_f64((-0.5 * c2_eext * LN_2).exp());
        let c2_fid = fidelity_with_pure(8, &psi_l, &rho_c2);

        live_bath_sweep.push(BathSweepRow {
            p,
            p_logical_1beat: clean_f64(p_l1),
            p_logical_concat2: clean_f64(p_l2),
            auto_t50_fidelity: auto_t50_fid,
            auto_t50_b_int_bits: auto_t50_bint,
            auto_t50_e_ext_cum_bits: auto_t50_eext,
            auto_t50_margin_bits: auto_t50_margin,
            auto_t50_petz_bound: auto_t50_petz,
            auto_t50_s_anc_export_bits: auto_t50_sanc,
            auto_final_fidelity: a_fid,
            auto_final_b_int_bits: a_bint,
            auto_final_e_ext_cum_bits: a_eext,
            auto_final_margin_bits: a_margin,
            auto_final_petz_bound: a_petz,
            auto_final_s_anc_export_bits: last_s_anc,
            auto_final_purity: a_pur,
            uncooled_final_fidelity: u_fid,
            uncooled_final_b_int_bits: u_bint,
            uncooled_final_e_ext_cum_bits: u_eext,
            uncooled_final_margin_bits: u_margin,
            uncooled_final_petz_bound: u_petz,
            uncooled_final_purity: u_pur,
            concat2_final_fidelity: c2_fid,
            concat2_final_b_int_bits: c2_bint,
            concat2_final_e_ext_cum_bits: c2_eext,
            concat2_final_margin_bits: c2_margin,
            concat2_final_petz_bound: c2_petz,
        });
    }

    // Closed bare-unitary control: zero ancilla reset, global purity strictly conserved!
    let p_init_closed = 0.05;
    let u_closed = build_closed_bare_unitary_8();
    let u_closed_dag = mat_dag(8, &u_closed);
    let u_closed_unitarity_err = mat_frob_diff(8, &mat_mul(8, &u_closed_dag, &u_closed), &mat_eye(8));
    let mut rho_closed = apply_bitflip_bath_8(&rho_l, p_init_closed);
    let initial_purity = mat_purity_re(8, &rho_closed);
    let initial_fidelity = fidelity_with_pure(8, &psi_l, &rho_closed);
    let mut max_purity_drift = 0.0_f64;
    let mut max_fidelity_over_t = initial_fidelity;
    for _t in 1..=t_beats_full {
        rho_closed = mat_mul(8, &mat_mul(8, &u_closed, &rho_closed), &u_closed_dag);
        let pur = mat_purity_re(8, &rho_closed);
        max_purity_drift = max_purity_drift.max((pur - initial_purity).abs());
        let fid = fidelity_with_pure(8, &psi_l, &rho_closed);
        if fid > max_fidelity_over_t {
            max_fidelity_over_t = fid;
        }
    }
    let final_purity = mat_purity_re(8, &rho_closed);
    let final_fidelity = fidelity_with_pure(8, &psi_l, &rho_closed);
    let closed_control = ClosedControlResult {
        p_init: p_init_closed,
        u_closed_unitarity_err: check_finite(u_closed_unitarity_err),
        initial_purity,
        final_purity,
        max_purity_drift: check_finite(max_purity_drift),
        initial_fidelity,
        max_fidelity_over_t: clean_f64(max_fidelity_over_t),
        final_fidelity,
        cooling_achieved: final_purity > initial_purity + 1e-9,
    };

    // Honest isotropic X/Y/Z depolarizing diagnostic on 3-qubit bit-flip code (t = 50, p = 0.01):
    // Z-basis populations (|000><000|) stay protected to O(p^2), while phase coherence in
    // (|000> + i|111>)/sqrt(2) decays at O(p) because single Z errors commute with Z_0 Z_1, Z_1 Z_2.
    let p_iso = 0.01;
    let t_iso = 50;
    let mut psi_000 = vec![C64::ZERO; 8];
    psi_000[0] = C64::ONE;
    let mut rho_zpop = outer_product(&psi_000);
    let mut rho_phase = rho_l.clone();
    let mut rho_phase_unc = rho_l.clone();
    for _ in 0..t_iso {
        let n1 = apply_isotropic_depol_8(&rho_zpop, p_iso);
        rho_zpop = apply_auto_qec_8(&n1).0;
        let n2 = apply_isotropic_depol_8(&rho_phase, p_iso);
        rho_phase = apply_auto_qec_8(&n2).0;
        rho_phase_unc = apply_isotropic_depol_8(&rho_phase_unc, p_iso);
    }
    let iso_diag = IsoDepolDiagnostic {
        p: p_iso,
        t_beats: t_iso,
        z_population_fidelity: fidelity_with_pure(8, &psi_000, &rho_zpop),
        phase_coherence_fidelity: fidelity_with_pure(8, &psi_l, &rho_phase),
        uncooled_phase_fidelity: fidelity_with_pure(8, &psi_l, &rho_phase_unc),
    };

    Part1Result {
        u_auto_unitarity_left_err: check_finite(u_left_err),
        u_auto_unitarity_right_err: check_finite(u_right_err),
        kraus_completeness_err: check_finite(kraus_completeness_err),
        stinespring_vs_kraus_max_err: check_finite(stinespring_vs_kraus_max_err),
        concat2_model_note: "Idealized two-level concatenation surrogate: feeds level-1 logical bit-flip rate p_l1 = 3*p^2 - 2*p^3 into the 8x8 3-qubit autonomous channel assuming ideal level-1 code-space projection with zero inter-level circuit noise (not a 9-qubit 512-dim full-circuit simulation).",
        single_error_recovery,
        t_beats_full,
        t_beats_crosscheck,
        live_bath_sweep,
        closed_bare_unitary_control: closed_control,
        isotropic_depolarizing_diagnostic: iso_diag,
    }
}

// =================================================================================================
// PART 2: 2D / 3D {4,3,4} Toom NEC Droplet Shrinking, Low-Weight Enumeration & 4D Peierls Markov
// =================================================================================================

fn toom_2d_step(grid: &[u8], l: usize) -> Vec<u8> {
    let mut next = vec![0u8; l * l];
    for y in 0..l {
        let yp = (y + 1) % l;
        for x in 0..l {
            let xp = (x + 1) % l;
            let sum = grid[y * l + x] + grid[y * l + xp] + grid[yp * l + x];
            next[y * l + x] = if sum >= 2 { 1 } else { 0 };
        }
    }
    next
}

fn sym_maj_2d_step(grid: &[u8], l: usize) -> Vec<u8> {
    let mut next = vec![0u8; l * l];
    for y in 0..l {
        let yp = (y + 1) % l;
        let ym = (y + l - 1) % l;
        for x in 0..l {
            let xp = (x + 1) % l;
            let xm = (x + l - 1) % l;
            let sum = grid[y * l + x]
                + grid[y * l + xp]
                + grid[y * l + xm]
                + grid[yp * l + x]
                + grid[ym * l + x];
            next[y * l + x] = if sum >= 3 { 1 } else { 0 };
        }
    }
    next
}

fn toom_3d_step(grid: &[u8], l: usize) -> Vec<u8> {
    let l2 = l * l;
    let mut next = vec![0u8; l * l2];
    for z in 0..l {
        let zp = (z + 1) % l;
        for y in 0..l {
            let yp = (y + 1) % l;
            for x in 0..l {
                let xp = (x + 1) % l;
                let sum = grid[z * l2 + y * l + xp]
                    + grid[z * l2 + yp * l + x]
                    + grid[zp * l2 + y * l + x];
                next[z * l2 + y * l + x] = if sum >= 2 { 1 } else { 0 };
            }
        }
    }
    next
}

fn sym_maj_3d_step(grid: &[u8], l: usize) -> Vec<u8> {
    let l2 = l * l;
    let mut next = vec![0u8; l * l2];
    for z in 0..l {
        let zp = (z + 1) % l;
        let zm = (z + l - 1) % l;
        for y in 0..l {
            let yp = (y + 1) % l;
            let ym = (y + l - 1) % l;
            for x in 0..l {
                let xp = (x + 1) % l;
                let xm = (x + l - 1) % l;
                let sum = grid[z * l2 + y * l + x]
                    + grid[z * l2 + y * l + xp]
                    + grid[z * l2 + y * l + xm]
                    + grid[z * l2 + yp * l + x]
                    + grid[z * l2 + ym * l + x]
                    + grid[zp * l2 + y * l + x]
                    + grid[zm * l2 + y * l + x];
                next[z * l2 + y * l + x] = if sum >= 4 { 1 } else { 0 };
            }
        }
    }
    next
}

fn count_ones(grid: &[u8]) -> usize {
    grid.iter().map(|&v| v as usize).sum()
}

struct Droplet2DRow {
    width: usize,
    height: usize,
    initial_defects: usize,
    toom_clear_beats: usize,
    bound_w_plus_h: usize,
    toom_final_defects: usize,
    sym_maj_defects_after_50: usize,
    sym_maj_trapped: bool,
}

struct Droplet3DRow {
    side: usize,
    initial_defects: usize,
    toom_clear_beats: usize,
    bound_3d: usize,
    toom_final_defects: usize,
    sym_maj_defects_after_50: usize,
    sym_maj_trapped: bool,
}

struct LowWeightEnumRow {
    l: usize,
    weight: usize,
    patterns_total: usize,
    patterns_cleared: usize,
    patterns_surviving: usize,
    max_clear_beats: usize,
}

struct PeierlsMarkovRow {
    l: usize,
    tau_exit: f64,
    linear_residual: f64,
    relative_residual: f64,
}

struct PeierlsPhaseSummary {
    beta_j: f64,
    s_mem: f64,
    theoretical_c: f64,
    rows: Vec<PeierlsMarkovRow>,
    tau_ratio_12_over_4: f64,
    fitted_slope_log_tau: f64,
}

struct Part2Result {
    grid_2d_side: usize,
    grid_3d_side: usize,
    toom_2d_droplets: Vec<Droplet2DRow>,
    toom_3d_horosphere_droplets: Vec<Droplet3DRow>,
    toom_low_weight_enumeration: Vec<LowWeightEnumRow>,
    peierls_4d_markov_ordered: PeierlsPhaseSummary,
    peierls_4d_markov_disordered: PeierlsPhaseSummary,
}

fn toom_2d_clear_time_u64(init_mask: u64, l: usize, max_steps: usize) -> Option<usize> {
    let mut state = init_mask;
    if state == 0 {
        return Some(0);
    }
    for step in 1..=max_steps {
        let mut next = 0u64;
        for y in 0..l {
            let yp = (y + 1) % l;
            for x in 0..l {
                let xp = (x + 1) % l;
                let c0 = (state >> (y * l + x)) & 1;
                let c1 = (state >> (y * l + xp)) & 1;
                let c2 = (state >> (yp * l + x)) & 1;
                if c0 + c1 + c2 >= 2 {
                    next |= 1u64 << (y * l + x);
                }
            }
        }
        state = next;
        if state == 0 {
            return Some(step);
        }
    }
    None
}

/// Exact Gaussian elimination with partial pivoting solving A x = b.
fn solve_linear_system(n: usize, a_in: &[f64], b_in: &[f64]) -> (Vec<f64>, f64) {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for col in 0..n {
        let mut piv_row = col;
        let mut piv_abs = a[col * n + col].abs();
        for r in (col + 1)..n {
            let v = a[r * n + col].abs();
            if v > piv_abs {
                piv_abs = v;
                piv_row = r;
            }
        }
        assert!(piv_abs > 1e-15, "singular linear system at col {col}");
        if piv_row != col {
            for k in col..n {
                a.swap(col * n + k, piv_row * n + k);
            }
            b.swap(col, piv_row);
        }
        let diag = a[col * n + col];
        for r in (col + 1)..n {
            let fac = a[r * n + col] / diag;
            if fac == 0.0 {
                continue;
            }
            a[r * n + col] = 0.0;
            for k in (col + 1)..n {
                a[r * n + k] -= fac * a[col * n + k];
            }
            b[r] -= fac * b[col];
        }
    }
    let mut x = vec![0.0_f64; n];
    for i in (0..n).rev() {
        let mut sum = b[i];
        for j in (i + 1)..n {
            sum -= a[i * n + j] * x[j];
        }
        x[i] = sum / a[i * n + i];
    }
    let mut max_res = 0.0_f64;
    for i in 0..n {
        let mut lhs = 0.0;
        for j in 0..n {
            lhs += a_in[i * n + j] * x[j];
        }
        max_res = max_res.max((lhs - b_in[i]).abs());
    }
    (x, check_finite(max_res))
}

/// Exact 4D Peierls birth-death Markov chain on droplet radius k in {0, ..., L} with absorbing
/// logical flip boundary at k = L:
///   r = exp(-(2 * beta_j - s_mem)), p_up = r / (1 + r), p_down = 1 / (1 + r).
/// Solves (I - Q) tau = 1 exactly for tau[0] (mean exit time from k = 0 to k = L).
fn solve_peierls_markov_exit_time(l: usize, beta_j: f64, s_mem: f64) -> (f64, f64) {
    let c = 2.0 * beta_j - s_mem;
    let r = (-c).exp();
    let p_up = r / (1.0 + r);
    let p_down = 1.0 / (1.0 + r);

    let mut mat = vec![0.0_f64; l * l];
    let rhs = vec![1.0_f64; l];
    for k in 0..l {
        if k == 0 {
            // Stay at 0 with prob p_down, move to 1 with prob p_up -> (I - Q)_{0,0} = p_up, (I - Q)_{0,1} = -p_up.
            mat[0] = p_up;
            if l > 1 {
                mat[1] = -p_up;
            }
        } else {
            mat[k * l + k] = 1.0;
            mat[k * l + (k - 1)] = -p_down;
            if k + 1 < l {
                mat[k * l + (k + 1)] = -p_up;
            }
        }
    }
    let (tau, res) = solve_linear_system(l, &mat, &rhs);
    (clean_f64(tau[0]), res)
}

fn run_peierls_phase(beta_j: f64, s_mem: f64) -> PeierlsPhaseSummary {
    let ls = [3usize, 4, 5, 6, 8, 10, 12];
    let mut rows = Vec::with_capacity(ls.len());
    for &l in &ls {
        let (tau_exit, linear_residual) = solve_peierls_markov_exit_time(l, beta_j, s_mem);
        let relative_residual = check_finite(linear_residual / tau_exit.max(1.0));
        rows.push(PeierlsMarkovRow {
            l,
            tau_exit,
            linear_residual,
            relative_residual,
        });
    }
    let tau4 = rows.iter().find(|r| r.l == 4).unwrap().tau_exit;
    let tau12 = rows.iter().find(|r| r.l == 12).unwrap().tau_exit;
    let ratio = clean_f64(tau12 / tau4);
    // Asymptotic log-slope between L = 8 and L = 12.
    let tau8 = rows.iter().find(|r| r.l == 8).unwrap().tau_exit;
    let slope = clean_f64((tau12.ln() - tau8.ln()) / 4.0);
    PeierlsPhaseSummary {
        beta_j,
        s_mem,
        theoretical_c: clean_f64(2.0 * beta_j - s_mem),
        rows,
        tau_ratio_12_over_4: ratio,
        fitted_slope_log_tau: slope,
    }
}

fn run_part2(mode: RunMode) -> Part2Result {
    let g2 = 16usize;
    let mut toom_2d_droplets = Vec::new();
    for &(w, h) in &[(2usize, 2usize), (3, 3), (4, 4), (5, 5)] {
        let mut init = vec![0u8; g2 * g2];
        for y in 2..(2 + h) {
            for x in 2..(2 + w) {
                init[y * g2 + x] = 1;
            }
        }
        let mut cur_toom = init.clone();
        let mut clear_beats = 0usize;
        for step in 1..=50 {
            cur_toom = toom_2d_step(&cur_toom, g2);
            if count_ones(&cur_toom) == 0 {
                clear_beats = step;
                break;
            }
        }
        let mut cur_sym = init.clone();
        for _ in 0..50 {
            cur_sym = sym_maj_2d_step(&cur_sym, g2);
        }
        let sym_after = count_ones(&cur_sym);
        toom_2d_droplets.push(Droplet2DRow {
            width: w,
            height: h,
            initial_defects: w * h,
            toom_clear_beats: clear_beats,
            bound_w_plus_h: w + h,
            toom_final_defects: count_ones(&cur_toom),
            sym_maj_defects_after_50: sym_after,
            sym_maj_trapped: sym_after == w * h,
        });
    }

    let g3 = 10usize;
    let mut toom_3d_horosphere_droplets = Vec::new();
    let sides_3d: &[usize] = match mode {
        RunMode::Full => &[2, 3, 4],
        RunMode::Smoke => &[2, 3],
    };
    for &side in sides_3d {
        let mut init = vec![0u8; g3 * g3 * g3];
        for z in 2..(2 + side) {
            for y in 2..(2 + side) {
                for x in 2..(2 + side) {
                    init[z * g3 * g3 + y * g3 + x] = 1;
                }
            }
        }
        let mut cur_toom = init.clone();
        let mut clear_beats = 0usize;
        for step in 1..=50 {
            cur_toom = toom_3d_step(&cur_toom, g3);
            if count_ones(&cur_toom) == 0 {
                clear_beats = step;
                break;
            }
        }
        let mut cur_sym = init.clone();
        for _ in 0..50 {
            cur_sym = sym_maj_3d_step(&cur_sym, g3);
        }
        let sym_after = count_ones(&cur_sym);
        let vol = side * side * side;
        toom_3d_horosphere_droplets.push(Droplet3DRow {
            side,
            initial_defects: vol,
            toom_clear_beats: clear_beats,
            bound_3d: 3 * side - 2,
            toom_final_defects: count_ones(&cur_toom),
            sym_maj_defects_after_50: sym_after,
            sym_maj_trapped: sym_after == vol,
        });
    }

    // Exact deterministic low-weight error enumeration on L x L periodic torus (zero PRNG!).
    let enum_ls: &[usize] = match mode {
        RunMode::Full => &[3, 4, 5, 6],
        RunMode::Smoke => &[3, 4, 5],
    };
    let mut toom_low_weight_enumeration = Vec::new();
    for &l in enum_ls {
        let n = l * l;
        let max_steps = 2 * l + 4;

        // Weight 1
        let mut w1_cleared = 0usize;
        let mut w1_max = 0usize;
        for a in 0..n {
            if let Some(t) = toom_2d_clear_time_u64(1u64 << a, l, max_steps) {
                w1_cleared += 1;
                if t > w1_max {
                    w1_max = t;
                }
            }
        }
        toom_low_weight_enumeration.push(LowWeightEnumRow {
            l,
            weight: 1,
            patterns_total: n,
            patterns_cleared: w1_cleared,
            patterns_surviving: n - w1_cleared,
            max_clear_beats: w1_max,
        });

        // Weight 2
        let mut w2_total = 0usize;
        let mut w2_cleared = 0usize;
        let mut w2_max = 0usize;
        for a in 0..n {
            for b in (a + 1)..n {
                w2_total += 1;
                let mask = (1u64 << a) | (1u64 << b);
                if let Some(t) = toom_2d_clear_time_u64(mask, l, max_steps) {
                    w2_cleared += 1;
                    if t > w2_max {
                        w2_max = t;
                    }
                }
            }
        }
        toom_low_weight_enumeration.push(LowWeightEnumRow {
            l,
            weight: 2,
            patterns_total: w2_total,
            patterns_cleared: w2_cleared,
            patterns_surviving: w2_total - w2_cleared,
            max_clear_beats: w2_max,
        });

        // Weight 3
        let mut w3_total = 0usize;
        let mut w3_cleared = 0usize;
        let mut w3_max = 0usize;
        for a in 0..n {
            let ma = 1u64 << a;
            for b in (a + 1)..n {
                let mab = ma | (1u64 << b);
                for c in (b + 1)..n {
                    w3_total += 1;
                    if let Some(t) = toom_2d_clear_time_u64(mab | (1u64 << c), l, max_steps) {
                        w3_cleared += 1;
                        if t > w3_max {
                            w3_max = t;
                        }
                    }
                }
            }
        }
        toom_low_weight_enumeration.push(LowWeightEnumRow {
            l,
            weight: 3,
            patterns_total: w3_total,
            patterns_cleared: w3_cleared,
            patterns_surviving: w3_total - w3_cleared,
            max_clear_beats: w3_max,
        });
    }

    let peierls_4d_markov_ordered = run_peierls_phase(1.6, 1.6);
    let peierls_4d_markov_disordered = run_peierls_phase(0.5, 1.6);

    Part2Result {
        grid_2d_side: g2,
        grid_3d_side: g3,
        toom_2d_droplets,
        toom_3d_horosphere_droplets,
        toom_low_weight_enumeration,
        peierls_4d_markov_ordered,
        peierls_4d_markov_disordered,
    }
}

// =================================================================================================
// PART 3: Exact GF(3) Ternary Majority Qutrit Autonomous Channel (27 x 27 Evolution)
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
    let t1p = if (s1p + s2p) % 3 == 0 { (t1 + 3 - s2p) % 3 } else { t1 };
    let t2p = if s1p == 0 { (t2 + s2p) % 3 } else { t2 };
    t0p * 81 + t1p * 27 + t2p * 9 + s1p * 3 + s2p
}

fn ternary_perm_243_inv(idx: usize) -> usize {
    let t0p = idx / 81;
    let t1p = (idx / 27) % 3;
    let t2p = (idx / 9) % 3;
    let s1p = (idx / 3) % 3;
    let s2p = idx % 3;

    let t0 = if s2p == 0 { (t0p + s1p) % 3 } else { t0p };
    let t1 = if (s1p + s2p) % 3 == 0 { (t1p + s2p) % 3 } else { t1p };
    let t2 = if s1p == 0 { (t2p + 3 - s2p) % 3 } else { t2p };
    let s1 = (s1p + 3 - ((t0 + 3 - t1) % 3)) % 3;
    let s2 = (s2p + 3 - ((t1 + 3 - t2) % 3)) % 3;
    t0 * 81 + t1 * 27 + t2 * 9 + s1 * 3 + s2
}

/// Construct all 9 explicit 27 x 27 Kraus matrices K_s (s in 0..9) from `ternary_perm_243`:
/// (K_s)_{d_out, d_in} = delta_{ternary_perm_243(9 * d_in), 9 * d_out + s}.
fn build_kraus_ternary_27() -> Vec<Vec<C64>> {
    let mut ks: Vec<Vec<C64>> = (0..9).map(|_| mat_zero(27)).collect();
    for d_in in 0..27 {
        let out_idx = ternary_perm_243(d_in * 9);
        let d_out = out_idx / 9;
        let s = out_idx % 9;
        ks[s][d_out * 27 + d_in] = C64::ONE;
    }
    ks
}

/// Apply the 9-Kraus 27 x 27 GF(3) autonomous Stinespring channel derived from `ternary_perm_243`
/// with ancilla initialized at |00>.
fn apply_ternary_auto_qec_27(rho: &[C64]) -> Vec<C64> {
    let mut dst_data = [0usize; 27];
    let mut dst_synd = [0usize; 27];
    for d in 0..27 {
        let out_idx = ternary_perm_243(d * 9);
        dst_data[d] = out_idx / 9;
        dst_synd[d] = out_idx % 9;
    }
    let mut out = mat_zero(27);
    for i in 0..27 {
        let di = dst_data[i];
        let si = dst_synd[i];
        for j in 0..27 {
            if si == dst_synd[j] {
                let dj = dst_data[j];
                out[di * 27 + dj] = out[di * 27 + dj].add(rho[i * 27 + j]);
            }
        }
    }
    out
}

/// Symmetric GF(3) single-qutrit shift noise:
/// rho -> (1 - p) rho + (p/2) X_q rho X_q^H + (p/2) X_q^2 rho (X_q^2)^H on each qutrit q in 0..3.
fn apply_ternary_shift_noise_27(rho: &[C64], p: f64) -> Vec<C64> {
    let mut cur = rho.to_vec();
    let w = 0.5 * p;
    for q in 0..3 {
        let mut shift1 = [0usize; 27];
        let mut shift2 = [0usize; 27];
        for idx in 0..27 {
            let mut d = [idx / 9, (idx / 3) % 3, idx % 3];
            d[q] = (d[q] + 1) % 3;
            shift1[idx] = d[0] * 9 + d[1] * 3 + d[2];
            d[q] = (d[q] + 1) % 3;
            shift2[idx] = d[0] * 9 + d[1] * 3 + d[2];
        }
        let mut next = mat_zero(27);
        for i in 0..27 {
            let i1 = shift1[i];
            let i2 = shift2[i];
            for j in 0..27 {
                let j1 = shift1[j];
                let j2 = shift2[j];
                let val = cur[i * 27 + j]
                    .scale(1.0 - p)
                    .add(cur[i1 * 27 + j1].scale(w))
                    .add(cur[i2 * 27 + j2].scale(w));
                next[i * 27 + j] = val;
            }
        }
        cur = next;
    }
    cur
}

fn logical_qutrit_state_27() -> Vec<C64> {
    // Non-eigenstate of X_L = X_0 X_1 X_2 with nontrivial quantum coherence:
    // |psi_L^(3)> = (sqrt(3) |000> + i |111>) / 2  (|<psi_L|X_L|psi_L>|^2 = 3/16 << 1).
    let mut psi = vec![C64::ZERO; 27];
    psi[0] = C64::new(3.0_f64.sqrt() * 0.5, 0.0);
    psi[13] = C64::new(0.0, 0.5);
    psi
}

fn apply_qutrit_shift_vec(psi: &[C64], q: usize, delta: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; 27];
    for idx in 0..27 {
        let mut d = [idx / 9, (idx / 3) % 3, idx % 3];
        d[q] = (d[q] + delta) % 3;
        let dst = d[0] * 9 + d[1] * 3 + d[2];
        out[dst] = psi[idx];
    }
    out
}

struct TernarySingleRec {
    label: &'static str,
    syndrome_s1: usize,
    syndrome_s2: usize,
    logical_fidelity: f64,
}

struct TernarySweepRow {
    p: f64,
    p_logical_exact_27x27: f64,
    p_logical_formula: f64,
    formula_err: f64,
    beats_bare_p: bool,
    beats_binary_p_l: bool,
    auto_t20_fidelity: f64,
    uncooled_t20_fidelity: f64,
}

struct Part3Result {
    stinespring_perm_dim: usize,
    bijection_verified: bool,
    kraus_completeness_err: f64,
    t_beats: usize,
    single_qutrit_recovery: Vec<TernarySingleRec>,
    depolarizing_sweep: Vec<TernarySweepRow>,
}

fn run_part3(mode: RunMode) -> Part3Result {
    let mut bij_ok = true;
    for x in 0..243 {
        if ternary_perm_243_inv(ternary_perm_243(x)) != x
            || ternary_perm_243(ternary_perm_243_inv(x)) != x
        {
            bij_ok = false;
        }
    }

    // Explicitly construct all 9 27x27 Kraus matrices K_s and accumulate the full 27x27 = 729-entry
    // matrix sum_{s=0}^8 (K_s^H K_s)_{i,j} (both diagonal and off-diagonal entries).
    let ks = build_kraus_ternary_27();
    let mut k_sum = mat_zero(27);
    for k in &ks {
        let kd = mat_dag(27, k);
        let prod = mat_mul(27, &kd, k);
        for idx in 0..(27 * 27) {
            k_sum[idx] = k_sum[idx].add(prod[idx]);
        }
    }
    let eye27 = mat_eye(27);
    let mut kraus_completeness_err = 0.0_f64;
    for idx in 0..(27 * 27) {
        let mag = k_sum[idx].sub(eye27[idx]).norm_sq().sqrt();
        if mag > kraus_completeness_err {
            kraus_completeness_err = mag;
        }
    }

    let psi_l = logical_qutrit_state_27();
    let rho_l = outer_product(&psi_l);

    let cases: [(&'static str, Option<(usize, usize)>); 7] = [
        ("I", None),
        ("X0", Some((0, 1))),
        ("X0^2", Some((0, 2))),
        ("X1", Some((1, 1))),
        ("X1^2", Some((1, 2))),
        ("X2", Some((2, 1))),
        ("X2^2", Some((2, 2))),
    ];
    let mut single_qutrit_recovery = Vec::with_capacity(7);
    for &(label, err_opt) in &cases {
        let psi_err = match err_opt {
            None => psi_l.clone(),
            Some((q, delta)) => apply_qutrit_shift_vec(&psi_l, q, delta),
        };
        let rho_err = outer_product(&psi_err);
        let rho_rec = apply_ternary_auto_qec_27(&rho_err);
        let f_l = fidelity_with_pure(27, &psi_l, &rho_rec);
        let probe_in = match err_opt {
            None => 0usize,
            Some((0, d)) => d * 9,
            Some((1, d)) => d * 3,
            Some((2, d)) => d,
            _ => 0,
        };
        let probe_out = ternary_perm_243(probe_in * 9);
        let synd = probe_out % 9;
        single_qutrit_recovery.push(TernarySingleRec {
            label,
            syndrome_s1: synd / 3,
            syndrome_s2: synd % 3,
            logical_fidelity: f_l,
        });
    }

    let t_beats = match mode {
        RunMode::Full => 20,
        RunMode::Smoke => 10,
    };
    let p_vals = [0.005, 0.01, 0.05, 0.10, 0.25, 0.50, 2.0 / 3.0, 0.75];
    let mut psi_000 = vec![C64::ZERO; 27];
    psi_000[0] = C64::ONE;
    let rho_000 = outer_product(&psi_000);

    let mut depolarizing_sweep = Vec::with_capacity(p_vals.len());
    for &p in &p_vals {
        // 1-beat exact logical error rate of codeword |000> under 27x27 shift noise + majority decode
        // Note: on the 2 tie syndromes (1,1) and (2,2), ternary_perm_243 leaves (t0,t1,t2) intact, so
        // decoding reads out t0 (matching Lean `alqTernaryMaj` first-slot tie-break!).
        let noisy1 = apply_ternary_shift_noise_27(&rho_000, p);
        let rec1 = apply_ternary_auto_qec_27(&noisy1);
        // Probability that first-slot decoded tone t0 != 0 after autonomous recovery:
        let mut p_ok = 0.0;
        for d in 0..27 {
            let t0 = d / 9;
            if t0 == 0 {
                p_ok += rec1[d * 27 + d].re;
            }
        }
        let p_l_exact = clean_f64(1.0 - p_ok);
        let p_l_formula = clean_f64(2.5 * p * p - 1.5 * p * p * p);
        let p_l_binary = 3.0 * p * p - 2.0 * p * p * p;
        let formula_err = check_finite((p_l_exact - p_l_formula).abs());

        let mut rho_auto = rho_l.clone();
        let mut rho_unc = rho_l.clone();
        for _ in 0..t_beats {
            let n_auto = apply_ternary_shift_noise_27(&rho_auto, p);
            rho_auto = apply_ternary_auto_qec_27(&n_auto);
            rho_unc = apply_ternary_shift_noise_27(&rho_unc, p);
        }
        let f_auto = fidelity_with_pure(27, &psi_l, &rho_auto);
        let f_unc = fidelity_with_pure(27, &psi_l, &rho_unc);

        depolarizing_sweep.push(TernarySweepRow {
            p,
            p_logical_exact_27x27: p_l_exact,
            p_logical_formula: p_l_formula,
            formula_err,
            beats_bare_p: p_l_exact < p - 1e-12,
            beats_binary_p_l: p_l_exact < p_l_binary - 1e-12,
            auto_t20_fidelity: f_auto,
            uncooled_t20_fidelity: f_unc,
        });
    }

    Part3Result {
        stinespring_perm_dim: 243,
        bijection_verified: bij_ok,
        kraus_completeness_err: check_finite(kraus_completeness_err),
        t_beats,
        single_qutrit_recovery,
        depolarizing_sweep,
    }
}

// =================================================================================================
// JSON Serialization
// =================================================================================================

fn render_peierls_phase_json(p: &PeierlsPhaseSummary) -> String {
    let mut out = String::new();
    out.push_str("{\n");
    out.push_str(&format!("      \"beta_j\": {},\n", fmt_f64(p.beta_j)));
    out.push_str(&format!("      \"s_mem\": {},\n", fmt_f64(p.s_mem)));
    out.push_str(&format!(
        "      \"theoretical_c\": {},\n",
        fmt_f64(p.theoretical_c)
    ));
    out.push_str(&format!(
        "      \"tau_ratio_12_over_4\": {},\n",
        fmt_exp(p.tau_ratio_12_over_4)
    ));
    out.push_str(&format!(
        "      \"fitted_slope_log_tau\": {},\n",
        fmt_f64(p.fitted_slope_log_tau)
    ));
    out.push_str("      \"rows\": [\n");
    for (i, r) in p.rows.iter().enumerate() {
        let comma = if i + 1 < p.rows.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"l\": {}, \"tau_exit\": {}, \"linear_residual\": {}, \"relative_residual\": {}}}{}\n",
            r.l,
            fmt_exp(r.tau_exit),
            fmt_err(r.linear_residual),
            fmt_err(r.relative_residual),
            comma
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    }");
    out
}

fn render_json(
    cfg: &Config,
    elapsed_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str("  \"schema_version\": \"alq-v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));
    s.push_str("  \"zero_prng\": true,\n");
    s.push_str("  \"epistemic_scope\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/AutonomousLocal4DQEC.lean\",\n");
    s.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/autonomous-local-4d-qec-rust/src/main.rs\",\n");
    s.push_str("    \"tier_c_open_boundary\": \"Unmodified closed bare U lacks local resettable ancilla entropy sinks and strictly conserves global purity Tr(rho^2); autonomous cooling requires open-bath Stinespring ancilla coupling or a 4D membrane Hamiltonian.\"\n");
    s.push_str("  },\n");

    // Part 1
    s.push_str("  \"part1_stinespring_live_bath\": {\n");
    s.push_str("    \"u_auto_dim\": 32,\n");
    s.push_str(&format!(
        "    \"u_auto_unitarity_left_err\": {},\n",
        fmt_err(p1.u_auto_unitarity_left_err)
    ));
    s.push_str(&format!(
        "    \"u_auto_unitarity_right_err\": {},\n",
        fmt_err(p1.u_auto_unitarity_right_err)
    ));
    s.push_str(&format!(
        "    \"kraus_completeness_err\": {},\n",
        fmt_err(p1.kraus_completeness_err)
    ));
    s.push_str(&format!(
        "    \"stinespring_vs_kraus_max_err\": {},\n",
        fmt_err(p1.stinespring_vs_kraus_max_err)
    ));
    s.push_str(&format!(
        "    \"concat2_model_note\": \"{}\",\n",
        p1.concat2_model_note
    ));
    s.push_str(&format!("    \"t_beats_full\": {},\n", p1.t_beats_full));
    s.push_str(&format!(
        "    \"t_beats_crosscheck\": {},\n",
        p1.t_beats_crosscheck
    ));
    s.push_str("    \"single_error_recovery\": [\n");
    for (i, r) in p1.single_error_recovery.iter().enumerate() {
        let comma = if i + 1 < p1.single_error_recovery.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"syndrome\": {}, \"logical_fidelity\": {}, \"ancilla_purity\": {}, \"recovered_exact\": {}}}{}\n",
            r.label,
            r.syndrome,
            fmt_f64(r.logical_fidelity),
            fmt_f64(r.ancilla_purity),
            r.recovered_exact,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"live_bath_sweep\": [\n");
    for (i, r) in p1.live_bath_sweep.iter().enumerate() {
        let comma = if i + 1 < p1.live_bath_sweep.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"p\": {},\n", fmt_f64(r.p)));
        s.push_str(&format!(
            "        \"p_logical_1beat\": {},\n",
            fmt_exp(r.p_logical_1beat)
        ));
        s.push_str(&format!(
            "        \"p_logical_concat2\": {},\n",
            fmt_exp(r.p_logical_concat2)
        ));
        s.push_str(&format!(
            "        \"auto_t50_fidelity\": {},\n",
            fmt_f64(r.auto_t50_fidelity)
        ));
        s.push_str(&format!(
            "        \"auto_t50_b_int_bits\": {},\n",
            fmt_f64(r.auto_t50_b_int_bits)
        ));
        s.push_str(&format!(
            "        \"auto_t50_e_ext_cum_bits\": {},\n",
            fmt_f64(r.auto_t50_e_ext_cum_bits)
        ));
        s.push_str(&format!(
            "        \"auto_t50_margin_bits\": {},\n",
            fmt_f64(r.auto_t50_margin_bits)
        ));
        s.push_str(&format!(
            "        \"auto_t50_petz_bound\": {},\n",
            fmt_f64(r.auto_t50_petz_bound)
        ));
        s.push_str(&format!(
            "        \"auto_t50_s_anc_export_bits\": {},\n",
            fmt_f64(r.auto_t50_s_anc_export_bits)
        ));
        s.push_str(&format!(
            "        \"auto_final_fidelity\": {},\n",
            fmt_f64(r.auto_final_fidelity)
        ));
        s.push_str(&format!(
            "        \"auto_final_b_int_bits\": {},\n",
            fmt_f64(r.auto_final_b_int_bits)
        ));
        s.push_str(&format!(
            "        \"auto_final_e_ext_cum_bits\": {},\n",
            fmt_f64(r.auto_final_e_ext_cum_bits)
        ));
        s.push_str(&format!(
            "        \"auto_final_margin_bits\": {},\n",
            fmt_f64(r.auto_final_margin_bits)
        ));
        s.push_str(&format!(
            "        \"auto_final_petz_bound\": {},\n",
            fmt_f64(r.auto_final_petz_bound)
        ));
        s.push_str(&format!(
            "        \"auto_final_s_anc_export_bits\": {},\n",
            fmt_f64(r.auto_final_s_anc_export_bits)
        ));
        s.push_str(&format!(
            "        \"auto_final_purity\": {},\n",
            fmt_f64(r.auto_final_purity)
        ));
        s.push_str(&format!(
            "        \"uncooled_final_fidelity\": {},\n",
            fmt_f64(r.uncooled_final_fidelity)
        ));
        s.push_str(&format!(
            "        \"uncooled_final_b_int_bits\": {},\n",
            fmt_f64(r.uncooled_final_b_int_bits)
        ));
        s.push_str(&format!(
            "        \"uncooled_final_e_ext_cum_bits\": {},\n",
            fmt_f64(r.uncooled_final_e_ext_cum_bits)
        ));
        s.push_str(&format!(
            "        \"uncooled_final_margin_bits\": {},\n",
            fmt_f64(r.uncooled_final_margin_bits)
        ));
        s.push_str(&format!(
            "        \"uncooled_final_petz_bound\": {},\n",
            fmt_f64(r.uncooled_final_petz_bound)
        ));
        s.push_str(&format!(
            "        \"uncooled_final_purity\": {},\n",
            fmt_f64(r.uncooled_final_purity)
        ));
        s.push_str(&format!(
            "        \"concat2_final_fidelity\": {},\n",
            fmt_f64(r.concat2_final_fidelity)
        ));
        s.push_str(&format!(
            "        \"concat2_final_b_int_bits\": {},\n",
            fmt_f64(r.concat2_final_b_int_bits)
        ));
        s.push_str(&format!(
            "        \"concat2_final_e_ext_cum_bits\": {},\n",
            fmt_f64(r.concat2_final_e_ext_cum_bits)
        ));
        s.push_str(&format!(
            "        \"concat2_final_margin_bits\": {},\n",
            fmt_f64(r.concat2_final_margin_bits)
        ));
        s.push_str(&format!(
            "        \"concat2_final_petz_bound\": {}\n",
            fmt_f64(r.concat2_final_petz_bound)
        ));
        s.push_str(&format!("      }}{comma}\n"));
    }
    s.push_str("    ],\n");
    let cc = &p1.closed_bare_unitary_control;
    s.push_str("    \"closed_bare_unitary_control\": {\n");
    s.push_str(&format!("      \"p_init\": {},\n", fmt_f64(cc.p_init)));
    s.push_str(&format!(
        "      \"u_closed_unitarity_err\": {},\n",
        fmt_err(cc.u_closed_unitarity_err)
    ));
    s.push_str(&format!(
        "      \"initial_purity\": {},\n",
        fmt_f64(cc.initial_purity)
    ));
    s.push_str(&format!(
        "      \"final_purity\": {},\n",
        fmt_f64(cc.final_purity)
    ));
    s.push_str(&format!(
        "      \"max_purity_drift\": {},\n",
        fmt_err(cc.max_purity_drift)
    ));
    s.push_str(&format!(
        "      \"initial_fidelity\": {},\n",
        fmt_f64(cc.initial_fidelity)
    ));
    s.push_str(&format!(
        "      \"max_fidelity_over_t\": {},\n",
        fmt_f64(cc.max_fidelity_over_t)
    ));
    s.push_str(&format!(
        "      \"final_fidelity\": {},\n",
        fmt_f64(cc.final_fidelity)
    ));
    s.push_str(&format!("      \"cooling_achieved\": {}\n", cc.cooling_achieved));
    s.push_str("    },\n");
    let iso = &p1.isotropic_depolarizing_diagnostic;
    s.push_str("    \"isotropic_depolarizing_diagnostic\": {\n");
    s.push_str(&format!("      \"p\": {},\n", fmt_f64(iso.p)));
    s.push_str(&format!("      \"t_beats\": {},\n", iso.t_beats));
    s.push_str(&format!(
        "      \"z_population_fidelity\": {},\n",
        fmt_f64(iso.z_population_fidelity)
    ));
    s.push_str(&format!(
        "      \"phase_coherence_fidelity\": {},\n",
        fmt_f64(iso.phase_coherence_fidelity)
    ));
    s.push_str(&format!(
        "      \"uncooled_phase_fidelity\": {}\n",
        fmt_f64(iso.uncooled_phase_fidelity)
    ));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_toom_and_4d_peierls\": {\n");
    s.push_str(&format!("    \"grid_2d_side\": {},\n", p2.grid_2d_side));
    s.push_str(&format!("    \"grid_3d_side\": {},\n", p2.grid_3d_side));
    s.push_str("    \"toom_2d_droplets\": [\n");
    for (i, r) in p2.toom_2d_droplets.iter().enumerate() {
        let comma = if i + 1 < p2.toom_2d_droplets.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"width\": {}, \"height\": {}, \"initial_defects\": {}, \"toom_clear_beats\": {}, \"bound_w_plus_h\": {}, \"toom_final_defects\": {}, \"sym_maj_defects_after_50\": {}, \"sym_maj_trapped\": {}}}{}\n",
            r.width,
            r.height,
            r.initial_defects,
            r.toom_clear_beats,
            r.bound_w_plus_h,
            r.toom_final_defects,
            r.sym_maj_defects_after_50,
            r.sym_maj_trapped,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"toom_3d_horosphere_droplets\": [\n");
    for (i, r) in p2.toom_3d_horosphere_droplets.iter().enumerate() {
        let comma = if i + 1 < p2.toom_3d_horosphere_droplets.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"side\": {}, \"initial_defects\": {}, \"toom_clear_beats\": {}, \"bound_3d\": {}, \"toom_final_defects\": {}, \"sym_maj_defects_after_50\": {}, \"sym_maj_trapped\": {}}}{}\n",
            r.side,
            r.initial_defects,
            r.toom_clear_beats,
            r.bound_3d,
            r.toom_final_defects,
            r.sym_maj_defects_after_50,
            r.sym_maj_trapped,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"toom_low_weight_enumeration\": [\n");
    for (i, r) in p2.toom_low_weight_enumeration.iter().enumerate() {
        let comma = if i + 1 < p2.toom_low_weight_enumeration.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"l\": {}, \"weight\": {}, \"patterns_total\": {}, \"patterns_cleared\": {}, \"patterns_surviving\": {}, \"max_clear_beats\": {}}}{}\n",
            r.l,
            r.weight,
            r.patterns_total,
            r.patterns_cleared,
            r.patterns_surviving,
            r.max_clear_beats,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"peierls_4d_markov_ordered\": {},\n",
        render_peierls_phase_json(&p2.peierls_4d_markov_ordered)
    ));
    s.push_str(&format!(
        "    \"peierls_4d_markov_disordered\": {}\n",
        render_peierls_phase_json(&p2.peierls_4d_markov_disordered)
    ));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_gf3_ternary_qutrit\": {\n");
    s.push_str(&format!(
        "    \"stinespring_perm_dim\": {},\n",
        p3.stinespring_perm_dim
    ));
    s.push_str(&format!(
        "    \"bijection_verified\": {},\n",
        p3.bijection_verified
    ));
    s.push_str(&format!(
        "    \"kraus_completeness_err\": {},\n",
        fmt_err(p3.kraus_completeness_err)
    ));
    s.push_str(&format!("    \"t_beats\": {},\n", p3.t_beats));
    s.push_str("    \"single_qutrit_recovery\": [\n");
    for (i, r) in p3.single_qutrit_recovery.iter().enumerate() {
        let comma = if i + 1 < p3.single_qutrit_recovery.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"syndrome_s1\": {}, \"syndrome_s2\": {}, \"logical_fidelity\": {}}}{}\n",
            r.label,
            r.syndrome_s1,
            r.syndrome_s2,
            fmt_f64(r.logical_fidelity),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"depolarizing_sweep\": [\n");
    for (i, r) in p3.depolarizing_sweep.iter().enumerate() {
        let comma = if i + 1 < p3.depolarizing_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"p\": {}, \"p_logical_exact_27x27\": {}, \"p_logical_formula\": {}, \"formula_err\": {}, \"beats_bare_p\": {}, \"beats_binary_p_l\": {}, \"auto_t20_fidelity\": {}, \"uncooled_t20_fidelity\": {}}}{}\n",
            fmt_f64(r.p),
            fmt_f64(r.p_logical_exact_27x27),
            fmt_f64(r.p_logical_formula),
            fmt_err(r.formula_err),
            r.beats_bare_p,
            r.beats_binary_p_l,
            fmt_f64(r.auto_t20_fidelity),
            fmt_f64(r.uncooled_t20_fidelity),
            comma
        ));
    }
    s.push_str("    ]\n");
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
    let p3 = run_part3(cfg.mode);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = render_json(&cfg, elapsed_ms, &p1, &p2, &p3);
    if cfg.out_path != "/dev/null" {
        if let Some(parent) = Path::new(&cfg.out_path).parent() {
            if !parent.as_os_str().is_empty() {
                if let Err(e) = fs::create_dir_all(parent) {
                    eprintln!("error: failed to create output directory: {e}");
                    process::exit(1);
                }
            }
        }
    }
    if let Err(e) = fs::write(&cfg.out_path, &json) {
        eprintln!("error: failed to write {}: {e}", cfg.out_path);
        process::exit(1);
    }

    let r_005 = p1
        .live_bath_sweep
        .iter()
        .find(|r| (r.p - 0.005).abs() < 1e-9)
        .unwrap();
    println!(
        "autonomous-local-4d-qec-rust [{}] done in {:.1} ms | U_auto err={:.1e} | p=0.005: F_L1={:.5} M1={:+.4} F_c2={:.6} M_c2={:+.4} vs unc M={:+.4} | Peierls ratio ord={:.2e} dis={:.2}",
        cfg.mode.as_str(),
        elapsed_ms,
        p1.u_auto_unitarity_left_err,
        r_005.auto_final_fidelity,
        r_005.auto_final_margin_bits,
        r_005.concat2_final_fidelity,
        r_005.concat2_final_margin_bits,
        r_005.uncooled_final_margin_bits,
        p2.peierls_4d_markov_ordered.tau_ratio_12_over_4,
        p2.peierls_4d_markov_disordered.tau_ratio_12_over_4,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_stinespring_32x32_unitarity_and_single_error_recovery() {
        let p1 = run_part1(RunMode::Smoke);
        assert!(p1.u_auto_unitarity_left_err < 1e-14);
        assert!(p1.u_auto_unitarity_right_err < 1e-14);
        assert!(p1.kraus_completeness_err < 1e-14);
        assert!(p1.stinespring_vs_kraus_max_err < 1e-14);
        assert_eq!(p1.single_error_recovery.len(), 4);
        for rec in &p1.single_error_recovery {
            assert!(rec.recovered_exact, "failed single recovery on {}", rec.label);
            assert!((rec.logical_fidelity - 1.0).abs() < 1e-14);
            assert!((rec.ancilla_purity - 1.0).abs() < 1e-14);
        }
    }

    #[test]
    fn test_live_bath_autonomous_vs_uncooled_and_closed_purity() {
        let p1 = run_part1(RunMode::Smoke);
        let r005 = p1
            .live_bath_sweep
            .iter()
            .find(|r| (r.p - 0.005).abs() < 1e-9)
            .unwrap();
        assert!(r005.auto_final_fidelity > 0.99);
        assert!(r005.auto_final_margin_bits > 1.5);
        assert!(r005.uncooled_final_margin_bits < -1.0);
        assert!(r005.concat2_final_fidelity > 0.9999);
        assert!(!p1.closed_bare_unitary_control.cooling_achieved);
        assert!(p1.closed_bare_unitary_control.max_purity_drift < 1e-13);
        assert!(p1.closed_bare_unitary_control.u_closed_unitarity_err < 1e-14);
    }

    #[test]
    fn test_toom_nec_2d_3d_shrinking_vs_symmetric_majority_traps() {
        let p2 = run_part2(RunMode::Smoke);
        for d in &p2.toom_2d_droplets {
            assert_eq!(d.toom_final_defects, 0);
            assert!(d.toom_clear_beats > 0 && d.toom_clear_beats <= d.bound_w_plus_h);
            assert!(d.sym_maj_trapped);
            assert_eq!(d.sym_maj_defects_after_50, d.initial_defects);
        }
        for d in &p2.toom_3d_horosphere_droplets {
            assert_eq!(d.toom_final_defects, 0);
            assert!(d.toom_clear_beats > 0 && d.toom_clear_beats <= d.bound_3d);
            assert!(d.sym_maj_trapped);
            assert_eq!(d.sym_maj_defects_after_50, d.initial_defects);
        }
        // On L = 4 and L = 5, 100% of weight 1, 2, 3 error patterns must clear completely.
        for row in &p2.toom_low_weight_enumeration {
            if row.l >= 4 {
                assert_eq!(row.patterns_surviving, 0);
                assert_eq!(row.patterns_cleared, row.patterns_total);
            }
        }
    }

    #[test]
    fn test_peierls_markov_exit_time_ordered_vs_disordered() {
        let p2 = run_part2(RunMode::Smoke);
        assert!(p2.peierls_4d_markov_ordered.tau_ratio_12_over_4 > 1.0e4);
        assert!(p2.peierls_4d_markov_disordered.tau_ratio_12_over_4 < 10.0);
        for r in &p2.peierls_4d_markov_ordered.rows {
            assert!(
                r.relative_residual < 1e-13,
                "ordered relative residual too large: {}",
                r.relative_residual
            );
        }
        for r in &p2.peierls_4d_markov_disordered.rows {
            assert!(
                r.relative_residual < 1e-13,
                "disordered relative residual too large: {}",
                r.relative_residual
            );
        }
        assert!(
            (p2.peierls_4d_markov_ordered.fitted_slope_log_tau
                - p2.peierls_4d_markov_ordered.theoretical_c)
                .abs()
                < 0.05
        );
    }

    #[test]
    fn test_gf3_ternary_27x27_stinespring_recovery_and_threshold() {
        let p3 = run_part3(RunMode::Smoke);
        assert!(p3.bijection_verified);
        assert!(p3.kraus_completeness_err < 1e-14);
        // Cross-check fast channel apply_ternary_auto_qec_27 against explicit 9-Kraus matrix sum.
        let ks = build_kraus_ternary_27();
        let noisy = apply_ternary_shift_noise_27(&outer_product(&logical_qutrit_state_27()), 0.05);
        let fast = apply_ternary_auto_qec_27(&noisy);
        let mut explicit = mat_zero(27);
        for k in &ks {
            let kd = mat_dag(27, k);
            let term = mat_mul(27, &mat_mul(27, k, &noisy), &kd);
            for idx in 0..(27 * 27) {
                explicit[idx] = explicit[idx].add(term[idx]);
            }
        }
        assert!(mat_frob_diff(27, &fast, &explicit) < 1e-14);
        assert_eq!(p3.single_qutrit_recovery.len(), 7);
        for rec in &p3.single_qutrit_recovery {
            assert!((rec.logical_fidelity - 1.0).abs() < 1e-14);
        }
        for row in &p3.depolarizing_sweep {
            assert!(row.formula_err < 1e-13, "GF(3) formula err {}", row.formula_err);
            if row.p < 0.66 {
                assert!(row.beats_bare_p, "expected suppression at p={}", row.p);
                assert!(row.beats_binary_p_l, "expected ternary < binary at p={}", row.p);
            } else if row.p > 0.70 {
                assert!(!row.beats_bare_p, "expected failure above 2/3 at p={}", row.p);
            }
        }
    }
}
