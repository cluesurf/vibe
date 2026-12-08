// =================================================================================================
// Local Negative-Correlation W(F_4) Lorentz Balancing & Finite-Range Horizon Walls
// Zero External Dependencies (Rust std only), 100% Deterministic
//
//   Part 1: Local 12-Bit Urn-Depletion (Cycle-Without-Replacement) vs i.i.d. & Dwell-Jitter Control
//     - Exact L=8 1-loop Yukawa-QED full 4x4 kinetic tensors C_{mu nu}^{(f)} across all 12 W(F_4)
//       frames diagonalized with exact 4x4 real symmetric Jacobi eigensolver (zero blind spots)
//     - Exact exhaustive 4096-subset census proving universal worst-case ||sum_{f in S} Q_f||_F^2 = 3
//       and random-phase expectation E[||avg_T||_F^2] = (13/8) / T^2
//     - Local 12-bit urn breaks O(T^{-1/2}) barrier to O(1/T) without any global clock, cutting the
//       Crab synchrotron horizon from ~1.53e22 (mean) / ~1.62e22 (RMS) down to ~2.53e11 (mean) /
//       ~2.58e11 (RMS) (>6e10x compression)
//     - Candid negative control: continuous-time Exp(1) dwell-weighted local urn restores O(T^{-1/2})
//       with a 2x variance cut vs Poisson i.i.d. dwell, proving bounded step duration is also needed.
//
//   Part 2: Local Antipodal-Triality Feedback Scheduler (Markov Negative Dependence)
//     - Exact W(F_4) eigenspace identity (P Q)_f = (p_same - p_orth) Q_f, proving rho >= -1/3 and
//       1-step variance reduction floor (1 + rho)/(1 - rho) >= 1/2
//     - Uniform no-repeat (rho = -1/11), antipodal-triality (rho = -0.30, -0.325), LRU-6 exclusion,
//       and sticky positive-correlation negative control (rho = +0.64 -> 41/9 = 4.556x blowup)
//     - Proves every fixed-memory Markov chain preserves O(T^{-1/2}) scaling with a reduced prefactor.
//
//   Part 3: Local Spatial-Coupled 24-Neighbor Anti-Correlation on 4D D_4 Lattice
//     - Exact periodic 4D D_4 torus (L=4, M=128 docks, 24 distinct neighbors per dock)
//     - Multi-dock spacelike independence (1/M spatial variance reduction, joint 1/(M T^2) with urn)
//     - Part 3B: sequential in-place random-order asynchronous Glauber 1-hop 24-neighbor Boltzmann
//       anti-ferromagnetic sweeps across beta values, sub-patch boundary-to-volume causal floor,
//       combined 1-hop + local 12-bit urn, and synchronous parallel ping-pong diagnostic
//     - Part 3C: parallel t-1 neighbor-tag 4D D_4 (L=6, 648 docks) causal-cone zero-leakage audit.
//
//   Part 4: Local Low-Discrepancy Golden/Triality Weyl Sequence (Deterministic Irrational Clock)
//     - Per-dock deterministic irrational step mod 1 (zero PRNGs, arbitrary unsynchronized phases):
//       golden (phi^-1), silver (sqrt(2)-1), golden-triality stratified, and rational 1/4 control
//     - Demonstrates Ostrowski O((log T)/T) decay vs i.i.d. O(T^{-1/2}) and exact urn O(1/T).
//
//   Part 5: Static Local Rate-Bias Negative Control & Remaining B-41 Walls
//     - w_0 = 1/12 + eps, w_{f>0} = 1/12 - eps/11 proves exact Frobenius squared floor (108/121) eps^2
//       and eigenvalue spread (12/11) eps that NO O(1/T) urn cancellation can erase
//     - Imposes symmetry-protection floor |eps_bias| <= (11/12) * delta_sync ~ 8.32e-12.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

const TWO_PI: f64 = 2.0 * PI;
const ALPHA_QED: f64 = 1.0 / 137.035_999_177;
const CRAB_LIMIT_SYNC: f64 = 1.09e-14;
const CRAB_LIMIT_STRICT: f64 = 1.0e-15;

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
    out_path: String,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<String> = None;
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
                out_path = Some(args[i].clone());
            }
            other => {
                eprintln!("error: unsupported flag '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    CliConfig { mode, out_path }
}

// =================================================================================================
// 0. DETERMINISTIC SPLITMIX64 & LINEAR REGRESSION HELPERS
// =================================================================================================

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

    #[inline]
    fn next_exp1(&mut self) -> f64 {
        let u = (1.0 - self.next_f64()).max(1e-16);
        -u.ln()
    }
}

/// Strictly local 12-bit urn-depletion scheduler (zero global clock, 12 bits of local state).
#[derive(Clone, Copy, Debug)]
struct LocalUrn12 {
    mask: u16,
}

impl LocalUrn12 {
    fn new() -> Self {
        Self { mask: 0x0FFF }
    }

    /// Advance by `phase` ticks to initialize an arbitrary unsynchronized local cycle phase.
    fn advance_phase(&mut self, phase: usize, rng: &mut SplitMix64) {
        for _ in 0..phase {
            let _ = self.draw_uniform(rng);
        }
    }

    #[inline]
    fn draw_uniform(&mut self, rng: &mut SplitMix64) -> usize {
        if self.mask == 0 {
            self.mask = 0x0FFF;
        }
        let rem = self.mask.count_ones() as usize;
        let pick = rng.next_usize(rem);
        let mut seen = 0usize;
        for f in 0..12 {
            if (self.mask & (1u16 << f)) != 0 {
                if seen == pick {
                    self.mask &= !(1u16 << f);
                    return f;
                }
                seen += 1;
            }
        }
        unreachable!("nonempty 12-bit mask must yield a frame");
    }

    /// Draw among remaining unused frames using local Boltzmann weights `scores[f]`.
    #[inline]
    fn draw_weighted(&mut self, scores: &[f64; 12], beta: f64, rng: &mut SplitMix64) -> usize {
        if self.mask == 0 {
            self.mask = 0x0FFF;
        }
        let mut min_s = f64::INFINITY;
        for f in 0..12 {
            if (self.mask & (1u16 << f)) != 0 && scores[f] < min_s {
                min_s = scores[f];
            }
        }
        let mut w_sum = 0.0_f64;
        let mut weights = [0.0_f64; 12];
        for f in 0..12 {
            if (self.mask & (1u16 << f)) != 0 {
                let w = (-beta * (scores[f] - min_s)).exp();
                weights[f] = w;
                w_sum += w;
            }
        }
        let mut r = rng.next_f64() * w_sum;
        let mut chosen = 11usize;
        for f in 0..12 {
            if (self.mask & (1u16 << f)) != 0 {
                chosen = f;
                if r <= weights[f] {
                    break;
                }
                r -= weights[f];
            }
        }
        self.mask &= !(1u16 << chosen);
        chosen
    }
}

fn linear_regression_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let xm = xs.iter().sum::<f64>() / n;
    let ym = ys.iter().sum::<f64>() / n;
    let cov: f64 = xs.iter().zip(ys.iter()).map(|(x, y)| (x - xm) * (y - ym)).sum();
    let var: f64 = xs.iter().map(|x| (x - xm).powi(2)).sum();
    cov / var
}

fn mean_rms_max(vals: &[f64]) -> (f64, f64, f64) {
    let n = vals.len() as f64;
    let mut sum = 0.0;
    let mut sq = 0.0;
    let mut mx = 0.0_f64;
    for &v in vals {
        sum += v;
        sq += v * v;
        if v > mx {
            mx = v;
        }
    }
    (sum / n, (sq / n).sqrt(), mx)
}

// =================================================================================================
// 1. EXACT 12-FRAME W(F_4) 1-LOOP YUKAWA-QED TENSORS & 4x4 SYMMETRIC JACOBI EIGENSOLVER
// =================================================================================================

fn eval_sliced_d3_disp(axis: usize, p: [f64; 4]) -> ([f64; 4], f64) {
    let mut s = [0.0; 4];
    let k_ax = p[axis];
    s[axis] = k_ax.sin();
    let mut lap = 2.0 * (1.0 - k_ax.cos());
    let mut sp = [0usize; 3];
    let mut idx = 0;
    for mu in 0..4 {
        if mu != axis {
            sp[idx] = mu;
            idx += 1;
        }
    }
    for a in 0..3 {
        for b in (a + 1)..3 {
            let ia = sp[a];
            let ib = sp[b];
            let dp = p[ia] + p[ib];
            let dm = p[ia] - p[ib];
            let sp_sin = dp.sin();
            let sm_sin = dm.sin();
            s[ia] += 0.25 * (sp_sin + sm_sin);
            s[ib] += 0.25 * (sp_sin - sm_sin);
            lap += 0.5 * ((1.0 - dp.cos()) + (1.0 - dm.cos()));
        }
    }
    (s, lap)
}

fn apply_triality(tri: usize, p: [f64; 4]) -> [f64; 4] {
    match tri {
        0 => p,
        1 => [
            0.5 * (p[0] + p[1] + p[2] + p[3]),
            0.5 * (p[0] - p[1] + p[2] - p[3]),
            0.5 * (p[0] + p[1] - p[2] - p[3]),
            0.5 * (p[0] - p[1] - p[2] + p[3]),
        ],
        _ => [
            0.5 * (p[0] + p[1] + p[2] - p[3]),
            0.5 * (p[0] - p[1] + p[2] + p[3]),
            0.5 * (p[0] + p[1] - p[2] + p[3]),
            0.5 * (p[0] - p[1] - p[2] - p[3]),
        ],
    }
}

fn apply_triality_t(tri: usize, p: [f64; 4]) -> [f64; 4] {
    match tri {
        0 => p,
        1 => apply_triality(1, p),
        _ => [
            0.5 * (p[0] + p[1] + p[2] + p[3]),
            0.5 * (p[0] - p[1] + p[2] - p[3]),
            0.5 * (p[0] + p[1] - p[2] - p[3]),
            0.5 * (-p[0] + p[1] + p[2] - p[3]),
        ],
    }
}

fn frame_slicing_unit_vec(frame_idx: usize) -> [f64; 4] {
    let tri = frame_idx / 4;
    let axis = frame_idx % 4;
    let mut e = [0.0; 4];
    e[axis] = 1.0;
    apply_triality_t(tri, e)
}

/// Exact Frobenius inner product <Q_a, Q_b>_F between traceless W(F_4) frame quadrupole tensors:
///   +3/4 if a == b, -1/4 if same triality and a != b, 0 if distinct trialities.
#[inline]
fn quad_inner(a: usize, b: usize) -> f64 {
    if a == b {
        0.75
    } else if (a / 4) == (b / 4) {
        -0.25
    } else {
        0.0
    }
}

/// Exact 4x4 real symmetric Jacobi diagonalization returning sorted eigenvalues (ascending).
fn jacobi_sym_4(mut m: [[f64; 4]; 4]) -> [f64; 4] {
    for _sweep in 0..64 {
        let mut max_off = 0.0_f64;
        let mut p = 0usize;
        let mut q = 1usize;
        for i in 0..4 {
            for j in (i + 1)..4 {
                let mag = m[i][j].abs();
                if mag > max_off {
                    max_off = mag;
                    p = i;
                    q = j;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        let mpq = m[p][q];
        let diff = m[q][q] - m[p][p];
        let tau = diff / (2.0 * mpq);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;

        let mut next = m;
        for r in 0..4 {
            if r != p && r != q {
                let mrp = m[r][p];
                let mrq = m[r][q];
                let nrp = c * mrp - s * mrq;
                let nrq = s * mrp + c * mrq;
                next[r][p] = nrp;
                next[p][r] = nrp;
                next[r][q] = nrq;
                next[q][r] = nrq;
            }
        }
        next[p][p] = m[p][p] - t * mpq;
        next[q][q] = m[q][q] + t * mpq;
        next[p][q] = 0.0;
        next[q][p] = 0.0;
        m = next;
    }
    let mut evals = [m[0][0], m[1][1], m[2][2], m[3][3]];
    evals.sort_by(|a, b| a.partial_cmp(b).unwrap());
    evals
}

/// Exact 4x4 traceless tensor T(w) - (sum(w)/4) I_4, returning (eigenvalue_spread, frob_sq).
fn eval_traceless_t_metrics(weights: &[f64; 12]) -> (f64, f64) {
    let mut t_mat = [[0.0_f64; 4]; 4];
    let mut w_sum = 0.0_f64;
    for f in 0..12 {
        let w = weights[f];
        w_sum += w;
        let u = frame_slicing_unit_vec(f);
        for mu in 0..4 {
            for nu in 0..4 {
                t_mat[mu][nu] += w * u[mu] * u[nu];
            }
        }
    }
    let iso = 0.25 * w_sum;
    let mut frob_sq = 0.0_f64;
    for mu in 0..4 {
        t_mat[mu][mu] -= iso;
        for nu in 0..4 {
            let v = t_mat[mu][nu];
            frob_sq += v * v;
        }
    }
    let evals = jacobi_sym_4(t_mat);
    (evals[3] - evals[0], frob_sq)
}

#[derive(Clone, Copy, Debug)]
struct FrameOneLoopTensor {
    delta_c_over_g2: f64,
    c_mat: [[f64; 4]; 4],
}

fn triality_matrix(tri: usize) -> [[f64; 4]; 4] {
    let mut r = [[0.0_f64; 4]; 4];
    for col in 0..4 {
        let mut e = [0.0; 4];
        e[col] = 1.0;
        let out = apply_triality(tri, e);
        for row in 0..4 {
            r[row][col] = out[row];
        }
    }
    r
}

fn rotate_mat4_by_triality(tri: usize, m: [[f64; 4]; 4]) -> [[f64; 4]; 4] {
    if tri == 0 {
        return m;
    }
    let r = triality_matrix(tri);
    let mut mr = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += m[i][k] * r[k][j];
            }
            mr[i][j] = s;
        }
    }
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += r[k][i] * mr[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn eval_one_loop_frame(tri: usize, axis: usize, l_size: usize, m0: f64, m_ph: f64) -> FrameOneLoopTensor {
    let n_vol = (l_size * l_size * l_size * l_size) as f64;
    let r_w = 1.0;
    let eps = 5e-3;

    let eval_frame_at = |pf: [f64; 4]| -> ([f64; 4], f64) {
        let mut sig_f = [0.0; 4];
        let mut pi_val = 0.0;
        let step = TWO_PI / (l_size as f64);
        for n3 in 0..l_size {
            let k3 = step * (n3 as f64);
            for n2 in 0..l_size {
                let k2 = step * (n2 as f64);
                for n1 in 0..l_size {
                    let k1 = step * (n1 as f64);
                    for n0 in 0..l_size {
                        let k0 = step * (n0 as f64);
                        let (sk, lap_k) = eval_sliced_d3_disp(axis, [k0, k1, k2, k3]);
                        let mk = m0 + 0.5 * r_w * lap_k;
                        let dfk = sk[0] * sk[0] + sk[1] * sk[1] + sk[2] * sk[2] + sk[3] * sk[3] + mk * mk;
                        let (skp, lap_kp) = eval_sliced_d3_disp(
                            axis,
                            [k0 + pf[0], k1 + pf[1], k2 + pf[2], k3 + pf[3]],
                        );
                        let dg = 1.0 / (lap_kp + m_ph * m_ph);
                        let fac = (2.0 * dg) / dfk;
                        sig_f[0] += fac * sk[0];
                        sig_f[1] += fac * sk[1];
                        sig_f[2] += fac * sk[2];
                        sig_f[3] += fac * sk[3];

                        let mkp = m0 + 0.5 * r_w * lap_kp;
                        let dfkp = skp[0] * skp[0]
                            + skp[1] * skp[1]
                            + skp[2] * skp[2]
                            + skp[3] * skp[3]
                            + mkp * mkp;
                        let dot_s =
                            sk[0] * skp[0] + sk[1] * skp[1] + sk[2] * skp[2] + sk[3] * skp[3];
                        pi_val += (4.0 * (mk * mkp - dot_s)) / (dfk * dfkp);
                    }
                }
            }
        }
        let inv_n = 1.0 / n_vol;
        (
            [
                sig_f[0] * inv_n,
                sig_f[1] * inv_n,
                sig_f[2] * inv_n,
                sig_f[3] * inv_n,
            ],
            pi_val * inv_n,
        )
    };

    let (_, pi0) = eval_frame_at([0.0; 4]);
    let mut zf_frame = [[0.0; 4]; 4];
    let mut zb_frame = [[0.0; 4]; 4];
    for mu in 0..4 {
        let mut pp = [0.0; 4];
        let mut pm = [0.0; 4];
        pp[mu] = eps;
        pm[mu] = -eps;
        let (sp, pip) = eval_frame_at(pp);
        let (sm, pim) = eval_frame_at(pm);
        for nu in 0..4 {
            zf_frame[nu][mu] = (sm[nu] - sp[nu]) / (2.0 * eps);
        }
        zb_frame[mu][mu] = (pip + pim - 2.0 * pi0) / (eps * eps);
    }

    let z_mat = rotate_mat4_by_triality(tri, zf_frame);
    let zb_mat = rotate_mat4_by_triality(tri, zb_frame);
    let mut c_mat = [[0.0; 4]; 4];
    for mu in 0..4 {
        for nu in 0..4 {
            c_mat[mu][nu] = 0.5 * (z_mat[mu][nu] + z_mat[nu][mu]) - 0.5 * zb_mat[mu][nu];
        }
    }
    let evals = jacobi_sym_4(c_mat);
    let delta_c_over_g2 = evals[3] - evals[0];
    FrameOneLoopTensor {
        delta_c_over_g2,
        c_mat,
    }
}

/// Evaluate exact 4x4 traceless symmetric kinetic tensor C(w) = sum_f w_f C^{(f)}, returning
/// (dc_over_g2_spread, t_frob_sq).
fn eval_weighted_dim4(tensors: &[FrameOneLoopTensor; 12], weights: &[f64; 12]) -> (f64, f64) {
    let mut c_sum = [[0.0_f64; 4]; 4];
    for f in 0..12 {
        let w = weights[f];
        if w == 0.0 {
            continue;
        }
        for mu in 0..4 {
            for nu in 0..4 {
                c_sum[mu][nu] += w * tensors[f].c_mat[mu][nu];
            }
        }
    }
    let tr4 = 0.25 * (c_sum[0][0] + c_sum[1][1] + c_sum[2][2] + c_sum[3][3]);
    let mut c_tl = [[0.0_f64; 4]; 4];
    for mu in 0..4 {
        for nu in 0..4 {
            c_tl[mu][nu] = 0.5 * (c_sum[mu][nu] + c_sum[nu][mu]) - if mu == nu { tr4 } else { 0.0 };
        }
    }
    let evals = jacobi_sym_4(c_tl);
    let eig_spread = evals[3] - evals[0];
    let (_, t_frob_sq) = eval_traceless_t_metrics(weights);
    (eig_spread, t_frob_sq)
}

// =================================================================================================
// 2. PART 1: LOCAL 12-BIT URN-DEPLETION VS I.I.D. & EXP(1) DWELL-JITTER CONTROL
// =================================================================================================

struct SubsetCensus {
    n_subsets: usize,
    max_frob_sq: f64,
    max_eig_spread: f64,
    random_phase_mean_frob_sq: f64,
    r6_mean_frob_sq: f64,
}

fn run_subset_census() -> SubsetCensus {
    let mut max_frob_sq = 0.0_f64;
    let mut max_eig_spread = 0.0_f64;
    let mut sum_frob_by_r = [0.0_f64; 13];
    let mut cnt_by_r = [0usize; 13];

    for mask in 0u32..(1u32 << 12) {
        let mut w = [0.0_f64; 12];
        let r = mask.count_ones() as usize;
        for f in 0..12 {
            if (mask & (1u32 << f)) != 0 {
                w[f] = 1.0;
            }
        }
        let (spread, frob_sq) = eval_traceless_t_metrics(&w);
        if frob_sq > max_frob_sq {
            max_frob_sq = frob_sq;
        }
        if spread > max_eig_spread {
            max_eig_spread = spread;
        }
        sum_frob_by_r[r] += frob_sq;
        cnt_by_r[r] += 1;
    }

    let mut random_phase_mean = 0.0_f64;
    for r in 0..12 {
        random_phase_mean += (sum_frob_by_r[r] / (cnt_by_r[r] as f64)) / 12.0;
    }
    let r6_mean_frob_sq = sum_frob_by_r[6] / (cnt_by_r[6] as f64);

    SubsetCensus {
        n_subsets: 1 << 12,
        max_frob_sq,
        max_eig_spread,
        random_phase_mean_frob_sq: random_phase_mean,
        r6_mean_frob_sq,
    }
}

struct HorizonRow {
    t_horizon: usize,
    emp_frob_sq: f64,
    theory_frob_sq: f64,
    frob_ratio: f64,
    max_frob_sq_scaled: f64,
    mean_dc_over_g2: f64,
    rms_dc_over_g2: f64,
    max_dc_over_g2: f64,
}

struct Part1Result {
    n_seeds: usize,
    fixed_oh_dc_over_g2: f64,
    fixed_oh_dc_alpha: f64,
    crab_delta_sync: f64,
    crab_delta_strict: f64,
    single_frame_spread_max_err: f64,
    annealed_12_dc_over_g2: f64,
    subset_census: SubsetCensus,
    iid_rows: Vec<HorizonRow>,
    iid_rms_slope: f64,
    iid_frob_slope: f64,
    iid_t_crab_sync_mean: f64,
    iid_t_crab_sync_rms: f64,
    analytic_iid_t_crab_sync_frob: f64,
    urn_rand_phase_rows: Vec<HorizonRow>,
    urn_rand_phase_rms_slope: f64,
    urn_rand_phase_frob_slope: f64,
    urn_t_crab_sync_mean: f64,
    urn_t_crab_sync_rms: f64,
    analytic_urn_t_crab_sync_frob: f64,
    analytic_urn_t_crab_sync_worst: f64,
    crab_compression_mean: f64,
    crab_compression_rms: f64,
    crab_compression_analytic_frob: f64,
    urn_r6_rows: Vec<HorizonRow>,
    urn_r6_rms_slope: f64,
    urn_exp_dwell_rows: Vec<HorizonRow>,
    urn_exp_dwell_rms_slope: f64,
    urn_exp_dwell_t_crab_sync_rms: f64,
}

fn run_part_1(mode: RunMode, tensors: &[FrameOneLoopTensor; 12], g2_alpha: f64) -> Part1Result {
    let n_seeds = match mode {
        RunMode::Smoke => 64,
        RunMode::Full => 512,
    };
    let fixed_oh_dc_over_g2 = tensors[0].delta_c_over_g2.abs();
    let fixed_oh_dc_alpha = g2_alpha * fixed_oh_dc_over_g2;
    let crab_delta_sync = CRAB_LIMIT_SYNC / fixed_oh_dc_alpha;
    let crab_delta_strict = CRAB_LIMIT_STRICT / fixed_oh_dc_alpha;

    let mut single_frame_spread_max_err = 0.0_f64;
    for f in 0..12 {
        let mut wf = [0.0; 12];
        wf[f] = 1.0;
        let (spread, _) = eval_weighted_dim4(tensors, &wf);
        single_frame_spread_max_err = single_frame_spread_max_err.max((spread - fixed_oh_dc_over_g2).abs());
    }
    let (annealed_12_dc_over_g2, _) = eval_weighted_dim4(tensors, &[1.0 / 12.0; 12]);
    let subset_census = run_subset_census();

    let t_grid = [125usize, 487, 1925, 7687, 30725];
    let t_grid_r6 = [126usize, 486, 1926, 7686, 30726];

    let mut iid_rows = Vec::with_capacity(t_grid.len());
    let mut urn_rand_phase_rows = Vec::with_capacity(t_grid.len());
    let mut urn_exp_dwell_rows = Vec::with_capacity(t_grid.len());

    for &t_h in &t_grid {
        let inv_t = 1.0 / (t_h as f64);

        // 1A. Uniform i.i.d. W(F_4) baseline
        let mut frob_sum = 0.0;
        let mut max_frob = 0.0_f64;
        let mut dcs = Vec::with_capacity(n_seeds);
        for s in 0..n_seeds {
            let mut rng = SplitMix64::new(
                0xB410_1001_0000_0001u64
                    ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15))
                    ^ ((t_h as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9)),
            );
            let mut counts = [0usize; 12];
            for _ in 0..t_h {
                counts[rng.next_usize(12)] += 1;
            }
            let mut w = [0.0; 12];
            for f in 0..12 {
                w[f] = (counts[f] as f64) * inv_t;
            }
            let (dc, frob_sq) = eval_weighted_dim4(tensors, &w);
            frob_sum += frob_sq;
            if frob_sq > max_frob {
                max_frob = frob_sq;
            }
            dcs.push(dc);
        }
        let emp_frob = frob_sum / (n_seeds as f64);
        let th_frob = 0.75 * inv_t;
        let (mean_dc, rms_dc, max_dc) = mean_rms_max(&dcs);
        iid_rows.push(HorizonRow {
            t_horizon: t_h,
            emp_frob_sq: emp_frob,
            theory_frob_sq: th_frob,
            frob_ratio: emp_frob / th_frob,
            max_frob_sq_scaled: max_frob * (t_h as f64),
            mean_dc_over_g2: mean_dc,
            rms_dc_over_g2: rms_dc,
            max_dc_over_g2: max_dc,
        });

        // 1B. Local 12-bit urn-depletion (unsynchronized random initial phase in 0..11)
        let mut urn_frob_sum = 0.0;
        let mut urn_max_frob = 0.0_f64;
        let mut urn_dcs = Vec::with_capacity(n_seeds);
        let mut dwell_frob_sum = 0.0;
        let mut dwell_max_frob = 0.0_f64;
        let mut dwell_dcs = Vec::with_capacity(n_seeds);

        for s in 0..n_seeds {
            let mut rng = SplitMix64::new(
                0xB410_1002_0000_0001u64
                    ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15))
                    ^ ((t_h as u64).wrapping_mul(0x94d0_49bb_1331_11eb)),
            );
            let mut urn = LocalUrn12::new();
            let init_phase = rng.next_usize(12);
            urn.advance_phase(init_phase, &mut rng);

            let mut counts = [0usize; 12];
            let mut dwells = [0.0_f64; 12];
            let mut dwell_total = 0.0_f64;
            for _ in 0..t_h {
                let f = urn.draw_uniform(&mut rng);
                counts[f] += 1;
                let dt = rng.next_exp1();
                dwells[f] += dt;
                dwell_total += dt;
            }
            let mut w_cnt = [0.0; 12];
            let mut w_dw = [0.0; 12];
            for f in 0..12 {
                w_cnt[f] = (counts[f] as f64) * inv_t;
                w_dw[f] = dwells[f] / dwell_total;
            }
            let (dc_c, frob_c) = eval_weighted_dim4(tensors, &w_cnt);
            urn_frob_sum += frob_c;
            if frob_c > urn_max_frob {
                urn_max_frob = frob_c;
            }
            urn_dcs.push(dc_c);

            let (dc_d, frob_d) = eval_weighted_dim4(tensors, &w_dw);
            dwell_frob_sum += frob_d;
            if frob_d > dwell_max_frob {
                dwell_max_frob = frob_d;
            }
            dwell_dcs.push(dc_d);
        }
        let urn_emp_frob = urn_frob_sum / (n_seeds as f64);
        // Unsynchronized observation window [t_0, t_0 + T) crosses TWO independent cycle boundaries
        // (head remainder + tail remainder), giving exact expectation 2 * (13/8) / T^2 = (13/4) / T^2.
        let urn_th_frob = (13.0 / 4.0) * inv_t * inv_t;
        let (u_mean, u_rms, u_max) = mean_rms_max(&urn_dcs);
        urn_rand_phase_rows.push(HorizonRow {
            t_horizon: t_h,
            emp_frob_sq: urn_emp_frob,
            theory_frob_sq: urn_th_frob,
            frob_ratio: urn_emp_frob / urn_th_frob,
            max_frob_sq_scaled: urn_max_frob * (t_h as f64) * (t_h as f64),
            mean_dc_over_g2: u_mean,
            rms_dc_over_g2: u_rms,
            max_dc_over_g2: u_max,
        });

        let dw_emp_frob = dwell_frob_sum / (n_seeds as f64);
        let dw_th_frob = 0.75 * inv_t;
        let (d_mean, d_rms, d_max) = mean_rms_max(&dwell_dcs);
        urn_exp_dwell_rows.push(HorizonRow {
            t_horizon: t_h,
            emp_frob_sq: dw_emp_frob,
            theory_frob_sq: dw_th_frob,
            frob_ratio: dw_emp_frob / dw_th_frob,
            max_frob_sq_scaled: dwell_max_frob * (t_h as f64),
            mean_dc_over_g2: d_mean,
            rms_dc_over_g2: d_rms,
            max_dc_over_g2: d_max,
        });
    }

    // 1C. Local 12-bit urn at worst-case remainder r = 6 (T = 12q + 6, zero initial phase)
    let mut urn_r6_rows = Vec::with_capacity(t_grid_r6.len());
    for &t_h in &t_grid_r6 {
        let inv_t = 1.0 / (t_h as f64);
        let mut frob_sum = 0.0;
        let mut max_frob = 0.0_f64;
        let mut dcs = Vec::with_capacity(n_seeds);
        for s in 0..n_seeds {
            let mut rng = SplitMix64::new(
                0xB410_1003_0000_0001u64
                    ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15))
                    ^ ((t_h as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9)),
            );
            let mut urn = LocalUrn12::new();
            let mut counts = [0usize; 12];
            for _ in 0..t_h {
                counts[urn.draw_uniform(&mut rng)] += 1;
            }
            let mut w = [0.0; 12];
            for f in 0..12 {
                w[f] = (counts[f] as f64) * inv_t;
            }
            let (dc, frob_sq) = eval_weighted_dim4(tensors, &w);
            frob_sum += frob_sq;
            if frob_sq > max_frob {
                max_frob = frob_sq;
            }
            dcs.push(dc);
        }
        let emp_frob = frob_sum / (n_seeds as f64);
        let th_frob = (27.0 / 11.0) * inv_t * inv_t;
        let (mean_dc, rms_dc, max_dc) = mean_rms_max(&dcs);
        urn_r6_rows.push(HorizonRow {
            t_horizon: t_h,
            emp_frob_sq: emp_frob,
            theory_frob_sq: th_frob,
            frob_ratio: emp_frob / th_frob,
            max_frob_sq_scaled: max_frob * (t_h as f64) * (t_h as f64),
            mean_dc_over_g2: mean_dc,
            rms_dc_over_g2: rms_dc,
            max_dc_over_g2: max_dc,
        });
    }

    let log_t: Vec<f64> = t_grid.iter().map(|&t| (t as f64).ln()).collect();
    let iid_rms_slope = linear_regression_slope(
        &log_t,
        &iid_rows.iter().map(|r| r.rms_dc_over_g2.ln()).collect::<Vec<_>>(),
    );
    let iid_frob_slope = linear_regression_slope(
        &log_t,
        &iid_rows.iter().map(|r| r.emp_frob_sq.sqrt().ln()).collect::<Vec<_>>(),
    );
    let urn_rand_phase_rms_slope = linear_regression_slope(
        &log_t,
        &urn_rand_phase_rows.iter().map(|r| r.rms_dc_over_g2.ln()).collect::<Vec<_>>(),
    );
    let urn_rand_phase_frob_slope = linear_regression_slope(
        &log_t,
        &urn_rand_phase_rows.iter().map(|r| r.emp_frob_sq.sqrt().ln()).collect::<Vec<_>>(),
    );
    let log_t_r6: Vec<f64> = t_grid_r6.iter().map(|&t| (t as f64).ln()).collect();
    let urn_r6_rms_slope = linear_regression_slope(
        &log_t_r6,
        &urn_r6_rows.iter().map(|r| r.rms_dc_over_g2.ln()).collect::<Vec<_>>(),
    );
    let urn_exp_dwell_rms_slope = linear_regression_slope(
        &log_t,
        &urn_exp_dwell_rows.iter().map(|r| r.rms_dc_over_g2.ln()).collect::<Vec<_>>(),
    );

    // Extrapolate Crab synchrotron horizons from largest measured T (30725) using exact scaling laws:
    //   i.i.d. & Exp(1) dwell: dc(T) = c / sqrt(T) => T_Crab = T * (g2 * dc(T) / CRAB_LIMIT_SYNC)^2
    //   local 12-bit urn:      dc(T) = c / T       => T_Crab = T * (g2 * dc(T) / CRAB_LIMIT_SYNC)
    let last_iid = iid_rows.last().unwrap();
    let last_urn = urn_rand_phase_rows.last().unwrap();
    let last_dw = urn_exp_dwell_rows.last().unwrap();
    let t_ref = last_iid.t_horizon as f64;

    let iid_t_crab_sync_mean = t_ref * ((g2_alpha * last_iid.mean_dc_over_g2) / CRAB_LIMIT_SYNC).powi(2);
    let iid_t_crab_sync_rms = t_ref * ((g2_alpha * last_iid.rms_dc_over_g2) / CRAB_LIMIT_SYNC).powi(2);
    let analytic_iid_t_crab_sync_frob = 0.75 / (crab_delta_sync * crab_delta_sync);

    let urn_t_crab_sync_mean = t_ref * ((g2_alpha * last_urn.mean_dc_over_g2) / CRAB_LIMIT_SYNC);
    let urn_t_crab_sync_rms = t_ref * ((g2_alpha * last_urn.rms_dc_over_g2) / CRAB_LIMIT_SYNC);
    let analytic_urn_t_crab_sync_frob = (13.0_f64 / 4.0).sqrt() / crab_delta_sync;
    let analytic_urn_t_crab_sync_worst = (2.0 * subset_census.max_eig_spread) / crab_delta_sync;

    let urn_exp_dwell_t_crab_sync_rms =
        t_ref * ((g2_alpha * last_dw.rms_dc_over_g2) / CRAB_LIMIT_SYNC).powi(2);

    Part1Result {
        n_seeds,
        fixed_oh_dc_over_g2,
        fixed_oh_dc_alpha,
        crab_delta_sync,
        crab_delta_strict,
        single_frame_spread_max_err,
        annealed_12_dc_over_g2,
        subset_census,
        iid_rows,
        iid_rms_slope,
        iid_frob_slope,
        iid_t_crab_sync_mean,
        iid_t_crab_sync_rms,
        analytic_iid_t_crab_sync_frob,
        urn_rand_phase_rows,
        urn_rand_phase_rms_slope,
        urn_rand_phase_frob_slope,
        urn_t_crab_sync_mean,
        urn_t_crab_sync_rms,
        analytic_urn_t_crab_sync_frob,
        analytic_urn_t_crab_sync_worst,
        crab_compression_mean: iid_t_crab_sync_mean / urn_t_crab_sync_mean,
        crab_compression_rms: iid_t_crab_sync_rms / urn_t_crab_sync_rms,
        crab_compression_analytic_frob: analytic_iid_t_crab_sync_frob / analytic_urn_t_crab_sync_frob,
        urn_r6_rows,
        urn_r6_rms_slope,
        urn_exp_dwell_rows,
        urn_exp_dwell_rms_slope,
        urn_exp_dwell_t_crab_sync_rms,
    }
}

// =================================================================================================
// 3. PART 2: LOCAL ANTIPODAL-TRIALITY MARKOV FEEDBACK SCHEDULER & STICKY POSITIVE CONTROL
// =================================================================================================

struct MarkovSchedulerReport {
    name: &'static str,
    p_same: f64,
    p_orth: f64,
    p_cross: f64,
    rho_exact: f64,
    c_eff_theory: f64,
    emp_lag_corr_1_to_4: [f64; 4],
    theory_lag_corr_1_to_4: [f64; 4],
    emp_c_eff_at_max_t: f64,
    rms_slope: f64,
    frob_slope: f64,
    t_crab_sync_rms: f64,
    rows: Vec<HorizonRow>,
}

struct Part2Result {
    n_seeds: usize,
    markov_floor_rho: f64,
    markov_floor_c_eff: f64,
    schedulers: Vec<MarkovSchedulerReport>,
    lru6_emp_c_eff_at_max_t: f64,
    lru6_rms_slope: f64,
    lru6_t_crab_sync_rms: f64,
    lru6_rows: Vec<HorizonRow>,
}

fn step_triality_markov(curr: usize, p_same: f64, p_orth: f64, rng: &mut SplitMix64) -> usize {
    let u = rng.next_f64();
    if u < p_same {
        return curr;
    }
    let tri = curr / 4;
    let axis = curr % 4;
    let orth_total = 3.0 * p_orth;
    if u < p_same + orth_total {
        let pick = (((u - p_same) / p_orth).floor() as usize).min(2);
        let next_ax = if pick >= axis { pick + 1 } else { pick };
        return tri * 4 + next_ax;
    }
    let cross_total = 1.0 - p_same - orth_total;
    let pick = ((((u - p_same - orth_total) / cross_total) * 8.0).floor() as usize).min(7);
    let other_tri = (tri + 1 + (pick / 4)) % 3;
    let other_ax = pick % 4;
    other_tri * 4 + other_ax
}

fn exact_finite_t_markov_frob_sq(t: usize, rho: f64) -> f64 {
    let tf = t as f64;
    let one_m = 1.0 - rho;
    let num = tf * (1.0 - rho * rho) - 2.0 * rho * (1.0 - rho.powi(t as i32));
    0.75 * (num / (one_m * one_m * tf * tf))
}

fn run_part_2(mode: RunMode, tensors: &[FrameOneLoopTensor; 12], g2_alpha: f64) -> Part2Result {
    let n_seeds = match mode {
        RunMode::Smoke => 64,
        RunMode::Full => 512,
    };
    let t_grid = [125usize, 487, 1925, 7687, 30725];
    let log_t: Vec<f64> = t_grid.iter().map(|&t| (t as f64).ln()).collect();

    let specs: [(&'static str, f64, f64, f64); 4] = [
        ("no_repeat_uniform", 0.0, 1.0 / 11.0, 1.0 / 11.0),
        ("antipodal_triality_030", 0.0, 0.30, 0.0125),
        ("antipodal_triality_0325", 0.0, 0.325, 0.003125),
        ("sticky_positive_control", 0.67, 0.03, 0.03),
    ];

    let mut schedulers = Vec::with_capacity(specs.len());

    for (spec_idx, &(name, p_same, p_orth, p_cross)) in specs.iter().enumerate() {
        let rho = p_same - p_orth;
        let c_eff_theory = (1.0 + rho) / (1.0 - rho);
        let theory_lag = [rho, rho * rho, rho.powi(3), rho.powi(4)];

        // Measure lag-1..4 autocorrelation directly over a long stationary trajectory
        let n_lag_steps = match mode {
            RunMode::Smoke => 24_000,
            RunMode::Full => 240_000,
        };
        let mut rng_ac = SplitMix64::new(0xB410_2000_0000_0001u64 ^ ((spec_idx as u64 + 1) * 0x9e37_79b9_7f4a_7c15));
        let mut hist = vec![0usize; n_lag_steps];
        let mut f_cur = rng_ac.next_usize(12);
        for t in 0..n_lag_steps {
            hist[t] = f_cur;
            f_cur = step_triality_markov(f_cur, p_same, p_orth, &mut rng_ac);
        }
        let mut emp_lag = [0.0_f64; 4];
        for lag in 1..=4 {
            let mut acc = 0.0;
            let cnt = n_lag_steps - lag;
            for t in 0..cnt {
                acc += quad_inner(hist[t], hist[t + lag]);
            }
            emp_lag[lag - 1] = (acc / (cnt as f64)) / 0.75;
        }

        let mut rows = Vec::with_capacity(t_grid.len());
        for &t_h in &t_grid {
            let inv_t = 1.0 / (t_h as f64);
            let mut frob_sum = 0.0;
            let mut max_frob = 0.0_f64;
            let mut dcs = Vec::with_capacity(n_seeds);

            for s in 0..n_seeds {
                let mut rng = SplitMix64::new(
                    0xB410_2100_0000_0001u64
                        ^ ((spec_idx as u64 + 1).wrapping_mul(0x517c_c1b7_2722_0a95))
                        ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15))
                        ^ ((t_h as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9)),
                );
                let mut counts = [0usize; 12];
                let mut f_c = rng.next_usize(12);
                for _ in 0..t_h {
                    counts[f_c] += 1;
                    f_c = step_triality_markov(f_c, p_same, p_orth, &mut rng);
                }
                let mut w = [0.0; 12];
                for f in 0..12 {
                    w[f] = (counts[f] as f64) * inv_t;
                }
                let (dc, frob_sq) = eval_weighted_dim4(tensors, &w);
                frob_sum += frob_sq;
                if frob_sq > max_frob {
                    max_frob = frob_sq;
                }
                dcs.push(dc);
            }

            let emp_frob = frob_sum / (n_seeds as f64);
            let th_frob = exact_finite_t_markov_frob_sq(t_h, rho);
            let (mean_dc, rms_dc, max_dc) = mean_rms_max(&dcs);
            rows.push(HorizonRow {
                t_horizon: t_h,
                emp_frob_sq: emp_frob,
                theory_frob_sq: th_frob,
                frob_ratio: emp_frob / th_frob,
                max_frob_sq_scaled: max_frob * (t_h as f64),
                mean_dc_over_g2: mean_dc,
                rms_dc_over_g2: rms_dc,
                max_dc_over_g2: max_dc,
            });
        }

        let rms_slope = linear_regression_slope(
            &log_t,
            &rows.iter().map(|r| r.rms_dc_over_g2.ln()).collect::<Vec<_>>(),
        );
        let frob_slope = linear_regression_slope(
            &log_t,
            &rows.iter().map(|r| r.emp_frob_sq.sqrt().ln()).collect::<Vec<_>>(),
        );
        let last = rows.last().unwrap();
        let emp_c_eff_at_max_t = last.emp_frob_sq / (0.75 / (last.t_horizon as f64));
        let t_crab_sync_rms =
            (last.t_horizon as f64) * ((g2_alpha * last.rms_dc_over_g2) / CRAB_LIMIT_SYNC).powi(2);

        schedulers.push(MarkovSchedulerReport {
            name,
            p_same,
            p_orth,
            p_cross,
            rho_exact: rho,
            c_eff_theory,
            emp_lag_corr_1_to_4: emp_lag,
            theory_lag_corr_1_to_4: theory_lag,
            emp_c_eff_at_max_t,
            rms_slope,
            frob_slope,
            t_crab_sync_rms,
            rows,
        });
    }

    // Finite-memory LRU-6 exclusion window (excludes last 6 distinct frames, draws uniformly from other 6)
    let mut lru6_rows = Vec::with_capacity(t_grid.len());
    for &t_h in &t_grid {
        let inv_t = 1.0 / (t_h as f64);
        let mut frob_sum = 0.0;
        let mut max_frob = 0.0_f64;
        let mut dcs = Vec::with_capacity(n_seeds);

        for s in 0..n_seeds {
            let mut rng = SplitMix64::new(
                0xB410_2200_0000_0001u64
                    ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15))
                    ^ ((t_h as u64).wrapping_mul(0x94d0_49bb_1331_11eb)),
            );
            // Warm up LRU-6 ring buffer of 6 distinct frames
            let mut urn_init = LocalUrn12::new();
            let mut ring = [0usize; 6];
            let mut in_ring: u16 = 0;
            for k in 0..6 {
                let f = urn_init.draw_uniform(&mut rng);
                ring[k] = f;
                in_ring |= 1u16 << f;
            }
            let mut head = 0usize;
            for _ in 0..24 {
                let avail = 0x0FFF & !in_ring;
                let pick = rng.next_usize(6);
                let mut seen = 0;
                let mut next_f = 0;
                for f in 0..12 {
                    if (avail & (1u16 << f)) != 0 {
                        if seen == pick {
                            next_f = f;
                            break;
                        }
                        seen += 1;
                    }
                }
                let old_f = ring[head];
                in_ring &= !(1u16 << old_f);
                ring[head] = next_f;
                in_ring |= 1u16 << next_f;
                head = (head + 1) % 6;
            }

            let mut counts = [0usize; 12];
            for _ in 0..t_h {
                let avail = 0x0FFF & !in_ring;
                let pick = rng.next_usize(6);
                let mut seen = 0;
                let mut next_f = 0;
                for f in 0..12 {
                    if (avail & (1u16 << f)) != 0 {
                        if seen == pick {
                            next_f = f;
                            break;
                        }
                        seen += 1;
                    }
                }
                counts[next_f] += 1;
                let old_f = ring[head];
                in_ring &= !(1u16 << old_f);
                ring[head] = next_f;
                in_ring |= 1u16 << next_f;
                head = (head + 1) % 6;
            }

            let mut w = [0.0; 12];
            for f in 0..12 {
                w[f] = (counts[f] as f64) * inv_t;
            }
            let (dc, frob_sq) = eval_weighted_dim4(tensors, &w);
            frob_sum += frob_sq;
            if frob_sq > max_frob {
                max_frob = frob_sq;
            }
            dcs.push(dc);
        }

        let emp_frob = frob_sum / (n_seeds as f64);
        let ref_iid = 0.75 * inv_t;
        let (mean_dc, rms_dc, max_dc) = mean_rms_max(&dcs);
        lru6_rows.push(HorizonRow {
            t_horizon: t_h,
            emp_frob_sq: emp_frob,
            theory_frob_sq: ref_iid,
            frob_ratio: emp_frob / ref_iid,
            max_frob_sq_scaled: max_frob * (t_h as f64),
            mean_dc_over_g2: mean_dc,
            rms_dc_over_g2: rms_dc,
            max_dc_over_g2: max_dc,
        });
    }

    let lru6_rms_slope = linear_regression_slope(
        &log_t,
        &lru6_rows.iter().map(|r| r.rms_dc_over_g2.ln()).collect::<Vec<_>>(),
    );
    let last_lru = lru6_rows.last().unwrap();
    let lru6_emp_c_eff_at_max_t = last_lru.emp_frob_sq / (0.75 / (last_lru.t_horizon as f64));
    let lru6_t_crab_sync_rms =
        (last_lru.t_horizon as f64) * ((g2_alpha * last_lru.rms_dc_over_g2) / CRAB_LIMIT_SYNC).powi(2);

    Part2Result {
        n_seeds,
        markov_floor_rho: -1.0 / 3.0,
        markov_floor_c_eff: 0.5,
        schedulers,
        lru6_emp_c_eff_at_max_t,
        lru6_rms_slope,
        lru6_t_crab_sync_rms,
        lru6_rows,
    }
}

// =================================================================================================
// 4. PART 3: LOCAL SPATIAL-COUPLED 24-NEIGHBOR ANTI-CORRELATION ON 4D D_4 LATTICE
// =================================================================================================

struct D4Torus {
    l: usize,
    n_docks: usize,
    neighbors: Vec<[usize; 24]>,
    dist_from_zero: Vec<usize>,
}

fn build_d4_torus(l: usize) -> D4Torus {
    assert!(l >= 4 && l % 2 == 0, "D4 torus requires even L >= 4");
    let mut coords: Vec<[usize; 4]> = Vec::new();
    let mut idx_map = vec![usize::MAX; l * l * l * l];
    let flat = |x: [usize; 4]| ((x[0] * l + x[1]) * l + x[2]) * l + x[3];

    for x0 in 0..l {
        for x1 in 0..l {
            for x2 in 0..l {
                for x3 in 0..l {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        let id = coords.len();
                        coords.push([x0, x1, x2, x3]);
                        idx_map[flat([x0, x1, x2, x3])] = id;
                    }
                }
            }
        }
    }

    let n_docks = coords.len();
    let mut steps = [[0isize; 4]; 24];
    let mut s_idx = 0usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1isize, 1] {
                for &sj in &[-1isize, 1] {
                    let mut v = [0isize; 4];
                    v[i] = si;
                    v[j] = sj;
                    steps[s_idx] = v;
                    s_idx += 1;
                }
            }
        }
    }
    assert_eq!(s_idx, 24);

    let mut neighbors = Vec::with_capacity(n_docks);
    for &c in &coords {
        let mut nb = [0usize; 24];
        for k in 0..24 {
            let mut nxt = [0usize; 4];
            for d in 0..4 {
                nxt[d] = ((c[d] as isize + steps[k][d]).rem_euclid(l as isize)) as usize;
            }
            let nid = idx_map[flat(nxt)];
            assert_ne!(nid, usize::MAX, "D4 neighbor must preserve even parity");
            nb[k] = nid;
        }
        neighbors.push(nb);
    }

    // BFS exact graph hop distances from dock 0
    let mut dist = vec![usize::MAX; n_docks];
    let mut queue = Vec::with_capacity(n_docks);
    dist[0] = 0;
    queue.push(0usize);
    let mut qh = 0usize;
    while qh < queue.len() {
        let u = queue[qh];
        qh += 1;
        let du = dist[u];
        for &v in &neighbors[u] {
            if dist[v] == usize::MAX {
                dist[v] = du + 1;
                queue.push(v);
            }
        }
    }

    D4Torus {
        l,
        n_docks,
        neighbors,
        dist_from_zero: dist,
    }
}

struct MultiDockIndepRow {
    m_docks: usize,
    t_horizon: usize,
    iid_emp_frob_sq: f64,
    iid_theory_frob_sq: f64,
    iid_ratio: f64,
    urn_emp_frob_sq: f64,
    urn_theory_frob_sq: f64,
    urn_ratio: f64,
}

struct SpatialCouplingRow {
    beta: f64,
    nn_corr_r1: f64,
    nnn_corr_r2: f64,
    xi_est: f64,
    single_tick_full_s0: f64,
    single_tick_ball1_s0: f64,
    boundary_to_full_s0_ratio: f64,
    no_urn_t48_frob_sq: f64,
    no_urn_t125_frob_sq: f64,
    no_urn_t487_frob_sq: f64,
    no_urn_temporal_rms_slope: f64,
    with_urn_t48_frob_sq: f64,
    with_urn_t125_frob_sq: f64,
    with_urn_t487_frob_sq: f64,
    with_urn_temporal_rms_slope: f64,
    with_urn_gain_over_indep_at_t125: f64,
}

struct CausalD4Audit {
    torus_l: usize,
    n_docks: usize,
    n_steps: usize,
    changed_inside_cone_by_t: Vec<usize>,
    changed_outside_cone_by_t: Vec<usize>,
    global_max_outside_cone_changes: usize,
}

struct Part3Result {
    torus_l: usize,
    n_docks: usize,
    degree_exact: usize,
    ball1_size: usize,
    indep_scaling_rows: Vec<MultiDockIndepRow>,
    indep_iid_m_var_slope: f64,
    indep_urn_m_var_slope: f64,
    sync_pingpong_beta3_s0: f64,
    coupling_rows: Vec<SpatialCouplingRow>,
    causal_d4_audit: CausalD4Audit,
}

fn neighbor_scores(dock: usize, prev_frames: &[usize], torus: &D4Torus) -> [f64; 12] {
    // Score(f) = sum_{y in N_24(dock)} <Q_f, Q_{prev[y]}>_F = (3/4)*cnt[f] - (1/4)*cnt_other_in_tri
    let mut cnt = [0usize; 12];
    let mut tri_cnt = [0usize; 3];
    for &nb in &torus.neighbors[dock] {
        let fn_y = prev_frames[nb];
        cnt[fn_y] += 1;
        tri_cnt[fn_y / 4] += 1;
    }
    let mut scores = [0.0_f64; 12];
    for f in 0..12 {
        let cf = cnt[f] as f64;
        let tc = tri_cnt[f / 4] as f64;
        scores[f] = cf - 0.25 * tc;
    }
    scores
}

fn draw_boltzmann_all12(scores: &[f64; 12], beta: f64, rng: &mut SplitMix64) -> usize {
    if beta == 0.0 {
        return rng.next_usize(12);
    }
    let mut min_s = f64::INFINITY;
    for &sc in scores {
        if sc < min_s {
            min_s = sc;
        }
    }
    let mut w_sum = 0.0;
    let mut ws = [0.0; 12];
    for f in 0..12 {
        let w = (-beta * (scores[f] - min_s)).exp();
        ws[f] = w;
        w_sum += w;
    }
    let mut r = rng.next_f64() * w_sum;
    for f in 0..12 {
        if r <= ws[f] {
            return f;
        }
        r -= ws[f];
    }
    11
}

fn run_part_3(mode: RunMode) -> Part3Result {
    let torus = build_d4_torus(4);
    let m_docks = torus.n_docks;
    assert_eq!(m_docks, 128);

    let ball1_sites: Vec<usize> = (0..m_docks)
        .filter(|&i| torus.dist_from_zero[i] <= 1)
        .collect();
    let ball1_size = ball1_sites.len();
    assert_eq!(ball1_size, 25);

    // 3A. Independent spacelike docks scaling across M in {1, 8, 32, 128} at T = 125
    let m_grid = [1usize, 8, 32, 128];
    let t_indep = 125usize;
    let n_indep_seeds = match mode {
        RunMode::Smoke => 48,
        RunMode::Full => 256,
    };
    let mut indep_scaling_rows = Vec::with_capacity(m_grid.len());
    for &m in &m_grid {
        let mut iid_frob_acc = 0.0;
        let mut urn_frob_acc = 0.0;
        let norm = 1.0 / ((m * t_indep) as f64);

        for s in 0..n_indep_seeds {
            let mut rng = SplitMix64::new(
                0xB410_3001_0000_0001u64
                    ^ ((m as u64).wrapping_mul(0x517c_c1b7_2722_0a95))
                    ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15)),
            );
            let mut c_iid = [0usize; 12];
            let mut c_urn = [0usize; 12];
            for _d in 0..m {
                let mut urn = LocalUrn12::new();
                let phase = rng.next_usize(12);
                urn.advance_phase(phase, &mut rng);
                for _t in 0..t_indep {
                    c_iid[rng.next_usize(12)] += 1;
                    c_urn[urn.draw_uniform(&mut rng)] += 1;
                }
            }
            let mut w_iid = [0.0; 12];
            let mut w_urn = [0.0; 12];
            for f in 0..12 {
                w_iid[f] = (c_iid[f] as f64) * norm;
                w_urn[f] = (c_urn[f] as f64) * norm;
            }
            let (_, f_iid) = eval_traceless_t_metrics(&w_iid);
            let (_, f_urn) = eval_traceless_t_metrics(&w_urn);
            iid_frob_acc += f_iid;
            urn_frob_acc += f_urn;
        }
        let iid_emp = iid_frob_acc / (n_indep_seeds as f64);
        let urn_emp = urn_frob_acc / (n_indep_seeds as f64);
        let iid_th = 0.75 / ((m * t_indep) as f64);
        let urn_th = (13.0 / 4.0) / ((m as f64) * (t_indep as f64) * (t_indep as f64));
        indep_scaling_rows.push(MultiDockIndepRow {
            m_docks: m,
            t_horizon: t_indep,
            iid_emp_frob_sq: iid_emp,
            iid_theory_frob_sq: iid_th,
            iid_ratio: iid_emp / iid_th,
            urn_emp_frob_sq: urn_emp,
            urn_theory_frob_sq: urn_th,
            urn_ratio: urn_emp / urn_th,
        });
    }
    let log_m: Vec<f64> = m_grid.iter().map(|&m| (m as f64).ln()).collect();
    let indep_iid_m_var_slope = linear_regression_slope(
        &log_m,
        &indep_scaling_rows.iter().map(|r| r.iid_emp_frob_sq.ln()).collect::<Vec<_>>(),
    );
    let indep_urn_m_var_slope = linear_regression_slope(
        &log_m,
        &indep_scaling_rows.iter().map(|r| r.urn_emp_frob_sq.ln()).collect::<Vec<_>>(),
    );

    // 3B. Sequential in-place random-order asynchronous Glauber 1-hop 24-neighbor sweeps on D_4
    // across beta (avoiding the period-2 synchronous parallel ping-pong instability).
    let betas = [0.0_f64, 0.25, 0.5, 1.0, 2.0];
    let n_spatial_seeds = match mode {
        RunMode::Smoke => 16,
        RunMode::Full => 48,
    };
    let t_burn = 24usize;
    let t_horizons = [48usize, 125, 487];
    let t_max = *t_horizons.last().unwrap();
    let log_ts: Vec<f64> = t_horizons.iter().map(|&t| (t as f64).ln()).collect();

    let r2_sites: Vec<usize> = (0..m_docks)
        .filter(|&i| torus.dist_from_zero[i] == 2)
        .collect();

    let mut coupling_rows = Vec::with_capacity(betas.len());
    let indep_urn_ref_125 = (13.0 / 4.0) / ((m_docks as f64) * 125.0 * 125.0);

    let mut order: Vec<usize> = (0..m_docks).collect();
    let shuffle_order = |ord: &mut Vec<usize>, rng: &mut SplitMix64| {
        for i in (1..ord.len()).rev() {
            let j = rng.next_usize(i + 1);
            ord.swap(i, j);
        }
    };

    for (b_idx, &beta) in betas.iter().enumerate() {
        let mut nn_corr_acc = 0.0;
        let mut nnn_corr_acc = 0.0;
        let mut corr_samples = 0usize;
        let mut single_full_frob_acc = 0.0;
        let mut single_ball_frob_acc = 0.0;
        let mut single_samples = 0usize;

        let mut no_urn_frob_acc = [0.0_f64; 3];
        let mut with_urn_frob_acc = [0.0_f64; 3];

        for s in 0..n_spatial_seeds {
            // (i) Purely spatial asynchronous 1-hop coupling (NO temporal urn)
            let mut rng = SplitMix64::new(
                0xB410_3100_0000_0001u64
                    ^ ((b_idx as u64 + 1).wrapping_mul(0x517c_c1b7_2722_0a95))
                    ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15)),
            );
            let mut cur: Vec<usize> = (0..m_docks).map(|_| rng.next_usize(12)).collect();

            for _ in 0..t_burn {
                shuffle_order(&mut order, &mut rng);
                for &x in &order {
                    let sc = neighbor_scores(x, &cur, &torus);
                    cur[x] = draw_boltzmann_all12(&sc, beta, &mut rng);
                }
            }

            let mut cum_counts = [0usize; 12];
            for step in 1..=t_max {
                shuffle_order(&mut order, &mut rng);
                for &x in &order {
                    let sc = neighbor_scores(x, &cur, &torus);
                    cur[x] = draw_boltzmann_all12(&sc, beta, &mut rng);
                }

                let mut tick_full = [0usize; 12];
                for &f in &cur {
                    tick_full[f] += 1;
                    cum_counts[f] += 1;
                }
                if step % 8 == 0 {
                    let mut wf = [0.0; 12];
                    for f in 0..12 {
                        wf[f] = (tick_full[f] as f64) / (m_docks as f64);
                    }
                    let (_, f_full) = eval_traceless_t_metrics(&wf);
                    single_full_frob_acc += f_full;

                    let mut tick_ball = [0usize; 12];
                    for &x in &ball1_sites {
                        tick_ball[cur[x]] += 1;
                    }
                    let mut wb = [0.0; 12];
                    for f in 0..12 {
                        wb[f] = (tick_ball[f] as f64) / (ball1_size as f64);
                    }
                    let (_, f_ball) = eval_traceless_t_metrics(&wb);
                    single_ball_frob_acc += f_ball;
                    single_samples += 1;

                    // Equal-time spatial correlations C(r=1) and C(r=2) around dock 0
                    let f0 = cur[0];
                    let mut c1 = 0.0;
                    for &nb in &torus.neighbors[0] {
                        c1 += quad_inner(f0, cur[nb]);
                    }
                    nn_corr_acc += (c1 / 24.0) / 0.75;

                    let mut c2 = 0.0;
                    for &r2 in &r2_sites {
                        c2 += quad_inner(f0, cur[r2]);
                    }
                    nnn_corr_acc += (c2 / (r2_sites.len() as f64)) / 0.75;
                    corr_samples += 1;
                }

                for (h_idx, &th) in t_horizons.iter().enumerate() {
                    if step == th {
                        let norm = 1.0 / ((m_docks * th) as f64);
                        let mut w = [0.0; 12];
                        for f in 0..12 {
                            w[f] = (cum_counts[f] as f64) * norm;
                        }
                        let (_, fq) = eval_traceless_t_metrics(&w);
                        no_urn_frob_acc[h_idx] += fq;
                    }
                }
            }

            // (ii) Combined asynchronous 1-hop 24-neighbor anti-correlation + local 12-bit urn
            let mut rng_u = SplitMix64::new(
                0xB410_3200_0000_0001u64
                    ^ ((b_idx as u64 + 1).wrapping_mul(0x517c_c1b7_2722_0a95))
                    ^ ((s as u64 + 1).wrapping_mul(0x94d0_49bb_1331_11eb)),
            );
            let mut urns: Vec<LocalUrn12> = (0..m_docks)
                .map(|_| {
                    let mut u = LocalUrn12::new();
                    let ph = rng_u.next_usize(12);
                    u.advance_phase(ph, &mut rng_u);
                    u
                })
                .collect();
            let mut cur_u: Vec<usize> = (0..m_docks)
                .map(|x| urns[x].draw_uniform(&mut rng_u))
                .collect();

            for _ in 0..t_burn {
                shuffle_order(&mut order, &mut rng_u);
                for &x in &order {
                    let sc = neighbor_scores(x, &cur_u, &torus);
                    cur_u[x] = urns[x].draw_weighted(&sc, beta, &mut rng_u);
                }
            }

            let mut cum_u = [0usize; 12];
            for step in 1..=t_max {
                shuffle_order(&mut order, &mut rng_u);
                for &x in &order {
                    let sc = neighbor_scores(x, &cur_u, &torus);
                    cur_u[x] = urns[x].draw_weighted(&sc, beta, &mut rng_u);
                }
                for &f in &cur_u {
                    cum_u[f] += 1;
                }
                for (h_idx, &th) in t_horizons.iter().enumerate() {
                    if step == th {
                        let norm = 1.0 / ((m_docks * th) as f64);
                        let mut w = [0.0; 12];
                        for f in 0..12 {
                            w[f] = (cum_u[f] as f64) * norm;
                        }
                        let (_, fq) = eval_traceless_t_metrics(&w);
                        with_urn_frob_acc[h_idx] += fq;
                    }
                }
            }
        }

        let nn_corr_r1 = nn_corr_acc / (corr_samples as f64);
        let nnn_corr_r2 = nnn_corr_acc / (corr_samples as f64);
        let xi_est = if beta > 0.0
            && nn_corr_r1 < -1e-2
            && nnn_corr_r2.abs() > 1e-5
            && (nnn_corr_r2.abs() < nn_corr_r1.abs())
        {
            1.0 / (nn_corr_r1.abs() / nnn_corr_r2.abs()).ln()
        } else {
            0.0
        };

        let mean_single_full = single_full_frob_acc / (single_samples as f64);
        let mean_single_ball = single_ball_frob_acc / (single_samples as f64);
        let single_tick_full_s0 = mean_single_full / (0.75 / (m_docks as f64));
        let single_tick_ball1_s0 = mean_single_ball / (0.75 / (ball1_size as f64));

        let ns = n_spatial_seeds as f64;
        let nu = [
            no_urn_frob_acc[0] / ns,
            no_urn_frob_acc[1] / ns,
            no_urn_frob_acc[2] / ns,
        ];
        let wu = [
            with_urn_frob_acc[0] / ns,
            with_urn_frob_acc[1] / ns,
            with_urn_frob_acc[2] / ns,
        ];
        let no_urn_temporal_rms_slope = linear_regression_slope(
            &log_ts,
            &nu.iter().map(|v| v.sqrt().ln()).collect::<Vec<_>>(),
        );
        let with_urn_temporal_rms_slope = linear_regression_slope(
            &log_ts,
            &wu.iter().map(|v| v.sqrt().ln()).collect::<Vec<_>>(),
        );

        coupling_rows.push(SpatialCouplingRow {
            beta,
            nn_corr_r1,
            nnn_corr_r2,
            xi_est,
            single_tick_full_s0,
            single_tick_ball1_s0,
            boundary_to_full_s0_ratio: single_tick_ball1_s0 / single_tick_full_s0,
            no_urn_t48_frob_sq: nu[0],
            no_urn_t125_frob_sq: nu[1],
            no_urn_t487_frob_sq: nu[2],
            no_urn_temporal_rms_slope,
            with_urn_t48_frob_sq: wu[0],
            with_urn_t125_frob_sq: wu[1],
            with_urn_t487_frob_sq: wu[2],
            with_urn_temporal_rms_slope,
            with_urn_gain_over_indep_at_t125: indep_urn_ref_125 / wu[1],
        });
    }

    // Candid diagnostic: synchronous parallel anti-ferromagnetic coupling at beta = 3.0 triggers
    // global period-2 ping-pong sloshing (S_0 >> 1), explaining why asynchronous updates are required.
    let mut sync_pingpong_acc = 0.0_f64;
    let mut sync_samples = 0usize;
    for s in 0..8usize {
        let mut rng_s = SplitMix64::new(0xB410_3888_0000_0001u64 ^ ((s as u64 + 1) * 0x9e37_79b9_7f4a_7c15));
        let mut cur_s: Vec<usize> = (0..m_docks).map(|_| rng_s.next_usize(12)).collect();
        let mut nxt_s = vec![0usize; m_docks];
        for step in 0..64usize {
            for x in 0..m_docks {
                let sc = neighbor_scores(x, &cur_s, &torus);
                nxt_s[x] = draw_boltzmann_all12(&sc, 3.0, &mut rng_s);
            }
            std::mem::swap(&mut cur_s, &mut nxt_s);
            if step >= 24 && step % 4 == 0 {
                let mut cnt = [0usize; 12];
                for &f in &cur_s {
                    cnt[f] += 1;
                }
                let mut wf = [0.0; 12];
                for f in 0..12 {
                    wf[f] = (cnt[f] as f64) / (m_docks as f64);
                }
                let (_, fq) = eval_traceless_t_metrics(&wf);
                sync_pingpong_acc += fq;
                sync_samples += 1;
            }
        }
    }
    let sync_pingpong_beta3_s0 = (sync_pingpong_acc / (sync_samples as f64)) / (0.75 / (m_docks as f64));

    // 3C. Exact 4D D_4 (L=6, 648 docks, diameter 4) spacelike causal-cone perturbation audit
    let big_torus = build_d4_torus(6);
    let m_big = big_torus.n_docks;
    assert_eq!(m_big, 648);
    let n_causal_steps = 3usize;
    let beta_causal = 3.0;

    let mut urn_a: Vec<LocalUrn12> = (0..m_big).map(|_| LocalUrn12::new()).collect();
    let mut urn_b = urn_a.clone();
    let mut rngs_a: Vec<SplitMix64> = (0..m_big)
        .map(|x| SplitMix64::new(0xB410_3999_0000_0001u64 ^ ((x as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15))))
        .collect();
    let mut rngs_b = rngs_a.clone();
    // Perturb ONLY origin dock 0's local seed at t = 0
    rngs_b[0] = SplitMix64::new(0xDEAD_BEEF_CAFE_0001u64);

    let mut state_a: Vec<usize> = (0..m_big)
        .map(|x| urn_a[x].draw_uniform(&mut rngs_a[x]))
        .collect();
    let mut state_b: Vec<usize> = (0..m_big)
        .map(|x| urn_b[x].draw_uniform(&mut rngs_b[x]))
        .collect();
    // Ensure origin actually changed at t = 0
    if state_b[0] == state_a[0] {
        state_b[0] = (state_a[0] + 1) % 12;
    }

    let mut changed_inside_cone_by_t = Vec::with_capacity(n_causal_steps);
    let mut changed_outside_cone_by_t = Vec::with_capacity(n_causal_steps);
    let mut global_max_outside = 0usize;

    for t in 1..=n_causal_steps {
        let mut next_a = vec![0usize; m_big];
        let mut next_b = vec![0usize; m_big];
        for x in 0..m_big {
            let sc_a = neighbor_scores(x, &state_a, &big_torus);
            let sc_b = neighbor_scores(x, &state_b, &big_torus);
            next_a[x] = urn_a[x].draw_weighted(&sc_a, beta_causal, &mut rngs_a[x]);
            next_b[x] = urn_b[x].draw_weighted(&sc_b, beta_causal, &mut rngs_b[x]);
        }
        state_a = next_a;
        state_b = next_b;

        let mut inside_diff = 0usize;
        let mut outside_diff = 0usize;
        for x in 0..m_big {
            if state_a[x] != state_b[x] {
                if big_torus.dist_from_zero[x] <= t {
                    inside_diff += 1;
                } else {
                    outside_diff += 1;
                }
            }
        }
        changed_inside_cone_by_t.push(inside_diff);
        changed_outside_cone_by_t.push(outside_diff);
        if outside_diff > global_max_outside {
            global_max_outside = outside_diff;
        }
    }

    Part3Result {
        torus_l: torus.l,
        n_docks: m_docks,
        degree_exact: 24,
        ball1_size,
        indep_scaling_rows,
        indep_iid_m_var_slope,
        indep_urn_m_var_slope,
        sync_pingpong_beta3_s0,
        coupling_rows,
        causal_d4_audit: CausalD4Audit {
            torus_l: big_torus.l,
            n_docks: m_big,
            n_steps: n_causal_steps,
            changed_inside_cone_by_t,
            changed_outside_cone_by_t,
            global_max_outside_cone_changes: global_max_outside,
        },
    }
}

// =================================================================================================
// 5. PART 4: LOCAL LOW-DISCREPANCY GOLDEN / TRIALITY WEYL SEQUENCE (DETERMINISTIC CLOCK)
// =================================================================================================

struct WeylHorizonRow {
    t_horizon: usize,
    mean_frob: f64,
    rms_frob: f64,
    t_times_rms_frob: f64,
    mean_dc_over_g2: f64,
    rms_dc_over_g2: f64,
    max_dc_over_g2: f64,
}

struct WeylReport {
    name: &'static str,
    step_theta: f64,
    rms_slope: f64,
    frob_slope: f64,
    t_times_frob_ratio_last_over_first: f64,
    t_crab_sync_rms_est: f64,
    rows: Vec<WeylHorizonRow>,
}

struct Part4Result {
    n_phases: usize,
    clocks: Vec<WeylReport>,
}

fn eval_weyl_clock(
    name: &'static str,
    theta: f64,
    stratified_triality: bool,
    n_phases: usize,
    t_grid: &[usize],
    tensors: &[FrameOneLoopTensor; 12],
    g2_alpha: f64,
) -> WeylReport {
    let mut rows = Vec::with_capacity(t_grid.len());
    for &t_h in t_grid {
        let inv_t = 1.0 / (t_h as f64);
        let mut frobs = Vec::with_capacity(n_phases);
        let mut dcs = Vec::with_capacity(n_phases);

        for p_idx in 0..n_phases {
            // Deterministic van der Corput / equi-spaced initial phases alpha in [0, 1)
            let alpha = ((p_idx as f64) + 0.371_928_341) / (n_phases as f64);
            let mut counts = [0usize; 12];
            if stratified_triality {
                let tri_offset = p_idx % 3;
                let mut u = alpha;
                for t in 0..t_h {
                    let tri = (t + tri_offset) % 3;
                    if t > 0 && t % 3 == 0 {
                        u += theta;
                        if u >= 1.0 {
                            u -= 1.0;
                        }
                    }
                    let ax = ((u * 4.0).floor() as usize).min(3);
                    counts[tri * 4 + ax] += 1;
                }
            } else {
                let mut u = alpha;
                for _ in 0..t_h {
                    let f = ((u * 12.0).floor() as usize).min(11);
                    counts[f] += 1;
                    u += theta;
                    if u >= 1.0 {
                        u -= 1.0;
                    }
                }
            }

            let mut w = [0.0; 12];
            for f in 0..12 {
                w[f] = (counts[f] as f64) * inv_t;
            }
            let (dc, frob_sq) = eval_weighted_dim4(tensors, &w);
            frobs.push(frob_sq.sqrt());
            dcs.push(dc);
        }

        let (mean_frob, rms_frob, _) = mean_rms_max(&frobs);
        let (mean_dc, rms_dc, max_dc) = mean_rms_max(&dcs);
        rows.push(WeylHorizonRow {
            t_horizon: t_h,
            mean_frob,
            rms_frob,
            t_times_rms_frob: (t_h as f64) * rms_frob,
            mean_dc_over_g2: mean_dc,
            rms_dc_over_g2: rms_dc,
            max_dc_over_g2: max_dc,
        });
    }

    let log_t: Vec<f64> = t_grid.iter().map(|&t| (t as f64).ln()).collect();
    let rms_slope = linear_regression_slope(
        &log_t,
        &rows.iter().map(|r| r.rms_dc_over_g2.ln()).collect::<Vec<_>>(),
    );
    let frob_slope = linear_regression_slope(
        &log_t,
        &rows.iter().map(|r| r.rms_frob.ln()).collect::<Vec<_>>(),
    );
    let first = rows.first().unwrap();
    let last = rows.last().unwrap();
    let t_times_frob_ratio_last_over_first = last.t_times_rms_frob / first.t_times_rms_frob;

    // Kesten typical O(sqrt(log T) / T) extrapolation (solving c * sqrt(ln T) / T = eps_sync iteratively)
    let t_crab_sync_rms_est = if rms_slope < -0.5 {
        let t_ref = last.t_horizon as f64;
        let dc_ref = g2_alpha * last.rms_dc_over_g2;
        let c_log = dc_ref * t_ref / t_ref.ln().sqrt();
        let mut t_est = (c_log / CRAB_LIMIT_SYNC) * 28.0_f64.sqrt();
        for _ in 0..8 {
            t_est = (c_log * t_est.ln().sqrt()) / CRAB_LIMIT_SYNC;
        }
        t_est
    } else {
        f64::INFINITY
    };

    WeylReport {
        name,
        step_theta: theta,
        rms_slope,
        frob_slope,
        t_times_frob_ratio_last_over_first,
        t_crab_sync_rms_est,
        rows,
    }
}

fn run_part_4(mode: RunMode, tensors: &[FrameOneLoopTensor; 12], g2_alpha: f64) -> Part4Result {
    let n_phases = match mode {
        RunMode::Smoke => 64,
        RunMode::Full => 256,
    };
    let t_grid = [125usize, 487, 1925, 7687, 30725];
    let golden = (5.0_f64.sqrt() - 1.0) * 0.5;
    let silver = 2.0_f64.sqrt() - 1.0;

    let clocks = vec![
        eval_weyl_clock("golden_weyl_12", golden, false, n_phases, &t_grid, tensors, g2_alpha),
        eval_weyl_clock("silver_weyl_12", silver, false, n_phases, &t_grid, tensors, g2_alpha),
        eval_weyl_clock("golden_triality_stratified", golden, true, n_phases, &t_grid, tensors, g2_alpha),
        eval_weyl_clock("rational_quarter_control", 0.25, false, n_phases, &t_grid, tensors, g2_alpha),
    ];

    Part4Result { n_phases, clocks }
}

// =================================================================================================
// 6. PART 5: STATIC LOCAL RATE-BIAS NEGATIVE CONTROL & REMAINING B-41 WALLS
// =================================================================================================

struct BiasSweepRow {
    eps_bias: f64,
    exact_frob_sq: f64,
    theory_frob_sq: f64,
    exact_t_spread: f64,
    theory_t_spread: f64,
    exact_dc_over_g2: f64,
    exact_dc_alpha: f64,
    crab_sync_ratio: f64,
}

struct BiasedUrnHorizonRow {
    t_horizon: usize,
    urn_biased_rms_dc_over_g2: f64,
    static_floor_dc_over_g2: f64,
    ratio_to_floor: f64,
}

struct Part5Result {
    max_tolerable_static_bias_sync: f64,
    max_tolerable_static_bias_strict: f64,
    bias_sweep: Vec<BiasSweepRow>,
    biased_urn_eps: f64,
    biased_urn_rows: Vec<BiasedUrnHorizonRow>,
    biased_urn_asymptotic_slope: f64,
}

fn run_part_5(mode: RunMode, tensors: &[FrameOneLoopTensor; 12], g2_alpha: f64) -> Part5Result {
    let fixed_oh_dc_over_g2 = tensors[0].delta_c_over_g2.abs();
    let fixed_oh_dc_alpha = g2_alpha * fixed_oh_dc_over_g2;
    let delta_sync = CRAB_LIMIT_SYNC / fixed_oh_dc_alpha;
    let delta_strict = CRAB_LIMIT_STRICT / fixed_oh_dc_alpha;

    let max_tolerable_static_bias_sync = (11.0 / 12.0) * delta_sync;
    let max_tolerable_static_bias_strict = (11.0 / 12.0) * delta_strict;

    let eps_list = [1e-2_f64, 1e-3, 1e-4, 1e-6];
    let mut bias_sweep = Vec::with_capacity(eps_list.len());
    for &eps in &eps_list {
        let mut w = [1.0 / 12.0 - eps / 11.0; 12];
        w[0] = 1.0 / 12.0 + eps;
        let (t_spread, frob_sq) = eval_traceless_t_metrics(&w);
        let (dc_g2, _) = eval_weighted_dim4(tensors, &w);
        let dc_alpha = g2_alpha * dc_g2;
        bias_sweep.push(BiasSweepRow {
            eps_bias: eps,
            exact_frob_sq: frob_sq,
            theory_frob_sq: (108.0 / 121.0) * eps * eps,
            exact_t_spread: t_spread,
            theory_t_spread: (12.0 / 11.0) * eps,
            exact_dc_over_g2: dc_g2,
            exact_dc_alpha: dc_alpha,
            crab_sync_ratio: dc_alpha / CRAB_LIMIT_SYNC,
        });
    }

    // Live biased local 12-bit urn: after each complete 12-frame urn cycle, inject 1 extra frame-0
    // tick with probability p_extra so asymptotic frame-0 weight is (1 + p_extra) / (12 + p_extra)
    // = 1/12 + (11/12) * p_extra / (12 + p_extra).
    // Choose exact deterministic cadence: 1 extra frame-0 draw every 83 urn cycles (997 ticks):
    //   w_0 = 84 / 997 = 1/12 + 11 / (12 * 997) => eps_bias = 11 / 11964 = 9.1942494149e-4.
    let cadence_cycles = 83usize;
    let cycle_block = 12 * cadence_cycles + 1; // 997 ticks
    let biased_urn_eps = 11.0 / (12.0 * (cycle_block as f64));
    let static_floor_dc_over_g2 = (12.0 / 11.0) * biased_urn_eps * fixed_oh_dc_over_g2;

    let n_seeds = match mode {
        RunMode::Smoke => 32,
        RunMode::Full => 128,
    };
    let t_list = [4_000usize, 16_000, 64_000, 256_000];
    let mut biased_urn_rows = Vec::with_capacity(t_list.len());

    for &t_h in &t_list {
        let inv_t = 1.0 / (t_h as f64);
        let mut dcs = Vec::with_capacity(n_seeds);
        for s in 0..n_seeds {
            let mut rng = SplitMix64::new(
                0xB410_5001_0000_0001u64
                    ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15))
                    ^ ((t_h as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9)),
            );
            let mut urn = LocalUrn12::new();
            let phase = rng.next_usize(12);
            urn.advance_phase(phase, &mut rng);
            let mut counts = [0usize; 12];
            for step in 0..t_h {
                let f = if (step + 1) % cycle_block == 0 {
                    0
                } else {
                    urn.draw_uniform(&mut rng)
                };
                counts[f] += 1;
            }
            let mut w = [0.0; 12];
            for f in 0..12 {
                w[f] = (counts[f] as f64) * inv_t;
            }
            let (dc, _) = eval_weighted_dim4(tensors, &w);
            dcs.push(dc);
        }
        let (_, rms_dc, _) = mean_rms_max(&dcs);
        biased_urn_rows.push(BiasedUrnHorizonRow {
            t_horizon: t_h,
            urn_biased_rms_dc_over_g2: rms_dc,
            static_floor_dc_over_g2,
            ratio_to_floor: rms_dc / static_floor_dc_over_g2,
        });
    }

    // Slope across the last 3 horizons (16k, 64k, 256k) saturating onto the static bias floor
    let log_t_tail: Vec<f64> = biased_urn_rows[1..]
        .iter()
        .map(|r| (r.t_horizon as f64).ln())
        .collect();
    let log_dc_tail: Vec<f64> = biased_urn_rows[1..]
        .iter()
        .map(|r| r.urn_biased_rms_dc_over_g2.ln())
        .collect();
    let biased_urn_asymptotic_slope = linear_regression_slope(&log_t_tail, &log_dc_tail);

    Part5Result {
        max_tolerable_static_bias_sync,
        max_tolerable_static_bias_strict,
        bias_sweep,
        biased_urn_eps,
        biased_urn_rows,
        biased_urn_asymptotic_slope,
    }
}

// =================================================================================================
// 7. DETERMINISTIC JSON SERIALIZER
// =================================================================================================

fn fmt_f(v: f64) -> String {
    if !v.is_finite() {
        return "null".to_string();
    }
    if v == 0.0 {
        return "0.0".to_string();
    }
    let a = v.abs();
    if a >= 1e-4 && a < 1e7 {
        format!("{:.12}", v)
    } else {
        format!("{:.12e}", v)
    }
}

fn push_horizon_rows(s: &mut String, indent: &str, rows: &[HorizonRow]) {
    s.push_str("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "{indent}  {{\"t_horizon\": {}, \"emp_frob_sq\": {}, \"theory_frob_sq\": {}, \"frob_ratio\": {}, \"max_frob_sq_scaled\": {}, \"mean_dc_over_g2\": {}, \"rms_dc_over_g2\": {}, \"max_dc_over_g2\": {}}}{comma}\n",
            r.t_horizon,
            fmt_f(r.emp_frob_sq),
            fmt_f(r.theory_frob_sq),
            fmt_f(r.frob_ratio),
            fmt_f(r.max_frob_sq_scaled),
            fmt_f(r.mean_dc_over_g2),
            fmt_f(r.rms_dc_over_g2),
            fmt_f(r.max_dc_over_g2),
        ));
    }
    s.push_str(&format!("{indent}]"));
}

fn serialize_results(
    mode: RunMode,
    wall_ms: f64,
    l_size: usize,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
    p4: &Part4Result,
    p5: &Part5Result,
) -> String {
    let mut s = String::with_capacity(32768);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f(wall_ms)));
    s.push_str(&format!("  \"one_loop_lattice_l\": {},\n", l_size));

    // Part 1
    s.push_str("  \"part_1_local_urn_depletion\": {\n");
    s.push_str(&format!("    \"n_seeds\": {},\n", p1.n_seeds));
    s.push_str(&format!("    \"fixed_oh_dc_over_g2\": {},\n", fmt_f(p1.fixed_oh_dc_over_g2)));
    s.push_str(&format!("    \"fixed_oh_dc_alpha\": {},\n", fmt_f(p1.fixed_oh_dc_alpha)));
    s.push_str(&format!("    \"crab_delta_sync\": {},\n", fmt_f(p1.crab_delta_sync)));
    s.push_str(&format!("    \"crab_delta_strict\": {},\n", fmt_f(p1.crab_delta_strict)));
    s.push_str(&format!("    \"single_frame_spread_max_err\": {},\n", fmt_f(p1.single_frame_spread_max_err)));
    s.push_str(&format!("    \"annealed_12_dc_over_g2\": {},\n", fmt_f(p1.annealed_12_dc_over_g2)));
    s.push_str(&format!(
        "    \"subset_census\": {{\"n_subsets\": {}, \"max_frob_sq\": {}, \"max_eig_spread\": {}, \"random_phase_mean_frob_sq\": {}, \"r6_mean_frob_sq\": {}}},\n",
        p1.subset_census.n_subsets,
        fmt_f(p1.subset_census.max_frob_sq),
        fmt_f(p1.subset_census.max_eig_spread),
        fmt_f(p1.subset_census.random_phase_mean_frob_sq),
        fmt_f(p1.subset_census.r6_mean_frob_sq),
    ));
    s.push_str(&format!("    \"iid_rms_slope\": {},\n", fmt_f(p1.iid_rms_slope)));
    s.push_str(&format!("    \"iid_frob_slope\": {},\n", fmt_f(p1.iid_frob_slope)));
    s.push_str(&format!("    \"iid_t_crab_sync_mean\": {},\n", fmt_f(p1.iid_t_crab_sync_mean)));
    s.push_str(&format!("    \"iid_t_crab_sync_rms\": {},\n", fmt_f(p1.iid_t_crab_sync_rms)));
    s.push_str(&format!("    \"analytic_iid_t_crab_sync_frob\": {},\n", fmt_f(p1.analytic_iid_t_crab_sync_frob)));
    s.push_str(&format!("    \"urn_rand_phase_rms_slope\": {},\n", fmt_f(p1.urn_rand_phase_rms_slope)));
    s.push_str(&format!("    \"urn_rand_phase_frob_slope\": {},\n", fmt_f(p1.urn_rand_phase_frob_slope)));
    s.push_str(&format!("    \"urn_t_crab_sync_mean\": {},\n", fmt_f(p1.urn_t_crab_sync_mean)));
    s.push_str(&format!("    \"urn_t_crab_sync_rms\": {},\n", fmt_f(p1.urn_t_crab_sync_rms)));
    s.push_str(&format!("    \"analytic_urn_t_crab_sync_frob\": {},\n", fmt_f(p1.analytic_urn_t_crab_sync_frob)));
    s.push_str(&format!("    \"analytic_urn_t_crab_sync_worst\": {},\n", fmt_f(p1.analytic_urn_t_crab_sync_worst)));
    s.push_str(&format!("    \"crab_compression_mean\": {},\n", fmt_f(p1.crab_compression_mean)));
    s.push_str(&format!("    \"crab_compression_rms\": {},\n", fmt_f(p1.crab_compression_rms)));
    s.push_str(&format!("    \"crab_compression_analytic_frob\": {},\n", fmt_f(p1.crab_compression_analytic_frob)));
    s.push_str(&format!("    \"urn_r6_rms_slope\": {},\n", fmt_f(p1.urn_r6_rms_slope)));
    s.push_str(&format!("    \"urn_exp_dwell_rms_slope\": {},\n", fmt_f(p1.urn_exp_dwell_rms_slope)));
    s.push_str(&format!("    \"urn_exp_dwell_t_crab_sync_rms\": {},\n", fmt_f(p1.urn_exp_dwell_t_crab_sync_rms)));
    s.push_str("    \"iid_rows\": ");
    push_horizon_rows(&mut s, "    ", &p1.iid_rows);
    s.push_str(",\n    \"urn_rand_phase_rows\": ");
    push_horizon_rows(&mut s, "    ", &p1.urn_rand_phase_rows);
    s.push_str(",\n    \"urn_r6_rows\": ");
    push_horizon_rows(&mut s, "    ", &p1.urn_r6_rows);
    s.push_str(",\n    \"urn_exp_dwell_rows\": ");
    push_horizon_rows(&mut s, "    ", &p1.urn_exp_dwell_rows);
    s.push_str("\n  },\n");

    // Part 2
    s.push_str("  \"part_2_markov_antipodal_feedback\": {\n");
    s.push_str(&format!("    \"n_seeds\": {},\n", p2.n_seeds));
    s.push_str(&format!("    \"markov_floor_rho\": {},\n", fmt_f(p2.markov_floor_rho)));
    s.push_str(&format!("    \"markov_floor_c_eff\": {},\n", fmt_f(p2.markov_floor_c_eff)));
    s.push_str("    \"schedulers\": [\n");
    for (idx, sc) in p2.schedulers.iter().enumerate() {
        let comma = if idx + 1 < p2.schedulers.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"name\": \"{}\",\n", sc.name));
        s.push_str(&format!("        \"p_same\": {},\n", fmt_f(sc.p_same)));
        s.push_str(&format!("        \"p_orth\": {},\n", fmt_f(sc.p_orth)));
        s.push_str(&format!("        \"p_cross\": {},\n", fmt_f(sc.p_cross)));
        s.push_str(&format!("        \"rho_exact\": {},\n", fmt_f(sc.rho_exact)));
        s.push_str(&format!("        \"c_eff_theory\": {},\n", fmt_f(sc.c_eff_theory)));
        s.push_str(&format!(
            "        \"emp_lag_corr_1_to_4\": [{}, {}, {}, {}],\n",
            fmt_f(sc.emp_lag_corr_1_to_4[0]),
            fmt_f(sc.emp_lag_corr_1_to_4[1]),
            fmt_f(sc.emp_lag_corr_1_to_4[2]),
            fmt_f(sc.emp_lag_corr_1_to_4[3]),
        ));
        s.push_str(&format!(
            "        \"theory_lag_corr_1_to_4\": [{}, {}, {}, {}],\n",
            fmt_f(sc.theory_lag_corr_1_to_4[0]),
            fmt_f(sc.theory_lag_corr_1_to_4[1]),
            fmt_f(sc.theory_lag_corr_1_to_4[2]),
            fmt_f(sc.theory_lag_corr_1_to_4[3]),
        ));
        s.push_str(&format!("        \"emp_c_eff_at_max_t\": {},\n", fmt_f(sc.emp_c_eff_at_max_t)));
        s.push_str(&format!("        \"rms_slope\": {},\n", fmt_f(sc.rms_slope)));
        s.push_str(&format!("        \"frob_slope\": {},\n", fmt_f(sc.frob_slope)));
        s.push_str(&format!("        \"t_crab_sync_rms\": {},\n", fmt_f(sc.t_crab_sync_rms)));
        s.push_str("        \"rows\": ");
        push_horizon_rows(&mut s, "        ", &sc.rows);
        s.push_str(&format!("\n      }}{comma}\n"));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"lru6_emp_c_eff_at_max_t\": {},\n", fmt_f(p2.lru6_emp_c_eff_at_max_t)));
    s.push_str(&format!("    \"lru6_rms_slope\": {},\n", fmt_f(p2.lru6_rms_slope)));
    s.push_str(&format!("    \"lru6_t_crab_sync_rms\": {},\n", fmt_f(p2.lru6_t_crab_sync_rms)));
    s.push_str("    \"lru6_rows\": ");
    push_horizon_rows(&mut s, "    ", &p2.lru6_rows);
    s.push_str("\n  },\n");

    // Part 3
    s.push_str("  \"part_3_d4_spatial_anticorrelation\": {\n");
    s.push_str(&format!("    \"torus_l\": {},\n", p3.torus_l));
    s.push_str(&format!("    \"n_docks\": {},\n", p3.n_docks));
    s.push_str(&format!("    \"degree_exact\": {},\n", p3.degree_exact));
    s.push_str(&format!("    \"ball1_size\": {},\n", p3.ball1_size));
    s.push_str(&format!("    \"indep_iid_m_var_slope\": {},\n", fmt_f(p3.indep_iid_m_var_slope)));
    s.push_str(&format!("    \"indep_urn_m_var_slope\": {},\n", fmt_f(p3.indep_urn_m_var_slope)));
    s.push_str(&format!("    \"sync_pingpong_beta3_s0\": {},\n", fmt_f(p3.sync_pingpong_beta3_s0)));
    s.push_str("    \"indep_scaling_rows\": [\n");
    for (idx, r) in p3.indep_scaling_rows.iter().enumerate() {
        let comma = if idx + 1 < p3.indep_scaling_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m_docks\": {}, \"t_horizon\": {}, \"iid_emp_frob_sq\": {}, \"iid_theory_frob_sq\": {}, \"iid_ratio\": {}, \"urn_emp_frob_sq\": {}, \"urn_theory_frob_sq\": {}, \"urn_ratio\": {}}}{comma}\n",
            r.m_docks,
            r.t_horizon,
            fmt_f(r.iid_emp_frob_sq),
            fmt_f(r.iid_theory_frob_sq),
            fmt_f(r.iid_ratio),
            fmt_f(r.urn_emp_frob_sq),
            fmt_f(r.urn_theory_frob_sq),
            fmt_f(r.urn_ratio),
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"coupling_rows\": [\n");
    for (idx, r) in p3.coupling_rows.iter().enumerate() {
        let comma = if idx + 1 < p3.coupling_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"beta\": {}, \"nn_corr_r1\": {}, \"nnn_corr_r2\": {}, \"xi_est\": {}, \"single_tick_full_s0\": {}, \"single_tick_ball1_s0\": {}, \"boundary_to_full_s0_ratio\": {}, \"no_urn_t48_frob_sq\": {}, \"no_urn_t125_frob_sq\": {}, \"no_urn_t487_frob_sq\": {}, \"no_urn_temporal_rms_slope\": {}, \"with_urn_t48_frob_sq\": {}, \"with_urn_t125_frob_sq\": {}, \"with_urn_t487_frob_sq\": {}, \"with_urn_temporal_rms_slope\": {}, \"with_urn_gain_over_indep_at_t125\": {}}}{comma}\n",
            fmt_f(r.beta),
            fmt_f(r.nn_corr_r1),
            fmt_f(r.nnn_corr_r2),
            fmt_f(r.xi_est),
            fmt_f(r.single_tick_full_s0),
            fmt_f(r.single_tick_ball1_s0),
            fmt_f(r.boundary_to_full_s0_ratio),
            fmt_f(r.no_urn_t48_frob_sq),
            fmt_f(r.no_urn_t125_frob_sq),
            fmt_f(r.no_urn_t487_frob_sq),
            fmt_f(r.no_urn_temporal_rms_slope),
            fmt_f(r.with_urn_t48_frob_sq),
            fmt_f(r.with_urn_t125_frob_sq),
            fmt_f(r.with_urn_t487_frob_sq),
            fmt_f(r.with_urn_temporal_rms_slope),
            fmt_f(r.with_urn_gain_over_indep_at_t125),
        ));
    }
    s.push_str("    ],\n");
    let ca = &p3.causal_d4_audit;
    let fmt_uvec = |v: &[usize]| -> String {
        format!(
            "[{}]",
            v.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(", ")
        )
    };
    s.push_str(&format!(
        "    \"causal_d4_audit\": {{\"torus_l\": {}, \"n_docks\": {}, \"n_steps\": {}, \"changed_inside_cone_by_t\": {}, \"changed_outside_cone_by_t\": {}, \"global_max_outside_cone_changes\": {}}}\n",
        ca.torus_l,
        ca.n_docks,
        ca.n_steps,
        fmt_uvec(&ca.changed_inside_cone_by_t),
        fmt_uvec(&ca.changed_outside_cone_by_t),
        ca.global_max_outside_cone_changes,
    ));
    s.push_str("  },\n");

    // Part 4
    s.push_str("  \"part_4_weyl_irrational_clocks\": {\n");
    s.push_str(&format!("    \"n_phases\": {},\n", p4.n_phases));
    s.push_str("    \"clocks\": [\n");
    for (idx, cl) in p4.clocks.iter().enumerate() {
        let comma = if idx + 1 < p4.clocks.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"name\": \"{}\",\n", cl.name));
        s.push_str(&format!("        \"step_theta\": {},\n", fmt_f(cl.step_theta)));
        s.push_str(&format!("        \"rms_slope\": {},\n", fmt_f(cl.rms_slope)));
        s.push_str(&format!("        \"frob_slope\": {},\n", fmt_f(cl.frob_slope)));
        s.push_str(&format!(
            "        \"t_times_frob_ratio_last_over_first\": {},\n",
            fmt_f(cl.t_times_frob_ratio_last_over_first)
        ));
        s.push_str(&format!(
            "        \"t_crab_sync_rms_est\": {},\n",
            fmt_f(cl.t_crab_sync_rms_est)
        ));
        s.push_str("        \"rows\": [\n");
        for (ri, r) in cl.rows.iter().enumerate() {
            let rc = if ri + 1 < cl.rows.len() { "," } else { "" };
            s.push_str(&format!(
                "          {{\"t_horizon\": {}, \"mean_frob\": {}, \"rms_frob\": {}, \"t_times_rms_frob\": {}, \"mean_dc_over_g2\": {}, \"rms_dc_over_g2\": {}, \"max_dc_over_g2\": {}}}{rc}\n",
                r.t_horizon,
                fmt_f(r.mean_frob),
                fmt_f(r.rms_frob),
                fmt_f(r.t_times_rms_frob),
                fmt_f(r.mean_dc_over_g2),
                fmt_f(r.rms_dc_over_g2),
                fmt_f(r.max_dc_over_g2),
            ));
        }
        s.push_str("        ]\n");
        s.push_str(&format!("      }}{comma}\n"));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 5
    s.push_str("  \"part_5_static_bias_negative_control\": {\n");
    s.push_str(&format!(
        "    \"max_tolerable_static_bias_sync\": {},\n",
        fmt_f(p5.max_tolerable_static_bias_sync)
    ));
    s.push_str(&format!(
        "    \"max_tolerable_static_bias_strict\": {},\n",
        fmt_f(p5.max_tolerable_static_bias_strict)
    ));
    s.push_str("    \"bias_sweep\": [\n");
    for (idx, r) in p5.bias_sweep.iter().enumerate() {
        let comma = if idx + 1 < p5.bias_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"eps_bias\": {}, \"exact_frob_sq\": {}, \"theory_frob_sq\": {}, \"exact_t_spread\": {}, \"theory_t_spread\": {}, \"exact_dc_over_g2\": {}, \"exact_dc_alpha\": {}, \"crab_sync_ratio\": {}}}{comma}\n",
            fmt_f(r.eps_bias),
            fmt_f(r.exact_frob_sq),
            fmt_f(r.theory_frob_sq),
            fmt_f(r.exact_t_spread),
            fmt_f(r.theory_t_spread),
            fmt_f(r.exact_dc_over_g2),
            fmt_f(r.exact_dc_alpha),
            fmt_f(r.crab_sync_ratio),
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"biased_urn_eps\": {},\n", fmt_f(p5.biased_urn_eps)));
    s.push_str(&format!(
        "    \"biased_urn_asymptotic_slope\": {},\n",
        fmt_f(p5.biased_urn_asymptotic_slope)
    ));
    s.push_str("    \"biased_urn_rows\": [\n");
    for (idx, r) in p5.biased_urn_rows.iter().enumerate() {
        let comma = if idx + 1 < p5.biased_urn_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"t_horizon\": {}, \"urn_biased_rms_dc_over_g2\": {}, \"static_floor_dc_over_g2\": {}, \"ratio_to_floor\": {}}}{comma}\n",
            r.t_horizon,
            fmt_f(r.urn_biased_rms_dc_over_g2),
            fmt_f(r.static_floor_dc_over_g2),
            fmt_f(r.ratio_to_floor),
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();

    let l_size = match cfg.mode {
        RunMode::Smoke => 6,
        RunMode::Full => 8,
    };
    let m0 = 0.45;
    let m_ph = 0.35;
    let g2_alpha = 4.0 * PI * ALPHA_QED;

    let mut tensors = [FrameOneLoopTensor {
        delta_c_over_g2: 0.0,
        c_mat: [[0.0; 4]; 4],
    }; 12];
    for tri in 0..3 {
        for ax in 0..4 {
            tensors[tri * 4 + ax] = eval_one_loop_frame(tri, ax, l_size, m0, m_ph);
        }
    }

    let p1 = run_part_1(cfg.mode, &tensors, g2_alpha);
    let p2 = run_part_2(cfg.mode, &tensors, g2_alpha);
    let p3 = run_part_3(cfg.mode);
    let p4 = run_part_4(cfg.mode, &tensors, g2_alpha);
    let p5 = run_part_5(cfg.mode, &tensors, g2_alpha);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_results(cfg.mode, wall_ms, l_size, &p1, &p2, &p3, &p4, &p5);

    let out_path = Path::new(&cfg.out_path);
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    fs::write(out_path, json).expect("failed to write results JSON");

    println!(
        "[local-negcorr-lorentz-rust] mode={} L={} wall={:.2}ms -> {}",
        cfg.mode.as_str(),
        l_size,
        wall_ms,
        cfg.out_path
    );
    println!(
        "  Part 1: iid slope={:.3} (T_Crab={:.2e}) vs 12-bit urn slope={:.3} (T_Crab={:.2e}), compression={:.2e}x; Exp(1) dwell urn slope={:.3}",
        p1.iid_rms_slope,
        p1.iid_t_crab_sync_rms,
        p1.urn_rand_phase_rms_slope,
        p1.urn_t_crab_sync_rms,
        p1.crab_compression_rms,
        p1.urn_exp_dwell_rms_slope,
    );
    println!(
        "  Part 2: Markov antipodal(0.325) c_eff={:.4} (th {:.4}, slope={:.3}); sticky(0.64) c_eff={:.4} (th {:.4}); LRU-6 c_eff={:.4} (slope={:.3})",
        p2.schedulers[2].emp_c_eff_at_max_t,
        p2.schedulers[2].c_eff_theory,
        p2.schedulers[2].rms_slope,
        p2.schedulers[3].emp_c_eff_at_max_t,
        p2.schedulers[3].c_eff_theory,
        p2.lru6_emp_c_eff_at_max_t,
        p2.lru6_rms_slope,
    );
    println!(
        "  Part 3: D4 L=4 M=128 (deg 24) indep slopes iid={:.3}/urn={:.3}; async beta=2.0 S0_full={:.4} S0_ball1={:.4} (sync pingpong={:.1}x) with_urn_slope={:.3}; L=6 causal outside_cone={}",
        p3.indep_iid_m_var_slope,
        p3.indep_urn_m_var_slope,
        p3.coupling_rows.last().unwrap().single_tick_full_s0,
        p3.coupling_rows.last().unwrap().single_tick_ball1_s0,
        p3.sync_pingpong_beta3_s0,
        p3.coupling_rows.last().unwrap().with_urn_temporal_rms_slope,
        p3.causal_d4_audit.global_max_outside_cone_changes,
    );
    println!(
        "  Part 4: golden Weyl slope={:.3} (T_Crab~{:.2e}), stratified slope={:.3}, rational 1/4 slope={:.3}",
        p4.clocks[0].rms_slope,
        p4.clocks[0].t_crab_sync_rms_est,
        p4.clocks[2].rms_slope,
        p4.clocks[3].rms_slope,
    );
    println!(
        "  Part 5: max static bias sync={:.3e}; biased urn asymptotic slope={:.4} (ratio_to_floor={:.4})",
        p5.max_tolerable_static_bias_sync,
        p5.biased_urn_asymptotic_slope,
        p5.biased_urn_rows.last().unwrap().ratio_to_floor,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_quad_inner_exact_triality_orthogonality() {
        for a in 0..12 {
            let ua = frame_slicing_unit_vec(a);
            for b in 0..12 {
                let ub = frame_slicing_unit_vec(b);
                let dot = ua[0] * ub[0] + ua[1] * ub[1] + ua[2] * ub[2] + ua[3] * ub[3];
                let exact = dot * dot - 0.25;
                assert!((exact - quad_inner(a, b)).abs() < 1e-14);
            }
        }
    }

    #[test]
    fn test_subset_census_exact_bounds() {
        let c = run_subset_census();
        assert_eq!(c.n_subsets, 4096);
        assert!((c.max_frob_sq - 3.0).abs() < 1e-13);
        assert!((c.random_phase_mean_frob_sq - 13.0 / 8.0).abs() < 1e-13);
        assert!((c.r6_mean_frob_sq - 27.0 / 11.0).abs() < 1e-13);
    }

    #[test]
    fn test_local_urn_exact_cycle_zero_imbalance() {
        let mut rng = SplitMix64::new(0x1234_5678_9abc_def0);
        let mut urn = LocalUrn12::new();
        let mut counts = [0usize; 12];
        for _ in 0..1200 {
            counts[urn.draw_uniform(&mut rng)] += 1;
        }
        for c in counts {
            assert_eq!(c, 100);
        }
        let w = [1.0 / 12.0; 12];
        let (spread, frob_sq) = eval_traceless_t_metrics(&w);
        assert!(spread < 1e-14 && frob_sq < 1e-14);
    }

    #[test]
    fn test_d4_torus_exact_24_distinct_neighbors_and_symmetry() {
        let torus = build_d4_torus(4);
        assert_eq!(torus.n_docks, 128);
        for x in 0..torus.n_docks {
            let mut nbs = torus.neighbors[x].to_vec();
            nbs.sort_unstable();
            nbs.dedup();
            assert_eq!(nbs.len(), 24);
            for &y in &nbs {
                assert_ne!(x, y);
                assert!(torus.neighbors[y].contains(&x));
            }
        }
    }

    #[test]
    fn test_static_bias_exact_frob_and_spread() {
        let eps = 0.0073;
        let mut w = [1.0 / 12.0 - eps / 11.0; 12];
        w[0] = 1.0 / 12.0 + eps;
        let (spread, frob_sq) = eval_traceless_t_metrics(&w);
        assert!((frob_sq - (108.0 / 121.0) * eps * eps).abs() < 1e-14);
        assert!((spread - (12.0 / 11.0) * eps).abs() < 1e-14);
    }

    #[test]
    fn test_markov_eigenvector_identity() {
        let p_same = 0.0;
        let p_orth = 0.30;
        let p_cross = 0.0125;
        let rho = p_same - p_orth;
        for f in 0..12 {
            let mut sum = 0.0;
            for g in 0..12 {
                let p = if g == f {
                    p_same
                } else if g / 4 == f / 4 {
                    p_orth
                } else {
                    p_cross
                };
                sum += p * quad_inner(f, g);
            }
            assert!((sum - rho * 0.75).abs() < 1e-14);
        }
    }
}
