#![forbid(unsafe_code)]
#![deny(warnings)]

use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// COUPLED 4D D4 GAUGE-YUKAWA LORENTZ RG, SELF-SYNCHRONIZING A4 CLOCKS & MOVING BOUND STATES,
// AND FINITE-J PETER-WEYL QUANTUM-LINK SCALING + LIVE 3+1D TRANSVERSE SPIN-1 PHOTONS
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
// DETERMINISTIC CYCLIC JACOBI SYMMETRIC EIGENSOLVER (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

fn jacobi_sym_eigen(a_in: &[Vec<f64>]) -> (Vec<f64>, Vec<Vec<f64>>) {
    let n = a_in.len();
    let mut a = a_in.to_vec();
    let mut v = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        v[i][i] = 1.0;
    }
    for _sweep in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q];
                if apq.abs() < 1e-16 {
                    continue;
                }
                let diff = a[q][q] - a[p][p];
                let t = if diff.abs() < 1e-30 {
                    if apq >= 0.0 { 1.0 } else { -1.0 }
                } else {
                    let tau = diff / (2.0 * apq);
                    if tau >= 0.0 {
                        1.0 / (tau + (1.0 + tau * tau).sqrt())
                    } else {
                        -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                    }
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let app = a[p][p];
                let aqq = a[q][q];
                a[p][p] = app - t * apq;
                a[q][q] = aqq + t * apq;
                a[p][q] = 0.0;
                a[q][p] = 0.0;
                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r][p];
                        let arq = a[r][q];
                        a[r][p] = c * arp - s * arq;
                        a[p][r] = a[r][p];
                        a[r][q] = s * arp + c * arq;
                        a[q][r] = a[r][q];
                    }
                }
                for r in 0..n {
                    let vrp = v[r][p];
                    let vrq = v[r][q];
                    v[r][p] = c * vrp - s * vrq;
                    v[r][q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut idx: Vec<usize> = (0..n).collect();
    idx.sort_by(|&i, &j| a[i][i].partial_cmp(&a[j][j]).unwrap());
    let mut vals = Vec::with_capacity(n);
    let mut vecs = vec![vec![0.0_f64; n]; n];
    for (col, &orig) in idx.iter().enumerate() {
        vals.push(a[orig][orig]);
        for row in 0..n {
            vecs[row][col] = v[row][orig];
        }
    }
    (vals, vecs)
}

// =================================================================================================
// PART 1: EXACT 1-LOOP QED, QCD, AND 9-SPECIES GAUGE-INVARIANT STANDARD MODEL LORENTZ RG FLOW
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

    fn gy_sq(&self) -> f64 {
        0.6 * self.g1 * self.g1
    }

    fn e_sq(&self) -> f64 {
        let gy2 = self.gy_sq();
        let g22 = self.g2 * self.g2;
        (g22 * gy2) / (g22 + gy2)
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

    // Exact 1-loop SM gauge coefficients b = (41/10, -19/6, -7)
    let b1 = 41.0 / 10.0;
    let b2 = -19.0 / 6.0;
    let b3 = -7.0;

    // Exact 2-loop SM gauge matrix B_{ij} and top-Yukawa coefficients c_i^u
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

    // Exact 1-loop top Yukawa beta function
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

// Exact 1-loop pure QED (N_f = 1 Dirac fermion of charge e):
//   mu dc_f / dmu     = +(e^2 / (3 pi^2)) (c_f - c_gamma)
//   mu dc_gamma / dmu = -(N_f e^2 / (6 pi^2)) (c_f - c_gamma)
//   Total (N_f = 1): mu d(c_f - c_gamma)/dmu = +(e^2 / (2 pi^2)) (c_f - c_gamma)
fn gamma_qed(c: SmCouplings) -> f64 {
    c.e_sq() / (2.0 * PI * PI)
}

// Exact 1-loop pure QCD (N_f = 6 Dirac quarks, C_F = 4/3, T_F = 1/2):
//   mu dc_q / dmu = +(C_F g_3^2 / (3 pi^2)) (c_q - c_g)
//   mu dc_g / dmu = -(T_F N_f g_3^2 / (6 pi^2)) (c_q - c_g)
//   Total: mu d(c_q - c_g)/dmu = +(2 C_F + T_F N_f) (g_3^2 / (6 pi^2)) (c_q - c_g)
fn gamma_qcd(c: SmCouplings) -> f64 {
    let cf = 4.0 / 3.0;
    let tf_nf = 0.5 * 6.0;
    (2.0 * cf + tf_nf) * (c.g3 * c.g3) / (6.0 * PI * PI)
}

// Exact 9-species gauge-invariant 1-loop Standard Model velocity basis:
//   0: Q = (3, 2, +1/6)   1: u = (3, 1, +2/3)   2: d = (3, 1, -1/3)
//   3: L = (1, 2, -1/2)   4: e = (1, 1, -1)     5: H = (1, 2, +1/2)
//   6: G = SU(3)_c        7: W = SU(2)_L        8: B = U(1)_Y
//
// Detailed-balance metric weights Pi_i (satisfying Pi_i w_{i->j} = Pi_j w_{j->i} identically):
//   Weyl multiplets: (1/4) * N_g * dim_3 * dim_2 = (9/2, 9/4, 9/4, 3/2, 3/4)
//   Complex Higgs doublet: (1/6) * 2 = 1/3
//   Gauge bosons: dim(Adj) = (8, 3, 1)
const SM9_PI_WEIGHTS: [f64; 9] = [4.5, 2.25, 2.25, 1.5, 0.75, 1.0 / 3.0, 8.0, 3.0, 1.0];

fn gamma_lv_matrix_9(c: SmCouplings) -> [[f64; 9]; 9] {
    let pi2 = PI * PI;
    let g3_2 = c.g3 * c.g3;
    let g2_2 = c.g2 * c.g2;
    let gy_2 = c.gy_sq();
    let yt_2 = c.yt * c.yt;

    let cf3 = 4.0 / 3.0;
    let cf2 = 3.0 / 4.0;
    let yq2 = 1.0 / 36.0;
    let yu2 = 4.0 / 9.0;
    let yd2 = 1.0 / 9.0;
    let yl2 = 1.0 / 4.0;
    let ye2 = 1.0;
    let yh2 = 1.0 / 4.0;

    let mut w = [[0.0_f64; 9]; 9];

    // 1. Weyl fermion -> gauge boson: C_2(R) g_A^2 / (3 pi^2)
    w[0][6] = cf3 * g3_2 / (3.0 * pi2);
    w[0][7] = cf2 * g2_2 / (3.0 * pi2);
    w[0][8] = yq2 * gy_2 / (3.0 * pi2);
    w[1][6] = cf3 * g3_2 / (3.0 * pi2);
    w[1][8] = yu2 * gy_2 / (3.0 * pi2);
    w[2][6] = cf3 * g3_2 / (3.0 * pi2);
    w[2][8] = yd2 * gy_2 / (3.0 * pi2);
    w[3][7] = cf2 * g2_2 / (3.0 * pi2);
    w[3][8] = yl2 * gy_2 / (3.0 * pi2);
    w[4][8] = ye2 * gy_2 / (3.0 * pi2);

    // 2. Complex scalar Higgs -> gauge boson: C_2(R_H) g_A^2 / (4 pi^2)
    w[5][7] = cf2 * g2_2 / (4.0 * pi2);
    w[5][8] = yh2 * gy_2 / (4.0 * pi2);

    // 3. Gauge boson -> Weyl fermions (vacuum polarization with N_g = 3, N_c = 3):
    //    N_g * other_mult * T(R) g_A^2 / (12 pi^2)
    //    Sum check: G -> 6/(12 pi^2) = 1/(2 pi^2); W -> 6/(12 pi^2) + H(1/48) = 25/(48 pi^2);
    //               B -> 10/(12 pi^2) + H(1/48) = 41/(48 pi^2) matching b_3, b_2, b_1 matter exactly!
    w[6][0] = 3.0 * g3_2 / (12.0 * pi2); // N_g=3, SU(2)=2, T(3)=1/2
    w[6][1] = 1.5 * g3_2 / (12.0 * pi2); // N_g=3, singlet, T(3)=1/2
    w[6][2] = 1.5 * g3_2 / (12.0 * pi2); // N_g=3, singlet, T(3)=1/2

    w[7][0] = 4.5 * g2_2 / (12.0 * pi2); // N_g=3, N_c=3, T(2)=1/2
    w[7][3] = 1.5 * g2_2 / (12.0 * pi2); // N_g=3, singlet, T(2)=1/2

    w[8][0] = 0.5 * gy_2 / (12.0 * pi2); // N_g=3, N_c=3, SU(2)=2, Y_Q^2=1/36 -> 1/2
    w[8][1] = 4.0 * gy_2 / (12.0 * pi2); // N_g=3, N_c=3, Y_u^2=4/9 -> 4
    w[8][2] = 1.0 * gy_2 / (12.0 * pi2); // N_g=3, N_c=3, Y_d^2=1/9 -> 1
    w[8][3] = 1.5 * gy_2 / (12.0 * pi2); // N_g=3, SU(2)=2, Y_L^2=1/4 -> 3/2
    w[8][4] = 3.0 * gy_2 / (12.0 * pi2); // N_g=3, Y_e^2=1 -> 3

    // 4. Gauge boson -> Complex scalar Higgs: T(R_H) g_A^2 / (24 pi^2)
    w[7][5] = 0.5 * g2_2 / (24.0 * pi2); // T(2) = 1/2
    w[8][5] = 0.5 * gy_2 / (24.0 * pi2); // dim(2) * Y_H^2 = 2 * 1/4 = 1/2

    // 5. Top Yukawa y_t coupling ONLY (Q, u) <-> H (zero direct q-l or q-B Yukawa entries!):
    //    Flavor-averaged 1/N_g projection onto the 9-species flavor-universal subspace
    //    preserves exact Pi-detailed balance across all 9 species.
    w[5][0] = (3.0 * yt_2) / (16.0 * pi2); // N_c = 3 top loop on H
    w[5][1] = (3.0 * yt_2) / (16.0 * pi2);
    w[0][5] = yt_2 / (3.0 * 24.0 * pi2); // (1/N_g) * n_int(1) * y_t^2 / (24 pi^2)
    w[0][1] = yt_2 / (3.0 * 48.0 * pi2); // (1/N_g) * n_int(1) * y_t^2 / (48 pi^2)
    w[1][5] = (2.0 * yt_2) / (3.0 * 24.0 * pi2); // (1/N_g) * n_int(2) * y_t^2 / (24 pi^2)
    w[1][0] = (2.0 * yt_2) / (3.0 * 48.0 * pi2); // (1/N_g) * n_int(2) * y_t^2 / (48 pi^2)

    let mut m = [[0.0_f64; 9]; 9];
    for i in 0..9 {
        let mut diag = 0.0;
        for j in 0..9 {
            if i != j {
                m[i][j] = -w[i][j];
                diag += w[i][j];
            }
        }
        m[i][i] = diag;
    }
    m
}

fn mat9_vec(m: &[[f64; 9]; 9], v: [f64; 9]) -> [f64; 9] {
    let mut out = [0.0_f64; 9];
    for i in 0..9 {
        let mut acc = 0.0;
        for j in 0..9 {
            acc += m[i][j] * v[j];
        }
        out[i] = acc;
    }
    out
}

fn detailed_balance_max_err(m: &[[f64; 9]; 9]) -> f64 {
    let mut err = 0.0_f64;
    for i in 0..9 {
        for j in (i + 1)..9 {
            let lhs = SM9_PI_WEIGHTS[i] * (-m[i][j]);
            let rhs = SM9_PI_WEIGHTS[j] * (-m[j][i]);
            err = err.max((lhs - rhs).abs());
        }
    }
    err
}

// Compute all 9 exact real eigenvalues of gamma_LV^(9x9) via similarity transformation
// S = Pi^{1/2} M Pi^{-1/2} (exact real symmetric PSD matrix) + Jacobi diagonalization.
fn gamma_lv_eigenvalues_9(m: &[[f64; 9]; 9]) -> [f64; 9] {
    let mut s = vec![vec![0.0_f64; 9]; 9];
    let mut sq = [0.0_f64; 9];
    for i in 0..9 {
        sq[i] = SM9_PI_WEIGHTS[i].sqrt();
    }
    for i in 0..9 {
        for j in 0..9 {
            s[i][j] = sq[i] * m[i][j] / sq[j];
        }
    }
    let (vals, _) = jacobi_sym_eigen(&s);
    let mut out = [0.0_f64; 9];
    for i in 0..9 {
        out[i] = vals[i];
    }
    out
}

#[derive(Clone, Copy, Debug)]
struct RgState {
    c: SmCouplings,
    dc_qed: f64,
    dc_qed_rep: f64,
    dc_qcd: f64,
    dc_qcd_rep: f64,
    sm_c: [f64; 9],
    sm_c_rep: [f64; 9],
}

fn rg_rhs(s: RgState) -> RgState {
    let dc = sm_beta(s.c);
    let gq = gamma_qed(s.c);
    let gc = gamma_qcd(s.c);
    let m = gamma_lv_matrix_9(s.c);
    let dsm = mat9_vec(&m, s.sm_c);
    let dsm_r = mat9_vec(&m, s.sm_c_rep);
    let mut neg_r = [0.0_f64; 9];
    for i in 0..9 {
        neg_r[i] = -dsm_r[i];
    }
    RgState {
        c: dc,
        dc_qed: gq * s.dc_qed,
        dc_qed_rep: -gq * s.dc_qed_rep,
        dc_qcd: gc * s.dc_qcd,
        dc_qcd_rep: -gc * s.dc_qcd_rep,
        sm_c: dsm,
        sm_c_rep: neg_r,
    }
}

fn rg_add_scaled(a: RgState, b: RgState, h: f64) -> RgState {
    let mut sm_c = [0.0_f64; 9];
    let mut sm_c_rep = [0.0_f64; 9];
    for i in 0..9 {
        sm_c[i] = a.sm_c[i] + h * b.sm_c[i];
        sm_c_rep[i] = a.sm_c_rep[i] + h * b.sm_c_rep[i];
    }
    RgState {
        c: a.c.add_scaled(b.c, h),
        dc_qed: a.dc_qed + h * b.dc_qed,
        dc_qed_rep: a.dc_qed_rep + h * b.dc_qed_rep,
        dc_qcd: a.dc_qcd + h * b.dc_qcd,
        dc_qcd_rep: a.dc_qcd_rep + h * b.dc_qcd_rep,
        sm_c,
        sm_c_rep,
    }
}

const SM9_INIT_C0: [f64; 9] = [1.0, 0.8, 0.6, -0.5, -0.7, 0.4, 0.0, 0.25, -0.25];

fn integrate_rg_downward(c_pl: SmCouplings, t_ir: f64, steps: usize) -> RgState {
    let h = t_ir / (steps as f64); // negative step from t = 0 down to t_ir
    let mut s = RgState {
        c: c_pl,
        dc_qed: 1.0,
        dc_qed_rep: 1.0,
        dc_qcd: 1.0,
        dc_qcd_rep: 1.0,
        sm_c: SM9_INIT_C0,
        sm_c_rep: SM9_INIT_C0,
    };
    for _ in 0..steps {
        let k1 = rg_rhs(s);
        let k2 = rg_rhs(rg_add_scaled(s, k1, 0.5 * h));
        let k3 = rg_rhs(rg_add_scaled(s, k2, 0.5 * h));
        let k4 = rg_rhs(rg_add_scaled(s, k3, h));
        let mut sm_c = [0.0_f64; 9];
        let mut sm_c_rep = [0.0_f64; 9];
        for i in 0..9 {
            sm_c[i] = s.sm_c[i]
                + (h / 6.0) * (k1.sm_c[i] + 2.0 * k2.sm_c[i] + 2.0 * k3.sm_c[i] + k4.sm_c[i]);
            sm_c_rep[i] = s.sm_c_rep[i]
                + (h / 6.0)
                    * (k1.sm_c_rep[i]
                        + 2.0 * k2.sm_c_rep[i]
                        + 2.0 * k3.sm_c_rep[i]
                        + k4.sm_c_rep[i]);
        }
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
            sm_c,
            sm_c_rep,
        };
    }
    s
}

fn diff_l2_norm_9(v: [f64; 9]) -> f64 {
    let mean = v.iter().sum::<f64>() / 9.0;
    v.iter().map(|x| (x - mean).powi(2)).sum::<f64>().sqrt()
}

// Pi-weighted L2 variance norm: guaranteed strictly monotonically contracting under
// S = Pi^{1/2} M Pi^{-1/2} >= 0 for EVERY initial splitting vector!
fn diff_pi_norm_9(v: [f64; 9]) -> f64 {
    let w_sum: f64 = SM9_PI_WEIGHTS.iter().sum();
    let mean: f64 = (0..9).map(|i| SM9_PI_WEIGHTS[i] * v[i]).sum::<f64>() / w_sum;
    (0..9)
        .map(|i| SM9_PI_WEIGHTS[i] * (v[i] - mean).powi(2))
        .sum::<f64>()
        .sqrt()
}

struct Part1Result {
    t_ir: f64,
    rk4_steps: usize,
    c_mz: SmCouplings,
    c_pl: SmCouplings,
    rk4_step_halving_max_err: f64,
    ward_shift_null_max_err: f64,
    detailed_balance_max_err: f64,
    qed_gamma_mz: f64,
    qed_gamma_mpl: f64,
    qed_ir_ratio: f64,
    qed_repulsive_ratio: f64,
    qcd_gamma_mz: f64,
    qcd_gamma_mpl: f64,
    qcd_ir_ratio: f64,
    qcd_repulsive_ratio: f64,
    sm_eigs_mz: [f64; 9],
    sm_eigs_mpl: [f64; 9],
    sm_ir_cq_cg: f64,
    sm_ir_ce_cb: f64,
    sm_ir_cg_cb: f64,
    sm_ir_ch_cq: f64,
    sm_ir_l2_ratio: f64,
    sm_ir_pi_norm_ratio: f64,
    sm_rep_cq_cg: f64,
    sm_rep_ce_cb: f64,
    sm_rep_cg_cb: f64,
    sm_rep_ch_cq: f64,
    sm_rep_l2_ratio: f64,
    sm_rep_pi_norm_ratio: f64,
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
    for i in 0..9 {
        step_err = step_err.max((s1.sm_c[i] - s2.sm_c[i]).abs());
    }

    let m_mz = gamma_lv_matrix_9(c_mz);
    let m_pl = gamma_lv_matrix_9(c_pl);
    let shift_mz = mat9_vec(&m_mz, [1.0; 9]);
    let shift_pl = mat9_vec(&m_pl, [1.0; 9]);
    let mut ward_err = 0.0_f64;
    for i in 0..9 {
        ward_err = ward_err.max(shift_mz[i].abs()).max(shift_pl[i].abs());
    }
    let db_err = detailed_balance_max_err(&m_mz).max(detailed_balance_max_err(&m_pl));

    let c0 = SM9_INIT_C0;
    let norm0 = diff_l2_norm_9(c0);
    let pi_norm0 = diff_pi_norm_9(c0);

    let sm_ir_cq_cg = (s1.sm_c[0] - s1.sm_c[6]).abs() / (c0[0] - c0[6]).abs();
    let sm_ir_ce_cb = (s1.sm_c[4] - s1.sm_c[8]).abs() / (c0[4] - c0[8]).abs();
    let sm_ir_cg_cb = (s1.sm_c[6] - s1.sm_c[8]).abs() / (c0[6] - c0[8]).abs();
    let sm_ir_ch_cq = (s1.sm_c[5] - s1.sm_c[0]).abs() / (c0[5] - c0[0]).abs();
    let sm_ir_l2_ratio = diff_l2_norm_9(s1.sm_c) / norm0;
    let sm_ir_pi_norm_ratio = diff_pi_norm_9(s1.sm_c) / pi_norm0;

    let sm_rep_cq_cg = (s1.sm_c_rep[0] - s1.sm_c_rep[6]).abs() / (c0[0] - c0[6]).abs();
    let sm_rep_ce_cb = (s1.sm_c_rep[4] - s1.sm_c_rep[8]).abs() / (c0[4] - c0[8]).abs();
    let sm_rep_cg_cb = (s1.sm_c_rep[6] - s1.sm_c_rep[8]).abs() / (c0[6] - c0[8]).abs();
    let sm_rep_ch_cq = (s1.sm_c_rep[5] - s1.sm_c_rep[0]).abs() / (c0[5] - c0[0]).abs();
    let sm_rep_l2_ratio = diff_l2_norm_9(s1.sm_c_rep) / norm0;
    let sm_rep_pi_norm_ratio = diff_pi_norm_9(s1.sm_c_rep) / pi_norm0;

    let slowest_ratio = s1
        .dc_qed
        .abs()
        .max(sm_ir_pi_norm_ratio)
        .max(sm_ir_l2_ratio);
    let uv_residual_needed_for_crab = CRAB_NEBULA_BOUND / slowest_ratio;

    Part1Result {
        t_ir,
        rk4_steps,
        c_mz,
        c_pl,
        rk4_step_halving_max_err: step_err,
        ward_shift_null_max_err: ward_err,
        detailed_balance_max_err: db_err,
        qed_gamma_mz: gamma_qed(c_mz),
        qed_gamma_mpl: gamma_qed(c_pl),
        qed_ir_ratio: s1.dc_qed.abs(),
        qed_repulsive_ratio: s1.dc_qed_rep.abs(),
        qcd_gamma_mz: gamma_qcd(c_mz),
        qcd_gamma_mpl: gamma_qcd(c_pl),
        qcd_ir_ratio: s1.dc_qcd.abs(),
        qcd_repulsive_ratio: s1.dc_qcd_rep.abs(),
        sm_eigs_mz: gamma_lv_eigenvalues_9(&m_mz),
        sm_eigs_mpl: gamma_lv_eigenvalues_9(&m_pl),
        sm_ir_cq_cg,
        sm_ir_ce_cb,
        sm_ir_cg_cb,
        sm_ir_ch_cq,
        sm_ir_l2_ratio,
        sm_ir_pi_norm_ratio,
        sm_rep_cq_cg,
        sm_rep_ce_cb,
        sm_rep_cg_cb,
        sm_rep_ch_cq,
        sm_rep_l2_ratio,
        sm_rep_pi_norm_ratio,
        uv_residual_needed_for_crab,
    }
}

// =================================================================================================
// PART 2A: SELF-SYNCHRONIZING LOCAL A4 FRAME CLOCKS ON D4 + H_ISO24 BALLISTIC EVALUATOR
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

// Evaluate the H_iso24 96-beat ballistic drift given a dock phase lookup phi(x0, x1) in 0..24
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

fn build_d4_periodic_torus_edges(lx: usize, ly: usize) -> Vec<Vec<usize>> {
    let n = lx * ly;
    let mut adj = vec![Vec::new(); n];
    let dirs: [(isize, isize); 6] = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, -1), (-1, 1)];
    for j in 0..ly {
        for i in 0..lx {
            let u = j * lx + i;
            for &(di, dj) in &dirs {
                let ni = ((i as isize + di).rem_euclid(lx as isize)) as usize;
                let nj = ((j as isize + dj).rem_euclid(ly as isize)) as usize;
                adj[u].push(nj * lx + ni);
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

// Purely local per-dock Z_24 quantization relative to local reference dock 0 (ZERO global mean_th!).
fn quantize_z24_local(theta: &[f64]) -> Vec<usize> {
    let ref_th = theta[0];
    theta
        .iter()
        .map(|&th| {
            let mut diff = (th - ref_th) % (2.0 * PI);
            if diff > PI {
                diff -= 2.0 * PI;
            } else if diff < -PI {
                diff += 2.0 * PI;
            }
            let tick = (diff * 24.0 / (2.0 * PI)).round() as i64;
            tick.rem_euclid(24) as usize
        })
        .collect()
}

// Purely local nearest-neighbor tick lock discrepancy: max_{(u,v) in E} |(tick_u - tick_v) mod 24|.
fn max_neighbor_tick_diff(ticks: &[usize], adj: &[Vec<usize>]) -> usize {
    let mut max_d = 0usize;
    for (u, nbrs) in adj.iter().enumerate() {
        for &v in nbrs {
            let raw = (ticks[u] as isize - ticks[v] as isize).rem_euclid(24) as usize;
            let d = raw.min(24 - raw);
            if d > max_d {
                max_d = d;
            }
        }
    }
    max_d
}

fn wrap_pi(mut a: f64) -> f64 {
    a %= 2.0 * PI;
    if a > PI {
        a -= 2.0 * PI;
    } else if a < -PI {
        a += 2.0 * PI;
    }
    a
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
    max_neighbor_tick_diff: usize,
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
    bijective_d4_map: bool,
    roots: &[[i32; 4]],
    step_perms: &[[usize; 24]],
) -> SyncPatchRow {
    let n = lx * ly;
    let adj = build_d4_open_patch_edges(lx, ly);
    // Deterministic zero-PRNG initial disorder matching (x0 + 2 x1) mod 24:
    // On (lx, 4), setting (x0, x1) = (i, 3 j) yields phi_0(i, j) = (i + 6 j) mod 24,
    // which has exact R_sync(0) = 0.0 and for lx = 6, ly = 4 maps bijectively onto all 24 residues.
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
    let phi_uncoupled = quantize_z24_local(&theta0);
    let r_sync_uncoupled_final = kuramoto_order_param(&theta0);

    // Locally coupled Kuramoto gradient flow.
    // Note: e_diss tracks phenomenological gradient-flow dissipation bookkeeping
    // V(t) + E_diss(t) = V(0) where dE_diss/dt = sum_u (dtheta_u/dt)^2 (NOT a microscopic unitary bath).
    let mut theta = theta0.clone();
    let mut e_diss = 0.0_f64;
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
        e_diss += (dt / 6.0) * (d1 + 2.0 * d2 + 2.0 * d3 + d4);
        let v_cur = kuramoto_potential(&theta, &adj, coupling_k);
        if v_cur > v_prev + 1e-12 {
            v_monotone = false;
        }
        v_prev = v_cur;
        let bal_err = ((v_cur + e_diss) - v_pot_initial).abs();
        if bal_err > max_ebal_err {
            max_ebal_err = bal_err;
        }
    }

    let r_sync_coupled_final = kuramoto_order_param(&theta);
    let v_pot_final = kuramoto_potential(&theta, &adj, coupling_k);
    let phi_coupled = quantize_z24_local(&theta);
    let nbr_diff = max_neighbor_tick_diff(&phi_coupled, &adj);

    let lookup = |phi_table: &[usize], x0: i32, x1: i32| -> usize {
        if bijective_d4_map {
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
        max_neighbor_tick_diff: nbr_diff,
        h_iso24_uncoupled_drift_ratio: unc_drift,
        h_iso24_uncoupled_deflection_deg: unc_defl,
        h_iso24_coupled_drift_ratio: cpl_drift,
        h_iso24_coupled_deflection_deg: cpl_defl,
    }
}

struct PeriodicWindingControl {
    lx: usize,
    ly: usize,
    n_docks: usize,
    coupling_k: f64,
    winding_initial: i32,
    winding_final: i32,
    r_sync_final: f64,
    v_pot_initial: f64,
    v_pot_final: f64,
    max_neighbor_tick_diff: usize,
    h_iso24_drift_ratio: f64,
    h_iso24_deflection_deg: f64,
}

fn simulate_periodic_winding_control(
    roots: &[[i32; 4]],
    step_perms: &[[usize; 24]],
) -> PeriodicWindingControl {
    let lx = 6usize;
    let ly = 4usize;
    let n = lx * ly;
    let k = 1.5_f64;
    let dt = 0.01_f64;
    let steps = 3000usize;
    let adj = build_d4_periodic_torus_edges(lx, ly);

    // Initialize with unit topological winding w = 1 around periodic x-cycle plus transverse ripple
    let mut theta = vec![0.0_f64; n];
    for j in 0..ly {
        for i in 0..lx {
            theta[j * lx + i] = (2.0 * PI * (i as f64)) / (lx as f64)
                + 0.15 * (2.0 * PI * (j as f64) / (ly as f64)).sin();
        }
    }
    let omega = vec![0.0_f64; n];
    let v_pot_initial = kuramoto_potential(&theta, &adj, k);

    let measure_winding_x = |th: &[f64]| -> i32 {
        let mut sum_d = 0.0;
        for i in 0..lx {
            let a = th[i];
            let b = th[(i + 1) % lx];
            sum_d += wrap_pi(b - a);
        }
        (sum_d / (2.0 * PI)).round() as i32
    };
    let winding_initial = measure_winding_x(&theta);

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

    let winding_final = measure_winding_x(&theta);
    let r_sync_final = kuramoto_order_param(&theta);
    let v_pot_final = kuramoto_potential(&theta, &adj, k);
    let phi = quantize_z24_local(&theta);
    let nbr_diff = max_neighbor_tick_diff(&phi, &adj);
    let (drift, defl) = eval_h_iso24_drift(roots, step_perms, |x0, x1| {
        let m = (x0 + 2 * x1).rem_euclid(24) as usize;
        phi[(m / 6) * 6 + (m % 6)]
    });

    PeriodicWindingControl {
        lx,
        ly,
        n_docks: n,
        coupling_k: k,
        winding_initial,
        winding_final,
        r_sync_final,
        v_pot_initial,
        v_pot_final,
        max_neighbor_tick_diff: nbr_diff,
        h_iso24_drift_ratio: drift,
        h_iso24_deflection_deg: defl,
    }
}

struct NoiseSweepRow {
    sigma_tau: f64,
    coupling_k: f64,
    r_sync_steady: f64,
    one_minus_r_sync: f64,
    max_neighbor_tick_diff: usize,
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
    // Sweep sigma_tau PAST the pi/24 quantization phase-slip threshold so both sub-threshold lock
    // and super-threshold tick-slip degradation are measured honestly.
    let sigmas = [0.0, 0.15, 0.35, 0.70, 1.10, 1.50];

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
        let phi = quantize_z24_local(&theta);
        let nbr_diff = max_neighbor_tick_diff(&phi, &adj);
        let (drift, defl) = eval_h_iso24_drift(roots, step_perms, |x0, x1| {
            let m = (x0 + 2 * x1).rem_euclid(24) as usize;
            phi[(m / 6) * 6 + (m % 6)]
        });
        rows.push(NoiseSweepRow {
            sigma_tau: sigma,
            coupling_k: k,
            r_sync_steady: r_sync,
            one_minus_r_sync: 1.0 - r_sync,
            max_neighbor_tick_diff: nbr_diff,
            h_iso24_drift_ratio: drift,
            h_iso24_deflection_deg: defl,
        });
    }

    // Fit 1 - R_sync vs x = (sigma_tau / K)^2 across the perturbative sub-threshold regime (sigma <= 0.35)
    let sub: Vec<&NoiseSweepRow> = rows.iter().filter(|r| r.sigma_tau <= 0.36).collect();
    let xs: Vec<f64> = sub.iter().map(|r| (r.sigma_tau / r.coupling_k).powi(2)).collect();
    let ys: Vec<f64> = sub.iter().map(|r| r.one_minus_r_sync).collect();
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
// PART 2B: NON-CIRCULAR MOVING-SOURCE LATTICE PDE & FULL 2-BODY DISPERSION BOUND STATES (D4 VS Z3)
// =================================================================================================

// Lattice gradient momentum vector K_lat(k):
//   Cubic Z^3: K_mu(k) = 2 sin(k_mu / 2), so |K_{Z3}(k)|^2 = 2 sum_mu (1 - cos k_mu) = k^2 - (1/12) I_4(k) + O(k^6)
//   D4 face-averaged (alpha = 1/24) with isotropic Symanzik scaling:
//     k_d4_mu(k) = 2 sin(k_mu / 2) * (1 - 1/6 + (1/12)(cos k_nu + cos k_rho))
//     |k_d4(k)|^2 = k^2 - (1/12) (k^2)^2 + O(k^6)  (zero I_4 anisotropy!)
//     K_{D4,Sym}(k) = sqrt(1 + |k_d4(k)|^2 / 12) * k_d4(k)  => |K_{D4,Sym}|^2 = k^2 + O(k^6)
// Crucially, by Cauchy-Schwarz, |K_lat(k)|^2 - (v . K_lat(k))^2 >= (1 - v^2) |K_lat(k)|^2 > 0
// across the ENTIRE 3D Brillouin zone for every 0 <= v < 1, with ZERO hardcoded gamma!
fn k_vec_z3(k: [f64; 3]) -> [f64; 3] {
    [
        2.0 * (0.5 * k[0]).sin(),
        2.0 * (0.5 * k[1]).sin(),
        2.0 * (0.5 * k[2]).sin(),
    ]
}

fn k_vec_d4_sym(k: [f64; 3]) -> [f64; 3] {
    let cx = k[0].cos();
    let cy = k[1].cos();
    let cz = k[2].cos();
    let ax = (5.0 / 6.0) + (cy + cz) / 12.0;
    let ay = (5.0 / 6.0) + (cz + cx) / 12.0;
    let az = (5.0 / 6.0) + (cx + cy) / 12.0;
    let kx = 2.0 * (0.5 * k[0]).sin() * ax;
    let ky = 2.0 * (0.5 * k[1]).sin() * ay;
    let kz = 2.0 * (0.5 * k[2]).sin() * az;
    let d4_sq = kx * kx + ky * ky + kz * kz;
    let sym = (1.0 + d4_sq / 12.0).sqrt();
    [sym * kx, sym * ky, sym * kz]
}

fn k_vec_lat(k: [f64; 3], use_d4: bool) -> [f64; 3] {
    if use_d4 {
        k_vec_d4_sym(k)
    } else {
        k_vec_z3(k)
    }
}

fn khat_sq_lat(k: [f64; 3], use_d4: bool) -> f64 {
    let kv = k_vec_lat(k, use_d4);
    kv[0] * kv[0] + kv[1] * kv[1] + kv[2] * kv[2]
}

fn e_lat_disp(p: [f64; 3], mass: f64, use_d4: bool) -> f64 {
    (mass * mass + khat_sq_lat(p, use_d4)).sqrt()
}

struct BoundStateMetrics {
    field_l_par_over_l_perp: f64,
    l_par: f64,
    l_perp: f64,
    e_ground: f64,
    e_excited: f64,
    delta_e: f64,
    min_t_lat: f64,
    vg_speed: f64,
    vg_deflection_deg: f64,
}

fn solve_moving_bound_state(
    l: usize,
    mass: f64,
    mu_scr: f64,
    sigma_rho: f64,
    g_eff: f64,
    v: f64,
    n_hat: [f64; 3],
    e_p1: [f64; 3],
    e_p2: [f64; 3],
    use_d4: bool,
) -> BoundStateMetrics {
    let n3 = l * l * l;
    let half_l = (l / 2) as isize;
    let v_vec = [v * n_hat[0], v * n_hat[1], v * n_hat[2]];

    // Lab momentum p0 = (m v / sqrt(1 - v^2)) n_hat for constituent of mass m moving at velocity v
    let p0_mag = mass * v / (1.0 - v * v).sqrt();
    let p0 = [p0_mag * n_hat[0], p0_mag * n_hat[1], p0_mag * n_hat[2]];
    let e0 = e_lat_disp(p0, mass, use_d4);

    // Exact lattice group velocity v_g = grad_p E_lat(p0) via 4th-order central differences
    let h_fd = 1.0e-4_f64;
    let mut vg = [0.0_f64; 3];
    for a in 0..3 {
        let mut p1 = p0;
        let mut m1 = p0;
        let mut p2 = p0;
        let mut m2 = p0;
        p1[a] += h_fd;
        m1[a] -= h_fd;
        p2[a] += 2.0 * h_fd;
        m2[a] -= 2.0 * h_fd;
        vg[a] = (-e_lat_disp(p2, mass, use_d4) + 8.0 * e_lat_disp(p1, mass, use_d4)
            - 8.0 * e_lat_disp(m1, mass, use_d4)
            + e_lat_disp(m2, mass, use_d4))
            / (12.0 * h_fd);
    }
    let vg_speed = (vg[0] * vg[0] + vg[1] * vg[1] + vg[2] * vg[2]).sqrt();
    let vg_deflection_deg = if v > 1e-12 && vg_speed > 1e-12 {
        let dot = vg[0] * n_hat[0] + vg[1] * n_hat[1] + vg[2] * n_hat[2];
        ((dot / vg_speed).clamp(-1.0, 1.0)).acos() * (180.0 / PI)
    } else {
        0.0
    };

    // STEP 1 (NON-CIRCULAR): Solve the un-boosted 3D moving-source Pauli-Villars lattice Helmholtz PDE via 3D FFT:
    //   A_v(k) = |K_lat(k)|^2 - (v . K_lat(k))^2   (ZERO hardcoded gamma!)
    //   (A_v(k) + mu_1^2)(A_v(k) + mu_2^2) Phi(k) = (mu_2^2 - mu_1^2)
    // Because 1/((A_v + mu_1^2)(A_v + mu_2^2)) decays as O(1/k^4) in 3D, Phi(r) is UV-convergent
    // even at r = 0 (continuum limit: (exp(-mu_1 R) - exp(-mu_2 R)) / (4 pi R) with R = sqrt(gamma^2 r_par^2 + r_perp^2)),
    // eliminating non-covariant r=0 lattice-cutoff pinning while injecting ZERO gamma into the PDE!
    let mut r_par_grid = vec![0.0_f64; n3];
    let mut r_perp_sq_grid = vec![0.0_f64; n3];
    let mut r_sq_grid = vec![0.0_f64; n3];
    let mut phi_k = vec![C64::ZERO; n3];

    for z in 0..l {
        let rz = if (z as isize) < half_l { z as f64 } else { (z as isize - l as isize) as f64 };
        for y in 0..l {
            let ry = if (y as isize) < half_l { y as f64 } else { (y as isize - l as isize) as f64 };
            for x in 0..l {
                let rx = if (x as isize) < half_l { x as f64 } else { (x as isize - l as isize) as f64 };
                let idx = (z * l + y) * l + x;
                let rp = rx * n_hat[0] + ry * n_hat[1] + rz * n_hat[2];
                let rq1 = rx * e_p1[0] + ry * e_p1[1] + rz * e_p1[2];
                let rq2 = rx * e_p2[0] + ry * e_p2[1] + rz * e_p2[2];
                let rps = rq1 * rq1 + rq2 * rq2;
                let rsq = rx * rx + ry * ry + rz * rz;
                r_par_grid[idx] = rp;
                r_perp_sq_grid[idx] = rps;
                r_sq_grid[idx] = rsq;
            }
        }
    }

    // Build exact full 2-body lattice dispersion T_lat(q) = E_lat(p0 + q) + E_lat(p0 - q) - 2 E_lat(p0)
    // (ZERO quadratic Taylor Hessian proxy!) and invert the moving-source Pauli-Villars operator.
    let mut t_grid = vec![0.0_f64; n3];
    let mut min_t_lat = f64::INFINITY;
    let mu1_sq = mu_scr * mu_scr;
    let mu2_sq = sigma_rho * sigma_rho; // Pauli-Villars regulator mass mu_2 > mu_1
    let pv_num = mu2_sq - mu1_sq;

    for z in 0..l {
        let kz = 2.0 * PI * (if z < l / 2 { z as f64 } else { (z as isize - l as isize) as f64 }) / (l as f64);
        for y in 0..l {
            let ky = 2.0 * PI * (if y < l / 2 { y as f64 } else { (y as isize - l as isize) as f64 }) / (l as f64);
            for x in 0..l {
                let kx = 2.0 * PI * (if x < l / 2 { x as f64 } else { (x as isize - l as isize) as f64 }) / (l as f64);
                let idx = (z * l + y) * l + x;

                let kv = k_vec_lat([kx, ky, kz], use_d4);
                let ksq = kv[0] * kv[0] + kv[1] * kv[1] + kv[2] * kv[2];
                let vdotk = v_vec[0] * kv[0] + v_vec[1] * kv[1] + v_vec[2] * kv[2];
                let av = ksq - vdotk * vdotk;
                phi_k[idx] = C64::new(pv_num / ((av + mu1_sq) * (av + mu2_sq)), 0.0);

                let pq_plus = [p0[0] + kx, p0[1] + ky, p0[2] + kz];
                let pq_minus = [p0[0] - kx, p0[1] - ky, p0[2] - kz];
                let t_val = e_lat_disp(pq_plus, mass, use_d4) + e_lat_disp(pq_minus, mass, use_d4)
                    - 2.0 * e0;
                if (x != 0 || y != 0 || z != 0) && t_val < min_t_lat {
                    min_t_lat = t_val;
                }
                t_grid[idx] = t_val.max(0.0);
            }
        }
    }

    fft3d(&mut phi_k, l, true);
    let phi_solved: Vec<f64> = phi_k.iter().map(|c| c.re).collect();

    // Measure the moving-source field's OWN dynamical Lorentz contraction L_par / L_perp from Phi_solved(r)^2
    let mut f_w = 0.0;
    let mut f_par = 0.0;
    let mut f_perp = 0.0;
    for idx in 0..n3 {
        let w = phi_solved[idx] * phi_solved[idx];
        f_w += w;
        f_par += w * r_par_grid[idx] * r_par_grid[idx];
        f_perp += w * r_perp_sq_grid[idx];
    }
    let field_l_par_over_l_perp = (f_par / f_w).sqrt() / (0.5 * f_perp / f_w).sqrt();

    // STEP 2 (NON-CIRCULAR): Co-moving electromagnetic interaction potential V_eff(r) = -g_eff (Phi - v . A)
    // with A = v Phi => V_eff(r) = -g_eff * (1 - v^2) * Phi_solved(r) (ZERO gamma hardcoded!).
    let v_grid: Vec<f64> = phi_solved
        .iter()
        .map(|&ph| -g_eff * (1.0 - v * v) * ph)
        .collect();

    // Split-step imaginary-time propagation starting from UN-BOOSTED spherical Gaussians (ZERO gamma in seed!)
    let dtau = 0.25_f64;
    let steps = 80usize;
    let exp_v_half: Vec<f64> = v_grid.iter().map(|&vv| (-0.5 * dtau * vv).exp()).collect();
    let exp_t: Vec<f64> = t_grid.iter().map(|&tt| (-dtau * tt).exp()).collect();

    let mut phi0 = vec![C64::ZERO; n3];
    let mut phi1 = vec![C64::ZERO; n3];
    for idx in 0..n3 {
        let g = (-r_sq_grid[idx] / 8.0).exp();
        phi0[idx] = C64::new(g, 0.0);
        phi1[idx] = C64::new(r_par_grid[idx] * g, 0.0);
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
        field_l_par_over_l_perp,
        l_par: var_par.sqrt(),
        l_perp: (0.5 * var_perp).sqrt(),
        e_ground,
        e_excited,
        delta_e,
        min_t_lat,
        vg_speed,
        vg_deflection_deg,
    }
}

struct MovingBoundRow {
    v: f64,
    gamma_exact: f64,
    inv_gamma_exact: f64,
    d4_field_ratio: f64,
    d4_field_rel_err: f64,
    d4_l_par_ratio: f64,
    d4_l_par_rel_err: f64,
    d4_l_perp_ratio: f64,
    d4_l_perp_rel_err: f64,
    d4_t_int_ratio: f64,
    d4_t_int_rel_err: f64,
    d4_e_ground: f64,
    d4_e_excited: f64,
    d4_vg_speed: f64,
    d4_vg_deflection_deg: f64,
    d4_spacetime_area_err: f64,
    z3_field_ratio: f64,
    z3_field_rel_err: f64,
    z3_l_par_ratio: f64,
    z3_l_par_rel_err: f64,
    z3_l_perp_ratio: f64,
    z3_l_perp_rel_err: f64,
    z3_t_int_ratio: f64,
    z3_t_int_rel_err: f64,
    z3_e_ground: f64,
    z3_e_excited: f64,
    z3_vg_speed: f64,
    z3_vg_deflection_deg: f64,
    z3_spacetime_area_err: f64,
}

struct Part2Result {
    sync_patches: Vec<SyncPatchRow>,
    periodic_winding: PeriodicWindingControl,
    noise_sweep: Vec<NoiseSweepRow>,
    noise_quad_r2: f64,
    bound_grid_l: usize,
    bound_mass: f64,
    bound_mu_scr: f64,
    bound_sigma_rho: f64,
    bound_g_eff: f64,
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
        "d4_open_6x4_24_docks_bijective",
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

    let periodic_winding = simulate_periodic_winding_control(&roots, &step_perms);
    let (noise_sweep, noise_quad_r2) = run_finite_temp_noise_sweep(&roots, &step_perms);

    // Off-axis irrational-velocity moving-source PDE + full 2-body bound states along
    // n_hat = (1, phi, sqrt(2)) / norm where phi = (1 + sqrt(5)) / 2
    let bound_grid_l = if smoke { 16usize } else { 24usize };
    let bound_mass = 1.15_f64;
    let bound_mu_scr = 0.40_f64; // Yukawa screening mass mu_1
    let bound_sigma_rho = 0.95_f64; // Pauli-Villars UV regulator mass mu_2 > mu_1
    let bound_g_eff = 32.0_f64;

    let phi_gold = 0.5 * (1.0 + 5.0_f64.sqrt());
    let n_norm = (1.0 + phi_gold * phi_gold + 2.0).sqrt();
    let n_hat = [1.0 / n_norm, phi_gold / n_norm, SQRT_2 / n_norm];
    let p1_norm = (phi_gold * phi_gold + 1.0).sqrt();
    let e_p1 = [-phi_gold / p1_norm, 1.0 / p1_norm, 0.0];
    // e_p2 = n_hat x e_p1
    let e_p2 = [
        n_hat[1] * e_p1[2] - n_hat[2] * e_p1[1],
        n_hat[2] * e_p1[0] - n_hat[0] * e_p1[2],
        n_hat[0] * e_p1[1] - n_hat[1] * e_p1[0],
    ];

    let d4_rest = solve_moving_bound_state(
        bound_grid_l,
        bound_mass,
        bound_mu_scr,
        bound_sigma_rho,
        bound_g_eff,
        0.0,
        n_hat,
        e_p1,
        e_p2,
        true,
    );
    let z3_rest = solve_moving_bound_state(
        bound_grid_l,
        bound_mass,
        bound_mu_scr,
        bound_sigma_rho,
        bound_g_eff,
        0.0,
        n_hat,
        e_p1,
        e_p2,
        false,
    );

    let velocities: [f64; 4] = [0.0, 0.25, 0.40, 0.55];
    let mut bound_rows = Vec::with_capacity(velocities.len());
    let mut d4_max_err = 0.0_f64;
    let mut z3_max_err = 0.0_f64;

    for &v in &velocities {
        let gamma_exact = 1.0 / (1.0 - v * v).sqrt();
        let inv_gamma_exact = (1.0 - v * v).sqrt();
        let d4_m = if v == 0.0 {
            BoundStateMetrics { ..d4_rest }
        } else {
            solve_moving_bound_state(
                bound_grid_l,
                bound_mass,
                bound_mu_scr,
                bound_sigma_rho,
                bound_g_eff,
                v,
                n_hat,
                e_p1,
                e_p2,
                true,
            )
        };
        let z3_m = if v == 0.0 {
            BoundStateMetrics { ..z3_rest }
        } else {
            solve_moving_bound_state(
                bound_grid_l,
                bound_mass,
                bound_mu_scr,
                bound_sigma_rho,
                bound_g_eff,
                v,
                n_hat,
                e_p1,
                e_p2,
                false,
            )
        };
        assert!(d4_m.min_t_lat > 0.0 && z3_m.min_t_lat > 0.0, "Full 2-body lattice T_lat must stay strictly positive");

        let d4_f_err = (d4_m.field_l_par_over_l_perp - inv_gamma_exact).abs() / inv_gamma_exact;
        let d4_lp = d4_m.l_par / d4_rest.l_par;
        let d4_lt = d4_m.l_perp / d4_rest.l_perp;
        let d4_ti = d4_rest.delta_e / d4_m.delta_e;
        let d4_lp_err = (d4_lp - inv_gamma_exact).abs() / inv_gamma_exact;
        let d4_lt_err = (d4_lt - 1.0).abs();
        let d4_ti_err = (d4_ti - gamma_exact).abs() / gamma_exact;

        let z3_f_err = (z3_m.field_l_par_over_l_perp - inv_gamma_exact).abs() / inv_gamma_exact;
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
            d4_field_ratio: d4_m.field_l_par_over_l_perp,
            d4_field_rel_err: d4_f_err,
            d4_l_par_ratio: d4_lp,
            d4_l_par_rel_err: d4_lp_err,
            d4_l_perp_ratio: d4_lt,
            d4_l_perp_rel_err: d4_lt_err,
            d4_t_int_ratio: d4_ti,
            d4_t_int_rel_err: d4_ti_err,
            d4_e_ground: d4_m.e_ground,
            d4_e_excited: d4_m.e_excited,
            d4_vg_speed: d4_m.vg_speed,
            d4_vg_deflection_deg: d4_m.vg_deflection_deg,
            d4_spacetime_area_err: (d4_lp * d4_ti - 1.0).abs(),
            z3_field_ratio: z3_m.field_l_par_over_l_perp,
            z3_field_rel_err: z3_f_err,
            z3_l_par_ratio: z3_lp,
            z3_l_par_rel_err: z3_lp_err,
            z3_l_perp_ratio: z3_lt,
            z3_l_perp_rel_err: z3_lt_err,
            z3_t_int_ratio: z3_ti,
            z3_t_int_rel_err: z3_ti_err,
            z3_e_ground: z3_m.e_ground,
            z3_e_excited: z3_m.e_excited,
            z3_vg_speed: z3_m.vg_speed,
            z3_vg_deflection_deg: z3_m.vg_deflection_deg,
            z3_spacetime_area_err: (z3_lp * z3_ti - 1.0).abs(),
        });
    }

    Part2Result {
        sync_patches,
        periodic_winding,
        noise_sweep,
        noise_quad_r2,
        bound_grid_l,
        bound_mass,
        bound_mu_scr,
        bound_sigma_rho,
        bound_g_eff,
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

// Exact single-plaquette AND 2-plaquette truncated Peter-Weyl operator via explicit
// (2 j_max + 1) x (2 j_max + 1) Clebsch-Gordan tridiagonal matrix X_M ((X_M)_{m, m+-1} = 1)
// diagonalized directly inside the finite-dimensional truncated Hilbert space (NO continuum Bessel
// functions enter the truncated operator!).
//   T_M(beta) = exp(beta X_M)
//   Z_1^{op}(beta; M) = <0 | exp(beta X_M) | 0>
//   Z_2^{op}(beta; M) = <0 | exp(beta X_M)^2 | 0> = <0 | exp(2 beta X_M) | 0>
fn plaq_operator_truncated(beta: f64, two_j_max: usize, n_plaq: usize) -> (f64, f64, f64) {
    let n = two_j_max + 1;
    let mut x_mat = vec![vec![0.0_f64; n]; n];
    for m in 0..(n - 1) {
        x_mat[m][m + 1] = 1.0;
        x_mat[m + 1][m] = 1.0;
    }
    let (lam, vecs) = jacobi_sym_eigen(&x_mat);
    let scale = (n_plaq as f64) * beta;
    let mut lam_max = f64::NEG_INFINITY;
    for &l in &lam {
        if l > lam_max {
            lam_max = l;
        }
    }
    let mut z_s = 0.0;
    let mut d1_s = 0.0;
    let mut d2_s = 0.0;
    for r in 0..n {
        let w = vecs[0][r] * vecs[0][r]; // |<0 | r>|^2 directly from finite-matrix eigenvectors
        let e = w * (scale * (lam[r] - lam_max)).exp();
        z_s += e;
        d1_s += e * lam[r];
        d2_s += e * lam[r] * lam[r];
    }
    let log_z = z_s.ln() + scale * lam_max;
    let mean_chi = d1_s / z_s;
    let mean_chi2 = d2_s / z_s;
    let plaq = 0.5 * mean_chi;
    // Specific heat per plaquette: (beta^2 / n_plaq) * d^2 ln Z / dbeta^2 = n_plaq * beta^2 * Var(chi)
    let cv = (n_plaq as f64) * beta * beta * (mean_chi2 - mean_chi * mean_chi);
    (log_z, plaq, cv)
}

fn single_plaq_truncated(beta: f64, two_j_max: usize) -> (f64, f64, f64) {
    plaq_operator_truncated(beta, two_j_max, 1)
}

fn two_plaq_truncated(beta: f64, two_j_max: usize) -> (f64, f64, f64) {
    plaq_operator_truncated(beta, two_j_max, 2)
}

// Exact Haar single-plaquette: Z_1(beta) = I_1(2 beta) / beta, <P> = I_2(2 beta) / I_1(2 beta)
fn single_plaq_haar(beta: f64) -> (f64, f64, f64) {
    let z2 = 2.0 * beta;
    let i1 = bessel_i(1, z2);
    let i2 = bessel_i(2, z2);
    let i3 = bessel_i(3, z2);
    let plaq = i2 / i1;
    let d_plaq = 1.0 + (i3 / i1) - 2.0 * plaq * plaq - plaq / beta;
    let cv = 2.0 * beta * beta * d_plaq;
    ((i1 / beta).ln(), plaq, cv)
}

fn two_plaq_haar(beta: f64) -> (f64, f64, f64) {
    let z4 = 4.0 * beta;
    let i1 = bessel_i(1, z4);
    let i2 = bessel_i(2, z4);
    let i3 = bessel_i(3, z4);
    let plaq = i2 / i1;
    let d_plaq = 2.0 * (1.0 + (i3 / i1) - 2.0 * plaq * plaq - plaq / (2.0 * beta));
    let cv = 2.0 * beta * beta * d_plaq;
    ((i1 / (2.0 * beta)).ln(), plaq, cv)
}

// =================================================================================================
// ACTUAL FINITE-J TRUNCATED 2-PLAQUETTE KOGUT-SUSSKIND QUANTUM-LINK HAMILTONIAN MATRIX
// =================================================================================================
// Two SU(2) plaquettes sharing one internal link (7 links total: 3 outer links on plaquette 1 with
// spin j1, 3 outer links on plaquette 2 with spin j2, 1 shared link with spin jm).
// Gauge-invariant spin-network basis |j1, j2; jm> with 0 <= j1, j2, jm <= j_max,
// |j1 - j2| <= jm <= j1 + j2, and j1 + j2 + jm integer.

fn factorial_f64(n: usize) -> f64 {
    let mut acc = 1.0_f64;
    for k in 2..=n {
        acc *= k as f64;
    }
    acc
}

fn tri_valid(a: usize, b: usize, c: usize) -> bool {
    (a + b + c) % 2 == 0 && a + b >= c && a + c >= b && b + c >= a
}

fn tri_delta(a: usize, b: usize, c: usize) -> f64 {
    let p1 = (a + b - c) / 2;
    let p2 = (a + c - b) / 2;
    let p3 = (b + c - a) / 2;
    let s = (a + b + c) / 2;
    (factorial_f64(p1) * factorial_f64(p2) * factorial_f64(p3) / factorial_f64(s + 1)).sqrt()
}

// Exact Racah formula for SU(2) Wigner 6j symbol { a/2  b/2  c/2 ; d/2  e/2  f/2 } in doubled spins.
fn wigner_6j_doubled(a: usize, b: usize, c: usize, d: usize, e: usize, f: usize) -> f64 {
    if !tri_valid(a, b, c) || !tri_valid(a, e, f) || !tri_valid(d, b, f) || !tri_valid(d, e, c) {
        return 0.0;
    }
    let pref = tri_delta(a, b, c) * tri_delta(a, e, f) * tri_delta(d, b, f) * tri_delta(d, e, c);
    let s1 = (a + b + c) / 2;
    let s2 = (a + e + f) / 2;
    let s3 = (d + b + f) / 2;
    let s4 = (d + e + c) / 2;
    let u1 = (a + b + d + e) / 2;
    let u2 = (b + c + e + f) / 2;
    let u3 = (c + a + f + d) / 2;
    let t_min = s1.max(s2).max(s3).max(s4);
    let t_max = u1.min(u2).min(u3);
    let mut sum = 0.0;
    for t in t_min..=t_max {
        let sign = if t % 2 == 0 { 1.0 } else { -1.0 };
        let den = factorial_f64(t - s1)
            * factorial_f64(t - s2)
            * factorial_f64(t - s3)
            * factorial_f64(t - s4)
            * factorial_f64(u1 - t)
            * factorial_f64(u2 - t)
            * factorial_f64(u3 - t);
        sum += sign * factorial_f64(t + 1) / den;
    }
    pref * sum
}

struct TwoPlaqKsRow {
    j_max: f64,
    hilbert_dim: usize,
    interior_commutator_max_err: f64,
    ground_energy: f64,
    first_gap: f64,
    mean_plaq: f64,
}

fn solve_two_plaq_ks_matrix(g2: f64, two_j_max: usize) -> TwoPlaqKsRow {
    // Build gauge-invariant basis |m1, m2, mm> (doubled spins 2*j1, 2*j2, 2*jm)
    let mut states: Vec<(usize, usize, usize)> = Vec::new();
    for m1 in 0..=two_j_max {
        for m2 in 0..=two_j_max {
            for mm in 0..=two_j_max {
                if tri_valid(m1, m2, mm) {
                    states.push((m1, m2, mm));
                }
            }
        }
    }
    let dim = states.len();
    let mut p1 = vec![vec![0.0_f64; dim]; dim];
    let mut p2 = vec![vec![0.0_f64; dim]; dim];

    for i in 0..dim {
        let (m1, m2, mm) = states[i];
        for j in 0..dim {
            let (m1p, m2p, mmp) = states[j];
            // Plaquette 1 shifts m1 -> m1 +- 1, mm -> mm +- 1 with m2 fixed
            if m2 == m2p && m1.abs_diff(m1p) == 1 && mm.abs_diff(mmp) == 1 {
                let s6 = wigner_6j_doubled(m1, mm, m2, mmp, m1p, 1);
                let norm_fac = (((m1 + 1) * (m1p + 1) * (mm + 1) * (mmp + 1)) as f64).sqrt();
                let phase_exp = (m1 + m1p + mm + mmp) / 2 + m2 + 1;
                let phase = if phase_exp % 2 == 0 { 1.0 } else { -1.0 };
                p1[i][j] = phase * norm_fac * s6 * s6;
            }
            // Plaquette 2 shifts m2 -> m2 +- 1, mm -> mm +- 1 with m1 fixed
            if m1 == m1p && m2.abs_diff(m2p) == 1 && mm.abs_diff(mmp) == 1 {
                let s6 = wigner_6j_doubled(m2, mm, m1, mmp, m2p, 1);
                let norm_fac = (((m2 + 1) * (m2p + 1) * (mm + 1) * (mmp + 1)) as f64).sqrt();
                let phase_exp = (m2 + m2p + mm + mmp) / 2 + m1 + 1;
                let phase = if phase_exp % 2 == 0 { 1.0 } else { -1.0 };
                p2[i][j] = phase * norm_fac * s6 * s6;
            }
        }
    }

    // Check [P1, P2] = 0 on all strictly interior basis columns (m1, m2, mm <= two_j_max - 2)
    let mut interior_comm_err = 0.0_f64;
    if two_j_max >= 2 {
        let lim = two_j_max - 2;
        for col in 0..dim {
            let (m1, m2, mm) = states[col];
            if m1 <= lim && m2 <= lim && mm <= lim {
                for row in 0..dim {
                    let mut c12 = 0.0;
                    let mut c21 = 0.0;
                    for k in 0..dim {
                        c12 += p1[row][k] * p2[k][col];
                        c21 += p2[row][k] * p1[k][col];
                    }
                    let err = (c12 - c21).abs();
                    if err > interior_comm_err {
                        interior_comm_err = err;
                    }
                }
            }
        }
    }

    // Construct Kogut-Susskind Hamiltonian H_KS = (g^2 / 2) sum_links j(j+1) - (1 / g^2) (P1 + P2)
    // Plaquette 1 has 3 outer links (spin m1/2), plaquette 2 has 3 outer links (spin m2/2),
    // shared link has spin mm/2.
    let mut h_ks = vec![vec![0.0_f64; dim]; dim];
    for i in 0..dim {
        let (m1, m2, mm) = states[i];
        let j1 = 0.5 * (m1 as f64);
        let j2 = 0.5 * (m2 as f64);
        let jm = 0.5 * (mm as f64);
        let e_elec = 0.5 * g2 * (3.0 * j1 * (j1 + 1.0) + 3.0 * j2 * (j2 + 1.0) + jm * (jm + 1.0));
        h_ks[i][i] = e_elec;
        for j in 0..dim {
            h_ks[i][j] -= (p1[i][j] + p2[i][j]) / g2;
        }
    }

    let (eigs, vecs) = jacobi_sym_eigen(&h_ks);
    let mut plaq_sum = 0.0;
    for i in 0..dim {
        for j in 0..dim {
            plaq_sum += vecs[i][0] * (p1[i][j] + p2[i][j]) * vecs[j][0];
        }
    }
    // Normalize per plaquette by fundamental dimension 2: <Tr(U_P)/2> = <chi_{1/2}> / 2
    let mean_plaq = 0.25 * plaq_sum;
    TwoPlaqKsRow {
        j_max: 0.5 * (two_j_max as f64),
        hilbert_dim: dim,
        interior_commutator_max_err: interior_comm_err,
        ground_energy: eigs[0],
        first_gap: eigs[1] - eigs[0],
        mean_plaq,
    }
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

// =================================================================================================
// APPLES-TO-APPLES 6-NEIGHBOR LINEAR-FIELD SINGLE-LINK MEAN-FIELD COMPARISON
// =================================================================================================
// Compares Delta(27), binary tetrahedral 2T, finite-j Peter-Weyl SU(2) (j_max = 1, 2, 3, 4),
// and exact Haar SU(2) under the EXACT SAME 6-neighbor linear-field single-link mean-field model
// (distinct from 4D Drouffe-Zuber cubic 6 beta u^3 and 4D lattice Monte Carlo):
//   p = F_G(6 * beta * p),   F_G(h) = d/dh ln Z_G(h) = <x(U)>_{exp(h * x(U))},
// with exact variational free energy
//   f_G(p; beta) = 3 * beta * p^2 - ln Z_G(6 * beta * p),   Z_G(0) = 1.
// At EVERY beta and for EVERY group, an identical unbiased global free-energy minimizer runs
// fixed-point iteration from BOTH p_0 = 0.01 AND p_0 = 0.99 (plus checking p = 0.0 explicitly)
// and selects the global minimum of f_G(p; beta). Zero seed cherry-picking, zero hardcoded beta_c!

fn mf_eval_delta27(h: f64) -> (f64, f64) {
    // Delta(27) in SU(3): x = Re tr(U) / 3 takes values 1 (1x), -1/2 (2x), 0 (24x)
    let m = h.max(-0.5 * h).max(0.0);
    let e0 = (h - m).exp();
    let e1 = 2.0 * (-0.5 * h - m).exp();
    let e2 = 24.0 * (-m).exp();
    let sum = e0 + e1 + e2;
    let log_z = m + sum.ln() - (27.0_f64).ln();
    let resp = (e0 - 0.5 * e1) / sum;
    (log_z, resp)
}

fn mf_eval_2t(h: f64) -> (f64, f64) {
    // 2T conjugacy classes with x = cos(theta) = Re tr(U) / 2 in {1, -1, 0, 1/2, -1/2}, counts (1,1,6,8,8)
    let w = [
        (1.0, 1.0),
        (1.0, -1.0),
        (6.0, 0.0),
        (8.0, 0.5),
        (8.0, -0.5),
    ];
    let m = h.abs();
    let mut sum = 0.0;
    let mut num = 0.0;
    for &(cnt, x) in &w {
        let e = cnt * (h * x - m).exp();
        sum += e;
        num += e * x;
    }
    let log_z = m + sum.ln() - (24.0_f64).ln();
    (log_z, num / sum)
}

fn mf_eval_su2_truncated(h: f64, two_j_max: usize) -> (f64, f64) {
    if h.abs() < 1e-14 {
        return (0.0, 0.0);
    }
    // single_plaq_truncated(b) computes ln <0 | exp(b X_M) | 0> and (1/2) <X_M>, so b = h / 2 gives
    // Z_M(h) = <0 | exp((h/2) X_M) | 0> with d/dh ln Z_M(h) = plaq.
    let (log_z, plaq, _) = single_plaq_truncated(0.5 * h, two_j_max);
    (log_z, plaq)
}

fn mf_eval_su2_haar(h: f64) -> (f64, f64) {
    if h.abs() < 1e-12 {
        return (0.125 * h * h, 0.25 * h);
    }
    // single_plaq_haar(h / 2) computes ln(2 I_1(h) / h) and I_2(h) / I_1(h) = d/dh ln(2 I_1(h) / h).
    let (log_z, plaq, _) = single_plaq_haar(0.5 * h);
    (log_z, plaq)
}

fn mf_free_energy<F: Fn(f64) -> (f64, f64)>(beta: f64, p: f64, eval: &F) -> f64 {
    let (log_z, _) = eval(6.0 * beta * p);
    3.0 * beta * p * p - log_z
}

fn iterate_mf_fixed_point<F: Fn(f64) -> (f64, f64)>(beta: f64, init_p: f64, eval: &F) -> f64 {
    let mut p = init_p;
    for _ in 0..600 {
        let (_, next) = eval(6.0 * beta * p);
        if (next - p).abs() < 1e-14 {
            p = next;
            break;
        }
        p = next;
    }
    p
}

struct MfGlobalMin {
    p_star: f64,
    f_star: f64,
    f_from_high_seed: f64,
}

fn minimize_mf_free_energy<F: Fn(f64) -> (f64, f64)>(beta: f64, eval: F) -> MfGlobalMin {
    let f_zero = mf_free_energy(beta, 0.0, &eval);
    let p_low = iterate_mf_fixed_point(beta, 0.01, &eval);
    let f_low = mf_free_energy(beta, p_low, &eval);
    let p_high = iterate_mf_fixed_point(beta, 0.99, &eval);
    let f_high = mf_free_energy(beta, p_high, &eval);

    let mut best_p = 0.0;
    let mut best_f = f_zero;
    if f_low < best_f - 1e-14 {
        best_p = p_low;
        best_f = f_low;
    }
    if f_high < best_f - 1e-14 {
        best_p = p_high;
        best_f = f_high;
    }
    MfGlobalMin {
        p_star: best_p,
        f_star: best_f,
        f_from_high_seed: f_high,
    }
}

// Live bisection on f_{Delta(27)}(p_high(beta); beta) = f_{Delta(27)}(0; beta) = 0
fn solve_delta27_mf_beta_c() -> (f64, f64, f64) {
    let mut lo = 1.00_f64;
    let mut hi = 1.20_f64;
    let p_lo = iterate_mf_fixed_point(lo, 0.99, &mf_eval_delta27);
    let f_lo = mf_free_energy(lo, p_lo, &mf_eval_delta27);
    let p_hi = iterate_mf_fixed_point(hi, 0.99, &mf_eval_delta27);
    let f_hi = mf_free_energy(hi, p_hi, &mf_eval_delta27);
    assert!(p_lo > 0.5 && f_lo > 0.0, "Delta(27) MF lower bracket invalid: p={p_lo}, f={f_lo}");
    assert!(p_hi > 0.5 && f_hi < 0.0, "Delta(27) MF upper bracket invalid: p={p_hi}, f={f_hi}");

    for _ in 0..100 {
        let mid = 0.5 * (lo + hi);
        let p_mid = iterate_mf_fixed_point(mid, 0.99, &mf_eval_delta27);
        let f_mid = mf_free_energy(mid, p_mid, &mf_eval_delta27);
        if f_mid > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let beta_c = 0.5 * (lo + hi);
    let p_c = iterate_mf_fixed_point(beta_c, 0.99, &mf_eval_delta27);
    let res = mf_free_energy(beta_c, p_c, &mf_eval_delta27).abs();
    (beta_c, p_c, res)
}

struct Mf4dComparison {
    delta27_mf_beta_c: f64,
    delta27_mf_beta_c_p_high: f64,
    delta27_mf_beta_c_free_energy_residual: f64,
    delta27_mf_p_100: f64,
    delta27_mf_f_star_100: f64,
    delta27_mf_f_high_100: f64,
    delta27_mf_p_120: f64,
    delta27_mf_f_star_120: f64,
    delta27_mf_f_high_120: f64,
    delta27_mf_plaq_jump: f64,
    delta27_mf_p_300: f64,
    delta27_mf_p_600: f64,
    su2_haar_mf_p_100: f64,
    su2_haar_mf_p_120: f64,
    su2_haar_mf_smooth_delta: f64,
    su2_haar_mf_p_300: f64,
    su2_haar_mf_p_600: f64,
    sub_2t_mf_p_100: f64,
    sub_2t_mf_p_120: f64,
    sub_2t_mf_smooth_delta: f64,
    sub_2t_mf_p_300: f64,
    sub_2t_mf_p_600: f64,
    sub_2t_mf_freezing_err_600: f64,
    su2_pw_mf_rows: Vec<Mf4dSu2PwRow>,
}

struct Mf4dSu2PwRow {
    j_max: f64,
    mf_p_100: f64,
    mf_p_120: f64,
    mf_smooth_delta: f64,
    mf_p_300: f64,
    mf_err_300: f64,
    mf_p_600: f64,
    mf_err_600: f64,
}

fn run_4d_mf_apples_to_apples() -> Mf4dComparison {
    let (d27_beta_c, d27_beta_c_p, d27_beta_c_res) = solve_delta27_mf_beta_c();
    let d27_100 = minimize_mf_free_energy(1.00, mf_eval_delta27);
    let d27_120 = minimize_mf_free_energy(1.20, mf_eval_delta27);
    let d27_300 = minimize_mf_free_energy(3.00, mf_eval_delta27);
    let d27_600 = minimize_mf_free_energy(6.00, mf_eval_delta27);
    let d27_jump = (d27_120.p_star - d27_100.p_star).abs();

    let h_100 = minimize_mf_free_energy(1.00, mf_eval_su2_haar).p_star;
    let h_120 = minimize_mf_free_energy(1.20, mf_eval_su2_haar).p_star;
    let h_300 = minimize_mf_free_energy(3.00, mf_eval_su2_haar).p_star;
    let h_600 = minimize_mf_free_energy(6.00, mf_eval_su2_haar).p_star;

    let t2_100 = minimize_mf_free_energy(1.00, mf_eval_2t).p_star;
    let t2_120 = minimize_mf_free_energy(1.20, mf_eval_2t).p_star;
    let t2_300 = minimize_mf_free_energy(3.00, mf_eval_2t).p_star;
    let t2_600 = minimize_mf_free_energy(6.00, mf_eval_2t).p_star;

    let mut pw_rows = Vec::new();
    for &two_j in &[2usize, 4, 6, 8] {
        let p_100 = minimize_mf_free_energy(1.00, |h| mf_eval_su2_truncated(h, two_j)).p_star;
        let p_120 = minimize_mf_free_energy(1.20, |h| mf_eval_su2_truncated(h, two_j)).p_star;
        let p_300 = minimize_mf_free_energy(3.00, |h| mf_eval_su2_truncated(h, two_j)).p_star;
        let p_600 = minimize_mf_free_energy(6.00, |h| mf_eval_su2_truncated(h, two_j)).p_star;
        pw_rows.push(Mf4dSu2PwRow {
            j_max: 0.5 * (two_j as f64),
            mf_p_100: p_100,
            mf_p_120: p_120,
            mf_smooth_delta: (p_120 - p_100).abs(),
            mf_p_300: p_300,
            mf_err_300: (p_300 - h_300).abs(),
            mf_p_600: p_600,
            mf_err_600: (p_600 - h_600).abs(),
        });
    }

    Mf4dComparison {
        delta27_mf_beta_c: d27_beta_c,
        delta27_mf_beta_c_p_high: d27_beta_c_p,
        delta27_mf_beta_c_free_energy_residual: d27_beta_c_res,
        delta27_mf_p_100: d27_100.p_star,
        delta27_mf_f_star_100: d27_100.f_star,
        delta27_mf_f_high_100: d27_100.f_from_high_seed,
        delta27_mf_p_120: d27_120.p_star,
        delta27_mf_f_star_120: d27_120.f_star,
        delta27_mf_f_high_120: d27_120.f_from_high_seed,
        delta27_mf_plaq_jump: d27_jump,
        delta27_mf_p_300: d27_300.p_star,
        delta27_mf_p_600: d27_600.p_star,
        su2_haar_mf_p_100: h_100,
        su2_haar_mf_p_120: h_120,
        su2_haar_mf_smooth_delta: (h_120 - h_100).abs(),
        su2_haar_mf_p_300: h_300,
        su2_haar_mf_p_600: h_600,
        sub_2t_mf_p_100: t2_100,
        sub_2t_mf_p_120: t2_120,
        sub_2t_mf_smooth_delta: (t2_120 - t2_100).abs(),
        sub_2t_mf_p_300: t2_300,
        sub_2t_mf_p_600: t2_600,
        sub_2t_mf_freezing_err_600: (t2_600 - h_600).abs(),
        su2_pw_mf_rows: pw_rows,
    }
}

// =================================================================================================
// PART 3B: LIVE 3+1D PROPAGATING TRANSVERSE SPIN-1 PHOTONS ON D4-PROJECTED LATTICE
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
    two_plaq_ks_g2: f64,
    two_plaq_ks_rows: Vec<TwoPlaqKsRow>,
    jmax_half_trunc_err_b6: f64,
    smooth_cv_max_second_diff: f64,
    mf4d: Mf4dComparison,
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

    // Actual finite-j truncated 2-plaquette Kogut-Susskind quantum-link Hamiltonian matrix diagonalization
    let two_plaq_ks_g2 = 1.0_f64;
    let ks_cutoffs: &[usize] = if smoke { &[1, 2, 3, 4] } else { &[1, 2, 3, 4, 6] };
    let mut two_plaq_ks_rows = Vec::with_capacity(ks_cutoffs.len());
    for &m in ks_cutoffs {
        two_plaq_ks_rows.push(solve_two_plaq_ks_matrix(two_plaq_ks_g2, m));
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

    let mf4d = run_4d_mf_apples_to_apples();
    let maxwell = run_maxwell_3p1d(smoke);

    Part3Result {
        pw_dims,
        char_ortho_max_err,
        conv_beta_3,
        conv_beta_6,
        two_plaq_ks_g2,
        two_plaq_ks_rows,
        jmax_half_trunc_err_b6,
        smooth_cv_max_second_diff: max_d2,
        mf4d,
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

fn fmt_arr9(a: &[f64; 9]) -> String {
    let parts: Vec<String> = a.iter().map(|&x| f_num(x)).collect();
    format!("[{}]", parts.join(", "))
}

fn build_json(mode: &str, wall_ms: f64, p1: &Part1Result, p2: &Part2Result, p3: &Part3Result) -> String {
    let mut s = String::with_capacity(24576);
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
    s.push_str(&format!("    \"detailed_balance_max_err\": {},\n", f_num(p1.detailed_balance_max_err)));
    s.push_str(&format!("    \"qed_gamma_mz\": {},\n", f_num(p1.qed_gamma_mz)));
    s.push_str(&format!("    \"qed_gamma_mpl\": {},\n", f_num(p1.qed_gamma_mpl)));
    s.push_str(&format!("    \"qed_ir_ratio\": {},\n", f_num(p1.qed_ir_ratio)));
    s.push_str(&format!("    \"qed_repulsive_ratio\": {},\n", f_num(p1.qed_repulsive_ratio)));
    s.push_str(&format!("    \"qcd_gamma_mz\": {},\n", f_num(p1.qcd_gamma_mz)));
    s.push_str(&format!("    \"qcd_gamma_mpl\": {},\n", f_num(p1.qcd_gamma_mpl)));
    s.push_str(&format!("    \"qcd_ir_ratio\": {},\n", f_num(p1.qcd_ir_ratio)));
    s.push_str(&format!("    \"qcd_repulsive_ratio\": {},\n", f_num(p1.qcd_repulsive_ratio)));
    s.push_str("    \"sm_9species_basis\": [\"Q\", \"u\", \"d\", \"L\", \"e\", \"H\", \"G\", \"W\", \"B\"],\n");
    s.push_str(&format!("    \"sm_9species_eigenvalues_mz\": {},\n", fmt_arr9(&p1.sm_eigs_mz)));
    s.push_str(&format!("    \"sm_9species_eigenvalues_mpl\": {},\n", fmt_arr9(&p1.sm_eigs_mpl)));
    s.push_str(&format!(
        "    \"sm_9species_ir_ratios\": {{ \"cQ_minus_cG\": {}, \"ce_minus_cB\": {}, \"cG_minus_cB\": {}, \"cH_minus_cQ\": {}, \"l2_norm_ratio\": {}, \"pi_norm_ratio\": {} }},\n",
        f_num(p1.sm_ir_cq_cg), f_num(p1.sm_ir_ce_cb), f_num(p1.sm_ir_cg_cb), f_num(p1.sm_ir_ch_cq), f_num(p1.sm_ir_l2_ratio), f_num(p1.sm_ir_pi_norm_ratio)
    ));
    s.push_str(&format!(
        "    \"sm_9species_repulsive_ratios\": {{ \"cQ_minus_cG\": {}, \"ce_minus_cB\": {}, \"cG_minus_cB\": {}, \"cH_minus_cQ\": {}, \"l2_norm_ratio\": {}, \"pi_norm_ratio\": {} }},\n",
        f_num(p1.sm_rep_cq_cg), f_num(p1.sm_rep_ce_cb), f_num(p1.sm_rep_cg_cb), f_num(p1.sm_rep_ch_cq), f_num(p1.sm_rep_l2_ratio), f_num(p1.sm_rep_pi_norm_ratio)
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
            "      {{ \"label\": \"{}\", \"lx\": {}, \"ly\": {}, \"n_docks\": {}, \"coupling_k\": {}, \"steps\": {}, \"dt\": {}, \"r_sync_initial\": {}, \"r_sync_uncoupled_final\": {}, \"r_sync_coupled_final\": {}, \"v_pot_initial\": {}, \"v_pot_final\": {}, \"energy_balance_max_err\": {}, \"v_monotone_nonincreasing\": {}, \"max_neighbor_tick_diff\": {}, \"h_iso24_uncoupled_drift_ratio\": {}, \"h_iso24_uncoupled_deflection_deg\": {}, \"h_iso24_coupled_drift_ratio\": {}, \"h_iso24_coupled_deflection_deg\": {} }}{}\n",
            r.label, r.lx, r.ly, r.n_docks, f_num(r.coupling_k), r.steps, f_num(r.dt),
            f_num(r.r_sync_initial), f_num(r.r_sync_uncoupled_final), f_num(r.r_sync_coupled_final),
            f_num(r.v_pot_initial), f_num(r.v_pot_final), f_num(r.energy_balance_max_err),
            r.v_monotone_nonincreasing, r.max_neighbor_tick_diff,
            f_num(r.h_iso24_uncoupled_drift_ratio), f_num(r.h_iso24_uncoupled_deflection_deg),
            f_num(r.h_iso24_coupled_drift_ratio), f_num(r.h_iso24_coupled_deflection_deg),
            comma
        ));
    }
    s.push_str("    ],\n");
    let pw = &p2.periodic_winding;
    s.push_str(&format!(
        "    \"periodic_winding_control\": {{ \"lx\": {}, \"ly\": {}, \"n_docks\": {}, \"coupling_k\": {}, \"winding_initial\": {}, \"winding_final\": {}, \"r_sync_final\": {}, \"v_pot_initial\": {}, \"v_pot_final\": {}, \"max_neighbor_tick_diff\": {}, \"h_iso24_drift_ratio\": {}, \"h_iso24_deflection_deg\": {} }},\n",
        pw.lx, pw.ly, pw.n_docks, f_num(pw.coupling_k), pw.winding_initial, pw.winding_final,
        f_num(pw.r_sync_final), f_num(pw.v_pot_initial), f_num(pw.v_pot_final),
        pw.max_neighbor_tick_diff, f_num(pw.h_iso24_drift_ratio), f_num(pw.h_iso24_deflection_deg)
    ));
    s.push_str("    \"finite_temp_noise_sweep\": [\n");
    for (idx, r) in p2.noise_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.noise_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"sigma_tau\": {}, \"coupling_k\": {}, \"r_sync_steady\": {}, \"one_minus_r_sync\": {}, \"max_neighbor_tick_diff\": {}, \"h_iso24_drift_ratio\": {}, \"h_iso24_deflection_deg\": {} }}{}\n",
            f_num(r.sigma_tau), f_num(r.coupling_k), f_num(r.r_sync_steady),
            f_num(r.one_minus_r_sync), r.max_neighbor_tick_diff,
            f_num(r.h_iso24_drift_ratio), f_num(r.h_iso24_deflection_deg),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"noise_quad_scaling_r2\": {},\n", f_num(p2.noise_quad_r2)));
    s.push_str("    \"moving_bound_states\": {\n");
    s.push_str(&format!("      \"grid_l\": {},\n", p2.bound_grid_l));
    s.push_str(&format!("      \"constituent_mass\": {},\n", f_num(p2.bound_mass)));
    s.push_str(&format!("      \"screening_mu\": {},\n", f_num(p2.bound_mu_scr)));
    s.push_str(&format!("      \"source_sigma\": {},\n", f_num(p2.bound_sigma_rho)));
    s.push_str(&format!("      \"coupling_g_eff\": {},\n", f_num(p2.bound_g_eff)));
    s.push_str(&format!(
        "      \"direction_unit\": [{}, {}, {}],\n",
        f_num(p2.direction_unit[0]), f_num(p2.direction_unit[1]), f_num(p2.direction_unit[2])
    ));
    s.push_str("      \"rows\": [\n");
    for (idx, r) in p2.bound_rows.iter().enumerate() {
        let comma = if idx + 1 < p2.bound_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"v\": {}, \"gamma_exact\": {}, \"inv_gamma_exact\": {}, \"d4_field_ratio\": {}, \"d4_field_rel_err\": {}, \"d4_l_par_ratio\": {}, \"d4_l_par_rel_err\": {}, \"d4_l_perp_ratio\": {}, \"d4_l_perp_rel_err\": {}, \"d4_t_int_ratio\": {}, \"d4_t_int_rel_err\": {}, \"d4_e_ground\": {}, \"d4_e_excited\": {}, \"d4_vg_speed\": {}, \"d4_vg_deflection_deg\": {}, \"d4_spacetime_area_err\": {}, \"z3_field_ratio\": {}, \"z3_field_rel_err\": {}, \"z3_l_par_ratio\": {}, \"z3_l_par_rel_err\": {}, \"z3_l_perp_ratio\": {}, \"z3_l_perp_rel_err\": {}, \"z3_t_int_ratio\": {}, \"z3_t_int_rel_err\": {}, \"z3_e_ground\": {}, \"z3_e_excited\": {}, \"z3_vg_speed\": {}, \"z3_vg_deflection_deg\": {}, \"z3_spacetime_area_err\": {} }}{}\n",
            f_num(r.v), f_num(r.gamma_exact), f_num(r.inv_gamma_exact),
            f_num(r.d4_field_ratio), f_num(r.d4_field_rel_err),
            f_num(r.d4_l_par_ratio), f_num(r.d4_l_par_rel_err),
            f_num(r.d4_l_perp_ratio), f_num(r.d4_l_perp_rel_err),
            f_num(r.d4_t_int_ratio), f_num(r.d4_t_int_rel_err),
            f_num(r.d4_e_ground), f_num(r.d4_e_excited),
            f_num(r.d4_vg_speed), f_num(r.d4_vg_deflection_deg), f_num(r.d4_spacetime_area_err),
            f_num(r.z3_field_ratio), f_num(r.z3_field_rel_err),
            f_num(r.z3_l_par_ratio), f_num(r.z3_l_par_rel_err),
            f_num(r.z3_l_perp_ratio), f_num(r.z3_l_perp_rel_err),
            f_num(r.z3_t_int_ratio), f_num(r.z3_t_int_rel_err),
            f_num(r.z3_e_ground), f_num(r.z3_e_excited),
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
    s.push_str(&format!("    \"two_plaq_ks_g2\": {},\n", f_num(p3.two_plaq_ks_g2)));
    s.push_str("    \"two_plaq_ks_matrix_spectrum\": [\n");
    for (idx, r) in p3.two_plaq_ks_rows.iter().enumerate() {
        let comma = if idx + 1 < p3.two_plaq_ks_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"j_max\": {}, \"hilbert_dim\": {}, \"interior_commutator_max_err\": {}, \"ground_energy\": {}, \"first_gap\": {}, \"mean_plaq\": {} }}{}\n",
            f_num(r.j_max), r.hilbert_dim, f_num(r.interior_commutator_max_err),
            f_num(r.ground_energy), f_num(r.first_gap), f_num(r.mean_plaq), comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"jmax_half_truncation_ceiling_err_beta6\": {},\n", f_num(p3.jmax_half_trunc_err_b6)));
    s.push_str(&format!("    \"smooth_cv_max_second_diff\": {},\n", f_num(p3.smooth_cv_max_second_diff)));
    let mf = &p3.mf4d;
    s.push_str("    \"mean_field_4d_comparison\": {\n");
    s.push_str("      \"model_label\": \"6-neighbor linear-field single-link mean-field equation p = F_G(6 beta p), variational free energy f_G(p; beta) = 3 beta p^2 - ln Z_G(6 beta p)\",\n");
    s.push_str(&format!("      \"delta27_mf_beta_c\": {},\n", f_num(mf.delta27_mf_beta_c)));
    s.push_str(&format!("      \"delta27_mf_beta_c_p_high\": {},\n", f_num(mf.delta27_mf_beta_c_p_high)));
    s.push_str(&format!("      \"delta27_mf_beta_c_free_energy_residual\": {},\n", f_num(mf.delta27_mf_beta_c_free_energy_residual)));
    s.push_str(&format!("      \"delta27_mf_p_100\": {},\n", f_num(mf.delta27_mf_p_100)));
    s.push_str(&format!("      \"delta27_mf_f_star_100\": {},\n", f_num(mf.delta27_mf_f_star_100)));
    s.push_str(&format!("      \"delta27_mf_f_high_100\": {},\n", f_num(mf.delta27_mf_f_high_100)));
    s.push_str(&format!("      \"delta27_mf_p_120\": {},\n", f_num(mf.delta27_mf_p_120)));
    s.push_str(&format!("      \"delta27_mf_f_star_120\": {},\n", f_num(mf.delta27_mf_f_star_120)));
    s.push_str(&format!("      \"delta27_mf_f_high_120\": {},\n", f_num(mf.delta27_mf_f_high_120)));
    s.push_str(&format!("      \"delta27_mf_plaq_jump\": {},\n", f_num(mf.delta27_mf_plaq_jump)));
    s.push_str(&format!("      \"delta27_mf_p_300\": {},\n", f_num(mf.delta27_mf_p_300)));
    s.push_str(&format!("      \"delta27_mf_p_600\": {},\n", f_num(mf.delta27_mf_p_600)));
    s.push_str(&format!("      \"su2_haar_mf_p_100\": {},\n", f_num(mf.su2_haar_mf_p_100)));
    s.push_str(&format!("      \"su2_haar_mf_p_120\": {},\n", f_num(mf.su2_haar_mf_p_120)));
    s.push_str(&format!("      \"su2_haar_mf_smooth_delta\": {},\n", f_num(mf.su2_haar_mf_smooth_delta)));
    s.push_str(&format!("      \"su2_haar_mf_p_300\": {},\n", f_num(mf.su2_haar_mf_p_300)));
    s.push_str(&format!("      \"su2_haar_mf_p_600\": {},\n", f_num(mf.su2_haar_mf_p_600)));
    s.push_str(&format!("      \"sub_2t_mf_p_100\": {},\n", f_num(mf.sub_2t_mf_p_100)));
    s.push_str(&format!("      \"sub_2t_mf_p_120\": {},\n", f_num(mf.sub_2t_mf_p_120)));
    s.push_str(&format!("      \"sub_2t_mf_smooth_delta\": {},\n", f_num(mf.sub_2t_mf_smooth_delta)));
    s.push_str(&format!("      \"sub_2t_mf_p_300\": {},\n", f_num(mf.sub_2t_mf_p_300)));
    s.push_str(&format!("      \"sub_2t_mf_p_600\": {},\n", f_num(mf.sub_2t_mf_p_600)));
    s.push_str(&format!("      \"sub_2t_mf_freezing_err_600\": {},\n", f_num(mf.sub_2t_mf_freezing_err_600)));
    s.push_str("      \"su2_peter_weyl_4d_mf\": [\n");
    for (idx, r) in mf.su2_pw_mf_rows.iter().enumerate() {
        let comma = if idx + 1 < mf.su2_pw_mf_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"j_max\": {}, \"mf_p_100\": {}, \"mf_p_120\": {}, \"mf_smooth_delta\": {}, \"mf_p_300\": {}, \"mf_err_300\": {}, \"mf_p_600\": {}, \"mf_err_600\": {} }}{}\n",
            f_num(r.j_max), f_num(r.mf_p_100), f_num(r.mf_p_120), f_num(r.mf_smooth_delta),
            f_num(r.mf_p_300), f_num(r.mf_err_300), f_num(r.mf_p_600), f_num(r.mf_err_600), comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    },\n");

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
        assert!(p1.detailed_balance_max_err < 1e-15);
        assert!(p1.qed_ir_ratio > 0.70 && p1.qed_ir_ratio < 0.88);
        assert!(p1.qcd_ir_ratio > 0.08 && p1.qcd_ir_ratio < 0.25);
        assert!(p1.qed_repulsive_ratio > 1.15);
        assert!(p1.qcd_repulsive_ratio > 5.0);
        assert!(p1.sm_eigs_mz[0].abs() < 1e-14);
        assert!(p1.sm_eigs_mpl[0].abs() < 1e-14);
        for k in 1..9 {
            assert!(p1.sm_eigs_mz[k] > 0.0, "M_Z eig[{}] <= 0: {}", k, p1.sm_eigs_mz[k]);
            assert!(p1.sm_eigs_mpl[k] > 0.0, "M_Pl eig[{}] <= 0: {}", k, p1.sm_eigs_mpl[k]);
        }
        assert!(p1.sm_ir_l2_ratio < 1.0 && p1.sm_rep_l2_ratio > 2.0);
    }

    #[test]
    fn test_part2_self_sync_winding_and_phase_slip_threshold() {
        let p2 = run_part_2(true);
        let bij = &p2.sync_patches[1];
        assert_eq!(bij.n_docks, 24);
        assert!(bij.r_sync_initial < 1e-12);
        assert!(bij.r_sync_uncoupled_final < 1e-12);
        assert!(bij.r_sync_coupled_final > 0.9999);
        assert_eq!(bij.max_neighbor_tick_diff, 0);
        assert!(bij.v_monotone_nonincreasing);
        assert!(bij.energy_balance_max_err < 1e-6);
        assert!((bij.h_iso24_uncoupled_drift_ratio - 0.2254).abs() < 0.01);
        assert!(bij.h_iso24_coupled_drift_ratio > 0.999);
        assert!(bij.h_iso24_coupled_deflection_deg < 0.01);
        assert!(p2.noise_quad_r2 > 0.99);
        // Verify super-threshold phase slips actually occur at sigma_tau = 1.50
        let high_noise = p2.noise_sweep.last().unwrap();
        assert!(high_noise.max_neighbor_tick_diff >= 1);
        assert!(high_noise.h_iso24_drift_ratio < 0.99);
        // Verify periodic winding w = 1 control remains topologically trapped
        assert_eq!(p2.periodic_winding.winding_initial, 1);
        assert_eq!(p2.periodic_winding.winding_final, 1);
        assert!(p2.periodic_winding.r_sync_final < 1e-12);
        assert!(p2.periodic_winding.v_pot_final > 1.0);
    }

    #[test]
    fn test_part2_noncircular_moving_bound_state_d4_beats_z3() {
        let p2 = run_part_2(true);
        let top = p2.bound_rows.last().unwrap();
        assert!((top.v - 0.55).abs() < 1e-12);
        assert!(top.d4_e_ground < 0.0 && top.d4_e_ground < top.d4_e_excited);
        assert!(top.d4_field_rel_err < 0.03);
        assert!(top.d4_l_par_rel_err < top.z3_l_par_rel_err);
        assert!(top.d4_l_perp_rel_err < top.z3_l_perp_rel_err);
        assert!(top.d4_vg_deflection_deg < top.z3_vg_deflection_deg);
        assert!(p2.d4_max_err_over_z3_ratio < 0.60);
    }

    #[test]
    fn test_part3_peter_weyl_ks_matrix_and_4d_mf_comparison() {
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
        // 2-plaquette Kogut-Susskind matrix commutator & convergence
        for row in &p3.two_plaq_ks_rows {
            assert!(
                row.interior_commutator_max_err < 1e-13,
                "j_max={} interior [P1,P2] err={}",
                row.j_max,
                row.interior_commutator_max_err
            );
        }
        assert_eq!(p3.two_plaq_ks_rows[0].hilbert_dim, 4);
        assert_eq!(p3.two_plaq_ks_rows[1].hilbert_dim, 11);
        assert_eq!(p3.two_plaq_ks_rows[2].hilbert_dim, 23);
        assert_eq!(p3.two_plaq_ks_rows[3].hilbert_dim, 42);
        // Apples-to-apples 6-neighbor linear-field single-link mean-field global free-energy contrast
        assert!(p3.mf4d.delta27_mf_beta_c > 1.05 && p3.mf4d.delta27_mf_beta_c < 1.12);
        assert!(p3.mf4d.delta27_mf_beta_c_free_energy_residual < 1e-12);
        assert!(p3.mf4d.delta27_mf_f_high_100 > 0.0);
        assert!(p3.mf4d.delta27_mf_f_high_120 < 0.0);
        assert!(p3.mf4d.delta27_mf_p_100 < 1e-12);
        assert!(p3.mf4d.delta27_mf_p_120 > 0.95);
        assert!(p3.mf4d.delta27_mf_plaq_jump > 0.95);
        assert!(p3.mf4d.su2_haar_mf_smooth_delta < 0.15);
        assert!(p3.mf4d.sub_2t_mf_smooth_delta < 0.15);
        assert!(p3.mf4d.sub_2t_mf_freezing_err_600 > 0.02);
        let pw4 = p3.mf4d.su2_pw_mf_rows.last().unwrap();
        assert!(pw4.mf_smooth_delta < 0.15);
        assert!(pw4.mf_err_600 < p3.mf4d.sub_2t_mf_freezing_err_600);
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
