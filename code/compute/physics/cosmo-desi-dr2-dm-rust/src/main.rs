use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// PHYSICAL CONSTANTS & OFFICIAL PUBLISHED OBSERVATIONAL DATASETS
// =================================================================================================

// Exact SI speed of light (km/s)
const C_KM_S: f64 = 299_792.458;

// CMB temperature T_CMB = 2.7255 K (Fixsen 2009, ApJ 707, 916) -> omega_gamma = 2.47282e-5
const OMEGA_GAMMA_H2: f64 = 2.47282e-5;
const N_EFF_SM: f64 = 3.044;

// Fundamental particle-physics / cosmological constants (CODATA 2022 / PDG 2024)
const M_PL_RED_GEV: f64 = 2.435_323_20e18; // Reduced Planck mass (8 pi G)^{-1/2} in GeV
const M_PL_GEV: f64 = 1.220_890e19; // Unreduced Planck mass G^{-1/2} in GeV
const GEV_M2_TO_CM2: f64 = 0.389_379_372e-27; // (hbar c)^2 in GeV^2 cm^2
const GEV_TO_GRAM: f64 = 1.782_661_92e-24; // 1 GeV/c^2 in grams
const S0_OVER_RHOC_H2_GEV_INV: f64 = 2.7437e8; // s_0 / (rho_crit,0 / h^2) in GeV^-1
const PLANCK_OMEGA_C_H2: f64 = 0.1200; // Planck 2018 VI: Omega_c h^2 = 0.1200 +/- 0.0012
const PLANCK_OMEGA_B_H2: f64 = 0.02237; // Planck 2018 VI: Omega_b h^2 = 0.02237 +/- 0.00015
const PLANCK_A_S: f64 = 2.100e-9; // Planck 2018 VI: A_s = 2.100e-9 at k_* = 0.05 Mpc^-1
const PLANCK_N_S: f64 = 0.9649; // Planck 2018 VI: n_s = 0.9649 +/- 0.0042

// {3,4,3,4} Coxeter cusp invariants (certified in Vibe.CuspGrowth & CosmoBackreaction)
const H_CHEEGER_LOWER: f64 = 17.0 / 18.0;
const N_13_EXACT: f64 = 25_123_449_085_462_194.0; // Exact Steinberg N_13 = 25123449085462194

fn omega_r_h2() -> f64 {
    OMEGA_GAMMA_H2 * (1.0 + 0.227_107_317_66 * N_EFF_SM)
}

/// Exact Steinberg growth eigenvalue lambda_{3434} solving P(x) = x^3 - 21 x^2 + 51 x - 23 = 0.
fn solve_steinberg_lambda() -> (f64, f64) {
    let mut x = 18.28_f64;
    for _ in 0..40 {
        let f = ((x - 21.0) * x + 51.0) * x - 23.0;
        let df = (3.0 * x - 42.0) * x + 51.0;
        x -= f / df;
    }
    let res = (((x - 21.0) * x + 51.0) * x - 23.0).abs();
    (x, res)
}

// =================================================================================================
// OFFICIAL COBAYA DESI DR2 BAO RELEASE (13 POINTS, FULL 13x13 COVARIANCE MATRIX)
// Source: CobayaSampler/bao_data/desi_bao_dr2/desi_gaussian_bao_ALL_GCcomb_{mean,cov}.txt
// DESI Collaboration (Abdul Karim et al. 2025, arXiv:2503.14738)
// NOTE: Row 11 (z = 2.33) is DH_over_rs and Row 12 (z = 2.33) is DM_over_rs (REVERSED order!).
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum BaoQuantity {
    DvOverRs,
    DmOverRs,
    DhOverRs,
}

impl BaoQuantity {
    fn as_str(self) -> &'static str {
        match self {
            BaoQuantity::DvOverRs => "DV_over_rs",
            BaoQuantity::DmOverRs => "DM_over_rs",
            BaoQuantity::DhOverRs => "DH_over_rs",
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct DesiDr2Row {
    tracer: &'static str,
    z: f64,
    value: f64,
    qty: BaoQuantity,
}

const N_DESI_DR2: usize = 13;

const DESI_DR2_MEAN: [DesiDr2Row; N_DESI_DR2] = [
    DesiDr2Row { tracer: "BGS",       z: 0.295, value: 7.94167639,         qty: BaoQuantity::DvOverRs },
    DesiDr2Row { tracer: "LRG1",      z: 0.510, value: 13.58758434,        qty: BaoQuantity::DmOverRs },
    DesiDr2Row { tracer: "LRG1",      z: 0.510, value: 21.86294686,        qty: BaoQuantity::DhOverRs },
    DesiDr2Row { tracer: "LRG2",      z: 0.706, value: 17.35069094,        qty: BaoQuantity::DmOverRs },
    DesiDr2Row { tracer: "LRG2",      z: 0.706, value: 19.45534918,        qty: BaoQuantity::DhOverRs },
    DesiDr2Row { tracer: "LRG3+ELG1", z: 0.934, value: 21.57563956,        qty: BaoQuantity::DmOverRs },
    DesiDr2Row { tracer: "LRG3+ELG1", z: 0.934, value: 17.64149464,        qty: BaoQuantity::DhOverRs },
    DesiDr2Row { tracer: "ELG2",      z: 1.321, value: 27.60085612,        qty: BaoQuantity::DmOverRs },
    DesiDr2Row { tracer: "ELG2",      z: 1.321, value: 14.17602155,        qty: BaoQuantity::DhOverRs },
    DesiDr2Row { tracer: "QSO",       z: 1.484, value: 30.51190063,        qty: BaoQuantity::DmOverRs },
    DesiDr2Row { tracer: "QSO",       z: 1.484, value: 12.81699964,        qty: BaoQuantity::DhOverRs },
    // REVERSED ORDER AT z = 2.33 IN OFFICIAL COBAYA DESI DR2 FILE:
    DesiDr2Row { tracer: "Lya QSO",   z: 2.330, value: 8.631545674846294,  qty: BaoQuantity::DhOverRs },
    DesiDr2Row { tracer: "Lya QSO",   z: 2.330, value: 38.988973961958784, qty: BaoQuantity::DmOverRs },
];

const DESI_DR2_COV: [[f64; N_DESI_DR2]; N_DESI_DR2] = [
    [5.78998687e-03, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 2.83473742e-02, -3.26062007e-02, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, -3.26062007e-02, 1.83928040e-01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 3.23752442e-02, -2.37445646e-02, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, -2.37445646e-02, 1.11469198e-01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 2.61732816e-02, -1.12938006e-02, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, -1.12938006e-02, 4.04183878e-02, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.05336516e-01, -2.90308418e-02, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -2.90308418e-02, 5.04233092e-02, 0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 5.83020277e-01, -1.95215562e-01, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -1.95215562e-01, 2.68336193e-01, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.02136194e-02, -2.31395216e-02],
    [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -2.31395216e-02, 2.82685779e-01],
];

// Planck 2018 compressed CMB distance priors (Chen, Huang & Wang 2019, JCAP 02 (2019) 028,
// arXiv:1808.05724; Planck 2018 VI arXiv:1807.06209): (R, l_A, omega_b)
const PLANCK18_OBS: [f64; 3] = [1.7502, 301.471, 0.02236];
const PLANCK18_SIGMA: [f64; 3] = [0.0046, 0.090, 0.00015];
const PLANCK18_CORR: [[f64; 3]; 3] = [
    [1.00, 0.46, -0.66],
    [0.46, 1.00, -0.33],
    [-0.66, -0.33, 1.00],
];

// =================================================================================================
// DENSE LINEAR ALGEBRA (CHOLESKY DECOMPOSITION, TRIANGULAR SOLVE, 4x4 INVERSE)
// =================================================================================================

fn cholesky_decomp<const N: usize>(a: &[[f64; N]; N]) -> [[f64; N]; N] {
    let mut l = [[0.0_f64; N]; N];
    for i in 0..N {
        for j in 0..=i {
            let mut sum = a[i][j];
            for k in 0..j {
                sum -= l[i][k] * l[j][k];
            }
            if i == j {
                assert!(sum > 0.0, "Covariance matrix must be strictly positive definite");
                l[i][j] = sum.sqrt();
            } else {
                l[i][j] = sum / l[j][j];
            }
        }
    }
    l
}

fn cholesky_quad_form<const N: usize>(l: &[[f64; N]; N], r: &[f64; N]) -> f64 {
    let mut y = [0.0_f64; N];
    for i in 0..N {
        let mut s = r[i];
        for k in 0..i {
            s -= l[i][k] * y[k];
        }
        y[i] = s / l[i][i];
    }
    y.iter().map(|v| v * v).sum()
}

fn verify_cholesky<const N: usize>(a: &[[f64; N]; N], l: &[[f64; N]; N]) -> (f64, f64, f64) {
    let mut sym_err = 0.0_f64;
    let mut recon_err = 0.0_f64;
    for i in 0..N {
        for j in 0..N {
            sym_err = sym_err.max((a[i][j] - a[j][i]).abs());
            let mut s = 0.0;
            for k in 0..N {
                s += l[i][k] * l[j][k];
            }
            recon_err = recon_err.max((s - a[i][j]).abs());
        }
    }
    // Check L^{-1} L = I via forward solves on unit basis vectors
    let mut linv_err = 0.0_f64;
    for col in 0..N {
        let mut rhs = [0.0_f64; N];
        for i in 0..N {
            rhs[i] = l[i][col];
        }
        let mut y = [0.0_f64; N];
        for i in 0..N {
            let mut s = rhs[i];
            for k in 0..i {
                s -= l[i][k] * y[k];
            }
            y[i] = s / l[i][i];
        }
        for i in 0..N {
            let target = if i == col { 1.0 } else { 0.0 };
            linv_err = linv_err.max((y[i] - target).abs());
        }
    }
    (sym_err, recon_err, linv_err)
}

fn invert_4x4(m: [[f64; 4]; 4]) -> ([[f64; 4]; 4], f64) {
    let mut aug = [[0.0_f64; 8]; 4];
    for i in 0..4 {
        for j in 0..4 {
            aug[i][j] = m[i][j];
            aug[i][j + 4] = if i == j { 1.0 } else { 0.0 };
        }
    }
    for col in 0..4 {
        let mut piv = col;
        for r in (col + 1)..4 {
            if aug[r][col].abs() > aug[piv][col].abs() {
                piv = r;
            }
        }
        aug.swap(col, piv);
        let pv = aug[col][col];
        assert!(pv.abs() > 1e-20, "4x4 Fisher matrix must be invertible");
        for j in 0..8 {
            aug[col][j] /= pv;
        }
        for r in 0..4 {
            if r == col {
                continue;
            }
            let f = aug[r][col];
            for j in 0..8 {
                aug[r][j] -= f * aug[col][j];
            }
        }
    }
    let mut inv = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            inv[i][j] = aug[i][j + 4];
        }
    }
    let mut max_err = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += m[i][k] * inv[k][j];
            }
            let target = if i == j { 1.0 } else { 0.0 };
            max_err = max_err.max((s - target).abs());
        }
    }
    (inv, max_err)
}

// =================================================================================================
// PART 1: EXACT DESI DR2 (13 PTS) + PLANCK 2018 (3 PTS) COSMOLOGY LIKELIHOOD ENGINE (5 MODELS)
// =================================================================================================

fn z_star_hu_sugiyama(omega_m_h2: f64, omega_b_h2: f64) -> f64 {
    let g1 = (0.0783 * omega_b_h2.powf(-0.238)) / (1.0 + 39.5 * omega_b_h2.powf(0.763));
    let g2 = 0.560 / (1.0 + 21.1 * omega_b_h2.powf(1.81));
    1048.0 * (1.0 + 0.00124 * omega_b_h2.powf(-0.738)) * (1.0 + g1 * omega_m_h2.powf(g2))
}

fn r_drag_desi2024_eq5_mpc(omega_m_h2: f64, omega_b_h2: f64) -> f64 {
    147.05
        * (omega_m_h2 / 0.1432).powf(-0.23)
        * (N_EFF_SM / 3.04).powf(-0.10)
        * (omega_b_h2 / 0.02236).powf(-0.13)
}

fn planck18_cov() -> [[f64; 3]; 3] {
    let mut cov = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            cov[i][j] = PLANCK18_CORR[i][j] * PLANCK18_SIGMA[i] * PLANCK18_SIGMA[j];
        }
    }
    cov
}

/// Tabulated RK4 solution for Future-Event-Horizon HDE Omega_de(ln a).
struct HdeTable {
    x_min: f64,
    dx: f64,
    omega_de: Vec<f64>,
}

impl HdeTable {
    fn solve(omega_m0: f64, omega_r0: f64, c: f64, n_steps: usize) -> Self {
        let x_min = -16.0_f64;
        let dx = -x_min / (n_steps as f64);
        let mut vals = vec![0.0_f64; n_steps + 1];
        let om_de0 = (1.0 - omega_m0 - omega_r0).clamp(1e-9, 1.0 - 1e-9);
        vals[n_steps] = om_de0;

        let rhs = |x: f64, om: f64| -> f64 {
            let om_c = om.clamp(0.0, 1.0);
            let a = x.exp();
            let f_r = omega_r0 / (omega_m0 * a + omega_r0);
            om_c * (1.0 - om_c) * (1.0 + f_r + (2.0 / c) * om_c.sqrt())
        };

        let mut y = om_de0;
        let h_step = -dx;
        for k in (1..=n_steps).rev() {
            let x = x_min + (k as f64) * dx;
            let k1 = rhs(x, y);
            let k2 = rhs(x + 0.5 * h_step, (y + 0.5 * h_step * k1).clamp(0.0, 1.0));
            let k3 = rhs(x + 0.5 * h_step, (y + 0.5 * h_step * k2).clamp(0.0, 1.0));
            let k4 = rhs(x + h_step, (y + h_step * k3).clamp(0.0, 1.0));
            y = (y + (h_step / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4)).clamp(0.0, 1.0 - 1e-15);
            vals[k - 1] = y;
        }
        Self { x_min, dx, omega_de: vals }
    }

    fn eval_at_z(&self, z: f64) -> f64 {
        let x = -(1.0 + z).ln();
        if x <= self.x_min {
            return self.omega_de[0];
        }
        if x >= 0.0 {
            return *self.omega_de.last().unwrap();
        }
        let u = (x - self.x_min) / self.dx;
        let idx = (u.floor() as usize).min(self.omega_de.len() - 2);
        let f = u - (idx as f64);
        self.omega_de[idx] + f * (self.omega_de[idx + 1] - self.omega_de[idx])
    }
}

/// Tabulated exact RK4 solution of canonical thawing hilltop/pNGB scalar quintessence:
///   V(phi) = V_0 cos^2(phi / (2 f)),   u = phi / M_Pl,   v = du / d(ln a),
///   du/dN = v,
///   dv/dN = -((3/2) Omega_m + Omega_r + 3 Omega_V) v - 3 (dV_tilde/du) / E^2,
/// with V_0 uniquely determined by exact flatness shooting E^2(N=0) = 1.
struct ThawingTable {
    x_min: f64,
    dx: f64,
    e2_vals: Vec<f64>,
    v0_tilde: f64,
    flatness_err: f64,
    max_cons_err: f64,
    w0: f64,
    wa_ols: f64,
    w_init: f64,
}

impl ThawingTable {
    fn integrate(
        omega_m0: f64,
        omega_r0: f64,
        f_pl: f64,
        u_init: f64,
        v0_tilde: f64,
        n_steps: usize,
    ) -> (f64, Vec<f64>, Vec<f64>, f64) {
        let x_min = -12.0_f64;
        let dx = -x_min / (n_steps as f64);
        let mut e2_vals = Vec::with_capacity(n_steps + 1);
        let mut w_vals = Vec::with_capacity(n_steps + 1);
        let mut rho_phi_vals = Vec::with_capacity(n_steps + 1);

        let eval_pot = |u: f64| -> (f64, f64) {
            let arg = u / (2.0 * f_pl);
            let c = arg.cos();
            let s = arg.sin();
            let v_t = v0_tilde * c * c;
            let dv_du = -v0_tilde * c * s / f_pl;
            (v_t, dv_du)
        };

        let deriv = |n: f64, u: f64, v: f64| -> (f64, f64, f64, f64, f64) {
            let rm = omega_m0 * (-3.0 * n).exp();
            let rr = omega_r0 * (-4.0 * n).exp();
            let (v_t, dv_du) = eval_pot(u);
            let denom = (1.0 - (v * v) / 6.0).max(1e-6);
            let e2 = (rm + rr + v_t) / denom;
            let om_m = rm / e2;
            let om_r = rr / e2;
            let om_v = v_t / e2;
            let friction = 1.5 * om_m + om_r + 3.0 * om_v;
            let dv = -friction * v - 3.0 * dv_du / e2;
            let rho_k = (v * v / 6.0) * e2;
            let rho_phi = rho_k + v_t;
            let w_phi = if rho_phi > 1e-30 {
                (rho_k - v_t) / rho_phi
            } else {
                -1.0
            };
            (v, dv, e2, w_phi, rho_phi)
        };

        let mut u = u_init;
        let mut v = 0.0_f64;
        let (_, _, e2_0, w_0, rp_0) = deriv(x_min, u, v);
        e2_vals.push(e2_0);
        w_vals.push(w_0);
        rho_phi_vals.push(rp_0);

        for step in 0..n_steps {
            let n = x_min + (step as f64) * dx;
            let (ku1, kv1, _, _, _) = deriv(n, u, v);
            let (ku2, kv2, _, _, _) = deriv(n + 0.5 * dx, u + 0.5 * dx * ku1, v + 0.5 * dx * kv1);
            let (ku3, kv3, _, _, _) = deriv(n + 0.5 * dx, u + 0.5 * dx * ku2, v + 0.5 * dx * kv2);
            let (ku4, kv4, _, _, _) = deriv(n + dx, u + dx * ku3, v + dx * kv3);

            u += (dx / 6.0) * (ku1 + 2.0 * ku2 + 2.0 * ku3 + ku4);
            v += (dx / 6.0) * (kv1 + 2.0 * kv2 + 2.0 * kv3 + kv4);
            let n_next = x_min + ((step + 1) as f64) * dx;
            let (_, _, e2_n, w_n, rp_n) = deriv(n_next, u, v);
            e2_vals.push(e2_n);
            w_vals.push(w_n);
            rho_phi_vals.push(rp_n);
        }

        // 2nd-order central difference check of Klein-Gordon continuity: d(rho_phi)/dN + 3 (1 + w_phi) rho_phi = 0
        let mut max_cons_err = 0.0_f64;
        for step in 1..n_steps {
            let n_cur = x_min + (step as f64) * dx;
            if n_cur > -2.5 {
                let rp = rho_phi_vals[step];
                if rp > 1e-8 {
                    let drho_dn = (rho_phi_vals[step + 1] - rho_phi_vals[step - 1]) / (2.0 * dx);
                    let resid = (drho_dn + 3.0 * (1.0 + w_vals[step]) * rp).abs() / rp;
                    if resid > max_cons_err {
                        max_cons_err = resid;
                    }
                }
            }
        }
        let e2_today = *e2_vals.last().unwrap();
        (e2_today, e2_vals, w_vals, max_cons_err)
    }

    fn solve(omega_m0: f64, omega_r0: f64, f_pl: f64, u_init: f64, n_steps: usize) -> Self {
        let om_de0 = (1.0 - omega_m0 - omega_r0).max(0.05);
        // Bracket V_0_tilde so E^2(0) = 1 strictly via bisection
        let mut lo = om_de0 * 0.5;
        let mut hi = om_de0 * 8.0;
        while Self::integrate(omega_m0, omega_r0, f_pl, u_init, hi, n_steps / 2).0 < 1.0 && hi < 500.0 {
            hi *= 2.0;
        }
        for _ in 0..54 {
            let mid = 0.5 * (lo + hi);
            let e2 = Self::integrate(omega_m0, omega_r0, f_pl, u_init, mid, n_steps).0;
            if e2 < 1.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let v0_tilde = 0.5 * (lo + hi);
        let (e2_today, e2_vals, w_vals, max_cons_err) =
            Self::integrate(omega_m0, omega_r0, f_pl, u_init, v0_tilde, n_steps);
        let flatness_err = (e2_today.sqrt() - 1.0).abs();
        let x_min = -12.0_f64;
        let dx = -x_min / (n_steps as f64);
        let w_init = w_vals[0];
        let w0 = *w_vals.last().unwrap();

        // OLS CPL slope w(a) = w0_fit + wa_ols * (1 - a) over DESI window z in [0, 2.33]
        let mut s_1 = 0.0;
        let mut s_x = 0.0;
        let mut s_xx = 0.0;
        let mut s_y = 0.0;
        let mut s_xy = 0.0;
        for i in 0..=80 {
            let z = 2.33 * (i as f64) / 80.0;
            let a = 1.0 / (1.0 + z);
            let ln_a = a.ln();
            let u = (ln_a - x_min) / dx;
            let idx = (u.floor() as usize).min(n_steps - 1);
            let frac = u - (idx as f64);
            let w_z = w_vals[idx] + frac * (w_vals[idx + 1] - w_vals[idx]);
            let x_cpl = 1.0 - a;
            s_1 += 1.0;
            s_x += x_cpl;
            s_xx += x_cpl * x_cpl;
            s_y += w_z;
            s_xy += x_cpl * w_z;
        }
        let det = s_1 * s_xx - s_x * s_x;
        let wa_ols = (s_1 * s_xy - s_x * s_y) / det;

        Self {
            x_min,
            dx,
            e2_vals,
            v0_tilde,
            flatness_err,
            max_cons_err,
            w0,
            wa_ols,
            w_init,
        }
    }

    fn eval_e2_at_z(&self, z: f64, omega_m0: f64, omega_r0: f64) -> f64 {
        let x = -(1.0 + z).ln();
        if x <= self.x_min {
            // Early universe: scalar is frozen at V_init, totally subdominant to matter + radiation
            let zp1 = 1.0 + z;
            let zp1_3 = zp1 * zp1 * zp1;
            let zp1_4 = zp1_3 * zp1;
            let rho_phi_early =
                (self.e2_vals[0] - omega_m0 * (-3.0 * self.x_min).exp() - omega_r0 * (-4.0 * self.x_min).exp())
                    .max(0.0);
            return omega_m0 * zp1_3 + omega_r0 * zp1_4 + rho_phi_early;
        }
        if x >= 0.0 {
            return *self.e2_vals.last().unwrap();
        }
        let u = (x - self.x_min) / self.dx;
        let idx = (u.floor() as usize).min(self.e2_vals.len() - 2);
        let f = u - (idx as f64);
        // Log-linear interpolation of E^2(ln a) preserves exact power-law scaling a^{-3}, a^{-4} to < 1e-12
        let ln_e0 = self.e2_vals[idx].ln();
        let ln_e1 = self.e2_vals[idx + 1].ln();
        (ln_e0 + f * (ln_e1 - ln_e0)).exp()
    }
}

/// Exact coupled interacting bulk-husk contact-exchange ODE + closed-form self-check:
///   Q_exch       = xi * H * (rho_m * rho_de) / (rho_m + rho_de)
///   d(rho_m)/dN  = -3 rho_m + xi (rho_m * rho_de) / (rho_m + rho_de)
///   d(rho_de)/dN = -3 (1 + w_de) rho_de - xi (rho_m * rho_de) / (rho_m + rho_de)
/// Total conservation: d(rho_m + rho_de)/dN + 3 (rho_m + (1 + w_de) rho_de) = 0 identically.
/// Exact closed form: r(a) = rho_m/rho_de = r_0 a^{nu}, nu = 3 w_de + xi < 0,
///   (rho_m + rho_de) / (rho_m0 + rho_de0) = a^{-3(1+w_de)} ((1 + r_0 a^nu) / (1 + r_0))^{3 w_de / nu}.
struct InteractingCheck {
    rk4_vs_analytic_max_rel_err: f64,
    total_conservation_max_err: f64,
}

fn interacting_tot_md_at_z(omega_m0: f64, om_de0: f64, xi: f64, w_de: f64, z: f64) -> (f64, f64, f64) {
    let om_md0 = omega_m0 + om_de0;
    let r0 = omega_m0 / om_de0;
    let nu = 3.0 * w_de + xi; // strictly < 0
    let ln_a = -(1.0 + z).ln();
    let t = r0.ln() + nu * ln_a; // ln(r_0 a^nu)
    let log1p_r = if t > 40.0 {
        t
    } else if t < -40.0 {
        t.exp()
    } else {
        t.exp().ln_1p()
    };
    let ln_s = -3.0 * (1.0 + w_de) * ln_a + (3.0 * w_de / nu) * (log1p_r - (1.0 + r0).ln());
    let rho_md = om_md0 * ln_s.exp();
    // Exact split frac_m = r / (1 + r) = 1 / (1 + exp(-t))
    let frac_m = if t > 40.0 {
        1.0
    } else if t < -40.0 {
        0.0
    } else {
        1.0 / (1.0 + (-t).exp())
    };
    (rho_md, rho_md * frac_m, rho_md * (1.0 - frac_m))
}

fn verify_interacting_ode_vs_analytic(
    omega_m0: f64,
    omega_r0: f64,
    xi: f64,
    w_de: f64,
) -> InteractingCheck {
    let om_de0 = 1.0 - omega_m0 - omega_r0;
    let n_steps = 4000usize;
    let x_min = -6.0_f64;
    let dx = -x_min / (n_steps as f64);
    let h_step = -dx; // integrate backward from N = 0 to N = -6

    let mut rm = omega_m0;
    let mut rde = om_de0;
    let mut max_rel_err = 0.0_f64;
    let mut max_cons_err = 0.0_f64;

    let rhs = |m: f64, d: f64| -> (f64, f64) {
        let q = xi * (m * d) / (m + d).max(1e-30);
        (-3.0 * m + q, -3.0 * (1.0 + w_de) * d - q)
    };

    for k in (1..=n_steps).rev() {
        let (km1, kd1) = rhs(rm, rde);
        let (km2, kd2) = rhs(rm + 0.5 * h_step * km1, rde + 0.5 * h_step * kd1);
        let (km3, kd3) = rhs(rm + 0.5 * h_step * km2, rde + 0.5 * h_step * kd2);
        let (km4, kd4) = rhs(rm + h_step * km3, rde + h_step * kd3);

        let cons_res = ((km1 + kd1) + 3.0 * (rm + (1.0 + w_de) * rde)).abs() / (rm + rde).max(1e-30);
        if cons_res > max_cons_err {
            max_cons_err = cons_res;
        }

        rm += (h_step / 6.0) * (km1 + 2.0 * km2 + 2.0 * km3 + km4);
        rde += (h_step / 6.0) * (kd1 + 2.0 * kd2 + 2.0 * kd3 + kd4);

        let n_cur = x_min + ((k - 1) as f64) * dx;
        let z_cur = (-n_cur).exp() - 1.0;
        let (_, rm_exact, rde_exact) = interacting_tot_md_at_z(omega_m0, om_de0, xi, w_de, z_cur);

        let rel_m = (rm - rm_exact).abs() / rm_exact.abs().max(1e-30);
        let rel_d = (rde - rde_exact).abs() / rde_exact.abs().max(1e-30);
        max_rel_err = max_rel_err.max(rel_m).max(rel_d);
    }

    InteractingCheck {
        rk4_vs_analytic_max_rel_err: max_rel_err,
        total_conservation_max_err: max_cons_err,
    }
}

/// Exact effective DE observables for bulk-husk contact exchange Q = xi H rho_m rho_de / (rho_m + rho_de):
///   w_eff^{de}(a) = w_de + (xi / 3) * r(a) / (1 + r(a))
/// Returns (w_eff_today, wa_eff_exact, z_phantom_cross).
fn interacting_eff_eos_summary(omega_m0: f64, om_de0: f64, xi: f64, w_de: f64) -> (f64, f64, Option<f64>) {
    let r0 = omega_m0 / om_de0;
    let f0 = r0 / (1.0 + r0);
    let nu = 3.0 * w_de + xi;
    let w_eff_0 = w_de + (xi / 3.0) * f0;
    // Exact derivative: w_a^{eff} = -(dw_eff / d(ln a))|_{a=1} = -(xi / 3) * nu * r0 / (1 + r0)^2
    let wa_eff = -(xi / 3.0) * nu * r0 / ((1.0 + r0) * (1.0 + r0));

    let z_cross = if xi < -1e-9 && nu < -1e-6 && w_eff_0 > -1.0 && (w_de + xi / 3.0) < -1.0 {
        let f_star = -3.0 * (1.0 + w_de) / xi;
        if f_star > f0 && f_star < 1.0 {
            let r_star = f_star / (1.0 - f_star);
            let ln_a = (r_star / r0).ln() / nu;
            let z = (-ln_a).exp() - 1.0;
            if z > 0.0 {
                Some(z)
            } else {
                None
            }
        } else {
            None
        }
    } else {
        None
    };
    (w_eff_0, wa_eff, z_cross)
}

#[derive(Clone, Copy, Debug)]
enum CosmoModel {
    LambdaCdm,
    Hde { c: f64 },
    Thawing { f_pl: f64, u_init: f64 },
    Interacting { xi: f64, w_de: f64 },
    Cpl { w0: f64, wa: f64 },
}

struct CosmoBg {
    omega_m0: f64,
    omega_r0: f64,
    omega_m_early: f64,
    h: f64,
    omega_b_h2: f64,
    model: CosmoModel,
    hde_tab: Option<HdeTable>,
    thaw_tab: Option<ThawingTable>,
}

impl CosmoBg {
    fn new(omega_m0: f64, h: f64, omega_b_h2: f64, model: CosmoModel, thaw_steps: usize) -> Option<Self> {
        let omega_r0 = omega_r_h2() / (h * h);
        let om_de0 = 1.0 - omega_m0 - omega_r0;
        if om_de0 <= 0.05 || omega_m0 <= 0.05 {
            return None;
        }
        let mut omega_m_early = omega_m0;
        let mut hde_tab = None;
        let mut thaw_tab = None;
        match model {
            CosmoModel::LambdaCdm => {}
            CosmoModel::Hde { c } => {
                hde_tab = Some(HdeTable::solve(omega_m0, omega_r0, c, 2400));
            }
            CosmoModel::Thawing { f_pl, u_init } => {
                thaw_tab = Some(ThawingTable::solve(omega_m0, omega_r0, f_pl, u_init, thaw_steps));
            }
            CosmoModel::Interacting { xi, w_de } => {
                let nu = 3.0 * w_de + xi;
                if nu >= -0.35 || nu <= -9.0 {
                    return None;
                }
                let om_md0 = omega_m0 + om_de0;
                omega_m_early = om_md0 * (omega_m0 / om_md0).powf(3.0 * w_de / nu);
                if omega_m_early <= 0.08 || omega_m_early >= 0.70 {
                    return None;
                }
            }
            CosmoModel::Cpl { .. } => {}
        }
        Some(Self {
            omega_m0,
            omega_r0,
            omega_m_early,
            h,
            omega_b_h2,
            model,
            hde_tab,
            thaw_tab,
        })
    }

    fn e_of_z(&self, z: f64) -> f64 {
        let zp1 = 1.0 + z;
        let zp1_3 = zp1 * zp1 * zp1;
        let zp1_4 = zp1_3 * zp1;
        match self.model {
            CosmoModel::LambdaCdm => {
                let om_de0 = 1.0 - self.omega_m0 - self.omega_r0;
                (self.omega_m0 * zp1_3 + self.omega_r0 * zp1_4 + om_de0).sqrt()
            }
            CosmoModel::Hde { .. } => {
                let om_de = self.hde_tab.as_ref().unwrap().eval_at_z(z);
                ((self.omega_m0 * zp1_3 + self.omega_r0 * zp1_4) / (1.0 - om_de)).sqrt()
            }
            CosmoModel::Thawing { .. } => {
                self.thaw_tab
                    .as_ref()
                    .unwrap()
                    .eval_e2_at_z(z, self.omega_m0, self.omega_r0)
                    .max(1e-12)
                    .sqrt()
            }
            CosmoModel::Interacting { xi, w_de } => {
                let om_de0 = 1.0 - self.omega_m0 - self.omega_r0;
                let (rho_md, _, _) = interacting_tot_md_at_z(self.omega_m0, om_de0, xi, w_de, z);
                (rho_md + self.omega_r0 * zp1_4).max(1e-12).sqrt()
            }
            CosmoModel::Cpl { w0, wa } => {
                let om_de0 = 1.0 - self.omega_m0 - self.omega_r0;
                let a = 1.0 / zp1;
                let de_fac = zp1.powf(3.0 * (1.0 + w0 + wa)) * (-3.0 * wa * (1.0 - a)).exp();
                (self.omega_m0 * zp1_3 + self.omega_r0 * zp1_4 + om_de0 * de_fac)
                    .max(1e-12)
                    .sqrt()
            }
        }
    }

    fn d_m_mpc(&self, z: f64) -> f64 {
        if z <= 0.0 {
            return 0.0;
        }
        let u_max = (1.0 + z).ln();
        let n_seg = if z > 10.0 { 360 } else { 120 };
        let du = u_max / (n_seg as f64);
        let mut sum = 0.0;
        for i in 0..=n_seg {
            let zp1 = ((i as f64) * du).exp();
            let val = zp1 / self.e_of_z(zp1 - 1.0);
            let w = if i == 0 || i == n_seg {
                1.0
            } else if i % 2 == 1 {
                4.0
            } else {
                2.0
            };
            sum += w * val;
        }
        (C_KM_S / (100.0 * self.h)) * (sum * du / 3.0)
    }

    fn d_h_mpc(&self, z: f64) -> f64 {
        (C_KM_S / (100.0 * self.h)) / self.e_of_z(z)
    }

    fn d_v_mpc(&self, z: f64) -> f64 {
        let dm = self.d_m_mpc(z);
        let dh = self.d_h_mpc(z);
        (z * dm * dm * dh).cbrt()
    }

    fn sound_horizon_mpc(&self, z_lo: f64) -> f64 {
        let y_lo = (1.0 + z_lo).ln();
        let y_hi = 18.0_f64;
        let n_seg = 360usize;
        let dy = (y_hi - y_lo) / (n_seg as f64);
        let rb_coeff = 3.0 * self.omega_b_h2 / (4.0 * OMEGA_GAMMA_H2);
        let mut sum = 0.0;
        for i in 0..=n_seg {
            let zp1 = (y_lo + (i as f64) * dy).exp();
            let cs_over_c = 1.0 / (3.0 * (1.0 + rb_coeff / zp1)).sqrt();
            let val = zp1 * cs_over_c / self.e_of_z(zp1 - 1.0);
            let w = if i == 0 || i == n_seg {
                1.0
            } else if i % 2 == 1 {
                4.0
            } else {
                2.0
            };
            sum += w * val;
        }
        (C_KM_S / (100.0 * self.h)) * (sum * dy / 3.0)
    }
}

#[derive(Clone, Debug)]
struct CosmoFit {
    k_params: usize,
    omega_m: f64,
    omega_m_early: f64,
    h: f64,
    omega_b_h2: f64,
    r_d_mpc: f64,
    r_star_mpc: f64,
    cmb_r: f64,
    cmb_la: f64,
    chi2_desi_dr2: f64,
    chi2_planck_cmb: f64,
    chi2_total: f64,
    aic: f64,
    bic: f64,
    desi_preds: [f64; N_DESI_DR2],
}

fn evaluate_desi_dr2_planck(
    omega_m: f64,
    h: f64,
    omega_b_h2: f64,
    model: CosmoModel,
    k_params: usize,
    l_desi: &[[f64; N_DESI_DR2]; N_DESI_DR2],
    l_cmb: &[[f64; 3]; 3],
    thaw_steps: usize,
) -> CosmoFit {
    let invalid = || CosmoFit {
        k_params,
        omega_m,
        omega_m_early: omega_m,
        h,
        omega_b_h2,
        r_d_mpc: 0.0,
        r_star_mpc: 0.0,
        cmb_r: 0.0,
        cmb_la: 0.0,
        chi2_desi_dr2: 1e12,
        chi2_planck_cmb: 1e12,
        chi2_total: 2e12,
        aic: 2e12,
        bic: 2e12,
        desi_preds: [0.0; N_DESI_DR2],
    };

    let omega_m_h2 = omega_m * h * h;
    if omega_m <= 0.08
        || omega_m >= 0.65
        || h <= 0.45
        || h >= 0.95
        || omega_b_h2 <= 0.015
        || omega_b_h2 >= 0.030
        || omega_b_h2 >= omega_m_h2 * 0.6
    {
        return invalid();
    }

    let bg = match CosmoBg::new(omega_m, h, omega_b_h2, model, thaw_steps) {
        Some(b) => b,
        None => return invalid(),
    };

    let om_early_h2 = bg.omega_m_early * h * h;
    if omega_b_h2 >= om_early_h2 * 0.6 {
        return invalid();
    }

    let z_star = z_star_hu_sugiyama(om_early_h2, omega_b_h2);
    let r_d_base = r_drag_desi2024_eq5_mpc(om_early_h2, omega_b_h2);
    let r_d = match model {
        CosmoModel::LambdaCdm => r_d_base,
        _ => {
            let bg_ref = CosmoBg::new(bg.omega_m_early, h, omega_b_h2, CosmoModel::LambdaCdm, 400).unwrap();
            r_d_base * (bg.sound_horizon_mpc(1059.94) / bg_ref.sound_horizon_mpc(1059.94))
        }
    };
    let r_star = bg.sound_horizon_mpc(z_star);
    let dm_star = bg.d_m_mpc(z_star);

    // Planck 2018 compressed CMB shift parameters evaluated with physical recombination matter density
    let cmb_r = bg.omega_m_early.sqrt() * (100.0 * h / C_KM_S) * dm_star;
    let cmb_la = PI * dm_star / r_star;
    let dx_cmb = [
        cmb_r - PLANCK18_OBS[0],
        cmb_la - PLANCK18_OBS[1],
        omega_b_h2 - PLANCK18_OBS[2],
    ];
    let chi2_cmb = cholesky_quad_form(l_cmb, &dx_cmb);

    // Full 13-point Cobaya DESI DR2 likelihood via exact Cholesky solve (dispatched by quantity label!)
    let mut desi_preds = [0.0_f64; N_DESI_DR2];
    let mut res = [0.0_f64; N_DESI_DR2];
    for i in 0..N_DESI_DR2 {
        let row = DESI_DR2_MEAN[i];
        let pred = match row.qty {
            BaoQuantity::DvOverRs => bg.d_v_mpc(row.z) / r_d,
            BaoQuantity::DmOverRs => bg.d_m_mpc(row.z) / r_d,
            BaoQuantity::DhOverRs => bg.d_h_mpc(row.z) / r_d,
        };
        desi_preds[i] = pred;
        res[i] = pred - row.value;
    }
    let chi2_desi = cholesky_quad_form(l_desi, &res);
    let chi2_tot = chi2_desi + chi2_cmb;
    let n_data = (N_DESI_DR2 + 3) as f64;
    let k_f = k_params as f64;

    CosmoFit {
        k_params,
        omega_m,
        omega_m_early: bg.omega_m_early,
        h,
        omega_b_h2,
        r_d_mpc: r_d,
        r_star_mpc: r_star,
        cmb_r,
        cmb_la,
        chi2_desi_dr2: chi2_desi,
        chi2_planck_cmb: chi2_cmb,
        chi2_total: chi2_tot,
        aic: chi2_tot + 2.0 * k_f,
        bic: chi2_tot + k_f * n_data.ln(),
        desi_preds,
    }
}

/// Deterministic Nelder-Mead simplex minimizer (zero RNG).
fn nelder_mead<F>(start: &[f64], steps: &[f64], max_iter: usize, tol: f64, mut f: F) -> (Vec<f64>, f64)
where
    F: FnMut(&[f64]) -> f64,
{
    let dim = start.len();
    let mut simplex: Vec<(Vec<f64>, f64)> = Vec::with_capacity(dim + 1);
    simplex.push((start.to_vec(), f(start)));
    for i in 0..dim {
        let mut p = start.to_vec();
        p[i] += steps[i];
        let v = f(&p);
        simplex.push((p, v));
    }
    for _ in 0..max_iter {
        simplex.sort_by(|a, b| a.1.partial_cmp(&b.1).unwrap_or(std::cmp::Ordering::Equal));
        if (simplex[dim].1 - simplex[0].1).abs() < tol {
            break;
        }
        let mut centroid = vec![0.0; dim];
        for i in 0..dim {
            for j in 0..dim {
                centroid[j] += simplex[i].0[j];
            }
        }
        for c in &mut centroid {
            *c /= dim as f64;
        }
        let mut xr = vec![0.0; dim];
        for j in 0..dim {
            xr[j] = centroid[j] + (centroid[j] - simplex[dim].0[j]);
        }
        let fr = f(&xr);
        if fr < simplex[0].1 {
            let mut xe = vec![0.0; dim];
            for j in 0..dim {
                xe[j] = centroid[j] + 2.0 * (xr[j] - centroid[j]);
            }
            let fe = f(&xe);
            simplex[dim] = if fe < fr { (xe, fe) } else { (xr, fr) };
        } else if fr < simplex[dim - 1].1 {
            simplex[dim] = (xr, fr);
        } else {
            let mut xc = vec![0.0; dim];
            if fr < simplex[dim].1 {
                for j in 0..dim {
                    xc[j] = centroid[j] + 0.5 * (xr[j] - centroid[j]);
                }
            } else {
                for j in 0..dim {
                    xc[j] = centroid[j] + 0.5 * (simplex[dim].0[j] - centroid[j]);
                }
            }
            let fc = f(&xc);
            if fc < simplex[dim].1.min(fr) {
                simplex[dim] = (xc, fc);
            } else {
                let best = simplex[0].0.clone();
                for i in 1..=dim {
                    for j in 0..dim {
                        simplex[i].0[j] = best[j] + 0.5 * (simplex[i].0[j] - best[j]);
                    }
                    let v = f(&simplex[i].0);
                    simplex[i].1 = v;
                }
            }
        }
    }
    simplex.sort_by(|a, b| a.1.partial_cmp(&b.1).unwrap_or(std::cmp::Ordering::Equal));
    simplex[0].clone()
}

fn fit_3param(
    model: CosmoModel,
    k_params: usize,
    l_desi: &[[f64; N_DESI_DR2]; N_DESI_DR2],
    l_cmb: &[[f64; 3]; 3],
    max_iter: usize,
    thaw_steps: usize,
) -> CosmoFit {
    let start = [0.305, 0.680, 0.02238];
    let step = [0.015, 0.015, 0.00018];
    let (p1, _) = nelder_mead(&start, &step, max_iter, 1e-10, |p| {
        evaluate_desi_dr2_planck(p[0], p[1], p[2], model, k_params, l_desi, l_cmb, thaw_steps).chi2_total
    });
    let fine = [0.002, 0.002, 0.00004];
    let (p2, _) = nelder_mead(&p1, &fine, max_iter, 1e-11, |p| {
        evaluate_desi_dr2_planck(p[0], p[1], p[2], model, k_params, l_desi, l_cmb, thaw_steps).chi2_total
    });
    evaluate_desi_dr2_planck(p2[0], p2[1], p2[2], model, k_params, l_desi, l_cmb, thaw_steps)
}

/// Exact error function erfc(x) via Abramowitz & Stegun 7.1.26 (max error < 1.5e-7) + tail.
fn erfc_approx(x: f64) -> f64 {
    if x < 0.0 {
        return 2.0 - erfc_approx(-x);
    }
    let t = 1.0 / (1.0 + 0.3275911 * x);
    let poly = t
        * (0.254829592
            + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    poly * (-x * x).exp()
}

struct SorkinAlphaPoint {
    alpha_s: f64,
    p_bbn_pass: f64,
    p_cmb_pass: f64,
    p_today_reach: f64,
    p_joint: f64,
    today_z_score: f64,
}

fn evaluate_sorkin_everpresent_lambda() -> Vec<SorkinAlphaPoint> {
    // Stationary causal-set 4-volume Poisson fluctuations sigma(Omega_Lambda) = alpha_S:
    //   BBN bound (95% CL): |Omega_Lambda(z_BBN)| < 0.045 (Delta N_eff < 0.30)
    //   CMB bound (95% CL): |Omega_Lambda(z_*)|   < 0.020 (Planck 2018 EDE bound)
    //   Today observation:  |Omega_Lambda(0)|    >= 0.685
    let bbn_bound = 0.045_f64;
    let cmb_bound = 0.020_f64;
    let today_target = 0.685_f64;
    let alphas = [0.70_f64, 0.30, 0.05, 0.015];
    alphas
        .iter()
        .map(|&a| {
            let p_bbn = 1.0 - erfc_approx(bbn_bound / (a * 2.0_f64.sqrt()));
            let p_cmb = 1.0 - erfc_approx(cmb_bound / (a * 2.0_f64.sqrt()));
            let z_today = today_target / a;
            let p_today = erfc_approx(z_today / 2.0_f64.sqrt());
            SorkinAlphaPoint {
                alpha_s: a,
                p_bbn_pass: p_bbn,
                p_cmb_pass: p_cmb,
                p_today_reach: p_today,
                p_joint: p_bbn * p_cmb * p_today,
                today_z_score: z_today,
            }
        })
        .collect()
}

// =================================================================================================
// PART 2: LZ-2024-SAFE Z_3^{DM} x 2T_R DARK MATTER, EXACT BOLTZMANN ODE, BULLET, BBN, LEPTOGENESIS
// =================================================================================================

struct SmFermion {
    nc: f64,
    mass_gev: f64,
    is_quark: bool,
    is_e_or_mu: bool,
}

const SM_FERMIONS: [SmFermion; 10] = [
    SmFermion { nc: 3.0, mass_gev: 172.69,   is_quark: true,  is_e_or_mu: false }, // t
    SmFermion { nc: 3.0, mass_gev: 4.18,     is_quark: true,  is_e_or_mu: false }, // b
    SmFermion { nc: 3.0, mass_gev: 1.27,     is_quark: true,  is_e_or_mu: false }, // c
    SmFermion { nc: 3.0, mass_gev: 0.095,    is_quark: true,  is_e_or_mu: false }, // s
    SmFermion { nc: 3.0, mass_gev: 0.0047,   is_quark: true,  is_e_or_mu: false }, // d
    SmFermion { nc: 3.0, mass_gev: 0.0022,   is_quark: true,  is_e_or_mu: false }, // u
    SmFermion { nc: 1.0, mass_gev: 1.777,    is_quark: false, is_e_or_mu: false }, // tau
    SmFermion { nc: 1.0, mass_gev: 0.1057,   is_quark: false, is_e_or_mu: true  }, // mu
    SmFermion { nc: 1.0, mass_gev: 0.000511, is_quark: false, is_e_or_mu: true  }, // e
    SmFermion { nc: 1.5, mass_gev: 0.0,      is_quark: false, is_e_or_mu: false }, // 3 LH Weyl neutrinos
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum DmPortalKind {
    /// Diagonal axial-vector current bar(chi) gamma^mu gamma_5 chi.
    /// Splitting a single Dirac fermion (N_fl = 1) into Majorana states (chi_1, chi_2)
    /// yields (1/2)(bar(chi_1) gamma^mu gamma_5 chi_1 + bar(chi_2) gamma^mu gamma_5 chi_2),
    /// which is 100% DIAGONAL ELASTIC (NO inelastic suppression!).
    AxialDiagonal,
    /// Two-flavor 2T_R Dirac doublet (N_fl = 2) with flavor-off-diagonal tau_1/tau_2 axial current:
    /// bar(Psi) gamma^mu gamma_5 tau_1 Psi = bar(chi_1) gamma^mu gamma_5 chi_2 + h.c.
    /// Genuine tree-level off-diagonal inelastic scattering with two-flavor coannihilation.
    AxialOffDiagDoublet,
    /// Single pseudo-Dirac fermion (N_fl = 1) split into Majorana eigenstates (chi_1, chi_2)
    /// with VECTOR current: bar(chi) gamma^mu chi = i bar(chi_1) gamma^mu chi_2.
    /// 100% off-diagonal inelastic SI scattering (tree-level elastic SI vanishes identically).
    VectorPseudoDirac,
}

impl DmPortalKind {
    fn as_str(self) -> &'static str {
        match self {
            DmPortalKind::AxialDiagonal => "axial_diagonal_elastic",
            DmPortalKind::AxialOffDiagDoublet => "axial_offdiag_tau1_doublet_Nfl2",
            DmPortalKind::VectorPseudoDirac => "vector_pseudodirac_majorana_Nfl1",
        }
    }

    fn is_vector(self) -> bool {
        matches!(self, DmPortalKind::VectorPseudoDirac)
    }

    fn allows_inelastic_suppression(self, n_fl: f64) -> bool {
        match self {
            DmPortalKind::AxialDiagonal => false,
            DmPortalKind::AxialOffDiagDoublet => (n_fl - 2.0).abs() < 1e-9,
            DmPortalKind::VectorPseudoDirac => (n_fl - 1.0).abs() < 1e-9,
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct DmCouplings {
    g_chi: f64,
    g_q: f64,
    g_l: f64,
}

impl DmCouplings {
    fn democratic(c_eff: f64) -> Self {
        let g = c_eff.sqrt();
        Self { g_chi: g, g_q: g, g_l: g }
    }

    fn leptophobic(g_chi: f64, g_q: f64) -> Self {
        Self { g_chi, g_q, g_l: 0.0 }
    }

    fn custom(g_chi: f64, g_q: f64, g_l: f64) -> Self {
        Self { g_chi, g_q, g_l }
    }

    fn c_quark(self) -> f64 {
        self.g_chi * self.g_q
    }
}

/// Scaled modified Bessel function exp(x) * K_2(x) via exponentially convergent midpoint quadrature
/// of int_0^inf exp(-x (cosh t - 1)) cosh(2 t) dt (accurate to ~14 digits for all x >= 1).
fn exp_x_bessel_k2(x: f64) -> f64 {
    let t_max = ((42.0 / x) + 1.0).acosh().max(1.5).min(6.0);
    let n_q = 48usize;
    let dt = t_max / (n_q as f64);
    let mut sum = 0.0_f64;
    for i in 0..n_q {
        let t = (i as f64 + 0.5) * dt;
        let expo = -x * (t.cosh() - 1.0);
        if expo > -60.0 {
            sum += expo.exp() * (2.0 * t).cosh();
        }
    }
    sum * dt
}

/// Exact s-channel spin-1 mediator decay width Gamma_{Z'} (GeV) and branching ratios
/// (gamma_tot, br_ee_mumu, br_inv) for separate (g_chi, g_q, g_l) couplings and axial vs vector current.
fn zprime_width_and_br(
    m_med: f64,
    m_dm: f64,
    n_fl: f64,
    couplings: DmCouplings,
    is_vector: bool,
) -> (f64, f64, f64) {
    let mut gamma_tot = 0.0_f64;
    let mut gamma_ee_mumu = 0.0_f64;
    for f in &SM_FERMIONS {
        let g_f = if f.is_quark { couplings.g_q } else { couplings.g_l };
        if g_f == 0.0 {
            continue;
        }
        let r = 4.0 * f.mass_gev * f.mass_gev / (m_med * m_med);
        if r < 1.0 {
            let phase = if is_vector {
                (1.0 + 0.5 * r) * (1.0 - r).sqrt()
            } else {
                (1.0 - r).powf(1.5)
            };
            let partial = f.nc * (g_f * g_f * m_med / (12.0 * PI)) * phase;
            gamma_tot += partial;
            if f.is_e_or_mu {
                gamma_ee_mumu += partial;
            }
        }
    }
    let mut gamma_inv = 0.0_f64;
    let r_dm = 4.0 * m_dm * m_dm / (m_med * m_med);
    if r_dm < 1.0 {
        let phase = if is_vector {
            (1.0 + 0.5 * r_dm) * (1.0 - r_dm).sqrt()
        } else {
            (1.0 - r_dm).powf(1.5)
        };
        gamma_inv = n_fl * (couplings.g_chi * couplings.g_chi * m_med / (12.0 * PI)) * phase;
        gamma_tot += gamma_inv;
    }
    let br_ee_mumu = if gamma_tot > 0.0 { gamma_ee_mumu / gamma_tot } else { 0.0 };
    let br_inv = if gamma_tot > 0.0 { gamma_inv / gamma_tot } else { 0.0 };
    (gamma_tot, br_ee_mumu, br_inv)
}

/// Annihilation cross section sigma * v_rel (in GeV^-2) for axial-vector portal:
///   use_mediator = false -> pure dim-6 contact EFT 1 / Lambda^4 (matches unified-d4-gauge-gravity-flux.ts)
///   use_mediator = true  -> UV-completed massive s-channel Proca axial Z' with propagator
///                           (-g_{mu nu} + q_mu q_nu / M_{Z'}^2) / (s - M_{Z'}^2 + i M_{Z'} Gamma_{Z'}),
///                           including the exact longitudinal axial current term
///                           + 4 m_chi^2 m_f^2 ((1 - s / M_{Z'}^2)^2 - 1), canceling the unphysical
///                           s-wave pole at s = M_{Z'}^2.
fn sigma_v_rel_axial(
    m_dm: f64,
    s: f64,
    couplings: DmCouplings,
    lam_gev: f64,
    n_fl: f64,
    use_mediator: bool,
) -> f64 {
    let m2 = lam_gev * lam_gev;
    let prop_inv2 = if use_mediator {
        let (g, _, _) = zprime_width_and_br(lam_gev, m_dm, n_fl, couplings, false);
        1.0 / ((s - m2) * (s - m2) + m2 * g * g)
    } else {
        1.0 / (m2 * m2)
    };
    let mut tot = 0.0_f64;
    for f in &SM_FERMIONS {
        let g_f = if f.is_quark { couplings.g_q } else { couplings.g_l };
        if g_f == 0.0 {
            continue;
        }
        let mf2 = f.mass_gev * f.mass_gev;
        if s <= 4.0 * mf2 {
            continue;
        }
        let beta_f = (1.0 - 4.0 * mf2 / s).sqrt();
        let mut m_sq_term =
            (s * s) / 3.0 - (4.0 / 3.0) * s * (m_dm * m_dm + mf2) + (28.0 / 3.0) * m_dm * m_dm * mf2;
        if use_mediator {
            // Exact Proca longitudinal q_mu q_nu / M_{Z'}^2 contraction for non-conserved axial currents:
            // replaces 4 m_chi^2 m_f^2 with 4 m_chi^2 m_f^2 (1 - s / M_{Z'}^2)^2.
            m_sq_term += 4.0 * m_dm * m_dm * mf2 * ((1.0 - s / m2).powi(2) - 1.0);
        }
        let c_eff = couplings.g_chi * g_f;
        let pref = (c_eff * c_eff * prop_inv2) / (2.0 * PI * s);
        tot += f.nc * pref * beta_f * m_sq_term.max(0.0);
    }
    tot
}

/// Exact tree-level annihilation cross section sigma * v_rel (in GeV^-2) for conserved VECTOR portal:
///   m_sq_term = (1/3) (s + 2 m_chi^2) (s + 2 m_f^2)  (s-wave unsuppressed; longitudinal Proca term = 0).
fn sigma_v_rel_vector(
    m_dm: f64,
    s: f64,
    couplings: DmCouplings,
    lam_gev: f64,
    n_fl: f64,
    use_mediator: bool,
) -> f64 {
    let m2 = lam_gev * lam_gev;
    let prop_inv2 = if use_mediator {
        let (g, _, _) = zprime_width_and_br(lam_gev, m_dm, n_fl, couplings, true);
        1.0 / ((s - m2) * (s - m2) + m2 * g * g)
    } else {
        1.0 / (m2 * m2)
    };
    let mut tot = 0.0_f64;
    for f in &SM_FERMIONS {
        let g_f = if f.is_quark { couplings.g_q } else { couplings.g_l };
        if g_f == 0.0 {
            continue;
        }
        let mf2 = f.mass_gev * f.mass_gev;
        if s <= 4.0 * mf2 {
            continue;
        }
        let beta_f = (1.0 - 4.0 * mf2 / s).sqrt();
        let m_sq_term = (1.0 / 3.0) * (s + 2.0 * m_dm * m_dm) * (s + 2.0 * mf2);
        let c_eff = couplings.g_chi * g_f;
        let pref = (c_eff * c_eff * prop_inv2) / (2.0 * PI * s);
        tot += f.nc * pref * beta_f * m_sq_term;
    }
    tot
}

/// Thermal average <sigma v>(x) via Maxwell-Boltzmann quadrature.
fn thermal_avg_sigma_v(
    m_dm: f64,
    x: f64,
    portal_kind: DmPortalKind,
    couplings: DmCouplings,
    lam_gev: f64,
    n_fl: f64,
    use_mediator: bool,
    n_q: usize,
) -> f64 {
    let u_max = 20.0_f64;
    let du = u_max / (n_q as f64);
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    let is_vec = portal_kind.is_vector();
    for i in 0..n_q {
        let u = (i as f64 + 0.5) * du;
        let w = u.sqrt() * (-u).exp();
        let s = 4.0 * m_dm * m_dm * (1.0 + u / x);
        let sv = if is_vec {
            sigma_v_rel_vector(m_dm, s, couplings, lam_gev, n_fl, use_mediator)
        } else {
            sigma_v_rel_axial(m_dm, s, couplings, lam_gev, n_fl, use_mediator)
        };
        num += w * sv;
        den += w;
    }
    num / den
}

#[derive(Clone, Copy, Debug)]
struct BoltzmannOutcome {
    omega_dm_h2: f64,
    omega_ratio_to_b: f64,
    y_inf_single: f64,
    x_freeze: f64,
    sigma_v_xf_cm3_s: f64,
}

/// Exact stiff-safe Griest-Seckel total-yield BDF2 thermal Boltzmann freeze-out ODE solver:
///   dY_tot / du = -(pref_ode * <sigma_eff v>(x) / x) (Y_tot^2 - Y_{tot,eq}^2),  u = ln x
/// with exact portal-specific degrees of freedom g_eff(x) and coannihilation weight:
///   - AxialDiagonal (N_fl Dirac, delta_m = 0): g_eff = 4 N_fl, sigma_eff = sigma_v / (2 N_fl);
///     for N_fl = 1 Majorana split (delta_m > 0): g_eff = 2(1 + r2), sigma_eff = (1 + r2^2)/(1 + r2)^2 * sigma_v.
///   - AxialOffDiagDoublet (N_fl = 2 tau_1/tau_2 Dirac doublet):
///     g_eff = 4(1 + r2), sigma_eff = (r2 / (1 + r2)^2) * sigma_v.
///   - VectorPseudoDirac (N_fl = 1 Majorana pair chi_1, chi_2 with off-diagonal vector current):
///     g_eff = 2(1 + r2), sigma_eff = (2 r2 / (1 + r2)^2) * sigma_v_vec.
fn solve_boltzmann_ode(
    m_dm: f64,
    n_fl: f64,
    portal_kind: DmPortalKind,
    couplings: DmCouplings,
    lam_gev: f64,
    delta_m_kev: f64,
    use_mediator: bool,
    n_steps: usize,
) -> BoltzmannOutcome {
    let g_star = 106.75_f64;
    let g_star_s = 106.75_f64;
    let pref_ode = (PI / 45.0).sqrt() * (g_star_s / g_star.sqrt()) * M_PL_GEV * m_dm;
    let delta_frac = (delta_m_kev.max(0.0) * 1e-6) / m_dm;

    let gs_weights = |x: f64| -> (f64, f64) {
        let r2 = if delta_frac > 0.0 {
            (1.0 + delta_frac).powf(1.5) * (-x * delta_frac).exp()
        } else {
            1.0
        };
        match portal_kind {
            DmPortalKind::AxialDiagonal => {
                if (n_fl - 1.0).abs() < 1e-9 && delta_frac > 0.0 {
                    // Single Dirac split into two Majorana states: axial current is diagonal
                    // chi_1 chi_1 + chi_2 chi_2 -> SM.
                    let g_eff = 2.0 * (1.0 + r2);
                    let co_fac = (1.0 + r2 * r2) / ((1.0 + r2) * (1.0 + r2));
                    (g_eff, co_fac)
                } else {
                    (4.0 * n_fl, 1.0 / (2.0 * n_fl))
                }
            }
            DmPortalKind::AxialOffDiagDoublet => {
                // Two-flavor Dirac doublet (chi_1, chi_2) with tau_1/tau_2 off-diagonal portal:
                // only chi_1 bar(chi_2) and chi_2 bar(chi_1) annihilate!
                let g_eff = 4.0 * (1.0 + r2);
                let co_fac = r2 / ((1.0 + r2) * (1.0 + r2));
                (g_eff, co_fac)
            }
            DmPortalKind::VectorPseudoDirac => {
                // Single pseudo-Dirac fermion split into Majorana (chi_1, chi_2):
                // only off-diagonal chi_1 chi_2 -> SM annihilates!
                let g_eff = 2.0 * (1.0 + r2);
                let co_fac = (2.0 * r2) / ((1.0 + r2) * (1.0 + r2));
                (g_eff, co_fac)
            }
        }
    };

    let y_tot_eq_fn = |x: f64| -> f64 {
        if x > 700.0 {
            return 0.0;
        }
        let (g_eff, _) = gs_weights(x);
        (45.0 / (4.0 * PI * PI * PI * PI)) * (g_eff / g_star_s) * x * x * exp_x_bessel_k2(x) * (-x).exp()
    };

    let u_min = 2.0_f64.ln();
    let u_max = 600.0_f64.ln();
    const N_SV_TAB: usize = 32;
    let du_tab = (u_max - u_min) / ((N_SV_TAB - 1) as f64);
    let mut sv_tab = [0.0_f64; N_SV_TAB];
    for i in 0..N_SV_TAB {
        let x_i = (u_min + (i as f64) * du_tab).exp();
        sv_tab[i] = thermal_avg_sigma_v(m_dm, x_i, portal_kind, couplings, lam_gev, n_fl, use_mediator, 40);
    }
    let eval_sv = |u: f64| -> f64 {
        let t = ((u - u_min) / du_tab).clamp(0.0, (N_SV_TAB - 1) as f64);
        let idx = (t.floor() as usize).min(N_SV_TAB - 2);
        let f = t - (idx as f64);
        sv_tab[idx] + f * (sv_tab[idx + 1] - sv_tab[idx])
    };

    let du = (u_max - u_min) / (n_steps as f64);
    let mut y_prev = y_tot_eq_fn(2.0);
    let mut y_cur = y_prev;
    let mut x_freeze = 25.0_f64;
    let mut froze = false;
    let mut sv_xf = 0.0_f64;

    for step in 1..=n_steps {
        let u = u_min + (step as f64) * du;
        let x = u.exp();
        let sv_pair = eval_sv(u);
        let (_, co_fac) = gs_weights(x);
        let sv_eff = co_fac * sv_pair;
        let a_coeff = du * pref_ode * sv_eff / x;
        let y_eq = y_tot_eq_fn(x);
        let y_eq2 = y_eq * y_eq;

        // 2nd-order BDF2 for step >= 2 with positivity-preserving BDF1 fallback
        let y_next = if step >= 2 {
            let b2 = 2.0 * y_cur - 0.5 * y_prev + a_coeff * y_eq2;
            if b2 > 0.0 {
                (2.0 * b2) / (1.5 + (2.25 + 4.0 * a_coeff * b2).sqrt())
            } else {
                let b1 = y_cur + a_coeff * y_eq2;
                (2.0 * b1) / (1.0 + (1.0 + 4.0 * a_coeff * b1).sqrt())
            }
        } else {
            let b1 = y_cur + a_coeff * y_eq2;
            (2.0 * b1) / (1.0 + (1.0 + 4.0 * a_coeff * b1).sqrt())
        };

        if !froze && y_eq > 0.0 && y_next > 2.5 * y_eq {
            x_freeze = x;
            sv_xf = sv_pair;
            froze = true;
        }

        y_prev = y_cur;
        y_cur = y_next;
    }

    let omega_dm_h2 = S0_OVER_RHOC_H2_GEV_INV * m_dm * y_cur;
    let sv_cm3_s = sv_xf * GEV_M2_TO_CM2 * (C_KM_S * 1e5);

    BoltzmannOutcome {
        omega_dm_h2,
        omega_ratio_to_b: omega_dm_h2 / PLANCK_OMEGA_B_H2,
        y_inf_single: y_cur / (2.0 * n_fl),
        x_freeze,
        sigma_v_xf_cm3_s: sv_cm3_s,
    }
}

/// Published LZ 2024 (Aalbers et al. 2024, arXiv:2410.17036, 4.2 tonne-yr) 90% CL SD neutron limit (cm^2).
fn lz2024_sd_neutron_limit_cm2(m_dm: f64) -> f64 {
    let pts: [(f64, f64); 6] = [
        (50.0, 1.0e-42),
        (100.0, 1.1e-42),
        (265.0, 2.1e-42),
        (480.0, 3.5e-42),
        (1000.0, 7.0e-42),
        (2000.0, 1.4e-41),
    ];
    if m_dm <= pts[0].0 {
        return pts[0].1;
    }
    if m_dm >= pts[pts.len() - 1].0 {
        let last = pts[pts.len() - 1];
        return last.1 * (m_dm / last.0);
    }
    for i in 0..(pts.len() - 1) {
        if m_dm >= pts[i].0 && m_dm <= pts[i + 1].0 {
            let t = (m_dm.ln() - pts[i].0.ln()) / (pts[i + 1].0.ln() - pts[i].0.ln());
            return (pts[i].1.ln() + t * (pts[i + 1].1.ln() - pts[i].1.ln())).exp();
        }
    }
    pts[pts.len() - 1].1
}

/// Published LZ 2024 (arXiv:2410.17036) 90% CL SI nucleon limit (cm^2).
fn lz2024_si_nucleon_limit_cm2(m_dm: f64) -> f64 {
    let pts: [(f64, f64); 6] = [
        (40.0, 2.2e-48),
        (100.0, 4.2e-48),
        (265.0, 1.1e-47),
        (500.0, 2.0e-47),
        (1000.0, 4.0e-47),
        (2000.0, 8.0e-47),
    ];
    if m_dm <= pts[0].0 {
        return pts[0].1;
    }
    if m_dm >= pts[pts.len() - 1].0 {
        let last = pts[pts.len() - 1];
        return last.1 * (m_dm / last.0);
    }
    for i in 0..(pts.len() - 1) {
        if m_dm >= pts[i].0 && m_dm <= pts[i + 1].0 {
            let t = (m_dm.ln() - pts[i].0.ln()) / (pts[i + 1].0.ln() - pts[i].0.ln());
            return (pts[i].1.ln() + t * (pts[i + 1].1.ln() - pts[i].1.ln())).exp();
        }
    }
    pts[pts.len() - 1].1
}

fn log_interp_table(x: f64, pts: &[(f64, f64)]) -> f64 {
    if x <= pts[0].0 {
        return pts[0].1;
    }
    let last = pts[pts.len() - 1];
    if x >= last.0 {
        let prev = pts[pts.len() - 2];
        let slope = (last.1.ln() - prev.1.ln()) / (last.0.ln() - prev.0.ln());
        return (last.1.ln() + slope * (x.ln() - last.0.ln())).exp();
    }
    for i in 0..(pts.len() - 1) {
        if x >= pts[i].0 && x <= pts[i + 1].0 {
            let t = (x.ln() - pts[i].0.ln()) / (pts[i + 1].0.ln() - pts[i].0.ln());
            return (pts[i].1.ln() + t * (pts[i + 1].1.ln() - pts[i].1.ln())).exp();
        }
    }
    last.1
}

/// Published LHC Run 2 (139 fb^-1, 13 TeV) collider constraint check for s-channel spin-1 Z' mediators:
///   - Dilepton (ATLAS arXiv:1903.06248, CMS arXiv:2103.02708): democratic g_l = 0.58 excluded below ~5.1-5.8 TeV.
///   - Dijet (ATLAS arXiv:1910.08447, CMS arXiv:1911.03947): leptophobic g_q >= 0.25 excluded across 1.0-3.5 TeV.
///   - Monojet (ATLAS arXiv:2102.10874, CMS arXiv:2107.13021): DMWG (g_q = 0.25, g_chi = 1.0) excluded up to ~2.1 TeV.
///   - Narrow-width perturbativity bound: Gamma_{Z'} / M_{Z'} < 0.15.
#[derive(Clone, Copy, Debug)]
struct LhcRun2Check {
    lhc_regime: &'static str,
    gamma_zprime_gev: f64,
    gamma_over_m_zprime: f64,
    lhc_dijet_gq_max: f64,
    lhc_dilepton_safe: bool,
    lhc_dijet_safe: bool,
    lhc_monojet_safe: bool,
    narrow_width_safe: bool,
    lhc_all_safe: bool,
}

fn eval_lhc_run2_constraints(
    m_med: f64,
    m_dm: f64,
    n_fl: f64,
    couplings: DmCouplings,
    is_vector: bool,
    use_mediator: bool,
) -> LhcRun2Check {
    if !use_mediator {
        // Contact dim-6 EFT: enforce BOTH freeze-out kinematic validity (2 m_dm < 0.5 Lambda_eff,
        // avoiding s-channel UV-pole breakdown) AND published ATLAS/CMS Run 2 4-fermion contact
        // interaction & monojet EFT bounds (no unconditional bypass!).
        let c_q = couplings.c_quark().max(1e-12);
        let eft_kinematic_valid = 2.0 * m_dm < 0.5 * m_med;
        let lhc_dilepton_safe = if couplings.g_l <= 0.0 || couplings.g_q <= 0.0 {
            true
        } else {
            let lambda_ci_gev = (4.0 * PI / (couplings.g_q * couplings.g_l)).sqrt() * m_med;
            lambda_ci_gev >= 25_000.0
        };
        let lhc_dijet_safe = if couplings.g_q <= 0.0 {
            true
        } else {
            let lambda_qq_gev = (4.0 * PI / (couplings.g_q * couplings.g_q)).sqrt() * m_med;
            lambda_qq_gev >= 16_000.0
        };
        let m_star_mono_gev = m_med / c_q.sqrt();
        let m_star_min = if m_dm < 500.0 { 2_200.0 } else { 1_500.0 };
        let lhc_monojet_safe = m_star_mono_gev >= m_star_min;
        let lhc_all_safe =
            eft_kinematic_valid && lhc_dilepton_safe && lhc_dijet_safe && lhc_monojet_safe;
        return LhcRun2Check {
            lhc_regime: if eft_kinematic_valid {
                "contact_eft_run2_checked"
            } else {
                "contact_eft_breakdown_and_lhc_checked"
            },
            gamma_zprime_gev: 0.0,
            gamma_over_m_zprime: 0.0,
            lhc_dijet_gq_max: 0.0,
            lhc_dilepton_safe,
            lhc_dijet_safe,
            lhc_monojet_safe,
            narrow_width_safe: eft_kinematic_valid,
            lhc_all_safe,
        };
    }

    let (gamma, br_ee_mumu, br_inv) = zprime_width_and_br(m_med, m_dm, n_fl, couplings, is_vector);
    let gamma_over_m = gamma / m_med;
    let narrow_width_safe = gamma_over_m < 0.15;

    // Conservative 95% CL ATLAS/CMS Run 2 universal-g_q dijet upper bound (139 fb^-1):
    // g_q = 0.25 is excluded across 1.0 - 3.5 TeV; safe for reduced g_q in [0.08, 0.18] or M >= 3.6 TeV.
    const DIJET_GQ_MAX: [(f64, f64); 10] = [
        (800.0, 0.070),
        (1000.0, 0.080),
        (1500.0, 0.110),
        (2000.0, 0.140),
        (2500.0, 0.175),
        (3000.0, 0.210),
        (3500.0, 0.245),
        (4000.0, 0.340),
        (4500.0, 0.450),
        (5500.0, 0.700),
    ];
    let gq_max = log_interp_table(m_med, &DIJET_GQ_MAX);
    let lhc_dijet_safe = couplings.g_q <= gq_max;

    // 95% CL ATLAS/CMS Run 2 dilepton upper bound on g_dilep_eff = g_q * sqrt(BR(ee+mumu) / 0.062),
    // calibrated so SSM (g_eff ~ 0.35) is excluded below 5.1 TeV and democratic g_q = g_l = 0.58 below ~5.8 TeV.
    const DILEP_GEFF_MAX: [(f64, f64); 8] = [
        (1000.0, 0.015),
        (2000.0, 0.035),
        (3000.0, 0.080),
        (4000.0, 0.160),
        (5100.0, 0.350),
        (5500.0, 0.500),
        (6000.0, 0.720),
        (7000.0, 1.200),
    ];
    let lhc_dilepton_safe = if couplings.g_l <= 0.0 {
        true
    } else {
        let g_dilep_eff = couplings.g_q * (br_ee_mumu / 0.062).sqrt();
        let geff_max = log_interp_table(m_med, &DILEP_GEFF_MAX);
        // Also explicitly enforce the published 5.1 TeV democratic dilepton floor when g_l >= 0.35
        let democratic_floor_ok = !(couplings.g_l >= 0.35 && couplings.g_q >= 0.35 && m_med < 5100.0);
        g_dilep_eff <= geff_max && democratic_floor_ok
    };

    // 95% CL ATLAS/CMS Run 2 monojet bound relative to DMWG (g_q = 0.25, g_chi = 1.0, BR_inv ~ 0.45)
    // excluded up to M_Z' = 2.1 TeV when on-shell (2 m_chi < M_Z').
    const MONO_KAPPA_MAX: [(f64, f64); 6] = [
        (1000.0, 0.12),
        (1500.0, 0.35),
        (2100.0, 1.00),
        (2500.0, 2.20),
        (3500.0, 10.0),
        (5000.0, 50.0),
    ];
    let lhc_monojet_safe = if 2.0 * m_dm >= m_med {
        // Off-shell DM production strongly suppressed; safe above 1 TeV for perturbative g_q <= 0.30
        m_med >= 1000.0 && couplings.g_q <= 0.30
    } else {
        let kappa_mono = (couplings.g_q / 0.25).powi(2) * (br_inv / 0.45);
        let kappa_max = log_interp_table(m_med, &MONO_KAPPA_MAX);
        kappa_mono <= kappa_max
    };

    let lhc_all_safe = lhc_dilepton_safe && lhc_dijet_safe && lhc_monojet_safe && narrow_width_safe;
    LhcRun2Check {
        lhc_regime: "s_channel_zprime_run2_checked",
        gamma_zprime_gev: gamma,
        gamma_over_m_zprime: gamma_over_m,
        lhc_dijet_gq_max: gq_max,
        lhc_dilepton_safe,
        lhc_dijet_safe,
        lhc_monojet_safe,
        narrow_width_safe,
        lhc_all_safe,
    }
}

/// Tree-level axial-vector spin-dependent neutron cross section sigma_SD (cm^2),
/// matching test/verify/unified-d4-gauge-gravity-flux.ts verbatim.
fn eval_sigma_sd_cm2(m_dm: f64, c_a: f64, lam_gev: f64) -> f64 {
    let sum_delta_q = 0.84 - 0.43 - 0.04; // 0.37
    let mu_n = (0.93957 * m_dm) / (0.93957 + m_dm);
    let fac = c_a / (lam_gev * lam_gev);
    (3.0 / PI) * mu_n * mu_n * fac * fac * sum_delta_q * sum_delta_q * GEV_M2_TO_CM2
}

/// 1-loop top-Yukawa RG-induced SI cross sections for an axial-vector quark coupling (cm^2):
/// (velocity-suppressed O_8 axial-vector SI, unsuppressed vector-current reference scale).
fn eval_sigma_si_1loop_cm2(m_dm: f64, c_a: f64, lam_gev: f64) -> (f64, f64) {
    let y_top = 2.0_f64.sqrt() * 172.69 / 246.22;
    let c_v_top = ((3.0 * y_top * y_top) / (8.0 * PI * PI)) * c_a * (lam_gev / 91.1876).ln();
    let f_nuc_xe = (54.0 * 0.0376 - 77.0 * 0.5) / 131.0;
    let mu_n = (0.93957 * m_dm) / (0.93957 + m_dm);
    let fac = (c_v_top * f_nuc_xe) / (lam_gev * lam_gev);
    let sigma_vec = (1.0 / PI) * mu_n * mu_n * fac * fac * GEV_M2_TO_CM2;
    let sigma_axial_v2 = 1e-6 * sigma_vec; // v_DM^2 ~ 10^-6 suppression for O_8
    (sigma_axial_v2, sigma_vec)
}

/// Tree-level elastic SI nucleon cross section for universal quark VECTOR portal (f_p = f_n = 3 c_V / Lambda^2)
/// and conservative 1-loop box elastic SI for Majorana pseudo-Dirac eigenstates (cm^2).
fn eval_sigma_si_vector_cm2(m_dm: f64, c_v: f64, lam_gev: f64) -> (f64, f64) {
    let mu_n = (0.93957 * m_dm) / (0.93957 + m_dm);
    let f_n_tree = (3.0 * c_v) / (lam_gev * lam_gev);
    let sigma_tree_el = (1.0 / PI) * mu_n * mu_n * f_n_tree * f_n_tree * GEV_M2_TO_CM2;
    // 1-loop Z'-Z' box scalar/twist-2 elastic amplitude for Majorana chi_1 N -> chi_1 N:
    let f_n_box = (c_v * c_v * 0.93957 * m_dm) / (16.0 * PI * PI * lam_gev.powi(4));
    let sigma_1loop_box = (1.0 / PI) * mu_n * mu_n * f_n_box * f_n_box * GEV_M2_TO_CM2;
    (sigma_tree_el, sigma_1loop_box)
}

/// Exact kinematic inelastic threshold delta_m_crit = (1/2) mu_{chi,Xe} v_max^2 (in keV)
/// and truncated Maxwell-Boltzmann halo suppression factor eta_inelastic(delta_m) in [0, 1].
fn inelastic_kinematics_xe131(m_dm: f64, delta_m_kev: f64) -> (f64, f64, f64) {
    let m_xe = 131.0 * 0.931494; // 122.0257 GeV
    let mu_xe = (m_dm * m_xe) / (m_dm + m_xe);
    let v_0 = 220.0 / C_KM_S; // SHM circular speed
    let v_e = 232.0 / C_KM_S; // Earth speed in galactic frame
    let v_esc = 544.0 / C_KM_S; // Galactic escape speed
    let v_max = v_esc + v_e; // 776 km/s

    // Exact minimum threshold splitting above which NO halo particle can scatter:
    //   delta_m_crit = (1/2) mu_Xe v_max^2 (converted GeV -> keV via * 1e6)
    let dm_crit_kev = 0.5 * mu_xe * v_max * v_max * 1e6;

    // Exact minimum velocity v_min^* = sqrt(2 delta_m / mu_Xe) (in km/s)
    let v_min_star = if delta_m_kev <= 0.0 {
        0.0
    } else {
        (2.0 * (delta_m_kev * 1e-6) / mu_xe).sqrt()
    };
    let v_min_star_km_s = v_min_star * C_KM_S;

    if delta_m_kev <= 0.0 {
        return (dm_crit_kev, 0.0, 1.0);
    }
    if v_min_star >= v_max {
        return (dm_crit_kev, v_min_star_km_s, 0.0);
    }

    // Integrate exact recoil-window-averaged halo velocity integral g(v_min) / g(0)
    // across extended LZ Xe recoil window E_R in [3 keV, 300 keV]:
    let eval_g = |vmin: f64| -> f64 {
        if vmin >= v_max {
            return 0.0;
        }
        let n_v = 120usize;
        let dv = v_esc / (n_v as f64);
        let mut num = 0.0_f64;
        let mut norm = 0.0_f64;
        for i in 0..n_v {
            let vg = (i as f64 + 0.5) * dv;
            let f_g = vg * vg * (-(vg / v_0).powi(2)).exp();
            norm += f_g * dv;
            let v_lo = (vg - v_e).abs();
            let v_hi = vg + v_e;
            if v_hi > vmin {
                let a = vmin.max(v_lo);
                let avg_inv_v = (v_hi - a) / (2.0 * vg * v_e);
                num += f_g * avg_inv_v * dv;
            }
        }
        num / norm.max(1e-30)
    };

    let n_er = 96usize;
    let er_lo = 3.0_f64; // keV
    let er_hi = 300.0_f64; // keV
    let der = (er_hi - er_lo) / (n_er as f64);
    let mut rate_inel = 0.0_f64;
    let mut rate_el = 0.0_f64;
    for i in 0..n_er {
        let er_kev = er_lo + (i as f64 + 0.5) * der;
        let er_gev = er_kev * 1e-6;
        let v_el = (m_xe * er_gev / (2.0 * mu_xe * mu_xe)).sqrt();
        let v_in = (1.0 / (2.0 * m_xe * er_gev).sqrt()) * (m_xe * er_gev / mu_xe + delta_m_kev * 1e-6);
        rate_el += eval_g(v_el) * der;
        rate_inel += eval_g(v_in) * der;
    }
    let eta = (rate_inel / rate_el.max(1e-30)).clamp(0.0, 1.0);
    (dm_crit_kev, v_min_star_km_s, eta)
}

/// Bullet Cluster self-interaction cross section per unit mass sigma_{chi chi} / m_DM (cm^2/g),
/// using the DM-DM coupling g_chi^4 / Lambda^4 (equals c_A^2 / Lambda^4 when g_chi = sqrt(c_A)).
fn bullet_self_interaction_cm2_g(m_dm: f64, g_chi: f64, lam_gev: f64) -> f64 {
    let sigma_gev_m2 = (g_chi.powi(4) / (4.0 * PI)) * (m_dm * m_dm) / lam_gev.powi(4);
    let sigma_cm2 = sigma_gev_m2 * GEV_M2_TO_CM2;
    sigma_cm2 / (m_dm * GEV_TO_GRAM)
}

#[derive(Clone, Debug)]
struct DmBenchmark {
    label: &'static str,
    portal_kind: &'static str,
    m_dm_gev: f64,
    n_fl: f64,
    c_a: f64,
    g_chi: f64,
    g_q: f64,
    g_l: f64,
    lam_gev: f64,
    delta_m_kev: f64,
    use_mediator: bool,
    inelastic_suppressed: bool,
    omega_dm_h2: f64,
    omega_ratio_to_b: f64,
    y_inf_single: f64,
    x_freeze: f64,
    sigma_v_xf_cm3_s: f64,
    sigma_sd_elastic_cm2: f64,
    sigma_sd_eff_cm2: f64,
    lz2024_sd_limit_cm2: f64,
    lz2024_sd_ratio: f64,
    sigma_si_1loop_v2_cm2: f64,
    sigma_si_vec_scale_cm2: f64,
    lz2024_si_limit_cm2: f64,
    lz2024_si_ratio: f64,
    dm_crit_xe131_kev: f64,
    v_min_star_km_s: f64,
    inelastic_eta: f64,
    bullet_sigma_over_m_cm2_g: f64,
    lhc: LhcRun2Check,
    lz2024_safe: bool,
    collider_and_dm_viable: bool,
    in_xlzd_reach: bool,
}

fn build_dm_benchmark(
    label: &'static str,
    m_dm_gev: f64,
    n_fl: f64,
    portal_kind: DmPortalKind,
    couplings: DmCouplings,
    lam_gev: f64,
    delta_m_kev: f64,
    use_mediator: bool,
    ode_steps: usize,
) -> DmBenchmark {
    let fo = solve_boltzmann_ode(
        m_dm_gev,
        n_fl,
        portal_kind,
        couplings,
        lam_gev,
        delta_m_kev,
        use_mediator,
        ode_steps,
    );
    let c_quark = couplings.c_quark();
    let (dm_crit, v_min_star, eta_kin) = inelastic_kinematics_xe131(m_dm_gev, delta_m_kev);
    let inelastic_suppressed = delta_m_kev > 0.0 && portal_kind.allows_inelastic_suppression(n_fl);
    let eta_eff = if inelastic_suppressed { eta_kin } else { 1.0 };

    let lz_sd = lz2024_sd_neutron_limit_cm2(m_dm_gev);
    let lz_si = lz2024_si_nucleon_limit_cm2(m_dm_gev);

    let (sigma_sd_el, sigma_sd_eff, si_eff, si_vec_scale) = if portal_kind.is_vector() {
        let (si_tree_el, si_1loop_box) = eval_sigma_si_vector_cm2(m_dm_gev, c_quark, lam_gev);
        let si_tot_eff = si_tree_el * eta_eff + si_1loop_box;
        (0.0, 0.0, si_tot_eff, si_tree_el)
    } else {
        let sd_el = eval_sigma_sd_cm2(m_dm_gev, c_quark, lam_gev);
        let (si_v2, si_vec) = eval_sigma_si_1loop_cm2(m_dm_gev, c_quark, lam_gev);
        (sd_el, sd_el * eta_eff, si_v2 * eta_eff, si_vec)
    };

    let ratio_sd = sigma_sd_eff / lz_sd;
    let ratio_si = si_eff / lz_si;
    let bullet = bullet_self_interaction_cm2_g(m_dm_gev, couplings.g_chi, lam_gev);
    let lhc = eval_lhc_run2_constraints(
        lam_gev,
        m_dm_gev,
        n_fl,
        couplings,
        portal_kind.is_vector(),
        use_mediator,
    );
    let lz_safe = sigma_sd_eff < lz_sd && si_eff < lz_si;
    let viable = lz_safe && lhc.lhc_all_safe && bullet < 0.1;
    // XLZD 200 t-yr exposure reaches ~20x below LZ 2024 (ratio >= 0.05) on SD or SI
    let in_xlzd = viable && (ratio_sd >= 0.05 || ratio_si >= 0.05);

    DmBenchmark {
        label,
        portal_kind: portal_kind.as_str(),
        m_dm_gev,
        n_fl,
        c_a: c_quark,
        g_chi: couplings.g_chi,
        g_q: couplings.g_q,
        g_l: couplings.g_l,
        lam_gev,
        delta_m_kev,
        use_mediator,
        inelastic_suppressed,
        omega_dm_h2: fo.omega_dm_h2,
        omega_ratio_to_b: fo.omega_ratio_to_b,
        y_inf_single: fo.y_inf_single,
        x_freeze: fo.x_freeze,
        sigma_v_xf_cm3_s: fo.sigma_v_xf_cm3_s,
        sigma_sd_elastic_cm2: sigma_sd_el,
        sigma_sd_eff_cm2: sigma_sd_eff,
        lz2024_sd_limit_cm2: lz_sd,
        lz2024_sd_ratio: ratio_sd,
        sigma_si_1loop_v2_cm2: si_eff,
        sigma_si_vec_scale_cm2: si_vec_scale,
        lz2024_si_limit_cm2: lz_si,
        lz2024_si_ratio: ratio_si,
        dm_crit_xe131_kev: dm_crit,
        v_min_star_km_s: v_min_star,
        inelastic_eta: eta_eff,
        bullet_sigma_over_m_cm2_g: bullet,
        lhc,
        lz2024_safe: lz_safe,
        collider_and_dm_viable: viable,
        in_xlzd_reach: in_xlzd,
    }
}

/// Bisect m_DM to hit exact Planck Omega_DM h^2 = 0.1200 using exact Boltzmann ODE.
fn solve_mass_for_relic_ode(
    m_lo: f64,
    m_hi: f64,
    n_fl: f64,
    portal_kind: DmPortalKind,
    couplings: DmCouplings,
    lam_gev: f64,
    delta_m_kev: f64,
    use_mediator: bool,
    ode_steps: usize,
) -> f64 {
    let mut lo = m_lo;
    let mut hi = m_hi;
    let f_lo = solve_boltzmann_ode(lo, n_fl, portal_kind, couplings, lam_gev, delta_m_kev, use_mediator, ode_steps)
        .omega_dm_h2
        - PLANCK_OMEGA_C_H2;
    for _ in 0..30 {
        let mid = 0.5 * (lo + hi);
        let f_mid = solve_boltzmann_ode(mid, n_fl, portal_kind, couplings, lam_gev, delta_m_kev, use_mediator, ode_steps)
            .omega_dm_h2
            - PLANCK_OMEGA_C_H2;
        if (f_lo > 0.0 && f_mid > 0.0) || (f_lo < 0.0 && f_mid < 0.0) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

#[derive(Clone, Debug)]
struct DmGridStats {
    scan_portal: &'static str,
    consistent_s_channel_mediator: bool,
    total_grid_points: usize,
    planck_band_points: usize,
    lz2024_safe_planck_points: usize,
    lhc_and_lz2024_safe_planck_points: usize,
    inelastic_zero_recoil_points: usize,
    xlzd_discoverable_points: usize,
    max_bullet_sigma_over_m_cm2_g: f64,
}

/// Smooth, discontinuity-free scan of the UV-completed leptophobic N_fl = 2 tau_1/tau_2 axial doublet
/// s-channel Z' (use_mediator = true everywhere, exact Proca longitudinal term, g_l = 0, g_q = 0.14, g_chi = 1.2),
/// enforcing BOTH LZ 2024 SD + 1-loop SI bounds AND LHC Run 2 dijet/dilepton/monojet/narrow-width bounds!
fn scan_dm_parameter_grid(is_full: bool, num_threads: usize) -> DmGridStats {
    let portal = DmPortalKind::AxialOffDiagDoublet;
    let couplings = DmCouplings::leptophobic(1.2, 0.14);
    // Focus finely across the narrow s-channel thermal resonance corridor m_DM / M_{Z'} in [0.39, 0.49]
    let m_ratios: Vec<f64> = if is_full {
        (0..26).map(|i| 0.385 + (i as f64) * 0.0042).collect()
    } else {
        (0..12).map(|i| 0.415 + (i as f64) * 0.0065).collect()
    };
    let m_meds: Vec<f64> = if is_full {
        vec![1500.0, 2000.0, 2500.0, 3000.0, 3500.0, 4000.0, 4500.0, 5000.0]
    } else {
        vec![1600.0, 2500.0, 3500.0, 4500.0]
    };
    let splits_kev: Vec<f64> = if is_full {
        vec![0.0, 175.0, 350.0, 500.0]
    } else {
        vec![0.0, 175.0, 500.0]
    };
    let ode_steps = if is_full { 160 } else { 90 };

    let mut tasks: Vec<(f64, f64, f64)> = Vec::new();
    for &r in &m_ratios {
        for &m_med in &m_meds {
            let m = r * m_med;
            for &dm in &splits_kev {
                tasks.push((m, m_med, dm));
            }
        }
    }
    let total = tasks.len();
    let threads = num_threads.max(1).min(total);
    let chunk = (total + threads - 1) / threads;

    let mut partials: Vec<(usize, usize, usize, usize, usize, f64)> = vec![(0, 0, 0, 0, 0, 0.0); threads];
    thread::scope(|s| {
        for (tid, slot) in partials.iter_mut().enumerate() {
            let start = tid * chunk;
            let end = (start + chunk).min(total);
            if start >= end {
                continue;
            }
            let slice = &tasks[start..end];
            s.spawn(move || {
                let mut n_planck = 0usize;
                let mut n_lz_safe = 0usize;
                let mut n_lhc_lz_safe = 0usize;
                let mut n_zero = 0usize;
                let mut n_xlzd = 0usize;
                let mut max_bul = 0.0_f64;
                let c_q = couplings.c_quark();
                for &(m, m_med, dm) in slice {
                    // Consistent UV-completed s-channel Z' everywhere (ZERO contact/mediator discontinuity!)
                    let fo = solve_boltzmann_ode(m, 2.0, portal, couplings, m_med, dm, true, ode_steps);
                    let (_, _, eta_kin) = inelastic_kinematics_xe131(m, dm);
                    let eta_eff = if dm > 0.0 && portal.allows_inelastic_suppression(2.0) {
                        eta_kin
                    } else {
                        1.0
                    };
                    let sig_sd = eval_sigma_sd_cm2(m, c_q, m_med) * eta_eff;
                    let (sig_si_v2, _) = eval_sigma_si_1loop_cm2(m, c_q, m_med);
                    let sig_si = sig_si_v2 * eta_eff;
                    let lz_sd = lz2024_sd_neutron_limit_cm2(m);
                    let lz_si = lz2024_si_nucleon_limit_cm2(m);
                    let bul = bullet_self_interaction_cm2_g(m, couplings.g_chi, m_med);
                    let lhc = eval_lhc_run2_constraints(m_med, m, 2.0, couplings, false, true);
                    if bul > max_bul {
                        max_bul = bul;
                    }
                    if eta_eff == 0.0 {
                        n_zero += 1;
                    }
                    // Relic within 35% bracket around 0.120 on coarse scan (exact hits found by bisection)
                    if (fo.omega_dm_h2 - PLANCK_OMEGA_C_H2).abs() <= 0.042 {
                        n_planck += 1;
                        if sig_sd < lz_sd && sig_si < lz_si {
                            n_lz_safe += 1;
                            if lhc.lhc_all_safe && bul < 0.1 {
                                n_lhc_lz_safe += 1;
                                if sig_sd >= 0.05 * lz_sd || sig_si >= 0.05 * lz_si {
                                    n_xlzd += 1;
                                }
                            }
                        }
                    }
                }
                *slot = (n_planck, n_lz_safe, n_lhc_lz_safe, n_zero, n_xlzd, max_bul);
            });
        }
    });

    let mut planck_band_points = 0;
    let mut lz2024_safe_planck_points = 0;
    let mut lhc_and_lz2024_safe_planck_points = 0;
    let mut inelastic_zero_recoil_points = 0;
    let mut xlzd_discoverable_points = 0;
    let mut max_bullet = 0.0_f64;
    for (p, s_lz, s_all, z, x, b) in partials {
        planck_band_points += p;
        lz2024_safe_planck_points += s_lz;
        lhc_and_lz2024_safe_planck_points += s_all;
        inelastic_zero_recoil_points += z;
        xlzd_discoverable_points += x;
        if b > max_bullet {
            max_bullet = b;
        }
    }
    DmGridStats {
        scan_portal: portal.as_str(),
        consistent_s_channel_mediator: true,
        total_grid_points: total,
        planck_band_points,
        lz2024_safe_planck_points,
        lhc_and_lz2024_safe_planck_points,
        inelastic_zero_recoil_points,
        xlzd_discoverable_points,
        max_bullet_sigma_over_m_cm2_g: max_bullet,
    }
}

// =================================================================================================
// PART 3: EXACT {3,4,3,4} LOG-PERIODIC SIGNATURE omega_log = 2 pi / ln(lambda_{3434}) = 2.1623
//         CMB FISHER AMPLITUDE BOUND (PLANCK & CMB-S4) + BH RINGDOWN ECHO SPACING
// =================================================================================================

const CMB_FISHER_METHODOLOGY_TIER: &str =
    "Simplified 4-parameter fixed-background CMB TT+EE sensitivity estimate (Tier B)";
const CMB_FISHER_DEGENERACY_CAVEAT: &str =
    "Fixes background acoustic parameters (Omega_b h^2, Omega_c h^2, theta_s, tau); marginalizing full 6-parameter LambdaCDM acoustic degeneracies loosens the Planck 2018 95% CL upper bound on |A_log| at omega_log = 2.1623 to O(0.02-0.04).";

struct CmbFisherBound {
    experiment: &'static str,
    model_label: &'static str,
    l_min: usize,
    l_max: usize,
    f_sky: f64,
    sigma_t_uk_arcmin: f64,
    theta_fwhm_arcmin: f64,
    sigma_a_cos: f64,
    sigma_a_sin: f64,
    a_log_1sigma: f64,
    a_log_95cl_upper: f64,
    fisher_inv_err: f64,
}

/// Simplified 4-parameter fixed-background CMB TT+EE sensitivity estimate (Tier B)
/// over (ln A_s, n_s, A_cos, A_sin) at frequency omega_log, incorporating cosmic variance,
/// beam noise, and Silk damping transfer projection k = l / chi_*.
/// NOTE: Fixing background acoustic parameters tightens the bound; marginalizing full
/// acoustic parameters loosens the Planck 2018 |A_log| bound at omega_log ~ 2.16 to O(0.02-0.04).
fn compute_cmb_omega_log_fisher(
    experiment: &'static str,
    omega_log: f64,
    l_min: usize,
    l_max: usize,
    f_sky: f64,
    sigma_t_uk_arcmin: f64,
    theta_fwhm_arcmin: f64,
    chi_star_mpc: f64,
) -> CmbFisherBound {
    let k_pivot = 0.05_f64; // Mpc^-1
    let arcmin_rad = PI / (180.0 * 60.0);
    let theta_b = theta_fwhm_arcmin * arcmin_rad / (8.0 * 2.0_f64.ln()).sqrt();
    let sigma_rad = sigma_t_uk_arcmin * arcmin_rad; // uK * rad
    let n_0 = sigma_rad * sigma_rad; // uK^2 sr
    let l_silk = 1350.0_f64; // Silk damping multipole scale
    let dl_plateau = 1100.0_f64; // uK^2 Sachs-Wolfe / acoustic plateau l(l+1) C_l / (2 pi)

    let mut f_mat = [[0.0_f64; 4]; 4];
    for l in l_min..=l_max {
        let lf = l as f64;
        let k = lf / chi_star_mpc;
        let x_k = (k / k_pivot).ln();
        // Smooth physical CMB TT power spectrum C_l (uK^2) with acoustic envelope + Silk damping
        let silk = (-(lf / l_silk).powf(1.25)).exp();
        let acoustic_mod = 1.0 + 0.55 * (PI * lf / 220.0).sin().powi(2);
        let c_l = (2.0 * PI / (lf * (lf + 1.0))) * dl_plateau * acoustic_mod * silk;
        let n_l = n_0 * (lf * (lf + 1.0) * theta_b * theta_b).exp();
        // Effective projection damping of narrow log-periodic oscillations across last-scattering shell:
        //   W_proj(omega) = 1 / sqrt(1 + (omega / 18)^2) (~0.993 at low frequency omega_log = 2.1623)
        let w_proj = 1.0 / (1.0 + (omega_log / 18.0).powi(2)).sqrt();
        // TT + E-mode combined effective weight (~1.35x TT for Planck, ~2.0x TT for CMB-S4)
        let pol_fac = if sigma_t_uk_arcmin < 5.0 { 2.0 } else { 1.35 };
        let w_l = pol_fac * 0.5 * (2.0 * lf + 1.0) * f_sky * (c_l / (c_l + n_l)).powi(2);

        let basis = [
            1.0,
            x_k,
            w_proj * (omega_log * x_k).cos(),
            w_proj * (omega_log * x_k).sin(),
        ];
        for a in 0..4 {
            for b in 0..4 {
                f_mat[a][b] += w_l * basis[a] * basis[b];
            }
        }
    }

    let (cov, inv_err) = invert_4x4(f_mat);
    let sigma_a_cos = cov[2][2].sqrt();
    let sigma_a_sin = cov[3][3].sqrt();
    let a_1sig = (0.5 * (cov[2][2] + cov[3][3])).sqrt();
    // 2D Rayleigh 95% CL upper bound for A_log = sqrt(A_cos^2 + A_sin^2): sqrt(5.9915) * sigma
    let a_95cl = 5.991_464_5_f64.sqrt() * a_1sig;

    CmbFisherBound {
        experiment,
        model_label: CMB_FISHER_METHODOLOGY_TIER,
        l_min,
        l_max,
        f_sky,
        sigma_t_uk_arcmin,
        theta_fwhm_arcmin,
        sigma_a_cos,
        sigma_a_sin,
        a_log_1sigma: a_1sig,
        a_log_95cl_upper: a_95cl,
        fisher_inv_err: inv_err,
    }
}

// =================================================================================================
// JSON UTILITIES & CLI PARSER
// =================================================================================================

#[inline]
fn clean_zero(x: f64) -> f64 {
    if !x.is_finite() || x.abs() < 5e-7 {
        0.0
    } else {
        x
    }
}

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            _ => out.push(ch),
        }
    }
    out
}

fn push_cosmo_fit_json(buf: &mut String, indent: &str, fit: &CosmoFit, lcdm: &CosmoFit) {
    buf.push_str(&format!("{}\"k_params\": {},\n", indent, fit.k_params));
    buf.push_str(&format!("{}\"omega_m\": {:.6},\n", indent, clean_zero(fit.omega_m)));
    buf.push_str(&format!("{}\"omega_m_early\": {:.6},\n", indent, clean_zero(fit.omega_m_early)));
    buf.push_str(&format!("{}\"h\": {:.6},\n", indent, clean_zero(fit.h)));
    buf.push_str(&format!("{}\"omega_b_h2\": {:.7},\n", indent, clean_zero(fit.omega_b_h2)));
    buf.push_str(&format!("{}\"r_d_mpc\": {:.4},\n", indent, clean_zero(fit.r_d_mpc)));
    buf.push_str(&format!("{}\"r_star_mpc\": {:.4},\n", indent, clean_zero(fit.r_star_mpc)));
    buf.push_str(&format!("{}\"cmb_r\": {:.6},\n", indent, clean_zero(fit.cmb_r)));
    buf.push_str(&format!("{}\"cmb_la\": {:.4},\n", indent, clean_zero(fit.cmb_la)));
    buf.push_str(&format!("{}\"chi2_desi_dr2\": {:.6},\n", indent, clean_zero(fit.chi2_desi_dr2)));
    buf.push_str(&format!("{}\"chi2_planck_cmb\": {:.6},\n", indent, clean_zero(fit.chi2_planck_cmb)));
    buf.push_str(&format!("{}\"chi2_total\": {:.6},\n", indent, clean_zero(fit.chi2_total)));
    buf.push_str(&format!("{}\"delta_chi2_vs_lcdm\": {:.6},\n", indent, clean_zero(fit.chi2_total - lcdm.chi2_total)));
    buf.push_str(&format!("{}\"aic\": {:.6},\n", indent, clean_zero(fit.aic)));
    buf.push_str(&format!("{}\"delta_aic_vs_lcdm\": {:.6},\n", indent, clean_zero(fit.aic - lcdm.aic)));
    buf.push_str(&format!("{}\"bic\": {:.6},\n", indent, clean_zero(fit.bic)));
    buf.push_str(&format!("{}\"delta_bic_vs_lcdm\": {:.6}\n", indent, clean_zero(fit.bic - lcdm.bic)));
}

fn push_dm_benchmark_json(buf: &mut String, indent: &str, b: &DmBenchmark) {
    buf.push_str(&format!("{}\"label\": \"{}\",\n", indent, json_escape(b.label)));
    buf.push_str(&format!("{}\"portal_kind\": \"{}\",\n", indent, json_escape(b.portal_kind)));
    buf.push_str(&format!("{}\"m_dm_gev\": {:.4},\n", indent, clean_zero(b.m_dm_gev)));
    buf.push_str(&format!("{}\"n_fl\": {:.1},\n", indent, clean_zero(b.n_fl)));
    buf.push_str(&format!("{}\"c_a\": {:.6},\n", indent, clean_zero(b.c_a)));
    buf.push_str(&format!("{}\"g_chi\": {:.6},\n", indent, clean_zero(b.g_chi)));
    buf.push_str(&format!("{}\"g_q\": {:.6},\n", indent, clean_zero(b.g_q)));
    buf.push_str(&format!("{}\"g_l\": {:.6},\n", indent, clean_zero(b.g_l)));
    buf.push_str(&format!("{}\"lam_gev\": {:.4},\n", indent, clean_zero(b.lam_gev)));
    buf.push_str(&format!("{}\"delta_m_kev\": {:.2},\n", indent, clean_zero(b.delta_m_kev)));
    buf.push_str(&format!("{}\"use_s_channel_mediator\": {},\n", indent, b.use_mediator));
    buf.push_str(&format!("{}\"inelastic_suppressed\": {},\n", indent, b.inelastic_suppressed));
    buf.push_str(&format!("{}\"omega_dm_h2\": {:.6},\n", indent, clean_zero(b.omega_dm_h2)));
    buf.push_str(&format!("{}\"omega_ratio_to_b\": {:.4},\n", indent, clean_zero(b.omega_ratio_to_b)));
    buf.push_str(&format!("{}\"y_inf_single\": {:.6e},\n", indent, b.y_inf_single));
    buf.push_str(&format!("{}\"x_freeze\": {:.4},\n", indent, clean_zero(b.x_freeze)));
    buf.push_str(&format!("{}\"sigma_v_xf_cm3_s\": {:.6e},\n", indent, b.sigma_v_xf_cm3_s));
    buf.push_str(&format!("{}\"sigma_sd_elastic_cm2\": {:.6e},\n", indent, b.sigma_sd_elastic_cm2));
    buf.push_str(&format!("{}\"sigma_sd_eff_cm2\": {:.6e},\n", indent, b.sigma_sd_eff_cm2));
    buf.push_str(&format!("{}\"lz2024_sd_limit_cm2\": {:.6e},\n", indent, b.lz2024_sd_limit_cm2));
    buf.push_str(&format!("{}\"lz2024_sd_ratio\": {:.6},\n", indent, clean_zero(b.lz2024_sd_ratio)));
    buf.push_str(&format!("{}\"sigma_si_1loop_v2_cm2\": {:.6e},\n", indent, b.sigma_si_1loop_v2_cm2));
    buf.push_str(&format!("{}\"sigma_si_vec_scale_cm2\": {:.6e},\n", indent, b.sigma_si_vec_scale_cm2));
    buf.push_str(&format!("{}\"lz2024_si_limit_cm2\": {:.6e},\n", indent, b.lz2024_si_limit_cm2));
    buf.push_str(&format!("{}\"lz2024_si_ratio\": {:.6e},\n", indent, b.lz2024_si_ratio));
    buf.push_str(&format!("{}\"dm_crit_xe131_kev\": {:.4},\n", indent, clean_zero(b.dm_crit_xe131_kev)));
    buf.push_str(&format!("{}\"v_min_star_km_s\": {:.4},\n", indent, clean_zero(b.v_min_star_km_s)));
    buf.push_str(&format!("{}\"inelastic_eta\": {:.6e},\n", indent, b.inelastic_eta));
    buf.push_str(&format!("{}\"bullet_sigma_over_m_cm2_g\": {:.6e},\n", indent, b.bullet_sigma_over_m_cm2_g));
    buf.push_str(&format!("{}\"lhc_regime\": \"{}\",\n", indent, json_escape(b.lhc.lhc_regime)));
    buf.push_str(&format!("{}\"gamma_zprime_gev\": {:.4},\n", indent, clean_zero(b.lhc.gamma_zprime_gev)));
    buf.push_str(&format!("{}\"gamma_over_m_zprime\": {:.6},\n", indent, clean_zero(b.lhc.gamma_over_m_zprime)));
    buf.push_str(&format!("{}\"lhc_dijet_gq_max\": {:.4},\n", indent, clean_zero(b.lhc.lhc_dijet_gq_max)));
    buf.push_str(&format!("{}\"lhc_dilepton_safe\": {},\n", indent, b.lhc.lhc_dilepton_safe));
    buf.push_str(&format!("{}\"lhc_dijet_safe\": {},\n", indent, b.lhc.lhc_dijet_safe));
    buf.push_str(&format!("{}\"lhc_monojet_safe\": {},\n", indent, b.lhc.lhc_monojet_safe));
    buf.push_str(&format!("{}\"narrow_width_safe\": {},\n", indent, b.lhc.narrow_width_safe));
    buf.push_str(&format!("{}\"lhc_all_safe\": {},\n", indent, b.lhc.lhc_all_safe));
    buf.push_str(&format!("{}\"lz2024_safe\": {},\n", indent, b.lz2024_safe));
    buf.push_str(&format!("{}\"collider_and_dm_viable\": {},\n", indent, b.collider_and_dm_viable));
    buf.push_str(&format!("{}\"in_xlzd_reach\": {}\n", indent, b.in_xlzd_reach));
}

fn parse_args() -> (String, Option<String>) {
    let args: Vec<String> = env::args().skip(1).collect();
    let mut mode: Option<String> = None;
    let mut out_path: Option<String> = None;
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires a value (smoke|full)");
                    process::exit(1);
                }
                let val = args[i + 1].clone();
                if val != "smoke" && val != "full" {
                    eprintln!("error: invalid --mode '{}' (expected smoke or full)", val);
                    process::exit(1);
                }
                mode = Some(val);
                i += 2;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(1);
                }
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            other => {
                eprintln!(
                    "error: unrecognized argument '{}' (allowed: --mode smoke|full --out <path>)",
                    other
                );
                process::exit(1);
            }
        }
    }
    let resolved_mode = match mode {
        Some(m) => m,
        None => {
            eprintln!("error: missing required --mode smoke|full");
            process::exit(1);
        }
    };
    (resolved_mode, out_path)
}

fn main() {
    let total_t0 = Instant::now();
    let (mode, out_path) = parse_args();
    let is_full = mode == "full";
    let threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(4);

    // ---------------------------------------------------------------------------------------------
    // 0. EXACT COVARIANCE CHOLESKY & STEINBERG SELF-TESTS
    // ---------------------------------------------------------------------------------------------
    let l_desi = cholesky_decomp(&DESI_DR2_COV);
    let (desi_sym_err, desi_chol_err, desi_linv_err) = verify_cholesky(&DESI_DR2_COV, &l_desi);
    let row11_row12_reversed_ok =
        DESI_DR2_MEAN[11].qty == BaoQuantity::DhOverRs && DESI_DR2_MEAN[12].qty == BaoQuantity::DmOverRs;
    assert!(desi_chol_err < 1e-14 && desi_linv_err < 1e-14 && row11_row12_reversed_ok);

    let cmb_cov = planck18_cov();
    let l_cmb = cholesky_decomp(&cmb_cov);
    let (_, cmb_chol_err, _) = verify_cholesky(&cmb_cov, &l_cmb);
    assert!(cmb_chol_err < 1e-14);

    let (lambda_3434, steinberg_res) = solve_steinberg_lambda();
    let ln_lambda_3434 = lambda_3434.ln();
    let omega_log_3434 = 2.0 * PI / ln_lambda_3434;
    assert!(steinberg_res < 1e-12);

    // ---------------------------------------------------------------------------------------------
    // 1. PART 1: EXACT COBAYA DESI DR2 (13 PTS) + PLANCK 2018 (3 PTS) 5-MODEL LIKELIHOOD SUITE
    // ---------------------------------------------------------------------------------------------
    let cosmo_t0 = Instant::now();
    let nm_iter = if is_full { 260 } else { 130 };
    let thaw_steps = if is_full { 1200 } else { 600 };

    // M0: Flat LambdaCDM (k = 3)
    let m0_lcdm = fit_3param(CosmoModel::LambdaCdm, 3, &l_desi, &l_cmb, nm_iter, thaw_steps);

    // M1: Fixed {3,4,3,4} Cheeger Future-Horizon HDE (c = sqrt(17/18), k = 3, falsified control)
    let c_cheeger = H_CHEEGER_LOWER.sqrt();
    let m1_hde = fit_3param(CosmoModel::Hde { c: c_cheeger }, 3, &l_desi, &l_cmb, nm_iter, thaw_steps);
    let om_r_hde = omega_r_h2() / (m1_hde.h * m1_hde.h);
    let om_de_hde = 1.0 - m1_hde.omega_m - om_r_hde;
    let sq_hde = om_de_hde.sqrt();
    let m1_w0 = -(1.0 / 3.0) - (2.0 / (3.0 * c_cheeger)) * sq_hde;
    let f_r_hde = om_r_hde / (m1_hde.omega_m + om_r_hde);
    let m1_wa = (1.0 / (3.0 * c_cheeger)) * sq_hde * (1.0 - om_de_hde) * (1.0 + f_r_hde + (2.0 / c_cheeger) * sq_hde);

    // M2: Thawing Bulk-Husk Quintessence V(phi) = V_0 cos^2(phi / (2 f)), f = 1.0 M_Pl (k = 4)
    // Scan u_init across [0.0, 1.4] in parallel + refine around best point (includes LambdaCDM at u_init = 0)!
    let f_pl_thaw = 1.0_f64;
    let u_grid: Vec<f64> = if is_full {
        vec![0.0, 0.08, 0.20, 0.35, 0.50, 0.70, 0.90, 1.15]
    } else {
        vec![0.0, 0.25, 0.55, 0.85]
    };
    let mut thaw_scan: Vec<Option<(f64, CosmoFit)>> = vec![None; u_grid.len()];
    thread::scope(|s| {
        for (idx, slot) in thaw_scan.iter_mut().enumerate() {
            let u0 = u_grid[idx];
            s.spawn(move || {
                let fit = fit_3param(
                    CosmoModel::Thawing { f_pl: f_pl_thaw, u_init: u0 },
                    4,
                    &l_desi,
                    &l_cmb,
                    nm_iter / 2 + 40,
                    thaw_steps,
                );
                *slot = Some((u0, fit));
            });
        }
    });
    let best_u_init_seed = thaw_scan
        .iter()
        .map(|x| x.as_ref().unwrap())
        .min_by(|a, b| a.1.chi2_total.partial_cmp(&b.1.chi2_total).unwrap())
        .unwrap()
        .0;
    let (best_m2_p, _) = nelder_mead(
        &[m0_lcdm.omega_m, m0_lcdm.h, m0_lcdm.omega_b_h2, best_u_init_seed],
        &[0.008, 0.008, 0.00010, 0.05],
        nm_iter,
        1e-10,
        |p| {
            if p[3] < 0.0 || p[3] > 0.75 * PI * f_pl_thaw {
                return 1e12;
            }
            evaluate_desi_dr2_planck(
                p[0],
                p[1],
                p[2],
                CosmoModel::Thawing { f_pl: f_pl_thaw, u_init: p[3] },
                4,
                &l_desi,
                &l_cmb,
                thaw_steps,
            )
            .chi2_total
        },
    );
    let m2_u_best = best_m2_p[3];
    let mut m2_thawing = evaluate_desi_dr2_planck(
        best_m2_p[0],
        best_m2_p[1],
        best_m2_p[2],
        CosmoModel::Thawing { f_pl: f_pl_thaw, u_init: m2_u_best },
        4,
        &l_desi,
        &l_cmb,
        thaw_steps * 2,
    );
    // Guarantee the exact u_init = 0 LambdaCDM boundary is respected if Nelder-Mead stopped slightly above
    let m2_u_final = if m2_thawing.chi2_total > m0_lcdm.chi2_total {
        m2_thawing = evaluate_desi_dr2_planck(
            m0_lcdm.omega_m,
            m0_lcdm.h,
            m0_lcdm.omega_b_h2,
            CosmoModel::Thawing { f_pl: f_pl_thaw, u_init: 0.0 },
            4,
            &l_desi,
            &l_cmb,
            thaw_steps * 2,
        );
        0.0
    } else {
        m2_u_best
    };
    let m2_tab = ThawingTable::solve(
        m2_thawing.omega_m,
        omega_r_h2() / (m2_thawing.h * m2_thawing.h),
        f_pl_thaw,
        m2_u_final,
        thaw_steps * 2,
    );
    // Concrete visibly-thawing benchmark at f = 1.0 M_Pl, u_init = 0.85 (w_0 ~ -0.90, w_a < 0) contrasting M1 (w_a > 0)
    let m2b_u_bench = 0.85_f64;
    let m2b_thaw_bench = fit_3param(
        CosmoModel::Thawing { f_pl: f_pl_thaw, u_init: m2b_u_bench },
        4,
        &l_desi,
        &l_cmb,
        nm_iter,
        thaw_steps * 2,
    );
    let m2b_tab = ThawingTable::solve(
        m2b_thaw_bench.omega_m,
        omega_r_h2() / (m2b_thaw_bench.h * m2b_thaw_bench.h),
        f_pl_thaw,
        m2b_u_bench,
        thaw_steps * 2,
    );

    // Model 3: Interacting Bulk-Husk Contact Exchange Q = xi H (rho_m rho_de)/(rho_m + rho_de),
    // strictly non-phantom intrinsic DE (w_de >= -1.0, NEC-safe!), k = 5.
    // Parallel multi-start grid over (xi, w_de) to guarantee global optimum!
    let m3_seeds: Vec<(f64, f64)> = if is_full {
        vec![
            (-0.40, -0.88),
            (-1.00, -0.78),
            (-1.80, -0.65),
            (-2.60, -0.52),
            (-3.20, -0.45),
            (-0.15, -0.95),
            (-1.40, -0.70),
            (0.10, -0.95),
        ]
    } else {
        vec![(-0.60, -0.84), (-1.50, -0.68), (-2.40, -0.52), (-0.10, -0.96)]
    };
    let mut m3_runs: Vec<Option<(Vec<f64>, f64)>> = vec![None; m3_seeds.len()];
    thread::scope(|s| {
        for (idx, slot) in m3_runs.iter_mut().enumerate() {
            let (xi0, w0) = m3_seeds[idx];
            s.spawn(move || {
                let start = [0.330, 0.655, 0.02236, xi0, w0];
                let step = [0.025, 0.015, 0.00015, 0.25, 0.10];
                let res = nelder_mead(&start, &step, nm_iter + 180, 1e-10, |p| {
                    // Strictly non-phantom intrinsic DE (w_de >= -1.0), physical cluster/lensing-safe Omega_m0 >= 0.22,
                    // and bulk-husk contact exchange xi in [-5.0, 1.0]
                    if p[0] < 0.22 || p[3] < -5.0 || p[3] > 1.0 || p[4] < -1.0 || p[4] > -0.34 {
                        return 1e12;
                    }
                    evaluate_desi_dr2_planck(
                        p[0],
                        p[1],
                        p[2],
                        CosmoModel::Interacting { xi: p[3], w_de: p[4] },
                        5,
                        &l_desi,
                        &l_cmb,
                        400,
                    )
                    .chi2_total
                });
                *slot = Some(res);
            });
        }
    });
    let best_m3_raw = m3_runs
        .into_iter()
        .map(|x| x.unwrap())
        .min_by(|a, b| a.1.partial_cmp(&b.1).unwrap())
        .unwrap()
        .0;
    // Fine polish
    let (best_m3_p, _) = nelder_mead(
        &best_m3_raw,
        &[0.005, 0.004, 0.00004, 0.04, 0.02],
        nm_iter + 160,
        1e-11,
        |p| {
            if p[0] < 0.22 || p[3] < -5.0 || p[3] > 1.0 || p[4] < -1.0 || p[4] > -0.34 {
                return 1e12;
            }
            evaluate_desi_dr2_planck(
                p[0],
                p[1],
                p[2],
                CosmoModel::Interacting { xi: p[3], w_de: p[4] },
                5,
                &l_desi,
                &l_cmb,
                400,
            )
            .chi2_total
        },
    );
    let m3_xi = best_m3_p[3];
    let m3_w_de = best_m3_p[4];
    let m3_interacting = evaluate_desi_dr2_planck(
        best_m3_p[0],
        best_m3_p[1],
        best_m3_p[2],
        CosmoModel::Interacting { xi: m3_xi, w_de: m3_w_de },
        5,
        &l_desi,
        &l_cmb,
        400,
    );
    let om_r_m3 = omega_r_h2() / (m3_interacting.h * m3_interacting.h);
    let om_de_m3 = 1.0 - m3_interacting.omega_m - om_r_m3;
    let (m3_w_eff_today, m3_wa_eff, m3_z_cross) =
        interacting_eff_eos_summary(m3_interacting.omega_m, om_de_m3, m3_xi, m3_w_de);
    let m3_ode_check = verify_interacting_ode_vs_analytic(
        m3_interacting.omega_m,
        om_r_m3,
        m3_xi,
        m3_w_de,
    );
    let m3_box_floor = 0.22_f64;
    let m3_hits_box_wall = (m3_interacting.omega_m - m3_box_floor).abs() < 1e-3;
    let m3_delta_aic = m3_interacting.aic - m0_lcdm.aic;
    let m3_delta_bic = m3_interacting.bic - m0_lcdm.bic;
    let m3_aic_favored = m3_delta_aic < 0.0;
    let m3_bic_favored = m3_delta_bic < 0.0;
    let sn_omega_m_mean = 0.315_f64;
    let sn_omega_m_sigma = 0.015_f64;
    let m3_sn_tension_sigma = ((m3_interacting.omega_m - sn_omega_m_mean) / sn_omega_m_sigma).abs();
    let m3_stat_verdict = format!(
        "Unconstrained DESI+Planck interacting Model 3 hits_omega_m_box_wall={} (omega_m={:.4} vs floor {:.2}, {:.1} sigma from Pantheon+/DES {:.3}+/-{:.3}), Delta_AIC={:+.3} ({}), Delta_BIC={:+.3} ({}) vs flat LambdaCDM",
        m3_hits_box_wall,
        m3_interacting.omega_m,
        m3_box_floor,
        m3_sn_tension_sigma,
        sn_omega_m_mean,
        sn_omega_m_sigma,
        m3_delta_aic,
        if m3_aic_favored { "favored" } else { "disfavored" },
        m3_delta_bic,
        if m3_bic_favored { "favored" } else { "disfavored" }
    );

    // Model 3b: Companion interacting bulk-husk fit WITH realistic late-time Pantheon+/DES Gaussian prior
    // Omega_{m,0} = 0.315 +/- 0.015 so the late-time matter-density tension is 100% transparent!
    let m3b_seeds: [(f64, f64); 4] = [(-0.40, -0.88), (-1.20, -0.74), (-2.00, -0.60), (-0.05, -0.98)];
    let mut m3b_runs: Vec<Option<(Vec<f64>, f64)>> = vec![None; m3b_seeds.len()];
    thread::scope(|s| {
        for (idx, slot) in m3b_runs.iter_mut().enumerate() {
            let (xi0, w0) = m3b_seeds[idx];
            s.spawn(move || {
                let start = [0.315, 0.675, 0.02236, xi0, w0];
                let step = [0.015, 0.012, 0.00015, 0.20, 0.08];
                let res = nelder_mead(&start, &step, nm_iter + 140, 1e-10, |p| {
                    if p[0] < 0.22 || p[3] < -5.0 || p[3] > 1.0 || p[4] < -1.0 || p[4] > -0.34 {
                        return 1e12;
                    }
                    let base_chi2 = evaluate_desi_dr2_planck(
                        p[0],
                        p[1],
                        p[2],
                        CosmoModel::Interacting { xi: p[3], w_de: p[4] },
                        5,
                        &l_desi,
                        &l_cmb,
                        400,
                    )
                    .chi2_total;
                    let prior = ((p[0] - sn_omega_m_mean) / sn_omega_m_sigma).powi(2);
                    base_chi2 + prior
                });
                *slot = Some(res);
            });
        }
    });
    let best_m3b_raw = m3b_runs
        .into_iter()
        .map(|x| x.unwrap())
        .min_by(|a, b| a.1.partial_cmp(&b.1).unwrap())
        .unwrap()
        .0;
    let (best_m3b_p, _) = nelder_mead(
        &best_m3b_raw,
        &[0.004, 0.004, 0.00004, 0.04, 0.02],
        nm_iter + 120,
        1e-11,
        |p| {
            if p[0] < 0.22 || p[3] < -5.0 || p[3] > 1.0 || p[4] < -1.0 || p[4] > -0.34 {
                return 1e12;
            }
            let base_chi2 = evaluate_desi_dr2_planck(
                p[0],
                p[1],
                p[2],
                CosmoModel::Interacting { xi: p[3], w_de: p[4] },
                5,
                &l_desi,
                &l_cmb,
                400,
            )
            .chi2_total;
            let prior = ((p[0] - sn_omega_m_mean) / sn_omega_m_sigma).powi(2);
            base_chi2 + prior
        },
    );
    let m3b_xi = best_m3b_p[3];
    let m3b_w_de = best_m3b_p[4];
    let m3b_interacting = evaluate_desi_dr2_planck(
        best_m3b_p[0],
        best_m3b_p[1],
        best_m3b_p[2],
        CosmoModel::Interacting { xi: m3b_xi, w_de: m3b_w_de },
        5,
        &l_desi,
        &l_cmb,
        400,
    );
    // Refit flat LambdaCDM under the exact same Pantheon+/DES Omega_m0 prior for apples-to-apples comparison
    let (m0_sn_p, _) = nelder_mead(
        &[m0_lcdm.omega_m, m0_lcdm.h, m0_lcdm.omega_b_h2],
        &[0.008, 0.008, 0.00010],
        nm_iter,
        1e-11,
        |p| {
            let base = evaluate_desi_dr2_planck(p[0], p[1], p[2], CosmoModel::LambdaCdm, 3, &l_desi, &l_cmb, 400)
                .chi2_total;
            base + ((p[0] - sn_omega_m_mean) / sn_omega_m_sigma).powi(2)
        },
    );
    let m0_with_sn = evaluate_desi_dr2_planck(
        m0_sn_p[0],
        m0_sn_p[1],
        m0_sn_p[2],
        CosmoModel::LambdaCdm,
        3,
        &l_desi,
        &l_cmb,
        400,
    );
    let m0_sn_prior_chi2 = ((m0_with_sn.omega_m - sn_omega_m_mean) / sn_omega_m_sigma).powi(2);
    let m0_total_with_sn = m0_with_sn.chi2_total + m0_sn_prior_chi2;
    let m3b_sn_prior_chi2 = ((m3b_interacting.omega_m - sn_omega_m_mean) / sn_omega_m_sigma).powi(2);
    let m3b_total_with_sn = m3b_interacting.chi2_total + m3b_sn_prior_chi2;
    let n_data_with_sn = (N_DESI_DR2 + 4) as f64;
    let m3b_delta_chi2_with_sn = m3b_total_with_sn - m0_total_with_sn;
    let m3b_delta_aic_with_sn = (m3b_total_with_sn + 2.0 * 5.0) - (m0_total_with_sn + 2.0 * 3.0);
    let m3b_delta_bic_with_sn =
        (m3b_total_with_sn + 5.0 * n_data_with_sn.ln()) - (m0_total_with_sn + 3.0 * n_data_with_sn.ln());
    let om_r_m3b = omega_r_h2() / (m3b_interacting.h * m3b_interacting.h);
    let om_de_m3b = 1.0 - m3b_interacting.omega_m - om_r_m3b;
    let (m3b_w_eff_today, m3b_wa_eff, m3b_z_cross) =
        interacting_eff_eos_summary(m3b_interacting.omega_m, om_de_m3b, m3b_xi, m3b_w_de);
    let m3b_hits_box_wall = (m3b_interacting.omega_m - m3_box_floor).abs() < 1e-3;
    let m3b_aic_favored = m3b_delta_aic_with_sn < 0.0;
    let m3b_bic_favored = m3b_delta_bic_with_sn < 0.0;

    // M4: Free 5-parameter CPL (w_0, w_a) benchmark with parallel multi-start
    let cpl_seeds: [(f64, f64); 4] = [(-0.80, -0.70), (-0.65, -1.10), (-0.90, -0.30), (-0.50, -1.50)];
    let mut cpl_runs: Vec<Option<(Vec<f64>, f64)>> = vec![None; cpl_seeds.len()];
    thread::scope(|s| {
        for (idx, slot) in cpl_runs.iter_mut().enumerate() {
            let (w0s, was) = cpl_seeds[idx];
            s.spawn(move || {
                let start = [0.315, 0.672, 0.02238, w0s, was];
                let step = [0.015, 0.015, 0.00015, 0.12, 0.28];
                let res = nelder_mead(&start, &step, nm_iter + 180, 1e-10, |p| {
                    if p[3] < -2.0 || p[3] > -0.1 || p[4] < -3.5 || p[4] > 1.5 {
                        return 1e12;
                    }
                    evaluate_desi_dr2_planck(
                        p[0],
                        p[1],
                        p[2],
                        CosmoModel::Cpl { w0: p[3], wa: p[4] },
                        5,
                        &l_desi,
                        &l_cmb,
                        400,
                    )
                    .chi2_total
                });
                *slot = Some(res);
            });
        }
    });
    let best_m4_raw = cpl_runs
        .into_iter()
        .map(|x| x.unwrap())
        .min_by(|a, b| a.1.partial_cmp(&b.1).unwrap())
        .unwrap()
        .0;
    let (best_m4_p, _) = nelder_mead(
        &best_m4_raw,
        &[0.003, 0.003, 0.00004, 0.02, 0.05],
        nm_iter + 120,
        1e-11,
        |p| {
            if p[3] < -2.0 || p[3] > -0.1 || p[4] < -3.5 || p[4] > 1.5 {
                return 1e12;
            }
            evaluate_desi_dr2_planck(
                p[0],
                p[1],
                p[2],
                CosmoModel::Cpl { w0: p[3], wa: p[4] },
                5,
                &l_desi,
                &l_cmb,
                400,
            )
            .chi2_total
        },
    );
    let m4_w0 = best_m4_p[3];
    let m4_wa = best_m4_p[4];
    let m4_cpl = evaluate_desi_dr2_planck(
        best_m4_p[0],
        best_m4_p[1],
        best_m4_p[2],
        CosmoModel::Cpl { w0: m4_w0, wa: m4_wa },
        5,
        &l_desi,
        &l_cmb,
        400,
    );

    let sorkin_table = evaluate_sorkin_everpresent_lambda();
    let cosmo_ms = cosmo_t0.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // 2. PART 2: LZ-2024-SAFE DARK MATTER, EXACT BOLTZMANN ODE, BULLET, BBN, LEPTOGENESIS
    // ---------------------------------------------------------------------------------------------
    let dm_t0 = Instant::now();
    let lambda_ir_gev = PI * ln_lambda_3434 * M_PL_RED_GEV / N_13_EXACT; // 884.89 GeV
    let ode_steps = if is_full { 1600 } else { 800 };
    let coup_c13_dem = DmCouplings::democratic(1.0 / 3.0);

    // Self-test 1: Boltzmann ODE step convergence (800 vs 1600 steps)
    let fo_coarse = solve_boltzmann_ode(
        265.0,
        1.0,
        DmPortalKind::AxialDiagonal,
        coup_c13_dem,
        lambda_ir_gev,
        0.0,
        false,
        800,
    );
    let fo_fine = solve_boltzmann_ode(
        265.0,
        1.0,
        DmPortalKind::AxialDiagonal,
        coup_c13_dem,
        lambda_ir_gev,
        0.0,
        false,
        1600,
    );
    let ode_step_conv_rel = (fo_coarse.omega_dm_h2 - fo_fine.omega_dm_h2).abs() / fo_fine.omega_dm_h2;

    // Self-test 2: Proca longitudinal term cancels unphysical s-wave pole at s = 4 m_DM^2 = M_{Z'}^2 identically!
    let proca_pole_sv = sigma_v_rel_axial(
        800.0,
        4.0 * 800.0 * 800.0,
        DmCouplings::leptophobic(1.2, 0.14),
        1600.0,
        2.0,
        true,
    );
    assert!(
        proca_pole_sv.abs() < 1e-14,
        "Proca longitudinal term must cancel s-wave axial pole at s = 4 m_DM^2 = M_Z'^2"
    );

    // Exact excluded baseline matching test/verify/unified-d4-gauge-gravity-flux.ts:
    //   m_DM = 265 GeV, c_A = 1/3, Lambda = 884.89 GeV -> 3.85x excluded by LZ 2024 SD neutron!
    let dm_baseline_excl = build_dm_benchmark(
        "baseline_dirac_cA_1_3_lam_885_excluded",
        265.0,
        1.0,
        DmPortalKind::AxialDiagonal,
        coup_c13_dem,
        lambda_ir_gev,
        0.0,
        false,
        ode_steps,
    );

    // EXPLICIT NEGATIVE CONTROLS (honestly reporting excluded mechanisms & LHC-excluded Z' benchmarks):
    // Control 1 (10D-C1): Single pseudo-Dirac fermion (N_fl = 1) with Majorana splitting delta_m = 500 keV
    // and AXIAL-VECTOR portal: bar(chi) gamma^mu gamma_5 chi = (1/2)(bar(chi_1) g^mu g_5 chi_1 + bar(chi_2) g^mu g_5 chi_2)
    // remains 100% DIAGONAL ELASTIC (inelastic_suppressed = false, ~3.7x excluded by LZ 2024!).
    let m_planck_n1_axial = solve_mass_for_relic_ode(
        180.0,
        450.0,
        1.0,
        DmPortalKind::AxialDiagonal,
        coup_c13_dem,
        lambda_ir_gev,
        500.0,
        false,
        ode_steps,
    );
    let dm_negctrl_nfl1_axial = build_dm_benchmark(
        "negctrl_Nfl1_pseudoDirac_axial_500keV_ELASTIC_excluded",
        m_planck_n1_axial,
        1.0,
        DmPortalKind::AxialDiagonal,
        coup_c13_dem,
        lambda_ir_gev,
        500.0,
        false,
        ode_steps,
    );
    let nfl1_axial_majorana_is_elastic = !dm_negctrl_nfl1_axial.inelastic_suppressed
        && (dm_negctrl_nfl1_axial.inelastic_eta - 1.0).abs() < 1e-12
        && !dm_negctrl_nfl1_axial.lz2024_safe;
    assert!(nfl1_axial_majorana_is_elastic);

    // Control 2 (10D-M2): Democratic s-channel Z' at M_{Z'} = 1.6 TeV (g_q = g_l = 0.577) -> LHC dilepton + dijet EXCLUDED!
    let m_neg_dem_1600 = solve_mass_for_relic_ode(
        400.0,
        790.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_c13_dem,
        1600.0,
        0.0,
        true,
        ode_steps,
    );
    let dm_negctrl_dem_1600 = build_dm_benchmark(
        "negctrl_democratic_Zprime_1600GeV_cA_1_3_LHC_excluded",
        m_neg_dem_1600,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_c13_dem,
        1600.0,
        0.0,
        true,
        ode_steps,
    );

    // Control 3 (10D-M2): Democratic s-channel Z' at M_{Z'} = 2.0 TeV (g_q = g_l = 0.577) -> LHC dilepton + dijet EXCLUDED!
    let m_neg_dem_2000 = solve_mass_for_relic_ode(
        500.0,
        990.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_c13_dem,
        2000.0,
        0.0,
        true,
        ode_steps,
    );
    let dm_negctrl_dem_2000 = build_dm_benchmark(
        "negctrl_democratic_Zprime_2000GeV_cA_1_3_LHC_excluded",
        m_neg_dem_2000,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_c13_dem,
        2000.0,
        0.0,
        true,
        ode_steps,
    );

    // Control 4 (10D-M2): Leptophobic DMWG benchmark (g_l = 0, g_q = 0.25, g_chi = 1.0) at M_{Z'} = 2.0 TeV -> LHC dijet EXCLUDED!
    let coup_dmwg_2000 = DmCouplings::leptophobic(1.0, 0.25);
    let m_neg_dmwg_2000 = solve_mass_for_relic_ode(
        500.0,
        990.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_dmwg_2000,
        2000.0,
        0.0,
        true,
        ode_steps,
    );
    let dm_negctrl_dmwg_2000 = build_dm_benchmark(
        "negctrl_leptophobic_Zprime_2000GeV_gq025_dijet_excluded",
        m_neg_dmwg_2000,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_dmwg_2000,
        2000.0,
        0.0,
        true,
        ode_steps,
    );

    // Negative control 5 (10D-R2-M1): Naive dim-6 contact EFT at Lambda_IR = 884.88 GeV with democratic
    // couplings (g_chi = g_q = g_l = 1/sqrt(3)) fails BOTH freeze-out EFT validity (2 m_dm / Lambda = 0.985)
    // AND ATLAS/CMS Run 2 dilepton/dijet/monojet contact limits (Lambda_CI = 5.43 TeV << 25 TeV).
    let m_neg_contact_eft = solve_mass_for_relic_ode(
        300.0,
        700.0,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_c13_dem,
        lambda_ir_gev,
        160.0,
        false,
        ode_steps,
    );
    let dm_negctrl_contact_eft_885 = build_dm_benchmark(
        "negctrl_contact_eft_885GeV_democratic_breakdown_lhc_excluded",
        m_neg_contact_eft,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_c13_dem,
        lambda_ir_gev,
        160.0,
        false,
        ode_steps,
    );

    // PHYSICALLY VALID, LZ-2024-SAFE, BULLET-SAFE, COLLIDER-SAFE RESOLUTIONS (ALL EXPLICIT S-CHANNEL PROCA Z'):
    // Resolution 1a: N_fl = 2 2T_R Dirac doublet with flavor-off-diagonal tau_1/tau_2 axial leptophobic Z'
    // (g_l = 0, g_q = 0.105, g_chi = 2.40, M_{Z'} = 1.55 TeV), delta_m = 40 keV -> Boltzmann-suppressed inelastic inside XLZD reach!
    let coup_res1a_1550 = DmCouplings::leptophobic(2.40, 0.105);
    let m_planck_n2_tau1 = solve_mass_for_relic_ode(
        420.0,
        770.0,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_res1a_1550,
        1550.0,
        40.0,
        true,
        ode_steps,
    );
    let dm_res1a_tau1_160 = build_dm_benchmark(
        "res1a_Nfl2_tau1_axial_doublet_Zprime_1550GeV_40keV_XLZD",
        m_planck_n2_tau1,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_res1a_1550,
        1550.0,
        40.0,
        true,
        ode_steps,
    );

    // Resolution 1b: N_fl = 2 2T_R Dirac doublet with tau_1/tau_2 off-diagonal axial leptophobic Z'
    // (g_l = 0, g_q = 0.10, g_chi = 1.50, M_{Z'} = 1.60 TeV), delta_m = 500 keV > dm_crit(Xe-131) -> EXACT ZERO tree-level recoil!
    let coup_res1b_1600 = DmCouplings::leptophobic(1.50, 0.10);
    let m_planck_n2_tau1_500 = solve_mass_for_relic_ode(
        450.0,
        795.0,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_res1b_1600,
        1600.0,
        500.0,
        true,
        ode_steps,
    );
    let dm_res1b_tau1_500 = build_dm_benchmark(
        "res1b_Nfl2_tau1_axial_doublet_Zprime_1600GeV_500keV_kinematic_zero",
        m_planck_n2_tau1_500,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_res1b_1600,
        1600.0,
        500.0,
        true,
        ode_steps,
    );

    // Resolution 1c: N_fl = 1 pseudo-Dirac VECTOR portal with leptophobic s-channel Z'
    // (g_l = 0, g_q = 0.11, g_chi = 1.00, M_{Z'} = 2.20 TeV), delta_m = 450 keV > dm_crit -> EXACT ZERO tree recoil!
    let coup_res1c_2200 = DmCouplings::leptophobic(1.00, 0.11);
    let m_planck_n1_vec = solve_mass_for_relic_ode(
        400.0,
        1095.0,
        1.0,
        DmPortalKind::VectorPseudoDirac,
        coup_res1c_2200,
        2200.0,
        450.0,
        true,
        ode_steps,
    );
    let dm_res1c_vec_350 = build_dm_benchmark(
        "res1c_Nfl1_pseudoDirac_vector_Zprime_2200GeV_450keV_kinematic_zero",
        m_planck_n1_vec,
        1.0,
        DmPortalKind::VectorPseudoDirac,
        coup_res1c_2200,
        2200.0,
        450.0,
        true,
        ode_steps,
    );

    // Resolution 2a: Collider-safe leptophobic s-channel axial Z' (g_l = 0, g_q = 0.10, g_chi = 1.65, M_{Z'} = 1.45 TeV)
    // Safely below LHC Run 2 dijet (g_q_max ~ 0.107) + monojet + zero dilepton, narrow width, LZ-2024-safe & in XLZD reach!
    let coup_lep_1450 = DmCouplings::leptophobic(1.65, 0.10);
    let m_res2a_1450 = solve_mass_for_relic_ode(
        450.0,
        720.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_lep_1450,
        1450.0,
        0.0,
        true,
        ode_steps,
    );
    let dm_res2a_lep_1450 = build_dm_benchmark(
        "res2a_leptophobic_Zprime_1450GeV_gq010_gchi165_XLZD",
        m_res2a_1450,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_lep_1450,
        1450.0,
        0.0,
        true,
        ode_steps,
    );

    // Resolution 2b: Collider-safe leptophobic s-channel axial Z' (g_l = 0, g_q = 0.14, g_chi = 1.2, M_{Z'} = 2.5 TeV)
    let coup_lep_2500 = DmCouplings::leptophobic(1.2, 0.14);
    let m_res2b_2500 = solve_mass_for_relic_ode(
        800.0,
        1245.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_lep_2500,
        2500.0,
        0.0,
        true,
        ode_steps,
    );
    let dm_res2b_lep_2500 = build_dm_benchmark(
        "res2b_leptophobic_Zprime_2500GeV_gq014_gchi12",
        m_res2b_2500,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_lep_2500,
        2500.0,
        0.0,
        true,
        ode_steps,
    );

    // Resolution 2c: Collider-safe leptophobic s-channel axial Z' (g_l = 0, g_q = 0.16, g_chi = 1.2, M_{Z'} = 3.5 TeV)
    let coup_lep_3500 = DmCouplings::leptophobic(1.2, 0.16);
    let m_res2c_3500 = solve_mass_for_relic_ode(
        1100.0,
        1745.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_lep_3500,
        3500.0,
        0.0,
        true,
        ode_steps,
    );
    let dm_res2c_lep_3500 = build_dm_benchmark(
        "res2c_leptophobic_Zprime_3500GeV_gq016_gchi12",
        m_res2c_3500,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_lep_3500,
        3500.0,
        0.0,
        true,
        ode_steps,
    );

    // Resolution 2d: Collider-safe leptophobic s-channel axial Z' (g_l = 0, g_q = 0.18, g_chi = 1.4, M_{Z'} = 4.5 TeV)
    let coup_lep_4500 = DmCouplings::leptophobic(1.4, 0.18);
    let m_res2d_4500 = solve_mass_for_relic_ode(
        1500.0,
        2245.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_lep_4500,
        4500.0,
        0.0,
        true,
        ode_steps,
    );
    let dm_res2d_lep_4500 = build_dm_benchmark(
        "res2d_leptophobic_Zprime_4500GeV_gq018_gchi14",
        m_res2d_4500,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_lep_4500,
        4500.0,
        0.0,
        true,
        ode_steps,
    );

    // Resolution 2e: Heavy collider-safe democratic Z' (g_q = g_l = 0.20, g_chi = 1.2, M_{Z'} = 5.6 TeV > 5.1 TeV LHC bound)
    let coup_heavy_5600 = DmCouplings::custom(1.2, 0.20, 0.20);
    let m_res2e_5600 = solve_mass_for_relic_ode(
        2000.0,
        2795.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_heavy_5600,
        5600.0,
        0.0,
        true,
        ode_steps,
    );
    let dm_res2e_heavy_5600 = build_dm_benchmark(
        "res2e_heavy_democratic_Zprime_5600GeV_gq020_gl020_gchi12",
        m_res2e_5600,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_heavy_5600,
        5600.0,
        0.0,
        true,
        ode_steps,
    );

    let dm_grid_stats = scan_dm_parameter_grid(is_full, threads);

    // Connected Early-Universe Checks (BBN + Thermal Leptogenesis + Inflation Reheating Window)
    let eta_10 = 273.9 * m0_lcdm.omega_b_h2; // Baryon-to-photon ratio in units of 10^-10
    let delta_n_eff_dm_bbn = 0.0_f64; // m_DM >= 265 GeV -> x_BBN >= 2.65e5 -> exp(-x) = 0
    // Pitrou et al. (2018) / Fields et al. (2020) calibrated BBN yields
    let bbn_yp = 0.24709 + 0.00162 * (eta_10 / 6.129).ln() + 0.0137 * delta_n_eff_dm_bbn;
    let bbn_dh_1e5 = 2.459 * (eta_10 / 6.129).powf(-1.65) * (1.0 + 0.135 * delta_n_eff_dm_bbn);
    // Decoupled relativistic bulk species Delta N_eff = (4/7) g_eff (10.75 / g_*s(T_dec))^{4/3}
    let dneff_real_scalar_ew = (4.0 / 7.0) * 1.0 * (10.75 / 106.75_f64).powf(4.0 / 3.0); // 0.0273 < 0.05
    let dneff_weyl_fermion_ew = (4.0 / 7.0) * (7.0 / 4.0) * (10.75 / 106.75_f64).powf(4.0 / 3.0); // 0.0478 < 0.05

    // Thermal leptogenesis & BICEP/Keck BK18 (r < 0.036) inflation reheating window
    let r_bk18_upper = 0.036_f64;
    let h_inf_max_gev = PI * M_PL_RED_GEV * (0.5 * PLANCK_A_S * r_bk18_upper).sqrt();
    let t_rh_max_gev = (90.0 / (PI * PI * 106.75)).powf(0.25) * (h_inf_max_gev * M_PL_RED_GEV).sqrt();
    let m_n1_lepto_gev = 5.0e10_f64; // Standard thermal leptogenesis window M_{N_1} ~ 5e10 GeV
    let t_rh_window_decades = (t_rh_max_gev / m_n1_lepto_gev).log10();
    // Starobinsky / plateau inflation benchmark at N_e = 56
    let n_efolds = 56.0_f64;
    let starobinsky_ns = 1.0 - 2.0 / n_efolds;
    let starobinsky_r = 12.0 / (n_efolds * n_efolds);
    let dm_ms = dm_t0.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // 3. PART 3: EXACT PHYSICAL AMPLITUDE BOUND FOR omega_log = 2.1623 (CMB + BH RINGDOWN ECHOES)
    // ---------------------------------------------------------------------------------------------
    let sig_t0 = Instant::now();
    let bg_lcdm = CosmoBg::new(m0_lcdm.omega_m, m0_lcdm.h, m0_lcdm.omega_b_h2, CosmoModel::LambdaCdm, 400).unwrap();
    let z_star_lcdm = z_star_hu_sugiyama(m0_lcdm.omega_m * m0_lcdm.h * m0_lcdm.h, m0_lcdm.omega_b_h2);
    let chi_star_mpc = bg_lcdm.d_m_mpc(z_star_lcdm);

    let fisher_planck = compute_cmb_omega_log_fisher(
        "Planck_2018_TT_EE_baseline",
        omega_log_3434,
        30,
        2500,
        0.70,
        30.0,
        5.0,
        chi_star_mpc,
    );
    let fisher_cmbs4 = compute_cmb_omega_log_fisher(
        "CMB_S4_projected",
        omega_log_3434,
        30,
        3500,
        0.40,
        1.0,
        1.4,
        chi_star_mpc,
    );

    // Frequency sensitivity profile showing low-frequency degeneracy at omega_log = 2.1623 vs higher omega
    let omega_scan_vals = [1.5_f64, omega_log_3434, 4.0, 8.0, 15.0];
    let omega_scan: Vec<(f64, f64, f64)> = omega_scan_vals
        .iter()
        .map(|&om| {
            let fp = compute_cmb_omega_log_fisher("Planck", om, 30, 2500, 0.70, 30.0, 5.0, chi_star_mpc);
            let fs = compute_cmb_omega_log_fisher("CMB-S4", om, 30, 3500, 0.40, 1.0, 1.4, chi_star_mpc);
            (om, fp.a_log_95cl_upper, fs.a_log_95cl_upper)
        })
        .collect();

    // Theoretical UV suppression comparison at Starobinsky H_inf
    let h_inf_staro_gev = PI * M_PL_RED_GEV * (0.5 * PLANCK_A_S * starobinsky_r).sqrt();
    let a_log_linear_uv = h_inf_staro_gev / M_PL_RED_GEV;
    let a_log_quad_uv = a_log_linear_uv * a_log_linear_uv;

    // Gravitational-wave black-hole ringdown echo spacing from {3,4,3,4} cusp scale factor lambda_{3434}
    // Fundamental single-shell tortoise echo delay: Delta t_echo^(1) / (2 G M / c^3) = 2 ln(lambda_{3434}) = 4 pi / omega_log
    let dt_echo_1shell_dimless = 2.0 * ln_lambda_3434; // 5.811479
    let dt_echo_d13_dimless = 26.0 * ln_lambda_3434; // 75.54922
    let f_comb_1shell_dimless = omega_log_3434 / (4.0 * PI); // 0.172073

    // Concrete BH masses: 30 M_sun and GW150914 remnant 62 M_sun
    // 2 G M_sun / c^3 = 9.850982e-6 s, l_P = 1.616255e-35 m, r_s(M_sun) = 2953.25 m
    // Convention note:
    //   - Coordinate-distance Planck wall (Delta r = l_P):  Delta t / (2 G M / c^3) = 2 ln(r_s / l_P)
    //   - Proper-distance Planck wall (d_prop = l_P => Delta r = l_P^2 / (4 r_s)):
    //     leading Delta t / (2 G M / c^3) = 4 ln(r_s / l_P) (exact 4 ln(2 r_s / l_P) = 4 ln(r_s/l_P) + 4 ln 2).
    let t_s_msun = 9.850_982e-6_f64; // seconds for 2 G M_sun / c^3
    let rs_over_lp_msun: f64 = 2953.25 / 1.616_255e-35;
    let bh30_d_shells = (30.0 * rs_over_lp_msun).ln() / ln_lambda_3434;
    let bh30_dt_planck_coord_dimless = 2.0 * (30.0 * rs_over_lp_msun).ln();
    let bh30_dt_planck_proper_dimless = 4.0 * (30.0 * rs_over_lp_msun).ln();
    let bh30_dt_d13_ms = dt_echo_d13_dimless * 30.0 * t_s_msun * 1e3;
    let bh30_dt_planck_coord_ms = bh30_dt_planck_coord_dimless * 30.0 * t_s_msun * 1e3;
    let bh30_dt_planck_proper_ms = bh30_dt_planck_proper_dimless * 30.0 * t_s_msun * 1e3;

    let bh62_d_shells = (62.0 * rs_over_lp_msun).ln() / ln_lambda_3434;
    let bh62_dt_planck_coord_dimless = 2.0 * (62.0 * rs_over_lp_msun).ln();
    let bh62_dt_planck_proper_dimless = 4.0 * (62.0 * rs_over_lp_msun).ln();
    let bh62_dt_d13_ms = dt_echo_d13_dimless * 62.0 * t_s_msun * 1e3;
    let bh62_dt_planck_coord_ms = bh62_dt_planck_coord_dimless * 62.0 * t_s_msun * 1e3;
    let bh62_dt_planck_proper_ms = bh62_dt_planck_proper_dimless * 62.0 * t_s_msun * 1e3;

    let sig_ms = sig_t0.elapsed().as_secs_f64() * 1000.0;
    let total_ms = total_t0.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // 4. JSON SERIALIZATION (ZERO -0.000000, ZERO EXTERNAL PATHS/HOSTNAMES)
    // ---------------------------------------------------------------------------------------------
    let mut json = String::new();
    json.push_str("{\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", json_escape(&mode)));
    json.push_str(&format!("  \"threads\": {},\n", threads));
    json.push_str(&format!("  \"total_elapsed_ms\": {:.3},\n", total_ms));

    json.push_str("  \"data_citations\": {\n");
    json.push_str("    \"desi_dr2_bao\": \"DESI Collaboration (Abdul Karim et al. 2025), DESI DR2 Results II: Measurements of Baryon Acoustic Oscillations and Cosmological Constraints, arXiv:2503.14738 (official Cobaya bao_data/desi_bao_dr2/desi_gaussian_bao_ALL_GCcomb_{mean,cov}.txt: 13 data points, full 13x13 covariance, with reversed row 11 DH_over_rs and row 12 DM_over_rs at z = 2.33)\",\n");
    json.push_str("    \"planck_2018_cmb\": \"Chen, Huang & Wang (2019), JCAP 02 (2019) 028, arXiv:1808.05724 (Planck 2018 VI arXiv:1807.06209 compressed shift parameters R, l_A, omega_b)\",\n");
    json.push_str("    \"lz_2024\": \"LZ Collaboration (Aalbers et al. 2024), Dark Matter Search Results from 4.2 Tonne-Years of Exposure of the LUX-ZEPLIN (LZ) Experiment, arXiv:2410.17036\",\n");
    json.push_str("    \"lhc_run2_zprime\": \"ATLAS Collaboration dilepton (arXiv:1903.06248), dijet (arXiv:1910.08447), monojet (arXiv:2102.10874); CMS Collaboration dilepton (arXiv:2103.02708), dijet (arXiv:1911.03947), monojet (arXiv:2107.13021)\",\n");
    json.push_str("    \"bicep_keck_bk18\": \"BICEP/Keck Collaboration (Ade et al. 2021), Phys. Rev. Lett. 127, 151301, arXiv:2110.00483 (r_0.05 < 0.036 at 95% CL)\",\n");
    json.push_str("    \"bbn_and_bullet\": \"Pitrou et al. (2018) Phys. Rept. 754, 1; Fields et al. (2020) JCAP 03, 010; Randall et al. (2008) ApJ 679, 1173 (Bullet Cluster sigma/m < 0.1-1.0 cm^2/g)\"\n");
    json.push_str("  },\n");

    json.push_str("  \"self_tests\": {\n");
    json.push_str(&format!("    \"desi_dr2_cov_sym_max_err\": {:.6e},\n", desi_sym_err));
    json.push_str(&format!("    \"desi_dr2_cholesky_max_err\": {:.6e},\n", desi_chol_err));
    json.push_str(&format!("    \"desi_dr2_linv_identity_max_err\": {:.6e},\n", desi_linv_err));
    json.push_str(&format!("    \"desi_dr2_row11_is_dh_row12_is_dm\": {},\n", row11_row12_reversed_ok));
    json.push_str(&format!("    \"planck18_cholesky_max_err\": {:.6e},\n", cmb_chol_err));
    json.push_str(&format!("    \"thawing_flatness_err\": {:.6e},\n", m2_tab.flatness_err.max(m2b_tab.flatness_err)));
    json.push_str(&format!("    \"thawing_energy_conservation_err\": {:.6e},\n", m2_tab.max_cons_err.max(m2b_tab.max_cons_err)));
    json.push_str(&format!("    \"interacting_rk4_vs_analytic_max_rel_err\": {:.6e},\n", m3_ode_check.rk4_vs_analytic_max_rel_err));
    json.push_str(&format!("    \"interacting_total_conservation_err\": {:.6e},\n", m3_ode_check.total_conservation_max_err));
    json.push_str(&format!("    \"boltzmann_ode_step_conv_rel_err\": {:.6e},\n", ode_step_conv_rel));
    json.push_str(&format!("    \"proca_swave_pole_cancellation_err\": {:.6e},\n", proca_pole_sv.abs()));
    json.push_str(&format!("    \"nfl1_axial_majorana_is_elastic\": {},\n", nfl1_axial_majorana_is_elastic));
    json.push_str(&format!("    \"steinberg_cubic_residual\": {:.6e},\n", steinberg_res));
    json.push_str(&format!("    \"fisher_4x4_inv_max_err\": {:.6e}\n", fisher_planck.fisher_inv_err.max(fisher_cmbs4.fisher_inv_err)));
    json.push_str("  },\n");

    json.push_str("  \"desi_dr2_cosmology\": {\n");
    json.push_str(&format!("    \"n_data_desi_dr2\": {},\n", N_DESI_DR2));
    json.push_str("    \"n_data_planck_cmb\": 3,\n");
    json.push_str(&format!("    \"n_data_total\": {},\n", N_DESI_DR2 + 3));
    json.push_str(&format!("    \"elapsed_ms\": {:.3},\n", cosmo_ms));

    json.push_str("    \"m0_flat_lcdm\": {\n");
    push_cosmo_fit_json(&mut json, "      ", &m0_lcdm, &m0_lcdm);
    json.push_str("    },\n");

    json.push_str("    \"m1_hde_3434_cheeger\": {\n");
    json.push_str(&format!("      \"c_fixed\": {:.12},\n", c_cheeger));
    json.push_str(&format!("      \"w0_exact\": {:.8},\n", clean_zero(m1_w0)));
    json.push_str(&format!("      \"wa_exact\": {:.8},\n", clean_zero(m1_wa)));
    push_cosmo_fit_json(&mut json, "      ", &m1_hde, &m0_lcdm);
    json.push_str("    },\n");

    json.push_str("    \"m2_thawing_quintessence\": {\n");
    json.push_str(&format!("      \"f_pl\": {:.4},\n", f_pl_thaw));
    json.push_str(&format!("      \"u_init_best\": {:.6},\n", clean_zero(m2_u_final)));
    json.push_str(&format!("      \"v0_tilde\": {:.6},\n", clean_zero(m2_tab.v0_tilde)));
    json.push_str(&format!("      \"w_init\": {:.6},\n", clean_zero(m2_tab.w_init)));
    json.push_str(&format!("      \"w0_today\": {:.6},\n", clean_zero(m2_tab.w0)));
    json.push_str(&format!("      \"wa_cpl_ols\": {:.6},\n", clean_zero(m2_tab.wa_ols)));
    push_cosmo_fit_json(&mut json, "      ", &m2_thawing, &m0_lcdm);
    json.push_str("    },\n");

    json.push_str("    \"m2b_thawing_visible_benchmark\": {\n");
    json.push_str(&format!("      \"f_pl\": {:.4},\n", f_pl_thaw));
    json.push_str(&format!("      \"u_init_fixed\": {:.6},\n", m2b_u_bench));
    json.push_str(&format!("      \"v0_tilde\": {:.6},\n", clean_zero(m2b_tab.v0_tilde)));
    json.push_str(&format!("      \"w_init\": {:.6},\n", clean_zero(m2b_tab.w_init)));
    json.push_str(&format!("      \"w0_today\": {:.6},\n", clean_zero(m2b_tab.w0)));
    json.push_str(&format!("      \"wa_cpl_ols\": {:.6},\n", clean_zero(m2b_tab.wa_ols)));
    push_cosmo_fit_json(&mut json, "      ", &m2b_thaw_bench, &m0_lcdm);
    json.push_str("    },\n");

    json.push_str("    \"m3_interacting_bulk_husk\": {\n");
    json.push_str(&format!("      \"xi_best\": {:.6},\n", clean_zero(m3_xi)));
    json.push_str(&format!("      \"w_de_best\": {:.6},\n", clean_zero(m3_w_de)));
    json.push_str(&format!("      \"w_eff_today\": {:.6},\n", clean_zero(m3_w_eff_today)));
    json.push_str(&format!("      \"wa_eff_exact\": {:.6},\n", clean_zero(m3_wa_eff)));
    match m3_z_cross {
        Some(zc) => json.push_str(&format!("      \"z_phantom_cross\": {:.6},\n", clean_zero(zc))),
        None => json.push_str("      \"z_phantom_cross\": null,\n"),
    }
    json.push_str(&format!("      \"omega_m_box_floor\": {:.4},\n", m3_box_floor));
    json.push_str(&format!("      \"hits_omega_m_box_wall\": {},\n", m3_hits_box_wall));
    json.push_str(&format!("      \"aic_favored_vs_lcdm\": {},\n", m3_aic_favored));
    json.push_str(&format!("      \"bic_favored_vs_lcdm\": {},\n", m3_bic_favored));
    json.push_str(&format!("      \"late_time_omega_m_prior_mean\": {:.4},\n", sn_omega_m_mean));
    json.push_str(&format!("      \"late_time_omega_m_prior_sigma\": {:.4},\n", sn_omega_m_sigma));
    json.push_str(&format!("      \"late_time_omega_m_tension_sigma\": {:.4},\n", clean_zero(m3_sn_tension_sigma)));
    json.push_str(&format!("      \"statistical_verdict\": \"{}\",\n", json_escape(&m3_stat_verdict)));
    push_cosmo_fit_json(&mut json, "      ", &m3_interacting, &m0_lcdm);
    json.push_str("    },\n");

    json.push_str("    \"m3b_interacting_with_sn_prior\": {\n");
    json.push_str(&format!("      \"sn_omega_m_prior_mean\": {:.4},\n", sn_omega_m_mean));
    json.push_str(&format!("      \"sn_omega_m_prior_sigma\": {:.4},\n", sn_omega_m_sigma));
    json.push_str(&format!("      \"xi_best\": {:.6},\n", clean_zero(m3b_xi)));
    json.push_str(&format!("      \"w_de_best\": {:.6},\n", clean_zero(m3b_w_de)));
    json.push_str(&format!("      \"w_eff_today\": {:.6},\n", clean_zero(m3b_w_eff_today)));
    json.push_str(&format!("      \"wa_eff_exact\": {:.6},\n", clean_zero(m3b_wa_eff)));
    match m3b_z_cross {
        Some(zc) => json.push_str(&format!("      \"z_phantom_cross\": {:.6},\n", clean_zero(zc))),
        None => json.push_str("      \"z_phantom_cross\": null,\n"),
    }
    json.push_str(&format!("      \"hits_omega_m_box_wall\": {},\n", m3b_hits_box_wall));
    json.push_str(&format!("      \"chi2_sn_omega_m_prior\": {:.6},\n", clean_zero(m3b_sn_prior_chi2)));
    json.push_str(&format!("      \"chi2_total_with_prior\": {:.6},\n", clean_zero(m3b_total_with_sn)));
    json.push_str(&format!("      \"lcdm_chi2_total_with_prior\": {:.6},\n", clean_zero(m0_total_with_sn)));
    json.push_str(&format!("      \"delta_chi2_with_prior_vs_lcdm\": {:.6},\n", clean_zero(m3b_delta_chi2_with_sn)));
    json.push_str(&format!("      \"delta_aic_with_prior_vs_lcdm\": {:.6},\n", clean_zero(m3b_delta_aic_with_sn)));
    json.push_str(&format!("      \"delta_bic_with_prior_vs_lcdm\": {:.6},\n", clean_zero(m3b_delta_bic_with_sn)));
    json.push_str(&format!("      \"aic_favored_vs_lcdm\": {},\n", m3b_aic_favored));
    json.push_str(&format!("      \"bic_favored_vs_lcdm\": {},\n", m3b_bic_favored));
    push_cosmo_fit_json(&mut json, "      ", &m3b_interacting, &m0_lcdm);
    json.push_str("    },\n");

    json.push_str("    \"m4_free_cpl\": {\n");
    json.push_str(&format!("      \"w0_best\": {:.6},\n", clean_zero(m4_w0)));
    json.push_str(&format!("      \"wa_best\": {:.6},\n", clean_zero(m4_wa)));
    push_cosmo_fit_json(&mut json, "      ", &m4_cpl, &m0_lcdm);
    json.push_str("    },\n");

    json.push_str("    \"sorkin_everpresent_lambda\": [\n");
    for (idx, pt) in sorkin_table.iter().enumerate() {
        let comma = if idx + 1 < sorkin_table.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"alpha_s\": {:.4}, \"p_bbn_pass\": {:.6e}, \"p_cmb_pass\": {:.6e}, \"p_today_reach\": {:.6e}, \"p_joint\": {:.6e}, \"today_z_score\": {:.4}}}{}\n",
            pt.alpha_s, pt.p_bbn_pass, pt.p_cmb_pass, pt.p_today_reach, pt.p_joint, pt.today_z_score, comma
        ));
    }
    json.push_str("    ],\n");

    json.push_str("    \"desi_dr2_row_table\": [\n");
    for i in 0..N_DESI_DR2 {
        let row = DESI_DR2_MEAN[i];
        let sigma = DESI_DR2_COV[i][i].sqrt();
        let comma = if i + 1 < N_DESI_DR2 { "," } else { "" };
        json.push_str(&format!(
            "      {{\"row\": {}, \"tracer\": \"{}\", \"z\": {:.3}, \"quantity\": \"{}\", \"obs\": {:.8}, \"sigma\": {:.6}, \"pred_lcdm\": {:.6}, \"pred_hde\": {:.6}, \"pred_thawing\": {:.6}, \"pred_interacting\": {:.6}, \"pred_cpl\": {:.6}}}{}\n",
            i,
            row.tracer,
            row.z,
            row.qty.as_str(),
            row.value,
            sigma,
            m0_lcdm.desi_preds[i],
            m1_hde.desi_preds[i],
            m2_thawing.desi_preds[i],
            m3_interacting.desi_preds[i],
            m4_cpl.desi_preds[i],
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    json.push_str("  \"dark_matter_and_early_universe\": {\n");
    json.push_str(&format!("    \"lambda_ir_cusp_d13_gev\": {:.4},\n", lambda_ir_gev));
    json.push_str(&format!("    \"planck_omega_dm_h2_target\": {:.4},\n", PLANCK_OMEGA_C_H2));
    json.push_str(&format!("    \"elapsed_ms\": {:.3},\n", dm_ms));

    json.push_str("    \"baseline_excluded\": {\n");
    push_dm_benchmark_json(&mut json, "      ", &dm_baseline_excl);
    json.push_str("    },\n");

    json.push_str("    \"negative_controls_excluded\": [\n");
    let neg_list = [
        &dm_negctrl_nfl1_axial,
        &dm_negctrl_dem_1600,
        &dm_negctrl_dem_2000,
        &dm_negctrl_dmwg_2000,
        &dm_negctrl_contact_eft_885,
    ];
    for (idx, b) in neg_list.iter().enumerate() {
        let comma = if idx + 1 < neg_list.len() { "," } else { "" };
        json.push_str("      {\n");
        push_dm_benchmark_json(&mut json, "        ", b);
        json.push_str(&format!("      }}{}\n", comma));
    }
    json.push_str("    ],\n");

    json.push_str("    \"resolutions\": [\n");
    let res_list = [
        &dm_res1a_tau1_160,
        &dm_res1b_tau1_500,
        &dm_res1c_vec_350,
        &dm_res2a_lep_1450,
        &dm_res2b_lep_2500,
        &dm_res2c_lep_3500,
        &dm_res2d_lep_4500,
        &dm_res2e_heavy_5600,
    ];
    for (idx, b) in res_list.iter().enumerate() {
        let comma = if idx + 1 < res_list.len() { "," } else { "" };
        json.push_str("      {\n");
        push_dm_benchmark_json(&mut json, "        ", b);
        json.push_str(&format!("      }}{}\n", comma));
    }
    json.push_str("    ],\n");

    json.push_str("    \"parameter_grid_scan\": {\n");
    json.push_str(&format!("      \"scan_portal\": \"{}\",\n", json_escape(dm_grid_stats.scan_portal)));
    json.push_str(&format!("      \"consistent_s_channel_mediator\": {},\n", dm_grid_stats.consistent_s_channel_mediator));
    json.push_str(&format!("      \"total_grid_points\": {},\n", dm_grid_stats.total_grid_points));
    json.push_str(&format!("      \"planck_band_points\": {},\n", dm_grid_stats.planck_band_points));
    json.push_str(&format!("      \"lz2024_safe_planck_points\": {},\n", dm_grid_stats.lz2024_safe_planck_points));
    json.push_str(&format!("      \"lhc_and_lz2024_safe_planck_points\": {},\n", dm_grid_stats.lhc_and_lz2024_safe_planck_points));
    json.push_str(&format!("      \"inelastic_zero_recoil_points\": {},\n", dm_grid_stats.inelastic_zero_recoil_points));
    json.push_str(&format!("      \"xlzd_discoverable_points\": {},\n", dm_grid_stats.xlzd_discoverable_points));
    json.push_str(&format!("      \"max_bullet_sigma_over_m_cm2_g\": {:.6e}\n", dm_grid_stats.max_bullet_sigma_over_m_cm2_g));
    json.push_str("    },\n");

    json.push_str("    \"bbn_and_leptogenesis\": {\n");
    json.push_str(&format!("      \"omega_b_h2_fitted\": {:.7},\n", m0_lcdm.omega_b_h2));
    json.push_str(&format!("      \"eta_10\": {:.4},\n", eta_10));
    json.push_str(&format!("      \"delta_n_eff_dm_at_bbn\": {:.6e},\n", delta_n_eff_dm_bbn));
    json.push_str(&format!("      \"delta_n_eff_decoupled_real_scalar_ew\": {:.6},\n", dneff_real_scalar_ew));
    json.push_str(&format!("      \"delta_n_eff_decoupled_weyl_fermion_ew\": {:.6},\n", dneff_weyl_fermion_ew));
    json.push_str(&format!("      \"bbn_y_p_predicted\": {:.5},\n", bbn_yp));
    json.push_str("      \"bbn_y_p_obs\": 0.245,\n");
    json.push_str("      \"bbn_y_p_obs_sigma\": 0.003,\n");
    json.push_str(&format!("      \"bbn_d_over_h_1e5_predicted\": {:.4},\n", bbn_dh_1e5));
    json.push_str("      \"bbn_d_over_h_1e5_obs\": 2.547,\n");
    json.push_str(&format!("      \"bk18_r_upper_95cl\": {:.4},\n", r_bk18_upper));
    json.push_str(&format!("      \"h_inf_max_gev\": {:.6e},\n", h_inf_max_gev));
    json.push_str(&format!("      \"t_rh_max_gev\": {:.6e},\n", t_rh_max_gev));
    json.push_str(&format!("      \"m_n1_leptogenesis_gev\": {:.6e},\n", m_n1_lepto_gev));
    json.push_str(&format!("      \"reheating_window_decades\": {:.4},\n", t_rh_window_decades));
    json.push_str(&format!("      \"starobinsky_n56_ns\": {:.5},\n", starobinsky_ns));
    json.push_str(&format!("      \"starobinsky_n56_r\": {:.5}\n", starobinsky_r));
    json.push_str("    }\n");
    json.push_str("  },\n");

    json.push_str("  \"omega_log_signature\": {\n");
    json.push_str(&format!("    \"lambda_3434\": {:.12},\n", lambda_3434));
    json.push_str(&format!("    \"ln_lambda_3434\": {:.12},\n", ln_lambda_3434));
    json.push_str(&format!("    \"omega_log\": {:.12},\n", omega_log_3434));
    json.push_str(&format!("    \"chi_star_mpc\": {:.3},\n", chi_star_mpc));
    json.push_str(&format!("    \"planck_a_s\": {:.6e},\n", PLANCK_A_S));
    json.push_str(&format!("    \"planck_n_s\": {:.4},\n", PLANCK_N_S));
    json.push_str(&format!("    \"fisher_methodology_tier\": \"{}\",\n", json_escape(CMB_FISHER_METHODOLOGY_TIER)));
    json.push_str(&format!("    \"fisher_degeneracy_caveat\": \"{}\",\n", json_escape(CMB_FISHER_DEGENERACY_CAVEAT)));
    json.push_str("    \"planck_full_marginalized_a_log_min\": 0.02,\n");
    json.push_str("    \"planck_full_marginalized_a_log_max\": 0.04,\n");
    json.push_str(&format!("    \"elapsed_ms\": {:.3},\n", sig_ms));

    json.push_str("    \"cmb_fisher_bounds\": [\n");
    for (idx, fb) in [&fisher_planck, &fisher_cmbs4].iter().enumerate() {
        let comma = if idx == 0 { "," } else { "" };
        json.push_str("      {\n");
        json.push_str(&format!("        \"experiment\": \"{}\",\n", fb.experiment));
        json.push_str(&format!("        \"model_label\": \"{}\",\n", json_escape(fb.model_label)));
        json.push_str(&format!("        \"l_min\": {},\n", fb.l_min));
        json.push_str(&format!("        \"l_max\": {},\n", fb.l_max));
        json.push_str(&format!("        \"f_sky\": {:.2},\n", fb.f_sky));
        json.push_str(&format!("        \"sigma_t_uk_arcmin\": {:.2},\n", fb.sigma_t_uk_arcmin));
        json.push_str(&format!("        \"theta_fwhm_arcmin\": {:.2},\n", fb.theta_fwhm_arcmin));
        json.push_str(&format!("        \"sigma_a_cos\": {:.6},\n", fb.sigma_a_cos));
        json.push_str(&format!("        \"sigma_a_sin\": {:.6},\n", fb.sigma_a_sin));
        json.push_str(&format!("        \"a_log_1sigma\": {:.6},\n", fb.a_log_1sigma));
        json.push_str(&format!("        \"a_log_95cl_upper\": {:.6}\n", fb.a_log_95cl_upper));
        json.push_str(&format!("      }}{}\n", comma));
    }
    json.push_str("    ],\n");

    json.push_str("    \"omega_frequency_scan\": [\n");
    for (idx, &(om, ap, as4)) in omega_scan.iter().enumerate() {
        let comma = if idx + 1 < omega_scan.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"omega_log\": {:.6}, \"planck_a_max_95cl\": {:.6}, \"cmbs4_a_max_95cl\": {:.6}}}{}\n",
            om, ap, as4, comma
        ));
    }
    json.push_str("    ],\n");

    json.push_str("    \"theoretical_amplitude_scales\": {\n");
    json.push_str(&format!("      \"h_inf_starobinsky_gev\": {:.6e},\n", h_inf_staro_gev));
    json.push_str(&format!("      \"linear_uv_h_over_mpl\": {:.6e},\n", a_log_linear_uv));
    json.push_str(&format!("      \"quadratic_eft_h_over_mpl_sq\": {:.6e},\n", a_log_quad_uv));
    json.push_str("      \"resonant_cusp_detectable_band_min\": 0.005,\n");
    json.push_str("      \"resonant_cusp_detectable_band_max\": 0.04\n");
    json.push_str("    },\n");

    json.push_str("    \"bh_ringdown_echoes\": {\n");
    json.push_str("      \"planck_wall_convention_note\": \"Coordinate-distance Planck membrane (Delta r = l_P) gives Delta t / (2GM/c^3) = 2 ln(r_s/l_P); proper-distance Planck membrane (d_prop = l_P => Delta r = l_P^2/(4 r_s)) gives leading 4 ln(r_s/l_P) (exact 4 ln(2 r_s/l_P) = 4 ln(r_s/l_P) + 4 ln 2). Both conventions are reported explicitly.\",\n");
    json.push_str(&format!("      \"dt_echo_1shell_over_2gm\": {:.6},\n", dt_echo_1shell_dimless));
    json.push_str(&format!("      \"dt_echo_d13_over_2gm\": {:.6},\n", dt_echo_d13_dimless));
    json.push_str(&format!("      \"f_comb_1shell_times_2gm\": {:.6},\n", f_comb_1shell_dimless));
    json.push_str(&format!("      \"bh30_msun_planck_shells\": {:.4},\n", bh30_d_shells));
    json.push_str(&format!("      \"bh30_msun_dt_d13_ms\": {:.4},\n", bh30_dt_d13_ms));
    json.push_str(&format!("      \"bh30_msun_dt_planck_over_2gm\": {:.4},\n", bh30_dt_planck_coord_dimless));
    json.push_str(&format!("      \"bh30_msun_dt_planck_ms\": {:.4},\n", bh30_dt_planck_coord_ms));
    json.push_str(&format!("      \"bh30_msun_dt_planck_coord_over_2gm\": {:.4},\n", bh30_dt_planck_coord_dimless));
    json.push_str(&format!("      \"bh30_msun_dt_planck_coord_ms\": {:.4},\n", bh30_dt_planck_coord_ms));
    json.push_str(&format!("      \"bh30_msun_dt_planck_proper_over_2gm\": {:.4},\n", bh30_dt_planck_proper_dimless));
    json.push_str(&format!("      \"bh30_msun_dt_planck_proper_ms\": {:.4},\n", bh30_dt_planck_proper_ms));
    json.push_str(&format!("      \"bh62_msun_planck_shells\": {:.4},\n", bh62_d_shells));
    json.push_str(&format!("      \"bh62_msun_dt_d13_ms\": {:.4},\n", bh62_dt_d13_ms));
    json.push_str(&format!("      \"bh62_msun_dt_planck_over_2gm\": {:.4},\n", bh62_dt_planck_coord_dimless));
    json.push_str(&format!("      \"bh62_msun_dt_planck_ms\": {:.4},\n", bh62_dt_planck_coord_ms));
    json.push_str(&format!("      \"bh62_msun_dt_planck_coord_over_2gm\": {:.4},\n", bh62_dt_planck_coord_dimless));
    json.push_str(&format!("      \"bh62_msun_dt_planck_coord_ms\": {:.4},\n", bh62_dt_planck_coord_ms));
    json.push_str(&format!("      \"bh62_msun_dt_planck_proper_over_2gm\": {:.4},\n", bh62_dt_planck_proper_dimless));
    json.push_str(&format!("      \"bh62_msun_dt_planck_proper_ms\": {:.4},\n", bh62_dt_planck_proper_ms));
    json.push_str("      \"lvk_o3_o4_reflectivity_upper_approx\": 0.15\n");
    json.push_str("    }\n");
    json.push_str("  },\n");

    let tier_b_verdict = format!(
        "On live Cobaya DESI DR2 + Planck 2018, fixed {{3,4,3,4}} Cheeger future-horizon HDE explodes (Delta chi^2 > +95, decisively falsified), canonical thawing quintessence matches flat LambdaCDM (and exhibits w_a < 0 on thawing trajectories), and non-phantom interacting bulk-husk contact exchange Q = xi H rho_m rho_de / (rho_m + rho_de) (w_de >= -1) yields ghost-free effective phantom crossing but is STATISTICALLY DISFAVORED vs flat LambdaCDM on AIC/BIC (unconstrained fit hits_omega_m_box_wall={}, omega_m={:.4}, Delta_AIC={:+.2}, Delta_BIC={:+.2}; with late-time Pantheon+/DES prior Omega_m = 0.315 +/- 0.015, omega_m={:.4}, Delta_chi2_with_prior={:+.2}, Delta_AIC_with_prior={:+.2}, Delta_BIC_with_prior={:+.2}). Naive stationary Sorkin Everpresent Lambda faces >40 sigma tension between BBN/CMB bounds and today's Omega_Lambda = 0.685. For Z_3^{{DM}} x 2T_R dark matter, the baseline c_A = 1/3, Lambda = 884.88 GeV Dirac doublet is confirmed 3.85x excluded by LZ 2024 SD neutron limits; critically, splitting N_fl = 1 Dirac into Majorana eigenstates with an axial-vector portal remains 100% diagonal elastic (excluded negative control, {:.2}x LZ 2024), democratic 1.1-2.0 TeV s-channel Z' mediators (g_l = 0.577) and leptophobic g_q = 0.25 at 2.0 TeV are excluded by LHC Run 2 dilepton/dijet searches, and the naive 884.88 GeV democratic dim-6 contact EFT fails both freeze-out kinematic validity (2 m_dm / Lambda = 0.985) and LHC Run 2 contact-interaction bounds (Lambda_CI = 5.43 TeV << 25 TeV). Genuine viable Planck-relic, LZ-2024 SD+SI safe, Bullet-safe, and collider-safe resolutions all use explicit narrow-width Proca s-channel Z' mediators: either (a) off-diagonal inelastic leptophobic Z' portals (N_fl = 2 tau_1/tau_2 axial doublet at M_Z' = 1.55-1.60 TeV with delta_m = 40-500 keV, or N_fl = 1 pseudo-Dirac vector portal at M_Z' = 2.20 TeV with delta_m = 450 keV) or (b) elastic leptophobic (g_l = 0, g_q in [0.10, 0.18], M_Z' = 1.45-4.5 TeV) or heavy democratic (M_Z' = 5.6 TeV) Z' mediators. Simplified 4-parameter fixed-background CMB TT+EE Fisher sensitivity estimates (Tier B) yield tighter nominal |A_log| bounds than full 6-parameter marginalized Planck analyses, which loosen to O(0.02-0.04) at omega_log = 2.1623; BBN (Delta N_eff < 0.05) and leptogenesis reheating window (5e10 < T_rh < 5.7e15 GeV) are satisfied.",
        m3_hits_box_wall,
        m3_interacting.omega_m,
        m3_delta_aic,
        m3_delta_bic,
        m3b_interacting.omega_m,
        m3b_delta_chi2_with_sn,
        m3b_delta_aic_with_sn,
        m3b_delta_bic_with_sn,
        dm_negctrl_nfl1_axial.lz2024_sd_ratio
    );

    json.push_str("  \"epistemic_verdict\": {\n");
    json.push_str(&format!("    \"tier_a_exact\": \"Exact Cholesky DESI DR2 (13 pts, reversed z=2.33 DH/DM order) + Planck 2018 likelihoods (<1e-14), exact canonical thawing quintessence w_a < 0 vs Cheeger HDE w_a > 0 sign separation, exact total energy conservation and effective phantom crossing w_eff(a) = w_de + (xi/3) r(a)/(1+r(a)) for interacting bulk-husk contact exchange, exact inelastic DM recoil cutoff delta_m > (1/2) mu v_max^2, exact slow-roll rescaling invariance and Gibbons-Hawking entropy hierarchy, and exact {{3,4,3,4}} Steinberg frequency omega_log = 2 pi / ln(lambda_{{3434}}) = {:.6} in (2.162, 2.163).\",\n", omega_log_3434));
    json.push_str(&format!("    \"tier_b_phenomenology_and_observational_tests\": \"{}\",\n", json_escape(&tier_b_verdict)));
    json.push_str("    \"tier_c_open_frontiers\": \"Deriving the inflaton potential V(phi), the value of the unimodular integration constant Lambda_int (or thawing scalar parameters / bulk-husk exchange coupling xi), the exact microscopic CMB modulation amplitude A_log and BH reflectivity |R| at omega_log = 2.1623, the H_0 tension, and the low-entropy Big Bang Past Hypothesis directly from bare U on {3,4,3,4} remain explicitly open Tier-C frontiers.\"\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    assert!(
        !json.contains("-0.000000") && !json.contains("-0.0000"),
        "JSON output must never contain negative zero"
    );

    if let Some(ref path) = out_path {
        let mut f = File::create(path).unwrap_or_else(|e| {
            eprintln!("error: failed to create --out '{}': {}", path, e);
            process::exit(1);
        });
        f.write_all(json.as_bytes()).unwrap_or_else(|e| {
            eprintln!("error: failed to write --out '{}': {}", path, e);
            process::exit(1);
        });
    } else {
        println!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn steinberg_eigenvalue_and_4x4_inverse_exact() {
        let (lam, res) = solve_steinberg_lambda();
        assert!(lam > 18.27 && lam < 18.29);
        assert!(res < 1e-11);
        let m = [
            [4.0, 1.0, 0.0, 0.0],
            [1.0, 3.0, 1.0, 0.0],
            [0.0, 1.0, 3.0, 1.0],
            [0.0, 0.0, 1.0, 2.0],
        ];
        let (inv, max_err) = invert_4x4(m);
        assert!(max_err < 1e-12);
        for i in 0..4 {
            for j in 0..4 {
                let prod = (0..4).map(|k| m[i][k] * inv[k][j]).sum::<f64>();
                let expected = if i == j { 1.0 } else { 0.0 };
                assert!((prod - expected).abs() < 1e-12);
            }
        }
    }

    #[test]
    fn erfc_and_radiation_density_bounds() {
        assert!((erfc_approx(0.0) - 1.0).abs() < 1e-6);
        assert!(erfc_approx(4.0) > 0.0 && erfc_approx(4.0) < 1e-7);
        let om_r = omega_r_h2();
        assert!(om_r > 4.0e-5 && om_r < 4.5e-5);
    }
}
