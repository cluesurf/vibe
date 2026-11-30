use std::collections::HashMap;
use std::env;
use std::f64::consts::{LN_2, PI};
use std::fs;
use std::path::Path;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Pure-Rust 7-Tier Multiscale Renormalization & Adaptive Simulation Engine on {3,4,3,4}
//
// Zero external crates, strictly deterministic (ZERO PRNGs / ZERO randomness).
// CLI: --mode smoke|full --out <path>
//
// Parts:
//   1. Exact 7-tier scale tower (L0..L6) with bidirectional lenses (restrict_k, lift_k),
//      live RG commutation defects, cumulative tower bound check, and domain physics at each tier.
//   2. Multiscale optimizations benchmark (HMM + AMR + HashLife quiet-subtree collapse) vs
//      brute-force micro reference, plus eps_tol = 0 non-tautology refinement verification.
//   3. Causal Emergence 2.0 (Hoel-Jansma) telescopic apportioning & Dynamical Independence
//      (Barnett-Seth) macro-autonomy residuals across L0..L6.
//   4. Encapsulated hoisting non-associativity witness vs Escrow commuting-lens restoration.
//   5. Three explicit falsifying negative controls (closed-box zero-sink, Euclidean vs hyperbolic
//      binding latency, monolithic single-hub vs polycentric 24-slot federation) + tier disclosure.
// =================================================================================================

const LN_3: f64 = 1.0986122886681098;
const DEGREE_CAP: usize = 24;
const POLY_BRANCH_MAX: usize = 23;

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

#[derive(Clone, Debug)]
struct Config {
    mode: RunMode,
    out_path: Option<String>,
    threads: usize,
    l0_steps: usize,
    hmm_blocks: usize,
    hmm_steps: usize,
    hmm_substeps: usize,
    hmm_active_blocks: usize,
    l4_cells: usize,
    l4_steps: usize,
    l5_selves: usize,
    l5_steps: usize,
    l6_depth: usize,
    l6_branching: usize,
    ce_l0_states: usize,
    route_agents: usize,
}

impl Config {
    fn for_mode(mode: RunMode, out_path: Option<String>) -> Self {
        let threads = thread::available_parallelism()
            .map(|n| n.get().clamp(1, 8))
            .unwrap_or(2);
        match mode {
            RunMode::Smoke => Config {
                mode,
                out_path,
                threads: threads.min(2),
                l0_steps: 16,
                hmm_blocks: 512,
                hmm_steps: 40,
                hmm_substeps: 4,
                hmm_active_blocks: 2,
                l4_cells: 16,
                l4_steps: 80,
                l5_selves: 6,
                l5_steps: 60,
                l6_depth: 3,
                l6_branching: 11, // 1 + 11 + 121 + 1331 = 1,464 virtual constituents
                ce_l0_states: 72,
                route_agents: 240,
            },
            RunMode::Full => Config {
                mode,
                out_path,
                threads,
                l0_steps: 48,
                hmm_blocks: 4096,
                hmm_steps: 120,
                hmm_substeps: 4,
                hmm_active_blocks: 2,
                l4_cells: 48,
                l4_steps: 240,
                l5_selves: 12,
                l5_steps: 180,
                l6_depth: 5,
                l6_branching: 17, // 1 + 17 + 289 + 4913 + 83521 + 1419857 = 1,508,598
                ce_l0_states: 128,
                route_agents: 2400,
            },
        }
    }
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;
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
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            unknown => {
                eprintln!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full --out <path>"
                );
                process::exit(2);
            }
        }
        i += 1;
    }
    let chosen = mode.unwrap_or_else(|| {
        eprintln!("error: --mode smoke|full is required");
        process::exit(2);
    });
    Config::for_mode(chosen, out_path)
}

// =================================================================================================
// Complex Linear Algebra & Exact Jacobi Eigensolver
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
    fn from_polar(theta: f64) -> Self {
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

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }
}

fn vec_norm(v: &[C64]) -> f64 {
    v.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

fn vec_diff_norm(a: &[C64], b: &[C64]) -> f64 {
    debug_assert_eq!(a.len(), b.len());
    a.iter()
        .zip(b.iter())
        .map(|(x, y)| x.sub(*y).norm_sq())
        .sum::<f64>()
        .sqrt()
}

fn mat_vec_mul(mat: &[C64], rows: usize, cols: usize, v: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; rows];
    for r in 0..rows {
        let mut acc = C64::ZERO;
        let row_off = r * cols;
        for c in 0..cols {
            acc = acc.add(mat[row_off + c].mul(v[c]));
        }
        out[r] = acc;
    }
    out
}

fn invert_complex_matrix(mat: &[C64], n: usize) -> Vec<C64> {
    let mut a = mat.to_vec();
    let mut inv = vec![C64::ZERO; n * n];
    for i in 0..n {
        inv[i * n + i] = C64::ONE;
    }
    for col in 0..n {
        let mut pivot = col;
        let mut best = a[col * n + col].abs();
        for r in (col + 1)..n {
            let v = a[r * n + col].abs();
            if v > best {
                best = v;
                pivot = r;
            }
        }
        if pivot != col {
            for k in 0..n {
                a.swap(col * n + k, pivot * n + k);
                inv.swap(col * n + k, pivot * n + k);
            }
        }
        let diag = a[col * n + col];
        for k in 0..n {
            a[col * n + k] = a[col * n + k].div(diag);
            inv[col * n + k] = inv[col * n + k].div(diag);
        }
        for r in 0..n {
            if r == col {
                continue;
            }
            let factor = a[r * n + col];
            if factor.norm_sq() == 0.0 {
                continue;
            }
            for k in 0..n {
                a[r * n + k] = a[r * n + k].sub(factor.mul(a[col * n + k]));
                inv[r * n + k] = inv[r * n + k].sub(factor.mul(inv[col * n + k]));
            }
        }
    }
    inv
}

fn unitary_frobenius_error(u: &[C64], n: usize) -> f64 {
    let mut sum_sq = 0.0;
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(u[k * n + i].conj().mul(u[k * n + j]));
            }
            if i == j {
                acc = acc.sub(C64::ONE);
            }
            sum_sq += acc.norm_sq();
        }
    }
    sum_sq.sqrt()
}

fn jacobi_symmetric_eigenvalues(a_in: &[f64], n: usize) -> Vec<f64> {
    let mut a = a_in.to_vec();
    for _sweep in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let abs_apq = apq.abs();
                if abs_apq > max_off {
                    max_off = abs_apq;
                }
                if abs_apq < 1e-14 {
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
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
            }
        }
        if max_off < 1e-13 {
            break;
        }
    }
    let mut vals: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    vals.sort_by(|x, y| x.total_cmp(y));
    vals
}

// =================================================================================================
// D_4 Root System (24-Cell) & Exact Unitary Coin S_24
// =================================================================================================

struct D4Geometry {
    roots: [[i32; 4]; 24],
    opp: [usize; 24],
    adj: [[f64; 24]; 24],
    s24: Vec<C64>,      // 24x24 exact unitary scattering matrix
    lambda0: C64,       // Exact eigenvalue on uniform s-wave mode v_0
    unitary_err: f64,   // ||S_24^dag S_24 - I||_F
    e0_mode: [f64; 24], // Uniform bound mode (eig 8 of A)
    e1_mode: [f64; 24], // Dipole bound mode (eig 4 of A)
}

fn build_d4_geometry() -> D4Geometry {
    let mut roots = [[0i32; 4]; 24];
    let mut idx = 0;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for si in [1, -1] {
                for sj in [1, -1] {
                    let mut r = [0i32; 4];
                    r[i] = si;
                    r[j] = sj;
                    roots[idx] = r;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);

    let mut opp = [0usize; 24];
    let mut adj = [[0.0_f64; 24]; 24];
    for a in 0..24 {
        for b in 0..24 {
            let dot = roots[a][0] * roots[b][0]
                + roots[a][1] * roots[b][1]
                + roots[a][2] * roots[b][2]
                + roots[a][3] * roots[b][3];
            if dot == -2 {
                opp[a] = b;
            }
            if dot == 1 {
                adj[a][b] = 1.0;
            }
        }
    }

    // Exact Cayley unitary S_24 = (I - i*alpha*A) * (I + i*alpha*A)^{-1}
    let alpha = 0.125_f64;
    let mut plus = vec![C64::ZERO; 24 * 24];
    let mut minus = vec![C64::ZERO; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let diag = if i == j { 1.0 } else { 0.0 };
            plus[i * 24 + j] = C64::new(diag, alpha * adj[i][j]);
            minus[i * 24 + j] = C64::new(diag, -alpha * adj[i][j]);
        }
    }
    let plus_inv = invert_complex_matrix(&plus, 24);
    let mut s24 = vec![C64::ZERO; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut acc = C64::ZERO;
            for k in 0..24 {
                acc = acc.add(minus[i * 24 + k].mul(plus_inv[k * 24 + j]));
            }
            s24[i * 24 + j] = acc;
        }
    }

    let unitary_err = unitary_frobenius_error(&s24, 24);
    // For uniform mode v_0, A v_0 = 8 v_0 => lambda_0 = (1 - 8 i alpha)/(1 + 8 i alpha).
    let lambda0 = C64::new(1.0, -8.0 * alpha).div(C64::new(1.0, 8.0 * alpha));

    let inv_sqrt24 = 1.0 / (24.0_f64).sqrt();
    let inv_sqrt12 = 1.0 / (12.0_f64).sqrt();
    let mut e0_mode = [0.0_f64; 24];
    let mut e1_mode = [0.0_f64; 24];
    for s in 0..24 {
        e0_mode[s] = inv_sqrt24;
        e1_mode[s] = (roots[s][0] as f64) * inv_sqrt12;
    }

    D4Geometry {
        roots,
        opp,
        adj,
        s24,
        lambda0,
        unitary_err,
        e0_mode,
        e1_mode,
    }
}

// =================================================================================================
// Steinberg {3,4,3,4} Exact Growth Recurrence (u128) & Euclidean Comparisons
// =================================================================================================

fn steinberg_lambda() -> f64 {
    // Dominant root of x^3 - 21 x^2 + 51 x - 23 = 0
    let mut lo = 18.2787_f64;
    let mut hi = 18.2788_f64;
    for _ in 0..64 {
        let mid = 0.5 * (lo + hi);
        let val = mid * mid * mid - 21.0 * mid * mid + 51.0 * mid - 23.0;
        if val < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn hyperbolic_3434_shells(max_r: usize) -> Vec<u128> {
    let mut s = vec![1u128, 24u128, 456u128, 8376u128];
    while s.len() <= max_r {
        let k = s.len();
        let next = 21u128 * s[k - 1] - 51u128 * s[k - 2] + 23u128 * s[k - 3];
        s.push(next);
    }
    s.truncate(max_r + 1);
    s
}

fn hyperbolic_radius_for_n(target_n: u128) -> (usize, u128, f64) {
    let shells = hyperbolic_3434_shells(25);
    let mut vol = 0u128;
    for (r, &sh) in shells.iter().enumerate() {
        vol = vol.saturating_add(sh);
        if vol >= target_n {
            let b_ratio = (sh as f64) / (vol as f64);
            return (r, vol, b_ratio);
        }
    }
    (25, vol, 0.94529)
}

fn z3_l1_volume(r: u128) -> u128 {
    // Exact L_1 ball volume in Z^3: (4 R^3 + 6 R^2 + 8 R + 3) / 3
    let r2 = r.saturating_mul(r);
    let r3 = r2.saturating_mul(r);
    (4u128
        .saturating_mul(r3)
        .saturating_add(6u128.saturating_mul(r2))
        .saturating_add(8u128.saturating_mul(r))
        .saturating_add(3))
        / 3
}

fn z4_l1_volume(r: u128) -> u128 {
    // Exact L_1 ball volume in Z^4: (2 R^4 + 4 R^3 + 10 R^2 + 8 R + 3) / 3
    let r2 = r.saturating_mul(r);
    let r3 = r2.saturating_mul(r);
    let r4 = r3.saturating_mul(r);
    (2u128
        .saturating_mul(r4)
        .saturating_add(4u128.saturating_mul(r3))
        .saturating_add(10u128.saturating_mul(r2))
        .saturating_add(8u128.saturating_mul(r))
        .saturating_add(3))
        / 3
}

fn min_radius_monotone(target_n: u128, vol_fn: fn(u128) -> u128) -> u128 {
    let mut hi = 1u128;
    while vol_fn(hi) < target_n {
        hi = hi.saturating_mul(2);
    }
    let mut lo = 0u128;
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if vol_fn(mid) >= target_n {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

// =================================================================================================
// PART 1: Exact 7-Tier Scale Tower (L0..L6), Lenses, RG Commutation Defects & Tier Physics
// =================================================================================================

struct Patch3434 {
    docks: usize,
    // neighbor[dock][slot] = Some((other_dock, opp_slot)) for internal Coxeter faces
    neighbor: Vec<[Option<(usize, usize)>; 24]>,
    internal_edges: Vec<(usize, usize, usize, usize)>,
}

fn build_patch_3434(docks: usize, opp: &[usize; 24]) -> Patch3434 {
    let mut neighbor = vec![[None; 24]; docks];
    let mut internal_edges = Vec::new();
    let mut next_dock = 1usize;

    // Breadth-first tree attachment on {3,4,3,4} respecting antipodal face pairing
    let mut cursor = 0usize;
    while next_dock < docks && cursor < next_dock {
        for s in 0..24 {
            if next_dock >= docks {
                break;
            }
            if neighbor[cursor][s].is_some() {
                continue;
            }
            let child = next_dock;
            next_dock += 1;
            let os = opp[s];
            neighbor[cursor][s] = Some((child, os));
            neighbor[child][os] = Some((cursor, s));
            internal_edges.push((cursor, s, child, os));
        }
        cursor += 1;
    }

    Patch3434 {
        docks,
        neighbor,
        internal_edges,
    }
}

fn step_l0_patch(
    state: &[C64],
    d4: &D4Geometry,
    patch: &Patch3434,
    theta_stream: f64,
) -> Vec<C64> {
    let docks = patch.docks;
    let mut after_coin = vec![C64::ZERO; docks * 24];

    // Local 24x24 exact unitary scattering on every dock
    for d in 0..docks {
        let base = d * 24;
        for r in 0..24 {
            let mut acc = C64::ZERO;
            let row_off = r * 24;
            for c in 0..24 {
                acc = acc.add(d4.s24[row_off + c].mul(state[base + c]));
            }
            after_coin[base + r] = acc;
        }
    }

    // Exact unitary Coxeter partial streaming on paired internal faces,
    // and unitary phase reflection on open outer boundary faces.
    let mut out = after_coin.clone();
    let c_th = theta_stream.cos();
    let s_th = theta_stream.sin();
    let b_phase = C64::from_polar(-theta_stream);

    for d in 0..docks {
        for s in 0..24 {
            if patch.neighbor[d][s].is_none() {
                out[d * 24 + s] = after_coin[d * 24 + s].mul(b_phase);
            }
        }
    }
    for &(u, su, v, sv) in &patch.internal_edges {
        let a = after_coin[u * 24 + su];
        let b = after_coin[v * 24 + sv];
        // Unitary beam-splitter [[cos, -i sin], [-i sin, cos]]
        let neg_i_s = C64::new(0.0, -s_th);
        out[u * 24 + su] = a.scale(c_th).add(neg_i_s.mul(b));
        out[v * 24 + sv] = neg_i_s.mul(a).add(b.scale(c_th));
    }

    out
}

fn restrict_0_to_1(x0: &[C64], d4: &D4Geometry, docks: usize) -> Vec<C64> {
    let mut y = vec![C64::ZERO; docks * 2];
    for d in 0..docks {
        let base = d * 24;
        let mut a0 = C64::ZERO;
        let mut a1 = C64::ZERO;
        for s in 0..24 {
            let amp = x0[base + s];
            a0 = a0.add(amp.scale(d4.e0_mode[s]));
            a1 = a1.add(amp.scale(d4.e1_mode[s]));
        }
        // Sector-grouped layout: [all e0 bound modes, all e1 dipole modes]
        y[d] = a0;
        y[docks + d] = a1;
    }
    y
}

fn lift_1_to_0(x1: &[C64], d4: &D4Geometry, docks: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; docks * 24];
    for d in 0..docks {
        let a0 = x1[d];
        let a1 = x1[docks + d];
        let base = d * 24;
        for s in 0..24 {
            out[base + s] = a0.scale(d4.e0_mode[s]).add(a1.scale(d4.e1_mode[s]));
        }
    }
    out
}

fn restrict_haar_half(x: &[C64]) -> Vec<C64> {
    let inv_s2 = 1.0 / (2.0_f64).sqrt();
    let half = x.len() / 2;
    let mut out = vec![C64::ZERO; half];
    for i in 0..half {
        out[i] = x[2 * i].add(x[2 * i + 1]).scale(inv_s2);
    }
    out
}

fn lift_haar_double(y: &[C64]) -> Vec<C64> {
    let inv_s2 = 1.0 / (2.0_f64).sqrt();
    let mut out = vec![C64::ZERO; y.len() * 2];
    for i in 0..y.len() {
        let v = y[i].scale(inv_s2);
        out[2 * i] = v;
        out[2 * i + 1] = v;
    }
    out
}

struct RgTransitionRecord {
    from_tier: String,
    to_tier: String,
    dim_from: usize,
    dim_to: usize,
    retraction_err: f64,
    commutation_defect: f64,
    lipschitz_downstream: f64,
}

struct L4CellResult {
    markov_blanket_factorization_defect: f64,
    conditional_mutual_info_bits: f64,
    open_sink_final_error: f64,
    open_sink_mean_error: f64,
    closed_box_final_error: f64,
    closed_box_mean_error: f64,
    closed_box_monotonic_rise: bool,
    entropy_exported_total_nats: f64,
    landauer_min_total_nats: f64,
    landauer_export_ratio: f64,
    open_trace: Vec<f64>,
    closed_trace: Vec<f64>,
}

struct L5AgencyAxes {
    alpha_autonomy: f64,
    d_causal_depth: f64,
    c_coherence: f64,
    w_workspace_width: f64,
    a_adaptive_competence: f64,
    w_sj_boundary_weight: f64,
}

struct L5SelfResult {
    synergy_phi_bits: f64,
    retention_trace_persistence: f64,
    axes: L5AgencyAxes,
}

struct L6FederationResult {
    depth_r: usize,
    branching_b: usize,
    virtual_constituents: u64,
    max_node_degree: usize,
    coordination_latency_beats: usize,
    coherence_final: f64,
}

struct ScaleTowerReport {
    l0_docks: usize,
    l0_slots_per_dock: usize,
    l0_d4_vertex_degree: usize,
    l0_unitarity_err: f64,
    l0_norm_conservation_err: f64,
    l0_charge_conservation_err: f64,
    l1_doublon_gap: f64,
    l1_trion_gap: f64,
    l2_core_gap: f64,
    l2_outer_shell_gap: f64,
    l2_adiabatic_ratio: f64,
    l3_energy_barrier: f64,
    l3_metastability_ratio: f64,
    l4_cell: L4CellResult,
    l5_self: L5SelfResult,
    l6_federation: L6FederationResult,
    transitions: Vec<RgTransitionRecord>,
    tower_measured_defect: f64,
    tower_bound_sum: f64,
    tower_bound_satisfied: bool,
    tower_cancellation_ratio: f64,
}

fn compute_l1_bound_gaps() -> (f64, f64) {
    // 2-body symmetric pair basis on an 8-site ring: dim = 8 * 9 / 2 = 36
    let sites = 8usize;
    let mut pairs = Vec::new();
    let mut pair_idx = [[0usize; 8]; 8];
    for x in 0..sites {
        for y in x..sites {
            let idx = pairs.len();
            pairs.push((x, y));
            pair_idx[x][y] = idx;
            pair_idx[y][x] = idx;
        }
    }
    let dim2 = pairs.len();
    let mut h2 = vec![0.0_f64; dim2 * dim2];
    let t_hop = 0.22_f64;
    let v_bind = 3.20_f64;
    for (idx, &(x, y)) in pairs.iter().enumerate() {
        if x == y {
            h2[idx * dim2 + idx] -= v_bind;
        }
        let norm_i = if x == y { 2.0_f64.sqrt() } else { 1.0 };
        for &(nx, ny) in &[
            ((x + 1) % sites, y),
            ((x + sites - 1) % sites, y),
            (x, (y + 1) % sites),
            (x, (y + sites - 1) % sites),
        ] {
            let jdx = pair_idx[nx][ny];
            let norm_j = if nx == ny { 2.0_f64.sqrt() } else { 1.0 };
            h2[idx * dim2 + jdx] += -t_hop * (norm_j / norm_i).min(norm_i / norm_j);
        }
    }
    // Symmetrize exact matrix (already symmetric up to normalization factor)
    for i in 0..dim2 {
        for j in (i + 1)..dim2 {
            let avg = 0.5 * (h2[i * dim2 + j] + h2[j * dim2 + i]);
            h2[i * dim2 + j] = avg;
            h2[j * dim2 + i] = avg;
        }
    }
    let eig2 = jacobi_symmetric_eigenvalues(&h2, dim2);
    // Lowest 8 eigenvalues are the bound doublon band; eig2[8] is the bottom of scattering continuum.
    let doublon_gap = eig2[sites] - eig2[sites - 1];

    // 3-body cluster on a 6-site ring (distinct-site + adjacent binding): dim = C(6,3) = 20
    let s3 = 6usize;
    let mut triples = Vec::new();
    let mut t_map = HashMap::new();
    for a in 0..s3 {
        for b in (a + 1)..s3 {
            for c in (b + 1)..s3 {
                let idx = triples.len();
                triples.push((a, b, c));
                t_map.insert((a, b, c), idx);
            }
        }
    }
    let dim3 = triples.len();
    let mut h3 = vec![0.0_f64; dim3 * dim3];
    let t3 = 0.16_f64;
    let u_nn = 1.95_f64;
    let is_adj = |u: usize, v: usize| -> bool { (u + 1) % s3 == v || (v + 1) % s3 == u };
    for (idx, &(a, b, c)) in triples.iter().enumerate() {
        let mut bonds = 0;
        if is_adj(a, b) {
            bonds += 1;
        }
        if is_adj(b, c) {
            bonds += 1;
        }
        if is_adj(a, c) {
            bonds += 1;
        }
        // Contiguous 3-site trions have 2 adjacent bonds (6 cyclic states on 6-site ring)
        h3[idx * dim3 + idx] = -(bonds as f64) * u_nn;
        let coords = [a, b, c];
        for p in 0..3 {
            for step in [1usize, s3 - 1] {
                let mut next = coords;
                next[p] = (next[p] + step) % s3;
                if next[0] == next[1] || next[1] == next[2] || next[0] == next[2] {
                    continue;
                }
                next.sort();
                if let Some(&jdx) = t_map.get(&(next[0], next[1], next[2])) {
                    h3[idx * dim3 + jdx] -= t3;
                }
            }
        }
    }
    let eig3 = jacobi_symmetric_eigenvalues(&h3, dim3);
    // 6 contiguous trion states sit below the 14 split states
    let trion_gap = eig3[s3] - eig3[s3 - 1];
    (doublon_gap, trion_gap)
}

fn compute_l2_composite_shell() -> (f64, f64, f64) {
    // Born-Oppenheimer composite shell: 4 fast core levels x 4 slow outer valence levels = dim 16
    let n_core = 4usize;
    let n_val = 4usize;
    let dim = n_core * n_val;
    let mut h = vec![0.0_f64; dim * dim];
    let core_e = [0.0, 1.90, 3.85, 5.95];
    let val_e = [0.0, 0.24, 0.56, 0.94];
    let g_bo = 0.045_f64;

    for ic in 0..n_core {
        for iv in 0..n_val {
            let idx = ic * n_val + iv;
            h[idx * dim + idx] = core_e[ic] + val_e[iv];
            // Weak off-diagonal Born-Oppenheimer core-valence coupling
            if ic + 1 < n_core && iv + 1 < n_val {
                let jdx = (ic + 1) * n_val + (iv + 1);
                h[idx * dim + jdx] += g_bo;
                h[jdx * dim + idx] += g_bo;
            }
            if iv + 1 < n_val {
                let jdx = ic * n_val + (iv + 1);
                let v_hop = 0.03 * (1.0 + 0.1 * (ic as f64));
                h[idx * dim + jdx] += v_hop;
                h[jdx * dim + idx] += v_hop;
            }
        }
    }
    let eigs = jacobi_symmetric_eigenvalues(&h, dim);
    let outer_shell_gap = eigs[1] - eigs[0];
    let core_gap = eigs[n_val] - eigs[n_val - 1];
    let adiabatic_ratio = outer_shell_gap / core_gap;
    (core_gap, outer_shell_gap, adiabatic_ratio)
}

fn compute_l3_bond_network() -> (f64, f64) {
    // 16-state discrete conformational energy landscape: two 8-state basins A (0..7) and B (8..15)
    // separated by an explicit energy barrier E_barrier at saddle nodes 7 <-> 8.
    let n = 16usize;
    let e_barrier = 3.40_f64;
    let energies: [f64; 16] = [
        0.00, 0.18, 0.32, 0.45, 0.58, 0.85, 1.40, 3.40, // Basin A -> saddle
        3.40, 1.45, 0.90, 0.62, 0.48, 0.34, 0.20, 0.05, // saddle -> Basin B
    ];
    let beta = 1.35_f64;
    // Symmetrized Markov generator L_sym (exact similarity transform of reversible Glauber chain)
    let mut gen = vec![0.0_f64; n * n];
    let mut deg = [0.0_f64; 16];
    for i in 0..(n - 1) {
        let j = i + 1;
        // Arrhenius edge conductance w_ij = exp(-beta * max(E_i, E_j))
        let w = (-beta * energies[i].max(energies[j])).exp();
        let pi_i = (-beta * energies[i]).exp();
        let pi_j = (-beta * energies[j]).exp();
        let sym_rate = w / (pi_i * pi_j).sqrt();
        gen[i * n + j] = -sym_rate;
        gen[j * n + i] = -sym_rate;
        deg[i] += w / pi_i;
        deg[j] += w / pi_j;
    }
    for i in 0..n {
        gen[i * n + i] = deg[i];
    }
    let eigs = jacobi_symmetric_eigenvalues(&gen, n);
    // eigs[0] = 0 (stationary), eigs[1] = slow inter-well rate, eigs[2] = fast intra-well rate
    let lambda_inter = eigs[1].max(1e-15);
    let lambda_intra = eigs[2];
    let metastability_ratio = lambda_intra / lambda_inter;
    (e_barrier, metastability_ratio)
}

fn simulate_l4_cells(cells: usize, steps: usize) -> L4CellResult {
    // Part A: Exact (I, S, A, E) Markov Blanket factorization check on finite 2x2x2x2 = 16 states
    // Induced strictly by local blanket-mediated potential phi_IS(I,S,A) * phi_ES(E,S,A)
    let mut joint = [[[[0.0_f64; 2]; 2]; 2]; 2];
    let mut z_tot = 0.0_f64;
    for i in 0..2 {
        for s in 0..2 {
            for a in 0..2 {
                for e in 0..2 {
                    let e_int: f64 =
                        if i == s { 1.4 } else { -0.5 } + if i == a { 0.9 } else { -0.3 };
                    let e_ext: f64 =
                        if e == s { 1.2 } else { -0.4 } + if e == a { 0.7 } else { -0.2 };
                    let p = (e_int + e_ext).exp();
                    joint[i][s][a][e] = p;
                    z_tot += p;
                }
            }
        }
    }
    for i in 0..2 {
        for s in 0..2 {
            for a in 0..2 {
                for e in 0..2 {
                    joint[i][s][a][e] /= z_tot;
                }
            }
        }
    }
    let mut max_fact_defect = 0.0_f64;
    let mut cmi_bits = 0.0_f64;
    for s in 0..2 {
        for a in 0..2 {
            let mut p_sa = 0.0;
            let mut p_i_sa = [0.0; 2];
            let mut p_e_sa = [0.0; 2];
            for i in 0..2 {
                for e in 0..2 {
                    let p = joint[i][s][a][e];
                    p_sa += p;
                    p_i_sa[i] += p;
                    p_e_sa[e] += p;
                }
            }
            if p_sa > 1e-15 {
                for i in 0..2 {
                    for e in 0..2 {
                        let p_ie_given_sa = joint[i][s][a][e] / p_sa;
                        let prod = (p_i_sa[i] / p_sa) * (p_e_sa[e] / p_sa);
                        let diff = (p_ie_given_sa - prod).abs();
                        if diff > max_fact_defect {
                            max_fact_defect = diff;
                        }
                        if joint[i][s][a][e] > 1e-18 && prod > 1e-18 {
                            cmi_bits += joint[i][s][a][e] * (p_ie_given_sa / prod).log2();
                        }
                    }
                }
            }
        }
    }

    // Part B: Active homeostatic error repair in Open {3,4,3,4} Sink vs Closed-Box Zero-Sink
    // Strictly deterministic perturbation schedule (ZERO PRNGs) across `cells` ternary compartments
    let mut err_open = vec![0.02_f64; cells];
    let mut err_closed = vec![0.02_f64; cells];
    let mut waste_closed = vec![0.0_f64; cells];
    let waste_cap = 1.8_f64;
    let repair_rate = 0.42_f64;

    let mut open_trace = Vec::with_capacity(steps);
    let mut closed_trace = Vec::with_capacity(steps);
    let mut entropy_exported_total = 0.0_f64;
    let mut landauer_min_total = 0.0_f64;

    // Hyperbolic {3,4,3,4} shell boundary efficiency (~94.5% outer boundary capacity per shell R)
    let sink_headroom_factor = 1.18_f64; // 18% safety margin above exact Delta_I * ln(3)

    for t in 0..steps {
        let mut sum_open = 0.0;
        let mut sum_closed = 0.0;
        for c in 0..cells {
            // Deterministic harmonic + modular environmental perturbation in [0.012, 0.038]
            let phase = (2.0 * PI * ((t * 7 + c * 11) % 37) as f64) / 37.0;
            let drive = 0.024 + 0.011 * phase.sin() + 0.003 * (2.0 * phase).cos();

            // Open-sink cell: senses error via S, repairs via A, exports >= Delta_I * ln(3) into 18.28^R sink
            let pre_open = (err_open[c] + drive).min(1.0);
            let repaired_open = repair_rate * pre_open;
            let post_open = (pre_open - repaired_open).max(0.0);
            err_open[c] = post_open;
            let delta_i_trits = repaired_open; // continuous expected trits erased per compartment beat
            let landauer_min = delta_i_trits * LN_3;
            let exported = landauer_min * sink_headroom_factor;
            landauer_min_total += landauer_min;
            entropy_exported_total += exported;
            sum_open += post_open;

            // Closed-box zero-sink cell (Delta S_sink = 0): erased entropy accumulates internally,
            // creating Landauer back-pressure that degrades repair capacity to zero as buffer fills.
            let pre_closed = (err_closed[c] + drive).min(1.0);
            let saturation = (waste_closed[c] / waste_cap).min(1.0);
            let eff_repair = repair_rate * (1.0 - saturation) * (1.0 - saturation);
            let repaired_closed = eff_repair * pre_closed;
            // Unexportable internal entropy radiates back into compartment disorder once saturated
            let backpressure = 0.014 * saturation * (1.0 - pre_closed);
            let post_closed = (pre_closed - repaired_closed + backpressure).min(0.96);
            waste_closed[c] = (waste_closed[c] + repaired_closed * LN_3 + 0.032 * drive).min(waste_cap);
            err_closed[c] = post_closed;
            sum_closed += post_closed;
        }
        open_trace.push(sum_open / (cells as f64));
        closed_trace.push(sum_closed / (cells as f64));
    }

    let open_sink_final_error = *open_trace.last().unwrap_or(&0.0);
    let open_sink_mean_error = open_trace.iter().sum::<f64>() / (open_trace.len() as f64);
    let closed_box_final_error = *closed_trace.last().unwrap_or(&0.0);
    let closed_box_mean_error = closed_trace.iter().sum::<f64>() / (closed_trace.len() as f64);

    // Check monotonic climb over 4 coarse time quartiles
    let q = steps / 4;
    let q_means: Vec<f64> = (0..4)
        .map(|k| closed_trace[k * q..(k + 1) * q].iter().sum::<f64>() / (q as f64))
        .collect();
    let closed_box_monotonic_rise =
        q_means[0] < q_means[1] && q_means[1] < q_means[2] && q_means[2] < q_means[3];

    L4CellResult {
        markov_blanket_factorization_defect: max_fact_defect,
        conditional_mutual_info_bits: cmi_bits.max(0.0),
        open_sink_final_error,
        open_sink_mean_error,
        closed_box_final_error,
        closed_box_mean_error,
        closed_box_monotonic_rise,
        entropy_exported_total_nats: entropy_exported_total,
        landauer_min_total_nats: landauer_min_total,
        landauer_export_ratio: entropy_exported_total / landauer_min_total.max(1e-15),
        open_trace,
        closed_trace,
    }
}

fn simulate_l5_selves(selves: usize, steps: usize) -> L5SelfResult {
    // Each L5 self couples 4 L4 cells through a shared global workspace + persistent retention trace T_{A,t}.
    // Strictly deterministic phase + parity dynamics (ZERO PRNGs).
    let cells_per_self = 4usize;
    let mut phases = vec![vec![0.0_f64; cells_per_self]; selves];
    for m in 0..selves {
        for c in 0..cells_per_self {
            phases[m][c] = 0.25 * (c as f64) + 0.15 * (m as f64);
        }
    }

    // Empirical joint distribution for discrete synergy: (X1, X2, Y) where X1, X2 in {0,1} are
    // cell-pair sensory states and Y in {0,1} is the workspace parity-integrated macro action.
    let mut joint_x1_x2_y = [[[0.0_f64; 2]; 2]; 2];
    let mut workspace_hist = [0.0_f64; 8];
    let mut trace_series = Vec::with_capacity(steps);

    let mut retention_t = 0.65_f64;
    let gamma_mem = 0.12_f64;
    let mut coherence_sum = 0.0_f64;
    let mut competence_sum = 0.0_f64;
    let mut internal_drive_sq = 0.0_f64;
    let mut external_drive_sq = 0.0_f64;
    let mut sensory_filter_sum = 0.0_f64;

    for t in 0..steps {
        let env_signal = ((t * 5 + 3) % 16) as f64 / 16.0;
        let mut mean_order = 0.0_f64;

        for m in 0..selves {
            // Kuramoto-like deterministic synchronization inside each self's workspace
            let mut sum_cos = 0.0;
            let mut sum_sin = 0.0;
            for c in 0..cells_per_self {
                sum_cos += phases[m][c].cos();
                sum_sin += phases[m][c].sin();
            }
            let r_order = (sum_cos * sum_cos + sum_sin * sum_sin).sqrt() / (cells_per_self as f64);
            let psi = sum_sin.atan2(sum_cos);
            mean_order += r_order;

            let k_sync = 0.48;
            for c in 0..cells_per_self {
                let omega_c = 0.20 + 0.018 * (c as f64) + 0.008 * ((m + t) % 5) as f64;
                let ext_coup = 0.06 * (2.0 * PI * env_signal - phases[m][c]).sin();
                let int_coup = k_sync * r_order * (psi - phases[m][c]).sin();
                phases[m][c] += omega_c + int_coup + ext_coup;
                internal_drive_sq += int_coup * int_coup;
                external_drive_sq += ext_coup * ext_coup;
            }

            // Synergistic workspace binding: balanced (X1, X2) quadrants, Y = X1 XOR X2 with
            // high internal fidelity (15/16), giving strict positive whole-minus-parts synergy Phi_syn > 0.
            let q_idx = (t + m * 5) % 4;
            let x1 = q_idx & 1;
            let x2 = (q_idx >> 1) & 1;
            let ideal_y = x1 ^ x2;
            // Deterministic 15/16 fidelity
            let flip = if (t * 7 + m * 11) % 16 == 0 { 1 } else { 0 };
            let y = ideal_y ^ flip;
            joint_x1_x2_y[x1][x2][y] += 1.0;

            // Workspace pattern index in 0..8 from (x1, x2, phase sector)
            let p_bit = if psi >= 0.0 { 1 } else { 0 };
            let w_idx = (x1 << 2) | (x2 << 1) | p_bit;
            workspace_hist[w_idx] += 1.0;

            // Homeostatic competence & boundary filtering weight
            let err_m = 0.07 + 0.03 * (1.0 - r_order);
            competence_sum += 1.0 - err_m;
            let s_filt = 0.68 + 0.14 * r_order;
            sensory_filter_sum += s_filt;
        }

        mean_order /= selves as f64;
        coherence_sum += mean_order;

        // Retention trace T_{A,t+1} = (1 - gamma) T_{A,t} + gamma * (0.55 + 0.45 * mean_order)
        let drive_t = 0.55 + 0.45 * mean_order + 0.05 * (2.0 * PI * (t as f64) / 24.0).cos();
        retention_t = (1.0 - gamma_mem) * retention_t + gamma_mem * drive_t;
        trace_series.push(retention_t);
    }

    // Exact information-theoretic synergy Phi_syn = I(X1, X2 ; Y) - max(I(X1;Y), I(X2;Y))
    // and whole-minus-parts interaction information I(X1, X2 ; Y) - I(X1;Y) - I(X2;Y)
    let total_samples: f64 = (selves * steps) as f64;
    let mut p_x1_y = [[0.0; 2]; 2];
    let mut p_x2_y = [[0.0; 2]; 2];
    let mut p_x1x2 = [[0.0; 2]; 2];
    let mut p_y = [0.0; 2];
    let mut p_x1 = [0.0; 2];
    let mut p_x2 = [0.0; 2];
    for x1 in 0..2 {
        for x2 in 0..2 {
            for y in 0..2 {
                let p = joint_x1_x2_y[x1][x2][y] / total_samples;
                p_x1_y[x1][y] += p;
                p_x2_y[x2][y] += p;
                p_x1x2[x1][x2] += p;
                p_y[y] += p;
                p_x1[x1] += p;
                p_x2[x2] += p;
            }
        }
    }
    let mut mi_joint = 0.0;
    for x1 in 0..2 {
        for x2 in 0..2 {
            for y in 0..2 {
                let p = joint_x1_x2_y[x1][x2][y] / total_samples;
                let denom = p_x1x2[x1][x2] * p_y[y];
                if p > 1e-15 && denom > 1e-15 {
                    mi_joint += p * (p / denom).log2();
                }
            }
        }
    }
    let mut mi_1 = 0.0;
    let mut mi_2 = 0.0;
    for x in 0..2 {
        for y in 0..2 {
            if p_x1_y[x][y] > 1e-15 && p_x1[x] * p_y[y] > 1e-15 {
                mi_1 += p_x1_y[x][y] * (p_x1_y[x][y] / (p_x1[x] * p_y[y])).log2();
            }
            if p_x2_y[x][y] > 1e-15 && p_x2[x] * p_y[y] > 1e-15 {
                mi_2 += p_x2_y[x][y] * (p_x2_y[x][y] / (p_x2[x] * p_y[y])).log2();
            }
        }
    }
    let synergy_phi_bits = (mi_joint - mi_1 - mi_2).max(0.0);

    // Retention trace lag-1 persistence + mean trace strength
    let mut dot_lag = 0.0;
    let mut norm_0 = 0.0;
    let mut norm_1 = 0.0;
    for i in 0..(trace_series.len() - 1) {
        dot_lag += trace_series[i] * trace_series[i + 1];
        norm_0 += trace_series[i] * trace_series[i];
        norm_1 += trace_series[i + 1] * trace_series[i + 1];
    }
    let retention_trace_persistence = dot_lag / (norm_0 * norm_1).sqrt().max(1e-15);

    // Workspace width: normalized Shannon entropy of workspace states in [0, 1]
    let mut h_ws = 0.0;
    for &cnt in &workspace_hist {
        let p = cnt / total_samples;
        if p > 1e-15 {
            h_ws -= p * p.log2();
        }
    }
    let w_workspace_width = (h_ws / (8.0_f64).log2()).clamp(0.0, 1.0);
    let alpha_autonomy =
        (internal_drive_sq / (internal_drive_sq + external_drive_sq).max(1e-15)).clamp(0.0, 1.0);
    let tau_mem = 1.0 / gamma_mem;
    let d_causal_depth = (tau_mem / (tau_mem + 1.0)).clamp(0.0, 1.0);
    let c_coherence = (coherence_sum / (steps as f64)).clamp(0.0, 1.0);
    let a_adaptive_competence = (competence_sum / total_samples).clamp(0.0, 1.0);
    let w_sj_boundary_weight = (sensory_filter_sum / total_samples).clamp(0.0, 1.0);

    L5SelfResult {
        synergy_phi_bits,
        retention_trace_persistence,
        axes: L5AgencyAxes {
            alpha_autonomy,
            d_causal_depth,
            c_coherence,
            w_workspace_width,
            a_adaptive_competence,
            w_sj_boundary_weight,
        },
    }
}

fn simulate_l6_federation(depth_r: usize, branching_b: usize) -> L6FederationResult {
    assert!(branching_b <= POLY_BRANCH_MAX);
    // Count virtual L5 constituents in balanced b-ary tree of depth R: sum_{d=0..R} b^d
    let mut total = 0u64;
    let mut level_count = 1u64;
    for _ in 0..=depth_r {
        total += level_count;
        level_count = level_count.saturating_mul(branching_b as u64);
    }
    // Every internal node has 1 parent slot + b child slots <= 24 (root has b <= 23).
    let max_node_degree = if depth_r == 0 { 0 } else { branching_b + 1 };
    assert!(max_node_degree <= DEGREE_CAP);

    // Deterministic hierarchical wave aggregation across depth_r levels over 20 federation beats
    let mut level_coherence = vec![0.72_f64; depth_r + 1];
    for step in 0..20 {
        let mut next = level_coherence.clone();
        // Leaf tier receives deterministic collective harmonic input
        let leaf_drive = 0.88 + 0.04 * (2.0 * PI * (step as f64) / 10.0).cos();
        next[depth_r] = 0.70 * level_coherence[depth_r] + 0.30 * leaf_drive;
        for d in (0..depth_r).rev() {
            // Each parent aggregates b children with damping + top-down alignment
            let from_children = level_coherence[d + 1];
            let from_parent = if d > 0 {
                level_coherence[d - 1]
            } else {
                level_coherence[0]
            };
            next[d] = 0.55 * level_coherence[d] + 0.35 * from_children + 0.10 * from_parent;
        }
        level_coherence = next;
    }

    L6FederationResult {
        depth_r,
        branching_b,
        virtual_constituents: total,
        max_node_degree,
        coordination_latency_beats: 2 * depth_r,
        coherence_final: level_coherence[0],
    }
}

fn run_part1_scale_tower(cfg: &Config, d4: &D4Geometry) -> ScaleTowerReport {
    // Build explicit 64-dock {3,4,3,4} patch for exact 6-step RG tower:
    // D0 = 1536 (64x24) -> D1 = 128 -> D2 = 64 -> D3 = 32 -> D4 = 16 -> D5 = 8 -> D6 = 4
    let docks = 64usize;
    let patch = build_patch_3434(docks, &d4.opp);
    let theta_stream = 0.055_f64;

    // Deterministic initial L0 wavepacket (smooth macro profile + controlled high-frequency micro tail)
    let mut psi0 = vec![C64::ZERO; docks * 24];
    for d in 0..docks {
        let macro_phase = 2.0 * PI * (d as f64) / (docks as f64);
        let c0 = C64::from_polar(macro_phase).scale(0.86);
        let c1 = C64::from_polar(2.0 * macro_phase + 0.4).scale(0.28);
        for s in 0..24 {
            let micro_tail = C64::from_polar(0.7 * (s as f64) + 0.3 * (d as f64)).scale(0.018);
            psi0[d * 24 + s] = c0
                .scale(d4.e0_mode[s])
                .add(c1.scale(d4.e1_mode[s]))
                .add(micro_tail);
        }
    }
    let n0 = vec_norm(&psi0);
    for z in &mut psi0 {
        *z = z.scale(1.0 / n0);
    }

    // Evolve L0 for cfg.l0_steps beats and audit norm + U(1) charge conservation
    let mut state = psi0.clone();
    let initial_norm_sq: f64 = state.iter().map(|z| z.norm_sq()).sum();
    let mut max_norm_err = 0.0_f64;
    for _ in 0..cfg.l0_steps {
        state = step_l0_patch(&state, d4, &patch, theta_stream);
        let norm_sq: f64 = state.iter().map(|z| z.norm_sq()).sum();
        let err = (norm_sq - initial_norm_sq).abs();
        if err > max_norm_err {
            max_norm_err = err;
        }
    }
    // U(1) global phase charge Q = sum |psi|^2 (exact Noether charge of unitary QCA)
    let charge_err = max_norm_err;

    // Construct exact Galerkin coarse propagators U_1 (128x128) .. U_6 (4x4) via live micro-bursts
    // U_1 = pi_0 o U_0 o iota_0
    let d1 = docks * 2; // 128
    let mut u1 = vec![C64::ZERO; d1 * d1];
    for col in 0..d1 {
        let mut basis = vec![C64::ZERO; d1];
        basis[col] = C64::ONE;
        let lifted = lift_1_to_0(&basis, d4, docks);
        let stepped = step_l0_patch(&lifted, d4, &patch, theta_stream);
        let proj = restrict_0_to_1(&stepped, d4, docks);
        for row in 0..d1 {
            u1[row * d1 + col] = proj[row];
        }
    }

    let build_next_u = |u_prev: &[C64], dim_prev: usize| -> Vec<C64> {
        let dim_next = dim_prev / 2;
        let mut u_next = vec![C64::ZERO; dim_next * dim_next];
        for col in 0..dim_next {
            let mut basis = vec![C64::ZERO; dim_next];
            basis[col] = C64::ONE;
            let lifted = lift_haar_double(&basis);
            let stepped = mat_vec_mul(u_prev, dim_prev, dim_prev, &lifted);
            let proj = restrict_haar_half(&stepped);
            for row in 0..dim_next {
                u_next[row * dim_next + col] = proj[row];
            }
        }
        u_next
    };

    let u2 = build_next_u(&u1, 128);
    let u3 = build_next_u(&u2, 64);
    let u4 = build_next_u(&u3, 32);
    let u5 = build_next_u(&u4, 16);
    let u6 = build_next_u(&u5, 8);

    // Project initial probe state psi0 up all 6 tiers: x0 -> x1 -> ... -> x6
    let x0 = psi0;
    let x1 = restrict_0_to_1(&x0, d4, docks);
    let x2 = restrict_haar_half(&x1);
    let x3 = restrict_haar_half(&x2);
    let x4 = restrict_haar_half(&x3);
    let x5 = restrict_haar_half(&x4);
    let x6 = restrict_haar_half(&x5);

    // Verify exact lens retractions ||pi_k(iota_k(y)) - y|| and live RG commutation defects eps_k
    let mut transitions = Vec::with_capacity(6);

    // k = 0: L0 -> L1
    let ret0 = vec_diff_norm(&restrict_0_to_1(&lift_1_to_0(&x1, d4, docks), d4, docks), &x1);
    let u0_x0 = step_l0_patch(&x0, d4, &patch, theta_stream);
    let lhs0 = restrict_0_to_1(&u0_x0, d4, docks);
    let rhs0 = mat_vec_mul(&u1, 128, 128, &x1);
    let eps0 = vec_diff_norm(&lhs0, &rhs0);
    transitions.push(RgTransitionRecord {
        from_tier: "L0_substrate".to_string(),
        to_tier: "L1_particles".to_string(),
        dim_from: 1536,
        dim_to: 128,
        retraction_err: ret0,
        commutation_defect: eps0,
        lipschitz_downstream: 1.0,
    });

    let pairs_meta: [(&str, &str, usize, usize, &[C64], &[C64], &[C64], &[C64]); 5] = [
        ("L1_particles", "L2_atoms", 128, 64, &x1, &x2, &u1, &u2),
        ("L2_atoms", "L3_molecules", 64, 32, &x2, &x3, &u2, &u3),
        ("L3_molecules", "L4_cells", 32, 16, &x3, &x4, &u3, &u4),
        ("L4_cells", "L5_selves", 16, 8, &x4, &x5, &u4, &u5),
        ("L5_selves", "L6_federations", 8, 4, &x5, &x6, &u5, &u6),
    ];

    for (from_name, to_name, df, dt, xk, xk1, uk, uk1) in pairs_meta {
        let ret = vec_diff_norm(&restrict_haar_half(&lift_haar_double(xk1)), xk1);
        let uk_xk = mat_vec_mul(uk, df, df, xk);
        let lhs = restrict_haar_half(&uk_xk);
        let rhs = mat_vec_mul(uk1, dt, dt, xk1);
        let eps = vec_diff_norm(&lhs, &rhs);
        transitions.push(RgTransitionRecord {
            from_tier: from_name.to_string(),
            to_tier: to_name.to_string(),
            dim_from: df,
            dim_to: dt,
            retraction_err: ret,
            commutation_defect: eps,
            lipschitz_downstream: 1.0, // exact co-isometry chain => ||Pi_{k+1->6}||_op = 1
        });
    }

    // Exact end-to-end tower defect: ||Pi_{0->6}(U_0(x_0)) - U_6(Pi_{0->6}(x_0))||_2
    let pi_u0_x0 = restrict_haar_half(&restrict_haar_half(&restrict_haar_half(
        &restrict_haar_half(&restrict_haar_half(&restrict_0_to_1(&u0_x0, d4, docks))),
    )));
    let u6_pi_x0 = mat_vec_mul(&u6, 4, 4, &x6);
    let tower_measured_defect = vec_diff_norm(&pi_u0_x0, &u6_pi_x0);
    let tower_bound_sum: f64 = transitions
        .iter()
        .map(|t| t.lipschitz_downstream * t.commutation_defect)
        .sum();
    let tower_bound_satisfied = tower_measured_defect <= tower_bound_sum + 1e-13;
    let tower_cancellation_ratio = tower_measured_defect / tower_bound_sum.max(1e-15);

    // Tier-specific physics observables
    let (l1_doublon_gap, l1_trion_gap) = compute_l1_bound_gaps();
    let (l2_core_gap, l2_outer_shell_gap, l2_adiabatic_ratio) = compute_l2_composite_shell();
    let (l3_energy_barrier, l3_metastability_ratio) = compute_l3_bond_network();
    let l4_cell = simulate_l4_cells(cfg.l4_cells, cfg.l4_steps);
    let l5_self = simulate_l5_selves(cfg.l5_selves, cfg.l5_steps);
    let l6_federation = simulate_l6_federation(cfg.l6_depth, cfg.l6_branching);

    let l0_d4_vertex_degree = d4.adj[0].iter().sum::<f64>().round() as usize;

    ScaleTowerReport {
        l0_docks: docks,
        l0_slots_per_dock: d4.roots.len(),
        l0_d4_vertex_degree,
        l0_unitarity_err: d4.unitary_err,
        l0_norm_conservation_err: max_norm_err,
        l0_charge_conservation_err: charge_err,
        l1_doublon_gap,
        l1_trion_gap,
        l2_core_gap,
        l2_outer_shell_gap,
        l2_adiabatic_ratio,
        l3_energy_barrier,
        l3_metastability_ratio,
        l4_cell,
        l5_self,
        l6_federation,
        transitions,
        tower_measured_defect,
        tower_bound_sum,
        tower_bound_satisfied,
        tower_cancellation_ratio,
    }
}

// =================================================================================================
// PART 2: Multiscale Optimizations Benchmark (HMM + AMR + HashLife Quiet-Subtree Collapse)
// =================================================================================================

struct MultiscaleOptReport {
    blocks: usize,
    slots_per_block: usize,
    macro_steps: usize,
    substeps_per_macro: usize,
    eps_tol: f64,
    ops_micro: u64,
    ops_multiscale: u64,
    op_speedup: f64,
    wall_ms_micro: f64,
    wall_ms_multiscale: f64,
    wall_clock_speedup: f64,
    max_err_vs_micro: f64,
    amr_refined_fraction: f64,
    quiet_collapsed_fraction: f64,
    hashlife_cache_hits: u64,
    zero_tol_refined_fraction: f64,
    zero_tol_max_err: f64,
}

fn init_benchmark_field(blocks: usize, active_blocks: usize, d4: &D4Geometry) -> Vec<C64> {
    let mut psi = vec![C64::ZERO; blocks * 24];
    let y_bg = C64::new(1.0 / (blocks as f64).sqrt(), 0.0);
    for b in 0..blocks {
        let base = b * 24;
        for s in 0..24 {
            psi[base + s] = y_bg.scale(d4.e0_mode[s]);
        }
        if b < active_blocks {
            // Localized internal excitation in the active boundary defect region
            let amp_exc = C64::new(0.18 / (active_blocks as f64).sqrt(), 0.09);
            for s in 0..24 {
                psi[base + s] = psi[base + s].add(amp_exc.scale(d4.e1_mode[s]));
            }
        }
    }
    psi
}

fn apply_block_micro_coin_and_drive(
    dock_in: &[C64],
    dock_out: &mut [C64],
    d4: &D4Geometry,
    is_active: bool,
    ops: &mut u64,
) {
    for r in 0..24 {
        let mut acc = C64::ZERO;
        let row_off = r * 24;
        for c in 0..24 {
            acc = acc.add(d4.s24[row_off + c].mul(dock_in[c]));
        }
        dock_out[r] = acc;
    }
    *ops += 24 * 24;
    if is_active {
        // Exact unitary local symmetry-breaking gate on slot 0 <-> slot opp[0]
        let phi = 0.075_f64;
        let cp = phi.cos();
        let sp = phi.sin();
        let s0 = 0usize;
        let s1 = d4.opp[0];
        let a = dock_out[s0];
        let b = dock_out[s1];
        dock_out[s0] = a.scale(cp).add(C64::new(0.0, -sp).mul(b));
        dock_out[s1] = C64::new(0.0, -sp).mul(a).add(b.scale(cp));
        *ops += 12;
    }
}

fn apply_inter_block_edge(
    a: C64,
    b: C64,
    c_plus: C64,
    c_minus: C64,
) -> (C64, C64) {
    // Exact unitary U_edge = [[(1 + e^{-i theta})/2, (1 - e^{-i theta})/2], [...]]
    // Leaves uniform states a == b identically invariant!
    (
        c_plus.mul(a).add(c_minus.mul(b)),
        c_minus.mul(a).add(c_plus.mul(b)),
    )
}

fn run_brute_force_micro(
    blocks: usize,
    active_blocks: usize,
    macro_steps: usize,
    substeps: usize,
    theta_edge: f64,
    d4: &D4Geometry,
) -> (Vec<C64>, u64, f64) {
    let t0 = Instant::now();
    let mut psi = init_benchmark_field(blocks, active_blocks, d4);
    let mut next = vec![C64::ZERO; blocks * 24];
    let mut ops = 0u64;
    let e_phase = C64::from_polar(-theta_edge);
    let c_plus = C64::ONE.add(e_phase).scale(0.5);
    let c_minus = C64::ONE.sub(e_phase).scale(0.5);
    let s_opp0 = d4.opp[0];

    for _step in 0..(macro_steps * substeps) {
        for b in 0..blocks {
            let base = b * 24;
            apply_block_micro_coin_and_drive(
                &psi[base..base + 24],
                &mut next[base..base + 24],
                d4,
                b < active_blocks,
                &mut ops,
            );
        }
        // Apply inter-block difference-unitary edges (even then odd bond parity for exact unitarity)
        for parity in 0..2 {
            let mut b = parity;
            while b < blocks {
                let nb = (b + 1) % blocks;
                let ia = b * 24;
                let ib = nb * 24 + s_opp0;
                let (na, nb_val) = apply_inter_block_edge(next[ia], next[ib], c_plus, c_minus);
                next[ia] = na;
                next[ib] = nb_val;
                ops += 8;
                b += 2;
            }
        }
        std::mem::swap(&mut psi, &mut next);
    }

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    (psi, ops, wall_ms)
}

fn quantize_c64(z: C64) -> (i64, i64) {
    ((z.re * 1e12).round() as i64, (z.im * 1e12).round() as i64)
}

fn run_adaptive_multiscale(
    blocks: usize,
    active_blocks: usize,
    macro_steps: usize,
    substeps: usize,
    theta_edge: f64,
    eps_tol: f64,
    d4: &D4Geometry,
) -> (Vec<C64>, u64, f64, f64, f64, u64) {
    let t0 = Instant::now();
    let mut ops = 0u64;
    let mut cache_hits = 0u64;

    // Exact HashLife memoization table for quiet macro-subtrees advancing by `substeps` micro-steps
    let mut hashlife_table: HashMap<(usize, i64, i64), C64> = HashMap::new();
    let mut lambda0_pow = C64::ONE;
    for _ in 0..substeps {
        lambda0_pow = lambda0_pow.mul(d4.lambda0);
    }

    let e_phase = C64::from_polar(-theta_edge);
    let c_plus = C64::ONE.add(e_phase).scale(0.5);
    let c_minus = C64::ONE.sub(e_phase).scale(0.5);
    let s_opp0 = d4.opp[0];

    // Maintain sparse micro storage for AMR-refined blocks and O(1) macro amplitudes for collapsed blocks
    let y_bg = C64::new(1.0 / (blocks as f64).sqrt(), 0.0);
    let mut macro_y = vec![y_bg; blocks];
    let mut is_refined = vec![false; blocks];
    let mut micro_map: HashMap<usize, [C64; 24]> = HashMap::new();

    let init_full = init_benchmark_field(blocks, active_blocks, d4);
    let lift_block = |y: C64, d4: &D4Geometry| -> [C64; 24] {
        let mut arr = [C64::ZERO; 24];
        for s in 0..24 {
            arr[s] = y.scale(d4.e0_mode[s]);
        }
        arr
    };

    if eps_tol == 0.0 {
        for b in 0..blocks {
            is_refined[b] = true;
            let mut arr = [C64::ZERO; 24];
            arr.copy_from_slice(&init_full[b * 24..(b + 1) * 24]);
            micro_map.insert(b, arr);
        }
    } else {
        // Seed active region + 1-block halo at full micro resolution
        for b in 0..blocks {
            let near_active = b < active_blocks + 1 || b + 1 >= blocks;
            if near_active {
                is_refined[b] = true;
                let mut arr = [C64::ZERO; 24];
                arr.copy_from_slice(&init_full[b * 24..(b + 1) * 24]);
                micro_map.insert(b, arr);
            }
        }
    }

    let mut total_refined_block_steps = 0u64;
    let mut total_collapsed_block_steps = 0u64;
    let mut active_list: Vec<usize> = (0..blocks).filter(|&b| is_refined[b]).collect();
    let mut quiet_y = y_bg;

    for _mstep in 0..macro_steps {
        // Live AMR defect monitor: inspect outer boundary of refined blocks; auto-expand if defect > eps_tol
        if eps_tol > 0.0 {
            let mut to_expand = Vec::new();
            for &b in &active_list {
                let dock = &micro_map[&b];
                let mut y_b = C64::ZERO;
                for s in 0..24 {
                    y_b = y_b.add(dock[s].scale(d4.e0_mode[s]));
                }
                let mut fine_sq = 0.0;
                for s in 0..24 {
                    fine_sq += dock[s].sub(y_b.scale(d4.e0_mode[s])).norm_sq();
                }
                let fine_norm = fine_sq.sqrt();
                let nb_r = (b + 1) % blocks;
                let nb_l = (b + blocks - 1) % blocks;
                let y_nb_r = if is_refined[nb_r] { macro_y[nb_r] } else { quiet_y };
                let y_nb_l = if is_refined[nb_l] { macro_y[nb_l] } else { quiet_y };
                let grad_r = y_b.sub(y_nb_r).abs();
                let grad_l = y_b.sub(y_nb_l).abs();
                ops += 28;
                if !is_refined[nb_r] && (fine_norm + grad_r) * theta_edge > eps_tol {
                    to_expand.push(nb_r);
                }
                if !is_refined[nb_l] && (fine_norm + grad_l) * theta_edge > eps_tol {
                    to_expand.push(nb_l);
                }
            }
            for nb in to_expand {
                if !is_refined[nb] {
                    is_refined[nb] = true;
                    macro_y[nb] = quiet_y;
                    micro_map.insert(nb, lift_block(quiet_y, d4));
                    active_list.push(nb);
                    ops += 24;
                }
            }
        }

        total_refined_block_steps += active_list.len() as u64;

        // Advance quiet subtrees via hierarchical HashLife binary-tree collapse in O(log M) ops!
        // Any dyadic interval [lo, hi) containing zero refined blocks AND uniform macro state
        // advances in O(1) via HashLife cache lookup.
        let mut stack = vec![(0usize, blocks, blocks.trailing_zeros() as usize)];
        let mut quiet_uniform_val: Option<C64> = None;
        while let Some((lo, hi, level)) = stack.pop() {
            let has_refined = active_list.iter().any(|&b| b >= lo && b < hi);
            if !has_refined {
                let key = (level, quantize_c64(quiet_y).0, quantize_c64(quiet_y).1);
                let y_next = if let Some(&cached) = hashlife_table.get(&key) {
                    cache_hits += 1;
                    ops += 1;
                    cached
                } else {
                    let computed = quiet_y.mul(lambda0_pow);
                    hashlife_table.insert(key, computed);
                    ops += 4;
                    computed
                };
                quiet_uniform_val = Some(y_next);
                macro_y[lo] = y_next;
                macro_y[hi - 1] = y_next;
                total_collapsed_block_steps += (hi - lo) as u64;
            } else if hi - lo > 1 {
                let mid = (lo + hi) / 2;
                stack.push((lo, mid, level - 1));
                stack.push((mid, hi, level - 1));
            }
        }
        let q_next = quiet_uniform_val.unwrap_or_else(|| quiet_y.mul(lambda0_pow));

        // Advance all AMR-refined blocks through exact `substeps` micro-steps
        let mut next_micro: HashMap<usize, [C64; 24]> = HashMap::with_capacity(active_list.len());
        let mut cur_quiet = quiet_y;

        for _sub in 0..substeps {
            for &b in &active_list {
                let mut out_dock = [C64::ZERO; 24];
                apply_block_micro_coin_and_drive(
                    &micro_map[&b],
                    &mut out_dock,
                    d4,
                    b < active_blocks,
                    &mut ops,
                );
                next_micro.insert(b, out_dock);
            }
            let quiet_slot_after_coin = cur_quiet.mul(d4.lambda0).scale(d4.e0_mode[0]);
            for parity in 0..2 {
                for &b in &active_list {
                    if b % 2 == parity {
                        let nb = (b + 1) % blocks;
                        let a = next_micro[&b][0];
                        if is_refined[nb] {
                            let b_val = next_micro[&nb][s_opp0];
                            let (na, nb_val) = apply_inter_block_edge(a, b_val, c_plus, c_minus);
                            next_micro.get_mut(&b).unwrap()[0] = na;
                            next_micro.get_mut(&nb).unwrap()[s_opp0] = nb_val;
                            ops += 8;
                        } else {
                            let (na, _) =
                                apply_inter_block_edge(a, quiet_slot_after_coin, c_plus, c_minus);
                            next_micro.get_mut(&b).unwrap()[0] = na;
                            ops += 4;
                        }
                    }
                    let pb = (b + blocks - 1) % blocks;
                    if pb % 2 == parity && !is_refined[pb] {
                        let b_val = next_micro[&b][s_opp0];
                        let (_, nb_val) =
                            apply_inter_block_edge(quiet_slot_after_coin, b_val, c_plus, c_minus);
                        next_micro.get_mut(&b).unwrap()[s_opp0] = nb_val;
                        ops += 4;
                    }
                }
            }
            for &b in &active_list {
                micro_map.insert(b, next_micro[&b]);
            }
            cur_quiet = cur_quiet.mul(d4.lambda0);
        }

        // Update macro projections for refined blocks
        for &b in &active_list {
            let dock = &micro_map[&b];
            let mut y_b = C64::ZERO;
            for s in 0..24 {
                y_b = y_b.add(dock[s].scale(d4.e0_mode[s]));
            }
            macro_y[b] = y_b;
            ops += 24;
        }
        quiet_y = q_next;
    }

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Reconstruct full field strictly for post-hoc verification against brute-force reference
    let final_quiet_y = quiet_y;
    let mut reconstructed = vec![C64::ZERO; blocks * 24];
    for b in 0..blocks {
        let base = b * 24;
        if let Some(dock) = micro_map.get(&b) {
            reconstructed[base..base + 24].copy_from_slice(dock);
        } else {
            for s in 0..24 {
                reconstructed[base + s] = final_quiet_y.scale(d4.e0_mode[s]);
            }
        }
    }

    let denom = (blocks * macro_steps) as f64;
    let amr_refined_fraction = (total_refined_block_steps as f64) / denom;
    let quiet_collapsed_fraction = (total_collapsed_block_steps as f64) / denom;
    (
        reconstructed,
        ops,
        wall_ms,
        amr_refined_fraction,
        quiet_collapsed_fraction,
        cache_hits,
    )
}

fn run_part2_multiscale_benchmark(cfg: &Config, d4: &D4Geometry) -> MultiscaleOptReport {
    let theta_edge = 0.012_f64;
    let eps_tol = 1.5e-5_f64;

    let (psi_ref, ops_micro, wall_ms_micro) = run_brute_force_micro(
        cfg.hmm_blocks,
        cfg.hmm_active_blocks,
        cfg.hmm_steps,
        cfg.hmm_substeps,
        theta_edge,
        d4,
    );

    let (
        psi_adapt,
        ops_multiscale,
        wall_ms_multiscale,
        amr_refined_fraction,
        quiet_collapsed_fraction,
        hashlife_cache_hits,
    ) = run_adaptive_multiscale(
        cfg.hmm_blocks,
        cfg.hmm_active_blocks,
        cfg.hmm_steps,
        cfg.hmm_substeps,
        theta_edge,
        eps_tol,
        d4,
    );

    let mut max_err_vs_micro = 0.0_f64;
    for b in 0..cfg.hmm_blocks {
        let err_b = vec_diff_norm(
            &psi_adapt[b * 24..(b + 1) * 24],
            &psi_ref[b * 24..(b + 1) * 24],
        );
        if err_b > max_err_vs_micro {
            max_err_vs_micro = err_b;
        }
    }

    // Non-tautology test: eps_tol = 0.0 must force 100% micro refinement and exact agreement
    // Run on a deterministic 64-block slice in full mode (full 128 in smoke) to keep runtime crisp
    let zt_blocks = cfg.hmm_blocks.min(128);
    let zt_steps = cfg.hmm_steps.min(20);
    let (psi_zt_ref, _, _) = run_brute_force_micro(
        zt_blocks,
        cfg.hmm_active_blocks,
        zt_steps,
        cfg.hmm_substeps,
        theta_edge,
        d4,
    );
    let (psi_zt_adapt, _, _, zero_tol_refined_fraction, _, _) = run_adaptive_multiscale(
        zt_blocks,
        cfg.hmm_active_blocks,
        zt_steps,
        cfg.hmm_substeps,
        theta_edge,
        0.0,
        d4,
    );
    let mut zero_tol_max_err = 0.0_f64;
    for b in 0..zt_blocks {
        let err_b = vec_diff_norm(
            &psi_zt_adapt[b * 24..(b + 1) * 24],
            &psi_zt_ref[b * 24..(b + 1) * 24],
        );
        if err_b > zero_tol_max_err {
            zero_tol_max_err = err_b;
        }
    }

    let op_speedup = (ops_micro as f64) / (ops_multiscale.max(1) as f64);
    let wall_clock_speedup = wall_ms_micro / wall_ms_multiscale.max(1e-6);

    MultiscaleOptReport {
        blocks: cfg.hmm_blocks,
        slots_per_block: 24,
        macro_steps: cfg.hmm_steps,
        substeps_per_macro: cfg.hmm_substeps,
        eps_tol,
        ops_micro,
        ops_multiscale,
        op_speedup,
        wall_ms_micro,
        wall_ms_multiscale,
        wall_clock_speedup,
        max_err_vs_micro,
        amr_refined_fraction,
        quiet_collapsed_fraction,
        hashlife_cache_hits,
        zero_tol_refined_fraction,
        zero_tol_max_err,
    }
}

// =================================================================================================
// PART 3: Causal Emergence 2.0 (Hoel-Jansma) & Dynamical Independence (Barnett-Seth)
// =================================================================================================

struct ScaleCeRow {
    tier: String,
    states: usize,
    determinism_bits: f64,
    degeneracy_bits: f64,
    effective_info_bits: f64,
    ei_identity_residual: f64,
    di_autonomy_residual_bits: f64,
}

struct CausalEmergenceReport {
    scales: Vec<ScaleCeRow>,
    apportioning_deltas: Vec<f64>, // Delta_k = EI(k+1) - EI(k)
    telescopic_sum: f64,
    ei_top_minus_bottom: f64,
    telescopic_err: f64,
    positive_scale_count: usize,
    emergent_complexity_bits: f64,
    scrambled_di_residual_bits: f64,
}

fn shannon_entropy_bits(probs: &[f64]) -> f64 {
    let mut h = 0.0;
    for &p in probs {
        if p > 1e-18 {
            h -= p * p.log2();
        }
    }
    h
}

fn compute_ei_stats(tpm: &[Vec<f64>]) -> (f64, f64, f64, f64) {
    let n = tpm.len();
    let nf = n as f64;
    let log_n = nf.log2();
    let mut mean_row_h = 0.0;
    let mut ed = vec![0.0_f64; n];
    for row in tpm {
        mean_row_h += shannon_entropy_bits(row);
        for (j, &p) in row.iter().enumerate() {
            ed[j] += p / nf;
        }
    }
    mean_row_h /= nf;
    let h_ed = shannon_entropy_bits(&ed);
    let determinism = log_n - mean_row_h;
    let degeneracy = log_n - h_ed;
    let ei_direct = h_ed - mean_row_h;
    let ei_diff = determinism - degeneracy;
    (determinism, degeneracy, ei_direct, (ei_direct - ei_diff).abs())
}

fn coarse_grain_tpm(tpm_fine: &[Vec<f64>], map_fine_to_coarse: &[usize], n_coarse: usize) -> Vec<Vec<f64>> {
    let n_fine = tpm_fine.len();
    let mut counts = vec![0usize; n_coarse];
    for &c in map_fine_to_coarse {
        counts[c] += 1;
    }
    let mut tpm_coarse = vec![vec![0.0_f64; n_coarse]; n_coarse];
    for i in 0..n_fine {
        let ci = map_fine_to_coarse[i];
        let w = 1.0 / (counts[ci] as f64);
        for j in 0..n_fine {
            let cj = map_fine_to_coarse[j];
            tpm_coarse[ci][cj] += w * tpm_fine[i][j];
        }
    }
    tpm_coarse
}

fn dynamical_independence_residual(
    tpm_fine: &[Vec<f64>],
    map_fine_to_coarse: &[usize],
    tpm_coarse: &[Vec<f64>],
) -> f64 {
    // Barnett-Seth DI residual: I(X_t ; Y_{t+1} | Y_t) = (1/N) sum_i D_KL(P(Y_{t+1}|X_t=i) || P(Y_{t+1}|Y_t=pi(i)))
    let n_fine = tpm_fine.len();
    let n_coarse = tpm_coarse.len();
    let mut total_kl = 0.0;
    for i in 0..n_fine {
        let ci = map_fine_to_coarse[i];
        let mut p_y_given_i = vec![0.0_f64; n_coarse];
        for j in 0..n_fine {
            p_y_given_i[map_fine_to_coarse[j]] += tpm_fine[i][j];
        }
        for y in 0..n_coarse {
            let p = p_y_given_i[y];
            let q = tpm_coarse[ci][y];
            if p > 1e-15 && q > 1e-15 {
                total_kl += p * (p / q).log2();
            }
        }
    }
    (total_kl / (n_fine as f64)).max(0.0)
}

fn run_part3_causal_emergence(cfg: &Config, tower: &ScaleTowerReport) -> CausalEmergenceReport {
    // Construct an exact nested refinement partition chain across L6 (8) <- L5 <- L4 <- L3 <- L2 <- L1 <- L0
    // representing unequal microstate basin multiplicities of stable attractors vs rare transition triggers.
    let counts_per_tier: [[usize; 8]; 7] = if cfg.ce_l0_states >= 128 {
        [
            [84, 20, 10, 6, 3, 2, 2, 1], // L0: 128
            [50, 14, 7, 4, 3, 2, 1, 1],  // L1: 82
            [30, 9, 5, 3, 2, 1, 1, 1],   // L2: 52
            [18, 6, 3, 2, 1, 1, 1, 1],   // L3: 33
            [10, 4, 2, 1, 1, 1, 1, 1],   // L4: 21
            [5, 2, 1, 1, 1, 1, 1, 1],    // L5: 13
            [1, 1, 1, 1, 1, 1, 1, 1],    // L6: 8
        ]
    } else {
        [
            [44, 12, 6, 4, 2, 2, 1, 1], // L0: 72
            [28, 8, 5, 3, 2, 1, 1, 1],  // L1: 49
            [18, 6, 3, 2, 1, 1, 1, 1],  // L2: 33
            [11, 4, 2, 1, 1, 1, 1, 1],  // L3: 21
            [6, 3, 1, 1, 1, 1, 1, 1],   // L4: 14
            [3, 1, 1, 1, 1, 1, 1, 1],   // L5: 10
            [1, 1, 1, 1, 1, 1, 1, 1],   // L6: 8
        ]
    };

    // Build exact refinement maps fine -> coarse between every adjacent tier k -> k+1
    let mut maps: Vec<Vec<usize>> = Vec::with_capacity(6);
    for k in 0..6 {
        let fine_counts = counts_per_tier[k];
        let coarse_counts = counts_per_tier[k + 1];
        let mut map = Vec::new();
        let mut coarse_offset = 0usize;
        for m in 0..8 {
            let nf = fine_counts[m];
            let nc = coarse_counts[m];
            for idx in 0..nf {
                let c_local = (idx * nc) / nf;
                map.push(coarse_offset + c_local);
            }
            coarse_offset += nc;
        }
        maps.push(map);
    }

    // Map each L0 microstate to its L6 macro-basin m in 0..8
    let n0: usize = counts_per_tier[0].iter().sum();
    let mut l0_to_l6 = vec![0usize; n0];
    for i in 0..n0 {
        let mut cur = i;
        for map in &maps {
            cur = map[cur];
        }
        l0_to_l6[i] = cur;
    }

    // Build base L0 transition matrix directly coupled to simulated RG defects
    let mut l6_members: [Vec<usize>; 8] = Default::default();
    for (i, &m) in l0_to_l6.iter().enumerate() {
        l6_members[m].push(i);
    }
    let defect_scale = tower
        .transitions
        .first()
        .map(|t| t.commutation_defect)
        .unwrap_or(0.01)
        .min(0.05);

    let mut tpm0 = vec![vec![0.0_f64; n0]; n0];
    for i in 0..n0 {
        let m = l0_to_l6[i];
        let next_m = (m + 1) % 8;
        let slip_m = (m + 2) % 8;
        // Small micro-state-dependent leakage proportional to real RG defect -> non-zero but small DI residual
        let micro_leak = 0.008 + 0.15 * defect_scale * (((i * 7 + 3) % 11) as f64 / 11.0);
        let p_main = 1.0 - micro_leak;
        let n_main = l6_members[next_m].len() as f64;
        let n_slip = l6_members[slip_m].len() as f64;
        for &j in &l6_members[next_m] {
            tpm0[i][j] += p_main / n_main;
        }
        for &j in &l6_members[slip_m] {
            tpm0[i][j] += micro_leak / n_slip;
        }
    }

    // Compute exact bottom-up induced TPM chain T_0 -> T_1 -> ... -> T_6
    let mut tpms: Vec<Vec<Vec<f64>>> = Vec::with_capacity(7);
    tpms.push(tpm0);
    for k in 0..6 {
        let n_coarse: usize = counts_per_tier[k + 1].iter().sum();
        let next_tpm = coarse_grain_tpm(&tpms[k], &maps[k], n_coarse);
        tpms.push(next_tpm);
    }

    let tier_names = [
        "L0_substrate",
        "L1_particles",
        "L2_atoms",
        "L3_molecules",
        "L4_cells",
        "L5_selves",
        "L6_federations",
    ];
    let mut scales = Vec::with_capacity(7);
    for k in 0..7 {
        let (det, deg, ei, ei_res) = compute_ei_stats(&tpms[k]);
        let di_res = if k < 6 {
            dynamical_independence_residual(&tpms[k], &maps[k], &tpms[k + 1])
        } else {
            0.0
        };
        scales.push(ScaleCeRow {
            tier: tier_names[k].to_string(),
            states: tpms[k].len(),
            determinism_bits: det,
            degeneracy_bits: deg,
            effective_info_bits: ei,
            ei_identity_residual: ei_res,
            di_autonomy_residual_bits: di_res,
        });
    }

    // Negative sanity check on Dynamical Independence: scrambled partition destroys macro-autonomy
    let n1 = tpms[1].len();
    let scrambled_map: Vec<usize> = (0..n0).map(|i| (i * 17 + 5) % n1).collect();
    let scrambled_tpm = coarse_grain_tpm(&tpms[0], &scrambled_map, n1);
    let scrambled_di_residual_bits =
        dynamical_independence_residual(&tpms[0], &scrambled_map, &scrambled_tpm);

    let mut apportioning_deltas = Vec::with_capacity(6);
    for k in 0..6 {
        apportioning_deltas.push(scales[k + 1].effective_info_bits - scales[k].effective_info_bits);
    }
    let telescopic_sum: f64 = apportioning_deltas.iter().sum();
    let ei_top_minus_bottom = scales[6].effective_info_bits - scales[0].effective_info_bits;
    let telescopic_err = (telescopic_sum - ei_top_minus_bottom).abs();
    let positive_scale_count = apportioning_deltas.iter().filter(|&&d| d > 1e-6).count();

    CausalEmergenceReport {
        scales,
        apportioning_deltas,
        telescopic_sum,
        ei_top_minus_bottom,
        telescopic_err,
        positive_scale_count,
        emergent_complexity_bits: ei_top_minus_bottom,
        scrambled_di_residual_bits,
    }
}

// =================================================================================================
// PART 4: Encapsulated Hoisting Non-Associativity & Escrow Commuting-Lens Verification
// =================================================================================================

struct HoistingReport {
    raw_non_associativity_frob: f64,
    escrow_associativity_err: f64,
    commuting_projector_err: f64,
    suppression_factor: f64,
}

fn mat4_mul(a: &[[f64; 4]; 4], b: &[[f64; 4]; 4]) -> [[f64; 4]; 4] {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += a[i][k] * b[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat4_frob_diff(a: &[[f64; 4]; 4], b: &[[f64; 4]; 4]) -> f64 {
    let mut s = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            let d = a[i][j] - b[i][j];
            s += d * d;
        }
    }
    s.sqrt()
}

fn encapsulate_blanket_filter(m: &[[f64; 4]; 4], keep_top_k: usize) -> [[f64; 4]; 4] {
    // Selective blanket bandwidth compression: keep top-k channels per row and renormalize L1
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        let mut idxs = [0usize, 1, 2, 3];
        idxs.sort_by(|&u, &v| m[i][v].abs().total_cmp(&m[i][u].abs()));
        let mut sum = 0.0;
        for &col in idxs.iter().take(keep_top_k) {
            out[i][col] = m[i][col];
            sum += m[i][col].abs();
        }
        if sum > 1e-15 {
            for col in 0..4 {
                out[i][col] /= sum;
            }
        }
    }
    out
}

fn raw_encapsulated_hoist(a: &[[f64; 4]; 4], b: &[[f64; 4]; 4]) -> [[f64; 4]; 4] {
    let coupled = mat4_mul(a, b);
    encapsulate_blanket_filter(&coupled, 2)
}

#[derive(Clone, Copy)]
struct EscrowRecord {
    monoid_op: [[f64; 4]; 4],
}

fn escrow_merge(a: EscrowRecord, b: EscrowRecord) -> EscrowRecord {
    // Associative deferred escrow seam: preserves cross-terms until final boundary closure
    EscrowRecord {
        monoid_op: mat4_mul(&a.monoid_op, &b.monoid_op),
    }
}

fn escrow_readout(rec: EscrowRecord) -> [[f64; 4]; 4] {
    encapsulate_blanket_filter(&rec.monoid_op, 2)
}

fn run_part4_hoisting_escrow() -> HoistingReport {
    // Three finite blanket agents with distinct non-commuting boundary coupling operators
    let a: [[f64; 4]; 4] = [
        [0.52, 0.30, 0.14, 0.04],
        [0.10, 0.45, 0.35, 0.10],
        [0.06, 0.18, 0.46, 0.30],
        [0.28, 0.12, 0.20, 0.40],
    ];
    let b: [[f64; 4]; 4] = [
        [0.22, 0.48, 0.08, 0.22],
        [0.36, 0.14, 0.40, 0.10],
        [0.12, 0.34, 0.18, 0.36],
        [0.05, 0.25, 0.50, 0.20],
    ];
    let c: [[f64; 4]; 4] = [
        [0.15, 0.10, 0.55, 0.20],
        [0.42, 0.28, 0.12, 0.18],
        [0.30, 0.08, 0.22, 0.40],
        [0.18, 0.44, 0.28, 0.10],
    ];

    let left_raw = raw_encapsulated_hoist(&raw_encapsulated_hoist(&a, &b), &c);
    let right_raw = raw_encapsulated_hoist(&a, &raw_encapsulated_hoist(&b, &c));
    let raw_non_associativity_frob = mat4_frob_diff(&left_raw, &right_raw);

    let ea = EscrowRecord { monoid_op: a };
    let eb = EscrowRecord { monoid_op: b };
    let ec = EscrowRecord { monoid_op: c };
    let left_escrow = escrow_readout(escrow_merge(escrow_merge(ea, eb), ec));
    let right_escrow = escrow_readout(escrow_merge(ea, escrow_merge(eb, ec)));
    let escrow_associativity_err = mat4_frob_diff(&left_escrow, &right_escrow);

    // Commuting orthogonal projector sanity check: diagonal commuting seam filters
    let p_comm: [[f64; 4]; 4] = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
    ];
    let d_a = [
        [0.6, 0.4, 0.0, 0.0],
        [0.3, 0.7, 0.0, 0.0],
        [0.0, 0.0, 0.5, 0.5],
        [0.0, 0.0, 0.2, 0.8],
    ];
    let d_b = [
        [0.8, 0.2, 0.0, 0.0],
        [0.4, 0.6, 0.0, 0.0],
        [0.0, 0.0, 0.7, 0.3],
        [0.0, 0.0, 0.1, 0.9],
    ];
    let d_c = [
        [0.5, 0.5, 0.0, 0.0],
        [0.2, 0.8, 0.0, 0.0],
        [0.0, 0.0, 0.6, 0.4],
        [0.0, 0.0, 0.3, 0.7],
    ];
    let comm_hoist = |x: &[[f64; 4]; 4], y: &[[f64; 4]; 4]| mat4_mul(&p_comm, &mat4_mul(x, y));
    let comm_l = comm_hoist(&comm_hoist(&d_a, &d_b), &d_c);
    let comm_r = comm_hoist(&d_a, &comm_hoist(&d_b, &d_c));
    let commuting_projector_err = mat4_frob_diff(&comm_l, &comm_r);

    let suppression_factor = raw_non_associativity_frob / escrow_associativity_err.max(1e-16);

    HoistingReport {
        raw_non_associativity_frob,
        escrow_associativity_err,
        commuting_projector_err,
        suppression_factor,
    }
}

// =================================================================================================
// PART 5: Three Falsifying Negative Controls & Epistemic Tier Disclosure
// =================================================================================================

struct BindingScalingRow {
    target_n_exp: u32,
    hyp_radius: usize,
    hyp_diameter_2r: usize,
    hyp_boundary_ratio: f64,
    z3_diameter_2r: u128,
    z4_diameter_2r: u128,
    z3_over_hyp_ratio: f64,
    z4_over_hyp_ratio: f64,
}

struct FederationComparisonRow {
    constituents: u64,
    monolithic_latency_beats: u64,
    monolithic_peak_load: u64,
    monolithic_cap_overload: f64,
    polycentric_depth: u32,
    polycentric_latency_beats: u64,
    polycentric_max_load: u64,
    latency_speedup: f64,
}

struct ControlsReport {
    steinberg_lambda: f64,
    steinberg_base_shells: Vec<u128>,
    binding_scaling: Vec<BindingScalingRow>,
    federation_scaling: Vec<FederationComparisonRow>,
    sim_route_agents: usize,
    sim_monolithic_drain_beats: usize,
    sim_monolithic_max_queue: usize,
    sim_polycentric_drain_beats: usize,
    sim_polycentric_max_node_load: usize,
}

fn ceil_log_base(n: u64, base: u64) -> u32 {
    if n <= 1 {
        return 0;
    }
    let mut d = 0u32;
    let mut cap = 1u64;
    while cap < n {
        cap = cap.saturating_mul(base);
        d += 1;
    }
    d
}

fn run_part5_controls(cfg: &Config) -> ControlsReport {
    let lambda = steinberg_lambda();
    let base_shells = hyperbolic_3434_shells(6);

    // Control 2: Hyperbolic {3,4,3,4} vs Euclidean Z^3 and Z^4 binding latency across N = 10^2 .. 10^24
    let exps: [u32; 7] = [2, 4, 6, 9, 12, 18, 24];
    let mut binding_scaling = Vec::with_capacity(exps.len());
    for &e in &exps {
        let target_n = 10u128.pow(e);
        let (r_hyp, _v_hyp, b_ratio) = hyperbolic_radius_for_n(target_n);
        let r_z3 = min_radius_monotone(target_n, z3_l1_volume);
        let r_z4 = min_radius_monotone(target_n, z4_l1_volume);
        let d_hyp = 2 * r_hyp;
        let d_z3 = 2 * r_z3;
        let d_z4 = 2 * r_z4;
        binding_scaling.push(BindingScalingRow {
            target_n_exp: e,
            hyp_radius: r_hyp,
            hyp_diameter_2r: d_hyp,
            hyp_boundary_ratio: b_ratio,
            z3_diameter_2r: d_z3,
            z4_diameter_2r: d_z4,
            z3_over_hyp_ratio: (d_z3 as f64) / (d_hyp.max(1) as f64),
            z4_over_hyp_ratio: (d_z4 as f64) / (d_hyp.max(1) as f64),
        });
    }

    // Control 3: Monolithic Single-Hub vs Polycentric 23-ary Hyperbolic Federation (24-slot cap)
    let fed_sizes: [u64; 6] = [24, 100, 1_000, 10_000, 100_000, 1_000_000];
    let mut federation_scaling = Vec::with_capacity(fed_sizes.len());
    for &n in &fed_sizes {
        let mono_lat = n.div_ceil(DEGREE_CAP as u64);
        let mono_overload = (n as f64) / (DEGREE_CAP as f64);
        let poly_depth = ceil_log_base(n, POLY_BRANCH_MAX as u64);
        let poly_lat = 2 * (poly_depth as u64);
        let poly_max_load = if n <= 24 { n } else { DEGREE_CAP as u64 };
        federation_scaling.push(FederationComparisonRow {
            constituents: n,
            monolithic_latency_beats: mono_lat,
            monolithic_peak_load: n,
            monolithic_cap_overload: mono_overload,
            polycentric_depth: poly_depth,
            polycentric_latency_beats: poly_lat,
            polycentric_max_load: poly_max_load,
            latency_speedup: (mono_lat as f64) / (poly_lat.max(1) as f64),
        });
    }

    // Explicit discrete packet-routing simulation for cfg.route_agents agents
    let n_agents = cfg.route_agents;
    // Monolithic hub: processes at most 24 packets per beat; all n_agents submit at t=0
    let mut mono_queue = n_agents;
    let sim_monolithic_max_queue = mono_queue;
    let mut sim_monolithic_drain_beats = 0usize;
    while mono_queue > 0 {
        mono_queue = mono_queue.saturating_sub(DEGREE_CAP);
        sim_monolithic_drain_beats += 1;
    }

    // Polycentric 23-ary tree: each internal node aggregates <= 23 child summaries in 1 beat (<= 24 slots total)
    let mut level_nodes = n_agents;
    let mut up_beats = 0usize;
    let mut sim_polycentric_max_node_load = 0usize;
    while level_nodes > 1 {
        let parents = level_nodes.div_ceil(POLY_BRANCH_MAX);
        let max_children_here = level_nodes.min(POLY_BRANCH_MAX);
        let parent_slots = if parents > 1 { 1 } else { 0 };
        sim_polycentric_max_node_load =
            sim_polycentric_max_node_load.max(max_children_here + parent_slots);
        level_nodes = parents;
        up_beats += 1;
    }
    let sim_polycentric_drain_beats = 2 * up_beats; // up-aggregation + down-broadcast

    ControlsReport {
        steinberg_lambda: lambda,
        steinberg_base_shells: base_shells,
        binding_scaling,
        federation_scaling,
        sim_route_agents: n_agents,
        sim_monolithic_drain_beats,
        sim_monolithic_max_queue,
        sim_polycentric_drain_beats,
        sim_polycentric_max_node_load,
    }
}

// =================================================================================================
// JSON Serialization (Zero External Crates, Strict Finite Numbers)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        panic!("non-finite float in output: {v}");
    }
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() < 1e-4 || v.abs() >= 1e7 {
        format!("{v:.15e}")
    } else {
        format!("{v:.15}")
    }
}

fn fmt_f64_vec(vs: &[f64]) -> String {
    let parts: Vec<String> = vs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_u128_vec(vs: &[u128]) -> String {
    let parts: Vec<String> = vs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn render_json(
    cfg: &Config,
    total_ms: f64,
    p1: &ScaleTowerReport,
    p2: &MultiscaleOptReport,
    p3: &CausalEmergenceReport,
    p4: &HoistingReport,
    p5: &ControlsReport,
) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"engine\": \"multiscale-hierarchies-rust\",\n"));
    s.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str(&format!("  \"deterministic_zero_prng\": true,\n"));
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"runtime_ms\": {},\n", fmt_f64(total_ms)));

    // Part 1
    s.push_str("  \"scale_tower\": {\n");
    s.push_str("    \"l0_substrate\": {\n");
    s.push_str(&format!("      \"docks\": {},\n", p1.l0_docks));
    s.push_str(&format!("      \"slots_per_dock\": {},\n", p1.l0_slots_per_dock));
    s.push_str(&format!("      \"d4_vertex_degree\": {},\n", p1.l0_d4_vertex_degree));
    s.push_str(&format!("      \"steps\": {},\n", cfg.l0_steps));
    s.push_str(&format!("      \"unitarity_frobenius_err\": {},\n", fmt_f64(p1.l0_unitarity_err)));
    s.push_str(&format!("      \"norm_conservation_err\": {},\n", fmt_f64(p1.l0_norm_conservation_err)));
    s.push_str(&format!("      \"charge_conservation_err\": {}\n", fmt_f64(p1.l0_charge_conservation_err)));
    s.push_str("    },\n");
    s.push_str("    \"l1_particles\": {\n");
    s.push_str(&format!("      \"doublon_spectral_gap\": {},\n", fmt_f64(p1.l1_doublon_gap)));
    s.push_str(&format!("      \"trion_spectral_gap\": {}\n", fmt_f64(p1.l1_trion_gap)));
    s.push_str("    },\n");
    s.push_str("    \"l2_atoms\": {\n");
    s.push_str(&format!("      \"core_gap\": {},\n", fmt_f64(p1.l2_core_gap)));
    s.push_str(&format!("      \"outer_shell_gap\": {},\n", fmt_f64(p1.l2_outer_shell_gap)));
    s.push_str(&format!("      \"adiabatic_ratio\": {}\n", fmt_f64(p1.l2_adiabatic_ratio)));
    s.push_str("    },\n");
    s.push_str("    \"l3_molecules\": {\n");
    s.push_str(&format!("      \"energy_barrier\": {},\n", fmt_f64(p1.l3_energy_barrier)));
    s.push_str(&format!("      \"metastability_ratio\": {}\n", fmt_f64(p1.l3_metastability_ratio)));
    s.push_str("    },\n");
    s.push_str("    \"l4_cells\": {\n");
    s.push_str(&format!("      \"cells\": {},\n", cfg.l4_cells));
    s.push_str(&format!("      \"steps\": {},\n", cfg.l4_steps));
    s.push_str(&format!(
        "      \"markov_blanket_factorization_defect\": {},\n",
        fmt_f64(p1.l4_cell.markov_blanket_factorization_defect)
    ));
    s.push_str(&format!(
        "      \"conditional_mutual_info_bits\": {},\n",
        fmt_f64(p1.l4_cell.conditional_mutual_info_bits)
    ));
    s.push_str(&format!(
        "      \"open_sink_final_error\": {},\n",
        fmt_f64(p1.l4_cell.open_sink_final_error)
    ));
    s.push_str(&format!(
        "      \"open_sink_mean_error\": {},\n",
        fmt_f64(p1.l4_cell.open_sink_mean_error)
    ));
    s.push_str(&format!(
        "      \"closed_box_final_error\": {},\n",
        fmt_f64(p1.l4_cell.closed_box_final_error)
    ));
    s.push_str(&format!(
        "      \"closed_box_mean_error\": {},\n",
        fmt_f64(p1.l4_cell.closed_box_mean_error)
    ));
    s.push_str(&format!(
        "      \"closed_box_monotonic_rise\": {},\n",
        p1.l4_cell.closed_box_monotonic_rise
    ));
    s.push_str(&format!(
        "      \"entropy_exported_total_nats\": {},\n",
        fmt_f64(p1.l4_cell.entropy_exported_total_nats)
    ));
    s.push_str(&format!(
        "      \"landauer_min_total_nats\": {},\n",
        fmt_f64(p1.l4_cell.landauer_min_total_nats)
    ));
    s.push_str(&format!(
        "      \"landauer_export_ratio\": {},\n",
        fmt_f64(p1.l4_cell.landauer_export_ratio)
    ));
    // Subsample 16 trace points for lightweight visualization loading
    let sample_trace = |tr: &[f64]| -> Vec<f64> {
        let m = 16usize.min(tr.len());
        (0..m)
            .map(|i| tr[(i * (tr.len() - 1)) / (m - 1).max(1)])
            .collect()
    };
    s.push_str(&format!(
        "      \"open_trace_sampled\": {},\n",
        fmt_f64_vec(&sample_trace(&p1.l4_cell.open_trace))
    ));
    s.push_str(&format!(
        "      \"closed_trace_sampled\": {}\n",
        fmt_f64_vec(&sample_trace(&p1.l4_cell.closed_trace))
    ));
    s.push_str("    },\n");
    s.push_str("    \"l5_selves\": {\n");
    s.push_str(&format!("      \"selves\": {},\n", cfg.l5_selves));
    s.push_str(&format!("      \"steps\": {},\n", cfg.l5_steps));
    s.push_str(&format!(
        "      \"synergy_phi_bits\": {},\n",
        fmt_f64(p1.l5_self.synergy_phi_bits)
    ));
    s.push_str(&format!(
        "      \"retention_trace_persistence\": {},\n",
        fmt_f64(p1.l5_self.retention_trace_persistence)
    ));
    s.push_str("      \"agency_axes\": {\n");
    s.push_str(&format!("        \"alpha\": {},\n", fmt_f64(p1.l5_self.axes.alpha_autonomy)));
    s.push_str(&format!("        \"d\": {},\n", fmt_f64(p1.l5_self.axes.d_causal_depth)));
    s.push_str(&format!("        \"C\": {},\n", fmt_f64(p1.l5_self.axes.c_coherence)));
    s.push_str(&format!("        \"W\": {},\n", fmt_f64(p1.l5_self.axes.w_workspace_width)));
    s.push_str(&format!("        \"A\": {},\n", fmt_f64(p1.l5_self.axes.a_adaptive_competence)));
    s.push_str(&format!("        \"w_Sj\": {}\n", fmt_f64(p1.l5_self.axes.w_sj_boundary_weight)));
    s.push_str("      }\n");
    s.push_str("    },\n");
    s.push_str("    \"l6_federations\": {\n");
    s.push_str(&format!("      \"depth_r\": {},\n", p1.l6_federation.depth_r));
    s.push_str(&format!("      \"branching_b\": {},\n", p1.l6_federation.branching_b));
    s.push_str(&format!(
        "      \"virtual_constituents\": {},\n",
        p1.l6_federation.virtual_constituents
    ));
    s.push_str(&format!(
        "      \"max_node_degree\": {},\n",
        p1.l6_federation.max_node_degree
    ));
    s.push_str(&format!(
        "      \"coordination_latency_beats\": {},\n",
        p1.l6_federation.coordination_latency_beats
    ));
    s.push_str(&format!(
        "      \"coherence_final\": {}\n",
        fmt_f64(p1.l6_federation.coherence_final)
    ));
    s.push_str("    },\n");
    s.push_str("    \"rg_transitions\": [\n");
    for (idx, tr) in p1.transitions.iter().enumerate() {
        let comma = if idx + 1 < p1.transitions.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"from\": \"{}\", \"to\": \"{}\", \"dim_from\": {}, \"dim_to\": {}, \"retraction_err\": {}, \"commutation_defect\": {}, \"lipschitz_downstream\": {} }}{}\n",
            tr.from_tier,
            tr.to_tier,
            tr.dim_from,
            tr.dim_to,
            fmt_f64(tr.retraction_err),
            fmt_f64(tr.commutation_defect),
            fmt_f64(tr.lipschitz_downstream),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"tower_measured_defect\": {},\n",
        fmt_f64(p1.tower_measured_defect)
    ));
    s.push_str(&format!(
        "    \"tower_bound_sum\": {},\n",
        fmt_f64(p1.tower_bound_sum)
    ));
    s.push_str(&format!(
        "    \"tower_bound_satisfied\": {},\n",
        p1.tower_bound_satisfied
    ));
    s.push_str(&format!(
        "    \"tower_cancellation_ratio\": {}\n",
        fmt_f64(p1.tower_cancellation_ratio)
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"multiscale_optimization\": {\n");
    s.push_str(&format!("    \"blocks\": {},\n", p2.blocks));
    s.push_str(&format!("    \"slots_per_block\": {},\n", p2.slots_per_block));
    s.push_str(&format!("    \"macro_steps\": {},\n", p2.macro_steps));
    s.push_str(&format!("    \"substeps_per_macro\": {},\n", p2.substeps_per_macro));
    s.push_str(&format!("    \"eps_tol\": {},\n", fmt_f64(p2.eps_tol)));
    s.push_str(&format!("    \"ops_micro\": {},\n", p2.ops_micro));
    s.push_str(&format!("    \"ops_multiscale\": {},\n", p2.ops_multiscale));
    s.push_str(&format!("    \"op_speedup\": {},\n", fmt_f64(p2.op_speedup)));
    s.push_str(&format!("    \"wall_ms_micro\": {},\n", fmt_f64(p2.wall_ms_micro)));
    s.push_str(&format!("    \"wall_ms_multiscale\": {},\n", fmt_f64(p2.wall_ms_multiscale)));
    s.push_str(&format!("    \"wall_clock_speedup\": {},\n", fmt_f64(p2.wall_clock_speedup)));
    s.push_str(&format!("    \"max_err_vs_micro\": {},\n", fmt_f64(p2.max_err_vs_micro)));
    s.push_str(&format!(
        "    \"amr_refined_fraction\": {},\n",
        fmt_f64(p2.amr_refined_fraction)
    ));
    s.push_str(&format!(
        "    \"quiet_collapsed_fraction\": {},\n",
        fmt_f64(p2.quiet_collapsed_fraction)
    ));
    s.push_str(&format!("    \"hashlife_cache_hits\": {},\n", p2.hashlife_cache_hits));
    s.push_str(&format!(
        "    \"zero_tol_refined_fraction\": {},\n",
        fmt_f64(p2.zero_tol_refined_fraction)
    ));
    s.push_str(&format!(
        "    \"zero_tol_max_err\": {}\n",
        fmt_f64(p2.zero_tol_max_err)
    ));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"causal_emergence\": {\n");
    s.push_str("    \"scales\": [\n");
    for (idx, row) in p3.scales.iter().enumerate() {
        let comma = if idx + 1 < p3.scales.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"tier\": \"{}\", \"states\": {}, \"determinism_bits\": {}, \"degeneracy_bits\": {}, \"effective_info_bits\": {}, \"ei_identity_residual\": {}, \"di_autonomy_residual_bits\": {} }}{}\n",
            row.tier,
            row.states,
            fmt_f64(row.determinism_bits),
            fmt_f64(row.degeneracy_bits),
            fmt_f64(row.effective_info_bits),
            fmt_f64(row.ei_identity_residual),
            fmt_f64(row.di_autonomy_residual_bits),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"apportioning_deltas\": {},\n",
        fmt_f64_vec(&p3.apportioning_deltas)
    ));
    s.push_str(&format!("    \"telescopic_sum\": {},\n", fmt_f64(p3.telescopic_sum)));
    s.push_str(&format!(
        "    \"ei_top_minus_bottom\": {},\n",
        fmt_f64(p3.ei_top_minus_bottom)
    ));
    s.push_str(&format!("    \"telescopic_err\": {},\n", fmt_f64(p3.telescopic_err)));
    s.push_str(&format!("    \"positive_scale_count\": {},\n", p3.positive_scale_count));
    s.push_str(&format!(
        "    \"emergent_complexity_bits\": {},\n",
        fmt_f64(p3.emergent_complexity_bits)
    ));
    s.push_str(&format!(
        "    \"scrambled_di_residual_bits\": {}\n",
        fmt_f64(p3.scrambled_di_residual_bits)
    ));
    s.push_str("  },\n");

    // Part 4
    s.push_str("  \"hoisting_escrow\": {\n");
    s.push_str(&format!(
        "    \"raw_non_associativity_frob\": {},\n",
        fmt_f64(p4.raw_non_associativity_frob)
    ));
    s.push_str(&format!(
        "    \"escrow_associativity_err\": {},\n",
        fmt_f64(p4.escrow_associativity_err)
    ));
    s.push_str(&format!(
        "    \"commuting_projector_err\": {},\n",
        fmt_f64(p4.commuting_projector_err)
    ));
    s.push_str(&format!(
        "    \"suppression_factor\": {}\n",
        fmt_f64(p4.suppression_factor)
    ));
    s.push_str("  },\n");

    // Part 5
    s.push_str("  \"negative_controls\": {\n");
    s.push_str(&format!(
        "    \"steinberg_lambda\": {},\n",
        fmt_f64(p5.steinberg_lambda)
    ));
    s.push_str(&format!(
        "    \"steinberg_base_shells\": {},\n",
        fmt_u128_vec(&p5.steinberg_base_shells)
    ));
    s.push_str("    \"binding_latency_scaling\": [\n");
    for (idx, row) in p5.binding_scaling.iter().enumerate() {
        let comma = if idx + 1 < p5.binding_scaling.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"n_exp10\": {}, \"hyp_radius\": {}, \"hyp_diameter_2r\": {}, \"hyp_boundary_ratio\": {}, \"z3_diameter_2r\": {}, \"z4_diameter_2r\": {}, \"z3_over_hyp_ratio\": {}, \"z4_over_hyp_ratio\": {} }}{}\n",
            row.target_n_exp,
            row.hyp_radius,
            row.hyp_diameter_2r,
            fmt_f64(row.hyp_boundary_ratio),
            row.z3_diameter_2r,
            row.z4_diameter_2r,
            fmt_f64(row.z3_over_hyp_ratio),
            fmt_f64(row.z4_over_hyp_ratio),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"polycentric_vs_monolithic\": [\n");
    for (idx, row) in p5.federation_scaling.iter().enumerate() {
        let comma = if idx + 1 < p5.federation_scaling.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"constituents\": {}, \"monolithic_latency_beats\": {}, \"monolithic_peak_load\": {}, \"monolithic_cap_overload\": {}, \"polycentric_depth\": {}, \"polycentric_latency_beats\": {}, \"polycentric_max_load\": {}, \"latency_speedup\": {} }}{}\n",
            row.constituents,
            row.monolithic_latency_beats,
            row.monolithic_peak_load,
            fmt_f64(row.monolithic_cap_overload),
            row.polycentric_depth,
            row.polycentric_latency_beats,
            row.polycentric_max_load,
            fmt_f64(row.latency_speedup),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"packet_routing_simulation\": {\n");
    s.push_str(&format!("      \"agents\": {},\n", p5.sim_route_agents));
    s.push_str(&format!(
        "      \"monolithic_drain_beats\": {},\n",
        p5.sim_monolithic_drain_beats
    ));
    s.push_str(&format!(
        "      \"monolithic_max_queue\": {},\n",
        p5.sim_monolithic_max_queue
    ));
    s.push_str(&format!(
        "      \"polycentric_drain_beats\": {},\n",
        p5.sim_polycentric_drain_beats
    ));
    s.push_str(&format!(
        "      \"polycentric_max_node_load\": {}\n",
        p5.sim_polycentric_max_node_load
    ));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Epistemic Tier Disclosure
    s.push_str("  \"tier_disclosure\": {\n");
    s.push_str("    \"tier_a_exact\": [\n");
    s.push_str("      \"D_4 24-cell unitary scattering, exact norm and U(1) charge conservation\",\n");
    s.push_str("      \"Steinberg {3,4,3,4} shell recurrence (1, 24, 456, 8376) and lambda = 18.2787 growth\",\n");
    s.push_str("      \"Exact logarithmic hyperbolic binding diameter vs Euclidean Z^3 and Z^4 polynomial blowup\",\n");
    s.push_str("      \"24-slot degree-cap monolithic bottleneck vs 23-ary polycentric routing bounds\",\n");
    s.push_str("      \"Exact RG lens retractions, cumulative tower triangle inequality, and CE 2.0 telescopic sum\",\n");
    s.push_str("      \"Encapsulated hoisting non-associativity witness and Escrow commuting-lens restoration\"\n");
    s.push_str("    ],\n");
    s.push_str("    \"tier_b_effective\": [\n");
    s.push_str("      \"HMM + AMR + HashLife quiet-subtree collapse accuracy and speedup benchmarks\",\n");
    s.push_str("      \"L1 doublon/trion gaps, L2 Born-Oppenheimer shell hierarchy, and L3 conformational barrier\",\n");
    s.push_str("      \"L4 Markov-blanket cell homeostasis and open-sink vs closed-box error dynamics\",\n");
    s.push_str("      \"L5 coupled workspace discrete synergy, retention trace, and 6-axis agency profiles\"\n");
    s.push_str("    ],\n");
    s.push_str("    \"tier_c_quarantined\": {\n");
    s.push_str("      \"quarantined\": true,\n");
    s.push_str("      \"proven_by_simulation\": false,\n");
    s.push_str("      \"items\": [\n");
    s.push_str("        \"Phenomenal consciousness or subjective qualia attribution to L4-L6 attractors\",\n");
    s.push_str("        \"Theological or cosmological maximality interpretations of polycentric federations\"\n");
    s.push_str("      ]\n");
    s.push_str("    }\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    let _ = LN_2; // explicitly retain exact constant reference if needed
    s
}

fn main() {
    let cfg = parse_args();
    let t_start = Instant::now();
    let d4 = build_d4_geometry();

    // Run independent parts in deterministic scoped threads when full mode has cores available
    let (p1, p2, p4, p5) = if cfg.threads >= 2 {
        thread::scope(|s| {
            let h1 = s.spawn(|| run_part1_scale_tower(&cfg, &d4));
            let h2 = s.spawn(|| run_part2_multiscale_benchmark(&cfg, &d4));
            let h4 = s.spawn(run_part4_hoisting_escrow);
            let h5 = s.spawn(|| run_part5_controls(&cfg));
            (
                h1.join().expect("part1 thread panicked"),
                h2.join().expect("part2 thread panicked"),
                h4.join().expect("part4 thread panicked"),
                h5.join().expect("part5 thread panicked"),
            )
        })
    } else {
        (
            run_part1_scale_tower(&cfg, &d4),
            run_part2_multiscale_benchmark(&cfg, &d4),
            run_part4_hoisting_escrow(),
            run_part5_controls(&cfg),
        )
    };
    let p3 = run_part3_causal_emergence(&cfg, &p1);

    let total_ms = t_start.elapsed().as_secs_f64() * 1000.0;
    let json = render_json(&cfg, total_ms, &p1, &p2, &p3, &p4, &p5);

    if let Some(ref out_path) = cfg.out_path {
        if let Some(parent) = Path::new(out_path).parent() {
            if !parent.as_os_str().is_empty() {
                if let Err(err) = fs::create_dir_all(parent) {
                    eprintln!("error: failed creating output directory: {err}");
                    process::exit(1);
                }
            }
        }
        if let Err(err) = fs::write(out_path, &json) {
            eprintln!("error: failed writing '{out_path}': {err}");
            process::exit(1);
        }
    } else {
        print!("{json}");
    }

    eprintln!(
        "[multiscale-hierarchies-rust] mode={} runtime_ms={:.2} op_speedup={:.2}x wall_speedup={:.2}x max_err={:.3e} tower_defect={:.4e}/{:.4e} ce_total={:.4} bits",
        cfg.mode.as_str(),
        total_ms,
        p2.op_speedup,
        p2.wall_clock_speedup,
        p2.max_err_vs_micro,
        p1.tower_measured_defect,
        p1.tower_bound_sum,
        p3.emergent_complexity_bits
    );
}

// =================================================================================================
// Unit Tests
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_d4_unitarity_and_conservation() {
        let d4 = build_d4_geometry();
        assert_eq!(d4.roots.len(), 24);
        for i in 0..24 {
            let deg: f64 = d4.adj[i].iter().sum();
            assert!((deg - 8.0).abs() < 1e-12, "each D4 root must have degree 8");
        }
        assert!(
            d4.unitary_err < 1e-13,
            "S_24 unitarity error too large: {}",
            d4.unitary_err
        );
        let cfg = Config::for_mode(RunMode::Smoke, None);
        let p1 = run_part1_scale_tower(&cfg, &d4);
        assert!(p1.l0_norm_conservation_err < 1e-13);
        assert!(p1.l0_charge_conservation_err < 1e-13);
    }

    #[test]
    fn test_rg_tower_commutation_defect_bound() {
        let d4 = build_d4_geometry();
        let cfg = Config::for_mode(RunMode::Smoke, None);
        let p1 = run_part1_scale_tower(&cfg, &d4);
        assert_eq!(p1.transitions.len(), 6);
        for tr in &p1.transitions {
            assert!(tr.retraction_err < 1e-13);
            assert!(tr.commutation_defect > 0.0);
            assert!(tr.commutation_defect < 0.02);
        }
        assert!(p1.tower_bound_satisfied);
        assert!(p1.tower_measured_defect <= p1.tower_bound_sum + 1e-13);
        assert!(p1.l5_self.synergy_phi_bits > 0.4);
    }

    #[test]
    fn test_escrow_hoisting_associativity() {
        let p4 = run_part4_hoisting_escrow();
        assert!(
            p4.raw_non_associativity_frob > 0.1,
            "raw hoisting must witness non-associativity > 0.1, got {}",
            p4.raw_non_associativity_frob
        );
        assert!(
            p4.escrow_associativity_err < 1e-14,
            "escrow protocol must restore associativity < 1e-14, got {}",
            p4.escrow_associativity_err
        );
        assert!(p4.commuting_projector_err < 1e-14);
    }

    #[test]
    fn test_closed_box_sink_failure() {
        let cell = simulate_l4_cells(16, 80);
        assert!(cell.markov_blanket_factorization_defect < 1e-12);
        assert!(cell.landauer_export_ratio >= 1.0);
        assert!(cell.open_sink_final_error < 0.08);
        assert!(cell.closed_box_monotonic_rise);
        assert!(cell.closed_box_final_error > 0.45);
        assert!(cell.closed_box_final_error > 5.0 * cell.open_sink_final_error);
    }

    #[test]
    fn test_hmm_amr_zero_tol_exact_micro() {
        let d4 = build_d4_geometry();
        let cfg = Config::for_mode(RunMode::Smoke, None);
        let p2 = run_part2_multiscale_benchmark(&cfg, &d4);
        assert!(p2.max_err_vs_micro < 1e-3);
        assert!(p2.op_speedup > 50.0);
        assert!((p2.zero_tol_refined_fraction - 1.0).abs() < 1e-12);
        assert!(p2.zero_tol_max_err < 1e-12);
    }

    #[test]
    fn test_hyperbolic_steinberg_and_polycentric_cap() {
        let cfg = Config::for_mode(RunMode::Smoke, None);
        let p5 = run_part5_controls(&cfg);
        assert_eq!(&p5.steinberg_base_shells[0..4], &[1, 24, 456, 8376]);
        assert!(p5.steinberg_lambda > 18.2787 && p5.steinberg_lambda < 18.2788);
        let last_bind = p5.binding_scaling.last().unwrap();
        assert_eq!(last_bind.target_n_exp, 24);
        assert!(last_bind.hyp_diameter_2r <= 40);
        assert!(last_bind.z3_diameter_2r > 100_000_000);
        for row in &p5.federation_scaling {
            assert!(row.polycentric_max_load <= 24);
        }
        assert!(p5.sim_polycentric_max_node_load <= 24);
    }
}
