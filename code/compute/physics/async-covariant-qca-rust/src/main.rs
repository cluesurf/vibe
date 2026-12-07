// =================================================================================================
// Asynchronous and Quenched Multi-Frame Covariant W(F_4) QCA Lorentz Bounds
// Zero External Dependencies (Rust std only), 100% Deterministic
//
//   Part A: Independent Poisson Sprinkling & Uniform i.i.d. W(F_4) Frame Draws
//     - Exact L=8 1-loop Yukawa-QED full 4x4 kinetic tensors C_{mu nu}^{(f)} across all 12 W(F_4)
//       slicing frames with exact Jacobi eigenvalue spread lambda_max(C) - lambda_min(C)
//     - Exact 12-frame slicing tensor T(w) = sum_f w_f u_f u_f^T, Frobenius variance (3/4)/T,
//       CLT -0.50 slope, and rigorous Frobenius RMS T_Crab lower bounds vs 1.09e-14 & 1.0e-15.
//
//   Part B: Fisher-Yates Block-Balanced Random Permutations vs Palindromic & Yoshida Schedules
//     - Exact dw = 0 per 12-frame epoch, isolating pure non-commuting BCH [H_j, H_k] dynamics
//     - Step-size sweep (a-grid) and epoch-count sweep (N_epochs = 1, 4, 16, 64, 256 seeds) quantifying
//       O(a / sqrt(N_epochs)) unsymmetrized random-walk commutator decay, O(a^2 / sqrt(N_epochs))
//       palindromic realization dispersion, deterministic palindromic O(a^2) wall (massive & IR
//       massless), static O(p^4) dispersion floor, and 4th-order Yoshida O(a^4) (with s_2 < 0).
//
//   Part C: Thue-Morse & Prouhet-Tarry-Escott (PTE) Quasi-Periodic Deterministic Schedules
//     - Exact PTE power-sum moment vanishing (r = 0..m-1) for binary TM_1..TM_4 and base-12
//       Prouhet-Thue-Morse (m=1: 12, m=2: 144, m=3: 1728) with all positive step weights (+a > 0)
//     - Explicit Floquet validity cutoff omega << pi/(12^m a), PTM_3 vs PTM_2 bivector regression,
//       and Sheng-Suzuki O(a^2 ||Delta||^2) positive-time quadratic residual witness.
//
//   Part D: Exact Causal-Diamond Light-Cone Preservation (1D 41-Site Fixed-Shift, Frame-Varying Coin QCA)
//     - Unitary 4-component local 1D QCA with 12 frame-varying W(F_4) Dirac coins and fixed 1-hop
//       nearest-neighbor shifts under random, Fisher-Yates, Thue-Morse, and adversarial frame orders.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::env;
use std::f64::consts::{PI, SQRT_2};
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
// 0. DETERMINISTIC SPLITMIX64, COMPLEX ARITHMETIC, 4x4 MATRICES & FLOQUET LOG EXTRACTOR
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

    fn fisher_yates_12(&mut self) -> [usize; 12] {
        let mut arr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
        for i in (1..12).rev() {
            let j = self.next_usize(i + 1);
            arr.swap(i, j);
        }
        arr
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
        let phase = C64::new(hpq.re / max_off, -hpq.im / max_off);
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

fn exp_hermitian_4(h: &Mat4, dt: f64) -> Mat4 {
    let (evals, evecs) = jacobi_hermitian_4(*h);
    let vd = evecs.dagger();
    let mut u = Mat4::zero();
    for i in 0..4 {
        for j in 0..4 {
            let mut s = C64::ZERO;
            for k in 0..4 {
                let prod = evecs.a[i][k].mul(vd.a[k][j]);
                s = s.add(prod.mul(C64::from_polar(1.0, -dt * evals[k])));
            }
            u.a[i][j] = s;
        }
    }
    u
}

fn extract_floquet_4(u: &Mat4, total_t: f64) -> ([f64; 4], Mat4, f64) {
    let eye = Mat4::eye();
    let i_minus_u = eye.sub(u);
    let i_plus_u = eye.add(u);
    let k_raw = i_minus_u.mul(&i_plus_u.inv()).scale(C64::new(0.0, -1.0));
    let k_herm = k_raw.add(&k_raw.dagger()).scale(C64::new(0.5, 0.0));
    let (tan_evals, evecs) = jacobi_hermitian_4(k_herm);
    let mut evals = [0.0; 4];
    for i in 0..4 {
        evals[i] = (2.0 * tan_evals[i].atan()) / total_t;
    }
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
    let mut g = [Mat4::zero(); 5];
    g[0].a[0][2] = C64::ONE;
    g[0].a[1][3] = C64::ONE;
    g[0].a[2][0] = C64::ONE;
    g[0].a[3][1] = C64::ONE;

    g[1].a[0][3] = C64::new(0.0, -1.0);
    g[1].a[1][2] = C64::new(0.0, -1.0);
    g[1].a[2][1] = C64::new(0.0, 1.0);
    g[1].a[3][0] = C64::new(0.0, 1.0);

    g[2].a[0][3] = C64::new(-1.0, 0.0);
    g[2].a[1][2] = C64::new(1.0, 0.0);
    g[2].a[2][1] = C64::new(1.0, 0.0);
    g[2].a[3][0] = C64::new(-1.0, 0.0);

    g[3].a[0][2] = C64::new(0.0, -1.0);
    g[3].a[1][3] = C64::new(0.0, 1.0);
    g[3].a[2][0] = C64::new(0.0, 1.0);
    g[3].a[3][1] = C64::new(0.0, -1.0);

    g[4].a[0][0] = C64::ONE;
    g[4].a[1][1] = C64::ONE;
    g[4].a[2][2] = C64::new(-1.0, 0.0);
    g[4].a[3][3] = C64::new(-1.0, 0.0);
    g
}

fn eval_bivector_odd_norm(h: &Mat4, gammas: &[Mat4; 5]) -> f64 {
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

// =================================================================================================
// 1. EXACT 12-FRAME W(F_4) 1-LOOP YUKAWA-QED KINETIC TENSORS & DIRAC GENERATORS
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

/// Exact unit slicing vector u_f = R_tri^T e_axis in lab coordinates for frame f = 4*tri + axis.
fn frame_slicing_unit_vec(frame_idx: usize) -> [f64; 4] {
    let tri = frame_idx / 4;
    let axis = frame_idx % 4;
    let mut e = [0.0; 4];
    e[axis] = 1.0;
    apply_triality_t(tri, e)
}

/// Exact 12-frame slicing tensor Frobenius norm squared ||T(w) - (1/4) I_4||_F^2,
/// where T(w) = sum_{f=0}^{11} w_f u_f u_f^T.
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

/// Exact orthogonal similarity R^T M R for a 4x4 matrix M and triality matrix R = R_tri.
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

    // Evaluate 1-loop fermion self-energy & boson polarization in the frame's own coordinates pf,
    // then transform Jacobian Z_f and Hessian Z_b to lab coordinates via the exact chain rule
    // Z_lab = R_tri^T Z_frame R_tri (eliminating rotated finite-difference stencil mismatch).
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

struct ScheduleFloquetMetrics {
    max_rec_err: f64,
    bivector_odd_norm: f64,
    spin_splitting: f64,
    comm_norm: f64,
    axial_speed_aniso: f64,
    max_speed_aniso: f64,
    static_havg_speed_aniso: f64,
}

fn eval_schedule_floquet(
    schedule: &[usize],
    substep_weights: &[f64],
    a_step: f64,
    p_mag: f64,
    g2: f64,
    m0: f64,
    tensors: &[FrameOneLoopTensor; 12],
    gammas: &[Mat4; 5],
) -> ScheduleFloquetMetrics {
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
    let mut static_energies = [0.0; 6];
    let mut max_biv: f64 = 0.0;
    let mut max_split: f64 = 0.0;
    let mut max_comm: f64 = 0.0;
    let mut max_rec: f64 = 0.0;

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
        max_rec = max_rec.max(rec_err);
        max_biv = max_biv.max(eval_bivector_odd_norm(&h_eff, gammas));
        let e_pos_min = evals[2].abs().min(evals[3].abs());
        let e_pos_max = evals[2].abs().max(evals[3].abs());
        max_split = max_split.max(e_pos_max - e_pos_min);
        max_comm = max_comm.max(h_eff.sub(&h_avg).frob_norm());
        energies[d_idx] = 0.5 * (evals[2].abs() + evals[3].abs());

        let (st_evals, _) = jacobi_hermitian_4(h_avg);
        static_energies[d_idx] = 0.5 * (st_evals[2].abs() + st_evals[3].abs());
    }

    let speed_from_e = |e: f64| -> f64 { (e * e - m0 * m0).max(0.0).sqrt() / p_mag };
    let c0 = speed_from_e(energies[0]);
    let c1 = speed_from_e(energies[1]);
    let cd0 = speed_from_e(energies[2]);
    let cd1 = speed_from_e(energies[3]);
    let cface = speed_from_e(energies[4]);
    let ax = (c1 - c0).abs();
    let dg = (cd1 - cd0).abs();
    let fc = (cface - c0).abs();

    let sc0 = speed_from_e(static_energies[0]);
    let sc1 = speed_from_e(static_energies[1]);
    let scd0 = speed_from_e(static_energies[2]);
    let scd1 = speed_from_e(static_energies[3]);
    let scface = speed_from_e(static_energies[4]);
    let static_aniso = (sc1 - sc0)
        .abs()
        .max((scd1 - scd0).abs())
        .max((scface - sc0).abs());

    ScheduleFloquetMetrics {
        max_rec_err: max_rec,
        bivector_odd_norm: max_biv,
        spin_splitting: max_split,
        comm_norm: max_comm,
        axial_speed_aniso: ax,
        max_speed_aniso: ax.max(dg).max(fc),
        static_havg_speed_aniso: static_aniso,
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

fn mean_std(vals: &[f64]) -> (f64, f64) {
    let n = vals.len() as f64;
    let m = vals.iter().sum::<f64>() / n;
    let v = vals.iter().map(|x| (x - m).powi(2)).sum::<f64>() / n;
    (m, v.sqrt())
}

// =================================================================================================
// 2. PART A: POISSON SPRINKLING & UNIFORM I.I.D. W(F_4) DRAWS (EXACT 4x4 TENSOR VARIANCE WALL)
// =================================================================================================

struct IidHorizonRow {
    t_horizon: usize,
    emp_var_frame: f64,
    theory_var_frame: f64,
    var_frame_ratio: f64,
    emp_frob_sq_tensor: f64,
    theory_frob_sq_tensor: f64,
    frob_var_ratio: f64,
    mean_max_dw: f64,
    mean_dc_over_g2: f64,
    rms_dc_over_g2: f64,
    std_dc_over_g2: f64,
    max_dc_over_g2: f64,
}

struct PoissonHorizonRow {
    t_horizon: f64,
    mean_events: f64,
    emp_var_frame_count: f64,
    emp_var_frame_dwell: f64,
    dwell_to_count_var_ratio: f64,
    emp_frob_sq_dwell: f64,
    mean_dc_count_g2: f64,
    mean_dc_dwell_g2: f64,
    rms_dc_dwell_g2: f64,
    max_dc_dwell_g2: f64,
}

struct PartAResult {
    n_seeds: usize,
    fixed_oh_dc_over_g2: f64,
    fixed_oh_dc_alpha: f64,
    fixed_oh_crab_sync_ratio: f64,
    single_frame_spread_max_err: f64,
    annealed_12_dc_over_g2: f64,
    crab_spread_limit_sync: f64,
    crab_spread_limit_strict: f64,
    iid_rows: Vec<IidHorizonRow>,
    iid_clt_slope: f64,
    iid_t_crab_sync_mean: f64,
    iid_t_crab_sync_rms: f64,
    iid_t_crab_strict_mean: f64,
    iid_t_crab_strict_rms: f64,
    analytic_t_crab_sync_frob_rms: f64,
    analytic_t_crab_strict_frob_rms: f64,
    poisson_rows: Vec<PoissonHorizonRow>,
    poisson_count_clt_slope: f64,
    poisson_dwell_clt_slope: f64,
    poisson_t_crab_sync_count: f64,
    poisson_t_crab_sync_dwell: f64,
    poisson_t_crab_sync_dwell_rms: f64,
}

fn run_part_a(mode: RunMode, tensors: &[FrameOneLoopTensor; 12], g2_alpha: f64) -> PartAResult {
    let n_seeds = match mode {
        RunMode::Smoke => 32,
        RunMode::Full => 256,
    };
    let fixed_oh_dc_over_g2 = tensors[0].delta_c_over_g2.abs();
    let fixed_oh_dc_alpha = g2_alpha * fixed_oh_dc_over_g2;
    let fixed_oh_crab_sync_ratio = fixed_oh_dc_alpha / CRAB_LIMIT_SYNC;

    // Verify all 12 single-frame weights produce identical fixed_oh_dc_over_g2 (zero blind spot!)
    let mut single_frame_spread_max_err = 0.0_f64;
    for f in 0..12 {
        let mut wf = [0.0; 12];
        wf[f] = 1.0;
        let (spread, _, _) = eval_weighted_dim4(tensors, &wf);
        let err = (spread - fixed_oh_dc_over_g2).abs();
        if err > single_frame_spread_max_err {
            single_frame_spread_max_err = err;
        }
    }

    let w_unif = [1.0 / 12.0; 12];
    let (annealed_12_dc_over_g2, _, _) = eval_weighted_dim4(tensors, &w_unif);

    // Exact eigenvalue spread ceiling: lambda_max(T) - lambda_min(T) <= eps / fixed_oh_dc_alpha.
    // By Popoviciu's inequality, ||T - (1/4) I_4||_F <= lambda_max(T) - lambda_min(T), and
    // E[||T(w) - (1/4) I_4||_F^2] = 3 / (4 T) for uniform i.i.d. draws => exact RMS lower bound:
    // T >= (3 / 4) * (fixed_oh_dc_alpha / eps)^2.
    let crab_spread_limit_sync = CRAB_LIMIT_SYNC / fixed_oh_dc_alpha;
    let crab_spread_limit_strict = CRAB_LIMIT_STRICT / fixed_oh_dc_alpha;

    let analytic_t_crab_sync_frob_rms = 0.75 * (fixed_oh_dc_alpha / CRAB_LIMIT_SYNC).powi(2);
    let analytic_t_crab_strict_frob_rms = 0.75 * (fixed_oh_dc_alpha / CRAB_LIMIT_STRICT).powi(2);

    let t_grid = [120usize, 480, 1920, 7680, 30720];
    let mut iid_rows = Vec::with_capacity(t_grid.len());
    let mut poisson_rows = Vec::with_capacity(t_grid.len());

    for &t_h in &t_grid {
        let mut sq_frame_sum = 0.0;
        let mut frob_sq_sum = 0.0;
        let mut max_dws = Vec::with_capacity(n_seeds);
        let mut dcs = Vec::with_capacity(n_seeds);

        for s in 0..n_seeds {
            let mut rng = SplitMix64::new(
                0xAC0B_A001_0000_0001u64
                    ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9_7f4a_7c15))
                    ^ ((t_h as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9)),
            );
            let mut counts = [0usize; 12];
            for _ in 0..t_h {
                counts[rng.next_usize(12)] += 1;
            }
            let mut w = [0.0; 12];
            let mut max_dw: f64 = 0.0;
            for f in 0..12 {
                w[f] = (counts[f] as f64) / (t_h as f64);
                let dw = w[f] - 1.0 / 12.0;
                sq_frame_sum += dw * dw;
                max_dw = max_dw.max(dw.abs());
            }
            let (dc_g2, _, t_frob) = eval_weighted_dim4(tensors, &w);
            frob_sq_sum += t_frob * t_frob;
            max_dws.push(max_dw);
            dcs.push(dc_g2);
        }

        let emp_var_frame = sq_frame_sum / ((n_seeds * 12) as f64);
        let theory_var_frame = (11.0 / 144.0) / (t_h as f64);
        let emp_frob_sq_tensor = frob_sq_sum / (n_seeds as f64);
        let theory_frob_sq_tensor = 0.75 / (t_h as f64);
        let (mean_max_dw, _) = mean_std(&max_dws);
        let (mean_dc, std_dc) = mean_std(&dcs);
        let rms_dc = (dcs.iter().map(|x| x * x).sum::<f64>() / (n_seeds as f64)).sqrt();
        let max_dc = dcs.iter().copied().fold(0.0_f64, f64::max);

        iid_rows.push(IidHorizonRow {
            t_horizon: t_h,
            emp_var_frame,
            theory_var_frame,
            var_frame_ratio: emp_var_frame / theory_var_frame,
            emp_frob_sq_tensor,
            theory_frob_sq_tensor,
            frob_var_ratio: emp_frob_sq_tensor / theory_frob_sq_tensor,
            mean_max_dw,
            mean_dc_over_g2: mean_dc,
            rms_dc_over_g2: rms_dc,
            std_dc_over_g2: std_dc,
            max_dc_over_g2: max_dc,
        });

        // Continuous-time Poisson sprinkling on [0, t_h] with unit rate (mean events = t_h)
        let t_f = t_h as f64;
        let mut ev_counts = Vec::with_capacity(n_seeds);
        let mut sq_p_count = 0.0;
        let mut sq_p_dwell = 0.0;
        let mut frob_sq_p_dwell = 0.0;
        let mut dcs_p_count = Vec::with_capacity(n_seeds);
        let mut dcs_p_dwell = Vec::with_capacity(n_seeds);

        for s in 0..n_seeds {
            let mut rng = SplitMix64::new(
                0xAC0B_A002_0000_0007u64
                    ^ ((s as u64 + 1).wrapping_mul(0x94d0_49bb_1331_11eb))
                    ^ ((t_h as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15)),
            );
            let mut cur_t = 0.0;
            let mut counts = [0usize; 12];
            let mut dwells = [0.0f64; 12];
            let mut n_ev = 0usize;
            while cur_t < t_f {
                let dt = rng.next_exp1();
                let seg = if cur_t + dt > t_f { t_f - cur_t } else { dt };
                let f = rng.next_usize(12);
                counts[f] += 1;
                dwells[f] += seg;
                n_ev += 1;
                cur_t += dt;
            }
            ev_counts.push(n_ev as f64);
            let mut wc = [0.0; 12];
            let mut wd = [0.0; 12];
            for f in 0..12 {
                wc[f] = (counts[f] as f64) / (n_ev as f64);
                wd[f] = dwells[f] / t_f;
                sq_p_count += (wc[f] - 1.0 / 12.0).powi(2);
                sq_p_dwell += (wd[f] - 1.0 / 12.0).powi(2);
            }
            let (dc_c, _, _) = eval_weighted_dim4(tensors, &wc);
            let (dc_d, _, t_frob_d) = eval_weighted_dim4(tensors, &wd);
            frob_sq_p_dwell += t_frob_d * t_frob_d;
            dcs_p_count.push(dc_c);
            dcs_p_dwell.push(dc_d);
        }

        let (mean_events, _) = mean_std(&ev_counts);
        let emp_var_frame_count = sq_p_count / ((n_seeds * 12) as f64);
        let emp_var_frame_dwell = sq_p_dwell / ((n_seeds * 12) as f64);
        let emp_frob_sq_dwell = frob_sq_p_dwell / (n_seeds as f64);
        let (mean_dc_c, _) = mean_std(&dcs_p_count);
        let (mean_dc_d, _) = mean_std(&dcs_p_dwell);
        let rms_dc_d = (dcs_p_dwell.iter().map(|x| x * x).sum::<f64>() / (n_seeds as f64)).sqrt();
        let max_dc_d = dcs_p_dwell.iter().copied().fold(0.0_f64, f64::max);

        poisson_rows.push(PoissonHorizonRow {
            t_horizon: t_f,
            mean_events,
            emp_var_frame_count,
            emp_var_frame_dwell,
            dwell_to_count_var_ratio: emp_var_frame_dwell / emp_var_frame_count,
            emp_frob_sq_dwell,
            mean_dc_count_g2: mean_dc_c,
            mean_dc_dwell_g2: mean_dc_d,
            rms_dc_dwell_g2: rms_dc_d,
            max_dc_dwell_g2: max_dc_d,
        });
    }

    let xs: Vec<f64> = iid_rows.iter().map(|r| (r.t_horizon as f64).ln()).collect();
    let ys_iid: Vec<f64> = iid_rows.iter().map(|r| r.mean_dc_over_g2.ln()).collect();
    let ys_pc: Vec<f64> = poisson_rows.iter().map(|r| r.mean_dc_count_g2.ln()).collect();
    let ys_pd: Vec<f64> = poisson_rows.iter().map(|r| r.mean_dc_dwell_g2.ln()).collect();

    let iid_clt_slope = linear_regression_slope(&xs, &ys_iid);
    let poisson_count_clt_slope = linear_regression_slope(&xs, &ys_pc);
    let poisson_dwell_clt_slope = linear_regression_slope(&xs, &ys_pd);

    let last_iid = iid_rows.last().unwrap();
    let c_iid = g2_alpha * last_iid.mean_dc_over_g2 * (last_iid.t_horizon as f64).sqrt();
    let c_iid_rms = g2_alpha * last_iid.rms_dc_over_g2 * (last_iid.t_horizon as f64).sqrt();
    let iid_t_crab_sync_mean = (c_iid / CRAB_LIMIT_SYNC).powi(2);
    let iid_t_crab_sync_rms = (c_iid_rms / CRAB_LIMIT_SYNC).powi(2);
    let iid_t_crab_strict_mean = (c_iid / CRAB_LIMIT_STRICT).powi(2);
    let iid_t_crab_strict_rms = (c_iid_rms / CRAB_LIMIT_STRICT).powi(2);

    let last_p = poisson_rows.last().unwrap();
    let c_pc = g2_alpha * last_p.mean_dc_count_g2 * last_p.t_horizon.sqrt();
    let c_pd = g2_alpha * last_p.mean_dc_dwell_g2 * last_p.t_horizon.sqrt();
    let c_pd_rms = g2_alpha * last_p.rms_dc_dwell_g2 * last_p.t_horizon.sqrt();
    let poisson_t_crab_sync_count = (c_pc / CRAB_LIMIT_SYNC).powi(2);
    let poisson_t_crab_sync_dwell = (c_pd / CRAB_LIMIT_SYNC).powi(2);
    let poisson_t_crab_sync_dwell_rms = (c_pd_rms / CRAB_LIMIT_SYNC).powi(2);

    PartAResult {
        n_seeds,
        fixed_oh_dc_over_g2,
        fixed_oh_dc_alpha,
        fixed_oh_crab_sync_ratio,
        single_frame_spread_max_err,
        annealed_12_dc_over_g2,
        crab_spread_limit_sync,
        crab_spread_limit_strict,
        iid_rows,
        iid_clt_slope,
        iid_t_crab_sync_mean,
        iid_t_crab_sync_rms,
        iid_t_crab_strict_mean,
        iid_t_crab_strict_rms,
        analytic_t_crab_sync_frob_rms,
        analytic_t_crab_strict_frob_rms,
        poisson_rows,
        poisson_count_clt_slope,
        poisson_dwell_clt_slope,
        poisson_t_crab_sync_count,
        poisson_t_crab_sync_dwell,
        poisson_t_crab_sync_dwell_rms,
    }
}

// =================================================================================================
// 3. PART B: FISHER-YATES BLOCK-BALANCED RANDOM PERMUTATIONS VS PALINDROMIC & YOSHIDA
// =================================================================================================

struct AGridComparisonRow {
    a: f64,
    fy_unsym_mean_biv: f64,
    fy_unsym_mean_comm: f64,
    fy_unsym_std_comm: f64,
    fy_pal_max_biv: f64,
    fy_pal_mean_comm: f64,
    fy_pal_std_comm: f64,
    det_pal_massive_comm: f64,
    det_pal_massless_comm: f64,
    yoshida_comm: f64,
    yoshida_axial_aniso: f64,
    yoshida_max_speed_aniso: f64,
}

struct EpochScalingRow {
    n_epochs: usize,
    total_ticks_unsym: usize,
    max_dw_exact: f64,
    unsym_mean_biv: f64,
    unsym_mean_comm: f64,
    unsym_std_comm: f64,
    pal_max_biv: f64,
    pal_mean_comm: f64,
    pal_std_comm: f64,
}

struct PartBResult {
    n_seeds: usize,
    static_p4_speed_aniso_floor: f64,
    a_grid: Vec<AGridComparisonRow>,
    fy_unsym_a_slope: f64,
    fy_pal_a_slope: f64,
    det_pal_massive_a_slope: f64,
    det_pal_massless_a_slope: f64,
    det_pal_massless_suppression_at_004: f64,
    yoshida_a_slope: f64,
    yoshida_s1: f64,
    yoshida_s2: f64,
    epoch_rows: Vec<EpochScalingRow>,
    unsym_bch_epoch_slope: f64,
    pal_std_epoch_slope: f64,
    max_floquet_rec_err: f64,
}

fn build_fy_unsym_schedule(rng: &mut SplitMix64, n_epochs: usize) -> Vec<usize> {
    let mut seq = Vec::with_capacity(12 * n_epochs);
    for _ in 0..n_epochs {
        let perm = rng.fisher_yates_12();
        seq.extend_from_slice(&perm);
    }
    seq
}

fn build_fy_pal_schedule(rng: &mut SplitMix64, n_epochs: usize) -> Vec<usize> {
    let mut seq = Vec::with_capacity(24 * n_epochs);
    for _ in 0..n_epochs {
        let perm = rng.fisher_yates_12();
        seq.extend_from_slice(&perm);
        for &f in perm.iter().rev() {
            seq.push(f);
        }
    }
    seq
}

fn max_weight_imbalance(seq: &[usize]) -> f64 {
    let mut counts = [0usize; 12];
    for &f in seq {
        counts[f] += 1;
    }
    let n = seq.len() as f64;
    let mut max_dw = 0.0f64;
    for &c in &counts {
        max_dw = max_dw.max(((c as f64) / n - 1.0 / 12.0).abs());
    }
    max_dw
}

fn run_part_b(
    mode: RunMode,
    tensors: &[FrameOneLoopTensor; 12],
    gammas: &[Mat4; 5],
    g2_alpha: f64,
    m0: f64,
) -> PartBResult {
    let n_seeds = match mode {
        RunMode::Smoke => 32,
        RunMode::Full => 256,
    };
    let p_probe = 0.12;
    let mut max_rec_err: f64 = 0.0;
    let mut static_p4_speed_aniso_floor: f64 = 0.0;

    // Deterministic palindromic [0..11, 11..0] and Yoshida 4th-order palindromic
    let mut pal_seq: Vec<usize> = (0..12).collect();
    for f in (0..12).rev() {
        pal_seq.push(f);
    }
    let pal_w = vec![0.5; 24];

    let cbrt2 = 2.0_f64.cbrt();
    let yoshida_s1 = 1.0 / (2.0 - cbrt2);
    let yoshida_s2 = -cbrt2 / (2.0 - cbrt2);
    let mut yosh_seq = Vec::with_capacity(72);
    let mut yosh_w = Vec::with_capacity(72);
    for &sf in &[yoshida_s1, yoshida_s2, yoshida_s1] {
        for &f in &pal_seq {
            yosh_seq.push(f);
            yosh_w.push(0.5 * sf);
        }
    }

    // (B1) Step-size a-grid at N_epochs = 4 (48 ticks for unsym, 96 half-ticks for pal)
    // Max T * ||H|| at a=0.08 is 48 * 0.08 * 0.5 ~ 1.92 < pi (no branch wrap)
    let a_vals = [0.08, 0.04, 0.02, 0.01];
    let n_ep_a = 4usize;
    let w_unsym_a = vec![1.0; 12 * n_ep_a];
    let w_pal_a = vec![0.5; 24 * n_ep_a];

    let mut a_grid = Vec::with_capacity(a_vals.len());
    for &a in &a_vals {
        let mut unsym_bivs = Vec::with_capacity(n_seeds);
        let mut unsym_comms = Vec::with_capacity(n_seeds);
        let mut pal_max_biv = 0.0f64;
        let mut pal_comms = Vec::with_capacity(n_seeds);

        for s in 0..n_seeds {
            let mut rng_u = SplitMix64::new(0xAC0B_B001_0000_0001u64 ^ ((s as u64 + 1) * 0x9e37_79b9));
            let seq_u = build_fy_unsym_schedule(&mut rng_u, n_ep_a);
            let rep_u = eval_schedule_floquet(&seq_u, &w_unsym_a, a, p_probe, g2_alpha, m0, tensors, gammas);
            max_rec_err = max_rec_err.max(rep_u.max_rec_err);
            unsym_bivs.push(rep_u.bivector_odd_norm);
            unsym_comms.push(rep_u.comm_norm);

            let mut rng_p = SplitMix64::new(0xAC0B_B002_0000_0003u64 ^ ((s as u64 + 1) * 0x94d0_49bb));
            let seq_p = build_fy_pal_schedule(&mut rng_p, n_ep_a);
            let rep_p = eval_schedule_floquet(&seq_p, &w_pal_a, a, p_probe, g2_alpha, m0, tensors, gammas);
            max_rec_err = max_rec_err.max(rep_p.max_rec_err);
            pal_max_biv = pal_max_biv.max(rep_p.bivector_odd_norm).max(rep_p.spin_splitting);
            pal_comms.push(rep_p.comm_norm);
        }

        let (fy_unsym_mean_biv, _) = mean_std(&unsym_bivs);
        let (fy_unsym_mean_comm, fy_unsym_std_comm) = mean_std(&unsym_comms);
        let (fy_pal_mean_comm, fy_pal_std_comm) = mean_std(&pal_comms);

        let det_massive = eval_schedule_floquet(&pal_seq, &pal_w, a, p_probe, g2_alpha, m0, tensors, gammas);
        let det_massless = eval_schedule_floquet(&pal_seq, &pal_w, a, p_probe, g2_alpha, 0.0, tensors, gammas);
        let yosh = eval_schedule_floquet(&yosh_seq, &yosh_w, a, p_probe, g2_alpha, m0, tensors, gammas);
        static_p4_speed_aniso_floor = yosh.static_havg_speed_aniso;
        max_rec_err = max_rec_err
            .max(det_massive.max_rec_err)
            .max(det_massless.max_rec_err)
            .max(yosh.max_rec_err);

        a_grid.push(AGridComparisonRow {
            a,
            fy_unsym_mean_biv,
            fy_unsym_mean_comm,
            fy_unsym_std_comm,
            fy_pal_max_biv: pal_max_biv,
            fy_pal_mean_comm,
            fy_pal_std_comm,
            det_pal_massive_comm: det_massive.comm_norm,
            det_pal_massless_comm: det_massless.comm_norm,
            yoshida_comm: yosh.comm_norm,
            yoshida_axial_aniso: yosh.axial_speed_aniso,
            yoshida_max_speed_aniso: yosh.max_speed_aniso,
        });
    }

    let fy_unsym_a_slope = (a_grid[1].fy_unsym_mean_biv / a_grid[2].fy_unsym_mean_biv).ln() / 2.0_f64.ln();
    let fy_pal_a_slope = (a_grid[1].fy_pal_mean_comm / a_grid[2].fy_pal_mean_comm).ln() / 2.0_f64.ln();
    let det_pal_massive_a_slope =
        (a_grid[1].det_pal_massive_comm / a_grid[2].det_pal_massive_comm).ln() / 2.0_f64.ln();
    let det_pal_massless_a_slope =
        (a_grid[1].det_pal_massless_comm / a_grid[2].det_pal_massless_comm).ln() / 2.0_f64.ln();
    let det_pal_massless_suppression_at_004 =
        a_grid[1].det_pal_massive_comm / a_grid[1].det_pal_massless_comm;
    let yoshida_a_slope = (a_grid[0].yoshida_comm / a_grid[1].yoshida_comm).ln() / 2.0_f64.ln();

    // (B2) Epoch-count sweep N_epochs in {1, 4, 16, 64} at fixed a = 0.0015
    // Max T * ||H|| = 12 * 64 * 0.0015 * 0.5 ~ 0.58 << pi (deep perturbative regime, zero branch wrap)
    let a_ep = 0.0015;
    let ep_grid = [1usize, 4, 16, 64];
    let mut epoch_rows = Vec::with_capacity(ep_grid.len());

    for &n_ep in &ep_grid {
        let w_u = vec![1.0; 12 * n_ep];
        let w_p = vec![0.5; 24 * n_ep];
        let mut max_dw_exact = 0.0f64;
        let mut u_bivs = Vec::with_capacity(n_seeds);
        let mut u_comms = Vec::with_capacity(n_seeds);
        let mut p_max_biv = 0.0f64;
        let mut p_comms = Vec::with_capacity(n_seeds);

        for s in 0..n_seeds {
            let mut rng_u = SplitMix64::new(
                0xAC0B_B010_0000_0005u64
                    ^ ((s as u64 + 1).wrapping_mul(0x9e37_79b9))
                    ^ ((n_ep as u64).wrapping_mul(0xbf58_476d)),
            );
            let seq_u = build_fy_unsym_schedule(&mut rng_u, n_ep);
            max_dw_exact = max_dw_exact.max(max_weight_imbalance(&seq_u));
            let rep_u = eval_schedule_floquet(&seq_u, &w_u, a_ep, p_probe, g2_alpha, m0, tensors, gammas);
            max_rec_err = max_rec_err.max(rep_u.max_rec_err);
            u_bivs.push(rep_u.bivector_odd_norm);
            u_comms.push(rep_u.comm_norm);

            let mut rng_p = SplitMix64::new(
                0xAC0B_B020_0000_0009u64
                    ^ ((s as u64 + 1).wrapping_mul(0x94d0_49bb))
                    ^ ((n_ep as u64).wrapping_mul(0x9e37_79b9)),
            );
            let seq_p = build_fy_pal_schedule(&mut rng_p, n_ep);
            max_dw_exact = max_dw_exact.max(max_weight_imbalance(&seq_p));
            let rep_p = eval_schedule_floquet(&seq_p, &w_p, a_ep, p_probe, g2_alpha, m0, tensors, gammas);
            max_rec_err = max_rec_err.max(rep_p.max_rec_err);
            p_max_biv = p_max_biv.max(rep_p.bivector_odd_norm).max(rep_p.spin_splitting);
            p_comms.push(rep_p.comm_norm);
        }

        let (unsym_mean_biv, _) = mean_std(&u_bivs);
        let (unsym_mean_comm, unsym_std_comm) = mean_std(&u_comms);
        let (pal_mean_comm, pal_std_comm) = mean_std(&p_comms);

        epoch_rows.push(EpochScalingRow {
            n_epochs: n_ep,
            total_ticks_unsym: 12 * n_ep,
            max_dw_exact,
            unsym_mean_biv,
            unsym_mean_comm,
            unsym_std_comm,
            pal_max_biv: p_max_biv,
            pal_mean_comm,
            pal_std_comm,
        });
    }

    let xs_ep: Vec<f64> = epoch_rows.iter().map(|r| (r.n_epochs as f64).ln()).collect();
    let ys_u: Vec<f64> = epoch_rows.iter().map(|r| r.unsym_mean_comm.ln()).collect();
    let ys_p_std: Vec<f64> = epoch_rows.iter().map(|r| r.pal_std_comm.ln()).collect();
    let unsym_bch_epoch_slope = linear_regression_slope(&xs_ep, &ys_u);
    let pal_std_epoch_slope = linear_regression_slope(&xs_ep, &ys_p_std);

    PartBResult {
        n_seeds,
        static_p4_speed_aniso_floor,
        a_grid,
        fy_unsym_a_slope,
        fy_pal_a_slope,
        det_pal_massive_a_slope,
        det_pal_massless_a_slope,
        det_pal_massless_suppression_at_004,
        yoshida_a_slope,
        yoshida_s1,
        yoshida_s2,
        epoch_rows,
        unsym_bch_epoch_slope,
        pal_std_epoch_slope,
        max_floquet_rec_err: max_rec_err,
    }
}

// =================================================================================================
// 4. PART C: THUE-MORSE & PROUHET-TARRY-ESCOTT (PTE) QUASI-PERIODIC DETERMINISTIC SCHEDULES
// =================================================================================================

fn binary_thue_morse_signs(m: u32) -> Vec<i64> {
    let n = 1usize << m;
    (0..n)
        .map(|k| if k.count_ones() % 2 == 0 { 1i64 } else { -1i64 })
        .collect()
}

fn base12_prouhet_thue_morse(n: usize) -> Vec<usize> {
    (0..n)
        .map(|mut k| {
            let mut s = 0usize;
            while k > 0 {
                s += k % 12;
                k /= 12;
            }
            s % 12
        })
        .collect()
}

fn binary_pte_moments(m: u32) -> [i64; 4] {
    let signs = binary_thue_morse_signs(m);
    let mut moms = [0i64; 4];
    for (k, &s) in signs.iter().enumerate() {
        let ki = k as i64;
        moms[0] += s;
        moms[1] += s * ki;
        moms[2] += s * ki * ki;
        moms[3] += s * ki * ki * ki;
    }
    moms
}

fn base12_pte_moment_spread(n: usize) -> [u128; 3] {
    let seq = base12_prouhet_thue_morse(n);
    let mut m0 = [0u128; 12];
    let mut m1 = [0u128; 12];
    let mut m2 = [0u128; 12];
    for (k, &f) in seq.iter().enumerate() {
        let ku = k as u128;
        m0[f] += 1;
        m1[f] += ku;
        m2[f] += ku * ku;
    }
    let spread = |arr: [u128; 12]| -> u128 {
        let mn = *arr.iter().min().unwrap();
        let mx = *arr.iter().max().unwrap();
        mx - mn
    };
    [spread(m0), spread(m1), spread(m2)]
}

struct BinaryTmRow {
    order_m: u32,
    length: usize,
    moments_r0_r3: [i64; 4],
    biv_norm_a005: f64,
    comm_norm_a005: f64,
    comm_norm_eps1: f64,
    comm_norm_eps05: f64,
    comm_norm_eps025: f64,
    eps_scaling_slope: f64,
    a_scaling_slope: f64,
}

struct Base12PtmRow {
    order_m: u32,
    length: usize,
    max_dw: f64,
    moment_spreads_r0_r2: [u128; 3],
    a_step: f64,
    floquet_cutoff_omega: f64,
    biv_norm: f64,
    comm_norm: f64,
    max_speed_aniso: f64,
}

struct PartCResult {
    binary_tm_rows: Vec<BinaryTmRow>,
    tm3_over_tm2_suppression_at_eps1: f64,
    tm3_over_tm2_suppression_at_eps025: f64,
    sheng_suzuki_tm3_a_slope: f64,
    sheng_suzuki_tm3_comm_a005: f64,
    ptm_a_step: f64,
    part_b_ref_a_step: f64,
    ptm_step_shrinkage_vs_part_b: f64,
    base12_ptm_rows: Vec<Base12PtmRow>,
    ptm2_pal_biv_norm: f64,
    ptm2_pal_comm_norm: f64,
    ptm2_vs_ptm1_biv_ratio: f64,
    ptm3_vs_ptm2_biv_regression_ratio: f64,
    ptm3_vs_ptm1_comm_ratio: f64,
    max_floquet_rec_err: f64,
}

fn eval_dipole_tm(
    m: u32,
    a_step: f64,
    eps_scale: f64,
    h_bar: &Mat4,
    delta: &Mat4,
    gammas: &[Mat4; 5],
) -> (f64, f64, f64) {
    let signs = binary_thue_morse_signs(m);
    let h_plus = h_bar.add(&delta.scale(C64::new(eps_scale, 0.0)));
    let h_minus = h_bar.sub(&delta.scale(C64::new(eps_scale, 0.0)));
    let u_plus = exp_hermitian_4(&h_plus, a_step);
    let u_minus = exp_hermitian_4(&h_minus, a_step);
    let mut u_prod = Mat4::eye();
    for &s in &signs {
        if s > 0 {
            u_prod = u_plus.mul(&u_prod);
        } else {
            u_prod = u_minus.mul(&u_prod);
        }
    }
    let total_t = (signs.len() as f64) * a_step;
    let (_, h_eff, rec_err) = extract_floquet_4(&u_prod, total_t);
    let biv = eval_bivector_odd_norm(&h_eff, gammas);
    let comm = h_eff.sub(h_bar).frob_norm();
    (biv, comm, rec_err)
}

fn run_part_c(
    tensors: &[FrameOneLoopTensor; 12],
    gammas: &[Mat4; 5],
    g2_alpha: f64,
    m0: f64,
) -> PartCResult {
    let p_vec = [0.12, 0.0, 0.0, 0.0];
    let (h0, _) = frame_hamiltonian_and_unitary(0, p_vec, g2_alpha, m0, 0.05, tensors, gammas);
    let (h1, _) = frame_hamiltonian_and_unitary(1, p_vec, g2_alpha, m0, 0.05, tensors, gammas);
    let h_bar = h0.add(&h1).scale(C64::new(0.5, 0.0));
    let delta = h0.sub(&h1).scale(C64::new(0.5, 0.0));

    let mut max_rec_err: f64 = 0.0;
    let mut binary_tm_rows = Vec::with_capacity(4);
    for m in 1..=4u32 {
        let moments = binary_pte_moments(m);
        let (biv05, comm05, rec05) = eval_dipole_tm(m, 0.05, 1.0, &h_bar, &delta, gammas);
        let (_, comm025, rec025) = eval_dipole_tm(m, 0.025, 1.0, &h_bar, &delta, gammas);
        let (_, c_e05, r_e05) = eval_dipole_tm(m, 0.05, 0.5, &h_bar, &delta, gammas);
        let (_, c_e025, r_e025) = eval_dipole_tm(m, 0.05, 0.25, &h_bar, &delta, gammas);
        max_rec_err = max_rec_err.max(rec05).max(rec025).max(r_e05).max(r_e025);

        let a_slope = (comm05 / comm025).ln() / 2.0_f64.ln();
        let eps_slope = (comm05 / c_e025).ln() / 4.0_f64.ln();

        binary_tm_rows.push(BinaryTmRow {
            order_m: m,
            length: 1usize << m,
            moments_r0_r3: moments,
            biv_norm_a005: biv05,
            comm_norm_a005: comm05,
            comm_norm_eps1: comm05,
            comm_norm_eps05: c_e05,
            comm_norm_eps025: c_e025,
            eps_scaling_slope: eps_slope,
            a_scaling_slope: a_slope,
        });
    }

    let tm3_over_tm2_suppression_at_eps1 =
        binary_tm_rows[1].comm_norm_eps1 / binary_tm_rows[2].comm_norm_eps1;
    let tm3_over_tm2_suppression_at_eps025 =
        binary_tm_rows[1].comm_norm_eps025 / binary_tm_rows[2].comm_norm_eps025;

    // Large-perturbation Sheng-Suzuki positive-time no-go witness (||Delta|| ~ ||H_bar||):
    // Even under TM_3 (which cancels [H_bar, Delta] and [H_bar, [H_bar, Delta]] identically),
    // the quadratic-in-Delta residual [Delta, [H_bar, Delta]] survives at O(a^2).
    let h_ss_bar = gammas[4].scale(C64::new(0.4, 0.0));
    let h_ss_delta = gammas[0].scale(C64::new(0.35, 0.0));
    let (_, ss_comm_005, ss_rec1) = eval_dipole_tm(3, 0.05, 1.0, &h_ss_bar, &h_ss_delta, gammas);
    let (_, ss_comm_0025, ss_rec2) = eval_dipole_tm(3, 0.025, 1.0, &h_ss_bar, &h_ss_delta, gammas);
    max_rec_err = max_rec_err.max(ss_rec1).max(ss_rec2);
    let sheng_suzuki_tm3_a_slope = (ss_comm_005 / ss_comm_0025).ln() / 2.0_f64.ln();

    // Base-12 Prouhet-Thue-Morse across all 12 live W(F_4) frames (m = 1, 2, 3) at matched a = 0.0002
    // (200x smaller than Part B reference a = 0.04 so T * ||H|| = 12^m * a * ||H|| << pi, i.e.,
    // Floquet validity window omega << pi / (12^m a)).
    let a_ptm = 0.0002;
    let part_b_ref_a_step = 0.04;
    let ptm_step_shrinkage_vs_part_b = part_b_ref_a_step / a_ptm;
    let p_probe = 0.12;
    let mut base12_ptm_rows = Vec::with_capacity(3);
    for (m, len) in [(1u32, 12usize), (2u32, 144usize), (3u32, 1728usize)] {
        let seq = base12_prouhet_thue_morse(len);
        let max_dw = max_weight_imbalance(&seq);
        let spreads = base12_pte_moment_spread(len);
        let w = vec![1.0; len];
        let rep = eval_schedule_floquet(&seq, &w, a_ptm, p_probe, g2_alpha, m0, tensors, gammas);
        max_rec_err = max_rec_err.max(rep.max_rec_err);
        base12_ptm_rows.push(Base12PtmRow {
            order_m: m,
            length: len,
            max_dw,
            moment_spreads_r0_r2: spreads,
            a_step: a_ptm,
            floquet_cutoff_omega: PI / ((len as f64) * a_ptm),
            biv_norm: rep.bivector_odd_norm,
            comm_norm: rep.comm_norm,
            max_speed_aniso: rep.max_speed_aniso,
        });
    }

    // Palindromic-symmetrized base-12 PTM_2 (288 half-steps): kills ALL odd-order bivector terms identically
    let seq_ptm2 = base12_prouhet_thue_morse(144);
    let mut seq_ptm2_pal = seq_ptm2.clone();
    for &f in seq_ptm2.iter().rev() {
        seq_ptm2_pal.push(f);
    }
    let w_ptm2_pal = vec![0.5; 288];
    let rep_ptm2_pal =
        eval_schedule_floquet(&seq_ptm2_pal, &w_ptm2_pal, a_ptm, p_probe, g2_alpha, m0, tensors, gammas);
    max_rec_err = max_rec_err.max(rep_ptm2_pal.max_rec_err);

    let ptm2_vs_ptm1_biv_ratio = base12_ptm_rows[0].biv_norm / base12_ptm_rows[1].biv_norm;
    let ptm3_vs_ptm2_biv_regression_ratio = base12_ptm_rows[2].biv_norm / base12_ptm_rows[1].biv_norm;
    let ptm3_vs_ptm1_comm_ratio = base12_ptm_rows[0].comm_norm / base12_ptm_rows[2].comm_norm;

    PartCResult {
        binary_tm_rows,
        tm3_over_tm2_suppression_at_eps1,
        tm3_over_tm2_suppression_at_eps025,
        sheng_suzuki_tm3_a_slope,
        sheng_suzuki_tm3_comm_a005: ss_comm_005,
        ptm_a_step: a_ptm,
        part_b_ref_a_step,
        ptm_step_shrinkage_vs_part_b,
        base12_ptm_rows,
        ptm2_pal_biv_norm: rep_ptm2_pal.bivector_odd_norm,
        ptm2_pal_comm_norm: rep_ptm2_pal.comm_norm,
        ptm2_vs_ptm1_biv_ratio,
        ptm3_vs_ptm2_biv_regression_ratio,
        ptm3_vs_ptm1_comm_ratio,
        max_floquet_rec_err: max_rec_err,
    }
}

// =================================================================================================
// 5. PART D: EXACT CAUSAL-DIAMOND LIGHT-CONE PRESERVATION UNDER ARBITRARY ASYNCHRONOUS ORDERS
// =================================================================================================

struct CausalScheduleAudit {
    name: String,
    n_steps: usize,
    norm_error: f64,
    max_outside_cone_amp: f64,
    max_inside_cone_amp: f64,
    cone_boundary_amp: f64,
}

struct PartDResult {
    geometry_scope: &'static str,
    n_sites: usize,
    origin_site: usize,
    n_steps: usize,
    audits: Vec<CausalScheduleAudit>,
    global_max_norm_error: f64,
    global_max_outside_cone: f64,
}

fn build_frame_unitary_coin(frame_idx: usize, gammas: &[Mat4; 5]) -> Mat4 {
    // Distinct non-commuting local 4x4 unitary coin U_f = exp(-i theta_f * n_f . gamma) for each of the 12 W(F_4) frames
    let tri = frame_idx / 4;
    let ax = frame_idx % 4;
    let theta = 0.25 + 0.05 * (frame_idx as f64);
    let mut v = [0.0f64; 5];
    v[ax] = 0.8;
    v[(ax + tri + 1) % 4] = 0.4;
    v[4] = 0.3 + 0.1 * (tri as f64);
    let mut h = Mat4::zero();
    for k in 0..5 {
        let c = C64::new(v[k], 0.0);
        for i in 0..4 {
            for j in 0..4 {
                h.a[i][j] = h.a[i][j].add(gammas[k].a[i][j].mul(c));
            }
        }
    }
    exp_hermitian_4(&h, theta)
}

fn run_causal_qca_schedule(
    name: &str,
    sched: &[usize],
    n_sites: usize,
    origin: usize,
    coins: &[Mat4; 12],
) -> CausalScheduleAudit {
    let mut psi = vec![[C64::ZERO; 4]; n_sites];
    psi[origin][0] = C64::new(0.6, 0.0);
    psi[origin][2] = C64::new(0.0, 0.8);

    for &f in sched {
        let coin = &coins[f];
        let mut after_coin = vec![[C64::ZERO; 4]; n_sites];
        for x in 0..n_sites {
            for i in 0..4 {
                let mut s = C64::ZERO;
                for j in 0..4 {
                    s = s.add(coin.a[i][j].mul(psi[x][j]));
                }
                after_coin[x][i] = s;
            }
        }
        // Strict nearest-neighbor unitary shift: components 0,1 shift +1, components 2,3 shift -1 (periodic wrap far outside cone)
        let mut next_psi = vec![[C64::ZERO; 4]; n_sites];
        for x in 0..n_sites {
            let xp = (x + 1) % n_sites;
            let xm = (x + n_sites - 1) % n_sites;
            next_psi[xp][0] = after_coin[x][0];
            next_psi[xp][1] = after_coin[x][1];
            next_psi[xm][2] = after_coin[x][2];
            next_psi[xm][3] = after_coin[x][3];
        }
        psi = next_psi;
    }

    let t = sched.len();
    let mut norm_sq = 0.0;
    let mut max_out = 0.0f64;
    let mut max_in = 0.0f64;
    let mut boundary = 0.0f64;

    for x in 0..n_sites {
        let site_amp = (psi[x][0].norm_sq()
            + psi[x][1].norm_sq()
            + psi[x][2].norm_sq()
            + psi[x][3].norm_sq())
        .sqrt();
        norm_sq += site_amp * site_amp;
        let dist = x.abs_diff(origin);
        if dist > t {
            max_out = max_out.max(site_amp);
        } else {
            max_in = max_in.max(site_amp);
            if dist == t {
                boundary = boundary.max(site_amp);
            }
        }
    }

    CausalScheduleAudit {
        name: name.to_string(),
        n_steps: t,
        norm_error: (norm_sq - 1.0).abs(),
        max_outside_cone_amp: max_out,
        max_inside_cone_amp: max_in,
        cone_boundary_amp: boundary,
    }
}

fn run_part_d(gammas: &[Mat4; 5]) -> PartDResult {
    let n_sites = 41usize;
    let origin = 20usize;
    let n_steps = 12usize;
    let mut coins = [Mat4::eye(); 12];
    for f in 0..12 {
        coins[f] = build_frame_unitary_coin(f, gammas);
    }

    let mut rng_iid = SplitMix64::new(0xAC0B_D001_0000_0011);
    let sched_iid: Vec<usize> = (0..n_steps).map(|_| rng_iid.next_usize(12)).collect();

    let mut rng_fy = SplitMix64::new(0xAC0B_D002_0000_0022);
    let sched_fy: Vec<usize> = rng_fy.fisher_yates_12().to_vec();

    let sched_ptm = base12_prouhet_thue_morse(n_steps);
    let sched_adv: Vec<usize> = (0..n_steps).map(|k| if k % 2 == 0 { 0 } else { 11 }).collect();

    let audits = vec![
        run_causal_qca_schedule("iid_poisson_random", &sched_iid, n_sites, origin, &coins),
        run_causal_qca_schedule("fisher_yates_balanced", &sched_fy, n_sites, origin, &coins),
        run_causal_qca_schedule("prouhet_thue_morse_12", &sched_ptm, n_sites, origin, &coins),
        run_causal_qca_schedule("adversarial_alternating", &sched_adv, n_sites, origin, &coins),
    ];

    let global_max_norm_error = audits.iter().map(|a| a.norm_error).fold(0.0_f64, f64::max);
    let global_max_outside_cone = audits
        .iter()
        .map(|a| a.max_outside_cone_amp)
        .fold(0.0_f64, f64::max);

    PartDResult {
        geometry_scope: "1d_41site_fixed_1hop_shift_12_frame_varying_coins",
        n_sites,
        origin_site: origin,
        n_steps,
        audits,
        global_max_norm_error,
        global_max_outside_cone,
    }
}

// =================================================================================================
// 6. DETERMINISTIC JSON SERIALIZER
// =================================================================================================

fn fmt_f(v: f64) -> String {
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1e-4 && v.abs() < 1e7 {
        format!("{:.12}", v)
    } else {
        format!("{:.12e}", v)
    }
}

fn serialize_results(
    mode: RunMode,
    wall_ms: f64,
    l_size: usize,
    pa: &PartAResult,
    pb: &PartBResult,
    pc: &PartCResult,
    pd: &PartDResult,
) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));
    s.push_str(&format!("  \"one_loop_lattice_l\": {},\n", l_size));

    // Part A
    s.push_str("  \"part_a_iid_and_poisson\": {\n");
    s.push_str(&format!("    \"n_seeds\": {},\n", pa.n_seeds));
    s.push_str(&format!("    \"fixed_oh_dc_over_g2\": {},\n", fmt_f(pa.fixed_oh_dc_over_g2)));
    s.push_str(&format!("    \"fixed_oh_dc_alpha\": {},\n", fmt_f(pa.fixed_oh_dc_alpha)));
    s.push_str(&format!("    \"fixed_oh_crab_sync_ratio\": {},\n", fmt_f(pa.fixed_oh_crab_sync_ratio)));
    s.push_str(&format!(
        "    \"single_frame_spread_max_err\": {},\n",
        fmt_f(pa.single_frame_spread_max_err)
    ));
    s.push_str(&format!("    \"annealed_12_dc_over_g2\": {},\n", fmt_f(pa.annealed_12_dc_over_g2)));
    s.push_str(&format!("    \"crab_spread_limit_sync\": {},\n", fmt_f(pa.crab_spread_limit_sync)));
    s.push_str(&format!("    \"crab_spread_limit_strict\": {},\n", fmt_f(pa.crab_spread_limit_strict)));
    s.push_str(&format!("    \"iid_clt_slope\": {},\n", fmt_f(pa.iid_clt_slope)));
    s.push_str(&format!("    \"iid_t_crab_sync_mean\": {},\n", fmt_f(pa.iid_t_crab_sync_mean)));
    s.push_str(&format!("    \"iid_t_crab_sync_rms\": {},\n", fmt_f(pa.iid_t_crab_sync_rms)));
    s.push_str(&format!("    \"iid_t_crab_strict_mean\": {},\n", fmt_f(pa.iid_t_crab_strict_mean)));
    s.push_str(&format!("    \"iid_t_crab_strict_rms\": {},\n", fmt_f(pa.iid_t_crab_strict_rms)));
    s.push_str(&format!(
        "    \"analytic_t_crab_sync_frob_rms\": {},\n",
        fmt_f(pa.analytic_t_crab_sync_frob_rms)
    ));
    s.push_str(&format!(
        "    \"analytic_t_crab_strict_frob_rms\": {},\n",
        fmt_f(pa.analytic_t_crab_strict_frob_rms)
    ));
    s.push_str(&format!("    \"poisson_count_clt_slope\": {},\n", fmt_f(pa.poisson_count_clt_slope)));
    s.push_str(&format!("    \"poisson_dwell_clt_slope\": {},\n", fmt_f(pa.poisson_dwell_clt_slope)));
    s.push_str(&format!("    \"poisson_t_crab_sync_count\": {},\n", fmt_f(pa.poisson_t_crab_sync_count)));
    s.push_str(&format!("    \"poisson_t_crab_sync_dwell\": {},\n", fmt_f(pa.poisson_t_crab_sync_dwell)));
    s.push_str(&format!(
        "    \"poisson_t_crab_sync_dwell_rms\": {},\n",
        fmt_f(pa.poisson_t_crab_sync_dwell_rms)
    ));

    s.push_str("    \"iid_rows\": [\n");
    for (idx, r) in pa.iid_rows.iter().enumerate() {
        let comma = if idx + 1 < pa.iid_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"t_horizon\": {}, \"emp_var_frame\": {}, \"theory_var_frame\": {}, \"var_frame_ratio\": {}, \"emp_frob_sq_tensor\": {}, \"theory_frob_sq_tensor\": {}, \"frob_var_ratio\": {}, \"mean_max_dw\": {}, \"mean_dc_over_g2\": {}, \"rms_dc_over_g2\": {}, \"std_dc_over_g2\": {}, \"max_dc_over_g2\": {}}}{}\n",
            r.t_horizon,
            fmt_f(r.emp_var_frame),
            fmt_f(r.theory_var_frame),
            fmt_f(r.var_frame_ratio),
            fmt_f(r.emp_frob_sq_tensor),
            fmt_f(r.theory_frob_sq_tensor),
            fmt_f(r.frob_var_ratio),
            fmt_f(r.mean_max_dw),
            fmt_f(r.mean_dc_over_g2),
            fmt_f(r.rms_dc_over_g2),
            fmt_f(r.std_dc_over_g2),
            fmt_f(r.max_dc_over_g2),
            comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"poisson_rows\": [\n");
    for (idx, r) in pa.poisson_rows.iter().enumerate() {
        let comma = if idx + 1 < pa.poisson_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"t_horizon\": {}, \"mean_events\": {}, \"emp_var_frame_count\": {}, \"emp_var_frame_dwell\": {}, \"dwell_to_count_var_ratio\": {}, \"emp_frob_sq_dwell\": {}, \"mean_dc_count_g2\": {}, \"mean_dc_dwell_g2\": {}, \"rms_dc_dwell_g2\": {}, \"max_dc_dwell_g2\": {}}}{}\n",
            fmt_f(r.t_horizon),
            fmt_f(r.mean_events),
            fmt_f(r.emp_var_frame_count),
            fmt_f(r.emp_var_frame_dwell),
            fmt_f(r.dwell_to_count_var_ratio),
            fmt_f(r.emp_frob_sq_dwell),
            fmt_f(r.mean_dc_count_g2),
            fmt_f(r.mean_dc_dwell_g2),
            fmt_f(r.rms_dc_dwell_g2),
            fmt_f(r.max_dc_dwell_g2),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part B
    s.push_str("  \"part_b_balanced_permutations\": {\n");
    s.push_str(&format!("    \"n_seeds\": {},\n", pb.n_seeds));
    s.push_str(&format!(
        "    \"static_p4_speed_aniso_floor\": {},\n",
        fmt_f(pb.static_p4_speed_aniso_floor)
    ));
    s.push_str(&format!("    \"fy_unsym_a_slope\": {},\n", fmt_f(pb.fy_unsym_a_slope)));
    s.push_str(&format!("    \"fy_pal_a_slope\": {},\n", fmt_f(pb.fy_pal_a_slope)));
    s.push_str(&format!("    \"det_pal_massive_a_slope\": {},\n", fmt_f(pb.det_pal_massive_a_slope)));
    s.push_str(&format!("    \"det_pal_massless_a_slope\": {},\n", fmt_f(pb.det_pal_massless_a_slope)));
    s.push_str(&format!(
        "    \"det_pal_massless_suppression_at_004\": {},\n",
        fmt_f(pb.det_pal_massless_suppression_at_004)
    ));
    s.push_str(&format!("    \"yoshida_a_slope\": {},\n", fmt_f(pb.yoshida_a_slope)));
    s.push_str(&format!("    \"yoshida_s1\": {},\n", fmt_f(pb.yoshida_s1)));
    s.push_str(&format!("    \"yoshida_s2\": {},\n", fmt_f(pb.yoshida_s2)));
    s.push_str(&format!("    \"unsym_bch_epoch_slope\": {},\n", fmt_f(pb.unsym_bch_epoch_slope)));
    s.push_str(&format!("    \"pal_std_epoch_slope\": {},\n", fmt_f(pb.pal_std_epoch_slope)));
    s.push_str(&format!("    \"max_floquet_rec_err\": {},\n", fmt_f(pb.max_floquet_rec_err)));

    s.push_str("    \"a_grid\": [\n");
    for (idx, r) in pb.a_grid.iter().enumerate() {
        let comma = if idx + 1 < pb.a_grid.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"a\": {}, \"fy_unsym_mean_biv\": {}, \"fy_unsym_mean_comm\": {}, \"fy_unsym_std_comm\": {}, \"fy_pal_max_biv\": {}, \"fy_pal_mean_comm\": {}, \"fy_pal_std_comm\": {}, \"det_pal_massive_comm\": {}, \"det_pal_massless_comm\": {}, \"yoshida_comm\": {}, \"yoshida_axial_aniso\": {}, \"yoshida_max_speed_aniso\": {}}}{}\n",
            fmt_f(r.a),
            fmt_f(r.fy_unsym_mean_biv),
            fmt_f(r.fy_unsym_mean_comm),
            fmt_f(r.fy_unsym_std_comm),
            fmt_f(r.fy_pal_max_biv),
            fmt_f(r.fy_pal_mean_comm),
            fmt_f(r.fy_pal_std_comm),
            fmt_f(r.det_pal_massive_comm),
            fmt_f(r.det_pal_massless_comm),
            fmt_f(r.yoshida_comm),
            fmt_f(r.yoshida_axial_aniso),
            fmt_f(r.yoshida_max_speed_aniso),
            comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"epoch_rows\": [\n");
    for (idx, r) in pb.epoch_rows.iter().enumerate() {
        let comma = if idx + 1 < pb.epoch_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"n_epochs\": {}, \"total_ticks_unsym\": {}, \"max_dw_exact\": {}, \"unsym_mean_biv\": {}, \"unsym_mean_comm\": {}, \"unsym_std_comm\": {}, \"pal_max_biv\": {}, \"pal_mean_comm\": {}, \"pal_std_comm\": {}}}{}\n",
            r.n_epochs,
            r.total_ticks_unsym,
            fmt_f(r.max_dw_exact),
            fmt_f(r.unsym_mean_biv),
            fmt_f(r.unsym_mean_comm),
            fmt_f(r.unsym_std_comm),
            fmt_f(r.pal_max_biv),
            fmt_f(r.pal_mean_comm),
            fmt_f(r.pal_std_comm),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part C
    s.push_str("  \"part_c_thue_morse_pte\": {\n");
    s.push_str(&format!(
        "    \"tm3_over_tm2_suppression_at_eps1\": {},\n",
        fmt_f(pc.tm3_over_tm2_suppression_at_eps1)
    ));
    s.push_str(&format!(
        "    \"tm3_over_tm2_suppression_at_eps025\": {},\n",
        fmt_f(pc.tm3_over_tm2_suppression_at_eps025)
    ));
    s.push_str(&format!(
        "    \"sheng_suzuki_tm3_a_slope\": {},\n",
        fmt_f(pc.sheng_suzuki_tm3_a_slope)
    ));
    s.push_str(&format!(
        "    \"sheng_suzuki_tm3_comm_a005\": {},\n",
        fmt_f(pc.sheng_suzuki_tm3_comm_a005)
    ));
    s.push_str(&format!("    \"ptm_a_step\": {},\n", fmt_f(pc.ptm_a_step)));
    s.push_str(&format!("    \"part_b_ref_a_step\": {},\n", fmt_f(pc.part_b_ref_a_step)));
    s.push_str(&format!(
        "    \"ptm_step_shrinkage_vs_part_b\": {},\n",
        fmt_f(pc.ptm_step_shrinkage_vs_part_b)
    ));
    s.push_str(&format!("    \"ptm2_pal_biv_norm\": {},\n", fmt_f(pc.ptm2_pal_biv_norm)));
    s.push_str(&format!("    \"ptm2_pal_comm_norm\": {},\n", fmt_f(pc.ptm2_pal_comm_norm)));
    s.push_str(&format!("    \"ptm2_vs_ptm1_biv_ratio\": {},\n", fmt_f(pc.ptm2_vs_ptm1_biv_ratio)));
    s.push_str(&format!(
        "    \"ptm3_vs_ptm2_biv_regression_ratio\": {},\n",
        fmt_f(pc.ptm3_vs_ptm2_biv_regression_ratio)
    ));
    s.push_str(&format!("    \"ptm3_vs_ptm1_comm_ratio\": {},\n", fmt_f(pc.ptm3_vs_ptm1_comm_ratio)));
    s.push_str(&format!("    \"max_floquet_rec_err\": {},\n", fmt_f(pc.max_floquet_rec_err)));

    s.push_str("    \"binary_tm_rows\": [\n");
    for (idx, r) in pc.binary_tm_rows.iter().enumerate() {
        let comma = if idx + 1 < pc.binary_tm_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"order_m\": {}, \"length\": {}, \"moments_r0_r3\": [{}, {}, {}, {}], \"biv_norm_a005\": {}, \"comm_norm_a005\": {}, \"comm_norm_eps1\": {}, \"comm_norm_eps05\": {}, \"comm_norm_eps025\": {}, \"eps_scaling_slope\": {}, \"a_scaling_slope\": {}}}{}\n",
            r.order_m,
            r.length,
            r.moments_r0_r3[0],
            r.moments_r0_r3[1],
            r.moments_r0_r3[2],
            r.moments_r0_r3[3],
            fmt_f(r.biv_norm_a005),
            fmt_f(r.comm_norm_a005),
            fmt_f(r.comm_norm_eps1),
            fmt_f(r.comm_norm_eps05),
            fmt_f(r.comm_norm_eps025),
            fmt_f(r.eps_scaling_slope),
            fmt_f(r.a_scaling_slope),
            comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"base12_ptm_rows\": [\n");
    for (idx, r) in pc.base12_ptm_rows.iter().enumerate() {
        let comma = if idx + 1 < pc.base12_ptm_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"order_m\": {}, \"length\": {}, \"max_dw\": {}, \"moment_spreads_r0_r2\": [{}, {}, {}], \"a_step\": {}, \"floquet_cutoff_omega\": {}, \"biv_norm\": {}, \"comm_norm\": {}, \"max_speed_aniso\": {}}}{}\n",
            r.order_m,
            r.length,
            fmt_f(r.max_dw),
            r.moment_spreads_r0_r2[0],
            r.moment_spreads_r0_r2[1],
            r.moment_spreads_r0_r2[2],
            fmt_f(r.a_step),
            fmt_f(r.floquet_cutoff_omega),
            fmt_f(r.biv_norm),
            fmt_f(r.comm_norm),
            fmt_f(r.max_speed_aniso),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part D
    s.push_str("  \"part_d_causal_lightcone\": {\n");
    s.push_str(&format!("    \"geometry_scope\": \"{}\",\n", pd.geometry_scope));
    s.push_str(&format!("    \"n_sites\": {},\n", pd.n_sites));
    s.push_str(&format!("    \"origin_site\": {},\n", pd.origin_site));
    s.push_str(&format!("    \"n_steps\": {},\n", pd.n_steps));
    s.push_str(&format!("    \"global_max_norm_error\": {},\n", fmt_f(pd.global_max_norm_error)));
    s.push_str(&format!("    \"global_max_outside_cone\": {},\n", fmt_f(pd.global_max_outside_cone)));
    s.push_str("    \"audits\": [\n");
    for (idx, a) in pd.audits.iter().enumerate() {
        let comma = if idx + 1 < pd.audits.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"name\": \"{}\", \"n_steps\": {}, \"norm_error\": {}, \"max_outside_cone_amp\": {}, \"max_inside_cone_amp\": {}, \"cone_boundary_amp\": {}}}{}\n",
            a.name,
            a.n_steps,
            fmt_f(a.norm_error),
            fmt_f(a.max_outside_cone_amp),
            fmt_f(a.max_inside_cone_amp),
            fmt_f(a.cone_boundary_amp),
            comma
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
        z_mat: [[0.0; 4]; 4],
        c_mat: [[0.0; 4]; 4],
    }; 12];
    for tri in 0..3 {
        for ax in 0..4 {
            tensors[tri * 4 + ax] = eval_one_loop_frame(tri, ax, l_size, m0, m_ph);
        }
    }

    let gammas = build_dirac_gammas();
    let part_a = run_part_a(cfg.mode, &tensors, g2_alpha);
    let part_b = run_part_b(cfg.mode, &tensors, &gammas, g2_alpha, m0);
    let part_c = run_part_c(&tensors, &gammas, g2_alpha, m0);
    let part_d = run_part_d(&gammas);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_results(cfg.mode, wall_ms, l_size, &part_a, &part_b, &part_c, &part_d);

    let out_path = Path::new(&cfg.out_path);
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    fs::write(out_path, json).expect("failed to write results JSON");

    println!(
        "[async-covariant-qca-rust] mode={} L={} wall={:.2}ms -> {}",
        cfg.mode.as_str(),
        l_size,
        wall_ms,
        cfg.out_path
    );
    println!(
        "  Part A: fixed O_h |dc/g^2|={:.4e} (12-frame max err={:.2e}), annealed={:.2e}, iid slope={:.3}, T_Crab_sync(iid mean/rms)={:.2e}/{:.2e} (Frob bound {:.2e}), Poisson dwell={:.2e}",
        part_a.fixed_oh_dc_over_g2,
        part_a.single_frame_spread_max_err,
        part_a.annealed_12_dc_over_g2,
        part_a.iid_clt_slope,
        part_a.iid_t_crab_sync_mean,
        part_a.iid_t_crab_sync_rms,
        part_a.analytic_t_crab_sync_frob_rms,
        part_a.poisson_t_crab_sync_dwell
    );
    println!(
        "  Part B: static O(p^4) floor={:.3e}, FY unsym O(a)={:.3}, FY pal O(a^2)={:.3}, Yoshida O(a^4)={:.3}, unsym epoch slope={:.3}, pal std epoch slope={:.3}",
        part_b.static_p4_speed_aniso_floor,
        part_b.fy_unsym_a_slope,
        part_b.fy_pal_a_slope,
        part_b.yoshida_a_slope,
        part_b.unsym_bch_epoch_slope,
        part_b.pal_std_epoch_slope
    );
    println!(
        "  Part C: TM1..4 a-slopes=[{:.2},{:.2},{:.2},{:.2}], Sheng-Suzuki large-Delta TM3 a-slope={:.3} (comm={:.2e}), PTM2/PTM1 biv={:.1}x, PTM3/PTM2 biv regression={:.2}x, PTM3/PTM1 comm={:.1}x",
        part_c.binary_tm_rows[0].a_scaling_slope,
        part_c.binary_tm_rows[1].a_scaling_slope,
        part_c.binary_tm_rows[2].a_scaling_slope,
        part_c.binary_tm_rows[3].a_scaling_slope,
        part_c.sheng_suzuki_tm3_a_slope,
        part_c.sheng_suzuki_tm3_comm_a005,
        part_c.ptm2_vs_ptm1_biv_ratio,
        part_c.ptm3_vs_ptm2_biv_regression_ratio,
        part_c.ptm3_vs_ptm1_comm_ratio
    );
    println!(
        "  Part D ({}): max unitarity err={:.2e}, max outside-cone amp={:.2e}",
        part_d.geometry_scope, part_d.global_max_norm_error, part_d.global_max_outside_cone
    );
}

// =================================================================================================
// 7. UNIT TESTS (>= 8 PASSING TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_eval_weighted_dim4_all_12_frames_no_blind_spot() {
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
        let ref_dc = tensors[0].delta_c_over_g2.abs();
        assert!(ref_dc > 1e-3, "single-frame splitting must be macroscopic: {ref_dc}");
        for f in 0..12 {
            let mut w = [0.0; 12];
            w[f] = 1.0;
            let (spread, frob, t_frob) = eval_weighted_dim4(&tensors, &w);
            assert!(
                (spread - ref_dc).abs() < 1e-10,
                "Frame f={f} blind spot detected: spread={spread} vs ref={ref_dc}"
            );
            assert!(
                (frob - (0.75_f64).sqrt() * ref_dc).abs() < 1e-10,
                "Frame f={f} Frobenius mismatch: {frob}"
            );
            assert!((t_frob * t_frob - 0.75).abs() < 1e-14, "Frame f={f} T frob sq != 3/4");
        }
        let (unif_spread, _, unif_t_frob) = eval_weighted_dim4(&tensors, &[1.0 / 12.0; 12]);
        assert!(unif_spread < 1e-10, "Uniform 12-frame average failed to cancel: {unif_spread}");
        assert!(unif_t_frob < 1e-14, "Uniform T(1/12) != (1/4) I_4: {unif_t_frob}");
    }

    #[test]
    fn test_12_frame_orthogonal_frob_identity_and_popoviciu() {
        let mut rng = SplitMix64::new(0x1234_ABCD_5678_EF01);
        for _ in 0..32 {
            let mut w = [0.0; 12];
            let mut s = 0.0;
            for f in 0..12 {
                w[f] = rng.next_f64();
                s += w[f];
            }
            for f in 0..12 {
                w[f] /= s;
            }
            let frob_sq = eval_tensor_t_frob_sq(&w);
            let mut rhs = 0.0;
            for tri in 0..3 {
                let p_tri: f64 = (0..4).map(|a| w[4 * tri + a]).sum();
                for a in 0..4 {
                    let d = w[4 * tri + a] - 0.25 * p_tri;
                    rhs += d * d;
                }
            }
            assert!(
                (frob_sq - rhs).abs() < 1e-14,
                "Exact 3-triality orthogonal Frobenius identity failed: {frob_sq} vs {rhs}"
            );
        }
    }

    #[test]
    fn test_jacobi_and_floquet_roundtrip() {
        let gammas = build_dirac_gammas();
        let h = gammas[0]
            .scale(C64::new(0.3, 0.0))
            .add(&gammas[1].scale(C64::new(-0.2, 0.0)))
            .add(&gammas[4].scale(C64::new(0.45, 0.0)));
        let u = exp_hermitian_4(&h, 0.5);
        let (_, h_eff, rec_err) = extract_floquet_4(&u, 0.5);
        assert!(rec_err < 1e-14, "Floquet rec_err too large: {rec_err}");
        assert!(h_eff.sub(&h).frob_norm() < 1e-13, "H_eff mismatch");
    }

    #[test]
    fn test_iid_multinomial_and_poisson_variance() {
        let mut rng = SplitMix64::new(0x1234_5678_9abc_def0);
        let t_h = 1200usize;
        let n_trials = 200usize;
        let mut sq_sum = 0.0;
        for _ in 0..n_trials {
            let mut counts = [0usize; 12];
            for _ in 0..t_h {
                counts[rng.next_usize(12)] += 1;
            }
            for &c in &counts {
                let dw = (c as f64) / (t_h as f64) - 1.0 / 12.0;
                sq_sum += dw * dw;
            }
        }
        let emp_var = sq_sum / ((n_trials * 12) as f64);
        let theory = (11.0 / 144.0) / (t_h as f64);
        let ratio = emp_var / theory;
        assert!(ratio > 0.85 && ratio < 1.15, "Var ratio {ratio} far from 1.0");
    }

    #[test]
    fn test_fisher_yates_exact_epoch_balance() {
        let mut rng = SplitMix64::new(0xDEAD_BEEF_CAFE_BABE);
        let seq = build_fy_unsym_schedule(&mut rng, 16);
        assert_eq!(seq.len(), 192);
        assert_eq!(max_weight_imbalance(&seq), 0.0);
        let pal = build_fy_pal_schedule(&mut rng, 8);
        assert_eq!(pal.len(), 192);
        assert_eq!(max_weight_imbalance(&pal), 0.0);
    }

    #[test]
    fn test_prouhet_tarry_escott_moments_binary_and_base12() {
        assert_eq!(binary_pte_moments(1), [0, -1, -1, -1]);
        assert_eq!(binary_pte_moments(2), [0, 0, 4, 18]);
        assert_eq!(binary_pte_moments(3), [0, 0, 0, -48]);
        assert_eq!(binary_pte_moments(4), [0, 0, 0, 0]);

        assert_eq!(base12_pte_moment_spread(12)[0], 0);
        assert_eq!(base12_pte_moment_spread(144)[0], 0);
        assert_eq!(base12_pte_moment_spread(144)[1], 0);
        assert_eq!(base12_pte_moment_spread(1728), [0, 0, 0]);
    }

    #[test]
    fn test_palindromic_and_yoshida_commutator_scaling() {
        let gammas = build_dirac_gammas();
        let h_a = gammas[0]
            .scale(C64::new(0.4, 0.0))
            .add(&gammas[4].scale(C64::new(0.5, 0.0)));
        let h_b = gammas[1]
            .scale(C64::new(0.3, 0.0))
            .add(&gammas[4].scale(C64::new(0.2, 0.0)));
        let h_bar = h_a.add(&h_b).scale(C64::new(0.5, 0.0));
        let eval_pal = |a: f64| -> (f64, f64) {
            let ua = exp_hermitian_4(&h_a, 0.5 * a);
            let ub = exp_hermitian_4(&h_b, a);
            let u = ua.mul(&ub).mul(&ua);
            let (_, heff, _) = extract_floquet_4(&u, 2.0 * a);
            (eval_bivector_odd_norm(&heff, &gammas), heff.sub(&h_bar).frob_norm())
        };
        let (b1, c1) = eval_pal(0.10);
        let (b2, c2) = eval_pal(0.05);
        assert!(b1 < 1e-14 && b2 < 1e-14, "palindromic odd norm did not vanish");
        let slope = (c1 / c2).ln() / 2.0_f64.ln();
        assert!(slope > 1.98 && slope < 2.02, "expected O(a^2), got {slope}");
    }

    #[test]
    fn test_asynchronous_causal_diamond_strict_lightcone() {
        let gammas = build_dirac_gammas();
        let pd = run_part_d(&gammas);
        assert!(pd.global_max_norm_error < 1e-13, "unitarity error {}", pd.global_max_norm_error);
        assert_eq!(pd.global_max_outside_cone, 0.0, "superluminal leakage detected");
        for a in &pd.audits {
            assert!(a.cone_boundary_amp > 1e-6, "signal did not reach light cone for {}", a.name);
        }
    }
}
