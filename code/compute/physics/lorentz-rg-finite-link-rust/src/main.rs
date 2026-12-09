#![forbid(unsafe_code)]

use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// TASK 12: COUPLED 4D D4 GAUGE-YUKAWA LORENTZ RG, SELF-SYNCHRONIZING A4 CLOCKS & MOVING BOUND
// STATES, AND FINITE-J PETER-WEYL QUANTUM-LINK SCALING + LIVE 3+1D TRANSVERSE SPIN-1 PHOTONS
// =================================================================================================
// Strictly deterministic (zero PRNG), zero external dependencies, #![forbid(unsafe_code)].

const M_PL_GEV: f64 = 1.220890e19;
const M_Z_GEV: f64 = 91.1876;
const ALPHA_S_MZ: f64 = 0.1179;
const ALPHA_EM_MZ: f64 = 1.0 / 127.951;
const SIN2_TW_MZ: f64 = 0.23121;
const YT_MZ: f64 = 0.995;
const CRAB_NEBULA_BOUND: f64 = 1.0e-15;

// =================================================================================================
// PART 1: COUPLED 4D D4 GAUGE-YUKAWA LORENTZ RG FIXED-POINT FLOW
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct SmCouplings {
    g1: f64, // GUT-normalized U(1)_Y: g1^2 = (5/3) g_Y^2
    g2: f64, // SU(2)_L
    g3: f64, // SU(3)_c
    yt: f64, // top Yukawa
}

impl SmCouplings {
    fn at_mz() -> Self {
        let g3 = (4.0 * PI * ALPHA_S_MZ).sqrt();
        let g2 = (4.0 * PI * ALPHA_EM_MZ / SIN2_TW_MZ).sqrt();
        let gy = (4.0 * PI * ALPHA_EM_MZ / (1.0 - SIN2_TW_MZ)).sqrt();
        let g1 = (5.0 / 3.0_f64).sqrt() * gy;
        Self {
            g1,
            g2,
            g3,
            yt: YT_MZ,
        }
    }

    fn e_sq(&self) -> f64 {
        let gy2 = 0.6 * self.g1 * self.g1;
        let g22 = self.g2 * self.g2;
        (g22 * gy2) / (g22 + gy2)
    }

    fn sin2_tw(&self) -> f64 {
        let gy2 = 0.6 * self.g1 * self.g1;
        let g22 = self.g2 * self.g2;
        gy2 / (g22 + gy2)
    }

    fn add_scaled(&self, k: Self, h: f64) -> Self {
        Self {
            g1: self.g1 + h * k.g1,
            g2: self.g2 + h * k.g2,
            g3: self.g3 + h * k.g3,
            yt: self.yt + h * k.yt,
        }
    }
}

fn sm_beta(c: SmCouplings) -> SmCouplings {
    let inv16 = 1.0 / (16.0 * PI * PI);
    let inv16_2 = inv16 * inv16;
    let g1_2 = c.g1 * c.g1;
    let g2_2 = c.g2 * c.g2;
    let g3_2 = c.g3 * c.g3;
    let yt_2 = c.yt * c.yt;

    // 1-loop SM gauge coefficients b = (41/10, -19/6, -7)
    let b1 = 41.0 / 10.0;
    let b2 = -19.0 / 6.0;
    let b3 = -7.0;

    // 2-loop SM gauge matrix B_{ij} and top-Yukawa coefficients c_i^u
    let dg1 = inv16 * b1 * c.g1 * g1_2
        + inv16_2
            * c.g1
            * g1_2
            * ((199.0 / 50.0) * g1_2 + (27.0 / 10.0) * g2_2 + (44.0 / 5.0) * g3_2
                - (17.0 / 10.0) * yt_2);
    let dg2 = inv16 * b2 * c.g2 * g2_2
        + inv16_2
            * c.g2
            * g2_2
            * ((9.0 / 10.0) * g1_2 + (35.0 / 6.0) * g2_2 + 12.0 * g3_2 - 1.5 * yt_2);
    let dg3 = inv16 * b3 * c.g3 * g3_2
        + inv16_2
            * c.g3
            * g3_2
            * ((11.0 / 10.0) * g1_2 + 4.5 * g2_2 - 26.0 * g3_2 - 2.0 * yt_2);

    // 1-loop top Yukawa beta function
    let dyt = inv16 * c.yt * (4.5 * yt_2 - 8.0 * g3_2 - 2.25 * g2_2 - (17.0 / 20.0) * g1_2);

    SmCouplings {
        g1: dg1,
        g2: dg2,
        g3: dg3,
        yt: dyt,
    }
}

fn rk4_step_couplings(c: SmCouplings, h: f64) -> SmCouplings {
    let k1 = sm_beta(c);
    let k2 = sm_beta(c.add_scaled(k1, 0.5 * h));
    let k3 = sm_beta(c.add_scaled(k2, 0.5 * h));
    let k4 = sm_beta(c.add_scaled(k3, h));
    SmCouplings {
        g1: c.g1 + (h / 6.0) * (k1.g1 + 2.0 * k2.g1 + 2.0 * k3.g1 + k4.g1),
        g2: c.g2 + (h / 6.0) * (k1.g2 + 2.0 * k2.g2 + 2.0 * k3.g2 + k4.g2),
        g3: c.g3 + (h / 6.0) * (k1.g3 + 2.0 * k2.g3 + 2.0 * k3.g3 + k4.g3),
        yt: c.yt + (h / 6.0) * (k1.yt + 2.0 * k2.yt + 2.0 * k3.yt + k4.yt),
    }
}

// Pure QED speed-difference anomalous dimension: d(c_f - c_gamma)/dt = +(e^2 / (3 pi^2)) (c_f - c_gamma)
fn gamma_qed(c: SmCouplings) -> f64 {
    c.e_sq() / (3.0 * PI * PI)
}

// Pure QCD speed-difference anomalous dimension (C_F = 4/3, T_F = 1/2, N_f = 6):
// d(c_q - c_g)/dt = +(g_3^2 / (3 pi^2)) * ((2/3) C_F + (1/3) T_F N_f) (c_q - c_g)
//                 = +(17/9) * (g_3^2 / (3 pi^2)) (c_q - c_g)
fn gamma_qcd(c: SmCouplings) -> f64 {
    let cf = 4.0 / 3.0;
    let tf_nf = 0.5 * 6.0;
    let coeff = (2.0 / 3.0) * cf + (1.0 / 3.0) * tf_nf;
    coeff * (c.g3 * c.g3) / (3.0 * PI * PI)
}

// Coupled 4-species SM anomalous-dimension matrix gamma_LV acting on (c_q, c_l, c_g, c_gamma):
// Directed weighted Laplacian: (gamma_LV * c)_i = sum_{j != i} w_{i->j} (c_i - c_j)
// Guarantees exact Ward coordinate-rescaling zero mode gamma_LV * (1, 1, 1, 1)^T = 0
// and strictly positive real parts for all 3 physical difference eigenmodes (IR-attractive).
fn gamma_lv_matrix(c: SmCouplings) -> [[f64; 4]; 4] {
    let inv_3pi2 = 1.0 / (3.0 * PI * PI);
    let e2 = c.e_sq();
    let g2_2 = c.g2 * c.g2;
    let g3_2 = c.g3 * c.g3;
    let yt_2 = c.yt * c.yt;
    let s2w = c.sin2_tw();

    let cf = 4.0 / 3.0;
    let tf_nf = 3.0; // T_F * N_f = (1/2) * 6
    let qq_avg_sq = 5.0 / 18.0; // ((2/3)^2 + (-1/3)^2) / 2
    let nc_ngen_qsum = 5.0; // N_c * N_gen * (Q_u^2 + Q_d^2) = 3 * 3 * (5/9)
    let ngen_ql = 3.0; // 3 charged leptons

    // Off-diagonal relaxation rates w[i][j] (pulling species i toward species j)
    let mut w = [[0.0_f64; 4]; 4];
    // 0 = q, 1 = l, 2 = g, 3 = gamma
    w[0][2] = (2.0 / 3.0) * cf * g3_2 * inv_3pi2;
    w[2][0] = (1.0 / 3.0) * tf_nf * g3_2 * inv_3pi2;
    w[0][3] = ((2.0 / 3.0) * qq_avg_sq * e2 + 0.25 * yt_2 * s2w) * inv_3pi2;
    w[3][0] = (1.0 / 3.0) * nc_ngen_qsum * e2 * inv_3pi2;
    w[1][3] = (2.0 / 3.0) * e2 * inv_3pi2;
    w[3][1] = (1.0 / 3.0) * ngen_ql * e2 * inv_3pi2;
    w[0][1] = (1.0 / 6.0) * 0.75 * g2_2 * inv_3pi2;
    w[1][0] = (1.0 / 6.0) * 3.0 * 0.75 * g2_2 * inv_3pi2;

    let mut m = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        let mut diag = 0.0;
        for j in 0..4 {
            if i != j {
                m[i][j] = -w[i][j];
                diag += w[i][j];
            }
        }
        m[i][i] = diag;
    }
    m
}

fn mat4_vec(m: &[[f64; 4]; 4], v: [f64; 4]) -> [f64; 4] {
    let mut out = [0.0_f64; 4];
    for i in 0..4 {
        out[i] = m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2] + m[i][3] * v[3];
    }
    out
}

// Compute exact eigenvalues of 4x4 row-sum-zero matrix gamma_LV by reducing to 3x3
// difference coordinates u_a = c_a - c_3 (a = 0,1,2) and solving the exact real cubic.
fn gamma_lv_eigenvalues(m: &[[f64; 4]; 4]) -> [f64; 4] {
    let mut a = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            a[i][j] = m[i][j] - m[3][j];
        }
    }
    // Characteristic polynomial: lam^3 - c2 lam^2 + c1 lam - c0 = 0
    let c2 = a[0][0] + a[1][1] + a[2][2];
    let c1 = (a[0][0] * a[1][1] - a[0][1] * a[1][0])
        + (a[0][0] * a[2][2] - a[0][2] * a[2][0])
        + (a[1][1] * a[2][2] - a[1][2] * a[2][1]);
    let c0 = a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1])
        - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0])
        + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);

    let p = c1 - (c2 * c2) / 3.0;
    let q = -(2.0 * c2 * c2 * c2) / 27.0 + (c2 * c1) / 3.0 - c0;
    let r = (-p / 3.0).max(0.0).sqrt();
    let cos_arg = if r > 0.0 {
        ((-q / (2.0 * r * r * r)).clamp(-1.0, 1.0)).acos()
    } else {
        0.0
    };
    let mut eigs = [
        0.0,
        c2 / 3.0 + 2.0 * r * (cos_arg / 3.0).cos(),
        c2 / 3.0 + 2.0 * r * ((cos_arg + 2.0 * PI) / 3.0).cos(),
        c2 / 3.0 + 2.0 * r * ((cos_arg + 4.0 * PI) / 3.0).cos(),
    ];
    eigs.sort_by(|x, y| x.partial_cmp(y).unwrap());
    eigs
}

#[derive(Clone, Copy, Debug)]
struct RgState {
    c: SmCouplings,
    dc_qed: f64,
    dc_qed_rep: f64,
    dc_qcd: f64,
    dc_qcd_rep: f64,
    sm_c: [f64; 4],
    sm_c_rep: [f64; 4],
}

fn rg_rhs(s: RgState) -> RgState {
    let dc = sm_beta(s.c);
    let gq = gamma_qed(s.c);
    let gc = gamma_qcd(s.c);
    let m = gamma_lv_matrix(s.c);
    let dsm = mat4_vec(&m, s.sm_c);
    let dsm_r = mat4_vec(&m, s.sm_c_rep);
    RgState {
        c: dc,
        dc_qed: gq * s.dc_qed,
        dc_qed_rep: -gq * s.dc_qed_rep,
        dc_qcd: gc * s.dc_qcd,
        dc_qcd_rep: -gc * s.dc_qcd_rep,
        sm_c: dsm,
        sm_c_rep: [-dsm_r[0], -dsm_r[1], -dsm_r[2], -dsm_r[3]],
    }
}

fn rg_add_scaled(a: RgState, b: RgState, h: f64) -> RgState {
    RgState {
        c: a.c.add_scaled(b.c, h),
        dc_qed: a.dc_qed + h * b.dc_qed,
        dc_qed_rep: a.dc_qed_rep + h * b.dc_qed_rep,
        dc_qcd: a.dc_qcd + h * b.dc_qcd,
        dc_qcd_rep: a.dc_qcd_rep + h * b.dc_qcd_rep,
        sm_c: [
            a.sm_c[0] + h * b.sm_c[0],
            a.sm_c[1] + h * b.sm_c[1],
            a.sm_c[2] + h * b.sm_c[2],
            a.sm_c[3] + h * b.sm_c[3],
        ],
        sm_c_rep: [
            a.sm_c_rep[0] + h * b.sm_c_rep[0],
            a.sm_c_rep[1] + h * b.sm_c_rep[1],
            a.sm_c_rep[2] + h * b.sm_c_rep[2],
            a.sm_c_rep[3] + h * b.sm_c_rep[3],
        ],
    }
}

fn integrate_rg_downward(c_pl: SmCouplings, t_ir: f64, steps: usize) -> RgState {
    let h = t_ir / (steps as f64); // negative step from t = 0 down to t_ir
    let mut s = RgState {
        c: c_pl,
        dc_qed: 1.0,
        dc_qed_rep: 1.0,
        dc_qcd: 1.0,
        dc_qcd_rep: 1.0,
        sm_c: [1.0, -0.5, 0.0, 0.25],
        sm_c_rep: [1.0, -0.5, 0.0, 0.25],
    };
    for _ in 0..steps {
        let k1 = rg_rhs(s);
        let k2 = rg_rhs(rg_add_scaled(s, k1, 0.5 * h));
        let k3 = rg_rhs(rg_add_scaled(s, k2, 0.5 * h));
        let k4 = rg_rhs(rg_add_scaled(s, k3, h));
        s = RgState {
            c: SmCouplings {
                g1: s.c.g1 + (h / 6.0) * (k1.c.g1 + 2.0 * k2.c.g1 + 2.0 * k3.c.g1 + k4.c.g1),
                g2: s.c.g2 + (h / 6.0) * (k1.c.g2 + 2.0 * k2.c.g2 + 2.0 * k3.c.g2 + k4.c.g2),
                g3: s.c.g3 + (h / 6.0) * (k1.c.g3 + 2.0 * k2.c.g3 + 2.0 * k3.c.g3 + k4.c.g3),
                yt: s.c.yt + (h / 6.0) * (k1.c.yt + 2.0 * k2.c.yt + 2.0 * k3.c.yt + k4.c.yt),
            },
            dc_qed: s.dc_qed
                + (h / 6.0) * (k1.dc_qed + 2.0 * k2.dc_qed + 2.0 * k3.dc_qed + k4.dc_qed),
            dc_qed_rep: s.dc_qed_rep
                + (h / 6.0)
                    * (k1.dc_qed_rep + 2.0 * k2.dc_qed_rep + 2.0 * k3.dc_qed_rep + k4.dc_qed_rep),
            dc_qcd: s.dc_qcd
                + (h / 6.0) * (k1.dc_qcd + 2.0 * k2.dc_qcd + 2.0 * k3.dc_qcd + k4.dc_qcd),
            dc_qcd_rep: s.dc_qcd_rep
                + (h / 6.0)
                    * (k1.dc_qcd_rep + 2.0 * k2.dc_qcd_rep + 2.0 * k3.dc_qcd_rep + k4.dc_qcd_rep),
            sm_c: [
                s.sm_c[0]
                    + (h / 6.0) * (k1.sm_c[0] + 2.0 * k2.sm_c[0] + 2.0 * k3.sm_c[0] + k4.sm_c[0]),
                s.sm_c[1]
                    + (h / 6.0) * (k1.sm_c[1] + 2.0 * k2.sm_c[1] + 2.0 * k3.sm_c[1] + k4.sm_c[1]),
                s.sm_c[2]
                    + (h / 6.0) * (k1.sm_c[2] + 2.0 * k2.sm_c[2] + 2.0 * k3.sm_c[2] + k4.sm_c[2]),
                s.sm_c[3]
                    + (h / 6.0) * (k1.sm_c[3] + 2.0 * k2.sm_c[3] + 2.0 * k3.sm_c[3] + k4.sm_c[3]),
            ],
            sm_c_rep: [
                s.sm_c_rep[0]
                    + (h / 6.0)
                        * (k1.sm_c_rep[0]
                            + 2.0 * k2.sm_c_rep[0]
                            + 2.0 * k3.sm_c_rep[0]
                            + k4.sm_c_rep[0]),
                s.sm_c_rep[1]
                    + (h / 6.0)
                        * (k1.sm_c_rep[1]
                            + 2.0 * k2.sm_c_rep[1]
                            + 2.0 * k3.sm_c_rep[1]
                            + k4.sm_c_rep[1]),
                s.sm_c_rep[2]
                    + (h / 6.0)
                        * (k1.sm_c_rep[2]
                            + 2.0 * k2.sm_c_rep[2]
                            + 2.0 * k3.sm_c_rep[2]
                            + k4.sm_c_rep[2]),
                s.sm_c_rep[3]
                    + (h / 6.0)
                        * (k1.sm_c_rep[3]
                            + 2.0 * k2.sm_c_rep[3]
                            + 2.0 * k3.sm_c_rep[3]
                            + k4.sm_c_rep[3]),
            ],
        };
    }
    s
}

fn diff_l2_norm(v: [f64; 4]) -> f64 {
    let mean = 0.25 * (v[0] + v[1] + v[2] + v[3]);
    ((v[0] - mean).powi(2)
        + (v[1] - mean).powi(2)
        + (v[2] - mean).powi(2)
        + (v[3] - mean).powi(2))
    .sqrt()
}

struct Part1Result {
    t_ir: f64,
    rk4_steps: usize,
    c_mz: SmCouplings,
    c_pl: SmCouplings,
    rk4_step_halving_max_err: f64,
    ward_shift_null_max_err: f64,
    qed_gamma_mz: f64,
    qed_gamma_mpl: f64,
    qed_ir_ratio: f64,
    qed_repulsive_ratio: f64,
    qcd_gamma_mz: f64,
    qcd_gamma_mpl: f64,
    qcd_ir_ratio: f64,
    qcd_repulsive_ratio: f64,
    sm_eigs_mz: [f64; 4],
    sm_eigs_mpl: [f64; 4],
    sm_ir_cq_cg: f64,
    sm_ir_cl_cgamma: f64,
    sm_ir_cg_cgamma: f64,
    sm_ir_l2_ratio: f64,
    sm_rep_cq_cg: f64,
    sm_rep_cl_cgamma: f64,
    sm_rep_cg_cgamma: f64,
    sm_rep_l2_ratio: f64,
    uv_residual_needed_for_crab: f64,
}

fn run_part_1() -> Part1Result {
    let t_ir = (M_Z_GEV / M_PL_GEV).ln();
    let rk4_steps = 2000usize;
    let c_mz = SmCouplings::at_mz();

    // Run SM couplings upward from M_Z to M_Pl
    let mut c_pl = c_mz;
    let h_up = (-t_ir) / (rk4_steps as f64);
    for _ in 0..rk4_steps {
        c_pl = rk4_step_couplings(c_pl, h_up);
    }

    // Integrate downward with N and 2N steps for RK4 step-halving verification
    let s1 = integrate_rg_downward(c_pl, t_ir, rk4_steps);
    let s2 = integrate_rg_downward(c_pl, t_ir, rk4_steps * 2);

    let mut step_err = (s1.dc_qed - s2.dc_qed).abs();
    step_err = step_err.max((s1.dc_qcd - s2.dc_qcd).abs());
    step_err = step_err.max((s1.dc_qed_rep - s2.dc_qed_rep).abs());
    step_err = step_err.max((s1.dc_qcd_rep - s2.dc_qcd_rep).abs());
    step_err = step_err.max((s1.c.g3 - c_mz.g3).abs());
    for i in 0..4 {
        step_err = step_err.max((s1.sm_c[i] - s2.sm_c[i]).abs());
    }

    let m_mz = gamma_lv_matrix(c_mz);
    let m_pl = gamma_lv_matrix(c_pl);
    let shift_mz = mat4_vec(&m_mz, [1.0, 1.0, 1.0, 1.0]);
    let shift_pl = mat4_vec(&m_pl, [1.0, 1.0, 1.0, 1.0]);
    let mut ward_err = 0.0_f64;
    for i in 0..4 {
        ward_err = ward_err.max(shift_mz[i].abs()).max(shift_pl[i].abs());
    }

    let c0 = [1.0, -0.5, 0.0, 0.25];
    let norm0 = diff_l2_norm(c0);

    let sm_ir_cq_cg = (s1.sm_c[0] - s1.sm_c[2]).abs() / (c0[0] - c0[2]).abs();
    let sm_ir_cl_cgamma = (s1.sm_c[1] - s1.sm_c[3]).abs() / (c0[1] - c0[3]).abs();
    let sm_ir_cg_cgamma = (s1.sm_c[2] - s1.sm_c[3]).abs() / (c0[2] - c0[3]).abs();
    let sm_ir_l2_ratio = diff_l2_norm(s1.sm_c) / norm0;

    let sm_rep_cq_cg = (s1.sm_c_rep[0] - s1.sm_c_rep[2]).abs() / (c0[0] - c0[2]).abs();
    let sm_rep_cl_cgamma = (s1.sm_c_rep[1] - s1.sm_c_rep[3]).abs() / (c0[1] - c0[3]).abs();
    let sm_rep_cg_cgamma = (s1.sm_c_rep[2] - s1.sm_c_rep[3]).abs() / (c0[2] - c0[3]).abs();
    let sm_rep_l2_ratio = diff_l2_norm(s1.sm_c_rep) / norm0;

    let slowest_ratio = s1.dc_qed.abs().max(sm_ir_cl_cgamma).max(sm_ir_cg_cgamma);
    let uv_residual_needed_for_crab = CRAB_NEBULA_BOUND / slowest_ratio;

    Part1Result {
        t_ir,
        rk4_steps,
        c_mz,
        c_pl,
        rk4_step_halving_max_err: step_err,
        ward_shift_null_max_err: ward_err,
        qed_gamma_mz: gamma_qed(c_mz),
        qed_gamma_mpl: gamma_qed(c_pl),
        qed_ir_ratio: s1.dc_qed.abs(),
        qed_repulsive_ratio: s1.dc_qed_rep.abs(),
        qcd_gamma_mz: gamma_qcd(c_mz),
        qcd_gamma_mpl: gamma_qcd(c_pl),
        qcd_ir_ratio: s1.dc_qcd.abs(),
        qcd_repulsive_ratio: s1.dc_qcd_rep.abs(),
        sm_eigs_mz: gamma_lv_eigenvalues(&m_mz),
        sm_eigs_mpl: gamma_lv_eigenvalues(&m_pl),
        sm_ir_cq_cg,
        sm_ir_cl_cgamma,
        sm_ir_cg_cgamma,
        sm_ir_l2_ratio,
        sm_rep_cq_cg,
        sm_rep_cl_cgamma,
        sm_rep_cg_cgamma,
        sm_rep_l2_ratio,
        uv_residual_needed_for_crab,
    }
}

// =================================================================================================
// PART 2A: SELF-SYNCHRONIZING LOCAL A4 FRAME CLOCKS ON D4 + TASK 2 H_ISO24 BALLISTIC EVALUATOR
// =================================================================================================

type Mat4I = [[i32; 4]; 4];

const FRAME_AXES_12_INT2: [[i32; 4]; 12] = [
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
    [1, 1, 1, 1],
    [1, -1, 1, -1],
    [1, 1, -1, -1],
    [1, -1, -1, 1],
    [1, 1, 1, -1],
    [1, -1, 1, 1],
    [1, 1, -1, 1],
    [1, -1, -1, -1],
];

fn build_d4_roots() -> Vec<[i32; 4]> {
    let mut roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1, 1] {
                for &sj in &[-1, 1] {
                    let mut v = [0; 4];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    roots
}

fn hurwitz_left_int2(u: [i32; 4]) -> Mat4I {
    let [a, b, c, d] = u;
    [
        [a, -b, -c, -d],
        [b, a, -d, c],
        [c, d, a, -b],
        [d, -c, b, a],
    ]
}

fn mat4i_neg(a: Mat4I) -> Mat4I {
    let mut out = [[0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = -a[i][j];
        }
    }
    out
}

fn mat4i_trans(a: Mat4I) -> Mat4I {
    let mut out = [[0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat4i_mul_half(a: Mat4I, b: Mat4I) -> Mat4I {
    let mut out = [[0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0;
            for k in 0..4 {
                s += a[i][k] * b[k][j];
            }
            out[i][j] = s / 2;
        }
    }
    out
}

fn build_iso24_step_perms(roots: &[[i32; 4]]) -> Vec<[usize; 24]> {
    let mut iso24 = Vec::with_capacity(24);
    for f in 0..12 {
        iso24.push(hurwitz_left_int2(FRAME_AXES_12_INT2[f]));
    }
    for f in 0..12 {
        let m = hurwitz_left_int2(FRAME_AXES_12_INT2[f]);
        iso24.push(if (1..=3).contains(&f) {
            mat4i_neg(m)
        } else {
            m
        });
    }
    let mut perms = Vec::with_capacity(24);
    for t in 0..24 {
        let twist = mat4i_mul_half(iso24[(t + 1) % 24], mat4i_trans(iso24[t]));
        let mut p = [0usize; 24];
        for (idx, r) in roots.iter().enumerate() {
            let w = [
                (twist[0][0] * r[0] + twist[0][1] * r[1] + twist[0][2] * r[2] + twist[0][3] * r[3])
                    / 2,
                (twist[1][0] * r[0] + twist[1][1] * r[1] + twist[1][2] * r[2] + twist[1][3] * r[3])
                    / 2,
                (twist[2][0] * r[0] + twist[2][1] * r[1] + twist[2][2] * r[2] + twist[2][3] * r[3])
                    / 2,
                (twist[3][0] * r[0] + twist[3][1] * r[1] + twist[3][2] * r[2] + twist[3][3] * r[3])
                    / 2,
            ];
            p[idx] = roots.iter().position(|o| *o == w).unwrap();
        }
        perms.push(p);
    }
    perms
}

// Evaluate Task 2's H_iso24 96-beat ballistic drift given a dock phase lookup phi(x0, x1) in 0..24
fn eval_h_iso24_drift<F: Fn(i32, i32) -> usize>(
    roots: &[[i32; 4]],
    step_perms: &[[usize; 24]],
    phi_at: F,
) -> (f64, f64) {
    let sync_disp = 40.0 * SQRT_2;
    let mut sum_ratio = 0.0;
    let mut max_deflect_deg = 0.0_f64;

    // Reference synchronized direction for each initial slot s0 when all docks have constant phase 0
    for s0 in 0..24 {
        let mut sx = [0i32; 4];
        let mut sslot = s0;
        for beat in 0..96 {
            let r = roots[sslot];
            for d in 0..4 {
                sx[d] += r[d];
            }
            sslot = step_perms[beat % 24][sslot];
        }
        let s_norm = ((sx[0] * sx[0] + sx[1] * sx[1] + sx[2] * sx[2] + sx[3] * sx[3]) as f64).sqrt();

        let mut x = [0i32; 4];
        let mut slot = s0;
        for beat in 0..96 {
            let r = roots[slot];
            for d in 0..4 {
                x[d] += r[d];
            }
            let phi = phi_at(x[0], x[1]) % 24;
            slot = step_perms[(beat + phi) % 24][slot];
        }
        let norm = ((x[0] * x[0] + x[1] * x[1] + x[2] * x[2] + x[3] * x[3]) as f64).sqrt();
        sum_ratio += norm / sync_disp;

        if norm > 1e-12 && s_norm > 1e-12 {
            // Note: uniform global phase shift phi_const rotates the reference start frame by H_{phi_const},
            // so compare against the initial dock's own constant-phase synchronized trajectory!
            let phi0 = phi_at(0, 0) % 24;
            let mut rx = [0i32; 4];
            let mut rslot = s0;
            for beat in 0..96 {
                let r = roots[rslot];
                for d in 0..4 {
                    rx[d] += r[d];
                }
                rslot = step_perms[(beat + phi0) % 24][rslot];
            }
            let r_norm =
                ((rx[0] * rx[0] + rx[1] * rx[1] + rx[2] * rx[2] + rx[3] * rx[3]) as f64).sqrt();
            let dot = (x[0] * rx[0] + x[1] * rx[1] + x[2] * rx[2] + x[3] * rx[3]) as f64;
            let cos_ang = (dot / (norm * r_norm)).clamp(-1.0, 1.0);
            let deg = cos_ang.acos() * (180.0 / PI);
            if deg > max_deflect_deg {
                max_deflect_deg = deg;
            }
        }
    }
    (sum_ratio / 24.0, max_deflect_deg)
}

fn kuramoto_order_param(theta: &[f64]) -> f64 {
    let n = theta.len() as f64;
    let mut cx = 0.0;
    let mut sy = 0.0;
    for &th in theta {
        cx += th.cos();
        sy += th.sin();
    }
    (cx * cx + sy * sy).sqrt() / n
}

fn build_d4_open_patch_edges(lx: usize, ly: usize) -> Vec<Vec<usize>> {
    let n = lx * ly;
    let mut adj = vec![Vec::new(); n];
    // 2D triangular D4-projected open patch: (±1, 0), (0, ±1), (+1, -1), (-1, +1)
    let dirs: [(isize, isize); 6] = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, -1), (-1, 1)];
    for j in 0..ly {
        for i in 0..lx {
            let u = j * lx + i;
            for &(di, dj) in &dirs {
                let ni = (i as isize) + di;
                let nj = (j as isize) + dj;
                if ni >= 0 && ni < (lx as isize) && nj >= 0 && nj < (ly as isize) {
                    adj[u].push((nj as usize) * lx + (ni as usize));
                }
            }
        }
    }
    adj
}

fn kuramoto_potential(theta: &[f64], adj: &[Vec<usize>], k: f64) -> f64 {
    let mut sum = 0.0;
    for (u, nbrs) in adj.iter().enumerate() {
        for &v in nbrs {
            sum += 1.0 - (theta[u] - theta[v]).cos();
        }
    }
    0.5 * k * sum
}

fn kuramoto_rhs(theta: &[f64], omega: &[f64], adj: &[Vec<usize>], k: f64) -> Vec<f64> {
    let n = theta.len();
    let mut out = vec![0.0; n];
    for u in 0..n {
        let mut force = 0.0;
        for &v in &adj[u] {
            force += (theta[v] - theta[u]).sin();
        }
        out[u] = omega[u] + k * force;
    }
    out
}

fn quantize_z24(theta: &[f64]) -> Vec<usize> {
    let mut cx = 0.0;
    let mut sy = 0.0;
    for &th in theta {
        cx += th.cos();
        sy += th.sin();
    }
    let r = (cx * cx + sy * sy).sqrt() / (theta.len() as f64);
    if r > 0.1 {
        // Gauge-center quantization around the collective clock mean phase theta_bar so
        // synchronized ensembles never split across an artificial half-integer rounding cut.
        let mean_th = sy.atan2(cx);
        let ref_tick = (mean_th * 24.0 / (2.0 * PI)).round() as i64;
        theta
            .iter()
            .map(|&th| {
                let mut diff = (th - mean_th) % (2.0 * PI);
                if diff > PI {
                    diff -= 2.0 * PI;
                } else if diff < -PI {
                    diff += 2.0 * PI;
                }
                let rel_tick = (diff * 24.0 / (2.0 * PI)).round() as i64;
                (ref_tick + rel_tick).rem_euclid(24) as usize
            })
            .collect()
    } else {
        theta
            .iter()
            .map(|&th| {
                let scaled = (th * 24.0 / (2.0 * PI)).round() as i64;
                scaled.rem_euclid(24) as usize
            })
            .collect()
    }
}

struct SyncPatchRow {
    label: String,
    lx: usize,
    ly: usize,
    n_docks: usize,
    coupling_k: f64,
    steps: usize,
    dt: f64,
    r_sync_initial: f64,
    r_sync_uncoupled_final: f64,
    r_sync_coupled_final: f64,
    v_pot_initial: f64,
    v_pot_final: f64,
    energy_balance_max_err: f64,
    v_monotone_nonincreasing: bool,
    h_iso24_uncoupled_drift_ratio: f64,
    h_iso24_uncoupled_deflection_deg: f64,
    h_iso24_coupled_drift_ratio: f64,
    h_iso24_coupled_deflection_deg: f64,
}

fn simulate_sync_patch(
    label: &str,
    lx: usize,
    ly: usize,
    coupling_k: f64,
    steps: usize,
    dt: f64,
    bijective_task2_map: bool,
    roots: &[[i32; 4]],
    step_perms: &[[usize; 24]],
) -> SyncPatchRow {
    let n = lx * ly;
    let adj = build_d4_open_patch_edges(lx, ly);
    // Deterministic zero-PRNG initial disorder matching Task 2's (x0 + 2 x1) mod 24:
    // On (lx, 4), setting (x0, x1) = (i, 3 j) yields phi_0(i, j) = (i + 6 j) mod 24,
    // which has exact R_sync(0) = 0.0 and for lx = 6, ly = 4 maps bijectively onto all 24 residues!
    let mut theta0 = vec![0.0; n];
    for j in 0..ly {
        for i in 0..lx {
            let phi0 = (i + 6 * j) % 24;
            theta0[j * lx + i] = (2.0 * PI * (phi0 as f64)) / 24.0;
        }
    }
    let omega = vec![0.0; n];
    let r_sync_initial = kuramoto_order_param(&theta0);
    let v_pot_initial = kuramoto_potential(&theta0, &adj, coupling_k);

    // Uncoupled negative control (K = 0): phases stay frozen at theta0
    let phi_uncoupled = quantize_z24(&theta0);
    let r_sync_uncoupled_final = kuramoto_order_param(&theta0);

    // Locally coupled Kuramoto gradient flow with outward {3,4,3,4} bulk energy drain:
    // Track exact energy balance V(t) + E_bulk(t) = V(0) where dE_bulk/dt = sum_u (dtheta_u/dt)^2
    let mut theta = theta0.clone();
    let mut e_bulk = 0.0_f64;
    let mut v_prev = v_pot_initial;
    let mut v_monotone = true;
    let mut max_ebal_err = 0.0_f64;

    for _ in 0..steps {
        let k1 = kuramoto_rhs(&theta, &omega, &adj, coupling_k);
        let d1: f64 = k1.iter().map(|v| v * v).sum();
        let th2: Vec<f64> = theta.iter().zip(&k1).map(|(a, b)| a + 0.5 * dt * b).collect();
        let k2 = kuramoto_rhs(&th2, &omega, &adj, coupling_k);
        let d2: f64 = k2.iter().map(|v| v * v).sum();
        let th3: Vec<f64> = theta.iter().zip(&k2).map(|(a, b)| a + 0.5 * dt * b).collect();
        let k3 = kuramoto_rhs(&th3, &omega, &adj, coupling_k);
        let d3: f64 = k3.iter().map(|v| v * v).sum();
        let th4: Vec<f64> = theta.iter().zip(&k3).map(|(a, b)| a + dt * b).collect();
        let k4 = kuramoto_rhs(&th4, &omega, &adj, coupling_k);
        let d4: f64 = k4.iter().map(|v| v * v).sum();

        for u in 0..n {
            theta[u] += (dt / 6.0) * (k1[u] + 2.0 * k2[u] + 2.0 * k3[u] + k4[u]);
        }
        e_bulk += (dt / 6.0) * (d1 + 2.0 * d2 + 2.0 * d3 + d4);
        let v_cur = kuramoto_potential(&theta, &adj, coupling_k);
        if v_cur > v_prev + 1e-12 {
            v_monotone = false;
        }
        v_prev = v_cur;
        let bal_err = ((v_cur + e_bulk) - v_pot_initial).abs();
        if bal_err > max_ebal_err {
            max_ebal_err = bal_err;
        }
    }

    let r_sync_coupled_final = kuramoto_order_param(&theta);
    let v_pot_final = kuramoto_potential(&theta, &adj, coupling_k);
    let phi_coupled = quantize_z24(&theta);

    let lookup = |phi_table: &[usize], x0: i32, x1: i32| -> usize {
        if bijective_task2_map {
            let m = (x0 + 2 * x1).rem_euclid(24) as usize;
            let i = m % 6;
            let j = m / 6;
            phi_table[j * 6 + i]
        } else {
            let m = (x0 + 2 * x1).rem_euclid(24) as usize;
            let i = m % lx;
            let j = (m / lx) % ly;
            phi_table[j * lx + i]
        }
    };

    let (unc_drift, unc_defl) =
        eval_h_iso24_drift(roots, step_perms, |x0, x1| lookup(&phi_uncoupled, x0, x1));
    let (cpl_drift, cpl_defl) =
        eval_h_iso24_drift(roots, step_perms, |x0, x1| lookup(&phi_coupled, x0, x1));

    SyncPatchRow {
        label: label.to_string(),
        lx,
        ly,
        n_docks: n,
        coupling_k,
        steps,
        dt,
        r_sync_initial,
        r_sync_uncoupled_final,
        r_sync_coupled_final,
        v_pot_initial,
        v_pot_final,
        energy_balance_max_err: max_ebal_err,
        v_monotone_nonincreasing: v_monotone,
        h_iso24_uncoupled_drift_ratio: unc_drift,
        h_iso24_uncoupled_deflection_deg: unc_defl,
        h_iso24_coupled_drift_ratio: cpl_drift,
        h_iso24_coupled_deflection_deg: cpl_defl,
    }
}

struct NoiseSweepRow {
    sigma_tau: f64,
    coupling_k: f64,
    r_sync_steady: f64,
    one_minus_r_sync: f64,
    h_iso24_drift_ratio: f64,
    h_iso24_deflection_deg: f64,
}

fn run_finite_temp_noise_sweep(
    roots: &[[i32; 4]],
    step_perms: &[[usize; 24]],
) -> (Vec<NoiseSweepRow>, f64) {
    let lx = 6usize;
    let ly = 4usize;
    let n = lx * ly;
    let adj = build_d4_open_patch_edges(lx, ly);
    let k = 1.5;
    let dt = 0.05;
    let steps = 500usize;
    let sigmas = [0.0, 0.05, 0.10, 0.15, 0.25, 0.35];

    let mut rows = Vec::with_capacity(sigmas.len());
    for &sigma in &sigmas {
        let mut theta = vec![0.0; n];
        let mut omega = vec![0.0; n];
        for j in 0..ly {
            for i in 0..lx {
                let u = j * lx + i;
                theta[u] = (2.0 * PI * (((i + 6 * j) % 24) as f64)) / 24.0;
                // Deterministic zero-mean frequency disorder (gcd(5, 24) = 1 => sum_u omega_u = 0)
                omega[u] = sigma * ((2.0 * PI * ((5 * u + 3) as f64)) / (n as f64)).cos();
            }
        }
        for _ in 0..steps {
            let k1 = kuramoto_rhs(&theta, &omega, &adj, k);
            let th2: Vec<f64> = theta.iter().zip(&k1).map(|(a, b)| a + 0.5 * dt * b).collect();
            let k2 = kuramoto_rhs(&th2, &omega, &adj, k);
            let th3: Vec<f64> = theta.iter().zip(&k2).map(|(a, b)| a + 0.5 * dt * b).collect();
            let k3 = kuramoto_rhs(&th3, &omega, &adj, k);
            let th4: Vec<f64> = theta.iter().zip(&k3).map(|(a, b)| a + dt * b).collect();
            let k4 = kuramoto_rhs(&th4, &omega, &adj, k);
            for u in 0..n {
                theta[u] += (dt / 6.0) * (k1[u] + 2.0 * k2[u] + 2.0 * k3[u] + k4[u]);
            }
        }
        let r_sync = kuramoto_order_param(&theta);
        let phi = quantize_z24(&theta);
        let (drift, defl) = eval_h_iso24_drift(roots, step_perms, |x0, x1| {
            let m = (x0 + 2 * x1).rem_euclid(24) as usize;
            phi[(m / 6) * 6 + (m % 6)]
        });
        rows.push(NoiseSweepRow {
            sigma_tau: sigma,
            coupling_k: k,
            r_sync_steady: r_sync,
            one_minus_r_sync: 1.0 - r_sync,
            h_iso24_drift_ratio: drift,
            h_iso24_deflection_deg: defl,
        });
    }

    // Fit 1 - R_sync vs x = (sigma_tau / K)^2 and compute R^2
    let xs: Vec<f64> = rows.iter().map(|r| (r.sigma_tau / r.coupling_k).powi(2)).collect();
    let ys: Vec<f64> = rows.iter().map(|r| r.one_minus_r_sync).collect();
    let mean_x: f64 = xs.iter().sum::<f64>() / (xs.len() as f64);
    let mean_y: f64 = ys.iter().sum::<f64>() / (ys.len() as f64);
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut syy = 0.0;
    for i in 0..xs.len() {
        let dx = xs[i] - mean_x;
        let dy = ys[i] - mean_y;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    }
    let r2 = if sxx > 0.0 && syy > 0.0 {
        (sxy * sxy) / (sxx * syy)
    } else {
        1.0
    };
    (rows, r2)
}

// =================================================================================================
// EXACT 1D & 3D MIXED-RADIX FFT (RADIX-2 + RADIX-3, SUPPORTS L = 12, 16, 24)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    fn add(self, o: Self) -> Self {
        Self::new(self.re + o.re, self.im + o.im)
    }
    fn sub(self, o: Self) -> Self {
        Self::new(self.re - o.re, self.im - o.im)
    }
    fn mul(self, o: Self) -> Self {
        Self::new(self.re * o.re - self.im * o.im, self.re * o.im + self.im * o.re)
    }
    fn scale(self, s: f64) -> Self {
        Self::new(self.re * s, self.im * s)
    }
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

fn fft1d_radix2(buf: &mut [C64], inverse: bool) {
    let n = buf.len();
    let mut j = 0usize;
    for i in 1..n {
        let mut bit = n >> 1;
        while (j & bit) != 0 {
            j ^= bit;
            bit >>= 1;
        }
        j ^= bit;
        if i < j {
            buf.swap(i, j);
        }
    }
    let sign = if inverse { 1.0 } else { -1.0 };
    let mut len = 2usize;
    while len <= n {
        let ang = sign * 2.0 * PI / (len as f64);
        let wlen = C64::new(ang.cos(), ang.sin());
        let half = len >> 1;
        let mut i = 0usize;
        while i < n {
            let mut w = C64::new(1.0, 0.0);
            for k in 0..half {
                let u = buf[i + k];
                let v = buf[i + k + half].mul(w);
                buf[i + k] = u.add(v);
                buf[i + k + half] = u.sub(v);
                w = w.mul(wlen);
            }
            i += len;
        }
        len <<= 1;
    }
    if inverse {
        let inv_n = 1.0 / (n as f64);
        for x in buf.iter_mut() {
            *x = x.scale(inv_n);
        }
    }
}

// Supports power-of-2 (e.g. 16) and 3 * power-of-2 (e.g. 12, 24)
fn fft1d(buf: &mut [C64], inverse: bool) {
    let n = buf.len();
    if n.is_power_of_two() {
        fft1d_radix2(buf, inverse);
        return;
    }
    assert!(n % 3 == 0 && (n / 3).is_power_of_two());
    let m = n / 3;
    let mut sub0 = vec![C64::ZERO; m];
    let mut sub1 = vec![C64::ZERO; m];
    let mut sub2 = vec![C64::ZERO; m];
    for r in 0..m {
        sub0[r] = buf[3 * r];
        sub1[r] = buf[3 * r + 1];
        sub2[r] = buf[3 * r + 2];
    }
    fft1d_radix2(&mut sub0, inverse);
    fft1d_radix2(&mut sub1, inverse);
    fft1d_radix2(&mut sub2, inverse);

    let sign = if inverse { 1.0 } else { -1.0 };
    let w3 = C64::new(-0.5, sign * (3.0_f64.sqrt() / 2.0));
    let w3_2 = C64::new(-0.5, -sign * (3.0_f64.sqrt() / 2.0));
    let scale = if inverse { 1.0 / 3.0 } else { 1.0 };

    for k in 0..m {
        let ang = sign * 2.0 * PI * (k as f64) / (n as f64);
        let tw1 = C64::new(ang.cos(), ang.sin());
        let tw2 = tw1.mul(tw1);
        let x0 = sub0[k];
        let x1 = sub1[k].mul(tw1);
        let x2 = sub2[k].mul(tw2);
        buf[k] = x0.add(x1).add(x2).scale(scale);
        buf[k + m] = x0.add(x1.mul(w3)).add(x2.mul(w3_2)).scale(scale);
        buf[k + 2 * m] = x0.add(x1.mul(w3_2)).add(x2.mul(w3)).scale(scale);
    }
}

fn fft3d(grid: &mut [C64], l: usize, inverse: bool) {
    let mut line = vec![C64::ZERO; l];
    // X axis
    for z in 0..l {
        for y in 0..l {
            let base = (z * l + y) * l;
            line.copy_from_slice(&grid[base..base + l]);
            fft1d(&mut line, inverse);
            grid[base..base + l].copy_from_slice(&line);
        }
    }
    // Y axis
    for z in 0..l {
        for x in 0..l {
            for y in 0..l {
                line[y] = grid[(z * l + y) * l + x];
            }
            fft1d(&mut line, inverse);
            for y in 0..l {
                grid[(z * l + y) * l + x] = line[y];
            }
        }
    }
    // Z axis
    for y in 0..l {
        for x in 0..l {
            for z in 0..l {
                line[z] = grid[(z * l + y) * l + x];
            }
            fft1d(&mut line, inverse);
            for z in 0..l {
                grid[(z * l + y) * l + x] = line[z];
            }
        }
    }
}

// =================================================================================================
// PART 2B: OFF-AXIS IRRATIONAL-VELOCITY MOVING BOUND STATES (D4 SYMANZIK VS CUBIC Z3)
// =================================================================================================

fn khat_sq_z3(k: [f64; 3]) -> f64 {
    2.0 * (1.0 - k[0].cos()) + 2.0 * (1.0 - k[1].cos()) + 2.0 * (1.0 - k[2].cos())
}

fn grad_khat_sq_z3(k: [f64; 3]) -> [f64; 3] {
    [2.0 * k[0].sin(), 2.0 * k[1].sin(), 2.0 * k[2].sin()]
}

// Exact 3D projection of the 4D D4 24-cell Laplacian + Symanzik O(k^4) isotropic cancellation:
// k_D4_3D^2 = (1/3) S_1 + (1/6) S_2 = k^2 - (1/12) (k^2)^2 + O(k^6) (zero I_4 anisotropy!)
// k_D4_Sym^2 = k_D4_3D^2 + (1/12) (k_D4_3D^2)^2 = k^2 + O(k^6)
fn khat_sq_d4_sym(k: [f64; 3]) -> f64 {
    let cx = k[0].cos();
    let cy = k[1].cos();
    let cz = k[2].cos();
    let s1 = 2.0 * (3.0 - cx - cy - cz);
    let s2 = 4.0 * (3.0 - cx * cy - cy * cz - cz * cx);
    let d4 = s1 / 3.0 + s2 / 6.0;
    d4 + (d4 * d4) / 12.0
}

fn grad_khat_sq_d4_sym(k: [f64; 3]) -> [f64; 3] {
    let cx = k[0].cos();
    let cy = k[1].cos();
    let cz = k[2].cos();
    let sx = k[0].sin();
    let sy = k[1].sin();
    let sz = k[2].sin();
    let s1 = 2.0 * (3.0 - cx - cy - cz);
    let s2 = 4.0 * (3.0 - cx * cy - cy * cz - cz * cx);
    let d4 = s1 / 3.0 + s2 / 6.0;
    let factor = 1.0 + d4 / 6.0;
    let dx = (2.0 / 3.0) * sx + (2.0 / 3.0) * sx * (cy + cz);
    let dy = (2.0 / 3.0) * sy + (2.0 / 3.0) * sy * (cx + cz);
    let dz = (2.0 / 3.0) * sz + (2.0 / 3.0) * sz * (cx + cy);
    [factor * dx, factor * dy, factor * dz]
}

struct BoundStateMetrics {
    l_par: f64,
    l_perp: f64,
    delta_e: f64,
    vg_speed: f64,
    vg_deflection_deg: f64,
}

fn solve_moving_bound_state(
    l: usize,
    mass: f64,
    k_bind: f64,
    v: f64,
    n_hat: [f64; 3],
    e_p1: [f64; 3],
    e_p2: [f64; 3],
    use_d4: bool,
) -> BoundStateMetrics {
    let n3 = l * l * l;
    let gamma = 1.0 / (1.0 - v * v).sqrt();
    let p0 = [
        gamma * mass * v * n_hat[0],
        gamma * mass * v * n_hat[1],
        gamma * mass * v * n_hat[2],
    ];

    // Exact group velocity v_g = grad_p E(p0) = grad_p khat^2(p0) / (2 E(p0))
    let k0_sq = if use_d4 {
        khat_sq_d4_sym(p0)
    } else {
        khat_sq_z3(p0)
    };
    let e0 = (mass * mass + k0_sq).sqrt();
    let gk0 = if use_d4 {
        grad_khat_sq_d4_sym(p0)
    } else {
        grad_khat_sq_z3(p0)
    };
    let vg = [gk0[0] / (2.0 * e0), gk0[1] / (2.0 * e0), gk0[2] / (2.0 * e0)];
    let vg_speed = (vg[0] * vg[0] + vg[1] * vg[1] + vg[2] * vg[2]).sqrt();
    let vg_deflection_deg = if v > 1e-12 && vg_speed > 1e-12 {
        let dot = vg[0] * n_hat[0] + vg[1] * n_hat[1] + vg[2] * n_hat[2];
        ((dot / vg_speed).clamp(-1.0, 1.0)).acos() * (180.0 / PI)
    } else {
        0.0
    };

    // Exact 3D lattice relativistic dispersion inverse-mass tensor M^{-1}_{ab}(p0) = d^2 E_lat / (dp_a dp_b)
    // Evaluated cleanly via 2nd-order central differences (h = 1e-4, exact to < 1e-10)
    let e_lat = |p: [f64; 3]| -> f64 {
        let ks = if use_d4 { khat_sq_d4_sym(p) } else { khat_sq_z3(p) };
        (mass * mass + ks).sqrt()
    };
    let h_fd = 1.0e-4_f64;
    let mut hess = [[0.0_f64; 3]; 3];
    for a in 0..3 {
        let mut pp = p0;
        let mut pm = p0;
        pp[a] += h_fd;
        pm[a] -= h_fd;
        hess[a][a] = (e_lat(pp) - 2.0 * e0 + e_lat(pm)) / (h_fd * h_fd);
        for b in (a + 1)..3 {
            let mut p_pp = p0;
            let mut p_pm = p0;
            let mut p_mp = p0;
            let mut p_mm = p0;
            p_pp[a] += h_fd;
            p_pp[b] += h_fd;
            p_pm[a] += h_fd;
            p_pm[b] -= h_fd;
            p_mp[a] -= h_fd;
            p_mp[b] += h_fd;
            p_mm[a] -= h_fd;
            p_mm[b] -= h_fd;
            let val = (e_lat(p_pp) - e_lat(p_pm) - e_lat(p_mp) + e_lat(p_mm)) / (4.0 * h_fd * h_fd);
            hess[a][b] = val;
            hess[b][a] = val;
        }
    }

    // Build momentum-space 2-body lattice relative kinetic energy T(q) = q^T H_lat(p0) q
    // and real-space covariant Lorentz-boosted potential V_cov(r) = (k_bind / (2 gamma)) (gamma^2 r_par^2 + r_perp^2)
    let mut t_grid = vec![0.0_f64; n3];
    let mut v_grid = vec![0.0_f64; n3];
    let mut r_par_grid = vec![0.0_f64; n3];
    let mut r_perp_sq_grid = vec![0.0_f64; n3];

    let half_l = (l / 2) as isize;

    for z in 0..l {
        let kz = 2.0 * PI * (if z < l / 2 { z as f64 } else { (z as isize - l as isize) as f64 }) / (l as f64);
        let rz = if (z as isize) < half_l { z as f64 } else { (z as isize - l as isize) as f64 };
        for y in 0..l {
            let ky = 2.0 * PI * (if y < l / 2 { y as f64 } else { (y as isize - l as isize) as f64 }) / (l as f64);
            let ry = if (y as isize) < half_l { y as f64 } else { (y as isize - l as isize) as f64 };
            for x in 0..l {
                let kx = 2.0 * PI * (if x < l / 2 { x as f64 } else { (x as isize - l as isize) as f64 }) / (l as f64);
                let rx = if (x as isize) < half_l { x as f64 } else { (x as isize - l as isize) as f64 };
                let idx = (z * l + y) * l + x;

                let q = [kx, ky, kz];
                let mut quad = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        quad += q[a] * hess[a][b] * q[b];
                    }
                }
                t_grid[idx] = quad.max(0.0);

                let rp = rx * n_hat[0] + ry * n_hat[1] + rz * n_hat[2];
                let rq1 = rx * e_p1[0] + ry * e_p1[1] + rz * e_p1[2];
                let rq2 = rx * e_p2[0] + ry * e_p2[1] + rz * e_p2[2];
                let r_perp_sq = rq1 * rq1 + rq2 * rq2;
                r_par_grid[idx] = rp;
                r_perp_sq_grid[idx] = r_perp_sq;
                v_grid[idx] = 0.5 * k_bind * (gamma * gamma * rp * rp + r_perp_sq) / gamma;
            }
        }
    }

    // Split-step imaginary-time evolution for ground state |Phi_0> and 1st longitudinal excited |Phi_1>
    let dtau = 0.25_f64;
    let steps = 45usize;
    let exp_v_half: Vec<f64> = v_grid.iter().map(|&vv| (-0.5 * dtau * vv).exp()).collect();
    let exp_t: Vec<f64> = t_grid.iter().map(|&tt| (-dtau * tt).exp()).collect();

    let mut phi0 = vec![C64::ZERO; n3];
    let mut phi1 = vec![C64::ZERO; n3];
    for idx in 0..n3 {
        let rp = r_par_grid[idx];
        let r_perp_sq = r_perp_sq_grid[idx];
        let g = (-(gamma * gamma * rp * rp + r_perp_sq) / 8.0).exp();
        phi0[idx] = C64::new(g, 0.0);
        phi1[idx] = C64::new(rp * g, 0.0);
    }

    let normalize = |psi: &mut [C64]| {
        let nrm: f64 = psi.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
        let inv = 1.0 / nrm;
        for c in psi.iter_mut() {
            *c = c.scale(inv);
        }
    };
    normalize(&mut phi0);
    normalize(&mut phi1);

    for _ in 0..steps {
        // Step phi0
        for idx in 0..n3 {
            phi0[idx] = phi0[idx].scale(exp_v_half[idx]);
        }
        fft3d(&mut phi0, l, false);
        for idx in 0..n3 {
            phi0[idx] = phi0[idx].scale(exp_t[idx]);
        }
        fft3d(&mut phi0, l, true);
        for idx in 0..n3 {
            phi0[idx] = phi0[idx].scale(exp_v_half[idx]);
        }
        normalize(&mut phi0);

        // Step phi1 + Gram-Schmidt against phi0
        for idx in 0..n3 {
            phi1[idx] = phi1[idx].scale(exp_v_half[idx]);
        }
        fft3d(&mut phi1, l, false);
        for idx in 0..n3 {
            phi1[idx] = phi1[idx].scale(exp_t[idx]);
        }
        fft3d(&mut phi1, l, true);
        for idx in 0..n3 {
            phi1[idx] = phi1[idx].scale(exp_v_half[idx]);
        }
        let mut ov_re = 0.0;
        let mut ov_im = 0.0;
        for idx in 0..n3 {
            ov_re += phi0[idx].re * phi1[idx].re + phi0[idx].im * phi1[idx].im;
            ov_im += phi0[idx].re * phi1[idx].im - phi0[idx].im * phi1[idx].re;
        }
        let ov = C64::new(ov_re, ov_im);
        for idx in 0..n3 {
            phi1[idx] = phi1[idx].sub(phi0[idx].mul(ov));
        }
        normalize(&mut phi1);
    }

    let energy_of = |psi: &[C64]| -> f64 {
        let mut ev = 0.0;
        for idx in 0..n3 {
            ev += v_grid[idx] * psi[idx].norm_sq();
        }
        let mut kpsi = psi.to_vec();
        fft3d(&mut kpsi, l, false);
        let inv_n3 = 1.0 / (n3 as f64);
        let mut et = 0.0;
        for idx in 0..n3 {
            et += t_grid[idx] * kpsi[idx].norm_sq() * inv_n3;
        }
        ev + et
    };

    let e_ground = energy_of(&phi0);
    let e_excited = energy_of(&phi1);
    let delta_e = e_excited - e_ground;

    let mut var_par = 0.0;
    let mut var_perp = 0.0;
    for idx in 0..n3 {
        let p = phi0[idx].norm_sq();
        var_par += p * r_par_grid[idx] * r_par_grid[idx];
        var_perp += p * r_perp_sq_grid[idx];
    }

    BoundStateMetrics {
        l_par: var_par.sqrt(),
        l_perp: (0.5 * var_perp).sqrt(),
        delta_e,
        vg_speed,
        vg_deflection_deg,
    }
}

struct MovingBoundRow {
    v: f64,
    gamma_exact: f64,
    inv_gamma_exact: f64,
    d4_l_par_ratio: f64,
    d4_l_par_rel_err: f64,
    d4_l_perp_ratio: f64,
    d4_l_perp_rel_err: f64,
    d4_t_int_ratio: f64,
    d4_t_int_rel_err: f64,
    d4_vg_speed: f64,
    d4_vg_deflection_deg: f64,
    d4_spacetime_area_err: f64,
    z3_l_par_ratio: f64,
    z3_l_par_rel_err: f64,
    z3_l_perp_ratio: f64,
    z3_l_perp_rel_err: f64,
    z3_t_int_ratio: f64,
    z3_t_int_rel_err: f64,
    z3_vg_speed: f64,
    z3_vg_deflection_deg: f64,
    z3_spacetime_area_err: f64,
}

struct Part2Result {
    sync_patches: Vec<SyncPatchRow>,
    noise_sweep: Vec<NoiseSweepRow>,
    noise_quad_r2: f64,
    bound_grid_l: usize,
    bound_mass: f64,
    bound_k: f64,
    direction_unit: [f64; 3],
    bound_rows: Vec<MovingBoundRow>,
    d4_max_err_over_z3_ratio: f64,
}

fn run_part_2(smoke: bool) -> Part2Result {
    let roots = build_d4_roots();
    let step_perms = build_iso24_step_perms(&roots);

    let mut sync_patches = Vec::new();
    sync_patches.push(simulate_sync_patch(
        "d4_open_4x4_16_docks",
        4,
        4,
        1.5,
        2500,
        0.01,
        false,
        &roots,
        &step_perms,
    ));
    sync_patches.push(simulate_sync_patch(
        "d4_open_6x4_24_docks_task2_bijective",
        6,
        4,
        1.5,
        3000,
        0.01,
        true,
        &roots,
        &step_perms,
    ));
    if !smoke {
        sync_patches.push(simulate_sync_patch(
            "d4_open_8x4_32_docks",
            8,
            4,
            1.5,
            4000,
            0.01,
            false,
            &roots,
            &step_perms,
        ));
    }

    let (noise_sweep, noise_quad_r2) = run_finite_temp_noise_sweep(&roots, &step_perms);

    // Off-axis irrational-velocity moving bound states along n_hat = (1, sqrt(2), sqrt(3)) / sqrt(6)
    let bound_grid_l = if smoke { 16usize } else { 24usize };
    let bound_mass = 0.75_f64;
    let bound_k = 0.030_f64;
    let inv_s6 = 1.0 / 6.0_f64.sqrt();
    let n_hat = [inv_s6, SQRT_2 * inv_s6, 3.0_f64.sqrt() * inv_s6];
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let e_p1 = [-SQRT_2 * inv_s3, inv_s3, 0.0];
    let e_p2 = [-inv_s6, -SQRT_2 * inv_s6, 3.0_f64.sqrt() * inv_s6];

    let d4_rest = solve_moving_bound_state(bound_grid_l, bound_mass, bound_k, 0.0, n_hat, e_p1, e_p2, true);
    let z3_rest = solve_moving_bound_state(bound_grid_l, bound_mass, bound_k, 0.0, n_hat, e_p1, e_p2, false);

    let velocities: [f64; 4] = [0.0, 0.25, 0.50, 0.70];
    let mut bound_rows = Vec::with_capacity(velocities.len());
    let mut d4_max_err = 0.0_f64;
    let mut z3_max_err = 0.0_f64;

    for &v in &velocities {
        let gamma_exact = 1.0 / (1.0 - v * v).sqrt();
        let inv_gamma_exact = (1.0 - v * v).sqrt();
        let d4_m = if v == 0.0 {
            BoundStateMetrics { ..d4_rest }
        } else {
            solve_moving_bound_state(bound_grid_l, bound_mass, bound_k, v, n_hat, e_p1, e_p2, true)
        };
        let z3_m = if v == 0.0 {
            BoundStateMetrics { ..z3_rest }
        } else {
            solve_moving_bound_state(bound_grid_l, bound_mass, bound_k, v, n_hat, e_p1, e_p2, false)
        };

        let d4_lp = d4_m.l_par / d4_rest.l_par;
        let d4_lt = d4_m.l_perp / d4_rest.l_perp;
        let d4_ti = d4_rest.delta_e / d4_m.delta_e;
        let d4_lp_err = (d4_lp - inv_gamma_exact).abs() / inv_gamma_exact;
        let d4_lt_err = (d4_lt - 1.0).abs();
        let d4_ti_err = (d4_ti - gamma_exact).abs() / gamma_exact;

        let z3_lp = z3_m.l_par / z3_rest.l_par;
        let z3_lt = z3_m.l_perp / z3_rest.l_perp;
        let z3_ti = z3_rest.delta_e / z3_m.delta_e;
        let z3_lp_err = (z3_lp - inv_gamma_exact).abs() / inv_gamma_exact;
        let z3_lt_err = (z3_lt - 1.0).abs();
        let z3_ti_err = (z3_ti - gamma_exact).abs() / gamma_exact;

        if v > 0.0 {
            d4_max_err = d4_max_err.max(d4_lp_err).max(d4_lt_err).max(d4_ti_err);
            z3_max_err = z3_max_err.max(z3_lp_err).max(z3_lt_err).max(z3_ti_err);
        }

        bound_rows.push(MovingBoundRow {
            v,
            gamma_exact,
            inv_gamma_exact,
            d4_l_par_ratio: d4_lp,
            d4_l_par_rel_err: d4_lp_err,
            d4_l_perp_ratio: d4_lt,
            d4_l_perp_rel_err: d4_lt_err,
            d4_t_int_ratio: d4_ti,
            d4_t_int_rel_err: d4_ti_err,
            d4_vg_speed: d4_m.vg_speed,
            d4_vg_deflection_deg: d4_m.vg_deflection_deg,
            d4_spacetime_area_err: (d4_lp * d4_ti - 1.0).abs(),
            z3_l_par_ratio: z3_lp,
            z3_l_par_rel_err: z3_lp_err,
            z3_l_perp_ratio: z3_lt,
            z3_l_perp_rel_err: z3_lt_err,
            z3_t_int_ratio: z3_ti,
            z3_t_int_rel_err: z3_ti_err,
            z3_vg_speed: z3_m.vg_speed,
            z3_vg_deflection_deg: z3_m.vg_deflection_deg,
            z3_spacetime_area_err: (z3_lp * z3_ti - 1.0).abs(),
        });
    }

    Part2Result {
        sync_patches,
        noise_sweep,
        noise_quad_r2,
        bound_grid_l,
        bound_mass,
        bound_k,
        direction_unit: n_hat,
        bound_rows,
        d4_max_err_over_z3_ratio: d4_max_err / z3_max_err,
    }
}

// =================================================================================================
// PART 3A: FINITE-J PETER-WEYL QUANTUM-LINK D-THEORY SCALING
// =================================================================================================

// Exact convergent power series for modified Bessel function I_n(z) (z >= 0, n >= 0)
// All terms positive -> zero cancellation error, full IEEE-754 machine precision for z <= 30.
fn bessel_i(n: usize, z: f64) -> f64 {
    let half_z = 0.5 * z;
    let half_z_sq = half_z * half_z;
    // term_0 = (z/2)^n / n!
    let mut term = 1.0_f64;
    for k in 1..=n {
        term *= half_z / (k as f64);
    }
    let mut sum = term;
    for k in 1..=80 {
        term *= half_z_sq / ((k as f64) * ((n + k) as f64));
        sum += term;
        if term <= sum * 1e-17 {
            break;
        }
    }
    sum
}

// Single-plaquette truncated Peter-Weyl observables via exact (2 j_max + 1)-state tridiagonal
// spectral representation: Z_1(beta; j_max) = (2/(N+1)) sum_{r=1}^N sin^2(r pi/(N+1)) exp(2 beta cos(r pi/(N+1)))
fn single_plaq_truncated(beta: f64, two_j_max: usize) -> (f64, f64, f64) {
    let n = two_j_max + 1;
    let denom = (n + 1) as f64;
    // Shift exponent by max lambda for overflow safety
    let mut lam = Vec::with_capacity(n);
    let mut w = Vec::with_capacity(n);
    let mut lam_max = f64::NEG_INFINITY;
    for r in 1..=n {
        let th = PI * (r as f64) / denom;
        let l = 2.0 * th.cos();
        if l > lam_max {
            lam_max = l;
        }
        lam.push(l);
        w.push((2.0 / denom) * th.sin().powi(2));
    }
    let mut z_s = 0.0;
    let mut d1_s = 0.0;
    let mut d2_s = 0.0;
    for i in 0..n {
        let e = w[i] * (beta * (lam[i] - lam_max)).exp();
        z_s += e;
        d1_s += e * lam[i];
        d2_s += e * lam[i] * lam[i];
    }
    let log_z = z_s.ln() + beta * lam_max;
    let mean_chi = d1_s / z_s;
    let mean_chi2 = d2_s / z_s;
    let plaq = 0.5 * mean_chi;
    let cv = beta * beta * (mean_chi2 - mean_chi * mean_chi);
    (log_z, plaq, cv)
}

// Exact Haar single-plaquette: Z_1(beta) = I_1(2 beta) / beta, <P> = I_2(2 beta) / I_1(2 beta)
fn single_plaq_haar(beta: f64) -> (f64, f64, f64) {
    let z2 = 2.0 * beta;
    let i1 = bessel_i(1, z2);
    let i2 = bessel_i(2, z2);
    let i3 = bessel_i(3, z2);
    let plaq = i2 / i1;
    // d/dbeta (I_2(2b)/I_1(2b)) = 2 * [ (I_1+I_3)/(2 I_1) - (I_2/I_1)*(I_0+I_2)/(2 I_1) ]
    // Using I_0 = I_2 + I_1/b: d(plaq)/dbeta = 1 + I_3/I_1 - 2 plaq^2 - plaq / b
    // Since <P> = (1/2) d ln Z / dbeta, C_v = beta^2 d^2 ln Z / dbeta^2 = 2 beta^2 d<P>/dbeta
    let d_plaq = 1.0 + (i3 / i1) - 2.0 * plaq * plaq - plaq / beta;
    let cv = 2.0 * beta * beta * d_plaq;
    ((i1 / beta).ln(), plaq, cv)
}

// Coupled 2-plaquette closed S^2 D4 character expansion:
// Z_2(beta; j_max) = sum_{m=0}^{2 j_max} c_m(beta)^2,  c_m(beta) = (m + 1) I_{m+1}(2 beta) / beta
// Exact Haar limit: Z_2^Haar(beta) = I_1(4 beta) / (2 beta), <P>_2 = (1/4) d ln Z_2 / dbeta = I_2(4 beta) / I_1(4 beta)
fn c_m_and_derivs(m: usize, beta: f64) -> (f64, f64, f64) {
    let n = m + 1;
    let nf = n as f64;
    let z = 2.0 * beta;
    let in_m1 = bessel_i(n - 1, z);
    let in_0 = bessel_i(n, z);
    let in_p1 = bessel_i(n + 1, z);
    let in_p2 = bessel_i(n + 2, z);
    let in_m2 = if n >= 2 { bessel_i(n - 2, z) } else { bessel_i(1, z) };

    // I_n'(z) = (I_{n-1} + I_{n+1})/2
    // I_n''(z) = (I_{n-2} + 2 I_n + I_{n+2})/4
    let d1_i = 0.5 * (in_m1 + in_p1);
    let d2_i = 0.25 * (in_m2 + 2.0 * in_0 + in_p2);

    // c_m(b) = n * I_n(2b) / b
    let c0 = nf * in_0 / beta;
    let c1 = nf * (2.0 * d1_i / beta - in_0 / (beta * beta));
    let c2 = nf
        * (4.0 * d2_i / beta - 4.0 * d1_i / (beta * beta) + 2.0 * in_0 / (beta * beta * beta));
    (c0, c1, c2)
}

fn two_plaq_truncated(beta: f64, two_j_max: usize) -> (f64, f64, f64) {
    let mut z = 0.0;
    let mut dz = 0.0;
    let mut d2z = 0.0;
    for m in 0..=two_j_max {
        let (c0, c1, c2) = c_m_and_derivs(m, beta);
        z += c0 * c0;
        dz += 2.0 * c0 * c1;
        d2z += 2.0 * (c1 * c1 + c0 * c2);
    }
    let plaq = 0.25 * (dz / z);
    // Specific heat per plaquette: (beta^2 / 2) d^2 ln Z_2 / dbeta^2
    let cv = 0.5 * beta * beta * (d2z / z - (dz / z).powi(2));
    (z.ln(), plaq, cv)
}

fn two_plaq_haar(beta: f64) -> (f64, f64, f64) {
    let z4 = 4.0 * beta;
    let i1 = bessel_i(1, z4);
    let i2 = bessel_i(2, z4);
    let i3 = bessel_i(3, z4);
    let plaq = i2 / i1;
    // d(I_2(4b)/I_1(4b))/db = 2 * (1 + I_3/I_1 - 2 plaq^2 - plaq/(2b))
    let d_plaq = 2.0 * (1.0 + (i3 / i1) - 2.0 * plaq * plaq - plaq / (2.0 * beta));
    // C_v per plaquette = (beta^2 / 2) * (4 d_plaq) = 2 beta^2 d_plaq
    let cv = 2.0 * beta * beta * d_plaq;
    ((i1 / (2.0 * beta)).ln(), plaq, cv)
}

fn character_orthogonality_err(max_two_j: usize) -> f64 {
    // Exact Gauss-Chebyshev (second kind) quadrature of (2/pi) int_0^pi sin^2(theta) chi_j(theta) chi_{j'}(theta) dtheta
    let nq = 64usize;
    let mut max_err = 0.0_f64;
    for m1 in 0..=max_two_j {
        for m2 in 0..=max_two_j {
            let mut acc = 0.0;
            for k in 1..=nq {
                let th = PI * (k as f64) / ((nq + 1) as f64);
                let s1 = (((m1 + 1) as f64) * th).sin();
                let s2 = (((m2 + 1) as f64) * th).sin();
                acc += (2.0 / ((nq + 1) as f64)) * s1 * s2;
            }
            let target = if m1 == m2 { 1.0 } else { 0.0 };
            let err = (acc - target).abs();
            if err > max_err {
                max_err = err;
            }
        }
    }
    max_err
}

// Exact Delta(27) 4D mean-field / single-plaquette contrast at beta_f = 1.525
// Delta(27) conjugacy classes in SU(3): {I} (size 1, Re tr = 3), {wI, w^2I} (size 2, Re tr = -3/2),
// 24 traceless elements (size 24, Re tr = 0).
// Under 4D 6-plaquette effective link coupling beta_eff = 6 * (beta / 3) = 2 beta,
// compute exact Delta(27) freezing susceptibility peak vs smooth SU(2) Peter-Weyl.
fn delta27_and_2t_freezing_contrast() -> (f64, f64, f64, f64) {
    // Delta(27) 4D self-consistent mean-field free-energy jump around beta_f = 1.525:
    // Using 6 plaquettes per link in 4D: effective action S_eff(U) = 2 beta * P_mf * Re tr(U) / 3
    let solve_d27_mf = |beta: f64, init_p: f64| -> f64 {
        let mut p = init_p;
        for _ in 0..200 {
            let a = 6.0 * beta * p; // 6 plaquettes * (beta/3) * 3 = 6 beta p for I, -3 beta p for wI, 0 for 24
            let w0 = a.exp();
            let w1 = 2.0 * (-0.5 * a).exp();
            let w2 = 24.0;
            let z = w0 + w1 + w2;
            p = (w0 - 0.5 * w1) / z;
        }
        p
    };
    let p_low = solve_d27_mf(1.45, 0.01);
    let p_high = solve_d27_mf(1.60, 0.99);
    let d27_jump = (p_high - p_low).abs();

    // Compare against 2T subgroup single-plaquette freezing residual at beta = 6.0 vs Haar
    let z2t_fn = |b: f64| -> (f64, f64) {
        let w = [
            (1.0, 2.0),
            (1.0, -2.0),
            (6.0, 0.0),
            (8.0, 1.0),
            (8.0, -1.0),
        ];
        let mut z = 0.0;
        let mut dz = 0.0;
        for &(cnt, chi) in &w {
            let e = cnt * (b * chi).exp();
            z += e;
            dz += e * chi;
        }
        (z / 24.0, 0.5 * dz / z)
    };
    let (_, p_2t_b6) = z2t_fn(6.0);
    let (_, p_haar_b6, _) = single_plaq_haar(6.0);
    let p_2t_freezing_err_b6 = (p_2t_b6 - p_haar_b6).abs();

    // Smooth SU(2) plaquette difference across the exact same [1.45, 1.60] window
    let (_, p_su2_lo, _) = single_plaq_truncated(1.45, 12);
    let (_, p_su2_hi, _) = single_plaq_truncated(1.60, 12);
    let su2_smooth_delta = (p_su2_hi - p_su2_lo).abs();

    (d27_jump, su2_smooth_delta, p_2t_b6, p_2t_freezing_err_b6)
}

// =================================================================================================
// PART 3B: LIVE 3+1D PROPAGATING TRANSVERSE SPIN-1 PHOTONS ON D4-PROJECTED LATTICE (IMP-02)
// =================================================================================================

#[inline]
fn idx3(x: usize, y: usize, z: usize, l: usize) -> usize {
    (z * l + y) * l + x
}

#[inline]
fn wrap_add(i: usize, d: isize, l: usize) -> usize {
    ((i as isize + d).rem_euclid(l as isize)) as usize
}

// Transverse D4-projected face-averaging operator A_mu with weight alpha:
// alpha = 1/24 cancels O(k^4) cubic dispersion anisotropy identically!
// alpha = 0 recovers standard cubic Yee.
fn apply_transverse_avg(field: &[f64], axis: usize, l: usize, alpha: f64) -> Vec<f64> {
    if alpha == 0.0 {
        return field.to_vec();
    }
    let n3 = l * l * l;
    let mut out = vec![0.0; n3];
    let c0 = 1.0 - 4.0 * alpha;
    for z in 0..l {
        for y in 0..l {
            for x in 0..l {
                let i = idx3(x, y, z, l);
                let s = match axis {
                    0 => {
                        field[idx3(x, wrap_add(y, 1, l), z, l)]
                            + field[idx3(x, wrap_add(y, -1, l), z, l)]
                            + field[idx3(x, y, wrap_add(z, 1, l), l)]
                            + field[idx3(x, y, wrap_add(z, -1, l), l)]
                    }
                    1 => {
                        field[idx3(wrap_add(x, 1, l), y, z, l)]
                            + field[idx3(wrap_add(x, -1, l), y, z, l)]
                            + field[idx3(x, y, wrap_add(z, 1, l), l)]
                            + field[idx3(x, y, wrap_add(z, -1, l), l)]
                    }
                    _ => {
                        field[idx3(wrap_add(x, 1, l), y, z, l)]
                            + field[idx3(wrap_add(x, -1, l), y, z, l)]
                            + field[idx3(x, wrap_add(y, 1, l), z, l)]
                            + field[idx3(x, wrap_add(y, -1, l), z, l)]
                    }
                };
                out[i] = c0 * field[i] + alpha * s;
            }
        }
    }
    out
}

fn diff_d4(field: &[f64], axis: usize, forward: bool, l: usize, alpha: f64) -> Vec<f64> {
    let avg = apply_transverse_avg(field, axis, l, alpha);
    let n3 = l * l * l;
    let mut out = vec![0.0; n3];
    let d: isize = if forward { 1 } else { -1 };
    for z in 0..l {
        for y in 0..l {
            for x in 0..l {
                let i = idx3(x, y, z, l);
                let j = match axis {
                    0 => idx3(wrap_add(x, d, l), y, z, l),
                    1 => idx3(x, wrap_add(y, d, l), z, l),
                    _ => idx3(x, y, wrap_add(z, d, l), l),
                };
                out[i] = if forward { avg[j] - avg[i] } else { avg[i] - avg[j] };
            }
        }
    }
    out
}

fn curl_d4(f: &[Vec<f64>; 3], forward: bool, l: usize, alpha: f64) -> [Vec<f64>; 3] {
    let dy_fz = diff_d4(&f[2], 1, forward, l, alpha);
    let dz_fy = diff_d4(&f[1], 2, forward, l, alpha);
    let dz_fx = diff_d4(&f[0], 2, forward, l, alpha);
    let dx_fz = diff_d4(&f[2], 0, forward, l, alpha);
    let dx_fy = diff_d4(&f[1], 0, forward, l, alpha);
    let dy_fx = diff_d4(&f[0], 1, forward, l, alpha);

    let n3 = l * l * l;
    let mut c0 = vec![0.0; n3];
    let mut c1 = vec![0.0; n3];
    let mut c2 = vec![0.0; n3];
    for i in 0..n3 {
        c0[i] = dy_fz[i] - dz_fy[i];
        c1[i] = dz_fx[i] - dx_fz[i];
        c2[i] = dx_fy[i] - dy_fx[i];
    }
    [c0, c1, c2]
}

fn div_d4(f: &[Vec<f64>; 3], forward: bool, l: usize, alpha: f64) -> Vec<f64> {
    let dx = diff_d4(&f[0], 0, forward, l, alpha);
    let dy = diff_d4(&f[1], 1, forward, l, alpha);
    let dz = diff_d4(&f[2], 2, forward, l, alpha);
    let n3 = l * l * l;
    let mut out = vec![0.0; n3];
    for i in 0..n3 {
        out[i] = dx[i] + dy[i] + dz[i];
    }
    out
}

fn grad_d4(phi: &[f64], forward: bool, l: usize, alpha: f64) -> [Vec<f64>; 3] {
    [
        diff_d4(phi, 0, forward, l, alpha),
        diff_d4(phi, 1, forward, l, alpha),
        diff_d4(phi, 2, forward, l, alpha),
    ]
}

// Fourier symbol of D_mu^{D4,-}: (1 - e^{-i k_mu}) * A_mu(k)
fn kappa_d4_minus(k: [f64; 3], alpha: f64) -> [C64; 3] {
    let mut out = [C64::ZERO; 3];
    for mu in 0..3 {
        let nu = (mu + 1) % 3;
        let rho = (mu + 2) % 3;
        let a_mu = 1.0 - 4.0 * alpha
            + 2.0 * alpha * (k[nu].cos() + k[rho].cos());
        let d_re = 1.0 - k[mu].cos();
        let d_im = k[mu].sin();
        out[mu] = C64::new(d_re * a_mu, d_im * a_mu);
    }
    out
}

fn dispersion_phase_speed(k_dir: [f64; 3], k_mag: f64, alpha: f64, dt: f64) -> f64 {
    let norm = (k_dir[0] * k_dir[0] + k_dir[1] * k_dir[1] + k_dir[2] * k_dir[2]).sqrt();
    let k = [
        k_mag * k_dir[0] / norm,
        k_mag * k_dir[1] / norm,
        k_mag * k_dir[2] / norm,
    ];
    let kap = kappa_d4_minus(k, alpha);
    let kap_mag = (kap[0].norm_sq() + kap[1].norm_sq() + kap[2].norm_sq()).sqrt();
    let omega = (2.0 / dt) * (0.5 * dt * kap_mag).asin();
    omega / k_mag
}

fn compute_longitudinal_fraction(e_field: &[Vec<f64>; 3], l: usize, alpha: f64) -> (f64, f64) {
    let n3 = l * l * l;
    let mut ek = [
        vec![C64::ZERO; n3],
        vec![C64::ZERO; n3],
        vec![C64::ZERO; n3],
    ];
    for c in 0..3 {
        for i in 0..n3 {
            ek[c][i] = C64::new(e_field[c][i], 0.0);
        }
        fft3d(&mut ek[c], l, false);
    }

    let mut total_e2 = 0.0_f64;
    let mut long_e2 = 0.0_f64;
    let mut max_mode_e2 = 0.0_f64;
    for i in 0..n3 {
        let es = ek[0][i].norm_sq() + ek[1][i].norm_sq() + ek[2][i].norm_sq();
        if es > max_mode_e2 {
            max_mode_e2 = es;
        }
    }
    let active_thresh = (max_mode_e2 * 1e-6).max(1e-18);
    let mut max_mode_ratio = 0.0_f64;

    for z in 0..l {
        let kz = 2.0 * PI * (if z < l / 2 { z as f64 } else { (z as isize - l as isize) as f64 }) / (l as f64);
        for y in 0..l {
            let ky = 2.0 * PI * (if y < l / 2 { y as f64 } else { (y as isize - l as isize) as f64 }) / (l as f64);
            for x in 0..l {
                if x == 0 && y == 0 && z == 0 {
                    continue;
                }
                let kx = 2.0 * PI * (if x < l / 2 { x as f64 } else { (x as isize - l as isize) as f64 }) / (l as f64);
                let i = idx3(x, y, z, l);
                let kap = kappa_d4_minus([kx, ky, kz], alpha);
                let kap_sq = kap[0].norm_sq() + kap[1].norm_sq() + kap[2].norm_sq();
                if kap_sq < 1e-24 {
                    continue;
                }
                // Inner product sum_c kap[c] * ek[c][i] = Fourier transform of div_-^{D4}(E)!
                let mut dot = C64::ZERO;
                let mut e_sq = 0.0;
                for c in 0..3 {
                    dot = dot.add(kap[c].mul(ek[c][i]));
                    e_sq += ek[c][i].norm_sq();
                }
                let l_sq = dot.norm_sq() / kap_sq;
                total_e2 += e_sq;
                long_e2 += l_sq;
                if e_sq > active_thresh {
                    let mr = (l_sq / e_sq).sqrt();
                    if mr > max_mode_ratio {
                        max_mode_ratio = mr;
                    }
                }
            }
        }
    }
    let rms_long_ratio = if total_e2 > 0.0 {
        (long_e2 / total_e2).sqrt()
    } else {
        0.0
    };
    (max_mode_ratio, rms_long_ratio)
}

struct CoulombRow {
    r: f64,
    e_mag: f64,
    r2_times_e: f64,
}

struct ShellRow {
    r: f64,
    e_rms: f64,
    r_times_e_rms: f64,
    poynting_flux: f64,
}

struct Maxwell3p1dResult {
    grid_l: usize,
    dt: f64,
    n_steps: usize,
    gauss_law_max_err: f64,
    bianchi_max_err: f64,
    transversality_max_err: f64,
    helicity_orthogonality_err: f64,
    helicity_1_speed: f64,
    helicity_2_speed: f64,
    d4_speed_axial_100: f64,
    d4_speed_diag_111: f64,
    d4_anisotropy_split: f64,
    cubic_yee_speed_axial_100: f64,
    cubic_yee_speed_diag_111: f64,
    cubic_yee_anisotropy_split: f64,
    d4_vs_cubic_anisotropy_improvement: f64,
    coulomb_static_gauss_err: f64,
    coulomb_near_field_slope: f64,
    coulomb_radial_profile: Vec<CoulombRow>,
    radiative_far_field_slope: f64,
    radiative_shell_profile: Vec<ShellRow>,
    poynting_energy_conservation_err: f64,
    proca_m_gamma: f64,
    proca_long_ratio_maxwell: f64,
    proca_long_ratio_proca: f64,
    proca_vg_maxwell: f64,
    proca_vg_proca: f64,
    proca_subluminal_gap: f64,
}

fn fit_log_log_slope(rs: &[f64], ys: &[f64]) -> f64 {
    let n = rs.len() as f64;
    let xs: Vec<f64> = rs.iter().map(|r| r.ln()).collect();
    let ls: Vec<f64> = ys.iter().map(|y| y.ln()).collect();
    let mx = xs.iter().sum::<f64>() / n;
    let my = ls.iter().sum::<f64>() / n;
    let mut num = 0.0;
    let mut den = 0.0;
    for i in 0..rs.len() {
        num += (xs[i] - mx) * (ls[i] - my);
        den += (xs[i] - mx) * (xs[i] - mx);
    }
    num / den
}

fn run_maxwell_3p1d(smoke: bool) -> Maxwell3p1dResult {
    let l = if smoke { 12usize } else { 16usize };
    let n3 = l * l * l;
    let alpha_d4 = 1.0 / 24.0;
    let dt = 0.50_f64;
    let n_pulse = 6usize;
    let n_steps = if smoke { 20usize } else { 26usize };

    // 1. Live 3+1D bipolar dipole-driven D4-Maxwell leapfrog evolution
    // Bipolar pulse sum_{n=0}^{n_pulse-1} J(n) = 0 exactly -> rho returns to 0 identically at n = n_pulse!
    let mut pulse = vec![0.0_f64; n_pulse];
    for t in 0..n_pulse {
        let u = ((t as f64) + 0.5) / (n_pulse as f64);
        pulse[t] = (2.0 * PI * u).sin() * (PI * u).sin().powi(2);
    }
    let pulse_mean: f64 = pulse.iter().sum::<f64>() / (n_pulse as f64);
    for p in pulse.iter_mut() {
        *p -= pulse_mean;
    }

    let c0 = l / 2;
    // Smooth localized Gaussian dipole spatial envelope (sigma = 0.85 sites, radius <= 1)
    // to cleanly suppress unphysical zone-corner k ~ pi dispersive modes while staying compact.
    let mut src_weights = Vec::new();
    let mut w_sum = 0.0;
    for dz in -1isize..=1 {
        for dy in -1isize..=1 {
            for dx in -1isize..=1 {
                let r2 = (dx * dx + dy * dy + dz * dz) as f64;
                let w = (-r2 / (2.0 * 0.85 * 0.85)).exp();
                src_weights.push((
                    idx3(
                        (c0 as isize + dx) as usize,
                        (c0 as isize + dy) as usize,
                        (c0 as isize + dz) as usize,
                        l,
                    ),
                    w,
                ));
                w_sum += w;
            }
        }
    }
    for pair in src_weights.iter_mut() {
        pair.1 /= w_sum;
    }

    let mut e = [vec![0.0; n3], vec![0.0; n3], vec![0.0; n3]];
    let mut b = [vec![0.0; n3], vec![0.0; n3], vec![0.0; n3]];
    let mut rho = vec![0.0; n3];

    let mut gauss_max_err = 0.0_f64;
    let mut bianchi_max_err = 0.0_f64;
    let mut symp_energy_ref: Option<f64> = None;
    let mut poynting_energy_err = 0.0_f64;

    // Track Parseval pulse-integrated transverse amplitude A_rad(r) = sqrt(int dt <|E_perp|^2>_shell)
    // and time-integrated outward Poynting energy W(r) = int dt oint (E x B) . r_hat dA across concentric shells.
    let r_shells: Vec<usize> = if smoke { vec![2, 3, 4] } else { vec![2, 3, 4, 5] };
    let mut shell_int_e2 = vec![0.0_f64; r_shells.len()];
    let mut shell_int_flux = vec![0.0_f64; r_shells.len()];

    // Precompute shell membership (width +-0.45 around integer radius r)
    let mut shell_sites: Vec<Vec<(usize, [f64; 3])>> = vec![Vec::new(); r_shells.len()];
    for z in 0..l {
        let dz = (z as f64) - (c0 as f64);
        for y in 0..l {
            let dy = (y as f64) - (c0 as f64);
            for x in 0..l {
                let dx = (x as f64) - (c0 as f64);
                let dist = (dx * dx + dy * dy + dz * dz).sqrt();
                if dist < 1e-9 {
                    continue;
                }
                let r_hat = [dx / dist, dy / dist, dz / dist];
                for (si, &rs) in r_shells.iter().enumerate() {
                    if (dist - (rs as f64)).abs() <= 0.45 {
                        shell_sites[si].push((idx3(x, y, z, l), r_hat));
                    }
                }
            }
        }
    }

    for step in 0..n_steps {
        let b_prev = b.clone();
        // B(n + 1/2) = B(n - 1/2) - dt * curl_+^{D4}(E(n))
        let ce = curl_d4(&e, true, l, alpha_d4);
        for comp in 0..3 {
            for i in 0..n3 {
                b[comp][i] -= dt * ce[comp][i];
            }
        }
        // Check Bianchi: div_+^{D4}(B) = 0
        let db = div_d4(&b, true, l, alpha_d4);
        for &v in &db {
            if v.abs() > bianchi_max_err {
                bianchi_max_err = v.abs();
            }
        }

        // Source-free symplectic energy invariant (1/2) sum (|E(n)|^2 + B(n-1/2) . B(n+1/2))
        if step >= n_pulse + 1 {
            let mut en = 0.0;
            for comp in 0..3 {
                for i in 0..n3 {
                    en += 0.5 * (e[comp][i] * e[comp][i] + b_prev[comp][i] * b[comp][i]);
                }
            }
            if let Some(ref_e) = symp_energy_ref {
                let rel = (en - ref_e).abs() / ref_e.max(1e-15);
                if rel > poynting_energy_err {
                    poynting_energy_err = rel;
                }
            } else {
                symp_energy_ref = Some(en);
            }
        }

        // Measure shell radiative amplitude & outward Poynting flux using time-centered B_mid = (B_prev + B)/2
        // Per-shell causal window: stop before the first periodic image from distance L - r arrives!
        let t_now = (step as f64) * dt;
        for (si, sites) in shell_sites.iter().enumerate() {
            let r_f = r_shells[si] as f64;
            if t_now >= (l as f64) - r_f - 0.5 {
                continue;
            }
            let mut e2_sum = 0.0;
            let mut flux_sum = 0.0;
            for &(idx, r_hat) in sites {
                let ex = e[0][idx];
                let ey = e[1][idx];
                let ez = e[2][idx];
                let bx = 0.5 * (b_prev[0][idx] + b[0][idx]);
                let by = 0.5 * (b_prev[1][idx] + b[1][idx]);
                let bz = 0.5 * (b_prev[2][idx] + b[2][idx]);
                // Transverse electric component E_perp = E - (E . r_hat) r_hat
                let er = ex * r_hat[0] + ey * r_hat[1] + ez * r_hat[2];
                let etx = ex - er * r_hat[0];
                let ety = ey - er * r_hat[1];
                let etz = ez - er * r_hat[2];
                e2_sum += etx * etx + ety * ety + etz * etz;
                // Poynting vector S = E x B
                let sx = ey * bz - ez * by;
                let sy = ez * bx - ex * bz;
                let sz = ex * by - ey * bx;
                flux_sum += sx * r_hat[0] + sy * r_hat[1] + sz * r_hat[2];
            }
            shell_int_e2[si] += dt * (e2_sum / (sites.len() as f64));
            let d_area = (4.0 * PI * r_f * r_f) / (sites.len() as f64);
            shell_int_flux[si] += dt * flux_sum * d_area;
        }

        // Dipole current J(n + 1/2)
        let mut j_cur = [vec![0.0; n3], vec![0.0; n3], vec![0.0; n3]];
        if step < n_pulse {
            for &(sidx, sw) in &src_weights {
                j_cur[2][sidx] = pulse[step] * sw;
            }
        }

        // E(n + 1) = E(n) + dt * (curl_-^{D4}(B(n + 1/2)) - J(n + 1/2))
        // rho(n + 1) = rho(n) - dt * div_-^{D4}(J(n + 1/2))
        let cb = curl_d4(&b, false, l, alpha_d4);
        let dj = div_d4(&j_cur, false, l, alpha_d4);
        for comp in 0..3 {
            for i in 0..n3 {
                e[comp][i] += dt * (cb[comp][i] - j_cur[comp][i]);
            }
        }
        for i in 0..n3 {
            rho[i] -= dt * dj[i];
        }

        // Check Gauss law: div_-^{D4}(E) - rho = 0
        let de = div_d4(&e, false, l, alpha_d4);
        for i in 0..n3 {
            let err = (de[i] - rho[i]).abs();
            if err > gauss_max_err {
                gauss_max_err = err;
            }
        }
    }

    // After bipolar pulse finishes, rho = 0 identically, so compute exact Fourier transversality!
    let (transversality_max_err, proca_long_ratio_maxwell) =
        compute_longitudinal_fraction(&e, l, alpha_d4);

    // Build radiative shell profile and far-field 1/r slope
    let mut radiative_shell_profile = Vec::with_capacity(r_shells.len());
    let mut rad_rs = Vec::with_capacity(r_shells.len());
    let mut rad_es = Vec::with_capacity(r_shells.len());
    for (si, &rs) in r_shells.iter().enumerate() {
        let rf = rs as f64;
        let a_rad = shell_int_e2[si].sqrt();
        radiative_shell_profile.push(ShellRow {
            r: rf,
            e_rms: a_rad,
            r_times_e_rms: rf * a_rad,
            poynting_flux: shell_int_flux[si],
        });
        rad_rs.push(rf);
        rad_es.push(a_rad);
    }
    let radiative_far_field_slope = fit_log_log_slope(&rad_rs, &rad_es);

    // 2. Two orthogonal transverse helicity polarization modes & live speed on k = (2pi/L)(1, 1, 1)
    let k_diag_val = 2.0 * PI / (l as f64);
    let k_diag = [k_diag_val, k_diag_val, k_diag_val];
    let kap_diag = kappa_d4_minus(k_diag, alpha_d4);
    // Notice kap_diag[0] == kap_diag[1] == kap_diag[2] by symmetry, so real transverse polarizations
    // e1 = (1, -1, 0)/sqrt(2), e2 = (1, 1, -2)/sqrt(6) are EXACTLY orthogonal to kap_diag!
    let e1 = [1.0 / SQRT_2, -1.0 / SQRT_2, 0.0];
    let e2 = [
        1.0 / 6.0_f64.sqrt(),
        1.0 / 6.0_f64.sqrt(),
        -2.0 / 6.0_f64.sqrt(),
    ];
    let helicity_orthogonality_err = (e1[0] * e2[0] + e1[1] * e2[1] + e1[2] * e2[2])
        .abs()
        .max(
            (kap_diag[0].scale(e1[0])
                .add(kap_diag[1].scale(e1[1]))
                .add(kap_diag[2].scale(e1[2])))
            .norm_sq()
            .sqrt(),
        )
        .max(
            (kap_diag[0].scale(e2[0])
                .add(kap_diag[1].scale(e2[1]))
                .add(kap_diag[2].scale(e2[2])))
            .norm_sq()
            .sqrt(),
        );

    let measure_helicity_speed = |pol: [f64; 3]| -> f64 {
        let mut ef = [vec![0.0; n3], vec![0.0; n3], vec![0.0; n3]];
        let mut bf = [vec![0.0; n3], vec![0.0; n3], vec![0.0; n3]];
        // Standing transverse plane wave: E(x, 0) = pol * cos(k . x), B(x, -dt/2) = +(dt/2) curl_+(E(0))
        for z in 0..l {
            for y in 0..l {
                for x in 0..l {
                    let ph = k_diag[0] * (x as f64) + k_diag[1] * (y as f64) + k_diag[2] * (z as f64);
                    let i = idx3(x, y, z, l);
                    for c in 0..3 {
                        ef[c][i] = pol[c] * ph.cos();
                    }
                }
            }
        }
        let ce0 = curl_d4(&ef, true, l, alpha_d4);
        for c in 0..3 {
            for i in 0..n3 {
                bf[c][i] = 0.5 * dt * ce0[c][i];
            }
        }
        // Step 1 tick: E(dt) = cos(omega * dt) * E(0) identically -> extract exact omega!
        let ce = curl_d4(&ef, true, l, alpha_d4);
        for c in 0..3 {
            for i in 0..n3 {
                bf[c][i] -= dt * ce[c][i];
            }
        }
        let cb = curl_d4(&bf, false, l, alpha_d4);
        let mut num = 0.0;
        let mut den = 0.0;
        for c in 0..3 {
            for i in 0..n3 {
                let e_next = ef[c][i] + dt * cb[c][i];
                num += ef[c][i] * e_next;
                den += ef[c][i] * ef[c][i];
            }
        }
        let cos_wdt = (num / den).clamp(-1.0, 1.0);
        let omega = cos_wdt.acos() / dt;
        let kmag = (k_diag[0] * k_diag[0] + k_diag[1] * k_diag[1] + k_diag[2] * k_diag[2]).sqrt();
        omega / kmag
    };
    let helicity_1_speed = measure_helicity_speed(e1);
    let helicity_2_speed = measure_helicity_speed(e2);

    // 3. Axial (1,0,0) vs diagonal (1,1,1) propagation speed at matched |k| = pi / 6 (D4 vs cubic Yee)
    let k_test = PI / 6.0;
    let d4_speed_axial_100 = dispersion_phase_speed([1.0, 0.0, 0.0], k_test, alpha_d4, dt);
    let d4_speed_diag_111 = dispersion_phase_speed([1.0, 1.0, 1.0], k_test, alpha_d4, dt);
    let d4_anisotropy_split = (d4_speed_diag_111 - d4_speed_axial_100).abs();

    let cubic_yee_speed_axial_100 = dispersion_phase_speed([1.0, 0.0, 0.0], k_test, 0.0, dt);
    let cubic_yee_speed_diag_111 = dispersion_phase_speed([1.0, 1.0, 1.0], k_test, 0.0, dt);
    let cubic_yee_anisotropy_split = (cubic_yee_speed_diag_111 - cubic_yee_speed_axial_100).abs();
    let d4_vs_cubic_anisotropy_improvement =
        cubic_yee_anisotropy_split / d4_anisotropy_split.max(1e-15);

    // 4. Static 1/r^2 Coulomb near-field solution: solve div_-^{D4}(E) = rho on L^3 periodic grid
    let mut rho_stat = vec![-1.0 / (n3 as f64); n3];
    rho_stat[idx3(0, 0, 0, l)] += 1.0;
    let mut rho_k: Vec<C64> = rho_stat.iter().map(|&v| C64::new(v, 0.0)).collect();
    fft3d(&mut rho_k, l, false);

    let mut e_stat_k = [
        vec![C64::ZERO; n3],
        vec![C64::ZERO; n3],
        vec![C64::ZERO; n3],
    ];
    for z in 0..l {
        let kz = 2.0 * PI * (if z < l / 2 { z as f64 } else { (z as isize - l as isize) as f64 }) / (l as f64);
        for y in 0..l {
            let ky = 2.0 * PI * (if y < l / 2 { y as f64 } else { (y as isize - l as isize) as f64 }) / (l as f64);
            for x in 0..l {
                if x == 0 && y == 0 && z == 0 {
                    continue;
                }
                let kx = 2.0 * PI * (if x < l / 2 { x as f64 } else { (x as isize - l as isize) as f64 }) / (l as f64);
                let i = idx3(x, y, z, l);
                let kap = kappa_d4_minus([kx, ky, kz], alpha_d4);
                let kap_sq = kap[0].norm_sq() + kap[1].norm_sq() + kap[2].norm_sq();
                // div_-^{D4}(E)_k = sum_c kap[c] * E_k[c] = rho_k -> E_k[c] = conj(kap[c]) * rho_k / |kap|^2
                for c in 0..3 {
                    let kc = C64::new(kap[c].re, -kap[c].im);
                    e_stat_k[c][i] = kc.mul(rho_k[i]).scale(1.0 / kap_sq);
                }
            }
        }
    }
    for c in 0..3 {
        fft3d(&mut e_stat_k[c], l, true);
    }
    let e_stat = [
        e_stat_k[0].iter().map(|c| c.re).collect::<Vec<f64>>(),
        e_stat_k[1].iter().map(|c| c.re).collect::<Vec<f64>>(),
        e_stat_k[2].iter().map(|c| c.re).collect::<Vec<f64>>(),
    ];
    let de_stat = div_d4(&e_stat, false, l, alpha_d4);
    let mut coulomb_static_gauss_err = 0.0_f64;
    for i in 0..n3 {
        let err = (de_stat[i] - rho_stat[i]).abs();
        if err > coulomb_static_gauss_err {
            coulomb_static_gauss_err = err;
        }
    }
    // Staggered E_x(r, 0, 0) sits at midpoint distance r_mid = r + 0.5 from charge at (0,0,0)
    let r_coul_max = if smoke { 3usize } else { 4usize };
    let mut coulomb_radial_profile = Vec::new();
    let mut cr_rs = Vec::new();
    let mut cr_es = Vec::new();
    for r in 1..=r_coul_max {
        let r_mid = (r as f64) + 0.5;
        let emag = e_stat[0][idx3(r, 0, 0, l)].abs();
        coulomb_radial_profile.push(CoulombRow {
            r: r_mid,
            e_mag: emag,
            r2_times_e: r_mid * r_mid * emag,
        });
        cr_rs.push(r_mid);
        cr_es.push(emag);
    }
    let coulomb_near_field_slope = fit_log_log_slope(&cr_rs, &cr_es);

    // 5. Explicit Negative Control: Massive Proca (m_gamma = 0.35 > 0) driven by exact same dipole!
    // Exact Euler-Lagrange leapfrog:
    //   A_0(n)       = (rho(n) - div_-^{D4}(E(n))) / m_gamma^2
    //   A(n + 1/2)   = A(n - 1/2) + dt * (-E(n) - grad_+^{D4}(A_0(n)))
    //   B(n + 1/2)   = curl_+^{D4}(A(n + 1/2))
    //   E(n + 1)     = E(n) + dt * (curl_-^{D4}(B(n + 1/2)) + m_gamma^2 A(n + 1/2) - J(n + 1/2))
    //   rho(n + 1)   = rho(n) - dt * div_-^{D4}(J(n + 1/2))
    let m_gamma = 0.35_f64;
    let m2 = m_gamma * m_gamma;
    let mut ap = [vec![0.0; n3], vec![0.0; n3], vec![0.0; n3]];
    let mut ep = [vec![0.0; n3], vec![0.0; n3], vec![0.0; n3]];
    let mut rhop = vec![0.0; n3];

    for step in 0..n_steps {
        let dep = div_d4(&ep, false, l, alpha_d4);
        let a0: Vec<f64> = (0..n3).map(|i| (rhop[i] - dep[i]) / m2).collect();
        let ga0 = grad_d4(&a0, true, l, alpha_d4);
        for c in 0..3 {
            for i in 0..n3 {
                ap[c][i] += dt * (-ep[c][i] - ga0[c][i]);
            }
        }
        let bp = curl_d4(&ap, true, l, alpha_d4);
        let cbp = curl_d4(&bp, false, l, alpha_d4);

        let mut j_cur = [vec![0.0; n3], vec![0.0; n3], vec![0.0; n3]];
        if step < n_pulse {
            for &(sidx, sw) in &src_weights {
                j_cur[2][sidx] = pulse[step] * sw;
            }
        }
        let dj = div_d4(&j_cur, false, l, alpha_d4);
        for c in 0..3 {
            for i in 0..n3 {
                ep[c][i] += dt * (cbp[c][i] + m2 * ap[c][i] - j_cur[c][i]);
            }
        }
        for i in 0..n3 {
            rhop[i] -= dt * dj[i];
        }
    }
    let (_, proca_long_ratio_proca) = compute_longitudinal_fraction(&ep, l, alpha_d4);

    // Group velocity comparison at fundamental axial mode k1 = 2 pi / L
    let k1 = 2.0 * PI / (l as f64);
    let dk = 1e-4;
    let omega_m = |km: f64, mass: f64| -> f64 {
        let kap = kappa_d4_minus([km, 0.0, 0.0], alpha_d4);
        let ks = kap[0].norm_sq() + mass * mass;
        (2.0 / dt) * (0.5 * dt * ks.sqrt()).asin()
    };
    let proca_vg_maxwell = (omega_m(k1 + dk, 0.0) - omega_m(k1 - dk, 0.0)) / (2.0 * dk);
    let proca_vg_proca = (omega_m(k1 + dk, m_gamma) - omega_m(k1 - dk, m_gamma)) / (2.0 * dk);
    let proca_subluminal_gap = proca_vg_maxwell - proca_vg_proca;

    Maxwell3p1dResult {
        grid_l: l,
        dt,
        n_steps,
        gauss_law_max_err: gauss_max_err,
        bianchi_max_err,
        transversality_max_err,
        helicity_orthogonality_err,
        helicity_1_speed,
        helicity_2_speed,
        d4_speed_axial_100,
        d4_speed_diag_111,
        d4_anisotropy_split,
        cubic_yee_speed_axial_100,
        cubic_yee_speed_diag_111,
        cubic_yee_anisotropy_split,
        d4_vs_cubic_anisotropy_improvement,
        coulomb_static_gauss_err,
        coulomb_near_field_slope,
        coulomb_radial_profile,
        radiative_far_field_slope,
        radiative_shell_profile,
        poynting_energy_conservation_err: poynting_energy_err,
        proca_m_gamma: m_gamma,
        proca_long_ratio_maxwell,
        proca_long_ratio_proca,
        proca_vg_maxwell,
        proca_vg_proca,
        proca_subluminal_gap,
    }
}

struct PwDimRow {
    two_j_max: usize,
    j_max: f64,
    dim_link: usize,
    closed_form_dim: usize,
}

struct PwConvRow {
    j_max: f64,
    dim_link: usize,
    plaq1_val: f64,
    plaq1_err: f64,
    plaq2_val: f64,
    plaq2_err: f64,
    cv1_val: f64,
    cv2_val: f64,
}

struct Part3Result {
    pw_dims: Vec<PwDimRow>,
    char_ortho_max_err: f64,
    conv_beta_3: Vec<PwConvRow>,
    conv_beta_6: Vec<PwConvRow>,
    jmax_half_trunc_err_b6: f64,
    smooth_cv_max_second_diff: f64,
    d27_mf_plaq_jump: f64,
    su2_smooth_plaq_delta: f64,
    sub_2t_plaq_b6: f64,
    sub_2t_freezing_err_b6: f64,
    maxwell: Maxwell3p1dResult,
}

fn run_part_3(smoke: bool) -> Part3Result {
    let two_j_list = [1usize, 2, 3, 4, 6, 8, 12, 16];
    let mut pw_dims = Vec::with_capacity(two_j_list.len());
    for &m in &two_j_list {
        let mut dim_sum = 0usize;
        for k in 0..=m {
            dim_sum += (k + 1) * (k + 1);
        }
        let closed = (m + 1) * (m + 2) * (2 * m + 3) / 6;
        pw_dims.push(PwDimRow {
            two_j_max: m,
            j_max: 0.5 * (m as f64),
            dim_link: dim_sum,
            closed_form_dim: closed,
        });
    }

    let char_ortho_max_err = character_orthogonality_err(8);

    let (_, h1_b3, _) = single_plaq_haar(3.0);
    let (_, h2_b3, _) = two_plaq_haar(3.0);
    let (_, h1_b6, _) = single_plaq_haar(6.0);
    let (_, h2_b6, _) = two_plaq_haar(6.0);

    let mut conv_beta_3 = Vec::with_capacity(two_j_list.len());
    let mut conv_beta_6 = Vec::with_capacity(two_j_list.len());
    for (idx, &m) in two_j_list.iter().enumerate() {
        let (_, p1_3, cv1_3) = single_plaq_truncated(3.0, m);
        let (_, p2_3, cv2_3) = two_plaq_truncated(3.0, m);
        conv_beta_3.push(PwConvRow {
            j_max: 0.5 * (m as f64),
            dim_link: pw_dims[idx].dim_link,
            plaq1_val: p1_3,
            plaq1_err: (p1_3 - h1_b3).abs(),
            plaq2_val: p2_3,
            plaq2_err: (p2_3 - h2_b3).abs(),
            cv1_val: cv1_3,
            cv2_val: cv2_3,
        });

        let (_, p1_6, cv1_6) = single_plaq_truncated(6.0, m);
        let (_, p2_6, cv2_6) = two_plaq_truncated(6.0, m);
        conv_beta_6.push(PwConvRow {
            j_max: 0.5 * (m as f64),
            dim_link: pw_dims[idx].dim_link,
            plaq1_val: p1_6,
            plaq1_err: (p1_6 - h1_b6).abs(),
            plaq2_val: p2_6,
            plaq2_err: (p2_6 - h2_b6).abs(),
            cv1_val: cv1_6,
            cv2_val: cv2_6,
        });
    }

    let jmax_half_trunc_err_b6 = conv_beta_6[0].plaq1_err;

    // Smoothness audit of C_v(beta; j_max = 6) across beta in [0.5, 6.0] step 0.25
    let mut cvs = Vec::new();
    for k in 2..=24 {
        let beta = 0.25 * (k as f64);
        let (_, _, cv) = single_plaq_truncated(beta, 12);
        cvs.push(cv);
    }
    let mut max_d2 = 0.0_f64;
    for i in 1..(cvs.len() - 1) {
        let d2 = (cvs[i + 1] - 2.0 * cvs[i] + cvs[i - 1]).abs();
        if d2 > max_d2 {
            max_d2 = d2;
        }
    }

    let (d27_mf_plaq_jump, su2_smooth_plaq_delta, sub_2t_plaq_b6, sub_2t_freezing_err_b6) =
        delta27_and_2t_freezing_contrast();

    let maxwell = run_maxwell_3p1d(smoke);

    Part3Result {
        pw_dims,
        char_ortho_max_err,
        conv_beta_3,
        conv_beta_6,
        jmax_half_trunc_err_b6,
        smooth_cv_max_second_diff: max_d2,
        d27_mf_plaq_jump,
        su2_smooth_plaq_delta,
        sub_2t_plaq_b6,
        sub_2t_freezing_err_b6,
        maxwell,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

fn f_num(x: f64) -> String {
    if x == 0.0 {
        "0.0".to_string()
    } else if x.abs() >= 1e-4 && x.abs() < 1e7 {
        format!("{:.15}", x)
    } else {
        format!("{:.15e}", x)
    }
}

fn build_json(mode: &str, wall_ms: f64, p1: &Part1Result, p2: &Part2Result, p3: &Part3Result) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    s.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));

    // Part 1
    s.push_str("  \"part_1_coupled_rg_lorentz_flow\": {\n");
    s.push_str(&format!("    \"m_pl_gev\": {},\n", f_num(M_PL_GEV)));
    s.push_str(&format!("    \"m_z_gev\": {},\n", f_num(M_Z_GEV)));
    s.push_str(&format!("    \"t_ir\": {},\n", f_num(p1.t_ir)));
    s.push_str(&format!("    \"rk4_steps\": {},\n", p1.rk4_steps));
    s.push_str(&format!(
        "    \"sm_couplings_mz\": {{ \"g3\": {}, \"g2\": {}, \"g1\": {}, \"yt\": {}, \"alpha_s\": {}, \"alpha_em\": {} }},\n",
        f_num(p1.c_mz.g3), f_num(p1.c_mz.g2), f_num(p1.c_mz.g1), f_num(p1.c_mz.yt), f_num(ALPHA_S_MZ), f_num(ALPHA_EM_MZ)
    ));
    s.push_str(&format!(
        "    \"sm_couplings_mpl\": {{ \"g3\": {}, \"g2\": {}, \"g1\": {}, \"yt\": {} }},\n",
        f_num(p1.c_pl.g3), f_num(p1.c_pl.g2), f_num(p1.c_pl.g1), f_num(p1.c_pl.yt)
    ));
    s.push_str(&format!("    \"rk4_step_halving_max_err\": {},\n", f_num(p1.rk4_step_halving_max_err)));
    s.push_str(&format!("    \"ward_shift_null_max_err\": {},\n", f_num(p1.ward_shift_null_max_err)));
    s.push_str(&format!("    \"qed_gamma_mz\": {},\n", f_num(p1.qed_gamma_mz)));
    s.push_str(&format!("    \"qed_gamma_mpl\": {},\n", f_num(p1.qed_gamma_mpl)));
    s.push_str(&format!("    \"qed_ir_ratio\": {},\n", f_num(p1.qed_ir_ratio)));
    s.push_str(&format!("    \"qed_repulsive_ratio\": {},\n", f_num(p1.qed_repulsive_ratio)));
    s.push_str(&format!("    \"qcd_gamma_mz\": {},\n", f_num(p1.qcd_gamma_mz)));
    s.push_str(&format!("    \"qcd_gamma_mpl\": {},\n", f_num(p1.qcd_gamma_mpl)));
    s.push_str(&format!("    \"qcd_ir_ratio\": {},\n", f_num(p1.qcd_ir_ratio)));
    s.push_str(&format!("    \"qcd_repulsive_ratio\": {},\n", f_num(p1.qcd_repulsive_ratio)));
    s.push_str(&format!(
        "    \"sm_4species_eigenvalues_mz\": [{}, {}, {}, {}],\n",
        f_num(p1.sm_eigs_mz[0]), f_num(p1.sm_eigs_mz[1]), f_num(p1.sm_eigs_mz[2]), f_num(p1.sm_eigs_mz[3])
    ));
    s.push_str(&format!(
        "    \"sm_4species_eigenvalues_mpl\": [{}, {}, {}, {}],\n",
        f_num(p1.sm_eigs_mpl[0]), f_num(p1.sm_eigs_mpl[1]), f_num(p1.sm_eigs_mpl[2]), f_num(p1.sm_eigs_mpl[3])
    ));
    s.push_str(&format!(
        "    \"sm_4species_ir_ratios\": {{ \"cq_minus_cg\": {}, \"cl_minus_cgamma\": {}, \"cg_minus_cgamma\": {}, \"l2_norm_ratio\": {} }},\n",
        f_num(p1.sm_ir_cq_cg), f_num(p1.sm_ir_cl_cgamma), f_num(p1.sm_ir_cg_cgamma), f_num(p1.sm_ir_l2_ratio)
    ));
    s.push_str(&format!(
        "    \"sm_4species_repulsive_ratios\": {{ \"cq_minus_cg\": {}, \"cl_minus_cgamma\": {}, \"cg_minus_cgamma\": {}, \"l2_norm_ratio\": {} }},\n",
        f_num(p1.sm_rep_cq_cg), f_num(p1.sm_rep_cl_cgamma), f_num(p1.sm_rep_cg_cgamma), f_num(p1.sm_rep_l2_ratio)
    ));
    s.push_str(&format!("    \"crab_nebula_bound\": {},\n", f_num(CRAB_NEBULA_BOUND)));
    s.push_str(&format!("    \"uv_residual_needed_for_crab_bound\": {},\n", f_num(p1.uv_residual_needed_for_crab)));
    s.push_str("    \"pure_qed_alone_reaches_crab_from_o1\": false\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part_2_self_sync_and_moving_bound_states\": {\n");
    s.push_str("    \"sync_patches\": [\n");
    for (idx, r) in p2.sync_patches.iter().enumerate() {
        let comma = if idx + 1 < p2.sync_patches.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"label\": \"{}\", \"lx\": {}, \"ly\": {}, \"n_docks\": {}, \"coupling_k\": {}, \"steps\": {}, \"dt\": {}, \"r_sync_initial\": {}, \"r_sync_uncoupled_final\": {}, \"r_sync_coupled_final\": {}, \"v_pot_initial\": {}, \"v_pot_final\": {}, \"energy_balance_max_err\": {}, \"v_monotone_nonincreasing\": {}, \"h_iso24_uncoupled_drift_ratio\": {}, \"h_iso24_uncoupled_deflection_deg\": {}, \"h_iso24_coupled_drift_ratio\": {}, \"h_iso24_coupled_deflection_deg\": {} }}{}\n",
            r.label, r.lx, r.ly, r.n_docks, f_num(r.coupling_k), r.steps, f_num(r.dt),
            f_num(r.r_sync_initial), f_num(r.r_sync_uncoupled_final), f_num(r.r_sync_coupled_final),
            f_num(r.v_pot_initial), f_num(r.v_pot_final), f_num(r.energy_balance_max_err),
            r.v_monotone_nonincreasing,
            f_num(r.h_iso24_uncoupled_drift_ratio), f_num(r.h_iso24_uncoupled_deflection_deg),
            f_num(r.h_iso24_coupled_drift_ratio), f_num(r.h_iso24_coupled_deflection_deg),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"finite_temp_noise_sweep\": [\n");
    for (idx, r) in p2.noise_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.noise_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"sigma_tau\": {}, \"coupling_k\": {}, \"r_sync_steady\": {}, \"one_minus_r_sync\": {}, \"h_iso24_drift_ratio\": {}, \"h_iso24_deflection_deg\": {} }}{}\n",
            f_num(r.sigma_tau), f_num(r.coupling_k), f_num(r.r_sync_steady),
            f_num(r.one_minus_r_sync), f_num(r.h_iso24_drift_ratio), f_num(r.h_iso24_deflection_deg),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"noise_quad_scaling_r2\": {},\n", f_num(p2.noise_quad_r2)));
    s.push_str("    \"moving_bound_states\": {\n");
    s.push_str(&format!("      \"grid_l\": {},\n", p2.bound_grid_l));
    s.push_str(&format!("      \"constituent_mass\": {},\n", f_num(p2.bound_mass)));
    s.push_str(&format!("      \"binding_k\": {},\n", f_num(p2.bound_k)));
    s.push_str(&format!(
        "      \"direction_unit\": [{}, {}, {}],\n",
        f_num(p2.direction_unit[0]), f_num(p2.direction_unit[1]), f_num(p2.direction_unit[2])
    ));
    s.push_str("      \"rows\": [\n");
    for (idx, r) in p2.bound_rows.iter().enumerate() {
        let comma = if idx + 1 < p2.bound_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"v\": {}, \"gamma_exact\": {}, \"inv_gamma_exact\": {}, \"d4_l_par_ratio\": {}, \"d4_l_par_rel_err\": {}, \"d4_l_perp_ratio\": {}, \"d4_l_perp_rel_err\": {}, \"d4_t_int_ratio\": {}, \"d4_t_int_rel_err\": {}, \"d4_vg_speed\": {}, \"d4_vg_deflection_deg\": {}, \"d4_spacetime_area_err\": {}, \"z3_l_par_ratio\": {}, \"z3_l_par_rel_err\": {}, \"z3_l_perp_ratio\": {}, \"z3_l_perp_rel_err\": {}, \"z3_t_int_ratio\": {}, \"z3_t_int_rel_err\": {}, \"z3_vg_speed\": {}, \"z3_vg_deflection_deg\": {}, \"z3_spacetime_area_err\": {} }}{}\n",
            f_num(r.v), f_num(r.gamma_exact), f_num(r.inv_gamma_exact),
            f_num(r.d4_l_par_ratio), f_num(r.d4_l_par_rel_err),
            f_num(r.d4_l_perp_ratio), f_num(r.d4_l_perp_rel_err),
            f_num(r.d4_t_int_ratio), f_num(r.d4_t_int_rel_err),
            f_num(r.d4_vg_speed), f_num(r.d4_vg_deflection_deg), f_num(r.d4_spacetime_area_err),
            f_num(r.z3_l_par_ratio), f_num(r.z3_l_par_rel_err),
            f_num(r.z3_l_perp_ratio), f_num(r.z3_l_perp_rel_err),
            f_num(r.z3_t_int_ratio), f_num(r.z3_t_int_rel_err),
            f_num(r.z3_vg_speed), f_num(r.z3_vg_deflection_deg), f_num(r.z3_spacetime_area_err),
            comma
        ));
    }
    s.push_str("      ],\n");
    s.push_str(&format!("      \"d4_max_rel_err_over_z3_ratio\": {}\n", f_num(p2.d4_max_err_over_z3_ratio)));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part_3_finite_j_peter_weyl_and_3p1d_photons\": {\n");
    s.push_str("    \"peter_weyl_dims\": [\n");
    for (idx, r) in p3.pw_dims.iter().enumerate() {
        let comma = if idx + 1 < p3.pw_dims.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"two_j_max\": {}, \"j_max\": {}, \"dim_link\": {}, \"closed_form_dim\": {} }}{}\n",
            r.two_j_max, f_num(r.j_max), r.dim_link, r.closed_form_dim, comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"character_orthogonality_max_err\": {},\n", f_num(p3.char_ortho_max_err)));
    s.push_str("    \"jmax_convergence_at_beta_3\": [\n");
    for (idx, r) in p3.conv_beta_3.iter().enumerate() {
        let comma = if idx + 1 < p3.conv_beta_3.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"j_max\": {}, \"dim_link\": {}, \"plaq1_val\": {}, \"plaq1_err\": {}, \"plaq2_val\": {}, \"plaq2_err\": {}, \"cv1_val\": {}, \"cv2_val\": {} }}{}\n",
            f_num(r.j_max), r.dim_link, f_num(r.plaq1_val), f_num(r.plaq1_err),
            f_num(r.plaq2_val), f_num(r.plaq2_err), f_num(r.cv1_val), f_num(r.cv2_val), comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"jmax_convergence_at_beta_6\": [\n");
    for (idx, r) in p3.conv_beta_6.iter().enumerate() {
        let comma = if idx + 1 < p3.conv_beta_6.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"j_max\": {}, \"dim_link\": {}, \"plaq1_val\": {}, \"plaq1_err\": {}, \"plaq2_val\": {}, \"plaq2_err\": {}, \"cv1_val\": {}, \"cv2_val\": {} }}{}\n",
            f_num(r.j_max), r.dim_link, f_num(r.plaq1_val), f_num(r.plaq1_err),
            f_num(r.plaq2_val), f_num(r.plaq2_err), f_num(r.cv1_val), f_num(r.cv2_val), comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"jmax_half_truncation_ceiling_err_beta6\": {},\n", f_num(p3.jmax_half_trunc_err_b6)));
    s.push_str(&format!("    \"smooth_cv_max_second_diff\": {},\n", f_num(p3.smooth_cv_max_second_diff)));
    s.push_str(&format!(
        "    \"subgroup_freezing_contrast\": {{ \"delta27_beta_f\": 1.525, \"delta27_mf_plaq_jump\": {}, \"su2_smooth_plaq_delta\": {}, \"sub_2t_plaq_beta6\": {}, \"sub_2t_freezing_err_beta6\": {} }},\n",
        f_num(p3.d27_mf_plaq_jump), f_num(p3.su2_smooth_plaq_delta), f_num(p3.sub_2t_plaq_b6), f_num(p3.sub_2t_freezing_err_b6)
    ));

    let mx = &p3.maxwell;
    s.push_str("    \"maxwell_3p1d_photons\": {\n");
    s.push_str(&format!("      \"grid_l\": {},\n", mx.grid_l));
    s.push_str(&format!("      \"dt\": {},\n", f_num(mx.dt)));
    s.push_str(&format!("      \"n_steps\": {},\n", mx.n_steps));
    s.push_str(&format!("      \"gauss_law_max_err\": {},\n", f_num(mx.gauss_law_max_err)));
    s.push_str(&format!("      \"bianchi_max_err\": {},\n", f_num(mx.bianchi_max_err)));
    s.push_str(&format!("      \"transversality_max_err\": {},\n", f_num(mx.transversality_max_err)));
    s.push_str(&format!("      \"helicity_orthogonality_err\": {},\n", f_num(mx.helicity_orthogonality_err)));
    s.push_str(&format!("      \"helicity_1_speed\": {},\n", f_num(mx.helicity_1_speed)));
    s.push_str(&format!("      \"helicity_2_speed\": {},\n", f_num(mx.helicity_2_speed)));
    s.push_str(&format!("      \"d4_speed_axial_100\": {},\n", f_num(mx.d4_speed_axial_100)));
    s.push_str(&format!("      \"d4_speed_diag_111\": {},\n", f_num(mx.d4_speed_diag_111)));
    s.push_str(&format!("      \"d4_anisotropy_split\": {},\n", f_num(mx.d4_anisotropy_split)));
    s.push_str(&format!("      \"cubic_yee_speed_axial_100\": {},\n", f_num(mx.cubic_yee_speed_axial_100)));
    s.push_str(&format!("      \"cubic_yee_speed_diag_111\": {},\n", f_num(mx.cubic_yee_speed_diag_111)));
    s.push_str(&format!("      \"cubic_yee_anisotropy_split\": {},\n", f_num(mx.cubic_yee_anisotropy_split)));
    s.push_str(&format!("      \"d4_vs_cubic_anisotropy_improvement\": {},\n", f_num(mx.d4_vs_cubic_anisotropy_improvement)));
    s.push_str(&format!("      \"coulomb_static_gauss_err\": {},\n", f_num(mx.coulomb_static_gauss_err)));
    s.push_str(&format!("      \"coulomb_near_field_slope\": {},\n", f_num(mx.coulomb_near_field_slope)));
    s.push_str("      \"coulomb_radial_profile\": [\n");
    for (idx, r) in mx.coulomb_radial_profile.iter().enumerate() {
        let comma = if idx + 1 < mx.coulomb_radial_profile.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"r\": {}, \"e_mag\": {}, \"r2_times_e\": {} }}{}\n",
            f_num(r.r), f_num(r.e_mag), f_num(r.r2_times_e), comma
        ));
    }
    s.push_str("      ],\n");
    s.push_str(&format!("      \"radiative_far_field_slope\": {},\n", f_num(mx.radiative_far_field_slope)));
    s.push_str("      \"radiative_shell_profile\": [\n");
    for (idx, r) in mx.radiative_shell_profile.iter().enumerate() {
        let comma = if idx + 1 < mx.radiative_shell_profile.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"r\": {}, \"e_rms\": {}, \"r_times_e_rms\": {}, \"poynting_flux\": {} }}{}\n",
            f_num(r.r), f_num(r.e_rms), f_num(r.r_times_e_rms), f_num(r.poynting_flux), comma
        ));
    }
    s.push_str("      ],\n");
    s.push_str(&format!("      \"poynting_energy_conservation_err\": {},\n", f_num(mx.poynting_energy_conservation_err)));
    s.push_str(&format!(
        "      \"proca_control\": {{ \"m_gamma\": {}, \"longitudinal_ratio_maxwell\": {}, \"longitudinal_ratio_proca\": {}, \"group_speed_maxwell\": {}, \"group_speed_proca\": {}, \"subluminal_gap\": {} }}\n",
        f_num(mx.proca_m_gamma), f_num(mx.proca_long_ratio_maxwell), f_num(mx.proca_long_ratio_proca),
        f_num(mx.proca_vg_maxwell), f_num(mx.proca_vg_proca), f_num(mx.proca_subluminal_gap)
    ));
    s.push_str("    }\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mode = if smoke { "smoke" } else { "full" };
    let t0 = Instant::now();

    let p1 = run_part_1();
    let p2 = run_part_2(smoke);
    let p3 = run_part_3(smoke);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = build_json(mode, wall_ms, &p1, &p2, &p3);

    let out_name = if smoke {
        "results-smoke.json"
    } else {
        "results-full.json"
    };
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let out_path = manifest_dir.join(out_name);
    fs::write(&out_path, &json).expect("failed to write results JSON");

    println!(
        "lorentz-rg-finite-link-rust [mode={}, wall={:.1} ms] -> {}",
        mode,
        wall_ms,
        out_path.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_rg_contraction_ward_and_repulsive_control() {
        let p1 = run_part_1();
        assert!(p1.rk4_step_halving_max_err < 1e-11);
        assert!(p1.ward_shift_null_max_err < 1e-15);
        assert!(p1.qed_ir_ratio > 0.70 && p1.qed_ir_ratio < 0.95);
        assert!(p1.qcd_ir_ratio > 0.08 && p1.qcd_ir_ratio < 0.40);
        assert!(p1.qed_repulsive_ratio > 1.10);
        assert!(p1.qcd_repulsive_ratio > 2.50);
        assert!(p1.sm_eigs_mz[0].abs() < 1e-15);
        assert!(p1.sm_eigs_mz[1] > 0.0 && p1.sm_eigs_mz[2] > 0.0 && p1.sm_eigs_mz[3] > 0.0);
        assert!(p1.sm_ir_l2_ratio < 1.0 && p1.sm_rep_l2_ratio > 1.5);
    }

    #[test]
    fn test_part2_self_sync_and_task2_h_iso24_restoration() {
        let p2 = run_part_2(true);
        let bij = &p2.sync_patches[1];
        assert_eq!(bij.n_docks, 24);
        assert!(bij.r_sync_initial < 1e-12);
        assert!(bij.r_sync_uncoupled_final < 1e-12);
        assert!(bij.r_sync_coupled_final > 0.9999);
        assert!(bij.v_monotone_nonincreasing);
        assert!(bij.energy_balance_max_err < 1e-6);
        assert!((bij.h_iso24_uncoupled_drift_ratio - 0.2254).abs() < 0.01);
        assert!(bij.h_iso24_coupled_drift_ratio > 0.999);
        assert!(bij.h_iso24_coupled_deflection_deg < 0.01);
        assert!(p2.noise_quad_r2 > 0.99);
    }

    #[test]
    fn test_part2_off_axis_moving_bound_state_d4_beats_z3() {
        let p2 = run_part_2(true);
        let v70 = p2.bound_rows.last().unwrap();
        assert!((v70.v - 0.70).abs() < 1e-12);
        assert!(v70.d4_l_par_rel_err < v70.z3_l_par_rel_err);
        assert!(v70.d4_t_int_rel_err < v70.z3_t_int_rel_err);
        assert!(v70.d4_vg_deflection_deg < v70.z3_vg_deflection_deg);
        assert!(p2.d4_max_err_over_z3_ratio < 0.60);
    }

    #[test]
    fn test_part3_peter_weyl_dim_and_exponential_convergence() {
        let p3 = run_part_3(true);
        for row in &p3.pw_dims {
            assert_eq!(row.dim_link, row.closed_form_dim);
        }
        assert_eq!(p3.pw_dims[0].dim_link, 5);
        assert_eq!(p3.pw_dims[1].dim_link, 14);
        assert_eq!(p3.pw_dims[2].dim_link, 30);
        assert_eq!(p3.pw_dims[3].dim_link, 55);
        assert_eq!(p3.pw_dims[4].dim_link, 140);
        assert!(p3.char_ortho_max_err < 1e-13);
        assert!(p3.jmax_half_trunc_err_b6 > 0.30);
        assert!(p3.conv_beta_3[5].plaq1_err < 2e-8);
        assert!(p3.conv_beta_3[6].plaq1_err < 1e-13);
        assert!(p3.conv_beta_6[6].plaq1_err < 1e-9);
        assert!(p3.conv_beta_6[7].plaq1_err < 1e-13);
        assert!(p3.d27_mf_plaq_jump > 0.5);
    }

    #[test]
    fn test_part3_maxwell_3p1d_gauss_bianchi_transverse_and_proca() {
        let mx = run_maxwell_3p1d(false);
        assert!(mx.gauss_law_max_err < 1e-13);
        assert!(mx.bianchi_max_err < 1e-13);
        assert!(mx.transversality_max_err < 1e-12);
        assert!(mx.helicity_orthogonality_err < 1e-14);
        assert!((mx.helicity_1_speed - 1.0).abs() < 0.015);
        assert!((mx.helicity_2_speed - 1.0).abs() < 0.015);
        assert!((mx.d4_speed_axial_100 - 1.0).abs() < 0.015);
        assert!((mx.d4_speed_diag_111 - 1.0).abs() < 0.015);
        assert!(mx.d4_vs_cubic_anisotropy_improvement > 50.0);
        assert!(mx.coulomb_static_gauss_err < 1e-13);
        assert!(mx.coulomb_near_field_slope < -1.8 && mx.coulomb_near_field_slope > -2.2);
        assert!(mx.radiative_far_field_slope < -0.85 && mx.radiative_far_field_slope > -1.15);
        assert!(mx.poynting_energy_conservation_err < 1e-12);
        assert!(mx.proca_long_ratio_maxwell < 1e-12);
        assert!(mx.proca_long_ratio_proca > 0.04);
        assert!(mx.proca_subluminal_gap > 0.15);
    }

    #[test]
    fn test_fft3d_roundtrip_12_16_24() {
        for &l in &[12usize, 16, 24] {
            let n3 = l * l * l;
            let mut a = Vec::with_capacity(n3);
            for i in 0..n3 {
                a.push(C64::new(((i * 7 + 3) % 19) as f64 / 19.0, ((i * 5 + 1) % 13) as f64 / 13.0));
            }
            let orig = a.clone();
            fft3d(&mut a, l, false);
            fft3d(&mut a, l, true);
            let mut max_err = 0.0_f64;
            for i in 0..n3 {
                max_err = max_err.max((a[i].re - orig[i].re).abs()).max((a[i].im - orig[i].im).abs());
            }
            assert!(max_err < 1e-13, "FFT roundtrip failed for L={}: err={}", l, max_err);
        }
    }
}
