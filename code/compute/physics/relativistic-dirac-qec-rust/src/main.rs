use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::{Path, PathBuf};
use std::process;

// =================================================================================================
// Relativistic 4D D_4 Dirac Quantum Walk, Open-Bath 4D Peierls QEC & Gaussian SSA EEG Estimator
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

const PLANCK_ENERGY_GEV: f64 = 1.22089e19;
const MPC_TO_LIGHT_SEC: f64 = 3.085677581491367e22 / 2.99792458e8;

// =================================================================================================
// Complex 4x4 Matrix Algebra (Exact Euclidean Dirac Matrices & Unitary Bloch-Floquet Verification)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    const I: C64 = C64 { re: 0.0, im: 1.0 };

    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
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

type Mat4 = [[C64; 4]; 4];

fn mat4_zero() -> Mat4 {
    [[C64::ZERO; 4]; 4]
}

fn mat4_id() -> Mat4 {
    let mut m = mat4_zero();
    for i in 0..4 {
        m[i][i] = C64::ONE;
    }
    m
}

fn mat4_add(a: &Mat4, b: &Mat4) -> Mat4 {
    let mut out = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].add(b[i][j]);
        }
    }
    out
}

fn mat4_sub(a: &Mat4, b: &Mat4) -> Mat4 {
    let mut out = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].sub(b[i][j]);
        }
    }
    out
}

fn mat4_scale(a: &Mat4, s: C64) -> Mat4 {
    let mut out = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].mul(s);
        }
    }
    out
}

fn mat4_mul(a: &Mat4, b: &Mat4) -> Mat4 {
    let mut out = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            let mut acc = C64::ZERO;
            for k in 0..4 {
                acc = acc.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat4_dag(a: &Mat4) -> Mat4 {
    let mut out = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat4_frob_norm(a: &Mat4) -> f64 {
    let mut acc = 0.0;
    for row in a.iter() {
        for v in row.iter() {
            acc += v.norm_sq();
        }
    }
    acc.sqrt()
}

fn mat4_trace(a: &Mat4) -> C64 {
    let mut acc = C64::ZERO;
    for i in 0..4 {
        acc = acc.add(a[i][i]);
    }
    acc
}

/// Five pairwise-anticommuting Hermitian 4x4 Euclidean Dirac matrices (gamma_0..gamma_3, gamma_5).
fn euclidean_dirac_gammas() -> [Mat4; 5] {
    let mut g0 = mat4_zero();
    g0[0][2] = C64::ONE;
    g0[1][3] = C64::ONE;
    g0[2][0] = C64::ONE;
    g0[3][1] = C64::ONE;

    let mut g1 = mat4_zero();
    g1[0][3] = C64::new(0.0, -1.0);
    g1[1][2] = C64::new(0.0, -1.0);
    g1[2][1] = C64::I;
    g1[3][0] = C64::I;

    let mut g2 = mat4_zero();
    g2[0][3] = C64::new(-1.0, 0.0);
    g2[1][2] = C64::ONE;
    g2[2][1] = C64::ONE;
    g2[3][0] = C64::new(-1.0, 0.0);

    let mut g3 = mat4_zero();
    g3[0][2] = C64::new(0.0, -1.0);
    g3[1][3] = C64::I;
    g3[2][0] = C64::I;
    g3[3][1] = C64::new(0.0, -1.0);

    let mut g5 = mat4_zero();
    g5[0][0] = C64::ONE;
    g5[1][1] = C64::ONE;
    g5[2][2] = C64::new(-1.0, 0.0);
    g5[3][3] = C64::new(-1.0, 0.0);

    [g0, g1, g2, g3, g5]
}

// =================================================================================================
// Part 1: Palindromic 4D D_4 Relativistic Dirac Quantum Walk & GRB LIV Audit
// =================================================================================================

fn dot4(a: &[f64; 4], b: &[f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn norm4(k: &[f64; 4]) -> f64 {
    dot4(k, k).sqrt()
}

fn d4_unit_kinetic(k: &[f64; 4]) -> f64 {
    let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
    let mut sum = 0.0;
    for r in D4_POS_ROOTS.iter() {
        let s = (dot4(r, k) * inv_sqrt2).sin();
        sum += s * s;
    }
    sum / 12.0
}

fn d4_dispersion_s(k: &[f64; 4], m: f64) -> f64 {
    let m2 = m * m;
    m2 + (1.0 - m2) * d4_unit_kinetic(k)
}

fn d4_energy(k: &[f64; 4], m: f64) -> f64 {
    let s = d4_dispersion_s(k, m).clamp(0.0, 1.0);
    2.0 * s.sqrt().asin()
}

fn d4_group_velocity_norm(k: &[f64; 4], m: f64) -> f64 {
    let s = d4_dispersion_s(k, m).clamp(0.0, 1.0);
    if s <= 1e-30 || (1.0 - s) <= 1e-30 {
        return 1.0;
    }
    let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
    let factor = (1.0 - m * m) / 12.0;
    let mut grad_s = [0.0; 4];
    for r in D4_POS_ROOTS.iter() {
        let u = dot4(r, k) * inv_sqrt2;
        let coeff = factor * (2.0 * u).sin() * inv_sqrt2;
        for mu in 0..4 {
            grad_s[mu] += coeff * r[mu];
        }
    }
    // dE/dk = d(2 arcsin(sqrt(S)))/dS * grad_S = grad_S / sqrt(S * (1 - S))
    let denom = (s * (1.0 - s)).sqrt();
    let mut g2 = 0.0;
    for mu in 0..4 {
        let g = grad_s[mu] / denom;
        g2 += g * g;
    }
    g2.sqrt()
}

fn d4_bloch_unitary(k: &[f64; 4], m: f64, gammas: &[Mat4; 5]) -> Mat4 {
    let kin = d4_unit_kinetic(k).clamp(0.0, 1.0);
    let s = (m * m + (1.0 - m * m) * kin).clamp(0.0, 1.0);
    let kn = norm4(k);
    let dir = if kn > 1e-15 {
        [k[0] / kn, k[1] / kn, k[2] / kn, k[3] / kn]
    } else {
        [1.0, 0.0, 0.0, 0.0]
    };
    let kin_amp = ((1.0 - m * m) * kin).max(0.0).sqrt();
    let mut h_dir = mat4_scale(&gammas[4], C64::new(m, 0.0));
    for mu in 0..4 {
        h_dir = mat4_add(&h_dir, &mat4_scale(&gammas[mu], C64::new(kin_amp * dir[mu], 0.0)));
    }
    // W(k, m) = (1 - 2 S) I + 2 i sqrt(1 - S) H_dir, unitary with eigenvalues exp(+- i E(k))
    let cos_e = 1.0 - 2.0 * s;
    let pref = C64::new(0.0, 2.0 * (1.0 - s).max(0.0).sqrt());
    mat4_add(&mat4_scale(&mat4_id(), C64::new(cos_e, 0.0)), &mat4_scale(&h_dir, pref))
}

fn z4_dispersion_s(k: &[f64; 4], m: f64) -> f64 {
    let m2 = m * m;
    let mut sum = 0.0;
    for mu in 0..4 {
        let s = k[mu].sin();
        sum += s * s;
    }
    m2 + (1.0 - m2) * (sum / 4.0)
}

fn z4_energy(k: &[f64; 4], m: f64) -> f64 {
    let s = z4_dispersion_s(k, m).clamp(0.0, 1.0);
    2.0 * s.sqrt().asin()
}

/// Deterministic 50-direction unit-vector sample on S^3 (zero PRNG).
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

struct Part1Result {
    clifford_max_err: f64,
    unitary_max_err: f64,
    directions_tested: usize,
    q_small: f64,
    q_probe: f64,
    d4_speed_c_min: f64,
    d4_speed_c_max: f64,
    d4_vg_min: f64,
    d4_vg_max: f64,
    d4_max_pt_asym: f64,
    d4_o4_coeff_min: f64,
    d4_o4_coeff_max: f64,
    d4_o4_anisotropy: f64,
    z4_speed_c_min: f64,
    z4_speed_c_max: f64,
    z4_o4_axis: f64,
    z4_o4_face: f64,
    z4_o4_body: f64,
    z4_o4_anisotropy: f64,
    massive_checks: Vec<(f64, f64, f64, f64, f64)>,
    fermi_t_light: f64,
    fermi_d4_dt2: f64,
    fermi_d4_dt4: f64,
    fermi_bare_dt1: f64,
    lhaaso_t_light: f64,
    lhaaso_d4_dt2: f64,
    lhaaso_d4_dt4: f64,
    lhaaso_bare_dt1: f64,
    canonical_rows: Vec<(String, f64, f64, f64, f64, f64)>,
}

fn run_part1() -> Part1Result {
    let gammas = euclidean_dirac_gammas();
    let id4 = mat4_id();
    let mut clifford_max_err = 0.0_f64;
    for a in 0..5 {
        for b in 0..5 {
            let anti = mat4_add(&mat4_mul(&gammas[a], &gammas[b]), &mat4_mul(&gammas[b], &gammas[a]));
            let target = if a == b {
                mat4_scale(&id4, C64::new(2.0, 0.0))
            } else {
                mat4_zero()
            };
            let err = mat4_frob_norm(&mat4_sub(&anti, &target));
            clifford_max_err = clifford_max_err.max(err);
        }
    }

    let dirs = s3_directions_50();
    let q_small = 1.0e-3_f64;
    let q_probe = 0.1_f64;

    let mut unitary_max_err = 0.0_f64;
    let mut d4_speed_c_min = f64::INFINITY;
    let mut d4_speed_c_max = f64::NEG_INFINITY;
    let mut d4_vg_min = f64::INFINITY;
    let mut d4_vg_max = f64::NEG_INFINITY;
    let mut d4_max_pt_asym = 0.0_f64;
    let mut d4_o4_min = f64::INFINITY;
    let mut d4_o4_max = f64::NEG_INFINITY;

    let mut z4_speed_c_min = f64::INFINITY;
    let mut z4_speed_c_max = f64::NEG_INFINITY;
    let mut z4_o4_min = f64::INFINITY;
    let mut z4_o4_max = f64::NEG_INFINITY;
    let mut z4_o4_axis = 0.0;
    let mut z4_o4_face = 0.0;
    let mut z4_o4_body = 0.0;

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

        // Verify 4x4 Bloch-Floquet operator unitarity and exact trace = 4 cos(E)
        let w = d4_bloch_unitary(&k_pr, 0.2, &gammas);
        let prod = mat4_mul(&mat4_dag(&w), &w);
        let u_err = mat4_frob_norm(&mat4_sub(&prod, &id4));
        unitary_max_err = unitary_max_err.max(u_err);
        let tr = mat4_trace(&w);
        let e_m = d4_energy(&k_pr, 0.2);
        let tr_err = (tr.re / 4.0 - e_m.cos()).abs() + tr.im.abs();
        unitary_max_err = unitary_max_err.max(tr_err);

        // Massless dispersion & speed at q_small
        let e_d4_sm = d4_energy(&k_sm, 0.0);
        let c_d4 = e_d4_sm / q_small;
        let vg_d4 = d4_group_velocity_norm(&k_sm, 0.0);
        d4_speed_c_min = d4_speed_c_min.min(c_d4);
        d4_speed_c_max = d4_speed_c_max.max(c_d4);
        d4_vg_min = d4_vg_min.min(vg_d4);
        d4_vg_max = d4_vg_max.max(vg_d4);

        // Exact parity-inversion PT check at q_probe
        let e_pos = d4_energy(&k_pr, 0.0);
        let e_neg = d4_energy(&k_neg, 0.0);
        d4_max_pt_asym = d4_max_pt_asym.max((e_pos - e_neg).abs() / q_probe);

        // Exact O(q^4) quartic coefficient via Richardson / analytic Taylor extraction:
        // On D_4: sum_{d} (r_d . nhat)^4 / 144 = 6 / 144 = 1/24 exactly for all nhat in S^3.
        let mut d4_sum4 = 0.0;
        for r in D4_POS_ROOTS.iter() {
            let dot = dot4(r, nhat);
            d4_sum4 += dot.powi(4);
        }
        let alpha4_d4 = d4_sum4 / 144.0;
        d4_o4_min = d4_o4_min.min(alpha4_d4);
        d4_o4_max = d4_o4_max.max(alpha4_d4);

        // Hypercubic Z^4 control
        let e_z4_sm = z4_energy(&k_sm, 0.0);
        let c_z4 = e_z4_sm / q_small;
        z4_speed_c_min = z4_speed_c_min.min(c_z4);
        z4_speed_c_max = z4_speed_c_max.max(c_z4);
        let z4_sum4 = nhat[0].powi(4) + nhat[1].powi(4) + nhat[2].powi(4) + nhat[3].powi(4);
        // S_Z4(q nhat, 0) = (1/4) q^2 - (1/12) z4_sum4 q^4; sin^2(E/2) = (1/4) E^2 - (1/48) E^4
        // => (1 - c_ph) / q^2 = (1/6) z4_sum4 - (1/24)
        let alpha4_z4 = z4_sum4 / 6.0 - 1.0 / 24.0;
        z4_o4_min = z4_o4_min.min(alpha4_z4);
        z4_o4_max = z4_o4_max.max(alpha4_z4);
        if idx == 0 {
            z4_o4_axis = alpha4_z4;
        } else if idx == 1 {
            z4_o4_face = alpha4_z4;
        } else if idx == 3 {
            z4_o4_body = alpha4_z4;
        }

        if idx < 4 {
            let c_pr_d4 = e_pos / q_probe;
            let c_pr_z4 = z4_energy(&k_pr, 0.0) / q_probe;
            canonical_rows.push((
                label.clone(),
                c_d4,
                vg_d4,
                c_pr_d4,
                c_pr_z4,
                alpha4_d4,
            ));
        }
    }

    let mut massive_checks = Vec::new();
    for &m in &[0.1_f64, 0.25, 0.5] {
        let s0 = d4_dispersion_s(&[0.0; 4], m);
        let e0 = d4_energy(&[0.0; 4], m);
        let mut s_min = s0;
        let mut s_max = s0;
        for (_, nhat) in dirs.iter() {
            for step in 1..=20 {
                let q = (step as f64) * (PI / 20.0);
                let k = [q * nhat[0], q * nhat[1], q * nhat[2], q * nhat[3]];
                let sk = d4_dispersion_s(&k, m);
                s_min = s_min.min(sk);
                s_max = s_max.max(sk);
            }
        }
        massive_checks.push((m, s0, e0, s_min, s_max));
    }

    // Astrophysical GRB LIV arrival-time delays
    let fermi_t_light = 5840.0 * MPC_TO_LIGHT_SEC;
    let fermi_ratio = 31.0 / PLANCK_ENERGY_GEV;
    let fermi_d4_dt2 = (1.0 / 24.0) * fermi_t_light * fermi_ratio.powi(2);
    let fermi_d4_dt4 = (1.0 / 24.0) * fermi_t_light * fermi_ratio.powi(4);
    let fermi_bare_dt1 = 0.717 * fermi_t_light * fermi_ratio;

    let lhaaso_t_light = 740.0 * MPC_TO_LIGHT_SEC;
    let lhaaso_ratio = 18000.0 / PLANCK_ENERGY_GEV;
    let lhaaso_d4_dt2 = (1.0 / 24.0) * lhaaso_t_light * lhaaso_ratio.powi(2);
    let lhaaso_d4_dt4 = (1.0 / 24.0) * lhaaso_t_light * lhaaso_ratio.powi(4);
    let lhaaso_bare_dt1 = 0.717 * lhaaso_t_light * lhaaso_ratio;

    Part1Result {
        clifford_max_err,
        unitary_max_err,
        directions_tested: dirs.len(),
        q_small,
        q_probe,
        d4_speed_c_min,
        d4_speed_c_max,
        d4_vg_min,
        d4_vg_max,
        d4_max_pt_asym,
        d4_o4_coeff_min: d4_o4_min,
        d4_o4_coeff_max: d4_o4_max,
        d4_o4_anisotropy: d4_o4_max - d4_o4_min,
        z4_speed_c_min,
        z4_speed_c_max,
        z4_o4_axis,
        z4_o4_face,
        z4_o4_body,
        z4_o4_anisotropy: z4_o4_max - z4_o4_min,
        massive_checks,
        fermi_t_light,
        fermi_d4_dt2,
        fermi_d4_dt4,
        fermi_bare_dt1,
        lhaaso_t_light,
        lhaaso_d4_dt2,
        lhaaso_d4_dt4,
        lhaaso_bare_dt1,
        canonical_rows,
    }
}

// =================================================================================================
// Part 2: Live Open-Bath 4D Autonomous Peierls QEC Trajectory (t = 0..200)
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

/// Logical block error probability for [[24, 1, 8]]_3 under physical defect density e:
/// distance d = 8 corrects all weight <= 3 Pauli errors, so failure requires weight >= 4.
fn qec_block_logical_rate_24_1_8(e: f64) -> f64 {
    let mut acc = 0.0;
    for w in 4..=24 {
        acc += binom_f64(24, w) * e.powi(w as i32) * (1.0 - e).powi((24 - w) as i32);
    }
    acc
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

struct SizeLifetimeRow {
    l: usize,
    peierls_barrier: f64,
    effective_logical_rate: f64,
    lifetime_tau: f64,
    log_tau: f64,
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
    scaling_p: f64,
    scaling_gamma: f64,
    scaling_beta: f64,
    scaling_j: f64,
    scaling_e_star: f64,
    scaling_code_block_rate: f64,
    size_rows: Vec<SizeLifetimeRow>,
    log_tau_slope: f64,
    log_tau_r2: f64,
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
    let mut swap4 = mat4_zero();
    swap4[0][0] = C64::ONE;
    swap4[1][2] = C64::ONE;
    swap4[2][1] = C64::ONE;
    swap4[3][3] = C64::ONE;
    let swap_unitary_err = mat4_frob_norm(&mat4_sub(&mat4_mul(&mat4_dag(&swap4), &swap4), &mat4_id()));
    let mut rho_sb = mat4_zero();
    rho_sb[0][0] = C64::new(p_mix, 0.0);
    rho_sb[2][2] = C64::new(1.0 - p_mix, 0.0);
    let pur_sb_before = mat4_trace(&mat4_mul(&rho_sb, &rho_sb)).re;
    let rho_sb_after = mat4_mul(&mat4_mul(&swap4, &rho_sb), &mat4_dag(&swap4));
    let pur_sb_after = mat4_trace(&mat4_mul(&rho_sb_after, &rho_sb_after)).re;
    let swap_global_purity_drift = (pur_sb_after - pur_sb_before).abs();
    let rho_s_after = [
        [rho_sb_after[0][0].add(rho_sb_after[1][1]), rho_sb_after[0][2].add(rho_sb_after[1][3])],
        [rho_sb_after[2][0].add(rho_sb_after[3][1]), rho_sb_after[2][2].add(rho_sb_after[3][3])],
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

    // 4D Peierls membrane perimeter barrier + [[24,1,8]]_3 exponential lifetime scaling
    let scaling_p = 0.01_f64;
    let scaling_gamma = 0.25_f64;
    let scaling_beta = 1.0_f64;
    let scaling_j = 0.85_f64;
    let scaling_e_star = scaling_p / (scaling_p + scaling_gamma);
    let scaling_code_block_rate = qec_block_logical_rate_24_1_8(scaling_e_star);

    let mut size_rows = Vec::new();
    for &l in &[4_usize, 6, 8, 10, 12] {
        let barrier = 2.0 * scaling_j * (l as f64);
        let eff_rate = scaling_code_block_rate * (-scaling_beta * barrier).exp();
        let tau = 1.0 / eff_rate;
        size_rows.push(SizeLifetimeRow {
            l,
            peierls_barrier: barrier,
            effective_logical_rate: eff_rate,
            lifetime_tau: tau,
            log_tau: tau.ln(),
        });
    }

    // Exact linear regression of log(tau) vs L
    let n_pts = size_rows.len() as f64;
    let mean_l = size_rows.iter().map(|r| r.l as f64).sum::<f64>() / n_pts;
    let mean_y = size_rows.iter().map(|r| r.log_tau).sum::<f64>() / n_pts;
    let mut cov_ly = 0.0;
    let mut var_l = 0.0;
    let mut var_y = 0.0;
    for r in size_rows.iter() {
        let dl = r.l as f64 - mean_l;
        let dy = r.log_tau - mean_y;
        cov_ly += dl * dy;
        var_l += dl * dl;
        var_y += dy * dy;
    }
    let log_tau_slope = cov_ly / var_l;
    let log_tau_r2 = (cov_ly * cov_ly) / (var_l * var_y);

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
        scaling_p,
        scaling_gamma,
        scaling_beta,
        scaling_j,
        scaling_e_star,
        scaling_code_block_rate,
        size_rows,
        log_tau_slope,
        log_tau_r2,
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
    // By symmetry fix element 0 on side X, iterate masks over remaining k - 1 elements (excluding full set)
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
        // Compute B_int(mask) over all proper nonempty submasks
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

/// Realistic 10-channel (8 cortical + 2 sensory environment) SPD covariance matrix for propofol
/// anesthesia attenuation alpha in [0, 1].
fn build_anesthesia_cov_10(alpha: f64) -> Vec<Vec<f64>> {
    let n = 10_usize;
    let atten = 1.0 - alpha;
    // Construct SPD via explicit Gram factors F F^T + diag(sigma^2), then normalize to correlation
    let mut factors: Vec<[f64; 10]> = Vec::new();
    // Global cortical integration factor (attenuated by propofol)
    let w_glob = 1.15 * atten;
    factors.push([
        w_glob, w_glob, w_glob, w_glob, w_glob, w_glob, w_glob, w_glob, 0.0, 0.0,
    ]);
    // Left and right hemispheric factors
    let w_hemi = 0.75 * atten;
    factors.push([w_hemi, w_hemi, w_hemi, w_hemi, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]);
    factors.push([0.0, 0.0, 0.0, 0.0, w_hemi, w_hemi, w_hemi, w_hemi, 0.0, 0.0]);
    // Local cortical spatial factors
    let w_loc = 0.55 * atten;
    factors.push([w_loc, w_loc, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]);
    factors.push([0.0, 0.0, w_loc, w_loc, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]);
    factors.push([0.0, 0.0, 0.0, 0.0, w_loc, w_loc, 0.0, 0.0, 0.0, 0.0]);
    factors.push([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, w_loc, w_loc, 0.0, 0.0]);
    // Persistent weak sensory-environment coupling
    factors.push([0.24, 0.0, 0.0, 0.0, 0.24, 0.0, 0.0, 0.0, 0.70, 0.70]);

    let mut raw = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        raw[i][i] = 0.35; // independent intrinsic variance
    }
    for f in factors.iter() {
        for i in 0..n {
            for j in 0..n {
                raw[i][j] += f[i] * f[j];
            }
        }
    }
    // Normalize to exact unit-variance correlation matrix (preserving strict SPD)
    let mut corr = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for j in 0..n {
            corr[i][j] = raw[i][j] / (raw[i][i] * raw[j][j]).sqrt();
        }
    }
    corr
}

/// Realistic 16-channel cortical macro-network SPD covariance matrix for propofol anesthesia.
fn build_anesthesia_cov_16(alpha: f64) -> Vec<Vec<f64>> {
    let n = 16_usize;
    let atten = 1.0 - alpha;
    let mut raw = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        raw[i][i] = 0.40;
    }
    // Global factor
    let w_g = 1.05 * atten;
    for i in 0..n {
        for j in 0..n {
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
    let mut corr = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for j in 0..n {
            corr[i][j] = raw[i][j] / (raw[i][i] * raw[j][j]).sqrt();
        }
    }
    corr
}

/// Exact 10-channel (4 Left + 4 Right + 2 Env) symmetric split-brain callosotomy covariance matrix
/// with strictly invariant hemisphere marginals Sigma_L = Sigma_R across all r_cc.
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
    Ok(EegCovInput {
        label,
        channels,
        covariance,
        hemisphere_left,
        hemisphere_right,
    })
}

fn analyze_external_eeg_cov(input: &EegCovInput) -> Result<String, String> {
    let n = input.covariance.len();
    let log_det = cholesky_log_det(&input.covariance)?;
    let (min_cmi, max_cmi) = min_triple_ssa_cmi(&input.covariance)?;
    let all_idx: Vec<usize> = (0..n).collect();
    let (b_int_whole, cuts_checked) = if n <= 16 {
        exact_b_int(&input.covariance, &all_idx)?
    } else {
        // For N > 16, evaluate all singleton cuts plus hemisphere cut if provided
        let mut min_mi = f64::INFINITY;
        let mut count = 0_usize;
        for i in 0..n {
            let rest: Vec<usize> = (0..n).filter(|&j| j != i).collect();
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
    let (auto_count, laminar_overlaps) = if n <= 12 {
        exact_laminar_audit(&input.covariance)?
    } else {
        (0, 0)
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
    let petz_lb = (-max_cmi / 2.0).exp();
    Ok(format!(
        "{{\n  \"label\": \"{}\",\n  \"channels\": {},\n  \"channel_names\": [{}],\n  \"log_det_cov\": {:.12},\n  \"min_ssa_cmi_nats\": {:.12e},\n  \"max_ssa_cmi_nats\": {:.12},\n  \"petz_fidelity_lower_bound\": {:.12},\n  \"b_int_whole_nats\": {:.12},\n  \"bipartitions_evaluated\": {},\n  \"interhemispheric_mi_nats\": {:.12},\n  \"autonomous_family_count\": {},\n  \"laminar_overlaps\": {}\n}}\n",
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
        cuts_checked,
        hemi_mi,
        auto_count,
        laminar_overlaps,
    ))
}

struct AnesthesiaStageRow {
    stage: &'static str,
    alpha: f64,
    min_ssa_cmi: f64,
    max_ssa_cmi: f64,
    b_int_whole: f64,
    e_ext_whole: f64,
    margin_whole: f64,
    graded_unity_whole: f64,
    autonomous_count: usize,
    laminar_overlaps: usize,
    petz_lb: f64,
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
    markov_partial_corr: f64,
    markov_cmi: f64,
    markov_schur_res: f64,
    markov_petz_lb: f64,
    non_markov_partial_corr: f64,
    non_markov_cmi: f64,
    non_markov_schur_res: f64,
    non_markov_petz_lb: f64,
    anesthesia_8ch: Vec<AnesthesiaStageRow>,
    anesthesia_16ch_cuts: usize,
    anesthesia_16ch_awake_b_int: f64,
    anesthesia_16ch_awake_u: f64,
    anesthesia_16ch_deep_b_int: f64,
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
}

fn run_part3() -> Result<Part3Result, String> {
    // 3A: Exact 3-channel Markov vs non-Markov Hadamard-Fischer SSA & Petz witness
    let (a, b, c, x, y) = (1.5_f64, 2.0_f64, 1.8_f64, 0.9_f64, 0.8_f64);
    let z_markov = (x * y) / b; // b z - x y = 0 exactly
    let cov_markov = vec![
        vec![a, x, z_markov],
        vec![x, b, y],
        vec![z_markov, y, c],
    ];
    let det_m = a * b * c + 2.0 * x * y * z_markov - a * y * y - b * z_markov * z_markov - c * x * x;
    let markov_partial_corr = b * z_markov - x * y;
    let markov_schur_res = ((a * b - x * x) * (b * c - y * y) - b * det_m - markov_partial_corr.powi(2)).abs();
    let markov_cmi = gaussian_cmi_nats(&cov_markov, &[0], &[2], &[1])?;
    let markov_petz_lb = (-markov_cmi.max(0.0) / 2.0).exp();

    let z_non = z_markov + 0.45;
    let cov_non = vec![
        vec![a, x, z_non],
        vec![x, b, y],
        vec![z_non, y, c],
    ];
    let det_n = a * b * c + 2.0 * x * y * z_non - a * y * y - b * z_non * z_non - c * x * x;
    let non_markov_partial_corr = b * z_non - x * y;
    let non_markov_schur_res = ((a * b - x * x) * (b * c - y * y) - b * det_n - non_markov_partial_corr.powi(2)).abs();
    let non_markov_cmi = gaussian_cmi_nats(&cov_non, &[0], &[2], &[1])?;
    let non_markov_petz_lb = (-non_markov_cmi / 2.0).exp();

    // 3B: 8-channel cortical + 2-channel env propofol anesthesia ladder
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
        let (min_cmi, max_cmi) = min_triple_ssa_cmi(&cov)?;
        let (b_int, _) = exact_b_int(&cov, &cortex8)?;
        let e_ext = gaussian_mi_nats(&cov, &cortex8, &env2)?;
        let margin = b_int - e_ext;
        let u = graded_unity(margin, cap_anesth);
        let (auto_cnt, overlaps) = exact_laminar_audit(&cov)?;
        let petz_lb = (-max_cmi / 2.0).exp();
        anesthesia_8ch.push(AnesthesiaStageRow {
            stage,
            alpha,
            min_ssa_cmi: min_cmi,
            max_ssa_cmi: max_cmi,
            b_int_whole: b_int,
            e_ext_whole: e_ext,
            margin_whole: margin,
            graded_unity_whole: u,
            autonomous_count: auto_cnt,
            laminar_overlaps: overlaps,
            petz_lb,
        });
    }

    // 3C: 16-channel exhaustive bipartition (32,767 cuts) propofol check
    let idx16: Vec<usize> = (0..16).collect();
    let cov16_awake = build_anesthesia_cov_16(0.0);
    let cov16_deep = build_anesthesia_cov_16(0.95);
    let (b16_awake, cuts16) = exact_b_int(&cov16_awake, &idx16)?;
    let (b16_deep, _) = exact_b_int(&cov16_deep, &idx16)?;
    let (min_cmi16_awake, _) = min_triple_ssa_cmi(&cov16_awake)?;
    let (min_cmi16_deep, _) = min_triple_ssa_cmi(&cov16_deep)?;
    let env_floor_16 = 0.05;
    let u16_awake = graded_unity(b16_awake - env_floor_16, b16_awake);
    let u16_deep = graded_unity(b16_deep - env_floor_16, b16_awake);

    // 3D: 8-channel cortical + 2-channel env split-brain corpus callosotomy sweep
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

    // 3F: In-memory round-trip verification of the --eeg-cov JSON parser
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
    let parser_roundtrip_ok =
        analyzed.contains("\"label\": \"self-test-4ch\"") && analyzed.contains("\"laminar_overlaps\": 0");

    Ok(Part3Result {
        markov_partial_corr,
        markov_cmi,
        markov_schur_res,
        markov_petz_lb,
        non_markov_partial_corr,
        non_markov_cmi,
        non_markov_schur_res,
        non_markov_petz_lb,
        anesthesia_8ch,
        anesthesia_16ch_cuts: cuts16,
        anesthesia_16ch_awake_b_int: b16_awake,
        anesthesia_16ch_awake_u: u16_awake,
        anesthesia_16ch_deep_b_int: b16_deep,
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

fn format_full_json(mode: &str, p1: &Part1Result, p2: &Part2Result, p3: &Part3Result) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str("  \"engine\": \"relativistic-dirac-qec-rust\",\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str("  \"deterministic\": true,\n");

    // Part 1
    s.push_str("  \"part1_palindromic_d4_dirac\": {\n");
    s.push_str("    \"d4_positive_root_count\": 12,\n");
    s.push_str(&format!(
        "    \"clifford_anticommutator_max_err\": {:.6e},\n",
        p1.clifford_max_err
    ));
    s.push_str(&format!(
        "    \"unitary_max_err_50_dirs\": {:.6e},\n",
        p1.unitary_max_err
    ));
    s.push_str(&format!("    \"directions_tested\": {},\n", p1.directions_tested));
    s.push_str(&format!("    \"q_small\": {:.6e},\n", p1.q_small));
    s.push_str(&format!("    \"q_probe\": {:.6},\n", p1.q_probe));
    s.push_str(&format!("    \"d4_speed_c_min\": {:.12},\n", p1.d4_speed_c_min));
    s.push_str(&format!("    \"d4_speed_c_max\": {:.12},\n", p1.d4_speed_c_max));
    s.push_str(&format!("    \"d4_group_velocity_min\": {:.12},\n", p1.d4_vg_min));
    s.push_str(&format!("    \"d4_group_velocity_max\": {:.12},\n", p1.d4_vg_max));
    s.push_str(&format!(
        "    \"d4_max_pt_asymmetry_k_cp\": {:.6e},\n",
        p1.d4_max_pt_asym
    ));
    s.push_str(&format!("    \"d4_o4_coeff_min\": {:.15},\n", p1.d4_o4_coeff_min));
    s.push_str(&format!("    \"d4_o4_coeff_max\": {:.15},\n", p1.d4_o4_coeff_max));
    s.push_str(&format!(
        "    \"d4_o4_rotational_anisotropy\": {:.6e},\n",
        p1.d4_o4_anisotropy
    ));
    s.push_str(&format!("    \"z4_speed_c_min\": {:.12},\n", p1.z4_speed_c_min));
    s.push_str(&format!("    \"z4_speed_c_max\": {:.12},\n", p1.z4_speed_c_max));
    s.push_str(&format!("    \"z4_o4_coeff_axis\": {:.15},\n", p1.z4_o4_axis));
    s.push_str(&format!("    \"z4_o4_coeff_face_diag\": {:.15},\n", p1.z4_o4_face));
    s.push_str(&format!("    \"z4_o4_coeff_body_diag\": {:.15},\n", p1.z4_o4_body));
    s.push_str(&format!(
        "    \"z4_o4_rotational_anisotropy\": {:.15},\n",
        p1.z4_o4_anisotropy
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
        "      \"speed_gap_vs_c_dirac\": {:.6},\n",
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
    s.push_str(&format!("      \"planck_energy_gev\": {:.6e},\n", PLANCK_ENERGY_GEV));
    s.push_str("      \"fermi_lat_grb_090510\": {\n");
    s.push_str("        \"energy_gev\": 31.0,\n");
    s.push_str("        \"redshift\": 0.903,\n");
    s.push_str("        \"distance_mpc\": 5840.0,\n");
    s.push_str(&format!("        \"light_travel_s\": {:.6e},\n", p1.fermi_t_light));
    s.push_str("        \"observed_bound_s\": 0.859,\n");
    s.push_str("        \"d4_linear_delay_s\": 0.0,\n");
    s.push_str(&format!("        \"d4_quadratic_iso_delay_s\": {:.6e},\n", p1.fermi_d4_dt2));
    s.push_str(&format!("        \"d4_quartic_aniso_delay_s\": {:.6e},\n", p1.fermi_d4_dt4));
    s.push_str(&format!(
        "        \"d4_clears_bound\": {},\n",
        p1.fermi_d4_dt2 < 0.859
    ));
    s.push_str(&format!("        \"bare_nonpalindromic_delay_s\": {:.6},\n", p1.fermi_bare_dt1));
    s.push_str(&format!(
        "        \"bare_nonpalindromic_violates\": {}\n",
        p1.fermi_bare_dt1 > 0.859
    ));
    s.push_str("      },\n");
    s.push_str("      \"lhaaso_grb_221009a\": {\n");
    s.push_str("        \"energy_gev\": 18000.0,\n");
    s.push_str("        \"redshift\": 0.151,\n");
    s.push_str("        \"distance_mpc\": 740.0,\n");
    s.push_str(&format!("        \"light_travel_s\": {:.6e},\n", p1.lhaaso_t_light));
    s.push_str("        \"observed_bound_s\": 1.0,\n");
    s.push_str("        \"d4_linear_delay_s\": 0.0,\n");
    s.push_str(&format!("        \"d4_quadratic_iso_delay_s\": {:.6e},\n", p1.lhaaso_d4_dt2));
    s.push_str(&format!("        \"d4_quartic_aniso_delay_s\": {:.6e},\n", p1.lhaaso_d4_dt4));
    s.push_str(&format!(
        "        \"d4_clears_bound\": {},\n",
        p1.lhaaso_d4_dt2 < 1.0
    ));
    s.push_str(&format!("        \"bare_nonpalindromic_delay_s\": {:.6},\n", p1.lhaaso_bare_dt1));
    s.push_str(&format!(
        "        \"bare_nonpalindromic_violates\": {}\n",
        p1.lhaaso_bare_dt1 > 1.0
    ));
    s.push_str("      }\n");
    s.push_str("    },\n");
    s.push_str("    \"canonical_directions\": [\n");
    for (idx, (lbl, c_sm, vg_sm, c_pr_d4, c_pr_z4, a4)) in p1.canonical_rows.iter().enumerate() {
        let comma = if idx + 1 < p1.canonical_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"direction\": \"{lbl}\", \"c_small\": {:.12}, \"vg_small\": {:.12}, \"c_probe_d4\": {:.12}, \"c_probe_z4\": {:.12}, \"d4_o4_coeff\": {:.15} }}{comma}\n",
            c_sm, vg_sm, c_pr_d4, c_pr_z4, a4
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
    s.push_str("    \"peierls_code_lifetime_scaling\": {\n");
    s.push_str(&format!("      \"p\": {:.4},\n", p2.scaling_p));
    s.push_str(&format!("      \"gamma\": {:.4},\n", p2.scaling_gamma));
    s.push_str(&format!("      \"beta\": {:.4},\n", p2.scaling_beta));
    s.push_str(&format!("      \"coupling_j\": {:.4},\n", p2.scaling_j));
    s.push_str("      \"code_label\": \"[[24,1,8]]_3\",\n");
    s.push_str(&format!("      \"e_star\": {:.12},\n", p2.scaling_e_star));
    s.push_str(&format!(
        "      \"code_block_logical_err_rate\": {:.6e},\n",
        p2.scaling_code_block_rate
    ));
    s.push_str("      \"sizes\": [\n");
    for (idx, r) in p2.size_rows.iter().enumerate() {
        let comma = if idx + 1 < p2.size_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"l\": {}, \"peierls_barrier\": {:.6}, \"effective_logical_rate\": {:.6e}, \"lifetime_tau\": {:.6e}, \"log_tau\": {:.12} }}{comma}\n",
            r.l, r.peierls_barrier, r.effective_logical_rate, r.lifetime_tau, r.log_tau
        ));
    }
    s.push_str("      ],\n");
    s.push_str(&format!("      \"log_tau_slope_per_l\": {:.12},\n", p2.log_tau_slope));
    s.push_str(&format!("      \"log_tau_linear_r2\": {:.15}\n", p2.log_tau_r2));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_gaussian_ssa_eeg_estimator\": {\n");
    s.push_str("    \"markov_blanket_3ch_audit\": {\n");
    s.push_str(&format!("      \"markov_partial_corr\": {:.6e},\n", p3.markov_partial_corr));
    s.push_str(&format!("      \"markov_cmi_nats\": {:.6e},\n", p3.markov_cmi));
    s.push_str(&format!("      \"markov_schur_residual\": {:.6e},\n", p3.markov_schur_res));
    s.push_str(&format!("      \"markov_petz_fidelity_lb\": {:.12},\n", p3.markov_petz_lb));
    s.push_str(&format!(
        "      \"non_markov_partial_corr\": {:.12},\n",
        p3.non_markov_partial_corr
    ));
    s.push_str(&format!("      \"non_markov_cmi_nats\": {:.12},\n", p3.non_markov_cmi));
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
            "      {{ \"stage\": \"{}\", \"alpha\": {:.4}, \"channels\": 8, \"min_ssa_cmi_nats\": {:.6e}, \"max_ssa_cmi_nats\": {:.12}, \"b_int_whole\": {:.12}, \"e_ext_whole\": {:.12}, \"margin_whole\": {:.12}, \"graded_unity_whole\": {:.12}, \"autonomous_count\": {}, \"laminar_overlaps\": {}, \"petz_fidelity_lb_max_cmi\": {:.12} }}{comma}\n",
            r.stage, r.alpha, r.min_ssa_cmi, r.max_ssa_cmi, r.b_int_whole, r.e_ext_whole, r.margin_whole, r.graded_unity_whole, r.autonomous_count, r.laminar_overlaps, r.petz_lb
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"propofol_anesthesia_16ch\": {\n");
    s.push_str("      \"channels\": 16,\n");
    s.push_str(&format!(
        "      \"bipartitions_evaluated\": {},\n",
        p3.anesthesia_16ch_cuts
    ));
    s.push_str(&format!(
        "      \"awake_b_int\": {:.12},\n",
        p3.anesthesia_16ch_awake_b_int
    ));
    s.push_str(&format!("      \"awake_unity\": {:.12},\n", p3.anesthesia_16ch_awake_u));
    s.push_str(&format!(
        "      \"deep_b_int\": {:.12},\n",
        p3.anesthesia_16ch_deep_b_int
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
        "relativistic-dirac-qec-rust ({mode}): c_Dirac=[{:.6}, {:.6}] |k_CP|={:.2e} D4_O4_aniso={:.2e} Z4_O4_aniso={:.6} QEC_sweeps={}/{} Peierls_R2={:.6} EEG_16ch_cuts={} wrote {}",
        p1.d4_speed_c_min,
        p1.d4_speed_c_max,
        p1.d4_max_pt_asym,
        p1.d4_o4_anisotropy,
        p1.z4_o4_anisotropy,
        p2.sweeps.iter().filter(|r| r.survives_all).count(),
        p2.sweeps.len(),
        p2.log_tau_r2,
        p3.anesthesia_16ch_cuts,
        target.display()
    );
}
