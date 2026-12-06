use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::{Path, PathBuf};
use std::process;

// =================================================================================================
// Local 4D D_4 Grover-Shift Quantum Walk, Open-Bath 4D Peierls QEC & Gaussian SSA EEG Estimator
//
// Zero external crate dependencies (std only), strictly deterministic (zero PRNG calls).
//
// CLI modes:
//   (default)                   Run full benchmark suite and write results-full.json
//   --mode full|smoke           Run benchmark suite (smoke or full)
//   --out <path>                Override JSON output file path
//   --eeg-cov <path.json>       Analyze an external EEG/ECoG SPD covariance JSON file
// =================================================================================================

const D4_POS_ROOTS: [[f64; 4]; 12] = [
    [1.0, 1.0, 0.0, 0.0],
    [1.0, -1.0, 0.0, 0.0],
    [1.0, 0.0, 1.0, 0.0],
    [1.0, 0.0, -1.0, 0.0],
    [1.0, 0.0, 0.0, 1.0],
    [1.0, 0.0, 0.0, -1.0],
    [0.0, 1.0, 1.0, 0.0],
    [0.0, 1.0, -1.0, 0.0],
    [0.0, 1.0, 0.0, 1.0],
    [0.0, 1.0, 0.0, -1.0],
    [0.0, 0.0, 1.0, 1.0],
    [0.0, 0.0, 1.0, -1.0],
];

// Planck 2018 flat LambdaCDM cosmological constants for Jacob-Piran (2008) LIV integrals
const PLANCK_ENERGY_GEV: f64 = 1.22089e19;
const H0_KM_S_MPC: f64 = 67.4;
const MPC_KM: f64 = 3.085677581491367e19;
const INV_H0_SEC: f64 = MPC_KM / H0_KM_S_MPC;
const OMEGA_M: f64 = 0.315;
const OMEGA_L: f64 = 0.685;
const SEC_PER_GYR: f64 = 365.25 * 86400.0 * 1.0e9;

// =================================================================================================
// Complex Linear Algebra (Exact 24x24 & 48x48 Local Unitary Quantum Walk Operators)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

fn cmat_zero(n: usize) -> Vec<Vec<C64>> {
    vec![vec![C64::ZERO; n]; n]
}

fn cmat_id(n: usize) -> Vec<Vec<C64>> {
    let mut m = cmat_zero(n);
    for i in 0..n {
        m[i][i] = C64::ONE;
    }
    m
}

fn cmat_dag(a: &[Vec<C64>]) -> Vec<Vec<C64>> {
    let n = a.len();
    let mut out = cmat_zero(n);
    for i in 0..n {
        for j in 0..n {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn cmat_mul(a: &[Vec<C64>], b: &[Vec<C64>]) -> Vec<Vec<C64>> {
    let n = a.len();
    let mut out = cmat_zero(n);
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn cmat_sub_frob(a: &[Vec<C64>], b: &[Vec<C64>]) -> f64 {
    let n = a.len();
    let mut acc = 0.0;
    for i in 0..n {
        for j in 0..n {
            acc += a[i][j].sub(b[i][j]).norm_sq();
        }
    }
    acc.sqrt()
}

fn cmat_vec_mul(a: &[Vec<C64>], v: &[C64]) -> Vec<C64> {
    let n = a.len();
    let mut out = vec![C64::ZERO; n];
    for i in 0..n {
        let mut acc = C64::ZERO;
        for j in 0..n {
            acc = acc.add(a[i][j].mul(v[j]));
        }
        out[i] = acc;
    }
    out
}

fn cvec_norm(v: &[C64]) -> f64 {
    v.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

// =================================================================================================
// Part 1: 100% Local 24-Component & 48-Component Coined Grover-Shift Walk on 4D D_4
//         + 3+1D Spatial Slice + Exact Group-Velocity Jacob-Piran (2008) GRB LIV Audit
// =================================================================================================

fn dot4(a: &[f64; 4], b: &[f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn norm4(k: &[f64; 4]) -> f64 {
    dot4(k, k).sqrt()
}

/// All 24 integer D_4 roots ordered as 12 antipodal pairs: a in 0..12 is +r_a, a+12 is -r_a.
fn d4_root_24(idx: usize) -> [f64; 4] {
    if idx < 12 {
        D4_POS_ROOTS[idx]
    } else {
        let r = D4_POS_ROOTS[idx - 12];
        [-r[0], -r[1], -r[2], -r[3]]
    }
}

/// Site-local antipodal flip F_24 swapping slot a <-> a + 12 (r_a <-> -r_a).
fn d4_flip_24() -> Vec<Vec<C64>> {
    let mut f = cmat_zero(24);
    for a in 0..12 {
        f[a][a + 12] = C64::ONE;
        f[a + 12][a] = C64::ONE;
    }
    f
}

/// W(F_4)-invariant 24x24 Grover diffusion coin G_24 = 2 |u><u| - I_24.
fn d4_grover_coin_24() -> Vec<Vec<C64>> {
    let mut g = cmat_zero(24);
    for i in 0..24 {
        for j in 0..24 {
            let v = if i == j { 2.0 / 24.0 - 1.0 } else { 2.0 / 24.0 };
            g[i][j] = C64::new(v, 0.0);
        }
    }
    g
}

/// Exact 1-hop local trigonometric-polynomial shift S_24(k) = diag(exp(i r_a . k)) on 4D D_4.
/// Manifestly periodic on the dual lattice D_4^* (every r_a . G in 2 pi Z).
fn d4_shift_24(k: &[f64; 4]) -> Vec<Vec<C64>> {
    let mut s = cmat_zero(24);
    for a in 0..24 {
        let r = d4_root_24(a);
        s[a][a] = C64::exp_i(dot4(&r, k));
    }
    s
}

/// Genuine 100% local 24-component coined Grover-shift (Szegedy) unitary walk on 4D D_4:
/// W_24(k) = F_24 * S_24(k) * G_24.
/// Pure trigonometric polynomial in exp(+- i r_a . k), zero k/|k|, zero square roots.
fn d4_local_walk_24(k: &[f64; 4]) -> Vec<Vec<C64>> {
    let f = d4_flip_24();
    let s = d4_shift_24(k);
    let g = d4_grover_coin_24();
    cmat_mul(&cmat_mul(&f, &s), &g)
}

/// Exact massive 48-component (24-slot x 2-spinor) 1-hop local palindromic walk on 4D D_4:
/// W_48(k, theta) = C_mass(theta/2) * (W_24(k) (x) |0><0| + W_24(k)^H (x) |1><1|) * C_mass(theta/2),
/// where C_mass(phi) = I_24 (x) (cos phi I_2 + i sin phi sigma_x) and m = sin(theta / 2).
/// Its propagating eigenphases satisfy cos E(k, theta) = cos(theta) cos E_0(k), i.e.,
/// sin^2(E(k, m)/2) = m^2 + (1 - 2 m^2) S_D4(k).
fn d4_local_massive_walk_48(k: &[f64; 4], m: f64) -> Vec<Vec<C64>> {
    let w24 = d4_local_walk_24(k);
    let w24_dag = cmat_dag(&w24);
    let theta = 2.0 * m.clamp(-1.0, 1.0).asin();
    let half = 0.5 * theta;
    let c = C64::new(half.cos(), 0.0);
    let is = C64::new(0.0, half.sin());

    let mut step = cmat_zero(48);
    for a in 0..24 {
        for b in 0..24 {
            step[2 * a][2 * b] = w24[a][b];
            step[2 * a + 1][2 * b + 1] = w24_dag[a][b];
        }
    }
    let mut cmass = cmat_zero(48);
    for a in 0..24 {
        cmass[2 * a][2 * a] = c;
        cmass[2 * a][2 * a + 1] = is;
        cmass[2 * a + 1][2 * a] = is;
        cmass[2 * a + 1][2 * a + 1] = c;
    }
    cmat_mul(&cmat_mul(&cmass, &step), &cmass)
}

/// Exact dispersive symbol S_D4(k) = sin^2(E_0(k)/2) = (1/12) sum_{d=0}^{11} sin^2((r_d . k)/2)
/// of the 24-component local Grover-shift walk W_24(k).
fn d4_walk_sin_sq(k: &[f64; 4]) -> f64 {
    let mut sum = 0.0;
    for r in D4_POS_ROOTS.iter() {
        let s = (0.5 * dot4(r, k)).sin();
        sum += s * s;
    }
    sum / 12.0
}

/// Massive local walk symbol sin^2(E(k, m)/2) = m^2 + (1 - 2 m^2) S_D4(k) for m = sin(theta / 2).
fn d4_massive_disp_s(k: &[f64; 4], m: f64) -> f64 {
    let m2 = m * m;
    m2 + (1.0 - 2.0 * m2) * d4_walk_sin_sq(k)
}

fn d4_walk_energy(k: &[f64; 4], m: f64) -> f64 {
    let s = d4_massive_disp_s(k, m).clamp(0.0, 1.0);
    2.0 * s.sqrt().asin()
}

/// Exact analytical group velocity |grad_k E(k)| of the local 4D D_4 Grover-shift walk.
/// At small |k|, |grad_k E_0(k)| = c_0 (1 - (1/8) E_0^2 + O(E_0^4)) with c_0 = 1 / sqrt(2).
fn d4_walk_group_velocity(k: &[f64; 4], m: f64) -> f64 {
    let s = d4_massive_disp_s(k, m).clamp(0.0, 1.0);
    if s <= 1e-30 || (1.0 - s) <= 1e-30 {
        return std::f64::consts::FRAC_1_SQRT_2;
    }
    let factor = (1.0 - 2.0 * m * m) / 24.0;
    let mut grad_s = [0.0; 4];
    for r in D4_POS_ROOTS.iter() {
        let coeff = factor * dot4(r, k).sin();
        for mu in 0..4 {
            grad_s[mu] += coeff * r[mu];
        }
    }
    let denom = (s * (1.0 - s)).sqrt();
    let mut g2 = 0.0;
    for mu in 0..4 {
        let g = grad_s[mu] / denom;
        g2 += g * g;
    }
    g2.sqrt()
}

/// Exact eigenvector residual ||W_24(k) |psi_+> - exp(i E_0(k)) |psi_+>|| inside the 2D invariant
/// Szegedy subspace span{|u>, F S_24(k) |u>}.
fn d4_walk24_eigenpair_err(k: &[f64; 4], w24: &[Vec<C64>]) -> f64 {
    let inv_s24 = 1.0 / 24.0_f64.sqrt();
    let u = vec![C64::new(inv_s24, 0.0); 24];
    let f = d4_flip_24();
    let s = d4_shift_24(k);
    let v = cmat_vec_mul(&cmat_mul(&f, &s), &u);

    let e0 = d4_walk_energy(k, 0.0);
    let lam = C64::exp_i(e0);
    // W_24 |u> = |v>, W_24 |v> = 2 cos(E_0) |v> - |u>
    // => |psi_+> = |v> - exp(-i E_0) |u> satisfies W_24 |psi_+> = exp(i E_0) |psi_+>
    let em = C64::exp_i(-e0);
    let mut psi = vec![C64::ZERO; 24];
    for a in 0..24 {
        psi[a] = v[a].sub(em.mul(u[a]));
    }
    let norm = cvec_norm(&psi);
    if norm < 1e-14 {
        return 0.0;
    }
    for z in psi.iter_mut() {
        *z = C64::new(z.re / norm, z.im / norm);
    }
    let wpsi = cmat_vec_mul(w24, &psi);
    let mut err_sq = 0.0;
    for a in 0..24 {
        err_sq += wpsi[a].sub(lam.mul(psi[a])).norm_sq();
    }
    err_sq.sqrt()
}

/// Exact eigenvector residual of the massive 48-component local walk W_48(k, m).
fn d4_walk48_eigenpair_err(k: &[f64; 4], m: f64, w48: &[Vec<C64>]) -> f64 {
    let inv_s24 = 1.0 / 24.0_f64.sqrt();
    let u = vec![C64::new(inv_s24, 0.0); 24];
    let f = d4_flip_24();
    let s = d4_shift_24(k);
    let v = cmat_vec_mul(&cmat_mul(&f, &s), &u);
    let e0 = d4_walk_energy(k, 0.0);
    let em = C64::exp_i(-e0);
    let mut psi = vec![C64::ZERO; 24];
    for a in 0..24 {
        psi[a] = v[a].sub(em.mul(u[a]));
    }
    let norm = cvec_norm(&psi);
    if norm < 1e-14 {
        // k = 0: |u> is fixed by W_24 with E_0 = 0, so W_48 acts as exp(i theta sigma_x) on |u> (x) C^2
        let mut phi = vec![C64::ZERO; 48];
        let s2 = std::f64::consts::FRAC_1_SQRT_2;
        for a in 0..24 {
            phi[2 * a] = C64::new(u[a].re * s2, 0.0);
            phi[2 * a + 1] = C64::new(u[a].re * s2, 0.0);
        }
        let emass = d4_walk_energy(k, m);
        let lam = C64::exp_i(emass);
        let wphi = cmat_vec_mul(w48, &phi);
        let mut err_sq = 0.0;
        for a in 0..48 {
            err_sq += wphi[a].sub(lam.mul(phi[a])).norm_sq();
        }
        return err_sq.sqrt();
    }
    for z in psi.iter_mut() {
        *z = C64::new(z.re / norm, z.im / norm);
    }
    // On |psi_+> (x) C^2, W_48 acts as cos(E) I + i (cos(E_0) sin(theta) sigma_x + sin(E_0) sigma_z)
    let theta = 2.0 * m.asin();
    let emass = d4_walk_energy(k, m);
    let nx = e0.cos() * theta.sin();
    let nz = e0.sin();
    let r = (nx * nx + nz * nz).sqrt();
    // +1 eigenvector of (nx sigma_x + nz sigma_z) / r:
    let (a0, a1) = if nz >= 0.0 {
        let c0 = ((r + nz) / (2.0 * r)).sqrt();
        let c1 = if c0 > 1e-15 { nx / (2.0 * r * c0) } else { 1.0 };
        (c0, c1)
    } else {
        let c1 = ((r - nz) / (2.0 * r)).sqrt();
        let c0 = if c1 > 1e-15 { nx / (2.0 * r * c1) } else { 1.0 };
        (c0, c1)
    };
    let mut phi = vec![C64::ZERO; 48];
    for a in 0..24 {
        phi[2 * a] = C64::new(psi[a].re * a0, psi[a].im * a0);
        phi[2 * a + 1] = C64::new(psi[a].re * a1, psi[a].im * a1);
    }
    let lam = C64::exp_i(emass);
    let wphi = cmat_vec_mul(w48, &phi);
    let mut err_sq = 0.0;
    for a in 0..48 {
        err_sq += wphi[a].sub(lam.mul(phi[a])).norm_sq();
    }
    err_sq.sqrt()
}

/// Hypercubic Z^4 local 8-component Grover-shift walk dispersion control:
/// sin^2(E_{Z^4}(k)/2) = (1/4) sum_{mu=0}^3 sin^2(k_mu / 2), IR speed c_0^{Z^4} = 1/2.
fn z4_walk_sin_sq(k: &[f64; 4]) -> f64 {
    let mut sum = 0.0;
    for mu in 0..4 {
        let s = (0.5 * k[mu]).sin();
        sum += s * s;
    }
    sum / 4.0
}

fn z4_walk_energy(k: &[f64; 4]) -> f64 {
    2.0 * z4_walk_sin_sq(k).clamp(0.0, 1.0).sqrt().asin()
}

fn z4_walk_group_velocity(k: &[f64; 4]) -> f64 {
    let s = z4_walk_sin_sq(k).clamp(0.0, 1.0);
    if s <= 1e-30 || (1.0 - s) <= 1e-30 {
        return 0.5;
    }
    let denom = (s * (1.0 - s)).sqrt();
    let mut g2 = 0.0;
    for mu in 0..4 {
        let gs = k[mu].sin() / 8.0;
        let g = gs / denom;
        g2 += g * g;
    }
    g2.sqrt()
}

/// Exact composite Simpson quadrature (N = 2000 panels) for Jacob-Piran (2008) LIV distance
/// integral kappa_n(z) = (1/H_0) int_0^z (1 + z')^n / sqrt(Omega_m (1 + z')^3 + Omega_L) dz'
/// and cosmological lookback time t_L(z) (n = -1).
fn jacob_piran_kappa_sec(z: f64, power_n: i32) -> f64 {
    let panels = 2000_usize;
    let h = z / (panels as f64);
    let integrand = |zp: f64| -> f64 {
        let opz = 1.0 + zp;
        let ez = (OMEGA_M * opz.powi(3) + OMEGA_L).sqrt();
        opz.powi(power_n) / ez
    };
    let mut sum = integrand(0.0) + integrand(z);
    for i in 1..panels {
        let zp = (i as f64) * h;
        let w = if i % 2 == 1 { 4.0 } else { 2.0 };
        sum += w * integrand(zp);
    }
    INV_H0_SEC * (h / 3.0) * sum
}

/// Deterministic 50-direction unit-vector sample on S^3 (4+1D honeycomb momentum space, zero PRNG).
fn s3_directions_50() -> Vec<(String, [f64; 4])> {
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let mut dirs = vec![
        ("axis_1000".to_string(), [1.0, 0.0, 0.0, 0.0]),
        ("face_1100".to_string(), [inv_s2, inv_s2, 0.0, 0.0]),
        ("tri_1110".to_string(), [inv_s3, inv_s3, inv_s3, 0.0]),
        ("body_1111".to_string(), [0.5, 0.5, 0.5, 0.5]),
    ];
    let golden = (1.0 + 5.0_f64.sqrt()) * 0.5;
    let plastic = 1.324717957244746;
    for idx in 4..50 {
        let t = (idx as f64 + 0.5) / 50.0;
        let psi = (1.0 - 2.0 * t).acos();
        let theta = 2.0 * PI * ((idx as f64) / golden).fract();
        let phi = 2.0 * PI * ((idx as f64) / plastic).fract();
        let c1 = (psi * 0.5).cos();
        let s1 = (psi * 0.5).sin();
        let raw = [
            c1 * theta.cos(),
            c1 * theta.sin(),
            s1 * phi.cos(),
            s1 * phi.sin(),
        ];
        let n = norm4(&raw);
        dirs.push((
            format!("s3_dir_{idx:02}"),
            [raw[0] / n, raw[1] / n, raw[2] / n, raw[3] / n],
        ));
    }
    dirs
}

/// Deterministic 30-direction unit-vector sample on S^2 embedded in the 3+1D spatial slice k_0 = 0.
fn s2_slice_directions_30() -> Vec<[f64; 4]> {
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let mut dirs = vec![
        [0.0, 1.0, 0.0, 0.0],
        [0.0, inv_s2, inv_s2, 0.0],
        [0.0, inv_s3, inv_s3, inv_s3],
    ];
    let golden = (1.0 + 5.0_f64.sqrt()) * 0.5;
    for idx in 3..30 {
        let z = 1.0 - 2.0 * ((idx as f64 + 0.5) / 30.0);
        let r = (1.0 - z * z).max(0.0).sqrt();
        let phi = 2.0 * PI * ((idx as f64) / golden).fract();
        dirs.push([0.0, r * phi.cos(), r * phi.sin(), z]);
    }
    dirs
}

struct GrbJacobPiranRow {
    energy_gev: f64,
    redshift: f64,
    lookback_gyr: f64,
    kappa_1_s: f64,
    kappa_2_s: f64,
    kappa_4_s: f64,
    observed_bound_s: f64,
    d4_linear_delay_s: f64,
    d4_quad_vg_delay_s: f64,
    d4_quartic_aniso_vg_delay_s: f64,
    bare_nonpal_delay_s: f64,
}

struct Part1Result {
    walk24_unitary_max_err: f64,
    walk24_periodicity_max_err: f64,
    walk24_parity_max_err: f64,
    walk24_eigenpair_max_err: f64,
    walk48_unitary_max_err: f64,
    walk48_periodicity_max_err: f64,
    walk48_eigenpair_max_err: f64,
    directions_4d: usize,
    directions_3d_slice: usize,
    q_small: f64,
    q_probe: f64,
    d4_c0_int_root: f64,
    d4_c_nat_min: f64,
    d4_c_nat_max: f64,
    d4_vg_nat_min: f64,
    d4_vg_nat_max: f64,
    d4_3d_slice_vg_nat_min: f64,
    d4_3d_slice_vg_nat_max: f64,
    d4_max_pt_asym: f64,
    d4_xi2_vg_min: f64,
    d4_xi2_vg_max: f64,
    d4_xi2_vg_anisotropy: f64,
    d4_xi4_aniso_numeric: f64,
    z4_xi2_vg_axis: f64,
    z4_xi2_vg_face: f64,
    z4_xi2_vg_body: f64,
    z4_xi2_vg_anisotropy: f64,
    massive_checks: Vec<(f64, f64, f64, f64, f64)>,
    fermi: GrbJacobPiranRow,
    lhaaso: GrbJacobPiranRow,
    canonical_rows: Vec<(String, f64, f64, f64, f64, f64)>,
}

fn run_part1() -> Part1Result {
    let dirs = s3_directions_50();
    let slice_dirs = s2_slice_directions_30();
    let q_small = 1.0e-3_f64;
    let q_probe = 0.05_f64;
    let c0_d4 = std::f64::consts::FRAC_1_SQRT_2; // exact IR speed 1/sqrt(2) in integer-root units
    let c0_z4 = 0.5_f64; // exact IR speed 1/2 for 8-component Z^4 Grover walk
    let id24 = cmat_id(24);
    let id48 = cmat_id(48);
    let f24 = d4_flip_24();
    let g_axis = [2.0 * PI, 0.0, 0.0, 0.0];
    let g_diag = [PI, PI, PI, PI];

    let mut walk24_unitary_max_err = 0.0_f64;
    let mut walk24_periodicity_max_err = 0.0_f64;
    let mut walk24_parity_max_err = 0.0_f64;
    let mut walk24_eigenpair_max_err = 0.0_f64;
    let mut walk48_unitary_max_err = 0.0_f64;
    let mut walk48_periodicity_max_err = 0.0_f64;
    let mut walk48_eigenpair_max_err = 0.0_f64;

    let mut d4_c_nat_min = f64::INFINITY;
    let mut d4_c_nat_max = f64::NEG_INFINITY;
    let mut d4_vg_nat_min = f64::INFINITY;
    let mut d4_vg_nat_max = f64::NEG_INFINITY;
    let mut d4_max_pt_asym = 0.0_f64;
    let mut d4_xi2_min = f64::INFINITY;
    let mut d4_xi2_max = f64::NEG_INFINITY;
    let mut z4_xi2_min = f64::INFINITY;
    let mut z4_xi2_max = f64::NEG_INFINITY;
    let mut z4_xi2_axis = 0.0;
    let mut z4_xi2_face = 0.0;
    let mut z4_xi2_body = 0.0;

    let mut canonical_rows = Vec::new();

    for (idx, (label, nhat)) in dirs.iter().enumerate() {
        let k_sm = [
            q_small * nhat[0],
            q_small * nhat[1],
            q_small * nhat[2],
            q_small * nhat[3],
        ];
        let k_pr = [
            q_probe * nhat[0],
            q_probe * nhat[1],
            q_probe * nhat[2],
            q_probe * nhat[3],
        ];
        let k_neg = [-k_pr[0], -k_pr[1], -k_pr[2], -k_pr[3]];

        // Direct 24x24 local Grover-shift matrix verification (unitarity, D_4^* periodicity, parity, eigenpair)
        let w24 = d4_local_walk_24(&k_pr);
        let u_err = cmat_sub_frob(&cmat_mul(&cmat_dag(&w24), &w24), &id24);
        walk24_unitary_max_err = walk24_unitary_max_err.max(u_err);

        let k_g1 = [
            k_pr[0] + g_axis[0],
            k_pr[1] + g_axis[1],
            k_pr[2] + g_axis[2],
            k_pr[3] + g_axis[3],
        ];
        let k_g2 = [
            k_pr[0] + g_diag[0],
            k_pr[1] + g_diag[1],
            k_pr[2] + g_diag[2],
            k_pr[3] + g_diag[3],
        ];
        let per_err1 = cmat_sub_frob(&d4_local_walk_24(&k_g1), &w24);
        let per_err2 = cmat_sub_frob(&d4_local_walk_24(&k_g2), &w24);
        walk24_periodicity_max_err = walk24_periodicity_max_err.max(per_err1).max(per_err2);

        let w24_neg = d4_local_walk_24(&k_neg);
        let par_err = cmat_sub_frob(&cmat_mul(&cmat_mul(&f24, &w24), &f24), &w24_neg);
        walk24_parity_max_err = walk24_parity_max_err.max(par_err);

        let eig_err = d4_walk24_eigenpair_err(&k_pr, &w24);
        walk24_eigenpair_max_err = walk24_eigenpair_max_err.max(eig_err);

        // Direct 48x48 massive local walk check on canonical + sampled directions
        if idx < 10 {
            let w48 = d4_local_massive_walk_48(&k_pr, 0.25);
            walk48_unitary_max_err =
                walk48_unitary_max_err.max(cmat_sub_frob(&cmat_mul(&cmat_dag(&w48), &w48), &id48));
            let w48_g2 = d4_local_massive_walk_48(&k_g2, 0.25);
            walk48_periodicity_max_err =
                walk48_periodicity_max_err.max(cmat_sub_frob(&w48_g2, &w48));
            walk48_eigenpair_max_err =
                walk48_eigenpair_max_err.max(d4_walk48_eigenpair_err(&k_pr, 0.25, &w48));
        }

        // Exact normalized IR phase and group velocities (c_nat = c / c_0 -> 1.000000)
        let e_sm = d4_walk_energy(&k_sm, 0.0);
        let c_nat = (e_sm / q_small) / c0_d4;
        let vg_nat = d4_walk_group_velocity(&k_sm, 0.0) / c0_d4;
        d4_c_nat_min = d4_c_nat_min.min(c_nat);
        d4_c_nat_max = d4_c_nat_max.max(c_nat);
        d4_vg_nat_min = d4_vg_nat_min.min(vg_nat);
        d4_vg_nat_max = d4_vg_nat_max.max(vg_nat);

        let e_pos = d4_walk_energy(&k_pr, 0.0);
        let e_neg = d4_walk_energy(&k_neg, 0.0);
        d4_max_pt_asym = d4_max_pt_asym.max((e_pos - e_neg).abs() / q_probe);

        // Exact analytic O(E^2) group-velocity LIV coefficient xi_2(nhat) = (1 - v_g / c_0) / E^2
        // On D_4: sum (r_d . nhat)^4 / 48 = 6 / 48 = 1/8 exactly for ALL nhat in S^3.
        let mut d4_sum4 = 0.0;
        for r in D4_POS_ROOTS.iter() {
            d4_sum4 += dot4(r, nhat).powi(4);
        }
        let xi2_d4 = d4_sum4 / 48.0;
        d4_xi2_min = d4_xi2_min.min(xi2_d4);
        d4_xi2_max = d4_xi2_max.max(xi2_d4);

        // Hypercubic Z^4 local 8-component Grover walk control: xi_2^{Z^4}(nhat) = (1/2)(sum n_mu^4 - 1/4)
        let z4_sum4 = nhat[0].powi(4) + nhat[1].powi(4) + nhat[2].powi(4) + nhat[3].powi(4);
        let xi2_z4 = 0.5 * (z4_sum4 - 0.25);
        z4_xi2_min = z4_xi2_min.min(xi2_z4);
        z4_xi2_max = z4_xi2_max.max(xi2_z4);
        if idx == 0 {
            z4_xi2_axis = xi2_z4;
        } else if idx == 1 {
            z4_xi2_face = xi2_z4;
        } else if idx == 3 {
            z4_xi2_body = xi2_z4;
        }

        if idx < 4 {
            let vg_pr_d4 = d4_walk_group_velocity(&k_pr, 0.0) / c0_d4;
            let vg_pr_z4 = z4_walk_group_velocity(&k_pr) / c0_z4;
            canonical_rows.push((label.clone(), c_nat, vg_nat, vg_pr_d4, vg_pr_z4, xi2_d4));
        }
    }

    // Explicit 3+1D spatial slice k_0 = 0 check across 30 S^2 directions
    let mut d4_3d_vg_min = f64::INFINITY;
    let mut d4_3d_vg_max = f64::NEG_INFINITY;
    for nhat in slice_dirs.iter() {
        let k_sm = [0.0, q_small * nhat[1], q_small * nhat[2], q_small * nhat[3]];
        let vg_nat = d4_walk_group_velocity(&k_sm, 0.0) / c0_d4;
        d4_3d_vg_min = d4_3d_vg_min.min(vg_nat);
        d4_3d_vg_max = d4_3d_vg_max.max(vg_nat);
    }

    // Direct numerical extraction of the O(E^4) directional group-velocity anisotropy xi_4^{aniso} = 1/72:
    // Match exact E_0 along axis (1,0,0,0) and face-diagonal (1/sqrt(2), 1/sqrt(2), 0, 0) via Newton refinement.
    let e_target = 0.04_f64;
    let solve_q_for_energy = |nhat: [f64; 4], target: f64| -> f64 {
        let mut q = target / c0_d4;
        for _ in 0..12 {
            let k = [q * nhat[0], q * nhat[1], q * nhat[2], q * nhat[3]];
            let fval = d4_walk_energy(&k, 0.0) - target;
            let df = d4_walk_group_velocity(&k, 0.0);
            q -= fval / df;
        }
        q
    };
    let n_axis = [1.0, 0.0, 0.0, 0.0];
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    let n_face = [inv_s2, inv_s2, 0.0, 0.0];
    let q_ax = solve_q_for_energy(n_axis, e_target);
    let q_fa = solve_q_for_energy(n_face, e_target);
    let vg_ax = d4_walk_group_velocity(&[q_ax, 0.0, 0.0, 0.0], 0.0) / c0_d4;
    let vg_fa = d4_walk_group_velocity(&[q_fa * inv_s2, q_fa * inv_s2, 0.0, 0.0], 0.0) / c0_d4;
    let d4_xi4_aniso_numeric = (vg_fa - vg_ax).abs() / e_target.powi(4);

    // Massive gap checks for m = sin(theta/2) in {0.1, 0.25, 0.5} (matching W_48(k, theta))
    let mut massive_checks = Vec::new();
    for &m in &[0.1_f64, 0.25, 0.5] {
        let s0 = d4_massive_disp_s(&[0.0; 4], m);
        let e0 = d4_walk_energy(&[0.0; 4], m);
        let mut s_min = s0;
        let mut s_max = s0;
        for (_, nhat) in dirs.iter() {
            for step in 1..=20 {
                let q = (step as f64) * (PI / 20.0);
                let k = [q * nhat[0], q * nhat[1], q * nhat[2], q * nhat[3]];
                let sk = d4_massive_disp_s(&k, m);
                s_min = s_min.min(sk);
                s_max = s_max.max(sk);
            }
        }
        massive_checks.push((m, s0, e0, s_min, s_max));
    }

    // Exact Jacob-Piran (2008) cosmological LIV arrival-time audit using TRUE group velocity:
    //   xi_1 = 0 (palindromic), xi_2 = 1/8 (exact group velocity 3x phase velocity), xi_4^{aniso} = 1/72.
    let make_grb = |energy_gev: f64, redshift: f64, observed_bound_s: f64| -> GrbJacobPiranRow {
        let lookback_s = jacob_piran_kappa_sec(redshift, -1);
        let k1 = jacob_piran_kappa_sec(redshift, 1);
        let k2 = jacob_piran_kappa_sec(redshift, 2);
        let k4 = jacob_piran_kappa_sec(redshift, 4);
        let ratio = energy_gev / PLANCK_ENERGY_GEV;
        GrbJacobPiranRow {
            energy_gev,
            redshift,
            lookback_gyr: lookback_s / SEC_PER_GYR,
            kappa_1_s: k1,
            kappa_2_s: k2,
            kappa_4_s: k4,
            observed_bound_s,
            d4_linear_delay_s: 0.0,
            d4_quad_vg_delay_s: (1.0 / 8.0) * k2 * ratio.powi(2),
            d4_quartic_aniso_vg_delay_s: (1.0 / 72.0) * k4 * ratio.powi(4),
            bare_nonpal_delay_s: 0.717 * k1 * ratio,
        }
    };

    // Fermi-LAT GRB 090510: E = 31 GeV, z = 0.903, short-spike bound dt_obs <= 0.11 s (E_QG,1 > 7.6 M_Pl, Vasileiou et al. 2013)
    let fermi = make_grb(31.0, 0.903, 0.11);
    // LHAASO GRB 221009A: E = 18 TeV, z = 0.151, dt_obs <= 1.0 s
    let lhaaso = make_grb(18000.0, 0.151, 1.0);

    // Sanity check Z^4 energy helper is exercised
    let _z4_e0 = z4_walk_energy(&[0.05, 0.0, 0.0, 0.0]);

    Part1Result {
        walk24_unitary_max_err,
        walk24_periodicity_max_err,
        walk24_parity_max_err,
        walk24_eigenpair_max_err,
        walk48_unitary_max_err,
        walk48_periodicity_max_err,
        walk48_eigenpair_max_err,
        directions_4d: dirs.len(),
        directions_3d_slice: slice_dirs.len(),
        q_small,
        q_probe,
        d4_c0_int_root: c0_d4,
        d4_c_nat_min,
        d4_c_nat_max,
        d4_vg_nat_min,
        d4_vg_nat_max,
        d4_3d_slice_vg_nat_min: d4_3d_vg_min,
        d4_3d_slice_vg_nat_max: d4_3d_vg_max,
        d4_max_pt_asym,
        d4_xi2_vg_min: d4_xi2_min,
        d4_xi2_vg_max: d4_xi2_max,
        d4_xi2_vg_anisotropy: d4_xi2_max - d4_xi2_min,
        d4_xi4_aniso_numeric,
        z4_xi2_vg_axis: z4_xi2_axis,
        z4_xi2_vg_face: z4_xi2_face,
        z4_xi2_vg_body: z4_xi2_body,
        z4_xi2_vg_anisotropy: z4_xi2_max - z4_xi2_min,
        massive_checks,
        fermi,
        lhaaso,
        canonical_rows,
    }
}

// =================================================================================================
// Part 2: Live Open-Bath 4D Autonomous Peierls QEC Trajectory & Non-Circular Finite-L Markov Chain
// =================================================================================================

fn binom_f64(n: usize, k: usize) -> f64 {
    if k > n {
        return 0.0;
    }
    let k = k.min(n - k);
    let mut num = 1.0_f64;
    let mut den = 1.0_f64;
    for i in 1..=k {
        num *= (n + 1 - i) as f64;
        den *= i as f64;
    }
    num / den
}

/// Logical block error probability for [[24, 1, 8]]_3 under physical defect density e (weight >= 4).
fn qec_block_logical_rate_24_1_8(e: f64) -> f64 {
    let mut acc = 0.0;
    for w in 4..=24 {
        acc += binom_f64(24, w) * e.powi(w as i32) * (1.0 - e).powi((24 - w) as i32);
    }
    acc
}

/// Solve dense linear system A x = b via Gaussian elimination with partial pivoting.
fn solve_linear_system(a_in: &[Vec<f64>], b_in: &[f64]) -> (Vec<f64>, f64) {
    let n = b_in.len();
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();

    for col in 0..n {
        let mut pivot_row = col;
        let mut max_val = a[col][col].abs();
        for row in (col + 1)..n {
            if a[row][col].abs() > max_val {
                max_val = a[row][col].abs();
                pivot_row = row;
            }
        }
        if pivot_row != col {
            a.swap(col, pivot_row);
            b.swap(col, pivot_row);
        }
        let piv = a[col][col];
        for row in (col + 1)..n {
            let factor = a[row][col] / piv;
            a[row][col] = 0.0;
            for k in (col + 1)..n {
                a[row][k] -= factor * a[col][k];
            }
            b[row] -= factor * b[col];
        }
    }

    let mut x = vec![0.0_f64; n];
    for i in (0..n).rev() {
        let mut sum = b[i];
        for k in (i + 1)..n {
            sum -= a[i][k] * x[k];
        }
        x[i] = sum / a[i][i];
    }

    let mut max_res = 0.0_f64;
    for i in 0..n {
        let mut ax = 0.0;
        for j in 0..n {
            ax += a_in[i][j] * x[j];
        }
        max_res = max_res.max((ax - b_in[i]).abs());
    }
    (x, max_res)
}

/// Non-circular finite-L discrete-time birth-death Markov-chain transfer-matrix exit time tau_MC(L):
/// Transient states r in {0, 1, ..., L-1} represent 4D membrane loop perimeter; r = L is the
/// absorbing homological logical-error state. Detailed balance satisfies
///   p_grow / p_shrink = exp(s_mem - 2 * beta * J),
/// with exact mean exit time (I_L - Q_L) t = 1 solved directly without any closed-form ansatz.
fn markov_chain_escape_time(
    l: usize,
    beta: f64,
    j_coupling: f64,
    s_mem: f64,
    cooling_rate: f64,
) -> (f64, f64, f64) {
    let rho = (s_mem - 2.0 * beta * j_coupling).exp();
    // Normalize transition probabilities so p_grow + p_shrink <= 0.85 < 1 for ALL beta (both phases)
    let scale = cooling_rate / (1.0 + rho);
    let p_shrink = scale;
    let p_grow = scale * rho;
    let p_nuc = p_grow.min(0.45);

    let mut q = vec![vec![0.0_f64; l]; l];
    // r = 0: stay with 1 - p_nuc, nucleate r = 1 with p_nuc
    q[0][0] = 1.0 - p_nuc;
    if l > 1 {
        q[0][1] = p_nuc;
    }
    // r in 1..L-1: shrink to r-1 with p_shrink, grow to r+1 with p_grow (r = L-1 grows to absorbing L)
    for r in 1..l {
        q[r][r - 1] = p_shrink;
        q[r][r] = 1.0 - p_shrink - p_grow;
        if r + 1 < l {
            q[r][r + 1] = p_grow;
        }
    }

    // Build I_L - Q_L and solve (I_L - Q_L) t = 1
    let mut a = vec![vec![0.0_f64; l]; l];
    for i in 0..l {
        for j in 0..l {
            a[i][j] = if i == j { 1.0 - q[i][j] } else { -q[i][j] };
        }
    }
    let ones = vec![1.0_f64; l];
    let (t_vec, lin_res) = solve_linear_system(&a, &ones);

    // Perron-Frobenius leading eigenvalue of Q_L via deterministic power iteration
    let mut v = vec![1.0 / (l as f64).sqrt(); l];
    let mut lam1 = 0.0_f64;
    for _ in 0..400 {
        let mut w = vec![0.0_f64; l];
        for i in 0..l {
            let mut acc = 0.0;
            for j in 0..l {
                acc += q[i][j] * v[j];
            }
            w[i] = acc;
        }
        let nrm = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        lam1 = nrm;
        if nrm > 1e-15 {
            for i in 0..l {
                v[i] = w[i] / nrm;
            }
        }
    }
    (t_vec[0], lin_res, lam1)
}

struct CoolingSweepRow {
    p: f64,
    gamma: f64,
    e_star: f64,
    margin_star: f64,
    margin_t0: f64,
    margin_t200: f64,
    min_margin: f64,
    max_analytic_err: f64,
    survives_all: bool,
}

struct MarkovPhaseRow {
    l: usize,
    net_free_barrier: f64,
    tau_mc: f64,
    log_tau_mc: f64,
    linear_solve_residual: f64,
    perron_eigenvalue: f64,
}

struct Part2Result {
    ticks: usize,
    closed_initial_purity: f64,
    closed_final_purity: f64,
    closed_max_purity_drift: f64,
    swap_unitary_err: f64,
    swap_global_purity_drift: f64,
    swap_reduced_before: f64,
    swap_reduced_after: f64,
    b0: f64,
    e0: f64,
    c_leak: f64,
    sweeps: Vec<CoolingSweepRow>,
    uncooled_e_t200: f64,
    uncooled_margin_t200: f64,
    uncooled_first_collapse_tick: usize,
    coupling_j: f64,
    membrane_entropy_s_mem: f64,
    beta_critical: f64,
    ordered_beta: f64,
    disordered_beta: f64,
    code_e_star: f64,
    code_block_logical_rate: f64,
    ordered_rows: Vec<MarkovPhaseRow>,
    disordered_rows: Vec<MarkovPhaseRow>,
    ordered_asymptotic_slope: f64,
    ordered_ratio_l12_to_l4: f64,
    disordered_ratio_l12_to_l4: f64,
}

fn run_part2() -> Part2Result {
    let ticks = 200_usize;

    // 2A: Exact closed unitary purity conservation vs Stinespring SWAP purification
    let theta = 0.37_f64;
    let u2 = [
        [C64::new(theta.cos(), 0.0), C64::new(0.0, -theta.sin())],
        [C64::new(0.0, -theta.sin()), C64::new(theta.cos(), 0.0)],
    ];
    let p_mix = 0.6_f64;
    let mut rho2 = [
        [C64::new(p_mix, 0.0), C64::ZERO],
        [C64::ZERO, C64::new(1.0 - p_mix, 0.0)],
    ];
    let purity2 = |r: &[[C64; 2]; 2]| -> f64 {
        let mut tr = 0.0;
        for i in 0..2 {
            for j in 0..2 {
                tr += r[i][j].mul(r[j][i]).re;
            }
        }
        tr
    };
    let closed_initial_purity = purity2(&rho2);
    let mut closed_max_purity_drift = 0.0_f64;
    for _ in 0..ticks {
        let mut tmp = [[C64::ZERO; 2]; 2];
        for i in 0..2 {
            for j in 0..2 {
                for k in 0..2 {
                    tmp[i][j] = tmp[i][j].add(u2[i][k].mul(rho2[k][j]));
                }
            }
        }
        let mut next = [[C64::ZERO; 2]; 2];
        for i in 0..2 {
            for j in 0..2 {
                for k in 0..2 {
                    next[i][j] = next[i][j].add(tmp[i][k].mul(u2[j][k].conj()));
                }
            }
        }
        rho2 = next;
        let pur = purity2(&rho2);
        closed_max_purity_drift = closed_max_purity_drift.max((pur - closed_initial_purity).abs());
    }
    let closed_final_purity = purity2(&rho2);

    // 4x4 Stinespring SWAP dilation
    let mut swap4 = cmat_zero(4);
    swap4[0][0] = C64::ONE;
    swap4[1][2] = C64::ONE;
    swap4[2][1] = C64::ONE;
    swap4[3][3] = C64::ONE;
    let swap_unitary_err = cmat_sub_frob(&cmat_mul(&cmat_dag(&swap4), &swap4), &cmat_id(4));
    let mut rho_sb = cmat_zero(4);
    rho_sb[0][0] = C64::new(p_mix, 0.0);
    rho_sb[2][2] = C64::new(1.0 - p_mix, 0.0);
    let trace_sq_4 = |m: &[Vec<C64>]| -> f64 {
        let m2 = cmat_mul(m, m);
        (0..4).map(|i| m2[i][i].re).sum()
    };
    let pur_sb_before = trace_sq_4(&rho_sb);
    let rho_sb_after = cmat_mul(&cmat_mul(&swap4, &rho_sb), &cmat_dag(&swap4));
    let pur_sb_after = trace_sq_4(&rho_sb_after);
    let swap_global_purity_drift = (pur_sb_after - pur_sb_before).abs();
    let rho_s_after = [
        [
            rho_sb_after[0][0].add(rho_sb_after[1][1]),
            rho_sb_after[0][2].add(rho_sb_after[1][3]),
        ],
        [
            rho_sb_after[2][0].add(rho_sb_after[3][1]),
            rho_sb_after[2][2].add(rho_sb_after[3][3]),
        ],
    ];
    let swap_reduced_after = purity2(&rho_s_after);

    // 2B: Open-bath syndrome-cooling trajectories across (p, gamma)
    let b0 = 6.0_f64;
    let e0 = 1.0_f64;
    let c_leak = 12.0_f64;
    let e_init = 0.0_f64;

    let mut sweeps = Vec::new();
    for &p in &[0.002_f64, 0.005, 0.01] {
        for &gamma in &[0.10_f64, 0.25, 0.40] {
            let e_star = p / (p + gamma);
            let margin_star = b0 - e0 - c_leak * e_star;
            let mut e_t = e_init;
            let margin_t0 = b0 - e0 - c_leak * e_t;
            let mut min_margin = margin_t0;
            let mut max_err = 0.0_f64;
            for t in 1..=ticks {
                e_t = (1.0 - gamma) * e_t + p * (1.0 - e_t);
                let analytic = e_star + (1.0 - p - gamma).powi(t as i32) * (e_init - e_star);
                max_err = max_err.max((e_t - analytic).abs());
                let m_t = b0 - e0 - c_leak * e_t;
                min_margin = min_margin.min(m_t);
            }
            let margin_t200 = b0 - e0 - c_leak * e_t;
            sweeps.push(CoolingSweepRow {
                p,
                gamma,
                e_star,
                margin_star,
                margin_t0,
                margin_t200,
                min_margin,
                max_analytic_err: max_err,
                survives_all: min_margin > 0.0,
            });
        }
    }

    // Explicit gamma = 0 negative control
    let p_ctrl = 0.01_f64;
    let mut e_unc = 0.0_f64;
    let mut first_collapse = 0_usize;
    for t in 1..=ticks {
        e_unc = e_unc + p_ctrl * (1.0 - e_unc);
        let m_t = b0 - e0 - c_leak * e_unc;
        if first_collapse == 0 && m_t <= 0.0 {
            first_collapse = t;
        }
    }
    let uncooled_margin_t200 = b0 - e0 - c_leak * e_unc;

    // 2C: Non-circular finite-L discrete-time birth-death Markov-chain escape time tau_MC(L)
    //     explicitly including 4D membrane entropy s_mem and critical inverse temperature beta_c = s_mem / (2 J).
    let coupling_j = 0.85_f64;
    let membrane_entropy_s_mem = 0.70_f64;
    let beta_critical = membrane_entropy_s_mem / (2.0 * coupling_j);
    let ordered_beta = 1.20_f64; // > beta_c = 0.4118, net free-energy barrier (2 beta J - s_mem) = +1.34
    let disordered_beta = 0.20_f64; // < beta_c = 0.4118, net free-energy barrier (2 beta J - s_mem) = -0.36
    let cooling_rate = 0.80_f64;

    let code_e_star = 0.01 / (0.01 + 0.25);
    let code_block_logical_rate = qec_block_logical_rate_24_1_8(code_e_star);

    let mut ordered_rows = Vec::new();
    let mut disordered_rows = Vec::new();
    for &l in &[4_usize, 6, 8, 10, 12] {
        let (tau_ord, res_ord, lam_ord) =
            markov_chain_escape_time(l, ordered_beta, coupling_j, membrane_entropy_s_mem, cooling_rate);
        ordered_rows.push(MarkovPhaseRow {
            l,
            net_free_barrier: (2.0 * ordered_beta * coupling_j - membrane_entropy_s_mem) * (l as f64),
            tau_mc: tau_ord,
            log_tau_mc: tau_ord.ln(),
            linear_solve_residual: res_ord,
            perron_eigenvalue: lam_ord,
        });

        let (tau_dis, res_dis, lam_dis) =
            markov_chain_escape_time(l, disordered_beta, coupling_j, membrane_entropy_s_mem, cooling_rate);
        disordered_rows.push(MarkovPhaseRow {
            l,
            net_free_barrier: (2.0 * disordered_beta * coupling_j - membrane_entropy_s_mem) * (l as f64),
            tau_mc: tau_dis,
            log_tau_mc: tau_dis.ln(),
            linear_solve_residual: res_dis,
            perron_eigenvalue: lam_dis,
        });
    }

    let ordered_asymptotic_slope =
        (ordered_rows[4].log_tau_mc - ordered_rows[3].log_tau_mc) / 2.0;
    let ordered_ratio_l12_to_l4 = ordered_rows[4].tau_mc / ordered_rows[0].tau_mc;
    let disordered_ratio_l12_to_l4 = disordered_rows[4].tau_mc / disordered_rows[0].tau_mc;

    Part2Result {
        ticks,
        closed_initial_purity,
        closed_final_purity,
        closed_max_purity_drift,
        swap_unitary_err,
        swap_global_purity_drift,
        swap_reduced_before: closed_initial_purity,
        swap_reduced_after,
        b0,
        e0,
        c_leak,
        sweeps,
        uncooled_e_t200: e_unc,
        uncooled_margin_t200,
        uncooled_first_collapse_tick: first_collapse,
        coupling_j,
        membrane_entropy_s_mem,
        beta_critical,
        ordered_beta,
        disordered_beta,
        code_e_star,
        code_block_logical_rate,
        ordered_rows,
        disordered_rows,
        ordered_asymptotic_slope,
        ordered_ratio_l12_to_l4,
        disordered_ratio_l12_to_l4,
    }
}

// =================================================================================================
// Part 3: Production Gaussian SSA & Rotated-Petz EEG Unity-Boundary Estimator
// =================================================================================================

fn cholesky_log_det(mat: &[Vec<f64>]) -> Result<f64, String> {
    let n = mat.len();
    if n == 0 {
        return Ok(0.0);
    }
    for row in mat.iter() {
        if row.len() != n {
            return Err("non-square covariance matrix".to_string());
        }
    }
    for i in 0..n {
        for j in (i + 1)..n {
            if (mat[i][j] - mat[j][i]).abs() > 1e-9 {
                return Err(format!(
                    "asymmetric covariance entry ({i},{j}): {} vs {}",
                    mat[i][j], mat[j][i]
                ));
            }
        }
    }
    let mut l = vec![vec![0.0_f64; n]; n];
    let mut log_det = 0.0_f64;
    for i in 0..n {
        for j in 0..=i {
            let mut sum = mat[i][j];
            for k in 0..j {
                sum -= l[i][k] * l[j][k];
            }
            if i == j {
                if sum <= 0.0 || !sum.is_finite() {
                    return Err(format!(
                        "covariance matrix not strictly positive definite at pivot {i} (val={sum})"
                    ));
                }
                let d = sum.sqrt();
                l[i][j] = d;
                log_det += 2.0 * d.ln();
            } else {
                l[i][j] = sum / l[j][j];
            }
        }
    }
    Ok(log_det)
}

fn submatrix(cov: &[Vec<f64>], idxs: &[usize]) -> Vec<Vec<f64>> {
    let k = idxs.len();
    let mut sub = vec![vec![0.0_f64; k]; k];
    for (a, &ia) in idxs.iter().enumerate() {
        for (b, &ib) in idxs.iter().enumerate() {
            sub[a][b] = cov[ia][ib];
        }
    }
    sub
}

fn log_det_subset(cov: &[Vec<f64>], idxs: &[usize]) -> Result<f64, String> {
    if idxs.is_empty() {
        return Ok(0.0);
    }
    if idxs.len() == 1 {
        let v = cov[idxs[0]][idxs[0]];
        if v <= 0.0 || !v.is_finite() {
            return Err("non-positive diagonal variance".to_string());
        }
        return Ok(v.ln());
    }
    cholesky_log_det(&submatrix(cov, idxs))
}

fn gaussian_mi_nats(cov: &[Vec<f64>], a: &[usize], b: &[usize]) -> Result<f64, String> {
    if a.is_empty() || b.is_empty() {
        return Ok(0.0);
    }
    let mut ab = Vec::with_capacity(a.len() + b.len());
    ab.extend_from_slice(a);
    ab.extend_from_slice(b);
    let ld_a = log_det_subset(cov, a)?;
    let ld_b = log_det_subset(cov, b)?;
    let ld_ab = log_det_subset(cov, &ab)?;
    Ok(0.5 * (ld_a + ld_b - ld_ab))
}

fn gaussian_cmi_nats(
    cov: &[Vec<f64>],
    a: &[usize],
    c: &[usize],
    b: &[usize],
) -> Result<f64, String> {
    let mut ab = Vec::with_capacity(a.len() + b.len());
    ab.extend_from_slice(a);
    ab.extend_from_slice(b);
    let mut bc = Vec::with_capacity(b.len() + c.len());
    bc.extend_from_slice(b);
    bc.extend_from_slice(c);
    let mut abc = Vec::with_capacity(a.len() + b.len() + c.len());
    abc.extend_from_slice(a);
    abc.extend_from_slice(b);
    abc.extend_from_slice(c);
    let ld_ab = log_det_subset(cov, &ab)?;
    let ld_bc = log_det_subset(cov, &bc)?;
    let ld_b = log_det_subset(cov, b)?;
    let ld_abc = log_det_subset(cov, &abc)?;
    Ok(0.5 * (ld_ab + ld_bc - ld_b - ld_abc))
}

/// Exact exhaustive bipartition minimum cut B_int(A) for |A| <= 16.
fn exact_b_int(cov: &[Vec<f64>], subset: &[usize]) -> Result<(f64, usize), String> {
    let k = subset.len();
    if k < 2 {
        return Ok((0.0, 0));
    }
    let ld_all = log_det_subset(cov, subset)?;
    let total_cuts = (1_usize << (k - 1)) - 1;
    let mut min_mi = f64::INFINITY;
    let mut x_buf = Vec::with_capacity(k);
    let mut y_buf = Vec::with_capacity(k);
    for mask in 0..total_cuts {
        x_buf.clear();
        y_buf.clear();
        x_buf.push(subset[0]);
        for bit in 0..(k - 1) {
            if (mask & (1 << bit)) != 0 {
                x_buf.push(subset[bit + 1]);
            } else {
                y_buf.push(subset[bit + 1]);
            }
        }
        let ld_x = log_det_subset(cov, &x_buf)?;
        let ld_y = log_det_subset(cov, &y_buf)?;
        let mi = 0.5 * (ld_x + ld_y - ld_all);
        if mi < min_mi {
            min_mi = mi;
        }
    }
    Ok((min_mi.max(0.0), total_cuts))
}

fn mask_to_indices(mask: usize, n: usize) -> Vec<usize> {
    let mut out = Vec::new();
    for i in 0..n {
        if (mask & (1 << i)) != 0 {
            out.push(i);
        }
    }
    out
}

/// Full autonomous family scan and pairwise laminarity check over V (for n <= 12).
fn exact_laminar_audit(cov: &[Vec<f64>]) -> Result<(usize, usize), String> {
    let n = cov.len();
    let total_masks = 1_usize << n;
    let mut log_dets = vec![0.0_f64; total_masks];
    for mask in 1..total_masks {
        let idxs = mask_to_indices(mask, n);
        log_dets[mask] = log_det_subset(cov, &idxs)?;
    }
    let full_mask = total_masks - 1;
    let ld_full = log_dets[full_mask];

    let mut autonomous: Vec<usize> = Vec::new();
    for mask in 1..full_mask {
        let card = mask.count_ones() as usize;
        if card < 2 {
            continue;
        }
        let comp = full_mask ^ mask;
        let e_ext = 0.5 * (log_dets[mask] + log_dets[comp] - ld_full);
        let mut b_int = f64::INFINITY;
        let mut sub = (mask - 1) & mask;
        while sub > 0 {
            let other = mask ^ sub;
            if sub < other {
                let mi = 0.5 * (log_dets[sub] + log_dets[other] - log_dets[mask]);
                if mi < b_int {
                    b_int = mi;
                }
            }
            sub = (sub - 1) & mask;
        }
        if b_int > e_ext + 1e-12 {
            autonomous.push(mask);
        }
    }

    let mut overlaps = 0_usize;
    for i in 0..autonomous.len() {
        for j in (i + 1)..autonomous.len() {
            let a = autonomous[i];
            let b = autonomous[j];
            let disjoint = (a & b) == 0;
            let a_sub_b = (a & b) == a;
            let b_sub_a = (a & b) == b;
            if !disjoint && !a_sub_b && !b_sub_a {
                overlaps += 1;
            }
        }
    }
    Ok((autonomous.len(), overlaps))
}

fn min_triple_ssa_cmi(cov: &[Vec<f64>]) -> Result<(f64, f64), String> {
    let n = cov.len();
    let mut min_cmi = f64::INFINITY;
    let mut max_cmi = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            if j == i {
                continue;
            }
            for k in (i + 1)..n {
                if k == j {
                    continue;
                }
                let cmi = gaussian_cmi_nats(cov, &[i], &[k], &[j])?;
                min_cmi = min_cmi.min(cmi);
                max_cmi = max_cmi.max(cmi);
            }
        }
    }
    Ok((min_cmi, max_cmi))
}

fn graded_unity(margin: f64, cap: f64) -> f64 {
    if cap <= 0.0 {
        return 0.0;
    }
    (margin / cap).clamp(0.0, 1.0)
}

/// Synthetic 10-channel (8 cortical + 2 sensory environment) SPD covariance matrix for propofol
/// anesthesia attenuation alpha in [0, 1].
fn build_anesthesia_cov_10(alpha: f64) -> Vec<Vec<f64>> {
    let n = 10_usize;
    let atten = 1.0 - alpha;
    let mut factors: Vec<[f64; 10]> = Vec::new();
    let w_glob = 1.15 * atten;
    factors.push([
        w_glob, w_glob, w_glob, w_glob, w_glob, w_glob, w_glob, w_glob, 0.0, 0.0,
    ]);
    let w_hemi = 0.75 * atten;
    factors.push([w_hemi, w_hemi, w_hemi, w_hemi, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]);
    factors.push([0.0, 0.0, 0.0, 0.0, w_hemi, w_hemi, w_hemi, w_hemi, 0.0, 0.0]);
    let w_loc = 0.55 * atten;
    factors.push([w_loc, w_loc, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]);
    factors.push([0.0, 0.0, w_loc, w_loc, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]);
    factors.push([0.0, 0.0, 0.0, 0.0, w_loc, w_loc, 0.0, 0.0, 0.0, 0.0]);
    factors.push([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, w_loc, w_loc, 0.0, 0.0]);
    factors.push([0.24, 0.0, 0.0, 0.0, 0.24, 0.0, 0.0, 0.0, 0.70, 0.70]);

    let mut raw = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        raw[i][i] = 0.35;
    }
    for f in factors.iter() {
        for i in 0..n {
            for j in 0..n {
                raw[i][j] += f[i] * f[j];
            }
        }
    }
    let mut corr = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for j in 0..n {
            corr[i][j] = raw[i][j] / (raw[i][i] * raw[j][j]).sqrt();
        }
    }
    corr
}

/// Synthetic 18-channel (16 cortical + 2 sensory environment) SPD covariance matrix for propofol
/// anesthesia so E_ext(cortex16) is computed directly from the covariance matrix (zero hardcoded floor).
fn build_anesthesia_cov_18(alpha: f64) -> Vec<Vec<f64>> {
    let n = 18_usize;
    let atten = 1.0 - alpha;
    let mut raw = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        raw[i][i] = 0.40;
    }
    // Global cortical integration factor on channels 0..16
    let w_g = 1.05 * atten;
    for i in 0..16 {
        for j in 0..16 {
            raw[i][j] += w_g * w_g;
        }
    }
    // Two 8-channel hemispheres
    let w_h = 0.65 * atten;
    for h in 0..2 {
        for i in (h * 8)..((h + 1) * 8) {
            for j in (h * 8)..((h + 1) * 8) {
                raw[i][j] += w_h * w_h;
            }
        }
    }
    // Four 4-channel lobes
    let w_l = 0.45 * atten;
    for lobe in 0..4 {
        for i in (lobe * 4)..((lobe + 1) * 4) {
            for j in (lobe * 4)..((lobe + 1) * 4) {
                raw[i][j] += w_l * w_l;
            }
        }
    }
    // Explicit sensory environment factor coupling primary sensory sites {0, 8} to env {16, 17}
    let mut env_f = [0.0_f64; 18];
    env_f[0] = 0.25;
    env_f[8] = 0.25;
    env_f[16] = 0.72;
    env_f[17] = 0.72;
    for i in 0..n {
        for j in 0..n {
            raw[i][j] += env_f[i] * env_f[j];
        }
    }
    let mut corr = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for j in 0..n {
            corr[i][j] = raw[i][j] / (raw[i][i] * raw[j][j]).sqrt();
        }
    }
    corr
}

/// Exact 10-channel (4 Left + 4 Right + 2 Env) symmetric split-brain callosotomy covariance matrix.
fn build_callosotomy_cov_10(r_int: f64, r_cc: f64, r_env: f64) -> Vec<Vec<f64>> {
    let n = 10_usize;
    let mut cov = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        cov[i][i] = 1.0;
        for j in (i + 1)..n {
            let val = if i < 4 && j < 4 {
                r_int
            } else if (4..8).contains(&i) && (4..8).contains(&j) {
                r_int
            } else if i < 4 && (4..8).contains(&j) {
                r_cc
            } else if i < 8 && j >= 8 {
                r_env
            } else {
                0.20
            };
            cov[i][j] = val;
            cov[j][i] = val;
        }
    }
    cov
}

// =================================================================================================
// Reusable Zero-Dependency JSON Parser for `--eeg-cov <path.json>`
// =================================================================================================

struct EegCovInput {
    label: String,
    channels: Vec<String>,
    covariance: Vec<Vec<f64>>,
    hemisphere_left: Vec<usize>,
    hemisphere_right: Vec<usize>,
    env_channels: Option<Vec<usize>>,
}

struct JsonScanner<'a> {
    bytes: &'a [u8],
    pos: usize,
}

impl<'a> JsonScanner<'a> {
    fn new(src: &'a str) -> Self {
        Self {
            bytes: src.as_bytes(),
            pos: 0,
        }
    }

    fn skip_ws(&mut self) {
        while self.pos < self.bytes.len() && self.bytes[self.pos].is_ascii_whitespace() {
            self.pos += 1;
        }
    }

    fn peek(&mut self) -> Option<u8> {
        self.skip_ws();
        self.bytes.get(self.pos).copied()
    }

    fn expect_byte(&mut self, expected: u8) -> Result<(), String> {
        self.skip_ws();
        match self.bytes.get(self.pos) {
            Some(&b) if b == expected => {
                self.pos += 1;
                Ok(())
            }
            other => Err(format!(
                "JSON parse error at byte {}: expected '{}', found {:?}",
                self.pos, expected as char, other
            )),
        }
    }

    fn parse_string(&mut self) -> Result<String, String> {
        self.expect_byte(b'"')?;
        let mut out = String::new();
        while self.pos < self.bytes.len() {
            let b = self.bytes[self.pos];
            self.pos += 1;
            if b == b'"' {
                return Ok(out);
            }
            if b == b'\\' {
                if self.pos >= self.bytes.len() {
                    return Err("unterminated escape sequence in JSON string".to_string());
                }
                let esc = self.bytes[self.pos];
                self.pos += 1;
                match esc {
                    b'"' => out.push('"'),
                    b'\\' => out.push('\\'),
                    b'/' => out.push('/'),
                    b'n' => out.push('\n'),
                    b't' => out.push('\t'),
                    b'r' => out.push('\r'),
                    other => out.push(other as char),
                }
            } else {
                out.push(b as char);
            }
        }
        Err("unterminated JSON string".to_string())
    }

    fn parse_number(&mut self) -> Result<f64, String> {
        self.skip_ws();
        let start = self.pos;
        while self.pos < self.bytes.len() {
            let b = self.bytes[self.pos];
            if b.is_ascii_digit() || matches!(b, b'-' | b'+' | b'.' | b'e' | b'E') {
                self.pos += 1;
            } else {
                break;
            }
        }
        if self.pos == start {
            return Err(format!("expected JSON number at byte {}", self.pos));
        }
        let s = std::str::from_utf8(&self.bytes[start..self.pos])
            .map_err(|e| format!("invalid UTF-8 number: {e}"))?;
        s.parse::<f64>()
            .map_err(|e| format!("invalid float '{s}': {e}"))
    }

    fn parse_string_array(&mut self) -> Result<Vec<String>, String> {
        self.expect_byte(b'[')?;
        let mut out = Vec::new();
        if self.peek() == Some(b']') {
            self.pos += 1;
            return Ok(out);
        }
        loop {
            out.push(self.parse_string()?);
            match self.peek() {
                Some(b',') => self.pos += 1,
                Some(b']') => {
                    self.pos += 1;
                    return Ok(out);
                }
                _ => return Err(format!("expected ',' or ']' at byte {}", self.pos)),
            }
        }
    }

    fn parse_f64_array(&mut self) -> Result<Vec<f64>, String> {
        self.expect_byte(b'[')?;
        let mut out = Vec::new();
        if self.peek() == Some(b']') {
            self.pos += 1;
            return Ok(out);
        }
        loop {
            out.push(self.parse_number()?);
            match self.peek() {
                Some(b',') => self.pos += 1,
                Some(b']') => {
                    self.pos += 1;
                    return Ok(out);
                }
                _ => return Err(format!("expected ',' or ']' at byte {}", self.pos)),
            }
        }
    }

    fn parse_matrix(&mut self) -> Result<Vec<Vec<f64>>, String> {
        self.expect_byte(b'[')?;
        let mut rows = Vec::new();
        if self.peek() == Some(b']') {
            self.pos += 1;
            return Ok(rows);
        }
        loop {
            rows.push(self.parse_f64_array()?);
            match self.peek() {
                Some(b',') => self.pos += 1,
                Some(b']') => {
                    self.pos += 1;
                    return Ok(rows);
                }
                _ => return Err(format!("expected ',' or ']' at byte {}", self.pos)),
            }
        }
    }

    fn skip_value(&mut self) -> Result<(), String> {
        match self.peek() {
            Some(b'"') => {
                let _ = self.parse_string()?;
                Ok(())
            }
            Some(b'[') => {
                self.pos += 1;
                if self.peek() == Some(b']') {
                    self.pos += 1;
                    return Ok(());
                }
                loop {
                    self.skip_value()?;
                    match self.peek() {
                        Some(b',') => self.pos += 1,
                        Some(b']') => {
                            self.pos += 1;
                            return Ok(());
                        }
                        _ => return Err("malformed JSON array while skipping".to_string()),
                    }
                }
            }
            Some(b'{') => {
                self.pos += 1;
                if self.peek() == Some(b'}') {
                    self.pos += 1;
                    return Ok(());
                }
                loop {
                    let _ = self.parse_string()?;
                    self.expect_byte(b':')?;
                    self.skip_value()?;
                    match self.peek() {
                        Some(b',') => self.pos += 1,
                        Some(b'}') => {
                            self.pos += 1;
                            return Ok(());
                        }
                        _ => return Err("malformed JSON object while skipping".to_string()),
                    }
                }
            }
            Some(b't') | Some(b'f') | Some(b'n') => {
                while self.pos < self.bytes.len() && self.bytes[self.pos].is_ascii_alphabetic() {
                    self.pos += 1;
                }
                Ok(())
            }
            Some(_) => {
                let _ = self.parse_number()?;
                Ok(())
            }
            None => Err("unexpected EOF while skipping JSON value".to_string()),
        }
    }
}

fn parse_eeg_cov_json(src: &str) -> Result<EegCovInput, String> {
    let mut sc = JsonScanner::new(src);
    sc.expect_byte(b'{')?;
    let mut label = "eeg-dataset".to_string();
    let mut channels: Vec<String> = Vec::new();
    let mut covariance: Vec<Vec<f64>> = Vec::new();
    let mut hemisphere_left: Vec<usize> = Vec::new();
    let mut hemisphere_right: Vec<usize> = Vec::new();
    let mut env_channels: Option<Vec<usize>> = None;

    if sc.peek() != Some(b'}') {
        loop {
            let key = sc.parse_string()?;
            sc.expect_byte(b':')?;
            match key.as_str() {
                "label" => label = sc.parse_string()?,
                "channels" => channels = sc.parse_string_array()?,
                "covariance" => covariance = sc.parse_matrix()?,
                "hemisphere_left" => {
                    hemisphere_left = sc
                        .parse_f64_array()?
                        .into_iter()
                        .map(|v| v as usize)
                        .collect();
                }
                "hemisphere_right" => {
                    hemisphere_right = sc
                        .parse_f64_array()?
                        .into_iter()
                        .map(|v| v as usize)
                        .collect();
                }
                "env_channels" => {
                    let raw_env = sc.parse_f64_array()?;
                    let mut parsed_env = Vec::with_capacity(raw_env.len());
                    for v in raw_env {
                        if !v.is_finite() || v < 0.0 || v.fract() != 0.0 {
                            return Err(format!(
                                "env_channels entry {v} must be a non-negative integer"
                            ));
                        }
                        parsed_env.push(v as usize);
                    }
                    env_channels = Some(parsed_env);
                }
                _ => sc.skip_value()?,
            }
            match sc.peek() {
                Some(b',') => sc.pos += 1,
                Some(b'}') => break,
                _ => return Err(format!("expected ',' or '}}' at byte {}", sc.pos)),
            }
        }
    }
    if covariance.is_empty() {
        return Err("missing non-empty 'covariance' matrix in JSON".to_string());
    }
    let n = covariance.len();
    if channels.is_empty() {
        channels = (0..n).map(|i| format!("ch{i}")).collect();
    }
    if channels.len() != n {
        return Err(format!(
            "channel count {} does not match covariance dimension {n}",
            channels.len()
        ));
    }
    if let Some(ref env) = env_channels {
        for &idx in env {
            if idx >= n {
                return Err(format!(
                    "env_channels index {idx} out of range for dimension {n}"
                ));
            }
        }
    }
    Ok(EegCovInput {
        label,
        channels,
        covariance,
        hemisphere_left,
        hemisphere_right,
        env_channels,
    })
}

fn analyze_external_eeg_cov(input: &EegCovInput) -> Result<String, String> {
    let n = input.covariance.len();
    let log_det = cholesky_log_det(&input.covariance)?;
    let env_slice: &[usize] = input.env_channels.as_deref().unwrap_or(&[]);
    let target_idx: Vec<usize> = if env_slice.is_empty() {
        (0..n).collect()
    } else {
        let kept: Vec<usize> = (0..n).filter(|i| !env_slice.contains(i)).collect();
        if kept.len() < 2 {
            return Err("env_channels must leave at least 2 non-environment channels".to_string());
        }
        kept
    };
    let target_cov_owned = if env_slice.is_empty() {
        None
    } else {
        Some(submatrix(&input.covariance, &target_idx))
    };
    let target_cov_ref: &[Vec<f64>] = target_cov_owned.as_deref().unwrap_or(&input.covariance);
    let (min_cmi, max_cmi) = min_triple_ssa_cmi(target_cov_ref)?;
    let b_int_exact = target_idx.len() <= 16;
    let (b_int_whole, cuts_checked) = if b_int_exact {
        exact_b_int(&input.covariance, &target_idx)?
    } else {
        // Upper bound via all singleton cuts plus hemisphere cut if provided (flagged b_int_exact: false)
        let mut min_mi = f64::INFINITY;
        let mut count = 0_usize;
        for &i in &target_idx {
            let rest: Vec<usize> = target_idx.iter().copied().filter(|&j| j != i).collect();
            let mi = gaussian_mi_nats(&input.covariance, &[i], &rest)?;
            min_mi = min_mi.min(mi);
            count += 1;
        }
        if !input.hemisphere_left.is_empty() && !input.hemisphere_right.is_empty() {
            let mi = gaussian_mi_nats(
                &input.covariance,
                &input.hemisphere_left,
                &input.hemisphere_right,
            )?;
            min_mi = min_mi.min(mi);
            count += 1;
        }
        (min_mi.max(0.0), count)
    };
    let (auto_str, overlaps_str) = if target_idx.len() <= 12 {
        let (a, o) = exact_laminar_audit(target_cov_ref)?;
        (a.to_string(), o.to_string())
    } else {
        ("null".to_string(), "null".to_string())
    };
    let hemi_mi = if !input.hemisphere_left.is_empty() && !input.hemisphere_right.is_empty() {
        gaussian_mi_nats(
            &input.covariance,
            &input.hemisphere_left,
            &input.hemisphere_right,
        )?
    } else {
        0.0
    };
    let (e_ext_str, margin_str, graded_str, u_left_str, u_right_str) = if !env_slice.is_empty() {
        let e_ext_whole = gaussian_mi_nats(&input.covariance, &target_idx, env_slice)?;
        let margin_whole = b_int_whole - e_ext_whole;
        let graded_whole = graded_unity(margin_whole, b_int_whole.max(1e-6));
        let (ul_s, ur_s) = if !input.hemisphere_left.is_empty()
            && !input.hemisphere_right.is_empty()
            && input.hemisphere_left.len() <= 16
            && input.hemisphere_right.len() <= 16
        {
            let (b_left, _) = exact_b_int(&input.covariance, &input.hemisphere_left)?;
            let comp_left: Vec<usize> = (0..n)
                .filter(|i| !input.hemisphere_left.contains(i))
                .collect();
            let e_left = gaussian_mi_nats(&input.covariance, &input.hemisphere_left, &comp_left)?;
            let u_left = graded_unity(b_left - e_left, b_left.max(1e-6));

            let (b_right, _) = exact_b_int(&input.covariance, &input.hemisphere_right)?;
            let comp_right: Vec<usize> = (0..n)
                .filter(|i| !input.hemisphere_right.contains(i))
                .collect();
            let e_right =
                gaussian_mi_nats(&input.covariance, &input.hemisphere_right, &comp_right)?;
            let u_right = graded_unity(b_right - e_right, b_right.max(1e-6));
            (format!("{u_left:.12}"), format!("{u_right:.12}"))
        } else {
            ("null".to_string(), "null".to_string())
        };
        (
            format!("{e_ext_whole:.12}"),
            format!("{margin_whole:.12}"),
            format!("{graded_whole:.12}"),
            ul_s,
            ur_s,
        )
    } else {
        (
            "null".to_string(),
            "null".to_string(),
            "null".to_string(),
            "null".to_string(),
            "null".to_string(),
        )
    };
    let petz_lb = (-max_cmi / 2.0).exp();
    Ok(format!(
        "{{\n  \"label\": \"{}\",\n  \"channels\": {},\n  \"channel_names\": [{}],\n  \"log_det_cov\": {:.12},\n  \"min_ssa_cmi_nats\": {:.12e},\n  \"max_ssa_cmi_nats\": {:.12},\n  \"petz_fidelity_lower_bound\": {:.12},\n  \"b_int_whole_nats\": {:.12},\n  \"b_int_exact\": {},\n  \"bipartitions_evaluated\": {},\n  \"interhemispheric_mi_nats\": {:.12},\n  \"e_ext_whole_nats\": {},\n  \"margin_whole\": {},\n  \"graded_unity_whole\": {},\n  \"u_left\": {},\n  \"u_right\": {},\n  \"autonomous_family_count\": {},\n  \"laminar_overlaps\": {}\n}}\n",
        json_escape(&input.label),
        n,
        input
            .channels
            .iter()
            .map(|c| format!("\"{}\"", json_escape(c)))
            .collect::<Vec<_>>()
            .join(", "),
        log_det,
        min_cmi,
        max_cmi,
        petz_lb,
        b_int_whole,
        b_int_exact,
        cuts_checked,
        hemi_mi,
        e_ext_str,
        margin_str,
        graded_str,
        u_left_str,
        u_right_str,
        auto_str,
        overlaps_str,
    ))
}

struct AnesthesiaStageRow {
    stage: &'static str,
    alpha: f64,
    min_ssa_cmi_cortex: f64,
    max_ssa_cmi_cortex: f64,
    min_ssa_cmi_full: f64,
    b_int_whole: f64,
    e_ext_whole: f64,
    margin_whole: f64,
    graded_unity_whole: f64,
    autonomous_count: usize,
    laminar_overlaps: usize,
    petz_lb_cortex: f64,
}

struct CallosotomyRow {
    r_cc: f64,
    b_int_whole: f64,
    e_ext_whole: f64,
    u_whole: f64,
    b_int_left: f64,
    e_ext_left: f64,
    u_left: f64,
    b_int_right: f64,
    e_ext_right: f64,
    u_right: f64,
    fission_sum_u: f64,
    regime: &'static str,
    laminar_overlaps: usize,
}

struct Part3Result {
    markov_schur_num: f64,
    markov_partial_corr: f64,
    markov_cmi: f64,
    markov_cmi_identity_err: f64,
    markov_schur_res: f64,
    markov_petz_lb: f64,
    non_markov_schur_num: f64,
    non_markov_partial_corr: f64,
    non_markov_cmi: f64,
    non_markov_cmi_identity_err: f64,
    non_markov_schur_res: f64,
    non_markov_petz_lb: f64,
    anesthesia_8ch: Vec<AnesthesiaStageRow>,
    anesthesia_16ch_cuts: usize,
    anesthesia_16ch_awake_b_int: f64,
    anesthesia_16ch_awake_e_ext: f64,
    anesthesia_16ch_awake_u: f64,
    anesthesia_16ch_deep_b_int: f64,
    anesthesia_16ch_deep_e_ext: f64,
    anesthesia_16ch_deep_u: f64,
    anesthesia_16ch_min_cmi_awake: f64,
    anesthesia_16ch_min_cmi_deep: f64,
    callosotomy_r_int: f64,
    callosotomy_rows: Vec<CallosotomyRow>,
    white_noise_b_int: f64,
    white_noise_e_ext: f64,
    white_noise_auto: usize,
    white_noise_overlaps: usize,
    shuffled_b_int: f64,
    shuffled_u: f64,
    shuffled_auto: usize,
    parser_roundtrip_ok: bool,
    parser_large_n_null_ok: bool,
}

fn run_part3() -> Result<Part3Result, String> {
    // 3A: Exact 3-channel Markov vs non-Markov Hadamard-Fischer SSA, true partial correlation
    //     rho_{XZ|Y} = (b z - x y) / sqrt((a b - x^2)(b c - y^2)), and I_G = -0.5 ln(1 - rho^2).
    let (a, b, c, x, y) = (1.5_f64, 2.0_f64, 1.8_f64, 0.9_f64, 0.8_f64);
    let denom_pcorr = ((a * b - x * x) * (b * c - y * y)).sqrt();

    let z_markov = (x * y) / b;
    let cov_markov = vec![
        vec![a, x, z_markov],
        vec![x, b, y],
        vec![z_markov, y, c],
    ];
    let det_m = a * b * c + 2.0 * x * y * z_markov - a * y * y - b * z_markov * z_markov - c * x * x;
    let markov_schur_num = b * z_markov - x * y;
    let markov_partial_corr = markov_schur_num / denom_pcorr;
    let markov_schur_res =
        ((a * b - x * x) * (b * c - y * y) - b * det_m - markov_schur_num.powi(2)).abs();
    let markov_cmi = gaussian_cmi_nats(&cov_markov, &[0], &[2], &[1])?;
    let markov_cmi_from_rho = -0.5 * (1.0 - markov_partial_corr.powi(2)).ln();
    let markov_cmi_identity_err = (markov_cmi - markov_cmi_from_rho).abs();
    let markov_petz_lb = (-markov_cmi.max(0.0) / 2.0).exp();

    let z_non = z_markov + 0.45;
    let cov_non = vec![
        vec![a, x, z_non],
        vec![x, b, y],
        vec![z_non, y, c],
    ];
    let det_n = a * b * c + 2.0 * x * y * z_non - a * y * y - b * z_non * z_non - c * x * x;
    let non_markov_schur_num = b * z_non - x * y;
    let non_markov_partial_corr = non_markov_schur_num / denom_pcorr;
    let non_markov_schur_res =
        ((a * b - x * x) * (b * c - y * y) - b * det_n - non_markov_schur_num.powi(2)).abs();
    let non_markov_cmi = gaussian_cmi_nats(&cov_non, &[0], &[2], &[1])?;
    let non_markov_cmi_from_rho = -0.5 * (1.0 - non_markov_partial_corr.powi(2)).ln();
    let non_markov_cmi_identity_err = (non_markov_cmi - non_markov_cmi_from_rho).abs();
    let non_markov_petz_lb = (-non_markov_cmi / 2.0).exp();

    if markov_cmi_identity_err > 1e-13 || non_markov_cmi_identity_err > 1e-13 {
        return Err("partial-correlation Gaussian CMI identity failed".to_string());
    }

    // 3B: Synthetic 8-channel cortical + 2-channel env propofol anesthesia ladder
    //     Separate cortex8 triple-CMI from full 10-channel laminar audit so env channels do not
    //     pollute cortical CMI across moderate -> deep.
    let cortex8: Vec<usize> = (0..8).collect();
    let env2: Vec<usize> = vec![8, 9];
    let stages: [(&'static str, f64); 5] = [
        ("awake", 0.0),
        ("mild", 0.35),
        ("moderate", 0.70),
        ("deep", 0.95),
        ("recovery", 0.10),
    ];
    let cov_awake = build_anesthesia_cov_10(0.0);
    let (b_int_awake_ref, _) = exact_b_int(&cov_awake, &cortex8)?;
    let cap_anesth = b_int_awake_ref.max(1e-6);

    let mut anesthesia_8ch = Vec::new();
    for &(stage, alpha) in stages.iter() {
        let cov = build_anesthesia_cov_10(alpha);
        let cov_cortex8 = submatrix(&cov, &cortex8);
        let (min_cmi_cort, max_cmi_cort) = min_triple_ssa_cmi(&cov_cortex8)?;
        let (min_cmi_full, _) = min_triple_ssa_cmi(&cov)?;
        let (b_int, _) = exact_b_int(&cov, &cortex8)?;
        let e_ext = gaussian_mi_nats(&cov, &cortex8, &env2)?;
        let margin = b_int - e_ext;
        let u = graded_unity(margin, cap_anesth);
        let (auto_cnt, overlaps) = exact_laminar_audit(&cov)?;
        let petz_lb_cortex = (-max_cmi_cort / 2.0).exp();
        anesthesia_8ch.push(AnesthesiaStageRow {
            stage,
            alpha,
            min_ssa_cmi_cortex: min_cmi_cort,
            max_ssa_cmi_cortex: max_cmi_cort,
            min_ssa_cmi_full: min_cmi_full,
            b_int_whole: b_int,
            e_ext_whole: e_ext,
            margin_whole: margin,
            graded_unity_whole: u,
            autonomous_count: auto_cnt,
            laminar_overlaps: overlaps,
            petz_lb_cortex,
        });
    }

    // 3C: Synthetic 18-channel (16 cortical + 2 explicit sensory env) propofol benchmark
    //     All 32,767 bipartitions of cortex16 + direct covariance-derived E_ext (zero hardcoded floor).
    let cortex16: Vec<usize> = (0..16).collect();
    let env2_18: Vec<usize> = vec![16, 17];
    let cov18_awake = build_anesthesia_cov_18(0.0);
    let cov18_deep = build_anesthesia_cov_18(0.95);
    let (b16_awake, cuts16) = exact_b_int(&cov18_awake, &cortex16)?;
    let e16_awake = gaussian_mi_nats(&cov18_awake, &cortex16, &env2_18)?;
    let (b16_deep, _) = exact_b_int(&cov18_deep, &cortex16)?;
    let e16_deep = gaussian_mi_nats(&cov18_deep, &cortex16, &env2_18)?;
    let (min_cmi16_awake, _) = min_triple_ssa_cmi(&submatrix(&cov18_awake, &cortex16))?;
    let (min_cmi16_deep, _) = min_triple_ssa_cmi(&submatrix(&cov18_deep, &cortex16))?;
    let u16_awake = graded_unity(b16_awake - e16_awake, b16_awake);
    let u16_deep = graded_unity(b16_deep - e16_deep, b16_awake);

    // 3D: Synthetic 8-channel cortical + 2-channel env split-brain corpus callosotomy sweep
    let r_int = 0.72_f64;
    let r_env = 0.08_f64;
    let left4: Vec<usize> = vec![0, 1, 2, 3];
    let right4: Vec<usize> = vec![4, 5, 6, 7];
    let comp_left: Vec<usize> = vec![4, 5, 6, 7, 8, 9];
    let comp_right: Vec<usize> = vec![0, 1, 2, 3, 8, 9];
    let cov_split_ref = build_callosotomy_cov_10(r_int, 0.0, r_env);
    let (b_int_hemi_ref, _) = exact_b_int(&cov_split_ref, &left4)?;
    let cap_split = b_int_hemi_ref.max(1e-6);

    let mut callosotomy_rows = Vec::new();
    for &r_cc in &[0.65_f64, 0.48, 0.35, 0.18, 0.05, 0.0] {
        let cov = build_callosotomy_cov_10(r_int, r_cc, r_env);
        let (b_whole, _) = exact_b_int(&cov, &cortex8)?;
        let e_whole = gaussian_mi_nats(&cov, &cortex8, &env2)?;
        let (b_left, _) = exact_b_int(&cov, &left4)?;
        let e_left = gaussian_mi_nats(&cov, &left4, &comp_left)?;
        let (b_right, _) = exact_b_int(&cov, &right4)?;
        let e_right = gaussian_mi_nats(&cov, &right4, &comp_right)?;
        let u_whole = graded_unity(b_whole - e_whole, cap_split);
        let u_left = graded_unity(b_left - e_left, cap_split);
        let u_right = graded_unity(b_right - e_right, cap_split);
        let (_, overlaps) = exact_laminar_audit(&cov)?;
        let regime = if u_whole > 0.0 && u_left == 0.0 && u_right == 0.0 {
            "unified"
        } else if u_whole > 0.0 && u_left > 0.0 && u_right > 0.0 {
            "nested"
        } else {
            "split"
        };
        callosotomy_rows.push(CallosotomyRow {
            r_cc,
            b_int_whole: b_whole,
            e_ext_whole: e_whole,
            u_whole,
            b_int_left: b_left,
            e_ext_left: e_left,
            u_left,
            b_int_right: b_right,
            e_ext_right: e_right,
            u_right,
            fission_sum_u: u_left + u_right,
            regime,
            laminar_overlaps: overlaps,
        });
    }

    // 3E: Negative controls (white noise & shuffled/decoupled covariance)
    let mut cov_white = vec![vec![0.0_f64; 10]; 10];
    for i in 0..10 {
        cov_white[i][i] = 1.0;
    }
    let (wn_b_int, _) = exact_b_int(&cov_white, &cortex8)?;
    let wn_e_ext = gaussian_mi_nats(&cov_white, &cortex8, &env2)?;
    let (wn_auto, wn_overlaps) = exact_laminar_audit(&cov_white)?;

    let mut cov_shuf = vec![vec![0.0_f64; 10]; 10];
    for i in 0..10 {
        cov_shuf[i][i] = 1.0 + 0.05 * (i as f64);
    }
    let (sh_b_int, _) = exact_b_int(&cov_shuf, &cortex8)?;
    let sh_e_ext = gaussian_mi_nats(&cov_shuf, &cortex8, &env2)?;
    let sh_u = graded_unity(sh_b_int - sh_e_ext, cap_anesth);
    let (sh_auto, _) = exact_laminar_audit(&cov_shuf)?;

    // 3F: In-memory round-trip verification of --eeg-cov JSON parser for both n=4 (exact) and n=18 (b_int_exact: false, null laminar fields)
    let sample_json = r#"{
      "label": "self-test-4ch",
      "channels": ["F3", "P3", "F4", "P4"],
      "hemisphere_left": [0, 1],
      "hemisphere_right": [2, 3],
      "covariance": [
        [1.0, 0.72, 0.10, 0.10],
        [0.72, 1.0, 0.10, 0.10],
        [0.10, 0.10, 1.0, 0.72],
        [0.10, 0.10, 0.72, 1.0]
      ]
    }"#;
    let parsed = parse_eeg_cov_json(sample_json)?;
    let analyzed = analyze_external_eeg_cov(&parsed)?;
    let parser_roundtrip_ok = analyzed.contains("\"label\": \"self-test-4ch\"")
        && analyzed.contains("\"b_int_exact\": true")
        && analyzed.contains("\"laminar_overlaps\": 0");

    let large_input = EegCovInput {
        label: "self-test-18ch".to_string(),
        channels: (0..18).map(|i| format!("E{i}")).collect(),
        covariance: cov18_awake,
        hemisphere_left: (0..8).collect(),
        hemisphere_right: (8..16).collect(),
        env_channels: None,
    };
    let analyzed_large = analyze_external_eeg_cov(&large_input)?;
    let parser_large_n_null_ok = analyzed_large.contains("\"b_int_exact\": false")
        && analyzed_large.contains("\"autonomous_family_count\": null")
        && analyzed_large.contains("\"laminar_overlaps\": null");

    Ok(Part3Result {
        markov_schur_num,
        markov_partial_corr,
        markov_cmi,
        markov_cmi_identity_err,
        markov_schur_res,
        markov_petz_lb,
        non_markov_schur_num,
        non_markov_partial_corr,
        non_markov_cmi,
        non_markov_cmi_identity_err,
        non_markov_schur_res,
        non_markov_petz_lb,
        anesthesia_8ch,
        anesthesia_16ch_cuts: cuts16,
        anesthesia_16ch_awake_b_int: b16_awake,
        anesthesia_16ch_awake_e_ext: e16_awake,
        anesthesia_16ch_awake_u: u16_awake,
        anesthesia_16ch_deep_b_int: b16_deep,
        anesthesia_16ch_deep_e_ext: e16_deep,
        anesthesia_16ch_deep_u: u16_deep,
        anesthesia_16ch_min_cmi_awake: min_cmi16_awake,
        anesthesia_16ch_min_cmi_deep: min_cmi16_deep,
        callosotomy_r_int: r_int,
        callosotomy_rows,
        white_noise_b_int: wn_b_int,
        white_noise_e_ext: wn_e_ext,
        white_noise_auto: wn_auto,
        white_noise_overlaps: wn_overlaps,
        shuffled_b_int: sh_b_int,
        shuffled_u: sh_u,
        shuffled_auto: sh_auto,
        parser_roundtrip_ok,
        parser_large_n_null_ok,
    })
}

// =================================================================================================
// JSON Serialization & CLI Entrypoint
// =================================================================================================

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out
}

fn format_grb_json(g: &GrbJacobPiranRow) -> String {
    format!(
        "{{\n        \"energy_gev\": {:.1},\n        \"redshift\": {:.3},\n        \"lookback_time_gyr\": {:.6},\n        \"jacob_piran_kappa_1_s\": {:.6e},\n        \"jacob_piran_kappa_2_s\": {:.6e},\n        \"jacob_piran_kappa_4_s\": {:.6e},\n        \"observed_bound_s\": {:.3},\n        \"d4_linear_delay_s\": {:.1},\n        \"d4_quadratic_vg_delay_s\": {:.6e},\n        \"d4_quartic_aniso_vg_delay_s\": {:.6e},\n        \"d4_clears_bound\": {},\n        \"bare_nonpalindromic_delay_s\": {:.6},\n        \"bare_nonpalindromic_violates\": {}\n      }}",
        g.energy_gev,
        g.redshift,
        g.lookback_gyr,
        g.kappa_1_s,
        g.kappa_2_s,
        g.kappa_4_s,
        g.observed_bound_s,
        g.d4_linear_delay_s,
        g.d4_quad_vg_delay_s,
        g.d4_quartic_aniso_vg_delay_s,
        g.d4_quad_vg_delay_s < g.observed_bound_s,
        g.bare_nonpal_delay_s,
        g.bare_nonpal_delay_s > g.observed_bound_s,
    )
}

fn format_full_json(mode: &str, p1: &Part1Result, p2: &Part2Result, p3: &Part3Result) -> String {
    let mut s = String::with_capacity(20480);
    s.push_str("{\n");
    s.push_str("  \"engine\": \"relativistic-dirac-qec-rust\",\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str("  \"deterministic\": true,\n");

    // Part 1
    s.push_str("  \"part1_palindromic_d4_dirac\": {\n");
    s.push_str("    \"walk_model\": \"local_24_component_grover_shift_szegedy_W24_and_massive_W48\",\n");
    s.push_str("    \"spacetime_dimensions\": \"4+1D honeycomb walk with explicit 3+1D k_0=0 spatial slice\",\n");
    s.push_str("    \"d4_positive_root_count\": 12,\n");
    s.push_str("    \"d4_total_root_count\": 24,\n");
    s.push_str(&format!("    \"walk24_unitary_max_err\": {:.6e},\n", p1.walk24_unitary_max_err));
    s.push_str(&format!(
        "    \"walk24_d4_dual_periodicity_max_err\": {:.6e},\n",
        p1.walk24_periodicity_max_err
    ));
    s.push_str(&format!("    \"walk24_parity_max_err\": {:.6e},\n", p1.walk24_parity_max_err));
    s.push_str(&format!(
        "    \"walk24_eigenpair_max_err\": {:.6e},\n",
        p1.walk24_eigenpair_max_err
    ));
    s.push_str(&format!("    \"walk48_unitary_max_err\": {:.6e},\n", p1.walk48_unitary_max_err));
    s.push_str(&format!(
        "    \"walk48_d4_dual_periodicity_max_err\": {:.6e},\n",
        p1.walk48_periodicity_max_err
    ));
    s.push_str(&format!(
        "    \"walk48_eigenpair_max_err\": {:.6e},\n",
        p1.walk48_eigenpair_max_err
    ));
    s.push_str(&format!("    \"directions_tested_4d\": {},\n", p1.directions_4d));
    s.push_str(&format!(
        "    \"directions_tested_3d_slice\": {},\n",
        p1.directions_3d_slice
    ));
    s.push_str(&format!("    \"q_small\": {:.6e},\n", p1.q_small));
    s.push_str(&format!("    \"q_probe\": {:.6},\n", p1.q_probe));
    s.push_str(&format!("    \"d4_c0_integer_root_units\": {:.12},\n", p1.d4_c0_int_root));
    s.push_str(&format!("    \"d4_speed_c_nat_min\": {:.12},\n", p1.d4_c_nat_min));
    s.push_str(&format!("    \"d4_speed_c_nat_max\": {:.12},\n", p1.d4_c_nat_max));
    s.push_str(&format!("    \"d4_group_velocity_nat_min\": {:.12},\n", p1.d4_vg_nat_min));
    s.push_str(&format!("    \"d4_group_velocity_nat_max\": {:.12},\n", p1.d4_vg_nat_max));
    s.push_str(&format!(
        "    \"d4_3d_slice_group_velocity_nat_min\": {:.12},\n",
        p1.d4_3d_slice_vg_nat_min
    ));
    s.push_str(&format!(
        "    \"d4_3d_slice_group_velocity_nat_max\": {:.12},\n",
        p1.d4_3d_slice_vg_nat_max
    ));
    s.push_str(&format!(
        "    \"d4_max_pt_asymmetry_k_cp\": {:.6e},\n",
        p1.d4_max_pt_asym
    ));
    s.push_str(&format!("    \"d4_xi2_vg_min\": {:.15},\n", p1.d4_xi2_vg_min));
    s.push_str(&format!("    \"d4_xi2_vg_max\": {:.15},\n", p1.d4_xi2_vg_max));
    s.push_str(&format!(
        "    \"d4_xi2_vg_rotational_anisotropy\": {:.6e},\n",
        p1.d4_xi2_vg_anisotropy
    ));
    s.push_str("    \"d4_xi4_aniso_exact\": 0.013888888888889,\n");
    s.push_str(&format!(
        "    \"d4_xi4_aniso_numeric\": {:.12},\n",
        p1.d4_xi4_aniso_numeric
    ));
    s.push_str(&format!("    \"z4_xi2_vg_axis\": {:.15},\n", p1.z4_xi2_vg_axis));
    s.push_str(&format!("    \"z4_xi2_vg_face_diag\": {:.15},\n", p1.z4_xi2_vg_face));
    s.push_str(&format!("    \"z4_xi2_vg_body_diag\": {:.15},\n", p1.z4_xi2_vg_body));
    s.push_str(&format!(
        "    \"z4_xi2_vg_rotational_anisotropy\": {:.15},\n",
        p1.z4_xi2_vg_anisotropy
    ));
    s.push_str("    \"z4_quartic_sum_axis\": 1.0,\n");
    s.push_str("    \"z4_quartic_sum_face_diag\": 0.5,\n");
    s.push_str("    \"z4_quartic_sum_body_diag\": 0.25,\n");
    s.push_str("    \"bare_cusp_control\": {\n");
    s.push_str("      \"c_eff\": 0.0213,\n");
    s.push_str("      \"c_universal\": 0.9869,\n");
    s.push_str(&format!(
        "      \"speed_gap_vs_c_universal\": {:.6},\n",
        0.9869 / 0.0213
    ));
    s.push_str(&format!(
        "      \"speed_gap_vs_c_nat\": {:.6},\n",
        1.0 / 0.0213
    ));
    s.push_str("      \"k_cp_linear_liv\": 0.717\n");
    s.push_str("    },\n");
    s.push_str("    \"massive_gap_checks\": [\n");
    for (idx, &(m, s0, e0, smin, smax)) in p1.massive_checks.iter().enumerate() {
        let comma = if idx + 1 < p1.massive_checks.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"m\": {:.4}, \"s_zero\": {:.12}, \"e_zero\": {:.12}, \"s_min\": {:.12}, \"s_max\": {:.12} }}{comma}\n",
            m, s0, e0, smin, smax
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"grb_liv_audit\": {\n");
    s.push_str("      \"cosmology\": \"Planck2018 flat LambdaCDM Jacob-Piran (2008) exact Simpson integral\",\n");
    s.push_str(&format!("      \"h0_km_s_mpc\": {:.1},\n", H0_KM_S_MPC));
    s.push_str(&format!("      \"omega_m\": {:.3},\n", OMEGA_M));
    s.push_str(&format!("      \"omega_lambda\": {:.3},\n", OMEGA_L));
    s.push_str(&format!("      \"planck_energy_gev\": {:.6e},\n", PLANCK_ENERGY_GEV));
    s.push_str("      \"group_velocity_xi2\": 0.125,\n");
    s.push_str("      \"group_velocity_xi4_aniso\": 0.013888888888889,\n");
    s.push_str(&format!(
        "      \"fermi_lat_grb_090510\": {},\n",
        format_grb_json(&p1.fermi)
    ));
    s.push_str(&format!(
        "      \"lhaaso_grb_221009a\": {}\n",
        format_grb_json(&p1.lhaaso)
    ));
    s.push_str("    },\n");
    s.push_str("    \"canonical_directions\": [\n");
    for (idx, (lbl, c_sm, vg_sm, vg_pr_d4, vg_pr_z4, xi2)) in p1.canonical_rows.iter().enumerate() {
        let comma = if idx + 1 < p1.canonical_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"direction\": \"{lbl}\", \"c_nat_small\": {:.12}, \"vg_nat_small\": {:.12}, \"vg_nat_probe_d4\": {:.12}, \"vg_nat_probe_z4\": {:.12}, \"d4_xi2_vg\": {:.15} }}{comma}\n",
            c_sm, vg_sm, vg_pr_d4, vg_pr_z4, xi2
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_open_bath_4d_qec\": {\n");
    s.push_str(&format!("    \"ticks\": {},\n", p2.ticks));
    s.push_str("    \"closed_unitary_purity_check\": {\n");
    s.push_str(&format!("      \"initial_purity\": {:.12},\n", p2.closed_initial_purity));
    s.push_str(&format!("      \"final_purity_t200\": {:.12},\n", p2.closed_final_purity));
    s.push_str(&format!("      \"max_purity_drift\": {:.6e},\n", p2.closed_max_purity_drift));
    s.push_str(&format!("      \"stinespring_swap_unitary_err\": {:.6e},\n", p2.swap_unitary_err));
    s.push_str(&format!(
        "      \"stinespring_global_purity_drift\": {:.6e},\n",
        p2.swap_global_purity_drift
    ));
    s.push_str(&format!(
        "      \"stinespring_reduced_purity_before\": {:.12},\n",
        p2.swap_reduced_before
    ));
    s.push_str(&format!(
        "      \"stinespring_reduced_purity_after\": {:.12}\n",
        p2.swap_reduced_after
    ));
    s.push_str("    },\n");
    s.push_str("    \"boundary_params\": {\n");
    s.push_str(&format!("      \"b0\": {:.4},\n", p2.b0));
    s.push_str(&format!("      \"e0\": {:.4},\n", p2.e0));
    s.push_str(&format!("      \"c_leak\": {:.4},\n", p2.c_leak));
    s.push_str(&format!("      \"e_crit\": {:.12}\n", (p2.b0 - p2.e0) / p2.c_leak));
    s.push_str("    },\n");
    s.push_str("    \"active_cooling_sweeps\": [\n");
    for (idx, r) in p2.sweeps.iter().enumerate() {
        let comma = if idx + 1 < p2.sweeps.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"p\": {:.4}, \"gamma\": {:.4}, \"e_star\": {:.12}, \"margin_star\": {:.12}, \"margin_t0\": {:.12}, \"margin_t200\": {:.12}, \"min_margin_0_to_200\": {:.12}, \"max_analytic_traj_err\": {:.6e}, \"survives_all_200_ticks\": {} }}{comma}\n",
            r.p, r.gamma, r.e_star, r.margin_star, r.margin_t0, r.margin_t200, r.min_margin, r.max_analytic_err, r.survives_all
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"uncooled_negative_control\": {\n");
    s.push_str("      \"p\": 0.01,\n");
    s.push_str("      \"gamma\": 0.0,\n");
    s.push_str("      \"e_t0\": 0.0,\n");
    s.push_str(&format!("      \"e_t200\": {:.12},\n", p2.uncooled_e_t200));
    s.push_str(&format!("      \"margin_t0\": {:.12},\n", p2.b0 - p2.e0));
    s.push_str(&format!("      \"margin_t200\": {:.12},\n", p2.uncooled_margin_t200));
    s.push_str(&format!(
        "      \"first_collapse_tick\": {},\n",
        p2.uncooled_first_collapse_tick
    ));
    s.push_str(&format!(
        "      \"collapses_in_finite_time\": {}\n",
        p2.uncooled_first_collapse_tick > 0 && p2.uncooled_margin_t200 < 0.0
    ));
    s.push_str("    },\n");
    s.push_str("    \"peierls_markov_escape_scaling\": {\n");
    s.push_str("      \"method\": \"exact_finite_L_birth_death_transfer_matrix_solve_(I-Q)t=1\",\n");
    s.push_str("      \"code_label\": \"[[24,1,8]]_3\",\n");
    s.push_str(&format!("      \"code_e_star\": {:.12},\n", p2.code_e_star));
    s.push_str(&format!(
        "      \"code_block_logical_err_rate\": {:.6e},\n",
        p2.code_block_logical_rate
    ));
    s.push_str(&format!("      \"coupling_j\": {:.4},\n", p2.coupling_j));
    s.push_str(&format!(
        "      \"membrane_entropy_s_mem\": {:.4},\n",
        p2.membrane_entropy_s_mem
    ));
    s.push_str(&format!("      \"beta_critical\": {:.12},\n", p2.beta_critical));
    s.push_str(&format!("      \"ordered_beta\": {:.4},\n", p2.ordered_beta));
    s.push_str(&format!("      \"disordered_beta\": {:.4},\n", p2.disordered_beta));
    s.push_str("      \"ordered_phase_sizes\": [\n");
    for (idx, r) in p2.ordered_rows.iter().enumerate() {
        let comma = if idx + 1 < p2.ordered_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"l\": {}, \"net_free_barrier\": {:.6}, \"tau_mc\": {:.6e}, \"log_tau_mc\": {:.12}, \"linear_solve_residual\": {:.6e}, \"perron_eigenvalue\": {:.12} }}{comma}\n",
            r.l, r.net_free_barrier, r.tau_mc, r.log_tau_mc, r.linear_solve_residual, r.perron_eigenvalue
        ));
    }
    s.push_str("      ],\n");
    s.push_str("      \"disordered_control_sizes\": [\n");
    for (idx, r) in p2.disordered_rows.iter().enumerate() {
        let comma = if idx + 1 < p2.disordered_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"l\": {}, \"net_free_barrier\": {:.6}, \"tau_mc\": {:.6e}, \"log_tau_mc\": {:.12}, \"linear_solve_residual\": {:.6e}, \"perron_eigenvalue\": {:.12} }}{comma}\n",
            r.l, r.net_free_barrier, r.tau_mc, r.log_tau_mc, r.linear_solve_residual, r.perron_eigenvalue
        ));
    }
    s.push_str("      ],\n");
    s.push_str(&format!(
        "      \"ordered_asymptotic_log_tau_slope\": {:.12},\n",
        p2.ordered_asymptotic_slope
    ));
    s.push_str(&format!(
        "      \"ordered_tau_ratio_l12_to_l4\": {:.6e},\n",
        p2.ordered_ratio_l12_to_l4
    ));
    s.push_str(&format!(
        "      \"disordered_tau_ratio_l12_to_l4\": {:.6}\n",
        p2.disordered_ratio_l12_to_l4
    ));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_gaussian_ssa_eeg_estimator\": {\n");
    s.push_str("    \"synthetic_benchmark\": true,\n");
    s.push_str("    \"clinical_eeg_analyzed\": false,\n");
    s.push_str("    \"markov_blanket_3ch_audit\": {\n");
    s.push_str(&format!("      \"markov_schur_num\": {:.6e},\n", p3.markov_schur_num));
    s.push_str(&format!("      \"markov_partial_corr\": {:.6e},\n", p3.markov_partial_corr));
    s.push_str(&format!("      \"markov_cmi_nats\": {:.6e},\n", p3.markov_cmi));
    s.push_str(&format!(
        "      \"markov_cmi_identity_err\": {:.6e},\n",
        p3.markov_cmi_identity_err
    ));
    s.push_str(&format!("      \"markov_schur_residual\": {:.6e},\n", p3.markov_schur_res));
    s.push_str(&format!("      \"markov_petz_fidelity_lb\": {:.12},\n", p3.markov_petz_lb));
    s.push_str(&format!(
        "      \"non_markov_schur_num\": {:.12},\n",
        p3.non_markov_schur_num
    ));
    s.push_str(&format!(
        "      \"non_markov_partial_corr\": {:.12},\n",
        p3.non_markov_partial_corr
    ));
    s.push_str(&format!("      \"non_markov_cmi_nats\": {:.12},\n", p3.non_markov_cmi));
    s.push_str(&format!(
        "      \"non_markov_cmi_identity_err\": {:.6e},\n",
        p3.non_markov_cmi_identity_err
    ));
    s.push_str(&format!(
        "      \"non_markov_schur_residual\": {:.6e},\n",
        p3.non_markov_schur_res
    ));
    s.push_str(&format!(
        "      \"non_markov_petz_fidelity_lb\": {:.12}\n",
        p3.non_markov_petz_lb
    ));
    s.push_str("    },\n");
    s.push_str("    \"propofol_anesthesia_8ch\": [\n");
    for (idx, r) in p3.anesthesia_8ch.iter().enumerate() {
        let comma = if idx + 1 < p3.anesthesia_8ch.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"stage\": \"{}\", \"alpha\": {:.4}, \"channels\": 8, \"min_ssa_cmi_cortex_nats\": {:.6e}, \"max_ssa_cmi_cortex_nats\": {:.12}, \"min_ssa_cmi_full_nats\": {:.6e}, \"b_int_whole\": {:.12}, \"e_ext_whole\": {:.12}, \"margin_whole\": {:.12}, \"graded_unity_whole\": {:.12}, \"autonomous_count\": {}, \"laminar_overlaps\": {}, \"petz_fidelity_lb_max_cmi_cortex\": {:.12} }}{comma}\n",
            r.stage, r.alpha, r.min_ssa_cmi_cortex, r.max_ssa_cmi_cortex, r.min_ssa_cmi_full, r.b_int_whole, r.e_ext_whole, r.margin_whole, r.graded_unity_whole, r.autonomous_count, r.laminar_overlaps, r.petz_lb_cortex
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"propofol_anesthesia_16ch\": {\n");
    s.push_str("      \"channels\": 16,\n");
    s.push_str("      \"env_channels\": 2,\n");
    s.push_str("      \"e_ext_derived_from_covariance\": true,\n");
    s.push_str(&format!(
        "      \"bipartitions_evaluated\": {},\n",
        p3.anesthesia_16ch_cuts
    ));
    s.push_str(&format!(
        "      \"awake_b_int\": {:.12},\n",
        p3.anesthesia_16ch_awake_b_int
    ));
    s.push_str(&format!(
        "      \"awake_e_ext\": {:.12},\n",
        p3.anesthesia_16ch_awake_e_ext
    ));
    s.push_str(&format!("      \"awake_unity\": {:.12},\n", p3.anesthesia_16ch_awake_u));
    s.push_str(&format!(
        "      \"deep_b_int\": {:.12},\n",
        p3.anesthesia_16ch_deep_b_int
    ));
    s.push_str(&format!(
        "      \"deep_e_ext\": {:.12},\n",
        p3.anesthesia_16ch_deep_e_ext
    ));
    s.push_str(&format!("      \"deep_unity\": {:.12},\n", p3.anesthesia_16ch_deep_u));
    s.push_str(&format!(
        "      \"min_ssa_cmi_awake\": {:.6e},\n",
        p3.anesthesia_16ch_min_cmi_awake
    ));
    s.push_str(&format!(
        "      \"min_ssa_cmi_deep\": {:.6e}\n",
        p3.anesthesia_16ch_min_cmi_deep
    ));
    s.push_str("    },\n");
    s.push_str("    \"split_brain_callosotomy_8ch\": [\n");
    for (idx, r) in p3.callosotomy_rows.iter().enumerate() {
        let comma = if idx + 1 < p3.callosotomy_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"r_cc\": {:.4}, \"r_int\": {:.4}, \"b_int_whole\": {:.12}, \"e_ext_whole\": {:.12}, \"u_whole\": {:.12}, \"b_int_left\": {:.12}, \"e_ext_left\": {:.12}, \"u_left\": {:.12}, \"b_int_right\": {:.12}, \"e_ext_right\": {:.12}, \"u_right\": {:.12}, \"fission_sum_u\": {:.12}, \"regime\": \"{}\", \"laminar_overlaps\": {} }}{comma}\n",
            r.r_cc, p3.callosotomy_r_int, r.b_int_whole, r.e_ext_whole, r.u_whole, r.b_int_left, r.e_ext_left, r.u_left, r.b_int_right, r.e_ext_right, r.u_right, r.fission_sum_u, r.regime, r.laminar_overlaps
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"negative_controls\": {\n");
    s.push_str(&format!(
        "      \"white_noise_8ch\": {{ \"b_int_whole\": {:.12}, \"e_ext_whole\": {:.12}, \"autonomous_count\": {}, \"laminar_overlaps\": {} }},\n",
        p3.white_noise_b_int, p3.white_noise_e_ext, p3.white_noise_auto, p3.white_noise_overlaps
    ));
    s.push_str(&format!(
        "      \"shuffled_decoupled_8ch\": {{ \"b_int_whole\": {:.12}, \"u_whole\": {:.12}, \"autonomous_count\": {} }}\n",
        p3.shuffled_b_int, p3.shuffled_u, p3.shuffled_auto
    ));
    s.push_str("    },\n");
    s.push_str(&format!(
        "    \"eeg_cov_cli_parser_roundtrip_ok\": {},\n",
        p3.parser_roundtrip_ok
    ));
    s.push_str(&format!(
        "    \"eeg_cov_cli_large_n_honest_null_ok\": {},\n",
        p3.parser_large_n_null_ok
    ));
    s.push_str("    \"clinical_dataset_targets\": [\n");
    s.push_str("      \"Cambridge Apollo 10.17863/CAM.68959\",\n");
    s.push_str("      \"OpenNeuro ds005620\",\n");
    s.push_str("      \"OpenNeuro ds004370\"\n");
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn default_output_path(mode: &str) -> PathBuf {
    let fname = if mode == "smoke" {
        "results-smoke.json"
    } else {
        "results-full.json"
    };
    if Path::new("Cargo.toml").is_file() && Path::new("src/main.rs").is_file() {
        return PathBuf::from(fname);
    }
    let nested = Path::new("code/compute/physics/relativistic-dirac-qec-rust");
    if nested.is_dir() {
        return nested.join(fname);
    }
    PathBuf::from(fname)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;
    let mut eeg_cov_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires full or smoke");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "full" | "smoke" => mode = args[i].clone(),
                    other => {
                        eprintln!("error: invalid --mode '{other}', expected full or smoke");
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
                out_path = Some(PathBuf::from(&args[i]));
            }
            "--eeg-cov" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --eeg-cov requires a JSON file path");
                    process::exit(2);
                }
                i += 1;
                eeg_cov_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!(
                    "error: unknown argument '{other}'; usage: [--mode full|smoke] [--out <path>] [--eeg-cov <path.json>]"
                );
                process::exit(2);
            }
        }
        i += 1;
    }

    if let Some(cov_path) = eeg_cov_path {
        let raw = match fs::read_to_string(&cov_path) {
            Ok(s) => s,
            Err(e) => {
                eprintln!("error reading '{}': {e}", cov_path.display());
                process::exit(1);
            }
        };
        let input = match parse_eeg_cov_json(&raw) {
            Ok(v) => v,
            Err(e) => {
                eprintln!("error parsing '{}': {e}", cov_path.display());
                process::exit(1);
            }
        };
        let json = match analyze_external_eeg_cov(&input) {
            Ok(j) => j,
            Err(e) => {
                eprintln!("error analyzing covariance '{}': {e}", cov_path.display());
                process::exit(1);
            }
        };
        if let Some(out) = out_path {
            if let Err(e) = fs::write(&out, &json) {
                eprintln!("error writing '{}': {e}", out.display());
                process::exit(1);
            }
        } else {
            print!("{json}");
        }
        return;
    }

    let p1 = run_part1();
    let p2 = run_part2();
    let p3 = match run_part3() {
        Ok(v) => v,
        Err(e) => {
            eprintln!("error in Part 3 Gaussian SSA estimator: {e}");
            process::exit(1);
        }
    };

    let json = format_full_json(&mode, &p1, &p2, &p3);
    let target = out_path.unwrap_or_else(|| default_output_path(&mode));
    if let Err(e) = fs::write(&target, &json) {
        eprintln!("error writing '{}': {e}", target.display());
        process::exit(1);
    }

    println!(
        "relativistic-dirac-qec-rust ({mode}): W24_u_err={:.2e} per_err={:.2e} eig_err={:.2e} vg_nat=[{:.6}, {:.6}] xi2_aniso={:.2e} xi4_aniso={:.6} MC_ord_ratio={:.2e} MC_dis_ratio={:.2} rho_xz_y={:.6} wrote {}",
        p1.walk24_unitary_max_err,
        p1.walk24_periodicity_max_err,
        p1.walk24_eigenpair_max_err,
        p1.d4_vg_nat_min,
        p1.d4_vg_nat_max,
        p1.d4_xi2_vg_anisotropy,
        p1.d4_xi4_aniso_numeric,
        p2.ordered_ratio_l12_to_l4,
        p2.disordered_ratio_l12_to_l4,
        p3.non_markov_partial_corr,
        target.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn d4_quantum_walks_24_and_48_are_unitary_with_exact_eigenpairs() {
        let k = [0.23, -0.41, 0.37, 0.19];
        let w24 = d4_local_walk_24(&k);
        let id24 = cmat_id(24);
        assert!(cmat_sub_frob(&cmat_mul(&cmat_dag(&w24), &w24), &id24) < 1e-12);
        assert!(d4_walk24_eigenpair_err(&k, &w24) < 1e-12);

        let w48 = d4_local_massive_walk_48(&k, 0.15);
        let id48 = cmat_id(48);
        assert!(cmat_sub_frob(&cmat_mul(&cmat_dag(&w48), &w48), &id48) < 1e-12);
        assert!(d4_walk48_eigenpair_err(&k, 0.15, &w48) < 1e-12);
    }

    #[test]
    fn d4_roots_have_norm_squared_two() {
        for idx in 0..24 {
            let r = d4_root_24(idx);
            assert!((dot4(&r, &r) - 2.0).abs() < 1e-12);
        }
    }
}
