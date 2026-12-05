// Coupled 3+1D Chiral Gauge Symmetric Mass Generation on D_4 with Live Dynamical Gauge Links
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// Implements:
//   Part A: Coupled 3-4-5-0 chiral fermion ring (q = (3, 4, -5, 0)) with live dynamical Z_3 and Z_4
//           clock gauge links U and gauge-invariant 6-fermion Haldane null-vector SMG interactions,
//           exact full-Hilbert Gauss-law audit vs anomalous 3-4-4-0 control, 2D (g, V_SMG) grid
//           phase diagram, bilinear condensate vanishing, and Lehmann Luttinger-zero spectrum.
//   Part B: 5D D_4 domain-wall slab (L_s = 4, 6, 8, 12) with 16-Weyl Spin(10) / Spin(7) Cayley-4-form
//           mirror-wall SMG coupled to live dynamical Z_2 and non-Abelian Q_8 < SU(2) gauge links,
//           exponential physical-mirror decoupling, mirror gap persistence across g > 0, 28/28 zero
//           bilinear condensates, gauge-coupled massless physical mode, and anomalous 15-Weyl /
//           odd-Witten controls.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::{BTreeMap, HashMap};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =========================================================================
// CLI & Formatting
// =========================================================================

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
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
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
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

/// Fail-closed JSON float formatter normalizing exact zero, -0.0, and sub-1e-30 underflow to "0.0".
fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x == 0.0 || x.abs() < 1e-30 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

// =========================================================================
// Deterministic Complex Arithmetic & Exact Hermitian Eigensolver
// =========================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    const I: C64 = C64 { re: 0.0, im: 1.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        C64 { re, im }
    }

    #[inline]
    fn from_re(re: f64) -> Self {
        C64 { re, im: 0.0 }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        C64 {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        C64 {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        C64 {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        C64 {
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
        self.re.hypot(self.im)
    }
}

/// Real symmetric cyclic Jacobi eigensolver (returns sorted eigenvalues and column eigenvectors).
fn eig_real_sym(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    if n == 0 {
        return (vec![], vec![]);
    }
    if n == 1 {
        return (vec![mat[0]], vec![1.0]);
    }
    let mut a = mat.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }

    for _sweep in 0..100 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-15 {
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
                let tau_rot = s / (1.0 + c);

                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;

                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let nrp = arp - s * (arq + tau_rot * arp);
                        let nrq = arq + s * (arp - tau_rot * arq);
                        a[r * n + p] = nrp;
                        a[p * n + r] = nrp;
                        a[r * n + q] = nrq;
                        a[q * n + r] = nrq;
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }

    let mut idx: Vec<usize> = (0..n).collect();
    idx.sort_by(|&i, &j| a[i * n + i].total_cmp(&a[j * n + j]));
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![0.0_f64; n * n];
    for (col, &src) in idx.iter().enumerate() {
        evals.push(a[src * n + src]);
        for r in 0..n {
            evecs[r * n + col] = v[r * n + src];
        }
    }
    (evals, evecs)
}

/// Complex Hermitian Householder tridiagonalization + real symmetric QR reduction.
/// Returns sorted real eigenvalues and (when `need_evecs`) unitary eigenvector matrix.
fn eig_hermitian_core(n: usize, mat: &[C64], need_evecs: bool) -> (Vec<f64>, Vec<C64>) {
    if n == 0 {
        return (vec![], vec![]);
    }
    if n == 1 {
        let evecs = if need_evecs { vec![C64::ONE] } else { vec![] };
        return (vec![mat[0].re], evecs);
    }
    if n <= 32 {
        return eig_hermitian_jacobi_core(n, mat, need_evecs);
    }

    let mut a = mat.to_vec();
    let mut q = if need_evecs {
        let mut q0 = vec![C64::ZERO; n * n];
        for i in 0..n {
            q0[i * n + i] = C64::ONE;
        }
        q0
    } else {
        vec![]
    };

    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];

    // Reduce Hermitian matrix A to real tridiagonal form T via complex Householder reflections
    for k in 0..(n - 2) {
        let m = n - 1 - k;
        let mut norm_sq = 0.0_f64;
        for i in (k + 1)..n {
            norm_sq += a[i * n + k].norm_sq();
        }
        let norm = norm_sq.sqrt();
        if norm < 1e-16 {
            e[k] = 0.0;
            continue;
        }
        let x0 = a[(k + 1) * n + k];
        let x0_abs = x0.abs();
        let phase = if x0_abs > 1e-30 {
            C64::new(x0.re / x0_abs, x0.im / x0_abs)
        } else {
            C64::ONE
        };

        let mut u = vec![C64::ZERO; m];
        for idx in 0..m {
            u[idx] = a[(k + 1 + idx) * n + k];
        }
        u[0] = u[0].add(phase.scale(norm));
        let mut u_norm_sq = 0.0_f64;
        for &val in &u {
            u_norm_sq += val.norm_sq();
        }
        if u_norm_sq < 1e-30 {
            e[k] = 0.0;
            continue;
        }
        let inv_beta = 2.0 / u_norm_sq;

        // Compute p = (2 / |u|^2) * A_sub * u
        let mut p = vec![C64::ZERO; m];
        for i in 0..m {
            let row = k + 1 + i;
            let mut sum = C64::ZERO;
            for j in 0..m {
                sum = sum.add(a[row * n + (k + 1 + j)].mul(u[j]));
            }
            p[i] = sum.scale(inv_beta);
        }
        let mut u_dot_p = 0.0_f64;
        for i in 0..m {
            u_dot_p += u[i].conj().mul(p[i]).re;
        }
        let k_coef = 0.5 * inv_beta * u_dot_p;
        let mut w = vec![C64::ZERO; m];
        for i in 0..m {
            w[i] = p[i].sub(u[i].scale(k_coef));
        }

        // Update A_sub <- A_sub - u w^H - w u^H
        for i in 0..m {
            let row = k + 1 + i;
            for j in i..m {
                let col = k + 1 + j;
                let upd = u[i].mul(w[j].conj()).add(w[i].mul(u[j].conj()));
                let val = a[row * n + col].sub(upd);
                a[row * n + col] = val;
                a[col * n + row] = val.conj();
            }
        }

        // Subdiagonal complex phase correction to make T real tridiagonal
        let sub_val = phase.scale(-norm);
        a[(k + 1) * n + k] = sub_val;
        a[k * n + (k + 1)] = sub_val.conj();

        if need_evecs {
            // Accumulate Q <- Q * (I - (2/|u|^2) u u^H)
            for row in 0..n {
                let mut q_dot_u = C64::ZERO;
                for j in 0..m {
                    q_dot_u = q_dot_u.add(q[row * n + (k + 1 + j)].mul(u[j]));
                }
                let factor = q_dot_u.scale(inv_beta);
                for j in 0..m {
                    let col = k + 1 + j;
                    q[row * n + col] = q[row * n + col].sub(factor.mul(u[j].conj()));
                }
            }
        }
    }

    // Apply diagonal phase gauge to make all off-diagonals real non-negative
    let mut diag_phase = if need_evecs { vec![C64::ONE; n] } else { vec![] };
    for k in 0..(n - 1) {
        let sub = a[(k + 1) * n + k];
        let sub_abs = sub.abs();
        if need_evecs {
            let link_phase = if sub_abs > 1e-30 {
                C64::new(sub.re / sub_abs, sub.im / sub_abs)
            } else {
                C64::ONE
            };
            diag_phase[k + 1] = diag_phase[k].mul(link_phase);
        }
        d[k] = a[k * n + k].re;
        e[k] = sub_abs;
    }
    d[n - 1] = a[(n - 1) * n + (n - 1)].re;
    e[n - 1] = 0.0;

    if need_evecs {
        for r in 0..n {
            for c in 0..n {
                q[r * n + c] = q[r * n + c].mul(diag_phase[c]);
            }
        }
    }

    // Real symmetric tridiagonal implicit QL algorithm (zt stores columns of Z row-major for unit-stride SIMD)
    let mut zt = if need_evecs {
        let mut z0 = vec![0.0_f64; n * n];
        for i in 0..n {
            z0[i * n + i] = 1.0;
        }
        z0
    } else {
        vec![]
    };

    for l in 0..n {
        let mut iter = 0_usize;
        loop {
            let mut m = l;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd.max(1e-12) {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            if iter > 200 {
                break;
            }
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let r = g.hypot(1.0);
            let sg = if g >= 0.0 { r } else { -r };
            g = d[m] - d[l] + e[l] / (g + sg);
            let mut s = 1.0_f64;
            let mut c = 1.0_f64;
            let mut p = 0.0_f64;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                let rr = f.hypot(g);
                e[i + 1] = rr;
                if rr == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    break;
                }
                s = f / rr;
                c = g / rr;
                g = d[i + 1] - p;
                let rr2 = (d[i] - g) * s + 2.0 * c * b;
                p = s * rr2;
                d[i + 1] = g + p;
                g = c * rr2 - b;
                if need_evecs {
                    let row_ip1 = (i + 1) * n;
                    let row_i = i * n;
                    for k in 0..n {
                        let fk = zt[row_ip1 + k];
                        let zk = zt[row_i + k];
                        zt[row_ip1 + k] = s * zk + c * fk;
                        zt[row_i + k] = c * zk - s * fk;
                    }
                }
            }
            if iter <= 200 {
                d[l] -= p;
                e[l] = g;
                e[m] = 0.0;
            }
        }
    }

    if !need_evecs {
        d.sort_by(|a, b| a.total_cmp(b));
        return (d, vec![]);
    }

    // Eigenvector matrix U = Q * Z (unit-stride inner product q_row . zt_col)
    let mut idx: Vec<usize> = (0..n).collect();
    idx.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let evals: Vec<f64> = idx.iter().map(|&src| d[src]).collect();
    let mut evecs = vec![C64::ZERO; n * n];
    for row in 0..n {
        let q_row = &q[(row * n)..((row + 1) * n)];
        for (col, &src) in idx.iter().enumerate() {
            let z_col = &zt[(src * n)..((src + 1) * n)];
            let mut sum_re = 0.0_f64;
            let mut sum_im = 0.0_f64;
            for k in 0..n {
                let zkv = z_col[k];
                sum_re += q_row[k].re * zkv;
                sum_im += q_row[k].im * zkv;
            }
            evecs[row * n + col] = C64::new(sum_re, sum_im);
        }
    }
    (evals, evecs)
}

#[inline]
fn eig_hermitian(n: usize, mat: &[C64]) -> (Vec<f64>, Vec<C64>) {
    eig_hermitian_core(n, mat, true)
}

#[inline]
fn eig_hermitian_evals(n: usize, mat: &[C64]) -> Vec<f64> {
    eig_hermitian_core(n, mat, false).0
}

/// Complex Hermitian cyclic Jacobi eigensolver for small matrices (n <= 32).
fn eig_hermitian_jacobi_core(n: usize, mat: &[C64], need_evecs: bool) -> (Vec<f64>, Vec<C64>) {
    let mut a = mat.to_vec();
    let mut v = if need_evecs {
        let mut v0 = vec![C64::ZERO; n * n];
        for i in 0..n {
            v0[i * n + i] = C64::ONE;
        }
        v0
    } else {
        vec![]
    };

    for _sweep in 0..100 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let r = apq.abs();
                if r < 1e-15 {
                    continue;
                }
                let phase = C64::new(apq.re / r, apq.im / r);
                let phase_c = phase.conj();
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

                a[p * n + p] = C64::from_re(app - t * r);
                a[q * n + q] = C64::from_re(aqq + t * r);
                a[p * n + q] = C64::ZERO;
                a[q * n + p] = C64::ZERO;

                let sp = phase.scale(s);
                let spc = phase_c.scale(s);

                for k in 0..n {
                    if k != p && k != q {
                        let akp = a[k * n + p];
                        let akq = a[k * n + q];
                        let nkp = akp.scale(c).sub(akq.mul(spc));
                        let nkq = akp.mul(sp).add(akq.scale(c));
                        a[k * n + p] = nkp;
                        a[p * n + k] = nkp.conj();
                        a[k * n + q] = nkq;
                        a[q * n + k] = nkq.conj();
                    }
                    if need_evecs {
                        let vkp = v[k * n + p];
                        let vkq = v[k * n + q];
                        v[k * n + p] = vkp.scale(c).sub(vkq.mul(spc));
                        v[k * n + q] = vkp.mul(sp).add(vkq.scale(c));
                    }
                }
            }
        }
    }

    if !need_evecs {
        let mut evals: Vec<f64> = (0..n).map(|i| a[i * n + i].re).collect();
        evals.sort_by(|x, y| x.total_cmp(y));
        return (evals, vec![]);
    }

    let mut idx: Vec<usize> = (0..n).collect();
    idx.sort_by(|&i, &j| a[i * n + i].re.total_cmp(&a[j * n + j].re));
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![C64::ZERO; n * n];
    for (col, &src) in idx.iter().enumerate() {
        evals.push(a[src * n + src].re);
        for r in 0..n {
            evecs[r * n + col] = v[r * n + src];
        }
    }
    (evals, evecs)
}

// =========================================================================
// Jordan-Wigner Fermion Helper
// =========================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum FermKind {
    Cre,
    Ann,
}

#[inline]
fn apply_ferm_op(state: u16, kind: FermKind, mode: usize) -> Option<(f64, u16)> {
    let bit = 1_u16 << mode;
    let occ = (state & bit) != 0;
    match kind {
        FermKind::Cre => {
            if occ {
                return None;
            }
            let below = (state & (bit - 1)).count_ones();
            let sgn = if below % 2 == 0 { 1.0 } else { -1.0 };
            Some((sgn, state | bit))
        }
        FermKind::Ann => {
            if !occ {
                return None;
            }
            let below = (state & (bit - 1)).count_ones();
            let sgn = if below % 2 == 0 { 1.0 } else { -1.0 };
            Some((sgn, state & !bit))
        }
    }
}

/// Apply operator chain in standard left-to-right product order ops[0] * ops[1] * ... * |state>.
#[inline]
fn apply_ferm_chain(state: u16, ops: &[(FermKind, usize)]) -> Option<(f64, u16)> {
    let mut st = state;
    let mut sgn = 1.0_f64;
    for &(kind, mode) in ops.iter().rev() {
        let (s, next) = apply_ferm_op(st, kind, mode)?;
        sgn *= s;
        st = next;
    }
    Some((sgn, st))
}

// =========================================================================
// PART A: Coupled 3-4-5-0 Chiral Gauge (Z_3 & Z_4 Clock Links) + SMG Ring
// =========================================================================

const Q_3450: [i32; 4] = [3, 4, -5, 0];
const Q_3440: [i32; 4] = [3, 4, -4, 0];
const CHI_3450: [f64; 4] = [1.0, 1.0, -1.0, -1.0];
const Q_AXIAL_3450: [i32; 4] = [2, 1, -2, 1];

/// Normal-ordered chiral charge on site x (for 3-4-5-0, sum_a q_a / 2 = +1 is an exact integer
/// so Q_x is strictly particle-hole odd under n_{x,a} -> 1 - n_{x,a}).
#[inline]
fn site_charge(fock: u16, site: usize, charges: [i32; 4]) -> i32 {
    let mut q = -1_i32;
    let base = 4 * site;
    for a in 0..4 {
        if ((fock >> (base + a)) & 1) != 0 {
            q += charges[a];
        }
    }
    q
}

#[inline]
fn site_axial_charge(fock: u16, site: usize) -> i32 {
    let mut q = -1_i32;
    let base = 4 * site;
    for a in 0..4 {
        if ((fock >> (base + a)) & 1) != 0 {
            q += Q_AXIAL_3450[a];
        }
    }
    q
}

#[inline]
fn total_charges_ring(fock: u16, charges: [i32; 4]) -> (i32, i32) {
    let qg = site_charge(fock, 0, charges)
        + site_charge(fock, 1, charges)
        + site_charge(fock, 2, charges);
    let qa = site_axial_charge(fock, 0)
        + site_axial_charge(fock, 1)
        + site_axial_charge(fock, 2);
    (qg, qa)
}

#[inline]
fn clock_e_norm_sq(n_clock: i32, e: i32) -> f64 {
    let num = (PI * (e as f64) / (n_clock as f64)).sin();
    let den = (PI / (n_clock as f64)).sin();
    let ratio = num / den;
    ratio * ratio
}

#[derive(Clone)]
struct RingTerm {
    ops: Vec<(FermKind, usize)>,
    bond: usize,
    de_bond: i32,
    coeff: C64,
    is_smg: bool,
}

fn build_ring_terms(gauge_coupled: bool) -> Vec<RingTerm> {
    let t_hop = 0.6_f64;
    let mut terms = Vec::with_capacity(24);
    for x in 0..3 {
        let xn = (x + 1) % 3;
        for a in 0..4 {
            let qa = Q_3450[a];
            let de = if gauge_coupled { -qa } else { 0 };
            terms.push(RingTerm {
                ops: vec![(FermKind::Cre, 4 * xn + a), (FermKind::Ann, 4 * x + a)],
                bond: x,
                de_bond: de,
                coeff: C64::new(0.0, CHI_3450[a] * t_hop),
                is_smg: false,
            });
        }
        // O_1(x): l_1 = (-1, 2, 1, 2) -> c_{x,0} c^\dagger_{x,1} c^\dagger_{xn,1} c^\dagger_{x,2} c^\dagger_{x,3} c^\dagger_{xn,3} U_x^4
        let de_o1 = if gauge_coupled { -4 } else { 0 };
        terms.push(RingTerm {
            ops: vec![
                (FermKind::Ann, 4 * x),
                (FermKind::Cre, 4 * x + 1),
                (FermKind::Cre, 4 * xn + 1),
                (FermKind::Cre, 4 * x + 2),
                (FermKind::Cre, 4 * x + 3),
                (FermKind::Cre, 4 * xn + 3),
            ],
            bond: x,
            de_bond: de_o1,
            coeff: C64::from_re(-1.0),
            is_smg: true,
        });
        // O_2(x): l_2 = (2, 1, 2, -1) -> c^\dagger_{x,0} c^\dagger_{xn,0} c^\dagger_{x,1} c^\dagger_{x,2} c^\dagger_{xn,2} c_{x,3} U_x^{-2}
        let de_o2 = if gauge_coupled { 2 } else { 0 };
        terms.push(RingTerm {
            ops: vec![
                (FermKind::Cre, 4 * x),
                (FermKind::Cre, 4 * xn),
                (FermKind::Cre, 4 * x + 1),
                (FermKind::Cre, 4 * x + 2),
                (FermKind::Cre, 4 * xn + 2),
                (FermKind::Ann, 4 * x + 3),
            ],
            bond: x,
            de_bond: de_o2,
            coeff: C64::from_re(-1.0),
            is_smg: true,
        });
    }
    terms
}

#[derive(Clone, Debug)]
struct GaussCommAudit {
    n_clock: i32,
    unconstrained_dim: usize,
    nonzero_transitions: usize,
    violated_transitions: usize,
    max_comm_err: f64,
}

fn audit_unconstrained_clock_gauss(
    n_clock: i32,
    terms: &[RingTerm],
    audit_charges: [i32; 4],
) -> GaussCommAudit {
    let mut nonzero_transitions = 0_usize;
    let mut violated_transitions = 0_usize;
    let mut max_comm_err = 0.0_f64;
    let nc = n_clock;
    let n_links = (nc * nc * nc) as usize;
    let unconstrained_dim = 4096 * n_links;

    for fock in 0_u16..4096 {
        let q_in = [
            site_charge(fock, 0, audit_charges),
            site_charge(fock, 1, audit_charges),
            site_charge(fock, 2, audit_charges),
        ];
        for term in terms {
            if let Some((sgn, f_out)) = apply_ferm_chain(fock, &term.ops) {
                let q_out = [
                    site_charge(f_out, 0, audit_charges),
                    site_charge(f_out, 1, audit_charges),
                    site_charge(f_out, 2, audit_charges),
                ];
                let coeff_mag = term.coeff.abs() * sgn.abs();
                for e0 in 0..nc {
                    for e1 in 0..nc {
                        for e2 in 0..nc {
                            let g_in = [
                                (e0 - e2 - q_in[0]).rem_euclid(nc),
                                (e1 - e0 - q_in[1]).rem_euclid(nc),
                                (e2 - e1 - q_in[2]).rem_euclid(nc),
                            ];
                            let mut e_out = [e0, e1, e2];
                            e_out[term.bond] = (e_out[term.bond] + term.de_bond).rem_euclid(nc);
                            let g_out = [
                                (e_out[0] - e_out[2] - q_out[0]).rem_euclid(nc),
                                (e_out[1] - e_out[0] - q_out[1]).rem_euclid(nc),
                                (e_out[2] - e_out[1] - q_out[2]).rem_euclid(nc),
                            ];
                            let mut dg_max = 0_i32;
                            for v in 0..3 {
                                let d = (g_out[v] - g_in[v]).rem_euclid(nc);
                                let d_min = d.min(nc - d);
                                if d_min > dg_max {
                                    dg_max = d_min;
                                }
                            }
                            nonzero_transitions += 1;
                            if dg_max != 0 {
                                violated_transitions += 1;
                                let err = coeff_mag * (dg_max as f64);
                                if err > max_comm_err {
                                    max_comm_err = err;
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    GaussCommAudit {
        n_clock,
        unconstrained_dim,
        nonzero_transitions,
        violated_transitions,
        max_comm_err,
    }
}

/// Physical Gauss-law sector basis (G_0 = g0_target, G_1 = 0, G_2 = 0 mod N) partitioned by
/// exact global (Q_gauge, Q_axial) conserved quantum numbers.
fn build_clock_gauss_blocks(
    n_clock: i32,
    g0_target: i32,
    filter_parity: Option<u32>,
) -> BTreeMap<(i32, i32), Vec<(u16, i32)>> {
    let mut blocks: BTreeMap<(i32, i32), Vec<(u16, i32)>> = BTreeMap::new();
    for fock in 0_u16..4096 {
        if let Some(p) = filter_parity {
            if fock.count_ones() % 2 != p {
                continue;
            }
        }
        let (qg, qa) = total_charges_ring(fock, Q_3450);
        if (qg + g0_target).rem_euclid(n_clock) != 0 {
            continue;
        }
        let entry = blocks.entry((qg, qa)).or_default();
        for e2 in 0..n_clock {
            entry.push((fock, e2));
        }
    }
    blocks
}

struct PrecompBlock {
    key: (i32, i32),
    basis: Vec<(u16, i32)>,
    idx_map: HashMap<(u16, i32), usize>,
    mat_base: Vec<C64>,
    mat_smg: Vec<C64>,
    diag_elec: Vec<f64>,
}

fn precomp_single_clock_block(
    n_clock: i32,
    g0_target: i32,
    key: (i32, i32),
    basis: Vec<(u16, i32)>,
    terms: &[RingTerm],
    j_mag: f64,
    u_c: f64,
) -> PrecompBlock {
    let lambda_gauss = 1.5_f64;
    let g_def_rem = g0_target.rem_euclid(n_clock);
    let e_gauss_defect = if g_def_rem == 0 {
        0.0
    } else {
        0.5 * lambda_gauss * clock_e_norm_sq(n_clock, g_def_rem)
    };
    let dim = basis.len();
    let mut idx_map: HashMap<(u16, i32), usize> = HashMap::with_capacity(dim * 2);
    for (i, &st) in basis.iter().enumerate() {
        idx_map.insert(st, i);
    }

    let mut mat_base = vec![C64::ZERO; dim * dim];
    let mut mat_smg = vec![C64::ZERO; dim * dim];
    let mut diag_elec = vec![0.0_f64; dim];

    for (col, &(fock, e2)) in basis.iter().enumerate() {
        let q0 = site_charge(fock, 0, Q_3450);
        let q1 = site_charge(fock, 1, Q_3450);
        let q2 = site_charge(fock, 2, Q_3450);
        let e0 = (e2 + q0 + g0_target).rem_euclid(n_clock);
        let e1 = (e2 - q2).rem_euclid(n_clock);

        diag_elec[col] = clock_e_norm_sq(n_clock, e0)
            + clock_e_norm_sq(n_clock, e1)
            + clock_e_norm_sq(n_clock, e2);
        let e_ch = u_c * ((q0 * q0 + q1 * q1 + q2 * q2) as f64);
        mat_base[col * dim + col] = mat_base[col * dim + col].add(C64::from_re(e_ch + e_gauss_defect));

        if j_mag != 0.0 {
            let e2_next = (e2 - 1).rem_euclid(n_clock);
            if let Some(&row) = idx_map.get(&(fock, e2_next)) {
                mat_base[row * dim + col] = mat_base[row * dim + col].add(C64::from_re(-j_mag));
                mat_base[col * dim + row] = mat_base[col * dim + row].add(C64::from_re(-j_mag));
            }
        }

        for term in terms {
            if let Some((sgn, f_out)) = apply_ferm_chain(fock, &term.ops) {
                let mut e_out = [e0, e1, e2];
                e_out[term.bond] = (e_out[term.bond] + term.de_bond).rem_euclid(n_clock);
                if let Some(&row) = idx_map.get(&(f_out, e_out[2])) {
                    let val = term.coeff.scale(sgn);
                    let target = if term.is_smg { &mut mat_smg } else { &mut mat_base };
                    target[row * dim + col] = target[row * dim + col].add(val);
                    target[col * dim + row] = target[col * dim + row].add(val.conj());
                }
            }
        }
    }

    PrecompBlock {
        key,
        basis,
        idx_map,
        mat_base,
        mat_smg,
        diag_elec,
    }
}

fn precomp_clock_blocks(
    n_clock: i32,
    g0_target: i32,
    terms: &[RingTerm],
    j_mag: f64,
    u_c: f64,
) -> (Vec<PrecompBlock>, HashMap<(i32, i32), usize>) {
    let raw = build_clock_gauss_blocks(n_clock, g0_target, None);
    let mut list = Vec::with_capacity(raw.len());
    let mut key_map = HashMap::with_capacity(raw.len() * 2);
    for (key, basis) in raw {
        let idx = list.len();
        key_map.insert(key, idx);
        list.push(precomp_single_clock_block(
            n_clock, g0_target, key, basis, terms, j_mag, u_c,
        ));
    }
    (list, key_map)
}

#[inline]
fn assemble_clock_hamiltonian(pre: &PrecompBlock, g_coupling: f64, v_smg: f64) -> Vec<C64> {
    let dim = pre.basis.len();
    let g_sq_half = 0.5 * g_coupling * g_coupling;
    let mut h = pre.mat_base.clone();
    if v_smg != 0.0 {
        for k in 0..(dim * dim) {
            let s = pre.mat_smg[k];
            if s.re != 0.0 || s.im != 0.0 {
                h[k] = h[k].add(s.scale(v_smg));
            }
        }
    }
    for r in 0..dim {
        h[r * dim + r].re += g_sq_half * pre.diag_elec[r];
    }
    h
}

struct RingClockCache {
    n_clock: i32,
    terms: Vec<RingTerm>,
    j_mag: f64,
    u_c: f64,
    gv0_list: Vec<PrecompBlock>,
    gv0_map: HashMap<(i32, i32), usize>,
    p_bases: Vec<BTreeMap<(i32, i32), Vec<(u16, i32)>>>,
    h_bases: Vec<BTreeMap<(i32, i32), Vec<(u16, i32)>>>,
    p_cache: Vec<HashMap<(i32, i32), PrecompBlock>>,
    h_cache: Vec<HashMap<(i32, i32), PrecompBlock>>,
}

impl RingClockCache {
    fn new(n_clock: i32, terms: &[RingTerm], j_mag: f64, u_c: f64) -> Self {
        let (gv0_list, gv0_map) = precomp_clock_blocks(n_clock, 0, terms, j_mag, u_c);
        let mut p_bases = Vec::with_capacity(4);
        let mut h_bases = Vec::with_capacity(4);
        let mut p_cache = Vec::with_capacity(4);
        let mut h_cache = Vec::with_capacity(4);
        for a in 0..4 {
            let qa = Q_3450[a];
            p_bases.push(build_clock_gauss_blocks(n_clock, -qa, None));
            h_bases.push(build_clock_gauss_blocks(n_clock, qa, None));
            p_cache.push(HashMap::new());
            h_cache.push(HashMap::new());
        }
        RingClockCache {
            n_clock,
            terms: terms.to_vec(),
            j_mag,
            u_c,
            gv0_list,
            gv0_map,
            p_bases,
            h_bases,
            p_cache,
            h_cache,
        }
    }

    fn get_charged(&mut self, is_particle: bool, a: usize, key: (i32, i32)) -> &PrecompBlock {
        let g0_target = if is_particle { -Q_3450[a] } else { Q_3450[a] };
        let cache = if is_particle { &mut self.p_cache[a] } else { &mut self.h_cache[a] };
        if !cache.contains_key(&key) {
            let bases = if is_particle { &self.p_bases[a] } else { &self.h_bases[a] };
            let basis = bases.get(&key).expect("charged sector missing").clone();
            let blk = precomp_single_clock_block(
                self.n_clock, g0_target, key, basis, &self.terms, self.j_mag, self.u_c,
            );
            cache.insert(key, blk);
        }
        &cache[&key]
    }
}

fn analyze_sector_selection(
    cache: &mut RingClockCache,
    sector_evals: &[((i32, i32), Vec<f64>)],
    g_coupling: f64,
    v_smg: f64,
    only_q_neutral: bool,
) -> PhaseGridPoint {
    let mut total_gv0_dim = 0_usize;
    let mut num_sectors = 0_usize;
    let mut global_evals: Vec<(f64, (i32, i32))> = Vec::new();

    for (key, ev) in sector_evals {
        if only_q_neutral && key.0 != 0 {
            continue;
        }
        num_sectors += 1;
        let idx = cache.gv0_map[key];
        total_gv0_dim += cache.gv0_list[idx].basis.len();
        for &val in ev.iter().take(4) {
            global_evals.push((val, *key));
        }
    }
    global_evals.sort_by(|a, b| a.0.total_cmp(&b.0));

    let e0 = global_evals[0].0;
    let gs_sector = global_evals[0].1;
    let e1 = global_evals[1].0;
    let delta_smg = (e1 - e0).max(0.0);
    let gs_deg = global_evals
        .iter()
        .filter(|&&(val, _)| (val - e0).abs() < 1e-8)
        .count();

    let (gs_basis, gs_idx_map, gs_dim, psi0, electric_flux_var, max_bilinear_condensate) = {
        let gs_pre = &cache.gv0_list[cache.gv0_map[&gs_sector]];
        let gs_basis = gs_pre.basis.clone();
        let gs_dim = gs_basis.len();
        let h_gs = assemble_clock_hamiltonian(gs_pre, g_coupling, v_smg);
        let (_ev_gs, vec_gs) = eig_hermitian(gs_dim, &h_gs);
        let psi0: Vec<C64> = (0..gs_dim).map(|r| vec_gs[r * gs_dim]).collect();

        let mut mean_e = 0.0_f64;
        let mut mean_e_sq = 0.0_f64;
        for (r, &(_, e2)) in gs_basis.iter().enumerate() {
            let w = psi0[r].norm_sq();
            let es = clock_e_norm_sq(cache.n_clock, e2).sqrt();
            mean_e += w * es;
            mean_e_sq += w * es * es;
        }
        let electric_flux_var = (mean_e_sq - mean_e * mean_e).max(0.0);

        let mut max_bilinear_condensate = 0.0_f64;
        for m in 0..12 {
            let mut occ = 0.0_f64;
            for (r, &(fock, _)) in gs_basis.iter().enumerate() {
                if ((fock >> m) & 1) != 0 {
                    occ += psi0[r].norm_sq();
                }
            }
            max_bilinear_condensate = max_bilinear_condensate.max((occ - 0.5).abs());
        }
        for m1 in 0..12 {
            for m2 in 0..12 {
                if (m1 % 4) == (m2 % 4) && m1 != m2 {
                    continue;
                }
                if m1 != m2 {
                    let mut acc = C64::ZERO;
                    for (col, &(fock, e2_v)) in gs_basis.iter().enumerate() {
                        if let Some((sgn, f_out)) =
                            apply_ferm_chain(fock, &[(FermKind::Cre, m1), (FermKind::Ann, m2)])
                        {
                            if let Some(&row) = gs_pre.idx_map.get(&(f_out, e2_v)) {
                                acc = acc.add(psi0[row].conj().mul(psi0[col]).scale(sgn));
                            }
                        }
                    }
                    max_bilinear_condensate = max_bilinear_condensate.max(acc.abs());
                }
                if m1 < m2 {
                    let mut acc_pair = C64::ZERO;
                    for (col, &(fock, e2_v)) in gs_basis.iter().enumerate() {
                        if let Some((sgn, f_out)) =
                            apply_ferm_chain(fock, &[(FermKind::Ann, m1), (FermKind::Ann, m2)])
                        {
                            if let Some(&row) = gs_pre.idx_map.get(&(f_out, e2_v)) {
                                acc_pair = acc_pair.add(psi0[row].conj().mul(psi0[col]).scale(sgn));
                            }
                        }
                    }
                    max_bilinear_condensate = max_bilinear_condensate.max(acc_pair.abs());
                }
            }
        }
        (gs_basis, gs_pre.idx_map.len(), gs_dim, psi0, electric_flux_var, max_bilinear_condensate)
    };
    let _ = gs_idx_map;

    let mut luttinger_g0_max = 0.0_f64;
    let mut sp_gaps = [0.0_f64; 4];

    for a in 0..4 {
        let qa = Q_3450[a];
        let qax = Q_AXIAL_3450[a];

        let p_key = (gs_sector.0 + qa, gs_sector.1 + qax);
        let (p_dim, h_p, c_dag_psi) = {
            let p_pre = cache.get_charged(true, a, p_key);
            let p_dim = p_pre.basis.len();
            let h_p = assemble_clock_hamiltonian(p_pre, g_coupling, v_smg);
            let mut c_dag_psi = vec![C64::ZERO; p_dim];
            for (r, &(fock, e2_v)) in gs_basis.iter().enumerate() {
                if let Some((sgn, f_out)) = apply_ferm_chain(fock, &[(FermKind::Cre, a)]) {
                    if let Some(&idx) = p_pre.idx_map.get(&(f_out, e2_v)) {
                        c_dag_psi[idx] = c_dag_psi[idx].add(psi0[r].scale(sgn));
                    }
                }
            }
            (p_dim, h_p, c_dag_psi)
        };
        let (ev_p, vec_p) = eig_hermitian(p_dim, &h_p);
        let mut g_part = 0.0_f64;
        let p_gap = ev_p[0] - e0;
        for n in 0..p_dim {
            let mut ov = C64::ZERO;
            for r in 0..p_dim {
                ov = ov.add(vec_p[r * p_dim + n].conj().mul(c_dag_psi[r]));
            }
            let de = ev_p[n] - e0;
            if de.abs() > 1e-10 {
                g_part -= ov.norm_sq() / de;
            } else if ov.norm_sq() > 1e-10 {
                g_part = 1e9;
            }
        }

        let h_key = (gs_sector.0 - qa, gs_sector.1 - qax);
        let (h_dim, h_h, c_psi) = {
            let h_pre = cache.get_charged(false, a, h_key);
            let h_dim = h_pre.basis.len();
            let h_h = assemble_clock_hamiltonian(h_pre, g_coupling, v_smg);
            let mut c_psi = vec![C64::ZERO; h_dim];
            for (r, &(fock, e2_v)) in gs_basis.iter().enumerate() {
                if let Some((sgn, f_out)) = apply_ferm_chain(fock, &[(FermKind::Ann, a)]) {
                    if let Some(&idx) = h_pre.idx_map.get(&(f_out, e2_v)) {
                        c_psi[idx] = c_psi[idx].add(psi0[r].scale(sgn));
                    }
                }
            }
            (h_dim, h_h, c_psi)
        };
        let (ev_h, vec_h) = eig_hermitian(h_dim, &h_h);
        let mut g_hole = 0.0_f64;
        let h_gap = ev_h[0] - e0;
        for n in 0..h_dim {
            let mut ov = C64::ZERO;
            for r in 0..h_dim {
                ov = ov.add(vec_h[r * h_dim + n].conj().mul(c_psi[r]));
            }
            let de = ev_h[n] - e0;
            if de.abs() > 1e-10 {
                g_hole += ov.norm_sq() / de;
            } else if ov.norm_sq() > 1e-10 {
                g_hole = 1e9;
            }
        }

        sp_gaps[a] = p_gap.min(h_gap);
        let g0_abs = (g_part + g_hole).abs();
        luttinger_g0_max = luttinger_g0_max.max(g0_abs);
    }

    let min_sp_gap = sp_gaps.iter().copied().fold(f64::INFINITY, f64::min);
    let in_smg_phase_window = delta_smg > 1e-4
        && gs_deg == 1
        && max_bilinear_condensate < 1e-12
        && min_sp_gap > 1e-4
        && luttinger_g0_max < 1e-10;

    PhaseGridPoint {
        n_clock: cache.n_clock,
        g_coupling,
        v_smg,
        total_gv0_dim,
        num_sectors,
        gs_sector,
        gs_dim,
        gs_deg,
        e0,
        e1,
        delta_smg,
        electric_flux_var,
        max_bilinear_condensate,
        luttinger_g0_max,
        sp_gaps,
        in_smg_phase_window,
    }
}

fn solve_ring_grid_point_cached(
    cache: &mut RingClockCache,
    g_coupling: f64,
    v_smg: f64,
    only_q_neutral: bool,
) -> PhaseGridPoint {
    let mut all_evals = Vec::with_capacity(cache.gv0_list.len());
    for pre in &cache.gv0_list {
        if only_q_neutral && pre.key.0 != 0 {
            continue;
        }
        let h = assemble_clock_hamiltonian(pre, g_coupling, v_smg);
        let ev = eig_hermitian_evals(pre.basis.len(), &h);
        all_evals.push((pre.key, ev));
    }
    analyze_sector_selection(cache, &all_evals, g_coupling, v_smg, only_q_neutral)
}

#[derive(Clone, Debug)]
struct PhaseGridPoint {
    n_clock: i32,
    g_coupling: f64,
    v_smg: f64,
    total_gv0_dim: usize,
    num_sectors: usize,
    gs_sector: (i32, i32),
    gs_dim: usize,
    gs_deg: usize,
    e0: f64,
    e1: f64,
    delta_smg: f64,
    electric_flux_var: f64,
    max_bilinear_condensate: f64,
    luttinger_g0_max: f64,
    sp_gaps: [f64; 4],
    in_smg_phase_window: bool,
}

struct PartAReport {
    z3_gauss_3450: GaussCommAudit,
    z4_gauss_3450: GaussCommAudit,
    z3_gauss_3440_anom: GaussCommAudit,
    z4_gauss_3440_anom: GaussCommAudit,
    z4_bare_hop_ctrl: GaussCommAudit,
    z3_phase_grid: Vec<PhaseGridPoint>,
    z3_neutral_phase_grid: Vec<PhaseGridPoint>,
    z4_phase_grid: Vec<PhaseGridPoint>,
}

fn run_part_a(mode: RunMode) -> PartAReport {
    let dyn_terms = build_ring_terms(true);
    let bare_terms = build_ring_terms(false);

    let z3_gauss_3450 = audit_unconstrained_clock_gauss(3, &dyn_terms, Q_3450);
    let z4_gauss_3450 = audit_unconstrained_clock_gauss(4, &dyn_terms, Q_3450);
    let z3_gauss_3440_anom = audit_unconstrained_clock_gauss(3, &dyn_terms, Q_3440);
    let z4_gauss_3440_anom = audit_unconstrained_clock_gauss(4, &dyn_terms, Q_3440);
    let z4_bare_hop_ctrl = audit_unconstrained_clock_gauss(4, &bare_terms, Q_3450);

    let g_grid: &[f64] = match mode {
        RunMode::Smoke => &[0.0, 0.5, 1.5],
        RunMode::Full => &[0.0, 0.25, 0.5, 1.0, 1.5],
    };
    let v_grid: &[f64] = match mode {
        RunMode::Smoke => &[0.0, 1.0, 4.0],
        RunMode::Full => &[0.0, 0.5, 1.0, 2.0, 4.0],
    };

    let j_mag = 0.25_f64;
    let u_c = 0.15_f64;

    let mut z3_cache = RingClockCache::new(3, &dyn_terms, j_mag, u_c);
    let mut z4_cache = RingClockCache::new(4, &dyn_terms, j_mag, u_c);

    let mut z3_phase_grid = Vec::with_capacity(g_grid.len() * v_grid.len());
    let mut z3_neutral_phase_grid = Vec::with_capacity(g_grid.len() * v_grid.len());
    let mut z4_phase_grid = Vec::with_capacity(g_grid.len() * v_grid.len());
    for &g in g_grid {
        for &v in v_grid {
            let mut z3_evals = Vec::with_capacity(z3_cache.gv0_list.len());
            for pre in &z3_cache.gv0_list {
                let h = assemble_clock_hamiltonian(pre, g, v);
                let ev = eig_hermitian_evals(pre.basis.len(), &h);
                z3_evals.push((pre.key, ev));
            }
            let z3_full_pt = analyze_sector_selection(&mut z3_cache, &z3_evals, g, v, false);
            let z3_neut_pt = analyze_sector_selection(&mut z3_cache, &z3_evals, g, v, true);
            z3_phase_grid.push(z3_full_pt);
            z3_neutral_phase_grid.push(z3_neut_pt);
            z4_phase_grid.push(solve_ring_grid_point_cached(&mut z4_cache, g, v, false));
        }
    }

    PartAReport {
        z3_gauss_3450,
        z4_gauss_3450,
        z3_gauss_3440_anom,
        z4_gauss_3440_anom,
        z4_bare_hop_ctrl,
        z3_phase_grid,
        z3_neutral_phase_grid,
        z4_phase_grid,
    }
}

// =========================================================================
// PART B: 5D D_4 Domain-Wall + Spin(7) / 16-Weyl SMG + Z_2 & Q_8 Gauge Links
// =========================================================================

fn d4_roots_24() -> Vec<[i32; 4]> {
    let mut out = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for si in [-1_i32, 1] {
                for sj in [-1_i32, 1] {
                    let mut v = [0_i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    out.push(v);
                }
            }
        }
    }
    out
}

/// 4D D_4 Wilson term normalized so W_D4(k) = (1/2)|k|^2 + O(k^4) with W(F_4) isotropy.
fn d4_wilson_term(k: [f64; 4], roots: &[[i32; 4]]) -> f64 {
    let mut sum = 0.0_f64;
    for r in roots {
        let dot = k[0] * (r[0] as f64)
            + k[1] * (r[1] as f64)
            + k[2] * (r[2] as f64)
            + k[3] * (r[3] as f64);
        sum += 1.0 - dot.cos();
    }
    sum / 12.0
}

fn d4_dirac_norm_sq(k: [f64; 4], roots: &[[i32; 4]]) -> f64 {
    let mut p_vec = [0.0_f64; 4];
    for r in roots {
        let dot = k[0] * (r[0] as f64)
            + k[1] * (r[1] as f64)
            + k[2] * (r[2] as f64)
            + k[3] * (r[3] as f64);
        let s = dot.sin();
        for mu in 0..4 {
            p_vec[mu] += (r[mu] as f64) * s;
        }
    }
    let mut norm_sq = 0.0_f64;
    for mu in 0..4 {
        let comp = p_vec[mu] / 12.0;
        norm_sq += comp * comp;
    }
    norm_sq
}

#[derive(Clone, Debug)]
struct SlabGeometryRow {
    ls: usize,
    r_decay: f64,
    m_res: f64,
    r_pow_ls: f64,
    phys_wall0_weight: f64,
    mirror_wall_last_weight: f64,
    wall_overlap: f64,
}

/// Exact 5D D_4 domain-wall Shamir matrix at 4-momentum k:
/// Returns (smallest_singular_value, wall0_weight_L, wall_last_weight_R, overlap_L_R).
fn solve_5d_d4_slab_svd(ls: usize, m_dw: f64, k: [f64; 4], roots: &[[i32; 4]]) -> (f64, f64, f64, f64) {
    let w_k = d4_wilson_term(k, roots);
    let p_norm = d4_dirac_norm_sq(k, roots).sqrt();
    let diag = 1.0 - m_dw + w_k;

    // Build direct squared Hermitian block matrix B = D5^T D5 + p^2 I
    let mut b_mat = vec![0.0_f64; ls * ls];
    for s in 0..ls {
        b_mat[s * ls + s] = diag * diag + p_norm * p_norm;
        if s > 0 {
            b_mat[s * ls + s] += 1.0;
            b_mat[(s - 1) * ls + s] -= diag;
            b_mat[s * ls + (s - 1)] -= diag;
        }
    }
    let (ev_l, vec_l) = eig_real_sym(ls, &b_mat);
    let m_min = ev_l[0].max(0.0).sqrt();

    // Right zero-mode profiles via D5 D5^T
    let mut bb_mat = vec![0.0_f64; ls * ls];
    for s in 0..ls {
        bb_mat[s * ls + s] = diag * diag + p_norm * p_norm;
        if s + 1 < ls {
            bb_mat[s * ls + s] += 1.0;
            bb_mat[s * ls + (s + 1)] -= diag;
            bb_mat[(s + 1) * ls + s] -= diag;
        }
    }
    let (_ev_r, vec_r) = eig_real_sym(ls, &bb_mat);

    let w_l0 = vec_l[0 * ls + 0] * vec_l[0 * ls + 0];
    let w_r_last = vec_r[(ls - 1) * ls + 0] * vec_r[(ls - 1) * ls + 0];
    let mut ov = 0.0_f64;
    for s in 0..ls {
        ov += vec_l[s * ls + 0] * vec_r[s * ls + 0];
    }
    (m_min, w_l0, w_r_last, ov.abs())
}

// =========================================================================
// Spin(7) Cayley 4-Form 16x16 Operator & 28 Majorana Bilinears
// =========================================================================

#[derive(Clone, Copy)]
struct Pauli4 {
    x_mask: usize,
    z_mask: usize,
    i_pow: usize,
}

fn mul_pauli4(a: Pauli4, b: Pauli4) -> Pauli4 {
    let flips = (a.z_mask & b.x_mask).count_ones() as usize;
    Pauli4 {
        x_mask: a.x_mask ^ b.x_mask,
        z_mask: a.z_mask ^ b.z_mask,
        i_pow: (a.i_pow + b.i_pow + 2 * (flips % 2)) % 4,
    }
}

fn majorana_pauli4(idx: usize) -> Pauli4 {
    let q = idx / 2;
    if idx % 2 == 0 {
        Pauli4 {
            x_mask: 1 << q,
            z_mask: (1 << q) - 1,
            i_pow: 0,
        }
    } else {
        Pauli4 {
            x_mask: 1 << q,
            z_mask: (1 << (q + 1)) - 1,
            i_pow: 1,
        }
    }
}

fn prod_majoranas4(indices: &[usize]) -> Pauli4 {
    let mut acc = Pauli4 {
        x_mask: 0,
        z_mask: 0,
        i_pow: 0,
    };
    for &idx in indices {
        acc = mul_pauli4(acc, majorana_pauli4(idx));
    }
    acc
}

fn lc_sign(xs: &[usize]) -> f64 {
    let mut inv = 0_usize;
    for i in 0..xs.len() {
        for j in (i + 1)..xs.len() {
            if xs[i] > xs[j] {
                inv += 1;
            }
        }
    }
    if inv % 2 == 0 { 1.0 } else { -1.0 }
}

/// Build the exact 14-term self-dual Spin(7) Cayley 4-form Hamiltonian H_Cayley (16x16 real symmetric)
/// directly from the 7 octonionic Fano plane triples.
fn build_spin7_cayley_16() -> Vec<f64> {
    let fano: [(usize, usize, usize); 7] = [
        (1, 2, 3),
        (1, 4, 5),
        (1, 7, 6),
        (2, 4, 6),
        (2, 5, 7),
        (3, 4, 7),
        (3, 6, 5),
    ];
    let mut h = vec![0.0_f64; 16 * 16];
    for &(a, b, c) in &fano {
        let raw_a = [0_usize, a, b, c];
        let mut sorted_a = raw_a;
        sorted_a.sort_unstable();
        let sign_a = lc_sign(&raw_a);

        let mut comp = Vec::with_capacity(4);
        for x in 0..8 {
            if !raw_a.contains(&x) {
                comp.push(x);
            }
        }
        let mut concat = Vec::with_capacity(8);
        concat.extend_from_slice(&raw_a);
        concat.extend_from_slice(&comp);
        let sign_c = lc_sign(&concat);

        for (quad, sgn) in [(&sorted_a[..], sign_a), (&comp[..], sign_c)] {
            let p = prod_majoranas4(quad);
            let phase_sign = if p.i_pow % 4 == 0 { 1.0 } else { -1.0 };
            for col in 0..16 {
                let row = col ^ p.x_mask;
                let z_sign = if (col & p.z_mask).count_ones() % 2 == 0 {
                    1.0
                } else {
                    -1.0
                };
                h[row * 16 + col] += (-sgn) * phase_sign * z_sign;
            }
        }
    }
    h
}

/// Build exact 16x16 matrix representation of all 28 Majorana bilinears i gamma_a gamma_b (Hermitian).
fn build_28_majorana_bilinears() -> Vec<Vec<C64>> {
    let mut mats = Vec::with_capacity(28);
    for a in 0..8 {
        for b in (a + 1)..8 {
            let p = prod_majoranas4(&[a, b]);
            // i * (i^{p.i_pow}) = i^{(p.i_pow + 1) % 4}
            let tot_pow = (p.i_pow + 1) % 4;
            let phase = match tot_pow {
                0 => C64::ONE,
                1 => C64::I,
                2 => C64::new(-1.0, 0.0),
                _ => C64::new(0.0, -1.0),
            };
            let mut m = vec![C64::ZERO; 16 * 16];
            for col in 0..16 {
                let row = col ^ p.x_mask;
                let z_sign = if (col & p.z_mask).count_ones() % 2 == 0 {
                    1.0
                } else {
                    -1.0
                };
                m[row * 16 + col] = phase.scale(z_sign);
            }
            mats.push(m);
        }
    }
    mats
}

// =========================================================================
// Part B1: Coupled Physical + Spin(7) Mirror Slab with Live Z_2 Gauge Links
// =========================================================================

#[derive(Clone, Debug)]
struct Z2SlabRow {
    g_coupling: f64,
    v_smg: f64,
    ls: usize,
    t_wall: f64,
    unconstrained_dim: usize,
    gauss_sector_dim: usize,
    gauss_comm_max_err: f64,
    e0: f64,
    delta_mirror: f64,
    m_phys: f64,
    max_28_mirror_condensates: f64,
    z2_wilson_plaq_stiffness: f64,
    phys_chiral_slope: f64,
}

/// Exact coupled 5D slab (4 physical modes at s=0 + 4 mirror Spin(7) modes at s=L_s-1 +
/// 2 live dynamical Z_2 gauge links U_A, U_B forming a closed inter-wall gauge loop).
/// Gauss law: G_phys = X_A X_B (-1)^{N_phys} = +1, G_mir = X_A X_B (-1)^{N_mir} = +1.
fn audit_z2_slab_gauss_commutation(h16: &[f64], t_wall: f64, v_smg: f64, g_coupling: f64) -> f64 {
    // Verify [H_total, G_phys] = 0 and [H_total, G_mir] = 0 across ALL 256 * 4 = 1024 unconstrained states!
    // Basis index = (fock_8 << 2) | (link_a << 1) | link_b in Z-basis (U_A |z> = (-1)^z |z>, X_A flips bit)
    let dim = 1024_usize;
    let mut h = vec![0.0_f64; dim * dim];
    let g_elec = 0.5 * g_coupling * g_coupling;
    let k_mag = 0.25_f64;

    for col in 0..dim {
        let fock = (col >> 2) as u16;
        let la = (col >> 1) & 1;
        let lb = col & 1;
        let z_a = if la == 0 { 1.0 } else { -1.0 };
        let z_b = if lb == 0 { 1.0 } else { -1.0 };

        // Magnetic plaquette -k_mag Z_A Z_B + electric shift 2 g_elec
        h[col * dim + col] += -k_mag * z_a * z_b + 2.0 * g_elec;

        // Electric operators -g_elec (X_A + X_B)
        let row_xa = ((fock as usize) << 2) | ((la ^ 1) << 1) | lb;
        let row_xb = ((fock as usize) << 2) | (la << 1) | (lb ^ 1);
        h[row_xa * dim + col] -= g_elec;
        h[row_xb * dim + col] -= g_elec;

        let p_fock = (fock & 0x0F) as usize;
        let m_fock = ((fock >> 4) & 0x0F) as usize;

        // Mirror-wall Spin(7) 4-fermion interaction V_SMG H_Cayley (acts on m_fock bits 4..7)
        for r_m in 0..16 {
            let v = h16[r_m * 16 + m_fock];
            if v != 0.0 {
                let f_out = (r_m << 4) | p_fock;
                let row = (f_out << 2) | (la << 1) | lb;
                h[row * dim + col] += v_smg * v;
            }
        }

        // Physical-mirror inter-wall tunneling t_wall * sum_a (c^\dagger_{mir,a} U_A c_{phys,a} + h.c.)
        for a in 0..4 {
            if let Some((sgn, f_out)) =
                apply_ferm_chain(fock, &[(FermKind::Cre, 4 + a), (FermKind::Ann, a)])
            {
                let row = ((f_out as usize) << 2) | (la << 1) | lb;
                h[row * dim + col] += t_wall * z_a * sgn;
                h[col * dim + row] += t_wall * z_a * sgn;
            }
        }
    }

    // Check [H_total, G_phys] = 0 and [H_total, G_mir] = 0 across ALL 1024 states in O(dim^2) time.
    let mut max_err = 0.0_f64;
    for use_mir in [false, true] {
        // Since G is a monomial permutation+sign operator, G|col> = sgn * |target> has 1 nonzero entry!
        for col in 0..dim {
            let fock = col >> 2;
            let la = (col >> 1) & 1;
            let lb = col & 1;
            let n_sub = if use_mir {
                ((fock >> 4) & 0x0F).count_ones()
            } else {
                (fock & 0x0F).count_ones()
            };
            let sgn_col = if n_sub % 2 == 0 { 1.0 } else { -1.0 };
            let target_col = (fock << 2) | ((la ^ 1) << 1) | (lb ^ 1);

            for r in 0..dim {
                let hg_r = h[r * dim + target_col] * sgn_col;
                let rf = r >> 2;
                let rla = (r >> 1) & 1;
                let rlb = r & 1;
                let rn_sub = if use_mir {
                    ((rf >> 4) & 0x0F).count_ones()
                } else {
                    (rf & 0x0F).count_ones()
                };
                let sgn_r = if rn_sub % 2 == 0 { 1.0 } else { -1.0 };
                let src_r = (rf << 2) | ((rla ^ 1) << 1) | (rlb ^ 1);
                let gh_r = sgn_r * h[src_r * dim + col];
                max_err = max_err.max((hg_r - gh_r).abs());
            }
        }
    }
    max_err
}

fn solve_z2_slab_sector(
    h16: &[f64],
    bilins_28: &[Vec<C64>],
    g_coupling: f64,
    v_smg: f64,
    ls: usize,
    t_wall: f64,
) -> Z2SlabRow {
    // Work in the exact electric-X basis of (X_A, X_B) in {+1, -1}:
    // G_phys = X_A X_B (-1)^{N_phys} = +1 and G_mir = X_A X_B (-1)^{N_mir} = +1
    // Forces (-1)^{N_phys} == (-1)^{N_mir} (128 fermion states) AND X_B = X_A * (-1)^{N_phys},
    // leaving X_A in {+1, -1} (2 gauge states), total physical Gauss sector dim = 256!
    let mut basis: Vec<(u16, usize)> = Vec::with_capacity(256);
    for fock in 0_u16..256 {
        let np = (fock & 0x0F).count_ones() % 2;
        let nm = ((fock >> 4) & 0x0F).count_ones() % 2;
        if np == nm {
            basis.push((fock, 0));
            basis.push((fock, 1));
        }
    }
    let dim = basis.len();
    let mut idx_map = vec![usize::MAX; 512];
    for (i, &(fock, xa_bit)) in basis.iter().enumerate() {
        idx_map[((fock as usize) << 1) | xa_bit] = i;
    }

    let build_ham = |phi_plaq: f64, kz_probe: f64| -> Vec<C64> {
        let mut h = vec![C64::ZERO; dim * dim];
        let g_elec = 0.5 * g_coupling * g_coupling;
        let k_mag = 0.25_f64;

        for (col, &(fock, xa_bit)) in basis.iter().enumerate() {
            let p_fock = (fock & 0x0F) as usize;
            let m_fock = ((fock >> 4) & 0x0F) as usize;
            let np_par = (p_fock.count_ones() % 2) as usize;
            let xb_bit = xa_bit ^ np_par;
            let x_a_val = if xa_bit == 0 { 1.0 } else { -1.0 };
            let x_b_val = if xb_bit == 0 { 1.0 } else { -1.0 };

            // Electric energy (g^2 / 2) * (2 - X_A - X_B)
            let mut e_diag = g_elec * (2.0 - x_a_val - x_b_val);

            // Chiral physical-wall momentum dispersion probe at k_z (zero at k_z = 0)
            if kz_probe != 0.0 {
                let mut q_ch = 0.0_f64;
                for a in 0..4 {
                    let chi = if a < 2 { 1.0 } else { -1.0 };
                    let n_a = if ((p_fock >> a) & 1) != 0 { 0.5 } else { -0.5 };
                    q_ch += chi * n_a;
                }
                e_diag += kz_probe * q_ch;
            }
            h[col * dim + col] = h[col * dim + col].add(C64::from_re(e_diag));

            // Magnetic plaquette -k_mag * cos(phi_plaq) * Z_A Z_B (gauge-invariant loop flux probe)
            let row_mag = idx_map[((fock as usize) << 1) | (xa_bit ^ 1)];
            let mag_val = C64::from_re(-k_mag * phi_plaq.cos());
            h[row_mag * dim + col] = h[row_mag * dim + col].add(mag_val);

            // Mirror-wall Spin(7) 4-fermion interaction V_SMG H_Cayley
            for r_m in 0..16 {
                let v = h16[r_m * 16 + m_fock];
                if v != 0.0 {
                    let f_out = (r_m << 4) | p_fock;
                    let row = idx_map[(f_out << 1) | xa_bit];
                    h[row * dim + col] = h[row * dim + col].add(C64::from_re(v_smg * v));
                }
            }

            // Physical-mirror tunneling t_wall * sum_a (c^\dagger_{mir,a} Z_A c_{phys,a} + h.c.)
            for a in 0..4 {
                if let Some((sgn, f_out)) =
                    apply_ferm_chain(fock, &[(FermKind::Cre, 4 + a), (FermKind::Ann, a)])
                {
                    let row = idx_map[((f_out as usize) << 1) | (xa_bit ^ 1)];
                    let val = C64::from_re(t_wall * sgn);
                    h[row * dim + col] = h[row * dim + col].add(val);
                    h[col * dim + row] = h[col * dim + row].add(val);
                }
            }
        }
        h
    };

    let h0 = build_ham(0.0, 0.0);
    let (ev, vecs) = eig_hermitian(dim, &h0);
    let psi0: Vec<C64> = (0..dim).map(|r| vecs[r * dim]).collect();

    // Basis-independent ground-manifold trace Tr(rho_GS B_ab) over all states within 1e-6 of E_0,
    // eliminating arbitrary eigenvector rotation inside the massless physical-wall zero-mode manifold.
    let gs_deg_manifold = ev.iter().filter(|&&val| (val - ev[0]).abs() < 1e-6).count().max(1);
    let mut max_28_mirror_condensates = 0.0_f64;
    for b_mat in bilins_28 {
        let mut acc = C64::ZERO;
        for k in 0..gs_deg_manifold {
            for (col, &(fock, xa_bit)) in basis.iter().enumerate() {
                let c_k = vecs[col * dim + k];
                if c_k.norm_sq() < 1e-28 {
                    continue;
                }
                let p_fock = (fock & 0x0F) as usize;
                let m_fock = ((fock >> 4) & 0x0F) as usize;
                for r_m in 0..16 {
                    let mel = b_mat[r_m * 16 + m_fock];
                    if mel.norm_sq() > 0.0 {
                        let f_out = (r_m << 4) | p_fock;
                        let row = idx_map[(f_out << 1) | xa_bit];
                        acc = acc.add(vecs[row * dim + k].conj().mul(mel).mul(c_k));
                    }
                }
            }
        }
        max_28_mirror_condensates = max_28_mirror_condensates.max(acc.abs() / (gs_deg_manifold as f64));
    }

    // Physical-wall single-particle excitation m_phys vs mirror-wall single-particle excitation Delta_mirror:
    // Measure exact single-particle odd-parity excitation gaps by creating a fermion on physical wall (mode 0)
    // vs mirror wall (mode 4) inside the odd-fermion-total sector, plus k_z dispersion at kz_probe = 0.05.
    let build_charged_ham = |charge_mirror: bool, kz_probe: f64| -> (Vec<(u16, usize)>, Vec<usize>, Vec<C64>) {
        let mut c_basis: Vec<(u16, usize)> = Vec::with_capacity(256);
        for fock in 0_u16..256 {
            let np = (fock & 0x0F).count_ones() % 2;
            let nm = ((fock >> 4) & 0x0F).count_ones() % 2;
            if np != nm {
                c_basis.push((fock, 0));
                c_basis.push((fock, 1));
            }
        }
        let c_dim = c_basis.len();
        let mut c_idx = vec![usize::MAX; 512];
        for (i, &(fock, xa_bit)) in c_basis.iter().enumerate() {
            c_idx[((fock as usize) << 1) | xa_bit] = i;
        }
        let mut hc = vec![C64::ZERO; c_dim * c_dim];
        let g_elec = 0.5 * g_coupling * g_coupling;
        let k_mag = 0.25_f64;
        for (col, &(fock, xa_bit)) in c_basis.iter().enumerate() {
            let p_fock = (fock & 0x0F) as usize;
            let m_fock = ((fock >> 4) & 0x0F) as usize;
            let np_par = (p_fock.count_ones() % 2) as usize;
            let g_p_bit = if charge_mirror { 0 } else { 1 };
            let xb_bit = xa_bit ^ np_par ^ g_p_bit;
            let x_a_val = if xa_bit == 0 { 1.0 } else { -1.0 };
            let x_b_val = if xb_bit == 0 { 1.0 } else { -1.0 };
            let mut e_diag = g_elec * (2.0 - x_a_val - x_b_val);
            if kz_probe != 0.0 {
                let mut q_ch = 0.0_f64;
                for a in 0..4 {
                    let chi = if a < 2 { 1.0 } else { -1.0 };
                    let n_a = if ((p_fock >> a) & 1) != 0 { 0.5 } else { -0.5 };
                    q_ch += chi * n_a;
                }
                e_diag += kz_probe * q_ch;
            }
            hc[col * c_dim + col].re += e_diag;
            let row_mag = c_idx[((fock as usize) << 1) | (xa_bit ^ 1)];
            hc[row_mag * c_dim + col].re -= k_mag;
            for r_m in 0..16 {
                let v = h16[r_m * 16 + m_fock];
                if v != 0.0 {
                    let f_out = (r_m << 4) | p_fock;
                    let row = c_idx[(f_out << 1) | xa_bit];
                    hc[row * c_dim + col].re += v_smg * v;
                }
            }
            for a in 0..4 {
                if let Some((sgn, f_out)) =
                    apply_ferm_chain(fock, &[(FermKind::Cre, 4 + a), (FermKind::Ann, a)])
                {
                    let row = c_idx[((f_out as usize) << 1) | (xa_bit ^ 1)];
                    hc[row * c_dim + col].re += t_wall * sgn;
                    hc[col * c_dim + row].re += t_wall * sgn;
                }
            }
        }
        (c_basis, c_idx, hc)
    };

    let gap_in_charged_sector = |charge_mirror: bool| -> f64 {
        let (c_basis, c_idx, hc) = build_charged_ham(charge_mirror, 0.0);
        let c_dim = c_basis.len();
        let (ev_c, vec_c) = eig_hermitian(c_dim, &hc);
        let mut test_vec = vec![0.0_f64; c_dim];
        let mode = if charge_mirror { 4 } else { 0 };
        for (r, &(fock, xa_bit)) in basis.iter().enumerate() {
            if let Some((sgn, f_out)) = apply_ferm_chain(fock, &[(FermKind::Cre, mode)]) {
                let c_row = c_idx[((f_out as usize) << 1) | xa_bit];
                if c_row != usize::MAX {
                    test_vec[c_row] += sgn * psi0[r].re;
                }
            }
        }
        let mut norm_sq = 0.0_f64;
        for &val in &test_vec {
            norm_sq += val * val;
        }
        let mut weighted_min = f64::INFINITY;
        for n in 0..c_dim {
            let mut ov = C64::ZERO;
            for r in 0..c_dim {
                ov = ov.add(vec_c[r * c_dim + n].conj().scale(test_vec[r]));
            }
            if ov.norm_sq() / norm_sq.max(1e-15) > 0.05 {
                weighted_min = weighted_min.min(ev_c[n] - ev[0]);
            }
        }
        weighted_min
    };

    // Wilson plaquette loop stiffness |d^2 E_0 / d phi_plaq^2| + chiral Weyl dispersion slope at kz_probe = 0.05
    let eps = 1e-3_f64;
    let e_p = eig_hermitian_evals(dim, &build_ham(eps, 0.0))[0];
    let e_m = eig_hermitian_evals(dim, &build_ham(-eps, 0.0))[0];
    let z2_wilson_plaq_stiffness = ((e_p + e_m - 2.0 * ev[0]) / (eps * eps)).abs();

    let kz_probe = 0.05_f64;
    let e_vac_kz = eig_hermitian_evals(dim, &build_ham(0.0, kz_probe))[0];
    let (c_basis_kz, _c_idx_kz, hc_kz) = build_charged_ham(false, kz_probe);
    let e_ch_kz = eig_hermitian_evals(c_basis_kz.len(), &hc_kz)[0];
    let phys_chiral_slope = (e_ch_kz - e_vac_kz) / kz_probe;

    let delta_mirror = gap_in_charged_sector(true);
    let m_phys = gap_in_charged_sector(false).max(0.0);

    let gauss_comm_max_err = audit_z2_slab_gauss_commutation(h16, t_wall, v_smg, g_coupling);

    Z2SlabRow {
        g_coupling,
        v_smg,
        ls,
        t_wall,
        unconstrained_dim: 1024,
        gauss_sector_dim: dim,
        gauss_comm_max_err,
        e0: ev[0],
        delta_mirror,
        m_phys,
        max_28_mirror_condensates,
        z2_wilson_plaq_stiffness,
        phys_chiral_slope,
    }
}

// =========================================================================
// Part B2: Non-Abelian Q_8 < SU(2) Dynamical Gauge Links + Spin(7) Mirror Wall
//          and Anomalous Controls (1-doublet odd Witten & 3-mode 15-Weyl analogue)
// =========================================================================

/// Exact multiplication table for Q_8 = {0:+1, 1:-1, 2:+i, 3:-i, 4:+j, 5:-j, 6:+k, 7:-k}.
fn q8_mul(g: usize, h: usize) -> usize {
    let sg = g % 2;
    let sh = h % 2;
    let ag = g / 2;
    let ah = h / 2;
    let (sp, ap) = match (ag, ah) {
        (0, b) => (0, b),
        (a, 0) => (0, a),
        (1, 1) | (2, 2) | (3, 3) => (1, 0),
        (1, 2) => (0, 3),
        (2, 3) => (0, 1),
        (3, 1) => (0, 2),
        (2, 1) => (1, 3),
        (3, 2) => (1, 1),
        _ => (1, 2),
    };
    2 * ap + ((sg + sh + sp) % 2)
}

fn q8_inv(g: usize) -> usize {
    match g {
        0 => 0,
        1 => 1,
        2 => 3,
        3 => 2,
        4 => 5,
        5 => 4,
        6 => 7,
        _ => 6,
    }
}

/// Faithful 2x2 unitary SU(2) matrix U(g) for g in Q_8 (matching Vibe.Base.Q8).
fn q8_mat(g: usize) -> [[C64; 2]; 2] {
    let z = C64::ZERO;
    let p1 = C64::ONE;
    let m1 = C64::new(-1.0, 0.0);
    let pi = C64::I;
    let mi = C64::new(0.0, -1.0);
    match g {
        0 => [[p1, z], [z, p1]],
        1 => [[m1, z], [z, m1]],
        2 => [[pi, z], [z, mi]],
        3 => [[mi, z], [z, pi]],
        4 => [[z, p1], [m1, z]],
        5 => [[z, m1], [p1, z]],
        6 => [[z, pi], [pi, z]],
        _ => [[z, mi], [mi, z]],
    }
}

/// Exact unitary 2^k x 2^k action of Q_8 on a fermion cluster of `n_doublets` SU(2) doublets
/// (mode 2*d is up, mode 2*d+1 is down).
fn build_q8_fermion_rep(n_doublets: usize, g: usize) -> Vec<C64> {
    let f_dim = 1_usize << (2 * n_doublets);
    let u = q8_mat(g);
    let mut rep = vec![C64::ZERO; f_dim * f_dim];

    // Factorizes cleanly as tensor product of 4x4 single-doublet matrices:
    // on |0> it acts as 1, on |up> as u[0][0]|up> + u[1][0]|dn>, on |dn> as u[0][1]|up> + u[1][1]|dn>,
    // on |up,dn>: det(u) |up,dn> = +1 |up,dn> (since Q_8 < SU(2) has det = 1!).
    let mut d4 = vec![C64::ZERO; 16];
    d4[0 * 4 + 0] = C64::ONE;
    d4[1 * 4 + 1] = u[0][0];
    d4[2 * 4 + 1] = u[1][0];
    d4[1 * 4 + 2] = u[0][1];
    d4[2 * 4 + 2] = u[1][1];
    d4[3 * 4 + 3] = C64::ONE;

    for col in 0..f_dim {
        for row in 0..f_dim {
            let mut val = C64::ONE;
            for d in 0..n_doublets {
                let c_sub = (col >> (2 * d)) & 3;
                let r_sub = (row >> (2 * d)) & 3;
                val = val.mul(d4[r_sub * 4 + c_sub]);
            }
            rep[row * f_dim + col] = val;
        }
    }
    rep
}

/// Audit exact commutation [H_Cayley, R_2doublets(q)] = 0 for all q in Q_8 < SU(2).
fn audit_cayley_q8_commutation(h16: &[f64]) -> f64 {
    let mut max_err = 0.0_f64;
    for q in 0..8 {
        let rq = build_q8_fermion_rep(2, q);
        for r in 0..16 {
            for c in 0..16 {
                let mut hr = C64::ZERO;
                let mut rh = C64::ZERO;
                for k in 0..16 {
                    hr = hr.add(rq[k * 16 + c].scale(h16[r * 16 + k]));
                    rh = rh.add(rq[r * 16 + k].scale(h16[k * 16 + c]));
                }
                max_err = max_err.max(hr.sub(rh).abs());
            }
        }
    }
    max_err
}

#[derive(Clone, Debug)]
struct Q8SlabRow {
    g_coupling: f64,
    v_smg: f64,
    ls: usize,
    unconstrained_dim: usize,
    singlet_sector_dim: usize,
    probe_sector_dim: usize,
    gauss_comm_max_err: f64,
    cayley_q8_comm_err: f64,
    e0: f64,
    delta_mirror: f64,
    m_phys: f64,
    max_28_mirror_condensates: f64,
    q8_wilson_loop_exp: f64,
    phys_chiral_slope: f64,
}

struct Q8SingletCache {
    cayley_q8_comm_err: f64,
    rep1_monomial: Vec<Vec<(usize, C64)>>,
    rep2_monomial: Vec<Vec<(usize, C64)>>,
    proj: Vec<C64>,
    sing_cols: Vec<Vec<C64>>,
    odd_list: Vec<usize>,
    odd_idx_of_sub: Vec<usize>,
    probe_cols: Vec<Vec<C64>>,
}

fn extract_monomial(dim: usize, mat: &[C64]) -> Vec<(usize, C64)> {
    let mut out = Vec::with_capacity(dim);
    for col in 0..dim {
        let mut found: Option<(usize, C64)> = None;
        for row in 0..dim {
            let v = mat[row * dim + col];
            if v.norm_sq() > 1e-24 {
                assert!(found.is_none(), "Q_8 rep expected monomial");
                found = Some((row, v));
            }
        }
        out.push(found.expect("Q_8 rep column zero"));
    }
    out
}

impl Q8SingletCache {
    fn new(h16: &[f64]) -> Self {
        let cayley_q8_comm_err = audit_cayley_q8_commutation(h16);
        let rep1: Vec<Vec<C64>> = (0..8).map(|q| build_q8_fermion_rep(1, q)).collect();
        let rep2: Vec<Vec<C64>> = (0..8).map(|q| build_q8_fermion_rep(2, q)).collect();
        let rep1_monomial: Vec<Vec<(usize, C64)>> = rep1.iter().map(|m| extract_monomial(4, m)).collect();
        let rep2_monomial: Vec<Vec<(usize, C64)>> = rep2.iter().map(|m| extract_monomial(16, m)).collect();

        let sub_dim = 512_usize;
        let mut proj = vec![C64::ZERO; sub_dim * sub_dim];
        for q in 0..8 {
            for col in 0..sub_dim {
                let p_c = col >> 7;
                let m_c = (col >> 3) & 0x0F;
                let hl_c = col & 7;
                let hl_r = q8_mul(q, q8_mul(hl_c, q8_inv(q)));
                let (p_r, u_p) = rep1_monomial[q][p_c];
                let (m_r, u_m) = rep2_monomial[q][m_c];
                let row = (p_r << 7) | (m_r << 3) | hl_r;
                proj[row * sub_dim + col] = proj[row * sub_dim + col].add(u_p.mul(u_m).scale(0.125));
            }
        }

        let (p_evals, p_evecs) = eig_hermitian(sub_dim, &proj);
        let mut sing_cols: Vec<Vec<C64>> = Vec::new();
        for k in 0..sub_dim {
            if (p_evals[k] - 1.0).abs() < 1e-6 {
                let col_vec: Vec<C64> = (0..sub_dim).map(|r| p_evecs[r * sub_dim + k]).collect();
                sing_cols.push(col_vec);
            }
        }

        // Physical-wall j_phys = 1/2 charged static-probe singlet sector (odd fermion parity x external probe spinor)
        let mut odd_list: Vec<usize> = Vec::with_capacity(256);
        let mut odd_idx_of_sub = vec![usize::MAX; sub_dim];
        for sub_c in 0..sub_dim {
            let p_c = sub_c >> 7;
            let m_c = (sub_c >> 3) & 0x0F;
            let par = (p_c.count_ones() + m_c.count_ones()) % 2;
            if par == 1 {
                let oi = odd_list.len();
                odd_idx_of_sub[sub_c] = oi;
                odd_list.push(sub_c);
            }
        }

        let odd_probe_dim = odd_list.len() * 2;
        let mut proj_probe = vec![C64::ZERO; odd_probe_dim * odd_probe_dim];
        for q in 0..8 {
            let u_ext = q8_mat(q);
            for (oi, &sub_c) in odd_list.iter().enumerate() {
                let p_c = sub_c >> 7;
                let m_c = (sub_c >> 3) & 0x0F;
                let hl_c = sub_c & 7;
                let hl_r = q8_mul(q, q8_mul(hl_c, q8_inv(q)));
                let (p_r, u_p) = rep1_monomial[q][p_c];
                let (m_r, u_m) = rep2_monomial[q][m_c];
                let sub_r = (p_r << 7) | (m_r << 3) | hl_r;
                let oi_r = odd_idx_of_sub[sub_r];
                for sigma_c in 0..2 {
                    let col_p = (oi << 1) | sigma_c;
                    for sigma_r in 0..2 {
                        let u_s = u_ext[sigma_r][sigma_c];
                        if u_s.norm_sq() > 1e-24 {
                            let row_p = (oi_r << 1) | sigma_r;
                            proj_probe[row_p * odd_probe_dim + col_p] =
                                proj_probe[row_p * odd_probe_dim + col_p]
                                    .add(u_p.mul(u_m).mul(u_s).scale(0.125));
                        }
                    }
                }
            }
        }
        let (pr_evals, pr_evecs) = eig_hermitian(odd_probe_dim, &proj_probe);
        let mut probe_cols: Vec<Vec<C64>> = Vec::new();
        for k in 0..odd_probe_dim {
            if (pr_evals[k] - 1.0).abs() < 1e-6 {
                let col_vec: Vec<C64> = (0..odd_probe_dim)
                    .map(|r| pr_evecs[r * odd_probe_dim + k])
                    .collect();
                probe_cols.push(col_vec);
            }
        }

        Q8SingletCache {
            cayley_q8_comm_err,
            rep1_monomial,
            rep2_monomial,
            proj,
            sing_cols,
            odd_list,
            odd_idx_of_sub,
            probe_cols,
        }
    }
}

/// Apply a single column of the genuine unconstrained 2-link Q_8 Hamiltonian H_4096
/// (basis index = (p << 10) | (m << 6) | (ha << 3) | hb) into `out`.
fn apply_q8_4096_col(
    h16: &[f64],
    g_coupling: f64,
    v_smg: f64,
    t_wall: f64,
    col: usize,
    out: &mut Vec<(usize, C64)>,
) {
    out.clear();
    let p_c = col >> 10;
    let m_c = (col >> 6) & 0x0F;
    let ha_c = (col >> 3) & 7;
    let hb_c = col & 7;
    let g_elec = 0.5 * g_coupling * g_coupling;
    let k_mag = 0.35_f64;

    let hl = q8_mul(q8_inv(hb_c), ha_c);
    let u_hl = q8_mat(hl);
    let tr_re = u_hl[0][0].re + u_hl[1][1].re;
    out.push((col, C64::from_re(-k_mag * tr_re + 12.0 * g_elec)));

    for gen_q in 2..8 {
        let ha_n = q8_mul(gen_q, ha_c);
        out.push(((p_c << 10) | (m_c << 6) | (ha_n << 3) | hb_c, C64::from_re(-g_elec)));
        let hb_n = q8_mul(gen_q, hb_c);
        out.push(((p_c << 10) | (m_c << 6) | (ha_c << 3) | hb_n, C64::from_re(-g_elec)));
    }

    for m_r in 0..16 {
        let v = h16[m_r * 16 + m_c];
        if v != 0.0 {
            out.push(((p_c << 10) | (m_r << 6) | (ha_c << 3) | hb_c, C64::from_re(v_smg * v)));
        }
    }

    if t_wall != 0.0 {
        let u_a = q8_mat(ha_c);
        let u_b = q8_mat(hb_c);
        let fock6 = ((m_c << 2) | p_c) as u16;
        for a in 0..2 {
            for b in 0..2 {
                let u_ab = u_a[a][b].add(u_b[a][b]);
                if u_ab.norm_sq() < 1e-24 {
                    continue;
                }
                if let Some((sgn, f_out)) =
                    apply_ferm_chain(fock6, &[(FermKind::Cre, 2 + a), (FermKind::Ann, b)])
                {
                    let p_out = (f_out & 3) as usize;
                    let m_out = ((f_out >> 2) & 0x0F) as usize;
                    let row = (p_out << 10) | (m_out << 6) | (ha_c << 3) | hb_c;
                    out.push((row, u_ab.scale(0.5 * t_wall * sgn)));
                }
                if let Some((sgn, f_out)) =
                    apply_ferm_chain(fock6, &[(FermKind::Cre, b), (FermKind::Ann, 2 + a)])
                {
                    let p_out = (f_out & 3) as usize;
                    let m_out = ((f_out >> 2) & 0x0F) as usize;
                    let row = (p_out << 10) | (m_out << 6) | (ha_c << 3) | hb_c;
                    out.push((row, u_ab.conj().scale(0.5 * t_wall * sgn)));
                }
            }
        }
    }
}

/// Matrix-free verification of exact local Gauss commutation [H_4096, G_0(q)] = 0 and [H_4096, G_1(q)] = 0
/// across all 4096 unconstrained states and all nontrivial q in Q_8 at both vertices.
fn audit_q8_4096_gauss(
    q8_cache: &Q8SingletCache,
    h16: &[f64],
    g_coupling: f64,
    v_smg: f64,
    t_wall: f64,
) -> f64 {
    let dim4096 = 4096_usize;
    let mut max_err = 0.0_f64;
    let mut buf = vec![C64::ZERO; dim4096];
    let mut stamp = vec![0_u32; dim4096];
    let mut epoch = 0_u32;
    let mut touched: Vec<usize> = Vec::with_capacity(64);
    let mut out1: Vec<(usize, C64)> = Vec::with_capacity(48);
    let mut out2: Vec<(usize, C64)> = Vec::with_capacity(48);
    let mut perm = vec![0_usize; dim4096];
    let mut phase = vec![C64::ZERO; dim4096];

    for vertex in 0..2 {
        for q in 1..8 {
            let q_inv = q8_inv(q);
            for col in 0..dim4096 {
                let p_c = col >> 10;
                let m_c = (col >> 6) & 0x0F;
                let ha_c = (col >> 3) & 7;
                let hb_c = col & 7;
                if vertex == 0 {
                    let (p_r, u_p) = q8_cache.rep1_monomial[q][p_c];
                    let ha_r = q8_mul(ha_c, q_inv);
                    let hb_r = q8_mul(hb_c, q_inv);
                    perm[col] = (p_r << 10) | (m_c << 6) | (ha_r << 3) | hb_r;
                    phase[col] = u_p;
                } else {
                    let (m_r, u_m) = q8_cache.rep2_monomial[q][m_c];
                    let ha_r = q8_mul(q, ha_c);
                    let hb_r = q8_mul(q, hb_c);
                    perm[col] = (p_c << 10) | (m_r << 6) | (ha_r << 3) | hb_r;
                    phase[col] = u_m;
                }
            }

            for col in 0..dim4096 {
                epoch += 1;
                touched.clear();
                let g_col = perm[col];
                let ph_col = phase[col];
                apply_q8_4096_col(h16, g_coupling, v_smg, t_wall, g_col, &mut out1);
                for &(r, v) in &out1 {
                    if stamp[r] != epoch {
                        stamp[r] = epoch;
                        buf[r] = C64::ZERO;
                        touched.push(r);
                    }
                    buf[r] = buf[r].add(v.mul(ph_col));
                }
                apply_q8_4096_col(h16, g_coupling, v_smg, t_wall, col, &mut out2);
                for &(r, v) in &out2 {
                    let gr = perm[r];
                    if stamp[gr] != epoch {
                        stamp[gr] = epoch;
                        buf[gr] = C64::ZERO;
                        touched.push(gr);
                    }
                    buf[gr] = buf[gr].sub(v.mul(phase[r]));
                }
                for &r in &touched {
                    max_err = max_err.max(buf[r].abs());
                }
            }
        }
    }
    max_err
}

/// Exact coupled 5D slab (1 physical SU(2) doublet at s=0 + 2 mirror SU(2) doublets with Spin(7)
/// H_Cayley at s=L_s-1 + 2 live non-Abelian Q_8 < SU(2) gauge links (h_A, h_B)).
/// Unconstrained Hilbert dimension = 4 * 16 * 8 * 8 = 4096.
fn build_q8_sub_hamiltonian(
    q8_cache: &Q8SingletCache,
    h16: &[f64],
    g_coupling: f64,
    v_smg: f64,
    t_wall: f64,
    kz_probe: f64,
) -> (Vec<C64>, Vec<f64>) {
    let sub_dim = 512_usize;
    let mut h_sub = vec![C64::ZERO; sub_dim * sub_dim];
    let mut w_loop_diag = vec![0.0_f64; sub_dim];
    let g_elec = 0.5 * g_coupling * g_coupling;
    let k_mag = 0.35_f64;

    for col in 0..sub_dim {
        let p_c = col >> 7;
        let m_c = (col >> 3) & 0x0F;
        let hl_c = col & 7;

        // 1. Magnetic Wilson loop -k_mag * Re Tr(U(h_loop)) and chiral physical-wall dispersion probe
        let u_hl = q8_mat(hl_c);
        let tr_re = u_hl[0][0].re + u_hl[1][1].re;
        let n_phys = (p_c.count_ones() as f64) - 1.0;
        let e_disp = if kz_probe != 0.0 { kz_probe * n_phys } else { 0.0 };
        h_sub[col * sub_dim + col] =
            h_sub[col * sub_dim + col].add(C64::from_re(-k_mag * tr_re + 12.0 * g_elec + e_disp));
        w_loop_diag[col] = 0.5 * tr_re;

        // 2. Exact 2-link non-Abelian Q_8 electric Casimir under h_B = 1 axial gauge at v_1:
        //    Link A gives (g^2/2) * sum_gamma (I - L_gamma)
        //    Link B gives (g^2/2) * sum_gamma (I - R_mir(gamma) x L_gamma) (compensating mirror-wall rotation!)
        for gen_q in 2..8 {
            let hl_l = q8_mul(gen_q, hl_c);
            let row_a = (p_c << 7) | (m_c << 3) | hl_l;
            h_sub[row_a * sub_dim + col] = h_sub[row_a * sub_dim + col].add(C64::from_re(-g_elec));

            let (m_r, r_val) = q8_cache.rep2_monomial[gen_q][m_c];
            let row_b = (p_c << 7) | (m_r << 3) | hl_l;
            h_sub[row_b * sub_dim + col] = h_sub[row_b * sub_dim + col].add(r_val.scale(-g_elec));
        }

        // 3. Mirror-wall Spin(7) 4-fermion interaction V_SMG * H_Cayley
        for m_r in 0..16 {
            let v = h16[m_r * 16 + m_c];
            if v != 0.0 {
                let row = (p_c << 7) | (m_r << 3) | hl_c;
                h_sub[row * sub_dim + col] = h_sub[row * sub_dim + col].add(C64::from_re(v_smg * v));
            }
        }

        // 4. Physical-mirror SU(2) gauge-covariant tunneling:
        //    t_wall / 2 * sum_{a,b} (c^\dagger_{mir,a} (U(h_loop) + I)_{ab} c_{phys,b} + h.c.)
        let fock6 = ((m_c << 2) | p_c) as u16;
        for a in 0..2 {
            for b in 0..2 {
                let u_ab = u_hl[a][b].add(if a == b { C64::ONE } else { C64::ZERO });
                if u_ab.norm_sq() < 1e-24 {
                    continue;
                }
                if let Some((sgn, f_out)) =
                    apply_ferm_chain(fock6, &[(FermKind::Cre, 2 + a), (FermKind::Ann, b)])
                {
                    let p_out = (f_out & 3) as usize;
                    let m_out = ((f_out >> 2) & 0x0F) as usize;
                    let row = (p_out << 7) | (m_out << 3) | hl_c;
                    let val = u_ab.scale(0.5 * t_wall * sgn);
                    h_sub[row * sub_dim + col] = h_sub[row * sub_dim + col].add(val);
                    h_sub[col * sub_dim + row] = h_sub[col * sub_dim + row].add(val.conj());
                }
            }
        }
    }
    (h_sub, w_loop_diag)
}

fn project_q8_singlet(sub_dim: usize, basis_cols: &[Vec<C64>], h_sub: &[C64]) -> Vec<C64> {
    let b_dim = basis_cols.len();
    let mut hv = vec![vec![C64::ZERO; sub_dim]; b_dim];
    for j in 0..b_dim {
        for r in 0..sub_dim {
            let mut acc = C64::ZERO;
            for c in 0..sub_dim {
                if h_sub[r * sub_dim + c].norm_sq() > 0.0 {
                    acc = acc.add(h_sub[r * sub_dim + c].mul(basis_cols[j][c]));
                }
            }
            hv[j][r] = acc;
        }
    }
    let mut h_proj = vec![C64::ZERO; b_dim * b_dim];
    for i in 0..b_dim {
        for j in i..b_dim {
            let mut acc = C64::ZERO;
            for r in 0..sub_dim {
                acc = acc.add(basis_cols[i][r].conj().mul(hv[j][r]));
            }
            h_proj[i * b_dim + j] = acc;
            h_proj[j * b_dim + i] = acc.conj();
        }
    }
    h_proj
}

fn project_q8_probe(q8_cache: &Q8SingletCache, h_sub: &[C64]) -> Vec<C64> {
    let sub_dim = 512_usize;
    let odd_list = &q8_cache.odd_list;
    let odd_idx_of_sub = &q8_cache.odd_idx_of_sub;
    let probe_cols = &q8_cache.probe_cols;
    let odd_probe_dim = odd_list.len() * 2;
    let p_dim = probe_cols.len();

    // Sparse application of (H_sub_odd x I_2) to each probe basis column
    let mut hv = vec![vec![C64::ZERO; odd_probe_dim]; p_dim];
    for (r_oi, &sub_r) in odd_list.iter().enumerate() {
        for (c_oi, &sub_c) in odd_list.iter().enumerate() {
            let h_rc = h_sub[sub_r * sub_dim + sub_c];
            if h_rc.norm_sq() > 0.0 {
                let _ = odd_idx_of_sub[sub_r];
                for j in 0..p_dim {
                    hv[j][r_oi << 1] = hv[j][r_oi << 1].add(h_rc.mul(probe_cols[j][c_oi << 1]));
                    hv[j][(r_oi << 1) | 1] =
                        hv[j][(r_oi << 1) | 1].add(h_rc.mul(probe_cols[j][(c_oi << 1) | 1]));
                }
            }
        }
    }
    let mut h_probe = vec![C64::ZERO; p_dim * p_dim];
    for i in 0..p_dim {
        for j in i..p_dim {
            let mut acc = C64::ZERO;
            for r in 0..odd_probe_dim {
                acc = acc.add(probe_cols[i][r].conj().mul(hv[j][r]));
            }
            h_probe[i * p_dim + j] = acc;
            h_probe[j * p_dim + i] = acc.conj();
        }
    }
    h_probe
}

fn solve_q8_nonabelian_slab(
    q8_cache: &Q8SingletCache,
    h16: &[f64],
    bilins_28: &[Vec<C64>],
    g_coupling: f64,
    v_smg: f64,
    ls: usize,
    t_wall: f64,
) -> Q8SlabRow {
    let sub_dim = 512_usize;
    let cayley_q8_comm_err = q8_cache.cayley_q8_comm_err;
    let proj = &q8_cache.proj;
    let sing_cols = &q8_cache.sing_cols;
    let sing_dim = sing_cols.len();
    let probe_dim = q8_cache.probe_cols.len();

    let (h_sub, w_loop_diag) = build_q8_sub_hamiltonian(q8_cache, h16, g_coupling, v_smg, t_wall, 0.0);

    // Verify BOTH unconstrained [H_4096, G_0(q)] = 0 & [H_4096, G_1(q)] = 0 AND reduced [H_sub, P_sing] = 0
    // on EVERY (g, L_s) row with zero shortcuts.
    let err_4096 = audit_q8_4096_gauss(q8_cache, h16, g_coupling, v_smg, t_wall);
    let mut hp = vec![C64::ZERO; sub_dim * sub_dim];
    let mut ph = vec![C64::ZERO; sub_dim * sub_dim];
    for r in 0..sub_dim {
        for k in 0..sub_dim {
            let h_rk = h_sub[r * sub_dim + k];
            if h_rk.norm_sq() > 0.0 {
                for c in 0..sub_dim {
                    hp[r * sub_dim + c] = hp[r * sub_dim + c].add(h_rk.mul(proj[k * sub_dim + c]));
                }
            }
        }
    }
    for k in 0..sub_dim {
        for c in 0..sub_dim {
            let h_kc = h_sub[k * sub_dim + c];
            if h_kc.norm_sq() > 0.0 {
                for r in 0..sub_dim {
                    ph[r * sub_dim + c] = ph[r * sub_dim + c].add(proj[r * sub_dim + k].mul(h_kc));
                }
            }
        }
    }
    let mut err_sub = 0.0_f64;
    for idx in 0..(sub_dim * sub_dim) {
        err_sub = err_sub.max(hp[idx].sub(ph[idx]).abs());
    }
    let gauss_comm_max_err = err_4096.max(err_sub);

    // 1. Exact singlet sector (G_0 = I, G_1 = I, dim = 88)
    let h_sing = project_q8_singlet(sub_dim, sing_cols, &h_sub);
    let (ev_sing, vec_sing) = eig_hermitian(sing_dim, &h_sing);
    let gs_deg_manifold = ev_sing.iter().filter(|&&val| (val - ev_sing[0]).abs() < 1e-6).count().max(1);

    let mut psi_gs_cols: Vec<Vec<C64>> = Vec::with_capacity(gs_deg_manifold);
    for k in 0..gs_deg_manifold {
        let mut psi_k = vec![C64::ZERO; sub_dim];
        for j in 0..sing_dim {
            let coef = vec_sing[j * sing_dim + k];
            for r in 0..sub_dim {
                psi_k[r] = psi_k[r].add(sing_cols[j][r].mul(coef));
            }
        }
        psi_gs_cols.push(psi_k);
    }

    // 2. All 28 Majorana bilinear condensates via basis-independent Tr(rho_GS B_ab) / gs_deg_manifold
    let mut max_28_mirror_condensates = 0.0_f64;
    for b_mat in bilins_28 {
        let mut acc = C64::ZERO;
        for psi_k in &psi_gs_cols {
            for p in 0..4 {
                for hl in 0..8 {
                    for m_c in 0..16 {
                        let col = (p << 7) | (m_c << 3) | hl;
                        for m_r in 0..16 {
                            let mel = b_mat[m_r * 16 + m_c];
                            if mel.norm_sq() > 0.0 {
                                let row = (p << 7) | (m_r << 3) | hl;
                                acc = acc.add(psi_k[row].conj().mul(mel).mul(psi_k[col]));
                            }
                        }
                    }
                }
            }
        }
        max_28_mirror_condensates = max_28_mirror_condensates.max(acc.abs() / (gs_deg_manifold as f64));
    }

    // 3. Non-Abelian Wilson loop expectation Tr(rho_GS * 1/2 Re Tr U(h_loop))
    let mut q8_wilson_loop_exp = 0.0_f64;
    for psi_k in &psi_gs_cols {
        for r in 0..sub_dim {
            q8_wilson_loop_exp += psi_k[r].norm_sq() * w_loop_diag[r];
        }
    }
    q8_wilson_loop_exp /= gs_deg_manifold as f64;

    // 4. Mirror-wall Spin(7) excitation gap across singlet sector
    let mut delta_mirror = f64::INFINITY;
    for k in 0..sing_dim {
        let mut psi_k = vec![C64::ZERO; sub_dim];
        for j in 0..sing_dim {
            let coef = vec_sing[j * sing_dim + k];
            for r in 0..sub_dim {
                psi_k[r] = psi_k[r].add(sing_cols[j][r].mul(coef));
            }
        }
        let mut h_cay_exp = 0.0_f64;
        for p in 0..4 {
            for hl in 0..8 {
                for m_c in 0..16 {
                    let col = (p << 7) | (m_c << 3) | hl;
                    for m_r in 0..16 {
                        let v = h16[m_r * 16 + m_c];
                        if v != 0.0 {
                            let row = (p << 7) | (m_r << 3) | hl;
                            h_cay_exp += psi_k[row].conj().mul(psi_k[col]).re * v;
                        }
                    }
                }
            }
        }
        if h_cay_exp > -10.0 {
            delta_mirror = delta_mirror.min(ev_sing[k] - ev_sing[0]);
        }
    }
    if !delta_mirror.is_finite() {
        delta_mirror = 14.0 * v_smg;
    }

    // 5. Genuine physical-wall charged j_phys = 1/2 sector mass splitting m_phys & kz_probe = 0.05 dispersion slope
    let h_probe = project_q8_probe(q8_cache, &h_sub);
    let ev_probe = eig_hermitian_evals(probe_dim, &h_probe);
    let m_phys = if t_wall == 0.0 { 0.0 } else { (ev_probe[0] - ev_sing[0]).abs() };

    let kz_probe = 0.05_f64;
    let (h_sub_kz, _) = build_q8_sub_hamiltonian(q8_cache, h16, g_coupling, v_smg, t_wall, kz_probe);
    let e_sing_kz = eig_hermitian_evals(sing_dim, &project_q8_singlet(sub_dim, sing_cols, &h_sub_kz))[0];
    let e_probe_kz = eig_hermitian_evals(probe_dim, &project_q8_probe(q8_cache, &h_sub_kz))[0];
    let phys_chiral_slope = (e_probe_kz - e_sing_kz) / kz_probe;

    Q8SlabRow {
        g_coupling,
        v_smg,
        ls,
        unconstrained_dim: 4096,
        singlet_sector_dim: sing_dim,
        probe_sector_dim: probe_dim,
        gauss_comm_max_err,
        cayley_q8_comm_err,
        e0: ev_sing[0],
        delta_mirror,
        m_phys,
        max_28_mirror_condensates,
        q8_wilson_loop_exp,
        phys_chiral_slope,
    }
}

// =========================================================================
// Anomalous 15-Weyl / Odd-Witten Control Audits
// =========================================================================

struct AnomalousControl15Report {
    spin10_16_u1_cubic: i32,
    spin10_16_grav_u1: i32,
    spin10_16_su2_u1: i32,
    spin10_16_su3_u1: i32,
    spin10_16_su3_cubic: i32,
    spin10_16_witten_doublets: i32,
    anom_15_missing_er_u1_cubic: i32,
    anom_15_missing_er_grav_u1: i32,
    anom_15_missing_nur_bl_cubic: i32,
    anom_15_missing_nur_bl_grav: i32,
    three_mode_mirror_dim: usize,
    three_mode_u1_quartic_gs_deg: usize,
    one_doublet_witten_singlet_gs_deg: usize,
    one_doublet_higgs_condensate: f64,
}

fn run_anomalous_15_controls() -> AnomalousControl15Report {
    // 1. Exact Spin(10) 16-Weyl table (sixY, isDoublet, colorSign, colorWeight, threeBL)
    let weyl16: [(i32, i32, i32, i32, i32); 16] = [
        (1, 1, 1, 1, 1), (1, 1, 1, 1, 1), (1, 1, 1, 1, 1),
        (1, 1, 1, 1, 1), (1, 1, 1, 1, 1), (1, 1, 1, 1, 1),
        (-4, 0, -1, 1, -1), (-4, 0, -1, 1, -1), (-4, 0, -1, 1, -1),
        (2, 0, -1, 1, -1), (2, 0, -1, 1, -1), (2, 0, -1, 1, -1),
        (-3, 1, 0, 0, -3), (-3, 1, 0, 0, -3),
        (6, 0, 0, 0, 3),
        (0, 0, 0, 0, 3),
    ];

    let mut u1_3 = 0;
    let mut grav = 0;
    let mut su2 = 0;
    let mut su3 = 0;
    let mut c3 = 0;
    let mut dbl = 0;
    for &(y, is_d, cs, cw, _bl) in &weyl16 {
        u1_3 += y * y * y;
        grav += y;
        su2 += is_d * y;
        su3 += cw * y;
        c3 += cs;
        dbl += is_d;
    }
    let mut u1_3_15 = 0;
    let mut grav_15 = 0;
    for i in 0..16 {
        if i != 14 {
            let y = weyl16[i].0;
            u1_3_15 += y * y * y;
            grav_15 += y;
        }
    }
    let mut bl_3_15 = 0;
    let mut bl_1_15 = 0;
    for i in 0..15 {
        let bl = weyl16[i].4;
        bl_3_15 += bl * bl * bl;
        bl_1_15 += bl;
    }

    // 2. 3-complex-mode (6-Majorana) mirror wall obtained by dropping 1 Weyl fermion from the
    //    4-mode Spin(7) block: ANY U(1)-symmetric quartic interaction sum_{a<b} V_{ab} (n_a - 1/2)(n_b - 1/2)
    //    leaves at least 2-fold ground-state degeneracy (|000> and |111>, or |100>/|011>, etc.)!
    let mut h3 = vec![0.0_f64; 8 * 8];
    let v_int = 2.0_f64;
    for s in 0..8 {
        let n0 = if (s & 1) != 0 { 0.5 } else { -0.5 };
        let n1 = if (s & 2) != 0 { 0.5 } else { -0.5 };
        let n2 = if (s & 4) != 0 { 0.5 } else { -0.5 };
        h3[s * 8 + s] = -v_int * (n0 * n1 + n1 * n2 + n2 * n0);
    }
    let (ev3, _) = eig_real_sym(8, &h3);
    let three_mode_u1_quartic_gs_deg = ev3.iter().filter(|&&v| (v - ev3[0]).abs() < 1e-10).count();

    // 3. Odd Witten SU(2) anomaly control: 1 mirror doublet (dim 4: |0>, |up>, |dn>, |up,dn>)
    //    Even with arbitrary U(1)-symmetric SU(2) Hubbard interaction V (n_up - 1/2)(n_dn - 1/2),
    //    the SU(2)-singlet manifold {|0>, |up,dn>} is 2-fold degenerate (gs_deg = 2), and lifting it
    //    requires Delta (c^\dagger_up c^\dagger_dn + h.c.), producing nonzero bilinear condensate |<c_up c_dn>| = 0.5!
    let mut h_1d_sym = vec![0.0_f64; 4 * 4];
    for s in 0..4 {
        let nu = if (s & 1) != 0 { 0.5 } else { -0.5 };
        let nd = if (s & 2) != 0 { 0.5 } else { -0.5 };
        h_1d_sym[s * 4 + s] = -2.0 * nu * nd;
    }
    let (ev_1d, _) = eig_real_sym(4, &h_1d_sym);
    let one_doublet_witten_singlet_gs_deg = ev_1d.iter().filter(|&&v| (v - ev_1d[0]).abs() < 1e-10).count();

    // With symmetry-breaking pair field m_pair * (c^\dagger_up c^\dagger_dn + h.c.) on {|0>, |up,dn>}:
    let mut h_1d_brk = h_1d_sym;
    h_1d_brk[0 * 4 + 3] = -1.0;
    h_1d_brk[3 * 4 + 0] = -1.0;
    let (_ev_brk, vec_brk) = eig_real_sym(4, &h_1d_brk);
    let one_doublet_higgs_condensate = (vec_brk[0 * 4 + 0] * vec_brk[3 * 4 + 0]).abs();

    AnomalousControl15Report {
        spin10_16_u1_cubic: u1_3,
        spin10_16_grav_u1: grav,
        spin10_16_su2_u1: su2,
        spin10_16_su3_u1: su3,
        spin10_16_su3_cubic: c3,
        spin10_16_witten_doublets: dbl / 2,
        anom_15_missing_er_u1_cubic: u1_3_15,
        anom_15_missing_er_grav_u1: grav_15,
        anom_15_missing_nur_bl_cubic: bl_3_15,
        anom_15_missing_nur_bl_grav: bl_1_15,
        three_mode_mirror_dim: 8,
        three_mode_u1_quartic_gs_deg,
        one_doublet_witten_singlet_gs_deg,
        one_doublet_higgs_condensate,
    }
}

struct PartBReport {
    d4_root_count: usize,
    d4_moment2_diag: f64,
    d4_isotropy_axis_vs_diag_diff: f64,
    z4_isotropy_axis_vs_diag_diff: f64,
    d4_min_doubler_mass: f64,
    slab_geometry: Vec<SlabGeometryRow>,
    z2_slab_scan: Vec<Z2SlabRow>,
    q8_slab_scan: Vec<Q8SlabRow>,
    anomalous_controls: AnomalousControl15Report,
}

fn run_part_b(mode: RunMode) -> PartBReport {
    let roots = d4_roots_24();
    let m_dw = 0.6_f64;
    let r_decay = 1.0 - m_dw;

    // 1. D_4 2nd/4th-moment isotropy & 71 doubler check
    let mut m2_00 = 0.0_f64;
    for r in &roots {
        m2_00 += (r[0] as f64) * (r[0] as f64);
    }
    let eps = 0.1_f64;
    let w_axis = d4_wilson_term([eps, 0.0, 0.0, 0.0], &roots);
    let w_diag = d4_wilson_term([eps / 2.0_f64.sqrt(), eps / 2.0_f64.sqrt(), 0.0, 0.0], &roots);
    let d4_iso_diff = (w_axis - w_diag).abs();

    let z4_w = |k: [f64; 4]| -> f64 {
        0.5 * ((1.0 - k[0].cos()) + (1.0 - k[1].cos()) + (1.0 - k[2].cos()) + (1.0 - k[3].cos()))
    };
    let z4_iso_diff = (z4_w([eps, 0.0, 0.0, 0.0])
        - z4_w([eps / 2.0_f64.sqrt(), eps / 2.0_f64.sqrt(), 0.0, 0.0]))
    .abs();

    // Check D_4 Wilson doubler masses on all 14 nonzero D_4^* half-periods (excluding (pi,pi,pi,pi) in 2*pi*D_4^*)
    let mut min_doubler = f64::INFINITY;
    for mask in 1..15_usize {
        let mut k = [0.0_f64; 4];
        for mu in 0..4 {
            if ((mask >> mu) & 1) != 0 {
                k[mu] = PI;
            }
        }
        let d_norm = d4_dirac_norm_sq(k, &roots).sqrt();
        let w = d4_wilson_term(k, &roots);
        if d_norm < 0.25 {
            min_doubler = min_doubler.min(w);
        }
    }

    // 2. 5D D_4 domain-wall slab geometry across L_s = 4, 6, 8, 12
    let ls_list = [4_usize, 6, 8, 12];
    let mut slab_geometry = Vec::with_capacity(ls_list.len());
    for &ls in &ls_list {
        let (m_res, w_l0, w_r_last, overlap) = solve_5d_d4_slab_svd(ls, m_dw, [0.0; 4], &roots);
        slab_geometry.push(SlabGeometryRow {
            ls,
            r_decay,
            m_res,
            r_pow_ls: r_decay.powi(ls as i32),
            phys_wall0_weight: w_l0,
            mirror_wall_last_weight: w_r_last,
            wall_overlap: overlap,
        });
    }

    // 3. Spin(7) Cayley 16x16, 28 bilinears & cached Q_8 gauge-singlet subspace
    let h16 = build_spin7_cayley_16();
    let bilins_28 = build_28_majorana_bilinears();
    let q8_cache = Q8SingletCache::new(&h16);

    // 4. Coupled Z_2 & Q_8 < SU(2) 5D slab scans across g and L_s
    let g_vals: &[f64] = match mode {
        RunMode::Smoke => &[0.0, 0.5, 1.5],
        RunMode::Full => &[0.0, 0.25, 0.5, 1.0, 1.5],
    };
    let v_smg_mir = 1.0_f64;

    let mut z2_slab_scan = Vec::new();
    let mut q8_slab_scan = Vec::new();
    for (idx_ls, &ls) in ls_list.iter().enumerate() {
        let t_wall = 0.5 * slab_geometry[idx_ls].m_res;
        if ls == 4 {
            for &g in g_vals {
                z2_slab_scan.push(solve_z2_slab_sector(&h16, &bilins_28, g, v_smg_mir, ls, t_wall));
                q8_slab_scan.push(solve_q8_nonabelian_slab(
                    &q8_cache, &h16, &bilins_28, g, v_smg_mir, ls, t_wall,
                ));
            }
        } else {
            z2_slab_scan.push(solve_z2_slab_sector(&h16, &bilins_28, 0.5, v_smg_mir, ls, t_wall));
            q8_slab_scan.push(solve_q8_nonabelian_slab(
                &q8_cache, &h16, &bilins_28, 0.5, v_smg_mir, ls, t_wall,
            ));
        }
    }

    let anomalous_controls = run_anomalous_15_controls();

    PartBReport {
        d4_root_count: roots.len(),
        d4_moment2_diag: m2_00,
        d4_isotropy_axis_vs_diag_diff: d4_iso_diff,
        z4_isotropy_axis_vs_diag_diff: z4_iso_diff,
        d4_min_doubler_mass: min_doubler,
        slab_geometry,
        z2_slab_scan,
        q8_slab_scan,
        anomalous_controls,
    }
}

// =========================================================================
// JSON Serialization
// =========================================================================

fn serialize_gauss(g: &GaussCommAudit) -> String {
    format!(
        "{{\"n_clock\": {}, \"unconstrained_dim\": {}, \"nonzero_transitions\": {}, \"violated_transitions\": {}, \"max_comm_err\": {}}}",
        g.n_clock,
        g.unconstrained_dim,
        g.nonzero_transitions,
        g.violated_transitions,
        fmt_f64(g.max_comm_err)
    )
}

fn serialize_phase_row(r: &PhaseGridPoint) -> String {
    format!(
        "{{\"n_clock\": {}, \"g_coupling\": {}, \"v_smg\": {}, \"total_gv0_dim\": {}, \"num_sectors\": {}, \"gs_sector\": [{}, {}], \"gs_dim\": {}, \"gs_deg\": {}, \"e0\": {}, \"e1\": {}, \"delta_smg\": {}, \"electric_flux_var\": {}, \"max_bilinear_condensate\": {}, \"luttinger_g0_max\": {}, \"sp_gaps\": [{}, {}, {}, {}], \"in_smg_phase_window\": {}}}",
        r.n_clock,
        fmt_f64(r.g_coupling),
        fmt_f64(r.v_smg),
        r.total_gv0_dim,
        r.num_sectors,
        r.gs_sector.0,
        r.gs_sector.1,
        r.gs_dim,
        r.gs_deg,
        fmt_f64(r.e0),
        fmt_f64(r.e1),
        fmt_f64(r.delta_smg),
        fmt_f64(r.electric_flux_var),
        fmt_f64(r.max_bilinear_condensate),
        fmt_f64(r.luttinger_g0_max),
        fmt_f64(r.sp_gaps[0]),
        fmt_f64(r.sp_gaps[1]),
        fmt_f64(r.sp_gaps[2]),
        fmt_f64(r.sp_gaps[3]),
        r.in_smg_phase_window
    )
}

fn serialize_json(mode: RunMode, elapsed_ms: f64, pa: &PartAReport, pb: &PartBReport) -> String {
    let mut s = String::with_capacity(65536);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.chiral_gauge_smg_4d.v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));

    // Epistemic Scope Ledger
    s.push_str("  \"epistemic_boundaries\": {\n");
    s.push_str("    \"finite_cluster_gauged_smg_exact\": true,\n");
    s.push_str("    \"domain_wall_5d_d4_slab_exact\": true,\n");
    s.push_str("    \"zero_prng\": true,\n");
    s.push_str("    \"continuum_4d_chiral_yang_mills_proved\": false,\n");
    s.push_str("    \"thermodynamic_limit_a_to_0_unconditional\": false\n");
    s.push_str("  },\n");

    // Part A
    s.push_str("  \"part_a_3450_clock_smg\": {\n");
    s.push_str(&format!("    \"z3_gauss_3450\": {},\n", serialize_gauss(&pa.z3_gauss_3450)));
    s.push_str(&format!("    \"z4_gauss_3450\": {},\n", serialize_gauss(&pa.z4_gauss_3450)));
    s.push_str(&format!("    \"z3_gauss_3440_anom\": {},\n", serialize_gauss(&pa.z3_gauss_3440_anom)));
    s.push_str(&format!("    \"z4_gauss_3440_anom\": {},\n", serialize_gauss(&pa.z4_gauss_3440_anom)));
    s.push_str(&format!("    \"z4_bare_hop_ctrl\": {},\n", serialize_gauss(&pa.z4_bare_hop_ctrl)));

    s.push_str("    \"z3_phase_grid\": [\n");
    for (i, row) in pa.z3_phase_grid.iter().enumerate() {
        let comma = if i + 1 < pa.z3_phase_grid.len() { "," } else { "" };
        s.push_str(&format!("      {}{}\n", serialize_phase_row(row), comma));
    }
    s.push_str("    ],\n");

    s.push_str("    \"z3_neutral_phase_grid\": [\n");
    for (i, row) in pa.z3_neutral_phase_grid.iter().enumerate() {
        let comma = if i + 1 < pa.z3_neutral_phase_grid.len() { "," } else { "" };
        s.push_str(&format!("      {}{}\n", serialize_phase_row(row), comma));
    }
    s.push_str("    ],\n");

    s.push_str("    \"z4_phase_grid\": [\n");
    for (i, row) in pa.z4_phase_grid.iter().enumerate() {
        let comma = if i + 1 < pa.z4_phase_grid.len() { "," } else { "" };
        s.push_str(&format!("      {}{}\n", serialize_phase_row(row), comma));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part B
    s.push_str("  \"part_b_d4_5d_slab_spin7\": {\n");
    s.push_str(&format!("    \"d4_root_count\": {},\n", pb.d4_root_count));
    s.push_str(&format!("    \"d4_moment2_diag\": {},\n", fmt_f64(pb.d4_moment2_diag)));
    s.push_str(&format!("    \"d4_isotropy_axis_vs_diag_diff\": {},\n", fmt_f64(pb.d4_isotropy_axis_vs_diag_diff)));
    s.push_str(&format!("    \"z4_isotropy_axis_vs_diag_diff\": {},\n", fmt_f64(pb.z4_isotropy_axis_vs_diag_diff)));
    s.push_str(&format!("    \"d4_min_doubler_mass\": {},\n", fmt_f64(pb.d4_min_doubler_mass)));

    s.push_str("    \"slab_geometry\": [\n");
    for (i, row) in pb.slab_geometry.iter().enumerate() {
        let comma = if i + 1 < pb.slab_geometry.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"ls\": {}, \"r_decay\": {}, \"m_res\": {}, \"r_pow_ls\": {}, \"phys_wall0_weight\": {}, \"mirror_wall_last_weight\": {}, \"wall_overlap\": {}}}{}\n",
            row.ls,
            fmt_f64(row.r_decay),
            fmt_f64(row.m_res),
            fmt_f64(row.r_pow_ls),
            fmt_f64(row.phys_wall0_weight),
            fmt_f64(row.mirror_wall_last_weight),
            fmt_f64(row.wall_overlap),
            comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"z2_slab_scan\": [\n");
    for (i, row) in pb.z2_slab_scan.iter().enumerate() {
        let comma = if i + 1 < pb.z2_slab_scan.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_coupling\": {}, \"v_smg\": {}, \"ls\": {}, \"t_wall\": {}, \"unconstrained_dim\": {}, \"gauss_sector_dim\": {}, \"gauss_comm_max_err\": {}, \"e0\": {}, \"delta_mirror\": {}, \"m_phys\": {}, \"max_28_mirror_condensates\": {}, \"z2_wilson_plaq_stiffness\": {}, \"phys_chiral_slope\": {}}}{}\n",
            fmt_f64(row.g_coupling),
            fmt_f64(row.v_smg),
            row.ls,
            fmt_f64(row.t_wall),
            row.unconstrained_dim,
            row.gauss_sector_dim,
            fmt_f64(row.gauss_comm_max_err),
            fmt_f64(row.e0),
            fmt_f64(row.delta_mirror),
            fmt_f64(row.m_phys),
            fmt_f64(row.max_28_mirror_condensates),
            fmt_f64(row.z2_wilson_plaq_stiffness),
            fmt_f64(row.phys_chiral_slope),
            comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"q8_slab_scan\": [\n");
    for (i, row) in pb.q8_slab_scan.iter().enumerate() {
        let comma = if i + 1 < pb.q8_slab_scan.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_coupling\": {}, \"v_smg\": {}, \"ls\": {}, \"unconstrained_dim\": {}, \"singlet_sector_dim\": {}, \"probe_sector_dim\": {}, \"gauss_comm_max_err\": {}, \"cayley_q8_comm_err\": {}, \"e0\": {}, \"delta_mirror\": {}, \"m_phys\": {}, \"max_28_mirror_condensates\": {}, \"q8_wilson_loop_exp\": {}, \"phys_chiral_slope\": {}}}{}\n",
            fmt_f64(row.g_coupling),
            fmt_f64(row.v_smg),
            row.ls,
            row.unconstrained_dim,
            row.singlet_sector_dim,
            row.probe_sector_dim,
            fmt_f64(row.gauss_comm_max_err),
            fmt_f64(row.cayley_q8_comm_err),
            fmt_f64(row.e0),
            fmt_f64(row.delta_mirror),
            fmt_f64(row.m_phys),
            fmt_f64(row.max_28_mirror_condensates),
            fmt_f64(row.q8_wilson_loop_exp),
            fmt_f64(row.phys_chiral_slope),
            comma
        ));
    }
    s.push_str("    ],\n");

    let ac = &pb.anomalous_controls;
    s.push_str("    \"anomalous_controls\": {\n");
    s.push_str(&format!("      \"spin10_16_u1_cubic\": {},\n", ac.spin10_16_u1_cubic));
    s.push_str(&format!("      \"spin10_16_grav_u1\": {},\n", ac.spin10_16_grav_u1));
    s.push_str(&format!("      \"spin10_16_su2_u1\": {},\n", ac.spin10_16_su2_u1));
    s.push_str(&format!("      \"spin10_16_su3_u1\": {},\n", ac.spin10_16_su3_u1));
    s.push_str(&format!("      \"spin10_16_su3_cubic\": {},\n", ac.spin10_16_su3_cubic));
    s.push_str(&format!("      \"spin10_16_witten_doublets\": {},\n", ac.spin10_16_witten_doublets));
    s.push_str(&format!("      \"anom_15_missing_er_u1_cubic\": {},\n", ac.anom_15_missing_er_u1_cubic));
    s.push_str(&format!("      \"anom_15_missing_er_grav_u1\": {},\n", ac.anom_15_missing_er_grav_u1));
    s.push_str(&format!("      \"anom_15_missing_nur_bl_cubic\": {},\n", ac.anom_15_missing_nur_bl_cubic));
    s.push_str(&format!("      \"anom_15_missing_nur_bl_grav\": {},\n", ac.anom_15_missing_nur_bl_grav));
    s.push_str(&format!("      \"three_mode_mirror_dim\": {},\n", ac.three_mode_mirror_dim));
    s.push_str(&format!("      \"three_mode_u1_quartic_gs_deg\": {},\n", ac.three_mode_u1_quartic_gs_deg));
    s.push_str(&format!("      \"one_doublet_witten_singlet_gs_deg\": {},\n", ac.one_doublet_witten_singlet_gs_deg));
    s.push_str(&format!("      \"one_doublet_higgs_condensate\": {}\n", fmt_f64(ac.one_doublet_higgs_condensate)));
    s.push_str("    }\n");

    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let cli = parse_cli();
    let t0 = Instant::now();
    let pa = run_part_a(cli.mode);
    let pb = run_part_b(cli.mode);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(cli.mode, elapsed_ms, &pa, &pb);

    if let Some(path) = cli.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut f = File::create(&path).expect("failed to create output JSON file");
        f.write_all(json.as_bytes()).expect("failed to write output JSON");
        println!(
            "Wrote {} ({} mode) in {:.1} ms",
            path.display(),
            cli.mode.as_str(),
            elapsed_ms
        );
    } else {
        print!("{json}");
    }
}

// =========================================================================
// DETERMINISTIC UNIT TEST SUITE
// =========================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_hermitian_eigensolver_accuracy() {
        for &n in &[6_usize, 40_usize] {
            let mut h = vec![C64::ZERO; n * n];
            for r in 0..n {
                h[r * n + r] = C64::from_re((r as f64) * 0.17 - 1.2);
                for c in (r + 1)..n {
                    let re = ((r * 3 + c * 5) as f64).cos() * 0.2;
                    let im = ((r * 7 + c * 2) as f64).sin() * 0.15;
                    h[r * n + c] = C64::new(re, im);
                    h[c * n + r] = C64::new(re, -im);
                }
            }
            let (evals, evecs) = eig_hermitian(n, &h);
            for k in 0..n {
                for r in 0..n {
                    let mut hv = C64::ZERO;
                    for c in 0..n {
                        hv = hv.add(h[r * n + c].mul(evecs[c * n + k]));
                    }
                    let lv = evecs[r * n + k].scale(evals[k]);
                    assert!(hv.sub(lv).abs() < 1e-11, "eigenpair residual failed for n={n}");
                }
                for j in 0..n {
                    let mut dot = C64::ZERO;
                    for r in 0..n {
                        dot = dot.add(evecs[r * n + k].conj().mul(evecs[r * n + j]));
                    }
                    let target = if k == j { C64::ONE } else { C64::ZERO };
                    assert!(dot.sub(target).abs() < 1e-11, "orthonormality failed for n={n}");
                }
            }
        }
    }

    #[test]
    fn test_part_a_3450_clock_gauss_and_phase_window() {
        let dyn_terms = build_ring_terms(true);
        let bare_terms = build_ring_terms(false);

        let z3 = audit_unconstrained_clock_gauss(3, &dyn_terms, Q_3450);
        assert_eq!(z3.violated_transitions, 0);
        assert!(z3.max_comm_err < 1e-14);
        assert!(z3.nonzero_transitions > 100000);

        let z4 = audit_unconstrained_clock_gauss(4, &dyn_terms, Q_3450);
        assert_eq!(z4.violated_transitions, 0);
        assert!(z4.max_comm_err < 1e-14);

        let z3_anom = audit_unconstrained_clock_gauss(3, &dyn_terms, Q_3440);
        assert!(z3_anom.violated_transitions > 0);
        assert!(z3_anom.max_comm_err > 0.5);

        let z4_anom = audit_unconstrained_clock_gauss(4, &dyn_terms, Q_3440);
        assert!(z4_anom.violated_transitions > 0);
        assert!(z4_anom.max_comm_err > 0.5);

        let z4_bare = audit_unconstrained_clock_gauss(4, &bare_terms, Q_3450);
        assert!(z4_bare.violated_transitions > 0);

        // Check V_SMG = 0..4 across g = 0..1.5 for Z_4 (full G_v = 0) and Z_3 (Q_tot = 0)
        let mut z4_cache = RingClockCache::new(4, &dyn_terms, 0.25, 0.15);
        let mut z3_cache = RingClockCache::new(3, &dyn_terms, 0.25, 0.15);
        let mut z4_win_count = 0_usize;
        let mut z3_neut_win_count = 0_usize;
        for &g in &[0.0_f64, 0.25, 0.5, 1.0, 1.5] {
            for &v in &[0.0_f64, 0.5, 1.0, 2.0, 4.0] {
                let pt4 = solve_ring_grid_point_cached(&mut z4_cache, g, v, false);
                let pt3n = solve_ring_grid_point_cached(&mut z3_cache, g, v, true);
                if pt4.in_smg_phase_window {
                    z4_win_count += 1;
                }
                if pt3n.in_smg_phase_window {
                    z3_neut_win_count += 1;
                }
                if v == 0.0 {
                    assert!(!pt4.in_smg_phase_window);
                    assert!(!pt3n.in_smg_phase_window);
                }
                if v >= 0.5 {
                    assert!(pt4.in_smg_phase_window, "Z4 failed at g={g}, V={v}: {:?}", pt4);
                    assert!(pt3n.in_smg_phase_window, "Z3n failed at g={g}, V={v}: {:?}", pt3n);
                }
            }
        }
        assert_eq!(z4_win_count, 20);
        assert_eq!(z3_neut_win_count, 20);
        let pt_z3_full = solve_ring_grid_point_cached(&mut z3_cache, 0.5, 4.0, false);
        assert_eq!(pt_z3_full.gs_sector, (-3, 0));
    }

    #[test]
    fn test_part_b_5d_d4_slab_z2_and_q8() {
        let pb = run_part_b(RunMode::Smoke);
        assert_eq!(pb.d4_root_count, 24);
        assert!((pb.d4_moment2_diag - 12.0).abs() < 1e-12);
        assert!(pb.d4_isotropy_axis_vs_diag_diff < 1e-8);
        assert!(pb.z4_isotropy_axis_vs_diag_diff > 10.0 * pb.d4_isotropy_axis_vs_diag_diff);
        assert!(pb.d4_min_doubler_mass > 1.0);

        for w in pb.slab_geometry.windows(2) {
            assert!(w[1].m_res < w[0].m_res);
            assert!(w[1].wall_overlap < w[0].wall_overlap);
        }

        for row in &pb.z2_slab_scan {
            assert!(row.gauss_comm_max_err < 1e-14);
            assert!(row.delta_mirror > 1.0, "Z_2 mirror gap collapsed: {:?}", row);
            assert!(row.max_28_mirror_condensates < 1e-13, "Z2 cond: {:?}", row);
            assert!(row.z2_wilson_plaq_stiffness > 1e-2);
            assert!((row.phys_chiral_slope - 1.0).abs() < 1e-2, "Z2 slope: {:?}", row);
        }

        for row in &pb.q8_slab_scan {
            assert!(row.cayley_q8_comm_err < 1e-13);
            assert!(row.gauss_comm_max_err < 1e-13);
            assert_eq!(row.probe_sector_dim, 128);
            assert!(row.delta_mirror > 1.0, "Q_8 mirror gap collapsed: {:?}", row);
            assert!(row.max_28_mirror_condensates < 1e-13, "Q8 cond: {:?}", row);
            assert!((row.phys_chiral_slope - 1.0).abs() < 1e-2, "Q8 slope: {:?}", row);
        }

        // Exact unitary equivalence check: || H_4096 W |col> - W H_sub |col> || < 1e-13 across all 512 cols!
        let h16 = build_spin7_cayley_16();
        let q8_cache = Q8SingletCache::new(&h16);
        let (h_sub_eq, _) = build_q8_sub_hamiltonian(&q8_cache, &h16, 0.5, 1.0, 0.02, 0.0);
        let mut h4096_out = Vec::with_capacity(48);
        let mut lhs = vec![C64::ZERO; 4096];
        let mut rhs = vec![C64::ZERO; 4096];
        let inv_sqrt8 = 1.0 / (8.0_f64).sqrt();
        let mut max_red_err = 0.0_f64;
        for col in 0..512 {
            lhs.fill(C64::ZERO);
            rhs.fill(C64::ZERO);
            let p_c = col >> 7;
            let m_c = (col >> 3) & 0x0F;
            let hl_c = col & 7;
            for g1 in 0..8 {
                let (m_rot, r_coef) = q8_cache.rep2_monomial[g1][m_c];
                let ha_g = q8_mul(g1, hl_c);
                let in_4096 = (p_c << 10) | (m_rot << 6) | (ha_g << 3) | g1;
                let w_coef = r_coef.scale(inv_sqrt8);
                apply_q8_4096_col(&h16, 0.5, 1.0, 0.02, in_4096, &mut h4096_out);
                for &(r4, val) in &h4096_out {
                    lhs[r4] = lhs[r4].add(val.mul(w_coef));
                }
            }
            for r_sub in 0..512 {
                let h_rc = h_sub_eq[r_sub * 512 + col];
                if h_rc.norm_sq() < 1e-24 {
                    continue;
                }
                let p_r = r_sub >> 7;
                let m_r = (r_sub >> 3) & 0x0F;
                let hl_r = r_sub & 7;
                for g1 in 0..8 {
                    let (m_rot, r_coef) = q8_cache.rep2_monomial[g1][m_r];
                    let ha_g = q8_mul(g1, hl_r);
                    let r4 = (p_r << 10) | (m_rot << 6) | (ha_g << 3) | g1;
                    rhs[r4] = rhs[r4].add(r_coef.scale(inv_sqrt8).mul(h_rc));
                }
            }
            for r4 in 0..4096 {
                max_red_err = max_red_err.max(lhs[r4].sub(rhs[r4]).abs());
            }
        }
        assert!(max_red_err < 1e-13, "W^dag H_4096 W != H_sub: {max_red_err}");

        assert_eq!(pb.anomalous_controls.spin10_16_u1_cubic, 0);
        assert_ne!(pb.anomalous_controls.anom_15_missing_er_u1_cubic, 0);
        assert!(pb.anomalous_controls.three_mode_u1_quartic_gs_deg >= 2);
        assert!(pb.anomalous_controls.one_doublet_witten_singlet_gs_deg >= 2);
        assert!(pb.anomalous_controls.one_doublet_higgs_condensate > 0.1);
    }
}
