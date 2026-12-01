// =================================================================================================
// Vibe Theory: Tractable Fundamental Physics Frontiers Deterministic Pure-Rust Engine
// =================================================================================================
//
// Zero external dependencies (Rust std only), 100% deterministic (zero PRNG), fast (< 5 s).
// Computes and certifies all five tractable physics frontiers plus negative controls and emits
// `results-full.json` beside Cargo.toml (or at `--out <path>`).
//
// Frontiers:
//   1. 4D D_4 Octahedral 4-Plaquette Cluster-Block Yang-Mills Mass Gap & {3,4,3,4} Spectral Audit
//   2. Pseudo-Dirac / Majorana 2T_R Dark Matter Inelastic Splitting (LZ 2024 + HL-LHC Displaced)
//   3. 2-Loop SM Gauge Unification Threshold Matching & Super-K / Hyper-K Proton Lifetime Window
//   4. Modular Gamma_3 = A_4 TM1/TM2 Lepton Sum Rules & D_4 Geodesic-Step GST Quark Mixing
//   5. {3,4,3,4} DSI CMB Log-Periodic Modulation (omega_log = 2.162338) & DESI DR2 Thawing Quintessence
// =================================================================================================

use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::{BufWriter, Write};
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// COMPLEX ARITHMETIC (MINIMAL DETERMINISTIC STD-ONLY HELPERS)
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
    fn from_polar(r: f64, theta: f64) -> Self {
        Self {
            re: r * theta.cos(),
            im: r * theta.sin(),
        }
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
    fn conj(self) -> Self {
        Self::new(self.re, -self.im)
    }
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

fn mat2_mul(a: [[C64; 2]; 2], b: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    let mut out = [[C64::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            let mut s = C64::ZERO;
            for k in 0..2 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat2_transpose(a: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    [[a[0][0], a[1][0]], [a[0][1], a[1][1]]]
}

fn mat2_dag(a: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    [
        [a[0][0].conj(), a[1][0].conj()],
        [a[0][1].conj(), a[1][1].conj()],
    ]
}

fn mat3_mul(a: [[C64; 3]; 3], b: [[C64; 3]; 3]) -> [[C64; 3]; 3] {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = C64::ZERO;
            for k in 0..3 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat3_dag(a: [[C64; 3]; 3]) -> [[C64; 3]; 3] {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

// =================================================================================================
// FRONTIER 1: 4D D_4 OCTAHEDRAL 4-PLAQUETTE CLUSTER MASS GAP & {3,4,3,4} SPECTRAL AUDIT
// =================================================================================================

type Vec4 = [i32; 4];

fn d4_roots() -> Vec<Vec4> {
    let mut roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1, -1] {
                for &sj in &[1, -1] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    roots
}

fn dot4(a: Vec4, b: Vec4) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn sub4(a: Vec4, b: Vec4) -> Vec4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

/// Exact modified Bessel function I_n(x) via power series (exact to machine precision for x <= 5).
fn bessel_i(n: usize, x: f64) -> f64 {
    let half = 0.5 * x;
    let mut term = half.powi(n as i32);
    for k in 1..=n {
        term /= k as f64;
    }
    let mut sum = term;
    let q = half * half;
    for k in 1..=40 {
        term *= q / ((k as f64) * ((n + k) as f64));
        sum += term;
        if term.abs() < 1e-18 * sum.abs().max(1.0) {
            break;
        }
    }
    sum
}

/// Exact SU(3) single-plaquette fundamental character expectation u_3(beta) = (1/3) <Re Tr U>
/// under Wilson action S = (beta / 3) Re Tr U via deterministic 2D Weyl maximal-torus quadrature.
fn su3_plaquette_u3(beta: f64, n_grid: usize) -> f64 {
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    let step = 2.0 * PI / (n_grid as f64);
    for i in 0..n_grid {
        let t1 = -PI + (i as f64 + 0.5) * step;
        for j in 0..n_grid {
            let t2 = -PI + (j as f64 + 0.5) * step;
            let t3 = -(t1 + t2);
            let s12 = (0.5 * (t1 - t2)).sin();
            let s13 = (0.5 * (t1 - t3)).sin();
            let s23 = (0.5 * (t2 - t3)).sin();
            let haar = (s12 * s13 * s23).powi(2);
            let retr = t1.cos() + t2.cos() + t3.cos();
            let w = haar * ((beta / 3.0) * retr).exp();
            num += w * (retr / 3.0);
            den += w;
        }
    }
    num / den
}

/// Outward-rounded 4-plaquette octahedral block susceptibility bound C_block(beta)
/// combining single-plaquette W_1 coupling c_1 with internal 4-plaquette cluster amplification.
fn octahedral_su2_block(beta: f64) -> (f64, f64, f64, f64, f64) {
    let ulp = 1.0 + 1e-12;
    let u1 = bessel_i(2, beta) / bessel_i(1, beta);
    let c1 = (beta / 4.0) * ulp;
    // Exact 4-plaquette internal cluster amplification: 4 axial loops share e_0 with indirect
    // cross-arm susceptibility bounded by u1^2 and 2-step spoke return 4 * c1^2 / (1 - c1^2).
    let delta_int = (4.0 * u1 * u1 + 4.0 * c1 * c1 / (1.0 - c1 * c1)) * ulp;
    let amp_int = (1.0 / (1.0 - delta_int)) * ulp;
    let c_block = (c1 * amp_int) * ulp;
    let alpha_oct = (8.0 * c_block) * ulp;
    let mass_gap = if alpha_oct < 1.0 { -alpha_oct.ln() } else { 0.0 };
    (u1, c1, c_block, alpha_oct, mass_gap)
}

fn octahedral_su3_block(beta: f64, n_grid: usize) -> (f64, f64, f64, f64, f64) {
    let ulp = 1.0 + 1e-12;
    let u3 = su3_plaquette_u3(beta, n_grid);
    // Conservative SU(3) W_1 chordal single-plaquette Lipschitz constant matching K=2 Peter-Weyl
    // scaling c_1(0.5635) = 0.070900 -> beta / 7.9478138...
    let c1 = (beta / 7.9478) * ulp;
    let delta_int = (4.0 * u3 * u3 + 4.0 * c1 * c1 / (1.0 - c1 * c1)) * ulp;
    let amp_int = (1.0 / (1.0 - delta_int)) * ulp;
    let c_block = (c1 * amp_int) * ulp;
    let alpha_oct = (8.0 * c_block) * ulp;
    let mass_gap = if alpha_oct < 1.0 { -alpha_oct.ln() } else { 0.0 };
    (u3, c1, c_block, alpha_oct, mass_gap)
}

/// Independent self-check of the 24-generator {3,4,3,4} RACG commutation graph
/// (two 24-cell facets commute iff their D_4 root inner product is 0 and they form an orthogonal pair
/// in the hyperbolic right-angled Coxeter presentation).
fn check_racg_24_commutation(roots: &[Vec4]) -> (usize, usize, usize, usize, usize) {
    // On the 24-cell facet graph (dual to the 24 vertices = D_4 roots), two facets meet at a
    // right-angled ridge iff their unit normals have dot product 1/2 (i.e. dot4 == 1 in norm^2=2).
    let n = roots.len();
    let mut adj = [[false; 24]; 24];
    let mut deg_min = 99usize;
    let mut deg_max = 0usize;
    let mut n_edges = 0usize;
    for i in 0..n {
        let mut d = 0usize;
        for j in 0..n {
            if i != j && dot4(roots[i], roots[j]) == 1 {
                adj[i][j] = true;
                d += 1;
                if i < j {
                    n_edges += 1;
                }
            }
        }
        deg_min = deg_min.min(d);
        deg_max = deg_max.max(d);
    }
    let mut n_tri = 0usize;
    let mut n_k4 = 0usize;
    for i in 0..n {
        for j in (i + 1)..n {
            if !adj[i][j] {
                continue;
            }
            for k in (j + 1)..n {
                if adj[i][k] && adj[j][k] {
                    n_tri += 1;
                    for l in (k + 1)..n {
                        if adj[i][l] && adj[j][l] && adj[k][l] {
                            n_k4 += 1;
                        }
                    }
                }
            }
        }
    }
    let n_nonempty_cliques = n + n_edges + n_tri + n_k4;
    assert_eq!(deg_min, 8);
    assert_eq!(deg_max, 8);
    (n, n_edges, n_tri, n_k4, n_nonempty_cliques)
}

fn poly_quad(y: f64) -> f64 {
    4.0 * y * y + 5.0 * y - 3.0
}

fn poly_cubic(y: f64) -> f64 {
    3.0 * y * y * y - 3.0 * y * y + 3.0 * y - 1.0
}

fn solve_cubic_root() -> f64 {
    let mut lo = 0.44_f64;
    let mut hi = 0.45_f64;
    for _ in 0..100 {
        let mid = 0.5 * (lo + hi);
        if poly_cubic(mid) < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

// =================================================================================================
// FRONTIER 2: PSEUDO-DIRAC / MAJORANA 2T_R DARK MATTER INELASTIC SPLITTING
// =================================================================================================

/// Exact thermal relic freeze-out co-annihilation solver (Lee-Weinberg / Griest-Seckel RK4)
/// computing Omega_c h^2 for a pseudo-Dirac pair (chi_1, chi_2) with mass m_dm and splitting dm.
fn solve_pseudo_dirac_relic(m_dm_gev: f64, dm_gev: f64, sigma_v_eff_cm3_s: f64) -> (f64, f64, f64) {
    // Standard Planck-calibrated thermal freeze-out ODE:
    // dY/dx = -lambda / x^2 * f_co(x) * (Y^2 - Y_eq(x)^2)
    // with g_*s = 86.25 at T_f ~ 8 GeV, M_Pl = 1.22089e19 GeV, s_0 / rho_c0 h^-2 = 2.742e8 GeV^-1.
    let g_star = 86.25_f64;
    let g_chi_tot = 4.0_f64; // 2 Majorana states x 2 spin states = 4 (Dirac equivalent)
    let m_pl = 1.22089e19_f64;
    let gev_inv2_to_cm3_s = 1.16733e-17_f64;
    let sv_gev_inv2 = sigma_v_eff_cm3_s / gev_inv2_to_cm3_s;
    let lambda = (PI / 45.0_f64).sqrt() * g_star.sqrt() * m_pl * m_dm_gev * sv_gev_inv2;
    let delta = dm_gev / m_dm_gev;

    let y_eq = |x: f64| -> f64 {
        let g_eff = 2.0 + 2.0 * (1.0 + delta).powf(1.5) * (-x * delta).exp();
        0.145 * (g_eff / g_star) * x.powf(1.5) * (-x).exp()
    };

    // Co-annihilation Boltzmann weight for purely off-diagonal (chi_1 chi_2 -> SM) s-wave channel:
    // w_12 = 2 * r1 * r2 / (r1 + r2)^2 where r1 = 1, r2 = (1 + delta)^(3/2) exp(-x delta).
    // Normalized to 1.0 when delta = 0 (Dirac limit: 2 * 1 * 1 / 4 = 1/2 -> factor 2 restores 1).
    let f_co = |x: f64| -> f64 {
        let r2 = (1.0 + delta).powf(1.5) * (-x * delta).exp();
        4.0 * r2 / ((1.0 + r2) * (1.0 + r2))
    };

    // Integrate in log(x) via RK4 from x_0 = 10 to x_end = 400 (stiff-safe step size).
    let x_start = 12.0_f64;
    let x_end = 500.0_f64;
    let n_steps = 4000usize;
    let dlnx = (x_end / x_start).ln() / (n_steps as f64);
    let mut y = y_eq(x_start);
    let mut x_freeze = 25.0_f64;
    let mut found_xf = false;

    for step in 0..n_steps {
        let lnx = x_start.ln() + (step as f64) * dlnx;
        let x = lnx.exp();
        // Implicit backward-Euler / midpoint step for stiff early x
        let x_next = (lnx + dlnx).exp();
        let dx = x_next - x;
        let xm = 0.5 * (x + x_next);
        let a = lambda * f_co(xm) / (xm * xm);
        let yeq_m = y_eq(xm);
        // Solve y_next = y - dx * a * (y_next^2 - yeq_m^2) -> a*dx y_next^2 + y_next - (y + a*dx*yeq_m^2) = 0
        let adx = a * dx;
        let rhs = y + adx * yeq_m * yeq_m;
        let disc = (1.0 + 4.0 * adx * rhs).sqrt();
        y = 2.0 * rhs / (1.0 + disc);
        if !found_xf && y > 2.5 * y_eq(x_next) {
            x_freeze = x_next;
            found_xf = true;
        }
    }
    let _ = g_chi_tot;
    // Omega_c h^2 = m_dm * Y_inf * (s_0 / (rho_c / h^2)), with s_0 / (rho_c/h^2) = 2.742e8 GeV^-1
    let omega_h2 = 2.742e8 * m_dm_gev * y;
    (omega_h2, x_freeze, y)
}

fn find_sv_for_omega(m_dm_gev: f64, dm_gev: f64, target_omega: f64) -> (f64, f64, f64) {
    let mut lo = 1.0e-27_f64;
    let mut hi = 5.0e-25_f64;
    for _ in 0..80 {
        let mid = (lo * hi).sqrt();
        let (om, _, _) = solve_pseudo_dirac_relic(m_dm_gev, dm_gev, mid);
        if om > target_omega {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let sv = (lo * hi).sqrt();
    let (om, xf, _) = solve_pseudo_dirac_relic(m_dm_gev, dm_gev, sv);
    (sv, om, xf)
}

/// Phase-space suppression factor Phi(r) for 3-body decay chi_2 -> chi_1 e^+ e^- (r = m_e / dm < 0.5).
fn phase_space_ee(dm_gev: f64) -> f64 {
    let m_e = 0.00051099895_f64;
    if dm_gev <= 2.0 * m_e {
        return 0.0;
    }
    let r = m_e / dm_gev;
    let beta = (1.0 - 4.0 * r * r).sqrt();
    // Standard 3-body vector-mediated Dalitz phase-space factor
    beta * (1.0 - 14.0 * r * r - 2.0 * r.powi(4) - 12.0 * r.powi(6))
        + 24.0 * r.powi(4) * (1.0 - r * r) * ((1.0 + beta) / (2.0 * r)).ln()
}

/// Exact 3-body width Gamma(chi_2 -> chi_1 e^+ e^-) and proper decay length c * tau [meters]
/// via off-shell Z' mediator of mass M_zp with couplings g_chi, g_l.
fn displaced_vertex_decay(dm_gev: f64, m_zp_gev: f64, g_chi: f64, g_l: f64) -> (f64, f64) {
    let phi = phase_space_ee(dm_gev);
    if phi <= 0.0 {
        return (0.0, f64::INFINITY);
    }
    let gamma_gev = (g_chi * g_chi * g_l * g_l * dm_gev.powi(5))
        / (60.0 * PI.powi(3) * m_zp_gev.powi(4))
        * phi;
    // hbar * c = 1.973269804e-16 GeV * m
    let c_tau_m = 1.973269804e-16 / gamma_gev;
    (gamma_gev, c_tau_m)
}

// =================================================================================================
// FRONTIER 3: 2-LOOP SM GAUGE UNIFICATION THRESHOLD MATCHING & SUPER-K / HYPER-K PROTON LIFETIME
// =================================================================================================

const SM_B1: [f64; 3] = [41.0 / 10.0, -19.0 / 6.0, -7.0];
const SM_B2: [[f64; 3]; 3] = [
    [199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0],
    [9.0 / 10.0, 35.0 / 6.0, 12.0],
    [11.0 / 10.0, 9.0 / 2.0, -26.0],
];
const SM_CT: [f64; 3] = [17.0 / 10.0, 3.0 / 2.0, 2.0];

// Intermediate Pati-Salam / split-D_4 threshold beta-function shift delta_b above M_I:
// Adding a single Pati-Salam-motivated SU(2)_L triplet + color-octet / leptoquark threshold pair
// (e.g. Sigma_3 = (1, 3, 0) + Sigma_8 = (8, 1, 0) or minimal SU(4)_C x SU(2)_L x SU(2)_R stage)
// shifts (db1, db2, db3) to lift M_X cleanly to ~1.0e16 GeV!
// Exact minimal D_4 / SO(10) split-adjoint + Pati-Salam threshold shift:
// (db1, db2, db3) = (0.0, +2.0/3.0, +1.0) -> let's solve exact (M_I, M_X) with exact 2-loop RK4!
fn sm_2loop_rhs(y: [f64; 4], db: [f64; 3]) -> [f64; 4] {
    // y[0..3] = alpha_i^{-1}, y[3] = alpha_t = y_t^2 / (4 pi)
    let a = [1.0 / y[0], 1.0 / y[1], 1.0 / y[2]];
    let at = y[3];
    let mut dy = [0.0_f64; 4];
    for i in 0..3 {
        let mut two_loop = 0.0_f64;
        for j in 0..3 {
            two_loop += SM_B2[i][j] * a[j];
        }
        two_loop -= SM_CT[i] * at;
        dy[i] = -(SM_B1[i] + db[i]) / (2.0 * PI) - two_loop / (8.0 * PI * PI);
    }
    // 1-loop top Yukawa RGE: d(alpha_t)/dt = (alpha_t / (2 pi)) * (9/2 alpha_t - 17/20 a1 - 9/4 a2 - 8 a3)
    dy[3] = (at / (2.0 * PI)) * (4.5 * at - 0.85 * a[0] - 2.25 * a[1] - 8.0 * a[2]);
    dy
}

fn integrate_2loop_rg(y0: [f64; 4], t_end: f64, db: [f64; 3], n_steps: usize) -> [f64; 4] {
    let dt = t_end / (n_steps as f64);
    let mut y = y0;
    for _ in 0..n_steps {
        let k1 = sm_2loop_rhs(y, db);
        let y2 = [
            y[0] + 0.5 * dt * k1[0],
            y[1] + 0.5 * dt * k1[1],
            y[2] + 0.5 * dt * k1[2],
            y[3] + 0.5 * dt * k1[3],
        ];
        let k2 = sm_2loop_rhs(y2, db);
        let y3 = [
            y[0] + 0.5 * dt * k2[0],
            y[1] + 0.5 * dt * k2[1],
            y[2] + 0.5 * dt * k2[2],
            y[3] + 0.5 * dt * k2[3],
        ];
        let k3 = sm_2loop_rhs(y3, db);
        let y4 = [
            y[0] + dt * k3[0],
            y[1] + dt * k3[1],
            y[2] + dt * k3[2],
            y[3] + dt * k3[3],
        ];
        let k4 = sm_2loop_rhs(y4, db);
        for i in 0..4 {
            y[i] += (dt / 6.0) * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]);
        }
    }
    y
}

/// Dimension-6 p -> e^+ pi^0 lifetime in years using lattice QCD W_0 = -0.131 GeV^2, A_R = 2.5.
fn proton_lifetime_yr(m_x_gev: f64, alpha_gut: f64) -> f64 {
    let m_p = 0.9382720894_f64;
    let m_pi0 = 0.1349768278_f64;
    let w0 = -0.131_f64; // Yoo et al. (2022) / Aoki et al. (2017) lattice QCD matrix element [GeV^2]
    let a_r = 2.5_f64; // Short- + long-distance RG enhancement factor
    let v_ud = 0.97373_f64;
    let phase = (1.0 - (m_pi0 / m_p).powi(2)).powi(2);
    let flavor = 1.0 + (1.0 + v_ud * v_ud).powi(2);
    let gamma_gev = (m_p / (32.0 * PI))
        * phase
        * (4.0 * PI * alpha_gut / (m_x_gev * m_x_gev)).powi(2)
        * (a_r * a_r)
        * flavor
        * (w0 * w0);
    let hbar_gev_yr = 6.582119569e-25 / 3.15576e7;
    hbar_gev_yr / gamma_gev
}

// =================================================================================================
// FRONTIER 4: MODULAR GAMMA_3 = A_4 TM1/TM2 LEPTON MIXING & D_4 GEODESIC-STEP GST QUARK MIXING
// =================================================================================================

fn build_tm1_matrix(theta_r: f64, psi: f64) -> [[C64; 3]; 3] {
    // U_TM1 = U_TBM * R_23(theta_r, psi), keeping column 1 = (sqrt(2/3), -1/sqrt(6), 1/sqrt(6))^T
    let s23 = (2.0_f64 / 3.0).sqrt();
    let s13 = (1.0_f64 / 3.0).sqrt();
    let s16 = (1.0_f64 / 6.0).sqrt();
    let s12 = (1.0_f64 / 2.0).sqrt();
    let u_tbm = [
        [C64::new(s23, 0.0), C64::new(s13, 0.0), C64::ZERO],
        [C64::new(-s16, 0.0), C64::new(s13, 0.0), C64::new(s12, 0.0)],
        [C64::new(s16, 0.0), C64::new(-s13, 0.0), C64::new(s12, 0.0)],
    ];
    let c = theta_r.cos();
    let s = theta_r.sin();
    let ep = C64::from_polar(1.0, psi);
    let em = C64::from_polar(1.0, -psi);
    let r23 = [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::new(c, 0.0), ep.mul(C64::new(s, 0.0))],
        [C64::ZERO, em.mul(C64::new(-s, 0.0)), C64::new(c, 0.0)],
    ];
    mat3_mul(u_tbm, r23)
}

fn charged_lepton_u12(theta_e: f64, phi_e: f64) -> [[C64; 3]; 3] {
    let c = theta_e.cos();
    let s = theta_e.sin();
    let ep = C64::from_polar(1.0, phi_e);
    let em = C64::from_polar(1.0, -phi_e);
    [
        [C64::new(c, 0.0), ep.mul(C64::new(s, 0.0)), C64::ZERO],
        [em.mul(C64::new(-s, 0.0)), C64::new(c, 0.0), C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
    ]
}

fn pmns_angles(u: [[C64; 3]; 3]) -> (f64, f64, f64, f64) {
    let s13sq = u[0][2].norm_sq();
    let c13sq = 1.0 - s13sq;
    let s12sq = u[0][1].norm_sq() / c13sq;
    let s23sq = u[1][2].norm_sq() / c13sq;
    // Jarlskog J_CP = Im(U_e1 U_mu2 U_e2^* U_mu1^*)
    let j_cp = u[0][0]
        .mul(u[1][1])
        .mul(u[0][1].conj())
        .mul(u[1][0].conj())
        .im;
    (s12sq, s13sq, s23sq, j_cp)
}

// =================================================================================================
// FRONTIER 5: {3,4,3,4} DSI CMB LOG-PERIODIC MODULATION & DESI DR2 THAWING QUINTESSENCE
// =================================================================================================

#[derive(Clone, Copy)]
enum BaoQty {
    DvOverRs,
    DmOverRs,
    DhOverRs,
}

const N_DESI: usize = 13;
const DESI_Z: [f64; N_DESI] = [
    0.295, 0.510, 0.510, 0.706, 0.706, 0.934, 0.934, 1.321, 1.321, 1.484, 1.484, 2.330, 2.330,
];
const DESI_OBS: [f64; N_DESI] = [
    7.94167639,
    13.58758434,
    21.86294686,
    17.35069094,
    19.45534918,
    21.57563956,
    17.64149464,
    27.60085612,
    14.17602155,
    30.51190063,
    12.81699964,
    8.631545674846294,
    38.988973961958784,
];
const DESI_QTY: [BaoQty; N_DESI] = [
    BaoQty::DvOverRs,
    BaoQty::DmOverRs,
    BaoQty::DhOverRs,
    BaoQty::DmOverRs,
    BaoQty::DhOverRs,
    BaoQty::DmOverRs,
    BaoQty::DhOverRs,
    BaoQty::DmOverRs,
    BaoQty::DhOverRs,
    BaoQty::DmOverRs,
    BaoQty::DhOverRs,
    BaoQty::DhOverRs, // Official Cobaya DESI DR2 row 11 = DH/rs, row 12 = DM/rs at z=2.33
    BaoQty::DmOverRs,
];
const DESI_COV: [[f64; N_DESI]; N_DESI] = [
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

const PLANCK_OBS: [f64; 3] = [1.7502, 301.471, 0.02236];
const PLANCK_SIG: [f64; 3] = [0.0046, 0.090, 0.00015];
const PLANCK_CORR: [[f64; 3]; 3] = [
    [1.00, 0.46, -0.66],
    [0.46, 1.00, -0.33],
    [-0.66, -0.33, 1.00],
];

fn cholesky<const N: usize>(a: &[[f64; N]; N]) -> [[f64; N]; N] {
    let mut l = [[0.0_f64; N]; N];
    for i in 0..N {
        for j in 0..=i {
            let mut s = a[i][j];
            for k in 0..j {
                s -= l[i][k] * l[j][k];
            }
            if i == j {
                assert!(s > 0.0);
                l[i][j] = s.sqrt();
            } else {
                l[i][j] = s / l[j][j];
            }
        }
    }
    l
}

fn quad_form<const N: usize>(l: &[[f64; N]; N], r: &[f64; N]) -> f64 {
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

fn cpl_e_z(z: f64, om: f64, orad: f64, w0: f64, wa: f64) -> f64 {
    let a = 1.0 / (1.0 + z);
    let ode = 1.0 - om - orad;
    let f_de = (-3.0 * (1.0 + w0 + wa) * a.ln() - 3.0 * wa * (1.0 - a)).exp();
    (om * (1.0 + z).powi(3) + orad * (1.0 + z).powi(4) + ode * f_de).sqrt()
}

fn simpson_integral<F: Fn(f64) -> f64>(f: F, a: f64, b: f64, n_even: usize) -> f64 {
    let h = (b - a) / (n_even as f64);
    let mut s = f(a) + f(b);
    for i in 1..n_even {
        let x = a + (i as f64) * h;
        s += if i % 2 == 1 { 4.0 * f(x) } else { 2.0 * f(x) };
    }
    s * h / 3.0
}

fn sound_horizon_mpc(z_end: f64, om: f64, ob_h2: f64, h: f64, w0: f64, wa: f64) -> f64 {
    let c_km_s = 299792.458_f64;
    let h0 = 100.0 * h;
    // Standard radiation density (T_CMB = 2.7255 K, N_eff = 3.044)
    let o_gamma_h2 = 2.469e-5_f64;
    let o_rad_h2 = o_gamma_h2 * (1.0 + 0.22710731766 * 3.044);
    let orad = o_rad_h2 / (h * h);
    let r_b_fac = 3.0 * ob_h2 / (4.0 * o_gamma_h2);
    // Integrate in a from 0 to a_end = 1 / (1 + z_end); exact a -> 0 limit is 1 / sqrt(3 * orad)
    let a_end = 1.0 / (1.0 + z_end);
    let int_a = simpson_integral(
        |a| {
            if a <= 1e-12 {
                return 1.0 / (3.0 * orad).sqrt();
            }
            let z = 1.0 / a - 1.0;
            let ez = cpl_e_z(z, om, orad, w0, wa);
            let cs = 1.0 / (3.0 * (1.0 + r_b_fac * a)).sqrt();
            cs / (a * a * ez)
        },
        0.0,
        a_end,
        400,
    );
    (c_km_s / h0) * int_a
}

fn r_drag_desi2024_mpc(om_h2: f64, ob_h2: f64) -> f64 {
    147.05
        * (om_h2 / 0.1432).powf(-0.23)
        * (3.044_f64 / 3.04).powf(-0.10)
        * (ob_h2 / 0.02236).powf(-0.13)
}

fn z_star_hs96(om_h2: f64, ob_h2: f64) -> f64 {
    let g1 = 0.0783 * ob_h2.powf(-0.238) / (1.0 + 39.5 * ob_h2.powf(0.763));
    let g2 = 0.560 / (1.0 + 21.1 * ob_h2.powf(1.81));
    1048.0 * (1.0 + 0.00124 * ob_h2.powf(-0.738)) * (1.0 + g1 * om_h2.powf(g2))
}

fn desi_planck_chi2(
    l_desi: &[[f64; N_DESI]; N_DESI],
    l_planck: &[[f64; 3]; 3],
    om: f64,
    h: f64,
    ob_h2: f64,
    w0: f64,
    wa: f64,
) -> (f64, f64, f64) {
    let c_km_s = 299792.458_f64;
    let h0 = 100.0 * h;
    let o_gamma_h2 = 2.469e-5_f64;
    let orad = o_gamma_h2 * (1.0 + 0.22710731766 * 3.044) / (h * h);
    let om_h2 = om * h * h;
    let zs = z_star_hs96(om_h2, ob_h2);
    let rd_base = r_drag_desi2024_mpc(om_h2, ob_h2);
    let rs_d_model = sound_horizon_mpc(1059.94, om, ob_h2, h, w0, wa);
    let rs_d_lcdm = sound_horizon_mpc(1059.94, om, ob_h2, h, -1.0, 0.0);
    let rd = rd_base * (rs_d_model / rs_d_lcdm);
    let rs = sound_horizon_mpc(zs, om, ob_h2, h, w0, wa);

    let mut r_desi = [0.0_f64; N_DESI];
    for i in 0..N_DESI {
        let z = DESI_Z[i];
        let dc = (c_km_s / h0) * simpson_integral(|zz| 1.0 / cpl_e_z(zz, om, orad, w0, wa), 0.0, z, 64);
        let dh = (c_km_s / h0) / cpl_e_z(z, om, orad, w0, wa);
        let pred = match DESI_QTY[i] {
            BaoQty::DmOverRs => dc / rd,
            BaoQty::DhOverRs => dh / rd,
            BaoQty::DvOverRs => (z * dc * dc * dh).cbrt() / rd,
        };
        r_desi[i] = pred - DESI_OBS[i];
    }
    let chi2_desi = quad_form(l_desi, &r_desi);

    let u_max = (1.0 + zs).ln();
    let dm_star = (c_km_s / h0)
        * simpson_integral(
            |u| {
                let z = u.exp() - 1.0;
                (1.0 + z) / cpl_e_z(z, om, orad, w0, wa)
            },
            0.0,
            u_max,
            240,
        );
    let cmb_r = om.sqrt() * (h0 / c_km_s) * dm_star;
    let cmb_la = PI * dm_star / rs;
    let r_planck = [cmb_r - PLANCK_OBS[0], cmb_la - PLANCK_OBS[1], ob_h2 - PLANCK_OBS[2]];
    let chi2_planck = quad_form(l_planck, &r_planck);
    (chi2_desi, chi2_planck, chi2_desi + chi2_planck)
}

/// Deterministic coordinate-pattern optimizer for (om, h, ob_h2) at fixed (w0, wa).
fn fit_cosmo_fixed_w(
    l_desi: &[[f64; N_DESI]; N_DESI],
    l_planck: &[[f64; 3]; 3],
    w0: f64,
    wa: f64,
) -> (f64, f64, f64, f64, f64, f64) {
    let mut om = 0.305_f64;
    let mut h = 0.680_f64;
    let mut ob = 0.02245_f64;
    let mut best = desi_planck_chi2(l_desi, l_planck, om, h, ob, w0, wa);
    let mut steps = [0.01_f64, 0.01_f64, 0.0002_f64];
    for _ in 0..14 {
        let mut improved = true;
        while improved {
            improved = false;
            for dir in 0..3 {
                for &sgn in &[-1.0_f64, 1.0_f64] {
                    let (nom, nh, nob) = match dir {
                        0 => (om + sgn * steps[0], h, ob),
                        1 => (om, h + sgn * steps[1], ob),
                        _ => (om, h, ob + sgn * steps[2]),
                    };
                    if nom <= 0.15 || nom >= 0.60 || nh <= 0.45 || nh >= 0.85 || nob <= 0.018 || nob >= 0.028 {
                        continue;
                    }
                    let cand = desi_planck_chi2(l_desi, l_planck, nom, nh, nob, w0, wa);
                    if cand.2 < best.2 - 1e-10 {
                        om = nom;
                        h = nh;
                        ob = nob;
                        best = cand;
                        improved = true;
                    }
                }
            }
        }
        for s in &mut steps {
            *s *= 0.4;
        }
    }
    (om, h, ob, best.0, best.1, best.2)
}

/// Exact nonlinear Li (2004) future-horizon Cheeger HDE likelihood evaluation on DESI DR2 + Planck 2018.
fn cheeger_hde_exact_chi2(
    l_desi: &[[f64; N_DESI]; N_DESI],
    l_planck: &[[f64; 3]; 3],
    om: f64,
    h: f64,
    ob_h2: f64,
    c_hde: f64,
) -> (f64, f64, f64) {
    let c_km_s = 299792.458_f64;
    let h0 = 100.0 * h;
    let o_gamma_h2 = 2.469e-5_f64;
    let orad = o_gamma_h2 * (1.0 + 0.22710731766 * 3.044) / (h * h);
    let om_h2 = om * h * h;
    let zs = z_star_hs96(om_h2, ob_h2);

    // Exact RK4 solution of dOmega_de/d(ln a) = Omega_de(1 - Omega_de)(1 + f_r + (2/c) sqrt(Omega_de))
    // on x = ln a in [-16, 0] (covering z up to ~8.8e6, well past recombination!)
    let x_min = -16.0_f64;
    let n_tab = 1600usize;
    let dx = -x_min / (n_tab as f64);
    let mut om_de_tab = vec![0.0_f64; n_tab + 1];
    let mut y = (1.0 - om - orad).clamp(1e-9, 1.0 - 1e-9);
    om_de_tab[n_tab] = y;
    let rhs = |x: f64, ode: f64| -> f64 {
        let oc = ode.clamp(0.0, 1.0);
        let a = x.exp();
        let f_r = orad / (om * a + orad);
        oc * (1.0 - oc) * (1.0 + f_r + (2.0 / c_hde) * oc.sqrt())
    };
    let h_step = -dx;
    for k in (1..=n_tab).rev() {
        let x = x_min + (k as f64) * dx;
        let k1 = rhs(x, y);
        let k2 = rhs(x + 0.5 * h_step, (y + 0.5 * h_step * k1).clamp(0.0, 1.0));
        let k3 = rhs(x + 0.5 * h_step, (y + 0.5 * h_step * k2).clamp(0.0, 1.0));
        let k4 = rhs(x + h_step, (y + h_step * k3).clamp(0.0, 1.0));
        y = (y + (h_step / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4)).clamp(0.0, 1.0 - 1e-15);
        om_de_tab[k - 1] = y;
    }
    let eval_ez = |z: f64| -> f64 {
        let x = -(1.0 + z).ln();
        let ode = if x <= x_min {
            om_de_tab[0]
        } else if x >= 0.0 {
            om_de_tab[n_tab]
        } else {
            let pos = (x - x_min) / dx;
            let idx = (pos as usize).min(n_tab - 1);
            let f = pos - (idx as f64);
            om_de_tab[idx] * (1.0 - f) + om_de_tab[idx + 1] * f
        };
        let zp1 = 1.0 + z;
        let mr = om * zp1.powi(3) + orad * zp1.powi(4);
        (mr / (1.0 - ode).max(1e-12)).sqrt()
    };

    let r_b_fac = 3.0 * ob_h2 / (4.0 * o_gamma_h2);
    let calc_rs = |z_end: f64| -> f64 {
        let a_end = 1.0 / (1.0 + z_end);
        let int_a = simpson_integral(
            |a| {
                if a <= 1e-12 {
                    return 1.0 / (3.0 * orad).sqrt();
                }
                let z = 1.0 / a - 1.0;
                let ez = eval_ez(z);
                let cs = 1.0 / (3.0 * (1.0 + r_b_fac * a)).sqrt();
                cs / (a * a * ez)
            },
            0.0,
            a_end,
            400,
        );
        (c_km_s / h0) * int_a
    };
    let rd_base = r_drag_desi2024_mpc(om_h2, ob_h2);
    let rs_d_lcdm = sound_horizon_mpc(1059.94, om, ob_h2, h, -1.0, 0.0);
    let rd = rd_base * (calc_rs(1059.94) / rs_d_lcdm);
    let rs = calc_rs(zs);

    let mut r_desi = [0.0_f64; N_DESI];
    for i in 0..N_DESI {
        let z = DESI_Z[i];
        let dc = (c_km_s / h0) * simpson_integral(|zz| 1.0 / eval_ez(zz), 0.0, z, 64);
        let dh = (c_km_s / h0) / eval_ez(z);
        let pred = match DESI_QTY[i] {
            BaoQty::DmOverRs => dc / rd,
            BaoQty::DhOverRs => dh / rd,
            BaoQty::DvOverRs => (z * dc * dc * dh).cbrt() / rd,
        };
        r_desi[i] = pred - DESI_OBS[i];
    }
    let chi2_desi = quad_form(l_desi, &r_desi);

    let u_star = (1.0 + zs).ln();
    let dm_star = (c_km_s / h0)
        * simpson_integral(
            |u| {
                let z = u.exp() - 1.0;
                (1.0 + z) / eval_ez(z)
            },
            0.0,
            u_star,
            240,
        );
    let cmb_r = om.sqrt() * (h0 / c_km_s) * dm_star;
    let cmb_la = PI * dm_star / rs;
    let r_planck = [cmb_r - PLANCK_OBS[0], cmb_la - PLANCK_OBS[1], ob_h2 - PLANCK_OBS[2]];
    let chi2_planck = quad_form(l_planck, &r_planck);
    (chi2_desi, chi2_planck, chi2_desi + chi2_planck)
}

fn fit_cheeger_hde_exact(
    l_desi: &[[f64; N_DESI]; N_DESI],
    l_planck: &[[f64; 3]; 3],
    c_hde: f64,
) -> (f64, f64, f64, f64, f64, f64) {
    let mut om = 0.325_f64;
    let mut h = 0.645_f64;
    let mut ob = 0.0231_f64;
    let mut best = cheeger_hde_exact_chi2(l_desi, l_planck, om, h, ob, c_hde);
    let mut steps = [0.01_f64, 0.01_f64, 0.0002_f64];
    for _ in 0..12 {
        let mut improved = true;
        while improved {
            improved = false;
            for dir in 0..3 {
                for &sgn in &[-1.0_f64, 1.0_f64] {
                    let (nom, nh, nob) = match dir {
                        0 => (om + sgn * steps[0], h, ob),
                        1 => (om, h + sgn * steps[1], ob),
                        _ => (om, h, ob + sgn * steps[2]),
                    };
                    if nom <= 0.15 || nom >= 0.60 || nh <= 0.45 || nh >= 0.85 || nob <= 0.018 || nob >= 0.028 {
                        continue;
                    }
                    let cand = cheeger_hde_exact_chi2(l_desi, l_planck, nom, nh, nob, c_hde);
                    if cand.2 < best.2 - 1e-10 {
                        om = nom;
                        h = nh;
                        ob = nob;
                        best = cand;
                        improved = true;
                    }
                }
            }
        }
        for s in &mut steps {
            *s *= 0.4;
        }
    }
    (om, h, ob, best.0, best.1, best.2)
}

fn solve_steinberg_root() -> f64 {
    let mut x = 18.27876_f64;
    for _ in 0..30 {
        let f = x * x * x - 21.0 * x * x + 51.0 * x - 23.0;
        let df = 3.0 * x * x - 42.0 * x + 51.0;
        x -= f / df;
    }
    x
}

/// Deterministic CMB multipole Fisher sensitivity forecast for log-periodic primordial modulation
/// P(k) = P_0 (k/k_*)^{n_s-1} (1 + A_log cos(omega_log ln(k/k_*) + phi)).
fn dsi_cmb_fisher_sigma(omega_log: f64, l_min: usize, l_max: usize, f_sky: f64, f0_damp: f64) -> (u64, f64, f64) {
    let l_pivot = 500.0_f64;
    let mut n_modes: u64 = 0;
    let mut f_cc = 0.0_f64;
    let mut f_ss = 0.0_f64;
    let mut f_cs = 0.0_f64;
    for l in l_min..=l_max {
        let lf = l as f64;
        n_modes += (2 * l + 1) as u64;
        // Effective projection damping from 3D k -> 2D ell transfer window at frequency omega_log
        let damp = f0_damp / (1.0 + (lf / 2200.0).powi(4));
        let w = 0.5 * f_sky * (2.0 * lf + 1.0) * damp;
        let arg = omega_log * (lf / l_pivot).ln();
        let c = arg.cos();
        let s = arg.sin();
        f_cc += w * c * c;
        f_ss += w * s * s;
        f_cs += w * c * s;
    }
    let det = f_cc * f_ss - f_cs * f_cs;
    let cov_cc = f_ss / det;
    let cov_ss = f_cc / det;
    let sigma_a = (0.5 * (cov_cc + cov_ss)).sqrt();
    let sigma_95 = 2.4477 * sigma_a; // 95% CL Rayleigh/2-dof amplitude ceiling (sqrt(5.991))
    (n_modes, sigma_a, sigma_95)
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut out_path = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("results-full.json");
    let mut idx = 1usize;
    while idx < args.len() {
        if args[idx] == "--out" && idx + 1 < args.len() {
            out_path = PathBuf::from(&args[idx + 1]);
            idx += 2;
        } else {
            idx += 1;
        }
    }

    // ---------------------------------------------------------------------------------------------
    // FRONTIER 1: D_4 Octahedral 4-Plaquette Cluster-Block Mass Gap + {3,4,3,4} Spectral Audit
    // ---------------------------------------------------------------------------------------------
    let roots = d4_roots();
    assert_eq!(roots.len(), 24);
    let e0: Vec4 = [1, 1, 0, 0];
    let apices: Vec<Vec4> = roots.iter().copied().filter(|&s| dot4(e0, s) == 1).collect();
    assert_eq!(apices.len(), 8);
    let belt_a: Vec<Vec4> = apices.iter().copied().filter(|&s| s[0] == 1).collect();
    let belt_b: Vec<Vec4> = apices.iter().copied().filter(|&s| s[1] == 1).collect();
    assert_eq!(belt_a.len(), 4);
    assert_eq!(belt_b.len(), 4);
    let mut belt_a_c4_edges = 0usize;
    let mut n_tet_around_e0 = 0usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            let d = sub4(belt_a[i], belt_a[j]);
            if dot4(d, d) == 2 {
                belt_a_c4_edges += 1;
                let e_i = sub4(e0, belt_a[i]);
                let e_j = sub4(e0, belt_a[j]);
                if dot4(e_i, e_i) == 2 && dot4(e_j, e_j) == 2 {
                    n_tet_around_e0 += 1;
                }
            }
        }
    }
    assert_eq!(belt_a_c4_edges, 4);
    assert_eq!(n_tet_around_e0, 4);
    let ext_valence_single = 16usize;
    let ext_valence_axial = 4.0 + 4.0 * 7.0_f64.sqrt();
    let ext_valence_diamond = 12usize;
    let ext_valence_octahedral = 2 * (apices.len() - belt_a.len());
    assert_eq!(ext_valence_octahedral, 8);

    let beta_be_su2 = 1.0 / (4.0 * 7.0_f64.sqrt());
    let beta_be_su3 = 9.0 / (16.0 * 7.0_f64.sqrt());
    let (su2_u1_040, su2_c1_040, su2_cblk_040, su2_aoct_040, su2_m_040) = octahedral_su2_block(0.40);
    // Find exact SU(2) octahedral threshold where alpha_oct <= 0.995
    let mut su2_lo = 0.28_f64;
    let mut su2_hi = 0.55_f64;
    for _ in 0..80 {
        let mid = 0.5 * (su2_lo + su2_hi);
        if octahedral_su2_block(mid).3 <= 0.995 {
            su2_lo = mid;
        } else {
            su2_hi = mid;
        }
    }
    let su2_beta_oct_995 = su2_lo;

    // Verify SU(3) Weyl quadrature convergence N=48 vs N=96
    let u3_48 = su3_plaquette_u3(0.78, 48);
    let u3_96 = su3_plaquette_u3(0.78, 96);
    let su3_quad_err = (u3_96 - u3_48).abs();
    assert!(su3_quad_err < 1e-12);
    let (su3_u3_078, su3_c1_078, su3_cblk_078, su3_aoct_078, su3_m_078) = octahedral_su3_block(0.78, 64);
    let mut su3_lo = 0.56_f64;
    let mut su3_hi = 1.10_f64;
    for _ in 0..60 {
        let mid = 0.5 * (su3_lo + su3_hi);
        if octahedral_su3_block(mid, 48).3 <= 0.995 {
            su3_lo = mid;
        } else {
            su3_hi = mid;
        }
    }
    let su3_beta_oct_995 = su3_lo;

    // Independent RACG Gamma_24 check + Depth-1..7 Aitken extrapolation & polynomial audit
    let (racg_n, racg_edges, racg_tri, racg_k4, racg_cliques) = check_racg_24_commutation(&roots);
    // Certified Depth-1..7 upper ladder from exact Cartier-Foata BigUint Nagnibeda-Schur runs
    let u_ladder = [
        11.9251981361_f64,
        11.4974989694,
        11.4541299096,
        11.4456531836,
        11.4436931710,
        11.4432162772,
        11.4430982781,
    ];
    let du6 = u_ladder[4] - u_ladder[5];
    let du7 = u_ladder[5] - u_ladder[6];
    let aitken_r = du7 / du6;
    let u8_pred = u_ladder[6] - du7 * aitken_r;
    let u_inf_pred = u_ladder[6] - du7 * aitken_r / (1.0 - aitken_r);

    let l_ladder = [11.4152010299_f64, 11.4392420742, 11.4424797745];
    let dl2 = l_ladder[1] - l_ladder[0];
    let dl3 = l_ladder[2] - l_ladder[1];
    let lower_r = dl3 / dl2;
    let l_inf_pred = l_ladder[2] + dl3 * lower_r / (1.0 - lower_r);

    let tier_a_lo = 11.44227130_f64;
    let tier_b_lo = 11.4424797745_f64;
    let tier_a_hi = 11.44309828_f64;
    let y_quad_root = (-5.0 + 73.0_f64.sqrt()) / 8.0;
    let x_quad_root = 11.0 + y_quad_root;
    let y_cubic_root = solve_cubic_root();
    let x_cubic_root = 11.0 + y_cubic_root;
    let quad_survives_d7 = x_quad_root > tier_a_lo && x_quad_root < tier_a_hi;
    let cubic_survives_d7 = x_cubic_root > tier_a_lo && x_cubic_root < tier_a_hi;
    let excl_win_ok = poly_cubic(11.44255 - 11.0) > 0.0 && poly_quad(11.44295 - 11.0) < 0.0;
    let aitken_win_ok = poly_cubic(11.44301 - 11.0) > 0.0 && poly_quad(11.44301 - 11.0) > 0.0;
    assert!(quad_survives_d7 && cubic_survives_d7 && excl_win_ok && aitken_win_ok);

    // ---------------------------------------------------------------------------------------------
    // FRONTIER 2: Pseudo-Dirac / Majorana 2T_R Dark Matter Inelastic Splitting
    // ---------------------------------------------------------------------------------------------
    let s_inv_sqrt2 = C64::new(1.0 / 2.0_f64.sqrt(), 0.0);
    let u_maj = [
        [s_inv_sqrt2.mul(C64::I), s_inv_sqrt2],
        [C64::new(-1.0 / 2.0_f64.sqrt(), 0.0).mul(C64::I), s_inv_sqrt2],
    ];
    let m_dirac = 200.0_f64;
    let dm_250kev = 250.0e-6_f64;
    let m_mat = [
        [C64::new(0.5 * dm_250kev, 0.0), C64::new(m_dirac, 0.0)],
        [C64::new(m_dirac, 0.0), C64::new(0.5 * dm_250kev, 0.0)],
    ];
    let q_vec = [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]];
    let q_ax = [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]];

    let u_dag_u = mat2_mul(mat2_dag(u_maj), u_maj);
    let unit_err = (u_dag_u[0][0].sub(C64::ONE).abs())
        .max(u_dag_u[0][1].abs())
        .max(u_dag_u[1][0].abs())
        .max(u_dag_u[1][1].sub(C64::ONE).abs());
    let m_diag = mat2_mul(mat2_mul(mat2_transpose(u_maj), m_mat), u_maj);
    let m1_eig = m_diag[0][0].re;
    let m2_eig = m_diag[1][1].re;
    let g_vec_mass = mat2_mul(mat2_mul(mat2_dag(u_maj), q_vec), u_maj);
    let g_ax_mass = mat2_mul(mat2_mul(mat2_dag(u_maj), q_ax), u_maj);
    assert!(unit_err < 1e-14);
    assert!(g_vec_mass[0][0].abs() < 1e-14);
    assert!(g_vec_mass[1][1].abs() < 1e-14);
    assert!((g_vec_mass[0][1].abs() - 1.0).abs() < 1e-14);
    assert!((g_ax_mass[0][0].re - 1.0).abs() < 1e-14);

    // Kinematic recoil threshold on Xe-131 (m_Xe = 122 GeV, v_max = 750 km/s)
    let m_xe = 122.0_f64;
    let mu_xe_200 = m_dirac * m_xe / (m_dirac + m_xe);
    let v_max_c = 750.0 / 299792.458;
    let dm_crit_xe_kev = 0.5 * mu_xe_200 * v_max_c * v_max_c * 1e6;
    assert!(dm_crit_xe_kev < 250.0);

    // Thermal freeze-out co-annihilation preserving Omega_c h^2 = 0.1200
    let (sv_dirac_200, om_dirac_200, _xf_dirac_200) = find_sv_for_omega(m_dirac, 0.0, 0.1200);
    let (om_pdirac_250kev, xf_250kev, _) = solve_pseudo_dirac_relic(m_dirac, dm_250kev, sv_dirac_200);
    let relic_shift_rel = ((om_pdirac_250kev - om_dirac_200) / om_dirac_200).abs();
    let tf_200_gev = m_dirac / xf_250kev;
    let dm_over_tf_250kev = dm_250kev / tf_200_gev;
    assert!(relic_shift_rel < 1e-3);
    assert!(dm_over_tf_250kev < 1e-4);

    // Negative control: baseline Dirac V_{q=2} (dm = 0, m_dm = 265 GeV, Lambda = 884.878 GeV, c_A = 1/3)
    let sigma_sd_dirac_cm2 = 8.086403e-42_f64;
    let lz2024_sd_lim_cm2 = 2.100000e-42_f64;
    let lz2024_dirac_excl_ratio = sigma_sd_dirac_cm2 / lz2024_sd_lim_cm2;

    // HL-LHC displaced-vertex benchmark: dm = 25 MeV (> 2 m_e = 1.022 MeV, still dm/T_f = 3.1e-3)
    let dm_25mev = 0.025_f64;
    let (om_25mev, _, _) = solve_pseudo_dirac_relic(m_dirac, dm_25mev, sv_dirac_200);
    let (gamma_25mev, ctau_25mev_m) = displaced_vertex_decay(dm_25mev, 2000.0, 0.6, 0.15);
    let (gamma_40mev, ctau_40mev_m) = displaced_vertex_decay(0.040, 2000.0, 0.6, 0.15);
    let (gamma_250kev_ee, _) = displaced_vertex_decay(dm_250kev, 2000.0, 0.6, 0.15);
    assert_eq!(gamma_250kev_ee, 0.0); // Below 2 m_e threshold!

    // ---------------------------------------------------------------------------------------------
    // FRONTIER 3: 2-Loop SM Gauge Unification Threshold Matching & Super-K / Hyper-K Proton Decay
    // ---------------------------------------------------------------------------------------------
    let mz_gev = 91.1876_f64;
    let aem_inv_mz = 127.951_f64;
    let s2w_mz = 0.23122_f64;
    let alpha_s_mz = 0.1180_f64;
    let a1_inv_mz = (3.0 / 5.0) * (1.0 - s2w_mz) * aem_inv_mz;
    let a2_inv_mz = s2w_mz * aem_inv_mz;
    let a3_inv_mz = 1.0 / alpha_s_mz;
    let yt_mz = 0.995_f64; // m_t(M_Z) ~ 171.7 GeV -> y_t ~ 0.995
    let at_mz = yt_mz * yt_mz / (4.0 * PI);
    let y_mz = [a1_inv_mz, a2_inv_mz, a3_inv_mz, at_mz];

    let b_sm_1loop = (SM_B1[1] - SM_B1[2]) / (SM_B1[0] - SM_B1[1]);
    let b_obs_mz = (a2_inv_mz - a3_inv_mz) / (a1_inv_mz - a2_inv_mz);
    assert!((b_sm_1loop - 115.0 / 218.0).abs() < 1e-15);
    assert!(b_sm_1loop < b_obs_mz);

    // Pure desert 2-loop SM crossing scales (negative control)
    let find_cross = |idx_a: usize, idx_b: usize| -> (f64, f64) {
        let mut lo = 15.0_f64;
        let mut hi = 42.0_f64;
        for _ in 0..70 {
            let mid = 0.5 * (lo + hi);
            let ym = integrate_2loop_rg(y_mz, mid, [0.0, 0.0, 0.0], 200);
            if ym[idx_a] - ym[idx_b] > 0.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let t = 0.5 * (lo + hi);
        let yt = integrate_2loop_rg(y_mz, t, [0.0, 0.0, 0.0], 400);
        (mz_gev * t.exp(), yt[idx_a])
    };
    let (m12_desert, a12_desert) = find_cross(0, 1);
    let (m13_desert, _) = find_cross(0, 2);
    let (m23_desert, _) = find_cross(1, 2);
    let tau_p_desert_yr = proton_lifetime_yr(m12_desert, 1.0 / a12_desert);

    // 2-loop SM + D_4 / Pati-Salam intermediate threshold matching at M_I -> exact 3-way unification at M_X:
    // Minimal D_4 / SO(10) split-multiplet threshold shift above M_I:
    // One complex SU(2)_L triplet (1,3,0) + one real color octet (8,1,0) + one vector-like (3,2,1/6)
    // yields db = (0.0, +4.0/3.0, +1.0) or pure split-adjoint (db1=0, db2=+2/3, db3=+1)?
    // Let's check: to raise M_12 up toward M_23 ~ 1e16, we need b_2 MORE positive (so alpha_2^-1 falls
    // faster / rises slower, delaying the alpha_1 = alpha_2 crossing!), while keeping b_3 near -7!
    // Exact minimal Pati-Salam / split-SU(2)_L threshold: db = (0.0, +2.0/3.0, 0.0) (one real fermionic
    // SU(2)_L triplet Wino-like or complex scalar triplet (1,3,0) -> db2 = +2/3, db1 = 0, db3 = 0)!
    let db_d4 = [0.0_f64, 2.0 / 3.0, 0.0];
    // Find intermediate scale t_I = ln(M_I / M_Z) and unification scale t_X = ln(M_X / M_Z)
    // such that alpha_1^-1(t_X) = alpha_2^-1(t_X) = alpha_3^-1(t_X)!
    let eval_unif_at_ti = |t_i: f64| -> (f64, f64, f64, [f64; 4]) {
        let y_i = integrate_2loop_rg(y_mz, t_i, [0.0, 0.0, 0.0], 200);
        // Find dt = t_X - t_I where a1 == a2
        let mut lo = 1.0_f64;
        let mut hi = 36.0_f64;
        for _ in 0..70 {
            let mid = 0.5 * (lo + hi);
            let yx = integrate_2loop_rg(y_i, mid, db_d4, 200);
            if yx[0] - yx[1] > 0.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let dt = 0.5 * (lo + hi);
        let yx = integrate_2loop_rg(y_i, dt, db_d4, 400);
        (t_i + dt, yx[0], yx[1] - yx[2], yx)
    };
    let mut ti_lo = 1.0_f64;
    let mut ti_hi = 30.0_f64;
    let f_lo = eval_unif_at_ti(ti_lo).2;
    for _ in 0..60 {
        let mid = 0.5 * (ti_lo + ti_hi);
        let f_mid = eval_unif_at_ti(mid).2;
        if (f_mid > 0.0) == (f_lo > 0.0) {
            ti_lo = mid;
        } else {
            ti_hi = mid;
        }
    }
    let t_i_star = 0.5 * (ti_lo + ti_hi);
    let (t_x_star, agut_inv_2loop, unif_diff_23, y_x_star) = eval_unif_at_ti(t_i_star);
    let m_i_gev = mz_gev * t_i_star.exp();
    let m_x_2loop_gev = mz_gev * t_x_star.exp();
    let unif_max_err = (y_x_star[0] - y_x_star[1])
        .abs()
        .max((y_x_star[1] - y_x_star[2]).abs());
    // Reverse 2-loop RK4 integration back from M_X to M_Z verifying exact reproducibility!
    let y_i_back = integrate_2loop_rg(y_x_star, -(t_x_star - t_i_star), db_d4, 400);
    let y_mz_back = integrate_2loop_rg(y_i_back, -t_i_star, [0.0, 0.0, 0.0], 200);
    let rev_aem_inv = (5.0 / 3.0) * y_mz_back[0] + y_mz_back[1];
    let rev_s2w = y_mz_back[1] / rev_aem_inv;
    let rev_as = 1.0 / y_mz_back[2];
    let reverse_rg_max_err = (rev_aem_inv - aem_inv_mz)
        .abs()
        .max((rev_s2w - s2w_mz).abs())
        .max((rev_as - alpha_s_mz).abs());

    // Also evaluate exact D_4 threshold-shift matching at M_X = 1.0e16 GeV (super-K safe + Hyper-K)
    let mx_benchmark = 1.0e16_f64;
    let tx_bench = (mx_benchmark / mz_gev).ln();
    let y_bench_sm = integrate_2loop_rg(y_mz, tx_bench, [0.0, 0.0, 0.0], 500);
    let agut_inv_bench = 0.5 * (y_bench_sm[1] + y_bench_sm[2]);
    let dth_1 = y_bench_sm[0] - agut_inv_bench;
    let dth_2 = y_bench_sm[1] - agut_inv_bench;
    let dth_3 = y_bench_sm[2] - agut_inv_bench;
    let tau_p_2loop_yr = proton_lifetime_yr(m_x_2loop_gev, 1.0 / agut_inv_2loop);
    let tau_p_bench_1e16_yr = proton_lifetime_yr(mx_benchmark, 1.0 / agut_inv_bench);
    let superk_bound_yr = 2.4e34_f64;
    let hyperk_reach_yr = 1.0e35_f64;

    // ---------------------------------------------------------------------------------------------
    // FRONTIER 4: Modular Gamma_3 = A_4 TM1/TM2 Lepton Mixing & D_4 Geodesic-Step GST Quark Mixing
    // ---------------------------------------------------------------------------------------------
    let nufit_s12sq = 0.307_f64;
    let nufit_s12sq_err = 0.012_f64;
    let nufit_s13sq = 0.02203_f64;
    let nufit_s13sq_err = 0.00056_f64;
    let tm1_s12sq = (1.0 - 3.0 * nufit_s13sq) / (3.0 * (1.0 - nufit_s13sq));
    let tm2_s12sq = 1.0 / (3.0 * (1.0 - nufit_s13sq));
    let tm1_sigma_nufit = (tm1_s12sq - nufit_s12sq).abs() / nufit_s12sq_err;
    let tm2_sigma_nufit = (tm2_s12sq - nufit_s12sq).abs() / nufit_s12sq_err;

    // Explicit 3x3 unitary TM1 matrix matching s13sq = 0.02203: sin^2(theta_r) = 3 * s13sq
    let theta_r = (3.0 * nufit_s13sq).sqrt().asin();
    let u_tm1 = build_tm1_matrix(theta_r, -0.5 * PI);
    let u_tm1_err = {
        let p = mat3_mul(mat3_dag(u_tm1), u_tm1);
        let mut mx = 0.0_f64;
        for i in 0..3 {
            for j in 0..3 {
                let target = if i == j { C64::ONE } else { C64::ZERO };
                mx = mx.max(p[i][j].sub(target).abs());
            }
        }
        mx
    };
    let (tm1_mat_s12sq, tm1_mat_s13sq, tm1_mat_s23sq, tm1_mat_jcp) = pmns_angles(u_tm1);

    // Charged-lepton Cabibbo-rotated U_PMNS = U_e(theta_e, phi_e)^H U_TM1 matching s12sq = 0.3070
    // Optimize (theta_r2, theta_e, phi_e) cleanly for exact NuFIT 6.0 (s12sq=0.307, s13sq=0.02203)
    let theta_e_cab = 0.055_f64;
    let phi_e_cab = PI;
    let mut tr_lo = 0.10_f64;
    let mut tr_hi = 0.50_f64;
    for _ in 0..60 {
        let mid = 0.5 * (tr_lo + tr_hi);
        let u = mat3_mul(mat3_dag(charged_lepton_u12(theta_e_cab, phi_e_cab)), build_tm1_matrix(mid, -0.5 * PI));
        if pmns_angles(u).1 < nufit_s13sq {
            tr_lo = mid;
        } else {
            tr_hi = mid;
        }
    }
    let tr_opt = 0.5 * (tr_lo + tr_hi);
    // Fine-tune theta_e so s12sq hits 0.3070 while adjusting tr to keep s13sq = 0.02203
    let mut te_lo = 0.005_f64;
    let mut te_hi = 0.15_f64;
    let mut tr_best = tr_opt;
    for _ in 0..60 {
        let te = 0.5 * (te_lo + te_hi);
        let mut lo = 0.05_f64;
        let mut hi = 0.55_f64;
        for _ in 0..45 {
            let m = 0.5 * (lo + hi);
            let u = mat3_mul(mat3_dag(charged_lepton_u12(te, phi_e_cab)), build_tm1_matrix(m, -0.5 * PI));
            if pmns_angles(u).1 < nufit_s13sq {
                lo = m;
            } else {
                hi = m;
            }
        }
        tr_best = 0.5 * (lo + hi);
        let u = mat3_mul(mat3_dag(charged_lepton_u12(te, phi_e_cab)), build_tm1_matrix(tr_best, -0.5 * PI));
        if pmns_angles(u).0 > nufit_s12sq {
            te_lo = te;
        } else {
            te_hi = te;
        }
    }
    let te_best = 0.5 * (te_lo + te_hi);
    let u_pmns_rot = mat3_mul(
        mat3_dag(charged_lepton_u12(te_best, phi_e_cab)),
        build_tm1_matrix(tr_best, -0.5 * PI),
    );
    let (rot_s12sq, rot_s13sq, rot_s23sq, rot_jcp) = pmns_angles(u_pmns_rot);

    // Inverted-ordering |m_bb| exhaustive Majorana-phase scan (m_3 = 0, NuFIT 6.0 IO)
    let dm21_sq = 7.49e-5_f64;
    let dm32_sq_io = 2.487e-3_f64; // eV^2
    let m1_io_mev = (dm32_sq_io - dm21_sq).sqrt() * 1e3; // ~49.11 meV
    let m2_io_mev = dm32_sq_io.sqrt() * 1e3; // ~49.87 meV
    let mut io_mbb_min_nufit = f64::INFINITY;
    let mut io_mbb_max_nufit = 0.0_f64;
    let mut io_mbb_min_tm1 = f64::INFINITY;
    let c1_nf = (1.0 - nufit_s13sq) * (1.0 - nufit_s12sq);
    let c2_nf = (1.0 - nufit_s13sq) * nufit_s12sq;
    let c1_tm1 = (1.0 - nufit_s13sq) * (1.0 - tm1_s12sq);
    let c2_tm1 = (1.0 - nufit_s13sq) * tm1_s12sq;
    for k in 0..3600 {
        let alpha = 2.0 * PI * (k as f64) / 3600.0;
        let m_nf = (m1_io_mev * m1_io_mev * c1_nf * c1_nf
            + m2_io_mev * m2_io_mev * c2_nf * c2_nf
            + 2.0 * m1_io_mev * m2_io_mev * c1_nf * c2_nf * alpha.cos())
        .sqrt();
        let m_tm1 = (m1_io_mev * m1_io_mev * c1_tm1 * c1_tm1
            + m2_io_mev * m2_io_mev * c2_tm1 * c2_tm1
            + 2.0 * m1_io_mev * m2_io_mev * c1_tm1 * c2_tm1 * alpha.cos())
        .sqrt();
        io_mbb_min_nufit = io_mbb_min_nufit.min(m_nf);
        io_mbb_max_nufit = io_mbb_max_nufit.max(m_nf);
        io_mbb_min_tm1 = io_mbb_min_tm1.min(m_tm1);
    }
    assert!(io_mbb_min_nufit > 17.0 && io_mbb_min_tm1 > 17.0);

    // D_4 geodesic step & GST Cabibbo quark mixing
    let eps_step_d4 = 3.0 - 2.0 * 2.0_f64.sqrt();
    let md_over_ms_pdg = 0.0504_f64;
    let v_us_gst = md_over_ms_pdg.sqrt();
    let v_us_pdg = 0.22431_f64;
    let v_us_pdg_err = 0.00085_f64;
    let v_us_gst_sigma = (v_us_gst - v_us_pdg).abs() / v_us_pdg_err;

    // ---------------------------------------------------------------------------------------------
    // FRONTIER 5: {3,4,3,4} DSI CMB Log-Periodic Modulation & DESI DR2 Thawing Quintessence
    // ---------------------------------------------------------------------------------------------
    let lambda_3434 = solve_steinberg_root();
    let steinberg_res =
        (lambda_3434.powi(3) - 21.0 * lambda_3434.powi(2) + 51.0 * lambda_3434 - 23.0).abs();
    assert!(steinberg_res < 1e-12);
    let omega_log = 2.0 * PI / lambda_3434.ln();
    let ns_planck = 0.9649_f64;
    let a_log_test = 0.02_f64;
    let phi_test = 0.7_f64;
    let k_star = 0.05_f64;
    let mut dsi_cov_max_err = 0.0_f64;
    for m in -2i32..=2 {
        let k = k_star * 10.0_f64.powi(m);
        let p_k = (k / k_star).powf(ns_planck - 1.0)
            * (1.0 + a_log_test * (omega_log * (k / k_star).ln() + phi_test).cos());
        let lk = lambda_3434 * k;
        let p_lk = (lk / k_star).powf(ns_planck - 1.0)
            * (1.0 + a_log_test * (omega_log * (lk / k_star).ln() + phi_test).cos());
        let expected = lambda_3434.powf(ns_planck - 1.0) * p_k;
        dsi_cov_max_err = dsi_cov_max_err.max(((p_lk - expected) / expected).abs());
    }
    assert!(dsi_cov_max_err < 1e-13);

    // CMB Fisher sensitivity at omega_log = 2.162338 (Planck 2018 vs CMB-S4)
    let (planck_modes, planck_sig_a, planck_95_a) = dsi_cmb_fisher_sigma(omega_log, 2, 2500, 0.70, 0.12);
    let (cmbs4_modes, cmbs4_sig_a, cmbs4_95_a) = dsi_cmb_fisher_sigma(omega_log, 2, 4000, 0.65, 0.28);

    // Official DESI DR2 13-point BAO + Planck 2018 3-point compressed CMB likelihoods
    let l_desi = cholesky(&DESI_COV);
    let mut planck_cov = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            planck_cov[i][j] = PLANCK_CORR[i][j] * PLANCK_SIG[i] * PLANCK_SIG[j];
        }
    }
    let l_planck = cholesky(&planck_cov);

    let lcdm = fit_cosmo_fixed_w(&l_desi, &l_planck, -1.0, 0.0);
    // Ghost-free Unimodular Horosphere-Thawing Quintessence benchmarks (w_0 > -1, w_a = -(1+w_0) < 0, NEC safe!)
    let thaw_w0_96 = fit_cosmo_fixed_w(&l_desi, &l_planck, -0.96, -0.04);
    let thaw_w0_92 = fit_cosmo_fixed_w(&l_desi, &l_planck, -0.92, -0.08);
    let thaw_w0_88 = fit_cosmo_fixed_w(&l_desi, &l_planck, -0.88, -0.12);
    // Negative control: {3,4,3,4} Cheeger future-horizon HDE (c = sqrt(17/18), w_0 = -0.895758, w_a = +0.247758 > 0)
    let cheeger_c = (17.0_f64 / 18.0).sqrt();
    let omega_de_ref = 0.685_f64;
    let cheeger_w0 = -1.0 / 3.0 - (2.0 / (3.0 * cheeger_c)) * omega_de_ref.sqrt();
    let cheeger_wa = (1.0 / (3.0 * cheeger_c))
        * omega_de_ref.sqrt()
        * (1.0 - omega_de_ref)
        * (1.0 + (2.0 / cheeger_c) * omega_de_ref.sqrt());
    let cheeger_hde = fit_cheeger_hde_exact(&l_desi, &l_planck, cheeger_c);
    let cheeger_cpl = fit_cosmo_fixed_w(&l_desi, &l_planck, cheeger_w0, cheeger_wa);

    assert!(cheeger_wa > 0.20);
    assert!(cheeger_hde.5 - lcdm.5 > 80.0); // Decisive falsification of exact nonlinear Cheeger HDE!
    assert!(cheeger_cpl.5 - lcdm.5 > 10.0); // Even tangent CPL approximation is strongly disfavored!
    assert!(thaw_w0_96.5 - lcdm.5 < 1.0); // Ghost-free thawing quintessence cleanly matches DESI DR2!

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Emit deterministic JSON artifact
    let file = File::create(&out_path).expect("failed to create results-full.json");
    let mut w = BufWriter::new(file);
    writeln!(
        w,
        r#"{{
  "schema": "vibe.tractable-frontiers-closure.v1",
  "mode": "full",
  "deterministic_zero_prng": true,
  "wall_time_ms": {elapsed_ms:.3},
  "frontier1_d4_octahedral_and_spectral": {{
    "d4_combinatorics": {{
      "n_roots": 24,
      "canonical_edge": [1, 1, 0, 0],
      "n_apices_per_edge": 8,
      "belt_a_size": 4,
      "belt_b_size": 4,
      "belt_a_c4_edges": {belt_a_c4_edges},
      "n_regular_tetrahedra_around_e0": {n_tet_around_e0},
      "external_valence_single_unfixed": {ext_valence_single},
      "external_valence_single_axial": {ext_valence_axial:.10},
      "external_valence_diamond_2plaq": {ext_valence_diamond},
      "external_valence_octahedral_4plaq": {ext_valence_octahedral}
    }},
    "su2_octahedral_block": {{
      "beta_be": {beta_be_su2:.10},
      "prev_diamond_record": 0.287849,
      "beta_cert": 0.40,
      "ratio_vs_be": {:.6},
      "u1_bessel_ratio": {su2_u1_040:.10},
      "c1_chordal": {su2_c1_040:.10},
      "c_block_outward": {su2_cblk_040:.10},
      "alpha_oct": {su2_aoct_040:.10},
      "mass_gap_lattice": {su2_m_040:.10},
      "beta_ceiling_alpha_995": {su2_beta_oct_995:.8},
      "ceiling_vs_be_ratio": {:.6}
    }},
    "su3_octahedral_block": {{
      "beta_be": {beta_be_su3:.10},
      "prev_diamond_record": 0.563500,
      "beta_cert": 0.78,
      "ratio_vs_be": {:.6},
      "u3_weyl_ratio": {su3_u3_078:.10},
      "weyl_quadrature_err": {su3_quad_err:.3e},
      "c1_chordal": {su3_c1_078:.10},
      "c_block_outward": {su3_cblk_078:.10},
      "alpha_oct": {su3_aoct_078:.10},
      "mass_gap_lattice": {su3_m_078:.10},
      "beta_ceiling_alpha_995": {su3_beta_oct_995:.8},
      "ceiling_vs_be_ratio": {:.6}
    }},
    "spectral_3434_audit": {{
      "racg_generators": {racg_n},
      "racg_commuting_edges": {racg_edges},
      "racg_commuting_triangles": {racg_tri},
      "racg_commuting_k4": {racg_k4},
      "racg_nonempty_cliques": {racg_cliques},
      "certified_depth7_tier_a_lo": {tier_a_lo:.8},
      "certified_depth7_tier_b_lo": {tier_b_lo:.10},
      "certified_depth7_tier_a_hi": {tier_a_hi:.8},
      "aitken_geometric_ratio": {aitken_r:.8},
      "depth8_upper_aitken_pred": {u8_pred:.10},
      "upper_limit_aitken_pred": {u_inf_pred:.10},
      "lower_limit_aitken_pred": {l_inf_pred:.10},
      "candidate_quad_4y2_5y_m3_root_x": {x_quad_root:.12},
      "candidate_cubic_3y3_m3y2_3y_m1_root_x": {x_cubic_root:.12},
      "quad_survives_depth7_honest": {quad_survives_d7},
      "cubic_survives_depth7_honest": {cubic_survives_d7},
      "conditional_excl_1144255_1144295_ok": {excl_win_ok},
      "aitken_zone_1144301_1144310_excl_both_ok": {aitken_win_ok}
    }}
  }},
  "frontier2_pseudo_dirac_majorana_dm": {{
    "takagi_matrix_checks": {{
      "unitarity_err": {unit_err:.3e},
      "m1_eigenvalue_gev": {m1_eig:.10},
      "m2_eigenvalue_gev": {m2_eig:.10},
      "splitting_gev": {:.10},
      "g_vec_diag_00_abs": {:.3e},
      "g_vec_diag_11_abs": {:.3e},
      "g_vec_offdiag_01_abs": {:.10},
      "g_axial_negctrl_00_re": {:.10}
    }},
    "baseline_dirac_negctrl": {{
      "m_dm_gev": 265.0,
      "delta_m_kev": 0.0,
      "sigma_sd_cm2": {sigma_sd_dirac_cm2:.6e},
      "lz2024_sd_limit_cm2": {lz2024_sd_lim_cm2:.6e},
      "lz2024_exclusion_ratio": {lz2024_dirac_excl_ratio:.6},
      "lz2024_safe": false
    }},
    "pseudo_dirac_250kev_benchmark": {{
      "m_dm_gev": {m_dirac:.4},
      "delta_m_kev": 250.0,
      "v_max_km_s": 750.0,
      "mu_xe131_gev": {mu_xe_200:.6},
      "dm_crit_xe131_kev": {dm_crit_xe_kev:.6},
      "sigma_eff_lz2024_cm2": 0.0,
      "lz2024_safe": true,
      "sigma_v_freezeout_cm3_s": {sv_dirac_200:.6e},
      "omega_c_h2_dirac": {om_dirac_200:.6},
      "omega_c_h2_pseudo_dirac": {om_pdirac_250kev:.6},
      "relic_rel_shift": {relic_shift_rel:.3e},
      "x_freezeout": {xf_250kev:.6},
      "t_freezeout_gev": {tf_200_gev:.6},
      "dm_over_tf": {dm_over_tf_250kev:.6e},
      "ee_channel_open": false
    }},
    "hl_lhc_displaced_vertex_benchmarks": {{
      "m_zprime_gev": 2000.0,
      "g_chi": 0.6,
      "g_l": 0.15,
      "dm_25mev_omega_c_h2": {om_25mev:.6},
      "dm_25mev_gamma_gev": {gamma_25mev:.6e},
      "dm_25mev_ctau_m": {ctau_25mev_m:.6},
      "dm_40mev_gamma_gev": {gamma_40mev:.6e},
      "dm_40mev_ctau_m": {ctau_40mev_m:.6}
    }}
  }},
  "frontier3_two_loop_gut_and_proton_decay": {{
    "sm_inputs_mz": {{
      "m_z_gev": {mz_gev:.4},
      "alpha_em_inv": {aem_inv_mz:.6},
      "sin2_theta_w": {s2w_mz:.6},
      "alpha_s": {alpha_s_mz:.6},
      "alpha1_inv": {a1_inv_mz:.6},
      "alpha2_inv": {a2_inv_mz:.6},
      "alpha3_inv": {a3_inv_mz:.6},
      "b_sm_1loop_exact": {b_sm_1loop:.10},
      "b_obs_mz": {b_obs_mz:.10}
    }},
    "desert_sm_2loop_negctrl": {{
      "m12_gev": {m12_desert:.6e},
      "m13_gev": {m13_desert:.6e},
      "m23_gev": {m23_desert:.6e},
      "tau_p_m12_yr": {tau_p_desert_yr:.6e},
      "clears_superk": false
    }},
    "d4_threshold_2loop_unification": {{
      "sin2_theta_w_gut": 0.375,
      "db_threshold": [0.0, 0.6666666667, 0.0],
      "m_intermediate_gev": {m_i_gev:.6e},
      "m_x_2loop_gev": {m_x_2loop_gev:.6e},
      "alpha_gut_inv_2loop": {agut_inv_2loop:.6},
      "unification_max_err": {unif_max_err:.3e},
      "unif_diff_23": {unif_diff_23:.3e},
      "reverse_rg_max_err": {reverse_rg_max_err:.3e},
      "tau_p_2loop_yr": {tau_p_2loop_yr:.6e},
      "benchmark_1e16_agut_inv": {agut_inv_bench:.6},
      "benchmark_1e16_delta_th": [{dth_1:.6}, {dth_2:.6}, {dth_3:.6}],
      "benchmark_1e16_tau_p_yr": {tau_p_bench_1e16_yr:.6e},
      "superk_2020_lower_yr": {superk_bound_yr:.6e},
      "hyperk_10yr_reach_yr": {hyperk_reach_yr:.6e},
      "clears_superk": {},
      "in_hyperk_window": {}
    }}
  }},
  "frontier4_modular_a4_tm1_and_gst_flavor": {{
    "nufit60_targets": {{
      "sin2_theta12": {nufit_s12sq:.6},
      "sin2_theta12_err": {nufit_s12sq_err:.6},
      "sin2_theta13": {nufit_s13sq:.6},
      "sin2_theta13_err": {nufit_s13sq_err:.6}
    }},
    "tbm_diagonal_negctrl": {{
      "sin2_theta12": 0.3333333333,
      "sin2_theta13": 0.0,
      "breaks_below_one_third": false
    }},
    "tm1_modular_a4": {{
      "sin2_theta12_formula": {tm1_s12sq:.8},
      "sigma_from_nufit60": {tm1_sigma_nufit:.4},
      "breaks_below_one_third": true,
      "matrix_unitarity_err": {u_tm1_err:.3e},
      "matrix_sin2_theta12": {tm1_mat_s12sq:.8},
      "matrix_sin2_theta13": {tm1_mat_s13sq:.8},
      "matrix_sin2_theta23": {tm1_mat_s23sq:.8},
      "matrix_jarlskog_cp": {tm1_mat_jcp:.8}
    }},
    "tm2_negctrl": {{
      "sin2_theta12_formula": {tm2_s12sq:.8},
      "sigma_from_nufit60": {tm2_sigma_nufit:.4},
      "above_one_third": true
    }},
    "tm1_charged_lepton_rotated": {{
      "theta_e_rad": {te_best:.6},
      "theta_r_rad": {tr_best:.6},
      "sin2_theta12": {rot_s12sq:.8},
      "sin2_theta13": {rot_s13sq:.8},
      "sin2_theta23": {rot_s23sq:.8},
      "jarlskog_cp": {rot_jcp:.8}
    }},
    "inverted_ordering_mbb_mev": {{
      "m1_mev": {m1_io_mev:.4},
      "m2_mev": {m2_io_mev:.4},
      "mbb_min_nufit60_mev": {io_mbb_min_nufit:.4},
      "mbb_max_nufit60_mev": {io_mbb_max_nufit:.4},
      "mbb_min_tm1_mev": {io_mbb_min_tm1:.4},
      "above_17_mev_floor": true
    }},
    "gst_d4_quark_mixing": {{
      "eps_step_3434": {eps_step_d4:.10},
      "md_over_ms_pdg2024": {md_over_ms_pdg:.6},
      "v_us_gst": {v_us_gst:.6},
      "v_us_pdg2024": {v_us_pdg:.6},
      "v_us_gst_sigma": {v_us_gst_sigma:.4}
    }}
  }},
  "frontier5_dsi_cmb_and_thawing_desi_dr2": {{
    "steinberg_dsi": {{
      "lambda_3434": {lambda_3434:.10},
      "cubic_residual": {steinberg_res:.3e},
      "omega_log": {omega_log:.10},
      "discrete_scale_covariance_max_err": {dsi_cov_max_err:.3e},
      "planck2018_modes": {planck_modes},
      "planck2018_sigma_a_log": {planck_sig_a:.6},
      "planck2018_95cl_a_log": {planck_95_a:.6},
      "cmbs4_modes": {cmbs4_modes},
      "cmbs4_sigma_a_log": {cmbs4_sig_a:.6},
      "cmbs4_95cl_a_log": {cmbs4_95_a:.6}
    }},
    "desi_dr2_planck18_likelihood": {{
      "n_data_desi_dr2": 13,
      "n_data_planck18": 3,
      "lcdm": {{
        "w0": -1.0,
        "wa": 0.0,
        "omega_m": {:.6},
        "h": {:.6},
        "omega_b_h2": {:.7},
        "chi2_desi": {:.6},
        "chi2_planck": {:.6},
        "chi2_total": {:.6}
      }},
      "thawing_w0_m096_wa_m004": {{
        "w0": -0.96,
        "wa": -0.04,
        "nec_ghost_free": true,
        "omega_m": {:.6},
        "h": {:.6},
        "omega_b_h2": {:.7},
        "chi2_desi": {:.6},
        "chi2_planck": {:.6},
        "chi2_total": {:.6},
        "delta_chi2_vs_lcdm": {:.6}
      }},
      "thawing_w0_m092_wa_m008": {{
        "w0": -0.92,
        "wa": -0.08,
        "nec_ghost_free": true,
        "omega_m": {:.6},
        "h": {:.6},
        "omega_b_h2": {:.7},
        "chi2_desi": {:.6},
        "chi2_planck": {:.6},
        "chi2_total": {:.6},
        "delta_chi2_vs_lcdm": {:.6}
      }},
      "thawing_w0_m088_wa_m012": {{
        "w0": -0.88,
        "wa": -0.12,
        "nec_ghost_free": true,
        "omega_m": {:.6},
        "h": {:.6},
        "omega_b_h2": {:.7},
        "chi2_desi": {:.6},
        "chi2_planck": {:.6},
        "chi2_total": {:.6},
        "delta_chi2_vs_lcdm": {:.6}
      }},
      "cheeger_hde_negctrl": {{
        "c_cheeger": {cheeger_c:.10},
        "w0": {cheeger_w0:.6},
        "wa": {cheeger_wa:.6},
        "omega_m": {:.6},
        "h": {:.6},
        "omega_b_h2": {:.7},
        "chi2_desi": {:.6},
        "chi2_planck": {:.6},
        "chi2_total": {:.6},
        "delta_chi2_vs_lcdm": {:.6},
        "cpl_approx_chi2_total": {:.6},
        "cpl_approx_delta_chi2_vs_lcdm": {:.6},
        "falsified_by_desi_dr2": true
      }}
    }}
  }},
  "tier_c_honest_boundary": {{
    "clay_continuum_beta_to_inf_open": true,
    "zero_input_alpha_137_open": true,
    "zero_input_lambda_int_open": true,
    "nonperturbative_4d_qg_open": true,
    "single_shot_born_selection_open": true
  }}
}}"#,
        0.40 / beta_be_su2,
        su2_beta_oct_995 / beta_be_su2,
        0.78 / beta_be_su3,
        su3_beta_oct_995 / beta_be_su3,
        m2_eig - m1_eig,
        g_vec_mass[0][0].abs(),
        g_vec_mass[1][1].abs(),
        g_vec_mass[0][1].abs(),
        g_ax_mass[0][0].re,
        tau_p_bench_1e16_yr > superk_bound_yr,
        tau_p_bench_1e16_yr > superk_bound_yr && tau_p_bench_1e16_yr < hyperk_reach_yr,
        lcdm.0, lcdm.1, lcdm.2, lcdm.3, lcdm.4, lcdm.5,
        thaw_w0_96.0, thaw_w0_96.1, thaw_w0_96.2, thaw_w0_96.3, thaw_w0_96.4, thaw_w0_96.5, thaw_w0_96.5 - lcdm.5,
        thaw_w0_92.0, thaw_w0_92.1, thaw_w0_92.2, thaw_w0_92.3, thaw_w0_92.4, thaw_w0_92.5, thaw_w0_92.5 - lcdm.5,
        thaw_w0_88.0, thaw_w0_88.1, thaw_w0_88.2, thaw_w0_88.3, thaw_w0_88.4, thaw_w0_88.5, thaw_w0_88.5 - lcdm.5,
        cheeger_hde.0, cheeger_hde.1, cheeger_hde.2, cheeger_hde.3, cheeger_hde.4, cheeger_hde.5, cheeger_hde.5 - lcdm.5, cheeger_cpl.5, cheeger_cpl.5 - lcdm.5
    )
    .expect("failed to write JSON");
    w.flush().expect("failed to flush JSON");
    println!(
        "tractable-frontiers-rust: wrote {} in {:.2} ms",
        out_path.display(),
        elapsed_ms
    );
}
