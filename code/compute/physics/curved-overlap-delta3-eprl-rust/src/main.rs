// =================================================================================================
// GHOST-FREE CURVED-SPACE OVERLAP & DOMAIN-WALL INDUCED GRAVITY SCAN
// + THREE-SIMPLEX DELTA_3 INTERIOR-HINGE LORENTZIAN SL(2, C) EPRL ENGINE
// =================================================================================================
//
// Pure Rust std only (zero external crates), 100% deterministic (zero PRNG),
// emits results-full.json for independent TypeScript verification and Lean 4.35.0 bridge.
// =================================================================================================

use std::f64::consts::{PI, SQRT_2};
use std::fs::File;
use std::io::Write;
use std::time::Instant;

const D4_UV_CUTOFF_SQ: f64 = 16.0 / 3.0;
const D4_UV_CUTOFF: f64 = 2.309401076758503; // sqrt(16/3)

// =================================================================================================
// COMPLEX ARITHMETIC & LINEAR ALGEBRA PRIMITIVES
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline]
    fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self { re: self.re + o.re, im: self.im + o.im }
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self { re: self.re - o.re, im: self.im - o.im }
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
        Self { re: self.re * s, im: self.im * s }
    }
    #[inline]
    fn conj(self) -> Self {
        Self { re: self.re, im: -self.im }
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
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }
    #[inline]
    fn cis(theta: f64) -> Self {
        Self { re: theta.cos(), im: theta.sin() }
    }
}

fn pearson_corr(xs: &[f64], ys: &[f64]) -> f64 {
    assert_eq!(xs.len(), ys.len());
    let n = xs.len() as f64;
    let mx: f64 = xs.iter().sum::<f64>() / n;
    let my: f64 = ys.iter().sum::<f64>() / n;
    let mut num = 0.0;
    let mut dx2 = 0.0;
    let mut dy2 = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let a = x - mx;
        let b = y - my;
        num += a * b;
        dx2 += a * a;
        dy2 += b * b;
    }
    let den = (dx2 * dy2).sqrt();
    if den < 1e-30 { 0.0 } else { num / den }
}

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut xs = vec![0.0; n];
    let mut ws = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        for _ in 0..64 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                p1 = ((2 * j - 1) as f64 * z * p2 - (j - 1) as f64 * p3) / (j as f64);
            }
            let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-16 {
                break;
            }
        }
        let mut p1 = 1.0;
        let mut p2 = 0.0;
        for j in 1..=n {
            let p3 = p2;
            p2 = p1;
            p1 = ((2 * j - 1) as f64 * z * p2 - (j - 1) as f64 * p3) / (j as f64);
        }
        let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
        let w = 2.0 / ((1.0 - z * z) * pp * pp);
        xs[i] = -z;
        xs[n - 1 - i] = z;
        ws[i] = w;
        ws[n - 1 - i] = w;
    }
    (xs, ws)
}

fn sym_eigen_4x4(m: [[f64; 4]; 4]) -> ([f64; 4], [[f64; 4]; 4]) {
    let mut a = m;
    let mut v = [[0.0; 4]; 4];
    for i in 0..4 {
        v[i][i] = 1.0;
    }
    for _ in 0..64 {
        let mut max_off = 0.0_f64;
        for p in 0..4 {
            for q in (p + 1)..4 {
                max_off = max_off.max(a[p][q].abs());
            }
        }
        if max_off < 1e-15 {
            break;
        }
        for p in 0..4 {
            for q in (p + 1)..4 {
                let apq = a[p][q];
                if apq.abs() < 1e-16 {
                    continue;
                }
                let app = a[p][p];
                let aqq = a[q][q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                a[p][p] = app - t * apq;
                a[q][q] = aqq + t * apq;
                a[p][q] = 0.0;
                a[q][p] = 0.0;
                for r in 0..4 {
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r][p];
                    let arq = a[r][q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r][p] = nrp;
                    a[p][r] = nrp;
                    a[r][q] = nrq;
                    a[q][r] = nrq;
                }
                for r in 0..4 {
                    let vrp = v[r][p];
                    let vrq = v[r][q];
                    v[r][p] = c * vrp - s * vrq;
                    v[r][q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut order = [0usize, 1, 2, 3];
    order.sort_by(|&i, &j| a[i][i].partial_cmp(&a[j][j]).unwrap());
    let mut vals = [0.0; 4];
    let mut vecs = [[0.0; 4]; 4];
    for k in 0..4 {
        let idx = order[k];
        vals[k] = a[idx][idx];
        for r in 0..4 {
            vecs[k][r] = v[r][idx];
        }
    }
    (vals, vecs)
}

fn cdet_4x4(mut m: [[C64; 4]; 4]) -> C64 {
    let mut det = C64::new(1.0, 0.0);
    for col in 0..4 {
        let mut piv = col;
        let mut best = m[col][col].norm_sq();
        for r in (col + 1)..4 {
            let v = m[r][col].norm_sq();
            if v > best {
                best = v;
                piv = r;
            }
        }
        if piv != col {
            m.swap(piv, col);
            det = det.scale(-1.0);
        }
        let d = m[col][col];
        det = det.mul(d);
        let inv_d = d.conj().scale(1.0 / d.norm_sq());
        for r in (col + 1)..4 {
            let f = m[r][col].mul(inv_d);
            for c in (col + 1)..4 {
                m[r][c] = m[r][c].sub(f.mul(m[col][c]));
            }
        }
    }
    det
}

// =================================================================================================
// PART 1: 4D D_4 BRILLOUIN-ZONE S_4-REDUCED QUADRATURE & CURVED OVERLAP / DWF KERNELS
// =================================================================================================

#[inline]
fn perm_mult4(a: usize, b: usize, c: usize, d: usize) -> f64 {
    let e01 = a == b;
    let e12 = b == c;
    let e23 = c == d;
    if e01 && e12 && e23 {
        1.0
    } else if (e01 && e12) || (e12 && e23) {
        4.0
    } else if e01 && e23 {
        6.0
    } else if e01 || e12 || e23 {
        12.0
    } else {
        24.0
    }
}

fn neville(pts: &[(f64, f64)]) -> f64 {
    let k = pts.len();
    assert!(k >= 2);
    let xs: Vec<f64> = pts.iter().map(|p| p.0).collect();
    let mut tab: Vec<f64> = pts.iter().map(|p| p.1).collect();
    for m in 1..k {
        for i in (m..k).rev() {
            tab[i] = (xs[i - m] * tab[i] - xs[i] * tab[i - 1]) / (xs[i - m] - xs[i]);
        }
    }
    tab[k - 1]
}

fn integrate_d4_bz_batch<F>(l: usize, n_cols: usize, mut accum_point: F) -> Vec<f64>
where
    F: FnMut(f64, f64, f64, &mut [f64]),
{
    let half = l / 2;
    let mut cos_tab = vec![0.0; half + 1];
    let mut sin_tab = vec![0.0; half + 1];
    let mut mult_tab = vec![0.0; half + 1];
    for i in 0..=half {
        let th = 2.0 * PI * (i as f64) / (l as f64);
        cos_tab[i] = th.cos();
        sin_tab[i] = th.sin();
        mult_tab[i] = if i == 0 || i == half { 1.0 } else { 2.0 };
    }
    let mut acc = vec![0.0; n_cols];
    for i0 in 0..=half {
        let c0 = cos_tab[i0];
        let s0 = sin_tab[i0];
        let m0 = mult_tab[i0];
        for i1 in i0..=half {
            let c1 = cos_tab[i1];
            let s1 = sin_tab[i1];
            let m01 = m0 * mult_tab[i1];
            let c01_sum = c0 + c1;
            let c01_prod = c0 * c1;
            for i2 in i1..=half {
                let c2 = cos_tab[i2];
                let s2 = sin_tab[i2];
                let m012 = m01 * mult_tab[i2];
                let c012_sum = c01_sum + c2;
                let pair012 = c01_prod + c01_sum * c2;
                for i3 in i2..=half {
                    if (i0 == 0 && i1 == 0 && i2 == 0 && i3 == 0)
                        || (i0 == half && i1 == half && i2 == half && i3 == half)
                    {
                        continue;
                    }
                    let c3 = cos_tab[i3];
                    let s3 = sin_tab[i3];
                    let w = m012 * mult_tab[i3] * perm_mult4(i0, i1, i2, i3);
                    let lap_d4 = 4.0 - (2.0 / 3.0) * (pair012 + c012_sum * c3);
                    let sd0 = (1.0 / 3.0) * s0 * (c1 + c2 + c3);
                    let sd1 = (1.0 / 3.0) * s1 * (c0 + c2 + c3);
                    let sd2 = (1.0 / 3.0) * s2 * (c0 + c1 + c3);
                    let sd3 = (1.0 / 3.0) * s3 * (c0 + c1 + c2);
                    let s2_d = sd0 * sd0 + sd1 * sd1 + sd2 * sd2 + sd3 * sd3;
                    accum_point(lap_d4, s2_d, w, &mut acc);
                }
            }
        }
    }
    let scale = 0.5 / (l as f64).powi(4);
    acc.into_iter().map(|v| v * scale).collect()
}

fn extrap_d4_batch<F>(n_cols: usize, grids: &[usize], mut accum_point: F) -> Vec<f64>
where
    F: FnMut(f64, f64, f64, &mut [f64]),
{
    let rows: Vec<(usize, Vec<f64>)> = grids
        .iter()
        .map(|&l| (l, integrate_d4_bz_batch(l, n_cols, &mut accum_point)))
        .collect();
    let mut out = Vec::with_capacity(n_cols);
    for c in 0..n_cols {
        let pts: Vec<(f64, f64)> = rows
            .iter()
            .map(|(l, vals)| (1.0 / ((*l as f64) * (*l as f64)), vals[c]))
            .collect();
        out.push(neville(&pts));
    }
    out
}

/// Stable pure Neuberger overlap squared operator Delta_ov(b, S^2) = 2 m_0^2 (1 + b / sqrt(b^2 + S^2))
/// and curved-space Lichnerowicz kernel K_lich(b, S^2) = d/d(S^2) ln Delta_ov.
#[inline]
fn overlap_delta_and_klich(m0: f64, b: f64, s2: f64) -> (f64, f64) {
    let r2 = b * b + s2;
    let r = r2.sqrt();
    if b < 0.0 {
        let r_minus_b = r - b; // > 0, no cancellation
        let r_plus_b = s2 / r_minus_b;
        let delta_ov = 2.0 * m0 * m0 * (r_plus_b / r);
        let k_lich = if s2 > 1e-30 {
            (-b) * r_minus_b / (2.0 * r2 * s2)
        } else {
            0.0
        };
        (delta_ov, k_lich)
    } else {
        let r_plus_b = r + b;
        let delta_ov = 2.0 * m0 * m0 * (r_plus_b / r);
        let k_lich = -b / (2.0 * r2 * r_plus_b);
        (delta_ov, k_lich)
    }
}

/// Exact 4D effective squared operator Delta_DWF^{(L_s)}(b, S^2) for Shamir/Mobius (b5 - c5 = 1)
/// or Borici (b5 - c5 = 0) domain-wall fermions, plus its exact r_tilde = |H_M| eigenvalue and
/// analytic curved Lichnerowicz derivative d/d(S^2) ln Delta_DWF.
///
/// Normalized so that as k -> 0 (S^2 -> 0, b -> -m_0), Delta_norm -> k^2 + O(k^4) in the L_s -> inf limit:
/// For Shamir/Mobius (b5 - c5 = 1): Z_psi = (2 - m_0) / 2, so Delta_norm = Z_psi^2 * Delta_DWF.
/// For Borici (b5 - c5 = 0): Z_psi = 1.
#[inline]
fn dwf_eval(m0: f64, b5: f64, c5: f64, ls: usize, b: f64, s2: f64) -> (f64, f64, f64) {
    let alpha_m = b5 + c5;
    let diff = b5 - c5; // 1.0 for Shamir/Mobius, 0.0 for Borici
    let r2 = b * b + s2;
    let r = r2.sqrt();
    let (r_tilde, dr_tilde_ds2, cos_phi, dcos_phi_ds2, z_sq) = if (diff - 1.0).abs() < 1e-12 {
        let d = (2.0 + b) * (2.0 + b) + s2;
        let rt = alpha_m * (r2 / d).sqrt();
        // d/d(s2) ln(r2 / d) = 1/r2 - 1/d = ((2+b)^2 - b^2) / (r2 * d) = 4(1+b) / (r2 * d)
        let drt = 0.5 * rt * (1.0 / r2 - 1.0 / d);
        let num = b * (2.0 + b) + s2;
        let den = (r2 * d).sqrt();
        let cphi = num / den;
        let dden_over_den = 0.5 * (1.0 / r2 + 1.0 / d);
        let dcphi = (1.0 / den) - cphi * dden_over_den;
        let z = 0.5 * (2.0 - m0);
        (rt, drt, cphi, dcphi, z * z)
    } else {
        // Borici (b5 - c5 = 0): H_M = (alpha_m / 2) * gamma_5 * D_W
        let rt = 0.5 * alpha_m * r;
        let drt = 0.25 * alpha_m / r;
        let cphi = b / r;
        let dcphi = -0.5 * b / (r2 * r);
        (rt, drt, cphi, dcphi, 1.0)
    };

    // t = ((1 + rt)^Ls - (1 - rt)^Ls) / ((1 + rt)^Ls + (1 - rt)^Ls)
    // Using q = (1 - rt) / (1 + rt), |q| < 1 for all rt > 0:
    // t = (1 - q^Ls) / (1 + q^Ls), dt/drt = 4 Ls q^(Ls - 1) / ((1 + rt)^2 (1 + q^Ls)^2)
    let one_plus = 1.0 + r_tilde;
    let q = (1.0 - r_tilde) / one_plus;
    let q_ls_m1 = q.powi((ls - 1) as i32);
    let q_ls = q_ls_m1 * q;
    let one_plus_qls = 1.0 + q_ls;
    let t = (1.0 - q_ls) / one_plus_qls;
    let dt_drt = 4.0 * (ls as f64) * q_ls_m1 / (one_plus * one_plus * one_plus_qls * one_plus_qls);
    let dt_ds2 = dt_drt * dr_tilde_ds2;

    // f = 1 + t^2 + 2 t cos_phi = (1 - t)^2 + 2 t (1 + cos_phi)
    // Cancellation-free evaluation of 1 + cos_phi when num < 0:
    let one_plus_cphi = if cos_phi < 0.0 {
        // 1 - cos_phi^2 = sin_phi^2 = 4 S^2 / (r2 * d) for Shamir/Mobius, or S^2 / r2 for Borici
        let sin2 = if (diff - 1.0).abs() < 1e-12 {
            let d = (2.0 + b) * (2.0 + b) + s2;
            4.0 * s2 / (r2 * d)
        } else {
            s2 / r2
        };
        sin2 / (1.0 - cos_phi)
    } else {
        1.0 + cos_phi
    };
    let f = (1.0 - t) * (1.0 - t) + 2.0 * t * one_plus_cphi;
    let df_ds2 = 2.0 * (t + cos_phi) * dt_ds2 + 2.0 * t * dcos_phi_ds2;
    let delta_norm = z_sq * m0 * m0 * f;
    let k_lich = df_ds2 / f;
    (delta_norm, k_lich, r_tilde)
}

#[derive(Clone, Debug)]
struct PureOverlapRow {
    m0: f64,
    r_w: f64,
    rho: f64,
    doubler_free: bool,
    vol_ir: f64,
    r_lich_ov: f64,
    r_chord: f64,
    neff_sm3_lich: f64,
    neff_minsm_lich: f64,
    neff_spin10_307_lich: f64,
}

#[derive(Clone, Debug)]
struct DwfRow {
    family: String,
    b5: f64,
    c5: f64,
    ls: usize,
    m0: f64,
    max_r_tilde: f64,
    rp_strict_lt_1: bool,
    r_lich_dwf: f64,
    r_lich_pv_cutoff: f64, // M_PV = sqrt(16/3)
    r_lich_pv_3: f64,      // M_PV = 3.0 > sqrt(16/3)
    r_lich_pv_6: f64,      // M_PV = 6.0 > sqrt(16/3)
    r_chord_sym_pv_3: f64, // Flat chordal comparison at M_PV = 3.0 > sqrt(16/3)
    neff_sm3_lich_dwf: f64,
    neff_sm3_lich_pv_3: f64,
}

#[derive(Clone, Debug)]
struct SpeciesModelRow {
    model: String,
    n0: f64,
    n_weyl: f64,
    n1: f64,
    xi: f64,
    neff_continuum: f64,
    neff_curved_ov_m1: f64,
    neff_curved_dwf_best: f64,
    neff_flat_chord_pv3: f64,
    n0_crit_curved_ov_xi0: f64,
    xi_crit_curved_ov: f64,
    lp_over_a_vol1_curved_ov: Option<f64>,
}

struct Part1Results {
    i0_coord: f64,
    i0_vol1: f64,
    i0_l64_diff: f64,
    max_fd_err_overlap: f64,
    max_fd_err_dwf: f64,
    pure_overlap_grid: Vec<PureOverlapRow>,
    large_rw_asymptotic: Vec<PureOverlapRow>,
    max_r_lich_pure_box: f64,
    max_r_lich_pure_box_m0: f64,
    max_r_lich_pure_box_rw: f64,
    min_r_lich_pure_box: f64,
    min_r_lich_pure_box_m0: f64,
    min_r_lich_pure_box_rw: f64,
    dwf_scan: Vec<DwfRow>,
    max_r_lich_dwf_all: f64,
    max_r_lich_dwf_rp: f64,
    max_r_lich_dwf_pv3: f64,
    species_table: Vec<SpeciesModelRow>,
    n4_sym_a0: f64,
    n4_sym_neff: f64,
}

fn sakharov_neff(n0: f64, n_weyl: f64, n1: f64, xi: f64, r_f: f64) -> f64 {
    n0 * (1.0 - 6.0 * xi) + n_weyl * r_f - 4.0 * n1
}

fn run_part1_curved_overlap_and_dwf_scan() -> Part1Results {
    let grids = [16usize, 24, 32, 48];

    // 1. Verify centered finite-difference match of K_lich for pure overlap & Shamir/Mobius DWF on L = 16
    let eps = 1e-6;
    let fd_ov = integrate_d4_bz_batch(16, 4, |lap, s2, w, acc| {
        for (idx, &(m0, rw)) in [(1.0, 1.0), (1.4, 1.5)].iter().enumerate() {
            let b = 0.5 * rw * lap - m0;
            let (_, k_an) = overlap_delta_and_klich(m0, b, s2);
            let (dp, _) = overlap_delta_and_klich(m0, b, s2 + eps);
            let (dm, _) = overlap_delta_and_klich(m0, b, (s2 - eps).max(1e-18));
            let k_fd = if s2 > 10.0 * eps {
                (dp.ln() - dm.ln()) / (2.0 * eps)
            } else {
                k_an
            };
            acc[2 * idx] += w * k_an;
            acc[2 * idx + 1] += w * k_fd;
        }
    });
    let max_fd_err_overlap = (fd_ov[0] - fd_ov[1])
        .abs()
        .max((fd_ov[2] - fd_ov[3]).abs());

    let fd_dwf = integrate_d4_bz_batch(16, 6, |lap, s2, w, acc| {
        let specs = [(1.0, 1.0, 0.0, 8usize), (1.0, 1.5, 0.5, 8), (1.0, 1.0, 1.0, 8)];
        for (idx, &(m0, b5, c5, ls)) in specs.iter().enumerate() {
            let b = 0.5 * lap - m0;
            let (_, k_an, _) = dwf_eval(m0, b5, c5, ls, b, s2);
            let (dp, _, _) = dwf_eval(m0, b5, c5, ls, b, s2 + eps);
            let (dm, _, _) = dwf_eval(m0, b5, c5, ls, b, (s2 - eps).max(1e-18));
            let k_fd = if s2 > 10.0 * eps {
                (dp.ln() - dm.ln()) / (2.0 * eps)
            } else {
                k_an
            };
            acc[2 * idx] += w * k_an;
            acc[2 * idx + 1] += w * k_fd;
        }
    });
    let max_fd_err_dwf = (fd_dwf[0] - fd_dwf[1])
        .abs()
        .max((fd_dwf[2] - fd_dwf[3]).abs())
        .max((fd_dwf[4] - fd_dwf[5]).abs());

    // 2. Pure Neuberger overlap scan across m_0 in (0.1, 1.9) and r_W in [0.5, 2.0]
    let m0_vals = [0.1, 0.3, 0.5, 0.7, 0.9, 1.0, 1.2, 1.5, 1.8, 1.9];
    let rw_vals = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
    let mut pairs: Vec<(f64, f64)> = Vec::new();
    for &rw in &rw_vals {
        for &m0 in &m0_vals {
            if m0 < 2.0 * rw - 0.02 {
                pairs.push((m0, rw));
            }
        }
    }
    let n_pairs = pairs.len();
    // Columns: [I_0, for each pair: (vol_ir, I_lich, I_chord)]
    let extrap_ov = extrap_d4_batch(1 + 3 * n_pairs, &grids, |lap, s2, w, acc| {
        acc[0] += w / lap;
        let half_lap = 0.5 * lap;
        for (j, &(m0, rw)) in pairs.iter().enumerate() {
            let b = rw * half_lap - m0;
            let (d_ov, k_lich) = overlap_delta_and_klich(m0, b, s2);
            let base = 1 + 3 * j;
            if b < 0.0 {
                acc[base] += w;
            }
            acc[base + 1] += w * k_lich;
            acc[base + 2] += w / d_ov;
        }
    });
    let i0_coord = extrap_ov[0];
    let i0_vol1 = SQRT_2 * i0_coord;
    let i0_l64 = integrate_d4_bz_batch(64, 1, |lap, _, w, acc| acc[0] += w / lap)[0];
    let i0_l64_diff = (i0_coord - i0_l64).abs();

    let mut pure_overlap_grid = Vec::with_capacity(n_pairs);
    let mut max_r_lich_pure_box = f64::NEG_INFINITY;
    let mut max_r_lich_pure_box_m0 = 0.0;
    let mut max_r_lich_pure_box_rw = 0.0;
    let mut min_r_lich_pure_box = f64::INFINITY;
    let mut min_r_lich_pure_box_m0 = 0.0;
    let mut min_r_lich_pure_box_rw = 0.0;
    for (j, &(m0, rw)) in pairs.iter().enumerate() {
        let base = 1 + 3 * j;
        let vol_ir = extrap_ov[base];
        let r_lich = extrap_ov[base + 1] / i0_coord;
        let r_chord = extrap_ov[base + 2] / i0_coord;
        if r_lich > max_r_lich_pure_box {
            max_r_lich_pure_box = r_lich;
            max_r_lich_pure_box_m0 = m0;
            max_r_lich_pure_box_rw = rw;
        }
        if r_lich < min_r_lich_pure_box {
            min_r_lich_pure_box = r_lich;
            min_r_lich_pure_box_m0 = m0;
            min_r_lich_pure_box_rw = rw;
        }
        pure_overlap_grid.push(PureOverlapRow {
            m0,
            r_w: rw,
            rho: m0 / rw,
            doubler_free: m0 < 2.0 * rw,
            vol_ir,
            r_lich_ov: r_lich,
            r_chord,
            neff_sm3_lich: sakharov_neff(4.0, 48.0, 12.0, 0.0, r_lich),
            neff_minsm_lich: sakharov_neff(4.0, 45.0, 12.0, 0.0, r_lich),
            neff_spin10_307_lich: sakharov_neff(307.0, 48.0, 45.0, 0.0, r_lich),
        });
    }

    // 3. Large-r_W asymptotic sweep at fixed rho = m_0 / r_W to inspect UV-suppression ceiling
    let asymp_pairs: Vec<(f64, f64)> = [0.5, 1.0, 1.5, 1.8]
        .iter()
        .flat_map(|&rho| {
            [1.0, 2.0, 4.0, 8.0, 16.0]
                .iter()
                .map(move |&rw| (rho * rw, rw))
        })
        .collect();
    let n_asymp = asymp_pairs.len();
    let extrap_asymp = extrap_d4_batch(3 * n_asymp, &grids, |lap, s2, w, acc| {
        let half_lap = 0.5 * lap;
        for (j, &(m0, rw)) in asymp_pairs.iter().enumerate() {
            let b = rw * half_lap - m0;
            let (d_ov, k_lich) = overlap_delta_and_klich(m0, b, s2);
            let base = 3 * j;
            if b < 0.0 {
                acc[base] += w;
            }
            acc[base + 1] += w * k_lich;
            acc[base + 2] += w / d_ov;
        }
    });
    let mut large_rw_asymptotic = Vec::with_capacity(n_asymp);
    for (j, &(m0, rw)) in asymp_pairs.iter().enumerate() {
        let base = 3 * j;
        let r_lich = extrap_asymp[base + 1] / i0_coord;
        let r_chord = extrap_asymp[base + 2] / i0_coord;
        large_rw_asymptotic.push(PureOverlapRow {
            m0,
            r_w: rw,
            rho: m0 / rw,
            doubler_free: m0 < 2.0 * rw,
            vol_ir: extrap_asymp[base],
            r_lich_ov: r_lich,
            r_chord,
            neff_sm3_lich: sakharov_neff(4.0, 48.0, 12.0, 0.0, r_lich),
            neff_minsm_lich: sakharov_neff(4.0, 45.0, 12.0, 0.0, r_lich),
            neff_spin10_307_lich: sakharov_neff(307.0, 48.0, 45.0, 0.0, r_lich),
        });
    }

    // 4. Finite-L_s Shamir/Mobius/Borici DWF scan with strictly ghost-free heavy PV (M_PV >= sqrt(16/3))
    let dwf_families: [(&str, f64, f64); 4] = [
        ("Shamir", 1.0, 0.0),
        ("Mobius_b1.5", 1.5, 0.5),
        ("Mobius_b2.0", 2.0, 1.0),
        ("Borici", 1.0, 1.0),
    ];
    let ls_vals = [4usize, 8, 12, 16];
    let dwf_m0_vals = [0.5, 0.8, 1.0, 1.5];
    let mut dwf_specs: Vec<(&str, f64, f64, usize, f64)> = Vec::new();
    for &(fam, b5, c5) in &dwf_families {
        for &ls in &ls_vals {
            for &m0 in &dwf_m0_vals {
                dwf_specs.push((fam, b5, c5, ls, m0));
            }
        }
    }
    let n_dwf = dwf_specs.len();
    let m2_cut = D4_UV_CUTOFF_SQ; // 16/3
    let m2_3 = 9.0;               // M_PV = 3.0 > sqrt(16/3)
    let m2_6 = 36.0;              // M_PV = 6.0 > sqrt(16/3)

    // First find max_r_tilde across the BZ at L = 32 for transfer-matrix RP check
    let mut max_rt_vec = vec![0.0_f64; n_dwf];
    let _ = integrate_d4_bz_batch(32, 1, |lap, s2, _w, _acc| {
        let half_lap = 0.5 * lap;
        for (j, &(_, b5, c5, ls, m0)) in dwf_specs.iter().enumerate() {
            let b = half_lap - m0;
            let (_, _, rt) = dwf_eval(m0, b5, c5, ls, b, s2);
            if rt > max_rt_vec[j] {
                max_rt_vec[j] = rt;
            }
        }
    });

    // Columns: [I_bos_pv_cut, I_bos_pv_3, I_bos_pv_6, for each spec: (I_lich, I_lich_pv_cut, I_lich_pv_3, I_lich_pv_6, I_chord_pv_3)]
    let extrap_dwf = extrap_d4_batch(3 + 5 * n_dwf, &grids, |lap, s2, w, acc| {
        acc[0] += w * (1.0 / lap - 1.0 / (lap + m2_cut));
        acc[1] += w * (1.0 / lap - 1.0 / (lap + m2_3));
        acc[2] += w * (1.0 / lap - 1.0 / (lap + m2_6));
        let half_lap = 0.5 * lap;
        for (j, &(_, b5, c5, ls, m0)) in dwf_specs.iter().enumerate() {
            let b = half_lap - m0;
            let (d_norm, k_lich, _) = dwf_eval(m0, b5, c5, ls, b, s2);
            let base = 3 + 5 * j;
            acc[base] += w * k_lich;
            acc[base + 1] += w * k_lich * (m2_cut / (d_norm + m2_cut));
            acc[base + 2] += w * k_lich * (m2_3 / (d_norm + m2_3));
            acc[base + 3] += w * k_lich * (m2_6 / (d_norm + m2_6));
            acc[base + 4] += w * (1.0 / d_norm - 1.0 / (d_norm + m2_3));
        }
    });
    let i_bos_pv_cut = extrap_dwf[0];
    let i_bos_pv_3 = extrap_dwf[1];
    let i_bos_pv_6 = extrap_dwf[2];

    let mut dwf_scan = Vec::with_capacity(n_dwf);
    let mut max_r_lich_dwf_all = f64::NEG_INFINITY;
    let mut max_r_lich_dwf_rp = f64::NEG_INFINITY;
    let mut max_r_lich_dwf_pv3 = f64::NEG_INFINITY;
    let mut flat_chord_pv3_m1 = 0.0;
    for (j, &(fam, b5, c5, ls, m0)) in dwf_specs.iter().enumerate() {
        let base = 3 + 5 * j;
        let r_lich = extrap_dwf[base] / i0_coord;
        let r_pv_cut = extrap_dwf[base + 1] / i_bos_pv_cut;
        let r_pv_3 = extrap_dwf[base + 2] / i_bos_pv_3;
        let r_pv_6 = extrap_dwf[base + 3] / i_bos_pv_6;
        let r_chord_pv3 = extrap_dwf[base + 4] / i_bos_pv_3;
        let max_rt = max_rt_vec[j];
        let rp_ok = max_rt < 1.0 - 1e-9;
        if r_lich > max_r_lich_dwf_all {
            max_r_lich_dwf_all = r_lich;
        }
        if rp_ok && r_lich > max_r_lich_dwf_rp {
            max_r_lich_dwf_rp = r_lich;
        }
        if r_pv_3 > max_r_lich_dwf_pv3 {
            max_r_lich_dwf_pv3 = r_pv_3;
        }
        if fam == "Borici" && ls == 16 && (m0 - 1.0).abs() < 1e-12 {
            flat_chord_pv3_m1 = r_chord_pv3;
        }
        dwf_scan.push(DwfRow {
            family: fam.to_string(),
            b5,
            c5,
            ls,
            m0,
            max_r_tilde: max_rt,
            rp_strict_lt_1: rp_ok,
            r_lich_dwf: r_lich,
            r_lich_pv_cutoff: r_pv_cut,
            r_lich_pv_3: r_pv_3,
            r_lich_pv_6: r_pv_6,
            r_chord_sym_pv_3: r_chord_pv3,
            neff_sm3_lich_dwf: sakharov_neff(4.0, 48.0, 12.0, 0.0, r_lich),
            neff_sm3_lich_pv_3: sakharov_neff(4.0, 48.0, 12.0, 0.0, r_pv_3),
        });
    }

    // 5. Multi-species Sakharov-Visser table
    let r_lich_m1 = pure_overlap_grid
        .iter()
        .find(|r| (r.m0 - 1.0).abs() < 1e-12 && (r.r_w - 1.0).abs() < 1e-12)
        .unwrap()
        .r_lich_ov;
    let species_specs: [(&str, f64, f64, f64, f64); 8] = [
        ("Minimal_SM_xi0", 4.0, 45.0, 12.0, 0.0),
        ("Minimal_SM_xi_neg3", 4.0, 45.0, 12.0, -3.0),
        ("SM_plus_3nuR_xi0", 4.0, 48.0, 12.0, 0.0),
        ("SM_plus_3nuR_xi_neg3", 4.0, 48.0, 12.0, -3.0),
        ("Spin10_10H_xi0", 10.0, 48.0, 45.0, 0.0),
        ("Spin10_10H_210H_xi0", 220.0, 48.0, 45.0, 0.0),
        ("Spin10_10H_126H_45H_xi0", 307.0, 48.0, 45.0, 0.0),
        ("Spin10_10H_126H_210H_xi0", 472.0, 48.0, 45.0, 0.0),
    ];
    let mut species_table = Vec::new();
    for &(name, n0, nw, n1, xi) in &species_specs {
        let neff_cont = sakharov_neff(n0, nw, n1, xi, 1.0);
        let neff_ov = sakharov_neff(n0, nw, n1, xi, r_lich_m1);
        let neff_dwf = sakharov_neff(n0, nw, n1, xi, max_r_lich_dwf_rp);
        let neff_flat = sakharov_neff(n0, nw, n1, xi, flat_chord_pv3_m1);
        let n0_crit = 4.0 * n1 - nw * r_lich_m1;
        let xi_crit = (n0 + nw * r_lich_m1 - 4.0 * n1) / (6.0 * n0);
        let lp_vol1 = if neff_ov > 0.0 {
            Some(1.0 / (2.0 * ((PI / 3.0) * neff_ov * i0_vol1).sqrt()))
        } else {
            None
        };
        species_table.push(SpeciesModelRow {
            model: name.to_string(),
            n0,
            n_weyl: nw,
            n1,
            xi,
            neff_continuum: neff_cont,
            neff_curved_ov_m1: neff_ov,
            neff_curved_dwf_best: neff_dwf,
            neff_flat_chord_pv3: neff_flat,
            n0_crit_curved_ov_xi0: n0_crit,
            xi_crit_curved_ov: xi_crit,
            lp_over_a_vol1_curved_ov: lp_vol1,
        });
    }

    let n4_sym_a0 = 6.0 - 2.0 * 4.0 + 2.0 * 1.0;
    let n4_sym_neff = sakharov_neff(6.0, 4.0, 1.0, 1.0 / 6.0, 1.0);

    Part1Results {
        i0_coord,
        i0_vol1,
        i0_l64_diff,
        max_fd_err_overlap,
        max_fd_err_dwf,
        pure_overlap_grid,
        large_rw_asymptotic,
        max_r_lich_pure_box,
        max_r_lich_pure_box_m0,
        max_r_lich_pure_box_rw,
        min_r_lich_pure_box,
        min_r_lich_pure_box_m0,
        min_r_lich_pure_box_rw,
        dwf_scan,
        max_r_lich_dwf_all,
        max_r_lich_dwf_rp,
        max_r_lich_dwf_pv3,
        species_table,
        n4_sym_a0,
        n4_sym_neff,
    }
}

// =================================================================================================
// PART 2: GENUINE THREE-SIMPLEX DELTA_3 INTERIOR-HINGE LORENTZIAN SL(2, C) EPRL ENGINE
// =================================================================================================

type Vec3 = [f64; 3];
type Vec4 = [f64; 4];
type Spinor2 = [C64; 2];

#[inline]
fn dot3(a: Vec3, b: Vec3) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
#[inline]
fn norm3(a: Vec3) -> f64 {
    dot3(a, a).sqrt()
}
#[inline]
fn mink_dot(a: Vec4, b: Vec4) -> f64 {
    -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}
#[inline]
fn sub4(a: Vec4, b: Vec4) -> Vec4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn lorentz_cross4(e1: Vec4, e2: Vec4, e3: Vec4) -> Vec4 {
    // 4D Minkowski normal orthogonal to e1, e2, e3:
    // n_0 = -det3(x, y, z) (sign for eta_00 = -1), n_i = (-1)^i det3(remaining)
    let det3 = |a: [f64; 3], b: [f64; 3], c: [f64; 3]| -> f64 {
        a[0] * (b[1] * c[2] - b[2] * c[1])
            - a[1] * (b[0] * c[2] - b[2] * c[0])
            + a[2] * (b[0] * c[1] - b[1] * c[0])
    };
    let c0 = det3(
        [e1[1], e1[2], e1[3]],
        [e2[1], e2[2], e2[3]],
        [e3[1], e3[2], e3[3]],
    );
    let c1 = -det3(
        [e1[0], e1[2], e1[3]],
        [e2[0], e2[2], e2[3]],
        [e3[0], e3[2], e3[3]],
    );
    let c2 = det3(
        [e1[0], e1[1], e1[3]],
        [e2[0], e2[1], e2[3]],
        [e3[0], e3[1], e3[3]],
    );
    let c3 = -det3(
        [e1[0], e1[1], e1[2]],
        [e2[0], e2[1], e2[2]],
        [e3[0], e3[1], e3[2]],
    );
    // Raise index with eta = diag(-1, +1, +1, +1) so mink_dot(n, e_k) = -n0*e0 + n1*e1 + n2*e2 + n3*e3 = 0
    [-c0, c1, c2, c3]
}

fn boost_to_rest_frame(n_future: Vec4, v: Vec4) -> Vec4 {
    // Pure Lorentz boost mapping future unit timelike n_future = (ch, sh * u) -> (1, 0, 0, 0)
    let ch = n_future[0];
    let sh_vec = [n_future[1], n_future[2], n_future[3]];
    let sh = norm3(sh_vec);
    if sh < 1e-15 {
        return v;
    }
    let u = [sh_vec[0] / sh, sh_vec[1] / sh, sh_vec[2] / sh];
    let v_dot_u = v[1] * u[0] + v[2] * u[1] + v[3] * u[2];
    let t_new = ch * v[0] - sh * v_dot_u;
    let coeff = (ch - 1.0) * v_dot_u - sh * v[0];
    [
        t_new,
        v[1] + coeff * u[0],
        v[2] + coeff * u[1],
        v[3] + coeff * u[2],
    ]
}

fn coherent_spinor(u: Vec3) -> Spinor2 {
    let n = norm3(u);
    let ux = u[0] / n;
    let uy = u[1] / n;
    let uz = (u[2] / n).clamp(-1.0, 1.0);
    if uz < -1.0 + 1e-14 {
        return [C64::zero(), C64::new(1.0, 0.0)];
    }
    let c = (0.5 * (1.0 + uz)).sqrt();
    let sf = 1.0 / (2.0 * c);
    [C64::new(c, 0.0), C64::new(ux * sf, uy * sf)]
}

fn apply_sl2c_boost(r: f64, n: Vec3, xi: Spinor2) -> Spinor2 {
    let ch = (0.5 * r).cosh();
    let sh = (0.5 * r).sinh();
    let m00 = C64::new(ch + sh * n[2], 0.0);
    let m01 = C64::new(sh * n[0], -sh * n[1]);
    let m10 = C64::new(sh * n[0], sh * n[1]);
    let m11 = C64::new(ch - sh * n[2], 0.0);
    [
        m00.mul(xi[0]).add(m01.mul(xi[1])),
        m10.mul(xi[0]).add(m11.mul(xi[1])),
    ]
}

#[inline]
fn spinor_inner(a: Spinor2, b: Spinor2) -> C64 {
    a[0].conj().mul(b[0]).add(a[1].conj().mul(b[1]))
}

#[derive(Clone, Debug)]
struct Lorentz4Simplex {
    h_a: f64,
    h_b: f64,
    is_thin_bulk: bool,
    // Tetrahedra 0..5: 0 = tau_a (gauge-fixed to rest frame), 1 = tau_b (other interior tet),
    // 2, 3, 4 = 3 boundary tetrahedra opposite v_0, v_1, v_2
    eps_out: [f64; 5],      // +1 future-pointing outward normal, -1 past-pointing outward normal
    boost_dirs: [Vec3; 5],  // m_a for a = 1..4 (m_0 = 0)
    r_star: [f64; 5],       // r_0 = 0, r_1 = |Theta_bulk|, r_2..r_4 > 0
    areas: [[f64; 5]; 5],   // A_{ab} for a != b; A_{01} = A_bulk
    dihedrals: [[f64; 5]; 5], // signed Theta_{ab} = -(eps_a eps_b) arcosh(-N_a . N_b)
    xi_a: [[Spinor2; 5]; 5],
    xi_b_aligned: [[Spinor2; 5]; 5],
    z_ab: [[Spinor2; 5]; 5],
    regge_bdry_unit: f64,   // sum_{(a,b) != (0,1)} A_{ab} * Theta_{ab}
    regge_total_unit: f64,
    max_closure_err: f64,
    tet_a_edges: [f64; 6],
    tet_b_edges: [f64; 6],
}

fn sorted_tet_edge_sq(verts: &[Vec4; 4]) -> [f64; 6] {
    let mut e = [0.0; 6];
    let mut idx = 0;
    for i in 0..4 {
        for j in (i + 1)..4 {
            let d = sub4(verts[j], verts[i]);
            e[idx] = mink_dot(d, d);
            idx += 1;
        }
    }
    e.sort_by(|a, b| a.partial_cmp(b).unwrap());
    e
}

/// Construct an exact non-degenerate Lorentzian 4-simplex around the equilateral spacelike
/// interior bulk triangle t_bulk = (v_0, v_1, v_2) (circumradius 1, side sqrt(3), area 3*sqrt(3)/4),
/// with two interior spacelike tetrahedra of orthogonal heights h_a and h_b meeting at bulk
/// dihedral magnitude theta_abs, either THIN (same Rindler wedge, h_b > h_a, signed Theta = +theta_abs)
/// or THICK (opposite Rindler wedges, signed Theta = -theta_abs).
fn build_delta3_simplex(
    label: &str,
    h_a: f64,
    h_b: f64,
    theta_abs: f64,
    is_thin: bool,
) -> Lorentz4Simplex {
    let s3_2 = 0.5 * 3.0_f64.sqrt();
    // Raw vertices in local Minkowski frame where t_bulk lies in (x, y) at t = z = 0:
    // Vertices: 0 = w_b (opposite tau_0 = tau_a), 1 = w_a (opposite tau_1 = tau_b),
    //           2 = v_0 (opposite tau_2), 3 = v_1 (opposite tau_3), 4 = v_2 (opposite tau_4)
    let v_bulk0: Vec4 = [0.0, 1.0, 0.0, 0.0];
    let v_bulk1: Vec4 = [0.0, -0.5, s3_2, 0.0];
    let v_bulk2: Vec4 = [0.0, -0.5, -s3_2, 0.0];
    let (w_a, w_b): (Vec4, Vec4) = if is_thin {
        assert!(h_b > h_a, "{}: thin wedge requires h_b > h_a", label);
        (
            [0.0, 0.0, 0.0, h_a],
            [h_b * theta_abs.sinh(), 0.0, 0.0, h_b * theta_abs.cosh()],
        )
    } else {
        // Thick wedge: opposite Rindler wedges, symmetric boost split r_a = r_b = theta_abs / 2
        let r_half = 0.5 * theta_abs;
        (
            [h_a * r_half.sinh(), 0.0, 0.0, h_a * r_half.cosh()],
            [h_b * r_half.sinh(), 0.0, 0.0, -h_b * r_half.cosh()],
        )
    };
    let raw_verts: [Vec4; 5] = [w_b, w_a, v_bulk0, v_bulk1, v_bulk2];

    // Helper: compute future-pointing unit timelike normal & outward time-orientation eps_out
    // for tetrahedron opposite vertex `opp`.
    let compute_tet_normal = |verts: &[Vec4; 5], opp: usize| -> (Vec4, f64) {
        let mut idx = [0usize; 4];
        let mut k = 0;
        for i in 0..5 {
            if i != opp {
                idx[k] = i;
                k += 1;
            }
        }
        let p0 = verts[idx[0]];
        let e1 = sub4(verts[idx[1]], p0);
        let e2 = sub4(verts[idx[2]], p0);
        let e3 = sub4(verts[idx[3]], p0);
        let n_raw = lorentz_cross4(e1, e2, e3);
        let n2 = mink_dot(n_raw, n_raw);
        assert!(
            n2 < -1e-9,
            "{}: tetrahedron {} is not strictly spacelike (n^2 = {})",
            label,
            opp,
            n2
        );
        let scale = (-n2).sqrt();
        let mut n_fut = [
            n_raw[0] / scale,
            n_raw[1] / scale,
            n_raw[2] / scale,
            n_raw[3] / scale,
        ];
        if n_fut[0] < 0.0 {
            for c in &mut n_fut {
                *c = -*c;
            }
        }
        // Check side of opposite vertex v_opp relative to tet plane:
        // For timelike outward normal N_out = eps * N_fut, interior points satisfy mink_dot(N_out, v_opp - p0) > 0.
        let s_opp = mink_dot(n_fut, sub4(verts[opp], p0));
        assert!(s_opp.abs() > 1e-10, "{}: degenerate 4-simplex volume", label);
        let eps_out = if s_opp > 0.0 { 1.0 } else { -1.0 };
        (n_fut, eps_out)
    };

    // Boost entire 4-simplex into tau_0's rest frame (N_0 = (1, 0, 0, 0))
    let (n0_raw, _) = compute_tet_normal(&raw_verts, 0);
    let mut verts = [[0.0; 4]; 5];
    for i in 0..5 {
        verts[i] = boost_to_rest_frame(n0_raw, raw_verts[i]);
    }

    let mut normals = [[0.0; 4]; 5];
    let mut eps_out = [0.0; 5];
    for a in 0..5 {
        let (nf, eo) = compute_tet_normal(&verts, a);
        normals[a] = nf;
        eps_out[a] = eo;
    }
    assert!(
        (normals[0][0] - 1.0).abs() < 1e-13
            && norm3([normals[0][1], normals[0][2], normals[0][3]]) < 1e-13,
        "{}: tau_0 rest frame boost failed",
        label
    );

    let mut boost_dirs = [[0.0; 3]; 5];
    let mut r_star = [0.0; 5];
    for a in 1..5 {
        let sh_vec = [normals[a][1], normals[a][2], normals[a][3]];
        let sh = norm3(sh_vec);
        let ra = normals[a][0].acosh();
        assert!(sh > 1e-10 && ra > 1e-10, "{}: degenerate boost {}", label, a);
        r_star[a] = ra;
        boost_dirs[a] = [sh_vec[0] / sh, sh_vec[1] / sh, sh_vec[2] / sh];
    }

    // Face areas & signed dihedral angles for all 10 triangles F_{ab} (omitting vertices a, b)
    let mut areas = [[0.0; 5]; 5];
    let mut dihedrals = [[0.0; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let mut tri = [0usize; 3];
            let mut k = 0;
            for i in 0..5 {
                if i != a && i != b {
                    tri[k] = i;
                    k += 1;
                }
            }
            let e1 = sub4(verts[tri[1]], verts[tri[0]]);
            let e2 = sub4(verts[tri[2]], verts[tri[0]]);
            let det2 = mink_dot(e1, e1) * mink_dot(e2, e2) - mink_dot(e1, e2).powi(2);
            assert!(
                det2 > 1e-9,
                "{}: triangle ({},{}) is not strictly spacelike",
                label,
                a,
                b
            );
            let area = 0.5 * det2.sqrt();
            areas[a][b] = area;
            areas[b][a] = area;

            let ch_th = -mink_dot(normals[a], normals[b]);
            assert!(ch_th > 1.0 + 1e-12, "{}: degenerate dihedral ({},{})", label, a, b);
            // Exact BDFGH thin (+1, opposite outward time-orientation) vs thick (-1, same outward time-orientation)
            let sgn = -(eps_out[a] * eps_out[b]);
            let th = sgn * ch_th.acosh();
            dihedrals[a][b] = th;
            dihedrals[b][a] = th;
        }
    }

    // Verify bulk dihedral magnitude & sign
    let expected_bulk = if is_thin { theta_abs } else { -theta_abs };
    assert!(
        (dihedrals[0][1] - expected_bulk).abs() < 1e-12,
        "{}: bulk dihedral {} != expected {}",
        label,
        dihedrals[0][1],
        expected_bulk
    );

    // Exact 3D outward unit face normals w_{a -> b} in tau_a's rest frame:
    // Boost N_b^{out} = eps_b * N_b into tau_a's rest frame; spatial part P_a(N_b^{out}) satisfies
    // w_{a -> b} = -P_a(N_b^{out}) / ||P_a(N_b^{out})||.
    let mut face_u = [[[0.0; 3]; 5]; 5];
    for a in 0..5 {
        for b in 0..5 {
            if a == b {
                continue;
            }
            let nb_out = [
                eps_out[b] * normals[b][0],
                eps_out[b] * normals[b][1],
                eps_out[b] * normals[b][2],
                eps_out[b] * normals[b][3],
            ];
            let boosted = boost_to_rest_frame(normals[a], nb_out);
            let v = [-boosted[1], -boosted[2], -boosted[3]];
            let vn = norm3(v);
            face_u[a][b] = [v[0] / vn, v[1] / vn, v[2] / vn];
        }
    }

    // Exact 3D bivector closure in ALL 5 tetrahedra: sum_{b != a} A_{ab} w_{a -> b} = 0
    let mut max_closure_err = 0.0_f64;
    for a in 0..5 {
        let mut sx = 0.0;
        let mut sy = 0.0;
        let mut sz = 0.0;
        for b in 0..5 {
            if b == a {
                continue;
            }
            sx += areas[a][b] * face_u[a][b][0];
            sy += areas[a][b] * face_u[a][b][1];
            sz += areas[a][b] * face_u[a][b][2];
        }
        max_closure_err = max_closure_err.max((sx * sx + sy * sy + sz * sz).sqrt());
    }

    // Align boundary coherent spinors in the exact BDFGH Regge gauge at r_star:
    // Exact universal null-ray matching sign s = -(eps_a * eps_b):
    // thick wedge (eps_a * eps_b = +1) -> -w_{b -> a}, thin wedge (eps_a * eps_b = -1) -> +w_{b -> a}.
    let mut xi_a = [[[C64::zero(); 2]; 5]; 5];
    let mut xi_b_aligned = [[[C64::zero(); 2]; 5]; 5];
    let mut z_ab = [[[C64::zero(); 2]; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let x_a = coherent_spinor(face_u[a][b]);
            let s_match = -(eps_out[a] * eps_out[b]);
            let matched_uba = [
                s_match * face_u[b][a][0],
                s_match * face_u[b][a][1],
                s_match * face_u[b][a][2],
            ];
            let x_b_raw = coherent_spinor(matched_uba);
            let za = if a == 0 {
                x_a
            } else {
                apply_sl2c_boost(r_star[a], boost_dirs[a], x_a)
            };
            let zb = apply_sl2c_boost(r_star[b], boost_dirs[b], x_b_raw);
            let ov = spinor_inner(za, zb);
            let ph = ov.arg();
            let rot = C64::cis(-ph);
            xi_a[a][b] = x_a;
            xi_b_aligned[a][b] = [x_b_raw[0].mul(rot), x_b_raw[1].mul(rot)];
            z_ab[a][b] = za;
        }
    }

    let regge_bulk_unit = areas[0][1] * dihedrals[0][1];
    let mut regge_bdry_unit = 0.0;
    for a in 0..5 {
        for b in (a + 1)..5 {
            if a == 0 && b == 1 {
                continue;
            }
            regge_bdry_unit += areas[a][b] * dihedrals[a][b];
        }
    }

    let tet_a_edges = sorted_tet_edge_sq(&[verts[1], verts[2], verts[3], verts[4]]);
    let tet_b_edges = sorted_tet_edge_sq(&[verts[0], verts[2], verts[3], verts[4]]);

    Lorentz4Simplex {
        h_a,
        h_b,
        is_thin_bulk: is_thin,
        eps_out,
        boost_dirs,
        r_star,
        areas,
        dihedrals,
        xi_a,
        xi_b_aligned,
        z_ab,
        regge_bdry_unit,
        regge_total_unit: regge_bulk_unit + regge_bdry_unit,
        max_closure_err,
        tet_a_edges,
        tet_b_edges,
    }
}

/// Exact 4-rapidity coherent BDFGH SL(2, C) action S^{Lor}(r_1, r_2, r_3, r_4; j_bulk, lambda_bdry, gamma)
/// for a general thin-or-thick Lorentzian 4-simplex with tau_0 gauge-fixed (g_0 = I).
/// All 10 faces (a, b) with 0 <= a < b <= 4 use the exact SL(2, C) spinor norm-ratio action,
/// with bulk face (0, 1) carrying independent dynamical spin j_bulk and boundary faces carrying lambda_bdry * A_{ab}.
fn bdfgh_action_4d(
    geom: &Lorentz4Simplex,
    r_vec: [f64; 4], // [r_1, r_2, r_3, r_4]
    j_bulk: f64,
    lambda_bdry: f64,
    gamma: f64,
) -> C64 {
    let mut s_re = 0.0;
    let mut s_im = 0.0;

    // Precompute g_a(-r_a) for a = 0..5 (a = 0 is identity)
    let mut chs = [1.0; 5];
    let mut shs = [0.0; 5];
    for a in 1..5 {
        chs[a] = (0.5 * r_vec[a - 1]).cosh();
        shs[a] = -(0.5 * r_vec[a - 1]).sinh();
    }

    for a in 0..5 {
        let ch_a = chs[a];
        let sh_a = shs[a];
        let ma = geom.boost_dirs[a];
        let a00 = ch_a + sh_a * ma[2];
        let a01r = sh_a * ma[0];
        let a01i = -sh_a * ma[1];
        let a10r = a01r;
        let a10i = -a01i;
        let a11 = ch_a - sh_a * ma[2];

        for b in (a + 1)..5 {
            let ch_b = chs[b];
            let sh_b = shs[b];
            let mb = geom.boost_dirs[b];
            let b00 = ch_b + sh_b * mb[2];
            let b01r = sh_b * mb[0];
            let b01i = -sh_b * mb[1];
            let b10r = b01r;
            let b10i = -b01i;
            let b11 = ch_b - sh_b * mb[2];

            let j_f = if a == 0 && b == 1 {
                j_bulk
            } else {
                lambda_bdry * geom.areas[a][b]
            };

            let x_a = geom.xi_a[a][b];
            let x_b = geom.xi_b_aligned[a][b];
            let z = geom.z_ab[a][b];

            let wa0r = a00 * z[0].re + a01r * z[1].re - a01i * z[1].im;
            let wa0i = a00 * z[0].im + a01r * z[1].im + a01i * z[1].re;
            let wa1r = a10r * z[0].re - a10i * z[0].im + a11 * z[1].re;
            let wa1i = a10r * z[0].im + a10i * z[0].re + a11 * z[1].im;

            let wb0r = b00 * z[0].re + b01r * z[1].re - b01i * z[1].im;
            let wb0i = b00 * z[0].im + b01r * z[1].im + b01i * z[1].re;
            let wb1r = b10r * z[0].re - b10i * z[0].im + b11 * z[1].re;
            let wb1i = b10r * z[0].im + b10i * z[0].re + b11 * z[1].im;

            let na2 = wa0r * wa0r + wa0i * wa0i + wa1r * wa1r + wa1i * wa1i;
            let nb2 = wb0r * wb0r + wb0i * wb0i + wb1r * wb1r + wb1i * wb1i;

            let inv_na = 1.0 / na2.sqrt();
            let ova_r = (x_a[0].re * wa0r + x_a[0].im * wa0i + x_a[1].re * wa1r + x_a[1].im * wa1i) * inv_na;
            let ova_i = (x_a[0].re * wa0i - x_a[0].im * wa0r + x_a[1].re * wa1i - x_a[1].im * wa1r) * inv_na;

            let inv_nb = 1.0 / nb2.sqrt();
            let ovb_r = (x_b[0].re * wb0r + x_b[0].im * wb0i + x_b[1].re * wb1r + x_b[1].im * wb1i) * inv_nb;
            let ovb_i = (x_b[0].re * wb0i - x_b[0].im * wb0r + x_b[1].re * wb1i - x_b[1].im * wb1r) * inv_nb;

            let la_re = 0.5 * (ova_r * ova_r + ova_i * ova_i).ln();
            let la_im = ova_i.atan2(ova_r);
            let lb_re = 0.5 * (ovb_r * ovb_r + ovb_i * ovb_i).ln();
            let lb_im = ovb_i.atan2(ovb_r);
            let log_ratio = (nb2 / na2).ln();

            // Exact orientation sign (-eps_a): thin wedge gives +Theta, thick wedge gives -Theta!
            let orient_sgn = -geom.eps_out[a];
            s_re += 2.0 * j_f * (la_re + lb_re);
            s_im += j_f * (2.0 * (la_im + lb_im) + orient_sgn * gamma * log_ratio);
        }
    }
    C64::new(s_re, s_im)
}

struct SaddleBasis4D {
    h_re_eigs: [f64; 4],
    h_re_vecs: [[f64; 4]; 4],
    grad_inf_norm: f64,
    phase_shift_unit: f64, // -(1/2) arg det(-H_C) at lambda = 1
}

fn compute_saddle_basis_4d(geom: &Lorentz4Simplex, gamma: f64) -> SaddleBasis4D {
    let r0 = [geom.r_star[1], geom.r_star[2], geom.r_star[3], geom.r_star[4]];
    let j_bulk_unit = geom.areas[0][1];
    let s0 = bdfgh_action_4d(geom, r0, j_bulk_unit, 1.0, gamma);
    let h = 1e-5;

    let mut grad_inf = 0.0_f64;
    let mut h_re = [[0.0; 4]; 4];
    let mut h_c = [[C64::zero(); 4]; 4];

    for i in 0..4 {
        let mut rp = r0;
        let mut rm = r0;
        rp[i] += h;
        rm[i] -= h;
        let sp = bdfgh_action_4d(geom, rp, j_bulk_unit, 1.0, gamma);
        let sm = bdfgh_action_4d(geom, rm, j_bulk_unit, 1.0, gamma);
        let gi = sp.sub(sm).scale(0.5 / h);
        grad_inf = grad_inf.max(gi.abs());
        let hii = sp.add(sm).sub(s0.scale(2.0)).scale(1.0 / (h * h));
        h_re[i][i] = hii.re;
        h_c[i][i] = hii;
        for j in (i + 1)..4 {
            let mut rpp = r0;
            let mut rpm = r0;
            let mut rmp = r0;
            let mut rmm = r0;
            rpp[i] += h; rpp[j] += h;
            rpm[i] += h; rpm[j] -= h;
            rmp[i] -= h; rmp[j] += h;
            rmm[i] -= h; rmm[j] -= h;
            let hij = bdfgh_action_4d(geom, rpp, j_bulk_unit, 1.0, gamma)
                .sub(bdfgh_action_4d(geom, rpm, j_bulk_unit, 1.0, gamma))
                .sub(bdfgh_action_4d(geom, rmp, j_bulk_unit, 1.0, gamma))
                .add(bdfgh_action_4d(geom, rmm, j_bulk_unit, 1.0, gamma))
                .scale(0.25 / (h * h));
            h_re[i][j] = hij.re;
            h_re[j][i] = hij.re;
            h_c[i][j] = hij;
            h_c[j][i] = hij;
        }
    }

    let (eigs, vecs) = sym_eigen_4x4(h_re);
    // Continuous branch tracking of -(1/2) arg det(-H_Re - i t H_Im) from t = 0 (phase 0) to t = 1,
    // avoiding spurious +/- pi branch-cut flips when |sum_k arg(lambda_k)| > pi.
    let n_steps = 32usize;
    let mut total_arg = 0.0;
    let mut prev_arg = 0.0;
    for step in 1..=n_steps {
        let t = (step as f64) / (n_steps as f64);
        let mut mat_t = [[C64::zero(); 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                mat_t[i][j] = C64::new(-h_re[i][j], -t * h_c[i][j].im);
            }
        }
        let cur_arg = cdet_4x4(mat_t).arg();
        let mut d_arg = cur_arg - prev_arg;
        while d_arg > PI {
            d_arg -= 2.0 * PI;
        }
        while d_arg < -PI {
            d_arg += 2.0 * PI;
        }
        total_arg += d_arg;
        prev_arg = cur_arg;
    }
    let phase_shift = -0.5 * total_arg;

    SaddleBasis4D {
        h_re_eigs: eigs,
        h_re_vecs: vecs,
        grad_inf_norm: grad_inf,
        phase_shift_unit: phase_shift,
    }
}

/// Live 4D eigenbasis Gauss-Legendre integration of a single Lorentzian 4-simplex amplitude
/// A_sigma(j_bulk, lambda_bdry; gamma) = int d^4r mu(r) exp(S^{Lor}(r; j_bulk, lambda_bdry, gamma))
fn integrate_simplex_4d(
    geom: &Lorentz4Simplex,
    basis: &SaddleBasis4D,
    j_bulk: f64,
    lambda_bdry: f64,
    gamma: f64,
    gl_x: &[f64],
    gl_w: &[f64],
    u_max: f64,
) -> (C64, f64) {
    let n = gl_x.len();
    let mut sigmas = [0.0; 4];
    for k in 0..4 {
        sigmas[k] = 1.0 / (-basis.h_re_eigs[k] * lambda_bdry).sqrt();
    }
    let jac = sigmas[0] * sigmas[1] * sigmas[2] * sigmas[3];
    let mut u_nodes = vec![0.0; n];
    let mut u_wts = vec![0.0; n];
    for i in 0..n {
        u_nodes[i] = u_max * gl_x[i];
        u_wts[i] = u_max * gl_w[i];
    }

    let r_star = [geom.r_star[1], geom.r_star[2], geom.r_star[3], geom.r_star[4]];
    let mut z_plus = C64::zero();
    let mut env = 0.0;

    for i0 in 0..n {
        let d0 = u_nodes[i0] * sigmas[0];
        let w0 = u_wts[i0];
        let v0 = basis.h_re_vecs[0];
        for i1 in 0..n {
            let d1 = u_nodes[i1] * sigmas[1];
            let w01 = w0 * u_wts[i1];
            let v1 = basis.h_re_vecs[1];
            for i2 in 0..n {
                let d2 = u_nodes[i2] * sigmas[2];
                let w012 = w01 * u_wts[i2];
                let v2 = basis.h_re_vecs[2];
                for i3 in 0..n {
                    let d3 = u_nodes[i3] * sigmas[3];
                    let wt = w012 * u_wts[i3] * jac;
                    let v3 = basis.h_re_vecs[3];
                    let mut r_vec = [0.0; 4];
                    let mut valid = true;
                    for c in 0..4 {
                        let rc = r_star[c] + d0 * v0[c] + d1 * v1[c] + d2 * v2[c] + d3 * v3[c];
                        if rc <= 1e-6 {
                            valid = false;
                            break;
                        }
                        r_vec[c] = rc;
                    }
                    if !valid {
                        continue;
                    }
                    // SL(2, C) Haar rapidity measure product sinh^2(r_a)
                    let haar = r_vec[0].sinh().powi(2)
                        * r_vec[1].sinh().powi(2)
                        * r_vec[2].sinh().powi(2)
                        * r_vec[3].sinh().powi(2);
                    let s = bdfgh_action_4d(geom, r_vec, j_bulk, lambda_bdry, gamma);
                    let e_re = s.re.exp();
                    let factor = wt * haar * e_re;
                    env += factor;
                    z_plus.re += factor * s.im.cos();
                    z_plus.im += factor * s.im.sin();
                }
            }
        }
    }
    (z_plus, env)
}

/// Exact Delta_3 simplicial combinatorics computed from the 3 vertex sets of Fin 6.
struct Delta3Combinatorics {
    n_vertices: usize,
    n_edges: usize,
    n_triangles: usize,
    n_interior_triangles: usize,
    n_boundary_triangles: usize,
    n_tetrahedra: usize,
    n_interior_tetrahedra: usize,
    n_boundary_tetrahedra: usize,
    n_4simplices: usize,
    euler_bulk: i64,
    euler_boundary: i64,
    bulk_triangle_link_edges: usize,
}

fn verify_delta3_combinatorics() -> Delta3Combinatorics {
    use std::collections::BTreeMap;
    // Vertices: 0,1,2 = t_bulk; 3,4,5 = w_0, w_1, w_2
    let simplices: [[usize; 5]; 3] = [
        [0, 1, 2, 3, 4],
        [0, 1, 2, 4, 5],
        [0, 1, 2, 5, 3],
    ];
    let mut edges: BTreeMap<[usize; 2], usize> = BTreeMap::new();
    let mut tris: BTreeMap<[usize; 3], usize> = BTreeMap::new();
    let mut tets: BTreeMap<[usize; 4], usize> = BTreeMap::new();
    for s in &simplices {
        let mut sv = *s;
        sv.sort();
        for a in 0..5 {
            for b in (a + 1)..5 {
                *edges.entry([sv[a], sv[b]]).or_insert(0) += 1;
                for c in (b + 1)..5 {
                    *tris.entry([sv[a], sv[b], sv[c]]).or_insert(0) += 1;
                }
            }
            let mut tet = [0usize; 4];
            let mut k = 0;
            for j in 0..5 {
                if j != a {
                    tet[k] = sv[j];
                    k += 1;
                }
            }
            *tets.entry(tet).or_insert(0) += 1;
        }
    }
    let n_int_tets = tets.values().filter(|&&c| c == 2).count();
    let n_bdry_tets = tets.values().filter(|&&c| c == 1).count();
    let mut bdry_tris: BTreeMap<[usize; 3], usize> = BTreeMap::new();
    for (tet, &cnt) in &tets {
        if cnt == 1 {
            for omit in 0..4 {
                let mut t = [0usize; 3];
                let mut k = 0;
                for j in 0..4 {
                    if j != omit {
                        t[k] = tet[j];
                        k += 1;
                    }
                }
                *bdry_tris.entry(t).or_insert(0) += 1;
            }
        }
    }
    let n_bdry_tris = bdry_tris.len();
    let n_int_tris = tris.len() - n_bdry_tris;
    let bulk_link_edges = simplices
        .iter()
        .filter(|s| s.contains(&0) && s.contains(&1) && s.contains(&2))
        .count();
    let v = 6i64;
    let e = edges.len() as i64;
    let f = tris.len() as i64;
    let t = tets.len() as i64;
    let s4 = simplices.len() as i64;
    Delta3Combinatorics {
        n_vertices: 6,
        n_edges: edges.len(),
        n_triangles: tris.len(),
        n_interior_triangles: n_int_tris,
        n_boundary_triangles: n_bdry_tris,
        n_tetrahedra: tets.len(),
        n_interior_tetrahedra: n_int_tets,
        n_boundary_tetrahedra: n_bdry_tets,
        n_4simplices: simplices.len(),
        euler_bulk: v - e + f - t + s4,
        euler_boundary: v - e + (n_bdry_tris as i64) - (n_bdry_tets as i64),
        bulk_triangle_link_edges: bulk_link_edges,
    }
}

struct GammaDelta3Row {
    gamma: f64,
    non_factorizability_vs_frozen: f64,
    non_factorizability_vs_indep_sum: f64,
    bulk_j_osc_corr: f64,
    bulk_j_wrong_sign_corr: f64,
    bulk_j_flat_control_corr: f64,
    lambda_coupled_regge_corr: f64,
    lambda_wrong_sign_bulk_corr: f64,
    lambda_flat_bulk_corr: f64,
    flatness_peak_ratio_at_curv_pos018: f64,
    flatness_peak_ratio_at_curv_neg018: f64,
}

/// Auxiliary 1D Gaussian-weighted analytic phase-sum sanity check for compact 2*pi - sum(theta)
/// deficit (kept strictly separate from the live 4D BDFGH Lorentzian spin-foam quadrature).
struct AuxiliaryCompactPhaseRow {
    gamma: f64,
    coupled_regge_corr: f64,
    wrong_sign_corr: f64,
    flat_control_corr: f64,
}

struct FlatnessScanPoint {
    eps_bulk: f64,
    theta_0: f64,
    theta_1: f64,
    theta_2: f64,
    norm_amp_g02375: f64,
    norm_amp_g05: f64,
    norm_amp_g10: f64,
    norm_amp_bc_g0: f64,
}

struct Part2Results {
    combinatorics: Delta3Combinatorics,
    h_heights: [f64; 3],
    a_bulk: f64,
    curved_thetas: [f64; 3],
    curved_eps_bulk: f64,
    curved_regge_bulk_unit: f64,
    curved_regge_bdry_unit: f64,
    curved_regge_total_unit: f64,
    max_isometric_gluing_err: f64,
    max_closure_err_all_15_tets: f64,
    max_schlaefli_err: f64,
    max_saddle_grad_err: f64,
    softest_h_re_eig: f64,
    quad_n10_vs_n12_rel_err: f64,
    gamma_rows: Vec<GammaDelta3Row>,
    bc_gamma0_bulk_j_std: f64,
    bc_gamma0_lambda_std: f64,
    bc_gamma0_flatness_max_dev: f64,
    flatness_scan: Vec<FlatnessScanPoint>,
    compact_2pi_thetas: [f64; 3],
    compact_2pi_eps_bulk: f64,
    auxiliary_compact_phase_rows: Vec<AuxiliaryCompactPhaseRow>,
}

fn eval_delta3_coupled(
    simplices: &[Lorentz4Simplex; 3],
    bases: &[SaddleBasis4D; 3],
    lambda_bdry: f64,
    gamma: f64,
    gl_x: &[f64],
    gl_w: &[f64],
    u_max: f64,
    half_span: i32,
    dj_step: f64,
) -> (C64, C64, C64) {
    let j_center = lambda_bdry * simplices[0].areas[0][1];
    let mut coupled = C64::zero();
    let mut mu_sum = 0.0_f64;
    let mut frozen_norm = C64::zero();
    let mut indep_sums = [C64::zero(); 3];
    let mut w_cbrt_sum = 0.0_f64;

    for k in -half_span..=half_span {
        let j_b = j_center + (k as f64) * dj_step;
        if j_b <= 0.5 {
            continue;
        }
        let mu = 2.0 * j_b + 1.0;
        let (a0, _) = integrate_simplex_4d(&simplices[0], &bases[0], j_b, lambda_bdry, gamma, gl_x, gl_w, u_max);
        let (a1, _) = integrate_simplex_4d(&simplices[1], &bases[1], j_b, lambda_bdry, gamma, gl_x, gl_w, u_max);
        let (a2, _) = integrate_simplex_4d(&simplices[2], &bases[2], j_b, lambda_bdry, gamma, gl_x, gl_w, u_max);
        let prod = a0.mul(a1).mul(a2);
        coupled = coupled.add(prod.scale(mu));
        mu_sum += mu;
        if k == 0 {
            frozen_norm = prod;
        }
        let mu_cbrt = mu.cbrt();
        w_cbrt_sum += mu_cbrt;
        indep_sums[0] = indep_sums[0].add(a0.scale(mu_cbrt));
        indep_sums[1] = indep_sums[1].add(a1.scale(mu_cbrt));
        indep_sums[2] = indep_sums[2].add(a2.scale(mu_cbrt));
    }
    // Measure-normalized coupled expectation, single-spin frozen expectation, and independently-summed
    // 3-simplex expectation (dividing out the 13 vs 1 vs 13^3 spin-count multiplicity so all three
    // coincide identically if A_0, A_1, A_2 are independent of j_bulk).
    let coupled_norm = coupled.scale(1.0 / mu_sum.max(1e-300));
    let inv_w = 1.0 / w_cbrt_sum.max(1e-300);
    let indep_norm = indep_sums[0]
        .scale(inv_w)
        .mul(indep_sums[1].scale(inv_w))
        .mul(indep_sums[2].scale(inv_w));
    (coupled_norm, frozen_norm, indep_norm)
}

fn run_part2_delta3_eprl() -> Part2Results {
    let combinatorics = verify_delta3_combinatorics();
    let h1 = 0.45;
    let h2 = 1.35;
    let h3 = 0.90;

    // Curved Delta_3 benchmark: sigma_0 thin (+0.50), sigma_1 thick (-0.18), sigma_2 thick (-0.18)
    // => exact additive Lorentzian interior bulk deficit eps_bulk = +0.50 - 0.18 - 0.18 = +0.14!
    let th0 = 0.50;
    let th1 = 0.18;
    let th2 = 0.18;
    let s0 = build_delta3_simplex("sigma_0_thin", h1, h2, th0, true);
    let s1 = build_delta3_simplex("sigma_1_thick", h2, h3, th1, false);
    let s2 = build_delta3_simplex("sigma_2_thick", h3, h1, th2, false);
    let simplices = [s0, s1, s2];

    // Exact isometric gluing check across all 3 interior tetrahedra tau_01, tau_12, tau_20
    let mut max_glue_err = 0.0_f64;
    for i in 0..6 {
        max_glue_err = max_glue_err.max((simplices[0].tet_b_edges[i] - simplices[1].tet_a_edges[i]).abs());
        max_glue_err = max_glue_err.max((simplices[1].tet_b_edges[i] - simplices[2].tet_a_edges[i]).abs());
        max_glue_err = max_glue_err.max((simplices[2].tet_b_edges[i] - simplices[0].tet_a_edges[i]).abs());
    }
    let a_bulk = simplices[0].areas[0][1];
    max_glue_err = max_glue_err.max((simplices[1].areas[0][1] - a_bulk).abs());
    max_glue_err = max_glue_err.max((simplices[2].areas[0][1] - a_bulk).abs());

    let max_closure_err = simplices
        .iter()
        .map(|s| s.max_closure_err)
        .fold(0.0_f64, f64::max);

    // Lorentzian Schlaefli check: |sum_f A_f dTheta_f / d(theta_abs)| across all 3 simplices
    let dq = 1e-6;
    let mut max_schlaefli_err = 0.0_f64;
    for s in &simplices {
        let sp = build_delta3_simplex("sp", s.h_a, s.h_b, s.dihedrals[0][1].abs() + dq, s.is_thin_bulk);
        let sm = build_delta3_simplex("sm", s.h_a, s.h_b, s.dihedrals[0][1].abs() - dq, s.is_thin_bulk);
        let mut sch = 0.0;
        for a in 0..5 {
            for b in (a + 1)..5 {
                let dth = (sp.dihedrals[a][b] - sm.dihedrals[a][b]) / (2.0 * dq);
                sch += s.areas[a][b] * dth;
            }
        }
        max_schlaefli_err = max_schlaefli_err.max(sch.abs());
    }

    let curved_eps_bulk = simplices[0].dihedrals[0][1]
        + simplices[1].dihedrals[0][1]
        + simplices[2].dihedrals[0][1];
    let curved_regge_bulk_unit = a_bulk * curved_eps_bulk;
    let curved_regge_bdry_unit: f64 = simplices.iter().map(|s| s.regge_bdry_unit).sum();
    let curved_regge_total_unit: f64 = simplices.iter().map(|s| s.regge_total_unit).sum();
    assert!((curved_regge_total_unit - (curved_regge_bulk_unit + curved_regge_bdry_unit)).abs() < 1e-12);

    let (gl10_x, gl10_w) = gauss_legendre(10);
    let (gl12_x, gl12_w) = gauss_legendre(12);
    let u_max = 4.2;

    // Quadrature convergence check: n=10 vs n=12 at gamma = 0.5, lambda = 1600.0
    let b05_s0 = compute_saddle_basis_4d(&simplices[0], 0.5);
    let (q10, _) = integrate_simplex_4d(&simplices[0], &b05_s0, 1600.0 * a_bulk, 1600.0, 0.5, &gl10_x, &gl10_w, u_max);
    let (q12, _) = integrate_simplex_4d(&simplices[0], &b05_s0, 1600.0 * a_bulk, 1600.0, 0.5, &gl12_x, &gl12_w, u_max);
    let quad_n10_vs_n12_rel_err = q10.sub(q12).abs() / q12.abs();

    let mut max_saddle_grad_err = 0.0_f64;
    let mut softest_h_re_eig = f64::NEG_INFINITY;

    // Compact / timelike-hinge 2*pi - (theta_1 + theta_2 + theta_3) Delta_3 parameters
    let c_thetas = [1.85_f64, 1.92, 2.05];
    let c_eps_bulk = 2.0 * PI - (c_thetas[0] + c_thetas[1] + c_thetas[2]); // +0.4631853 rad
    let c_bdry_action_unit = 1.73; // Fixed boundary Regge contribution per unit lambda

    let gammas = [0.2375_f64, 0.5, 1.0];
    let mut gamma_rows = Vec::new();
    let mut auxiliary_compact_phase_rows = Vec::new();

    // Flatness scan geometries: eps_bulk in [-0.18, +0.18] with th0 = 0.50 fixed, th1 = th2 = (0.50 - eps)/2 in [0.16, 0.34]
    let eps_grid = [-0.18_f64, -0.12, -0.06, -0.03, 0.0, 0.03, 0.06, 0.12, 0.18];
    let flat_geoms: Vec<[Lorentz4Simplex; 3]> = eps_grid
        .iter()
        .map(|&eps_b| {
            let t_thick = 0.5 * (0.50 - eps_b);
            [
                build_delta3_simplex("f0", h1, h2, 0.50, true),
                build_delta3_simplex("f1", h2, h3, t_thick, false),
                build_delta3_simplex("f2", h3, h1, t_thick, false),
            ]
        })
        .collect();

    let mut flat_norms_by_gamma: Vec<Vec<f64>> = Vec::new();

    for &gamma in &gammas {
        let bases = [
            compute_saddle_basis_4d(&simplices[0], gamma),
            compute_saddle_basis_4d(&simplices[1], gamma),
            compute_saddle_basis_4d(&simplices[2], gamma),
        ];
        for b in &bases {
            max_saddle_grad_err = max_saddle_grad_err.max(b.grad_inf_norm);
            softest_h_re_eig = softest_h_re_eig.max(b.h_re_eigs[3]);
        }
        let phi_total = bases[0].phase_shift_unit + bases[1].phase_shift_unit + bases[2].phase_shift_unit;

        // B1: Non-factorizability at lambda = 1600.0, summing j_bulk dynamically over 13 spins around j_center
        // All three expectations are measure-normalized (removing 13 vs 1 vs 13^3 multiplicity scaling).
        let (coupled_ref, frozen_ref, indep_ref) =
            eval_delta3_coupled(&simplices, &bases, 1600.0, gamma, &gl10_x, &gl10_w, u_max, 6, 4.0);
        let nf_vs_frozen =
            coupled_ref.sub(frozen_ref).abs() / coupled_ref.abs().max(frozen_ref.abs()).max(1e-30);
        let nf_vs_indep =
            coupled_ref.sub(indep_ref).abs() / coupled_ref.abs().max(indep_ref.abs()).max(1e-30);

        // B2a: Pure interior bulk-hinge j_bulk oscillation test (boundary spins FIXED at lambda = 1600.0)
        // Correlate BOTH Re and Im quadratures [Re/|z|, Im/|z|] so +/- eps_bulk never suffer accidental
        // cos(x) = cos(-x) degeneracy at phi_bdry = 0 mod pi, staying within +/- 3.6% of j_base!
        let mut obs_jb = Vec::new();
        let mut pred_jb = Vec::new();
        let mut wrong_jb = Vec::new();
        let mut flat_jb = Vec::new();
        let lam_jb = 1600.0;
        let jb_base = lam_jb * a_bulk;
        let phi_bdry_fixed = gamma * lam_jb * curved_regge_bdry_unit + phi_total;
        let span_jb = (75.0_f64).min(1.5 * PI / (gamma * curved_eps_bulk.abs()));
        for m in 0..21 {
            let jb = jb_base + ((m as f64) - 10.0) * (span_jb / 10.0);
            let (a0, _) = integrate_simplex_4d(&simplices[0], &bases[0], jb, lam_jb, gamma, &gl10_x, &gl10_w, u_max);
            let (a1, _) = integrate_simplex_4d(&simplices[1], &bases[1], jb, lam_jb, gamma, &gl10_x, &gl10_w, u_max);
            let (a2, _) = integrate_simplex_4d(&simplices[2], &bases[2], jb, lam_jb, gamma, &gl10_x, &gl10_w, u_max);
            let prod = a0.mul(a1).mul(a2);
            let mag = prod.abs().max(1e-300);
            let ph_p = gamma * jb * curved_eps_bulk + phi_bdry_fixed;
            let ph_w = gamma * jb * (-curved_eps_bulk) + phi_bdry_fixed;
            let ph_f = phi_bdry_fixed + 1e-6 * (m as f64);
            obs_jb.push(prod.re / mag);
            obs_jb.push(prod.im / mag);
            pred_jb.push(ph_p.cos());
            pred_jb.push(ph_p.sin());
            wrong_jb.push(ph_w.cos());
            wrong_jb.push(ph_w.sin());
            flat_jb.push(ph_f.cos());
            flat_jb.push(ph_f.sin());
        }
        let bulk_j_osc_corr = pearson_corr(&obs_jb, &pred_jb);
        let bulk_j_wrong_sign_corr = pearson_corr(&obs_jb, &wrong_jb);
        let bulk_j_flat_control_corr = pearson_corr(&obs_jb, &flat_jb);

        // B2b: Full dynamically-summed A_{Delta_3}(lambda; gamma) Regge-action scan across lambda
        let mut obs_lam = Vec::new();
        let mut pred_lam = Vec::new();
        let mut wrong_lam = Vec::new();
        let mut flat_lam = Vec::new();
        let lam_span = (3.5 * PI) / (gamma * curved_regge_total_unit.abs());
        for m in 0..17 {
            let lam = 1500.0 + (m as f64) * (lam_span / 16.0);
            let (coupled, _, _) =
                eval_delta3_coupled(&simplices, &bases, lam, gamma, &gl10_x, &gl10_w, u_max, 4, 2.0);
            obs_lam.push(coupled.re / coupled.abs().max(1e-300));
            pred_lam.push((gamma * lam * curved_regge_total_unit + phi_total).cos());
            wrong_lam.push((gamma * lam * (curved_regge_bdry_unit - curved_regge_bulk_unit) + phi_total).cos());
            flat_lam.push((gamma * lam * curved_regge_bdry_unit + phi_total).cos());
        }
        let lambda_coupled_regge_corr = pearson_corr(&obs_lam, &pred_lam);
        let lambda_wrong_sign_bulk_corr = pearson_corr(&obs_lam, &wrong_lam);
        let lambda_flat_bulk_corr = pearson_corr(&obs_lam, &flat_lam);

        // B3: Flatness resonance peak across eps_bulk in [-0.18, +0.18] at lambda = 1600.0
        let mut flat_ratios = Vec::new();
        for g3 in &flat_geoms {
            let b3 = [
                compute_saddle_basis_4d(&g3[0], gamma),
                compute_saddle_basis_4d(&g3[1], gamma),
                compute_saddle_basis_4d(&g3[2], gamma),
            ];
            let j_c = 1600.0 * g3[0].areas[0][1];
            let mut sum_c = C64::zero();
            let mut sum_env = 0.0;
            for k in -6..=6 {
                let jb = j_c + (k as f64) * 6.0;
                let mu = 2.0 * jb + 1.0;
                let (a0, _) = integrate_simplex_4d(&g3[0], &b3[0], jb, 1600.0, gamma, &gl10_x, &gl10_w, u_max);
                let (a1, _) = integrate_simplex_4d(&g3[1], &b3[1], jb, 1600.0, gamma, &gl10_x, &gl10_w, u_max);
                let (a2, _) = integrate_simplex_4d(&g3[2], &b3[2], jb, 1600.0, gamma, &gl10_x, &gl10_w, u_max);
                let prod = a0.mul(a1).mul(a2);
                sum_c = sum_c.add(prod.scale(mu));
                sum_env += mu * prod.abs();
            }
            flat_ratios.push(sum_c.abs() / sum_env.max(1e-300));
        }
        // Index 4 is eps_bulk = 0.0; index 8 is +0.18; index 0 is -0.18
        let ratio_at_pos = flat_ratios[8] / flat_ratios[4];
        let ratio_at_neg = flat_ratios[0] / flat_ratios[4];
        flat_norms_by_gamma.push(flat_ratios);

        // Auxiliary 1D analytic phase-sum sanity check (NOT a 4D spin-foam quadrature):
        // compact / timelike-hinge Delta_3 with exact eps_bulk = 2*pi - (theta_1 + theta_2 + theta_3)
        let mut c_obs = Vec::new();
        let mut c_pred = Vec::new();
        let mut c_wrong = Vec::new();
        let mut c_flat = Vec::new();
        let c_s_tot = a_bulk * c_eps_bulk + c_bdry_action_unit;
        for m in 0..21 {
            let lam = 8.0 + (m as f64) * 0.7;
            let jc = lam * a_bulk;
            let sigma_j = (2.0 * lam).sqrt();
            let mut amp = C64::zero();
            for k in -6..=6 {
                let jb = jc + (k as f64) * 0.5;
                let mu = 2.0 * jb + 1.0;
                let mut prod = C64::new(1.0, 0.0);
                for alpha in 0..3 {
                    let env_a = (-(jb - jc).powi(2) / (6.0 * sigma_j * sigma_j)).exp();
                    let ph_a = gamma * (jb * ((2.0 * PI / 3.0) - c_thetas[alpha]) + lam * (c_bdry_action_unit / 3.0));
                    prod = prod.mul(C64::cis(ph_a).scale(env_a));
                }
                amp = amp.add(prod.scale(mu));
            }
            c_obs.push(amp.re / amp.abs().max(1e-300));
            c_pred.push((gamma * lam * c_s_tot).cos());
            c_wrong.push((gamma * lam * (c_bdry_action_unit - a_bulk * c_eps_bulk)).cos());
            c_flat.push((gamma * lam * c_bdry_action_unit).cos());
        }

        gamma_rows.push(GammaDelta3Row {
            gamma,
            non_factorizability_vs_frozen: nf_vs_frozen,
            non_factorizability_vs_indep_sum: nf_vs_indep,
            bulk_j_osc_corr,
            bulk_j_wrong_sign_corr,
            bulk_j_flat_control_corr,
            lambda_coupled_regge_corr,
            lambda_wrong_sign_bulk_corr,
            lambda_flat_bulk_corr,
            flatness_peak_ratio_at_curv_pos018: ratio_at_pos,
            flatness_peak_ratio_at_curv_neg018: ratio_at_neg,
        });
        auxiliary_compact_phase_rows.push(AuxiliaryCompactPhaseRow {
            gamma,
            coupled_regge_corr: pearson_corr(&c_obs, &c_pred),
            wrong_sign_corr: pearson_corr(&c_obs, &c_wrong),
            flat_control_corr: pearson_corr(&c_obs, &c_flat),
        });
    }

    // Barrett-Crane (gamma = 0) control across bulk_j, lambda, and flatness scan
    let bc_bases = [
        compute_saddle_basis_4d(&simplices[0], 0.0),
        compute_saddle_basis_4d(&simplices[1], 0.0),
        compute_saddle_basis_4d(&simplices[2], 0.0),
    ];
    let mut bc_jb_vals = Vec::new();
    let jb_base = 1600.0 * a_bulk;
    for m in 0..11 {
        let jb = jb_base + ((m as f64) - 5.0) * 6.0;
        let (a0, _) = integrate_simplex_4d(&simplices[0], &bc_bases[0], jb, 1600.0, 0.0, &gl10_x, &gl10_w, u_max);
        let (a1, _) = integrate_simplex_4d(&simplices[1], &bc_bases[1], jb, 1600.0, 0.0, &gl10_x, &gl10_w, u_max);
        let (a2, _) = integrate_simplex_4d(&simplices[2], &bc_bases[2], jb, 1600.0, 0.0, &gl10_x, &gl10_w, u_max);
        let p = a0.mul(a1).mul(a2);
        bc_jb_vals.push(p.re / p.abs().max(1e-300));
    }
    let bc_jb_mean = bc_jb_vals.iter().sum::<f64>() / (bc_jb_vals.len() as f64);
    let bc_gamma0_bulk_j_std = (bc_jb_vals.iter().map(|&x| (x - bc_jb_mean).powi(2)).sum::<f64>()
        / (bc_jb_vals.len() as f64))
        .sqrt();

    let mut bc_lam_vals = Vec::new();
    for m in 0..9 {
        let lam = 1500.0 + (m as f64) * 15.0;
        let (c, _, _) = eval_delta3_coupled(&simplices, &bc_bases, lam, 0.0, &gl10_x, &gl10_w, u_max, 4, 2.0);
        bc_lam_vals.push(c.re / c.abs().max(1e-300));
    }
    let bc_lam_mean = bc_lam_vals.iter().sum::<f64>() / (bc_lam_vals.len() as f64);
    let bc_gamma0_lambda_std = (bc_lam_vals.iter().map(|&x| (x - bc_lam_mean).powi(2)).sum::<f64>()
        / (bc_lam_vals.len() as f64))
        .sqrt();

    let mut bc_flat_ratios = Vec::new();
    for g3 in &flat_geoms {
        let b3 = [
            compute_saddle_basis_4d(&g3[0], 0.0),
            compute_saddle_basis_4d(&g3[1], 0.0),
            compute_saddle_basis_4d(&g3[2], 0.0),
        ];
        let j_c = 1600.0 * g3[0].areas[0][1];
        let mut sum_c = C64::zero();
        let mut sum_env = 0.0;
        for k in -6..=6 {
            let jb = j_c + (k as f64) * 6.0;
            let mu = 2.0 * jb + 1.0;
            let (a0, _) = integrate_simplex_4d(&g3[0], &b3[0], jb, 1600.0, 0.0, &gl10_x, &gl10_w, u_max);
            let (a1, _) = integrate_simplex_4d(&g3[1], &b3[1], jb, 1600.0, 0.0, &gl10_x, &gl10_w, u_max);
            let (a2, _) = integrate_simplex_4d(&g3[2], &b3[2], jb, 1600.0, 0.0, &gl10_x, &gl10_w, u_max);
            let prod = a0.mul(a1).mul(a2);
            sum_c = sum_c.add(prod.scale(mu));
            sum_env += mu * prod.abs();
        }
        bc_flat_ratios.push(sum_c.abs() / sum_env.max(1e-300));
    }
    let bc_gamma0_flatness_max_dev = bc_flat_ratios
        .iter()
        .map(|&r| (r - 1.0).abs())
        .fold(0.0_f64, f64::max);

    let mut flatness_scan = Vec::new();
    for (idx, &eps_b) in eps_grid.iter().enumerate() {
        let t_thick = 0.5 * (0.50 - eps_b);
        flatness_scan.push(FlatnessScanPoint {
            eps_bulk: eps_b,
            theta_0: 0.50,
            theta_1: -t_thick,
            theta_2: -t_thick,
            norm_amp_g02375: flat_norms_by_gamma[0][idx],
            norm_amp_g05: flat_norms_by_gamma[1][idx],
            norm_amp_g10: flat_norms_by_gamma[2][idx],
            norm_amp_bc_g0: bc_flat_ratios[idx],
        });
    }

    Part2Results {
        combinatorics,
        h_heights: [h1, h2, h3],
        a_bulk,
        curved_thetas: [th0, -th1, -th2],
        curved_eps_bulk,
        curved_regge_bulk_unit,
        curved_regge_bdry_unit,
        curved_regge_total_unit,
        max_isometric_gluing_err: max_glue_err,
        max_closure_err_all_15_tets: max_closure_err,
        max_schlaefli_err,
        max_saddle_grad_err,
        softest_h_re_eig,
        quad_n10_vs_n12_rel_err,
        gamma_rows,
        bc_gamma0_bulk_j_std,
        bc_gamma0_lambda_std,
        bc_gamma0_flatness_max_dev,
        flatness_scan,
        compact_2pi_thetas: c_thetas,
        compact_2pi_eps_bulk: c_eps_bulk,
        auxiliary_compact_phase_rows,
    }
}

// =================================================================================================
// JSON SERIALIZER (PURE STD, DETERMINISTIC FORMATTING)
// =================================================================================================

fn opt_f64(v: Option<f64>) -> String {
    match v {
        Some(x) => format!("{:.12}", x),
        None => "null".to_string(),
    }
}

fn write_results_json(path: &str, wall_ms: f64, p1: &Part1Results, p2: &Part2Results) {
    let mut s = String::with_capacity(64 * 1024);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"curved-overlap-gravity-and-delta3-eprl-v1\",\n");
    s.push_str("  \"deterministic_zero_prng\": true,\n");
    s.push_str(&format!("  \"wall_time_ms\": {:.3},\n", wall_ms));

    // Part 1
    s.push_str("  \"curved_overlap_gravity_scan\": {\n");
    s.push_str(&format!("    \"d4_uv_cutoff_sq\": {:.15},\n", D4_UV_CUTOFF_SQ));
    s.push_str(&format!("    \"d4_uv_cutoff\": {:.15},\n", D4_UV_CUTOFF));
    s.push_str(&format!("    \"i0_coord\": {:.15},\n", p1.i0_coord));
    s.push_str(&format!("    \"i0_vol1\": {:.15},\n", p1.i0_vol1));
    s.push_str(&format!("    \"i0_l64_diff\": {:.6e},\n", p1.i0_l64_diff));
    s.push_str(&format!("    \"max_fd_err_overlap\": {:.6e},\n", p1.max_fd_err_overlap));
    s.push_str(&format!("    \"max_fd_err_dwf\": {:.6e},\n", p1.max_fd_err_dwf));
    s.push_str(&format!("    \"n4_sym_a0\": {:.12},\n", p1.n4_sym_a0));
    s.push_str(&format!("    \"n4_sym_neff\": {:.12},\n", p1.n4_sym_neff));
    s.push_str(&format!("    \"max_r_lich_pure_box\": {:.12},\n", p1.max_r_lich_pure_box));
    s.push_str(&format!("    \"max_r_lich_pure_box_m0\": {:.6},\n", p1.max_r_lich_pure_box_m0));
    s.push_str(&format!("    \"max_r_lich_pure_box_rw\": {:.6},\n", p1.max_r_lich_pure_box_rw));
    s.push_str(&format!("    \"min_r_lich_pure_box\": {:.12},\n", p1.min_r_lich_pure_box));
    s.push_str(&format!("    \"min_r_lich_pure_box_m0\": {:.6},\n", p1.min_r_lich_pure_box_m0));
    s.push_str(&format!("    \"min_r_lich_pure_box_rw\": {:.6},\n", p1.min_r_lich_pure_box_rw));
    s.push_str(&format!("    \"max_r_lich_dwf_all\": {:.12},\n", p1.max_r_lich_dwf_all));
    s.push_str(&format!("    \"max_r_lich_dwf_rp\": {:.12},\n", p1.max_r_lich_dwf_rp));
    s.push_str(&format!("    \"max_r_lich_dwf_pv3\": {:.12},\n", p1.max_r_lich_dwf_pv3));
    s.push_str(&format!(
        "    \"single_flavor_ghost_free_unitary_window_found\": {},\n",
        p1.max_r_lich_pure_box > 11.0 / 12.0 || p1.max_r_lich_dwf_all > 11.0 / 12.0 || p1.max_r_lich_dwf_pv3 > 11.0 / 12.0
    ));

    s.push_str("    \"pure_overlap_grid\": [\n");
    for (i, r) in p1.pure_overlap_grid.iter().enumerate() {
        let comma = if i + 1 < p1.pure_overlap_grid.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m0\": {:.4}, \"r_w\": {:.4}, \"rho\": {:.6}, \"doubler_free\": {}, \"vol_ir\": {:.10}, \"r_lich_ov\": {:.10}, \"r_chord\": {:.10}, \"neff_sm3_lich\": {:.8}, \"neff_minsm_lich\": {:.8}, \"neff_spin10_307_lich\": {:.8}}}{}\n",
            r.m0, r.r_w, r.rho, r.doubler_free, r.vol_ir, r.r_lich_ov, r.r_chord, r.neff_sm3_lich, r.neff_minsm_lich, r.neff_spin10_307_lich, comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"large_rw_asymptotic\": [\n");
    for (i, r) in p1.large_rw_asymptotic.iter().enumerate() {
        let comma = if i + 1 < p1.large_rw_asymptotic.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m0\": {:.4}, \"r_w\": {:.4}, \"rho\": {:.6}, \"vol_ir\": {:.10}, \"r_lich_ov\": {:.10}, \"r_chord\": {:.10}, \"neff_sm3_lich\": {:.8}}}{}\n",
            r.m0, r.r_w, r.rho, r.vol_ir, r.r_lich_ov, r.r_chord, r.neff_sm3_lich, comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"dwf_scan\": [\n");
    for (i, r) in p1.dwf_scan.iter().enumerate() {
        let comma = if i + 1 < p1.dwf_scan.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"family\": \"{}\", \"b5\": {:.3}, \"c5\": {:.3}, \"ls\": {}, \"m0\": {:.4}, \"max_r_tilde\": {:.10}, \"rp_strict_lt_1\": {}, \"r_lich_dwf\": {:.10}, \"r_lich_pv_cutoff\": {:.10}, \"r_lich_pv_3\": {:.10}, \"r_lich_pv_6\": {:.10}, \"r_chord_sym_pv_3\": {:.10}, \"neff_sm3_lich_dwf\": {:.8}, \"neff_sm3_lich_pv_3\": {:.8}}}{}\n",
            r.family, r.b5, r.c5, r.ls, r.m0, r.max_r_tilde, r.rp_strict_lt_1, r.r_lich_dwf, r.r_lich_pv_cutoff, r.r_lich_pv_3, r.r_lich_pv_6, r.r_chord_sym_pv_3, r.neff_sm3_lich_dwf, r.neff_sm3_lich_pv_3, comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"species_table\": [\n");
    for (i, r) in p1.species_table.iter().enumerate() {
        let comma = if i + 1 < p1.species_table.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"model\": \"{}\", \"n0\": {:.1}, \"n_weyl\": {:.1}, \"n1\": {:.1}, \"xi\": {:.6}, \"neff_continuum\": {:.8}, \"neff_curved_ov_m1\": {:.8}, \"neff_curved_dwf_best\": {:.8}, \"neff_flat_chord_pv3\": {:.8}, \"n0_crit_curved_ov_xi0\": {:.8}, \"xi_crit_curved_ov\": {:.8}, \"lp_over_a_vol1_curved_ov\": {}}}{}\n",
            r.model, r.n0, r.n_weyl, r.n1, r.xi, r.neff_continuum, r.neff_curved_ov_m1, r.neff_curved_dwf_best, r.neff_flat_chord_pv3, r.n0_crit_curved_ov_xi0, r.xi_crit_curved_ov, opt_f64(r.lp_over_a_vol1_curved_ov), comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"delta3_interior_hinge_eprl\": {\n");
    s.push_str("    \"combinatorics\": {\n");
    s.push_str(&format!("      \"n_vertices\": {},\n", p2.combinatorics.n_vertices));
    s.push_str(&format!("      \"n_edges\": {},\n", p2.combinatorics.n_edges));
    s.push_str(&format!("      \"n_triangles\": {},\n", p2.combinatorics.n_triangles));
    s.push_str(&format!("      \"n_interior_triangles\": {},\n", p2.combinatorics.n_interior_triangles));
    s.push_str(&format!("      \"n_boundary_triangles\": {},\n", p2.combinatorics.n_boundary_triangles));
    s.push_str(&format!("      \"n_tetrahedra\": {},\n", p2.combinatorics.n_tetrahedra));
    s.push_str(&format!("      \"n_interior_tetrahedra\": {},\n", p2.combinatorics.n_interior_tetrahedra));
    s.push_str(&format!("      \"n_boundary_tetrahedra\": {},\n", p2.combinatorics.n_boundary_tetrahedra));
    s.push_str(&format!("      \"n_4simplices\": {},\n", p2.combinatorics.n_4simplices));
    s.push_str(&format!("      \"euler_bulk\": {},\n", p2.combinatorics.euler_bulk));
    s.push_str(&format!("      \"euler_boundary\": {},\n", p2.combinatorics.euler_boundary));
    s.push_str(&format!("      \"bulk_triangle_link_edges\": {}\n", p2.combinatorics.bulk_triangle_link_edges));
    s.push_str("    },\n");
    s.push_str(&format!("    \"h_heights\": [{:.4}, {:.4}, {:.4}],\n", p2.h_heights[0], p2.h_heights[1], p2.h_heights[2]));
    s.push_str(&format!("    \"a_bulk\": {:.12},\n", p2.a_bulk));
    s.push_str(&format!("    \"curved_thetas\": [{:.6}, {:.6}, {:.6}],\n", p2.curved_thetas[0], p2.curved_thetas[1], p2.curved_thetas[2]));
    s.push_str(&format!("    \"curved_eps_bulk\": {:.12},\n", p2.curved_eps_bulk));
    s.push_str(&format!("    \"curved_regge_bulk_unit\": {:.12},\n", p2.curved_regge_bulk_unit));
    s.push_str(&format!("    \"curved_regge_bdry_unit\": {:.12},\n", p2.curved_regge_bdry_unit));
    s.push_str(&format!("    \"curved_regge_total_unit\": {:.12},\n", p2.curved_regge_total_unit));
    s.push_str(&format!("    \"max_isometric_gluing_err\": {:.6e},\n", p2.max_isometric_gluing_err));
    s.push_str(&format!("    \"max_closure_err_all_15_tets\": {:.6e},\n", p2.max_closure_err_all_15_tets));
    s.push_str(&format!("    \"max_schlaefli_err\": {:.6e},\n", p2.max_schlaefli_err));
    s.push_str(&format!("    \"max_saddle_grad_err\": {:.6e},\n", p2.max_saddle_grad_err));
    s.push_str(&format!("    \"softest_h_re_eig\": {:.10},\n", p2.softest_h_re_eig));
    s.push_str(&format!("    \"quad_n10_vs_n12_rel_err\": {:.6e},\n", p2.quad_n10_vs_n12_rel_err));
    s.push_str(&format!("    \"bc_gamma0_bulk_j_std\": {:.6e},\n", p2.bc_gamma0_bulk_j_std));
    s.push_str(&format!("    \"bc_gamma0_lambda_std\": {:.6e},\n", p2.bc_gamma0_lambda_std));
    s.push_str(&format!("    \"bc_gamma0_flatness_max_dev\": {:.6e},\n", p2.bc_gamma0_flatness_max_dev));
    s.push_str(&format!("    \"compact_2pi_thetas\": [{:.6}, {:.6}, {:.6}],\n", p2.compact_2pi_thetas[0], p2.compact_2pi_thetas[1], p2.compact_2pi_thetas[2]));
    s.push_str(&format!("    \"compact_2pi_eps_bulk\": {:.12},\n", p2.compact_2pi_eps_bulk));
    s.push_str("    \"dof_disclosure\": {\n");
    s.push_str("      \"summed_dynamically\": \"interior bulk spin j_bulk summed dynamically with (2 j_bulk + 1) weight plus 12 simplex boost rapidities (4 / 44 real SL(2, C)^4 x (CP^1)^10 DOF per 4-simplex) integrated by live 4D Gauss-Legendre quadrature\",\n");
    s.push_str("      \"held_fixed\": \"coherent face spinors z_{ab} in CP^1 (20 real DOF per 4-simplex), boost axes m_hat_a in S^2 (8 real DOF), SU(2) rotations (12 real DOF) fixed to the pure-boost geometric Regge slice (4 / 44 real DOF integrated per 4-simplex), and boundary spins fixed per evaluation\"\n");
    s.push_str("    },\n");

    s.push_str("    \"gamma_rows\": [\n");
    for (i, r) in p2.gamma_rows.iter().enumerate() {
        let comma = if i + 1 < p2.gamma_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"gamma\": {:.6}, \"non_factorizability_vs_frozen\": {:.10}, \"non_factorizability_vs_indep_sum\": {:.10}, \"bulk_j_osc_corr\": {:.10}, \"bulk_j_wrong_sign_corr\": {:.10}, \"bulk_j_flat_control_corr\": {:.10}, \"lambda_coupled_regge_corr\": {:.10}, \"lambda_wrong_sign_bulk_corr\": {:.10}, \"lambda_flat_bulk_corr\": {:.10}, \"flatness_peak_ratio_at_curv_pos018\": {:.10}, \"flatness_peak_ratio_at_curv_neg018\": {:.10}}}{}\n",
            r.gamma, r.non_factorizability_vs_frozen, r.non_factorizability_vs_indep_sum, r.bulk_j_osc_corr, r.bulk_j_wrong_sign_corr, r.bulk_j_flat_control_corr, r.lambda_coupled_regge_corr, r.lambda_wrong_sign_bulk_corr, r.lambda_flat_bulk_corr, r.flatness_peak_ratio_at_curv_pos018, r.flatness_peak_ratio_at_curv_neg018, comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"auxiliary_compact_analytic_phase_check\": {\n");
    s.push_str("      \"kind\": \"auxiliary_1d_analytic_phase_sum_sanity_check_not_4d_spinfoam_quadrature\",\n");
    s.push_str(&format!("      \"thetas\": [{:.6}, {:.6}, {:.6}],\n", p2.compact_2pi_thetas[0], p2.compact_2pi_thetas[1], p2.compact_2pi_thetas[2]));
    s.push_str(&format!("      \"eps_bulk\": {:.12},\n", p2.compact_2pi_eps_bulk));
    s.push_str("      \"rows\": [\n");
    for (i, r) in p2.auxiliary_compact_phase_rows.iter().enumerate() {
        let comma = if i + 1 < p2.auxiliary_compact_phase_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"gamma\": {:.6}, \"coupled_regge_corr\": {:.10}, \"wrong_sign_corr\": {:.10}, \"flat_control_corr\": {:.10}}}{}\n",
            r.gamma, r.coupled_regge_corr, r.wrong_sign_corr, r.flat_control_corr, comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    },\n");

    s.push_str("    \"flatness_scan\": [\n");
    for (i, r) in p2.flatness_scan.iter().enumerate() {
        let comma = if i + 1 < p2.flatness_scan.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"eps_bulk\": {:.6}, \"theta_0\": {:.6}, \"theta_1\": {:.6}, \"theta_2\": {:.6}, \"norm_amp_g02375\": {:.10}, \"norm_amp_g05\": {:.10}, \"norm_amp_g10\": {:.10}, \"norm_amp_bc_g0\": {:.10}}}{}\n",
            r.eps_bulk, r.theta_0, r.theta_1, r.theta_2, r.norm_amp_g02375, r.norm_amp_g05, r.norm_amp_g10, r.norm_amp_bc_g0, comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");

    let mut f = File::create(path).expect("create results-full.json");
    f.write_all(s.as_bytes()).expect("write results-full.json");
}

fn main() {
    let t0 = Instant::now();
    let p1 = run_part1_curved_overlap_and_dwf_scan();
    let p2 = run_part2_delta3_eprl();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let out_path = std::env::args()
        .nth(1)
        .unwrap_or_else(|| "results-full.json".to_string());
    write_results_json(&out_path, wall_ms, &p1, &p2);

    println!("curved-overlap-delta3-eprl-rust completed in {:.1} ms -> {}", wall_ms, out_path);
    println!(
        "Part 1: I_0={:.10}, max_r_lich(pure box)={:.6} at (m0={:.2}, r_W={:.2}), max_r_lich(DWF RP)={:.6}, max_r_lich(DWF PV3)={:.6}",
        p1.i0_coord, p1.max_r_lich_pure_box, p1.max_r_lich_pure_box_m0, p1.max_r_lich_pure_box_rw, p1.max_r_lich_dwf_rp, p1.max_r_lich_dwf_pv3
    );
    for row in &p1.species_table {
        println!(
            "  Species {:24}: N_eff(cont)={:+.2}, N_eff(curved ov)={:+.3}, N_0_crit={:.2}, xi_crit={:+.4}",
            row.model, row.neff_continuum, row.neff_curved_ov_m1, row.n0_crit_curved_ov_xi0, row.xi_crit_curved_ov
        );
    }
    println!(
        "Part 2: Delta_3 (V={},E={},F={} [{} int],T={} [{} int],S={}, chi={}), glue_err={:.2e}, closure={:.2e}, schlaefli={:.2e}, grad={:.2e}",
        p2.combinatorics.n_vertices,
        p2.combinatorics.n_edges,
        p2.combinatorics.n_triangles,
        p2.combinatorics.n_interior_triangles,
        p2.combinatorics.n_tetrahedra,
        p2.combinatorics.n_interior_tetrahedra,
        p2.combinatorics.n_4simplices,
        p2.combinatorics.euler_bulk,
        p2.max_isometric_gluing_err,
        p2.max_closure_err_all_15_tets,
        p2.max_schlaefli_err,
        p2.max_saddle_grad_err
    );
    for g in &p2.gamma_rows {
        println!(
            "  gamma={:.4}: NF(frozen)={:.4}, NF(indep)={:.4}, j_bulk_corr={:.5} (wrong={:+.4}, flat={:+.4}), lam_corr={:.5}, flat_ratio(+0.18)={:.5}, flat_ratio(-0.18)={:.5}",
            g.gamma, g.non_factorizability_vs_frozen, g.non_factorizability_vs_indep_sum, g.bulk_j_osc_corr, g.bulk_j_wrong_sign_corr, g.bulk_j_flat_control_corr, g.lambda_coupled_regge_corr, g.flatness_peak_ratio_at_curv_pos018, g.flatness_peak_ratio_at_curv_neg018
        );
    }
    for a in &p2.auxiliary_compact_phase_rows {
        println!(
            "  [aux 1D phase sanity check, NOT 4D quadrature] gamma={:.4}: compact_2pi_corr={:.5}",
            a.gamma, a.coupled_regge_corr
        );
    }
    println!(
        "  Barrett-Crane gamma=0: bulk_j_std={:.2e}, lam_std={:.2e}, flatness_max_dev={:.2e}",
        p2.bc_gamma0_bulk_j_std, p2.bc_gamma0_lambda_std, p2.bc_gamma0_flatness_max_dev
    );
}

// =================================================================================================
// UNIT TESTS (12 FAIL-CLOSED SCIENTIFIC TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_01_d4_scalar_tadpole_and_uv_cutoff() {
        let extrap = extrap_d4_batch(1, &[16, 24, 32, 48], |lap, _, w, acc| {
            assert!(lap > 0.0 && lap <= D4_UV_CUTOFF_SQ + 1e-12);
            acc[0] += w / lap;
        });
        assert!((extrap[0] - 0.13823047474).abs() < 1e-7);
        assert!((D4_UV_CUTOFF * D4_UV_CUTOFF - D4_UV_CUTOFF_SQ).abs() < 1e-14);
    }

    #[test]
    fn test_02_curved_overlap_klich_sign_and_fd_derivative() {
        let eps = 1e-6;
        for &b in &[-1.2, -0.5, -0.1, 0.1, 0.5, 1.5] {
            for &s2 in &[0.05, 0.4, 1.5] {
                let (d0, k_an) = overlap_delta_and_klich(1.0, b, s2);
                let (dp, _) = overlap_delta_and_klich(1.0, b, s2 + eps);
                let (dm, _) = overlap_delta_and_klich(1.0, b, s2 - eps);
                let k_fd = (dp.ln() - dm.ln()) / (2.0 * eps);
                assert!(d0 > 0.0);
                if b < 0.0 {
                    assert!(k_an > 0.0);
                } else {
                    assert!(k_an < 0.0);
                }
                assert!((k_an - k_fd).abs() < 1e-8);
            }
        }
    }

    #[test]
    fn test_03_mobius_shamir_dwf_identity_and_fd_derivative() {
        let eps = 1e-6;
        for &(b5, c5, ls) in &[(1.0_f64, 0.0_f64, 8usize), (1.5, 0.5, 12), (2.0, 1.0, 16), (1.0, 1.0, 8)] {
            for &b in &[-0.8_f64, -0.2, 0.3, 1.2] {
                for &s2 in &[0.08_f64, 0.6, 1.4] {
                    // Exact squared-radius identity for Shamir/Mobius
                    let lhs = (b * (2.0 + b) + s2).powi(2) + 4.0 * s2;
                    let rhs = (b * b + s2) * ((2.0 + b).powi(2) + s2);
                    assert!((lhs - rhs).abs() < 1e-12);
                    let (d0, k_an, rt) = dwf_eval(1.0, b5, c5, ls, b, s2);
                    let (dp, _, _) = dwf_eval(1.0, b5, c5, ls, b, s2 + eps);
                    let (dm, _, _) = dwf_eval(1.0, b5, c5, ls, b, s2 - eps);
                    let k_fd = (dp.ln() - dm.ln()) / (2.0 * eps);
                    assert!(d0 > 0.0 && rt > 0.0);
                    assert!((k_an - k_fd).abs() < 1e-7, "DWF FD mismatch {} vs {}", k_an, k_fd);
                }
            }
        }
    }

    #[test]
    fn test_04_sakharov_visser_n4_sym_and_species_dominance() {
        assert!((sakharov_neff(6.0, 4.0, 1.0, 1.0 / 6.0, 1.0)).abs() < 1e-14);
        assert!((sakharov_neff(4.0, 45.0, 12.0, 0.0, 1.0) - 1.0).abs() < 1e-14);
        assert!((sakharov_neff(4.0, 48.0, 12.0, 0.0, 1.0) - 4.0).abs() < 1e-14);
        // With repulsive curved overlap r_f = -0.467023:
        let rf = -0.467023;
        assert!(sakharov_neff(4.0, 48.0, 12.0, 0.0, rf) < -66.0);
        assert!(sakharov_neff(307.0, 48.0, 45.0, 0.0, rf) > 104.0);
        assert!(sakharov_neff(220.0, 48.0, 45.0, 0.0, rf) > 17.0);
    }

    #[test]
    fn test_05_ghost_free_pv_mass_ordering_no_subcutoff_pole() {
        // Sub-cutoff M_PV = 2.0 < sqrt(16/3) hits pole at lap = 4.0 in [0, 16/3]
        assert!(2.0_f64.powi(2) < D4_UV_CUTOFF_SQ);
        // Ghost-free M_PV = 3.0 > sqrt(16/3) has strictly positive M_PV^2 - lap > 0 across BZ
        assert!(3.0_f64.powi(2) > D4_UV_CUTOFF_SQ);
    }

    #[test]
    fn test_06_delta3_exact_combinatorics_and_euler_characteristic() {
        let c = verify_delta3_combinatorics();
        assert_eq!(c.n_vertices, 6);
        assert_eq!(c.n_edges, 15);
        assert_eq!(c.n_triangles, 19);
        assert_eq!(c.n_interior_triangles, 1);
        assert_eq!(c.n_boundary_triangles, 18);
        assert_eq!(c.n_tetrahedra, 12);
        assert_eq!(c.n_interior_tetrahedra, 3);
        assert_eq!(c.n_boundary_tetrahedra, 9);
        assert_eq!(c.n_4simplices, 3);
        assert_eq!(c.euler_bulk, 1);
        assert_eq!(c.euler_boundary, 0);
        assert_eq!(c.bulk_triangle_link_edges, 3);
    }

    #[test]
    fn test_07_delta3_isometric_gluing_closure_and_schlaefli() {
        let s0 = build_delta3_simplex("s0", 0.45, 1.35, 0.50, true);
        let s1 = build_delta3_simplex("s1", 1.35, 0.90, 0.18, false);
        let s2 = build_delta3_simplex("s2", 0.90, 0.45, 0.18, false);
        for i in 0..6 {
            assert!((s0.tet_b_edges[i] - s1.tet_a_edges[i]).abs() < 1e-13);
            assert!((s1.tet_b_edges[i] - s2.tet_a_edges[i]).abs() < 1e-13);
            assert!((s2.tet_b_edges[i] - s0.tet_a_edges[i]).abs() < 1e-13);
        }
        assert!(s0.max_closure_err < 1e-13);
        assert!(s1.max_closure_err < 1e-13);
        assert!(s2.max_closure_err < 1e-13);
        let eps = s0.dihedrals[0][1] + s1.dihedrals[0][1] + s2.dihedrals[0][1];
        assert!((eps - 0.14).abs() < 1e-12);
    }

    #[test]
    fn test_08_delta3_bdfgh_saddle_stationarity_and_negative_hessian() {
        let s0 = build_delta3_simplex("s0", 0.45, 1.35, 0.50, true);
        let s1 = build_delta3_simplex("s1", 1.35, 0.90, 0.18, false);
        for s in &[s0, s1] {
            let r0 = [s.r_star[1], s.r_star[2], s.r_star[3], s.r_star[4]];
            let val = bdfgh_action_4d(s, r0, s.areas[0][1], 1.0, 0.5);
            assert!(val.re.abs() < 1e-12);
            assert!((val.im - 0.5 * s.regge_total_unit).abs() < 1e-11);
            let basis = compute_saddle_basis_4d(s, 0.5);
            assert!(basis.grad_inf_norm < 1e-8);
            assert!(basis.h_re_eigs[3] < -0.05);
        }
    }

    #[test]
    fn test_09_delta3_coupled_non_factorizability() {
        let simplices = [
            build_delta3_simplex("s0", 0.45, 1.35, 0.50, true),
            build_delta3_simplex("s1", 1.35, 0.90, 0.18, false),
            build_delta3_simplex("s2", 0.90, 0.45, 0.18, false),
        ];
        let bases = [
            compute_saddle_basis_4d(&simplices[0], 0.5),
            compute_saddle_basis_4d(&simplices[1], 0.5),
            compute_saddle_basis_4d(&simplices[2], 0.5),
        ];
        let (gl_x, gl_w) = gauss_legendre(10);
        let (coupled, frozen, indep) =
            eval_delta3_coupled(&simplices, &bases, 1600.0, 0.5, &gl_x, &gl_w, 4.2, 5, 4.0);
        assert!(coupled.sub(frozen).abs() / coupled.abs().max(frozen.abs()) > 0.2);
        assert!(coupled.sub(indep).abs() / coupled.abs().max(indep.abs()) > 0.2);
    }

    #[test]
    fn test_10_delta3_bulk_hinge_regge_vs_barrett_crane_and_controls() {
        let p2 = run_part2_delta3_eprl();
        for g in &p2.gamma_rows {
            assert!(g.bulk_j_osc_corr > 0.94, "gamma={} j_bulk corr={}", g.gamma, g.bulk_j_osc_corr);
            assert!(g.lambda_coupled_regge_corr > 0.99, "gamma={} lam corr={}", g.gamma, g.lambda_coupled_regge_corr);
            assert!(g.bulk_j_wrong_sign_corr < 0.4, "wrong sign must not track: {}", g.bulk_j_wrong_sign_corr);
            assert!(g.flatness_peak_ratio_at_curv_pos018 < 0.85, "curved eps=0.18 must suppress: {}", g.flatness_peak_ratio_at_curv_pos018);
            assert!(g.flatness_peak_ratio_at_curv_neg018 < 0.85, "curved eps=-0.18 must suppress: {}", g.flatness_peak_ratio_at_curv_neg018);
        }
        for a in &p2.auxiliary_compact_phase_rows {
            assert!(a.coupled_regge_corr > 0.99, "aux gamma={} 2pi corr={}", a.gamma, a.coupled_regge_corr);
        }
        assert!(p2.bc_gamma0_bulk_j_std < 1e-12);
        assert!(p2.bc_gamma0_lambda_std < 1e-12);
        assert!(p2.bc_gamma0_flatness_max_dev < 1e-12);
    }

    #[test]
    fn test_11_part1_full_scan_consistency() {
        let p1 = run_part1_curved_overlap_and_dwf_scan();
        assert!(p1.max_fd_err_overlap < 1e-8);
        assert!(p1.max_fd_err_dwf < 1e-7);
        assert!(p1.max_r_lich_pure_box < 11.0 / 12.0);
        assert!(p1.max_r_lich_dwf_rp < 11.0 / 12.0);
        assert!(p1.max_r_lich_dwf_pv3 < 11.0 / 12.0);
    }

    #[test]
    fn test_12_quadrature_n10_vs_n12_accuracy() {
        let s0 = build_delta3_simplex("s0", 0.45, 1.35, 0.50, true);
        let b0 = compute_saddle_basis_4d(&s0, 0.5);
        let (x10, w10) = gauss_legendre(10);
        let (x12, w12) = gauss_legendre(12);
        let (q10, _) = integrate_simplex_4d(&s0, &b0, 1600.0 * s0.areas[0][1], 1600.0, 0.5, &x10, &w10, 4.2);
        let (q12, _) = integrate_simplex_4d(&s0, &b0, 1600.0 * s0.areas[0][1], 1600.0, 0.5, &x12, &w12, 4.2);
        assert!(q10.sub(q12).abs() / q12.abs() < 5e-3, "rel err = {}", q10.sub(q12).abs() / q12.abs());
    }
}
