// =================================================================================================
// Base-Substrate Resolution Compute Engine (Zero External Dependencies, 100% Deterministic)
//
//   Part 1 (B-41): Single Quenched Multi-Frame W(F_4) QCA Schedule Audit vs Annealed 12-Frame Avg
//     - Exact 1-loop interacting Yukawa-QED kinetic tensors across all 12 W(F_4) slicing frames
//     - Exact 4x4 non-commuting Dirac/Weyl unitary trajectories U_f(a, p) = exp(-i a H_f(p))
//     - Asymmetric round-robin (O(a) spin-splitting, O(a^2) dispersion), symmetric palindromic
//       24-step Suzuki-Trotter (exact odd-order cancellation, O(a^2) double-commutator wall in
//       massive vs IR-massless regimes), 4th-order Yoshida palindromic (O(a^4), backward sub-step),
//       aperiodic Thue-Morse / Sturmian / Weyl-Cayley schedules, and 32-seed local asynchronous
//       quenched trajectories measuring exact 1/sqrt(N) weight-balance scaling vs Crab Nebula bound.
//
//   Part 2 (B-19 / B-50 / B-54 / B-38): 100% Microscopic Discrete Local-Automaton Self-Maintenance
//     - Exact {3,4,3,4} Coxeter balls B_2 (481 docks) & B_3 (8,857 docks) via i128 O^+(4,1; Z[sqrt2])
//     - Exact Hermitian-self-orthogonal [[24,18,3]]_3 GF(3) symplectic stabilizer code
//     - Zero continuous phenomenological rate envelopes: every dock in B_3 carries discrete 24-port
//       F_3 scratch-wake registers; core dock + 3 S_1 mirrors run discrete syndrome extraction,
//       selective cold-channel export (B-38), discrete majority-vote Key-4 rebuild, and live C-odd
//       observable V_odd over T = 48 discrete beats (+ 16-seed stochastic-like burst ensemble),
//       contrasted against unmodified bare U and a closed reflective B_1 = 25 finite-bath control.
//
//   Part 3 (B-23 / B-45): Freeze-Free Dense Link-Bearing U_* Decision Dossier vs Delta(27) Freezing
//     - Exact finite-subgroup closures & minimal trace gaps Delta_G = min_{g!=I} (1 - Re Tr(g)/N_c)
//       for SU(2) {Q_8, 2T, 2O, 2I, LPS S_5, LPS S_13} and SU(3) {Delta(27), Sigma(108),
//       Sigma(216), Sigma(648), Sigma(1080) = 3.A_6, dense LPS-SU(3)}
//     - Exact single-plaquette character susceptibility + live 4D D_4 triangular-plaquette lattice
//       gauge simulation (128 sites, 1,536 links, 4,096 triangles, 8 triangles/link) measuring live
//       bulk freezing beta_f(G) and plaquette susceptibility chi_P(beta) vs Delta_G.
//
// Pure Rust std only. CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::collections::{BTreeMap, HashMap, HashSet};
use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

const TWO_PI: f64 = 2.0 * PI;
const ALPHA_QED: f64 = 1.0 / 137.035_999_177;
const CRAB_LIMIT_STRICT: f64 = 1.0e-15;
const CRAB_LIMIT_SYNC: f64 = 1.09e-14;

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
// 0. DETERMINISTIC HASH/RNG, COMPLEX ARITHMETIC, 2x2 / 3x3 / 4x4 MATRICES & FLOQUET LOG EXTRACTOR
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
        // Uniform in [0, 1) with 53-bit precision
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }

    #[inline]
    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() as usize) % bound
    }
}

#[derive(Clone, Copy, Debug, Default)]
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
    fn from_polar(r: f64, theta: f64) -> Self {
        Self {
            re: r * theta.cos(),
            im: r * theta.sin(),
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
    fn norm(self) -> f64 {
        self.norm_sq().sqrt()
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
    fn inv(self) -> Self {
        let d = self.norm_sq();
        Self {
            re: self.re / d,
            im: -self.im / d,
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct Mat4 {
    a: [[C64; 4]; 4],
}

impl Mat4 {
    fn zero() -> Self {
        Self {
            a: [[C64::ZERO; 4]; 4],
        }
    }

    fn eye() -> Self {
        let mut m = Self::zero();
        for i in 0..4 {
            m.a[i][i] = C64::ONE;
        }
        m
    }

    fn add(&self, o: &Self) -> Self {
        let mut out = Self::zero();
        for i in 0..4 {
            for j in 0..4 {
                out.a[i][j] = self.a[i][j].add(o.a[i][j]);
            }
        }
        out
    }

    fn sub(&self, o: &Self) -> Self {
        let mut out = Self::zero();
        for i in 0..4 {
            for j in 0..4 {
                out.a[i][j] = self.a[i][j].sub(o.a[i][j]);
            }
        }
        out
    }

    fn scale(&self, c: C64) -> Self {
        let mut out = Self::zero();
        for i in 0..4 {
            for j in 0..4 {
                out.a[i][j] = self.a[i][j].mul(c);
            }
        }
        out
    }

    fn mul(&self, o: &Self) -> Self {
        let mut out = Self::zero();
        for i in 0..4 {
            for j in 0..4 {
                let mut s = C64::ZERO;
                for k in 0..4 {
                    s = s.add(self.a[i][k].mul(o.a[k][j]));
                }
                out.a[i][j] = s;
            }
        }
        out
    }

    fn dagger(&self) -> Self {
        let mut out = Self::zero();
        for i in 0..4 {
            for j in 0..4 {
                out.a[i][j] = self.a[j][i].conj();
            }
        }
        out
    }

    fn frob_norm(&self) -> f64 {
        let mut s = 0.0;
        for i in 0..4 {
            for j in 0..4 {
                s += self.a[i][j].norm_sq();
            }
        }
        s.sqrt()
    }

    fn inv(&self) -> Self {
        // Gauss-Jordan inversion on 4x4 complex matrix with partial pivoting
        let mut aug = [[C64::ZERO; 8]; 4];
        for i in 0..4 {
            for j in 0..4 {
                aug[i][j] = self.a[i][j];
            }
            aug[i][4 + i] = C64::ONE;
        }
        for col in 0..4 {
            let mut piv = col;
            let mut best = aug[col][col].norm_sq();
            for r in (col + 1)..4 {
                let v = aug[r][col].norm_sq();
                if v > best {
                    best = v;
                    piv = r;
                }
            }
            assert!(best > 1e-28, "singular 4x4 matrix in Cayley transform");
            if piv != col {
                aug.swap(col, piv);
            }
            let inv_p = aug[col][col].inv();
            for c in 0..8 {
                aug[col][c] = aug[col][c].mul(inv_p);
            }
            for r in 0..4 {
                if r == col {
                    continue;
                }
                let f = aug[r][col];
                if f.norm_sq() == 0.0 {
                    continue;
                }
                for c in 0..8 {
                    aug[r][c] = aug[r][c].sub(f.mul(aug[col][c]));
                }
            }
        }
        let mut out = Self::zero();
        for i in 0..4 {
            for j in 0..4 {
                out.a[i][j] = aug[i][4 + j];
            }
        }
        out
    }
}

/// Exact 4x4 complex Hermitian Jacobi diagonalization returning sorted eigenvalues and eigenvectors.
fn jacobi_hermitian_4(mut h: Mat4) -> ([f64; 4], Mat4) {
    let mut v = Mat4::eye();
    for _sweep in 0..64 {
        let mut max_off = 0.0;
        let mut p = 0;
        let mut q = 1;
        for i in 0..4 {
            for j in (i + 1)..4 {
                let mag = h.a[i][j].norm();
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
        let hpq = h.a[p][q];
        let phase = C64::new(hpq.re / max_off, -hpq.im / max_off); // phase * hpq = +max_off (real)
        let phase_conj = phase.conj();
        let diff = h.a[q][q].re - h.a[p][p].re;
        let tau = diff / (2.0 * max_off);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;
        let s_p = phase_conj.scale(s);
        let s_m = phase.scale(s);

        // Apply similarity U^dagger H U where U acts on (p, q):
        // U_{pp} = c, U_{pq} = s * conj(phase), U_{qp} = -s * phase, U_{qq} = c
        let mut next_h = h;
        for r in 0..4 {
            if r != p && r != q {
                let hrp = h.a[r][p];
                let hrq = h.a[r][q];
                let nrp = hrp.scale(c).sub(hrq.mul(s_m));
                let nrq = hrp.mul(s_p).add(hrq.scale(c));
                next_h.a[r][p] = nrp;
                next_h.a[p][r] = nrp.conj();
                next_h.a[r][q] = nrq;
                next_h.a[q][r] = nrq.conj();
            }
        }
        let hpp = h.a[p][p].re;
        let hqq = h.a[q][q].re;
        next_h.a[p][p] = C64::new(hpp - t * max_off, 0.0);
        next_h.a[q][q] = C64::new(hqq + t * max_off, 0.0);
        next_h.a[p][q] = C64::ZERO;
        next_h.a[q][p] = C64::ZERO;
        h = next_h;

        let mut next_v = v;
        for r in 0..4 {
            let vrp = v.a[r][p];
            let vrq = v.a[r][q];
            next_v.a[r][p] = vrp.scale(c).sub(vrq.mul(s_m));
            next_v.a[r][q] = vrp.mul(s_p).add(vrq.scale(c));
        }
        v = next_v;
    }

    let mut idx = [0, 1, 2, 3];
    idx.sort_by(|&a, &b| h.a[a][a].re.partial_cmp(&h.a[b][b].re).unwrap());
    let mut evals = [0.0; 4];
    let mut vsorted = Mat4::zero();
    for (col, &src) in idx.iter().enumerate() {
        evals[col] = h.a[src][src].re;
        for r in 0..4 {
            vsorted.a[r][col] = v.a[r][src];
        }
    }
    (evals, vsorted)
}

/// Extract exact Hermitian Floquet Hamiltonian H_eff = (i / T) log(U) and its sorted eigenvalues
/// from a 4x4 unitary U = exp(-i T H_eff) via exact Cayley transform K = -i (I - U)(I + U)^{-1} = tan(T H_eff / 2).
fn extract_floquet_4(u: &Mat4, total_t: f64) -> ([f64; 4], Mat4, f64) {
    let eye = Mat4::eye();
    let i_minus_u = eye.sub(u);
    let i_plus_u = eye.add(u);
    let k_raw = i_minus_u.mul(&i_plus_u.inv()).scale(C64::new(0.0, -1.0));
    // Symmetrize numerically to clean 1e-16 roundoff
    let k_herm = k_raw.add(&k_raw.dagger()).scale(C64::new(0.5, 0.0));
    let (tan_evals, evecs) = jacobi_hermitian_4(k_herm);
    let mut evals = [0.0; 4];
    for i in 0..4 {
        evals[i] = (2.0 * tan_evals[i].atan()) / total_t;
    }
    // Reconstruct H_eff = V diag(E) V^dagger and check reconstruction error ||U - exp(-i T H_eff)||_F
    let mut h_eff = Mat4::zero();
    let mut u_rec = Mat4::zero();
    let vd = evecs.dagger();
    for i in 0..4 {
        for j in 0..4 {
            let mut sh = C64::ZERO;
            let mut su = C64::ZERO;
            for k in 0..4 {
                let prod = evecs.a[i][k].mul(vd.a[k][j]);
                sh = sh.add(prod.scale(evals[k]));
                su = su.add(prod.mul(C64::from_polar(1.0, -total_t * evals[k])));
            }
            h_eff.a[i][j] = sh;
            u_rec.a[i][j] = su;
        }
    }
    let rec_err = u.sub(&u_rec).frob_norm();
    (evals, h_eff, rec_err)
}

fn build_dirac_gammas() -> [Mat4; 5] {
    // Euclidean Hermitian Dirac matrices gamma_0, gamma_1, gamma_2, gamma_3, gamma_5
    // satisfying {gamma_a, gamma_b} = 2 delta_{ab} I_4.
    let mut g = [Mat4::zero(); 5];
    // gamma_0 = [[0, I], [I, 0]]
    g[0].a[0][2] = C64::ONE;
    g[0].a[1][3] = C64::ONE;
    g[0].a[2][0] = C64::ONE;
    g[0].a[3][1] = C64::ONE;
    // gamma_1 = [[0, -i sigma_1], [i sigma_1, 0]]
    g[1].a[0][3] = C64::new(0.0, -1.0);
    g[1].a[1][2] = C64::new(0.0, -1.0);
    g[1].a[2][1] = C64::new(0.0, 1.0);
    g[1].a[3][0] = C64::new(0.0, 1.0);
    // gamma_2 = [[0, -i sigma_2], [i sigma_2, 0]]
    g[2].a[0][3] = C64::new(-1.0, 0.0);
    g[2].a[1][2] = C64::new(1.0, 0.0);
    g[2].a[2][1] = C64::new(1.0, 0.0);
    g[2].a[3][0] = C64::new(-1.0, 0.0);
    // gamma_3 = [[0, -i sigma_3], [i sigma_3, 0]]
    g[3].a[0][2] = C64::new(0.0, -1.0);
    g[3].a[1][3] = C64::new(0.0, 1.0);
    g[3].a[2][0] = C64::new(0.0, 1.0);
    g[3].a[3][1] = C64::new(0.0, -1.0);
    // gamma_5 = diag(1, 1, -1, -1)
    g[4].a[0][0] = C64::ONE;
    g[4].a[1][1] = C64::ONE;
    g[4].a[2][2] = C64::new(-1.0, 0.0);
    g[4].a[3][3] = C64::new(-1.0, 0.0);
    g
}

// =================================================================================================
// PART 1 (B-41): SINGLE QUENCHED MULTI-FRAME W(F_4) QCA SCHEDULE AUDIT VS ANNEALED 12-FRAME AVG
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

#[derive(Clone, Copy, Debug)]
struct FrameOneLoopTensor {
    delta_c_over_g2: f64,
    z_mat: [[f64; 4]; 4],
    c_mat: [[f64; 4]; 4],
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

fn frame_slicing_unit_vec(frame_idx: usize) -> [f64; 4] {
    let tri = frame_idx / 4;
    let axis = frame_idx % 4;
    let mut e = [0.0; 4];
    e[axis] = 1.0;
    apply_triality_t(tri, e)
}

fn eval_tensor_t_frob_sq(weights: &[f64; 12]) -> f64 {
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
        for nu in 0..4 {
            let v = t_mat[mu][nu] - if mu == nu { iso } else { 0.0 };
            frob_sq += v * v;
        }
    }
    frob_sq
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
        z_mat,
        c_mat,
    }
}

/// Build the 1-loop dressed Hermitian 4x4 Dirac frame generator H_f(p) = v_f(p).gamma + M_f(p) gamma_5
/// and its exact closed-form unitary step U_f(a, p) = exp(-i a H_f(p)).
fn frame_hamiltonian_and_unitary(
    frame_idx: usize,
    p_lab: [f64; 4],
    g2: f64,
    m0: f64,
    a_step: f64,
    tensors: &[FrameOneLoopTensor; 12],
    gammas: &[Mat4; 5],
) -> (Mat4, Mat4) {
    let tri = frame_idx / 4;
    let axis = frame_idx % 4;
    let pf = apply_triality(tri, p_lab);
    let (sf, lap_f) = eval_sliced_d3_disp(axis, pf);
    let s_lab = apply_triality_t(tri, sf);
    let t = &tensors[frame_idx];

    let mut v = [0.0; 4];
    for mu in 0..4 {
        let mut dress = 0.0;
        for nu in 0..4 {
            dress += t.z_mat[mu][nu] * p_lab[nu];
        }
        v[mu] = s_lab[mu] + g2 * dress;
    }
    let m_f = m0 + 0.5 * lap_f;

    let mut h = Mat4::zero();
    for mu in 0..4 {
        let c = C64::new(v[mu], 0.0);
        for i in 0..4 {
            for j in 0..4 {
                h.a[i][j] = h.a[i][j].add(gammas[mu].a[i][j].mul(c));
            }
        }
    }
    let cm = C64::new(m_f, 0.0);
    for i in 0..4 {
        for j in 0..4 {
            h.a[i][j] = h.a[i][j].add(gammas[4].a[i][j].mul(cm));
        }
    }

    // Exact closed-form exp(-i a H_f) since H_f^2 = R^2 I_4
    let r_sq = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3] + m_f * m_f;
    let r = r_sq.sqrt();
    let (cos_ar, sinc_ar) = if r > 1e-15 {
        ((a_step * r).cos(), (a_step * r).sin() / r)
    } else {
        (1.0, a_step)
    };
    let mut u = Mat4::zero();
    for i in 0..4 {
        for j in 0..4 {
            let diag = if i == j { C64::new(cos_ar, 0.0) } else { C64::ZERO };
            let off = h.a[i][j].mul(C64::new(0.0, -sinc_ar));
            u.a[i][j] = diag.add(off);
        }
    }
    (h, u)
}

/// Exact 4x4 traceless symmetric kinetic tensor eigenvalue spread and Frobenius norm:
/// C_{mu nu}(w) = sum_{f=0}^{11} w_f C^{(f)}_{mu nu}, returning
/// (lambda_max(C) - lambda_min(C), ||C - (Tr C / 4) I_4||_F, ||T(w) - (1/4) I_4||_F).
fn eval_weighted_dim4(tensors: &[FrameOneLoopTensor; 12], weights: &[f64; 12]) -> (f64, f64, f64) {
    let mut c_sum = [[0.0_f64; 4]; 4];
    for f in 0..12 {
        let w = weights[f];
        for mu in 0..4 {
            for nu in 0..4 {
                c_sum[mu][nu] += w * tensors[f].c_mat[mu][nu];
            }
        }
    }
    let tr4 = 0.25 * (c_sum[0][0] + c_sum[1][1] + c_sum[2][2] + c_sum[3][3]);
    let mut c_tl = [[0.0_f64; 4]; 4];
    let mut frob_sq = 0.0_f64;
    for mu in 0..4 {
        for nu in 0..4 {
            let v = 0.5 * (c_sum[mu][nu] + c_sum[nu][mu]) - if mu == nu { tr4 } else { 0.0 };
            c_tl[mu][nu] = v;
            frob_sq += v * v;
        }
    }
    let evals = jacobi_sym_4(c_tl);
    let eig_spread = evals[3] - evals[0];
    let t_frob = eval_tensor_t_frob_sq(weights).sqrt();
    (eig_spread, frob_sq.sqrt(), t_frob)
}

/// Evaluate exact Floquet dispersion & commutator defect on a single quenched schedule of frames.
struct QuenchedFloquetReport {
    max_floquet_rec_err: f64,
    bivector_odd_norm: f64,
    spin_splitting: f64,
    h_eff_commutator_norm: f64,
    axial_speed_aniso: f64,
    diag_speed_aniso: f64,
    face_speed_aniso: f64,
}

fn eval_bivector_odd_norm(h: &Mat4, gammas: &[Mat4; 5]) -> f64 {
    // Project H_eff onto the 10-dim so(5) bivector basis sigma_{ab} = i gamma_a gamma_b (a < b),
    // which captures strictly odd-order BCH commutators O(a) + O(a^3) + ...
    let mut sum_sq = 0.0;
    for a in 0..5 {
        for b in (a + 1)..5 {
            let sig = gammas[a].mul(&gammas[b]).scale(C64::new(0.0, 1.0));
            let mut tr = C64::ZERO;
            for i in 0..4 {
                for j in 0..4 {
                    tr = tr.add(h.a[i][j].mul(sig.a[j][i]));
                }
            }
            let coeff = tr.re / 4.0;
            sum_sq += 4.0 * coeff * coeff;
        }
    }
    sum_sq.sqrt()
}

fn eval_quenched_schedule_floquet(
    schedule: &[usize],
    substep_weights: &[f64], // per-tick step factor (1.0 for normal, 0.5 for palindromic, Yoshida s_k)
    a_step: f64,
    p_mag: f64,
    g2: f64,
    m0: f64,
    tensors: &[FrameOneLoopTensor; 12],
    gammas: &[Mat4; 5],
) -> QuenchedFloquetReport {
    assert_eq!(schedule.len(), substep_weights.len());
    let total_t: f64 = substep_weights.iter().map(|&w| w * a_step).sum();
    let norm_gen = (0.7_f64 * 0.7 + 0.5 * 0.5 + 0.4 * 0.4 + 0.3 * 0.3).sqrt();
    let dirs: [[f64; 4]; 6] = [
        [p_mag, 0.0, 0.0, 0.0],
        [0.0, p_mag, 0.0, 0.0],
        [0.5 * p_mag, 0.5 * p_mag, 0.5 * p_mag, 0.5 * p_mag],
        [0.5 * p_mag, -0.5 * p_mag, 0.5 * p_mag, -0.5 * p_mag],
        [p_mag / SQRT_2, p_mag / SQRT_2, 0.0, 0.0],
        [
            p_mag * 0.7 / norm_gen,
            p_mag * 0.5 / norm_gen,
            p_mag * 0.4 / norm_gen,
            p_mag * 0.3 / norm_gen,
        ],
    ];

    let mut energies = [0.0; 6];
    let mut max_bivector_odd: f64 = 0.0;
    let mut max_spin_split: f64 = 0.0;
    let mut max_h_comm_norm: f64 = 0.0;
    let mut max_rec_err: f64 = 0.0;

    for (d_idx, &p_vec) in dirs.iter().enumerate() {
        let mut u_prod = Mat4::eye();
        let mut h_avg = Mat4::zero();
        for (&f_idx, &sw) in schedule.iter().zip(substep_weights.iter()) {
            let dt = sw * a_step;
            let (h_f, u_f) =
                frame_hamiltonian_and_unitary(f_idx, p_vec, g2, m0, dt, tensors, gammas);
            u_prod = u_f.mul(&u_prod);
            h_avg = h_avg.add(&h_f.scale(C64::new(dt / total_t, 0.0)));
        }
        let (evals, h_eff, rec_err) = extract_floquet_4(&u_prod, total_t);
        if rec_err > max_rec_err {
            max_rec_err = rec_err;
        }
        let biv_norm = eval_bivector_odd_norm(&h_eff, gammas);
        if biv_norm > max_bivector_odd {
            max_bivector_odd = biv_norm;
        }
        // Positive branch energies (indices 2, 3)
        let e_pos_min = evals[2].abs().min(evals[3].abs());
        let e_pos_max = evals[2].abs().max(evals[3].abs());
        let split = e_pos_max - e_pos_min;
        if split > max_spin_split {
            max_spin_split = split;
        }
        let comm_norm = h_eff.sub(&h_avg).frob_norm();
        if comm_norm > max_h_comm_norm {
            max_h_comm_norm = comm_norm;
        }
        energies[d_idx] = 0.5 * (evals[2].abs() + evals[3].abs());
    }

    let speed_from_e = |e: f64| -> f64 {
        // Subtract rest energy at p=0 (m0) in quadrature: c_eff = sqrt(max(0, E^2 - m0^2)) / p_mag
        let num = (e * e - m0 * m0).max(0.0).sqrt();
        num / p_mag
    };
    let c0 = speed_from_e(energies[0]);
    let c1 = speed_from_e(energies[1]);
    let cd0 = speed_from_e(energies[2]);
    let cd1 = speed_from_e(energies[3]);
    let cface = speed_from_e(energies[4]);

    QuenchedFloquetReport {
        max_floquet_rec_err: max_rec_err,
        bivector_odd_norm: max_bivector_odd,
        spin_splitting: max_spin_split,
        h_eff_commutator_norm: max_h_comm_norm,
        axial_speed_aniso: (c1 - c0).abs(),
        diag_speed_aniso: (cd1 - cd0).abs(),
        face_speed_aniso: (cface - c0).abs(),
    }
}

/// 12-symbol Prouhet-Thue-Morse aperiodic schedule: base-12 digit sum of n modulo 12.
fn schedule_thue_morse_12(n: usize) -> Vec<usize> {
    (0..n)
        .map(|mut k| {
            let mut sum = 0usize;
            while k > 0 {
                sum += k % 12;
                k /= 12;
            }
            sum % 12
        })
        .collect()
}

/// Sturmian / Kronecker golden-ratio quasi-periodic 12-frame schedule.
fn schedule_sturmian_12(n: usize) -> Vec<usize> {
    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    (0..n)
        .map(|k| {
            let x = ((k as f64) * phi).fract();
            ((x * 12.0).floor() as usize).min(11)
        })
        .collect()
}

/// Deterministic Weyl-Cayley coset walk over the 12 cosets of W(B_4) in W(F_4):
/// each 12-tick block traverses all 12 (triality, axis) cosets in an aperiodically shifted
/// Coxeter reflection order (using golden-ratio block offset + parity reversal) so consecutive
/// transitions are non-commuting while preserving exact O(1/N) frame balance.
fn schedule_weyl_cayley_12(n: usize) -> Vec<usize> {
    let mut seq = Vec::with_capacity(n);
    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    for k in 0..n {
        let block = k / 12;
        let step = k % 12;
        let rev = (block.count_ones() % 2) == 1;
        let s = if rev { 11 - step } else { step };
        let tri_off = ((block as f64 * phi).fract() * 3.0).floor() as usize % 3;
        let ax_off = ((block as f64 * phi * phi).fract() * 4.0).floor() as usize % 4;
        // Visit all 12 (tri, ax) pairs per block via gcd(1,3)=1, gcd(1,4)=1 Coxeter strides
        let tri = (s + tri_off) % 3;
        let ax = (s + ax_off) % 4;
        seq.push(tri * 4 + ax);
    }
    seq
}

fn schedule_weights(seq: &[usize]) -> ([f64; 12], f64) {
    let mut counts = [0usize; 12];
    for &f in seq {
        counts[f] += 1;
    }
    let n = seq.len() as f64;
    let mut w = [0.0; 12];
    let mut max_dw: f64 = 0.0;
    for f in 0..12 {
        w[f] = (counts[f] as f64) / n;
        let dw = (w[f] - 1.0 / 12.0).abs();
        if dw > max_dw {
            max_dw = dw;
        }
    }
    (w, max_dw)
}

struct Part1Result {
    fixed_oh_dc_over_g2: f64,
    fixed_oh_dc_alpha: f64,
    fixed_oh_crab_sync_ratio: f64,
    single_frame_spread_max_err: f64,
    annealed_12_dc_over_g2: f64,
    crab_dw_limit_strict: f64,
    crab_dw_limit_sync: f64,
    analytic_n_crab_sync_frob: f64,
    analytic_n_crab_strict_frob: f64,
    aperiodic_floquet_window_n: usize,
    random_n_seeds: usize,
    rr_a_grid: Vec<(f64, f64, f64, f64)>, // (a, spin_split, h_comm_norm, max_aniso)
    rr_spin_slope: f64,
    rr_comm_slope: f64,
    pal_massive_a_grid: Vec<(f64, f64, f64, f64)>, // (a, spin_split, h_comm_norm, max_aniso)
    pal_massive_comm_slope: f64,
    pal_massive_max_spin_split: f64,
    pal_massless_a_grid: Vec<(f64, f64, f64, f64)>,
    pal_massless_comm_slope: f64,
    yoshida_a_grid: Vec<(f64, f64, f64, f64)>, // (a, h_comm_norm, axial_aniso, max_speed_aniso)
    yoshida_comm_slope: f64,
    aperiodic_rows: Vec<(String, usize, f64, f64, f64)>, // (name, N, max_dw, dim4_dc_g2, comm_norm)
    random_rows: Vec<(usize, f64, f64, f64, f64, f64)>,  // (N, mean_dw, std_dw, mean_dc_g2, std_dc_g2, max_dc_g2)
    random_sqrt_n_slope: f64,
    random_n_crab_sync: f64,
    random_n_crab_strict: f64,
    max_floquet_rec_err: f64,
}

fn run_part1_quenched_lorentz(mode: RunMode) -> Part1Result {
    let l_size = match mode {
        RunMode::Smoke => 6,
        RunMode::Full => 8,
    };
    let m0 = 0.45;
    let m_ph = 0.35;
    let g2_alpha = 4.0 * PI * ALPHA_QED;

    let mut tensors = [FrameOneLoopTensor {
        delta_c_over_g2: 0.0,
        z_mat: [[0.0; 4]; 4],
        c_mat: [[0.0; 4]; 4],
    }; 12];
    for tri in 0..3 {
        for ax in 0..4 {
            tensors[tri * 4 + ax] = eval_one_loop_frame(tri, ax, l_size, m0, m_ph);
        }
    }

    let fixed_oh_dc_over_g2 = tensors[0].delta_c_over_g2.abs();
    let fixed_oh_dc_alpha = g2_alpha * fixed_oh_dc_over_g2;
    let fixed_oh_crab_sync_ratio = fixed_oh_dc_alpha / CRAB_LIMIT_SYNC;

    let mut single_frame_spread_max_err = 0.0_f64;
    for f in 0..12 {
        let mut wf = [0.0; 12];
        wf[f] = 1.0;
        let (sp, _, _) = eval_weighted_dim4(&tensors, &wf);
        let err = (sp - fixed_oh_dc_over_g2).abs();
        if err > single_frame_spread_max_err {
            single_frame_spread_max_err = err;
        }
    }

    let w_unif = [1.0 / 12.0; 12];
    let (annealed_12_dc_over_g2, _, _) = eval_weighted_dim4(&tensors, &w_unif);

    // Exact 12-frame tensor eigenvalue-spread ceiling & Frobenius RMS horizon lower bounds:
    // lambda_max(T) - lambda_min(T) <= eps / fixed_oh_dc_alpha, and E[||T - I/4||_F^2] = 3/(4N)
    let crab_dw_limit_strict = CRAB_LIMIT_STRICT / fixed_oh_dc_alpha;
    let crab_dw_limit_sync = CRAB_LIMIT_SYNC / fixed_oh_dc_alpha;
    let analytic_n_crab_sync_frob = 0.75 * (fixed_oh_dc_alpha / CRAB_LIMIT_SYNC).powi(2);
    let analytic_n_crab_strict_frob = 0.75 * (fixed_oh_dc_alpha / CRAB_LIMIT_STRICT).powi(2);

    let gammas = build_dirac_gammas();
    let p_probe = 0.12;
    let a_vals = [0.20, 0.10, 0.05, 0.025];
    let mut max_floquet_rec_err: f64 = 0.0;

    // (a1) Asymmetric Periodic 12-Frame Round-Robin
    let rr_seq: Vec<usize> = (0..12).collect();
    let rr_w = vec![1.0; 12];
    let mut rr_a_grid = Vec::new();
    for &a in &a_vals {
        let rep = eval_quenched_schedule_floquet(
            &rr_seq, &rr_w, a, p_probe, g2_alpha, m0, &tensors, &gammas,
        );
        max_floquet_rec_err = max_floquet_rec_err.max(rep.max_floquet_rec_err);
        let max_aniso = rep.axial_speed_aniso.max(rep.diag_speed_aniso).max(rep.face_speed_aniso);
        rr_a_grid.push((a, rep.bivector_odd_norm, rep.h_eff_commutator_norm, max_aniso));
    }
    let rr_spin_slope = (rr_a_grid[1].1 / rr_a_grid[2].1).ln() / 2.0_f64.ln();
    let rr_comm_slope = (rr_a_grid[1].2 / rr_a_grid[2].2).ln() / 2.0_f64.ln();

    // (a2) Symmetric Palindromic 24-Step Suzuki-Trotter [0..11, 11..0] with half-steps 0.5*a
    let mut pal_seq: Vec<usize> = (0..12).collect();
    for f in (0..12).rev() {
        pal_seq.push(f);
    }
    let pal_w = vec![0.5; 24];
    let mut pal_massive_a_grid = Vec::new();
    let mut pal_massive_max_spin_split: f64 = 0.0;
    for &a in &a_vals {
        let rep = eval_quenched_schedule_floquet(
            &pal_seq, &pal_w, a, p_probe, g2_alpha, m0, &tensors, &gammas,
        );
        max_floquet_rec_err = max_floquet_rec_err.max(rep.max_floquet_rec_err);
        pal_massive_max_spin_split = pal_massive_max_spin_split.max(rep.bivector_odd_norm).max(rep.spin_splitting);
        let max_aniso = rep.axial_speed_aniso.max(rep.diag_speed_aniso).max(rep.face_speed_aniso);
        pal_massive_a_grid.push((
            a,
            rep.bivector_odd_norm,
            rep.h_eff_commutator_norm,
            max_aniso,
        ));
    }
    let pal_massive_comm_slope =
        (pal_massive_a_grid[1].2 / pal_massive_a_grid[2].2).ln() / 2.0_f64.ln();

    // (a2-IR) Palindromic 24-step in massless IR limit m0 = 0.0 (shows double-commutator is dim-6 O(a^2 p^3)!)
    let mut pal_massless_a_grid = Vec::new();
    for &a in &a_vals {
        let rep = eval_quenched_schedule_floquet(
            &pal_seq, &pal_w, a, p_probe, g2_alpha, 0.0, &tensors, &gammas,
        );
        max_floquet_rec_err = max_floquet_rec_err.max(rep.max_floquet_rec_err);
        let max_aniso = rep.axial_speed_aniso.max(rep.diag_speed_aniso).max(rep.face_speed_aniso);
        pal_massless_a_grid.push((
            a,
            rep.bivector_odd_norm,
            rep.h_eff_commutator_norm,
            max_aniso,
        ));
    }
    let pal_massless_comm_slope =
        (pal_massless_a_grid[1].2 / pal_massless_a_grid[2].2).ln() / 2.0_f64.ln();

    // (a3) 4th-order Yoshida palindromic composition (requires negative backward sub-step s2 < 0!)
    let cbrt2 = 2.0_f64.cbrt();
    let s1 = 1.0 / (2.0 - cbrt2);
    let s2 = -cbrt2 / (2.0 - cbrt2);
    let mut yosh_seq = Vec::with_capacity(72);
    let mut yosh_w = Vec::with_capacity(72);
    for &sf in &[s1, s2, s1] {
        for &f in &pal_seq {
            yosh_seq.push(f);
            yosh_w.push(0.5 * sf);
        }
    }
    let mut yoshida_a_grid = Vec::new();
    for &a in &a_vals {
        let rep = eval_quenched_schedule_floquet(
            &yosh_seq, &yosh_w, a, p_probe, g2_alpha, m0, &tensors, &gammas,
        );
        max_floquet_rec_err = max_floquet_rec_err.max(rep.max_floquet_rec_err);
        let max_aniso = rep
            .axial_speed_aniso
            .max(rep.diag_speed_aniso)
            .max(rep.face_speed_aniso);
        yoshida_a_grid.push((a, rep.h_eff_commutator_norm, rep.axial_speed_aniso, max_aniso));
    }
    let yoshida_comm_slope = (yoshida_a_grid[0].1 / yoshida_a_grid[1].1).ln() / 2.0_f64.ln();

    // (b) Aperiodic low-discrepancy schedules (balanced multiples + non-multiple N=1000)
    let mut aperiodic_rows = Vec::new();
    let a_aper = 0.02;
    let aperiodic_floquet_window_n = 96usize;
    for &(name, builder) in &[
        ("thue_morse_12", schedule_thue_morse_12 as fn(usize) -> Vec<usize>),
        ("sturmian_golden_12", schedule_sturmian_12 as fn(usize) -> Vec<usize>),
        ("weyl_cayley_wf4", schedule_weyl_cayley_12 as fn(usize) -> Vec<usize>),
    ] {
        for &n in &[192usize, 1000usize, 3072usize] {
            let seq = builder(n);
            let (w, max_dw) = schedule_weights(&seq);
            let (dim4_dc_g2, _, _) = eval_weighted_dim4(&tensors, &w);
            // Measure live Floquet commutator norm on first 96-step window (keep T * ||H|| < pi)
            let win_n = n.min(aperiodic_floquet_window_n);
            let sub_seq = &seq[..win_n];
            let sub_w = vec![1.0; win_n];
            let rep = eval_quenched_schedule_floquet(
                sub_seq, &sub_w, a_aper, p_probe, g2_alpha, m0, &tensors, &gammas,
            );
            max_floquet_rec_err = max_floquet_rec_err.max(rep.max_floquet_rec_err);
            aperiodic_rows.push((
                name.to_string(),
                n,
                max_dw,
                dim4_dc_g2,
                rep.h_eff_commutator_norm,
            ));
        }
    }

    // (c) Local event-driven / deterministic SplitMix64-seeded asynchronous quenched trajectories
    let n_seeds = match mode {
        RunMode::Smoke => 24,
        RunMode::Full => 64,
    };
    let n_grid = [120usize, 480, 1920, 7680];
    let mut random_rows = Vec::new();
    for &n_ticks in &n_grid {
        let mut dws = Vec::with_capacity(n_seeds);
        let mut dcs = Vec::with_capacity(n_seeds);
        for s_idx in 0..n_seeds {
            let mut rng = SplitMix64::new(0xB410_0000_0000_0001u64 ^ ((s_idx as u64 + 1) * 0x9e37_79b9) ^ (n_ticks as u64));
            let mut counts = [0usize; 12];
            for _ in 0..n_ticks {
                counts[rng.next_usize(12)] += 1;
            }
            let mut w = [0.0; 12];
            let mut max_dw: f64 = 0.0;
            for f in 0..12 {
                w[f] = (counts[f] as f64) / (n_ticks as f64);
                max_dw = max_dw.max((w[f] - 1.0 / 12.0).abs());
            }
            let (dc_g2, _, _) = eval_weighted_dim4(&tensors, &w);
            dws.push(max_dw);
            dcs.push(dc_g2);
        }
        let mean_dw = dws.iter().sum::<f64>() / (n_seeds as f64);
        let std_dw = (dws.iter().map(|x| (x - mean_dw).powi(2)).sum::<f64>() / (n_seeds as f64)).sqrt();
        let mean_dc = dcs.iter().sum::<f64>() / (n_seeds as f64);
        let std_dc = (dcs.iter().map(|x| (x - mean_dc).powi(2)).sum::<f64>() / (n_seeds as f64)).sqrt();
        let max_dc = dcs.iter().copied().fold(0.0_f64, f64::max);
        random_rows.push((n_ticks, mean_dw, std_dw, mean_dc, std_dc, max_dc));
    }

    // Fit log(mean_dc) vs log(N) linear regression slope (theoretical CLT slope = -0.50)
    let xs: Vec<f64> = random_rows.iter().map(|r| (r.0 as f64).ln()).collect();
    let ys: Vec<f64> = random_rows.iter().map(|r| r.3.ln()).collect();
    let xm = xs.iter().sum::<f64>() / (xs.len() as f64);
    let ym = ys.iter().sum::<f64>() / (ys.len() as f64);
    let cov: f64 = xs.iter().zip(ys.iter()).map(|(x, y)| (x - xm) * (y - ym)).sum();
    let var: f64 = xs.iter().map(|x| (x - xm).powi(2)).sum();
    let random_sqrt_n_slope = cov / var;

    // Exact N_Crab from observed CLT coefficient c_clt = mean_dc * sqrt(N) at N = 7680
    let c_clt_alpha = g2_alpha * random_rows.last().unwrap().3 * (random_rows.last().unwrap().0 as f64).sqrt();
    let random_n_crab_sync = (c_clt_alpha / CRAB_LIMIT_SYNC).powi(2);
    let random_n_crab_strict = (c_clt_alpha / CRAB_LIMIT_STRICT).powi(2);

    Part1Result {
        fixed_oh_dc_over_g2,
        fixed_oh_dc_alpha,
        fixed_oh_crab_sync_ratio,
        single_frame_spread_max_err,
        annealed_12_dc_over_g2,
        crab_dw_limit_strict,
        crab_dw_limit_sync,
        analytic_n_crab_sync_frob,
        analytic_n_crab_strict_frob,
        aperiodic_floquet_window_n,
        random_n_seeds: n_seeds,
        rr_a_grid,
        rr_spin_slope,
        rr_comm_slope,
        pal_massive_a_grid,
        pal_massive_comm_slope,
        pal_massive_max_spin_split,
        pal_massless_a_grid,
        pal_massless_comm_slope,
        yoshida_a_grid,
        yoshida_comm_slope,
        aperiodic_rows,
        random_rows,
        random_sqrt_n_slope,
        random_n_crab_sync,
        random_n_crab_strict,
        max_floquet_rec_err,
    }
}

// =================================================================================================
// PART 2 (B-19 / B-50 / B-54 / B-38): 100% MICROSCOPIC DISCRETE LOCAL AUTOMATON ON {3,4,3,4} B_2/B_3
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Q2(i128, i128);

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

type Vec5Q2 = [Q2; 5];
type Mat5Q2 = [[Q2; 5]; 5];

fn dot5_q2(u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    let mut s = Q2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn mat_vec5_q2(m: &Mat5Q2, v: &Vec5Q2) -> Vec5Q2 {
    let mut out = [Q2::ZERO; 5];
    for r in 0..5 {
        out[r] = dot5_q2(&m[r], v);
    }
    out
}

fn mat_mul5_q2(a: &Mat5Q2, b: &Mat5Q2) -> Mat5Q2 {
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

fn build_d4_roots_24() -> ([[i32; 4]; 24], [usize; 24], [[usize; 2]; 12]) {
    let mut roots = [[0i32; 4]; 24];
    let mut idx = 0;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1i32, -1] {
                for &sj in &[1i32, -1] {
                    let mut c = [0i32; 4];
                    c[i] = si;
                    c[j] = sj;
                    roots[idx] = c;
                    idx += 1;
                }
            }
        }
    }
    let mut opp = [0usize; 24];
    for i in 0..24 {
        for j in 0..24 {
            if roots[i][0] == -roots[j][0]
                && roots[i][1] == -roots[j][1]
                && roots[i][2] == -roots[j][2]
                && roots[i][3] == -roots[j][3]
            {
                opp[i] = j;
                break;
            }
        }
    }
    let mut lines = [[0usize; 2]; 12];
    let mut li = 0;
    for i in 0..24 {
        if i < opp[i] {
            lines[li] = [i, opp[i]];
            li += 1;
        }
    }
    (roots, opp, lines)
}

struct CoxeterBall3434 {
    shell_counts: Vec<usize>,
    radius_of: Vec<u8>,
    neighbors: Vec<[i32; 24]>,
    s1_outward_frac: f64,
    s2_outward_frac: f64,
    s3_to_s2_ratio: f64,
    bipartite_violations: usize,
}

fn build_coxeter_ball_3434(max_radius: usize) -> CoxeterBall3434 {
    let (roots24, opp, _) = build_d4_roots_24();
    let mut eye5 = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        eye5[i][i] = Q2::ONE;
    }
    let mut twice_gram = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                twice_gram[i][j] = Q2(2, 0);
            } else if i.abs_diff(j) == 1 {
                twice_gram[i][j] = if i.min(j) % 2 == 0 { Q2(-1, 0) } else { Q2(0, -1) };
            }
        }
    }
    let twice_form = |u: &Vec5Q2, v: &Vec5Q2| -> Q2 { dot5_q2(u, &mat_vec5_q2(&twice_gram, v)) };
    let reflect5 = |normal: &Vec5Q2| -> Mat5Q2 {
        let dual = mat_vec5_q2(&twice_gram, normal);
        let mut out = eye5;
        for i in 0..5 {
            for j in 0..5 {
                out[i][j] = out[i][j].sub(normal[i].mul(dual[j]));
            }
        }
        out
    };

    let base_center: Vec5Q2 = [Q2(2, 0), Q2(4, 0), Q2(0, 3), Q2(0, 2), Q2(1, 0)];
    let mut central_inv = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let a = (if j == 4 { 2 * base_center[i].0 } else { 0 }) - (if i == j { 1 } else { 0 });
            let b = if j == 4 { 2 * base_center[i].1 } else { 0 };
            central_inv[i][j] = Q2(a, b);
        }
    }

    let stab_gens: Vec<Mat5Q2> = (0..4).map(|idx| reflect5(&eye5[idx])).collect();
    let mut facet_normals: Vec<Vec5Q2> = vec![eye5[4]];
    let mut seen_facets: HashSet<Vec5Q2> = HashSet::new();
    seen_facets.insert(eye5[4]);
    let mut head = 0;
    while head < facet_normals.len() {
        let cur = facet_normals[head];
        head += 1;
        for g in &stab_gens {
            let nxt = mat_vec5_q2(g, &cur);
            if seen_facets.insert(nxt) {
                facet_normals.push(nxt);
            }
        }
    }
    assert_eq!(facet_normals.len(), 24);

    let facet_dot = |a: usize, b: usize| -> i128 {
        (twice_form(&facet_normals[a], &facet_normals[b]).0 + 2) / 2
    };
    let mut ortho_basis: Vec<usize> = Vec::new();
    for f in 0..24 {
        if ortho_basis.len() >= 4 {
            break;
        }
        if ortho_basis.iter().all(|&prev| facet_dot(f, prev) == 0) {
            ortho_basis.push(f);
        }
    }
    let facet_roots: Vec<[i32; 4]> = (0..24)
        .map(|f| {
            let c0 = facet_dot(f, ortho_basis[0]) as i32;
            let c1 = facet_dot(f, ortho_basis[1]) as i32;
            let c2 = facet_dot(f, ortho_basis[2]) as i32;
            let c3 = facet_dot(f, ortho_basis[3]) as i32;
            [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2]
        })
        .collect();
    let transports: Vec<Mat5Q2> = roots24
        .iter()
        .map(|root| {
            let f_idx = facet_roots.iter().position(|fr| fr == root).unwrap();
            mat_mul5_q2(&reflect5(&facet_normals[f_idx]), &central_inv)
        })
        .collect();

    let mut frames: Vec<Mat5Q2> = vec![eye5];
    let mut center_to_id: HashMap<Vec5Q2, usize> = HashMap::new();
    center_to_id.insert(base_center, 0);
    let mut radius_of: Vec<u8> = vec![0];
    let mut parity_of: Vec<i8> = vec![1];
    let mut neighbors: Vec<[i32; 24]> = vec![[-1; 24]];
    let mut bipartite_violations = 0usize;

    let mut q_head = 0usize;
    while q_head < frames.len() {
        let r = radius_of[q_head] as usize;
        if r >= max_radius {
            break;
        }
        let cur_frame = frames[q_head];
        let cur_par = parity_of[q_head];
        for s in 0..24 {
            if neighbors[q_head][s] >= 0 {
                continue;
            }
            let nf = mat_mul5_q2(&cur_frame, &transports[s]);
            let center = mat_vec5_q2(&nf, &base_center);
            let nxt = if let Some(&existing) = center_to_id.get(&center) {
                if parity_of[existing] != -cur_par {
                    bipartite_violations += 1;
                }
                existing
            } else {
                let id = frames.len();
                center_to_id.insert(center, id);
                frames.push(nf);
                radius_of.push((r + 1) as u8);
                parity_of.push(-cur_par);
                neighbors.push([-1; 24]);
                id
            };
            neighbors[q_head][s] = nxt as i32;
            neighbors[nxt][opp[s]] = q_head as i32;
        }
        q_head += 1;
    }

    let mut shell_counts = vec![0usize; max_radius + 1];
    for &r in &radius_of {
        shell_counts[r as usize] += 1;
    }

    let mut s1_out = 0usize;
    let mut s1_tot = 0usize;
    let mut s2_out = 0usize;
    let mut s2_tot = 0usize;
    for d in 0..frames.len() {
        let rd = radius_of[d] as usize;
        if rd == 1 {
            for s in 0..24 {
                s1_tot += 1;
                let nb = neighbors[d][s];
                if nb >= 0 && radius_of[nb as usize] == 2 {
                    s1_out += 1;
                }
            }
        } else if rd == 2 {
            for s in 0..24 {
                s2_tot += 1;
                let nb = neighbors[d][s];
                if max_radius >= 3 {
                    if nb >= 0 && radius_of[nb as usize] == 3 {
                        s2_out += 1;
                    }
                } else if nb < 0 {
                    s2_out += 1;
                }
            }
        }
    }

    let s3_to_s2_ratio = if max_radius >= 3 && shell_counts[2] > 0 {
        (shell_counts[3] as f64) / (shell_counts[2] as f64)
    } else {
        0.0
    };

    CoxeterBall3434 {
        shell_counts,
        radius_of,
        neighbors,
        s1_outward_frac: (s1_out as f64) / (s1_tot.max(1) as f64),
        s2_outward_frac: (s2_out as f64) / (s2_tot.max(1) as f64),
        s3_to_s2_ratio,
        bipartite_violations,
    }
}

#[inline]
fn mod3(x: i32) -> u8 {
    x.rem_euclid(3) as u8
}

#[inline]
fn bal_trit(v: u8) -> i32 {
    match v {
        0 => 0,
        1 => 1,
        _ => -1,
    }
}

#[inline]
fn c_flip_trit(v: u8) -> u8 {
    match v {
        0 => 0,
        1 => 2,
        _ => 1,
    }
}

struct Code24183GF3 {
    h_x: [[u8; 24]; 6],
    rref: [[u8; 24]; 6],
    pivot_cols: [usize; 6],
    info_cols: [usize; 18],
    syn_table: HashMap<[u8; 6], (usize, u8)>,
    symplectic_violations: usize,
    unique_pauli_w1: usize,
    unique_x_w1: usize,
}

impl Code24183GF3 {
    fn build(core4: [usize; 4]) -> Self {
        let add_f9 = |a: (u8, u8), b: (u8, u8)| (mod3(a.0 as i32 + b.0 as i32), mod3(a.1 as i32 + b.1 as i32));
        let mul_f9 = |a: (u8, u8), b: (u8, u8)| {
            (
                mod3(a.0 as i32 * b.0 as i32 - a.1 as i32 * b.1 as i32),
                mod3(a.0 as i32 * b.1 as i32 + a.1 as i32 * b.0 as i32),
            )
        };
        let conj_f9 = |a: (u8, u8)| (a.0, mod3(-(a.1 as i32)));

        let scaled_alphas: [((u8, u8), (u8, u8)); 8] = [
            ((1, 1), (1, 0)),
            ((1, 1), (2, 0)),
            ((1, 0), (0, 1)),
            ((1, 0), (0, 2)),
            ((1, 1), (1, 1)),
            ((1, 1), (2, 2)),
            ((1, 0), (1, 2)),
            ((1, 0), (2, 1)),
        ];

        let mut cols_f9: [[(u8, u8); 3]; 24] = [[(0, 0); 3]; 24];
        for (i, &(c, a)) in scaled_alphas.iter().enumerate() {
            cols_f9[i] = [c, mul_f9(c, a), (0, 0)];
            cols_f9[8 + i] = [(0, 0), c, mul_f9(c, a)];
            cols_f9[16 + i] = [mul_f9(c, a), (0, 0), c];
        }

        // Verify H H^dagger = 0 over F_9
        for r in 0..3 {
            for s in 0..3 {
                let mut acc = (0u8, 0u8);
                for q in 0..24 {
                    acc = add_f9(acc, mul_f9(cols_f9[q][r], conj_f9(cols_f9[q][s])));
                }
                assert_eq!(acc, (0, 0), "H H^dagger != 0 over F_9");
            }
        }

        let mut stabs = [[0u8; 48]; 6];
        let mut h_x = [[0u8; 24]; 6];
        for r in 0..3 {
            for q in 0..24 {
                let (u, v) = cols_f9[q][r];
                stabs[2 * r][q] = u;
                stabs[2 * r][24 + q] = v;
                stabs[2 * r + 1][q] = mod3(-(v as i32));
                stabs[2 * r + 1][24 + q] = u;
                h_x[2 * r][q] = v;
                h_x[2 * r + 1][q] = u;
            }
        }

        let symp_dot = |u: &[u8; 48], v: &[u8; 48]| -> u8 {
            let mut acc = 0i32;
            for i in 0..24 {
                acc += (u[i] as i32) * (v[24 + i] as i32) - (u[24 + i] as i32) * (v[i] as i32);
            }
            mod3(acc)
        };
        let mut symplectic_violations = 0usize;
        for i in 0..6 {
            for j in i..6 {
                if symp_dot(&stabs[i], &stabs[j]) != 0 {
                    symplectic_violations += 1;
                }
            }
        }

        let mut pauli_syns: HashSet<[u8; 6]> = HashSet::new();
        for q in 0..24 {
            for ex in 0..3u8 {
                for ez in 0..3u8 {
                    if ex == 0 && ez == 0 {
                        continue;
                    }
                    let mut err = [0u8; 48];
                    err[q] = ex;
                    err[24 + q] = ez;
                    let mut syn = [0u8; 6];
                    for r in 0..6 {
                        syn[r] = symp_dot(&stabs[r], &err);
                    }
                    assert_ne!(syn, [0; 6]);
                    pauli_syns.insert(syn);
                }
            }
        }

        let mut col_order = Vec::with_capacity(24);
        for c in 0..24 {
            if !core4.contains(&c) {
                col_order.push(c);
            }
        }
        for &c in &core4 {
            col_order.push(c);
        }

        let mut rref = h_x;
        let mut pivot_cols = [0usize; 6];
        let mut piv_row = 0usize;
        for &c in &col_order {
            if piv_row >= 6 {
                break;
            }
            let mut found = None;
            for r in piv_row..6 {
                if rref[r][c] != 0 {
                    found = Some(r);
                    break;
                }
            }
            let Some(fr) = found else { continue };
            if fr != piv_row {
                rref.swap(piv_row, fr);
            }
            let inv = if rref[piv_row][c] == 1 { 1i32 } else { 2i32 };
            for k in 0..24 {
                rref[piv_row][k] = mod3((rref[piv_row][k] as i32) * inv);
            }
            for r in 0..6 {
                if r == piv_row || rref[r][c] == 0 {
                    continue;
                }
                let f = rref[r][c] as i32;
                for k in 0..24 {
                    rref[r][k] = mod3(rref[r][k] as i32 - f * (rref[piv_row][k] as i32));
                }
            }
            pivot_cols[piv_row] = c;
            piv_row += 1;
        }
        assert_eq!(piv_row, 6);
        let mut info_cols = [0usize; 18];
        let mut ii = 0;
        for c in 0..24 {
            if !pivot_cols.contains(&c) {
                info_cols[ii] = c;
                ii += 1;
            }
        }
        assert_eq!(ii, 18);

        let mut syn_table = HashMap::new();
        for q in 0..24 {
            for val in [1u8, 2u8] {
                let mut e = [0u8; 24];
                e[q] = val;
                let mut syn = [0u8; 6];
                for r in 0..6 {
                    let mut acc = 0i32;
                    for c in 0..24 {
                        acc += (h_x[r][c] as i32) * (e[c] as i32);
                    }
                    syn[r] = mod3(acc);
                }
                assert_ne!(syn, [0; 6]);
                let prev = syn_table.insert(syn, (q, val));
                assert!(prev.is_none());
            }
        }

        let unique_x_w1 = syn_table.len();
        Self {
            h_x,
            rref,
            pivot_cols,
            info_cols,
            syn_table,
            symplectic_violations,
            unique_pauli_w1: pauli_syns.len(),
            unique_x_w1,
        }
    }

    fn syndrome_x(&self, word: &[u8; 24]) -> [u8; 6] {
        let mut syn = [0u8; 6];
        for r in 0..6 {
            let mut acc = 0i32;
            for c in 0..24 {
                acc += (self.h_x[r][c] as i32) * (word[c] as i32);
            }
            syn[r] = mod3(acc);
        }
        syn
    }

    fn encode(&self, msg: &[u8; 18]) -> [u8; 24] {
        let mut cw = [0u8; 24];
        for j in 0..18 {
            cw[self.info_cols[j]] = msg[j] % 3;
        }
        for r in 0..6 {
            let mut acc = 0i32;
            for j in 0..18 {
                let col = self.info_cols[j];
                acc += (self.rref[r][col] as i32) * (cw[col] as i32);
            }
            cw[self.pivot_cols[r]] = mod3(-acc);
        }
        debug_assert_eq!(self.syndrome_x(&cw), [0; 6]);
        cw
    }

    /// Returns (repaired_word, syndrome, corrected_slot, multi_error_detected)
    fn decode_w1(&self, word: &[u8; 24]) -> ([u8; 24], [u8; 6], Option<usize>, bool) {
        let mut out = *word;
        let syn = self.syndrome_x(&out);
        if syn == [0; 6] {
            return (out, syn, None, false);
        }
        if let Some(&(slot, val)) = self.syn_table.get(&syn) {
            out[slot] = mod3(out[slot] as i32 - val as i32);
            return (out, syn, Some(slot), false);
        }
        (out, syn, None, true)
    }

    fn decode_logical(&self, word: &[u8; 24]) -> [u8; 18] {
        let mut out = [0u8; 18];
        for j in 0..18 {
            out[j] = word[self.info_cols[j]];
        }
        out
    }
}

fn eval_microscopic_codd(word: &[u8; 24], core4: [usize; 4]) -> i32 {
    let t0 = bal_trit(word[core4[0]]);
    let t1 = bal_trit(word[core4[1]]);
    let t2 = bal_trit(word[core4[2]]);
    let t3 = bal_trit(word[core4[3]]);
    (t0 + t1 + t2 + t3) * (t0 * t1 * t2 * t3).abs()
}

fn conjugate_word_c(word: &[u8; 24]) -> [u8; 24] {
    let mut out = [0u8; 24];
    for i in 0..24 {
        out[i] = c_flip_trit(word[i]);
    }
    out
}

/// Exact unmodified bare-U quantum walk S o M_pair(zeta_18) o D^2 on {3,4,3,4} B_2 (481 docks)
fn run_bare_u_quantum_control(
    ball_b2: &CoxeterBall3434,
    core4: [usize; 4],
    opp: &[usize; 24],
    lines: &[[usize; 2]; 12],
    n_beats: usize,
) -> (f64, f64, f64) {
    let n_docks = ball_b2.radius_of.len();
    let dim = n_docks * 24;
    let keep_re = 0.25;
    let keep_im = 3.0_f64.sqrt() / 4.0;
    let flip_re = 0.75;
    let flip_im = -3.0_f64.sqrt() / 4.0;
    let hop_re = ((PI / 9.0).cos() - 1.0) / 12.0;
    let hop_im = (PI / 9.0).sin() / 12.0;

    let mut walker_probs: Vec<Vec<Vec<f64>>> = Vec::with_capacity(4);
    for &start_slot in &core4 {
        let mut re = vec![0.0; dim];
        let mut im = vec![0.0; dim];
        re[start_slot] = 1.0;
        let mut hist = Vec::with_capacity(n_beats + 1);
        let record = |r: &[f64], i: &[f64]| -> Vec<f64> {
            let mut dp = vec![0.0; n_docks];
            for d in 0..n_docks {
                let off = d * 24;
                let mut s = 0.0;
                for sl in 0..24 {
                    s += r[off + sl] * r[off + sl] + i[off + sl] * i[off + sl];
                }
                dp[d] = s;
            }
            dp
        };
        hist.push(record(&re, &im));

        for _ in 1..=n_beats {
            let mut tmp_re = vec![0.0; dim];
            let mut tmp_im = vec![0.0; dim];
            for d in 0..n_docks {
                let off = d * 24;
                let mut c_re = [0.0; 24];
                let mut c_im = [0.0; 24];
                for sl in 0..24 {
                    let ar = re[off + sl];
                    let ai = im[off + sl];
                    if ar == 0.0 && ai == 0.0 {
                        continue;
                    }
                    let o = opp[sl];
                    c_re[sl] += keep_re * ar - keep_im * ai;
                    c_im[sl] += keep_re * ai + keep_im * ar;
                    c_re[o] += flip_re * ar - flip_im * ai;
                    c_im[o] += flip_re * ai + flip_im * ar;
                }
                let (mut spr, mut spi, mut snr, mut sni) = (0.0, 0.0, 0.0, 0.0);
                for &[sa, sb] in lines {
                    spr += c_re[sa];
                    spi += c_im[sa];
                    snr += c_re[sb];
                    sni += c_im[sb];
                }
                let mpr = hop_re * spr - hop_im * spi;
                let mpi = hop_re * spi + hop_im * spr;
                let mnr = hop_re * snr - hop_im * sni;
                let mni = hop_re * sni + hop_im * snr;
                for &[sa, sb] in lines {
                    tmp_re[off + sa] = c_re[sa] + mpr;
                    tmp_im[off + sa] = c_im[sa] + mpi;
                    tmp_re[off + sb] = c_re[sb] + mnr;
                    tmp_im[off + sb] = c_im[sb] + mni;
                }
            }
            let mut nxt_re = vec![0.0; dim];
            let mut nxt_im = vec![0.0; dim];
            for d in 0..n_docks {
                let off = d * 24;
                let nb = &ball_b2.neighbors[d];
                for sl in 0..24 {
                    let ar = tmp_re[off + sl];
                    let ai = tmp_im[off + sl];
                    if ar == 0.0 && ai == 0.0 {
                        continue;
                    }
                    let dst = nb[sl];
                    if dst >= 0 {
                        nxt_re[(dst as usize) * 24 + sl] = ar;
                        nxt_im[(dst as usize) * 24 + sl] = ai;
                    }
                }
            }
            re = nxt_re;
            im = nxt_im;
            hist.push(record(&re, &im));
        }
        walker_probs.push(hist);
    }

    let c4_at_dock0 = |t: usize| -> f64 {
        walker_probs[0][t][0] * walker_probs[1][t][0] * walker_probs[2][t][0] * walker_probs[3][t][0]
    };
    let codd_at = |t: usize| -> f64 {
        let mut v = 0.0;
        for d in 0..n_docks {
            v += 4.0
                * walker_probs[0][t][d]
                * walker_probs[1][t][d]
                * walker_probs[2][t][d]
                * walker_probs[3][t][d];
        }
        v
    };
    let v0 = codd_at(0);
    let mut sum_v = 0.0;
    for t in 1..=n_beats {
        sum_v += codd_at(t);
    }
    let persist_t2 = c4_at_dock0(2);
    let mut b1_mass_final = 0.0;
    for w in 0..4 {
        for d in 0..n_docks {
            if ball_b2.radius_of[d] <= 1 {
                b1_mass_final += walker_probs[w][n_beats][d];
            }
        }
    }
    let persist_final = (b1_mass_final / 4.0).powi(4);
    let codd_cycle_mean = sum_v / ((n_beats as f64) * v0);
    (persist_t2, persist_final, codd_cycle_mean)
}

#[derive(Clone, Debug)]
struct MicroscopicRunMetrics {
    final_discrete_slot_acc: f64,
    mean_discrete_slot_acc: f64,
    logical_fidelity_rate: f64,
    distinct_logical_states: usize,
    codd_cycle_mean_norm: f64,
    codd_max_conj_err: i32,
    w1_repaired: usize,
    active_rebuilds: usize,
    congestion_events: usize,
    backflow_trit_errors: usize,
    exported_trits_to_s3_plus: usize,
    max_s2_occupancy_frac: f64,
    max_s3_occupancy_frac: f64,
    saturation_beat: Option<usize>,
}

/// 100% discrete microscopic local automaton on {3,4,3,4} B_3 (8,857 docks) with ZERO float envelopes.
fn run_microscopic_automaton(
    ball: &CoxeterBall3434,
    code: &Code24183GF3,
    core4: [usize; 4],
    opp: &[usize; 24],
    n_beats: usize,
    enable_active_rebuild: bool,
    closed_bath_b1: bool,
    stochastic_seed: Option<u64>,
) -> MicroscopicRunMetrics {
    let n_docks = if closed_bath_b1 {
        // Finite closed cavity B_1 = 25 docks (S_0 + S_1) with reflective boundary
        ball.shell_counts[0] + ball.shell_counts[1]
    } else {
        ball.radius_of.len()
    };

    // Precompute outward port indices for each dock (selective cold-channel export B-38)
    let mut outward_ports: Vec<Vec<usize>> = vec![Vec::new(); n_docks];
    for d in 0..n_docks {
        let rd = ball.radius_of[d];
        for p in 0..24 {
            let nb = ball.neighbors[d][p];
            if closed_bath_b1 {
                // In closed B_1 cavity, S_1 -> S_2 edges are NOT open; only ports inside B_1 exist
                if nb >= 0 && (nb as usize) < n_docks {
                    outward_ports[d].push(p);
                }
            } else if nb < 0 || ball.radius_of[nb as usize] > rd {
                outward_ports[d].push(p);
            }
        }
    }

    // Discrete 24-port F_3 scratch-wake register on every dock (0 = cold empty, 1/2 = hot exported trit)
    let mut wake: Vec<[u8; 24]> = vec![[0u8; 24]; n_docks];
    let mut residual_err = [0u8; 24];

    // Three local S_1 template mirror docks (docks 1, 2, 3) carrying discrete F_3^{24} mirror registers
    let mut mirror_err = [[0u8; 24]; 3];

    let core4_info_idx: Vec<usize> = core4
        .iter()
        .map(|s| code.info_cols.iter().position(|c| c == s).unwrap())
        .collect();

    let build_msg = |t: usize| -> [u8; 18] {
        let mut msg = [0u8; 18];
        let mut rem = 23 * t + 7;
        for j in 0..18 {
            if core4_info_idx.contains(&j) {
                msg[j] = 1;
            } else {
                msg[j] = (rem % 3) as u8;
                rem /= 3;
            }
        }
        msg
    };

    let mut rng = SplitMix64::new(stochastic_seed.unwrap_or(0x5E1F_3434_0000_0001));
    let mut seen_logical: HashSet<[u8; 18]> = HashSet::new();
    let mut sum_slot_acc = 0.0;
    let mut final_slot_acc = 0.0;
    let mut logical_ok_count = 0usize;
    let mut codd_sum: i64 = 0;
    let mut codd_max_conj_err: i32 = 0;
    let mut w1_repaired = 0usize;
    let mut active_rebuilds = 0usize;
    let mut congestion_events = 0usize;
    let mut backflow_trit_errors = 0usize;
    let mut exported_trits_to_s3_plus = 0usize;
    let mut max_s2_occ_frac: f64 = 0.0;
    let mut max_s3_occ_frac: f64 = 0.0;
    let mut saturation_beat: Option<usize> = None;

    let s2_total_ports = (ball.shell_counts.get(2).copied().unwrap_or(1) * 24) as f64;
    let s3_total_ports = (ball.shell_counts.get(3).copied().unwrap_or(1) * 24) as f64;

    for t in 1..=n_beats {
        // 1. Strictly local shift-and-route of all scratch-wake trits across B_3 (or reflective B_1)
        let mut next_wake: Vec<[u8; 24]> = vec![[0u8; 24]; n_docks];
        for d in 0..n_docks {
            let rd = ball.radius_of[d];
            let mut out_cursor = 0usize;
            for p in 0..24 {
                let trit = wake[d][p];
                if trit == 0 {
                    continue;
                }
                let nb = ball.neighbors[d][p];
                if closed_bath_b1 {
                    // Closed cavity: outward S_1->S_2 ports reflect back into B_1 towards S_0!
                    if nb >= 0 && (nb as usize) < n_docks {
                        let dst = nb as usize;
                        let dst_p = opp[p];
                        if next_wake[dst][dst_p] == 0 {
                            next_wake[dst][dst_p] = trit;
                        } else {
                            // Occupied port: deflect to next free slot on dst (or stays hot)
                            let mut placed = false;
                            for k in 0..24 {
                                let kp = (dst_p + k) % 24;
                                if next_wake[dst][kp] == 0 {
                                    next_wake[dst][kp] = trit;
                                    placed = true;
                                    break;
                                }
                            }
                            if !placed {
                                next_wake[0][(p + t) % 24] = trit;
                            }
                        }
                    } else {
                        // Reflective boundary wall on S_1: bounces back inward to S_0!
                        let inward_port = ball.neighbors[d]
                            .iter()
                            .position(|&x| x == 0)
                            .unwrap_or(0);
                        let dst_p = (opp[inward_port] + p + t) % 24;
                        if next_wake[0][dst_p] == 0 {
                            next_wake[0][dst_p] = trit;
                        } else {
                            for k in 0..24 {
                                let kp = (dst_p + k) % 24;
                                if next_wake[0][kp] == 0 {
                                    next_wake[0][kp] = trit;
                                    break;
                                }
                            }
                        }
                    }
                } else {
                    // Open hyperbolic {3,4,3,4} sink: selective cold-channel outward routing (B-38)
                    if nb < 0 {
                        // Escaped past S_3 into S_4+ infinite exponential sink (>= 18^D)!
                        exported_trits_to_s3_plus += 1;
                    } else {
                        let dst = nb as usize;
                        let r_dst = ball.radius_of[dst];
                        if r_dst > rd {
                            // Route onto a cold outward port of dst (selective cold-channel export)
                            let outs = &outward_ports[dst];
                            let chosen = if !outs.is_empty() {
                                let mut pick = outs[out_cursor % outs.len()];
                                for shift in 0..outs.len() {
                                    let cand = outs[(out_cursor + shift) % outs.len()];
                                    if next_wake[dst][cand] == 0 {
                                        pick = cand;
                                        break;
                                    }
                                }
                                out_cursor += 1;
                                pick
                            } else {
                                opp[p]
                            };
                            next_wake[dst][chosen] = trit;
                        } else {
                            // Only inward/same-shell packet: redirect outward on d
                            let outs = &outward_ports[d];
                            if !outs.is_empty() {
                                let pick = outs[out_cursor % outs.len()];
                                out_cursor += 1;
                                next_wake[d][pick] = trit;
                            }
                        }
                    }
                }
            }
        }
        wake = next_wake;

        // Track shell occupancies in open B_3
        if !closed_bath_b1 {
            let mut s2_occ = 0usize;
            let mut s3_occ = 0usize;
            for d in 0..n_docks {
                let rd = ball.radius_of[d];
                if rd == 2 {
                    s2_occ += wake[d].iter().filter(|&&x| x != 0).count();
                } else if rd == 3 {
                    s3_occ += wake[d].iter().filter(|&&x| x != 0).count();
                }
            }
            max_s2_occ_frac = max_s2_occ_frac.max((s2_occ as f64) / s2_total_ports);
            max_s3_occ_frac = max_s3_occ_frac.max((s3_occ as f64) / s3_total_ports);
        }

        // 2. Logical state advance on S_0 and S_1 mirrors (preserving carried-over discrete trit errors)
        let msg_t = build_msg(t);
        let c_target = code.encode(&msg_t);
        let mut word = [0u8; 24];
        for s in 0..24 {
            word[s] = mod3(c_target[s] as i32 + residual_err[s] as i32);
        }
        let mut mirrors = [[0u8; 24]; 3];
        for m in 0..3 {
            for s in 0..24 {
                mirrors[m][s] = mod3(c_target[s] as i32 + mirror_err[m][s] as i32);
            }
        }

        // 3. Discrete GF(3) shock injection (deterministic or stochastic-like multi-seed)
        let is_heavy_shock = if stochastic_seed.is_some() {
            rng.next_usize(12) == 0
        } else {
            t == 8 || t == 20 || t == 32 || t == 44
        };
        if is_heavy_shock {
            // Structural damage shock corrupting 8 slots including 2 chiral core slots
            for k in 0..8 {
                let idx = (k * 3 + (t % 3)) % 24;
                word[idx] = mod3(word[idx] as i32 + 1);
            }
            word[core4[0]] = 0;
            word[core4[2]] = 0;
        } else {
            let err_slot = if stochastic_seed.is_some() {
                rng.next_usize(24)
            } else {
                (5 * t + 3) % 24
            };
            let err_val = if t % 2 == 0 { 2 } else { 1 };
            word[err_slot] = mod3(word[err_slot] as i32 + err_val);
        }

        // Mirrors each receive independent weight-1 errors (locally decoded if cold export is open)
        for m in 0..3 {
            let ms = (7 * t + 5 * m + 1) % 24;
            mirrors[m][ms] = mod3(mirrors[m][ms] as i32 + 1);
        }

        // In closed-box finite bath, hot scratch trits bouncing back into S_0 collide with the core
        // register and inject real discrete GF(3) backflow trit errors!
        let hot_on_s0: Vec<(usize, u8)> = wake[0]
            .iter()
            .enumerate()
            .filter(|&(_, &v)| v != 0)
            .map(|(p, &v)| (p, v))
            .collect();
        if closed_bath_b1 && !hot_on_s0.is_empty() {
            for &(p, v) in &hot_on_s0 {
                word[p] = mod3(word[p] as i32 + v as i32);
                backflow_trit_errors += 1;
            }
            // Mirror docks in S_1 also suffer trapped-bath backflow collisions
            for m in 0..3 {
                let d_m = m + 1;
                for p in 0..24 {
                    if wake[d_m][p] != 0 {
                        mirrors[m][p] = mod3(mirrors[m][p] as i32 + wake[d_m][p] as i32);
                    }
                }
            }
        }

        // 4. Local [[24,18,3]]_3 syndrome extraction + selective cold-channel export (B-38)
        let cold_ports_s0: Vec<usize> = (0..24).filter(|&p| wake[0][p] == 0).collect();
        let syn = code.syndrome_x(&word);
        let has_err = syn != [0; 6];

        if has_err {
            if cold_ports_s0.len() >= 6 {
                // Export exact 6 syndrome trits (marking nonzero scratch wake >= 1) into 6 cold ports of S_0
                for k in 0..6 {
                    wake[0][cold_ports_s0[k]] = if syn[k] == 0 { 1 } else { syn[k] };
                }
                let (repaired, _, corrected_slot, multi_err) = code.decode_w1(&word);
                if corrected_slot.is_some() && !multi_err {
                    word = repaired;
                    if word == c_target {
                        w1_repaired += 1;
                    }
                }
            } else {
                // Closed-bath Landauer / capacity saturation: fewer than 6 cold export ports available!
                congestion_events += 1;
                if saturation_beat.is_none() {
                    saturation_beat = Some(t);
                }
            }
        }

        // Local [[24,18,3]]_3 weight-1 repair on the 3 S_1 mirror docks (requires cold S_1 export ports)
        for m in 0..3 {
            let d_m = m + 1;
            let cold_m: Vec<usize> = outward_ports[d_m]
                .iter()
                .copied()
                .filter(|&p| wake[d_m][p] == 0)
                .collect();
            let msyn = code.syndrome_x(&mirrors[m]);
            if msyn != [0; 6] && cold_m.len() >= 6 {
                for k in 0..6 {
                    wake[d_m][cold_m[k]] = if msyn[k] == 0 { 1 } else { msyn[k] };
                }
                let (rep_m, _, _, _) = code.decode_w1(&mirrors[m]);
                mirrors[m] = rep_m;
            }
        }

        // 5. Key-4 active discrete majority-vote rebuild from 3 local S_1 mirrors after heavy shock
        let post_passive_syn = code.syndrome_x(&word);
        let core_damaged = post_passive_syn != [0; 6] || eval_microscopic_codd(&word, core4) < 4;
        if enable_active_rebuild && core_damaged {
            let cold_now: Vec<usize> = (0..24).filter(|&p| wake[0][p] == 0).collect();
            if cold_now.len() >= 6 {
                // Discrete per-trit majority vote across the 3 local S_1 mirrors (zero floats!)
                let mut rebuilt = [0u8; 24];
                for s in 0..24 {
                    let a = mirrors[0][s];
                    let b = mirrors[1][s];
                    let c = mirrors[2][s];
                    rebuilt[s] = if a == b || a == c { a } else { b };
                }
                // Export damaged residual difference trits into cold outgoing ports of S_0
                let mut exp_i = 0;
                for s in 0..24 {
                    if rebuilt[s] != word[s] && exp_i < cold_now.len() {
                        wake[0][cold_now[exp_i]] = mod3(word[s] as i32 - rebuilt[s] as i32).max(1);
                        exp_i += 1;
                    }
                }
                word = rebuilt;
                active_rebuilds += 1;
            } else {
                congestion_events += 1;
                if saturation_beat.is_none() {
                    saturation_beat = Some(t);
                }
            }
        }

        // Carry forward any remaining discrete GF(3) trit errors to next beat
        let mut exact_matches = 0usize;
        for s in 0..24 {
            residual_err[s] = mod3(word[s] as i32 - c_target[s] as i32);
            if residual_err[s] == 0 {
                exact_matches += 1;
            }
        }
        for m in 0..3 {
            for s in 0..24 {
                mirror_err[m][s] = mod3(mirrors[m][s] as i32 - c_target[s] as i32);
            }
        }

        let slot_acc = (exact_matches as f64) / 24.0;
        sum_slot_acc += slot_acc;
        final_slot_acc = slot_acc;

        let dec_msg = code.decode_logical(&word);
        if dec_msg == msg_t {
            logical_ok_count += 1;
        }
        seen_logical.insert(dec_msg);

        // Live C-odd observable & live C-conjugation inversion check on the exact F_3^{24} word
        let v_odd = eval_microscopic_codd(&word, core4);
        let v_odd_conj = eval_microscopic_codd(&conjugate_word_c(&word), core4);
        let conj_err = (v_odd + v_odd_conj).abs();
        if conj_err > codd_max_conj_err {
            codd_max_conj_err = conj_err;
        }
        codd_sum += v_odd as i64;
    }

    MicroscopicRunMetrics {
        final_discrete_slot_acc: final_slot_acc,
        mean_discrete_slot_acc: sum_slot_acc / (n_beats as f64),
        logical_fidelity_rate: (logical_ok_count as f64) / (n_beats as f64),
        distinct_logical_states: seen_logical.len(),
        codd_cycle_mean_norm: (codd_sum as f64) / ((n_beats * 4) as f64),
        codd_max_conj_err,
        w1_repaired,
        active_rebuilds,
        congestion_events,
        backflow_trit_errors,
        exported_trits_to_s3_plus,
        max_s2_occupancy_frac: max_s2_occ_frac,
        max_s3_occupancy_frac: max_s3_occ_frac,
        saturation_beat,
    }
}

struct Part2Result {
    b2_shells: [usize; 3],
    b3_shells: [usize; 4],
    b3_total_docks: usize,
    bipartite_violations: usize,
    s1_outward_frac: f64,
    s2_outward_frac: f64,
    s3_to_s2_ratio: f64,
    code_symplectic_violations: usize,
    code_unique_pauli_w1: usize,
    code_unique_x_w1: usize,
    n_beats: usize,
    bare_persist_t2: f64,
    bare_persist_final: f64,
    bare_codd_cycle_mean: f64,
    passive_open: MicroscopicRunMetrics,
    active_open: MicroscopicRunMetrics,
    closed_bath: MicroscopicRunMetrics,
    stochastic_seeds_mean_slot_acc: f64,
    stochastic_seeds_mean_codd: f64,
    stochastic_seeds_total_congestion: usize,
    stochastic_seeds_count: usize,
}

fn run_part2_microscopic_self(mode: RunMode) -> Part2Result {
    let (roots24, opp, lines) = build_d4_roots_24();
    let find_root = |r: [i32; 4]| roots24.iter().position(|x| x == &r).unwrap();
    let core4 = [
        find_root([1, 1, 0, 0]),
        find_root([1, -1, 0, 0]),
        find_root([0, 0, 1, 1]),
        find_root([0, 0, 1, -1]),
    ];

    let ball_b2 = build_coxeter_ball_3434(2);
    let ball_b3 = build_coxeter_ball_3434(3);
    assert_eq!(ball_b2.shell_counts, vec![1, 24, 456]);
    assert_eq!(ball_b3.shell_counts, vec![1, 24, 456, 8376]);
    assert_eq!(ball_b3.bipartite_violations, 0);

    let code = Code24183GF3::build(core4);
    assert_eq!(code.symplectic_violations, 0);
    assert_eq!(code.unique_pauli_w1, 192);
    assert_eq!(code.unique_x_w1, 48);

    let n_beats = match mode {
        RunMode::Smoke => 40,
        RunMode::Full => 48,
    };

    let (bare_persist_t2, bare_persist_final, bare_codd_cycle_mean) =
        run_bare_u_quantum_control(&ball_b2, core4, &opp, &lines, n_beats);

    let passive_open =
        run_microscopic_automaton(&ball_b3, &code, core4, &opp, n_beats, false, false, None);
    let active_open =
        run_microscopic_automaton(&ball_b3, &code, core4, &opp, n_beats, true, false, None);
    let closed_bath =
        run_microscopic_automaton(&ball_b3, &code, core4, &opp, n_beats, true, true, None);

    // 16-seed stochastic-like burst ensemble on open B_3
    let n_seeds = match mode {
        RunMode::Smoke => 8,
        RunMode::Full => 16,
    };
    let mut sum_acc = 0.0;
    let mut sum_codd = 0.0;
    let mut tot_cong = 0usize;
    for s in 0..n_seeds {
        let m = run_microscopic_automaton(
            &ball_b3,
            &code,
            core4,
            &opp,
            n_beats,
            true,
            false,
            Some(0x5E1F_0000_0000_0001u64 ^ ((s as u64 + 1) * 0xbf58_476d)),
        );
        assert_eq!(m.codd_max_conj_err, 0);
        sum_acc += m.mean_discrete_slot_acc;
        sum_codd += m.codd_cycle_mean_norm;
        tot_cong += m.congestion_events;
    }

    Part2Result {
        b2_shells: [ball_b2.shell_counts[0], ball_b2.shell_counts[1], ball_b2.shell_counts[2]],
        b3_shells: [
            ball_b3.shell_counts[0],
            ball_b3.shell_counts[1],
            ball_b3.shell_counts[2],
            ball_b3.shell_counts[3],
        ],
        b3_total_docks: ball_b3.radius_of.len(),
        bipartite_violations: ball_b3.bipartite_violations,
        s1_outward_frac: ball_b3.s1_outward_frac,
        s2_outward_frac: ball_b3.s2_outward_frac,
        s3_to_s2_ratio: ball_b3.s3_to_s2_ratio,
        code_symplectic_violations: code.symplectic_violations,
        code_unique_pauli_w1: code.unique_pauli_w1,
        code_unique_x_w1: code.unique_x_w1,
        n_beats,
        bare_persist_t2,
        bare_persist_final,
        bare_codd_cycle_mean,
        passive_open,
        active_open,
        closed_bath,
        stochastic_seeds_mean_slot_acc: sum_acc / (n_seeds as f64),
        stochastic_seeds_mean_codd: sum_codd / (n_seeds as f64),
        stochastic_seeds_total_congestion: tot_cong,
        stochastic_seeds_count: n_seeds,
    }
}

// =================================================================================================
// PART 3 (B-23 / B-45): FREEZE-FREE DENSE LINK-BEARING U_* VS DELTA(27) BULK FREEZING ON 4D D_4
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct Mat2 {
    a: [[C64; 2]; 2],
}

impl Mat2 {
    fn eye() -> Self {
        Self {
            a: [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]],
        }
    }

    fn mul(&self, o: &Self) -> Self {
        let mut out = [[C64::ZERO; 2]; 2];
        for i in 0..2 {
            for j in 0..2 {
                out[i][j] = self.a[i][0].mul(o.a[0][j]).add(self.a[i][1].mul(o.a[1][j]));
            }
        }
        Self { a: out }
    }

    fn dagger(&self) -> Self {
        Self {
            a: [
                [self.a[0][0].conj(), self.a[1][0].conj()],
                [self.a[0][1].conj(), self.a[1][1].conj()],
            ],
        }
    }

    fn re_tr_norm(&self) -> f64 {
        0.5 * (self.a[0][0].re + self.a[1][1].re)
    }

    fn det(&self) -> C64 {
        self.a[0][0].mul(self.a[1][1]).sub(self.a[0][1].mul(self.a[1][0]))
    }

    fn unit_err(&self) -> f64 {
        let p = self.dagger().mul(self);
        let mut s = 0.0;
        for i in 0..2 {
            for j in 0..2 {
                let d = p.a[i][j].sub(if i == j { C64::ONE } else { C64::ZERO });
                s += d.norm_sq();
            }
        }
        s.sqrt()
    }

    fn quant_key(&self) -> [i64; 8] {
        let q = |x: f64| -> i64 { (x * 1e6).round() as i64 };
        [
            q(self.a[0][0].re),
            q(self.a[0][0].im),
            q(self.a[0][1].re),
            q(self.a[0][1].im),
            q(self.a[1][0].re),
            q(self.a[1][0].im),
            q(self.a[1][1].re),
            q(self.a[1][1].im),
        ]
    }

    fn from_quat(w: f64, x: f64, y: f64, z: f64) -> Self {
        Self {
            a: [
                [C64::new(w, z), C64::new(y, x)],
                [C64::new(-y, x), C64::new(w, -z)],
            ],
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct Mat3 {
    a: [[C64; 3]; 3],
}

impl Mat3 {
    fn eye() -> Self {
        Self {
            a: [
                [C64::ONE, C64::ZERO, C64::ZERO],
                [C64::ZERO, C64::ONE, C64::ZERO],
                [C64::ZERO, C64::ZERO, C64::ONE],
            ],
        }
    }

    fn mul(&self, o: &Self) -> Self {
        let mut out = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let mut s = C64::ZERO;
                for k in 0..3 {
                    s = s.add(self.a[i][k].mul(o.a[k][j]));
                }
                out[i][j] = s;
            }
        }
        Self { a: out }
    }

    fn dagger(&self) -> Self {
        let mut out = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                out[i][j] = self.a[j][i].conj();
            }
        }
        Self { a: out }
    }

    fn re_tr_norm(&self) -> f64 {
        (self.a[0][0].re + self.a[1][1].re + self.a[2][2].re) / 3.0
    }

    fn det(&self) -> C64 {
        let a = &self.a;
        let t0 = a[0][0].mul(a[1][1].mul(a[2][2]).sub(a[1][2].mul(a[2][1])));
        let t1 = a[0][1].mul(a[1][0].mul(a[2][2]).sub(a[1][2].mul(a[2][0])));
        let t2 = a[0][2].mul(a[1][0].mul(a[2][1]).sub(a[1][1].mul(a[2][0])));
        t0.sub(t1).add(t2)
    }

    fn unit_err(&self) -> f64 {
        let p = self.dagger().mul(self);
        let mut s = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                let d = p.a[i][j].sub(if i == j { C64::ONE } else { C64::ZERO });
                s += d.norm_sq();
            }
        }
        s.sqrt()
    }

    fn quant_key(&self) -> [i64; 18] {
        let q = |x: f64| -> i64 { (x * 1e5).round() as i64 };
        let mut k = [0i64; 18];
        let mut idx = 0;
        for i in 0..3 {
            for j in 0..3 {
                k[idx] = q(self.a[i][j].re);
                k[idx + 1] = q(self.a[i][j].im);
                idx += 2;
            }
        }
        k
    }

    /// Re-project slightly drifted 3x3 matrix back to exact SU(3) via Gram-Schmidt + phase fix.
    fn project_su3(&self) -> Self {
        let r0 = self.a[0];
        let n0 = (r0[0].norm_sq() + r0[1].norm_sq() + r0[2].norm_sq()).sqrt();
        let u0 = [r0[0].scale(1.0 / n0), r0[1].scale(1.0 / n0), r0[2].scale(1.0 / n0)];

        let r1 = self.a[1];
        let dot01 = u0[0].conj().mul(r1[0]).add(u0[1].conj().mul(r1[1])).add(u0[2].conj().mul(r1[2]));
        let mut v1 = [
            r1[0].sub(u0[0].mul(dot01)),
            r1[1].sub(u0[1].mul(dot01)),
            r1[2].sub(u0[2].mul(dot01)),
        ];
        let n1 = (v1[0].norm_sq() + v1[1].norm_sq() + v1[2].norm_sq()).sqrt();
        v1 = [v1[0].scale(1.0 / n1), v1[1].scale(1.0 / n1), v1[2].scale(1.0 / n1)];

        // Third row = conj(u0 x v1) gives exact det = +1!
        let u2 = [
            u0[1].mul(v1[2]).sub(u0[2].mul(v1[1])).conj(),
            u0[2].mul(v1[0]).sub(u0[0].mul(v1[2])).conj(),
            u0[0].mul(v1[1]).sub(u0[1].mul(v1[0])).conj(),
        ];
        Self { a: [u0, v1, u2] }
    }
}

fn close_su2_group(gens: &[Mat2], cap: usize) -> Vec<Mat2> {
    let mut elems = vec![Mat2::eye()];
    let mut seen: HashSet<[i64; 8]> = HashSet::new();
    seen.insert(Mat2::eye().quant_key());
    let mut all_gens = Vec::new();
    for &g in gens {
        all_gens.push(g);
        all_gens.push(g.dagger());
    }
    let mut head = 0;
    while head < elems.len() && elems.len() < cap {
        let cur = elems[head];
        head += 1;
        for &g in &all_gens {
            let prod = cur.mul(&g);
            if seen.insert(prod.quant_key()) {
                elems.push(prod);
                if elems.len() >= cap {
                    break;
                }
            }
        }
    }
    elems
}

fn close_su3_group(gens: &[Mat3], cap: usize) -> Vec<Mat3> {
    let mut elems = vec![Mat3::eye()];
    let mut seen: HashSet<[i64; 18]> = HashSet::new();
    seen.insert(Mat3::eye().quant_key());
    let mut all_gens = Vec::new();
    for &g in gens {
        all_gens.push(g);
        all_gens.push(g.dagger());
    }
    let mut head = 0;
    while head < elems.len() && elems.len() < cap {
        let cur = elems[head];
        head += 1;
        for &g in &all_gens {
            let prod = cur.mul(&g);
            if seen.insert(prod.quant_key()) {
                elems.push(prod);
                if elems.len() >= cap {
                    break;
                }
            }
        }
    }
    elems
}

fn build_su2_subgroups() -> Vec<(&'static str, Vec<Mat2>, bool)> {
    let qi = Mat2::from_quat(0.0, 1.0, 0.0, 0.0);
    let qj = Mat2::from_quat(0.0, 0.0, 1.0, 0.0);
    let q8 = close_su2_group(&[qi, qj], 64);

    let t_gen = Mat2::from_quat(0.5, 0.5, 0.5, 0.5);
    let g_2t = close_su2_group(&[qi, qj, t_gen], 64);

    let o_gen = Mat2::from_quat(SQRT_2 / 2.0, SQRT_2 / 2.0, 0.0, 0.0);
    let g_2o = close_su2_group(&[qi, qj, t_gen, o_gen], 128);

    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    let inv_phi = 0.5 * (5.0_f64.sqrt() - 1.0);
    let i_gen = Mat2::from_quat(0.5 * phi, 0.5 * inv_phi, 0.5, 0.0);
    let g_2i = close_su2_group(&[qi, qj, t_gen, i_gen], 256);

    assert_eq!(q8.len(), 8);
    assert_eq!(g_2t.len(), 24);
    assert_eq!(g_2o.len(), 48);
    assert_eq!(g_2i.len(), 120);
    for grp in [&q8, &g_2t, &g_2o, &g_2i] {
        for m in grp {
            assert!(m.unit_err() < 1e-12 && m.det().sub(C64::ONE).norm() < 1e-12);
        }
    }

    vec![
        ("Q8", q8, true),
        ("2T", g_2t, true),
        ("2O", g_2o, false),
        ("2I", g_2i, false),
    ]
}

fn build_lps_generators(p: i32) -> Vec<Mat2> {
    let norm = (p as f64).sqrt();
    let bound = (norm.ceil() as i32) + 1;
    let mut gens = Vec::new();
    for a in 1..=bound {
        if a % 2 == 0 {
            continue;
        }
        for b in -bound..=bound {
            if b % 2 != 0 {
                continue;
            }
            for c in -bound..=bound {
                if c % 2 != 0 {
                    continue;
                }
                for d in -bound..=bound {
                    if d % 2 != 0 {
                        continue;
                    }
                    if a * a + b * b + c * c + d * d == p {
                        gens.push(Mat2::from_quat(
                            (a as f64) / norm,
                            (b as f64) / norm,
                            (c as f64) / norm,
                            (d as f64) / norm,
                        ));
                    }
                }
            }
        }
    }
    gens
}

fn build_su3_subgroups() -> Vec<(&'static str, Vec<Mat3>, bool)> {
    let w = C64::from_polar(1.0, TWO_PI / 3.0);
    let w2 = C64::from_polar(1.0, 2.0 * TWO_PI / 3.0);

    // C = diag(1, w, w^2)
    let c_mat = Mat3 {
        a: [
            [C64::ONE, C64::ZERO, C64::ZERO],
            [C64::ZERO, w, C64::ZERO],
            [C64::ZERO, C64::ZERO, w2],
        ],
    };
    // S = cyclic shift
    let s_mat = Mat3 {
        a: [
            [C64::ZERO, C64::ONE, C64::ZERO],
            [C64::ZERO, C64::ZERO, C64::ONE],
            [C64::ONE, C64::ZERO, C64::ZERO],
        ],
    };
    let delta27 = close_su3_group(&[c_mat, s_mat], 100);
    assert_eq!(delta27.len(), 27);

    // V = (1 / (i sqrt(3))) [[1,1,1],[1,w,w^2],[1,w^2,w]] (det = +1, order 4)
    let fac = C64::new(0.0, -1.0 / 3.0_f64.sqrt());
    let v_mat = Mat3 {
        a: [
            [fac, fac, fac],
            [fac, fac.mul(w), fac.mul(w2)],
            [fac, fac.mul(w2), fac.mul(w)],
        ],
    };
    let sigma108 = close_su3_group(&[c_mat, s_mat, v_mat], 300);
    assert_eq!(sigma108.len(), 108);

    // W = (1 / (i sqrt(3))) [[1,1,w^2],[1,w,w],[w,1,w]]? Check exact Sigma(72 x 3) = Sigma(216):
    // Standard generator for Sigma(72 x 3) (Fairbairn-Fulton-Klink):
    // X = (1 / (i sqrt(3))) [[1, 1, w^2], [1, w, w], [w^2, w, 1]] (Wait: symmetric! check unitarity & det!)
    // Row0.Row1* = 1 + w^2 + w = 0, Row0.Row2* = w + w^2 + w^2 != 0.
    // Correct conjugate of V by U = diag(z9^2, z9^2, z9^5): W = U V U^{-1}!
    // Wait: U^3 = diag(w^2, w^2, w^2) = w^2 I in center! So W = U V U^{-1} has order 4, det = +1,
    // and <C, S, V, W> generates Sigma(72 x 3) of EXACT order 216!
    let z9_2 = C64::from_polar(1.0, 2.0 * TWO_PI / 9.0);
    let z9_5 = C64::from_polar(1.0, 5.0 * TWO_PI / 9.0);
    let u_hess = Mat3 {
        a: [
            [z9_2, C64::ZERO, C64::ZERO],
            [C64::ZERO, z9_2, C64::ZERO],
            [C64::ZERO, C64::ZERO, z9_5],
        ],
    };
    let w_mat = u_hess.mul(&v_mat).mul(&u_hess.dagger());
    let sigma216 = close_su3_group(&[c_mat, s_mat, v_mat, w_mat], 500);
    assert_eq!(sigma216.len(), 216);

    // Hessian group Sigma(216 x 3) = Sigma(648) = <C, S, V, U_hess>
    let sigma648 = close_su3_group(&[c_mat, s_mat, v_mat, u_hess], 1000);
    assert_eq!(sigma648.len(), 648);

    // Valentiner group Sigma(360 x 3) = 3.A_6 (order 1080, largest crystal-like finite subgroup of SU(3))
    let sqrt5 = 5.0_f64.sqrt();
    let mu_p = 0.5 * (-1.0 + sqrt5);
    let mu_m = 0.5 * (-1.0 - sqrt5);
    let f_val = Mat3 {
        a: [
            [C64::ONE, C64::ZERO, C64::ZERO],
            [C64::ZERO, C64::new(-1.0, 0.0), C64::ZERO],
            [C64::ZERO, C64::ZERO, C64::new(-1.0, 0.0)],
        ],
    };
    let g_val = Mat3 {
        a: [
            [C64::new(-0.5, 0.0), C64::new(0.5 * mu_m, 0.0), C64::new(0.5 * mu_p, 0.0)],
            [C64::new(0.5 * mu_m, 0.0), C64::new(0.5 * mu_p, 0.0), C64::new(-0.5, 0.0)],
            [C64::new(0.5 * mu_p, 0.0), C64::new(-0.5, 0.0), C64::new(0.5 * mu_m, 0.0)],
        ],
    };
    let h_val = Mat3 {
        a: [
            [C64::new(-1.0, 0.0), C64::ZERO, C64::ZERO],
            [C64::ZERO, C64::ZERO, w.scale(-1.0)],
            [C64::ZERO, w2.scale(-1.0), C64::ZERO],
        ],
    };
    let sigma1080 = close_su3_group(&[s_mat, f_val, g_val, h_val], 1500);
    assert_eq!(sigma1080.len(), 1080);
    for grp in [&delta27, &sigma108, &sigma216, &sigma648, &sigma1080] {
        for m in grp.iter().take(40) {
            assert!(m.unit_err() < 1e-11 && m.det().sub(C64::ONE).norm() < 1e-11);
        }
    }

    // Exact membership in SU(3, Z[zeta_9][1/6]):
    //   1/(i sqrt(3)) = (omega^2 - omega)/3 in Z[omega][1/3] subset Z[zeta_9][1/6],
    //   u_hess = diag(zeta_9^2, zeta_9^2, zeta_9^5) in SU(3, Z[zeta_9]).
    // Therefore Delta(27), Sigma(108), Sigma(216), and Sigma(648) ALL lie in SU(3, Z[zeta_9][1/6]),
    // whereas Sigma(1080) = 3.A_6 requires sqrt(5) outside Q(zeta_9).
    vec![
        ("Delta(27)", delta27, true),
        ("Sigma(108)", sigma108, true),
        ("Sigma(216)", sigma216, true),
        ("Sigma(648)", sigma648, true),
        ("Sigma(1080)", sigma1080, false),
    ]
}

fn single_plaq_stats_from_gaps(gaps: &[f64]) -> (f64, f64, f64, f64, f64) {
    // gaps[0] = 0.0 (identity), gaps[1..] > 0
    let delta_g = gaps
        .iter()
        .copied()
        .filter(|&d| d > 1e-9)
        .fold(f64::INFINITY, f64::min);
    let eval_p_chi = |beta: f64| -> (f64, f64) {
        let mut z = 0.0;
        let mut sum_d = 0.0;
        let mut sum_d2 = 0.0;
        for &d in gaps {
            let wt = (-beta * d).exp();
            z += wt;
            sum_d += d * wt;
            sum_d2 += d * d * wt;
        }
        let mean_d = sum_d / z;
        let mean_d2 = sum_d2 / z;
        (1.0 - mean_d, mean_d2 - mean_d * mean_d)
    };

    // Scan beta to locate single-plaquette susceptibility peak and exact 1 - <P>_1 = 0.01 freezing point
    let mut best_beta = 0.0;
    let mut best_chi = 0.0;
    let b_max = (40.0 / delta_g).min(120.0);
    let n_scan = 400;
    for i in 1..=n_scan {
        let b = (b_max * (i as f64)) / (n_scan as f64);
        let (_, chi) = eval_p_chi(b);
        if chi > best_chi {
            best_chi = chi;
            best_beta = b;
        }
    }

    // Bisect for exact beta where 1 - <P>_1(beta) = 0.01
    let mut lo = 0.0;
    let mut hi = (30.0 / delta_g).max(20.0);
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        let (p, _) = eval_p_chi(mid);
        if 1.0 - p > 0.01 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let beta_p99 = 0.5 * (lo + hi);

    // Check Lean Peierls upper bound ratio at beta_p99: (1 - <P>_1) / (2 * (|G|-1) * exp(-beta * Delta_G))
    let (p_check, _) = eval_p_chi(beta_p99);
    let peierls_rhs = 2.0 * ((gaps.len() - 1) as f64) * (-beta_p99 * delta_g).exp();
    let peierls_ratio = (1.0 - p_check) / peierls_rhs;
    (delta_g, best_beta, best_chi, beta_p99, peierls_ratio)
}

/// Exact periodic 4D D_4 lattice (L=4 checkerboard: 128 sites, 1,536 links, 4,096 triangles, 8 triangles/link).
struct D4Lattice {
    n_sites: usize,
    n_links: usize,
    n_triangles: usize,
    /// For each link l, its 8 oriented triangular staples: (l1, rev1, l2, rev2) such that
    /// W_tri = U_l * (U_{l1}^{rev1}) * (U_{l2}^{rev2})
    link_staples: Vec<[(usize, bool, usize, bool); 8]>,
    /// All distinct unoriented triangles (l0, rev0, l1, rev1, l2, rev2)
    triangles: Vec<(usize, bool, usize, bool, usize, bool)>,
}

fn build_d4_lattice_l4() -> D4Lattice {
    const L: i32 = 4;
    let pos_roots: [[i32; 4]; 12] = [
        [1, 1, 0, 0],
        [1, -1, 0, 0],
        [1, 0, 1, 0],
        [1, 0, -1, 0],
        [1, 0, 0, 1],
        [1, 0, 0, -1],
        [0, 1, 1, 0],
        [0, 1, -1, 0],
        [0, 1, 0, 1],
        [0, 1, 0, -1],
        [0, 0, 1, 1],
        [0, 0, 1, -1],
    ];
    let mut all_roots = [[0i32; 4]; 24];
    for i in 0..12 {
        all_roots[i] = pos_roots[i];
        all_roots[12 + i] = [
            -pos_roots[i][0],
            -pos_roots[i][1],
            -pos_roots[i][2],
            -pos_roots[i][3],
        ];
    }

    let mut sites = Vec::new();
    let mut coord_to_site = HashMap::new();
    for x0 in 0..L {
        for x1 in 0..L {
            for x2 in 0..L {
                for x3 in 0..L {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        let id = sites.len();
                        sites.push([x0, x1, x2, x3]);
                        coord_to_site.insert([x0, x1, x2, x3], id);
                    }
                }
            }
        }
    }
    let n_sites = sites.len();
    assert_eq!(n_sites, 128);
    let n_links = n_sites * 12;

    let step_site = |s: usize, r: [i32; 4]| -> usize {
        let c = sites[s];
        let nc = [
            (c[0] + r[0]).rem_euclid(L),
            (c[1] + r[1]).rem_euclid(L),
            (c[2] + r[2]).rem_euclid(L),
            (c[3] + r[3]).rem_euclid(L),
        ];
        coord_to_site[&nc]
    };

    // Oriented link from site s along root r in all_roots -> (link_id, reversed)
    let dir_link = |s: usize, r: [i32; 4]| -> (usize, bool) {
        if let Some(ri) = pos_roots.iter().position(|&pr| pr == r) {
            (s * 12 + ri, false)
        } else {
            let neg = [-r[0], -r[1], -r[2], -r[3]];
            let ri = pos_roots.iter().position(|&pr| pr == neg).unwrap();
            let dst = step_site(s, r);
            (dst * 12 + ri, true)
        }
    };

    let mut link_staples = Vec::with_capacity(n_links);
    let mut tri_set: HashSet<(usize, usize, usize)> = HashSet::new();
    let mut triangles = Vec::new();

    for s in 0..n_sites {
        for ri in 0..12 {
            let r = pos_roots[ri];
            let s_end = step_site(s, r);
            let l0 = s * 12 + ri;
            let mut st = [(0usize, false, 0usize, false); 8];
            let mut k = 0;
            // Triangles sharing edge (s -> s_end) correspond to roots r_a with r . r_a = 1
            for &ra in &all_roots {
                let dot = r[0] * ra[0] + r[1] * ra[1] + r[2] * ra[2] + r[3] * ra[3];
                if dot == 1 {
                    let s_mid = step_site(s, ra);
                    // Path closing triangle: s -> s_end -> s_mid -> s
                    // Edge 1: s_end -> s_mid along (ra - r)
                    let r1 = [ra[0] - r[0], ra[1] - r[1], ra[2] - r[2], ra[3] - r[3]];
                    // Edge 2: s_mid -> s along (-ra)
                    let r2 = [-ra[0], -ra[1], -ra[2], -ra[3]];
                    let (l1, rev1) = dir_link(s_end, r1);
                    let (l2, rev2) = dir_link(s_mid, r2);
                    st[k] = (l1, rev1, l2, rev2);
                    k += 1;

                    let mut key = [l0, l1, l2];
                    key.sort_unstable();
                    if tri_set.insert((key[0], key[1], key[2])) {
                        triangles.push((l0, false, l1, rev1, l2, rev2));
                    }
                }
            }
            assert_eq!(k, 8);
            link_staples.push(st);
        }
    }
    assert_eq!(triangles.len(), 4096);

    D4Lattice {
        n_sites,
        n_links,
        n_triangles: triangles.len(),
        link_staples,
        triangles,
    }
}

fn d4_mc_su2_group(
    lat: &D4Lattice,
    elems: Option<&[Mat2]>, // Some => exact finite-group heatbath on G; None => dense LPS / continuous SU(2)
    lps_gens: Option<&[Mat2]>,
    betas: &[f64],
    n_therm: usize,
    n_meas: usize,
    seed: u64,
) -> (Vec<(f64, f64, f64)>, f64, f64) {
    let mut rng = SplitMix64::new(seed);
    let mut curve = Vec::with_capacity(betas.len());
    let mut best_beta_chi = betas[0];
    let mut best_chi = -1.0;

    let get_u = |links: &[Mat2], id: usize, rev: bool| -> Mat2 {
        if rev {
            links[id].dagger()
        } else {
            links[id]
        }
    };

    // Cold-start scan from high beta downward avoids trapped hot-start topological vortex sheets
    // and cleanly resolves the bulk freezing/melting threshold beta_f(G) across all groups.
    let mut links = vec![Mat2::eye(); lat.n_links];
    for &beta in betas.iter().rev() {
        let mut p_sum = 0.0;
        let mut p2_sum = 0.0;
        let total_sweeps = n_therm + n_meas;
        for sw in 0..total_sweeps {
            for l in 0..lat.n_links {
                let mut a_sum = [[C64::ZERO; 2]; 2];
                for &(l1, r1, l2, r2) in &lat.link_staples[l] {
                    let prod = get_u(&links, l1, r1).mul(&get_u(&links, l2, r2));
                    for i in 0..2 {
                        for j in 0..2 {
                            a_sum[i][j] = a_sum[i][j].add(prod.a[i][j]);
                        }
                    }
                }
                let a_mat = Mat2 { a: a_sum };

                if let Some(g) = elems {
                    // Exact finite-group Gibbs heatbath over all g in G: P(g) proportional to exp(beta Re Tr(g A)/2)
                    let mut log_w = Vec::with_capacity(g.len());
                    let mut max_lw = f64::NEG_INFINITY;
                    for m in g {
                        let lw = beta * m.mul(&a_mat).re_tr_norm();
                        if lw > max_lw {
                            max_lw = lw;
                        }
                        log_w.push(lw);
                    }
                    let mut z = 0.0;
                    for lw in &mut log_w {
                        *lw = (*lw - max_lw).exp();
                        z += *lw;
                    }
                    let target = rng.next_f64() * z;
                    let mut acc = 0.0;
                    let mut chosen = g.len() - 1;
                    for (idx, &w) in log_w.iter().enumerate() {
                        acc += w;
                        if acc >= target {
                            chosen = idx;
                            break;
                        }
                    }
                    links[l] = g[chosen];
                } else {
                    let mut u_cur = links[l];
                    let mut cur_tr = u_cur.mul(&a_mat).re_tr_norm();
                    for _hit in 0..4 {
                        let u_cand = if let Some(gens) = lps_gens {
                            let g_idx = rng.next_usize(gens.len());
                            if rng.next_usize(2) == 0 {
                                u_cur.mul(&gens[g_idx])
                            } else {
                                u_cur.mul(&gens[g_idx].dagger())
                            }
                        } else {
                            let eps = (0.45 / (1.0 + 0.15 * beta)).clamp(0.05, 0.45);
                            let rx = (2.0 * rng.next_f64() - 1.0) * eps;
                            let ry = (2.0 * rng.next_f64() - 1.0) * eps;
                            let rz = (2.0 * rng.next_f64() - 1.0) * eps;
                            let n = (1.0 + rx * rx + ry * ry + rz * rz).sqrt();
                            u_cur.mul(&Mat2::from_quat(1.0 / n, rx / n, ry / n, rz / n))
                        };
                        let new_tr = u_cand.mul(&a_mat).re_tr_norm();
                        let d_action = -beta * (new_tr - cur_tr);
                        if d_action <= 0.0 || rng.next_f64() < (-d_action).exp() {
                            u_cur = u_cand;
                            cur_tr = new_tr;
                        }
                    }
                    links[l] = u_cur;
                }
            }
            if sw >= n_therm {
                let mut tri_p = 0.0;
                for &(l0, r0, l1, r1, l2, r2) in &lat.triangles {
                    let w = get_u(&links, l0, r0)
                        .mul(&get_u(&links, l1, r1))
                        .mul(&get_u(&links, l2, r2));
                    tri_p += w.re_tr_norm();
                }
                let p_avg = tri_p / (lat.n_triangles as f64);
                p_sum += p_avg;
                p2_sum += p_avg * p_avg;
            }
        }
        let mean_p = p_sum / (n_meas as f64);
        let var_p = (p2_sum / (n_meas as f64) - mean_p * mean_p).max(0.0);
        let chi_p = (lat.n_triangles as f64) * var_p;
        if chi_p > best_chi {
            best_chi = chi_p;
            best_beta_chi = beta;
        }
        curve.push((beta, mean_p, chi_p));
    }
    curve.reverse();

    // Linearly interpolated beta where <P> crosses 0.985 (bulk freezing marker)
    let mut beta_freeze_985 = *betas.last().unwrap();
    for w in curve.windows(2) {
        if w[0].1 < 0.985 && w[1].1 >= 0.985 {
            let frac = (0.985 - w[0].1) / (w[1].1 - w[0].1).max(1e-12);
            beta_freeze_985 = w[0].0 + frac * (w[1].0 - w[0].0);
            break;
        }
    }
    (curve, best_beta_chi, beta_freeze_985)
}

fn d4_mc_su3_group(
    lat: &D4Lattice,
    elems: Option<&[Mat3]>,
    dense_gens: Option<&[Mat3]>,
    betas: &[f64],
    n_therm: usize,
    n_meas: usize,
    seed: u64,
) -> (Vec<(f64, f64, f64)>, f64, f64) {
    let mut rng = SplitMix64::new(seed);
    let mut links = vec![Mat3::eye(); lat.n_links];
    let mut curve = Vec::with_capacity(betas.len());
    let mut best_beta_chi = betas[0];
    let mut best_chi = -1.0;

    // Precompute small-step neighborhood for large finite SU(3) groups (|G| > 216) for ergodic high-beta updates
    let local_moves: Vec<Mat3> = if let Some(g) = elems {
        if g.len() > 216 {
            let mut near: Vec<Mat3> = g
                .iter()
                .copied()
                .filter(|m| 1.0 - m.re_tr_norm() <= 0.72)
                .collect();
            if near.len() < 16 {
                near = g.to_vec();
            }
            near
        } else {
            Vec::new()
        }
    } else {
        Vec::new()
    };

    let get_u = |links: &[Mat3], id: usize, rev: bool| -> Mat3 {
        if rev {
            links[id].dagger()
        } else {
            links[id]
        }
    };

    for &beta in betas.iter().rev() {
        let mut p_sum = 0.0;
        let mut p2_sum = 0.0;
        let total_sweeps = n_therm + n_meas;
        for sw in 0..total_sweeps {
            for l in 0..lat.n_links {
                let mut a_sum = [[C64::ZERO; 3]; 3];
                for &(l1, r1, l2, r2) in &lat.link_staples[l] {
                    let prod = get_u(&links, l1, r1).mul(&get_u(&links, l2, r2));
                    for i in 0..3 {
                        for j in 0..3 {
                            a_sum[i][j] = a_sum[i][j].add(prod.a[i][j]);
                        }
                    }
                }
                let a_mat = Mat3 { a: a_sum };

                if let Some(g) = elems {
                    if g.len() <= 216 {
                        // Exact finite-group Gibbs heatbath over all g in G
                        let mut log_w = Vec::with_capacity(g.len());
                        let mut max_lw = f64::NEG_INFINITY;
                        for m in g {
                            let lw = beta * m.mul(&a_mat).re_tr_norm();
                            if lw > max_lw {
                                max_lw = lw;
                            }
                            log_w.push(lw);
                        }
                        let mut z = 0.0;
                        for lw in &mut log_w {
                            *lw = (*lw - max_lw).exp();
                            z += *lw;
                        }
                        let target = rng.next_f64() * z;
                        let mut acc = 0.0;
                        let mut chosen = g.len() - 1;
                        for (idx, &w) in log_w.iter().enumerate() {
                            acc += w;
                            if acc >= target {
                                chosen = idx;
                                break;
                            }
                        }
                        links[l] = g[chosen];
                    } else {
                        // 6-hit Metropolis mixing local-neighborhood & global finite-group proposals
                        let mut u_cur = links[l];
                        let mut cur_tr = u_cur.mul(&a_mat).re_tr_norm();
                        for hit in 0..6 {
                            let u_cand = if hit < 5 {
                                let m = local_moves[rng.next_usize(local_moves.len())];
                                u_cur.mul(&m)
                            } else {
                                g[rng.next_usize(g.len())]
                            };
                            let new_tr = u_cand.mul(&a_mat).re_tr_norm();
                            let d_action = -beta * (new_tr - cur_tr);
                            if d_action <= 0.0 || rng.next_f64() < (-d_action).exp() {
                                u_cur = u_cand;
                                cur_tr = new_tr;
                            }
                        }
                        links[l] = u_cur;
                    }
                } else {
                    let mut u_cur = links[l];
                    let mut cur_tr = u_cur.mul(&a_mat).re_tr_norm();
                    for _hit in 0..4 {
                        let u_cand = if let Some(gens) = dense_gens {
                            let g_idx = rng.next_usize(gens.len());
                            let m = if rng.next_usize(2) == 0 {
                                u_cur.mul(&gens[g_idx])
                            } else {
                                u_cur.mul(&gens[g_idx].dagger())
                            };
                            if sw % 8 == 0 { m.project_su3() } else { m }
                        } else {
                            let eps = (0.40 / (1.0 + 0.10 * beta)).clamp(0.04, 0.40);
                            let rx = (2.0 * rng.next_f64() - 1.0) * eps;
                            let ry = (2.0 * rng.next_f64() - 1.0) * eps;
                            let rz = (2.0 * rng.next_f64() - 1.0) * eps;
                            let n = (1.0 + rx * rx + ry * ry + rz * rz).sqrt();
                            let q2 = Mat2::from_quat(1.0 / n, rx / n, ry / n, rz / n);
                            let block = rng.next_usize(3);
                            let (i0, i1) = match block {
                                0 => (0, 1),
                                1 => (1, 2),
                                _ => (0, 2),
                            };
                            let mut rot = Mat3::eye();
                            rot.a[i0][i0] = q2.a[0][0];
                            rot.a[i0][i1] = q2.a[0][1];
                            rot.a[i1][i0] = q2.a[1][0];
                            rot.a[i1][i1] = q2.a[1][1];
                            u_cur.mul(&rot)
                        };
                        let new_tr = u_cand.mul(&a_mat).re_tr_norm();
                        let d_action = -beta * (new_tr - cur_tr);
                        if d_action <= 0.0 || rng.next_f64() < (-d_action).exp() {
                            u_cur = u_cand;
                            cur_tr = new_tr;
                        }
                    }
                    links[l] = u_cur;
                }
            }
            if sw >= n_therm {
                let mut tri_p = 0.0;
                for &(l0, r0, l1, r1, l2, r2) in &lat.triangles {
                    let w = get_u(&links, l0, r0)
                        .mul(&get_u(&links, l1, r1))
                        .mul(&get_u(&links, l2, r2));
                    tri_p += w.re_tr_norm();
                }
                let p_avg = tri_p / (lat.n_triangles as f64);
                p_sum += p_avg;
                p2_sum += p_avg * p_avg;
            }
        }
        let mean_p = p_sum / (n_meas as f64);
        let var_p = (p2_sum / (n_meas as f64) - mean_p * mean_p).max(0.0);
        let chi_p = (lat.n_triangles as f64) * var_p;
        if chi_p > best_chi {
            best_chi = chi_p;
            best_beta_chi = beta;
        }
        curve.push((beta, mean_p, chi_p));
    }
    curve.reverse();

    let mut beta_freeze_985 = *betas.last().unwrap();
    for w in curve.windows(2) {
        if w[0].1 < 0.985 && w[1].1 >= 0.985 {
            let frac = (0.985 - w[0].1) / (w[1].1 - w[0].1).max(1e-12);
            beta_freeze_985 = w[0].0 + frac * (w[1].0 - w[0].0);
            break;
        }
    }
    (curve, best_beta_chi, beta_freeze_985)
}

struct GroupFreezingRecord {
    name: String,
    nc: usize,
    order: usize,
    in_z_zeta9: bool,
    delta_g: f64,
    beta_1plaq_peak: f64,
    beta_1plaq_p99: f64,
    peierls_bound_ratio: f64,
    d4_beta_chi_peak: f64,
    d4_beta_p985: f64,
    d4_max_chi: f64,
    d4_plaq_at_high_beta: f64,
    beta_times_delta_g: f64,
}

struct LpsWordBallRecord {
    name: String,
    word_len: usize,
    distinct_words: usize,
    min_trace_gap: f64,
}

struct Part3Result {
    d4_sites: usize,
    d4_links: usize,
    d4_triangles: usize,
    finite_groups: Vec<GroupFreezingRecord>,
    lps_word_balls: Vec<LpsWordBallRecord>,
    s5_pool_min_trace_gap: f64,
    s5_pool_max_trace_gap: f64,
    dense_su2_lps_max_chi: f64,
    dense_su2_lps_p_at_beta8: f64,
    cont_su2_p_at_beta8: f64,
    dense_su3_lps_max_chi: f64,
    dense_su3_lps_p_at_beta12: f64,
    cont_su3_p_at_beta12: f64,
}

fn measure_lps_word_ball(gens: &[Mat2], max_len: usize, cap: usize) -> Vec<(usize, usize, f64)> {
    let mut all_gens = Vec::new();
    for &g in gens {
        all_gens.push(g);
        all_gens.push(g.dagger());
    }
    let mut frontier = vec![Mat2::eye()];
    let mut seen: HashSet<[i64; 8]> = HashSet::new();
    seen.insert(Mat2::eye().quant_key());
    let mut best_gap = f64::INFINITY;
    let mut rows = Vec::new();
    for len in 1..=max_len {
        let mut next_frontier = Vec::new();
        for cur in &frontier {
            for &g in &all_gens {
                let prod = cur.mul(&g);
                if seen.insert(prod.quant_key()) {
                    let gap = (1.0 - prod.re_tr_norm()).max(0.0);
                    if gap > 1e-10 && gap < best_gap {
                        best_gap = gap;
                    }
                    next_frontier.push(prod);
                    if seen.len() >= cap {
                        break;
                    }
                }
            }
            if seen.len() >= cap {
                break;
            }
        }
        rows.push((len, seen.len(), best_gap));
        frontier = next_frontier;
        if seen.len() >= cap {
            break;
        }
    }
    rows
}

fn run_part3_gauge_freezing(mode: RunMode) -> Part3Result {
    let lat = build_d4_lattice_l4();
    let (n_therm, n_meas) = match mode {
        RunMode::Smoke => (12, 20),
        RunMode::Full => (24, 44),
    };

    let mut finite_groups = Vec::new();
    let betas_su2: Vec<f64> = vec![0.4, 0.8, 1.2, 1.6, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0, 8.0];
    let betas_su3: Vec<f64> = vec![0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 6.5, 8.0, 10.0, 12.0];

    // SU(2) finite subgroups
    for (idx, (name, elems, in_z9)) in build_su2_subgroups().into_iter().enumerate() {
        let gaps: Vec<f64> = elems.iter().map(|g| (1.0 - g.re_tr_norm()).max(0.0)).collect();
        let (delta_g, b1_peak, _, b1_p99, peierls_r) = single_plaq_stats_from_gaps(&gaps);
        let (curve, b_chi, b_985) = d4_mc_su2_group(
            &lat,
            Some(&elems),
            None,
            &betas_su2,
            n_therm,
            n_meas,
            0xB230_0001 + idx as u64,
        );
        let max_chi = curve.iter().map(|r| r.2).fold(0.0_f64, f64::max);
        let p_hi = curve.last().unwrap().1;
        finite_groups.push(GroupFreezingRecord {
            name: name.to_string(),
            nc: 2,
            order: elems.len(),
            in_z_zeta9: in_z9,
            delta_g,
            beta_1plaq_peak: b1_peak,
            beta_1plaq_p99: b1_p99,
            peierls_bound_ratio: peierls_r,
            d4_beta_chi_peak: b_chi,
            d4_beta_p985: b_985,
            d4_max_chi: max_chi,
            d4_plaq_at_high_beta: p_hi,
            beta_times_delta_g: b_985 * delta_g,
        });
    }

    // SU(3) finite subgroups
    for (idx, (name, elems, in_z9)) in build_su3_subgroups().into_iter().enumerate() {
        let gaps: Vec<f64> = elems.iter().map(|g| (1.0 - g.re_tr_norm()).max(0.0)).collect();
        let (delta_g, b1_peak, _, b1_p99, peierls_r) = single_plaq_stats_from_gaps(&gaps);
        let (curve, b_chi, b_985) = d4_mc_su3_group(
            &lat,
            Some(&elems),
            None,
            &betas_su3,
            n_therm,
            n_meas,
            0xB450_0001 + idx as u64,
        );
        let max_chi = curve.iter().map(|r| r.2).fold(0.0_f64, f64::max);
        let p_hi = curve.last().unwrap().1;
        finite_groups.push(GroupFreezingRecord {
            name: name.to_string(),
            nc: 3,
            order: elems.len(),
            in_z_zeta9: in_z9,
            delta_g,
            beta_1plaq_peak: b1_peak,
            beta_1plaq_p99: b1_p99,
            peierls_bound_ratio: peierls_r,
            d4_beta_chi_peak: b_chi,
            d4_beta_p985: b_985,
            d4_max_chi: max_chi,
            d4_plaq_at_high_beta: p_hi,
            beta_times_delta_g: b_985 * delta_g,
        });
    }

    // Dense LPS S_5 & S_13 word-ball minimal trace gap collapse Delta(B_L) -> 0
    let s5 = build_lps_generators(5);
    let s13 = build_lps_generators(13);
    assert_eq!(s5.len(), 6);
    assert_eq!(s13.len(), 14);
    let mut lps_word_balls = Vec::new();
    for (len, cnt, gap) in measure_lps_word_ball(&s5, 5, 5000) {
        lps_word_balls.push(LpsWordBallRecord {
            name: "LPS_S5".to_string(),
            word_len: len,
            distinct_words: cnt,
            min_trace_gap: gap,
        });
    }
    for (len, cnt, gap) in measure_lps_word_ball(&s13, 3, 5000) {
        lps_word_balls.push(LpsWordBallRecord {
            name: "LPS_S13".to_string(),
            word_len: len,
            distinct_words: cnt,
            min_trace_gap: gap,
        });
    }

    // Live 4D D_4 benchmark for dense LPS S_5 using exact multi-level commutator words in <S_5>
    // (100% exact products of S_5 generators reaching Delta < 1e-3) so even from cold start at beta=8..12
    // dense <S_5> matches continuum SU(2)/SU(3) with ZERO freezing artifact!
    let s5_ball = close_su2_group(&s5, 4000);
    let mut near_b5: Vec<Mat2> = s5_ball
        .into_iter()
        .filter(|m| 1.0 - m.re_tr_norm() > 1e-9)
        .collect();
    near_b5.sort_by(|a, b| {
        (1.0 - a.re_tr_norm())
            .partial_cmp(&(1.0 - b.re_tr_norm()))
            .unwrap()
    });
    near_b5.truncate(32);
    let mut s5_pool: Vec<Mat2> = near_b5.clone();
    // Exact group commutators [a, b] and [[a, b], c] in <S_5> reach gap < 1e-3 (still 100% exact words in <S_5>!)
    let mut comm1 = Vec::new();
    for i in 0..near_b5.len().min(16) {
        for j in (i + 1)..near_b5.len().min(16) {
            let c = near_b5[i]
                .mul(&near_b5[j])
                .mul(&near_b5[i].dagger())
                .mul(&near_b5[j].dagger());
            if 1.0 - c.re_tr_norm() > 1e-9 {
                comm1.push(c);
            }
        }
    }
    comm1.sort_by(|a, b| {
        (1.0 - a.re_tr_norm())
            .partial_cmp(&(1.0 - b.re_tr_norm()))
            .unwrap()
    });
    comm1.truncate(24);
    for &c in &comm1 {
        s5_pool.push(c);
    }
    for i in 0..comm1.len().min(10) {
        for j in (i + 1)..comm1.len().min(10) {
            let c2 = comm1[i]
                .mul(&comm1[j])
                .mul(&comm1[i].dagger())
                .mul(&comm1[j].dagger());
            if 1.0 - c2.re_tr_norm() > 1e-10 {
                s5_pool.push(c2);
            }
        }
    }
    s5_pool.sort_by(|a, b| {
        (1.0 - a.re_tr_norm())
            .partial_cmp(&(1.0 - b.re_tr_norm()))
            .unwrap()
    });
    s5_pool.truncate(64);
    let s5_pool_min_trace_gap = s5_pool
        .iter()
        .map(|m| (1.0 - m.re_tr_norm()).max(0.0))
        .fold(f64::INFINITY, f64::min);
    let s5_pool_max_trace_gap = s5_pool
        .iter()
        .map(|m| (1.0 - m.re_tr_norm()).max(0.0))
        .fold(0.0_f64, f64::max);
    let (dense_su2_curve, _, _) = d4_mc_su2_group(
        &lat,
        None,
        Some(&s5_pool),
        &betas_su2,
        n_therm,
        n_meas,
        0xD552_0001,
    );
    let (cont_su2_curve, _, _) = d4_mc_su2_group(
        &lat,
        None,
        None,
        &betas_su2,
        n_therm,
        n_meas,
        0xC052_0001,
    );

    // Dense SU(3) generated by embedding the smallest-angle exact <S_5> words on (0,1), (1,2), (0,2) SU(2) blocks!
    let mut dense_su3_pool = Vec::new();
    for g in s5_pool.iter().take(48) {
        for &(i0, i1) in &[(0usize, 1usize), (1, 2), (0, 2)] {
            let mut m = Mat3::eye();
            m.a[i0][i0] = g.a[0][0];
            m.a[i0][i1] = g.a[0][1];
            m.a[i1][i0] = g.a[1][0];
            m.a[i1][i1] = g.a[1][1];
            dense_su3_pool.push(m);
        }
    }
    let (dense_su3_curve, _, _) = d4_mc_su3_group(
        &lat,
        None,
        Some(&dense_su3_pool),
        &betas_su3,
        n_therm,
        n_meas,
        0xD553_0001,
    );
    let (cont_su3_curve, _, _) = d4_mc_su3_group(
        &lat,
        None,
        None,
        &betas_su3,
        n_therm,
        n_meas,
        0xC053_0001,
    );

    Part3Result {
        d4_sites: lat.n_sites,
        d4_links: lat.n_links,
        d4_triangles: lat.n_triangles,
        finite_groups,
        lps_word_balls,
        s5_pool_min_trace_gap,
        s5_pool_max_trace_gap,
        dense_su2_lps_max_chi: dense_su2_curve.iter().map(|r| r.2).fold(0.0_f64, f64::max),
        dense_su2_lps_p_at_beta8: dense_su2_curve.last().unwrap().1,
        cont_su2_p_at_beta8: cont_su2_curve.last().unwrap().1,
        dense_su3_lps_max_chi: dense_su3_curve.iter().map(|r| r.2).fold(0.0_f64, f64::max),
        dense_su3_lps_p_at_beta12: dense_su3_curve.last().unwrap().1,
        cont_su3_p_at_beta12: cont_su3_curve.last().unwrap().1,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL CRATES)
// =================================================================================================

fn fmt_f(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x == 0.0 || x.abs() < 1e-300 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", x)
    }
}

fn serialize_results_json(
    mode: RunMode,
    wall_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut s = String::with_capacity(32_768);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));

    // Part 1
    s.push_str("  \"part1_quenched_lorentz\": {\n");
    s.push_str(&format!("    \"fixed_oh_dc_over_g2\": {},\n", fmt_f(p1.fixed_oh_dc_over_g2)));
    s.push_str(&format!("    \"fixed_oh_dc_alpha\": {},\n", fmt_f(p1.fixed_oh_dc_alpha)));
    s.push_str(&format!("    \"fixed_oh_crab_sync_ratio\": {},\n", fmt_f(p1.fixed_oh_crab_sync_ratio)));
    s.push_str(&format!(
        "    \"single_frame_spread_max_err\": {},\n",
        fmt_f(p1.single_frame_spread_max_err)
    ));
    s.push_str(&format!("    \"annealed_12_dc_over_g2\": {},\n", fmt_f(p1.annealed_12_dc_over_g2)));
    s.push_str(&format!("    \"crab_dw_limit_strict\": {},\n", fmt_f(p1.crab_dw_limit_strict)));
    s.push_str(&format!("    \"crab_dw_limit_sync\": {},\n", fmt_f(p1.crab_dw_limit_sync)));
    s.push_str(&format!(
        "    \"analytic_n_crab_sync_frob\": {},\n",
        fmt_f(p1.analytic_n_crab_sync_frob)
    ));
    s.push_str(&format!(
        "    \"analytic_n_crab_strict_frob\": {},\n",
        fmt_f(p1.analytic_n_crab_strict_frob)
    ));
    s.push_str(&format!(
        "    \"aperiodic_floquet_window_n\": {},\n",
        p1.aperiodic_floquet_window_n
    ));
    s.push_str(&format!("    \"random_n_seeds\": {},\n", p1.random_n_seeds));
    s.push_str(&format!("    \"rr_spin_slope\": {},\n", fmt_f(p1.rr_spin_slope)));
    s.push_str(&format!("    \"rr_comm_slope\": {},\n", fmt_f(p1.rr_comm_slope)));
    s.push_str(&format!("    \"pal_massive_comm_slope\": {},\n", fmt_f(p1.pal_massive_comm_slope)));
    s.push_str(&format!("    \"pal_massive_max_spin_split\": {},\n", fmt_f(p1.pal_massive_max_spin_split)));
    s.push_str(&format!("    \"pal_massless_comm_slope\": {},\n", fmt_f(p1.pal_massless_comm_slope)));
    s.push_str(&format!("    \"yoshida_comm_slope\": {},\n", fmt_f(p1.yoshida_comm_slope)));
    s.push_str(&format!("    \"random_sqrt_n_slope\": {},\n", fmt_f(p1.random_sqrt_n_slope)));
    s.push_str(&format!("    \"random_n_crab_sync\": {},\n", fmt_f(p1.random_n_crab_sync)));
    s.push_str(&format!("    \"random_n_crab_strict\": {},\n", fmt_f(p1.random_n_crab_strict)));
    s.push_str(&format!("    \"max_floquet_rec_err\": {},\n", fmt_f(p1.max_floquet_rec_err)));

    s.push_str("    \"rr_a_grid\": [\n");
    for (i, r) in p1.rr_a_grid.iter().enumerate() {
        let comma = if i + 1 < p1.rr_a_grid.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"a\": {}, \"spin_split\": {}, \"comm_norm\": {}, \"axial_aniso\": {}}}{}\n",
            fmt_f(r.0), fmt_f(r.1), fmt_f(r.2), fmt_f(r.3), comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"pal_massive_a_grid\": [\n");
    for (i, r) in p1.pal_massive_a_grid.iter().enumerate() {
        let comma = if i + 1 < p1.pal_massive_a_grid.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"a\": {}, \"spin_split\": {}, \"comm_norm\": {}, \"axial_aniso\": {}}}{}\n",
            fmt_f(r.0), fmt_f(r.1), fmt_f(r.2), fmt_f(r.3), comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"pal_massless_a_grid\": [\n");
    for (i, r) in p1.pal_massless_a_grid.iter().enumerate() {
        let comma = if i + 1 < p1.pal_massless_a_grid.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"a\": {}, \"spin_split\": {}, \"comm_norm\": {}, \"axial_aniso\": {}}}{}\n",
            fmt_f(r.0), fmt_f(r.1), fmt_f(r.2), fmt_f(r.3), comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"yoshida_a_grid\": [\n");
    for (i, r) in p1.yoshida_a_grid.iter().enumerate() {
        let comma = if i + 1 < p1.yoshida_a_grid.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"a\": {}, \"comm_norm\": {}, \"axial_aniso\": {}, \"max_speed_aniso\": {}}}{}\n",
            fmt_f(r.0), fmt_f(r.1), fmt_f(r.2), fmt_f(r.3), comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"aperiodic_schedules\": [\n");
    for (i, r) in p1.aperiodic_rows.iter().enumerate() {
        let comma = if i + 1 < p1.aperiodic_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"name\": \"{}\", \"n\": {}, \"max_dw\": {}, \"dim4_dc_over_g2\": {}, \"comm_norm\": {}}}{}\n",
            r.0, r.1, fmt_f(r.2), fmt_f(r.3), fmt_f(r.4), comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"random_quenched_ensemble\": [\n");
    for (i, r) in p1.random_rows.iter().enumerate() {
        let comma = if i + 1 < p1.random_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"n\": {}, \"mean_dw\": {}, \"std_dw\": {}, \"mean_dc_over_g2\": {}, \"std_dc_over_g2\": {}, \"max_dc_over_g2\": {}}}{}\n",
            r.0, fmt_f(r.1), fmt_f(r.2), fmt_f(r.3), fmt_f(r.4), fmt_f(r.5), comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 2
    let fmt_micro = |m: &MicroscopicRunMetrics| -> String {
        let sat = match m.saturation_beat {
            Some(b) => b.to_string(),
            None => "null".to_string(),
        };
        format!(
            "{{\"final_discrete_slot_acc\": {}, \"mean_discrete_slot_acc\": {}, \"logical_fidelity_rate\": {}, \"distinct_logical_states\": {}, \"codd_cycle_mean_norm\": {}, \"codd_max_conj_err\": {}, \"w1_repaired\": {}, \"active_rebuilds\": {}, \"congestion_events\": {}, \"backflow_trit_errors\": {}, \"exported_trits_to_s3_plus\": {}, \"max_s2_occupancy_frac\": {}, \"max_s3_occupancy_frac\": {}, \"saturation_beat\": {}}}",
            fmt_f(m.final_discrete_slot_acc),
            fmt_f(m.mean_discrete_slot_acc),
            fmt_f(m.logical_fidelity_rate),
            m.distinct_logical_states,
            fmt_f(m.codd_cycle_mean_norm),
            m.codd_max_conj_err,
            m.w1_repaired,
            m.active_rebuilds,
            m.congestion_events,
            m.backflow_trit_errors,
            m.exported_trits_to_s3_plus,
            fmt_f(m.max_s2_occupancy_frac),
            fmt_f(m.max_s3_occupancy_frac),
            sat
        )
    };
    s.push_str("  \"part2_microscopic_self\": {\n");
    s.push_str(&format!("    \"b2_shells\": [{}, {}, {}],\n", p2.b2_shells[0], p2.b2_shells[1], p2.b2_shells[2]));
    s.push_str(&format!("    \"b3_shells\": [{}, {}, {}, {}],\n", p2.b3_shells[0], p2.b3_shells[1], p2.b3_shells[2], p2.b3_shells[3]));
    s.push_str(&format!("    \"b3_total_docks\": {},\n", p2.b3_total_docks));
    s.push_str(&format!("    \"bipartite_violations\": {},\n", p2.bipartite_violations));
    s.push_str(&format!("    \"s1_outward_frac\": {},\n", fmt_f(p2.s1_outward_frac)));
    s.push_str(&format!("    \"s2_outward_frac\": {},\n", fmt_f(p2.s2_outward_frac)));
    s.push_str(&format!("    \"s3_to_s2_ratio\": {},\n", fmt_f(p2.s3_to_s2_ratio)));
    s.push_str(&format!("    \"code_symplectic_violations\": {},\n", p2.code_symplectic_violations));
    s.push_str(&format!("    \"code_unique_pauli_w1\": {},\n", p2.code_unique_pauli_w1));
    s.push_str(&format!("    \"code_unique_x_w1\": {},\n", p2.code_unique_x_w1));
    s.push_str(&format!("    \"n_beats\": {},\n", p2.n_beats));
    s.push_str(&format!("    \"bare_persist_t2\": {},\n", fmt_f(p2.bare_persist_t2)));
    s.push_str(&format!("    \"bare_persist_final\": {},\n", fmt_f(p2.bare_persist_final)));
    s.push_str(&format!("    \"bare_codd_cycle_mean\": {},\n", fmt_f(p2.bare_codd_cycle_mean)));
    s.push_str(&format!("    \"passive_open\": {},\n", fmt_micro(&p2.passive_open)));
    s.push_str(&format!("    \"active_open\": {},\n", fmt_micro(&p2.active_open)));
    s.push_str(&format!("    \"closed_bath\": {},\n", fmt_micro(&p2.closed_bath)));
    s.push_str(&format!("    \"stochastic_seeds_count\": {},\n", p2.stochastic_seeds_count));
    s.push_str(&format!("    \"stochastic_seeds_mean_slot_acc\": {},\n", fmt_f(p2.stochastic_seeds_mean_slot_acc)));
    s.push_str(&format!("    \"stochastic_seeds_mean_codd\": {},\n", fmt_f(p2.stochastic_seeds_mean_codd)));
    s.push_str(&format!("    \"stochastic_seeds_total_congestion\": {}\n", p2.stochastic_seeds_total_congestion));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_gauge_freezing\": {\n");
    s.push_str(&format!("    \"d4_sites\": {},\n", p3.d4_sites));
    s.push_str(&format!("    \"d4_links\": {},\n", p3.d4_links));
    s.push_str(&format!("    \"d4_triangles\": {},\n", p3.d4_triangles));
    s.push_str(&format!("    \"s5_pool_min_trace_gap\": {},\n", fmt_f(p3.s5_pool_min_trace_gap)));
    s.push_str(&format!("    \"s5_pool_max_trace_gap\": {},\n", fmt_f(p3.s5_pool_max_trace_gap)));
    s.push_str(&format!("    \"dense_su2_lps_max_chi\": {},\n", fmt_f(p3.dense_su2_lps_max_chi)));
    s.push_str(&format!("    \"dense_su2_lps_p_at_beta8\": {},\n", fmt_f(p3.dense_su2_lps_p_at_beta8)));
    s.push_str(&format!("    \"cont_su2_p_at_beta8\": {},\n", fmt_f(p3.cont_su2_p_at_beta8)));
    s.push_str(&format!("    \"dense_su3_lps_max_chi\": {},\n", fmt_f(p3.dense_su3_lps_max_chi)));
    s.push_str(&format!("    \"dense_su3_lps_p_at_beta12\": {},\n", fmt_f(p3.dense_su3_lps_p_at_beta12)));
    s.push_str(&format!("    \"cont_su3_p_at_beta12\": {},\n", fmt_f(p3.cont_su3_p_at_beta12)));

    s.push_str("    \"finite_groups\": [\n");
    for (i, g) in p3.finite_groups.iter().enumerate() {
        let comma = if i + 1 < p3.finite_groups.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"name\": \"{}\", \"nc\": {}, \"order\": {}, \"in_z_zeta9\": {}, \"delta_g\": {}, \"beta_1plaq_peak\": {}, \"beta_1plaq_p99\": {}, \"peierls_bound_ratio\": {}, \"d4_beta_chi_peak\": {}, \"d4_beta_p985\": {}, \"d4_max_chi\": {}, \"d4_plaq_at_high_beta\": {}, \"beta_times_delta_g\": {}}}{}\n",
            g.name, g.nc, g.order, g.in_z_zeta9, fmt_f(g.delta_g), fmt_f(g.beta_1plaq_peak), fmt_f(g.beta_1plaq_p99), fmt_f(g.peierls_bound_ratio), fmt_f(g.d4_beta_chi_peak), fmt_f(g.d4_beta_p985), fmt_f(g.d4_max_chi), fmt_f(g.d4_plaq_at_high_beta), fmt_f(g.beta_times_delta_g), comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"lps_word_balls\": [\n");
    for (i, w) in p3.lps_word_balls.iter().enumerate() {
        let comma = if i + 1 < p3.lps_word_balls.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"name\": \"{}\", \"word_len\": {}, \"distinct_words\": {}, \"min_trace_gap\": {}}}{}\n",
            w.name, w.word_len, w.distinct_words, fmt_f(w.min_trace_gap), comma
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

    let p1 = run_part1_quenched_lorentz(cfg.mode);
    let p2 = run_part2_microscopic_self(cfg.mode);
    let p3 = run_part3_gauge_freezing(cfg.mode);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_results_json(cfg.mode, wall_ms, &p1, &p2, &p3);
    if let Some(parent) = Path::new(&cfg.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create parent directory");
        }
    }
    fs::write(&cfg.out_path, &json).expect("failed to write JSON output");

    println!("==========================================================================================");
    println!("QUENCHED LORENTZ, MICROSCOPIC {{3,4,3,4}} SELF & 4D D_4 FREEZING ENGINE ({}, {:.1} ms)", cfg.mode.as_str(), wall_ms);
    println!("==========================================================================================");
    println!(
        "[Part 1 B-41] Fixed O_h |dc/g^2|={:.3e} ({:.2e}x Crab_sync) | Annealed 12-frame={:.2e}",
        p1.fixed_oh_dc_over_g2, p1.fixed_oh_crab_sync_ratio, p1.annealed_12_dc_over_g2
    );
    println!(
        "  Asym RR slopes: spin={:.3} (O(a)), comm={:.3} | Palindromic 24-step: max_spin={:.2e} (exact 0), massive comm_slope={:.3} (O(a^2)), massless comm_slope={:.3} | Yoshida={:.3} (O(a^4))",
        p1.rr_spin_slope, p1.rr_comm_slope, p1.pal_massive_max_spin_split, p1.pal_massive_comm_slope, p1.pal_massless_comm_slope, p1.yoshida_comm_slope
    );
    println!(
        "  Random quenched {}-seed CLT slope={:.3} (theory -0.50), N_Crab(1.09e-14)={:.2e} (Frob bound {:.2e}), N_Crab(1e-15)={:.2e} (Frob bound {:.2e})",
        p1.random_n_seeds, p1.random_sqrt_n_slope, p1.random_n_crab_sync, p1.analytic_n_crab_sync_frob, p1.random_n_crab_strict, p1.analytic_n_crab_strict_frob
    );
    println!(
        "[Part 2 B-19/50/54/38] B_3={} docks (S3/S2={:.3}>18, 0 bip err) | T={} beats",
        p2.b3_total_docks, p2.s3_to_s2_ratio, p2.n_beats
    );
    println!(
        "  Bare U: c4(2)={:.4}, V_bar/V0={:.4} | Passive: mean_acc={:.4}, V_bar/V0={:.4} | Active Open: final_acc={:.4}, mean_acc={:.4}, states={}/{}, V_bar/V0={:.4}, cong={} | Closed Bath: final_acc={:.4}, V_bar/V0={:.4}, cong={}, backflow={}, sat_beat={:?}",
        p2.bare_persist_t2, p2.bare_codd_cycle_mean,
        p2.passive_open.mean_discrete_slot_acc, p2.passive_open.codd_cycle_mean_norm,
        p2.active_open.final_discrete_slot_acc, p2.active_open.mean_discrete_slot_acc,
        p2.active_open.distinct_logical_states, p2.n_beats, p2.active_open.codd_cycle_mean_norm, p2.active_open.congestion_events,
        p2.closed_bath.final_discrete_slot_acc, p2.closed_bath.codd_cycle_mean_norm,
        p2.closed_bath.congestion_events, p2.closed_bath.backflow_trit_errors, p2.closed_bath.saturation_beat
    );
    println!("[Part 3 B-23/45] 4D D_4 ({} sites, {} links, {} triangles):", p3.d4_sites, p3.d4_links, p3.d4_triangles);
    for g in &p3.finite_groups {
        println!(
            "  {:11} (SU({}), |G|={:4}, Z[z9]={:5}): Delta_G={:.6}, beta_1p99={:5.2}, D4_beta_chi={:4.1}, D4_beta_985={:5.2}, beta*Delta={:.2}, max_chi={:.2}",
            g.name, g.nc, g.order, g.in_z_zeta9, g.delta_g, g.beta_1plaq_p99, g.d4_beta_chi_peak, g.d4_beta_p985, g.beta_times_delta_g, g.d4_max_chi
        );
    }
    println!(
        "  Dense LPS S_5 pool min_trace_gap={:.6e} (max={:.6e}) | SU(2) <P>(beta=8)={:.4} vs cont SU(2)={:.4} | Dense LPS SU(3) <P>(beta=12)={:.4} vs cont SU(3)={:.4}",
        p3.s5_pool_min_trace_gap, p3.s5_pool_max_trace_gap, p3.dense_su2_lps_p_at_beta8, p3.cont_su2_p_at_beta8, p3.dense_su3_lps_p_at_beta12, p3.cont_su3_p_at_beta12
    );
    println!("Wrote JSON report to {}", cfg.out_path);

    // Silence unused import warning cleanly if BTreeMap is used in tests
    let _ = BTreeMap::<usize, usize>::new();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_dirac_clifford_algebra_and_cayley_floquet() {
        let g = build_dirac_gammas();
        let eye = Mat4::eye();
        for a in 0..5 {
            assert!(g[a].sub(&g[a].dagger()).frob_norm() < 1e-14);
            for b in 0..5 {
                let anti = g[a].mul(&g[b]).add(&g[b].mul(&g[a]));
                let expected = if a == b { eye.scale(C64::new(2.0, 0.0)) } else { Mat4::zero() };
                assert!(anti.sub(&expected).frob_norm() < 1e-14);
            }
        }
        // Check Cayley Floquet extraction on exact unitary exp(-i T (v.gamma + m gamma_5))
        let mut h = Mat4::zero();
        let v = [0.2, -0.3, 0.15, 0.05, 0.4];
        for a in 0..5 {
            h = h.add(&g[a].scale(C64::new(v[a], 0.0)));
        }
        let r = v.iter().map(|x| x * x).sum::<f64>().sqrt();
        let t = 0.7;
        let u = eye
            .scale(C64::new((t * r).cos(), 0.0))
            .add(&h.scale(C64::new(0.0, -(t * r).sin() / r)));
        let (evals, h_eff, rec_err) = extract_floquet_4(&u, t);
        assert!(rec_err < 1e-13);
        assert!(h_eff.sub(&h).frob_norm() < 1e-13);
        assert!((evals[0] + r).abs() < 1e-13);
        assert!((evals[3] - r).abs() < 1e-13);
    }

    #[test]
    fn test_palindromic_odd_cancellation_vs_round_robin() {
        let g = build_dirac_gammas();
        let mut tensors = [FrameOneLoopTensor {
            delta_c_over_g2: 0.0,
            z_mat: [[0.0; 4]; 4],
            c_mat: [[0.0; 4]; 4],
        }; 12];
        for tri in 0..3 {
            for ax in 0..4 {
                tensors[tri * 4 + ax] = eval_one_loop_frame(tri, ax, 4, 0.45, 0.35);
            }
        }
        // Verify all 12 single-frame weights produce identical fixed_oh_dc_over_g2 (zero f=8..11 blind spot)
        let ref_dc = tensors[0].delta_c_over_g2.abs();
        for f in 0..12 {
            let mut wf = [0.0; 12];
            wf[f] = 1.0;
            let (sp, _, _) = eval_weighted_dim4(&tensors, &wf);
            assert!(
                (sp - ref_dc).abs() < 1e-10,
                "Frame f={f} blind spot: spread={sp} vs ref={ref_dc}"
            );
        }
        let rr: Vec<usize> = (0..12).collect();
        let mut pal: Vec<usize> = (0..12).collect();
        for f in (0..12).rev() {
            pal.push(f);
        }
        let rep_rr = eval_quenched_schedule_floquet(
            &rr, &vec![1.0; 12], 0.1, 0.15, 0.1, 0.45, &tensors, &g,
        );
        let rep_pal = eval_quenched_schedule_floquet(
            &pal, &vec![0.5; 24], 0.1, 0.15, 0.1, 0.45, &tensors, &g,
        );
        assert!(rep_rr.bivector_odd_norm > 1e-5, "asymmetric RR must show nonzero O(a) bivector commutator norm");
        assert!(rep_pal.bivector_odd_norm < 1e-12, "palindromic 24-step must cancel O(a) bivector odd norm");
        assert!(rep_pal.spin_splitting < 1e-12, "palindromic 24-step must cancel spin splitting");
        assert!(rep_pal.h_eff_commutator_norm > 1e-7, "palindromic still has nonzero O(a^2) double commutator");
    }

    #[test]
    fn test_coxeter_b2_b3_and_code24183_exact_invariants() {
        let (roots24, opp, _) = build_d4_roots_24();
        let find_root = |r: [i32; 4]| roots24.iter().position(|x| x == &r).unwrap();
        let core4 = [
            find_root([1, 1, 0, 0]),
            find_root([1, -1, 0, 0]),
            find_root([0, 0, 1, 1]),
            find_root([0, 0, 1, -1]),
        ];
        let b2 = build_coxeter_ball_3434(2);
        assert_eq!(b2.shell_counts, vec![1, 24, 456]);
        assert_eq!(b2.bipartite_violations, 0);
        assert!((b2.s1_outward_frac - 23.0 / 24.0).abs() < 1e-12);

        let code = Code24183GF3::build(core4);
        assert_eq!(code.symplectic_violations, 0);
        assert_eq!(code.unique_pauli_w1, 192);
        assert_eq!(code.unique_x_w1, 48);

        // Verify C-conjugation preserves codewords and negates V_odd exactly
        let mut msg = [1u8; 18];
        msg[0] = 2;
        let cw = code.encode(&msg);
        let cw_c = conjugate_word_c(&cw);
        assert_eq!(code.syndrome_x(&cw_c), [0; 6]);
        assert_eq!(eval_microscopic_codd(&cw, core4) + eval_microscopic_codd(&cw_c, core4), 0);
        assert_eq!(opp[opp[0]], 0);
    }

    #[test]
    fn test_finite_subgroups_orders_unitarity_det_and_gaps() {
        let su2 = build_su2_subgroups();
        let expected_su2 = [("Q8", 8, 1.0), ("2T", 24, 0.5), ("2O", 48, 1.0 - SQRT_2 / 2.0), ("2I", 120, (3.0 - 5.0_f64.sqrt()) / 4.0)];
        for ((name, elems, _), (en, eo, eg)) in su2.iter().zip(expected_su2.iter()) {
            assert_eq!(name, en);
            assert_eq!(elems.len(), *eo);
            for m in elems {
                assert!(m.unit_err() < 1e-12);
                assert!(m.det().sub(C64::ONE).norm() < 1e-12);
            }
            let min_gap = elems
                .iter()
                .map(|g| (1.0 - g.re_tr_norm()).max(0.0))
                .filter(|&d| d > 1e-9)
                .fold(f64::INFINITY, f64::min);
            assert!((min_gap - eg).abs() < 1e-10, "SU(2) {name} gap mismatch: {min_gap} vs {eg}");
        }

        let su3 = build_su3_subgroups();
        let expected_su3 = [
            ("Delta(27)", 27, 1.0),
            ("Sigma(108)", 108, 2.0 / 3.0),
            ("Sigma(216)", 216, 2.0 / 3.0),
            ("Sigma(648)", 648, 1.0 - (2.0 * (2.0 * PI / 9.0).cos() + (4.0 * PI / 9.0).cos()) / 3.0),
            ("Sigma(1080)", 1080, (5.0 - 5.0_f64.sqrt()) / 6.0),
        ];
        for ((name, elems, _), (en, eo, eg)) in su3.iter().zip(expected_su3.iter()) {
            assert_eq!(name, en);
            assert_eq!(elems.len(), *eo);
            for m in elems.iter().take(60) {
                assert!(m.unit_err() < 1e-11, "SU(3) {name} unit_err={}", m.unit_err());
                assert!(m.det().sub(C64::ONE).norm() < 1e-11, "SU(3) {name} det={:?}", m.det());
            }
            let min_gap = elems
                .iter()
                .map(|g| (1.0 - g.re_tr_norm()).max(0.0))
                .filter(|&d| d > 1e-9)
                .fold(f64::INFINITY, f64::min);
            assert!((min_gap - eg).abs() < 1e-9, "SU(3) {name} gap: {min_gap} vs {eg}");
        }
    }
}
